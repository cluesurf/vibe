// Independent TypeScript reference implementation of:
// Part 1: Exact SL(2, Z)-invariant nilpotent Goldstino j-threshold AdS-to-dS uplift (Model A)
//         coupled live to CFIQL V(tau), CP-restoration pitchfork threshold & P(tau)^{+-p} controls,
//         plus classic warped KKLT finite-barrier metastable dS control (Model B) and runaway ceiling.
// Part 2: Native 24-cell binary tetrahedral 2T = SL(2, 3) double-cover spinorial modular forms
//         (weights 1..6), live S/T covariance audit, A_4 = 2T/{+-1} lepton + Type-I seesaw fit,
//         and 7-parameter (dof_quark = +1) 2T spinorial 2+1 quark sector resolving the shared-tau
//         Jarlskog J_CP tension at the single dynamically stabilized de Sitter modulus tau_dS.

const MODULAR_Q_TERMS = 45

export const CANONICAL_ALPHA_UP = 0.005
export const TARGET_V_DS = 1.0e-6

export const KKLT_W0 = -1.0e-4
export const KKLT_A = 1.0
export const KKLT_SMALL_A = 0.1
export const KKLT_TARGET_V_DS = 1.0e-18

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
// Complex & 2x2 / 3x3 Linear Algebra
// ============================================================================

export interface Complex {
  readonly re: number
  readonly im: number
}

export type Mat2 = [[Complex, Complex], [Complex, Complex]]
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

export function mat2Mul(a: Mat2, b: Mat2): Mat2 {
  return [
    [
      cAdd(cMul(a[0][0], b[0][0]), cMul(a[0][1], b[1][0])),
      cAdd(cMul(a[0][0], b[0][1]), cMul(a[0][1], b[1][1])),
    ],
    [
      cAdd(cMul(a[1][0], b[0][0]), cMul(a[1][1], b[1][0])),
      cAdd(cMul(a[1][0], b[0][1]), cMul(a[1][1], b[1][1])),
    ],
  ]
}

export function mat2Vec(a: Mat2, v: [Complex, Complex]): [Complex, Complex] {
  return [
    cAdd(cMul(a[0][0], v[0]), cMul(a[0][1], v[1])),
    cAdd(cMul(a[1][0], v[0]), cMul(a[1][1], v[1])),
  ]
}

function mat2DiffNorm(a: Mat2, b: Mat2): number {
  let s = 0
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      s += cNormSq(cSub(a[i]![j]!, b[i]![j]!))
    }
  }
  return Math.sqrt(s)
}

function vec2RelErr(a: [Complex, Complex], b: [Complex, Complex]): number {
  const d = Math.sqrt(cNormSq(cSub(a[0], b[0])) + cNormSq(cSub(a[1], b[1])))
  const n = Math.max(
    Math.sqrt(cNormSq(a[0]) + cNormSq(a[1])),
    Math.sqrt(cNormSq(b[0]) + cNormSq(b[1])),
    1e-30,
  )
  return d / n
}

function vec3RelErr(a: [Complex, Complex, Complex], b: [Complex, Complex, Complex]): number {
  const d = Math.sqrt(
    cNormSq(cSub(a[0], b[0])) + cNormSq(cSub(a[1], b[1])) + cNormSq(cSub(a[2], b[2])),
  )
  const n = Math.max(
    Math.sqrt(cNormSq(a[0]) + cNormSq(a[1]) + cNormSq(a[2])),
    Math.sqrt(cNormSq(b[0]) + cNormSq(b[1]) + cNormSq(b[2])),
    1e-30,
  )
  return d / n
}

export function matMul(a: Mat3, b: Mat3): Mat3 {
  const out = zeroMat3()
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      let s = C_ZERO
      for (let k = 0; k < 3; k++) {
        s = cAdd(s, cMul(a[i]![k]!, b[k]![j]!))
      }
      out[i]![j] = s
    }
  }
  return out
}

