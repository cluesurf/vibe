// =================================================================================================
// SOFT-WALL DILATON GLUEBALL SPECTRUM ON {3, 3, 3, 4, 3}, EXACT D_4 PLAQUETTE CONFLICT GRAPH
// FERNANDEZ-PROCACCI CLUSTER EXPANSION, AND MIXED-ACTION / HEAT-KERNEL DECIMATION BRIDGE LABORATORY
// =================================================================================================
//
// Zero external dependencies. Strict TypeScript (--strict --noUncheckedIndexedAccess).
// 100% deterministic mathematics: zero Math.random calls, zero Date.now calls in outputs,
// zero PRNG streams, zero silent clamping sentinels.
//
// Single-Source Unit & Sign Conventions:
//   - Hyperbolic {3, 3, 3, 4, 3} radial cell step: d_cell = arccosh(3 / 2) = 2 ln(phi),
//     warp contraction w = phi^{-2} = (3 - sqrt(5)) / 2.
//   - Soft-wall 5D Schrodinger equation in conformal coordinate z > 0 (units c = 1 unless scaled):
//       -psi''(z) + V_J(z) psi(z) = m^2 psi(z)
//       V_J(z) = (nu_J^2 - 1 / 4) / z^2 + c^2 z^2 + 2 c p_J + deltaV_cell(z)
//     Exact continuum Laguerre spectrum (deltaV_cell = 0):
//       m_{J, n}^2 = 4 c (n + (nu_J + 1 + p_J) / 2),  n = 0, 1, 2, ...
//   - Langer log-coordinate transform u = ln(z), psi(z) = exp(u / 2) chi(u):
//       -chi''(u) + (nu_J^2 + c^2 exp(4 u) + 2 c p_J exp(2 u) + epsilon_cell cos(2 pi u / d_cell)) chi(u)
//         = m^2 exp(2 u) chi(u)
//   - D_4 lattice gauge action normalization (consistent with all D_4 strong-coupling and Balaban modules):
//       SU(2): W(theta; beta_F, beta_A) = exp(beta_F cos(theta) + (beta_A / 3) (1 + 2 cos(2 theta)))
//              tree-level effective coupling: beta_eff = beta_F + (8 / 3) beta_A
//       SU(3): W(U; beta_F, beta_A) = exp((beta_F / 3) Re Tr(U) + (beta_A / 8) (|Tr(U)|^2 - 1))
//              tree-level effective coupling: beta_eff = beta_F + (9 / 4) beta_A
//       Heat-Kernel (Villain) at matched tree-level coupling beta:
//              u_r^HK(beta) = exp(-(N_c / beta) C_2(r))
//              SU(2): C_2(j) = j(j + 1) => u_j^HK = exp(-2 j(j + 1) / beta)
//              SU(3): C_2(p, q) = (p^2 + p q + q^2 + 3 p + 3 q) / 3 => u_{p,q}^HK = exp(-(p^2+pq+q^2+3p+3q)/beta)
// =================================================================================================

import {
  ADS5_CELL_STEP_D,
  EXACT_BESSEL_ZEROS,
  GOLDEN_RATIO_PHI,
  MORNINGSTAR_PEARDON_BENCHMARKS,
  PURE_YM_SU3_TRUE_RG_SLOPE_PER_SHELL_Z4,
  PURE_YM_SU3_TWO_LOOP_C1_Z4,
  WARP_CONTRACTION_W,
  buildGaussLegendreRule,
  buildSu2HarmonicContext,
  buildSu3HarmonicContext,
  evaluateModifiedBesselI,
  solveWarpedSturmLiouvilleSpectrum,
  type CompactGroupHarmonicContext,
} from './warped-hardwall-ym-confinement-and-tomboulis-bounds-lab'

// =================================================================================================
// SECTION 0. SINGLE-SOURCE BENCHMARKS AND DETERMINISTIC HELPER FUNCTIONS
// =================================================================================================

export const GLUEBALL_LATTICE_BENCHMARKS = {
  tensorOverScalarMinimum: MORNINGSTAR_PEARDON_BENCHMARKS.tensorOverScalarMinimum,
  tensorOverScalarMaximum: MORNINGSTAR_PEARDON_BENCHMARKS.tensorOverScalarMaximum,
  tensorOverScalarCentral: 1.44,
  excitedScalarOverScalarMinimum: MORNINGSTAR_PEARDON_BENCHMARKS.excitedScalarOverScalarMinimum,
  excitedScalarOverScalarMaximum: MORNINGSTAR_PEARDON_BENCHMARKS.excitedScalarOverScalarMaximum,
  axialVector1pmOverScalarReference: 1.70, // Morningstar-Peardon 1999: 2.94 / 1.73
  odderon1mmOverScalarReference: MORNINGSTAR_PEARDON_BENCHMARKS.odderonVectorOverScalarReference,
} as const

// Certified 4D D_4 Balaban weak-coupling floors and multi-link strong-coupling benchmarks
// from the 16-to-1 coarse-block Faddeev-Popov D_4 window compression study
export const CERTIFIED_D4_WINDOW_BENCHMARKS = {
  su2MultiLinkStrongCouplingB17: 0.337,
  su3MultiLinkStrongCouplingB17: 0.633,
  su2BalabanWeakFloorOnePercent: 298.0,
  su2BalabanWeakFloorTenPercent: 552.0,
  su3BalabanWeakFloorOnePercent: 516.0,
  su3BalabanWeakFloorTenPercent: 926.0,
} as const

export const TREE_LEVEL_ADJOINT_RATIO = {
  su2: 8 / 3,
  su3: 9 / 4,
} as const

export function requireFinite(value: number, label: string): number {
  if (!Number.isFinite(value)) {
    throw new Error(`Non-finite value encountered at ${label}: ${String(value)}`)
  }
  return value
}

// =================================================================================================
// SECTION 1. EXPERIMENT 1: QUADRATIC SOFT-WALL DILATON GLUEBALL SPECTRUM ON {3, 3, 3, 4, 3}
//            VERSUS HARD-WALL NEGATIVE CONTROL
// =================================================================================================

export interface SoftWallChannelSpecification {
  readonly name: string
  readonly quantumNumbers: string
  readonly operatorDimensionDelta: number
  readonly besselIndexNu: number
  readonly dilatonShiftP: number
  readonly dilatonSlopeC: number
  readonly cellPerturbationEpsilon: number
}

export function evaluateAnalyticLaguerreMassSquared(
  dilatonSlopeC: number,
  besselIndexNu: number,
  dilatonShiftP: number,
  radialModeIndex: number,
): number {
  if (dilatonSlopeC <= 0) {
    throw new Error(`Analytic Laguerre formula requires dilatonSlopeC > 0, got ${dilatonSlopeC}`)
  }
  return 4 * dilatonSlopeC * (radialModeIndex + 0.5 * (besselIndexNu + 1 + dilatonShiftP))
}

function evaluateSoftWallPotentialAtZ(
  coordinateZ: number,
  besselIndexNu: number,
  dilatonSlopeC: number,
  dilatonShiftP: number,
  cellPerturbationEpsilon: number,
): number {
  const inverseZSquared = 1 / (coordinateZ * coordinateZ)
  let potential =
    (besselIndexNu * besselIndexNu - 0.25) * inverseZSquared +
    dilatonSlopeC * dilatonSlopeC * coordinateZ * coordinateZ +
    2 * dilatonSlopeC * dilatonShiftP
  if (cellPerturbationEpsilon !== 0) {
    const phase = (2 * Math.PI * Math.log(coordinateZ)) / ADS5_CELL_STEP_D
    potential += cellPerturbationEpsilon * inverseZSquared * Math.cos(phase)
  }
  return potential
}

// Method 1: Uniform z-coordinate symmetric tridiagonal second-order finite-difference solver
// with exact Sylvester-inertia Sturm sequence bisection and eigenvector residual audit.
export interface UniformZFiniteDifferenceResult {
  readonly gridIntervals: number
  readonly outerCutoffZ: number
  readonly stepSizeH: number
  readonly eigenvaluesMassSquared: readonly number[]
  readonly masses: readonly number[]
  readonly maximumEigenvectorResidual: number
}

function countNegativePivotsTridiagonal(
  diagonal: Float64Array,
  offDiagonal: number,
  shiftLambda: number,
): number {
  const dimension = diagonal.length
  const offDiagonalSquared = offDiagonal * offDiagonal
  let negativeCount = 0
  let pivot = diagonal[0]! - shiftLambda
  if (pivot < 0) negativeCount += 1

  for (let index = 1; index < dimension; index += 1) {
    if (pivot === 0) {
      // Exact zero pivot on a symmetric tridiagonal Sturm sequence: next pivot crosses sign once
      pivot = diagonal[index]! - shiftLambda - offDiagonalSquared / Number.MIN_VALUE
    } else {
      pivot = diagonal[index]! - shiftLambda - offDiagonalSquared / pivot
    }
    if (pivot < 0) negativeCount += 1
  }
  return negativeCount
}

function computeTridiagonalEigenvectorResidual(
  diagonal: Float64Array,
  offDiagonal: number,
  eigenvalue: number,
): number {
  const dimension = diagonal.length
  // Inverse iteration with small relative shift using exact LDL^T factorization
  const shift = eigenvalue * (1 + 1e-10) + (Math.abs(eigenvalue) < 1e-8 ? -1e-11 : 0)
  const pivots = new Float64Array(dimension)
  const multipliers = new Float64Array(Math.max(1, dimension - 1))

  pivots[0] = diagonal[0]! - shift
  for (let index = 1; index < dimension; index += 1) {
    const previousPivot = pivots[index - 1]!
    if (previousPivot === 0) {
      throw new Error(`Zero pivot during tridiagonal residual inverse iteration at index ${index}`)
    }
    const multiplier = offDiagonal / previousPivot
    multipliers[index - 1] = multiplier
    pivots[index] = diagonal[index]! - shift - multiplier * offDiagonal
  }

  let vector = new Float64Array(dimension)
  for (let index = 0; index < dimension; index += 1) {
    vector[index] = Math.sin(((index + 1) * Math.PI) / (dimension + 1))
  }

  const intermediate = new Float64Array(dimension)
  for (let iteration = 0; iteration < 6; iteration += 1) {
    intermediate[0] = vector[0]!
    for (let index = 1; index < dimension; index += 1) {
      intermediate[index] = vector[index]! - multipliers[index - 1]! * intermediate[index - 1]!
    }
    for (let index = 0; index < dimension; index += 1) {
      intermediate[index] = intermediate[index]! / pivots[index]!
    }
    const nextVector = new Float64Array(dimension)
    nextVector[dimension - 1] = intermediate[dimension - 1]!
    for (let index = dimension - 2; index >= 0; index -= 1) {
      nextVector[index] = intermediate[index]! - multipliers[index]! * nextVector[index + 1]!
    }
    let normSquared = 0
    for (let index = 0; index < dimension; index += 1) {
      normSquared += nextVector[index]! * nextVector[index]!
    }
    const inverseNorm = 1 / Math.sqrt(normSquared)
    for (let index = 0; index < dimension; index += 1) {
      nextVector[index] = nextVector[index]! * inverseNorm
    }
    vector = nextVector
  }

  let residualSquared = 0
  let scaleSquared = 0
  for (let index = 0; index < dimension; index += 1) {
    let applied = diagonal[index]! * vector[index]!
    if (index > 0) applied += offDiagonal * vector[index - 1]!
    if (index + 1 < dimension) applied += offDiagonal * vector[index + 1]!
    const target = eigenvalue * vector[index]!
    const difference = applied - target
    residualSquared += difference * difference
    scaleSquared += applied * applied + target * target
  }
  return Math.sqrt(residualSquared / Math.max(1e-30, scaleSquared))
}

export function solveUniformZFiniteDifferenceSpectrum(input: {
  readonly besselIndexNu: number
  readonly dilatonSlopeC: number
  readonly dilatonShiftP: number
  readonly cellPerturbationEpsilon: number
  readonly outerCutoffZ: number
  readonly gridIntervals: number
  readonly eigenvalueCount: number
}): UniformZFiniteDifferenceResult {
  const {
    besselIndexNu,
    dilatonSlopeC,
    dilatonShiftP,
    cellPerturbationEpsilon,
    outerCutoffZ,
    gridIntervals,
    eigenvalueCount,
  } = input

  const interiorCount = gridIntervals - 1
  const stepSizeH = outerCutoffZ / gridIntervals
  const inverseHSquared = 1 / (stepSizeH * stepSizeH)
  const offDiagonal = -inverseHSquared
  const diagonal = new Float64Array(interiorCount)

  let minimumPotential = Infinity
  for (let index = 0; index < interiorCount; index += 1) {
    const coordinateZ = (index + 1) * stepSizeH
    const potential = evaluateSoftWallPotentialAtZ(
      coordinateZ,
      besselIndexNu,
      dilatonSlopeC,
      dilatonShiftP,
      cellPerturbationEpsilon,
    )
    if (potential < minimumPotential) minimumPotential = potential
    diagonal[index] = 2 * inverseHSquared + potential
  }

  const eigenvaluesMassSquared: number[] = []
  const masses: number[] = []
  let maximumResidual = 0

  for (let modeIndex = 0; modeIndex < eigenvalueCount; modeIndex += 1) {
    let lowerBound = Math.min(0, minimumPotential - 1)
    while (countNegativePivotsTridiagonal(diagonal, offDiagonal, lowerBound) > modeIndex) {
      lowerBound = lowerBound < 0 ? 2 * lowerBound : -1
    }
    let upperBound = Math.max(1, lowerBound + 2)
    while (countNegativePivotsTridiagonal(diagonal, offDiagonal, upperBound) <= modeIndex) {
      upperBound *= 2
      if (upperBound > 1e12) {
        throw new Error(`Upper bracket diverged for mode ${modeIndex}`)
      }
    }

    for (let iteration = 0; iteration < 80; iteration += 1) {
      const midpoint = 0.5 * (lowerBound + upperBound)
      const countBelow = countNegativePivotsTridiagonal(diagonal, offDiagonal, midpoint)
      if (countBelow <= modeIndex) {
        lowerBound = midpoint
      } else {
        upperBound = midpoint
      }
      if (upperBound - lowerBound <= 1e-14 * Math.max(1, Math.abs(upperBound))) break
    }

    const eigenvalue = 0.5 * (lowerBound + upperBound)
    eigenvaluesMassSquared.push(eigenvalue)
    masses.push(eigenvalue >= 0 ? Math.sqrt(eigenvalue) : -Math.sqrt(-eigenvalue))

    const residual = computeTridiagonalEigenvectorResidual(diagonal, offDiagonal, eigenvalue)
    if (residual > maximumResidual) maximumResidual = residual
  }

  return {
    gridIntervals,
    outerCutoffZ,
    stepSizeH,
    eigenvaluesMassSquared,
    masses,
    maximumEigenvectorResidual: maximumResidual,
  }
}

// Method 2: Nonsingular Langer log-coordinate (u = ln z) bidirectional 4th-order Numerov shooting.
// Completely free of any 1/z^2 singularity (handles nu = 0 BF-bound and non-analytic {3,3,3,4,3}
// cos(2 pi u / d_cell) perturbations cleanly at O(h_u^4) accuracy).
export interface LangerNumerovShootingResult {
  readonly gridIntervals: number
  readonly uMinimum: number
  readonly uMaximum: number
  readonly eigenvaluesMassSquared: readonly number[]
  readonly masses: readonly number[]
  readonly maximumWronskianMismatch: number
}

function evaluateLangerQ(
  coordinateU: number,
  eigenvalueE: number,
  besselIndexNu: number,
  dilatonSlopeC: number,
  dilatonShiftP: number,
  cellPerturbationEpsilon: number,
): number {
  const exp2u = Math.exp(2 * coordinateU)
  const exp4u = exp2u * exp2u
  let potentialTerm =
    besselIndexNu * besselIndexNu +
    dilatonSlopeC * dilatonSlopeC * exp4u +
    2 * dilatonSlopeC * dilatonShiftP * exp2u
  if (cellPerturbationEpsilon !== 0) {
    potentialTerm += cellPerturbationEpsilon * Math.cos((2 * Math.PI * coordinateU) / ADS5_CELL_STEP_D)
  }
  return eigenvalueE * exp2u - potentialTerm
}

function evaluateBidirectionalNumerovMatch(input: {
  readonly eigenvalueE: number
  readonly besselIndexNu: number
  readonly dilatonSlopeC: number
  readonly dilatonShiftP: number
  readonly cellPerturbationEpsilon: number
  readonly uMinimum: number
  readonly uMaximum: number
  readonly gridIntervals: number
}): { readonly totalNodes: number; readonly normalizedMismatch: number } {
  const {
    eigenvalueE,
    besselIndexNu,
    dilatonSlopeC,
    dilatonShiftP,
    cellPerturbationEpsilon,
    uMinimum,
    uMaximum,
    gridIntervals,
  } = input

  const stepH = (uMaximum - uMinimum) / gridIntervals
  const hSquaredOver12 = (stepH * stepH) / 12
  const qValues = new Float64Array(gridIntervals + 1)
  let outerTurningIndex = -1
  for (let index = 0; index <= gridIntervals; index += 1) {
    const coordinateU = uMinimum + index * stepH
    const qVal = evaluateLangerQ(
      coordinateU,
      eigenvalueE,
      besselIndexNu,
      dilatonSlopeC,
      dilatonShiftP,
      cellPerturbationEpsilon,
    )
    qValues[index] = qVal
    if (qVal >= 0) outerTurningIndex = index
  }

  // If q(u) < 0 everywhere, the trial energy lies strictly below the potential minimum => 0 nodes
  if (outerTurningIndex < 4) {
    return { totalNodes: 0, normalizedMismatch: 1 }
  }
  const matchIndex = Math.min(gridIntervals - 4, outerTurningIndex)

  // Outward integration from UV uMinimum with exact Frobenius regularity chi(u) ~ exp(nu * u)
  // (for nu = 0 BF bound, chi_0 = 1, chi_1 = 1 enforces exact Neumann chi'(u_min) = 0, eliminating
  // the O(1 / |u_min|) logarithmic Dirichlet error down to O(exp(2 u_min))!).
  let outPrev2 = 0
  let outPrev1 = 1
  let outCurr = Math.exp(besselIndexNu * stepH)
  let leftNodes = 0
  for (let index = 1; index <= matchIndex; index += 1) {
    const factorPrev = 1 + hSquaredOver12 * qValues[index - 1]!
    const factorCurr = 2 * (1 - 5 * hSquaredOver12 * qValues[index]!)
    const factorNext = 1 + hSquaredOver12 * qValues[index + 1]!
    const nextValue = (factorCurr * outCurr - factorPrev * outPrev1) / factorNext
    if (index < matchIndex && outCurr * nextValue < 0) {
      leftNodes += 1
    }
    outPrev2 = outPrev1
    outPrev1 = outCurr
    outCurr = nextValue
    const scaleReference = Math.max(Math.abs(outPrev1), Math.abs(outCurr))
    if (scaleReference > 1e40 || (scaleReference > 0 && scaleReference < 1e-40)) {
      const scale = 1 / scaleReference
      outPrev2 *= scale
      outPrev1 *= scale
      outCurr *= scale
    }
  }
  let leftAtMatchMinus = outPrev2
  let leftAtMatch = outPrev1
  let leftAtMatchPlus = outCurr

  // Inward integration from IR uMaximum down to matchIndex - 1 (entirely inside q <= 0 forbidden tail,
  // so the inward branch is strictly positive with zero nodes at the Cooley outer turning point!)
  let inPrev2 = 0
  let inPrev1 = 0
  let inCurr = 1e-12
  let rightNodes = 0
  for (let index = gridIntervals - 1; index >= matchIndex; index -= 1) {
    const factorPrev = 1 + hSquaredOver12 * qValues[index + 1]!
    const factorCurr = 2 * (1 - 5 * hSquaredOver12 * qValues[index]!)
    const factorNext = 1 + hSquaredOver12 * qValues[index - 1]!
    const nextValue = (factorCurr * inCurr - factorPrev * inPrev1) / factorNext
    if (index > matchIndex && inCurr * nextValue < 0) {
      rightNodes += 1
    }
    inPrev2 = inPrev1
    inPrev1 = inCurr
    inCurr = nextValue
    const scaleReference = Math.max(Math.abs(inPrev1), Math.abs(inCurr))
    if (scaleReference > 1e40 || (scaleReference > 0 && scaleReference < 1e-40)) {
      const scale = 1 / scaleReference
      inPrev2 *= scale
      inPrev1 *= scale
      inCurr *= scale
    }
  }
  let rightAtMatchPlus = inPrev2
  let rightAtMatch = inPrev1
  let rightAtMatchMinus = inCurr

  if (leftAtMatch < 0) {
    leftAtMatchMinus = -leftAtMatchMinus
    leftAtMatch = -leftAtMatch
    leftAtMatchPlus = -leftAtMatchPlus
  }
  if (rightAtMatch < 0) {
    rightAtMatchMinus = -rightAtMatchMinus
    rightAtMatch = -rightAtMatch
    rightAtMatchPlus = -rightAtMatchPlus
  }

  // Exact O(h^4) Numerov first derivative at matchIndex:
  // chi'_m = (chi_{m+1} - chi_{m-1}) / (2 h) + (h / 12) (q_{m+1} chi_{m+1} - q_{m-1} chi_{m-1})
  const leftDerivative =
    (leftAtMatchPlus - leftAtMatchMinus) / (2 * stepH) +
    (stepH / 12) *
      (qValues[matchIndex + 1]! * leftAtMatchPlus - qValues[matchIndex - 1]! * leftAtMatchMinus)
  const rightDerivative =
    (rightAtMatchPlus - rightAtMatchMinus) / (2 * stepH) +
    (stepH / 12) *
      (qValues[matchIndex + 1]! * rightAtMatchPlus - qValues[matchIndex - 1]! * rightAtMatchMinus)

  const leftLogDerivative = leftDerivative / leftAtMatch
  const rightLogDerivative = rightDerivative / rightAtMatch
  const slopeDifference = leftLogDerivative - rightLogDerivative

  // Cooley-Sturm oscillation count at the outer turning point:
  // As E increases, leftLogDerivative strictly decreases while rightLogDerivative strictly increases;
  // slopeDifference < 0 means an extra eigenvalue has already been crossed below E.
  const totalNodes = leftNodes + rightNodes + (slopeDifference < 0 ? 1 : 0)
  const normalizedMismatch =
    Math.abs(slopeDifference) /
    (1 + Math.abs(leftLogDerivative) + Math.abs(rightLogDerivative))
  return { totalNodes, normalizedMismatch }
}

