// Independent strict TypeScript reference implementation of Module 6:
//   Part 1: Exact Bousso-Polchinski {3,4,3,4} b_2(M_640) = 953 discrete flux CC landscape
//           and 513-bit exact BigInt integer flux witness n_* in Z^128 landing strictly inside
//           (0, 10^{-122} M_Pl^4] (bit-for-bit parity with flux-cc-yukawa-clinical-rust).
//   Part 2: Binary tetrahedral 2T = SL(2, 3) modular forms (weights 1..8), live S/T covariance,
//           exact minimum-continuous-parameter Yukawa rigidity obstructions, discrete-weight grid
//           verification, and unique {3,4,3,4} Pell warp shell k*_tot = 19 Diophantine lock.
//   Part 3: Live cryptographic SHA-256 audit of all 8 canonical real-human EEG/ECoG archives
//           under note/data/eeg/, programmatic subject deduplication, Leave-One-Patient-Out CV,
//           exact Fisher/Stouffer/524,288-configuration stratified joint permutation meta-analysis,
//           and exact Gauss-Legendre 3-stage O'Brien-Fleming IRB design for EXP-34 and EXP-35.
//
// Zero external dependencies (Node built-ins only), strictly deterministic (zero Math.random).

import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

export const B2_M640 = 953
export const J_ACTIVE_BP = 128
export const SQRT2 = Math.SQRT2
export const SQRT3 = Math.sqrt(3)
export const TWO_PI = 2 * Math.PI

export const LAMBDA_R = 3 + 2 * SQRT2
export const M_PL_RED_GEV = 2.435_323_20e18
export const V_EW_GEV = 246.22
export const M_TOP_GEV = 172.57
export const M_HIGGS_GEV = 125.20
export const KK_GLUON_FACTOR = 2.45
export const EWPT_LAMBDA_MIN_GEV = 2575.6
export const LHC_LAMBDA_MIN_GEV = 1746.5
export const LHC_MKK_MIN_GEV = 4279.0
export const NAT_LAMBDA_MAX_GEV = 15000.0
export const ZETA_5 = 1.036_927_755_143_37
export const C_CAS_BENCHMARK = -(3 * ZETA_5) / (64 * Math.PI * Math.PI)
export const GAMMA_CS_BENCHMARK = 4.0

export const TAU_DS_RE = 0.492_358_674_059
export const TAU_DS_IM = 0.875_093_916_589

export const TARGET_MU_MT = 1.27e-5
export const SIGMA_MU_MT = 0.30e-5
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
export const SIGMA_VUB = 0.000090
export const TARGET_JCP_QUARK = 3.12e-5
export const SIGMA_JCP_QUARK = 0.09e-5

export interface ArchivePinSpec {
  readonly key: string
  readonly filename: string
  readonly expectedSha256: string
}

export const ARCHIVE_SHA256_PINS: readonly ArchivePinSpec[] = [
  {
    key: 'ds004370_intracranial_ecog',
    filename: 'ds004370-intracranial-ecog.json',
    expectedSha256: 'f15a6d5a9fee4d2565e328a6ac4a227bf8af1b766c76e518b3191ffad23bb89e',
  },
  {
    key: 'ds004370_intracranial_ccep',
    filename: 'ds004370-intracranial-ccep.json',
    expectedSha256: '0c4d2ecbdeab2ae486cab4192f8312500947ee92c6e50e09250de89bb73741b0',
  },
  {
    key: 'ds005620_tms_pci',
    filename: 'ds005620-tms-pci.json',
    expectedSha256: '3b09cb19040c05de95458ac64f341fcb02b83ffe351d0dbddeaec62b9188d054',
  },
  {
    key: 'ds005620_propofol_full_cov',
    filename: 'ds005620-propofol-full-cov.json',
    expectedSha256: '5403b93462c79359bac7f324c1d10bd421bf1638d852fbb958f14861f0e22111',
  },
  {
    key: 'ds004541_clinical_anesthesia',
    filename: 'ds004541-clinical-anesthesia.json',
    expectedSha256: '3823b598a7b34e9a83e40c52891c1ffe5bc4fa9118887a03dedf69bff9eb142e',
  },
  {
    key: 'sleep_edfx_within_subject',
    filename: 'sleep-edfx-within-subject.json',
    expectedSha256: 'd8dc64283d93cba3f04ddbfc2c3e7d726e50479e021829c7c99f33425f54358f',
  },
  {
    key: 'ds002721_affective_full',
    filename: 'ds002721-affective-full.json',
    expectedSha256: '9b7c4352ef0474d7bba74a42ae3e7f981df5e8a64d1e545c2d1374f65eb0387b',
  },
  {
    key: 'ds003751_dens_affective',
    filename: 'ds003751-dens-affective.json',
    expectedSha256: '126e7a48f225640894d9c3a45bcc1e5b9bee28cf879ac07b74ddb35d99b8b735',
  },
]

// ============================================================================
// PART 1: EXACT BOUSSO-POLCHINSKI {3,4,3,4} b_2(M_640) = 953 CC LANDSCAPE
// ============================================================================

export function lgammaExact(z: number): number {
  const coeffs = [
    0.99999999999980993,
    676.5203681218851,
    -1259.1392167224028,
    771.32342877765313,
    -176.61502916214059,
    12.507343278686905,
    -0.13857109526572012,
    9.9843695780195716e-6,
    1.5056327351493116e-7,
  ]
  const z1 = z - 1
  let x = coeffs[0]!
  for (let i = 1; i < coeffs.length; i++) {
    x += coeffs[i]! / (z1 + i)
  }
  const t = z1 + 7.5
  return 0.5 * Math.log(TWO_PI) + (z1 + 0.5) * Math.log(t) - t + Math.log(x)
}

export interface BpSpacingResult {
  readonly log10DeltaLambdaSigned: number
  readonly log10NVacuaBallSigned: number
  readonly log10DeltaLambdaDistinct: number
  readonly log10NVacuaBallDistinct: number
}

export function bpLog10SpacingAndVacua(
  j: number,
  sumLnQ: number,
  absLambda0: number,
  includeHalfFactor: boolean,
): BpSpacingResult {
  const halfJ = 0.5 * j
  const lnGamma = lgammaExact(halfJ)
  const lnDeltaSigned = includeHalfFactor
    ? lnGamma - Math.LN2 - halfJ * Math.log(Math.PI) + sumLnQ - (halfJ - 1) * Math.log(2 * absLambda0)
    : lnGamma - halfJ * Math.log(Math.PI) + sumLnQ - (halfJ - 1) * Math.log(absLambda0)
  const lnNBallSigned = Math.log(2 * absLambda0) - Math.log(j) - lnDeltaSigned
  const lnDeltaDistinct = lnDeltaSigned + j * Math.LN2
  const lnNBallDistinct = lnNBallSigned - j * Math.LN2
  return {
    log10DeltaLambdaSigned: lnDeltaSigned / Math.LN10,
    log10NVacuaBallSigned: lnNBallSigned / Math.LN10,
    log10DeltaLambdaDistinct: lnDeltaDistinct / Math.LN10,
    log10NVacuaBallDistinct: lnNBallDistinct / Math.LN10,
  }
}

export function chernoffLog10NNonnegUpperBound(j: number, q: number, absLambda0: number): number {
  const evalAtLnT = (lnT: number): number => {
    const t = Math.exp(lnT)
    const a = 0.5 * t * q * q
    let theta = 1
    let m = 1
    while (true) {
      const ex = a * m * m
      if (ex > 75 || m > 200_000) {
        if (ex < 700) {
          theta += Math.exp(-ex) * (1 + 1 / Math.max(2 * a * m, 1e-12))
        }
        break
      }
      theta += Math.exp(-ex)
      m++
    }
    return (t * absLambda0 + j * Math.log(theta)) / Math.LN10
  }
  let bestU = 0
  let bestV = Number.POSITIVE_INFINITY
  for (let i = 0; i <= 180; i++) {
    const u = -6 + 0.1 * i
    const v = evalAtLnT(u)
    if (v < bestV) {
      bestV = v
      bestU = u
    }
  }
  let lo = bestU - 0.2
  let hi = bestU + 0.2
  const gr = 0.5 * (Math.sqrt(5) - 1)
  for (let iter = 0; iter < 60; iter++) {
    const c = hi - gr * (hi - lo)
    const d = lo + gr * (hi - lo)
    if (evalAtLnT(c) < evalAtLnT(d)) hi = d
    else lo = c
  }
  return evalAtLnT(0.5 * (lo + hi))
}

export function isqrtBigInt(n: bigint): bigint {
  if (n < 0n) {
    throw new Error('isqrtBigInt requires non-negative integer')
  }
  if (n < 2n) {
    return n
  }
  const bitLen = n.toString(2).length
  let x = 1n << BigInt((bitLen + 1) >> 1)
  while (true) {
    const next = (x + n / x) >> 1n
    if (next >= x) {
      return x
    }
    x = next
  }
}

export function pellPairsBigInt(nMax: number): ReadonlyArray<readonly [bigint, bigint]> {
  const out: Array<readonly [bigint, bigint]> = [[1n, 0n]]
  let a = 1n
  let b = 0n
  for (let i = 0; i < nMax; i++) {
    const na = 3n * a + 4n * b
    const nb = 2n * a + 3n * b
    a = na
    b = nb
    out.push([a, b])
  }
  return out
}

export function cyclotomicPeriodNumBigInt(i: number): bigint {
  const FRAC_SQRT2_U64 = 7_640_891_576_956_012_808n
  const FRAC_2COS2PI9_U64 = 9_815_549_581_180_514_415n
  const MASK64 = (1n << 64n) - 1n
  const idx = BigInt(i + 1)
  const term1 = (idx * FRAC_SQRT2_U64) & MASK64
  const term2 = (((idx * idx) & MASK64) * FRAC_2COS2PI9_U64) & MASK64
  const mix = (term1 + term2) & MASK64
  const lo = 10_145_709_240_540_253_388n
  const span = 8_116_567_392_432_202_711n
  return lo + ((mix * span) >> 64n)
}

export interface WarpedFluxSpectrum {
  readonly shells: readonly number[]
  readonly pList: readonly bigint[]
  readonly wList: readonly bigint[]
  readonly distinctCount: number
  readonly sumLnQ: number
  readonly two513: bigint
  readonly ten122: bigint
  readonly window1e122Int: bigint
}

export function buildWarped3434FluxSpectrum(): WarpedFluxSpectrum {
  const two256 = 1n << 256n
  const two513 = 1n << 513n
  const sqrt2Q256 = isqrtBigInt(two513)
  const pell = pellPairsBigInt(82)
  const maxP = two256 / 24n

  const shells: number[] = []
  const pList: bigint[] = []
  const wList: bigint[] = []
  const distinct = new Set<string>()
  let sumLnQ = 0

  for (let i = 0; i < J_ACTIVE_BP; i++) {
    const d = Math.floor((i * 82) / J_ACTIVE_BP)
    const alphaNum = cyclotomicPeriodNumBigInt(i)
    const pair = pell[d]!
    const ad = pair[0]
    const bd = pair[1]
    const denomScaled = ((ad << 256n) + bd * sqrt2Q256) * 24n
    const numer = alphaNum << 448n
    const pI = numer / denomScaled
    if (pI <= 0n || pI > maxP) {
      throw new Error(`Invalid warped charge p_${i}: out of (0, 2^256 / 24]`)
    }
    const wI = pI * pI
    const qLn =
      Math.log(Number(alphaNum) / 18446744073709551616) - Math.log(24) - d * Math.log(LAMBDA_R)
    sumLnQ += qLn
    distinct.add(`0x${pI.toString(16)}`)
    shells.push(d)
    pList.push(pI)
    wList.push(wI)
  }

  const ten122 = 10n ** 122n
  const window1e122Int = two513 / ten122
  return {
    shells,
    pList,
    wList,
    distinctCount: distinct.size,
    sumLnQ,
    two513,
    ten122,
    window1e122Int,
  }
}