function matVec3(a: Mat3, v: [Complex, Complex, Complex]): [Complex, Complex, Complex] {
  const out: [Complex, Complex, Complex] = [C_ZERO, C_ZERO, C_ZERO]
  for (let i = 0; i < 3; i++) {
    let s = C_ZERO
    for (let k = 0; k < 3; k++) {
      s = cAdd(s, cMul(a[i]![k]!, v[k]!))
    }
    out[i] = s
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

function matInv3x3(m: Mat3): Mat3 {
  const [a, b, c] = m[0]
  const [d, e, f] = m[1]
  const [g, h, i] = m[2]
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
    const phase = cScale(a[p]![q]!, 1 / maxOff)
    const tau = (a[q]![q]!.re - a[p]![p]!.re) / (2 * maxOff)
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
    a = matMul(matMul(matDagger(g), a), g)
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

function takagi3x3(mSym: Mat3): { masses: [number, number, number]; u: Mat3 } {
  const { evals, u } = hermitianEigen3x3(matMul(matDagger(mSym), mSym))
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
      const invSqrtPhase = cSqrt(cConj(cScale(d, 1 / mag)))
      for (let row = 0; row < 3; row++) {
        u[row]![col] = cMul(u[row]![col]!, invSqrtPhase)
      }
    }
  }
  return { masses, u }
}

// ============================================================================
// Part 1: CFIQL Potential, Model A (Exact SL(2, Z) Uplift) & Model B (KKLT)
// ============================================================================

export interface ModularFormsCore {
  readonly eta: Complex
  readonly e2: Complex
  readonly e4: Complex
  readonly e6: Complex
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
  return {
    eta,
    e2: cSub(C_ONE, cScale(s1, 24)),
    e4: cAdd(C_ONE, cScale(s3, 240)),
    e6: cSub(C_ONE, cScale(s5, 504)),
  }
}

export function evalCfiqlAndGrad(
  tau: Complex,
  m: number,
  n: number,
): { v: number; gx: number; gy: number } {
  const { e2, e4, e6, eta } = evalModularFormsCore(tau)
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
  const eK = 1 / (8 * y * y * y)
  const kT = cNew(0, 1.5 / y)
  const kTTInv = (4 * y * y) / 3
  const dw = cAdd(wT, cMul(kT, w))
  const v = eK * (kTTInv * cNormSq(dw) - 3 * cNormSq(w))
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

export function evalPInvariant(tau: Complex, etaPower = 4): number {
  const mf = evalModularFormsCore(tau)
  return 2 * tau.im * Math.pow(cNormSq(mf.eta), etaPower / 2)
}

export function evalPUpliftAndGrad(
  tau: Complex,
  cUp: number,
  pExp: number,
): { v: number; gx: number; gy: number } {
  const mf = evalModularFormsCore(tau)
  const y = tau.im
  const pInv = 2 * y * cNormSq(mf.eta) * cNormSq(mf.eta)
  const vUp = cUp * Math.pow(pInv, -pExp)
  const e2HatRe = mf.e2.re - 3 / (Math.PI * y)
  const e2HatIm = mf.e2.im
  const coeff = ((pExp * Math.PI) / 3) * vUp
  return { v: vUp, gx: coeff * e2HatIm, gy: coeff * e2HatRe }
}

export function evalJUpliftAndGrad(
  tau: Complex,
  cUp: number,
  alphaUp: number,
  etaDenomPower = 8,
): { v: number; gx: number; gy: number } {
  const mf = evalModularFormsCore(tau)
  const etaP = cPowi(mf.eta, etaDenomPower)
  const f = cDiv(mf.e4, etaP)
  const dfDtau = cMul(cNew(0, 2 * Math.PI), cScale(cDiv(mf.e6, etaP), -1 / 3))
  const aRaw = alphaUp / 144
  const vUp = cUp * (1 + aRaw * cNormSq(f))
  const dvDtau = cScale(cMul(dfDtau, cConj(f)), cUp * aRaw)
  return { v: vUp, gx: 2 * dvDtau.re, gy: -2 * dvDtau.im }
}

export function evalTotalModelA(
  tau: Complex,
  cUp: number,
  alphaUp: number,
): { v: number; gx: number; gy: number } {
  const p0 = evalCfiqlAndGrad(tau, 2, 0)
  const pu = evalJUpliftAndGrad(tau, cUp, alphaUp)
  return { v: p0.v + pu.v, gx: p0.gx + pu.gx, gy: p0.gy + pu.gy }
}

function evalHessian(
  tau: Complex,
  fn: (t: Complex) => { v: number; gx: number; gy: number },
): { hxx: number; hxy: number; hyy: number; tr: number; det: number; eigMin: number; eigMax: number } {
  const h = 1e-6
  const xp = fn(cNew(tau.re + h, tau.im))
  const xm = fn(cNew(tau.re - h, tau.im))
  const yp = fn(cNew(tau.re, tau.im + h))
  const ym = fn(cNew(tau.re, tau.im - h))
  const hxx = (xp.gx - xm.gx) / (2 * h)
  const hyy = (yp.gy - ym.gy) / (2 * h)
  const hxy = 0.5 * ((xp.gy - xm.gy) / (2 * h) + (yp.gx - ym.gx) / (2 * h))
  const tr = hxx + hyy
  const det = hxx * hyy - hxy * hxy
  const disc = Math.sqrt(Math.max(0, tr * tr - 4 * det))
  return { hxx, hxy, hyy, tr, det, eigMin: 0.5 * (tr - disc), eigMax: 0.5 * (tr + disc) }
}

function refine2d(
  seed: Complex,
  fn: (t: Complex) => { v: number; gx: number; gy: number },
): Complex {
  let tau = seed
  for (let iter = 0; iter < 100; iter++) {
    const { v: v0, gx, gy } = fn(tau)
    const gnorm = Math.hypot(gx, gy)
    const { hxx, hxy, hyy, tr, det, eigMin } = evalHessian(tau, fn)
    if (gnorm < 1e-7 && eigMin > 0 && det > 0) break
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
      if (dReg > 0) {
        dx = -(a11 * gx - hxy * gy) / dReg
        dy = -(-hxy * gx + a00 * gy) / dReg
      } else {
        dx = (-1e-3 * gx) / Math.max(gnorm, 1e-30)
        dy = (-1e-3 * gy) / Math.max(gnorm, 1e-30)
      }
    }
    let alpha = 1.0
    let improved = false
    const posDef = eigMin > 0 && det > 0
    for (let ls = 0; ls < 30; ls++) {
      const nx = tau.re + alpha * dx
      const ny = tau.im + alpha * dy
      if (ny > 0.6) {
        const cand = cNew(nx, ny)
        const cEval = fn(cand)
        if (Number.isFinite(cEval.v) && (cEval.v < v0 || (posDef && Math.hypot(cEval.gx, cEval.gy) < gnorm))) {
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

export interface ModelAResult {
  readonly alphaUp: number
  readonly cUp: number
  readonly tauAdsRe: number
  readonly tauAdsIm: number
  readonly vAds: number
  readonly tauDsRe: number
  readonly tauDsIm: number
  readonly tauDsAbs: number
  readonly distToOmega: number
  readonly shiftFromAds: number
  readonly vTotalDs: number
  readonly vCfiqlAtDs: number
  readonly vUpliftAtDs: number
  readonly gradNormRaw: number
  readonly gradNormRelToUplift: number
  readonly hessEigMin: number
  readonly hessEigMax: number
  readonly hessTrace: number
  readonly hessDet: number
  readonly vAtOmega: number
  readonly vAtI: number
  readonly vAtY3: number
  readonly omegaHessTrace: number
  readonly omegaHessDet: number
  readonly sl2zSRelErr: number
  readonly sl2zTRelErr: number
  readonly sl2zStRelErr: number
  readonly pInvSRelErr: number
  readonly pInvTRelErr: number
  readonly alphaCpCrit: number
  readonly p1ControlTauAbs: number
  readonly p3ControlOmegaEigMin: number
  readonly q1ControlTauRe: number
}

export function solveModelAAt(alphaUp: number, tauAds: Complex): { cUp: number; tauDs: Complex } {
  let lo = 1.0e7
  let hi = 4.0e7
  let tauCur = tauAds
  for (let iter = 0; iter < 80; iter++) {
    const mid = 0.5 * (lo + hi)
    tauCur = refine2d(tauCur, (t) => evalTotalModelA(t, mid, alphaUp))
    const v = evalTotalModelA(tauCur, mid, alphaUp).v
    if (v < TARGET_V_DS) lo = mid
    else hi = mid
  }
  const cUp = 0.5 * (lo + hi)
  tauCur = refine2d(tauCur, (t) => evalTotalModelA(t, cUp, alphaUp))
  return { cUp, tauDs: tauCur }
}

export function runModelA(): ModelAResult {
  const tauAds = refine2d(cNew(0.492066, 0.875394), (t) => evalCfiqlAndGrad(t, 2, 0))
  const vAds = evalCfiqlAndGrad(tauAds, 2, 0).v
  const { cUp, tauDs } = solveModelAAt(CANONICAL_ALPHA_UP, tauAds)
  const { v: vTotalDs, gx, gy } = evalTotalModelA(tauDs, cUp, CANONICAL_ALPHA_UP)
  const vCfiqlAtDs = evalCfiqlAndGrad(tauDs, 2, 0).v
  const vUpliftAtDs = evalJUpliftAndGrad(tauDs, cUp, CANONICAL_ALPHA_UP).v
  const hess = evalHessian(tauDs, (t) => evalTotalModelA(t, cUp, CANONICAL_ALPHA_UP))

  const omega = cNew(0.5, 0.5 * Math.sqrt(3))
  const vAtOmega = evalTotalModelA(omega, cUp, CANONICAL_ALPHA_UP).v
  const vAtI = evalTotalModelA(cNew(0, 1), cUp, CANONICAL_ALPHA_UP).v
  const vAtY3 = evalTotalModelA(cNew(0.5, 3), cUp, CANONICAL_ALPHA_UP).v
  const omHess = evalHessian(omega, (t) => evalTotalModelA(t, cUp, CANONICAL_ALPHA_UP))

  const scale = Math.max(Math.abs(vUpliftAtDs), 1)
  const vS = evalTotalModelA(cDiv(cNeg(C_ONE), tauDs), cUp, CANONICAL_ALPHA_UP).v
  const vT = evalTotalModelA(cAdd(tauDs, C_ONE), cUp, CANONICAL_ALPHA_UP).v
  const vSt = evalTotalModelA(cDiv(cNeg(C_ONE), cAdd(tauDs, C_ONE)), cUp, CANONICAL_ALPHA_UP).v

  const tTest = cNew(0.27, 1.31)
  const p0 = evalPInvariant(tTest)
  const ps = evalPInvariant(cDiv(cNeg(C_ONE), tTest))
  const pt = evalPInvariant(cAdd(tTest, C_ONE))

  let aLo = 0.01
  let aHi = 0.15
  for (let i = 0; i < 60; i++) {
    const aMid = 0.5 * (aLo + aHi)
    const trM = evalHessian(omega, (t) => evalTotalModelA(t, -vAds, aMid)).tr
    if (trM < 0) aLo = aMid
    else aHi = aMid
  }
  const alphaCpCrit = 0.5 * (aLo + aHi)

  let lo1 = 1.0e7
  let hi1 = 3.0e7
  let tP1 = tauAds
  for (let i = 0; i < 60; i++) {
    const mid = 0.5 * (lo1 + hi1)
    tP1 = refine2d(tP1, (t) => {
      const a = evalCfiqlAndGrad(t, 2, 0)
      const b = evalPUpliftAndGrad(t, mid, 1.0)
      return { v: a.v + b.v, gx: a.gx + b.gx, gy: a.gy + b.gy }
    })
    const v = evalCfiqlAndGrad(tP1, 2, 0).v + evalPUpliftAndGrad(tP1, mid, 1.0).v
    if (v < TARGET_V_DS) lo1 = mid
    else hi1 = mid
  }

  const pOm = evalPInvariant(omega)
  const cUpP3 = -vAds * pOm * pOm * pOm
  const p3ControlOmegaEigMin = evalHessian(omega, (t) => {
    const a = evalCfiqlAndGrad(t, 2, 0)
    const b = evalPUpliftAndGrad(t, cUpP3, 3.0)
    return { v: a.v + b.v, gx: a.gx + b.gx, gy: a.gy + b.gy }
  }).eigMin

  let loq = 1.0e7
  let hiq = 6.0e7
  let tQ1 = tauAds
  for (let i = 0; i < 60; i++) {
    const mid = 0.5 * (loq + hiq)
    tQ1 = refine2d(tQ1, (t) => {
      const a = evalCfiqlAndGrad(t, 2, 0)
      const b = evalPUpliftAndGrad(t, mid, -1.0)
      return { v: a.v + b.v, gx: a.gx + b.gx, gy: a.gy + b.gy }
    })
    const v = evalCfiqlAndGrad(tQ1, 2, 0).v + evalPUpliftAndGrad(tQ1, mid, -1.0).v
    if (v < TARGET_V_DS) loq = mid
    else hiq = mid
  }

  return {
    alphaUp: CANONICAL_ALPHA_UP,
    cUp,
    tauAdsRe: tauAds.re,
    tauAdsIm: tauAds.im,
    vAds,
    tauDsRe: tauDs.re,
    tauDsIm: tauDs.im,
    tauDsAbs: cAbs(tauDs),
    distToOmega: cAbs(cSub(tauDs, omega)),
    shiftFromAds: cAbs(cSub(tauDs, tauAds)),
    vTotalDs,
    vCfiqlAtDs,
    vUpliftAtDs,
    gradNormRaw: Math.hypot(gx, gy),
    gradNormRelToUplift: Math.hypot(gx, gy) / scale,
    hessEigMin: hess.eigMin,
    hessEigMax: hess.eigMax,
    hessTrace: hess.tr,
    hessDet: hess.det,
    vAtOmega,
    vAtI,
    vAtY3,
    omegaHessTrace: omHess.tr,
    omegaHessDet: omHess.det,
    sl2zSRelErr: Math.abs(vS - vTotalDs) / scale,
    sl2zTRelErr: Math.abs(vT - vTotalDs) / scale,
    sl2zStRelErr: Math.abs(vSt - vTotalDs) / scale,
    pInvSRelErr: Math.abs(ps - p0) / p0,
    pInvTRelErr: Math.abs(pt - p0) / p0,
    alphaCpCrit,
    p1ControlTauAbs: cAbs(tP1),
    p3ControlOmegaEigMin,
    q1ControlTauRe: tQ1.re,
  }
}

export function evalKkltVAndDerivs(
  sigma: number,
  cUp: number,
): { v: number; dv: number; d2v: number } {
  const e = Math.exp(-KKLT_SMALL_A * sigma)
  const ae = KKLT_A * e
  const fVal = ((KKLT_SMALL_A * sigma) / 3 + 1) * ae + KKLT_W0
  const vAds = ((KKLT_SMALL_A * ae) / (2 * sigma * sigma)) * fVal
  const vUp = cUp / (4 * sigma * sigma)

  const a = KKLT_SMALL_A
  const c1 = (a * a * KKLT_A * KKLT_A) / 6
  const c2 = (a * KKLT_A * KKLT_A) / 2
  const c3 = (a * KKLT_A * KKLT_W0) / 2
  const dUp = cUp / 4
  const e2 = e * e
  const s = sigma
  const s2 = s * s
  const s3 = s2 * s
  const s4 = s3 * s

  const dv =
    -c1 * e2 * ((2 * a) / s + 1 / s2) -
    c2 * e2 * ((2 * a) / s2 + 2 / s3) -
    c3 * e * (a / s2 + 2 / s3) -
    (2 * dUp) / s3
  const d2v =
    c1 * e2 * ((4 * a * a) / s + (4 * a) / s2 + 2 / s3) +
    c2 * e2 * ((4 * a * a) / s2 + (8 * a) / s3 + 6 / s4) +
    c3 * e * ((a * a) / s2 + (4 * a) / s3 + 6 / s4) +
    (6 * dUp) / s4
  return { v: vAds + vUp, dv, d2v }
}

export function findKkltInflectionSigma(sigmaLo: number, sigmaHi = sigmaLo + 60): number {
  const evalG = (sig: number): number => {
    const { dv, d2v } = evalKkltVAndDerivs(sig, 0)
    return d2v + (3 * dv) / sig
  }
  let lo = sigmaLo
  let hi = sigmaHi
  while (evalG(hi) > 0 && hi < 1000) {
    lo = hi
    hi += 20
  }
  for (let i = 0; i < 100; i++) {
    const mid = 0.5 * (lo + hi)
    if (evalG(mid) > 0) lo = mid
    else hi = mid
  }
  return 0.5 * (lo + hi)
}

export function kkltHasLocalMinimum(cUp: number, sigmaStart: number): boolean {
  const sigmaC = findKkltInflectionSigma(sigmaStart)
  const dvStart = evalKkltVAndDerivs(sigmaStart, cUp).dv
  const dvInflect = evalKkltVAndDerivs(sigmaC, cUp).dv
  return dvStart < 0 && dvInflect > 0
}

function findKkltMin(cUp: number, seed: number): number | null {
  let s = seed
  for (let i = 0; i < 80; i++) {
    const { dv, d2v } = evalKkltVAndDerivs(s, cUp)
    if (Math.abs(dv) < 1e-30 && d2v > 0) return s
    if (d2v <= 0) return null
    const step = Math.max(-5, Math.min(5, dv / d2v))
    s -= step
    if (s <= 10 || s > 400) return null
    if (Math.abs(step) < 1e-13) {
      const check = evalKkltVAndDerivs(s, cUp)
      if (Math.abs(check.dv) < 1e-26 && check.d2v > 0) return s
    }
  }
  const fin = evalKkltVAndDerivs(s, cUp)
  return Math.abs(fin.dv) < 1e-24 && fin.d2v > 0 ? s : null
}

function findKkltBarrier(cUp: number, sigmaMin: number): number {
  let lo = sigmaMin + 0.5
  let hi = sigmaMin + 1.0
  while (hi < 500) {
    if (evalKkltVAndDerivs(hi, cUp).dv < 0) break
    lo = hi
    hi += 1.0
  }
  for (let i = 0; i < 90; i++) {
    const mid = 0.5 * (lo + hi)
    if (evalKkltVAndDerivs(mid, cUp).dv > 0) lo = mid
    else hi = mid
  }
  return 0.5 * (lo + hi)
}

export interface ModelBResult {
  readonly sigmaAds: number
  readonly vAds: number
  readonly cUpDs: number
  readonly sigmaDs: number
  readonly vDs: number
  readonly vSecondDerivDs: number
  readonly sigmaBarrier: number
  readonly vBarrier: number
  readonly deltaVBarrier: number
  readonly vAsymptoticSigma500: number
  readonly cUpCrit: number
  readonly runawayRatioCritOverDs: number
  readonly destabilizedAboveCrit: boolean
}

export function runModelBKklt(): ModelBResult {
  let sLo = 50
  let sHi = 200
  for (let i = 0; i < 90; i++) {
    const m = 0.5 * (sLo + sHi)
    const dw = KKLT_W0 + KKLT_A * Math.exp(-KKLT_SMALL_A * m) * (1 + (2 / 3) * KKLT_SMALL_A * m)
    if (dw > 0) sLo = m
    else sHi = m
  }
  const sigmaAds = 0.5 * (sLo + sHi)
  const vAds = evalKkltVAndDerivs(sigmaAds, 0).v

  let cLo = 0
  let cHi = -vAds * 4 * sigmaAds * sigmaAds * 1.25
  let sSeed = sigmaAds
  for (let i = 0; i < 90; i++) {
    const mid = 0.5 * (cLo + cHi)
    const sM = findKkltMin(mid, sSeed)
    if (sM !== null) {
      if (evalKkltVAndDerivs(sM, mid).v < KKLT_TARGET_V_DS) {
        cLo = mid
        sSeed = sM
      } else {
        cHi = mid
      }
    } else {
      cHi = mid
    }
  }
  const cUpDs = 0.5 * (cLo + cHi)
  const sigmaDs = findKkltMin(cUpDs, sSeed)
  if (sigmaDs === null) throw new Error('KKLT dS minimum not found')
  const { v: vDs, d2v: vSecondDerivDs } = evalKkltVAndDerivs(sigmaDs, cUpDs)
  const sigmaBarrier = findKkltBarrier(cUpDs, sigmaDs)
  const vBarrier = evalKkltVAndDerivs(sigmaBarrier, cUpDs).v
  const deltaVBarrier = vBarrier - vDs
  const vAsymptoticSigma500 = evalKkltVAndDerivs(500, cUpDs).v

  const sigmaC = findKkltInflectionSigma(sigmaAds, sigmaBarrier)
  const dv0C = evalKkltVAndDerivs(sigmaC, 0).dv
  const cUpCrit = 2 * sigmaC * sigmaC * sigmaC * dv0C
  const destabilizedAboveCrit = !kkltHasLocalMinimum(cUpCrit * 1.02, sigmaAds)

  return {
    sigmaAds,
    vAds,
    cUpDs,
    sigmaDs,
    vDs,
    vSecondDerivDs,
    sigmaBarrier,
    vBarrier,
    deltaVBarrier,
    vAsymptoticSigma500,
    cUpCrit,
    runawayRatioCritOverDs: cUpCrit / cUpDs,
    destabilizedAboveCrit,
  }
}

// ============================================================================
// Part 2: Native 24-Cell 2T = SL(2, 3) Modular Forms, Leptons & 2T Quarks
// ============================================================================

export interface Forms2T {
  readonly y1_2: [Complex, Complex]
  readonly y2_3: [Complex, Complex, Complex]
  readonly y3_2: [Complex, Complex]
  readonly y3_2pp: [Complex, Complex]
  readonly y4_3: [Complex, Complex, Complex]
  readonly y4_1: Complex
  readonly y4_1p: Complex
  readonly y5_2: [Complex, Complex]
  readonly y5_2p: [Complex, Complex]
  readonly y5_2pp: [Complex, Complex]
  readonly y6_1: Complex
  readonly y6_3_1: [Complex, Complex, Complex]
  readonly y6_3_2: [Complex, Complex, Complex]
}

export function eval2TForms(tau: Complex): Forms2T {
  const s2 = Math.SQRT2
  const etaT = evalModularFormsCore(tau).eta
  const eta3T = evalModularFormsCore(cScale(tau, 3)).eta
  const etaT3 = evalModularFormsCore(cScale(tau, 1 / 3)).eta

  const e1 = cDiv(cPowi(eta3T, 3), etaT)
  const e2 = cDiv(cPowi(etaT3, 3), etaT)
  const a = cAdd(e2, cScale(e1, 3))

  const y1 = cScale(e1, -3 * s2)
  const y2 = a

  const z1 = cMul(y2, y2)
  const z2 = cScale(cMul(y1, y2), s2)
  const z3 = cNeg(cMul(y1, y1))

  const y3_2: [Complex, Complex] = [
    cScale(cMul(cMul(y1, y2), y2), 3),
    cSub(cScale(cPowi(y1, 3), -s2), cPowi(y2, 3)),
  ]
  const y3_2pp: [Complex, Complex] = [
    cSub(cScale(cPowi(y2, 3), s2), cPowi(y1, 3)),
    cScale(cMul(cMul(y1, y1), y2), 3),
  ]

  const y4_3: [Complex, Complex, Complex] = [
    cSub(cMul(z1, z1), cMul(z2, z3)),
    cSub(cMul(z3, z3), cMul(z1, z2)),
    cSub(cMul(z2, z2), cMul(z1, z3)),
  ]
  const y4_1 = cAdd(cMul(z1, z1), cScale(cMul(z2, z3), 2))
  const y4_1p = cAdd(cMul(z3, z3), cScale(cMul(z1, z2), 2))

  const y5_2: [Complex, Complex] = [cMul(y4_1, y1), cMul(y4_1, y2)]
  const y5_2p: [Complex, Complex] = [cMul(y4_1p, y1), cMul(y4_1p, y2)]
  const y5_2pp: [Complex, Complex] = [
    cAdd(cMul(y1, y4_3[2]), cScale(cMul(y2, y4_3[0]), s2)),
    cSub(cScale(cMul(y1, y4_3[1]), s2), cMul(y2, y4_3[2])),
  ]

  const y6_3_1: [Complex, Complex, Complex] = [cMul(y4_1, z1), cMul(y4_1, z2), cMul(y4_1, z3)]
  const y6_3_2: [Complex, Complex, Complex] = [cMul(y4_1p, z3), cMul(y4_1p, z1), cMul(y4_1p, z2)]
  const y6_1 = cSub(
    cAdd(cAdd(cPowi(z1, 3), cPowi(z2, 3)), cPowi(z3, 3)),
    cScale(cMul(cMul(z1, z2), z3), 3),
  )

  return {
    y1_2: [y1, y2],
    y2_3: [z1, z2, z3],
    y3_2,
    y3_2pp,
    y4_3,
    y4_1,
    y4_1p,
    y5_2,
    y5_2p,
    y5_2pp,
    y6_1,
    y6_3_1,
    y6_3_2,
  }
}

export function rho2S(): Mat2 {
  const c = cNew(0, 1 / Math.sqrt(3))
  return [
    [c, cScale(c, Math.SQRT2)],
    [cScale(c, Math.SQRT2), cNeg(c)],
  ]
}

export function rho2T(repIdx: number): Mat2 {
  const w = cNew(-0.5, 0.5 * Math.sqrt(3))
  const m = ((repIdx % 3) + 3) % 3
  const ph = m === 0 ? C_ONE : m === 1 ? w : cConj(w)
  return [
    [cMul(ph, w), C_ZERO],
    [C_ZERO, ph],
  ]
}

export function rho3S(): Mat3 {
  const t = 1 / 3
  return [
    [cNew(-t, 0), cNew(2 * t, 0), cNew(2 * t, 0)],
    [cNew(2 * t, 0), cNew(-t, 0), cNew(2 * t, 0)],
    [cNew(2 * t, 0), cNew(2 * t, 0), cNew(-t, 0)],
  ]
}

export function rho3T(): Mat3 {
  const w = cNew(-0.5, 0.5 * Math.sqrt(3))
  return [
    [C_ONE, C_ZERO, C_ZERO],
    [C_ZERO, w, C_ZERO],
    [C_ZERO, C_ZERO, cConj(w)],
  ]
}

function a4Ms(y: [Complex, Complex, Complex]): Mat3 {
  const [y1, y2, y3] = y
  return [
    [cScale(y1, 2), cNeg(y3), cNeg(y2)],
    [cNeg(y3), cScale(y2, 2), cNeg(y1)],
    [cNeg(y2), cNeg(y1), cScale(y3, 2)],
  ]
}

function a4Ma(y: [Complex, Complex, Complex]): Mat3 {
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

function sym2x2(y3: [Complex, Complex, Complex], shift: number): Mat2 {
  const s2Inv = 1 / Math.SQRT2
  const m = ((shift % 3) + 3) % 3
  const [a, b, c] = m === 0 ? [y3[0], y3[1], y3[2]] : m === 1 ? [y3[2], y3[0], y3[1]] : [y3[1], y3[2], y3[0]]
  return [
    [cNeg(b), cScale(c, s2Inv)],
    [cScale(c, s2Inv), a],
  ]
}

function anti2x2(y1: Complex): Mat2 {
  return [
    [C_ZERO, y1],
    [cNeg(y1), C_ZERO],
  ]
}

function add2x2(a: Mat2, b: Mat2, sa: number, sb: number): Mat2 {
  return [
    [
      cAdd(cScale(a[0][0], sa), cScale(b[0][0], sb)),
      cAdd(cScale(a[0][1], sa), cScale(b[0][1], sb)),
    ],
    [
      cAdd(cScale(a[1][0], sa), cScale(b[1][0], sb)),
      cAdd(cScale(a[1][1], sa), cScale(b[1][1], sb)),
    ],
  ]
}

function colFromD(y: [Complex, Complex], g: number): [Complex, Complex] {
  return [cScale(y[1], g), cScale(y[0], -g)]
}

export interface CovarianceAudit2T {
  readonly rho2S2PlusIErr: number
  readonly rho2S4MinusIErr: number
  readonly rho2T3MinusIErr: number
  readonly rho2St3PlusIErr: number
  readonly rho3S2MinusIErr: number
  readonly maxFormCovErr: number
}

export function audit2TFormsCovariance(tau: Complex): CovarianceAudit2T {
  const r2s = rho2S()
  const r2t0 = rho2T(0)
  const r2t1 = rho2T(1)
  const r2t2 = rho2T(2)
  const id2: Mat2 = [
    [C_ONE, C_ZERO],
    [C_ZERO, C_ONE],
  ]
  const negId2: Mat2 = [
    [cNeg(C_ONE), C_ZERO],
    [C_ZERO, cNeg(C_ONE)],
  ]
  const s2 = mat2Mul(r2s, r2s)
  const s4 = mat2Mul(s2, s2)
  const t3 = mat2Mul(mat2Mul(r2t0, r2t0), r2t0)
  const st = mat2Mul(r2s, r2t0)
  const st3 = mat2Mul(mat2Mul(st, st), st)

  const r3s = rho3S()
  const r3t = rho3T()
  const id3: Mat3 = [
    [C_ONE, C_ZERO, C_ZERO],
    [C_ZERO, C_ONE, C_ZERO],
    [C_ZERO, C_ZERO, C_ONE],
  ]
  const rho3S2MinusIErr = matDiffRel(matMul(r3s, r3s), id3)

  const f0 = eval2TForms(tau)
  const fs = eval2TForms(cDiv(cNeg(C_ONE), tau))
  const ft = eval2TForms(cAdd(tau, C_ONE))
  const scale2 = (v: [Complex, Complex], c: Complex): [Complex, Complex] => [
    cMul(v[0], c),
    cMul(v[1], c),
  ]
  const scale3 = (v: [Complex, Complex, Complex], c: Complex): [Complex, Complex, Complex] => [
    cMul(v[0], c),
    cMul(v[1], c),
    cMul(v[2], c),
  ]
  const t3p = cPowi(tau, 3)
  const t5p = cPowi(tau, 5)
  const errs = [
    vec2RelErr(fs.y1_2, scale2(mat2Vec(r2s, f0.y1_2), tau)),
    vec2RelErr(ft.y1_2, mat2Vec(r2t0, f0.y1_2)),
    vec3RelErr(fs.y2_3, scale3(matVec3(r3s, f0.y2_3), cPowi(tau, 2))),
    vec3RelErr(ft.y2_3, matVec3(r3t, f0.y2_3)),
    vec2RelErr(fs.y3_2, scale2(mat2Vec(r2s, f0.y3_2), t3p)),
    vec2RelErr(ft.y3_2, mat2Vec(r2t0, f0.y3_2)),
    vec2RelErr(fs.y3_2pp, scale2(mat2Vec(r2s, f0.y3_2pp), t3p)),
    vec2RelErr(ft.y3_2pp, mat2Vec(r2t2, f0.y3_2pp)),
    vec2RelErr(fs.y5_2, scale2(mat2Vec(r2s, f0.y5_2), t5p)),
    vec2RelErr(ft.y5_2, mat2Vec(r2t0, f0.y5_2)),
    vec2RelErr(fs.y5_2p, scale2(mat2Vec(r2s, f0.y5_2p), t5p)),
    vec2RelErr(ft.y5_2p, mat2Vec(r2t1, f0.y5_2p)),
    vec2RelErr(fs.y5_2pp, scale2(mat2Vec(r2s, f0.y5_2pp), t5p)),
    vec2RelErr(ft.y5_2pp, mat2Vec(r2t2, f0.y5_2pp)),
  ]
  return {
    rho2S2PlusIErr: mat2DiffNorm(s2, negId2),
    rho2S4MinusIErr: mat2DiffNorm(s4, id2),
    rho2T3MinusIErr: mat2DiffNorm(t3, id2),
    rho2St3PlusIErr: mat2DiffNorm(st3, negId2),
    rho3S2MinusIErr,
    maxFormCovErr: Math.max(...errs),
  }
}

function nelderMead(
  x0: number[],
  steps: number[],
  maxIter: number,
  fn: (x: number[]) => number,
): { x: number[]; fx: number } {
  const n = x0.length
  const simplex: { x: number[]; fx: number }[] = [{ x: [...x0], fx: fn(x0) }]
  for (let i = 0; i < n; i++) {
    const p = [...x0]
    p[i]! += steps[i]!
    simplex.push({ x: p, fx: fn(p) })
  }
  for (let iter = 0; iter < maxIter; iter++) {
    simplex.sort((a, b) => a.fx - b.fx)
    if (Math.abs(simplex[n]!.fx - simplex[0]!.fx) < 1e-17) break
    const c = new Array<number>(n).fill(0)
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) c[j]! += simplex[i]!.x[j]! / n
    }
    const xr = c.map((cj, j) => cj + (cj - simplex[n]!.x[j]!))
    const fr = fn(xr)
    if (fr < simplex[0]!.fx) {
      const xe = c.map((cj, j) => cj + 2 * (xr[j]! - cj))
      const fe = fn(xe)
      simplex[n] = fe < fr ? { x: xe, fx: fe } : { x: xr, fx: fr }
    } else if (fr < simplex[n - 1]!.fx) {
      simplex[n] = { x: xr, fx: fr }
    } else {
      const xc =
        fr < simplex[n]!.fx
          ? c.map((cj, j) => cj + 0.5 * (xr[j]! - cj))
          : c.map((cj, j) => cj + 0.5 * (simplex[n]!.x[j]! - cj))
      const fc = fn(xc)
      if (fc < simplex[n]!.fx) {
        simplex[n] = { x: xc, fx: fc }
      } else {
        const best = simplex[0]!.x
        for (let i = 1; i <= n; i++) {
          const nx = simplex[i]!.x.map((v, j) => best[j]! + 0.5 * (v - best[j]!))
          simplex[i] = { x: nx, fx: fn(nx) }
        }
      }
    }
  }
  simplex.sort((a, b) => a.fx - b.fx)
  return simplex[0]!
}

function buildMe(f: Forms2T, a1: number, a2: number): Mat3 {
  const base = matScale(a4P1(), f.y6_1)
  return matAddScaled(matAddScaled(base, a4Ms(f.y6_3_2), a1), a4Ma(f.y6_3_2), a2)
}

function buildMnu(f: Forms2T, cA: number, gD: number, gR: number): Mat3 {
  const md = matAddScaled(
    matAddScaled(a4Ms(f.y4_3), a4Ma(f.y4_3), cA),
    matScale(a4P1(), f.y4_1),
    gD,
  )
  const mr = matAddScaled(a4Ms(f.y4_3), matScale(a4P1pp(), f.y4_1p), gR)
  const mnu = matMul(matMul(matTranspose(md), matInv3x3(mr)), md)
  const out = zeroMat3()
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      out[i]![j] = cScale(cAdd(mnu[i]![j]!, mnu[j]![i]!), -0.5)
    }
  }
  return out
}

export interface LeptonObs {
  readonly meMtau: number
  readonly mmuMtau: number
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
): LeptonObs {
  const f = eval2TForms(tau)
  const me = buildMe(f, a1, a2)
  const { evals: eEvals, u: ue } = hermitianEigen3x3(matMul(matDagger(me), me))
  const meMtau = Math.sqrt(Math.max(0, eEvals[0])) / Math.sqrt(Math.max(eEvals[2], 1e-30))
  const mmuMtau = Math.sqrt(Math.max(0, eEvals[1])) / Math.sqrt(Math.max(eEvals[2], 1e-30))

  const mnu = buildMnu(f, cA, gD, gR)
  const { masses: mr, u: unu } = takagi3x3(mnu)
  const m1 = mr[0] * sNu
  const m2 = mr[1] * sNu
  const m3 = mr[2] * sNu
  const dm21Ev2 = m2 * m2 - m1 * m1
  const dm31Ev2 = m3 * m3 - m1 * m1
  const sigmaMnuEv = m1 + m2 + m3

  const u = matMul(matDagger(ue), unu)
  const s13Sq = cNormSq(u[0][2])
  const c13Sq = Math.max(1 - s13Sq, 1e-30)
  const s12Sq = cNormSq(u[0][1]) / c13Sq
  const s23Sq = cNormSq(u[1][2]) / c13Sq
  const jcp = cMul(cMul(cMul(u[0][0], u[1][1]), cConj(u[0][1])), cConj(u[1][0])).im
  const jMax =
    Math.sqrt(s12Sq * Math.max(0, 1 - s12Sq) * s23Sq * Math.max(0, 1 - s23Sq) * s13Sq) * c13Sq
  const sinD = Math.max(-1, Math.min(1, jcp / Math.max(jMax, 1e-30)))
  const denomCos = Math.max(
    2 * Math.sqrt(s12Sq * Math.max(0, 1 - s12Sq) * s23Sq * Math.max(0, 1 - s23Sq) * s13Sq),
    1e-30,
  )
  const cosD = Math.max(
    -1,
    Math.min(
      1,
      (cNormSq(u[1][0]) -
        s12Sq * Math.max(0, 1 - s23Sq) -
        Math.max(0, 1 - s12Sq) * s23Sq * s13Sq) /
        denomCos,
    ),
  )
  let deltaCpDeg = (Math.atan2(sinD, cosD) * 180) / Math.PI
  if (deltaCpDeg < 0) deltaCpDeg += 360

  const mnuE = matMul(matMul(matTranspose(ue), mnu), ue)
  const mBbMev = cAbs(mnuE[0][0]) * sNu * 1e3

  const chi2_7Fitted =
    ((meMtau - TARGET_ME_MTAU) / SIGMA_ME_MTAU) ** 2 +
    ((mmuMtau - TARGET_MMU_MTAU) / SIGMA_MMU_MTAU) ** 2 +
    ((dm21Ev2 - TARGET_DM21_EV2) / SIGMA_DM21_EV2) ** 2 +
    ((dm31Ev2 - TARGET_DM31_EV2) / SIGMA_DM31_EV2) ** 2 +
    ((s12Sq - TARGET_S12_SQ) / SIGMA_S12_SQ) ** 2 +
    ((s13Sq - TARGET_S13_SQ) / SIGMA_S13_SQ) ** 2 +
    ((s23Sq - TARGET_S23_SQ) / SIGMA_S23_SQ) ** 2
  const dDcp = ((deltaCpDeg - TARGET_DCP_DEG + 540) % 360) - 180
  const chi2_8WithDcp = chi2_7Fitted + (dDcp / SIGMA_DCP_DEG) ** 2

  return {
    meMtau,
    mmuMtau,
    dm21Ev2,
    dm31Ev2,
    s12Sq,
    s13Sq,
    s23Sq,
    jcp,
    deltaCpDeg,
    sigmaMnuEv,
    mBbMev,
    chi2_7Fitted,
    chi2_8WithDcp,
  }
}

export interface LeptonFitResult {
  readonly a1: number
  readonly a2: number
  readonly cA: number
  readonly gD: number
  readonly gR: number
  readonly sNu: number
  readonly obs: LeptonObs
  readonly deltaCpDegCpConjugate: number
  readonly pmnsSl2zSErr: number
  readonly pmnsSl2zTErr: number
}

export function fitLeptonSeesawAtTau(tau: Complex, full: boolean): LeptonFitResult {
  const f = eval2TForms(tau)
  const bestMe = nelderMead([-0.5, 1.68], [0.05, 0.05], full ? 1800 : 900, (p) => {
    const me = buildMe(f, p[0]!, p[1]!)
    const { evals } = hermitianEigen3x3(matMul(matDagger(me), me))
    const r1 = (Math.sqrt(Math.max(0, evals[0])) / Math.sqrt(Math.max(evals[2], 1e-30)) - TARGET_ME_MTAU) / TARGET_ME_MTAU
    const r2 = (Math.sqrt(Math.max(0, evals[1])) / Math.sqrt(Math.max(evals[2], 1e-30)) - TARGET_MMU_MTAU) / TARGET_MMU_MTAU
    return r1 * r1 + r2 * r2
  })
  const a1 = bestMe.x[0]!
  const a2 = bestMe.x[1]!
  const me = buildMe(f, a1, a2)
  const ueDag = matDagger(hermitianEigen3x3(matMul(matDagger(me), me)).u)

  const nuObj = (p: number[]) => {
    const mnu = buildMnu(f, p[0]!, p[1]!, p[2]!)
    const { masses: mr, u: unu } = takagi3x3(mnu)
    const s = Math.abs(p[3]!)
    const m1 = mr[0] * s
    const m2 = mr[1] * s
    const m3 = mr[2] * s
    const u = matMul(ueDag, unu)
    const s13 = cNormSq(u[0][2])
    const c13 = Math.max(1 - s13, 1e-30)
    const s12 = cNormSq(u[0][1]) / c13
    const s23 = cNormSq(u[1][2]) / c13
    return (
      ((m2 * m2 - m1 * m1 - TARGET_DM21_EV2) / SIGMA_DM21_EV2) ** 2 +
      ((m3 * m3 - m1 * m1 - TARGET_DM31_EV2) / SIGMA_DM31_EV2) ** 2 +
      ((s12 - TARGET_S12_SQ) / SIGMA_S12_SQ) ** 2 +
      ((s13 - TARGET_S13_SQ) / SIGMA_S13_SQ) ** 2 +
      ((s23 - TARGET_S23_SQ) / SIGMA_S23_SQ) ** 2
    )
  }
  const bestNu1 = nelderMead([0.51, -47.2, -1.125, 0.00272], [0.1, 2.0, 0.06, 0.0003], full ? 4000 : 2000, nuObj)
  const bestNu = nelderMead(bestNu1.x, [1e-3, 0.05, 1e-3, 1e-5], full ? 1200 : 600, nuObj)
  const cA = bestNu.x[0]!
  const gD = bestNu.x[1]!
  const gR = bestNu.x[2]!
  const sNu = Math.abs(bestNu.x[3]!)
  const obs = evalLeptonSeesaw(tau, a1, a2, cA, gD, gR, sNu)
  const obsConj = evalLeptonSeesaw(cNew(-tau.re, tau.im), a1, a2, cA, gD, gR, sNu)
  const obsS = evalLeptonSeesaw(cDiv(cNeg(C_ONE), tau), a1, a2, cA, gD, gR, sNu / Math.pow(cAbs(tau), 4))
  const obsT = evalLeptonSeesaw(cAdd(tau, C_ONE), a1, a2, cA, gD, gR, sNu)
  const pmnsDiff = (x: LeptonObs) =>
    Math.max(
      Math.abs(x.s12Sq - obs.s12Sq),
      Math.abs(x.s13Sq - obs.s13Sq),
      Math.abs(x.s23Sq - obs.s23Sq),
      Math.abs(x.dm21Ev2 - obs.dm21Ev2) / obs.dm21Ev2,
      Math.abs(x.dm31Ev2 - obs.dm31Ev2) / obs.dm31Ev2,
      Math.abs(x.deltaCpDeg - obs.deltaCpDeg) / 360,
    )
  return {
    a1,
    a2,
    cA,
    gD,
    gR,
    sNu,
    obs,
    deltaCpDegCpConjugate: obsConj.deltaCpDeg,
    pmnsSl2zSErr: pmnsDiff(obsS),
    pmnsSl2zTErr: pmnsDiff(obsT),
  }
}

// ---------- Native 24-Cell 2T = SL(2, 3) Spinorial Quark Sector (UBT-3) ----------

export function buildMu2THol(f: Forms2T, u1: number, u2: number, u3: number, shift = 1): Mat3 {
  const b22 = add2x2(sym2x2(f.y6_3_1, shift), sym2x2(f.y6_3_2, shift), u1, u2)
  const col = colFromD(f.y5_2p, u3)
  return [
    [b22[0][0], b22[0][1], col[0]],
    [b22[1][0], b22[1][1], col[1]],
    [C_ZERO, C_ZERO, C_ONE],
  ]
}

export function buildMd2THol(
  f: Forms2T,
  d1: number,
  d2: number,
  d3: number,
  d4: number,
  shift = 2,
): Mat3 {
  const b1 = add2x2(sym2x2(f.y6_3_1, shift), sym2x2(f.y6_3_2, shift), d1, d2)
  const b22 = add2x2(b1, anti2x2(f.y6_1), 1, d3)
  const col = colFromD(f.y5_2, d4)
  return [
    [b22[0][0], b22[0][1], col[0]],
    [b22[1][0], b22[1][1], col[1]],
    [C_ZERO, C_ZERO, C_ONE],
  ]
}

function applyKahler2T(
  mHol: Mat3,
  tau: Complex,
  kRcD: number,
  kRc3: number,
  kQD: number,
  kQ3: number,
): Mat3 {
  const twoY = 2 * tau.im
  const sr = [Math.pow(twoY, 0.5 * kRcD), Math.pow(twoY, 0.5 * kRcD), Math.pow(twoY, 0.5 * kRc3)]
  const sc = [Math.pow(twoY, 0.5 * kQD), Math.pow(twoY, 0.5 * kQD), Math.pow(twoY, 0.5 * kQ3)]
  const out = zeroMat3()
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      out[r]![c] = cScale(mHol[r]![c]!, sr[r]! * sc[c]!)
    }
  }
  return out
}

export interface QuarkObs {
  readonly muMt: number
  readonly mcMt: number
  readonly mdMb: number
  readonly msMb: number
  readonly vUs: number
  readonly vCb: number
  readonly vUb: number
  readonly jcpSigned: number
  readonly jcp: number
  readonly chi2: number
}

function evalQuark2TWithForms(
  f: Forms2T,
  tau: Complex,
  p: readonly [number, number, number, number, number, number, number],
): QuarkObs {
  const mu = applyKahler2T(buildMu2THol(f, p[0], p[1], p[2]), tau, 5, 0, 1, 0)
  const md = applyKahler2T(buildMd2THol(f, p[3], p[4], p[5], p[6]), tau, 5, 0, 1, 0)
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
  const jcpSigned = cMul(cMul(cMul(v[0][0], v[1][1]), cConj(v[0][1])), cConj(v[1][0])).im
  const jcp = Math.abs(jcpSigned)
  const chi2 =
    ((muMt - TARGET_MU_MT) / SIGMA_MU_MT) ** 2 +
    ((mcMt - TARGET_MC_MT) / SIGMA_MC_MT) ** 2 +
    ((mdMb - TARGET_MD_MB) / SIGMA_MD_MB) ** 2 +
    ((msMb - TARGET_MS_MB) / SIGMA_MS_MB) ** 2 +
    ((vUs - TARGET_VUS) / SIGMA_VUS) ** 2 +
    ((vCb - TARGET_VCB) / SIGMA_VCB) ** 2 +
    ((vUb - TARGET_VUB) / SIGMA_VUB) ** 2 +
    ((jcp - TARGET_JCP_QUARK) / SIGMA_JCP_QUARK) ** 2
  return { muMt, mcMt, mdMb, msMb, vUs, vCb, vUb, jcpSigned, jcp, chi2 }
}

export function evalQuark2T(tau: Complex, p: readonly [number, number, number, number, number, number, number]): QuarkObs {
  return evalQuark2TWithForms(eval2TForms(tau), tau, p)
}

export function block3From2(m2: Mat2): Mat3 {
  return [
    [m2[0][0], m2[0][1], C_ZERO],
    [m2[1][0], m2[1][1], C_ZERO],
    [C_ZERO, C_ZERO, C_ONE],
  ]
}

export function diag3(d0: Complex, d1: Complex, d2: Complex): Mat3 {
  return [
    [d0, C_ZERO, C_ZERO],
    [C_ZERO, d1, C_ZERO],
    [C_ZERO, C_ZERO, d2],
  ]
}

export interface QuarkFitResult {
  readonly params: [number, number, number, number, number, number, number]
  readonly obs: QuarkObs
  readonly jcpCpConjugateSumErr: number
  readonly bareMaxMin: number
  readonly muSCovErr: number
  readonly muTCovErr: number
  readonly mdSCovErr: number
  readonly mdTCovErr: number
  readonly ckmSl2zSErr: number
  readonly ckmSl2zTErr: number
}

export function fitQuark2TAtTau(tau: Complex, full: boolean): QuarkFitResult {
  const starts: [number, number, number, number, number, number, number][] = [
    [-2.75, 0.163, -34.87, -0.362, 0.0191, -0.0106, -25.35],
    [-2.5, 0.15, -30.0, -0.35, 0.02, -0.01, -22.0],
    [-3.0, 0.18, -38.0, -0.4, 0.018, -0.012, -28.0],
    [-1.8, 0.1, -25.0, -0.25, 0.015, -0.008, -18.0],
  ]
  const nStarts = full ? starts.length : 2
  let bestP: [number, number, number, number, number, number, number] = [...starts[0]!]
  let bestC2 = Number.POSITIVE_INFINITY
  const f0 = eval2TForms(tau)
  for (let s = 0; s < nStarts; s++) {
    const st = starts[s]!
    const s1 = st.map((v) => Math.max(Math.abs(v) * 0.15, 1e-3))
    const p1 = nelderMead([...st], s1, full ? 3000 : 1500, (x) =>
      evalQuark2TWithForms(f0, tau, [x[0]!, x[1]!, x[2]!, x[3]!, x[4]!, x[5]!, x[6]!]).chi2,
    )
    const s2 = p1.x.map((v) => Math.max(Math.abs(v) * 0.02, 1e-5))
    const p2 = nelderMead(p1.x, s2, full ? 4500 : 2200, (x) =>
      evalQuark2TWithForms(f0, tau, [x[0]!, x[1]!, x[2]!, x[3]!, x[4]!, x[5]!, x[6]!]).chi2,
    )
    if (p2.fx < bestC2) {
      bestC2 = p2.fx
      bestP = [p2.x[0]!, p2.x[1]!, p2.x[2]!, p2.x[3]!, p2.x[4]!, p2.x[5]!, p2.x[6]!]
    }
  }

  const obs = evalQuark2TWithForms(f0, tau, bestP)
  const obsConj = evalQuark2T(cNew(-tau.re, tau.im), bestP)
  const jcpCpConjugateSumErr = Math.abs(obs.jcpSigned + obsConj.jcpSigned) / Math.max(obs.jcp, 1e-30)

  const fs = eval2TForms(cDiv(cNeg(C_ONE), tau))
  const ft = eval2TForms(cAdd(tau, C_ONE))
  const mu0 = buildMu2THol(f0, bestP[0], bestP[1], bestP[2])
  const mus = buildMu2THol(fs, bestP[0], bestP[1], bestP[2])
  const mut = buildMu2THol(ft, bestP[0], bestP[1], bestP[2])
  const md0 = buildMd2THol(f0, bestP[3], bestP[4], bestP[5], bestP[6])
  const mds = buildMd2THol(fs, bestP[3], bestP[4], bestP[5], bestP[6])
  const mdt = buildMd2THol(ft, bestP[3], bestP[4], bestP[5], bestP[6])

  const r2s = rho2S()
  const rsInv = block3From2([
    [cNeg(r2s[0][0]), cNeg(r2s[0][1])],
    [cNeg(r2s[1][0]), cNeg(r2s[1][1])],
  ])
  const dl = diag3(tau, tau, C_ONE)
  const dr = diag3(cPowi(tau, 5), cPowi(tau, 5), C_ONE)
  const muSExp = matMul(dr, matMul(matMul(rsInv, mu0), matMul(rsInv, dl)))
  const mdSExp = matMul(dr, matMul(matMul(rsInv, md0), matMul(rsInv, dl)))

  const rQlTInv = matDagger(block3From2(rho2T(0)))
  const rUrTInv = matDagger(block3From2(rho2T(1)))
  const rDrTInv = matDagger(block3From2(rho2T(2)))
  const muTExp = matMul(matMul(rUrTInv, mu0), rQlTInv)
  const mdTExp = matMul(matMul(rDrTInv, md0), rQlTInv)

  const obsS = evalQuark2T(cDiv(cNeg(C_ONE), tau), bestP)
  const obsT = evalQuark2T(cAdd(tau, C_ONE), bestP)
  const qDiff = (x: QuarkObs) =>
    Math.max(
      Math.abs(x.muMt - obs.muMt) / obs.muMt,
      Math.abs(x.mcMt - obs.mcMt) / obs.mcMt,
      Math.abs(x.mdMb - obs.mdMb) / obs.mdMb,
      Math.abs(x.msMb - obs.msMb) / obs.msMb,
      Math.abs(x.vUs - obs.vUs) / obs.vUs,
      Math.abs(x.vCb - obs.vCb) / obs.vCb,
      Math.abs(x.vUb - obs.vUb) / obs.vUb,
      Math.abs(x.jcp - obs.jcp) / obs.jcp,
    )

  const mags = [1, ...bestP.map((v) => Math.abs(v))]
  const bareMaxMin = Math.max(...mags) / Math.max(Math.min(...mags), 1e-30)

  return {
    params: bestP,
    obs,
    jcpCpConjugateSumErr,
    bareMaxMin,
    muSCovErr: matDiffRel(mus, muSExp),
    muTCovErr: matDiffRel(mut, muTExp),
    mdSCovErr: matDiffRel(mds, mdSExp),
    mdTCovErr: matDiffRel(mdt, mdTExp),
    ckmSl2zSErr: qDiff(obsS),
    ckmSl2zTErr: qDiff(obsT),
  }
}

export interface FullPipelineResult {
  readonly modelA: ModelAResult
  readonly modelB: ModelBResult
  readonly cov2T: CovarianceAudit2T
  readonly leptonFit: LeptonFitResult
  readonly quarkFit: QuarkFitResult
}

export function runModularUpliftAnd2TFlavorPipeline(full: boolean): FullPipelineResult {
  const modelA = runModelA()
  const modelB = runModelBKklt()
  const tauDs = cNew(modelA.tauDsRe, modelA.tauDsIm)
  const cov2T = audit2TFormsCovariance(cNew(0.27, 1.31))
  const leptonFit = fitLeptonSeesawAtTau(tauDs, full)
  const quarkFit = fitQuark2TAtTau(tauDs, full)
  return { modelA, modelB, cov2T, leptonFit, quarkFit }
}
