// Independent TypeScript reference implementation of:
// Part 1: Live SL(2, Z)-invariant CFIQL / Dedekind-eta supergravity potential V(tau)
//         spontaneously stabilizing tau_* near omega with zero continuous tuning (AdS vacuum
//         requiring a separate SUSY-breaking uplift sector, Tier C open).
// Part 2: Honest overconstrained A_4-covariant charged-lepton + Type-I seesaw neutrino
//         predictions (c_A explicit fitted parameter, dof_fitted = +1, dof_measured = +2,
//         combined dof_measured = +4, unmeasured predictions strictly separated from dof) and
//         shared-tau_* overconstrained quark audit at frozen dynamical tau_*.
// Part 3: Coupled 2-field Goldberger-Wise + {3,4,3,4} Chern-Simons bulk-flux stabilization
//         with exact 5D AdS5 warped Casimir potential, coprime ratio deduplication, consistent
//         r_* vs k = 19 scaling, EWPT S/T, and bulk-gluon vs IR-brane-gluon collider reach.

export const LAMBDA_R = 3 + 2 * Math.SQRT2
export const ETA_0 = Math.log(LAMBDA_R)
export const M_PL_GEV = 2.4353232e18
export const V_EW_GEV = 246.22
export const SIN2_TW = 0.23122
export const COS2_TW = 1 - SIN2_TW
export const M_Z_GEV = 91.1876
export const ALPHA_S_MZ = 0.118
export const M_TOP_GEV = 172.57
export const J_1_ZERO = 3.8317059702075125
export const KK_GLUON_FACTOR = 2.45
export const ZETA_5 = 1.03692775514337
export const C_CAS_BENCHMARK = -(3 * ZETA_5) / (64 * Math.PI * Math.PI)
export const GAMMA_CS_BENCHMARK = 4.0
const MODULAR_Q_TERMS = 40

const SM_GGH_14TEV_FB: readonly [number, number][] = [
  [300, 11070],
  [350, 11060],
  [400, 9516],
  [500, 4538],
  [600, 2006],
  [700, 922],
  [800, 448],
  [900, 228],
  [1000, 121],
  [1200, 38.6],
  [1500, 8.2],
  [2000, 1.1],
]
const SM_GGH_100TEV_FB: readonly [number, number][] = [
  [300, 225000],
  [350, 240000],
  [400, 226000],
  [500, 128000],
  [600, 68000],
  [700, 37000],
  [800, 21000],
  [900, 12500],
  [1000, 7700],
  [1200, 3200],
  [1500, 1020],
  [2000, 240],
]

// PDG 2024 / NuFIT 6.0 (2024) experimental targets
export const TARGET_ME_MTAU = 2.8015e-4
export const SIGMA_ME_MTAU = 2.8e-6
export const TARGET_MMU_MTAU = 5.8824e-2
export const SIGMA_MMU_MTAU = 5.88e-4
export const TARGET_DM21_EV2 = 7.49e-5
export const SIGMA_DM21_EV2 = 0.19e-5
export const TARGET_DM31_EV2 = 2.534e-3
export const SIGMA_DM31_EV2 = 0.025e-3
export const TARGET_S12_SQ = 0.307
export const SIGMA_S12_SQ = 0.012
export const TARGET_S13_SQ = 0.02195
export const SIGMA_S13_SQ = 0.00058
export const TARGET_S23_SQ = 0.561
export const SIGMA_S23_SQ = 0.015
export const TARGET_DCP_DEG = 212.0
export const SIGMA_DCP_DEG = 26.0

export const TARGET_MU_MT = 1.27e-5
export const SIGMA_MU_MT = 0.3e-5
export const TARGET_MC_MT = 7.36e-3
export const SIGMA_MC_MT = 0.25e-3
export const TARGET_MD_MB = 1.11e-3
export const SIGMA_MD_MB = 0.12e-3
export const TARGET_MS_MB = 2.22e-2
export const SIGMA_MS_MB = 0.15e-2
export const TARGET_VUS = 0.22501
export const SIGMA_VUS = 0.00068
export const TARGET_VCB = 0.04183
export const SIGMA_VCB = 0.00079
export const TARGET_VUB = 0.003732
export const SIGMA_VUB = 0.00009
export const TARGET_JCP_QUARK = 3.12e-5
export const SIGMA_JCP_QUARK = 0.09e-5

// ============================================================================
// Complex & 3x3 Matrix Linear Algebra
// ============================================================================

export interface Complex {
  readonly re: number
  readonly im: number
}

export type Mat3 = [
  [Complex, Complex, Complex],
  [Complex, Complex, Complex],
  [Complex, Complex, Complex],
]

export const C_ZERO: Complex = { re: 0, im: 0 }
export const C_ONE: Complex = { re: 1, im: 0 }

export function cNew(re: number, im: number): Complex {
  return { re, im }
}

export function cAdd(a: Complex, b: Complex): Complex {
  return { re: a.re + b.re, im: a.im + b.im }
}

export function cSub(a: Complex, b: Complex): Complex {
  return { re: a.re - b.re, im: a.im - b.im }
}

export function cNeg(a: Complex): Complex {
  return { re: -a.re, im: -a.im }
}

export function cMul(a: Complex, b: Complex): Complex {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}

export function cScale(a: Complex, s: number): Complex {
  return { re: a.re * s, im: a.im * s }
}

export function cConj(a: Complex): Complex {
  return { re: a.re, im: -a.im }
}

export function cNormSq(a: Complex): number {
  return a.re * a.re + a.im * a.im
}

export function cAbs(a: Complex): number {
  return Math.hypot(a.re, a.im)
}

export function cDiv(a: Complex, b: Complex): Complex {
  const d = cNormSq(b)
  return {
    re: (a.re * b.re + a.im * b.im) / d,
    im: (a.im * b.re - a.re * b.im) / d,
  }
}

export function cExp(a: Complex): Complex {
  const r = Math.exp(a.re)
  return { re: r * Math.cos(a.im), im: r * Math.sin(a.im) }
}

export function cPowi(a: Complex, n: number): Complex {
  if (n === 0) return C_ONE
  let base = n < 0 ? cDiv(C_ONE, a) : a
  let exp = Math.abs(n)
  let acc = C_ONE
  while (exp > 0) {
    if ((exp & 1) === 1) acc = cMul(acc, base)
    base = cMul(base, base)
    exp >>= 1
  }
  return acc
}

export function cSqrt(a: Complex): Complex {
  const r = cAbs(a)
  if (r === 0) return C_ZERO
  const re = Math.sqrt(Math.max(0, r + a.re) * 0.5)
  const imAbs = Math.sqrt(Math.max(0, r - a.re) * 0.5)
  return { re, im: a.im < 0 ? -imAbs : imAbs }
}

function zeroMat3(): Mat3 {
  return [
    [C_ZERO, C_ZERO, C_ZERO],
    [C_ZERO, C_ZERO, C_ZERO],
    [C_ZERO, C_ZERO, C_ZERO],
  ]
}

export function matMul(a: Mat3, b: Mat3): Mat3 {
  const out = zeroMat3()
  for (let i = 0; i < 3; i++) {
    const outRow = out[i]!
    const aRow = a[i]!
    for (let j = 0; j < 3; j++) {
      let s = C_ZERO
      for (let k = 0; k < 3; k++) {
        s = cAdd(s, cMul(aRow[k]!, b[k]![j]!))
      }
      outRow[j] = s
    }
  }
  return out
}

export function matDagger(a: Mat3): Mat3 {
  return [
    [cConj(a[0][0]), cConj(a[1][0]), cConj(a[2][0])],
    [cConj(a[0][1]), cConj(a[1][1]), cConj(a[2][1])],
    [cConj(a[0][2]), cConj(a[1][2]), cConj(a[2][2])],
  ]
}

export function matTranspose(a: Mat3): Mat3 {
  return [
    [a[0][0], a[1][0], a[2][0]],
    [a[0][1], a[1][1], a[2][1]],
    [a[0][2], a[1][2], a[2][2]],
  ]
}

export function matScale(a: Mat3, s: Complex): Mat3 {
  return [
    [cMul(a[0][0], s), cMul(a[0][1], s), cMul(a[0][2], s)],
    [cMul(a[1][0], s), cMul(a[1][1], s), cMul(a[1][2], s)],
    [cMul(a[2][0], s), cMul(a[2][1], s), cMul(a[2][2], s)],
  ]
}

function matAddScaled(a: Mat3, b: Mat3, sb: number): Mat3 {
  const out = zeroMat3()
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      out[i]![j] = cAdd(a[i]![j]!, cScale(b[i]![j]!, sb))
    }
  }
  return out
}

function matFrobNorm(a: Mat3): number {
  let s = 0
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      s += cNormSq(a[i]![j]!)
    }
  }
  return Math.sqrt(s)
}

export function matDiffRel(a: Mat3, b: Mat3): number {
  const diff = zeroMat3()
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      diff[i]![j] = cSub(a[i]![j]!, b[i]![j]!)
    }
  }
  return matFrobNorm(diff) / Math.max(matFrobNorm(a), matFrobNorm(b), 1e-30)
}

export function matInv3x3(m: Mat3): Mat3 {
  const [r0, r1, r2] = m
  const [a, b, c] = r0
  const [d, e, f] = r1
  const [g, h, i] = r2
  const c00 = cSub(cMul(e, i), cMul(f, h))
  const c01 = cSub(cMul(f, g), cMul(d, i))
  const c02 = cSub(cMul(d, h), cMul(e, g))
  const c10 = cSub(cMul(c, h), cMul(b, i))
  const c11 = cSub(cMul(a, i), cMul(c, g))
  const c12 = cSub(cMul(b, g), cMul(a, h))
  const c20 = cSub(cMul(b, f), cMul(c, e))
  const c21 = cSub(cMul(c, d), cMul(a, f))
  const c22 = cSub(cMul(a, e), cMul(b, d))
  const det = cAdd(cAdd(cMul(a, c00), cMul(b, c01)), cMul(c, c02))
  return [
    [cDiv(c00, det), cDiv(c10, det), cDiv(c20, det)],
    [cDiv(c01, det), cDiv(c11, det), cDiv(c21, det)],
    [cDiv(c02, det), cDiv(c12, det), cDiv(c22, det)],
  ]
}

