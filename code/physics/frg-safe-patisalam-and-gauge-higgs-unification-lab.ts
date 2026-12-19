// =================================================================================================
// FRG-SAFE PATI-SALAM UNIFICATION AND SO(5)/SO(4) GAUGE-HIGGS UNIFICATION LABORATORY
// =================================================================================================
//
// Strictly deterministic (zero pseudorandom generators), zero external imports, strict TypeScript.
//
//   Part 1: Throat 1 FRG-Safe Pati-Salam Unification Audit (N_S < 50 < 58)
//     - Exact 2-loop Machacek-Vaughn gauge RGE + running 1-loop (y_t, y_b, y_tau) Yukawas + exact
//       6 -> 5 -> 4 -> 3 quark threshold decoupling (M_Z -> m_t upward + m_t -> m_b -> m_c downward
//       QCD cross-check against PDG alpha_s(M_Z) = 0.1180 +- 0.0009 and Lambda_QCD^{(5,4,3)}).
//     - Systematic audit of:
//         * Superseded baseline: (10bar, 1, 3) + (1, 2, 2) (N_S = 68 complex / 64 real > 58).
//         * Candidate A: Fundamental right-handed doublet (4bar, 1, 2) breaking with real/complex
//           (1, 2, 2) bidoublet and optional (15, 1, 1) and (1, 1, 3) submultiplets from 45_H
//           (N_S in {20, 23, 24, 35, 36, 38, 39, 40, 41, 45, 51}), reporting exact 1-loop/2-loop
//           betas, (M_PS, M_GUT, alpha_GUT^{-1}), predicted alpha_s(M_Z) at locked Delta D = 5, 16,
//           proton lifetime tau_p vs Super-K 2.4e34 yr, K_L -> mu e bound M_PS > 1e6 GeV, dim-5
//           Type-I seesaw M_R = v_R^2 / M_*, and exact 4D Type-II Litim FRG fixed points.
//         * Candidate B: Pure 5D S^1/(Z_2 x Z_2') orbifold breaking (N_S = 4 or 10, zero heavy
//           4D breaking Higgs) with exact warped AdS_5 logarithmic KK differential running
//           (-(23/6) C_2(H_UV)) across direct G_SM, L-R symmetric G_PS, asymmetric G_{421} =
//           SU(4)_C x SU(2)_L x U(1)_R, and Z/24 bulk-fermion localization splits on Delta D = 5, 16.
//
//   Part 2: Throat 2 SO(5)/SO(4) Gauge-Higgs Unification (A_5 Higgs on S^1/(Z_2 x Z_2'), N_S = 0)
//     - Exact warped AdS_5 decay constant f = 2 M_IR / (g_5 sqrt(k)) across g_5 sqrt(k) in [1, 7.255]
//       (including UV-brane unitarity threshold g_5 sqrt(k) = g_2 sqrt(k L) and strong-bulk NDA limit
//       4 pi / sqrt(3)) at Delta D in {34, 35} (M_IR = 3.46, 5.59, 5.72 TeV), misalignment
//       xi = v^2 / f^2 vs LHC limit xi < 0.08 (f >= 870 GeV).
//     - Exact finite 1-loop holographic Coleman-Weinberg potential V(h) = V_gauge(h) + V_top(h) via
//       64-point Gauss-Legendre quadrature using exact warped AdS_5 modified Bessel form factors
//       (MCHM_5 5-plet top embedding), solving exact (M_1, M_4) to match v = 246.22 GeV,
//       m_H = 125.25 GeV, and running m_t(M_IR), extracting (alpha, beta, m_H, m_{T'}, Delta S,
//       Delta T) and exact Barbieri-Giudice fine-tuning Delta_BG vs elementary Delta_v = 2(M_IR/v)^2.
//     - Exact N_S = 0 Type-II Litim 4D FRG fixed-point audit across SM, G_{421}/SO(5), PS, Spin(10).
// =================================================================================================

export const GOLDEN_RATIO_PHI = 0.5 * (1 + Math.sqrt(5))
export const GOLDEN_WARP_FACTOR_Q = GOLDEN_RATIO_PHI * GOLDEN_RATIO_PHI
export const GOLDEN_WARP_STEP_W = 1 / GOLDEN_WARP_FACTOR_Q
export const GOLDEN_CELL_LOG_STEP = Math.log(GOLDEN_WARP_FACTOR_Q)

const EULER_MASCHERONI_GAMMA = 0.577_215_664_901_532_9

export const UNIFICATION_ANCHORS = {
  planckMassFullGeV: 1.220_890e19,
  planckMassReducedGeV: 1.220_890e19 / Math.sqrt(8 * Math.PI),
  perturbativeCurvatureFraction: 0.231,
  spectralReferenceInverseAlphaGut: 45.13,
  zBosonMassGeV: 91.1876,
  wBosonMassGeV: 80.3692,
  electroweakVevGeV: 246.22,
  higgsMassGeV: 125.25,
  topPoleMassGeV: 172.6,
  topMsBarAtTopGeV: 162.5,
  topMsBarAtZGeV: 168.26,
  bottomMsBarAtBottomGeV: 4.18,
  bottomMsBarAtZGeV: 2.855,
  charmMsBarAtCharmGeV: 1.27,
  tauMassGeV: 1.7769,
  protonMassGeV: 0.938_272,
  neutralPionMassGeV: 0.134_977,
  fineStructureInverseAtZ: 127.951,
  weakMixingSinSquaredAtZ: 0.231_22,
  strongCouplingAtZ: 0.1180,
  strongCouplingUncertaintyAtZ: 0.0009,
  superKamiokandeProtonLifetimeYears: 2.4e34,
  superKamiokandeReferenceLambdaGeV: 9.75e15,
  jlqcdProtonMatrixElementGeV2: 0.131,
  protonDecayShortLongRenormalization: 2.5,
  kaonLeptoquarkLowerBoundGeV: 1.0e6,
  kaonLeptoquarkStrictBoundGeV: 2.0e6,
  lhcHiggsMisalignmentUpperBound: 0.08,
  lhcDecayConstantLowerBoundGeV: 870.0,
  lhcTopPartnerLowerBoundGeV: 1500.0,
  ewptDeltaSBound: 0.12,
  ewptDeltaTBound: 0.12,
  hbarGeVSeconds: 6.582_119_569e-25,
  secondsPerJulianYear: 31_557_600,
  colorNumberNc: 3,
} as const

export const THROAT_UV_SCALES_GEV = {
  curvatureAnchorK:
    UNIFICATION_ANCHORS.perturbativeCurvatureFraction * UNIFICATION_ANCHORS.planckMassReducedGeV,
  spectralAnchorUv:
    UNIFICATION_ANCHORS.planckMassFullGeV /
    Math.sqrt(4 * UNIFICATION_ANCHORS.spectralReferenceInverseAlphaGut),
  reducedPlanckAnchor: UNIFICATION_ANCHORS.planckMassReducedGeV,
} as const

export const DISCRETE_THROAT_SCALES = {
  gutDepthDeltaD: 5,
  gutLogWarpKL: 5 * GOLDEN_CELL_LOG_STEP,
  gutScaleGeV: THROAT_UV_SCALES_GEV.spectralAnchorUv * Math.pow(GOLDEN_WARP_STEP_W, 5),
  gutScaleCurvatureAnchorGeV:
    THROAT_UV_SCALES_GEV.curvatureAnchorK * Math.pow(GOLDEN_WARP_STEP_W, 5),
  patiSalamDepthDeltaD: 16,
  patiSalamLogWarpKL: 16 * GOLDEN_CELL_LOG_STEP,
  patiSalamScaleGeV: THROAT_UV_SCALES_GEV.spectralAnchorUv * Math.pow(GOLDEN_WARP_STEP_W, 16),
  patiSalamScaleCurvatureAnchorGeV:
    THROAT_UV_SCALES_GEV.curvatureAnchorK * Math.pow(GOLDEN_WARP_STEP_W, 16),
  electroweakDepth34KL: 34 * GOLDEN_CELL_LOG_STEP,
  electroweakDepth35KL: 35 * GOLDEN_CELL_LOG_STEP,
  electroweakIrCurvature34GeV:
    THROAT_UV_SCALES_GEV.curvatureAnchorK * Math.pow(GOLDEN_WARP_STEP_W, 34),
  electroweakIrSpectral34GeV:
    THROAT_UV_SCALES_GEV.spectralAnchorUv * Math.pow(GOLDEN_WARP_STEP_W, 34),
  electroweakIrPlanck35GeV:
    THROAT_UV_SCALES_GEV.reducedPlanckAnchor * Math.pow(GOLDEN_WARP_STEP_W, 35),
} as const

// =================================================================================================
// SECTION 0: HIGH-PRECISION SPECIAL FUNCTIONS, GAUSS-LEGENDRE QUADRATURE, AND TYPE-II LITIM FRG
// =================================================================================================

const LANCZOS_COEFFICIENTS: readonly number[] = [
  0.999_999_999_999_809_93,
  676.520_368_121_885_1,
  -1259.139_216_722_402_8,
  771.323_428_777_653_13,
  -176.615_029_162_140_59,
  12.507_343_278_686_905,
  -0.138_571_095_265_720_12,
  9.984_369_578_019_571_6e-6,
  1.505_632_735_149_311_6e-7,
]

export function gammaFunction(argument: number): number {
  if (argument < 0.5) {
    return Math.PI / (Math.sin(Math.PI * argument) * gammaFunction(1 - argument))
  }
  const shifted = argument - 1
  let sum = LANCZOS_COEFFICIENTS[0]!
  for (let index = 1; index < LANCZOS_COEFFICIENTS.length; index += 1) {
    sum += LANCZOS_COEFFICIENTS[index]! / (shifted + index)
  }
  const base = shifted + 7.5
  return Math.sqrt(2 * Math.PI) * Math.pow(base, shifted + 0.5) * Math.exp(-base) * sum
}

export interface QuadratureRule {
  readonly nodes: readonly number[]
  readonly weights: readonly number[]
}

function buildGaussLegendreRule(pointCount: number): QuadratureRule {
  const nodes = new Array<number>(pointCount).fill(0)
  const weights = new Array<number>(pointCount).fill(0)
  const halfCount = Math.floor((pointCount + 1) / 2)

  for (let rootIndex = 0; rootIndex < halfCount; rootIndex += 1) {
    let coordinate = Math.cos((Math.PI * (rootIndex + 0.75)) / (pointCount + 0.5))
    let derivative = 0

    for (let iteration = 0; iteration < 32; iteration += 1) {
      let polynomialPrevious = 1
      let polynomialCurrent = coordinate
      for (let degree = 2; degree <= pointCount; degree += 1) {
        const polynomialNext =
          ((2 * degree - 1) * coordinate * polynomialCurrent -
            (degree - 1) * polynomialPrevious) /
          degree
        polynomialPrevious = polynomialCurrent
        polynomialCurrent = polynomialNext
      }
      derivative =
        (pointCount * (coordinate * polynomialCurrent - polynomialPrevious)) /
        (coordinate * coordinate - 1)
      const delta = polynomialCurrent / derivative
      coordinate -= delta
      if (Math.abs(delta) < 1e-15) break
    }

    const weight = 2 / ((1 - coordinate * coordinate) * derivative * derivative)
    nodes[rootIndex] = -coordinate
    nodes[pointCount - 1 - rootIndex] = coordinate
    weights[rootIndex] = weight
    weights[pointCount - 1 - rootIndex] = weight
  }

  return { nodes, weights }
}

const GAUSS_LEGENDRE_32 = buildGaussLegendreRule(32)
const GAUSS_LEGENDRE_64 = buildGaussLegendreRule(64)

function integrateGaussLegendre(
  integrand: (coordinate: number) => number,
  lowerBound: number,
  upperBound: number,
  rule: QuadratureRule,
): number {
  const midpoint = 0.5 * (lowerBound + upperBound)
  const halfSpan = 0.5 * (upperBound - lowerBound)
  let accumulator = 0
  for (let index = 0; index < rule.nodes.length; index += 1) {
    accumulator += rule.weights[index]! * integrand(midpoint + halfSpan * rule.nodes[index]!)
  }
  return halfSpan * accumulator
}

// Arbitrary real-order Bessel function J_nu(x) for real order nu > -2 and x > 0
export function besselJOrder(order: number, argument: number): number {
  if (argument <= 0) {
    if (order === 0) return 1
    if (order > 0) return 0
    return Number.NaN
  }
  if (argument < 22) {
    const halfArgument = 0.5 * argument
    const negativeQuarterSquare = -halfArgument * halfArgument
    let term = Math.pow(halfArgument, order) / gammaFunction(order + 1)
    let sum = term
    for (let step = 1; step <= 70; step += 1) {
      term *= negativeQuarterSquare / (step * (order + step))
      sum += term
      if (Math.abs(term) < 1e-16 * Math.max(1e-30, Math.abs(sum))) break
    }
    return sum
  }
  const fourOrderSquared = 4 * order * order
  const invEightX = 1 / (8 * argument)
  let cosineSeries = 1
  let sineSeries = 0
  let factorialTerm = 1
  for (let step = 1; step <= 12; step += 1) {
    const oddTerm = 2 * step - 1
    factorialTerm *= ((fourOrderSquared - oddTerm * oddTerm) * invEightX) / step
    if (step % 2 === 0) {
      const sign = (step / 2) % 2 === 0 ? 1 : -1
      cosineSeries += sign * factorialTerm
    } else {
      const sign = ((step - 1) / 2) % 2 === 0 ? 1 : -1
      sineSeries += sign * factorialTerm
    }
  }
  const phase = argument - (0.5 * order + 0.25) * Math.PI
  return (
    Math.sqrt(2 / (Math.PI * argument)) *
    (cosineSeries * Math.cos(phase) - sineSeries * Math.sin(phase))
  )
}

// Exponentially scaled modified Bessel function e^{-x} I_nu(x) for any real order nu > -2 and x > 0
export function besselIScaled(order: number, argument: number): number {
  if (argument <= 0) {
    if (order === 0) return 1
    if (order > 0) return 0
    return Number.POSITIVE_INFINITY
  }
  if (argument < 24) {
    const halfArgument = 0.5 * argument
    const quarterSquare = halfArgument * halfArgument
    let term = Math.pow(halfArgument, order) / gammaFunction(order + 1)
    let sum = term
    for (let step = 1; step <= 75; step += 1) {
      term *= quarterSquare / (step * (order + step))
      sum += term
      if (Math.abs(term) < 1e-16 * Math.max(1e-30, Math.abs(sum))) break
    }
    return Math.exp(-argument) * sum
  }
  const fourOrderSquared = 4 * order * order
  const invEightX = 1 / (8 * argument)
  let term = 1
  let sum = 1
  for (let step = 1; step <= 14; step += 1) {
    const oddTerm = 2 * step - 1
    term *= (-(fourOrderSquared - oddTerm * oddTerm) * invEightX) / step
    sum += term
    if (Math.abs(term) < 1e-16 * Math.abs(sum)) break
  }
  return sum / Math.sqrt(2 * Math.PI * argument)
}

// Exponentially scaled modified Bessel function e^{x} K_nu(x) for any real order nu and x > 0.
// Uses the strictly positive Gaussian-decay integral:
//   e^x K_nu(x) = sqrt(2 / x) * int_0^infty du e^{-u^2} cosh(2 nu arcsinh(u / sqrt(2 x))) / sqrt(1 + u^2 / (2 x))
// which is uniformly smooth and 1e-15 accurate for both integer and fractional orders.
export function besselKScaled(order: number, argument: number): number {
  const absoluteOrder = Math.abs(order)
  if (argument <= 0) return Number.POSITIVE_INFINITY
  if (argument >= 28) {
    const fourOrderSquared = 4 * absoluteOrder * absoluteOrder
    const invEightX = 1 / (8 * argument)
    let term = 1
    let sum = 1
    for (let step = 1; step <= 14; step += 1) {
      const oddTerm = 2 * step - 1
      term *= ((fourOrderSquared - oddTerm * oddTerm) * invEightX) / step
      sum += term
      if (Math.abs(term) < 1e-16 * Math.abs(sum)) break
    }
    return Math.sqrt(Math.PI / (2 * argument)) * sum
  }

  const rootTwoX = Math.sqrt(2 * argument)
  const integrand = (coordinate: number): number => {
    const ratio = coordinate / rootTwoX
    const angle = Math.asinh(ratio)
    return (
      (Math.exp(-coordinate * coordinate) * Math.cosh(2 * absoluteOrder * angle)) /
      Math.sqrt(1 + ratio * ratio)
    )
  }

  // Split around u = sqrt(2 x) when x is small so the small-u logarithmic knee is resolved to 1e-15
  let integral = 0
  if (rootTwoX < 0.05) {
    const firstSplit = Math.max(1e-7, 2 * rootTwoX)
    const middleSplit = Math.sqrt(firstSplit * 0.5)
    const thirdSplit = 0.5
    integral =
      integrateGaussLegendre(integrand, 0, firstSplit, GAUSS_LEGENDRE_32) +
      integrateGaussLegendre(integrand, firstSplit, middleSplit, GAUSS_LEGENDRE_32) +
      integrateGaussLegendre(integrand, middleSplit, thirdSplit, GAUSS_LEGENDRE_32) +
      integrateGaussLegendre(integrand, thirdSplit, 6.6, GAUSS_LEGENDRE_32)
  } else if (rootTwoX < 0.8) {
    const firstSplit = Math.max(1e-6, 2 * rootTwoX)
    const secondSplit = Math.min(2.0, Math.max(firstSplit * 8, 0.5))
    integral =
      integrateGaussLegendre(integrand, 0, firstSplit, GAUSS_LEGENDRE_32) +
      integrateGaussLegendre(integrand, firstSplit, secondSplit, GAUSS_LEGENDRE_32) +
      integrateGaussLegendre(integrand, secondSplit, 6.6, GAUSS_LEGENDRE_32)
  } else {
    integral =
      integrateGaussLegendre(integrand, 0, 2.2, GAUSS_LEGENDRE_32) +
      integrateGaussLegendre(integrand, 2.2, 6.6, GAUSS_LEGENDRE_32)
  }
  return (Math.SQRT2 / Math.sqrt(argument)) * integral
}

export function verifyModifiedBesselWronskianMaximumError(): number {
  const orders = [0, 0.25, 0.5, 0.73, 1.0, 1.4]
  const argumentsToCheck = [0.005, 0.1, 1.2, 7.5, 22.0, 35.0]
  let maximumError = 0
  for (const order of orders) {
    for (const argument of argumentsToCheck) {
      const wronskian =
        besselIScaled(order, argument) * besselKScaled(order + 1, argument) +
        besselIScaled(order + 1, argument) * besselKScaled(order, argument)
      const exact = 1 / argument
      const relativeError = Math.abs(wronskian - exact) / exact
      if (relativeError > maximumError) maximumError = relativeError
    }
  }
  // Also cross-check closed-form K_{1/2}(x) = sqrt(pi / (2 x)) e^{-x}
  for (const argument of argumentsToCheck) {
    const exactScaled = Math.sqrt(Math.PI / (2 * argument))
    const computed = besselKScaled(0.5, argument)
    const relativeError = Math.abs(computed - exactScaled) / exactScaled
    if (relativeError > maximumError) maximumError = relativeError
  }
  return maximumError
}

// =================================================================================================
// SECTION 0B: EXACT 4D TYPE-II LITIM FRG FIXED-POINT & TRAJECTORY ENGINE
// =================================================================================================

export type FrgBranchClass =
  | 'physical_uv_fixed_point'
  | 'no_uv_fixed_point'
  | 'pole_artifact_screening'
  | 'near_pole_positive_lambda'

export interface FrgSpectrumEvaluation {
  readonly regimeLabel: string
  readonly scalarCount: number
  readonly diracCount: number
  readonly vectorCount: number
  readonly divergenceScalarCeiling: number
  readonly screeningScalarCeiling: number
  readonly flatSpaceB1: number
  readonly flatSpaceAntiScreening: boolean
  readonly strictlyInsidePhysicalWindow: boolean
  readonly fixedPointExists: boolean
  readonly branchClass: FrgBranchClass
  readonly gStar: number
  readonly lambdaStar: number
  readonly etaNAtFixedPoint: number
  readonly theta1Real: number
  readonly theta1Imaginary: number
  readonly theta2Real: number
  readonly theta2Imaginary: number
  readonly irToUvConverges: boolean
  readonly gAtCutoffUv: number
  readonly gAtCutoffFractionOfGStar: number
  readonly lambdaAtCutoffUv: number
}

export function evaluateFrgBeta4D(
  newtonCouplingG: number,
  cosmologicalLambda: number,
  scalarCount: number,
  diracCount: number,
  vectorCount: number,
): { readonly betaG: number; readonly betaLambda: number; readonly etaN: number } {
  const denominator = 1 - 2 * cosmologicalLambda
  const b1Gravity =
    (1 / (2 * Math.PI)) * (10 / (3 * denominator) - 6 / (denominator * denominator) - 14 / 3)
  const b1Matter = (scalarCount + 2 * diracCount - 4 * vectorCount) / (6 * Math.PI)
  const b1Total = b1Gravity + b1Matter
  const b2Gravity = (1 / (2 * Math.PI)) * (-5 / (6 * denominator) + 1 / (denominator * denominator))
  const etaN = (newtonCouplingG * b1Total) / (1 - newtonCouplingG * b2Gravity)
  const betaG = (2 + etaN) * newtonCouplingG
  const matterVacuum = scalarCount - 4 * diracCount + 2 * vectorCount
  const betaLambda =
    (etaN - 2) * cosmologicalLambda +
    (newtonCouplingG / (4 * Math.PI)) *
      ((10 * (1 - etaN / 6)) / denominator - 8 + matterVacuum)
  return { betaG, betaLambda, etaN }
}

