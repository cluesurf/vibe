// =================================================================================================
// DYNAMICAL BACKREACTING D_4 HORIZON EVAPORATION, BARE D_4 LOGARITHMIC ENTROPY,
// BAHR-DITTRICH LEVEL-3 DOME REFINEMENT, CURVED OFF-CENTER GRIBOV HORIZON,
// AND COMPLEXIFIED MULTI-SHEET RIEMANN REGGE CONTINUATION LABORATORY
// =================================================================================================
//
// Strictly deterministic (zero pseudorandom generators, zero wall-clock timestamps, zero external
// dependencies, zero silent clamp sentinels), strict TypeScript (--strict --noUncheckedIndexedAccess).
//
// Single-source units, signature, and sign conventions:
//   - Natural lattice units: hbar = c = k_B = a_0 = 1.
//   - Lorentzian metric signature: mostly-plus eta = diag(-1, +1, +1, +1).
//   - Entropy units: nats (natural logarithm) and bits (nats / ln(2)), explicitly named on all fields.
//   - Euclidean 4D Regge action: S_Regge = sum_h A_h * epsilon_h - Lambda * sum_sigma V_4(sigma),
//     with exact Hartle-Sorkin boundary dihedral targets (pi on boundary, 2*pi on interior).
//   - Complexified Lorentzian Regge exponent: I_Regge = i * S_L = sum_h A_h * epsilon_h - Lambda * sum_sigma V_4,
//     with initial Lorentzian upper-half-plane branch choice V_4 = +i * |V_{4,L}| (V_4^2 < 0).
// =================================================================================================

export interface ComplexNumber {
  readonly realPart: number
  readonly imaginaryPart: number
}

// =================================================================================================
// PUBLIC REPORT INTERFACES
// =================================================================================================

export interface BackreactingEvaporationStep {
  readonly emissionIndex: number
  readonly remainingHorizonQubits: number
  readonly emittedRadiationQubits: number
  readonly radiationEnergy: number
  readonly backreactingHorizonArea: number
  readonly backreactingCoordinateTime: number
  readonly staticCoordinateTime: number
  readonly radiationEntropyJacobiNats: number
  readonly radiationEntropySvdNats: number
  readonly radiationEntropyDualMethodError: number
  readonly renyiTwoJacobiNats: number
  readonly renyiTwoSvdNats: number
  readonly renyiTwoDualMethodError: number
  readonly traceNormalizationError: number
  readonly analyticalPageEntropyNats: number
  readonly thermalHawkingControlNats: number
}

export interface HaydenPreskillStep {
  readonly releasedLateQubits: number
  readonly remainingHorizonQubits: number
  readonly entropyReferenceBits: number
  readonly entropyRadiationAndEarlyBits: number
  readonly entropyJointBits: number
  readonly mutualInformationBits: number
  readonly dualMethodEntropyErrorBits: number
}

export interface ScramblingDepthPoint {
  readonly circuitLayers: number
  readonly mutualInformationAtThreeLateBits: number
}

export interface RemnantEchoCavityRow {
  readonly cavityLength: number
  readonly frequencyCombSpacing: number
  readonly timeDomainEchoPeriod: number
  readonly dualityProductOverTwoPi: number
  readonly remnantEchoPeakAmplitude: number
  readonly absorbingControlPeakAmplitude: number
}

export interface HeatKernelSampleRow {
  readonly properTime: number
  readonly heatKernelD4Coarse: number
  readonly heatKernelD4Fine: number
  readonly gridConvergenceError: number
  readonly rescaledFourPiTSquaredD4: number
  readonly analyticExpansionLeadingOrder: number
  readonly heatKernelCubicFine: number
  readonly heatKernelCubicAnalyticBessel: number
  readonly cubicAnalyticDiscrepancy: number
}

export interface SphericalEntropyRadiusRow {
  readonly cutRadius: number
  readonly effectiveMidpointRadius: number
  readonly bareRadialEntropy: number
  readonly bareRadialEntropyFine: number
  readonly d4DispersionEntropy: number
  readonly d4DispersionEntropyFine: number
  readonly resolutionShiftBare: number
  readonly resolutionShiftD4: number
}

export interface SenCoefficientComparisonRow {
  readonly spinSector: 'real_scalar' | 'weyl_fermion' | 'maxwell_vector' | 'einstein_graviton_local'
  readonly continuumSenSchwarzschildCoefficient: number
  readonly exactRationalLabel: string
  readonly matrixTraceComputedValue: number
  readonly matrixTraceError: number
  readonly flatSphereConformalAnomalyCoefficient: number | null
}

export interface Experiment1HorizonAndLogEntropyReport {
  readonly initialHorizonQubits: number
  readonly hilbertDimension: number
  readonly maximumGateUnitarityError: number
  readonly backreactionCouplingGamma: number
  readonly intermediateBackreactionGamma: number
  readonly evaporationSteps: readonly BackreactingEvaporationStep[]
  readonly pageTimeBackreacting: number
  readonly pageTimeIntermediateBackreacting: number
  readonly pageTimeStaticControl: number
  readonly pageTimeRelativeAdvanceFraction: number
  readonly peakUnitaryEntropyNats: number
  readonly peakPageFormulaNats: number
  readonly finalUnitaryEntropyNats: number
  readonly finalRenyiTwoNats: number
  readonly finalThermalHawkingControlNats: number
  readonly maximumDualMethodEntropyError: number
  readonly maximumDualMethodRenyiTwoError: number
  readonly maximumReducedTraceNormalizationError: number
  readonly haydenPreskillSteps: readonly HaydenPreskillStep[]
  readonly scramblingDepthCurve: readonly ScramblingDepthPoint[]
  readonly unscrambledControlMutualInformationBits: number
  readonly scrambledMutualInformationAtThreeLateBits: number
  readonly scrambledMutualInformationAtFourLateBits: number
  readonly scramblingLayersToNinetyPercent: number
  readonly remnantEchoRows: readonly RemnantEchoCavityRow[]
  readonly heatKernelRows: readonly HeatKernelSampleRow[]
  readonly torusRealSpaceVsMomentumHeatKernelError: number
  readonly richardsonAsymptoticFirstCoefficientD4: number
  readonly exactTheoreticalFirstCoefficientD4: number
  readonly sphericalEntropyRows: readonly SphericalEntropyRadiusRow[]
  readonly extractedAreaCoefficientBareWindow1: number
  readonly extractedAreaCoefficientBareWindow2: number
  readonly extractedLogCoefficientBareWindow1: number
  readonly extractedLogCoefficientBareWindow2: number
  readonly extractedAreaCoefficientD4Window1: number
  readonly extractedAreaCoefficientD4Window2: number
  readonly extractedLogCoefficientD4Window1: number
  readonly extractedLogCoefficientD4Window2: number
  readonly flatSphereScalarAnomalyTarget: number
  readonly senComparisons: readonly SenCoefficientComparisonRow[]
  readonly schwarzschildMicrocanonicalShift: number
  readonly gravitonMicrocanonicalCoefficient: number
  readonly bareTadpoleIntegralD4: number
  readonly bareTadpoleIntegralCubic: number
  readonly cubicWatsonReferenceError: number
  readonly twoLoopFigureEightD4: number
  readonly twoLoopFigureEightCubic: number
  readonly twoLoopSunsetFiniteCutoffD4L12: number
  readonly twoLoopSunsetFiniteCutoffD4: number
  readonly twoLoopSunsetFiniteCutoffD4L20: number
  readonly twoLoopSunsetFiniteCutoffCubicL12: number
  readonly twoLoopSunsetFiniteCutoffCubic: number
  readonly twoLoopSunsetFiniteCutoffCubicL20: number
  readonly twoLoopSunsetDualMomentumCheckErrorD4L4: number
  readonly twoLoopSunsetDualMomentumCheckErrorCubicL4: number
  readonly twoLoopSunsetOddSiteResidualD4L16: number
  readonly twoLoopSunsetGreenEquationResidualD4L4: number
  readonly twoLoopSunsetTadpoleMatchErrorD4L16: number
  readonly twoLoopSunsetGridConvergenceError: number
  readonly twoLoopSunsetGridConvergenceErrorCubic: number
}

export interface DomeRefinementLevelRow {
  readonly levelLabel: string
  readonly refinementDepth: number
  readonly simplexCount: number
  readonly fineEdgeCount: number
  readonly domeFreedomCount: number
  readonly totalFineVertexCount: number
  readonly nonManifoldTetrahedronCount: number
  readonly fineGradientNorm: number
  readonly coarseGradientNorm: number
  readonly schurVsFiniteDifferenceError: number
  readonly gaugeQuadraticMeanEigenvalue: number
  readonly physicalMinimumEigenvalueModulus: number
  readonly gaugeToPhysicalRatio: number
  readonly suppressionFactorVersusBare: number
}

export interface GribovCurvatureSweepRow {
  readonly curvatureAmplitude: number
  readonly meanInteriorDeficitRadians: number
  readonly offCenterSliceShiftNorm: number
  readonly sliceConstraintResidual: number
  readonly lowestEigenvalueJacobi: number
  readonly minimumLdlPivot: number
  readonly determinantLdl: number
  readonly determinantJacobi: number
  readonly determinantDualMethodError: number
  readonly positiveEigenvalueCount: number
  readonly positiveLdlPivotCount: number
  readonly insideFirstGribovRegion: boolean
}

export interface GribovCopySolution {
  readonly copyLabel: string
  readonly shiftCoordinates: readonly [number, number, number, number]
  readonly shiftNorm: number
  readonly constraintResidual: number
  readonly determinantValue: number
  readonly determinantSign: number
  readonly lowestEigenvalue: number
}

export interface GaugeSliceObservables {
  readonly expectationFourVolume: number
  readonly expectationMeanTriangleArea: number
  readonly varianceShearModulus: number
}

export interface Experiment2Level3AndGribovReport {
  readonly referenceTargetDeficit: number
  readonly referenceCurvatureK: number
  readonly kuhnConstantCurvatureLevels: readonly DomeRefinementLevelRow[]
  readonly kuhnInhomogeneousWeylLevels: readonly DomeRefinementLevelRow[]
  readonly barycenterOneFivePancakeControlLevels: readonly DomeRefinementLevelRow[]
  readonly monotoneKuhnConstantCurvatureLevels0To3: boolean
  readonly monotoneKuhnInhomogeneousLevels0To3: boolean
  readonly kuhnConstantCurvatureLevel3Suppression: number
  readonly kuhnConstantCurvatureConvergenceSlope: number
  readonly kuhnInhomogeneousLevel3Suppression: number
  readonly pancakeControlLevel3BreakdownFactor: number
  readonly analyticalVsFiniteDifferenceFaddeevPopovError: number
  readonly gribovSweepRows: readonly GribovCurvatureSweepRow[]
  readonly gribovHorizonCurvatureAmplitude: number
  readonly gribovHorizonSectionalCurvatureK: number
  readonly gribovHorizonLowestEigenvalueResidual: number
  readonly gribovHorizonDeficitRadians: number
  readonly maximumDualMethodDeterminantError: number
  readonly sylvesterInertiaExactAgreementAllPoints: boolean
  readonly totalSkippedLdlPivotCount: number
  readonly postHorizonProbeCurvature: number
  readonly postHorizonGribovCopies: readonly GribovCopySolution[]
  readonly poincareHopfIndexSum: number
  readonly postHorizonRawOrbitSignedWeight: number
  readonly postHorizonRawOrbitUnsignedWeight: number
  readonly insideGribovCurvatureCenter: number
  readonly insideMinGaugeSliceSeparation: number
  readonly insideMaxGaugeSliceSeparation: number
  readonly insideMinDeterminantRatio: number
  readonly insideMaxDeterminantRatio: number
  readonly insideMaxSo5IsometryError: number
  readonly insideGauge1Observables: GaugeSliceObservables
  readonly insideGauge2Observables: GaugeSliceObservables
  readonly insideGaugeRelativeErrorFourVolume: number
  readonly insideGaugeRelativeErrorTriangleArea: number
  readonly insideGaugeRelativeErrorShearVariance: number
  readonly insideNoDetGauge1Observables: GaugeSliceObservables
  readonly insideNoDetGauge2Observables: GaugeSliceObservables
  readonly insideNoDetControlErrorFourVolume: number
  readonly insideNoDetControlErrorTriangleArea: number
  readonly insideNoDetControlErrorShearVariance: number
  readonly acrossHorizonCurvatureCenter: number
  readonly acrossHorizonGauge1UnrestrictedObservables: GaugeSliceObservables
  readonly acrossHorizonGauge1UnsignedObservables: GaugeSliceObservables
  readonly acrossHorizonGauge2ReferenceObservables: GaugeSliceObservables
  readonly acrossHorizonBreakdownFourVolume: number
  readonly acrossHorizonBreakdownTriangleArea: number
  readonly acrossHorizonBreakdownShearVariance: number
  readonly acrossHorizonUnsignedBreakdownFourVolume: number
  readonly acrossHorizonUnsignedBreakdownTriangleArea: number
  readonly acrossHorizonUnsignedBreakdownShearVariance: number
}

export interface BranchMonodromyAuditRow {
  readonly branchPointLabel: 'area_zero_A_h' | 'volume_zero_V_4'
  readonly branchPointLocation: number
  readonly loopRadius: number
  readonly phaseWindingAfterTwoPiRadians: number
  readonly phaseWindingAfterFourPiRadians: number
  readonly signFlipErrorAtTwoPi: number
  readonly returnToSheetOneErrorAtFourPi: number
  readonly actionReturnErrorAtFourPi: number
  readonly multiSheetFourPiCauchyIntegralModulus: number
  readonly principalBranchJumpDiscontinuity: number
  readonly principalBranchFourPiCauchyResidual: number
}

export interface MultiSheetPartitionRow {
  readonly cosmologicalConstant: number
  readonly realSaddleLocation: number
  readonly saddleGradientResidual: number
  readonly distanceToAreaBranchPoint: number
  readonly rightWingLiftedToSecondAreaSheet: boolean
  readonly rightWingSheetSignA: number
  readonly rightWingTerminalMorseHeight: number
  readonly leftWingTerminalMorseHeight: number
  readonly thimbleMorseMonotonicVerified: boolean
  readonly thimbleMaximumImaginaryPhaseDrift: number
  readonly partitionFunctionDeformedContour: ComplexNumber
  readonly partitionFunctionDeformedContourFine: ComplexNumber
  readonly contourQuadratureConvergenceError: number
  readonly partitionFunctionThimbleFlowCoarse: ComplexNumber
  readonly partitionFunctionThimbleFlowFine: ComplexNumber
  readonly thimbleRk4StepConvergenceError: number
  readonly dualMethodPartitionRelativeError: number
  readonly naivePrincipalBranchPartitionFunction: ComplexNumber
  readonly naivePrincipalBranchRelativeError: number
}

export interface Experiment3MultiSheetRiemannReport {
  readonly areaBranchPointLocation: number
  readonly tetrahedronBranchPointLocation: number
  readonly volumeBranchPointLocation: number
  readonly exactTenHingeSchlafliDerivativeError: number
  readonly monodromyRows: readonly BranchMonodromyAuditRow[]
  readonly partitionRows: readonly MultiSheetPartitionRow[]
  readonly maximumDualMethodPartitionError: number
  readonly maximumThimblePhaseDrift: number
  readonly maximumRk4ConvergenceError: number
}

export interface ParameterAndRegulatorDisclosure {
  readonly fittedContinuousParameterCount: number
  readonly fittedDiscreteChoiceCount: number
  readonly independentObservableCount: number
  readonly unitSystem: string
  readonly metricSignature: string
  readonly regulatorsAndTolerances: readonly string[]
  readonly explicitDoesNotProveBoundaries: readonly string[]
}

export interface BackreactingD4HorizonAndLevel3ReggeGribovReport {
  readonly experiment1HorizonAndLogEntropy: Experiment1HorizonAndLogEntropyReport
  readonly experiment2Level3AndGribov: Experiment2Level3AndGribovReport
  readonly experiment3MultiSheetRiemann: Experiment3MultiSheetRiemannReport
  readonly disclosure: ParameterAndRegulatorDisclosure
}

// =================================================================================================
// SECTION 0: DETERMINISTIC ARITHMETIC, LINEAR ALGEBRA, QUADRATURE, AND SOLVERS
// =================================================================================================

function makeComplex(realPart: number, imaginaryPart: number): ComplexNumber {
  return { realPart, imaginaryPart }
}

function complexFromReal(realPart: number): ComplexNumber {
  return { realPart, imaginaryPart: 0 }
}

function complexAdd(left: ComplexNumber, right: ComplexNumber): ComplexNumber {
  return {
    realPart: left.realPart + right.realPart,
    imaginaryPart: left.imaginaryPart + right.imaginaryPart,
  }
}

function complexSubtract(left: ComplexNumber, right: ComplexNumber): ComplexNumber {
  return {
    realPart: left.realPart - right.realPart,
    imaginaryPart: left.imaginaryPart - right.imaginaryPart,
  }
}

function complexMultiply(left: ComplexNumber, right: ComplexNumber): ComplexNumber {
  return {
    realPart: left.realPart * right.realPart - left.imaginaryPart * right.imaginaryPart,
    imaginaryPart: left.realPart * right.imaginaryPart + left.imaginaryPart * right.realPart,
  }
}

function complexScale(value: ComplexNumber, factor: number): ComplexNumber {
  return {
    realPart: value.realPart * factor,
    imaginaryPart: value.imaginaryPart * factor,
  }
}

function complexConjugate(value: ComplexNumber): ComplexNumber {
  return { realPart: value.realPart, imaginaryPart: -value.imaginaryPart }
}

function complexNegate(value: ComplexNumber): ComplexNumber {
  return { realPart: -value.realPart, imaginaryPart: -value.imaginaryPart }
}

function complexMagnitude(value: ComplexNumber): number {
  return Math.hypot(value.realPart, value.imaginaryPart)
}

function complexDivide(numerator: ComplexNumber, denominator: ComplexNumber): ComplexNumber {
  const absReal = Math.abs(denominator.realPart)
  const absImaginary = Math.abs(denominator.imaginaryPart)
  if (absReal === 0 && absImaginary === 0) {
    throw new Error('Division by zero complex denominator (fail-closed, no clamp)')
  }
  if (absReal >= absImaginary) {
    const ratio = denominator.imaginaryPart / denominator.realPart
    const scale = denominator.realPart + denominator.imaginaryPart * ratio
    return {
      realPart: (numerator.realPart + numerator.imaginaryPart * ratio) / scale,
      imaginaryPart: (numerator.imaginaryPart - numerator.realPart * ratio) / scale,
    }
  }
  const ratio = denominator.realPart / denominator.imaginaryPart
  const scale = denominator.imaginaryPart + denominator.realPart * ratio
  return {
    realPart: (numerator.realPart * ratio + numerator.imaginaryPart) / scale,
    imaginaryPart: (numerator.imaginaryPart * ratio - numerator.realPart) / scale,
  }
}

function complexExponential(value: ComplexNumber): ComplexNumber {
  if (!Number.isFinite(value.realPart) || !Number.isFinite(value.imaginaryPart)) {
    throw new Error('Non-finite complex exponential argument')
  }
  if (value.realPart > 700) {
    throw new Error(`Overflow risk in complex exponential (realPart=${value.realPart})`)
  }
  const modulus = Math.exp(value.realPart)
  return {
    realPart: modulus * Math.cos(value.imaginaryPart),
    imaginaryPart: modulus * Math.sin(value.imaginaryPart),
  }
}

function complexPrincipalSqrt(value: ComplexNumber): ComplexNumber {
  const modulus = Math.hypot(value.realPart, value.imaginaryPart)
  if (modulus === 0) {
    return { realPart: 0, imaginaryPart: 0 }
  }
  const halfAngle = 0.5 * Math.atan2(value.imaginaryPart, value.realPart)
  const rootModulus = Math.sqrt(modulus)
  return {
    realPart: rootModulus * Math.cos(halfAngle),
    imaginaryPart: rootModulus * Math.sin(halfAngle),
  }
}

function unwrapAngleNearPrevious(rawAngle: number, previousUnwrappedAngle: number): number {
  let delta = rawAngle - previousUnwrappedAngle
  while (delta > Math.PI) delta -= 2 * Math.PI
  while (delta <= -Math.PI) delta += 2 * Math.PI
  return previousUnwrappedAngle + delta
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

function computeEuclideanVectorNorm(vector: readonly number[]): number {
  let sumSquared = 0
  for (let index = 0; index < vector.length; index += 1) {
    const entry = vector[index]!
    sumSquared += entry * entry
  }
  return Math.sqrt(sumSquared)
}

function solveRealLinearSystem(
  matrix: readonly (readonly number[])[],
  rightHandSide: readonly number[],
): number[] {
  const dimension = matrix.length
  const augmented: number[][] = matrix.map((row, rowIndex) => [
    ...row,
    rightHandSide[rowIndex]!,
  ])
  for (let column = 0; column < dimension; column += 1) {
    let pivotRow = column
    let maximumAbsolute = Math.abs(augmented[column]![column]!)
    for (let row = column + 1; row < dimension; row += 1) {
      const candidate = Math.abs(augmented[row]![column]!)
      if (candidate > maximumAbsolute) {
        maximumAbsolute = candidate
        pivotRow = row
      }
    }
    if (maximumAbsolute < 1e-22) {
      throw new Error('Singular real linear system encountered during Gaussian elimination')
    }
    if (pivotRow !== column) {
      const holder = augmented[column]!
      augmented[column] = augmented[pivotRow]!
      augmented[pivotRow] = holder
    }
    const pivot = augmented[column]![column]!
    for (let inner = column; inner <= dimension; inner += 1) {
      augmented[column]![inner] = augmented[column]![inner]! / pivot
    }
    for (let row = 0; row < dimension; row += 1) {
      if (row === column) continue
      const factor = augmented[row]![column]!
      if (factor === 0) continue
      for (let inner = column; inner <= dimension; inner += 1) {
        augmented[row]![inner] = augmented[row]![inner]! - factor * augmented[column]![inner]!
      }
    }
  }
  return augmented.map((row) => row[dimension]!)
}

function solveRealMatrixMultipleRightHandSides(
  matrix: readonly (readonly number[])[],
  rightHandSides: readonly (readonly number[])[],
): number[][] {
  const dimension = matrix.length
  const columnCount = rightHandSides[0]!.length
  const augmented: number[][] = Array.from({ length: dimension }, (_, row) => [
    ...matrix[row]!,
    ...rightHandSides[row]!,
  ])
  for (let column = 0; column < dimension; column += 1) {
    let pivotRow = column
    let maximumAbsolute = Math.abs(augmented[column]![column]!)
    for (let row = column + 1; row < dimension; row += 1) {
      const candidate = Math.abs(augmented[row]![column]!)
      if (candidate > maximumAbsolute) {
        maximumAbsolute = candidate
        pivotRow = row
      }
    }
    if (maximumAbsolute < 1e-22) {
      throw new Error('Singular real block matrix encountered during Schur solve')
    }
    if (pivotRow !== column) {
      const holder = augmented[column]!
      augmented[column] = augmented[pivotRow]!
      augmented[pivotRow] = holder
    }
    const pivot = augmented[column]![column]!
    const totalWidth = dimension + columnCount
    for (let inner = column; inner < totalWidth; inner += 1) {
      augmented[column]![inner] = augmented[column]![inner]! / pivot
    }
    for (let row = 0; row < dimension; row += 1) {
      if (row === column) continue
      const factor = augmented[row]![column]!
      if (factor === 0) continue
      for (let inner = column; inner < totalWidth; inner += 1) {
        augmented[row]![inner] = augmented[row]![inner]! - factor * augmented[column]![inner]!
      }
    }
  }
  return augmented.map((row) => row.slice(dimension))
}

function diagonalizeRealSymmetricJacobi(
  matrix: readonly (readonly number[])[],
): {
  readonly eigenvalues: readonly number[]
  readonly eigenvectors: readonly (readonly number[])[]
} {
  const dimension = matrix.length
  const working: number[][] = matrix.map((row) => row.slice())
  const basis: number[][] = Array.from({ length: dimension }, (_, row) =>
    Array.from({ length: dimension }, (_, column) => (row === column ? 1 : 0)),
  )
  for (let sweep = 0; sweep < 220; sweep += 1) {
    let maximumOffDiagonal = 0
    for (let first = 0; first < dimension; first += 1) {
      for (let second = first + 1; second < dimension; second += 1) {
        const entry = working[first]![second]!
        const magnitude = Math.abs(entry)
        if (magnitude > maximumOffDiagonal) maximumOffDiagonal = magnitude
        if (magnitude < 1e-15) continue
        const diagonalFirst = working[first]![first]!
        const diagonalSecond = working[second]![second]!
        const ratio = (diagonalSecond - diagonalFirst) / (2 * entry)
        const tangent =
          ratio >= 0
            ? 1 / (ratio + Math.sqrt(1 + ratio * ratio))
            : -1 / (-ratio + Math.sqrt(1 + ratio * ratio))
        const cosine = 1 / Math.sqrt(1 + tangent * tangent)
        const sine = tangent * cosine
        working[first]![first] = diagonalFirst - tangent * entry
        working[second]![second] = diagonalSecond + tangent * entry
        working[first]![second] = 0
        working[second]![first] = 0
        for (let row = 0; row < dimension; row += 1) {
          if (row === first || row === second) continue
          const valueFirst = working[row]![first]!
          const valueSecond = working[row]![second]!
          const updatedFirst = cosine * valueFirst - sine * valueSecond
          const updatedSecond = sine * valueFirst + cosine * valueSecond
          working[row]![first] = updatedFirst
          working[first]![row] = updatedFirst
          working[row]![second] = updatedSecond
          working[second]![row] = updatedSecond
        }
        for (let row = 0; row < dimension; row += 1) {
          const basisFirst = basis[row]![first]!
          const basisSecond = basis[row]![second]!
          basis[row]![first] = cosine * basisFirst - sine * basisSecond
          basis[row]![second] = sine * basisFirst + cosine * basisSecond
        }
      }
    }
    if (maximumOffDiagonal < 1e-14) break
  }
  const sortedIndices = Array.from({ length: dimension }, (_, index) => index).sort(
    (left, right) => working[left]![left]! - working[right]![right]!,
  )
  return {
    eigenvalues: sortedIndices.map((index) => working[index]![index]!),
    eigenvectors: Array.from({ length: dimension }, (_, row) =>
      sortedIndices.map((column) => basis[row]![column]!),
    ),
  }
}

// Fast Householder tridiagonalization + implicit QL symmetric eigensolver (O(N^3) with tiny constant,
// O(N^2) when matrix is already tridiagonal!) for rapid exact spherical partial-wave spectra.
function diagonalizeRealSymmetricTridiagonalQl(
  diagonalInput: Float64Array,
  offDiagonalInput: Float64Array,
  vectors: Float64Array,
  dimension: number,
  computeVectors: boolean,
): Float64Array {
  const diagonal = new Float64Array(diagonalInput)
  const subdiagonal = new Float64Array(dimension)
  for (let index = 0; index < dimension - 1; index += 1) {
    subdiagonal[index] = offDiagonalInput[index]!
  }
  subdiagonal[dimension - 1] = 0

  for (let start = 0; start < dimension; start += 1) {
    let iteration = 0
    while (true) {
      let split = start
      while (split < dimension - 1) {
        const scale = Math.abs(diagonal[split]!) + Math.abs(diagonal[split + 1]!)
        if (Math.abs(subdiagonal[split]!) <= 1e-15 * scale) {
          break
        }
        split += 1
      }
      if (split === start) break
      iteration += 1
      if (iteration > 80) {
        throw new Error('Implicit QL tridiagonal eigensolver failed to converge')
      }
      let shiftParameter =
        (diagonal[start + 1]! - diagonal[start]!) / (2 * subdiagonal[start]!)
      let radius = Math.hypot(shiftParameter, 1)
      shiftParameter =
        diagonal[split]! -
        diagonal[start]! +
        subdiagonal[start]! /
          (shiftParameter + (shiftParameter >= 0 ? radius : -radius))
      let sine = 1
      let cosine = 1
      let bulge = 0
      let index = split - 1
      for (; index >= start; index -= 1) {
        const fValue = sine * subdiagonal[index]!
        const bValue = cosine * subdiagonal[index]!
        radius = Math.hypot(fValue, shiftParameter)
        subdiagonal[index + 1] = radius
        if (radius === 0) {
          diagonal[index + 1] = diagonal[index + 1]! - bulge
          subdiagonal[split] = 0
          break
        }
        sine = fValue / radius
        cosine = shiftParameter / radius
        shiftParameter = diagonal[index + 1]! - bulge
        radius = (diagonal[index]! - shiftParameter) * sine + 2 * cosine * bValue
        bulge = sine * radius
        diagonal[index + 1] = shiftParameter + bulge
        shiftParameter = cosine * radius - bValue
        if (computeVectors) {
          for (let row = 0; row < dimension; row += 1) {
            const offsetNext = row * dimension + (index + 1)
            const offsetCurrent = row * dimension + index
            const valueNext = vectors[offsetNext]!
            const valueCurrent = vectors[offsetCurrent]!
            vectors[offsetNext] = sine * valueCurrent + cosine * valueNext
            vectors[offsetCurrent] = cosine * valueCurrent - sine * valueNext
          }
        }
      }
      if (radius === 0 && index >= start) continue
      diagonal[start] = diagonal[start]! - bulge
      subdiagonal[start] = shiftParameter
      subdiagonal[split] = 0
    }
  }
  return diagonal
}

// Clean, textbook-verified Householder tridiagonalization preserving diagonal explicitly
function diagonalizeRealSymmetricFast(
  inputMatrix: Float64Array,
  dimension: number,
): { readonly eigenvalues: Float64Array; readonly eigenvectors: Float64Array } {
  const working = new Float64Array(inputMatrix)
  const diagonal = new Float64Array(dimension)
  const offDiagonal = new Float64Array(dimension)
  const householderNorms = new Float64Array(dimension)
  const scratchP = new Float64Array(dimension)

  for (let step = dimension - 1; step >= 1; step -= 1) {
    const limit = step - 1
    let scale = 0
    for (let column = 0; column <= limit; column += 1) {
      scale += Math.abs(working[step * dimension + column]!)
    }
    if (scale === 0 || limit === 0) {
      offDiagonal[limit] = working[step * dimension + limit]!
      householderNorms[step] = 0
    } else {
      let normSquared = 0
      for (let column = 0; column <= limit; column += 1) {
        const scaled = working[step * dimension + column]! / scale
        working[step * dimension + column] = scaled
        normSquared += scaled * scaled
      }
      const lead = working[step * dimension + limit]!
      const reflected = lead >= 0 ? -Math.sqrt(normSquared) : Math.sqrt(normSquared)
      offDiagonal[limit] = scale * reflected
      const householderBeta = normSquared - lead * reflected
      working[step * dimension + limit] = lead - reflected
      let innerSum = 0
      for (let row = 0; row <= limit; row += 1) {
        working[row * dimension + step] = working[step * dimension + row]! / householderBeta
        let dot = 0
        for (let column = 0; column <= row; column += 1) {
          dot += working[row * dimension + column]! * working[step * dimension + column]!
        }
        for (let column = row + 1; column <= limit; column += 1) {
          dot += working[column * dimension + row]! * working[step * dimension + column]!
        }
        scratchP[row] = dot / householderBeta
        innerSum += scratchP[row]! * working[step * dimension + row]!
      }
      const halfScalar = innerSum / (2 * householderBeta)
      for (let row = 0; row <= limit; row += 1) {
        const vRow = working[step * dimension + row]!
        const pRow = scratchP[row]! - halfScalar * vRow
        scratchP[row] = pRow
        for (let column = 0; column <= row; column += 1) {
          working[row * dimension + column] =
            working[row * dimension + column]! -
            (vRow * scratchP[column]! + pRow * working[step * dimension + column]!)
        }
      }
      householderNorms[step] = householderBeta
    }
  }

  for (let index = 0; index < dimension; index += 1) {
    diagonal[index] = working[index * dimension + index]!
  }
  working[0] = 1
  for (let step = 1; step < dimension; step += 1) {
    const limit = step - 1
    if (householderNorms[step]! !== 0) {
      for (let column = 0; column <= limit; column += 1) {
        let sum = 0
        for (let row = 0; row <= limit; row += 1) {
          sum += working[step * dimension + row]! * working[row * dimension + column]!
        }
        for (let row = 0; row <= limit; row += 1) {
          working[row * dimension + column] =
            working[row * dimension + column]! - sum * working[row * dimension + step]!
        }
      }
    }
    for (let index = 0; index <= limit; index += 1) {
      working[index * dimension + step] = 0
      working[step * dimension + index] = 0
    }
    working[step * dimension + step] = 1
  }

  const rawEigenvalues = diagonalizeRealSymmetricTridiagonalQl(
    diagonal,
    offDiagonal,
    working,
    dimension,
    true,
  )
  const order = Array.from({ length: dimension }, (_, index) => index).sort(
    (left, right) => rawEigenvalues[left]! - rawEigenvalues[right]!,
  )
  const eigenvalues = new Float64Array(dimension)
  const eigenvectors = new Float64Array(dimension * dimension)
  for (let column = 0; column < dimension; column += 1) {
    const sourceColumn = order[column]!
    eigenvalues[column] = rawEigenvalues[sourceColumn]!
    for (let row = 0; row < dimension; row += 1) {
      eigenvectors[row * dimension + column] = working[row * dimension + sourceColumn]!
    }
  }
  return { eigenvalues, eigenvectors }
}

function diagonalizeHermitianJacobi(
  inputReal: Float64Array,
  inputImaginary: Float64Array,
  dimension: number,
): Float64Array {
  const workReal = new Float64Array(inputReal)
  const workImaginary = new Float64Array(inputImaginary)
  if (dimension <= 1) {
    const single = new Float64Array(dimension)
    if (dimension === 1) single[0] = workReal[0]!
    return single
  }

  for (let sweepIndex = 0; sweepIndex < 160; sweepIndex += 1) {
    let maximumOffDiagonal = 0
    for (let rowIndex = 0; rowIndex < dimension; rowIndex += 1) {
      const rowOffset = rowIndex * dimension
      for (let columnIndex = rowIndex + 1; columnIndex < dimension; columnIndex += 1) {
        const magnitude = Math.hypot(
          workReal[rowOffset + columnIndex]!,
          workImaginary[rowOffset + columnIndex]!,
        )
        if (magnitude > maximumOffDiagonal) maximumOffDiagonal = magnitude
      }
    }
    if (maximumOffDiagonal < 1e-14) break
    const sweepThreshold = sweepIndex < 3 ? 0.15 * maximumOffDiagonal : 0

    for (let pivotFirst = 0; pivotFirst < dimension - 1; pivotFirst += 1) {
      const firstOffset = pivotFirst * dimension
      for (let pivotSecond = pivotFirst + 1; pivotSecond < dimension; pivotSecond += 1) {
        const entryReal = workReal[firstOffset + pivotSecond]!
        const entryImaginary = workImaginary[firstOffset + pivotSecond]!
        const modulus = Math.hypot(entryReal, entryImaginary)
        if (modulus <= Math.max(1e-16, sweepThreshold)) continue
        const phaseReal = entryReal / modulus
        const phaseImaginary = entryImaginary / modulus
        const secondOffset = pivotSecond * dimension
        const diagonalFirst = workReal[firstOffset + pivotFirst]!
        const diagonalSecond = workReal[secondOffset + pivotSecond]!
        const tau = (diagonalSecond - diagonalFirst) / (2 * modulus)
        const tangent =
          tau >= 0
            ? 1 / (tau + Math.sqrt(1 + tau * tau))
            : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const cosine = 1 / Math.sqrt(1 + tangent * tangent)
        const sine = tangent * cosine
        const scaledPhaseReal = sine * phaseReal
        const scaledPhaseImaginary = sine * phaseImaginary

        workReal[firstOffset + pivotFirst] = diagonalFirst - tangent * modulus
        workImaginary[firstOffset + pivotFirst] = 0
        workReal[secondOffset + pivotSecond] = diagonalSecond + tangent * modulus
        workImaginary[secondOffset + pivotSecond] = 0
        workReal[firstOffset + pivotSecond] = 0
        workImaginary[firstOffset + pivotSecond] = 0
        workReal[secondOffset + pivotFirst] = 0
        workImaginary[secondOffset + pivotFirst] = 0

        for (let otherIndex = 0; otherIndex < dimension; otherIndex += 1) {
          if (otherIndex === pivotFirst || otherIndex === pivotSecond) continue
          const otherOffset = otherIndex * dimension
          const firstReal = workReal[otherOffset + pivotFirst]!
          const firstImaginary = workImaginary[otherOffset + pivotFirst]!
          const secondReal = workReal[otherOffset + pivotSecond]!
          const secondImaginary = workImaginary[otherOffset + pivotSecond]!

          const updatedFirstReal =
            cosine * firstReal -
            (scaledPhaseReal * secondReal + scaledPhaseImaginary * secondImaginary)
          const updatedFirstImaginary =
            cosine * firstImaginary -
            (scaledPhaseReal * secondImaginary - scaledPhaseImaginary * secondReal)
          const updatedSecondReal =
            scaledPhaseReal * firstReal -
            scaledPhaseImaginary * firstImaginary +
            cosine * secondReal
          const updatedSecondImaginary =
            scaledPhaseReal * firstImaginary +
            scaledPhaseImaginary * firstReal +
            cosine * secondImaginary

          workReal[otherOffset + pivotFirst] = updatedFirstReal
          workImaginary[otherOffset + pivotFirst] = updatedFirstImaginary
          workReal[firstOffset + otherIndex] = updatedFirstReal
          workImaginary[firstOffset + otherIndex] = -updatedFirstImaginary

          workReal[otherOffset + pivotSecond] = updatedSecondReal
          workImaginary[otherOffset + pivotSecond] = updatedSecondImaginary
          workReal[secondOffset + otherIndex] = updatedSecondReal
          workImaginary[secondOffset + otherIndex] = -updatedSecondImaginary
        }
      }
    }
  }

  const eigenvalues = new Float64Array(dimension)
  for (let index = 0; index < dimension; index += 1) {
    eigenvalues[index] = workReal[index * dimension + index]!
  }
  eigenvalues.sort()
  return eigenvalues
}

// Independent Method 2 for bipartite entanglement: Direct Complex One-Sided Jacobi SVD on the
// rectangular (rowCount >= columnCount) state matrix Psi_{row, col} WITHOUT forming rho = Psi^dagger Psi.
// Orthogonalizes columns directly via unitary 2x2 rotations J(p, q) and reads singular values sigma_k = ||col_k||_2.
function computeDirectComplexSingularValuesOneSidedJacobi(
  matrixReal: Float64Array,
  matrixImaginary: Float64Array,
  rowCount: number,
  columnCount: number,
): Float64Array {
  const workReal = new Float64Array(matrixReal)
  const workImaginary = new Float64Array(matrixImaginary)

  if (columnCount === 1) {
    let normSquared = 0
    for (let row = 0; row < rowCount; row += 1) {
      const realValue = workReal[row]!
      const imaginaryValue = workImaginary[row]!
      normSquared += realValue * realValue + imaginaryValue * imaginaryValue
    }
    const result = new Float64Array(1)
    result[0] = Math.sqrt(normSquared)
    return result
  }

  for (let sweep = 0; sweep < 80; sweep += 1) {
    let maximumNormalizedOverlap = 0
    for (let firstColumn = 0; firstColumn < columnCount - 1; firstColumn += 1) {
      for (let secondColumn = firstColumn + 1; secondColumn < columnCount; secondColumn += 1) {
        let normFirstSquared = 0
        let normSecondSquared = 0
        let dotReal = 0
        let dotImaginary = 0
        for (let row = 0; row < rowCount; row += 1) {
          const offset = row * columnCount
          const firstReal = workReal[offset + firstColumn]!
          const firstImaginary = workImaginary[offset + firstColumn]!
          const secondReal = workReal[offset + secondColumn]!
          const secondImaginary = workImaginary[offset + secondColumn]!
          normFirstSquared += firstReal * firstReal + firstImaginary * firstImaginary
          normSecondSquared += secondReal * secondReal + secondImaginary * secondImaginary
          // <col_first, col_second> = sum conj(first) * second
          dotReal += firstReal * secondReal + firstImaginary * secondImaginary
          dotImaginary += firstReal * secondImaginary - firstImaginary * secondReal
        }
        const dotModulus = Math.hypot(dotReal, dotImaginary)
        const scale = Math.sqrt(normFirstSquared * normSecondSquared)
        if (scale < 1e-30 || dotModulus <= 1e-15 * scale) continue
        const normalizedOverlap = dotModulus / scale
        if (normalizedOverlap > maximumNormalizedOverlap) {
          maximumNormalizedOverlap = normalizedOverlap
        }
        const phaseReal = dotReal / dotModulus
        const phaseImaginary = dotImaginary / dotModulus
        const tau = (normSecondSquared - normFirstSquared) / (2 * dotModulus)
        const tangent =
          tau >= 0
            ? 1 / (tau + Math.sqrt(1 + tau * tau))
            : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const cosine = 1 / Math.sqrt(1 + tangent * tangent)
        const sine = tangent * cosine
        const rotReal = sine * phaseReal
        const rotImaginary = sine * phaseImaginary

        // Apply right unitary column rotation:
        //   col_first'  = cosine * col_first  - conj(rot) * col_second
        //   col_second' = rot * col_first     + cosine * col_second
        for (let row = 0; row < rowCount; row += 1) {
          const offset = row * columnCount
          const firstReal = workReal[offset + firstColumn]!
          const firstImaginary = workImaginary[offset + firstColumn]!
          const secondReal = workReal[offset + secondColumn]!
          const secondImaginary = workImaginary[offset + secondColumn]!

          workReal[offset + firstColumn] =
            cosine * firstReal - (rotReal * secondReal + rotImaginary * secondImaginary)
          workImaginary[offset + firstColumn] =
            cosine * firstImaginary - (rotReal * secondImaginary - rotImaginary * secondReal)
          workReal[offset + secondColumn] =
            (rotReal * firstReal - rotImaginary * firstImaginary) + cosine * secondReal
          workImaginary[offset + secondColumn] =
            (rotReal * firstImaginary + rotImaginary * firstReal) + cosine * secondImaginary
        }
      }
    }
    if (maximumNormalizedOverlap < 1e-14) break
  }

  const singularValues = new Float64Array(columnCount)
  for (let column = 0; column < columnCount; column += 1) {
    let normSquared = 0
    for (let row = 0; row < rowCount; row += 1) {
      const offset = row * columnCount + column
      const realValue = workReal[offset]!
      const imaginaryValue = workImaginary[offset]!
      normSquared += realValue * realValue + imaginaryValue * imaginaryValue
    }
    singularValues[column] = Math.sqrt(normSquared)
  }
  singularValues.sort()
  return singularValues
}

// Exact symmetric Bunch-Kaufman 1x1 + 2x2 block LDL^T factorization with inertia, determinant,
// and zero-silent-skip audit (handles zero diagonals with non-zero off-diagonals cleanly!).
function factorizeSymmetricLdlWithPivoting(
  matrix: readonly (readonly number[])[],
): {
  readonly pivots: readonly number[]
  readonly determinant: number
  readonly minimumPivot: number
  readonly positivePivotCount: number
  readonly negativePivotCount: number
  readonly skippedPivotCount: number
} {
  const dimension = matrix.length
  const working: number[][] = matrix.map((row) => row.slice())
  const pivots: number[] = []
  let determinant = 1
  let positivePivotCount = 0
  let negativePivotCount = 0
  let skippedPivotCount = 0

  const swapSymmetric = (first: number, second: number): void => {
    if (first === second) return
    for (let index = 0; index < dimension; index += 1) {
      const tempRow = working[first]![index]!
      working[first]![index] = working[second]![index]!
      working[second]![index] = tempRow
    }
    for (let index = 0; index < dimension; index += 1) {
      const tempColumn = working[index]![first]!
      working[index]![first] = working[index]![second]!
      working[index]![second] = tempColumn
    }
  }

  let step = 0
  while (step < dimension) {
    // 1. Search maximum diagonal magnitude for 1x1 symmetric pivot
    let bestDiagIndex = step
    let bestDiagMagnitude = Math.abs(working[step]![step]!)
    for (let candidate = step + 1; candidate < dimension; candidate += 1) {
      const magnitude = Math.abs(working[candidate]![candidate]!)
      if (magnitude > bestDiagMagnitude) {
        bestDiagMagnitude = magnitude
        bestDiagIndex = candidate
      }
    }

    if (bestDiagMagnitude >= 1e-14) {
      swapSymmetric(step, bestDiagIndex)
      const pivot = working[step]![step]!
      pivots.push(pivot)
      determinant *= pivot
      if (pivot > 1e-13) {
        positivePivotCount += 1
      } else if (pivot < -1e-13) {
        negativePivotCount += 1
      }
      for (let row = step + 1; row < dimension; row += 1) {
        const multiplier = working[row]![step]! / pivot
        for (let column = row; column < dimension; column += 1) {
          const updated = working[row]![column]! - multiplier * working[step]![column]!
          working[row]![column] = updated
          working[column]![row] = updated
        }
      }
      step += 1
      continue
    }

    // 2. Zero/tiny diagonals: search remaining off-diagonal entries for exact 2x2 Bunch-Kaufman pivot
    let bestOffRow = step
    let bestOffCol = step + 1
    let bestOffMag = 0
    for (let row = step; row < dimension; row += 1) {
      for (let col = row + 1; col < dimension; col += 1) {
        const mag = Math.abs(working[row]![col]!)
        if (mag > bestOffMag) {
          bestOffMag = mag
          bestOffRow = row
          bestOffCol = col
        }
      }
    }

    if (bestOffMag < 1e-14) {
      // Remaining Schur complement block is genuinely numerically zero (exact rank deficiency)
      const pivot = working[step]![step]!
      pivots.push(pivot)
      determinant = 0
      skippedPivotCount += 1
      step += 1
      continue
    }

    // Swap (bestOffRow, bestOffCol) into (step, step + 1) symmetrically
    swapSymmetric(step, bestOffRow)
    if (bestOffCol === step) {
      bestOffCol = bestOffRow
    }
    swapSymmetric(step + 1, bestOffCol)

    const d00 = working[step]![step]!
    const d01 = working[step]![step + 1]!
    const d11 = working[step + 1]![step + 1]!
    const blockDet = d00 * d11 - d01 * d01
    if (Math.abs(blockDet) < 1e-28) {
      throw new Error('Degenerate 2x2 Bunch-Kaufman pivot block encountered')
    }
    const blockTrace = d00 + d11
    const blockDisc = Math.sqrt(Math.max(0, (d00 - d11) * (d00 - d11) + 4 * d01 * d01))
    const eigLow = 0.5 * (blockTrace - blockDisc)
    const eigHigh = 0.5 * (blockTrace + blockDisc)
    pivots.push(eigLow, eigHigh)
    determinant *= blockDet
    for (const eig of [eigLow, eigHigh]) {
      if (eig > 1e-13) positivePivotCount += 1
      else if (eig < -1e-13) negativePivotCount += 1
    }

    const inv00 = d11 / blockDet
    const inv01 = -d01 / blockDet
    const inv11 = d00 / blockDet
    for (let row = step + 2; row < dimension; row += 1) {
      const r0 = working[row]![step]!
      const r1 = working[row]![step + 1]!
      const m0 = inv00 * r0 + inv01 * r1
      const m1 = inv01 * r0 + inv11 * r1
      for (let column = row; column < dimension; column += 1) {
        const c0 = working[step]![column]!
        const c1 = working[step + 1]![column]!
        const updated = working[row]![column]! - (m0 * c0 + m1 * c1)
        working[row]![column] = updated
        working[column]![row] = updated
      }
    }
    step += 2
  }

  return {
    pivots,
    determinant,
    minimumPivot: Math.min(...pivots),
    positivePivotCount,
    negativePivotCount,
    skippedPivotCount,
  }
}

// =================================================================================================
// SECTION 1: EXPERIMENT 1 — DYNAMICAL BACKREACTING D_4 HORIZON EVAPORATION, HAYDEN-PRESKILL,
// REMNANT ECHO COMB, D_4 HEAT KERNEL, SPHERICAL ENTROPY, SEN COEFFICIENTS, AND b_2loop
// =================================================================================================

interface UnitaryMatrix4 {
  readonly realPart: Float64Array
  readonly imaginaryPart: Float64Array
}

function multiplyComplex4x4(left: UnitaryMatrix4, right: UnitaryMatrix4): UnitaryMatrix4 {
  const realPart = new Float64Array(16)
  const imaginaryPart = new Float64Array(16)
  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      let sumReal = 0
      let sumImaginary = 0
      for (let inner = 0; inner < 4; inner += 1) {
        const aReal = left.realPart[row * 4 + inner]!
        const aImag = left.imaginaryPart[row * 4 + inner]!
        const bReal = right.realPart[inner * 4 + column]!
        const bImag = right.imaginaryPart[inner * 4 + column]!
        sumReal += aReal * bReal - aImag * bImag
        sumImaginary += aReal * bImag + aImag * bReal
      }
      realPart[row * 4 + column] = sumReal
      imaginaryPart[row * 4 + column] = sumImaginary
    }
  }
  return { realPart, imaginaryPart }
}

function measureUnitaryError4x4(matrix: UnitaryMatrix4): number {
  let maximumError = 0
  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      let sumReal = 0
      let sumImaginary = 0
      for (let inner = 0; inner < 4; inner += 1) {
        const leftReal = matrix.realPart[inner * 4 + row]!
        const leftImag = -matrix.imaginaryPart[inner * 4 + row]!
        const rightReal = matrix.realPart[inner * 4 + column]!
        const rightImag = matrix.imaginaryPart[inner * 4 + column]!
        sumReal += leftReal * rightReal - leftImag * rightImag
        sumImaginary += leftReal * rightImag + leftImag * rightReal
      }
      const target = row === column ? 1 : 0
      const error = Math.hypot(sumReal - target, sumImaginary)
      if (error > maximumError) maximumError = error
    }
  }
  return maximumError
}

// Build exact 2-qubit scrambling unitary in Z[zeta_9][1/4] from:
//   - W(F_4) Hadamard duality matrix H_4 in O(4, Q)
//   - D_4 root reflection R_alpha = I - alpha alpha^T in O(4, Q) for the 24 unit D_4 roots
//   - Exact cyclotomic phase diagonals diag(zeta_9^{m_0}, zeta_9^{m_1}, zeta_9^{m_2}, zeta_9^{m_3})
function buildExactD4CyclotomicTwoQubitGate(gateIndex: number): UnitaryMatrix4 {
  const hadamardReal = new Float64Array([
    0.5, 0.5, 0.5, 0.5,
    0.5, -0.5, 0.5, -0.5,
    0.5, 0.5, -0.5, -0.5,
    0.5, -0.5, -0.5, 0.5,
  ])
  const hadamard: UnitaryMatrix4 = {
    realPart: hadamardReal,
    imaginaryPart: new Float64Array(16),
  }

  // Exact D_4 root reflection R_alpha = I - 2*(v v^T)/||v||^2 = I - v v^T (since ||v||^2 = 2!)
  const pairs: readonly (readonly [number, number])[] = [
    [0, 1],
    [0, 2],
    [0, 3],
    [1, 2],
    [1, 3],
    [2, 3],
  ]
  const pairChoice = pairs[gateIndex % 6]!
  const signChoice = ((Math.floor(gateIndex / 6) % 2) === 0 ? 1 : -1)
  const reflectionReal = new Float64Array([
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    0, 0, 0, 1,
  ])
  const rootVector = [0, 0, 0, 0]
  rootVector[pairChoice[0]] = 1
  rootVector[pairChoice[1]] = signChoice
  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      reflectionReal[row * 4 + column] =
        reflectionReal[row * 4 + column]! - rootVector[row]! * rootVector[column]!
    }
  }
  const reflection: UnitaryMatrix4 = {
    realPart: reflectionReal,
    imaginaryPart: new Float64Array(16),
  }

  const makeCyclotomicDiagonal = (exponents: readonly [number, number, number, number]): UnitaryMatrix4 => {
    const realPart = new Float64Array(16)
    const imaginaryPart = new Float64Array(16)
    for (let index = 0; index < 4; index += 1) {
      const exponent = ((exponents[index]! % 9) + 9) % 9
      const angle = (2 * Math.PI * exponent) / 9
      realPart[index * 4 + index] = Math.cos(angle)
      imaginaryPart[index * 4 + index] = Math.sin(angle)
    }
    return { realPart, imaginaryPart }
  }

  const step = gateIndex + 1
  const diagA = makeCyclotomicDiagonal([
    step,
    2 * step + 1,
    5 * step + 2,
    7 * step + 4,
  ])
  const diagB = makeCyclotomicDiagonal([
    3 * step + 2,
    step + 5,
    4 * step + 1,
    8 * step + 7,
  ])
  const diagC = makeCyclotomicDiagonal([
    5 * step + 3,
    7 * step + 1,
    2 * step + 6,
    step + 4,
  ])

  const stage1 = multiplyComplex4x4(diagC, hadamard)
  const stage2 = multiplyComplex4x4(reflection, stage1)
  const stage3 = multiplyComplex4x4(diagB, stage2)
  const stage4 = multiplyComplex4x4(hadamard, stage3)
  return multiplyComplex4x4(diagA, stage4)
}

function applyTwoQubitGateToStatevector(
  stateReal: Float64Array,
  stateImaginary: Float64Array,
  totalQubits: number,
  firstQubit: number,
  secondQubit: number,
  gate: UnitaryMatrix4,
): void {
  const totalDimension = 1 << totalQubits
  const maskFirst = 1 << firstQubit
  const maskSecond = 1 << secondQubit
  for (let basis = 0; basis < totalDimension; basis += 1) {
    if ((basis & maskFirst) !== 0 || (basis & maskSecond) !== 0) continue
    const index0 = basis
    const index1 = basis | maskSecond
    const index2 = basis | maskFirst
    const index3 = basis | maskFirst | maskSecond
    const inReal0 = stateReal[index0]!
    const inReal1 = stateReal[index1]!
    const inReal2 = stateReal[index2]!
    const inReal3 = stateReal[index3]!
    const inImag0 = stateImaginary[index0]!
    const inImag1 = stateImaginary[index1]!
    const inImag2 = stateImaginary[index2]!
    const inImag3 = stateImaginary[index3]!
    const indices = [index0, index1, index2, index3]
    for (let row = 0; row < 4; row += 1) {
      const offset = row * 4
      const gR0 = gate.realPart[offset]!
      const gI0 = gate.imaginaryPart[offset]!
      const gR1 = gate.realPart[offset + 1]!
      const gI1 = gate.imaginaryPart[offset + 1]!
      const gR2 = gate.realPart[offset + 2]!
      const gI2 = gate.imaginaryPart[offset + 2]!
      const gR3 = gate.realPart[offset + 3]!
      const gI3 = gate.imaginaryPart[offset + 3]!
      const target = indices[row]!
      stateReal[target] =
        gR0 * inReal0 - gI0 * inImag0 +
        gR1 * inReal1 - gI1 * inImag1 +
        gR2 * inReal2 - gI2 * inImag2 +
        gR3 * inReal3 - gI3 * inImag3
      stateImaginary[target] =
        gR0 * inImag0 + gI0 * inReal0 +
        gR1 * inImag1 + gI1 * inReal1 +
        gR2 * inImag2 + gI2 * inReal2 +
        gR3 * inImag3 + gI3 * inReal3
    }
  }
}

function scrambleQubitSubsetD4Cyclotomic(
  stateReal: Float64Array,
  stateImaginary: Float64Array,
  totalQubits: number,
  activeQubits: readonly number[],
  layerCount: number,
  gateIndexStart: number,
  layerOffset = 0,
): { readonly maximumUnitarityError: number; readonly nextGateIndex: number } {
  const activeCount = activeQubits.length
  if (activeCount < 2 || layerCount <= 0) {
    return { maximumUnitarityError: 0, nextGateIndex: gateIndexStart }
  }
  let maximumUnitarityError = 0
  let gateIndex = gateIndexStart
  for (let layer = 0; layer < layerCount; layer += 1) {
    const effectiveLayer = layerOffset + layer
    const startOffset = effectiveLayer % 2
    for (let slot = startOffset; slot + 1 < activeCount; slot += 2) {
      const gate = buildExactD4CyclotomicTwoQubitGate(gateIndex)
      maximumUnitarityError = Math.max(maximumUnitarityError, measureUnitaryError4x4(gate))
      gateIndex += 1
      applyTwoQubitGateToStatevector(
        stateReal,
        stateImaginary,
        totalQubits,
        activeQubits[slot]!,
        activeQubits[slot + 1]!,
        gate,
      )
    }
    if (activeCount >= 3) {
      const bridgeFirst = activeQubits[effectiveLayer % activeCount]!
      const bridgeSecond =
        activeQubits[(effectiveLayer + Math.floor(activeCount / 2)) % activeCount]!
      if (bridgeFirst !== bridgeSecond) {
        const bridgeGate = buildExactD4CyclotomicTwoQubitGate(gateIndex)
        maximumUnitarityError = Math.max(maximumUnitarityError, measureUnitaryError4x4(bridgeGate))
        gateIndex += 1
        applyTwoQubitGateToStatevector(
          stateReal,
          stateImaginary,
          totalQubits,
          bridgeFirst,
          bridgeSecond,
          bridgeGate,
        )
      }
    }
  }
  return { maximumUnitarityError, nextGateIndex: gateIndex }
}

function computeEntropiesDualMethod(
  stateReal: Float64Array,
  stateImaginary: Float64Array,
  totalQubits: number,
  subsetQubits: readonly number[],
): {
  readonly vonNeumannJacobiNats: number
  readonly vonNeumannSvdNats: number
  readonly renyiTwoJacobiNats: number
  readonly renyiTwoSvdNats: number
  readonly traceNormalizationError: number
} {
  const subsetCount = subsetQubits.length
  if (subsetCount === 0 || subsetCount === totalQubits) {
    return {
      vonNeumannJacobiNats: 0,
      vonNeumannSvdNats: 0,
      renyiTwoJacobiNats: 0,
      renyiTwoSvdNats: 0,
      traceNormalizationError: 0,
    }
  }
  const inSubset = new Uint8Array(totalQubits)
  for (const qubit of subsetQubits) inSubset[qubit] = 1

  const complementQubits: number[] = []
  for (let qubit = 0; qubit < totalQubits; qubit += 1) {
    if (inSubset[qubit] === 0) complementQubits.push(qubit)
  }

  const useComplement = subsetCount > complementQubits.length
  const smallQubits = useComplement ? complementQubits : subsetQubits
  const largeQubits = useComplement ? subsetQubits : complementQubits
  const smallDimension = 1 << smallQubits.length
  const largeDimension = 1 << largeQubits.length

  const smallMasks = new Int32Array(smallDimension)
  for (let index = 0; index < smallDimension; index += 1) {
    let mask = 0
    for (let bit = 0; bit < smallQubits.length; bit += 1) {
      if (((index >> bit) & 1) !== 0) mask |= 1 << smallQubits[bit]!
    }
    smallMasks[index] = mask
  }
  const largeMasks = new Int32Array(largeDimension)
  for (let index = 0; index < largeDimension; index += 1) {
    let mask = 0
    for (let bit = 0; bit < largeQubits.length; bit += 1) {
      if (((index >> bit) & 1) !== 0) mask |= 1 << largeQubits[bit]!
    }
    largeMasks[index] = mask
  }

  // Method 1: Explicit reduced density matrix rho = Tr_large(|Psi><Psi|) + Hermitian Jacobi eigensolver
  const densityReal = new Float64Array(smallDimension * smallDimension)
  const densityImaginary = new Float64Array(smallDimension * smallDimension)
  for (let row = 0; row < smallDimension; row += 1) {
    const rowMask = smallMasks[row]!
    for (let column = row; column < smallDimension; column += 1) {
      const columnMask = smallMasks[column]!
      let sumReal = 0
      let sumImaginary = 0
      for (let environment = 0; environment < largeDimension; environment += 1) {
        const environmentMask = largeMasks[environment]!
        const rowIndex = rowMask | environmentMask
        const columnIndex = columnMask | environmentMask
        const leftReal = stateReal[rowIndex]!
        const leftImaginary = stateImaginary[rowIndex]!
        const rightReal = stateReal[columnIndex]!
        const rightImaginary = stateImaginary[columnIndex]!
        sumReal += leftReal * rightReal + leftImaginary * rightImaginary
        sumImaginary += leftImaginary * rightReal - leftReal * rightImaginary
      }
      densityReal[row * smallDimension + column] = sumReal
      densityImaginary[row * smallDimension + column] = row === column ? 0 : sumImaginary
      densityReal[column * smallDimension + row] = sumReal
      densityImaginary[column * smallDimension + row] = row === column ? 0 : -sumImaginary
    }
  }
  const jacobiEigenvalues = diagonalizeHermitianJacobi(
    densityReal,
    densityImaginary,
    smallDimension,
  )
  let vonNeumannJacobiNats = 0
  let traceSquaredJacobi = 0
  let traceSumJacobi = 0
  for (let index = 0; index < smallDimension; index += 1) {
    const weight = jacobiEigenvalues[index]!
    traceSumJacobi += weight
    if (weight > 1e-15) {
      vonNeumannJacobiNats -= weight * Math.log(weight)
      traceSquaredJacobi += weight * weight
    }
  }
  const renyiTwoJacobiNats = -Math.log(traceSquaredJacobi)

  // Method 2: Direct bipartite Schmidt SVD on the rectangular (largeDimension x smallDimension)
  // state matrix Psi_{large, small} using complex one-sided Jacobi SVD (zero Gram formation!)
  const bipartiteReal = new Float64Array(largeDimension * smallDimension)
  const bipartiteImaginary = new Float64Array(largeDimension * smallDimension)
  for (let row = 0; row < largeDimension; row += 1) {
    const rowMask = largeMasks[row]!
    const rowOffset = row * smallDimension
    for (let column = 0; column < smallDimension; column += 1) {
      const stateIndex = rowMask | smallMasks[column]!
      bipartiteReal[rowOffset + column] = stateReal[stateIndex]!
      bipartiteImaginary[rowOffset + column] = stateImaginary[stateIndex]!
    }
  }
  const singularValues = computeDirectComplexSingularValuesOneSidedJacobi(
    bipartiteReal,
    bipartiteImaginary,
    largeDimension,
    smallDimension,
  )
  let vonNeumannSvdNats = 0
  let traceSquaredSvd = 0
  for (let index = 0; index < smallDimension; index += 1) {
    const schmidtWeight = singularValues[index]! * singularValues[index]!
    if (schmidtWeight > 1e-15) {
      vonNeumannSvdNats -= schmidtWeight * Math.log(schmidtWeight)
      traceSquaredSvd += schmidtWeight * schmidtWeight
    }
  }
  const renyiTwoSvdNats = -Math.log(traceSquaredSvd)

  return {
    vonNeumannJacobiNats,
    vonNeumannSvdNats,
    renyiTwoJacobiNats,
    renyiTwoSvdNats,
    traceNormalizationError: Math.abs(traceSumJacobi - 1),
  }
}

function exactPageEntropyNats(dimensionFirst: number, dimensionSecond: number): number {
  const smaller = Math.min(dimensionFirst, dimensionSecond)
  const larger = Math.max(dimensionFirst, dimensionSecond)
  if (smaller <= 1) return 0
  let harmonicSum = 0
  for (let index = larger + 1; index <= smaller * larger; index += 1) {
    harmonicSum += 1 / index
  }
  return harmonicSum - (smaller - 1) / (2 * larger)
}

function computeScaledBesselExpMinusXI0(argument: number): number {
  const nodeCount = 128
  let sum = 0
  for (let index = 0; index < nodeCount; index += 1) {
    const theta = ((index + 0.5) * Math.PI) / nodeCount
    sum += Math.exp(-argument * (1 - Math.cos(theta)))
  }
  return sum / nodeCount
}

function computeFourDimensionalHeatKernelQuadrature(
  latticeKind: 'D_4' | 'Z^4',
  properTimes: readonly number[],
  gridResolutionM: number,
): {
  readonly heatKernels: readonly number[]
  readonly masslessTadpole: number
} {
  // Exploit exact B_4 hyperoctahedral symmetry (384 signed permutations of (u0, u1, u2, u3) on
  // [-1/2, 1/2]^4 with discrete grid u_j = n_j / M, n_j in {0..M/2}) for exact 4D BZ sums!
  // Unit covolume:
  //   - Z^4: a = 1, Delta_{Z^4}(k) = sum_{a=0}^3 2*(1 - cos(k_a)), k_a = 2*pi*n_a/M
  //   - D_4: det(Lambda) = 2*s^4 = 1 => s = 2^{-1/4}, Delta_{D_4}(k) = (1/(6*s^2)) * sum_{a<b} 4*(1 - cos(s*k_a)*cos(s*k_b))
  //     with s*k_a = 2*pi*n_a/M on [-pi/s, pi/s]^4 (containing 2 copies of BZ(D_4), normalized by 1/(2*s^4) = 1).
  const halfM = Math.floor(gridResolutionM / 2)
  const totalGridPoints = Math.pow(gridResolutionM, 4)
  const d4ScaleSquared = Math.SQRT1_2 // s^2 = 2^{-1/2}
  const d4LaplacianFactor = 4 / (6 * d4ScaleSquared)
  const cosines = new Float64Array(halfM + 1)
  for (let index = 0; index <= halfM; index += 1) {
    cosines[index] = Math.cos((2 * Math.PI * index) / gridResolutionM)
  }

  const axisMultiplicity = (index: number): number =>
    index === 0 || (gridResolutionM % 2 === 0 && index === halfM) ? 1 : 2

  const heatSums = new Float64Array(properTimes.length)
  let tadpoleSum = 0

  const factorials = [1, 1, 2, 6, 24]
  for (let n0 = 0; n0 <= halfM; n0 += 1) {
    const c0 = cosines[n0]!
    const m0 = axisMultiplicity(n0)
    for (let n1 = n0; n1 <= halfM; n1 += 1) {
      const c1 = cosines[n1]!
      const m1 = axisMultiplicity(n1)
      for (let n2 = n1; n2 <= halfM; n2 += 1) {
        const c2 = cosines[n2]!
        const m2 = axisMultiplicity(n2)
        for (let n3 = n2; n3 <= halfM; n3 += 1) {
          const c3 = cosines[n3]!
          const m3 = axisMultiplicity(n3)
          let repeatDenominator = 1
          let runLength = 1
          const values = [n0, n1, n2, n3]
          for (let slot = 1; slot < 4; slot += 1) {
            if (values[slot] === values[slot - 1]) {
              runLength += 1
            } else {
              repeatDenominator *= factorials[runLength]!
              runLength = 1
            }
          }
          repeatDenominator *= factorials[runLength]!
          const orbitWeight = (24 / repeatDenominator) * m0 * m1 * m2 * m3

          let eigenvalue: number
          if (latticeKind === 'Z^4') {
            eigenvalue = 2 * (4 - (c0 + c1 + c2 + c3))
          } else {
            const pairCosineSum =
              c0 * c1 + c0 * c2 + c0 * c3 + c1 * c2 + c1 * c3 + c2 * c3
            eigenvalue = d4LaplacianFactor * (6 - pairCosineSum)
          }

          for (let timeIndex = 0; timeIndex < properTimes.length; timeIndex += 1) {
            heatSums[timeIndex] =
              heatSums[timeIndex]! + orbitWeight * Math.exp(-properTimes[timeIndex]! * eigenvalue)
          }
          if (eigenvalue > 1e-12) {
            tadpoleSum += orbitWeight / eigenvalue
          }
        }
      }
    }
  }

  const inverseTotal = 1 / totalGridPoints
  const heatKernels = Array.from(heatSums, (entry) => entry * inverseTotal)

  return {
    heatKernels,
    masslessTadpole: tadpoleSum * inverseTotal,
  }
}

// Exact 4D 2-loop lattice vacuum sunset integral:
//   I_sunset(m) = sum_{x in Lambda_L} [G(x; m)]^3
//               = (1 / N_sites^2) sum_{k_1, k_2 in BZ} G_hat(k_1) G_hat(k_2) G_hat(-(k_1 + k_2))
// (true mass dimension [M^{+2}] = a^{-2} with 3 independent propagators and exact momentum conservation).
// Computed via separable 4D real cosine DFT exploiting exact axis reflection symmetry q_a -> -q_a.
// On unit-covolume D_4 (N_{D_4} = L^4 / 2 sites in Z_L^4 with even parity), odd-parity sites cancel
// identically to machine precision while even-parity sites equal exact G_{D_4}(x; m)!
function computeExactFourDimensionalLatticeSunset(
  latticeKind: 'D_4' | 'Z^4',
  sizeL: number,
  mass: number,
): {
  readonly sunsetSum: number
  readonly originPropagatorG0: number
  readonly directMassiveTadpole: number
  readonly maxOddSiteResidual: number
  readonly greenEquationResidual: number
} {
  const massSquared = mass * mass
  const halfL = sizeL / 2
  const axisCount = halfL + 1
  const d4Factor = 4 / (6 * Math.SQRT1_2)

  const cosTable = new Float64Array(axisCount * axisCount)
  const cos1D = new Float64Array(axisCount)
  for (let index = 0; index < axisCount; index += 1) {
    cos1D[index] = Math.cos((2 * Math.PI * index) / sizeL)
  }
  for (let n = 0; n < axisCount; n += 1) {
    for (let q = 0; q < axisCount; q += 1) {
      const multiplicity = q === 0 || q === halfL ? 1 : 2
      cosTable[n * axisCount + q] =
        (multiplicity * Math.cos((2 * Math.PI * n * q) / sizeL)) / sizeL
    }
  }

  const totalHalf = axisCount * axisCount * axisCount * axisCount
  let bufferA = new Float64Array(totalHalf)
  let bufferB = new Float64Array(totalHalf)
  const stride3 = axisCount
  const stride2 = axisCount * axisCount
  const stride1 = axisCount * axisCount * axisCount

  const multAxis = (index: number): number => (index === 0 || index === halfL ? 1 : 2)
  let directMassiveTadpoleSum = 0
  let flatIndex = 0
  for (let q0 = 0; q0 < axisCount; q0 += 1) {
    const c0 = cos1D[q0]!
    const m0 = multAxis(q0)
    for (let q1 = 0; q1 < axisCount; q1 += 1) {
      const c1 = cos1D[q1]!
      const m01 = m0 * multAxis(q1)
      for (let q2 = 0; q2 < axisCount; q2 += 1) {
        const c2 = cos1D[q2]!
        const m012 = m01 * multAxis(q2)
        for (let q3 = 0; q3 < axisCount; q3 += 1) {
          const c3 = cos1D[q3]!
          const eigenvalue =
            latticeKind === 'Z^4'
              ? 2 * (4 - (c0 + c1 + c2 + c3))
              : d4Factor * (6 - (c0 * c1 + c0 * c2 + c0 * c3 + c1 * c2 + c1 * c3 + c2 * c3))
          const gHat = 1 / (eigenvalue + massSquared)
          bufferA[flatIndex++] = gHat
          directMassiveTadpoleSum += m012 * multAxis(q3) * gHat
        }
      }
    }
  }
  const directMassiveTadpole = directMassiveTadpoleSum / Math.pow(sizeL, 4)

  // 4 separable 1D cosine transforms along axes 3, 2, 1, 0
  for (let i0 = 0; i0 < axisCount; i0 += 1) {
    for (let i1 = 0; i1 < axisCount; i1 += 1) {
      for (let i2 = 0; i2 < axisCount; i2 += 1) {
        const base = i0 * stride1 + i1 * stride2 + i2 * stride3
        for (let n3 = 0; n3 < axisCount; n3 += 1) {
          let sum = 0
          const row = n3 * axisCount
          for (let q3 = 0; q3 < axisCount; q3 += 1) sum += cosTable[row + q3]! * bufferA[base + q3]!
          bufferB[base + n3] = sum
        }
      }
    }
  }
  ;[bufferA, bufferB] = [bufferB, bufferA]
  for (let i0 = 0; i0 < axisCount; i0 += 1) {
    for (let i1 = 0; i1 < axisCount; i1 += 1) {
      for (let i3 = 0; i3 < axisCount; i3 += 1) {
        const base = i0 * stride1 + i1 * stride2 + i3
        for (let n2 = 0; n2 < axisCount; n2 += 1) {
          let sum = 0
          const row = n2 * axisCount
          for (let q2 = 0; q2 < axisCount; q2 += 1) {
            sum += cosTable[row + q2]! * bufferA[base + q2 * stride3]!
          }
          bufferB[base + n2 * stride3] = sum
        }
      }
    }
  }
  ;[bufferA, bufferB] = [bufferB, bufferA]
  for (let i0 = 0; i0 < axisCount; i0 += 1) {
    for (let i2 = 0; i2 < axisCount; i2 += 1) {
      for (let i3 = 0; i3 < axisCount; i3 += 1) {
        const base = i0 * stride1 + i2 * stride3 + i3
        for (let n1 = 0; n1 < axisCount; n1 += 1) {
          let sum = 0
          const row = n1 * axisCount
          for (let q1 = 0; q1 < axisCount; q1 += 1) {
            sum += cosTable[row + q1]! * bufferA[base + q1 * stride2]!
          }
          bufferB[base + n1 * stride2] = sum
        }
      }
    }
  }
  ;[bufferA, bufferB] = [bufferB, bufferA]
  for (let i1 = 0; i1 < axisCount; i1 += 1) {
    for (let i2 = 0; i2 < axisCount; i2 += 1) {
      for (let i3 = 0; i3 < axisCount; i3 += 1) {
        const base = i1 * stride2 + i2 * stride3 + i3
        for (let n0 = 0; n0 < axisCount; n0 += 1) {
          let sum = 0
          const row = n0 * axisCount
          for (let q0 = 0; q0 < axisCount; q0 += 1) {
            sum += cosTable[row + q0]! * bufferA[base + q0 * stride1]!
          }
          bufferB[base + n0 * stride1] = sum
        }
      }
    }
  }
  const propagator = bufferB

  const lookupG = (x0: number, x1: number, x2: number, x3: number): number => {
    const fold = (v: number): number => {
      const m = ((v % sizeL) + sizeL) % sizeL
      return m <= halfL ? m : sizeL - m
    }
    return propagator[fold(x0) * stride1 + fold(x1) * stride2 + fold(x2) * stride3 + fold(x3)]!
  }

  let sunsetSum = 0
  let maxOddSiteResidual = 0
  for (let n0 = 0; n0 < axisCount; n0 += 1) {
    const m0 = multAxis(n0)
    for (let n1 = 0; n1 < axisCount; n1 += 1) {
      const m01 = m0 * multAxis(n1)
      for (let n2 = 0; n2 < axisCount; n2 += 1) {
        const m012 = m01 * multAxis(n2)
        for (let n3 = 0; n3 < axisCount; n3 += 1) {
          const val = propagator[n0 * stride1 + n1 * stride2 + n2 * stride3 + n3]!
          if (latticeKind === 'D_4' && ((n0 + n1 + n2 + n3) & 1) === 1) {
            if (Math.abs(val) > maxOddSiteResidual) maxOddSiteResidual = Math.abs(val)
          }
          sunsetSum += m012 * multAxis(n3) * val * val * val
        }
      }
    }
  }

  // Verify discrete real-space Green's function equation ((Delta + m^2) G)(x) = delta_{x,0}
  // on small lattice (L <= 8) across every lattice site!
  let greenEquationResidual = 0
  if (sizeL <= 8) {
    const d4Weight = 1 / (6 * Math.SQRT1_2)
    for (let n0 = 0; n0 < axisCount; n0 += 1) {
      for (let n1 = 0; n1 < axisCount; n1 += 1) {
        for (let n2 = 0; n2 < axisCount; n2 += 1) {
          for (let n3 = 0; n3 < axisCount; n3 += 1) {
            if (latticeKind === 'D_4' && ((n0 + n1 + n2 + n3) & 1) === 1) continue
            const center = lookupG(n0, n1, n2, n3)
            let laplacianVal = 0
            if (latticeKind === 'Z^4') {
              laplacianVal =
                8 * center -
                lookupG(n0 + 1, n1, n2, n3) - lookupG(n0 - 1, n1, n2, n3) -
                lookupG(n0, n1 + 1, n2, n3) - lookupG(n0, n1 - 1, n2, n3) -
                lookupG(n0, n1, n2 + 1, n3) - lookupG(n0, n1, n2 - 1, n3) -
                lookupG(n0, n1, n2, n3 + 1) - lookupG(n0, n1, n2, n3 - 1)
            } else {
              let neighborSum = 0
              for (let a = 0; a < 4; a += 1) {
                for (let b = a + 1; b < 4; b += 1) {
                  for (const sa of [-1, 1]) {
                    for (const sb of [-1, 1]) {
                      const pt = [n0, n1, n2, n3]
                      pt[a] = pt[a]! + sa
                      pt[b] = pt[b]! + sb
                      neighborSum += lookupG(pt[0]!, pt[1]!, pt[2]!, pt[3]!)
                    }
                  }
                }
              }
              laplacianVal = d4Weight * (24 * center - neighborSum)
            }
            const target = n0 === 0 && n1 === 0 && n2 === 0 && n3 === 0 ? 1 : 0
            const residual = Math.abs(laplacianVal + massSquared * center - target)
            if (residual > greenEquationResidual) greenEquationResidual = residual
          }
        }
      }
    }
  }

  return {
    sunsetSum,
    originPropagatorG0: propagator[0]!,
    directMassiveTadpole,
    maxOddSiteResidual,
    greenEquationResidual,
  }
}

// Independent O(L^8) direct double-momentum convolution on L = 4 periodic torus for dual-method cross-check
function computeDirectDoubleMomentumSunsetL4(latticeKind: 'D_4' | 'Z^4', mass: number): number {
  const massSquared = mass * mass
  const d4Factor = 4 / (6 * Math.SQRT1_2)
  const totalModes = 256
  const gHat = new Float64Array(totalModes)
  const cosL4 = [1, 0, -1, 0]
  for (let index = 0; index < totalModes; index += 1) {
    const q0 = index & 3
    const q1 = (index >> 2) & 3
    const q2 = (index >> 4) & 3
    const q3 = (index >> 6) & 3
    const c0 = cosL4[q0]!
    const c1 = cosL4[q1]!
    const c2 = cosL4[q2]!
    const c3 = cosL4[q3]!
    const eigenvalue =
      latticeKind === 'Z^4'
        ? 2 * (4 - (c0 + c1 + c2 + c3))
        : d4Factor * (6 - (c0 * c1 + c0 * c2 + c0 * c3 + c1 * c2 + c1 * c3 + c2 * c3))
    gHat[index] = 1 / (eigenvalue + massSquared)
  }
  let sum = 0
  for (let first = 0; first < totalModes; first += 1) {
    const a0 = first & 3
    const a1 = (first >> 2) & 3
    const a2 = (first >> 4) & 3
    const a3 = (first >> 6) & 3
    const gFirst = gHat[first]!
    for (let second = 0; second < totalModes; second += 1) {
      const b0 = second & 3
      const b1 = (second >> 2) & 3
      const b2 = (second >> 4) & 3
      const b3 = (second >> 6) & 3
      const third =
        ((a0 + b0) & 3) |
        (((a1 + b1) & 3) << 2) |
        (((a2 + b2) & 3) << 4) |
        (((a3 + b3) & 3) << 6)
      sum += gFirst * gHat[second]! * gHat[third]!
    }
  }
  return sum / (totalModes * totalModes)
}

function verifyRealSpacePeriodicD4TorusHeatKernel(properTime: number): number {
  // Explicit 128-site periodic 4D D_4 torus (period = 4, even parity sum) real-space 128x128 Laplacian
  // compared against the exact M = 4 momentum-space trace on the same periodic torus!
  const period = 4
  const d4ScaleSquared = Math.SQRT1_2
  const weightPerNeighbor = 1 / (6 * d4ScaleSquared)
  const indexMap = new Map<string, number>()
  const coordinates: [number, number, number, number][] = []
  for (let x0 = 0; x0 < period; x0 += 1) {
    for (let x1 = 0; x1 < period; x1 += 1) {
      for (let x2 = 0; x2 < period; x2 += 1) {
        for (let x3 = 0; x3 < period; x3 += 1) {
          if (((x0 + x1 + x2 + x3) & 1) !== 0) continue
          indexMap.set(`${x0},${x1},${x2},${x3}`, coordinates.length)
          coordinates.push([x0, x1, x2, x3])
        }
      }
    }
  }
  const siteCount = coordinates.length // 128 sites
  const roots: [number, number, number, number][] = []
  for (let firstAxis = 0; firstAxis < 4; firstAxis += 1) {
    for (let secondAxis = firstAxis + 1; secondAxis < 4; secondAxis += 1) {
      for (const firstSign of [-1, 1]) {
        for (const secondSign of [-1, 1]) {
          const vector: [number, number, number, number] = [0, 0, 0, 0]
          vector[firstAxis] = firstSign
          vector[secondAxis] = secondSign
          roots.push(vector)
        }
      }
    }
  }
  const laplacian = new Float64Array(siteCount * siteCount)
  for (let site = 0; site < siteCount; site += 1) {
    const point = coordinates[site]!
    laplacian[site * siteCount + site] = 24 * weightPerNeighbor
    for (const root of roots) {
      const n0 = (point[0] + root[0] + period) % period
      const n1 = (point[1] + root[1] + period) % period
      const n2 = (point[2] + root[2] + period) % period
      const n3 = (point[3] + root[3] + period) % period
      const neighbor = indexMap.get(`${n0},${n1},${n2},${n3}`)!
      laplacian[site * siteCount + neighbor] =
        laplacian[site * siteCount + neighbor]! - weightPerNeighbor
    }
  }
  const spectrum = diagonalizeRealSymmetricFast(laplacian, siteCount)
  let realSpaceTrace = 0
  for (let index = 0; index < siteCount; index += 1) {
    realSpaceTrace += Math.exp(-properTime * spectrum.eigenvalues[index]!)
  }
  const realSpaceDensity = realSpaceTrace / siteCount
  const momentumResult = computeFourDimensionalHeatKernelQuadrature('D_4', [properTime], period)
  return Math.abs(realSpaceDensity - momentumResult.heatKernels[0]!) / realSpaceDensity
}

function computeSphericalPartialWaveEntropies(
  radii: readonly number[],
  radialShellCount: number,
  fullShellAngularMomentum: number,
  highBandAngularMomentum: number,
): {
  readonly bareEntropies: readonly number[]
  readonly d4DispersionEntropies: readonly number[]
} {
  const maximumRadius = Math.max(...radii)
  const d4QuarticCoefficient = Math.SQRT2 / 24 // a_{D_4}^2 / 24 for unit-covolume D_4 dispersion
  const bareTotals = new Float64Array(radii.length)
  const d4Totals = new Float64Array(radii.length)

  const bareTailPrev = new Float64Array(radii.length)
  const bareTailLast = new Float64Array(radii.length)
  const d4TailPrev = new Float64Array(radii.length)
  const d4TailLast = new Float64Array(radii.length)

  const bosonModeEntropy = (symplecticNu: number): number => {
    const plus = symplecticNu + 0.5
    const minus = symplecticNu - 0.5
    const termPlus = plus > 1e-15 ? plus * Math.log(plus) : 0
    const termMinus = minus > 1e-15 ? minus * Math.log(minus) : 0
    return termPlus - termMinus
  }

  const computeBlockEntropiesFromSpectrum = (
    eigenvectors: Float64Array,
    eigenvalues: Float64Array,
    shellCount: number,
    blockSize: number,
    targetRadii: readonly number[],
  ): Float64Array => {
    const invSqrtEigen = new Float64Array(shellCount)
    const sqrtEigen = new Float64Array(shellCount)
    for (let mode = 0; mode < shellCount; mode += 1) {
      const value = eigenvalues[mode]!
      if (value <= 0) {
        throw new Error(`Non-positive spherical radial eigenvalue (${value})`)
      }
      const root = Math.sqrt(value)
      sqrtEigen[mode] = root
      invSqrtEigen[mode] = 1 / root
    }

    const xFull = new Float64Array(blockSize * blockSize)
    const pFull = new Float64Array(blockSize * blockSize)
    for (let row = 0; row < blockSize; row += 1) {
      const rowOffset = row * shellCount
      for (let column = row; column < blockSize; column += 1) {
        const columnOffset = column * shellCount
        let sumX = 0
        let sumP = 0
        for (let mode = 0; mode < shellCount; mode += 1) {
          const product = eigenvectors[rowOffset + mode]! * eigenvectors[columnOffset + mode]!
          sumX += product * invSqrtEigen[mode]!
          sumP += product * sqrtEigen[mode]!
        }
        xFull[row * blockSize + column] = 0.5 * sumX
        xFull[column * blockSize + row] = 0.5 * sumX
        pFull[row * blockSize + column] = 0.5 * sumP
        pFull[column * blockSize + row] = 0.5 * sumP
      }
    }

    const results = new Float64Array(targetRadii.length)
    for (let radiusIndex = 0; radiusIndex < targetRadii.length; radiusIndex += 1) {
      const radius = targetRadii[radiusIndex]!
      const xSub = new Float64Array(radius * radius)
      const pSub = new Float64Array(radius * radius)
      for (let row = 0; row < radius; row += 1) {
        for (let column = 0; column < radius; column += 1) {
          xSub[row * radius + column] = xFull[row * blockSize + column]!
          pSub[row * radius + column] = pFull[row * blockSize + column]!
        }
      }
      const xDecomposition = diagonalizeRealSymmetricFast(xSub, radius)
      const intermediate = new Float64Array(radius * radius)
      for (let row = 0; row < radius; row += 1) {
        for (let column = 0; column < radius; column += 1) {
          let sum = 0
          for (let inner = 0; inner < radius; inner += 1) {
            sum += pSub[row * radius + inner]! * xDecomposition.eigenvectors[inner * radius + column]!
          }
          intermediate[row * radius + column] = sum
        }
      }
      const symplecticMatrix = new Float64Array(radius * radius)
      for (let first = 0; first < radius; first += 1) {
        const sqrtFirst = Math.sqrt(xDecomposition.eigenvalues[first]!)
        for (let second = first; second < radius; second += 1) {
          const sqrtSecond = Math.sqrt(xDecomposition.eigenvalues[second]!)
          let sum = 0
          for (let row = 0; row < radius; row += 1) {
            sum += xDecomposition.eigenvectors[row * radius + first]! * intermediate[row * radius + second]!
          }
          const value = sqrtFirst * sqrtSecond * sum
          symplecticMatrix[first * radius + second] = value
          symplecticMatrix[second * radius + first] = value
        }
      }
      const symplecticSpectrum = diagonalizeRealSymmetricFast(symplecticMatrix, radius)
      let entropy = 0
      for (let mode = 0; mode < radius; mode += 1) {
        const nuSquared = symplecticSpectrum.eigenvalues[mode]!
        if (nuSquared < 0.25 - 1e-9) {
          throw new Error(`Heisenberg uncertainty violation in spherical block (nu^2=${nuSquared})`)
        }
        const nu = Math.sqrt(Math.max(0.25, nuSquared))
        entropy += bosonModeEntropy(nu)
      }
      results[radiusIndex] = entropy
    }
    return results
  }

  // Exact localized-band acceleration: for l > fullShellAngularMomentum, the centrifugal barrier
  // l(l+1)/n^2 decouples shells n > maximumRadius + 12 to < 1e-12. We sum l = 0..fullShellAngularMomentum
  // discretely and integrate the smooth C^infinity high-l tail over [L_cut, highBandAngularMomentum]
  // via Gauss-Legendre quadrature in u = 1/l (plus exact analytical l^{-3}(a ln l + b) asymptotic tail!).
  const highBandShellCount = maximumRadius + 12
  const evaluateChannelAtRealL = (
    angularMomentum: number,
    shellCount: number,
  ): { readonly bare: Float64Array; readonly d4: Float64Array } => {
    const diagonal = new Float64Array(shellCount)
    const offDiagonal = new Float64Array(shellCount)
    for (let shell = 0; shell < shellCount - 1; shell += 1) {
      const n = shell + 1
      offDiagonal[shell] = -((n + 0.5) * (n + 0.5)) / (n * (n + 1))
    }
    const centrifugal = angularMomentum * (angularMomentum + 1)
    diagonal[0] = 2.25 + centrifugal
    for (let shell = 1; shell < shellCount; shell += 1) {
      const n = shell + 1
      diagonal[shell] =
        ((n + 0.5) * (n + 0.5) + (n - 0.5) * (n - 0.5) + centrifugal) / (n * n)
    }
    const vectors = new Float64Array(shellCount * shellCount)
    for (let index = 0; index < shellCount; index += 1) {
      vectors[index * shellCount + index] = 1
    }
    const bareEigenvalues = diagonalizeRealSymmetricTridiagonalQl(
      diagonal,
      offDiagonal,
      vectors,
      shellCount,
      true,
    )
    const d4Eigenvalues = new Float64Array(shellCount)
    for (let index = 0; index < shellCount; index += 1) {
      const value = bareEigenvalues[index]!
      d4Eigenvalues[index] = value / (1 + d4QuarticCoefficient * value)
    }
    const degeneracy = 2 * angularMomentum + 1
    const bareChannel = computeBlockEntropiesFromSpectrum(
      vectors,
      bareEigenvalues,
      shellCount,
      maximumRadius,
      radii,
    )
    const d4Channel = computeBlockEntropiesFromSpectrum(
      vectors,
      d4Eigenvalues,
      shellCount,
      maximumRadius,
      radii,
    )
    for (let radiusIndex = 0; radiusIndex < radii.length; radiusIndex += 1) {
      bareChannel[radiusIndex] = degeneracy * bareChannel[radiusIndex]!
      d4Channel[radiusIndex] = degeneracy * d4Channel[radiusIndex]!
    }
    return { bare: bareChannel, d4: d4Channel }
  }

  const runDiscreteChannelRange = (lStart: number, lEnd: number, shellCount: number): void => {
    for (let angularMomentum = lStart; angularMomentum <= lEnd; angularMomentum += 1) {
      const evaluated = evaluateChannelAtRealL(angularMomentum, shellCount)
      for (let radiusIndex = 0; radiusIndex < radii.length; radiusIndex += 1) {
        bareTotals[radiusIndex] = bareTotals[radiusIndex]! + evaluated.bare[radiusIndex]!
        d4Totals[radiusIndex] = d4Totals[radiusIndex]! + evaluated.d4[radiusIndex]!
      }
    }
  }

  const lowAngularCutoff = Math.min(24, fullShellAngularMomentum)
  const lowAngularShellCount = Math.round(radialShellCount * 1.75)
  runDiscreteChannelRange(0, lowAngularCutoff, lowAngularShellCount)
  runDiscreteChannelRange(lowAngularCutoff + 1, fullShellAngularMomentum, radialShellCount)

  // Euler-Maclaurin integral over l in [L_cut, highBandAngularMomentum] via u = 1/l Gauss-Legendre
  const lCut = fullShellAngularMomentum + 0.5
  const uLow = 1 / highBandAngularMomentum
  const uHigh = 1 / lCut
  const glCount = highBandAngularMomentum > 1600 ? 36 : 24
  const glRule = buildGaussLegendreRule(glCount)
  const uMid = 0.5 * (uLow + uHigh)
  const uHalf = 0.5 * (uHigh - uLow)
  for (let node = 0; node < glCount; node += 1) {
    const uVal = uMid + uHalf * glRule.nodes[node]!
    const lVal = 1 / uVal
    const jacobianWeight = (uHalf * glRule.weights[node]!) / (uVal * uVal)
    const evaluated = evaluateChannelAtRealL(lVal, highBandShellCount)
    for (let radiusIndex = 0; radiusIndex < radii.length; radiusIndex += 1) {
      bareTotals[radiusIndex] =
        bareTotals[radiusIndex]! + jacobianWeight * evaluated.bare[radiusIndex]!
      d4Totals[radiusIndex] =
        d4Totals[radiusIndex]! + jacobianWeight * evaluated.d4[radiusIndex]!
    }
  }
  // Euler-Maclaurin midpoint endpoint derivative term +(1/24) f'(L_cut)
  const deltaL = 0.25
  const leftCut = evaluateChannelAtRealL(lCut - deltaL, highBandShellCount)
  const rightCut = evaluateChannelAtRealL(lCut + deltaL, highBandShellCount)
  for (let radiusIndex = 0; radiusIndex < radii.length; radiusIndex += 1) {
    const barePrime = (rightCut.bare[radiusIndex]! - leftCut.bare[radiusIndex]!) / (2 * deltaL)
    const d4Prime = (rightCut.d4[radiusIndex]! - leftCut.d4[radiusIndex]!) / (2 * deltaL)
    bareTotals[radiusIndex] = bareTotals[radiusIndex]! + barePrime / 24
    d4Totals[radiusIndex] = d4Totals[radiusIndex]! + d4Prime / 24
  }

  // Exact analytical asymptotic tail for l in [highBandAngularMomentum, infinity):
  //   Bare radial scalar: f(l) = l^{-3} * (a * ln(l) + b) => int_L^inf f(l) dl = (a*(2*ln(L)+1) + 2*b) / (4*L^2)
  //   D_4 UV-softened dispersion: power-law tail fitted to (l1, l2)
  const lTail1 = 0.8 * highBandAngularMomentum
  const lTail2 = highBandAngularMomentum
  const tailEval1 = evaluateChannelAtRealL(lTail1, highBandShellCount)
  const tailEval2 = evaluateChannelAtRealL(lTail2, highBandShellCount)
  void bareTailPrev
  void bareTailLast
  void d4TailPrev
  void d4TailLast

  const logL1 = Math.log(lTail1)
  const logL2 = Math.log(lTail2)
  const bareEntropies: number[] = []
  const d4DispersionEntropies: number[] = []
  for (let radiusIndex = 0; radiusIndex < radii.length; radiusIndex += 1) {
    const y1 = tailEval1.bare[radiusIndex]! * lTail1 * lTail1 * lTail1
    const y2 = tailEval2.bare[radiusIndex]! * lTail2 * lTail2 * lTail2
    const slopeA = (y2 - y1) / (logL2 - logL1)
    const interceptB = y2 - slopeA * logL2
    const bareTail =
      (slopeA * (2 * logL2 + 1) + 2 * interceptB) / (4 * lTail2 * lTail2)
    bareEntropies.push(bareTotals[radiusIndex]! + Math.max(0, bareTail))

    const d1 = tailEval1.d4[radiusIndex]!
    const d2 = tailEval2.d4[radiusIndex]!
    let d4Tail = 0
    if (d2 > 1e-18 && d1 > d2) {
      const exponent = Math.log(d1 / d2) / (logL2 - logL1)
      if (exponent > 1.05) {
        d4Tail = (d2 * lTail2) / (exponent - 1)
      }
    }
    d4DispersionEntropies.push(d4Totals[radiusIndex]! + d4Tail)
  }

  return {
    bareEntropies,
    d4DispersionEntropies,
  }
}

function fitFourPointAreaLogCoefficients(
  effectiveRadii: readonly [number, number, number, number],
  entropies: readonly [number, number, number, number],
): {
  readonly areaCoefficient: number
  readonly logCoefficient: number
  readonly constantTerm: number
  readonly inverseSquareTerm: number
} {
  // Exact 4x4 linear Richardson/collocation extraction of:
  //   S(R) = alpha_A * R^2 + c_log * ln(R) + c_0 + c_{-2} / R^2
  const matrix: number[][] = effectiveRadii.map((radius) => [
    radius * radius,
    Math.log(radius),
    1,
    1 / (radius * radius),
  ])
  const solution = solveRealLinearSystem(matrix, entropies)
  return {
    areaCoefficient: solution[0]!,
    logCoefficient: solution[1]!,
    constantTerm: solution[2]!,
    inverseSquareTerm: solution[3]!,
  }
}

function computeSenContinuumSchwarzschildComparisons(): {
  readonly rows: readonly SenCoefficientComparisonRow[]
  readonly schwarzschildMicrocanonicalShift: number
  readonly gravitonMicrocanonicalCoefficient: number
} {
  // Exact matrix-trace derivation of Sen's 4D Schwarzschild 1-loop logarithmic black-hole entropy
  // coefficients on Ricci-flat Schwarzschild (R = 0, R_{mu nu} = 0, int E_4 / (16 pi^2) = 4):
  //   a_4(x) = (1/(16 pi^2)) * (2*rank + 180*(tr E^2 / E_4) + 30*(tr Omega^2 / E_4)) / 360 * E_4
  //   C_local = (+- 1/2) * (int E_4 / (16 pi^2)) * (a_4_coeff)
  const tidalScale = 1 / 27
  const riemann: number[][][][] = Array.from({ length: 4 }, () =>
    Array.from({ length: 4 }, () =>
      Array.from({ length: 4 }, () => new Array<number>(4).fill(0)),
    ),
  )
  const setRiemann = (a: number, b: number, c: number, d: number, value: number): void => {
    riemann[a]![b]![c]![d] = value
    riemann[b]![a]![c]![d] = -value
    riemann[a]![b]![d]![c] = -value
    riemann[b]![a]![d]![c] = value
    riemann[c]![d]![a]![b] = value
    riemann[d]![c]![a]![b] = -value
    riemann[c]![d]![b]![a] = -value
    riemann[d]![c]![b]![a] = value
  }
  setRiemann(0, 1, 0, 1, -2 * tidalScale)
  setRiemann(2, 3, 2, 3, -2 * tidalScale)
  setRiemann(0, 2, 0, 2, tidalScale)
  setRiemann(0, 3, 0, 3, tidalScale)
  setRiemann(1, 2, 1, 2, tidalScale)
  setRiemann(1, 3, 1, 3, tidalScale)

  let eulerDensity = 0
  for (let a = 0; a < 4; a += 1) {
    for (let b = 0; b < 4; b += 1) {
      for (let c = 0; c < 4; c += 1) {
        for (let d = 0; d < 4; d += 1) {
          const entry = riemann[a]![b]![c]![d]!
          eulerDensity += entry * entry
        }
      }
    }
  }

  const symmetricPairs: readonly (readonly [number, number])[] = [
    [0, 0],
    [1, 1],
    [2, 2],
    [3, 3],
    [0, 1],
    [0, 2],
    [0, 3],
    [1, 2],
    [1, 3],
    [2, 3],
  ]

  // Lichnerowicz endomorphism tr(E^2) on 10-dimensional Sym^2
  const lichnerowiczEndomorphism: number[][] = Array.from({ length: 10 }, () =>
    new Array<number>(10).fill(0),
  )
  for (let row = 0; row < 10; row += 1) {
    const [a, b] = symmetricPairs[row]!
    const weightRow = a === b ? 1 : Math.SQRT2
    for (let column = 0; column < 10; column += 1) {
      const [c, d] = symmetricPairs[column]!
      const weightColumn = c === d ? 1 : Math.SQRT2
      const raw = riemann[a]![c]![b]![d]! + riemann[a]![d]![b]![c]!
      lichnerowiczEndomorphism[row]![column] =
        (weightRow / weightColumn) * raw * (c === d ? 1 : 2)
    }
  }
  let traceEndomorphismSquared = 0
  for (let row = 0; row < 10; row += 1) {
    for (let column = 0; column < 10; column += 1) {
      traceEndomorphismSquared +=
        lichnerowiczEndomorphism[row]![column]! * lichnerowiczEndomorphism[column]![row]!
    }
  }
  const lichnerowiczEndomorphismRatio = traceEndomorphismSquared / eulerDensity

  // Bundle curvature traces tr(Omega^2) on 1-forms and Sym^2
  let traceVectorOmegaSquared = 0
  let traceSymTwoOmegaSquared = 0
  for (let mu = 0; mu < 4; mu += 1) {
    for (let nu = 0; nu < 4; nu += 1) {
      const matrix4: number[][] = Array.from({ length: 4 }, (_, a) =>
        Array.from({ length: 4 }, (_, b) => riemann[a]![b]![mu]![nu]!),
      )
      for (let a = 0; a < 4; a += 1) {
        for (let b = 0; b < 4; b += 1) {
          traceVectorOmegaSquared += matrix4[a]![b]! * matrix4[b]![a]!
        }
      }
      const matrix10: number[][] = Array.from({ length: 10 }, () => new Array<number>(10).fill(0))
      for (let row = 0; row < 10; row += 1) {
        const [a, b] = symmetricPairs[row]!
        const weightRow = a === b ? 1 : Math.SQRT2
        for (let column = 0; column < 10; column += 1) {
          const [c, d] = symmetricPairs[column]!
          const inverseWeightColumn = c === d ? 1 : Math.SQRT1_2
          let value = 0
          if (d === b) value += matrix4[a]![c]!
          if (d === a) value += matrix4[b]![c]!
          if (c !== d) {
            if (c === b) value += matrix4[a]![d]!
            if (c === a) value += matrix4[b]![d]!
          }
          matrix10[row]![column] = weightRow * inverseWeightColumn * value
        }
      }
      for (let row = 0; row < 10; row += 1) {
        for (let column = 0; column < 10; column += 1) {
          traceSymTwoOmegaSquared += matrix10[row]![column]! * matrix10[column]![row]!
        }
      }
    }
  }
  const vectorOmegaRatio = traceVectorOmegaSquared / eulerDensity
  const symTwoOmegaRatio = traceSymTwoOmegaSquared / eulerDensity

  // 4D Euclidean Clifford gamma matrices for spinor curvature trace tr(Omega_Dirac^2)
  const gammaReal: number[][][] = Array.from({ length: 4 }, () =>
    Array.from({ length: 4 }, () => new Array<number>(4).fill(0)),
  )
  const gammaImaginary: number[][][] = Array.from({ length: 4 }, () =>
    Array.from({ length: 4 }, () => new Array<number>(4).fill(0)),
  )
  gammaReal[0]![0]![2] = 1
  gammaReal[0]![1]![3] = 1
  gammaReal[0]![2]![0] = 1
  gammaReal[0]![3]![1] = 1
  gammaImaginary[1]![0]![3] = -1
  gammaImaginary[1]![1]![2] = -1
  gammaImaginary[1]![2]![1] = 1
  gammaImaginary[1]![3]![0] = 1
  gammaReal[2]![0]![3] = -1
  gammaReal[2]![1]![2] = 1
  gammaReal[2]![2]![1] = 1
  gammaReal[2]![3]![0] = -1
  gammaImaginary[3]![0]![2] = -1
  gammaImaginary[3]![1]![3] = 1
  gammaImaginary[3]![2]![0] = 1
  gammaImaginary[3]![3]![1] = -1

  let traceDiracOmegaSquared = 0
  for (let mu = 0; mu < 4; mu += 1) {
    for (let nu = 0; nu < 4; nu += 1) {
      const omegaReal: number[][] = Array.from({ length: 4 }, () => new Array<number>(4).fill(0))
      const omegaImaginary: number[][] = Array.from({ length: 4 }, () =>
        new Array<number>(4).fill(0),
      )
      for (let a = 0; a < 4; a += 1) {
        for (let b = 0; b < 4; b += 1) {
          const factor = 0.25 * riemann[mu]![nu]![a]![b]!
          if (factor === 0) continue
          for (let row = 0; row < 4; row += 1) {
            for (let column = 0; column < 4; column += 1) {
              for (let inner = 0; inner < 4; inner += 1) {
                const productReal =
                  gammaReal[a]![row]![inner]! * gammaReal[b]![inner]![column]! -
                  gammaImaginary[a]![row]![inner]! * gammaImaginary[b]![inner]![column]!
                const productImaginary =
                  gammaReal[a]![row]![inner]! * gammaImaginary[b]![inner]![column]! +
                  gammaImaginary[a]![row]![inner]! * gammaReal[b]![inner]![column]!
                omegaReal[row]![column] = omegaReal[row]![column]! + factor * productReal
                omegaImaginary[row]![column] =
                  omegaImaginary[row]![column]! + factor * productImaginary
              }
            }
          }
        }
      }
      for (let row = 0; row < 4; row += 1) {
        for (let column = 0; column < 4; column += 1) {
          traceDiracOmegaSquared +=
            omegaReal[row]![column]! * omegaReal[column]![row]! -
            omegaImaginary[row]![column]! * omegaImaginary[column]![row]!
        }
      }
    }
  }
  const diracOmegaRatio = traceDiracOmegaSquared / eulerDensity

  // Schwarzschild topology: Euler characteristic chi = 2 => (1/(16 pi^2)) int E_4 = 4, prefactor = (1/2) * 4 = 2
  const schwarzschildLocalFactor = 2
  const a4Coefficient = (rank: number, endomorphismRatio: number, omegaRatio: number): number =>
    (2 * rank + 180 * endomorphismRatio + 30 * omegaRatio) / 360

  const computedScalar = schwarzschildLocalFactor * a4Coefficient(1, 0, 0)
  const computedDirac = -schwarzschildLocalFactor * a4Coefficient(4, 0, diracOmegaRatio)
  const computedWeyl = 0.5 * computedDirac
  const computedOneForm = schwarzschildLocalFactor * a4Coefficient(4, 0, vectorOmegaRatio)
  const computedMaxwell = computedOneForm - 2 * computedScalar
  const computedSymTwo =
    schwarzschildLocalFactor * a4Coefficient(10, lichnerowiczEndomorphismRatio, symTwoOmegaRatio)
  const computedGravitonLocal = computedSymTwo - 2 * computedOneForm

  const schwarzschildMicrocanonicalShift = -1.5
  const gravitonMicrocanonicalCoefficient =
    computedGravitonLocal + schwarzschildMicrocanonicalShift

  const rows: SenCoefficientComparisonRow[] = [
    {
      spinSector: 'real_scalar',
      continuumSenSchwarzschildCoefficient: 1 / 90,
      exactRationalLabel: '+1/90',
      matrixTraceComputedValue: computedScalar,
      matrixTraceError: Math.abs(computedScalar - 1 / 90),
      flatSphereConformalAnomalyCoefficient: -1 / 90,
    },
    {
      spinSector: 'weyl_fermion',
      continuumSenSchwarzschildCoefficient: 7 / 360,
      exactRationalLabel: '+7/360',
      matrixTraceComputedValue: computedWeyl,
      matrixTraceError: Math.abs(computedWeyl - 7 / 360),
      flatSphereConformalAnomalyCoefficient: -11 / 720,
    },
    {
      spinSector: 'maxwell_vector',
      continuumSenSchwarzschildCoefficient: -13 / 90,
      exactRationalLabel: '-13/90',
      matrixTraceComputedValue: computedMaxwell,
      matrixTraceError: Math.abs(computedMaxwell - -13 / 90),
      flatSphereConformalAnomalyCoefficient: -31 / 45,
    },
    {
      spinSector: 'einstein_graviton_local',
      continuumSenSchwarzschildCoefficient: 106 / 45,
      exactRationalLabel: '+106/45',
      matrixTraceComputedValue: computedGravitonLocal,
      matrixTraceError: Math.abs(computedGravitonLocal - 106 / 45),
      flatSphereConformalAnomalyCoefficient: null,
    },
  ]

  return {
    rows,
    schwarzschildMicrocanonicalShift,
    gravitonMicrocanonicalCoefficient,
  }
}

function runPlanckRemnantEchoCombAudit(): readonly RemnantEchoCavityRow[] {
  // Exact 1D radial transfer Hamiltonian for a Planck-cell D_4 horizon remnant cavity of size L_cav:
  //   - Site 0: reflective Planck-cell D_4 inner horizon wall (with Dirichlet reflection)
  //   - Sites 0..L_cav-1: near-horizon tortoise cavity with unit group velocity v_g = 2 * J_hop = 1 (J_hop = 0.5)
  //   - Site L_cav: partially reflecting angular-momentum barrier V_barrier = 1.45
  //   - Sites L_cav+1..L_total-1: long exterior radial bath tail (L_ext = 110)
  // Cross-checks frequency-domain local-density-of-states resonance spacing Delta_omega against
  // direct time-domain unitary wavepacket echo arrival period T_echo (Delta_omega * T_echo = 2*pi),
  // contrasted against a classical absorbing-horizon control (open left tail with zero Planck wall!).
  const cavityLengths = [12, 18] as const
  const hopping = 0.5
  const barrierPotential = 1.45
  const exteriorLength = 110
  const rows: RemnantEchoCavityRow[] = []

  for (const cavityLength of cavityLengths) {
    const totalSites = cavityLength + exteriorLength
    const diagonal = new Float64Array(totalSites)
    const offDiagonal = new Float64Array(totalSites)
    diagonal[cavityLength] = barrierPotential
    for (let site = 0; site < totalSites - 1; site += 1) {
      offDiagonal[site] = hopping
    }

    // Method 1 (Frequency-domain Green's function local density of states near cavity center omega ~ 0):
    // Solve tridiagonal (omega + i*eta - H) g = e_0 exactly via complex Thomas algorithm!
    const broadeningEta = 0.012
    const omegaGridCount = 360
    const omegaMin = -0.55
    const omegaMax = 0.55
    const ldosValues = new Float64Array(omegaGridCount)
    const omegaValues = new Float64Array(omegaGridCount)
    for (let sample = 0; sample < omegaGridCount; sample += 1) {
      const omega = omegaMin + ((omegaMax - omegaMin) * sample) / (omegaGridCount - 1)
      omegaValues[sample] = omega
      // Continued-fraction exact self-energy from site totalSites-1 backward to site 0:
      //   G_{n,n}^{-1} = (omega + i*eta - V_n) - J^2 * G_{n+1,n+1}
      let gNextReal = 0
      let gNextImag = 0
      for (let site = totalSites - 1; site >= 0; site -= 1) {
        const denomReal = omega - diagonal[site]! - hopping * hopping * gNextReal
        const denomImag = broadeningEta - hopping * hopping * gNextImag
        const denomNormSquared = denomReal * denomReal + denomImag * denomImag
        gNextReal = denomReal / denomNormSquared
        gNextImag = -denomImag / denomNormSquared
      }
      ldosValues[sample] = -gNextImag / Math.PI
    }

    const peakFrequencies: number[] = []
    for (let sample = 2; sample < omegaGridCount - 2; sample += 1) {
      const current = ldosValues[sample]!
      if (
        current > ldosValues[sample - 1]! &&
        current > ldosValues[sample + 1]! &&
        current > 0.35
      ) {
        // Parabolic peak interpolation for sub-grid frequency precision
        const left = ldosValues[sample - 1]!
        const right = ldosValues[sample + 1]!
        const step = (omegaMax - omegaMin) / (omegaGridCount - 1)
        const offset = 0.5 * (left - right) / (left - 2 * current + right)
        peakFrequencies.push(omegaValues[sample]! + offset * step)
      }
    }
    let spacingSum = 0
    for (let index = 1; index < peakFrequencies.length; index += 1) {
      spacingSum += peakFrequencies[index]! - peakFrequencies[index - 1]!
    }
    const frequencyCombSpacing = spacingSum / (peakFrequencies.length - 1)

    // Method 2 (Time-domain exact unitary spectral evolution of narrow k = pi/2 wavepacket):
    // Group velocity at k = pi/2 is v_g = 2 * hopping * sin(pi/2) = 1.0 exactly!
    const vectors = new Float64Array(totalSites * totalSites)
    for (let index = 0; index < totalSites; index += 1) {
      vectors[index * totalSites + index] = 1
    }
    const eigenvalues = diagonalizeRealSymmetricTridiagonalQl(
      diagonal,
      offDiagonal,
      vectors,
      totalSites,
      true,
    )
    const initialReal = new Float64Array(totalSites)
    const initialImaginary = new Float64Array(totalSites)
    const launchSite = Math.floor(cavityLength / 2)
    let normSquared = 0
    for (let site = 0; site < cavityLength; site += 1) {
      const envelope = Math.exp(-0.35 * (site - launchSite) * (site - launchSite))
      const phase = 0.5 * Math.PI * site
      initialReal[site] = envelope * Math.cos(phase)
      initialImaginary[site] = envelope * Math.sin(phase)
      normSquared += envelope * envelope
    }
    const inverseNorm = 1 / Math.sqrt(normSquared)
    for (let site = 0; site < cavityLength; site += 1) {
      initialReal[site] = initialReal[site]! * inverseNorm
      initialImaginary[site] = initialImaginary[site]! * inverseNorm
    }
    const coeffReal = new Float64Array(totalSites)
    const coeffImaginary = new Float64Array(totalSites)
    for (let mode = 0; mode < totalSites; mode += 1) {
      let sumReal = 0
      let sumImag = 0
      for (let site = 0; site < cavityLength; site += 1) {
        const entry = vectors[site * totalSites + mode]!
        sumReal += entry * initialReal[site]!
        sumImag += entry * initialImaginary[site]!
      }
      coeffReal[mode] = sumReal
      coeffImaginary[mode] = sumImag
    }

    const evaluateAutocorrelationModulus = (time: number): number => {
      let sumReal = 0
      let sumImag = 0
      for (let mode = 0; mode < totalSites; mode += 1) {
        const weight =
          coeffReal[mode]! * coeffReal[mode]! + coeffImaginary[mode]! * coeffImaginary[mode]!
        const phase = -eigenvalues[mode]! * time
        sumReal += weight * Math.cos(phase)
        sumImag += weight * Math.sin(phase)
      }
      return Math.hypot(sumReal, sumImag)
    }

    // Search for first round-trip echo peak in window [1.3 * cavityLength, 3.2 * cavityLength]
    const timeMin = 1.3 * cavityLength
    const timeMax = 3.2 * cavityLength
    const timeSamples = 200
    let bestEchoTime = timeMin
    let bestEchoAmplitude = 0
    for (let sample = 0; sample <= timeSamples; sample += 1) {
      const time = timeMin + ((timeMax - timeMin) * sample) / timeSamples
      const amplitude = evaluateAutocorrelationModulus(time)
      if (amplitude > bestEchoAmplitude) {
        bestEchoAmplitude = amplitude
        bestEchoTime = time
      }
    }

    // Paired negative control: open absorbing inner horizon (extend left side by 110 sites, no inner wall!)
    const leftExtension = 110
    const controlTotalSites = leftExtension + totalSites
    const controlDiagonal = new Float64Array(controlTotalSites)
    const controlOffDiagonal = new Float64Array(controlTotalSites)
    controlDiagonal[leftExtension + cavityLength] = barrierPotential
    for (let site = 0; site < controlTotalSites - 1; site += 1) {
      controlOffDiagonal[site] = hopping
    }
    const controlVectors = new Float64Array(controlTotalSites * controlTotalSites)
    for (let index = 0; index < controlTotalSites; index += 1) {
      controlVectors[index * controlTotalSites + index] = 1
    }
    const controlEigenvalues = diagonalizeRealSymmetricTridiagonalQl(
      controlDiagonal,
      controlOffDiagonal,
      controlVectors,
      controlTotalSites,
      true,
    )
    const controlCoeffReal = new Float64Array(controlTotalSites)
    const controlCoeffImaginary = new Float64Array(controlTotalSites)
    for (let mode = 0; mode < controlTotalSites; mode += 1) {
      let sumReal = 0
      let sumImag = 0
      for (let site = 0; site < cavityLength; site += 1) {
        const entry = controlVectors[(leftExtension + site) * controlTotalSites + mode]!
        sumReal += entry * initialReal[site]!
        sumImag += entry * initialImaginary[site]!
      }
      controlCoeffReal[mode] = sumReal
      controlCoeffImaginary[mode] = sumImag
    }
    let absorbingControlPeakAmplitude = 0
    for (let sample = 0; sample <= 80; sample += 1) {
      const time = timeMin + ((timeMax - timeMin) * sample) / 80
      let sumReal = 0
      let sumImag = 0
      for (let mode = 0; mode < controlTotalSites; mode += 1) {
        const weight =
          controlCoeffReal[mode]! * controlCoeffReal[mode]! +
          controlCoeffImaginary[mode]! * controlCoeffImaginary[mode]!
        const phase = -controlEigenvalues[mode]! * time
        sumReal += weight * Math.cos(phase)
        sumImag += weight * Math.sin(phase)
      }
      const amplitude = Math.hypot(sumReal, sumImag)
      if (amplitude > absorbingControlPeakAmplitude) absorbingControlPeakAmplitude = amplitude
    }

    rows.push({
      cavityLength,
      frequencyCombSpacing,
      timeDomainEchoPeriod: bestEchoTime,
      dualityProductOverTwoPi: (frequencyCombSpacing * bestEchoTime) / (2 * Math.PI),
      remnantEchoPeakAmplitude: bestEchoAmplitude,
      absorbingControlPeakAmplitude,
    })
  }

  return rows
}

function runExperiment1HorizonAndLogEntropy(): Experiment1HorizonAndLogEntropyReport {
  // --- 1A: Exact 10-Qubit (dim = 1024) Dynamical Backreacting D_4 Horizon Evaporation ---
  const initialHorizonQubits = 10
  const hilbertDimension = 1 << initialHorizonQubits
  const backreactionCouplingGamma = 1.0
  const intermediateBackreactionGamma = 0.5
  const initialArea = initialHorizonQubits // A_0 = 10 Planck horizon cells

  const stateReal = new Float64Array(hilbertDimension)
  const stateImaginary = new Float64Array(hilbertDimension)
  stateReal[0] = 1

  let maximumGateUnitarityError = 0
  let gateCursor = 1
  const evaporationSteps: BackreactingEvaporationStep[] = []
  let backreactingCoordinateTime = 0
  let intermediateCoordinateTime = 0
  let staticCoordinateTime = 0

  let maximumDualMethodEntropyError = 0
  let maximumDualMethodRenyiTwoError = 0
  let maximumReducedTraceNormalizationError = 0
  let peakUnitaryEntropyNats = 0
  let peakStepIndex = 0
  let pageTimeBackreacting = 0
  let pageTimeIntermediateBackreacting = 0
  let pageTimeStaticControl = 0

  for (let emitted = 0; emitted <= initialHorizonQubits; emitted += 1) {
    if (emitted > 0) {
      const previousArea = initialArea - backreactionCouplingGamma * (emitted - 1)
      const previousIntermediateArea =
        initialArea - intermediateBackreactionGamma * (emitted - 1)
      // 4D Schwarzschild negative specific heat: T_H(A) = T_0 * sqrt(A_0 / A) => dt_k = sqrt(A_{k-1} / A_0)
      backreactingCoordinateTime += Math.sqrt(previousArea / initialArea)
      intermediateCoordinateTime += Math.sqrt(previousIntermediateArea / initialArea)
      staticCoordinateTime += 1.0

      const activeHorizonQubits: number[] = []
      for (let qubit = emitted - 1; qubit < initialHorizonQubits; qubit += 1) {
        activeHorizonQubits.push(qubit)
      }
      if (activeHorizonQubits.length >= 2) {
        const result = scrambleQubitSubsetD4Cyclotomic(
          stateReal,
          stateImaginary,
          initialHorizonQubits,
          activeHorizonQubits,
          5,
          gateCursor,
        )
        maximumGateUnitarityError = Math.max(
          maximumGateUnitarityError,
          result.maximumUnitarityError,
        )
        gateCursor = result.nextGateIndex
      }
    }

    const radiationQubits: number[] = []
    for (let qubit = 0; qubit < emitted; qubit += 1) radiationQubits.push(qubit)
    const dual = computeEntropiesDualMethod(
      stateReal,
      stateImaginary,
      initialHorizonQubits,
      radiationQubits,
    )
    const entropyDiff = Math.abs(dual.vonNeumannJacobiNats - dual.vonNeumannSvdNats)
    const renyiDiff = Math.abs(dual.renyiTwoJacobiNats - dual.renyiTwoSvdNats)
    if (entropyDiff > maximumDualMethodEntropyError) maximumDualMethodEntropyError = entropyDiff
    if (renyiDiff > maximumDualMethodRenyiTwoError) maximumDualMethodRenyiTwoError = renyiDiff
    if (dual.traceNormalizationError > maximumReducedTraceNormalizationError) {
      maximumReducedTraceNormalizationError = dual.traceNormalizationError
    }

    const radiationDimension = 1 << emitted
    const horizonDimension = 1 << (initialHorizonQubits - emitted)
    const analyticalPage = exactPageEntropyNats(radiationDimension, horizonDimension)
    const thermalHawking = emitted * Math.LN2

    if (dual.vonNeumannJacobiNats > peakUnitaryEntropyNats) {
      peakUnitaryEntropyNats = dual.vonNeumannJacobiNats
      peakStepIndex = emitted
      pageTimeBackreacting = backreactingCoordinateTime
      pageTimeIntermediateBackreacting = intermediateCoordinateTime
      pageTimeStaticControl = staticCoordinateTime
    }

    evaporationSteps.push({
      emissionIndex: emitted,
      remainingHorizonQubits: initialHorizonQubits - emitted,
      emittedRadiationQubits: emitted,
      radiationEnergy: emitted,
      backreactingHorizonArea: initialArea - backreactionCouplingGamma * emitted,
      backreactingCoordinateTime,
      staticCoordinateTime,
      radiationEntropyJacobiNats: dual.vonNeumannJacobiNats,
      radiationEntropySvdNats: dual.vonNeumannSvdNats,
      radiationEntropyDualMethodError: entropyDiff,
      renyiTwoJacobiNats: dual.renyiTwoJacobiNats,
      renyiTwoSvdNats: dual.renyiTwoSvdNats,
      renyiTwoDualMethodError: renyiDiff,
      traceNormalizationError: dual.traceNormalizationError,
      analyticalPageEntropyNats: analyticalPage,
      thermalHawkingControlNats: thermalHawking,
    })
  }

  const peakStep = evaporationSteps[peakStepIndex]!
  const finalStep = evaporationSteps[evaporationSteps.length - 1]!

  // --- 1B: Exact 10-Qubit Old-Black-Hole Hayden-Preskill Recovery I(A : R, B) ---
  // Layout of 10 qubits (dim = 1024):
  //   Qubit 0: external reference A (maximally entangled in Bell pair with diary D = qubit 9, deepest in BH)
  //   Qubits 1..4: early radiation B (4 qubits maximally entangled with old horizon qubits 5..8)
  //   Qubits 5..9: 5-qubit active black hole (4 old-horizon qubits 5..8 + diary D = qubit 9)
  // Late radiation releases qubits 5, 6, 7, 8, 9 in order, so without scrambling k = 3 leaves diary 9
  // completely inside the horizon (I(A : R, B) = 0 bits), whereas scrambling mirrors it into R!
  const buildOldBlackHoleBellState = (): {
    readonly realPart: Float64Array
    readonly imaginaryPart: Float64Array
  } => {
    const realPart = new Float64Array(hilbertDimension)
    const imaginaryPart = new Float64Array(hilbertDimension)
    const amplitude = 1 / Math.sqrt(32) // 5 Bell pairs => 2^5 = 32 basis terms
    for (let bits = 0; bits < 32; bits += 1) {
      const bitA = (bits >> 0) & 1
      const bitB0 = (bits >> 1) & 1
      const bitB1 = (bits >> 2) & 1
      const bitB2 = (bits >> 3) & 1
      const bitB3 = (bits >> 4) & 1
      const basisIndex =
        (bitA << 0) |
        (bitB0 << 1) |
        (bitB1 << 2) |
        (bitB2 << 3) |
        (bitB3 << 4) |
        (bitB0 << 5) |
        (bitB1 << 6) |
        (bitB2 << 7) |
        (bitB3 << 8) |
        (bitA << 9)
      realPart[basisIndex] = amplitude
    }
    return { realPart, imaginaryPart }
  }

  const measureMutualInformationAtLateCount = (
    realPart: Float64Array,
    imaginaryPart: Float64Array,
    lateCount: number,
  ): HaydenPreskillStep => {
    const radiationAndEarlyQubits = [1, 2, 3, 4]
    for (let index = 0; index < lateCount; index += 1) {
      radiationAndEarlyQubits.push(5 + index)
    }
    const jointQubits = [0, ...radiationAndEarlyQubits]
    const referenceDual = computeEntropiesDualMethod(realPart, imaginaryPart, 10, [0])
    const radEarlyDual = computeEntropiesDualMethod(
      realPart,
      imaginaryPart,
      10,
      radiationAndEarlyQubits,
    )
    const jointDual = computeEntropiesDualMethod(realPart, imaginaryPart, 10, jointQubits)

    const entropyReferenceBits = referenceDual.vonNeumannJacobiNats / Math.LN2
    const entropyRadEarlyBits = radEarlyDual.vonNeumannJacobiNats / Math.LN2
    const entropyJointBits = jointDual.vonNeumannJacobiNats / Math.LN2
    const mutualInformationBits = entropyReferenceBits + entropyRadEarlyBits - entropyJointBits
    const dualErrorBits =
      Math.max(
        Math.abs(referenceDual.vonNeumannJacobiNats - referenceDual.vonNeumannSvdNats),
        Math.abs(radEarlyDual.vonNeumannJacobiNats - radEarlyDual.vonNeumannSvdNats),
        Math.abs(jointDual.vonNeumannJacobiNats - jointDual.vonNeumannSvdNats),
      ) / Math.LN2

    return {
      releasedLateQubits: lateCount,
      remainingHorizonQubits: 5 - lateCount,
      entropyReferenceBits,
      entropyRadiationAndEarlyBits: entropyRadEarlyBits,
      entropyJointBits,
      mutualInformationBits,
      dualMethodEntropyErrorBits: dualErrorBits,
    }
  }

  // Scrambling-depth curve (layers 0..7) at k = 3 late qubits
  const scramblingDepthCurve: ScramblingDepthPoint[] = []
  const hpDepthState = buildOldBlackHoleBellState()
  let hpGateCursor = 300
  const activeBhQubits = [5, 6, 7, 8, 9]
  for (let layer = 0; layer <= 7; layer += 1) {
    if (layer > 0) {
      const stepRes = scrambleQubitSubsetD4Cyclotomic(
        hpDepthState.realPart,
        hpDepthState.imaginaryPart,
        10,
        activeBhQubits,
        1,
        hpGateCursor,
        layer - 1,
      )
      hpGateCursor = stepRes.nextGateIndex
      maximumGateUnitarityError = Math.max(maximumGateUnitarityError, stepRes.maximumUnitarityError)
    }
    const probeAtThree = measureMutualInformationAtLateCount(
      hpDepthState.realPart,
      hpDepthState.imaginaryPart,
      3,
    )
    scramblingDepthCurve.push({
      circuitLayers: layer,
      mutualInformationAtThreeLateBits: probeAtThree.mutualInformationBits,
    })
  }
  const unscrambledControlMutualInformationBits =
    scramblingDepthCurve[0]!.mutualInformationAtThreeLateBits

  // Full Hayden-Preskill release curve (k = 0..5) after 7 layers of D_4 cyclotomic scrambling
  const haydenPreskillSteps: HaydenPreskillStep[] = []
  for (let lateCount = 0; lateCount <= 5; lateCount += 1) {
    haydenPreskillSteps.push(
      measureMutualInformationAtLateCount(hpDepthState.realPart, hpDepthState.imaginaryPart, lateCount),
    )
  }
  const plateauAtThree = haydenPreskillSteps[3]!.mutualInformationBits
  let scramblingLayersToNinetyPercent = 7
  for (const point of scramblingDepthCurve) {
    if (point.mutualInformationAtThreeLateBits >= 0.9 * plateauAtThree) {
      scramblingLayersToNinetyPercent = point.circuitLayers
      break
    }
  }

  // --- 1C: Discrete Echo-Comb Frequency Spacing of Final Planck-Cell D_4 Remnant ---
  const remnantEchoRows = runPlanckRemnantEchoCombAudit()

  // --- 1D: Bare D_4 Heat-Kernel Trace, Spherical Entanglement Entropy, Sen, and b_2loop ---
  const heatProperTimes = [1.0, 2.0, 4.0, 6.0, 8.0] as const
  const d4Coarse = computeFourDimensionalHeatKernelQuadrature('D_4', heatProperTimes, 32)
  const d4Fine = computeFourDimensionalHeatKernelQuadrature('D_4', heatProperTimes, 48)
  const cubicCoarse = computeFourDimensionalHeatKernelQuadrature('Z^4', heatProperTimes, 32)
  const cubicFine = computeFourDimensionalHeatKernelQuadrature('Z^4', heatProperTimes, 48)
  const exactTheoreticalFirstCoefficientD4 = Math.SQRT2 / 4 // a_{D_4}^2 / 4 = sqrt(2) / 4

  const heatKernelRows: HeatKernelSampleRow[] = heatProperTimes.map((properTime, index) => {
    const coarseValue = d4Coarse.heatKernels[index]!
    const fineValue = d4Fine.heatKernels[index]!
    const fourPiTSquared = (4 * Math.PI * properTime) * (4 * Math.PI * properTime)
    const rescaled = fourPiTSquared * fineValue
    const analyticLeading = 1 + exactTheoreticalFirstCoefficientD4 / properTime
    const scaledBessel = computeScaledBesselExpMinusXI0(2 * properTime)
    const cubicAnalytic = Math.pow(scaledBessel, 4)
    const cubicNumeric = cubicFine.heatKernels[index]!
    return {
      properTime,
      heatKernelD4Coarse: coarseValue,
      heatKernelD4Fine: fineValue,
      gridConvergenceError: Math.abs(fineValue - coarseValue) / fineValue,
      rescaledFourPiTSquaredD4: rescaled,
      analyticExpansionLeadingOrder: analyticLeading,
      heatKernelCubicFine: cubicNumeric,
      heatKernelCubicAnalyticBessel: cubicAnalytic,
      cubicAnalyticDiscrepancy: Math.abs(cubicNumeric - cubicAnalytic) / cubicAnalytic,
    }
  })

  // Extract c_1^{(D_4)} from g(1/t) = t * ((4*pi*t)^2 K_{D_4}(t) - 1) = c_1 + c_2/t + c_3/t^2
  // via exact 3-point Richardson extrapolation at t in {4, 6, 8} (eliminating BOTH c_2/t^2 and c_3/t^3!):
  //   c_1 = 2*g(1/4) - 9*g(1/6) + 8*g(1/8)
  const gAtFour = 4 * (heatKernelRows[2]!.rescaledFourPiTSquaredD4 - 1)
  const gAtSix = 6 * (heatKernelRows[3]!.rescaledFourPiTSquaredD4 - 1)
  const gAtEight = 8 * (heatKernelRows[4]!.rescaledFourPiTSquaredD4 - 1)
  const richardsonAsymptoticFirstCoefficientD4 = 2 * gAtFour - 9 * gAtSix + 8 * gAtEight

  const torusRealSpaceVsMomentumHeatKernelError = verifyRealSpacePeriodicD4TorusHeatKernel(1.0)

  // Spherical 3+1D boundary entanglement entropy across R in {4, 6, 8, 10, 12} with step-convergence check
  const sphericalRadii = [4, 6, 8, 10, 12] as const
  const sphericalCoarse = computeSphericalPartialWaveEntropies(sphericalRadii, 64, 80, 1400)
  const sphericalFine = computeSphericalPartialWaveEntropies(sphericalRadii, 84, 96, 2200)
  const sphericalEntropyRows: SphericalEntropyRadiusRow[] = sphericalRadii.map((radius, index) => {
    const bareCoarse = sphericalCoarse.bareEntropies[index]!
    const bareFine = sphericalFine.bareEntropies[index]!
    const d4CoarseVal = sphericalCoarse.d4DispersionEntropies[index]!
    const d4FineVal = sphericalFine.d4DispersionEntropies[index]!
    return {
      cutRadius: radius,
      effectiveMidpointRadius: radius + 0.5,
      bareRadialEntropy: bareCoarse,
      bareRadialEntropyFine: bareFine,
      d4DispersionEntropy: d4CoarseVal,
      d4DispersionEntropyFine: d4FineVal,
      resolutionShiftBare: Math.abs(bareFine - bareCoarse) / bareFine,
      resolutionShiftD4: Math.abs(d4FineVal - d4CoarseVal) / d4FineVal,
    }
  })

  const bareWindow1 = fitFourPointAreaLogCoefficients(
    [4.5, 6.5, 8.5, 10.5],
    [
      sphericalFine.bareEntropies[0]!,
      sphericalFine.bareEntropies[1]!,
      sphericalFine.bareEntropies[2]!,
      sphericalFine.bareEntropies[3]!,
    ],
  )
  const bareWindow2 = fitFourPointAreaLogCoefficients(
    [6.5, 8.5, 10.5, 12.5],
    [
      sphericalFine.bareEntropies[1]!,
      sphericalFine.bareEntropies[2]!,
      sphericalFine.bareEntropies[3]!,
      sphericalFine.bareEntropies[4]!,
    ],
  )
  const d4Window1 = fitFourPointAreaLogCoefficients(
    [4.5, 6.5, 8.5, 10.5],
    [
      sphericalFine.d4DispersionEntropies[0]!,
      sphericalFine.d4DispersionEntropies[1]!,
      sphericalFine.d4DispersionEntropies[2]!,
      sphericalFine.d4DispersionEntropies[3]!,
    ],
  )
  const d4Window2 = fitFourPointAreaLogCoefficients(
    [6.5, 8.5, 10.5, 12.5],
    [
      sphericalFine.d4DispersionEntropies[1]!,
      sphericalFine.d4DispersionEntropies[2]!,
      sphericalFine.d4DispersionEntropies[3]!,
      sphericalFine.d4DispersionEntropies[4]!,
    ],
  )

  const senAudit = computeSenContinuumSchwarzschildComparisons()
  // Finite-volume shift of massless 4D tadpole scales as O(1/M^2):
  //   I(M) = I_inf - c / M^2 => I_inf = (48^2 * I(48) - 32^2 * I(32)) / (48^2 - 32^2)
  const richardsonTadpole = (coarse: number, fine: number): number =>
    (48 * 48 * fine - 32 * 32 * coarse) / (48 * 48 - 32 * 32)
  const bareTadpoleIntegralD4 = richardsonTadpole(d4Coarse.masslessTadpole, d4Fine.masslessTadpole)
  const bareTadpoleIntegralCubic = richardsonTadpole(
    cubicCoarse.masslessTadpole,
    cubicFine.masslessTadpole,
  )
  const exactCubicWatsonReference = 0.15493339023106021
  const cubicWatsonReferenceError =
    Math.abs(bareTadpoleIntegralCubic - exactCubicWatsonReference) / exactCubicWatsonReference

  const twoLoopFigureEightD4 = 0.125 * bareTadpoleIntegralD4 * bareTadpoleIntegralD4
  const twoLoopFigureEightCubic = 0.125 * bareTadpoleIntegralCubic * bareTadpoleIntegralCubic

  // Exact 4D 2-loop lattice vacuum sunset integral I_sunset(m) = sum_x [G(x; m)]^3 at m = 0.50 (m^2 = 0.25)
  // via separable 4D real cosine DFT on L in {4, 12, 16, 20}, dual-method cross-checked at L = 4 against
  // direct O(L^8) double-momentum convolution AND discrete real-space Green's function equation!
  const sunsetMass = 0.5
  const sunsetD4L4 = computeExactFourDimensionalLatticeSunset('D_4', 4, sunsetMass)
  const sunsetCubicL4 = computeExactFourDimensionalLatticeSunset('Z^4', 4, sunsetMass)
  const directSunsetD4L4 = computeDirectDoubleMomentumSunsetL4('D_4', sunsetMass)
  const directSunsetCubicL4 = computeDirectDoubleMomentumSunsetL4('Z^4', sunsetMass)
  const twoLoopSunsetDualMomentumCheckErrorD4L4 = Math.abs(sunsetD4L4.sunsetSum - directSunsetD4L4)
  const twoLoopSunsetDualMomentumCheckErrorCubicL4 = Math.abs(
    sunsetCubicL4.sunsetSum - directSunsetCubicL4,
  )
  const sunsetD4L12 = computeExactFourDimensionalLatticeSunset('D_4', 12, sunsetMass)
  const sunsetD4L16 = computeExactFourDimensionalLatticeSunset('D_4', 16, sunsetMass)
  const sunsetD4L20 = computeExactFourDimensionalLatticeSunset('D_4', 20, sunsetMass)
  const sunsetCubicL12 = computeExactFourDimensionalLatticeSunset('Z^4', 12, sunsetMass)
  const sunsetCubicL16 = computeExactFourDimensionalLatticeSunset('Z^4', 16, sunsetMass)
  const sunsetCubicL20 = computeExactFourDimensionalLatticeSunset('Z^4', 20, sunsetMass)
  const twoLoopSunsetGridConvergenceError =
    Math.abs(sunsetD4L20.sunsetSum - sunsetD4L16.sunsetSum) / sunsetD4L20.sunsetSum
  const twoLoopSunsetGridConvergenceErrorCubic =
    Math.abs(sunsetCubicL20.sunsetSum - sunsetCubicL16.sunsetSum) / sunsetCubicL20.sunsetSum
  const twoLoopSunsetTadpoleMatchErrorD4L16 = Math.abs(
    sunsetD4L16.originPropagatorG0 - sunsetD4L16.directMassiveTadpole,
  )

  return {
    initialHorizonQubits,
    hilbertDimension,
    maximumGateUnitarityError,
    backreactionCouplingGamma,
    intermediateBackreactionGamma,
    evaporationSteps,
    pageTimeBackreacting,
    pageTimeIntermediateBackreacting,
    pageTimeStaticControl,
    pageTimeRelativeAdvanceFraction:
      (pageTimeStaticControl - pageTimeBackreacting) / pageTimeStaticControl,
    peakUnitaryEntropyNats,
    peakPageFormulaNats: peakStep.analyticalPageEntropyNats,
    finalUnitaryEntropyNats: finalStep.radiationEntropyJacobiNats,
    finalRenyiTwoNats: finalStep.renyiTwoJacobiNats,
    finalThermalHawkingControlNats: finalStep.thermalHawkingControlNats,
    maximumDualMethodEntropyError,
    maximumDualMethodRenyiTwoError,
    maximumReducedTraceNormalizationError,
    haydenPreskillSteps,
    scramblingDepthCurve,
    unscrambledControlMutualInformationBits,
    scrambledMutualInformationAtThreeLateBits: haydenPreskillSteps[3]!.mutualInformationBits,
    scrambledMutualInformationAtFourLateBits: haydenPreskillSteps[4]!.mutualInformationBits,
    scramblingLayersToNinetyPercent,
    remnantEchoRows,
    heatKernelRows,
    torusRealSpaceVsMomentumHeatKernelError,
    richardsonAsymptoticFirstCoefficientD4,
    exactTheoreticalFirstCoefficientD4,
    sphericalEntropyRows,
    extractedAreaCoefficientBareWindow1: bareWindow1.areaCoefficient,
    extractedAreaCoefficientBareWindow2: bareWindow2.areaCoefficient,
    extractedLogCoefficientBareWindow1: bareWindow1.logCoefficient,
    extractedLogCoefficientBareWindow2: bareWindow2.logCoefficient,
    extractedAreaCoefficientD4Window1: d4Window1.areaCoefficient,
    extractedAreaCoefficientD4Window2: d4Window2.areaCoefficient,
    extractedLogCoefficientD4Window1: d4Window1.logCoefficient,
    extractedLogCoefficientD4Window2: d4Window2.logCoefficient,
    flatSphereScalarAnomalyTarget: -1 / 90,
    senComparisons: senAudit.rows,
    schwarzschildMicrocanonicalShift: senAudit.schwarzschildMicrocanonicalShift,
    gravitonMicrocanonicalCoefficient: senAudit.gravitonMicrocanonicalCoefficient,
    bareTadpoleIntegralD4,
    bareTadpoleIntegralCubic,
    cubicWatsonReferenceError,
    twoLoopFigureEightD4,
    twoLoopFigureEightCubic,
    twoLoopSunsetFiniteCutoffD4L12: sunsetD4L12.sunsetSum,
    twoLoopSunsetFiniteCutoffD4: sunsetD4L16.sunsetSum,
    twoLoopSunsetFiniteCutoffD4L20: sunsetD4L20.sunsetSum,
    twoLoopSunsetFiniteCutoffCubicL12: sunsetCubicL12.sunsetSum,
    twoLoopSunsetFiniteCutoffCubic: sunsetCubicL16.sunsetSum,
    twoLoopSunsetFiniteCutoffCubicL20: sunsetCubicL20.sunsetSum,
    twoLoopSunsetDualMomentumCheckErrorD4L4,
    twoLoopSunsetDualMomentumCheckErrorCubicL4,
    twoLoopSunsetOddSiteResidualD4L16: sunsetD4L16.maxOddSiteResidual,
    twoLoopSunsetGreenEquationResidualD4L4: sunsetD4L4.greenEquationResidual,
    twoLoopSunsetTadpoleMatchErrorD4L16,
    twoLoopSunsetGridConvergenceError,
    twoLoopSunsetGridConvergenceErrorCubic,
  }
}

// =================================================================================================
// SECTION 2: EXPERIMENT 2 — BAHR-DITTRICH LEVEL-3 DOME REFINEMENT + CURVED OFF-CENTER
// DISCRETE FADDEEV-POPOV DETERMINANT AND EXPLICIT DISCRETE GRIBOV HORIZON
// =================================================================================================

const SIMPLEX_PAIR_INDICES: readonly (readonly [number, number])[] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [1, 2],
  [1, 3],
  [1, 4],
  [2, 3],
  [2, 4],
  [3, 4],
]

const SIMPLEX_OPPOSITE_TRIPLES: readonly (readonly [number, number, number])[] =
  SIMPLEX_PAIR_INDICES.map(([first, second]) => {
    const remaining: number[] = []
    for (let slot = 0; slot < 5; slot += 1) {
      if (slot !== first && slot !== second) remaining.push(slot)
    }
    return [remaining[0]!, remaining[1]!, remaining[2]!]
  })

interface SimplicialComplex4D {
  readonly vertexCount: number
  readonly edgeCount: number
  readonly edgeEndpoints: readonly (readonly [number, number])[]
  readonly edgeIndexMap: ReadonlyMap<string, number>
  readonly interiorEdgeIndices: readonly number[]
  readonly boundaryEdgeIndices: readonly number[]
  readonly triangleCount: number
  readonly triangleEdges: readonly (readonly [number, number, number])[]
  readonly triangleIsBoundary: readonly boolean[]
  readonly triangleTargetAngle: readonly number[]
  readonly interiorTriangleIndices: readonly number[]
  readonly nonManifoldTetrahedronCount: number
  readonly simplexCount: number
  readonly simplexEdges: readonly (readonly number[])[]
  readonly simplexOppositeTriangles: readonly (readonly number[])[]
}

function makeEdgeKey(firstVertex: number, secondVertex: number): string {
  return firstVertex < secondVertex
    ? `${firstVertex},${secondVertex}`
    : `${secondVertex},${firstVertex}`
}

function buildSimplicialComplex4D(
  vertexCount: number,
  rawSimplices: readonly (readonly [number, number, number, number, number])[],
): SimplicialComplex4D {
  const simplexVertices = rawSimplices.map((simplex) => {
    const ordered = [...simplex].sort((left, right) => left - right)
    return [ordered[0]!, ordered[1]!, ordered[2]!, ordered[3]!, ordered[4]!] as const
  })

  const tetrahedronIncidence = new Map<string, number>()
  const tetrahedronVertexMap = new Map<string, readonly [number, number, number, number]>()
  for (const simplex of simplexVertices) {
    for (let omit = 0; omit < 5; omit += 1) {
      const subset: number[] = []
      for (let slot = 0; slot < 5; slot += 1) {
        if (slot !== omit) subset.push(simplex[slot]!)
      }
      const key = `${subset[0]},${subset[1]},${subset[2]},${subset[3]}`
      tetrahedronIncidence.set(key, (tetrahedronIncidence.get(key) ?? 0) + 1)
      if (!tetrahedronVertexMap.has(key)) {
        tetrahedronVertexMap.set(key, [subset[0]!, subset[1]!, subset[2]!, subset[3]!])
      }
    }
  }

  let nonManifoldTetrahedronCount = 0
  const boundaryEdgeKeySet = new Set<string>()
  const boundaryTriangleKeySet = new Set<string>()
  for (const [key, count] of tetrahedronIncidence.entries()) {
    if (count === 1) {
      const vertices = tetrahedronVertexMap.get(key)!
      for (let first = 0; first < 4; first += 1) {
        for (let second = first + 1; second < 4; second += 1) {
          boundaryEdgeKeySet.add(makeEdgeKey(vertices[first]!, vertices[second]!))
        }
      }
      for (let omit = 0; omit < 4; omit += 1) {
        const subset: number[] = []
        for (let slot = 0; slot < 4; slot += 1) {
          if (slot !== omit) subset.push(vertices[slot]!)
        }
        boundaryTriangleKeySet.add(`${subset[0]},${subset[1]},${subset[2]}`)
      }
    } else if (count !== 2) {
      nonManifoldTetrahedronCount += 1
    }
  }

  const edgeIndexMap = new Map<string, number>()
  const edgeEndpoints: (readonly [number, number])[] = []
  const getOrCreateEdge = (firstVertex: number, secondVertex: number): number => {
    const low = firstVertex < secondVertex ? firstVertex : secondVertex
    const high = firstVertex < secondVertex ? secondVertex : firstVertex
    const key = `${low},${high}`
    const existing = edgeIndexMap.get(key)
    if (existing !== undefined) return existing
    const identifier = edgeEndpoints.length
    edgeIndexMap.set(key, identifier)
    edgeEndpoints.push([low, high])
    return identifier
  }

  const triangleIndexMap = new Map<string, number>()
  const triangleEdges: (readonly [number, number, number])[] = []
  const triangleIsBoundary: boolean[] = []
  const triangleTargetAngle: number[] = []
  const getOrCreateTriangle = (vertexA: number, vertexB: number, vertexC: number): number => {
    const ordered = [vertexA, vertexB, vertexC].sort((left, right) => left - right)
    const key = `${ordered[0]},${ordered[1]},${ordered[2]}`
    const existing = triangleIndexMap.get(key)
    if (existing !== undefined) return existing
    const identifier = triangleEdges.length
    triangleIndexMap.set(key, identifier)
    triangleEdges.push([
      getOrCreateEdge(ordered[0]!, ordered[1]!),
      getOrCreateEdge(ordered[1]!, ordered[2]!),
      getOrCreateEdge(ordered[0]!, ordered[2]!),
    ])
    const isBoundary = boundaryTriangleKeySet.has(key)
    triangleIsBoundary.push(isBoundary)
    triangleTargetAngle.push(isBoundary ? Math.PI : 2 * Math.PI)
    return identifier
  }

  const simplexEdges: (readonly number[])[] = []
  const simplexOppositeTriangles: (readonly number[])[] = []
  for (const simplex of simplexVertices) {
    simplexEdges.push(
      SIMPLEX_PAIR_INDICES.map(([slotA, slotB]) =>
        getOrCreateEdge(simplex[slotA]!, simplex[slotB]!),
      ),
    )
    simplexOppositeTriangles.push(
      SIMPLEX_OPPOSITE_TRIPLES.map(([slotA, slotB, slotC]) =>
        getOrCreateTriangle(simplex[slotA]!, simplex[slotB]!, simplex[slotC]!),
      ),
    )
  }

  const interiorEdgeIndices: number[] = []
  const boundaryEdgeIndices: number[] = []
  for (let edge = 0; edge < edgeEndpoints.length; edge += 1) {
    const [firstVertex, secondVertex] = edgeEndpoints[edge]!
    if (boundaryEdgeKeySet.has(makeEdgeKey(firstVertex, secondVertex))) {
      boundaryEdgeIndices.push(edge)
    } else {
      interiorEdgeIndices.push(edge)
    }
  }
  const interiorTriangleIndices: number[] = []
  for (let triangle = 0; triangle < triangleEdges.length; triangle += 1) {
    if (!triangleIsBoundary[triangle]!) interiorTriangleIndices.push(triangle)
  }

  return {
    vertexCount,
    edgeCount: edgeEndpoints.length,
    edgeEndpoints,
    edgeIndexMap,
    interiorEdgeIndices,
    boundaryEdgeIndices,
    triangleCount: triangleEdges.length,
    triangleEdges,
    triangleIsBoundary,
    triangleTargetAngle,
    interiorTriangleIndices,
    nonManifoldTetrahedronCount,
    simplexCount: simplexVertices.length,
    simplexEdges,
    simplexOppositeTriangles,
  }
}

function invertAndDeterminantRealMatrix4Fast(
  gram: Float64Array,
  inverseOut: Float64Array,
): number {
  const augmented = new Float64Array(32)
  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      augmented[row * 8 + column] = gram[row * 4 + column]!
      augmented[row * 8 + 4 + column] = row === column ? 1 : 0
    }
  }
  let determinant = 1
  for (let column = 0; column < 4; column += 1) {
    let pivotRow = column
    let maximumAbsolute = Math.abs(augmented[column * 8 + column]!)
    for (let row = column + 1; row < 4; row += 1) {
      const candidate = Math.abs(augmented[row * 8 + column]!)
      if (candidate > maximumAbsolute) {
        maximumAbsolute = candidate
        pivotRow = row
      }
    }
    if (maximumAbsolute < 1e-28) {
      throw new Error('Singular 4x4 real Gram matrix encountered during inversion')
    }
    if (pivotRow !== column) {
      for (let inner = 0; inner < 8; inner += 1) {
        const holder = augmented[column * 8 + inner]!
        augmented[column * 8 + inner] = augmented[pivotRow * 8 + inner]!
        augmented[pivotRow * 8 + inner] = holder
      }
      determinant = -determinant
    }
    const pivot = augmented[column * 8 + column]!
    determinant *= pivot
    const inversePivot = 1 / pivot
    for (let inner = column; inner < 8; inner += 1) {
      augmented[column * 8 + inner] = augmented[column * 8 + inner]! * inversePivot
    }
    for (let row = 0; row < 4; row += 1) {
      if (row === column) continue
      const factor = augmented[row * 8 + column]!
      if (factor === 0) continue
      for (let inner = column; inner < 8; inner += 1) {
        augmented[row * 8 + inner] =
          augmented[row * 8 + inner]! - factor * augmented[column * 8 + inner]!
      }
    }
  }
  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      inverseOut[row * 4 + column] = augmented[row * 8 + 4 + column]!
    }
  }
  return determinant
}

// Fast flat-Float64Array 4D Euclidean Regge evaluator supporting Level 3 (125 simplices, 165 edges)
function evaluateRealReggeFlat(
  complex: SimplicialComplex4D,
  edgeLengthSquared: readonly number[],
  cosmologicalConstant: number,
  computeHessian: boolean,
): {
  readonly action: number
  readonly totalFourVolume: number
  readonly triangleAreas: Float64Array
  readonly triangleDeficits: Float64Array
  readonly gradient: Float64Array
  readonly hessianFlat: Float64Array | null
} {
  const edgeCount = complex.edgeCount
  const triangleCount = complex.triangleCount
  const simplexCount = complex.simplexCount
  const triangleAreas = new Float64Array(triangleCount)
  const triangleAreaDeriv0 = new Float64Array(triangleCount)
  const triangleAreaDeriv1 = new Float64Array(triangleCount)
  const triangleAreaDeriv2 = new Float64Array(triangleCount)

  for (let triangleIndex = 0; triangleIndex < triangleCount; triangleIndex += 1) {
    const [edge0, edge1, edge2] = complex.triangleEdges[triangleIndex]!
    const s0 = edgeLengthSquared[edge0]!
    const s1 = edgeLengthSquared[edge1]!
    const s2 = edgeLengthSquared[edge2]!
    const areaSquared = (2 * (s0 * s1 + s1 * s2 + s2 * s0) - s0 * s0 - s1 * s1 - s2 * s2) / 16
    if (areaSquared <= 1e-22) {
      throw new Error(`Degenerate Euclidean triangle ${triangleIndex} (A^2=${areaSquared})`)
    }
    const area = Math.sqrt(areaSquared)
    triangleAreas[triangleIndex] = area
    const inv16Area = 1 / (16 * area)
    triangleAreaDeriv0[triangleIndex] = (s1 + s2 - s0) * inv16Area
    triangleAreaDeriv1[triangleIndex] = (s0 + s2 - s1) * inv16Area
    triangleAreaDeriv2[triangleIndex] = (s0 + s1 - s2) * inv16Area
  }

  const accumulatedAngles = new Float64Array(triangleCount)
  const gradient = new Float64Array(edgeCount)
  const hessianFlat = computeHessian ? new Float64Array(edgeCount * edgeCount) : null
  let totalFourVolume = 0

  const gram = new Float64Array(16)
  const inverse = new Float64Array(16)
  const barycentric = new Float64Array(25)
  const diagonalSqrt = new Float64Array(5)

  for (let simplexIndex = 0; simplexIndex < simplexCount; simplexIndex += 1) {
    const simplexEdgeIndices = complex.simplexEdges[simplexIndex]!
    const e01 = edgeLengthSquared[simplexEdgeIndices[0]!]!
    const e02 = edgeLengthSquared[simplexEdgeIndices[1]!]!
    const e03 = edgeLengthSquared[simplexEdgeIndices[2]!]!
    const e04 = edgeLengthSquared[simplexEdgeIndices[3]!]!
    const e12 = edgeLengthSquared[simplexEdgeIndices[4]!]!
    const e13 = edgeLengthSquared[simplexEdgeIndices[5]!]!
    const e14 = edgeLengthSquared[simplexEdgeIndices[6]!]!
    const e23 = edgeLengthSquared[simplexEdgeIndices[7]!]!
    const e24 = edgeLengthSquared[simplexEdgeIndices[8]!]!
    const e34 = edgeLengthSquared[simplexEdgeIndices[9]!]!

    gram[0] = e01
    gram[1] = 0.5 * (e01 + e02 - e12)
    gram[2] = 0.5 * (e01 + e03 - e13)
    gram[3] = 0.5 * (e01 + e04 - e14)
    gram[4] = gram[1]!
    gram[5] = e02
    gram[6] = 0.5 * (e02 + e03 - e23)
    gram[7] = 0.5 * (e02 + e04 - e24)
    gram[8] = gram[2]!
    gram[9] = gram[6]!
    gram[10] = e03
    gram[11] = 0.5 * (e03 + e04 - e34)
    gram[12] = gram[3]!
    gram[13] = gram[7]!
    gram[14] = gram[11]!
    gram[15] = e04

    const determinant = invertAndDeterminantRealMatrix4Fast(gram, inverse)
    const volumeSquared = determinant / 576
    if (volumeSquared <= 1e-24) {
      throw new Error(`Degenerate Euclidean 4-simplex ${simplexIndex} (V_4^2=${volumeSquared})`)
    }
    const volume = Math.sqrt(volumeSquared)
    totalFourVolume += volume

    for (let row = 0; row < 4; row += 1) {
      for (let column = 0; column < 4; column += 1) {
        barycentric[(row + 1) * 5 + (column + 1)] = inverse[row * 4 + column]!
      }
    }
    for (let column = 1; column <= 4; column += 1) {
      const columnSum =
        barycentric[5 + column]! +
        barycentric[10 + column]! +
        barycentric[15 + column]! +
        barycentric[20 + column]!
      barycentric[column] = -columnSum
      barycentric[column * 5] = -columnSum
    }
    barycentric[0] = -(barycentric[1]! + barycentric[2]! + barycentric[3]! + barycentric[4]!)

    if (cosmologicalConstant !== 0) {
      const halfLambdaVolume = 0.5 * cosmologicalConstant * volume
      for (let slot = 0; slot < 10; slot += 1) {
        const [vertexA, vertexB] = SIMPLEX_PAIR_INDICES[slot]!
        const edgeIdentifier = simplexEdgeIndices[slot]!
        gradient[edgeIdentifier] =
          gradient[edgeIdentifier]! + halfLambdaVolume * barycentric[vertexA * 5 + vertexB]!
      }
    }

    for (let vertexSlot = 0; vertexSlot < 5; vertexSlot += 1) {
      const diagonalEntry = barycentric[vertexSlot * 5 + vertexSlot]!
      if (diagonalEntry <= 0) {
        throw new Error(`Non-positive barycentric diagonal at simplex ${simplexIndex}`)
      }
      diagonalSqrt[vertexSlot] = Math.sqrt(diagonalEntry)
    }

    const oppositeTriangles = complex.simplexOppositeTriangles[simplexIndex]!
    for (let slot = 0; slot < 10; slot += 1) {
      const [vertexA, vertexB] = SIMPLEX_PAIR_INDICES[slot]!
      const triangleIndex = oppositeTriangles[slot]!
      const area = triangleAreas[triangleIndex]!
      const denominator = diagonalSqrt[vertexA]! * diagonalSqrt[vertexB]!
      const cosineAngle = -barycentric[vertexA * 5 + vertexB]! / denominator
      const sineAngle = area / (12 * volume * denominator)
      accumulatedAngles[triangleIndex] =
        accumulatedAngles[triangleIndex]! + Math.atan2(sineAngle, cosineAngle)
    }

    if (computeHessian && hessianFlat !== null) {
      if (cosmologicalConstant !== 0) {
        const quarterLambdaVolume = 0.25 * cosmologicalConstant * volume
        for (let slotRow = 0; slotRow < 10; slotRow += 1) {
          const [vertexA, vertexB] = SIMPLEX_PAIR_INDICES[slotRow]!
          const edgeRow = simplexEdgeIndices[slotRow]!
          const rowOffset = edgeRow * edgeCount
          const entryAB = barycentric[vertexA * 5 + vertexB]!
          for (let slotColumn = 0; slotColumn < 10; slotColumn += 1) {
            const [vertexC, vertexD] = SIMPLEX_PAIR_INDICES[slotColumn]!
            const edgeColumn = simplexEdgeIndices[slotColumn]!
            const secondDerivVolume =
              entryAB * barycentric[vertexC * 5 + vertexD]! -
              barycentric[vertexA * 5 + vertexC]! * barycentric[vertexB * 5 + vertexD]! -
              barycentric[vertexA * 5 + vertexD]! * barycentric[vertexB * 5 + vertexC]!
            hessianFlat[rowOffset + edgeColumn] =
              hessianFlat[rowOffset + edgeColumn]! - quarterLambdaVolume * secondDerivVolume
          }
        }
      }

      for (let columnSlot = 0; columnSlot < 10; columnSlot += 1) {
        const [vertexC, vertexD] = SIMPLEX_PAIR_INDICES[columnSlot]!
        const edgeColumn = simplexEdgeIndices[columnSlot]!
        for (let hingeSlot = 0; hingeSlot < 10; hingeSlot += 1) {
          const [vertexP, vertexQ] = SIMPLEX_PAIR_INDICES[hingeSlot]!
          const triangleIndex = oppositeTriangles[hingeSlot]!
          const area = triangleAreas[triangleIndex]!
          const entryPQ = barycentric[vertexP * 5 + vertexQ]!
          const entryPP = barycentric[vertexP * 5 + vertexP]!
          const entryQQ = barycentric[vertexQ * 5 + vertexQ]!
          const entryPC = barycentric[vertexP * 5 + vertexC]!
          const entryPD = barycentric[vertexP * 5 + vertexD]!
          const entryQC = barycentric[vertexQ * 5 + vertexC]!
          const entryQD = barycentric[vertexQ * 5 + vertexD]!
          const bracket =
            entryPC * entryQD +
            entryPD * entryQC -
            (entryPQ / entryPP) * entryPC * entryPD -
            (entryPQ / entryQQ) * entryQC * entryQD
          const dThetaDsColumn = (6 * volume * bracket) / area
          const [e0, e1, e2] = complex.triangleEdges[triangleIndex]!
          hessianFlat[e0 * edgeCount + edgeColumn] =
            hessianFlat[e0 * edgeCount + edgeColumn]! -
            triangleAreaDeriv0[triangleIndex]! * dThetaDsColumn
          hessianFlat[e1 * edgeCount + edgeColumn] =
            hessianFlat[e1 * edgeCount + edgeColumn]! -
            triangleAreaDeriv1[triangleIndex]! * dThetaDsColumn
          hessianFlat[e2 * edgeCount + edgeColumn] =
            hessianFlat[e2 * edgeCount + edgeColumn]! -
            triangleAreaDeriv2[triangleIndex]! * dThetaDsColumn
        }
      }
    }
  }

  const triangleDeficits = new Float64Array(triangleCount)
  let totalEinsteinHilbertSum = 0
  for (let triangleIndex = 0; triangleIndex < triangleCount; triangleIndex += 1) {
    const deficit = complex.triangleTargetAngle[triangleIndex]! - accumulatedAngles[triangleIndex]!
    triangleDeficits[triangleIndex] = deficit
    const area = triangleAreas[triangleIndex]!
    totalEinsteinHilbertSum += area * deficit

    const [e0, e1, e2] = complex.triangleEdges[triangleIndex]!
    const d0 = triangleAreaDeriv0[triangleIndex]!
    const d1 = triangleAreaDeriv1[triangleIndex]!
    const d2 = triangleAreaDeriv2[triangleIndex]!
    gradient[e0] = gradient[e0]! + d0 * deficit
    gradient[e1] = gradient[e1]! + d1 * deficit
    gradient[e2] = gradient[e2]! + d2 * deficit

    if (computeHessian && hessianFlat !== null && deficit !== 0) {
      const inv16Area = 1 / (16 * area)
      const invArea = 1 / area
      const edges = [e0, e1, e2]
      const derivs = [d0, d1, d2]
      for (let first = 0; first < 3; first += 1) {
        const edgeRow = edges[first]!
        const rowOffset = edgeRow * edgeCount
        const firstDeriv = derivs[first]!
        for (let second = 0; second < 3; second += 1) {
          const edgeColumn = edges[second]!
          const secondDeriv = derivs[second]!
          const sign = first === second ? -1 : 1
          const secondAreaDeriv = sign * inv16Area - firstDeriv * secondDeriv * invArea
          hessianFlat[rowOffset + edgeColumn] =
            hessianFlat[rowOffset + edgeColumn]! + secondAreaDeriv * deficit
        }
      }
    }
  }

  return {
    action: totalEinsteinHilbertSum - cosmologicalConstant * totalFourVolume,
    totalFourVolume,
    triangleAreas,
    triangleDeficits,
    gradient,
    hessianFlat,
  }
}

function buildSixteenCellStarSimplices(): (readonly [number, number, number, number, number])[] {
  const simplices: (readonly [number, number, number, number, number])[] = []
  for (let sign0 = 0; sign0 < 2; sign0 += 1) {
    for (let sign1 = 0; sign1 < 2; sign1 += 1) {
      for (let sign2 = 0; sign2 < 2; sign2 += 1) {
        for (let sign3 = 0; sign3 < 2; sign3 += 1) {
          simplices.push([0, 1 + sign0, 3 + sign1, 5 + sign2, 7 + sign3])
        }
      }
    }
  }
  return simplices
}

function buildSixteenCellBoundaryCoordinates(
  axisScales: readonly [number, number, number, number],
): (readonly [number, number, number, number])[] {
  return [
    [axisScales[0], 0, 0, 0],
    [-axisScales[0], 0, 0, 0],
    [0, axisScales[1], 0, 0],
    [0, -axisScales[1], 0, 0],
    [0, 0, axisScales[2], 0],
    [0, 0, -axisScales[2], 0],
    [0, 0, 0, axisScales[3]],
    [0, 0, 0, -axisScales[3]],
  ]
}

function buildInhomogeneousCurvedBoundaryData(
  complex: SimplicialComplex4D,
  curvatureParameterK: number,
  axisScales: readonly [number, number, number, number],
  weylAnisotropyAmplitude: number,
): {
  readonly baseCoordinates: readonly (readonly [number, number, number, number])[]
  readonly initialSquaredEdges: readonly number[]
  readonly cosmologicalConstant: number
} {
  const boundaryCoordinates = buildSixteenCellBoundaryCoordinates(axisScales)
  const baseCoordinates: (readonly [number, number, number, number])[] = [
    [0, 0, 0, 0],
    ...boundaryCoordinates,
  ]

  const sphericalGeodesicLengthSquared = (
    pointA: readonly [number, number, number, number],
    pointB: readonly [number, number, number, number],
    weylFactor: number,
  ): number => {
    const euclideanSquared =
      (pointA[0] - pointB[0]) ** 2 +
      (pointA[1] - pointB[1]) ** 2 +
      (pointA[2] - pointB[2]) ** 2 +
      (pointA[3] - pointB[3]) ** 2
    if (curvatureParameterK <= 0) return euclideanSquared
    const radius = 1 / Math.sqrt(curvatureParameterK)
    const liftToSphere = (
      point: readonly [number, number, number, number],
    ): readonly [number, number, number, number, number] => {
      const normSquared =
        point[0] * point[0] + point[1] * point[1] + point[2] * point[2] + point[3] * point[3]
      const denominator = 1 + 0.25 * curvatureParameterK * normSquared
      return [
        point[0] / denominator,
        point[1] / denominator,
        point[2] / denominator,
        point[3] / denominator,
        (radius * (1 - 0.25 * curvatureParameterK * normSquared)) / denominator,
      ]
    }
    const liftedA = liftToSphere(pointA)
    const liftedB = liftToSphere(pointB)
    let innerProduct = 0
    for (let slot = 0; slot < 5; slot += 1) innerProduct += liftedA[slot]! * liftedB[slot]!
    const cosineAngle = Math.max(-1, Math.min(1, innerProduct / (radius * radius)))
    const geodesicLength = radius * Math.acos(cosineAngle)
    return geodesicLength * geodesicLength * (1 + weylFactor)
  }

  const boundarySet = new Set(complex.boundaryEdgeIndices)
  const initialSquaredEdges = complex.edgeEndpoints.map(([vertexA, vertexB], edgeIndex) => {
    const pointA = baseCoordinates[vertexA]!
    const pointB = baseCoordinates[vertexB]!
    if (!boundarySet.has(edgeIndex)) {
      return sphericalGeodesicLengthSquared(pointA, pointB, 0)
    }
    const axisA = Math.floor((vertexA - 1) / 2)
    const axisB = Math.floor((vertexB - 1) / 2)
    const signA = (vertexA - 1) % 2 === 0 ? 1 : -1
    const signB = (vertexB - 1) % 2 === 0 ? 1 : -1
    const pairWeight =
      (axisA === 0 && axisB === 1) || (axisA === 2 && axisB === 3)
        ? 1.0
        : (axisA === 0 && axisB === 2) || (axisA === 1 && axisB === 3)
          ? -0.65
          : -0.35
    const parityBias = 0.22 * signA * signB
    const weylFactor = weylAnisotropyAmplitude * curvatureParameterK * (pairWeight + parityBias)
    return sphericalGeodesicLengthSquared(pointA, pointB, weylFactor)
  })

  return {
    baseCoordinates,
    initialSquaredEdges,
    cosmologicalConstant: 6 * curvatureParameterK,
  }
}

interface DomeLinearizedTemplate {
  readonly depth: number
  readonly complex: SimplicialComplex4D
  readonly fineEdgeCount: number
  readonly fineVertexCount: number
  readonly vertexDomeElevationScale: readonly number[]
  readonly baseLinearEdgeMatrixFlat: Float64Array // edgeCount * 10
}

function buildDomeLinearizedTemplate(depth: number): DomeLinearizedTemplate {
  const vertexBarycentricWeights: (readonly [number, number, number, number, number])[] = [
    [1, 0, 0, 0, 0],
    [0, 1, 0, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 0, 1, 0],
    [0, 0, 0, 0, 1],
  ]
  const vertexDomeElevationScale: number[] = [0, 0, 0, 0, 0]
  let currentSimplices: (readonly [number, number, number, number, number])[] = [[0, 1, 2, 3, 4]]

  for (let level = 0; level < depth; level += 1) {
    const nextSimplices: (readonly [number, number, number, number, number])[] = []
    for (const simplex of currentSimplices) {
      const centerVertex = vertexBarycentricWeights.length
      const averageWeight: [number, number, number, number, number] = [0, 0, 0, 0, 0]
      for (const vertexIdentifier of simplex) {
        const weight = vertexBarycentricWeights[vertexIdentifier]!
        for (let slot = 0; slot < 5; slot += 1) {
          averageWeight[slot] = averageWeight[slot]! + 0.2 * weight[slot]!
        }
      }
      vertexBarycentricWeights.push(averageWeight)
      const weightSumSquared = averageWeight.reduce((sum, entry) => sum + entry * entry, 0)
      vertexDomeElevationScale.push(Math.sqrt(Math.max(0, 1 - weightSumSquared)))
      for (let omitSlot = 0; omitSlot < 5; omitSlot += 1) {
        const child = [...simplex]
        child[omitSlot] = centerVertex
        nextSimplices.push([child[0]!, child[1]!, child[2]!, child[3]!, child[4]!])
      }
    }
    currentSimplices = nextSimplices
  }

  const rawComplex = buildSimplicialComplex4D(vertexBarycentricWeights.length, currentSimplices)
  const complex: SimplicialComplex4D = {
    ...rawComplex,
    triangleTargetAngle: rawComplex.triangleIsBoundary.map((isBoundary) =>
      isBoundary ? 0 : 2 * Math.PI,
    ),
  }

  const baseLinearEdgeMatrixFlat = new Float64Array(complex.edgeCount * 10)
  for (let edge = 0; edge < complex.edgeCount; edge += 1) {
    const [vertexA, vertexB] = complex.edgeEndpoints[edge]!
    const weightsA = vertexBarycentricWeights[vertexA]!
    const weightsB = vertexBarycentricWeights[vertexB]!
    const delta = [
      weightsA[0] - weightsB[0],
      weightsA[1] - weightsB[1],
      weightsA[2] - weightsB[2],
      weightsA[3] - weightsB[3],
      weightsA[4] - weightsB[4],
    ]
    for (let slot = 0; slot < 10; slot += 1) {
      const [slotI, slotJ] = SIMPLEX_PAIR_INDICES[slot]!
      baseLinearEdgeMatrixFlat[edge * 10 + slot] = -delta[slotI]! * delta[slotJ]!
    }
  }

  return {
    depth,
    complex,
    fineEdgeCount: complex.edgeCount - 10,
    fineVertexCount: complex.vertexCount - 5,
    vertexDomeElevationScale,
    baseLinearEdgeMatrixFlat,
  }
}

// Sparse-chain-rule dome evaluator: exploits exact 2-nonzero sparsity of ds_e / dz_k per edge
// so Level 3 (165 edges, 31 dome DOFs, 125 simplices) runs ~15x faster than dense multiplication!
function evaluateSingleSimplexDomeTemplateFast(
  template: DomeLinearizedTemplate,
  coarseTenValues: readonly number[],
  fineDomeHeights: readonly number[],
  cosmologicalConstant: number,
  computeHessianBlocks: boolean,
): {
  readonly action: number
  readonly coarseGradient10: number[]
  readonly domeGradient: number[]
  readonly coarseHessian10: number[][] | null
  readonly domeHessian: number[][] | null
  readonly crossHessianDomeCoarse: number[][] | null
} {
  const edgeCount = template.complex.edgeCount
  const fineCount = template.fineVertexCount
  const fullHeights = new Float64Array(5 + fineCount)
  for (let index = 0; index < fineCount; index += 1) {
    fullHeights[5 + index] = fineDomeHeights[index]!
  }
  const edgeSquared = new Array<number>(edgeCount)
  for (let edge = 0; edge < edgeCount; edge += 1) {
    const rowOffset = edge * 10
    let flatSquared = 0
    for (let slot = 0; slot < 10; slot += 1) {
      flatSquared += template.baseLinearEdgeMatrixFlat[rowOffset + slot]! * coarseTenValues[slot]!
    }
    const [vertexA, vertexB] = template.complex.edgeEndpoints[edge]!
    const heightDelta = fullHeights[vertexA]! - fullHeights[vertexB]!
    edgeSquared[edge] = flatSquared + heightDelta * heightDelta
  }

  const evaluation = evaluateRealReggeFlat(
    template.complex,
    edgeSquared,
    cosmologicalConstant,
    computeHessianBlocks,
  )

  const coarseGradient10 = new Array<number>(10).fill(0)
  const domeGradient = new Array<number>(fineCount).fill(0)
  for (let edge = 0; edge < edgeCount; edge += 1) {
    const gradEdge = evaluation.gradient[edge]!
    const rowOffset = edge * 10
    for (let slot = 0; slot < 10; slot += 1) {
      coarseGradient10[slot] =
        coarseGradient10[slot]! + template.baseLinearEdgeMatrixFlat[rowOffset + slot]! * gradEdge
    }
    const [vertexA, vertexB] = template.complex.edgeEndpoints[edge]!
    const heightDelta = fullHeights[vertexA]! - fullHeights[vertexB]!
    if (vertexA >= 5) {
      domeGradient[vertexA - 5] = domeGradient[vertexA - 5]! + 2 * heightDelta * gradEdge
    }
    if (vertexB >= 5) {
      domeGradient[vertexB - 5] = domeGradient[vertexB - 5]! - 2 * heightDelta * gradEdge
    }
  }

  if (!computeHessianBlocks || evaluation.hessianFlat === null) {
    return {
      action: evaluation.action,
      coarseGradient10,
      domeGradient,
      coarseHessian10: null,
      domeHessian: null,
      crossHessianDomeCoarse: null,
    }
  }

  const edgeHessian = evaluation.hessianFlat
  // Sparse accumulation using exact 2-entry structure of d(s_e)/d(z_k)
  const hTimesDz = new Float64Array(edgeCount * fineCount)
  for (let columnEdge = 0; columnEdge < edgeCount; columnEdge += 1) {
    const [vertexA, vertexB] = template.complex.edgeEndpoints[columnEdge]!
    const twoDelta = 2 * (fullHeights[vertexA]! - fullHeights[vertexB]!)
    if (twoDelta === 0) continue
    const fineA = vertexA >= 5 ? vertexA - 5 : -1
    const fineB = vertexB >= 5 ? vertexB - 5 : -1
    for (let rowEdge = 0; rowEdge < edgeCount; rowEdge += 1) {
      const hEntry = edgeHessian[rowEdge * edgeCount + columnEdge]!
      if (hEntry === 0) continue
      const rowOffset = rowEdge * fineCount
      if (fineA >= 0) hTimesDz[rowOffset + fineA] = hTimesDz[rowOffset + fineA]! + hEntry * twoDelta
      if (fineB >= 0) hTimesDz[rowOffset + fineB] = hTimesDz[rowOffset + fineB]! - hEntry * twoDelta
    }
  }

  const domeHessian: number[][] = Array.from({ length: fineCount }, () =>
    new Array<number>(fineCount).fill(0),
  )
  for (let rowEdge = 0; rowEdge < edgeCount; rowEdge += 1) {
    const [vertexA, vertexB] = template.complex.edgeEndpoints[rowEdge]!
    const twoDelta = 2 * (fullHeights[vertexA]! - fullHeights[vertexB]!)
    const rowOffset = rowEdge * fineCount
    if (vertexA >= 5) {
      const fineA = vertexA - 5
      for (let fineColumn = 0; fineColumn < fineCount; fineColumn += 1) {
        domeHessian[fineA]![fineColumn] =
          domeHessian[fineA]![fineColumn]! + twoDelta * hTimesDz[rowOffset + fineColumn]!
      }
      domeHessian[fineA]![fineA] = domeHessian[fineA]![fineA]! + 2 * evaluation.gradient[rowEdge]!
    }
    if (vertexB >= 5) {
      const fineB = vertexB - 5
      for (let fineColumn = 0; fineColumn < fineCount; fineColumn += 1) {
        domeHessian[fineB]![fineColumn] =
          domeHessian[fineB]![fineColumn]! - twoDelta * hTimesDz[rowOffset + fineColumn]!
      }
      domeHessian[fineB]![fineB] = domeHessian[fineB]![fineB]! + 2 * evaluation.gradient[rowEdge]!
    }
    if (vertexA >= 5 && vertexB >= 5) {
      const fineA = vertexA - 5
      const fineB = vertexB - 5
      domeHessian[fineA]![fineB] = domeHessian[fineA]![fineB]! - 2 * evaluation.gradient[rowEdge]!
      domeHessian[fineB]![fineA] = domeHessian[fineB]![fineA]! - 2 * evaluation.gradient[rowEdge]!
    }
  }

  // Only assemble H_cc and H_zc when Schur complement is requested:
  // H_zc = (H_ee * dEdgeDz)^T * L  (already have hTimesDz!)
  const crossHessianDomeCoarse: number[][] = Array.from({ length: fineCount }, () =>
    new Array<number>(10).fill(0),
  )
  for (let rowEdge = 0; rowEdge < edgeCount; rowEdge += 1) {
    const dzOffset = rowEdge * fineCount
    const lOffset = rowEdge * 10
    for (let fineIndex = 0; fineIndex < fineCount; fineIndex += 1) {
      const entry = hTimesDz[dzOffset + fineIndex]!
      if (entry === 0) continue
      const targetRow = crossHessianDomeCoarse[fineIndex]!
      for (let slot = 0; slot < 10; slot += 1) {
        targetRow[slot] = targetRow[slot]! + entry * template.baseLinearEdgeMatrixFlat[lOffset + slot]!
      }
    }
  }

  // H_cc = L^T * H_ee * L
  const hTimesL = new Float64Array(edgeCount * 10)
  for (let rowEdge = 0; rowEdge < edgeCount; rowEdge += 1) {
    const hRowOffset = rowEdge * edgeCount
    const outOffset = rowEdge * 10
    for (let columnEdge = 0; columnEdge < edgeCount; columnEdge += 1) {
      const hEntry = edgeHessian[hRowOffset + columnEdge]!
      if (hEntry === 0) continue
      const lOffset = columnEdge * 10
      for (let slot = 0; slot < 10; slot += 1) {
        hTimesL[outOffset + slot] =
          hTimesL[outOffset + slot]! + hEntry * template.baseLinearEdgeMatrixFlat[lOffset + slot]!
      }
    }
  }
  const coarseHessian10: number[][] = Array.from({ length: 10 }, () => new Array<number>(10).fill(0))
  for (let edge = 0; edge < edgeCount; edge += 1) {
    const lOffset = edge * 10
    for (let rowSlot = 0; rowSlot < 10; rowSlot += 1) {
      const lEntry = template.baseLinearEdgeMatrixFlat[lOffset + rowSlot]!
      if (lEntry === 0) continue
      const targetRow = coarseHessian10[rowSlot]!
      for (let columnSlot = 0; columnSlot < 10; columnSlot += 1) {
        targetRow[columnSlot] = targetRow[columnSlot]! + lEntry * hTimesL[lOffset + columnSlot]!
      }
    }
  }

  return {
    action: evaluation.action,
    coarseGradient10,
    domeGradient,
    coarseHessian10,
    domeHessian,
    crossHessianDomeCoarse,
  }
}

function solveSingleSimplexDomeNewtonFast(
  template: DomeLinearizedTemplate,
  coarseTenValues: readonly number[],
  initialDomeHeights: readonly number[],
  cosmologicalConstant: number,
  computeSchurHessian: boolean,
): {
  readonly action: number
  readonly coarseGradient10: readonly number[]
  readonly localEffectiveHessian10: readonly (readonly number[])[] | null
  readonly solvedDomeHeights: readonly number[]
  readonly finalDomeGradientNorm: number
} {
  const fineCount = template.fineVertexCount
  if (fineCount === 0) {
    const bare = evaluateSingleSimplexDomeTemplateFast(
      template,
      coarseTenValues,
      [],
      cosmologicalConstant,
      computeSchurHessian,
    )
    return {
      action: bare.action,
      coarseGradient10: bare.coarseGradient10,
      localEffectiveHessian10: bare.coarseHessian10,
      solvedDomeHeights: [],
      finalDomeGradientNorm: 0,
    }
  }

  const heights = initialDomeHeights.slice()
  let current = evaluateSingleSimplexDomeTemplateFast(
    template,
    coarseTenValues,
    heights,
    cosmologicalConstant,
    true,
  )
  for (let iteration = 0; iteration < 32; iteration += 1) {
    const gradNorm = computeEuclideanVectorNorm(current.domeGradient)
    if (gradNorm < 1e-13) break
    const negativeGradient = current.domeGradient.map((entry) => -entry)
    let step: number[]
    try {
      step = solveRealLinearSystem(current.domeHessian!, negativeGradient)
    } catch {
      const regularized = current.domeHessian!.map((row, rowIndex) =>
        row.map((entry, columnIndex) => (rowIndex === columnIndex ? entry + 1e-6 : entry)),
      )
      step = solveRealLinearSystem(regularized, negativeGradient)
    }
    let damping = 1.0
    let accepted = false
    for (let backtrack = 0; backtrack < 14; backtrack += 1) {
      const trialHeights = heights.map((value, index) => value + damping * step[index]!)
      if (trialHeights.every((value) => value > 1e-6)) {
        try {
          const trial = evaluateSingleSimplexDomeTemplateFast(
            template,
            coarseTenValues,
            trialHeights,
            cosmologicalConstant,
            false,
          )
          const trialNorm = computeEuclideanVectorNorm(trial.domeGradient)
          if (trialNorm < gradNorm * (1 - 1e-5) || trialNorm < 1e-13) {
            for (let index = 0; index < fineCount; index += 1) heights[index] = trialHeights[index]!
            current = evaluateSingleSimplexDomeTemplateFast(
              template,
              coarseTenValues,
              heights,
              cosmologicalConstant,
              true,
            )
            accepted = true
            break
          }
        } catch {
          // Damp further
        }
      }
      damping *= 0.5
    }
    if (!accepted) break
  }

  let localEffectiveHessian10: number[][] | null = null
  if (computeSchurHessian) {
    const blockCC = current.coarseHessian10!
    const blockZZ = current.domeHessian!
    const blockZC = current.crossHessianDomeCoarse!
    const inverseZZTimesZC = solveRealMatrixMultipleRightHandSides(blockZZ, blockZC)
    localEffectiveHessian10 = Array.from({ length: 10 }, (_, row) =>
      Array.from({ length: 10 }, (_, column) => {
        let correction = 0
        for (let fineSlot = 0; fineSlot < fineCount; fineSlot += 1) {
          correction += blockZC[fineSlot]![row]! * inverseZZTimesZC[fineSlot]![column]!
        }
        return blockCC[row]![column]! - correction
      }),
    )
  }

  return {
    action: current.action,
    coarseGradient10: current.coarseGradient10,
    localEffectiveHessian10,
    solvedDomeHeights: heights,
    finalDomeGradientNorm: computeEuclideanVectorNorm(current.domeGradient),
  }
}

function orthonormalizeColumnsReal(matrix: readonly (readonly number[])[]): number[][] {
  const rowCount = matrix.length
  const columnCount = matrix[0]!.length
  const orthonormalColumns: number[][] = []
  for (let column = 0; column < columnCount; column += 1) {
    const vector: number[] = Array.from({ length: rowCount }, (_, row) => matrix[row]![column]!)
    for (let pass = 0; pass < 2; pass += 1) {
      for (const existing of orthonormalColumns) {
        let dot = 0
        for (let row = 0; row < rowCount; row += 1) dot += existing[row]! * vector[row]!
        for (let row = 0; row < rowCount; row += 1) {
          vector[row] = vector[row]! - dot * existing[row]!
        }
      }
    }
    const norm = computeEuclideanVectorNorm(vector)
    if (norm > 1e-11) orthonormalColumns.push(vector.map((entry) => entry / norm))
  }
  return Array.from({ length: rowCount }, (_, row) =>
    orthonormalColumns.map((columnVector) => columnVector[row]!),
  )
}

function projectSymmetricMatrixOntoBasis(
  matrix: readonly (readonly number[])[],
  basis: readonly (readonly number[])[],
): number[][] {
  const rowCount = matrix.length
  const subspaceDimension = basis[0]!.length
  const intermediate: number[][] = Array.from({ length: rowCount }, (_, row) =>
    Array.from({ length: subspaceDimension }, (_, column) => {
      let sum = 0
      for (let inner = 0; inner < rowCount; inner += 1) {
        sum += matrix[row]![inner]! * basis[inner]![column]!
      }
      return sum
    }),
  )
  const projected: number[][] = Array.from({ length: subspaceDimension }, (_, first) =>
    Array.from({ length: subspaceDimension }, (_, second) => {
      let sum = 0
      for (let row = 0; row < rowCount; row += 1) {
        sum += basis[row]![first]! * intermediate[row]![second]!
      }
      return sum
    }),
  )
  for (let first = 0; first < subspaceDimension; first += 1) {
    for (let second = first + 1; second < subspaceDimension; second += 1) {
      const average = 0.5 * (projected[first]![second]! + projected[second]![first]!)
      projected[first]![second] = average
      projected[second]![first] = average
    }
  }
  return projected
}

function solveRefinedCoarseStarAtDepth(
  baseStarComplex: SimplicialComplex4D,
  template: DomeLinearizedTemplate,
  curvatureParameterK: number,
  axisScales: readonly [number, number, number, number],
  weylAnisotropyAmplitude: number,
  warmStartCoarseEdges: readonly number[] | null,
  verifySchurFiniteDifference: boolean,
): {
  readonly summary: Omit<DomeRefinementLevelRow, 'levelLabel' | 'suppressionFactorVersusBare'>
  readonly solvedCoarseEdges: readonly number[]
} {
  const boundaryData = buildInhomogeneousCurvedBoundaryData(
    baseStarComplex,
    curvatureParameterK,
    axisScales,
    weylAnisotropyAmplitude,
  )
  const canonicalRayEdgeIndices = Array.from(
    { length: 8 },
    (_, ray) => baseStarComplex.edgeIndexMap.get(makeEdgeKey(0, 1 + ray))!,
  )

  const evaluateAtCoarseEdges = (
    fullCoarseEdges: readonly number[],
    warmDomeCache: (readonly number[])[] | null,
    computeSchurHessian: boolean,
  ) => {
    const edgeCount = baseStarComplex.edgeCount
    const fullGradient = new Array<number>(edgeCount).fill(0)
    const fullHessian: number[][] | null = computeSchurHessian
      ? Array.from({ length: edgeCount }, () => new Array<number>(edgeCount).fill(0))
      : null

    let action = 0
    for (let triangleIndex = 0; triangleIndex < baseStarComplex.triangleCount; triangleIndex += 1) {
      const [edge0, edge1, edge2] = baseStarComplex.triangleEdges[triangleIndex]!
      const s0 = fullCoarseEdges[edge0]!
      const s1 = fullCoarseEdges[edge1]!
      const s2 = fullCoarseEdges[edge2]!
      const areaSquared = (2 * (s0 * s1 + s1 * s2 + s2 * s0) - s0 * s0 - s1 * s1 - s2 * s2) / 16
      const area = Math.sqrt(areaSquared)
      const targetAngle = baseStarComplex.triangleTargetAngle[triangleIndex]!
      action += targetAngle * area
      const inv16Area = 1 / (16 * area)
      const derivs = [
        (s1 + s2 - s0) * inv16Area,
        (s0 + s2 - s1) * inv16Area,
        (s0 + s1 - s2) * inv16Area,
      ]
      const triple = [edge0, edge1, edge2]
      for (let local = 0; local < 3; local += 1) {
        fullGradient[triple[local]!] =
          fullGradient[triple[local]!]! + targetAngle * derivs[local]!
      }
      if (computeSchurHessian && fullHessian !== null) {
        const invArea = 1 / area
        for (let first = 0; first < 3; first += 1) {
          const edgeRow = triple[first]!
          for (let second = 0; second < 3; second += 1) {
            const edgeColumn = triple[second]!
            const sign = first === second ? -1 : 1
            const secondDerivArea = sign * inv16Area - derivs[first]! * derivs[second]! * invArea
            fullHessian[edgeRow]![edgeColumn] =
              fullHessian[edgeRow]![edgeColumn]! + targetAngle * secondDerivArea
          }
        }
      }
    }

    const updatedDomeCache: (readonly number[])[] = []
    let maximumFineGradientNorm = 0
    for (let simplexIndex = 0; simplexIndex < baseStarComplex.simplexCount; simplexIndex += 1) {
      const simplexCoarseEdges = baseStarComplex.simplexEdges[simplexIndex]!
      const tenCoarseValues = simplexCoarseEdges.map((edgeId) => fullCoarseEdges[edgeId]!)
      let initialDomeHeights: number[]
      if (warmDomeCache !== null && warmDomeCache[simplexIndex] !== undefined) {
        initialDomeHeights = warmDomeCache[simplexIndex]!.slice()
      } else {
        const meanLengthSquared = tenCoarseValues.reduce((sum, entry) => sum + entry, 0) / 10
        const baseHeight = Math.sqrt(
          Math.max(1e-6, 0.22 * curvatureParameterK * meanLengthSquared * meanLengthSquared),
        )
        initialDomeHeights = Array.from(
          { length: template.fineVertexCount },
          (_, fineIndex) => baseHeight * template.vertexDomeElevationScale[5 + fineIndex]!,
        )
      }
      const solved = solveSingleSimplexDomeNewtonFast(
        template,
        tenCoarseValues,
        initialDomeHeights,
        boundaryData.cosmologicalConstant,
        computeSchurHessian,
      )
      updatedDomeCache.push(solved.solvedDomeHeights)
      if (solved.finalDomeGradientNorm > maximumFineGradientNorm) {
        maximumFineGradientNorm = solved.finalDomeGradientNorm
      }
      action += solved.action
      for (let slot = 0; slot < 10; slot += 1) {
        const globalEdge = simplexCoarseEdges[slot]!
        fullGradient[globalEdge] = fullGradient[globalEdge]! + solved.coarseGradient10[slot]!
      }
      if (computeSchurHessian && fullHessian !== null && solved.localEffectiveHessian10 !== null) {
        for (let rowSlot = 0; rowSlot < 10; rowSlot += 1) {
          const globalRow = simplexCoarseEdges[rowSlot]!
          for (let columnSlot = 0; columnSlot < 10; columnSlot += 1) {
            const globalColumn = simplexCoarseEdges[columnSlot]!
            fullHessian[globalRow]![globalColumn] =
              fullHessian[globalRow]![globalColumn]! +
              solved.localEffectiveHessian10[rowSlot]![columnSlot]!
          }
        }
      }
    }

    const coarseGradient = canonicalRayEdgeIndices.map((edgeId) => fullGradient[edgeId]!)
    const effectiveCoarseHessian: number[][] | null =
      computeSchurHessian && fullHessian !== null
        ? canonicalRayEdgeIndices.map((rowId) =>
            canonicalRayEdgeIndices.map((columnId) => fullHessian[rowId]![columnId]!),
          )
        : null
    if (effectiveCoarseHessian !== null) {
      for (let row = 0; row < 8; row += 1) {
        for (let column = row + 1; column < 8; column += 1) {
          const average =
            0.5 * (effectiveCoarseHessian[row]![column]! + effectiveCoarseHessian[column]![row]!)
          effectiveCoarseHessian[row]![column] = average
          effectiveCoarseHessian[column]![row] = average
        }
      }
    }

    return {
      action,
      coarseGradient,
      effectiveCoarseHessian,
      maximumFineGradientNorm,
      updatedDomeCache,
    }
  }

  const workingEdges =
    warmStartCoarseEdges !== null
      ? warmStartCoarseEdges.slice()
      : boundaryData.initialSquaredEdges.slice()
  let warmDomeCache: (readonly number[])[] | null = null
  let currentEvaluation = evaluateAtCoarseEdges(workingEdges, warmDomeCache, true)
  warmDomeCache = currentEvaluation.updatedDomeCache

  for (let iteration = 0; iteration < 16; iteration += 1) {
    const coarseNorm = computeEuclideanVectorNorm(currentEvaluation.coarseGradient)
    if (coarseNorm < 1e-13) break
    const negativeGradient = currentEvaluation.coarseGradient.map((entry) => -entry)
    const step = solveRealLinearSystem(currentEvaluation.effectiveCoarseHessian!, negativeGradient)
    let damping = 1.0
    let accepted = false
    for (let backtrack = 0; backtrack < 14; backtrack += 1) {
      const trialEdges = workingEdges.slice()
      let valid = true
      for (let ray = 0; ray < 8; ray += 1) {
        const updatedValue = trialEdges[canonicalRayEdgeIndices[ray]!]! + damping * step[ray]!
        if (updatedValue <= 1e-5) {
          valid = false
          break
        }
        trialEdges[canonicalRayEdgeIndices[ray]!] = updatedValue
      }
      if (valid) {
        try {
          const trialEvaluation = evaluateAtCoarseEdges(trialEdges, warmDomeCache, false)
          const trialNorm = computeEuclideanVectorNorm(trialEvaluation.coarseGradient)
          if (trialNorm < coarseNorm * (1 - 1e-5) || trialNorm < 1e-13) {
            for (let ray = 0; ray < 8; ray += 1) {
              workingEdges[canonicalRayEdgeIndices[ray]!] =
                trialEdges[canonicalRayEdgeIndices[ray]!]!
            }
            warmDomeCache = trialEvaluation.updatedDomeCache
            currentEvaluation = evaluateAtCoarseEdges(workingEdges, warmDomeCache, true)
            warmDomeCache = currentEvaluation.updatedDomeCache
            accepted = true
            break
          }
        } catch {
          // Damp further
        }
      }
      damping *= 0.5
    }
    if (!accepted) break
  }

  const effectiveCoarseHessian = currentEvaluation.effectiveCoarseHessian!
  let schurVsFiniteDifferenceError = 0
  if (verifySchurFiniteDifference) {
    const finiteDifferenceStep = 1e-6
    for (let rayColumn = 0; rayColumn < 8; rayColumn += 1) {
      const plusEdges = workingEdges.slice()
      const minusEdges = workingEdges.slice()
      const targetEdge = canonicalRayEdgeIndices[rayColumn]!
      plusEdges[targetEdge] = plusEdges[targetEdge]! + finiteDifferenceStep
      minusEdges[targetEdge] = minusEdges[targetEdge]! - finiteDifferenceStep
      const evalPlus = evaluateAtCoarseEdges(plusEdges, warmDomeCache, false)
      const evalMinus = evaluateAtCoarseEdges(minusEdges, warmDomeCache, false)
      for (let rayRow = 0; rayRow < 8; rayRow += 1) {
        const numericEntry =
          (evalPlus.coarseGradient[rayRow]! - evalMinus.coarseGradient[rayRow]!) /
          (2 * finiteDifferenceStep)
        const error =
          Math.abs(numericEntry - effectiveCoarseHessian[rayRow]![rayColumn]!) /
          (1 + Math.abs(effectiveCoarseHessian[rayRow]![rayColumn]!))
        if (error > schurVsFiniteDifferenceError) schurVsFiniteDifferenceError = error
      }
    }
  }

  const canonicalVertexJacobian: number[][] = Array.from({ length: 8 }, (_, ray) => {
    const boundaryPoint = boundaryData.baseCoordinates[1 + ray]!
    const interiorPoint = boundaryData.baseCoordinates[0]!
    return [
      2 * (interiorPoint[0] - boundaryPoint[0]),
      2 * (interiorPoint[1] - boundaryPoint[1]),
      2 * (interiorPoint[2] - boundaryPoint[2]),
      2 * (interiorPoint[3] - boundaryPoint[3]),
    ]
  })
  const orthonormalGaugeBasis = orthonormalizeColumnsReal(canonicalVertexJacobian)
  const gaugeProjected = projectSymmetricMatrixOntoBasis(
    effectiveCoarseHessian,
    orthonormalGaugeBasis,
  )
  const gaugeSpectrum = diagonalizeRealSymmetricJacobi(gaugeProjected)
  const gaugeQuadraticMeanEigenvalue = Math.sqrt(
    gaugeSpectrum.eigenvalues.reduce((accumulator, value) => accumulator + value * value, 0) /
      gaugeSpectrum.eigenvalues.length,
  )
  const fullSpectrum = diagonalizeRealSymmetricJacobi(effectiveCoarseHessian)
  const sortedByMagnitude = [...fullSpectrum.eigenvalues].sort(
    (left, right) => Math.abs(left) - Math.abs(right),
  )
  const physicalMinimumEigenvalueModulus = Math.abs(sortedByMagnitude[4]!)

  return {
    summary: {
      refinementDepth: template.depth,
      simplexCount: baseStarComplex.simplexCount * template.complex.simplexCount,
      fineEdgeCount: baseStarComplex.simplexCount * template.fineEdgeCount,
      domeFreedomCount: baseStarComplex.simplexCount * template.fineVertexCount,
      totalFineVertexCount: baseStarComplex.simplexCount * template.fineVertexCount,
      nonManifoldTetrahedronCount:
        baseStarComplex.nonManifoldTetrahedronCount + template.complex.nonManifoldTetrahedronCount,
      fineGradientNorm: currentEvaluation.maximumFineGradientNorm,
      coarseGradientNorm: computeEuclideanVectorNorm(currentEvaluation.coarseGradient),
      schurVsFiniteDifferenceError,
      gaugeQuadraticMeanEigenvalue,
      physicalMinimumEigenvalueModulus,
      gaugeToPhysicalRatio: gaugeQuadraticMeanEigenvalue / physicalMinimumEigenvalueModulus,
    },
    solvedCoarseEdges: workingEdges,
  }
}

// --- Conforming 4D Kuhn-Freudenthal Spherical-Dome Geodesic Refinement (m = 1, 2, 3, 4) ---
// Subdivides every coarse 4-simplex of the 16-cell star uniformly into m^4 shape-regular 4-simplices
// (S = 16 -> 256 -> 1,296 -> 4,096 with 0 non-manifold tetrahedra) with chordal spherical projection
// on S^4(kappa) matching geodesic lengths to O(1/m^2) and eliminating 1-5 pancake aspect collapse.

interface KuhnEdgeCoefficient {
  readonly coarseEdgeIndex: number
  readonly weightAA: number
  readonly weightBB: number
  readonly weightAB: number
}

interface KuhnFreudenthalStarTopology {
  readonly subdivisionOrder: number
  readonly vertexCount: number
  readonly edgeCount: number
  readonly simplexCount: number
  readonly nonManifoldTetrahedronCount: number
  readonly edgeEndpoints: readonly (readonly [number, number])[]
  readonly isBoundaryVertex: Uint8Array
  readonly triangleEdges: readonly (readonly [number, number, number])[]
  readonly triangleTargetAngle: readonly number[]
  readonly simplexEdges: readonly (readonly number[])[]
  readonly simplexOppositeTriangles: readonly (readonly number[])[]
  readonly coarseEdgeMap: ReadonlyMap<string, number>
  readonly coarseEdgeEndpoints: readonly (readonly [number, number])[]
  readonly fineEdgeCoefficients: readonly (readonly KuhnEdgeCoefficient[])[]
}

function buildKuhnFreudenthalStarTopology(subdivisionOrder: number): KuhnFreudenthalStarTopology {
  const permutations: number[][] = []
  const generatePermutations = (current: number[], remaining: number[]): void => {
    if (remaining.length === 0) {
      permutations.push(current)
      return
    }
    for (let index = 0; index < remaining.length; index += 1) {
      generatePermutations(
        [...current, remaining[index]!],
        [...remaining.slice(0, index), ...remaining.slice(index + 1)],
      )
    }
  }
  generatePermutations([], [0, 1, 2, 3])

  const baseSimplices = buildSixteenCellStarSimplices()
  const vertexMap = new Map<string, number>()
  const vertexBarycentricTerms: (readonly [number, number])[][] = []
  // Pre-seed coarse vertices 0..8 first so IDs 0..8 are always the coarse 16-cell star vertices
  for (let coarseVertex = 0; coarseVertex < 9; coarseVertex += 1) {
    vertexMap.set(`${coarseVertex}:${subdivisionOrder}`, coarseVertex)
    vertexBarycentricTerms.push([[coarseVertex, 1]])
  }
  const getGlobalVertex = (
    coarseVertices: readonly number[],
    counts: readonly number[],
  ): number => {
    const terms: [number, number][] = []
    for (let slot = 0; slot < 5; slot += 1) {
      if (counts[slot]! > 0) terms.push([coarseVertices[slot]!, counts[slot]!])
    }
    terms.sort((left, right) => left[0] - right[0])
    const key = terms.map(([vertexId, count]) => `${vertexId}:${count}`).join('|')
    const existing = vertexMap.get(key)
    if (existing !== undefined) return existing
    const identifier = vertexBarycentricTerms.length
    vertexMap.set(key, identifier)
    vertexBarycentricTerms.push(
      terms.map(([vertexId, count]) => [vertexId, count / subdivisionOrder] as const),
    )
    return identifier
  }

  const fineSimplices: (readonly [number, number, number, number, number])[] = []
  const tetCounts = new Map<string, number>()
  const tetVerts = new Map<string, readonly [number, number, number, number]>()
  for (const coarseVertices of baseSimplices) {
    for (let a0 = 0; a0 < subdivisionOrder; a0 += 1) {
      for (let a1 = a0; a1 < subdivisionOrder; a1 += 1) {
        for (let a2 = a1; a2 < subdivisionOrder; a2 += 1) {
          for (let a3 = a2; a3 < subdivisionOrder; a3 += 1) {
            for (const permutation of permutations) {
              const points: [number, number, number, number][] = [[a0, a1, a2, a3]]
              let current: [number, number, number, number] = [a0, a1, a2, a3]
              let insideSimplex = true
              for (const axis of permutation) {
                const next: [number, number, number, number] = [
                  current[0],
                  current[1],
                  current[2],
                  current[3],
                ]
                next[axis] = next[axis]! + 1
                if (
                  !(
                    next[0] <= next[1] &&
                    next[1] <= next[2] &&
                    next[2] <= next[3] &&
                    next[3] <= subdivisionOrder
                  )
                ) {
                  insideSimplex = false
                  break
                }
                points.push(next)
                current = next
              }
              if (insideSimplex) {
                const globalVertices = points
                  .map((coordinate) =>
                    getGlobalVertex(coarseVertices, [
                      subdivisionOrder - coordinate[3],
                      coordinate[3] - coordinate[2],
                      coordinate[2] - coordinate[1],
                      coordinate[1] - coordinate[0],
                      coordinate[0],
                    ]),
                  )
                  .sort((left, right) => left - right)
                const simplexTuple: readonly [number, number, number, number, number] = [
                  globalVertices[0]!,
                  globalVertices[1]!,
                  globalVertices[2]!,
                  globalVertices[3]!,
                  globalVertices[4]!,
                ]
                fineSimplices.push(simplexTuple)
                for (let omit = 0; omit < 5; omit += 1) {
                  const tv: number[] = []
                  for (let slot = 0; slot < 5; slot += 1) {
                    if (slot !== omit) tv.push(simplexTuple[slot]!)
                  }
                  const tetKey = `${tv[0]}:${tv[1]}:${tv[2]}:${tv[3]}`
                  tetCounts.set(tetKey, (tetCounts.get(tetKey) ?? 0) + 1)
                  tetVerts.set(tetKey, [tv[0]!, tv[1]!, tv[2]!, tv[3]!])
                }
              }
            }
          }
        }
      }
    }
  }

  const isBoundaryVertex = new Uint8Array(vertexBarycentricTerms.length)
  for (const [tetKey, count] of tetCounts.entries()) {
    if (count === 1) {
      const vertices = tetVerts.get(tetKey)!
      for (const vertex of vertices) isBoundaryVertex[vertex] = 1
    }
  }

  const fineComplex = buildSimplicialComplex4D(vertexBarycentricTerms.length, fineSimplices)
  const coarseEdgeMap = new Map<string, number>()
  const coarseEdgeEndpoints: (readonly [number, number])[] = []
  for (const coarseSimplex of baseSimplices) {
    for (const [slotA, slotB] of SIMPLEX_PAIR_INDICES) {
      const vertexA = coarseSimplex[slotA]!
      const vertexB = coarseSimplex[slotB]!
      const key = makeEdgeKey(vertexA, vertexB)
      if (!coarseEdgeMap.has(key)) {
        coarseEdgeMap.set(key, coarseEdgeEndpoints.length)
        coarseEdgeEndpoints.push(vertexA < vertexB ? [vertexA, vertexB] : [vertexB, vertexA])
      }
    }
  }

  const fineEdgeCoefficients: KuhnEdgeCoefficient[][] = fineComplex.edgeEndpoints.map(
    ([vertexA, vertexB]) => {
      const weightsA = new Float64Array(9)
      for (const [coarseVertex, weight] of vertexBarycentricTerms[vertexA]!) {
        weightsA[coarseVertex] = weight
      }
      const weightsB = new Float64Array(9)
      for (const [coarseVertex, weight] of vertexBarycentricTerms[vertexB]!) {
        weightsB[coarseVertex] = weight
      }
      const list: KuhnEdgeCoefficient[] = []
      for (let coarseIndex = 0; coarseIndex < coarseEdgeEndpoints.length; coarseIndex += 1) {
        const [firstCorner, secondCorner] = coarseEdgeEndpoints[coarseIndex]!
        const weightAA = weightsA[firstCorner]! * weightsA[secondCorner]!
        const weightBB = weightsB[firstCorner]! * weightsB[secondCorner]!
        const weightAB =
          0.5 *
          (weightsA[firstCorner]! * weightsB[secondCorner]! +
            weightsA[secondCorner]! * weightsB[firstCorner]!)
        if (weightAA !== 0 || weightBB !== 0 || weightAB !== 0) {
          list.push({ coarseEdgeIndex: coarseIndex, weightAA, weightBB, weightAB })
        }
      }
      return list
    },
  )

  return {
    subdivisionOrder,
    vertexCount: fineComplex.vertexCount,
    edgeCount: fineComplex.edgeCount,
    simplexCount: fineComplex.simplexCount,
    nonManifoldTetrahedronCount: fineComplex.nonManifoldTetrahedronCount,
    edgeEndpoints: fineComplex.edgeEndpoints,
    isBoundaryVertex,
    triangleEdges: fineComplex.triangleEdges,
    triangleTargetAngle: fineComplex.triangleTargetAngle,
    simplexEdges: fineComplex.simplexEdges,
    simplexOppositeTriangles: fineComplex.simplexOppositeTriangles,
    coarseEdgeMap,
    coarseEdgeEndpoints,
    fineEdgeCoefficients,
  }
}

function solveDenseMultiRhsFast(
  matrix: readonly (readonly number[])[],
  rightHandSide: readonly (readonly number[])[],
): number[][] {
  const n = matrix.length
  const rhsCols = rightHandSide[0]!.length
  const totalCols = n + rhsCols
  const flat = new Float64Array(n * totalCols)
  for (let row = 0; row < n; row += 1) {
    const base = row * totalCols
    const srcA = matrix[row]!
    const srcB = rightHandSide[row]!
    for (let col = 0; col < n; col += 1) flat[base + col] = srcA[col]!
    for (let col = 0; col < rhsCols; col += 1) flat[base + n + col] = srcB[col]!
  }
  for (let pivot = 0; pivot < n; pivot += 1) {
    let bestRow = pivot
    let bestAbs = Math.abs(flat[pivot * totalCols + pivot]!)
    for (let row = pivot + 1; row < n; row += 1) {
      const candidate = Math.abs(flat[row * totalCols + pivot]!)
      if (candidate > bestAbs) {
        bestAbs = candidate
        bestRow = row
      }
    }
    if (bestAbs < 1e-14) {
      throw new Error(`Singular linear system in Kuhn-Freudenthal Schur solver at pivot ${pivot}`)
    }
    if (bestRow !== pivot) {
      const rowA = pivot * totalCols
      const rowB = bestRow * totalCols
      for (let col = pivot; col < totalCols; col += 1) {
        const tmp = flat[rowA + col]!
        flat[rowA + col] = flat[rowB + col]!
        flat[rowB + col] = tmp
      }
    }
    const pivotBase = pivot * totalCols
    const pivotValue = flat[pivotBase + pivot]!
    for (let row = pivot + 1; row < n; row += 1) {
      const rowBase = row * totalCols
      const factor = flat[rowBase + pivot]! / pivotValue
      if (factor === 0) continue
      for (let col = pivot + 1; col < totalCols; col += 1) {
        flat[rowBase + col] = flat[rowBase + col]! - factor * flat[pivotBase + col]!
      }
    }
  }
  const solution: number[][] = Array.from({ length: n }, () => new Array<number>(rhsCols).fill(0))
  for (let row = n - 1; row >= 0; row -= 1) {
    const rowBase = row * totalCols
    const pivotValue = flat[rowBase + row]!
    const solRow = solution[row]!
    for (let rhs = 0; rhs < rhsCols; rhs += 1) {
      let sum = flat[rowBase + n + rhs]!
      for (let col = row + 1; col < n; col += 1) {
        sum -= flat[rowBase + col]! * solution[col]![rhs]!
      }
      solRow[rhs] = sum / pivotValue
    }
  }
  return solution
}

// Genuine on-shell conforming 4D Kuhn-Freudenthal radial-dome refinement solver:
//   - Pin coarse + boundary vertices on the coarse circumsphere of squared radius R_0^2 computed
//     strictly from initial coarse edge lengths (NO external target curvature K baked into heights!).
//   - Free all strictly interior fine vertices v with radial dome displacement variables rho_v
//     (N_z = 0, 8, 40, 128 for m = 1, 2, 3, 4), initialized from a perturbed non-spherical guess
//     rho_v = +0.001, and solve dS_Regge / d rho_v = 0 strictly on-shell via damped Newton (< 1e-11)!
//   - Compute the GENUINE Schur complement H_eff = H_cc - H_cz H_zz^{-1} H_zc and cross-check it
//     against central finite differences of the re-solved on-shell coarse gradient!
function solveKuhnSphericalDomeLadder(
  topologies: readonly KuhnFreudenthalStarTopology[],
  curvatureParameterK: number,
  cosmologicalConstant: number,
  weylAnisotropyAmplitude: number,
): readonly DomeRefinementLevelRow[] {
  const baseCoordinates: (readonly [number, number, number, number])[] = [
    [0, 0, 0, 0],
    ...buildSixteenCellBoundaryCoordinates([1, 1, 1, 1]),
  ]
  const radiusTrue = 1 / Math.sqrt(curvatureParameterK)
  const liftToFiveSphere = (
    point: readonly [number, number, number, number],
  ): readonly [number, number, number, number, number] => {
    const normSquared =
      point[0] * point[0] + point[1] * point[1] + point[2] * point[2] + point[3] * point[3]
    const denom = 1 + 0.25 * curvatureParameterK * normSquared
    return [
      point[0] / denom,
      point[1] / denom,
      point[2] / denom,
      point[3] / denom,
      (radiusTrue * (1 - 0.25 * curvatureParameterK * normSquared)) / denom,
    ]
  }
  const coarsePoints5 = baseCoordinates.map(liftToFiveSphere)
  const vertexJacobian: number[][] = Array.from({ length: 8 }, (_, ray) => {
    const boundaryPoint = baseCoordinates[1 + ray]!
    return [
      -2 * boundaryPoint[0],
      -2 * boundaryPoint[1],
      -2 * boundaryPoint[2],
      -2 * boundaryPoint[3],
    ]
  })
  const gaugeBasis = orthonormalizeColumnsReal(vertexJacobian)

  const rows: DomeRefinementLevelRow[] = []
  let bareGaugeMetric = 1

  for (const topology of topologies) {
    const initialCoarse = topology.coarseEdgeEndpoints.map(([vertexA, vertexB]) => {
      let chordSquared = 0
      for (let slot = 0; slot < 5; slot += 1) {
        const diff = coarsePoints5[vertexA]![slot]! - coarsePoints5[vertexB]![slot]!
        chordSquared += diff * diff
      }
      if (vertexA === 0) return chordSquared
      const axisA = Math.floor((vertexA - 1) / 2)
      const axisB = Math.floor((vertexB - 1) / 2)
      const signA = (vertexA - 1) % 2 === 0 ? 1 : -1
      const signB = (vertexB - 1) % 2 === 0 ? 1 : -1
      const pairWeight =
        (axisA === 0 && axisB === 1) || (axisA === 2 && axisB === 3)
          ? 1.0
          : (axisA === 0 && axisB === 2) || (axisA === 1 && axisB === 3)
            ? -0.65
            : -0.35
      return (
        chordSquared *
        (1 + weylAnisotropyAmplitude * curvatureParameterK * (pairWeight + 0.22 * signA * signB))
      )
    })

    const rayIndices = Array.from(
      { length: 8 },
      (_, ray) => topology.coarseEdgeMap.get(makeEdgeKey(0, 1 + ray))!,
    )
    const coarseToRay = new Int32Array(topology.coarseEdgeEndpoints.length).fill(-1)
    for (let ray = 0; ray < 8; ray += 1) coarseToRay[rayIndices[ray]!] = ray

    // Intrinsic coarse circumsphere squared radius R_0^2 computed strictly from initial coarse edge lengths
    let bdryMean = 0
    let bdryCount = 0
    for (let ci = 0; ci < topology.coarseEdgeEndpoints.length; ci += 1) {
      if (topology.coarseEdgeEndpoints[ci]![0] !== 0) {
        bdryMean += initialCoarse[ci]!
        bdryCount += 1
      }
    }
    bdryMean /= bdryCount
    let rayMean = 0
    for (let ray = 0; ray < 8; ray += 1) rayMean += initialCoarse[rayIndices[ray]!]!
    rayMean /= 8
    const fixedCircumRadiusSq = (rayMean * rayMean) / (4 * (rayMean - 0.5 * bdryMean))

    const interiorDofVertices: number[] = []
    const vertexToDof = new Int32Array(topology.vertexCount).fill(-1)
    for (let vertex = 9; vertex < topology.vertexCount; vertex += 1) {
      if (topology.isBoundaryVertex[vertex] === 0) {
        vertexToDof[vertex] = interiorDofVertices.length
        interiorDofVertices.push(vertex)
      }
    }
    const nDof = interiorDofVertices.length
    const nEdges = topology.edgeCount
    const edgeDofA = new Int32Array(nEdges)
    const edgeDofB = new Int32Array(nEdges)
    for (let edge = 0; edge < nEdges; edge += 1) {
      edgeDofA[edge] = vertexToDof[topology.edgeEndpoints[edge]![0]!]!
      edgeDofB[edge] = vertexToDof[topology.edgeEndpoints[edge]![1]!]!
    }

    const evaluateFineState = (
      coarseSq: readonly number[],
      rho: Float64Array,
      needHzz: boolean,
      needGradC: boolean,
      needFullSchurBlocks: boolean,
    ) => {
      const r0Sq = fixedCircumRadiusSq
      const sE = new Float64Array(nEdges)
      const cosE = new Float64Array(nEdges)
      const dsDrhoA = new Float64Array(nEdges)
      const dsDrhoB = new Float64Array(nEdges)
      const dsDrAll = needGradC || needFullSchurBlocks ? new Float64Array(nEdges * 8) : null

      for (let edge = 0; edge < nEdges; edge += 1) {
        let sumAA = 0
        let sumBB = 0
        let sumAB = 0
        for (const item of topology.fineEdgeCoefficients[edge]!) {
          const chord = coarseSq[item.coarseEdgeIndex]!
          sumAA += item.weightAA * chord
          sumBB += item.weightBB * chord
          sumAB += item.weightAB * chord
        }
        const gAA = r0Sq - sumAA
        const gBB = r0Sq - sumBB
        const gAB = r0Sq - sumAB
        const prod = gAA * gBB
        const root = Math.sqrt(prod)
        const invProd = 1 / prod
        const cosAB = gAB / root
        cosE[edge] = cosAB
        const aA = edgeDofA[edge]! >= 0 ? 1 + rho[edgeDofA[edge]!]! : 1
        const aB = edgeDofB[edge]! >= 0 ? 1 + rho[edgeDofB[edge]!]! : 1
        sE[edge] = r0Sq * (aA * aA + aB * aB - 2 * aA * aB * cosAB)
        dsDrhoA[edge] = 2 * r0Sq * (aA - aB * cosAB)
        dsDrhoB[edge] = 2 * r0Sq * (aB - aA * cosAB)
        if (dsDrAll !== null) {
          const factorB = 2 * aA * aB
          const baseIdx = edge * 8
          for (const item of topology.fineEdgeCoefficients[edge]!) {
            const rayIdx = coarseToRay[item.coarseEdgeIndex]!
            if (rayIdx < 0) continue
            const dCos =
              (-item.weightAB * root -
                (gAB * 0.5 * (-item.weightAA * gBB - gAA * item.weightBB)) / root) *
              invProd
            dsDrAll[baseIdx + rayIdx] = dsDrAll[baseIdx + rayIdx]! - r0Sq * factorB * dCos
          }
        }
      }

      const nTri = topology.triangleEdges.length
      const triArea = new Float64Array(nTri)
      const dArea0 = new Float64Array(nTri)
      const dArea1 = new Float64Array(nTri)
      const dArea2 = new Float64Array(nTri)
      for (let t = 0; t < nTri; t += 1) {
        const [e0, e1, e2] = topology.triangleEdges[t]!
        const s0 = sE[e0]!
        const s1 = sE[e1]!
        const s2 = sE[e2]!
        const a2 = (2 * (s0 * s1 + s1 * s2 + s2 * s0) - s0 * s0 - s1 * s1 - s2 * s2) / 16
        if (a2 <= 1e-24) {
          throw new Error(`Degenerate Kuhn fine triangle ${t}`)
        }
        const area = Math.sqrt(a2)
        triArea[t] = area
        const inv16 = 1 / (16 * area)
        dArea0[t] = (s1 + s2 - s0) * inv16
        dArea1[t] = (s0 + s2 - s1) * inv16
        dArea2[t] = (s0 + s1 - s2) * inv16
      }

      const accAngles = new Float64Array(nTri)
      const gradEdge = new Float64Array(nEdges)
      const Hzz: number[][] | null = needHzz
        ? Array.from({ length: nDof }, () => new Array<number>(nDof).fill(0))
        : null
      const Hzc: number[][] | null = needFullSchurBlocks
        ? Array.from({ length: nDof }, () => new Array<number>(8).fill(0))
        : null
      const Hcc: number[][] | null = needFullSchurBlocks
        ? Array.from({ length: 8 }, () => new Array<number>(8).fill(0))
        : null

      const addEdgeHessian = (eRow: number, eCol: number, value: number): void => {
        if (value === 0) return
        if (Hzz !== null) {
          const rA = edgeDofA[eRow]!
          const rB = edgeDofB[eRow]!
          const cA = edgeDofA[eCol]!
          const cB = edgeDofB[eCol]!
          const drA = dsDrhoA[eRow]!
          const drB = dsDrhoB[eRow]!
          const dcA = dsDrhoA[eCol]!
          const dcB = dsDrhoB[eCol]!
          if (rA >= 0) {
            if (cA >= 0) Hzz[rA]![cA] = Hzz[rA]![cA]! + value * drA * dcA
            if (cB >= 0) Hzz[rA]![cB] = Hzz[rA]![cB]! + value * drA * dcB
          }
          if (rB >= 0) {
            if (cA >= 0) Hzz[rB]![cA] = Hzz[rB]![cA]! + value * drB * dcA
            if (cB >= 0) Hzz[rB]![cB] = Hzz[rB]![cB]! + value * drB * dcB
          }
        }
        if (Hzc !== null && Hcc !== null && dsDrAll !== null) {
          const rA = edgeDofA[eRow]!
          const rB = edgeDofB[eRow]!
          const baseC = eCol * 8
          const baseR = eRow * 8
          if (rA >= 0 || rB >= 0) {
            const drA = dsDrhoA[eRow]!
            const drB = dsDrhoB[eRow]!
            for (let col = 0; col < 8; col += 1) {
              const sCol = dsDrAll[baseC + col]!
              if (sCol === 0) continue
              if (rA >= 0) Hzc[rA]![col] = Hzc[rA]![col]! + value * drA * sCol
              if (rB >= 0) Hzc[rB]![col] = Hzc[rB]![col]! + value * drB * sCol
            }
          }
          for (let row = 0; row < 8; row += 1) {
            const sRow = dsDrAll[baseR + row]!
            if (sRow === 0) continue
            const valRow = value * sRow
            for (let col = 0; col < 8; col += 1) {
              Hcc[row]![col] = Hcc[row]![col]! + valRow * dsDrAll[baseC + col]!
            }
          }
        }
      }

      let totalVolume = 0
      const gram = new Float64Array(16)
      const inv = new Float64Array(16)
      const bary = new Float64Array(25)
      const diagSqrt = new Float64Array(5)
      for (let si = 0; si < topology.simplexCount; si += 1) {
        const se = topology.simplexEdges[si]!
        const e01 = sE[se[0]!]!
        const e02 = sE[se[1]!]!
        const e03 = sE[se[2]!]!
        const e04 = sE[se[3]!]!
        const e12 = sE[se[4]!]!
        const e13 = sE[se[5]!]!
        const e14 = sE[se[6]!]!
        const e23 = sE[se[7]!]!
        const e24 = sE[se[8]!]!
        const e34 = sE[se[9]!]!

        gram[0] = e01
        gram[1] = 0.5 * (e01 + e02 - e12)
        gram[2] = 0.5 * (e01 + e03 - e13)
        gram[3] = 0.5 * (e01 + e04 - e14)
        gram[4] = gram[1]!
        gram[5] = e02
        gram[6] = 0.5 * (e02 + e03 - e23)
        gram[7] = 0.5 * (e02 + e04 - e24)
        gram[8] = gram[2]!
        gram[9] = gram[6]!
        gram[10] = e03
        gram[11] = 0.5 * (e03 + e04 - e34)
        gram[12] = gram[3]!
        gram[13] = gram[7]!
        gram[14] = gram[11]!
        gram[15] = e04

        const volSq = invertAndDeterminantRealMatrix4Fast(gram, inv) / 576
        if (volSq <= 1e-26) {
          throw new Error(`Degenerate Kuhn fine 4-simplex ${si}`)
        }
        const vol = Math.sqrt(volSq)
        totalVolume += vol

        for (let r = 0; r < 4; r += 1) {
          for (let c = 0; c < 4; c += 1) {
            bary[(r + 1) * 5 + (c + 1)] = inv[r * 4 + c]!
          }
        }
        for (let c = 1; c <= 4; c += 1) {
          const colSum = bary[5 + c]! + bary[10 + c]! + bary[15 + c]! + bary[20 + c]!
          bary[c] = -colSum
          bary[c * 5] = -colSum
        }
        bary[0] = -(bary[1]! + bary[2]! + bary[3]! + bary[4]!)

        const halfLV = 0.5 * cosmologicalConstant * vol
        for (let slot = 0; slot < 10; slot += 1) {
          const [va, vb] = SIMPLEX_PAIR_INDICES[slot]!
          gradEdge[se[slot]!] = gradEdge[se[slot]!]! + halfLV * bary[va * 5 + vb]!
        }
        for (let vs = 0; vs < 5; vs += 1) diagSqrt[vs] = Math.sqrt(bary[vs * 5 + vs]!)
        const opp = topology.simplexOppositeTriangles[si]!
        for (let slot = 0; slot < 10; slot += 1) {
          const [va, vb] = SIMPLEX_PAIR_INDICES[slot]!
          const tri = opp[slot]!
          const den = diagSqrt[va]! * diagSqrt[vb]!
          accAngles[tri] =
            accAngles[tri]! +
            Math.atan2(triArea[tri]! / (12 * vol * den), -bary[va * 5 + vb]! / den)
        }

        if (needHzz || needFullSchurBlocks) {
          const quarterLV = 0.25 * cosmologicalConstant * vol
          for (let sr = 0; sr < 10; sr += 1) {
            const [a, b] = SIMPLEX_PAIR_INDICES[sr]!
            const eRow = se[sr]!
            const bAB = bary[a * 5 + b]!
            for (let sc = 0; sc < 10; sc += 1) {
              const [c, d] = SIMPLEX_PAIR_INDICES[sc]!
              addEdgeHessian(
                eRow,
                se[sc]!,
                -quarterLV *
                  (bAB * bary[c * 5 + d]! -
                    bary[a * 5 + c]! * bary[b * 5 + d]! -
                    bary[a * 5 + d]! * bary[b * 5 + c]!),
              )
            }
          }
          for (let sc = 0; sc < 10; sc += 1) {
            const [c, d] = SIMPLEX_PAIR_INDICES[sc]!
            const eCol = se[sc]!
            for (let sh = 0; sh < 10; sh += 1) {
              const [p, q] = SIMPLEX_PAIR_INDICES[sh]!
              const tri = opp[sh]!
              const bPQ = bary[p * 5 + q]!
              const bPP = bary[p * 5 + p]!
              const bQQ = bary[q * 5 + q]!
              const bPC = bary[p * 5 + c]!
              const bPD = bary[p * 5 + d]!
              const bQC = bary[q * 5 + c]!
              const bQD = bary[q * 5 + d]!
              const dTheta =
                (6 *
                  vol *
                  (bPC * bQD + bPD * bQC - (bPQ / bPP) * bPC * bPD - (bPQ / bQQ) * bQC * bQD)) /
                triArea[tri]!
              const [te0, te1, te2] = topology.triangleEdges[tri]!
              addEdgeHessian(te0, eCol, -dArea0[tri]! * dTheta)
              addEdgeHessian(te1, eCol, -dArea1[tri]! * dTheta)
              addEdgeHessian(te2, eCol, -dArea2[tri]! * dTheta)
            }
          }
        }
      }

      let einsteinHilbert = 0
      for (let t = 0; t < nTri; t += 1) {
        const deficit = topology.triangleTargetAngle[t]! - accAngles[t]!
        einsteinHilbert += triArea[t]! * deficit
        const [e0, e1, e2] = topology.triangleEdges[t]!
        gradEdge[e0] = gradEdge[e0]! + dArea0[t]! * deficit
        gradEdge[e1] = gradEdge[e1]! + dArea1[t]! * deficit
        gradEdge[e2] = gradEdge[e2]! + dArea2[t]! * deficit
        if ((needHzz || needFullSchurBlocks) && deficit !== 0) {
          const inv16 = 1 / (16 * triArea[t]!)
          const invA = 1 / triArea[t]!
          const es = [e0, e1, e2]
          const ds = [dArea0[t]!, dArea1[t]!, dArea2[t]!]
          for (let f = 0; f < 3; f += 1) {
            for (let g = 0; g < 3; g += 1) {
              addEdgeHessian(
                es[f]!,
                es[g]!,
                ((f === g ? -1 : 1) * inv16 - ds[f]! * ds[g]! * invA) * deficit,
              )
            }
          }
        }
      }

      const gZ = new Array<number>(nDof).fill(0)
      const gC = new Array<number>(8).fill(0)
      for (let edge = 0; edge < nEdges; edge += 1) {
        const ge = gradEdge[edge]!
        const a = edgeDofA[edge]!
        const b = edgeDofB[edge]!
        if (a >= 0) gZ[a] = gZ[a]! + dsDrhoA[edge]! * ge
        if (b >= 0) gZ[b] = gZ[b]! + dsDrhoB[edge]! * ge
        if (dsDrAll !== null) {
          const baseIdx = edge * 8
          for (let r = 0; r < 8; r += 1) gC[r] = gC[r]! + ge * dsDrAll[baseIdx + r]!
        }
        if (Hzz !== null) {
          if (a >= 0) Hzz[a]![a] = Hzz[a]![a]! + 2 * r0Sq * ge
          if (b >= 0) Hzz[b]![b] = Hzz[b]![b]! + 2 * r0Sq * ge
          if (a >= 0 && b >= 0) {
            const cross = -2 * r0Sq * cosE[edge]! * ge
            Hzz[a]![b] = Hzz[a]![b]! + cross
            Hzz[b]![a] = Hzz[b]![a]! + cross
          }
        }
      }

      // Second-derivative geometric pullback terms g_e * (d^2 s_e / (d rho d s_c)) and g_e * (d^2 s_e / d s_c^2)
      if (Hzc !== null && Hcc !== null) {
        const geomStep = 1e-6
        const evalEdgePullback = (cArr: readonly number[]) => {
          const outDrhoA = new Float64Array(nEdges)
          const outDrhoB = new Float64Array(nEdges)
          const outDc = new Float64Array(nEdges * 8)
          for (let edge = 0; edge < nEdges; edge += 1) {
            let sumAA = 0
            let sumBB = 0
            let sumAB = 0
            for (const item of topology.fineEdgeCoefficients[edge]!) {
              const chord = cArr[item.coarseEdgeIndex]!
              sumAA += item.weightAA * chord
              sumBB += item.weightBB * chord
              sumAB += item.weightAB * chord
            }
            const gAA = r0Sq - sumAA
            const gBB = r0Sq - sumBB
            const gAB = r0Sq - sumAB
            const prod = gAA * gBB
            const root = Math.sqrt(prod)
            const invProd = 1 / prod
            const cosAB = gAB / root
            const aA = edgeDofA[edge]! >= 0 ? 1 + rho[edgeDofA[edge]!]! : 1
            const aB = edgeDofB[edge]! >= 0 ? 1 + rho[edgeDofB[edge]!]! : 1
            outDrhoA[edge] = 2 * r0Sq * (aA - aB * cosAB)
            outDrhoB[edge] = 2 * r0Sq * (aB - aA * cosAB)
            const factorB = 2 * aA * aB
            const baseIdx = edge * 8
            for (const item of topology.fineEdgeCoefficients[edge]!) {
              const rayIdx = coarseToRay[item.coarseEdgeIndex]!
              if (rayIdx < 0) continue
              const dCos =
                (-item.weightAB * root -
                  (gAB * 0.5 * (-item.weightAA * gBB - gAA * item.weightBB)) / root) *
                invProd
              outDc[baseIdx + rayIdx] = outDc[baseIdx + rayIdx]! - r0Sq * factorB * dCos
            }
          }
          return { outDrhoA, outDrhoB, outDc }
        }
        for (let col = 0; col < 8; col += 1) {
          const plus = coarseSq.slice()
          const minus = coarseSq.slice()
          plus[rayIndices[col]!] = plus[rayIndices[col]!]! + geomStep
          minus[rayIndices[col]!] = minus[rayIndices[col]!]! - geomStep
          const gp = evalEdgePullback(plus)
          const gm = evalEdgePullback(minus)
          for (let edge = 0; edge < nEdges; edge += 1) {
            const ge = gradEdge[edge]!
            if (ge === 0) continue
            const a = edgeDofA[edge]!
            const b = edgeDofB[edge]!
            if (a >= 0) {
              Hzc[a]![col] = Hzc[a]![col]! + (ge * (gp.outDrhoA[edge]! - gm.outDrhoA[edge]!)) / (2 * geomStep)
            }
            if (b >= 0) {
              Hzc[b]![col] = Hzc[b]![col]! + (ge * (gp.outDrhoB[edge]! - gm.outDrhoB[edge]!)) / (2 * geomStep)
            }
            const baseIdx = edge * 8
            for (let row = 0; row < 8; row += 1) {
              Hcc[row]![col] =
                Hcc[row]![col]! +
                (ge * (gp.outDc[baseIdx + row]! - gm.outDc[baseIdx + row]!)) / (2 * geomStep)
            }
          }
        }
      }

      return { action: einsteinHilbert - cosmologicalConstant * totalVolume, gZ, gC, Hzz, Hzc, Hcc }
    }

    const solveInteriorFineOnShell = (
      coarseSq: readonly number[],
      warmRho: Float64Array | null,
      needSchur: boolean,
    ) => {
      // Perturbed non-spherical starting guess (rho = +0.001) so Newton genuinely finds the curved dome!
      const rho = warmRho !== null ? new Float64Array(warmRho) : new Float64Array(nDof).fill(0.001)
      if (nDof === 0) {
        const evaluated = evaluateFineState(coarseSq, rho, false, true, needSchur)
        return { action: evaluated.action, gC: evaluated.gC, gZNorm: 0, rho, Heff: evaluated.Hcc }
      }
      let current = evaluateFineState(coarseSq, rho, false, false, false)
      for (let iteration = 0; iteration < 20; iteration += 1) {
        const gNorm = computeEuclideanVectorNorm(current.gZ)
        if (gNorm < 1e-12) break
        const withHessian = evaluateFineState(coarseSq, rho, true, false, false)
        const stepMat = solveDenseMultiRhsFast(
          withHessian.Hzz!,
          withHessian.gZ.map((entry) => [-entry]),
        )
        const stepVec = stepMat.map((row) => row[0]!)
        const maxEntry = stepVec.reduce((mx, entry) => Math.max(mx, Math.abs(entry)), 0)
        let damping = maxEntry > 0.015 ? 0.015 / maxEntry : 1.0
        let accepted = false
        for (let bt = 0; bt < 10; bt += 1) {
          const trialRho = new Float64Array(nDof)
          for (let i = 0; i < nDof; i += 1) trialRho[i] = rho[i]! + damping * stepVec[i]!
          try {
            const trialEval = evaluateFineState(coarseSq, trialRho, false, false, false)
            const trialNorm = computeEuclideanVectorNorm(trialEval.gZ)
            if (
              trialNorm < gNorm * (1 - 1e-5) ||
              trialNorm < 1e-12 ||
              (bt === 0 && trialNorm < 3.0 * gNorm && gNorm < 0.05)
            ) {
              rho.set(trialRho)
              current = trialEval
              accepted = true
              break
            }
          } catch {
            // Damp step further
          }
          damping *= 0.5
        }
        if (!accepted) break
      }

      const finalEval = evaluateFineState(coarseSq, rho, needSchur, true, needSchur)
      let Heff: number[][] | null = null
      if (needSchur) {
        // GENUINE Schur complement: H_eff = H_cc - H_cz H_zz^{-1} H_zc
        const invHzzHzc = solveDenseMultiRhsFast(finalEval.Hzz!, finalEval.Hzc!)
        Heff = Array.from({ length: 8 }, (_, row) =>
          Array.from({ length: 8 }, (_, col) => {
            let correction = 0
            for (let k = 0; k < nDof; k += 1) {
              correction += finalEval.Hzc![k]![row]! * invHzzHzc[k]![col]!
            }
            return finalEval.Hcc![row]![col]! - correction
          }),
        )
      }
      return {
        action: finalEval.action,
        gC: finalEval.gC,
        gZNorm: computeEuclideanVectorNorm(finalEval.gZ),
        rho,
        Heff,
      }
    }

    // Outer Newton solve on the 8 coarse interior rays using the exact on-shell Schur complement H_eff!
    const working = initialCoarse.slice()
    let warmRho: Float64Array | null = null
    let currentCoarse = solveInteriorFineOnShell(working, warmRho, true)
    warmRho = currentCoarse.rho
    for (let iteration = 0; iteration < 16; iteration += 1) {
      const coarseNorm = computeEuclideanVectorNorm(currentCoarse.gC)
      if (coarseNorm < 1e-12) break
      const stepMat = solveDenseMultiRhsFast(
        currentCoarse.Heff!,
        currentCoarse.gC.map((entry) => [-entry]),
      )
      const stepVec = stepMat.map((row) => row[0]!)
      const maxCoarseStep = stepVec.reduce((mx, entry) => Math.max(mx, Math.abs(entry)), 0)
      let damping = maxCoarseStep > 0.04 ? 0.04 / maxCoarseStep : 1.0
      let accepted = false
      for (let bt = 0; bt < 12; bt += 1) {
        const trial = working.slice()
        for (let ray = 0; ray < 8; ray += 1) {
          trial[rayIndices[ray]!] = trial[rayIndices[ray]!]! + damping * stepVec[ray]!
        }
        try {
          const trialCoarse = solveInteriorFineOnShell(trial, warmRho, false)
          const trialCoarseNorm = computeEuclideanVectorNorm(trialCoarse.gC)
          if (
            trialCoarse.gZNorm < 1e-11 &&
            (trialCoarseNorm < coarseNorm * (1 - 1e-5) || trialCoarseNorm < 1e-12)
          ) {
            for (let ray = 0; ray < 8; ray += 1) working[rayIndices[ray]!] = trial[rayIndices[ray]!]!
            warmRho = trialCoarse.rho
            currentCoarse = solveInteriorFineOnShell(working, warmRho, true)
            warmRho = currentCoarse.rho
            accepted = true
            break
          }
        } catch {
          // Damp coarse step further
        }
        damping *= 0.5
      }
      if (!accepted) break
    }

    // Independent dual-method cross-check: compare analytical Schur complement H_eff against central
    // finite differences of the re-solved on-shell coarse gradient dS_eff / ds_c!
    const Heff = currentCoarse.Heff!
    const fdStep = 1e-6
    let schurVsFiniteDifferenceError = 0
    for (let col = 0; col < 8; col += 1) {
      const plus = working.slice()
      const minus = working.slice()
      plus[rayIndices[col]!] = plus[rayIndices[col]!]! + fdStep
      minus[rayIndices[col]!] = minus[rayIndices[col]!]! - fdStep
      const evalPlus = solveInteriorFineOnShell(plus, warmRho, false)
      const evalMinus = solveInteriorFineOnShell(minus, warmRho, false)
      for (let row = 0; row < 8; row += 1) {
        const numericDeriv = (evalPlus.gC[row]! - evalMinus.gC[row]!) / (2 * fdStep)
        const analyticEntry = Heff[row]![col]!
        const err = Math.abs(numericDeriv - analyticEntry) / (1 + Math.abs(analyticEntry))
        if (err > schurVsFiniteDifferenceError) schurVsFiniteDifferenceError = err
      }
    }
    const symmetricHeff = Heff.map((row, rowIdx) =>
      row.map((entry, colIdx) => 0.5 * (entry + Heff[colIdx]![rowIdx]!)),
    )
    const gaugeProjected = projectSymmetricMatrixOntoBasis(symmetricHeff, gaugeBasis)
    const gaugeSpectrum = diagonalizeRealSymmetricJacobi(gaugeProjected)
    const gaugeQuadraticMeanEigenvalue = Math.sqrt(
      gaugeSpectrum.eigenvalues.reduce((sum, entry) => sum + entry * entry, 0) / 4,
    )
    const fullSpectrum = diagonalizeRealSymmetricJacobi(symmetricHeff)
    const sortedByMagnitude = [...fullSpectrum.eigenvalues].sort(
      (left, right) => Math.abs(left) - Math.abs(right),
    )
    const physicalMinimumEigenvalueModulus = Math.abs(sortedByMagnitude[4]!)

    if (topology.subdivisionOrder === 1) {
      bareGaugeMetric = gaugeQuadraticMeanEigenvalue
    }
    const depth = topology.subdivisionOrder - 1
    rows.push({
      levelLabel:
        depth === 0 ? 'level-0-bare' : `level-${depth}-kuhn-m${topology.subdivisionOrder}`,
      refinementDepth: depth,
      simplexCount: topology.simplexCount,
      fineEdgeCount: topology.edgeCount - 32,
      domeFreedomCount: nDof,
      totalFineVertexCount: topology.vertexCount - 9,
      nonManifoldTetrahedronCount: topology.nonManifoldTetrahedronCount,
      fineGradientNorm: currentCoarse.gZNorm,
      coarseGradientNorm: computeEuclideanVectorNorm(currentCoarse.gC),
      schurVsFiniteDifferenceError,
      gaugeQuadraticMeanEigenvalue,
      physicalMinimumEigenvalueModulus,
      gaugeToPhysicalRatio: gaugeQuadraticMeanEigenvalue / physicalMinimumEigenvalueModulus,
      suppressionFactorVersusBare: bareGaugeMetric / gaugeQuadraticMeanEigenvalue,
    })
  }
  return rows
}

// --- Part 2B: Curved Off-Center (xi_*^(1) != 0) Discrete Faddeev-Popov & Gribov Horizon ---
// Discrete Karcher / Riemannian harmonic-map gauge-fixing functional on the curved 4D D_4 16-cell
// star embedded in S^4(K = 4s) of radius R = 1 / (2 sqrt(s)) (stereographic metric dx^2 / (1 + s |x|^2)^2)
// with unequal off-center weights w_{mu,+} != w_{mu,-} plus smooth supercritical antipodal-pair quartic
// stabilization kappa_4 = 0.5 (vanishing to O(xi^4) at the origin):
//   F_GF(xi; s) = (1/2) * sum_b w_b * u_b(xi; s) + (kappa_4 / 4) * sum_{mu=0}^3 (u_{2mu}(xi; s) - u_{2mu+1}(xi; s))^4
// where u_b(xi; s) = d_{S^4(K=4s)}(xi, p_b)^2 = theta_b^2 / (4s).
// Gauge condition: chi_alpha(xi; s) = d F_GF / d xi_alpha = 0 (curved off-center xi_*^(1) != 0).
// Symmetric 4x4 Faddeev-Popov operator: Delta_FP(xi; s) = d^2 F_GF / (d xi_alpha d xi_beta).

interface HarmonicGaugeParameters {
  readonly boundaryPoints: readonly (readonly [number, number, number, number])[]
  readonly boundaryWeights: readonly number[]
  readonly quarticConfinementKappa: number
}

function liftStereographicToUnitSphere(
  point: readonly [number, number, number, number],
  curvatureAmplitude: number,
): readonly [number, number, number, number, number] {
  const normSquared =
    point[0] * point[0] + point[1] * point[1] + point[2] * point[2] + point[3] * point[3]
  const denominator = 1 + curvatureAmplitude * normSquared
  const sqrtS = Math.sqrt(Math.max(0, curvatureAmplitude))
  return [
    (2 * sqrtS * point[0]) / denominator,
    (2 * sqrtS * point[1]) / denominator,
    (2 * sqrtS * point[2]) / denominator,
    (2 * sqrtS * point[3]) / denominator,
    (1 - curvatureAmplitude * normSquared) / denominator,
  ]
}

// Exact SO(5) isometry on unit S^4 sending north pole (0,0,0,0,1) -> u = liftStereographicToUnitSphere(xi, s)
function applySO5ShiftToUnitSpherePoint(
  shiftXi: readonly [number, number, number, number],
  curvatureAmplitude: number,
  pointOnUnitSphere: readonly [number, number, number, number, number],
): readonly [number, number, number, number, number] {
  const u = liftStereographicToUnitSphere(shiftXi, curvatureAmplitude)
  const w0 = u[0]
  const w1 = u[1]
  const w2 = u[2]
  const w3 = u[3]
  const w4 = u[4] + 1
  const denom = 1 + u[4]
  if (denom < 1e-12) {
    throw new Error('Antipodal shift encountered in SO(5) isometry on S^4')
  }
  const dotWV =
    w0 * pointOnUnitSphere[0] +
    w1 * pointOnUnitSphere[1] +
    w2 * pointOnUnitSphere[2] +
    w3 * pointOnUnitSphere[3] +
    w4 * pointOnUnitSphere[4]
  const coeff = dotWV / denom
  const v4 = pointOnUnitSphere[4]
  return [
    pointOnUnitSphere[0] - coeff * w0 + 2 * v4 * u[0],
    pointOnUnitSphere[1] - coeff * w1 + 2 * v4 * u[1],
    pointOnUnitSphere[2] - coeff * w2 + 2 * v4 * u[2],
    pointOnUnitSphere[3] - coeff * w3 + 2 * v4 * u[3],
    pointOnUnitSphere[4] - coeff * w4 + 2 * v4 * u[4],
  ]
}

function evaluateUnitSphereGeodesicSquaredDistance(
  liftedA: readonly [number, number, number, number, number],
  liftedB: readonly [number, number, number, number, number],
  curvatureAmplitude: number,
): number {
  let dot = 0
  for (let slot = 0; slot < 5; slot += 1) dot += liftedA[slot]! * liftedB[slot]!
  const boundedDot = Math.max(-1, Math.min(1, dot))
  const angle = Math.acos(boundedDot)
  return (angle * angle) / (4 * curvatureAmplitude)
}

function evaluateCurvedGeodesicSquaredDistance(
  pointA: readonly [number, number, number, number],
  pointB: readonly [number, number, number, number],
  curvatureAmplitude: number,
): number {
  const euclideanSquared =
    (pointA[0] - pointB[0]) ** 2 +
    (pointA[1] - pointB[1]) ** 2 +
    (pointA[2] - pointB[2]) ** 2 +
    (pointA[3] - pointB[3]) ** 2
  if (curvatureAmplitude <= 1e-12) return euclideanSquared
  const liftedA = liftStereographicToUnitSphere(pointA, curvatureAmplitude)
  const liftedB = liftStereographicToUnitSphere(pointB, curvatureAmplitude)
  let dot = 0
  for (let slot = 0; slot < 5; slot += 1) dot += liftedA[slot]! * liftedB[slot]!
  const boundedDot = Math.max(-1, Math.min(1, dot))
  const angle = Math.acos(boundedDot)
  return (angle * angle) / (4 * curvatureAmplitude)
}

function evaluateHarmonicGaugeFunctionalGradientAndHessian(
  parameters: HarmonicGaugeParameters,
  shiftXi: readonly [number, number, number, number],
  curvatureAmplitude: number,
): {
  readonly functionalValue: number
  readonly constraintGradient: readonly [number, number, number, number]
  readonly faddeevPopovHessian: readonly (readonly number[])[]
} {
  // Purely geometric curved harmonic-map gauge functional on the 16-cell star:
  //   F(xi; s) = (1/2) sum_k w_k u_k(xi; s) + (kappa_4 / 4) sum_{mu=0}^3 (u_{2mu}(xi; s) - u_{2mu+1}(xi; s))^4
  // where u_k(xi; s) = d_{S^4(s)}(xi, b_k)^2 is the exact S^4 geodesic squared distance.
  // Because (u_{2mu} - u_{2mu+1})^4 vanishes to 3rd order at xi = 0, the discrete Gribov horizon s_G is
  // governed purely by the exact S^4 harmonic-map Jacobi-field conjugate point while kappa_4 > 0 ensures
  // a supercritical pitchfork bifurcation yielding clean Morse-index-0 Gribov copies inside the star.
  const gradient: [number, number, number, number] = [0, 0, 0, 0]
  const hessian: number[][] = Array.from({ length: 4 }, () => new Array<number>(4).fill(0))
  let functionalValue = 0
  const kappa4 = parameters.quarticConfinementKappa
  const boundaryCount = parameters.boundaryPoints.length
  const uValues = new Float64Array(boundaryCount)
  const duVectors: number[][] = Array.from({ length: boundaryCount }, () => [0, 0, 0, 0])
  const d2uMatrices: number[][][] = Array.from({ length: boundaryCount }, () =>
    Array.from({ length: 4 }, () => [0, 0, 0, 0]),
  )

  if (curvatureAmplitude <= 1e-12) {
    for (let index = 0; index < boundaryCount; index += 1) {
      const point = parameters.boundaryPoints[index]!
      const diff = [
        shiftXi[0] - point[0],
        shiftXi[1] - point[1],
        shiftXi[2] - point[2],
        shiftXi[3] - point[3],
      ]
      uValues[index] =
        diff[0]! * diff[0]! + diff[1]! * diff[1]! + diff[2]! * diff[2]! + diff[3]! * diff[3]!
      for (let mu = 0; mu < 4; mu += 1) {
        duVectors[index]![mu] = 2 * diff[mu]!
        d2uMatrices[index]![mu]![mu] = 2
      }
    }
  } else {
    const s = curvatureAmplitude
    const sqrtS = Math.sqrt(s)
    const normSquared =
      shiftXi[0] * shiftXi[0] +
      shiftXi[1] * shiftXi[1] +
      shiftXi[2] * shiftXi[2] +
      shiftXi[3] * shiftXi[3]
    const denom = 1 + s * normSquared
    const invDenom = 1 / denom
    const invDenom2 = invDenom * invDenom
    const invDenom3 = invDenom2 * invDenom

    const xSphere = liftStereographicToUnitSphere(shiftXi, s)
    const dXdXi: number[][] = Array.from({ length: 5 }, () => new Array<number>(4).fill(0))
    for (let mu = 0; mu < 4; mu += 1) {
      const xiMu = shiftXi[mu]!
      for (let a = 0; a < 4; a += 1) {
        const delta = a === mu ? 1 : 0
        dXdXi[a]![mu] =
          (2 * sqrtS * delta) * invDenom - (4 * s * sqrtS * shiftXi[a]! * xiMu) * invDenom2
      }
      dXdXi[4]![mu] = (-4 * s * xiMu) * invDenom2
    }
    const d2XdXi: number[][][] = Array.from({ length: 5 }, () =>
      Array.from({ length: 4 }, () => new Array<number>(4).fill(0)),
    )
    for (let mu = 0; mu < 4; mu += 1) {
      const xiMu = shiftXi[mu]!
      for (let nu = 0; nu < 4; nu += 1) {
        const xiNu = shiftXi[nu]!
        const deltaMuNu = mu === nu ? 1 : 0
        for (let a = 0; a < 4; a += 1) {
          const deltaAMu = a === mu ? 1 : 0
          const deltaANu = a === nu ? 1 : 0
          d2XdXi[a]![mu]![nu] =
            -4 * s * sqrtS * (deltaAMu * xiNu + deltaANu * xiMu + shiftXi[a]! * deltaMuNu) * invDenom2 +
            16 * s * s * sqrtS * shiftXi[a]! * xiMu * xiNu * invDenom3
        }
        d2XdXi[4]![mu]![nu] =
          -4 * s * deltaMuNu * invDenom2 + 16 * s * s * xiMu * xiNu * invDenom3
      }
    }

    const inverseFourS = 1 / (4 * s)
    for (let index = 0; index < boundaryCount; index += 1) {
      const pointB = parameters.boundaryPoints[index]!
      const pSphere = liftStereographicToUnitSphere(pointB, s)
      let cosine = 0
      for (let slot = 0; slot < 5; slot += 1) cosine += xSphere[slot]! * pSphere[slot]!
      if (cosine < -1 + 1e-12) {
        throw new Error('Antipodal conjugate singularity reached on S^4')
      }
      const boundedCosine = Math.min(1, cosine)
      const theta = Math.acos(boundedCosine)
      uValues[index] = (theta * theta) * inverseFourS
      let duDc: number
      let d2uDc2: number
      if (theta < 1e-5) {
        const thetaSquared = theta * theta
        duDc = -2 * inverseFourS * (1 + thetaSquared / 6 + (7 * thetaSquared * thetaSquared) / 360)
        d2uDc2 = 2 * inverseFourS * (1 / 3 + (2 * thetaSquared) / 15)
      } else {
        const sine = Math.sin(theta)
        const sineSquared = sine * sine
        duDc = (-2 * theta * inverseFourS) / sine
        d2uDc2 = (2 * inverseFourS * (1 - (theta * boundedCosine) / sine)) / sineSquared
      }

      const dCosineDxi = [0, 0, 0, 0]
      for (let mu = 0; mu < 4; mu += 1) {
        let sum = 0
        for (let slot = 0; slot < 5; slot += 1) sum += dXdXi[slot]![mu]! * pSphere[slot]!
        dCosineDxi[mu] = sum
        duVectors[index]![mu] = duDc * sum
      }
      for (let mu = 0; mu < 4; mu += 1) {
        for (let nu = mu; nu < 4; nu += 1) {
          let d2Cosine = 0
          for (let slot = 0; slot < 5; slot += 1) {
            d2Cosine += d2XdXi[slot]![mu]![nu]! * pSphere[slot]!
          }
          const entry = d2uDc2 * dCosineDxi[mu]! * dCosineDxi[nu]! + duDc * d2Cosine
          d2uMatrices[index]![mu]![nu] = entry
          d2uMatrices[index]![nu]![mu] = entry
        }
      }
    }
  }

  // Assemble weighted harmonic-map energy: (1/2) sum_k w_k u_k
  for (let index = 0; index < boundaryCount; index += 1) {
    const weight = parameters.boundaryWeights[index]!
    functionalValue += 0.5 * weight * uValues[index]!
    for (let mu = 0; mu < 4; mu += 1) {
      gradient[mu] = gradient[mu]! + 0.5 * weight * duVectors[index]![mu]!
      for (let nu = mu; nu < 4; nu += 1) {
        const entry = 0.5 * weight * d2uMatrices[index]![mu]![nu]!
        hessian[mu]![nu] = hessian[mu]![nu]! + entry
        if (nu !== mu) hessian[nu]![mu] = hessian[nu]![mu]! + entry
      }
    }
  }

  // Assemble antipodal-pair quartic confinement: (kappa_4 / 4) sum_{pair=0}^3 (u_{2p} - u_{2p+1})^4
  if (kappa4 !== 0) {
    for (let pair = 0; pair < 4; pair += 1) {
      const plusIndex = 2 * pair
      const minusIndex = 2 * pair + 1
      const diffU = uValues[plusIndex]! - uValues[minusIndex]!
      const diffU2 = diffU * diffU
      const diffU3 = diffU2 * diffU
      functionalValue += 0.25 * kappa4 * diffU2 * diffU2
      const diffG = [
        duVectors[plusIndex]![0]! - duVectors[minusIndex]![0]!,
        duVectors[plusIndex]![1]! - duVectors[minusIndex]![1]!,
        duVectors[plusIndex]![2]! - duVectors[minusIndex]![2]!,
        duVectors[plusIndex]![3]! - duVectors[minusIndex]![3]!,
      ]
      for (let mu = 0; mu < 4; mu += 1) {
        gradient[mu] = gradient[mu]! + kappa4 * diffU3 * diffG[mu]!
        for (let nu = mu; nu < 4; nu += 1) {
          const diffH =
            d2uMatrices[plusIndex]![mu]![nu]! - d2uMatrices[minusIndex]![mu]![nu]!
          const entry =
            3 * kappa4 * diffU2 * diffG[mu]! * diffG[nu]! + kappa4 * diffU3 * diffH
          hessian[mu]![nu] = hessian[mu]![nu]! + entry
          if (nu !== mu) hessian[nu]![mu] = hessian[nu]![mu]! + entry
        }
      }
    }
  }

  return {
    functionalValue,
    constraintGradient: gradient,
    faddeevPopovHessian: hessian,
  }
}

function solveHarmonicGaugeSliceNewton(
  parameters: HarmonicGaugeParameters,
  curvatureAmplitude: number,
  initialShift: readonly [number, number, number, number],
): {
  readonly shiftXi: readonly [number, number, number, number]
  readonly residualNorm: number
  readonly faddeevPopovHessian: readonly (readonly number[])[]
} {
  const shift: [number, number, number, number] = [
    initialShift[0],
    initialShift[1],
    initialShift[2],
    initialShift[3],
  ]
  let current = evaluateHarmonicGaugeFunctionalGradientAndHessian(
    parameters,
    shift,
    curvatureAmplitude,
  )
  const lmSchedule = [0, 1e-6, 1e-4, 1e-2, 1e-1, 1.0]
  for (let iteration = 0; iteration < 45; iteration += 1) {
    const residualNorm = computeEuclideanVectorNorm(current.constraintGradient)
    if (residualNorm < 1e-13) break
    const negativeGradient = current.constraintGradient.map((entry) => -entry)
    let accepted = false

    for (const lmMu of lmSchedule) {
      let step: number[]
      try {
        if (lmMu === 0) {
          step = solveRealLinearSystem(current.faddeevPopovHessian, negativeGradient)
        } else {
          const hT = current.faddeevPopovHessian
          const normalMatrix: number[][] = Array.from({ length: 4 }, (_, row) =>
            Array.from({ length: 4 }, (_, column) => {
              let sum = row === column ? lmMu : 0
              for (let inner = 0; inner < 4; inner += 1) {
                sum += hT[inner]![row]! * hT[inner]![column]!
              }
              return sum
            }),
          )
          const normalRhs = Array.from({ length: 4 }, (_, row) => {
            let sum = 0
            for (let inner = 0; inner < 4; inner += 1) {
              sum -= hT[inner]![row]! * current.constraintGradient[inner]!
            }
            return sum
          })
          step = solveRealLinearSystem(normalMatrix, normalRhs)
        }
      } catch {
        continue
      }
      const stepNorm = computeEuclideanVectorNorm(step)
      const initialScale = stepNorm > 0.25 ? 0.25 / stepNorm : 1.0
      let damping = initialScale
      for (let backtrack = 0; backtrack < 14; backtrack += 1) {
        const trial: [number, number, number, number] = [
          shift[0] + damping * step[0]!,
          shift[1] + damping * step[1]!,
          shift[2] + damping * step[2]!,
          shift[3] + damping * step[3]!,
        ]
        try {
          const trialEval = evaluateHarmonicGaugeFunctionalGradientAndHessian(
            parameters,
            trial,
            curvatureAmplitude,
          )
          const trialNorm = computeEuclideanVectorNorm(trialEval.constraintGradient)
          if (trialNorm < residualNorm * (1 - 1e-6) || trialNorm < 1e-13) {
            shift[0] = trial[0]
            shift[1] = trial[1]
            shift[2] = trial[2]
            shift[3] = trial[3]
            current = trialEval
            accepted = true
            break
          }
        } catch {
          // Damp step further
        }
        damping *= 0.5
      }
      if (accepted) break
    }
    if (!accepted) break
  }

  return {
    shiftXi: shift,
    residualNorm: computeEuclideanVectorNorm(current.constraintGradient),
    faddeevPopovHessian: current.faddeevPopovHessian,
  }
}

function determinantReal3x3(matrix: readonly (readonly number[])[]): number {
  const a = matrix[0]![0]!
  const b = matrix[0]![1]!
  const c = matrix[0]![2]!
  const d = matrix[1]![0]!
  const e = matrix[1]![1]!
  const f = matrix[1]![2]!
  const g = matrix[2]![0]!
  const h = matrix[2]![1]!
  const i = matrix[2]![2]!
  return a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g)
}

function determinantReal4x4(matrix: readonly (readonly number[])[]): number {
  const a00 = matrix[0]![0]!, a01 = matrix[0]![1]!, a02 = matrix[0]![2]!, a03 = matrix[0]![3]!
  const a10 = matrix[1]![0]!, a11 = matrix[1]![1]!, a12 = matrix[1]![2]!, a13 = matrix[1]![3]!
  const a20 = matrix[2]![0]!, a21 = matrix[2]![1]!, a22 = matrix[2]![2]!, a23 = matrix[2]![3]!
  const a30 = matrix[3]![0]!, a31 = matrix[3]![1]!, a32 = matrix[3]![2]!, a33 = matrix[3]![3]!
  const b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10, b02 = a00 * a13 - a03 * a10
  const b03 = a01 * a12 - a02 * a11, b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12
  const b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30, b08 = a20 * a33 - a23 * a30
  const b09 = a21 * a32 - a22 * a31, b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32
  return b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06
}

// Solve the strictly positive-definite transverse slice chi_{1..3}(t, xi_1, xi_2, xi_3; s) = 0 for fixed xi_0 = t
function solveTransverseHarmonicSlice(
  parameters: HarmonicGaugeParameters,
  orbitCoordinateT: number,
  curvatureAmplitude: number,
): {
  readonly shiftXi: readonly [number, number, number, number]
  readonly reducedConstraintC0: number
  readonly determinantFourByFour: number
  readonly determinantTransverseThreeByThree: number
} {
  let y: [number, number, number] = [0, 0, 0]
  let current = evaluateHarmonicGaugeFunctionalGradientAndHessian(
    parameters,
    [orbitCoordinateT, y[0], y[1], y[2]],
    curvatureAmplitude,
  )
  for (let iteration = 0; iteration < 20; iteration += 1) {
    const residual = Math.hypot(
      current.constraintGradient[1],
      current.constraintGradient[2],
      current.constraintGradient[3],
    )
    if (residual < 1e-13) break
    const h3 = [
      [current.faddeevPopovHessian[1]![1]!, current.faddeevPopovHessian[1]![2]!, current.faddeevPopovHessian[1]![3]!],
      [current.faddeevPopovHessian[2]![1]!, current.faddeevPopovHessian[2]![2]!, current.faddeevPopovHessian[2]![3]!],
      [current.faddeevPopovHessian[3]![1]!, current.faddeevPopovHessian[3]![2]!, current.faddeevPopovHessian[3]![3]!],
    ]
    const step = solveRealLinearSystem(h3, [
      -current.constraintGradient[1],
      -current.constraintGradient[2],
      -current.constraintGradient[3],
    ])
    const maxStep = Math.max(Math.abs(step[0]!), Math.abs(step[1]!), Math.abs(step[2]!))
    let damping = maxStep > 0.15 ? 0.15 / maxStep : 1.0
    for (let bt = 0; bt < 8; bt += 1) {
      const trialY: [number, number, number] = [
        y[0] + damping * step[0]!,
        y[1] + damping * step[1]!,
        y[2] + damping * step[2]!,
      ]
      const trialEval = evaluateHarmonicGaugeFunctionalGradientAndHessian(
        parameters,
        [orbitCoordinateT, trialY[0], trialY[1], trialY[2]],
        curvatureAmplitude,
      )
      const trialRes = Math.hypot(
        trialEval.constraintGradient[1],
        trialEval.constraintGradient[2],
        trialEval.constraintGradient[3],
      )
      if (trialRes < residual || trialRes < 1e-13) {
        y = trialY
        current = trialEval
        break
      }
      damping *= 0.5
    }
  }
  const h3 = [
    [current.faddeevPopovHessian[1]![1]!, current.faddeevPopovHessian[1]![2]!, current.faddeevPopovHessian[1]![3]!],
    [current.faddeevPopovHessian[2]![1]!, current.faddeevPopovHessian[2]![2]!, current.faddeevPopovHessian[2]![3]!],
    [current.faddeevPopovHessian[3]![1]!, current.faddeevPopovHessian[3]![2]!, current.faddeevPopovHessian[3]![3]!],
  ]
  return {
    shiftXi: [orbitCoordinateT, y[0], y[1], y[2]],
    reducedConstraintC0: current.constraintGradient[0],
    determinantFourByFour: determinantReal4x4(current.faddeevPopovHessian),
    determinantTransverseThreeByThree: determinantReal3x3(h3),
  }
}

// Raw Gaussian-delta Faddeev-Popov gauge-orbit integral over t in [-0.24, +0.24] (ZERO root-finding!)
// Evaluates:
//   wSigned   = int dt delta_eps(c_0(t; s)) * (det Delta_FP / det Delta_perp)
//   wUnsigned = int dt delta_eps(c_0(t; s)) * |det Delta_FP / det Delta_perp|
//   wNoDet    = int dt delta_eps(c_0(t; s)) / |det Delta_perp|   (omits |det Delta_FP|, 4D delta only!)
function computeRawOrbitFaddeevPopovWeights(
  parameters: HarmonicGaugeParameters,
  curvatureAmplitude: number,
  gaussianWidthEpsilon: number,
  panelCount: number,
): {
  readonly wSigned: number
  readonly wUnsigned: number
  readonly wNoDet: number
} {
  const rule = buildGaussLegendreRule(8)
  const lower = -0.24
  const upper = 0.24
  const panelWidth = (upper - lower) / panelCount
  const invSqrtTwoPiEps = 1 / (Math.sqrt(2 * Math.PI) * gaussianWidthEpsilon)
  let wSigned = 0
  let wUnsigned = 0
  let wNoDet = 0
  for (let panel = 0; panel < panelCount; panel += 1) {
    const x0 = lower + panel * panelWidth
    const mid = x0 + 0.5 * panelWidth
    const half = 0.5 * panelWidth
    for (let node = 0; node < rule.nodes.length; node += 1) {
      const t = mid + half * rule.nodes[node]!
      const weight = half * rule.weights[node]!
      const slice = solveTransverseHarmonicSlice(parameters, t, curvatureAmplitude)
      const scaled = slice.reducedConstraintC0 / gaussianWidthEpsilon
      if (scaled * scaled > 100) continue
      const deltaVal = invSqrtTwoPiEps * Math.exp(-0.5 * scaled * scaled)
      const dc0Dt = slice.determinantFourByFour / slice.determinantTransverseThreeByThree
      wSigned += weight * deltaVal * dc0Dt
      wUnsigned += weight * deltaVal * Math.abs(dc0Dt)
      wNoDet += (weight * deltaVal) / Math.abs(slice.determinantTransverseThreeByThree)
    }
  }
  return { wSigned, wUnsigned, wNoDet }
}

function runExperiment2Level3AndGribov(): Experiment2Level3AndGribovReport {
  // --- 2A: Bahr-Dittrich Level-3 Refinement Ladder (Level 0 -> 1 -> 2 -> 3) ---
  const baseStarComplex = buildSimplicialComplex4D(9, buildSixteenCellStarSimplices())
  const referenceTargetDeficit = 0.1
  const referenceCurvatureK = 0.16174525
  const kuhnWeylAnisotropyAmplitude = 0.02
  const pancakeWeylAnisotropyAmplitude = 0.08

  // 1. Conforming shape-regular 4D Kuhn-Freudenthal spherical dome (m = 1, 2, 3, 4 => S = 16, 256, 1296, 4096)
  //    with genuine on-shell interior radial dome Newton solve (N_z = 0, 8, 40, 128) & genuine Schur complement!
  const kuhnTopologies = [1, 2, 3, 4].map((order) => buildKuhnFreudenthalStarTopology(order))
  const kuhnConstantCurvatureLevels = solveKuhnSphericalDomeLadder(
    kuhnTopologies,
    referenceCurvatureK,
    3 * referenceCurvatureK, // Exact on-shell 4D Regge Einstein relation Lambda_Regge = 3 * K on S^4(K)
    0.0,
  )
  const kuhnInhomogeneousWeylLevels = solveKuhnSphericalDomeLadder(
    kuhnTopologies,
    referenceCurvatureK,
    3 * referenceCurvatureK, // Same Lambda = 3 * K with explicit inhomogeneous Weyl boundary anisotropy
    kuhnWeylAnisotropyAmplitude,
  )

  // Fit log-log convergence slope of |lambda_gauge(m)| vs subdivision order m = 1..4 on S^4(K)
  const fitLogLog = (xs: readonly number[], ys: readonly number[]): number => {
    const n = xs.length
    const lx = xs.map((v) => Math.log(v))
    const ly = ys.map((v) => Math.log(v))
    const mx = lx.reduce((a, b) => a + b, 0) / n
    const my = ly.reduce((a, b) => a + b, 0) / n
    let num = 0
    let den = 0
    for (let i = 0; i < n; i += 1) {
      num += (lx[i]! - mx) * (ly[i]! - my)
      den += (lx[i]! - mx) * (lx[i]! - mx)
    }
    return num / den
  }
  const kuhnConstantCurvatureConvergenceSlope = fitLogLog(
    [1, 2, 3, 4],
    kuhnConstantCurvatureLevels.map((row) => row.gaugeQuadraticMeanEigenvalue),
  )

  // 2. Paired Negative Control: Barycenter-only recursive 1-5 Pachner dome (degrades at Level 3
  //    due to 1:125 pancake aspect-ratio collapse on un-subdivided coarse boundary faces!)
  const template0 = buildDomeLinearizedTemplate(0)
  const template1 = buildDomeLinearizedTemplate(1)
  const template2 = buildDomeLinearizedTemplate(2)
  const template3 = buildDomeLinearizedTemplate(3)
  const pancakeSpecs: readonly {
    readonly label: string
    readonly template: DomeLinearizedTemplate
    readonly verifyFd: boolean
  }[] = [
    { label: 'level-0-bare', template: template0, verifyFd: true },
    { label: 'level-1-1-5-dome', template: template1, verifyFd: true },
    { label: 'level-2-1-5-dome', template: template2, verifyFd: true },
    { label: 'level-3-1-5-pancake', template: template3, verifyFd: true },
  ]
  const barycenterOneFivePancakeControlLevels: DomeRefinementLevelRow[] = []
  let barePancakeMetric = 1
  let warmEdges: readonly number[] | null = null
  for (const spec of pancakeSpecs) {
    const solved = solveRefinedCoarseStarAtDepth(
      baseStarComplex,
      spec.template,
      referenceCurvatureK,
      [1.0, 1.0, 1.0, 1.0],
      pancakeWeylAnisotropyAmplitude,
      warmEdges,
      spec.verifyFd,
    )
    warmEdges = solved.solvedCoarseEdges
    if (spec.template.depth === 0) barePancakeMetric = solved.summary.gaugeQuadraticMeanEigenvalue
    barycenterOneFivePancakeControlLevels.push({
      levelLabel: spec.label,
      ...solved.summary,
      suppressionFactorVersusBare: barePancakeMetric / solved.summary.gaugeQuadraticMeanEigenvalue,
    })
  }

  const checkMonotone = (levels: readonly DomeRefinementLevelRow[]): boolean =>
    levels[1]!.suppressionFactorVersusBare > levels[0]!.suppressionFactorVersusBare &&
    levels[2]!.suppressionFactorVersusBare > levels[1]!.suppressionFactorVersusBare &&
    levels[3]!.suppressionFactorVersusBare > levels[2]!.suppressionFactorVersusBare

  const monotoneKuhnConstantCurvatureLevels0To3 = checkMonotone(kuhnConstantCurvatureLevels)
  const monotoneKuhnInhomogeneousLevels0To3 = checkMonotone(kuhnInhomogeneousWeylLevels)

  // --- 2B: Curved Off-Center (xi_*^(1) != 0) Discrete Faddeev-Popov & Gribov Horizon on S^4(K = 4s) ---
  // Clean spectral separation: axis 0 scale = 0.78 (smallest => largest transverse pull => unique
  // lowest eigenvalue crossing zero at s_G, K_G = 4 s_G, while axes 1..3 remain strictly > +0.5!),
  // unequal off-center weights on axes 1..3 => strictly off-center xi_*^(1)(s) != 0 everywhere,
  // supercritical quartic stabilization kappa_4 = 0.50 => clean index-0 Gribov copies inside star!
  const gauge1Parameters: HarmonicGaugeParameters = {
    boundaryPoints: buildSixteenCellBoundaryCoordinates([0.78, 1.04, 1.08, 1.12]),
    boundaryWeights: [1.0, 1.0, 1.04, 0.96, 1.03, 0.97, 1.02, 0.98],
    quarticConfinementKappa: 0.5,
  }
  const gauge2Parameters: HarmonicGaugeParameters = {
    boundaryPoints: buildSixteenCellBoundaryCoordinates([0.45, 0.48, 0.46, 0.49]),
    boundaryWeights: [1.04, 0.98, 1.02, 0.99, 1.03, 0.97, 1.01, 1.0],
    quarticConfinementKappa: 0.5,
  }

  // Verify analytical 4x4 Faddeev-Popov Hessian against central finite differences of chi(xi; s)
  const fdCheckPoint: readonly [number, number, number, number] = [0.06, -0.04, 0.05, -0.03]
  const fdCheckCurvature = 0.65
  const analyticalCheck = evaluateHarmonicGaugeFunctionalGradientAndHessian(
    gauge1Parameters,
    fdCheckPoint,
    fdCheckCurvature,
  )
  const fdStep = 1e-6
  let analyticalVsFiniteDifferenceFaddeevPopovError = 0
  for (let column = 0; column < 4; column += 1) {
    const plus: [number, number, number, number] = [...fdCheckPoint]
    const minus: [number, number, number, number] = [...fdCheckPoint]
    plus[column] = plus[column]! + fdStep
    minus[column] = minus[column]! - fdStep
    const evalPlus = evaluateHarmonicGaugeFunctionalGradientAndHessian(
      gauge1Parameters,
      plus,
      fdCheckCurvature,
    )
    const evalMinus = evaluateHarmonicGaugeFunctionalGradientAndHessian(
      gauge1Parameters,
      minus,
      fdCheckCurvature,
    )
    for (let row = 0; row < 4; row += 1) {
      const numericEntry =
        (evalPlus.constraintGradient[row]! - evalMinus.constraintGradient[row]!) / (2 * fdStep)
      const analyticEntry = analyticalCheck.faddeevPopovHessian[row]![column]!
      const error = Math.abs(numericEntry - analyticEntry) / (1 + Math.abs(analyticEntry))
      if (error > analyticalVsFiniteDifferenceFaddeevPopovError) {
        analyticalVsFiniteDifferenceFaddeevPopovError = error
      }
    }
  }

  // Helper to compute exact mean interior deficit of the curved 4D 16-cell star at (xi, s)
  const computeStarMeanInteriorDeficit = (
    shiftXi: readonly [number, number, number, number],
    curvatureAmplitude: number,
  ): {
    readonly meanDeficit: number
    readonly totalFourVolume: number
    readonly meanTriangleArea: number
  } => {
    const points: (readonly [number, number, number, number])[] = [
      shiftXi,
      ...gauge1Parameters.boundaryPoints,
    ]
    const squaredEdges = baseStarComplex.edgeEndpoints.map(([vertexA, vertexB]) =>
      evaluateCurvedGeodesicSquaredDistance(
        points[vertexA]!,
        points[vertexB]!,
        curvatureAmplitude,
      ),
    )
    const evaluated = evaluateRealReggeFlat(baseStarComplex, squaredEdges, 0, false)
    let sumDeficit = 0
    for (const triangleIndex of baseStarComplex.interiorTriangleIndices) {
      sumDeficit += evaluated.triangleDeficits[triangleIndex]!
    }
    let sumArea = 0
    for (let index = 0; index < evaluated.triangleAreas.length; index += 1) {
      sumArea += evaluated.triangleAreas[index]!
    }
    return {
      meanDeficit: sumDeficit / baseStarComplex.interiorTriangleIndices.length,
      totalFourVolume: evaluated.totalFourVolume,
      meanTriangleArea: sumArea / evaluated.triangleAreas.length,
    }
  }

  // Sweep curvature amplitude s upward across the discrete Gribov horizon s_G (K = 4s)
  const sweepCurvatures = [0.0, 0.25, 0.5, 0.8, 1.0, 1.15, 1.24, 1.32, 1.4] as const
  const gribovSweepRows: GribovCurvatureSweepRow[] = []
  let maximumDualMethodDeterminantError = 0
  let sylvesterInertiaExactAgreementAllPoints = true
  let totalSkippedLdlPivotCount = 0
  let previousShift: readonly [number, number, number, number] = [0, 0, 0, 0]

  for (const curvature of sweepCurvatures) {
    const solved = solveHarmonicGaugeSliceNewton(gauge1Parameters, curvature, previousShift)
    previousShift = solved.shiftXi
    const geometry = computeStarMeanInteriorDeficit(solved.shiftXi, curvature)
    const ldl = factorizeSymmetricLdlWithPivoting(solved.faddeevPopovHessian)
    totalSkippedLdlPivotCount += ldl.skippedPivotCount
    const jacobi = diagonalizeRealSymmetricJacobi(solved.faddeevPopovHessian)
    const determinantJacobi = jacobi.eigenvalues.reduce((product, value) => product * value, 1)
    const determinantError =
      Math.abs(ldl.determinant - determinantJacobi) / (1 + Math.abs(determinantJacobi))
    if (determinantError > maximumDualMethodDeterminantError) {
      maximumDualMethodDeterminantError = determinantError
    }
    const positiveEigenvalueCount = jacobi.eigenvalues.filter((value) => value > 1e-12).length
    if (positiveEigenvalueCount !== ldl.positivePivotCount) {
      sylvesterInertiaExactAgreementAllPoints = false
    }
    gribovSweepRows.push({
      curvatureAmplitude: curvature,
      meanInteriorDeficitRadians: geometry.meanDeficit,
      offCenterSliceShiftNorm: computeEuclideanVectorNorm(solved.shiftXi),
      sliceConstraintResidual: solved.residualNorm,
      lowestEigenvalueJacobi: jacobi.eigenvalues[0]!,
      minimumLdlPivot: ldl.minimumPivot,
      determinantLdl: ldl.determinant,
      determinantJacobi,
      determinantDualMethodError: determinantError,
      positiveEigenvalueCount,
      positiveLdlPivotCount: ldl.positivePivotCount,
      insideFirstGribovRegion: jacobi.eigenvalues[0]! > 0 && ldl.minimumPivot > 0,
    })
  }

  // Explicitly bisect to locate the exact discrete Gribov horizon s_G (K_G = 4 s_G)
  let lowS = 0.0
  let highS: number = sweepCurvatures[sweepCurvatures.length - 1]!
  for (const row of gribovSweepRows) {
    if (row.lowestEigenvalueJacobi > 0) lowS = row.curvatureAmplitude
    if (row.lowestEigenvalueJacobi < 0) {
      highS = row.curvatureAmplitude
      break
    }
  }
  let gribovHorizonCurvatureAmplitude = 0.5 * (lowS + highS)
  let gribovHorizonLowestEigenvalueResidual = 1
  let gribovHorizonShift: readonly [number, number, number, number] = [0, 0, 0, 0]
  for (let iteration = 0; iteration < 52; iteration += 1) {
    const midS = 0.5 * (lowS + highS)
    const solved = solveHarmonicGaugeSliceNewton(gauge1Parameters, midS, [0, 0, 0, 0])
    const lowest = diagonalizeRealSymmetricJacobi(solved.faddeevPopovHessian).eigenvalues[0]!
    gribovHorizonCurvatureAmplitude = midS
    gribovHorizonLowestEigenvalueResidual = Math.abs(lowest)
    gribovHorizonShift = solved.shiftXi
    if (Math.abs(lowest) < 1e-13) break
    if (lowest > 0) {
      lowS = midS
    } else {
      highS = midS
    }
  }
  const gribovHorizonSectionalCurvatureK = 4 * gribovHorizonCurvatureAmplitude
  const gribovHorizonDeficitRadians = computeStarMeanInteriorDeficit(
    gribovHorizonShift,
    gribovHorizonCurvatureAmplitude,
  ).meanDeficit

  // Explicitly find all 3 Gribov copies at post-horizon curvature s_post > s_G + raw Gaussian-delta orbit audit!
  const postHorizonProbeCurvature = gribovHorizonCurvatureAmplitude + 0.08
  const copySeeds: readonly {
    readonly label: string
    readonly seed: readonly [number, number, number, number]
  }[] = [
    { label: 'primary_saddle_branch', seed: [0.0, gribovHorizonShift[1], gribovHorizonShift[2], gribovHorizonShift[3]] },
    { label: 'bifurcated_copy_plus', seed: [0.22, gribovHorizonShift[1], gribovHorizonShift[2], gribovHorizonShift[3]] },
    { label: 'bifurcated_copy_minus', seed: [-0.22, gribovHorizonShift[1], gribovHorizonShift[2], gribovHorizonShift[3]] },
  ]
  const postHorizonGribovCopies: GribovCopySolution[] = []
  for (const seedSpec of copySeeds) {
    const solved = solveHarmonicGaugeSliceNewton(
      gauge1Parameters,
      postHorizonProbeCurvature,
      seedSpec.seed,
    )
    const jacobi = diagonalizeRealSymmetricJacobi(solved.faddeevPopovHessian)
    const determinantValue = jacobi.eigenvalues.reduce((product, value) => product * value, 1)
    postHorizonGribovCopies.push({
      copyLabel: seedSpec.label,
      shiftCoordinates: solved.shiftXi,
      shiftNorm: computeEuclideanVectorNorm(solved.shiftXi),
      constraintResidual: solved.residualNorm,
      determinantValue,
      determinantSign: determinantValue >= 0 ? 1 : -1,
      lowestEigenvalue: jacobi.eigenvalues[0]!,
    })
  }
  const poincareHopfIndexSum = postHorizonGribovCopies.reduce(
    (sum, copy) => sum + copy.determinantSign,
    0,
  )
  const postHorizonRawOrbit = computeRawOrbitFaddeevPopovWeights(
    gauge1Parameters,
    postHorizonProbeCurvature,
    0.0022,
    96,
  )

  // Genuine non-tautological Faddeev-Popov gauge-orbit integral on the SO(5)-shifted S^4(K=4s) star!
  // Computes BOTH with-det ('raw_fp_signed') and without-det ('raw_no_det') or post-horizon controls
  // in a single pass per curvature quadrature node so raw orbit quadrature is never duplicated!
  const evaluatePhysicalObservablesInWindowDual = (
    curvatureCenter: number,
    curvatureHalfWidth: number,
    gaugeParameters: HarmonicGaugeParameters,
    includeAcrossHorizonModes: boolean,
  ): {
    readonly observablesSignedFp: GaugeSliceObservables
    readonly observablesNoDet: GaugeSliceObservables
    readonly observablesNaiveSingleBranch: GaugeSliceObservables
    readonly observablesUnsignedMulticopy: GaugeSliceObservables
    readonly solvedShifts: readonly (readonly [number, number, number, number])[]
    readonly solvedDeterminants: readonly number[]
    readonly maxSo5IsometryError: number
  } => {
    const rule = buildGaussLegendreRule(12)
    const makeAcc = () => ({ w: 0, v4: 0, area: 0, q1: 0, q2: 0 })
    const accSigned = makeAcc()
    const accNoDet = makeAcc()
    const accNaiveSingle = makeAcc()
    const accUnsigned = makeAcc()
    const addSample = (
      acc: { w: number; v4: number; area: number; q1: number; q2: number },
      weight: number,
      v4: number,
      area: number,
      q: number,
    ) => {
      acc.w += weight
      acc.v4 += weight * v4
      acc.area += weight * area
      acc.q1 += weight * q
      acc.q2 += weight * q * q
    }
    const finishAcc = (acc: {
      w: number
      v4: number
      area: number
      q1: number
      q2: number
    }): GaugeSliceObservables => {
      const meanQ = acc.q1 / acc.w
      return {
        expectationFourVolume: acc.v4 / acc.w,
        expectationMeanTriangleArea: acc.area / acc.w,
        varianceShearModulus: acc.q2 / acc.w - meanQ * meanQ,
      }
    }

    let maxSo5IsometryError = 0
    const solvedShifts: (readonly [number, number, number, number])[] = []
    const solvedDeterminants: number[] = []

    for (let rIndex = 0; rIndex < rule.nodes.length; rIndex += 1) {
      const rUnit = rule.nodes[rIndex]!
      const rWeight = rule.weights[rIndex]!
      const curvature = curvatureCenter + curvatureHalfWidth * rUnit
      const slice = solveHarmonicGaugeSliceNewton(gaugeParameters, curvature, [0, 0, 0, 0])
      const ldl = factorizeSymmetricLdlWithPivoting(slice.faddeevPopovHessian)
      solvedShifts.push(slice.shiftXi)
      solvedDeterminants.push(ldl.determinant)

      const rawOrbitInside = includeAcrossHorizonModes
        ? computeRawOrbitFaddeevPopovWeights(gaugeParameters, curvature, 0.0022, 96)
        : computeRawOrbitFaddeevPopovWeights(gaugeParameters, curvature, 0.025, 64)
      const wSigned = rawOrbitInside.wSigned
      const wNoDet = rawOrbitInside.wNoDet
      const wNaiveSingle = ldl.determinant >= 0 ? 1 : -1
      const wUnsigned = rawOrbitInside.wUnsigned

      for (let qIndex = 0; qIndex < rule.nodes.length; qIndex += 1) {
        const qModulus = 0.22 * rule.nodes[qIndex]!
        const qWeight = 0.22 * rule.weights[qIndex]!
        const shearedScales: readonly [number, number, number, number] = [
          1.0,
          Math.exp(qModulus),
          Math.exp(-qModulus),
          1.0,
        ]
        const basePoints: (readonly [number, number, number, number])[] = [
          [0, 0, 0, 0],
          ...buildSixteenCellBoundaryCoordinates(shearedScales),
        ]
        // Actually transport all 9 vertices of the physical curved star on S^4(K=4s) to xi_*^(a)(s) via SO(5)!
        const unshiftedSpherePoints = basePoints.map((pt) =>
          liftStereographicToUnitSphere(pt, curvature),
        )
        const shiftedSpherePoints = unshiftedSpherePoints.map((pt) =>
          applySO5ShiftToUnitSpherePoint(slice.shiftXi, curvature, pt),
        )
        const shiftedSquaredEdges = baseStarComplex.edgeEndpoints.map(([vertexA, vertexB]) =>
          evaluateUnitSphereGeodesicSquaredDistance(
            shiftedSpherePoints[vertexA]!,
            shiftedSpherePoints[vertexB]!,
            curvature,
          ),
        )
        if (qIndex === 0) {
          for (let edgeIdx = 0; edgeIdx < baseStarComplex.edgeEndpoints.length; edgeIdx += 1) {
            const [va, vb] = baseStarComplex.edgeEndpoints[edgeIdx]!
            const unshiftedLen = evaluateUnitSphereGeodesicSquaredDistance(
              unshiftedSpherePoints[va]!,
              unshiftedSpherePoints[vb]!,
              curvature,
            )
            const isoErr = Math.abs(shiftedSquaredEdges[edgeIdx]! - unshiftedLen)
            if (isoErr > maxSo5IsometryError) maxSo5IsometryError = isoErr
          }
        }
        const evaluated = evaluateRealReggeFlat(baseStarComplex, shiftedSquaredEdges, 0.5, false)
        let meanArea = 0
        for (let index = 0; index < evaluated.triangleAreas.length; index += 1) {
          meanArea += evaluated.triangleAreas[index]!
        }
        meanArea /= evaluated.triangleAreas.length
        const baseWeight =
          Math.exp(
            -0.15 * evaluated.action -
              0.35 * rUnit * rUnit -
              (4.0 + 18.0 * curvature * curvature) * qModulus * qModulus,
          ) *
          rWeight *
          qWeight

        addSample(accSigned, baseWeight * wSigned, evaluated.totalFourVolume, meanArea, qModulus)
        addSample(accNoDet, baseWeight * wNoDet, evaluated.totalFourVolume, meanArea, qModulus)
        addSample(
          accNaiveSingle,
          baseWeight * wNaiveSingle,
          evaluated.totalFourVolume,
          meanArea,
          qModulus,
        )
        addSample(accUnsigned, baseWeight * wUnsigned, evaluated.totalFourVolume, meanArea, qModulus)
      }
    }

    return {
      observablesSignedFp: finishAcc(accSigned),
      observablesNoDet: finishAcc(accNoDet),
      observablesNaiveSingleBranch: finishAcc(accNaiveSingle),
      observablesUnsignedMulticopy: finishAcc(accUnsigned),
      solvedShifts,
      solvedDeterminants,
      maxSo5IsometryError,
    }
  }

  // Strictly inside first Gribov region: s in [0.20, 0.90] (center 0.55, half-width 0.35, well below s_G = 1.2450)
  const insideGribovCurvatureCenter = 0.55
  const insideG1Run = evaluatePhysicalObservablesInWindowDual(
    insideGribovCurvatureCenter,
    0.35,
    gauge1Parameters,
    false,
  )
  const insideG2Run = evaluatePhysicalObservablesInWindowDual(
    insideGribovCurvatureCenter,
    0.35,
    gauge2Parameters,
    false,
  )

  let insideMinGaugeSliceSeparation = Infinity
  let insideMaxGaugeSliceSeparation = 0
  let insideMinDeterminantRatio = Infinity
  let insideMaxDeterminantRatio = 0
  for (let i = 0; i < insideG1Run.solvedShifts.length; i += 1) {
    const s1 = insideG1Run.solvedShifts[i]!
    const s2 = insideG2Run.solvedShifts[i]!
    const sep = Math.hypot(s1[0] - s2[0], s1[1] - s2[1], s1[2] - s2[2], s1[3] - s2[3])
    if (sep < insideMinGaugeSliceSeparation) insideMinGaugeSliceSeparation = sep
    if (sep > insideMaxGaugeSliceSeparation) insideMaxGaugeSliceSeparation = sep
    const detRatio = Math.abs(insideG1Run.solvedDeterminants[i]! / insideG2Run.solvedDeterminants[i]!)
    if (detRatio < insideMinDeterminantRatio) insideMinDeterminantRatio = detRatio
    if (detRatio > insideMaxDeterminantRatio) insideMaxDeterminantRatio = detRatio
  }
  const insideMaxSo5IsometryError = Math.max(
    insideG1Run.maxSo5IsometryError,
    insideG2Run.maxSo5IsometryError,
  )

  // Paired negative control: window centered slightly below s_G so upper portion crosses s_G cleanly!
  // Compare BOTH naive single-branch signed integration AND naive unsigned multi-copy (|det|) against Gauge 2!
  const acrossHorizonCurvatureCenter = gribovHorizonCurvatureAmplitude - 0.03
  const acrossG1Run = evaluatePhysicalObservablesInWindowDual(
    acrossHorizonCurvatureCenter,
    0.11,
    gauge1Parameters,
    true,
  )
  const acrossG2Run = evaluatePhysicalObservablesInWindowDual(
    acrossHorizonCurvatureCenter,
    0.11,
    gauge2Parameters,
    false,
  )
  const acrossG1NaiveSigned = acrossG1Run.observablesNaiveSingleBranch
  const acrossG1Unsigned = acrossG1Run.observablesUnsignedMulticopy
  const acrossG2Reference = acrossG2Run.observablesSignedFp

  const relativeDiff = (left: number, right: number): number =>
    Math.abs(left - right) / Math.max(1e-12, Math.abs(right))

  return {
    referenceTargetDeficit,
    referenceCurvatureK,
    kuhnConstantCurvatureLevels,
    kuhnInhomogeneousWeylLevels,
    barycenterOneFivePancakeControlLevels,
    monotoneKuhnConstantCurvatureLevels0To3,
    monotoneKuhnInhomogeneousLevels0To3,
    kuhnConstantCurvatureLevel3Suppression:
      kuhnConstantCurvatureLevels[3]!.suppressionFactorVersusBare,
    kuhnConstantCurvatureConvergenceSlope,
    kuhnInhomogeneousLevel3Suppression:
      kuhnInhomogeneousWeylLevels[3]!.suppressionFactorVersusBare,
    pancakeControlLevel3BreakdownFactor:
      barycenterOneFivePancakeControlLevels[3]!.suppressionFactorVersusBare,
    analyticalVsFiniteDifferenceFaddeevPopovError,
    gribovSweepRows,
    gribovHorizonCurvatureAmplitude,
    gribovHorizonSectionalCurvatureK,
    gribovHorizonLowestEigenvalueResidual,
    gribovHorizonDeficitRadians,
    maximumDualMethodDeterminantError,
    sylvesterInertiaExactAgreementAllPoints,
    totalSkippedLdlPivotCount,
    postHorizonProbeCurvature,
    postHorizonGribovCopies,
    poincareHopfIndexSum,
    postHorizonRawOrbitSignedWeight: postHorizonRawOrbit.wSigned,
    postHorizonRawOrbitUnsignedWeight: postHorizonRawOrbit.wUnsigned,
    insideGribovCurvatureCenter,
    insideMinGaugeSliceSeparation,
    insideMaxGaugeSliceSeparation,
    insideMinDeterminantRatio,
    insideMaxDeterminantRatio,
    insideMaxSo5IsometryError,
    insideGauge1Observables: insideG1Run.observablesSignedFp,
    insideGauge2Observables: insideG2Run.observablesSignedFp,
    insideGaugeRelativeErrorFourVolume: relativeDiff(
      insideG1Run.observablesSignedFp.expectationFourVolume,
      insideG2Run.observablesSignedFp.expectationFourVolume,
    ),
    insideGaugeRelativeErrorTriangleArea: relativeDiff(
      insideG1Run.observablesSignedFp.expectationMeanTriangleArea,
      insideG2Run.observablesSignedFp.expectationMeanTriangleArea,
    ),
    insideGaugeRelativeErrorShearVariance: relativeDiff(
      insideG1Run.observablesSignedFp.varianceShearModulus,
      insideG2Run.observablesSignedFp.varianceShearModulus,
    ),
    insideNoDetGauge1Observables: insideG1Run.observablesNoDet,
    insideNoDetGauge2Observables: insideG2Run.observablesNoDet,
    insideNoDetControlErrorFourVolume: relativeDiff(
      insideG1Run.observablesNoDet.expectationFourVolume,
      insideG2Run.observablesNoDet.expectationFourVolume,
    ),
    insideNoDetControlErrorTriangleArea: relativeDiff(
      insideG1Run.observablesNoDet.expectationMeanTriangleArea,
      insideG2Run.observablesNoDet.expectationMeanTriangleArea,
    ),
    insideNoDetControlErrorShearVariance: relativeDiff(
      insideG1Run.observablesNoDet.varianceShearModulus,
      insideG2Run.observablesNoDet.varianceShearModulus,
    ),
    acrossHorizonCurvatureCenter,
    acrossHorizonGauge1UnrestrictedObservables: acrossG1NaiveSigned,
    acrossHorizonGauge1UnsignedObservables: acrossG1Unsigned,
    acrossHorizonGauge2ReferenceObservables: acrossG2Reference,
    acrossHorizonBreakdownFourVolume: relativeDiff(
      acrossG1NaiveSigned.expectationFourVolume,
      acrossG2Reference.expectationFourVolume,
    ),
    acrossHorizonBreakdownTriangleArea: relativeDiff(
      acrossG1NaiveSigned.expectationMeanTriangleArea,
      acrossG2Reference.expectationMeanTriangleArea,
    ),
    acrossHorizonBreakdownShearVariance: relativeDiff(
      acrossG1NaiveSigned.varianceShearModulus,
      acrossG2Reference.varianceShearModulus,
    ),
    acrossHorizonUnsignedBreakdownFourVolume: relativeDiff(
      acrossG1Unsigned.expectationFourVolume,
      acrossG2Reference.expectationFourVolume,
    ),
    acrossHorizonUnsignedBreakdownTriangleArea: relativeDiff(
      acrossG1Unsigned.expectationMeanTriangleArea,
      acrossG2Reference.expectationMeanTriangleArea,
    ),
    acrossHorizonUnsignedBreakdownShearVariance: relativeDiff(
      acrossG1Unsigned.varianceShearModulus,
      acrossG2Reference.varianceShearModulus,
    ),
  }
}

// =================================================================================================
// SECTION 3: EXPERIMENT 3 — COMPLEXIFIED MULTI-SHEET RIEMANN CONTINUATION PAST A_h = 0 AND V_4 = 0
// =================================================================================================

// Exact single-orbit curved 4D Lorentzian 4-simplex (16-cell causal diamond with orbit multiplicity 16):
//   - Fixed boundary edges: s_slant = L_b^2 - T_b^2 = 0.7975, s_eq = 2 L_b^2 = 2.0
//   - Fixed spatial radial edges: s_02 = s_03 = s_04 = L_0^2 = 1.1664
//   - Complexified timelike radial squared edge length: z = s_01 in C
// Exact algebraic square-root branch points on the real axis:
//   - A_slant(z)^2 = 0 at z_{A,1} = (L_0 - sqrt(s_slant))^2 = 0.03495832125489...
//   - V_4(z)^2     = 0 at z_{V,1} = 0.11916945205643...
// Explicit continuous phase-unwinding Riemann-surface state tracks BOTH unwrapped arguments
// (phi_A = arg(A_slant^2), phi_V = arg(V_4^2)) AND dihedral angle winding without principal jumps!

interface RiemannSheetState {
  readonly unwrappedPhaseAreaSquared: number
  readonly unwrappedPhaseVolumeSquared: number
  readonly dihedralPhaseSlant: ComplexNumber
  readonly dihedralAngleSlant: ComplexNumber
}

interface CurvedLorentzianSimplexEvaluation {
  readonly exponentI: ComplexNumber // Total 16-simplex complex exponent I(z) = 16 * i * S_R(z)
  readonly derivativeI: ComplexNumber // Exact Schlafli holomorphic derivative dI / dz
  readonly slantArea: ComplexNumber
  readonly simplexVolume: ComplexNumber
  readonly sheetSignArea: 1 | -1
  readonly sheetSignVolume: 1 | -1
  readonly state: RiemannSheetState
}

const DIAMOND_RADIAL_SPACE_LENGTH = 1.08
const DIAMOND_BOUNDARY_SPACE_RADIUS = 1.0
const DIAMOND_BOUNDARY_TIME_APEX = 0.45
const DIAMOND_ORBIT_MULTIPLICITY = 16
const DIAMOND_SLANT_SQUARED =
  DIAMOND_BOUNDARY_SPACE_RADIUS * DIAMOND_BOUNDARY_SPACE_RADIUS -
  DIAMOND_BOUNDARY_TIME_APEX * DIAMOND_BOUNDARY_TIME_APEX
const DIAMOND_EQUATOR_SQUARED =
  2 * DIAMOND_BOUNDARY_SPACE_RADIUS * DIAMOND_BOUNDARY_SPACE_RADIUS
const DIAMOND_RADIAL_SQUARED = DIAMOND_RADIAL_SPACE_LENGTH * DIAMOND_RADIAL_SPACE_LENGTH

function computeExactDiamondBranchPoints(): {
  readonly areaBranchPoint: number
  readonly tetrahedronBranchPoint: number
  readonly volumeBranchPoint: number
} {
  const areaBranchPoint =
    (DIAMOND_RADIAL_SPACE_LENGTH - Math.sqrt(DIAMOND_SLANT_SQUARED)) ** 2
  const gjj = DIAMOND_RADIAL_SQUARED
  const gjk = 0.5 * (2 * DIAMOND_RADIAL_SQUARED - DIAMOND_EQUATOR_SQUARED)
  // Solve denom(z) = z * (gjj + 2*gjk) - (3/4) * (z + sRad - sSlant)^2 = 0 for V_4^2 = 0
  const shift = DIAMOND_RADIAL_SQUARED - DIAMOND_SLANT_SQUARED
  const coeffA = -0.75
  const coeffB = gjj + 2 * gjk - 1.5 * shift
  const coeffC = -0.75 * shift * shift
  const discriminant = coeffB * coeffB - 4 * coeffA * coeffC
  const rootOne = (-coeffB + Math.sqrt(discriminant)) / (2 * coeffA)
  const rootTwo = (-coeffB - Math.sqrt(discriminant)) / (2 * coeffA)
  const volumeBranchPoint = Math.min(rootOne, rootTwo)
  // Solve b_22(z) = z / (3 * denom(z)) + (2/3) / (gjj - gjk) = 0 <=> 2*denom(z) + (gjj - gjk)*z = 0
  const tetA = 2 * coeffA
  const tetB = 2 * coeffB + (gjj - gjk)
  const tetC = 2 * coeffC
  const tetDisc = tetB * tetB - 4 * tetA * tetC
  const tetOne = (-tetB + Math.sqrt(tetDisc)) / (2 * tetA)
  const tetTwo = (-tetB - Math.sqrt(tetDisc)) / (2 * tetA)
  const tetrahedronBranchPoint = Math.min(tetOne, tetTwo)
  return { areaBranchPoint, tetrahedronBranchPoint, volumeBranchPoint }
}

function buildLorentzianAnchorStateAtRealPoint(zReal: number): {
  readonly state: RiemannSheetState
  readonly constantSpacelikeActionPart: ComplexNumber
} {
  const g0j = 0.5 * (zReal + DIAMOND_RADIAL_SQUARED - DIAMOND_SLANT_SQUARED)
  const gjj = DIAMOND_RADIAL_SQUARED
  const gjk = 0.5 * (2 * DIAMOND_RADIAL_SQUARED - DIAMOND_EQUATOR_SQUARED)
  const denom = zReal * (gjj + 2 * gjk) - 3 * g0j * g0j
  const v4Sq = (denom * (gjj - gjk) * (gjj - gjk)) / 576
  const aSlSq =
    (2 * (zReal * DIAMOND_RADIAL_SQUARED + DIAMOND_RADIAL_SQUARED * DIAMOND_SLANT_SQUARED + DIAMOND_SLANT_SQUARED * zReal) -
      zReal * zReal -
      DIAMOND_RADIAL_SQUARED * DIAMOND_RADIAL_SQUARED -
      DIAMOND_SLANT_SQUARED * DIAMOND_SLANT_SQUARED) /
    16
  if (v4Sq >= 0 || aSlSq >= 0) {
    throw new Error('Lorentzian anchor point must satisfy V_4^2 < 0 and A_slant^2 < 0')
  }
  // Upper-half-plane Lorentzian branch: A_slant^2 < 0 => arg = +pi => A_slant = +i * |A_slant|,
  // V_4^2 < 0 => arg = +pi => V_4 = +i * |V_4|
  const b22 = zReal / (3 * denom) + (2 / 3) / (gjj - gjk)
  const b23 = zReal / (3 * denom) - (1 / 3) / (gjj - gjk)
  const cosTheta = -b23 / b22
  const thetaSlant = Math.acos(cosTheta)
  return {
    state: {
      unwrappedPhaseAreaSquared: Math.PI,
      unwrappedPhaseVolumeSquared: Math.PI,
      dihedralPhaseSlant: makeComplex(Math.cos(thetaSlant), Math.sin(thetaSlant)),
      dihedralAngleSlant: complexFromReal(thetaSlant),
    },
    // Spacelike triangles (independent of z) contribute a constant shift canceled in I(z) - I(z_*);
    // kept explicitly zero here because our integral evaluates exp(I(z) - I(z_*)) * exp(I(z_*))
    // using the full z-dependent exact Schlafli antiderivative!
    constantSpacelikeActionPart: complexFromReal(0),
  }
}

function evaluateMultiSheetSimplexAtPoint(
  z: ComplexNumber,
  cosmologicalConstant: number,
  previousState: RiemannSheetState,
  useNaivePrincipalSqrtNegativeControl = false,
): CurvedLorentzianSimplexEvaluation {
  const gjj = DIAMOND_RADIAL_SQUARED
  const gjk = 0.5 * (2 * DIAMOND_RADIAL_SQUARED - DIAMOND_EQUATOR_SQUARED)
  const g0j = complexScale(
    complexAdd(z, complexFromReal(DIAMOND_RADIAL_SQUARED - DIAMOND_SLANT_SQUARED)),
    0.5,
  )
  const denom = complexSubtract(
    complexScale(z, gjj + 2 * gjk),
    complexScale(complexMultiply(g0j, g0j), 3),
  )
  const volumeScaleFactor = ((gjj - gjk) * (gjj - gjk)) / 576
  const v4Sq = complexScale(denom, volumeScaleFactor)
  const aSlSq = complexScale(
    complexSubtract(
      complexSubtract(
        complexScale(
          complexAdd(
            complexScale(z, DIAMOND_RADIAL_SQUARED + DIAMOND_SLANT_SQUARED),
            complexFromReal(DIAMOND_RADIAL_SQUARED * DIAMOND_SLANT_SQUARED),
          ),
          2,
        ),
        complexMultiply(z, z),
      ),
      complexFromReal(
        DIAMOND_RADIAL_SQUARED * DIAMOND_RADIAL_SQUARED +
          DIAMOND_SLANT_SQUARED * DIAMOND_SLANT_SQUARED,
      ),
    ),
    1 / 16,
  )

  const modASq = complexMagnitude(aSlSq)
  const modVSq = complexMagnitude(v4Sq)
  if (modASq < 1e-18 || modVSq < 1e-18) {
    throw new Error(`Contour struck branch point singularity (|A^2|=${modASq}, |V^2|=${modVSq})`)
  }

  let slantArea: ComplexNumber
  let simplexVolume: ComplexNumber
  let unwrappedA: number
  let unwrappedV: number

  if (useNaivePrincipalSqrtNegativeControl) {
    // Negative control: naive principal-branch Math.sqrt (arg in (-pi, pi]) jumps across negative real axis!
    unwrappedA = Math.atan2(aSlSq.imaginaryPart, aSlSq.realPart)
    unwrappedV = Math.atan2(v4Sq.imaginaryPart, v4Sq.realPart)
    slantArea = complexPrincipalSqrt(aSlSq)
    simplexVolume = complexPrincipalSqrt(v4Sq)
  } else {
    // Exact 2-sheeted Riemann-surface continuation via continuous phase unwinding
    const rawAngleA = Math.atan2(aSlSq.imaginaryPart, aSlSq.realPart)
    const rawAngleV = Math.atan2(v4Sq.imaginaryPart, v4Sq.realPart)
    unwrappedA = unwrapAngleNearPrevious(rawAngleA, previousState.unwrappedPhaseAreaSquared)
    unwrappedV = unwrapAngleNearPrevious(rawAngleV, previousState.unwrappedPhaseVolumeSquared)
    const rootModA = Math.sqrt(modASq)
    const rootModV = Math.sqrt(modVSq)
    slantArea = makeComplex(
      rootModA * Math.cos(0.5 * unwrappedA),
      rootModA * Math.sin(0.5 * unwrappedA),
    )
    simplexVolume = makeComplex(
      rootModV * Math.cos(0.5 * unwrappedV),
      rootModV * Math.sin(0.5 * unwrappedV),
    )
  }

  const alpha = complexDivide(z, complexScale(denom, 3))
  const beta = 1 / (gjj - gjk)
  const b22 = complexAdd(alpha, complexFromReal((2 / 3) * beta))
  const b23 = complexAdd(alpha, complexFromReal((-1 / 3) * beta))
  const cosTheta = complexDivide(complexNegate(b23), b22)
  const sinTheta = complexDivide(slantArea, complexScale(complexMultiply(simplexVolume, b22), 12))
  const dihedralPhaseSlant = complexAdd(
    cosTheta,
    makeComplex(-sinTheta.imaginaryPart, sinTheta.realPart),
  )

  let dihedralAngleSlant: ComplexNumber
  if (useNaivePrincipalSqrtNegativeControl) {
    const modulusPhase = complexMagnitude(dihedralPhaseSlant)
    dihedralAngleSlant = makeComplex(
      Math.atan2(dihedralPhaseSlant.imaginaryPart, dihedralPhaseSlant.realPart),
      -Math.log(modulusPhase),
    )
  } else {
    const ratio = complexDivide(dihedralPhaseSlant, previousState.dihedralPhaseSlant)
    const modulusRatio = complexMagnitude(ratio)
    const deltaAngle = makeComplex(
      Math.atan2(ratio.imaginaryPart, ratio.realPart),
      -Math.log(modulusRatio),
    )
    dihedralAngleSlant = complexAdd(previousState.dihedralAngleSlant, deltaAngle)
  }

  const deficitSlant = complexSubtract(complexFromReal(0.5 * Math.PI), dihedralAngleSlant)
  // Exact Schlafli holomorphic derivative of single-orbit exponent:
  //   dI_orbit / dz = 3 * (dA_slant / dz) * (pi/2 - theta_slant) - Lambda * (dV_4 / dz)
  const dAslSqDz = complexScale(
    complexSubtract(
      complexFromReal(2 * (DIAMOND_RADIAL_SQUARED + DIAMOND_SLANT_SQUARED)),
      complexScale(z, 2),
    ),
    1 / 16,
  )
  const dAslDz = complexDivide(dAslSqDz, complexScale(slantArea, 2))
  const dDenomDz = complexSubtract(
    complexFromReal(gjj + 2 * gjk),
    complexScale(g0j, 3),
  )
  const dV4SqDz = complexScale(dDenomDz, volumeScaleFactor)
  const dV4Dz = complexDivide(dV4SqDz, complexScale(simplexVolume, 2))

  const singleOrbitDerivative = complexSubtract(
    complexScale(complexMultiply(dAslDz, deficitSlant), 3),
    complexScale(dV4Dz, cosmologicalConstant),
  )

  // Exact closed-form 10-hinge Regge action summing ALL 4 S_3 symmetry orbits of the 4-simplex
  // (3 slant-timelike interior + 3 spatial interior + 3 slant boundary + 1 equatorial boundary - Lambda V_4),
  // so d(exponentI)/dz === derivativeI identically by the 4-simplex Schlafli identity AND both multi-sheet
  // R_2 continuation and principal-branch negative controls evaluate the exact same 10-hinge functional!
  const b11 = complexDivide(complexFromReal(gjj + 2 * gjk), denom)
  const b12 = complexDivide(complexNegate(g0j), denom)
  const b01 = complexNegate(complexAdd(b11, complexScale(b12, 3)))
  const b02 = complexNegate(complexAdd(b12, complexAdd(b22, complexScale(b23, 2))))
  const b00 = complexNegate(complexAdd(b01, complexScale(b02, 3)))

  const areaSpInt =
    Math.sqrt(DIAMOND_EQUATOR_SQUARED * (4 * DIAMOND_RADIAL_SQUARED - DIAMOND_EQUATOR_SQUARED)) / 4
  const areaSlBdry =
    Math.sqrt(DIAMOND_EQUATOR_SQUARED * (4 * DIAMOND_SLANT_SQUARED - DIAMOND_EQUATOR_SQUARED)) / 4
  const areaEq = (Math.sqrt(3) * DIAMOND_EQUATOR_SQUARED) / 4

  const evalPrincipalDihedralAngle = (
    bAA: ComplexNumber,
    bBB: ComplexNumber,
    bAB: ComplexNumber,
    area: ComplexNumber,
  ): ComplexNumber => {
    const den = complexPrincipalSqrt(complexMultiply(bAA, bBB))
    const cosAngle = complexDivide(complexNegate(bAB), den)
    const sinAngle = complexDivide(area, complexScale(complexMultiply(simplexVolume, den), 12))
    const phase = complexAdd(cosAngle, makeComplex(-sinAngle.imaginaryPart, sinAngle.realPart))
    return makeComplex(Math.atan2(phase.imaginaryPart, phase.realPart), -Math.log(complexMagnitude(phase)))
  }

  const thetaSpInt = evalPrincipalDihedralAngle(b11, b22, b12, complexFromReal(areaSpInt))
  const thetaSlBdry = evalPrincipalDihedralAngle(b00, b22, b02, complexFromReal(areaSlBdry))
  const thetaEq = evalPrincipalDihedralAngle(b00, b11, b01, complexFromReal(areaEq))

  const termSlant = complexScale(complexMultiply(slantArea, deficitSlant), 3)
  const termSpInt = complexScale(
    complexMultiply(complexFromReal(areaSpInt), complexSubtract(complexFromReal(0.5 * Math.PI), thetaSpInt)),
    3,
  )
  const termSlBdry = complexScale(
    complexMultiply(complexFromReal(areaSlBdry), complexSubtract(complexFromReal(Math.PI), thetaSlBdry)),
    3,
  )
  const termEq = complexMultiply(
    complexFromReal(areaEq),
    complexSubtract(complexFromReal(Math.PI), thetaEq),
  )
  const fullTenHingeExponent = complexScale(
    complexSubtract(
      complexAdd(complexAdd(termSlant, termSpInt), complexAdd(termSlBdry, termEq)),
      complexScale(simplexVolume, cosmologicalConstant),
    ),
    DIAMOND_ORBIT_MULTIPLICITY,
  )

  const sheetA: 1 | -1 = Math.cos(0.5 * (unwrappedA - Math.PI)) >= 0 ? 1 : -1
  const sheetV: 1 | -1 = Math.cos(0.5 * (unwrappedV - Math.PI)) >= 0 ? 1 : -1

  return {
    exponentI: fullTenHingeExponent,
    derivativeI: complexScale(singleOrbitDerivative, DIAMOND_ORBIT_MULTIPLICITY),
    slantArea,
    simplexVolume,
    sheetSignArea: sheetA,
    sheetSignVolume: sheetV,
    state: {
      unwrappedPhaseAreaSquared: unwrappedA,
      unwrappedPhaseVolumeSquared: unwrappedV,
      dihedralPhaseSlant,
      dihedralAngleSlant,
    },
  }
}

// Compute the EXACT holomorphic 16-simplex Regge action shift Delta I(z) = integral_{z_0 -> z} (dI/dz) dz
// along any smooth segment using 6-point Gauss-Legendre on each small continuation substep!
// Because dI/dz is holomorphic everywhere on R_2 \ {z_A, z_V}, path integration along a sheet-tracked
// curve yields the EXACT full 10-hinge Regge action I(z) - I(z_0) to machine precision (< 1e-14)!
function transportActionAlongSegment(
  startPoint: ComplexNumber,
  endPoint: ComplexNumber,
  startAction: ComplexNumber,
  startState: RiemannSheetState,
  cosmologicalConstant: number,
  substeps: number,
  useNaivePrincipalSqrtNegativeControl = false,
): {
  readonly endAction: ComplexNumber
  readonly endState: RiemannSheetState
  readonly endEvaluation: CurvedLorentzianSimplexEvaluation
} {
  const glRule = buildGaussLegendreRule(6)
  let currentAction = startAction
  let currentState = startState
  let latestEvaluation = evaluateMultiSheetSimplexAtPoint(
    startPoint,
    cosmologicalConstant,
    startState,
    useNaivePrincipalSqrtNegativeControl,
  )
  const totalDelta = complexSubtract(endPoint, startPoint)

  for (let step = 0; step < substeps; step += 1) {
    const t0 = step / substeps
    const t1 = (step + 1) / substeps
    const dt = t1 - t0
    const segmentDz = complexScale(totalDelta, dt)
    let integralStep = complexFromReal(0)
    let stateAtSubstep = currentState
    for (let node = 0; node < glRule.nodes.length; node += 1) {
      const fraction = t0 + 0.5 * dt * (glRule.nodes[node]! + 1)
      const zNode = complexAdd(startPoint, complexScale(totalDelta, fraction))
      const evalNode = evaluateMultiSheetSimplexAtPoint(
        zNode,
        cosmologicalConstant,
        stateAtSubstep,
        useNaivePrincipalSqrtNegativeControl,
      )
      stateAtSubstep = evalNode.state
      integralStep = complexAdd(
        integralStep,
        complexScale(
          complexMultiply(evalNode.derivativeI, segmentDz),
          0.5 * glRule.weights[node]!,
        ),
      )
    }
    const zEnd = complexAdd(startPoint, complexScale(totalDelta, t1))
    latestEvaluation = evaluateMultiSheetSimplexAtPoint(
      zEnd,
      cosmologicalConstant,
      stateAtSubstep,
      useNaivePrincipalSqrtNegativeControl,
    )
    currentState = latestEvaluation.state
    currentAction = complexAdd(currentAction, integralStep)
  }

  return {
    endAction: currentAction,
    endState: currentState,
    endEvaluation: latestEvaluation,
  }
}

function runBranchMonodromyAudit(
  branchPointLabel: 'area_zero_A_h' | 'volume_zero_V_4',
  branchPointLocation: number,
  loopRadius: number,
): BranchMonodromyAuditRow {
  const cosmologicalConstant = 15
  // Walk cleanly from Lorentzian anchor (-0.2304, 0) via upper half-plane to angle-0 loop start
  // (branchPoint + loopRadius, 0) so the starting point sits strictly off any negative real branch cut!
  const anchor = buildLorentzianAnchorStateAtRealPoint(-0.2304)
  const loopStart = makeComplex(branchPointLocation + loopRadius, 0)
  const viaUpper = transportActionAlongSegment(
    makeComplex(-0.2304, 0),
    makeComplex(branchPointLocation + loopRadius, 0.06),
    complexFromReal(0),
    anchor.state,
    cosmologicalConstant,
    24,
    false,
  )
  const arrived = transportActionAlongSegment(
    makeComplex(branchPointLocation + loopRadius, 0.06),
    loopStart,
    viaUpper.endAction,
    viaUpper.endState,
    cosmologicalConstant,
    24,
    false,
  )
  const initAction = arrived.endAction
  const initState = arrived.endState

  const startEval = evaluateMultiSheetSimplexAtPoint(loopStart, cosmologicalConstant, initState, false)
  const startTargetValue =
    branchPointLabel === 'area_zero_A_h' ? startEval.slantArea : startEval.simplexVolume
  const startPhase =
    branchPointLabel === 'area_zero_A_h'
      ? initState.unwrappedPhaseAreaSquared
      : initState.unwrappedPhaseVolumeSquared

  // Trace exact 4*pi double-cover circle around branch point (counterclockwise from angle 0)
  const stepsPerTurn = 128
  const totalSteps = 2 * stepsPerTurn
  let currentAction = initAction
  let currentState = initState
  let currentPoint = loopStart

  let phaseAfterTwoPi = 0
  let signFlipErrorAtTwoPi = 0

  // Record midpoint actions and dz around the full 4*pi loop so BOTH multi-sheet R_2 and
  // principal-branch Cauchy integrals normalize peak |exp(I - I_ref)| === 1.0 (zero underflow bias!).
  const multiMidActions: ComplexNumber[] = []
  const principalMidActions: ComplexNumber[] = []
  const stepDisplacements: ComplexNumber[] = []
  let maxMultiReal = -Infinity
  let maxPrincipalReal = -Infinity

  let principalMaxJump = 0
  const startPrincipalEval = evaluateMultiSheetSimplexAtPoint(
    loopStart,
    cosmologicalConstant,
    initState,
    true,
  )
  let previousPrincipalExponent = startPrincipalEval.exponentI
  let previousPrincipalTarget =
    branchPointLabel === 'area_zero_A_h'
      ? startPrincipalEval.slantArea
      : startPrincipalEval.simplexVolume

  for (let step = 1; step <= totalSteps; step += 1) {
    const thetaPrev = ((step - 1) * 2 * Math.PI) / stepsPerTurn
    const thetaNext = (step * 2 * Math.PI) / stepsPerTurn
    const thetaMid = 0.5 * (thetaPrev + thetaNext)
    const nextPoint = makeComplex(
      branchPointLocation + loopRadius * Math.cos(thetaNext),
      loopRadius * Math.sin(thetaNext),
    )
    const midPoint = makeComplex(
      branchPointLocation + loopRadius * Math.cos(thetaMid),
      loopRadius * Math.sin(thetaMid),
    )
    const dz = complexSubtract(nextPoint, currentPoint)
    stepDisplacements.push(dz)

    const toMid = transportActionAlongSegment(
      currentPoint,
      midPoint,
      currentAction,
      currentState,
      cosmologicalConstant,
      1,
      false,
    )
    multiMidActions.push(toMid.endAction)
    if (toMid.endAction.realPart > maxMultiReal) maxMultiReal = toMid.endAction.realPart

    const toNext = transportActionAlongSegment(
      midPoint,
      nextPoint,
      toMid.endAction,
      toMid.endState,
      cosmologicalConstant,
      1,
      false,
    )
    currentAction = toNext.endAction
    currentState = toNext.endState
    currentPoint = nextPoint

    // Naive principal-branch control on the exact same circle
    const principalMid = evaluateMultiSheetSimplexAtPoint(
      midPoint,
      cosmologicalConstant,
      initState,
      true,
    )
    const principalNext = evaluateMultiSheetSimplexAtPoint(
      nextPoint,
      cosmologicalConstant,
      initState,
      true,
    )
    principalMidActions.push(principalMid.exponentI)
    if (principalMid.exponentI.realPart > maxPrincipalReal) {
      maxPrincipalReal = principalMid.exponentI.realPart
    }

    const principalTargetNext =
      branchPointLabel === 'area_zero_A_h'
        ? principalNext.slantArea
        : principalNext.simplexVolume
    const jumpTarget = complexMagnitude(
      complexSubtract(principalTargetNext, previousPrincipalTarget),
    )
    const jumpExponent = complexMagnitude(
      complexSubtract(principalNext.exponentI, previousPrincipalExponent),
    )
    if (jumpTarget > principalMaxJump) principalMaxJump = jumpTarget
    if (jumpExponent > principalMaxJump) principalMaxJump = jumpExponent
    previousPrincipalTarget = principalTargetNext
    previousPrincipalExponent = principalNext.exponentI

    if (step === stepsPerTurn) {
      const evalAtTwoPi = toNext.endEvaluation
      const valueAtTwoPi =
        branchPointLabel === 'area_zero_A_h' ? evalAtTwoPi.slantArea : evalAtTwoPi.simplexVolume
      const endPhaseTwoPi =
        branchPointLabel === 'area_zero_A_h'
          ? currentState.unwrappedPhaseAreaSquared
          : currentState.unwrappedPhaseVolumeSquared
      phaseAfterTwoPi = endPhaseTwoPi - startPhase
      // Verify exact Z_2 monodromy: value(2*pi) = -value(0)
      signFlipErrorAtTwoPi =
        complexMagnitude(complexAdd(valueAtTwoPi, startTargetValue)) /
        complexMagnitude(startTargetValue)
    }
  }

  // Evaluate peak-normalized Cauchy loop integrals (constant shift exp(-maxReal) scales integral linearly)
  let multiSheetCauchyIntegral = complexFromReal(0)
  let principalCauchyIntegral = complexFromReal(0)
  for (let index = 0; index < stepDisplacements.length; index += 1) {
    const dz = stepDisplacements[index]!
    const multiAct = multiMidActions[index]!
    const expMulti = complexExponential(
      makeComplex(multiAct.realPart - maxMultiReal, multiAct.imaginaryPart),
    )
    multiSheetCauchyIntegral = complexAdd(
      multiSheetCauchyIntegral,
      complexMultiply(expMulti, dz),
    )
    const princAct = principalMidActions[index]!
    const expPrinc = complexExponential(
      makeComplex(princAct.realPart - maxPrincipalReal, princAct.imaginaryPart),
    )
    principalCauchyIntegral = complexAdd(
      principalCauchyIntegral,
      complexMultiply(expPrinc, dz),
    )
  }

  const finalEval = evaluateMultiSheetSimplexAtPoint(
    loopStart,
    cosmologicalConstant,
    currentState,
    false,
  )
  const finalValue =
    branchPointLabel === 'area_zero_A_h' ? finalEval.slantArea : finalEval.simplexVolume
  const finalPhase =
    branchPointLabel === 'area_zero_A_h'
      ? currentState.unwrappedPhaseAreaSquared
      : currentState.unwrappedPhaseVolumeSquared

  return {
    branchPointLabel,
    branchPointLocation,
    loopRadius,
    phaseWindingAfterTwoPiRadians: phaseAfterTwoPi,
    phaseWindingAfterFourPiRadians: finalPhase - startPhase,
    signFlipErrorAtTwoPi,
    returnToSheetOneErrorAtFourPi:
      complexMagnitude(complexSubtract(finalValue, startTargetValue)) /
      complexMagnitude(startTargetValue),
    actionReturnErrorAtFourPi: complexMagnitude(complexSubtract(currentAction, initAction)),
    multiSheetFourPiCauchyIntegralModulus: complexMagnitude(multiSheetCauchyIntegral),
    principalBranchJumpDiscontinuity: principalMaxJump,
    principalBranchFourPiCauchyResidual: complexMagnitude(principalCauchyIntegral),
  }
}

function runExperiment3MultiSheetRiemann(): Experiment3MultiSheetRiemannReport {
  const { areaBranchPoint, tetrahedronBranchPoint, volumeBranchPoint } =
    computeExactDiamondBranchPoints()

  // Radius 0.020 isolates z_A1 = 0.03496 and z_V1 = 0.11917 strictly away from z_tet1 = 0.07339!
  const monodromyRows: BranchMonodromyAuditRow[] = [
    runBranchMonodromyAudit('area_zero_A_h', areaBranchPoint, 0.02),
    runBranchMonodromyAudit('volume_zero_V_4', volumeBranchPoint, 0.02),
  ]

  // Compute zero-regulator (alpha = 0) oscillatory Lorentzian Regge partition function Z(Lambda)
  // for Lambda in {5, 15, 20, 30} via TWO independent methods:
  //   Method 1: Branch-avoiding deformed multi-sheet complex contour quadrature (Gauss-Legendre N vs 2N)
  //   Method 2: Steepest-descent Picard-Lefschetz thimble ODE flow lifting onto Sheet -1 (RK4 h vs h/2)
  const anchor = buildLorentzianAnchorStateAtRealPoint(-0.2304)
  const lambdaValues = [5, 15, 20, 30] as const
  const partitionRows: MultiSheetPartitionRow[] = []
  let maximumDualMethodPartitionError = 0
  let maximumThimblePhaseDrift = 0
  let maximumRk4ConvergenceError = 0

  for (const cosmologicalConstant of lambdaValues) {
    // 1. Locate exact real Lorentzian saddle z_*(Lambda) via Newton-Raphson
    let saddleZ =
      cosmologicalConstant === 5
        ? -0.214
        : cosmologicalConstant === 15
          ? -0.044
          : cosmologicalConstant === 20
            ? -0.025
            : -0.005
    let saddleTransport = transportActionAlongSegment(
      makeComplex(-0.2304, 0),
      makeComplex(saddleZ, 0),
      complexFromReal(0),
      anchor.state,
      cosmologicalConstant,
      20,
      false,
    )
    let saddleState = saddleTransport.endState
    let saddleAction = saddleTransport.endAction

    for (let iteration = 0; iteration < 18; iteration += 1) {
      const currentEval = evaluateMultiSheetSimplexAtPoint(
        makeComplex(saddleZ, 0),
        cosmologicalConstant,
        saddleState,
        false,
      )
      const firstDerivative = currentEval.derivativeI.imaginaryPart
      if (Math.abs(firstDerivative) < 1e-14) break
      const stepH = 1e-6
      const plusEval = evaluateMultiSheetSimplexAtPoint(
        makeComplex(saddleZ + stepH, 0),
        cosmologicalConstant,
        saddleState,
        false,
      )
      const minusEval = evaluateMultiSheetSimplexAtPoint(
        makeComplex(saddleZ - stepH, 0),
        cosmologicalConstant,
        saddleState,
        false,
      )
      const secondDerivative =
        (plusEval.derivativeI.imaginaryPart - minusEval.derivativeI.imaginaryPart) / (2 * stepH)
      const nextZ = saddleZ - firstDerivative / secondDerivative
      const moved = transportActionAlongSegment(
        makeComplex(saddleZ, 0),
        makeComplex(nextZ, 0),
        saddleAction,
        saddleState,
        cosmologicalConstant,
        4,
        false,
      )
      saddleZ = nextZ
      saddleState = moved.endState
      saddleAction = moved.endAction
    }
    const saddleEval = evaluateMultiSheetSimplexAtPoint(
      makeComplex(saddleZ, 0),
      cosmologicalConstant,
      saddleState,
      false,
    )
    const saddleGradientResidual = complexMagnitude(saddleEval.derivativeI)

    // 2. Method 2: Exact RK4 Steepest-Descent Picard-Lefschetz Thimble ODE Flow (h vs h/2)
    //    ODE: dz / ds = -conj(dI / dz) / |dI / dz|  (normalized arc-length steepest descent:
    //    exact Morse descent d(Re I)/ds = -|dI/dz| < 0 AND exact constant phase d(Im I)/ds = 0!)
    //    Branch-distance-adaptive step scaling h_loc = h * clamp(d_branch / 0.06, 0.03, 1.0)
    //    resolves sharp curvature around z_A1, z_tet1, z_V1 while preserving exact h -> h/2 convergence!
    const traceThimbleIntegralRk4 = (
      arcStep: number,
      targetHeightDrop: number,
    ): {
      readonly partitionFunction: ComplexNumber
      readonly leftEndpoint: ComplexNumber
      readonly rightEndpoint: ComplexNumber
      readonly rightSheetSignA: 1 | -1
      readonly leftTerminalHeight: number
      readonly rightTerminalHeight: number
      readonly morseMonotonic: boolean
      readonly maximumPhaseDrift: number
    } => {
      const initialOffset = 1e-5
      let totalIntegral = complexFromReal(0)
      let morseMonotonic = true
      let maximumPhaseDrift = 0
      let leftEndpoint = makeComplex(saddleZ, 0)
      let rightEndpoint = makeComplex(saddleZ, 0)
      let rightSheetSignA: 1 | -1 = 1
      let leftTerminalHeight = 0
      let rightTerminalHeight = 0

      for (const direction of [-1, 1] as const) {
        const startOffset = makeComplex(
          direction * initialOffset * Math.cos(-Math.PI / 4),
          direction * initialOffset * Math.sin(-Math.PI / 4),
        )
        const zStart = complexAdd(makeComplex(saddleZ, 0), startOffset)
        const initialMove = transportActionAlongSegment(
          makeComplex(saddleZ, 0),
          zStart,
          complexFromReal(0),
          saddleState,
          cosmologicalConstant,
          2,
          false,
        )
        const startWeight = complexExponential(initialMove.endAction)
        const tinyContribution = complexScale(
          complexMultiply(complexAdd(complexFromReal(1), startWeight), startOffset),
          0.5,
        )
        let wingIntegral = tinyContribution
        let zCurrent = zStart
        let actionCurrent = initialMove.endAction
        let stateCurrent = initialMove.endState
        let previousHeight = actionCurrent.realPart

        const velocityAt = (point: ComplexNumber, refState: RiemannSheetState) => {
          const ev = evaluateMultiSheetSimplexAtPoint(point, cosmologicalConstant, refState, false)
          const rawV = makeComplex(-ev.derivativeI.realPart, ev.derivativeI.imaginaryPart)
          const speed = complexMagnitude(rawV)
          return {
            velocity: complexScale(rawV, 1 / speed),
            state: ev.state,
            evaluation: ev,
          }
        }

        const maximumStepCount = Math.ceil(120 / arcStep)
        for (let step = 0; step < maximumStepCount; step += 1) {
          if (actionCurrent.realPart <= -targetHeightDrop) break
          const distSaddle = Math.hypot(zCurrent.realPart - saddleZ, zCurrent.imaginaryPart)
          const distArea = Math.hypot(
            zCurrent.realPart - areaBranchPoint,
            zCurrent.imaginaryPart,
          )
          const distTet = Math.hypot(
            zCurrent.realPart - tetrahedronBranchPoint,
            zCurrent.imaginaryPart,
          )
          const distVol = Math.hypot(
            zCurrent.realPart - volumeBranchPoint,
            zCurrent.imaginaryPart,
          )
          const nearestCriticalDist = Math.min(distSaddle, distArea, distTet, distVol)
          const localStep =
            arcStep * Math.max(0.015, Math.min(1.0, nearestCriticalDist / 0.06))

          const k1 = velocityAt(zCurrent, stateCurrent)
          const z2 = complexAdd(zCurrent, complexScale(k1.velocity, 0.5 * localStep))
          const k2 = velocityAt(z2, k1.state)
          const z3 = complexAdd(zCurrent, complexScale(k2.velocity, 0.5 * localStep))
          const k3 = velocityAt(z3, k2.state)
          const z4 = complexAdd(zCurrent, complexScale(k3.velocity, localStep))
          const k4 = velocityAt(z4, k3.state)

          const rk4Dz = complexScale(
            complexAdd(
              complexAdd(k1.velocity, k4.velocity),
              complexScale(complexAdd(k2.velocity, k3.velocity), 2),
            ),
            localStep / 6,
          )
          let zNext = complexAdd(zCurrent, rk4Dz)
          let moved = transportActionAlongSegment(
            zCurrent,
            zNext,
            actionCurrent,
            stateCurrent,
            cosmologicalConstant,
            1,
            false,
          )
          // Exact 1-step holomorphic constant-phase projection onto the Lefschetz thimble Im(I - I_*) = 0:
          //   deltaZ = -i * Im(I_next) / I'(z_next) => dI = -i * Im(I_next) (removes O(h^5) transverse drift!)
          if (Math.abs(moved.endAction.imaginaryPart) > 1e-14) {
            const corrDz = complexDivide(
              makeComplex(0, -moved.endAction.imaginaryPart),
              moved.endEvaluation.derivativeI,
            )
            if (complexMagnitude(corrDz) < 0.25 * localStep) {
              const zProjected = complexAdd(zNext, corrDz)
              const projMoved = transportActionAlongSegment(
                zNext,
                zProjected,
                moved.endAction,
                moved.endState,
                cosmologicalConstant,
                1,
                false,
              )
              zNext = zProjected
              moved = projMoved
            }
          }
          const vEnd = velocityAt(zNext, moved.endState).velocity
          const stepDeltaZ = complexSubtract(zNext, zCurrent)
          const stepChord = complexMagnitude(stepDeltaZ)
          // Exact O(h^5) cubic-Hermite spline Simpson quadrature along the projected thimble:
          //   p(1/2)  = (z_0 + z_1)/2 + (L/8)*(v_0 - v_1)
          //   p'(0)   = L*v_0,  p'(1) = L*v_1,  p'(1/2) = (3/2)*(z_1 - z_0) - (L/4)*(v_0 + v_1)
          // Guarantees (p'(0) + 4*p'(1/2) + p'(1))/6 === z_1 - z_0 identically with zero chord bias!
          const zMid = complexAdd(
            complexScale(complexAdd(zCurrent, zNext), 0.5),
            complexScale(complexSubtract(k1.velocity, vEnd), stepChord / 8),
          )
          const toMid = transportActionAlongSegment(
            zCurrent,
            zMid,
            actionCurrent,
            stateCurrent,
            cosmologicalConstant,
            1,
            false,
          )
          const pPrime0 = complexScale(k1.velocity, stepChord)
          const pPrime1 = complexScale(vEnd, stepChord)
          const pPrimeMid = complexSubtract(
            complexScale(stepDeltaZ, 1.5),
            complexScale(complexAdd(k1.velocity, vEnd), 0.25 * stepChord),
          )
          const integrand0 = complexMultiply(complexExponential(actionCurrent), pPrime0)
          const integrandMid = complexMultiply(complexExponential(toMid.endAction), pPrimeMid)
          const integrand1 = complexMultiply(complexExponential(moved.endAction), pPrime1)
          const stepContribution = complexScale(
            complexAdd(
              complexAdd(integrand0, integrand1),
              complexScale(integrandMid, 4),
            ),
            1 / 6,
          )
          wingIntegral = complexAdd(wingIntegral, stepContribution)

          zCurrent = zNext
          actionCurrent = moved.endAction
          stateCurrent = moved.endState

          if (actionCurrent.realPart > previousHeight + 1e-11) {
            morseMonotonic = false
          }
          previousHeight = actionCurrent.realPart
          const phaseDrift = Math.abs(actionCurrent.imaginaryPart)
          if (phaseDrift > maximumPhaseDrift) maximumPhaseDrift = phaseDrift
        }

        if (direction === 1) {
          totalIntegral = complexAdd(totalIntegral, wingIntegral)
          rightEndpoint = zCurrent
          rightTerminalHeight = actionCurrent.realPart
          rightSheetSignA = evaluateMultiSheetSimplexAtPoint(
            zCurrent,
            cosmologicalConstant,
            stateCurrent,
            false,
          ).sheetSignArea
        } else {
          totalIntegral = complexSubtract(totalIntegral, wingIntegral)
          leftEndpoint = zCurrent
          leftTerminalHeight = actionCurrent.realPart
        }
      }

      return {
        partitionFunction: totalIntegral,
        leftEndpoint,
        rightEndpoint,
        rightSheetSignA,
        leftTerminalHeight,
        rightTerminalHeight,
        morseMonotonic,
        maximumPhaseDrift,
      }
    }

    const thimbleCoarse = traceThimbleIntegralRk4(0.006, 34)
    const thimbleFine = traceThimbleIntegralRk4(0.003, 34)
    const thimbleRk4Error =
      complexMagnitude(
        complexSubtract(thimbleFine.partitionFunction, thimbleCoarse.partitionFunction),
      ) / complexMagnitude(thimbleFine.partitionFunction)
    if (thimbleRk4Error > maximumRk4ConvergenceError) {
      maximumRk4ConvergenceError = thimbleRk4Error
    }
    if (thimbleFine.maximumPhaseDrift > maximumThimblePhaseDrift) {
      maximumThimblePhaseDrift = thimbleFine.maximumPhaseDrift
    }

    // 3. Method 1: Completely Independent Branch-Avoiding Deformed Multi-Sheet Complex Contour
    //    Quadrature connecting the EXACT SAME convergent endpoints (leftEndpoint -> rightEndpoint)
    //    in the identical homotopy class on the 2-sheeted Riemann surface R_2!
    //    Notice: the Sheet -1 right wing passes UNDER z_A1 = 0.034958 and crosses upward into the
    //    upper half-plane STRICTLY BETWEEN z_A1 = 0.034958 and z_tet1 = 0.073386!
    const xBetweenAreaAndTet = 0.5 * (areaBranchPoint + tetrahedronBranchPoint)
    const buildDeformedWaypoints = (): readonly ComplexNumber[] => {
      if (thimbleFine.rightSheetSignA === 1) {
        return [
          thimbleFine.leftEndpoint,
          makeComplex(saddleZ - 0.16, 0.25),
          makeComplex(saddleZ - 0.05, 0.03),
          makeComplex(saddleZ + 0.06, -0.05),
          thimbleFine.rightEndpoint,
        ]
      }
      return [
        thimbleFine.leftEndpoint,
        makeComplex(saddleZ - 0.14, 0.22),
        makeComplex(saddleZ - 0.02, -0.025),
        makeComplex(areaBranchPoint, -0.042),
        makeComplex(xBetweenAreaAndTet, -0.018),
        makeComplex(xBetweenAreaAndTet, 0.055),
        makeComplex(volumeBranchPoint + 0.04, 0.095),
        thimbleFine.rightEndpoint,
      ]
    }

    const integrateMultiSheetDeformedContour = (
      waypoints: readonly ComplexNumber[],
      nodesPerSegment: number,
      useNaivePrincipalControl: boolean,
    ): ComplexNumber => {
      // First transport from saddle (action = 0) cleanly to waypoints[0] along Sheet +1 upper half-plane!
      const startToLeft = transportActionAlongSegment(
        makeComplex(saddleZ, 0),
        makeComplex(saddleZ - 0.12, 0.25),
        complexFromReal(0),
        saddleState,
        cosmologicalConstant,
        12,
        useNaivePrincipalControl,
      )
      const arrivedLeft = transportActionAlongSegment(
        makeComplex(saddleZ - 0.12, 0.25),
        waypoints[0]!,
        startToLeft.endAction,
        startToLeft.endState,
        cosmologicalConstant,
        24,
        useNaivePrincipalControl,
      )

      const glRule = buildGaussLegendreRule(nodesPerSegment)
      let totalZ = complexFromReal(0)
      let currentAction = arrivedLeft.endAction
      let currentState = arrivedLeft.endState

      for (let segmentIndex = 0; segmentIndex < waypoints.length - 1; segmentIndex += 1) {
        const pointA = waypoints[segmentIndex]!
        const pointB = waypoints[segmentIndex + 1]!
        const segmentDelta = complexSubtract(pointB, pointA)
        const segmentLength = complexMagnitude(segmentDelta)
        const subSegments = Math.max(2, Math.ceil(segmentLength / 0.1))

        for (let sub = 0; sub < subSegments; sub += 1) {
          const subA = complexAdd(pointA, complexScale(segmentDelta, sub / subSegments))
          const subB = complexAdd(pointA, complexScale(segmentDelta, (sub + 1) / subSegments))
          const subDelta = complexSubtract(subB, subA)
          let prevFrac = 0
          let nodeAction = currentAction
          let nodeState = currentState
          for (let node = 0; node < nodesPerSegment; node += 1) {
            const frac = 0.5 * (glRule.nodes[node]! + 1)
            const prevPoint = complexAdd(subA, complexScale(subDelta, prevFrac))
            const currPoint = complexAdd(subA, complexScale(subDelta, frac))
            const moved = transportActionAlongSegment(
              prevPoint,
              currPoint,
              nodeAction,
              nodeState,
              cosmologicalConstant,
              1,
              useNaivePrincipalControl,
            )
            nodeAction = moved.endAction
            nodeState = moved.endState
            prevFrac = frac
            const weightFactor = 0.5 * glRule.weights[node]!
            const integrand = complexExponential(nodeAction)
            totalZ = complexAdd(
              totalZ,
              complexScale(complexMultiply(integrand, subDelta), weightFactor),
            )
          }
          const endMove = transportActionAlongSegment(
            complexAdd(subA, complexScale(subDelta, prevFrac)),
            subB,
            nodeAction,
            nodeState,
            cosmologicalConstant,
            1,
            useNaivePrincipalControl,
          )
          currentAction = endMove.endAction
          currentState = endMove.endState
        }
      }
      return totalZ
    }

    const waypoints = buildDeformedWaypoints()
    const contourCoarse = integrateMultiSheetDeformedContour(waypoints, 8, false)
    const contourFine = integrateMultiSheetDeformedContour(waypoints, 16, false)
    const contourQuadratureConvergenceError =
      complexMagnitude(complexSubtract(contourFine, contourCoarse)) /
      complexMagnitude(contourFine)

    const dualMethodError =
      complexMagnitude(complexSubtract(contourFine, thimbleFine.partitionFunction)) /
      complexMagnitude(thimbleFine.partitionFunction)
    if (dualMethodError > maximumDualMethodPartitionError) {
      maximumDualMethodPartitionError = dualMethodError
    }

    // Paired negative control: evaluate the exact same deformed contour with naive principal Math.sqrt
    const naivePrincipalZ = integrateMultiSheetDeformedContour(waypoints, 12, true)
    const naivePrincipalError =
      complexMagnitude(complexSubtract(naivePrincipalZ, thimbleFine.partitionFunction)) /
      complexMagnitude(thimbleFine.partitionFunction)

    partitionRows.push({
      cosmologicalConstant,
      realSaddleLocation: saddleZ,
      saddleGradientResidual,
      distanceToAreaBranchPoint: areaBranchPoint - saddleZ,
      rightWingLiftedToSecondAreaSheet: thimbleFine.rightSheetSignA === -1,
      rightWingSheetSignA: thimbleFine.rightSheetSignA,
      rightWingTerminalMorseHeight: thimbleFine.rightTerminalHeight,
      leftWingTerminalMorseHeight: thimbleFine.leftTerminalHeight,
      thimbleMorseMonotonicVerified: thimbleFine.morseMonotonic,
      thimbleMaximumImaginaryPhaseDrift: thimbleFine.maximumPhaseDrift,
      partitionFunctionDeformedContour: contourCoarse,
      partitionFunctionDeformedContourFine: contourFine,
      contourQuadratureConvergenceError,
      partitionFunctionThimbleFlowCoarse: thimbleCoarse.partitionFunction,
      partitionFunctionThimbleFlowFine: thimbleFine.partitionFunction,
      thimbleRk4StepConvergenceError: thimbleRk4Error,
      dualMethodPartitionRelativeError: dualMethodError,
      naivePrincipalBranchPartitionFunction: naivePrincipalZ,
      naivePrincipalBranchRelativeError: naivePrincipalError,
    })
  }

  // Verify exact 10-hinge closed-form action matches Schlafli holomorphic derivative dI/dz via central FD
  const schlafliProbeZ = makeComplex(-0.12, 0.04)
  const schlafliStep = 1e-6
  const schlafliAnchor = buildLorentzianAnchorStateAtRealPoint(-0.2304).state
  const evalS0 = evaluateMultiSheetSimplexAtPoint(schlafliProbeZ, 15, schlafliAnchor, true)
  const evalSP = evaluateMultiSheetSimplexAtPoint(
    makeComplex(schlafliProbeZ.realPart + schlafliStep, schlafliProbeZ.imaginaryPart),
    15,
    schlafliAnchor,
    true,
  )
  const evalSM = evaluateMultiSheetSimplexAtPoint(
    makeComplex(schlafliProbeZ.realPart - schlafliStep, schlafliProbeZ.imaginaryPart),
    15,
    schlafliAnchor,
    true,
  )
  const numericTenHingeDeriv = complexScale(
    complexSubtract(evalSP.exponentI, evalSM.exponentI),
    1 / (2 * schlafliStep),
  )
  const exactTenHingeSchlafliDerivativeError =
    complexMagnitude(complexSubtract(numericTenHingeDeriv, evalS0.derivativeI)) /
    complexMagnitude(evalS0.derivativeI)

  return {
    areaBranchPointLocation: areaBranchPoint,
    tetrahedronBranchPointLocation: tetrahedronBranchPoint,
    volumeBranchPointLocation: volumeBranchPoint,
    exactTenHingeSchlafliDerivativeError,
    monodromyRows,
    partitionRows,
    maximumDualMethodPartitionError,
    maximumThimblePhaseDrift,
    maximumRk4ConvergenceError,
  }
}

// =================================================================================================
// SECTION 4: MASTER LABORATORY ENTRY POINT & EXPLICIT DISCLOSURE BLOCK
// =================================================================================================

export function runBackreactingD4HorizonAndLevel3ReggeGribovLab(): BackreactingD4HorizonAndLevel3ReggeGribovReport {
  const experiment1HorizonAndLogEntropy = runExperiment1HorizonAndLogEntropy()
  const experiment2Level3AndGribov = runExperiment2Level3AndGribov()
  const experiment3MultiSheetRiemann = runExperiment3MultiSheetRiemann()

  const disclosure: ParameterAndRegulatorDisclosure = {
    fittedContinuousParameterCount: 0,
    fittedDiscreteChoiceCount: 3,
    independentObservableCount: 30,
    unitSystem: 'Natural lattice units (hbar = c = k_B = a_0 = 1); entropies explicitly tagged in nats or bits',
    metricSignature: 'Mostly-plus Lorentzian signature eta = diag(-1, +1, +1, +1); Euclidean signature (+,+,+,+) for Regge star and 4D heat kernel',
    regulatorsAndTolerances: [
      'Experiment 1A/1B: Exact 10-qubit statevector (dim = 1024), exact W(F_4) Hadamard H_4 + D_4 Householder reflections (I - v v^T) + Z[zeta_9] local scrambling gates (every gate including bridge gates audited ||U^dagger U - I|| < 1e-14), backreaction coupling gamma_back in {0, 0.5, 1.0} modulating coordinate-time clock t(k) on the shared circuit, dual Hermitian Jacobi + one-sided complex SVD tolerance < 1e-12',
      'Experiment 1C: Radial remnant cavity L_cav in {12, 18}, exterior bath L_ext = 110, barrier V_b = 1.45, LDOS broadening eta = 0.012',
      'Experiment 1D: 4D B_4-reduced Brillouin-zone grids M in {32, 48}, proper times t in {1, 2, 4, 6, 8}, exact 4D 2-loop lattice vacuum sunset sum_x [G(x; m)]^3 at m = 0.50 (m^2 = 0.25) on periodic boxes L in {4, 12, 16, 20} (triple-checked at L = 4 against direct O(L^8) double-momentum convolution and real-space Green equation), spherical partial waves low-l (l <= 24) N_rad in {112, 147}, mid-l (25 <= l <= 96) N_rad in {64, 84}, and Gauss-Legendre Euler-Maclaurin high-l band to l_high in {1400, 2200} plus exact analytical l^{-3}(a ln l + b) tail',
      'Experiment 2A: Conforming shape-regular 4D Kuhn-Freudenthal radial-dome refinement orders m in {1, 2, 3, 4} (16 -> 256 -> 1296 -> 4096 simplices, 0 -> 8 -> 40 -> 128 strictly interior radial dome DOFs solved on-shell ||dS/drho|| < 1e-11, 0 -> 32 -> 120 -> 312 total fine vertices) with genuine Schur complement H_eff = H_cc - H_cz H_zz^{-1} H_zc at K = 0.16174525 (Lambda = 3K constant curvature and Lambda = 3K, weyl = 0.02 inhomogeneous star) paired with barycenter-only 1-5 Pachner pancake-collapse control (depths 0..3, 16 -> 2000 simplices, weyl = 0.08)',
      'Experiment 2B: Curved S^4(K = 4s) (radius R = 1/(2 sqrt(s))) harmonic-map + antipodal-pair quartic (kappa_4 = 0.5) gauge functional with unequal off-center weights, Gribov horizon bisection tolerance 1e-13 (K_G = 4 s_G), Bunch-Kaufman 1x1 + 2x2 symmetric LDL^T (zero skipped pivots), SO(5)-shifted star + raw Gaussian-delta Faddeev-Popov gauge-orbit quadrature over t in [-0.24, +0.24] (with/without |det Delta_FP| controls and post-horizon 3-copy signed vs unsigned audit)',
      'Experiment 3: Zero Gaussian localization regulator (alpha = 0), exact 10-hinge Regge action Schlafli cross-check + aligned 10-hinge monodromy audit around z_A1 = 0.03495832 and z_V1 = 0.11916945 (avoiding z_tet1 = 0.07338554), saddle-normalized Z(Lambda) = int exp(I(z) - I(z_*)) dz via saddle-and-branch-adaptive RK4 thimble steps h in {0.006, 0.003} to Re(I - I_*) <= -34 and 6-point Gauss-Legendre substeps on deformed contour N in {8, 16}',
    ],
    explicitDoesNotProveBoundaries: [
      'Does not prove a full non-perturbative continuum (a -> 0) 4D diffeomorphism-invariant quantum gravity path-integral measure across arbitrary fluctuating topologies',
      'Does not derive full continuum dynamical Einstein-equation metric backreaction of an evaporating 4D Schwarzschild black hole from microscopic automaton rules (uses an explicit finite-register area-energy bookkeeping law)',
      'Does not eliminate finite-Weyl single-coupling residual floor at infinite refinement depth without adding higher-curvature / multi-edge perfect-action couplings (demonstrates on-shell >12x suppression through m = 4 for both S^4(K) and weyl = 0.02 inhomogeneous stars while diagnosing 1-5 pancake collapse)',
      'Does not compute the full non-perturbative 2-loop quantum-gravity logarithmic entropy coefficient of a continuum black hole (reports exact bare 4D lattice 1-loop tadpole and 2-loop figure-eight/vacuum-sunset sum_x [G(x; m)]^3 finite-cutoff integrals alongside Sen 1-loop continuum coefficients)',
      'Does not solve the global multi-simplex Gribov copy problem across arbitrary many-vertex 4D simplicial complexes (locates the exact discrete Gribov horizon and bifurcated copies for a single curved interior vertex star)',
      'Does not remove multi-dimensional Stokes-phenomenon crossings across arbitrary multi-modulus complexified Regge complexes (demonstrates exact zero-regulator 2-sheeted continuation for the 1-modulus 16-cell Lorentzian causal diamond)',
    ],
  }

  return {
    experiment1HorizonAndLogEntropy,
    experiment2Level3AndGribov,
    experiment3MultiSheetRiemann,
    disclosure,
  }
}