export function hermitianEigen3x3(hIn: Mat3): { evals: [number, number, number]; u: Mat3 } {
  let a = zeroMat3()
  let maxDiag = 0
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      a[i]![j] = cScale(cAdd(hIn[i]![j]!, cConj(hIn[j]![i]!)), 0.5)
    }
    maxDiag = Math.max(maxDiag, Math.abs(a[i]![i]!.re))
  }
  const scale = maxDiag > 1e-300 ? maxDiag : 1.0
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      a[i]![j] = cScale(a[i]![j]!, 1 / scale)
    }
  }
  let u: Mat3 = [
    [C_ONE, C_ZERO, C_ZERO],
    [C_ZERO, C_ONE, C_ZERO],
    [C_ZERO, C_ZERO, C_ONE],
  ]

  for (let iter = 0; iter < 120; iter++) {
    let p = 0
    let q = 1
    let maxOff = 0
    for (let i = 0; i < 3; i++) {
      for (let j = i + 1; j < 3; j++) {
        const mag = cAbs(a[i]![j]!)
        if (mag > maxOff) {
          maxOff = mag
          p = i
          q = j
        }
      }
    }
    if (maxOff < 1e-16) break
    const apq = a[p]![q]!
    const phase = cScale(apq, 1 / maxOff)
    const app = a[p]![p]!.re
    const aqq = a[q]![q]!.re
    const tau = (aqq - app) / (2 * maxOff)
    const t =
      tau >= 0
        ? 1 / (tau + Math.sqrt(1 + tau * tau))
        : -1 / (-tau + Math.sqrt(1 + tau * tau))
    const c = 1 / Math.sqrt(1 + t * t)
    const s = t * c
    const g: Mat3 = [
      [C_ONE, C_ZERO, C_ZERO],
      [C_ZERO, C_ONE, C_ZERO],
      [C_ZERO, C_ZERO, C_ONE],
    ]
    g[p]![p] = cNew(c, 0)
    g[q]![q] = cNew(c, 0)
    g[p]![q] = cScale(phase, s)
    g[q]![p] = cScale(cConj(phase), -s)
    const gd = matDagger(g)
    a = matMul(matMul(gd, a), g)
    u = matMul(u, g)
  }

  const raw: [number, number, number] = [
    a[0][0].re * scale,
    a[1][1].re * scale,
    a[2][2].re * scale,
  ]
  const idx = [0, 1, 2].sort((i, j) => raw[i]! - raw[j]!)
  const evals: [number, number, number] = [raw[idx[0]!]!, raw[idx[1]!]!, raw[idx[2]!]!]
  const uSorted = zeroMat3()
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      uSorted[r]![c] = u[r]![idx[c]!]!
    }
  }
  return { evals, u: uSorted }
}

export function takagi3x3(mSym: Mat3): { masses: [number, number, number]; u: Mat3 } {
  const h = matMul(matDagger(mSym), mSym)
  const { evals, u } = hermitianEigen3x3(h)
  const masses: [number, number, number] = [
    Math.sqrt(Math.max(0, evals[0])),
    Math.sqrt(Math.max(0, evals[1])),
    Math.sqrt(Math.max(0, evals[2])),
  ]
  const diag = matMul(matMul(matTranspose(u), mSym), u)
  for (let col = 0; col < 3; col++) {
    const d = diag[col]![col]!
    const mag = cAbs(d)
    if (mag > 1e-30) {
      const phase = cScale(d, 1 / mag)
      const invSqrtPhase = cSqrt(cConj(phase))
      for (let row = 0; row < 3; row++) {
        u[row]![col] = cMul(u[row]![col]!, invSqrtPhase)
      }
    }
  }
  return { masses, u }
}

// ============================================================================
// Part 1: Live SL(2, Z)-Invariant CFIQL Supergravity Potential V(tau)
// ============================================================================

export interface ModularFormsCore {
  readonly eta: Complex
  readonly e2: Complex
  readonly e4: Complex
  readonly e6: Complex
  readonly j: Complex
}

export function evalModularFormsCore(tau: Complex): ModularFormsCore {
  const q = cExp(cMul(cNew(0, 2 * Math.PI), tau))
  const q124 = cExp(cMul(cNew(0, Math.PI / 12), tau))

  let prod = C_ONE
  let qPow = q
  for (let k = 1; k <= MODULAR_Q_TERMS; k++) {
    prod = cMul(prod, cSub(C_ONE, qPow))
    qPow = cMul(qPow, q)
  }
  const eta = cMul(q124, prod)

  let s1 = C_ZERO
  let s3 = C_ZERO
  let s5 = C_ZERO
  let qn = q
  for (let n = 1; n <= MODULAR_Q_TERMS; n++) {
    const term = cDiv(qn, cSub(C_ONE, qn))
    s1 = cAdd(s1, cScale(term, n))
    s3 = cAdd(s3, cScale(term, n * n * n))
    s5 = cAdd(s5, cScale(term, n * n * n * n * n))
    qn = cMul(qn, q)
  }
  const e2 = cSub(C_ONE, cScale(s1, 24))
  const e4 = cAdd(C_ONE, cScale(s3, 240))
  const e6 = cSub(C_ONE, cScale(s5, 504))
  const e4_3 = cMul(cMul(e4, e4), e4)
  const e6_2 = cMul(e6, e6)
  const j = cDiv(cScale(e4_3, 1728), cSub(e4_3, e6_2))
  return { eta, e2, e4, e6, j }
}

export function evalSugraPotentialAndGrad(
  tau: Complex,
  m: number,
  n: number,
  kahlerExponent = 3,
): { v: number; gx: number; gy: number } {
  const mf = evalModularFormsCore(tau)
  const { e2, e4, e6, eta } = mf
  const dE2 = cScale(cSub(cMul(e2, e2), e4), 1 / 12)
  const dE4 = cScale(cSub(cMul(e2, e4), e6), 1 / 3)
  const dE6 = cScale(cSub(cMul(e2, e6), cMul(e4, e4)), 0.5)

  const pEta = 6 + 12 * m + 8 * n
  const etaInvP = cDiv(C_ONE, cPowi(eta, pEta))
  const e6m = cPowi(e6, m)
  const e4n = cPowi(e4, n)
  const h = cMul(e6m, e4n)
  const w = cMul(h, etaInvP)

  const dE6m = m > 0 ? cScale(cMul(cPowi(e6, m - 1), dE6), m) : C_ZERO
  const dE4n = n > 0 ? cScale(cMul(cPowi(e4, n - 1), dE4), n) : C_ZERO
  const dH = cAdd(cMul(dE6m, e4n), cMul(e6m, dE4n))

  const ddE4 = cScale(cSub(cAdd(cMul(dE2, e4), cMul(e2, dE4)), dE6), 1 / 3)
  const ddE6 = cScale(cSub(cAdd(cMul(dE2, e6), cMul(e2, dE6)), cScale(cMul(e4, dE4), 2)), 0.5)

  const ddE6m =
    m >= 2
      ? cAdd(
          cScale(cMul(cMul(cPowi(e6, m - 2), dE6), dE6), m * (m - 1)),
          cScale(cMul(cPowi(e6, m - 1), ddE6), m),
        )
      : m === 1
        ? ddE6
        : C_ZERO
  const ddE4n =
    n >= 2
      ? cAdd(
          cScale(cMul(cMul(cPowi(e4, n - 2), dE4), dE4), n * (n - 1)),
          cScale(cMul(cPowi(e4, n - 1), ddE4), n),
        )
      : n === 1
        ? ddE4
        : C_ZERO

  const ddH = cAdd(cAdd(cMul(ddE6m, e4n), cScale(cMul(dE6m, dE4n), 2)), cMul(e6m, ddE4n))

  const alpha = pEta / 24
  const dW = cMul(cSub(dH, cScale(cMul(h, e2), alpha)), etaInvP)
  const ddW = cMul(
    cAdd(
      cSub(cSub(ddH, cScale(cMul(dH, e2), 2 * alpha)), cScale(cMul(h, dE2), alpha)),
      cScale(cMul(cMul(h, e2), e2), alpha * alpha),
    ),
    etaInvP,
  )

  const twoPiI = cNew(0, 2 * Math.PI)
  const wT = cMul(twoPiI, dW)
  const wTT = cMul(cMul(twoPiI, twoPiI), ddW)

  const y = tau.im
  const eK = Math.pow(2 * y, -kahlerExponent)
  const kT = cNew(0, kahlerExponent / (2 * y))
  const kTTInv = (4 * y * y) / kahlerExponent
  const dw = cAdd(wT, cMul(kT, w))
  const v = eK * (kTTInv * cNormSq(dw) - 3 * cNormSq(w))

  // Exact analytic Wirtinger gradient for K = -3 ln(2 y)
  const termA = cAdd(
    cAdd(wTT, cScale(cMul(kT, wT), 4 / 3)),
    cScale(cMul(cMul(kT, kT), w), 2 / 3),
  )
  const dvDtau = cScale(
    cSub(cScale(cMul(termA, cConj(dw)), kTTInv), cScale(cMul(dw, cConj(w)), 2)),
    eK,
  )
  return { v, gx: 2 * dvDtau.re, gy: -2 * dvDtau.im }
}

export function evalSugraHessian(
  tau: Complex,
  m: number,
  n: number,
): { hxx: number; hxy: number; hyy: number; tr: number; det: number; eigMin: number; eigMax: number } {
  const h = 1e-6
  const xp = evalSugraPotentialAndGrad(cNew(tau.re + h, tau.im), m, n)
  const xm = evalSugraPotentialAndGrad(cNew(tau.re - h, tau.im), m, n)
  const yp = evalSugraPotentialAndGrad(cNew(tau.re, tau.im + h), m, n)
  const ym = evalSugraPotentialAndGrad(cNew(tau.re, tau.im - h), m, n)
  const hxx = (xp.gx - xm.gx) / (2 * h)
  const hyy = (yp.gy - ym.gy) / (2 * h)
  const hxy = 0.5 * ((xp.gy - xm.gy) / (2 * h) + (yp.gx - ym.gx) / (2 * h))
  const tr = hxx + hyy
  const det = hxx * hyy - hxy * hxy
  const disc = Math.sqrt(Math.max(0, tr * tr - 4 * det))
  const eigMin = 0.5 * (tr - disc)
  const eigMax = 0.5 * (tr + disc)
  return { hxx, hxy, hyy, tr, det, eigMin, eigMax }
}

export interface ModuliVacuum {
  readonly m: number
  readonly n: number
  readonly tauRe: number
  readonly tauIm: number
  readonly tauAbs: number
  readonly distToOmega: number
  readonly distToI: number
  readonly vMin: number
  readonly vAtOmega: number
  readonly vAtI: number
  readonly gradNormRaw: number
  readonly gradNormRel: number
  readonly hessTrace: number
  readonly hessDet: number
  readonly hessEigMin: number
  readonly hessEigMax: number
  readonly omegaHessTrace: number
  readonly omegaHessDet: number
  readonly sl2zSRelErr: number
  readonly sl2zTRelErr: number
  readonly sl2zStRelErr: number
  readonly classification: string
}

function mapToFundamentalDomain(tauIn: Complex): Complex {
  let tau = tauIn
  for (let iter = 0; iter < 32; iter++) {
    const shift = Math.floor(tau.re + 0.5)
    if (shift !== 0) tau = cNew(tau.re - shift, tau.im)
    if (cNormSq(tau) < 1 - 1e-14) {
      tau = cDiv(cNeg(C_ONE), tau)
    } else {
      break
    }
  }
  return tau
}