export interface ExactWitnessEvaluation {
  readonly nStar: readonly number[]
  readonly deltaInt: bigint
  readonly deltaIntHex: string
  readonly window1e122IntHex: string
  readonly isPositiveDs: boolean
  readonly strictlyIn0To1e122Window: boolean
  readonly lambdaStarPlanck4: number
  readonly log10LambdaStar: number
  readonly maxNStar: number
  readonly l1NormNStar: number
  readonly singleFlipExitsCount: number
}

export function evaluateExactIntegerFluxWitness(
  spectrum: WarpedFluxSpectrum,
  nVec: readonly number[],
): ExactWitnessEvaluation {
  if (nVec.length !== J_ACTIVE_BP) {
    throw new Error(`Expected ${J_ACTIVE_BP} flux quanta, got ${nVec.length}`)
  }
  let exactSum = 0n
  let maxN = 0
  let l1Norm = 0
  for (let i = 0; i < J_ACTIVE_BP; i++) {
    const ni = nVec[i]!
    const nBig = BigInt(ni)
    exactSum += spectrum.wList[i]! * nBig * nBig
    const absN = Math.abs(ni)
    if (absN > maxN) maxN = absN
    l1Norm += absN
  }

  const isPositiveDs = exactSum > spectrum.two513
  const deltaInt = isPositiveDs ? exactSum - spectrum.two513 : spectrum.two513 - exactSum
  const strictlyInWindow = isPositiveDs && deltaInt > 0n && deltaInt <= spectrum.window1e122Int

  const ten135 = 10n ** 135n
  const scaled1e135 = (deltaInt * ten135) / spectrum.two513
  const lambdaStarAbs = Number(scaled1e135) * 1e-135
  const lambdaStarPlanck4 = isPositiveDs ? lambdaStarAbs : -lambdaStarAbs
  const log10LambdaStar = lambdaStarAbs > 0 ? Math.log10(lambdaStarAbs) : Number.NEGATIVE_INFINITY

  let singleFlipExitsCount = 0
  if (isPositiveDs) {
    for (let i = 0; i < J_ACTIVE_BP; i++) {
      const ni = BigInt(nVec[i]!)
      const wi = spectrum.wList[i]!
      const plusDelta = exactSum + wi * (2n * ni + 1n) - spectrum.two513
      const plusExits = plusDelta > spectrum.window1e122Int
      let minusExits = plusExits
      if (ni > 0n) {
        const dec = wi * (2n * ni - 1n)
        if (exactSum <= spectrum.two513 + dec) {
          minusExits = true
        } else {
          minusExits = exactSum - dec - spectrum.two513 > spectrum.window1e122Int
        }
      }
      if (plusExits || minusExits) {
        singleFlipExitsCount++
      }
    }
  }

  return {
    nStar: [...nVec],
    deltaInt,
    deltaIntHex: `0x${deltaInt.toString(16)}`,
    window1e122IntHex: `0x${spectrum.window1e122Int.toString(16)}`,
    isPositiveDs,
    strictlyIn0To1e122Window: strictlyInWindow,
    lambdaStarPlanck4,
    log10LambdaStar,
    maxNStar: maxN,
    l1NormNStar: l1Norm,
    singleFlipExitsCount,
  }
}

export function solveWarped3434FluxWitness(spectrum: WarpedFluxSpectrum): ExactWitnessEvaluation {
  const targetOffset = (spectrum.window1e122Int * 2846n) / 10000n
  let rem = spectrum.two513 + targetOffset
  const nStar = new Array<number>(J_ACTIVE_BP).fill(0)
  for (let i = 0; i < J_ACTIVE_BP; i++) {
    const wi = spectrum.wList[i]!
    const ni = isqrtBigInt(rem / wi)
    nStar[i] = Number(ni)
    rem -= wi * ni * ni
  }
  let exactSum = 0n
  for (let i = 0; i < J_ACTIVE_BP; i++) {
    const ni = BigInt(nStar[i]!)
    exactSum += spectrum.wList[i]! * ni * ni
  }
  while (exactSum <= spectrum.two513) {
    const last = J_ACTIVE_BP - 1
    const oldN = BigInt(nStar[last]!)
    nStar[last] = Number(oldN + 1n)
    exactSum += spectrum.wList[last]! * (2n * oldN + 1n)
  }
  return evaluateExactIntegerFluxWitness(spectrum, nStar)
}

// ============================================================================
// PART 2: 2T = SL(2, 3) MODULAR YUKAWA RIGIDITY & PELL k*_tot = 19 LOCK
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
  return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d }
}
export function cExp(a: Complex): Complex {
  const r = Math.exp(a.re)
  return { re: r * Math.cos(a.im), im: r * Math.sin(a.im) }
}
export function cPowi(a: Complex, n: number): Complex {
  if (n === 0) return C_ONE
  let base = n < 0 ? cDiv(C_ONE, a) : a
  let e = Math.abs(n)
  let acc = C_ONE
  while (e > 0) {
    if ((e & 1) === 1) acc = cMul(acc, base)
    base = cMul(base, base)
    e >>= 1
  }
  return acc
}

function mat3Zero(): Mat3 {
  return [
    [C_ZERO, C_ZERO, C_ZERO],
    [C_ZERO, C_ZERO, C_ZERO],
    [C_ZERO, C_ZERO, C_ZERO],
  ]
}
function mat3Mul(a: Mat3, b: Mat3): Mat3 {
  const out = mat3Zero()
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
function mat3Dagger(a: Mat3): Mat3 {
  const out = mat3Zero()
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      out[i]![j] = cConj(a[j]![i]!)
    }
  }
  return out
}
function mat3Sub(a: Mat3, b: Mat3): Mat3 {
  const out = mat3Zero()
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      out[i]![j] = cSub(a[i]![j]!, b[i]![j]!)
    }
  }
  return out
}
function mat3Det(a: Mat3): Complex {
  const t0 = cMul(a[0][0], cSub(cMul(a[1][1], a[2][2]), cMul(a[1][2], a[2][1])))
  const t1 = cMul(a[0][1], cSub(cMul(a[1][0], a[2][2]), cMul(a[1][2], a[2][0])))
  const t2 = cMul(a[0][2], cSub(cMul(a[1][0], a[2][1]), cMul(a[1][1], a[2][0])))
  return cAdd(cSub(t0, t1), t2)
}
function mat2Vec(a: Mat2, v: readonly [Complex, Complex]): [Complex, Complex] {
  return [
    cAdd(cMul(a[0][0], v[0]), cMul(a[0][1], v[1])),
    cAdd(cMul(a[1][0], v[0]), cMul(a[1][1], v[1])),
  ]
}
function mat3Vec(a: Mat3, v: readonly [Complex, Complex, Complex]): [Complex, Complex, Complex] {
  return [
    cAdd(cAdd(cMul(a[0][0], v[0]), cMul(a[0][1], v[1])), cMul(a[0][2], v[2])),
    cAdd(cAdd(cMul(a[1][0], v[0]), cMul(a[1][1], v[1])), cMul(a[1][2], v[2])),
    cAdd(cAdd(cMul(a[2][0], v[0]), cMul(a[2][1], v[1])), cMul(a[2][2], v[2])),
  ]
}
function vec2RelErr(a: readonly [Complex, Complex], b: readonly [Complex, Complex]): number {
  const d = Math.sqrt(cNormSq(cSub(a[0], b[0])) + cNormSq(cSub(a[1], b[1])))
  const na = Math.sqrt(cNormSq(a[0]) + cNormSq(a[1]))
  const nb = Math.sqrt(cNormSq(b[0]) + cNormSq(b[1]))
  return d / Math.max(na, nb, 1e-30)
}
function vec3RelErr(
  a: readonly [Complex, Complex, Complex],
  b: readonly [Complex, Complex, Complex],
): number {
  const d = Math.sqrt(
    cNormSq(cSub(a[0], b[0])) + cNormSq(cSub(a[1], b[1])) + cNormSq(cSub(a[2], b[2])),
  )
  const na = Math.sqrt(cNormSq(a[0]) + cNormSq(a[1]) + cNormSq(a[2]))
  const nb = Math.sqrt(cNormSq(b[0]) + cNormSq(b[1]) + cNormSq(b[2]))
  return d / Math.max(na, nb, 1e-30)
}

export function dedekindEta(tau: Complex): Complex {
  const q24 = cExp(cNew((-Math.PI * tau.im) / 12, (Math.PI * tau.re) / 12))
  const q = cExp(cNew(-TWO_PI * tau.im, TWO_PI * tau.re))
  let prod = C_ONE
  let qn = q
  for (let n = 1; n <= 50; n++) {
    prod = cMul(prod, cSub(C_ONE, qn))
    qn = cMul(qn, q)
  }
  return cMul(q24, prod)
}

export interface Forms2TExt {
  readonly y1_2: [Complex, Complex]
  readonly y2_3: [Complex, Complex, Complex]
  readonly y3_2: [Complex, Complex]
  readonly y4_3: [Complex, Complex, Complex]
  readonly y4_1: Complex
  readonly y4_1p: Complex
  readonly y5_2: [Complex, Complex]
  readonly y5_2p: [Complex, Complex]
  readonly y6_1: Complex
  readonly y6_3_1: [Complex, Complex, Complex]
  readonly y6_3_2: [Complex, Complex, Complex]
  readonly y7_2_1: [Complex, Complex]
  readonly y7_2_2: [Complex, Complex]
  readonly y7_2p: [Complex, Complex]
  readonly y7_2pp: [Complex, Complex]
  readonly y8_1: Complex
  readonly y8_1p: Complex
  readonly y8_1pp: Complex
  readonly y8_3_1: [Complex, Complex, Complex]
  readonly y8_3_2: [Complex, Complex, Complex]
}

