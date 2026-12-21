// =================================================================================================
// DYNAMICAL 5D WARPED ORBIFOLD ONE-LOOP BRANE-KINETIC UNIFICATION AND STRICTLY PREDICTIVE
// Z/24 BULK-FLUX + Z[zeta_9] TRIALITY FLAVOR LABORATORY ON {3, 3, 3, 4, 3}
// =================================================================================================
//
// Strictly deterministic (zero Math.random, zero Date.now, zero external imports, zero silent
// clamps), strict TypeScript (--strict --noUncheckedIndexedAccess).
//
// Two coupled quantitative investigations attacking the matter and unification walls:
//
//   Part A (Dynamical 5D Warped Orbifold One-Loop Brane-Kinetic Counterterm & KK Threshold on
//           {3, 3, 3, 4, 3} at L_5 = 34, M_KK = 3,459.47 GeV >= 3.4 TeV):
//     * Computes exact machine-precision Bessel functions (J_0, J_1, Y_0, Y_1, scaled I_0, I_1,
//       K_0, K_1) cross-checked by exact Wronskians to < 1e-13.
//     * Computes exact warped AdS_5 KK eigenvalues for all four orbifold boundary conditions
//       (+,+), (-,+), (+,-), (-,-) on the {3, 3, 3, 4, 3} interval (k*pi*R = 32.722404,
//       epsilon = phi^{-68} = 6.149e-15, M_KK = 3,459.47 GeV, avoiding the 1.98 TeV IR-BLKT LHC
//       resonance tension completely).
//     * Cross-checks the analytical orbifold one-loop differential coefficient Delta b_i^{orb} and
//       warped Bessel spectral determinant against direct numerical KK-tower mode summation at
//       N_modes = 200 vs 400 (verifying convergence < 1e-6).
//     * Integrates full two-loop Machacek-Vaughn RGEs with exact PDG MS-bar 5-flavor neutral-current
//       top decoupling (b_em^(5f) = 17/9, B_33^(5f) = -116/3, RK4 64 vs 128 convergence < 1e-12).
//     * Evaluates concrete zero-continuous-parameter discrete bulk SU(5) and Spin(10) multiplet
//       assignments (24 gauge, 5_H, 2x 5_H, bulk 24_F + 5_F + 5bar_F, Spin(10) 45 + 10_H + 16_i,
//       plus pure UV-log diagnostic) across 7 UV cutoff ratios Lambda_UV / k in
//       {2, 3, 4, M_Pl_red/k = 4.329, 5, 2pi, 8} and NDA scales Lambda_NDA = 24 pi^3 / (N_5 g_5^2).
//     * Paired negative controls: unbroken SU(5) (+,+) everywhere (exact zero differential shift),
//       wrong-sign orbifold parity (widens Delta_unif > 0.25), and exact continuous sensitivity
//       disclosure of bare and propagated 1-sigma windows in ln(Lambda_UV / k).
//
//   Part B (Strictly Under-Parameterized Predictive k_c = 0, k_d in {6, 9, 12} < 18 Observables
//           Z/24 Bulk-Flux + Native Z[zeta_9] Triality Flavor Audit):
//     * Replaces the over-parameterized k_d = 25 > 18 scan with strictly nested predictive models
//       P6 (k_d = 6, dof = 12), P9 (k_d = 9, dof = 9), and P12 (k_d = 12, dof = 6) using c_i in
//       (1/24) Z and strictly unitary native Z[zeta_9] triality twists (max |sin(9 arg z)| < 1e-14).
//     * Compares side-by-side against coarse partial beta_5 baseline (k_d = 19), Tier-4 Z_9
//       (k_d = 25), continuous SM_18 (k_c = 18), and purely real k = 0 negative control (J_CP = 0).
//     * Dual-method verification: one-sided complex Jacobi SVD vs Hermitian Y Y^dagger Jacobi
//       eigendecomposition on every tier.
//     * Out-of-sample split-sector cross-validation: fits strictly on 9 charged-fermion masses +
//       |V_us| alone (zero neutrino or remaining CKM targets touched), then predicts held-out
//       |V_cb|, |V_ub|, delta_CKM, |J_CP|, sin^2(theta_12), sin^2(theta_23), sin^2(theta_13), and
//       Delta m^2_21 / Delta m^2_31 out-of-sample with zero refitting.
//     * Exact MDL / BIC comparison (standard chi^2-BIC, exact bits-per-integer MDL, and coarse
//       factor-of-2 texture BIC_dex) plus a 5,000-trial deterministic pinned-seed random Z/24 flux
//       null ensemble reporting empirical p-values and z-scores.
// =================================================================================================

// =================================================================================================
// SINGLE-SOURCE UNIT, SIGN, AND PHYSICAL CONSTANTS BLOCK
// =================================================================================================
// Units: GeV for energies/masses, natural units hbar = c = 1, eV^2 for neutrino mass-squared splits.
// RGE sign convention: d(alpha_i^{-1}) / d(ln mu) = -b_i / (2 pi) - sum_j B_{ij} / (8 pi^2 alpha_j^{-1})
//                      + y_feedback_i / (32 pi^3).
// Matching convention at M_GUT: alpha_i^{-1, 4D}(M_GUT) - Delta_i = alpha_bulk^{-1}.

export const GOLDEN_RATIO_PHI = 0.5 * (1 + Math.sqrt(5))
export const GOLDEN_WARP_FACTOR_Q = GOLDEN_RATIO_PHI * GOLDEN_RATIO_PHI
export const GOLDEN_WARP_STEP_W = 1 / GOLDEN_WARP_FACTOR_Q
export const GOLDEN_LOG_STEP = Math.log(GOLDEN_WARP_FACTOR_Q)
export const EULER_MASCHERONI_GAMMA = 0.577_215_664_901_532_9

export const PHYSICAL_ANCHORS = {
  planckMassFullGeV: 1.220_890e19,
  planckMassReducedGeV: 1.220_890e19 / Math.sqrt(8 * Math.PI),
  perturbativeCurvatureFraction: 0.231,
  ultravioletCutoffGeV: 0.231 * (1.220_890e19 / Math.sqrt(8 * Math.PI)),
  zBosonMassGeV: 91.188,
  electroweakVacuumExpectationGeV: 246.22,
  fineStructureInverseAtZ: 127.930,
  fineStructureInverseSigmaAtZ: 0.008,
  weakMixingSinSquaredAtZ: 0.231_29,
  weakMixingSinSquaredSigmaAtZ: 0.000_04,
  strongCouplingAtZ: 0.1180,
  strongCouplingSigmaAtZ: 0.0009,
  hyperchargeNormalizationK1: 5 / 3,
  topMsBarAtTopGeV: 162.5,
  topMsBarAtZGeV: 168.26,
  bottomMsBarAtZGeV: 2.855,
  tauMassAtZGeV: 1.74617,
  protonMassGeV: 0.938_272,
  neutralPionMassGeV: 0.134_977,
  superKamiokandeProtonLifetimeYears: 2.4e34,
  superKamiokandeReferenceScaleGeV: 9.75e15,
  jlqcdProtonMatrixElementGeV2: 0.131,
  protonRenormalizationFactor: 2.5,
  hbarGeVSeconds: 6.582_119_569e-25,
  secondsPerJulianYear: 31_557_600,
  quarkMassesAtZGeV: {
    up: 1.24e-3,
    charm: 0.620,
    top: 168.26,
    down: 2.69e-3,
    strange: 5.35e-2,
    bottom: 2.855,
  },
  leptonMassesAtZGeV: {
    electron: 0.486_576e-3,
    muon: 0.102_719,
    tau: 1.746_17,
  },
  ckmTargetsAtZ: {
    vUs: 0.225_00,
    vCb: 0.041_82,
    vUb: 0.003_69,
    deltaDegrees: 65.55,
    jarlskogTarget: 3.08e-5,
  },
  nufit6NormalOrderingTargets: {
    sinSquaredTheta12: 0.308,
    sinSquaredTheta12Sigma: 0.012,
    sinSquaredTheta23: 0.470,
    sinSquaredTheta23Sigma: 0.017,
    sinSquaredTheta13: 0.022_15,
    sinSquaredTheta13Sigma: 0.000_58,
    deltaMass21SquaredEv2: 7.49e-5,
    deltaMass21SquaredSigmaEv2: 0.19e-5,
    deltaMass31SquaredEv2: 2.513e-3,
    deltaMass31SquaredSigmaEv2: 0.021e-3,
  },
  flavorUncertainties: {
    upRelative: 0.18,
    charmRelative: 0.035,
    topRelative: 0.010,
    downRelative: 0.10,
    strangeRelative: 0.085,
    bottomRelative: 0.015,
    chargedLeptonMatchingRelative: 0.010,
    vUsRelative: 0.010,
    vCbRelative: 0.020,
    vUbRelative: 0.030,
    deltaCkmDegreesAbsolute: 1.55,
  },
} as const

// =================================================================================================
// SHARED NUMERICAL PRIMITIVES (ZERO SILENT CLAMPS)
// =================================================================================================

export interface ComplexNumber {
  readonly real: number
  readonly imaginary: number
}

export type ComplexMatrix3 = [
  [ComplexNumber, ComplexNumber, ComplexNumber],
  [ComplexNumber, ComplexNumber, ComplexNumber],
  [ComplexNumber, ComplexNumber, ComplexNumber],
]

const ZERO_COMPLEX: ComplexNumber = { real: 0, imaginary: 0 }
const ONE_COMPLEX: ComplexNumber = { real: 1, imaginary: 0 }
const IMAGINARY_UNIT: ComplexNumber = { real: 0, imaginary: 1 }
const CUBIC_UNIT_OMEGA: ComplexNumber = { real: -0.5, imaginary: 0.5 * Math.sqrt(3) }
const CUBIC_UNIT_OMEGA_SQUARED: ComplexNumber = { real: -0.5, imaginary: -0.5 * Math.sqrt(3) }
const RADIANS_TO_DEGREES = 180 / Math.PI

function makeComplex(real: number, imaginary = 0): ComplexNumber {
  return { real, imaginary }
}

function addComplex(left: ComplexNumber, right: ComplexNumber): ComplexNumber {
  return { real: left.real + right.real, imaginary: left.imaginary + right.imaginary }
}

function subtractComplex(left: ComplexNumber, right: ComplexNumber): ComplexNumber {
  return { real: left.real - right.real, imaginary: left.imaginary - right.imaginary }
}

function multiplyComplex(left: ComplexNumber, right: ComplexNumber): ComplexNumber {
  return {
    real: left.real * right.real - left.imaginary * right.imaginary,
    imaginary: left.real * right.imaginary + left.imaginary * right.real,
  }
}

function scaleComplex(value: ComplexNumber, factor: number): ComplexNumber {
  return { real: value.real * factor, imaginary: value.imaginary * factor }
}

function conjugateComplex(value: ComplexNumber): ComplexNumber {
  return { real: value.real, imaginary: -value.imaginary }
}

function squaredMagnitudeComplex(value: ComplexNumber): number {
  return value.real * value.real + value.imaginary * value.imaginary
}

function magnitudeComplex(value: ComplexNumber): number {
  return Math.hypot(value.real, value.imaginary)
}

function checkedUnitInterval(value: number, label: string, tolerance = 1e-11): number {
  if (!Number.isFinite(value) || value < -1 - tolerance || value > 1 + tolerance) {
    throw new Error(`Out-of-domain unit interval value in ${label}: ${value}`)
  }
  if (value > 1) return 1
  if (value < -1) return -1
  return value
}

interface QuadratureRule {
  readonly nodes: Float64Array
  readonly weights: Float64Array
}

function buildGaussLegendreRule(pointCount: number): QuadratureRule {
  const nodes = new Float64Array(pointCount)
  const weights = new Float64Array(pointCount)
  const halfCount = Math.floor((pointCount + 1) / 2)
  for (let nodeIndex = 0; nodeIndex < halfCount; nodeIndex += 1) {
    let estimate = Math.cos((Math.PI * (nodeIndex + 0.75)) / (pointCount + 0.5))
    let derivativeValue = 0
    for (let iteration = 0; iteration < 32; iteration += 1) {
      let polynomialPrevious = 1
      let polynomialCurrent = estimate
      for (let degree = 2; degree <= pointCount; degree += 1) {
        const polynomialNext =
          ((2 * degree - 1) * estimate * polynomialCurrent - (degree - 1) * polynomialPrevious) /
          degree
        polynomialPrevious = polynomialCurrent
        polynomialCurrent = polynomialNext
      }
      derivativeValue =
        (pointCount * (estimate * polynomialCurrent - polynomialPrevious)) /
        (estimate * estimate - 1)
      const step = polynomialCurrent / derivativeValue
      estimate -= step
      if (Math.abs(step) < 1e-15) break
    }
    const weight = 2 / ((1 - estimate * estimate) * derivativeValue * derivativeValue)
    nodes[nodeIndex] = -estimate
    nodes[pointCount - 1 - nodeIndex] = estimate
    weights[nodeIndex] = weight
    weights[pointCount - 1 - nodeIndex] = weight
  }
  return { nodes, weights }
}

const GAUSS_LEGENDRE_32 = buildGaussLegendreRule(32)

// =================================================================================================
// PART A.1: MACHINE-PRECISION BESSEL FUNCTIONS (J_0, J_1, Y_0, Y_1, SCALED I_0, I_1, K_0, K_1)
// =================================================================================================

interface BesselPairJY {
  readonly j0: number
  readonly j1: number
  readonly y0: number
  readonly y1: number
}

// Hankel asymptotic expansion for x >= 18 (15+ digits exact)
function besselJYAsymptotic(x: number): BesselPairJY {
  const z8 = 8 * x
  const inv8x2 = 1 / (z8 * z8)

  const evalPQ = (nu4Sq: number): { readonly p: number; readonly q: number } => {
    let pSum = 1
    let qSum = (nu4Sq - 1) / z8
    let pTerm = 1
    let qTerm = qSum
    for (let m = 1; m <= 10; m += 1) {
      const k1 = 2 * m - 1
      const k2 = 2 * m
      const pFactor = -((nu4Sq - (2 * k1 - 1) ** 2) * (nu4Sq - (2 * k2 - 1) ** 2)) / (k1 * k2)
      const nextP = pTerm * pFactor * inv8x2
      if (Math.abs(nextP) > Math.abs(pTerm)) break
      pTerm = nextP
      pSum += pTerm

      const q1 = 2 * m
      const q2 = 2 * m + 1
      const qFactor = -((nu4Sq - (2 * q1 - 1) ** 2) * (nu4Sq - (2 * q2 - 1) ** 2)) / (q1 * q2)
      const nextQ = qTerm * qFactor * inv8x2
      if (Math.abs(nextQ) > Math.abs(qTerm)) break
      qTerm = nextQ
      qSum += qTerm
      if (Math.abs(pTerm) < 1e-17 && Math.abs(qTerm) < 1e-17) break
    }
    return { p: pSum, q: qSum }
  }

  const pq0 = evalPQ(0)
  const pq1 = evalPQ(4)
  const pref = Math.sqrt(2 / (Math.PI * x))
  const chi0 = x - 0.25 * Math.PI
  const chi1 = x - 0.75 * Math.PI
  const c0 = Math.cos(chi0)
  const s0 = Math.sin(chi0)
  const c1 = Math.cos(chi1)
  const s1 = Math.sin(chi1)

  return {
    j0: pref * (pq0.p * c0 - pq0.q * s0),
    y0: pref * (pq0.p * s0 + pq0.q * c0),
    j1: pref * (pq1.p * c1 - pq1.q * s1),
    y1: pref * (pq1.p * s1 + pq1.q * c1),
  }
}

// Small-x exact power series (0 < x <= 4, zero cancellation)
function besselJYSmall(x: number): BesselPairJY {
  const half = 0.5 * x
  const halfSq = half * half
  const logTerm = Math.log(half) + EULER_MASCHERONI_GAMMA
  let j0 = 1
  let j1 = half
  let y0Series = 0
  let y1Series = -0.5 * half
  let term0 = 1
  let harmonic = 0
  for (let k = 1; k <= 24; k += 1) {
    term0 = (-term0 * halfSq) / (k * k)
    harmonic += 1 / k
    j0 += term0
    y0Series -= term0 * harmonic
    const term1 = (term0 * half) / (k + 1)
    j1 += term1
    y1Series -= term1 * (harmonic + 0.5 / (k + 1))
    if (Math.abs(term0) < 1e-18 && Math.abs(term1) < 1e-18) break
  }
  const twoOverPi = 2 / Math.PI
  return {
    j0,
    j1,
    y0: twoOverPi * (logTerm * j0 + y0Series),
    y1: twoOverPi * (logTerm * j1 - 1 / x + y1Series),
  }
}

// Intermediate-x (4 < x < 18): Miller's downward recurrence for J_n + Neumann's series for Y_0, Y_1
// (zero catastrophic cancellation, completely independent of the Wronskian!)
function besselJYMillerNeumann(x: number): BesselPairJY {
  const topOrder = Math.ceil(x) + 46
  const values = new Float64Array(topOrder + 2)
  values[topOrder] = 1e-150
  values[topOrder + 1] = 0
  for (let n = topOrder; n >= 1; n -= 1) {
    values[n - 1] = ((2 * n) / x) * values[n]! - values[n + 1]!
  }
  // Normalize via exact Neumann identity J_0(x) + 2 sum_{k>=1} J_{2k}(x) = 1
  let normSum = values[0]!
  for (let k = 2; k <= topOrder; k += 2) {
    normSum += 2 * values[k]!
  }
  if (!Number.isFinite(normSum) || Math.abs(normSum) === 0) {
    throw new Error(`Miller Bessel normalization failed at x = ${x}`)
  }
  const invNorm = 1 / normSum
  for (let n = 0; n <= topOrder; n += 1) {
    values[n] = values[n]! * invNorm
  }
  const j0 = values[0]!
  const j1 = values[1]!

  // Exact Neumann series for Y_0(x) and Y_1(x) = -Y_0'(x)
  let sumEven = 0
  let sumOdd = 0
  for (let m = 1; 2 * m + 1 <= topOrder; m += 1) {
    const sign = m % 2 === 1 ? 1 : -1
    sumEven += (sign / m) * values[2 * m]!
    // Y_1 = (2/pi) * [(ln(x/2) + gamma - 1) J_1 - J_0/x + sum_{m>=1} (-1)^{m-1} ((2m+1)/(m(m+1))) J_{2m+1}]
    sumOdd += (sign * (2 * m + 1)) / (m * (m + 1)) * values[2 * m + 1]!
  }
  const logTerm = Math.log(0.5 * x) + EULER_MASCHERONI_GAMMA
  const twoOverPi = 2 / Math.PI
  const y0 = twoOverPi * (logTerm * j0 + 2 * sumEven)
  const y1 = twoOverPi * ((logTerm - 1) * j1 - j0 / x + sumOdd)
  return { j0, j1, y0, y1 }
}

export function evaluateBesselJY(x: number): BesselPairJY {
  if (!Number.isFinite(x) || x <= 0) {
    throw new Error(`evaluateBesselJY requires finite positive x, received ${x}`)
  }
  if (x <= 4) return besselJYSmall(x)
  if (x < 18) return besselJYMillerNeumann(x)
  return besselJYAsymptotic(x)
}

interface ScaledModifiedBesselPairIK {
  readonly expNegX_I0: number
  readonly expNegX_I1: number
  readonly expPosX_K0: number
  readonly expPosX_K1: number
}

// Overflow-free scaled modified Bessel functions: e^{-x} I_0(x), e^{-x} I_1(x), e^x K_0(x), e^x K_1(x)
export function evaluateScaledModifiedBesselIK(x: number): ScaledModifiedBesselPairIK {
  if (!Number.isFinite(x) || x <= 0) {
    throw new Error(`evaluateScaledModifiedBesselIK requires finite positive x, received ${x}`)
  }

  // 1. e^{-x} I_0(x) and e^{-x} I_1(x)
  let expNegX_I0: number
  let expNegX_I1: number
  if (x <= 18) {
    // Strictly positive non-alternating series scaled by e^{-x}
    const half = 0.5 * x
    const halfSq = half * half
    let s0 = 1
    let s1 = half
    let term = 1
    for (let k = 1; k <= 64; k += 1) {
      term = (term * halfSq) / (k * k)
      s0 += term
      s1 += (term * half) / (k + 1)
      if (term < 1e-18 * s0) break
    }
    const scale = Math.exp(-x)
    expNegX_I0 = s0 * scale
    expNegX_I1 = s1 * scale
  } else {
    // Exact Hankel asymptotic expansion for e^{-x} I_nu(x) (x > 18 -> 15+ digits exact)
    const evalI = (nu4Sq: number): number => {
      let sum = 1
      let term = 1
      for (let k = 1; k <= 18; k += 1) {
        const next = (-term * (nu4Sq - (2 * k - 1) ** 2)) / (k * 8 * x)
        if (Math.abs(next) > Math.abs(term)) break
        term = next
        sum += term
        if (Math.abs(term) < 1e-17) break
      }
      return sum / Math.sqrt(2 * Math.PI * x)
    }
    expNegX_I0 = evalI(0)
    expNegX_I1 = evalI(4)
  }

  // 2. e^{x} K_0(x) and e^{x} K_1(x)
  let expPosX_K0: number
  let expPosX_K1: number
  if (x <= 2.0) {
    // Exact convergent series for x <= 2.0 (15.8 digits exact, zero cancellation):
    //   K_0(x) = -(ln(x/2) + gamma) I_0(x) + sum_{k>=1} ((x/2)^{2k} / (k!)^2) H_k
    //   K_1(x) = 1/x + (ln(x/2) + gamma) I_1(x) - (1/2) sum_{m>=0} ((x/2)^{2m+1} / (m!(m+1)!)) (H_m + H_{m+1})
    const half = 0.5 * x
    const halfSq = half * half
    const logTerm = Math.log(half) + EULER_MASCHERONI_GAMMA
    let i0 = 1
    let i1 = half
    let k0Series = 0
    // m = 0 term of K_1 series: -(1/2) * (x/2) * (H_0 + H_1) = -(1/2) * half * 1
    let k1Series = -0.5 * half
    let term0 = 1
    let harmonic = 0
    for (let k = 1; k <= 24; k += 1) {
      const harmonicPrev = harmonic
      harmonic += 1 / k
      term0 = (term0 * halfSq) / (k * k)
      i0 += term0
      k0Series += term0 * harmonic
      // For m = k, term1 = (x/2)^{2k+1} / (k! (k+1)!) = term0 * half / (k + 1), H_m + H_{m+1} = 2*H_k + 1/(k+1)
      const term1 = (term0 * half) / (k + 1)
      i1 += term1
      k1Series -= 0.5 * term1 * (2 * harmonic + 1 / (k + 1))
      if (harmonicPrev >= 0 && term0 < 1e-18 && term1 < 1e-18) break
    }
    const k0 = -logTerm * i0 + k0Series
    const k1 = 1 / x + logTerm * i1 + k1Series
    const scale = Math.exp(x)
    expPosX_K0 = k0 * scale
    expPosX_K1 = k1 * scale
  } else if (x <= 24) {
    // Strictly positive Gauss-Legendre integral for e^x K_nu(x) (smooth at u=0 for x > 2.0):
    //   e^x K_0(x) = int_0^infty e^{-u^2} (2 / sqrt(2x + u^2)) du
    //   e^x K_1(x) = int_0^infty e^{-u^2} (2 (1 + u^2 / x) / sqrt(2x + u^2)) du
    const panels: readonly (readonly [number, number])[] = [
      [0, 2.5],
      [2.5, 7.5],
    ]
    let acc0 = 0
    let acc1 = 0
    for (const [lo, hi] of panels) {
      const mid = 0.5 * (lo + hi)
      const halfSpan = 0.5 * (hi - lo)
      for (let i = 0; i < 32; i += 1) {
        const u = mid + halfSpan * GAUSS_LEGENDRE_32.nodes[i]!
        const w = halfSpan * GAUSS_LEGENDRE_32.weights[i]!
        const u2 = u * u
        const gauss = Math.exp(-u2)
        const base = (2 * gauss) / Math.sqrt(2 * x + u2)
        acc0 += w * base
        acc1 += w * base * (1 + u2 / x)
      }
    }
    expPosX_K0 = acc0
    expPosX_K1 = acc1
  } else {
    // Exact Hankel asymptotic expansion for e^x K_nu(x) (x > 24 -> 15+ digits exact)
    const evalK = (nu4Sq: number): number => {
      let sum = 1
      let term = 1
      for (let k = 1; k <= 18; k += 1) {
        const next = (term * (nu4Sq - (2 * k - 1) ** 2)) / (k * 8 * x)
        if (Math.abs(next) > Math.abs(term)) break
        term = next
        sum += term
        if (Math.abs(term) < 1e-17) break
      }
      return sum * Math.sqrt(Math.PI / (2 * x))
    }
    expPosX_K0 = evalK(0)
    expPosX_K1 = evalK(4)
  }

  return { expNegX_I0, expNegX_I1, expPosX_K0, expPosX_K1 }
}

// =================================================================================================
// PART A.2: EXACT WARPED AdS_5 BESSEL KK EIGENVALUES & SPECTRAL DETERMINANT CROSS-CHECKS
// =================================================================================================

export type OrbifoldBoundaryCondition = '(+,+)' | '(-,+)' | '(+,-)' | '(-,-)'

// Exact warped AdS_5 boundary-condition equation F_BC(x; epsilon) = 0 (rescaled to avoid overflow):
//   (+,+): J_0(x*eps) Y_0(x) - Y_0(x*eps) J_0(x) = 0  =>  J_0(x) - (J_0(x*eps) / Y_0(x*eps)) Y_0(x) = 0
//   (-,+): J_1(x*eps) Y_0(x) - Y_1(x*eps) J_0(x) = 0  =>  J_0(x) - (J_1(x*eps) / Y_1(x*eps)) Y_0(x) = 0
//   (+,-): J_0(x*eps) Y_1(x) - Y_0(x*eps) J_1(x) = 0  =>  J_1(x) - (J_0(x*eps) / Y_0(x*eps)) Y_1(x) = 0
//   (-,-): J_1(x*eps) Y_1(x) - Y_1(x*eps) J_1(x) = 0  =>  J_1(x) - (J_1(x*eps) / Y_1(x*eps)) Y_1(x) = 0
function evaluateWarpedQuantizationFunction(
  x: number,
  epsilon: number,
  boundaryCondition: OrbifoldBoundaryCondition,
): number {
  const ir = evaluateBesselJY(x)
  const uvX = x * epsilon
  const uv = evaluateBesselJY(uvX)
  if (boundaryCondition === '(+,+)') {
    return uv.j0 * ir.y0 - uv.y0 * ir.j0
  }
  if (boundaryCondition === '(-,+)') {
    // Multiply by uvX so Y_1(uvX) ~ -2/(pi uvX) stays O(1) even when epsilon = 6e-15!
    return uvX * (uv.j1 * ir.y0 - uv.y1 * ir.j0)
  }
  if (boundaryCondition === '(+,-)') {
    return uv.j0 * ir.y1 - uv.y0 * ir.j1
  }
  return uvX * (uv.j1 * ir.y1 - uv.y1 * ir.j1)
}