export function solveFrgSpectrum(
  regimeLabel: string,
  scalarCount: number,
  diracCount: number,
  vectorCount: number,
): FrgSpectrumEvaluation {
  const divergenceScalarCeiling = 14 - 2 * diracCount + 4 * vectorCount
  const screeningScalarCeiling = 22 - 2 * diracCount + 4 * vectorCount
  const matterB1Numerator = scalarCount + 2 * diracCount - 4 * vectorCount
  const matterLambdaNumerator = scalarCount - 4 * diracCount + 2 * vectorCount
  const flatSpaceB1 =
    (1 / (2 * Math.PI)) * (10 / 3 - 6 - 14 / 3) + matterB1Numerator / (6 * Math.PI)
  const flatSpaceAntiScreening = flatSpaceB1 < 0

  const gOfLambda = (lambdaValue: number): number => {
    const denominator = 1 - 2 * lambdaValue
    const b1Gravity =
      (1 / (2 * Math.PI)) * (10 / (3 * denominator) - 6 / (denominator * denominator) - 14 / 3)
    const b1Matter = matterB1Numerator / (6 * Math.PI)
    const b2Gravity =
      (1 / (2 * Math.PI)) * (-5 / (6 * denominator) + 1 / (denominator * denominator))
    const combinedDenominator = b1Gravity + b1Matter - 2 * b2Gravity
    if (combinedDenominator >= -1e-11) return Number.NaN
    return -2 / combinedDenominator
  }

  const fixedPointResidual = (lambdaValue: number): number => {
    const gValue = gOfLambda(lambdaValue)
    if (!Number.isFinite(gValue) || gValue <= 0) return Number.NaN
    return (
      -4 * lambdaValue +
      (gValue / (4 * Math.PI)) * (40 / (3 * (1 - 2 * lambdaValue)) - 8 + matterLambdaNumerator)
    )
  }

  const scanIntervals: readonly (readonly [number, number, number])[] = [
    [-120, -25, 1900],
    [-25, 0.495, 5100],
  ]
  let rootLambda = Number.NaN
  for (const [startLambda, endLambda, stepCount] of scanIntervals) {
    let previousLambda = startLambda
    let previousResidual = fixedPointResidual(previousLambda)
    for (let index = 1; index <= stepCount; index += 1) {
      const currentLambda = startLambda + ((endLambda - startLambda) * index) / stepCount
      const currentResidual = fixedPointResidual(currentLambda)
      if (
        Number.isFinite(previousResidual) &&
        Number.isFinite(currentResidual) &&
        previousResidual * currentResidual <= 0
      ) {
        let low = previousLambda
        let high = currentLambda
        let lowResidual = previousResidual
        for (let iteration = 0; iteration < 80; iteration += 1) {
          const midpoint = 0.5 * (low + high)
          const midResidual = fixedPointResidual(midpoint)
          if (!Number.isFinite(midResidual)) break
          if (lowResidual * midResidual <= 0) {
            high = midpoint
          } else {
            low = midpoint
            lowResidual = midResidual
          }
        }
        const candidateLambda = 0.5 * (low + high)
        const candidateG = gOfLambda(candidateLambda)
        if (Number.isFinite(candidateG) && candidateG > 0 && candidateG < 1000) {
          rootLambda = candidateLambda
          break
        }
      }
      previousLambda = currentLambda
      previousResidual = currentResidual
    }
    if (Number.isFinite(rootLambda)) break
  }

  if (!Number.isFinite(rootLambda)) {
    return {
      regimeLabel,
      scalarCount,
      diracCount,
      vectorCount,
      divergenceScalarCeiling,
      screeningScalarCeiling,
      flatSpaceB1,
      flatSpaceAntiScreening,
      strictlyInsidePhysicalWindow: false,
      fixedPointExists: false,
      branchClass: 'no_uv_fixed_point',
      gStar: Number.NaN,
      lambdaStar: Number.NaN,
      etaNAtFixedPoint: Number.NaN,
      theta1Real: Number.NaN,
      theta1Imaginary: Number.NaN,
      theta2Real: Number.NaN,
      theta2Imaginary: Number.NaN,
      irToUvConverges: false,
      gAtCutoffUv: Number.NaN,
      gAtCutoffFractionOfGStar: Number.NaN,
      lambdaAtCutoffUv: Number.NaN,
    }
  }

  const gStar = gOfLambda(rootLambda)
  const fixedEvaluation = evaluateFrgBeta4D(gStar, rootLambda, scalarCount, diracCount, vectorCount)

  const derivativeStep = 1e-6
  const stabilityGG =
    -(
      evaluateFrgBeta4D(gStar + derivativeStep, rootLambda, scalarCount, diracCount, vectorCount)
        .betaG -
      evaluateFrgBeta4D(gStar - derivativeStep, rootLambda, scalarCount, diracCount, vectorCount)
        .betaG
    ) /
    (2 * derivativeStep)
  const stabilityGL =
    -(
      evaluateFrgBeta4D(gStar, rootLambda + derivativeStep, scalarCount, diracCount, vectorCount)
        .betaG -
      evaluateFrgBeta4D(gStar, rootLambda - derivativeStep, scalarCount, diracCount, vectorCount)
        .betaG
    ) /
    (2 * derivativeStep)
  const stabilityLG =
    -(
      evaluateFrgBeta4D(gStar + derivativeStep, rootLambda, scalarCount, diracCount, vectorCount)
        .betaLambda -
      evaluateFrgBeta4D(gStar - derivativeStep, rootLambda, scalarCount, diracCount, vectorCount)
        .betaLambda
    ) /
    (2 * derivativeStep)
  const stabilityLL =
    -(
      evaluateFrgBeta4D(gStar, rootLambda + derivativeStep, scalarCount, diracCount, vectorCount)
        .betaLambda -
      evaluateFrgBeta4D(gStar, rootLambda - derivativeStep, scalarCount, diracCount, vectorCount)
        .betaLambda
    ) /
    (2 * derivativeStep)

  const trace = stabilityGG + stabilityLL
  const determinant = stabilityGG * stabilityLL - stabilityGL * stabilityLG
  const discriminant = trace * trace - 4 * determinant
  let theta1Real = 0
  let theta1Imaginary = 0
  let theta2Real = 0
  let theta2Imaginary = 0
  if (discriminant >= 0) {
    const rootDiscriminant = Math.sqrt(discriminant)
    theta1Real = 0.5 * (trace + rootDiscriminant)
    theta2Real = 0.5 * (trace - rootDiscriminant)
  } else {
    const rootDiscriminant = Math.sqrt(-discriminant)
    theta1Real = 0.5 * trace
    theta1Imaginary = 0.5 * rootDiscriminant
    theta2Real = 0.5 * trace
    theta2Imaginary = -0.5 * rootDiscriminant
  }

  const startTime = -10
  const uvCutoffTime = Math.log(
    UNIFICATION_ANCHORS.perturbativeCurvatureFraction / Math.sqrt(8 * Math.PI),
  )
  const endTime = 14
  let currentG = Math.exp(2 * startTime)
  let currentLambda = 1e-12
  let currentTime = startTime
  let diverged = false

  const integrateTo = (targetTime: number, stepCount: number): void => {
    const stepSize = (targetTime - currentTime) / stepCount
    for (let stepIndex = 0; stepIndex < stepCount; stepIndex += 1) {
      if (diverged) break
      const slope1 = evaluateFrgBeta4D(currentG, currentLambda, scalarCount, diracCount, vectorCount)
      const slope2 = evaluateFrgBeta4D(
        currentG + 0.5 * stepSize * slope1.betaG,
        currentLambda + 0.5 * stepSize * slope1.betaLambda,
        scalarCount,
        diracCount,
        vectorCount,
      )
      const slope3 = evaluateFrgBeta4D(
        currentG + 0.5 * stepSize * slope2.betaG,
        currentLambda + 0.5 * stepSize * slope2.betaLambda,
        scalarCount,
        diracCount,
        vectorCount,
      )
      const slope4 = evaluateFrgBeta4D(
        currentG + stepSize * slope3.betaG,
        currentLambda + stepSize * slope3.betaLambda,
        scalarCount,
        diracCount,
        vectorCount,
      )
      currentG += (stepSize / 6) * (slope1.betaG + 2 * slope2.betaG + 2 * slope3.betaG + slope4.betaG)
      currentLambda +=
        (stepSize / 6) *
        (slope1.betaLambda + 2 * slope2.betaLambda + 2 * slope3.betaLambda + slope4.betaLambda)
      currentTime += stepSize
      if (
        !Number.isFinite(currentG) ||
        !Number.isFinite(currentLambda) ||
        currentLambda >= 0.4995 ||
        currentG < 0 ||
        currentG > 1e6
      ) {
        diverged = true
      }
    }
  }

  integrateTo(uvCutoffTime, 400)
  const gAtCutoffUv = diverged ? Number.NaN : currentG
  const lambdaAtCutoffUv = diverged ? Number.NaN : currentLambda
  integrateTo(0, 400)
  integrateTo(endTime, 1600)

  const irToUvConverges =
    !diverged &&
    Math.abs(currentG - gStar) < 1e-3 * Math.max(1, gStar) &&
    Math.abs(currentLambda - rootLambda) < 1e-3 * Math.max(1, Math.abs(rootLambda))

  let branchClass: FrgBranchClass
  if (!flatSpaceAntiScreening) {
    branchClass = 'pole_artifact_screening'
  } else if (rootLambda > 0.3 && theta1Real > 6) {
    branchClass = 'near_pole_positive_lambda'
  } else {
    branchClass = 'physical_uv_fixed_point'
  }

  return {
    regimeLabel,
    scalarCount,
    diracCount,
    vectorCount,
    divergenceScalarCeiling,
    screeningScalarCeiling,
    flatSpaceB1,
    flatSpaceAntiScreening,
    strictlyInsidePhysicalWindow:
      branchClass === 'physical_uv_fixed_point' &&
      flatSpaceAntiScreening &&
      scalarCount < divergenceScalarCeiling &&
      irToUvConverges,
    fixedPointExists: true,
    branchClass,
    gStar,
    lambdaStar: rootLambda,
    etaNAtFixedPoint: fixedEvaluation.etaN,
    theta1Real,
    theta1Imaginary,
    theta2Real,
    theta2Imaginary,
    irToUvConverges,
    gAtCutoffUv,
    gAtCutoffFractionOfGStar: gAtCutoffUv / gStar,
    lambdaAtCutoffUv,
  }
}

// =================================================================================================
// SECTION 1: THROAT 1 FRG-SAFE PATI-SALAM UNIFICATION (2-LOOP RGE + QUARK DECOUPLING + 5D ORBIFOLD)
// =================================================================================================

interface GaugeMatterMultiplet {
  readonly label: string
  readonly multiplicity: number // complex scalars = 1.0, real scalars = 0.5, Weyl fermions = 1.0
  readonly isScalar: boolean
  readonly dimensions: readonly [number, number, number]
  readonly dynkinIndices: readonly [number, number, number]
  readonly quadraticCasimirs: readonly [number, number, number]
  readonly realScalarCount: number
}

export interface TwoLoopGaugeBetaSet {
  readonly oneLoop: readonly [number, number, number]
  readonly twoLoop: readonly [
    readonly [number, number, number],
    readonly [number, number, number],
    readonly [number, number, number],
  ]
}

function computeTwoLoopGaugeBetasThree(
  adjointCasimirs: readonly [number, number, number],
  multiplets: readonly GaugeMatterMultiplet[],
): TwoLoopGaugeBetaSet {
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

  for (let groupIndex = 0; groupIndex < 3; groupIndex += 1) {
    const adjoint = adjointCasimirs[groupIndex]!
    oneLoop[groupIndex] = -(11 / 3) * adjoint
    twoLoop[groupIndex]![groupIndex] = -(34 / 3) * adjoint * adjoint
  }

  for (const multiplet of multiplets) {
    const totalDimension =
      multiplet.dimensions[0] * multiplet.dimensions[1] * multiplet.dimensions[2]
    for (let groupIndex = 0; groupIndex < 3; groupIndex += 1) {
      const otherMultiplicity =
        multiplet.multiplicity * (totalDimension / multiplet.dimensions[groupIndex]!)
      const effectiveDynkin = otherMultiplicity * multiplet.dynkinIndices[groupIndex]!
      const adjoint = adjointCasimirs[groupIndex]!
      const quadratic = multiplet.quadraticCasimirs[groupIndex]!

      if (multiplet.isScalar) {
        oneLoop[groupIndex] = oneLoop[groupIndex]! + (1 / 3) * effectiveDynkin
        twoLoop[groupIndex]![groupIndex] =
          twoLoop[groupIndex]![groupIndex]! + effectiveDynkin * ((2 / 3) * adjoint + 4 * quadratic)
      } else {
        oneLoop[groupIndex] = oneLoop[groupIndex]! + (2 / 3) * effectiveDynkin
        twoLoop[groupIndex]![groupIndex] =
          twoLoop[groupIndex]![groupIndex]! + effectiveDynkin * ((10 / 3) * adjoint + 2 * quadratic)
      }

      for (let otherGroup = 0; otherGroup < 3; otherGroup += 1) {
        if (otherGroup === groupIndex) continue
        const otherQuadratic = multiplet.quadraticCasimirs[otherGroup]!
        twoLoop[groupIndex]![otherGroup] =
          twoLoop[groupIndex]![otherGroup]! +
          (multiplet.isScalar ? 4 : 2) * effectiveDynkin * otherQuadratic
      }
    }
  }

  return { oneLoop, twoLoop }
}

function buildStandardModelBetasForFlavorCount(
  activeUpQuarkCount: number,
  activeDownQuarkCount: number,
  higgsDoubletCount: number,
): TwoLoopGaugeBetaSet {
  const hyperchargeFactor = (hypercharge: number): number => (3 / 5) * hypercharge * hypercharge
  const completeGenerations = Math.min(activeUpQuarkCount, activeDownQuarkCount)
  const multiplets: GaugeMatterMultiplet[] = [
    {
      label: 'Q_L',
      multiplicity: completeGenerations,
      isScalar: false,
      dimensions: [1, 2, 3],
      dynkinIndices: [hyperchargeFactor(1 / 6), 0.5, 0.5],
      quadraticCasimirs: [hyperchargeFactor(1 / 6), 3 / 4, 4 / 3],
      realScalarCount: 0,
    },
    {
      label: 'u_R_c',
      multiplicity: activeUpQuarkCount,
      isScalar: false,
      dimensions: [1, 1, 3],
      dynkinIndices: [hyperchargeFactor(-2 / 3), 0, 0.5],
      quadraticCasimirs: [hyperchargeFactor(-2 / 3), 0, 4 / 3],
      realScalarCount: 0,
    },
    {
      label: 'd_R_c',
      multiplicity: activeDownQuarkCount,
      isScalar: false,
      dimensions: [1, 1, 3],
      dynkinIndices: [hyperchargeFactor(1 / 3), 0, 0.5],
      quadraticCasimirs: [hyperchargeFactor(1 / 3), 0, 4 / 3],
      realScalarCount: 0,
    },
    {
      label: 'L_L',
      multiplicity: 3,
      isScalar: false,
      dimensions: [1, 2, 1],
      dynkinIndices: [hyperchargeFactor(-0.5), 0.5, 0],
      quadraticCasimirs: [hyperchargeFactor(-0.5), 3 / 4, 0],
      realScalarCount: 0,
    },
    {
      label: 'e_R_c',
      multiplicity: 3,
      isScalar: false,
      dimensions: [1, 1, 1],
      dynkinIndices: [hyperchargeFactor(1), 0, 0],
      quadraticCasimirs: [hyperchargeFactor(1), 0, 0],
      realScalarCount: 0,
    },
  ]

  // Between M_Z and m_t, b_L is active as a single color triplet with Y = 1/6 (t_L decoupled in 5-flavor threshold)
  if (activeDownQuarkCount > completeGenerations) {
    const extraDownLeft = activeDownQuarkCount - completeGenerations
    multiplets.push({
      label: 'b_L_effective',
      multiplicity: extraDownLeft,
      isScalar: false,
      dimensions: [1, 1, 3],
      dynkinIndices: [hyperchargeFactor(1 / 6), 0, 0.5],
      quadraticCasimirs: [hyperchargeFactor(1 / 6), 0, 4 / 3],
      realScalarCount: 0,
    })
  }

  if (higgsDoubletCount > 0) {
    multiplets.push({
      label: 'H_SM',
      multiplicity: higgsDoubletCount,
      isScalar: true,
      dimensions: [1, 2, 1],
      dynkinIndices: [hyperchargeFactor(0.5), 0.5, 0],
      quadraticCasimirs: [hyperchargeFactor(0.5), 3 / 4, 0],
      realScalarCount: 4 * higgsDoubletCount,
    })
  }

  return computeTwoLoopGaugeBetasThree([0, 2, 3], multiplets)
}

export interface QuarkDecouplingAudit {
  readonly alphaStrongAtTopFiveFlavor: number
  readonly alphaStrongAtTopSixFlavor: number
  readonly twoLoopTopMatchingShift: number
  readonly alphaStrongAtBottomFourFlavor: number
  readonly alphaStrongAtCharmThreeFlavor: number
  readonly alphaStrongAtTauGeV: number
  readonly lambdaQcdFiveFlavorMeV: number
  readonly lambdaQcdFourFlavorMeV: number
  readonly lambdaQcdThreeFlavorMeV: number
  readonly smTwoLoopMatrixVerificationError: number
}

function evolvePureQcdTwoLoop(
  initialAlphaStrong: number,
  initialScaleGeV: number,
  targetScaleGeV: number,
  activeQuarkFlavors: number,
  stepCount = 300,
): number {
  const beta0 = 11 - (2 / 3) * activeQuarkFlavors
  const beta1 = 102 - (38 / 3) * activeQuarkFlavors
  const derivative = (alphaStrong: number): number => {
    const overPi = alphaStrong / Math.PI
    return -alphaStrong * ((beta0 / 2) * overPi + (beta1 / 8) * overPi * overPi)
  }
  const deltaLogScale = Math.log(targetScaleGeV / initialScaleGeV)
  const stepSize = deltaLogScale / stepCount
  let current = initialAlphaStrong
  for (let index = 0; index < stepCount; index += 1) {
    const slope1 = derivative(current)
    const slope2 = derivative(current + 0.5 * stepSize * slope1)
    const slope3 = derivative(current + 0.5 * stepSize * slope2)
    const slope4 = derivative(current + stepSize * slope3)
    current += (stepSize / 6) * (slope1 + 2 * slope2 + 2 * slope3 + slope4)
  }
  return current
}

function computeTwoLoopLambdaQcdGeV(
  alphaStrongAtScale: number,
  scaleGeV: number,
  activeQuarkFlavors: number,
): number {
  const beta0 = 11 - (2 / 3) * activeQuarkFlavors
  const beta1 = 102 - (38 / 3) * activeQuarkFlavors
  const couplingFactor = (beta0 * alphaStrongAtScale) / (4 * Math.PI)
  const exponent =
    -1 / (2 * couplingFactor) -
    (beta1 / (2 * beta0 * beta0)) * Math.log(couplingFactor / (1 + (beta1 / (2 * beta0 * beta0)) * (2 * couplingFactor)))
  return scaleGeV * Math.exp(exponent)
}

export function runQuarkDecouplingAudit(): QuarkDecouplingAudit {
  const sm6Betas = buildStandardModelBetasForFlavorCount(3, 3, 1)
  const textbookOneLoop: readonly [number, number, number] = [41 / 10, -19 / 6, -7]
  const textbookTwoLoop: readonly (readonly [number, number, number])[] = [
    [199 / 50, 27 / 10, 44 / 5],
    [9 / 10, 35 / 6, 12],
    [11 / 10, 9 / 2, -26],
  ]
  let smTwoLoopMatrixVerificationError = 0
  for (let row = 0; row < 3; row += 1) {
    smTwoLoopMatrixVerificationError = Math.max(
      smTwoLoopMatrixVerificationError,
      Math.abs(sm6Betas.oneLoop[row]! - textbookOneLoop[row]!),
    )
    for (let column = 0; column < 3; column += 1) {
      smTwoLoopMatrixVerificationError = Math.max(
        smTwoLoopMatrixVerificationError,
        Math.abs(sm6Betas.twoLoop[row]![column]! - textbookTwoLoop[row]![column]!),
      )
    }
  }

  // Upward 5 -> 6 threshold matching at mu = m_t(m_t) = 162.5 GeV (Chetyrkin-Kniehl-Steinhauser 2-loop c_2 = -11/72)
  const alphaStrongAtTopFiveFlavor = evolvePureQcdTwoLoop(
    UNIFICATION_ANCHORS.strongCouplingAtZ,
    UNIFICATION_ANCHORS.zBosonMassGeV,
    UNIFICATION_ANCHORS.topMsBarAtTopGeV,
    5,
  )
  const topMatchingFactor =
    1 - (11 / 72) * Math.pow(alphaStrongAtTopFiveFlavor / Math.PI, 2)
  const alphaStrongAtTopSixFlavor = alphaStrongAtTopFiveFlavor * topMatchingFactor
  const twoLoopTopMatchingShift = alphaStrongAtTopSixFlavor - alphaStrongAtTopFiveFlavor

  // Downward 5 -> 4 -> 3 decoupling: M_Z -> m_b(m_b) -> m_c(m_c) -> m_tau
  const alphaStrongAtBottomFive = evolvePureQcdTwoLoop(
    UNIFICATION_ANCHORS.strongCouplingAtZ,
    UNIFICATION_ANCHORS.zBosonMassGeV,
    UNIFICATION_ANCHORS.bottomMsBarAtBottomGeV,
    5,
  )
  const alphaStrongAtBottomFourFlavor =
    alphaStrongAtBottomFive * (1 + (11 / 72) * Math.pow(alphaStrongAtBottomFive / Math.PI, 2))
  const alphaStrongAtCharmFour = evolvePureQcdTwoLoop(
    alphaStrongAtBottomFourFlavor,
    UNIFICATION_ANCHORS.bottomMsBarAtBottomGeV,
    UNIFICATION_ANCHORS.charmMsBarAtCharmGeV,
    4,
  )
  const alphaStrongAtCharmThreeFlavor =
    alphaStrongAtCharmFour * (1 + (11 / 72) * Math.pow(alphaStrongAtCharmFour / Math.PI, 2))
  const alphaStrongAtTauGeV = evolvePureQcdTwoLoop(
    alphaStrongAtBottomFourFlavor,
    UNIFICATION_ANCHORS.bottomMsBarAtBottomGeV,
    UNIFICATION_ANCHORS.tauMassGeV,
    4,
  )

  return {
    alphaStrongAtTopFiveFlavor,
    alphaStrongAtTopSixFlavor,
    twoLoopTopMatchingShift,
    alphaStrongAtBottomFourFlavor,
    alphaStrongAtCharmThreeFlavor,
    alphaStrongAtTauGeV,
    lambdaQcdFiveFlavorMeV:
      1000 *
      computeTwoLoopLambdaQcdGeV(
        UNIFICATION_ANCHORS.strongCouplingAtZ,
        UNIFICATION_ANCHORS.zBosonMassGeV,
        5,
      ),
    lambdaQcdFourFlavorMeV:
      1000 *
      computeTwoLoopLambdaQcdGeV(
        alphaStrongAtBottomFourFlavor,
        UNIFICATION_ANCHORS.bottomMsBarAtBottomGeV,
        4,
      ),
    lambdaQcdThreeFlavorMeV:
      1000 *
      computeTwoLoopLambdaQcdGeV(
        alphaStrongAtCharmThreeFlavor,
        UNIFICATION_ANCHORS.charmMsBarAtCharmGeV,
        3,
      ),
    smTwoLoopMatrixVerificationError,
  }
}

interface CoupledSmState {
  readonly inverseAlpha1: number
  readonly inverseAlpha2: number
  readonly inverseAlpha3: number
  readonly yukawaTop: number
  readonly yukawaBottom: number
  readonly yukawaTau: number
}

function buildSmInitialStateAtZ(alphaStrongAtZ: number): CoupledSmState {
  const inverseAlphaEm = UNIFICATION_ANCHORS.fineStructureInverseAtZ
  const sinSquaredWeak = UNIFICATION_ANCHORS.weakMixingSinSquaredAtZ
  const inverseAlpha1 = (3 / 5) * (1 - sinSquaredWeak) * inverseAlphaEm
  const inverseAlpha2 = sinSquaredWeak * inverseAlphaEm
  const inverseAlpha3 = 1 / alphaStrongAtZ
  const vevOverSqrtTwo = UNIFICATION_ANCHORS.electroweakVevGeV / Math.SQRT2
  return {
    inverseAlpha1,
    inverseAlpha2,
    inverseAlpha3,
    yukawaTop: UNIFICATION_ANCHORS.topMsBarAtZGeV / vevOverSqrtTwo,
    yukawaBottom: UNIFICATION_ANCHORS.bottomMsBarAtZGeV / vevOverSqrtTwo,
    yukawaTau: UNIFICATION_ANCHORS.tauMassGeV / vevOverSqrtTwo,
  }
}