function refineSugraFromSeed(seed: Complex, m: number, n: number): Complex {
  let tau = seed
  for (let iter = 0; iter < 80; iter++) {
    const { v: v0, gx, gy } = evalSugraPotentialAndGrad(tau, m, n)
    const gnorm = Math.hypot(gx, gy)
    if (gnorm / Math.max(Math.abs(v0), 1) < 1e-15) {
      const h = evalSugraHessian(tau, m, n)
      if (h.eigMin > 0 && h.det > 0) break
    }
    const { hxx, hxy, hyy, tr, det, eigMin } = evalSugraHessian(tau, m, n)
    let dx = 0
    let dy = 0
    if (eigMin > 0 && det > 0) {
      dx = -(hyy * gx - hxy * gy) / det
      dy = -(-hxy * gx + hxx * gy) / det
    } else {
      const shift = Math.max(-eigMin, 0) + 0.1 * Math.max(Math.abs(tr), 1)
      const a00 = hxx + shift
      const a11 = hyy + shift
      const dReg = a00 * a11 - hxy * hxy
      if (gnorm / Math.max(Math.abs(v0), 1) > 1e-10 && dReg > 0) {
        dx = -(a11 * gx - hxy * gy) / dReg
        dy = -(-hxy * gx + a00 * gy) / dReg
      } else {
        const vx = Math.abs(hxy) > 1e-30 ? hxy : hxx <= hyy ? 1 : 0
        const vy = Math.abs(hxy) > 1e-30 ? eigMin - hxx : hxx <= hyy ? 0 : 1
        const vn = Math.max(Math.hypot(vx, vy), 1e-30)
        const ux = vx / vn
        const uy = vy / vn
        const step = 2e-3
        const vp = evalSugraPotentialAndGrad(cNew(tau.re + step * ux, tau.im + step * uy), m, n).v
        const vm = evalSugraPotentialAndGrad(cNew(tau.re - step * ux, tau.im - step * uy), m, n).v
        if (vp < vm) {
          dx = step * ux
          dy = step * uy
        } else {
          dx = -step * ux
          dy = -step * uy
        }
      }
    }

    let alpha = 1.0
    let improved = false
    const posDef = eigMin > 0 && det > 0
    for (let ls = 0; ls < 30; ls++) {
      const nx = tau.re + alpha * dx
      const ny = tau.im + alpha * dy
      if (ny > 0.55) {
        const cand = cNew(nx, ny)
        const cEval = evalSugraPotentialAndGrad(cand, m, n)
        const cgnorm = Math.hypot(cEval.gx, cEval.gy)
        const ok =
          cEval.v < v0 ||
          (posDef && cEval.v <= v0 + 1e-12 * Math.max(Math.abs(v0), 1) && cgnorm < gnorm)
        if (Number.isFinite(cEval.v) && ok) {
          tau = cand
          improved = true
          break
        }
      }
      alpha *= 0.5
    }
    if (!improved) break
  }
  return tau
}

export function findSugraMinimum(m: number, n: number, dense: boolean): ModuliVacuum {
  const nx = dense ? 100 : 50
  const ny = dense ? 140 : 70
  let bestGridTau = cNew(0.48, 0.89)
  let bestGridV = Number.POSITIVE_INFINITY
  for (let ix = 0; ix <= nx; ix++) {
    const x = (0.5 * ix) / nx
    const yMin = Math.sqrt(Math.max(0, 1 - x * x))
    for (let iy = 0; iy <= ny; iy++) {
      const y = yMin + ((2.4 - yMin) * iy) / ny
      const t = cNew(x, y)
      const v = evalSugraPotentialAndGrad(t, m, n).v
      if (Number.isFinite(v) && v < bestGridV) {
        bestGridV = v
        bestGridTau = t
      }
    }
  }

  let bestWedgeTau = cNew(0.492, 0.876)
  let bestWedgeV = Number.POSITIVE_INFINITY
  const rSteps = dense ? 48 : 24
  const aSteps = dense ? 48 : 24
  for (let ir = 1; ir <= rSteps; ir++) {
    const rad = 0.002 + (0.06 * ir) / rSteps
    for (let ia = 1; ia < aSteps; ia++) {
      const ang = Math.PI * 0.52 + (Math.PI * 0.44 * ia) / aSteps
      const x = 0.5 + rad * Math.cos(ang)
      const y = 0.5 * Math.sqrt(3) + rad * Math.sin(ang)
      if (x > 0 && x < 0.5 && x * x + y * y > 1) {
        const t = cNew(x, y)
        const v = evalSugraPotentialAndGrad(t, m, n).v
        if (Number.isFinite(v) && v < bestWedgeV) {
          bestWedgeV = v
          bestWedgeTau = t
        }
      }
    }
  }

  const seeds: Complex[] = [
    bestGridTau,
    bestWedgeTau,
    cNew(0.484, 0.884),
    cNew(0.492, 0.8755),
    cNew(0.4947, 0.8724),
    cNew(0.24, 0.972),
    cNew(0, 1.235),
    cNew(0, 1.0),
  ]

  let tau = bestGridTau
  let bestV = Number.POSITIVE_INFINITY
  let bestPosDef = false
  for (const seed of seeds) {
    const mapped = mapToFundamentalDomain(refineSugraFromSeed(seed, m, n))
    const vc = evalSugraPotentialAndGrad(mapped, m, n).v
    const h = evalSugraHessian(mapped, m, n)
    const posDef = h.tr > 0 && h.det > 0 && h.eigMin > 0
    const better = posDef && !bestPosDef ? true : posDef === bestPosDef ? vc < bestV : false
    if (Number.isFinite(vc) && better) {
      bestV = vc
      bestPosDef = posDef
      tau = mapped
    }
  }

  tau = mapToFundamentalDomain(refineSugraFromSeed(tau, m, n))
  if (Math.abs(tau.re) < 1e-11) tau = cNew(0, tau.im)
  else if (tau.re < 0) tau = cNew(-tau.re, tau.im)

  const { v: vMin, gx, gy } = evalSugraPotentialAndGrad(tau, m, n)
  const gradNormRaw = Math.hypot(gx, gy)
  const gradNormRel = gradNormRaw / Math.max(Math.abs(vMin), 1)
  const hess = evalSugraHessian(tau, m, n)
  const omegaPlus = cNew(0.5, 0.5 * Math.sqrt(3))
  const vAtOmega = evalSugraPotentialAndGrad(omegaPlus, m, n).v
  const vAtI = evalSugraPotentialAndGrad(cNew(0, 1), m, n).v
  const omegaHess = evalSugraHessian(omegaPlus, m, n)

  const vS = evalSugraPotentialAndGrad(cDiv(cNeg(C_ONE), tau), m, n).v
  const vT = evalSugraPotentialAndGrad(cAdd(tau, C_ONE), m, n).v
  const vSt = evalSugraPotentialAndGrad(cDiv(cNeg(C_ONE), cAdd(tau, C_ONE)), m, n).v
  const denom = Math.max(Math.abs(vMin), 1)
  const sl2zSRelErr = Math.abs(vS - vMin) / denom
  const sl2zTRelErr = Math.abs(vT - vMin) / denom
  const sl2zStRelErr = Math.abs(vSt - vMin) / denom

  const distToOmega = cAbs(cSub(tau, omegaPlus))
  const distToI = cAbs(cSub(tau, cNew(0, 1)))
  const tauAbs = cAbs(tau)

  const classification =
    distToI < 1e-7
      ? 'fixed_point_i_cp_conserving'
      : distToOmega < 1e-7
        ? 'fixed_point_omega_cp_conserving'
        : Math.abs(tau.re) < 1e-7
          ? 'imaginary_axis_cp_conserving'
          : Math.abs(tauAbs - 1) < 1e-7
            ? 'unit_circle_arc_cp_conserving'
            : 'interior_near_omega_cp_violating'

  return {
    m,
    n,
    tauRe: tau.re,
    tauIm: tau.im,
    tauAbs,
    distToOmega,
    distToI,
    vMin,
    vAtOmega,
    vAtI,
    gradNormRaw,
    gradNormRel,
    hessTrace: hess.tr,
    hessDet: hess.det,
    hessEigMin: hess.eigMin,
    hessEigMax: hess.eigMax,
    omegaHessTrace: omegaHess.tr,
    omegaHessDet: omegaHess.det,
    sl2zSRelErr,
    sl2zTRelErr,
    sl2zStRelErr,
    classification,
  }
}

// ============================================================================
// Part 2: A_4-Covariant Lepton + Type-I Seesaw & Shared-tau_* Quark Audit
// ============================================================================

export interface A4Forms {
  readonly y2: [Complex, Complex, Complex]
  readonly y4: [Complex, Complex, Complex]
  readonly y4_1: Complex
  readonly y4_1p: Complex
  readonly y6_1: [Complex, Complex, Complex]
  readonly y6_2: [Complex, Complex, Complex]
  readonly y6Singlet: Complex
}

export function evalA4Forms(tau: Complex): A4Forms {
  const omega = cNew(-0.5, 0.5 * Math.sqrt(3))
  const omega2 = cConj(omega)
  const e2_3t = evalModularFormsCore(cScale(tau, 3)).e2
  const e2_t3 = evalModularFormsCore(cScale(tau, 1 / 3)).e2
  const e2_t3_1 = evalModularFormsCore(cScale(cAdd(tau, C_ONE), 1 / 3)).e2
  const e2_t3_2 = evalModularFormsCore(cScale(cAdd(tau, cNew(2, 0)), 1 / 3)).e2

  const y1 = cScale(cSub(cScale(e2_3t, 27), cAdd(cAdd(e2_t3, e2_t3_1), e2_t3_2)), 1 / 24)
  const y2 = cScale(cAdd(cAdd(e2_t3, cMul(e2_t3_1, omega2)), cMul(e2_t3_2, omega)), 1 / 12)
  const y3 = cScale(cAdd(cAdd(e2_t3, cMul(e2_t3_1, omega)), cMul(e2_t3_2, omega2)), 1 / 12)

  const y4: [Complex, Complex, Complex] = [
    cSub(cMul(y1, y1), cMul(y2, y3)),
    cSub(cMul(y3, y3), cMul(y1, y2)),
    cSub(cMul(y2, y2), cMul(y1, y3)),
  ]
  const y4_1 = cAdd(cMul(y1, y1), cScale(cMul(y2, y3), 2))
  const y4_1p = cAdd(cMul(y3, y3), cScale(cMul(y1, y2), 2))
  const y6_1: [Complex, Complex, Complex] = [cMul(y4_1, y1), cMul(y4_1, y2), cMul(y4_1, y3)]
  const y6_2: [Complex, Complex, Complex] = [cMul(y4_1p, y3), cMul(y4_1p, y1), cMul(y4_1p, y2)]
  const y6Singlet = cSub(
    cAdd(cAdd(cMul(cMul(y1, y1), y1), cMul(cMul(y2, y2), y2)), cMul(cMul(y3, y3), y3)),
    cScale(cMul(cMul(y1, y2), y3), 3),
  )
  return { y2: [y1, y2, y3], y4, y4_1, y4_1p, y6_1, y6_2, y6Singlet }
}