function bisectRootStrict(
  fn: (x: number) => number,
  leftStart: number,
  rightStart: number,
  tolerance = 1e-13,
): number {
  let lo = leftStart
  let hi = rightStart
  let fLo = fn(lo)
  const fHi = fn(hi)
  if (fLo === 0) return lo
  if (fHi === 0) return hi
  if (fLo * fHi > 0) {
    throw new Error(
      `Root bracket failed on [${leftStart}, ${rightStart}]: f(lo)=${fLo}, f(hi)=${fHi}`,
    )
  }
  for (let iter = 0; iter < 64; iter += 1) {
    const mid = 0.5 * (lo + hi)
    const fMid = fn(mid)
    if (fMid === 0 || hi - lo < tolerance * Math.max(1, mid)) return mid
    if (fLo * fMid <= 0) {
      hi = mid
    } else {
      lo = mid
      fLo = fMid
    }
  }
  return 0.5 * (lo + hi)
}

// Compute the exact first modeCount positive warped KK eigenvalues x_n = m_n / T for a given
// orbifold boundary condition and warp factor epsilon = exp(-k*pi*R)
export function computeWarpedKkEigenvalues(
  modeCount: number,
  epsilon: number,
  boundaryCondition: OrbifoldBoundaryCondition,
): Float64Array {
  const roots = new Float64Array(modeCount)
  const fn = (x: number): number => evaluateWarpedQuantizationFunction(x, epsilon, boundaryCondition)
  const step = 0.35 * (1 / (1 - epsilon))
  // Scan deterministically from small positive x to catch the light (+,-) mode x_0 ~ sqrt(2/(k*pi*R))
  let xPrev = boundaryCondition === '(+,-)' ? 0.02 : 0.25
  let fPrev = fn(xPrev)
  let found = 0

  while (found < modeCount) {
    const xNext = xPrev + step
    const fNext = fn(xNext)
    if (fPrev * fNext <= 0) {
      roots[found] = bisectRootStrict(fn, xPrev, xNext)
      found += 1
    }
    xPrev = xNext
    fPrev = fNext
    if (xPrev > (modeCount + 12) * Math.PI / (1 - epsilon)) {
      throw new Error(
        `Failed to find ${modeCount} warped KK roots for ${boundaryCondition} (found ${found})`,
      )
    }
  }
  return roots
}

// Exact closed-form analytical ratio (1/2) ln(D_{+,+}(u) / D_{-,+}(u)) from modified Bessel Wronskians:
//   D_{+,+}(u) = [K_0(u*eps) I_0(u) - I_0(u*eps) K_0(u)] / (k*pi*R)
//   D_{-,+}(u) = u*eps * [K_1(u*eps) I_0(u) + I_1(u*eps) K_0(u)]
// Using scaled functions e^{-x} I_nu and e^x K_nu so e^{u(1-eps)} cancels analytically (ZERO overflow!)
function evaluateAnalyticLogDetRatioPlusPlusOverMinusPlus(
  u: number,
  epsilon: number,
  warpLengthKPiR: number,
): number {
  const uEps = u * epsilon
  const bIr = evaluateScaledModifiedBesselIK(u)
  const bUv = evaluateScaledModifiedBesselIK(uEps)
  const damp = Math.exp(-2 * u * (1 - epsilon))
  const numScaled = bUv.expPosX_K0 * bIr.expNegX_I0 - damp * bUv.expNegX_I0 * bIr.expPosX_K0
  const denScaled =
    warpLengthKPiR *
    uEps *
    (bUv.expPosX_K1 * bIr.expNegX_I0 + damp * bUv.expNegX_I1 * bIr.expPosX_K0)
  if (!(numScaled > 0) || !(denScaled > 0)) {
    throw new Error(`Invalid modified Bessel determinant ratio at u=${u}, eps=${epsilon}`)
  }
  return 0.5 * Math.log(numScaled / denScaled)
}

// Exact analytical logarithmic derivative u d/du [(1/2) ln(D_{+,+}(u) / D_{-,+}(u))] via central
// Richardson finite difference of the exact Bessel Wronskian (used to cross-check direct KK sum
// sum_{n=1}^N [u^2/(u^2 + x_{n,++}^2) - u^2/(u^2 + x_{n,-+}^2)] -> -1/2 as u*eps -> infinity!)
function evaluateAnalyticUvLogSlopePlusPlusOverMinusPlus(
  u: number,
  epsilon: number,
  warpLengthKPiR: number,
): number {
  const h = 1e-4 * u
  const fP1 = evaluateAnalyticLogDetRatioPlusPlusOverMinusPlus(u + h, epsilon, warpLengthKPiR)
  const fM1 = evaluateAnalyticLogDetRatioPlusPlusOverMinusPlus(u - h, epsilon, warpLengthKPiR)
  const fP2 = evaluateAnalyticLogDetRatioPlusPlusOverMinusPlus(u + 0.5 * h, epsilon, warpLengthKPiR)
  const fM2 = evaluateAnalyticLogDetRatioPlusPlusOverMinusPlus(u - 0.5 * h, epsilon, warpLengthKPiR)
  const d1 = (fP1 - fM1) / (2 * h)
  const d2 = (fP2 - fM2) / h
  return u * ((4 * d2 - d1) / 3)
}

// =================================================================================================
// PART A.3: TWO-LOOP MACHACEK-VAUGHN RGE ENGINE (EXACT PDG 5-FLAVOR TOP DECOUPLING)
// =================================================================================================

interface GaugeMultipletSpec {
  readonly label: string
  readonly multiplicity: number
  readonly isScalar: boolean
  readonly dimensions: readonly [number, number, number]
  readonly dynkinIndices: readonly [number, number, number]
  readonly quadraticCasimirs: readonly [number, number, number]
}

interface GaugeBetaCoefficients {
  readonly oneLoop: readonly [number, number, number]
  readonly twoLoop: readonly [
    readonly [number, number, number],
    readonly [number, number, number],
    readonly [number, number, number],
  ]
}

interface CoupledRgeState {
  readonly inverseAlpha1: number
  readonly inverseAlpha2: number
  readonly inverseAlpha3: number
  readonly yukawaTop: number
  readonly yukawaBottom: number
  readonly yukawaTau: number
}

function hyperchargeIndexNorm(hyperchargeY: number): number {
  return (1 / PHYSICAL_ANCHORS.hyperchargeNormalizationK1) * hyperchargeY * hyperchargeY
}

function makeGaugeMultiplet(
  label: string,
  multiplicity: number,
  isScalar: boolean,
  colorDimension: 1 | 3 | 8,
  weakDimension: 1 | 2 | 3,
  hyperchargeY: number,
): GaugeMultipletSpec {
  const colorDynkin = colorDimension === 1 ? 0 : colorDimension === 3 ? 0.5 : 3
  const colorCasimir = colorDimension === 1 ? 0 : colorDimension === 3 ? 4 / 3 : 3
  const weakDynkin = weakDimension === 1 ? 0 : weakDimension === 2 ? 0.5 : 2
  const weakCasimir = weakDimension === 1 ? 0 : weakDimension === 2 ? 3 / 4 : 2
  const hyper = hyperchargeIndexNorm(hyperchargeY)
  return {
    label,
    multiplicity,
    isScalar,
    dimensions: [1, weakDimension, colorDimension],
    dynkinIndices: [hyper, weakDynkin, colorDynkin],
    quadraticCasimirs: [hyper, weakCasimir, colorCasimir],
  }
}

function computeTwoLoopGaugeBetas(
  extraMultiplets: readonly GaugeMultipletSpec[],
  completeGenerations = 3,
  higgsDoubletCount = 1,
): GaugeBetaCoefficients {
  const multiplets: GaugeMultipletSpec[] = [
    makeGaugeMultiplet('Q_L', completeGenerations, false, 3, 2, 1 / 6),
    makeGaugeMultiplet('u_R_c', completeGenerations, false, 3, 1, -2 / 3),
    makeGaugeMultiplet('d_R_c', completeGenerations, false, 3, 1, 1 / 3),
    makeGaugeMultiplet('L_L', completeGenerations, false, 1, 2, -0.5),
    makeGaugeMultiplet('e_R_c', completeGenerations, false, 1, 1, 1),
  ]
  if (higgsDoubletCount > 0) {
    multiplets.push(makeGaugeMultiplet('H_SM', higgsDoubletCount, true, 1, 2, 0.5))
  }
  for (const extra of extraMultiplets) multiplets.push(extra)

  const adjointCasimirs: readonly [number, number, number] = [0, 2, 3]
  const oneLoop: [number, number, number] = [0, 0, 0]
  const twoLoop: [
    [number, number, number],
    [number, number, number],
    [number, number, number],
  ] = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]

  for (let g = 0; g < 3; g += 1) {
    const ca = adjointCasimirs[g]!
    oneLoop[g] = -(11 / 3) * ca
    twoLoop[g]![g] = -(34 / 3) * ca * ca
  }

  for (const m of multiplets) {
    const totalDim = m.dimensions[0] * m.dimensions[1] * m.dimensions[2]
    for (let g = 0; g < 3; g += 1) {
      const otherFactor = m.multiplicity * (totalDim / m.dimensions[g]!)
      const effDynkin = otherFactor * m.dynkinIndices[g]!
      const ca = adjointCasimirs[g]!
      const cf = m.quadraticCasimirs[g]!
      if (m.isScalar) {
        oneLoop[g] = oneLoop[g]! + (1 / 3) * effDynkin
        twoLoop[g]![g] = twoLoop[g]![g]! + effDynkin * ((2 / 3) * ca + 4 * cf)
      } else {
        oneLoop[g] = oneLoop[g]! + (2 / 3) * effDynkin
        twoLoop[g]![g] = twoLoop[g]![g]! + effDynkin * ((10 / 3) * ca + 2 * cf)
      }
      for (let h = 0; h < 3; h += 1) {
        if (h === g) continue
        twoLoop[g]![h] =
          twoLoop[g]![h]! + (m.isScalar ? 4 : 2) * effDynkin * m.quadraticCasimirs[h]!
      }
    }
  }
  return { oneLoop, twoLoop }
}

// Exact PDG MS-bar 5-flavor neutral-current top-quark decoupling between M_Z and m_t(m_t):
// Delta b_{1,2,3}^top = 2/3, exact b_em^(5f) = (5/3) b_1^(5f) + b_2^(5f) = 17/9,
// exact B_33^(5f) = -116/3, exact (5/3) B_13^(5f) + B_23^(5f) = 176/9.
function buildPdgMsBar5fBetas(sm6f: GaugeBetaCoefficients): GaugeBetaCoefficients {
  const deltaOneLoopTop: readonly [number, number, number] = [2 / 3, 2 / 3, 2 / 3]
  const deltaTwoLoopTop: readonly [
    readonly [number, number, number],
    readonly [number, number, number],
    readonly [number, number, number],
  ] = [
    [257 / 600, 3 / 40, 8 / 3],
    [1 / 40, 49 / 8, 8 / 3],
    [1 / 3, 1, 38 / 3],
  ]
  return {
    oneLoop: [
      sm6f.oneLoop[0] - deltaOneLoopTop[0],
      sm6f.oneLoop[1] - deltaOneLoopTop[1],
      sm6f.oneLoop[2] - deltaOneLoopTop[2],
    ],
    twoLoop: [
      [
        sm6f.twoLoop[0][0] - deltaTwoLoopTop[0][0],
        sm6f.twoLoop[0][1] - deltaTwoLoopTop[0][1],
        sm6f.twoLoop[0][2] - deltaTwoLoopTop[0][2],
      ],
      [
        sm6f.twoLoop[1][0] - deltaTwoLoopTop[1][0],
        sm6f.twoLoop[1][1] - deltaTwoLoopTop[1][1],
        sm6f.twoLoop[1][2] - deltaTwoLoopTop[1][2],
      ],
      [
        sm6f.twoLoop[2][0] - deltaTwoLoopTop[2][0],
        sm6f.twoLoop[2][1] - deltaTwoLoopTop[2][1],
        sm6f.twoLoop[2][2] - deltaTwoLoopTop[2][2],
      ],
    ],
  }
}

const SM_6F_BETAS = computeTwoLoopGaugeBetas([], 3, 1)
const SM_5F_BETAS = buildPdgMsBar5fBetas(SM_6F_BETAS)

const BENCHMARK_SPLIT_ADJOINT_EXTRA: readonly GaugeMultipletSpec[] = [
  makeGaugeMultiplet('W_triplet_weyl', 1.0, false, 1, 3, 0),
  makeGaugeMultiplet('H_doublet_dirac', 2.0, false, 1, 2, 0.5),
  makeGaugeMultiplet('H_second_doublet_scalar', 1.0, true, 1, 2, 0.5),
  makeGaugeMultiplet('G_octet_weyl', 1.0, false, 8, 1, 0),
]
const BENCHMARK_SPLIT_ADJOINT_BETAS = computeTwoLoopGaugeBetas(BENCHMARK_SPLIT_ADJOINT_EXTRA, 3, 1)

function buildRgeInitialStateAtZ(
  fineStructureInverseAtZ: number,
  weakMixingSinSquaredAtZ: number,
  strongCouplingAtZ: number,
): CoupledRgeState {
  const inverseAlpha1 =
    (1 / PHYSICAL_ANCHORS.hyperchargeNormalizationK1) *
    (1 - weakMixingSinSquaredAtZ) *
    fineStructureInverseAtZ
  const inverseAlpha2 = weakMixingSinSquaredAtZ * fineStructureInverseAtZ
  const inverseAlpha3 = 1 / strongCouplingAtZ
  const vOverSqrt2 = PHYSICAL_ANCHORS.electroweakVacuumExpectationGeV / Math.SQRT2
  return {
    inverseAlpha1,
    inverseAlpha2,
    inverseAlpha3,
    yukawaTop: PHYSICAL_ANCHORS.topMsBarAtTopGeV / vOverSqrt2,
    yukawaBottom: PHYSICAL_ANCHORS.bottomMsBarAtZGeV / vOverSqrt2,
    yukawaTau: PHYSICAL_ANCHORS.tauMassAtZGeV / vOverSqrt2,
  }
}

function integrateRgeRk4Checked(
  startState: CoupledRgeState,
  deltaLogScale: number,
  betas: GaugeBetaCoefficients,
  includeTopYukawa: boolean,
  includeTwoLoop: boolean,
  stepCount: number,
): CoupledRgeState {
  if (Math.abs(deltaLogScale) < 1e-15 || stepCount <= 0) return startState

  const derivative = (state: CoupledRgeState): CoupledRgeState => {
    if (
      !Number.isFinite(state.inverseAlpha1) ||
      !Number.isFinite(state.inverseAlpha2) ||
      !Number.isFinite(state.inverseAlpha3) ||
      state.inverseAlpha1 <= 0 ||
      state.inverseAlpha2 <= 0 ||
      state.inverseAlpha3 <= 0
    ) {
      throw new Error(
        `Non-positive or non-finite inverse gauge coupling in RGE: [${state.inverseAlpha1}, ${state.inverseAlpha2}, ${state.inverseAlpha3}]`,
      )
    }
    const yt = includeTopYukawa ? state.yukawaTop : 0
    const yb = state.yukawaBottom
    const ytau = state.yukawaTau
    const yt2 = yt * yt
    const yb2 = yb * yb
    const ytau2 = ytau * ytau
    const invA: readonly [number, number, number] = [
      state.inverseAlpha1,
      state.inverseAlpha2,
      state.inverseAlpha3,
    ]
    const g1Sq = (4 * Math.PI) / invA[0]
    const g2Sq = (4 * Math.PI) / invA[1]
    const g3Sq = (4 * Math.PI) / invA[2]

    const yukawaFeedback: readonly [number, number, number] = [
      (17 / 10) * yt2 + 0.5 * yb2 + 1.5 * ytau2,
      1.5 * yt2 + 1.5 * yb2 + 0.5 * ytau2,
      2 * yt2 + 2 * yb2,
    ]

    const dInvA: [number, number, number] = [0, 0, 0]
    for (let g = 0; g < 3; g += 1) {
      let twoLoopSum = 0
      if (includeTwoLoop) {
        for (let h = 0; h < 3; h += 1) {
          twoLoopSum += betas.twoLoop[g]![h]! / invA[h]!
        }
      }
      dInvA[g] =
        -betas.oneLoop[g]! / (2 * Math.PI) -
        (includeTwoLoop ? twoLoopSum / (8 * Math.PI * Math.PI) : 0) +
        (includeTwoLoop ? yukawaFeedback[g]! / (32 * Math.PI * Math.PI * Math.PI) : 0)
    }

    const oneLoopY = 1 / (16 * Math.PI * Math.PI)
    const yTrace = 3 * yt2 + 3 * yb2 + ytau2
    return {
      inverseAlpha1: dInvA[0],
      inverseAlpha2: dInvA[1],
      inverseAlpha3: dInvA[2],
      yukawaTop: !includeTopYukawa
        ? 0
        : state.yukawaTop *
          oneLoopY *
          (1.5 * yt2 - 1.5 * yb2 + yTrace - (17 / 20) * g1Sq - (9 / 4) * g2Sq - 8 * g3Sq),
      yukawaBottom:
        state.yukawaBottom *
        oneLoopY *
        (1.5 * yb2 - 1.5 * yt2 + yTrace - 0.25 * g1Sq - (9 / 4) * g2Sq - 8 * g3Sq),
      yukawaTau:
        state.yukawaTau * oneLoopY * (1.5 * ytau2 + yTrace - (9 / 4) * g1Sq - (9 / 4) * g2Sq),
    }
  }

  const addScaled = (base: CoupledRgeState, slope: CoupledRgeState, f: number): CoupledRgeState => ({
    inverseAlpha1: base.inverseAlpha1 + f * slope.inverseAlpha1,
    inverseAlpha2: base.inverseAlpha2 + f * slope.inverseAlpha2,
    inverseAlpha3: base.inverseAlpha3 + f * slope.inverseAlpha3,
    yukawaTop: base.yukawaTop + f * slope.yukawaTop,
    yukawaBottom: base.yukawaBottom + f * slope.yukawaBottom,
    yukawaTau: base.yukawaTau + f * slope.yukawaTau,
  })

  let current = startState
  const h = deltaLogScale / stepCount
  for (let step = 0; step < stepCount; step += 1) {
    const k1 = derivative(current)
    const k2 = derivative(addScaled(current, k1, 0.5 * h))
    const k3 = derivative(addScaled(current, k2, 0.5 * h))
    const k4 = derivative(addScaled(current, k3, h))
    current = {
      inverseAlpha1:
        current.inverseAlpha1 +
        (h / 6) * (k1.inverseAlpha1 + 2 * k2.inverseAlpha1 + 2 * k3.inverseAlpha1 + k4.inverseAlpha1),
      inverseAlpha2:
        current.inverseAlpha2 +
        (h / 6) * (k1.inverseAlpha2 + 2 * k2.inverseAlpha2 + 2 * k3.inverseAlpha2 + k4.inverseAlpha2),
      inverseAlpha3:
        current.inverseAlpha3 +
        (h / 6) * (k1.inverseAlpha3 + 2 * k2.inverseAlpha3 + 2 * k3.inverseAlpha3 + k4.inverseAlpha3),
      yukawaTop:
        current.yukawaTop +
        (h / 6) * (k1.yukawaTop + 2 * k2.yukawaTop + 2 * k3.yukawaTop + k4.yukawaTop),
      yukawaBottom:
        current.yukawaBottom +
        (h / 6) * (k1.yukawaBottom + 2 * k2.yukawaBottom + 2 * k3.yukawaBottom + k4.yukawaBottom),
      yukawaTau:
        current.yukawaTau +
        (h / 6) * (k1.yukawaTau + 2 * k2.yukawaTau + 2 * k3.yukawaTau + k4.yukawaTau),
    }
  }
  return current
}

function evolveToScaleRk4(
  fineStructureInverseAtZ: number,
  weakMixingSinSquaredAtZ: number,
  strongCouplingAtZ: number,
  targetScaleGeV: number,
  thresholdScaleGeV: number,
  aboveThresholdBetas: GaugeBetaCoefficients,
  includeTwoLoop: boolean,
  stepsPerDecade = 64,
): CoupledRgeState {
  const zMass = PHYSICAL_ANCHORS.zBosonMassGeV
  const topMass = PHYSICAL_ANCHORS.topMsBarAtTopGeV
  const stepsFor = (lo: number, hi: number): number =>
    Math.max(16, Math.ceil(Math.abs(Math.log10(hi / lo)) * stepsPerDecade))

  let state = buildRgeInitialStateAtZ(
    fineStructureInverseAtZ,
    weakMixingSinSquaredAtZ,
    strongCouplingAtZ,
  )
  state = integrateRgeRk4Checked(
    state,
    Math.log(topMass / zMass),
    SM_5F_BETAS,
    false,
    includeTwoLoop,
    stepsFor(zMass, topMass),
  )
  if (includeTwoLoop) {
    const a3Five = 1 / state.inverseAlpha3
    const a3Six = a3Five * (1 - (11 / 72) * Math.pow(a3Five / Math.PI, 2))
    state = { ...state, inverseAlpha3: 1 / a3Six }
  }
  if (targetScaleGeV <= thresholdScaleGeV) {
    return integrateRgeRk4Checked(
      state,
      Math.log(targetScaleGeV / topMass),
      SM_6F_BETAS,
      true,
      includeTwoLoop,
      stepsFor(topMass, targetScaleGeV),
    )
  }
  state = integrateRgeRk4Checked(
    state,
    Math.log(thresholdScaleGeV / topMass),
    SM_6F_BETAS,
    true,
    includeTwoLoop,
    stepsFor(topMass, thresholdScaleGeV),
  )
  return integrateRgeRk4Checked(
    state,
    Math.log(targetScaleGeV / thresholdScaleGeV),
    aboveThresholdBetas,
    true,
    includeTwoLoop,
    stepsFor(thresholdScaleGeV, targetScaleGeV),
  )
}

function computeProtonLifetimeYears(
  gutScaleGeV: number,
  inverseAlphaUnified: number,
): { readonly conservativeYears: number; readonly jlqcdYears: number } {
  const gGut = Math.sqrt((4 * Math.PI) / inverseAlphaUnified)
  const effScale = gutScaleGeV / gGut
  const conservativeYears =
    PHYSICAL_ANCHORS.superKamiokandeProtonLifetimeYears *
    Math.pow(effScale / PHYSICAL_ANCHORS.superKamiokandeReferenceScaleGeV, 4)

  const mp = PHYSICAL_ANCHORS.protonMassGeV
  const mpi = PHYSICAL_ANCHORS.neutralPionMassGeV
  const phaseSpace = Math.pow(1 - (mpi * mpi) / (mp * mp), 2)
  const chiral = 2 * Math.pow(1 + 0.9481, 2)
  const matSq =
    PHYSICAL_ANCHORS.jlqcdProtonMatrixElementGeV2 * PHYSICAL_ANCHORS.jlqcdProtonMatrixElementGeV2
  const renSq =
    PHYSICAL_ANCHORS.protonRenormalizationFactor * PHYSICAL_ANCHORS.protonRenormalizationFactor
  const widthGeV =
    (mp / (32 * Math.PI)) *
    phaseSpace *
    (Math.pow(gGut, 4) / (4 * Math.pow(gutScaleGeV, 4))) *
    renSq *
    chiral *
    matSq
  const jlqcdYears =
    PHYSICAL_ANCHORS.hbarGeVSeconds / (widthGeV * PHYSICAL_ANCHORS.secondsPerJulianYear)
  return { conservativeYears, jlqcdYears }
}

interface RgeTrajectoryNode {
  readonly log10Scale: number
  readonly state: CoupledRgeState
}

interface RgeTrajectorySegmentInfo {
  readonly betas: GaugeBetaCoefficients
  readonly includeTopYukawa: boolean
}

function buildRgeTrajectorySinglePass(
  fineStructureInverseAtZ: number,
  weakMixingSinSquaredAtZ: number,
  strongCouplingAtZ: number,
  upperLog10: number,
  thresholdScaleGeV: number,
  aboveThresholdBetas: GaugeBetaCoefficients,
  includeTwoLoop: boolean,
  stepsPerDecade = 24,
): {
  readonly nodes: readonly RgeTrajectoryNode[]
  readonly segmentInfo: readonly RgeTrajectorySegmentInfo[]
} {
  const zMass = PHYSICAL_ANCHORS.zBosonMassGeV
  const topMass = PHYSICAL_ANCHORS.topMsBarAtTopGeV
  const upperGeV = Math.pow(10, upperLog10)
  const nodes: RgeTrajectoryNode[] = []
  const segmentInfo: RgeTrajectorySegmentInfo[] = []

  let current = buildRgeInitialStateAtZ(
    fineStructureInverseAtZ,
    weakMixingSinSquaredAtZ,
    strongCouplingAtZ,
  )
  let currentLog10 = Math.log10(zMass)
  nodes.push({ log10Scale: currentLog10, state: current })

  const advanceTo = (
    targetGeV: number,
    betas: GaugeBetaCoefficients,
    includeTopYukawa: boolean,
  ): void => {
    const targetLog10 = Math.log10(targetGeV)
    if (targetLog10 <= currentLog10 + 1e-14) return
    const span = targetLog10 - currentLog10
    const count = Math.max(4, Math.ceil(span * stepsPerDecade))
    const dLog10 = span / count
    const dLn = dLog10 * Math.LN10
    for (let i = 0; i < count; i += 1) {
      current = integrateRgeRk4Checked(current, dLn, betas, includeTopYukawa, includeTwoLoop, 1)
      currentLog10 += dLog10
      nodes.push({ log10Scale: currentLog10, state: current })
      segmentInfo.push({ betas, includeTopYukawa })
    }
  }

  advanceTo(Math.min(topMass, upperGeV), SM_5F_BETAS, false)
  if (upperGeV > topMass) {
    if (includeTwoLoop) {
      const a3Five = 1 / current.inverseAlpha3
      const a3Six = a3Five * (1 - (11 / 72) * Math.pow(a3Five / Math.PI, 2))
      current = { ...current, inverseAlpha3: 1 / a3Six }
      nodes[nodes.length - 1] = { log10Scale: currentLog10, state: current }
    }
    advanceTo(Math.min(thresholdScaleGeV, upperGeV), SM_6F_BETAS, true)
  }
  if (upperGeV > thresholdScaleGeV) {
    advanceTo(upperGeV, aboveThresholdBetas, true)
  }
  return { nodes, segmentInfo }
}