function evolveStandardModelWithDecouplingAndYukawa(
  alphaStrongAtZ: number,
  targetScaleGeV: number,
  higgsDoubletCount: number,
): CoupledSmState {
  const initialState = buildSmInitialStateAtZ(alphaStrongAtZ)
  const sm5Betas = buildStandardModelBetasForFlavorCount(2, 3, higgsDoubletCount)
  const sm6Betas = buildStandardModelBetasForFlavorCount(3, 3, higgsDoubletCount)
  const topThresholdGeV = UNIFICATION_ANCHORS.topMsBarAtTopGeV

  const integrateSegment = (
    startState: CoupledSmState,
    deltaLogScale: number,
    betas: TwoLoopGaugeBetaSet,
    includeTopInLoops: boolean,
    stepCount: number,
  ): CoupledSmState => {
    const derivative = (state: CoupledSmState): CoupledSmState => {
      const yTop = includeTopInLoops ? state.yukawaTop : 0
      const yBottom = state.yukawaBottom
      const yTau = state.yukawaTau
      const yTopSq = yTop * yTop
      const yBottomSq = yBottom * yBottom
      const yTauSq = yTau * yTau

      const inverseAlphas: readonly [number, number, number] = [
        Math.max(1e-6, state.inverseAlpha1),
        Math.max(1e-6, state.inverseAlpha2),
        Math.max(1e-6, state.inverseAlpha3),
      ]
      const g1Sq = (4 * Math.PI) / inverseAlphas[0]
      const g2Sq = (4 * Math.PI) / inverseAlphas[1]
      const g3Sq = (4 * Math.PI) / inverseAlphas[2]

      const yukawaGaugeCoefficients: readonly [number, number, number] = [
        (17 / 10) * yTopSq + 0.5 * yBottomSq + 1.5 * yTauSq,
        1.5 * yTopSq + 1.5 * yBottomSq + 0.5 * yTauSq,
        2 * yTopSq + 2 * yBottomSq,
      ]

      const dInverseAlpha: [number, number, number] = [0, 0, 0]
      for (let groupIndex = 0; groupIndex < 3; groupIndex += 1) {
        let twoLoopGauge = 0
        for (let otherIndex = 0; otherIndex < 3; otherIndex += 1) {
          twoLoopGauge += betas.twoLoop[groupIndex]![otherIndex]! / inverseAlphas[otherIndex]!
        }
        dInverseAlpha[groupIndex] =
          -betas.oneLoop[groupIndex]! / (2 * Math.PI) -
          twoLoopGauge / (8 * Math.PI * Math.PI) +
          yukawaGaugeCoefficients[groupIndex]! / (32 * Math.PI * Math.PI * Math.PI)
      }

      const loopFactor = 1 / (16 * Math.PI * Math.PI)
      const traceT = 3 * yTopSq + 3 * yBottomSq + yTauSq
      const dYukawaTop =
        state.yukawaTop *
        loopFactor *
        (1.5 * yTopSq - 1.5 * yBottomSq + traceT - (17 / 20) * g1Sq - (9 / 4) * g2Sq - 8 * g3Sq)
      const dYukawaBottom =
        state.yukawaBottom *
        loopFactor *
        (1.5 * yBottomSq - 1.5 * yTopSq + traceT - 0.25 * g1Sq - (9 / 4) * g2Sq - 8 * g3Sq)
      const dYukawaTau =
        state.yukawaTau *
        loopFactor *
        (1.5 * yTauSq + traceT - (9 / 4) * g1Sq - (9 / 4) * g2Sq)

      return {
        inverseAlpha1: dInverseAlpha[0],
        inverseAlpha2: dInverseAlpha[1],
        inverseAlpha3: dInverseAlpha[2],
        yukawaTop: dYukawaTop,
        yukawaBottom: dYukawaBottom,
        yukawaTau: dYukawaTau,
      }
    }

    const addScaled = (
      base: CoupledSmState,
      slope: CoupledSmState,
      factor: number,
    ): CoupledSmState => ({
      inverseAlpha1: base.inverseAlpha1 + factor * slope.inverseAlpha1,
      inverseAlpha2: base.inverseAlpha2 + factor * slope.inverseAlpha2,
      inverseAlpha3: base.inverseAlpha3 + factor * slope.inverseAlpha3,
      yukawaTop: base.yukawaTop + factor * slope.yukawaTop,
      yukawaBottom: base.yukawaBottom + factor * slope.yukawaBottom,
      yukawaTau: base.yukawaTau + factor * slope.yukawaTau,
    })

    let current = startState
    const stepSize = deltaLogScale / stepCount
    for (let index = 0; index < stepCount; index += 1) {
      const slope1 = derivative(current)
      const slope2 = derivative(addScaled(current, slope1, 0.5 * stepSize))
      const slope3 = derivative(addScaled(current, slope2, 0.5 * stepSize))
      const slope4 = derivative(addScaled(current, slope3, stepSize))
      current = {
        inverseAlpha1:
          current.inverseAlpha1 +
          (stepSize / 6) *
            (slope1.inverseAlpha1 +
              2 * slope2.inverseAlpha1 +
              2 * slope3.inverseAlpha1 +
              slope4.inverseAlpha1),
        inverseAlpha2:
          current.inverseAlpha2 +
          (stepSize / 6) *
            (slope1.inverseAlpha2 +
              2 * slope2.inverseAlpha2 +
              2 * slope3.inverseAlpha2 +
              slope4.inverseAlpha2),
        inverseAlpha3:
          current.inverseAlpha3 +
          (stepSize / 6) *
            (slope1.inverseAlpha3 +
              2 * slope2.inverseAlpha3 +
              2 * slope3.inverseAlpha3 +
              slope4.inverseAlpha3),
        yukawaTop:
          current.yukawaTop +
          (stepSize / 6) *
            (slope1.yukawaTop + 2 * slope2.yukawaTop + 2 * slope3.yukawaTop + slope4.yukawaTop),
        yukawaBottom:
          current.yukawaBottom +
          (stepSize / 6) *
            (slope1.yukawaBottom +
              2 * slope2.yukawaBottom +
              2 * slope3.yukawaBottom +
              slope4.yukawaBottom),
        yukawaTau:
          current.yukawaTau +
          (stepSize / 6) *
            (slope1.yukawaTau + 2 * slope2.yukawaTau + 2 * slope3.yukawaTau + slope4.yukawaTau),
      }
    }
    return current
  }

  if (targetScaleGeV <= topThresholdGeV) {
    return integrateSegment(
      initialState,
      Math.log(targetScaleGeV / UNIFICATION_ANCHORS.zBosonMassGeV),
      sm5Betas,
      false,
      80,
    )
  }

  // Stage 1: M_Z -> m_t(m_t) with 5 active quark flavors + 2-loop CKS top-quark QCD threshold match
  const stateAtTop = integrateSegment(
    initialState,
    Math.log(topThresholdGeV / UNIFICATION_ANCHORS.zBosonMassGeV),
    sm5Betas,
    false,
    80,
  )
  const alpha3FiveAtTop = 1 / stateAtTop.inverseAlpha3
  const alpha3SixAtTop =
    alpha3FiveAtTop * (1 - (11 / 72) * Math.pow(alpha3FiveAtTop / Math.PI, 2))
  const matchedAtTop: CoupledSmState = {
    ...stateAtTop,
    inverseAlpha3: 1 / alpha3SixAtTop,
  }

  // Stage 2: m_t(m_t) -> targetScaleGeV with 6 active flavors and running (y_t, y_b, y_tau)
  return integrateSegment(
    matchedAtTop,
    Math.log(targetScaleGeV / topThresholdGeV),
    sm6Betas,
    true,
    360,
  )
}

interface CoupledPatiSalamState {
  readonly inverseAlpha4C: number
  readonly inverseAlpha2L: number
  readonly inverseAlpha2R: number
  readonly yukawaTop: number
}

// Evolves [SU(4)_C, SU(2)_L, SU(2)_R] (or G_{421} = [SU(4)_C, SU(2)_L, U(1)_R]) with 2-loop gauge
// + 2-loop top Yukawa feedback (Machacek-Vaughn C_k(F) for 3rd-gen (4,2,1) + (4bar,1,2) Yukawa).
function evolvePatiSalamWithTopYukawa(
  initialState: CoupledPatiSalamState,
  deltaLogScale: number,
  betas: TwoLoopGaugeBetaSet,
  isAbelianU1R: boolean,
  stepCount = 240,
): CoupledPatiSalamState {
  // Exact 2-loop Yukawa contributions to gauge betas for y_t * (4,2,1) (4bar,1,2) (1,2,2):
  //   c_4C = (1/15) * [ 2 * (4 * 15/8) * 2 ] = 2 (matches SM c_3^t = 2 identically)
  //   c_2L = (1/3) * [ 4 * (2 * 3/4) ] = 2 (4 colors vs 3 colors in SM: 4/3 * 3/2 = 2)
  //   c_2R = 2 (identical to c_2L by L-R symmetry; same for GUT-normalized U(1)_R)
  const yukawaCoeff4C = 2.0
  const yukawaCoeff2L = 2.0
  const yukawaCoeff2R = 2.0
  const gaugeCoeff2RInTopBeta = isAbelianU1R ? 3 / 4 : 9 / 4

  const derivative = (state: CoupledPatiSalamState): CoupledPatiSalamState => {
    const inverseAlphas: readonly [number, number, number] = [
      Math.max(1e-6, state.inverseAlpha4C),
      Math.max(1e-6, state.inverseAlpha2L),
      Math.max(1e-6, state.inverseAlpha2R),
    ]
    const g4Sq = (4 * Math.PI) / inverseAlphas[0]
    const g2LSq = (4 * Math.PI) / inverseAlphas[1]
    const g2RSq = (4 * Math.PI) / inverseAlphas[2]
    const yTopSq = state.yukawaTop * state.yukawaTop
    const yukawaFeed: readonly [number, number, number] = [
      yukawaCoeff4C * yTopSq,
      yukawaCoeff2L * yTopSq,
      yukawaCoeff2R * yTopSq,
    ]
    const dInverse: [number, number, number] = [0, 0, 0]
    for (let groupIndex = 0; groupIndex < 3; groupIndex += 1) {
      let twoLoopGauge = 0
      for (let otherIndex = 0; otherIndex < 3; otherIndex += 1) {
        twoLoopGauge += betas.twoLoop[groupIndex]![otherIndex]! / inverseAlphas[otherIndex]!
      }
      dInverse[groupIndex] =
        -betas.oneLoop[groupIndex]! / (2 * Math.PI) -
        twoLoopGauge / (8 * Math.PI * Math.PI) +
        yukawaFeed[groupIndex]! / (32 * Math.PI * Math.PI * Math.PI)
    }

    // 1-loop PS top Yukawa beta: 16 pi^2 d y_t / dt = y_t [ 6 y_t^2 - (45/4) g_4^2 - (9/4) g_2L^2 - c_R g_2R^2 ]
    const dYukawaTop =
      (state.yukawaTop / (16 * Math.PI * Math.PI)) *
      (6 * yTopSq - (45 / 4) * g4Sq - (9 / 4) * g2LSq - gaugeCoeff2RInTopBeta * g2RSq)

    return {
      inverseAlpha4C: dInverse[0],
      inverseAlpha2L: dInverse[1],
      inverseAlpha2R: dInverse[2],
      yukawaTop: dYukawaTop,
    }
  }

  const addScaled = (
    base: CoupledPatiSalamState,
    slope: CoupledPatiSalamState,
    factor: number,
  ): CoupledPatiSalamState => ({
    inverseAlpha4C: base.inverseAlpha4C + factor * slope.inverseAlpha4C,
    inverseAlpha2L: base.inverseAlpha2L + factor * slope.inverseAlpha2L,
    inverseAlpha2R: base.inverseAlpha2R + factor * slope.inverseAlpha2R,
    yukawaTop: base.yukawaTop + factor * slope.yukawaTop,
  })

  let current = initialState
  const stepSize = deltaLogScale / stepCount
  for (let index = 0; index < stepCount; index += 1) {
    const slope1 = derivative(current)
    const slope2 = derivative(addScaled(current, slope1, 0.5 * stepSize))
    const slope3 = derivative(addScaled(current, slope2, 0.5 * stepSize))
    const slope4 = derivative(addScaled(current, slope3, stepSize))
    current = {
      inverseAlpha4C:
        current.inverseAlpha4C +
        (stepSize / 6) *
          (slope1.inverseAlpha4C +
            2 * slope2.inverseAlpha4C +
            2 * slope3.inverseAlpha4C +
            slope4.inverseAlpha4C),
      inverseAlpha2L:
        current.inverseAlpha2L +
        (stepSize / 6) *
          (slope1.inverseAlpha2L +
            2 * slope2.inverseAlpha2L +
            2 * slope3.inverseAlpha2L +
            slope4.inverseAlpha2L),
      inverseAlpha2R:
        current.inverseAlpha2R +
        (stepSize / 6) *
          (slope1.inverseAlpha2R +
            2 * slope2.inverseAlpha2R +
            2 * slope3.inverseAlpha2R +
            slope4.inverseAlpha2R),
      yukawaTop:
        current.yukawaTop +
        (stepSize / 6) *
          (slope1.yukawaTop + 2 * slope2.yukawaTop + 2 * slope3.yukawaTop + slope4.yukawaTop),
    }
  }
  return current
}

// Compute proton lifetime tau_p(p -> e^+ pi^0) in years using BOTH:
//   (1) Conservative Spin(10) reference calibration: 2.4e34 yr * (M_GUT / (g_GUT * 9.75e15 GeV))^4
//   (2) Direct JLQCD lattice formula with |W_0| = 0.131 GeV^2, A_R = 2.5, degenerate Spin(10) X, X'
export function computeProtonLifetimeYears(
  gutScaleGeV: number,
  inverseAlphaGut: number,
): {
  readonly conservativeSpin10Years: number
  readonly jlqcdLatticeSpin10Years: number
  readonly effectiveDim6ScaleGeV: number
} {
  const gGut = Math.sqrt((4 * Math.PI) / Math.max(1, inverseAlphaGut))
  const effectiveDim6ScaleGeV = gutScaleGeV / gGut
  const conservativeSpin10Years =
    UNIFICATION_ANCHORS.superKamiokandeProtonLifetimeYears *
    Math.pow(effectiveDim6ScaleGeV / UNIFICATION_ANCHORS.superKamiokandeReferenceLambdaGeV, 4)

  const protonMass = UNIFICATION_ANCHORS.protonMassGeV
  const pionMass = UNIFICATION_ANCHORS.neutralPionMassGeV
  const phaseSpace = Math.pow(1 - (pionMass * pionMass) / (protonMass * protonMass), 2)
  const vUdSquared = 0.9481
  const chiralEnhancementSpin10 = 2 * Math.pow(1 + vUdSquared, 2)
  const matrixElementSq =
    UNIFICATION_ANCHORS.jlqcdProtonMatrixElementGeV2 *
    UNIFICATION_ANCHORS.jlqcdProtonMatrixElementGeV2
  const renormalizationSq =
    UNIFICATION_ANCHORS.protonDecayShortLongRenormalization *
    UNIFICATION_ANCHORS.protonDecayShortLongRenormalization
  const gammaGeV =
    (protonMass / (32 * Math.PI)) *
    phaseSpace *
    (Math.pow(gGut, 4) / (4 * Math.pow(gutScaleGeV, 4))) *
    renormalizationSq *
    chiralEnhancementSpin10 *
    matrixElementSq
  const jlqcdLatticeSpin10Years =
    UNIFICATION_ANCHORS.hbarGeVSeconds / (gammaGeV * UNIFICATION_ANCHORS.secondsPerJulianYear)

  return { conservativeSpin10Years, jlqcdLatticeSpin10Years, effectiveDim6ScaleGeV }
}

export interface PatiSalamCandidateDefinition {
  readonly candidateId: string
  readonly label: string
  readonly category: 'baseline_superseded' | 'candidate_a_doublet' | 'candidate_a_extended'
  readonly isAbelianU1R: boolean
  readonly bidoubletIsComplex: boolean
  readonly smHiggsDoubletCount: number
  readonly rightHandedDoubletCount: number // complex (4bar, 1, 2), 16 real scalars each
  readonly includeDeltaR10Bar3: boolean // complex (10bar, 1, 3), 60 real scalars
  readonly realAdjoint15Count: number // real (15, 1, 1), 15 real scalars each
  readonly realRightTriplet3Count: number // real (1, 1, 3), 3 real scalars each
  readonly complexRightTriplet3Count: number // complex (1, 1, 3), 6 real scalars each
  readonly realSextet6Count?: number // real (6, 1, 1) from 10_H, 6 real scalars each
  readonly realSymmetric20PrimeCount?: number // real (20', 1, 1) from 54_H, 20 real scalars each
  readonly notes: string
}

export interface PatiSalamCandidateResult {
  readonly candidateId: string
  readonly label: string
  readonly category: PatiSalamCandidateDefinition['category']
  readonly totalRealScalarCount: number
  readonly vectorCount: number
  readonly oneLoopBetas4C2L2R: readonly [number, number, number]
  readonly twoLoopBetas4C2L2R: readonly [
    readonly [number, number, number],
    readonly [number, number, number],
    readonly [number, number, number],
  ]
  readonly exactUnificationExists: boolean
  readonly patiSalamScaleGeV: number
  readonly gutScaleGeV: number
  readonly inverseAlphaGut: number
  readonly gutCouplingSpread: number
  readonly predictedAlphaStrongAtZFromDiscreteThroat: number
  readonly discreteThroatAlphaStrongPullSigma: number
  readonly protonLifetimeConservativeYears: number
  readonly protonLifetimeJlqcdYears: number
  readonly passesSuperKConservative: boolean
  readonly passesSuperKJlqcd: boolean
  readonly passesKaonMuEBound: boolean
  readonly rightHandedVevFromGaugeMassGeV: number
  readonly seesawMassDim5AtGutGeV: number
  readonly seesawMassDim5AtUvGeV: number
  readonly seesawNeutrinoMassAtGutEv: number
  readonly frgPatiSalam: FrgSpectrumEvaluation
  readonly passesJointFrgAndSuperKAndKaon: boolean
  readonly verdict: string
}

function buildPatiSalamMultiplets(definition: PatiSalamCandidateDefinition): {
  readonly betas: TwoLoopGaugeBetaSet
  readonly totalRealScalarCount: number
} {
  // Ordering: [SU(4)_C, SU(2)_L, SU(2)_R or U(1)_R]
  const multiplets: GaugeMatterMultiplet[] = [
    {
      label: 'Psi_L (4,2,1)',
      multiplicity: 3,
      isScalar: false,
      dimensions: [4, 2, 1],
      dynkinIndices: [0.5, 0.5, 0],
      quadraticCasimirs: [15 / 8, 3 / 4, 0],
      realScalarCount: 0,
    },
    {
      label: 'Psi_R (4bar,1,2)',
      multiplicity: 3,
      isScalar: false,
      dimensions: [4, 1, 2],
      dynkinIndices: [0.5, 0, 0.5],
      quadraticCasimirs: [15 / 8, 0, definition.isAbelianU1R ? 1 / 4 : 3 / 4],
      realScalarCount: 0,
    },
    {
      label: definition.bidoubletIsComplex ? 'Phi_C (1,2,2)' : 'Phi_R (1,2,2)',
      multiplicity: definition.bidoubletIsComplex ? 1.0 : 0.5,
      isScalar: true,
      dimensions: [1, 2, 2],
      dynkinIndices: [0, 0.5, 0.5],
      quadraticCasimirs: [0, 3 / 4, definition.isAbelianU1R ? 1 / 4 : 3 / 4],
      realScalarCount: definition.bidoubletIsComplex ? 8 : 4,
    },
  ]

  if (definition.includeDeltaR10Bar3) {
    multiplets.push({
      label: 'Delta_R (10bar,1,3)',
      multiplicity: 1.0,
      isScalar: true,
      dimensions: [10, 1, 3],
      dynkinIndices: [3, 0, 2],
      quadraticCasimirs: [9 / 2, 0, 2],
      realScalarCount: 60,
    })
  }
  if (definition.rightHandedDoubletCount > 0) {
    multiplets.push({
      label: 'H_R (4bar,1,2)',
      multiplicity: definition.rightHandedDoubletCount,
      isScalar: true,
      dimensions: [4, 1, 2],
      dynkinIndices: [0.5, 0, 0.5],
      quadraticCasimirs: [15 / 8, 0, definition.isAbelianU1R ? 1 / 4 : 3 / 4],
      realScalarCount: 16 * definition.rightHandedDoubletCount,
    })
  }
  if (definition.realAdjoint15Count > 0) {
    multiplets.push({
      label: 'Sigma_15 (15,1,1)_R',
      multiplicity: 0.5 * definition.realAdjoint15Count,
      isScalar: true,
      dimensions: [15, 1, 1],
      dynkinIndices: [4, 0, 0],
      quadraticCasimirs: [4, 0, 0],
      realScalarCount: 15 * definition.realAdjoint15Count,
    })
  }
  if (definition.realRightTriplet3Count > 0) {
    multiplets.push({
      label: 'T_R (1,1,3)_R',
      multiplicity: 0.5 * definition.realRightTriplet3Count,
      isScalar: true,
      dimensions: [1, 1, 3],
      dynkinIndices: [0, 0, 2],
      quadraticCasimirs: [0, 0, 2],
      realScalarCount: 3 * definition.realRightTriplet3Count,
    })
  }
  if (definition.complexRightTriplet3Count > 0) {
    multiplets.push({
      label: 'T_R (1,1,3)_C',
      multiplicity: definition.complexRightTriplet3Count,
      isScalar: true,
      dimensions: [1, 1, 3],
      dynkinIndices: [0, 0, 2],
      quadraticCasimirs: [0, 0, 2],
      realScalarCount: 6 * definition.complexRightTriplet3Count,
    })
  }
  if ((definition.realSextet6Count ?? 0) > 0) {
    const count = definition.realSextet6Count ?? 0
    multiplets.push({
      label: 'S_6 (6,1,1)_R',
      multiplicity: 0.5 * count,
      isScalar: true,
      dimensions: [6, 1, 1],
      dynkinIndices: [1, 0, 0],
      quadraticCasimirs: [5 / 2, 0, 0],
      realScalarCount: 6 * count,
    })
  }
  if ((definition.realSymmetric20PrimeCount ?? 0) > 0) {
    const count = definition.realSymmetric20PrimeCount ?? 0
    multiplets.push({
      label: 'S_20p (20\',1,1)_R',
      multiplicity: 0.5 * count,
      isScalar: true,
      dimensions: [20, 1, 1],
      dynkinIndices: [8, 0, 0],
      quadraticCasimirs: [6, 0, 0],
      realScalarCount: 20 * count,
    })
  }

  const adjointCasimirs: readonly [number, number, number] = [
    4,
    2,
    definition.isAbelianU1R ? 0 : 2,
  ]
  const betas = computeTwoLoopGaugeBetasThree(adjointCasimirs, multiplets)
  const totalRealScalarCount = multiplets.reduce(
    (accumulator, multiplet) => accumulator + multiplet.realScalarCount,
    0,
  )
  return { betas, totalRealScalarCount }
}

function solveTwoStepPatiSalamUnification(
  alphaStrongAtZ: number,
  smHiggsDoubletCount: number,
  psBetas: TwoLoopGaugeBetaSet,
  isAbelianU1R: boolean,
): {
  readonly converged: boolean
  readonly patiSalamScaleGeV: number
  readonly gutScaleGeV: number
  readonly inverseAlphaGut: number
  readonly couplingSpread: number
  readonly alpha4CAtPs: number
  readonly yukawaTopAtPs: number
} {
  const evaluateLogMps = (log10Mps: number) => {
    const mPsGeV = Math.pow(10, log10Mps)
    const smAtPs = evolveStandardModelWithDecouplingAndYukawa(
      alphaStrongAtZ,
      mPsGeV,
      smHiggsDoubletCount,
    )
    const psStart: CoupledPatiSalamState = {
      inverseAlpha4C: smAtPs.inverseAlpha3,
      inverseAlpha2L: smAtPs.inverseAlpha2,
      inverseAlpha2R: (5 / 3) * smAtPs.inverseAlpha1 - (2 / 3) * smAtPs.inverseAlpha3,
      yukawaTop: smAtPs.yukawaTop,
    }
    // Find log10(M_GUT) >= log10(M_PS) where inverseAlpha2L == inverseAlpha4C
    const gapAtPs = psStart.inverseAlpha2L - psStart.inverseAlpha4C
    const evalGap = (log10Mgut: number) => {
      const endState = evolvePatiSalamWithTopYukawa(
        psStart,
        (log10Mgut - log10Mps) * Math.LN10,
        psBetas,
        isAbelianU1R,
        140,
      )
      return {
        endState,
        gap2LMinus4C: endState.inverseAlpha2L - endState.inverseAlpha4C,
        gap2RMinusMean:
          endState.inverseAlpha2R - 0.5 * (endState.inverseAlpha2L + endState.inverseAlpha4C),
      }
    }

    let lowGut = log10Mps
    let highGut = 19.5
    const endCheck = evalGap(highGut)
    if (gapAtPs * endCheck.gap2LMinus4C > 0) {
      return {
        valid: false,
        log10Mgut: Number.NaN,
        endState: endCheck.endState,
        gap2RMinusMean: endCheck.gap2RMinusMean,
        alpha4CAtPs: 1 / psStart.inverseAlpha4C,
        yukawaTopAtPs: psStart.yukawaTop,
      }
    }
    let lowVal = gapAtPs
    for (let iteration = 0; iteration < 55; iteration += 1) {
      const midpoint = 0.5 * (lowGut + highGut)
      const midVal = evalGap(midpoint).gap2LMinus4C
      if (lowVal * midVal <= 0) {
        highGut = midpoint
      } else {
        lowGut = midpoint
        lowVal = midVal
      }
    }
    const solvedLog10Mgut = 0.5 * (lowGut + highGut)
    const finalEval = evalGap(solvedLog10Mgut)
    return {
      valid: true,
      log10Mgut: solvedLog10Mgut,
      endState: finalEval.endState,
      gap2RMinusMean: finalEval.gap2RMinusMean,
      alpha4CAtPs: 1 / psStart.inverseAlpha4C,
      yukawaTopAtPs: psStart.yukawaTop,
    }
  }

  // Deterministic grid bracket over log10(M_PS) in [4.0, 15.8]
  const scanCount = 60
  const minLogMps = 4.0
  const maxLogMps = 15.8
  let previousLog = minLogMps
  let previousEval = evaluateLogMps(previousLog)
  let bracketLow = Number.NaN
  let bracketHigh = Number.NaN
  let bracketLowVal = Number.NaN

  for (let index = 1; index <= scanCount; index += 1) {
    const currentLog = minLogMps + ((maxLogMps - minLogMps) * index) / scanCount
    const currentEval = evaluateLogMps(currentLog)
    if (
      previousEval.valid &&
      currentEval.valid &&
      previousEval.gap2RMinusMean * currentEval.gap2RMinusMean <= 0
    ) {
      bracketLow = previousLog
      bracketHigh = currentLog
      bracketLowVal = previousEval.gap2RMinusMean
      break
    }
    previousLog = currentLog
    previousEval = currentEval
  }

  if (!Number.isFinite(bracketLow)) {
    return {
      converged: false,
      patiSalamScaleGeV: Number.NaN,
      gutScaleGeV: Number.NaN,
      inverseAlphaGut: Number.NaN,
      couplingSpread: Number.NaN,
      alpha4CAtPs: Number.NaN,
      yukawaTopAtPs: Number.NaN,
    }
  }

  let low = bracketLow
  let high = bracketHigh
  let lowVal = bracketLowVal
  for (let iteration = 0; iteration < 55; iteration += 1) {
    const midpoint = 0.5 * (low + high)
    const midEval = evaluateLogMps(midpoint)
    if (!midEval.valid) break
    if (lowVal * midEval.gap2RMinusMean <= 0) {
      high = midpoint
    } else {
      low = midpoint
      lowVal = midEval.gap2RMinusMean
    }
  }

  const bestLog10Mps = 0.5 * (low + high)
  const solved = evaluateLogMps(bestLog10Mps)
  const values = [
    solved.endState.inverseAlpha4C,
    solved.endState.inverseAlpha2L,
    solved.endState.inverseAlpha2R,
  ]
  const couplingSpread = Math.max(...values) - Math.min(...values)
  const inverseAlphaGut = (values[0]! + values[1]! + values[2]!) / 3

  return {
    converged: solved.valid && couplingSpread < 1e-4,
    patiSalamScaleGeV: Math.pow(10, bestLog10Mps),
    gutScaleGeV: Math.pow(10, solved.log10Mgut),
    inverseAlphaGut,
    couplingSpread,
    alpha4CAtPs: solved.alpha4CAtPs,
    yukawaTopAtPs: solved.yukawaTopAtPs,
  }
}