export function solveLangerNumerovShootingSpectrum(input: {
  readonly besselIndexNu: number
  readonly dilatonSlopeC: number
  readonly dilatonShiftP: number
  readonly cellPerturbationEpsilon: number
  readonly uMinimum: number
  readonly uMaximum: number
  readonly gridIntervals: number
  readonly eigenvalueCount: number
}): LangerNumerovShootingResult {
  const {
    besselIndexNu,
    dilatonSlopeC,
    dilatonShiftP,
    cellPerturbationEpsilon,
    uMinimum,
    uMaximum,
    gridIntervals,
    eigenvalueCount,
  } = input

  const eigenvaluesMassSquared: number[] = []
  const masses: number[] = []
  let maximumWronskianMismatch = 0

  for (let modeIndex = 0; modeIndex < eigenvalueCount; modeIndex += 1) {
    let lowerBound = 0
    while (
      evaluateBidirectionalNumerovMatch({
        eigenvalueE: lowerBound,
        besselIndexNu,
        dilatonSlopeC,
        dilatonShiftP,
        cellPerturbationEpsilon,
        uMinimum,
        uMaximum,
        gridIntervals,
      }).totalNodes > modeIndex
    ) {
      lowerBound = lowerBound === 0 ? -4 : lowerBound * 2
    }

    let upperBound = Math.max(2, lowerBound + 4)
    while (
      evaluateBidirectionalNumerovMatch({
        eigenvalueE: upperBound,
        besselIndexNu,
        dilatonSlopeC,
        dilatonShiftP,
        cellPerturbationEpsilon,
        uMinimum,
        uMaximum,
        gridIntervals,
      }).totalNodes <= modeIndex
    ) {
      upperBound *= 2
      if (upperBound > 1e8) {
        throw new Error(`Numerov upper bound diverged for mode ${modeIndex}`)
      }
    }

    for (let iteration = 0; iteration < 80; iteration += 1) {
      const midpoint = 0.5 * (lowerBound + upperBound)
      const check = evaluateBidirectionalNumerovMatch({
        eigenvalueE: midpoint,
        besselIndexNu,
        dilatonSlopeC,
        dilatonShiftP,
        cellPerturbationEpsilon,
        uMinimum,
        uMaximum,
        gridIntervals,
      })
      if (check.totalNodes <= modeIndex) {
        lowerBound = midpoint
      } else {
        upperBound = midpoint
      }
      if (upperBound - lowerBound <= 1e-13 * Math.max(1, Math.abs(upperBound))) break
    }

    const eigenvalue = 0.5 * (lowerBound + upperBound)
    const finalCheck = evaluateBidirectionalNumerovMatch({
      eigenvalueE: eigenvalue,
      besselIndexNu,
      dilatonSlopeC,
      dilatonShiftP,
      cellPerturbationEpsilon,
      uMinimum,
      uMaximum,
      gridIntervals,
    })
    if (finalCheck.normalizedMismatch > maximumWronskianMismatch) {
      maximumWronskianMismatch = finalCheck.normalizedMismatch
    }
    eigenvaluesMassSquared.push(eigenvalue)
    masses.push(eigenvalue >= 0 ? Math.sqrt(eigenvalue) : -Math.sqrt(-eigenvalue))
  }

  return {
    gridIntervals,
    uMinimum,
    uMaximum,
    eigenvaluesMassSquared,
    masses,
    maximumWronskianMismatch,
  }
}

export interface StepConvergenceRow {
  readonly label: string
  readonly modeIndex: number
  readonly analyticMassSquared: number
  readonly finiteDifference120: number
  readonly finiteDifference240: number
  readonly finiteDifference480: number
  readonly richardsonRatio: number // (E120 - E240) / (E240 - E480), exact O(h^2) => 4.0
  readonly relativeError480VsAnalytic: number
  readonly numerovMassSquared: number
  readonly relativeErrorNumerovVsAnalytic: number
}

export interface ReggeTrajectoryAudit {
  readonly modelName: string
  readonly eigenvaluesMassSquared: readonly number[]
  readonly masses: readonly number[]
  readonly firstDifferencesDeltaMassSquared: readonly number[]
  readonly secondDifferencesMassSquared: readonly number[]
  readonly linearReggeSlope: number
  readonly linearReggeIntercept: number
  readonly linearReggeRSquared: number
  readonly maximumSecondDifferenceMagnitude: number
}

function analyzeReggeTrajectory(
  modelName: string,
  eigenvaluesMassSquared: readonly number[],
): ReggeTrajectoryAudit {
  const count = eigenvaluesMassSquared.length
  const masses = eigenvaluesMassSquared.map((value) => Math.sqrt(Math.max(0, value)))
  const firstDifferences: number[] = []
  for (let index = 0; index + 1 < count; index += 1) {
    firstDifferences.push(eigenvaluesMassSquared[index + 1]! - eigenvaluesMassSquared[index]!)
  }
  const secondDifferences: number[] = []
  let maximumSecondDifferenceMagnitude = 0
  for (let index = 0; index + 1 < firstDifferences.length; index += 1) {
    const secondDifference = firstDifferences[index + 1]! - firstDifferences[index]!
    secondDifferences.push(secondDifference)
    const magnitude = Math.abs(secondDifference)
    if (magnitude > maximumSecondDifferenceMagnitude) {
      maximumSecondDifferenceMagnitude = magnitude
    }
  }

  // Exact ordinary least squares fit of m_n^2 = intercept + slope * n
  let meanN = 0
  let meanY = 0
  for (let index = 0; index < count; index += 1) {
    meanN += index
    meanY += eigenvaluesMassSquared[index]!
  }
  meanN /= count
  meanY /= count

  let covariance = 0
  let varianceN = 0
  let totalSumSquares = 0
  for (let index = 0; index < count; index += 1) {
    const dn = index - meanN
    const dy = eigenvaluesMassSquared[index]! - meanY
    covariance += dn * dy
    varianceN += dn * dn
    totalSumSquares += dy * dy
  }
  const slope = covariance / varianceN
  const intercept = meanY - slope * meanN
  let residualSumSquares = 0
  for (let index = 0; index < count; index += 1) {
    const predicted = intercept + slope * index
    const residual = eigenvaluesMassSquared[index]! - predicted
    residualSumSquares += residual * residual
  }
  const rSquared = totalSumSquares > 0 ? 1 - residualSumSquares / totalSumSquares : 1

  return {
    modelName,
    eigenvaluesMassSquared,
    masses,
    firstDifferencesDeltaMassSquared: firstDifferences,
    secondDifferencesMassSquared: secondDifferences,
    linearReggeSlope: slope,
    linearReggeIntercept: intercept,
    linearReggeRSquared: rSquared,
    maximumSecondDifferenceMagnitude,
  }
}

export interface SoftWallModelSpectrumRow {
  readonly modelName: string
  readonly kContinuous: number
  readonly kDiscrete: number
  readonly scalar0ppMassOverSqrtC: number
  readonly excitedScalar0ppMassOverSqrtC: number
  readonly tensor2ppMassOverSqrtC: number
  readonly axial1pmDelta6MassOverSqrtC: number
  readonly odderon1mmDelta6MassOverSqrtC: number
  readonly odderon1mmDelta8MassOverSqrtC: number
  readonly ratioTensorOverScalar: number
  readonly ratioExcitedScalarOverScalar: number
  readonly ratioAxial1pmOverScalar: number
  readonly ratioOdderonDelta6OverScalar: number
  readonly ratioOdderonDelta8OverScalar: number
  readonly dualMethodMaximumRelativeError: number
  readonly scalar2ppDegenerate: boolean
  readonly note: string
}

export interface DiscreteHoneycombPerturbationRow {
  readonly epsilonCell: number
  readonly scalar0ppFd120: number
  readonly scalar0ppFd240: number
  readonly scalar0ppFd480: number
  readonly scalar0ppRichardsonRatio: number
  readonly scalar0ppNumerov: number
  readonly scalar0ppFdVsNumerovRelErr: number
  readonly excited0ppFd480: number
  readonly excited0ppNumerov: number
  readonly excited0ppFdVsNumerovRelErr: number
  readonly odderon1mmFd480: number
  readonly odderon1mmNumerov: number
  readonly odderon1mmFdVsNumerovRelErr: number
  readonly ratioExcitedScalarOverScalar: number
  readonly ratioOdderonOverScalar: number
  readonly reggeLinearRSquared: number
}

export interface HardWallNegativeControlAudit {
  readonly pureAdsDirichletCutoffZ: number
  readonly pureAdsJ2FirstComputed: number
  readonly pureAdsJ2FirstExact: number
  readonly pureAdsJ2FirstRelErr: number
  readonly pureAdsJ2SecondComputed: number
  readonly pureAdsJ2SecondExact: number
  readonly pureAdsJ2SecondRelErr: number
  readonly pureAdsJ4FirstComputed: number
  readonly pureAdsJ4FirstExact: number
  readonly pureAdsJ4FirstRelErr: number
  readonly pureAdsReggeAudit: ReggeTrajectoryAudit
  readonly rgHardWallDepth45TensorOverScalar: number
  readonly rgHardWallDepth45ExcitedOverScalar: number
  readonly rgHardWallDepth45OdderonOverScalar: number
}

export interface Experiment1SoftWallResult {
  readonly stepConvergenceTable: readonly StepConvergenceRow[]
  readonly softWallReggeAudit: ReggeTrajectoryAudit
  readonly hardWallNegativeControl: HardWallNegativeControlAudit
  readonly modelComparisonTable: readonly SoftWallModelSpectrumRow[]
  readonly continuousCurvatureShiftCalibratedP0: number
  readonly discreteHoneycombPerturbationTable: readonly DiscreteHoneycombPerturbationRow[]
  readonly maximumFdEigenvectorResidual: number
  readonly maximumNumerovWronskianMismatch: number
}

export function runExperiment1SoftWallGlueballs(): Experiment1SoftWallResult {
  const dilatonSlopeC = 1.0
  const outerCutoffZ = 9.0
  const uMinimum = -7.0
  const uMaximum = 2.2
  const numerovIntervals = 960
  let maximumFdResidual = 0
  let maximumNumerovMismatch = 0

  // 1A. Step-convergence audit (N_z in {120, 240, 480}) + dual-method cross-check vs analytic Laguerre
  //     and Langer 4th-order Numerov shooting for 0++ (nu=2, p=+1) and 1-- (nu=4, p=+1)
  const convergenceTargets = [
    { label: '0++ minimal KKSS (nu=2, p=+1)', besselIndexNu: 2, dilatonShiftP: 1 },
    { label: '0++ neg-dilaton (nu=2, p=-1)', besselIndexNu: 2, dilatonShiftP: -1 },
    { label: '1-- odderon (nu=4, p=+1)', besselIndexNu: 4, dilatonShiftP: 1 },
  ] as const

  const stepConvergenceTable: StepConvergenceRow[] = []
  let minimalScalarModesFd480: readonly number[] = []

  for (const target of convergenceTargets) {
    const fd120 = solveUniformZFiniteDifferenceSpectrum({
      besselIndexNu: target.besselIndexNu,
      dilatonSlopeC,
      dilatonShiftP: target.dilatonShiftP,
      cellPerturbationEpsilon: 0,
      outerCutoffZ,
      gridIntervals: 120,
      eigenvalueCount: 5,
    })
    const fd240 = solveUniformZFiniteDifferenceSpectrum({
      besselIndexNu: target.besselIndexNu,
      dilatonSlopeC,
      dilatonShiftP: target.dilatonShiftP,
      cellPerturbationEpsilon: 0,
      outerCutoffZ,
      gridIntervals: 240,
      eigenvalueCount: 5,
    })
    const fd480 = solveUniformZFiniteDifferenceSpectrum({
      besselIndexNu: target.besselIndexNu,
      dilatonSlopeC,
      dilatonShiftP: target.dilatonShiftP,
      cellPerturbationEpsilon: 0,
      outerCutoffZ,
      gridIntervals: 480,
      eigenvalueCount: 5,
    })
    const numerov = solveLangerNumerovShootingSpectrum({
      besselIndexNu: target.besselIndexNu,
      dilatonSlopeC,
      dilatonShiftP: target.dilatonShiftP,
      cellPerturbationEpsilon: 0,
      uMinimum,
      uMaximum,
      gridIntervals: numerovIntervals,
      eigenvalueCount: 5,
    })

    maximumFdResidual = Math.max(
      maximumFdResidual,
      fd120.maximumEigenvectorResidual,
      fd240.maximumEigenvectorResidual,
      fd480.maximumEigenvectorResidual,
    )
    maximumNumerovMismatch = Math.max(maximumNumerovMismatch, numerov.maximumWronskianMismatch)

    if (target.besselIndexNu === 2 && target.dilatonShiftP === 1) {
      minimalScalarModesFd480 = fd480.eigenvaluesMassSquared
    }

    for (const modeIndex of [0, 1, 2]) {
      const analytic = evaluateAnalyticLaguerreMassSquared(
        dilatonSlopeC,
        target.besselIndexNu,
        target.dilatonShiftP,
        modeIndex,
      )
      const e120 = fd120.eigenvaluesMassSquared[modeIndex]!
      const e240 = fd240.eigenvaluesMassSquared[modeIndex]!
      const e480 = fd480.eigenvaluesMassSquared[modeIndex]!
      const eNum = numerov.eigenvaluesMassSquared[modeIndex]!
      const diffCoarse = e120 - e240
      const diffFine = e240 - e480
      const richardsonRatio = diffCoarse / diffFine

      stepConvergenceTable.push({
        label: target.label,
        modeIndex,
        analyticMassSquared: analytic,
        finiteDifference120: e120,
        finiteDifference240: e240,
        finiteDifference480: e480,
        richardsonRatio,
        relativeError480VsAnalytic: Math.abs(e480 - analytic) / analytic,
        numerovMassSquared: eNum,
        relativeErrorNumerovVsAnalytic: Math.abs(eNum - analytic) / analytic,
      })
    }
  }

  const softWallReggeAudit = analyzeReggeTrajectory(
    'Minimal KKSS soft-wall 0++ (N_z=480)',
    minimalScalarModesFd480,
  )

  // 1B. Paired negative control: c = 0 hard-wall Dirichlet cutoff z_IR = 1.0 (pure AdS_5 Bessel zeros
  //     plus quadratic m_n^2 ~ n^2 scaling) AND unrescaled pure SU(3) RG-weighted hard-wall {3,3,3,4,3}
  const hardWallCutoffZ = 1.0
  const hardWallScalar = solveUniformZFiniteDifferenceSpectrum({
    besselIndexNu: 2,
    dilatonSlopeC: 0,
    dilatonShiftP: 0,
    cellPerturbationEpsilon: 0,
    outerCutoffZ: hardWallCutoffZ,
    gridIntervals: 480,
    eigenvalueCount: 5,
  })
  const hardWallOdderon = solveUniformZFiniteDifferenceSpectrum({
    besselIndexNu: 4,
    dilatonSlopeC: 0,
    dilatonShiftP: 0,
    cellPerturbationEpsilon: 0,
    outerCutoffZ: hardWallCutoffZ,
    gridIntervals: 480,
    eigenvalueCount: 2,
  })
  maximumFdResidual = Math.max(
    maximumFdResidual,
    hardWallScalar.maximumEigenvectorResidual,
    hardWallOdderon.maximumEigenvectorResidual,
  )

  const pureAdsReggeAudit = analyzeReggeTrajectory(
    'Hard-wall c=0 Dirichlet control 0++ (N_z=480)',
    hardWallScalar.eigenvaluesMassSquared,
  )

  // Exact reproduction of unrescaled pure SU(3) RG-weighted hard-wall ratios at y_IR = 45
  const betaIrZ4 = 1.0
  const fIrZ4 = betaIrZ4 - PURE_YM_SU3_TWO_LOOP_C1_Z4 * Math.log(betaIrZ4 + PURE_YM_SU3_TWO_LOOP_C1_Z4)
  const targetFUvZ4 = fIrZ4 + 45 * PURE_YM_SU3_TRUE_RG_SLOPE_PER_SHELL_Z4
  let requiredBetaUvZ4 = betaIrZ4 + 45 * PURE_YM_SU3_TRUE_RG_SLOPE_PER_SHELL_Z4
  for (let iteration = 0; iteration < 64; iteration += 1) {
    const residual =
      requiredBetaUvZ4 -
      PURE_YM_SU3_TWO_LOOP_C1_Z4 * Math.log(requiredBetaUvZ4 + PURE_YM_SU3_TWO_LOOP_C1_Z4) -
      targetFUvZ4
    const derivative = requiredBetaUvZ4 / (requiredBetaUvZ4 + PURE_YM_SU3_TWO_LOOP_C1_Z4)
    const step = residual / derivative
    requiredBetaUvZ4 -= step
    if (Math.abs(step) < 1e-14 * requiredBetaUvZ4) break
  }

  const rgHardScalar = solveWarpedSturmLiouvilleSpectrum({
    channel: 'scalar_0pp_rg_dilaton',
    boundaryCondition: 'dirichlet_uv_dirichlet_ir',
    depthIr: 45,
    subdivisionsPerShell: 12,
    eigenvalueCount: 2,
    betaUvZ4: requiredBetaUvZ4,
    betaIrZ4,
    normalization: 'z4',
  })
  const rgHardTensor = solveWarpedSturmLiouvilleSpectrum({
    channel: 'tensor_2pp_rg_einstein',
    boundaryCondition: 'dirichlet_uv_dirichlet_ir',
    depthIr: 45,
    subdivisionsPerShell: 12,
    eigenvalueCount: 1,
    betaUvZ4: requiredBetaUvZ4,
    betaIrZ4,
    normalization: 'z4',
  })
  const rgHardOdderon = solveWarpedSturmLiouvilleSpectrum({
    channel: 'odderon_1mm_rg_matched',
    boundaryCondition: 'dirichlet_uv_dirichlet_ir',
    depthIr: 45,
    subdivisionsPerShell: 12,
    eigenvalueCount: 1,
    betaUvZ4: requiredBetaUvZ4,
    betaIrZ4,
    normalization: 'z4',
  })

  const hardWallNegativeControl: HardWallNegativeControlAudit = {
    pureAdsDirichletCutoffZ: hardWallCutoffZ,
    pureAdsJ2FirstComputed: hardWallScalar.masses[0]!,
    pureAdsJ2FirstExact: EXACT_BESSEL_ZEROS.j2First,
    pureAdsJ2FirstRelErr:
      Math.abs(hardWallScalar.masses[0]! - EXACT_BESSEL_ZEROS.j2First) / EXACT_BESSEL_ZEROS.j2First,
    pureAdsJ2SecondComputed: hardWallScalar.masses[1]!,
    pureAdsJ2SecondExact: EXACT_BESSEL_ZEROS.j2Second,
    pureAdsJ2SecondRelErr:
      Math.abs(hardWallScalar.masses[1]! - EXACT_BESSEL_ZEROS.j2Second) /
      EXACT_BESSEL_ZEROS.j2Second,
    pureAdsJ4FirstComputed: hardWallOdderon.masses[0]!,
    pureAdsJ4FirstExact: EXACT_BESSEL_ZEROS.j4First,
    pureAdsJ4FirstRelErr:
      Math.abs(hardWallOdderon.masses[0]! - EXACT_BESSEL_ZEROS.j4First) / EXACT_BESSEL_ZEROS.j4First,
    pureAdsReggeAudit,
    rgHardWallDepth45TensorOverScalar:
      rgHardTensor.dimensionlessMassesZir[0]! / rgHardScalar.dimensionlessMassesZir[0]!,
    rgHardWallDepth45ExcitedOverScalar:
      rgHardScalar.dimensionlessMassesZir[1]! / rgHardScalar.dimensionlessMassesZir[0]!,
    rgHardWallDepth45OdderonOverScalar:
      rgHardOdderon.dimensionlessMassesZir[0]! / rgHardScalar.dimensionlessMassesZir[0]!,
  }

  // 1C. Honest soft-wall model comparison with explicit (k_continuous, k_discrete) disclosure:
  //     Cross-check every single model using Langer 4th-order Numerov shooting vs analytic Laguerre!
  const evaluateSoftWallModelRow = (config: {
    readonly modelName: string
    readonly kContinuous: number
    readonly kDiscrete: number
    readonly scalarNu: number
    readonly scalarP: number
    readonly tensorNu: number
    readonly tensorP: number
    readonly axial1pmNu: number
    readonly axial1pmP: number
    readonly odderonDelta6Nu: number
    readonly odderonDelta6P: number
    readonly odderonDelta8Nu: number
    readonly odderonDelta8P: number
    readonly note: string
  }): SoftWallModelSpectrumRow => {
    const scalarAnalytic0 = evaluateAnalyticLaguerreMassSquared(
      dilatonSlopeC,
      config.scalarNu,
      config.scalarP,
      0,
    )
    const scalarAnalytic1 = evaluateAnalyticLaguerreMassSquared(
      dilatonSlopeC,
      config.scalarNu,
      config.scalarP,
      1,
    )
    const tensorAnalytic0 = evaluateAnalyticLaguerreMassSquared(
      dilatonSlopeC,
      config.tensorNu,
      config.tensorP,
      0,
    )
    const axialAnalytic0 = evaluateAnalyticLaguerreMassSquared(
      dilatonSlopeC,
      config.axial1pmNu,
      config.axial1pmP,
      0,
    )
    const odd6Analytic0 = evaluateAnalyticLaguerreMassSquared(
      dilatonSlopeC,
      config.odderonDelta6Nu,
      config.odderonDelta6P,
      0,
    )
    const odd8Analytic0 = evaluateAnalyticLaguerreMassSquared(
      dilatonSlopeC,
      config.odderonDelta8Nu,
      config.odderonDelta8P,
      0,
    )

    // Independent Langer u = ln(z) 4th-order Numerov shooting cross-check (handles nu = 0 cleanly!)
    const scalarNum = solveLangerNumerovShootingSpectrum({
      besselIndexNu: config.scalarNu,
      dilatonSlopeC,
      dilatonShiftP: config.scalarP,
      cellPerturbationEpsilon: 0,
      uMinimum: config.scalarNu === 0 ? -12.0 : uMinimum,
      uMaximum,
      gridIntervals: config.scalarNu === 0 ? 1400 : numerovIntervals,
      eigenvalueCount: 2,
    })
    const tensorNum = solveLangerNumerovShootingSpectrum({
      besselIndexNu: config.tensorNu,
      dilatonSlopeC,
      dilatonShiftP: config.tensorP,
      cellPerturbationEpsilon: 0,
      uMinimum,
      uMaximum,
      gridIntervals: numerovIntervals,
      eigenvalueCount: 1,
    })
    const axialNum = solveLangerNumerovShootingSpectrum({
      besselIndexNu: config.axial1pmNu,
      dilatonSlopeC,
      dilatonShiftP: config.axial1pmP,
      cellPerturbationEpsilon: 0,
      uMinimum,
      uMaximum,
      gridIntervals: numerovIntervals,
      eigenvalueCount: 1,
    })
    const odd6Num = solveLangerNumerovShootingSpectrum({
      besselIndexNu: config.odderonDelta6Nu,
      dilatonSlopeC,
      dilatonShiftP: config.odderonDelta6P,
      cellPerturbationEpsilon: 0,
      uMinimum,
      uMaximum,
      gridIntervals: numerovIntervals,
      eigenvalueCount: 1,
    })
    const odd8Num = solveLangerNumerovShootingSpectrum({
      besselIndexNu: config.odderonDelta8Nu,
      dilatonSlopeC,
      dilatonShiftP: config.odderonDelta8P,
      cellPerturbationEpsilon: 0,
      uMinimum,
      uMaximum,
      gridIntervals: numerovIntervals,
      eigenvalueCount: 1,
    })

    maximumNumerovMismatch = Math.max(
      maximumNumerovMismatch,
      scalarNum.maximumWronskianMismatch,
      tensorNum.maximumWronskianMismatch,
      axialNum.maximumWronskianMismatch,
      odd6Num.maximumWronskianMismatch,
      odd8Num.maximumWronskianMismatch,
    )

    const dualMethodMaximumRelativeError = Math.max(
      Math.abs(scalarNum.eigenvaluesMassSquared[0]! - scalarAnalytic0) / scalarAnalytic0,
      Math.abs(scalarNum.eigenvaluesMassSquared[1]! - scalarAnalytic1) / scalarAnalytic1,
      Math.abs(tensorNum.eigenvaluesMassSquared[0]! - tensorAnalytic0) / tensorAnalytic0,
      Math.abs(axialNum.eigenvaluesMassSquared[0]! - axialAnalytic0) / axialAnalytic0,
      Math.abs(odd6Num.eigenvaluesMassSquared[0]! - odd6Analytic0) / odd6Analytic0,
      Math.abs(odd8Num.eigenvaluesMassSquared[0]! - odd8Analytic0) / odd8Analytic0,
    )

    const m0 = Math.sqrt(scalarAnalytic0)
    const m0Star = Math.sqrt(scalarAnalytic1)
    const m2 = Math.sqrt(tensorAnalytic0)
    const m1pm = Math.sqrt(axialAnalytic0)
    const m1mm6 = Math.sqrt(odd6Analytic0)
    const m1mm8 = Math.sqrt(odd8Analytic0)

    return {
      modelName: config.modelName,
      kContinuous: config.kContinuous,
      kDiscrete: config.kDiscrete,
      scalar0ppMassOverSqrtC: m0,
      excitedScalar0ppMassOverSqrtC: m0Star,
      tensor2ppMassOverSqrtC: m2,
      axial1pmDelta6MassOverSqrtC: m1pm,
      odderon1mmDelta6MassOverSqrtC: m1mm6,
      odderon1mmDelta8MassOverSqrtC: m1mm8,
      ratioTensorOverScalar: m2 / m0,
      ratioExcitedScalarOverScalar: m0Star / m0,
      ratioAxial1pmOverScalar: m1pm / m0,
      ratioOdderonDelta6OverScalar: m1mm6 / m0,
      ratioOdderonDelta8OverScalar: m1mm8 / m0,
      dualMethodMaximumRelativeError,
      scalar2ppDegenerate: Math.abs(m2 - m0) < 1e-12,
      note: config.note,
    }
  }

  // Calibrate 1-continuous-parameter Einstein-dilaton backreaction shift p_0 to central lattice 2++/0++ = 1.44
  // (2 + 1 + 1) / (2 + 1 + p_0) = 1.44^2 => p_0 = 4 / 1.44^2 - 3 = -1.070987654...
  const targetRatioSquared =
    GLUEBALL_LATTICE_BENCHMARKS.tensorOverScalarCentral *
    GLUEBALL_LATTICE_BENCHMARKS.tensorOverScalarCentral
  const continuousCurvatureShiftCalibratedP0 = 4 / targetRatioSquared - 3

  const modelComparisonTable: SoftWallModelSpectrumRow[] = [
    evaluateSoftWallModelRow({
      modelName: 'Minimal KKSS soft-wall (uniform e^{-cz^2}, Delta=4)',
      kContinuous: 0,
      kDiscrete: 0,
      scalarNu: 2,
      scalarP: 1,
      tensorNu: 2,
      tensorP: 1,
      axial1pmNu: 4,
      axial1pmP: 1,
      odderonDelta6Nu: 4,
      odderonDelta6P: 1,
      odderonDelta8Nu: 6,
      odderonDelta8P: 1,
      note: 'Exact 0++ / 2++ degeneracy (ratio 1.0000); linear Regge slope 4c confirmed',
    }),
    evaluateSoftWallModelRow({
      modelName: 'BF-bound scalar split (nu_0=0, nu_2=2, uniform e^{-cz^2})',
      kContinuous: 0,
      kDiscrete: 1,
      scalarNu: 0,
      scalarP: 1,
      tensorNu: 2,
      tensorP: 1,
      axial1pmNu: 4,
      axial1pmP: 1,
      odderonDelta6Nu: 4,
      odderonDelta6P: 1,
      odderonDelta8Nu: 6,
      odderonDelta8P: 1,
      note: 'Zero sign flip; 2++/0++ = sqrt(2) = 1.4142 inside lattice [1.39, 1.48]; 1+-/0++ = 1.7321 vs 1.70',
    }),
    evaluateSoftWallModelRow({
      modelName: 'Dilaton-sign split (p_0=-1 scalar, p_2=+1 KKSS graviton)',
      kContinuous: 0,
      kDiscrete: 2,
      scalarNu: 2,
      scalarP: -1,
      tensorNu: 2,
      tensorP: 1,
      axial1pmNu: 4,
      axial1pmP: 1,
      odderonDelta6Nu: 4,
      odderonDelta6P: 1,
      odderonDelta8Nu: 6,
      odderonDelta8P: 1,
      note: 'Keeps canonical Delta_0=4 (nu_0=2); matches BF ratios (1.4142, 1.7321, 2.0000)',
    }),
    evaluateSoftWallModelRow({
      modelName: 'Backreacted dilaton curvature shift (1-param p_0 calibrated)',
      kContinuous: 1,
      kDiscrete: 0,
      scalarNu: 2,
      scalarP: continuousCurvatureShiftCalibratedP0,
      tensorNu: 2,
      tensorP: 1,
      axial1pmNu: 4,
      axial1pmP: 1,
      odderonDelta6Nu: 4,
      odderonDelta6P: 1,
      odderonDelta8Nu: 6,
      odderonDelta8P: 1,
      note: '1 continuous parameter fixes 2++/0++=1.440; 1--(Delta=6)/0++=1.764 still below 2.26',
    }),
  ]

  // 1D. Non-analytic discrete {3, 3, 3, 4, 3} hyperbolic shell metric modulation:
  //     deltaV(z) = (epsilon_cell / z^2) cos(2 pi ln(z) / d_cell)
  //     Dual-method cross-checked by uniform-z FD (N_z = 120, 240, 480) AND Langer 4th-order Numerov shooting!
  const discreteHoneycombPerturbationTable: DiscreteHoneycombPerturbationRow[] = []
  for (const epsilonCell of [0.05, 0.15, 0.3]) {
    const fd120 = solveUniformZFiniteDifferenceSpectrum({
      besselIndexNu: 2,
      dilatonSlopeC,
      dilatonShiftP: -1,
      cellPerturbationEpsilon: epsilonCell,
      outerCutoffZ,
      gridIntervals: 120,
      eigenvalueCount: 2,
    })
    const fd240 = solveUniformZFiniteDifferenceSpectrum({
      besselIndexNu: 2,
      dilatonSlopeC,
      dilatonShiftP: -1,
      cellPerturbationEpsilon: epsilonCell,
      outerCutoffZ,
      gridIntervals: 240,
      eigenvalueCount: 2,
    })
    const fd480 = solveUniformZFiniteDifferenceSpectrum({
      besselIndexNu: 2,
      dilatonSlopeC,
      dilatonShiftP: -1,
      cellPerturbationEpsilon: epsilonCell,
      outerCutoffZ,
      gridIntervals: 480,
      eigenvalueCount: 5,
    })
    const numerovScalar = solveLangerNumerovShootingSpectrum({
      besselIndexNu: 2,
      dilatonSlopeC,
      dilatonShiftP: -1,
      cellPerturbationEpsilon: epsilonCell,
      uMinimum,
      uMaximum,
      gridIntervals: numerovIntervals,
      eigenvalueCount: 2,
    })
    const fd480Odd = solveUniformZFiniteDifferenceSpectrum({
      besselIndexNu: 4,
      dilatonSlopeC,
      dilatonShiftP: 1,
      cellPerturbationEpsilon: epsilonCell,
      outerCutoffZ,
      gridIntervals: 480,
      eigenvalueCount: 1,
    })
    const numerovOdd = solveLangerNumerovShootingSpectrum({
      besselIndexNu: 4,
      dilatonSlopeC,
      dilatonShiftP: 1,
      cellPerturbationEpsilon: epsilonCell,
      uMinimum,
      uMaximum,
      gridIntervals: numerovIntervals,
      eigenvalueCount: 1,
    })

    maximumFdResidual = Math.max(
      maximumFdResidual,
      fd120.maximumEigenvectorResidual,
      fd240.maximumEigenvectorResidual,
      fd480.maximumEigenvectorResidual,
      fd480Odd.maximumEigenvectorResidual,
    )
    maximumNumerovMismatch = Math.max(
      maximumNumerovMismatch,
      numerovScalar.maximumWronskianMismatch,
      numerovOdd.maximumWronskianMismatch,
    )

    const e120 = fd120.eigenvaluesMassSquared[0]!
    const e240 = fd240.eigenvaluesMassSquared[0]!
    const e480 = fd480.eigenvaluesMassSquared[0]!
    const eNum0 = numerovScalar.eigenvaluesMassSquared[0]!
    const e480Star = fd480.eigenvaluesMassSquared[1]!
    const eNumStar = numerovScalar.eigenvaluesMassSquared[1]!
    const e480Odd = fd480Odd.eigenvaluesMassSquared[0]!
    const eNumOdd = numerovOdd.eigenvaluesMassSquared[0]!
    const regge = analyzeReggeTrajectory(
      `Discrete {3,3,3,4,3} soft-wall eps=${epsilonCell}`,
      fd480.eigenvaluesMassSquared,
    )

    discreteHoneycombPerturbationTable.push({
      epsilonCell,
      scalar0ppFd120: e120,
      scalar0ppFd240: e240,
      scalar0ppFd480: e480,
      scalar0ppRichardsonRatio: (e120 - e240) / (e240 - e480),
      scalar0ppNumerov: eNum0,
      scalar0ppFdVsNumerovRelErr: Math.abs(e480 - eNum0) / eNum0,
      excited0ppFd480: e480Star,
      excited0ppNumerov: eNumStar,
      excited0ppFdVsNumerovRelErr: Math.abs(e480Star - eNumStar) / eNumStar,
      odderon1mmFd480: e480Odd,
      odderon1mmNumerov: eNumOdd,
      odderon1mmFdVsNumerovRelErr: Math.abs(e480Odd - eNumOdd) / eNumOdd,
      ratioExcitedScalarOverScalar: Math.sqrt(eNumStar / eNum0),
      ratioOdderonOverScalar: Math.sqrt(eNumOdd / eNum0),
      reggeLinearRSquared: regge.linearReggeRSquared,
    })
  }

  return {
    stepConvergenceTable,
    softWallReggeAudit,
    hardWallNegativeControl,
    modelComparisonTable,
    continuousCurvatureShiftCalibratedP0,
    discreteHoneycombPerturbationTable,
    maximumFdEigenvectorResidual: maximumFdResidual,
    maximumNumerovWronskianMismatch: maximumNumerovMismatch,
  }
}