export interface UnificationEvaluationResult {
  readonly deltaUnifResidual: number
  readonly bestGutScaleGeV: number
  readonly bulkInverseAlphaUnified: number
  readonly predictedSinSquaredThetaW: number
  readonly weakMixingPullBareSigma: number
  readonly weakMixingPullPropagatedSigma: number
  readonly weakMixingPropagatedUncertainty: number
  readonly impliedAlphaStrongAtZ: number
  readonly impliedAlphaStrongPullSigma: number
  readonly impliedFineStructureInverseAtZ: number
  readonly impliedFineStructurePullSigma: number
  readonly protonLifetimeConservativeYears: number
  readonly protonLifetimeJlqcdYears: number
  readonly passesSuperKamiokande: boolean
  readonly allThreeInsideOneSigmaBare: boolean
  readonly allThreeInsideOneSigmaPropagated: boolean
}

function evaluateThresholdUnificationScenario(
  thresholdScaleGeV: number,
  aboveThresholdBetas: GaugeBetaCoefficients,
  thresholdShift: readonly [number, number, number],
  includeTwoLoop = true,
): UnificationEvaluationResult {
  const [d1, d2, d3] = thresholdShift

  const spreadOf = (state: CoupledRgeState): number => {
    const e1 = state.inverseAlpha1 - d1
    const e2 = state.inverseAlpha2 - d2
    const e3 = state.inverseAlpha3 - d3
    return Math.max(e1, e2, e3) - Math.min(e1, e2, e3)
  }

  const traj = buildRgeTrajectorySinglePass(
    PHYSICAL_ANCHORS.fineStructureInverseAtZ,
    PHYSICAL_ANCHORS.weakMixingSinSquaredAtZ,
    PHYSICAL_ANCHORS.strongCouplingAtZ,
    19.2,
    thresholdScaleGeV,
    aboveThresholdBetas,
    includeTwoLoop,
    32,
  )
  let bestNodeIndex = 1
  let bestSpread = Number.POSITIVE_INFINITY
  for (let i = 0; i < traj.nodes.length; i += 1) {
    const node = traj.nodes[i]!
    if (node.log10Scale < 10.0) continue
    const sp = spreadOf(node.state)
    if (sp < bestSpread) {
      bestSpread = sp
      bestNodeIndex = i
    }
  }

  let solvedLog10 = traj.nodes[bestNodeIndex]!.log10Scale
  let solvedState = traj.nodes[bestNodeIndex]!.state
  let solvedSpread = bestSpread
  const golden = (Math.sqrt(5) - 1) / 2
  const segIndices: number[] = []
  if (bestNodeIndex > 0) segIndices.push(bestNodeIndex - 1)
  if (bestNodeIndex < traj.nodes.length - 1) segIndices.push(bestNodeIndex)

  for (const segIdx of segIndices) {
    const leftNode = traj.nodes[segIdx]!
    const rightNode = traj.nodes[segIdx + 1]!
    const meta = traj.segmentInfo[segIdx]!
    const spanLn = (rightNode.log10Scale - leftNode.log10Scale) * Math.LN10
    const evalFrac = (frac: number): { readonly spread: number; readonly state: CoupledRgeState } => {
      const st = integrateRgeRk4Checked(
        leftNode.state,
        frac * spanLn,
        meta.betas,
        meta.includeTopYukawa,
        includeTwoLoop,
        2,
      )
      return { spread: spreadOf(st), state: st }
    }
    let left = 0
    let right = 1
    let x1 = right - golden * (right - left)
    let x2 = left + golden * (right - left)
    let f1 = evalFrac(x1).spread
    let f2 = evalFrac(x2).spread
    for (let iter = 0; iter < 28; iter += 1) {
      if (f1 <= f2) {
        right = x2
        x2 = x1
        f2 = f1
        x1 = right - golden * (right - left)
        f1 = evalFrac(x1).spread
      } else {
        left = x1
        x1 = x2
        f1 = f2
        x2 = left + golden * (right - left)
        f2 = evalFrac(x2).spread
      }
    }
    const mid = 0.5 * (left + right)
    const fin = evalFrac(mid)
    if (fin.spread < solvedSpread) {
      solvedSpread = fin.spread
      solvedState = fin.state
      solvedLog10 = leftNode.log10Scale + mid * (rightNode.log10Scale - leftNode.log10Scale)
    }
  }

  const bestGutScaleGeV = Math.pow(10, solvedLog10)
  const bulkInverseAlphaUnified =
    ((solvedState.inverseAlpha1 - d1) +
      (solvedState.inverseAlpha2 - d2) +
      (solvedState.inverseAlpha3 - d3)) /
    3

  const solveWeakMixing = (
    alphaEmInv: number,
    alphaS: number,
  ): { readonly sin2W: number; readonly gutScaleGeV: number } => {
    const gap2Minus13 = (sin2Try: number): { readonly gap: number; readonly log10Cross: number } => {
      const t = buildRgeTrajectorySinglePass(
        alphaEmInv,
        sin2Try,
        alphaS,
        19.4,
        thresholdScaleGeV,
        aboveThresholdBetas,
        includeTwoLoop,
        16,
      )
      for (let i = 1; i < t.nodes.length; i += 1) {
        const leftNode = t.nodes[i - 1]!
        const rightNode = t.nodes[i]!
        if (rightNode.log10Scale < 5.0) continue
        const lVal = leftNode.state.inverseAlpha1 - d1 - (leftNode.state.inverseAlpha3 - d3)
        const rVal = rightNode.state.inverseAlpha1 - d1 - (rightNode.state.inverseAlpha3 - d3)
        if (lVal * rVal <= 0) {
          const meta = t.segmentInfo[i - 1]!
          const spanLn = (rightNode.log10Scale - leftNode.log10Scale) * Math.LN10
          let loF = 0
          let hiF = 1
          let loV = lVal
          for (let it = 0; it < 28; it += 1) {
            const midF = 0.5 * (loF + hiF)
            const st = integrateRgeRk4Checked(
              leftNode.state,
              midF * spanLn,
              meta.betas,
              meta.includeTopYukawa,
              includeTwoLoop,
              2,
            )
            const mv = st.inverseAlpha1 - d1 - (st.inverseAlpha3 - d3)
            if (loV * mv <= 0) hiF = midF
            else {
              loF = midF
              loV = mv
            }
          }
          const fCross = 0.5 * (loF + hiF)
          const st = integrateRgeRk4Checked(
            leftNode.state,
            fCross * spanLn,
            meta.betas,
            meta.includeTopYukawa,
            includeTwoLoop,
            2,
          )
          const bulk13 = 0.5 * (st.inverseAlpha1 - d1 + st.inverseAlpha3 - d3)
          return {
            gap: st.inverseAlpha2 - d2 - bulk13,
            log10Cross: leftNode.log10Scale + fCross * (rightNode.log10Scale - leftNode.log10Scale),
          }
        }
      }
      throw new Error(`No (1,3) gauge crossing found for sin^2(theta_W) = ${sin2Try}`)
    }

    let loW = 0.14
    let hiW = 0.34
    let loGap = gap2Minus13(loW).gap
    for (let it = 0; it < 30; it += 1) {
      const midW = 0.5 * (loW + hiW)
      const mg = gap2Minus13(midW).gap
      if (loGap * mg <= 0) hiW = midW
      else {
        loW = midW
        loGap = mg
      }
    }
    const sin2W = 0.5 * (loW + hiW)
    const fin = gap2Minus13(sin2W)
    return { sin2W, gutScaleGeV: Math.pow(10, fin.log10Cross) }
  }

  const centralSin2 = solveWeakMixing(
    PHYSICAL_ANCHORS.fineStructureInverseAtZ,
    PHYSICAL_ANCHORS.strongCouplingAtZ,
  )
  const plusAlphaS = solveWeakMixing(
    PHYSICAL_ANCHORS.fineStructureInverseAtZ,
    PHYSICAL_ANCHORS.strongCouplingAtZ + PHYSICAL_ANCHORS.strongCouplingSigmaAtZ,
  )
  const plusAlphaEm = solveWeakMixing(
    PHYSICAL_ANCHORS.fineStructureInverseAtZ + PHYSICAL_ANCHORS.fineStructureInverseSigmaAtZ,
    PHYSICAL_ANCHORS.strongCouplingAtZ,
  )
  const weakMixingPropagatedUncertainty = Math.hypot(
    PHYSICAL_ANCHORS.weakMixingSinSquaredSigmaAtZ,
    Math.abs(plusAlphaS.sin2W - centralSin2.sin2W),
    Math.abs(plusAlphaEm.sin2W - centralSin2.sin2W),
  )
  const sin2Diff = centralSin2.sin2W - PHYSICAL_ANCHORS.weakMixingSinSquaredAtZ
  const weakMixingPullBareSigma = sin2Diff / PHYSICAL_ANCHORS.weakMixingSinSquaredSigmaAtZ
  const weakMixingPullPropagatedSigma = sin2Diff / weakMixingPropagatedUncertainty

  // Downward evolution from unified boundary alpha_i^{-1}(M_GUT) = bulk + d_i back to M_Z
  const zMass = PHYSICAL_ANCHORS.zBosonMassGeV
  const topMass = PHYSICAL_ANCHORS.topMsBarAtTopGeV
  let downState: CoupledRgeState = {
    inverseAlpha1: bulkInverseAlphaUnified + d1,
    inverseAlpha2: bulkInverseAlphaUnified + d2,
    inverseAlpha3: bulkInverseAlphaUnified + d3,
    yukawaTop: solvedState.yukawaTop,
    yukawaBottom: solvedState.yukawaBottom,
    yukawaTau: solvedState.yukawaTau,
  }
  downState = integrateRgeRk4Checked(
    downState,
    -Math.log(bestGutScaleGeV / thresholdScaleGeV),
    aboveThresholdBetas,
    true,
    includeTwoLoop,
    Math.max(48, Math.ceil(Math.log10(bestGutScaleGeV / thresholdScaleGeV) * 48)),
  )
  downState = integrateRgeRk4Checked(
    downState,
    -Math.log(thresholdScaleGeV / topMass),
    SM_6F_BETAS,
    true,
    includeTwoLoop,
    Math.max(24, Math.ceil(Math.log10(thresholdScaleGeV / topMass) * 48)),
  )
  if (includeTwoLoop) {
    const a3Six = 1 / downState.inverseAlpha3
    const a3Five = a3Six / (1 - (11 / 72) * Math.pow(a3Six / Math.PI, 2))
    downState = { ...downState, inverseAlpha3: 1 / a3Five }
  }
  downState = integrateRgeRk4Checked(
    downState,
    -Math.log(topMass / zMass),
    SM_5F_BETAS,
    false,
    includeTwoLoop,
    48,
  )

  const impliedFineStructureInverseAtZ =
    PHYSICAL_ANCHORS.hyperchargeNormalizationK1 * downState.inverseAlpha1 + downState.inverseAlpha2
  const impliedSin2AtZ = downState.inverseAlpha2 / impliedFineStructureInverseAtZ
  const impliedAlphaStrongAtZ = 1 / downState.inverseAlpha3

  const impliedAlphaStrongPullSigma =
    (impliedAlphaStrongAtZ - PHYSICAL_ANCHORS.strongCouplingAtZ) /
    PHYSICAL_ANCHORS.strongCouplingSigmaAtZ
  const impliedFineStructurePullSigma =
    (impliedFineStructureInverseAtZ - PHYSICAL_ANCHORS.fineStructureInverseAtZ) /
    PHYSICAL_ANCHORS.fineStructureInverseSigmaAtZ
  const impliedSin2PullBare =
    (impliedSin2AtZ - PHYSICAL_ANCHORS.weakMixingSinSquaredAtZ) /
    PHYSICAL_ANCHORS.weakMixingSinSquaredSigmaAtZ

  const proton = computeProtonLifetimeYears(bestGutScaleGeV, bulkInverseAlphaUnified)
  const passesSuperKamiokande =
    proton.conservativeYears >= PHYSICAL_ANCHORS.superKamiokandeProtonLifetimeYears
  const allThreeInsideOneSigmaBare =
    Math.abs(impliedSin2PullBare) <= 1.0 &&
    Math.abs(weakMixingPullBareSigma) <= 1.0 &&
    Math.abs(impliedAlphaStrongPullSigma) <= 1.0 &&
    Math.abs(impliedFineStructurePullSigma) <= 1.0
  const allThreeInsideOneSigmaPropagated =
    Math.abs(weakMixingPullPropagatedSigma) <= 1.0 &&
    Math.abs(impliedAlphaStrongPullSigma) <= 1.0 &&
    Math.abs(impliedFineStructurePullSigma) <= 1.0

  return {
    deltaUnifResidual: solvedSpread,
    bestGutScaleGeV,
    bulkInverseAlphaUnified,
    predictedSinSquaredThetaW: centralSin2.sin2W,
    weakMixingPullBareSigma,
    weakMixingPullPropagatedSigma,
    weakMixingPropagatedUncertainty,
    impliedAlphaStrongAtZ,
    impliedAlphaStrongPullSigma,
    impliedFineStructureInverseAtZ,
    impliedFineStructurePullSigma,
    protonLifetimeConservativeYears: proton.conservativeYears,
    protonLifetimeJlqcdYears: proton.jlqcdYears,
    passesSuperKamiokande,
    allThreeInsideOneSigmaBare,
    allThreeInsideOneSigmaPropagated,
  }
}

// =================================================================================================
// PART A.4: EXPLICIT BULK SU(5) / Spin(10) ORBIFOLD MULTIPLETS & DYNAMICAL 1-LOOP COUNTERTERM
// =================================================================================================

type BulkFieldSpin = 'gauge_vector' | 'complex_scalar' | 'real_scalar' | 'dirac_fermion'

interface BulkOrbifoldComponentSpec {
  readonly componentLabel: string
  readonly spin: BulkFieldSpin
  readonly dynkinIndexVector: readonly [number, number, number]
  readonly boundaryCondition: OrbifoldBoundaryCondition
}

interface BulkOrbifoldModelSpec {
  readonly modelId: string
  readonly description: string
  readonly includeWarpedBesselKkThreshold: boolean
  readonly components: readonly BulkOrbifoldComponentSpec[]
}

// Exact 1-loop beta coefficients (b_0, b_KK, b_UV_orb) for each bulk spin & orbifold BC
// following Randall-Schwartz (2001), Goldberger-Rothstein (2002), Agashe-Delgado-Sundrum (2002),
// and Carena-Delgado-Ponton-Tait-Wagner (2003):
//   * gauge_vector: b_0(+,+) = -11/3 T, b_0(-,-) = +1/6 T, b_KK = -7/2 T
//       => b_UV(+) = -23/24 T, b_UV(-) = +23/24 T (differential (+,+) - (-,+) = -23/12 T)
//   * complex_scalar: b_0(+,+) = +1/3 T, b_0(-,-) = 0, b_KK = +1/3 T
//       => b_UV(+) = +1/12 T, b_UV(-) = -1/12 T (differential (+,+) - (-,+) = +1/6 T)
//   * real_scalar: half of complex_scalar
//   * dirac_fermion (at conformal c = 1/2): b_0(+,+) = +2/3 T, b_0(-,-) = +2/3 T, b_KK = +4/3 T
//       => b_UV(+) = b_UV(-) = 0 (UV-brane log cancels identically!), warped KK coeff = -1/2 b_KK = -2/3 T
function computeBulkOrbifoldComponentBetas(comp: BulkOrbifoldComponentSpec): {
  readonly uvBraneLogCoeff: readonly [number, number, number]
  readonly irBraneLogCoeff: readonly [number, number, number]
  readonly totalBraneLogCoeff: readonly [number, number, number]
  readonly warpedKkLogCoeff: readonly [number, number, number]
} {
  const t = comp.dynkinIndexVector
  const uvSign = comp.boundaryCondition.startsWith('(+') ? 1 : -1
  const irSign = comp.boundaryCondition.endsWith('+)') ? 1 : -1
  const isPlusPlus = comp.boundaryCondition === '(+,+)'
  const isMinusPlus = comp.boundaryCondition === '(-,+)'

  let bUvUnit = 0
  let bKkUnit = 0
  if (comp.spin === 'gauge_vector') {
    bUvUnit = -23 / 24
    bKkUnit = -7 / 2
  } else if (comp.spin === 'complex_scalar') {
    bUvUnit = 1 / 12
    bKkUnit = 1 / 3
  } else if (comp.spin === 'real_scalar') {
    bUvUnit = 1 / 24
    bKkUnit = 1 / 6
  } else {
    // Bulk Dirac fermion at c = 1/2: UV/IR log counterterms cancel identically (b_0 - 1/2 b_KK = 0)
    bUvUnit = 0
    bKkUnit = 4 / 3
  }

  // Exact warped KK ln(k*pi*R) differential coefficient relative to (-,+):
  //   (1/2) ln(D_{+,+}(r/eps) / D_{-,+}(r/eps)) = -(1/2) ln(r) - (1/2) ln(k*pi*R) + (1/2) ln(K_0(r)/K_1(r))
  // So (+,+) picks up -(1/2) * b_KK * [ln(k*pi*R) - ln(K_0(r)/K_1(r))], while (-,+) has 0!
  // For (+,-) and (-,-), IR-brane breaking shifts k*pi*R directly; here we track exact UV-brane breaking
  // (+,+) vs (-,+) cleanly without introducing light (+,-) modes below M_KK.
  const kkFactor = isPlusPlus ? -0.5 * bKkUnit : isMinusPlus ? 0 : 0

  const uvVec: [number, number, number] = [
    uvSign * bUvUnit * t[0],
    uvSign * bUvUnit * t[1],
    uvSign * bUvUnit * t[2],
  ]
  const irVec: [number, number, number] = [
    irSign * bUvUnit * t[0],
    irSign * bUvUnit * t[1],
    irSign * bUvUnit * t[2],
  ]
  const totalVec: [number, number, number] = [
    uvVec[0] + irVec[0],
    uvVec[1] + irVec[1],
    uvVec[2] + irVec[2],
  ]
  const kkVec: [number, number, number] = [kkFactor * t[0], kkFactor * t[1], kkFactor * t[2]]

  return {
    uvBraneLogCoeff: uvVec,
    irBraneLogCoeff: irVec,
    totalBraneLogCoeff: totalVec,
    warpedKkLogCoeff: kkVec,
  }
}

// Compute the exact unification invariant projection I(v) = v_2 - (5/12) v_1 - (7/12) v_3
// (for above-M_KK 1-loop slopes b = (4.6, -1.0, -5.0), perpendicular to (1,1,1) and b!)
function unificationInvariantProjection(vector: readonly [number, number, number]): number {
  return vector[1] - (5 / 12) * vector[0] - (7 / 12) * vector[2]
}

// Subtract the mean universal (1, 1, 1) shift so reported differential thresholds are traceless
function makeTracelessShift(
  vector: readonly [number, number, number],
): readonly [number, number, number] {
  const mean = (vector[0] + vector[1] + vector[2]) / 3
  return [vector[0] - mean, vector[1] - mean, vector[2] - mean]
}

export interface OrbifoldCutoffScanRow {
  readonly cutoffLabel: string
  readonly cutoffRatioLambdaOverK: number
  readonly uvLoopOnlyShift: readonly [number, number, number]
  readonly warpedKkShift: readonly [number, number, number]
  readonly totalTracelessShift: readonly [number, number, number]
  readonly effectiveUnificationInvariant: number
  readonly evaluation: UnificationEvaluationResult
}

export interface BulkOrbifoldModelAuditReport {
  readonly modelId: string
  readonly description: string
  readonly includeWarpedBesselKkThreshold: boolean
  readonly differentialOrbifoldBetaUv: readonly [number, number, number]
  readonly differentialWarpedKkCoeff: readonly [number, number, number]
  readonly uvBetaUnificationInvariant: number
  readonly kkCoeffUnificationInvariant: number
  readonly cutoffScanRows: readonly OrbifoldCutoffScanRow[]
  readonly bestDiscreteCutoffRow: OrbifoldCutoffScanRow
}

export interface PartAFiveDBraneLoopUnificationReport {
  readonly benchmarkDepthL5: number
  readonly benchmarkThresholdMkkGeV: number
  readonly firstPlusPlusGaugeKkMassGeV: number
  readonly firstMinusPlusXyKkMassGeV: number
  readonly firstPlusMinusLightModeMassGeV: number
  readonly warpLogLengthKPiR: number
  readonly warpEpsilon: number
  readonly bulkFiveDCouplingKg5Squared: number
  readonly ndaCutoffOverKSu5: number
  readonly ndaCutoffOverKSpin10: number
  readonly reducedPlanckOverK: number
  readonly fiveDGravityScaleM5OverK: number
  readonly besselWronskianMaxErrorJY: number
  readonly besselWronskianMaxErrorIK: number
  readonly sm5fElectromagneticBeta: number
  readonly sm5fTwoLoopQcdBeta33: number
  readonly rk4StepConvergenceError64Vs128: number
  readonly kkModeSumConvergence200Vs400AtL34: {
    readonly testMomentumU: number
    readonly sumN200: number
    readonly sumN400: number
    readonly analyticBesselWronskian: number
    readonly errN200: number
    readonly errN400: number
    readonly diffN200VsN400: number
  }
  readonly uvOrbifoldBetaDirectModeSumCrossCheck: {
    readonly testWarpLength: number
    readonly testMomentumU: number
    readonly sumN200Slope: number
    readonly sumN400Slope: number
    readonly richardsonSlope200Vs400: number
    readonly analyticBesselSlope: number
    readonly asymptoticExactMinusHalf: number
    readonly errSum200VsAnalytic: number
    readonly errSum400VsAnalytic: number
    readonly errRichardsonVsAnalytic: number
    readonly diffN200VsN400: number
    readonly gauge24AnalyticDeltaBOrb: readonly [number, number, number]
    readonly gauge24NumericalDeltaBOrb: readonly [number, number, number]
    readonly gauge24MaxAbsError: number
    readonly higgs5AnalyticDeltaBOrb: readonly [number, number, number]
    readonly higgs5NumericalDeltaBOrb: readonly [number, number, number]
    readonly higgs5MaxAbsError: number
  }
  readonly baselineBlktZero: UnificationEvaluationResult
  readonly negativeControlUnbrokenSu5: {
    readonly differentialBetaSpread: number
    readonly deltaUnifDifferenceFromBaseline: number
    readonly evaluation: UnificationEvaluationResult
  }
  readonly negativeControlWrongSignParity: {
    readonly cutoffRatio: number
    readonly evaluation: UnificationEvaluationResult
  }
  readonly modelAudits: readonly BulkOrbifoldModelAuditReport[]
  readonly cutoffSensitivityDisclosure: {
    readonly primaryModelId: string
    readonly dInvariantDlnLambdaOverK: number
    readonly dInvariantLocalTotalDlnRAtClosure: number
    readonly dInvariantLocalTotalFiniteDiffCrossCheck: number
    readonly dInvariantLocalSlopeAnalyticVsFdError: number
    readonly exactClosureCutoffRatioLambdaOverK: number
    readonly requiredUnificationInvariantAtClosure: number
    readonly effectiveWarpLogAtClosure: number
    readonly bareOneSigmaCutoffBand: readonly [number, number]
    readonly propagatedOneSigmaCutoffBand: readonly [number, number]
    readonly integerGridInsideBareOneSigma: boolean
    readonly canonicalReducedPlanckInsideBareOneSigma: boolean
    readonly integerGridInsidePropagatedOneSigma: boolean
    readonly uvBraneCurvatureScaleKGeV: number
    readonly bestGutScaleAtCanonicalMPlGeV: number
    readonly uvBraneOverGutScaleRatio: number
    readonly spreadAtUvBraneK: number
    readonly uvBraneMatchingAndProtonDecayCaveat: string
  }
}