export function eval2TFormsExt(tau: Complex, corruptWeight8Shift = false): Forms2TExt {
  const etaT = dedekindEta(tau)
  const eta3T = dedekindEta(cScale(tau, 3))
  const etaT3 = dedekindEta(cScale(tau, 1 / 3))

  const e1 = cDiv(cPowi(eta3T, 3), etaT)
  const e2 = cDiv(cPowi(etaT3, 3), etaT)
  const a = cAdd(e2, cScale(e1, 3))

  const y1 = cScale(e1, -3 * SQRT2)
  const y2 = a
  const y1_2: [Complex, Complex] = [y1, y2]

  const z1 = cMul(y2, y2)
  const z2 = cScale(cMul(y1, y2), SQRT2)
  const z3 = cNeg(cMul(y1, y1))
  const y2_3: [Complex, Complex, Complex] = [z1, z2, z3]

  const y3_2: [Complex, Complex] = [
    cScale(cMul(cMul(y1, y2), y2), 3),
    cSub(cScale(cPowi(y1, 3), -SQRT2), cPowi(y2, 3)),
  ]
  const y3_2pp: [Complex, Complex] = [
    cSub(cScale(cPowi(y2, 3), SQRT2), cPowi(y1, 3)),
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

  const y6_3_1: [Complex, Complex, Complex] = [cMul(y4_1, z1), cMul(y4_1, z2), cMul(y4_1, z3)]
  const y6_3_2: [Complex, Complex, Complex] = [cMul(y4_1p, z3), cMul(y4_1p, z1), cMul(y4_1p, z2)]
  const y6_1 = cSub(
    cAdd(cAdd(cPowi(z1, 3), cPowi(z2, 3)), cPowi(z3, 3)),
    cScale(cMul(cMul(z1, z2), z3), 3),
  )

  const y7_2_1: [Complex, Complex] = [cMul(y4_1, y3_2[0]), cMul(y4_1, y3_2[1])]
  const y7_2_2: [Complex, Complex] = [cMul(y6_1, y1), cMul(y6_1, y2)]
  const y7_2p: [Complex, Complex] = [cMul(y4_1p, y3_2[0]), cMul(y4_1p, y3_2[1])]
  const y7_2pp: [Complex, Complex] = [cMul(y4_1, y3_2pp[0]), cMul(y4_1, y3_2pp[1])]

  const y8_1 = cMul(y4_1, y4_1)
  const y8_1p = cMul(y4_1, y4_1p)
  const y8_1pp = cMul(y4_1p, y4_1p)
  const y8_3_1: [Complex, Complex, Complex] = [
    cMul(y4_1, y4_3[0]),
    cMul(y4_1, y4_3[1]),
    cMul(y4_1, y4_3[2]),
  ]
  const y8_3_2: [Complex, Complex, Complex] = corruptWeight8Shift
    ? [cMul(y4_1p, y4_3[0]), cMul(y4_1p, y4_3[1]), cMul(y4_1p, y4_3[2])]
    : [cMul(y4_1p, y4_3[2]), cMul(y4_1p, y4_3[0]), cMul(y4_1p, y4_3[1])]

  return {
    y1_2,
    y2_3,
    y3_2,
    y4_3,
    y4_1,
    y4_1p,
    y5_2,
    y5_2p,
    y6_1,
    y6_3_1,
    y6_3_2,
    y7_2_1,
    y7_2_2,
    y7_2p,
    y7_2pp,
    y8_1,
    y8_1p,
    y8_1pp,
    y8_3_1,
    y8_3_2,
  }
}

function rho2S(): Mat2 {
  const c = cNew(0, 1 / SQRT3)
  return [
    [c, cScale(c, SQRT2)],
    [cScale(c, SQRT2), cNeg(c)],
  ]
}
function rho2T(repIdx: number): Mat2 {
  const w = cNew(-0.5, 0.5 * SQRT3)
  const ph = repIdx % 3 === 0 ? C_ONE : repIdx % 3 === 1 ? w : cConj(w)
  return [
    [cMul(ph, w), C_ZERO],
    [C_ZERO, ph],
  ]
}
function rho3S(): Mat3 {
  const t = 1 / 3
  return [
    [cNew(-t, 0), cNew(2 * t, 0), cNew(2 * t, 0)],
    [cNew(2 * t, 0), cNew(-t, 0), cNew(2 * t, 0)],
    [cNew(2 * t, 0), cNew(2 * t, 0), cNew(-t, 0)],
  ]
}
function rho3T(): Mat3 {
  const w = cNew(-0.5, 0.5 * SQRT3)
  return [
    [C_ONE, C_ZERO, C_ZERO],
    [C_ZERO, w, C_ZERO],
    [C_ZERO, C_ZERO, cConj(w)],
  ]
}

export function audit2TWeight7Weight8Covariance(
  tau: Complex,
  corruptWeight8Shift = false,
): number {
  const f0 = eval2TFormsExt(tau, corruptWeight8Shift)
  const fs = eval2TFormsExt(cDiv(cNeg(C_ONE), tau), corruptWeight8Shift)
  const ft = eval2TFormsExt(cAdd(tau, C_ONE), corruptWeight8Shift)
  const r2s = rho2S()
  const r2t0 = rho2T(0)
  const r2t1 = rho2T(1)
  const r2t2 = rho2T(2)
  const r3s = rho3S()
  const r3t = rho3T()
  const w = cNew(-0.5, 0.5 * SQRT3)
  const t7 = cPowi(tau, 7)
  const t8 = cPowi(tau, 8)
  const sc2 = (v: readonly [Complex, Complex], c: Complex): [Complex, Complex] => [
    cMul(v[0], c),
    cMul(v[1], c),
  ]
  const sc3 = (
    v: readonly [Complex, Complex, Complex],
    c: Complex,
  ): [Complex, Complex, Complex] => [cMul(v[0], c), cMul(v[1], c), cMul(v[2], c)]

  const errs = [
    vec2RelErr(fs.y7_2_1, sc2(mat2Vec(r2s, f0.y7_2_1), t7)),
    vec2RelErr(ft.y7_2_1, mat2Vec(r2t0, f0.y7_2_1)),
    vec2RelErr(fs.y7_2_2, sc2(mat2Vec(r2s, f0.y7_2_2), t7)),
    vec2RelErr(ft.y7_2_2, mat2Vec(r2t0, f0.y7_2_2)),
    vec2RelErr(fs.y7_2p, sc2(mat2Vec(r2s, f0.y7_2p), t7)),
    vec2RelErr(ft.y7_2p, mat2Vec(r2t1, f0.y7_2p)),
    vec2RelErr(fs.y7_2pp, sc2(mat2Vec(r2s, f0.y7_2pp), t7)),
    vec2RelErr(ft.y7_2pp, mat2Vec(r2t2, f0.y7_2pp)),
    cAbs(cSub(fs.y8_1, cMul(f0.y8_1, t8))) / Math.max(cAbs(cMul(f0.y8_1, t8)), 1e-30),
    cAbs(cSub(ft.y8_1, f0.y8_1)) / Math.max(cAbs(f0.y8_1), 1e-30),
    cAbs(cSub(fs.y8_1p, cMul(f0.y8_1p, t8))) / Math.max(cAbs(cMul(f0.y8_1p, t8)), 1e-30),
    cAbs(cSub(ft.y8_1p, cMul(f0.y8_1p, w))) / Math.max(cAbs(f0.y8_1p), 1e-30),
    cAbs(cSub(fs.y8_1pp, cMul(f0.y8_1pp, t8))) / Math.max(cAbs(cMul(f0.y8_1pp, t8)), 1e-30),
    cAbs(cSub(ft.y8_1pp, cMul(f0.y8_1pp, cConj(w)))) / Math.max(cAbs(f0.y8_1pp), 1e-30),
    vec3RelErr(fs.y8_3_1, sc3(mat3Vec(r3s, f0.y8_3_1), t8)),
    vec3RelErr(ft.y8_3_1, mat3Vec(r3t, f0.y8_3_1)),
    vec3RelErr(fs.y8_3_2, sc3(mat3Vec(r3s, f0.y8_3_2), t8)),
    vec3RelErr(ft.y8_3_2, mat3Vec(r3t, f0.y8_3_2)),
  ]
  return Math.max(...errs)
}

function sym2x2(y3: readonly [Complex, Complex, Complex], shift: number): Mat2 {
  const s2Inv = 1 / SQRT2
  const a = shift % 3 === 0 ? y3[0] : shift % 3 === 1 ? y3[2] : y3[1]
  const b = shift % 3 === 0 ? y3[1] : shift % 3 === 1 ? y3[0] : y3[2]
  const c = shift % 3 === 0 ? y3[2] : shift % 3 === 1 ? y3[1] : y3[0]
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
function addMat2Scaled(acc: Mat2, m: Mat2, s: number): void {
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      acc[i]![j] = cAdd(acc[i]![j]!, cScale(m[i]![j]!, s))
    }
  }
}
function addColD(col: [Complex, Complex], y: readonly [Complex, Complex], s: number): void {
  col[0] = cAdd(col[0], cScale(y[1], s))
  col[1] = cAdd(col[1], cScale(y[0], -s))
}

function hermitianEigen3x3(h: Mat3): { evals: [number, number, number]; u: Mat3 } {
  const scale = Math.max(
    Math.abs(h[0][0].re),
    Math.abs(h[1][1].re),
    Math.abs(h[2][2].re),
    1e-30,
  )
  const invScale = 1 / scale
  const a: Mat3 = [
    [cScale(h[0][0], invScale), cScale(h[0][1], invScale), cScale(h[0][2], invScale)],
    [cScale(h[1][0], invScale), cScale(h[1][1], invScale), cScale(h[1][2], invScale)],
    [cScale(h[2][0], invScale), cScale(h[2][1], invScale), cScale(h[2][2], invScale)],
  ]
  const u: Mat3 = [
    [C_ONE, C_ZERO, C_ZERO],
    [C_ZERO, C_ONE, C_ZERO],
    [C_ZERO, C_ZERO, C_ONE],
  ]
  const pairs: ReadonlyArray<readonly [number, number]> = [
    [0, 1],
    [0, 2],
    [1, 2],
  ]
  for (let iter = 0; iter < 60; iter++) {
    let bestMag = 0
    let bp = 0
    let bq = 1
    for (const [p, q] of pairs) {
      const m = cAbs(a[p]![q]!)
      if (m > bestMag) {
        bestMag = m
        bp = p
        bq = q
      }
    }
    if (bestMag < 1e-15) break
    const apq = a[bp]![bq]!
    const phase = cScale(apq, 1 / bestMag)
    const diff = a[bq]![bq]!.re - a[bp]![bp]!.re
    const tau = diff / (2 * bestMag)
    const t =
      tau >= 0
        ? 1 / (tau + Math.sqrt(1 + tau * tau))
        : -1 / (-tau + Math.sqrt(1 + tau * tau))
    const c = 1 / Math.sqrt(1 + t * t)
    const s = t * c
    const sp = cScale(phase, s)
    const spc = cScale(cConj(phase), s)

    const b: Mat3 = [
      [a[0][0], a[0][1], a[0][2]],
      [a[1][0], a[1][1], a[1][2]],
      [a[2][0], a[2][1], a[2][2]],
    ]
    for (let r = 0; r < 3; r++) {
      const arp = a[r]![bp]!
      const arq = a[r]![bq]!
      b[r]![bp] = cSub(cScale(arp, c), cMul(arq, spc))
      b[r]![bq] = cAdd(cMul(arp, sp), cScale(arq, c))
    }
    for (let r = 0; r < 3; r++) {
      for (let col = 0; col < 3; col++) {
        a[r]![col] = b[r]![col]!
      }
    }
    for (let col = 0; col < 3; col++) {
      const bpc = b[bp]![col]!
      const bqc = b[bq]![col]!
      a[bp]![col] = cSub(cScale(bpc, c), cMul(bqc, sp))
      a[bq]![col] = cAdd(cMul(bpc, spc), cScale(bqc, c))
    }
    a[bp]![bq] = C_ZERO
    a[bq]![bp] = C_ZERO
    for (let r = 0; r < 3; r++) {
      const urp = u[r]![bp]!
      const urq = u[r]![bq]!
      u[r]![bp] = cSub(cScale(urp, c), cMul(urq, spc))
      u[r]![bq] = cAdd(cMul(urp, sp), cScale(urq, c))
    }
  }
  const idx = [0, 1, 2].sort((i, j) => a[i]![i]!.re - a[j]![j]!.re)
  const evals: [number, number, number] = [
    a[idx[0]!]![idx[0]!]!.re * scale,
    a[idx[1]!]![idx[1]!]!.re * scale,
    a[idx[2]!]![idx[2]!]!.re * scale,
  ]
  const uSorted = mat3Zero()
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      uSorted[r]![c] = u[r]![idx[c]!]!
    }
  }
  return { evals, u: uSorted }
}

export function weightSectorNParams(k: number, isUp: boolean): number {
  if (isUp) {
    if (k === 2) return 1
    if (k === 4) return 2
    if (k === 6) return 3
    if (k === 8) return 4
  } else {
    if (k === 2) return 2
    if (k === 4) return 3
    if (k === 6) return 4
    if (k === 8) return 5
  }
  throw new Error(`Unsupported modular weight k=${k}`)
}

export function buildQuarkSectorAtWeight(
  f: Forms2TExt,
  k: number,
  isUp: boolean,
  params: readonly number[],
  corruptKu8Illegal1pp = false,
): Mat3 {
  const shift = isUp ? 1 : 2
  const b22: Mat2 = [
    [C_ZERO, C_ZERO],
    [C_ZERO, C_ZERO],
  ]
  const col: [Complex, Complex] = [C_ZERO, C_ZERO]
  if (isUp) {
    if (k === 2) addMat2Scaled(b22, sym2x2(f.y2_3, shift), params[0]!)
    else if (k === 4) {
      addMat2Scaled(b22, sym2x2(f.y4_3, shift), params[0]!)
      addMat2Scaled(b22, anti2x2(f.y4_1p), params[1]!)
    } else if (k === 6) {
      addMat2Scaled(b22, sym2x2(f.y6_3_1, shift), params[0]!)
      addMat2Scaled(b22, sym2x2(f.y6_3_2, shift), params[1]!)
      addColD(col, f.y5_2p, params[2]!)
    } else if (k === 8) {
      addMat2Scaled(b22, sym2x2(f.y8_3_1, shift), params[0]!)
      addMat2Scaled(b22, sym2x2(f.y8_3_2, shift), params[1]!)
      addMat2Scaled(b22, anti2x2(corruptKu8Illegal1pp ? f.y8_1pp : f.y8_1p), params[2]!)
      addColD(col, f.y7_2p, params[3]!)
    }
  } else {
    if (k === 2) {
      addMat2Scaled(b22, sym2x2(f.y2_3, shift), params[0]!)
      addColD(col, f.y1_2, params[1]!)
    } else if (k === 4) {
      addMat2Scaled(b22, sym2x2(f.y4_3, shift), params[0]!)
      addMat2Scaled(b22, anti2x2(f.y4_1), params[1]!)
      addColD(col, f.y3_2, params[2]!)
    } else if (k === 6) {
      addMat2Scaled(b22, sym2x2(f.y6_3_1, shift), params[0]!)
      addMat2Scaled(b22, sym2x2(f.y6_3_2, shift), params[1]!)
      addMat2Scaled(b22, anti2x2(f.y6_1), params[2]!)
      addColD(col, f.y5_2, params[3]!)
    } else if (k === 8) {
      addMat2Scaled(b22, sym2x2(f.y8_3_1, shift), params[0]!)
      addMat2Scaled(b22, sym2x2(f.y8_3_2, shift), params[1]!)
      addMat2Scaled(b22, anti2x2(f.y8_1), params[2]!)
      addColD(col, f.y7_2_1, params[3]!)
      addColD(col, f.y7_2_2, params[4]!)
    }
  }
  return [
    [b22[0][0], b22[0][1], col[0]],
    [b22[1][0], b22[1][1], col[1]],
    [C_ZERO, C_ZERO, C_ONE],
  ]
}