export function rhoS(): Mat3 {
  const t = 1 / 3
  return [
    [cNew(-t, 0), cNew(2 * t, 0), cNew(2 * t, 0)],
    [cNew(2 * t, 0), cNew(-t, 0), cNew(2 * t, 0)],
    [cNew(2 * t, 0), cNew(2 * t, 0), cNew(-t, 0)],
  ]
}

export function rhoT(): Mat3 {
  const w = cNew(-0.5, 0.5 * Math.sqrt(3))
  const w2 = cConj(w)
  return [
    [C_ONE, C_ZERO, C_ZERO],
    [C_ZERO, w, C_ZERO],
    [C_ZERO, C_ZERO, w2],
  ]
}

function a4MS(y: [Complex, Complex, Complex]): Mat3 {
  const [y1, y2, y3] = y
  return [
    [cScale(y1, 2), cNeg(y3), cNeg(y2)],
    [cNeg(y3), cScale(y2, 2), cNeg(y1)],
    [cNeg(y2), cNeg(y1), cScale(y3, 2)],
  ]
}

function a4MA(y: [Complex, Complex, Complex]): Mat3 {
  const [y1, y2, y3] = y
  return [
    [C_ZERO, y3, cNeg(y2)],
    [cNeg(y3), C_ZERO, y1],
    [y2, cNeg(y1), C_ZERO],
  ]
}

function a4P1(): Mat3 {
  return [
    [C_ONE, C_ZERO, C_ZERO],
    [C_ZERO, C_ZERO, C_ONE],
    [C_ZERO, C_ONE, C_ZERO],
  ]
}

function a4P1pp(): Mat3 {
  return [
    [C_ZERO, C_ZERO, C_ONE],
    [C_ZERO, C_ONE, C_ZERO],
    [C_ONE, C_ZERO, C_ZERO],
  ]
}

export function buildMe(f: A4Forms, a1: number, a2: number): Mat3 {
  const base = matScale(a4P1(), f.y6Singlet)
  return matAddScaled(matAddScaled(base, a4MS(f.y6_2), a1), a4MA(f.y6_2), a2)
}

export function buildMd(f: A4Forms, cA: number, gD: number, useWrongProjector = false): Mat3 {
  const base = matAddScaled(a4MS(f.y4), a4MA(f.y4), cA)
  const proj = useWrongProjector ? a4P1pp() : a4P1()
  return matAddScaled(base, matScale(proj, f.y4_1), gD)
}

export function buildMr(f: A4Forms, gR: number, useWrongProjector = false): Mat3 {
  const wrongP1p: Mat3 = [
    [C_ZERO, C_ONE, C_ZERO],
    [C_ONE, C_ZERO, C_ZERO],
    [C_ZERO, C_ZERO, C_ONE],
  ]
  const proj = useWrongProjector ? wrongP1p : a4P1pp()
  return matAddScaled(a4MS(f.y4), matScale(proj, f.y4_1p), gR)
}

export function buildMnu(
  f: A4Forms,
  cA: number,
  gD: number,
  gR: number,
  useWrongProjector = false,
): Mat3 {
  const md = buildMd(f, cA, gD, false)
  const mr = buildMr(f, gR, useWrongProjector)
  const mrInv = matInv3x3(mr)
  const mnu = matMul(matMul(matTranspose(md), mrInv), md)
  const out = zeroMat3()
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      out[i]![j] = cScale(cAdd(mnu[i]![j]!, mnu[j]![i]!), -0.5)
    }
  }
  return out
}

export function buildMuQuark(f: A4Forms, u1: number, u2: number, u3: number): Mat3 {
  const { y2, y4, y6_1: y6, y6_2: y6b } = f
  return [
    [cScale(y2[0], u1), cScale(y2[2], u1), cScale(y2[1], u1)],
    [cScale(y4[2], u2), cScale(y4[1], u2), cScale(y4[0], u2)],
    [
      cAdd(y6[1], cScale(y6b[1], u3)),
      cAdd(y6[0], cScale(y6b[0], u3)),
      cAdd(y6[2], cScale(y6b[2], u3)),
    ],
  ]
}

export function buildMdQuark(f: A4Forms, d1: number, d2: number, d3: number): Mat3 {
  const { y4, y6_1: y6, y6_2: y6b } = f
  return [
    [
      cAdd(cScale(y6[0], d1), cScale(y6b[0], d2)),
      cAdd(cScale(y6[2], d1), cScale(y6b[2], d2)),
      cAdd(cScale(y6[1], d1), cScale(y6b[1], d2)),
    ],
    [cScale(y6[1], d3), cScale(y6[0], d3), cScale(y6[2], d3)],
    [y4[2], y4[1], y4[0]],
  ]
}

function applyKahlerRowWeights(m: Mat3, tau: Complex, weights: [number, number, number]): Mat3 {
  const twoIm = 2 * tau.im
  const out = zeroMat3()
  for (let r = 0; r < 3; r++) {
    const s = Math.pow(twoIm, 0.5 * weights[r]!)
    for (let c = 0; c < 3; c++) {
      out[r]![c] = cScale(m[r]![c]!, s)
    }
  }
  return out
}

export interface LeptonSeesawObservables {
  readonly meMtau: number
  readonly mmuMtau: number
  readonly m1Ev: number
  readonly m2Ev: number
  readonly m3Ev: number
  readonly dm21Ev2: number
  readonly dm31Ev2: number
  readonly s12Sq: number
  readonly s13Sq: number
  readonly s23Sq: number
  readonly jcp: number
  readonly deltaCpDeg: number
  readonly sigmaMnuEv: number
  readonly mBbMev: number
  readonly chi2_7Fitted: number
  readonly chi2_8WithDcp: number
}

export function evalLeptonSeesaw(
  tau: Complex,
  a1: number,
  a2: number,
  cA: number,
  gD: number,
  gR: number,
  sNu: number,
): LeptonSeesawObservables {
  const f = evalA4Forms(tau)
  const me = buildMe(f, a1, a2)
  const { evals: eEvals, u: ue } = hermitianEigen3x3(matMul(matDagger(me), me))
  const me1 = Math.sqrt(Math.max(0, eEvals[0]))
  const me2 = Math.sqrt(Math.max(0, eEvals[1]))
  const me3 = Math.max(Math.sqrt(Math.max(0, eEvals[2])), 1e-30)
  const meMtau = me1 / me3
  const mmuMtau = me2 / me3

  const mnu = buildMnu(f, cA, gD, gR)
  const { masses: mRaw, u: unu } = takagi3x3(mnu)
  const m1Ev = mRaw[0] * sNu
  const m2Ev = mRaw[1] * sNu
  const m3Ev = mRaw[2] * sNu
  const dm21Ev2 = m2Ev * m2Ev - m1Ev * m1Ev
  const dm31Ev2 = m3Ev * m3Ev - m1Ev * m1Ev
  const sigmaMnuEv = m1Ev + m2Ev + m3Ev

  const uPmns = matMul(matDagger(ue), unu)
  const s13Sq = cNormSq(uPmns[0][2])
  const c13Sq = Math.max(1 - s13Sq, 1e-30)
  const s12Sq = cNormSq(uPmns[0][1]) / c13Sq
  const s23Sq = cNormSq(uPmns[1][2]) / c13Sq
  const jcp = cMul(
    cMul(cMul(uPmns[0][0], uPmns[1][1]), cConj(uPmns[0][1])),
    cConj(uPmns[1][0]),
  ).im

  const c12Sq = Math.max(1 - s12Sq, 0)
  const c23Sq = Math.max(1 - s23Sq, 0)
  const jMax = Math.sqrt(s12Sq * c12Sq * s23Sq * c23Sq * s13Sq) * c13Sq
  const sinD = Math.max(-1, Math.min(1, jcp / Math.max(jMax, 1e-30)))
  const uMu1Sq = cNormSq(uPmns[1][0])
  const denomCos = Math.max(2 * Math.sqrt(s12Sq * c12Sq * s23Sq * c23Sq * s13Sq), 1e-30)
  const cosD = Math.max(
    -1,
    Math.min(1, (uMu1Sq - s12Sq * c23Sq - c12Sq * s23Sq * s13Sq) / denomCos),
  )
  let deltaCpDeg = (Math.atan2(sinD, cosD) * 180) / Math.PI
  if (deltaCpDeg < 0) deltaCpDeg += 360

  const mnuEBasis = matMul(matMul(matTranspose(ue), mnu), ue)
  const mBbMev = cAbs(mnuEBasis[0][0]) * sNu * 1e3

  let chi2_7 = 0
  chi2_7 += Math.pow((meMtau - TARGET_ME_MTAU) / SIGMA_ME_MTAU, 2)
  chi2_7 += Math.pow((mmuMtau - TARGET_MMU_MTAU) / SIGMA_MMU_MTAU, 2)
  chi2_7 += Math.pow((dm21Ev2 - TARGET_DM21_EV2) / SIGMA_DM21_EV2, 2)
  chi2_7 += Math.pow((dm31Ev2 - TARGET_DM31_EV2) / SIGMA_DM31_EV2, 2)
  chi2_7 += Math.pow((s12Sq - TARGET_S12_SQ) / SIGMA_S12_SQ, 2)
  chi2_7 += Math.pow((s13Sq - TARGET_S13_SQ) / SIGMA_S13_SQ, 2)
  chi2_7 += Math.pow((s23Sq - TARGET_S23_SQ) / SIGMA_S23_SQ, 2)

  const dDcp = ((deltaCpDeg - TARGET_DCP_DEG + 540) % 360) - 180
  const chi2_8 = chi2_7 + Math.pow(dDcp / SIGMA_DCP_DEG, 2)

  return {
    meMtau,
    mmuMtau,
    m1Ev,
    m2Ev,
    m3Ev,
    dm21Ev2,
    dm31Ev2,
    s12Sq,
    s13Sq,
    s23Sq,
    jcp,
    deltaCpDeg,
    sigmaMnuEv,
    mBbMev,
    chi2_7Fitted: chi2_7,
    chi2_8WithDcp: chi2_8,
  }
}