// =================================================================================================
// SECTION 2. EXPERIMENT 2: EXACT D_4 PLAQUETTE CONFLICT GRAPH AND FERNANDEZ-PROCACCI / GRUBER-KUNZ
//            IMPROVED CLUSTER EXPANSION VERSUS NAIVE KOTECKY-PREISS
// =================================================================================================

type IntegerVector4 = readonly [number, number, number, number]

function vectorKey(vector: IntegerVector4): string {
  return `${vector[0]},${vector[1]},${vector[2]},${vector[3]}`
}

function addVectors(first: IntegerVector4, second: IntegerVector4): IntegerVector4 {
  return [
    first[0] + second[0],
    first[1] + second[1],
    first[2] + second[2],
    first[3] + second[3],
  ]
}

function dotVectors(first: IntegerVector4, second: IntegerVector4): number {
  return (
    first[0] * second[0] +
    first[1] * second[1] +
    first[2] * second[2] +
    first[3] * second[3]
  )
}

function normSquaredDifference(first: IntegerVector4, second: IntegerVector4): number {
  const d0 = first[0] - second[0]
  const d1 = first[1] - second[1]
  const d2 = first[2] - second[2]
  const d3 = first[3] - second[3]
  return d0 * d0 + d1 * d1 + d2 * d2 + d3 * d3
}

function canonicalEdgeKey(first: IntegerVector4, second: IntegerVector4): string {
  const keyA = vectorKey(first)
  const keyB = vectorKey(second)
  return keyA < keyB ? `${keyA}|${keyB}` : `${keyB}|${keyA}`
}

interface TrianglePlaquette {
  readonly key: string
  readonly vertices: readonly [IntegerVector4, IntegerVector4, IntegerVector4]
  readonly vertexKeys: readonly [string, string, string]
  readonly edgeKeys: readonly [string, string, string]
}

function makeTrianglePlaquette(
  vertexA: IntegerVector4,
  vertexB: IntegerVector4,
  vertexC: IntegerVector4,
): TrianglePlaquette {
  const items = [
    { vector: vertexA, key: vectorKey(vertexA) },
    { vector: vertexB, key: vectorKey(vertexB) },
    { vector: vertexC, key: vectorKey(vertexC) },
  ].sort((left, right) => (left.key < right.key ? -1 : left.key > right.key ? 1 : 0))

  const sortedVertices: readonly [IntegerVector4, IntegerVector4, IntegerVector4] = [
    items[0]!.vector,
    items[1]!.vector,
    items[2]!.vector,
  ]
  const sortedVertexKeys: readonly [string, string, string] = [
    items[0]!.key,
    items[1]!.key,
    items[2]!.key,
  ]
  const edges = [
    canonicalEdgeKey(sortedVertices[0], sortedVertices[1]),
    canonicalEdgeKey(sortedVertices[0], sortedVertices[2]),
    canonicalEdgeKey(sortedVertices[1], sortedVertices[2]),
  ].sort()
  const edgeKeys: readonly [string, string, string] = [edges[0]!, edges[1]!, edges[2]!]
  return {
    key: `${sortedVertexKeys[0]};${sortedVertexKeys[1]};${sortedVertexKeys[2]}`,
    vertices: sortedVertices,
    vertexKeys: sortedVertexKeys,
    edgeKeys,
  }
}

export function enumerateD4MinimalVectors(): readonly IntegerVector4[] {
  const vectors: IntegerVector4[] = []
  for (let firstAxis = 0; firstAxis < 4; firstAxis += 1) {
    for (let secondAxis = firstAxis + 1; secondAxis < 4; secondAxis += 1) {
      for (const firstSign of [-1, 1]) {
        for (const secondSign of [-1, 1]) {
          const coords: [number, number, number, number] = [0, 0, 0, 0]
          coords[firstAxis] = firstSign
          coords[secondAxis] = secondSign
          vectors.push(coords)
        }
      }
    }
  }
  return vectors
}

function trianglesShareEdge(first: TrianglePlaquette, second: TrianglePlaquette): boolean {
  for (let i = 0; i < 3; i += 1) {
    const edgeA = first.edgeKeys[i]!
    for (let j = 0; j < 3; j += 1) {
      if (edgeA === second.edgeKeys[j]!) return true
    }
  }
  return false
}

function trianglesShareVertex(first: TrianglePlaquette, second: TrianglePlaquette): boolean {
  for (let i = 0; i < 3; i += 1) {
    const vertexA = first.vertexKeys[i]!
    for (let j = 0; j < 3; j += 1) {
      if (vertexA === second.vertexKeys[j]!) return true
    }
  }
  return false
}

// Compute exact independence polynomial coefficients [c_0, c_1, ..., c_alpha] of an arbitrary graph
// via exact recursive backtracking over the adjacency matrix (Method 1).
function computeExactIndependencePolynomialRecursive(
  adjacency: readonly (readonly boolean[])[],
): readonly number[] {
  const vertexCount = adjacency.length
  const counts: number[] = [1]

  const activeIndices: number[] = []
  const dfs = (startIndex: number): void => {
    for (let candidate = startIndex; candidate < vertexCount; candidate += 1) {
      let independent = true
      for (let chosenPosition = 0; chosenPosition < activeIndices.length; chosenPosition += 1) {
        if (adjacency[candidate]![activeIndices[chosenPosition]!]!) {
          independent = false
          break
        }
      }
      if (!independent) continue
      activeIndices.push(candidate)
      const size = activeIndices.length
      while (counts.length <= size) counts.push(0)
      counts[size] = counts[size]! + 1
      dfs(candidate + 1)
      activeIndices.pop()
    }
  }

  dfs(0)
  return counts
}

// Compute exact independence polynomial of a graph covered by k disjoint cliques (Method 2),
// picking at most 1 vertex from each clique!
function computeExactIndependencePolynomialByCliqueCover(
  adjacency: readonly (readonly boolean[])[],
  cliques: readonly (readonly number[])[],
): readonly number[] {
  const cliqueCount = cliques.length
  const counts = new Array<number>(cliqueCount + 1).fill(0)
  const chosen: number[] = []

  const exploreClique = (cliqueIndex: number): void => {
    if (cliqueIndex === cliqueCount) {
      counts[chosen.length] = counts[chosen.length]! + 1
      return
    }
    // Option 0: pick no vertex from this clique
    exploreClique(cliqueIndex + 1)
    // Option 1..|C|: pick one vertex compatible with all previously chosen vertices
    const members = cliques[cliqueIndex]!
    for (let memberIndex = 0; memberIndex < members.length; memberIndex += 1) {
      const candidate = members[memberIndex]!
      let compatible = true
      for (let priorIndex = 0; priorIndex < chosen.length; priorIndex += 1) {
        if (adjacency[candidate]![chosen[priorIndex]!]!) {
          compatible = false
          break
        }
      }
      if (!compatible) continue
      chosen.push(candidate)
      exploreClique(cliqueIndex + 1)
      chosen.pop()
    }
  }

  exploreClique(0)
  while (counts.length > 1 && counts[counts.length - 1] === 0) {
    counts.pop()
  }
  return counts
}

// Maximize f(mu) = mu / P(mu) for P(mu) = sum_{k=0}^d c_k mu^k with c_0 = 1, c_k >= 0, d >= 2.
// Dual-method cross-checked:
//   (1) Exact Newton root of g(mu) = sum_{k=2}^d (k - 1) c_k mu^k - c_0 = 0
//   (2) Deterministic golden-section maximization on [0, 1]
export interface PolymerCriterionRadius {
  readonly optimalMuNewton: number
  readonly radiusNewton: number
  readonly optimalMuGolden: number
  readonly radiusGolden: number
  readonly dualMethodRelativeDifference: number
}

function optimizePolynomialConvergenceRadius(
  coefficients: readonly number[],
): PolymerCriterionRadius {
  const degree = coefficients.length - 1
  if (degree < 2 || coefficients[0]! <= 0) {
    throw new Error(`Invalid independence polynomial coefficients: ${coefficients.join(',')}`)
  }

  const evaluatePolynomial = (mu: number): number => {
    let value = 0
    for (let power = degree; power >= 0; power -= 1) {
      value = value * mu + coefficients[power]!
    }
    return value
  }

  // Stationary equation: P(mu) - mu P'(mu) = 0 <=> sum_{k=2}^d (k - 1) c_k mu^k = c_0
  const evaluateStationary = (mu: number): number => {
    let sum = -coefficients[0]!
    let muPower = mu * mu
    for (let power = 2; power <= degree; power += 1) {
      sum += (power - 1) * coefficients[power]! * muPower
      muPower *= mu
    }
    return sum
  }

  const evaluateStationaryDerivative = (mu: number): number => {
    let sum = 0
    let muPower = mu
    for (let power = 2; power <= degree; power += 1) {
      sum += power * (power - 1) * coefficients[power]! * muPower
      muPower *= mu
    }
    return sum
  }

  // Bracket stationary root strictly: g(mu) is strictly increasing from -c_0 to +infinity
  let bracketLow = 0
  let bracketHigh = 1
  while (evaluateStationary(bracketHigh) < 0) {
    bracketHigh *= 2
  }
  let muNewton = 0.5 * (bracketLow + bracketHigh)
  for (let iteration = 0; iteration < 64; iteration += 1) {
    const value = evaluateStationary(muNewton)
    if (value < 0) {
      bracketLow = muNewton
    } else {
      bracketHigh = muNewton
    }
    if (Math.abs(value) < 1e-15 && bracketHigh - bracketLow < 1e-15 * Math.max(1, muNewton)) break
    const derivative = evaluateStationaryDerivative(muNewton)
    const candidate = muNewton - value / derivative
    if (candidate > bracketLow && candidate < bracketHigh) {
      muNewton = candidate
    } else {
      muNewton = 0.5 * (bracketLow + bracketHigh)
    }
  }
  const radiusNewton = muNewton / evaluatePolynomial(muNewton)

  // Method 2: Golden-section search on [0, bracketHigh * 2]
  let left = 0
  let right = Math.max(0.5, 4 * muNewton)
  const goldenConjugate = 0.5 * (Math.sqrt(5) - 1)
  let x1 = right - goldenConjugate * (right - left)
  let x2 = left + goldenConjugate * (right - left)
  let f1 = x1 / evaluatePolynomial(x1)
  let f2 = x2 / evaluatePolynomial(x2)
  for (let iteration = 0; iteration < 110; iteration += 1) {
    if (f1 < f2) {
      left = x1
      x1 = x2
      f1 = f2
      x2 = left + goldenConjugate * (right - left)
      f2 = x2 / evaluatePolynomial(x2)
    } else {
      right = x2
      x2 = x1
      f2 = f1
      x1 = right - goldenConjugate * (right - left)
      f1 = x1 / evaluatePolynomial(x1)
    }
    if (right - left < 1e-15 * Math.max(1, muNewton)) break
  }
  const muGolden = 0.5 * (left + right)
  const radiusGolden = muGolden / evaluatePolynomial(muGolden)
  const dualMethodRelativeDifference = Math.abs(radiusNewton - radiusGolden) / radiusNewton

  return {
    optimalMuNewton: muNewton,
    radiusNewton,
    optimalMuGolden: muGolden,
    radiusGolden,
    dualMethodRelativeDifference,
  }
}