function mat3RelErr(a: Mat3, b: Mat3): number {
  let d2 = 0
  let na2 = 0
  let nb2 = 0
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      d2 += cNormSq(cSub(a[r]![c]!, b[r]![c]!))
      na2 += cNormSq(a[r]![c]!)
      nb2 += cNormSq(b[r]![c]!)
    }
  }
  return Math.sqrt(d2) / Math.max(Math.sqrt(na2), Math.sqrt(nb2), 1e-30)
}

function mat2Conj(m: Mat2): Mat2 {
  return [
    [cConj(m[0][0]), cConj(m[0][1])],
    [cConj(m[1][0]), cConj(m[1][1])],
  ]
}

function block3FromMat2(m: Mat2, scale: Complex): Mat3 {
  return [
    [cMul(m[0][0], scale), cMul(m[0][1], scale), C_ZERO],
    [cMul(m[1][0], scale), cMul(m[1][1], scale), C_ZERO],
    [C_ZERO, C_ZERO, C_ONE],
  ]
}

export function auditQuarkSectorMatrixStCovariance(
  tau: Complex,
  corruptKu8Illegal1pp = false,
): number {
  const f0 = eval2TFormsExt(tau)
  const fs = eval2TFormsExt(cDiv(cNeg(C_ONE), tau))
  const ft = eval2TFormsExt(cAdd(tau, C_ONE))
  const r2sConj = mat2Conj(rho2S())
  const r2t0Conj = mat2Conj(rho2T(0))
  const r2t1Conj = mat2Conj(rho2T(1))
  const r2t2Conj = mat2Conj(rho2T(2))
  const sampleParams = [0.73, -1.19, 0.41, -0.67, 1.37]
  let maxErr = 0

  for (const isUp of [true, false]) {
    const rRcT = isUp ? r2t1Conj : r2t2Conj
    for (const k of [2, 4, 6, 8]) {
      const np = weightSectorNParams(k, isUp)
      const p = sampleParams.slice(0, np)
      const m0 = buildQuarkSectorAtWeight(f0, k, isUp, p, corruptKu8Illegal1pp)
      const ms = buildQuarkSectorAtWeight(fs, k, isUp, p, corruptKu8Illegal1pp)
      const mt = buildQuarkSectorAtWeight(ft, k, isUp, p, corruptKu8Illegal1pp)

      const dlT = block3FromMat2(rRcT, C_ONE)
      const drT = block3FromMat2(r2t0Conj, C_ONE)
      const mtPred = mat3Mul(mat3Mul(dlT, m0), drT)
      maxErr = Math.max(maxErr, mat3RelErr(mt, mtPred))

      const dlS = block3FromMat2(r2sConj, cPowi(tau, k - 1))
      const drS = block3FromMat2(r2sConj, tau)
      const msPred = mat3Mul(mat3Mul(dlS, m0), drS)
      maxErr = Math.max(maxErr, mat3RelErr(ms, msPred))
    }
  }
  return maxErr
}

export function auditQuarkPairSl2zInvariance(
  tau: Complex,
  kU: number,
  kD: number,
  params: readonly number[],
  corruptKu8Illegal1pp = false,
): {
  readonly maxDchi2: number
  readonly maxRelDchi2: number
  readonly maxDjcp: number
  readonly maxDobs: number
} {
  const f0 = eval2TFormsExt(tau)
  const tauT = cAdd(tau, C_ONE)
  const tauS = cDiv(cNeg(C_ONE), tau)
  const ft = eval2TFormsExt(tauT)
  const fs = eval2TFormsExt(tauS)
  const e0 = evalQuarkPair(f0, tau, kU, kD, params, corruptKu8Illegal1pp)
  const et = evalQuarkPair(ft, tauT, kU, kD, params, corruptKu8Illegal1pp)
  const es = evalQuarkPair(fs, tauS, kU, kD, params, corruptKu8Illegal1pp)
  const maxDchi2 = Math.max(Math.abs(et.chi2 - e0.chi2), Math.abs(es.chi2 - e0.chi2))
  const maxRelDchi2 = maxDchi2 / Math.max(Math.abs(e0.chi2), 1)
  const maxDjcp = Math.max(Math.abs(et.jcp - e0.jcp), Math.abs(es.jcp - e0.jcp))
  const obsErr = (e: QuarkEvalResult): number =>
    Math.max(
      Math.abs(e.muMt - e0.muMt),
      Math.abs(e.mcMt - e0.mcMt),
      Math.abs(e.mdMb - e0.mdMb),
      Math.abs(e.msMb - e0.msMb),
      Math.abs(e.vUs - e0.vUs),
      Math.abs(e.vCb - e0.vCb),
      Math.abs(e.vUb - e0.vUb),
      Math.abs(e.jcp - e0.jcp),
    )
  const maxDobs = Math.max(obsErr(et), obsErr(es))
  return { maxDchi2, maxRelDchi2, maxDjcp, maxDobs }
}

function applyKahler2T(mHol: Mat3, tau: Complex, kRcD: number, kQD: number): Mat3 {
  const twoY = 2 * tau.im
  const sr = [Math.pow(twoY, 0.5 * kRcD), Math.pow(twoY, 0.5 * kRcD), 1]
  const sc = [Math.pow(twoY, 0.5 * kQD), Math.pow(twoY, 0.5 * kQD), 1]
  const out = mat3Zero()
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      out[r]![c] = cScale(mHol[r]![c]!, sr[r]! * sc[c]!)
    }
  }
  return out
}

export interface QuarkEvalResult {
  readonly muMt: number
  readonly mcMt: number
  readonly mdMb: number
  readonly msMb: number
  readonly vUs: number
  readonly vCb: number
  readonly vUb: number
  readonly jcp: number
  readonly chi2: number
  readonly commDetAbs: number
}

export function evalQuarkPair(
  f: Forms2TExt,
  tau: Complex,
  kU: number,
  kD: number,
  params: readonly number[],
  corruptKu8Illegal1pp = false,
): QuarkEvalResult {
  const nu = weightSectorNParams(kU, true)
  const muHol = buildQuarkSectorAtWeight(f, kU, true, params.slice(0, nu), corruptKu8Illegal1pp)
  const mdHol = buildQuarkSectorAtWeight(f, kD, false, params.slice(nu), corruptKu8Illegal1pp)
  const mu = applyKahler2T(muHol, tau, kU - 1, 1)
  const md = applyKahler2T(mdHol, tau, kD - 1, 1)
  const hu = mat3Mul(mat3Dagger(mu), mu)
  const hd = mat3Mul(mat3Dagger(md), md)
  const comm = mat3Sub(mat3Mul(hu, hd), mat3Mul(hd, hu))
  const commDetAbs = cAbs(mat3Det(comm))
  const { evals: eu, u: uu } = hermitianEigen3x3(hu)
  const { evals: ed, u: ud } = hermitianEigen3x3(hd)
  const muMt = Math.sqrt(Math.max(eu[0], 0)) / Math.sqrt(Math.max(eu[2], 1e-30))
  const mcMt = Math.sqrt(Math.max(eu[1], 0)) / Math.sqrt(Math.max(eu[2], 1e-30))
  const mdMb = Math.sqrt(Math.max(ed[0], 0)) / Math.sqrt(Math.max(ed[2], 1e-30))
  const msMb = Math.sqrt(Math.max(ed[1], 0)) / Math.sqrt(Math.max(ed[2], 1e-30))
  const v = mat3Mul(mat3Dagger(uu), ud)
  const vUs = cAbs(v[0][1])
  const vCb = cAbs(v[1][2])
  const vUb = cAbs(v[0][2])
  const jcp = Math.abs(cMul(cMul(cMul(v[0][0], v[1][1]), cConj(v[0][1])), cConj(v[1][0])).im)
  const chi2 =
    Math.pow((muMt - TARGET_MU_MT) / SIGMA_MU_MT, 2) +
    Math.pow((mcMt - TARGET_MC_MT) / SIGMA_MC_MT, 2) +
    Math.pow((mdMb - TARGET_MD_MB) / SIGMA_MD_MB, 2) +
    Math.pow((msMb - TARGET_MS_MB) / SIGMA_MS_MB, 2) +
    Math.pow((vUs - TARGET_VUS) / SIGMA_VUS, 2) +
    Math.pow((vCb - TARGET_VCB) / SIGMA_VCB, 2) +
    Math.pow((vUb - TARGET_VUB) / SIGMA_VUB, 2) +
    Math.pow((jcp - TARGET_JCP_QUARK) / SIGMA_JCP_QUARK, 2)
  return { muMt, mcMt, mdMb, msMb, vUs, vCb, vUb, jcp, chi2, commDetAbs }
}

export interface WarpShellRow {
  readonly k: number
  readonly pellA: string
  readonly pellB: string
  readonly lambdaIrGev: number
  readonly mKkGluonGev: number
  readonly sTree: number
  readonly deltaBgTopLoop: number
  readonly passEwptSt: boolean
  readonly passLhcKkGluon: boolean
  readonly passNaturalness15TevBg500: boolean
  readonly passAllThreeBounds: boolean
}

export function evaluateWarpShells16To22(): {
  readonly shells: readonly WarpShellRow[]
  readonly viableShells: readonly number[]
  readonly unreducedMPlViableShells: readonly number[]
  readonly unreducedMPlK19LambdaIrGev: number
  readonly unreducedMPlK20LambdaIrGev: number
  readonly k18OverK19NaturalnessRatio: number
} {
  const yTop = (SQRT2 * M_TOP_GEV) / V_EW_GEV
  const bgPrefactor = (3 * yTop * yTop) / (4 * Math.PI * Math.PI * M_HIGGS_GEV * M_HIGGS_GEV)
  const unreducedMPlGev = Math.sqrt(8 * Math.PI) * M_PL_RED_GEV
  const pell = pellPairsBigInt(22)
  const shells: WarpShellRow[] = []
  const viableShells: number[] = []
  const unreducedMPlViableShells: number[] = []
  let bg18 = 0
  let bg19 = 0
  let unred19 = 0
  let unred20 = 0

  for (let k = 16; k <= 22; k++) {
    const [a, b] = pell[k]!
    const lamRK = Number(a) + Number(b) * SQRT2
    const lambdaIrGev = M_PL_RED_GEV / lamRK
    const mKkGluonGev = KK_GLUON_FACTOR * lambdaIrGev
    const sTree = (6 * Math.PI * V_EW_GEV * V_EW_GEV) / (lambdaIrGev * lambdaIrGev)
    const deltaBgTopLoop = bgPrefactor * lambdaIrGev * lambdaIrGev
    const passEwptSt = lambdaIrGev >= EWPT_LAMBDA_MIN_GEV
    const passLhcKkGluon = lambdaIrGev >= LHC_LAMBDA_MIN_GEV && mKkGluonGev >= LHC_MKK_MIN_GEV
    const passNaturalness15TevBg500 = lambdaIrGev <= NAT_LAMBDA_MAX_GEV && deltaBgTopLoop <= 500
    const passAllThreeBounds = passEwptSt && passLhcKkGluon && passNaturalness15TevBg500
    if (passAllThreeBounds) viableShells.push(k)
    const lamIrUnred = unreducedMPlGev / lamRK
    const mKkUnred = KK_GLUON_FACTOR * lamIrUnred
    const bgUnred = bgPrefactor * lamIrUnred * lamIrUnred
    if (
      lamIrUnred >= EWPT_LAMBDA_MIN_GEV &&
      lamIrUnred >= LHC_LAMBDA_MIN_GEV &&
      mKkUnred >= LHC_MKK_MIN_GEV &&
      lamIrUnred <= NAT_LAMBDA_MAX_GEV &&
      bgUnred <= 500
    ) {
      unreducedMPlViableShells.push(k)
    }
    if (k === 18) bg18 = deltaBgTopLoop
    if (k === 19) {
      bg19 = deltaBgTopLoop
      unred19 = lamIrUnred
    }
    if (k === 20) unred20 = lamIrUnred
    shells.push({
      k,
      pellA: a.toString(),
      pellB: b.toString(),
      lambdaIrGev,
      mKkGluonGev,
      sTree,
      deltaBgTopLoop,
      passEwptSt,
      passLhcKkGluon,
      passNaturalness15TevBg500,
      passAllThreeBounds,
    })
  }
  return {
    shells,
    viableShells,
    unreducedMPlViableShells,
    unreducedMPlK19LambdaIrGev: unred19,
    unreducedMPlK20LambdaIrGev: unred20,
    k18OverK19NaturalnessRatio: bg18 / bg19,
  }
}

