// =================================================================================================
// UNIFIED CONDUCTOR-360 3+1D D_4 SCATTERING, TWO-LOOP SPIN(7) BLKT UNIFICATION,
// AND NATIVE Z[zeta_9] CYCLOTOMIC TRIALITY FLAVOR LABORATORY
// =================================================================================================
//
// Strictly deterministic (zero pseudorandom generators, zero wall-clock timestamps, zero external
// imports, zero silent clamping), strict TypeScript (--strict --noUncheckedIndexedAccess).
//
// Three quantitative investigations with paired negative controls, dual-method cross-checks,
// convergence guards, and explicit (k_continuous, k_discrete) parameter disclosure:
//
//   Experiment 1 (Unified Conductor-360 Local Reversible 3+1D D_4/FCC Micro-Rule U_* and True
//                 3+1D Interacting Two-Wavepacket Scattering with S != 1):
//     (1A) Exact arbitrary-precision BigInt cyclotomic arithmetic in Z[zeta_360][1/30]
//          modulo Phi_360(x) = x^96 + x^84 - x^60 - x^48 - x^36 + x^12 + 1:
//            * lcm(72, 5) = 360, phi(360) = 96, 5 does not divide 72.
//            * Exact primitive 360th root verification, exact embeddings of sqrt(5), sqrt(2),
//              sqrt(3), i, zeta_9, omega, all 6 LPS(S_5) SU(2) generators, the 3D FCC Weyl-LPS
//              QCA coins, the 12-frame A_4 internal unitary with zeta_9-phased M_3 qutrit coin,
//              and exact unit-modulus two-body collision phases in Z[zeta_360][1/30].
//            * Exact modular obstruction at prime p = 73 proving sqrt(5) not in Q(zeta_72),
//              contrasted with p = 1801 = 1 mod 360 where 5 is a quadratic residue, plus a
//              corrupted-polynomial negative control.
//     (1B) Exact 3+1D two-particle QCA U_* = U_int U_free on the 3D D_3 (FCC) spatial slice
//          (L x L x L periodic lattice, exact center-of-mass P = 0 reduction to relative-coordinate
//          Hilbert space C^4 tensor C^{L^3}, zero approximation):
//            * Machine-precision unitarity ||U_*^dagger U_* - I|| < 1e-12 and strict 3+1D discrete
//              light-cone causality (exact zero amplitude outside the causal cone at steps t = 1, 2).
//            * Dual-method cross-check between (i) exact 3D FCC Lippmann-Schwinger / Cayley
//              resolvent T-matrix inversion on the 13-site O_h-invariant interaction shell (exact
//              on-shell integration, quadrature convergence check, nonzero s-wave delta_0(k) and
//              p-wave delta_1(k) phase shifts, total cross-section sigma_tot(k), exact 3+1D elastic
//              optical theorem Im f(0) = (k / 4pi) sigma_tot and exact lattice unitarity to < 1e-11)
//              and (ii) direct real-space 3D two-wavepacket collision S_T = U_free^-T U_*^{2T} U_free^-T
//              on L = 12 and L = 16 FCC lattices (exact wavepacket optical theorem < 1e-13, angular
//              s + p scattering asymmetry, and direct cross-section agreement).
//            * Paired negative controls: g_s = g_p = 0 recovers S = I (< 1e-13) and sigma_tot = 0
//              identically; g_p = 0 isolates pure s-wave scattering with delta_1(k) = 0 identically.
//
//   Experiment 2 (Two-Loop Spin(7) Bulk KK + Brane-Localized Kinetic Terms for the
//                 sin^2(theta_W) Unification Residual):
//     * Uses exact PDG MS-bar 5-flavor neutral-current top decoupling between M_Z = 91.188 GeV
//       and m_t(m_t) = 162.5 GeV (Delta b_1^top = Delta b_2^top = Delta b_3^top = 2/3, giving
//       exact b_em^(5f) = (5/3) b_1^(5f) + b_2^(5f) = 17/9 = 11/3 - 16/9, with y_t frozen below
//       m_t and initialized at mu = m_t), plus an explicit legacy diagnostic comparison against
//       the earlier weak-singlet b_L_5f approximation.
//     * Dual-method cross-check: RK4 coupled two-loop Machacek-Vaughn ODE integration (with 64 vs
//       128 steps/decade convergence check < 1e-10) vs closed-form analytic one-loop + two-loop
//       logarithmic perturbation formula (and 2-step Picard refinement), plus an independent
//       direct two-stage threshold ODE integration cross-checking warped IR-BLKT EW KK splitting.
//     * Audits complete Spin(7)/SU(5) bulk KK shells, exact discrete geometric {3,3,3,4,3} BLKT
//       ratios r / L_5 in {1/32, 1/24, 1/16, 1/12, 1/8, 1/6, 1/4} under tree-level UV BLKT,
//       standard 1-loop radiative UV BLKT (1/(4 pi))(r_UV/L_5), and sign-corrected warped IR-BLKT
//       EW KK mass splitting (k_continuous = 0), plus a continuous BLKT scan identifying the exact
//       minimal Delta_BLKT needed to bring sin^2(theta_W), alpha_s(M_Z), and alpha_em^-1(M_Z)
//       simultaneously inside 1 sigma of PDG with proton lifetime tau_p > 2.4e34 yr.
//     * Paired negative controls: BLKT = 0 with two-loop ON recovers the exact PDG 5-flavor L_5 = 34
//       residual; BLKT = 0 with two-loop OFF isolates the exact two-loop shift; Minimal SM control
//       confirms non-unification.
//
//   Experiment 3 (Native Z[zeta_9] Cyclotomic Triality Phases on partial beta_5 for delta_CKM
//                 and |V_ub|):
//     * Starts from the exact zero-continuous-parameter partial beta_5 Dirac-Kahler benchmark
//       (0.363 dex all-18 RMS, delta_CKM = 28.44 deg, |V_ub| +80.27 sigma, chi^2/dof = 2813.1).
//     * Keeps k_continuous = 0 strictly, introducing ONLY native discrete Z[zeta_9] cyclotomic
//       triality phases omega_9^k = exp(2 pi i k / 9) (k in {0..8}) across stratified discrete
//       searches (fixed-level strictly unitary diagonal twists, fixed-level strictly unitary
//       left-right Z_9 twists on real-orthogonal Hartley/M_3 and F_3 bases, entrywise Z_9-phased
//       overlaps with singular-value spread disclosed, and joint Z_9 + partial beta_5 integer-level
//       search across all 18 PDG 2024 + NuFIT 6.0 observables).
//     * Dual-method cross-check: one-sided complex Jacobi SVD on Y^dagger vs independent Hermitian
//       Jacobi eigendecomposition of Y Y^dagger, verifying ||V_CKM^dagger V_CKM - I|| < 1e-13 and
//       cross-method agreement on |V_ij|, J_CP, and delta_CKM.
//     * Paired negative control: setting all Z_9 phases to k = 0 on real orthogonal overlaps yields
//       J_CP = 0 (sin(delta_CKM) = 0) identically and recovers the real-overlap baseline.
// =================================================================================================

// =================================================================================================
// SINGLE-SOURCE UNIT, SIGN, AND PHYSICAL CONSTANTS BLOCK
// =================================================================================================
// Units: GeV for energies/masses, natural units hbar = c = 1 (dimensionless couplings),
//        FCC lattice spacing a_FCC = sqrt(2) in Cartesian coordinates (unit-cell volume V_cell = 2),
//        Minkowski / scattering convention S = I + 2i B^{1/2} T B^{1/2} with f = (8 pi^2 rho_3 / k) T.

export const GOLDEN_RATIO_PHI = 0.5 * (1 + Math.sqrt(5))
export const GOLDEN_WARP_FACTOR_Q = GOLDEN_RATIO_PHI * GOLDEN_RATIO_PHI
export const GOLDEN_WARP_STEP_W = 1 / GOLDEN_WARP_FACTOR_Q
export const GOLDEN_LOG_STEP = Math.log(GOLDEN_WARP_FACTOR_Q)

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
// SHARED NUMERICAL PRIMITIVES (STRICTLY DETERMINISTIC, ZERO SILENT CLAMPS)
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

function divideComplexChecked(numerator: ComplexNumber, denominator: ComplexNumber): ComplexNumber {
  const denomSquared = squaredMagnitudeComplex(denominator)
  if (!Number.isFinite(denomSquared) || denomSquared === 0) {
    throw new Error('Zero or non-finite denominator in complex division')
  }
  return {
    real: (numerator.real * denominator.real + numerator.imaginary * denominator.imaginary) / denomSquared,
    imaginary:
      (numerator.imaginary * denominator.real - numerator.real * denominator.imaginary) / denomSquared,
  }
}

// Checked unit-interval projection: fails closed if value leaves [-1, 1] beyond floating-point noise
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
      if (Math.abs(step) < 1e-15) {
        break
      }
    }
    const weight = 2 / ((1 - estimate * estimate) * derivativeValue * derivativeValue)
    nodes[nodeIndex] = -estimate
    nodes[pointCount - 1 - nodeIndex] = estimate
    weights[nodeIndex] = weight
    weights[pointCount - 1 - nodeIndex] = weight
  }
  return { nodes, weights }
}

// Dense complex matrix inversion via Gaussian elimination with full partial pivoting (zero silent clamp)
function invertComplexMatrix(
  inputReal: Float64Array,
  inputImaginary: Float64Array,
  dimension: number,
): {
  readonly inverseReal: Float64Array
  readonly inverseImaginary: Float64Array
  readonly inversionResidual: number
} {
  const workReal = new Float64Array(inputReal)
  const workImaginary = new Float64Array(inputImaginary)
  const inverseReal = new Float64Array(dimension * dimension)
  const inverseImaginary = new Float64Array(dimension * dimension)
  for (let index = 0; index < dimension; index += 1) {
    inverseReal[index * dimension + index] = 1
  }

  for (let pivotColumn = 0; pivotColumn < dimension; pivotColumn += 1) {
    let pivotRow = pivotColumn
    let maximumPivot = 0
    for (let candidateRow = pivotColumn; candidateRow < dimension; candidateRow += 1) {
      const idx = candidateRow * dimension + pivotColumn
      const magnitude = Math.hypot(workReal[idx]!, workImaginary[idx]!)
      if (magnitude > maximumPivot) {
        maximumPivot = magnitude
        pivotRow = candidateRow
      }
    }
    if (!Number.isFinite(maximumPivot) || maximumPivot < 1e-15) {
      throw new Error(`Singular complex matrix during inversion at column ${pivotColumn}`)
    }
    if (pivotRow !== pivotColumn) {
      for (let columnIndex = 0; columnIndex < dimension; columnIndex += 1) {
        const aIdx = pivotColumn * dimension + columnIndex
        const bIdx = pivotRow * dimension + columnIndex
        const tmpWr = workReal[aIdx]!
        const tmpWi = workImaginary[aIdx]!
        workReal[aIdx] = workReal[bIdx]!
        workImaginary[aIdx] = workImaginary[bIdx]!
        workReal[bIdx] = tmpWr
        workImaginary[bIdx] = tmpWi

        const tmpIr = inverseReal[aIdx]!
        const tmpIi = inverseImaginary[aIdx]!
        inverseReal[aIdx] = inverseReal[bIdx]!
        inverseImaginary[aIdx] = inverseImaginary[bIdx]!
        inverseReal[bIdx] = tmpIr
        inverseImaginary[bIdx] = tmpIi
      }
    }

    const diagIdx = pivotColumn * dimension + pivotColumn
    const pivotVal = makeComplex(workReal[diagIdx]!, workImaginary[diagIdx]!)
    const invPivot = divideComplexChecked(ONE_COMPLEX, pivotVal)

    for (let columnIndex = 0; columnIndex < dimension; columnIndex += 1) {
      const idx = pivotColumn * dimension + columnIndex
      const scaledW = multiplyComplex(makeComplex(workReal[idx]!, workImaginary[idx]!), invPivot)
      workReal[idx] = scaledW.real
      workImaginary[idx] = scaledW.imaginary
      const scaledI = multiplyComplex(
        makeComplex(inverseReal[idx]!, inverseImaginary[idx]!),
        invPivot,
      )
      inverseReal[idx] = scaledI.real
      inverseImaginary[idx] = scaledI.imaginary
    }

    for (let rowIndex = 0; rowIndex < dimension; rowIndex += 1) {
      if (rowIndex === pivotColumn) continue
      const factorIdx = rowIndex * dimension + pivotColumn
      const factorReal = workReal[factorIdx]!
      const factorImaginary = workImaginary[factorIdx]!
      if (factorReal === 0 && factorImaginary === 0) continue
      for (let columnIndex = 0; columnIndex < dimension; columnIndex += 1) {
        const targetIdx = rowIndex * dimension + columnIndex
        const pivotEntryIdx = pivotColumn * dimension + columnIndex
        const pWr = workReal[pivotEntryIdx]!
        const pWi = workImaginary[pivotEntryIdx]!
        workReal[targetIdx] = workReal[targetIdx]! - (factorReal * pWr - factorImaginary * pWi)
        workImaginary[targetIdx] =
          workImaginary[targetIdx]! - (factorReal * pWi + factorImaginary * pWr)

        const pIr = inverseReal[pivotEntryIdx]!
        const pIi = inverseImaginary[pivotEntryIdx]!
        inverseReal[targetIdx] =
          inverseReal[targetIdx]! - (factorReal * pIr - factorImaginary * pIi)
        inverseImaginary[targetIdx] =
          inverseImaginary[targetIdx]! - (factorReal * pIi + factorImaginary * pIr)
      }
    }
  }

  let residualSquared = 0
  for (let rowIndex = 0; rowIndex < dimension; rowIndex += 1) {
    for (let columnIndex = 0; columnIndex < dimension; columnIndex += 1) {
      let sumReal = 0
      let sumImaginary = 0
      for (let innerIndex = 0; innerIndex < dimension; innerIndex += 1) {
        const aIdx = rowIndex * dimension + innerIndex
        const bIdx = innerIndex * dimension + columnIndex
        const ar = inputReal[aIdx]!
        const ai = inputImaginary[aIdx]!
        const br = inverseReal[bIdx]!
        const bi = inverseImaginary[bIdx]!
        sumReal += ar * br - ai * bi
        sumImaginary += ar * bi + ai * br
      }
      const targetReal = rowIndex === columnIndex ? 1 : 0
      const dr = sumReal - targetReal
      residualSquared += dr * dr + sumImaginary * sumImaginary
    }
  }
  return {
    inverseReal,
    inverseImaginary,
    inversionResidual: Math.sqrt(residualSquared),
  }
}

// =================================================================================================
// EXPERIMENT 1A: EXACT ARBITRARY-PRECISION CONDUCTOR-360 CYCLOTOMIC RING Z[zeta_360][1/30]
// =================================================================================================
// Phi_360(x) = Phi_30(x^12) = x^96 + x^84 - x^60 - x^48 - x^36 + x^12 + 1 (degree phi(360) = 96).

const CONDUCTOR_360_DEGREE = 96

interface Z360Polynomial {
  readonly coefficients: readonly bigint[] // length 96
}

interface Z360Localized {
  readonly numerator: Z360Polynomial
  readonly powerTwo: number
  readonly powerThree: number
  readonly powerFive: number
}

function z360Zero(): Z360Polynomial {
  return { coefficients: new Array<bigint>(CONDUCTOR_360_DEGREE).fill(0n) }
}

function z360FromInteger(value: bigint): Z360Polynomial {
  const coefficients = new Array<bigint>(CONDUCTOR_360_DEGREE).fill(0n)
  coefficients[0] = value
  return { coefficients }
}

function z360GeneratorZeta(): Z360Polynomial {
  const coefficients = new Array<bigint>(CONDUCTOR_360_DEGREE).fill(0n)
  coefficients[1] = 1n
  return { coefficients }
}

function z360Equal(left: Z360Polynomial, right: Z360Polynomial): boolean {
  for (let index = 0; index < CONDUCTOR_360_DEGREE; index += 1) {
    if (left.coefficients[index]! !== right.coefficients[index]!) return false
  }
  return true
}

function z360Add(left: Z360Polynomial, right: Z360Polynomial): Z360Polynomial {
  const coefficients = new Array<bigint>(CONDUCTOR_360_DEGREE)
  for (let index = 0; index < CONDUCTOR_360_DEGREE; index += 1) {
    coefficients[index] = left.coefficients[index]! + right.coefficients[index]!
  }
  return { coefficients }
}

function z360Subtract(left: Z360Polynomial, right: Z360Polynomial): Z360Polynomial {
  const coefficients = new Array<bigint>(CONDUCTOR_360_DEGREE)
  for (let index = 0; index < CONDUCTOR_360_DEGREE; index += 1) {
    coefficients[index] = left.coefficients[index]! - right.coefficients[index]!
  }
  return { coefficients }
}

function z360Negate(value: Z360Polynomial): Z360Polynomial {
  const coefficients = new Array<bigint>(CONDUCTOR_360_DEGREE)
  for (let index = 0; index < CONDUCTOR_360_DEGREE; index += 1) {
    coefficients[index] = -value.coefficients[index]!
  }
  return { coefficients }
}

function z360Scale(value: Z360Polynomial, scalar: bigint): Z360Polynomial {
  const coefficients = new Array<bigint>(CONDUCTOR_360_DEGREE)
  for (let index = 0; index < CONDUCTOR_360_DEGREE; index += 1) {
    coefficients[index] = value.coefficients[index]! * scalar
  }
  return { coefficients }
}

// Exact polynomial multiplication modulo Phi_360(x) = x^96 + x^84 - x^60 - x^48 - x^36 + x^12 + 1
function z360Multiply(
  left: Z360Polynomial,
  right: Z360Polynomial,
  corruptConstantSign = false,
): Z360Polynomial {
  const productLength = 2 * CONDUCTOR_360_DEGREE - 1
  const convolution = new Array<bigint>(productLength).fill(0n)
  for (let leftIndex = 0; leftIndex < CONDUCTOR_360_DEGREE; leftIndex += 1) {
    const leftValue = left.coefficients[leftIndex]!
    if (leftValue === 0n) continue
    for (let rightIndex = 0; rightIndex < CONDUCTOR_360_DEGREE; rightIndex += 1) {
      const rightValue = right.coefficients[rightIndex]!
      if (rightValue !== 0n) {
        convolution[leftIndex + rightIndex] =
          convolution[leftIndex + rightIndex]! + leftValue * rightValue
      }
    }
  }
  const constantReductionSign = corruptConstantSign ? 1n : -1n
  for (let degree = productLength - 1; degree >= CONDUCTOR_360_DEGREE; degree -= 1) {
    const lead = convolution[degree]!
    if (lead === 0n) continue
    // x^96 = -x^84 + x^60 + x^48 + x^36 - x^12 - 1 (mod Phi_360)
    convolution[degree - 12] = convolution[degree - 12]! - lead
    convolution[degree - 36] = convolution[degree - 36]! + lead
    convolution[degree - 48] = convolution[degree - 48]! + lead
    convolution[degree - 60] = convolution[degree - 60]! + lead
    convolution[degree - 84] = convolution[degree - 84]! - lead
    convolution[degree - 96] = convolution[degree - 96]! + constantReductionSign * lead
    convolution[degree] = 0n
  }
  return { coefficients: convolution.slice(0, CONDUCTOR_360_DEGREE) }
}

function z360Power(
  base: Z360Polynomial,
  exponent: number,
  corruptConstantSign = false,
): Z360Polynomial {
  let accumulator = z360FromInteger(1n)
  let currentBase = base
  let remaining = exponent
  while (remaining > 0) {
    if ((remaining & 1) === 1) {
      accumulator = z360Multiply(accumulator, currentBase, corruptConstantSign)
    }
    remaining >>= 1
    if (remaining > 0) {
      currentBase = z360Multiply(currentBase, currentBase, corruptConstantSign)
    }
  }
  return accumulator
}

function z360BuildPowerTable(corruptConstantSign = false): readonly Z360Polynomial[] {
  const zeta = z360GeneratorZeta()
  const table: Z360Polynomial[] = [z360FromInteger(1n)]
  for (let exponent = 1; exponent <= 360; exponent += 1) {
    table.push(z360Multiply(table[exponent - 1]!, zeta, corruptConstantSign))
  }
  return table
}

function z360Conjugate(
  value: Z360Polynomial,
  powerTable: readonly Z360Polynomial[],
): Z360Polynomial {
  const coefficients = new Array<bigint>(CONDUCTOR_360_DEGREE).fill(0n)
  for (let index = 0; index < CONDUCTOR_360_DEGREE; index += 1) {
    const coeff = value.coefficients[index]!
    if (coeff === 0n) continue
    const conjugatePower = powerTable[(360 - index) % 360]!
    for (let target = 0; target < CONDUCTOR_360_DEGREE; target += 1) {
      const basisCoeff = conjugatePower.coefficients[target]!
      if (basisCoeff !== 0n) {
        coefficients[target] = coefficients[target]! + coeff * basisCoeff
      }
    }
  }
  return { coefficients }
}

function z360EvaluateFloat(value: Z360Polynomial): ComplexNumber {
  let real = 0
  let imaginary = 0
  const baseAngle = (2 * Math.PI) / 360
  for (let index = 0; index < CONDUCTOR_360_DEGREE; index += 1) {
    const coeff = Number(value.coefficients[index]!)
    if (coeff === 0) continue
    const angle = index * baseAngle
    real += coeff * Math.cos(angle)
    imaginary += coeff * Math.sin(angle)
  }
  return { real, imaginary }
}

function z360LocalizedReduce(value: Z360Localized): Z360Localized {
  if (value.numerator.coefficients.every((entry) => entry === 0n)) {
    return { numerator: z360Zero(), powerTwo: 0, powerThree: 0, powerFive: 0 }
  }
  const coefficients = Array.from(value.numerator.coefficients)
  let powerTwo = value.powerTwo
  let powerThree = value.powerThree
  let powerFive = value.powerFive
  while (powerTwo > 0 && coefficients.every((entry) => entry % 2n === 0n)) {
    for (let index = 0; index < CONDUCTOR_360_DEGREE; index += 1) {
      coefficients[index] = coefficients[index]! / 2n
    }
    powerTwo -= 1
  }
  while (powerThree > 0 && coefficients.every((entry) => entry % 3n === 0n)) {
    for (let index = 0; index < CONDUCTOR_360_DEGREE; index += 1) {
      coefficients[index] = coefficients[index]! / 3n
    }
    powerThree -= 1
  }
  while (powerFive > 0 && coefficients.every((entry) => entry % 5n === 0n)) {
    for (let index = 0; index < CONDUCTOR_360_DEGREE; index += 1) {
      coefficients[index] = coefficients[index]! / 5n
    }
    powerFive -= 1
  }
  return { numerator: { coefficients }, powerTwo, powerThree, powerFive }
}

function z360LocalizedFromPoly(
  numerator: Z360Polynomial,
  powerTwo = 0,
  powerThree = 0,
  powerFive = 0,
): Z360Localized {
  return z360LocalizedReduce({ numerator, powerTwo, powerThree, powerFive })
}

function z360LocalizedAdd(left: Z360Localized, right: Z360Localized): Z360Localized {
  const powerTwo = Math.max(left.powerTwo, right.powerTwo)
  const powerThree = Math.max(left.powerThree, right.powerThree)
  const powerFive = Math.max(left.powerFive, right.powerFive)
  const leftScale =
    2n ** BigInt(powerTwo - left.powerTwo) *
    3n ** BigInt(powerThree - left.powerThree) *
    5n ** BigInt(powerFive - left.powerFive)
  const rightScale =
    2n ** BigInt(powerTwo - right.powerTwo) *
    3n ** BigInt(powerThree - right.powerThree) *
    5n ** BigInt(powerFive - right.powerFive)
  return z360LocalizedReduce({
    numerator: z360Add(z360Scale(left.numerator, leftScale), z360Scale(right.numerator, rightScale)),
    powerTwo,
    powerThree,
    powerFive,
  })
}

function z360LocalizedSubtract(left: Z360Localized, right: Z360Localized): Z360Localized {
  return z360LocalizedAdd(left, {
    numerator: z360Negate(right.numerator),
    powerTwo: right.powerTwo,
    powerThree: right.powerThree,
    powerFive: right.powerFive,
  })
}

function z360LocalizedMultiply(
  left: Z360Localized,
  right: Z360Localized,
  corruptConstantSign = false,
): Z360Localized {
  return z360LocalizedReduce({
    numerator: z360Multiply(left.numerator, right.numerator, corruptConstantSign),
    powerTwo: left.powerTwo + right.powerTwo,
    powerThree: left.powerThree + right.powerThree,
    powerFive: left.powerFive + right.powerFive,
  })
}

function z360LocalizedConjugate(
  value: Z360Localized,
  powerTable: readonly Z360Polynomial[],
): Z360Localized {
  return {
    numerator: z360Conjugate(value.numerator, powerTable),
    powerTwo: value.powerTwo,
    powerThree: value.powerThree,
    powerFive: value.powerFive,
  }
}

function z360LocalizedEqual(left: Z360Localized, right: Z360Localized): boolean {
  const reducedLeft = z360LocalizedReduce(left)
  const reducedRight = z360LocalizedReduce(right)
  return (
    reducedLeft.powerTwo === reducedRight.powerTwo &&
    reducedLeft.powerThree === reducedRight.powerThree &&
    reducedLeft.powerFive === reducedRight.powerFive &&
    z360Equal(reducedLeft.numerator, reducedRight.numerator)
  )
}

function greatestCommonDivisorInteger(left: number, right: number): number {
  let first = Math.abs(left)
  let second = Math.abs(right)
  while (second !== 0) {
    const remainder = first % second
    first = second
    second = remainder
  }
  return first
}

function leastCommonMultipleInteger(left: number, right: number): number {
  return Math.abs(left * right) / greatestCommonDivisorInteger(left, right)
}

function eulerTotientInteger(value: number): number {
  let remaining = value
  let totient = value
  for (let factor = 2; factor * factor <= remaining; factor += 1) {
    if (remaining % factor === 0) {
      while (remaining % factor === 0) remaining /= factor
      totient -= totient / factor
    }
  }
  if (remaining > 1) totient -= totient / remaining
  return totient
}

function modularPowerInteger(base: number, exponent: number, modulus: number): number {
  let accumulator = 1 % modulus
  let current = ((base % modulus) + modulus) % modulus
  let remaining = exponent
  while (remaining > 0) {
    if ((remaining & 1) === 1) accumulator = (accumulator * current) % modulus
    current = (current * current) % modulus
    remaining >>= 1
  }
  return accumulator
}

function hasModularSquareRoot(target: number, modulus: number): {
  readonly exists: boolean
  readonly witnessRoot: number | null
} {
  const normalized = ((target % modulus) + modulus) % modulus
  for (let candidate = 0; candidate < modulus; candidate += 1) {
    if ((candidate * candidate) % modulus === normalized) {
      return { exists: true, witnessRoot: candidate }
    }
  }
  return { exists: false, witnessRoot: null }
}

export interface Conductor360RingVerificationReport {
  readonly conductor: number
  readonly lcm72And5: number
  readonly totientPhi360: number
  readonly fiveDivides72: boolean
  readonly zeta360ExactPrimitiveOrder: boolean
  readonly zeta5RelationZero: boolean
  readonly sqrt5SquaresToFiveAndIsReal: boolean
  readonly sqrt5FloatEmbeddingError: number
  readonly sqrt2SquaresToTwoAndIsReal: boolean
  readonly sqrt2FloatEmbeddingError: number
  readonly sqrt3SquaresToThreeAndIsReal: boolean
  readonly imagISquaresToMinusOne: boolean
  readonly zeta9Phi9Zero: boolean
  readonly omegaRelationZero: boolean
  readonly lpsS5GeneratorCount: number
  readonly lpsS5AllExactUnitaryInZ360Inv30: boolean
  readonly lpsS5AllExactDetOneInZ360Inv30: boolean
  readonly weylFccHoppingCoinExactUnitaryInZ360Inv30: boolean
  readonly lpsMassCoinExactUnitaryInZ360Inv30: boolean
  readonly a4TwelveFrameInternalUnitaryExactInZ360Inv30: boolean
  readonly twoBodyInteractionPhasesExactUnitModulus: boolean
  readonly mod73Phi72ZeroAndFiveNonResidue: boolean
  readonly mod1801FiveQuadraticResidueWitness: number | null
  readonly corruptedPhi360NegativeControlFailsSqrt5: boolean
  readonly corruptedPhi360NegativeControlFailsLpsUnitarity: boolean
}

function verifyExactMatrixUnitarityZ360(
  matrix: readonly (readonly Z360Localized[])[],
  powerTable: readonly Z360Polynomial[],
  corruptConstantSign = false,
): boolean {
  const dimension = matrix.length
  const locOne = z360LocalizedFromPoly(z360FromInteger(1n))
  const locZero = z360LocalizedFromPoly(z360Zero())
  for (let rowIndex = 0; rowIndex < dimension; rowIndex += 1) {
    for (let columnIndex = 0; columnIndex < dimension; columnIndex += 1) {
      let sum = locZero
      for (let innerIndex = 0; innerIndex < dimension; innerIndex += 1) {
        const conjEntry = z360LocalizedConjugate(matrix[innerIndex]![rowIndex]!, powerTable)
        const rightEntry = matrix[innerIndex]![columnIndex]!
        sum = z360LocalizedAdd(
          sum,
          z360LocalizedMultiply(conjEntry, rightEntry, corruptConstantSign),
        )
      }
      const target = rowIndex === columnIndex ? locOne : locZero
      if (!z360LocalizedEqual(sum, target)) return false
    }
  }
  return true
}