// Exhaustively verify on D_4 integer coordinates that Haar-invariant closed plaquette clusters
// (where every edge is covered >= 2 times) containing p_0 satisfy:
//   N_1^Haar = 0, N_2^Haar = 0, N_3^Haar = 0, N_4^Haar(p_0) = 3, N_5^Haar(p_0) = 0.
function verifySmallHaarClosedClustersOnD4(
  referenceTriangle: TrianglePlaquette,
  minimalVectors: readonly IntegerVector4[],
): {
  readonly closedCountSize1: number
  readonly closedCountSize2: number
  readonly closedCountSize3: number
  readonly closedCountSize4Tetrahedra: number
  readonly closedCountSize5: number
  readonly tetrahedraPerEdge: number
} {
  // Collect all D_4 minimal triangles within graph distance <= 2 edges of referenceTriangle
  const trianglesByKey = new Map<string, TrianglePlaquette>()
  const addTrianglesAtVertex = (vertex: IntegerVector4): void => {
    for (let i = 0; i < minimalVectors.length; i += 1) {
      const firstVector = minimalVectors[i]!
      for (let j = i + 1; j < minimalVectors.length; j += 1) {
        const secondVector = minimalVectors[j]!
        if (dotVectors(firstVector, secondVector) !== 1) continue
        const triangle = makeTrianglePlaquette(
          vertex,
          addVectors(vertex, firstVector),
          addVectors(vertex, secondVector),
        )
        if (!trianglesByKey.has(triangle.key)) {
          trianglesByKey.set(triangle.key, triangle)
        }
      }
    }
  }

  for (const vertex of referenceTriangle.vertices) {
    addTrianglesAtVertex(vertex)
    for (const step of minimalVectors) {
      addTrianglesAtVertex(addVectors(vertex, step))
    }
  }

  const edgeToTriangles = new Map<string, TrianglePlaquette[]>()
  for (const triangle of trianglesByKey.values()) {
    for (const edgeKey of triangle.edgeKeys) {
      let bucket = edgeToTriangles.get(edgeKey)
      if (!bucket) {
        bucket = []
        edgeToTriangles.set(edgeKey, bucket)
      }
      bucket.push(triangle)
    }
  }

  // Exact DFS finding all connected closed sets (every edge multiplicity >= 2) of size <= 5 containing p_0
  const closedSetsBySize = [
    new Set<string>(),
    new Set<string>(),
    new Set<string>(),
    new Set<string>(),
    new Set<string>(),
    new Set<string>(),
  ]

  const activeKeys = new Set<string>([referenceTriangle.key])
  const edgeCounts = new Map<string, number>()
  for (const edgeKey of referenceTriangle.edgeKeys) {
    edgeCounts.set(edgeKey, 1)
  }

  const searchClosed = (currentSize: number): void => {
    const openEdges: string[] = []
    for (const [edgeKey, count] of edgeCounts.entries()) {
      if (count === 1) openEdges.push(edgeKey)
    }
    if (openEdges.length === 0) {
      const signature = Array.from(activeKeys).sort().join('||')
      closedSetsBySize[currentSize]!.add(signature)
    }
    const remainingSlots = 5 - currentSize
    if (remainingSlots === 0) return
    // Each remaining triangle can close at most 3 open edges
    if (openEdges.length > 3 * remainingSlots) return

    // Branch on closing the lexicographically smallest open edge (or any adjacent edge if already closed)
    let pivotEdge: string
    if (openEdges.length > 0) {
      openEdges.sort()
      pivotEdge = openEdges[0]!
    } else {
      // Already closed (size 4 tetrahedron): adding 1 more triangle leaves >= 2 open edges so can't close at size 5!
      return
    }

    const candidates = edgeToTriangles.get(pivotEdge) ?? []
    for (const candidate of candidates) {
      if (activeKeys.has(candidate.key)) continue
      activeKeys.add(candidate.key)
      for (const edgeKey of candidate.edgeKeys) {
        edgeCounts.set(edgeKey, (edgeCounts.get(edgeKey) ?? 0) + 1)
      }
      searchClosed(currentSize + 1)
      for (const edgeKey of candidate.edgeKeys) {
        const nextCount = edgeCounts.get(edgeKey)! - 1
        if (nextCount === 0) edgeCounts.delete(edgeKey)
        else edgeCounts.set(edgeKey, nextCount)
      }
      activeKeys.delete(candidate.key)
    }
  }

  searchClosed(1)

  // Also count exact distinct regular tetrahedra containing the fixed edge {0, (1, 1, 0, 0)}
  const origin: IntegerVector4 = [0, 0, 0, 0]
  const uVec: IntegerVector4 = [1, 1, 0, 0]
  const commonNeighbors: IntegerVector4[] = []
  for (const vec of minimalVectors) {
    if (dotVectors(vec, uVec) === 1) {
      commonNeighbors.push(vec)
    }
  }
  let tetrahedraOnFixedEdge = 0
  for (let i = 0; i < commonNeighbors.length; i += 1) {
    for (let j = i + 1; j < commonNeighbors.length; j += 1) {
      if (normSquaredDifference(commonNeighbors[i]!, commonNeighbors[j]!) === 2) {
        tetrahedraOnFixedEdge += 1
      }
    }
  }
  // Sanity check origin usage
  void origin

  return {
    closedCountSize1: closedSetsBySize[1]!.size,
    closedCountSize2: closedSetsBySize[2]!.size,
    closedCountSize3: closedSetsBySize[3]!.size,
    closedCountSize4Tetrahedra: closedSetsBySize[4]!.size,
    closedCountSize5: closedSetsBySize[5]!.size,
    tetrahedraPerEdge: tetrahedraOnFixedEdge,
  }
}

// Exact Lagrange-inversion rooted tree generating function on D_4 edge-conflict graph:
//   T(z) = z (1 + T(z))^14,  R(z) = z (1 + T(z))^21 = sum_{m >= 1} r_m z^m
//   r_m = (3 / (2 m + 1)) * C(14 m + 7, m - 1)
// Exact convergence radius: z_c = 13^13 / 14^14 = 1 / 36.890218...
const D4_TREE_BRANCHING_BASE = 14
const D4_TREE_CRITICAL_Z = Math.pow(13, 13) / Math.pow(14, 14)

function evaluateExactD4TreeTailFromSize6(activityZ: number): number {
  if (activityZ < 0) {
    throw new Error(`Negative activityZ in tree tail: ${activityZ}`)
  }
  if (activityZ === 0) return 0
  if (activityZ >= D4_TREE_CRITICAL_Z * (1 - 1e-12)) {
    return Infinity
  }
  // Solve t = z (1 + t)^14 on t in [0, 1 / 13] cleanly via safeguarded Newton/bisection
  let low = 0
  let high = 1 / 13
  for (let iteration = 0; iteration < 80; iteration += 1) {
    const mid = 0.5 * (low + high)
    const rhs = activityZ * Math.pow(1 + mid, D4_TREE_BRANCHING_BASE)
    if (rhs > mid) {
      low = mid
    } else {
      high = mid
    }
    if (high - low <= 1e-15 * Math.max(1e-15, high)) break
  }
  const t = 0.5 * (low + high)
  const fullSeries = activityZ * Math.pow(1 + t, 21)

  // Subtract exact m = 1..5 coefficients r_m = (3 / (2 m + 1)) C(14 m + 7, m - 1):
  //   r_1 = 1, r_2 = 21, r_3 = 504, r_4 = 12978, r_5 = 348864
  // Compute directly via exact integer binomials to avoid any hand-transcription error!
  const exactBinomial = (n: number, k: number): number => {
    let result = 1
    for (let step = 1; step <= k; step += 1) {
      result = (result * (n - k + step)) / step
    }
    return result
  }
  let lowOrderSum = 0
  let zPower = activityZ
  for (let size = 1; size <= 5; size += 1) {
    const coeff = (3 / (2 * size + 1)) * exactBinomial(14 * size + 7, size - 1)
    lowOrderSum += coeff * zPower
    zPower *= activityZ
  }

  // For tiny z (< 1e-3), catastrophic cancellation in fullSeries - lowOrderSum is avoided by summing
  // exact Lagrange series terms directly from m = 6 to m = 24!
  if (activityZ < 1e-3) {
    let directSum = 0
    let power = Math.pow(activityZ, 6)
    for (let size = 6; size <= 24; size += 1) {
      const coeff = (3 / (2 * size + 1)) * exactBinomial(14 * size + 7, size - 1)
      const term = coeff * power
      directSum += term
      if (term < 1e-16 * directSum) break
      power *= activityZ
    }
    return directSum
  }

  const tail = fullSeries - lowOrderSum
  if (tail < 0) {
    throw new Error(`Unexpected negative tree tail at z=${activityZ}: ${tail}`)
  }
  return tail
}

export interface PlaquetteActivityMoments {
  readonly normalizationC0: number
  readonly fundamentalRatioU: number
  readonly adjointRatioU: number
  readonly minimumCharacterRatio: number
  readonly holderL8Activity: number
  readonly supNormActivity: number
  readonly tetrahedronWeightW4: number
  readonly centerPeakRatioWCenterOverWIdentity: number
  readonly actionVariance: number
}

export function evaluateActionMomentsOnContext(
  context: CompactGroupHarmonicContext,
  logBoltzmannAtPoint: (pointIndex: number) => number,
  adjointIrrepIndex: number,
  centerPointActionOffset?: { readonly identityLogW: number; readonly centerLogW: number },
): PlaquetteActivityMoments {
  const pointCount = context.quadraturePointCount
  const weights = context.quadratureWeights

  // Shift log-Boltzmann by its maximum (including exact U = I and center U = z boundary points
  // when supplied) to prevent overflow/underflow without any artificial clamp!
  let maximumLogW = -Infinity
  const rawLogW = new Float64Array(pointCount)
  for (let index = 0; index < pointCount; index += 1) {
    const value = logBoltzmannAtPoint(index)
    rawLogW[index] = value
    if (value > maximumLogW) maximumLogW = value
  }
  if (centerPointActionOffset) {
    if (centerPointActionOffset.identityLogW > maximumLogW) {
      maximumLogW = centerPointActionOffset.identityLogW
    }
    if (centerPointActionOffset.centerLogW > maximumLogW) {
      maximumLogW = centerPointActionOffset.centerLogW
    }
  }

  const shiftedBoltzmann = new Float64Array(pointCount)
  let shiftedC0 = 0
  let actionMean = 0
  let actionSecondMoment = 0
  for (let index = 0; index < pointCount; index += 1) {
    const bVal = Math.exp(rawLogW[index]! - maximumLogW)
    shiftedBoltzmann[index] = bVal
    const weighted = weights[index]! * bVal
    shiftedC0 += weighted
    const actionVal = context.wilsonActionPerUnitBeta[index]!
    actionMean += weighted * actionVal
    actionSecondMoment += weighted * actionVal * actionVal
  }
  const normalizationC0 = shiftedC0 * Math.exp(maximumLogW)
  actionMean /= shiftedC0
  actionSecondMoment /= shiftedC0
  const actionVariance = Math.max(0, actionSecondMoment - actionMean * actionMean)

  let fundamentalRatioU = 0
  let adjointRatioU = 0
  let minimumCharacterRatio = Infinity
  let tetrahedronWeightW4 = 0

  for (let irrepIndex = 0; irrepIndex < context.irrepCount; irrepIndex += 1) {
    const rowOffset = irrepIndex * pointCount
    let projection = 0
    for (let index = 0; index < pointCount; index += 1) {
      projection +=
        weights[index]! *
        shiftedBoltzmann[index]! *
        context.characterRealTable[rowOffset + index]!
    }
    const dimension = context.dimensions[irrepIndex]!
    const ratioU = projection / (dimension * shiftedC0)
    if (irrepIndex === context.fundamentalIndex) fundamentalRatioU = ratioU
    if (irrepIndex === adjointIrrepIndex) adjointRatioU = ratioU
    if (ratioU < minimumCharacterRatio) minimumCharacterRatio = ratioU
    if (irrepIndex > 0) {
      const multiplicity = context.irrepMultiplicities[irrepIndex]!
      tetrahedronWeightW4 += multiplicity * dimension * dimension * Math.pow(ratioU, 4)
    }
  }

  let eighthMoment = 0
  let supNormActivity = 0
  for (let index = 0; index < pointCount; index += 1) {
    const normalizedW = shiftedBoltzmann[index]! / shiftedC0
    const deviation = Math.abs(normalizedW - 1)
    if (deviation > supNormActivity) supNormActivity = deviation
    const square = deviation * deviation
    const fourth = square * square
    eighthMoment += weights[index]! * fourth * fourth
  }
  const holderL8Activity = Math.pow(eighthMoment, 0.125)

  // Explicitly evaluate exact Cartan-torus boundary points U = I (phi = 0) and center U = z so
  // interior Gauss-Legendre quadrature nodes never underestimate the true L^infinity supremum!
  let centerPeakRatioWCenterOverWIdentity = 0
  if (centerPointActionOffset) {
    const normalizedIdentityW =
      Math.exp(centerPointActionOffset.identityLogW - maximumLogW) / shiftedC0
    const normalizedCenterW =
      Math.exp(centerPointActionOffset.centerLogW - maximumLogW) / shiftedC0
    supNormActivity = Math.max(
      supNormActivity,
      Math.abs(normalizedIdentityW - 1),
      Math.abs(normalizedCenterW - 1),
    )
    centerPeakRatioWCenterOverWIdentity = Math.exp(
      centerPointActionOffset.centerLogW - centerPointActionOffset.identityLogW,
    )
  }

  return {
    normalizationC0,
    fundamentalRatioU,
    adjointRatioU,
    minimumCharacterRatio,
    holderL8Activity,
    supNormActivity,
    tetrahedronWeightW4,
    centerPeakRatioWCenterOverWIdentity,
    actionVariance,
  }
}

export function evaluateMultiPlaquetteClusterConditions(
  holderL8Activity: number,
  tetrahedronWeightW4: number,
): {
  readonly plaquettePinningKpPass: boolean
  readonly edgePinningKpPass: boolean
  readonly edgeCliqueFpPass: boolean
  readonly bestKpEdgeRatio: number
  readonly bestFpEdgeRatio: number
} {
  // Check exact multi-plaquette connected-surface convergence on D_4 (|gamma| >= 4, N_4^edge = 12,
  // N_5 = 0, tail |gamma| >= 6 bounded by 8 * exact Lagrange tree tail per edge, since each edge
  // touches 8 triangles!):
  //   - Plaquette-pinning KP:  22 * (3 e^{4a} w_4 + Tail_6(e^a L^8)) <= a
  //   - Edge-pinning KP:       Xi_e(a) = 12 e^{4a} w_4 + 8 Tail_6(e^a L^8) <= (2 / 3) a
  //   - Edge-clique FP:        Xi_e(b) = 12 e^{4b} w_4 + 8 Tail_6(e^b L^8) <= exp(2 b / 3) - 1
  // Notice: edge-pinning KP uses |E(gamma_0)| <= (3/2) |gamma_0| because every edge in a Haar-closed
  // polymer is covered >= 2 times, and edge-clique FP uses the exact Fernandez-Procacci factorization
  // I_{N[gamma_0]}(mu) <= prod_{e in E(gamma_0)} (1 + Xi_e) since polymers sharing edge e form a clique!
  let plaquettePinningKpPass = false
  let edgePinningKpPass = false
  let edgeCliqueFpPass = false
  let bestKpEdgeRatio = Infinity
  let bestFpEdgeRatio = Infinity

  for (let step = 1; step <= 400; step += 1) {
    const param = step * 0.0025 // [0.0025, 1.000]
    const expParam = Math.exp(param)
    const zTail = expParam * holderL8Activity
    if (zTail >= D4_TREE_CRITICAL_Z * 0.999) continue
    const tailPerPlaquette = evaluateExactD4TreeTailFromSize6(zTail)
    const exp4 = Math.exp(4 * param)

    const plaquetteSum = 3 * exp4 * tetrahedronWeightW4 + tailPerPlaquette
    if (22 * plaquetteSum <= param) {
      plaquettePinningKpPass = true
    }

    const xiEdge = 12 * exp4 * tetrahedronWeightW4 + 8 * tailPerPlaquette
    const kpEdgeRatio = xiEdge / ((2 / 3) * param)
    if (kpEdgeRatio < bestKpEdgeRatio) bestKpEdgeRatio = kpEdgeRatio
    if (kpEdgeRatio <= 1) edgePinningKpPass = true

    const fpEdgeBudget = Math.expm1((2 / 3) * param)
    const fpEdgeRatio = xiEdge / fpEdgeBudget
    if (fpEdgeRatio < bestFpEdgeRatio) bestFpEdgeRatio = fpEdgeRatio
    if (fpEdgeRatio <= 1) edgeCliqueFpPass = true
  }

  return {
    plaquettePinningKpPass,
    edgePinningKpPass,
    edgeCliqueFpPass,
    bestKpEdgeRatio,
    bestFpEdgeRatio,
  }
}

export interface ConflictGraphCriteriaAudit {
  readonly graphLabel: string
  readonly openDegreeDelta: number
  readonly closedNeighborhoodSize: number
  readonly cliqueCoverCount: number
  readonly exactPolynomialMethod1Recursive: readonly number[]
  readonly exactPolynomialMethod2CliqueCover: readonly number[]
  readonly cliqueCoverUpperBoundPolynomial: readonly number[]
  readonly dualMethodPolynomialExactMatch: boolean
  readonly radiusNaiveKoteckyPreiss: number
  readonly radiusGruberKunzProduct: number
  readonly radiusCliqueCoverFp: number
  readonly radiusExactFernandezProcacci: number
  readonly fpExactOptimum: PolymerCriterionRadius
  readonly ratioGruberKunzOverKp: number
  readonly ratioCliqueCoverOverKp: number
  readonly ratioExactFpOverKp: number
}

export interface GroupStrongCouplingThresholdRow {
  readonly groupName: 'su2' | 'su3'
  readonly groupLabel: string
  readonly betaSinglePlaquetteL8Kp: number
  readonly betaSinglePlaquetteL8Gk: number
  readonly betaSinglePlaquetteL8CliqueFp: number
  readonly betaSinglePlaquetteL8ExactFp: number
  readonly singlePlaquetteL8FpOverKpGain: number
  readonly betaSinglePlaquetteSupKp: number
  readonly betaSinglePlaquetteSupExactFp: number
  readonly betaMultiPlaquettePlaquetteKp: number
  readonly betaMultiPlaquetteEdgeKp: number
  readonly betaMultiPlaquetteEdgeCliqueFp: number
  readonly multiPlaquetteFpOverPlaquetteKpGain: number
  readonly multiPlaquetteFpOverEdgeKpGain: number
}

export interface Experiment2ConflictGraphResult {
  readonly d4MinimalVectorCount: number
  readonly d4TrianglesPerEdge: number
  readonly d4TrianglesPerVertex: number
  readonly d4TrianglesPerSite: number
  readonly d4InterCliqueTetrahedralBridges: number
  readonly d4HaarSmallClusterAudit: {
    readonly closedCountSize1: number
    readonly closedCountSize2: number
    readonly closedCountSize3: number
    readonly closedCountSize4Tetrahedra: number
    readonly closedCountSize5: number
    readonly tetrahedraPerEdge: number
  }
  readonly edgeConflictGraphD4: ConflictGraphCriteriaAudit
  readonly vertexConflictGraphD4: ConflictGraphCriteriaAudit
  readonly edgelessNegativeControl: {
    readonly closedSize: number
    readonly radiusEdgelessFp: number
    readonly radiusGruberKunzExact: number
    readonly relativeErrorVsGruberKunz: number
  }
  readonly z4SquareEdgeConflictControl: ConflictGraphCriteriaAudit
  readonly wilsonGroupThresholds: readonly GroupStrongCouplingThresholdRow[]
}

function buildConflictGraphAudit(input: {
  readonly graphLabel: string
  readonly openAdjacency: readonly (readonly boolean[])[]
  readonly openCliques: readonly (readonly number[])[]
  readonly cliqueUpperBoundOpenPoly: readonly number[]
  readonly runFullRecursiveCheck: boolean
}): ConflictGraphCriteriaAudit {
  const openDegreeDelta = input.openAdjacency.length
  const closedNeighborhoodSize = openDegreeDelta + 1

  const openPolyClique = computeExactIndependencePolynomialByCliqueCover(
    input.openAdjacency,
    input.openCliques,
  )
  const openPolyRecursive = input.runFullRecursiveCheck
    ? computeExactIndependencePolynomialRecursive(input.openAdjacency)
    : openPolyClique

  // Closed neighborhood polynomial: I_{N[p_0]}(mu) = mu + I_{N(p_0)}(mu)
  const toClosedPoly = (openPoly: readonly number[]): readonly number[] => {
    const result = [...openPoly]
    result[1] = (result[1] ?? 0) + 1
    return result
  }

  const exactPoly1 = toClosedPoly(openPolyRecursive)
  const exactPoly2 = toClosedPoly(openPolyClique)
  const upperPoly = toClosedPoly(input.cliqueUpperBoundOpenPoly)

  const exactMatch =
    exactPoly1.length === exactPoly2.length &&
    exactPoly1.every((value, index) => value === exactPoly2[index])

  const radiusKp = 1 / (Math.E * closedNeighborhoodSize)
  // Log-space exact evaluation of Delta^Delta / (Delta + 1)^(Delta + 1) = (1 / (Delta + 1)) * (1 - 1 / (Delta + 1))^Delta
  // avoids IEEE-754 overflow for large Delta (such as Delta_vertex = 264 where 264^264 > 10^308).
  const radiusGk =
    Math.exp(openDegreeDelta * Math.log1p(-1 / closedNeighborhoodSize)) / closedNeighborhoodSize
  const cliqueOpt = optimizePolynomialConvergenceRadius(upperPoly)
  const fpOpt = optimizePolynomialConvergenceRadius(exactPoly2)

  return {
    graphLabel: input.graphLabel,
    openDegreeDelta,
    closedNeighborhoodSize,
    cliqueCoverCount: input.openCliques.length,
    exactPolynomialMethod1Recursive: exactPoly1,
    exactPolynomialMethod2CliqueCover: exactPoly2,
    cliqueCoverUpperBoundPolynomial: upperPoly,
    dualMethodPolynomialExactMatch: exactMatch,
    radiusNaiveKoteckyPreiss: radiusKp,
    radiusGruberKunzProduct: radiusGk,
    radiusCliqueCoverFp: cliqueOpt.radiusNewton,
    radiusExactFernandezProcacci: fpOpt.radiusNewton,
    fpExactOptimum: fpOpt,
    ratioGruberKunzOverKp: radiusGk / radiusKp,
    ratioCliqueCoverOverKp: cliqueOpt.radiusNewton / radiusKp,
    ratioExactFpOverKp: fpOpt.radiusNewton / radiusKp,
  }
}