function nelderMead(
  x0: number[],
  steps: number[],
  maxIter: number,
  f: (p: number[]) => number,
): { best: number[]; val: number } {
  const n = x0.length
  const simplex: { x: number[]; v: number }[] = [{ x: [...x0], v: f(x0) }]
  for (let i = 0; i < n; i++) {
    const p = [...x0]
    p[i] = p[i]! + steps[i]!
    simplex.push({ x: p, v: f(p) })
  }
  for (let iter = 0; iter < maxIter; iter++) {
    simplex.sort((a, b) => a.v - b.v)
    if (Math.abs(simplex[n]!.v - simplex[0]!.v) < 1e-17) break
    const c = new Array<number>(n).fill(0)
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        c[j] = c[j]! + simplex[i]!.x[j]! / n
      }
    }
    const worst = simplex[n]!
    const xr = c.map((cj, j) => cj + (cj - worst.x[j]!))
    const fr = f(xr)
    if (fr < simplex[0]!.v) {
      const xe = c.map((cj, j) => cj + 2 * (xr[j]! - cj))
      const fe = f(xe)
      simplex[n] = fe < fr ? { x: xe, v: fe } : { x: xr, v: fr }
    } else if (fr < simplex[n - 1]!.v) {
      simplex[n] = { x: xr, v: fr }
    } else {
      const xc =
        fr < worst.v
          ? c.map((cj, j) => cj + 0.5 * (xr[j]! - cj))
          : c.map((cj, j) => cj + 0.5 * (worst.x[j]! - cj))
      const fc = f(xc)
      if (fc < worst.v) {
        simplex[n] = { x: xc, v: fc }
      } else {
        const bestX = simplex[0]!.x
        for (let i = 1; i <= n; i++) {
          const nx = simplex[i]!.x.map((val, j) => bestX[j]! + 0.5 * (val - bestX[j]!))
          simplex[i] = { x: nx, v: f(nx) }
        }
      }
    }
  }
  simplex.sort((a, b) => a.v - b.v)
  return { best: simplex[0]!.x, val: simplex[0]!.v }
}

export interface LeptonFitResult {
  readonly a1: number
  readonly a2: number
  readonly cA: number
  readonly gD: number
  readonly gR: number
  readonly sNu: number
  readonly obs: LeptonSeesawObservables
  readonly obsCpConj: LeptonSeesawObservables
  readonly chi2_5Ca0Ablation: number
  readonly meSCovErr: number
  readonly meTCovErr: number
  readonly mdSCovErr: number
  readonly mdTCovErr: number
  readonly mrSCovErr: number
  readonly mrTCovErr: number
  readonly mnuSCovErr: number
  readonly mnuTCovErr: number
  readonly pmnsSl2zSErr: number
  readonly pmnsSl2zTErr: number
  readonly meBareMaxMin: number
  readonly allBareMaxMin: number
}

export function fitLeptonSeesawAtTau(
  tau: Complex,
  full: boolean,
  useWrongMrProjector = false,
): LeptonFitResult {
  const itersMe = full ? 1800 : 800
  const itersNu = full ? 4000 : 2000
  const itersAblation = full ? 2400 : 1200
  const f = evalA4Forms(tau)

  const meFit = nelderMead([-0.5, 1.68], [0.05, 0.05], itersMe, (p) => {
    const me = buildMe(f, p[0]!, p[1]!)
    const { evals } = hermitianEigen3x3(matMul(matDagger(me), me))
    const m1 = Math.sqrt(Math.max(0, evals[0]))
    const m2 = Math.sqrt(Math.max(0, evals[1]))
    const m3 = Math.max(Math.sqrt(Math.max(0, evals[2])), 1e-30)
    const r1 = (m1 / m3 - TARGET_ME_MTAU) / TARGET_ME_MTAU
    const r2 = (m2 / m3 - TARGET_MMU_MTAU) / TARGET_MMU_MTAU
    return r1 * r1 + r2 * r2
  })
  const a1 = meFit.best[0]!
  const a2 = meFit.best[1]!

  const me = buildMe(f, a1, a2)
  const { u: ue } = hermitianEigen3x3(matMul(matDagger(me), me))
  const ueDag = matDagger(ue)

  const nuChi2_5 = (cA: number, gD: number, gR: number, sNu: number): number => {
    const mnu = buildMnu(f, cA, gD, gR, useWrongMrProjector)
    const { masses: mr, u: unu } = takagi3x3(mnu)
    const m1 = mr[0] * sNu
    const m2 = mr[1] * sNu
    const m3 = mr[2] * sNu
    const dm21 = m2 * m2 - m1 * m1
    const dm31 = m3 * m3 - m1 * m1
    const u = matMul(ueDag, unu)
    const s13 = cNormSq(u[0][2])
    const c13 = Math.max(1 - s13, 1e-30)
    const s12 = cNormSq(u[0][1]) / c13
    const s23 = cNormSq(u[1][2]) / c13
    return (
      Math.pow((dm21 - TARGET_DM21_EV2) / SIGMA_DM21_EV2, 2) +
      Math.pow((dm31 - TARGET_DM31_EV2) / SIGMA_DM31_EV2, 2) +
      Math.pow((s12 - TARGET_S12_SQ) / SIGMA_S12_SQ, 2) +
      Math.pow((s13 - TARGET_S13_SQ) / SIGMA_S13_SQ, 2) +
      Math.pow((s23 - TARGET_S23_SQ) / SIGMA_S23_SQ, 2)
    )
  }

  const nuFit = nelderMead([0.5, -46.88, -1.123, 0.00275], [0.15, 2.0, 0.08, 0.0004], itersNu, (p) =>
    nuChi2_5(p[0]!, p[1]!, p[2]!, Math.abs(p[3]!)),
  )
  const cA = nuFit.best[0]!
  const gD = nuFit.best[1]!
  const gR = nuFit.best[2]!
  const sNu = Math.abs(nuFit.best[3]!)

  const ablationFit = nelderMead(
    [-46.88, -1.123, 0.00275],
    [5.0, 0.2, 0.0005],
    itersAblation,
    (p) => nuChi2_5(0.0, p[0]!, p[1]!, Math.abs(p[2]!)),
  )
  const chi2_5Ca0Ablation = ablationFit.val

  const obs = evalLeptonSeesaw(tau, a1, a2, cA, gD, gR, sNu)
  const obsCpConj = evalLeptonSeesaw(cNew(-tau.re, tau.im), a1, a2, cA, gD, gR, sNu)

  const rs = rhoS()
  const rtInv = matDagger(rhoT())
  const rsT = matTranspose(rs)
  const rtInvT = matTranspose(rtInv)

  const tauS = cDiv(cNeg(C_ONE), tau)
  const tauT = cAdd(tau, C_ONE)
  const fs = evalA4Forms(tauS)
  const ft = evalA4Forms(tauT)
  const negTau = cNeg(tau)
  const w6 = cPowi(negTau, 6)
  const w4 = cPowi(negTau, 4)

  const meTau = buildMe(f, a1, a2)
  const meSCovErr = matDiffRel(buildMe(fs, a1, a2), matScale(matMul(matMul(rsT, meTau), rs), w6))
  const meTCovErr = matDiffRel(buildMe(ft, a1, a2), matMul(matMul(rtInvT, meTau), rtInv))

  const mdTau = buildMd(f, cA, gD)
  const mdSCovErr = matDiffRel(
    buildMd(fs, cA, gD),
    matScale(matMul(matMul(rsT, mdTau), rs), w4),
  )
  const mdTCovErr = matDiffRel(buildMd(ft, cA, gD), matMul(matMul(rtInvT, mdTau), rtInv))

  const mrTau = buildMr(f, gR, useWrongMrProjector)
  const mrSCovErr = matDiffRel(
    buildMr(fs, gR, useWrongMrProjector),
    matScale(matMul(matMul(rsT, mrTau), rs), w4),
  )
  const mrTCovErr = matDiffRel(
    buildMr(ft, gR, useWrongMrProjector),
    matMul(matMul(rtInvT, mrTau), rtInv),
  )

  const mnuTau = buildMnu(f, cA, gD, gR, useWrongMrProjector)
  const mnuSCovErr = matDiffRel(
    buildMnu(fs, cA, gD, gR, useWrongMrProjector),
    matScale(matMul(matMul(rsT, mnuTau), rs), w4),
  )
  const mnuTCovErr = matDiffRel(
    buildMnu(ft, cA, gD, gR, useWrongMrProjector),
    matMul(matMul(rtInvT, mnuTau), rtInv),
  )

  const obsS = evalLeptonSeesaw(tauS, a1, a2, cA, gD, gR, sNu / Math.pow(cAbs(tau), 4))
  const obsT = evalLeptonSeesaw(tauT, a1, a2, cA, gD, gR, sNu)
  const pmnsSl2zSErr = Math.max(
    Math.abs(obsS.s12Sq - obs.s12Sq),
    Math.abs(obsS.s13Sq - obs.s13Sq),
    Math.abs(obsS.s23Sq - obs.s23Sq),
    Math.abs(obsS.dm21Ev2 - obs.dm21Ev2) / obs.dm21Ev2,
    Math.abs(obsS.dm31Ev2 - obs.dm31Ev2) / obs.dm31Ev2,
    Math.abs(obsS.deltaCpDeg - obs.deltaCpDeg) / 360,
  )
  const pmnsSl2zTErr = Math.max(
    Math.abs(obsT.s12Sq - obs.s12Sq),
    Math.abs(obsT.s13Sq - obs.s13Sq),
    Math.abs(obsT.s23Sq - obs.s23Sq),
    Math.abs(obsT.dm21Ev2 - obs.dm21Ev2) / obs.dm21Ev2,
    Math.abs(obsT.dm31Ev2 - obs.dm31Ev2) / obs.dm31Ev2,
    Math.abs(obsT.deltaCpDeg - obs.deltaCpDeg) / 360,
  )

  const meC = [1, Math.abs(a1), Math.abs(a2)]
  const meBareMaxMin = Math.max(...meC) / Math.min(...meC)
  const allC = [1, Math.abs(a1), Math.abs(a2), Math.abs(cA), Math.abs(gD), Math.abs(gR)]
  const allBareMaxMin = Math.max(...allC) / Math.min(...allC)

  return {
    a1,
    a2,
    cA,
    gD,
    gR,
    sNu,
    obs,
    obsCpConj,
    chi2_5Ca0Ablation,
    meSCovErr,
    meTCovErr,
    mdSCovErr,
    mdTCovErr,
    mrSCovErr,
    mrTCovErr,
    mnuSCovErr,
    mnuTCovErr,
    pmnsSl2zSErr,
    pmnsSl2zTErr,
    meBareMaxMin,
    allBareMaxMin,
  }
}