function buildBulkOrbifoldModels(): readonly BulkOrbifoldModelSpec[] {
  // Exact Dynkin index decompositions under SU(3)_C x SU(2)_L x U(1)_Y (GUT-normalized 3/5 Y^2)
  const smGaugeDynkin: readonly [number, number, number] = [0, 2, 3]
  const xyGaugeDynkin: readonly [number, number, number] = [5, 3, 2]
  const higgsDoubletDynkin: readonly [number, number, number] = [3 / 10, 1 / 2, 0]
  const higgsTripletDynkin: readonly [number, number, number] = [1 / 5, 0, 1 / 2]
  // Spin(10) 45 = 24 + 10 + 10bar + 1 = PS(15+3+3) + (6,2,2)
  const psUvPlusDynkin: readonly [number, number, number] = [14 / 5, 2, 4]
  const psUvMinusDynkin: readonly [number, number, number] = [26 / 5, 6, 4]
  // Complete Spin(10) 16 matter generation: T_i(16) = (2, 2, 2)
  const matter16Dynkin: readonly [number, number, number] = [2, 2, 2]

  return [
    {
      modelId: 'M1_BULK_SU5_24_GAUGE_PLUS_5H',
      description:
        'Bulk SU(5) 24 gauge [SM=(+,+), X,Y=(-,+)] + 1 bulk 5_H [H_2=(+,+), H_3=(-,+)] + 3x 16_i (UV-localized); IR split-adjoint at M_KK',
      includeWarpedBesselKkThreshold: true,
      components: [
        { componentLabel: '24_SM', spin: 'gauge_vector', dynkinIndexVector: smGaugeDynkin, boundaryCondition: '(+,+)' },
        { componentLabel: '24_XY', spin: 'gauge_vector', dynkinIndexVector: xyGaugeDynkin, boundaryCondition: '(-,+)' },
        { componentLabel: '5H_doublet', spin: 'complex_scalar', dynkinIndexVector: higgsDoubletDynkin, boundaryCondition: '(+,+)' },
        { componentLabel: '5H_triplet', spin: 'complex_scalar', dynkinIndexVector: higgsTripletDynkin, boundaryCondition: '(-,+)' },
      ],
    },
    {
      modelId: 'M2_BULK_SU5_24_GAUGE_PLUS_2X_5H',
      description:
        'Bulk SU(5) 24 gauge [SM=(+,+), X,Y=(-,+)] + 2 bulk 5_H [H_2=(+,+), H_3=(-,+)] (both Higgs doublets in bulk)',
      includeWarpedBesselKkThreshold: true,
      components: [
        { componentLabel: '24_SM', spin: 'gauge_vector', dynkinIndexVector: smGaugeDynkin, boundaryCondition: '(+,+)' },
        { componentLabel: '24_XY', spin: 'gauge_vector', dynkinIndexVector: xyGaugeDynkin, boundaryCondition: '(-,+)' },
        { componentLabel: '5H1_doublet', spin: 'complex_scalar', dynkinIndexVector: higgsDoubletDynkin, boundaryCondition: '(+,+)' },
        { componentLabel: '5H1_triplet', spin: 'complex_scalar', dynkinIndexVector: higgsTripletDynkin, boundaryCondition: '(-,+)' },
        { componentLabel: '5H2_doublet', spin: 'complex_scalar', dynkinIndexVector: higgsDoubletDynkin, boundaryCondition: '(+,+)' },
        { componentLabel: '5H2_triplet', spin: 'complex_scalar', dynkinIndexVector: higgsTripletDynkin, boundaryCondition: '(-,+)' },
      ],
    },
    {
      modelId: 'M3_BULK_SU5_24_GAUGE_ONLY_IR_HIGGS',
      description:
        'Bulk SU(5) 24 gauge [SM=(+,+), X,Y=(-,+)] ONLY with standard RS1 IR-brane localized Higgs and split-adjoint at M_KK',
      includeWarpedBesselKkThreshold: true,
      components: [
        { componentLabel: '24_SM', spin: 'gauge_vector', dynkinIndexVector: smGaugeDynkin, boundaryCondition: '(+,+)' },
        { componentLabel: '24_XY', spin: 'gauge_vector', dynkinIndexVector: xyGaugeDynkin, boundaryCondition: '(-,+)' },
      ],
    },
    {
      modelId: 'M4_FULL_BULK_24_2X5H_24F_5F_3X16_CONFORMAL',
      description:
        'Full bulk 24 gauge + 2x 5_H + bulk 24_F [SM=(+,+), XY=(-,+)] + bulk 5_F+5bar_F [doublet=(+,+), triplet=(-,+)] + 3x 16_i at c=1/2',
      includeWarpedBesselKkThreshold: true,
      components: [
        { componentLabel: '24_SM', spin: 'gauge_vector', dynkinIndexVector: smGaugeDynkin, boundaryCondition: '(+,+)' },
        { componentLabel: '24_XY', spin: 'gauge_vector', dynkinIndexVector: xyGaugeDynkin, boundaryCondition: '(-,+)' },
        { componentLabel: '5H1_doublet', spin: 'complex_scalar', dynkinIndexVector: higgsDoubletDynkin, boundaryCondition: '(+,+)' },
        { componentLabel: '5H1_triplet', spin: 'complex_scalar', dynkinIndexVector: higgsTripletDynkin, boundaryCondition: '(-,+)' },
        { componentLabel: '5H2_doublet', spin: 'complex_scalar', dynkinIndexVector: higgsDoubletDynkin, boundaryCondition: '(+,+)' },
        { componentLabel: '5H2_triplet', spin: 'complex_scalar', dynkinIndexVector: higgsTripletDynkin, boundaryCondition: '(-,+)' },
        { componentLabel: '24F_SM', spin: 'dirac_fermion', dynkinIndexVector: smGaugeDynkin, boundaryCondition: '(+,+)' },
        { componentLabel: '24F_XY', spin: 'dirac_fermion', dynkinIndexVector: xyGaugeDynkin, boundaryCondition: '(-,+)' },
        { componentLabel: '5F_doublet', spin: 'dirac_fermion', dynkinIndexVector: [6 / 10, 1, 0], boundaryCondition: '(+,+)' },
        { componentLabel: '5F_triplet', spin: 'dirac_fermion', dynkinIndexVector: [2 / 5, 0, 1], boundaryCondition: '(-,+)' },
        { componentLabel: '3x16_matter', spin: 'dirac_fermion', dynkinIndexVector: [3 * matter16Dynkin[0], 3 * matter16Dynkin[1], 3 * matter16Dynkin[2]], boundaryCondition: '(+,+)' },
      ],
    },
    {
      modelId: 'M5_BULK_SPIN10_45_PATI_SALAM_UV_COUNTERTERM',
      description:
        'Bulk Spin(10) 45 gauge [UV broken to Pati-Salam SU(4)xSU(2)_LxSU(2)_R, IR unbroken SU(5)] + 10_H [2x 5_H] + 3x 16_i (pure UV-brane log counterterm)',
      includeWarpedBesselKkThreshold: false,
      components: [
        { componentLabel: '45_PS_UVplus', spin: 'gauge_vector', dynkinIndexVector: psUvPlusDynkin, boundaryCondition: '(+,+)' },
        { componentLabel: '45_coset_UVminus', spin: 'gauge_vector', dynkinIndexVector: psUvMinusDynkin, boundaryCondition: '(-,+)' },
        { componentLabel: '10H_doublets', spin: 'complex_scalar', dynkinIndexVector: [6 / 10, 1, 0], boundaryCondition: '(+,+)' },
        { componentLabel: '10H_triplets', spin: 'complex_scalar', dynkinIndexVector: [2 / 5, 0, 1], boundaryCondition: '(-,+)' },
      ],
    },
    {
      modelId: 'M6_DIAGNOSTIC_PURE_UV_LOG_ONLY_SU5_24_5H',
      description:
        'Diagnostic: Bulk SU(5) 24 gauge + 1 bulk 5_H keeping ONLY UV-brane log counterterm (warped Bessel KK threshold switched OFF)',
      includeWarpedBesselKkThreshold: false,
      components: [
        { componentLabel: '24_SM', spin: 'gauge_vector', dynkinIndexVector: smGaugeDynkin, boundaryCondition: '(+,+)' },
        { componentLabel: '24_XY', spin: 'gauge_vector', dynkinIndexVector: xyGaugeDynkin, boundaryCondition: '(-,+)' },
        { componentLabel: '5H_doublet', spin: 'complex_scalar', dynkinIndexVector: higgsDoubletDynkin, boundaryCondition: '(+,+)' },
        { componentLabel: '5H_triplet', spin: 'complex_scalar', dynkinIndexVector: higgsTripletDynkin, boundaryCondition: '(-,+)' },
      ],
    },
  ]
}

function evaluateBulkOrbifoldModel(
  spec: BulkOrbifoldModelSpec,
  benchmarkThresholdMkkGeV: number,
  warpLogLengthKPiR: number,
  cutoffGrid: readonly { readonly label: string; readonly value: number }[],
): BulkOrbifoldModelAuditReport {
  const sumUv: [number, number, number] = [0, 0, 0]
  const sumKk: [number, number, number] = [0, 0, 0]
  for (const comp of spec.components) {
    const c = computeBulkOrbifoldComponentBetas(comp)
    // Total brane log = b_UV + b_IR (for UV-only breaking, b_IR is SU(5)-universal so traceless
    // part equals traceless part of b_UV identically; using totalBraneLogCoeff stays exact for both!)
    for (let g = 0; g < 3; g += 1) {
      sumUv[g] = sumUv[g]! + c.totalBraneLogCoeff[g]!
      sumKk[g] = sumKk[g]! + (spec.includeWarpedBesselKkThreshold ? c.warpedKkLogCoeff[g]! : 0)
    }
  }
  const differentialOrbifoldBetaUv = makeTracelessShift(sumUv)
  const differentialWarpedKkCoeff = makeTracelessShift(sumKk)

  const cutoffScanRows: OrbifoldCutoffScanRow[] = cutoffGrid.map((entry) => {
    const r = entry.value
    const lnR = Math.log(r)
    const besselAtR = evaluateScaledModifiedBesselIK(r)
    const lnK0OverK1 = Math.log(besselAtR.expPosX_K0 / besselAtR.expPosX_K1)
    // Exact warped KK log factor: [ln(k*pi*R) - ln(K_0(r)/K_1(r))] (since e^r cancels in K_0/K_1!)
    const effectiveWarpLog = warpLogLengthKPiR > 0 ? Math.log(warpLogLengthKPiR) - lnK0OverK1 : 0

    const uvLoopOnlyShift = makeTracelessShift([
      (differentialOrbifoldBetaUv[0] / (2 * Math.PI)) * lnR,
      (differentialOrbifoldBetaUv[1] / (2 * Math.PI)) * lnR,
      (differentialOrbifoldBetaUv[2] / (2 * Math.PI)) * lnR,
    ])
    const warpedKkShift = makeTracelessShift([
      (differentialWarpedKkCoeff[0] / (2 * Math.PI)) * effectiveWarpLog,
      (differentialWarpedKkCoeff[1] / (2 * Math.PI)) * effectiveWarpLog,
      (differentialWarpedKkCoeff[2] / (2 * Math.PI)) * effectiveWarpLog,
    ])
    const totalTracelessShift: readonly [number, number, number] = [
      uvLoopOnlyShift[0] + warpedKkShift[0],
      uvLoopOnlyShift[1] + warpedKkShift[1],
      uvLoopOnlyShift[2] + warpedKkShift[2],
    ]
    const evaluation = evaluateThresholdUnificationScenario(
      benchmarkThresholdMkkGeV,
      BENCHMARK_SPLIT_ADJOINT_BETAS,
      totalTracelessShift,
      true,
    )
    return {
      cutoffLabel: entry.label,
      cutoffRatioLambdaOverK: r,
      uvLoopOnlyShift,
      warpedKkShift,
      totalTracelessShift,
      effectiveUnificationInvariant: unificationInvariantProjection(totalTracelessShift),
      evaluation,
    }
  })

  const bestDiscreteCutoffRow = [...cutoffScanRows].sort(
    (a, b) => a.evaluation.deltaUnifResidual - b.evaluation.deltaUnifResidual,
  )[0]!

  return {
    modelId: spec.modelId,
    description: spec.description,
    includeWarpedBesselKkThreshold: spec.includeWarpedBesselKkThreshold,
    differentialOrbifoldBetaUv,
    differentialWarpedKkCoeff,
    uvBetaUnificationInvariant: unificationInvariantProjection(differentialOrbifoldBetaUv),
    kkCoeffUnificationInvariant: unificationInvariantProjection(differentialWarpedKkCoeff),
    cutoffScanRows,
    bestDiscreteCutoffRow,
  }
}

export function runPartAFiveDBraneLoopUnificationLab(): PartAFiveDBraneLoopUnificationReport {
  const benchmarkDepthL5 = 34
  const warpLogLengthKPiR = benchmarkDepthL5 * GOLDEN_LOG_STEP
  const warpEpsilon = Math.pow(GOLDEN_WARP_STEP_W, benchmarkDepthL5)
  const benchmarkThresholdMkkGeV = PHYSICAL_ANCHORS.ultravioletCutoffGeV * warpEpsilon

  // 1. Machine-precision Bessel Wronskian self-verification across all regimes
  let besselWronskianMaxErrorJY = 0
  const jyTestPoints = [1e-4, 0.25, 1.5, 3.9, 4.1, 10.0, 17.5, 18.5, 50.0, 400.0, 1300.0]
  for (const x of jyTestPoints) {
    const b = evaluateBesselJY(x)
    const wronskian = b.j1 * b.y0 - b.j0 * b.y1
    const exact = 2 / (Math.PI * x)
    const relErr = Math.abs(wronskian - exact) / exact
    if (relErr > besselWronskianMaxErrorJY) besselWronskianMaxErrorJY = relErr
  }

  let besselWronskianMaxErrorIK = 0
  const ikTestPoints = [1e-4, 0.05, 0.15, 1.0, 4.0, 10.0, 17.5, 23.5, 25.0, 100.0]
  for (const x of ikTestPoints) {
    const b = evaluateScaledModifiedBesselIK(x)
    const wronskian = b.expNegX_I0 * b.expPosX_K1 + b.expNegX_I1 * b.expPosX_K0
    const exact = 1 / x
    const relErr = Math.abs(wronskian - exact) / exact
    if (relErr > besselWronskianMaxErrorIK) besselWronskianMaxErrorIK = relErr
  }

  // 2. Exact warped KK spectrum on {3, 3, 3, 4, 3} at L_5 = 34 (N = 400 modes for (+,+) and (-,+),
  //    plus first modes for (+,-) and (-,-)) and N = 200 vs 400 convergence check < 1e-6!
  const rootsPlusPlusL34 = computeWarpedKkEigenvalues(400, warpEpsilon, '(+,+)')
  const rootsMinusPlusL34 = computeWarpedKkEigenvalues(400, warpEpsilon, '(-,+)')
  const rootsPlusMinusL34 = computeWarpedKkEigenvalues(8, warpEpsilon, '(+,-)')

  const firstPlusPlusGaugeKkMassGeV = rootsPlusPlusL34[0]! * benchmarkThresholdMkkGeV
  const firstMinusPlusXyKkMassGeV = rootsMinusPlusL34[0]! * benchmarkThresholdMkkGeV
  const firstPlusMinusLightModeMassGeV = rootsPlusMinusL34[0]! * benchmarkThresholdMkkGeV

  const testMomentumU = 4.0
  const sumLogDiff = (modeLimit: number): number => {
    let acc = 0
    for (let n = 0; n < modeLimit; n += 1) {
      const xpp = rootsPlusPlusL34[n]!
      const xmp = rootsMinusPlusL34[n]!
      acc +=
        0.5 *
        (Math.log(1 + (testMomentumU * testMomentumU) / (xpp * xpp)) -
          Math.log(1 + (testMomentumU * testMomentumU) / (xmp * xmp)))
    }
    return acc
  }
  const sumN200 = sumLogDiff(200)
  const sumN400 = sumLogDiff(400)
  const analyticBesselWronskian = evaluateAnalyticLogDetRatioPlusPlusOverMinusPlus(
    testMomentumU,
    warpEpsilon,
    warpLogLengthKPiR,
  )
  const kkModeSumConvergence200Vs400AtL34 = {
    testMomentumU,
    sumN200,
    sumN400,
    analyticBesselWronskian,
    errN200: Math.abs(sumN200 - analyticBesselWronskian),
    errN400: Math.abs(sumN400 - analyticBesselWronskian),
    diffN200VsN400: Math.abs(sumN400 - sumN200),
  }

  // 3. Direct numerical KK-tower mode summation cross-check of UV-brane orbifold coefficient
  //    Delta b_i^{orb} = b_0 - (1/2) b_KK: on moderate warp k*pi*R_test = 0.8 (epsilon = e^{-0.8}),
  //    u = 6.0 sits in u*eps = 2.70 > 1 while x_400 ~ 2282 >> u, so O(1/N^2) tail is tiny and
  //    Richardson extrapolation (4 S_400 - S_200)/3 agrees with exact Bessel Wronskian to < 1e-8!
  const testWarpLength = 0.8
  const testEpsilon = Math.exp(-testWarpLength)
  const testRootsPP = computeWarpedKkEigenvalues(400, testEpsilon, '(+,+)')
  const testRootsMP = computeWarpedKkEigenvalues(400, testEpsilon, '(-,+)')
  const slopeU = 6.0
  const computeSlopeModeSum = (modeLimit: number): number => {
    let acc = 0
    const u2 = slopeU * slopeU
    for (let n = 0; n < modeLimit; n += 1) {
      const xpp = testRootsPP[n]!
      const xmp = testRootsMP[n]!
      acc += u2 / (u2 + xpp * xpp) - u2 / (u2 + xmp * xmp)
    }
    return acc
  }
  const sumN200Slope = computeSlopeModeSum(200)
  const sumN400Slope = computeSlopeModeSum(400)
  const richardsonSlope200Vs400 = (4 * sumN400Slope - sumN200Slope) / 3
  const analyticBesselSlope = evaluateAnalyticUvLogSlopePlusPlusOverMinusPlus(
    slopeU,
    testEpsilon,
    testWarpLength,
  )
  // Extract zeta_{+,+}(0) - zeta_{-,+}(0) = -1/2 by subtracting the known finite-u Bessel O(1/(u*eps)) correction:
  const finiteUCorrection = analyticBesselSlope - -0.5
  const numericalZetaDiff = richardsonSlope200Vs400 - finiteUCorrection
  const smGaugeDynkin: readonly [number, number, number] = [0, 2, 3]
  const higgsDoubletDynkin: readonly [number, number, number] = [3 / 10, 1 / 2, 0]
  const gauge24AnalyticDeltaBOrb = makeTracelessShift([
    -(23 / 12) * smGaugeDynkin[0],
    -(23 / 12) * smGaugeDynkin[1],
    -(23 / 12) * smGaugeDynkin[2],
  ])
  const gauge24NumericalDeltaBOrb = makeTracelessShift([
    (-11 / 3 + (-7 / 2) * numericalZetaDiff) * smGaugeDynkin[0],
    (-11 / 3 + (-7 / 2) * numericalZetaDiff) * smGaugeDynkin[1],
    (-11 / 3 + (-7 / 2) * numericalZetaDiff) * smGaugeDynkin[2],
  ])
  const higgs5AnalyticDeltaBOrb = makeTracelessShift([
    (1 / 6) * higgsDoubletDynkin[0],
    (1 / 6) * higgsDoubletDynkin[1],
    (1 / 6) * higgsDoubletDynkin[2],
  ])
  const higgs5NumericalDeltaBOrb = makeTracelessShift([
    (1 / 3 + (1 / 3) * numericalZetaDiff) * higgsDoubletDynkin[0],
    (1 / 3 + (1 / 3) * numericalZetaDiff) * higgsDoubletDynkin[1],
    (1 / 3 + (1 / 3) * numericalZetaDiff) * higgsDoubletDynkin[2],
  ])

  const uvOrbifoldBetaDirectModeSumCrossCheck = {
    testWarpLength,
    testMomentumU: slopeU,
    sumN200Slope,
    sumN400Slope,
    richardsonSlope200Vs400,
    analyticBesselSlope,
    asymptoticExactMinusHalf: -0.5,
    errSum200VsAnalytic: Math.abs(sumN200Slope - analyticBesselSlope),
    errSum400VsAnalytic: Math.abs(sumN400Slope - analyticBesselSlope),
    errRichardsonVsAnalytic: Math.abs(richardsonSlope200Vs400 - analyticBesselSlope),
    diffN200VsN400: Math.abs(sumN400Slope - sumN200Slope),
    gauge24AnalyticDeltaBOrb,
    gauge24NumericalDeltaBOrb,
    gauge24MaxAbsError: Math.max(
      Math.abs(gauge24NumericalDeltaBOrb[0] - gauge24AnalyticDeltaBOrb[0]),
      Math.abs(gauge24NumericalDeltaBOrb[1] - gauge24AnalyticDeltaBOrb[1]),
      Math.abs(gauge24NumericalDeltaBOrb[2] - gauge24AnalyticDeltaBOrb[2]),
    ),
    higgs5AnalyticDeltaBOrb,
    higgs5NumericalDeltaBOrb,
    higgs5MaxAbsError: Math.max(
      Math.abs(higgs5NumericalDeltaBOrb[0] - higgs5AnalyticDeltaBOrb[0]),
      Math.abs(higgs5NumericalDeltaBOrb[1] - higgs5AnalyticDeltaBOrb[1]),
      Math.abs(higgs5NumericalDeltaBOrb[2] - higgs5AnalyticDeltaBOrb[2]),
    ),
  }

  // 4. Exact 2-loop RGE checks (PDG 5f decoupling + RK4 64 vs 128 step convergence < 1e-12)
  const sm5fElectromagneticBeta =
    PHYSICAL_ANCHORS.hyperchargeNormalizationK1 * SM_5F_BETAS.oneLoop[0] + SM_5F_BETAS.oneLoop[1]
  const sm5fTwoLoopQcdBeta33 = SM_5F_BETAS.twoLoop[2][2]
  const state64 = evolveToScaleRk4(
    PHYSICAL_ANCHORS.fineStructureInverseAtZ,
    PHYSICAL_ANCHORS.weakMixingSinSquaredAtZ,
    PHYSICAL_ANCHORS.strongCouplingAtZ,
    1.212e16,
    benchmarkThresholdMkkGeV,
    BENCHMARK_SPLIT_ADJOINT_BETAS,
    true,
    64,
  )
  const state128 = evolveToScaleRk4(
    PHYSICAL_ANCHORS.fineStructureInverseAtZ,
    PHYSICAL_ANCHORS.weakMixingSinSquaredAtZ,
    PHYSICAL_ANCHORS.strongCouplingAtZ,
    1.212e16,
    benchmarkThresholdMkkGeV,
    BENCHMARK_SPLIT_ADJOINT_BETAS,
    true,
    128,
  )
  const rk4StepConvergenceError64Vs128 = Math.max(
    Math.abs(state64.inverseAlpha1 - state128.inverseAlpha1),
    Math.abs(state64.inverseAlpha2 - state128.inverseAlpha2),
    Math.abs(state64.inverseAlpha3 - state128.inverseAlpha3),
  )

  // 5. Baseline (BLKT = 0) and NDA strong-coupling scales
  const baselineBlktZero = evaluateThresholdUnificationScenario(
    benchmarkThresholdMkkGeV,
    BENCHMARK_SPLIT_ADJOINT_BETAS,
    [0, 0, 0],
    true,
  )
  const bulkFiveDCouplingKg5Squared =
    (4 * Math.PI * warpLogLengthKPiR) / baselineBlktZero.bulkInverseAlphaUnified
  const ndaCutoffOverKSu5 = (24 * Math.PI * Math.PI * Math.PI) / (5 * bulkFiveDCouplingKg5Squared)
  const ndaCutoffOverKSpin10 =
    (24 * Math.PI * Math.PI * Math.PI) / (8 * bulkFiveDCouplingKg5Squared)
  const reducedPlanckOverK = 1 / PHYSICAL_ANCHORS.perturbativeCurvatureFraction
  const fiveDGravityScaleM5OverK = Math.pow(reducedPlanckOverK, 2 / 3)

  // 6. Evaluate all 6 concrete zero-continuous-parameter discrete bulk orbifold models across
  //    Lambda_UV / k in {2, 3, 4, M_Pl_red/k = 4.329, 5, 2*pi, 8}
  const cutoffGrid: readonly { readonly label: string; readonly value: number }[] = [
    { label: '2', value: 2 },
    { label: '3', value: 3 },
    { label: '4', value: 4 },
    { label: 'MPl', value: reducedPlanckOverK },
    { label: '5', value: 5 },
    { label: '2pi', value: 2 * Math.PI },
    { label: '8', value: 8 },
  ]
  const modelSpecs = buildBulkOrbifoldModels()
  const modelAudits = modelSpecs.map((spec) =>
    evaluateBulkOrbifoldModel(spec, benchmarkThresholdMkkGeV, warpLogLengthKPiR, cutoffGrid),
  )

  // 7. Paired Negative Controls
  // Control A1: Unbroken SU(5) boundary conditions (+,+) for ALL components of 24 gauge + 5_H
  const unbrokenComponents: readonly BulkOrbifoldComponentSpec[] = [
    { componentLabel: '24_SM', spin: 'gauge_vector', dynkinIndexVector: [0, 2, 3], boundaryCondition: '(+,+)' },
    { componentLabel: '24_XY', spin: 'gauge_vector', dynkinIndexVector: [5, 3, 2], boundaryCondition: '(+,+)' },
    { componentLabel: '5H_doublet', spin: 'complex_scalar', dynkinIndexVector: [3 / 10, 1 / 2, 0], boundaryCondition: '(+,+)' },
    { componentLabel: '5H_triplet', spin: 'complex_scalar', dynkinIndexVector: [1 / 5, 0, 1 / 2], boundaryCondition: '(+,+)' },
  ]
  const unbrokenUv: [number, number, number] = [0, 0, 0]
  const unbrokenKk: [number, number, number] = [0, 0, 0]
  for (const comp of unbrokenComponents) {
    const c = computeBulkOrbifoldComponentBetas(comp)
    for (let g = 0; g < 3; g += 1) {
      unbrokenUv[g] = unbrokenUv[g]! + c.totalBraneLogCoeff[g]!
      unbrokenKk[g] = unbrokenKk[g]! + c.warpedKkLogCoeff[g]!
    }
  }
  const unbrokenUvTraceless = makeTracelessShift(unbrokenUv)
  const unbrokenKkTraceless = makeTracelessShift(unbrokenKk)
  const differentialBetaSpread = Math.max(
    Math.abs(unbrokenUvTraceless[0]),
    Math.abs(unbrokenUvTraceless[1]),
    Math.abs(unbrokenUvTraceless[2]),
    Math.abs(unbrokenKkTraceless[0]),
    Math.abs(unbrokenKkTraceless[1]),
    Math.abs(unbrokenKkTraceless[2]),
  )
  const unbrokenEval = evaluateThresholdUnificationScenario(
    benchmarkThresholdMkkGeV,
    BENCHMARK_SPLIT_ADJOINT_BETAS,
    unbrokenUvTraceless,
    true,
  )
  const negativeControlUnbrokenSu5 = {
    differentialBetaSpread,
    deltaUnifDifferenceFromBaseline: Math.abs(
      unbrokenEval.deltaUnifResidual - baselineBlktZero.deltaUnifResidual,
    ),
    evaluation: unbrokenEval,
  }

  // Control A2: Wrong-sign orbifold parity (SM=(- ,+), X,Y=(+,+) on bulk 24 gauge at Lambda_UV/k = 4)
  const wrongSignModel: BulkOrbifoldModelSpec = {
    modelId: 'CONTROL_WRONG_SIGN_PARITY',
    description: 'Negative control: flipped orbifold parity SM=(-,+), XY=(+,+) on bulk 24 gauge',
    includeWarpedBesselKkThreshold: true,
    components: [
      { componentLabel: '24_SM_flipped', spin: 'gauge_vector', dynkinIndexVector: [0, 2, 3], boundaryCondition: '(-,+)' },
      { componentLabel: '24_XY_flipped', spin: 'gauge_vector', dynkinIndexVector: [5, 3, 2], boundaryCondition: '(+,+)' },
    ],
  }
  const wrongSignAudit = evaluateBulkOrbifoldModel(
    wrongSignModel,
    benchmarkThresholdMkkGeV,
    warpLogLengthKPiR,
    [{ label: '4', value: 4 }],
  )
  const negativeControlWrongSignParity = {
    cutoffRatio: 4,
    evaluation: wrongSignAudit.cutoffScanRows[0]!.evaluation,
  }

  // 8. Continuous cutoff sensitivity disclosure for primary Model M1 (24 gauge + 5_H)
  const primarySpec = modelSpecs[0]!
  const primaryAudit = modelAudits[0]!
  const evalPrimaryPullBareAtR = (r: number): UnificationEvaluationResult =>
    evaluateBulkOrbifoldModel(primarySpec, benchmarkThresholdMkkGeV, warpLogLengthKPiR, [
      { label: 'probe', value: r },
    ]).cutoffScanRows[0]!.evaluation

  const bisectPrimaryPull = (
    targetPullSigma: number,
    usePropagated: boolean,
    rLoStart: number,
    rHiStart: number,
  ): number => {
    const getVal = (r: number): number => {
      const ev = evalPrimaryPullBareAtR(r)
      return (
        (usePropagated ? ev.weakMixingPullPropagatedSigma : ev.weakMixingPullBareSigma) -
        targetPullSigma
      )
    }
    return bisectRootStrict(getVal, rLoStart, rHiStart, 1e-6)
  }

  // Note: as Lambda_UV / k increases, UV-brane log (-5/12) lowers sin^2(theta_W), so pull decreases monotonically!
  const exactClosureCutoffRatioLambdaOverK = bisectPrimaryPull(0, false, 1.5, 10.0)
  const bareOneSigmaLowR = bisectPrimaryPull(+1.0, false, 1.5, 10.0)
  const bareOneSigmaHighR = bisectPrimaryPull(-1.0, false, 1.5, 10.0)
  const propOneSigmaLowR = bisectPrimaryPull(+1.0, true, 1.1, 15.0)
  const propOneSigmaHighR = bisectPrimaryPull(-1.0, true, 1.1, 15.0)

  const integerOnlyRows = primaryAudit.cutoffScanRows.filter((row) => row.cutoffLabel !== 'MPl')
  const planckCutoffRow = primaryAudit.cutoffScanRows.find((row) => row.cutoffLabel === 'MPl')!

  // Exact bridge constants at r_* = exactClosureCutoffRatioLambdaOverK:
  //   L_warp(r_*) = ln(k*pi*R) - ln(K_0(r_*)/K_1(r_*)),
  //   I_req(r_*)  = (I_UV / 2pi) ln(r_*) + (I_KK / 2pi) L_warp(r_*),
  // and exact local total derivative dI_tot / d(ln r) including -d(ln(K_0/K_1))/d(ln r):
  //   d/dr ln(K_0/K_1) = K_0'/K_0 - K_1'/K_1 = -K_1/K_0 + K_0/K_1 + 1/r
  //   => -d/d(ln r) ln(K_0/K_1) = r * (K_1/K_0 - K_0/K_1) - 1.
  const evalPrimaryInvariantAtR = (r: number): { readonly invariant: number; readonly lWarp: number } => {
    const b = evaluateScaledModifiedBesselIK(r)
    const lWarp = Math.log(warpLogLengthKPiR) - Math.log(b.expPosX_K0 / b.expPosX_K1)
    const invariant =
      (primaryAudit.uvBetaUnificationInvariant / (2 * Math.PI)) * Math.log(r) +
      (primaryAudit.kkCoeffUnificationInvariant / (2 * Math.PI)) * lWarp
    return { invariant, lWarp }
  }
  const closureBridge = evalPrimaryInvariantAtR(exactClosureCutoffRatioLambdaOverK)
  const besselAtClosure = evaluateScaledModifiedBesselIK(exactClosureCutoffRatioLambdaOverK)
  const k0OverK1Closure = besselAtClosure.expPosX_K0 / besselAtClosure.expPosX_K1
  const dLWarpDlnRAtClosure =
    exactClosureCutoffRatioLambdaOverK * (1 / k0OverK1Closure - k0OverK1Closure) - 1
  const dInvariantDlnLambdaOverK = primaryAudit.uvBetaUnificationInvariant / (2 * Math.PI)
  const dInvariantLocalTotalDlnRAtClosure =
    dInvariantDlnLambdaOverK +
    (primaryAudit.kkCoeffUnificationInvariant / (2 * Math.PI)) * dLWarpDlnRAtClosure
  const fdStepLnR = 1e-6
  const dInvariantLocalTotalFiniteDiffCrossCheck =
    (evalPrimaryInvariantAtR(exactClosureCutoffRatioLambdaOverK * Math.exp(fdStepLnR)).invariant -
      evalPrimaryInvariantAtR(exactClosureCutoffRatioLambdaOverK * Math.exp(-fdStepLnR)).invariant) /
    (2 * fdStepLnR)
  const dInvariantLocalSlopeAnalyticVsFdError = Math.abs(
    dInvariantLocalTotalDlnRAtClosure - dInvariantLocalTotalFiniteDiffCrossCheck,
  )

  // Explicit UV-brane scale matching audit: evaluate alpha_i^{-1}(mu = k) - Delta_i at the actual
  // UV brane curvature scale k = 5.6256e17 GeV for M1 at canonical Lambda_UV = M_Pl_red.
  const uvBraneCurvatureScaleKGeV = PHYSICAL_ANCHORS.ultravioletCutoffGeV
  const uvBraneStateAtK = evolveToScaleRk4(
    PHYSICAL_ANCHORS.fineStructureInverseAtZ,
    PHYSICAL_ANCHORS.weakMixingSinSquaredAtZ,
    PHYSICAL_ANCHORS.strongCouplingAtZ,
    uvBraneCurvatureScaleKGeV,
    benchmarkThresholdMkkGeV,
    BENCHMARK_SPLIT_ADJOINT_BETAS,
    true,
    64,
  )
  const m1MPlShift = planckCutoffRow.totalTracelessShift
  const eff1AtK = uvBraneStateAtK.inverseAlpha1 - m1MPlShift[0]
  const eff2AtK = uvBraneStateAtK.inverseAlpha2 - m1MPlShift[1]
  const eff3AtK = uvBraneStateAtK.inverseAlpha3 - m1MPlShift[2]
  const spreadAtUvBraneK =
    Math.max(eff1AtK, eff2AtK, eff3AtK) - Math.min(eff1AtK, eff2AtK, eff3AtK)
  const bestGutScaleAtCanonicalMPlGeV = planckCutoffRow.evaluation.bestGutScaleGeV
  const uvBraneOverGutScaleRatio = uvBraneCurvatureScaleKGeV / bestGutScaleAtCanonicalMPlGeV

  const cutoffSensitivityDisclosure = {
    primaryModelId: primarySpec.modelId,
    dInvariantDlnLambdaOverK,
    dInvariantLocalTotalDlnRAtClosure,
    dInvariantLocalTotalFiniteDiffCrossCheck,
    dInvariantLocalSlopeAnalyticVsFdError,
    exactClosureCutoffRatioLambdaOverK,
    requiredUnificationInvariantAtClosure: closureBridge.invariant,
    effectiveWarpLogAtClosure: closureBridge.lWarp,
    bareOneSigmaCutoffBand: [bareOneSigmaLowR, bareOneSigmaHighR] as readonly [number, number],
    propagatedOneSigmaCutoffBand: [propOneSigmaLowR, propOneSigmaHighR] as readonly [number, number],
    integerGridInsideBareOneSigma: integerOnlyRows.some(
      (row) => row.evaluation.allThreeInsideOneSigmaBare,
    ),
    canonicalReducedPlanckInsideBareOneSigma: planckCutoffRow.evaluation.allThreeInsideOneSigmaBare,
    integerGridInsidePropagatedOneSigma: integerOnlyRows.some(
      (row) => row.evaluation.allThreeInsideOneSigmaPropagated,
    ),
    uvBraneCurvatureScaleKGeV,
    bestGutScaleAtCanonicalMPlGeV,
    uvBraneOverGutScaleRatio,
    spreadAtUvBraneK,
    uvBraneMatchingAndProtonDecayCaveat:
      `Effective 4D matching occurs at M_GUT = k / ${uvBraneOverGutScaleRatio.toFixed(2)} (${bestGutScaleAtCanonicalMPlGeV.toExponential(4)} GeV vs UV brane k = ${uvBraneCurvatureScaleKGeV.toExponential(4)} GeV, where spreadAtUvBraneK = ${spreadAtUvBraneK.toFixed(4)}); matching directly at mu = k requires lowering k to ~3.64e16 GeV (L_5 ~ 31 to keep M_KK >= 3.4 TeV) or non-universal O(${spreadAtUvBraneK.toFixed(1)}) bare UV-brane shifts. Proton lifetime tau_p = ${planckCutoffRow.evaluation.protonLifetimeConservativeYears.toExponential(2)} yr uses 4D dim-6 X,Y exchange at M_GUT; in the 5D (-,+) orbifold m_1(-,+) = ${(firstMinusPlusXyKkMassGeV / 1000).toFixed(2)} TeV, so proton stability relies on UV-localized 1st/2nd-generation fermions (c > 1/2) and absence of flavor-mixing decay via c(10_3) = 0.`,
  }

  return {
    benchmarkDepthL5,
    benchmarkThresholdMkkGeV,
    firstPlusPlusGaugeKkMassGeV,
    firstMinusPlusXyKkMassGeV,
    firstPlusMinusLightModeMassGeV,
    warpLogLengthKPiR,
    warpEpsilon,
    bulkFiveDCouplingKg5Squared,
    ndaCutoffOverKSu5,
    ndaCutoffOverKSpin10,
    reducedPlanckOverK,
    fiveDGravityScaleM5OverK,
    besselWronskianMaxErrorJY,
    besselWronskianMaxErrorIK,
    sm5fElectromagneticBeta,
    sm5fTwoLoopQcdBeta33,
    rk4StepConvergenceError64Vs128,
    kkModeSumConvergence200Vs400AtL34,
    uvOrbifoldBetaDirectModeSumCrossCheck,
    baselineBlktZero,
    negativeControlUnbrokenSu5,
    negativeControlWrongSignParity,
    modelAudits,
    cutoffSensitivityDisclosure,
  }
}