function chiMinGivenR(r: number, eps: number, v0: number, vIr: number, gammaCs: number): number {
  const eta0 = Math.log(LAMBDA_R)
  const nu = 2 + eps
  const x = eta0 * r
  const c1 = (4 + 2 * eps) / (1 - Math.exp(-2 * nu * x))
  return (c1 * v0 * Math.exp(-eps * x) + gammaCs * vIr) / (c1 - eps + gammaCs)
}

function evalCoupledVeff(
  r: number,
  chi: number,
  eps: number,
  v0: number,
  vIr: number,
  gammaCs: number,
): number {
  const eta0 = Math.log(LAMBDA_R)
  const nu = 2 + eps
  const x = eta0 * r
  const rho = Math.exp(-eps * x)
  const denom = 1 - Math.exp(-2 * nu * x)
  const d = chi - v0 * rho
  const vGw = 0.5 * (((4 + 2 * eps) / denom) * d * d - eps * chi * chi)
  const vCs = 0.5 * gammaCs * (chi - vIr) * (chi - vIr)
  const oneMinusEx = 1 - Math.exp(-x)
  const vCas = C_CAS_BENCHMARK / Math.pow(oneMinusEx, 4)
  return Math.exp(-4 * eta0 * r) * (vGw + vCs + vCas)
}

export function solveCoupledRStar(
  nUv: number,
  nIr: number,
  mBulkNum: number,
): { readonly rStar: number; readonly kStarTot: number } {
  const eps = Math.sqrt(4 + mBulkNum / 24) - 2
  const v0 = nUv / nIr
  const vIr = 1
  let bestR = 19
  let bestV = Number.POSITIVE_INFINITY
  for (let i = 400; i <= 2800; i++) {
    const r = i * 0.01
    const v = evalCoupledVeff(
      r,
      chiMinGivenR(r, eps, v0, vIr, GAMMA_CS_BENCHMARK),
      eps,
      v0,
      vIr,
      GAMMA_CS_BENCHMARK,
    )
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
    const vc = evalCoupledVeff(
      c,
      chiMinGivenR(c, eps, v0, vIr, GAMMA_CS_BENCHMARK),
      eps,
      v0,
      vIr,
      GAMMA_CS_BENCHMARK,
    )
    const vd = evalCoupledVeff(
      d,
      chiMinGivenR(d, eps, v0, vIr, GAMMA_CS_BENCHMARK),
      eps,
      v0,
      vIr,
      GAMMA_CS_BENCHMARK,
    )
    if (vc < vd) b = d
    else a = c
  }
  const rStar = 0.5 * (a + b)
  let kBest = 1
  let kvBest = Number.POSITIVE_INFINITY
  for (let k = 1; k <= 30; k++) {
    const v = evalCoupledVeff(
      k,
      chiMinGivenR(k, eps, v0, vIr, GAMMA_CS_BENCHMARK),
      eps,
      v0,
      vIr,
      GAMMA_CS_BENCHMARK,
    )
    if (v < kvBest) {
      kvBest = v
      kBest = k
    }
  }
  return { rStar, kStarTot: kBest }
}

// ============================================================================
// PART 3: LIVE 8-ARCHIVE HUMAN META-ANALYSIS & 3-STAGE O'BRIEN-FLEMING DESIGN
// ============================================================================

export function normalPdf(z: number): number {
  return Math.exp(-0.5 * z * z) / Math.sqrt(TWO_PI)
}

export function normalCdf(z: number): number {
  if (z <= -12) return 0
  if (z >= 12) return 1
  if (z === 0) return 0.5
  const sign = z < 0 ? -1 : 1
  const az = Math.abs(z)
  const GL8_X = [
    -0.9602898564975363,
    -0.7966664774136267,
    -0.525532409916329,
    -0.1834346424956498,
    0.1834346424956498,
    0.525532409916329,
    0.7966664774136267,
    0.9602898564975363,
  ]
  const GL8_W = [
    0.1012285362903763,
    0.2223810344533745,
    0.3137066458778873,
    0.362683783378362,
    0.362683783378362,
    0.3137066458778873,
    0.2223810344533745,
    0.1012285362903763,
  ]
  const nPanels = 8
  const h = az / nPanels
  let integral = 0
  for (let p = 0; p < nPanels; p++) {
    const mid = p * h + 0.5 * h
    const half = 0.5 * h
    for (let q = 0; q < 8; q++) {
      integral += half * GL8_W[q]! * normalPdf(mid + half * GL8_X[q]!)
    }
  }
  return Math.min(1, Math.max(0, 0.5 + sign * integral))
}

export function normalInvCdf(p: number): number {
  if (!(p > 0 && p < 1)) {
    throw new Error(`normalInvCdf requires p in (0, 1), got ${p}`)
  }
  let lo = -10
  let hi = 10
  for (let iter = 0; iter < 90; iter++) {
    const mid = 0.5 * (lo + hi)
    if (normalCdf(mid) < p) lo = mid
    else hi = mid
  }
  return 0.5 * (lo + hi)
}

export function gaussLegendreNodesWeights(n: number): {
  readonly xs: readonly number[]
  readonly ws: readonly number[]
} {
  const xs = new Array<number>(n).fill(0)
  const ws = new Array<number>(n).fill(0)
  const m = (n + 1) >> 1
  for (let i = 0; i < m; i++) {
    let z = Math.cos((Math.PI * (i + 0.75)) / (n + 0.5))
    let pp = 0
    for (let iter = 0; iter < 40; iter++) {
      let p1 = 1
      let p2 = 0
      for (let j = 1; j <= n; j++) {
        const p3 = p2
        p2 = p1
        p1 = ((2 * j - 1) * z * p2 - (j - 1) * p3) / j
      }
      pp = (n * (z * p1 - p2)) / (z * z - 1)
      const dz = p1 / pp
      z -= dz
      if (Math.abs(dz) < 1e-15) break
    }
    let p1 = 1
    let p2 = 0
    for (let j = 1; j <= n; j++) {
      const p3 = p2
      p2 = p1
      p1 = ((2 * j - 1) * z * p2 - (j - 1) * p3) / j
    }
    pp = (n * (z * p1 - p2)) / (z * z - 1)
    const w = 2 / ((1 - z * z) * pp * pp)
    xs[i] = -z
    xs[n - 1 - i] = z
    ws[i] = w
    ws[n - 1 - i] = w
  }
  return { xs, ws }
}

export interface GroupSeq3StageProbs {
  readonly pEff1: number
  readonly pEff2: number
  readonly pEff3: number
  readonly pFut1: number
  readonly pFut2: number
}

export function eval3StageGroupSeq(
  c: readonly [number, number, number],
  fut: readonly [number, number] | null,
  delta: number,
  nQuad: number,
): GroupSeq3StageProbs {
  const t: readonly [number, number, number] = [1 / 3, 2 / 3, 1]
  const mu: readonly [number, number, number] = [
    delta * Math.sqrt(t[0]),
    delta * Math.sqrt(t[1]),
    delta * Math.sqrt(t[2]),
  ]
  const { xs: gx, ws: gw } = gaussLegendreNodesWeights(nQuad)

  const pEff1 = 1 - normalCdf(c[0] - mu[0]) + normalCdf(-c[0] - mu[0])
  const lo1 = fut ? Math.max(fut[0], -c[0]) : -c[0]
  const hi1 = c[0]
  const pFut1 =
    fut && lo1 > -c[0] ? normalCdf(lo1 - mu[0]) - normalCdf(-c[0] - mu[0]) : 0

  const half1 = 0.5 * (hi1 - lo1)
  const mid1 = 0.5 * (hi1 + lo1)
  const z1Nodes = new Array<number>(nQuad)
  const w1Dens = new Array<number>(nQuad)
  for (let q = 0; q < nQuad; q++) {
    const z1 = mid1 + half1 * gx[q]!
    z1Nodes[q] = z1
    w1Dens[q] = half1 * gw[q]! * normalPdf(z1 - mu[0])
  }

  const rho12 = Math.sqrt(t[0] / t[1])
  const sd12 = Math.sqrt(1 - t[0] / t[1])
  const shift12 = (delta * (t[1] - t[0])) / Math.sqrt(t[1])

  let pEff2 = 0
  let pFut2 = 0
  const lo2 = fut ? Math.max(fut[1], -c[1]) : -c[1]
  const hi2 = c[1]
  for (let q = 0; q < nQuad; q++) {
    const m2 = rho12 * z1Nodes[q]! + shift12
    const pe = 1 - normalCdf((c[1] - m2) / sd12) + normalCdf((-c[1] - m2) / sd12)
    pEff2 += w1Dens[q]! * pe
    if (fut && lo2 > -c[1]) {
      const pf = normalCdf((lo2 - m2) / sd12) - normalCdf((-c[1] - m2) / sd12)
      pFut2 += w1Dens[q]! * pf
    }
  }

  const half2 = 0.5 * (hi2 - lo2)
  const mid2 = 0.5 * (hi2 + lo2)
  const rho23 = Math.sqrt(t[1] / t[2])
  const sd23 = Math.sqrt(1 - t[1] / t[2])
  const shift23 = (delta * (t[2] - t[1])) / Math.sqrt(t[2])

  let pEff3 = 0
  for (let q2 = 0; q2 < nQuad; q2++) {
    const z2 = mid2 + half2 * gx[q2]!
    let f2 = 0
    for (let q1 = 0; q1 < nQuad; q1++) {
      const m2 = rho12 * z1Nodes[q1]! + shift12
      f2 += (w1Dens[q1]! * normalPdf((z2 - m2) / sd12)) / sd12
    }
    const m3 = rho23 * z2 + shift23
    const pe3 = 1 - normalCdf((c[2] - m3) / sd23) + normalCdf((-c[2] - m3) / sd23)
    pEff3 += half2 * gw[q2]! * f2 * pe3
  }
  return { pEff1, pEff2, pEff3, pFut1, pFut2 }
}

export function solveObf3StageConstant(
  alphaTarget: number,
  nQuad: number,
): {
  readonly cObf: number
  readonly zBounds: [number, number, number]
  readonly alphaInc: [number, number, number]
  readonly alphaSum: number
} {
  let lo = 1.5
  let hi = 3.0
  for (let iter = 0; iter < 70; iter++) {
    const mid = 0.5 * (lo + hi)
    const c: [number, number, number] = [mid * SQRT3, mid * Math.sqrt(1.5), mid]
    const p = eval3StageGroupSeq(c, null, 0, nQuad)
    if (p.pEff1 + p.pEff2 + p.pEff3 > alphaTarget) lo = mid
    else hi = mid
  }
  const cObf = 0.5 * (lo + hi)
  const zBounds: [number, number, number] = [cObf * SQRT3, cObf * Math.sqrt(1.5), cObf]
  const p = eval3StageGroupSeq(zBounds, null, 0, nQuad)
  return {
    cObf,
    zBounds,
    alphaInc: [p.pEff1, p.pEff2, p.pEff3],
    alphaSum: p.pEff1 + p.pEff2 + p.pEff3,
  }
}