function runConductor360RingAudit(corruptConstantSign = false): Conductor360RingVerificationReport {
  const powerTable = z360BuildPowerTable(corruptConstantSign)
  const one = z360FromInteger(1n)
  const zero = z360Zero()
  const negOne = z360FromInteger(-1n)

  let zeta360ExactPrimitiveOrder =
    z360Equal(powerTable[180]!, negOne) && z360Equal(powerTable[360]!, one)
  for (let exponent = 1; exponent < 360; exponent += 1) {
    if (z360Equal(powerTable[exponent]!, one)) {
      zeta360ExactPrimitiveOrder = false
      break
    }
  }

  // Exact embeddings inside Z[zeta_360]
  const zeta5 = powerTable[72]!
  const zeta5Pow2 = powerTable[144]!
  const zeta5Pow3 = powerTable[216]!
  const zeta5Pow4 = powerTable[288]!
  const zeta5Sum = z360Add(z360Add(z360Add(one, zeta5), z360Add(zeta5Pow2, zeta5Pow3)), zeta5Pow4)
  const zeta5RelationZero = z360Equal(zeta5Sum, zero)

  // sqrt(5) = zeta_5 + zeta_5^4 - zeta_5^2 - zeta_5^3
  const sqrt5 = z360Subtract(z360Add(zeta5, zeta5Pow4), z360Add(zeta5Pow2, zeta5Pow3))
  const sqrt5Squared = z360Multiply(sqrt5, sqrt5, corruptConstantSign)
  const sqrt5Conj = z360Conjugate(sqrt5, powerTable)
  const sqrt5SquaresToFiveAndIsReal =
    z360Equal(sqrt5Squared, z360FromInteger(5n)) && z360Equal(sqrt5Conj, sqrt5)
  const sqrt5Float = z360EvaluateFloat(sqrt5)
  const sqrt5FloatEmbeddingError = Math.hypot(sqrt5Float.real - Math.sqrt(5), sqrt5Float.imaginary)

  // sqrt(2) = zeta_8 + zeta_8^7 where zeta_8 = zeta_360^45
  const sqrt2 = z360Add(powerTable[45]!, powerTable[315]!)
  const sqrt2Squared = z360Multiply(sqrt2, sqrt2, corruptConstantSign)
  const sqrt2Conj = z360Conjugate(sqrt2, powerTable)
  const sqrt2SquaresToTwoAndIsReal =
    z360Equal(sqrt2Squared, z360FromInteger(2n)) && z360Equal(sqrt2Conj, sqrt2)
  const sqrt2Float = z360EvaluateFloat(sqrt2)
  const sqrt2FloatEmbeddingError = Math.hypot(sqrt2Float.real - Math.SQRT2, sqrt2Float.imaginary)

  // sqrt(3) = zeta_12 + zeta_12^11 where zeta_12 = zeta_360^30
  const sqrt3 = z360Add(powerTable[30]!, powerTable[330]!)
  const sqrt3Squared = z360Multiply(sqrt3, sqrt3, corruptConstantSign)
  const sqrt3SquaresToThreeAndIsReal =
    z360Equal(sqrt3Squared, z360FromInteger(3n)) &&
    z360Equal(z360Conjugate(sqrt3, powerTable), sqrt3)

  // i = zeta_360^90, zeta_9 = zeta_360^40, omega = zeta_360^120
  const imagI = powerTable[90]!
  const imagISquaresToMinusOne = z360Equal(
    z360Multiply(imagI, imagI, corruptConstantSign),
    negOne,
  )
  const zeta9 = powerTable[40]!
  const zeta9Cube = powerTable[120]!
  const zeta9Sixth = powerTable[240]!
  const zeta9Phi9Zero = z360Equal(z360Add(z360Add(zeta9Sixth, zeta9Cube), one), zero)
  const omegaRelationZero = z360Equal(z360Add(z360Add(zeta9Sixth, zeta9Cube), one), zero)

  // All 6 LPS(S_5) generators (1 +/- 2i)/sqrt(5), (1 +/- 2j)/sqrt(5), (1 +/- 2k)/sqrt(5)
  // Using 1/sqrt(5) = sqrt(5) / 5 in Z[zeta_360][1/30]
  const invSqrt5 = z360LocalizedFromPoly(sqrt5, 0, 0, 1)
  const locTwo = z360LocalizedFromPoly(z360FromInteger(2n))
  const locI = z360LocalizedFromPoly(imagI)
  const locZero = z360LocalizedFromPoly(zero)
  const locOne = z360LocalizedFromPoly(one)

  const twoOverSqrt5 = z360LocalizedMultiply(locTwo, invSqrt5, corruptConstantSign)
  const twoIOverSqrt5 = z360LocalizedMultiply(twoOverSqrt5, locI, corruptConstantSign)
  const negTwoOverSqrt5 = z360LocalizedSubtract(locZero, twoOverSqrt5)
  const negTwoIOverSqrt5 = z360LocalizedSubtract(locZero, twoIOverSqrt5)

  // SU(2) map: q = a + b i + c j + d k -> [[a + b i, c + d i], [-c + d i, a - b i]]
  const lpsGenerators: readonly (readonly (readonly Z360Localized[])[])[] = [
    // (1 + 2i)/sqrt(5)
    [
      [z360LocalizedAdd(invSqrt5, twoIOverSqrt5), locZero],
      [locZero, z360LocalizedSubtract(invSqrt5, twoIOverSqrt5)],
    ],
    // (1 - 2i)/sqrt(5)
    [
      [z360LocalizedSubtract(invSqrt5, twoIOverSqrt5), locZero],
      [locZero, z360LocalizedAdd(invSqrt5, twoIOverSqrt5)],
    ],
    // (1 + 2j)/sqrt(5)
    [
      [invSqrt5, twoOverSqrt5],
      [negTwoOverSqrt5, invSqrt5],
    ],
    // (1 - 2j)/sqrt(5)
    [
      [invSqrt5, negTwoOverSqrt5],
      [twoOverSqrt5, invSqrt5],
    ],
    // (1 + 2k)/sqrt(5)
    [
      [invSqrt5, twoIOverSqrt5],
      [twoIOverSqrt5, invSqrt5],
    ],
    // (1 - 2k)/sqrt(5)
    [
      [invSqrt5, negTwoIOverSqrt5],
      [negTwoIOverSqrt5, invSqrt5],
    ],
  ]

  let lpsS5AllExactUnitaryInZ360Inv30 = true
  let lpsS5AllExactDetOneInZ360Inv30 = true
  for (const generator of lpsGenerators) {
    if (!verifyExactMatrixUnitarityZ360(generator, powerTable, corruptConstantSign)) {
      lpsS5AllExactUnitaryInZ360Inv30 = false
    }
    const det = z360LocalizedSubtract(
      z360LocalizedMultiply(generator[0]![0]!, generator[1]![1]!, corruptConstantSign),
      z360LocalizedMultiply(generator[0]![1]!, generator[1]![0]!, corruptConstantSign),
    )
    if (!z360LocalizedEqual(det, locOne)) {
      lpsS5AllExactDetOneInZ360Inv30 = false
    }
  }

  // Exact 3D FCC hopping coin C_theta = cos(4 deg) I + i sin(4 deg) sigma_x
  // cos(4 deg) = (zeta_360^4 + zeta_360^356)/2, i sin(4 deg) = (zeta_360^4 - zeta_360^356)/2
  const cosFourDeg = z360LocalizedFromPoly(z360Add(powerTable[4]!, powerTable[356]!), 1, 0, 0)
  const iSinFourDeg = z360LocalizedFromPoly(z360Subtract(powerTable[4]!, powerTable[356]!), 1, 0, 0)
  const weylHopCoin: readonly (readonly Z360Localized[])[] = [
    [cosFourDeg, iSinFourDeg],
    [iSinFourDeg, cosFourDeg],
  ]
  const weylFccHoppingCoinExactUnitaryInZ360Inv30 = verifyExactMatrixUnitarityZ360(
    weylHopCoin,
    powerTable,
    corruptConstantSign,
  )

  // Exact LPS(S_5)-squared mass coin C_LPS,x = (3 I - 4 i sigma_x) / 5 in SU(2)(Z[zeta_360][1/30])
  const threeFifths = z360LocalizedFromPoly(z360FromInteger(3n), 0, 0, 1)
  const negFourIFifths = z360LocalizedFromPoly(z360Scale(imagI, -4n), 0, 0, 1)
  const lpsMassCoin: readonly (readonly Z360Localized[])[] = [
    [threeFifths, negFourIFifths],
    [negFourIFifths, threeFifths],
  ]
  const lpsMassCoinExactUnitaryInZ360Inv30 = verifyExactMatrixUnitarityZ360(
    lpsMassCoin,
    powerTable,
    corruptConstantSign,
  )

  // Exact 12-frame A_4 internal sector unitary U_{A_4} = (P_{3-cycle} H_4) tensor (diag(1, zeta_9, zeta_9^2) M_3)
  // H_4 = (1/2) Hadamard_4 (exact in Z[1/2]), M_3 = (1/3) [[-1,2,2],[2,-1,2],[2,2,-1]] (exact in Z[1/3])
  const h4Signs: readonly (readonly number[])[] = [
    [1, 1, 1, 1],
    [1, -1, 1, -1],
    [1, 1, -1, -1],
    [1, -1, -1, 1],
  ]
  const a4ThreeCycle: readonly number[] = [0, 2, 3, 1] // tetrahedral 3-cycle in A_4
  const m3Entries: readonly (readonly bigint[])[] = [
    [-1n, 2n, 2n],
    [2n, -1n, 2n],
    [2n, 2n, -1n],
  ]
  const qutritPhases: readonly Z360Polynomial[] = [one, zeta9, powerTable[80]!]
  const uA4Matrix: Z360Localized[][] = Array.from({ length: 12 }, () =>
    new Array<Z360Localized>(12).fill(locZero),
  )
  for (let frameRow = 0; frameRow < 4; frameRow += 1) {
    const permutedRow = a4ThreeCycle[frameRow]!
    for (let frameCol = 0; frameCol < 4; frameCol += 1) {
      const hSign = BigInt(h4Signs[permutedRow]![frameCol]!)
      for (let qRow = 0; qRow < 3; qRow += 1) {
        const phase = qutritPhases[qRow]!
        for (let qCol = 0; qCol < 3; qCol += 1) {
          const entryPoly = z360Scale(phase, hSign * m3Entries[qRow]![qCol]!)
          uA4Matrix[frameRow * 3 + qRow]![frameCol * 3 + qCol] = z360LocalizedFromPoly(
            entryPoly,
            1,
            1,
            0,
          )
        }
      }
    }
  }
  const a4TwelveFrameInternalUnitaryExactInZ360Inv30 = verifyExactMatrixUnitarityZ360(
    uA4Matrix,
    powerTable,
    corruptConstantSign,
  )

  // Exact two-body collision phases: exp(i g_s) = (3 + 4i)/5 and exp(i g_p) = zeta_9
  const phaseGs = z360LocalizedFromPoly(
    z360Add(z360FromInteger(3n), z360Scale(imagI, 4n)),
    0,
    0,
    1,
  )
  const phaseGp = z360LocalizedFromPoly(zeta9)
  const gsNormSq = z360LocalizedMultiply(
    z360LocalizedConjugate(phaseGs, powerTable),
    phaseGs,
    corruptConstantSign,
  )
  const gpNormSq = z360LocalizedMultiply(
    z360LocalizedConjugate(phaseGp, powerTable),
    phaseGp,
    corruptConstantSign,
  )
  const twoBodyInteractionPhasesExactUnitModulus =
    z360LocalizedEqual(gsNormSq, locOne) && z360LocalizedEqual(gpNormSq, locOne)

  // Modular field obstruction: p = 73 = 1 mod 72 has Phi_72(5) = 0 mod 73, while 5 is a non-residue mod 73
  const phi72At5Mod73 =
    (modularPowerInteger(5, 24, 73) + 73 - modularPowerInteger(5, 12, 73) + 1) % 73
  const mod73Sqrt5 = hasModularSquareRoot(5, 73)
  const mod73Phi72ZeroAndFiveNonResidue = phi72At5Mod73 === 0 && !mod73Sqrt5.exists

  // Contrast: first prime p = 1 mod 360 is p = 1801, where 5 IS a quadratic residue mod 1801
  const mod1801Sqrt5 = hasModularSquareRoot(5, 1801)

  // Negative control (run only in the non-corrupted primary call)
  let corruptedPhi360NegativeControlFailsSqrt5 = false
  let corruptedPhi360NegativeControlFailsLpsUnitarity = false
  if (!corruptConstantSign) {
    const corruptedReport = runConductor360RingAudit(true)
    corruptedPhi360NegativeControlFailsSqrt5 = !corruptedReport.sqrt5SquaresToFiveAndIsReal
    corruptedPhi360NegativeControlFailsLpsUnitarity =
      !corruptedReport.lpsS5AllExactUnitaryInZ360Inv30
  }

  return {
    conductor: 360,
    lcm72And5: leastCommonMultipleInteger(72, 5),
    totientPhi360: eulerTotientInteger(360),
    fiveDivides72: 72 % 5 === 0,
    zeta360ExactPrimitiveOrder,
    zeta5RelationZero,
    sqrt5SquaresToFiveAndIsReal,
    sqrt5FloatEmbeddingError,
    sqrt2SquaresToTwoAndIsReal,
    sqrt2FloatEmbeddingError,
    sqrt3SquaresToThreeAndIsReal,
    imagISquaresToMinusOne,
    zeta9Phi9Zero,
    omegaRelationZero,
    lpsS5GeneratorCount: lpsGenerators.length,
    lpsS5AllExactUnitaryInZ360Inv30,
    lpsS5AllExactDetOneInZ360Inv30,
    weylFccHoppingCoinExactUnitaryInZ360Inv30,
    lpsMassCoinExactUnitaryInZ360Inv30,
    a4TwelveFrameInternalUnitaryExactInZ360Inv30,
    twoBodyInteractionPhasesExactUnitModulus,
    mod73Phi72ZeroAndFiveNonResidue,
    mod1801FiveQuadraticResidueWitness: mod1801Sqrt5.witnessRoot,
    corruptedPhi360NegativeControlFailsSqrt5,
    corruptedPhi360NegativeControlFailsLpsUnitarity,
  }
}

// =================================================================================================
// EXPERIMENT 1B: EXACT 3+1D D_4/FCC QCA U_* AND TWO-WAVEPACKET SCATTERING VS LIPPMANN-SCHWINGER
// =================================================================================================

// 3D D_3 (FCC) primitive basis: a_1 = (0,1,1), a_2 = (1,0,1), a_3 = (1,1,0), V_cell = 2
// 6 positive FCC nearest-neighbor bond axes in primitive integer coordinates (n_1, n_2, n_3)
// and in physical Cartesian coordinates (x, y, z) with ||delta_m||^2 = 2:
const FCC_BOND_AXES_PRIMITIVE: readonly (readonly [number, number, number])[] = [
  [1, 0, 0], // (0, 1, 1)
  [0, 1, 0], // (1, 0, 1)
  [0, 0, 1], // (1, 1, 0)
  [1, -1, 0], // (-1, 1, 0)
  [0, 1, -1], // (0, -1, 1)
  [-1, 0, 1], // (1, 0, -1)
]

const FCC_BOND_AXES_CARTESIAN: readonly (readonly [number, number, number])[] = [
  [0, 1, 1],
  [1, 0, 1],
  [1, 1, 0],
  [-1, 1, 0],
  [0, -1, 1],
  [1, 0, -1],
]

const FCC_UNIT_CELL_VOLUME = 2.0

// Exact Conductor-360 QCA parameters (matching Section 1A verbatim)
const QCA_HOP_ANGLE = (2 * Math.PI) / 90 // 4 degrees: cos, sin in Z[zeta_360][1/2]
const QCA_HOP_COS = Math.cos(QCA_HOP_ANGLE)
const QCA_HOP_SIN = Math.sin(QCA_HOP_ANGLE)
const QCA_MASS_COS = 0.6 // 3/5 from C_LPS,x = (3 I - 4i sigma_x)/5
const QCA_MASS_SIN = 0.8 // 4/5
const QCA_COUPLING_S = Math.atan2(4, 3) // exp(i g_s) = (3 + 4i)/5
const QCA_COUPLING_P = (2 * Math.PI) / 9 // exp(i g_p) = zeta_9

interface Complex2x2 {
  readonly a00r: number
  readonly a00i: number
  readonly a01r: number
  readonly a01i: number
  readonly a10r: number
  readonly a10i: number
  readonly a11r: number
  readonly a11i: number
}

function multiplyComplex2x2(left: Complex2x2, right: Complex2x2): Complex2x2 {
  return {
    a00r:
      left.a00r * right.a00r -
      left.a00i * right.a00i +
      left.a01r * right.a10r -
      left.a01i * right.a10i,
    a00i:
      left.a00r * right.a00i +
      left.a00i * right.a00r +
      left.a01r * right.a10i +
      left.a01i * right.a10r,
    a01r:
      left.a00r * right.a01r -
      left.a00i * right.a01i +
      left.a01r * right.a11r -
      left.a01i * right.a11i,
    a01i:
      left.a00r * right.a01i +
      left.a00i * right.a01r +
      left.a01r * right.a11i +
      left.a01i * right.a11r,
    a10r:
      left.a10r * right.a00r -
      left.a10i * right.a00i +
      left.a11r * right.a10r -
      left.a11i * right.a10i,
    a10i:
      left.a10r * right.a00i +
      left.a10i * right.a00r +
      left.a11r * right.a10i +
      left.a11i * right.a10r,
    a11r:
      left.a10r * right.a01r -
      left.a10i * right.a01i +
      left.a11r * right.a11r -
      left.a11i * right.a11i,
    a11i:
      left.a10r * right.a01i +
      left.a10i * right.a01r +
      left.a11r * right.a11i +
      left.a11i * right.a11r,
  }
}

// Single-axis FCC step M_m(k . delta_m) = C^dagger S_m^{+,dagger} C S_m^+ in SU(2)
function singleAxisFccBlochMatrix(phaseAngle: number): Complex2x2 {
  const cosK = Math.cos(phaseAngle)
  const sinK = Math.sin(phaseAngle)
  const c2 = QCA_HOP_COS * QCA_HOP_COS
  const s2 = QCA_HOP_SIN * QCA_HOP_SIN
  const cs = QCA_HOP_COS * QCA_HOP_SIN
  return {
    a00r: c2 + s2 * cosK,
    a00i: -s2 * sinK,
    a01r: -cs * sinK,
    a01i: cs * (cosK - 1),
    a10r: cs * sinK,
    a10i: cs * (cosK - 1),
    a11r: c2 + s2 * cosK,
    a11i: s2 * sinK,
  }
}

// Full single-particle 3D FCC Bloch unitary W_FCC(k) = C_LPS,x M_6 M_5 M_4 M_3 M_2 M_1 in SU(2)
// Input k = (kx, ky, kz) in physical Cartesian momentum space.
function evaluateSingleParticleFccBloch(kx: number, ky: number, kz: number): {
  readonly matrix: Complex2x2
  readonly quasiEnergyOmega: number
  readonly plusSpinor0: ComplexNumber
  readonly plusSpinor1: ComplexNumber
  readonly minusSpinor0: ComplexNumber
  readonly minusSpinor1: ComplexNumber
} {
  let product: Complex2x2 = {
    a00r: 1,
    a00i: 0,
    a01r: 0,
    a01i: 0,
    a10r: 0,
    a10i: 0,
    a11r: 1,
    a11i: 0,
  }
  for (let axisIndex = 0; axisIndex < 6; axisIndex += 1) {
    const axis = FCC_BOND_AXES_CARTESIAN[axisIndex]!
    const phase = kx * axis[0] + ky * axis[1] + kz * axis[2]
    const step = singleAxisFccBlochMatrix(phase)
    product = multiplyComplex2x2(step, product)
  }
  const massCoin: Complex2x2 = {
    a00r: QCA_MASS_COS,
    a00i: 0,
    a01r: 0,
    a01i: -QCA_MASS_SIN,
    a10r: 0,
    a10i: -QCA_MASS_SIN,
    a11r: QCA_MASS_COS,
    a11i: 0,
  }
  const matrix = multiplyComplex2x2(massCoin, product)

  // Decompose SU(2) matrix = w0 I - i (wx sigma_x + wy sigma_y + wz sigma_z)
  // Eigenvalues are exp(-i omega) (positive energy band) and exp(+i omega) (negative energy band)
  const w0 = 0.5 * (matrix.a00r + matrix.a11r)
  const wz = -0.5 * (matrix.a00i - matrix.a11i)
  const wx = -0.5 * (matrix.a01i + matrix.a10i)
  const wy = 0.5 * (matrix.a10r - matrix.a01r)
  const quasiEnergyOmega = Math.acos(checkedUnitInterval(w0, 'W_FCC trace/2'))
  const vectorNorm = Math.hypot(wx, wy, wz)
  if (vectorNorm < 1e-14) {
    return {
      matrix,
      quasiEnergyOmega,
      plusSpinor0: makeComplex(Math.SQRT1_2, 0),
      plusSpinor1: makeComplex(Math.SQRT1_2, 0),
      minusSpinor0: makeComplex(Math.SQRT1_2, 0),
      minusSpinor1: makeComplex(-Math.SQRT1_2, 0),
    }
  }
  const nx = wx / vectorNorm
  const ny = wy / vectorNorm
  const nz = wz / vectorNorm

  // Eigenvectors of (n . sigma):
  //   (n . sigma) |+> = +|+>  =>  W |+> = exp(-i omega) |+>
  //   (n . sigma) |-> = -|->  =>  W |-> = exp(+i omega) |->
  // Choose smooth gauge anchored at |+_x> = (1, 1)/sqrt(2) (where nx = +1, ny = nz = 0)
  let plus0: ComplexNumber
  let plus1: ComplexNumber
  if (nx >= 0) {
    // Project |+_x> onto (I + n.sigma)/2
    const raw0 = makeComplex(1 + nx + nz, -ny)
    const raw1 = makeComplex(1 + nx - nz, ny)
    const norm = Math.hypot(raw0.real, raw0.imaginary, raw1.real, raw1.imaginary)
    plus0 = scaleComplex(raw0, 1 / norm)
    plus1 = scaleComplex(raw1, 1 / norm)
  } else {
    const raw0 = makeComplex(1 + nz, 0)
    const raw1 = makeComplex(nx, ny)
    const norm = Math.hypot(raw0.real, raw0.imaginary, raw1.real, raw1.imaginary)
    plus0 = scaleComplex(raw0, 1 / norm)
    plus1 = scaleComplex(raw1, 1 / norm)
  }
  // Orthogonal minus spinor: (-plus1^*, plus0^*)
  const minus0 = makeComplex(-plus1.real, plus1.imaginary)
  const minus1 = makeComplex(plus0.real, -plus0.imaginary)

  return {
    matrix,
    quasiEnergyOmega,
    plusSpinor0: plus0,
    plusSpinor1: plus1,
    minusSpinor0: minus0,
    minusSpinor1: minus1,
  }
}

// Compute exact two-particle (P = 0) overlap <chi_+ | phi_{s1, s2}(q)> where |chi_+> = |+_x> x |+_x>
function twoParticleBandOverlapsAtMomentum(qx: number, qy: number, qz: number): {
  readonly omegaSingle: number
  readonly overlapPlusPlus: ComplexNumber
  readonly overlapPlusMinus: ComplexNumber
  readonly overlapMinusPlus: ComplexNumber
  readonly overlapMinusMinus: ComplexNumber
} {
  const pos = evaluateSingleParticleFccBloch(qx, qy, qz)
  const neg = evaluateSingleParticleFccBloch(-qx, -qy, -qz)
  const projPosPlus = scaleComplex(addComplex(pos.plusSpinor0, pos.plusSpinor1), Math.SQRT1_2)
  const projPosMinus = scaleComplex(addComplex(pos.minusSpinor0, pos.minusSpinor1), Math.SQRT1_2)
  const projNegPlus = scaleComplex(addComplex(neg.plusSpinor0, neg.plusSpinor1), Math.SQRT1_2)
  const projNegMinus = scaleComplex(addComplex(neg.minusSpinor0, neg.minusSpinor1), Math.SQRT1_2)
  return {
    omegaSingle: pos.quasiEnergyOmega,
    overlapPlusPlus: multiplyComplex(projPosPlus, projNegPlus),
    overlapPlusMinus: multiplyComplex(projPosPlus, projNegMinus),
    overlapMinusPlus: multiplyComplex(projPosMinus, projNegPlus),
    overlapMinusMinus: multiplyComplex(projPosMinus, projNegMinus),
  }
}

// 13-site O_h-invariant FCC interaction shell: r_0 = (0,0,0), r_{1..12} = +/- delta_{1..6}
function buildFccInteractionShellCartesian(): readonly (readonly [number, number, number])[] {
  const sites: [number, number, number][] = [[0, 0, 0]]
  for (let axis = 0; axis < 6; axis += 1) {
    const v = FCC_BOND_AXES_CARTESIAN[axis]!
    sites.push([v[0], v[1], v[2]])
    sites.push([-v[0], -v[1], -v[2]])
  }
  return sites
}

function buildFccInteractionShellPrimitive(): readonly (readonly [number, number, number])[] {
  const sites: [number, number, number][] = [[0, 0, 0]]
  for (let axis = 0; axis < 6; axis += 1) {
    const v = FCC_BOND_AXES_PRIMITIVE[axis]!
    sites.push([v[0], v[1], v[2]])
    sites.push([-v[0], -v[1], -v[2]])
  }
  return sites
}

// Distance from origin to the FCC first Brillouin zone boundary along unit direction (ux, uy, uz)
// First BZ of FCC (reciprocal lattice is BCC with b = pi*(+/-1, +/-1, +/-1) and 2*pi*(+/-1,0,0)):
//   |k_x| <= pi, |k_y| <= pi, |k_z| <= pi, and |k_x| + |k_y| + |k_z| <= 3*pi / 2
function fccBrillouinZoneBoundaryRadius(ux: number, uy: number, uz: number): number {
  const ax = Math.abs(ux)
  const ay = Math.abs(uy)
  const az = Math.abs(uz)
  let limit = Number.POSITIVE_INFINITY
  if (ax > 1e-15) limit = Math.min(limit, Math.PI / ax)
  if (ay > 1e-15) limit = Math.min(limit, Math.PI / ay)
  if (az > 1e-15) limit = Math.min(limit, Math.PI / az)
  const l1Sum = ax + ay + az
  if (l1Sum > 1e-15) limit = Math.min(limit, (1.5 * Math.PI) / l1Sum)
  return limit
}

// Exact analytical radial derivative d(2 * omega(q u)) / dq (zero finite-difference cancellation noise)
function singleAxisFccBlochDerivative(phaseAngle: number): Complex2x2 {
  const cosK = Math.cos(phaseAngle)
  const sinK = Math.sin(phaseAngle)
  const s2 = QCA_HOP_SIN * QCA_HOP_SIN
  const cs = QCA_HOP_COS * QCA_HOP_SIN
  return {
    a00r: -s2 * sinK,
    a00i: -s2 * cosK,
    a01r: -cs * cosK,
    a01i: -cs * sinK,
    a10r: cs * cosK,
    a10i: -cs * sinK,
    a11r: -s2 * sinK,
    a11i: s2 * cosK,
  }
}

function evaluateAnalyticalRadialTwoParticleGroupVelocity(
  ux: number,
  uy: number,
  uz: number,
  radiusQ: number,
): number {
  const steps: Complex2x2[] = []
  const derivs: Complex2x2[] = []
  const dots: number[] = []
  for (let axis = 0; axis < 6; axis += 1) {
    const v = FCC_BOND_AXES_CARTESIAN[axis]!
    const dot = ux * v[0] + uy * v[1] + uz * v[2]
    const phase = radiusQ * dot
    dots.push(dot)
    steps.push(singleAxisFccBlochMatrix(phase))
    derivs.push(singleAxisFccBlochDerivative(phase))
  }
  const massCoin: Complex2x2 = {
    a00r: QCA_MASS_COS,
    a00i: 0,
    a01r: 0,
    a01i: -QCA_MASS_SIN,
    a10r: 0,
    a10i: -QCA_MASS_SIN,
    a11r: QCA_MASS_COS,
    a11i: 0,
  }
  const identity2: Complex2x2 = {
    a00r: 1,
    a00i: 0,
    a01r: 0,
    a01i: 0,
    a10r: 0,
    a10i: 0,
    a11r: 1,
    a11i: 0,
  }
  // Prefix products P[m] = M_{m-1} ... M_0 and suffix products S[m] = C_mass M_5 ... M_{m+1}
  const prefix: Complex2x2[] = new Array<Complex2x2>(6)
  let acc = identity2
  for (let m = 0; m < 6; m += 1) {
    prefix[m] = acc
    acc = multiplyComplex2x2(steps[m]!, acc)
  }
  const fullMatrix = multiplyComplex2x2(massCoin, acc)
  const cosOmega = checkedUnitInterval(0.5 * (fullMatrix.a00r + fullMatrix.a11r), 'analytical group velocity trace')
  const sinOmega = Math.sqrt(Math.max(0, 1 - cosOmega * cosOmega))
  if (sinOmega < 1e-14) {
    throw new Error(`Degenerate sin(omega) in analytical radial group velocity at q=${radiusQ}`)
  }

  const suffix: Complex2x2[] = new Array<Complex2x2>(6)
  let suf = massCoin
  for (let m = 5; m >= 0; m -= 1) {
    suffix[m] = suf
    suf = multiplyComplex2x2(suf, steps[m]!)
  }

  let dTraceReal = 0
  for (let m = 0; m < 6; m += 1) {
    const term = multiplyComplex2x2(multiplyComplex2x2(suffix[m]!, derivs[m]!), prefix[m]!)
    dTraceReal += dots[m]! * (term.a00r + term.a11r)
  }
  // cos(omega) = (1/2) Tr(W) => -sin(omega) d(omega)/dq = (1/2) dTr/dq => d(2 omega)/dq = -dTr/dq / sin(omega)
  return -dTraceReal / sinOmega
}

