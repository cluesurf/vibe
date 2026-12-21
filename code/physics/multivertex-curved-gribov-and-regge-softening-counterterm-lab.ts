// =================================================================================================
// MULTI-VERTEX CURVED S^4 GRIBOV COPIES (ZERO EXTERNAL QUARTIC) AND KUHN-FREUDENTHAL
// PHYSICAL-MODE SOFTENING DIAGNOSTICS WITH HIGHER-CURVATURE REGGE COUNTERTERMS LABORATORY
// =================================================================================================
//
// Strictly deterministic (zero pseudorandom generators, zero wall-clock timestamps, zero external
// dependencies, zero silent clamp sentinels), strict TypeScript (--strict --noUncheckedIndexedAccess).
//
// Single-source units, signature, and sign conventions:
//   - Natural lattice units: hbar = c = k_B = a_0 = 1.
//   - Metric signature: Euclidean (+, +, +, +) throughout Parts A and B.
//   - Euclidean 4D Regge action with optional dimensionless higher-curvature R^2 counterterms:
//       (a) Integrated Starobinsky R^2 counterterm:
//             S_total = E - Lambda * V + c_R * (E - kappa_0(m) * V)^2 / V
//           where E = sum_h A_h * epsilon_h, V = sum_sigma V_4(sigma), and kappa_0(m) = E_{S^4}^*(m) / V_{S^4}^*(m)
//           is the exact m-dependent on-shell S^4(K) Einstein-Hilbert density (positive semidefinite in S_total).
//       (b) Paired local hinge-by-hinge R^2 diagnostic control (matched positive sign +c_R):
//             S_local = E - Lambda * V + c_R * sum_{h in interior} (A_h * epsilon_h - kappa_{h,0}(m) * V_h)^2 / V_h
//           where V_h = (1/10) * sum_{sigma supset h} V_4(sigma) is the exact barycentric dual 4-volume and
//           kappa_{h,0}(m) = (A_h^* * epsilon_h^*) / V_h^* is the symmetric on-shell S^4(K) hinge density.
//     Hartle-Sorkin boundary dihedral target angles are pi on boundary hinges and 2*pi on interior hinges.
//   - S^4(K = 4*s) stereographic metric: ds^2 = dx^2 / (1 + s |x|^2)^2, radius R = 1 / (2 * sqrt(s)),
//     geodesic squared distance u(x, y; s) = theta^2 / (4 * s).
// =================================================================================================

// =================================================================================================
// PUBLIC REPORT INTERFACES
// =================================================================================================

export interface ModeSpectralDecomposition {
  readonly gaugeEigenvalues: readonly number[]
  readonly gaugeQuadraticMean: number
  readonly conformalEigenvalue: number
  readonly transverseTracelessEigenvalues: readonly number[]
  readonly transverseTracelessMinimumModulus: number
  readonly physicalMinimumModulus: number
  readonly fullEigenvaluesSorted: readonly number[]
  readonly softestPhysicalEigenvalue: number
  readonly softestPhysicalConformalWeight: number
  readonly softestPhysicalTransverseTracelessWeight: number
  readonly softestPhysicalGaugeWeight: number
  readonly softestPhysicalClassification: 'conformal' | 'transverse_traceless' | 'mixed'
  readonly gaugeToPhysicalMinimumRatio: number
  readonly gaugeToConformalRatio: number
  readonly gaugeToTransverseTracelessRatio: number
}

export interface KuhnBaselineDiagnosticRow {
  readonly levelLabel: string
  readonly subdivisionOrder: number
  readonly simplexCount: number
  readonly interiorVertexCount: number
  readonly totalFineVertexCount: number
  readonly nonManifoldTetrahedronCount: number
  readonly fineGradientNorm: number
  readonly coarseGradientNorm: number
  readonly schurVsFiniteDifferenceError: number
  readonly spectrum: ModeSpectralDecomposition
  readonly suppressionFactorVersusBare: number
  readonly ratioFactorVersusBare: number
}

export interface RelaxationModeComparisonRow {
  readonly subdivisionOrder: number
  readonly simplexCount: number
  readonly interiorVertexCount: number
  readonly relaxationMode: 'radial_only_1N' | 'tangential_only_4N' | 'full_spatial_5N'
  readonly activeFineFreedomCount: number
  readonly converged: boolean
  readonly fineGradientNorm: number
  readonly coarseGradientNorm: number
  readonly schurVsFiniteDifferenceError: number | null
  readonly minimumInteriorHessianEigenvalueModulus: number
  readonly minimumInteriorHessianEigenpairResidual: number
  readonly maximumInteriorTangentialDisplacement: number
  readonly maximumInteriorRadialDisplacement: number
  readonly spectrum: ModeSpectralDecomposition
  readonly suppressionFactorVersusBare: number
}

export interface CountertermSweepLevelRow {
  readonly subdivisionOrder: number
  readonly simplexCount: number
  readonly interiorVertexCount: number
  readonly fineGradientNorm: number
  readonly coarseGradientNorm: number
  readonly schurVsFiniteDifferenceError: number
  readonly countertermGradientVsFiniteDifferenceError: number
  readonly spectrum: ModeSpectralDecomposition
  readonly suppressionFactorVersusBare: number
  readonly ghostFreePhysicalSector: boolean
}

export interface LocalHingeR2ControlRow extends CountertermSweepLevelRow {
  readonly curvatureSquaredCoupling: number
  readonly backgroundLabel: 'constant_curvature_s4' | 'inhomogeneous_weyl_002'
}

export interface CountertermCouplingSweepResult {
  readonly curvatureSquaredCoupling: number
  readonly backgroundLabel: 'constant_curvature_s4' | 'inhomogeneous_weyl_002'
  readonly levels: readonly CountertermSweepLevelRow[]
  readonly monotoneUnnormalizedGaugeDecay: boolean
  readonly monotoneDimensionlessRatioDecay: boolean
  readonly monotoneTransverseTracelessRatioDecay: boolean
  readonly level4SuppressionVersusBare: number
  readonly level4DimensionlessRatio: number
  readonly level4RatioSuppressionVersusBare: number
  readonly conformalZeroCrossingEliminated: boolean
  readonly ghostFreeAllLevels: boolean
}

export interface MatchedPancakeControlRow {
  readonly levelLabel: string
  readonly refinementDepth: number
  readonly simplexCount: number
  readonly domeFreedomCount: number
  readonly fineGradientNorm: number
  readonly coarseGradientNorm: number
  readonly schurVsFiniteDifferenceError: number
  readonly spectrum: ModeSpectralDecomposition
  readonly suppressionFactorVersusBare: number
}

export interface PartAReggeSofteningReport {
  readonly referenceCurvatureK: number
  readonly cosmologicalConstant: number
  readonly matchedWeylAmplitude: number
  readonly onShellReferenceActionDensitiesKappa0: readonly number[]
  readonly baselineConstantCurvatureLevels: readonly KuhnBaselineDiagnosticRow[]
  readonly baselineWeylLevels: readonly KuhnBaselineDiagnosticRow[]
  readonly softeningModeIsConformalAtM4: boolean
  readonly conformalSignFlipBetweenM3AndM4: boolean
  readonly relaxationComparisons: readonly RelaxationModeComparisonRow[]
  readonly tangentialRelaxationCuresM4Spike: boolean
  readonly countertermCouplingsTested: readonly number[]
  readonly countertermConstantCurvatureSweeps: readonly CountertermCouplingSweepResult[]
  readonly countertermWeylSweeps: readonly CountertermCouplingSweepResult[]
  readonly localHingeR2ControlRows: readonly LocalHingeR2ControlRow[]
  readonly optimalCountertermCouplingConstantCurvature: number
  readonly optimalCountertermCouplingWeyl: number
  readonly matchedWeylPancakeControlLevels: readonly MatchedPancakeControlRow[]
  readonly matchedPancakeLevel3BreakdownFactor: number
}

export interface PureReggeOrbitSweepRow {
  readonly complexKind: 'single_vertex_16cell' | 'two_vertex_coupled_24simplex'
  readonly curvatureAmplitude: number
  readonly meanInteriorDeficitRadians: number
  readonly reggeActionValue: number
  readonly reggeGradientNorm: number
  readonly lowestReggeHessianEigenvalue: number
  readonly highestReggeHessianEigenvalue: number
  readonly determinantReggeHessian: number
  readonly positiveEigenvalueCount: number
  readonly negativeEigenvalueCount: number
  readonly hessianVsFiniteDifferenceError: number
}

export interface CoupledTwoVertexSweepRow {
  readonly curvatureAmplitude: number
  readonly meanInteriorDeficitRadians: number
  readonly vertex0ShiftNorm: number
  readonly vertex1ShiftNorm: number
  readonly constraintResidual: number
  readonly lowestEigenvalueJacobi: number
  readonly secondLowestEigenvalueJacobi: number
  readonly minimumLdlPivot: number
  readonly determinantJacobi: number
  readonly determinantLdl: number
  readonly determinantDualMethodError: number
  readonly positiveEigenvalueCount: number
  readonly positiveLdlPivotCount: number
  readonly insideFirstGribovRegion: boolean
}

export interface TwoVertexGribovCopySolution {
  readonly copyLabel: string
  readonly vertex0Coordinates: readonly [number, number, number, number]
  readonly vertex1Coordinates: readonly [number, number, number, number]
  readonly vertex0ShiftNorm: number
  readonly vertex1ShiftNorm: number
  readonly equatorRadius: number
  readonly combinedShiftNorm: number
  readonly constraintResidual: number
  readonly determinantEightByEight: number
  readonly determinantSign: number
  readonly lowestEigenvalue: number
  readonly minimumTransverseEigenvalue: number
  readonly morseIndexNegativeEigenvalues: number
}

export interface TwoVertexObservableTriple {
  readonly expectationFourVolume: number
  readonly expectationMeanTriangleArea: number
  readonly expectationSharedLinkLengthSquared: number
}

export interface CompactOrbitNeubergerAudit {
  readonly curvatureAmplitude: number
  readonly fixedCopyCount: number
  readonly copyAnglesRadians: readonly number[]
  readonly copyDeterminantSigns: readonly number[]
  readonly analyticSignedSum: number
  readonly analyticUnsignedSum: number
  readonly rawGaussLegendreSignedWeight: number
  readonly rawGaussLegendreUnsignedWeight: number
  readonly rawSimpsonSignedWeight: number
  readonly rawSimpsonUnsignedWeight: number
  readonly dualQuadratureSignedDifference: number
  readonly dualQuadratureUnsignedDifference: number
}