export function conditionalPowerAtStage(
  zK: number,
  tK: number,
  c3: number,
  delta: number,
): number {
  const remT = 1 - tK
  const meanZ3 = Math.sqrt(tK) * zK + delta * remT
  return 1 - normalCdf((c3 - meanZ3) / Math.sqrt(remT))
}

export function solveFutilityZForCp(
  tK: number,
  c3: number,
  delta: number,
  cpThresh: number,
): number {
  let lo = -5
  let hi = 5
  for (let iter = 0; iter < 70; iter++) {
    const mid = 0.5 * (lo + hi)
    if (conditionalPowerAtStage(mid, tK, c3, delta) < cpThresh) lo = mid
    else hi = mid
  }
  return 0.5 * (lo + hi)
}

export function solveDeltaFor3StagePower(
  zBounds: readonly [number, number, number],
  targetPower: number,
  nQuad = 64,
): number {
  let lo = 2
  let hi = 5
  for (let iter = 0; iter < 70; iter++) {
    const mid = 0.5 * (lo + hi)
    const p = eval3StageGroupSeq(zBounds, null, mid, nQuad)
    if (p.pEff1 + p.pEff2 + p.pEff3 < targetPower) lo = mid
    else hi = mid
  }
  return 0.5 * (lo + hi)
}

export function pciStComponent1d(bProj: readonly number[], rProj: readonly number[], kSt = 1.2): number {
  const nBase = bProj.length
  const nResp = rProj.length
  let maxDist = 0
  for (let i = 0; i < nResp; i++) {
    for (let j = i + 1; j < nResp; j++) {
      const d = Math.abs(rProj[i]! - rProj[j]!)
      if (d > maxDist) maxDist = d
    }
  }
  if (maxDist <= 1e-12) return 0
  const epsMin = maxDist * 0.01
  let bestDnt = 0
  for (let g = 0; g < 100; g++) {
    const eps = epsMin + ((maxDist - epsMin) * g) / 99
    let rTrans = 0
    for (let i = 0; i < nResp; i++) {
      const ri = rProj[i]!
      let prev = Math.abs(ri - rProj[0]!) <= eps ? 1 : 0
      for (let j = 1; j < nResp; j++) {
        const cur = Math.abs(ri - rProj[j]!) <= eps ? 1 : 0
        if (cur !== prev) rTrans++
        prev = cur
      }
    }
    let bTrans = 0
    for (let i = 0; i < nBase; i++) {
      const bi = bProj[i]!
      let prev = Math.abs(bi - bProj[0]!) <= eps ? 1 : 0
      for (let j = 1; j < nBase; j++) {
        const cur = Math.abs(bi - bProj[j]!) <= eps ? 1 : 0
        if (cur !== prev) bTrans++
        prev = cur
      }
    }
    const dnt = rTrans / (nResp * nResp) - kSt * (bTrans / (nBase * nBase))
    if (dnt > bestDnt) bestDnt = dnt
  }
  return nResp * bestDnt
}

export function computeCcepPciSt(
  baseMat: readonly (readonly number[])[],
  respMat: readonly (readonly number[])[],
): number {
  const nCh = baseMat.length
  const nBase = baseMat[0]!.length
  const nResp = respMat[0]!.length
  const a: number[][] = Array.from({ length: nCh }, () => new Array<number>(nCh).fill(0))
  for (let i = 0; i < nCh; i++) {
    for (let j = i; j < nCh; j++) {
      let s = 0
      for (let t = 0; t < nResp; t++) {
        s += respMat[i]![t]! * respMat[j]![t]!
      }
      a[i]![j] = s / nResp
      a[j]![i] = a[i]![j]!
    }
  }
  const v: number[][] = Array.from({ length: nCh }, (_, i) =>
    Array.from({ length: nCh }, (_, j) => (i === j ? 1 : 0)),
  )
  for (let iter = 0; iter < 80; iter++) {
    let maxVal = 0
    let p = 0
    let q = 1
    for (let i = 0; i < nCh; i++) {
      for (let j = i + 1; j < nCh; j++) {
        const av = Math.abs(a[i]![j]!)
        if (av > maxVal) {
          maxVal = av
          p = i
          q = j
        }
      }
    }
    if (maxVal < 1e-12) break
    const diff = a[q]![q]! - a[p]![p]!
    const tau = diff / (2 * a[p]![q]!)
    const t =
      tau >= 0
        ? 1 / (tau + Math.sqrt(1 + tau * tau))
        : -1 / (-tau + Math.sqrt(1 + tau * tau))
    const c = 1 / Math.sqrt(1 + t * t)
    const s = t * c
    const app = a[p]![p]!
    const aqq = a[q]![q]!
    const apq = a[p]![q]!
    a[p]![p] = app - t * apq
    a[q]![q] = aqq + t * apq
    a[p]![q] = 0
    a[q]![p] = 0
    for (let r = 0; r < nCh; r++) {
      if (r !== p && r !== q) {
        const arp = a[r]![p]!
        const arq = a[r]![q]!
        a[r]![p] = c * arp - s * arq
        a[p]![r] = a[r]![p]!
        a[r]![q] = s * arp + c * arq
        a[q]![r] = a[r]![q]!
      }
      const vrp = v[r]![p]!
      const vrq = v[r]![q]!
      v[r]![p] = c * vrp - s * vrq
      v[r]![q] = s * vrp + c * vrq
    }
  }
  const eigs = Array.from({ length: nCh }, (_, i) => ({ ev: Math.max(a[i]![i]!, 0), idx: i })).sort(
    (x, y) => y.ev - x.ev,
  )
  const totalVar = eigs.reduce((acc, e) => acc + e.ev, 0)
  if (totalVar <= 1e-12) return 0
  let cumVar = 0
  let pciSt = 0
  let nComp = 0
  for (const { ev, idx } of eigs) {
    if (nComp >= 10) break
    if (nComp > 0 && cumVar / totalVar >= 0.99) break
    cumVar += ev
    nComp++
    const bProj = new Array<number>(nBase).fill(0)
    const rProj = new Array<number>(nResp).fill(0)
    for (let t = 0; t < nBase; t++) {
      let s = 0
      for (let ch = 0; ch < nCh; ch++) s += v[ch]![idx]! * baseMat[ch]![t]!
      bProj[t] = s
    }
    for (let t = 0; t < nResp; t++) {
      let s = 0
      for (let ch = 0; ch < nCh; ch++) s += v[ch]![idx]! * respMat[ch]![t]!
      rProj[t] = s
    }
    const bRms = Math.sqrt(bProj.reduce((acc, x) => acc + x * x, 0) / nBase)
    const rRms = Math.sqrt(rProj.reduce((acc, x) => acc + x * x, 0) / nResp)
    if (bRms <= 1e-12 || rRms / bRms < 1.1) continue
    pciSt += pciStComponent1d(bProj, rProj, 1.2)
  }
  return pciSt
}

export interface WilcoxonResult {
  readonly nNonzero: number
  readonly wPlus: number
  readonly wMinus: number
  readonly zApprox: number
  readonly pExactGreater: number
  readonly pExactTwoSided: number
}

export function exactWilcoxon(diffs: readonly number[]): WilcoxonResult {
  const nz = diffs
    .filter((d) => Math.abs(d) > 1e-12)
    .map((d) => ({ abs: Math.abs(d), pos: d > 0 }))
    .sort((a, b) => a.abs - b.abs)
  const n = nz.length
  const ranks = new Array<number>(n).fill(0)
  let i = 0
  while (i < n) {
    let j = i
    while (j + 1 < n && Math.abs(nz[j + 1]!.abs - nz[i]!.abs) <= 1e-12) j++
    const avg = 0.5 * (i + 1 + j + 1)
    for (let k = i; k <= j; k++) ranks[k] = avg
    i = j + 1
  }
  let wPlus = 0
  let wMinus = 0
  for (let k = 0; k < n; k++) {
    if (nz[k]!.pos) wPlus += ranks[k]!
    else wMinus += ranks[k]!
  }
  const nullMean = 0.5 * ranks.reduce((acc, r) => acc + r, 0)
  const nullStd = Math.sqrt(0.25 * ranks.reduce((acc, r) => acc + r * r, 0))
  const zApprox = nullStd > 0 ? (wPlus - nullMean) / nullStd : 0
  const maxSum2 = ranks.reduce((acc, r) => acc + Math.round(2 * r), 0)
  const dp = new Array<bigint>(maxSum2 + 1).fill(0n)
  dp[0] = 1n
  for (const r of ranks) {
    const ri = Math.round(2 * r)
    for (let s = maxSum2; s >= ri; s--) {
      dp[s] = dp[s]! + dp[s - ri]!
    }
  }
  let total = 0n
  for (const c of dp) total += c
  const wp2 = Math.round(2 * wPlus)
  let geCnt = 0n
  let leCnt = 0n
  for (let s = 0; s <= maxSum2; s++) {
    if (s >= wp2) geCnt += dp[s]!
    if (s <= wp2) leCnt += dp[s]!
  }
  const pGt = Number(geCnt) / Number(total)
  const minCnt = geCnt < leCnt ? geCnt : leCnt
  const pTwo = Math.min(1, (2 * Number(minCnt)) / Number(total))
  return {
    nNonzero: n,
    wPlus,
    wMinus,
    zApprox,
    pExactGreater: pGt,
    pExactTwoSided: pTwo,
  }
}

export function mannWhitneyRocAuc(pos: readonly number[], neg: readonly number[]): number {
  let wins = 0
  for (const p of pos) {
    for (const n of neg) {
      if (p > n + 1e-12) wins += 1
      else if (Math.abs(p - n) <= 1e-12) wins += 0.5
    }
  }
  return wins / (pos.length * neg.length)
}

export interface LopoMetricsResult {
  readonly nSubjects: number
  readonly rawRocAuc: number
  readonly lopoRocAucMidpoint: number
  readonly lopoUnpairedAccMidpoint: number
  readonly lopoUnpairedAccYouden: number
  readonly lopoPairedAcc: number
  readonly awakeGtUnconsciousCount: number
  readonly meanAwake: number
  readonly meanUnconscious: number
}

export function runLopoCv(awake: readonly number[], unconscious: readonly number[]): LopoMetricsResult {
  const n = awake.length
  const oofPos: number[] = []
  const oofNeg: number[] = []
  let correctMid = 0
  let correctYouden = 0
  let pairedCorrect = 0

  for (let i = 0; i < n; i++) {
    const trPos: number[] = []
    const trNeg: number[] = []
    for (let j = 0; j < n; j++) {
      if (j !== i) {
        trPos.push(awake[j]!)
        trNeg.push(unconscious[j]!)
      }
    }
    const mPos = trPos.reduce((a, b) => a + b, 0) / trPos.length
    const mNeg = trNeg.reduce((a, b) => a + b, 0) / trNeg.length
    const thetaMid = 0.5 * (mPos + mNeg)

    const allTr = [...trPos, ...trNeg].sort((a, b) => a - b)
    let bestJ = -2
    let thetaYouden = thetaMid
    for (let k = 0; k + 1 < allTr.length; k++) {
      const th = 0.5 * (allTr[k]! + allTr[k + 1]!)
      const tpr = trPos.filter((x) => x > th).length / trPos.length
      const tnr = trNeg.filter((x) => x <= th).length / trNeg.length
      const yj = tpr + tnr - 1
      if (
        yj > bestJ + 1e-12 ||
        (Math.abs(yj - bestJ) <= 1e-12 &&
          Math.abs(th - thetaMid) < Math.abs(thetaYouden - thetaMid))
      ) {
        bestJ = yj
        thetaYouden = th
      }
    }

    oofPos.push(awake[i]! - thetaMid)
    oofNeg.push(unconscious[i]! - thetaMid)
    if (awake[i]! > thetaMid) correctMid++
    if (unconscious[i]! <= thetaMid) correctMid++
    if (awake[i]! > thetaYouden) correctYouden++
    if (unconscious[i]! <= thetaYouden) correctYouden++
    if (awake[i]! > unconscious[i]!) pairedCorrect++
  }

  return {
    nSubjects: n,
    rawRocAuc: mannWhitneyRocAuc(awake, unconscious),
    lopoRocAucMidpoint: mannWhitneyRocAuc(oofPos, oofNeg),
    lopoUnpairedAccMidpoint: correctMid / (2 * n),
    lopoUnpairedAccYouden: correctYouden / (2 * n),
    lopoPairedAcc: pairedCorrect / n,
    awakeGtUnconsciousCount: pairedCorrect,
    meanAwake: awake.reduce((a, b) => a + b, 0) / n,
    meanUnconscious: unconscious.reduce((a, b) => a + b, 0) / n,
  }
}