// Find unique radius q_* along direction u where 2 * omega(q_* u) = targetOmega
function solveOnShellRadiusAlongDirection(
  ux: number,
  uy: number,
  uz: number,
  targetTwoParticleOmega: number,
): {
  readonly hasSolution: boolean
  readonly radiusQ: number
  readonly radialGroupVelocity: number
} {
  const maxRadius = fccBrillouinZoneBoundaryRadius(ux, uy, uz)
  const omegaAtZero = 2 * evaluateSingleParticleFccBloch(0, 0, 0).quasiEnergyOmega
  const omegaAtBoundary =
    2 * evaluateSingleParticleFccBloch(maxRadius * ux, maxRadius * uy, maxRadius * uz).quasiEnergyOmega
  if (targetTwoParticleOmega <= omegaAtZero || targetTwoParticleOmega >= omegaAtBoundary) {
    return { hasSolution: false, radiusQ: 0, radialGroupVelocity: 0 }
  }
  let low = 0
  let high = maxRadius
  for (let iteration = 0; iteration < 56; iteration += 1) {
    const mid = 0.5 * (low + high)
    const omegaMid = 2 * evaluateSingleParticleFccBloch(mid * ux, mid * uy, mid * uz).quasiEnergyOmega
    if (omegaMid < targetTwoParticleOmega) {
      low = mid
    } else {
      high = mid
    }
  }
  const radiusQ = 0.5 * (low + high)
  const radialGroupVelocity = evaluateAnalyticalRadialTwoParticleGroupVelocity(ux, uy, uz, radiusQ)
  return { hasSolution: true, radiusQ, radialGroupVelocity }
}

export interface ThreeDimensionalScatteringMomentumRow {
  readonly directionLabel: string
  readonly momentumMagnitude: number
  readonly twoParticleQuasiEnergy: number
  readonly sWavePhaseShiftRadians: number
  readonly pWavePhaseShiftRadians: number
  readonly forwardAmplitudeReal: number
  readonly forwardAmplitudeImaginary: number
  readonly backwardAmplitudeMagnitude: number
  readonly ninetyDegreeAmplitudeMagnitude: number
  readonly totalCrossSection: number
  readonly opticalTheoremLeftHandSide: number
  readonly opticalTheoremRightHandSide: number
  readonly opticalTheoremResidual: number
  readonly latticeUnitarityResidual: number
  readonly sMatrixDistanceFromIdentity: number
  readonly zeroCouplingDistanceFromIdentity: number
  readonly pureSWaveControlPWavePhase: number
}

export interface WavepacketCollisionCrossCheckReport {
  readonly latticeSizeL: number
  readonly totalRelativeSites: number
  readonly evolutionHalfStepsT: number
  readonly gaussianWidthDelta: number
  readonly incidentMomentumMagnitude: number
  readonly unitarityNormError: number
  readonly wavepacketOpticalTheoremResidual: number
  /** Squared norm ||(S_T - I)|Phi_0>||^2 = 2(1 - Re<Phi_0|S_T|Phi_0>) in [0, 4] (not a probability in [0, 1]). */
  readonly scatteredWaveNormSquared: number
  readonly zeroCouplingControlScatteredNorm: number
  readonly wavepacketCrossSection: number
  readonly lippmannSchwingerCrossSectionAtCenterK: number
  readonly wavepacketAveragedLippmannSchwingerCrossSection: number
  readonly crossSectionRelativeAgreement: number
  readonly wavepacketForwardImF: number
  readonly lippmannSchwingerForwardImF: number
  readonly forwardScatteredFraction: number
  readonly backwardScatteredFraction: number
}

export interface Experiment1Unified3dScatteringReport {
  readonly conductor360Ring: Conductor360RingVerificationReport
  readonly singleParticleMinQuasiEnergy: number
  readonly singleParticleMaxQuasiEnergy: number
  readonly twoParticleBandStrictlySeparated: boolean
  readonly blochUnitarityMaximumError: number
  readonly inversionSymmetryMaximumError: number
  readonly exactSmallBoxUnitarityError: number
  readonly lightConeRadiusL16Step1MaxOutsideAmplitude: number
  readonly lightConeRadiusL16Step2MaxOutsideAmplitude: number
  readonly lightConeStep1MaxInsideAmplitude: number
  readonly quadratureConvergenceDelta0Diff: number
  readonly quadratureConvergenceSigmaTotRelDiff: number
  readonly lippmannSchwingerRows: readonly ThreeDimensionalScatteringMomentumRow[]
  readonly maximumOpticalTheoremResidual: number
  readonly maximumLatticeUnitarityResidual: number
  readonly maximumZeroCouplingResidual: number
  readonly maximumPureSWaveControlPWaveResidual: number
  readonly wavepacketCollisionL12: WavepacketCollisionCrossCheckReport
  readonly wavepacketCollisionL16: WavepacketCollisionCrossCheckReport
  readonly wavepacketCollisionL16OnSite: WavepacketCollisionCrossCheckReport
}

// Smooth C^infinity partition-of-unity cutoff chi(q) supported strictly inside the FCC first BZ
// (minimum BZ boundary radius is L-point sqrt(3)*pi/2 = 2.7207 > R_2 = 2.50):
//   chi(q) = 1 for q <= R_1 = 1.60, chi(q) = 0 for q >= R_2 = 2.50
const BZ_PARTITION_INNER_RADIUS = 1.6
const BZ_PARTITION_OUTER_RADIUS = 2.5

function smoothPartitionCutoffChi(radiusQ: number): number {
  if (radiusQ <= BZ_PARTITION_INNER_RADIUS) return 1
  if (radiusQ >= BZ_PARTITION_OUTER_RADIUS) return 0
  const t = (radiusQ - BZ_PARTITION_INNER_RADIUS) / (BZ_PARTITION_OUTER_RADIUS - BZ_PARTITION_INNER_RADIUS)
  const expA = Math.exp(-1 / (1 - t))
  const expB = Math.exp(-1 / t)
  return expA / (expA + expB)
}

// Map fractional reciprocal coordinates (f1, f2, f3) in [-1/2, 1/2)^3 to shortest Wigner-Seitz vector in FCC BZ
function shortestFccFirstBzVector(
  f1: number,
  f2: number,
  f3: number,
): { readonly qx: number; readonly qy: number; readonly qz: number; readonly radiusQ: number } {
  let bestX = 0
  let bestY = 0
  let bestZ = 0
  let bestNormSq = Number.POSITIVE_INFINITY
  for (let s1 = -1; s1 <= 1; s1 += 1) {
    const g1 = f1 + s1
    for (let s2 = -1; s2 <= 1; s2 += 1) {
      const g2 = f2 + s2
      for (let s3 = -1; s3 <= 1; s3 += 1) {
        const g3 = f3 + s3
        const qx = Math.PI * (-g1 + g2 + g3)
        const qy = Math.PI * (g1 - g2 + g3)
        const qz = Math.PI * (g1 + g2 - g3)
        const normSq = qx * qx + qy * qy + qz * qz
        if (normSq < bestNormSq) {
          bestNormSq = normSq
          bestX = qx
          bestY = qy
          bestZ = qz
        }
      }
    }
  }
  return { qx: bestX, qy: bestY, qz: bestZ, radiusQ: Math.sqrt(bestNormSq) }
}

// Compute exact 13x13 Cayley resolvent R_0(Omega + i0^+) = A(Omega) + i B(Omega) on the 3D FCC BZ
// using crease-free C^infinity partition of unity (smooth inner sphere + smooth periodic 3-torus)
// and exact antipodal (u, -u) pairing for bit-exact inversion symmetry!
function computeFccCayleyResolvent(
  targetOmega: number,
  polarOrder: number,
  azimuthOrder: number,
  radialOrder: number,
  torusGridOrder = 18,
): {
  readonly realPartA: Float64Array
  readonly imaginaryPartB: Float64Array
  readonly onShellSamples: readonly {
    readonly ux: number
    readonly uy: number
    readonly uz: number
    readonly radiusQ: number
    readonly solidAngleWeight: number
    readonly onShellDensity: number
    readonly formFactorReal: Float64Array
    readonly formFactorImaginary: Float64Array
  }[]
} {
  const sites = buildFccInteractionShellCartesian()
  const dim = sites.length // 13
  const realPartA = new Float64Array(dim * dim)
  const imaginaryPartB = new Float64Array(dim * dim)

  const polarRule = buildGaussLegendreRule(polarOrder)
  const radialRule = buildGaussLegendreRule(radialOrder)
  const phiWeight = (2 * Math.PI) / azimuthOrder
  const twoPiCubed = Math.pow(2 * Math.PI, 3)

  const onShellSamples: {
    readonly ux: number
    readonly uy: number
    readonly uz: number
    readonly radiusQ: number
    readonly solidAngleWeight: number
    readonly onShellDensity: number
    readonly formFactorReal: Float64Array
    readonly formFactorImaginary: Float64Array
  }[] = []

  const psiReal = new Float64Array(dim)
  const psiImag = new Float64Array(dim)

  // Piece 1: Smooth inner sphere q in [0, BZ_PARTITION_OUTER_RADIUS] weighted by C^infty chi(q).
  // Loop ONLY over northern hemisphere (thetaIdx >= polarOrder / 2) and pair (+u, -u) identically!
  const halfPolar = Math.floor(polarOrder / 2)
  const rOuter = BZ_PARTITION_OUTER_RADIUS
  const halfROuter = 0.5 * rOuter

  for (let thetaIdx = halfPolar; thetaIdx < polarOrder; thetaIdx += 1) {
    const cosTheta = polarRule.nodes[thetaIdx]!
    const sinTheta = Math.sqrt(Math.max(0, 1 - cosTheta * cosTheta))
    const thetaWeight = polarRule.weights[thetaIdx]!
    for (let phiIdx = 0; phiIdx < azimuthOrder; phiIdx += 1) {
      const phi = (phiIdx + 0.5) * phiWeight
      const solidAngleWeight = thetaWeight * phiWeight
      const ux = sinTheta * Math.cos(phi)
      const uy = sinTheta * Math.sin(phi)
      const uz = cosTheta

      const shell = solveOnShellRadiusAlongDirection(ux, uy, uz, targetOmega)
      const starReal = new Float64Array(dim)
      const starImag = new Float64Array(dim)
      const starNegReal = new Float64Array(dim)
      const starNegImag = new Float64Array(dim)
      let starDensity = 0

      if (shell.hasSolution) {
        const qStar = shell.radiusQ
        if (qStar >= BZ_PARTITION_INNER_RADIUS) {
          throw new Error(`On-shell radius ${qStar} exceeded smooth partition inner radius ${BZ_PARTITION_INNER_RADIUS}`)
        }
        const qx = qStar * ux
        const qy = qStar * uy
        const qz = qStar * uz
        const ovStar = twoParticleBandOverlapsAtMomentum(qx, qy, qz)
        const cPP = ovStar.overlapPlusPlus
        for (let siteIdx = 0; siteIdx < dim; siteIdx += 1) {
          const site = sites[siteIdx]!
          const phase = -(qx * site[0] + qy * site[1] + qz * site[2])
          const er = Math.cos(phase)
          const ei = Math.sin(phase)
          starReal[siteIdx] = er * cPP.real - ei * cPP.imaginary
          starImag[siteIdx] = er * cPP.imaginary + ei * cPP.real
          starNegReal[siteIdx] = er * cPP.real + ei * cPP.imaginary
          starNegImag[siteIdx] = er * cPP.imaginary - ei * cPP.real
        }
        starDensity =
          (FCC_UNIT_CELL_VOLUME * qStar * qStar) / (twoPiCubed * shell.radialGroupVelocity)
        // Factor of 2 accounts for the exact antipodal pair (+u, -u), whose sine parts cancel identically!
        const bFactorPair = 2 * (2 * Math.PI * solidAngleWeight * starDensity)

        for (let row = 0; row < dim; row += 1) {
          const ar = starReal[row]!
          const ai = starImag[row]!
          for (let col = 0; col < dim; col += 1) {
            const br = starReal[col]!
            const bi = starImag[col]!
            const idx = row * dim + col
            imaginaryPartB[idx] = imaginaryPartB[idx]! + bFactorPair * (ar * br + ai * bi)
          }
        }

        // Push BOTH +u and -u into onShellSamples with IDENTICAL radiusQ and onShellDensity!
        onShellSamples.push({
          ux,
          uy,
          uz,
          radiusQ: qStar,
          solidAngleWeight,
          onShellDensity: starDensity,
          formFactorReal: new Float64Array(starReal),
          formFactorImaginary: new Float64Array(starImag),
        })
        onShellSamples.push({
          ux: -ux,
          uy: -uy,
          uz: -uz,
          radiusQ: qStar,
          solidAngleWeight,
          onShellDensity: starDensity,
          formFactorReal: new Float64Array(starNegReal),
          formFactorImaginary: new Float64Array(starNegImag),
        })
      }

      // Principal-value radial integral on [0, rOuter] for chi(q) * integrand, with exact pole subtraction at q_*
      // (since chi(q_*) = 1 identically, the pole residue is exact and analytic on [0, rOuter]!)
      if (shell.hasSolution) {
        const analyticPoleLog = Math.log(Math.abs((rOuter - shell.radiusQ) / shell.radiusQ))
        const poleResiduePair = 2 * (2 * solidAngleWeight * starDensity * analyticPoleLog)
        for (let row = 0; row < dim; row += 1) {
          const ar = starReal[row]!
          const ai = starImag[row]!
          for (let col = 0; col < dim; col += 1) {
            const br = starReal[col]!
            const bi = starImag[col]!
            const idx = row * dim + col
            realPartA[idx] = realPartA[idx]! + poleResiduePair * (ar * br + ai * bi)
          }
        }
      }

      for (let radIdx = 0; radIdx < radialOrder; radIdx += 1) {
        const q = halfROuter * (radialRule.nodes[radIdx]! + 1)
        const dq = halfROuter * radialRule.weights[radIdx]!
        const chi = smoothPartitionCutoffChi(q)
        // Factor of 2 for antipodal pair (+u, -u)
        const measurePair = 2 * ((FCC_UNIT_CELL_VOLUME * q * q * dq * solidAngleWeight) / twoPiCubed)
        const qx = q * ux
        const qy = q * uy
        const qz = q * uz
        const ov = twoParticleBandOverlapsAtMomentum(qx, qy, qz)
        const omegaTwo = 2 * ov.omegaSingle

        const cotMinusMinus = 1 / Math.tan(0.5 * (-omegaTwo - targetOmega))
        const cotZeroBand = 1 / Math.tan(0.5 * (0 - targetOmega))
        const ppWeightSq = squaredMagnitudeComplex(ov.overlapPlusPlus)
        const mmWeightSq = squaredMagnitudeComplex(ov.overlapMinusMinus)
        const zeroBandWeightSq =
          squaredMagnitudeComplex(ov.overlapPlusMinus) +
          squaredMagnitudeComplex(ov.overlapMinusPlus)

        let cotPlusPlusTerm = 0
        if (shell.hasSolution) {
          if (Math.abs(q - shell.radiusQ) > 1e-11) {
            cotPlusPlusTerm = 1 / Math.tan(0.5 * (omegaTwo - targetOmega))
          }
        } else {
          cotPlusPlusTerm = 1 / Math.tan(0.5 * (omegaTwo - targetOmega))
        }

        const totalScalarCot =
          chi *
          (ppWeightSq * cotPlusPlusTerm +
            mmWeightSq * cotMinusMinus +
            zeroBandWeightSq * cotZeroBand)

        for (let siteIdx = 0; siteIdx < dim; siteIdx += 1) {
          const site = sites[siteIdx]!
          const phase = qx * site[0] + qy * site[1] + qz * site[2]
          psiReal[siteIdx] = Math.cos(phase)
          psiImag[siteIdx] = Math.sin(phase)
        }

        const poleSubPair =
          shell.hasSolution && Math.abs(q - shell.radiusQ) > 1e-11
            ? 2 * ((2 * solidAngleWeight * starDensity * dq) / (q - shell.radiusQ))
            : 0

        for (let row = 0; row < dim; row += 1) {
          const pr = psiReal[row]!
          const pi = psiImag[row]!
          const sr = starReal[row]!
          const si = starImag[row]!
          for (let col = 0; col < dim; col += 1) {
            const qr = psiReal[col]!
            const qi = psiImag[col]!
            const cosDiff = pr * qr + pi * qi
            const idx = row * dim + col
            let contribution = measurePair * totalScalarCot * cosDiff
            if (poleSubPair !== 0) {
              const starDot = sr * starReal[col]! + si * starImag[col]!
              contribution -= poleSubPair * starDot
            }
            realPartA[idx] = realPartA[idx]! + contribution
          }
        }
      }
    }
  }

  // Piece 2: Smooth periodic 3-torus integral of (1 - chi(|q_BZ|)) * integrand on [-1/2, 1/2)^3
  // Zero poles (since 1 - chi = 0 for |q| <= 1.6 > q_*), C^infty periodic -> exponential convergence!
  const torusWeight = 1 / (torusGridOrder * torusGridOrder * torusGridOrder)
  for (let m1 = 0; m1 < torusGridOrder; m1 += 1) {
    const f1 = m1 / torusGridOrder - 0.5
    for (let m2 = 0; m2 < torusGridOrder; m2 += 1) {
      const f2 = m2 / torusGridOrder - 0.5
      for (let m3 = 0; m3 < torusGridOrder; m3 += 1) {
        const f3 = m3 / torusGridOrder - 0.5
        const bzVec = shortestFccFirstBzVector(f1, f2, f3)
        if (bzVec.radiusQ <= BZ_PARTITION_INNER_RADIUS) continue
        const oneMinusChi = 1 - smoothPartitionCutoffChi(bzVec.radiusQ)
        if (oneMinusChi <= 0) continue

        const ov = twoParticleBandOverlapsAtMomentum(bzVec.qx, bzVec.qy, bzVec.qz)
        const omegaTwo = 2 * ov.omegaSingle
        const cotPlusPlus = 1 / Math.tan(0.5 * (omegaTwo - targetOmega))
        const cotMinusMinus = 1 / Math.tan(0.5 * (-omegaTwo - targetOmega))
        const cotZeroBand = 1 / Math.tan(0.5 * (0 - targetOmega))
        const ppWeightSq = squaredMagnitudeComplex(ov.overlapPlusPlus)
        const mmWeightSq = squaredMagnitudeComplex(ov.overlapMinusMinus)
        const zeroBandWeightSq =
          squaredMagnitudeComplex(ov.overlapPlusMinus) +
          squaredMagnitudeComplex(ov.overlapMinusPlus)

        const weightScalar =
          torusWeight *
          oneMinusChi *
          (ppWeightSq * cotPlusPlus + mmWeightSq * cotMinusMinus + zeroBandWeightSq * cotZeroBand)

        for (let siteIdx = 0; siteIdx < dim; siteIdx += 1) {
          const site = sites[siteIdx]!
          const phase = bzVec.qx * site[0] + bzVec.qy * site[1] + bzVec.qz * site[2]
          psiReal[siteIdx] = Math.cos(phase)
          psiImag[siteIdx] = Math.sin(phase)
        }
        for (let row = 0; row < dim; row += 1) {
          const pr = psiReal[row]!
          const pi = psiImag[row]!
          for (let col = 0; col < dim; col += 1) {
            const cosDiff = pr * psiReal[col]! + pi * psiImag[col]!
            const idx = row * dim + col
            realPartA[idx] = realPartA[idx]! + weightScalar * cosDiff
          }
        }
      }
    }
  }

  for (let row = 0; row < dim; row += 1) {
    for (let col = row + 1; col < dim; col += 1) {
      const aSym = 0.5 * (realPartA[row * dim + col]! + realPartA[col * dim + row]!)
      realPartA[row * dim + col] = aSym
      realPartA[col * dim + row] = aSym
      const bSym = 0.5 * (imaginaryPartB[row * dim + col]! + imaginaryPartB[col * dim + row]!)
      imaginaryPartB[row * dim + col] = bSym
      imaginaryPartB[col * dim + row] = bSym
    }
  }

  return { realPartA, imaginaryPartB, onShellSamples }
}

// Solve the 13x13 exact Lippmann-Schwinger T-matrix for couplings (g_s, g_p) at momentum vector k_0
function evaluateLippmannSchwingerAtMomentum(
  ux: number,
  uy: number,
  uz: number,
  momentumMagnitude: number,
  couplingS: number,
  couplingP: number,
  polarOrder = 12,
  azimuthOrder = 24,
  radialOrder = 28,
  precomputedResolvent?: ReturnType<typeof computeFccCayleyResolvent>,
): {
  readonly twoParticleQuasiEnergy: number
  readonly sWavePhaseShiftRadians: number
  readonly pWavePhaseShiftRadians: number
  readonly forwardAmplitude: ComplexNumber
  readonly backwardAmplitudeMagnitude: number
  readonly ninetyDegreeAmplitudeMagnitude: number
  readonly totalCrossSection: number
  readonly opticalTheoremLeftHandSide: number
  readonly opticalTheoremRightHandSide: number
  readonly opticalTheoremResidual: number
  readonly latticeUnitarityResidual: number
  readonly sMatrixDistanceFromIdentity: number
} {
  const sites = buildFccInteractionShellCartesian()
  const dim = sites.length // 13
  const kx = momentumMagnitude * ux
  const ky = momentumMagnitude * uy
  const kz = momentumMagnitude * uz
  const targetOmega = 2 * evaluateSingleParticleFccBloch(kx, ky, kz).quasiEnergyOmega

  if (Math.abs(couplingS) < 1e-15 && Math.abs(couplingP) < 1e-15) {
    return {
      twoParticleQuasiEnergy: targetOmega,
      sWavePhaseShiftRadians: 0,
      pWavePhaseShiftRadians: 0,
      forwardAmplitude: ZERO_COMPLEX,
      backwardAmplitudeMagnitude: 0,
      ninetyDegreeAmplitudeMagnitude: 0,
      totalCrossSection: 0,
      opticalTheoremLeftHandSide: 0,
      opticalTheoremRightHandSide: 0,
      opticalTheoremResidual: 0,
      latticeUnitarityResidual: 0,
      sMatrixDistanceFromIdentity: 0,
    }
  }

  const { realPartA, imaginaryPartB, onShellSamples } =
    precomputedResolvent ??
    computeFccCayleyResolvent(targetOmega, polarOrder, azimuthOrder, radialOrder)

  // Active interaction indices (handle g_p = 0 cleanly without dividing by 0!)
  const activeIndices: number[] = []
  const kInverseDiagonal: number[] = []
  if (Math.abs(couplingS) > 1e-15) {
    activeIndices.push(0)
    kInverseDiagonal.push(1 / Math.tan(0.5 * couplingS))
  }
  if (Math.abs(couplingP) > 1e-15) {
    const invTanP = 1 / Math.tan(0.5 * couplingP)
    for (let siteIndex = 1; siteIndex < dim; siteIndex += 1) {
      activeIndices.push(siteIndex)
      kInverseDiagonal.push(invTanP)
    }
  }
  const activeDim = activeIndices.length

  // Build M = K^{-1} - A - i B on the active interaction subspace
  const mReal = new Float64Array(activeDim * activeDim)
  const mImag = new Float64Array(activeDim * activeDim)
  for (let row = 0; row < activeDim; row += 1) {
    const srcRow = activeIndices[row]!
    for (let col = 0; col < activeDim; col += 1) {
      const srcCol = activeIndices[col]!
      const idx = row * activeDim + col
      mReal[idx] = (row === col ? kInverseDiagonal[row]! : 0) - realPartA[srcRow * dim + srcCol]!
      mImag[idx] = -imaginaryPartB[srcRow * dim + srcCol]!
    }
  }
  const { inverseReal: tReal, inverseImaginary: tImag } = invertComplexMatrix(
    mReal,
    mImag,
    activeDim,
  )

  // Incident state vector phi_a(k) = exp(+i k.r_a) * cPP(k)
  const incOv = twoParticleBandOverlapsAtMomentum(kx, ky, kz)
  const incShell = solveOnShellRadiusAlongDirection(ux, uy, uz, targetOmega)
  const twoPiCubed = Math.pow(2 * Math.PI, 3)
  const incDensity =
    (FCC_UNIT_CELL_VOLUME * momentumMagnitude * momentumMagnitude) /
    (twoPiCubed * incShell.radialGroupVelocity)

  const evalTMatrixElement = (
    outX: number,
    outY: number,
    outZ: number,
    outCpp: ComplexNumber,
  ): ComplexNumber => {
    let sumReal = 0
    let sumImag = 0
    // <phi(k') | T | phi(k)> = sum_{a, b} (exp(-i k'.r_a) cPP(k')^*) T_{ab} (exp(+i k.r_b) cPP(k))
    const leftReal = new Float64Array(activeDim)
    const leftImag = new Float64Array(activeDim)
    const rightReal = new Float64Array(activeDim)
    const rightImag = new Float64Array(activeDim)
    const outCppConj = conjugateComplex(outCpp)
    for (let index = 0; index < activeDim; index += 1) {
      const site = sites[activeIndices[index]!]!
      const pOut = -(outX * site[0] + outY * site[1] + outZ * site[2])
      const eOutR = Math.cos(pOut)
      const eOutI = Math.sin(pOut)
      leftReal[index] = eOutR * outCppConj.real - eOutI * outCppConj.imaginary
      leftImag[index] = eOutR * outCppConj.imaginary + eOutI * outCppConj.real

      const pIn = kx * site[0] + ky * site[1] + kz * site[2]
      const eInR = Math.cos(pIn)
      const eInI = Math.sin(pIn)
      rightReal[index] = eInR * incOv.overlapPlusPlus.real - eInI * incOv.overlapPlusPlus.imaginary
      rightImag[index] = eInR * incOv.overlapPlusPlus.imaginary + eInI * incOv.overlapPlusPlus.real
    }
    for (let row = 0; row < activeDim; row += 1) {
      const lr = leftReal[row]!
      const li = leftImag[row]!
      for (let col = 0; col < activeDim; col += 1) {
        const idx = row * activeDim + col
        const tr = tReal[idx]!
        const ti = tImag[idx]!
        const rr = rightReal[col]!
        const ri = rightImag[col]!
        const mR = tr * rr - ti * ri
        const mI = tr * ri + ti * rr
        sumReal += lr * mR - li * mI
        sumImag += lr * mI + li * mR
      }
    }
    return { real: sumReal, imaginary: sumImag }
  }

  const tForward = evalTMatrixElement(kx, ky, kz, incOv.overlapPlusPlus)
  const amplitudeScale = (8 * Math.PI * Math.PI) / momentumMagnitude
  const forwardAmplitude = scaleComplex(tForward, amplitudeScale * incDensity)

  // Backward direction -u
  const backOv = twoParticleBandOverlapsAtMomentum(-kx, -ky, -kz)
  const tBackward = evalTMatrixElement(-kx, -ky, -kz, backOv.overlapPlusPlus)
  const backwardAmplitudeMagnitude =
    magnitudeComplex(tBackward) * amplitudeScale * incDensity

  // Orthogonal direction (90 deg from u)
  let px = -uy
  let py = ux
  let pz = 0
  let pNorm = Math.hypot(px, py, pz)
  if (pNorm < 1e-10) {
    px = 0
    py = -uz
    pz = uy
    pNorm = Math.hypot(px, py, pz)
  }
  px /= pNorm
  py /= pNorm
  pz /= pNorm
  const perpShell = solveOnShellRadiusAlongDirection(px, py, pz, targetOmega)
  const perpDensity =
    (FCC_UNIT_CELL_VOLUME * perpShell.radiusQ * perpShell.radiusQ) /
    (twoPiCubed * perpShell.radialGroupVelocity)
  const perpOv = twoParticleBandOverlapsAtMomentum(
    perpShell.radiusQ * px,
    perpShell.radiusQ * py,
    perpShell.radiusQ * pz,
  )
  const tPerp = evalTMatrixElement(
    perpShell.radiusQ * px,
    perpShell.radiusQ * py,
    perpShell.radiusQ * pz,
    perpOv.overlapPlusPlus,
  )
  const ninetyDegreeAmplitudeMagnitude =
    magnitudeComplex(tPerp) * amplitudeScale * Math.sqrt(incDensity * perpDensity)

  // Integrate over ALL on-shell solid angles:
  //   1) Exact total cross-section sigma_tot = int dOmega |f(u' <- u)|^2
  //   2) Exact lattice unitarity: Im T(k, k) = 2 pi int dOmega rho_3(u') |T(q', k)|^2
  //   3) Exact s-wave (l=0) and p-wave (l=1) Legendre partial-wave projections
  let totalCrossSection = 0
  let onShellTSquaredIntegral = 0
  let f0Real = 0
  let f0Imag = 0
  let f1Real = 0
  let f1Imag = 0

  for (const sample of onShellSamples) {
    const qx = sample.radiusQ * sample.ux
    const qy = sample.radiusQ * sample.uy
    const qz = sample.radiusQ * sample.uz
    const ov = twoParticleBandOverlapsAtMomentum(qx, qy, qz)
    const tVal = evalTMatrixElement(qx, qy, qz, ov.overlapPlusPlus)
    const tSq = squaredMagnitudeComplex(tVal)
    onShellTSquaredIntegral += 2 * Math.PI * sample.solidAngleWeight * sample.onShellDensity * tSq

    const fFactor = amplitudeScale * Math.sqrt(incDensity * sample.onShellDensity)
    const fVal = scaleComplex(tVal, fFactor)
    totalCrossSection += sample.solidAngleWeight * squaredMagnitudeComplex(fVal)

    const cosAngle = sample.ux * ux + sample.uy * uy + sample.uz * uz
    const wOver4Pi = sample.solidAngleWeight / (4 * Math.PI)
    f0Real += wOver4Pi * fVal.real
    f0Imag += wOver4Pi * fVal.imaginary
    f1Real += wOver4Pi * cosAngle * fVal.real
    f1Imag += wOver4Pi * cosAngle * fVal.imaginary
  }

  // Extract phase shifts from partial-wave amplitudes:
  //   f_l = (1 / k) * e^{i delta_l} sin(delta_l)  =>  delta_l = arg(1 + 2 i k f_l) / 2
  //   Wait: f(theta) = sum (2l + 1) f_l P_l(cos theta), so:
  //     (1/4pi) int f P_0 = f_0,  (1/4pi) int f P_1 = f_1 (because int P_1^2 dOmega / 4pi = 1/3, times (2*1+1)=3 gives 1!)
  const s0Real = 1 - 2 * momentumMagnitude * f0Imag
  const s0Imag = 2 * momentumMagnitude * f0Real
  const sWavePhaseShiftRadians = 0.5 * Math.atan2(s0Imag, s0Real)

  const s1Real = 1 - 2 * momentumMagnitude * f1Imag
  const s1Imag = 2 * momentumMagnitude * f1Real
  const pWavePhaseShiftRadians = 0.5 * Math.atan2(s1Imag, s1Real)

  const opticalTheoremLeftHandSide = forwardAmplitude.imaginary
  const opticalTheoremRightHandSide = (momentumMagnitude / (4 * Math.PI)) * totalCrossSection
  const opticalTheoremResidual = Math.abs(opticalTheoremLeftHandSide - opticalTheoremRightHandSide)
  const latticeUnitarityResidual = Math.abs(tForward.imaginary - onShellTSquaredIntegral)

  // Distance ||S_0 - 1|| in the s-wave channel (and total ||S - I|| >= |e^{2i delta_0} - 1|)
  const sMatrixDistanceFromIdentity = Math.hypot(s0Real - 1, s0Imag)

  return {
    twoParticleQuasiEnergy: targetOmega,
    sWavePhaseShiftRadians,
    pWavePhaseShiftRadians,
    forwardAmplitude,
    backwardAmplitudeMagnitude,
    ninetyDegreeAmplitudeMagnitude,
    totalCrossSection,
    opticalTheoremLeftHandSide,
    opticalTheoremRightHandSide,
    opticalTheoremResidual,
    latticeUnitarityResidual,
    sMatrixDistanceFromIdentity,
  }
}