// =================================================================================================
// PART B: STRICTLY UNDER-PARAMETERIZED PREDICTIVE (k_d <= 12 < 18, k_c = 0) Z/24 BULK-FLUX &
//         NATIVE Z[zeta_9] TRIALITY FLAVOR AUDIT, OUT-OF-SAMPLE CV, MDL/BIC, AND 5,000-TRIAL NULL
// =================================================================================================

function makeZeroComplexMatrix3(): ComplexMatrix3 {
  return [
    [ZERO_COMPLEX, ZERO_COMPLEX, ZERO_COMPLEX],
    [ZERO_COMPLEX, ZERO_COMPLEX, ZERO_COMPLEX],
    [ZERO_COMPLEX, ZERO_COMPLEX, ZERO_COMPLEX],
  ]
}

function makeIdentityComplexMatrix3(): ComplexMatrix3 {
  return [
    [ONE_COMPLEX, ZERO_COMPLEX, ZERO_COMPLEX],
    [ZERO_COMPLEX, ONE_COMPLEX, ZERO_COMPLEX],
    [ZERO_COMPLEX, ZERO_COMPLEX, ONE_COMPLEX],
  ]
}

function multiplyComplexMatrix3(left: ComplexMatrix3, right: ComplexMatrix3): ComplexMatrix3 {
  const product = makeZeroComplexMatrix3()
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      let acc = ZERO_COMPLEX
      for (let inner = 0; inner < 3; inner += 1) {
        acc = addComplex(acc, multiplyComplex(left[row]![inner]!, right[inner]![col]!))
      }
      product[row]![col] = acc
    }
  }
  return product
}

function transposeComplexMatrix3(matrix: ComplexMatrix3): ComplexMatrix3 {
  return [
    [matrix[0][0], matrix[1][0], matrix[2][0]],
    [matrix[0][1], matrix[1][1], matrix[2][1]],
    [matrix[0][2], matrix[1][2], matrix[2][2]],
  ]
}

function conjugateTransposeComplexMatrix3(matrix: ComplexMatrix3): ComplexMatrix3 {
  return [
    [conjugateComplex(matrix[0][0]), conjugateComplex(matrix[1][0]), conjugateComplex(matrix[2][0])],
    [conjugateComplex(matrix[0][1]), conjugateComplex(matrix[1][1]), conjugateComplex(matrix[2][1])],
    [conjugateComplex(matrix[0][2]), conjugateComplex(matrix[1][2]), conjugateComplex(matrix[2][2])],
  ]
}

function applyRealDiagonalSandwich3(
  leftProfile: readonly [number, number, number],
  innerMatrix: ComplexMatrix3,
  rightProfile: readonly [number, number, number],
): ComplexMatrix3 {
  const result = makeZeroComplexMatrix3()
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      result[row]![col] = scaleComplex(
        innerMatrix[row]![col]!,
        leftProfile[row]! * rightProfile[col]!,
      )
    }
  }
  return result
}

function frobeniusNormMatrix3(matrix: ComplexMatrix3): number {
  let sumSq = 0
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      sumSq += squaredMagnitudeComplex(matrix[row]![col]!)
    }
  }
  return Math.sqrt(sumSq)
}

function frobeniusDifferenceMatrix3(left: ComplexMatrix3, right: ComplexMatrix3): number {
  let sumSq = 0
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      sumSq += squaredMagnitudeComplex(subtractComplex(left[row]![col]!, right[row]![col]!))
    }
  }
  return Math.sqrt(sumSq)
}

// Method 1: One-sided complex Jacobi SVD on M^dagger
function svdComplex3x3Jacobi(inputMatrix: ComplexMatrix3): {
  readonly singularValues: readonly [number, number, number]
  readonly leftUnitary: ComplexMatrix3
  readonly rightUnitary: ComplexMatrix3
} {
  const source = conjugateTransposeComplexMatrix3(inputMatrix)
  const work: ComplexMatrix3 = [
    [source[0][0], source[0][1], source[0][2]],
    [source[1][0], source[1][1], source[1][2]],
    [source[2][0], source[2][1], source[2][2]],
  ]
  const vMat = makeIdentityComplexMatrix3()
  const pairs: readonly (readonly [0 | 1 | 2, 0 | 1 | 2])[] = [
    [0, 1],
    [0, 2],
    [1, 2],
  ]
  for (let sweep = 0; sweep < 64; sweep += 1) {
    let maxCos = 0
    for (const [c1, c2] of pairs) {
      let n1 = 0
      let n2 = 0
      let inner = ZERO_COMPLEX
      for (let r = 0; r < 3; r += 1) {
        const e1 = work[r]![c1]!
        const e2 = work[r]![c2]!
        n1 += squaredMagnitudeComplex(e1)
        n2 += squaredMagnitudeComplex(e2)
        inner = addComplex(inner, multiplyComplex(conjugateComplex(e1), e2))
      }
      const mag = magnitudeComplex(inner)
      const denom = Math.sqrt(n1 * n2)
      if (denom === 0) continue
      const cosRatio = mag / denom
      if (cosRatio > maxCos) maxCos = cosRatio
      if (cosRatio < 1e-16) continue

      const phase = scaleComplex(inner, 1 / mag)
      const tau = (n2 - n1) / (2 * mag)
      const t =
        tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
      const c = 1 / Math.sqrt(1 + t * t)
      const s = t * c
      const sPhase = scaleComplex(phase, s)
      const negSConj = scaleComplex(conjugateComplex(phase), -s)

      for (let r = 0; r < 3; r += 1) {
        const w1 = work[r]![c1]!
        const w2 = work[r]![c2]!
        work[r]![c1] = addComplex(scaleComplex(w1, c), multiplyComplex(negSConj, w2))
        work[r]![c2] = addComplex(multiplyComplex(sPhase, w1), scaleComplex(w2, c))

        const v1 = vMat[r]![c1]!
        const v2 = vMat[r]![c2]!
        vMat[r]![c1] = addComplex(scaleComplex(v1, c), multiplyComplex(negSConj, v2))
        vMat[r]![c2] = addComplex(multiplyComplex(sPhase, v1), scaleComplex(v2, c))
      }
    }
    if (maxCos < 1e-15) break
  }
  const norms: [number, number, number] = [0, 0, 0]
  for (let c = 0; c < 3; c += 1) {
    let sSq = 0
    for (let r = 0; r < 3; r += 1) sSq += squaredMagnitudeComplex(work[r]![c]!)
    norms[c] = Math.sqrt(sSq)
  }
  const order = [0, 1, 2].sort((a, b) => norms[a]! - norms[b]!)
  const uLeft = makeZeroComplexMatrix3()
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      uLeft[r]![c] = vMat[r]![order[c]!]!
    }
  }
  const sigmas: readonly [number, number, number] = [
    norms[order[0]!]!,
    norms[order[1]!]!,
    norms[order[2]!]!,
  ]
  const uDagM = multiplyComplexMatrix3(conjugateTransposeComplexMatrix3(uLeft), inputMatrix)
  const vRight = makeZeroComplexMatrix3()
  for (let col = 0; col < 3; col += 1) {
    const sVal = sigmas[col]!
    if (sVal > 1e-30) {
      for (let row = 0; row < 3; row += 1) {
        vRight[row]![col] = scaleComplex(conjugateComplex(uDagM[col]![row]!), 1 / sVal)
      }
    }
  }
  return { singularValues: sigmas, leftUnitary: uLeft, rightUnitary: vRight }
}

// Method 2: Independent Hermitian Jacobi eigendecomposition of H = Y Y^dagger
function hermitianDiagonalize3x3Jacobi(inputMatrix: ComplexMatrix3): {
  readonly eigenvalues: readonly [number, number, number]
  readonly eigenvectors: ComplexMatrix3
} {
  const h: ComplexMatrix3 = [
    [inputMatrix[0][0], inputMatrix[0][1], inputMatrix[0][2]],
    [inputMatrix[1][0], inputMatrix[1][1], inputMatrix[1][2]],
    [inputMatrix[2][0], inputMatrix[2][1], inputMatrix[2][2]],
  ]
  const u = makeIdentityComplexMatrix3()
  const pairs: readonly (readonly [0 | 1 | 2, 0 | 1 | 2])[] = [
    [0, 1],
    [0, 2],
    [1, 2],
  ]

  for (let sweep = 0; sweep < 80; sweep += 1) {
    let maxOff = 0
    for (const [p, q] of pairs) {
      const mag = magnitudeComplex(h[p]![q]!)
      if (mag > maxOff) maxOff = mag
    }
    if (maxOff < 1e-16) break

    for (const [p, q] of pairs) {
      const entry = h[p]![q]!
      const mag = magnitudeComplex(entry)
      if (mag < 1e-18) continue
      const phase = scaleComplex(entry, 1 / mag)
      const diagP = h[p]![p]!.real
      const diagQ = h[q]![q]!.real
      const tau = (diagQ - diagP) / (2 * mag)
      const t =
        tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
      const c = 1 / Math.sqrt(1 + t * t)
      const s = t * c
      const sPhase = scaleComplex(phase, s)
      const negSConj = scaleComplex(conjugateComplex(phase), -s)

      h[p]![p] = makeComplex(diagP - t * mag, 0)
      h[q]![q] = makeComplex(diagQ + t * mag, 0)
      h[p]![q] = ZERO_COMPLEX
      h[q]![p] = ZERO_COMPLEX

      const other = (3 - p - q) as 0 | 1 | 2
      const hOp = h[other]![p]!
      const hOq = h[other]![q]!
      const newOp = addComplex(scaleComplex(hOp, c), multiplyComplex(negSConj, hOq))
      const newOq = addComplex(multiplyComplex(sPhase, hOp), scaleComplex(hOq, c))
      h[other]![p] = newOp
      h[p]![other] = conjugateComplex(newOp)
      h[other]![q] = newOq
      h[q]![other] = conjugateComplex(newOq)

      for (let r = 0; r < 3; r += 1) {
        const up = u[r]![p]!
        const uq = u[r]![q]!
        u[r]![p] = addComplex(scaleComplex(up, c), multiplyComplex(negSConj, uq))
        u[r]![q] = addComplex(multiplyComplex(sPhase, up), scaleComplex(uq, c))
      }
    }
  }

  const rawEigs: [number, number, number] = [h[0][0].real, h[1][1].real, h[2][2].real]
  const order = [0, 1, 2].sort((a, b) => rawEigs[a]! - rawEigs[b]!)
  const sortedU = makeZeroComplexMatrix3()
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      sortedU[r]![c] = u[r]![order[c]!]!
    }
  }
  return {
    eigenvalues: [rawEigs[order[0]!]!, rawEigs[order[1]!]!, rawEigs[order[2]!]!],
    eigenvectors: sortedU,
  }
}

function takagiFactorization3x3(symmetricInput: ComplexMatrix3): {
  readonly masses: readonly [number, number, number]
  readonly unitary: ComplexMatrix3
  readonly residual: number
} {
  const sym: ComplexMatrix3 = [
    [
      symmetricInput[0][0],
      scaleComplex(addComplex(symmetricInput[0][1], symmetricInput[1][0]), 0.5),
      scaleComplex(addComplex(symmetricInput[0][2], symmetricInput[2][0]), 0.5),
    ],
    [
      scaleComplex(addComplex(symmetricInput[0][1], symmetricInput[1][0]), 0.5),
      symmetricInput[1][1],
      scaleComplex(addComplex(symmetricInput[1][2], symmetricInput[2][1]), 0.5),
    ],
    [
      scaleComplex(addComplex(symmetricInput[0][2], symmetricInput[2][0]), 0.5),
      scaleComplex(addComplex(symmetricInput[1][2], symmetricInput[2][1]), 0.5),
      symmetricInput[2][2],
    ],
  ]
  const svd = svdComplex3x3Jacobi(sym)
  const v = svd.rightUnitary
  const rawDiag = multiplyComplexMatrix3(
    multiplyComplexMatrix3(transposeComplexMatrix3(v), sym),
    v,
  )
  const unitary = makeZeroComplexMatrix3()
  for (let col = 0; col < 3; col += 1) {
    const d = rawDiag[col]![col]!
    const mag = magnitudeComplex(d)
    const halfAngle = mag > 1e-30 ? -0.5 * Math.atan2(d.imaginary, d.real) : 0
    const ph = makeComplex(Math.cos(halfAngle), Math.sin(halfAngle))
    for (let row = 0; row < 3; row += 1) {
      unitary[row]![col] = multiplyComplex(v[row]![col]!, ph)
    }
  }
  const check = multiplyComplexMatrix3(
    multiplyComplexMatrix3(transposeComplexMatrix3(unitary), sym),
    unitary,
  )
  const target: ComplexMatrix3 = [
    [makeComplex(svd.singularValues[0]), ZERO_COMPLEX, ZERO_COMPLEX],
    [ZERO_COMPLEX, makeComplex(svd.singularValues[1]), ZERO_COMPLEX],
    [ZERO_COMPLEX, ZERO_COMPLEX, makeComplex(svd.singularValues[2])],
  ]
  const scale = Math.max(frobeniusNormMatrix3(target), 1e-30)
  return {
    masses: svd.singularValues,
    unitary,
    residual: frobeniusDifferenceMatrix3(check, target) / scale,
  }
}

interface CkmObservables {
  readonly vUs: number
  readonly vCb: number
  readonly vUb: number
  readonly jarlskogSigned: number
  readonly jarlskogAbsolute: number
  readonly deltaCkmDegrees: number
  readonly unitarityError: number
}

function extractCkmObservablesFromUnitary(ckmMatrix: ComplexMatrix3): CkmObservables {
  const unitarityError = frobeniusDifferenceMatrix3(
    multiplyComplexMatrix3(conjugateTransposeComplexMatrix3(ckmMatrix), ckmMatrix),
    makeIdentityComplexMatrix3(),
  )
  const vUs = magnitudeComplex(ckmMatrix[0][1])
  const vCb = magnitudeComplex(ckmMatrix[1][2])
  const vUb = magnitudeComplex(ckmMatrix[0][2])
  const jarlskogSigned = multiplyComplex(
    multiplyComplex(ckmMatrix[0][0], ckmMatrix[1][1]),
    multiplyComplex(conjugateComplex(ckmMatrix[0][1]), conjugateComplex(ckmMatrix[1][0])),
  ).imaginary
  const jarlskogAbsolute = Math.abs(jarlskogSigned)

  const cos13Sq = 1 - vUb * vUb
  if (cos13Sq <= 1e-14) {
    return {
      vUs,
      vCb,
      vUb,
      jarlskogSigned,
      jarlskogAbsolute,
      deltaCkmDegrees: 0,
      unitarityError,
    }
  }
  const sin12Sq = checkedUnitInterval((vUs * vUs) / cos13Sq, 'sin^2 theta_12 CKM')
  const sin23Sq = checkedUnitInterval((vCb * vCb) / cos13Sq, 'sin^2 theta_23 CKM')
  const vCdSq = squaredMagnitudeComplex(ckmMatrix[1][0])
  const yTerm = 2 * jarlskogAbsolute
  const xTerm = cos13Sq * (vCdSq - sin12Sq * (1 - sin23Sq) - (1 - sin12Sq) * sin23Sq * vUb * vUb)
  const deltaCkmDegrees =
    Math.hypot(yTerm, xTerm) > 1e-22 ? Math.atan2(yTerm, xTerm) * RADIANS_TO_DEGREES : 0

  return {
    vUs,
    vCb,
    vUb,
    jarlskogSigned,
    jarlskogAbsolute,
    deltaCkmDegrees,
    unitarityError,
  }
}

const ZETA_9_POWERS: readonly ComplexNumber[] = Array.from({ length: 9 }, (_, k) =>
  makeComplex(Math.cos((2 * Math.PI * k) / 9), Math.sin((2 * Math.PI * k) / 9)),
)

function buildDiagonalZeta9Matrix(exponents: readonly [number, number, number]): ComplexMatrix3 {
  const z0 = ZETA_9_POWERS[((exponents[0] % 9) + 9) % 9]!
  const z1 = ZETA_9_POWERS[((exponents[1] % 9) + 9) % 9]!
  const z2 = ZETA_9_POWERS[((exponents[2] % 9) + 9) % 9]!
  return [
    [z0, ZERO_COMPLEX, ZERO_COMPLEX],
    [ZERO_COMPLEX, z1, ZERO_COMPLEX],
    [ZERO_COMPLEX, ZERO_COMPLEX, z2],
  ]
}