export function exactStratifiedJointPermutationP(
  diffs1: readonly number[],
  diffs2: readonly number[],
): {
  readonly exceedCount: number
  readonly twoSidedCount: number
  readonly totalConfigs: number
  readonly pExactOneSidedGreater: number
  readonly pExactTwoSided: number
  readonly tObs: number
} {
  const signedRankZDist = (diffs: readonly number[]) => {
    const nz = diffs
      .filter((d) => Math.abs(d) > 1e-12)
      .map((d) => ({ abs: Math.abs(d), pos: d > 0 }))
      .sort((a, b) => a.abs - b.abs)
    const n = nz.length
    const ranks = new Array<number>(n).fill(0)
    let idx = 0
    while (idx < n) {
      let end = idx
      while (end + 1 < n && Math.abs(nz[end + 1]!.abs - nz[idx]!.abs) <= 1e-12) end++
      const avg = 0.5 * (idx + 1 + end + 1)
      for (let k = idx; k <= end; k++) ranks[k] = avg
      idx = end + 1
    }
    const mean = 0.5 * ranks.reduce((a, b) => a + b, 0)
    const std = Math.sqrt(0.25 * ranks.reduce((a, r) => a + r * r, 0))
    let obsW = 0
    for (let k = 0; k < n; k++) {
      if (nz[k]!.pos) obsW += ranks[k]!
    }
    const obsZ = std > 0 ? (obsW - mean) / std : 0
    const total = 1 << n
    const zs = new Float64Array(total)
    for (let mask = 0; mask < total; mask++) {
      let w = 0
      for (let k = 0; k < n; k++) {
        if (((mask >> k) & 1) === 1) w += ranks[k]!
      }
      zs[mask] = std > 0 ? (w - mean) / std : 0
    }
    zs.sort()
    return { obsZ, zs }
  }
  const d1 = signedRankZDist(diffs1)
  const d2 = signedRankZDist(diffs2)
  const n1 = diffs1.length
  const n2 = diffs2.length
  const w1 = Math.sqrt(n1 / (n1 + n2))
  const w2 = Math.sqrt(n2 / (n1 + n2))
  const tObs = w1 * d1.obsZ + w2 * d2.obsZ
  const absTObs = Math.abs(tObs)

  const totalConfigs = d1.zs.length * d2.zs.length
  let geCount = 0
  let jHi = d2.zs.length
  for (let i = 0; i < d1.zs.length; i++) {
    const z1 = d1.zs[i]!
    while (jHi > 0 && w1 * z1 + w2 * d2.zs[jHi - 1]! >= tObs - 1e-12) {
      jHi--
    }
    geCount += d2.zs.length - jHi
  }
  let leCount = 0
  let jLo = 0
  for (let i = d1.zs.length - 1; i >= 0; i--) {
    const z1 = d1.zs[i]!
    while (jLo < d2.zs.length && w1 * z1 + w2 * d2.zs[jLo]! <= -absTObs + 1e-12) {
      jLo++
    }
    leCount += jLo
  }
  let geAbsCount = 0
  let jAbs = d2.zs.length
  for (let i = 0; i < d1.zs.length; i++) {
    const z1 = d1.zs[i]!
    while (jAbs > 0 && w1 * z1 + w2 * d2.zs[jAbs - 1]! >= absTObs - 1e-12) {
      jAbs--
    }
    geAbsCount += d2.zs.length - jAbs
  }
  const twoSidedCount = Math.min(geAbsCount + leCount, totalConfigs)
  return {
    exceedCount: geCount,
    twoSidedCount,
    totalConfigs,
    pExactOneSidedGreater: geCount / totalConfigs,
    pExactTwoSided: twoSidedCount / totalConfigs,
    tObs,
  }
}

export function studentTTwoSidedTail(tCrit: number, df: number, delta: number): number {
  const halfNu = 0.5 * df
  const lnGammaHalf = lgammaExact(halfNu)
  const xMax = df + 14 * Math.sqrt(2 * df) + 60
  const { xs: gx, ws: gw } = gaussLegendreNodesWeights(96)
  const nPanels = 6
  let prob = 0
  for (let p = 0; p < nPanels; p++) {
    const a = (xMax * p) / nPanels
    const b = (xMax * (p + 1)) / nPanels
    const mid = 0.5 * (a + b)
    const half = 0.5 * (b - a)
    for (let q = 0; q < 96; q++) {
      const x = mid + half * gx[q]!
      if (x <= 0) continue
      const lnPdf = (halfNu - 1) * Math.log(x) - 0.5 * x - halfNu * Math.LN2 - lnGammaHalf
      if (lnPdf < -700) continue
      const u = Math.sqrt(x / df)
      const pCond = 1 - normalCdf(tCrit * u - delta) + normalCdf(-tCrit * u - delta)
      prob += half * gw[q]! * Math.exp(lnPdf) * pCond
    }
  }
  return prob
}

export function studentTCritTwoSided(alphaTwo: number, df: number): number {
  let lo = 1
  let hi = 12
  for (let iter = 0; iter < 60; iter++) {
    const mid = 0.5 * (lo + hi)
    if (studentTTwoSidedTail(mid, df, 0) > alphaTwo) lo = mid
    else hi = mid
  }
  return 0.5 * (lo + hi)
}

function standardizedBivariateOls(
  x1: readonly number[],
  x2: readonly number[],
  y: readonly number[],
): readonly [number, number] | null {
  if (y.length < 4) return null
  const mean = (v: readonly number[]) => v.reduce((a, b) => a + b, 0) / v.length
  const corr = (a: readonly number[], b: readonly number[]) => {
    const ma = mean(a)
    const mb = mean(b)
    let num = 0
    let da = 0
    let db = 0
    for (let i = 0; i < a.length; i++) {
      const xa = a[i]! - ma
      const xb = b[i]! - mb
      num += xa * xb
      da += xa * xa
      db += xb * xb
    }
    const den = Math.sqrt(da * db)
    return den <= 1e-12 ? 0 : num / den
  }
  const r12 = corr(x1, x2)
  const det = 1 - r12 * r12
  if (det <= 1e-8) return null
  const r1y = corr(x1, y)
  const r2y = corr(x2, y)
  return [(r1y - r12 * r2y) / det, (r2y - r12 * r1y) / det]
}

export interface LiveHumanMetaSummary {
  readonly verifiedSha256: Record<string, string>
  readonly rawArchiveSubjectRecords: number
  readonly overlapDs004370EcogCcep: number
  readonly overlapDs005620RestTms: number
  readonly overlapDisjointPerturb: number
  readonly nIndepPerturbationHumans: number
  readonly nUniqueConsciousnessHumans: number
  readonly nUniqueAffectiveHumans: number
  readonly nUniqueTotalHumans: number
  readonly ccepAwake32: readonly number[]
  readonly ccepProp32: readonly number[]
  readonly tmsAwakeFull: readonly number[]
  readonly tmsPropFull: readonly number[]
  readonly ccep16Lopo: LopoMetricsResult
  readonly ccep16Wilc: WilcoxonResult
  readonly ccep32Lopo: LopoMetricsResult
  readonly ccep32Wilc: WilcoxonResult
  readonly tmsFullLopo: LopoMetricsResult
  readonly tmsFullWilc: WilcoxonResult
  readonly tms40Lopo: LopoMetricsResult
  readonly tms40Wilc: WilcoxonResult
  readonly tmsClean10Lopo: LopoMetricsResult
  readonly tmsClean10Wilc: WilcoxonResult
  readonly fisherChi2Df4: number
  readonly fisherPCombined: number
  readonly stoufferZEqual: number
  readonly stoufferPEqual: number
  readonly stoufferW1N: number
  readonly stoufferW2N: number
  readonly stoufferZNWeighted: number
  readonly stoufferPNWeighted: number
  readonly stratifiedPermExceed: number
  readonly stratifiedPermTwoSidedCount: number
  readonly stratifiedPermTotal: number
  readonly stratifiedPermTObs: number
  readonly stratifiedPermPExactOneSidedGreater: number
  readonly stratifiedPermPExactTwoSided: number
  readonly affectiveBgStoufferZ: number
  readonly affectiveBgStoufferP: number
  readonly affectiveFaaStoufferZ: number
  readonly affectiveFaaStoufferP: number
  readonly ds003751EmgPTwo: number
  readonly sleepLopoAuc: number
  readonly anesthLopoAuc: number
}

interface CcepArchiveJson {
  subjects: Array<{
    subject_id: string
    sites: Array<{
      awake: { bipolar_base_uv: number[][]; bipolar_resp_uv: number[][] }
      propofol: { bipolar_base_uv: number[][]; bipolar_resp_uv: number[][] }
    }>
  }>
}
interface TmsArchiveJson {
  subjects: Array<{
    subject_id: string
    awake_tms: {
      n_trials_kept: number
      gmfp_base_uv: number
      components: Array<{ snr_rms: number; base_uv: number[]; resp_uv: number[] }>
    }
    propofol_tms: {
      components: Array<{ snr_rms: number; base_uv: number[]; resp_uv: number[] }>
    }
  }>
}
interface SubjectIdArchiveJson {
  subjects: Array<{ subject_id: string }>
}
interface AnesthArchiveJson {
  subjects: Array<{
    subject_id: string
    baseline: { good_tsv_primary: { lzc_norm: number } }
    loc: { good_tsv_primary: { lzc_norm: number } }
  }>
}
interface SleepArchiveJson {
  subjects: Array<{
    subject_id: string
    wake: { lzc_mean: number }
    nrem_n3: { lzc_mean: number }
  }>
}
interface Affect2721Json {
  subjects: Array<{ subject_id: string; trials: number[][] }>
}
interface Affect3751Json {
  subjects: Array<{
    subject_id: string
    trials: number[][]
    trial_qc: Array<{
      scalp_artifact_rejected: boolean
      emg1_artifact_rejected: boolean
      emg2_artifact_rejected: boolean
    }>
  }>
}

export function verifyArchiveSha256Bytes(bytes: Buffer, expectedSha256: string, label: string): string {
  const got = createHash('sha256').update(bytes).digest('hex')
  if (got !== expectedSha256) {
    throw new Error(`SHA-256 pin mismatch on ${label}: got ${got}, expected ${expectedSha256}`)
  }
  return got
}