export interface QuarkAuditResult {
  readonly u1: number
  readonly u2: number
  readonly u3: number
  readonly d1: number
  readonly d2: number
  readonly d3: number
  readonly muMt: number
  readonly mcMt: number
  readonly mdMb: number
  readonly msMb: number
  readonly vUs: number
  readonly vCb: number
  readonly vUb: number
  readonly jcp: number
  readonly chi2: number
  readonly chi2PerDof: number
  readonly relRms: number
  readonly bareMaxMin: number
  readonly muSCovErr: number
  readonly muTCovErr: number
  readonly mdSCovErr: number
  readonly mdTCovErr: number
  readonly ckmSl2zSErr: number
  readonly ckmSl2zTErr: number
}

export function evalQuarkObs(
  tau: Complex,
  p: [number, number, number, number, number, number],
): {
  muMt: number
  mcMt: number
  mdMb: number
  msMb: number
  vUs: number
  vCb: number
  vUb: number
  jcp: number
} {
  const f = evalA4Forms(tau)
  const mu = applyKahlerRowWeights(buildMuQuark(f, p[0], p[1], p[2]), tau, [2, 4, 6])
  const md = applyKahlerRowWeights(buildMdQuark(f, p[3], p[4], p[5]), tau, [6, 6, 4])
  const { evals: eu, u: uu } = hermitianEigen3x3(matMul(matDagger(mu), mu))
  const { evals: ed, u: ud } = hermitianEigen3x3(matMul(matDagger(md), md))
  const muMt = Math.sqrt(Math.max(0, eu[0])) / Math.sqrt(Math.max(eu[2], 1e-30))
  const mcMt = Math.sqrt(Math.max(0, eu[1])) / Math.sqrt(Math.max(eu[2], 1e-30))
  const mdMb = Math.sqrt(Math.max(0, ed[0])) / Math.sqrt(Math.max(ed[2], 1e-30))
  const msMb = Math.sqrt(Math.max(0, ed[1])) / Math.sqrt(Math.max(ed[2], 1e-30))
  const v = matMul(matDagger(uu), ud)
  const vUs = cAbs(v[0][1])
  const vCb = cAbs(v[1][2])
  const vUb = cAbs(v[0][2])
  const jcp = Math.abs(
    cMul(cMul(cMul(v[0][0], v[1][1]), cConj(v[0][1])), cConj(v[1][0])).im,
  )
  return { muMt, mcMt, mdMb, msMb, vUs, vCb, vUb, jcp }
}

export function fitQuarkSharedTau(tau: Complex, full: boolean): QuarkAuditResult {
  const itersWarm = 500
  const itersPolish = full ? 3000 : 1200
  const starts: [number, number, number, number, number, number][] = [
    [2.5e-4, 0.08, -2.0, 0.03, -0.05, 0.015],
    [4.0e-4, 0.12, 1.8, 0.05, 0.08, -0.02],
    [1.5e-4, -0.06, -1.5, 0.02, -0.08, 0.03],
  ]
  const stepsWarm = [1e-4, 0.03, 0.5, 0.015, 0.03, 0.01]

  const pdgChi2 = (x: number[]): number => {
    const o = evalQuarkObs(tau, [x[0]!, x[1]!, x[2]!, x[3]!, x[4]!, x[5]!])
    return (
      Math.pow((o.muMt - TARGET_MU_MT) / SIGMA_MU_MT, 2) +
      Math.pow((o.mcMt - TARGET_MC_MT) / SIGMA_MC_MT, 2) +
      Math.pow((o.mdMb - TARGET_MD_MB) / SIGMA_MD_MB, 2) +
      Math.pow((o.msMb - TARGET_MS_MB) / SIGMA_MS_MB, 2) +
      Math.pow((o.vUs - TARGET_VUS) / SIGMA_VUS, 2) +
      Math.pow((o.vCb - TARGET_VCB) / SIGMA_VCB, 2) +
      Math.pow((o.vUb - TARGET_VUB) / SIGMA_VUB, 2) +
      Math.pow((o.jcp - TARGET_JCP_QUARK) / SIGMA_JCP_QUARK, 2)
    )
  }

  const relLoss = (x: number[]): number => {
    const o = evalQuarkObs(tau, [x[0]!, x[1]!, x[2]!, x[3]!, x[4]!, x[5]!])
    return (
      Math.pow(Math.log(Math.max(o.muMt / TARGET_MU_MT, 1e-9)), 2) +
      Math.pow(Math.log(Math.max(o.mcMt / TARGET_MC_MT, 1e-9)), 2) +
      Math.pow(Math.log(Math.max(o.mdMb / TARGET_MD_MB, 1e-9)), 2) +
      Math.pow(Math.log(Math.max(o.msMb / TARGET_MS_MB, 1e-9)), 2) +
      Math.pow((o.vUs - TARGET_VUS) / TARGET_VUS, 2) +
      Math.pow((o.vCb - TARGET_VCB) / TARGET_VCB, 2) +
      Math.pow((o.vUb - TARGET_VUB) / TARGET_VUB, 2) +
      Math.pow(Math.log(Math.max(o.jcp / TARGET_JCP_QUARK, 1e-9)), 2)
    )
  }

  let bestP: [number, number, number, number, number, number] = [...starts[0]!]
  let bestLoss = Number.POSITIVE_INFINITY
  for (const s of starts) {
    const warm = nelderMead(s, stepsWarm, itersWarm, relLoss).best
    const stepsPolish = warm.map((v) => Math.max(Math.abs(v) * 0.1, 1e-6))
    const polished = nelderMead(warm, stepsPolish, itersPolish, pdgChi2)
    if (polished.val < bestLoss) {
      bestLoss = polished.val
      bestP = [
        polished.best[0]!,
        polished.best[1]!,
        polished.best[2]!,
        polished.best[3]!,
        polished.best[4]!,
        polished.best[5]!,
      ]
    }
  }

  const o = evalQuarkObs(tau, bestP)
  const rels = [
    (o.muMt - TARGET_MU_MT) / TARGET_MU_MT,
    (o.mcMt - TARGET_MC_MT) / TARGET_MC_MT,
    (o.mdMb - TARGET_MD_MB) / TARGET_MD_MB,
    (o.msMb - TARGET_MS_MB) / TARGET_MS_MB,
    (o.vUs - TARGET_VUS) / TARGET_VUS,
    (o.vCb - TARGET_VCB) / TARGET_VCB,
    (o.vUb - TARGET_VUB) / TARGET_VUB,
    (o.jcp - TARGET_JCP_QUARK) / TARGET_JCP_QUARK,
  ]
  const relRms = Math.sqrt(rels.reduce((acc, r) => acc + r * r, 0) / 8)

  const f = evalA4Forms(tau)
  const tauS = cDiv(cNeg(C_ONE), tau)
  const tauT = cAdd(tau, C_ONE)
  const fs = evalA4Forms(tauS)
  const ft = evalA4Forms(tauT)
  const rs = rhoS()
  const rtInv = matDagger(rhoT())
  const w = cNew(-0.5, 0.5 * Math.sqrt(3))
  const w2 = cConj(w)
  const negT = cNeg(tau)

  const diagSU: Mat3 = [
    [cPowi(negT, 2), C_ZERO, C_ZERO],
    [C_ZERO, cPowi(negT, 4), C_ZERO],
    [C_ZERO, C_ZERO, cPowi(negT, 6)],
  ]
  const diagTUInv: Mat3 = [
    [C_ONE, C_ZERO, C_ZERO],
    [C_ZERO, w2, C_ZERO],
    [C_ZERO, C_ZERO, w],
  ]
  const muTau = buildMuQuark(f, bestP[0], bestP[1], bestP[2])
  const muSCovErr = matDiffRel(
    buildMuQuark(fs, bestP[0], bestP[1], bestP[2]),
    matMul(matMul(diagSU, muTau), rs),
  )
  const muTCovErr = matDiffRel(
    buildMuQuark(ft, bestP[0], bestP[1], bestP[2]),
    matMul(matMul(diagTUInv, muTau), rtInv),
  )

  const diagSD: Mat3 = [
    [cPowi(negT, 6), C_ZERO, C_ZERO],
    [C_ZERO, cPowi(negT, 6), C_ZERO],
    [C_ZERO, C_ZERO, cPowi(negT, 4)],
  ]
  const diagTDInv: Mat3 = [
    [C_ONE, C_ZERO, C_ZERO],
    [C_ZERO, w, C_ZERO],
    [C_ZERO, C_ZERO, w2],
  ]
  const mdTau = buildMdQuark(f, bestP[3], bestP[4], bestP[5])
  const mdSCovErr = matDiffRel(
    buildMdQuark(fs, bestP[3], bestP[4], bestP[5]),
    matMul(matMul(diagSD, mdTau), rs),
  )
  const mdTCovErr = matDiffRel(
    buildMdQuark(ft, bestP[3], bestP[4], bestP[5]),
    matMul(matMul(diagTDInv, mdTau), rtInv),
  )

  const obsS = evalQuarkObs(tauS, bestP)
  const obsT = evalQuarkObs(tauT, bestP)
  const ckmSl2zSErr = Math.max(
    Math.abs(obsS.vUs - o.vUs),
    Math.abs(obsS.vCb - o.vCb),
    Math.abs(obsS.vUb - o.vUb),
    Math.abs(obsS.jcp - o.jcp) / Math.max(o.jcp, 1e-30),
  )
  const ckmSl2zTErr = Math.max(
    Math.abs(obsT.vUs - o.vUs),
    Math.abs(obsT.vCb - o.vCb),
    Math.abs(obsT.vUb - o.vUb),
    Math.abs(obsT.jcp - o.jcp) / Math.max(o.jcp, 1e-30),
  )

  const allQ = [
    Math.abs(bestP[0]),
    Math.abs(bestP[1]),
    Math.abs(bestP[2]),
    Math.abs(bestP[3]),
    Math.abs(bestP[4]),
    Math.abs(bestP[5]),
    1,
  ]
  const bareMaxMin = Math.max(...allQ) / Math.min(...allQ)

  return {
    u1: bestP[0],
    u2: bestP[1],
    u3: bestP[2],
    d1: bestP[3],
    d2: bestP[4],
    d3: bestP[5],
    muMt: o.muMt,
    mcMt: o.mcMt,
    mdMb: o.mdMb,
    msMb: o.msMb,
    vUs: o.vUs,
    vCb: o.vCb,
    vUb: o.vUb,
    jcp: o.jcp,
    chi2: bestLoss,
    chi2PerDof: bestLoss / 2,
    relRms,
    bareMaxMin,
    muSCovErr,
    muTCovErr,
    mdSCovErr,
    mdTCovErr,
    ckmSl2zSErr,
    ckmSl2zTErr,
  }
}

// ============================================================================
// Part 3: Coupled 2-Field Goldberger-Wise + Bulk Chern-Simons Flux k*_tot = 19
// ============================================================================