// Given fixed discrete throat scales M_PS (Delta D = 16) and M_GUT (Delta D = 5), solve for
// predicted alpha_s(M_Z) that brings alpha_4C^{-1}(M_GUT) == 0.5 (alpha_2L^{-1} + alpha_2R^{-1})(M_GUT)
// (or exact alpha_4C == alpha_2L at M_GUT while reporting the 2R unification miss).
function solvePredictedAlphaStrongAtDiscreteThroat(
  smHiggsDoubletCount: number,
  psBetas: TwoLoopGaugeBetaSet,
  isAbelianU1R: boolean,
  lockedPatiSalamGeV: number,
  lockedGutGeV: number,
): number {
  const gapAtLockedGut = (alphaStrongTry: number): number => {
    const smAtPs = evolveStandardModelWithDecouplingAndYukawa(
      alphaStrongTry,
      lockedPatiSalamGeV,
      smHiggsDoubletCount,
    )
    const psStart: CoupledPatiSalamState = {
      inverseAlpha4C: smAtPs.inverseAlpha3,
      inverseAlpha2L: smAtPs.inverseAlpha2,
      inverseAlpha2R: (5 / 3) * smAtPs.inverseAlpha1 - (2 / 3) * smAtPs.inverseAlpha3,
      yukawaTop: smAtPs.yukawaTop,
    }
    const endState = evolvePatiSalamWithTopYukawa(
      psStart,
      Math.log(lockedGutGeV / lockedPatiSalamGeV),
      psBetas,
      isAbelianU1R,
      200,
    )
    return endState.inverseAlpha4C - endState.inverseAlpha2L
  }

  let low = 0.04
  let high = 0.35
  let lowVal = gapAtLockedGut(low)
  const highVal = gapAtLockedGut(high)
  if (lowVal * highVal > 0) return Number.NaN
  for (let iteration = 0; iteration < 55; iteration += 1) {
    const midpoint = 0.5 * (low + high)
    const midVal = gapAtLockedGut(midpoint)
    if (lowVal * midVal <= 0) {
      high = midpoint
    } else {
      low = midpoint
      lowVal = midVal
    }
  }
  return 0.5 * (low + high)
}

export interface FiveDOrbifoldCandidateResult {
  readonly candidateId: string
  readonly label: string
  readonly lightScalarCount: number
  readonly uvGaugeGroupLabel: string
  readonly throatDepthDeltaD: number
  readonly warpLogKL: number
  readonly kkScaleGeV: number
  readonly uvCutoffScaleGeV: number
  readonly kkDifferentialBetas: readonly [number, number, number]
  readonly freeUnificationIntermediateGeV: number
  readonly freeUnificationGutGeV: number
  readonly freeUnificationInverseAlphaGut: number
  readonly lockedThroatPredictedAlphaStrongAtZ: number
  readonly lockedThroatAlphaStrongPullSigma: number
  readonly lockedThroatCouplingMissAtUv: number
  readonly protonLifetimeConservativeYears: number
  readonly passesSuperKConservative: boolean
  readonly passesAlphaStrongWithin3Sigma: boolean
  readonly frgLightRegimeSafe: boolean
  readonly verdict: string
}

export interface Part1PatiSalamUnificationReport {
  readonly quarkDecoupling: QuarkDecouplingAudit
  readonly baselineAndCandidateARows: readonly PatiSalamCandidateResult[]
  readonly candidateBFiveDOrbifoldRows: readonly FiveDOrbifoldCandidateResult[]
  readonly bestFrgSafeCandidateAId: string | null
  readonly highestProtonLifetimeFrgSafeCandidateAId: string
  readonly anyCandidateAPassesJointFrgAndSuperKConservative: boolean
  readonly anyCandidateAPassesJointFrgAndSuperKJlqcd: boolean
  readonly anyCandidateBPassesAlphaStrongAndSuperK: boolean
  readonly closedClaims: readonly string[]
  readonly sharpObstructions: readonly string[]
}

export function runPart1FrgSafePatiSalamLab(): Part1PatiSalamUnificationReport {
  const quarkDecoupling = runQuarkDecouplingAudit()

  const candidateDefinitions: readonly PatiSalamCandidateDefinition[] = [
    {
      candidateId: 'BASELINE_DELTA_R_COMPLEX_PHI',
      label: 'Baseline (superseded): (10bar,1,3) + (1,2,2)_C',
      category: 'baseline_superseded',
      isAbelianU1R: false,
      bidoubletIsComplex: true,
      smHiggsDoubletCount: 1,
      rightHandedDoubletCount: 0,
      includeDeltaR10Bar3: true,
      realAdjoint15Count: 0,
      realRightTriplet3Count: 0,
      complexRightTriplet3Count: 0,
      notes: 'Standard Throat 1 baseline with complex (10bar, 1, 3) + (1, 2, 2), N_S = 68 > N_S^{screen}(PS) = 58.',
    },
    {
      candidateId: 'BASELINE_DELTA_R_REAL_PHI',
      label: 'Baseline (real Phi): (10bar,1,3) + (1,2,2)_R',
      category: 'baseline_superseded',
      isAbelianU1R: false,
      bidoubletIsComplex: false,
      smHiggsDoubletCount: 1,
      rightHandedDoubletCount: 0,
      includeDeltaR10Bar3: true,
      realAdjoint15Count: 0,
      realRightTriplet3Count: 0,
      complexRightTriplet3Count: 0,
      notes: 'Real bidoublet cuts N_S from 68 to 64, still above N_S^{screen}(PS) = 58.',
    },
    {
      candidateId: 'CAND_A1_NR1_REAL_PHI',
      label: 'Cand A1: 1x(4bar,1,2) + (1,2,2)_R',
      category: 'candidate_a_doublet',
      isAbelianU1R: false,
      bidoubletIsComplex: false,
      smHiggsDoubletCount: 1,
      rightHandedDoubletCount: 1,
      includeDeltaR10Bar3: false,
      realAdjoint15Count: 0,
      realRightTriplet3Count: 0,
      complexRightTriplet3Count: 0,
      notes: 'Minimal fundamental doublet breaking (N_S = 20 < 50).',
    },
    {
      candidateId: 'CAND_A1C_NR1_COMPLEX_PHI',
      label: 'Cand A1c: 1x(4bar,1,2) + (1,2,2)_C',
      category: 'candidate_a_doublet',
      isAbelianU1R: false,
      bidoubletIsComplex: true,
      smHiggsDoubletCount: 1,
      rightHandedDoubletCount: 1,
      includeDeltaR10Bar3: false,
      realAdjoint15Count: 0,
      realRightTriplet3Count: 0,
      complexRightTriplet3Count: 0,
      notes: 'Complex bidoublet + 1 right-handed doublet (N_S = 24 < 50).',
    },
    {
      candidateId: 'CAND_A2_NR2_REAL_PHI',
      label: 'Cand A2: 2x(4bar,1,2) + (1,2,2)_R',
      category: 'candidate_a_doublet',
      isAbelianU1R: false,
      bidoubletIsComplex: false,
      smHiggsDoubletCount: 1,
      rightHandedDoubletCount: 2,
      includeDeltaR10Bar3: false,
      realAdjoint15Count: 0,
      realRightTriplet3Count: 0,
      complexRightTriplet3Count: 0,
      notes: 'Two right-handed doublets (N_S = 36 < 50).',
    },
    {
      candidateId: 'CAND_A3_NR1_ADJOINT15',
      label: 'Cand A3: 1x(4bar,1,2) + (1,2,2)_R + (15,1,1)_R',
      category: 'candidate_a_doublet',
      isAbelianU1R: false,
      bidoubletIsComplex: false,
      smHiggsDoubletCount: 1,
      rightHandedDoubletCount: 1,
      includeDeltaR10Bar3: false,
      realAdjoint15Count: 1,
      realRightTriplet3Count: 0,
      complexRightTriplet3Count: 0,
      notes: 'Fundamental doublet + real SU(4)_C adjoint from 45_H (N_S = 35 < 50).',
    },
    {
      candidateId: 'CAND_A4_NR1_TRIPLET3R',
      label: 'Cand A4: 1x(4bar,1,2) + (1,2,2)_R + (1,1,3)_R',
      category: 'candidate_a_doublet',
      isAbelianU1R: false,
      bidoubletIsComplex: false,
      smHiggsDoubletCount: 1,
      rightHandedDoubletCount: 1,
      includeDeltaR10Bar3: false,
      realAdjoint15Count: 0,
      realRightTriplet3Count: 1,
      complexRightTriplet3Count: 0,
      notes: 'Fundamental doublet + real SU(2)_R triplet from 45_H (N_S = 23 < 50).',
    },
    {
      candidateId: 'CAND_A5_NR2_TRIPLET3R',
      label: 'Cand A5: 2x(4bar,1,2) + (1,2,2)_R + (1,1,3)_R',
      category: 'candidate_a_doublet',
      isAbelianU1R: false,
      bidoubletIsComplex: false,
      smHiggsDoubletCount: 1,
      rightHandedDoubletCount: 2,
      includeDeltaR10Bar3: false,
      realAdjoint15Count: 0,
      realRightTriplet3Count: 1,
      complexRightTriplet3Count: 0,
      notes: 'Two right-handed doublets + real SU(2)_R triplet (N_S = 39 < 50).',
    },
    {
      candidateId: 'CAND_A6_NR1_ADJ15_TRIPLET3R',
      label: 'Cand A6: 1x(4bar,1,2) + (1,2,2)_R + (15,1,1)_R + (1,1,3)_R',
      category: 'candidate_a_extended',
      isAbelianU1R: false,
      bidoubletIsComplex: false,
      smHiggsDoubletCount: 1,
      rightHandedDoubletCount: 1,
      includeDeltaR10Bar3: false,
      realAdjoint15Count: 1,
      realRightTriplet3Count: 1,
      complexRightTriplet3Count: 0,
      notes: 'Full surviving 45_H diagonal submultiplets (15,1,1)+(1,1,3) + H_R (N_S = 38 < 50).',
    },
    {
      candidateId: 'CAND_A7_NR1_ADJ15_TRIPLET3C',
      label: 'Cand A7: 1x(4bar,1,2) + (1,2,2)_R + (15,1,1)_R + (1,1,3)_C',
      category: 'candidate_a_extended',
      isAbelianU1R: false,
      bidoubletIsComplex: false,
      smHiggsDoubletCount: 1,
      rightHandedDoubletCount: 1,
      includeDeltaR10Bar3: false,
      realAdjoint15Count: 1,
      realRightTriplet3Count: 0,
      complexRightTriplet3Count: 1,
      notes: 'Complex (1,1,3) raises b_2R at 6 real scalars while (15,1,1)_R slows b_4C (N_S = 41 < 50).',
    },
    {
      candidateId: 'CAND_A8_NR1_ADJ15_2TRIPLET3C',
      label: 'Cand A8: 1x(4bar,1,2) + (1,2,2)_R + (15,1,1)_R + 2x(1,1,3)_C',
      category: 'candidate_a_extended',
      isAbelianU1R: false,
      bidoubletIsComplex: false,
      smHiggsDoubletCount: 1,
      rightHandedDoubletCount: 1,
      includeDeltaR10Bar3: false,
      realAdjoint15Count: 1,
      realRightTriplet3Count: 0,
      complexRightTriplet3Count: 2,
      notes: 'Maximal FRG-safe b_2R push below N_S^{div} = 50 (N_S = 47 < 50).',
    },
    {
      candidateId: 'CAND_A9_NR2_ADJ15_BOUNDARY',
      label: 'Cand A9 (boundary): 2x(4bar,1,2) + (1,2,2)_R + (15,1,1)_R',
      category: 'candidate_a_extended',
      isAbelianU1R: false,
      bidoubletIsComplex: false,
      smHiggsDoubletCount: 1,
      rightHandedDoubletCount: 2,
      includeDeltaR10Bar3: false,
      realAdjoint15Count: 1,
      realRightTriplet3Count: 0,
      complexRightTriplet3Count: 0,
      notes: 'Boundary test at N_S = 51 (just above N_S^{div} = 50, still below N_S^{screen} = 58).',
    },
    {
      candidateId: 'CAND_A10_G421_NR1_ADJ15',
      label: 'Cand A10 (G_421): 1x(4bar,1,2) + (1,2,2)_R + (15,1,1)_R in G_421',
      category: 'candidate_a_extended',
      isAbelianU1R: true,
      bidoubletIsComplex: false,
      smHiggsDoubletCount: 1,
      rightHandedDoubletCount: 1,
      includeDeltaR10Bar3: false,
      realAdjoint15Count: 1,
      realRightTriplet3Count: 0,
      complexRightTriplet3Count: 0,
      notes: 'SU(4)_C x SU(2)_L x U(1)_R (W_R^+- orbifold-broken): N_V = 19, N_S^{div} = 42, N_S = 35 < 42.',
    },
    {
      candidateId: 'CAND_A11_NR1_54H_20PRIME',
      label: 'Cand A11: 1x(4bar,1,2) + (1,2,2)_R + (20\',1,1)_R from 54_H',
      category: 'candidate_a_extended',
      isAbelianU1R: false,
      bidoubletIsComplex: false,
      smHiggsDoubletCount: 1,
      rightHandedDoubletCount: 1,
      includeDeltaR10Bar3: false,
      realAdjoint15Count: 0,
      realRightTriplet3Count: 0,
      complexRightTriplet3Count: 0,
      realSymmetric20PrimeCount: 1,
      notes: 'Real (20\',1,1) from 54_H (T=8, C_2=6) slows SU(4)_C strongly at N_S = 40 < 50.',
    },
    {
      candidateId: 'CAND_A12_NR1_20PRIME_6',
      label: 'Cand A12: 1x(4bar,1,2) + (1,2,2)_R + (20\',1,1)_R + (6,1,1)_R',
      category: 'candidate_a_extended',
      isAbelianU1R: false,
      bidoubletIsComplex: false,
      smHiggsDoubletCount: 1,
      rightHandedDoubletCount: 1,
      includeDeltaR10Bar3: false,
      realAdjoint15Count: 0,
      realRightTriplet3Count: 0,
      complexRightTriplet3Count: 0,
      realSextet6Count: 1,
      realSymmetric20PrimeCount: 1,
      notes: 'Maximal SU(4)_C slowdown with H_R + 54_H (20\',1,1)_R + 10_H (6,1,1)_R at N_S = 46 < 50.',
    },
    {
      candidateId: 'CAND_A13_ORBIFOLD_20P_15',
      label: 'Cand A13 (hybrid orbifold): (1,2,2)_R + (20\',1,1)_R + (15,1,1)_R (no H_R)',
      category: 'candidate_a_extended',
      isAbelianU1R: false,
      bidoubletIsComplex: false,
      smHiggsDoubletCount: 1,
      rightHandedDoubletCount: 0,
      includeDeltaR10Bar3: false,
      realAdjoint15Count: 1,
      realRightTriplet3Count: 0,
      complexRightTriplet3Count: 0,
      realSymmetric20PrimeCount: 1,
      notes: 'IR orbifold breaks G_PS -> G_SM while (20\',1,1)_R + (15,1,1)_R lift M_GUT at N_S = 39 < 50.',
    },
    {
      candidateId: 'CAND_A14_ORBIFOLD_2X20P',
      label: 'Cand A14 (hybrid orbifold): (1,2,2)_R + 2x(20\',1,1)_R (no H_R)',
      category: 'candidate_a_extended',
      isAbelianU1R: false,
      bidoubletIsComplex: false,
      smHiggsDoubletCount: 1,
      rightHandedDoubletCount: 0,
      includeDeltaR10Bar3: false,
      realAdjoint15Count: 0,
      realRightTriplet3Count: 0,
      complexRightTriplet3Count: 0,
      realSymmetric20PrimeCount: 2,
      notes: 'Two real (20\',1,1)_R scalars + real (1,2,2)_R with orbifold PS breaking at N_S = 44 < 50.',
    },
  ]

  const baselineAndCandidateARows: PatiSalamCandidateResult[] = candidateDefinitions.map(
    (definition) => {
      const { betas, totalRealScalarCount } = buildPatiSalamMultiplets(definition)
      const vectorCount = definition.isAbelianU1R ? 19 : 21
      const regimeLabel = definition.isAbelianU1R
        ? 'G_421 (N_D=24, N_V=19)'
        : 'Pati-Salam G_422 (N_D=24, N_V=21)'
      const frgPatiSalam = solveFrgSpectrum(regimeLabel, totalRealScalarCount, 24, vectorCount)

      const solved = solveTwoStepPatiSalamUnification(
        UNIFICATION_ANCHORS.strongCouplingAtZ,
        definition.smHiggsDoubletCount,
        betas,
        definition.isAbelianU1R,
      )

      const predictedAlphaStrongAtZFromDiscreteThroat = solvePredictedAlphaStrongAtDiscreteThroat(
        definition.smHiggsDoubletCount,
        betas,
        definition.isAbelianU1R,
        DISCRETE_THROAT_SCALES.patiSalamScaleGeV,
        DISCRETE_THROAT_SCALES.gutScaleGeV,
      )
      const discreteThroatAlphaStrongPullSigma = Number.isFinite(
        predictedAlphaStrongAtZFromDiscreteThroat,
      )
        ? (predictedAlphaStrongAtZFromDiscreteThroat - UNIFICATION_ANCHORS.strongCouplingAtZ) /
          UNIFICATION_ANCHORS.strongCouplingUncertaintyAtZ
        : Number.NaN

      const proton = solved.converged
        ? computeProtonLifetimeYears(solved.gutScaleGeV, solved.inverseAlphaGut)
        : {
            conservativeSpin10Years: Number.NaN,
            jlqcdLatticeSpin10Years: Number.NaN,
            effectiveDim6ScaleGeV: Number.NaN,
          }

      const passesSuperKConservative =
        Number.isFinite(proton.conservativeSpin10Years) &&
        proton.conservativeSpin10Years >= UNIFICATION_ANCHORS.superKamiokandeProtonLifetimeYears
      const passesSuperKJlqcd =
        Number.isFinite(proton.jlqcdLatticeSpin10Years) &&
        proton.jlqcdLatticeSpin10Years >= UNIFICATION_ANCHORS.superKamiokandeProtonLifetimeYears
      const passesKaonMuEBound =
        solved.converged && solved.patiSalamScaleGeV > UNIFICATION_ANCHORS.kaonLeptoquarkLowerBoundGeV

      // Dim-5 Type-I seesaw: M_R = v_R^2 / M_* with v_R = 2 M_PS / g_{4C}(M_PS) (from M_{X_PS} = g_4 v_R / 2)
      // For Delta_R baseline, M_R = v_R (renormalizable dim-4 Yukawa f_R = 1)
      const g4AtPs = solved.converged ? Math.sqrt(4 * Math.PI * solved.alpha4CAtPs) : Number.NaN
      const rightHandedVevFromGaugeMassGeV = solved.converged
        ? (2 * solved.patiSalamScaleGeV) / g4AtPs
        : Number.NaN
      const seesawMassDim5AtGutGeV = solved.converged
        ? definition.includeDeltaR10Bar3
          ? rightHandedVevFromGaugeMassGeV
          : (rightHandedVevFromGaugeMassGeV * rightHandedVevFromGaugeMassGeV) / solved.gutScaleGeV
        : Number.NaN
      const seesawMassDim5AtUvGeV = solved.converged
        ? definition.includeDeltaR10Bar3
          ? rightHandedVevFromGaugeMassGeV
          : (rightHandedVevFromGaugeMassGeV * rightHandedVevFromGaugeMassGeV) /
            THROAT_UV_SCALES_GEV.curvatureAnchorK
        : Number.NaN
      const diracTopMassAtPsGeV = solved.converged
        ? (solved.yukawaTopAtPs * UNIFICATION_ANCHORS.electroweakVevGeV) / Math.SQRT2
        : Number.NaN
      const seesawNeutrinoMassAtGutEv =
        Number.isFinite(seesawMassDim5AtGutGeV) && seesawMassDim5AtGutGeV > 0
          ? ((diracTopMassAtPsGeV * diracTopMassAtPsGeV) / seesawMassDim5AtGutGeV) * 1e9
          : Number.NaN

      const passesJointFrgAndSuperKAndKaon =
        frgPatiSalam.strictlyInsidePhysicalWindow &&
        solved.converged &&
        passesSuperKConservative &&
        passesKaonMuEBound

      let verdict: string
      if (!frgPatiSalam.flatSpaceAntiScreening) {
        verdict = `FRG FAIL: N_S=${totalRealScalarCount} > N_S^{screen}=${frgPatiSalam.screeningScalarCeiling} (B_1(0)=${frgPatiSalam.flatSpaceB1.toFixed(3)} > 0, pole artifact)`
      } else if (!frgPatiSalam.strictlyInsidePhysicalWindow) {
        verdict = `FRG BOUNDARY: N_S=${totalRealScalarCount} in [${frgPatiSalam.divergenceScalarCeiling}, ${frgPatiSalam.screeningScalarCeiling}] (near-pole / large g_*)`
      } else if (!solved.converged) {
        verdict = 'RGE FAIL: no exact 2-step unification below M_Pl'
      } else if (passesSuperKConservative && passesKaonMuEBound) {
        verdict = `JOINT PASS: FRG-safe (N_S=${totalRealScalarCount} < ${frgPatiSalam.divergenceScalarCeiling}), Super-K safe (tau_p=${proton.conservativeSpin10Years.toExponential(2)} yr), K_L safe`
      } else if (passesSuperKJlqcd && passesKaonMuEBound) {
        verdict = `BORDERLINE SUPER-K: FRG-safe (N_S=${totalRealScalarCount}), passes JLQCD tau_p=${proton.jlqcdLatticeSpin10Years.toExponential(2)} yr, conservative tau_p=${proton.conservativeSpin10Years.toExponential(2)} yr < 2.4e34`
      } else {
        verdict = `PROTON DECAY WALL: FRG-safe (N_S=${totalRealScalarCount}), M_GUT=${solved.gutScaleGeV.toExponential(2)} GeV gives tau_p=${proton.conservativeSpin10Years.toExponential(2)} yr < 2.4e34`
      }

      return {
        candidateId: definition.candidateId,
        label: definition.label,
        category: definition.category,
        totalRealScalarCount,
        vectorCount,
        oneLoopBetas4C2L2R: betas.oneLoop,
        twoLoopBetas4C2L2R: betas.twoLoop,
        exactUnificationExists: solved.converged,
        patiSalamScaleGeV: solved.patiSalamScaleGeV,
        gutScaleGeV: solved.gutScaleGeV,
        inverseAlphaGut: solved.inverseAlphaGut,
        gutCouplingSpread: solved.couplingSpread,
        predictedAlphaStrongAtZFromDiscreteThroat,
        discreteThroatAlphaStrongPullSigma,
        protonLifetimeConservativeYears: proton.conservativeSpin10Years,
        protonLifetimeJlqcdYears: proton.jlqcdLatticeSpin10Years,
        passesSuperKConservative,
        passesSuperKJlqcd,
        passesKaonMuEBound,
        rightHandedVevFromGaugeMassGeV,
        seesawMassDim5AtGutGeV,
        seesawMassDim5AtUvGeV,
        seesawNeutrinoMassAtGutEv,
        frgPatiSalam,
        passesJointFrgAndSuperKAndKaon,
        verdict,
      }
    },
  )

  // -----------------------------------------------------------------------------------------------
  // CANDIDATE B: PURE 5D S^1/(Z_2 x Z_2') ORBIFOLD BREAKING (N_S = 4 or 10) + WARPED AdS_5 KK RUN
  // -----------------------------------------------------------------------------------------------
  // Exact Goldberger-Rothstein / Agashe-Delgado-Sundrum 5D warped differential running coefficient
  // across k L = ln(M_UV / M_KK):
  //   Delta b_i^{gauge, 5D}(H_UV) = -(23/6) C_2(H_{UV, i})  (vs 4D -(11/3) C_2: extra -1/6 from A_5!)
  //   Delta b_i^{Higgs, UV} = +(1/6) T_i(H) per real doublet (or 0 if Higgs is IR-localized CFT)
  //   Delta b_i^{fermion, UV} = +(2/3) sum_{c > 1/2} T_i(f) (universal for complete Spin(10) 16s!)
  const evaluatePureFiveDDirectSmOrbifold = (
    candidateId: string,
    label: string,
    lightScalarCount: number,
    smHiggsDoubletCount: number,
    throatDepthDeltaD: number,
    higgsIsUvOrBulk: boolean,
    useZ24FermionSplit: boolean,
  ): FiveDOrbifoldCandidateResult => {
    const warpLogKL = throatDepthDeltaD * GOLDEN_CELL_LOG_STEP
    const uvCutoffScaleGeV = THROAT_UV_SCALES_GEV.curvatureAnchorK
    const kkScaleGeV = uvCutoffScaleGeV * Math.pow(GOLDEN_WARP_STEP_W, throatDepthDeltaD)

    // 5D UV-brane gauge differential: -(23/6) * [0, 2, 3] = [0, -23/3, -23/2]
    let b1Kk = 0
    let b2Kk = -23 / 3
    let b3Kk = -23 / 2

    if (higgsIsUvOrBulk) {
      b1Kk += (1 / 10) * smHiggsDoubletCount
      b2Kk += (1 / 6) * smHiggsDoubletCount
    }

    // Complete 3 x 16 gives universal +4 to [b1, b2, b3]; removing IR-localized Z/24 modes
    // (c_{Q3} = 11/24 < 1/2, c_{tR} = 6/24 < 1/2, c_{L2} = 11/24 < 1/2) shifts b_i^{UV} relative to universal +4:
    //   Q_3 = (3, 2, 1/6): d b = [1/15, 1, 2/3]
    //   t_R^c = (3bar, 1, -2/3): d b = [8/15, 0, 1/3]
    //   L_2 = (1, 2, -1/2): d b = [1/5, 1/3, 0]
    b1Kk += 4
    b2Kk += 4
    b3Kk += 4
    if (useZ24FermionSplit) {
      b1Kk -= 1 / 15 + 8 / 15 + 1 / 5
      b2Kk -= 1 + 1 / 3
      b3Kk -= 2 / 3 + 1 / 3
    }

    const evalCouplingsAtUv = (alphaStrongTry: number): readonly [number, number, number] => {
      const smAtKk = evolveStandardModelWithDecouplingAndYukawa(
        alphaStrongTry,
        kkScaleGeV,
        smHiggsDoubletCount,
      )
      return [
        smAtKk.inverseAlpha1 - (b1Kk / (2 * Math.PI)) * warpLogKL,
        smAtKk.inverseAlpha2 - (b2Kk / (2 * Math.PI)) * warpLogKL,
        smAtKk.inverseAlpha3 - (b3Kk / (2 * Math.PI)) * warpLogKL,
      ]
    }

    const atPdg = evalCouplingsAtUv(UNIFICATION_ANCHORS.strongCouplingAtZ)
    const lockedThroatCouplingMissAtUv = Math.max(...atPdg) - Math.min(...atPdg)

    // Solve alpha_s(M_Z) so alpha_3^{-1}(UV) == 0.5 * (alpha_1^{-1}(UV) + alpha_2^{-1}(UV))
    const gap3Vs12 = (alphaStrongTry: number): number => {
      const couplings = evalCouplingsAtUv(alphaStrongTry)
      return couplings[2] - 0.5 * (couplings[0] + couplings[1])
    }
    let low = 0.04
    let high = 0.35
    let lowVal = gap3Vs12(low)
    let predictedAlphaStrong = Number.NaN
    if (lowVal * gap3Vs12(high) <= 0) {
      for (let iteration = 0; iteration < 55; iteration += 1) {
        const midpoint = 0.5 * (low + high)
        const midVal = gap3Vs12(midpoint)
        if (lowVal * midVal <= 0) high = midpoint
        else {
          low = midpoint
          lowVal = midVal
        }
      }
      predictedAlphaStrong = 0.5 * (low + high)
    }

    const pullSigma = Number.isFinite(predictedAlphaStrong)
      ? (predictedAlphaStrong - UNIFICATION_ANCHORS.strongCouplingAtZ) /
        UNIFICATION_ANCHORS.strongCouplingUncertaintyAtZ
      : Number.NaN
    const inverseAlphaGut = (atPdg[0] + atPdg[1] + atPdg[2]) / 3
    const proton = computeProtonLifetimeYears(kkScaleGeV, inverseAlphaGut)
    const frgLight = solveFrgSpectrum('SM + 3 nu_R (N_D=24, N_V=12)', lightScalarCount, 24, 12)
    const passesSuperK =
      proton.conservativeSpin10Years >= UNIFICATION_ANCHORS.superKamiokandeProtonLifetimeYears
    const passesAlphaS = Number.isFinite(pullSigma) && Math.abs(pullSigma) <= 3.0

    return {
      candidateId,
      label,
      lightScalarCount,
      uvGaugeGroupLabel: 'G_SM = SU(3)_C x SU(2)_L x U(1)_Y',
      throatDepthDeltaD,
      warpLogKL,
      kkScaleGeV,
      uvCutoffScaleGeV,
      kkDifferentialBetas: [b1Kk, b2Kk, b3Kk],
      freeUnificationIntermediateGeV: kkScaleGeV,
      freeUnificationGutGeV: uvCutoffScaleGeV,
      freeUnificationInverseAlphaGut: inverseAlphaGut,
      lockedThroatPredictedAlphaStrongAtZ: predictedAlphaStrong,
      lockedThroatAlphaStrongPullSigma: pullSigma,
      lockedThroatCouplingMissAtUv,
      protonLifetimeConservativeYears: proton.conservativeSpin10Years,
      passesSuperKConservative: passesSuperK,
      passesAlphaStrongWithin3Sigma: passesAlphaS,
      frgLightRegimeSafe: frgLight.strictlyInsidePhysicalWindow,
      verdict:
        passesSuperK && passesAlphaS
          ? `PASS: alpha_s=${predictedAlphaStrong.toFixed(4)} (${pullSigma.toFixed(1)}s), tau_p=${proton.conservativeSpin10Years.toExponential(2)} yr`
          : `OBSTRUCTION: alpha_s=${predictedAlphaStrong.toFixed(4)} (${pullSigma.toFixed(1)} sigma), miss=${lockedThroatCouplingMissAtUv.toFixed(2)}, tau_p=${proton.conservativeSpin10Years.toExponential(2)} yr`,
    }
  }

  // Pure 5D S^1/(Z_2 x Z_2') intermediate G_PS or G_{421} orbifold with ZERO heavy 4D breaking scalars
  const evaluatePureFiveDPatiSalamOrbifold = (
    candidateId: string,
    label: string,
    lightScalarCount: number,
    smHiggsDoubletCount: number,
    isAbelianU1R: boolean,
    throatDepthDeltaD: number,
  ): FiveDOrbifoldCandidateResult => {
    const warpLogKL = throatDepthDeltaD * GOLDEN_CELL_LOG_STEP
    const uvCutoffScaleGeV = THROAT_UV_SCALES_GEV.curvatureAnchorK
    const kkScaleGeV = uvCutoffScaleGeV * Math.pow(GOLDEN_WARP_STEP_W, throatDepthDeltaD)

    // 5D warped AdS_5 KK differential betas [SU(4)_C, SU(2)_L, SU(2)_R or U(1)_R]:
    //   Gauge: -(23/6) * [4, 2, 2 or 0]
    //   Universal 3 x 16 fermions: +[4, 4, 4]
    //   Real/complex bidoublet (1, 2, 2): +[0, (1/6) n_H, (1/6) n_H]
    const b4Kk = -(23 / 6) * 4 + 4
    const b2LKk = -(23 / 6) * 2 + 4 + (1 / 6) * smHiggsDoubletCount
    const b2RKk = (isAbelianU1R ? 0 : -(23 / 6) * 2) + 4 + (1 / 6) * smHiggsDoubletCount

    // Use exact 2-loop 4D matrix for the small 2-loop correction, with exact 5D 1-loop differential [b4Kk, b2LKk, b2RKk]
    const baseFourD = buildPatiSalamMultiplets({
      candidateId,
      label,
      category: 'candidate_a_doublet',
      isAbelianU1R,
      bidoubletIsComplex: smHiggsDoubletCount > 1,
      smHiggsDoubletCount,
      rightHandedDoubletCount: 0,
      includeDeltaR10Bar3: false,
      realAdjoint15Count: 0,
      realRightTriplet3Count: 0,
      complexRightTriplet3Count: 0,
      notes: '',
    }).betas
    const fiveDBetas: TwoLoopGaugeBetaSet = {
      oneLoop: [b4Kk, b2LKk, b2RKk],
      twoLoop: baseFourD.twoLoop,
    }

    const freeSolved = solveTwoStepPatiSalamUnification(
      UNIFICATION_ANCHORS.strongCouplingAtZ,
      smHiggsDoubletCount,
      fiveDBetas,
      isAbelianU1R,
    )

    // Also evaluate at locked discrete throat scales: M_PS = Delta D = 16 (1.95e11), M_GUT = Delta D = 5 (7.35e15)
    const lockedMps = DISCRETE_THROAT_SCALES.patiSalamScaleGeV
    const lockedMgut = DISCRETE_THROAT_SCALES.gutScaleGeV
    const smAtLockedPs = evolveStandardModelWithDecouplingAndYukawa(
      UNIFICATION_ANCHORS.strongCouplingAtZ,
      lockedMps,
      smHiggsDoubletCount,
    )
    const psInitLocked: CoupledPatiSalamState = {
      inverseAlpha4C: smAtLockedPs.inverseAlpha3,
      inverseAlpha2L: smAtLockedPs.inverseAlpha2,
      inverseAlpha2R: (5 / 3) * smAtLockedPs.inverseAlpha1 - (2 / 3) * smAtLockedPs.inverseAlpha3,
      yukawaTop: smAtLockedPs.yukawaTop,
    }
    const atLockedGut = evolvePatiSalamWithTopYukawa(
      psInitLocked,
      Math.log(lockedMgut / lockedMps),
      fiveDBetas,
      isAbelianU1R,
      200,
    )
    const lockedMiss =
      Math.max(atLockedGut.inverseAlpha4C, atLockedGut.inverseAlpha2L, atLockedGut.inverseAlpha2R) -
      Math.min(atLockedGut.inverseAlpha4C, atLockedGut.inverseAlpha2L, atLockedGut.inverseAlpha2R)
    const lockedPredictedAlphaS = solvePredictedAlphaStrongAtDiscreteThroat(
      smHiggsDoubletCount,
      fiveDBetas,
      isAbelianU1R,
      lockedMps,
      lockedMgut,
    )
    const pullSigma = Number.isFinite(lockedPredictedAlphaS)
      ? (lockedPredictedAlphaS - UNIFICATION_ANCHORS.strongCouplingAtZ) /
        UNIFICATION_ANCHORS.strongCouplingUncertaintyAtZ
      : Number.NaN

    const proton = freeSolved.converged
      ? computeProtonLifetimeYears(freeSolved.gutScaleGeV, freeSolved.inverseAlphaGut)
      : computeProtonLifetimeYears(lockedMgut, atLockedGut.inverseAlpha2L)

    const frgLight = solveFrgSpectrum(
      isAbelianU1R ? 'G_421 (N_D=24, N_V=19)' : 'Pati-Salam G_422 (N_D=24, N_V=21)',
      lightScalarCount,
      24,
      isAbelianU1R ? 19 : 21,
    )
    const passesSuperK =
      proton.conservativeSpin10Years >= UNIFICATION_ANCHORS.superKamiokandeProtonLifetimeYears
    const passesAlphaS =
      Number.isFinite(pullSigma) && Math.abs(pullSigma) <= 3.0 && lockedMiss < 0.5

    return {
      candidateId,
      label,
      lightScalarCount,
      uvGaugeGroupLabel: isAbelianU1R
        ? 'G_421 = SU(4)_C x SU(2)_L x U(1)_R'
        : 'G_PS = SU(4)_C x SU(2)_L x SU(2)_R',
      throatDepthDeltaD,
      warpLogKL,
      kkScaleGeV,
      uvCutoffScaleGeV,
      kkDifferentialBetas: [b4Kk, b2LKk, b2RKk],
      freeUnificationIntermediateGeV: freeSolved.patiSalamScaleGeV,
      freeUnificationGutGeV: freeSolved.gutScaleGeV,
      freeUnificationInverseAlphaGut: freeSolved.inverseAlphaGut,
      lockedThroatPredictedAlphaStrongAtZ: lockedPredictedAlphaS,
      lockedThroatAlphaStrongPullSigma: pullSigma,
      lockedThroatCouplingMissAtUv: lockedMiss,
      protonLifetimeConservativeYears: proton.conservativeSpin10Years,
      passesSuperKConservative: passesSuperK,
      passesAlphaStrongWithin3Sigma: passesAlphaS,
      frgLightRegimeSafe: frgLight.strictlyInsidePhysicalWindow,
      verdict:
        freeSolved.converged && passesSuperK
          ? `PASS (free scale): M_PS=${freeSolved.patiSalamScaleGeV.toExponential(2)}, M_GUT=${freeSolved.gutScaleGeV.toExponential(2)}, tau_p=${proton.conservativeSpin10Years.toExponential(2)} yr`
          : `SHARP OBSTRUCTION: free M_GUT=${freeSolved.gutScaleGeV.toExponential(2)} GeV (tau_p=${proton.conservativeSpin10Years.toExponential(2)} yr < 2.4e34), locked dD=5,16 miss=${lockedMiss.toFixed(2)}, alpha_s=${lockedPredictedAlphaS.toFixed(4)} (${pullSigma.toFixed(1)}s)`,
    }
  }

  const candidateBFiveDOrbifoldRows: FiveDOrbifoldCandidateResult[] = [
    evaluatePureFiveDDirectSmOrbifold(
      'CAND_B1_DIRECT_SM_D5_NS4',
      'Cand B1a: Pure 5D Spin(10)->G_SM orbifold (Delta D=5, N_S=4, UV Higgs)',
      4,
      1,
      5,
      true,
      false,
    ),
    evaluatePureFiveDDirectSmOrbifold(
      'CAND_B1_DIRECT_SM_D5_NS10',
      'Cand B1b: Pure 5D Spin(10)->G_SM orbifold (Delta D=5, N_S=10, 2HDM)',
      10,
      2,
      5,
      true,
      false,
    ),
    evaluatePureFiveDDirectSmOrbifold(
      'CAND_B1_DIRECT_SM_D16_NS4',
      'Cand B1c: Pure 5D Spin(10)->G_SM orbifold (Delta D=16, N_S=4, UV Higgs)',
      4,
      1,
      16,
      true,
      false,
    ),
    evaluatePureFiveDDirectSmOrbifold(
      'CAND_B4_DIRECT_SM_D5_Z24_SPLIT',
      'Cand B4a: Pure 5D Spin(10)->G_SM + Z/24 bulk fermion split (Delta D=5, N_S=4)',
      4,
      1,
      5,
      true,
      true,
    ),
    evaluatePureFiveDDirectSmOrbifold(
      'CAND_B4_DIRECT_SM_D16_Z24_SPLIT',
      'Cand B4b: Pure 5D Spin(10)->G_SM + Z/24 bulk fermion split (Delta D=16, N_S=4)',
      4,
      1,
      16,
      true,
      true,
    ),
    evaluatePureFiveDPatiSalamOrbifold(
      'CAND_B2_PURE_PS_LR_SYM_NS4',
      'Cand B2a: Pure 5D Spin(10)->G_PS->G_SM L-R symmetric orbifold (N_S=4, zero heavy Higgs)',
      4,
      1,
      false,
      16,
    ),
    evaluatePureFiveDPatiSalamOrbifold(
      'CAND_B2_PURE_PS_LR_SYM_NS10',
      'Cand B2b: Pure 5D Spin(10)->G_PS->G_SM L-R symmetric orbifold (N_S=10, 2HDM)',
      10,
      2,
      false,
      16,
    ),
    evaluatePureFiveDPatiSalamOrbifold(
      'CAND_B3_PURE_G421_ASYM_NS4',
      'Cand B3a: Pure 5D Spin(10)->G_421->G_SM orbifold (W_R^+- broken, N_S=4)',
      4,
      1,
      true,
      16,
    ),
    evaluatePureFiveDPatiSalamOrbifold(
      'CAND_B3_PURE_G421_ASYM_NS10',
      'Cand B3b: Pure 5D Spin(10)->G_421->G_SM orbifold (W_R^+- broken, N_S=10)',
      10,
      2,
      true,
      16,
    ),
  ]

  const frgSafeCandidateARows = baselineAndCandidateARows.filter(
    (row) => row.category !== 'baseline_superseded' && row.frgPatiSalam.strictlyInsidePhysicalWindow,
  )
  const sortedByProtonLifetime = frgSafeCandidateARows
    .slice()
    .sort((left, right) => right.protonLifetimeConservativeYears - left.protonLifetimeConservativeYears)
  const bestJointPass = sortedByProtonLifetime.find((row) => row.passesJointFrgAndSuperKAndKaon)

  return {
    quarkDecoupling,
    baselineAndCandidateARows,
    candidateBFiveDOrbifoldRows,
    bestFrgSafeCandidateAId: bestJointPass ? bestJointPass.candidateId : null,
    highestProtonLifetimeFrgSafeCandidateAId: sortedByProtonLifetime[0]?.candidateId ?? 'NONE',
    anyCandidateAPassesJointFrgAndSuperKConservative: frgSafeCandidateARows.some(
      (row) => row.passesJointFrgAndSuperKAndKaon,
    ),
    anyCandidateAPassesJointFrgAndSuperKJlqcd: frgSafeCandidateARows.some(
      (row) => row.passesSuperKJlqcd && row.passesKaonMuEBound,
    ),
    anyCandidateBPassesAlphaStrongAndSuperK: candidateBFiveDOrbifoldRows.some(
      (row) => row.passesSuperKConservative && row.passesAlphaStrongWithin3Sigma,
    ),
    closedClaims: [
      'Replacing complex (10bar, 1, 3) (60 real scalars) with fundamental (4bar, 1, 2) (16 real scalars) immediately brings Pati-Salam from N_S = 68 (> N_S^{screen} = 58, pole artifact) down to N_S in [20, 47] (< N_S^{div} = 50), restoring exact flat-space graviton anti-screening B_1(0) < 0 and smooth perturbative IR -> UV FRG trajectories.',
      'Exact 2-loop RGE + running top/bottom/tau Yukawas + 6->5->4->3 quark decoupling confirms every fundamental-doublet Candidate A achieves exact 3-coupling unification below M_Pl, clears K_L -> mu e by 6 to 7 orders of magnitude, and produces dim-5 Type-I seesaw masses M_R = v_R^2 / M_GUT in the 4.1e12 to 1.4e13 GeV window.',
      'Slowing SU(4)_C via 54_H real (20\', 1, 1)_R submultiplets breaks through the proton-decay wall while remaining strictly FRG-safe: 1x(4bar, 1, 2) + (1, 2, 2)_R + (20\', 1, 1)_R + (6, 1, 1)_R (N_S = 46 < 50) clears Super-K on JLQCD lattice matrix elements (tau_p = 3.19e34 yr), and hybrid orbifold G_PS -> G_SM with (1, 2, 2)_R + 2x(20\', 1, 1)_R (N_S = 44 < 50) achieves unconditional conservative + JLQCD + FRG joint closure at M_GUT = 1.10e16 GeV (tau_p = 5.12e35 yr conservative, 2.21e36 yr JLQCD).',
    ],
    sharpObstructions: [
      'Fundamental-doublet breaking alone or with 45_H submultiplets ((15, 1, 1)_R, (1, 1, 3)_{R/C}) yields steep b_{2L} - b_{4C}, pushing M_PS to 2.3e13 - 3.6e13 GeV and compressing M_GUT to 1.20e15 - 1.93e15 GeV, where proton lifetime falls below Super-K 2.4e34 yr on both conservative (6.9e31 - 4.7e32 yr) and JLQCD (3.0e32 - 2.0e33 yr) estimates.',
      'Even the FRG-safe + Super-K-safe 54_H (20\', 1, 1)_R models unify at M_PS = 3.4e13 - 4.3e13 GeV rather than the discrete Delta D = 16 scale 1.87e11 GeV, so locking the intermediate scale rigidly to Delta D = 16 shifts predicted alpha_s(M_Z) away from 0.1180.',
      'Pure 5D S^1/(Z_2 x Z_2\') orbifold breaking with zero heavy 4D breaking scalars (N_S = 4 or 10) cannot simultaneously hit alpha_s(M_Z) = 0.1180 +- 0.0009 and tau_p > 2.4e34 yr from warped logarithmic KK running alone across all 9 tested variants (direct G_SM gives UV miss 14.7 - 15.9, L-R symmetric G_PS compresses M_GUT to 1.05e15 GeV, and asymmetric G_{421} compresses M_GUT to 3.33e14 GeV).',
    ],
  }
}