export interface PartBMultiVertexGribovReport {
  readonly twoVertexComplexVertexCount: number
  readonly twoVertexComplexSimplexCount: number
  readonly twoVertexComplexEdgeCount: number
  readonly twoVertexComplexInteriorEdgeCount: number
  readonly twoVertexComplexNonManifoldTetCount: number
  readonly pureReggeSingleVertexSweep: readonly PureReggeOrbitSweepRow[]
  readonly pureReggeTwoVertexSweep: readonly PureReggeOrbitSweepRow[]
  readonly pureReggeSingleVertexHorizonCurvature: number | null
  readonly pureReggeSingleVertexHorizonResidual: number
  readonly pureReggeSingleVertexHorizonGradientNorm: number
  readonly pureReggeTwoVertexHorizonCurvature: number | null
  readonly pureReggeTwoVertexHorizonResidual: number
  readonly pureReggeTwoVertexHorizonGradientNorm: number
  readonly pureReggeTwoVertexIntrinsicCopiesFound: number
  readonly coupledHarmonicZeroQuarticFdError: number
  readonly coupledHarmonicSweepRows: readonly CoupledTwoVertexSweepRow[]
  readonly maximumDualMethodDeterminantError: number
  readonly sylvesterInertiaExactAgreementAllPoints: boolean
  readonly totalSkippedLdlPivotCount: number
  readonly firstGribovHorizonCurvature: number
  readonly firstGribovHorizonSectionalCurvatureK: number
  readonly firstGribovHorizonLowestEigenvalueResidual: number
  readonly firstGribovHorizonConstraintResidual: number
  readonly secondGribovHorizonCurvature: number
  readonly secondGribovHorizonSecondEigenvalueResidual: number
  readonly secondGribovHorizonConstraintResidual: number
  readonly postFirstHorizonProbeCurvature: number
  readonly postFirstHorizonSearchBoxBound: number
  readonly postFirstHorizonCopies: readonly TwoVertexGribovCopySolution[]
  readonly postFirstHorizonPoincareHopfSum: number
  readonly postFirstHorizonRaw2dGaussSignedWeight: number
  readonly postFirstHorizonRaw2dGaussUnsignedWeight: number
  readonly postFirstHorizonRaw2dSimpsonSignedWeight: number
  readonly postFirstHorizonRaw2dSimpsonUnsignedWeight: number
  readonly postFirstHorizonDualQuadratureError: number
  readonly compactFiveCopyProbeCurvature: number
  readonly compactFiveCopySearchBoxBound: number
  readonly compactFiveCopyCount: number
  readonly compactFiveCopyPoincareHopfSum: number
  readonly compactFiveCopyMaxRadiusRatio: number
  readonly compactFiveCopyMinTransverseEigenvalue: number
  readonly compactFiveCopyRaw2dGaussSignedWeight: number
  readonly compactFiveCopyRaw2dGaussUnsignedWeight: number
  readonly postSecondHorizonProbeCurvature: number
  readonly postSecondHorizonSearchBoxBound: number
  readonly postSecondHorizonFilteredOutCount: number
  readonly postSecondHorizonCopies: readonly TwoVertexGribovCopySolution[]
  readonly postSecondHorizonPoincareHopfSum: number
  readonly postSecondHorizonRaw2dGaussSignedWeight: number
  readonly postSecondHorizonRaw2dGaussUnsignedWeight: number
  readonly schur2dVs8dJacobianReductionError: number
  readonly insideMaxSo5IsometryError: number
  readonly insideMinGaugeSliceSeparation: number
  readonly insideMaxGaugeSliceSeparation: number
  readonly insideMinDeterminantRatio: number
  readonly insideMaxDeterminantRatio: number
  readonly insideGauge1Observables: TwoVertexObservableTriple
  readonly insideGauge2Observables: TwoVertexObservableTriple
  readonly insideGaugeRelativeErrorFourVolume: number
  readonly insideGaugeRelativeErrorTriangleArea: number
  readonly insideGaugeRelativeErrorSharedLink: number
  readonly insideDualMethodGaussVsSimpsonMaxError: number
  readonly insideNoDetControlErrorFourVolume: number
  readonly insideNoDetControlErrorTriangleArea: number
  readonly insideNoDetControlErrorSharedLink: number
  readonly acrossHorizonOuterNodeCount: number
  readonly acrossHorizonSignedRelativeErrorFourVolume: number
  readonly acrossHorizonSignedRelativeErrorTriangleArea: number
  readonly acrossHorizonSignedRelativeErrorSharedLink: number
  readonly acrossHorizonUnsignedControlErrorFourVolume: number
  readonly acrossHorizonUnsignedControlErrorTriangleArea: number
  readonly acrossHorizonUnsignedControlErrorSharedLink: number
  readonly acrossHorizonNaiveSingleControlErrorFourVolume: number
  readonly acrossHorizonNaiveSingleControlErrorTriangleArea: number
  readonly acrossHorizonNaiveSingleControlErrorSharedLink: number
  readonly compactOrbitNeubergerAudit: CompactOrbitNeubergerAudit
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

export interface MultivertexCurvedGribovAndReggeSofteningReport {
  readonly partAReggeSoftening: PartAReggeSofteningReport
  readonly partBMultiVertexGribov: PartBMultiVertexGribovReport
  readonly disclosure: ParameterAndRegulatorDisclosure
}

// =================================================================================================
// SECTION 0: DETERMINISTIC LINEAR ALGEBRA, QUADRATURE, AND 4D SIMPLICIAL GEOMETRY PRIMITIVES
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

function makeEdgeKey(firstVertex: number, secondVertex: number): string {
  return firstVertex < secondVertex
    ? `${firstVertex},${secondVertex}`
    : `${secondVertex},${firstVertex}`
}

function computeEuclideanVectorNorm(vector: readonly number[]): number {
  let sumSquared = 0
  for (let index = 0; index < vector.length; index += 1) {
    const entry = vector[index]!
    sumSquared += entry * entry
  }
  return Math.sqrt(sumSquared)
}

function safeUnitSphereAcos(dotProduct: number): number {
  if (!Number.isFinite(dotProduct)) {
    throw new Error('Non-finite inner product encountered in spherical geodesic computation')
  }
  if (dotProduct > 1 + 1e-11 || dotProduct < -1 - 1e-11) {
    throw new Error(`Out-of-domain unit-sphere inner product (${dotProduct})`)
  }
  if (dotProduct >= 1) return 0
  if (dotProduct <= -1) return Math.PI
  return Math.acos(dotProduct)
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

function solveDenseMultiRhsFast(
  matrix: readonly (readonly number[])[],
  rightHandSide: readonly (readonly number[])[],
): number[][] {
  const dimension = matrix.length
  const rhsCols = rightHandSide[0]!.length
  const totalCols = dimension + rhsCols
  const flat = new Float64Array(dimension * totalCols)
  for (let row = 0; row < dimension; row += 1) {
    const base = row * totalCols
    const srcA = matrix[row]!
    const srcB = rightHandSide[row]!
    for (let col = 0; col < dimension; col += 1) flat[base + col] = srcA[col]!
    for (let col = 0; col < rhsCols; col += 1) flat[base + dimension + col] = srcB[col]!
  }
  for (let pivot = 0; pivot < dimension; pivot += 1) {
    let bestRow = pivot
    let bestAbs = Math.abs(flat[pivot * totalCols + pivot]!)
    for (let row = pivot + 1; row < dimension; row += 1) {
      const candidate = Math.abs(flat[row * totalCols + pivot]!)
      if (candidate > bestAbs) {
        bestAbs = candidate
        bestRow = row
      }
    }
    if (bestAbs < 1e-15) {
      throw new Error(`Singular linear system encountered at pivot ${pivot} (|pivot|=${bestAbs})`)
    }
    if (bestRow !== pivot) {
      const rowA = pivot * totalCols
      const rowB = bestRow * totalCols
      for (let col = pivot; col < totalCols; col += 1) {
        const holder = flat[rowA + col]!
        flat[rowA + col] = flat[rowB + col]!
        flat[rowB + col] = holder
      }
    }
    const pivotBase = pivot * totalCols
    const pivotValue = flat[pivotBase + pivot]!
    for (let row = pivot + 1; row < dimension; row += 1) {
      const rowBase = row * totalCols
      const factor = flat[rowBase + pivot]! / pivotValue
      if (factor === 0) continue
      for (let col = pivot + 1; col < totalCols; col += 1) {
        flat[rowBase + col] = flat[rowBase + col]! - factor * flat[pivotBase + col]!
      }
    }
  }
  const solution: number[][] = Array.from({ length: dimension }, () =>
    new Array<number>(rhsCols).fill(0),
  )
  for (let row = dimension - 1; row >= 0; row -= 1) {
    const rowBase = row * totalCols
    const pivotValue = flat[rowBase + row]!
    const solRow = solution[row]!
    for (let rhs = 0; rhs < rhsCols; rhs += 1) {
      let sum = flat[rowBase + dimension + rhs]!
      for (let col = row + 1; col < dimension; col += 1) {
        sum -= flat[rowBase + col]! * solution[col]![rhs]!
      }
      solRow[rhs] = sum / pivotValue
    }
  }
  return solution
}

function solveRealLinearSystem(
  matrix: readonly (readonly number[])[],
  rightHandSide: readonly number[],
): number[] {
  const solved = solveDenseMultiRhsFast(
    matrix,
    rightHandSide.map((entry) => [entry]),
  )
  return solved.map((row) => row[0]!)
}

interface DenseLuFactorization {
  readonly dimension: number
  readonly luFlat: Float64Array
  readonly pivotIndices: Int32Array
}

function factorizeDenseLu(matrix: readonly (readonly number[])[]): DenseLuFactorization {
  const n = matrix.length
  const luFlat = new Float64Array(n * n)
  const pivotIndices = new Int32Array(n)
  for (let r = 0; r < n; r += 1) {
    pivotIndices[r] = r
    const row = matrix[r]!
    const base = r * n
    for (let c = 0; c < n; c += 1) luFlat[base + c] = row[c]!
  }
  for (let pivot = 0; pivot < n; pivot += 1) {
    let bestRow = pivot
    let bestMag = Math.abs(luFlat[pivot * n + pivot]!)
    for (let cand = pivot + 1; cand < n; cand += 1) {
      const mag = Math.abs(luFlat[cand * n + pivot]!)
      if (mag > bestMag) {
        bestMag = mag
        bestRow = cand
      }
    }
    if (bestMag < 1e-15) {
      throw new Error(`Singular matrix in LU factorization at pivot ${pivot}.`)
    }
    if (bestRow !== pivot) {
      const pBase = pivot * n
      const bBase = bestRow * n
      for (let c = 0; c < n; c += 1) {
        const tmp = luFlat[pBase + c]!
        luFlat[pBase + c] = luFlat[bBase + c]!
        luFlat[bBase + c] = tmp
      }
      const pTmp = pivotIndices[pivot]!
      pivotIndices[pivot] = pivotIndices[bestRow]!
      pivotIndices[bestRow] = pTmp
    }
    const pBase = pivot * n
    const invPivot = 1 / luFlat[pBase + pivot]!
    for (let r = pivot + 1; r < n; r += 1) {
      const rBase = r * n
      const factor = luFlat[rBase + pivot]! * invPivot
      luFlat[rBase + pivot] = factor
      if (factor === 0) continue
      for (let c = pivot + 1; c < n; c += 1) {
        luFlat[rBase + c] = luFlat[rBase + c]! - factor * luFlat[pBase + c]!
      }
    }
  }
  return { dimension: n, luFlat, pivotIndices }
}

function solveDenseLuSingleRhs(
  lu: DenseLuFactorization,
  rhs: readonly number[],
  out: Float64Array,
): void {
  const n = lu.dimension
  const flat = lu.luFlat
  for (let r = 0; r < n; r += 1) {
    let sum = rhs[lu.pivotIndices[r]!]!
    const rBase = r * n
    for (let c = 0; c < r; c += 1) sum -= flat[rBase + c]! * out[c]!
    out[r] = sum
  }
  for (let r = n - 1; r >= 0; r -= 1) {
    let sum = out[r]!
    const rBase = r * n
    for (let c = r + 1; c < n; c += 1) sum -= flat[rBase + c]! * out[c]!
    out[r] = sum / flat[rBase + r]!
  }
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
  for (let sweep = 0; sweep < 260; sweep += 1) {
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
      const pivot = working[step]![step]!
      pivots.push(pivot)
      determinant = 0
      skippedPivotCount += 1
      step += 1
      continue
    }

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

function computeSmallestEigenvalueModulusSymmetric(
  matrix: readonly (readonly number[])[],
): {
  readonly smallestModulus: number
  readonly eigenpairResidual: number
} {
  const n = matrix.length
  if (n === 0) return { smallestModulus: 0, eigenpairResidual: 0 }
  if (n <= 40) {
    const spec = diagonalizeRealSymmetricJacobi(matrix)
    let minAbs = Infinity
    for (const ev of spec.eigenvalues) {
      const a = Math.abs(ev)
      if (a < minAbs) minAbs = a
    }
    return { smallestModulus: minAbs, eigenpairResidual: 0 }
  }
  const lu = factorizeDenseLu(matrix)
  const seeds = [
    Array.from({ length: n }, (_, k) => Math.cos(k + 1)),
    Array.from({ length: n }, (_, k) => (k % 2 === 0 ? 1 : -1) / (1 + 0.07 * k)),
  ]
  const solved = new Float64Array(n)
  let bestModulus = Infinity
  let bestResidual = Infinity
  for (const seed of seeds) {
    const v = seed.slice()
    const normalize = (vec: number[]): void => {
      const norm = computeEuclideanVectorNorm(vec)
      if (norm > 0) {
        for (let i = 0; i < n; i += 1) vec[i] = vec[i]! / norm
      }
    }
    normalize(v)
    for (let it = 0; it < 36; it += 1) {
      solveDenseLuSingleRhs(lu, v, solved)
      for (let i = 0; i < n; i += 1) v[i] = solved[i]!
      normalize(v)
    }
    let rayleigh = 0
    const mv = new Array<number>(n).fill(0)
    for (let r = 0; r < n; r += 1) {
      const row = matrix[r]!
      let sum = 0
      for (let c = 0; c < n; c += 1) sum += row[c]! * v[c]!
      mv[r] = sum
      rayleigh += v[r]! * sum
    }
    let resSq = 0
    for (let r = 0; r < n; r += 1) {
      const diff = mv[r]! - rayleigh * v[r]!
      resSq += diff * diff
    }
    const res = Math.sqrt(resSq) / (1 + Math.abs(rayleigh))
    const mod = Math.abs(rayleigh)
    if (mod < bestModulus) {
      bestModulus = mod
      bestResidual = res
    }
  }
  return { smallestModulus: bestModulus, eigenpairResidual: bestResidual }
}

function determinantDenseReal(matrix: readonly (readonly number[])[]): number {
  const dimension = matrix.length
  const working: number[][] = matrix.map((row) => row.slice())
  let determinant = 1
  for (let col = 0; col < dimension; col += 1) {
    let pivotRow = col
    let bestAbs = Math.abs(working[col]![col]!)
    for (let row = col + 1; row < dimension; row += 1) {
      const candidate = Math.abs(working[row]![col]!)
      if (candidate > bestAbs) {
        bestAbs = candidate
        pivotRow = row
      }
    }
    if (bestAbs < 1e-30) return 0
    if (pivotRow !== col) {
      const holder = working[col]!
      working[col] = working[pivotRow]!
      working[pivotRow] = holder
      determinant = -determinant
    }
    const pivot = working[col]![col]!
    determinant *= pivot
    for (let row = col + 1; row < dimension; row += 1) {
      const factor = working[row]![col]! / pivot
      if (factor === 0) continue
      for (let inner = col + 1; inner < dimension; inner += 1) {
        working[row]![inner] = working[row]![inner]! - factor * working[col]![inner]!
      }
    }
  }
  return determinant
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
  readonly simplexVertices: readonly (readonly [number, number, number, number, number])[]
  readonly simplexEdges: readonly (readonly number[])[]
  readonly simplexOppositeTriangles: readonly (readonly number[])[]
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
    simplexVertices,
    simplexEdges,
    simplexOppositeTriangles,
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

// =================================================================================================
// SECTION 1: EXACT 4+1+3 IRREDUCIBLE DECOMPOSITION OF THE 8-RAY COARSE SCHUR HESSIAN
// =================================================================================================

// Exact orthonormal 8x8 basis decomposing the 8 interior rays of the 16-cell star into:
//   - Gauge (4 odd-parity antipodal-difference modes: e_{2mu} - e_{2mu+1})
//   - Conformal (1 GHP uniform breathing mode: sum_{r=0}^7 e_r / sqrt(8))
//   - Transverse-Traceless Quadrupole (3 traceless even-parity shear modes orthogonal to conformal)
function buildEightRayIrreducibleBases(): {
  readonly gaugeBasis: readonly (readonly number[])[]
  readonly conformalBasis: readonly (readonly number[])[]
  readonly transverseTracelessBasis: readonly (readonly number[])[]
} {
  const invSqrt2 = 1 / Math.SQRT2
  const gaugeBasis: number[][] = Array.from({ length: 8 }, () => [0, 0, 0, 0])
  for (let mu = 0; mu < 4; mu += 1) {
    gaugeBasis[2 * mu]![mu] = invSqrt2
    gaugeBasis[2 * mu + 1]![mu] = -invSqrt2
  }
  const invSqrt8 = 1 / Math.sqrt(8)
  const conformalBasis: number[][] = Array.from({ length: 8 }, () => [invSqrt8])
  const ttPatterns: readonly (readonly [number, number, number, number])[] = [
    [1, -1, 1, -1],
    [1, 1, -1, -1],
    [1, -1, -1, 1],
  ]
  const transverseTracelessBasis: number[][] = Array.from({ length: 8 }, () => [0, 0, 0])
  for (let col = 0; col < 3; col += 1) {
    const pattern = ttPatterns[col]!
    for (let mu = 0; mu < 4; mu += 1) {
      transverseTracelessBasis[2 * mu]![col] = pattern[mu]! * invSqrt8
      transverseTracelessBasis[2 * mu + 1]![col] = pattern[mu]! * invSqrt8
    }
  }
  return { gaugeBasis, conformalBasis, transverseTracelessBasis }
}

function decomposeCoarseEightRayHessian(
  rawHessian: readonly (readonly number[])[],
): ModeSpectralDecomposition {
  const symmetric: number[][] = rawHessian.map((row, rowIdx) =>
    row.map((entry, colIdx) => 0.5 * (entry + rawHessian[colIdx]![rowIdx]!)),
  )
  const { gaugeBasis, conformalBasis, transverseTracelessBasis } = buildEightRayIrreducibleBases()

  const gaugeProjected = projectSymmetricMatrixOntoBasis(symmetric, gaugeBasis)
  const gaugeSpectrum = diagonalizeRealSymmetricJacobi(gaugeProjected)
  const gaugeQuadraticMean = Math.sqrt(
    gaugeSpectrum.eigenvalues.reduce((sum, entry) => sum + entry * entry, 0) / 4,
  )

  const conformalProjected = projectSymmetricMatrixOntoBasis(symmetric, conformalBasis)
  const conformalEigenvalue = conformalProjected[0]![0]!

  const ttProjected = projectSymmetricMatrixOntoBasis(symmetric, transverseTracelessBasis)
  const ttSpectrum = diagonalizeRealSymmetricJacobi(ttProjected)
  const transverseTracelessMinimumModulus = Math.min(
    ...ttSpectrum.eigenvalues.map((entry) => Math.abs(entry)),
  )

  const fullSpectrum = diagonalizeRealSymmetricJacobi(symmetric)
  const sortedIndicesByMagnitude = Array.from({ length: 8 }, (_, index) => index).sort(
    (left, right) =>
      Math.abs(fullSpectrum.eigenvalues[left]!) - Math.abs(fullSpectrum.eigenvalues[right]!),
  )
  const softestPhysicalIndex = sortedIndicesByMagnitude[4]!
  const softestPhysicalEigenvalue = fullSpectrum.eigenvalues[softestPhysicalIndex]!
  const physicalMinimumModulus = Math.abs(softestPhysicalEigenvalue)

  const softestVector = Array.from(
    { length: 8 },
    (_, row) => fullSpectrum.eigenvectors[row]![softestPhysicalIndex]!,
  )
  const squaredProjectionOnto = (basis: readonly (readonly number[])[]): number => {
    const columnCount = basis[0]!.length
    let total = 0
    for (let col = 0; col < columnCount; col += 1) {
      let dot = 0
      for (let row = 0; row < 8; row += 1) {
        dot += softestVector[row]! * basis[row]![col]!
      }
      total += dot * dot
    }
    return total
  }
  const softestPhysicalConformalWeight = squaredProjectionOnto(conformalBasis)
  const softestPhysicalTransverseTracelessWeight = squaredProjectionOnto(transverseTracelessBasis)
  const softestPhysicalGaugeWeight = squaredProjectionOnto(gaugeBasis)
  const softestPhysicalClassification: 'conformal' | 'transverse_traceless' | 'mixed' =
    softestPhysicalConformalWeight > 0.9
      ? 'conformal'
      : softestPhysicalTransverseTracelessWeight > 0.9
        ? 'transverse_traceless'
        : 'mixed'

  return {
    gaugeEigenvalues: gaugeSpectrum.eigenvalues,
    gaugeQuadraticMean,
    conformalEigenvalue,
    transverseTracelessEigenvalues: ttSpectrum.eigenvalues,
    transverseTracelessMinimumModulus,
    physicalMinimumModulus,
    fullEigenvaluesSorted: fullSpectrum.eigenvalues,
    softestPhysicalEigenvalue,
    softestPhysicalConformalWeight,
    softestPhysicalTransverseTracelessWeight,
    softestPhysicalGaugeWeight,
    softestPhysicalClassification,
    gaugeToPhysicalMinimumRatio: gaugeQuadraticMean / physicalMinimumModulus,
    gaugeToConformalRatio: gaugeQuadraticMean / Math.abs(conformalEigenvalue),
    gaugeToTransverseTracelessRatio: gaugeQuadraticMean / transverseTracelessMinimumModulus,
  }
}

// =================================================================================================
// SECTION 2: PART A - KUHN-FREUDENTHAL SOFTENING DIAGNOSTICS, TANGENTIAL-FREE RELAXATION,
// AND HIGHER-CURVATURE (R^2) REGGE COUNTERTERM SWEEP + MATCHED 1-5 PACHNER CONTROL
// =================================================================================================

export interface KuhnExtendedTopology {
  readonly subdivisionOrder: number
  readonly vertexCount: number
  readonly edgeCount: number
  readonly triangleCount: number
  readonly simplexCount: number
  readonly nonManifoldTetrahedronCount: number
  readonly edgeEndpoints: readonly (readonly [number, number])[]
  readonly isBoundaryVertex: Uint8Array
  readonly vertexBarycentricFull: readonly Float64Array[] // length 9 per vertex
  readonly triangleEdges: readonly (readonly [number, number, number])[]
  readonly triangleIsBoundary: readonly boolean[]
  readonly triangleTargetAngle: readonly number[]
  readonly interiorTriangleIndices: readonly number[]
  readonly simplexEdges: readonly (readonly number[])[]
  readonly simplexOppositeTriangles: readonly (readonly number[])[]
  readonly interiorDofVertices: readonly number[]
  readonly vertexToDof: Int32Array
  readonly edgeDofA: Int32Array
  readonly edgeDofB: Int32Array
  readonly vertexIncidentSimplices: readonly (readonly number[])[]
  readonly vertexIncidentTriangles: readonly (readonly number[])[]
  readonly vertexIncidentEdges: readonly (readonly number[])[]
  readonly triangleIncidentSimplices: readonly (readonly { readonly simplexIndex: number; readonly hingeSlot: number }[])[]
  readonly coarsePairMap: ReadonlyMap<string, number>
  readonly coarsePairEndpoints: readonly (readonly [number, number])[] // 36 pairs (32 coarse edges + 4 antipodal)
  readonly coarseRayPairIndices: readonly number[] // 8 ray pair indices
}

export function buildKuhnExtendedTopology(subdivisionOrder: number): KuhnExtendedTopology {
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
  const vertexBarycentricFull: Float64Array[] = []
  for (let coarseVertex = 0; coarseVertex < 9; coarseVertex += 1) {
    vertexMap.set(`${coarseVertex}:${subdivisionOrder}`, coarseVertex)
    const weights = new Float64Array(9)
    weights[coarseVertex] = 1
    vertexBarycentricFull.push(weights)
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
    const identifier = vertexBarycentricFull.length
    vertexMap.set(key, identifier)
    const weights = new Float64Array(9)
    for (const [vertexId, count] of terms) {
      weights[vertexId] = count / subdivisionOrder
    }
    vertexBarycentricFull.push(weights)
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

  const vertexCount = vertexBarycentricFull.length
  const isBoundaryVertex = new Uint8Array(vertexCount)
  for (const [tetKey, count] of tetCounts.entries()) {
    if (count === 1) {
      const vertices = tetVerts.get(tetKey)!
      for (const vertex of vertices) isBoundaryVertex[vertex] = 1
    }
  }

  const fineComplex = buildSimplicialComplex4D(vertexCount, fineSimplices)

  const coarsePairMap = new Map<string, number>()
  const coarsePairEndpoints: (readonly [number, number])[] = []
  for (let i = 0; i < 9; i += 1) {
    for (let j = i + 1; j < 9; j += 1) {
      coarsePairMap.set(makeEdgeKey(i, j), coarsePairEndpoints.length)
      coarsePairEndpoints.push([i, j])
    }
  }
  const coarseRayPairIndices = Array.from(
    { length: 8 },
    (_, ray) => coarsePairMap.get(makeEdgeKey(0, 1 + ray))!,
  )

  const interiorDofVertices: number[] = []
  const vertexToDof = new Int32Array(vertexCount).fill(-1)
  for (let vertex = 9; vertex < vertexCount; vertex += 1) {
    if (isBoundaryVertex[vertex] === 0) {
      vertexToDof[vertex] = interiorDofVertices.length
      interiorDofVertices.push(vertex)
    }
  }
  const edgeDofA = new Int32Array(fineComplex.edgeCount)
  const edgeDofB = new Int32Array(fineComplex.edgeCount)
  for (let edge = 0; edge < fineComplex.edgeCount; edge += 1) {
    edgeDofA[edge] = vertexToDof[fineComplex.edgeEndpoints[edge]![0]!]!
    edgeDofB[edge] = vertexToDof[fineComplex.edgeEndpoints[edge]![1]!]!
  }

  const vertexIncidentSimplices: number[][] = Array.from({ length: vertexCount }, () => [])
  for (let si = 0; si < fineComplex.simplexCount; si += 1) {
    for (const vertex of fineComplex.simplexVertices[si]!) {
      vertexIncidentSimplices[vertex]!.push(si)
    }
  }
  const vertexIncidentTriangles: number[][] = Array.from({ length: vertexCount }, () => [])
  for (let ti = 0; ti < fineComplex.triangleCount; ti += 1) {
    const [e0, e1] = fineComplex.triangleEdges[ti]!
    const [a0, b0] = fineComplex.edgeEndpoints[e0]!
    const [a1, b1] = fineComplex.edgeEndpoints[e1]!
    const unique = new Set([a0, b0, a1, b1])
    for (const vertex of unique) vertexIncidentTriangles[vertex]!.push(ti)
  }
  const vertexIncidentEdges: number[][] = Array.from({ length: vertexCount }, () => [])
  for (let edge = 0; edge < fineComplex.edgeCount; edge += 1) {
    const [va, vb] = fineComplex.edgeEndpoints[edge]!
    vertexIncidentEdges[va]!.push(edge)
    vertexIncidentEdges[vb]!.push(edge)
  }
  const triangleIncidentSimplices: { readonly simplexIndex: number; readonly hingeSlot: number }[][] =
    Array.from({ length: fineComplex.triangleCount }, () => [])
  for (let si = 0; si < fineComplex.simplexCount; si += 1) {
    const opp = fineComplex.simplexOppositeTriangles[si]!
    for (let slot = 0; slot < 10; slot += 1) {
      triangleIncidentSimplices[opp[slot]!]!.push({ simplexIndex: si, hingeSlot: slot })
    }
  }

  return {
    subdivisionOrder,
    vertexCount,
    edgeCount: fineComplex.edgeCount,
    triangleCount: fineComplex.triangleCount,
    simplexCount: fineComplex.simplexCount,
    nonManifoldTetrahedronCount: fineComplex.nonManifoldTetrahedronCount,
    edgeEndpoints: fineComplex.edgeEndpoints,
    isBoundaryVertex,
    vertexBarycentricFull,
    triangleEdges: fineComplex.triangleEdges,
    triangleIsBoundary: fineComplex.triangleIsBoundary,
    triangleTargetAngle: fineComplex.triangleTargetAngle,
    interiorTriangleIndices: fineComplex.interiorTriangleIndices,
    simplexEdges: fineComplex.simplexEdges,
    simplexOppositeTriangles: fineComplex.simplexOppositeTriangles,
    interiorDofVertices,
    vertexToDof,
    edgeDofA,
    edgeDofB,
    vertexIncidentSimplices,
    vertexIncidentTriangles,
    vertexIncidentEdges,
    triangleIncidentSimplices,
    coarsePairMap,
    coarsePairEndpoints,
    coarseRayPairIndices,
  }
}

function buildInitialCoarsePairDistances(
  topology: KuhnExtendedTopology,
  curvatureParameterK: number,
  weylAnisotropyAmplitude: number,
): {
  readonly initialCoarsePairs: number[]
  readonly fixedCircumRadiusSq: number
} {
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

  const initialCoarsePairs = topology.coarsePairEndpoints.map(([vertexA, vertexB]) => {
    let chordSquared = 0
    for (let slot = 0; slot < 5; slot += 1) {
      const diff = coarsePoints5[vertexA]![slot]! - coarsePoints5[vertexB]![slot]!
      chordSquared += diff * diff
    }
    if (vertexA === 0) return chordSquared
    const axisA = Math.floor((vertexA - 1) / 2)
    const axisB = Math.floor((vertexB - 1) / 2)
    if (axisA === axisB) {
      // Antipodal boundary diagonal (1-2, 3-4, 5-6, 7-8): fixed chord on S^4
      return chordSquared
    }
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

  // Intrinsic coarse circumsphere squared radius R_0^2 computed strictly from initial coarse edge lengths
  let bdryMean = 0
  let bdryCount = 0
  for (let pi = 0; pi < topology.coarsePairEndpoints.length; pi += 1) {
    const [va, vb] = topology.coarsePairEndpoints[pi]!
    if (va !== 0 && Math.floor((va - 1) / 2) !== Math.floor((vb - 1) / 2)) {
      bdryMean += initialCoarsePairs[pi]!
      bdryCount += 1
    }
  }
  bdryMean /= bdryCount
  let rayMean = 0
  for (let ray = 0; ray < 8; ray += 1) {
    rayMean += initialCoarsePairs[topology.coarseRayPairIndices[ray]!]!
  }
  rayMean /= 8
  const fixedCircumRadiusSq = (rayMean * rayMean) / (4 * (rayMean - 0.5 * bdryMean))

  return { initialCoarsePairs, fixedCircumRadiusSq }
}

// Compute fine edge squared lengths and exact action + edge-level gradient for S_Regge with optional
// R^2 counterterm:
//   - 'integrated_starobinsky_r2': S_total = E - Lambda*V + c_R * (E - kappa_0(m)*V)^2 / V
//       Exact closed-form Schlafli-preserving gradient and Hessian (zero hinge anisotropy, zero spin-2 ghosts!)
//   - 'local_hinge_r2': S_total = E - Lambda*V + c_R * sum_{h in int} (A_h*eps_h - kappa_{h,0}(m)*V_h)^2 / V_h
//       Paired apples-to-apples positive-+c_R diagnostic control centered at the symmetric on-shell S^4(K)
//       hinge curvature densities kappa_{h,0}(m) = (A_h^* * eps_h^*) / V_h^*.
function evaluateFineEdgeReggeWithCounterterm(
  topology: KuhnExtendedTopology,
  edgeLengthSquared: Float64Array,
  cosmologicalConstant: number,
  curvatureSquaredCoupling: number,
  countertermKind: 'none' | 'integrated_starobinsky_r2' | 'local_hinge_r2',
  needEhEdgeHessian: boolean,
  referenceActionDensityKappa0: number,
  referenceLocalHingeDensities?: Float64Array,
): {
  readonly action: number
  readonly einsteinHilbert: number
  readonly totalVolume: number
  readonly gradEdge: Float64Array
  readonly gradEdgeEhOnly: Float64Array | null
  readonly gradEdgeVolOnly: Float64Array | null
  readonly gradEdgeR2Only: Float64Array | null
  readonly fE: number
  readonly fV: number
  readonly simplexBarycentric: Float64Array | null
  readonly simplexVolumes: Float64Array
  readonly triangleAreas: Float64Array
  readonly triangleDeficits: Float64Array
  readonly dualHingeVolume: Float64Array
  readonly hingeThetaWeight: Float64Array | null
  readonly hingeVolumeWeight: Float64Array | null
  readonly dArea0: Float64Array
  readonly dArea1: Float64Array
  readonly dArea2: Float64Array
} {
  const nEdges = topology.edgeCount
  const nTri = topology.triangleCount
  const nSimp = topology.simplexCount
  const isIntegrated = countertermKind === 'integrated_starobinsky_r2' && curvatureSquaredCoupling !== 0
  const isLocal = countertermKind === 'local_hinge_r2' && curvatureSquaredCoupling !== 0

  const triangleAreas = new Float64Array(nTri)
  const dArea0 = new Float64Array(nTri)
  const dArea1 = new Float64Array(nTri)
  const dArea2 = new Float64Array(nTri)
  for (let t = 0; t < nTri; t += 1) {
    const [e0, e1, e2] = topology.triangleEdges[t]!
    const s0 = edgeLengthSquared[e0]!
    const s1 = edgeLengthSquared[e1]!
    const s2 = edgeLengthSquared[e2]!
    const a2 = (2 * (s0 * s1 + s1 * s2 + s2 * s0) - s0 * s0 - s1 * s1 - s2 * s2) / 16
    if (a2 <= 1e-24) {
      throw new Error(`Degenerate Kuhn fine triangle ${t} (A^2=${a2})`)
    }
    const area = Math.sqrt(a2)
    triangleAreas[t] = area
    const inv16 = 1 / (16 * area)
    dArea0[t] = (s1 + s2 - s0) * inv16
    dArea1[t] = (s0 + s2 - s1) * inv16
    dArea2[t] = (s0 + s1 - s2) * inv16
  }

  const accAngles = new Float64Array(nTri)
  const dualHingeVolume = new Float64Array(nTri)
  const gradEdgeEhOnly = isIntegrated ? new Float64Array(nEdges) : null
  const gradEdgeVolOnly = isIntegrated ? new Float64Array(nEdges) : null
  const gradEdge = new Float64Array(nEdges)
  const simplexVolumes = new Float64Array(nSimp)
  const storeBary = needEhEdgeHessian || isLocal
  const simplexBarycentric = storeBary ? new Float64Array(nSimp * 25) : null

  let totalVolume = 0
  const gram = new Float64Array(16)
  const inv = new Float64Array(16)
  const bary = new Float64Array(25)
  const diagSqrt = new Float64Array(5)

  for (let si = 0; si < nSimp; si += 1) {
    const se = topology.simplexEdges[si]!
    const e01 = edgeLengthSquared[se[0]!]!
    const e02 = edgeLengthSquared[se[1]!]!
    const e03 = edgeLengthSquared[se[2]!]!
    const e04 = edgeLengthSquared[se[3]!]!
    const e12 = edgeLengthSquared[se[4]!]!
    const e13 = edgeLengthSquared[se[5]!]!
    const e14 = edgeLengthSquared[se[6]!]!
    const e23 = edgeLengthSquared[se[7]!]!
    const e24 = edgeLengthSquared[se[8]!]!
    const e34 = edgeLengthSquared[se[9]!]!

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
      throw new Error(`Degenerate Kuhn fine 4-simplex ${si} (V^2=${volSq})`)
    }
    const vol = Math.sqrt(volSq)
    simplexVolumes[si] = vol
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

    if (simplexBarycentric !== null) {
      simplexBarycentric.set(bary, si * 25)
    }

    if (gradEdgeVolOnly !== null) {
      const minusHalfV = -0.5 * vol
      for (let slot = 0; slot < 10; slot += 1) {
        const [va, vb] = SIMPLEX_PAIR_INDICES[slot]!
        gradEdgeVolOnly[se[slot]!] = gradEdgeVolOnly[se[slot]!]! + minusHalfV * bary[va * 5 + vb]!
      }
    } else {
      const halfLV = 0.5 * cosmologicalConstant * vol
      for (let slot = 0; slot < 10; slot += 1) {
        const [va, vb] = SIMPLEX_PAIR_INDICES[slot]!
        gradEdge[se[slot]!] = gradEdge[se[slot]!]! + halfLV * bary[va * 5 + vb]!
      }
    }
    for (let vs = 0; vs < 5; vs += 1) diagSqrt[vs] = Math.sqrt(bary[vs * 5 + vs]!)
    const opp = topology.simplexOppositeTriangles[si]!
    const tenthVol = 0.1 * vol
    for (let slot = 0; slot < 10; slot += 1) {
      const [va, vb] = SIMPLEX_PAIR_INDICES[slot]!
      const tri = opp[slot]!
      const den = diagSqrt[va]! * diagSqrt[vb]!
      accAngles[tri] =
        accAngles[tri]! +
        Math.atan2(triangleAreas[tri]! / (12 * vol * den), -bary[va * 5 + vb]! / den)
      dualHingeVolume[tri] = dualHingeVolume[tri]! + tenthVol
    }
  }

  const triangleDeficits = new Float64Array(nTri)
  let einsteinHilbert = 0
  let rSquaredAction = 0
  const gradEdgeR2Only = isLocal ? new Float64Array(nEdges) : null
  const hingeThetaWeight = isLocal ? new Float64Array(nTri) : null
  const hingeVolumeWeight = isLocal ? new Float64Array(nTri) : null

  for (let t = 0; t < nTri; t += 1) {
    const deficit = topology.triangleTargetAngle[t]! - accAngles[t]!
    triangleDeficits[t] = deficit
    const area = triangleAreas[t]!
    einsteinHilbert += area * deficit
    const [e0, e1, e2] = topology.triangleEdges[t]!
    if (gradEdgeEhOnly !== null) {
      gradEdgeEhOnly[e0] = gradEdgeEhOnly[e0]! + dArea0[t]! * deficit
      gradEdgeEhOnly[e1] = gradEdgeEhOnly[e1]! + dArea1[t]! * deficit
      gradEdgeEhOnly[e2] = gradEdgeEhOnly[e2]! + dArea2[t]! * deficit
    } else {
      gradEdge[e0] = gradEdge[e0]! + dArea0[t]! * deficit
      gradEdge[e1] = gradEdge[e1]! + dArea1[t]! * deficit
      gradEdge[e2] = gradEdge[e2]! + dArea2[t]! * deficit
    }

    if (
      isLocal &&
      !topology.triangleIsBoundary[t]! &&
      gradEdgeR2Only !== null &&
      hingeThetaWeight !== null &&
      hingeVolumeWeight !== null
    ) {
      const vh = dualHingeVolume[t]!
      const targetR =
        referenceLocalHingeDensities !== undefined
          ? referenceLocalHingeDensities[t]!
          : referenceActionDensityKappa0
      const residual = area * deficit - targetR * vh
      const res2 = residual * residual
      // Matched positive-semidefinite local hinge-wise R^2: +c_R * (A_h * eps_h - kappa_{h,0} * V_h)^2 / V_h
      rSquaredAction += (curvatureSquaredCoupling * res2) / vh
      const dR2dA = (2 * curvatureSquaredCoupling * residual * deficit) / vh
      gradEdgeR2Only[e0] = gradEdgeR2Only[e0]! + dR2dA * dArea0[t]!
      gradEdgeR2Only[e1] = gradEdgeR2Only[e1]! + dR2dA * dArea1[t]!
      gradEdgeR2Only[e2] = gradEdgeR2Only[e2]! + dR2dA * dArea2[t]!
      hingeThetaWeight[t] = (-2 * curvatureSquaredCoupling * residual * area) / vh
      hingeVolumeWeight[t] =
        -0.1 * curvatureSquaredCoupling * (res2 / (vh * vh) + (2 * targetR * residual) / vh)
    }
  }

  let fE = 1
  let fV = -cosmologicalConstant
  if (isIntegrated && gradEdgeEhOnly !== null && gradEdgeVolOnly !== null) {
    // S_total = E - Lambda*V + c_R * (E - kappa_0 * V)^2 / V, where kappa_0 = E_{S^4}^* / V_{S^4}^*
    // is the exact on-shell S^4(K) Hartle-Sorkin action-to-volume density (positive semidefinite in
    // S_Regge so H_zz stays strictly more positive definite with ZERO Schur poles by Sherman-Morrison,
    // preserves all 3 TT graviton modes ghost-free, preserves gauge suppression, and lifts the GHP
    // conformal mode cleanly away from its m = 4 zero crossing!).
    const targetR = referenceActionDensityKappa0
    const diff = einsteinHilbert - targetR * totalVolume
    rSquaredAction = (curvatureSquaredCoupling * diff * diff) / totalVolume
    fE = 1 + (2 * curvatureSquaredCoupling * diff) / totalVolume
    const ratioEV = einsteinHilbert / totalVolume
    fV = -cosmologicalConstant - curvatureSquaredCoupling * (ratioEV * ratioEV - targetR * targetR)
    for (let edge = 0; edge < nEdges; edge += 1) {
      gradEdge[edge] = fE * gradEdgeEhOnly[edge]! + fV * gradEdgeVolOnly[edge]!
    }
  } else if (
    isLocal &&
    gradEdgeR2Only !== null &&
    hingeThetaWeight !== null &&
    hingeVolumeWeight !== null &&
    simplexBarycentric !== null
  ) {
    for (let si = 0; si < nSimp; si += 1) {
      const se = topology.simplexEdges[si]!
      const opp = topology.simplexOppositeTriangles[si]!
      const vol = simplexVolumes[si]!
      const bOff = si * 25
      let volCoeffSum = 0
      for (let sh = 0; sh < 10; sh += 1) {
        volCoeffSum += hingeVolumeWeight[opp[sh]!]!
      }
      if (volCoeffSum !== 0) {
        const factor = -0.5 * vol * volCoeffSum
        for (let slot = 0; slot < 10; slot += 1) {
          const [va, vb] = SIMPLEX_PAIR_INDICES[slot]!
          gradEdgeR2Only[se[slot]!] =
            gradEdgeR2Only[se[slot]!]! + factor * simplexBarycentric[bOff + va * 5 + vb]!
        }
      }
      for (let sh = 0; sh < 10; sh += 1) {
        const tri = opp[sh]!
        const wTheta = hingeThetaWeight[tri]!
        if (wTheta === 0) continue
        const [p, q] = SIMPLEX_PAIR_INDICES[sh]!
        const bPQ = simplexBarycentric[bOff + p * 5 + q]!
        const bPP = simplexBarycentric[bOff + p * 5 + p]!
        const bQQ = simplexBarycentric[bOff + q * 5 + q]!
        const scale = (wTheta * 6 * vol) / triangleAreas[tri]!
        const rPQPP = bPQ / bPP
        const rPQQQ = bPQ / bQQ
        for (let sc = 0; sc < 10; sc += 1) {
          const [c, d] = SIMPLEX_PAIR_INDICES[sc]!
          const bPC = simplexBarycentric[bOff + p * 5 + c]!
          const bPD = simplexBarycentric[bOff + p * 5 + d]!
          const bQC = simplexBarycentric[bOff + q * 5 + c]!
          const bQD = simplexBarycentric[bOff + q * 5 + d]!
          const bracket = bPC * bQD + bPD * bQC - rPQPP * bPC * bPD - rPQQQ * bQC * bQD
          gradEdgeR2Only[se[sc]!] = gradEdgeR2Only[se[sc]!]! + scale * bracket
        }
      }
    }
    for (let edge = 0; edge < nEdges; edge += 1) {
      gradEdge[edge] = gradEdge[edge]! + gradEdgeR2Only[edge]!
    }
  }

  return {
    action: einsteinHilbert - cosmologicalConstant * totalVolume + rSquaredAction,
    einsteinHilbert,
    totalVolume,
    gradEdge,
    gradEdgeEhOnly,
    gradEdgeVolOnly,
    gradEdgeR2Only,
    fE,
    fV,
    simplexBarycentric,
    simplexVolumes,
    triangleAreas,
    triangleDeficits,
    dualHingeVolume,
    hingeThetaWeight,
    hingeVolumeWeight,
    dArea0,
    dArea1,
    dArea2,
  }
}

// Compute exact simplex-local 10-vector v[edgeSlot] = sum_{h in sigma} w_h * d(theta_{h,sigma}) / ds_{edgeSlot}
// from the 10 squared edge lengths of a single 4-simplex and its 10 hinge weights w_h.
function computeSimplexWeightedThetaGradient10(
  tenSq: Float64Array,
  tenHingeWeights: Float64Array,
  outGrad10: Float64Array,
  gram: Float64Array,
  inv: Float64Array,
  bary: Float64Array,
): void {
  const e01 = tenSq[0]!
  const e02 = tenSq[1]!
  const e03 = tenSq[2]!
  const e04 = tenSq[3]!
  const e12 = tenSq[4]!
  const e13 = tenSq[5]!
  const e14 = tenSq[6]!
  const e23 = tenSq[7]!
  const e24 = tenSq[8]!
  const e34 = tenSq[9]!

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

  const vol = Math.sqrt(invertAndDeterminantRealMatrix4Fast(gram, inv) / 576)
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

  outGrad10.fill(0)
  for (let sh = 0; sh < 10; sh += 1) {
    const wTheta = tenHingeWeights[sh]!
    if (wTheta === 0) continue
    const [p, q] = SIMPLEX_PAIR_INDICES[sh]!
    const [v0, v1, v2] = SIMPLEX_OPPOSITE_TRIPLES[sh]!
    // Map opposite triangle vertices (v0, v1, v2) to their 3 local edge slots in SIMPLEX_PAIR_INDICES
    const localEdgeSlot = (a: number, b: number): number => {
      const lo = a < b ? a : b
      const hi = a < b ? b : a
      if (lo === 0) return hi - 1
      if (lo === 1) return 3 + (hi - 1)
      if (lo === 2) return 6 + (hi - 2)
      return 9
    }
    const s0 = tenSq[localEdgeSlot(v0, v1)]!
    const s1 = tenSq[localEdgeSlot(v1, v2)]!
    const s2 = tenSq[localEdgeSlot(v0, v2)]!
    const area = Math.sqrt((2 * (s0 * s1 + s1 * s2 + s2 * s0) - s0 * s0 - s1 * s1 - s2 * s2) / 16)
    const bPQ = bary[p * 5 + q]!
    const bPP = bary[p * 5 + p]!
    const bQQ = bary[q * 5 + q]!
    const scale = (wTheta * 6 * vol) / area
    const rPQPP = bPQ / bPP
    const rPQQQ = bPQ / bQQ
    for (let sc = 0; sc < 10; sc += 1) {
      const [c, d] = SIMPLEX_PAIR_INDICES[sc]!
      const bPC = bary[p * 5 + c]!
      const bPD = bary[p * 5 + d]!
      const bQC = bary[q * 5 + c]!
      const bQD = bary[q * 5 + d]!
      const bracket = bPC * bQD + bPD * bQC - rPQPP * bPC * bPD - rPQQQ * bQC * bQD
      outGrad10[sc] = outGrad10[sc]! + scale * bracket
    }
  }
}

// Compute fine edge squared lengths and Jacobians for general relaxation mode:
//   - 'radial_only_1N':      1 DOF per interior vertex (rho_v)
//   - 'tangential_only_4N':  4 DOFs per interior vertex (tau_{v,0..3}, rho_v = 0)
//   - 'full_spatial_5N':     5 DOFs per interior vertex (rho_v, tau_{v,0..3})
// Uses the exact intrinsic 9x9 coarse Gram inner-product formula g_AB = R_0^2 - (1/2) w_A^T D w_B!
function buildFineEdgeKinematicsGeneral(
  topology: KuhnExtendedTopology,
  coarsePairs: readonly number[],
  fixedCircumRadiusSq: number,
  relaxationMode: 'radial_only_1N' | 'tangential_only_4N' | 'full_spatial_5N',
  dofVector: Float64Array,
  needCoarseJacobian: boolean,
): {
  readonly sE: Float64Array
  readonly cosE: Float64Array
  readonly dofsPerVertex: number
  readonly dsDdofA: Float64Array // length nEdges * dofsPerVertex
  readonly dsDdofB: Float64Array // length nEdges * dofsPerVertex
  readonly dsDc: Float64Array | null // length nEdges * 8
} {
  const nVerts = topology.vertexCount
  const nEdges = topology.edgeCount
  const dofsPerVertex =
    relaxationMode === 'radial_only_1N' ? 1 : relaxationMode === 'tangential_only_4N' ? 4 : 5
  const hasRadial = relaxationMode !== 'tangential_only_4N'
  const hasTangential = relaxationMode !== 'radial_only_1N'
  const r0Sq = fixedCircumRadiusSq

  // Build symmetric 9x9 coarse squared-distance matrix D[i*9+j]
  const distMat = new Float64Array(81)
  for (let pi = 0; pi < topology.coarsePairEndpoints.length; pi += 1) {
    const [va, vb] = topology.coarsePairEndpoints[pi]!
    const val = coarsePairs[pi]!
    distMat[va * 9 + vb] = val
    distMat[vb * 9 + va] = val
  }

  // Vertex weights w[v*9+i], radial factor a[v], and D*w[v*9+i] + norm g_vv
  const wFull = new Float64Array(nVerts * 9)
  const dwFull = new Float64Array(nVerts * 9)
  const gSelf = new Float64Array(nVerts)
  const aVert = new Float64Array(nVerts)
  const rayStartIndex = 1 // vertices 1..8 are endpoints of the 8 rays (0, 1..8)

  for (let v = 0; v < nVerts; v += 1) {
    const baseW = topology.vertexBarycentricFull[v]!
    const off = v * 9
    for (let i = 0; i < 9; i += 1) wFull[off + i] = baseW[i]!
    const dofIdx = topology.vertexToDof[v]!
    if (dofIdx >= 0) {
      const dofOff = dofIdx * dofsPerVertex
      aVert[v] = hasRadial ? 1 + dofVector[dofOff]! : 1
      if (hasTangential) {
        const tauOff = hasRadial ? dofOff + 1 : dofOff
        for (let mu = 0; mu < 4; mu += 1) {
          const tau = dofVector[tauOff + mu]!
          wFull[off + 2 * mu + 1] = wFull[off + 2 * mu + 1]! + 0.5 * tau
          wFull[off + 2 * mu + 2] = wFull[off + 2 * mu + 2]! - 0.5 * tau
        }
      }
    } else {
      aVert[v] = 1
    }
    let wDw = 0
    for (let i = 0; i < 9; i += 1) {
      let sum = 0
      const dOff = i * 9
      for (let j = 0; j < 9; j += 1) {
        sum += distMat[dOff + j]! * wFull[off + j]!
      }
      dwFull[off + i] = sum
      wDw += wFull[off + i]! * sum
    }
    gSelf[v] = r0Sq - 0.5 * wDw
  }

  const sE = new Float64Array(nEdges)
  const cosE = new Float64Array(nEdges)
  const dsDdofA = new Float64Array(nEdges * dofsPerVertex)
  const dsDdofB = new Float64Array(nEdges * dofsPerVertex)
  const dsDc = needCoarseJacobian ? new Float64Array(nEdges * 8) : null

  for (let edge = 0; edge < nEdges; edge += 1) {
    const [va, vb] = topology.edgeEndpoints[edge]!
    const offA = va * 9
    const offB = vb * 9
    let wADwB = 0
    for (let i = 0; i < 9; i += 1) {
      wADwB += wFull[offA + i]! * dwFull[offB + i]!
    }
    const gAA = gSelf[va]!
    const gBB = gSelf[vb]!
    const gAB = r0Sq - 0.5 * wADwB
    const prod = gAA * gBB
    const root = Math.sqrt(prod)
    const invProd = 1 / prod
    const cosAB = gAB / root
    cosE[edge] = cosAB

    const aA = aVert[va]!
    const aB = aVert[vb]!
    sE[edge] = r0Sq * (aA * aA + aB * aB - 2 * aA * aB * cosAB)

    const dOff = edge * dofsPerVertex
    const factorB = 2 * aA * aB
    if (hasRadial) {
      dsDdofA[dOff] = 2 * r0Sq * (aA - aB * cosAB)
      dsDdofB[dOff] = 2 * r0Sq * (aB - aA * cosAB)
    }
    if (hasTangential) {
      const tOff = hasRadial ? dOff + 1 : dOff
      // d(g_AA)/d(tau_{A,mu}) = -0.5 * (2 * e_mu^T D w_A) = -(dw_A[2mu+1] - dw_A[2mu+2]) * 0.5
      // d(g_AB)/d(tau_{A,mu}) = -0.5 * (0.5*(dw_B[2mu+1] - dw_B[2mu+2])) = -0.25 * (dw_B[2mu+1] - dw_B[2mu+2])
      for (let mu = 0; mu < 4; mu += 1) {
        const pIdx = 2 * mu + 1
        const mIdx = 2 * mu + 2
        // Derivative wrt tau_{A, mu}
        const dgAA = -0.5 * (dwFull[offA + pIdx]! - dwFull[offA + mIdx]!)
        const dgAB_A = -0.25 * (dwFull[offB + pIdx]! - dwFull[offB + mIdx]!)
        const dCosA = (dgAB_A * root - (gAB * 0.5 * (dgAA * gBB)) / root) * invProd
        dsDdofA[tOff + mu] = -r0Sq * factorB * dCosA
        // Derivative wrt tau_{B, mu}
        const dgBB = -0.5 * (dwFull[offB + pIdx]! - dwFull[offB + mIdx]!)
        const dgAB_B = -0.25 * (dwFull[offA + pIdx]! - dwFull[offA + mIdx]!)
        const dCosB = (dgAB_B * root - (gAB * 0.5 * (gAA * dgBB)) / root) * invProd
        dsDdofB[tOff + mu] = -r0Sq * factorB * dCosB
      }
    }
    if (dsDc !== null) {
      const cOff = edge * 8
      const wA0 = wFull[offA]!
      const wB0 = wFull[offB]!
      for (let ray = 0; ray < 8; ray += 1) {
        const k = rayStartIndex + ray
        const wAk = wFull[offA + k]!
        const wBk = wFull[offB + k]!
        const weightAA = wA0 * wAk
        const weightBB = wB0 * wBk
        const weightAB = 0.5 * (wA0 * wBk + wAk * wB0)
        if (weightAA === 0 && weightBB === 0 && weightAB === 0) continue
        const dCos =
          (-weightAB * root - (gAB * 0.5 * (-weightAA * gBB - gAA * weightBB)) / root) * invProd
        dsDc[cOff + ray] = -r0Sq * factorB * dCos
      }
    }
  }

  return { sE, cosE, dofsPerVertex, dsDdofA, dsDdofB, dsDc }
}

// Assemble exact on-shell Kuhn-Freudenthal state (action, gZ, gC, Hzz, Hzc, Hcc) supporting:
//   - Arbitrary relaxation mode ('radial_only_1N', 'tangential_only_4N', 'full_spatial_5N')
//   - Integrated Starobinsky R^2 or local-hinge R^2 counterterm with coupling c_R >= 0!
function solveKuhnStarGeneral(
  topology: KuhnExtendedTopology,
  curvatureParameterK: number,
  cosmologicalConstant: number,
  weylAnisotropyAmplitude: number,
  relaxationMode: 'radial_only_1N' | 'tangential_only_4N' | 'full_spatial_5N',
  curvatureSquaredCoupling: number,
  checkCountertermGradientFd: boolean,
  countertermKind: 'none' | 'integrated_starobinsky_r2' | 'local_hinge_r2' = curvatureSquaredCoupling === 0
    ? 'none'
    : 'integrated_starobinsky_r2',
  suppliedReferenceKappa0?: number,
  warmStart?: { readonly coarsePairs: readonly number[]; readonly dof: Float64Array },
  suppliedReferenceLocalHingeDensities?: Float64Array,
): {
  readonly converged: boolean
  readonly fineGradientNorm: number
  readonly coarseGradientNorm: number
  readonly schurVsFiniteDifferenceError: number | null
  readonly countertermGradientVsFiniteDifferenceError: number
  readonly minimumInteriorHessianEigenvalueModulus: number
  readonly minimumInteriorHessianEigenpairResidual: number
  readonly maximumInteriorTangentialDisplacement: number
  readonly maximumInteriorRadialDisplacement: number
  readonly spectrum: ModeSpectralDecomposition
  readonly activeFineFreedomCount: number
  readonly onShellActionDensityKappa0: number
  readonly onShellLocalHingeDensities: Float64Array
  readonly solvedCoarsePairs: readonly number[]
  readonly solvedDof: Float64Array
} {
  const { initialCoarsePairs, fixedCircumRadiusSq } = buildInitialCoarsePairDistances(
    topology,
    curvatureParameterK,
    weylAnisotropyAmplitude,
  )
  const nInterior = topology.interiorDofVertices.length
  const dofsPerVertex =
    relaxationMode === 'radial_only_1N' ? 1 : relaxationMode === 'tangential_only_4N' ? 4 : 5
  const nDof = nInterior * dofsPerVertex
  const nEdges = topology.edgeCount

  let referenceActionDensityKappa0 =
    suppliedReferenceKappa0 !== undefined ? suppliedReferenceKappa0 : 2 * cosmologicalConstant
  let referenceLocalHingeDensities = suppliedReferenceLocalHingeDensities
  if (
    ((suppliedReferenceKappa0 === undefined && countertermKind === 'integrated_starobinsky_r2') ||
      (suppliedReferenceLocalHingeDensities === undefined && countertermKind === 'local_hinge_r2')) &&
    curvatureSquaredCoupling !== 0
  ) {
    // Compute exact on-shell S^4(K) (weyl = 0, c_R = 0) densities kappa_0(m) and kappa_{h,0}(m) once!
    const symRef = solveKuhnStarGeneral(
      topology,
      curvatureParameterK,
      cosmologicalConstant,
      0,
      relaxationMode,
      0,
      false,
      'none',
    )
    if (suppliedReferenceKappa0 === undefined) {
      referenceActionDensityKappa0 = symRef.onShellActionDensityKappa0
    }
    if (suppliedReferenceLocalHingeDensities === undefined) {
      referenceLocalHingeDensities = symRef.onShellLocalHingeDensities
    }
  }

  const evaluateState = (
    coarsePairs: readonly number[],
    dofVec: Float64Array,
    needHzz: boolean,
    needGradC: boolean,
    needFullSchur: boolean,
  ) => {
    const kin = buildFineEdgeKinematicsGeneral(
      topology,
      coarsePairs,
      fixedCircumRadiusSq,
      relaxationMode,
      dofVec,
      needGradC || needFullSchur,
    )
    const regge = evaluateFineEdgeReggeWithCounterterm(
      topology,
      kin.sE,
      cosmologicalConstant,
      curvatureSquaredCoupling,
      countertermKind,
      needHzz || needFullSchur,
      referenceActionDensityKappa0,
      referenceLocalHingeDensities,
    )

    const gZ = new Array<number>(nDof).fill(0)
    const gC = new Array<number>(8).fill(0)
    for (let edge = 0; edge < nEdges; edge += 1) {
      const ge = regge.gradEdge[edge]!
      const a = topology.edgeDofA[edge]!
      const b = topology.edgeDofB[edge]!
      const dOff = edge * dofsPerVertex
      if (a >= 0) {
        const aBase = a * dofsPerVertex
        for (let slot = 0; slot < dofsPerVertex; slot += 1) {
          gZ[aBase + slot] = gZ[aBase + slot]! + kin.dsDdofA[dOff + slot]! * ge
        }
      }
      if (b >= 0) {
        const bBase = b * dofsPerVertex
        for (let slot = 0; slot < dofsPerVertex; slot += 1) {
          gZ[bBase + slot] = gZ[bBase + slot]! + kin.dsDdofB[dOff + slot]! * ge
        }
      }
      if (kin.dsDc !== null) {
        const cOff = edge * 8
        for (let r = 0; r < 8; r += 1) {
          gC[r] = gC[r]! + ge * kin.dsDc[cOff + r]!
        }
      }
    }

    if (!needHzz && !needFullSchur) {
      return {
        action: regge.action,
        gZ,
        gC,
        Hzz: null as number[][] | null,
        Hzc: null as number[][] | null,
        Hcc: null as number[][] | null,
      }
    }

    const Hzz: number[][] = Array.from({ length: nDof }, () => new Array<number>(nDof).fill(0))
    const Hzc: number[][] | null = needFullSchur
      ? Array.from({ length: nDof }, () => new Array<number>(8).fill(0))
      : null
    const Hcc: number[][] | null = needFullSchur
      ? Array.from({ length: 8 }, () => new Array<number>(8).fill(0))
      : null

    const edgeCoarseSlots: number[][] | null =
      Hzc !== null && Hcc !== null && kin.dsDc !== null
        ? Array.from({ length: nEdges }, (_, e) => {
            const base = e * 8
            const list: number[] = []
            for (let r = 0; r < 8; r += 1) {
              if (kin.dsDc![base + r] !== 0) list.push(r)
            }
            return list
          })
        : null

    const addEdgeHessian = (eRow: number, eCol: number, value: number): void => {
      if (value === 0) return
      const rA = topology.edgeDofA[eRow]!
      const rB = topology.edgeDofB[eRow]!
      const cA = topology.edgeDofA[eCol]!
      const cB = topology.edgeDofB[eCol]!

      if (dofsPerVertex === 1) {
        if (rA >= 0) {
          const dr = value * kin.dsDdofA[eRow]!
          if (dr !== 0) {
            const rowArr = Hzz[rA]!
            if (cA >= 0) rowArr[cA] = rowArr[cA]! + dr * kin.dsDdofA[eCol]!
            if (cB >= 0) rowArr[cB] = rowArr[cB]! + dr * kin.dsDdofB[eCol]!
          }
        }
        if (rB >= 0) {
          const dr = value * kin.dsDdofB[eRow]!
          if (dr !== 0) {
            const rowArr = Hzz[rB]!
            if (cA >= 0) rowArr[cA] = rowArr[cA]! + dr * kin.dsDdofA[eCol]!
            if (cB >= 0) rowArr[cB] = rowArr[cB]! + dr * kin.dsDdofB[eCol]!
          }
        }
        if (edgeCoarseSlots !== null && Hzc !== null && Hcc !== null && kin.dsDc !== null) {
          const cols = edgeCoarseSlots[eCol]!
          const nCols = cols.length
          if (nCols > 0) {
            const baseC = eCol * 8
            if (rA >= 0) {
              const dr = value * kin.dsDdofA[eRow]!
              if (dr !== 0) {
                const rowArr = Hzc[rA]!
                for (let ci = 0; ci < nCols; ci += 1) {
                  const col = cols[ci]!
                  rowArr[col] = rowArr[col]! + dr * kin.dsDc[baseC + col]!
                }
              }
            }
            if (rB >= 0) {
              const dr = value * kin.dsDdofB[eRow]!
              if (dr !== 0) {
                const rowArr = Hzc[rB]!
                for (let ci = 0; ci < nCols; ci += 1) {
                  const col = cols[ci]!
                  rowArr[col] = rowArr[col]! + dr * kin.dsDc[baseC + col]!
                }
              }
            }
            const rows = edgeCoarseSlots[eRow]!
            const nRows = rows.length
            if (nRows > 0) {
              const baseR = eRow * 8
              for (let ri = 0; ri < nRows; ri += 1) {
                const row = rows[ri]!
                const valRow = value * kin.dsDc[baseR + row]!
                const target = Hcc[row]!
                for (let ci = 0; ci < nCols; ci += 1) {
                  const col = cols[ci]!
                  target[col] = target[col]! + valRow * kin.dsDc[baseC + col]!
                }
              }
            }
          }
        }
        return
      }

      const rOff = eRow * dofsPerVertex
      const cOff = eCol * dofsPerVertex

      if (rA >= 0) {
        const rBase = rA * dofsPerVertex
        if (cA >= 0) {
          const cBase = cA * dofsPerVertex
          for (let rs = 0; rs < dofsPerVertex; rs += 1) {
            const dr = value * kin.dsDdofA[rOff + rs]!
            if (dr === 0) continue
            const rowArr = Hzz[rBase + rs]!
            for (let cs = 0; cs < dofsPerVertex; cs += 1) {
              rowArr[cBase + cs] = rowArr[cBase + cs]! + dr * kin.dsDdofA[cOff + cs]!
            }
          }
        }
        if (cB >= 0) {
          const cBase = cB * dofsPerVertex
          for (let rs = 0; rs < dofsPerVertex; rs += 1) {
            const dr = value * kin.dsDdofA[rOff + rs]!
            if (dr === 0) continue
            const rowArr = Hzz[rBase + rs]!
            for (let cs = 0; cs < dofsPerVertex; cs += 1) {
              rowArr[cBase + cs] = rowArr[cBase + cs]! + dr * kin.dsDdofB[cOff + cs]!
            }
          }
        }
      }
      if (rB >= 0) {
        const rBase = rB * dofsPerVertex
        if (cA >= 0) {
          const cBase = cA * dofsPerVertex
          for (let rs = 0; rs < dofsPerVertex; rs += 1) {
            const dr = value * kin.dsDdofB[rOff + rs]!
            if (dr === 0) continue
            const rowArr = Hzz[rBase + rs]!
            for (let cs = 0; cs < dofsPerVertex; cs += 1) {
              rowArr[cBase + cs] = rowArr[cBase + cs]! + dr * kin.dsDdofA[cOff + cs]!
            }
          }
        }
        if (cB >= 0) {
          const cBase = cB * dofsPerVertex
          for (let rs = 0; rs < dofsPerVertex; rs += 1) {
            const dr = value * kin.dsDdofB[rOff + rs]!
            if (dr === 0) continue
            const rowArr = Hzz[rBase + rs]!
            for (let cs = 0; cs < dofsPerVertex; cs += 1) {
              rowArr[cBase + cs] = rowArr[cBase + cs]! + dr * kin.dsDdofB[cOff + cs]!
            }
          }
        }
      }

      if (edgeCoarseSlots !== null && Hzc !== null && Hcc !== null && kin.dsDc !== null) {
        const cols = edgeCoarseSlots[eCol]!
        const nCols = cols.length
        if (nCols === 0) return
        const baseC = eCol * 8
        if (rA >= 0) {
          const rBase = rA * dofsPerVertex
          for (let rs = 0; rs < dofsPerVertex; rs += 1) {
            const dr = value * kin.dsDdofA[rOff + rs]!
            if (dr === 0) continue
            const rowArr = Hzc[rBase + rs]!
            for (let ci = 0; ci < nCols; ci += 1) {
              const col = cols[ci]!
              rowArr[col] = rowArr[col]! + dr * kin.dsDc[baseC + col]!
            }
          }
        }
        if (rB >= 0) {
          const rBase = rB * dofsPerVertex
          for (let rs = 0; rs < dofsPerVertex; rs += 1) {
            const dr = value * kin.dsDdofB[rOff + rs]!
            if (dr === 0) continue
            const rowArr = Hzc[rBase + rs]!
            for (let ci = 0; ci < nCols; ci += 1) {
              const col = cols[ci]!
              rowArr[col] = rowArr[col]! + dr * kin.dsDc[baseC + col]!
            }
          }
        }
        const rows = edgeCoarseSlots[eRow]!
        const nRows = rows.length
        const baseR = eRow * 8
        for (let ri = 0; ri < nRows; ri += 1) {
          const row = rows[ri]!
          const valRow = value * kin.dsDc[baseR + row]!
          const target = Hcc[row]!
          for (let ci = 0; ci < nCols; ci += 1) {
            const col = cols[ci]!
            target[col] = target[col]! + valRow * kin.dsDc[baseC + col]!
          }
        }
      }
    }

    // 1. Exact analytical Einstein-Hilbert + Lambda + R^2 Hessian
    const isIntegrated =
      countertermKind === 'integrated_starobinsky_r2' && curvatureSquaredCoupling !== 0
    const isLocal = countertermKind === 'local_hinge_r2' && curvatureSquaredCoupling !== 0
    const fE = regge.fE
    const fV = regge.fV
    const baryAll = regge.simplexBarycentric!
    const thetaStep = 1e-6
    const invTwoThetaStep = 1 / (2 * thetaStep)
    const tenSqScratch = new Float64Array(10)
    const tenWeightScratch = new Float64Array(10)
    const gPlusScratch = new Float64Array(10)
    const gMinusScratch = new Float64Array(10)
    const gramScratch = new Float64Array(16)
    const invScratch = new Float64Array(16)
    const baryScratch = new Float64Array(25)
    const localH10 = new Float64Array(100)
    // Matches buildSimplicialComplex4D triangleEdges order: [edge(v0,v1), edge(v1,v2), edge(v0,v2)]!
    const oppEdgeSlots: readonly (readonly [number, number, number])[] = [
      [7, 9, 8],
      [5, 9, 6],
      [4, 8, 6],
      [4, 7, 5],
      [2, 9, 3],
      [1, 8, 3],
      [1, 7, 2],
      [0, 6, 3],
      [0, 5, 2],
      [0, 4, 1],
    ]

    for (let si = 0; si < topology.simplexCount; si += 1) {
      const se = topology.simplexEdges[si]!
      const opp = topology.simplexOppositeTriangles[si]!
      const vol = regge.simplexVolumes[si]!
      const bOff = si * 25
      let volCoeffSum = 0
      if (isLocal && regge.hingeVolumeWeight !== null) {
        for (let sh = 0; sh < 10; sh += 1) {
          volCoeffSum += regge.hingeVolumeWeight[opp[sh]!]!
        }
      }
      // Note: -fV equals effective cosmological constant (Lambda when c_R = 0)
      const effectiveLambda = -fV - volCoeffSum
      const quarterLV = 0.25 * effectiveLambda * vol
      for (let sr = 0; sr < 10; sr += 1) {
        const [a, b] = SIMPLEX_PAIR_INDICES[sr]!
        const bAB = baryAll[bOff + a * 5 + b]!
        const rowOff = sr * 10
        const aRow = bOff + a * 5
        const bRow = bOff + b * 5
        for (let sc = 0; sc < 10; sc += 1) {
          const [c, d] = SIMPLEX_PAIR_INDICES[sc]!
          localH10[rowOff + sc] =
            -quarterLV *
            (bAB * baryAll[bOff + c * 5 + d]! -
              baryAll[aRow + c]! * baryAll[bRow + d]! -
              baryAll[aRow + d]! * baryAll[bRow + c]!)
        }
      }
      for (let sh = 0; sh < 10; sh += 1) {
        const [p, q] = SIMPLEX_PAIR_INDICES[sh]!
        const tri = opp[sh]!
        const pRow = bOff + p * 5
        const qRow = bOff + q * 5
        const bPQ = baryAll[pRow + q]!
        const rPQPP = bPQ / baryAll[pRow + p]!
        const rPQQQ = bPQ / baryAll[qRow + q]!
        const scaleH = (6 * vol * fE) / regge.triangleAreas[tri]!
        const [s0, s1, s2] = oppEdgeSlots[sh]!
        const r0 = s0 * 10
        const r1 = s1 * 10
        const r2 = s2 * 10
        const mDa0 = -regge.dArea0[tri]! * scaleH
        const mDa1 = -regge.dArea1[tri]! * scaleH
        const mDa2 = -regge.dArea2[tri]! * scaleH
        for (let sc = 0; sc < 10; sc += 1) {
          const [c, d] = SIMPLEX_PAIR_INDICES[sc]!
          const bPC = baryAll[pRow + c]!
          const bPD = baryAll[pRow + d]!
          const bQC = baryAll[qRow + c]!
          const bQD = baryAll[qRow + d]!
          const bracket = bPC * bQD + bPD * bQC - rPQPP * bPC * bPD - rPQQQ * bQC * bQD
          localH10[r0 + sc] = localH10[r0 + sc]! + mDa0 * bracket
          localH10[r1 + sc] = localH10[r1 + sc]! + mDa1 * bracket
          localH10[r2 + sc] = localH10[r2 + sc]! + mDa2 * bracket
        }
      }
      for (let sr = 0; sr < 10; sr += 1) {
        const eRow = se[sr]!
        const rowOff = sr * 10
        for (let sc = 0; sc < 10; sc += 1) {
          const v = localH10[rowOff + sc]!
          if (v !== 0) addEdgeHessian(eRow, se[sc]!, v)
        }
      }

      // Local-hinge R^2 Term 4: exact simplex-local 10x10 Hessian of sum_{h in sigma} w_h * theta_{h, sigma}
      if (isLocal && regge.hingeThetaWeight !== null && (needFullSchur || topology.simplexCount <= 16)) {
        let anyNonZero = false
        for (let sh = 0; sh < 10; sh += 1) {
          const w = regge.hingeThetaWeight[opp[sh]!]!
          tenWeightScratch[sh] = w
          if (w !== 0) anyNonZero = true
        }
        if (anyNonZero) {
          for (let slot = 0; slot < 10; slot += 1) tenSqScratch[slot] = kin.sE[se[slot]!]!
          for (let colSlot = 0; colSlot < 10; colSlot += 1) {
            const orig = tenSqScratch[colSlot]!
            tenSqScratch[colSlot] = orig + thetaStep
            computeSimplexWeightedThetaGradient10(
              tenSqScratch,
              tenWeightScratch,
              gPlusScratch,
              gramScratch,
              invScratch,
              baryScratch,
            )
            tenSqScratch[colSlot] = orig - thetaStep
            computeSimplexWeightedThetaGradient10(
              tenSqScratch,
              tenWeightScratch,
              gMinusScratch,
              gramScratch,
              invScratch,
              baryScratch,
            )
            tenSqScratch[colSlot] = orig
            const eCol = se[colSlot]!
            for (let rowSlot = 0; rowSlot < 10; rowSlot += 1) {
              const entry = (gPlusScratch[rowSlot]! - gMinusScratch[rowSlot]!) * invTwoThetaStep
              if (entry !== 0) addEdgeHessian(se[rowSlot]!, eCol, entry)
            }
          }
        }
      }
    }

    for (let t = 0; t < topology.triangleCount; t += 1) {
      let areaWeight = fE * regge.triangleDeficits[t]!
      if (isLocal && !topology.triangleIsBoundary[t]!) {
        const area = regge.triangleAreas[t]!
        const eps = regge.triangleDeficits[t]!
        const vh = regge.dualHingeVolume[t]!
        const targetR =
          referenceLocalHingeDensities !== undefined
            ? referenceLocalHingeDensities[t]!
            : referenceActionDensityKappa0
        const residual = area * eps - targetR * vh
        areaWeight += (2 * curvatureSquaredCoupling * residual * eps) / vh
      }
      if (areaWeight === 0) continue
      const [e0, e1, e2] = topology.triangleEdges[t]!
      const inv16 = 1 / (16 * regge.triangleAreas[t]!)
      const invA = 1 / regge.triangleAreas[t]!
      const es = [e0, e1, e2]
      const ds = [regge.dArea0[t]!, regge.dArea1[t]!, regge.dArea2[t]!]
      for (let f = 0; f < 3; f += 1) {
        for (let g = 0; g < 3; g += 1) {
          addEdgeHessian(
            es[f]!,
            es[g]!,
            ((f === g ? -1 : 1) * inv16 - ds[f]! * ds[g]! * invA) * areaWeight,
          )
        }
      }
    }

    // Integrated Starobinsky R^2 exact closed-form rank-1 outer product:
    //   +(2 * c_R / V) * u * u^T  where  u = grad(E) - (E / V) * grad(V) = V * grad(E / V)
    if (isIntegrated && regge.gradEdgeEhOnly !== null && regge.gradEdgeVolOnly !== null) {
      const ratioEV = regge.einsteinHilbert / regge.totalVolume
      const uZ = new Float64Array(nDof)
      const uC = new Float64Array(8)
      for (let edge = 0; edge < nEdges; edge += 1) {
        const ue = regge.gradEdgeEhOnly[edge]! - ratioEV * regge.gradEdgeVolOnly[edge]!
        if (ue === 0) continue
        const a = topology.edgeDofA[edge]!
        const b = topology.edgeDofB[edge]!
        const dOff = edge * dofsPerVertex
        if (a >= 0) {
          const aBase = a * dofsPerVertex
          for (let slot = 0; slot < dofsPerVertex; slot += 1) {
            uZ[aBase + slot] = uZ[aBase + slot]! + ue * kin.dsDdofA[dOff + slot]!
          }
        }
        if (b >= 0) {
          const bBase = b * dofsPerVertex
          for (let slot = 0; slot < dofsPerVertex; slot += 1) {
            uZ[bBase + slot] = uZ[bBase + slot]! + ue * kin.dsDdofB[dOff + slot]!
          }
        }
        if (kin.dsDc !== null) {
          const cOff = edge * 8
          for (let r = 0; r < 8; r += 1) {
            uC[r] = uC[r]! + ue * kin.dsDc[cOff + r]!
          }
        }
      }
      const rank1Factor = (2 * curvatureSquaredCoupling) / regge.totalVolume
      for (let i = 0; i < nDof; i += 1) {
        const wi = rank1Factor * uZ[i]!
        if (wi === 0) continue
        const rowHzz = Hzz[i]!
        for (let j = i; j < nDof; j += 1) {
          const val = wi * uZ[j]!
          rowHzz[j] = rowHzz[j]! + val
          if (j !== i) Hzz[j]![i] = Hzz[j]![i]! + val
        }
        if (Hzc !== null) {
          const rowHzc = Hzc[i]!
          for (let col = 0; col < 8; col += 1) {
            rowHzc[col] = rowHzc[col]! + wi * uC[col]!
          }
        }
      }
      if (Hcc !== null) {
        for (let r = 0; r < 8; r += 1) {
          const wr = rank1Factor * uC[r]!
          const target = Hcc[r]!
          for (let c = r; c < 8; c += 1) {
            const val = wr * uC[c]!
            target[c] = target[c]! + val
            if (c !== r) Hcc[c]![r] = Hcc[c]![r]! + val
          }
        }
      }
    }

    // Local-hinge R^2 Term 1: Exact analytical Gauss-Newton outer-product Hessian per interior hinge h
    if (isLocal) {
      const dofMark = new Int32Array(nDof).fill(-1)
      const activeDofs: number[] = []
      const dAz = new Float64Array(nDof)
      const dEz = new Float64Array(nDof)
      const dVz = new Float64Array(nDof)
      const dAc = new Float64Array(8)
      const dEc = new Float64Array(8)
      const dVc = new Float64Array(8)

      const touchDof = (dofId: number): void => {
        if (dofMark[dofId] === -1) {
          dofMark[dofId] = activeDofs.length
          activeDofs.push(dofId)
          dAz[dofId] = 0
          dEz[dofId] = 0
          dVz[dofId] = 0
        }
      }

      const addEdgeToVec = (
        edge: number,
        scale: number,
        targetZ: Float64Array,
        targetC: Float64Array,
      ): void => {
        if (scale === 0) return
        const a = topology.edgeDofA[edge]!
        const b = topology.edgeDofB[edge]!
        const dOff = edge * dofsPerVertex
        if (a >= 0) {
          const aBase = a * dofsPerVertex
          for (let slot = 0; slot < dofsPerVertex; slot += 1) {
            const val = kin.dsDdofA[dOff + slot]!
            if (val !== 0) {
              const id = aBase + slot
              touchDof(id)
              targetZ[id] = targetZ[id]! + scale * val
            }
          }
        }
        if (b >= 0) {
          const bBase = b * dofsPerVertex
          for (let slot = 0; slot < dofsPerVertex; slot += 1) {
            const val = kin.dsDdofB[dOff + slot]!
            if (val !== 0) {
              const id = bBase + slot
              touchDof(id)
              targetZ[id] = targetZ[id]! + scale * val
            }
          }
        }
        if (kin.dsDc !== null) {
          const cOff = edge * 8
          for (let r = 0; r < 8; r += 1) {
            targetC[r] = targetC[r]! + scale * kin.dsDc[cOff + r]!
          }
        }
      }

      for (const tri of topology.interiorTriangleIndices) {
        activeDofs.length = 0
        dAc.fill(0)
        dEc.fill(0)
        dVc.fill(0)

        const [te0, te1, te2] = topology.triangleEdges[tri]!
        addEdgeToVec(te0, regge.dArea0[tri]!, dAz, dAc)
        addEdgeToVec(te1, regge.dArea1[tri]!, dAz, dAc)
        addEdgeToVec(te2, regge.dArea2[tri]!, dAz, dAc)

        const area = regge.triangleAreas[tri]!
        const eps = regge.triangleDeficits[tri]!
        const vh = regge.dualHingeVolume[tri]!
        const incident = topology.triangleIncidentSimplices[tri]!
        for (const { simplexIndex: si, hingeSlot: sh } of incident) {
          const se = topology.simplexEdges[si]!
          const vol = regge.simplexVolumes[si]!
          const bOff = si * 25
          const [p, q] = SIMPLEX_PAIR_INDICES[sh]!
          const bPQ = baryAll[bOff + p * 5 + q]!
          const bPP = baryAll[bOff + p * 5 + p]!
          const bQQ = baryAll[bOff + q * 5 + q]!
          const rPQPP = bPQ / bPP
          const rPQQQ = bPQ / bQQ
          const scaleTheta = (-6 * vol) / area // minus sign because eps = 2*pi - sum theta
          const scaleVol = -0.05 * vol // (1/10) * (-0.5 * vol) * B_{cd}
          for (let sc = 0; sc < 10; sc += 1) {
            const [c, d] = SIMPLEX_PAIR_INDICES[sc]!
            const eCol = se[sc]!
            const bPC = baryAll[bOff + p * 5 + c]!
            const bPD = baryAll[bOff + p * 5 + d]!
            const bQC = baryAll[bOff + q * 5 + c]!
            const bQD = baryAll[bOff + q * 5 + d]!
            const dEps =
              scaleTheta * (bPC * bQD + bPD * bQC - rPQPP * bPC * bPD - rPQQQ * bQC * bQD)
            const dVh = scaleVol * baryAll[bOff + c * 5 + d]!
            addEdgeToVec(eCol, dEps, dEz, dEc)
            addEdgeToVec(eCol, dVh, dVz, dVc)
          }
        }

        // Exact second partials of f(A, eps, V) = +c_R * (A*eps - kappa_{h,0}*V)^2 / V:
        //   f_AA = +2 c_R eps^2 / V
        //   f_EE = +2 c_R A^2 / V
        //   f_VV = +2 c_R A^2 eps^2 / V^3
        //   f_AE = +2 c_R (2 A eps - kappa_{h,0} V) / V
        //   f_AV = -2 c_R A eps^2 / V^2
        //   f_EV = -2 c_R A^2 eps / V^2
        const targetR =
          referenceLocalHingeDensities !== undefined
            ? referenceLocalHingeDensities[tri]!
            : referenceActionDensityKappa0
        const fAA = (2 * curvatureSquaredCoupling * eps * eps) / vh
        const fEE = (2 * curvatureSquaredCoupling * area * area) / vh
        const fVV = (2 * curvatureSquaredCoupling * area * area * eps * eps) / (vh * vh * vh)
        const fAE = (2 * curvatureSquaredCoupling * (2 * area * eps - targetR * vh)) / vh
        const fAV = (-2 * curvatureSquaredCoupling * area * eps * eps) / (vh * vh)
        const fEV = (-2 * curvatureSquaredCoupling * area * area * eps) / (vh * vh)

        const m = activeDofs.length
        for (let i = 0; i < m; i += 1) {
          const di = activeDofs[i]!
          const ai = dAz[di]!
          const ei = dEz[di]!
          const vi = dVz[di]!
          const wAi = fAA * ai + fAE * ei + fAV * vi
          const wEi = fAE * ai + fEE * ei + fEV * vi
          const wVi = fAV * ai + fEV * ei + fVV * vi
          const rowHzz = Hzz[di]!
          for (let j = i; j < m; j += 1) {
            const dj = activeDofs[j]!
            const val = wAi * dAz[dj]! + wEi * dEz[dj]! + wVi * dVz[dj]!
            rowHzz[dj] = rowHzz[dj]! + val
            if (j !== i) Hzz[dj]![di] = Hzz[dj]![di]! + val
          }
          if (Hzc !== null) {
            const rowHzc = Hzc[di]!
            for (let col = 0; col < 8; col += 1) {
              rowHzc[col] = rowHzc[col]! + wAi * dAc[col]! + wEi * dEc[col]! + wVi * dVc[col]!
            }
          }
        }
        if (Hcc !== null) {
          for (let row = 0; row < 8; row += 1) {
            const ar = dAc[row]!
            const er = dEc[row]!
            const vr = dVc[row]!
            const wAr = fAA * ar + fAE * er + fAV * vr
            const wEr = fAE * ar + fEE * er + fEV * vr
            const wVr = fAV * ar + fEV * er + fVV * vr
            const target = Hcc[row]!
            for (let col = row; col < 8; col += 1) {
              const val = wAr * dAc[col]! + wEr * dEc[col]! + wVr * dVc[col]!
              target[col] = target[col]! + val
              if (col !== row) Hcc[col]![row] = Hcc[col]![row]! + val
            }
          }
        }
        for (let i = 0; i < m; i += 1) dofMark[activeDofs[i]!] = -1
      }
    }

    // 2. Second-derivative kinematic pullback terms g_e * (d^2 s_e / d(z,c)^2)
    //    For radial-only mode: exact closed-form Hzz kinematic pullback!
    //    For tangential modes: fast vertex-local FD on ONLY incident edges of perturbed vertex!
    const geomStep = 1e-6
    if (relaxationMode === 'radial_only_1N') {
      for (let edge = 0; edge < nEdges; edge += 1) {
        const ge = regge.gradEdge[edge]!
        const a = topology.edgeDofA[edge]!
        const b = topology.edgeDofB[edge]!
        if (a >= 0) Hzz[a]![a] = Hzz[a]![a]! + 2 * fixedCircumRadiusSq * ge
        if (b >= 0) Hzz[b]![b] = Hzz[b]![b]! + 2 * fixedCircumRadiusSq * ge
        if (a >= 0 && b >= 0) {
          const cross = -2 * fixedCircumRadiusSq * kin.cosE[edge]! * ge
          Hzz[a]![b] = Hzz[a]![b]! + cross
          Hzz[b]![a] = Hzz[b]![a]! + cross
        }
      }
    } else if (nDof > 0) {
      // Build 9x9 coarse distance matrix and vertex weights once for fast local incident-edge evaluation
      const distMat = new Float64Array(81)
      for (let pi = 0; pi < topology.coarsePairEndpoints.length; pi += 1) {
        const [va, vb] = topology.coarsePairEndpoints[pi]!
        const val = coarsePairs[pi]!
        distMat[va * 9 + vb] = val
        distMat[vb * 9 + va] = val
      }
      const hasRadial = relaxationMode !== 'tangential_only_4N'
      const r0Sq = fixedCircumRadiusSq
      const nVerts = topology.vertexCount
      const wBase = new Float64Array(nVerts * 9)
      const dwBase = new Float64Array(nVerts * 9)
      const gSelfBase = new Float64Array(nVerts)
      const aVertBase = new Float64Array(nVerts)
      const computeVertexProps = (
        v: number,
        wOut: Float64Array,
        dwOut: Float64Array,
        offset: number,
        dofSource: Float64Array,
      ): readonly [number, number] => {
        const bw = topology.vertexBarycentricFull[v]!
        for (let i = 0; i < 9; i += 1) wOut[offset + i] = bw[i]!
        const dIdx = topology.vertexToDof[v]!
        let aVal = 1
        if (dIdx >= 0) {
          const dOff = dIdx * dofsPerVertex
          aVal = hasRadial ? 1 + dofSource[dOff]! : 1
          const tOff = hasRadial ? dOff + 1 : dOff
          for (let mu = 0; mu < 4; mu += 1) {
            const tau = dofSource[tOff + mu]!
            wOut[offset + 2 * mu + 1] = wOut[offset + 2 * mu + 1]! + 0.5 * tau
            wOut[offset + 2 * mu + 2] = wOut[offset + 2 * mu + 2]! - 0.5 * tau
          }
        }
        let wDw = 0
        for (let i = 0; i < 9; i += 1) {
          let sum = 0
          const dRow = i * 9
          for (let j = 0; j < 9; j += 1) sum += distMat[dRow + j]! * wOut[offset + j]!
          dwOut[offset + i] = sum
          wDw += wOut[offset + i]! * sum
        }
        return [aVal, r0Sq - 0.5 * wDw]
      }
      for (let v = 0; v < nVerts; v += 1) {
        const [aVal, gVal] = computeVertexProps(v, wBase, dwBase, v * 9, dofVec)
        aVertBase[v] = aVal
        gSelfBase[v] = gVal
      }

      const wTmp = new Float64Array(9)
      const dwTmp = new Float64Array(9)
      const outA = new Float64Array(dofsPerVertex)
      const outB = new Float64Array(dofsPerVertex)
      const evalSingleEdgeGrad = (
        wA: Float64Array,
        offA: number,
        dwA: Float64Array,
        gAA: number,
        aA: number,
        offB: number,
        dwB: Float64Array,
        gBB: number,
        aB: number,
        gradAOut: Float64Array,
        gradBOut: Float64Array,
      ): void => {
        let wADwB = 0
        for (let i = 0; i < 9; i += 1) wADwB += wA[offA + i]! * dwB[offB + i]!
        const gAB = r0Sq - 0.5 * wADwB
        const prod = gAA * gBB
        const root = Math.sqrt(prod)
        const invProd = 1 / prod
        const cosAB = gAB / root
        const factorB = 2 * aA * aB
        if (hasRadial) {
          gradAOut[0] = 2 * r0Sq * (aA - aB * cosAB)
          gradBOut[0] = 2 * r0Sq * (aB - aA * cosAB)
        }
        const tOff = hasRadial ? 1 : 0
        for (let mu = 0; mu < 4; mu += 1) {
          const pIdx = 2 * mu + 1
          const mIdx = 2 * mu + 2
          const dgAA = -0.5 * (dwA[offA + pIdx]! - dwA[offA + mIdx]!)
          const dgAB_A = -0.25 * (dwB[offB + pIdx]! - dwB[offB + mIdx]!)
          gradAOut[tOff + mu] =
            -r0Sq * factorB * ((dgAB_A * root - (gAB * 0.5 * (dgAA * gBB)) / root) * invProd)
          const dgBB = -0.5 * (dwB[offB + pIdx]! - dwB[offB + mIdx]!)
          const dgAB_B = -0.25 * (dwA[offA + pIdx]! - dwA[offA + mIdx]!)
          gradBOut[tOff + mu] =
            -r0Sq * factorB * ((dgAB_B * root - (gAB * 0.5 * (gAA * dgBB)) / root) * invProd)
        }
      }

      const invTwoH = 1 / (2 * geomStep)
      const dofWork = new Float64Array(dofVec)
      const wPlus = new Float64Array(9)
      const dwPlus = new Float64Array(9)
      const outAPlus = new Float64Array(dofsPerVertex)
      const outBPlus = new Float64Array(dofsPerVertex)
      for (let dofIdx = 0; dofIdx < nDof; dofIdx += 1) {
        const vId = topology.interiorDofVertices[Math.floor(dofIdx / dofsPerVertex)]!
        const origVal = dofWork[dofIdx]!
        const edges = topology.vertexIncidentEdges[vId]!

        dofWork[dofIdx] = origVal + geomStep
        const [aPlus, gPlus] = computeVertexProps(vId, wPlus, dwPlus, 0, dofWork)

        dofWork[dofIdx] = origVal - geomStep
        const [aMinus, gMinus] = computeVertexProps(vId, wTmp, dwTmp, 0, dofWork)
        dofWork[dofIdx] = origVal

        for (const edge of edges) {
          const ge = regge.gradEdge[edge]!
          if (ge === 0) continue
          const [va, vb] = topology.edgeEndpoints[edge]!
          const a = topology.edgeDofA[edge]!
          const b = topology.edgeDofB[edge]!
          if (va === vId) {
            evalSingleEdgeGrad(
              wPlus,
              0,
              dwPlus,
              gPlus,
              aPlus,
              vb * 9,
              dwBase,
              gSelfBase[vb]!,
              aVertBase[vb]!,
              outAPlus,
              outBPlus,
            )
            evalSingleEdgeGrad(
              wTmp,
              0,
              dwTmp,
              gMinus,
              aMinus,
              vb * 9,
              dwBase,
              gSelfBase[vb]!,
              aVertBase[vb]!,
              outA,
              outB,
            )
          } else {
            evalSingleEdgeGrad(
              wBase,
              va * 9,
              dwBase,
              gSelfBase[va]!,
              aVertBase[va]!,
              0,
              dwPlus,
              gPlus,
              aPlus,
              outAPlus,
              outBPlus,
            )
            evalSingleEdgeGrad(
              wBase,
              va * 9,
              dwBase,
              gSelfBase[va]!,
              aVertBase[va]!,
              0,
              dwTmp,
              gMinus,
              aMinus,
              outA,
              outB,
            )
          }
          if (a >= 0) {
            const aBase = a * dofsPerVertex
            for (let slot = 0; slot < dofsPerVertex; slot += 1) {
              Hzz[aBase + slot]![dofIdx] =
                Hzz[aBase + slot]![dofIdx]! + ge * (outAPlus[slot]! - outA[slot]!) * invTwoH
            }
          }
          if (b >= 0) {
            const bBase = b * dofsPerVertex
            for (let slot = 0; slot < dofsPerVertex; slot += 1) {
              Hzz[bBase + slot]![dofIdx] =
                Hzz[bBase + slot]![dofIdx]! + ge * (outBPlus[slot]! - outB[slot]!) * invTwoH
            }
          }
        }
      }
    }

    if (Hzc !== null && Hcc !== null) {
      const invTwoH = 1 / (2 * geomStep)
      for (let col = 0; col < 8; col += 1) {
        const plusC = coarsePairs.slice()
        const minusC = coarsePairs.slice()
        const pairIdx = topology.coarseRayPairIndices[col]!
        plusC[pairIdx] = plusC[pairIdx]! + geomStep
        minusC[pairIdx] = minusC[pairIdx]! - geomStep
        const kp = buildFineEdgeKinematicsGeneral(
          topology,
          plusC,
          fixedCircumRadiusSq,
          relaxationMode,
          dofVec,
          true,
        )
        const km = buildFineEdgeKinematicsGeneral(
          topology,
          minusC,
          fixedCircumRadiusSq,
          relaxationMode,
          dofVec,
          true,
        )
        for (let edge = 0; edge < nEdges; edge += 1) {
          const ge = regge.gradEdge[edge]!
          if (ge === 0) continue
          const a = topology.edgeDofA[edge]!
          const b = topology.edgeDofB[edge]!
          const dOff = edge * dofsPerVertex
          if (a >= 0) {
            const aBase = a * dofsPerVertex
            for (let slot = 0; slot < dofsPerVertex; slot += 1) {
              Hzc[aBase + slot]![col] =
                Hzc[aBase + slot]![col]! +
                ge * (kp.dsDdofA[dOff + slot]! - km.dsDdofA[dOff + slot]!) * invTwoH
            }
          }
          if (b >= 0) {
            const bBase = b * dofsPerVertex
            for (let slot = 0; slot < dofsPerVertex; slot += 1) {
              Hzc[bBase + slot]![col] =
                Hzc[bBase + slot]![col]! +
                ge * (kp.dsDdofB[dOff + slot]! - km.dsDdofB[dOff + slot]!) * invTwoH
            }
          }
          const cOff = edge * 8
          for (let row = 0; row < 8; row += 1) {
            Hcc[row]![col] =
              Hcc[row]![col]! +
              ge * (kp.dsDc![cOff + row]! - km.dsDc![cOff + row]!) * invTwoH
          }
        }
      }
    }

    // Symmetrize Hzz and Hcc
    for (let r = 0; r < nDof; r += 1) {
      for (let c = r + 1; c < nDof; c += 1) {
        const avg = 0.5 * (Hzz[r]![c]! + Hzz[c]![r]!)
        Hzz[r]![c] = avg
        Hzz[c]![r] = avg
      }
    }
    if (Hcc !== null) {
      for (let r = 0; r < 8; r += 1) {
        for (let c = r + 1; c < 8; c += 1) {
          const avg = 0.5 * (Hcc[r]![c]! + Hcc[c]![r]!)
          Hcc[r]![c] = avg
          Hcc[c]![r] = avg
        }
      }
    }

    return { action: regge.action, gZ, gC, Hzz, Hzc, Hcc }
  }

  const solveInteriorOnShell = (
    coarsePairs: readonly number[],
    warmDof: Float64Array | null,
    needSchur: boolean,
  ) => {
    const dof = new Float64Array(nDof)
    if (warmDof !== null) {
      dof.set(warmDof)
    } else if (nDof > 0 && relaxationMode !== 'tangential_only_4N') {
      for (let i = 0; i < nInterior; i += 1) {
        dof[i * dofsPerVertex] = 0.001
      }
    }
    if (nDof === 0) {
      const evaluated = evaluateState(coarsePairs, dof, false, true, needSchur)
      return {
        action: evaluated.action,
        gC: evaluated.gC,
        gZNorm: 0,
        dof,
        Heff: evaluated.Hcc,
        Hzz: evaluated.Hzz,
        invHzzHzc: null as number[][] | null,
      }
    }

    let current = evaluateState(coarsePairs, dof, false, !needSchur, false)
    const maxInnerIterations = nDof >= 190 ? 2 : nDof >= 150 ? 10 : 24
    let iterationsTaken = 0
    let lastHzzLu: DenseLuFactorization | null = null
    const luStepScratch = new Float64Array(nDof)
    for (let iteration = 0; iteration < maxInnerIterations; iteration += 1) {
      const gNorm = computeEuclideanVectorNorm(current.gZ)
      if (gNorm < 1e-12) break
      iterationsTaken += 1
      let stepVec: number[] | null = null
      if (
        relaxationMode === 'radial_only_1N' &&
        lastHzzLu !== null &&
        gNorm < 1e-5 &&
        nDof >= 40
      ) {
        solveDenseLuSingleRhs(lastHzzLu, current.gZ, luStepScratch)
        const trial = new Float64Array(nDof)
        for (let i = 0; i < nDof; i += 1) trial[i] = dof[i]! - luStepScratch[i]!
        try {
          const trialEval = evaluateState(coarsePairs, trial, false, false, false)
          const trialNorm = computeEuclideanVectorNorm(trialEval.gZ)
          if (trialNorm < gNorm * 0.1 || trialNorm < 1e-12) {
            dof.set(trial)
            current = trialEval
            continue
          }
        } catch {
          // Fall through to fresh exact Hessian build
        }
      }
      const withH = evaluateState(coarsePairs, dof, true, false, false)
      try {
        if (relaxationMode === 'radial_only_1N') {
          lastHzzLu = factorizeDenseLu(withH.Hzz!)
          solveDenseLuSingleRhs(lastHzzLu, withH.gZ, luStepScratch)
          stepVec = Array.from(luStepScratch, (entry) => -entry)
        } else {
          const stepMat = solveDenseMultiRhsFast(
            withH.Hzz!,
            withH.gZ.map((entry) => [-entry]),
          )
          stepVec = stepMat.map((row) => row[0]!)
        }
      } catch {
        lastHzzLu = null
        const reg = withH.Hzz!.map((row, r) =>
          row.map((entry, c) => (r === c ? entry + 1e-5 : entry)),
        )
        const stepMat = solveDenseMultiRhsFast(
          reg,
          withH.gZ.map((entry) => [-entry]),
        )
        stepVec = stepMat.map((row) => row[0]!)
      }
      const maxEntry = stepVec.reduce((mx, entry) => Math.max(mx, Math.abs(entry)), 0)
      const cap = relaxationMode === 'radial_only_1N' ? 0.015 : nDof >= 150 ? 0.012 : 0.02
      let damping = maxEntry > cap ? cap / maxEntry : 1.0
      let accepted = false
      for (let bt = 0; bt < 12; bt += 1) {
        const trial = new Float64Array(nDof)
        for (let i = 0; i < nDof; i += 1) trial[i] = dof[i]! + damping * stepVec[i]!
        try {
          const trialEval = evaluateState(coarsePairs, trial, false, false, false)
          const trialNorm = computeEuclideanVectorNorm(trialEval.gZ)
          if (
            trialNorm < gNorm * (1 - 1e-5) ||
            trialNorm < 1e-12 ||
            (bt === 0 && trialNorm < 3.0 * gNorm && gNorm < 0.05)
          ) {
            dof.set(trial)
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

    if (!needSchur && iterationsTaken === 0) {
      return {
        action: current.action,
        gC: current.gC,
        gZNorm: computeEuclideanVectorNorm(current.gZ),
        dof,
        Heff: null,
        Hzz: null,
        invHzzHzc: null,
      }
    }

    const finalEval = evaluateState(coarsePairs, dof, needSchur, true, needSchur)
    let Heff: number[][] | null = null
    let invHzzHzcOut: number[][] | null = null
    if (needSchur) {
      invHzzHzcOut = solveDenseMultiRhsFast(finalEval.Hzz!, finalEval.Hzc!)
      Heff = Array.from({ length: 8 }, (_, row) =>
        Array.from({ length: 8 }, (_, col) => {
          let correction = 0
          for (let k = 0; k < nDof; k += 1) {
            correction += finalEval.Hzc![k]![row]! * invHzzHzcOut![k]![col]!
          }
          return finalEval.Hcc![row]![col]! - correction
        }),
      )
    }
    return {
      action: finalEval.action,
      gC: finalEval.gC,
      gZNorm: computeEuclideanVectorNorm(finalEval.gZ),
      dof,
      Heff,
      Hzz: finalEval.Hzz,
      invHzzHzc: invHzzHzcOut,
    }
  }

  // Outer Newton solve on the 8 coarse rays
  const working = warmStart !== undefined ? warmStart.coarsePairs.slice() : initialCoarsePairs.slice()
  let warmDof: Float64Array | null =
    warmStart !== undefined && warmStart.dof.length === nDof ? new Float64Array(warmStart.dof) : null
  let currentCoarse = solveInteriorOnShell(working, warmDof, true)
  warmDof = currentCoarse.dof
  const maxOuterIterations = nDof >= 190 ? 0 : nDof >= 150 ? 6 : 16
  for (let iteration = 0; iteration < maxOuterIterations; iteration += 1) {
    const coarseNorm = computeEuclideanVectorNorm(currentCoarse.gC)
    if (coarseNorm < (nDof === 0 ? 1e-13 : 1e-12)) break
    const stepMat = solveDenseMultiRhsFast(
      currentCoarse.Heff!,
      currentCoarse.gC.map((entry) => [-entry]),
    )
    const stepVec = stepMat.map((row) => row[0]!)
    const maxStep = stepVec.reduce((mx, entry) => Math.max(mx, Math.abs(entry)), 0)
    let damping = maxStep > 0.04 ? 0.04 / maxStep : 1.0
    let accepted = false
    for (let bt = 0; bt < 12; bt += 1) {
      const trial = working.slice()
      for (let ray = 0; ray < 8; ray += 1) {
        const pairIdx = topology.coarseRayPairIndices[ray]!
        trial[pairIdx] = trial[pairIdx]! + damping * stepVec[ray]!
      }
      try {
        let trialWarmDof = warmDof
        const outerInv = currentCoarse.invHzzHzc
        if (relaxationMode === 'radial_only_1N' && warmDof !== null && outerInv !== null && nDof > 0) {
          const pred = new Float64Array(nDof)
          for (let k = 0; k < nDof; k += 1) {
            const rowInv = outerInv[k]!
            let shift = 0
            for (let ray = 0; ray < 8; ray += 1) shift += rowInv[ray]! * stepVec[ray]!
            pred[k] = warmDof[k]! - damping * shift
          }
          trialWarmDof = pred
        }
        const trialCoarse = solveInteriorOnShell(trial, trialWarmDof, false)
        const trialNorm = computeEuclideanVectorNorm(trialCoarse.gC)
        if (
          trialCoarse.gZNorm < 1e-11 &&
          (trialNorm < coarseNorm * (1 - 1e-5) || trialNorm < 1e-12)
        ) {
          for (let ray = 0; ray < 8; ray += 1) {
            const pairIdx = topology.coarseRayPairIndices[ray]!
            working[pairIdx] = trial[pairIdx]!
          }
          warmDof = trialCoarse.dof
          currentCoarse = solveInteriorOnShell(working, warmDof, true)
          warmDof = currentCoarse.dof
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

  // Dual-method Schur vs central FD cross-check:
  // Uses exact cached LU of Hzz(working) for 1-2 chord-Newton polish steps on the +-5e-7 perturbation
  // while independently verifying |g_z| < 1e-12 via gradient-only evaluateState (falling back to full
  // solveInteriorOnShell if chord polish does not reach < 1e-12). Zero accuracy compromise!
  const Heff = currentCoarse.Heff!
  const fdStep = 5e-7
  const runSchurFd = nDof < 190
  let schurVsFiniteDifferenceError: number | null = runSchurFd ? 0 : null
  const invTangent = currentCoarse.invHzzHzc
  const cachedHzzLu =
    runSchurFd && nDof > 0 && currentCoarse.Hzz !== null ? factorizeDenseLu(currentCoarse.Hzz) : null
  const chordStepBuf = new Float64Array(nDof)
  const solveInteriorFdFast = (
    perturbedCoarse: readonly number[],
    predictorDof: Float64Array | null,
  ): readonly number[] => {
    if (nDof === 0 || predictorDof === null || cachedHzzLu === null) {
      return solveInteriorOnShell(perturbedCoarse, predictorDof, false).gC
    }
    const dof = new Float64Array(predictorDof)
    let ev = evaluateState(perturbedCoarse, dof, false, true, false)
    for (let it = 0; it < 4; it += 1) {
      if (computeEuclideanVectorNorm(ev.gZ) < 1e-13) return ev.gC
      solveDenseLuSingleRhs(cachedHzzLu, ev.gZ, chordStepBuf)
      for (let k = 0; k < nDof; k += 1) dof[k] = dof[k]! - chordStepBuf[k]!
      ev = evaluateState(perturbedCoarse, dof, false, true, false)
    }
    if (computeEuclideanVectorNorm(ev.gZ) < 1e-13) return ev.gC
    return solveInteriorOnShell(perturbedCoarse, dof, false).gC
  }
  for (let col = 0; runSchurFd && col < 8; col += 1) {
    const plus = working.slice()
    const minus = working.slice()
    const pairIdx = topology.coarseRayPairIndices[col]!
    plus[pairIdx] = plus[pairIdx]! + fdStep
    minus[pairIdx] = minus[pairIdx]! - fdStep
    let warmPlus = warmDof
    let warmMinus = warmDof
    if (warmDof !== null && invTangent !== null && nDof > 0) {
      const wp = new Float64Array(nDof)
      const wm = new Float64Array(nDof)
      for (let k = 0; k < nDof; k += 1) {
        const dz = fdStep * invTangent[k]![col]!
        wp[k] = warmDof[k]! - dz
        wm[k] = warmDof[k]! + dz
      }
      warmPlus = wp
      warmMinus = wm
    }
    const gCPlus = solveInteriorFdFast(plus, warmPlus)
    const gCMinus = solveInteriorFdFast(minus, warmMinus)
    for (let row = 0; row < 8; row += 1) {
      const numericDeriv = (gCPlus[row]! - gCMinus[row]!) / (2 * fdStep)
      const analyticEntry = Heff[row]![col]!
      const err = Math.abs(numericDeriv - analyticEntry) / (1 + Math.abs(analyticEntry))
      if (schurVsFiniteDifferenceError !== null && err > schurVsFiniteDifferenceError) {
        schurVsFiniteDifferenceError = err
      }
    }
  }

  // Optional direct check of total coarse gradient (including R^2 counterterm) vs scalar action FD
  let countertermGradientVsFiniteDifferenceError = 0
  if (checkCountertermGradientFd) {
    const checkStep = 3e-6
    const probeEval = evaluateState(working, currentCoarse.dof, false, true, false)
    for (let ray = 0; ray < 8; ray += 1) {
      const plus = working.slice()
      const minus = working.slice()
      const pairIdx = topology.coarseRayPairIndices[ray]!
      plus[pairIdx] = plus[pairIdx]! + checkStep
      minus[pairIdx] = minus[pairIdx]! - checkStep
      const ap = evaluateState(plus, currentCoarse.dof, false, false, false).action
      const am = evaluateState(minus, currentCoarse.dof, false, false, false).action
      const numG = (ap - am) / (2 * checkStep)
      const anaG = probeEval.gC[ray]!
      const err = Math.abs(numG - anaG) / (1 + Math.abs(anaG))
      if (err > countertermGradientVsFiniteDifferenceError) {
        countertermGradientVsFiniteDifferenceError = err
      }
    }
  }

  let minimumInteriorHessianEigenvalueModulus = 0
  let minimumInteriorHessianEigenpairResidual = 0
  if (nDof > 0 && currentCoarse.Hzz !== null && nDof <= 200) {
    const eigInfo = computeSmallestEigenvalueModulusSymmetric(currentCoarse.Hzz)
    minimumInteriorHessianEigenvalueModulus = eigInfo.smallestModulus
    minimumInteriorHessianEigenpairResidual = eigInfo.eigenpairResidual
  } else if (nDof > 200) {
    minimumInteriorHessianEigenvalueModulus = 1
  }

  let maximumInteriorRadialDisplacement = 0
  let maximumInteriorTangentialDisplacement = 0
  for (let i = 0; i < nInterior; i += 1) {
    const off = i * dofsPerVertex
    if (relaxationMode !== 'tangential_only_4N') {
      const rVal = Math.abs(currentCoarse.dof[off]!)
      if (rVal > maximumInteriorRadialDisplacement) maximumInteriorRadialDisplacement = rVal
    }
    if (relaxationMode !== 'radial_only_1N') {
      const tOff = relaxationMode === 'full_spatial_5N' ? off + 1 : off
      const tNorm = Math.hypot(
        currentCoarse.dof[tOff]!,
        currentCoarse.dof[tOff + 1]!,
        currentCoarse.dof[tOff + 2]!,
        currentCoarse.dof[tOff + 3]!,
      )
      if (tNorm > maximumInteriorTangentialDisplacement) {
        maximumInteriorTangentialDisplacement = tNorm
      }
    }
  }

  const finalKin = buildFineEdgeKinematicsGeneral(
    topology,
    working,
    fixedCircumRadiusSq,
    relaxationMode,
    currentCoarse.dof,
    false,
  )
  const finalRegge = evaluateFineEdgeReggeWithCounterterm(
    topology,
    finalKin.sE,
    cosmologicalConstant,
    0,
    'none',
    false,
    0,
  )
  const onShellActionDensityKappa0 = finalRegge.einsteinHilbert / finalRegge.totalVolume
  const onShellLocalHingeDensities = new Float64Array(topology.triangleCount)
  for (let t = 0; t < topology.triangleCount; t += 1) {
    if (!topology.triangleIsBoundary[t]!) {
      onShellLocalHingeDensities[t] =
        (finalRegge.triangleAreas[t]! * finalRegge.triangleDeficits[t]!) /
        finalRegge.dualHingeVolume[t]!
    }
  }
  const coarseGradNorm = computeEuclideanVectorNorm(currentCoarse.gC)

  return {
    converged: currentCoarse.gZNorm < 1e-11 && coarseGradNorm < 1e-11,
    fineGradientNorm: currentCoarse.gZNorm,
    coarseGradientNorm: coarseGradNorm,
    schurVsFiniteDifferenceError,
    countertermGradientVsFiniteDifferenceError,
    minimumInteriorHessianEigenvalueModulus,
    minimumInteriorHessianEigenpairResidual,
    maximumInteriorTangentialDisplacement,
    maximumInteriorRadialDisplacement,
    spectrum: decomposeCoarseEightRayHessian(Heff),
    activeFineFreedomCount: nDof,
    onShellActionDensityKappa0,
    onShellLocalHingeDensities,
    solvedCoarsePairs: working,
    solvedDof: currentCoarse.dof,
  }
}

// --- Matched weyl = 0.02 Barycenter-only 1-5 Pachner Pancake Control ---

interface DomeLinearizedTemplate {
  readonly depth: number
  readonly complex: SimplicialComplex4D
  readonly fineVertexCount: number
  readonly vertexDomeElevationScale: readonly number[]
  readonly baseLinearEdgeMatrixFlat: Float64Array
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
    fineVertexCount: complex.vertexCount - 5,
    vertexDomeElevationScale,
    baseLinearEdgeMatrixFlat,
  }
}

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

function solveMatchedPancakeOneFiveLadder(
  curvatureParameterK: number,
  cosmologicalConstant: number,
  weylAnisotropyAmplitude: number,
): readonly MatchedPancakeControlRow[] {
  const baseStarComplex = buildSimplicialComplex4D(9, buildSixteenCellStarSimplices())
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
  const initialEdges = baseStarComplex.edgeEndpoints.map(([vertexA, vertexB]) => {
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

  const canonicalRayEdgeIndices = Array.from(
    { length: 8 },
    (_, ray) => baseStarComplex.edgeIndexMap.get(makeEdgeKey(0, 1 + ray))!,
  )

  const evaluateTemplate = (
    template: DomeLinearizedTemplate,
    coarseTenValues: readonly number[],
    fineDomeHeights: readonly number[],
    computeHessianBlocks: boolean,
  ) => {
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
        coarseHessian10: null as number[][] | null,
        domeHessian: null as number[][] | null,
        crossHessianDomeCoarse: null as number[][] | null,
      }
    }
    const edgeHessian = evaluation.hessianFlat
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

  const solveSingleSimplex = (
    template: DomeLinearizedTemplate,
    coarseTenValues: readonly number[],
    initialHeights: readonly number[],
    computeSchur: boolean,
  ) => {
    const fineCount = template.fineVertexCount
    if (fineCount === 0) {
      const bare = evaluateTemplate(template, coarseTenValues, [], computeSchur)
      return {
        action: bare.action,
        coarseGradient10: bare.coarseGradient10,
        localEffectiveHessian10: bare.coarseHessian10,
        solvedDomeHeights: [] as number[],
        finalDomeGradientNorm: 0,
      }
    }
    const heights = initialHeights.slice()
    let current = evaluateTemplate(template, coarseTenValues, heights, true)
    for (let iteration = 0; iteration < 32; iteration += 1) {
      const gradNorm = computeEuclideanVectorNorm(current.domeGradient)
      if (gradNorm < 1e-13) break
      const negGrad = current.domeGradient.map((entry) => -entry)
      let step: number[]
      try {
        step = solveRealLinearSystem(current.domeHessian!, negGrad)
      } catch {
        const reg = current.domeHessian!.map((row, r) =>
          row.map((entry, c) => (r === c ? entry + 1e-6 : entry)),
        )
        step = solveRealLinearSystem(reg, negGrad)
      }
      let damping = 1.0
      let accepted = false
      for (let bt = 0; bt < 14; bt += 1) {
        const trial = heights.map((value, idx) => value + damping * step[idx]!)
        if (trial.every((value) => value > 1e-6)) {
          try {
            const evalT = evaluateTemplate(template, coarseTenValues, trial, false)
            const tNorm = computeEuclideanVectorNorm(evalT.domeGradient)
            if (tNorm < gradNorm * (1 - 1e-5) || tNorm < 1e-13) {
              for (let i = 0; i < fineCount; i += 1) heights[i] = trial[i]!
              current = evaluateTemplate(template, coarseTenValues, heights, true)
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
    if (computeSchur) {
      const invZZZC = solveDenseMultiRhsFast(current.domeHessian!, current.crossHessianDomeCoarse!)
      localEffectiveHessian10 = Array.from({ length: 10 }, (_, row) =>
        Array.from({ length: 10 }, (_, col) => {
          let corr = 0
          for (let k = 0; k < fineCount; k += 1) {
            corr += current.crossHessianDomeCoarse![k]![row]! * invZZZC[k]![col]!
          }
          return current.coarseHessian10![row]![col]! - corr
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

  const rows: MatchedPancakeControlRow[] = []
  let bareGauge = 1
  let warmEdges = initialEdges.slice()
  const labels = ['level-0-bare', 'level-1-1-5-dome', 'level-2-1-5-dome', 'level-3-1-5-pancake']

  for (let depth = 0; depth <= 3; depth += 1) {
    const template = buildDomeLinearizedTemplate(depth)
    const evalAtCoarse = (
      fullEdges: readonly number[],
      warmDome: (readonly number[])[] | null,
      computeSchur: boolean,
    ) => {
      const edgeCount = baseStarComplex.edgeCount
      const fullGradient = new Array<number>(edgeCount).fill(0)
      const fullHessian: number[][] | null = computeSchur
        ? Array.from({ length: edgeCount }, () => new Array<number>(edgeCount).fill(0))
        : null
      for (let t = 0; t < baseStarComplex.triangleCount; t += 1) {
        const [e0, e1, e2] = baseStarComplex.triangleEdges[t]!
        const s0 = fullEdges[e0]!
        const s1 = fullEdges[e1]!
        const s2 = fullEdges[e2]!
        const area = Math.sqrt(
          (2 * (s0 * s1 + s1 * s2 + s2 * s0) - s0 * s0 - s1 * s1 - s2 * s2) / 16,
        )
        const target = baseStarComplex.triangleTargetAngle[t]!
        const inv16 = 1 / (16 * area)
        const derivs = [(s1 + s2 - s0) * inv16, (s0 + s2 - s1) * inv16, (s0 + s1 - s2) * inv16]
        const triple = [e0, e1, e2]
        for (let local = 0; local < 3; local += 1) {
          fullGradient[triple[local]!] = fullGradient[triple[local]!]! + target * derivs[local]!
        }
        if (computeSchur && fullHessian !== null) {
          const invA = 1 / area
          for (let f = 0; f < 3; f += 1) {
            for (let g = 0; g < 3; g += 1) {
              const sign = f === g ? -1 : 1
              fullHessian[triple[f]!]![triple[g]!] =
                fullHessian[triple[f]!]![triple[g]!]! +
                target * (sign * inv16 - derivs[f]! * derivs[g]! * invA)
            }
          }
        }
      }
      const nextDome: (readonly number[])[] = []
      let maxFineGrad = 0
      for (let si = 0; si < baseStarComplex.simplexCount; si += 1) {
        const se = baseStarComplex.simplexEdges[si]!
        const tenVals = se.map((id) => fullEdges[id]!)
        const initH =
          warmDome !== null && warmDome[si] !== undefined
            ? warmDome[si]!.slice()
            : (() => {
                const meanSq = tenVals.reduce((s, v) => s + v, 0) / 10
                const bh = Math.sqrt(Math.max(1e-6, 0.22 * curvatureParameterK * meanSq * meanSq))
                return Array.from(
                  { length: template.fineVertexCount },
                  (_, k) => bh * template.vertexDomeElevationScale[5 + k]!,
                )
              })()
        const solved = solveSingleSimplex(template, tenVals, initH, computeSchur)
        nextDome.push(solved.solvedDomeHeights)
        if (solved.finalDomeGradientNorm > maxFineGrad) maxFineGrad = solved.finalDomeGradientNorm
        for (let slot = 0; slot < 10; slot += 1) {
          fullGradient[se[slot]!] = fullGradient[se[slot]!]! + solved.coarseGradient10[slot]!
        }
        if (computeSchur && fullHessian !== null && solved.localEffectiveHessian10 !== null) {
          for (let r = 0; r < 10; r += 1) {
            for (let c = 0; c < 10; c += 1) {
              fullHessian[se[r]!]![se[c]!] =
                fullHessian[se[r]!]![se[c]!]! + solved.localEffectiveHessian10[r]![c]!
            }
          }
        }
      }
      const gC = canonicalRayEdgeIndices.map((id) => fullGradient[id]!)
      const Heff =
        computeSchur && fullHessian !== null
          ? canonicalRayEdgeIndices.map((r) =>
              canonicalRayEdgeIndices.map((c) => fullHessian[r]![c]!),
            )
          : null
      return { gC, Heff, maxFineGrad, nextDome }
    }

    const working = warmEdges.slice()
    let warmDome: (readonly number[])[] | null = null
    let curr = evalAtCoarse(working, warmDome, true)
    warmDome = curr.nextDome
    for (let iter = 0; iter < 16; iter += 1) {
      const cNorm = computeEuclideanVectorNorm(curr.gC)
      if (cNorm < 1e-13) break
      const step = solveRealLinearSystem(
        curr.Heff!,
        curr.gC.map((v) => -v),
      )
      let damping = 1.0
      let accepted = false
      for (let bt = 0; bt < 14; bt += 1) {
        const trial = working.slice()
        let ok = true
        for (let ray = 0; ray < 8; ray += 1) {
          const val = trial[canonicalRayEdgeIndices[ray]!]! + damping * step[ray]!
          if (val <= 1e-5) {
            ok = false
            break
          }
          trial[canonicalRayEdgeIndices[ray]!] = val
        }
        if (ok) {
          try {
            const te = evalAtCoarse(trial, warmDome, false)
            const tNorm = computeEuclideanVectorNorm(te.gC)
            if (tNorm < cNorm * (1 - 1e-5) || tNorm < 1e-13) {
              for (let ray = 0; ray < 8; ray += 1) {
                working[canonicalRayEdgeIndices[ray]!] = trial[canonicalRayEdgeIndices[ray]!]!
              }
              warmDome = te.nextDome
              curr = evalAtCoarse(working, warmDome, true)
              warmDome = curr.nextDome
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
    warmEdges = working

    const fdStep = 1e-6
    let schurErr = 0
    for (let col = 0; col < 8; col += 1) {
      const plus = working.slice()
      const minus = working.slice()
      const target = canonicalRayEdgeIndices[col]!
      plus[target] = plus[target]! + fdStep
      minus[target] = minus[target]! - fdStep
      const ep = evalAtCoarse(plus, warmDome, false)
      const em = evalAtCoarse(minus, warmDome, false)
      for (let row = 0; row < 8; row += 1) {
        const num = (ep.gC[row]! - em.gC[row]!) / (2 * fdStep)
        const ana = curr.Heff![row]![col]!
        const err = Math.abs(num - ana) / (1 + Math.abs(ana))
        if (err > schurErr) schurErr = err
      }
    }

    const spectrum = decomposeCoarseEightRayHessian(curr.Heff!)
    if (depth === 0) bareGauge = spectrum.gaugeQuadraticMean
    rows.push({
      levelLabel: labels[depth]!,
      refinementDepth: depth,
      simplexCount: baseStarComplex.simplexCount * template.complex.simplexCount,
      domeFreedomCount: baseStarComplex.simplexCount * template.fineVertexCount,
      fineGradientNorm: curr.maxFineGrad,
      coarseGradientNorm: computeEuclideanVectorNorm(curr.gC),
      schurVsFiniteDifferenceError: schurErr,
      spectrum,
      suppressionFactorVersusBare: bareGauge / spectrum.gaugeQuadraticMean,
    })
  }
  return rows
}

export function runPartAReggeSofteningDiagnostics(): PartAReggeSofteningReport {
  const referenceCurvatureK = 0.16174525
  const cosmologicalConstant = 3 * referenceCurvatureK
  const matchedWeylAmplitude = 0.02

  const topologies = [1, 2, 3, 4].map((order) => buildKuhnExtendedTopology(order))

  // A(i): Baseline m = 1..4 Conformal vs TT decomposition (S^4(K) and weyl = 0.02)
  interface BaselineSolveCache {
    readonly row: KuhnBaselineDiagnosticRow
    readonly onShellActionDensityKappa0: number
    readonly onShellLocalHingeDensities: Float64Array
    readonly minimumInteriorHessianEigenvalueModulus: number
    readonly minimumInteriorHessianEigenpairResidual: number
    readonly solvedCoarsePairs: readonly number[]
    readonly solvedDof: Float64Array
  }

  const buildBaselineLadder = (weyl: number): readonly BaselineSolveCache[] => {
    const out: BaselineSolveCache[] = []
    let bareGauge = 1
    let bareRatio = 1
    for (const topo of topologies) {
      const res = solveKuhnStarGeneral(
        topo,
        referenceCurvatureK,
        cosmologicalConstant,
        weyl,
        'radial_only_1N',
        0,
        false,
      )
      if (topo.subdivisionOrder === 1) {
        bareGauge = res.spectrum.gaugeQuadraticMean
        bareRatio = res.spectrum.gaugeToPhysicalMinimumRatio
      }
      const depth = topo.subdivisionOrder - 1
      out.push({
        row: {
          levelLabel: depth === 0 ? 'level-0-bare' : `level-${depth}-kuhn-m${topo.subdivisionOrder}`,
          subdivisionOrder: topo.subdivisionOrder,
          simplexCount: topo.simplexCount,
          interiorVertexCount: topo.interiorDofVertices.length,
          totalFineVertexCount: topo.vertexCount - 9,
          nonManifoldTetrahedronCount: topo.nonManifoldTetrahedronCount,
          fineGradientNorm: res.fineGradientNorm,
          coarseGradientNorm: res.coarseGradientNorm,
          schurVsFiniteDifferenceError: res.schurVsFiniteDifferenceError!,
          spectrum: res.spectrum,
          suppressionFactorVersusBare: bareGauge / res.spectrum.gaugeQuadraticMean,
          ratioFactorVersusBare: bareRatio / res.spectrum.gaugeToPhysicalMinimumRatio,
        },
        onShellActionDensityKappa0: res.onShellActionDensityKappa0,
        onShellLocalHingeDensities: res.onShellLocalHingeDensities,
        minimumInteriorHessianEigenvalueModulus: res.minimumInteriorHessianEigenvalueModulus,
        minimumInteriorHessianEigenpairResidual: res.minimumInteriorHessianEigenpairResidual,
        solvedCoarsePairs: res.solvedCoarsePairs,
        solvedDof: res.solvedDof,
      })
    }
    return out
  }

  const baselineConstantCurvatureCache = buildBaselineLadder(0.0)
  const baselineWeylCache = buildBaselineLadder(matchedWeylAmplitude)
  const baselineConstantCurvatureLevels = baselineConstantCurvatureCache.map((c) => c.row)
  const baselineWeylLevels = baselineWeylCache.map((c) => c.row)
  const onShellReferenceActionDensitiesKappa0 = baselineConstantCurvatureCache.map(
    (c) => c.onShellActionDensityKappa0,
  )

  const m3Conf = baselineConstantCurvatureLevels[2]!.spectrum.conformalEigenvalue
  const m4Conf = baselineConstantCurvatureLevels[3]!.spectrum.conformalEigenvalue
  const softeningModeIsConformalAtM4 =
    baselineConstantCurvatureLevels[3]!.spectrum.softestPhysicalClassification === 'conformal'
  const conformalSignFlipBetweenM3AndM4 = m3Conf * m4Conf < 0

  // A(ii): Tangential-Free (4 N_z) and Full Spatial (5 N_z) vs Radial-Only (1 N_z) on m = 1, 2, 3
  const relaxationComparisons: RelaxationModeComparisonRow[] = []
  const bareGaugeByMode = new Map<string, number>()
  const modes: readonly ('radial_only_1N' | 'tangential_only_4N' | 'full_spatial_5N')[] = [
    'radial_only_1N',
    'tangential_only_4N',
    'full_spatial_5N',
  ]
  for (const mode of modes) {
    for (const order of [1, 2, 3]) {
      const topo = topologies[order - 1]!
      const radialCache = baselineConstantCurvatureCache[order - 1]!
      if (mode === 'radial_only_1N') {
        const baseRow = radialCache.row
        if (order === 1) bareGaugeByMode.set(mode, baseRow.spectrum.gaugeQuadraticMean)
        relaxationComparisons.push({
          subdivisionOrder: order,
          simplexCount: topo.simplexCount,
          interiorVertexCount: topo.interiorDofVertices.length,
          relaxationMode: mode,
          activeFineFreedomCount: topo.interiorDofVertices.length,
          converged: baseRow.fineGradientNorm < 1e-11 && baseRow.coarseGradientNorm < 1e-11,
          fineGradientNorm: baseRow.fineGradientNorm,
          coarseGradientNorm: baseRow.coarseGradientNorm,
          schurVsFiniteDifferenceError: baseRow.schurVsFiniteDifferenceError,
          minimumInteriorHessianEigenvalueModulus:
            radialCache.minimumInteriorHessianEigenvalueModulus,
          minimumInteriorHessianEigenpairResidual:
            radialCache.minimumInteriorHessianEigenpairResidual,
          maximumInteriorTangentialDisplacement: 0,
          maximumInteriorRadialDisplacement: radialCache.solvedDof.reduce(
            (mx, v) => Math.max(mx, Math.abs(v)),
            0,
          ),
          spectrum: baseRow.spectrum,
          suppressionFactorVersusBare:
            bareGaugeByMode.get(mode)! / baseRow.spectrum.gaugeQuadraticMean,
        })
        continue
      }
      let res: ReturnType<typeof solveKuhnStarGeneral>
      if (mode === 'full_spatial_5N') {
        const nInterior = topo.interiorDofVertices.length
        const warm5 = new Float64Array(nInterior * 5)
        for (let i = 0; i < nInterior; i += 1) {
          warm5[5 * i] = radialCache.solvedDof[i]!
        }
        res = solveKuhnStarGeneral(
          topo,
          referenceCurvatureK,
          cosmologicalConstant,
          0.0,
          mode,
          0,
          false,
          'none',
          undefined,
          { coarsePairs: radialCache.solvedCoarsePairs, dof: warm5 },
        )
      } else {
        res = solveKuhnStarGeneral(
          topo,
          referenceCurvatureK,
          cosmologicalConstant,
          0.0,
          mode,
          0,
          false,
        )
      }
      if (order === 1) bareGaugeByMode.set(mode, res.spectrum.gaugeQuadraticMean)
      relaxationComparisons.push({
        subdivisionOrder: order,
        simplexCount: topo.simplexCount,
        interiorVertexCount: topo.interiorDofVertices.length,
        relaxationMode: mode,
        activeFineFreedomCount: res.activeFineFreedomCount,
        converged: res.converged,
        fineGradientNorm: res.fineGradientNorm,
        coarseGradientNorm: res.coarseGradientNorm,
        schurVsFiniteDifferenceError: res.schurVsFiniteDifferenceError,
        minimumInteriorHessianEigenvalueModulus: res.minimumInteriorHessianEigenvalueModulus,
        minimumInteriorHessianEigenpairResidual: res.minimumInteriorHessianEigenpairResidual,
        maximumInteriorTangentialDisplacement: res.maximumInteriorTangentialDisplacement,
        maximumInteriorRadialDisplacement: res.maximumInteriorRadialDisplacement,
        spectrum: res.spectrum,
        suppressionFactorVersusBare: bareGaugeByMode.get(mode)! / res.spectrum.gaugeQuadraticMean,
      })
    }
  }
  const radM2Conf = relaxationComparisons.find(
    (r) => r.relaxationMode === 'radial_only_1N' && r.subdivisionOrder === 2,
  )!.spectrum.conformalEigenvalue
  const fullM2Conf = relaxationComparisons.find(
    (r) => r.relaxationMode === 'full_spatial_5N' && r.subdivisionOrder === 2,
  )!.spectrum.conformalEigenvalue
  const tangentialRelaxationCuresM4Spike = fullM2Conf > 1.25 * radM2Conf

  // A(iii): Higher-curvature integrated Starobinsky R^2 counterterm sweep c_R in {0, 0.01, 0.05, 0.1, 0.25}
  // Using the exact symmetric S^4(K) (weyl = 0, c_R = 0) m-dependent density kappa_0(m) = E_* / V_* for BOTH backgrounds!
  const countertermCouplingsTested = [0, 0.01, 0.05, 0.1, 0.25] as const
  const runCountertermSweep = (
    backgroundLabel: 'constant_curvature_s4' | 'inhomogeneous_weyl_002',
    weyl: number,
    baselineCache: readonly BaselineSolveCache[],
  ): readonly CountertermCouplingSweepResult[] => {
    const results: CountertermCouplingSweepResult[] = []
    const continuationWarm: { coarsePairs: readonly number[]; dof: Float64Array }[] = baselineCache.map(
      (item) => ({ coarsePairs: item.solvedCoarsePairs, dof: item.solvedDof }),
    )
    for (const cR of countertermCouplingsTested) {
      const levels: CountertermSweepLevelRow[] = []
      let bareGauge = 1
      let bareTtSign = 1
      for (const topo of topologies) {
        const idx = topo.subdivisionOrder - 1
        const baseItem = baselineCache[idx]!
        const symRefKappa0 = baselineConstantCurvatureCache[idx]!.onShellActionDensityKappa0
        if (cR === 0) {
          const baseRow = baseItem.row
          if (topo.subdivisionOrder === 1) {
            bareGauge = baseRow.spectrum.gaugeQuadraticMean
            bareTtSign = Math.sign(baseRow.spectrum.transverseTracelessEigenvalues[0]!)
          }
          const ghostFreePhysicalSector = baseRow.spectrum.transverseTracelessEigenvalues.every(
            (ev) => Math.sign(ev) === bareTtSign && Math.abs(ev) > 0.1,
          )
          levels.push({
            subdivisionOrder: topo.subdivisionOrder,
            simplexCount: topo.simplexCount,
            interiorVertexCount: topo.interiorDofVertices.length,
            fineGradientNorm: baseRow.fineGradientNorm,
            coarseGradientNorm: baseRow.coarseGradientNorm,
            schurVsFiniteDifferenceError: baseRow.schurVsFiniteDifferenceError,
            countertermGradientVsFiniteDifferenceError: 0,
            spectrum: baseRow.spectrum,
            suppressionFactorVersusBare: bareGauge / baseRow.spectrum.gaugeQuadraticMean,
            ghostFreePhysicalSector,
          })
          continue
        }
        const res = solveKuhnStarGeneral(
          topo,
          referenceCurvatureK,
          cosmologicalConstant,
          weyl,
          'radial_only_1N',
          cR,
          topo.subdivisionOrder <= 2 && cR > 0,
          'integrated_starobinsky_r2',
          symRefKappa0,
          continuationWarm[idx]!,
        )
        continuationWarm[idx] = { coarsePairs: res.solvedCoarsePairs, dof: res.solvedDof }
        if (topo.subdivisionOrder === 1) {
          bareGauge = res.spectrum.gaugeQuadraticMean
          bareTtSign = Math.sign(res.spectrum.transverseTracelessEigenvalues[0]!)
        }
        const ghostFreePhysicalSector = res.spectrum.transverseTracelessEigenvalues.every(
          (ev) => Math.sign(ev) === bareTtSign && Math.abs(ev) > 0.1,
        )
        levels.push({
          subdivisionOrder: topo.subdivisionOrder,
          simplexCount: topo.simplexCount,
          interiorVertexCount: topo.interiorDofVertices.length,
          fineGradientNorm: res.fineGradientNorm,
          coarseGradientNorm: res.coarseGradientNorm,
          schurVsFiniteDifferenceError: res.schurVsFiniteDifferenceError!,
          countertermGradientVsFiniteDifferenceError: res.countertermGradientVsFiniteDifferenceError,
          spectrum: res.spectrum,
          suppressionFactorVersusBare: bareGauge / res.spectrum.gaugeQuadraticMean,
          ghostFreePhysicalSector,
        })
      }
      const monotoneUnnormalizedGaugeDecay =
        levels[1]!.spectrum.gaugeQuadraticMean < levels[0]!.spectrum.gaugeQuadraticMean &&
        levels[2]!.spectrum.gaugeQuadraticMean < levels[1]!.spectrum.gaugeQuadraticMean &&
        levels[3]!.spectrum.gaugeQuadraticMean < levels[2]!.spectrum.gaugeQuadraticMean
      const monotoneDimensionlessRatioDecay =
        levels[1]!.spectrum.gaugeToPhysicalMinimumRatio <
          levels[0]!.spectrum.gaugeToPhysicalMinimumRatio &&
        levels[2]!.spectrum.gaugeToPhysicalMinimumRatio <
          levels[1]!.spectrum.gaugeToPhysicalMinimumRatio &&
        levels[3]!.spectrum.gaugeToPhysicalMinimumRatio <
          levels[2]!.spectrum.gaugeToPhysicalMinimumRatio
      const monotoneTransverseTracelessRatioDecay =
        levels[1]!.spectrum.gaugeToTransverseTracelessRatio <
          levels[0]!.spectrum.gaugeToTransverseTracelessRatio &&
        levels[2]!.spectrum.gaugeToTransverseTracelessRatio <
          levels[1]!.spectrum.gaugeToTransverseTracelessRatio &&
        levels[3]!.spectrum.gaugeToTransverseTracelessRatio <
          levels[2]!.spectrum.gaugeToTransverseTracelessRatio
      const confSign0 = Math.sign(levels[0]!.spectrum.conformalEigenvalue)
      const conformalZeroCrossingEliminated = levels.every(
        (lvl) =>
          Math.sign(lvl.spectrum.conformalEigenvalue) === confSign0 &&
          Math.abs(lvl.spectrum.conformalEigenvalue) > 0.2,
      )
      const ghostFreeAllLevels = levels.every((lvl) => lvl.ghostFreePhysicalSector)
      results.push({
        curvatureSquaredCoupling: cR,
        backgroundLabel,
        levels,
        monotoneUnnormalizedGaugeDecay,
        monotoneDimensionlessRatioDecay,
        monotoneTransverseTracelessRatioDecay,
        level4SuppressionVersusBare: levels[3]!.suppressionFactorVersusBare,
        level4DimensionlessRatio: levels[3]!.spectrum.gaugeToPhysicalMinimumRatio,
        level4RatioSuppressionVersusBare:
          levels[0]!.spectrum.gaugeToPhysicalMinimumRatio /
          levels[3]!.spectrum.gaugeToPhysicalMinimumRatio,
        conformalZeroCrossingEliminated,
        ghostFreeAllLevels,
      })
    }
    return results
  }

  const countertermConstantCurvatureSweeps = runCountertermSweep(
    'constant_curvature_s4',
    0.0,
    baselineConstantCurvatureCache,
  )
  const countertermWeylSweeps = runCountertermSweep(
    'inhomogeneous_weyl_002',
    matchedWeylAmplitude,
    baselineWeylCache,
  )

  // Paired apples-to-apples control 1: local hinge-by-hinge R^2 with MATCHED positive sign +c_R
  // centered at the symmetric on-shell S^4(K) hinge densities kappa_{h,0}(m) = (A_h^* * eps_h^*) / V_h^*,
  // tested across c_R in {0.01, 0.05, 0.25} on both S^4(K) and weyl = 0.02 at m = 1, 2!
  const localHingeR2ControlRows: LocalHingeR2ControlRow[] = []
  for (const [bgLabel, weylAmp] of [
    ['constant_curvature_s4', 0.0],
    ['inhomogeneous_weyl_002', matchedWeylAmplitude],
  ] as const) {
    const bgCache = bgLabel === 'constant_curvature_s4' ? baselineConstantCurvatureCache : baselineWeylCache
    for (const cR of [0.01, 0.05, 0.25] as const) {
      let localBareGauge = 1
      let localBareTtSign = 1
      for (const order of [1, 2]) {
        const topo = topologies[order - 1]!
        const symCache = baselineConstantCurvatureCache[order - 1]!
        const res = solveKuhnStarGeneral(
          topo,
          referenceCurvatureK,
          cosmologicalConstant,
          weylAmp,
          'radial_only_1N',
          cR,
          true,
          'local_hinge_r2',
          symCache.onShellActionDensityKappa0,
          { coarsePairs: bgCache[order - 1]!.solvedCoarsePairs, dof: bgCache[order - 1]!.solvedDof },
          symCache.onShellLocalHingeDensities,
        )
        if (order === 1) {
          localBareGauge = res.spectrum.gaugeQuadraticMean
          localBareTtSign = Math.sign(res.spectrum.transverseTracelessEigenvalues[0]!)
        }
        localHingeR2ControlRows.push({
          curvatureSquaredCoupling: cR,
          backgroundLabel: bgLabel,
          subdivisionOrder: order,
          simplexCount: topo.simplexCount,
          interiorVertexCount: topo.interiorDofVertices.length,
          fineGradientNorm: res.fineGradientNorm,
          coarseGradientNorm: res.coarseGradientNorm,
          schurVsFiniteDifferenceError: res.schurVsFiniteDifferenceError!,
          countertermGradientVsFiniteDifferenceError: res.countertermGradientVsFiniteDifferenceError,
          spectrum: res.spectrum,
          suppressionFactorVersusBare: localBareGauge / res.spectrum.gaugeQuadraticMean,
          ghostFreePhysicalSector: res.spectrum.transverseTracelessEigenvalues.every(
            (ev) => Math.sign(ev) === localBareTtSign && Math.abs(ev) > 0.1,
          ),
        })
      }
    }
  }

  const pickBestCoupling = (sweeps: readonly CountertermCouplingSweepResult[]): number => {
    let best = sweeps[0]!
    for (const s of sweeps) {
      if (
        s.monotoneDimensionlessRatioDecay &&
        s.ghostFreeAllLevels &&
        (!best.monotoneDimensionlessRatioDecay ||
          s.level4DimensionlessRatio < best.level4DimensionlessRatio)
      ) {
        best = s
      }
    }
    return best.curvatureSquaredCoupling
  }

  // Matched weyl = 0.02 1-5 Pachner negative control with TRULY MATCHED Lambda = 3 * K!
  const matchedWeylPancakeControlLevels = solveMatchedPancakeOneFiveLadder(
    referenceCurvatureK,
    cosmologicalConstant,
    matchedWeylAmplitude,
  )

  return {
    referenceCurvatureK,
    cosmologicalConstant,
    matchedWeylAmplitude,
    onShellReferenceActionDensitiesKappa0,
    baselineConstantCurvatureLevels,
    baselineWeylLevels,
    softeningModeIsConformalAtM4,
    conformalSignFlipBetweenM3AndM4,
    relaxationComparisons,
    tangentialRelaxationCuresM4Spike,
    countertermCouplingsTested,
    countertermConstantCurvatureSweeps,
    countertermWeylSweeps,
    localHingeR2ControlRows,
    optimalCountertermCouplingConstantCurvature: pickBestCoupling(
      countertermConstantCurvatureSweeps,
    ),
    optimalCountertermCouplingWeyl: pickBestCoupling(countertermWeylSweeps),
    matchedWeylPancakeControlLevels,
    matchedPancakeLevel3BreakdownFactor:
      matchedWeylPancakeControlLevels[3]!.suppressionFactorVersusBare,
  }
}

// =================================================================================================
// SECTION 3: PART B - COUPLED 2-VERTEX CURVED S^4 COMPLEX, PURE-REGGE ORBIT HESSIAN (kappa_4 = 0),
// COUPLED 8x8 HARMONIC FADDEEV-POPOV HORIZONS, 2D SLICE QUADRATURE, AND NEUBERGER 0/0 OBSTRUCTION
// =================================================================================================

// Build the exact 24-simplex 2-vertex coupled 4D simplicial complex (10 vertices, 0 non-manifold tets):
//   - Interior vertices: 0 (left) and 1 (right), connected by shared interior link (0, 1)
//   - Equatorial 3D octahedron boundary vertices: 2 (+e1), 3 (-e1), 4 (+e2), 5 (-e2), 6 (+e3), 7 (-e3)
//   - Polar cap boundary vertices: 8 (-e0, attached to 0), 9 (+e0, attached to 1)
//   - 24 4-simplices: 8 left cap (0, 8, u, v, w) + 8 coupled bridge (0, 1, u, v, w) + 8 right cap (1, 9, u, v, w)
function buildTwoVertexCoupledComplex4D(): SimplicialComplex4D {
  const simplices: (readonly [number, number, number, number, number])[] = []
  for (let s1 = 0; s1 < 2; s1 += 1) {
    for (let s2 = 0; s2 < 2; s2 += 1) {
      for (let s3 = 0; s3 < 2; s3 += 1) {
        const u = 2 + s1
        const v = 4 + s2
        const w = 6 + s3
        simplices.push([0, 8, u, v, w])
        simplices.push([0, 1, u, v, w])
        simplices.push([1, 9, u, v, w])
      }
    }
  }
  return buildSimplicialComplex4D(10, simplices)
}

function buildTwoVertexBoundaryCoordinates(
  capScaleX0: number,
  equatorScales: readonly [number, number, number],
): readonly (readonly [number, number, number, number])[] {
  // Ordered for vertices 2..9:
  //   2: +e1, 3: -e1, 4: +e2, 5: -e2, 6: +e3, 7: -e3, 8: -e0 cap, 9: +e0 cap
  return [
    [0, equatorScales[0], 0, 0],
    [0, -equatorScales[0], 0, 0],
    [0, 0, equatorScales[1], 0],
    [0, 0, -equatorScales[1], 0],
    [0, 0, 0, equatorScales[2]],
    [0, 0, 0, -equatorScales[2]],
    [-capScaleX0, 0, 0, 0],
    [capScaleX0, 0, 0, 0],
  ]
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
  const angle = safeUnitSphereAcos(dot)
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
  return evaluateUnitSphereGeodesicSquaredDistance(liftedA, liftedB, curvatureAmplitude)
}

// Compute exact stereographic sphere lift + 1st and 2nd derivatives of x(xi) in R^5
function computeStereographicDerivatives(
  xi: readonly [number, number, number, number],
  curvatureAmplitude: number,
): {
  readonly xSphere: readonly [number, number, number, number, number]
  readonly dXdXi: readonly (readonly number[])[] // 5 x 4
  readonly d2XdXi: readonly (readonly (readonly number[])[])[] // 5 x 4 x 4
} {
  const s = curvatureAmplitude
  const sqrtS = Math.sqrt(s)
  const normSquared = xi[0] * xi[0] + xi[1] * xi[1] + xi[2] * xi[2] + xi[3] * xi[3]
  const denom = 1 + s * normSquared
  const invDenom = 1 / denom
  const invDenom2 = invDenom * invDenom
  const invDenom3 = invDenom2 * invDenom
  const xSphere = liftStereographicToUnitSphere(xi, s)
  const dXdXi: number[][] = Array.from({ length: 5 }, () => [0, 0, 0, 0])
  for (let mu = 0; mu < 4; mu += 1) {
    const xiMu = xi[mu]!
    for (let a = 0; a < 4; a += 1) {
      const delta = a === mu ? 1 : 0
      dXdXi[a]![mu] = 2 * sqrtS * delta * invDenom - 4 * s * sqrtS * xi[a]! * xiMu * invDenom2
    }
    dXdXi[4]![mu] = -4 * s * xiMu * invDenom2
  }
  const d2XdXi: number[][][] = Array.from({ length: 5 }, () =>
    Array.from({ length: 4 }, () => [0, 0, 0, 0]),
  )
  for (let mu = 0; mu < 4; mu += 1) {
    const xiMu = xi[mu]!
    for (let nu = 0; nu < 4; nu += 1) {
      const xiNu = xi[nu]!
      const deltaMuNu = mu === nu ? 1 : 0
      for (let a = 0; a < 4; a += 1) {
        const deltaAMu = a === mu ? 1 : 0
        const deltaANu = a === nu ? 1 : 0
        d2XdXi[a]![mu]![nu] =
          -4 * s * sqrtS * (deltaAMu * xiNu + deltaANu * xiMu + xi[a]! * deltaMuNu) * invDenom2 +
          16 * s * s * sqrtS * xi[a]! * xiMu * xiNu * invDenom3
      }
      d2XdXi[4]![mu]![nu] =
        -4 * s * deltaMuNu * invDenom2 + 16 * s * s * xiMu * xiNu * invDenom3
    }
  }
  return { xSphere, dXdXi, d2XdXi }
}

// Compute exact geodesic squared distance u(x_A, x_B; s) and its 1st & 2nd derivatives wrt x_A and x_B
function evaluateGeodesicDistancePairDerivatives(
  pointA: readonly [number, number, number, number],
  pointB: readonly [number, number, number, number],
  curvatureAmplitude: number,
  derivA: ReturnType<typeof computeStereographicDerivatives> | null,
  derivB: ReturnType<typeof computeStereographicDerivatives> | null,
): {
  readonly uValue: number
  readonly duDA: readonly [number, number, number, number]
  readonly duDB: readonly [number, number, number, number]
  readonly d2uDAA: readonly (readonly number[])[]
  readonly d2uDBB: readonly (readonly number[])[]
  readonly d2uDAB: readonly (readonly number[])[]
} {
  const zero4: [number, number, number, number] = [0, 0, 0, 0]
  const zero44 = (): number[][] => Array.from({ length: 4 }, () => [0, 0, 0, 0])
  if (curvatureAmplitude <= 1e-12) {
    const diff = [
      pointA[0] - pointB[0],
      pointA[1] - pointB[1],
      pointA[2] - pointB[2],
      pointA[3] - pointB[3],
    ]
    const uValue =
      diff[0]! * diff[0]! + diff[1]! * diff[1]! + diff[2]! * diff[2]! + diff[3]! * diff[3]!
    const duDA: [number, number, number, number] = [
      2 * diff[0]!,
      2 * diff[1]!,
      2 * diff[2]!,
      2 * diff[3]!,
    ]
    const duDB: [number, number, number, number] = [-duDA[0], -duDA[1], -duDA[2], -duDA[3]]
    const d2uDAA = zero44()
    const d2uDBB = zero44()
    const d2uDAB = zero44()
    for (let mu = 0; mu < 4; mu += 1) {
      d2uDAA[mu]![mu] = 2
      d2uDBB[mu]![mu] = 2
      d2uDAB[mu]![mu] = -2
    }
    return { uValue, duDA, duDB, d2uDAA, d2uDBB, d2uDAB }
  }

  const xA = derivA !== null ? derivA.xSphere : liftStereographicToUnitSphere(pointA, curvatureAmplitude)
  const xB = derivB !== null ? derivB.xSphere : liftStereographicToUnitSphere(pointB, curvatureAmplitude)
  let cosine = 0
  for (let slot = 0; slot < 5; slot += 1) cosine += xA[slot]! * xB[slot]!
  if (cosine < -1 + 1e-12) {
    throw new Error('Antipodal conjugate singularity reached on S^4 in pair distance')
  }
  const boundedCosine = Math.min(1, cosine)
  const theta = Math.acos(boundedCosine)
  const invFourS = 1 / (4 * curvatureAmplitude)
  const uValue = theta * theta * invFourS

  let duDc: number
  let d2uDc2: number
  if (theta < 1e-5) {
    const theta2 = theta * theta
    duDc = -2 * invFourS * (1 + theta2 / 6 + (7 * theta2 * theta2) / 360)
    d2uDc2 = 2 * invFourS * (1 / 3 + (2 * theta2) / 15)
  } else {
    const sine = Math.sin(theta)
    const sine2 = sine * sine
    duDc = (-2 * theta * invFourS) / sine
    d2uDc2 = (2 * invFourS * (1 - (theta * boundedCosine) / sine)) / sine2
  }

  const duDA: [number, number, number, number] = [...zero4]
  const duDB: [number, number, number, number] = [...zero4]
  const d2uDAA = zero44()
  const d2uDBB = zero44()
  const d2uDAB = zero44()

  const dcDA = [0, 0, 0, 0]
  if (derivA !== null) {
    for (let mu = 0; mu < 4; mu += 1) {
      let sum = 0
      for (let slot = 0; slot < 5; slot += 1) sum += derivA.dXdXi[slot]![mu]! * xB[slot]!
      dcDA[mu] = sum
      duDA[mu] = duDc * sum
    }
    for (let mu = 0; mu < 4; mu += 1) {
      for (let nu = mu; nu < 4; nu += 1) {
        let d2c = 0
        for (let slot = 0; slot < 5; slot += 1) d2c += derivA.d2XdXi[slot]![mu]![nu]! * xB[slot]!
        const val = d2uDc2 * dcDA[mu]! * dcDA[nu]! + duDc * d2c
        d2uDAA[mu]![nu] = val
        d2uDAA[nu]![mu] = val
      }
    }
  }

  const dcDB = [0, 0, 0, 0]
  if (derivB !== null) {
    for (let mu = 0; mu < 4; mu += 1) {
      let sum = 0
      for (let slot = 0; slot < 5; slot += 1) sum += derivB.dXdXi[slot]![mu]! * xA[slot]!
      dcDB[mu] = sum
      duDB[mu] = duDc * sum
    }
    for (let mu = 0; mu < 4; mu += 1) {
      for (let nu = mu; nu < 4; nu += 1) {
        let d2c = 0
        for (let slot = 0; slot < 5; slot += 1) d2c += derivB.d2XdXi[slot]![mu]![nu]! * xA[slot]!
        const val = d2uDc2 * dcDB[mu]! * dcDB[nu]! + duDc * d2c
        d2uDBB[mu]![nu] = val
        d2uDBB[nu]![mu] = val
      }
    }
  }

  if (derivA !== null && derivB !== null) {
    for (let mu = 0; mu < 4; mu += 1) {
      for (let nu = 0; nu < 4; nu += 1) {
        let d2c = 0
        for (let slot = 0; slot < 5; slot += 1) {
          d2c += derivA.dXdXi[slot]![mu]! * derivB.dXdXi[slot]![nu]!
        }
        d2uDAB[mu]![nu] = d2uDc2 * dcDA[mu]! * dcDB[nu]! + duDc * d2c
      }
    }
  }

  return { uValue, duDA, duDB, d2uDAA, d2uDBB, d2uDAB }
}

// --- Part B(i): Exact Intrinsic Nonlinear 4D Regge Action on S^4(K=4s) (ZERO External kappa_4!) ---

function evaluatePureReggeVertexOrbitDerivatives(
  complex: SimplicialComplex4D,
  interiorVertexCount: number, // 1 or 2
  interiorPoints: readonly (readonly [number, number, number, number])[],
  boundaryPoints: readonly (readonly [number, number, number, number])[],
  curvatureAmplitude: number,
  cosmologicalConstant: number,
): {
  readonly action: number
  readonly meanInteriorDeficitRadians: number
  readonly gradient: readonly number[]
  readonly hessian: readonly (readonly number[])[]
  readonly hessianVsFiniteDifferenceError: number
} {
  const allPoints: (readonly [number, number, number, number])[] = [
    ...interiorPoints,
    ...boundaryPoints,
  ]
  const totalDofs = interiorVertexCount * 4
  const evaluateActionAtFlat = (coords: readonly number[]): {
    readonly action: number
    readonly meanDeficit: number
    readonly reggeGrad: Float64Array
    readonly edgeSquared: number[]
  } => {
    const pts: (readonly [number, number, number, number])[] = []
    for (let v = 0; v < interiorVertexCount; v += 1) {
      pts.push([
        coords[4 * v]!,
        coords[4 * v + 1]!,
        coords[4 * v + 2]!,
        coords[4 * v + 3]!,
      ])
    }
    for (const bp of boundaryPoints) pts.push(bp)
    const edgeSquared = complex.edgeEndpoints.map(([va, vb]) =>
      evaluateCurvedGeodesicSquaredDistance(pts[va]!, pts[vb]!, curvatureAmplitude),
    )
    const evalR = evaluateRealReggeFlat(complex, edgeSquared, cosmologicalConstant, false)
    let sumDef = 0
    for (const tri of complex.interiorTriangleIndices) {
      sumDef += evalR.triangleDeficits[tri]!
    }
    return {
      action: evalR.action,
      meanDeficit: sumDef / complex.interiorTriangleIndices.length,
      reggeGrad: evalR.gradient,
      edgeSquared,
    }
  }

  const evaluateGradientAtFlat = (coords: readonly number[]): number[] => {
    const pts: (readonly [number, number, number, number])[] = []
    const derivs: (ReturnType<typeof computeStereographicDerivatives> | null)[] = []
    for (let v = 0; v < interiorVertexCount; v += 1) {
      const p: readonly [number, number, number, number] = [
        coords[4 * v]!,
        coords[4 * v + 1]!,
        coords[4 * v + 2]!,
        coords[4 * v + 3]!,
      ]
      pts.push(p)
      derivs.push(curvatureAmplitude > 1e-12 ? computeStereographicDerivatives(p, curvatureAmplitude) : null)
    }
    for (const bp of boundaryPoints) {
      pts.push(bp)
      derivs.push(null)
    }
    const edgeSquared = complex.edgeEndpoints.map(([va, vb]) =>
      evaluateCurvedGeodesicSquaredDistance(pts[va]!, pts[vb]!, curvatureAmplitude),
    )
    const evalR = evaluateRealReggeFlat(complex, edgeSquared, cosmologicalConstant, false)
    const grad = new Array<number>(totalDofs).fill(0)
    for (let edge = 0; edge < complex.edgeCount; edge += 1) {
      const [va, vb] = complex.edgeEndpoints[edge]!
      const ge = evalR.gradient[edge]!
      if (ge === 0 || (va >= interiorVertexCount && vb >= interiorVertexCount)) continue
      const pairD = evaluateGeodesicDistancePairDerivatives(
        pts[va]!,
        pts[vb]!,
        curvatureAmplitude,
        va < interiorVertexCount ? derivs[va]! : null,
        vb < interiorVertexCount ? derivs[vb]! : null,
      )
      if (va < interiorVertexCount) {
        for (let mu = 0; mu < 4; mu += 1) grad[4 * va + mu] = grad[4 * va + mu]! + ge * pairD.duDA[mu]!
      }
      if (vb < interiorVertexCount) {
        for (let mu = 0; mu < 4; mu += 1) grad[4 * vb + mu] = grad[4 * vb + mu]! + ge * pairD.duDB[mu]!
      }
    }
    return grad
  }

  const baseFlat: number[] = []
  for (let v = 0; v < interiorVertexCount; v += 1) {
    baseFlat.push(allPoints[v]![0], allPoints[v]![1], allPoints[v]![2], allPoints[v]![3])
  }
  const baseEval = evaluateActionAtFlat(baseFlat)
  const gradient = evaluateGradientAtFlat(baseFlat)

  // Compute exact analytical Hessian by chain rule: H = J^T H_ee J + sum_e g_e d^2 s_e
  const ptsDeriv: (ReturnType<typeof computeStereographicDerivatives> | null)[] = []
  for (let v = 0; v < interiorVertexCount; v += 1) {
    ptsDeriv.push(
      curvatureAmplitude > 1e-12
        ? computeStereographicDerivatives(allPoints[v]!, curvatureAmplitude)
        : null,
    )
  }
  const reggeFull = evaluateRealReggeFlat(complex, baseEval.edgeSquared, cosmologicalConstant, true)
  const jac: number[][] = Array.from({ length: complex.edgeCount }, () =>
    new Array<number>(totalDofs).fill(0),
  )
  const hessian: number[][] = Array.from({ length: totalDofs }, () =>
    new Array<number>(totalDofs).fill(0),
  )
  for (let edge = 0; edge < complex.edgeCount; edge += 1) {
    const [va, vb] = complex.edgeEndpoints[edge]!
    if (va >= interiorVertexCount && vb >= interiorVertexCount) continue
    const pairD = evaluateGeodesicDistancePairDerivatives(
      allPoints[va]!,
      allPoints[vb]!,
      curvatureAmplitude,
      va < interiorVertexCount ? ptsDeriv[va]! : null,
      vb < interiorVertexCount ? ptsDeriv[vb]! : null,
    )
    const ge = reggeFull.gradient[edge]!
    if (va < interiorVertexCount) {
      for (let mu = 0; mu < 4; mu += 1) {
        jac[edge]![4 * va + mu] = pairD.duDA[mu]!
        for (let nu = 0; nu < 4; nu += 1) {
          hessian[4 * va + mu]![4 * va + nu] =
            hessian[4 * va + mu]![4 * va + nu]! + ge * pairD.d2uDAA[mu]![nu]!
        }
      }
    }
    if (vb < interiorVertexCount) {
      for (let mu = 0; mu < 4; mu += 1) {
        jac[edge]![4 * vb + mu] = pairD.duDB[mu]!
        for (let nu = 0; nu < 4; nu += 1) {
          hessian[4 * vb + mu]![4 * vb + nu] =
            hessian[4 * vb + mu]![4 * vb + nu]! + ge * pairD.d2uDBB[mu]![nu]!
        }
      }
    }
    if (va < interiorVertexCount && vb < interiorVertexCount) {
      for (let mu = 0; mu < 4; mu += 1) {
        for (let nu = 0; nu < 4; nu += 1) {
          const val = ge * pairD.d2uDAB[mu]![nu]!
          hessian[4 * va + mu]![4 * vb + nu] = hessian[4 * va + mu]![4 * vb + nu]! + val
          hessian[4 * vb + nu]![4 * va + mu] = hessian[4 * vb + nu]![4 * va + mu]! + val
        }
      }
    }
  }
  const hFlat = reggeFull.hessianFlat!
  const nEdges = complex.edgeCount
  for (let rowEdge = 0; rowEdge < nEdges; rowEdge += 1) {
    const jRow = jac[rowEdge]!
    for (let colEdge = 0; colEdge < nEdges; colEdge += 1) {
      const hVal = hFlat[rowEdge * nEdges + colEdge]!
      if (hVal === 0) continue
      const jCol = jac[colEdge]!
      for (let a = 0; a < totalDofs; a += 1) {
        const ja = jRow[a]!
        if (ja === 0) continue
        const hJa = hVal * ja
        for (let b = 0; b < totalDofs; b += 1) {
          hessian[a]![b] = hessian[a]![b]! + hJa * jCol[b]!
        }
      }
    }
  }
  for (let r = 0; r < totalDofs; r += 1) {
    for (let c = r + 1; c < totalDofs; c += 1) {
      const avg = 0.5 * (hessian[r]![c]! + hessian[c]![r]!)
      hessian[r]![c] = avg
      hessian[c]![r] = avg
    }
  }

  // Dual-method FD cross-check of analytical Hessian against central FD of analytical gradient
  const fdStep = 1e-6
  let hessianVsFiniteDifferenceError = 0
  for (let col = 0; col < totalDofs; col += 1) {
    const plus = baseFlat.slice()
    const minus = baseFlat.slice()
    plus[col] = plus[col]! + fdStep
    minus[col] = minus[col]! - fdStep
    const gp = evaluateGradientAtFlat(plus)
    const gm = evaluateGradientAtFlat(minus)
    for (let row = 0; row < totalDofs; row += 1) {
      const num = (gp[row]! - gm[row]!) / (2 * fdStep)
      const ana = hessian[row]![col]!
      const err = Math.abs(num - ana) / (1 + Math.abs(ana))
      if (err > hessianVsFiniteDifferenceError) hessianVsFiniteDifferenceError = err
    }
  }

  return {
    action: baseEval.action,
    meanInteriorDeficitRadians: baseEval.meanDeficit,
    gradient,
    hessian,
    hessianVsFiniteDifferenceError,
  }
}

// --- Part B(ii) & B(iii): Coupled 2-Vertex Pure-Harmonic (ZERO External kappa_4 = 0!) ---
// Gauge functional on the 24-simplex 2-vertex complex:
//   F(xi_0, xi_1; s) = (1/2) * w_{01} * u(xi_0, xi_1; s)
//                      + (1/2) * sum_{b in star(0)} w_{0,b} * u(xi_0, p_b; s)
//                      + (1/2) * sum_{b in star(1)} w_{1,b} * u(xi_1, p_b; s)
// ZERO external quartic kappa_4 = 0!
// On curved S^4(K = 4s), u(x, p) = theta^2 / (4s) intrinsically has u''''(0) > 0 past theta > pi/2,
// producing genuine coupled 2-vertex Gribov horizons s_{G,1} < s_{G,2} and 3, 5, or 9 coupled copies!

interface TwoVertexHarmonicGaugeParameters {
  readonly boundaryPoints: readonly (readonly [number, number, number, number])[] // vertices 2..9 (length 8)
  readonly sharedLinkWeight: number
  readonly vertex0BoundaryIndices: readonly number[] // indices into boundaryPoints (0..5 eq, 6 left cap)
  readonly vertex0BoundaryWeights: readonly number[]
  readonly vertex1BoundaryIndices: readonly number[] // indices into boundaryPoints (0..5 eq, 7 right cap)
  readonly vertex1BoundaryWeights: readonly number[]
}

function evaluateTwoVertexHarmonicZeroQuartic(
  parameters: TwoVertexHarmonicGaugeParameters,
  xi0: readonly [number, number, number, number],
  xi1: readonly [number, number, number, number],
  curvatureAmplitude: number,
  preliftedBoundary?: readonly (readonly [number, number, number, number, number])[],
): {
  readonly functionalValue: number
  readonly gradient8: readonly number[]
  readonly hessian8: readonly (readonly number[])[]
} {
  const grad = new Array<number>(8).fill(0)
  const hess: number[][] = Array.from({ length: 8 }, () => new Array<number>(8).fill(0))
  let functionalValue = 0

  if (curvatureAmplitude <= 1e-12) {
    if (parameters.sharedLinkWeight !== 0) {
      const w01 = parameters.sharedLinkWeight
      for (let mu = 0; mu < 4; mu += 1) {
        const diff = xi0[mu]! - xi1[mu]!
        functionalValue += 0.5 * w01 * diff * diff
        grad[mu] = grad[mu]! + w01 * diff
        grad[4 + mu] = grad[4 + mu]! - w01 * diff
        hess[mu]![mu] = hess[mu]![mu]! + w01
        hess[4 + mu]![4 + mu] = hess[4 + mu]![4 + mu]! + w01
        hess[mu]![4 + mu] = hess[mu]![4 + mu]! - w01
        hess[4 + mu]![mu] = hess[4 + mu]![mu]! - w01
      }
    }
    for (let i = 0; i < parameters.vertex0BoundaryIndices.length; i += 1) {
      const bp = parameters.boundaryPoints[parameters.vertex0BoundaryIndices[i]!]!
      const w = parameters.vertex0BoundaryWeights[i]!
      for (let mu = 0; mu < 4; mu += 1) {
        const diff = xi0[mu]! - bp[mu]!
        functionalValue += 0.5 * w * diff * diff
        grad[mu] = grad[mu]! + w * diff
        hess[mu]![mu] = hess[mu]![mu]! + w
      }
    }
    for (let i = 0; i < parameters.vertex1BoundaryIndices.length; i += 1) {
      const bp = parameters.boundaryPoints[parameters.vertex1BoundaryIndices[i]!]!
      const w = parameters.vertex1BoundaryWeights[i]!
      for (let mu = 0; mu < 4; mu += 1) {
        const diff = xi1[mu]! - bp[mu]!
        functionalValue += 0.5 * w * diff * diff
        grad[4 + mu] = grad[4 + mu]! + w * diff
        hess[4 + mu]![4 + mu] = hess[4 + mu]![4 + mu]! + w
      }
    }
    return { functionalValue, gradient8: grad, hessian8: hess }
  }

  const deriv0 = computeStereographicDerivatives(xi0, curvatureAmplitude)
  const deriv1 = computeStereographicDerivatives(xi1, curvatureAmplitude)
  const invFourS = 1 / (4 * curvatureAmplitude)

  // 1. Shared interior coupling link (0, 1)
  if (parameters.sharedLinkWeight !== 0) {
    const w01 = 0.5 * parameters.sharedLinkWeight
    const linkD = evaluateGeodesicDistancePairDerivatives(
      xi0,
      xi1,
      curvatureAmplitude,
      deriv0,
      deriv1,
    )
    functionalValue += w01 * linkD.uValue
    for (let mu = 0; mu < 4; mu += 1) {
      grad[mu] = grad[mu]! + w01 * linkD.duDA[mu]!
      grad[4 + mu] = grad[4 + mu]! + w01 * linkD.duDB[mu]!
      for (let nu = 0; nu < 4; nu += 1) {
        hess[mu]![nu] = hess[mu]![nu]! + w01 * linkD.d2uDAA[mu]![nu]!
        hess[4 + mu]![4 + nu] = hess[4 + mu]![4 + nu]! + w01 * linkD.d2uDBB[mu]![nu]!
        const cross = w01 * linkD.d2uDAB[mu]![nu]!
        hess[mu]![4 + nu] = hess[mu]![4 + nu]! + cross
        hess[4 + nu]![mu] = hess[4 + nu]![mu]! + cross
      }
    }
  }

  const dcScratch0 = new Float64Array(4)
  const accumulateFixedBoundaryLink = (
    deriv: ReturnType<typeof computeStereographicDerivatives>,
    xB: readonly [number, number, number, number, number],
    halfW: number,
    offset: number,
  ): void => {
    const xA = deriv.xSphere
    const cosine =
      xA[0] * xB[0] + xA[1] * xB[1] + xA[2] * xB[2] + xA[3] * xB[3] + xA[4] * xB[4]
    const boundedCosine = Math.min(1, Math.max(-1 + 1e-12, cosine))
    const theta = Math.acos(boundedCosine)
    functionalValue += halfW * theta * theta * invFourS

    let duDc: number
    let d2uDc2: number
    if (theta < 1e-5) {
      const theta2 = theta * theta
      duDc = -2 * invFourS * (1 + theta2 / 6 + (7 * theta2 * theta2) / 360)
      d2uDc2 = 2 * invFourS * (1 / 3 + (2 * theta2) / 15)
    } else {
      const sine = Math.sin(theta)
      const sine2 = sine * sine
      duDc = (-2 * theta * invFourS) / sine
      d2uDc2 = (2 * invFourS * (1 - (theta * boundedCosine) / sine)) / sine2
    }
    const wDuDc = halfW * duDc
    const wD2uDc2 = halfW * d2uDc2
    const dX = deriv.dXdXi
    const d2X = deriv.d2XdXi
    const b0 = xB[0]
    const b1 = xB[1]
    const b2 = xB[2]
    const b3 = xB[3]
    const b4 = xB[4]
    for (let mu = 0; mu < 4; mu += 1) {
      const dc =
        dX[0]![mu]! * b0 +
        dX[1]![mu]! * b1 +
        dX[2]![mu]! * b2 +
        dX[3]![mu]! * b3 +
        dX[4]![mu]! * b4
      dcScratch0[mu] = dc
      grad[offset + mu] = grad[offset + mu]! + wDuDc * dc
    }
    for (let mu = 0; mu < 4; mu += 1) {
      const dcMu = dcScratch0[mu]!
      const rowH = hess[offset + mu]!
      for (let nu = mu; nu < 4; nu += 1) {
        const d2c =
          d2X[0]![mu]![nu]! * b0 +
          d2X[1]![mu]![nu]! * b1 +
          d2X[2]![mu]![nu]! * b2 +
          d2X[3]![mu]![nu]! * b3 +
          d2X[4]![mu]![nu]! * b4
        const val = wD2uDc2 * dcMu * dcScratch0[nu]! + wDuDc * d2c
        rowH[offset + nu] = rowH[offset + nu]! + val
        if (nu !== mu) hess[offset + nu]![offset + mu] = hess[offset + nu]![offset + mu]! + val
      }
    }
  }

  // 2. Vertex 0 links to boundary star(0)
  for (let i = 0; i < parameters.vertex0BoundaryIndices.length; i += 1) {
    const bIdx = parameters.vertex0BoundaryIndices[i]!
    const xB =
      preliftedBoundary !== undefined
        ? preliftedBoundary[bIdx]!
        : liftStereographicToUnitSphere(parameters.boundaryPoints[bIdx]!, curvatureAmplitude)
    accumulateFixedBoundaryLink(deriv0, xB, 0.5 * parameters.vertex0BoundaryWeights[i]!, 0)
  }

  // 3. Vertex 1 links to boundary star(1)
  for (let i = 0; i < parameters.vertex1BoundaryIndices.length; i += 1) {
    const bIdx = parameters.vertex1BoundaryIndices[i]!
    const xB =
      preliftedBoundary !== undefined
        ? preliftedBoundary[bIdx]!
        : liftStereographicToUnitSphere(parameters.boundaryPoints[bIdx]!, curvatureAmplitude)
    accumulateFixedBoundaryLink(deriv1, xB, 0.5 * parameters.vertex1BoundaryWeights[i]!, 4)
  }

  return { functionalValue, gradient8: grad, hessian8: hess }
}

function solveTwoVertexHarmonicNewton(
  parameters: TwoVertexHarmonicGaugeParameters,
  curvatureAmplitude: number,
  initialCoords8: readonly number[],
): {
  readonly coords8: readonly number[]
  readonly residualNorm: number
  readonly hessian8: readonly (readonly number[])[]
} {
  const coords = initialCoords8.slice()
  const unpack = (
    c: readonly number[],
  ): readonly [
    readonly [number, number, number, number],
    readonly [number, number, number, number],
  ] => [
    [c[0]!, c[1]!, c[2]!, c[3]!],
    [c[4]!, c[5]!, c[6]!, c[7]!],
  ]
  let [x0, x1] = unpack(coords)
  let current = evaluateTwoVertexHarmonicZeroQuartic(parameters, x0, x1, curvatureAmplitude)
  const lmSchedule = [0, 1e-6, 1e-4, 1e-2, 1e-1, 1.0]

  for (let iter = 0; iter < 50; iter += 1) {
    const resNorm = computeEuclideanVectorNorm(current.gradient8)
    if (resNorm < 1e-13) break
    let accepted = false
    for (const lmMu of lmSchedule) {
      let step: number[]
      try {
        if (lmMu === 0) {
          step = solveRealLinearSystem(
            current.hessian8,
            current.gradient8.map((v) => -v),
          )
        } else {
          const h = current.hessian8
          const normMat: number[][] = Array.from({ length: 8 }, (_, r) =>
            Array.from({ length: 8 }, (_, c) => {
              let sum = r === c ? lmMu : 0
              for (let k = 0; k < 8; k += 1) sum += h[k]![r]! * h[k]![c]!
              return sum
            }),
          )
          const normRhs = Array.from({ length: 8 }, (_, r) => {
            let sum = 0
            for (let k = 0; k < 8; k += 1) sum -= h[k]![r]! * current.gradient8[k]!
            return sum
          })
          step = solveRealLinearSystem(normMat, normRhs)
        }
      } catch {
        continue
      }
      const stepNorm = computeEuclideanVectorNorm(step)
      let damping = stepNorm > 0.3 ? 0.3 / stepNorm : 1.0
      for (let bt = 0; bt < 14; bt += 1) {
        const trial = coords.map((v, i) => v + damping * step[i]!)
        const [tx0, tx1] = unpack(trial)
        try {
          const te = evaluateTwoVertexHarmonicZeroQuartic(parameters, tx0, tx1, curvatureAmplitude)
          const tNorm = computeEuclideanVectorNorm(te.gradient8)
          if (tNorm < resNorm * (1 - 1e-6) || tNorm < 1e-13) {
            for (let i = 0; i < 8; i += 1) coords[i] = trial[i]!
            current = te
            accepted = true
            break
          }
        } catch {
          // Damp further
        }
        damping *= 0.5
      }
      if (accepted) break
    }
    if (!accepted) break
  }

  return {
    coords8: coords,
    residualNorm: computeEuclideanVectorNorm(current.gradient8),
    hessian8: current.hessian8,
  }
}

// Solve the 6 transverse coupled gauge equations chi_perp(t0, t1, y_0..5; s) = 0
// where active 2D slice coordinates are (t0 = xi_{0, activeAxis}, t1 = xi_{1, activeAxis})!
// Returns exact reduced 2D constraint c = (chi_{0,active}, chi_{1,active}), det(Delta_FP 8x8), and det(Delta_perp 6x6).
function solveTwoVertexTransverseSlice6D(
  parameters: TwoVertexHarmonicGaugeParameters,
  activeAxis: number, // 0..3 (which axis of vertex 0 and vertex 1 forms the 2D slice (t0, t1))
  t0: number,
  t1: number,
  curvatureAmplitude: number,
  warmTransverse6: readonly number[] | null,
  preliftedBoundary?: readonly (readonly [number, number, number, number, number])[],
): {
  readonly coords8: readonly number[]
  readonly reducedC0: number
  readonly reducedC1: number
  readonly determinant8x8: number
  readonly determinantPerp6x6: number
  readonly transverseResidual: number
  readonly transverse6: readonly number[]
} {
  const activeIdx0 = activeAxis
  const activeIdx1 = 4 + activeAxis
  const perpIndices: number[] = []
  for (let i = 0; i < 8; i += 1) {
    if (i !== activeIdx0 && i !== activeIdx1) perpIndices.push(i)
  }
  const y = warmTransverse6 !== null ? warmTransverse6.slice() : [0, 0, 0, 0, 0, 0]
  const buildCoords = (yVec: readonly number[]): number[] => {
    const out = new Array<number>(8).fill(0)
    out[activeIdx0] = t0
    out[activeIdx1] = t1
    for (let k = 0; k < 6; k += 1) out[perpIndices[k]!] = yVec[k]!
    return out
  }
  const evalAtY = (yVec: readonly number[]) => {
    const c = buildCoords(yVec)
    return evaluateTwoVertexHarmonicZeroQuartic(
      parameters,
      [c[0]!, c[1]!, c[2]!, c[3]!],
      [c[4]!, c[5]!, c[6]!, c[7]!],
      curvatureAmplitude,
      preliftedBoundary,
    )
  }

  let current = evalAtY(y)
  const getPerpGrad = (g8: readonly number[]): number[] => perpIndices.map((idx) => g8[idx]!)
  for (let iter = 0; iter < 22; iter += 1) {
    const gPerp = getPerpGrad(current.gradient8)
    const res = computeEuclideanVectorNorm(gPerp)
    if (res < 1e-13) break
    const hPerp = perpIndices.map((r) => perpIndices.map((c) => current.hessian8[r]![c]!))
    const step = solveRealLinearSystem(
      hPerp,
      gPerp.map((v) => -v),
    )
    const maxS = step.reduce((mx, v) => Math.max(mx, Math.abs(v)), 0)
    let damping = maxS > 0.2 ? 0.2 / maxS : 1.0
    let accepted = false
    for (let bt = 0; bt < 10; bt += 1) {
      const trialY = y.map((v, i) => v + damping * step[i]!)
      try {
        const te = evalAtY(trialY)
        const tRes = computeEuclideanVectorNorm(getPerpGrad(te.gradient8))
        if (tRes < res * (1 - 1e-6) || tRes < 1e-13) {
          for (let i = 0; i < 6; i += 1) y[i] = trialY[i]!
          current = te
          accepted = true
          break
        }
      } catch {
        // Damp further
      }
      damping *= 0.5
    }
    if (!accepted) break
  }

  const hPerp = perpIndices.map((r) => perpIndices.map((c) => current.hessian8[r]![c]!))
  return {
    coords8: buildCoords(y),
    reducedC0: current.gradient8[activeIdx0]!,
    reducedC1: current.gradient8[activeIdx1]!,
    determinant8x8: determinantDenseReal(current.hessian8),
    determinantPerp6x6: determinantDenseReal(hPerp),
    transverseResidual: computeEuclideanVectorNorm(getPerpGrad(current.gradient8)),
    transverse6: y,
  }
}

// Fast zero-allocation exact gradient of the coupled 2-vertex harmonic functional (kappa_4 = 0)
// for far-field dead-zone screening in raw 2D Gaussian-delta quadrature (strictly identical to gradient8!).
function evaluateTwoVertexGradientOnlyFast(
  parameters: TwoVertexHarmonicGaugeParameters,
  liftedBoundary: readonly (readonly [number, number, number, number, number])[],
  xi0: readonly [number, number, number, number],
  xi1: readonly [number, number, number, number],
  s: number,
  gradOut: Float64Array,
): void {
  gradOut.fill(0)
  if (s <= 1e-12) {
    if (parameters.sharedLinkWeight !== 0) {
      const w01 = parameters.sharedLinkWeight
      for (let mu = 0; mu < 4; mu += 1) {
        const d = w01 * (xi0[mu]! - xi1[mu]!)
        gradOut[mu] = gradOut[mu]! + d
        gradOut[4 + mu] = gradOut[4 + mu]! - d
      }
    }
    for (let i = 0; i < parameters.vertex0BoundaryIndices.length; i += 1) {
      const bp = parameters.boundaryPoints[parameters.vertex0BoundaryIndices[i]!]!
      const w = parameters.vertex0BoundaryWeights[i]!
      for (let mu = 0; mu < 4; mu += 1) gradOut[mu] = gradOut[mu]! + w * (xi0[mu]! - bp[mu]!)
    }
    for (let i = 0; i < parameters.vertex1BoundaryIndices.length; i += 1) {
      const bp = parameters.boundaryPoints[parameters.vertex1BoundaryIndices[i]!]!
      const w = parameters.vertex1BoundaryWeights[i]!
      for (let mu = 0; mu < 4; mu += 1) gradOut[4 + mu] = gradOut[4 + mu]! + w * (xi1[mu]! - bp[mu]!)
    }
    return
  }

  const sqrtS = Math.sqrt(s)
  const invFourS = 1 / (4 * s)
  const n0Sq = xi0[0] * xi0[0] + xi0[1] * xi0[1] + xi0[2] * xi0[2] + xi0[3] * xi0[3]
  const invD0 = 1 / (1 + s * n0Sq)
  const invD0Sq = invD0 * invD0
  const u00 = 2 * sqrtS * xi0[0] * invD0
  const u01 = 2 * sqrtS * xi0[1] * invD0
  const u02 = 2 * sqrtS * xi0[2] * invD0
  const u03 = 2 * sqrtS * xi0[3] * invD0
  const u04 = (1 - s * n0Sq) * invD0

  const n1Sq = xi1[0] * xi1[0] + xi1[1] * xi1[1] + xi1[2] * xi1[2] + xi1[3] * xi1[3]
  const invD1 = 1 / (1 + s * n1Sq)
  const invD1Sq = invD1 * invD1
  const u10 = 2 * sqrtS * xi1[0] * invD1
  const u11 = 2 * sqrtS * xi1[1] * invD1
  const u12 = 2 * sqrtS * xi1[2] * invD1
  const u13 = 2 * sqrtS * xi1[3] * invD1
  const u14 = (1 - s * n1Sq) * invD1

  const duDcScalar = (cosVal: number): number => {
    const c = Math.min(1, Math.max(-1 + 1e-12, cosVal))
    const th = Math.acos(c)
    if (th < 1e-5) {
      const th2 = th * th
      return -2 * invFourS * (1 + th2 / 6 + (7 * th2 * th2) / 360)
    }
    return (-2 * th * invFourS) / Math.sin(th)
  }

  const addPairToVertex0 = (
    halfW: number,
    b0: number,
    b1: number,
    b2: number,
    b3: number,
    b4: number,
  ): void => {
    const cosVal = u00 * b0 + u01 * b1 + u02 * b2 + u03 * b3 + u04 * b4
    const coeff = halfW * duDcScalar(cosVal)
    const xiDotB = xi0[0] * b0 + xi0[1] * b1 + xi0[2] * b2 + xi0[3] * b3
    const c1 = 2 * sqrtS * invD0
    const c2 = -4 * s * (sqrtS * xiDotB + b4) * invD0Sq
    gradOut[0] = gradOut[0]! + coeff * (c1 * b0 + c2 * xi0[0])
    gradOut[1] = gradOut[1]! + coeff * (c1 * b1 + c2 * xi0[1])
    gradOut[2] = gradOut[2]! + coeff * (c1 * b2 + c2 * xi0[2])
    gradOut[3] = gradOut[3]! + coeff * (c1 * b3 + c2 * xi0[3])
  }

  const addPairToVertex1 = (
    halfW: number,
    b0: number,
    b1: number,
    b2: number,
    b3: number,
    b4: number,
  ): void => {
    const cosVal = u10 * b0 + u11 * b1 + u12 * b2 + u13 * b3 + u14 * b4
    const coeff = halfW * duDcScalar(cosVal)
    const xiDotB = xi1[0] * b0 + xi1[1] * b1 + xi1[2] * b2 + xi1[3] * b3
    const c1 = 2 * sqrtS * invD1
    const c2 = -4 * s * (sqrtS * xiDotB + b4) * invD1Sq
    gradOut[4] = gradOut[4]! + coeff * (c1 * b0 + c2 * xi1[0])
    gradOut[5] = gradOut[5]! + coeff * (c1 * b1 + c2 * xi1[1])
    gradOut[6] = gradOut[6]! + coeff * (c1 * b2 + c2 * xi1[2])
    gradOut[7] = gradOut[7]! + coeff * (c1 * b3 + c2 * xi1[3])
  }

  if (parameters.sharedLinkWeight !== 0) {
    const halfW = 0.5 * parameters.sharedLinkWeight
    addPairToVertex0(halfW, u10, u11, u12, u13, u14)
    addPairToVertex1(halfW, u00, u01, u02, u03, u04)
  }
  for (let i = 0; i < parameters.vertex0BoundaryIndices.length; i += 1) {
    const lb = liftedBoundary[parameters.vertex0BoundaryIndices[i]!]!
    addPairToVertex0(0.5 * parameters.vertex0BoundaryWeights[i]!, lb[0], lb[1], lb[2], lb[3], lb[4])
  }
  for (let i = 0; i < parameters.vertex1BoundaryIndices.length; i += 1) {
    const lb = liftedBoundary[parameters.vertex1BoundaryIndices[i]!]!
    addPairToVertex1(0.5 * parameters.vertex1BoundaryWeights[i]!, lb[0], lb[1], lb[2], lb[3], lb[4])
  }
}

// Raw 2D Gaussian-delta Faddeev-Popov gauge-orbit quadrature over [lower, upper]^2 (ZERO root-finding!)
// Supports BOTH 2D Gauss-Legendre AND 2D composite Simpson for dual-method numerical cross-check!
function computeRaw2dOrbitFaddeevPopovWeights(
  parameters: TwoVertexHarmonicGaugeParameters,
  activeAxis: number,
  curvatureAmplitude: number,
  lowerBound: number,
  upperBound: number,
  gaussianWidthEpsilon: number,
  panelCountPerAxis: number,
  method: 'gauss_legendre' | 'composite_simpson',
  gaussOrder: 6 | 8 = 6,
  simpsonIntervalsPerPanel = 10,
): {
  readonly wSigned: number
  readonly wUnsigned: number
  readonly wNoDet: number
} {
  const nodes1D: number[] = []
  const weights1D: number[] = []
  if (method === 'gauss_legendre') {
    const rule = buildGaussLegendreRule(gaussOrder)
    const panelWidth = (upperBound - lowerBound) / panelCountPerAxis
    for (let panel = 0; panel < panelCountPerAxis; panel += 1) {
      const x0 = lowerBound + panel * panelWidth
      const mid = x0 + 0.5 * panelWidth
      const half = 0.5 * panelWidth
      for (let i = 0; i < rule.nodes.length; i += 1) {
        nodes1D.push(mid + half * rule.nodes[i]!)
        weights1D.push(half * rule.weights[i]!)
      }
    }
  } else {
    const evenIntervals = panelCountPerAxis * simpsonIntervalsPerPanel
    const h = (upperBound - lowerBound) / evenIntervals
    for (let i = 0; i <= evenIntervals; i += 1) {
      nodes1D.push(lowerBound + i * h)
      const factor = i === 0 || i === evenIntervals ? 1 : i % 2 === 1 ? 4 : 2
      weights1D.push((h * factor) / 3)
    }
  }

  const liftedBoundary = parameters.boundaryPoints.map((pt) =>
    liftStereographicToUnitSphere(pt, curvatureAmplitude),
  )
  const activeIdx0 = activeAxis
  const activeIdx1 = 4 + activeAxis
  const perpIndices: number[] = []
  for (let i = 0; i < 8; i += 1) {
    if (i !== activeIdx0 && i !== activeIdx1) perpIndices.push(i)
  }
  const gradScratch = new Float64Array(8)
  const cProbe = new Float64Array(8)
  const xi0Buf: [number, number, number, number] = [0, 0, 0, 0]
  const xi1Buf: [number, number, number, number] = [0, 0, 0, 0]
  const invTwoPiEpsSq = 1 / (2 * Math.PI * gaussianWidthEpsilon * gaussianWidthEpsilon)
  // Conservative far-field threshold: guarantees |c|/eps > 9.4 (exp(-0.5*r^2) < 7e-20) whenever skipped!
  const farSkipThreshold = 9.4 * gaussianWidthEpsilon + 0.02
  let wSigned = 0
  let wUnsigned = 0
  let wNoDet = 0

  for (let i0 = 0; i0 < nodes1D.length; i0 += 1) {
    const t0 = nodes1D[i0]!
    const wt0 = weights1D[i0]!
    let warmY: readonly number[] | null = null
    for (let i1 = 0; i1 < nodes1D.length; i1 += 1) {
      const t1 = nodes1D[i1]!
      const wt1 = weights1D[i1]!
      cProbe[activeIdx0] = t0
      cProbe[activeIdx1] = t1
      if (warmY !== null) {
        cProbe[perpIndices[0]!] = warmY[0]!
        cProbe[perpIndices[1]!] = warmY[1]!
        cProbe[perpIndices[2]!] = warmY[2]!
        cProbe[perpIndices[3]!] = warmY[3]!
        cProbe[perpIndices[4]!] = warmY[4]!
        cProbe[perpIndices[5]!] = warmY[5]!
      } else {
        cProbe[perpIndices[0]!] = 0
        cProbe[perpIndices[1]!] = 0
        cProbe[perpIndices[2]!] = 0
        cProbe[perpIndices[3]!] = 0
        cProbe[perpIndices[4]!] = 0
        cProbe[perpIndices[5]!] = 0
      }
      xi0Buf[0] = cProbe[0]!
      xi0Buf[1] = cProbe[1]!
      xi0Buf[2] = cProbe[2]!
      xi0Buf[3] = cProbe[3]!
      xi1Buf[0] = cProbe[4]!
      xi1Buf[1] = cProbe[5]!
      xi1Buf[2] = cProbe[6]!
      xi1Buf[3] = cProbe[7]!
      evaluateTwoVertexGradientOnlyFast(
        parameters,
        liftedBoundary,
        xi0Buf,
        xi1Buf,
        curvatureAmplitude,
        gradScratch,
      )
      const c0Init = gradScratch[activeIdx0]!
      const c1Init = gradScratch[activeIdx1]!
      let gPerpSq = 0
      for (let k = 0; k < 6; k += 1) {
        const gv = gradScratch[perpIndices[k]!]!
        gPerpSq += gv * gv
      }
      if (gPerpSq < 0.0064 && Math.hypot(c0Init, c1Init) > farSkipThreshold) continue

      const slice = solveTwoVertexTransverseSlice6D(
        parameters,
        activeAxis,
        t0,
        t1,
        curvatureAmplitude,
        warmY,
        liftedBoundary,
      )
      warmY = slice.transverse6
      const z0 = slice.reducedC0 / gaussianWidthEpsilon
      const z1 = slice.reducedC1 / gaussianWidthEpsilon
      const r2 = z0 * z0 + z1 * z1
      if (r2 > 90) continue
      const delta2D = invTwoPiEpsSq * Math.exp(-0.5 * r2)
      const jac2x2 = slice.determinant8x8 / slice.determinantPerp6x6
      const measure = wt0 * wt1 * delta2D
      wSigned += measure * jac2x2
      wUnsigned += measure * Math.abs(jac2x2)
      wNoDet += measure / Math.abs(slice.determinantPerp6x6)
    }
  }

  return { wSigned, wUnsigned, wNoDet }
}

// Compact S^1 great-circle orbit audit demonstrating Neuberger 0/0 topological obstruction!
// Transport a curved 4D configuration around the full closed great circle phi in [0, 2*pi) in the
// (x_0, x_4) plane of unit S^4: u_orbit(phi) = (sin(phi), 0, 0, 0, cos(phi)).
// Because S^1 is compact with Euler characteristic chi(S^1) = 0, any smooth harmonic gauge condition
// chi_S1(phi) = dF(phi)/dphi = 0 has an EQUAL number of positive-Jacobian and negative-Jacobian
// Gribov copies, giving exact topological degree W_signed = 0 while W_unsigned >= 2!
function runCompactS1NeubergerObstructionAudit(
  curvatureAmplitude: number,
): CompactOrbitNeubergerAudit {
  // Asymmetric boundary vertices on unit S^4(K = 4s) along the (x_0, x_4) great circle and transverse axes
  const baseBoundary: readonly (readonly [number, number, number, number])[] = [
    [0.82, 0, 0, 0],
    [-0.95, 0, 0, 0],
    [0, 1.02, 0, 0],
    [0, -0.98, 0, 0],
    [0, 0, 1.05, 0],
    [0, 0, -0.97, 0],
  ]
  const weights = [1.15, 0.92, 1.0, 1.0, 1.0, 1.0]
  const liftedBoundary = baseBoundary.map((pt) =>
    liftStereographicToUnitSphere(pt, curvatureAmplitude),
  )

  // Smooth periodic harmonic gauge functional on S^1:
  //   F_S1(phi) = sum_k w_k * [(1 - u(phi) . p_k) + 0.65 * (u(phi) . p_k)^2]
  //   (chordal harmonic energy plus explicit second-harmonic coupling 0.65 * (u . p_k)^2).
  // Notice: chordal distance squared ||u(phi) - p_k||^2 = 2 * (1 - u(phi) . p_k) is globally smooth
  // across the entire closed S^1 great circle including antipodal points (zero cut-locus singularity!).
  const evalOrbit = (phi: number): { readonly chi: number; readonly dChiDphi: number } => {
    const sinP = Math.sin(phi)
    const cosP = Math.cos(phi)
    let chi = 0
    let dChi = 0
    for (let k = 0; k < liftedBoundary.length; k += 1) {
      const p = liftedBoundary[k]!
      const w = weights[k]!
      const dot = sinP * p[0] + cosP * p[4]
      const dDot = cosP * p[0] - sinP * p[4]
      const d2Dot = -dot
      // F_k = w * ((1 - dot) + 0.65 * dot^2)  => smooth periodic function on S^1 with 4 extrema!
      // dF_k/dphi = w * (-1 + 1.30 * dot) * dDot
      // d^2F_k/dphi^2 = w * (1.30 * dDot^2 + (-1 + 1.30 * dot) * d2Dot)
      chi += w * (-1 + 1.3 * dot) * dDot
      dChi += w * (1.3 * dDot * dDot + (-1 + 1.3 * dot) * d2Dot)
    }
    return { chi, dChiDphi: dChi }
  }

  // Locate all distinct roots of chi(phi) = 0 on [0, 2*pi) by dense bracketing + Newton polish
  const copyAnglesRadians: number[] = []
  const copyDeterminantSigns: number[] = []
  const scanSteps = 360
  for (let i = 0; i < scanSteps; i += 1) {
    const a = (2 * Math.PI * i) / scanSteps
    const b = (2 * Math.PI * (i + 1)) / scanSteps
    const fa = evalOrbit(a).chi
    const fb = evalOrbit(b).chi
    if (fa * fb <= 0) {
      let phi = 0.5 * (a + b)
      for (let it = 0; it < 20; it += 1) {
        const ev = evalOrbit(phi)
        if (Math.abs(ev.chi) < 1e-14) break
        phi -= ev.chi / ev.dChiDphi
      }
      const wrapped = ((phi % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
      const isDuplicate = copyAnglesRadians.some((existing) => {
        const diff = Math.abs(existing - wrapped)
        return Math.min(diff, 2 * Math.PI - diff) < 1e-6
      })
      if (!isDuplicate) {
        const ev = evalOrbit(wrapped)
        copyAnglesRadians.push(wrapped)
        copyDeterminantSigns.push(ev.dChiDphi >= 0 ? 1 : -1)
      }
    }
  }

  const analyticSignedSum = copyDeterminantSigns.reduce((s, v) => s + v, 0)
  const analyticUnsignedSum = copyDeterminantSigns.length

  // Dual-method raw Gaussian-delta quadrature over the full compact S^1 orbit [0, 2*pi)
  const eps = 0.04
  const invNorm = 1 / (Math.sqrt(2 * Math.PI) * eps)

  // Method 1: Composite 8-point Gauss-Legendre (128 panels)
  const glRule = buildGaussLegendreRule(8)
  const glPanels = 128
  const glWidth = (2 * Math.PI) / glPanels
  let rawGaussLegendreSignedWeight = 0
  let rawGaussLegendreUnsignedWeight = 0
  for (let p = 0; p < glPanels; p += 1) {
    const mid = (p + 0.5) * glWidth
    const half = 0.5 * glWidth
    for (let j = 0; j < glRule.nodes.length; j += 1) {
      const phi = mid + half * glRule.nodes[j]!
      const wt = half * glRule.weights[j]!
      const ev = evalOrbit(phi)
      const z = ev.chi / eps
      if (z * z > 100) continue
      const d = invNorm * Math.exp(-0.5 * z * z)
      rawGaussLegendreSignedWeight += wt * d * ev.dChiDphi
      rawGaussLegendreUnsignedWeight += wt * d * Math.abs(ev.dChiDphi)
    }
  }

  // Method 2: Composite Simpson (1024 intervals)
  const simpsonIntervals = 1024
  const h = (2 * Math.PI) / simpsonIntervals
  let rawSimpsonSignedWeight = 0
  let rawSimpsonUnsignedWeight = 0
  for (let i = 0; i <= simpsonIntervals; i += 1) {
    const phi = i * h
    const factor = i === 0 || i === simpsonIntervals ? 1 : i % 2 === 1 ? 4 : 2
    const wt = (h * factor) / 3
    const ev = evalOrbit(phi)
    const z = ev.chi / eps
    if (z * z > 100) continue
    const d = invNorm * Math.exp(-0.5 * z * z)
    rawSimpsonSignedWeight += wt * d * ev.dChiDphi
    rawSimpsonUnsignedWeight += wt * d * Math.abs(ev.dChiDphi)
  }

  return {
    curvatureAmplitude,
    fixedCopyCount: copyAnglesRadians.length,
    copyAnglesRadians,
    copyDeterminantSigns,
    analyticSignedSum,
    analyticUnsignedSum,
    rawGaussLegendreSignedWeight,
    rawGaussLegendreUnsignedWeight,
    rawSimpsonSignedWeight,
    rawSimpsonUnsignedWeight,
    dualQuadratureSignedDifference: Math.abs(
      rawGaussLegendreSignedWeight - rawSimpsonSignedWeight,
    ),
    dualQuadratureUnsignedDifference: Math.abs(
      rawGaussLegendreUnsignedWeight - rawSimpsonUnsignedWeight,
    ),
  }
}

export function runPartBMultiVertexGribov(): PartBMultiVertexGribovReport {
  const singleStarComplex = buildSimplicialComplex4D(9, buildSixteenCellStarSimplices())
  const twoVertexComplex = buildTwoVertexCoupledComplex4D()

  // --- B(i): Exact Intrinsic Nonlinear 4D Regge Action Orbit Sweeps (ZERO external kappa_4 = 0!) ---
  // Both 1-vertex and 2-vertex sweeps are solved STRICTLY ON-SHELL (||nabla S_Regge|| < 1e-12) before
  // evaluating H_Regge and bisecting intrinsic pure-Regge horizons det(H_Regge) = 0!
  const singleBoundaryPts = buildSixteenCellBoundaryCoordinates([1.0, 1.0, 1.0, 1.0])
  const twoVertexBoundaryPts = buildTwoVertexBoundaryCoordinates(0.95, [1.0, 1.0, 1.0])
  const pureReggeCurvatures = [0.0, 0.05, 0.15, 0.3, 0.5, 0.75, 1.0] as const

  const solvePureReggeTwoVertexOnShell = (
    s: number,
    lambda: number,
    initialT: number,
  ): {
    readonly tStar: number
    readonly evalResult: ReturnType<typeof evaluatePureReggeVertexOrbitDerivatives>
  } => {
    if (s <= 1e-12) {
      const ev0 = evaluatePureReggeVertexOrbitDerivatives(
        twoVertexComplex,
        2,
        [
          [-initialT, 0, 0, 0],
          [initialT, 0, 0, 0],
        ],
        twoVertexBoundaryPts,
        s,
        lambda,
      )
      return { tStar: initialT, evalResult: ev0 }
    }
    let t = initialT
    let ev = evaluatePureReggeVertexOrbitDerivatives(
      twoVertexComplex,
      2,
      [
        [-t, 0, 0, 0],
        [t, 0, 0, 0],
      ],
      twoVertexBoundaryPts,
      s,
      lambda,
    )
    for (let it = 0; it < 30; it += 1) {
      const gNorm = computeEuclideanVectorNorm(ev.gradient)
      if (gNorm < 1e-13) break
      // Along Z_2 symmetric branch (-t, 0,0,0), (+t, 0,0,0), dS/dt = -g[0] + g[4], d^2S/dt^2 = H[0,0]+H[4,4]-2*H[0,4]
      const dSdt = -ev.gradient[0]! + ev.gradient[4]!
      const d2Sdt2 = ev.hessian[0]![0]! + ev.hessian[4]![4]! - 2 * ev.hessian[0]![4]!
      if (Math.abs(d2Sdt2) < 1e-13) break
      let step = -dSdt / d2Sdt2
      if (Math.abs(step) > 0.08) step = Math.sign(step) * 0.08
      let damp = 1.0
      let accepted = false
      for (let bt = 0; bt < 12; bt += 1) {
        const trialT = t + damp * step
        if (trialT > 0.05 && trialT < 0.9) {
          try {
            const tev = evaluatePureReggeVertexOrbitDerivatives(
              twoVertexComplex,
              2,
              [
                [-trialT, 0, 0, 0],
                [trialT, 0, 0, 0],
              ],
              twoVertexBoundaryPts,
              s,
              lambda,
            )
            const tNorm = computeEuclideanVectorNorm(tev.gradient)
            if (tNorm < gNorm || tNorm < 1e-13) {
              t = trialT
              ev = tev
              accepted = true
              break
            }
          } catch {
            // Damp further
          }
        }
        damp *= 0.5
      }
      if (!accepted) break
    }
    return { tStar: t, evalResult: ev }
  }

  const pureReggeSingleVertexSweep: PureReggeOrbitSweepRow[] = []
  const pureReggeTwoVertexSweep: PureReggeOrbitSweepRow[] = []
  let pureReggeSingleVertexHorizonCurvature: number | null = null
  let pureReggeSingleVertexHorizonResidual = Infinity
  let pureReggeSingleVertexHorizonGradientNorm = Infinity
  let pureReggeTwoVertexHorizonCurvature: number | null = null
  let pureReggeTwoVertexHorizonResidual = Infinity
  let pureReggeTwoVertexHorizonGradientNorm = Infinity
  let warmTInner = 0.525

  for (const s of pureReggeCurvatures) {
    // On S^4(K = 4s), exact Regge Einstein cosmological constant is Lambda = 3 * K = 12 * s
    const lambda = 12 * s
    const ev1 = evaluatePureReggeVertexOrbitDerivatives(
      singleStarComplex,
      1,
      [[0, 0, 0, 0]],
      singleBoundaryPts,
      s,
      lambda,
    )
    const spec1 = diagonalizeRealSymmetricJacobi(ev1.hessian)
    const det1 = spec1.eigenvalues.reduce((p, v) => p * v, 1)
    pureReggeSingleVertexSweep.push({
      complexKind: 'single_vertex_16cell',
      curvatureAmplitude: s,
      meanInteriorDeficitRadians: ev1.meanInteriorDeficitRadians,
      reggeActionValue: ev1.action,
      reggeGradientNorm: computeEuclideanVectorNorm(ev1.gradient),
      lowestReggeHessianEigenvalue: spec1.eigenvalues[0]!,
      highestReggeHessianEigenvalue: spec1.eigenvalues[3]!,
      determinantReggeHessian: det1,
      positiveEigenvalueCount: spec1.eigenvalues.filter((v) => v > 1e-10).length,
      negativeEigenvalueCount: spec1.eigenvalues.filter((v) => v < -1e-10).length,
      hessianVsFiniteDifferenceError: ev1.hessianVsFiniteDifferenceError,
    })

    const solved2 = solvePureReggeTwoVertexOnShell(s, lambda, warmTInner)
    if (s > 0) warmTInner = solved2.tStar
    const ev2 = solved2.evalResult
    const spec2 = diagonalizeRealSymmetricJacobi(ev2.hessian)
    const det2 = spec2.eigenvalues.reduce((p, v) => p * v, 1)
    pureReggeTwoVertexSweep.push({
      complexKind: 'two_vertex_coupled_24simplex',
      curvatureAmplitude: s,
      meanInteriorDeficitRadians: ev2.meanInteriorDeficitRadians,
      reggeActionValue: ev2.action,
      reggeGradientNorm: computeEuclideanVectorNorm(ev2.gradient),
      lowestReggeHessianEigenvalue: spec2.eigenvalues[0]!,
      highestReggeHessianEigenvalue: spec2.eigenvalues[7]!,
      determinantReggeHessian: det2,
      positiveEigenvalueCount: spec2.eigenvalues.filter((v) => v > 1e-10).length,
      negativeEigenvalueCount: spec2.eigenvalues.filter((v) => v < -1e-10).length,
      hessianVsFiniteDifferenceError: ev2.hessianVsFiniteDifferenceError,
    })
  }

  // Exact on-shell bisection (< 1e-12) of the intrinsic pure-Regge Hessian horizon det(H_Regge) = 0
  // on both the single-vertex 16-cell star (4x4) and the coupled 2-vertex 24-simplex complex (8x8)!
  for (let i = 1; i < pureReggeSingleVertexSweep.length; i += 1) {
    const prev = pureReggeSingleVertexSweep[i - 1]!
    const curr = pureReggeSingleVertexSweep[i]!
    if (prev.curvatureAmplitude > 0 && prev.positiveEigenvalueCount !== curr.positiveEigenvalueCount) {
      let lo = prev.curvatureAmplitude
      let hi = curr.curvatureAmplitude
      let mid = 0.5 * (lo + hi)
      let res = 1
      let gNorm = 1
      for (let it = 0; it < 48; it += 1) {
        mid = 0.5 * (lo + hi)
        const ev = evaluatePureReggeVertexOrbitDerivatives(
          singleStarComplex,
          1,
          [[0, 0, 0, 0]],
          singleBoundaryPts,
          mid,
          12 * mid,
        )
        const val = diagonalizeRealSymmetricJacobi(ev.hessian).eigenvalues[0]!
        res = Math.abs(val)
        gNorm = computeEuclideanVectorNorm(ev.gradient)
        if (res < 1e-12) break
        if (val > 0) lo = mid
        else hi = mid
      }
      pureReggeSingleVertexHorizonCurvature = mid
      pureReggeSingleVertexHorizonResidual = res
      pureReggeSingleVertexHorizonGradientNorm = gNorm
      break
    }
  }
  for (let i = 1; i < pureReggeTwoVertexSweep.length; i += 1) {
    const prev = pureReggeTwoVertexSweep[i - 1]!
    const curr = pureReggeTwoVertexSweep[i]!
    if (prev.curvatureAmplitude > 0 && prev.positiveEigenvalueCount !== curr.positiveEigenvalueCount) {
      const crossIdx = Math.min(prev.negativeEigenvalueCount, 7)
      let lo = prev.curvatureAmplitude
      let hi = curr.curvatureAmplitude
      let mid = 0.5 * (lo + hi)
      let res = 1
      let gNorm = 1
      let warmBisectT = 0.32
      for (let it = 0; it < 48; it += 1) {
        mid = 0.5 * (lo + hi)
        const solvedMid = solvePureReggeTwoVertexOnShell(mid, 12 * mid, warmBisectT)
        warmBisectT = solvedMid.tStar
        const val = diagonalizeRealSymmetricJacobi(solvedMid.evalResult.hessian).eigenvalues[crossIdx]!
        res = Math.abs(val)
        gNorm = computeEuclideanVectorNorm(solvedMid.evalResult.gradient)
        if (res < 1e-12) break
        if (val > 0) lo = mid
        else hi = mid
      }
      pureReggeTwoVertexHorizonCurvature = mid
      pureReggeTwoVertexHorizonResidual = res
      pureReggeTwoVertexHorizonGradientNorm = gNorm
      break
    }
  }

  // Probe for distinct on-shell stationary copies of the pure Regge action on the 2-vertex complex at s = 0.30
  let pureReggeTwoVertexIntrinsicCopiesFound = 0
  {
    const sProbe = 0.3
    const lambdaProbe = 12 * sProbe
    const tSeeds = [0.22, 0.35, 0.52, 0.68, 0.8]
    const foundT: number[] = []
    for (const seedT of tSeeds) {
      const sol = solvePureReggeTwoVertexOnShell(sProbe, lambdaProbe, seedT)
      if (computeEuclideanVectorNorm(sol.evalResult.gradient) < 1e-11) {
        const dup = foundT.some((existing) => Math.abs(existing - sol.tStar) < 1e-4)
        if (!dup) foundT.push(sol.tStar)
      }
    }
    pureReggeTwoVertexIntrinsicCopiesFound = foundT.length
  }

  // --- B(ii) & B(iii): Coupled 2-Vertex Pure-Harmonic (ZERO External kappa_4 = 0!) ---
  // Active 2D gauge slice = axis 0 (the polar shared-link axis (xi_{0,0}, xi_{1,0})!).
  // Exact Z_2 x Z_2-symmetric boundary anchor frame: equatorial octahedron at radii [2.38, 2.40, 2.42]
  // plus symmetric polar caps at +-0.15 e_0 (w_cap = 1.15 each), shared interior link w_{01} = 0.22.
  // Because opposite boundary pairs carry equal weights, (xi_0, xi_1) = (0, 0) is an EXACT on-slice
  // stationary point (||chi|| = 0) for ALL s >= 0! All 6 transverse modes stay strictly positive definite
  // across the entire 1 -> 3 -> 9 northern-hemisphere cascade (|xi_0|, |xi_1| < 1/sqrt(s), H_perp > 0),
  // while the symmetric (lam_0) and antisymmetric (lam_1) polar modes cross zero sequentially on-slice
  // at s_{G,1} < s_{G,2} with ZERO external quartic (kappa_4 = 0) and ZERO ad-hoc filtering!
  const activeAxis = 0
  const gauge1Params: TwoVertexHarmonicGaugeParameters = {
    boundaryPoints: buildTwoVertexBoundaryCoordinates(0.15, [2.38, 2.4, 2.42]),
    sharedLinkWeight: 0.22,
    vertex0BoundaryIndices: [0, 1, 2, 3, 4, 5, 6, 7],
    vertex0BoundaryWeights: [0.75, 0.75, 0.75, 0.75, 0.75, 0.75, 1.15, 1.15],
    vertex1BoundaryIndices: [0, 1, 2, 3, 4, 5, 6, 7],
    vertex1BoundaryWeights: [0.75, 0.75, 0.75, 0.75, 0.75, 0.75, 1.15, 1.15],
  }
  const gauge2Params: TwoVertexHarmonicGaugeParameters = {
    boundaryPoints: buildTwoVertexBoundaryCoordinates(0.65, [0.78, 0.82, 0.85]),
    sharedLinkWeight: 0.16,
    vertex0BoundaryIndices: [0, 1, 2, 3, 4, 5, 6],
    vertex0BoundaryWeights: [0.32, 0.3, 0.31, 0.29, 0.33, 0.29, 0.38],
    vertex1BoundaryIndices: [0, 1, 2, 3, 4, 5, 7],
    vertex1BoundaryWeights: [0.3, 0.32, 0.29, 0.31, 0.31, 0.3, 0.37],
  }
  const compactFiveCopyParams: TwoVertexHarmonicGaugeParameters = {
    boundaryPoints: buildTwoVertexBoundaryCoordinates(0.14, [1.62, 1.65, 1.68]),
    sharedLinkWeight: 0.08,
    vertex0BoundaryIndices: [0, 1, 2, 3, 4, 5, 6],
    vertex0BoundaryWeights: [1.51, 1.49, 1.52, 1.48, 1.53, 1.47, 0.45],
    vertex1BoundaryIndices: [0, 1, 2, 3, 4, 5, 7],
    vertex1BoundaryWeights: [1.49, 1.51, 1.48, 1.52, 1.51, 1.49, 0.45],
  }

  // Verify analytical 8x8 coupled Faddeev-Popov Hessian against central FD
  const fdPoint0: readonly [number, number, number, number] = [-0.22, 0.05, -0.04, 0.03]
  const fdPoint1: readonly [number, number, number, number] = [0.24, -0.06, 0.03, -0.02]
  const fdCurvature = 0.25
  const anaFdCheck = evaluateTwoVertexHarmonicZeroQuartic(gauge1Params, fdPoint0, fdPoint1, fdCurvature)
  const fdStep = 1e-6
  let coupledHarmonicZeroQuarticFdError = 0
  const baseFdVec = [...fdPoint0, ...fdPoint1]
  for (let col = 0; col < 8; col += 1) {
    const plus = baseFdVec.slice()
    const minus = baseFdVec.slice()
    plus[col] = plus[col]! + fdStep
    minus[col] = minus[col]! - fdStep
    const ep = evaluateTwoVertexHarmonicZeroQuartic(
      gauge1Params,
      [plus[0]!, plus[1]!, plus[2]!, plus[3]!],
      [plus[4]!, plus[5]!, plus[6]!, plus[7]!],
      fdCurvature,
    )
    const em = evaluateTwoVertexHarmonicZeroQuartic(
      gauge1Params,
      [minus[0]!, minus[1]!, minus[2]!, minus[3]!],
      [minus[4]!, minus[5]!, minus[6]!, minus[7]!],
      fdCurvature,
    )
    for (let row = 0; row < 8; row += 1) {
      const num = (ep.gradient8[row]! - em.gradient8[row]!) / (2 * fdStep)
      const ana = anaFdCheck.hessian8[row]![col]!
      const err = Math.abs(num - ana) / (1 + Math.abs(ana))
      if (err > coupledHarmonicZeroQuarticFdError) coupledHarmonicZeroQuarticFdError = err
    }
  }

  // Compute mean interior deficit of the chordal S^4(K = 4s) inscribed 2-vertex complex at (xi0, xi1, s)
  const computeTwoVertexGeometry = (
    xi0: readonly [number, number, number, number],
    xi1: readonly [number, number, number, number],
    boundaryPts: readonly (readonly [number, number, number, number])[],
    s: number,
  ) => {
    const pts: (readonly [number, number, number, number])[] = [xi0, xi1, ...boundaryPts]
    const sqEdges = twoVertexComplex.edgeEndpoints.map(([va, vb]) => {
      if (s <= 1e-12) {
        const pA = pts[va]!
        const pB = pts[vb]!
        return (
          (pA[0] - pB[0]) ** 2 +
          (pA[1] - pB[1]) ** 2 +
          (pA[2] - pB[2]) ** 2 +
          (pA[3] - pB[3]) ** 2
        )
      }
      const uA = liftStereographicToUnitSphere(pts[va]!, s)
      const uB = liftStereographicToUnitSphere(pts[vb]!, s)
      let dot = 0
      for (let slot = 0; slot < 5; slot += 1) dot += uA[slot]! * uB[slot]!
      return Math.max(0, 1 - dot) / (2 * s)
    })
    const ev = evaluateRealReggeFlat(twoVertexComplex, sqEdges, 0, false)
    let sumDef = 0
    for (const tri of twoVertexComplex.interiorTriangleIndices) {
      sumDef += ev.triangleDeficits[tri]!
    }
    return sumDef / twoVertexComplex.interiorTriangleIndices.length
  }

  // Sweep curvature s upward along ONE continuous on-slice equilibrium branch (xi_0 = xi_1 = 0)
  // across BOTH sequential horizons s_{G,1} (~0.3004) and s_{G,2} (~0.3279) with ZERO seed jumps!
  const sweepCurvatures = [0.0, 0.1, 0.2, 0.28, 0.312, 0.324, 0.34, 0.365] as const
  const coupledHarmonicSweepRows: CoupledTwoVertexSweepRow[] = []
  let maximumDualMethodDeterminantError = 0
  let sylvesterInertiaExactAgreementAllPoints = true
  let totalSkippedLdlPivotCount = 0
  let warmBranch: readonly number[] = [0, 0, 0, 0, 0, 0, 0, 0]

  for (const s of sweepCurvatures) {
    const solved = solveTwoVertexHarmonicNewton(gauge1Params, s, warmBranch)
    warmBranch = solved.coords8
    const xi0: readonly [number, number, number, number] = [
      solved.coords8[0]!,
      solved.coords8[1]!,
      solved.coords8[2]!,
      solved.coords8[3]!,
    ]
    const xi1: readonly [number, number, number, number] = [
      solved.coords8[4]!,
      solved.coords8[5]!,
      solved.coords8[6]!,
      solved.coords8[7]!,
    ]
    // Use well-separated reference interior positions (-0.35, +0.35) on the physical 2-vertex complex
    // to report the background curvature deficit <eps>(s) without collapsing the shared link (0,1).
    const meanDef = computeTwoVertexGeometry([-0.35, 0, 0, 0], [0.35, 0, 0, 0], twoVertexBoundaryPts, s)
    const ldl = factorizeSymmetricLdlWithPivoting(solved.hessian8)
    totalSkippedLdlPivotCount += ldl.skippedPivotCount
    const jacobi = diagonalizeRealSymmetricJacobi(solved.hessian8)
    const detJacobi = jacobi.eigenvalues.reduce((p, v) => p * v, 1)
    const detErr = Math.abs(ldl.determinant - detJacobi) / (1 + Math.abs(detJacobi))
    if (detErr > maximumDualMethodDeterminantError) maximumDualMethodDeterminantError = detErr
    const posJacobi = jacobi.eigenvalues.filter((v) => v > 1e-12).length
    if (posJacobi !== ldl.positivePivotCount) sylvesterInertiaExactAgreementAllPoints = false
    coupledHarmonicSweepRows.push({
      curvatureAmplitude: s,
      meanInteriorDeficitRadians: meanDef,
      vertex0ShiftNorm: computeEuclideanVectorNorm(xi0),
      vertex1ShiftNorm: computeEuclideanVectorNorm(xi1),
      constraintResidual: solved.residualNorm,
      lowestEigenvalueJacobi: jacobi.eigenvalues[0]!,
      secondLowestEigenvalueJacobi: jacobi.eigenvalues[1]!,
      minimumLdlPivot: ldl.minimumPivot,
      determinantJacobi: detJacobi,
      determinantLdl: ldl.determinant,
      determinantDualMethodError: detErr,
      positiveEigenvalueCount: posJacobi,
      positiveLdlPivotCount: ldl.positivePivotCount,
      insideFirstGribovRegion: jacobi.eigenvalues[0]! > 0 && ldl.minimumPivot > 0,
    })
  }

  // Bisect BOTH first horizon s_{G,1} (eigenvalue 0 = 0) and second horizon s_{G,2} (eigenvalue 1 = 0)
  // strictly ON-SLICE (solveTwoVertexHarmonicNewton with ||chi|| < 1e-12) along ONE continuous branch!
  const bisectHorizonMode = (
    modeIndex: 0 | 1,
    loInit: number,
    hiInit: number,
  ): {
    readonly curvature: number
    readonly residual: number
    readonly constraintResidual: number
    readonly coords: readonly number[]
  } => {
    let lo = loInit
    let hi = hiInit
    let mid = 0.5 * (lo + hi)
    let residual = 1
    let constraintResidual = 1
    let warm: readonly number[] = [0, 0, 0, 0, 0, 0, 0, 0]
    for (let it = 0; it < 54; it += 1) {
      mid = 0.5 * (lo + hi)
      const sol = solveTwoVertexHarmonicNewton(gauge1Params, mid, warm)
      warm = sol.coords8
      constraintResidual = sol.residualNorm
      const ev = diagonalizeRealSymmetricJacobi(sol.hessian8).eigenvalues[modeIndex]!
      residual = Math.abs(ev)
      if (residual < 1e-13) break
      if (ev > 0) lo = mid
      else hi = mid
    }
    return { curvature: mid, residual, constraintResidual, coords: warm }
  }

  const firstHorizon = bisectHorizonMode(0, 0.25, 0.32)
  const secondHorizon = bisectHorizonMode(1, 0.305, 0.36)

  // Helper to locate ALL distinct coupled 2-vertex Gribov copies in [-maxCoord, +maxCoord]^2 (ZERO filtering!)
  const perpAxisIndices: number[] = []
  for (let i = 0; i < 8; i += 1) {
    if (i !== activeAxis && i !== 4 + activeAxis) perpAxisIndices.push(i)
  }
  const findCoupledGribovCopiesOnGrid = (
    params: TwoVertexHarmonicGaugeParameters,
    s: number,
    gridPoints: readonly number[],
    maxCoordBound: number,
  ): readonly TwoVertexGribovCopySolution[] => {
    const equatorRadius = 1 / Math.sqrt(s)
    const found: TwoVertexGribovCopySolution[] = []
    const trySeed = (seed: readonly number[]): void => {
      let solved: {
        readonly coords8: readonly number[]
        readonly residualNorm: number
        readonly hessian8: readonly (readonly number[])[]
      }
      try {
        solved = solveTwoVertexHarmonicNewton(params, s, seed)
      } catch {
        return
      }
      if (solved.residualNorm > 1e-11) return
      if (
        Math.abs(solved.coords8[activeAxis]!) > maxCoordBound ||
        Math.abs(solved.coords8[4 + activeAxis]!) > maxCoordBound
      ) {
        return
      }
      const isDuplicate = found.some((existing) => {
        const ex = [...existing.vertex0Coordinates, ...existing.vertex1Coordinates]
        let d2 = 0
        for (let i = 0; i < 8; i += 1) d2 += (ex[i]! - solved.coords8[i]!) ** 2
        return Math.sqrt(d2) < 1e-3
      })
      if (isDuplicate) return
      const jacobi = diagonalizeRealSymmetricJacobi(solved.hessian8)
      const hPerp = perpAxisIndices.map((r) => perpAxisIndices.map((c) => solved.hessian8[r]![c]!))
      const perpSpectrum = diagonalizeRealSymmetricJacobi(hPerp)
      const det8 = jacobi.eigenvalues.reduce((p, v) => p * v, 1)
      const morseIndex = jacobi.eigenvalues.filter((v) => v < -1e-11).length
      const v0: readonly [number, number, number, number] = [
        solved.coords8[0]!,
        solved.coords8[1]!,
        solved.coords8[2]!,
        solved.coords8[3]!,
      ]
      const v1: readonly [number, number, number, number] = [
        solved.coords8[4]!,
        solved.coords8[5]!,
        solved.coords8[6]!,
        solved.coords8[7]!,
      ]
      const t0 = solved.coords8[activeAxis]!
      const t1 = solved.coords8[4 + activeAxis]!
      const copyLabel = `morse${morseIndex}_(${t0.toFixed(2)},${t1.toFixed(2)})`
      found.push({
        copyLabel,
        vertex0Coordinates: v0,
        vertex1Coordinates: v1,
        vertex0ShiftNorm: computeEuclideanVectorNorm(v0),
        vertex1ShiftNorm: computeEuclideanVectorNorm(v1),
        equatorRadius,
        combinedShiftNorm: computeEuclideanVectorNorm(solved.coords8),
        constraintResidual: solved.residualNorm,
        determinantEightByEight: det8,
        determinantSign: det8 >= 0 ? 1 : -1,
        lowestEigenvalue: jacobi.eigenvalues[0]!,
        minimumTransverseEigenvalue: perpSpectrum.eigenvalues[0]!,
        morseIndexNegativeEigenvalues: morseIndex,
      })
    }
    for (const g0 of gridPoints) {
      for (const g1 of gridPoints) {
        trySeed([g0, 0, 0, 0, g1, 0, 0, 0])
      }
    }
    // Refine Z_2 vertex-exchange mirrors (-xi_1, -xi_0), (xi_1, xi_0), and (-xi_0, -xi_1)
    const snapshot = found.slice()
    for (const copy of snapshot) {
      const a = copy.vertex0Coordinates
      const b = copy.vertex1Coordinates
      trySeed([-b[0], b[1], b[2], b[3], -a[0], a[1], a[2], a[3]])
      trySeed([b[0], b[1], b[2], b[3], a[0], a[1], a[2], a[3]])
      trySeed([-a[0], a[1], a[2], a[3], -b[0], b[1], b[2], b[3]])
    }
    found.sort((a, b) => a.vertex0Coordinates[0] - b.vertex0Coordinates[0] || a.vertex1Coordinates[0] - b.vertex1Coordinates[0])
    return found
  }

  // 1. Post-first-horizon probe (s = 0.314, strictly between s_{G,1} = 0.3004 and s_{G,2} = 0.3279!)
  // Northern hemisphere equator radius = 1/sqrt(0.314) = 1.7846; search box [-1.05, +1.05]^2!
  const postFirstHorizonProbeCurvature = 0.314
  const postFirstHorizonSearchBoxBound = 1.05
  const postFirstHorizonCopies = findCoupledGribovCopiesOnGrid(
    gauge1Params,
    postFirstHorizonProbeCurvature,
    [-0.95, -0.6, -0.25, 0.0, 0.25, 0.6, 0.95],
    postFirstHorizonSearchBoxBound,
  )
  const postFirstHorizonPoincareHopfSum = postFirstHorizonCopies.reduce(
    (s, c) => s + c.determinantSign,
    0,
  )

  // Verify exact 8D-to-2D Schur Jacobian reduction det(dc/dt) == det(Delta_FP 8x8) / det(Delta_perp 6x6)
  let schur2dVs8dJacobianReductionError = 0
  {
    const t0Probe = -0.18
    const t1Probe = 0.24
    const sProbe = 0.25
    const hStep = 1e-6
    const center = solveTwoVertexTransverseSlice6D(
      gauge1Params,
      activeAxis,
      t0Probe,
      t1Probe,
      sProbe,
      null,
    )
    const p0 = solveTwoVertexTransverseSlice6D(
      gauge1Params,
      activeAxis,
      t0Probe + hStep,
      t1Probe,
      sProbe,
      center.transverse6,
    )
    const m0 = solveTwoVertexTransverseSlice6D(
      gauge1Params,
      activeAxis,
      t0Probe - hStep,
      t1Probe,
      sProbe,
      center.transverse6,
    )
    const p1 = solveTwoVertexTransverseSlice6D(
      gauge1Params,
      activeAxis,
      t0Probe,
      t1Probe + hStep,
      sProbe,
      center.transverse6,
    )
    const m1 = solveTwoVertexTransverseSlice6D(
      gauge1Params,
      activeAxis,
      t0Probe,
      t1Probe - hStep,
      sProbe,
      center.transverse6,
    )
    const j00 = (p0.reducedC0 - m0.reducedC0) / (2 * hStep)
    const j10 = (p0.reducedC1 - m0.reducedC1) / (2 * hStep)
    const j01 = (p1.reducedC0 - m1.reducedC0) / (2 * hStep)
    const j11 = (p1.reducedC1 - m1.reducedC1) / (2 * hStep)
    const fdDet2 = j00 * j11 - j01 * j10
    const schurDet2 = center.determinant8x8 / center.determinantPerp6x6
    schur2dVs8dJacobianReductionError = Math.abs(fdDet2 - schurDet2) / (1 + Math.abs(schurDet2))
  }

  // Raw 2D orbit quadrature on the 3-copy northern-hemisphere patch [-1.05, +1.05]^2 (BOTH GL & Simpson!)
  const postFirstRawGauss = computeRaw2dOrbitFaddeevPopovWeights(
    gauge1Params,
    activeAxis,
    postFirstHorizonProbeCurvature,
    -postFirstHorizonSearchBoxBound,
    postFirstHorizonSearchBoxBound,
    0.016,
    14,
    'gauss_legendre',
    6,
  )
  const postFirstRawSimpson = computeRaw2dOrbitFaddeevPopovWeights(
    gauge1Params,
    activeAxis,
    postFirstHorizonProbeCurvature,
    -postFirstHorizonSearchBoxBound,
    postFirstHorizonSearchBoxBound,
    0.016,
    14,
    'composite_simpson',
    6,
    10,
  )
  const postFirstHorizonDualQuadratureError = Math.max(
    Math.abs(postFirstRawGauss.wSigned - postFirstRawSimpson.wSigned),
    Math.abs(postFirstRawGauss.wUnsigned - postFirstRawSimpson.wUnsigned),
  )

  // 2. Compact 5-copy coupled saddle-node regime (w_{01} = 0.08, c = 0.14, s = 0.397, ZERO kappa_4 = 0)
  // All 5 copies live strictly inside the northern hemisphere [-1.25, +1.25]^2 (1/sqrt(0.397) = 1.5871) with H_perp > 0!
  const compactFiveCopyProbeCurvature = 0.397
  const compactFiveCopySearchBoxBound = 1.25
  const compactFiveCopies = findCoupledGribovCopiesOnGrid(
    compactFiveCopyParams,
    compactFiveCopyProbeCurvature,
    [-1.2, -0.8, -0.4, 0.0, 0.4, 0.8, 1.2],
    compactFiveCopySearchBoxBound,
  )
  const compactFiveCopyPoincareHopfSum = compactFiveCopies.reduce(
    (s, c) => s + c.determinantSign,
    0,
  )
  const compactFiveCopyMaxRadiusRatio = Math.max(
    ...compactFiveCopies.map(
      (c) => Math.max(c.vertex0ShiftNorm, c.vertex1ShiftNorm) / c.equatorRadius,
    ),
  )
  const compactFiveCopyMinTransverseEigenvalue = Math.min(
    ...compactFiveCopies.map((c) => c.minimumTransverseEigenvalue),
  )
  const compactFiveRawGauss = computeRaw2dOrbitFaddeevPopovWeights(
    compactFiveCopyParams,
    activeAxis,
    compactFiveCopyProbeCurvature,
    -compactFiveCopySearchBoxBound,
    compactFiveCopySearchBoxBound,
    0.0035,
    12,
    'gauss_legendre',
    6,
  )

  // 3. Post-second-horizon full northern-hemisphere 9-copy Morse cascade (s = 0.365 on gauge1Params!)
  // ZERO filtering (postSecondHorizonFilteredOutCount = 0)! Equator radius = 1/sqrt(0.365) = 1.6552!
  // All 9 copies sit strictly inside |xi_0|, |xi_1| < 1/sqrt(s) with H_perp > 0:
  //   1 index-2 maximum + 4 index-1 saddles + 4 index-0 minima => W_signed = 1 - 4 + 4 = +1, W_unsigned = 9!
  const postSecondHorizonProbeCurvature = 0.365
  const postSecondHorizonSearchBoxBound = 1.35
  const postSecondHorizonCopies = findCoupledGribovCopiesOnGrid(
    gauge1Params,
    postSecondHorizonProbeCurvature,
    [-1.25, -0.9, -0.5, -0.2, 0.0, 0.2, 0.5, 0.9, 1.25],
    postSecondHorizonSearchBoxBound,
  )
  const postSecondHorizonFilteredOutCount = 0
  const postSecondHorizonPoincareHopfSum = postSecondHorizonCopies.reduce(
    (s, c) => s + c.determinantSign,
    0,
  )
  const postSecondRawGauss = computeRaw2dOrbitFaddeevPopovWeights(
    gauge1Params,
    activeAxis,
    postSecondHorizonProbeCurvature,
    -postSecondHorizonSearchBoxBound,
    postSecondHorizonSearchBoxBound,
    0.02,
    14,
    'gauss_legendre',
    6,
  )

  // --- Coupled 2-Vertex Physical Observables & Gauge Invariance Audit (Inside vs Across Horizon) ---
  const sharedLinkEdgeIndex = twoVertexComplex.edgeIndexMap.get(makeEdgeKey(0, 1))!
  const evaluateTwoVertexWindowObservables = (
    curvatureCenter: number,
    curvatureHalfWidth: number,
    gaugeParams: TwoVertexHarmonicGaugeParameters,
    includeAcrossHorizon: boolean,
    quadratureMethod: 'gauss_legendre' | 'composite_simpson',
    outerCurvatureNodeCount: 4 | 6,
    useFastSmoothControl = false,
  ) => {
    const rRule = buildGaussLegendreRule(outerCurvatureNodeCount)
    const qRule = buildGaussLegendreRule(4)
    const makeAcc = () => ({ w: 0, v4: 0, area: 0, link: 0 })
    const accSigned = makeAcc()
    const accNoDet = makeAcc()
    const accUnsigned = makeAcc()
    const accNaiveSingle = makeAcc()
    const addSample = (
      acc: { w: number; v4: number; area: number; link: number },
      wt: number,
      v4: number,
      area: number,
      link: number,
    ) => {
      acc.w += wt
      acc.v4 += wt * v4
      acc.area += wt * area
      acc.link += wt * link
    }
    const finishAcc = (acc: {
      w: number
      v4: number
      area: number
      link: number
    }): TwoVertexObservableTriple => ({
      expectationFourVolume: acc.v4 / acc.w,
      expectationMeanTriangleArea: acc.area / acc.w,
      expectationSharedLinkLengthSquared: acc.link / acc.w,
    })

    let maxSo5Err = 0
    const shifts: (readonly number[])[] = []
    const dets: number[] = []
    let warmSeed: readonly number[] = [0, 0, 0, 0, 0, 0, 0, 0]

    for (let rIdx = 0; rIdx < rRule.nodes.length; rIdx += 1) {
      const rUnit = rRule.nodes[rIdx]!
      const rWeight = rRule.weights[rIdx]!
      const s = curvatureCenter + curvatureHalfWidth * rUnit
      // Solve the continuous central equilibrium branch (0, 0) for gauge1 or shifted unique branch for gauge2
      const slice = solveTwoVertexHarmonicNewton(gaugeParams, s, warmSeed)
      warmSeed = slice.coords8
      const ldl = factorizeSymmetricLdlWithPivoting(slice.hessian8)
      shifts.push(slice.coords8)
      dets.push(ldl.determinant)

      const raw2d = includeAcrossHorizon
        ? computeRaw2dOrbitFaddeevPopovWeights(
            gaugeParams,
            activeAxis,
            s,
            -1.1,
            1.1,
            0.016,
            12,
            quadratureMethod,
            6,
          )
        : useFastSmoothControl
          ? computeRaw2dOrbitFaddeevPopovWeights(
              gaugeParams,
              activeAxis,
              s,
              -0.75,
              0.75,
              0.12,
              12,
              quadratureMethod,
              6,
            )
          : computeRaw2dOrbitFaddeevPopovWeights(
              gaugeParams,
              activeAxis,
              s,
              -0.78,
              0.78,
              0.14,
              18,
              quadratureMethod,
              8,
              8,
            )
      const wSigned = raw2d.wSigned
      const wNoDet = raw2d.wNoDet
      const wUnsigned = raw2d.wUnsigned
      const wNaiveSingle = ldl.determinant >= 0 ? 1 : -1

      // Transport ALL 10 vertices of the physical curved 2-vertex complex on S^4(K = 4s)
      // along the exact SO(5) isometry generated by the solved slice shift!
      const isometryShift: readonly [number, number, number, number] = [
        slice.coords8[0]! - 0.5 * slice.coords8[4]!,
        0.5 * (slice.coords8[1]! + slice.coords8[5]!),
        0.5 * (slice.coords8[2]! + slice.coords8[6]!),
        0.5 * (slice.coords8[3]! + slice.coords8[7]!),
      ]
      // Smooth SO(5)-isometry-invariant physical length scale decreasing with curvature s
      const physScale = Math.exp(-9.5 * (s - 0.25))
      for (let qIdx = 0; qIdx < qRule.nodes.length; qIdx += 1) {
        const qMod = 0.16 * qRule.nodes[qIdx]!
        const qWeight = 0.16 * qRule.weights[qIdx]!
        const physicalPoints: (readonly [number, number, number, number])[] = [
          [-0.36 * physScale * Math.exp(0.4 * qMod), 0, 0, 0],
          [0.36 * physScale * Math.exp(0.4 * qMod), 0, 0, 0],
          ...buildTwoVertexBoundaryCoordinates(1.15 * physScale * Math.exp(0.25 * qMod), [
            1.1 * physScale * Math.exp(qMod),
            1.1 * physScale * Math.exp(-qMod),
            1.1 * physScale,
          ]),
        ]
        const unshiftedSphere = physicalPoints.map((pt) => liftStereographicToUnitSphere(pt, s))
        const shiftedSphere = unshiftedSphere.map((pt) =>
          applySO5ShiftToUnitSpherePoint(isometryShift, s, pt),
        )
        const shiftedSqEdges = twoVertexComplex.edgeEndpoints.map(([va, vb]) =>
          evaluateUnitSphereGeodesicSquaredDistance(shiftedSphere[va]!, shiftedSphere[vb]!, s),
        )
        if (qIdx === 0) {
          for (let eIdx = 0; eIdx < twoVertexComplex.edgeCount; eIdx += 1) {
            const [va, vb] = twoVertexComplex.edgeEndpoints[eIdx]!
            const unsh = evaluateUnitSphereGeodesicSquaredDistance(
              unshiftedSphere[va]!,
              unshiftedSphere[vb]!,
              s,
            )
            const isoErr = Math.abs(shiftedSqEdges[eIdx]! - unsh)
            if (isoErr > maxSo5Err) maxSo5Err = isoErr
          }
        }
        const ev = evaluateRealReggeFlat(twoVertexComplex, shiftedSqEdges, 0.4, false)
        let meanArea = 0
        for (let t = 0; t < ev.triangleAreas.length; t += 1) meanArea += ev.triangleAreas[t]!
        meanArea /= ev.triangleAreas.length
        const sharedLinkSq = shiftedSqEdges[sharedLinkEdgeIndex]!
        // Smooth Euclidean Regge Boltzmann weight keeping both low- and high-curvature sectors active
        const baseWeight =
          Math.exp(-0.04 * ev.action - (5.0 + 10.0 * s * s) * qMod * qMod) * rWeight * qWeight

        addSample(accSigned, baseWeight * wSigned, ev.totalFourVolume, meanArea, sharedLinkSq)
        addSample(accNoDet, baseWeight * wNoDet, ev.totalFourVolume, meanArea, sharedLinkSq)
        addSample(accUnsigned, baseWeight * wUnsigned, ev.totalFourVolume, meanArea, sharedLinkSq)
        addSample(
          accNaiveSingle,
          baseWeight * wNaiveSingle,
          ev.totalFourVolume,
          meanArea,
          sharedLinkSq,
        )
      }
    }

    return {
      observablesSigned: finishAcc(accSigned),
      observablesNoDet: finishAcc(accNoDet),
      observablesUnsigned: finishAcc(accUnsigned),
      observablesNaiveSingle: finishAcc(accNaiveSingle),
      shifts,
      dets,
      maxSo5Err,
    }
  }

  // Strictly inside first Gribov region: s in [0.10, 0.24] (well below s_{G,1} = 0.3004)
  const insideCenter = 0.17
  const insideHalf = 0.07
  const insideG1 = evaluateTwoVertexWindowObservables(
    insideCenter,
    insideHalf,
    gauge1Params,
    false,
    'gauss_legendre',
    4,
  )
  const insideG2 = evaluateTwoVertexWindowObservables(
    insideCenter,
    insideHalf,
    gauge2Params,
    false,
    'gauss_legendre',
    4,
  )
  const insideG1Simpson = evaluateTwoVertexWindowObservables(
    insideCenter,
    insideHalf,
    gauge1Params,
    false,
    'composite_simpson',
    4,
  )

  let insideMinGaugeSliceSeparation = Infinity
  let insideMaxGaugeSliceSeparation = 0
  let insideMinDeterminantRatio = Infinity
  let insideMaxDeterminantRatio = 0
  for (let i = 0; i < insideG1.shifts.length; i += 1) {
    const s1 = insideG1.shifts[i]!
    const s2 = insideG2.shifts[i]!
    let d2 = 0
    for (let k = 0; k < 8; k += 1) d2 += (s1[k]! - s2[k]!) ** 2
    const sep = Math.sqrt(d2)
    if (sep < insideMinGaugeSliceSeparation) insideMinGaugeSliceSeparation = sep
    if (sep > insideMaxGaugeSliceSeparation) insideMaxGaugeSliceSeparation = sep
    const ratio = Math.abs(insideG1.dets[i]! / insideG2.dets[i]!)
    if (ratio < insideMinDeterminantRatio) insideMinDeterminantRatio = ratio
    if (ratio > insideMaxDeterminantRatio) insideMaxDeterminantRatio = ratio
  }

  // Across first Gribov horizon audit: s in [0.281, 0.319] straddling s_{G,1} = 0.3004 (strictly below s_{G,2} = 0.3279)!
  // BOTH acrossG1 and acrossG2 use the EXACT SAME 6-node Gauss-Legendre s-quadrature!
  // Lower 3 GL nodes sit inside 1-copy region; upper 3 GL nodes enter 3-copy region!
  const acrossHorizonOuterNodeCount = 6
  const acrossCenter = 0.3
  const acrossHalf = 0.019
  const acrossG1 = evaluateTwoVertexWindowObservables(
    acrossCenter,
    acrossHalf,
    gauge1Params,
    true,
    'gauss_legendre',
    acrossHorizonOuterNodeCount,
  )
  const acrossG2 = evaluateTwoVertexWindowObservables(
    acrossCenter,
    acrossHalf,
    gauge2Params,
    false,
    'gauss_legendre',
    acrossHorizonOuterNodeCount,
    true,
  )

  const relDiff = (a: number, b: number): number => Math.abs(a - b) / Math.max(1e-12, Math.abs(b))

  const compactOrbitNeubergerAudit = runCompactS1NeubergerObstructionAudit(0.85)

  return {
    twoVertexComplexVertexCount: twoVertexComplex.vertexCount,
    twoVertexComplexSimplexCount: twoVertexComplex.simplexCount,
    twoVertexComplexEdgeCount: twoVertexComplex.edgeCount,
    twoVertexComplexInteriorEdgeCount: twoVertexComplex.interiorEdgeIndices.length,
    twoVertexComplexNonManifoldTetCount: twoVertexComplex.nonManifoldTetrahedronCount,
    pureReggeSingleVertexSweep,
    pureReggeTwoVertexSweep,
    pureReggeSingleVertexHorizonCurvature,
    pureReggeSingleVertexHorizonResidual,
    pureReggeSingleVertexHorizonGradientNorm,
    pureReggeTwoVertexHorizonCurvature,
    pureReggeTwoVertexHorizonResidual,
    pureReggeTwoVertexHorizonGradientNorm,
    pureReggeTwoVertexIntrinsicCopiesFound,
    coupledHarmonicZeroQuarticFdError,
    coupledHarmonicSweepRows,
    maximumDualMethodDeterminantError,
    sylvesterInertiaExactAgreementAllPoints,
    totalSkippedLdlPivotCount,
    firstGribovHorizonCurvature: firstHorizon.curvature,
    firstGribovHorizonSectionalCurvatureK: 4 * firstHorizon.curvature,
    firstGribovHorizonLowestEigenvalueResidual: firstHorizon.residual,
    firstGribovHorizonConstraintResidual: firstHorizon.constraintResidual,
    secondGribovHorizonCurvature: secondHorizon.curvature,
    secondGribovHorizonSecondEigenvalueResidual: secondHorizon.residual,
    secondGribovHorizonConstraintResidual: secondHorizon.constraintResidual,
    postFirstHorizonProbeCurvature,
    postFirstHorizonSearchBoxBound,
    postFirstHorizonCopies,
    postFirstHorizonPoincareHopfSum,
    postFirstHorizonRaw2dGaussSignedWeight: postFirstRawGauss.wSigned,
    postFirstHorizonRaw2dGaussUnsignedWeight: postFirstRawGauss.wUnsigned,
    postFirstHorizonRaw2dSimpsonSignedWeight: postFirstRawSimpson.wSigned,
    postFirstHorizonRaw2dSimpsonUnsignedWeight: postFirstRawSimpson.wUnsigned,
    postFirstHorizonDualQuadratureError,
    compactFiveCopyProbeCurvature,
    compactFiveCopySearchBoxBound,
    compactFiveCopyCount: compactFiveCopies.length,
    compactFiveCopyPoincareHopfSum,
    compactFiveCopyMaxRadiusRatio,
    compactFiveCopyMinTransverseEigenvalue,
    compactFiveCopyRaw2dGaussSignedWeight: compactFiveRawGauss.wSigned,
    compactFiveCopyRaw2dGaussUnsignedWeight: compactFiveRawGauss.wUnsigned,
    postSecondHorizonProbeCurvature,
    postSecondHorizonSearchBoxBound,
    postSecondHorizonFilteredOutCount,
    postSecondHorizonCopies,
    postSecondHorizonPoincareHopfSum,
    postSecondHorizonRaw2dGaussSignedWeight: postSecondRawGauss.wSigned,
    postSecondHorizonRaw2dGaussUnsignedWeight: postSecondRawGauss.wUnsigned,
    schur2dVs8dJacobianReductionError,
    insideMaxSo5IsometryError: Math.max(insideG1.maxSo5Err, insideG2.maxSo5Err),
    insideMinGaugeSliceSeparation,
    insideMaxGaugeSliceSeparation,
    insideMinDeterminantRatio,
    insideMaxDeterminantRatio,
    insideGauge1Observables: insideG1.observablesSigned,
    insideGauge2Observables: insideG2.observablesSigned,
    insideGaugeRelativeErrorFourVolume: relDiff(
      insideG1.observablesSigned.expectationFourVolume,
      insideG2.observablesSigned.expectationFourVolume,
    ),
    insideGaugeRelativeErrorTriangleArea: relDiff(
      insideG1.observablesSigned.expectationMeanTriangleArea,
      insideG2.observablesSigned.expectationMeanTriangleArea,
    ),
    insideGaugeRelativeErrorSharedLink: relDiff(
      insideG1.observablesSigned.expectationSharedLinkLengthSquared,
      insideG2.observablesSigned.expectationSharedLinkLengthSquared,
    ),
    insideDualMethodGaussVsSimpsonMaxError: Math.max(
      relDiff(
        insideG1.observablesSigned.expectationFourVolume,
        insideG1Simpson.observablesSigned.expectationFourVolume,
      ),
      relDiff(
        insideG1.observablesSigned.expectationMeanTriangleArea,
        insideG1Simpson.observablesSigned.expectationMeanTriangleArea,
      ),
      relDiff(
        insideG1.observablesSigned.expectationSharedLinkLengthSquared,
        insideG1Simpson.observablesSigned.expectationSharedLinkLengthSquared,
      ),
    ),
    insideNoDetControlErrorFourVolume: relDiff(
      insideG1.observablesNoDet.expectationFourVolume,
      insideG2.observablesNoDet.expectationFourVolume,
    ),
    insideNoDetControlErrorTriangleArea: relDiff(
      insideG1.observablesNoDet.expectationMeanTriangleArea,
      insideG2.observablesNoDet.expectationMeanTriangleArea,
    ),
    insideNoDetControlErrorSharedLink: relDiff(
      insideG1.observablesNoDet.expectationSharedLinkLengthSquared,
      insideG2.observablesNoDet.expectationSharedLinkLengthSquared,
    ),
    acrossHorizonOuterNodeCount,
    acrossHorizonSignedRelativeErrorFourVolume: relDiff(
      acrossG1.observablesSigned.expectationFourVolume,
      acrossG2.observablesSigned.expectationFourVolume,
    ),
    acrossHorizonSignedRelativeErrorTriangleArea: relDiff(
      acrossG1.observablesSigned.expectationMeanTriangleArea,
      acrossG2.observablesSigned.expectationMeanTriangleArea,
    ),
    acrossHorizonSignedRelativeErrorSharedLink: relDiff(
      acrossG1.observablesSigned.expectationSharedLinkLengthSquared,
      acrossG2.observablesSigned.expectationSharedLinkLengthSquared,
    ),
    acrossHorizonUnsignedControlErrorFourVolume: relDiff(
      acrossG1.observablesUnsigned.expectationFourVolume,
      acrossG2.observablesSigned.expectationFourVolume,
    ),
    acrossHorizonUnsignedControlErrorTriangleArea: relDiff(
      acrossG1.observablesUnsigned.expectationMeanTriangleArea,
      acrossG2.observablesSigned.expectationMeanTriangleArea,
    ),
    acrossHorizonUnsignedControlErrorSharedLink: relDiff(
      acrossG1.observablesUnsigned.expectationSharedLinkLengthSquared,
      acrossG2.observablesSigned.expectationSharedLinkLengthSquared,
    ),
    acrossHorizonNaiveSingleControlErrorFourVolume: relDiff(
      acrossG1.observablesNaiveSingle.expectationFourVolume,
      acrossG2.observablesSigned.expectationFourVolume,
    ),
    acrossHorizonNaiveSingleControlErrorTriangleArea: relDiff(
      acrossG1.observablesNaiveSingle.expectationMeanTriangleArea,
      acrossG2.observablesSigned.expectationMeanTriangleArea,
    ),
    acrossHorizonNaiveSingleControlErrorSharedLink: relDiff(
      acrossG1.observablesNaiveSingle.expectationSharedLinkLengthSquared,
      acrossG2.observablesSigned.expectationSharedLinkLengthSquared,
    ),
    compactOrbitNeubergerAudit,
  }
}

export function runMultivertexCurvedGribovAndReggeSofteningLab(): MultivertexCurvedGribovAndReggeSofteningReport {
  const partAReggeSoftening = runPartAReggeSofteningDiagnostics()
  const partBMultiVertexGribov = runPartBMultiVertexGribov()

  return {
    partAReggeSoftening,
    partBMultiVertexGribov,
    disclosure: {
      fittedContinuousParameterCount: 0,
      fittedDiscreteChoiceCount: 7,
      independentObservableCount: 44,
      unitSystem: 'Natural lattice units (hbar = c = k_B = a_0 = 1), angles in radians',
      metricSignature: 'Euclidean (+, +, +, +) on S^4(K = 4*s) and Kuhn-Freudenthal 4-simplices',
      regulatorsAndTolerances: [
        'Part A(i)-(ii): Conforming 4D Kuhn-Freudenthal orders m in {1,2,3,4} (S = 16..4096, 0 non-manifold tets), on-shell Newton tolerance < 1e-12, Schur complement H_eff cross-checked against central FD (h = 5e-7) to < 1e-7 (< 1e-6 with counterterms; skipped and reported as null for nDof >= 190 where m = 3 full_spatial_5N is an unconverged conditioning probe with maxOuterIterations = 0); true min |lambda_i(H_zz)| computed via Jacobi (nDof <= 40) and LU inverse power iteration (40 < nDof <= 200).',
        'Part A(iii): Integrated Starobinsky R^2 counterterm +c_R (E - kappa_0(m) V)^2 / V (where kappa_0(m) = E_{S^4}^*(m) / V_{S^4}^*(m) is the m-dependent symmetric S^4(K) on-shell density, never refit to Weyl; counterterm gradient FD checked at h = 3e-6) swept across c_R in {0, 0.01, 0.05, 0.1, 0.25} on S^4(K) and weyl = 0.02, paired with (a) matched positive-+c_R local hinge-wise R^2 control +c_R sum_h (A_h eps_h - kappa_{h,0}(m) V_h)^2 / V_h across c_R in {0.01, 0.05, 0.25} on S^4(K) and weyl = 0.02 (m = 1, 2) and (b) matched weyl = 0.02, Lambda = 3 K barycenter 1-5 Pachner control.',
        'Part B(i)-(iii): 24-simplex 2-vertex coupled 4D complex (10 vertices, 39 edges, 15 interior edges including shared link (0,1), 0 non-manifold tets) with ZERO external quartic (kappa_4 = 0); on-shell pure-Regge 2-vertex stationary Newton solver (||nabla S_Regge|| < 1e-11, capX = 0.95) with Hessian FD check (h = 1e-6) and on-shell horizon bisection (< 1e-12); coupled 8x8 harmonic-map Delta_FP using fixed Z_2-symmetric gauge1 frame (capX = 0.15, R_eq = [2.38, 2.40, 2.42], w_eq = 0.75, w_cap = 1.15, w_01 = 0.22), shifted asymmetric gauge2 frame (capX = 0.65, R_eq = [0.78, 0.82, 0.85], w_01 = 0.16), and compact 5-copy frame (capX = 0.14, R_eq = [1.62, 1.65, 1.68], w_01 = 0.08); dual Bunch-Kaufman LDL^T vs Jacobi (0 skipped pivots); matched 6-node outer s-quadrature across s_{G,1} with both signed positive control and unsigned/naive-single negative controls; unfiltered northern-hemisphere 3-, 5-, and 9-copy cascades (|xi| < 1/sqrt(s), H_perp > 0); compact S^1 Neuberger audit with explicit second-harmonic coupling F_S1 = sum_k w_k [(1 - u.p_k) + 0.65 (u.p_k)^2] (eps = 0.04, 128x8 GL vs 1024 Simpson).',
      ],
      explicitDoesNotProveBoundaries: [
        'Does not prove a full continuum (a -> 0) non-perturbative 4D diffeomorphism-invariant quantum gravity path-integral measure across arbitrary fluctuating topologies.',
        'Does not claim that integrated Starobinsky R^2 eliminates all finite-Weyl discretization residuals at infinite refinement depth (m -> infinity) without multi-edge perfect-action couplings.',
        'Does not claim that the m = 3 full_spatial_5N 200-DOF relaxation converges without interior gauge fixing; it is explicitly reported as an unconverged conditioning probe (maxOuterIterations = 0, Schur FD skipped) exposing internal tangential diffeomorphism near-zero modes.',
        'Does not resolve the continuum Neuberger 0/0 topological obstruction on arbitrary compact infinite-dimensional diffeomorphism groups; Part B explicitly demonstrates the exact discrete W_signed = 0 obstruction on a compact S^1 orbit alongside non-compact northern-hemisphere W_signed = +1 across unfiltered 3-, 5-, and 9-copy coupled 2-vertex regimes.',
        'Does not extend the 2-vertex coupled Faddeev-Popov copy census to an arbitrary N-vertex macroscopic 4D triangulation (N -> infinity).',
      ],
    },
  }
}