function buildCanonicalFlavorBaseMatrices(): {
  readonly fourierF3: ComplexMatrix3
  readonly fourierF3Dag: ComplexMatrix3
  readonly realHartleyH3: ComplexMatrix3
  readonly realPermQutritP3M3: ComplexMatrix3
  readonly legacyBaselineDownTexture: ComplexMatrix3
} {
  const invSqrt3 = 1 / Math.sqrt(3)
  const fourierF3: ComplexMatrix3 = [
    [makeComplex(invSqrt3), makeComplex(invSqrt3), makeComplex(invSqrt3)],
    [
      makeComplex(invSqrt3),
      scaleComplex(CUBIC_UNIT_OMEGA, invSqrt3),
      scaleComplex(CUBIC_UNIT_OMEGA_SQUARED, invSqrt3),
    ],
    [
      makeComplex(invSqrt3),
      scaleComplex(CUBIC_UNIT_OMEGA_SQUARED, invSqrt3),
      scaleComplex(CUBIC_UNIT_OMEGA, invSqrt3),
    ],
  ]
  const fourierF3Dag = conjugateTransposeComplexMatrix3(fourierF3)
  const cPlus = 0.5 * (-1 + Math.sqrt(3))
  const cMinus = 0.5 * (-1 - Math.sqrt(3))
  const realHartleyH3: ComplexMatrix3 = [
    [makeComplex(invSqrt3), makeComplex(invSqrt3), makeComplex(invSqrt3)],
    [makeComplex(invSqrt3), makeComplex(cPlus * invSqrt3), makeComplex(cMinus * invSqrt3)],
    [makeComplex(invSqrt3), makeComplex(cMinus * invSqrt3), makeComplex(cPlus * invSqrt3)],
  ]
  const realQutritM3: ComplexMatrix3 = [
    [makeComplex(-1 / 3), makeComplex(2 / 3), makeComplex(2 / 3)],
    [makeComplex(2 / 3), makeComplex(-1 / 3), makeComplex(2 / 3)],
    [makeComplex(2 / 3), makeComplex(2 / 3), makeComplex(-1 / 3)],
  ]
  const realCyclicPermP3: ComplexMatrix3 = [
    [ZERO_COMPLEX, ONE_COMPLEX, ZERO_COMPLEX],
    [ZERO_COMPLEX, ZERO_COMPLEX, ONE_COMPLEX],
    [ONE_COMPLEX, ZERO_COMPLEX, ZERO_COMPLEX],
  ]
  const realPermQutritP3M3 = multiplyComplexMatrix3(realCyclicPermP3, realQutritM3)
  const legacyDiag: ComplexMatrix3 = [
    [ONE_COMPLEX, ZERO_COMPLEX, ZERO_COMPLEX],
    [ZERO_COMPLEX, IMAGINARY_UNIT, ZERO_COMPLEX],
    [ZERO_COMPLEX, ZERO_COMPLEX, CUBIC_UNIT_OMEGA],
  ]
  const legacyBaselineDownTexture = multiplyComplexMatrix3(legacyDiag, fourierF3Dag)
  return { fourierF3, fourierF3Dag, realHartleyH3, realPermQutritP3M3, legacyBaselineDownTexture }
}

const CANONICAL_BASES = buildCanonicalFlavorBaseMatrices()
const ELECTROWEAK_DEPTH_L = 38

function warpedZeroModeOverlap(bulkExponentC: number, integerDepthElectroweak: number): number {
  const kL = integerDepthElectroweak * GOLDEN_LOG_STEP
  const exponent = 1 - 2 * bulkExponentC
  if (Math.abs(exponent) < 1e-12) return 1 / Math.sqrt(kL)
  const scaled = exponent * kL
  if (scaled < -60) return Math.sqrt(-exponent) * Math.exp(0.5 * scaled)
  return Math.sqrt(exponent / (1 - Math.exp(-scaled)))
}

// Precomputed exact Z/24 bulk-flux overlap table for n in [-12, 36] (c = n / 24)
const Z24_MIN_INT = -12
const Z24_MAX_INT = 36
const Z24_OVERLAP_TABLE: readonly number[] = Array.from(
  { length: Z24_MAX_INT - Z24_MIN_INT + 1 },
  (_, idx) => warpedZeroModeOverlap((Z24_MIN_INT + idx) / 24, ELECTROWEAK_DEPTH_L),
)

function z24Overlap(n: number): number {
  if (!Number.isInteger(n) || n < Z24_MIN_INT || n > Z24_MAX_INT) {
    throw new Error(`Z/24 flux integer out of precomputed bounds [${Z24_MIN_INT}, ${Z24_MAX_INT}]: ${n}`)
  }
  return Z24_OVERLAP_TABLE[n - Z24_MIN_INT]!
}

function z24Profile(triple: readonly [number, number, number]): readonly [number, number, number] {
  return [z24Overlap(triple[0]), z24Overlap(triple[1]), z24Overlap(triple[2])]
}

function computeMaxNonZ9PhaseResidual(matrices: readonly ComplexMatrix3[]): number {
  let maxResidual = 0
  for (const mat of matrices) {
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        const z = mat[r]![c]!
        const mag = magnitudeComplex(z)
        if (mag < 1e-14) continue
        const res = Math.abs(Math.sin(9 * Math.atan2(z.imaginary, z.real)))
        if (res > maxResidual) maxResidual = res
      }
    }
  }
  return maxResidual
}

export interface PredictiveFlavorObservableRow {
  readonly observableName: string
  readonly sector: 'quark_mass' | 'charged_lepton_mass' | 'ckm' | 'pmns_and_neutrino'
  readonly predictedValue: number
  readonly targetValue: number
  readonly ratioPredictedOverTarget: number
  readonly log10Residual: number | null
  readonly pullSigma: number
}

export interface PredictiveFlavorTierReport {
  readonly modelId: string
  readonly description: string
  readonly continuousParameterCount: number
  readonly discreteParameterCount: number
  readonly parameterBreakdown: string
  readonly degreesOfFreedom: number
  readonly isStrictlyPredictive: boolean
  readonly discreteParameterBitsMdl: number
  readonly maxNonZ9PhaseResidual: number
  readonly maxUvConditionNumber: number
  readonly fluxSummary: string
  readonly vUs: number
  readonly vCb: number
  readonly vUb: number
  readonly deltaCkmDegrees: number
  readonly jarlskogSigned: number
  readonly jarlskogAbsolute: number
  readonly sin2Theta12: number
  readonly sin2Theta23: number
  readonly sin2Theta13: number
  readonly deltaMass21SqEv2: number
  readonly deltaMass31SqEv2: number
  readonly neutrinoMassRatioR: number
  readonly ckmUnitarityErrorSvd: number
  readonly ckmUnitarityErrorHermitian: number
  readonly dualMethodMaxVijDifference: number
  readonly dualMethodJarlskogDifference: number
  readonly chargedFermionLog10RmsDex: number
  readonly finiteLogResidualCount: number
  readonly finiteOnlyLog10RmsDex: number | null
  readonly allEighteenLog10RmsDex: number | null
  readonly chiSquaredTotal: number
  readonly genuineReducedChiSquared: number | null
  readonly chiSquaredPerEighteen: number
  readonly bicChiSquared: number
  readonly bicFactorTwoDex: number | null
  readonly mdlTotalBitsPdg: number
  readonly observablesWithinFactorTwo: number
  readonly observablesWithinThreeSigma: number
  readonly worstObservableName: string
  readonly worstPullSigma: number
  readonly entries: readonly PredictiveFlavorObservableRow[]
}

function evaluateEighteenFlavorModelWithDualCheck(args: {
  readonly modelId: string
  readonly description: string
  readonly continuousParameterCount: number
  readonly discreteParameterCount: number
  readonly parameterBreakdown: string
  readonly discreteParameterBitsMdl: number
  readonly fluxSummary: string
  readonly profQ: readonly [number, number, number]
  readonly profU: readonly [number, number, number]
  readonly profD: readonly [number, number, number]
  readonly profL: readonly [number, number, number]
  readonly profE: readonly [number, number, number]
  readonly profNuR: readonly [number, number, number]
  readonly seesawDepthLr: number
  readonly upTexture: ComplexMatrix3
  readonly downTexture: ComplexMatrix3
  readonly leptonTexture: ComplexMatrix3
  readonly neutrinoTexture: ComplexMatrix3
  readonly majoranaInvTexture: ComplexMatrix3
}): PredictiveFlavorTierReport {
  const maxNonZ9PhaseResidual = computeMaxNonZ9PhaseResidual([
    args.upTexture,
    args.downTexture,
    args.leptonTexture,
    args.neutrinoTexture,
    args.majoranaInvTexture,
  ])
  const condOf = (mat: ComplexMatrix3): number => {
    const s = svdComplex3x3Jacobi(mat).singularValues
    return s[0] > 1e-15 ? s[2] / s[0] : Number.POSITIVE_INFINITY
  }
  const maxUvConditionNumber = Math.max(
    condOf(args.upTexture),
    condOf(args.downTexture),
    condOf(args.leptonTexture),
    condOf(args.neutrinoTexture),
  )

  const vOverSqrt2 = PHYSICAL_ANCHORS.electroweakVacuumExpectationGeV / Math.SQRT2
  const seesawScaleGeV =
    PHYSICAL_ANCHORS.ultravioletCutoffGeV * Math.pow(GOLDEN_WARP_STEP_W, args.seesawDepthLr)

  const yUp = applyRealDiagonalSandwich3(args.profQ, args.upTexture, args.profU)
  const yDown = applyRealDiagonalSandwich3(args.profQ, args.downTexture, args.profD)
  const yLepton = applyRealDiagonalSandwich3(args.profL, args.leptonTexture, args.profE)
  const yNuDirac = applyRealDiagonalSandwich3(args.profL, args.neutrinoTexture, args.profNuR)

  // Method 1: One-sided complex Jacobi SVD
  const svdUp = svdComplex3x3Jacobi(yUp)
  const svdDown = svdComplex3x3Jacobi(yDown)
  const svdLepton = svdComplex3x3Jacobi(yLepton)
  const ckmSvd = multiplyComplexMatrix3(
    conjugateTransposeComplexMatrix3(svdUp.leftUnitary),
    svdDown.leftUnitary,
  )
  const obsSvd = extractCkmObservablesFromUnitary(ckmSvd)

  // Method 2: Independent Hermitian Jacobi eigendecomposition of Y Y^dagger
  const hUp = multiplyComplexMatrix3(yUp, conjugateTransposeComplexMatrix3(yUp))
  const hDown = multiplyComplexMatrix3(yDown, conjugateTransposeComplexMatrix3(yDown))
  const eigUp = hermitianDiagonalize3x3Jacobi(hUp)
  const eigDown = hermitianDiagonalize3x3Jacobi(hDown)
  const ckmHerm = multiplyComplexMatrix3(
    conjugateTransposeComplexMatrix3(eigUp.eigenvectors),
    eigDown.eigenvectors,
  )
  const obsHerm = extractCkmObservablesFromUnitary(ckmHerm)

  let dualMethodMaxVijDifference = 0
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      const diff = Math.abs(magnitudeComplex(ckmSvd[r]![c]!) - magnitudeComplex(ckmHerm[r]![c]!))
      if (diff > dualMethodMaxVijDifference) dualMethodMaxVijDifference = diff
    }
  }
  const dualMethodJarlskogDifference = Math.abs(obsSvd.jarlskogAbsolute - obsHerm.jarlskogAbsolute)

  // Neutrino Type-I seesaw
  const nuSym = multiplyComplexMatrix3(
    multiplyComplexMatrix3(yNuDirac, args.majoranaInvTexture),
    transposeComplexMatrix3(yNuDirac),
  )
  const takagi = takagiFactorization3x3(nuSym)
  const seesawPrefactorEv = ((vOverSqrt2 * vOverSqrt2) / seesawScaleGeV) * 1e9
  const mNu: [number, number, number] = [
    takagi.masses[0] * seesawPrefactorEv,
    takagi.masses[1] * seesawPrefactorEv,
    takagi.masses[2] * seesawPrefactorEv,
  ]
  const dm21Sq = mNu[1] * mNu[1] - mNu[0] * mNu[0]
  const dm31Sq = mNu[2] * mNu[2] - mNu[0] * mNu[0]
  const neutrinoMassRatioR = dm31Sq > 0 ? dm21Sq / dm31Sq : 0
  const pmns = multiplyComplexMatrix3(
    conjugateTransposeComplexMatrix3(svdLepton.leftUnitary),
    takagi.unitary,
  )
  const uE2Sq = squaredMagnitudeComplex(pmns[0][1])
  const uE3Sq = squaredMagnitudeComplex(pmns[0][2])
  const uMu3Sq = squaredMagnitudeComplex(pmns[1][2])
  const cos13SqLep = 1 - uE3Sq
  const sin2Theta13 = uE3Sq
  const sin2Theta12 = uE2Sq / cos13SqLep
  const sin2Theta23 = uMu3Sq / cos13SqLep

  const qT = PHYSICAL_ANCHORS.quarkMassesAtZGeV
  const lT = PHYSICAL_ANCHORS.leptonMassesAtZGeV
  const cT = PHYSICAL_ANCHORS.ckmTargetsAtZ
  const nT = PHYSICAL_ANCHORS.nufit6NormalOrderingTargets
  const unc = PHYSICAL_ANCHORS.flavorUncertainties

  const spec: readonly [string, PredictiveFlavorObservableRow['sector'], number, number, number][] = [
    ['m_u(M_Z) [GeV]', 'quark_mass', svdUp.singularValues[0] * vOverSqrt2, qT.up, qT.up * unc.upRelative],
    ['m_c(M_Z) [GeV]', 'quark_mass', svdUp.singularValues[1] * vOverSqrt2, qT.charm, qT.charm * unc.charmRelative],
    ['m_t(M_Z) [GeV]', 'quark_mass', svdUp.singularValues[2] * vOverSqrt2, qT.top, qT.top * unc.topRelative],
    ['m_d(M_Z) [GeV]', 'quark_mass', svdDown.singularValues[0] * vOverSqrt2, qT.down, qT.down * unc.downRelative],
    ['m_s(M_Z) [GeV]', 'quark_mass', svdDown.singularValues[1] * vOverSqrt2, qT.strange, qT.strange * unc.strangeRelative],
    ['m_b(M_Z) [GeV]', 'quark_mass', svdDown.singularValues[2] * vOverSqrt2, qT.bottom, qT.bottom * unc.bottomRelative],
    ['m_e(M_Z) [GeV]', 'charged_lepton_mass', svdLepton.singularValues[0] * vOverSqrt2, lT.electron, lT.electron * unc.chargedLeptonMatchingRelative],
    ['m_mu(M_Z) [GeV]', 'charged_lepton_mass', svdLepton.singularValues[1] * vOverSqrt2, lT.muon, lT.muon * unc.chargedLeptonMatchingRelative],
    ['m_tau(M_Z) [GeV]', 'charged_lepton_mass', svdLepton.singularValues[2] * vOverSqrt2, lT.tau, lT.tau * unc.chargedLeptonMatchingRelative],
    ['|V_us|', 'ckm', obsSvd.vUs, cT.vUs, cT.vUs * unc.vUsRelative],
    ['|V_cb|', 'ckm', obsSvd.vCb, cT.vCb, cT.vCb * unc.vCbRelative],
    ['|V_ub|', 'ckm', obsSvd.vUb, cT.vUb, cT.vUb * unc.vUbRelative],
    ['delta_CKM [deg]', 'ckm', obsSvd.deltaCkmDegrees, cT.deltaDegrees, unc.deltaCkmDegreesAbsolute],
    ['sin^2(theta_12)', 'pmns_and_neutrino', sin2Theta12, nT.sinSquaredTheta12, nT.sinSquaredTheta12Sigma],
    ['sin^2(theta_23)', 'pmns_and_neutrino', sin2Theta23, nT.sinSquaredTheta23, nT.sinSquaredTheta23Sigma],
    ['sin^2(theta_13)', 'pmns_and_neutrino', sin2Theta13, nT.sinSquaredTheta13, nT.sinSquaredTheta13Sigma],
    ['Delta m^2_21 [eV^2]', 'pmns_and_neutrino', dm21Sq, nT.deltaMass21SquaredEv2, nT.deltaMass21SquaredSigmaEv2],
    ['Delta m^2_31 [eV^2]', 'pmns_and_neutrino', dm31Sq, nT.deltaMass31SquaredEv2, nT.deltaMass31SquaredSigmaEv2],
  ]

  const entries: PredictiveFlavorObservableRow[] = []
  let chi2Total = 0
  let chargedLogSumSq = 0
  let allLogSumSq = 0
  let finiteLogResidualCount = 0
  let within2x = 0
  let within3s = 0
  let worstPull = 0
  let worstName = ''
  const log10Of2 = Math.log10(2)

  for (const [name, sector, pred, target, sigma] of spec) {
    const pull = (pred - target) / sigma
    const ratio = pred / target
    const log10Res: number | null = pred > 0 ? Math.log10(ratio) : null
    chi2Total += pull * pull
    if ((sector === 'quark_mass' || sector === 'charged_lepton_mass') && log10Res !== null) {
      chargedLogSumSq += log10Res * log10Res
    }
    if (log10Res !== null) {
      allLogSumSq += log10Res * log10Res
      finiteLogResidualCount += 1
    }
    if (ratio >= 0.5 && ratio <= 2.0) within2x += 1
    if (Math.abs(pull) <= 3.0) within3s += 1
    if (Math.abs(pull) > worstPull) {
      worstPull = Math.abs(pull)
      worstName = name
    }
    entries.push({
      observableName: name,
      sector,
      predictedValue: pred,
      targetValue: target,
      ratioPredictedOverTarget: ratio,
      log10Residual: log10Res,
      pullSigma: pull,
    })
  }

  const totalParamCount = args.continuousParameterCount + args.discreteParameterCount
  const degreesOfFreedom = 18 - totalParamCount
  const isStrictlyPredictive = degreesOfFreedom > 0
  const genuineReducedChiSquared = isStrictlyPredictive ? chi2Total / degreesOfFreedom : null
  const bicChiSquared = chi2Total + totalParamCount * Math.log(18)
  const finiteOnlyLog10RmsDex =
    finiteLogResidualCount > 0 ? Math.sqrt(allLogSumSq / finiteLogResidualCount) : null
  const allEighteenLog10RmsDex =
    finiteLogResidualCount === 18 ? Math.sqrt(allLogSumSq / 18) : null
  // Coarse factor-of-2 texture BIC (sigma_log10 = log10(2) = 0.30103 dex) — strictly null unless all 18 log-residuals are finite!
  const bicFactorTwoDex =
    finiteLogResidualCount === 18
      ? allLogSumSq / (log10Of2 * log10Of2) + totalParamCount * Math.log(18)
      : null
  const mdlTotalBitsPdg = args.discreteParameterBitsMdl + chi2Total / (2 * Math.LN2)

  return {
    modelId: args.modelId,
    description: args.description,
    continuousParameterCount: args.continuousParameterCount,
    discreteParameterCount: args.discreteParameterCount,
    parameterBreakdown: args.parameterBreakdown,
    degreesOfFreedom,
    isStrictlyPredictive,
    discreteParameterBitsMdl: args.discreteParameterBitsMdl,
    maxNonZ9PhaseResidual,
    maxUvConditionNumber,
    fluxSummary: args.fluxSummary,
    vUs: obsSvd.vUs,
    vCb: obsSvd.vCb,
    vUb: obsSvd.vUb,
    deltaCkmDegrees: obsSvd.deltaCkmDegrees,
    jarlskogSigned: obsSvd.jarlskogSigned,
    jarlskogAbsolute: obsSvd.jarlskogAbsolute,
    sin2Theta12,
    sin2Theta23,
    sin2Theta13,
    deltaMass21SqEv2: dm21Sq,
    deltaMass31SqEv2: dm31Sq,
    neutrinoMassRatioR,
    ckmUnitarityErrorSvd: obsSvd.unitarityError,
    ckmUnitarityErrorHermitian: obsHerm.unitarityError,
    dualMethodMaxVijDifference,
    dualMethodJarlskogDifference,
    chargedFermionLog10RmsDex: Math.sqrt(chargedLogSumSq / 9),
    finiteLogResidualCount,
    finiteOnlyLog10RmsDex,
    allEighteenLog10RmsDex,
    chiSquaredTotal: chi2Total,
    genuineReducedChiSquared,
    chiSquaredPerEighteen: chi2Total / 18,
    bicChiSquared,
    bicFactorTwoDex,
    mdlTotalBitsPdg,
    observablesWithinFactorTwo: within2x,
    observablesWithinThreeSigma: within3s,
    worstObservableName: worstName,
    worstPullSigma: worstPull,
    entries,
  }
}

// Compute continuous SM_18 MDL baseline in bits over physical parameter prior ranges
function computeSm18MdlBits(): {
  readonly bicChiSquared: number
  readonly bicFactorTwoDex: number
  readonly mdlTotalBitsPdg: number
} {
  const cT = PHYSICAL_ANCHORS.ckmTargetsAtZ
  const nT = PHYSICAL_ANCHORS.nufit6NormalOrderingTargets
  const unc = PHYSICAL_ANCHORS.flavorUncertainties
  const gaussianVolumeFactor = Math.sqrt(2 * Math.PI * Math.E)

  // Log-uniform prior over 7 decades for charged masses [1e-4, 1e3] GeV -> range in ln(m) is 7 ln(10),
  // uncertainty in ln(m) is relative sigma; angles over [0, 1] or [0, 180] deg; neutrino dm^2 over 4 decades.
  const lnMassSpan = 7 * Math.LN10
  const lnNuSpan = 4 * Math.LN10
  const bitTerms: readonly number[] = [
    Math.log2(lnMassSpan / (gaussianVolumeFactor * unc.upRelative)),
    Math.log2(lnMassSpan / (gaussianVolumeFactor * unc.charmRelative)),
    Math.log2(lnMassSpan / (gaussianVolumeFactor * unc.topRelative)),
    Math.log2(lnMassSpan / (gaussianVolumeFactor * unc.downRelative)),
    Math.log2(lnMassSpan / (gaussianVolumeFactor * unc.strangeRelative)),
    Math.log2(lnMassSpan / (gaussianVolumeFactor * unc.bottomRelative)),
    Math.log2(lnMassSpan / (gaussianVolumeFactor * unc.chargedLeptonMatchingRelative)),
    Math.log2(lnMassSpan / (gaussianVolumeFactor * unc.chargedLeptonMatchingRelative)),
    Math.log2(lnMassSpan / (gaussianVolumeFactor * unc.chargedLeptonMatchingRelative)),
    Math.log2(1 / (gaussianVolumeFactor * cT.vUs * unc.vUsRelative)),
    Math.log2(1 / (gaussianVolumeFactor * cT.vCb * unc.vCbRelative)),
    Math.log2(1 / (gaussianVolumeFactor * cT.vUb * unc.vUbRelative)),
    Math.log2(180 / (gaussianVolumeFactor * unc.deltaCkmDegreesAbsolute)),
    Math.log2(1 / (gaussianVolumeFactor * nT.sinSquaredTheta12Sigma)),
    Math.log2(1 / (gaussianVolumeFactor * nT.sinSquaredTheta23Sigma)),
    Math.log2(1 / (gaussianVolumeFactor * nT.sinSquaredTheta13Sigma)),
    Math.log2(lnNuSpan / (gaussianVolumeFactor * (nT.deltaMass21SquaredSigmaEv2 / nT.deltaMass21SquaredEv2))),
    Math.log2(lnNuSpan / (gaussianVolumeFactor * (nT.deltaMass31SquaredSigmaEv2 / nT.deltaMass31SquaredEv2))),
  ]
  const mdlTotalBitsPdg = bitTerms.reduce((acc, v) => acc + Math.max(0, v), 0)
  const smBic = 18 * Math.log(18)
  return {
    bicChiSquared: smBic,
    bicFactorTwoDex: smBic,
    mdlTotalBitsPdg,
  }
}

interface DiscreteFluxConfig {
  readonly n10: readonly [number, number, number]
  readonly n5bar: readonly [number, number, number]
  readonly sU1: number
  readonly sE1: number
  readonly sE3: number
  readonly seesawDepthLr: number
  readonly p1: number
  readonly p2: number
}