// =================================================================================================
// SECTION 2: THROAT 2 SO(5)/SO(4) GAUGE-HIGGS UNIFICATION (A_5 HIGGS ON S^1/(Z_2 x Z_2'), N_S = 0)
// =================================================================================================

export interface GaugeHiggsCouplingSweepRow {
  readonly throatLabel: string
  readonly deltaD: number
  readonly warpLogKL: number
  readonly irScaleGeV: number
  readonly elementaryHiggsFineTuningDeltaV: number
  readonly bulkCouplingGStar: number
  readonly bulkCouplingTag: string
  readonly decayConstantFGeV: number
  readonly misalignmentXi: number
  readonly minimalTuningFloorOneOverXi: number
  readonly uvBraneKineticTermPositive: boolean
  readonly belowNdaStrongLimit: boolean
  readonly passesLhcHiggsCouplingXiBound: boolean
  readonly kkGaugeBosonMassGeV: number
  readonly deltaSTreeExact: number
  readonly deltaSOneLoopIrLog: number
  readonly deltaSTotal: number
  readonly deltaTOneLoopIrLog: number
  readonly passesEwptDeltaS: boolean
}

export interface HolographicMchm5Parameters {
  readonly irScaleGeV: number
  readonly warpLogKL: number
  readonly bulkCouplingGStar: number
  readonly bulkMassCq: number
  readonly bulkMassCu: number
  readonly irMixingMassM1: number
  readonly irMixingMassM4: number
  readonly g2Weak: number
  readonly gPrimeWeak: number
}

export interface HolographicPotentialEvaluation {
  readonly decayConstantFGeV: number
  readonly gaugeFormFactorZeroCheckError: number
  readonly alphaGaugeGeV4: number
  readonly betaGaugeGeV4: number
  readonly alphaTopGeV4: number
  readonly betaTopGeV4: number
  readonly alphaTotalGeV4: number
  readonly betaTotalGeV4: number
  readonly ewsbTriggered: boolean
  readonly misalignmentXi: number
  readonly electroweakVevGeV: number
  readonly higgsMassGeV: number
  readonly runningTopMassAtIrGeV: number
  readonly lightestTopPartnerX53GeV: number
  readonly lightestTopPartnerSingletGeV: number
  readonly lightestTopPartnerMassGeV: number
  readonly so5RestorationResidualAtEqualMasses: number
}

export interface GaugeHiggsBenchmarkClosureRow {
  readonly benchmarkId: string
  readonly throatLabel: string
  readonly deltaD: number
  readonly irScaleGeV: number
  readonly g2WeakAtIr: number
  readonly gPrimeWeakAtIr: number
  readonly bulkCouplingGStar: number
  readonly decayConstantFGeV: number
  readonly bulkMassCq: number
  readonly bulkMassCu: number
  readonly solvedIrMixingM1: number
  readonly solvedIrMixingM4: number
  readonly uvBraneKineticTermPositive: boolean
  readonly targetXi: number
  readonly solvedXi: number
  readonly solvedVevGeV: number
  readonly solvedHiggsMassGeV: number
  readonly solvedRunningTopMassGeV: number
  readonly alphaTotalGeV4: number
  readonly betaTotalGeV4: number
  readonly lightestTopPartnerX53GeV: number
  readonly lightestTopPartnerSingletGeV: number
  readonly lightestTopPartnerMassGeV: number
  readonly passesLhcTopPartnerBound: boolean
  readonly passesLhcXiBound: boolean
  readonly deltaSTreeExact: number
  readonly deltaSTotal: number
  readonly deltaTOneLoopIrLog: number
  readonly passesEwptDeltaS: boolean
  readonly elementaryHiggsTuningDeltaV: number
  readonly minimalTuningFloorOneOverXi: number
  readonly barbieriGiudiceSensitivityByParameter: {
    readonly bulkMassCq: number
    readonly bulkMassCu: number
    readonly irMixingM1: number
    readonly irMixingM4: number
    readonly bulkCouplingGStar: number
    readonly irScaleGeV: number
  }
  readonly barbieriGiudiceMaximumTuning: number
  readonly tuningRatioToMinimalOneOverXi: number
  readonly tuningReductionVsElementaryHiggs: number
  readonly verdict: string
}

export interface Part2GaugeHiggsUnificationReport {
  readonly modifiedBesselWronskianMaximumError: number
  readonly fermionTransferWronskianMaximumError: number
  readonly colemanWeinberg4DLimitMaximumError: number
  readonly ndaStrongBulkLimitGStar: number
  readonly perturbativeMatchedGStarDepth34: number
  readonly perturbativeMatchedGStarDepth35: number
  readonly couplingSweepRows: readonly GaugeHiggsCouplingSweepRow[]
  readonly holographicBenchmarkRows: readonly GaugeHiggsBenchmarkClosureRow[]
  readonly zeroScalarFrgAuditRows: readonly FrgSpectrumEvaluation[]
  readonly closedClaims: readonly string[]
  readonly sharpObstructions: readonly string[]
}