export function runExperiment2D4ConflictGraphAndFp(
  su2Context: CompactGroupHarmonicContext,
  su3Context: CompactGroupHarmonicContext,
): Experiment2ConflictGraphResult {
  const minimalVectors = enumerateD4MinimalVectors()
  const origin: IntegerVector4 = [0, 0, 0, 0]
  const uVec: IntegerVector4 = [1, 1, 0, 0]
  const vVec: IntegerVector4 = [1, 0, 1, 0]
  const referenceTriangle = makeTrianglePlaquette(origin, uVec, vVec)

  // Enumerate all triangles incident to the origin (exact count = 96)
  const trianglesAtOriginMap = new Map<string, TrianglePlaquette>()
  for (let i = 0; i < minimalVectors.length; i += 1) {
    for (let j = i + 1; j < minimalVectors.length; j += 1) {
      if (dotVectors(minimalVectors[i]!, minimalVectors[j]!) === 1) {
        const triangle = makeTrianglePlaquette(origin, minimalVectors[i]!, minimalVectors[j]!)
        trianglesAtOriginMap.set(triangle.key, triangle)
      }
    }
  }
  const d4TrianglesPerVertex = trianglesAtOriginMap.size
  const d4TrianglesPerSite = d4TrianglesPerVertex / 3

  // Enumerate all triangles incident to any of the 3 vertices of referenceTriangle
  const vertexNeighborMap = new Map<string, TrianglePlaquette>()
  const addIncidentTriangles = (baseVertex: IntegerVector4): void => {
    for (let i = 0; i < minimalVectors.length; i += 1) {
      for (let j = i + 1; j < minimalVectors.length; j += 1) {
        if (dotVectors(minimalVectors[i]!, minimalVectors[j]!) !== 1) continue
        const triangle = makeTrianglePlaquette(
          baseVertex,
          addVectors(baseVertex, minimalVectors[i]!),
          addVectors(baseVertex, minimalVectors[j]!),
        )
        if (triangle.key !== referenceTriangle.key) {
          vertexNeighborMap.set(triangle.key, triangle)
        }
      }
    }
  }
  for (const vertex of referenceTriangle.vertices) {
    addIncidentTriangles(vertex)
  }

  // Exact triangles per fixed edge {0, u}
  const edge0uKey = canonicalEdgeKey(origin, uVec)
  let trianglesOnFixedEdge = 1 // referenceTriangle itself
  for (const candidate of vertexNeighborMap.values()) {
    if (candidate.edgeKeys.includes(edge0uKey)) trianglesOnFixedEdge += 1
  }

  // Build exact edge-conflict open neighborhood N_edge(p_0) partitioned into 3 edge-cliques C_1, C_2, C_3
  const edgeNeighborCliques: TrianglePlaquette[][] = [[], [], []]
  for (const candidate of vertexNeighborMap.values()) {
    for (let edgeIdx = 0; edgeIdx < 3; edgeIdx += 1) {
      if (candidate.edgeKeys.includes(referenceTriangle.edgeKeys[edgeIdx]!)) {
        edgeNeighborCliques[edgeIdx]!.push(candidate)
      }
    }
  }
  const edgeNeighbors: TrianglePlaquette[] = [
    ...edgeNeighborCliques[0]!,
    ...edgeNeighborCliques[1]!,
    ...edgeNeighborCliques[2]!,
  ]
  const edgeCount = edgeNeighbors.length
  const edgeAdjacency: boolean[][] = Array.from({ length: edgeCount }, () =>
    new Array<boolean>(edgeCount).fill(false),
  )
  let interCliqueEdges = 0
  const cliqueIdOfEdgeNode = new Int32Array(edgeCount)
  let cursor = 0
  const edgeCliqueIndices: number[][] = []
  for (let c = 0; c < 3; c += 1) {
    const indices: number[] = []
    for (let k = 0; k < edgeNeighborCliques[c]!.length; k += 1) {
      cliqueIdOfEdgeNode[cursor] = c
      indices.push(cursor)
      cursor += 1
    }
    edgeCliqueIndices.push(indices)
  }
  for (let i = 0; i < edgeCount; i += 1) {
    for (let j = i + 1; j < edgeCount; j += 1) {
      if (trianglesShareEdge(edgeNeighbors[i]!, edgeNeighbors[j]!)) {
        edgeAdjacency[i]![j] = true
        edgeAdjacency[j]![i] = true
        if (cliqueIdOfEdgeNode[i]! !== cliqueIdOfEdgeNode[j]!) {
          interCliqueEdges += 1
        }
      }
    }
  }
  // 3 disjoint K_3 bridges => 9 inter-clique edges (3 bridges * 3 edges per K_3)
  const d4InterCliqueTetrahedralBridges = interCliqueEdges / 3

  // Clique-cover upper bound open polynomial: (1 + 7 mu)^3 = 1 + 21 mu + 147 mu^2 + 343 mu^3
  const edgeConflictGraphD4 = buildConflictGraphAudit({
    graphLabel: 'D_4 minimal triangular plaquette edge-conflict graph G_edge(D_4)',
    openAdjacency: edgeAdjacency,
    openCliques: edgeCliqueIndices,
    cliqueUpperBoundOpenPoly: [1, 21, 147, 343],
    runFullRecursiveCheck: true,
  })

  // Build exact vertex-conflict open neighborhood N_vertex(p_0) (264 vertices) partitioned into 3 vertex-cliques
  // Assign each vertex-neighbor to the first vertex of referenceTriangle it contains (exact disjoint partition
  // into 3 cliques since all triangles hitting a given vertex of p_0 mutually share that vertex!).
  const vertexNeighbors = Array.from(vertexNeighborMap.values()).sort((a, b) =>
    a.key < b.key ? -1 : 1,
  )
  const vertexCliqueIndices: number[][] = [[], [], []]
  for (let index = 0; index < vertexNeighbors.length; index += 1) {
    const triangle = vertexNeighbors[index]!
    for (let vIdx = 0; vIdx < 3; vIdx += 1) {
      if (triangle.vertexKeys.includes(referenceTriangle.vertexKeys[vIdx]!)) {
        vertexCliqueIndices[vIdx]!.push(index)
        break
      }
    }
  }
  const vertexCount = vertexNeighbors.length
  const vertexAdjacency: boolean[][] = Array.from({ length: vertexCount }, () =>
    new Array<boolean>(vertexCount).fill(false),
  )
  for (let i = 0; i < vertexCount; i += 1) {
    for (let j = i + 1; j < vertexCount; j += 1) {
      if (trianglesShareVertex(vertexNeighbors[i]!, vertexNeighbors[j]!)) {
        vertexAdjacency[i]![j] = true
        vertexAdjacency[j]![i] = true
      }
    }
  }
  const s0 = vertexCliqueIndices[0]!.length
  const s1 = vertexCliqueIndices[1]!.length
  const s2 = vertexCliqueIndices[2]!.length
  const vertexUpperOpenPoly = [1, s0 + s1 + s2, s0 * s1 + s1 * s2 + s2 * s0, s0 * s1 * s2]
  // Note: for G_vertex (264 nodes, alpha = 3), full DFS checks <= 264 + C(264,2) + C(264,3) pruned by cliques
  // (~200k checks, < 5 ms), giving an exact independent Method 1 vs Method 2 cross-check!
  const vertexConflictGraphD4 = buildConflictGraphAudit({
    graphLabel: 'D_4 minimal triangular plaquette vertex-conflict graph G_vertex(D_4)',
    openAdjacency: vertexAdjacency,
    openCliques: vertexCliqueIndices,
    cliqueUpperBoundOpenPoly: vertexUpperOpenPoly,
    runFullRecursiveCheck: true,
  })

  // Negative Control 1: Edgeless open neighborhood on 21 vertices (ignoring all inter-neighbor conflicts)
  // I_{edgeless}(mu) = mu + (1 + mu)^21? Wait: closed edgeless neighborhood of p_0 where p_0 conflicts with
  // all 21 neighbors gives mu + (1 + mu)^21; whereas full product (1 + mu)^22 is Gruber-Kunz!
  // Let's verify exact (1 + mu)^22 polynomial optimization reproduces exact 21^21 / 22^22 to < 1e-14!
  const binomialPoly22: number[] = []
  let binom = 1
  for (let k = 0; k <= 22; k += 1) {
    binomialPoly22.push(binom)
    binom = (binom * (22 - k)) / (k + 1)
  }
  const edgelessOpt = optimizePolynomialConvergenceRadius(binomialPoly22)
  const edgelessNegativeControl = {
    closedSize: 22,
    radiusEdgelessFp: edgelessOpt.radiusNewton,
    radiusGruberKunzExact: edgeConflictGraphD4.radiusGruberKunzProduct,
    relativeErrorVsGruberKunz:
      Math.abs(edgelessOpt.radiusNewton - edgeConflictGraphD4.radiusGruberKunzProduct) /
      edgeConflictGraphD4.radiusGruberKunzProduct,
  }

  // Paired Lattice Control: Z^4 hypercubic square plaquette edge-conflict graph G_edge(Z^4)
  // A unit square in Z^4 has 4 edges; each edge lies in 6 squares (the square plus 5 others).
  // Two distinct squares in Z^4 sharing two opposite/adjacent edges? Adjacent edges of a square
  // determine the 3rd vertex, and in Z^4 there is a unique unit square with those 2 edges!
  // Between two adjacent edge-cliques C_a (on edge e_1) and C_b (on adjacent edge e_2), can a square
  // p_a in C_a and p_b in C_b share an edge? They meet at vertex v = e_1 cap e_2 and share an edge
  // iff they extend in the SAME orthogonal direction +-e_k (k != 1, 2): 4 directions (2 axes * 2 signs)
  // — Wait: let's build the EXACT Z^4 unit-square edge-conflict graph from integer coordinates!
  interface SquarePlaquette {
    readonly key: string
    readonly edgeKeys: readonly [string, string, string, string]
  }
  const makeSquare = (base: IntegerVector4, axisA: number, axisB: number): SquarePlaquette => {
    const stepA: [number, number, number, number] = [0, 0, 0, 0]
    const stepB: [number, number, number, number] = [0, 0, 0, 0]
    stepA[axisA] = 1
    stepB[axisB] = 1
    const v0 = base
    const v1 = addVectors(base, stepA)
    const v2 = addVectors(base, stepB)
    const v3 = addVectors(v1, stepB)
    const edges = [
      canonicalEdgeKey(v0, v1),
      canonicalEdgeKey(v1, v3),
      canonicalEdgeKey(v3, v2),
      canonicalEdgeKey(v2, v0),
    ].sort()
    return {
      key: edges.join(';'),
      edgeKeys: [edges[0]!, edges[1]!, edges[2]!, edges[3]!],
    }
  }
  const refSquare = makeSquare([0, 0, 0, 0], 0, 1)
  const z4SquareMap = new Map<string, SquarePlaquette>()
  for (let x0 = -1; x0 <= 1; x0 += 1) {
    for (let x1 = -1; x1 <= 1; x1 += 1) {
      for (let x2 = -1; x2 <= 1; x2 += 1) {
        for (let x3 = -1; x3 <= 1; x3 += 1) {
          for (let a = 0; a < 4; a += 1) {
            for (let b = a + 1; b < 4; b += 1) {
              const sq = makeSquare([x0, x1, x2, x3], a, b)
              if (sq.key === refSquare.key) continue
              let sharesEdge = false
              for (const edge of sq.edgeKeys) {
                if (refSquare.edgeKeys.includes(edge)) {
                  sharesEdge = true
                  break
                }
              }
              if (sharesEdge) z4SquareMap.set(sq.key, sq)
            }
          }
        }
      }
    }
  }
  const z4CliquesSquares: SquarePlaquette[][] = [[], [], [], []]
  for (const sq of z4SquareMap.values()) {
    for (let eIdx = 0; eIdx < 4; eIdx += 1) {
      if (sq.edgeKeys.includes(refSquare.edgeKeys[eIdx]!)) {
        z4CliquesSquares[eIdx]!.push(sq)
        break
      }
    }
  }
  const z4Neighbors: SquarePlaquette[] = [
    ...z4CliquesSquares[0]!,
    ...z4CliquesSquares[1]!,
    ...z4CliquesSquares[2]!,
    ...z4CliquesSquares[3]!,
  ]
  const z4CliqueIndices: number[][] = []
  let z4Cursor = 0
  for (let c = 0; c < 4; c += 1) {
    const indices: number[] = []
    for (let k = 0; k < z4CliquesSquares[c]!.length; k += 1) {
      indices.push(z4Cursor)
      z4Cursor += 1
    }
    z4CliqueIndices.push(indices)
  }
  const z4Adjacency: boolean[][] = Array.from({ length: z4Neighbors.length }, () =>
    new Array<boolean>(z4Neighbors.length).fill(false),
  )
  for (let i = 0; i < z4Neighbors.length; i += 1) {
    for (let j = i + 1; j < z4Neighbors.length; j += 1) {
      let conflict = false
      for (const edge of z4Neighbors[i]!.edgeKeys) {
        if (z4Neighbors[j]!.edgeKeys.includes(edge)) {
          conflict = true
          break
        }
      }
      if (conflict) {
        z4Adjacency[i]![j] = true
        z4Adjacency[j]![i] = true
      }
    }
  }
  // Clique-cover upper bound open poly: (1 + 5 mu)^4 = 1 + 20 mu + 150 mu^2 + 500 mu^3 + 625 mu^4
  const z4SquareEdgeConflictControl = buildConflictGraphAudit({
    graphLabel: 'Z^4 hypercubic square plaquette edge-conflict control G_edge(Z^4)',
    openAdjacency: z4Adjacency,
    openCliques: z4CliqueIndices,
    cliqueUpperBoundOpenPoly: [1, 20, 150, 500, 625],
    runFullRecursiveCheck: true,
  })

  // Exhaustive small Haar-closed cluster proof on D_4
  const d4HaarSmallClusterAudit = verifySmallHaarClosedClustersOnD4(
    referenceTriangle,
    minimalVectors,
  )

  // Translate exact convergence radii into:
  //   (1) hard-core single-plaquette monomer gas benchmarks on G_edge(D_4) (L^8 and L^infinity
  //       single-plaquette activity bounds, illustrating the +26.4% combinatorial radius gain on
  //       G_edge(D_4) rather than standalone unconditional multi-plaquette Yang-Mills thresholds), and
  //   (2) unconditional multi-plaquette Haar-closed (|gamma| >= 4) Yang-Mills cluster-expansion
  //       thresholds on 4D D_4 (Plaquette-pinning KP, Edge-pinning KP, and Edge-clique FP).
  const solveBetaForPredicate = (
    predicate: (beta: number) => boolean,
    initialHigh: number,
  ): number => {
    let low = 0
    let high = initialHigh
    while (predicate(high)) {
      low = high
      high *= 2
      if (high > 50) throw new Error('Predicate remained true past beta = 50')
    }
    for (let iteration = 0; iteration < 50; iteration += 1) {
      const mid = 0.5 * (low + high)
      if (predicate(mid)) low = mid
      else high = mid
      if (high - low < 1e-7) break
    }
    return low
  }

  const computeGroupWilsonThresholds = (
    context: CompactGroupHarmonicContext,
    groupName: 'su2' | 'su3',
    groupLabel: string,
    adjointIndex: number,
  ): GroupStrongCouplingThresholdRow => {
    const centerFundamentalValue = groupName === 'su2' ? -1 : -0.5
    const momentsAt = (beta: number): PlaquetteActivityMoments =>
      evaluateActionMomentsOnContext(
        context,
        (pointIndex) => beta * context.wilsonActionPerUnitBeta[pointIndex]!,
        adjointIndex,
        {
          identityLogW: beta,
          centerLogW: beta * centerFundamentalValue,
        },
      )

    // Hard-core single-plaquette monomer gas benchmarks on G_edge(D_4)
    const betaL8Kp = solveBetaForPredicate(
      (beta) => momentsAt(beta).holderL8Activity <= edgeConflictGraphD4.radiusNaiveKoteckyPreiss,
      0.5,
    )
    const betaL8Gk = solveBetaForPredicate(
      (beta) => momentsAt(beta).holderL8Activity <= edgeConflictGraphD4.radiusGruberKunzProduct,
      0.5,
    )
    const betaL8Clique = solveBetaForPredicate(
      (beta) => momentsAt(beta).holderL8Activity <= edgeConflictGraphD4.radiusCliqueCoverFp,
      0.5,
    )
    const betaL8Fp = solveBetaForPredicate(
      (beta) => momentsAt(beta).holderL8Activity <= edgeConflictGraphD4.radiusExactFernandezProcacci,
      0.5,
    )
    const betaSupKp = solveBetaForPredicate(
      (beta) => momentsAt(beta).supNormActivity <= edgeConflictGraphD4.radiusNaiveKoteckyPreiss,
      0.5,
    )
    const betaSupFp = solveBetaForPredicate(
      (beta) => momentsAt(beta).supNormActivity <= edgeConflictGraphD4.radiusExactFernandezProcacci,
      0.5,
    )

    // Unconditional multi-plaquette Haar-closed (|gamma| >= 4) Yang-Mills cluster-expansion thresholds
    const betaMultiPlaquetteKp = solveBetaForPredicate((beta) => {
      const m = momentsAt(beta)
      return evaluateMultiPlaquetteClusterConditions(m.holderL8Activity, m.tetrahedronWeightW4)
        .plaquettePinningKpPass
    }, 0.5)
    const betaMultiEdgeKp = solveBetaForPredicate((beta) => {
      const m = momentsAt(beta)
      return evaluateMultiPlaquetteClusterConditions(m.holderL8Activity, m.tetrahedronWeightW4)
        .edgePinningKpPass
    }, 0.5)
    const betaMultiEdgeFp = solveBetaForPredicate((beta) => {
      const m = momentsAt(beta)
      return evaluateMultiPlaquetteClusterConditions(m.holderL8Activity, m.tetrahedronWeightW4)
        .edgeCliqueFpPass
    }, 0.5)

    return {
      groupName,
      groupLabel,
      betaSinglePlaquetteL8Kp: betaL8Kp,
      betaSinglePlaquetteL8Gk: betaL8Gk,
      betaSinglePlaquetteL8CliqueFp: betaL8Clique,
      betaSinglePlaquetteL8ExactFp: betaL8Fp,
      singlePlaquetteL8FpOverKpGain: betaL8Fp / betaL8Kp,
      betaSinglePlaquetteSupKp: betaSupKp,
      betaSinglePlaquetteSupExactFp: betaSupFp,
      betaMultiPlaquettePlaquetteKp: betaMultiPlaquetteKp,
      betaMultiPlaquetteEdgeKp: betaMultiEdgeKp,
      betaMultiPlaquetteEdgeCliqueFp: betaMultiEdgeFp,
      multiPlaquetteFpOverPlaquetteKpGain: betaMultiEdgeFp / betaMultiPlaquetteKp,
      multiPlaquetteFpOverEdgeKpGain: betaMultiEdgeFp / betaMultiEdgeKp,
    }
  }

  const su2AdjointIndex = 2 // 2j = 2 => j = 1 (dim 3)
  const su3AdjointIndex = findSu3AdjointFoldedIndex(su3Context)
  const wilsonGroupThresholds: GroupStrongCouplingThresholdRow[] = [
    computeGroupWilsonThresholds(su2Context, 'su2', 'SU(2) on D_4', su2AdjointIndex),
    computeGroupWilsonThresholds(su3Context, 'su3', 'SU(3) on D_4', su3AdjointIndex),
  ]

  return {
    d4MinimalVectorCount: minimalVectors.length,
    d4TrianglesPerEdge: trianglesOnFixedEdge,
    d4TrianglesPerVertex,
    d4TrianglesPerSite,
    d4InterCliqueTetrahedralBridges,
    d4HaarSmallClusterAudit,
    edgeConflictGraphD4,
    vertexConflictGraphD4,
    edgelessNegativeControl,
    z4SquareEdgeConflictControl,
    wilsonGroupThresholds,
  }
}

function findSu3AdjointFoldedIndex(su3Context: CompactGroupHarmonicContext): number {
  // In buildSu3HarmonicContext, folded irreps are ordered by rankSum = p + q, p <= q.
  // Adjoint is (p, q) = (1, 1): dimension 8, multiplicity 1, centerRealPart = 1.
  for (let index = 0; index < su3Context.irrepCount; index += 1) {
    if (
      su3Context.dimensions[index] === 8 &&
      su3Context.irrepMultiplicities[index] === 1 &&
      su3Context.centerRealParts[index] === 1
    ) {
      return index
    }
  }
  throw new Error('Could not locate SU(3) adjoint (1, 1) irrep in harmonic context')
}

// =================================================================================================
// SECTION 3. EXPERIMENT 3: MIXED FUNDAMENTAL-ADJOINT (beta_F, beta_A), HEAT-KERNEL ACTION,
//            AND MULTI-STEP POSITIVE-CHARACTER DECIMATION CROSSOVER AUDIT
// =================================================================================================

// Exact analytic modified Bessel series for SU(2) mixed fundamental-adjoint action:
//   W(theta) = exp(beta_F cos(theta) + (beta_A / 3) (1 + 2 cos(2 theta)))
//   c_{2j}(beta_F, beta_A) = exp(beta_A / 3) * sum_{k=-K}^{K} I_k(2 beta_A / 3) * [I_{|2j - 2k|}(beta_F) - I_{|2j + 2 - 2k|}(beta_F)]
export function evaluateSu2MixedAnalyticBessel(
  betaFundamental: number,
  betaAdjoint: number,
): {
  readonly normalizationC0: number
  readonly fundamentalRatioU: number
  readonly adjointRatioU: number
} {
  const aAdjoint = (2 * betaAdjoint) / 3
  const maxK = Math.max(30, Math.ceil(Math.abs(aAdjoint)) + 30)
  const expShift = Math.exp(betaAdjoint / 3)

  const computeCoeff = (doubleSpin: number): number => {
    let sum = 0
    for (let k = -maxK; k <= maxK; k += 1) {
      // I_k(x) = I_{|k|}(x) for x >= 0, and I_k(-|x|) = (-1)^k I_{|k|}(|x|)
      const besselAdjoint = evaluateModifiedBesselI(Math.abs(k), aAdjoint)
      const termA = evaluateModifiedBesselI(Math.abs(doubleSpin - 2 * k), betaFundamental)
      const termB = evaluateModifiedBesselI(Math.abs(doubleSpin + 2 - 2 * k), betaFundamental)
      sum += besselAdjoint * (termA - termB)
    }
    return expShift * sum
  }

  const c0 = computeCoeff(0)
  const c1 = computeCoeff(1)
  const c2 = computeCoeff(2)
  return {
    normalizationC0: c0,
    fundamentalRatioU: c1 / (2 * c0),
    adjointRatioU: c2 / (3 * c0),
  }
}

// Exact Bars-Green 3x3 Toeplitz Bessel determinant for SU(3) Wilson action (beta_A = 0):
//   Z(x) = sum_{n=-N}^N det_{0 <= j, k <= 2} I_{j - k + n}(x),  x = beta / 3
//   u_F(beta) = Z'(x) / (3 Z(x)) via exact Bessel derivative I'_m(x) = (I_{m-1}(x) + I_{m+1}(x)) / 2
export function evaluateSu3WilsonBarsGreenAnalytic(beta: number): {
  readonly normalizationC0: number
  readonly fundamentalRatioU: number
} {
  const x = beta / 3
  const maxN = Math.max(16, Math.ceil(x) + 16)
  const bessel = (order: number): number => evaluateModifiedBesselI(Math.abs(order), x)
  const besselDeriv = (order: number): number =>
    0.5 * (bessel(order - 1) + bessel(order + 1))

  const det3 = (m: readonly number[]): number =>
    m[0]! * (m[4]! * m[8]! - m[5]! * m[7]!) -
    m[1]! * (m[3]! * m[8]! - m[5]! * m[6]!) +
    m[2]! * (m[3]! * m[7]! - m[4]! * m[6]!)

  let zSum = 0
  let zDerivSum = 0
  for (let n = -maxN; n <= maxN; n += 1) {
    const a: number[] = []
    const da: number[] = []
    for (let row = 0; row < 3; row += 1) {
      for (let col = 0; col < 3; col += 1) {
        const order = row - col + n
        a.push(bessel(order))
        da.push(besselDeriv(order))
      }
    }
    zSum += det3(a)
    // Jacobi derivative of 3x3 determinant = sum of 3 determinants replacing one row with derivative row
    zDerivSum +=
      det3([da[0]!, da[1]!, da[2]!, a[3]!, a[4]!, a[5]!, a[6]!, a[7]!, a[8]!]) +
      det3([a[0]!, a[1]!, a[2]!, da[3]!, da[4]!, da[5]!, a[6]!, a[7]!, a[8]!]) +
      det3([a[0]!, a[1]!, a[2]!, a[3]!, a[4]!, a[5]!, da[6]!, da[7]!, da[8]!])
  }

  return {
    normalizationC0: zSum,
    fundamentalRatioU: zDerivSum / (3 * zSum),
  }
}