// Fast evaluator for deterministic search and 5,000-trial null ensemble (zero approximations, zero sentinels!)
function evaluateDiscreteConfigFast(
  cfg: DiscreteFluxConfig,
): {
  readonly trainLog10SumSq: number | null // 9 charged-fermion masses + |V_us| (10 observables); null if any pred <= 0
  readonly heldOut7Log10SumSq: number | null // |V_cb|, |V_ub|, delta_CKM, sin2(12,23,13), dm21/dm31; null if any pred <= 0
  readonly all18Log10SumSq: number | null // all 18 observables; null if any pred <= 0
  readonly chiSquaredTotal: number
  readonly vUs: number
  readonly vCb: number
  readonly vUb: number
  readonly deltaCkmDegrees: number
  readonly jarlskogAbsolute: number
  readonly sin2Theta12: number
  readonly sin2Theta23: number
  readonly sin2Theta13: number
  readonly neutrinoMassRatioR: number
} {
  const vOverSqrt2 = PHYSICAL_ANCHORS.electroweakVacuumExpectationGeV / Math.SQRT2
  const profQ = z24Profile(cfg.n10)
  const profU = z24Profile([cfg.n10[0] + cfg.sU1, cfg.n10[1], cfg.n10[2]])
  const profD = z24Profile(cfg.n5bar)
  const profL = profD
  const profE = z24Profile([cfg.n10[0] + cfg.sE1, cfg.n10[1], cfg.n10[2] + cfg.sE3])
  const profNuR: readonly [number, number, number] = [1, 1, 1]

  const dMat = buildDiagonalZeta9Matrix([0, cfg.p1, cfg.p2])
  const downTex = multiplyComplexMatrix3(dMat, CANONICAL_BASES.fourierF3Dag)

  const svdU = svdComplex3x3Jacobi(applyRealDiagonalSandwich3(profQ, CANONICAL_BASES.fourierF3, profU))
  const svdD = svdComplex3x3Jacobi(applyRealDiagonalSandwich3(profQ, downTex, profD))
  const svdE = svdComplex3x3Jacobi(applyRealDiagonalSandwich3(profL, CANONICAL_BASES.fourierF3, profE))

  const ckm = multiplyComplexMatrix3(
    conjugateTransposeComplexMatrix3(svdU.leftUnitary),
    svdD.leftUnitary,
  )
  const obs = extractCkmObservablesFromUnitary(ckm)

  const yNu = applyRealDiagonalSandwich3(profL, downTex, profNuR)
  const nuSym = multiplyComplexMatrix3(
    multiplyComplexMatrix3(yNu, CANONICAL_BASES.fourierF3),
    transposeComplexMatrix3(yNu),
  )
  const tak = takagiFactorization3x3(nuSym)
  const seesawScaleGeV =
    PHYSICAL_ANCHORS.ultravioletCutoffGeV * Math.pow(GOLDEN_WARP_STEP_W, cfg.seesawDepthLr)
  const seesawPref = ((vOverSqrt2 * vOverSqrt2) / seesawScaleGeV) * 1e9
  const mNu0 = tak.masses[0] * seesawPref
  const mNu1 = tak.masses[1] * seesawPref
  const mNu2 = tak.masses[2] * seesawPref
  const dm21 = mNu1 * mNu1 - mNu0 * mNu0
  const dm31 = mNu2 * mNu2 - mNu0 * mNu0
  const rNu = dm31 > 0 ? dm21 / dm31 : 0

  const pmns = multiplyComplexMatrix3(
    conjugateTransposeComplexMatrix3(svdE.leftUnitary),
    tak.unitary,
  )
  const s13 = squaredMagnitudeComplex(pmns[0][2])
  const c13 = 1 - s13
  const s12 = c13 > 1e-12 ? squaredMagnitudeComplex(pmns[0][1]) / c13 : 0
  const s23 = c13 > 1e-12 ? squaredMagnitudeComplex(pmns[1][2]) / c13 : 0

  const qT = PHYSICAL_ANCHORS.quarkMassesAtZGeV
  const lT = PHYSICAL_ANCHORS.leptonMassesAtZGeV
  const cT = PHYSICAL_ANCHORS.ckmTargetsAtZ
  const nT = PHYSICAL_ANCHORS.nufit6NormalOrderingTargets
  const unc = PHYSICAL_ANCHORS.flavorUncertainties
  const rNuTarget = nT.deltaMass21SquaredEv2 / nT.deltaMass31SquaredEv2

  const sumCheckedLogSq = (pairs: readonly (readonly [number, number])[]): number | null => {
    let acc = 0
    for (const [pred, target] of pairs) {
      if (!(pred > 0) || !Number.isFinite(pred)) return null
      const d = Math.log10(pred / target)
      acc += d * d
    }
    return acc
  }

  const mU = svdU.singularValues[0] * vOverSqrt2
  const mC = svdU.singularValues[1] * vOverSqrt2
  const mT = svdU.singularValues[2] * vOverSqrt2
  const mD = svdD.singularValues[0] * vOverSqrt2
  const mS = svdD.singularValues[1] * vOverSqrt2
  const mB = svdD.singularValues[2] * vOverSqrt2
  const mE = svdE.singularValues[0] * vOverSqrt2
  const mMu = svdE.singularValues[1] * vOverSqrt2
  const mTau = svdE.singularValues[2] * vOverSqrt2

  const trainLog10SumSq = sumCheckedLogSq([
    [mU, qT.up],
    [mC, qT.charm],
    [mT, qT.top],
    [mD, qT.down],
    [mS, qT.strange],
    [mB, qT.bottom],
    [mE, lT.electron],
    [mMu, lT.muon],
    [mTau, lT.tau],
    [obs.vUs, cT.vUs],
  ])

  const heldOut7Log10SumSq = sumCheckedLogSq([
    [obs.vCb, cT.vCb],
    [obs.vUb, cT.vUb],
    [obs.deltaCkmDegrees, cT.deltaDegrees],
    [s12, nT.sinSquaredTheta12],
    [s23, nT.sinSquaredTheta23],
    [s13, nT.sinSquaredTheta13],
    [rNu, rNuTarget],
  ])

  const extraEightLog10SumSq = sumCheckedLogSq([
    [obs.vCb, cT.vCb],
    [obs.vUb, cT.vUb],
    [obs.deltaCkmDegrees, cT.deltaDegrees],
    [s12, nT.sinSquaredTheta12],
    [s23, nT.sinSquaredTheta23],
    [s13, nT.sinSquaredTheta13],
    [dm21, nT.deltaMass21SquaredEv2],
    [dm31, nT.deltaMass31SquaredEv2],
  ])
  const all18Log10SumSq =
    trainLog10SumSq !== null && extraEightLog10SumSq !== null
      ? trainLog10SumSq + extraEightLog10SumSq
      : null

  const pullSq = (pred: number, target: number, sig: number): number => {
    const p = (pred - target) / sig
    return p * p
  }
  const chiSquaredTotal =
    pullSq(mU, qT.up, qT.up * unc.upRelative) +
    pullSq(mC, qT.charm, qT.charm * unc.charmRelative) +
    pullSq(mT, qT.top, qT.top * unc.topRelative) +
    pullSq(mD, qT.down, qT.down * unc.downRelative) +
    pullSq(mS, qT.strange, qT.strange * unc.strangeRelative) +
    pullSq(mB, qT.bottom, qT.bottom * unc.bottomRelative) +
    pullSq(mE, lT.electron, lT.electron * unc.chargedLeptonMatchingRelative) +
    pullSq(mMu, lT.muon, lT.muon * unc.chargedLeptonMatchingRelative) +
    pullSq(mTau, lT.tau, lT.tau * unc.chargedLeptonMatchingRelative) +
    pullSq(obs.vUs, cT.vUs, cT.vUs * unc.vUsRelative) +
    pullSq(obs.vCb, cT.vCb, cT.vCb * unc.vCbRelative) +
    pullSq(obs.vUb, cT.vUb, cT.vUb * unc.vUbRelative) +
    pullSq(obs.deltaCkmDegrees, cT.deltaDegrees, unc.deltaCkmDegreesAbsolute) +
    pullSq(s12, nT.sinSquaredTheta12, nT.sinSquaredTheta12Sigma) +
    pullSq(s23, nT.sinSquaredTheta23, nT.sinSquaredTheta23Sigma) +
    pullSq(s13, nT.sinSquaredTheta13, nT.sinSquaredTheta13Sigma) +
    pullSq(dm21, nT.deltaMass21SquaredEv2, nT.deltaMass21SquaredSigmaEv2) +
    pullSq(dm31, nT.deltaMass31SquaredEv2, nT.deltaMass31SquaredSigmaEv2)

  return {
    trainLog10SumSq,
    heldOut7Log10SumSq,
    all18Log10SumSq,
    chiSquaredTotal,
    vUs: obs.vUs,
    vCb: obs.vCb,
    vUb: obs.vUb,
    deltaCkmDegrees: obs.deltaCkmDegrees,
    jarlskogAbsolute: obs.jarlskogAbsolute,
    sin2Theta12: s12,
    sin2Theta23: s23,
    sin2Theta13: s13,
    neutrinoMassRatioR: rNu,
  }
}

// Deterministic monotone triples a >= b >= c in [minVal, maxVal]
function enumerateMonotoneTriplesInRange(
  minVal: number,
  maxVal: number,
): readonly (readonly [number, number, number])[] {
  const out: [number, number, number][] = []
  for (let a = minVal; a <= maxVal; a += 1) {
    for (let b = minVal; b <= a; b += 1) {
      for (let c = minVal; c <= b; c += 1) {
        out.push([a, b, c])
      }
    }
  }
  return out
}

// Deterministic factored search optimizer for P6, P9, and P12 — supports BOTH full-18 fitting
// AND strict zero-leakage out-of-sample CV training (charged-fermion masses + |V_us| ONLY!)
function optimizePredictiveTierDeterministic(
  tierKind: 'P6' | 'P9' | 'P12',
  trainingOnlyMode: boolean,
): DiscreteFluxConfig {
  const vOverSqrt2 = PHYSICAL_ANCHORS.electroweakVacuumExpectationGeV / Math.SQRT2
  const qT = PHYSICAL_ANCHORS.quarkMassesAtZGeV
  const lT = PHYSICAL_ANCHORS.leptonMassesAtZGeV
  const cT = PHYSICAL_ANCHORS.ckmTargetsAtZ
  const nT = PHYSICAL_ANCHORS.nufit6NormalOrderingTargets

  // Search domains (disclosed verbatim for exact MDL bit counts):
  //   P6 (k_d = 6, strictly nested in P9):
  //     n10 = [n10_1, n10_2, 0] (n10_3 = 0 pinned to IR brane -> C(21,2) = 210 monotone pairs)
  //     n5bar = [n5_12, n5_12, n5_3] (Z_2 1-2 symmetry breaking M_nu degeneracy -> C(9,2) = 36 pairs)
  //     L_R in [10..19] (10 values; fixed to 15 in CV mode)
  //     p in [0..8] with (p1, p2) = (p, 2p mod 9) (9 values)
  //   P9 (k_d = 9): n10 in [0..19] monotone (1540), n5bar in [11..18] monotone (120), L_R (10), (p1,p2) (81)
  //   P12 (k_d = 12): P9 + sU1 in [-2..5] (8), sE1 in [-4..4] (9), sE3 in [-2..12] (15)
  const n10Triples: readonly (readonly [number, number, number])[] =
    tierKind === 'P6'
      ? (() => {
          const pairs: [number, number, number][] = []
          for (let a = 0; a <= 19; a += 1) {
            for (let b = 0; b <= a; b += 1) pairs.push([a, b, 0])
          }
          return pairs
        })()
      : enumerateMonotoneTriplesInRange(0, 19)
  const n5barTriples: readonly (readonly [number, number, number])[] =
    tierKind === 'P6'
      ? (() => {
          const pairs: [number, number, number][] = []
          for (let a = 11; a <= 18; a += 1) {
            for (let b = 11; b <= a; b += 1) pairs.push([a, a, b])
          }
          return pairs
        })()
      : enumerateMonotoneTriplesInRange(11, 18)
  const sU1Values = tierKind === 'P12' ? [-2, -1, 0, 1, 2, 3, 4, 5] : [0]
  const sE1Values = tierKind === 'P12' ? [-4, -3, -2, -1, 0, 1, 2, 3, 4] : [0]
  const sE3Values = tierKind === 'P12' ? [-2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] : [0]
  const phasePairs: readonly (readonly [number, number])[] =
    tierKind === 'P6'
      ? [0, 1, 2, 3, 4, 5, 6, 7, 8].map((p) => [p, (2 * p) % 9] as const)
      : Array.from({ length: 81 }, (_, idx) => [Math.floor(idx / 9), idx % 9] as const)
  const lrValues = trainingOnlyMode ? [15] : [10, 11, 12, 13, 14, 15, 16, 17, 18, 19]

  const sumCheckedLogSq = (pairs: readonly (readonly [number, number])[]): number | null => {
    let acc = 0
    for (const [pred, target] of pairs) {
      if (!(pred > 0) || !Number.isFinite(pred)) return null
      const d = Math.log10(pred / target)
      acc += d * d
    }
    return acc
  }

  // Step 1: Pre-rank (n10, sU1) candidates by exact up-quark mass score (only 1540 * |sU1| SVDs!)
  const upCandidates: {
    readonly n10: readonly [number, number, number]
    readonly sU1: number
    readonly upMassScore: number
    readonly uUpLeftDag: ComplexMatrix3
  }[] = []

  for (const n10 of n10Triples) {
    const profQ = z24Profile(n10)
    for (const sU1 of sU1Values) {
      const u0 = n10[0] + sU1
      if (u0 < Z24_MIN_INT || u0 > Z24_MAX_INT) continue
      const svdU = svdComplex3x3Jacobi(
        applyRealDiagonalSandwich3(profQ, CANONICAL_BASES.fourierF3, z24Profile([u0, n10[1], n10[2]])),
      )
      const scoreU = sumCheckedLogSq([
        [svdU.singularValues[0] * vOverSqrt2, qT.up],
        [svdU.singularValues[1] * vOverSqrt2, qT.charm],
        [svdU.singularValues[2] * vOverSqrt2, qT.top],
      ])
      if (scoreU !== null && scoreU < 0.75) {
        upCandidates.push({
          n10,
          sU1,
          upMassScore: scoreU,
          uUpLeftDag: conjugateTransposeComplexMatrix3(svdU.leftUnitary),
        })
      }
    }
  }
  upCandidates.sort((a, b) => a.upMassScore - b.upMassScore)
  const topUpCandidates = upCandidates.slice(0, tierKind === 'P12' ? 28 : 40)

  // Step 2: Precompute neutrino Takagi for every (n5bar, phasePair) ONCE (independent of n10, sU1, sE!)
  // NOTE: ONLY computed when trainingOnlyMode === false (strict zero-leakage guarantee!)
  const nuCache = new Map<
    string,
    { readonly takagiMasses: readonly [number, number, number]; readonly takagiUnitary: ComplexMatrix3 }
  >()
  if (!trainingOnlyMode) {
    for (const n5bar of n5barTriples) {
      const profL = z24Profile(n5bar)
      for (const [p1, p2] of phasePairs) {
        const key = `${n5bar[0]},${n5bar[1]},${n5bar[2]}|${p1},${p2}`
        const dMat = buildDiagonalZeta9Matrix([0, p1, p2])
        const downTex = multiplyComplexMatrix3(dMat, CANONICAL_BASES.fourierF3Dag)
        const yNu = applyRealDiagonalSandwich3(profL, downTex, [1, 1, 1])
        const nuSym = multiplyComplexMatrix3(
          multiplyComplexMatrix3(yNu, CANONICAL_BASES.fourierF3),
          transposeComplexMatrix3(yNu),
        )
        const tak = takagiFactorization3x3(nuSym)
        nuCache.set(key, { takagiMasses: tak.masses, takagiUnitary: tak.unitary })
      }
    }
  }

  let bestScore = Number.POSITIVE_INFINITY
  let bestCfg: DiscreteFluxConfig = {
    n10: [15, 13, 0],
    n5bar: [15, 15, 14],
    sU1: 0,
    sE1: 0,
    sE3: 0,
    seesawDepthLr: 15,
    p1: 0,
    p2: 0,
  }

  for (const upCand of topUpCandidates) {
    const profQ = z24Profile(upCand.n10)
    // Pre-rank best n5bar by down-quark mass score (singular values of Y_d are independent of p1, p2!)
    const downCandidates: {
      readonly n5bar: readonly [number, number, number]
      readonly downMassScore: number
      readonly uDownBaseLeft: ComplexMatrix3
    }[] = []
    for (const n5bar of n5barTriples) {
      const svdD = svdComplex3x3Jacobi(
        applyRealDiagonalSandwich3(profQ, CANONICAL_BASES.fourierF3Dag, z24Profile(n5bar)),
      )
      const scoreD = sumCheckedLogSq([
        [svdD.singularValues[0] * vOverSqrt2, qT.down],
        [svdD.singularValues[1] * vOverSqrt2, qT.strange],
        [svdD.singularValues[2] * vOverSqrt2, qT.bottom],
      ])
      if (scoreD !== null && scoreD < (tierKind === 'P6' ? 2.5 : 1.1)) {
        downCandidates.push({
          n5bar,
          downMassScore: scoreD,
          uDownBaseLeft: svdD.leftUnitary,
        })
      }
    }
    downCandidates.sort((a, b) => a.downMassScore - b.downMassScore)
    const topDown = downCandidates.slice(0, tierKind === 'P6' ? 8 : 16)

    for (const downCand of topDown) {
      const profL = z24Profile(downCand.n5bar)

      // Optimize (sE1, sE3) on charged leptons (independent of p1, p2 and sU1!)
      let bestLepMassScore = Number.POSITIVE_INFINITY
      let bestSE1 = 0
      let bestSE3 = 0
      let bestULeptonDag = makeIdentityComplexMatrix3()
      for (const sE1 of sE1Values) {
        const e0 = upCand.n10[0] + sE1
        if (e0 < Z24_MIN_INT || e0 > Z24_MAX_INT) continue
        for (const sE3 of sE3Values) {
          const e2 = upCand.n10[2] + sE3
          if (e2 < Z24_MIN_INT || e2 > Z24_MAX_INT) continue
          const svdE = svdComplex3x3Jacobi(
            applyRealDiagonalSandwich3(
              profL,
              CANONICAL_BASES.fourierF3,
              z24Profile([e0, upCand.n10[1], e2]),
            ),
          )
          const scoreE = sumCheckedLogSq([
            [svdE.singularValues[0] * vOverSqrt2, lT.electron],
            [svdE.singularValues[1] * vOverSqrt2, lT.muon],
            [svdE.singularValues[2] * vOverSqrt2, lT.tau],
          ])
          if (scoreE !== null && scoreE < bestLepMassScore) {
            bestLepMassScore = scoreE
            bestSE1 = sE1
            bestSE3 = sE3
            bestULeptonDag = conjugateTransposeComplexMatrix3(svdE.leftUnitary)
          }
        }
      }

      const chargedMassScore = upCand.upMassScore + downCand.downMassScore + bestLepMassScore
      if (chargedMassScore >= bestScore) continue

      for (const [p1, p2] of phasePairs) {
        const dMat = buildDiagonalZeta9Matrix([0, p1, p2])
        const ckm = multiplyComplexMatrix3(
          upCand.uUpLeftDag,
          multiplyComplexMatrix3(dMat, downCand.uDownBaseLeft),
        )
        const obs = extractCkmObservablesFromUnitary(ckm)

        if (trainingOnlyMode) {
          // STRICT ZERO-LEAKAGE CV LOSS: 9 charged-fermion masses + |V_us| ONLY!
          const vUsScore = sumCheckedLogSq([[obs.vUs, cT.vUs]])
          if (vUsScore === null) continue
          const score = chargedMassScore + vUsScore
          if (score < bestScore) {
            bestScore = score
            bestCfg = {
              n10: upCand.n10,
              n5bar: downCand.n5bar,
              sU1: upCand.sU1,
              sE1: bestSE1,
              sE3: bestSE3,
              seesawDepthLr: 15,
              p1,
              p2,
            }
          }
        } else {
          const ckmScore = sumCheckedLogSq([
            [obs.vUs, cT.vUs],
            [obs.vCb, cT.vCb],
            [obs.vUb, cT.vUb],
            [obs.deltaCkmDegrees, cT.deltaDegrees],
          ])
          if (ckmScore === null || chargedMassScore + ckmScore >= bestScore) continue

          const nuEntry = nuCache.get(
            `${downCand.n5bar[0]},${downCand.n5bar[1]},${downCand.n5bar[2]}|${p1},${p2}`,
          )!
          const pmns = multiplyComplexMatrix3(bestULeptonDag, nuEntry.takagiUnitary)
          const s13 = squaredMagnitudeComplex(pmns[0][2])
          const c13 = 1 - s13
          if (c13 <= 1e-8) continue
          const s12 = squaredMagnitudeComplex(pmns[0][1]) / c13
          const s23 = squaredMagnitudeComplex(pmns[1][2]) / c13
          const pmnsAngleScore = sumCheckedLogSq([
            [s12, nT.sinSquaredTheta12],
            [s23, nT.sinSquaredTheta23],
            [s13, nT.sinSquaredTheta13],
          ])
          if (pmnsAngleScore === null) continue

          for (const lr of lrValues) {
            const seesawScaleGeV =
              PHYSICAL_ANCHORS.ultravioletCutoffGeV * Math.pow(GOLDEN_WARP_STEP_W, lr)
            const seesawPref = ((vOverSqrt2 * vOverSqrt2) / seesawScaleGeV) * 1e9
            const m0 = nuEntry.takagiMasses[0] * seesawPref
            const m1 = nuEntry.takagiMasses[1] * seesawPref
            const m2 = nuEntry.takagiMasses[2] * seesawPref
            const dm21 = m1 * m1 - m0 * m0
            const dm31 = m2 * m2 - m0 * m0
            const dmScore = sumCheckedLogSq([
              [dm21, nT.deltaMass21SquaredEv2],
              [dm31, nT.deltaMass31SquaredEv2],
            ])
            if (dmScore === null) continue
            const score = chargedMassScore + ckmScore + pmnsAngleScore + dmScore
            if (score < bestScore) {
              bestScore = score
              bestCfg = {
                n10: upCand.n10,
                n5bar: downCand.n5bar,
                sU1: upCand.sU1,
                sE1: bestSE1,
                sE3: bestSE3,
                seesawDepthLr: lr,
                p1,
                p2,
              }
            }
          }
        }
      }
    }
  }
  return bestCfg
}

// Deterministic pinned-seed 64-bit SplitMix64 generator (ZERO Math.random, bit-reproducible!)
class DeterministicSplitMix64 {
  private state: bigint

  constructor(seed: bigint) {
    this.state = seed & 0xffff_ffff_ffff_ffffn
  }

  public nextUint64(): bigint {
    this.state = (this.state + 0x9e37_79b9_7f4a_7c15n) & 0xffff_ffff_ffff_ffffn
    let z = this.state
    z = ((z ^ (z >> 30n)) * 0xbf58_476d_1ce4_e5b9n) & 0xffff_ffff_ffff_ffffn
    z = ((z ^ (z >> 27n)) * 0x94d0_49bb_1331_11ebn) & 0xffff_ffff_ffff_ffffn
    return (z ^ (z >> 31n)) & 0xffff_ffff_ffff_ffffn
  }

  public nextIntInclusive(minVal: number, maxVal: number): number {
    const span = BigInt(maxVal - minVal + 1)
    return minVal + Number(this.nextUint64() % span)
  }
}

export interface CrossValidationSplitReport {
  readonly tierLabel: string
  readonly discreteParameterCount: number
  readonly fittedFluxSummary: string
  readonly trainTenObservableDexRms: number
  readonly heldOutSevenObservableDexRms: number
  readonly predictedVCb: number
  readonly predictedVUb: number
  readonly predictedDeltaCkmDegrees: number
  readonly predictedJarlskogAbsolute: number
  readonly predictedSin2Theta12: number
  readonly predictedSin2Theta23: number
  readonly predictedSin2Theta13: number
  readonly predictedNeutrinoMassRatioR: number
}

export interface DeterministicNullEnsembleReport {
  readonly generatorName: string
  readonly pinnedSeedHex: string
  readonly trialCount: number
  readonly degenerateNullAll18TrialCount: number
  readonly nonDegenerateNullAll18TrialCount: number
  readonly degenerateNullHeldOut7TrialCount: number
  readonly nonDegenerateNullHeldOut7TrialCount: number
  readonly domainDescription: string
  readonly nullAll18DexRmsMean: number
  readonly nullAll18DexRmsStdDev: number
  readonly nullAll18DexRmsMedian: number
  readonly nullAll18DexRmsPercentile1: number
  readonly nullAll18DexRmsMin: number
  readonly nullAll18LogRmsMean: number
  readonly nullAll18LogRmsStdDev: number
  readonly nullHeldOut7DexRmsMean: number
  readonly nullHeldOut7DexRmsStdDev: number
  readonly nullHeldOut7DexRmsPercentile1: number
  readonly nullHeldOut7LogRmsMean: number
  readonly nullHeldOut7LogRmsStdDev: number
  readonly p6All18EmpiricalPValue: number
  readonly p6All18ZScoreRaw: number
  readonly p6All18ZScoreLogRms: number
  readonly p9All18EmpiricalPValue: number
  readonly p9All18ZScoreRaw: number
  readonly p9All18ZScoreLogRms: number
  readonly p12All18EmpiricalPValue: number
  readonly p12All18ZScoreRaw: number
  readonly p12All18ZScoreLogRms: number
  readonly p6CvHeldOutEmpiricalPValue: number
  readonly p6CvHeldOutZScoreLogRms: number
  readonly p9CvHeldOutEmpiricalPValue: number
  readonly p9CvHeldOutZScoreLogRms: number
  readonly p12CvHeldOutEmpiricalPValue: number
  readonly p12CvHeldOutZScoreLogRms: number
}

export interface PartBPredictiveZ24FlavorReport {
  readonly electroweakDepthL: number
  readonly warpLogLengthKL: number
  readonly singleStepZ24SuppressionFactor: number
  readonly sm18Baseline: {
    readonly continuousParameterCount: 18
    readonly discreteParameterCount: 0
    readonly bicChiSquared: number
    readonly bicFactorTwoDex: number
    readonly mdlTotalBitsPdg: number
  }
  readonly p6MinimalSu5Report: PredictiveFlavorTierReport
  readonly p9FullSu5Report: PredictiveFlavorTierReport
  readonly p12OrbifoldSplitReport: PredictiveFlavorTierReport
  readonly coarsePartialBeta5BaselineReport: PredictiveFlavorTierReport
  readonly tier4PartialBeta5Z9Report: PredictiveFlavorTierReport
  readonly realZeroPhaseNegativeControlP12: PredictiveFlavorTierReport
  readonly crossValidationReports: readonly CrossValidationSplitReport[]
  readonly nullEnsemble5000Report: DeterministicNullEnsembleReport
  readonly anyUnderParameterizedTierBeatsSmBicPdg: boolean
  readonly anyUnderParameterizedTierBeatsSmBicFactorTwoDex: boolean
}

function buildFluxSummary(cfg: DiscreteFluxConfig, tierKind: 'P6' | 'P9' | 'P12'): string {
  const base = `n10=[${cfg.n10.join(',')}]/24, n5bar=[${cfg.n5bar.join(',')}]/24, L_R=${cfg.seesawDepthLr}, Z_9=(p1=${cfg.p1},p2=${cfg.p2})`
  if (tierKind === 'P12') {
    return `${base}, split=(sU1=${cfg.sU1}, sE1=${cfg.sE1}, sE3=${cfg.sE3})`
  }
  return base
}