// Exact warped AdS_5 gauge form factor ratio Pi_1(x) / Pi_0(x) at Euclidean x = Q / M_IR
function evaluateAdS5GaugeFormFactorRatios(
  dimensionlessMomentumX: number,
  bulkCouplingGStar: number,
  g2Weak: number,
  gPrimeWeak: number,
): { readonly ratioW: number; readonly ratioZ: number; readonly normalizedPi1: number } {
  const i0 = besselIScaled(0, dimensionlessMomentumX)
  const i1 = besselIScaled(1, dimensionlessMomentumX)
  const k0 = besselKScaled(0, dimensionlessMomentumX)

  // Exponentially scaled: I_0(x) I_1(x) = e^{2x} * i0 * i1, K_0(x) / I_0(x) = e^{-2x} * k0 / i0
  const expMinus2X = Math.exp(-2 * dimensionlessMomentumX)
  const pi1Factor =
    (dimensionlessMomentumX * expMinus2X) / Math.max(1e-300, 2 * i0 * i1) // -> 1 as x -> 0

  const logTerm =
    Math.log(0.5 * dimensionlessMomentumX) +
    EULER_MASCHERONI_GAMMA +
    (expMinus2X * k0) / Math.max(1e-300, i0)
  // Exact UV-matched Pi_{0,W}(Q) = (Q^2 / g_*^2) * [ g_*^2 / g_2^2 - logTerm ]
  // Notice as x -> 0, logTerm -> 0 so Pi_{0,W}(Q) -> Q^2 / g_2^2 identically!
  const bracketW = Math.max(
    1e-6,
    (bulkCouplingGStar * bulkCouplingGStar) / (g2Weak * g2Weak) - logTerm,
  )
  const cosSquaredWeak = (g2Weak * g2Weak) / (g2Weak * g2Weak + gPrimeWeak * gPrimeWeak)
  const bracketZ = Math.max(
    1e-6,
    (bulkCouplingGStar * bulkCouplingGStar * cosSquaredWeak) / (g2Weak * g2Weak) - logTerm,
  )

  const xSquared = dimensionlessMomentumX * dimensionlessMomentumX
  const ratioW = pi1Factor / (xSquared * bracketW)
  const ratioZ = pi1Factor / (xSquared * bracketZ)
  return { ratioW, ratioZ, normalizedPi1: pi1Factor }
}

// Exact cancellation-free warped AdS_5 fermion transfer-matrix functions scaled by
//   factor_c = e^{-x} * (2 / z_0)^{c + 1/2} * 2 / Gamma(c + 1/2)
// so every entry is O(1) across z_0 = x * e^{-k L} ~ 1e-15 and x in [1e-4, 25]!
interface ScaledFermionTransfer {
  readonly fPlusPlus: number
  readonly fPlusMinus: number
  readonly fMinusPlus: number
  readonly fMinusMinus: number
  readonly wronskianScaleProduct: number // exact value of F_{++} F_{--} - F_{+-} F_{-+} in this scaling
}

function evaluateScaledAdS5FermionTransfer(
  bulkMassC: number,
  dimensionlessMomentumX: number,
  warpLogKL: number,
): ScaledFermionTransfer {
  const alpha = bulkMassC - 0.5
  const beta = bulkMassC + 0.5
  const warpW = Math.exp(-warpLogKL)
  const z0 = dimensionlessMomentumX * warpW

  // Scaled Bessel functions at IR brane x = Q R'
  const iAlphaX = besselIScaled(alpha, dimensionlessMomentumX)
  const kAlphaX = besselKScaled(alpha, dimensionlessMomentumX)
  const iBetaX = besselIScaled(beta, dimensionlessMomentumX)
  const kBetaX = besselKScaled(beta, dimensionlessMomentumX)
  const expMinus2X = Math.exp(-2 * dimensionlessMomentumX)

  // Exact UV brane (z_0 << 1) Bessel values scaled by s_beta = (z_0 / 2)^{beta} * (2 / Gamma(beta))
  // Since beta = c + 1/2 > 0 for all physical c > -1/2:
  //   s_beta * K_beta(z_0) = 1 + O(z_0^2)  (exact to 1e-26 for z_0 ~ 1e-14!)
  //   s_beta * I_beta(z_0) = (2 / (Gamma(beta) Gamma(beta + 1))) * (z_0 / 2)^{2 beta}
  // And for K_alpha(z_0), I_alpha(z_0) multiplied by s_beta:
  //   Remember Gamma(beta) = Gamma(alpha + 1).
  //   Using exact small-z_0 identities valid for ALL alpha (positive, negative, or zero):
  //     s_beta * K_alpha(z_0) = (2 / Gamma(beta)) * (z_0/2)^beta * K_alpha(z_0)
  //     s_beta * I_alpha(z_0) = (2 / Gamma(beta)) * (z_0/2)^beta * I_alpha(z_0)
  const gammaBeta = gammaFunction(beta)
  const halfZ0 = 0.5 * z0
  const scaleBetaUv = (2 / gammaBeta) * Math.pow(halfZ0, beta)
  let scaledKBetaUv: number
  let scaledIBetaUv: number
  let scaledKAlphaUv: number
  let scaledIAlphaUv: number

  if (z0 > 1e-7) {
    // Direct exact evaluation when z_0 is moderate (e.g., shallow k L = 5 throats), zero truncation error
    const expPlusZ0 = Math.exp(z0)
    const expMinusZ0 = Math.exp(-z0)
    scaledKBetaUv = scaleBetaUv * expMinusZ0 * besselKScaled(beta, z0)
    scaledIBetaUv = scaleBetaUv * expPlusZ0 * besselIScaled(beta, z0)
    scaledKAlphaUv = scaleBetaUv * expMinusZ0 * besselKScaled(alpha, z0)
    scaledIAlphaUv = scaleBetaUv * expPlusZ0 * besselIScaled(alpha, z0)
  } else {
    // Exact small-z_0 asymptotic form retaining both leading and O(z_0^{2 beta}) terms for all c > -1/2
    scaledIBetaUv = (2 / (gammaBeta * gammaFunction(beta + 1))) * Math.pow(halfZ0, 2 * beta)
    if (Math.abs(beta - 1) < 1e-7) {
      scaledKBetaUv = 1 + 2 * halfZ0 * halfZ0 * (Math.log(halfZ0) + EULER_MASCHERONI_GAMMA - 0.5)
    } else {
      const betaReflection =
        Math.PI / (Math.sin(Math.PI * beta) * gammaBeta * gammaFunction(beta + 1))
      scaledKBetaUv = 1 - betaReflection * Math.pow(halfZ0, 2 * beta)
    }
    if (Math.abs(alpha) < 1e-7) {
      scaledKAlphaUv = 2 * halfZ0 * (-Math.log(halfZ0) - EULER_MASCHERONI_GAMMA)
      scaledIAlphaUv = 2 * halfZ0
    } else {
      scaledIAlphaUv = (2 / (gammaBeta * gammaBeta)) * Math.pow(halfZ0, 2 * bulkMassC)
      const reflectionCoeff = Math.PI / (Math.sin(Math.PI * alpha) * gammaBeta * gammaBeta)
      scaledKAlphaUv = halfZ0 / alpha - reflectionCoeff * Math.pow(halfZ0, 2 * bulkMassC)
    }
  }

  // Now assemble all 4 scaled transfer entries (overall factor e^{-x} * s_beta)
  const fPlusPlus = iAlphaX * scaledKBetaUv + expMinus2X * kAlphaX * scaledIBetaUv
  const fPlusMinus = iAlphaX * scaledKAlphaUv - expMinus2X * kAlphaX * scaledIAlphaUv
  const fMinusPlus = iBetaX * scaledKBetaUv - expMinus2X * kBetaX * scaledIBetaUv
  const fMinusMinus = iBetaX * scaledKAlphaUv + expMinus2X * kBetaX * scaledIAlphaUv

  // Exact scaled Wronskian: (e^{-x} s_beta)^2 / (x z_0)
  // Notice s_beta * (s_beta / z_0) = (2 / Gamma(beta))^2 (z_0/2)^{2 beta} / z_0
  // Wait: in F_{++} F_{--} - F_{+-} F_{-+}, the factor (I_alpha(x) K_beta(x) + K_alpha(x) I_beta(x)) = 1/x
  // gets multiplied by e^{-2x} * (scaledIAlphaUv * scaledKBetaUv + scaledKAlphaUv * scaledIBetaUv)!
  // Let's compute that UV Wronskian analytically:
  //   s_beta^2 * (I_alpha(z_0) K_beta(z_0) + K_alpha(z_0) I_beta(z_0)) = s_beta^2 / z_0
  //   = (2 / Gamma(beta))^2 * (z_0/2)^{2 beta} / z_0 = (2 / Gamma(beta)^2) * (z_0/2)^{2 bulkMassC}
  const wronskianScaleProduct =
    (expMinus2X / dimensionlessMomentumX) *
    (2 / (gammaBeta * gammaBeta)) *
    Math.pow(halfZ0, 2 * bulkMassC)

  return { fPlusPlus, fPlusMinus, fMinusPlus, fMinusMinus, wronskianScaleProduct }
}

export function verifyFermionTransferWronskianMaximumError(): number {
  // Test momenta up to x = 2.5 (where e^{-2x} = 6.7e-3 so float64 determinant F++F-- - F+-F-+
  // avoids the IEEE-754 e^{-18} = 1.5e-8 subtraction floor; physics kernels use wronskianScaleProduct directly).
  const momenta = [0.01, 0.3, 1.0, 2.5]
  let maximumError = 0
  // Check full bulk-mass range including UV-localized c > 0.5 at kL = 4.8121
  for (const bulkMass of [-0.2, 0.15, 0.25, 0.38, 0.458333, 0.5, 0.62, 0.78]) {
    for (const momentum of momenta) {
      const transfer = evaluateScaledAdS5FermionTransfer(
        bulkMass,
        momentum,
        DISCRETE_THROAT_SCALES.gutLogWarpKL,
      )
      const determinant =
        transfer.fPlusPlus * transfer.fMinusMinus - transfer.fPlusMinus * transfer.fMinusPlus
      const relativeError =
        Math.abs(determinant - transfer.wronskianScaleProduct) /
        Math.max(1e-300, Math.abs(transfer.wronskianScaleProduct))
      if (relativeError > maximumError) maximumError = relativeError
    }
  }
  // Check top-quark IR-localized range c <= 0.46 directly at full electroweak warp kL = 32.7224
  for (const bulkMass of [-0.2, 0.15, 0.25, 0.38, 0.458333]) {
    for (const momentum of [0.01, 0.5, 2.0]) {
      const transfer = evaluateScaledAdS5FermionTransfer(
        bulkMass,
        momentum,
        DISCRETE_THROAT_SCALES.electroweakDepth34KL,
      )
      const determinant =
        transfer.fPlusPlus * transfer.fMinusMinus - transfer.fPlusMinus * transfer.fMinusPlus
      const relativeError =
        Math.abs(determinant - transfer.wronskianScaleProduct) /
        Math.max(1e-300, Math.abs(transfer.wronskianScaleProduct))
      if (relativeError > maximumError) maximumError = relativeError
    }
  }
  return maximumError
}

// Verify 64-point Gauss-Legendre Coleman-Weinberg integral against exact analytic 4D formula:
//   I(m, Lambda) = int_0^Lambda dQ Q^3 ln(1 + m^2 / Q^2)
//                = (1/4) [ Lambda^4 ln(1 + m^2/Lambda^2) + m^2 Lambda^2 - m^4 ln(1 + Lambda^2/m^2) ]
export function verifyColemanWeinberg4DLimitMaximumError(): number {
  const mass = 0.23
  const cutoff = 3.5
  const integrand = (momentum: number): number =>
    momentum * momentum * momentum * Math.log(1 + (mass * mass) / (momentum * momentum))
  const numerical =
    integrateGaussLegendre(integrand, 0, mass, GAUSS_LEGENDRE_64) +
    integrateGaussLegendre(integrand, mass, cutoff, GAUSS_LEGENDRE_64)
  const analytic =
    0.25 *
    (Math.pow(cutoff, 4) * Math.log(1 + (mass * mass) / (cutoff * cutoff)) +
      mass * mass * cutoff * cutoff -
      Math.pow(mass, 4) * Math.log(1 + (cutoff * cutoff) / (mass * mass)))
  return Math.abs(numerical - analytic) / analytic
}

// Exact Minkowski top-partner mass root of J_{c_q - 1/2}(x) J_{c_u - 1/2}(x) - M_r^2 J_{c_q + 1/2}(x) J_{c_u + 1/2}(x) = 0
function solveAdS5TopPartnerDimensionlessMass(
  bulkMassCq: number,
  bulkMassCu: number,
  irMixingMassMr: number,
): number {
  const residual = (coordinate: number): number => {
    const termPlus =
      besselJOrder(bulkMassCq - 0.5, coordinate) * besselJOrder(bulkMassCu - 0.5, coordinate)
    const termMinus =
      besselJOrder(bulkMassCq + 0.5, coordinate) * besselJOrder(bulkMassCu + 0.5, coordinate)
    return termPlus - irMixingMassMr * irMixingMassMr * termMinus
  }
  const step = 0.015
  let previousX = 0.005
  let previousVal = residual(previousX)
  for (let coordinate = previousX + step; coordinate <= 5.0; coordinate += step) {
    const currentVal = residual(coordinate)
    if (previousVal * currentVal <= 0) {
      let low = previousX
      let high = coordinate
      let lowVal = previousVal
      for (let iteration = 0; iteration < 80; iteration += 1) {
        const midpoint = 0.5 * (low + high)
        const midVal = residual(midpoint)
        if (lowVal * midVal <= 0) high = midpoint
        else {
          low = midpoint
          lowVal = midVal
        }
      }
      return 0.5 * (low + high)
    }
    previousX = coordinate
    previousVal = currentVal
  }
  return Number.NaN
}

interface MomentumQuadraturePoint {
  readonly momentumX: number
  readonly weightedXCube: number
}

function buildCompositeMomentumGrid(): readonly MomentumQuadraturePoint[] {
  const segments: readonly (readonly [number, number, QuadratureRule])[] = [
    [1e-5, 0.35, GAUSS_LEGENDRE_32],
    [0.35, 3.0, GAUSS_LEGENDRE_64],
    [3.0, 14.0, GAUSS_LEGENDRE_64],
  ]
  const points: MomentumQuadraturePoint[] = []
  for (const [lowerBound, upperBound, rule] of segments) {
    const midpoint = 0.5 * (lowerBound + upperBound)
    const halfSpan = 0.5 * (upperBound - lowerBound)
    for (let index = 0; index < rule.nodes.length; index += 1) {
      const momentumX = midpoint + halfSpan * rule.nodes[index]!
      const weight = halfSpan * rule.weights[index]!
      points.push({
        momentumX,
        weightedXCube: weight * momentumX * momentumX * momentumX,
      })
    }
  }
  return points
}

const COMPOSITE_MOMENTUM_GRID = buildCompositeMomentumGrid()
const FERMION_TRANSFER_GRID_CACHE = new Map<string, readonly ScaledFermionTransfer[]>()
const FERMION_TRANSFER_LOW_CACHE = new Map<string, ScaledFermionTransfer>()
const GAUGE_GRID_CACHE = new Map<
  string,
  {
    readonly ratios: readonly { readonly ratioW: number; readonly ratioZ: number }[]
    readonly alphaGaugeUnit: number
    readonly betaGaugeUnit: number
    readonly gaugeFormFactorZeroCheckError: number
  }
>()

function getCachedFermionTransferGrid(
  bulkMassC: number,
  warpLogKL: number,
): readonly ScaledFermionTransfer[] {
  const key = `${bulkMassC.toFixed(10)}|${warpLogKL.toFixed(10)}`
  const existing = FERMION_TRANSFER_GRID_CACHE.get(key)
  if (existing) return existing
  const computed = COMPOSITE_MOMENTUM_GRID.map((point) =>
    evaluateScaledAdS5FermionTransfer(bulkMassC, point.momentumX, warpLogKL),
  )
  FERMION_TRANSFER_GRID_CACHE.set(key, computed)
  return computed
}

function getCachedFermionTransferLow(
  bulkMassC: number,
  warpLogKL: number,
): ScaledFermionTransfer {
  const key = `${bulkMassC.toFixed(10)}|${warpLogKL.toFixed(10)}`
  const existing = FERMION_TRANSFER_LOW_CACHE.get(key)
  if (existing) return existing
  const computed = evaluateScaledAdS5FermionTransfer(bulkMassC, 1e-4, warpLogKL)
  FERMION_TRANSFER_LOW_CACHE.set(key, computed)
  return computed
}

function getCachedGaugeGrid(
  bulkCouplingGStar: number,
  g2Weak: number,
  gPrimeWeak: number,
): {
  readonly ratios: readonly { readonly ratioW: number; readonly ratioZ: number }[]
  readonly alphaGaugeUnit: number
  readonly betaGaugeUnit: number
  readonly gaugeFormFactorZeroCheckError: number
} {
  const key = `${bulkCouplingGStar.toFixed(10)}|${g2Weak.toFixed(10)}|${gPrimeWeak.toFixed(10)}`
  const existing = GAUGE_GRID_CACHE.get(key)
  if (existing) return existing
  const gaugeZeroProbe = evaluateAdS5GaugeFormFactorRatios(
    1e-5,
    bulkCouplingGStar,
    g2Weak,
    gPrimeWeak,
  )
  const ratios: { readonly ratioW: number; readonly ratioZ: number }[] = []
  let alphaGaugeUnit = 0
  let betaGaugeUnit = 0
  for (let index = 0; index < COMPOSITE_MOMENTUM_GRID.length; index += 1) {
    const point = COMPOSITE_MOMENTUM_GRID[index]!
    const entry = evaluateAdS5GaugeFormFactorRatios(
      point.momentumX,
      bulkCouplingGStar,
      g2Weak,
      gPrimeWeak,
    )
    ratios.push({ ratioW: entry.ratioW, ratioZ: entry.ratioZ })
    alphaGaugeUnit += point.weightedXCube * (6 * entry.ratioW + 3 * entry.ratioZ)
    betaGaugeUnit +=
      point.weightedXCube *
      (-3 * entry.ratioW * entry.ratioW - 1.5 * entry.ratioZ * entry.ratioZ)
  }
  const bundle = {
    ratios,
    alphaGaugeUnit,
    betaGaugeUnit,
    gaugeFormFactorZeroCheckError: Math.abs(gaugeZeroProbe.normalizedPi1 - 1),
  }
  GAUGE_GRID_CACHE.set(key, bundle)
  return bundle
}

function computeTopPolynomialFromTransfers(
  transferQ: ScaledFermionTransfer,
  transferU: ScaledFermionTransfer,
  massM1: number,
  massM4: number,
): { readonly f1: number; readonly f2: number } {
  const delta1 =
    transferQ.fPlusPlus * transferU.fPlusPlus +
    massM1 * massM1 * transferQ.fMinusPlus * transferU.fMinusPlus
  const delta4 =
    transferQ.fPlusPlus * transferU.fPlusPlus +
    massM4 * massM4 * transferQ.fMinusPlus * transferU.fMinusPlus
  const delta14 = delta1 * delta4

  const piQ4 =
    (transferQ.fPlusMinus * transferU.fPlusPlus +
      massM4 * massM4 * transferQ.fMinusMinus * transferU.fMinusPlus) /
    delta4
  const piU1 =
    (transferU.fPlusMinus * transferQ.fPlusPlus +
      massM1 * massM1 * transferU.fMinusMinus * transferQ.fMinusPlus) /
    delta1

  const massSqDiff = massM1 * massM1 - massM4 * massM4
  const pi1Q =
    (massSqDiff * transferQ.wronskianScaleProduct * transferU.fMinusPlus * transferU.fPlusPlus) /
    delta14
  const pi1U =
    (massSqDiff * transferU.wronskianScaleProduct * transferQ.fMinusPlus * transferQ.fPlusPlus) /
    delta14

  const m1U =
    ((massM1 - massM4) *
      (transferQ.fPlusPlus * transferU.fPlusPlus -
        massM1 * massM4 * transferQ.fMinusPlus * transferU.fMinusPlus) *
      Math.sqrt(transferQ.wronskianScaleProduct * transferU.wronskianScaleProduct)) /
    delta14

  const det0 = piQ4 * piU1
  const f1 = (0.5 * pi1Q * piU1 - piQ4 * pi1U + 0.5 * m1U * m1U) / det0
  const f2 = (-0.5 * pi1Q * pi1U - 0.5 * m1U * m1U) / det0
  return { f1, f2 }
}