export function runLiveHumanMetaAudit(
  repoRoot: string,
  invertTmsLabels = false,
): LiveHumanMetaSummary {
  const eegDir = join(repoRoot, 'note', 'data', 'eeg')
  const verifiedSha256: Record<string, string> = {}
  const parsed: Record<string, unknown> = {}

  for (const spec of ARCHIVE_SHA256_PINS) {
    const bytes = readFileSync(join(eegDir, spec.filename))
    verifiedSha256[spec.key] = verifyArchiveSha256Bytes(bytes, spec.expectedSha256, spec.filename)
    parsed[spec.key] = JSON.parse(bytes.toString('utf8')) as unknown
  }

  const jEcog = parsed['ds004370_intracranial_ecog'] as SubjectIdArchiveJson
  const jCcep = parsed['ds004370_intracranial_ccep'] as CcepArchiveJson
  const jTms = parsed['ds005620_tms_pci'] as TmsArchiveJson
  const jRest = parsed['ds005620_propofol_full_cov'] as SubjectIdArchiveJson
  const jAnesth = parsed['ds004541_clinical_anesthesia'] as AnesthArchiveJson
  const jSleep = parsed['sleep_edfx_within_subject'] as SleepArchiveJson
  const j2721 = parsed['ds002721_affective_full'] as Affect2721Json
  const j3751 = parsed['ds003751_dens_affective'] as Affect3751Json

  const idSet = (j: SubjectIdArchiveJson) => new Set(j.subjects.map((s) => s.subject_id))
  const idsEcog = idSet(jEcog)
  const idsCcep = idSet(jCcep)
  const idsTms = idSet(jTms)
  const idsRest = idSet(jRest)
  const idsAnesth = idSet(jAnesth)
  const idsSleep = idSet(jSleep)
  const ids2721 = idSet(j2721)
  const ids3751 = idSet(j3751)

  const intersectCount = (a: Set<string>, b: Set<string>) => {
    let c = 0
    for (const x of a) if (b.has(x)) c++
    return c
  }
  const unionCount = (a: Set<string>, b: Set<string>) => new Set([...a, ...b]).size

  const overlapDs004370EcogCcep = intersectCount(idsEcog, idsCcep)
  const overlapDs005620RestTms = intersectCount(idsRest, idsTms)
  const overlapDisjointPerturb = intersectCount(idsCcep, idsTms)
  const rawArchiveSubjectRecords =
    idsEcog.size +
    idsCcep.size +
    idsTms.size +
    idsRest.size +
    idsAnesth.size +
    idsSleep.size +
    ids2721.size +
    ids3751.size
  const nIndepPerturbationHumans = idsCcep.size + idsTms.size
  const nUniqueConsciousnessHumans =
    unionCount(idsEcog, idsCcep) + unionCount(idsRest, idsTms) + idsAnesth.size + idsSleep.size
  const nUniqueAffectiveHumans = ids2721.size + ids3751.size
  const nUniqueTotalHumans = nUniqueConsciousnessHumans + nUniqueAffectiveHumans

  // Cohort A: ds004370 CCEP (16 ms & 32 ms)
  const ccepAwake16: number[] = []
  const ccepProp16: number[] = []
  const ccepAwake32: number[] = []
  const ccepProp32: number[] = []
  for (const subj of jCcep.subjects) {
    let a16 = 0
    let p16 = 0
    let a32 = 0
    let p32 = 0
    for (const site of subj.sites) {
      a16 += computeCcepPciSt(site.awake.bipolar_base_uv, site.awake.bipolar_resp_uv)
      p16 += computeCcepPciSt(site.propofol.bipolar_base_uv, site.propofol.bipolar_resp_uv)
      const awR32 = site.awake.bipolar_resp_uv.map((r) => r.slice(2))
      const prR32 = site.propofol.bipolar_resp_uv.map((r) => r.slice(2))
      a32 += computeCcepPciSt(site.awake.bipolar_base_uv, awR32)
      p32 += computeCcepPciSt(site.propofol.bipolar_base_uv, prR32)
    }
    const ns = subj.sites.length
    ccepAwake16.push(a16 / ns)
    ccepProp16.push(p16 / ns)
    ccepAwake32.push(a32 / ns)
    ccepProp32.push(p32 / ns)
  }
  const ccepDiffs16 = ccepAwake16.map((a, i) => a - ccepProp16[i]!)
  const ccepDiffs32 = ccepAwake32.map((a, i) => a - ccepProp32[i]!)
  const ccep16Wilc = exactWilcoxon(ccepDiffs16)
  const ccep32Wilc = exactWilcoxon(ccepDiffs32)
  const ccep16Lopo = runLopoCv(ccepAwake16, ccepProp16)
  const ccep32Lopo = runLopoCv(ccepAwake32, ccepProp32)

  // Cohort B: ds005620 TMS-EEG PCI_st (full, 40 ms artifact-excluded, clean10)
  const tmsAwakeFull: number[] = []
  const tmsPropFull: number[] = []
  const tmsAwake40: number[] = []
  const tmsProp40: number[] = []
  const tmsAwakeClean10: number[] = []
  const tmsPropClean10: number[] = []
  for (const subj of jTms.subjects) {
    const evalState = (
      comps: ReadonlyArray<{ snr_rms: number; base_uv: number[]; resp_uv: number[] }>,
      skipResp: number,
    ) => {
      let sum = 0
      for (const comp of comps) {
        if (comp.snr_rms < 1.1) continue
        sum += pciStComponent1d(comp.base_uv, comp.resp_uv.slice(skipResp), 1.2)
      }
      return sum
    }
    const aw = evalState(subj.awake_tms.components, 0)
    const pr = evalState(subj.propofol_tms.components, 0)
    const aw40 = evalState(subj.awake_tms.components, 3)
    const pr40 = evalState(subj.propofol_tms.components, 3)
    const first = invertTmsLabels ? pr : aw
    const second = invertTmsLabels ? aw : pr
    tmsAwakeFull.push(first)
    tmsPropFull.push(second)
    tmsAwake40.push(invertTmsLabels ? pr40 : aw40)
    tmsProp40.push(invertTmsLabels ? aw40 : pr40)
    if (subj.awake_tms.n_trials_kept >= 49 && subj.awake_tms.gmfp_base_uv <= 1.2) {
      tmsAwakeClean10.push(first)
      tmsPropClean10.push(second)
    }
  }
  const tmsDiffsFull = tmsAwakeFull.map((a, i) => a - tmsPropFull[i]!)
  const tmsDiffs40 = tmsAwake40.map((a, i) => a - tmsProp40[i]!)
  const tmsDiffsClean10 = tmsAwakeClean10.map((a, i) => a - tmsPropClean10[i]!)
  const tmsFullWilc = exactWilcoxon(tmsDiffsFull)
  const tms40Wilc = exactWilcoxon(tmsDiffs40)
  const tmsClean10Wilc = exactWilcoxon(tmsDiffsClean10)
  const tmsFullLopo = runLopoCv(tmsAwakeFull, tmsPropFull)
  const tms40Lopo = runLopoCv(tmsAwake40, tmsProp40)
  const tmsClean10Lopo = runLopoCv(tmsAwakeClean10, tmsPropClean10)

  const p1 = ccep32Wilc.pExactGreater
  const p2 = tmsFullWilc.pExactGreater
  const fisherChi2Df4 = -2 * (Math.log(p1) + Math.log(p2))
  const fisherPCombined = (1 + 0.5 * fisherChi2Df4) * Math.exp(-0.5 * fisherChi2Df4)
  const z1 = normalInvCdf(1 - p1)
  const z2 = normalInvCdf(1 - p2)
  const stoufferZEqual = (z1 + z2) / SQRT2
  const stoufferPEqual = 1 - normalCdf(stoufferZEqual)
  const stoufferW1N = Math.sqrt(7 / 19)
  const stoufferW2N = Math.sqrt(12 / 19)
  const stoufferZNWeighted = stoufferW1N * z1 + stoufferW2N * z2
  const stoufferPNWeighted = 1 - normalCdf(stoufferZNWeighted)
  const strat = exactStratifiedJointPermutationP(ccepDiffs32, tmsDiffsFull)

  // Resting LOPO checks (ds004541 & sleep-edfx)
  const anesthLopo = runLopoCv(
    jAnesth.subjects.map((s) => s.baseline.good_tsv_primary.lzc_norm),
    jAnesth.subjects.map((s) => s.loc.good_tsv_primary.lzc_norm),
  )
  const sleepLopo = runLopoCv(
    jSleep.subjects.map((s) => s.wake.lzc_mean),
    jSleep.subjects.map((s) => s.nrem_n3.lzc_mean),
  )

  // Affective meta-analysis (ds002721 + ds003751)
  const bg2721: number[] = []
  const faa2721: number[] = []
  for (const subj of j2721.subjects) {
    const val = subj.trials.map((t) => t[2]!)
    const aro = subj.trials.map((t) => t[3]!)
    const faa = subj.trials.map((t) => t[11]! - t[10]!)
    const bg = subj.trials.map((t) => 0.5 * (t[12]! + t[13]!))
    const rBg = standardizedBivariateOls(val, aro, bg)
    if (rBg) bg2721.push(rBg[0])
    const rFaa = standardizedBivariateOls(val, aro, faa)
    if (rFaa) faa2721.push(rFaa[0])
  }
  const wBg2721 = exactWilcoxon(bg2721)
  const wFaa2721 = exactWilcoxon(faa2721)

  const bg3751: number[] = []
  const faa3751: number[] = []
  const emg3751: number[] = []
  for (const subj of j3751.subjects) {
    const val: number[] = []
    const aro: number[] = []
    const bg: number[] = []
    const faa: number[] = []
    const eVal: number[] = []
    const eAro: number[] = []
    const eY: number[] = []
    for (let k = 0; k < subj.trials.length; k++) {
      const tr = subj.trials[k]!
      const qc = subj.trial_qc[k]!
      if (!qc.scalp_artifact_rejected) {
        val.push(tr[2]!)
        aro.push(tr[3]!)
        faa.push(tr[7]! - tr[6]!)
        bg.push(0.5 * (tr[8]! + tr[9]!))
      }
      if (!qc.emg1_artifact_rejected && !qc.emg2_artifact_rejected) {
        eVal.push(tr[2]!)
        eAro.push(tr[3]!)
        eY.push(0.5 * (tr[12]! + tr[13]!))
      }
    }
    const rBg = standardizedBivariateOls(val, aro, bg)
    if (rBg) bg3751.push(rBg[0])
    const rFaa = standardizedBivariateOls(val, aro, faa)
    if (rFaa) faa3751.push(rFaa[0])
    const rEmg = standardizedBivariateOls(eVal, eAro, eY)
    if (rEmg) emg3751.push(rEmg[0])
  }
  const wBg3751 = exactWilcoxon(bg3751)
  const wFaa3751 = exactWilcoxon(faa3751)
  const wEmg3751 = exactWilcoxon(emg3751)

  const aw1 = Math.sqrt(31 / 49)
  const aw2 = Math.sqrt(18 / 49)
  const affectiveBgStoufferZ =
    aw1 * normalInvCdf(1 - wBg2721.pExactGreater) + aw2 * normalInvCdf(1 - wBg3751.pExactGreater)
  const affectiveBgStoufferP = 1 - normalCdf(affectiveBgStoufferZ)
  const affectiveFaaStoufferZ =
    aw1 * normalInvCdf(1 - wFaa2721.pExactGreater) + aw2 * normalInvCdf(1 - wFaa3751.pExactGreater)
  const affectiveFaaStoufferP = 1 - normalCdf(affectiveFaaStoufferZ)

  return {
    verifiedSha256,
    rawArchiveSubjectRecords,
    overlapDs004370EcogCcep,
    overlapDs005620RestTms,
    overlapDisjointPerturb,
    nIndepPerturbationHumans,
    nUniqueConsciousnessHumans,
    nUniqueAffectiveHumans,
    nUniqueTotalHumans,
    ccepAwake32,
    ccepProp32,
    tmsAwakeFull,
    tmsPropFull,
    ccep16Lopo,
    ccep16Wilc,
    ccep32Lopo,
    ccep32Wilc,
    tmsFullLopo,
    tmsFullWilc,
    tms40Lopo,
    tms40Wilc,
    tmsClean10Lopo,
    tmsClean10Wilc,
    fisherChi2Df4,
    fisherPCombined,
    stoufferZEqual,
    stoufferPEqual,
    stoufferW1N,
    stoufferW2N,
    stoufferZNWeighted,
    stoufferPNWeighted,
    stratifiedPermExceed: strat.exceedCount,
    stratifiedPermTwoSidedCount: strat.twoSidedCount,
    stratifiedPermTotal: strat.totalConfigs,
    stratifiedPermTObs: strat.tObs,
    stratifiedPermPExactOneSidedGreater: strat.pExactOneSidedGreater,
    stratifiedPermPExactTwoSided: strat.pExactTwoSided,
    affectiveBgStoufferZ,
    affectiveBgStoufferP,
    affectiveFaaStoufferZ,
    affectiveFaaStoufferP,
    ds003751EmgPTwo: wEmg3751.pExactTwoSided,
    sleepLopoAuc: sleepLopo.lopoRocAucMidpoint,
    anesthLopoAuc: anesthLopo.lopoRocAucMidpoint,
  }
}