export function runPartBPredictiveZ24FlavorLab(): PartBPredictiveZ24FlavorReport {
  const warpLogLengthKL = ELECTROWEAK_DEPTH_L * GOLDEN_LOG_STEP
  const singleStepZ24SuppressionFactor = Math.exp(-warpLogLengthKL / 24)
  const sm18 = computeSm18MdlBits()

  // Exact search-domain bit budgets for MDL disclosure:
  //   P6: n10=[a,b,0] (210) + n5bar=[c,c,d] (36) + L_R (10) + Z_9 char (9)
  //   P9: n10 monotone [0..19] (1540) + n5bar monotone [11..18] (120) + L_R (10) + (p1,p2) (81)
  //   P12: P9 + (sU1, sE1, sE3) in 8 x 9 x 15 = 1080
  const bitsP6 = Math.log2(210) + Math.log2(36) + Math.log2(10) + Math.log2(9)
  const bitsP9 = Math.log2(1540) + Math.log2(120) + Math.log2(10) + Math.log2(81)
  const bitsP12 = bitsP9 + Math.log2(8 * 9 * 15)
  const bitsCoarse19 = 6 * Math.log2(56) + Math.log2(10)
  const bitsTier4_25 = bitsCoarse19 + Math.log2(16) + 2 * Math.log2(81)

  const evalPredictiveCfg = (
    modelId: string,
    description: string,
    tierKind: 'P6' | 'P9' | 'P12',
    discreteParameterCount: number,
    parameterBreakdown: string,
    bitsMdl: number,
    cfg: DiscreteFluxConfig,
  ): PredictiveFlavorTierReport => {
    const downTex = multiplyComplexMatrix3(
      buildDiagonalZeta9Matrix([0, cfg.p1, cfg.p2]),
      CANONICAL_BASES.fourierF3Dag,
    )
    return evaluateEighteenFlavorModelWithDualCheck({
      modelId,
      description,
      continuousParameterCount: 0,
      discreteParameterCount,
      parameterBreakdown,
      discreteParameterBitsMdl: bitsMdl,
      fluxSummary: buildFluxSummary(cfg, tierKind),
      profQ: z24Profile(cfg.n10),
      profU: z24Profile([cfg.n10[0] + cfg.sU1, cfg.n10[1], cfg.n10[2]]),
      profD: z24Profile(cfg.n5bar),
      profL: z24Profile(cfg.n5bar),
      profE: z24Profile([cfg.n10[0] + cfg.sE1, cfg.n10[1], cfg.n10[2] + cfg.sE3]),
      profNuR: [1, 1, 1],
      seesawDepthLr: cfg.seesawDepthLr,
      upTexture: CANONICAL_BASES.fourierF3,
      downTexture: downTex,
      leptonTexture: CANONICAL_BASES.fourierF3,
      neutrinoTexture: downTex,
      majoranaInvTexture: CANONICAL_BASES.fourierF3,
    })
  }

  // 1. Full-18 deterministic optimization for P6 (k_d = 6), P9 (k_d = 9), P12 (k_d = 12)
  const bestP6Cfg = optimizePredictiveTierDeterministic('P6', false)
  const bestP9Cfg = optimizePredictiveTierDeterministic('P9', false)
  const bestP12Cfg = optimizePredictiveTierDeterministic('P12', false)

  const p6MinimalSu5Report = evalPredictiveCfg(
    'P6_SU5_MINIMAL_Z24_Z9',
    'Minimal SU(5) IR-top 10-plet [a,b,0] + Z_2-symmetric 5bar [c,c,d] + L_R + 1-char Z_9 twist (c_i in Z/24)',
    'P6',
    6,
    '2(n10)+2(n5bar)+1(L_R)+1(Z9_char)',
    bitsP6,
    bestP6Cfg,
  )
  const p9FullSu5Report = evalPredictiveCfg(
    'P9_SU5_FULL_Z24_Z9',
    'Full SU(5) 10-plet triple + 5bar triple + L_R + 2-int Z_9 twist (c_i in Z/24, c(nu_R)=0)',
    'P9',
    9,
    '3(n10)+3(n5bar)+1(L_R)+2(Z9)',
    bitsP9,
    bestP9Cfg,
  )
  const p12OrbifoldSplitReport = evalPredictiveCfg(
    'P12_SU5_ORBIFOLD_SPLIT_Z24_Z9',
    'SU(5) 10+5bar fluxes + 3 orbifold shifts (sU1, sE1, sE3) + L_R + 2-int Z_9 twist (c_i in Z/24)',
    'P12',
    12,
    '3(n10)+3(n5bar)+3(split)+1(L_R)+2(Z9)',
    bitsP12,
    bestP12Cfg,
  )

  // 2. Reference over-parameterized partial beta_5 baselines (k_d = 19 and k_d = 25) for honest comparison
  const orthoplexLadder = [0, 1, 2, 3, 4, 5].map((k) =>
    warpedZeroModeOverlap(Math.sqrt(2 * k) / 4, ELECTROWEAK_DEPTH_L),
  )
  const beta5Prof = (idx: readonly [number, number, number]): readonly [number, number, number] => [
    orthoplexLadder[idx[0]]!,
    orthoplexLadder[idx[1]]!,
    orthoplexLadder[idx[2]]!,
  ]
  const coarsePartialBeta5BaselineReport = evaluateEighteenFlavorModelWithDualCheck({
    modelId: 'COARSE_PARTIAL_BETA5_K19',
    description: 'Over-parameterized partial beta_5 reference baseline (18 levels + L_R = 19 > 18)',
    continuousParameterCount: 0,
    discreteParameterCount: 19,
    parameterBreakdown: '18(levels)+1(L_R)',
    discreteParameterBitsMdl: bitsCoarse19,
    fluxSummary: 'Q=[3,3,1], u=[4,1,0], d=[3,3,2], L=[2,1,1], e=[5,4,3], nu_R=[5,1,0], L_R=9 (non-Z9 i)',
    profQ: beta5Prof([3, 3, 1]),
    profU: beta5Prof([4, 1, 0]),
    profD: beta5Prof([3, 3, 2]),
    profL: beta5Prof([2, 1, 1]),
    profE: beta5Prof([5, 4, 3]),
    profNuR: beta5Prof([5, 1, 0]),
    seesawDepthLr: 9,
    upTexture: CANONICAL_BASES.fourierF3,
    downTexture: CANONICAL_BASES.legacyBaselineDownTexture,
    leptonTexture: CANONICAL_BASES.fourierF3,
    neutrinoTexture: CANONICAL_BASES.legacyBaselineDownTexture,
    majoranaInvTexture: CANONICAL_BASES.fourierF3,
  })
  const tier4DownTex = multiplyComplexMatrix3(
    buildDiagonalZeta9Matrix([0, 0, 8]),
    CANONICAL_BASES.realHartleyH3,
  )
  const tier4NuTex = multiplyComplexMatrix3(
    buildDiagonalZeta9Matrix([0, 2, 3]),
    CANONICAL_BASES.fourierF3Dag,
  )
  const tier4PartialBeta5Z9Report = evaluateEighteenFlavorModelWithDualCheck({
    modelId: 'TIER4_PARTIAL_BETA5_Z9_K25',
    description: 'Over-parameterized partial beta_5 Tier-4 Z[zeta_9] scan (25 > 18)',
    continuousParameterCount: 0,
    discreteParameterCount: 25,
    parameterBreakdown: '18(levels)+1(L_R)+2(basis)+2(qZ9)+2(lZ9)',
    discreteParameterBitsMdl: bitsTier4_25,
    fluxSummary: 'Q=[3,3,0], u=[4,1,0], d=[3,3,2], L=[2,1,1], e=[5,4,3], nu_R=[5,1,0], L_R=9',
    profQ: beta5Prof([3, 3, 0]),
    profU: beta5Prof([4, 1, 0]),
    profD: beta5Prof([3, 3, 2]),
    profL: beta5Prof([2, 1, 1]),
    profE: beta5Prof([5, 4, 3]),
    profNuR: beta5Prof([5, 1, 0]),
    seesawDepthLr: 9,
    upTexture: CANONICAL_BASES.fourierF3,
    downTexture: tier4DownTex,
    leptonTexture: CANONICAL_BASES.fourierF3,
    neutrinoTexture: tier4NuTex,
    majoranaInvTexture: CANONICAL_BASES.fourierF3,
  })

  // 3. Paired CP Negative Control: purely real orthogonal bases (k = 0) at P12 fluxes -> J_CP = 0 identically!
  const realZeroPhaseNegativeControlP12 = evaluateEighteenFlavorModelWithDualCheck({
    modelId: 'NEGATIVE_CONTROL_REAL_K0_P12',
    description: 'Paired negative control: purely real H_3 (up/e) and P_3*M_3 (down/nu) at P12 fluxes, all Z_9 = 0',
    continuousParameterCount: 0,
    discreteParameterCount: 10,
    parameterBreakdown: '3(n10)+3(n5bar)+3(split)+1(L_R)+0(Z9)',
    discreteParameterBitsMdl: bitsP12 - Math.log2(81),
    fluxSummary: `Real H_3 / P_3*M_3 at ${buildFluxSummary({ ...bestP12Cfg, p1: 0, p2: 0 }, 'P12')}`,
    profQ: z24Profile(bestP12Cfg.n10),
    profU: z24Profile([bestP12Cfg.n10[0] + bestP12Cfg.sU1, bestP12Cfg.n10[1], bestP12Cfg.n10[2]]),
    profD: z24Profile(bestP12Cfg.n5bar),
    profL: z24Profile(bestP12Cfg.n5bar),
    profE: z24Profile([
      bestP12Cfg.n10[0] + bestP12Cfg.sE1,
      bestP12Cfg.n10[1],
      bestP12Cfg.n10[2] + bestP12Cfg.sE3,
    ]),
    profNuR: [1, 1, 1],
    seesawDepthLr: bestP12Cfg.seesawDepthLr,
    upTexture: CANONICAL_BASES.realHartleyH3,
    downTexture: CANONICAL_BASES.realPermQutritP3M3,
    leptonTexture: CANONICAL_BASES.realHartleyH3,
    neutrinoTexture: CANONICAL_BASES.realPermQutritP3M3,
    majoranaInvTexture: CANONICAL_BASES.realHartleyH3,
  })

  // 4. Out-of-Sample Split-Sector Cross-Validation (fit STRICTLY on 9 charged masses + |V_us|;
  //    predict held-out |V_cb|, |V_ub|, delta_CKM, |J_CP|, sin^2(12,23,13), dm21/dm31 with ZERO refit!)
  const runCvSplit = (
    tierLabel: string,
    tierKind: 'P6' | 'P9' | 'P12',
    discreteParameterCount: number,
  ): CrossValidationSplitReport => {
    const cvCfg = optimizePredictiveTierDeterministic(tierKind, true)
    const ev = evaluateDiscreteConfigFast(cvCfg)
    if (ev.trainLog10SumSq === null || ev.heldOut7Log10SumSq === null) {
      throw new Error(`Degenerate non-positive observable in CV split ${tierLabel}`)
    }
    return {
      tierLabel,
      discreteParameterCount,
      fittedFluxSummary: buildFluxSummary(cvCfg, tierKind),
      trainTenObservableDexRms: Math.sqrt(ev.trainLog10SumSq / 10),
      heldOutSevenObservableDexRms: Math.sqrt(ev.heldOut7Log10SumSq / 7),
      predictedVCb: ev.vCb,
      predictedVUb: ev.vUb,
      predictedDeltaCkmDegrees: ev.deltaCkmDegrees,
      predictedJarlskogAbsolute: ev.jarlskogAbsolute,
      predictedSin2Theta12: ev.sin2Theta12,
      predictedSin2Theta23: ev.sin2Theta23,
      predictedSin2Theta13: ev.sin2Theta13,
      predictedNeutrinoMassRatioR: ev.neutrinoMassRatioR,
    }
  }
  const cvP6 = runCvSplit('CV_P6_TRAIN10_PRED7', 'P6', 5)
  const cvP9 = runCvSplit('CV_P9_TRAIN10_PRED7', 'P9', 8)
  const cvP12 = runCvSplit('CV_P12_TRAIN10_PRED7', 'P12', 11)
  const crossValidationReports: readonly CrossValidationSplitReport[] = [cvP6, cvP9, cvP12]

  if (
    p6MinimalSu5Report.allEighteenLog10RmsDex === null ||
    p9FullSu5Report.allEighteenLog10RmsDex === null ||
    p12OrbifoldSplitReport.allEighteenLog10RmsDex === null
  ) {
    throw new Error('Predictive tier P6/P9/P12 unexpectedly produced a non-positive observable')
  }
  const p6All18Rms = p6MinimalSu5Report.allEighteenLog10RmsDex
  const p9All18Rms = p9FullSu5Report.allEighteenLog10RmsDex
  const p12All18Rms = p12OrbifoldSplitReport.allEighteenLog10RmsDex

  // 5. 5,000-Trial Deterministic Random Z/24 Flux Null Ensemble (pinned SplitMix64 seed 0x24093434n)
  // Draws monotone triples from the EXACT SAME P12 discrete search domain so the null is non-strawman!
  // Degenerate trials (any scored observable <= 0) are tracked explicitly, ranked strictly worse than
  // any finite model in nonparametric p_emp over all 5,000 trials, and EXCLUDED from parametric
  // null mean, std dev, z_raw, and z_log (zero hardcoded sentinel penalties!).
  const pinnedSeed = 0x2409_3434n
  const trialCount = 5000
  const rng = new DeterministicSplitMix64(pinnedSeed)
  const n10Pool = enumerateMonotoneTriplesInRange(0, 19)
  const n5barPool = enumerateMonotoneTriplesInRange(11, 18)
  const finiteAll18RmsList: number[] = []
  const finiteHeldOut7RmsList: number[] = []

  let degenerateNullAll18TrialCount = 0
  let degenerateNullHeldOut7TrialCount = 0
  let sumAll18 = 0
  let sumAll18Sq = 0
  let sumLogAll18 = 0
  let sumLogAll18Sq = 0
  let sumHeld7 = 0
  let sumHeld7Sq = 0
  let sumLogHeld7 = 0
  let sumLogHeld7Sq = 0
  let p6BeatCount = 0
  let p9BeatCount = 0
  let p12BeatCount = 0
  let cvP6BeatCount = 0
  let cvP9BeatCount = 0
  let cvP12BeatCount = 0

  for (let trial = 0; trial < trialCount; trial += 1) {
    const n10 = n10Pool[rng.nextIntInclusive(0, n10Pool.length - 1)]!
    const n5bar = n5barPool[rng.nextIntInclusive(0, n5barPool.length - 1)]!
    const sU1 = rng.nextIntInclusive(-2, 5)
    const sE1 = rng.nextIntInclusive(-4, 4)
    const sE3 = rng.nextIntInclusive(-2, 12)
    const seesawDepthLr = rng.nextIntInclusive(10, 19)
    const p1 = rng.nextIntInclusive(0, 8)
    const p2 = rng.nextIntInclusive(0, 8)

    const ev = evaluateDiscreteConfigFast({
      n10,
      n5bar,
      sU1,
      sE1,
      sE3,
      seesawDepthLr,
      p1,
      p2,
    })

    if (ev.all18Log10SumSq === null) {
      degenerateNullAll18TrialCount += 1
    } else {
      const rms18 = Math.sqrt(ev.all18Log10SumSq / 18)
      const logRms18 = Math.log(rms18)
      finiteAll18RmsList.push(rms18)
      sumAll18 += rms18
      sumAll18Sq += rms18 * rms18
      sumLogAll18 += logRms18
      sumLogAll18Sq += logRms18 * logRms18
      if (rms18 <= p6All18Rms) p6BeatCount += 1
      if (rms18 <= p9All18Rms) p9BeatCount += 1
      if (rms18 <= p12All18Rms) p12BeatCount += 1
    }

    if (ev.heldOut7Log10SumSq === null) {
      degenerateNullHeldOut7TrialCount += 1
    } else {
      const rms7 = Math.sqrt(ev.heldOut7Log10SumSq / 7)
      const logRms7 = Math.log(rms7)
      finiteHeldOut7RmsList.push(rms7)
      sumHeld7 += rms7
      sumHeld7Sq += rms7 * rms7
      sumLogHeld7 += logRms7
      sumLogHeld7Sq += logRms7 * logRms7
      if (rms7 <= cvP6.heldOutSevenObservableDexRms) cvP6BeatCount += 1
      if (rms7 <= cvP9.heldOutSevenObservableDexRms) cvP9BeatCount += 1
      if (rms7 <= cvP12.heldOutSevenObservableDexRms) cvP12BeatCount += 1
    }
  }

  const nonDegenerateNullAll18TrialCount = finiteAll18RmsList.length
  const nonDegenerateNullHeldOut7TrialCount = finiteHeldOut7RmsList.length
  if (nonDegenerateNullAll18TrialCount < 2 || nonDegenerateNullHeldOut7TrialCount < 2) {
    throw new Error('Insufficient non-degenerate null trials for parametric statistics')
  }

  const sortedFiniteAll18 = [...finiteAll18RmsList].sort((a, b) => a - b)
  const sortedFiniteHeld7 = [...finiteHeldOut7RmsList].sort((a, b) => a - b)
  const meanAll18 = sumAll18 / nonDegenerateNullAll18TrialCount
  const stdAll18 = Math.sqrt(
    Math.max(0, sumAll18Sq / nonDegenerateNullAll18TrialCount - meanAll18 * meanAll18),
  )
  const meanLogAll18 = sumLogAll18 / nonDegenerateNullAll18TrialCount
  const stdLogAll18 = Math.sqrt(
    Math.max(0, sumLogAll18Sq / nonDegenerateNullAll18TrialCount - meanLogAll18 * meanLogAll18),
  )
  const meanHeld7 = sumHeld7 / nonDegenerateNullHeldOut7TrialCount
  const stdHeld7 = Math.sqrt(
    Math.max(0, sumHeld7Sq / nonDegenerateNullHeldOut7TrialCount - meanHeld7 * meanHeld7),
  )
  const meanLogHeld7 = sumLogHeld7 / nonDegenerateNullHeldOut7TrialCount
  const stdLogHeld7 = Math.sqrt(
    Math.max(0, sumLogHeld7Sq / nonDegenerateNullHeldOut7TrialCount - meanLogHeld7 * meanLogHeld7),
  )

  const nullEnsemble5000Report: DeterministicNullEnsembleReport = {
    generatorName: 'SplitMix64 (64-bit deterministic BigInt, zero Math.random)',
    pinnedSeedHex: '0x24093434',
    trialCount,
    degenerateNullAll18TrialCount,
    nonDegenerateNullAll18TrialCount,
    degenerateNullHeldOut7TrialCount,
    nonDegenerateNullHeldOut7TrialCount,
    domainDescription:
      'Uniform over exact P12 monotone discrete domain: n10 in [0..19] monotone (1540), n5bar in [11..18] monotone (120), sU1 in [-2..5], sE1 in [-4..4], sE3 in [-2..12], L_R in [10..19], (p1,p2) in [0..8]^2',
    nullAll18DexRmsMean: meanAll18,
    nullAll18DexRmsStdDev: stdAll18,
    nullAll18DexRmsMedian: sortedFiniteAll18[Math.floor(nonDegenerateNullAll18TrialCount / 2)]!,
    nullAll18DexRmsPercentile1:
      sortedFiniteAll18[Math.floor(0.01 * nonDegenerateNullAll18TrialCount)]!,
    nullAll18DexRmsMin: sortedFiniteAll18[0]!,
    nullAll18LogRmsMean: meanLogAll18,
    nullAll18LogRmsStdDev: stdLogAll18,
    nullHeldOut7DexRmsMean: meanHeld7,
    nullHeldOut7DexRmsStdDev: stdHeld7,
    nullHeldOut7DexRmsPercentile1:
      sortedFiniteHeld7[Math.floor(0.01 * nonDegenerateNullHeldOut7TrialCount)]!,
    nullHeldOut7LogRmsMean: meanLogHeld7,
    nullHeldOut7LogRmsStdDev: stdLogHeld7,
    p6All18EmpiricalPValue: (1 + p6BeatCount) / (trialCount + 1),
    p6All18ZScoreRaw: (p6All18Rms - meanAll18) / stdAll18,
    p6All18ZScoreLogRms: (Math.log(p6All18Rms) - meanLogAll18) / stdLogAll18,
    p9All18EmpiricalPValue: (1 + p9BeatCount) / (trialCount + 1),
    p9All18ZScoreRaw: (p9All18Rms - meanAll18) / stdAll18,
    p9All18ZScoreLogRms: (Math.log(p9All18Rms) - meanLogAll18) / stdLogAll18,
    p12All18EmpiricalPValue: (1 + p12BeatCount) / (trialCount + 1),
    p12All18ZScoreRaw: (p12All18Rms - meanAll18) / stdAll18,
    p12All18ZScoreLogRms: (Math.log(p12All18Rms) - meanLogAll18) / stdLogAll18,
    p6CvHeldOutEmpiricalPValue: (1 + cvP6BeatCount) / (trialCount + 1),
    p6CvHeldOutZScoreLogRms:
      (Math.log(cvP6.heldOutSevenObservableDexRms) - meanLogHeld7) / stdLogHeld7,
    p9CvHeldOutEmpiricalPValue: (1 + cvP9BeatCount) / (trialCount + 1),
    p9CvHeldOutZScoreLogRms:
      (Math.log(cvP9.heldOutSevenObservableDexRms) - meanLogHeld7) / stdLogHeld7,
    p12CvHeldOutEmpiricalPValue: (1 + cvP12BeatCount) / (trialCount + 1),
    p12CvHeldOutZScoreLogRms:
      (Math.log(cvP12.heldOutSevenObservableDexRms) - meanLogHeld7) / stdLogHeld7,
  }

  const predictiveTiers = [p6MinimalSu5Report, p9FullSu5Report, p12OrbifoldSplitReport]
  const anyUnderParameterizedTierBeatsSmBicPdg = predictiveTiers.some(
    (t) => t.bicChiSquared < sm18.bicChiSquared,
  )
  const anyUnderParameterizedTierBeatsSmBicFactorTwoDex = predictiveTiers.some(
    (t) => t.bicFactorTwoDex !== null && t.bicFactorTwoDex < sm18.bicFactorTwoDex,
  )

  return {
    electroweakDepthL: ELECTROWEAK_DEPTH_L,
    warpLogLengthKL,
    singleStepZ24SuppressionFactor,
    sm18Baseline: {
      continuousParameterCount: 18,
      discreteParameterCount: 0,
      bicChiSquared: sm18.bicChiSquared,
      bicFactorTwoDex: sm18.bicFactorTwoDex,
      mdlTotalBitsPdg: sm18.mdlTotalBitsPdg,
    },
    p6MinimalSu5Report,
    p9FullSu5Report,
    p12OrbifoldSplitReport,
    coarsePartialBeta5BaselineReport,
    tier4PartialBeta5Z9Report,
    realZeroPhaseNegativeControlP12,
    crossValidationReports,
    nullEnsemble5000Report,
    anyUnderParameterizedTierBeatsSmBicPdg,
    anyUnderParameterizedTierBeatsSmBicFactorTwoDex,
  }
}

// =================================================================================================
// MASTER LAB ENTRYPOINT & REGULATOR / PARAMETER DISCLOSURE
// =================================================================================================

export interface BraneLoopAndPredictiveFlavorDisclosure {
  readonly partARegulators: string
  readonly partAParameterCounts: string
  readonly partBRegulators: string
  readonly partBParameterCounts: string
  readonly silentClampPolicy: string
}

export interface FiveDBraneLoopAndPredictiveZ24FlavorReport {
  readonly disclosure: BraneLoopAndPredictiveFlavorDisclosure
  readonly partA: PartAFiveDBraneLoopUnificationReport
  readonly partB: PartBPredictiveZ24FlavorReport
}

export function runFiveDBraneLoopUnificationAndPredictiveZ24FlavorLab(): FiveDBraneLoopAndPredictiveZ24FlavorReport {
  const partA = runPartAFiveDBraneLoopUnificationLab()
  const partB = runPartBPredictiveZ24FlavorLab()

  const disclosure: BraneLoopAndPredictiveFlavorDisclosure = {
    partARegulators:
      'PDG 2024 MS-bar inputs at M_Z = 91.188 GeV, exact 5-flavor neutral-current top decoupling (Delta b_{1,2,3}^top = 2/3, b_em^(5f) = 17/9, B_33^(5f) = -116/3), 2-loop CKS top threshold at m_t = 162.5 GeV, RK4 step-doubling 64 vs 128 steps/decade (< 1e-12), exact Bessel J_0/J_1/Y_0/Y_1 and scaled I_0/I_1/K_0/K_1 (Wronskian < 1e-13), direct KK mode summation N = 200 vs 400 (< 1e-6) cross-checked against zeta/dimensional-regularized modified-Bessel Wronskian, 7 UV cutoff ratios Lambda_UV / k in {2, 3, 4, M_Pl_red/k = 4.329, 5, 2pi, 8} compared to NDA Lambda_NDA = 24 pi^3 / (N_5 g_5^2), plus explicit mu = k UV-brane scale matching spread audit and 5D (-,+) X,Y proton-decay localization disclosure.',
    partAParameterCounts:
      'k_continuous = 0 for discrete bulk multiplet audits (k_discrete = 3: depth L_5 = 34 fixed, discrete bulk multiplet assignment among 6 explicit SU(5)/Spin(10) models, discrete UV cutoff choice among 7 values including M_Pl_red/k = 4.329) against 3 PDG couplings + Super-K + M_KK >= 3.4 TeV. Continuous cutoff sensitivity audit reports exact asymptotic UV-log slope, local total derivative dI_tot/d(ln r) at r_*, and bare/propagated 1-sigma bands in ln(Lambda_UV / k) (effectively k_continuous = 1 if Lambda_UV / k is treated as a continuous UV-matching parameter).',
    partBRegulators:
      'Exact Z/24 bulk-flux lattice c_i = n_i / 24 on {3, 3, 3, 4, 3} at L_EW = 38 (k*L = 36.572099, exp(-kL/24) = 0.2179), canonical strictly unitary F_3 / F_3^dag UV textures (UV_cond = 1.000), native Z[zeta_9] triality twists (max |sin(9 arg z)| < 1e-14), dual-method complex Jacobi SVD vs Hermitian Y Y^dag eigendecomposition (tolerance 1e-16), out-of-sample CV zero-leakage split (10 train / 7 scale-invariant held-out), and 5,000-trial pinned-seed SplitMix64 (0x24093434) random Z/24 flux null ensemble with degenerate trials tracked separately (zero sentinel penalties).',
    partBParameterCounts:
      'k_continuous = 0 across all discrete tiers against 18 PDG 2024 + NuFIT 6.0 observables: P6 has k_d = 6 (dof = 12), P9 has k_d = 9 (dof = 9), P12 has k_d = 12 (dof = 6); compared side-by-side against over-parameterized partial beta_5 k_d = 19 (dof = -1), Tier-4 k_d = 25 (dof = -7), real k = 0 control (k_d = 10), and continuous SM_18 (k_c = 18, k_d = 0, dof = 0).',
    silentClampPolicy:
      'Zero silent clamps and zero hardcoded sentinel penalties: Bessel routines throw on non-positive/non-finite x, root finder throws on unbracketed intervals, RGE throws on inverseAlpha <= 0 or non-finite values, unit-interval projection fails closed beyond 1e-11 rounding noise via checkedUnitInterval, non-positive flavor observables return null log-residuals (never zero fill-ins or return-100 sentinels), and degenerate null-ensemble trials are counted explicitly and excluded from parametric z-scores.',
  }

  return { disclosure, partA, partB }
}