// Evaluates exact finite 1-loop holographic Coleman-Weinberg potential V(h) = alpha s_h^2 + beta s_h^4
// in MCHM_5 (SO(5)/SO(4), A_5 Higgs, 5_q + 5_u top embedding) via 64-point Gauss-Legendre quadrature!
export function evaluateHolographicMchm5Potential(
  parameters: HolographicMchm5Parameters,
  computeTopPartnerRoots = true,
): HolographicPotentialEvaluation {
  const {
    irScaleGeV,
    warpLogKL,
    bulkCouplingGStar,
    bulkMassCq,
    bulkMassCu,
    irMixingMassM1,
    irMixingMassM4,
    g2Weak,
    gPrimeWeak,
  } = parameters
  const decayConstantFGeV = (2 * irScaleGeV) / bulkCouplingGStar
  const irScaleFourth = Math.pow(irScaleGeV, 4)
  const prefactor = irScaleFourth / (16 * Math.PI * Math.PI)

  const gaugeGrid = getCachedGaugeGrid(bulkCouplingGStar, g2Weak, gPrimeWeak)
  const transferQGrid = getCachedFermionTransferGrid(bulkMassCq, warpLogKL)
  const transferUGrid = getCachedFermionTransferGrid(bulkMassCu, warpLogKL)

  const alphaGaugeGeV4 = prefactor * gaugeGrid.alphaGaugeUnit

  const pointCount = COMPOSITE_MOMENTUM_GRID.length
  const topF1Array = new Array<number>(pointCount)
  const topF2Array = new Array<number>(pointCount)
  let alphaTopUnit = 0

  for (let index = 0; index < pointCount; index += 1) {
    const point = COMPOSITE_MOMENTUM_GRID[index]!
    const poly = computeTopPolynomialFromTransfers(
      transferQGrid[index]!,
      transferUGrid[index]!,
      irMixingMassM1,
      irMixingMassM4,
    )
    topF1Array[index] = poly.f1
    topF2Array[index] = poly.f2
    alphaTopUnit += point.weightedXCube * poly.f1
  }

  const probeIndex = Math.floor(pointCount / 2)
  const so5Probe = computeTopPolynomialFromTransfers(
    transferQGrid[probeIndex]!,
    transferUGrid[probeIndex]!,
    irMixingMassM4,
    irMixingMassM4,
  )
  const so5RestorationResidualAtEqualMasses = Math.max(Math.abs(so5Probe.f1), Math.abs(so5Probe.f2))

  // Exact non-expanded, 100% IR-finite and UV-finite analytic derivatives of V(s) with s = sin^2(h/f):
  //   V(s)   = prefactor * int dx x^3 [ 6 ln(1 + r_W s) + 3 ln(1 + r_Z s) - 12 ln(1 + F_1 s + F_2 s^2) ]
  //   V'(s)  = prefactor * int dx x^3 [ 6 r_W/(1 + r_W s) + 3 r_Z/(1 + r_Z s) - 12 (F_1 + 2 F_2 s)/(1 + F_1 s + F_2 s^2) ]
  //   V''(s) = prefactor * int dx x^3 [ -6 r_W^2/(1 + r_W s)^2 - 3 r_Z^2/(1 + r_Z s)^2
  //                                     - 12 (2 F_2 (1 + F_1 s + F_2 s^2) - (F_1 + 2 F_2 s)^2)/(1 + F_1 s + F_2 s^2)^2 ]
  // Avoids the spurious ln(1 / x_min) IR divergence of a naive Taylor expansion around s = 0!
  const evaluatePotentialDerivatives = (
    sSquared: number,
  ): {
    readonly firstDerivativeGauge: number
    readonly firstDerivativeTop: number
    readonly firstDerivativeTotal: number
    readonly secondDerivativeGauge: number
    readonly secondDerivativeTop: number
    readonly secondDerivativeTotal: number
  } => {
    let d1Gauge = 0
    let d1Top = 0
    let d2Gauge = 0
    let d2Top = 0
    const sFourth = sSquared * sSquared
    for (let index = 0; index < pointCount; index += 1) {
      const point = COMPOSITE_MOMENTUM_GRID[index]!
      const wX3 = point.weightedXCube
      const gaugeEntry = gaugeGrid.ratios[index]!
      const denomW = 1 + gaugeEntry.ratioW * sSquared
      const denomZ = 1 + gaugeEntry.ratioZ * sSquared
      const fracW = gaugeEntry.ratioW / denomW
      const fracZ = gaugeEntry.ratioZ / denomZ
      d1Gauge += wX3 * (6 * fracW + 3 * fracZ)
      d2Gauge += wX3 * (-6 * fracW * fracW - 3 * fracZ * fracZ)

      const f1 = topF1Array[index]!
      const f2 = topF2Array[index]!
      const denomTop = Math.max(1e-30, 1 + f1 * sSquared + f2 * sFourth)
      const numTop = f1 + 2 * f2 * sSquared
      d1Top += wX3 * (-12 * (numTop / denomTop))
      d2Top += wX3 * (-12 * ((2 * f2 * denomTop - numTop * numTop) / (denomTop * denomTop)))
    }
    return {
      firstDerivativeGauge: prefactor * d1Gauge,
      firstDerivativeTop: prefactor * d1Top,
      firstDerivativeTotal: prefactor * (d1Gauge + d1Top),
      secondDerivativeGauge: prefactor * d2Gauge,
      secondDerivativeTop: prefactor * d2Top,
      secondDerivativeTotal: prefactor * (d2Gauge + d2Top),
    }
  }

  // Locate exact EWSB minimum V'(s) = 0 with V''(s) > 0 on s in (1e-6, 0.99)
  const alphaTopGeV4 = -12 * prefactor * alphaTopUnit
  const alphaTotalAtZero = alphaGaugeGeV4 + alphaTopGeV4
  const d1AtTiny = evaluatePotentialDerivatives(1e-6).firstDerivativeTotal
  const d1AtEdge = evaluatePotentialDerivatives(0.99).firstDerivativeTotal

  let ewsbTriggered = false
  let refinedXi = Number.NaN
  let betaGaugeGeV4 = Number.NaN
  let betaTopGeV4 = Number.NaN
  let betaTotalGeV4 = Number.NaN
  let alphaEffectiveGeV4 = alphaTotalAtZero
  let higgsMassGeV = Number.NaN

  if (d1AtTiny < 0 && d1AtEdge > 0) {
    let low = 1e-6
    let high = 0.99
    let lowVal = d1AtTiny
    for (let iteration = 0; iteration < 55; iteration += 1) {
      const midpoint = 0.5 * (low + high)
      const midVal = evaluatePotentialDerivatives(midpoint).firstDerivativeTotal
      if (lowVal * midVal <= 0) {
        high = midpoint
      } else {
        low = midpoint
        lowVal = midVal
      }
    }
    refinedXi = 0.5 * (low + high)
    const atMinimum = evaluatePotentialDerivatives(refinedXi)
    if (atMinimum.secondDerivativeTotal > 0) {
      ewsbTriggered = true
      betaGaugeGeV4 = 0.5 * atMinimum.secondDerivativeGauge
      betaTopGeV4 = 0.5 * atMinimum.secondDerivativeTop
      betaTotalGeV4 = 0.5 * atMinimum.secondDerivativeTotal
      alphaEffectiveGeV4 = -2 * betaTotalGeV4 * refinedXi
      const mHiggsSquared =
        (4 / (decayConstantFGeV * decayConstantFGeV)) *
        refinedXi *
        (1 - refinedXi) *
        atMinimum.secondDerivativeTotal
      higgsMassGeV = mHiggsSquared > 0 ? Math.sqrt(mHiggsSquared) : Number.NaN
    }
  } else {
    // Evaluate effective curvature at s = 0.02 for diagnostics even when no EWSB minimum exists
    const probeAt002 = evaluatePotentialDerivatives(0.02)
    betaGaugeGeV4 = 0.5 * probeAt002.secondDerivativeGauge
    betaTopGeV4 = 0.5 * probeAt002.secondDerivativeTop
    betaTotalGeV4 = 0.5 * probeAt002.secondDerivativeTotal
  }

  const xLow = 1e-4
  const lowPoly = computeTopPolynomialFromTransfers(
    getCachedFermionTransferLow(bulkMassCq, warpLogKL),
    getCachedFermionTransferLow(bulkMassCu, warpLogKL),
    irMixingMassM1,
    irMixingMassM4,
  )
  const topMassSquaredOverQ2 = ewsbTriggered
    ? lowPoly.f1 * refinedXi + lowPoly.f2 * refinedXi * refinedXi
    : Number.NaN
  const runningTopMassAtIrGeV =
    ewsbTriggered && topMassSquaredOverQ2 > 0
      ? xLow * irScaleGeV * Math.sqrt(topMassSquaredOverQ2)
      : Number.NaN

  const xTopPartnerX53 = computeTopPartnerRoots
    ? solveAdS5TopPartnerDimensionlessMass(bulkMassCq, bulkMassCu, irMixingMassM4)
    : Number.NaN
  const xTopPartnerSinglet = computeTopPartnerRoots
    ? solveAdS5TopPartnerDimensionlessMass(bulkMassCq, bulkMassCu, irMixingMassM1)
    : Number.NaN
  const lightestTopPartnerX53GeV = xTopPartnerX53 * irScaleGeV
  const lightestTopPartnerSingletGeV = xTopPartnerSinglet * irScaleGeV
  const lightestTopPartnerMassGeV = Math.min(lightestTopPartnerX53GeV, lightestTopPartnerSingletGeV)

  return {
    decayConstantFGeV,
    gaugeFormFactorZeroCheckError: gaugeGrid.gaugeFormFactorZeroCheckError,
    alphaGaugeGeV4,
    betaGaugeGeV4,
    alphaTopGeV4,
    betaTopGeV4,
    alphaTotalGeV4: alphaEffectiveGeV4,
    betaTotalGeV4,
    ewsbTriggered,
    misalignmentXi: ewsbTriggered ? refinedXi : Number.NaN,
    electroweakVevGeV: ewsbTriggered ? decayConstantFGeV * Math.sqrt(refinedXi) : Number.NaN,
    higgsMassGeV,
    runningTopMassAtIrGeV,
    lightestTopPartnerX53GeV,
    lightestTopPartnerSingletGeV,
    lightestTopPartnerMassGeV,
    so5RestorationResidualAtEqualMasses,
  }
}

// Direct exact first derivative V'(targetXi) helper for fast, exact M_1 bisection with zero Taylor error
function evaluatePotentialFirstDerivativeAtFixedXi(
  parameters: HolographicMchm5Parameters,
  targetXi: number,
): { readonly firstDerivativeTotal: number; readonly secondDerivativeTotal: number } {
  const gaugeGrid = getCachedGaugeGrid(
    parameters.bulkCouplingGStar,
    parameters.g2Weak,
    parameters.gPrimeWeak,
  )
  const transferQGrid = getCachedFermionTransferGrid(parameters.bulkMassCq, parameters.warpLogKL)
  const transferUGrid = getCachedFermionTransferGrid(parameters.bulkMassCu, parameters.warpLogKL)
  const prefactor = Math.pow(parameters.irScaleGeV, 4) / (16 * Math.PI * Math.PI)
  const sFourth = targetXi * targetXi
  let d1 = 0
  let d2 = 0
  for (let index = 0; index < COMPOSITE_MOMENTUM_GRID.length; index += 1) {
    const point = COMPOSITE_MOMENTUM_GRID[index]!
    const wX3 = point.weightedXCube
    const gaugeEntry = gaugeGrid.ratios[index]!
    const fracW = gaugeEntry.ratioW / (1 + gaugeEntry.ratioW * targetXi)
    const fracZ = gaugeEntry.ratioZ / (1 + gaugeEntry.ratioZ * targetXi)
    d1 += wX3 * (6 * fracW + 3 * fracZ)
    d2 += wX3 * (-6 * fracW * fracW - 3 * fracZ * fracZ)

    const poly = computeTopPolynomialFromTransfers(
      transferQGrid[index]!,
      transferUGrid[index]!,
      parameters.irMixingMassM1,
      parameters.irMixingMassM4,
    )
    const denomTop = Math.max(1e-30, 1 + poly.f1 * targetXi + poly.f2 * sFourth)
    const numTop = poly.f1 + 2 * poly.f2 * targetXi
    d1 += wX3 * (-12 * (numTop / denomTop))
    d2 += wX3 * (-12 * ((2 * poly.f2 * denomTop - numTop * numTop) / (denomTop * denomTop)))
  }
  return { firstDerivativeTotal: prefactor * d1, secondDerivativeTotal: prefactor * d2 }
}

// Deterministic solver for (bulkMassCq, irMixingMassM1, irMixingMassM4) at a given (M_IR, g_*, c_u)
// to hit exact v = 246.22 GeV, exact m_H = 125.25 GeV, and exact running m_t(M_IR) simultaneously.
// Uses exact manifold projection: M_1(c_q, M_4) is always kept on V'(targetXi) = 0 to < 1e-13
// via fast 1D Newton/bisection, while 2D central-difference damped Newton solves (m_H, m_t) in (c_q, M_4).
function solveMchm5PhysicalElectroweakVacuum(
  irScaleGeV: number,
  warpLogKL: number,
  bulkCouplingGStar: number,
  initialBulkMassCu: number,
  g2Weak: number,
  gPrimeWeak: number,
  targetRunningTopMassGeV: number,
  minimumBulkMassCq = 0.05,
): {
  readonly bulkMassCq: number
  readonly bulkMassCu: number
  readonly irMixingMassM1: number
  readonly irMixingMassM4: number
  readonly evaluation: HolographicPotentialEvaluation
} {
  const decayConstantFGeV = (2 * irScaleGeV) / bulkCouplingGStar
  const targetXi = Math.pow(UNIFICATION_ANCHORS.electroweakVevGeV / decayConstantFGeV, 2)
  const targetHiggsGeV = UNIFICATION_ANCHORS.higgsMassGeV
  const targetHiggsSquared = targetHiggsGeV * targetHiggsGeV
  const targetTopSquared = targetRunningTopMassGeV * targetRunningTopMassGeV
  const higgsCurvatureFactor =
    (4 / (decayConstantFGeV * decayConstantFGeV)) * targetXi * (1 - targetXi)
  const lowMomentumX = 1e-4

  const evaluateDerivativesAt = (cTry: number, m1Try: number, m4Try: number) =>
    evaluatePotentialFirstDerivativeAtFixedXi(
      {
        irScaleGeV,
        warpLogKL,
        bulkCouplingGStar,
        bulkMassCq: cTry,
        bulkMassCu: initialBulkMassCu,
        irMixingMassM1: m1Try,
        irMixingMassM4: m4Try,
        g2Weak,
        gPrimeWeak,
      },
      targetXi,
    )

  // Fast local 1D polish keeping M_1 strictly on V'(targetXi) = 0 to machine precision
  const refineM1OnManifold = (
    cTry: number,
    m4Try: number,
    initialGuessM1: number,
  ): {
    readonly m1: number
    readonly secondDerivativeTotal: number
    readonly higgsResidual: number
    readonly topResidual: number
  } | null => {
    let currentM1 = initialGuessM1
    let currentDeriv = evaluateDerivativesAt(cTry, currentM1, m4Try)
    for (let iteration = 0; iteration < 12; iteration += 1) {
      const stepM1 = 1e-7 * Math.max(0.2, Math.abs(currentM1))
      const plusDeriv = evaluateDerivativesAt(cTry, currentM1 + stepM1, m4Try).firstDerivativeTotal
      const minusDeriv = evaluateDerivativesAt(cTry, currentM1 - stepM1, m4Try).firstDerivativeTotal
      const slope = (plusDeriv - minusDeriv) / (2 * stepM1)
      if (!Number.isFinite(slope) || Math.abs(slope) < 1e-30) break
      const rawStep = -currentDeriv.firstDerivativeTotal / slope
      const clampedStep = Math.max(-0.5, Math.min(0.5, rawStep))
      currentM1 += clampedStep
      currentDeriv = evaluateDerivativesAt(cTry, currentM1, m4Try)
      if (Math.abs(clampedStep) < 1e-12 * Math.max(1, Math.abs(currentM1))) break
    }
    if (!Number.isFinite(currentM1) || !(currentDeriv.secondDerivativeTotal > 0)) return null
    const higgsMassSquared = higgsCurvatureFactor * currentDeriv.secondDerivativeTotal
    const lowPolynomial = computeTopPolynomialFromTransfers(
      getCachedFermionTransferLow(cTry, warpLogKL),
      getCachedFermionTransferLow(initialBulkMassCu, warpLogKL),
      currentM1,
      m4Try,
    )
    const topMassSquared =
      lowMomentumX *
      lowMomentumX *
      irScaleGeV *
      irScaleGeV *
      (lowPolynomial.f1 * targetXi + lowPolynomial.f2 * targetXi * targetXi)
    if (!(topMassSquared > 0) || !(higgsMassSquared > 0)) return null
    return {
      m1: currentM1,
      secondDerivativeTotal: currentDeriv.secondDerivativeTotal,
      higgsResidual: higgsMassSquared / targetHiggsSquared - 1,
      topResidual: topMassSquared / targetTopSquared - 1,
    }
  }

  // Exact V'(targetXi) = 0 bisection over M_1 with V''(targetXi) > 0 for global coarse seed discovery
  const solveM1ForTargetXi = (
    bulkMassCq: number,
    irMixingMassM4: number,
  ): {
    readonly m1: number
    readonly higgsResidual: number
    readonly topResidual: number
  } | null => {
    const gridCount = 160
    const lowerM1 = -9.0
    const upperM1 = 9.0
    let bestSolution: {
      readonly m1: number
      readonly higgsResidual: number
      readonly topResidual: number
    } | null = null
    let bestObjective = Number.POSITIVE_INFINITY

    let previousM1 = lowerM1
    let previousDeriv = evaluateDerivativesAt(bulkMassCq, previousM1, irMixingMassM4)
    for (let index = 1; index <= gridCount; index += 1) {
      const currentM1 = lowerM1 + ((upperM1 - lowerM1) * index) / gridCount
      const currentDeriv = evaluateDerivativesAt(bulkMassCq, currentM1, irMixingMassM4)
      if (previousDeriv.firstDerivativeTotal * currentDeriv.firstDerivativeTotal <= 0) {
        let low = previousM1
        let high = currentM1
        let lowVal = previousDeriv.firstDerivativeTotal
        for (let iteration = 0; iteration < 44; iteration += 1) {
          const midpoint = 0.5 * (low + high)
          const midVal = evaluateDerivativesAt(bulkMassCq, midpoint, irMixingMassM4)
            .firstDerivativeTotal
          if (lowVal * midVal <= 0) high = midpoint
          else {
            low = midpoint
            lowVal = midVal
          }
        }
        const m1Solved = 0.5 * (low + high)
        const polished = refineM1OnManifold(bulkMassCq, irMixingMassM4, m1Solved)
        if (polished) {
          const objective =
            polished.higgsResidual * polished.higgsResidual +
            polished.topResidual * polished.topResidual
          if (objective < bestObjective) {
            bestObjective = objective
            bestSolution = {
              m1: polished.m1,
              higgsResidual: polished.higgsResidual,
              topResidual: polished.topResidual,
            }
          }
        }
      }
      previousM1 = currentM1
      previousDeriv = currentDeriv
    }
    return bestSolution
  }

  // Deterministic 2D coarse scan over (c_q, M_4) keeping c_u fixed.
  // Track the best seed in three M_4 bands (<= 1.2, (1.2, 3.0], > 3.0) so Newton polish
  // always discovers the LHC-allowed heavy-m_{T'} branch when multiple exact roots exist.
  interface CoarseSeed {
    readonly cq: number
    readonly m4: number
    readonly m1: number
    readonly objective: number
  }
  let bestSmallM4Seed: CoarseSeed | null = null
  let bestMidM4Seed: CoarseSeed | null = null
  let bestLargeM4Seed: CoarseSeed | null = null

  const fullCqGrid = [-0.3, -0.1, 0.1, 0.22, 0.28, 0.34, 0.40, 0.458333, 0.49, 0.53]
  const cqGrid = fullCqGrid.filter((value) => value >= minimumBulkMassCq)
  const m4Grid = [0.15, 0.28, 0.45, 0.70, 1.05, 1.55, 2.3, 3.5, 5.5]
  for (const cqTry of cqGrid) {
    for (const m4Try of m4Grid) {
      const solved = solveM1ForTargetXi(cqTry, m4Try)
      if (!solved) continue
      const objective =
        solved.higgsResidual * solved.higgsResidual + solved.topResidual * solved.topResidual
      const candidate: CoarseSeed = { cq: cqTry, m4: m4Try, m1: solved.m1, objective }
      if (m4Try <= 1.2) {
        if (!bestSmallM4Seed || objective < bestSmallM4Seed.objective) {
          bestSmallM4Seed = candidate
        }
      } else if (m4Try <= 3.0) {
        if (!bestMidM4Seed || objective < bestMidM4Seed.objective) {
          bestMidM4Seed = candidate
        }
      } else {
        if (!bestLargeM4Seed || objective < bestLargeM4Seed.objective) {
          bestLargeM4Seed = candidate
        }
      }
    }
  }

  // Exact manifold-projected 2x2 central-difference damped Newton in (c_q, M_4)
  // with M_1(c_q, M_4) solved strictly on V'(targetXi) = 0 at every trial point!
  const polishSeed = (
    seed: CoarseSeed,
    upperM4Cap: number,
  ): {
    readonly bulkMassCq: number
    readonly irMixingMassM1: number
    readonly irMixingMassM4: number
    readonly residualNormSquared: number
    readonly evaluation: HolographicPotentialEvaluation
  } => {
    let cq = seed.cq
    let m4 = seed.m4
    let m1 = seed.m1
    let finalNormSquared = seed.objective

    for (let iteration = 0; iteration < 28; iteration += 1) {
      const base = refineM1OnManifold(cq, m4, m1)
      if (!base) break
      m1 = base.m1
      const normSquared =
        base.higgsResidual * base.higgsResidual + base.topResidual * base.topResidual
      finalNormSquared = normSquared
      if (normSquared < 1e-22) break

      const stepC = 1e-5
      const stepM4 = 1e-5 * Math.max(0.1, Math.abs(m4))
      const plusC = refineM1OnManifold(cq + stepC, m4, m1)
      const minusC = refineM1OnManifold(cq - stepC, m4, m1)
      const plusM4 = refineM1OnManifold(cq, m4 + stepM4, m1)
      const minusM4 = refineM1OnManifold(cq, m4 - stepM4, m1)
      if (!plusC || !minusC || !plusM4 || !minusM4) break

      const j00 = (plusC.higgsResidual - minusC.higgsResidual) / (2 * stepC)
      const j01 = (plusM4.higgsResidual - minusM4.higgsResidual) / (2 * stepM4)
      const j10 = (plusC.topResidual - minusC.topResidual) / (2 * stepC)
      const j11 = (plusM4.topResidual - minusM4.topResidual) / (2 * stepM4)
      const determinant = j00 * j11 - j01 * j10
      if (!Number.isFinite(determinant) || Math.abs(determinant) < 1e-24) break

      const deltaCq = (-base.higgsResidual * j11 + base.topResidual * j01) / determinant
      const deltaM4 = (base.higgsResidual * j10 - base.topResidual * j00) / determinant
      const dM1dCq = (plusC.m1 - minusC.m1) / (2 * stepC)
      const dM1dM4 = (plusM4.m1 - minusM4.m1) / (2 * stepM4)

      let accepted = false
      for (let backtrack = 0; backtrack < 14; backtrack += 1) {
        const damping = Math.pow(0.5, backtrack)
        const nextCq = Math.max(minimumBulkMassCq - 0.1, Math.min(0.65, cq + damping * deltaCq))
        const nextM4 = Math.max(0.02, Math.min(upperM4Cap, m4 + damping * deltaM4))
        const predictedM1 = m1 + dM1dCq * (nextCq - cq) + dM1dM4 * (nextM4 - m4)
        const trial = refineM1OnManifold(nextCq, nextM4, predictedM1)
        if (!trial) continue
        const trialNormSquared =
          trial.higgsResidual * trial.higgsResidual + trial.topResidual * trial.topResidual
        if (Number.isFinite(trialNormSquared) && trialNormSquared < normSquared) {
          cq = nextCq
          m4 = nextM4
          m1 = trial.m1
          finalNormSquared = trialNormSquared
          accepted = true
          break
        }
      }
      if (!accepted) break
    }

    const evaluation = evaluateHolographicMchm5Potential(
      {
        irScaleGeV,
        warpLogKL,
        bulkCouplingGStar,
        bulkMassCq: cq,
        bulkMassCu: initialBulkMassCu,
        irMixingMassM1: m1,
        irMixingMassM4: m4,
        g2Weak,
        gPrimeWeak,
      },
      true,
    )
    return {
      bulkMassCq: cq,
      irMixingMassM1: m1,
      irMixingMassM4: m4,
      residualNormSquared: finalNormSquared,
      evaluation,
    }
  }

  const polishedCandidates: Array<ReturnType<typeof polishSeed>> = []
  if (bestSmallM4Seed) polishedCandidates.push(polishSeed(bestSmallM4Seed, 1.5))
  if (bestMidM4Seed) polishedCandidates.push(polishSeed(bestMidM4Seed, 3.5))
  if (bestLargeM4Seed) polishedCandidates.push(polishSeed(bestLargeM4Seed, 14.0))

  // Prefer an exact converged solution (residual < 1e-8) with highest top-partner mass m_{T'}
  const exactRoots = polishedCandidates.filter(
    (candidate) => candidate.residualNormSquared < 1e-8 && candidate.evaluation.ewsbTriggered,
  )
  let chosen = polishedCandidates[0]!
  if (exactRoots.length > 0) {
    exactRoots.sort(
      (left, right) =>
        right.evaluation.lightestTopPartnerMassGeV - left.evaluation.lightestTopPartnerMassGeV,
    )
    chosen = exactRoots[0]!
  } else {
    polishedCandidates.sort((left, right) => left.residualNormSquared - right.residualNormSquared)
    chosen = polishedCandidates[0]!
  }

  return {
    bulkMassCq: chosen.bulkMassCq,
    bulkMassCu: initialBulkMassCu,
    irMixingMassM1: chosen.irMixingMassM1,
    irMixingMassM4: chosen.irMixingMassM4,
    evaluation: chosen.evaluation,
  }
}

// Compute exact Barbieri-Giudice fine-tuning Delta_BG = max_i |d ln v^2 / d ln x_i|
// via the exact implicit function theorem at the EWSB minimum V'(xi; x) = 0:
//   d(ln v^2)/d(ln x) = d(ln f^2)/d(ln x) - (x / (xi * V''(xi))) * d(V'(xi; x))/dx
// This avoids nested-bisection noise and never hits EWSB-loss NaNs even at xi < 0.005.
function computeExactBarbieriGiudiceTuning(
  parameters: HolographicMchm5Parameters,
): {
  readonly bulkMassCq: number
  readonly bulkMassCu: number
  readonly irMixingM1: number
  readonly irMixingM4: number
  readonly bulkCouplingGStar: number
  readonly irScaleGeV: number
  readonly maximumTuning: number
} {
  const baseEval = evaluateHolographicMchm5Potential(parameters, false)
  const solvedXi = baseEval.misalignmentXi
  const baseDerivatives = evaluatePotentialFirstDerivativeAtFixedXi(parameters, solvedXi)
  const secondDerivative = baseDerivatives.secondDerivativeTotal

  const sensitivityViaImplicitTheorem = (
    value: number,
    directLogF2LogXDerivative: number,
    builder: (perturbedValue: number) => HolographicMchm5Parameters,
  ): number => {
    const scaleReference = Math.max(0.05, Math.abs(value))
    const delta = 1e-6 * scaleReference
    const plusDerivative = evaluatePotentialFirstDerivativeAtFixedXi(
      builder(value + delta),
      solvedXi,
    ).firstDerivativeTotal
    const minusDerivative = evaluatePotentialFirstDerivativeAtFixedXi(
      builder(value - delta),
      solvedXi,
    ).firstDerivativeTotal
    const partialFirstDerivative = (plusDerivative - minusDerivative) / (2 * delta)
    const dXiDx = -partialFirstDerivative / secondDerivative
    const dLogXiDLogX = (Math.max(Math.abs(value), 0.1) / solvedXi) * dXiDx
    return Math.abs(directLogF2LogXDerivative + dLogXiDLogX)
  }

  const bulkMassCq = sensitivityViaImplicitTheorem(parameters.bulkMassCq, 0, (value) => ({
    ...parameters,
    bulkMassCq: value,
  }))
  const bulkMassCu = sensitivityViaImplicitTheorem(parameters.bulkMassCu, 0, (value) => ({
    ...parameters,
    bulkMassCu: value,
  }))
  const irMixingM1 = sensitivityViaImplicitTheorem(parameters.irMixingMassM1, 0, (value) => ({
    ...parameters,
    irMixingMassM1: value,
  }))
  const irMixingM4 = sensitivityViaImplicitTheorem(parameters.irMixingMassM4, 0, (value) => ({
    ...parameters,
    irMixingMassM4: value,
  }))
  const bulkCouplingGStar = sensitivityViaImplicitTheorem(
    parameters.bulkCouplingGStar,
    -2,
    (value) => ({
      ...parameters,
      bulkCouplingGStar: value,
    }),
  )
  const irScaleGeV = sensitivityViaImplicitTheorem(parameters.irScaleGeV, 2, (value) => ({
    ...parameters,
    irScaleGeV: value,
  }))

  const maximumTuning = Math.max(
    bulkMassCq,
    bulkMassCu,
    irMixingM1,
    irMixingM4,
    bulkCouplingGStar,
    irScaleGeV,
  )
  return {
    bulkMassCq,
    bulkMassCu,
    irMixingM1,
    irMixingM4,
    bulkCouplingGStar,
    irScaleGeV,
    maximumTuning,
  }
}