// Compute exact Casimir eigenvalues C_2(r) for every folded irrep in SU(2) or SU(3) context
function buildFoldedCasimirTable(
  context: CompactGroupHarmonicContext,
  su3MaximumRankSum = 14,
): Float64Array {
  const casimirs = new Float64Array(context.irrepCount)
  if (context.groupName === 'su2') {
    for (let doubleSpin = 0; doubleSpin < context.irrepCount; doubleSpin += 1) {
      const spin = 0.5 * doubleSpin
      casimirs[doubleSpin] = spin * (spin + 1)
    }
    return casimirs
  }
  if (context.groupName === 'su3') {
    let cursor = 0
    for (let rankSum = 0; rankSum <= su3MaximumRankSum; rankSum += 1) {
      for (let p = 0; p <= rankSum; p += 1) {
        const q = rankSum - p
        if (p <= q) {
          casimirs[cursor] = (p * p + p * q + q * q + 3 * p + 3 * q) / 3
          cursor += 1
        }
      }
    }
    if (cursor !== context.irrepCount) {
      throw new Error(`SU(3) Casimir table mismatch: ${cursor} vs ${context.irrepCount}`)
    }
    return casimirs
  }
  throw new Error(`Unsupported group for Casimir table: ${context.groupName}`)
}

function evaluateHeatKernelMoments(
  context: CompactGroupHarmonicContext,
  casimirs: Float64Array,
  betaEffective: number,
  adjointIndex: number,
): PlaquetteActivityMoments {
  const numberOfColors = context.groupName === 'su2' ? 2 : 3
  const irrepCount = context.irrepCount
  const pointCount = context.quadraturePointCount
  const weights = context.quadratureWeights

  const ratios = new Float64Array(irrepCount)
  let minimumCharacterRatio = Infinity
  let tetrahedronWeightW4 = 0
  for (let irrepIndex = 0; irrepIndex < irrepCount; irrepIndex += 1) {
    const ratioU = Math.exp(-(numberOfColors * casimirs[irrepIndex]!) / betaEffective)
    ratios[irrepIndex] = ratioU
    if (ratioU < minimumCharacterRatio) minimumCharacterRatio = ratioU
    if (irrepIndex > 0) {
      const dimension = context.dimensions[irrepIndex]!
      const multiplicity = context.irrepMultiplicities[irrepIndex]!
      tetrahedronWeightW4 += multiplicity * dimension * dimension * Math.pow(ratioU, 4)
    }
  }

  // Evaluate normalized W_HK(U) / c_0 = 1 + sum_{r != 0} m_r d_r u_r Re chi_r(U) on quadrature grid
  // plus exact Cartan-torus boundary points U = I (phi = 0) and center U = z for supNormActivity!
  let eighthMoment = 0
  let actionMean = 0
  let actionSecondMoment = 0
  let wIdentity = 1
  let wCenter = 1
  for (let irrepIndex = 1; irrepIndex < irrepCount; irrepIndex += 1) {
    const term =
      context.irrepMultiplicities[irrepIndex]! *
      context.dimensions[irrepIndex]! *
      context.dimensions[irrepIndex]! *
      ratios[irrepIndex]!
    wIdentity += term
    wCenter += term * context.centerRealParts[irrepIndex]!
  }
  let supNormActivity = Math.max(Math.abs(wIdentity - 1), Math.abs(wCenter - 1))

  for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
    let deltaW = 0
    for (let irrepIndex = 1; irrepIndex < irrepCount; irrepIndex += 1) {
      deltaW +=
        context.irrepMultiplicities[irrepIndex]! *
        context.dimensions[irrepIndex]! *
        ratios[irrepIndex]! *
        context.characterRealTable[irrepIndex * pointCount + pointIndex]!
    }
    const deviation = Math.abs(deltaW)
    if (deviation > supNormActivity) supNormActivity = deviation
    const square = deviation * deviation
    const fourth = square * square
    eighthMoment += weights[pointIndex]! * fourth * fourth

    const normalizedW = 1 + deltaW
    const weighted = weights[pointIndex]! * normalizedW
    const actionVal = context.wilsonActionPerUnitBeta[pointIndex]!
    actionMean += weighted * actionVal
    actionSecondMoment += weighted * actionVal * actionVal
  }

  return {
    normalizationC0: 1, // heat kernel defined directly in normalized character ratios u_r
    fundamentalRatioU: ratios[context.fundamentalIndex]!,
    adjointRatioU: ratios[adjointIndex]!,
    minimumCharacterRatio,
    holderL8Activity: Math.pow(eighthMoment, 0.125),
    supNormActivity,
    tetrahedronWeightW4,
    centerPeakRatioWCenterOverWIdentity: wCenter / wIdentity,
    actionVariance: Math.max(0, actionSecondMoment - actionMean * actionMean),
  }
}

// Single step of exact d = 4 symmetrized reflection-positive Tomboulis/MK decimation (b = 2, zeta = 4):
//   B_2 o D_4 o B_2  (bond-move alpha=2, decimate u_r -> u_r^4, bond-move alpha=2)
// Cancellation-free expm1(alpha log1p(delta)) whenever max |delta| < 0.5.
function applyBondMoveStep(
  context: CompactGroupHarmonicContext,
  inputRatios: Float64Array,
  bondPowerAlpha: number,
): Float64Array {
  const irrepCount = context.irrepCount
  const pointCount = context.quadraturePointCount
  const weights = context.quadratureWeights
  const deltaField = new Float64Array(pointCount)

  let maximumAbsDelta = 0
  for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
    let delta = 0
    for (let irrepIndex = 1; irrepIndex < irrepCount; irrepIndex += 1) {
      delta +=
        context.irrepMultiplicities[irrepIndex]! *
        context.dimensions[irrepIndex]! *
        inputRatios[irrepIndex]! *
        context.characterRealTable[irrepIndex * pointCount + pointIndex]!
    }
    deltaField[pointIndex] = delta
    const absDelta = Math.abs(delta)
    if (absDelta > maximumAbsDelta) maximumAbsDelta = absDelta
  }

  const outputRatios = new Float64Array(irrepCount)
  outputRatios[0] = 1

  if (maximumAbsDelta < 0.45) {
    const transformedDelta = new Float64Array(pointCount)
    let meanTransformedDelta = 0
    for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
      const val = Math.expm1(bondPowerAlpha * Math.log1p(deltaField[pointIndex]!))
      transformedDelta[pointIndex] = val
      meanTransformedDelta += weights[pointIndex]! * val
    }
    const normalization = 1 + meanTransformedDelta
    for (let irrepIndex = 1; irrepIndex < irrepCount; irrepIndex += 1) {
      const rowOffset = irrepIndex * pointCount
      let projection = 0
      for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
        projection +=
          weights[pointIndex]! *
          transformedDelta[pointIndex]! *
          context.characterRealTable[rowOffset + pointIndex]!
      }
      outputRatios[irrepIndex] = projection / (context.dimensions[irrepIndex]! * normalization)
    }
    return outputRatios
  }

  // General case: log-shifted exact power without overflow or artificial clamp
  let maximumLogVal = -Infinity
  const logValues = new Float64Array(pointCount)
  for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
    const positiveVal = 1 + deltaField[pointIndex]!
    if (positiveVal <= 0) {
      throw new Error(
        `Non-positive Boltzmann weight during bond-move step (${positiveVal}) at point ${pointIndex}`,
      )
    }
    const logVal = bondPowerAlpha * Math.log(positiveVal)
    logValues[pointIndex] = logVal
    if (logVal > maximumLogVal) maximumLogVal = logVal
  }
  const shiftedWeights = new Float64Array(pointCount)
  let shiftedNormalization = 0
  for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
    const val = Math.exp(logValues[pointIndex]! - maximumLogVal)
    shiftedWeights[pointIndex] = val
    shiftedNormalization += weights[pointIndex]! * val
  }
  for (let irrepIndex = 1; irrepIndex < irrepCount; irrepIndex += 1) {
    const rowOffset = irrepIndex * pointCount
    let projection = 0
    for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
      projection +=
        weights[pointIndex]! *
        shiftedWeights[pointIndex]! *
        context.characterRealTable[rowOffset + pointIndex]!
    }
    outputRatios[irrepIndex] = projection / (context.dimensions[irrepIndex]! * shiftedNormalization)
  }
  return outputRatios
}

function evaluateMomentsFromCharacterRatios(
  context: CompactGroupHarmonicContext,
  ratios: Float64Array,
  adjointIndex: number,
): {
  readonly fundamentalRatioU: number
  readonly adjointRatioU: number
  readonly minimumCharacterRatio: number
  readonly holderL8Activity: number
  readonly tetrahedronWeightW4: number
} {
  const irrepCount = context.irrepCount
  const pointCount = context.quadraturePointCount
  const weights = context.quadratureWeights

  let minimumCharacterRatio = Infinity
  let tetrahedronWeightW4 = 0
  for (let irrepIndex = 0; irrepIndex < irrepCount; irrepIndex += 1) {
    const ratioU = ratios[irrepIndex]!
    if (ratioU < minimumCharacterRatio) minimumCharacterRatio = ratioU
    if (irrepIndex > 0) {
      const dimension = context.dimensions[irrepIndex]!
      const multiplicity = context.irrepMultiplicities[irrepIndex]!
      tetrahedronWeightW4 += multiplicity * dimension * dimension * Math.pow(ratioU, 4)
    }
  }

  let eighthMoment = 0
  for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
    let deltaW = 0
    for (let irrepIndex = 1; irrepIndex < irrepCount; irrepIndex += 1) {
      deltaW +=
        context.irrepMultiplicities[irrepIndex]! *
        context.dimensions[irrepIndex]! *
        ratios[irrepIndex]! *
        context.characterRealTable[irrepIndex * pointCount + pointIndex]!
    }
    const square = deltaW * deltaW
    const fourth = square * square
    eighthMoment += weights[pointIndex]! * fourth * fourth
  }

  return {
    fundamentalRatioU: ratios[context.fundamentalIndex]!,
    adjointRatioU: ratios[adjointIndex]!,
    minimumCharacterRatio,
    holderL8Activity: Math.pow(eighthMoment, 0.125),
    tetrahedronWeightW4,
  }
}

function buildInitialCharacterRatios(
  context: CompactGroupHarmonicContext,
  logBoltzmannAtPoint: (pointIndex: number) => number,
): Float64Array {
  const pointCount = context.quadraturePointCount
  const weights = context.quadratureWeights
  const irrepCount = context.irrepCount
  const rawLogW = new Float64Array(pointCount)
  let maximumLogW = -Infinity
  for (let index = 0; index < pointCount; index += 1) {
    const val = logBoltzmannAtPoint(index)
    rawLogW[index] = val
    if (val > maximumLogW) maximumLogW = val
  }
  const shifted = new Float64Array(pointCount)
  let c0 = 0
  for (let index = 0; index < pointCount; index += 1) {
    const bVal = Math.exp(rawLogW[index]! - maximumLogW)
    shifted[index] = bVal
    c0 += weights[index]! * bVal
  }
  const ratios = new Float64Array(irrepCount)
  ratios[0] = 1
  for (let irrepIndex = 1; irrepIndex < irrepCount; irrepIndex += 1) {
    const rowOffset = irrepIndex * pointCount
    let projection = 0
    for (let index = 0; index < pointCount; index += 1) {
      projection +=
        weights[index]! *
        shifted[index]! *
        context.characterRealTable[rowOffset + index]!
    }
    ratios[irrepIndex] = projection / (context.dimensions[irrepIndex]! * c0)
  }
  return ratios
}

function runSymmetrizedDecimationStep(
  context: CompactGroupHarmonicContext,
  inputRatios: Float64Array,
): Float64Array {
  const afterFirstBond = applyBondMoveStep(context, inputRatios, 2)
  const afterPlanar = new Float64Array(context.irrepCount)
  afterPlanar[0] = 1
  for (let irrepIndex = 1; irrepIndex < context.irrepCount; irrepIndex += 1) {
    const val = afterFirstBond[irrepIndex]!
    afterPlanar[irrepIndex] = val * val * val * val
  }
  return applyBondMoveStep(context, afterPlanar, 2)
}

export interface MixedActionComparisonRow {
  readonly groupName: 'su2' | 'su3'
  readonly actionFamily:
    | 'wilson'
    | 'mixed_negative_adjoint_positive_char'
    | 'heat_kernel'
    | 'negative_control_positive_adjoint'
    | 'negative_control_ferromagnetic_negative_adjoint'
    | 'negative_control_over_negative_adjoint'
  readonly betaEffective: number
  readonly betaFundamental: number
  readonly betaAdjoint: number
  readonly fundamentalRatioU: number
  readonly adjointRatioU: number
  readonly minimumCharacterRatio: number
  readonly characterPositive: boolean
  readonly holderL8Activity: number
  readonly tetrahedronWeightW4: number
  readonly centerPeakRatioWCenterOverWIdentity: number
  readonly actionVariance: number
}

export interface DecimationBridgeStepRow {
  readonly groupName: 'su2' | 'su3'
  readonly actionFamily: 'wilson' | 'mixed_negative_adjoint' | 'heat_kernel'
  readonly decimationStepsK: number
  readonly betaEffectiveReachSinglePlaquetteKp: number
  readonly betaEffectiveReachSinglePlaquetteFp: number
  readonly betaEffectiveReachMultiPlaquetteEdgeKp: number
  readonly betaEffectiveReachMultiPlaquetteEdgeFp: number
  readonly minimumCharacterRatioAtFpEdge: number
}

export interface CrossoverWindowSummary {
  readonly groupName: 'su2' | 'su3'
  readonly groupLabel: string
  readonly strictZeroStepWilsonSingleL8Kp: number
  readonly strictZeroStepWilsonSingleL8Fp: number
  readonly strictZeroStepWilsonMultiEdgeKp: number
  readonly strictZeroStepWilsonMultiEdgeFp: number
  readonly strictZeroStepHeatKernelMultiEdgeFp: number
  readonly strictZeroStepMixedNegAdjointMultiEdgeFp: number
  readonly fundamentalRatioUAtZeroStepWilsonMultiFp: number
  readonly fundamentalRatioUAtZeroStepHeatKernelMultiFp: number
  readonly certifiedMultiLinkD4BenchmarkB17: number
  readonly balabanWeakFloorOnePercent: number
  readonly balabanWeakFloorTenPercent: number
  readonly openCrossoverWindowRigorousExactFp: readonly [number, number]
  readonly openCrossoverWindowCertifiedB17: readonly [number, number]
  readonly analyticWeakCouplingMkBetaDrop: number
  readonly measuredSteadyStateHeatKernelBetaDropAtBetaEight: number
  readonly measuredWilsonPostTransientBetaDropStepsTwoToFourAtBetaEight: number
  readonly decimationStepsToReachBetaFourWilsonFp: number
  readonly decimationStepsToReachBetaFourWilsonKp: number
  readonly decimationStepsToReachBetaEightWilsonFp: number
  readonly decimationStepsToReachBetaEightWilsonKp: number
  readonly decimationStepsToReachBetaEightHeatKernelFp: number
  readonly decimationStepsToReachBetaEightHeatKernelKp: number
  readonly decimationStepsToReachBalabanFloorWilsonFp: number
  readonly decimationStepsToReachBalabanFloorWilsonKp: number
  readonly decimationStepsToReachBalabanFloorHeatKernelHandoverFp: number
}

export interface Experiment3MixedAndDecimationResult {
  readonly dualMethodCrossChecks: {
    readonly su2MixedQuadratureVsAnalyticBesselMaxError: number
    readonly su3WilsonQuadratureVsBarsGreenMaxError: number
    readonly su3MixedGrid72Vs88MaxError: number
    readonly su3MildNegAdjointBetaFourMinimumCharacterGrid72: number
    readonly su3MildNegAdjointBetaFourMinimumCharacterGrid88: number
    readonly su3MildNegAdjointBetaFourMinimumCharacterRelativeDifference: number
    readonly su2HeatKernelVsWilsonAsymptoticRatioAtBeta24: number
    readonly su3HeatKernelVsWilsonAsymptoticRatioAtBeta30: number
  }
  readonly actionComparisonTable: readonly MixedActionComparisonRow[]
  readonly positiveAdjointCenterPeakControl: {
    readonly su2PositiveAdjointCenterPeakExceedsWilson: boolean
    readonly su3PositiveAdjointCenterPeakExceedsWilson: boolean
    readonly su2PositiveAdjointAdjointExceedsFundamental: boolean
    readonly su3PositiveAdjointAdjointExceedsFundamental: boolean
  }
  readonly ferromagneticNegativeAdjointControl: {
    readonly su2BetaEffective: number
    readonly su3BetaEffective: number
    readonly su2AdjointRatioU: number
    readonly su3AdjointRatioU: number
    readonly su2MinCharacterNegative: boolean
    readonly su3MinCharacterNegative: boolean
  }
  readonly overNegativeAdjointNonPositivityControl: {
    readonly su2MinCharacterNegative: boolean
    readonly su3MinCharacterNegative: boolean
    readonly su2NegativeAdjointRatio: number
    readonly su3NegativeAdjointRatio: number
  }
  readonly decimationBridgeTable: readonly DecimationBridgeStepRow[]
  readonly crossoverWindowSummaries: readonly CrossoverWindowSummary[]
}