export interface CoupledRadionFluxSolution {
  readonly nUv: number
  readonly nIr: number
  readonly mBulkNum: number
  readonly gammaCs: number
  readonly eps: number
  readonly rStar: number
  readonly chiStar: number
  readonly kStarTot: number
  readonly vScaledMin: number
  readonly gradScaledNorm: number
  readonly hessRr: number
  readonly hessRc: number
  readonly hessCc: number
  readonly hessTrace: number
  readonly hessDet: number
  readonly lambdaIrRstarGev: number
  readonly lambdaPhiRstarGev: number
  readonly mRadRstarGev: number
  readonly mChiRstarGev: number
  readonly lambdaIr19Gev: number
  readonly lambdaPhi19Gev: number
  readonly mRadK19Gev: number
  readonly mChiK19Gev: number
  readonly scaleRatioRstarTo19: number
  readonly mKkGluonGev: number
  readonly mKkGravitonGev: number
  readonly sTree: number
  readonly tNoncustodial: number
  readonly tCustodial: number
  readonly alphaSAtMRad: number
  readonly bulkGluonKineticTerm: number
  readonly smGghHllhcFb: number
  readonly smGghFcchhFb: number
  readonly radionBulkGluonRatio: number
  readonly radionIrBraneGluonRatio: number
  readonly sigmaBulkGluonHllhcFb: number
  readonly sigmaBulkGluonFcchhFb: number
  readonly sigmaIrBraneGluonHllhcFb: number
  readonly sigmaIrBraneGluonFcchhFb: number
}

function gcdInt(aIn: number, bIn: number): number {
  let a = Math.abs(Math.trunc(aIn))
  let b = Math.abs(Math.trunc(bIn))
  while (b !== 0) {
    const t = a % b
    a = b
    b = t
  }
  return a
}

function alphaS1Loop(qGev: number): number {
  const invAlphaMz = 1 / ALPHA_S_MZ
  const b5 = 23 / 3
  const b6 = 7
  if (qGev <= M_TOP_GEV) {
    return 1 / (invAlphaMz + (b5 / (2 * Math.PI)) * Math.log(qGev / M_Z_GEV))
  }
  const invAlphaMt = invAlphaMz + (b5 / (2 * Math.PI)) * Math.log(M_TOP_GEV / M_Z_GEV)
  return 1 / (invAlphaMt + (b6 / (2 * Math.PI)) * Math.log(qGev / M_TOP_GEV))
}

function interpLogTable(table: readonly [number, number][], m: number): number {
  const first = table[0]!
  if (m <= first[0]) return first[1]
  const last = table[table.length - 1]!
  if (m >= last[0]) return last[1]
  for (let i = 0; i < table.length - 1; i++) {
    const [m0, s0] = table[i]!
    const [m1, s1] = table[i + 1]!
    if (m >= m0 && m <= m1) {
      const t = (m - m0) / (m1 - m0)
      return Math.exp(Math.log(s0) * (1 - t) + Math.log(s1) * t)
    }
  }
  return last[1]
}

function evalCoupledVUnwarped(
  r: number,
  chi: number,
  eps: number,
  v0: number,
  vIr: number,
  gammaCs: number,
): number {
  const nu = 2 + eps
  const x = ETA_0 * r
  const rho = Math.exp(-eps * x)
  const denom = 1 - Math.exp(-2 * nu * x)
  const d = chi - v0 * rho
  const vGw = 0.5 * (((4 + 2 * eps) / denom) * d * d - eps * chi * chi)
  const vCs = 0.5 * gammaCs * (chi - vIr) * (chi - vIr)
  const oneMinusEx = 1 - Math.exp(-x)
  const vCas = C_CAS_BENCHMARK / Math.pow(oneMinusEx, 4)
  return vGw + vCs + vCas
}

function evalCoupledVEff(
  r: number,
  chi: number,
  eps: number,
  v0: number,
  vIr: number,
  gammaCs: number,
): number {
  return Math.exp(-4 * ETA_0 * r) * evalCoupledVUnwarped(r, chi, eps, v0, vIr, gammaCs)
}

function evalCoupledGradAtRef(
  r: number,
  chi: number,
  eps: number,
  v0: number,
  vIr: number,
  gammaCs: number,
): { u: number; gr: number; gc: number } {
  const nu = 2 + eps
  const x = ETA_0 * r
  const rho = Math.exp(-eps * x)
  const e2nu = Math.exp(-2 * nu * x)
  const denom = 1 - e2nu
  const c1 = (4 + 2 * eps) / denom
  const dc1Dr = -((4 + 2 * eps) * (2 * nu * ETA_0 * e2nu)) / (denom * denom)
  const d = chi - v0 * rho
  const ddDr = eps * ETA_0 * v0 * rho

  const ex = Math.exp(-x)
  const oneMinusEx = 1 - ex
  const vCas = C_CAS_BENCHMARK / Math.pow(oneMinusEx, 4)
  const dvCasDr = (-4 * C_CAS_BENCHMARK * ETA_0 * ex) / Math.pow(oneMinusEx, 5)

  const u =
    0.5 * (c1 * d * d - eps * chi * chi) + 0.5 * gammaCs * (chi - vIr) * (chi - vIr) + vCas
  const duDr = 0.5 * dc1Dr * d * d + c1 * d * ddDr + dvCasDr
  const duDchi = c1 * d - eps * chi + gammaCs * (chi - vIr)
  return { u, gr: duDr - 4 * ETA_0 * u, gc: duDchi }
}

function chiMinGivenR(r: number, eps: number, v0: number, vIr: number, gammaCs: number): number {
  const nu = 2 + eps
  const x = ETA_0 * r
  const c1 = (4 + 2 * eps) / (1 - Math.exp(-2 * nu * x))
  const a = c1 - eps + gammaCs
  const b = c1 * v0 * Math.exp(-eps * x) + gammaCs * vIr
  return b / a
}

function fermionLoopF12(tau: number): Complex {
  if (tau >= 1e4) {
    const inv = 1 / tau
    const val =
      -(4 / 3) -
      (14 / 45) * inv -
      (8 / 63) * inv * inv -
      (104 / 1575) * inv * inv * inv
    return cNew(val, 0)
  }
  if (tau >= 1) {
    const s = Math.asin(1 / Math.sqrt(tau))
    return cNew(-2 * tau * (1 + (1 - tau) * s * s), 0)
  }
  const rt = Math.sqrt(1 - tau)
  const l = Math.log((1 + rt) / (1 - rt))
  const z = cNew(l, -Math.PI)
  const f = cScale(cMul(z, z), -0.25)
  return cScale(cAdd(C_ONE, cScale(f, 1 - tau)), -2 * tau)
}

// Exact bulk-gluon radion coupling (Csáki, Hubisz, and Lee 2007, Phys. Rev. D 76, 125015):
// Elementary bulk gluons + 5 UV-localized light quarks cancel b_3^{elem} = 11 - (2/3)*5 = 23/3
// from the IR trace anomaly, leaving 2 pi / (alpha_s(m_rad) k y_IR) - 2/3 - (1/2) F_{1/2}(tau_t).
export function bulkGluonRadionCoupling(bulkGluonKineticTerm: number, tauT: number): Complex {
  const halfF12 = cScale(fermionLoopF12(tauT), 0.5)
  return cSub(cNew(bulkGluonKineticTerm - 2 / 3, 0), halfF12)
}