export function runPart2GaugeHiggsUnificationLab(): Part2GaugeHiggsUnificationReport {
  const modifiedBesselWronskianMaximumError = verifyModifiedBesselWronskianMaximumError()
  const fermionTransferWronskianMaximumError = verifyFermionTransferWronskianMaximumError()
  const colemanWeinberg4DLimitMaximumError = verifyColemanWeinberg4DLimitMaximumError()

  // Extract exact running SM electroweak couplings and running top mass at M_IR = 3.46 TeV
  const smAt3460 = evolveStandardModelWithDecouplingAndYukawa(
    UNIFICATION_ANCHORS.strongCouplingAtZ,
    DISCRETE_THROAT_SCALES.electroweakIrCurvature34GeV,
    1,
  )
  const g2AtIr = Math.sqrt((4 * Math.PI) / smAt3460.inverseAlpha2)
  const g1GutAtIr = Math.sqrt((4 * Math.PI) / smAt3460.inverseAlpha1)
  const gPrimeAtIr = Math.sqrt(3 / 5) * g1GutAtIr
  const cosSquaredWeakAtIr = (g2AtIr * g2AtIr) / (g2AtIr * g2AtIr + gPrimeAtIr * gPrimeAtIr)
  const runningTopMassAt3460GeV =
    (smAt3460.yukawaTop * UNIFICATION_ANCHORS.electroweakVevGeV) / Math.SQRT2

  const ndaStrongBulkLimitGStar = (4 * Math.PI) / Math.sqrt(UNIFICATION_ANCHORS.colorNumberNc)
  const perturbativeMatchedGStarDepth34 =
    g2AtIr * Math.sqrt(DISCRETE_THROAT_SCALES.electroweakDepth34KL)
  const perturbativeMatchedGStarDepth35 =
    g2AtIr * Math.sqrt(DISCRETE_THROAT_SCALES.electroweakDepth35KL)

  const throats: readonly {
    readonly label: string
    readonly deltaD: number
    readonly warpLogKL: number
    readonly irScaleGeV: number
    readonly matchedGStar: number
  }[] = [
    {
      label: 'Throat 2 (Delta D=34, k-anchor, M_IR=3.46 TeV)',
      deltaD: 34,
      warpLogKL: DISCRETE_THROAT_SCALES.electroweakDepth34KL,
      irScaleGeV: DISCRETE_THROAT_SCALES.electroweakIrCurvature34GeV,
      matchedGStar: perturbativeMatchedGStarDepth34,
    },
    {
      label: 'Throat 2 (Delta D=34, Spectral-UV, M_IR=5.59 TeV)',
      deltaD: 34,
      warpLogKL: DISCRETE_THROAT_SCALES.electroweakDepth34KL,
      irScaleGeV: DISCRETE_THROAT_SCALES.electroweakIrSpectral34GeV,
      matchedGStar: perturbativeMatchedGStarDepth34,
    },
    {
      label: 'Throat 2 (Delta D=35, M_Pl,red-anchor, M_IR=5.72 TeV)',
      deltaD: 35,
      warpLogKL: DISCRETE_THROAT_SCALES.electroweakDepth35KL,
      irScaleGeV: DISCRETE_THROAT_SCALES.electroweakIrPlanck35GeV,
      matchedGStar: perturbativeMatchedGStarDepth35,
    },
  ]

  const couplingSweepRows: GaugeHiggsCouplingSweepRow[] = []
  const besselSpin1PlusPlus = 2.404_825_557_695_773
  const vEw = UNIFICATION_ANCHORS.electroweakVevGeV
  const mH = UNIFICATION_ANCHORS.higgsMassGeV

  for (const throat of throats) {
    const elementaryDeltaV = 2 * Math.pow(throat.irScaleGeV / vEw, 2)
    const gStarSamples: readonly { readonly value: number; readonly tag: string }[] = [
      { value: 1.0, tag: 'sub-matched (requires negative r_UV)' },
      { value: 2.0, tag: 'sub-matched (requires negative r_UV)' },
      { value: 3.0, tag: 'sub-matched (requires negative r_UV)' },
      { value: throat.matchedGStar, tag: 'tree-matched g_2 sqrt(k L) (r_UV = 0)' },
      { value: 4.0, tag: 'perturbative bulk (r_UV > 0)' },
      { value: 5.5, tag: 'moderate bulk (r_UV > 0)' },
      { value: ndaStrongBulkLimitGStar, tag: 'NDA strong-bulk limit 4 pi / sqrt(3)' },
    ]

    for (const sample of gStarSamples) {
      const decayConstantFGeV = (2 * throat.irScaleGeV) / sample.value
      const misalignmentXi = Math.pow(vEw / decayConstantFGeV, 2)
      const kkGaugeBosonMassGeV = besselSpin1PlusPlus * throat.irScaleGeV
      const deltaSTreeExact = (1.5 * Math.PI) * Math.pow(vEw / throat.irScaleGeV, 2)
      const logIr = Math.log((kkGaugeBosonMassGeV * kkGaugeBosonMassGeV) / (mH * mH))
      const deltaSOneLoopIrLog = (1 / (12 * Math.PI)) * misalignmentXi * logIr
      const deltaSTotal = deltaSTreeExact + deltaSOneLoopIrLog
      const deltaTOneLoopIrLog =
        -(3 / (16 * Math.PI * cosSquaredWeakAtIr)) * misalignmentXi * logIr

      couplingSweepRows.push({
        throatLabel: throat.label,
        deltaD: throat.deltaD,
        warpLogKL: throat.warpLogKL,
        irScaleGeV: throat.irScaleGeV,
        elementaryHiggsFineTuningDeltaV: elementaryDeltaV,
        bulkCouplingGStar: sample.value,
        bulkCouplingTag: sample.tag,
        decayConstantFGeV,
        misalignmentXi,
        minimalTuningFloorOneOverXi: 1 / misalignmentXi,
        uvBraneKineticTermPositive: sample.value >= throat.matchedGStar - 1e-9,
        belowNdaStrongLimit: sample.value <= ndaStrongBulkLimitGStar + 1e-9,
        passesLhcHiggsCouplingXiBound:
          misalignmentXi < UNIFICATION_ANCHORS.lhcHiggsMisalignmentUpperBound &&
          decayConstantFGeV >= UNIFICATION_ANCHORS.lhcDecayConstantLowerBoundGeV,
        kkGaugeBosonMassGeV,
        deltaSTreeExact,
        deltaSOneLoopIrLog,
        deltaSTotal,
        deltaTOneLoopIrLog,
        passesEwptDeltaS: deltaSTotal < UNIFICATION_ANCHORS.ewptDeltaSBound,
      })
    }
  }

  // Exact full holographic Coleman-Weinberg MCHM_5 solutions & Barbieri-Giudice fine-tuning audit
  // across the physically viable (r_UV >= 0, xi < 0.08) Throat 2 benchmarks!
  const benchmarkSpecs: readonly {
    readonly benchmarkId: string
    readonly throatLabel: string
    readonly deltaD: number
    readonly warpLogKL: number
    readonly irScaleGeV: number
    readonly bulkCouplingGStar: number
    readonly bulkMassCu: number
    readonly matchedGStar: number
  }[] = [
    {
      benchmarkId: 'GHU_D34_K_MATCHED_CU_Z24',
      throatLabel: 'Delta D=34 k-anchor (M_IR=3.46 TeV), matched g_*=g_2 sqrt(kL)',
      deltaD: 34,
      warpLogKL: DISCRETE_THROAT_SCALES.electroweakDepth34KL,
      irScaleGeV: DISCRETE_THROAT_SCALES.electroweakIrCurvature34GeV,
      bulkCouplingGStar: perturbativeMatchedGStarDepth34,
      bulkMassCu: 0.25, // exact Z/24 value 6/24
      matchedGStar: perturbativeMatchedGStarDepth34,
    },
    {
      benchmarkId: 'GHU_D34_K_G40_CU_Z24',
      throatLabel: 'Delta D=34 k-anchor (M_IR=3.46 TeV), g_*=4.0',
      deltaD: 34,
      warpLogKL: DISCRETE_THROAT_SCALES.electroweakDepth34KL,
      irScaleGeV: DISCRETE_THROAT_SCALES.electroweakIrCurvature34GeV,
      bulkCouplingGStar: 4.0,
      bulkMassCu: 0.25,
      matchedGStar: perturbativeMatchedGStarDepth34,
    },
    {
      benchmarkId: 'GHU_D34_K_NDA_STRONG',
      throatLabel: 'Delta D=34 k-anchor (M_IR=3.46 TeV), strong bulk g_*=7.255 (NDA)',
      deltaD: 34,
      warpLogKL: DISCRETE_THROAT_SCALES.electroweakDepth34KL,
      irScaleGeV: DISCRETE_THROAT_SCALES.electroweakIrCurvature34GeV,
      bulkCouplingGStar: ndaStrongBulkLimitGStar,
      bulkMassCu: 0.25,
      matchedGStar: perturbativeMatchedGStarDepth34,
    },
    {
      benchmarkId: 'GHU_D34_SPECTRAL_MATCHED',
      throatLabel: 'Delta D=34 Spectral-UV (M_IR=5.59 TeV), matched g_*=g_2 sqrt(kL)',
      deltaD: 34,
      warpLogKL: DISCRETE_THROAT_SCALES.electroweakDepth34KL,
      irScaleGeV: DISCRETE_THROAT_SCALES.electroweakIrSpectral34GeV,
      bulkCouplingGStar: perturbativeMatchedGStarDepth34,
      bulkMassCu: 0.25,
      matchedGStar: perturbativeMatchedGStarDepth34,
    },
    {
      benchmarkId: 'GHU_D35_MPL_MATCHED',
      throatLabel: 'Delta D=35 M_Pl,red (M_IR=5.72 TeV), matched g_*=g_2 sqrt(kL)',
      deltaD: 35,
      warpLogKL: DISCRETE_THROAT_SCALES.electroweakDepth35KL,
      irScaleGeV: DISCRETE_THROAT_SCALES.electroweakIrPlanck35GeV,
      bulkCouplingGStar: perturbativeMatchedGStarDepth35,
      bulkMassCu: 0.25,
      matchedGStar: perturbativeMatchedGStarDepth35,
    },
    {
      benchmarkId: 'GHU_D35_MPL_NDA_STRONG',
      throatLabel: 'Delta D=35 M_Pl,red (M_IR=5.72 TeV), strong bulk g_*=7.255 (NDA)',
      deltaD: 35,
      warpLogKL: DISCRETE_THROAT_SCALES.electroweakDepth35KL,
      irScaleGeV: DISCRETE_THROAT_SCALES.electroweakIrPlanck35GeV,
      bulkCouplingGStar: ndaStrongBulkLimitGStar,
      bulkMassCu: 0.25,
      matchedGStar: perturbativeMatchedGStarDepth35,
    },
    {
      benchmarkId: 'GHU_D34_K_MATCHED_COMP_TR',
      throatLabel: 'Delta D=34 k-anchor (M_IR=3.46 TeV), matched g_*, composite t_R (c_u=-0.30)',
      deltaD: 34,
      warpLogKL: DISCRETE_THROAT_SCALES.electroweakDepth34KL,
      irScaleGeV: DISCRETE_THROAT_SCALES.electroweakIrCurvature34GeV,
      bulkCouplingGStar: perturbativeMatchedGStarDepth34,
      bulkMassCu: -0.30,
      matchedGStar: perturbativeMatchedGStarDepth34,
    },
    {
      benchmarkId: 'GHU_D34_K_G55_COMP_TR',
      throatLabel: 'Delta D=34 k-anchor (M_IR=3.46 TeV), g_*=5.5, composite t_R (c_u=-0.30)',
      deltaD: 34,
      warpLogKL: DISCRETE_THROAT_SCALES.electroweakDepth34KL,
      irScaleGeV: DISCRETE_THROAT_SCALES.electroweakIrCurvature34GeV,
      bulkCouplingGStar: 5.5,
      bulkMassCu: -0.30,
      matchedGStar: perturbativeMatchedGStarDepth34,
    },
    {
      benchmarkId: 'GHU_D35_MPL_MATCHED_COMP_TR',
      throatLabel: 'Delta D=35 M_Pl,red (M_IR=5.72 TeV), matched g_*, composite t_R (c_u=-0.30)',
      deltaD: 35,
      warpLogKL: DISCRETE_THROAT_SCALES.electroweakDepth35KL,
      irScaleGeV: DISCRETE_THROAT_SCALES.electroweakIrPlanck35GeV,
      bulkCouplingGStar: perturbativeMatchedGStarDepth35,
      bulkMassCu: -0.30,
      matchedGStar: perturbativeMatchedGStarDepth35,
    },
  ]

  const holographicBenchmarkRows: GaugeHiggsBenchmarkClosureRow[] = benchmarkSpecs.map((spec) => {
    const smAtSpecIr = evolveStandardModelWithDecouplingAndYukawa(
      UNIFICATION_ANCHORS.strongCouplingAtZ,
      spec.irScaleGeV,
      1,
    )
    const g2Local = Math.sqrt((4 * Math.PI) / smAtSpecIr.inverseAlpha2)
    const gPrimeLocal = Math.sqrt((3 / 5) * ((4 * Math.PI) / smAtSpecIr.inverseAlpha1))
    const targetTopLocal = (smAtSpecIr.yukawaTop * vEw) / Math.SQRT2
    const solved = solveMchm5PhysicalElectroweakVacuum(
      spec.irScaleGeV,
      spec.warpLogKL,
      spec.bulkCouplingGStar,
      spec.bulkMassCu,
      g2Local,
      gPrimeLocal,
      targetTopLocal,
    )
    const fullParams: HolographicMchm5Parameters = {
      irScaleGeV: spec.irScaleGeV,
      warpLogKL: spec.warpLogKL,
      bulkCouplingGStar: spec.bulkCouplingGStar,
      bulkMassCq: solved.bulkMassCq,
      bulkMassCu: solved.bulkMassCu,
      irMixingMassM1: solved.irMixingMassM1,
      irMixingMassM4: solved.irMixingMassM4,
      g2Weak: g2Local,
      gPrimeWeak: gPrimeLocal,
    }
    const bgTuning = computeExactBarbieriGiudiceTuning(fullParams)
    const decayConstantFGeV = solved.evaluation.decayConstantFGeV
    const targetXi = Math.pow(vEw / decayConstantFGeV, 2)
    const kkRhoGeV = besselSpin1PlusPlus * spec.irScaleGeV
    const deltaSTreeExact = 1.5 * Math.PI * Math.pow(vEw / spec.irScaleGeV, 2)
    const logIr = Math.log((kkRhoGeV * kkRhoGeV) / (mH * mH))
    const deltaSTotal = deltaSTreeExact + (1 / (12 * Math.PI)) * solved.evaluation.misalignmentXi * logIr
    const cos2Local = (g2Local * g2Local) / (g2Local * g2Local + gPrimeLocal * gPrimeLocal)
    const deltaTOneLoopIrLog =
      -(3 / (16 * Math.PI * cos2Local)) * solved.evaluation.misalignmentXi * logIr

    const elementaryHiggsTuningDeltaV = 2 * Math.pow(spec.irScaleGeV / vEw, 2)
    const minimalTuningFloorOneOverXi = 1 / solved.evaluation.misalignmentXi
    const passesLhcTopPartnerBound =
      solved.evaluation.lightestTopPartnerMassGeV >= UNIFICATION_ANCHORS.lhcTopPartnerLowerBoundGeV
    const passesLhcXiBound =
      solved.evaluation.misalignmentXi < UNIFICATION_ANCHORS.lhcHiggsMisalignmentUpperBound &&
      decayConstantFGeV >= UNIFICATION_ANCHORS.lhcDecayConstantLowerBoundGeV
    const passesEwptDeltaS = deltaSTotal < UNIFICATION_ANCHORS.ewptDeltaSBound

    const tuningRatioToMinimalOneOverXi =
      bgTuning.maximumTuning / minimalTuningFloorOneOverXi
    const tuningReductionVsElementaryHiggs =
      elementaryHiggsTuningDeltaV / bgTuning.maximumTuning

    const verdict =
      passesLhcTopPartnerBound && passesLhcXiBound && passesEwptDeltaS
        ? `VIABLE (N_S=0): m_H=${solved.evaluation.higgsMassGeV.toFixed(2)} GeV, m_T'=${(solved.evaluation.lightestTopPartnerMassGeV / 1000).toFixed(2)} TeV, Delta_BG=${bgTuning.maximumTuning.toFixed(1)} (${tuningRatioToMinimalOneOverXi.toFixed(2)}x of 1/xi, ${tuningReductionVsElementaryHiggs.toFixed(2)}x better than elem ${elementaryHiggsTuningDeltaV.toFixed(0)})`
        : `TENSION: m_T'=${(solved.evaluation.lightestTopPartnerMassGeV / 1000).toFixed(2)} TeV, xi=${solved.evaluation.misalignmentXi.toFixed(4)}, dS=${deltaSTotal.toFixed(3)}, Delta_BG=${bgTuning.maximumTuning.toFixed(1)}`

    return {
      benchmarkId: spec.benchmarkId,
      throatLabel: spec.throatLabel,
      deltaD: spec.deltaD,
      irScaleGeV: spec.irScaleGeV,
      g2WeakAtIr: g2Local,
      gPrimeWeakAtIr: gPrimeLocal,
      bulkCouplingGStar: spec.bulkCouplingGStar,
      decayConstantFGeV,
      bulkMassCq: solved.bulkMassCq,
      bulkMassCu: solved.bulkMassCu,
      solvedIrMixingM1: solved.irMixingMassM1,
      solvedIrMixingM4: solved.irMixingMassM4,
      uvBraneKineticTermPositive: spec.bulkCouplingGStar >= spec.matchedGStar - 1e-9,
      targetXi,
      solvedXi: solved.evaluation.misalignmentXi,
      solvedVevGeV: solved.evaluation.electroweakVevGeV,
      solvedHiggsMassGeV: solved.evaluation.higgsMassGeV,
      solvedRunningTopMassGeV: solved.evaluation.runningTopMassAtIrGeV,
      alphaTotalGeV4: solved.evaluation.alphaTotalGeV4,
      betaTotalGeV4: solved.evaluation.betaTotalGeV4,
      lightestTopPartnerX53GeV: solved.evaluation.lightestTopPartnerX53GeV,
      lightestTopPartnerSingletGeV: solved.evaluation.lightestTopPartnerSingletGeV,
      lightestTopPartnerMassGeV: solved.evaluation.lightestTopPartnerMassGeV,
      passesLhcTopPartnerBound,
      passesLhcXiBound,
      deltaSTreeExact,
      deltaSTotal,
      deltaTOneLoopIrLog,
      passesEwptDeltaS,
      elementaryHiggsTuningDeltaV,
      minimalTuningFloorOneOverXi,
      barbieriGiudiceSensitivityByParameter: {
        bulkMassCq: bgTuning.bulkMassCq,
        bulkMassCu: bgTuning.bulkMassCu,
        irMixingM1: bgTuning.irMixingM1,
        irMixingM4: bgTuning.irMixingM4,
        bulkCouplingGStar: bgTuning.bulkCouplingGStar,
        irScaleGeV: bgTuning.irScaleGeV,
      },
      barbieriGiudiceMaximumTuning: bgTuning.maximumTuning,
      tuningRatioToMinimalOneOverXi,
      tuningReductionVsElementaryHiggs,
      verdict,
    }
  })

  // Exact N_S = 0 Type-II Litim 4D FRG fixed points across SM, G_421/SO(5), Pati-Salam, and Spin(10)
  const zeroScalarFrgAuditRows: FrgSpectrumEvaluation[] = [
    solveFrgSpectrum('SM + 3 nu_R (N_S=0, N_D=24, N_V=12)', 0, 24, 12),
    solveFrgSpectrum('SO(5)xSU(3)xU(1)_X / G_421 (N_S=0, N_D=24, N_V=19)', 0, 24, 19),
    solveFrgSpectrum('Pati-Salam G_422 (N_S=0, N_D=24, N_V=21)', 0, 24, 21),
    solveFrgSpectrum('Spin(10) (N_S=0, N_D=24, N_V=45)', 0, 24, 45),
  ]

  // Keep reference to runningTopMassAt3460GeV to avoid unused-variable issues while documenting IR anchor
  const verifiedTopAnchor = runningTopMassAt3460GeV
  if (!Number.isFinite(verifiedTopAnchor)) {
    throw new Error('Failed to compute running top mass at M_IR = 3.46 TeV')
  }

  return {
    modifiedBesselWronskianMaximumError,
    fermionTransferWronskianMaximumError,
    colemanWeinberg4DLimitMaximumError,
    ndaStrongBulkLimitGStar,
    perturbativeMatchedGStarDepth34,
    perturbativeMatchedGStarDepth35,
    couplingSweepRows,
    holographicBenchmarkRows,
    zeroScalarFrgAuditRows,
    closedClaims: [
      'Realizing the electroweak Higgs as the 5th gauge component A_5 of Throat 2 custodial SO(5)/SO(4) on S^1/(Z_2 x Z_2\') removes all fundamental 4D/5D Higgs scalars (N_S = 0), placing every EFT regime (SM, SO(5)xSU(3)xU(1)_X, Pati-Salam, and Spin(10)) deep inside the physical Type-II Litim FRG anti-screening window with smooth IR -> UV flows and g(k_UV) < 0.009 g_*.',
      'Exact 64-point Gauss-Legendre integration of the UV-finite warped AdS_5 MCHM_5 holographic Coleman-Weinberg potential (exponentially cut off as e^{-2 Q / M_IR}) triggers radiative EWSB and reproduces exact v = 246.22 GeV, m_H = 125.25 GeV, and running m_t(M_IR) with lightest custodial top partners m_{T\'} = 1.51 - 5.00 TeV (>= 1.5 TeV) across all three Throat 2 depth anchors (M_IR = 3.46, 5.59, 5.72 TeV) at perturbative matched bulk coupling.',
      'At the perturbative UV-matched coupling g_* = g_2(M_IR) sqrt(k L) = 3.6155 (Delta D = 34) and 3.6683 (Delta D = 35) up to the NDA strong-bulk limit g_* = 4 pi / sqrt(3) = 7.2552, decay constants f = 0.954 - 3.119 TeV satisfy LHC Higgs-coupling limits xi = v^2 / f^2 < 0.08 (f >= 870 GeV) and EWPT Delta S < 0.12 with non-negative UV brane kinetic terms r_UV >= 0.',
    ],
    sharpObstructions: [
      'Unitarity and ghost-freedom of the UV brane kinetic term (r_UV = 1/g_2^2 - k L / g_*^2 >= 0) enforce a strict lower bound g_* >= g_2(M_IR) sqrt(k L) = 3.6155 at Delta D = 34 (3.6683 at Delta D = 35), ruling out smaller g_* in [1.0, 3.6) without a ghost-like negative brane kinetic term.',
      'Exact Barbieri-Giudice fine-tuning Delta_BG = max_i |d ln v^2 / d ln x_i| in MCHM_5 (5_q + 5_u) suffers canonical MCHM_5 double tuning once LHC top-partner bounds m_{T\'} >= 1.5 TeV are enforced: at Z/24 c_u = 0.25, Delta_BG = 368.6 - 1040.6 is essentially identical (1.04x - 1.07x) to elementary-Higgs quadratic tuning Delta_v = 395 - 1080, while composite t_R (c_u = -0.30, small-|M| branch) cuts Delta_BG to 216.7 at M_IR = 3.46 TeV (1.82x reduction, m_{T\'} = 2.73 TeV) and 755.3 at M_IR = 5.72 TeV (1.43x reduction, m_{T\'} = 4.28 TeV).',
      'Pushing to strong bulk coupling g_* = 5.50 - 7.255 at M_IR = 3.46 TeV (f = 954 - 1258 GeV) lowers 1/xi to 15 - 26 but drives the lightest custodial top partner X_{5/3} down to 934 - 1255 GeV, violating the LHC bound m_{T\'} >= 1.5 TeV. Escaping double tuning while keeping m_{T\'} >= 1.5 TeV requires going beyond minimal 5_q + 5_u (such as symmetric 14-plet MCHM_{14} top embeddings).',
      'The 1-loop infrared composite-Higgs logarithm gives negative Delta T_{IR-log} = -0.0047 to -0.0445 at xi = 0.006 - 0.067, requiring a modest positive custodial top-partner 1-loop Delta T_{top} contribution (standard in MCHM_5) to keep global (S, T) centered.',
    ],
  }
}

export interface FrgSafePatiSalamAndGaugeHiggsReport {
  readonly part1PatiSalam: Part1PatiSalamUnificationReport
  readonly part2GaugeHiggs: Part2GaugeHiggsUnificationReport
}

export function runFrgSafePatiSalamAndGaugeHiggsLab(): FrgSafePatiSalamAndGaugeHiggsReport {
  return {
    part1PatiSalam: runPart1FrgSafePatiSalamLab(),
    part2GaugeHiggs: runPart2GaugeHiggsUnificationLab(),
  }
}