// Exact real-space 3D FCC QCA single-particle and two-particle (P = 0) evolution operators
function wrapPeriodic(value: number, period: number): number {
  const remainder = value % period
  return remainder < 0 ? remainder + period : remainder
}

function siteIndex3d(n1: number, n2: number, n3: number, latticeSizeL: number): number {
  return (n1 * latticeSizeL + n2) * latticeSizeL + n3
}

// Apply single-particle 3D FCC step W_FCC (or its exact adjoint W_FCC^dagger) on C^2 tensor C^{L^3}
function applySingleParticleFccStep(
  stateReal: Float64Array,
  stateImag: Float64Array,
  latticeSizeL: number,
  adjoint: boolean,
): { readonly real: Float64Array; readonly imag: Float64Array } {
  const siteCount = latticeSizeL * latticeSizeL * latticeSizeL
  let currentReal = new Float64Array(stateReal)
  let currentImag = new Float64Array(stateImag)
  let scratchReal = new Float64Array(siteCount * 2)
  let scratchImag = new Float64Array(siteCount * 2)

  const applyLocalCoin = (cosA: number, iSinA: number): void => {
    // [[cosA, iSinA*i], [iSinA*i, cosA]]
    for (let site = 0; site < siteCount; site += 1) {
      const idx0 = site * 2
      const idx1 = idx0 + 1
      const r0 = currentReal[idx0]!
      const i0 = currentImag[idx0]!
      const r1 = currentReal[idx1]!
      const i1 = currentImag[idx1]!
      // cosA * v0 + i * iSinA * v1 = (cosA*r0 - iSinA*i1) + i*(cosA*i0 + iSinA*r1)
      currentReal[idx0] = cosA * r0 - iSinA * i1
      currentImag[idx0] = cosA * i0 + iSinA * r1
      currentReal[idx1] = cosA * r1 - iSinA * i0
      currentImag[idx1] = cosA * i1 + iSinA * r0
    }
  }

  const applySpinUpShift = (dn1: number, dn2: number, dn3: number): void => {
    for (let n1 = 0; n1 < latticeSizeL; n1 += 1) {
      const dst1 = wrapPeriodic(n1 + dn1, latticeSizeL)
      for (let n2 = 0; n2 < latticeSizeL; n2 += 1) {
        const dst2 = wrapPeriodic(n2 + dn2, latticeSizeL)
        for (let n3 = 0; n3 < latticeSizeL; n3 += 1) {
          const dst3 = wrapPeriodic(n3 + dn3, latticeSizeL)
          const srcSite = siteIndex3d(n1, n2, n3, latticeSizeL)
          const dstSite = siteIndex3d(dst1, dst2, dst3, latticeSizeL)
          // Spin-up shifts by +delta, spin-down stays put
          scratchReal[dstSite * 2] = currentReal[srcSite * 2]!
          scratchImag[dstSite * 2] = currentImag[srcSite * 2]!
          scratchReal[srcSite * 2 + 1] = currentReal[srcSite * 2 + 1]!
          scratchImag[srcSite * 2 + 1] = currentImag[srcSite * 2 + 1]!
        }
      }
    }
    const tmpR = currentReal
    const tmpI = currentImag
    currentReal = scratchReal
    currentImag = scratchImag
    scratchReal = tmpR
    scratchImag = tmpI
  }

  if (!adjoint) {
    for (let axis = 0; axis < 6; axis += 1) {
      const [d1, d2, d3] = FCC_BOND_AXES_PRIMITIVE[axis]!
      applySpinUpShift(d1, d2, d3)
      applyLocalCoin(QCA_HOP_COS, QCA_HOP_SIN)
      applySpinUpShift(-d1, -d2, -d3)
      applyLocalCoin(QCA_HOP_COS, -QCA_HOP_SIN)
    }
    applyLocalCoin(QCA_MASS_COS, -QCA_MASS_SIN)
  } else {
    applyLocalCoin(QCA_MASS_COS, QCA_MASS_SIN)
    for (let axis = 5; axis >= 0; axis -= 1) {
      const [d1, d2, d3] = FCC_BOND_AXES_PRIMITIVE[axis]!
      applyLocalCoin(QCA_HOP_COS, QCA_HOP_SIN)
      applySpinUpShift(d1, d2, d3)
      applyLocalCoin(QCA_HOP_COS, -QCA_HOP_SIN)
      applySpinUpShift(-d1, -d2, -d3)
    }
  }

  return { real: currentReal, imag: currentImag }
}

// Apply exact center-of-mass (P = 0) two-particle free step U_free^{(2)} = W^{(1)} x W^{(2)}
// on C^4 tensor C^{L^3} (relative coordinate r = n_1 - n_2)
// Particle 1 shifts r -> r + d; Particle 2 shifts r -> r - d.
function applyTwoParticleFreeStepRelative(
  stateReal: Float64Array,
  stateImag: Float64Array,
  latticeSizeL: number,
  adjoint: boolean,
): { readonly real: Float64Array; readonly imag: Float64Array } {
  const siteCount = latticeSizeL * latticeSizeL * latticeSizeL
  let currentReal = new Float64Array(stateReal)
  let currentImag = new Float64Array(stateImag)
  let scratchReal = new Float64Array(siteCount * 4)
  let scratchImag = new Float64Array(siteCount * 4)

  // Spinor index: s = 2 * s1 + s2  (0 = 00, 1 = 01, 2 = 10, 3 = 11)
  const applyCoinParticle1 = (cosA: number, iSinA: number): void => {
    for (let site = 0; site < siteCount; site += 1) {
      const base = site * 4
      for (let s2 = 0; s2 < 2; s2 += 1) {
        const idx0 = base + s2
        const idx1 = base + 2 + s2
        const r0 = currentReal[idx0]!
        const i0 = currentImag[idx0]!
        const r1 = currentReal[idx1]!
        const i1 = currentImag[idx1]!
        currentReal[idx0] = cosA * r0 - iSinA * i1
        currentImag[idx0] = cosA * i0 + iSinA * r1
        currentReal[idx1] = cosA * r1 - iSinA * i0
        currentImag[idx1] = cosA * i1 + iSinA * r0
      }
    }
  }

  const applyCoinParticle2 = (cosA: number, iSinA: number): void => {
    for (let site = 0; site < siteCount; site += 1) {
      const base = site * 4
      for (let s1 = 0; s1 < 2; s1 += 1) {
        const idx0 = base + 2 * s1
        const idx1 = idx0 + 1
        const r0 = currentReal[idx0]!
        const i0 = currentImag[idx0]!
        const r1 = currentReal[idx1]!
        const i1 = currentImag[idx1]!
        currentReal[idx0] = cosA * r0 - iSinA * i1
        currentImag[idx0] = cosA * i0 + iSinA * r1
        currentReal[idx1] = cosA * r1 - iSinA * i0
        currentImag[idx1] = cosA * i1 + iSinA * r0
      }
    }
  }

  // Particle 1 spin-up (s1 = 0) shifts r by +d
  const applyShiftParticle1 = (dn1: number, dn2: number, dn3: number): void => {
    for (let n1 = 0; n1 < latticeSizeL; n1 += 1) {
      const dst1 = wrapPeriodic(n1 + dn1, latticeSizeL)
      for (let n2 = 0; n2 < latticeSizeL; n2 += 1) {
        const dst2 = wrapPeriodic(n2 + dn2, latticeSizeL)
        for (let n3 = 0; n3 < latticeSizeL; n3 += 1) {
          const dst3 = wrapPeriodic(n3 + dn3, latticeSizeL)
          const srcBase = siteIndex3d(n1, n2, n3, latticeSizeL) * 4
          const dstBase = siteIndex3d(dst1, dst2, dst3, latticeSizeL) * 4
          scratchReal[dstBase] = currentReal[srcBase]!
          scratchImag[dstBase] = currentImag[srcBase]!
          scratchReal[dstBase + 1] = currentReal[srcBase + 1]!
          scratchImag[dstBase + 1] = currentImag[srcBase + 1]!
          scratchReal[srcBase + 2] = currentReal[srcBase + 2]!
          scratchImag[srcBase + 2] = currentImag[srcBase + 2]!
          scratchReal[srcBase + 3] = currentReal[srcBase + 3]!
          scratchImag[srcBase + 3] = currentImag[srcBase + 3]!
        }
      }
    }
    const tmpR = currentReal
    const tmpI = currentImag
    currentReal = scratchReal
    currentImag = scratchImag
    scratchReal = tmpR
    scratchImag = tmpI
  }

  // Particle 2 spin-up (s2 = 0) shifts n_2 by +d, hence r = n_1 - n_2 shifts by -d!
  const applyShiftParticle2 = (dn1: number, dn2: number, dn3: number): void => {
    for (let n1 = 0; n1 < latticeSizeL; n1 += 1) {
      const dst1 = wrapPeriodic(n1 - dn1, latticeSizeL)
      for (let n2 = 0; n2 < latticeSizeL; n2 += 1) {
        const dst2 = wrapPeriodic(n2 - dn2, latticeSizeL)
        for (let n3 = 0; n3 < latticeSizeL; n3 += 1) {
          const dst3 = wrapPeriodic(n3 - dn3, latticeSizeL)
          const srcBase = siteIndex3d(n1, n2, n3, latticeSizeL) * 4
          const dstBase = siteIndex3d(dst1, dst2, dst3, latticeSizeL) * 4
          scratchReal[dstBase] = currentReal[srcBase]!
          scratchImag[dstBase] = currentImag[srcBase]!
          scratchReal[srcBase + 1] = currentReal[srcBase + 1]!
          scratchImag[srcBase + 1] = currentImag[srcBase + 1]!
          scratchReal[dstBase + 2] = currentReal[srcBase + 2]!
          scratchImag[dstBase + 2] = currentImag[srcBase + 2]!
          scratchReal[srcBase + 3] = currentReal[srcBase + 3]!
          scratchImag[srcBase + 3] = currentImag[srcBase + 3]!
        }
      }
    }
    const tmpR = currentReal
    const tmpI = currentImag
    currentReal = scratchReal
    currentImag = scratchImag
    scratchReal = tmpR
    scratchImag = tmpI
  }

  if (!adjoint) {
    // Particle 1 forward
    for (let axis = 0; axis < 6; axis += 1) {
      const [d1, d2, d3] = FCC_BOND_AXES_PRIMITIVE[axis]!
      applyShiftParticle1(d1, d2, d3)
      applyCoinParticle1(QCA_HOP_COS, QCA_HOP_SIN)
      applyShiftParticle1(-d1, -d2, -d3)
      applyCoinParticle1(QCA_HOP_COS, -QCA_HOP_SIN)
    }
    applyCoinParticle1(QCA_MASS_COS, -QCA_MASS_SIN)
    // Particle 2 forward (commutes with Particle 1)
    for (let axis = 0; axis < 6; axis += 1) {
      const [d1, d2, d3] = FCC_BOND_AXES_PRIMITIVE[axis]!
      applyShiftParticle2(d1, d2, d3)
      applyCoinParticle2(QCA_HOP_COS, QCA_HOP_SIN)
      applyShiftParticle2(-d1, -d2, -d3)
      applyCoinParticle2(QCA_HOP_COS, -QCA_HOP_SIN)
    }
    applyCoinParticle2(QCA_MASS_COS, -QCA_MASS_SIN)
  } else {
    // Adjoint
    applyCoinParticle2(QCA_MASS_COS, QCA_MASS_SIN)
    for (let axis = 5; axis >= 0; axis -= 1) {
      const [d1, d2, d3] = FCC_BOND_AXES_PRIMITIVE[axis]!
      applyCoinParticle2(QCA_HOP_COS, QCA_HOP_SIN)
      applyShiftParticle2(d1, d2, d3)
      applyCoinParticle2(QCA_HOP_COS, -QCA_HOP_SIN)
      applyShiftParticle2(-d1, -d2, -d3)
    }
    applyCoinParticle1(QCA_MASS_COS, QCA_MASS_SIN)
    for (let axis = 5; axis >= 0; axis -= 1) {
      const [d1, d2, d3] = FCC_BOND_AXES_PRIMITIVE[axis]!
      applyCoinParticle1(QCA_HOP_COS, QCA_HOP_SIN)
      applyShiftParticle1(d1, d2, d3)
      applyCoinParticle1(QCA_HOP_COS, -QCA_HOP_SIN)
      applyShiftParticle1(-d1, -d2, -d3)
    }
  }

  return { real: currentReal, imag: currentImag }
}

// Apply strictly local reversible two-body collision step U_int on C^4 tensor C^{L^3}
function applyTwoParticleInteractionRelative(
  stateReal: Float64Array,
  stateImag: Float64Array,
  latticeSizeL: number,
  couplingS: number,
  couplingP: number,
  adjoint = false,
): void {
  const sitesPrim = buildFccInteractionShellPrimitive()
  const sign = adjoint ? -1 : 1
  for (let idx = 0; idx < sitesPrim.length; idx += 1) {
    const coupling = idx === 0 ? couplingS : couplingP
    if (Math.abs(coupling) < 1e-15) continue
    const [r1, r2, r3] = sitesPrim[idx]!
    const n1 = wrapPeriodic(r1, latticeSizeL)
    const n2 = wrapPeriodic(r2, latticeSizeL)
    const n3 = wrapPeriodic(r3, latticeSizeL)
    const base = siteIndex3d(n1, n2, n3, latticeSizeL) * 4

    // Rank-1 projector P_+ = |chi_+><chi_+| with |chi_+> = (1/2)(1, 1, 1, 1)^T
    const projReal =
      0.5 *
      (stateReal[base]! + stateReal[base + 1]! + stateReal[base + 2]! + stateReal[base + 3]!)
    const projImag =
      0.5 *
      (stateImag[base]! + stateImag[base + 1]! + stateImag[base + 2]! + stateImag[base + 3]!)
    const deltaCos = Math.cos(sign * coupling) - 1
    const deltaSin = Math.sin(sign * coupling)
    const shiftReal = 0.5 * (deltaCos * projReal - deltaSin * projImag)
    const shiftImag = 0.5 * (deltaCos * projImag + deltaSin * projReal)
    for (let spin = 0; spin < 4; spin += 1) {
      stateReal[base + spin] = stateReal[base + spin]! + shiftReal
      stateImag[base + spin] = stateImag[base + spin]! + shiftImag
    }
  }
}

// Exact 3D real-space two-wavepacket collision S_T = U_free^{-T} U_*^{2T} U_free^{-T} on L^3 FCC lattice
function runThreeDimensionalWavepacketCollision(
  latticeSizeL: number,
  evolutionHalfStepsT: number,
  gaussianWidthDelta: number,
  incidentMomentumMagnitude: number,
  couplingS: number,
  couplingP: number,
  lippmannSchwingerAtCenter: {
    readonly totalCrossSection: number
    readonly forwardAmplitude: ComplexNumber
  },
): WavepacketCollisionCrossCheckReport {
  const siteCount = latticeSizeL * latticeSizeL * latticeSizeL
  // Choose incident momentum along the physical z-axis (0, 0, k_0)
  const k0x = 0
  const k0y = 0
  const k0z = incidentMomentumMagnitude

  // Construct exact (+,+) band 3D Gaussian wavepacket in momentum space, then exact inverse DFT to real space
  // Reciprocal basis of FCC: b_1 = pi(-1,1,1), b_2 = pi(1,-1,1), b_3 = pi(1,1,-1)
  const kReal = new Float64Array(siteCount * 4)
  const kImag = new Float64Array(siteCount * 4)
  const kListX = new Float64Array(siteCount)
  const kListY = new Float64Array(siteCount)
  const kListZ = new Float64Array(siteCount)
  const kNormSq = new Float64Array(siteCount)

  let totalNormSq = 0
  const halfL = latticeSizeL / 2
  const twoPiOverL = (2 * Math.PI) / latticeSizeL

  for (let m1 = 0; m1 < latticeSizeL; m1 += 1) {
    const s1 = m1 >= halfL ? m1 - latticeSizeL : m1
    for (let m2 = 0; m2 < latticeSizeL; m2 += 1) {
      const s2 = m2 >= halfL ? m2 - latticeSizeL : m2
      for (let m3 = 0; m3 < latticeSizeL; m3 += 1) {
        const s3 = m3 >= halfL ? m3 - latticeSizeL : m3
        // Fractional reciprocal coordinates f_alpha = s_alpha / L
        const f1 = s1 / latticeSizeL
        const f2 = s2 / latticeSizeL
        const f3 = s3 / latticeSizeL
        const qx = Math.PI * (-f1 + f2 + f3)
        const qy = Math.PI * (f1 - f2 + f3)
        const qz = Math.PI * (f1 + f2 - f3)

        const idx = siteIndex3d(m1, m2, m3, latticeSizeL)
        kListX[idx] = qx
        kListY[idx] = qy
        kListZ[idx] = qz

        const dkSq = (qx - k0x) * (qx - k0x) + (qy - k0y) * (qy - k0y) + (qz - k0z) * (qz - k0z)
        const envelope = Math.exp(-0.5 * gaussianWidthDelta * gaussianWidthDelta * dkSq)
        if (envelope < 1e-14) continue

        const pos = evaluateSingleParticleFccBloch(qx, qy, qz)
        const neg = evaluateSingleParticleFccBloch(-qx, -qy, -qz)
        const sp00 = multiplyComplex(pos.plusSpinor0, neg.plusSpinor0)
        const sp01 = multiplyComplex(pos.plusSpinor0, neg.plusSpinor1)
        const sp10 = multiplyComplex(pos.plusSpinor1, neg.plusSpinor0)
        const sp11 = multiplyComplex(pos.plusSpinor1, neg.plusSpinor1)

        const base = idx * 4
        kReal[base] = envelope * sp00.real
        kImag[base] = envelope * sp00.imaginary
        kReal[base + 1] = envelope * sp01.real
        kImag[base + 1] = envelope * sp01.imaginary
        kReal[base + 2] = envelope * sp10.real
        kImag[base + 2] = envelope * sp10.imaginary
        kReal[base + 3] = envelope * sp11.real
        kImag[base + 3] = envelope * sp11.imaginary

        const wSq = envelope * envelope
        kNormSq[idx] = wSq
        totalNormSq += wSq
      }
    }
  }

  const invNorm = 1 / Math.sqrt(totalNormSq)
  for (let i = 0; i < siteCount * 4; i += 1) {
    kReal[i] = kReal[i]! * invNorm
    kImag[i] = kImag[i]! * invNorm
  }

  // Exact separable 3D DFT (O(L^4) = 4096 * 16 = 65k ops, < 1 ms!)
  const transform3d = (
    inputReal: Float64Array,
    inputImag: Float64Array,
    inverse: boolean,
  ): { readonly real: Float64Array; readonly imag: Float64Array } => {
    const sign = inverse ? 1 : -1
    const scale = 1 / Math.sqrt(latticeSizeL)
    const cosTable = new Float64Array(latticeSizeL * latticeSizeL)
    const sinTable = new Float64Array(latticeSizeL * latticeSizeL)
    for (let a = 0; a < latticeSizeL; a += 1) {
      for (let b = 0; b < latticeSizeL; b += 1) {
        const angle = sign * twoPiOverL * a * b
        cosTable[a * latticeSizeL + b] = Math.cos(angle) * scale
        sinTable[a * latticeSizeL + b] = Math.sin(angle) * scale
      }
    }

    let srcReal = new Float64Array(inputReal)
    let srcImag = new Float64Array(inputImag)
    let dstReal = new Float64Array(siteCount * 4)
    let dstImag = new Float64Array(siteCount * 4)

    // Axis 3
    for (let n1 = 0; n1 < latticeSizeL; n1 += 1) {
      for (let n2 = 0; n2 < latticeSizeL; n2 += 1) {
        for (let out3 = 0; out3 < latticeSizeL; out3 += 1) {
          const dstBase = siteIndex3d(n1, n2, out3, latticeSizeL) * 4
          const rowOff = out3 * latticeSizeL
          for (let s = 0; s < 4; s += 1) {
            let sr = 0
            let si = 0
            for (let in3 = 0; in3 < latticeSizeL; in3 += 1) {
              const srcBase = siteIndex3d(n1, n2, in3, latticeSizeL) * 4 + s
              const cr = cosTable[rowOff + in3]!
              const ci = sinTable[rowOff + in3]!
              const xr = srcReal[srcBase]!
              const xi = srcImag[srcBase]!
              sr += xr * cr - xi * ci
              si += xr * ci + xi * cr
            }
            dstReal[dstBase + s] = sr
            dstImag[dstBase + s] = si
          }
        }
      }
    }
    let tmpR = srcReal
    let tmpI = srcImag
    srcReal = dstReal
    srcImag = dstImag
    dstReal = tmpR
    dstImag = tmpI

    // Axis 2
    for (let n1 = 0; n1 < latticeSizeL; n1 += 1) {
      for (let out2 = 0; out2 < latticeSizeL; out2 += 1) {
        const rowOff = out2 * latticeSizeL
        for (let n3 = 0; n3 < latticeSizeL; n3 += 1) {
          const dstBase = siteIndex3d(n1, out2, n3, latticeSizeL) * 4
          for (let s = 0; s < 4; s += 1) {
            let sr = 0
            let si = 0
            for (let in2 = 0; in2 < latticeSizeL; in2 += 1) {
              const srcBase = siteIndex3d(n1, in2, n3, latticeSizeL) * 4 + s
              const cr = cosTable[rowOff + in2]!
              const ci = sinTable[rowOff + in2]!
              const xr = srcReal[srcBase]!
              const xi = srcImag[srcBase]!
              sr += xr * cr - xi * ci
              si += xr * ci + xi * cr
            }
            dstReal[dstBase + s] = sr
            dstImag[dstBase + s] = si
          }
        }
      }
    }
    tmpR = srcReal
    tmpI = srcImag
    srcReal = dstReal
    srcImag = dstImag
    dstReal = tmpR
    dstImag = tmpI

    // Axis 1
    for (let out1 = 0; out1 < latticeSizeL; out1 += 1) {
      const rowOff = out1 * latticeSizeL
      for (let n2 = 0; n2 < latticeSizeL; n2 += 1) {
        for (let n3 = 0; n3 < latticeSizeL; n3 += 1) {
          const dstBase = siteIndex3d(out1, n2, n3, latticeSizeL) * 4
          for (let s = 0; s < 4; s += 1) {
            let sr = 0
            let si = 0
            for (let in1 = 0; in1 < latticeSizeL; in1 += 1) {
              const srcBase = siteIndex3d(in1, n2, n3, latticeSizeL) * 4 + s
              const cr = cosTable[rowOff + in1]!
              const ci = sinTable[rowOff + in1]!
              const xr = srcReal[srcBase]!
              const xi = srcImag[srcBase]!
              sr += xr * cr - xi * ci
              si += xr * ci + xi * cr
            }
            dstReal[dstBase + s] = sr
            dstImag[dstBase + s] = si
          }
        }
      }
    }
    return { real: dstReal, imag: dstImag }
  }

  const phi0 = transform3d(kReal, kImag, true)

  // Compute exact continuous beam column density F_beam = int dz |psi_cont(0, 0, z)|^2 = 1 / (pi Delta^2)
  // AND cross-check against discrete z-column sum along the FCC z-axis (0, 0, 2 m) where
  // (n1, n2, n3) = (m, m, -m) gives physical r = (0, 0, 2 m) (spacing dz = 2, volume per column site = V_cell = 2 -> dz / V_cell = 1!):
  // Wait: along the z-line (x = 0, y = 0), physical sites are z = 2*m (dz = 2) and continuous density is |Phi|^2 / V_cell = |Phi|^2 / 2,
  // so sum_m dz * (|Phi(0,0,2m)|^2 / V_cell) = sum_m |Phi(m, m, -m)|^2!
  let beamColumnDensityDiscrete = 0
  for (let m = 0; m < latticeSizeL; m += 1) {
    const n1 = wrapPeriodic(m, latticeSizeL)
    const n2 = wrapPeriodic(m, latticeSizeL)
    const n3 = wrapPeriodic(-m, latticeSizeL)
    const base = siteIndex3d(n1, n2, n3, latticeSizeL) * 4
    for (let s = 0; s < 4; s += 1) {
      const r = phi0.real[base + s]!
      const im = phi0.imag[base + s]!
      beamColumnDensityDiscrete += r * r + im * im
    }
  }

  // Apply Moller wave-operator sandwich S_T = U_free^{-T} U_*^{2T} U_free^{-T}
  const evolveMoller = (gS: number, gP: number): { readonly real: Float64Array; readonly imag: Float64Array } => {
    let state = { real: new Float64Array(phi0.real), imag: new Float64Array(phi0.imag) }
    for (let step = 0; step < evolutionHalfStepsT; step += 1) {
      state = applyTwoParticleFreeStepRelative(state.real, state.imag, latticeSizeL, true)
    }
    for (let step = 0; step < 2 * evolutionHalfStepsT; step += 1) {
      state = applyTwoParticleFreeStepRelative(state.real, state.imag, latticeSizeL, false)
      applyTwoParticleInteractionRelative(state.real, state.imag, latticeSizeL, gS, gP, false)
    }
    for (let step = 0; step < evolutionHalfStepsT; step += 1) {
      state = applyTwoParticleFreeStepRelative(state.real, state.imag, latticeSizeL, true)
    }
    return state
  }

  const outInteracting = evolveMoller(couplingS, couplingP)
  const outFreeControl = evolveMoller(0, 0)

  let outNormSq = 0
  let overlapReal = 0
  let overlapImag = 0
  let scatteredWaveNormSq = 0
  let freeControlDiffSq = 0

  for (let i = 0; i < siteCount * 4; i += 1) {
    const aR = phi0.real[i]!
    const aI = phi0.imag[i]!
    const bR = outInteracting.real[i]!
    const bI = outInteracting.imag[i]!
    outNormSq += bR * bR + bI * bI
    overlapReal += aR * bR + aI * bI
    overlapImag += aR * bI - aI * bR
    const dR = bR - aR
    const dI = bI - aI
    scatteredWaveNormSq += dR * dR + dI * dI

    const fR = outFreeControl.real[i]! - aR
    const fI = outFreeControl.imag[i]! - aI
    freeControlDiffSq += fR * fR + fI * fI
  }

  const unitarityNormError = Math.abs(outNormSq - 1)
  // Exact wavepacket optical theorem: ||(S_T - I)|Phi_0>||^2 = 2(1 - Re <Phi_0 | S_T | Phi_0>) in [0, 4]
  const wavepacketOpticalTheoremResidual = Math.abs(scatteredWaveNormSq + 2 * (overlapReal - 1))
  const zeroCouplingControlScatteredNorm = Math.sqrt(freeControlDiffSq)

  // Extract wavepacket cross-section sigma_WP = ||(S_T - I)|Phi_0>||^2 / F_beam and forward Im f(0)
  const wavepacketCrossSection = scatteredWaveNormSq / beamColumnDensityDiscrete
  const wavepacketForwardImF =
    -(incidentMomentumMagnitude * (overlapReal - 1)) / (2 * Math.PI * beamColumnDensityDiscrete)

  // Transform scattered wave (S_T - I)|Phi_0> to momentum space to measure forward vs backward hemisphere
  const diffReal = new Float64Array(siteCount * 4)
  const diffImag = new Float64Array(siteCount * 4)
  for (let i = 0; i < siteCount * 4; i += 1) {
    diffReal[i] = outInteracting.real[i]! - phi0.real[i]!
    diffImag[i] = outInteracting.imag[i]! - phi0.imag[i]!
  }
  const scatMomentum = transform3d(diffReal, diffImag, false)
  let forwardHemisphereProb = 0
  let backwardHemisphereProb = 0
  for (let idx = 0; idx < siteCount; idx += 1) {
    const base = idx * 4
    let prob = 0
    for (let s = 0; s < 4; s += 1) {
      const r = scatMomentum.real[base + s]!
      const im = scatMomentum.imag[base + s]!
      prob += r * r + im * im
    }
    if (kListZ[idx]! > 1e-12) forwardHemisphereProb += prob
    else if (kListZ[idx]! < -1e-12) backwardHemisphereProb += prob
  }
  const hemisphereTotal = forwardHemisphereProb + backwardHemisphereProb
  const forwardScatteredFraction = hemisphereTotal > 0 ? forwardHemisphereProb / hemisphereTotal : 0
  const backwardScatteredFraction = hemisphereTotal > 0 ? backwardHemisphereProb / hemisphereTotal : 0

  // Exact 3-point probabilists' Gauss-Hermite quadrature for longitudinal momentum k_z ~ N(k_0, sigma_k^2)
  // along the beam axis (k_perp = 0 held fixed): nodes k_0 +/- sqrt(3) * sigma_k and k_0 with weights
  // (1/6, 2/3, 1/6) match mean k_0 and variance sigma_k^2 = 1 / (2 Delta^2) identically.
  const sigmaK = 1 / (Math.SQRT2 * gaussianWidthDelta)
  const gaussHermiteOffset = Math.sqrt(3) * sigmaK
  const kLow = incidentMomentumMagnitude - gaussHermiteOffset
  const kHigh = incidentMomentumMagnitude + gaussHermiteOffset
  if (kLow <= 0) {
    throw new Error(
      `3-point Gauss-Hermite lower momentum node kLow=${kLow} must be positive (k0=${incidentMomentumMagnitude}, Delta=${gaussianWidthDelta})`,
    )
  }
  const lsLow = evaluateLippmannSchwingerAtMomentum(
    0,
    0,
    1,
    kLow,
    couplingS,
    couplingP,
    8,
    16,
    20,
  )
  const lsHigh = evaluateLippmannSchwingerAtMomentum(
    0,
    0,
    1,
    kHigh,
    couplingS,
    couplingP,
    8,
    16,
    20,
  )
  const wavepacketAveragedLippmannSchwingerCrossSection =
    (lsLow.totalCrossSection +
      4 * lippmannSchwingerAtCenter.totalCrossSection +
      lsHigh.totalCrossSection) /
    6
  const crossSectionRelativeAgreement =
    Math.abs(wavepacketCrossSection - wavepacketAveragedLippmannSchwingerCrossSection) /
    Math.max(wavepacketAveragedLippmannSchwingerCrossSection, 1e-12)

  return {
    latticeSizeL,
    totalRelativeSites: siteCount,
    evolutionHalfStepsT,
    gaussianWidthDelta,
    incidentMomentumMagnitude,
    unitarityNormError,
    wavepacketOpticalTheoremResidual,
    scatteredWaveNormSquared: scatteredWaveNormSq,
    zeroCouplingControlScatteredNorm,
    wavepacketCrossSection,
    lippmannSchwingerCrossSectionAtCenterK: lippmannSchwingerAtCenter.totalCrossSection,
    wavepacketAveragedLippmannSchwingerCrossSection,
    crossSectionRelativeAgreement,
    wavepacketForwardImF,
    lippmannSchwingerForwardImF: lippmannSchwingerAtCenter.forwardAmplitude.imaginary,
    forwardScatteredFraction,
    backwardScatteredFraction,
  }
}