export function runExperiment3MixedActionAndDecimationBridge(
  su2Context: CompactGroupHarmonicContext,
  su3Context: CompactGroupHarmonicContext,
  edgeConflictAudit: ConflictGraphCriteriaAudit,
): Experiment3MixedAndDecimationResult {
  const su2AdjointIndex = 2
  const su3AdjointIndex = findSu3AdjointFoldedIndex(su3Context)
  const su2Casimirs = buildFoldedCasimirTable(su2Context)
  const su3Casimirs = buildFoldedCasimirTable(su3Context)

  const makeMixedLogBoltzmann = (
    context: CompactGroupHarmonicContext,
    adjointIndex: number,
    betaF: number,
    betaA: number,
  ): ((pointIndex: number) => number) => {
    const adjointDimension = context.dimensions[adjointIndex]!
    const adjointRowOffset = adjointIndex * context.quadraturePointCount
    return (pointIndex: number): number =>
      betaF * context.wilsonActionPerUnitBeta[pointIndex]! +
      (betaA / adjointDimension) * context.characterRealTable[adjointRowOffset + pointIndex]!
  }

  const getCenterOffsets = (
    groupName: 'su2' | 'su3',
    betaF: number,
    betaA: number,
  ): { readonly identityLogW: number; readonly centerLogW: number } => {
    // At identity: (1/N) Re Tr(I) = 1, (1/d_A) chi_A(I) = 1
    // At center z: SU(2) has Re Tr(-I)/2 = -1, chi_A(-I)/3 = +1;
    //              SU(3) has Re Tr(w I)/3 = -1/2, chi_A(w I)/8 = +1
    const identityLogW = betaF + betaA
    const centerFund = groupName === 'su2' ? -1 : -0.5
    const centerLogW = betaF * centerFund + betaA
    return { identityLogW, centerLogW }
  }

  // 3A. Dual-method cross-checks
  let su2MixedMaxError = 0
  for (const [betaF, betaA] of [
    [0.5, 0.0],
    [1.8, -0.3],
    [2.5, -0.45],
    [1.2, 0.9],
    [4.0, -0.8],
  ] as const) {
    const quad = evaluateActionMomentsOnContext(
      su2Context,
      makeMixedLogBoltzmann(su2Context, su2AdjointIndex, betaF, betaA),
      su2AdjointIndex,
      getCenterOffsets('su2', betaF, betaA),
    )
    const analytic = evaluateSu2MixedAnalyticBessel(betaF, betaA)
    su2MixedMaxError = Math.max(
      su2MixedMaxError,
      Math.abs(quad.normalizationC0 - analytic.normalizationC0) / analytic.normalizationC0,
      Math.abs(quad.fundamentalRatioU - analytic.fundamentalRatioU),
      Math.abs(quad.adjointRatioU - analytic.adjointRatioU),
    )
  }

  let su3WilsonBarsGreenMaxError = 0
  for (const beta of [0.5, 1.5, 3.0, 6.0]) {
    const quad = evaluateActionMomentsOnContext(
      su3Context,
      makeMixedLogBoltzmann(su3Context, su3AdjointIndex, beta, 0),
      su3AdjointIndex,
      getCenterOffsets('su3', beta, 0),
    )
    const analytic = evaluateSu3WilsonBarsGreenAnalytic(beta)
    su3WilsonBarsGreenMaxError = Math.max(
      su3WilsonBarsGreenMaxError,
      Math.abs(quad.normalizationC0 - analytic.normalizationC0) / analytic.normalizationC0,
      Math.abs(quad.fundamentalRatioU - analytic.fundamentalRatioU),
    )
  }

  // SU(3) mixed-action grid convergence cross-check: 72x72 vs refined 88x88 Weyl-Cartan Gauss-Legendre
  const su3Refined88 = buildSu3HarmonicContext(14, 88)
  const su3RefinedAdjointIndex = findSu3AdjointFoldedIndex(su3Refined88)
  let su3MixedGridMaxError = 0
  for (const [betaF, betaA] of [
    [2.5, -0.4],
    [4.0, -0.7],
    [1.5, 1.5],
  ] as const) {
    const m72 = evaluateActionMomentsOnContext(
      su3Context,
      makeMixedLogBoltzmann(su3Context, su3AdjointIndex, betaF, betaA),
      su3AdjointIndex,
      getCenterOffsets('su3', betaF, betaA),
    )
    const m88 = evaluateActionMomentsOnContext(
      su3Refined88,
      makeMixedLogBoltzmann(su3Refined88, su3RefinedAdjointIndex, betaF, betaA),
      su3RefinedAdjointIndex,
      getCenterOffsets('su3', betaF, betaA),
    )
    su3MixedGridMaxError = Math.max(
      su3MixedGridMaxError,
      Math.abs(m72.fundamentalRatioU - m88.fundamentalRatioU),
      Math.abs(m72.adjointRatioU - m88.adjointRatioU),
      Math.abs(m72.holderL8Activity - m88.holderL8Activity),
    )
  }

  // Dual-grid sign and magnitude verification for SU(3) mild negative-adjoint at beta_eff = 4.0:
  // confirms min u_r ~ -6.161e-15 is a genuine negative high-irrep tail (4-digit grid-invariant),
  // strictly separated from IEEE-754 ~1e-17 rounding noise on positive actions.
  const su3MildBetaFourF = 4.0 / (1 - TREE_LEVEL_ADJOINT_RATIO.su3 * 0.05)
  const su3MildBetaFourA = -0.05 * su3MildBetaFourF
  const su3MildBetaFourGrid72 = evaluateActionMomentsOnContext(
    su3Context,
    makeMixedLogBoltzmann(su3Context, su3AdjointIndex, su3MildBetaFourF, su3MildBetaFourA),
    su3AdjointIndex,
    getCenterOffsets('su3', su3MildBetaFourF, su3MildBetaFourA),
  )
  const su3MildBetaFourGrid88 = evaluateActionMomentsOnContext(
    su3Refined88,
    makeMixedLogBoltzmann(su3Refined88, su3RefinedAdjointIndex, su3MildBetaFourF, su3MildBetaFourA),
    su3RefinedAdjointIndex,
    getCenterOffsets('su3', su3MildBetaFourF, su3MildBetaFourA),
  )
  const su3MildNegAdjointBetaFourMinimumCharacterRelativeDifference =
    Math.abs(
      su3MildBetaFourGrid72.minimumCharacterRatio - su3MildBetaFourGrid88.minimumCharacterRatio,
    ) / Math.abs(su3MildBetaFourGrid88.minimumCharacterRatio)

  // Verify weak-coupling tree-level normalization match: Wilson vs Heat-Kernel at large beta
  const su2WilsonBeta24 = evaluateSu2MixedAnalyticBessel(24.0, 0).fundamentalRatioU
  const su2HkBeta24 = Math.exp(-1.5 / 24.0)
  const su3WilsonBeta30 = evaluateSu3WilsonBarsGreenAnalytic(30.0).fundamentalRatioU
  const su3HkBeta30 = Math.exp(-4.0 / 30.0)

  // 3B. Action comparison at matched tree-level effective coupling beta_eff + paired negative controls.
  //     Quadrature positivity floor: IEEE-754 rounding around 0 on exact positive actions sits at
  //     <= 3.3e-17, whereas grid-verified negative high-irrep tails sit at <= -6.161e-15 (4-digit
  //     agreement between 72x72 and 88x88 grids). Threshold -5e-16 cleanly separates genuine
  //     negativity from machine-epsilon rounding without masking mild negative-adjoint sign flips.
  //     Parameters tested:
  //       - Mild negative-adjoint mixed: beta_A = -alpha_neg * beta_F with alpha_neg = 0.08 at
  //         beta_eff in {1.5, 3.0} for SU(2) and alpha_neg = 0.05 at beta_eff in {2.0, 4.0} for SU(3),
  //         keeping u_F > 0 and u_A > 0 while developing tiny negative high-irrep tails (min u_r < 0).
  //       - Negative Control A: adjoint-dominated positive beta_A (beta_F = 0.05 beta_eff,
  //         beta_A = 0.95 beta_eff / c_A) inflating W(z)/W(I) and flipping u_A > u_F.
  //       - Negative Control B1: physical ferromagnetic (beta_eff > 0) negative-u_A control
  //         (beta_F = 0.6, beta_A = -0.20 => beta_eff = +0.067 for SU(2), +0.150 for SU(3), u_A < 0).
  //       - Negative Control B2: strongly over-negative beta_A (beta_F = 0.8, beta_A = -0.60)
  //         producing deeply negative u_A < 0.
  const QUADRATURE_POSITIVITY_NOISE_FLOOR = 5e-16
  const actionComparisonTable: MixedActionComparisonRow[] = []

  const addGroupActionRows = (
    context: CompactGroupHarmonicContext,
    casimirs: Float64Array,
    groupName: 'su2' | 'su3',
    adjointIndex: number,
    betaEffectiveList: readonly number[],
    safeNegativeRatio: number,
  ): void => {
    const adjointRatioFactor = TREE_LEVEL_ADJOINT_RATIO[groupName]
    for (const betaEffective of betaEffectiveList) {
      // 1. Pure Wilson
      const wilsonM = evaluateActionMomentsOnContext(
        context,
        makeMixedLogBoltzmann(context, adjointIndex, betaEffective, 0),
        adjointIndex,
        getCenterOffsets(groupName, betaEffective, 0),
      )
      actionComparisonTable.push({
        groupName,
        actionFamily: 'wilson',
        betaEffective,
        betaFundamental: betaEffective,
        betaAdjoint: 0,
        fundamentalRatioU: wilsonM.fundamentalRatioU,
        adjointRatioU: wilsonM.adjointRatioU,
        minimumCharacterRatio: wilsonM.minimumCharacterRatio,
        characterPositive: wilsonM.minimumCharacterRatio >= -QUADRATURE_POSITIVITY_NOISE_FLOOR,
        holderL8Activity: wilsonM.holderL8Activity,
        tetrahedronWeightW4: wilsonM.tetrahedronWeightW4,
        centerPeakRatioWCenterOverWIdentity: wilsonM.centerPeakRatioWCenterOverWIdentity,
        actionVariance: wilsonM.actionVariance,
      })

      // 2. Mild negative-adjoint mixed: beta_A = -safeNegativeRatio * beta_F,
      //    beta_F * (1 - adjointRatioFactor * safeNegativeRatio) = beta_eff
      const negBetaF = betaEffective / (1 - adjointRatioFactor * safeNegativeRatio)
      const negBetaA = -safeNegativeRatio * negBetaF
      const negM = evaluateActionMomentsOnContext(
        context,
        makeMixedLogBoltzmann(context, adjointIndex, negBetaF, negBetaA),
        adjointIndex,
        getCenterOffsets(groupName, negBetaF, negBetaA),
      )
      actionComparisonTable.push({
        groupName,
        actionFamily: 'mixed_negative_adjoint_positive_char',
        betaEffective,
        betaFundamental: negBetaF,
        betaAdjoint: negBetaA,
        fundamentalRatioU: negM.fundamentalRatioU,
        adjointRatioU: negM.adjointRatioU,
        minimumCharacterRatio: negM.minimumCharacterRatio,
        characterPositive: negM.minimumCharacterRatio >= -QUADRATURE_POSITIVITY_NOISE_FLOOR,
        holderL8Activity: negM.holderL8Activity,
        tetrahedronWeightW4: negM.tetrahedronWeightW4,
        centerPeakRatioWCenterOverWIdentity: negM.centerPeakRatioWCenterOverWIdentity,
        actionVariance: negM.actionVariance,
      })

      // 3. Exact Heat-Kernel / Villain at matched tree-level coupling beta_eff
      const hkM = evaluateHeatKernelMoments(context, casimirs, betaEffective, adjointIndex)
      actionComparisonTable.push({
        groupName,
        actionFamily: 'heat_kernel',
        betaEffective,
        betaFundamental: betaEffective,
        betaAdjoint: 0,
        fundamentalRatioU: hkM.fundamentalRatioU,
        adjointRatioU: hkM.adjointRatioU,
        minimumCharacterRatio: hkM.minimumCharacterRatio,
        characterPositive: hkM.minimumCharacterRatio >= -QUADRATURE_POSITIVITY_NOISE_FLOOR,
        holderL8Activity: hkM.holderL8Activity,
        tetrahedronWeightW4: hkM.tetrahedronWeightW4,
        centerPeakRatioWCenterOverWIdentity: hkM.centerPeakRatioWCenterOverWIdentity,
        actionVariance: hkM.actionVariance,
      })

      // 4. Negative Control A: Adjoint-dominated positive beta_A approaching the Bhanot-Creutz bulk transition
      //    (beta_F = 0.05 beta_eff, beta_A = 0.95 beta_eff / c_A => center peak explodes and u_A overtakes u_F!)
      const posBetaF = 0.05 * betaEffective
      const posBetaA = (0.95 * betaEffective) / adjointRatioFactor
      const posM = evaluateActionMomentsOnContext(
        context,
        makeMixedLogBoltzmann(context, adjointIndex, posBetaF, posBetaA),
        adjointIndex,
        getCenterOffsets(groupName, posBetaF, posBetaA),
      )
      actionComparisonTable.push({
        groupName,
        actionFamily: 'negative_control_positive_adjoint',
        betaEffective,
        betaFundamental: posBetaF,
        betaAdjoint: posBetaA,
        fundamentalRatioU: posM.fundamentalRatioU,
        adjointRatioU: posM.adjointRatioU,
        minimumCharacterRatio: posM.minimumCharacterRatio,
        characterPositive: posM.minimumCharacterRatio >= -QUADRATURE_POSITIVITY_NOISE_FLOOR,
        holderL8Activity: posM.holderL8Activity,
        tetrahedronWeightW4: posM.tetrahedronWeightW4,
        centerPeakRatioWCenterOverWIdentity: posM.centerPeakRatioWCenterOverWIdentity,
        actionVariance: posM.actionVariance,
      })
    }

    // 5a. Negative Control B1: Physical ferromagnetic (beta_eff > 0) negative-u_A control
    const ferroNegBetaF = 0.6
    const ferroNegBetaA = -0.2
    const ferroNegBetaEff = ferroNegBetaF + adjointRatioFactor * ferroNegBetaA
    const ferroNegM = evaluateActionMomentsOnContext(
      context,
      makeMixedLogBoltzmann(context, adjointIndex, ferroNegBetaF, ferroNegBetaA),
      adjointIndex,
      getCenterOffsets(groupName, ferroNegBetaF, ferroNegBetaA),
    )
    actionComparisonTable.push({
      groupName,
      actionFamily: 'negative_control_ferromagnetic_negative_adjoint',
      betaEffective: ferroNegBetaEff,
      betaFundamental: ferroNegBetaF,
      betaAdjoint: ferroNegBetaA,
      fundamentalRatioU: ferroNegM.fundamentalRatioU,
      adjointRatioU: ferroNegM.adjointRatioU,
      minimumCharacterRatio: ferroNegM.minimumCharacterRatio,
      characterPositive: ferroNegM.minimumCharacterRatio >= -QUADRATURE_POSITIVITY_NOISE_FLOOR,
      holderL8Activity: ferroNegM.holderL8Activity,
      tetrahedronWeightW4: ferroNegM.tetrahedronWeightW4,
      centerPeakRatioWCenterOverWIdentity: ferroNegM.centerPeakRatioWCenterOverWIdentity,
      actionVariance: ferroNegM.actionVariance,
    })

    // 5b. Negative Control B2: Strongly over-negative beta_A crossing character non-positivity boundary (u_A < 0)
    const overNegBetaF = 0.8
    const overNegBetaA = -0.6
    const overNegBetaEff = overNegBetaF + adjointRatioFactor * overNegBetaA
    const overNegM = evaluateActionMomentsOnContext(
      context,
      makeMixedLogBoltzmann(context, adjointIndex, overNegBetaF, overNegBetaA),
      adjointIndex,
      getCenterOffsets(groupName, overNegBetaF, overNegBetaA),
    )
    actionComparisonTable.push({
      groupName,
      actionFamily: 'negative_control_over_negative_adjoint',
      betaEffective: overNegBetaEff,
      betaFundamental: overNegBetaF,
      betaAdjoint: overNegBetaA,
      fundamentalRatioU: overNegM.fundamentalRatioU,
      adjointRatioU: overNegM.adjointRatioU,
      minimumCharacterRatio: overNegM.minimumCharacterRatio,
      characterPositive: overNegM.minimumCharacterRatio >= -QUADRATURE_POSITIVITY_NOISE_FLOOR,
      holderL8Activity: overNegM.holderL8Activity,
      tetrahedronWeightW4: overNegM.tetrahedronWeightW4,
      centerPeakRatioWCenterOverWIdentity: overNegM.centerPeakRatioWCenterOverWIdentity,
      actionVariance: overNegM.actionVariance,
    })
  }

  addGroupActionRows(su2Context, su2Casimirs, 'su2', su2AdjointIndex, [1.5, 3.0], 0.08)
  addGroupActionRows(su3Context, su3Casimirs, 'su3', su3AdjointIndex, [2.0, 4.0], 0.05)

  const findActionRow = (
    groupName: 'su2' | 'su3',
    family: MixedActionComparisonRow['actionFamily'],
    betaEffective?: number,
  ): MixedActionComparisonRow => {
    const match = actionComparisonTable.find(
      (row) =>
        row.groupName === groupName &&
        row.actionFamily === family &&
        (betaEffective === undefined || Math.abs(row.betaEffective - betaEffective) < 1e-9),
    )
    if (!match) throw new Error(`Missing action comparison row for ${groupName} ${family}`)
    return match
  }

  const su2Wil3 = findActionRow('su2', 'wilson', 3.0)
  const su2Pos3 = findActionRow('su2', 'negative_control_positive_adjoint', 3.0)
  const su3Wil4 = findActionRow('su3', 'wilson', 4.0)
  const su3Pos4 = findActionRow('su3', 'negative_control_positive_adjoint', 4.0)
  const su2FerroNeg = findActionRow('su2', 'negative_control_ferromagnetic_negative_adjoint')
  const su3FerroNeg = findActionRow('su3', 'negative_control_ferromagnetic_negative_adjoint')
  const su2OverNeg = findActionRow('su2', 'negative_control_over_negative_adjoint')
  const su3OverNeg = findActionRow('su3', 'negative_control_over_negative_adjoint')

  // 3C. Multi-step positive-character decimation + Fernandez-Procacci bridge audit
  const resolveMixedPairForEffectiveBeta = (
    groupName: 'su2' | 'su3',
    betaEffective: number,
  ): { readonly betaF: number; readonly betaA: number } => {
    const adjointRatioFactor = TREE_LEVEL_ADJOINT_RATIO[groupName]
    const safeCoeff = groupName === 'su2' ? 0.06 : 0.04
    let low = betaEffective
    let high = betaEffective * 2.0 + 0.1
    for (let iteration = 0; iteration < 50; iteration += 1) {
      const mid = 0.5 * (low + high)
      const betaA = -safeCoeff * mid * Math.min(1, mid)
      const eff = mid + adjointRatioFactor * betaA
      if (eff < betaEffective) low = mid
      else high = mid
    }
    const betaF = 0.5 * (low + high)
    const betaA = -safeCoeff * betaF * Math.min(1, betaF)
    return { betaF, betaA }
  }

  const buildRatiosForAction = (
    context: CompactGroupHarmonicContext,
    casimirs: Float64Array,
    groupName: 'su2' | 'su3',
    adjointIndex: number,
    actionFamily: 'wilson' | 'mixed_negative_adjoint' | 'heat_kernel',
    betaEffective: number,
    initialBondPower = 1,
  ): Float64Array => {
    if (actionFamily === 'heat_kernel') {
      const numberOfColors = groupName === 'su2' ? 2 : 3
      const ratios = new Float64Array(context.irrepCount)
      for (let index = 0; index < context.irrepCount; index += 1) {
        ratios[index] = Math.exp(-(numberOfColors * casimirs[index]!) / betaEffective)
      }
      return initialBondPower === 1 ? ratios : applyBondMoveStep(context, ratios, initialBondPower)
    }
    if (actionFamily === 'wilson') {
      return buildInitialCharacterRatios(
        context,
        makeMixedLogBoltzmann(context, adjointIndex, initialBondPower * betaEffective, 0),
      )
    }
    const { betaF, betaA } = resolveMixedPairForEffectiveBeta(groupName, betaEffective)
    return buildInitialCharacterRatios(
      context,
      makeMixedLogBoltzmann(
        context,
        adjointIndex,
        initialBondPower * betaF,
        initialBondPower * betaA,
      ),
    )
  }

  const evaluateAfterKSteps = (
    context: CompactGroupHarmonicContext,
    casimirs: Float64Array,
    groupName: 'su2' | 'su3',
    adjointIndex: number,
    actionFamily: 'wilson' | 'mixed_negative_adjoint' | 'heat_kernel',
    betaEffective: number,
    stepsK: number,
  ): {
    readonly holderL8Activity: number
    readonly tetrahedronWeightW4: number
    readonly minimumCharacterRatio: number
    readonly singleKpPass: boolean
    readonly singleFpPass: boolean
    readonly multiEdgeKpPass: boolean
    readonly multiEdgeFpPass: boolean
  } => {
    let ratios = buildRatiosForAction(
      context,
      casimirs,
      groupName,
      adjointIndex,
      actionFamily,
      betaEffective,
      1,
    )
    let minimumAcrossSteps = Infinity
    for (let irrepIndex = 0; irrepIndex < ratios.length; irrepIndex += 1) {
      if (ratios[irrepIndex]! < minimumAcrossSteps) minimumAcrossSteps = ratios[irrepIndex]!
    }
    for (let step = 0; step < stepsK; step += 1) {
      if (step === 0 && actionFamily !== 'heat_kernel') {
        // Exact analytical first half-bond-move B_2 directly on the group action (zero truncation Gibbs ringing!)
        const afterFirstBond = buildRatiosForAction(
          context,
          casimirs,
          groupName,
          adjointIndex,
          actionFamily,
          betaEffective,
          2,
        )
        const afterPlanar = new Float64Array(context.irrepCount)
        afterPlanar[0] = 1
        for (let irrepIndex = 1; irrepIndex < context.irrepCount; irrepIndex += 1) {
          const val = afterFirstBond[irrepIndex]!
          afterPlanar[irrepIndex] = val * val * val * val
        }
        ratios = applyBondMoveStep(context, afterPlanar, 2)
      } else {
        ratios = runSymmetrizedDecimationStep(context, ratios)
      }
      for (let irrepIndex = 0; irrepIndex < ratios.length; irrepIndex += 1) {
        if (ratios[irrepIndex]! < minimumAcrossSteps) minimumAcrossSteps = ratios[irrepIndex]!
      }
    }
    const moments = evaluateMomentsFromCharacterRatios(context, ratios, adjointIndex)
    const multi = evaluateMultiPlaquetteClusterConditions(
      moments.holderL8Activity,
      moments.tetrahedronWeightW4,
    )
    return {
      holderL8Activity: moments.holderL8Activity,
      tetrahedronWeightW4: moments.tetrahedronWeightW4,
      minimumCharacterRatio: minimumAcrossSteps,
      singleKpPass: moments.holderL8Activity <= edgeConflictAudit.radiusNaiveKoteckyPreiss,
      singleFpPass: moments.holderL8Activity <= edgeConflictAudit.radiusExactFernandezProcacci,
      multiEdgeKpPass: multi.edgePinningKpPass,
      multiEdgeFpPass: multi.edgeCliqueFpPass,
    }
  }

  const findMaxBetaReach = (
    predicate: (betaEffective: number) => boolean,
    initialHigh: number,
  ): number => {
    let low = 0.001
    if (!predicate(low)) return 0
    let high = initialHigh
    while (predicate(high)) {
      low = high
      high *= 2
      if (high > 30) break
    }
    for (let iteration = 0; iteration < 50; iteration += 1) {
      const mid = 0.5 * (low + high)
      if (predicate(mid)) low = mid
      else high = mid
      if (high - low < 1e-7) break
    }
    return low
  }

  const decimationBridgeTable: DecimationBridgeStepRow[] = []
  const stepCountsToAudit = [0, 1, 2, 4] as const

  for (const [context, casimirs, groupName, adjointIndex] of [
    [su2Context, su2Casimirs, 'su2', su2AdjointIndex],
    [su3Context, su3Casimirs, 'su3', su3AdjointIndex],
  ] as const) {
    for (const actionFamily of ['wilson', 'mixed_negative_adjoint', 'heat_kernel'] as const) {
      for (const stepsK of stepCountsToAudit) {
        const initialHigh = stepsK === 0 ? 0.8 : stepsK === 1 ? 2.5 : stepsK === 2 ? 4.5 : 8.0
        const reachSingleKp = findMaxBetaReach(
          (beta) =>
            evaluateAfterKSteps(context, casimirs, groupName, adjointIndex, actionFamily, beta, stepsK)
              .singleKpPass,
          initialHigh,
        )
        const reachSingleFp = findMaxBetaReach(
          (beta) =>
            evaluateAfterKSteps(context, casimirs, groupName, adjointIndex, actionFamily, beta, stepsK)
              .singleFpPass,
          initialHigh,
        )
        const reachMultiKp = findMaxBetaReach(
          (beta) =>
            evaluateAfterKSteps(context, casimirs, groupName, adjointIndex, actionFamily, beta, stepsK)
              .multiEdgeKpPass,
          initialHigh,
        )
        const reachMultiFp = findMaxBetaReach(
          (beta) =>
            evaluateAfterKSteps(context, casimirs, groupName, adjointIndex, actionFamily, beta, stepsK)
              .multiEdgeFpPass,
          initialHigh,
        )
        const checkAtFp = evaluateAfterKSteps(
          context,
          casimirs,
          groupName,
          adjointIndex,
          actionFamily,
          reachMultiFp,
          stepsK,
        )

        decimationBridgeTable.push({
          groupName,
          actionFamily,
          decimationStepsK: stepsK,
          betaEffectiveReachSinglePlaquetteKp: reachSingleKp,
          betaEffectiveReachSinglePlaquetteFp: reachSingleFp,
          betaEffectiveReachMultiPlaquetteEdgeKp: reachMultiKp,
          betaEffectiveReachMultiPlaquetteEdgeFp: reachMultiFp,
          minimumCharacterRatioAtFpEdge: checkAtFp.minimumCharacterRatio,
        })
      }
    }
  }

  // Direct multi-step B_2 o D_4 o B_2 trajectory into the multi-plaquette FP or KP ball (valid for
  // betaStart <= 8.5 where 1 + delta(U) > 0 at every quadrature node with zero float64 cancellation).
  const countDirectMultiStepDecimation = (
    context: CompactGroupHarmonicContext,
    casimirs: Float64Array,
    groupName: 'su2' | 'su3',
    adjointIndex: number,
    initialFamily: 'wilson' | 'heat_kernel',
    betaStart: number,
    criterion: 'fp' | 'kp',
  ): number => {
    let ratios = buildRatiosForAction(
      context,
      casimirs,
      groupName,
      adjointIndex,
      initialFamily,
      betaStart,
      1,
    )
    for (let step = 0; step <= 48; step += 1) {
      const moments = evaluateMomentsFromCharacterRatios(context, ratios, adjointIndex)
      const multi = evaluateMultiPlaquetteClusterConditions(
        moments.holderL8Activity,
        moments.tetrahedronWeightW4,
      )
      if (criterion === 'fp' && multi.edgeCliqueFpPass) return step
      if (criterion === 'kp' && multi.edgePinningKpPass) return step
      if (step === 0 && initialFamily === 'wilson') {
        const afterFirstBond = buildInitialCharacterRatios(
          context,
          makeMixedLogBoltzmann(context, adjointIndex, 2 * betaStart, 0),
        )
        const afterPlanar = new Float64Array(context.irrepCount)
        afterPlanar[0] = 1
        for (let irrepIndex = 1; irrepIndex < context.irrepCount; irrepIndex += 1) {
          const val = afterFirstBond[irrepIndex]!
          afterPlanar[irrepIndex] = val * val * val * val
        }
        ratios = applyBondMoveStep(context, afterPlanar, 2)
      } else {
        ratios = runSymmetrizedDecimationStep(context, ratios)
      }
    }
    throw new Error(
      `Did not reach ${criterion} ball within 48 direct steps for ${groupName} ${initialFamily} beta=${betaStart}`,
    )
  }

  // Exact analytical weak-coupling MK 1-step drop for symmetrized B_2 o D_4 o B_2 on SU(N):
  //   Delta beta_MK = N^2 / 8  (0.500000 for SU(2), 1.125000 for SU(3)),
  // cross-checked directly against:
  //   (1) multi-step heat-kernel fixed-trajectory drops on steps 1..3 starting from beta = 8.0, and
  //   (2) post-transient Wilson trajectory drops on steps 2..4 starting from beta = 8.0 (after step 1
  //       projects off the Wilson-to-heat-kernel quartic transient).
  const measureSteadyStateMkBetaDropsAtBetaEight = (
    context: CompactGroupHarmonicContext,
    casimirs: Float64Array,
    groupName: 'su2' | 'su3',
    adjointIndex: number,
  ): {
    readonly analyticDrop: number
    readonly heatKernelMeanDropStepsOneToThree: number
    readonly wilsonPostTransientMeanDropStepsTwoToFour: number
  } => {
    const numberOfColors = groupName === 'su2' ? 2 : 3
    const fundamentalCasimirProduct = groupName === 'su2' ? 1.5 : 4.0
    const analyticDrop = (numberOfColors * numberOfColors) / 8
    const betaProbe = 8.0

    // (1) Heat-kernel fixed trajectory: beta_HK(k) = -N C_2(F) / ln(u_F(k)) over steps 0..3
    let hkRatios = buildRatiosForAction(
      context,
      casimirs,
      groupName,
      adjointIndex,
      'heat_kernel',
      betaProbe,
      1,
    )
    const hkBetas: number[] = [betaProbe]
    for (let step = 0; step < 3; step += 1) {
      hkRatios = runSymmetrizedDecimationStep(context, hkRatios)
      hkBetas.push(-fundamentalCasimirProduct / Math.log(hkRatios[context.fundamentalIndex]!))
    }
    const heatKernelMeanDropStepsOneToThree = (hkBetas[0]! - hkBetas[3]!) / 3

    // (2) Wilson trajectory from beta = 8.0: discard step-1 projection transient, average steps 2..4
    const afterFirstBond = buildInitialCharacterRatios(
      context,
      makeMixedLogBoltzmann(context, adjointIndex, 2 * betaProbe, 0),
    )
    const afterPlanar = new Float64Array(context.irrepCount)
    afterPlanar[0] = 1
    for (let irrepIndex = 1; irrepIndex < context.irrepCount; irrepIndex += 1) {
      const val = afterFirstBond[irrepIndex]!
      afterPlanar[irrepIndex] = val * val * val * val
    }
    let wilsonRatios = applyBondMoveStep(context, afterPlanar, 2)
    const wilsonStep1BetaHk =
      -fundamentalCasimirProduct / Math.log(wilsonRatios[context.fundamentalIndex]!)
    for (let step = 1; step < 4; step += 1) {
      wilsonRatios = runSymmetrizedDecimationStep(context, wilsonRatios)
    }
    const wilsonStep4BetaHk =
      -fundamentalCasimirProduct / Math.log(wilsonRatios[context.fundamentalIndex]!)
    const wilsonPostTransientMeanDropStepsTwoToFour = (wilsonStep1BetaHk - wilsonStep4BetaHk) / 3

    return {
      analyticDrop,
      heatKernelMeanDropStepsOneToThree,
      wilsonPostTransientMeanDropStepsTwoToFour,
    }
  }

  // Matched asymptotic-to-direct Balaban step count: exact analytical weak-coupling steady-state
  // MK drop Delta beta_MK = N^2 / 8 from beta_Balaban down to the beta = 8.0 direct handover,
  // plus exact direct multi-step B_2 o D_4 o B_2 iteration from beta = 8.0 into the FP/KP ball.
  const countBalabanStepsMatchedAtBetaEight = (
    betaStart: number,
    analyticMkBetaDrop: number,
    directStepsFromEight: number,
  ): number => {
    const asymptoticStepsToEight = Math.ceil((betaStart - 8.0) / analyticMkBetaDrop)
    return asymptoticStepsToEight + directStepsFromEight
  }

  const getZeroStepRow = (
    groupName: 'su2' | 'su3',
    actionFamily: 'wilson' | 'mixed_negative_adjoint' | 'heat_kernel',
  ): DecimationBridgeStepRow => {
    const row = decimationBridgeTable.find(
      (entry) =>
        entry.groupName === groupName &&
        entry.actionFamily === actionFamily &&
        entry.decimationStepsK === 0,
    )
    if (!row) throw new Error(`Missing zero-step row for ${groupName} ${actionFamily}`)
    return row
  }

  const su2Wil0 = getZeroStepRow('su2', 'wilson')
  const su2Hk0 = getZeroStepRow('su2', 'heat_kernel')
  const su2Mix0 = getZeroStepRow('su2', 'mixed_negative_adjoint')
  const su3Wil0 = getZeroStepRow('su3', 'wilson')
  const su3Hk0 = getZeroStepRow('su3', 'heat_kernel')
  const su3Mix0 = getZeroStepRow('su3', 'mixed_negative_adjoint')

  const su2Drops = measureSteadyStateMkBetaDropsAtBetaEight(
    su2Context,
    su2Casimirs,
    'su2',
    su2AdjointIndex,
  )
  const su3Drops = measureSteadyStateMkBetaDropsAtBetaEight(
    su3Context,
    su3Casimirs,
    'su3',
    su3AdjointIndex,
  )

  const su2Beta4WilsonFp = countDirectMultiStepDecimation(
    su2Context,
    su2Casimirs,
    'su2',
    su2AdjointIndex,
    'wilson',
    4.0,
    'fp',
  )
  const su2Beta4WilsonKp = countDirectMultiStepDecimation(
    su2Context,
    su2Casimirs,
    'su2',
    su2AdjointIndex,
    'wilson',
    4.0,
    'kp',
  )
  const su2Beta8WilsonFp = countDirectMultiStepDecimation(
    su2Context,
    su2Casimirs,
    'su2',
    su2AdjointIndex,
    'wilson',
    8.0,
    'fp',
  )
  const su2Beta8WilsonKp = countDirectMultiStepDecimation(
    su2Context,
    su2Casimirs,
    'su2',
    su2AdjointIndex,
    'wilson',
    8.0,
    'kp',
  )
  const su2Beta8HkFp = countDirectMultiStepDecimation(
    su2Context,
    su2Casimirs,
    'su2',
    su2AdjointIndex,
    'heat_kernel',
    8.0,
    'fp',
  )
  const su2Beta8HkKp = countDirectMultiStepDecimation(
    su2Context,
    su2Casimirs,
    'su2',
    su2AdjointIndex,
    'heat_kernel',
    8.0,
    'kp',
  )

  const su3Beta4WilsonFp = countDirectMultiStepDecimation(
    su3Context,
    su3Casimirs,
    'su3',
    su3AdjointIndex,
    'wilson',
    4.0,
    'fp',
  )
  const su3Beta4WilsonKp = countDirectMultiStepDecimation(
    su3Context,
    su3Casimirs,
    'su3',
    su3AdjointIndex,
    'wilson',
    4.0,
    'kp',
  )
  const su3Beta8WilsonFp = countDirectMultiStepDecimation(
    su3Context,
    su3Casimirs,
    'su3',
    su3AdjointIndex,
    'wilson',
    8.0,
    'fp',
  )
  const su3Beta8WilsonKp = countDirectMultiStepDecimation(
    su3Context,
    su3Casimirs,
    'su3',
    su3AdjointIndex,
    'wilson',
    8.0,
    'kp',
  )
  const su3Beta8HkFp = countDirectMultiStepDecimation(
    su3Context,
    su3Casimirs,
    'su3',
    su3AdjointIndex,
    'heat_kernel',
    8.0,
    'fp',
  )
  const su3Beta8HkKp = countDirectMultiStepDecimation(
    su3Context,
    su3Casimirs,
    'su3',
    su3AdjointIndex,
    'heat_kernel',
    8.0,
    'kp',
  )

  const crossoverWindowSummaries: CrossoverWindowSummary[] = [
    {
      groupName: 'su2',
      groupLabel: 'SU(2) on 4D D_4',
      strictZeroStepWilsonSingleL8Kp: su2Wil0.betaEffectiveReachSinglePlaquetteKp,
      strictZeroStepWilsonSingleL8Fp: su2Wil0.betaEffectiveReachSinglePlaquetteFp,
      strictZeroStepWilsonMultiEdgeKp: su2Wil0.betaEffectiveReachMultiPlaquetteEdgeKp,
      strictZeroStepWilsonMultiEdgeFp: su2Wil0.betaEffectiveReachMultiPlaquetteEdgeFp,
      strictZeroStepHeatKernelMultiEdgeFp: su2Hk0.betaEffectiveReachMultiPlaquetteEdgeFp,
      strictZeroStepMixedNegAdjointMultiEdgeFp: su2Mix0.betaEffectiveReachMultiPlaquetteEdgeFp,
      fundamentalRatioUAtZeroStepWilsonMultiFp: evaluateSu2MixedAnalyticBessel(
        su2Wil0.betaEffectiveReachMultiPlaquetteEdgeFp,
        0,
      ).fundamentalRatioU,
      fundamentalRatioUAtZeroStepHeatKernelMultiFp: Math.exp(
        -1.5 / su2Hk0.betaEffectiveReachMultiPlaquetteEdgeFp,
      ),
      certifiedMultiLinkD4BenchmarkB17: CERTIFIED_D4_WINDOW_BENCHMARKS.su2MultiLinkStrongCouplingB17,
      balabanWeakFloorOnePercent: CERTIFIED_D4_WINDOW_BENCHMARKS.su2BalabanWeakFloorOnePercent,
      balabanWeakFloorTenPercent: CERTIFIED_D4_WINDOW_BENCHMARKS.su2BalabanWeakFloorTenPercent,
      openCrossoverWindowRigorousExactFp: [
        su2Wil0.betaEffectiveReachMultiPlaquetteEdgeFp,
        CERTIFIED_D4_WINDOW_BENCHMARKS.su2BalabanWeakFloorOnePercent,
      ],
      openCrossoverWindowCertifiedB17: [
        CERTIFIED_D4_WINDOW_BENCHMARKS.su2MultiLinkStrongCouplingB17,
        CERTIFIED_D4_WINDOW_BENCHMARKS.su2BalabanWeakFloorOnePercent,
      ],
      analyticWeakCouplingMkBetaDrop: su2Drops.analyticDrop,
      measuredSteadyStateHeatKernelBetaDropAtBetaEight: su2Drops.heatKernelMeanDropStepsOneToThree,
      measuredWilsonPostTransientBetaDropStepsTwoToFourAtBetaEight:
        su2Drops.wilsonPostTransientMeanDropStepsTwoToFour,
      decimationStepsToReachBetaFourWilsonFp: su2Beta4WilsonFp,
      decimationStepsToReachBetaFourWilsonKp: su2Beta4WilsonKp,
      decimationStepsToReachBetaEightWilsonFp: su2Beta8WilsonFp,
      decimationStepsToReachBetaEightWilsonKp: su2Beta8WilsonKp,
      decimationStepsToReachBetaEightHeatKernelFp: su2Beta8HkFp,
      decimationStepsToReachBetaEightHeatKernelKp: su2Beta8HkKp,
      decimationStepsToReachBalabanFloorWilsonFp: countBalabanStepsMatchedAtBetaEight(
        CERTIFIED_D4_WINDOW_BENCHMARKS.su2BalabanWeakFloorOnePercent,
        su2Drops.analyticDrop,
        su2Beta8WilsonFp,
      ),
      decimationStepsToReachBalabanFloorWilsonKp: countBalabanStepsMatchedAtBetaEight(
        CERTIFIED_D4_WINDOW_BENCHMARKS.su2BalabanWeakFloorOnePercent,
        su2Drops.analyticDrop,
        su2Beta8WilsonKp,
      ),
      decimationStepsToReachBalabanFloorHeatKernelHandoverFp: countBalabanStepsMatchedAtBetaEight(
        CERTIFIED_D4_WINDOW_BENCHMARKS.su2BalabanWeakFloorOnePercent,
        su2Drops.analyticDrop,
        su2Beta8HkFp,
      ),
    },
    {
      groupName: 'su3',
      groupLabel: 'SU(3) on 4D D_4',
      strictZeroStepWilsonSingleL8Kp: su3Wil0.betaEffectiveReachSinglePlaquetteKp,
      strictZeroStepWilsonSingleL8Fp: su3Wil0.betaEffectiveReachSinglePlaquetteFp,
      strictZeroStepWilsonMultiEdgeKp: su3Wil0.betaEffectiveReachMultiPlaquetteEdgeKp,
      strictZeroStepWilsonMultiEdgeFp: su3Wil0.betaEffectiveReachMultiPlaquetteEdgeFp,
      strictZeroStepHeatKernelMultiEdgeFp: su3Hk0.betaEffectiveReachMultiPlaquetteEdgeFp,
      strictZeroStepMixedNegAdjointMultiEdgeFp: su3Mix0.betaEffectiveReachMultiPlaquetteEdgeFp,
      fundamentalRatioUAtZeroStepWilsonMultiFp: evaluateSu3WilsonBarsGreenAnalytic(
        su3Wil0.betaEffectiveReachMultiPlaquetteEdgeFp,
      ).fundamentalRatioU,
      fundamentalRatioUAtZeroStepHeatKernelMultiFp: Math.exp(
        -4.0 / su3Hk0.betaEffectiveReachMultiPlaquetteEdgeFp,
      ),
      certifiedMultiLinkD4BenchmarkB17: CERTIFIED_D4_WINDOW_BENCHMARKS.su3MultiLinkStrongCouplingB17,
      balabanWeakFloorOnePercent: CERTIFIED_D4_WINDOW_BENCHMARKS.su3BalabanWeakFloorOnePercent,
      balabanWeakFloorTenPercent: CERTIFIED_D4_WINDOW_BENCHMARKS.su3BalabanWeakFloorTenPercent,
      openCrossoverWindowRigorousExactFp: [
        su3Wil0.betaEffectiveReachMultiPlaquetteEdgeFp,
        CERTIFIED_D4_WINDOW_BENCHMARKS.su3BalabanWeakFloorOnePercent,
      ],
      openCrossoverWindowCertifiedB17: [
        CERTIFIED_D4_WINDOW_BENCHMARKS.su3MultiLinkStrongCouplingB17,
        CERTIFIED_D4_WINDOW_BENCHMARKS.su3BalabanWeakFloorOnePercent,
      ],
      analyticWeakCouplingMkBetaDrop: su3Drops.analyticDrop,
      measuredSteadyStateHeatKernelBetaDropAtBetaEight: su3Drops.heatKernelMeanDropStepsOneToThree,
      measuredWilsonPostTransientBetaDropStepsTwoToFourAtBetaEight:
        su3Drops.wilsonPostTransientMeanDropStepsTwoToFour,
      decimationStepsToReachBetaFourWilsonFp: su3Beta4WilsonFp,
      decimationStepsToReachBetaFourWilsonKp: su3Beta4WilsonKp,
      decimationStepsToReachBetaEightWilsonFp: su3Beta8WilsonFp,
      decimationStepsToReachBetaEightWilsonKp: su3Beta8WilsonKp,
      decimationStepsToReachBetaEightHeatKernelFp: su3Beta8HkFp,
      decimationStepsToReachBetaEightHeatKernelKp: su3Beta8HkKp,
      decimationStepsToReachBalabanFloorWilsonFp: countBalabanStepsMatchedAtBetaEight(
        CERTIFIED_D4_WINDOW_BENCHMARKS.su3BalabanWeakFloorOnePercent,
        su3Drops.analyticDrop,
        su3Beta8WilsonFp,
      ),
      decimationStepsToReachBalabanFloorWilsonKp: countBalabanStepsMatchedAtBetaEight(
        CERTIFIED_D4_WINDOW_BENCHMARKS.su3BalabanWeakFloorOnePercent,
        su3Drops.analyticDrop,
        su3Beta8WilsonKp,
      ),
      decimationStepsToReachBalabanFloorHeatKernelHandoverFp: countBalabanStepsMatchedAtBetaEight(
        CERTIFIED_D4_WINDOW_BENCHMARKS.su3BalabanWeakFloorOnePercent,
        su3Drops.analyticDrop,
        su3Beta8HkFp,
      ),
    },
  ]

  return {
    dualMethodCrossChecks: {
      su2MixedQuadratureVsAnalyticBesselMaxError: su2MixedMaxError,
      su3WilsonQuadratureVsBarsGreenMaxError: su3WilsonBarsGreenMaxError,
      su3MixedGrid72Vs88MaxError: su3MixedGridMaxError,
      su3MildNegAdjointBetaFourMinimumCharacterGrid72: su3MildBetaFourGrid72.minimumCharacterRatio,
      su3MildNegAdjointBetaFourMinimumCharacterGrid88: su3MildBetaFourGrid88.minimumCharacterRatio,
      su3MildNegAdjointBetaFourMinimumCharacterRelativeDifference,
      su2HeatKernelVsWilsonAsymptoticRatioAtBeta24: su2HkBeta24 / su2WilsonBeta24,
      su3HeatKernelVsWilsonAsymptoticRatioAtBeta30: su3HkBeta30 / su3WilsonBeta30,
    },
    actionComparisonTable,
    positiveAdjointCenterPeakControl: {
      su2PositiveAdjointCenterPeakExceedsWilson:
        su2Pos3.centerPeakRatioWCenterOverWIdentity > su2Wil3.centerPeakRatioWCenterOverWIdentity,
      su3PositiveAdjointCenterPeakExceedsWilson:
        su3Pos4.centerPeakRatioWCenterOverWIdentity > su3Wil4.centerPeakRatioWCenterOverWIdentity,
      su2PositiveAdjointAdjointExceedsFundamental:
        su2Pos3.adjointRatioU > su2Pos3.fundamentalRatioU,
      su3PositiveAdjointAdjointExceedsFundamental:
        su3Pos4.adjointRatioU > su3Pos4.fundamentalRatioU,
    },
    ferromagneticNegativeAdjointControl: {
      su2BetaEffective: su2FerroNeg.betaEffective,
      su3BetaEffective: su3FerroNeg.betaEffective,
      su2AdjointRatioU: su2FerroNeg.adjointRatioU,
      su3AdjointRatioU: su3FerroNeg.adjointRatioU,
      su2MinCharacterNegative: su2FerroNeg.minimumCharacterRatio < -1e-4,
      su3MinCharacterNegative: su3FerroNeg.minimumCharacterRatio < -1e-4,
    },
    overNegativeAdjointNonPositivityControl: {
      su2MinCharacterNegative: su2OverNeg.minimumCharacterRatio < -1e-4,
      su3MinCharacterNegative: su3OverNeg.minimumCharacterRatio < -1e-4,
      su2NegativeAdjointRatio: su2OverNeg.adjointRatioU,
      su3NegativeAdjointRatio: su3OverNeg.adjointRatioU,
    },
    decimationBridgeTable,
    crossoverWindowSummaries,
  }
}