export function solveCoupledRadionFlux(
  nUv: number,
  nIr: number,
  mBulkNum: number,
  gammaCs = GAMMA_CS_BENCHMARK,
): CoupledRadionFluxSolution {
  const mPhiSq = mBulkNum / 24
  const eps = Math.sqrt(4 + mPhiSq) - 2
  const v0 = nUv / nIr
  const vIr = 1.0

  let bestR = 19
  let bestV = Number.POSITIVE_INFINITY
  for (let i = 400; i <= 2800; i++) {
    const r = i * 0.01
    const v = evalCoupledVEff(r, chiMinGivenR(r, eps, v0, vIr, gammaCs), eps, v0, vIr, gammaCs)
    if (v < bestV) {
      bestV = v
      bestR = r
    }
  }

  let a = Math.max(bestR - 0.05, 1.5)
  let b = bestR + 0.05
  const gr = 0.5 * (Math.sqrt(5) - 1)
  for (let iter = 0; iter < 80; iter++) {
    const c = b - gr * (b - a)
    const d = a + gr * (b - a)
    const vc = evalCoupledVEff(c, chiMinGivenR(c, eps, v0, vIr, gammaCs), eps, v0, vIr, gammaCs)
    const vd = evalCoupledVEff(d, chiMinGivenR(d, eps, v0, vIr, gammaCs), eps, v0, vIr, gammaCs)
    if (vc < vd) b = d
    else a = c
  }
  let rStar = 0.5 * (a + b)

  for (let iter = 0; iter < 25; iter++) {
    const c0 = chiMinGivenR(rStar, eps, v0, vIr, gammaCs)
    const g0 = evalCoupledGradAtRef(rStar, c0, eps, v0, vIr, gammaCs).gr
    if (Math.abs(g0) < 1e-15) break
    const hr = 1e-6
    const gp = evalCoupledGradAtRef(
      rStar + hr,
      chiMinGivenR(rStar + hr, eps, v0, vIr, gammaCs),
      eps,
      v0,
      vIr,
      gammaCs,
    ).gr
    const gm = evalCoupledGradAtRef(
      rStar - hr,
      chiMinGivenR(rStar - hr, eps, v0, vIr, gammaCs),
      eps,
      v0,
      vIr,
      gammaCs,
    ).gr
    const dg = (gp - gm) / (2 * hr)
    if (Math.abs(dg) < 1e-30) break
    rStar -= g0 / dg
  }
  const chiStar = chiMinGivenR(rStar, eps, v0, vIr, gammaCs)

  let kStarTot = 1
  let bestKV = Number.POSITIVE_INFINITY
  for (let k = 1; k <= 30; k++) {
    const v = evalCoupledVEff(k, chiMinGivenR(k, eps, v0, vIr, gammaCs), eps, v0, vIr, gammaCs)
    if (v < bestKV) {
      bestKV = v
      kStarTot = k
    }
  }

  const grad = evalCoupledGradAtRef(rStar, chiStar, eps, v0, vIr, gammaCs)
  const gradScaledNorm = Math.hypot(grad.gr, grad.gc)

  const hr = 1e-5
  const gradScaled = (r: number, c: number): { gr: number; gc: number } => {
    const w = Math.exp(-4 * ETA_0 * (r - rStar))
    const gLoc = evalCoupledGradAtRef(r, c, eps, v0, vIr, gammaCs)
    return { gr: w * gLoc.gr, gc: w * gLoc.gc }
  }
  const gp = gradScaled(rStar + hr, chiStar)
  const gm = gradScaled(rStar - hr, chiStar)
  const hessRr = (gp.gr - gm.gr) / (2 * hr)
  const hessRc = (gp.gc - gm.gc) / (2 * hr)
  const nuStar = 2 + eps
  const hessCc =
    (4 + 2 * eps) / (1 - Math.exp(-2 * nuStar * ETA_0 * rStar)) - eps + gammaCs
  const hessTrace = hessRr + hessCc
  const hessDet = hessRr * hessCc - hessRc * hessRc

  const s6 = Math.sqrt(6)
  const inv00 = -1 / (s6 * ETA_0)
  const inv10 = -chiStar / s6
  const inv11 = 1
  const t00 = hessRr * inv00 + hessRc * inv10
  const t01 = hessRc * inv11
  const t10 = hessRc * inv00 + hessCc * inv10
  const t11 = hessCc * inv11
  const m00 = inv00 * t00 + inv10 * t10
  const m01 = inv00 * t01 + inv10 * t11
  const m11 = inv11 * t11
  const mTr = m00 + m11
  const mDet = m00 * m11 - m01 * m01
  const disc = Math.sqrt(Math.max(0, mTr * mTr - 4 * mDet))
  const lamLow = 0.5 * (mTr - disc)
  const lamHigh = 0.5 * (mTr + disc)

  const lambdaIrRstarGev = M_PL_GEV * Math.pow(LAMBDA_R, -rStar)
  const lambdaPhiRstarGev = s6 * lambdaIrRstarGev
  const mRadRstarGev = Math.sqrt(Math.max(0, lamLow)) * lambdaIrRstarGev
  const mChiRstarGev = Math.sqrt(Math.max(0, lamHigh)) * lambdaIrRstarGev

  const lambdaIr19Gev = M_PL_GEV * Math.pow(LAMBDA_R, -19)
  const lambdaPhi19Gev = s6 * lambdaIr19Gev
  const mRadK19Gev = Math.sqrt(Math.max(0, lamLow)) * lambdaIr19Gev
  const mChiK19Gev = Math.sqrt(Math.max(0, lamHigh)) * lambdaIr19Gev
  const scaleRatioRstarTo19 = lambdaIrRstarGev / lambdaIr19Gev

  const mKkGluonGev = KK_GLUON_FACTOR * lambdaIr19Gev
  const mKkGravitonGev = J_1_ZERO * lambdaIr19Gev

  const sTree = (6 * Math.PI * V_EW_GEV * V_EW_GEV) / (lambdaIr19Gev * lambdaIr19Gev)
  const tNoncustodial =
    (Math.PI * 19 * ETA_0 * V_EW_GEV * V_EW_GEV) / (2 * COS2_TW * lambdaIr19Gev * lambdaIr19Gev)
  const tCustodial =
    ((3 * Math.PI * V_EW_GEV * V_EW_GEV) / (4 * COS2_TW * lambdaIr19Gev * lambdaIr19Gev)) *
    (1 / (16 * Math.PI * Math.PI)) *
    Math.log(lambdaIr19Gev / M_TOP_GEV)

  const tauT = (4 * M_TOP_GEV * M_TOP_GEV) / Math.max(mRadRstarGev * mRadRstarGev, 1)
  const halfF12 = cScale(fermionLoopF12(tauT), 0.5)
  const denSq = Math.max(cNormSq(halfF12), 1e-30)
  const alphaSAtMRad = alphaS1Loop(Math.max(mRadRstarGev, M_Z_GEV))
  const kyIr = ETA_0 * rStar
  const bulkGluonKineticTerm = (2 * Math.PI) / (alphaSAtMRad * kyIr)

  // Bulk-gluon benchmark (Csáki, Hubisz, and Lee 2007, Phys. Rev. D 76, 125015):
  // elementary bulk gluons + 5 UV-localized light quarks cancel b_3^{elem} = 23/3 from the IR trace anomaly,
  // leaving c_gg^bulk = 2 pi / (alpha_s(m_rad) k y_IR) - 2/3 - (1/2) F_{1/2}(tau_t).
  const irNumSq = cNormSq(cSub(cNew(7, 0), halfF12))
  const bulkNumSq = cNormSq(bulkGluonRadionCoupling(bulkGluonKineticTerm, tauT))
  const pref = Math.pow(V_EW_GEV / lambdaPhiRstarGev, 2)
  const radionIrBraneGluonRatio = pref * (irNumSq / denSq)
  const radionBulkGluonRatio = pref * (bulkNumSq / denSq)

  const smGghHllhcFb = interpLogTable(SM_GGH_14TEV_FB, mRadRstarGev)
  const smGghFcchhFb = interpLogTable(SM_GGH_100TEV_FB, mRadRstarGev)
  const sigmaBulkGluonHllhcFb = smGghHllhcFb * radionBulkGluonRatio
  const sigmaBulkGluonFcchhFb = smGghFcchhFb * radionBulkGluonRatio
  const sigmaIrBraneGluonHllhcFb = smGghHllhcFb * radionIrBraneGluonRatio
  const sigmaIrBraneGluonFcchhFb = smGghFcchhFb * radionIrBraneGluonRatio

  return {
    nUv,
    nIr,
    mBulkNum,
    gammaCs,
    eps,
    rStar,
    chiStar,
    kStarTot,
    vScaledMin: grad.u,
    gradScaledNorm,
    hessRr,
    hessRc,
    hessCc,
    hessTrace,
    hessDet,
    lambdaIrRstarGev,
    lambdaPhiRstarGev,
    mRadRstarGev,
    mChiRstarGev,
    lambdaIr19Gev,
    lambdaPhi19Gev,
    mRadK19Gev,
    mChiK19Gev,
    scaleRatioRstarTo19,
    mKkGluonGev,
    mKkGravitonGev,
    sTree,
    tNoncustodial,
    tCustodial,
    alphaSAtMRad,
    bulkGluonKineticTerm,
    smGghHllhcFb,
    smGghFcchhFb,
    radionBulkGluonRatio,
    radionIrBraneGluonRatio,
    sigmaBulkGluonHllhcFb,
    sigmaBulkGluonFcchhFb,
    sigmaIrBraneGluonHllhcFb,
    sigmaIrBraneGluonFcchhFb,
  }
}

export interface FullPipelineSummary {
  readonly mode: 'smoke' | 'full'
  readonly genericSl2zMaxRelErr: number
  readonly jSl2zMaxRelErr: number
  readonly jAtTauStarRe: number
  readonly jAtTauStarIm: number
  readonly canonicalVacuum: ModuliVacuum
  readonly control00: ModuliVacuum
  readonly control01: ModuliVacuum
  readonly scanTable: ModuliVacuum[]
  readonly leptonFit: LeptonFitResult
  readonly quarkAudit: QuarkAuditResult
  readonly totalFluxTriplesScanned: number
  readonly distinctCoprimeTriplesScanned: number
  readonly k19LockCountRaw: number
  readonly k19LockCountDistinctCoprime: number
  readonly radionCanonical: CoupledRadionFluxSolution
}

export function runDynamicalModuliAndFlavorPipeline(full: boolean): FullPipelineSummary {
  const pairs: [number, number][] = full
    ? [
        [0, 0],
        [0, 1],
        [0, 2],
        [1, 0],
        [1, 1],
        [2, 0],
        [2, 1],
        [3, 0],
        [3, 1],
      ]
    : [
        [0, 0],
        [0, 1],
        [1, 0],
        [1, 1],
        [2, 0],
        [3, 0],
      ]

  const scanTable = pairs.map(([m, n]) => findSugraMinimum(m, n, full))
  const canonicalVacuum = scanTable.find((v) => v.m === 2 && v.n === 0)!
  const control00 = scanTable.find((v) => v.m === 0 && v.n === 0)!
  const control01 = scanTable.find((v) => v.m === 0 && v.n === 1)!

  const tauTest = cNew(0.27, 1.31)
  const vT0 = evalSugraPotentialAndGrad(tauTest, 2, 0).v
  const vTS = evalSugraPotentialAndGrad(cDiv(cNeg(C_ONE), tauTest), 2, 0).v
  const vTT = evalSugraPotentialAndGrad(cAdd(tauTest, C_ONE), 2, 0).v
  const vTSt = evalSugraPotentialAndGrad(cDiv(cNeg(C_ONE), cAdd(tauTest, C_ONE)), 2, 0).v
  const genericSl2zMaxRelErr =
    Math.max(Math.abs(vTS - vT0), Math.abs(vTT - vT0), Math.abs(vTSt - vT0)) /
    Math.max(Math.abs(vT0), 1)

  const j0 = evalModularFormsCore(tauTest).j
  const jS = evalModularFormsCore(cDiv(cNeg(C_ONE), tauTest)).j
  const jT = evalModularFormsCore(cAdd(tauTest, C_ONE)).j
  const jSl2zMaxRelErr =
    Math.max(cAbs(cSub(jS, j0)), cAbs(cSub(jT, j0))) / Math.max(cAbs(j0), 1)
  const jStar = evalModularFormsCore(cNew(canonicalVacuum.tauRe, canonicalVacuum.tauIm)).j

  const tauStar = cNew(canonicalVacuum.tauRe, canonicalVacuum.tauIm)
  const leptonFit = fitLeptonSeesawAtTau(tauStar, full)
  const quarkAudit = fitQuarkSharedTau(tauStar, full)

  const nUvMax = 18
  const nIrMax = full ? 8 : 4
  const mBulkMax = full ? 12 : 8
  let totalFluxTriplesScanned = 0
  let distinctCoprimeTriplesScanned = 0
  let k19LockCountRaw = 0
  const k19CoprimeSet = new Set<string>()
  for (let nUv = 1; nUv <= nUvMax; nUv++) {
    for (let nIr = 1; nIr <= nIrMax; nIr++) {
      const g = gcdInt(nUv, nIr)
      const isCoprime = g === 1
      for (let mBulk = 1; mBulk <= mBulkMax; mBulk++) {
        totalFluxTriplesScanned++
        if (isCoprime) distinctCoprimeTriplesScanned++
        const sol = solveCoupledRadionFlux(nUv, nIr, mBulk, GAMMA_CS_BENCHMARK)
        if (sol.kStarTot === 19 && sol.hessDet > 0 && sol.hessTrace > 0) {
          k19LockCountRaw++
          k19CoprimeSet.add(`${nUv / g}/${nIr / g}/${mBulk}`)
        }
      }
    }
  }
  const k19LockCountDistinctCoprime = k19CoprimeSet.size
  const radionCanonical = solveCoupledRadionFlux(9, 4, 2, GAMMA_CS_BENCHMARK)

  return {
    mode: full ? 'full' : 'smoke',
    genericSl2zMaxRelErr,
    jSl2zMaxRelErr,
    jAtTauStarRe: jStar.re,
    jAtTauStarIm: jStar.im,
    canonicalVacuum,
    control00,
    control01,
    scanTable,
    leptonFit,
    quarkAudit,
    totalFluxTriplesScanned,
    distinctCoprimeTriplesScanned,
    k19LockCountRaw,
    k19LockCountDistinctCoprime,
    radionCanonical,
  }
}