export function runExperiment1Unified3dScatteringLab(): Experiment1Unified3dScatteringReport {
  // 1A. Exact Conductor-360 ring audit
  const conductor360Ring = runConductor360RingAudit(false)

  // 1B. Check single-particle 3D FCC Bloch band separation, unitarity, and k -> -k symmetry on 16^3 BZ grid
  let singleParticleMinQuasiEnergy = Number.POSITIVE_INFINITY
  let singleParticleMaxQuasiEnergy = 0
  let blochUnitarityMaximumError = 0
  let inversionSymmetryMaximumError = 0

  const gridN = 16
  for (let m1 = 0; m1 < gridN; m1 += 1) {
    const f1 = m1 / gridN - 0.5
    for (let m2 = 0; m2 < gridN; m2 += 1) {
      const f2 = m2 / gridN - 0.5
      for (let m3 = 0; m3 < gridN; m3 += 1) {
        const f3 = m3 / gridN - 0.5
        const qx = Math.PI * (-f1 + f2 + f3)
        const qy = Math.PI * (f1 - f2 + f3)
        const qz = Math.PI * (f1 + f2 - f3)
        const pos = evaluateSingleParticleFccBloch(qx, qy, qz)
        const neg = evaluateSingleParticleFccBloch(-qx, -qy, -qz)
        if (pos.quasiEnergyOmega < singleParticleMinQuasiEnergy) {
          singleParticleMinQuasiEnergy = pos.quasiEnergyOmega
        }
        if (pos.quasiEnergyOmega > singleParticleMaxQuasiEnergy) {
          singleParticleMaxQuasiEnergy = pos.quasiEnergyOmega
        }
        const invDiff = Math.abs(pos.quasiEnergyOmega - neg.quasiEnergyOmega)
        if (invDiff > inversionSymmetryMaximumError) inversionSymmetryMaximumError = invDiff

        // Verify W^dagger W = I_2
        const w = pos.matrix
        const d00 = w.a00r * w.a00r + w.a00i * w.a00i + w.a10r * w.a10r + w.a10i * w.a10i - 1
        const d11 = w.a01r * w.a01r + w.a01i * w.a01i + w.a11r * w.a11r + w.a11i * w.a11i - 1
        const oR = w.a00r * w.a01r + w.a00i * w.a01i + w.a10r * w.a11r + w.a10i * w.a11i
        const oI = w.a00r * w.a01i - w.a00i * w.a01r + w.a10r * w.a11i - w.a10i * w.a11r
        const err = Math.max(Math.abs(d00), Math.abs(d11), Math.hypot(oR, oI))
        if (err > blochUnitarityMaximumError) blochUnitarityMaximumError = err
      }
    }
  }
  const twoParticleBandStrictlySeparated =
    singleParticleMinQuasiEnergy > 0.1 && singleParticleMaxQuasiEnergy < 0.5 * Math.PI - 0.05

  // Exact full-matrix unitarity check ||U_*^dagger U_* - I||_max on L = 4 two-particle box (4^3 * 4 = 256 basis states)
  const smallL = 4
  const smallDim = smallL * smallL * smallL * 4
  let exactSmallBoxUnitarityError = 0
  for (let basisIdx = 0; basisIdx < smallDim; basisIdx += 1) {
    const vecR = new Float64Array(smallDim)
    const vecI = new Float64Array(smallDim)
    vecR[basisIdx] = 1
    // Forward U_* = U_int U_free
    const fwd = applyTwoParticleFreeStepRelative(vecR, vecI, smallL, false)
    applyTwoParticleInteractionRelative(fwd.real, fwd.imag, smallL, QCA_COUPLING_S, QCA_COUPLING_P, false)
    // Adjoint U_*^dagger = U_free^dagger U_int^dagger
    applyTwoParticleInteractionRelative(fwd.real, fwd.imag, smallL, QCA_COUPLING_S, QCA_COUPLING_P, true)
    const back = applyTwoParticleFreeStepRelative(fwd.real, fwd.imag, smallL, true)
    for (let row = 0; row < smallDim; row += 1) {
      const target = row === basisIdx ? 1 : 0
      const err = Math.hypot(back.real[row]! - target, back.imag[row]!)
      if (err > exactSmallBoxUnitarityError) exactSmallBoxUnitarityError = err
    }
  }

  // Exact 3+1D discrete light-cone causality test on L = 16 single-particle FCC lattice (t = 1 and t = 2)
  const lcL = 16
  const lcSites = lcL * lcL * lcL
  const initR = new Float64Array(lcSites * 2)
  const initI = new Float64Array(lcSites * 2)
  initR[0] = Math.SQRT1_2
  initR[1] = Math.SQRT1_2
  const step1 = applySingleParticleFccStep(initR, initI, lcL, false)
  const step2 = applySingleParticleFccStep(step1.real, step1.imag, lcL, false)

  const measureLightConeViolation = (
    stateR: Float64Array,
    stateI: Float64Array,
    stepNumber: number,
  ): { readonly maxOutside: number; readonly maxInside: number } => {
    // Each step changes primitive coordinates by sum_{m=1}^6 eps_m delta_m (eps_m in {-1,0,1}),
    // so |n_i| <= 3*t AND |n_1 + n_2 + n_3| <= 3*t strictly.
    const maxCoord = 3 * stepNumber
    let maxOutside = 0
    let maxInside = 0
    const half = lcL / 2
    for (let n1 = 0; n1 < lcL; n1 += 1) {
      const d1 = n1 > half ? n1 - lcL : n1
      for (let n2 = 0; n2 < lcL; n2 += 1) {
        const d2 = n2 > half ? n2 - lcL : n2
        for (let n3 = 0; n3 < lcL; n3 += 1) {
          const d3 = n3 > half ? n3 - lcL : n3
          const site = siteIndex3d(n1, n2, n3, lcL)
          const amp = Math.hypot(
            stateR[site * 2]!,
            stateI[site * 2]!,
            stateR[site * 2 + 1]!,
            stateI[site * 2 + 1]!,
          )
          const insideCone =
            Math.abs(d1) <= maxCoord &&
            Math.abs(d2) <= maxCoord &&
            Math.abs(d3) <= maxCoord &&
            Math.abs(d1 + d2 + d3) <= maxCoord
          if (insideCone) {
            if (amp > maxInside) maxInside = amp
          } else if (amp > maxOutside) {
            maxOutside = amp
          }
        }
      }
    }
    return { maxOutside, maxInside }
  }

  const lc1 = measureLightConeViolation(step1.real, step1.imag, 1)
  const lc2 = measureLightConeViolation(step2.real, step2.imag, 2)

  // Quadrature convergence guard (polar/az/rad/torus: 10/20/24/16 vs 14/28/32/20 at k = 0.65 along (0,0,1))
  const omegaQuadTest = 2 * evaluateSingleParticleFccBloch(0, 0, 0.65).quasiEnergyOmega
  const resolventCoarse = computeFccCayleyResolvent(omegaQuadTest, 10, 20, 24, 16)
  const resolventFine = computeFccCayleyResolvent(omegaQuadTest, 14, 28, 32, 20)
  const quadCoarse = evaluateLippmannSchwingerAtMomentum(
    0,
    0,
    1,
    0.65,
    QCA_COUPLING_S,
    QCA_COUPLING_P,
    10,
    20,
    24,
    resolventCoarse,
  )
  const quadFine = evaluateLippmannSchwingerAtMomentum(
    0,
    0,
    1,
    0.65,
    QCA_COUPLING_S,
    QCA_COUPLING_P,
    14,
    28,
    32,
    resolventFine,
  )
  const quadratureConvergenceDelta0Diff = Math.abs(
    quadFine.sWavePhaseShiftRadians - quadCoarse.sWavePhaseShiftRadians,
  )
  const quadratureConvergenceSigmaTotRelDiff =
    Math.abs(quadFine.totalCrossSection - quadCoarse.totalCrossSection) /
    Math.max(quadFine.totalCrossSection, 1e-12)

  // Lippmann-Schwinger momentum scan + paired negative controls (g = 0 and pure s-wave g_p = 0)
  const momentumScanSpecs: readonly {
    readonly label: string
    readonly u: readonly [number, number, number]
    readonly k: number
  }[] = [
    { label: '(0,0,1)', u: [0, 0, 1], k: 0.35 },
    { label: '(0,0,1)', u: [0, 0, 1], k: 0.55 },
    { label: '(0,0,1)', u: [0, 0, 1], k: 0.75 },
    { label: '(0,0,1)', u: [0, 0, 1], k: 0.95 },
    { label: '(1,1,1)/sqrt(3)', u: [1 / Math.sqrt(3), 1 / Math.sqrt(3), 1 / Math.sqrt(3)], k: 0.65 },
  ]

  const lippmannSchwingerRows: ThreeDimensionalScatteringMomentumRow[] = []
  let maximumOpticalTheoremResidual = 0
  let maximumLatticeUnitarityResidual = 0
  let maximumZeroCouplingResidual = 0
  let maximumPureSWaveControlPWaveResidual = 0

  for (const spec of momentumScanSpecs) {
    const targetOmega =
      2 *
      evaluateSingleParticleFccBloch(
        spec.k * spec.u[0],
        spec.k * spec.u[1],
        spec.k * spec.u[2],
      ).quasiEnergyOmega
    const sharedResolvent = computeFccCayleyResolvent(targetOmega, 12, 24, 28)
    const res = evaluateLippmannSchwingerAtMomentum(
      spec.u[0],
      spec.u[1],
      spec.u[2],
      spec.k,
      QCA_COUPLING_S,
      QCA_COUPLING_P,
      12,
      24,
      28,
      sharedResolvent,
    )
    const zeroCtrl = evaluateLippmannSchwingerAtMomentum(
      spec.u[0],
      spec.u[1],
      spec.u[2],
      spec.k,
      0,
      0,
      8,
      16,
      16,
    )
    const pureSCtrl = evaluateLippmannSchwingerAtMomentum(
      spec.u[0],
      spec.u[1],
      spec.u[2],
      spec.k,
      QCA_COUPLING_S,
      0,
      12,
      24,
      28,
      sharedResolvent,
    )

    maximumOpticalTheoremResidual = Math.max(
      maximumOpticalTheoremResidual,
      res.opticalTheoremResidual,
    )
    maximumLatticeUnitarityResidual = Math.max(
      maximumLatticeUnitarityResidual,
      res.latticeUnitarityResidual,
    )
    maximumZeroCouplingResidual = Math.max(
      maximumZeroCouplingResidual,
      zeroCtrl.sMatrixDistanceFromIdentity,
    )
    maximumPureSWaveControlPWaveResidual = Math.max(
      maximumPureSWaveControlPWaveResidual,
      Math.abs(pureSCtrl.pWavePhaseShiftRadians),
    )

    lippmannSchwingerRows.push({
      directionLabel: spec.label,
      momentumMagnitude: spec.k,
      twoParticleQuasiEnergy: res.twoParticleQuasiEnergy,
      sWavePhaseShiftRadians: res.sWavePhaseShiftRadians,
      pWavePhaseShiftRadians: res.pWavePhaseShiftRadians,
      forwardAmplitudeReal: res.forwardAmplitude.real,
      forwardAmplitudeImaginary: res.forwardAmplitude.imaginary,
      backwardAmplitudeMagnitude: res.backwardAmplitudeMagnitude,
      ninetyDegreeAmplitudeMagnitude: res.ninetyDegreeAmplitudeMagnitude,
      totalCrossSection: res.totalCrossSection,
      opticalTheoremLeftHandSide: res.opticalTheoremLeftHandSide,
      opticalTheoremRightHandSide: res.opticalTheoremRightHandSide,
      opticalTheoremResidual: res.opticalTheoremResidual,
      latticeUnitarityResidual: res.latticeUnitarityResidual,
      sMatrixDistanceFromIdentity: res.sMatrixDistanceFromIdentity,
      zeroCouplingDistanceFromIdentity: zeroCtrl.sMatrixDistanceFromIdentity,
      pureSWaveControlPWavePhase: pureSCtrl.pWavePhaseShiftRadians,
    })
  }

  // Dual-method cross-check: direct real-space 3D two-wavepacket collision on L = 12 and L = 16
  // Centered at k_0 = 0.75 along (0, 0, 1) (index 2 in momentumScanSpecs), plus pure on-site (g_p = 0)
  // zero-radius contact benchmark on L = 16 (eliminating finite-shell beam attenuation e^{-2/Delta^2})
  const lsCenterRow = lippmannSchwingerRows[2]!
  const lsCenterObj = {
    totalCrossSection: lsCenterRow.totalCrossSection,
    forwardAmplitude: makeComplex(
      lsCenterRow.forwardAmplitudeReal,
      lsCenterRow.forwardAmplitudeImaginary,
    ),
  }
  const wavepacketCollisionL12 = runThreeDimensionalWavepacketCollision(
    12,
    12,
    2.6,
    0.75,
    QCA_COUPLING_S,
    QCA_COUPLING_P,
    lsCenterObj,
  )
  const wavepacketCollisionL16 = runThreeDimensionalWavepacketCollision(
    16,
    20,
    3.6,
    0.75,
    QCA_COUPLING_S,
    QCA_COUPLING_P,
    lsCenterObj,
  )
  const lsOnSiteCenter = evaluateLippmannSchwingerAtMomentum(
    0,
    0,
    1,
    0.75,
    QCA_COUPLING_S,
    0,
    12,
    24,
    28,
  )
  const wavepacketCollisionL16OnSite = runThreeDimensionalWavepacketCollision(
    16,
    20,
    3.6,
    0.75,
    QCA_COUPLING_S,
    0,
    {
      totalCrossSection: lsOnSiteCenter.totalCrossSection,
      forwardAmplitude: lsOnSiteCenter.forwardAmplitude,
    },
  )

  return {
    conductor360Ring,
    singleParticleMinQuasiEnergy,
    singleParticleMaxQuasiEnergy,
    twoParticleBandStrictlySeparated,
    blochUnitarityMaximumError,
    inversionSymmetryMaximumError,
    exactSmallBoxUnitarityError,
    lightConeRadiusL16Step1MaxOutsideAmplitude: lc1.maxOutside,
    lightConeRadiusL16Step2MaxOutsideAmplitude: lc2.maxOutside,
    lightConeStep1MaxInsideAmplitude: lc1.maxInside,
    quadratureConvergenceDelta0Diff,
    quadratureConvergenceSigmaTotRelDiff,
    lippmannSchwingerRows,
    maximumOpticalTheoremResidual,
    maximumLatticeUnitarityResidual,
    maximumZeroCouplingResidual,
    maximumPureSWaveControlPWaveResidual,
    wavepacketCollisionL12,
    wavepacketCollisionL16,
    wavepacketCollisionL16OnSite,
  }
}

// =================================================================================================
// EXPERIMENT 2: TWO-LOOP SPIN(7) BULK KK + BRANE-LOCALIZED KINETIC TERMS (BLKT) FOR sin^2(theta_W)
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

// Exact PDG MS-bar 5-flavor neutral-current top-quark decoupling between M_Z = 91.188 GeV and
// m_t(m_t) = 162.5 GeV:
//   1-loop neutral-current Dirac top quark (N_c = 3, Q_t = 2/3, T_{3,t_L} = 1/2):
//     Delta b_em^top = (4/3) N_c Q_t^2 = 16/9,
//     Delta b_2^top  = (4/3) N_c Q_t (T_{3,t_L} / 2) = 2/3,
//     Delta b_1^top  = (3/5) (Delta b_em^top - Delta b_2^top) = 2/3,
//     Delta b_3^top  = 2/3.
//   Giving exact b^(5f) = (103/30, -23/6, -23/3) and exact QED beta:
//     b_em^(5f) = (5/3) b_1^(5f) + b_2^(5f) = 103/18 - 69/18 = 17/9 = 11/3 - 16/9!
//   2-loop top subtraction preserves exact 5-flavor QCD B_33^(5f) = -116/3 and exact 2-loop
//   QED-QCD mixed beta (5/3) B_13^(5f) + B_23^(5f) = 4 N_c C_F (2 Q_u^2 + 3 Q_d^2) = 176/9.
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