// =================================================================================================
// SECTION 4. FULL LABORATORY RUNNER AND EXPLICIT PARAMETER / REGULATOR DISCLOSURE
// =================================================================================================

export interface ParameterAndRegulatorDisclosure {
  readonly regulatorsAndTolerances: readonly string[]
  readonly experiment1ParameterCounts: readonly {
    readonly modelLabel: string
    readonly kContinuous: number
    readonly kDiscrete: number
    readonly independentObservablesCompared: number
  }[]
  readonly experiment2ParameterCounts: {
    readonly kContinuous: number
    readonly kDiscrete: number
    readonly note: string
  }
  readonly experiment3ParameterCounts: {
    readonly kContinuous: number
    readonly kDiscrete: number
    readonly note: string
  }
}

export interface SoftWallAndFpPolymerBridgeLabResult {
  readonly experiment1: Experiment1SoftWallResult
  readonly experiment2: Experiment2ConflictGraphResult
  readonly experiment3: Experiment3MixedAndDecimationResult
  readonly disclosure: ParameterAndRegulatorDisclosure
  readonly geometryConstantsCheck: {
    readonly phi: number
    readonly warpContractionW: number
    readonly cellStepD: number
    readonly coshCellStepD: number
    readonly gaussLegendreCheckNodeCount: number
  }
}

export function runSoftWallDilatonAndFpPolymerBridgeLab(): SoftWallAndFpPolymerBridgeLabResult {
  // Build shared deterministic compact-group harmonic contexts (SU(2) 192 nodes, SU(3) 72x72 nodes, p + q <= 14)
  const su2Context = buildSu2HarmonicContext(48, 192)
  const su3Context = buildSu3HarmonicContext(14, 72)
  const glCheck = buildGaussLegendreRule(32)

  const experiment1 = runExperiment1SoftWallGlueballs()
  const experiment2 = runExperiment2D4ConflictGraphAndFp(su2Context, su3Context)
  const experiment3 = runExperiment3MixedActionAndDecimationBridge(
    su2Context,
    su3Context,
    experiment2.edgeConflictGraphD4,
  )

  const disclosure: ParameterAndRegulatorDisclosure = {
    regulatorsAndTolerances: [
      'Experiment 1 uniform-z FD cutoff z_max = 9.0, grids N_z in {120, 240, 480}, Sturm bisection tol = 1e-14',
      'Experiment 1 Langer u=ln(z) 4th-order Cooley Numerov shooting u in [-7.0, 2.2] ([-12.0, 2.2] for nu=0), N_u in {960, 1400}, tol = 1e-13',
      'Experiment 1 hard-wall control c = 0 Dirichlet z_IR = 1.0 (N_z = 480) + unrescaled SU(3) RG hard-wall y_IR = 45 (12 subdiv/shell)',
      'Experiment 2 exact integer D_4 minimal vectors (24) and Z^4 unit squares; exact tree tail R(z) - sum_{m<=5} r_m z^m; Newton + golden tol = 1e-15',
      'Experiment 3 Gauss-Legendre Weyl quadrature: SU(2) 192 nodes (j <= 24), SU(3) 72x72 (p + q <= 14, 120 irreps) cross-checked vs 88x88 and exact Bessel/Bars-Green',
    ],
    experiment1ParameterCounts: [
      {
        modelLabel: 'Minimal KKSS soft-wall (uniform e^{-cz^2}, Delta=4) dimensionless ratios',
        kContinuous: 0,
        kDiscrete: 0,
        independentObservablesCompared: 4,
      },
      {
        modelLabel: 'BF-bound scalar split (nu_0=0, nu_2=2, uniform e^{-cz^2}) dimensionless ratios',
        kContinuous: 0,
        kDiscrete: 1,
        independentObservablesCompared: 4,
      },
      {
        modelLabel: 'Dilaton-sign split (p_0=-1 scalar, p_2=+1 graviton) dimensionless ratios',
        kContinuous: 0,
        kDiscrete: 2,
        independentObservablesCompared: 4,
      },
      {
        modelLabel: 'Backreacted dilaton curvature shift (p_0 calibrated to 2++/0++=1.44)',
        kContinuous: 1,
        kDiscrete: 0,
        independentObservablesCompared: 4,
      },
      {
        modelLabel: 'Discrete {3,3,3,4,3} metric modulation (epsilon_cell in {0.05, 0.15, 0.30})',
        kContinuous: 1,
        kDiscrete: 2,
        independentObservablesCompared: 4,
      },
    ],
    experiment2ParameterCounts: {
      kContinuous: 0,
      kDiscrete: 0,
      note: 'Zero fitted parameters: all D_4 and Z^4 conflict polynomials, convergence radii, and Wilson beta thresholds follow deductively from integer lattice geometry and Haar measure',
    },
    experiment3ParameterCounts: {
      kContinuous: 1,
      kDiscrete: 2,
      note: 'Mixed action sweeps 1 continuous adjoint-to-fundamental ratio alpha_neg (and negative-control ratios) across 2 discrete lattice gauge groups (SU(2), SU(3)) and 3 action families',
    },
  }

  return {
    experiment1,
    experiment2,
    experiment3,
    disclosure,
    geometryConstantsCheck: {
      phi: GOLDEN_RATIO_PHI,
      warpContractionW: WARP_CONTRACTION_W,
      cellStepD: ADS5_CELL_STEP_D,
      coshCellStepD: Math.cosh(ADS5_CELL_STEP_D),
      gaussLegendreCheckNodeCount: glCheck.nodeCount,
    },
  }
}