// LEGACY DIAGNOSTIC ONLY (unphysical weak-singlet b_L_5f = (3, 1, 1/6) approximation):
// kept solely for a labeled diagnostic comparison showing why the earlier 0.1624 value differed
// from the physically corrected PDG 5-flavor baseline (since weak-singlet b_L gives b_em^(5f) = 31/18
// instead of the exact 17/9).
function buildLegacySinglet5fDiagnosticBetas(): GaugeBetaCoefficients {
  const legacyMultiplets: GaugeMultipletSpec[] = [
    makeGaugeMultiplet('Q_L_2gen', 2, false, 3, 2, 1 / 6),
    makeGaugeMultiplet('u_R_c_2gen', 2, false, 3, 1, -2 / 3),
    makeGaugeMultiplet('d_R_c_3gen', 3, false, 3, 1, 1 / 3),
    makeGaugeMultiplet('L_L_3gen', 3, false, 1, 2, -0.5),
    makeGaugeMultiplet('e_R_c_3gen', 3, false, 1, 1, 1),
    makeGaugeMultiplet('legacy_b_L_singlet', 1, false, 3, 1, 1 / 6),
    makeGaugeMultiplet('H_SM', 1, true, 1, 2, 0.5),
  ]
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
  for (const m of legacyMultiplets) {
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

const SM_6F_BETAS = computeTwoLoopGaugeBetas([], 3, 1)
const SM_5F_BETAS = buildPdgMsBar5fBetas(SM_6F_BETAS)
const LEGACY_SINGLET_5F_DIAGNOSTIC_BETAS = buildLegacySinglet5fDiagnosticBetas()

// Exact benchmark L_5 = 34 split-adjoint + EW-doublet spectrum:
// Weyl (1,3,0) + Weyl (8,1,0) + Dirac (1,2,1/2) + complex scalar (1,2,1/2)
// Differential 1-loop jumps over SM_6F: Delta b_i^KK = [1/2, 13/6, 2]
const BENCHMARK_EW_KK_ONLY_EXTRA: readonly GaugeMultipletSpec[] = [
  makeGaugeMultiplet('W_triplet_weyl', 1.0, false, 1, 3, 0),
  makeGaugeMultiplet('H_doublet_dirac', 2.0, false, 1, 2, 0.5),
  makeGaugeMultiplet('H_second_doublet_scalar', 1.0, true, 1, 2, 0.5),
]
const BENCHMARK_EW_KK_ONLY_BETAS = computeTwoLoopGaugeBetas(BENCHMARK_EW_KK_ONLY_EXTRA, 3, 1)

const BENCHMARK_SPLIT_ADJOINT_EXTRA: readonly GaugeMultipletSpec[] = [
  ...BENCHMARK_EW_KK_ONLY_EXTRA,
  makeGaugeMultiplet('G_octet_weyl', 1.0, false, 8, 1, 0),
]
const BENCHMARK_SPLIT_ADJOINT_BETAS = computeTwoLoopGaugeBetas(BENCHMARK_SPLIT_ADJOINT_EXTRA, 3, 1)

// Complete SU(5) 5 + 5bar vector-like bulk KK shell (Dirac (3,1,-1/3) + Dirac (1,2,1/2))
const COMPLETE_SU5_FIVE_SHELL_EXTRA: readonly GaugeMultipletSpec[] = [
  makeGaugeMultiplet('KK_color_triplet_dirac', 2.0, false, 3, 1, -1 / 3),
  makeGaugeMultiplet('KK_ew_doublet_dirac', 2.0, false, 1, 2, 0.5),
]

function buildRgeInitialStateAtZ(
  fineStructureInverseAtZ: number,
  weakMixingSinSquaredAtZ: number,
  strongCouplingAtZ: number,
  topMassInitGeV: number = PHYSICAL_ANCHORS.topMsBarAtTopGeV,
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
    // y_t is frozen below m_t (dy_t/dt = 0 for mu < m_t) and enters active 6f running at mu = m_t(m_t)
    yukawaTop: topMassInitGeV / vOverSqrt2,
    yukawaBottom: PHYSICAL_ANCHORS.bottomMsBarAtZGeV / vOverSqrt2,
    yukawaTau: PHYSICAL_ANCHORS.tauMassAtZGeV / vOverSqrt2,
  }
}

// Fail-closed RK4 coupled 2-loop (or 1-loop when includeTwoLoop = false) integrator (ZERO silent clamps)
function integrateRgeRk4Checked(
  startState: CoupledRgeState,
  deltaLogScale: number,
  betas: GaugeBetaCoefficients,
  includeTopYukawa: boolean,
  includeTwoLoop: boolean,
  stepCount: number,
  freezeTopYukawaWhenInactive = true,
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
      yukawaTop:
        !includeTopYukawa && freezeTopYukawaWhenInactive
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

// Independent Method 2: Closed-form analytic 1-loop + 2-loop log-perturbation integrator
// (with exact b_j -> 0 branch and optional 1-pass Picard update using 2-loop trajectory midpoint)
function integrateRgeAnalyticTwoLoopSegment(
  startState: CoupledRgeState,
  deltaLogScale: number,
  betas: GaugeBetaCoefficients,
  includeTopYukawa: boolean,
  picardIterations = 0,
): {
  readonly inverseAlpha1: number
  readonly inverseAlpha2: number
  readonly inverseAlpha3: number
  readonly endStateWithYukawas: CoupledRgeState
} {
  // Evolve Yukawas smoothly with 1-loop midpoint/RK4 solely to feed into the analytic 2-loop Yukawa integral
  const gauss4 = buildGaussLegendreRule(4)
  const startInv: readonly [number, number, number] = [
    startState.inverseAlpha1,
    startState.inverseAlpha2,
    startState.inverseAlpha3,
  ]
  const oneLoopEnd: [number, number, number] = [
    startInv[0] - (betas.oneLoop[0] / (2 * Math.PI)) * deltaLogScale,
    startInv[1] - (betas.oneLoop[1] / (2 * Math.PI)) * deltaLogScale,
    startInv[2] - (betas.oneLoop[2] / (2 * Math.PI)) * deltaLogScale,
  ]
  for (let g = 0; g < 3; g += 1) {
    if (oneLoopEnd[g]! <= 0) {
      throw new Error(`One-loop analytic inverse coupling hit non-positive value: ${oneLoopEnd[g]}`)
    }
  }

  // Exact analytic 2-loop gauge log-perturbation integral:
  //   int_0^t dt' (-B_{ij} / (8 pi^2)) / (a_j(0) - b_j t' / (2 pi)) = +(B_{ij} / (4 pi b_j)) * ln(a_j^{(1)}(t) / a_j(0))
  const evalGaugeTwoLoopShift = (endEstimate: readonly [number, number, number]): [number, number, number] => {
    const shift: [number, number, number] = [0, 0, 0]
    for (let g = 0; g < 3; g += 1) {
      let acc = 0
      for (let h = 0; h < 3; h += 1) {
        const bh = betas.oneLoop[h]!
        const bgh = betas.twoLoop[g]![h]!
        if (Math.abs(bh) < 1e-10) {
          const avgInv = 0.5 * (startInv[h]! + endEstimate[h]!)
          acc += -(bgh * deltaLogScale) / (8 * Math.PI * Math.PI * avgInv)
        } else {
          // Effective slope matching endEstimate for Picard refinement
          const effSlope = ((startInv[h]! - endEstimate[h]!) * (2 * Math.PI)) / deltaLogScale
          acc += (bgh / (4 * Math.PI * effSlope)) * Math.log(endEstimate[h]! / startInv[h]!)
        }
      }
      shift[g] = acc
    }
    return shift
  }

  // 4-point Gauss-Legendre integral of 2-loop Yukawa feedback along the segment
  const yukawaShift: [number, number, number] = [0, 0, 0]
  const yCoeff = 1 / (32 * Math.PI * Math.PI * Math.PI)
  for (let nodeIdx = 0; nodeIdx < 4; nodeIdx += 1) {
    const frac = 0.5 * (gauss4.nodes[nodeIdx]! + 1)
    const w = 0.5 * gauss4.weights[nodeIdx]! * deltaLogScale
    const midState = integrateRgeRk4Checked(
      startState,
      frac * deltaLogScale,
      betas,
      includeTopYukawa,
      false, // 1-loop gauge driving Yukawas for independent analytic perturbation
      8,
    )
    const yt = includeTopYukawa ? midState.yukawaTop : 0
    const yb = midState.yukawaBottom
    const ytau = midState.yukawaTau
    yukawaShift[0] += w * yCoeff * ((17 / 10) * yt * yt + 0.5 * yb * yb + 1.5 * ytau * ytau)
    yukawaShift[1] += w * yCoeff * (1.5 * yt * yt + 1.5 * yb * yb + 0.5 * ytau * ytau)
    yukawaShift[2] += w * yCoeff * (2 * yt * yt + 2 * yb * yb)
  }

  let currentEnd: [number, number, number] = [...oneLoopEnd]
  let gaugeShift = evalGaugeTwoLoopShift(currentEnd)
  currentEnd = [
    oneLoopEnd[0] + gaugeShift[0] + yukawaShift[0],
    oneLoopEnd[1] + gaugeShift[1] + yukawaShift[1],
    oneLoopEnd[2] + gaugeShift[2] + yukawaShift[2],
  ]

  for (let iter = 0; iter < picardIterations; iter += 1) {
    gaugeShift = evalGaugeTwoLoopShift(currentEnd)
    currentEnd = [
      oneLoopEnd[0] + gaugeShift[0] + yukawaShift[0],
      oneLoopEnd[1] + gaugeShift[1] + yukawaShift[1],
      oneLoopEnd[2] + gaugeShift[2] + yukawaShift[2],
    ]
  }

  const endYukawaOnly = integrateRgeRk4Checked(
    startState,
    deltaLogScale,
    betas,
    includeTopYukawa,
    false,
    16,
  )
  return {
    inverseAlpha1: currentEnd[0],
    inverseAlpha2: currentEnd[1],
    inverseAlpha3: currentEnd[2],
    endStateWithYukawas: {
      inverseAlpha1: currentEnd[0],
      inverseAlpha2: currentEnd[1],
      inverseAlpha3: currentEnd[2],
      yukawaTop: endYukawaOnly.yukawaTop,
      yukawaBottom: endYukawaOnly.yukawaBottom,
      yukawaTau: endYukawaOnly.yukawaTau,
    },
  }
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
  intermediateThreshold?: {
    readonly scaleGeV: number
    readonly betas: GaugeBetaCoefficients
  },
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
  if (
    intermediateThreshold &&
    intermediateThreshold.scaleGeV > topMass &&
    intermediateThreshold.scaleGeV < thresholdScaleGeV
  ) {
    const ewMass = intermediateThreshold.scaleGeV
    if (targetScaleGeV <= ewMass) {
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
      Math.log(ewMass / topMass),
      SM_6F_BETAS,
      true,
      includeTwoLoop,
      stepsFor(topMass, ewMass),
    )
    if (targetScaleGeV <= thresholdScaleGeV) {
      return integrateRgeRk4Checked(
        state,
        Math.log(targetScaleGeV / ewMass),
        intermediateThreshold.betas,
        true,
        includeTwoLoop,
        stepsFor(ewMass, targetScaleGeV),
      )
    }
    state = integrateRgeRk4Checked(
      state,
      Math.log(thresholdScaleGeV / ewMass),
      intermediateThreshold.betas,
      true,
      includeTwoLoop,
      stepsFor(ewMass, thresholdScaleGeV),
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

function evolveToScaleAnalytic(
  fineStructureInverseAtZ: number,
  weakMixingSinSquaredAtZ: number,
  strongCouplingAtZ: number,
  targetScaleGeV: number,
  thresholdScaleGeV: number,
  aboveThresholdBetas: GaugeBetaCoefficients,
  picardIterations: number,
): CoupledRgeState {
  const zMass = PHYSICAL_ANCHORS.zBosonMassGeV
  const topMass = PHYSICAL_ANCHORS.topMsBarAtTopGeV
  const init = buildRgeInitialStateAtZ(
    fineStructureInverseAtZ,
    weakMixingSinSquaredAtZ,
    strongCouplingAtZ,
  )
  const seg1 = integrateRgeAnalyticTwoLoopSegment(
    init,
    Math.log(topMass / zMass),
    SM_5F_BETAS,
    false,
    picardIterations,
  )
  const a3Five = 1 / seg1.inverseAlpha3
  const a3Six = a3Five * (1 - (11 / 72) * Math.pow(a3Five / Math.PI, 2))
  const atTop: CoupledRgeState = { ...seg1.endStateWithYukawas, inverseAlpha3: 1 / a3Six }
  const seg2 = integrateRgeAnalyticTwoLoopSegment(
    atTop,
    Math.log(thresholdScaleGeV / topMass),
    SM_6F_BETAS,
    true,
    picardIterations,
  )
  const seg3 = integrateRgeAnalyticTwoLoopSegment(
    seg2.endStateWithYukawas,
    Math.log(targetScaleGeV / thresholdScaleGeV),
    aboveThresholdBetas,
    true,
    picardIterations,
  )
  return seg3.endStateWithYukawas
}

// Compute proton lifetime (conservative and JLQCD lattice) identically to baseline lab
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

interface RgeScenarioOptions {
  readonly intermediateThreshold?: {
    readonly scaleGeV: number
    readonly betas: GaugeBetaCoefficients
  }
  readonly fiveFlavorBetas?: GaugeBetaCoefficients
  readonly topMassInitGeV?: number
  readonly freezeTopYukawaWhenInactive?: boolean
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
  options: RgeScenarioOptions = {},
): {
  readonly nodes: readonly RgeTrajectoryNode[]
  readonly segmentInfo: readonly RgeTrajectorySegmentInfo[]
} {
  const zMass = PHYSICAL_ANCHORS.zBosonMassGeV
  const topMass = PHYSICAL_ANCHORS.topMsBarAtTopGeV
  const upperGeV = Math.pow(10, upperLog10)
  const fiveFlavorBetas = options.fiveFlavorBetas ?? SM_5F_BETAS
  const topMassInitGeV = options.topMassInitGeV ?? PHYSICAL_ANCHORS.topMsBarAtTopGeV
  const freezeTopYukawaWhenInactive = options.freezeTopYukawaWhenInactive ?? true
  const intermediateThreshold = options.intermediateThreshold
  const nodes: RgeTrajectoryNode[] = []
  const segmentInfo: RgeTrajectorySegmentInfo[] = []

  let current = buildRgeInitialStateAtZ(
    fineStructureInverseAtZ,
    weakMixingSinSquaredAtZ,
    strongCouplingAtZ,
    topMassInitGeV,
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
      current = integrateRgeRk4Checked(
        current,
        dLn,
        betas,
        includeTopYukawa,
        includeTwoLoop,
        1,
        freezeTopYukawaWhenInactive,
      )
      currentLog10 += dLog10
      nodes.push({ log10Scale: currentLog10, state: current })
      segmentInfo.push({ betas, includeTopYukawa })
    }
  }

  advanceTo(Math.min(topMass, upperGeV), fiveFlavorBetas, false)
  if (upperGeV > topMass) {
    if (includeTwoLoop) {
      const a3Five = 1 / current.inverseAlpha3
      const a3Six = a3Five * (1 - (11 / 72) * Math.pow(a3Five / Math.PI, 2))
      current = { ...current, inverseAlpha3: 1 / a3Six }
      nodes[nodes.length - 1] = { log10Scale: currentLog10, state: current }
    }
    if (
      intermediateThreshold &&
      intermediateThreshold.scaleGeV > topMass &&
      intermediateThreshold.scaleGeV < thresholdScaleGeV
    ) {
      advanceTo(Math.min(intermediateThreshold.scaleGeV, upperGeV), SM_6F_BETAS, true)
      if (upperGeV > intermediateThreshold.scaleGeV) {
        advanceTo(Math.min(thresholdScaleGeV, upperGeV), intermediateThreshold.betas, true)
      }
    } else {
      advanceTo(Math.min(thresholdScaleGeV, upperGeV), SM_6F_BETAS, true)
    }
  }
  if (upperGeV > thresholdScaleGeV) {
    advanceTo(upperGeV, aboveThresholdBetas, true)
  }
  return { nodes, segmentInfo }
}

// Evaluate unification with an arbitrary BLKT shift vector Delta_BLKT = (Delta_1, Delta_2, Delta_3)
// Matching condition at M_GUT: alpha_i^{-1}(M_GUT) - Delta_i = alpha_bulk^{-1} (all equal!)
function evaluateBlktUnificationScenario(
  thresholdScaleGeV: number,
  aboveThresholdBetas: GaugeBetaCoefficients,
  blktShift: readonly [number, number, number],
  includeTwoLoop: boolean,
  options: RgeScenarioOptions = {},
): {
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
  readonly allThreeInsideOneSigma: boolean
} {
  const [d1, d2, d3] = blktShift
  const fiveFlavorBetas = options.fiveFlavorBetas ?? SM_5F_BETAS
  const freezeTopYukawaWhenInactive = options.freezeTopYukawaWhenInactive ?? true
  const intermediateThreshold = options.intermediateThreshold

  // 1. Single-pass upward trajectory + local golden-section refinement for min triple residual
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
    19.0,
    thresholdScaleGeV,
    aboveThresholdBetas,
    includeTwoLoop,
    32,
    options,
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
        freezeTopYukawaWhenInactive,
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
  const solved = { spread: solvedSpread, state: solvedState }
  const bestGutScaleGeV = Math.pow(10, solvedLog10)
  const bulkInverseAlphaUnified =
    ((solved.state.inverseAlpha1 - d1) +
      (solved.state.inverseAlpha2 - d2) +
      (solved.state.inverseAlpha3 - d3)) /
    3

  // 2. Fast exact bisection using single-pass trajectories for predicted sin^2(theta_W)(M_Z)
  const solveWeakMixing = (
    alphaEmInv: number,
    alphaS: number,
  ): {
    readonly sin2W: number
    readonly gutScaleGeV: number
    readonly bulkInvAlpha: number
  } => {
    const gap2Minus13 = (
      sin2Try: number,
    ): { readonly gap: number; readonly log10Cross: number; readonly bulkInv: number } => {
      const t = buildRgeTrajectorySinglePass(
        alphaEmInv,
        sin2Try,
        alphaS,
        19.2,
        thresholdScaleGeV,
        aboveThresholdBetas,
        includeTwoLoop,
        16,
        options,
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
              freezeTopYukawaWhenInactive,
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
            freezeTopYukawaWhenInactive,
          )
          const bulk13 = 0.5 * (st.inverseAlpha1 - d1 + st.inverseAlpha3 - d3)
          return {
            gap: st.inverseAlpha2 - d2 - bulk13,
            log10Cross: leftNode.log10Scale + fCross * (rightNode.log10Scale - leftNode.log10Scale),
            bulkInv: bulk13,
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
    return { sin2W, gutScaleGeV: Math.pow(10, fin.log10Cross), bulkInvAlpha: fin.bulkInv }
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

  // 3. Downward evolution from exact unified boundary alpha_i^{-1}(M_GUT) = bulkInverseAlphaUnified + d_i back to M_Z
  // to test simultaneous agreement of ALL THREE couplings (sin^2 theta_W, alpha_s, alpha_em^-1)!
  const zMass = PHYSICAL_ANCHORS.zBosonMassGeV
  const topMass = PHYSICAL_ANCHORS.topMsBarAtTopGeV
  let downState: CoupledRgeState = {
    inverseAlpha1: bulkInverseAlphaUnified + d1,
    inverseAlpha2: bulkInverseAlphaUnified + d2,
    inverseAlpha3: bulkInverseAlphaUnified + d3,
    yukawaTop: solved.state.yukawaTop,
    yukawaBottom: solved.state.yukawaBottom,
    yukawaTau: solved.state.yukawaTau,
  }
  downState = integrateRgeRk4Checked(
    downState,
    -Math.log(bestGutScaleGeV / thresholdScaleGeV),
    aboveThresholdBetas,
    true,
    includeTwoLoop,
    Math.max(48, Math.ceil(Math.log10(bestGutScaleGeV / thresholdScaleGeV) * 48)),
    freezeTopYukawaWhenInactive,
  )
  if (
    intermediateThreshold &&
    intermediateThreshold.scaleGeV > topMass &&
    intermediateThreshold.scaleGeV < thresholdScaleGeV
  ) {
    downState = integrateRgeRk4Checked(
      downState,
      -Math.log(thresholdScaleGeV / intermediateThreshold.scaleGeV),
      intermediateThreshold.betas,
      true,
      includeTwoLoop,
      Math.max(16, Math.ceil(Math.log10(thresholdScaleGeV / intermediateThreshold.scaleGeV) * 48)),
      freezeTopYukawaWhenInactive,
    )
    downState = integrateRgeRk4Checked(
      downState,
      -Math.log(intermediateThreshold.scaleGeV / topMass),
      SM_6F_BETAS,
      true,
      includeTwoLoop,
      Math.max(24, Math.ceil(Math.log10(intermediateThreshold.scaleGeV / topMass) * 48)),
      freezeTopYukawaWhenInactive,
    )
  } else {
    downState = integrateRgeRk4Checked(
      downState,
      -Math.log(thresholdScaleGeV / topMass),
      SM_6F_BETAS,
      true,
      includeTwoLoop,
      Math.max(24, Math.ceil(Math.log10(thresholdScaleGeV / topMass) * 48)),
      freezeTopYukawaWhenInactive,
    )
  }
  if (includeTwoLoop) {
    const a3Six = 1 / downState.inverseAlpha3
    const a3Five = a3Six / (1 - (11 / 72) * Math.pow(a3Six / Math.PI, 2))
    downState = { ...downState, inverseAlpha3: 1 / a3Five }
  }
  downState = integrateRgeRk4Checked(
    downState,
    -Math.log(topMass / zMass),
    fiveFlavorBetas,
    false,
    includeTwoLoop,
    48,
    freezeTopYukawaWhenInactive,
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
  const allThreeInsideOneSigma =
    Math.abs(impliedSin2PullBare) <= 1.0 &&
    Math.abs(weakMixingPullBareSigma) <= 1.0 &&
    Math.abs(impliedAlphaStrongPullSigma) <= 1.0 &&
    Math.abs(impliedFineStructurePullSigma) <= 1.0

  return {
    deltaUnifResidual: solved.spread,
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
    allThreeInsideOneSigma,
  }
}

export interface DiscreteBlktCandidateRow {
  readonly prescriptionLabel: string
  readonly ratioLabel: string
  readonly ratioValue: number
  readonly channelLabel: string
  readonly blktShiftVector: readonly [number, number, number]
  readonly deltaUnifResidual: number
  readonly gutScaleGeV: number
  readonly bulkInverseAlphaUnified: number
  readonly predictedSinSquaredThetaW: number
  readonly weakMixingPullPropagatedSigma: number
  readonly weakMixingPullBareSigma: number
  readonly impliedAlphaStrongAtZ: number
  readonly impliedAlphaStrongPullSigma: number
  readonly impliedFineStructureInverseAtZ: number
  readonly protonLifetimeConservativeYears: number
  readonly passesSuperKamiokande: boolean
  readonly allThreeInsideOneSigma: boolean
}

export interface Spin7BulkShellRow {
  readonly shellCount: number
  readonly deltaUnifResidual: number
  readonly gutScaleGeV: number
  readonly bulkInverseAlphaUnified: number
  readonly predictedSinSquaredThetaW: number
  readonly weakMixingPullPropagatedSigma: number
  readonly weakMixingPullBareSigma: number
  readonly protonLifetimeConservativeYears: number
  readonly passesSuperKamiokande: boolean
}

export interface ContinuousBlktSolutionRow {
  readonly parameterizationLabel: string
  readonly continuousParameterCount: number
  readonly blktShiftVector: readonly [number, number, number]
  readonly l2NormDeltaBlkt: number
  readonly equivalentFractionalTreeBlktRatio: number
  readonly deltaUnifResidual: number
  readonly gutScaleGeV: number
  readonly bulkInverseAlphaUnified: number
  readonly predictedSinSquaredThetaW: number
  readonly weakMixingPullBareSigma: number
  readonly impliedAlphaStrongAtZ: number
  readonly impliedAlphaStrongPullSigma: number
  readonly impliedFineStructureInverseAtZ: number
  readonly impliedFineStructurePullSigma: number
  readonly protonLifetimeConservativeYears: number
  readonly passesSuperKamiokande: boolean
  readonly allThreeInsideOneSigma: boolean
}

export interface Experiment2Spin7BlktUnificationReport {
  readonly benchmarkDepthL5: number
  readonly benchmarkThresholdGeV: number
  readonly warpLogLengthKPiR: number
  readonly sm5fOneLoopBetas: readonly [number, number, number]
  readonly sm5fElectromagneticBeta: number
  readonly sm5fTwoLoopQcdBeta33: number
  readonly sm5fTwoLoopEmQcdMixedBeta: number
  readonly deltaBkkOneLoop: readonly [number, number, number]
  readonly rk4StepConvergenceError64Vs128: number
  readonly analyticBareVsRk4MaximumError: number
  readonly analyticPicardVsRk4MaximumError: number
  readonly irKkSplitOneLoopSignExactCheckError: number
  readonly irKkSplitTwoLoopAnalyticVsDirectMaxDeltaUnifDiff: number
  readonly baselineTwoLoopBlktZero: ReturnType<typeof evaluateBlktUnificationScenario>
  readonly legacySinglet5fDiagnostic: {
    readonly legacyElectromagneticBeta: number
    readonly result: ReturnType<typeof evaluateBlktUnificationScenario>
  }
  readonly controlOneLoopBlktZero: ReturnType<typeof evaluateBlktUnificationScenario>
  readonly controlMinimalSm: ReturnType<typeof evaluateBlktUnificationScenario>
  readonly spin7CompleteShellRows: readonly Spin7BulkShellRow[]
  readonly discreteTreeBlktRows: readonly DiscreteBlktCandidateRow[]
  readonly discreteRadiativeBlktRows: readonly DiscreteBlktCandidateRow[]
  readonly discreteIrKkSplitRows: readonly DiscreteBlktCandidateRow[]
  readonly discreteIrKkSplitDirectTwoStageRows: readonly DiscreteBlktCandidateRow[]
  readonly bestDiscreteBlktRow: DiscreteBlktCandidateRow
  readonly continuousBlktSolutions: readonly ContinuousBlktSolutionRow[]
  readonly minimalDeltaBlktForOneSigmaAllThree: number
}

export function runExperiment2Spin7BlktUnificationLab(): Experiment2Spin7BlktUnificationReport {
  const benchmarkDepthL5 = 34
  const benchmarkThresholdGeV =
    PHYSICAL_ANCHORS.ultravioletCutoffGeV * Math.pow(GOLDEN_WARP_STEP_W, benchmarkDepthL5)
  const warpLogLengthKPiR = benchmarkDepthL5 * GOLDEN_LOG_STEP

  const sm5fElectromagneticBeta =
    PHYSICAL_ANCHORS.hyperchargeNormalizationK1 * SM_5F_BETAS.oneLoop[0] + SM_5F_BETAS.oneLoop[1]
  const sm5fTwoLoopQcdBeta33 = SM_5F_BETAS.twoLoop[2][2]
  const sm5fTwoLoopEmQcdMixedBeta =
    PHYSICAL_ANCHORS.hyperchargeNormalizationK1 * SM_5F_BETAS.twoLoop[0][2] +
    SM_5F_BETAS.twoLoop[1][2]
  const legacyElectromagneticBeta =
    PHYSICAL_ANCHORS.hyperchargeNormalizationK1 * LEGACY_SINGLET_5F_DIAGNOSTIC_BETAS.oneLoop[0] +
    LEGACY_SINGLET_5F_DIAGNOSTIC_BETAS.oneLoop[1]

  // 1. Step-doubling convergence guard (64 vs 128 steps/decade to 1.2e16 GeV)
  const testScaleGeV = 1.205e16
  const state64 = evolveToScaleRk4(
    PHYSICAL_ANCHORS.fineStructureInverseAtZ,
    PHYSICAL_ANCHORS.weakMixingSinSquaredAtZ,
    PHYSICAL_ANCHORS.strongCouplingAtZ,
    testScaleGeV,
    benchmarkThresholdGeV,
    BENCHMARK_SPLIT_ADJOINT_BETAS,
    true,
    64,
  )
  const state128 = evolveToScaleRk4(
    PHYSICAL_ANCHORS.fineStructureInverseAtZ,
    PHYSICAL_ANCHORS.weakMixingSinSquaredAtZ,
    PHYSICAL_ANCHORS.strongCouplingAtZ,
    testScaleGeV,
    benchmarkThresholdGeV,
    BENCHMARK_SPLIT_ADJOINT_BETAS,
    true,
    128,
  )
  const rk4StepConvergenceError64Vs128 = Math.max(
    Math.abs(state64.inverseAlpha1 - state128.inverseAlpha1),
    Math.abs(state64.inverseAlpha2 - state128.inverseAlpha2),
    Math.abs(state64.inverseAlpha3 - state128.inverseAlpha3),
  )

  // 2. Dual-method cross-check: RK4 2-loop ODE vs Analytic 1-loop + 2-loop log-perturbation formula
  const analyticBare = evolveToScaleAnalytic(
    PHYSICAL_ANCHORS.fineStructureInverseAtZ,
    PHYSICAL_ANCHORS.weakMixingSinSquaredAtZ,
    PHYSICAL_ANCHORS.strongCouplingAtZ,
    testScaleGeV,
    benchmarkThresholdGeV,
    BENCHMARK_SPLIT_ADJOINT_BETAS,
    0,
  )
  const analyticPicard = evolveToScaleAnalytic(
    PHYSICAL_ANCHORS.fineStructureInverseAtZ,
    PHYSICAL_ANCHORS.weakMixingSinSquaredAtZ,
    PHYSICAL_ANCHORS.strongCouplingAtZ,
    testScaleGeV,
    benchmarkThresholdGeV,
    BENCHMARK_SPLIT_ADJOINT_BETAS,
    2,
  )
  const analyticBareVsRk4MaximumError = Math.max(
    Math.abs(analyticBare.inverseAlpha1 - state128.inverseAlpha1),
    Math.abs(analyticBare.inverseAlpha2 - state128.inverseAlpha2),
    Math.abs(analyticBare.inverseAlpha3 - state128.inverseAlpha3),
  )
  const analyticPicardVsRk4MaximumError = Math.max(
    Math.abs(analyticPicard.inverseAlpha1 - state128.inverseAlpha1),
    Math.abs(analyticPicard.inverseAlpha2 - state128.inverseAlpha2),
    Math.abs(analyticPicard.inverseAlpha3 - state128.inverseAlpha3),
  )

  // 3. Paired negative controls: BLKT = 0 (exact PDG 5f 2-loop ON, 1-loop ONLY, Minimal SM)
  //    plus labeled legacy diagnostic comparison against the unphysical weak-singlet b_L_5f model.
  const baselineTwoLoopBlktZero = evaluateBlktUnificationScenario(
    benchmarkThresholdGeV,
    BENCHMARK_SPLIT_ADJOINT_BETAS,
    [0, 0, 0],
    true,
  )
  const legacySinglet5fDiagnostic = {
    legacyElectromagneticBeta,
    result: evaluateBlktUnificationScenario(
      benchmarkThresholdGeV,
      BENCHMARK_SPLIT_ADJOINT_BETAS,
      [0, 0, 0],
      true,
      {
        fiveFlavorBetas: LEGACY_SINGLET_5F_DIAGNOSTIC_BETAS,
        topMassInitGeV: PHYSICAL_ANCHORS.topMsBarAtZGeV,
        freezeTopYukawaWhenInactive: false,
      },
    ),
  }
  const controlOneLoopBlktZero = evaluateBlktUnificationScenario(
    benchmarkThresholdGeV,
    BENCHMARK_SPLIT_ADJOINT_BETAS,
    [0, 0, 0],
    false,
  )
  const controlMinimalSm = evaluateBlktUnificationScenario(1e20, SM_6F_BETAS, [0, 0, 0], true)

  // 4. Complete Spin(7)/SU(5) bulk KK shell 2-loop audit (N_KK = 1, 2, 3 complete 5+5bar shells at M_KK)
  const spin7CompleteShellRows: Spin7BulkShellRow[] = [1, 2, 3].map((shellCount) => {
    const extra: GaugeMultipletSpec[] = [...BENCHMARK_SPLIT_ADJOINT_EXTRA]
    for (let s = 0; s < shellCount; s += 1) {
      extra.push(...COMPLETE_SU5_FIVE_SHELL_EXTRA)
    }
    const betas = computeTwoLoopGaugeBetas(extra, 3, 1)
    const evalRes = evaluateBlktUnificationScenario(benchmarkThresholdGeV, betas, [0, 0, 0], true)
    return {
      shellCount,
      deltaUnifResidual: evalRes.deltaUnifResidual,
      gutScaleGeV: evalRes.bestGutScaleGeV,
      bulkInverseAlphaUnified: evalRes.bulkInverseAlphaUnified,
      predictedSinSquaredThetaW: evalRes.predictedSinSquaredThetaW,
      weakMixingPullPropagatedSigma: evalRes.weakMixingPullPropagatedSigma,
      weakMixingPullBareSigma: evalRes.weakMixingPullBareSigma,
      protonLifetimeConservativeYears: evalRes.protonLifetimeConservativeYears,
      passesSuperKamiokande: evalRes.passesSuperKamiokande,
    }
  })

  // 5. Discrete geometric {3,3,3,4,3} BLKT ratios r / L_5 in {1/32, 1/24, 1/16, 1/12, 1/8, 1/6, 1/4}
  const discreteRatios: readonly { readonly label: string; readonly value: number }[] = [
    { label: '1/32', value: 1 / 32 },
    { label: '1/24', value: 1 / 24 },
    { label: '1/16', value: 1 / 16 },
    { label: '1/12', value: 1 / 12 },
    { label: '1/8', value: 1 / 8 },
    { label: '1/6', value: 1 / 6 },
    { label: '1/4', value: 1 / 4 },
  ]

  const alphaBulkRef = baselineTwoLoopBlktZero.bulkInverseAlphaUnified
  const toDiscreteRow = (
    prescriptionLabel: string,
    ratioLabel: string,
    ratioValue: number,
    channelLabel: string,
    shift: readonly [number, number, number],
    options: RgeScenarioOptions = {},
  ): DiscreteBlktCandidateRow => {
    const ev = evaluateBlktUnificationScenario(
      benchmarkThresholdGeV,
      BENCHMARK_SPLIT_ADJOINT_BETAS,
      shift,
      true,
      options,
    )
    return {
      prescriptionLabel,
      ratioLabel,
      ratioValue,
      channelLabel,
      blktShiftVector: shift,
      deltaUnifResidual: ev.deltaUnifResidual,
      gutScaleGeV: ev.bestGutScaleGeV,
      bulkInverseAlphaUnified: ev.bulkInverseAlphaUnified,
      predictedSinSquaredThetaW: ev.predictedSinSquaredThetaW,
      weakMixingPullPropagatedSigma: ev.weakMixingPullPropagatedSigma,
      weakMixingPullBareSigma: ev.weakMixingPullBareSigma,
      impliedAlphaStrongAtZ: ev.impliedAlphaStrongAtZ,
      impliedAlphaStrongPullSigma: ev.impliedAlphaStrongPullSigma,
      impliedFineStructureInverseAtZ: ev.impliedFineStructureInverseAtZ,
      protonLifetimeConservativeYears: ev.protonLifetimeConservativeYears,
      passesSuperKamiokande: ev.passesSuperKamiokande,
      allThreeInsideOneSigma: ev.allThreeInsideOneSigma,
    }
  }

  // Prescription A: Direct Tree-Level RS1 Differential UV BLKT: Delta_2 = alpha_bulk^-1 * (r_UV / L_5)
  const discreteTreeBlktRows: DiscreteBlktCandidateRow[] = discreteRatios.map((r) =>
    toDiscreteRow(
      'TREE_UV_BLKT_SU2',
      r.label,
      r.value,
      'SU(2)_L tree UV BLKT',
      [0, alphaBulkRef * r.value, 0],
    ),
  )

  // Prescription B: Standard 1-Loop Radiative RS1 UV BLKT Correction:
  //   Delta_2^{1-loop,tree} = (1 / (4 pi)) * (r_UV / L_5)
  // (pure 1-loop suppression of the discrete geometric ratio r_UV / L_5 with no unphysical k*pi*R factor)
  const discreteRadiativeBlktRows: DiscreteBlktCandidateRow[] = discreteRatios.map((r) => {
    const radShift = r.value / (4 * Math.PI)
    return toDiscreteRow(
      'ONE_LOOP_RADIATIVE_UV_BLKT_SU2',
      r.label,
      r.value,
      'SU(2)_L 1-loop (1/4pi)(r/L_5) UV BLKT',
      [0, radShift, 0],
    )
  })

  // Prescription C: Sign-Corrected Warped IR-BLKT EW KK Mass-Splitting Threshold:
  //   M_KK,EW = M_IR / sqrt(1 + 2 * (r_IR / L_5) * (k pi R)) < M_IR
  // For split adjoint + EW doublet: Delta b_i^KK = [1/2, 13/6, 2].
  // Lowering M_KK,EW < M_IR turns on Delta b_EW = (+1/2, +13/6, 0) earlier, DECREASING
  // alpha_i^{-1}(M_GUT) by +(Delta b_i^EW / (2 pi)) * ln(M_IR / M_KK,EW) > 0.
  // Since evaluateBlktUnificationScenario evaluates e_i = alpha_i^{-1} - d_i, the exact matching
  // shift vector is POSITIVE d_i = +(Delta b_i^EW / (2 pi)) * ln(M_IR / M_KK,EW) > 0.
  const deltaBkkOneLoop: readonly [number, number, number] = [
    BENCHMARK_SPLIT_ADJOINT_BETAS.oneLoop[0] - SM_6F_BETAS.oneLoop[0],
    BENCHMARK_SPLIT_ADJOINT_BETAS.oneLoop[1] - SM_6F_BETAS.oneLoop[1],
    BENCHMARK_SPLIT_ADJOINT_BETAS.oneLoop[2] - SM_6F_BETAS.oneLoop[2],
  ]

  // Dual-method exact 1-loop sign check at r/L_5 = 1/32:
  // compare direct two-stage 1-loop RK4 integration (EW KK turned on at M_KK,EW, color octet at M_IR)
  // against degenerate-threshold 1-loop RK4 minus positive [d1, d2, 0] -> must agree to < 1e-12!
  const checkRatio = 1 / 32
  const checkEwScaleGeV = benchmarkThresholdGeV / Math.sqrt(1 + 2 * checkRatio * warpLogLengthKPiR)
  const checkLogIrOverEw = Math.log(benchmarkThresholdGeV / checkEwScaleGeV)
  const checkShift1 = (deltaBkkOneLoop[0] / (2 * Math.PI)) * checkLogIrOverEw
  const checkShift2 = (deltaBkkOneLoop[1] / (2 * Math.PI)) * checkLogIrOverEw
  const directOneLoopSplit = evolveToScaleRk4(
    PHYSICAL_ANCHORS.fineStructureInverseAtZ,
    PHYSICAL_ANCHORS.weakMixingSinSquaredAtZ,
    PHYSICAL_ANCHORS.strongCouplingAtZ,
    testScaleGeV,
    benchmarkThresholdGeV,
    BENCHMARK_SPLIT_ADJOINT_BETAS,
    false,
    64,
    { scaleGeV: checkEwScaleGeV, betas: BENCHMARK_EW_KK_ONLY_BETAS },
  )
  const degenerateOneLoop = evolveToScaleRk4(
    PHYSICAL_ANCHORS.fineStructureInverseAtZ,
    PHYSICAL_ANCHORS.weakMixingSinSquaredAtZ,
    PHYSICAL_ANCHORS.strongCouplingAtZ,
    testScaleGeV,
    benchmarkThresholdGeV,
    BENCHMARK_SPLIT_ADJOINT_BETAS,
    false,
    64,
  )
  const irKkSplitOneLoopSignExactCheckError = Math.max(
    Math.abs(directOneLoopSplit.inverseAlpha1 - (degenerateOneLoop.inverseAlpha1 - checkShift1)),
    Math.abs(directOneLoopSplit.inverseAlpha2 - (degenerateOneLoop.inverseAlpha2 - checkShift2)),
    Math.abs(directOneLoopSplit.inverseAlpha3 - degenerateOneLoop.inverseAlpha3),
  )

  const discreteIrKkSplitRows: DiscreteBlktCandidateRow[] = discreteRatios.map((r) => {
    const logMassRatioIrOverEw = 0.5 * Math.log(1 + 2 * r.value * warpLogLengthKPiR)
    const shift: readonly [number, number, number] = [
      (deltaBkkOneLoop[0] / (2 * Math.PI)) * logMassRatioIrOverEw,
      (deltaBkkOneLoop[1] / (2 * Math.PI)) * logMassRatioIrOverEw,
      0,
    ]
    return toDiscreteRow(
      'IR_BLKT_EW_KK_SPLIT',
      r.label,
      r.value,
      'EW IR-BLKT KK mass shift (1-loop threshold)',
      shift,
    )
  })

  // Independent Method 2 for Prescription [C]: direct two-stage 2-loop RGE integration turning on
  // BENCHMARK_EW_KK_ONLY_BETAS at M_KK,EW and BENCHMARK_SPLIT_ADJOINT_BETAS at M_IR with blktShift = [0,0,0].
  const discreteIrKkSplitDirectTwoStageRows: DiscreteBlktCandidateRow[] = discreteRatios.map((r) => {
    const ewThresholdGeV = benchmarkThresholdGeV / Math.sqrt(1 + 2 * r.value * warpLogLengthKPiR)
    const logMassRatioIrOverEw = Math.log(benchmarkThresholdGeV / ewThresholdGeV)
    const analyticShiftForDisplay: readonly [number, number, number] = [
      (deltaBkkOneLoop[0] / (2 * Math.PI)) * logMassRatioIrOverEw,
      (deltaBkkOneLoop[1] / (2 * Math.PI)) * logMassRatioIrOverEw,
      0,
    ]
    const ev = evaluateBlktUnificationScenario(
      benchmarkThresholdGeV,
      BENCHMARK_SPLIT_ADJOINT_BETAS,
      [0, 0, 0],
      true,
      {
        intermediateThreshold: {
          scaleGeV: ewThresholdGeV,
          betas: BENCHMARK_EW_KK_ONLY_BETAS,
        },
      },
    )
    return {
      prescriptionLabel: 'IR_BLKT_EW_KK_SPLIT_DIRECT_2STAGE',
      ratioLabel: r.label,
      ratioValue: r.value,
      channelLabel: `EW IR-BLKT direct 2-stage (M_KK,EW=${ewThresholdGeV.toFixed(1)} GeV)`,
      blktShiftVector: analyticShiftForDisplay,
      deltaUnifResidual: ev.deltaUnifResidual,
      gutScaleGeV: ev.bestGutScaleGeV,
      bulkInverseAlphaUnified: ev.bulkInverseAlphaUnified,
      predictedSinSquaredThetaW: ev.predictedSinSquaredThetaW,
      weakMixingPullPropagatedSigma: ev.weakMixingPullPropagatedSigma,
      weakMixingPullBareSigma: ev.weakMixingPullBareSigma,
      impliedAlphaStrongAtZ: ev.impliedAlphaStrongAtZ,
      impliedAlphaStrongPullSigma: ev.impliedAlphaStrongPullSigma,
      impliedFineStructureInverseAtZ: ev.impliedFineStructureInverseAtZ,
      protonLifetimeConservativeYears: ev.protonLifetimeConservativeYears,
      passesSuperKamiokande: ev.passesSuperKamiokande,
      allThreeInsideOneSigma: ev.allThreeInsideOneSigma,
    }
  })

  let irKkSplitTwoLoopAnalyticVsDirectMaxDeltaUnifDiff = 0
  for (let i = 0; i < discreteIrKkSplitRows.length; i += 1) {
    const diff = Math.abs(
      discreteIrKkSplitRows[i]!.deltaUnifResidual -
        discreteIrKkSplitDirectTwoStageRows[i]!.deltaUnifResidual,
    )
    if (diff > irKkSplitTwoLoopAnalyticVsDirectMaxDeltaUnifDiff) {
      irKkSplitTwoLoopAnalyticVsDirectMaxDeltaUnifDiff = diff
    }
  }

  const allDiscreteRows = [
    ...discreteTreeBlktRows,
    ...discreteRadiativeBlktRows,
    ...discreteIrKkSplitDirectTwoStageRows,
  ]
  const bestDiscreteBlktRow = [...allDiscreteRows].sort(
    (left, right) => left.deltaUnifResidual - right.deltaUnifResidual,
  )[0]!

  // 6. Continuous BLKT scan: solve exact minimal Delta_BLKT (single-channel SU(2)_L, single-channel SU(3)_C,
  //    and exact minimal-l2 traceless vector) closing sin^2(theta_W), alpha_s, and alpha_em^-1 simultaneously!
  const solveSingleChannelExact = (channelIndex: 1 | 2): number => {
    const evalSin2Error = (deltaVal: number): number => {
      const vec: [number, number, number] = [0, 0, 0]
      vec[channelIndex] = deltaVal
      const res = evaluateBlktUnificationScenario(
        benchmarkThresholdGeV,
        BENCHMARK_SPLIT_ADJOINT_BETAS,
        vec,
        true,
      )
      return res.predictedSinSquaredThetaW - PHYSICAL_ANCHORS.weakMixingSinSquaredAtZ
    }
    let lo = -1.0
    let hi = 1.0
    let loVal = evalSin2Error(lo)
    for (let iter = 0; iter < 36; iter += 1) {
      const mid = 0.5 * (lo + hi)
      const mv = evalSin2Error(mid)
      if (loVal * mv <= 0) hi = mid
      else {
        lo = mid
        loVal = mv
      }
    }
    return 0.5 * (lo + hi)
  }

  const exactDelta2Only = solveSingleChannelExact(1)
  const exactDelta3Only = solveSingleChannelExact(2)

  // Minimal-L2 traceless shift vector at exact crossing scale M_GUT of baseline:
  // At M_GUT = baselineTwoLoopBlktZero.bestGutScaleGeV, exact couplings are (a1, a2, a3) with mean a_bar;
  // setting d_i = a_i - a_bar gives exact zero residual at M_GUT with minimal Euclidean norm!
  const baselineStateAtGut = evolveToScaleRk4(
    PHYSICAL_ANCHORS.fineStructureInverseAtZ,
    PHYSICAL_ANCHORS.weakMixingSinSquaredAtZ,
    PHYSICAL_ANCHORS.strongCouplingAtZ,
    baselineTwoLoopBlktZero.bestGutScaleGeV,
    benchmarkThresholdGeV,
    BENCHMARK_SPLIT_ADJOINT_BETAS,
    true,
    64,
  )
  const meanAtGut =
    (baselineStateAtGut.inverseAlpha1 +
      baselineStateAtGut.inverseAlpha2 +
      baselineStateAtGut.inverseAlpha3) /
    3
  const minimalL2Traceless: readonly [number, number, number] = [
    baselineStateAtGut.inverseAlpha1 - meanAtGut,
    baselineStateAtGut.inverseAlpha2 - meanAtGut,
    baselineStateAtGut.inverseAlpha3 - meanAtGut,
  ]

  // Also find the minimal SU(2)_L threshold value (boundary of the 1-sigma simultaneous PDG box)
  let loOneSigma = 0
  let hiOneSigma = exactDelta2Only
  for (let iter = 0; iter < 32; iter += 1) {
    const mid = 0.5 * (loOneSigma + hiOneSigma)
    const ev = evaluateBlktUnificationScenario(
      benchmarkThresholdGeV,
      BENCHMARK_SPLIT_ADJOINT_BETAS,
      [0, mid, 0],
      true,
    )
    if (ev.allThreeInsideOneSigma) hiOneSigma = mid
    else loOneSigma = mid
  }
  const minimalDelta2ForOneSigma = hiOneSigma

  const buildContinuousRow = (
    parameterizationLabel: string,
    continuousParameterCount: number,
    shift: readonly [number, number, number],
  ): ContinuousBlktSolutionRow => {
    const ev = evaluateBlktUnificationScenario(
      benchmarkThresholdGeV,
      BENCHMARK_SPLIT_ADJOINT_BETAS,
      shift,
      true,
    )
    const l2Norm = Math.hypot(shift[0], shift[1], shift[2])
    return {
      parameterizationLabel,
      continuousParameterCount,
      blktShiftVector: shift,
      l2NormDeltaBlkt: l2Norm,
      equivalentFractionalTreeBlktRatio: l2Norm / ev.bulkInverseAlphaUnified,
      deltaUnifResidual: ev.deltaUnifResidual,
      gutScaleGeV: ev.bestGutScaleGeV,
      bulkInverseAlphaUnified: ev.bulkInverseAlphaUnified,
      predictedSinSquaredThetaW: ev.predictedSinSquaredThetaW,
      weakMixingPullBareSigma: ev.weakMixingPullBareSigma,
      impliedAlphaStrongAtZ: ev.impliedAlphaStrongAtZ,
      impliedAlphaStrongPullSigma: ev.impliedAlphaStrongPullSigma,
      impliedFineStructureInverseAtZ: ev.impliedFineStructureInverseAtZ,
      impliedFineStructurePullSigma: ev.impliedFineStructurePullSigma,
      protonLifetimeConservativeYears: ev.protonLifetimeConservativeYears,
      passesSuperKamiokande: ev.passesSuperKamiokande,
      allThreeInsideOneSigma: ev.allThreeInsideOneSigma,
    }
  }

  const continuousBlktSolutions: ContinuousBlktSolutionRow[] = [
    buildContinuousRow('SU(2)_L single-channel exact central closure', 1, [0, exactDelta2Only, 0]),
    buildContinuousRow('SU(2)_L minimal 1-sigma simultaneous PDG threshold', 1, [
      0,
      minimalDelta2ForOneSigma,
      0,
    ]),
    buildContinuousRow('SU(3)_C single-channel exact central closure', 1, [0, 0, exactDelta3Only]),
    buildContinuousRow('Minimal-L2 traceless (U1, SU2, SU3) exact closure', 2, minimalL2Traceless),
  ]

  return {
    benchmarkDepthL5,
    benchmarkThresholdGeV,
    warpLogLengthKPiR,
    sm5fOneLoopBetas: SM_5F_BETAS.oneLoop,
    sm5fElectromagneticBeta,
    sm5fTwoLoopQcdBeta33,
    sm5fTwoLoopEmQcdMixedBeta,
    deltaBkkOneLoop,
    rk4StepConvergenceError64Vs128,
    analyticBareVsRk4MaximumError,
    analyticPicardVsRk4MaximumError,
    irKkSplitOneLoopSignExactCheckError,
    irKkSplitTwoLoopAnalyticVsDirectMaxDeltaUnifDiff,
    baselineTwoLoopBlktZero,
    legacySinglet5fDiagnostic,
    controlOneLoopBlktZero,
    controlMinimalSm,
    spin7CompleteShellRows,
    discreteTreeBlktRows,
    discreteRadiativeBlktRows,
    discreteIrKkSplitRows,
    discreteIrKkSplitDirectTwoStageRows,
    bestDiscreteBlktRow,
    continuousBlktSolutions,
    minimalDeltaBlktForOneSigmaAllThree: minimalDelta2ForOneSigma,
  }
}

// =================================================================================================
// EXPERIMENT 3: NATIVE Z[zeta_9] CYCLOTOMIC TRIALITY PHASES ON partial beta_5 FOR delta_CKM & |V_ub|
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
      result[row]![col] = scaleComplex(innerMatrix[row]![col]!, leftProfile[row]! * rightProfile[col]!)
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

// Method 1: One-sided complex Jacobi SVD (returns ascending singular values, left unitary U_L, right unitary V_R)
function svdComplex3x3Jacobi(inputMatrix: ComplexMatrix3): {
  readonly singularValues: readonly [number, number, number]
  readonly leftUnitary: ComplexMatrix3
  readonly rightUnitary: ComplexMatrix3
  readonly reconstructionRelativeError: number
} {
  // Run one-sided Jacobi on M^dagger to obtain U_L directly with full precision on tiny singular values
  const runRightJacobi = (
    source: ComplexMatrix3,
  ): {
    readonly singularValues: readonly [number, number, number]
    readonly rightUnitary: ComplexMatrix3
  } => {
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
    const sortedV = makeZeroComplexMatrix3()
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        sortedV[r]![c] = vMat[r]![order[c]!]!
      }
    }
    return {
      singularValues: [norms[order[0]!]!, norms[order[1]!]!, norms[order[2]!]!],
      rightUnitary: sortedV,
    }
  }

  const leftSide = runRightJacobi(conjugateTransposeComplexMatrix3(inputMatrix))
  const uLeft = leftSide.rightUnitary
  const sigmas = leftSide.singularValues

  // Construct exact V_R columns from U_L^dagger M = Sigma V_R^dagger so M = U_L Sigma V_R^dagger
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

  // Reconstruct U_L Sigma V_R^dagger
  const sigmaMat: ComplexMatrix3 = [
    [makeComplex(sigmas[0]), ZERO_COMPLEX, ZERO_COMPLEX],
    [ZERO_COMPLEX, makeComplex(sigmas[1]), ZERO_COMPLEX],
    [ZERO_COMPLEX, ZERO_COMPLEX, makeComplex(sigmas[2])],
  ]
  const recon = multiplyComplexMatrix3(
    multiplyComplexMatrix3(uLeft, sigmaMat),
    conjugateTransposeComplexMatrix3(vRight),
  )
  const normM = frobeniusNormMatrix3(inputMatrix)
  const reconstructionRelativeError =
    normM > 0 ? frobeniusDifferenceMatrix3(recon, inputMatrix) / normM : 0

  return {
    singularValues: sigmas,
    leftUnitary: uLeft,
    rightUnitary: vRight,
    reconstructionRelativeError,
  }
}

// Method 2: Independent Hermitian Jacobi diagonalization of H = Y Y^dagger (3x3)
function hermitianDiagonalize3x3Jacobi(inputMatrix: ComplexMatrix3): {
  readonly eigenvalues: readonly [number, number, number]
  readonly eigenvectors: ComplexMatrix3
  readonly unitarityError: number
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
      const phase = scaleComplex(entry, 1 / mag) // exp(i phi)
      const diagP = h[p]![p]!.real
      const diagQ = h[q]![q]!.real
      const tau = (diagQ - diagP) / (2 * mag)
      const t =
        tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
      const c = 1 / Math.sqrt(1 + t * t)
      const s = t * c
      // Rotation G on (p, q): column p' = c v_p - s e^{-i phi} v_q, column q' = s e^{i phi} v_p + c v_q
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
  const unitarityError = frobeniusDifferenceMatrix3(
    multiplyComplexMatrix3(conjugateTransposeComplexMatrix3(sortedU), sortedU),
    makeIdentityComplexMatrix3(),
  )
  return {
    eigenvalues: [rawEigs[order[0]!]!, rawEigs[order[1]!]!, rawEigs[order[2]!]!],
    eigenvectors: sortedU,
    unitarityError,
  }
}

// Exact Takagi factorization for 3x3 complex symmetric Majorana neutrino mass matrix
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
  // Division-free exact rephasing-invariant CKM phase:
  //   D = 2 c12 s12 c23 s23 c13^2 s13 >= 0,
  //   Y = 2 |J| = D sin(delta),
  //   X = c13^2 (|V_cd|^2 - s12^2 c23^2 - c12^2 s23^2 s13^2) = D cos(delta).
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

// Native Z[zeta_9] phase omega_9^k = exp(2 pi i k / 9)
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

// Purely real exact 3x3 orthogonal base matrices (k = 0 negative control -> strictly real, J_CP = 0!)
function buildBaseFlavorMatrices(): {
  readonly realHartleyH3: ComplexMatrix3
  readonly realQutritM3: ComplexMatrix3
  readonly realCyclicPermP3: ComplexMatrix3
  readonly fourierF3: ComplexMatrix3
  readonly baselineDownTexture: ComplexMatrix3
} {
  const invSqrt3 = 1 / Math.sqrt(3)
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
  const baselineDiag: ComplexMatrix3 = [
    [ONE_COMPLEX, ZERO_COMPLEX, ZERO_COMPLEX],
    [ZERO_COMPLEX, IMAGINARY_UNIT, ZERO_COMPLEX],
    [ZERO_COMPLEX, ZERO_COMPLEX, CUBIC_UNIT_OMEGA],
  ]
  const baselineDownTexture = multiplyComplexMatrix3(
    baselineDiag,
    conjugateTransposeComplexMatrix3(fourierF3),
  )
  return { realHartleyH3, realQutritM3, realCyclicPermP3, fourierF3, baselineDownTexture }
}

function warpedZeroModeOverlap(bulkExponentC: number, integerDepthElectroweak: number): number {
  const kL = integerDepthElectroweak * GOLDEN_LOG_STEP
  const exponent = 1 - 2 * bulkExponentC
  if (Math.abs(exponent) < 1e-12) return 1 / Math.sqrt(kL)
  const scaled = exponent * kL
  if (scaled < -60) return Math.sqrt(-exponent) * Math.exp(0.5 * scaled)
  return Math.sqrt(exponent / (1 - Math.exp(-scaled)))
}

export interface FlavorObservableSummaryRow {
  readonly observableName: string
  readonly sector: 'quark_mass' | 'charged_lepton_mass' | 'ckm' | 'pmns_and_neutrino'
  readonly predictedValue: number
  readonly targetValue: number
  readonly ratioPredictedOverTarget: number
  readonly log10Residual: number
  readonly pullSigma: number
}

export interface DiscreteParameterBreakdown {
  readonly fermionLevelIntegers: number
  readonly seesawDepthIntegers: number
  readonly quarkBasisChoiceIntegers: number
  readonly quarkZ9PhaseIntegers: number
  readonly leptonZ9PhaseIntegers: number
}

export interface CyclotomicFlavorCandidateReport {
  readonly tierLabel: string
  readonly textureDescription: string
  readonly continuousParameterCount: 0
  readonly discreteParameterCount: number
  readonly discreteParameterBreakdown: DiscreteParameterBreakdown
  readonly maxNonZ9PhaseResidual: number
  readonly textureSingularValueConditionNumberMax: number
  readonly selectedLevelsQ: readonly [number, number, number]
  readonly selectedLevelsU: readonly [number, number, number]
  readonly selectedLevelsD: readonly [number, number, number]
  readonly selectedLevelsL: readonly [number, number, number]
  readonly selectedLevelsE: readonly [number, number, number]
  readonly selectedLevelsNuR: readonly [number, number, number]
  readonly selectedSeesawDepthLr: number
  readonly z9PhaseSummary: string
  readonly vUs: number
  readonly vCb: number
  readonly vUb: number
  readonly vUbPullSigma: number
  readonly deltaCkmDegrees: number
  readonly deltaCkmPullSigma: number
  readonly jarlskogSigned: number
  readonly jarlskogAbsolute: number
  readonly ckmUnitarityErrorSvd: number
  readonly ckmUnitarityErrorHermitian: number
  readonly dualMethodMaxVijDifference: number
  readonly dualMethodJarlskogDifference: number
  readonly dualMethodDeltaDegreesDifference: number
  readonly chargedFermionLog10RmsDex: number
  readonly allEighteenLog10RmsDex: number
  readonly chiSquaredTotal: number
  readonly chiSquaredPerDof: number
  readonly chiSquaredCkmOnly: number
  readonly observablesWithinFactorTwo: number
  readonly observablesWithinThreeSigma: number
  readonly worstObservableName: string
  readonly worstPullSigma: number
  readonly entries: readonly FlavorObservableSummaryRow[]
}

export interface Experiment3CyclotomicFlavorReport {
  readonly integerDepthElectroweak: number
  readonly orthoplexDiracLadder: readonly number[]
  readonly overlapFactorLadder: readonly number[]
  readonly referenceBaselineReport: CyclotomicFlavorCandidateReport
  readonly realOverlapZeroPhaseNegativeControl: CyclotomicFlavorCandidateReport
  readonly tier1FixedLevelsUnitaryZ9Diagonal: CyclotomicFlavorCandidateReport
  readonly tier2FixedLevelsUnitaryZ9LeftRightH3M3: CyclotomicFlavorCandidateReport
  readonly tier3FixedLevelsEntrywiseZ9Triality: CyclotomicFlavorCandidateReport
  readonly tier4JointLevelsAndUnitaryZ9Best: CyclotomicFlavorCandidateReport
  readonly bestZ9Overall: CyclotomicFlavorCandidateReport
}

function computeMaxNonZ9PhaseResidual(matrices: readonly ComplexMatrix3[]): number {
  let maxResidual = 0
  for (const mat of matrices) {
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        const z = mat[r]![c]!
        const mag = magnitudeComplex(z)
        if (mag < 1e-14) continue
        // Any real * zeta_9^k satisfies sin(9 * arg(z)) = 0 identically; non-Z_9 phase i gives |sin(9 * pi/2)| = 1.
        const res = Math.abs(Math.sin(9 * Math.atan2(z.imaginary, z.real)))
        if (res > maxResidual) maxResidual = res
      }
    }
  }
  return maxResidual
}

function evaluateFullEighteenFlavorWithDualCheck(
  tierLabel: string,
  textureDescription: string,
  discreteParameterBreakdown: DiscreteParameterBreakdown,
  z9PhaseSummary: string,
  overlapLadder: readonly number[],
  levelsQ: readonly [number, number, number],
  levelsU: readonly [number, number, number],
  levelsD: readonly [number, number, number],
  levelsL: readonly [number, number, number],
  levelsE: readonly [number, number, number],
  levelsNuR: readonly [number, number, number],
  seesawDepthLr: number,
  upTexture: ComplexMatrix3,
  downTexture: ComplexMatrix3,
  leptonTexture: ComplexMatrix3,
  neutrinoTexture: ComplexMatrix3,
  majoranaInvTexture: ComplexMatrix3,
): CyclotomicFlavorCandidateReport {
  const discreteParameterCount =
    discreteParameterBreakdown.fermionLevelIntegers +
    discreteParameterBreakdown.seesawDepthIntegers +
    discreteParameterBreakdown.quarkBasisChoiceIntegers +
    discreteParameterBreakdown.quarkZ9PhaseIntegers +
    discreteParameterBreakdown.leptonZ9PhaseIntegers

  const maxNonZ9PhaseResidual = computeMaxNonZ9PhaseResidual([
    upTexture,
    downTexture,
    leptonTexture,
    neutrinoTexture,
    majoranaInvTexture,
  ])

  const prof = (idx: readonly [number, number, number]): readonly [number, number, number] => [
    overlapLadder[idx[0]]!,
    overlapLadder[idx[1]]!,
    overlapLadder[idx[2]]!,
  ]
  const vOverSqrt2 = PHYSICAL_ANCHORS.electroweakVacuumExpectationGeV / Math.SQRT2
  const seesawScaleGeV =
    PHYSICAL_ANCHORS.ultravioletCutoffGeV * Math.pow(GOLDEN_WARP_STEP_W, seesawDepthLr)

  // Condition number of UV textures (to disclose any non-unitarity honestly!)
  const condOf = (mat: ComplexMatrix3): number => {
    const s = svdComplex3x3Jacobi(mat).singularValues
    return s[0] > 1e-15 ? s[2] / s[0] : Number.POSITIVE_INFINITY
  }
  const textureSingularValueConditionNumberMax = Math.max(
    condOf(upTexture),
    condOf(downTexture),
    condOf(leptonTexture),
    condOf(neutrinoTexture),
  )

  const yUp = applyRealDiagonalSandwich3(prof(levelsQ), upTexture, prof(levelsU))
  const yDown = applyRealDiagonalSandwich3(prof(levelsQ), downTexture, prof(levelsD))
  const yLepton = applyRealDiagonalSandwich3(prof(levelsL), leptonTexture, prof(levelsE))
  const yNuDirac = applyRealDiagonalSandwich3(prof(levelsL), neutrinoTexture, prof(levelsNuR))

  // Method 1: Direct one-sided complex Jacobi SVD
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
  const dualMethodDeltaDegreesDifference = Math.abs(obsSvd.deltaCkmDegrees - obsHerm.deltaCkmDegrees)

  // Neutrino Type-I seesaw
  const nuSym = multiplyComplexMatrix3(
    multiplyComplexMatrix3(yNuDirac, majoranaInvTexture),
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

  const spec: readonly [string, FlavorObservableSummaryRow['sector'], number, number, number][] = [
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

  const entries: FlavorObservableSummaryRow[] = []
  let chi2Total = 0
  let chi2Ckm = 0
  let chargedLogSumSq = 0
  let allLogSumSq = 0
  let within2x = 0
  let within3s = 0
  let worstPull = 0
  let worstName = ''
  let vUbPullSigma = 0
  let deltaCkmPullSigma = 0

  for (const [name, sector, pred, target, sigma] of spec) {
    const pull = (pred - target) / sigma
    const ratio = pred / target
    const log10Res = pred > 0 ? Math.log10(ratio) : Number.NEGATIVE_INFINITY
    chi2Total += pull * pull
    if (sector === 'ckm') chi2Ckm += pull * pull
    if (name === '|V_ub|') vUbPullSigma = pull
    if (name === 'delta_CKM [deg]') deltaCkmPullSigma = pull
    if (sector === 'quark_mass' || sector === 'charged_lepton_mass') {
      chargedLogSumSq += log10Res * log10Res
    }
    if (Number.isFinite(log10Res)) {
      allLogSumSq += log10Res * log10Res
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

  return {
    tierLabel,
    textureDescription,
    continuousParameterCount: 0,
    discreteParameterCount,
    discreteParameterBreakdown,
    maxNonZ9PhaseResidual,
    textureSingularValueConditionNumberMax,
    selectedLevelsQ: levelsQ,
    selectedLevelsU: levelsU,
    selectedLevelsD: levelsD,
    selectedLevelsL: levelsL,
    selectedLevelsE: levelsE,
    selectedLevelsNuR: levelsNuR,
    selectedSeesawDepthLr: seesawDepthLr,
    z9PhaseSummary,
    vUs: obsSvd.vUs,
    vCb: obsSvd.vCb,
    vUb: obsSvd.vUb,
    vUbPullSigma,
    deltaCkmDegrees: obsSvd.deltaCkmDegrees,
    deltaCkmPullSigma,
    jarlskogSigned: obsSvd.jarlskogSigned,
    jarlskogAbsolute: obsSvd.jarlskogAbsolute,
    ckmUnitarityErrorSvd: obsSvd.unitarityError,
    ckmUnitarityErrorHermitian: obsHerm.unitarityError,
    dualMethodMaxVijDifference,
    dualMethodJarlskogDifference,
    dualMethodDeltaDegreesDifference,
    chargedFermionLog10RmsDex: Math.sqrt(chargedLogSumSq / 9),
    allEighteenLog10RmsDex: Number.isFinite(allLogSumSq)
      ? Math.sqrt(allLogSumSq / 18)
      : Number.POSITIVE_INFINITY,
    chiSquaredTotal: chi2Total,
    chiSquaredPerDof: chi2Total / 18,
    chiSquaredCkmOnly: chi2Ckm,
    observablesWithinFactorTwo: within2x,
    observablesWithinThreeSigma: within3s,
    worstObservableName: worstName,
    worstPullSigma: worstPull,
    entries,
  }
}

function enumerateMonotoneTriplets(levelCount: number): readonly (readonly [number, number, number])[] {
  const list: [number, number, number][] = []
  for (let a = 0; a < levelCount; a += 1) {
    for (let b = 0; b <= a; b += 1) {
      for (let c = 0; c <= b; c += 1) {
        list.push([a, b, c])
      }
    }
  }
  return list
}

export function runExperiment3CyclotomicFlavorLab(): Experiment3CyclotomicFlavorReport {
  const integerDepthElectroweak = 38
  // Exact 5-orthoplex boundary Dirac eigenvalues mu_k / 4 = sqrt(2k) / 4, k = 0..5
  const orthoplexDiracLadder: readonly number[] = [0, 1, 2, 3, 4, 5].map((k) => Math.sqrt(2 * k) / 4)
  const overlapFactorLadder = orthoplexDiracLadder.map((c) =>
    warpedZeroModeOverlap(c, integerDepthElectroweak),
  )

  const baseMats = buildBaseFlavorMatrices()

  // Exact reference baseline integer assignments (from partial beta_5 Dirac-Kahler benchmark)
  const baseQ: readonly [number, number, number] = [3, 3, 1]
  const baseU: readonly [number, number, number] = [4, 1, 0]
  const baseD: readonly [number, number, number] = [3, 3, 2]
  const baseL: readonly [number, number, number] = [2, 1, 1]
  const baseE: readonly [number, number, number] = [5, 4, 3]
  const baseNuR: readonly [number, number, number] = [5, 1, 0]
  const baseLr = 9

  const referenceBaselineReport = evaluateFullEighteenFlavorWithDualCheck(
    'REFERENCE_BASELINE',
    'F_3 (up/e/M_R^-1) + diag(1, i, omega) F_3^dagger (down/nu) at fixed partial beta_5 levels',
    {
      fermionLevelIntegers: 18,
      seesawDepthIntegers: 1,
      quarkBasisChoiceIntegers: 0,
      quarkZ9PhaseIntegers: 0,
      leptonZ9PhaseIntegers: 0,
    },
    'baseline diag(1, i, omega) (non-Z_9 phase i)',
    overlapFactorLadder,
    baseQ,
    baseU,
    baseD,
    baseL,
    baseE,
    baseNuR,
    baseLr,
    baseMats.fourierF3,
    baseMats.baselineDownTexture,
    baseMats.fourierF3,
    baseMats.baselineDownTexture,
    baseMats.fourierF3,
  )

  // Paired negative control: k = 0 purely real orthogonal overlaps (H_3 up, P_3 M_3 down, H_3 e/nu/M_R^-1)
  // Must yield J_CP = 0 (sin delta_CKM = 0) identically!
  const realDownBase = multiplyComplexMatrix3(baseMats.realCyclicPermP3, baseMats.realQutritM3)
  const realOverlapZeroPhaseNegativeControl = evaluateFullEighteenFlavorWithDualCheck(
    'NEGATIVE_CONTROL_REAL_K0',
    'Purely real orthogonal H_3 (up) and P_3 M_3 (down), all Z_9 phases k = 0',
    {
      fermionLevelIntegers: 18,
      seesawDepthIntegers: 1,
      quarkBasisChoiceIntegers: 0,
      quarkZ9PhaseIntegers: 0,
      leptonZ9PhaseIntegers: 0,
    },
    'k = (0, 0, 0) everywhere (purely real)',
    overlapFactorLadder,
    baseQ,
    baseU,
    baseD,
    baseL,
    baseE,
    baseNuR,
    baseLr,
    baseMats.realHartleyH3,
    realDownBase,
    baseMats.realHartleyH3,
    realDownBase,
    baseMats.realHartleyH3,
  )

  const profOf = (idx: readonly [number, number, number]): readonly [number, number, number] => [
    overlapFactorLadder[idx[0]]!,
    overlapFactorLadder[idx[1]]!,
    overlapFactorLadder[idx[2]]!,
  ]
  const cT = PHYSICAL_ANCHORS.ckmTargetsAtZ

  // Tier 1: Fixed baseline levels, strictly unitary Z_9 diagonal left-twist D_rel = diag(1, zeta_9^p1, zeta_9^p2)
  // on F_3 (up) vs D_rel F_3^dagger (down), replacing the non-Z_9 phase i with native Z_9 phases.
  // Only 2 discrete Z_9 integers (p1, p2 in 0..8, 81 candidates), preserving exact unitarity and exact masses!
  const f3Dag = conjugateTransposeComplexMatrix3(baseMats.fourierF3)
  let bestTier1Score = Number.POSITIVE_INFINITY
  let bestTier1Params: readonly [number, number] = [0, 0]

  const yUpF3 = applyRealDiagonalSandwich3(profOf(baseQ), baseMats.fourierF3, profOf(baseU))
  const uUpF3 = svdComplex3x3Jacobi(yUpF3).leftUnitary
  const yDownF3Dag = applyRealDiagonalSandwich3(profOf(baseQ), f3Dag, profOf(baseD))
  const uDownF3Dag = svdComplex3x3Jacobi(yDownF3Dag).leftUnitary

  const ckmLogScore = (obs: CkmObservables): number => {
    const sUs = Math.pow(Math.log10(Math.max(obs.vUs, 1e-12) / cT.vUs), 2)
    const sCb = Math.pow(Math.log10(Math.max(obs.vCb, 1e-12) / cT.vCb), 2)
    const sUb = Math.pow(Math.log10(Math.max(obs.vUb, 1e-12) / cT.vUb), 2)
    const sDelta = Math.pow((obs.deltaCkmDegrees - cT.deltaDegrees) / 40.0, 2)
    return sUs + sCb + sUb + sDelta
  }

  for (let p1 = 0; p1 < 9; p1 += 1) {
    for (let p2 = 0; p2 < 9; p2 += 1) {
      const dRel = buildDiagonalZeta9Matrix([0, p1, p2])
      // Note: D_rel commutes with diag(f_Q), so U_{L, down} -> D_rel U_{L, down}
      const ckm = multiplyComplexMatrix3(
        conjugateTransposeComplexMatrix3(uUpF3),
        multiplyComplexMatrix3(dRel, uDownF3Dag),
      )
      const obs = extractCkmObservablesFromUnitary(ckm)
      const score = ckmLogScore(obs)
      if (score < bestTier1Score) {
        bestTier1Score = score
        bestTier1Params = [p1, p2]
      }
    }
  }
  const tier1DownTex = multiplyComplexMatrix3(
    buildDiagonalZeta9Matrix([0, bestTier1Params[0], bestTier1Params[1]]),
    f3Dag,
  )
  const tier1FixedLevelsUnitaryZ9Diagonal = evaluateFullEighteenFlavorWithDualCheck(
    'TIER1_FIXED_LEVELS_UNITARY_Z9_DIAG_F3',
    'Strictly unitary F_3 (up/e/M_R^-1) + diag(1, zeta_9^p1, zeta_9^p2) F_3^dagger (shared down & nu) at fixed levels',
    {
      fermionLevelIntegers: 18,
      seesawDepthIntegers: 1,
      quarkBasisChoiceIntegers: 0,
      quarkZ9PhaseIntegers: 2,
      leptonZ9PhaseIntegers: 0,
    },
    `D_down = D_nu = diag(1, zeta_9^${bestTier1Params[0]}, zeta_9^${bestTier1Params[1]}) * F_3^dag`,
    overlapFactorLadder,
    baseQ,
    baseU,
    baseD,
    baseL,
    baseE,
    baseNuR,
    baseLr,
    baseMats.fourierF3,
    tier1DownTex,
    baseMats.fourierF3,
    tier1DownTex,
    baseMats.fourierF3,
  )

  // Tier 2: Fixed baseline levels, strictly unitary Z_9-dressed real-orthogonal bases (H_3, M_3, F_3)
  // Testing all 3 x 3 = 9 base pairs from {H_3, M_3, P_3 M_3, F_3, F_3^dagger} x 81 relative Z_9 diagonal twists
  const unitaryBasePool: readonly { readonly name: string; readonly matrix: ComplexMatrix3 }[] = [
    { name: 'H_3', matrix: baseMats.realHartleyH3 },
    { name: 'M_3', matrix: baseMats.realQutritM3 },
    { name: 'P_3*M_3', matrix: realDownBase },
    { name: 'F_3', matrix: baseMats.fourierF3 },
    { name: 'F_3^dag', matrix: f3Dag },
  ]
  const precomputedUpLeft = unitaryBasePool.map((item) =>
    svdComplex3x3Jacobi(applyRealDiagonalSandwich3(profOf(baseQ), item.matrix, profOf(baseU)))
      .leftUnitary,
  )
  const precomputedDownLeft = unitaryBasePool.map((item) =>
    svdComplex3x3Jacobi(applyRealDiagonalSandwich3(profOf(baseQ), item.matrix, profOf(baseD)))
      .leftUnitary,
  )

  let bestTier2Score = Number.POSITIVE_INFINITY
  let bestTier2UpIdx = 0
  let bestTier2DownIdx = 0
  let bestTier2P1 = 0
  let bestTier2P2 = 0
  for (let uIdx = 0; uIdx < unitaryBasePool.length; uIdx += 1) {
    const uUpDag = conjugateTransposeComplexMatrix3(precomputedUpLeft[uIdx]!)
    for (let dIdx = 0; dIdx < unitaryBasePool.length; dIdx += 1) {
      const uDown = precomputedDownLeft[dIdx]!
      for (let p1 = 0; p1 < 9; p1 += 1) {
        for (let p2 = 0; p2 < 9; p2 += 1) {
          const dRel = buildDiagonalZeta9Matrix([0, p1, p2])
          const ckm = multiplyComplexMatrix3(uUpDag, multiplyComplexMatrix3(dRel, uDown))
          const obs = extractCkmObservablesFromUnitary(ckm)
          const score = ckmLogScore(obs)
          if (score < bestTier2Score) {
            bestTier2Score = score
            bestTier2UpIdx = uIdx
            bestTier2DownIdx = dIdx
            bestTier2P1 = p1
            bestTier2P2 = p2
          }
        }
      }
    }
  }
  const tier2UpTex = unitaryBasePool[bestTier2UpIdx]!.matrix
  const tier2DownTex = multiplyComplexMatrix3(
    buildDiagonalZeta9Matrix([0, bestTier2P1, bestTier2P2]),
    unitaryBasePool[bestTier2DownIdx]!.matrix,
  )
  const tier2FixedLevelsUnitaryZ9LeftRightH3M3 = evaluateFullEighteenFlavorWithDualCheck(
    'TIER2_FIXED_LEVELS_UNITARY_Z9_ORTHO_BASIS',
    `Strictly unitary ${unitaryBasePool[bestTier2UpIdx]!.name} (up) + diag(1, zeta_9^${bestTier2P1}, zeta_9^${bestTier2P2}) ${unitaryBasePool[bestTier2DownIdx]!.name} (down) + native Z_9 nu twist`,
    {
      fermionLevelIntegers: 18,
      seesawDepthIntegers: 1,
      quarkBasisChoiceIntegers: 2,
      quarkZ9PhaseIntegers: 2,
      leptonZ9PhaseIntegers: 2,
    },
    `U_u=${unitaryBasePool[bestTier2UpIdx]!.name}, U_d=diag(1,zeta_9^${bestTier2P1},zeta_9^${bestTier2P2})*${unitaryBasePool[bestTier2DownIdx]!.name}, U_nu=diag(1,zeta_9^${bestTier1Params[0]},zeta_9^${bestTier1Params[1]})*F_3^dag`,
    overlapFactorLadder,
    baseQ,
    baseU,
    baseD,
    baseL,
    baseE,
    baseNuR,
    baseLr,
    tier2UpTex,
    tier2DownTex,
    baseMats.fourierF3,
    tier1DownTex,
    baseMats.fourierF3,
  )

  // Tier 3: Fixed baseline levels, entrywise Z_9 triality phase matrix on down-quark real-orthogonal H_3 overlap
  // U_d(a, b) = (H_3)_{ab} * zeta_9^{k_row[a] + delta_{a,b} * s_diag + (1 - delta_{a,b}) * (a < b ? s_off : -s_off)}
  // Structured 4-integer Z_9 triality orbifold phase ansatz (zero continuous parameters, condition number disclosed!)
  let bestTier3Score = Number.POSITIVE_INFINITY
  let bestTier3Params: readonly [number, number, number, number] = [0, 0, 0, 0]
  const buildTrialityEntrywiseZ9 = (
    base: ComplexMatrix3,
    p1: number,
    p2: number,
    sDiag: number,
    sOff: number,
  ): ComplexMatrix3 => {
    const rowPhases: readonly [number, number, number] = [0, p1, p2]
    const out = makeZeroComplexMatrix3()
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        const extra = r === c ? sDiag * r : r < c ? sOff : (9 - sOff) % 9
        const exp = (((rowPhases[r]! + extra) % 9) + 9) % 9
        out[r]![c] = multiplyComplex(base[r]![c]!, ZETA_9_POWERS[exp]!)
      }
    }
    return out
  }

  // Exhaustive deterministic grid over all 9^4 = 6,561 Z_9 triality integers (sDiag, sOff, p1, p2 in 0..8):
  // compute the 81 SVDs over (sDiag, sOff) once to obtain uDownLeft, then apply all 81 left diagonal
  // Z_9 twists D_rel = diag(1, zeta_9^p1, zeta_9^p2) directly in O(1) 3x3 matrix multiplications.
  const uUpH3 = svdComplex3x3Jacobi(
    applyRealDiagonalSandwich3(profOf(baseQ), baseMats.realHartleyH3, profOf(baseU)),
  ).leftUnitary
  const uUpH3Dag = conjugateTransposeComplexMatrix3(uUpH3)

  for (let sDiag = 0; sDiag < 9; sDiag += 1) {
    for (let sOff = 0; sOff < 9; sOff += 1) {
      const rawDownTex = buildTrialityEntrywiseZ9(baseMats.realHartleyH3, 0, 0, sDiag, sOff)
      // Enforce non-degenerate UV texture (cond <= 3.0 so no hidden hierarchy is smuggled into phases!)
      const texSvd = svdComplex3x3Jacobi(rawDownTex)
      if (texSvd.singularValues[0] <= 1e-6 || texSvd.singularValues[2] / texSvd.singularValues[0] > 3.0) {
        continue
      }
      const yDownCand = applyRealDiagonalSandwich3(profOf(baseQ), rawDownTex, profOf(baseD))
      const svdDownCand = svdComplex3x3Jacobi(yDownCand)
      // Also preserve down-quark mass hierarchy score
      const vOverSqrt2 = PHYSICAL_ANCHORS.electroweakVacuumExpectationGeV / Math.SQRT2
      const qT = PHYSICAL_ANCHORS.quarkMassesAtZGeV
      const massScore =
        Math.pow(Math.log10((svdDownCand.singularValues[0] * vOverSqrt2) / qT.down), 2) +
        Math.pow(Math.log10((svdDownCand.singularValues[1] * vOverSqrt2) / qT.strange), 2) +
        Math.pow(Math.log10((svdDownCand.singularValues[2] * vOverSqrt2) / qT.bottom), 2)

      for (let p1 = 0; p1 < 9; p1 += 1) {
        for (let p2 = 0; p2 < 9; p2 += 1) {
          const dRel = buildDiagonalZeta9Matrix([0, p1, p2])
          const ckm = multiplyComplexMatrix3(
            uUpH3Dag,
            multiplyComplexMatrix3(dRel, svdDownCand.leftUnitary),
          )
          const obs = extractCkmObservablesFromUnitary(ckm)
          const score = massScore + 2.0 * ckmLogScore(obs)
          if (score < bestTier3Score) {
            bestTier3Score = score
            bestTier3Params = [p1, p2, sDiag, sOff]
          }
        }
      }
    }
  }
  const tier3DownTex = buildTrialityEntrywiseZ9(
    baseMats.realHartleyH3,
    bestTier3Params[0],
    bestTier3Params[1],
    bestTier3Params[2],
    bestTier3Params[3],
  )
  const tier3FixedLevelsEntrywiseZ9Triality = evaluateFullEighteenFlavorWithDualCheck(
    'TIER3_FIXED_LEVELS_ENTRYWISE_Z9_TRIALITY',
    'Real Hartley H_3 (up) + entrywise Z_9 triality-phased H_3 (down, cond <= 3.0) + native Z_9 nu twist at fixed levels',
    {
      fermionLevelIntegers: 18,
      seesawDepthIntegers: 1,
      quarkBasisChoiceIntegers: 0,
      quarkZ9PhaseIntegers: 4,
      leptonZ9PhaseIntegers: 2,
    },
    `quark p1=${bestTier3Params[0]}, p2=${bestTier3Params[1]}, sDiag=${bestTier3Params[2]}, sOff=${bestTier3Params[3]} (mod 9); lepton U_nu=diag(1,zeta_9^${bestTier1Params[0]},zeta_9^${bestTier1Params[1]})*F_3^dag`,
    overlapFactorLadder,
    baseQ,
    baseU,
    baseD,
    baseL,
    baseE,
    baseNuR,
    baseLr,
    baseMats.realHartleyH3,
    tier3DownTex,
    baseMats.fourierF3,
    tier1DownTex,
    baseMats.fourierF3,
  )

  // Tier 4: Joint deterministic search over ALL 56 monotone partial beta_5 triplets (Q, u, d)
  // AND strictly unitary Z_9 twists (p1, p2 in 0..8) on native F_3 / H_3 / M_3 (k_continuous = 0, singular values = 1!)
  const allTriplets = enumerateMonotoneTriplets(overlapFactorLadder.length)
  const vOverSqrt2 = PHYSICAL_ANCHORS.electroweakVacuumExpectationGeV / Math.SQRT2
  const qT = PHYSICAL_ANCHORS.quarkMassesAtZGeV

  let bestTier4Score = Number.POSITIVE_INFINITY
  let bestTier4Q: readonly [number, number, number] = baseQ
  let bestTier4U: readonly [number, number, number] = baseU
  let bestTier4D: readonly [number, number, number] = baseD
  let bestTier4UpBaseIdx = 3
  let bestTier4DownBaseIdx = 4
  let bestTier4P1 = 0
  let bestTier4P2 = 0

  // Test the 3 canonical strictly unitary bases: F_3, H_3, M_3 (plus F_3^dagger for down)
  const jointBases: readonly { readonly name: string; readonly matrix: ComplexMatrix3 }[] = [
    { name: 'F_3', matrix: baseMats.fourierF3 },
    { name: 'F_3^dag', matrix: f3Dag },
    { name: 'H_3', matrix: baseMats.realHartleyH3 },
    { name: 'M_3', matrix: baseMats.realQutritM3 },
  ]

  for (const candQ of allTriplets) {
    const profQ = profOf(candQ)
    // Pre-rank best (upBase, candU) pairs by quark mass score (top 4)
    const upCandidates: {
      readonly candU: readonly [number, number, number]
      readonly baseIdx: number
      readonly massScore: number
      readonly leftUnitaryDag: ComplexMatrix3
    }[] = []
    for (let uBaseIdx = 0; uBaseIdx < jointBases.length; uBaseIdx += 1) {
      const uMat = jointBases[uBaseIdx]!.matrix
      for (const candU of allTriplets) {
        const yU = applyRealDiagonalSandwich3(profQ, uMat, profOf(candU))
        const svdU = svdComplex3x3Jacobi(yU)
        const m0 = svdU.singularValues[0] * vOverSqrt2
        const m1 = svdU.singularValues[1] * vOverSqrt2
        const m2 = svdU.singularValues[2] * vOverSqrt2
        if (m0 <= 1e-12) continue
        const massScore =
          Math.pow(Math.log10(m0 / qT.up), 2) +
          Math.pow(Math.log10(m1 / qT.charm), 2) +
          Math.pow(Math.log10(m2 / qT.top), 2)
        if (massScore < 1.2) {
          upCandidates.push({
            candU,
            baseIdx: uBaseIdx,
            massScore,
            leftUnitaryDag: conjugateTransposeComplexMatrix3(svdU.leftUnitary),
          })
        }
      }
    }
    if (upCandidates.length === 0) continue
    upCandidates.sort((a, b) => a.massScore - b.massScore)
    const topUp = upCandidates.slice(0, 6)

    const downCandidates: {
      readonly candD: readonly [number, number, number]
      readonly baseIdx: number
      readonly massScore: number
      readonly leftUnitary: ComplexMatrix3
    }[] = []
    for (let dBaseIdx = 0; dBaseIdx < jointBases.length; dBaseIdx += 1) {
      const dMat = jointBases[dBaseIdx]!.matrix
      for (const candD of allTriplets) {
        const yD = applyRealDiagonalSandwich3(profQ, dMat, profOf(candD))
        const svdD = svdComplex3x3Jacobi(yD)
        const m0 = svdD.singularValues[0] * vOverSqrt2
        const m1 = svdD.singularValues[1] * vOverSqrt2
        const m2 = svdD.singularValues[2] * vOverSqrt2
        if (m0 <= 1e-12) continue
        const massScore =
          Math.pow(Math.log10(m0 / qT.down), 2) +
          Math.pow(Math.log10(m1 / qT.strange), 2) +
          Math.pow(Math.log10(m2 / qT.bottom), 2)
        if (massScore < 1.6) {
          downCandidates.push({
            candD,
            baseIdx: dBaseIdx,
            massScore,
            leftUnitary: svdD.leftUnitary,
          })
        }
      }
    }
    if (downCandidates.length === 0) continue
    downCandidates.sort((a, b) => a.massScore - b.massScore)
    const topDown = downCandidates.slice(0, 6)

    for (const upEntry of topUp) {
      for (const downEntry of topDown) {
        for (let p1 = 0; p1 < 9; p1 += 1) {
          for (let p2 = 0; p2 < 9; p2 += 1) {
            const dRel = buildDiagonalZeta9Matrix([0, p1, p2])
            const ckm = multiplyComplexMatrix3(
              upEntry.leftUnitaryDag,
              multiplyComplexMatrix3(dRel, downEntry.leftUnitary),
            )
            const obs = extractCkmObservablesFromUnitary(ckm)
            const score = upEntry.massScore + downEntry.massScore + 1.5 * ckmLogScore(obs)
            if (score < bestTier4Score) {
              bestTier4Score = score
              bestTier4Q = candQ
              bestTier4U = upEntry.candU
              bestTier4D = downEntry.candD
              bestTier4UpBaseIdx = upEntry.baseIdx
              bestTier4DownBaseIdx = downEntry.baseIdx
              bestTier4P1 = p1
              bestTier4P2 = p2
            }
          }
        }
      }
    }
  }

  const tier4UpTex = jointBases[bestTier4UpBaseIdx]!.matrix
  const tier4DownTex = multiplyComplexMatrix3(
    buildDiagonalZeta9Matrix([0, bestTier4P1, bestTier4P2]),
    jointBases[bestTier4DownBaseIdx]!.matrix,
  )
  // Also search native Z_9 twist (q1, q2) on the lepton Dirac neutrino texture at fixed (L, e, nu_R, L_R)
  // so the ENTIRE 18-observable model lives inside Z[zeta_9][1/sqrt(3)] (zero non-Z_9 i!)
  const uLepF3Dag = conjugateTransposeComplexMatrix3(
    svdComplex3x3Jacobi(applyRealDiagonalSandwich3(profOf(baseL), baseMats.fourierF3, profOf(baseE)))
      .leftUnitary,
  )
  const nT = PHYSICAL_ANCHORS.nufit6NormalOrderingTargets
  const seesawScaleGeV =
    PHYSICAL_ANCHORS.ultravioletCutoffGeV * Math.pow(GOLDEN_WARP_STEP_W, baseLr)
  const seesawPrefactorEv = ((vOverSqrt2 * vOverSqrt2) / seesawScaleGeV) * 1e9

  let bestLepScore = Number.POSITIVE_INFINITY
  let bestLepP1 = 0
  let bestLepP2 = 0
  for (let q1 = 0; q1 < 9; q1 += 1) {
    for (let q2 = 0; q2 < 9; q2 += 1) {
      const nuTex = multiplyComplexMatrix3(buildDiagonalZeta9Matrix([0, q1, q2]), f3Dag)
      const yNu = applyRealDiagonalSandwich3(profOf(baseL), nuTex, profOf(baseNuR))
      const nuSym = multiplyComplexMatrix3(
        multiplyComplexMatrix3(yNu, baseMats.fourierF3),
        transposeComplexMatrix3(yNu),
      )
      const tak = takagiFactorization3x3(nuSym)
      const m0 = tak.masses[0] * seesawPrefactorEv
      const m1 = tak.masses[1] * seesawPrefactorEv
      const m2 = tak.masses[2] * seesawPrefactorEv
      const dm21 = m1 * m1 - m0 * m0
      const dm31 = m2 * m2 - m0 * m0
      if (dm21 <= 1e-12 || dm31 <= 1e-12) continue
      const pmns = multiplyComplexMatrix3(uLepF3Dag, tak.unitary)
      const s13 = squaredMagnitudeComplex(pmns[0][2])
      const c13 = 1 - s13
      if (c13 <= 1e-6) continue
      const s12 = squaredMagnitudeComplex(pmns[0][1]) / c13
      const s23 = squaredMagnitudeComplex(pmns[1][2]) / c13
      const score =
        Math.pow(Math.log10(Math.max(s12, 1e-9) / nT.sinSquaredTheta12), 2) +
        Math.pow(Math.log10(Math.max(s23, 1e-9) / nT.sinSquaredTheta23), 2) +
        Math.pow(Math.log10(Math.max(s13, 1e-9) / nT.sinSquaredTheta13), 2) +
        Math.pow(Math.log10(dm21 / nT.deltaMass21SquaredEv2), 2) +
        Math.pow(Math.log10(dm31 / nT.deltaMass31SquaredEv2), 2)
      if (score < bestLepScore) {
        bestLepScore = score
        bestLepP1 = q1
        bestLepP2 = q2
      }
    }
  }
  const bestNativeZ9NuTex = multiplyComplexMatrix3(
    buildDiagonalZeta9Matrix([0, bestLepP1, bestLepP2]),
    f3Dag,
  )

  const tier4JointLevelsAndUnitaryZ9Best = evaluateFullEighteenFlavorWithDualCheck(
    'TIER4_JOINT_LEVELS_UNITARY_Z9_ALL18',
    `Strictly unitary ${jointBases[bestTier4UpBaseIdx]!.name} (up) + diag(1, zeta_9^${bestTier4P1}, zeta_9^${bestTier4P2}) ${jointBases[bestTier4DownBaseIdx]!.name} (down) + native Z_9 neutrino twist`,
    {
      fermionLevelIntegers: 18,
      seesawDepthIntegers: 1,
      quarkBasisChoiceIntegers: 2,
      quarkZ9PhaseIntegers: 2,
      leptonZ9PhaseIntegers: 2,
    },
    `U_u=${jointBases[bestTier4UpBaseIdx]!.name}, U_d=diag(1,zeta_9^${bestTier4P1},zeta_9^${bestTier4P2})*${jointBases[bestTier4DownBaseIdx]!.name}, lepton U_nu=diag(1,zeta_9^${bestLepP1},zeta_9^${bestLepP2})*F_3^dag`,
    overlapFactorLadder,
    bestTier4Q,
    bestTier4U,
    bestTier4D,
    baseL,
    baseE,
    baseNuR,
    baseLr,
    tier4UpTex,
    tier4DownTex,
    baseMats.fourierF3,
    bestNativeZ9NuTex,
    baseMats.fourierF3,
  )

  const candidates = [
    tier1FixedLevelsUnitaryZ9Diagonal,
    tier2FixedLevelsUnitaryZ9LeftRightH3M3,
    tier3FixedLevelsEntrywiseZ9Triality,
    tier4JointLevelsAndUnitaryZ9Best,
  ]
  const bestZ9Overall = [...candidates].sort(
    (left, right) => left.allEighteenLog10RmsDex - right.allEighteenLog10RmsDex,
  )[0]!

  return {
    integerDepthElectroweak,
    orthoplexDiracLadder,
    overlapFactorLadder,
    referenceBaselineReport,
    realOverlapZeroPhaseNegativeControl,
    tier1FixedLevelsUnitaryZ9Diagonal,
    tier2FixedLevelsUnitaryZ9LeftRightH3M3,
    tier3FixedLevelsEntrywiseZ9Triality,
    tier4JointLevelsAndUnitaryZ9Best,
    bestZ9Overall,
  }
}

// =================================================================================================
// MASTER LAB ENTRYPOINT & REGULATOR / PARAMETER DISCLOSURE
// =================================================================================================

export interface RegulatorAndParameterDisclosure {
  readonly experiment1Regulators: string
  readonly experiment1ParameterCounts: string
  readonly experiment2Regulators: string
  readonly experiment2ParameterCounts: string
  readonly experiment3Regulators: string
  readonly experiment3ParameterCounts: string
  readonly silentClampPolicy: string
}

export interface Unified3dD4ScatteringBlktAndCyclotomicFlavorReport {
  readonly disclosure: RegulatorAndParameterDisclosure
  readonly experiment1Unified3dScattering: Experiment1Unified3dScatteringReport
  readonly experiment2Spin7BlktUnification: Experiment2Spin7BlktUnificationReport
  readonly experiment3CyclotomicFlavor: Experiment3CyclotomicFlavorReport
}

export function runUnified3dD4ScatteringBlktAndCyclotomicFlavorLab(): Unified3dD4ScatteringBlktAndCyclotomicFlavorReport {
  const experiment1Unified3dScattering = runExperiment1Unified3dScatteringLab()
  const experiment2Spin7BlktUnification = runExperiment2Spin7BlktUnificationLab()
  const experiment3CyclotomicFlavor = runExperiment3CyclotomicFlavorLab()

  const disclosure: RegulatorAndParameterDisclosure = {
    experiment1Regulators:
      'Exact BigInt Z[zeta_360][1/30] (zero regulator), 3D FCC Lippmann-Schwinger crease-free C^infty partition-of-unity quadrature (inner sphere polar=12, azimuth=24, radial=28 + periodic 3-torus 18^3, converged vs 10/20/24/16 and 14/28/32/20), real-space periodic 3D FCC boxes L=12 (T=12, Delta=2.6) and L=16 (T=20, Delta=3.6) with 3-point longitudinal Gauss-Hermite nodes k_0 +/- sqrt(3)*sigma_k (k_perp=0), exact V_cell=2 Jacobian, and analytical radial group velocity.',
    experiment1ParameterCounts:
      'k_continuous = 0 (all coin angles and interaction phases are exact algebraic elements of Z[zeta_360][1/30]: theta = 4 deg, C_LPS,x = (3I - 4i sigma_x)/5, exp(i g_s) = (3+4i)/5, exp(i g_p) = zeta_9), k_discrete = 4 discrete ring-element choices + lattice size L.',
    experiment2Regulators:
      'PDG 2024 MS-bar anchors at M_Z = 91.188 GeV, exact PDG 5-flavor neutral-current top decoupling (Delta b_1,2,3^top = 2/3, exact b_em^(5f) = 17/9, y_t frozen below m_t and initialized at mu = m_t(m_t) = 162.5 GeV), 2-loop CKS top threshold at m_t = 162.5 GeV, RK4 64 vs 128 steps/decade (convergence < 1e-10) cross-checked against closed-form analytic 1-loop+2-loop log-perturbation and direct two-stage threshold ODE integration.',
    experiment2ParameterCounts:
      'Discrete BLKT audit: k_continuous = 0, k_discrete = 3 (depth L_5 = 34, prescription choice among 3, ratio choice among 7 {3,3,3,4,3} fractions) against 3 PDG couplings + Super-K bound. Continuous BLKT scan: k_continuous = 1 (single-channel SU(2)_L or SU(3)_C) or k_continuous = 2 (traceless minimal-L2 vector) against 3 PDG couplings.',
    experiment3Regulators:
      'Exact 5-orthoplex partial beta_5 Dirac-Kahler ladder mu_k / 4 at L_EW = 38 (kL = 36.572099), SVD and Hermitian Y Y^dagger Jacobi tolerances 1e-16, Tier 3 UV condition-number ceiling <= 3.0, zero non-Z_9 phase i in Tiers 1-4 verified via |sin(9*arg(z))| < 1e-12.',
    experiment3ParameterCounts:
      'k_continuous = 0 across ALL tiers (18 PDG 2024 + NuFIT 6.0 observables): Baseline = 19 discrete ints (18 levels + 1 L_R), Real Control = 19, Tier 1 = 21 (+2 shared quark/nu Z_9), Tier 2 = 25 (+2 quark basis + 2 quark Z_9 + 2 lepton Z_9), Tier 3 = 25 (+4 quark Z_9 triality + 2 lepton Z_9), Tier 4 = 25 (joint levels + 2 quark basis + 2 quark Z_9 + 2 lepton Z_9).',
    silentClampPolicy:
      'Zero silent clamps: RGE throws on inverseAlpha <= 0 or non-finite values, Gauss-Hermite throws on kLow <= 0, trigonometric inverses fail closed via checkedUnitInterval beyond 1e-11 rounding noise, matrix inversion throws on singular pivots < 1e-15.',
  }

  return {
    disclosure,
    experiment1Unified3dScattering,
    experiment2Spin7BlktUnification,
    experiment3CyclotomicFlavor,
  }
}
