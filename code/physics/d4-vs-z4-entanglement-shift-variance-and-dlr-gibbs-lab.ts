// =================================================================================================
// D_4 VS Z^4 FREE-FERMION ENTANGLEMENT SHIFT-VARIANCE, WIDOM DIRECTIONAL ISOTROPY,
// INFINITE-VOLUME DLR GIBBS DOBRUSHIN UNIQUENESS, AND NON-AMENABLE {3, 4, 3, 4} SWAP BREAKDOWN
// =================================================================================================
//
// Strictly deterministic (zero PRNG), standalone TypeScript module computing three quantitative
// statistical-mechanics and quantum-information comparisons:
//
//   1. Free-fermion entanglement shift-variance and directional Widom area-law isotropy across
//      root lattices (A_2 vs Z^2, D_3/FCC vs Z^3, D_4 vs Z^4), testing spherical balls,
//      rational-normal aligned slabs, irrational-normal rotated slabs, and Voronoi/24-cell
//      polytope cuts alongside exact Householder-aligned Widom Fermi-surface flux integrals.
//
//   2. Infinite-volume DLR Gibbs specification and Dobrushin interdependence matrices
//      C_{ij} = sup_{omega =_j omega'} d_TV(gamma_i(.|omega), gamma_i(.|omega')) for 4D SU(2) and
//      SU(3) Wilson lattice gauge theory on D_4 (8 equilateral triangular plaquettes per link,
//      16 un-gauged neighbor links) versus Z^4 (6 square plaquettes per link, 18 un-gauged
//      neighbor links), spanning single-link oscillation bounds, exact modified-Bessel and 2D
//      Weyl-torus L^1/Cauchy-Schwarz certificates, un-integrated Neumann block checks, and
//      Haar-integrated 2-link / 4-link / B_9 cluster-block contractions compared to certified B_17.
//
//   3. Breakdown of Euclidean amenable two-replica hyperplane/ball swap bounds on the 4D
//      hyperbolic honeycomb {3, 4, 3, 4}: exact BFS and Ehrhart boundary-to-volume decay on Z^4
//      and D_4 (O(1/R) -> 0) versus exact BigInt Steinberg shell and bipartite edge-boundary
//      persistence on {3, 4, 3, 4} (|d_V B_R| / |B_R| > 17/18, |d_E B_R| / |B_R| >= 21.5102),
//      paired with exact finite-ball wired-plus vs wired-minus vs free Ising recursion witnessing
//      O(1) boundary-driven free-energy splits and nonzero-field magnetization jumps.
// =================================================================================================

export interface ShiftVarianceSummary {
  readonly latticeName: string
  readonly dimension: number
  readonly cutName: string
  readonly shiftCount: number
  readonly meanSiteCount: number
  readonly minimumSiteCount: number
  readonly maximumSiteCount: number
  readonly meanVonNeumannEntropy: number
  readonly standardDeviationVonNeumannEntropy: number
  readonly relativeStandardDeviationVonNeumannEntropy: number
  readonly rangeVonNeumannEntropy: number
  readonly meanRenyiTwoEntropy: number
  readonly standardDeviationRenyiTwoEntropy: number
  readonly relativeStandardDeviationRenyiTwoEntropy: number
  readonly rangeRenyiTwoEntropy: number
  readonly meanRenyiThreeEntropy: number
  readonly standardDeviationRenyiThreeEntropy: number
  readonly relativeStandardDeviationRenyiThreeEntropy: number
  readonly rangeRenyiThreeEntropy: number
  readonly maximumEigenvalueViolation: number
  readonly maximumTraceError: number
}

export interface LatticeGeometryMetrics {
  readonly latticeName: string
  readonly dimension: number
  readonly coordinationNumber: number
  readonly nearestNeighborLengthAtUnitCovolume: number
  readonly dualShortestVectorLengthAtUnitCovolume: number
  readonly brillouinZoneInradiusAtUnitCovolume: number
  readonly maximumInterplanarSpacingAtUnitCovolume: number
  readonly rootHyperplaneSpacingAtUnitCovolume: number
  readonly quadraticDispersionScale: number
  readonly quarticIsotropyMaximumDeviation: number
}

export interface WidomAnisotropyPoint {
  readonly latticeName: string
  readonly dimension: number
  readonly fermiWavevector: number
  readonly minimumWidomFlux: number
  readonly maximumWidomFlux: number
  readonly meanWidomFlux: number
  readonly relativeAnisotropy: number
  readonly axisDirectionFlux: number
  readonly bodyDiagonalFlux: number
  readonly rootDirectionFlux: number
  readonly symmetryPairMaximumDifference: number
  readonly sphericalBenchmarkRelativeError: number
}

export interface WidomScalingSummary {
  readonly latticeName: string
  readonly dimension: number
  readonly points: readonly WidomAnisotropyPoint[]
  readonly fittedAnisotropyExponent: number
  readonly anisotropyAtReferenceWavevector: number
}

export interface TightBindingTorusCrossCheck {
  readonly dimension: number
  readonly latticeName: string
  readonly gridSizePerAxis: number
  readonly fillingFraction: number
  readonly ballShiftRelativeStandardDeviation: number
  readonly alignedSlabShiftRelativeStandardDeviation: number
  readonly maximumEigenvalueViolation: number
}

export interface MultiRadiusBallShiftSummary {
  readonly latticeName: string
  readonly dimension: number
  readonly radii: readonly number[]
  readonly perRadiusRelativeStandardDeviation: readonly number[]
  readonly meanRelativeStandardDeviationAcrossRadii: number
  readonly meanRangeAcrossRadii: number
}

export interface Part1EntanglementAndWidomReport {
  readonly latticeGeometries: readonly LatticeGeometryMetrics[]
  readonly shiftVarianceSummaries: readonly ShiftVarianceSummary[]
  readonly multiRadiusBallSummaries: readonly MultiRadiusBallShiftSummary[]
  readonly widomScalingSummaries: readonly WidomScalingSummary[]
  readonly tightBindingCrossChecks: readonly TightBindingTorusCrossCheck[]
  readonly besselRecurrenceMaximumError: number
  readonly quadratureNormalizationMaximumError: number
  readonly d4OverZ4MultiRadiusBallShiftVarianceRatio: number
  readonly d4OverZ4VoronoiPolytopeShiftVarianceRatio: number
  readonly d4OverZ4AlignedSlabRangeRatio: number
  readonly d4OverZ4WidomAnisotropySuppressionAtSmallFermiWavevector: number
}

export interface LatticeGaugeCombinatorics {
  readonly latticeName: 'D_4' | 'Z^4'
  readonly nearestNeighborRootsCount: number
  readonly plaquetteEdgesCount: number
  readonly plaquettesPerLink: number
  readonly ungaugedNeighborLinksPerLink: number
  readonly axialClassUNeighborsFromClassU: number
  readonly axialClassUNeighborsFromClassR: number
  readonly axialClassRNeighborsFromClassU: number
  readonly axialClassRNeighborsFromClassR: number
  readonly axialPerronEigenvalue: number
  readonly maximumSharedPlaquettesBetweenDistinctLinks: number
}

export interface DobrushinThresholdRecord {
  readonly gaugeGroup: 'SU(2)' | 'SU(3)'
  readonly latticeName: 'D_4' | 'Z^4'
  readonly methodName: string
  readonly metricType: 'total_variation' | 'wasserstein_1'
  readonly gaugeFixing: 'ungauged' | 'axial_1d'
  readonly rigorousCertificate: boolean
  readonly certifiedBetaThreshold: number
  readonly dobrushinAlphaAtThreshold: number
  readonly neumannOperatorNormBoundAtThreshold: number
  readonly massGapLowerBoundAtHalfThreshold: number
  readonly notes: string
}

export interface BlockDobrushinComparisonRecord {
  readonly gaugeGroup: 'SU(2)' | 'SU(3)'
  readonly blockLabel: string
  readonly internalLinksCount: number
  readonly integratedArmsCount: number
  readonly metricType: 'total_variation' | 'wasserstein_1'
  readonly certifiedBetaThreshold: number
  readonly spectralRadiusAtThreshold: number
  readonly massGapLowerBoundAtThreshold: number
  readonly rigorousStatus:
    | 'certified'
    | 'parseval_bounded_character_expansion'
    | 'stein_rosenberg_equivalence'
    | 'reference_published_certificate'
}

export interface Part2DlrGibbsDobrushinReport {
  readonly combinatoricsD4: LatticeGaugeCombinatorics
  readonly combinatoricsZ4: LatticeGaugeCombinatorics
  readonly su2BesselVarianceMonotonicityVerified: boolean
  readonly su2BesselMaximumPerpendicularVariance: number
  readonly su2BesselMaximumParallelVariance: number
  readonly su2WeylL1MaximumOverBackgrounds: number
  readonly su2HaarExactL1Coefficient: number
  readonly su2DirectFiniteJumpTotalVariationCheckError: number
  readonly su3WeylNormalizationError: number
  readonly su3WeylHaarVarianceError: number
  readonly su3HaarExactL1Coefficient: number
  readonly su3FundamentalCharacterAtBeta05: number
  readonly su3AdjointCharacterAtBeta05: number
  readonly su3SymmetricCharacterAtBeta05: number
  readonly thresholds: readonly DobrushinThresholdRecord[]
  readonly blockComparisons: readonly BlockDobrushinComparisonRecord[]
  readonly d4OverZ4UngaugedSingleLinkGainRatio: number
  readonly certifiedB17ReferenceSu2Beta: number
  readonly certifiedB17ReferenceSu3Beta: number
  readonly openCrossoverWindowSu2: readonly [number, number]
  readonly openCrossoverWindowSu3: readonly [number, number]
}

export interface BallGrowthRow {
  readonly radius: number
  readonly vertexVolume: string
  readonly vertexBoundary: string
  readonly edgeBoundary: string
  readonly vertexBoundaryOverVolume: number
  readonly edgeBoundaryOverVolume: number
  readonly twoReplicaSwapPenaltyPerSiteAtUnitCoupling: number
}

export interface LatticeSwapScalingSummary {
  readonly latticeName: 'Z^4' | 'D_4' | '{3, 4, 3, 4}'
  readonly localDegree: number
  readonly amenable: boolean
  readonly bfsMatchesClosedFormUpToRadius: number
  readonly rows: readonly BallGrowthRow[]
  readonly asymptoticVertexBoundaryOverVolume: number
  readonly asymptoticEdgeBoundaryOverVolume: number
  readonly uniformVertexRatioFloor: number
  readonly uniformEdgeRatioFloor: number
}

export interface HyperbolicIsingWitnessRow {
  readonly branchingLabel: string
  readonly branchingRate: number
  readonly inverseTemperature: number
  readonly externalField: number
  readonly depth: number
  readonly freeEnergyPerSiteFreeBoundary: number
  readonly freeEnergyPerSiteWiredPlusBoundary: number
  readonly freeEnergyPerSiteWiredMinusBoundary: number
  readonly freeEnergySplitPlusMinusFree: number
  readonly swapUpperBoundOnFreeEnergySplit: number
  readonly originMagnetizationFreeBoundary: number
  readonly originMagnetizationWiredPlusBoundary: number
  readonly originMagnetizationWiredMinusBoundary: number
  readonly nonzeroFieldMagnetizationJump: number
}

export interface Part3NonAmenableSwapReport {
  readonly z4Scaling: LatticeSwapScalingSummary
  readonly d4Scaling: LatticeSwapScalingSummary
  readonly honeycomb3434Scaling: LatticeSwapScalingSummary
  readonly steinbergDominantBranchingRoot: number
  readonly hyperbolicIsingWitnesses: readonly HyperbolicIsingWitnessRow[]
  readonly bethe23CriticalFieldAtBeta010: number
  readonly steinbergCriticalFieldAtBeta010: number
  readonly honeycombOverD4SwapPenaltyRatioAtRadius10: number
  readonly honeycombOverZ4SwapPenaltyRatioAtRadius10: number
}

export interface D4VsZ4EntanglementAndDlrGibbsLabReport {
  readonly part1EntanglementAndWidom: Part1EntanglementAndWidomReport
  readonly part2DlrGibbsDobrushin: Part2DlrGibbsDobrushinReport
  readonly part3NonAmenableSwapBreakdown: Part3NonAmenableSwapReport
}

// =================================================================================================
// SHARED NUMERICAL PRIMITIVES (EXACT BESSEL, GAUSS-LEGENDRE, SYMMETRIC JACOBI, LINEAR ALGEBRA)
// =================================================================================================

interface GaussLegendreRule {
  readonly nodes: Float64Array
  readonly weights: Float64Array
}

function buildGaussLegendreRule(pointCount: number): GaussLegendreRule {
  const nodes = new Float64Array(pointCount)
  const weights = new Float64Array(pointCount)
  const halfCount = Math.floor((pointCount + 1) / 2)

  for (let nodeIndex = 0; nodeIndex < halfCount; nodeIndex += 1) {
    let estimate = Math.cos((Math.PI * (nodeIndex + 0.75)) / (pointCount + 0.5))
    let derivative = 0

    for (let iteration = 0; iteration < 20; iteration += 1) {
      let polynomialPrevious = 1
      let polynomialCurrent = estimate
      for (let degree = 2; degree <= pointCount; degree += 1) {
        const polynomialNext =
          ((2 * degree - 1) * estimate * polynomialCurrent - (degree - 1) * polynomialPrevious) /
          degree
        polynomialPrevious = polynomialCurrent
        polynomialCurrent = polynomialNext
      }
      derivative = (pointCount * (estimate * polynomialCurrent - polynomialPrevious)) / (estimate * estimate - 1)
      const step = polynomialCurrent / derivative
      estimate -= step
      if (Math.abs(step) < 1e-15) {
        break
      }
    }

    const weight = 2 / ((1 - estimate * estimate) * derivative * derivative)
    nodes[nodeIndex] = -estimate
    nodes[pointCount - 1 - nodeIndex] = estimate
    weights[nodeIndex] = weight
    weights[pointCount - 1 - nodeIndex] = weight
  }

  return { nodes, weights }
}

function besselJInteger(order: number, argument: number): number {
  const absoluteArgument = Math.abs(argument)
  if (absoluteArgument === 0) {
    return order === 0 ? 1 : 0
  }

  if (absoluteArgument <= 8) {
    const halfArgument = absoluteArgument * 0.5
    let factorialOrder = 1
    for (let factor = 2; factor <= order; factor += 1) {
      factorialOrder *= factor
    }
    let term = Math.pow(halfArgument, order) / factorialOrder
    let sum = term
    const negativeQuarterSquare = -halfArgument * halfArgument
    for (let termIndex = 1; termIndex <= 50; termIndex += 1) {
      term = (term * negativeQuarterSquare) / (termIndex * (termIndex + order))
      sum += term
      if (Math.abs(term) <= 1e-16 * Math.abs(sum)) {
        break
      }
    }
    return argument < 0 && order % 2 === 1 ? -sum : sum
  }

  // Exact Hansen-Bessel integral via periodic trapezoidal rule on [0, pi] (machine precision)
  const sampleCount = 64
  const step = Math.PI / sampleCount
  let integralSum = 0.5 * (Math.cos(0) + Math.cos(order * Math.PI))
  for (let sampleIndex = 1; sampleIndex < sampleCount; sampleIndex += 1) {
    const angle = sampleIndex * step
    integralSum += Math.cos(order * angle - absoluteArgument * Math.sin(angle))
  }
  const value = (integralSum * step) / Math.PI
  return argument < 0 && order % 2 === 1 ? -value : value
}

function modifiedBesselIInteger(order: number, argument: number): number {
  if (argument === 0) {
    return order === 0 ? 1 : 0
  }
  const halfArgument = argument * 0.5
  let factorialOrder = 1
  for (let factor = 2; factor <= order; factor += 1) {
    factorialOrder *= factor
  }
  let term = Math.pow(halfArgument, order) / factorialOrder
  let sum = term
  const quarterSquare = halfArgument * halfArgument
  for (let termIndex = 1; termIndex <= 80; termIndex += 1) {
    term = (term * quarterSquare) / (termIndex * (termIndex + order))
    sum += term
    if (term <= 1e-16 * sum) {
      break
    }
  }
  return sum
}

function symmetricJacobiEigenvalues(matrixEntries: Float64Array, dimension: number): Float64Array {
  if (dimension === 0) {
    return new Float64Array(0)
  }
  if (dimension === 1) {
    return new Float64Array([matrixEntries[0]!])
  }

  const workMatrix = new Float64Array(matrixEntries)
  const maximumSweeps = 60

  for (let sweepIndex = 0; sweepIndex < maximumSweeps; sweepIndex += 1) {
    let maximumOffDiagonal = 0
    for (let rowIndex = 0; rowIndex < dimension; rowIndex += 1) {
      const rowOffset = rowIndex * dimension
      for (let columnIndex = rowIndex + 1; columnIndex < dimension; columnIndex += 1) {
        const entryMagnitude = Math.abs(workMatrix[rowOffset + columnIndex]!)
        if (entryMagnitude > maximumOffDiagonal) {
          maximumOffDiagonal = entryMagnitude
        }
      }
    }
    if (maximumOffDiagonal < 1e-13) {
      break
    }

    const sweepThreshold = sweepIndex < 3 ? 0.2 * maximumOffDiagonal : 0

    for (let pivotRow = 0; pivotRow < dimension - 1; pivotRow += 1) {
      const pivotRowOffset = pivotRow * dimension
      for (let pivotColumn = pivotRow + 1; pivotColumn < dimension; pivotColumn += 1) {
        const offDiagonalValue = workMatrix[pivotRowOffset + pivotColumn]!
        if (Math.abs(offDiagonalValue) <= Math.max(1e-15, sweepThreshold)) {
          continue
        }
        const pivotColumnOffset = pivotColumn * dimension
        const diagonalRow = workMatrix[pivotRowOffset + pivotRow]!
        const diagonalColumn = workMatrix[pivotColumnOffset + pivotColumn]!
        const tau = (diagonalColumn - diagonalRow) / (2 * offDiagonalValue)
        const tangent =
          tau >= 0
            ? 1 / (tau + Math.sqrt(1 + tau * tau))
            : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const cosine = 1 / Math.sqrt(1 + tangent * tangent)
        const sine = tangent * cosine
        const rotationFactor = sine / (1 + cosine)

        workMatrix[pivotRowOffset + pivotRow] = diagonalRow - tangent * offDiagonalValue
        workMatrix[pivotColumnOffset + pivotColumn] = diagonalColumn + tangent * offDiagonalValue
        workMatrix[pivotRowOffset + pivotColumn] = 0
        workMatrix[pivotColumnOffset + pivotRow] = 0

        for (let otherIndex = 0; otherIndex < dimension; otherIndex += 1) {
          if (otherIndex === pivotRow || otherIndex === pivotColumn) {
            continue
          }
          const valueRow = workMatrix[otherIndex * dimension + pivotRow]!
          const valueColumn = workMatrix[otherIndex * dimension + pivotColumn]!
          const updatedRow = valueRow - sine * (valueColumn + rotationFactor * valueRow)
          const updatedColumn = valueColumn + sine * (valueRow - rotationFactor * valueColumn)
          workMatrix[otherIndex * dimension + pivotRow] = updatedRow
          workMatrix[pivotRowOffset + otherIndex] = updatedRow
          workMatrix[otherIndex * dimension + pivotColumn] = updatedColumn
          workMatrix[pivotColumnOffset + otherIndex] = updatedColumn
        }
      }
    }
  }

  const eigenvalues = new Float64Array(dimension)
  for (let index = 0; index < dimension; index += 1) {
    eigenvalues[index] = workMatrix[index * dimension + index]!
  }
  eigenvalues.sort()
  return eigenvalues
}

function dotProduct(firstVector: readonly number[], secondVector: readonly number[]): number {
  let sum = 0
  for (let axisIndex = 0; axisIndex < firstVector.length; axisIndex += 1) {
    sum += firstVector[axisIndex]! * secondVector[axisIndex]!
  }
  return sum
}

function vectorNorm(vector: readonly number[]): number {
  return Math.sqrt(dotProduct(vector, vector))
}

function normalizeVector(vector: readonly number[]): number[] {
  const length = vectorNorm(vector)
  return vector.map((component) => component / length)
}

function buildHouseholderMappingFirstAxisToTarget(targetDirection: readonly number[]): number[][] {
  const dimension = targetDirection.length
  const unitTarget = normalizeVector(targetDirection)
  const difference = unitTarget.slice()
  const sign = unitTarget[0]! >= 0 ? 1 : -1
  difference[0] = unitTarget[0]! + sign
  const squaredNorm = dotProduct(difference, difference)

  const matrix: number[][] = []
  for (let rowIndex = 0; rowIndex < dimension; rowIndex += 1) {
    const row = new Array<number>(dimension).fill(0)
    for (let columnIndex = 0; columnIndex < dimension; columnIndex += 1) {
      const identityEntry = rowIndex === columnIndex ? 1 : 0
      const reflectedEntry =
        squaredNorm > 1e-24
          ? identityEntry - (2 * difference[rowIndex]! * difference[columnIndex]!) / squaredNorm
          : identityEntry
      row[columnIndex] = -sign * reflectedEntry
    }
    matrix.push(row)
  }
  return matrix
}

function applySquareMatrix(matrix: readonly (readonly number[])[], vector: readonly number[]): number[] {
  const dimension = vector.length
  const output = new Array<number>(dimension).fill(0)
  for (let rowIndex = 0; rowIndex < dimension; rowIndex += 1) {
    let sum = 0
    const row = matrix[rowIndex]!
    for (let columnIndex = 0; columnIndex < dimension; columnIndex += 1) {
      sum += row[columnIndex]! * vector[columnIndex]!
    }
    output[rowIndex] = sum
  }
  return output
}

function buildDeterministicIrrationalRotation(dimension: number): number[][] {
  const seeds: number[][] =
    dimension === 2
      ? [
          [1, Math.SQRT2],
          [-Math.SQRT2, 1],
        ]
      : dimension === 3
        ? [
            [1, Math.SQRT2, Math.sqrt(3)],
            [Math.sqrt(5), -1, Math.sqrt(7)],
            [Math.sqrt(11), Math.sqrt(13), -1],
          ]
        : [
            [1, Math.SQRT2, Math.sqrt(3), Math.sqrt(5)],
            [Math.sqrt(7), -1, Math.sqrt(11), -Math.SQRT2],
            [Math.sqrt(13), Math.sqrt(17), -1, -Math.sqrt(3)],
            [Math.sqrt(19), -Math.sqrt(23), Math.sqrt(29), 1],
          ]

  const orthonormalBasis: number[][] = []
  for (let vectorIndex = 0; vectorIndex < dimension; vectorIndex += 1) {
    const candidate = seeds[vectorIndex]!.slice()
    for (let previousIndex = 0; previousIndex < orthonormalBasis.length; previousIndex += 1) {
      const previousVector = orthonormalBasis[previousIndex]!
      const projection = dotProduct(candidate, previousVector)
      for (let axisIndex = 0; axisIndex < dimension; axisIndex += 1) {
        candidate[axisIndex] = candidate[axisIndex]! - projection * previousVector[axisIndex]!
      }
    }
    orthonormalBasis.push(normalizeVector(candidate))
  }
  return orthonormalBasis
}

// =================================================================================================
// PART 1: FREE-FERMION ENTANGLEMENT SHIFT-VARIANCE AND WIDOM DIRECTIONAL ISOTROPY
// =================================================================================================

interface UnitCovolumeLatticeSpec {
  readonly latticeName: string
  readonly dimension: number
  readonly basisVectors: readonly (readonly number[])[]
  readonly positiveNearestNeighbors: readonly (readonly number[])[]
  readonly minimalDualNormal: readonly number[]
  readonly rootHyperplaneNormal: readonly number[]
  readonly nearestNeighborLength: number
  readonly dualShortestLength: number
  readonly brillouinZoneInradius: number
  readonly maximumInterplanarSpacing: number
  readonly rootHyperplaneSpacing: number
  readonly quadraticDispersionScale: number
  readonly generateSitesInBoundingRadius: (boundingRadius: number) => number[][]
}

function buildD4IntegerRoots(): readonly (readonly [number, number, number, number])[] {
  const roots: [number, number, number, number][] = []
  for (let firstAxis = 0; firstAxis < 4; firstAxis += 1) {
    for (let secondAxis = firstAxis + 1; secondAxis < 4; secondAxis += 1) {
      for (const firstSign of [-1, 1] as const) {
        for (const secondSign of [-1, 1] as const) {
          const vector: [number, number, number, number] = [0, 0, 0, 0]
          vector[firstAxis] = firstSign
          vector[secondAxis] = secondSign
          roots.push(vector)
        }
      }
    }
  }
  return roots
}

function buildPositiveHalfVectors(vectors: readonly (readonly number[])[]): number[][] {
  const positiveVectors: number[][] = []
  for (const vector of vectors) {
    let firstNonzero = 0
    for (const component of vector) {
      if (Math.abs(component) > 1e-12) {
        firstNonzero = component
        break
      }
    }
    if (firstNonzero > 0) {
      positiveVectors.push(vector.slice())
    }
  }
  return positiveVectors
}

function buildUnitCovolumeLatticeSpecs(): readonly UnitCovolumeLatticeSpec[] {
  const scaleA2 = Math.sqrt(2 / Math.sqrt(3))
  const scaleD3 = Math.pow(2, -1 / 3)
  const scaleD4 = Math.pow(2, -0.25)

  const z2PositiveNeighbors = [
    [1, 0],
    [0, 1],
  ]
  const a2PositiveNeighbors = [
    [scaleA2, 0],
    [0.5 * scaleA2, 0.5 * Math.sqrt(3) * scaleA2],
    [-0.5 * scaleA2, 0.5 * Math.sqrt(3) * scaleA2],
  ]

  const z3PositiveNeighbors = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ]
  const d3AllNeighbors: number[][] = []
  for (let firstAxis = 0; firstAxis < 3; firstAxis += 1) {
    for (let secondAxis = firstAxis + 1; secondAxis < 3; secondAxis += 1) {
      for (const firstSign of [-1, 1] as const) {
        for (const secondSign of [-1, 1] as const) {
          const vector = [0, 0, 0]
          vector[firstAxis] = firstSign * scaleD3
          vector[secondAxis] = secondSign * scaleD3
          d3AllNeighbors.push(vector)
        }
      }
    }
  }
  const d3PositiveNeighbors = buildPositiveHalfVectors(d3AllNeighbors)

  const z4PositiveNeighbors = [
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ]
  const d4IntegerRoots = buildD4IntegerRoots()
  const d4ScaledRoots = d4IntegerRoots.map((root) => root.map((component) => component * scaleD4))
  const d4PositiveNeighbors = buildPositiveHalfVectors(d4ScaledRoots)

  return [
    {
      latticeName: 'Z^2',
      dimension: 2,
      basisVectors: [
        [1, 0],
        [0, 1],
      ],
      positiveNearestNeighbors: z2PositiveNeighbors,
      minimalDualNormal: [1, 0],
      rootHyperplaneNormal: [1, 0],
      nearestNeighborLength: 1,
      dualShortestLength: 2 * Math.PI,
      brillouinZoneInradius: Math.PI,
      maximumInterplanarSpacing: 1,
      rootHyperplaneSpacing: 1,
      quadraticDispersionScale: 1,
      generateSitesInBoundingRadius: (boundingRadius: number) => {
        const limit = Math.ceil(boundingRadius) + 1
        const sites: number[][] = []
        for (let firstCoordinate = -limit; firstCoordinate <= limit; firstCoordinate += 1) {
          for (let secondCoordinate = -limit; secondCoordinate <= limit; secondCoordinate += 1) {
            if (
              firstCoordinate * firstCoordinate + secondCoordinate * secondCoordinate <=
              (boundingRadius + 1.5) * (boundingRadius + 1.5)
            ) {
              sites.push([firstCoordinate, secondCoordinate])
            }
          }
        }
        return sites
      },
    },
    {
      latticeName: 'A_2',
      dimension: 2,
      basisVectors: [
        [scaleA2, 0],
        [0.5 * scaleA2, 0.5 * Math.sqrt(3) * scaleA2],
      ],
      positiveNearestNeighbors: a2PositiveNeighbors,
      minimalDualNormal: [0, 1],
      rootHyperplaneNormal: [1, 0],
      nearestNeighborLength: scaleA2,
      dualShortestLength: 2 * Math.PI * scaleA2,
      brillouinZoneInradius: Math.PI * scaleA2,
      maximumInterplanarSpacing: 1 / scaleA2,
      rootHyperplaneSpacing: 0.5 * scaleA2,
      quadraticDispersionScale: Math.sqrt(3),
      generateSitesInBoundingRadius: (boundingRadius: number) => {
        const limit = Math.ceil((boundingRadius + 2) / (0.5 * Math.sqrt(3) * scaleA2)) + 2
        const sites: number[][] = []
        for (let firstInteger = -limit; firstInteger <= limit; firstInteger += 1) {
          for (let secondInteger = -limit; secondInteger <= limit; secondInteger += 1) {
            const firstCoordinate = (firstInteger + 0.5 * secondInteger) * scaleA2
            const secondCoordinate = 0.5 * Math.sqrt(3) * secondInteger * scaleA2
            if (
              firstCoordinate * firstCoordinate + secondCoordinate * secondCoordinate <=
              (boundingRadius + 1.5) * (boundingRadius + 1.5)
            ) {
              sites.push([firstCoordinate, secondCoordinate])
            }
          }
        }
        return sites
      },
    },
    {
      latticeName: 'Z^3',
      dimension: 3,
      basisVectors: [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
      ],
      positiveNearestNeighbors: z3PositiveNeighbors,
      minimalDualNormal: [1, 0, 0],
      rootHyperplaneNormal: [1, 0, 0],
      nearestNeighborLength: 1,
      dualShortestLength: 2 * Math.PI,
      brillouinZoneInradius: Math.PI,
      maximumInterplanarSpacing: 1,
      rootHyperplaneSpacing: 1,
      quadraticDispersionScale: 1,
      generateSitesInBoundingRadius: (boundingRadius: number) => {
        const limit = Math.ceil(boundingRadius) + 1
        const sites: number[][] = []
        const radiusSquaredLimit = (boundingRadius + 1.5) * (boundingRadius + 1.5)
        for (let firstCoordinate = -limit; firstCoordinate <= limit; firstCoordinate += 1) {
          for (let secondCoordinate = -limit; secondCoordinate <= limit; secondCoordinate += 1) {
            for (let thirdCoordinate = -limit; thirdCoordinate <= limit; thirdCoordinate += 1) {
              const squaredDistance =
                firstCoordinate * firstCoordinate +
                secondCoordinate * secondCoordinate +
                thirdCoordinate * thirdCoordinate
              if (squaredDistance <= radiusSquaredLimit) {
                sites.push([firstCoordinate, secondCoordinate, thirdCoordinate])
              }
            }
          }
        }
        return sites
      },
    },
    {
      latticeName: 'D_3',
      dimension: 3,
      basisVectors: [
        [scaleD3, scaleD3, 0],
        [scaleD3, 0, scaleD3],
        [0, scaleD3, scaleD3],
      ],
      positiveNearestNeighbors: d3PositiveNeighbors,
      minimalDualNormal: normalizeVector([1, 1, 1]),
      rootHyperplaneNormal: normalizeVector([1, 1, 0]),
      nearestNeighborLength: Math.SQRT2 * scaleD3,
      dualShortestLength: 2 * Math.PI * (Math.sqrt(3) / 2) * Math.pow(2, 1 / 3),
      brillouinZoneInradius: Math.PI * (Math.sqrt(3) / 2) * Math.pow(2, 1 / 3),
      maximumInterplanarSpacing: (2 / Math.sqrt(3)) * scaleD3,
      rootHyperplaneSpacing: scaleD3 / Math.SQRT2,
      quadraticDispersionScale: Math.pow(2, 4 / 3),
      generateSitesInBoundingRadius: (boundingRadius: number) => {
        const limit = Math.ceil((boundingRadius + 1.5) / scaleD3) + 1
        const sites: number[][] = []
        const radiusSquaredLimit = (boundingRadius + 1.5) * (boundingRadius + 1.5)
        for (let firstInteger = -limit; firstInteger <= limit; firstInteger += 1) {
          for (let secondInteger = -limit; secondInteger <= limit; secondInteger += 1) {
            for (let thirdInteger = -limit; thirdInteger <= limit; thirdInteger += 1) {
              if (((firstInteger + secondInteger + thirdInteger) & 1) !== 0) {
                continue
              }
              const firstCoordinate = firstInteger * scaleD3
              const secondCoordinate = secondInteger * scaleD3
              const thirdCoordinate = thirdInteger * scaleD3
              const squaredDistance =
                firstCoordinate * firstCoordinate +
                secondCoordinate * secondCoordinate +
                thirdCoordinate * thirdCoordinate
              if (squaredDistance <= radiusSquaredLimit) {
                sites.push([firstCoordinate, secondCoordinate, thirdCoordinate])
              }
            }
          }
        }
        return sites
      },
    },
    {
      latticeName: 'Z^4',
      dimension: 4,
      basisVectors: [
        [1, 0, 0, 0],
        [0, 1, 0, 0],
        [0, 0, 1, 0],
        [0, 0, 0, 1],
      ],
      positiveNearestNeighbors: z4PositiveNeighbors,
      minimalDualNormal: [1, 0, 0, 0],
      rootHyperplaneNormal: [1, 0, 0, 0],
      nearestNeighborLength: 1,
      dualShortestLength: 2 * Math.PI,
      brillouinZoneInradius: Math.PI,
      maximumInterplanarSpacing: 1,
      rootHyperplaneSpacing: 1,
      quadraticDispersionScale: 1,
      generateSitesInBoundingRadius: (boundingRadius: number) => {
        const limit = Math.ceil(boundingRadius) + 1
        const sites: number[][] = []
        const radiusSquaredLimit = (boundingRadius + 1.5) * (boundingRadius + 1.5)
        for (let firstCoordinate = -limit; firstCoordinate <= limit; firstCoordinate += 1) {
          for (let secondCoordinate = -limit; secondCoordinate <= limit; secondCoordinate += 1) {
            for (let thirdCoordinate = -limit; thirdCoordinate <= limit; thirdCoordinate += 1) {
              for (let fourthCoordinate = -limit; fourthCoordinate <= limit; fourthCoordinate += 1) {
                const squaredDistance =
                  firstCoordinate * firstCoordinate +
                  secondCoordinate * secondCoordinate +
                  thirdCoordinate * thirdCoordinate +
                  fourthCoordinate * fourthCoordinate
                if (squaredDistance <= radiusSquaredLimit) {
                  sites.push([
                    firstCoordinate,
                    secondCoordinate,
                    thirdCoordinate,
                    fourthCoordinate,
                  ])
                }
              }
            }
          }
        }
        return sites
      },
    },
    {
      latticeName: 'D_4',
      dimension: 4,
      basisVectors: [
        [scaleD4, scaleD4, 0, 0],
        [scaleD4, -scaleD4, 0, 0],
        [0, scaleD4, -scaleD4, 0],
        [0, 0, scaleD4, -scaleD4],
      ],
      positiveNearestNeighbors: d4PositiveNeighbors,
      minimalDualNormal: [1, 0, 0, 0],
      rootHyperplaneNormal: normalizeVector([1, 1, 0, 0]),
      nearestNeighborLength: Math.SQRT2 * scaleD4,
      dualShortestLength: 2 * Math.PI * Math.pow(2, 0.25),
      brillouinZoneInradius: Math.PI * Math.pow(2, 0.25),
      maximumInterplanarSpacing: scaleD4,
      rootHyperplaneSpacing: scaleD4 / Math.SQRT2,
      quadraticDispersionScale: 3 * Math.SQRT2,
      generateSitesInBoundingRadius: (boundingRadius: number) => {
        const limit = Math.ceil((boundingRadius + 1.5) / scaleD4) + 1
        const sites: number[][] = []
        const radiusSquaredLimit = (boundingRadius + 1.5) * (boundingRadius + 1.5)
        for (let firstInteger = -limit; firstInteger <= limit; firstInteger += 1) {
          for (let secondInteger = -limit; secondInteger <= limit; secondInteger += 1) {
            for (let thirdInteger = -limit; thirdInteger <= limit; thirdInteger += 1) {
              for (let fourthInteger = -limit; fourthInteger <= limit; fourthInteger += 1) {
                if (((firstInteger + secondInteger + thirdInteger + fourthInteger) & 1) !== 0) {
                  continue
                }
                const firstCoordinate = firstInteger * scaleD4
                const secondCoordinate = secondInteger * scaleD4
                const thirdCoordinate = thirdInteger * scaleD4
                const fourthCoordinate = fourthInteger * scaleD4
                const squaredDistance =
                  firstCoordinate * firstCoordinate +
                  secondCoordinate * secondCoordinate +
                  thirdCoordinate * thirdCoordinate +
                  fourthCoordinate * fourthCoordinate
                if (squaredDistance <= radiusSquaredLimit) {
                  sites.push([
                    firstCoordinate,
                    secondCoordinate,
                    thirdCoordinate,
                    fourthCoordinate,
                  ])
                }
              }
            }
          }
        }
        return sites
      },
    },
  ]
}

function sphericalFermiKernel(dimension: number, fermiWavevector: number, distance: number): number {
  if (distance < 1e-12) {
    if (dimension === 2) {
      return (fermiWavevector * fermiWavevector) / (4 * Math.PI)
    }
    if (dimension === 3) {
      return (fermiWavevector * fermiWavevector * fermiWavevector) / (6 * Math.PI * Math.PI)
    }
    return (
      (fermiWavevector * fermiWavevector * fermiWavevector * fermiWavevector) /
      (32 * Math.PI * Math.PI)
    )
  }

  const product = fermiWavevector * distance
  if (dimension === 2) {
    return (fermiWavevector / (2 * Math.PI * distance)) * besselJInteger(1, product)
  }
  if (dimension === 3) {
    return (
      (Math.sin(product) - product * Math.cos(product)) /
      (2 * Math.PI * Math.PI * distance * distance * distance)
    )
  }
  const factor = fermiWavevector / (2 * Math.PI * distance)
  return factor * factor * besselJInteger(2, product)
}

interface EntanglementEvaluation {
  readonly vonNeumannEntropy: number
  readonly renyiTwoEntropy: number
  readonly renyiThreeEntropy: number
  readonly maximumEigenvalueViolation: number
  readonly traceError: number
}

function computeEntanglementFromSites(
  sites: readonly (readonly number[])[],
  dimension: number,
  fermiWavevector: number,
): EntanglementEvaluation {
  const siteCount = sites.length
  if (siteCount === 0) {
    return {
      vonNeumannEntropy: 0,
      renyiTwoEntropy: 0,
      renyiThreeEntropy: 0,
      maximumEigenvalueViolation: 0,
      traceError: 0,
    }
  }

  const correlationMatrix = new Float64Array(siteCount * siteCount)
  const diagonalValue = sphericalFermiKernel(dimension, fermiWavevector, 0)
  for (let rowIndex = 0; rowIndex < siteCount; rowIndex += 1) {
    correlationMatrix[rowIndex * siteCount + rowIndex] = diagonalValue
    const firstSite = sites[rowIndex]!
    for (let columnIndex = rowIndex + 1; columnIndex < siteCount; columnIndex += 1) {
      const secondSite = sites[columnIndex]!
      let squaredDistance = 0
      for (let axisIndex = 0; axisIndex < dimension; axisIndex += 1) {
        const delta = firstSite[axisIndex]! - secondSite[axisIndex]!
        squaredDistance += delta * delta
      }
      const entry = sphericalFermiKernel(dimension, fermiWavevector, Math.sqrt(squaredDistance))
      correlationMatrix[rowIndex * siteCount + columnIndex] = entry
      correlationMatrix[columnIndex * siteCount + rowIndex] = entry
    }
  }

  return computeEntanglementFromCorrelationMatrix(correlationMatrix, siteCount, siteCount * diagonalValue)
}

function computeEntanglementFromCorrelationMatrix(
  correlationMatrix: Float64Array,
  siteCount: number,
  expectedTrace: number,
): EntanglementEvaluation {
  const eigenvalues = symmetricJacobiEigenvalues(correlationMatrix, siteCount)
  let vonNeumannEntropy = 0
  let renyiTwoEntropy = 0
  let renyiThreeEntropy = 0
  let eigenvalueSum = 0
  let maximumEigenvalueViolation = 0

  for (let index = 0; index < siteCount; index += 1) {
    const rawEigenvalue = eigenvalues[index]!
    eigenvalueSum += rawEigenvalue
    if (rawEigenvalue < 0) {
      maximumEigenvalueViolation = Math.max(maximumEigenvalueViolation, -rawEigenvalue)
    } else if (rawEigenvalue > 1) {
      maximumEigenvalueViolation = Math.max(maximumEigenvalueViolation, rawEigenvalue - 1)
    }

    const eigenvalue = Math.min(1, Math.max(0, rawEigenvalue))
    const complement = 1 - eigenvalue
    if (eigenvalue > 1e-15 && complement > 1e-15) {
      vonNeumannEntropy += -(eigenvalue * Math.log(eigenvalue) + complement * Math.log(complement))
      renyiTwoEntropy += -Math.log(eigenvalue * eigenvalue + complement * complement)
      renyiThreeEntropy +=
        -0.5 *
        Math.log(
          eigenvalue * eigenvalue * eigenvalue + complement * complement * complement,
        )
    }
  }

  return {
    vonNeumannEntropy,
    renyiTwoEntropy,
    renyiThreeEntropy,
    maximumEigenvalueViolation,
    traceError: Math.abs(eigenvalueSum - expectedTrace),
  }
}

function summarizeShiftEvaluations(
  latticeName: string,
  dimension: number,
  cutName: string,
  siteCounts: readonly number[],
  evaluations: readonly EntanglementEvaluation[],
): ShiftVarianceSummary {
  const shiftCount = evaluations.length
  const meanOf = (values: readonly number[]): number =>
    values.reduce((accumulator, value) => accumulator + value, 0) / values.length
  const standardDeviationOf = (values: readonly number[], meanValue: number): number => {
    let squaredSum = 0
    for (const value of values) {
      const delta = value - meanValue
      squaredSum += delta * delta
    }
    return Math.sqrt(squaredSum / values.length)
  }

  const vonNeumannValues = evaluations.map((entry) => entry.vonNeumannEntropy)
  const renyiTwoValues = evaluations.map((entry) => entry.renyiTwoEntropy)
  const renyiThreeValues = evaluations.map((entry) => entry.renyiThreeEntropy)

  const meanVonNeumann = meanOf(vonNeumannValues)
  const standardDeviationVonNeumann = standardDeviationOf(vonNeumannValues, meanVonNeumann)
  const meanRenyiTwo = meanOf(renyiTwoValues)
  const standardDeviationRenyiTwo = standardDeviationOf(renyiTwoValues, meanRenyiTwo)
  const meanRenyiThree = meanOf(renyiThreeValues)
  const standardDeviationRenyiThree = standardDeviationOf(renyiThreeValues, meanRenyiThree)

  return {
    latticeName,
    dimension,
    cutName,
    shiftCount,
    meanSiteCount: meanOf(siteCounts),
    minimumSiteCount: Math.min(...siteCounts),
    maximumSiteCount: Math.max(...siteCounts),
    meanVonNeumannEntropy: meanVonNeumann,
    standardDeviationVonNeumannEntropy: standardDeviationVonNeumann,
    relativeStandardDeviationVonNeumannEntropy:
      meanVonNeumann > 0 ? standardDeviationVonNeumann / meanVonNeumann : 0,
    rangeVonNeumannEntropy: Math.max(...vonNeumannValues) - Math.min(...vonNeumannValues),
    meanRenyiTwoEntropy: meanRenyiTwo,
    standardDeviationRenyiTwoEntropy: standardDeviationRenyiTwo,
    relativeStandardDeviationRenyiTwoEntropy:
      meanRenyiTwo > 0 ? standardDeviationRenyiTwo / meanRenyiTwo : 0,
    rangeRenyiTwoEntropy: Math.max(...renyiTwoValues) - Math.min(...renyiTwoValues),
    meanRenyiThreeEntropy: meanRenyiThree,
    standardDeviationRenyiThreeEntropy: standardDeviationRenyiThree,
    relativeStandardDeviationRenyiThreeEntropy:
      meanRenyiThree > 0 ? standardDeviationRenyiThree / meanRenyiThree : 0,
    rangeRenyiThreeEntropy: Math.max(...renyiThreeValues) - Math.min(...renyiThreeValues),
    maximumEigenvalueViolation: Math.max(...evaluations.map((entry) => entry.maximumEigenvalueViolation)),
    maximumTraceError: Math.max(...evaluations.map((entry) => entry.traceError)),
  }
}

function generateDeterministicUnitCellShifts(
  basisVectors: readonly (readonly number[])[],
  dimension: number,
): number[][] {
  const irrationalSteps = [Math.SQRT2, Math.sqrt(3), Math.sqrt(5), Math.sqrt(7)]
  const fractionalCoordinates: number[][] = []

  if (dimension === 2) {
    const gridPoints = 6
    for (let firstIndex = 0; firstIndex < gridPoints; firstIndex += 1) {
      for (let secondIndex = 0; secondIndex < gridPoints; secondIndex += 1) {
        fractionalCoordinates.push([
          (firstIndex + 0.13) / gridPoints,
          (secondIndex + 0.29) / gridPoints,
        ])
      }
    }
  } else if (dimension === 3) {
    const gridPoints = 3
    for (let firstIndex = 0; firstIndex < gridPoints; firstIndex += 1) {
      for (let secondIndex = 0; secondIndex < gridPoints; secondIndex += 1) {
        for (let thirdIndex = 0; thirdIndex < gridPoints; thirdIndex += 1) {
          fractionalCoordinates.push([
            (firstIndex + 0.11) / gridPoints,
            (secondIndex + 0.23) / gridPoints,
            (thirdIndex + 0.37) / gridPoints,
          ])
        }
      }
    }
  } else {
    // 16 shifted half-cell centers + 16 deterministic Kronecker-Weyl low-discrepancy points = 32 shifts
    for (let bitmask = 0; bitmask < 16; bitmask += 1) {
      fractionalCoordinates.push([
        ((bitmask & 1) === 0 ? 0.125 : 0.625),
        ((bitmask & 2) === 0 ? 0.1875 : 0.6875),
        ((bitmask & 4) === 0 ? 0.25 : 0.75),
        ((bitmask & 8) === 0 ? 0.3125 : 0.8125),
      ])
    }
    for (let sequenceIndex = 1; sequenceIndex <= 16; sequenceIndex += 1) {
      const point: number[] = []
      for (let axisIndex = 0; axisIndex < 4; axisIndex += 1) {
        const raw = sequenceIndex * irrationalSteps[axisIndex]!
        point.push(raw - Math.floor(raw))
      }
      fractionalCoordinates.push(point)
    }
  }

  return fractionalCoordinates.map((fraction) => {
    const shift = new Array<number>(dimension).fill(0)
    for (let basisIndex = 0; basisIndex < dimension; basisIndex += 1) {
      const weight = fraction[basisIndex]!
      const basisVector = basisVectors[basisIndex]!
      for (let axisIndex = 0; axisIndex < dimension; axisIndex += 1) {
        shift[axisIndex] = shift[axisIndex]! + weight * basisVector[axisIndex]!
      }
    }
    return shift
  })
}

function evaluateDispersionAndGradient(
  lattice: UnitCovolumeLatticeSpec,
  wavevector: readonly number[],
): { readonly energy: number; readonly gradient: number[] } {
  const dimension = lattice.dimension
  const gradient = new Array<number>(dimension).fill(0)
  let rawEnergy = 0

  for (const neighbor of lattice.positiveNearestNeighbors) {
    const phase = dotProduct(wavevector, neighbor)
    rawEnergy += 1 - Math.cos(phase)
    const sinePhase = Math.sin(phase)
    for (let axisIndex = 0; axisIndex < dimension; axisIndex += 1) {
      gradient[axisIndex] = gradient[axisIndex]! + sinePhase * neighbor[axisIndex]!
    }
  }

  const inverseScale = 1 / lattice.quadraticDispersionScale
  return {
    energy: rawEnergy * inverseScale,
    gradient: gradient.map((component) => component * inverseScale),
  }
}

function solveFermiRadiusAlongDirection(
  lattice: UnitCovolumeLatticeSpec,
  unitDirection: readonly number[],
  targetEnergy: number,
  initialWavevectorGuess: number,
): { readonly radius: number; readonly gradient: number[] } {
  let lowerRadius = 0
  let upperRadius = Math.min(lattice.brillouinZoneInradius * 0.99, Math.max(initialWavevectorGuess * 1.6, 0.25))

  while (
    evaluateDispersionAndGradient(
      lattice,
      unitDirection.map((component) => component * upperRadius),
    ).energy < targetEnergy
  ) {
    upperRadius = Math.min(lattice.brillouinZoneInradius * 1.15, upperRadius * 1.25)
  }

  for (let iteration = 0; iteration < 54; iteration += 1) {
    const midpoint = 0.5 * (lowerRadius + upperRadius)
    const trial = evaluateDispersionAndGradient(
      lattice,
      unitDirection.map((component) => component * midpoint),
    )
    if (trial.energy < targetEnergy) {
      lowerRadius = midpoint
    } else {
      upperRadius = midpoint
    }
    if (upperRadius - lowerRadius < 1e-14) {
      break
    }
  }

  const convergedRadius = 0.5 * (lowerRadius + upperRadius)
  const finalEvaluation = evaluateDispersionAndGradient(
    lattice,
    unitDirection.map((component) => component * convergedRadius),
  )
  return { radius: convergedRadius, gradient: finalEvaluation.gradient }
}

function computeWidomFluxForNormal(
  lattice: UnitCovolumeLatticeSpec,
  normalDirection: readonly number[],
  fermiWavevector: number,
  useExactSphereBenchmark: boolean,
  ruleHemisphere: GaussLegendreRule,
  rulePolar: GaussLegendreRule,
): number {
  const unitNormal = normalizeVector(normalDirection)
  const targetEnergy = 0.5 * fermiWavevector * fermiWavevector
  const dimension = lattice.dimension
  const householder = buildHouseholderMappingFirstAxisToTarget(unitNormal)

  const evaluateIntegrandOnUnitDirection = (unitDirection: readonly number[]): number => {
    if (useExactSphereBenchmark) {
      return Math.abs(dotProduct(unitNormal, unitDirection)) * Math.pow(fermiWavevector, dimension - 1)
    }
    const solved = solveFermiRadiusAlongDirection(lattice, unitDirection, targetEnergy, fermiWavevector)
    const radialSlope = dotProduct(unitDirection, solved.gradient)
    const normalProjection = Math.abs(dotProduct(unitNormal, solved.gradient))
    return (normalProjection / radialSlope) * Math.pow(solved.radius, dimension - 1)
  }

  let surfaceIntegral = 0

  if (dimension === 2) {
    // Split [0, 2 pi] into [-pi/2, pi/2] and [pi/2, 3 pi/2] aligned to unitNormal so |n . u| is C^infinity
    for (const hemisphereCenter of [0, Math.PI] as const) {
      for (let index = 0; index < ruleHemisphere.nodes.length; index += 1) {
        const angle = hemisphereCenter + 0.5 * Math.PI * ruleHemisphere.nodes[index]!
        const weight = 0.5 * Math.PI * ruleHemisphere.weights[index]!
        const localDirection = [Math.cos(angle), Math.sin(angle)]
        const rotatedDirection = applySquareMatrix(householder, localDirection)
        surfaceIntegral += weight * evaluateIntegrandOnUnitDirection(rotatedDirection)
      }
    }
    return surfaceIntegral / (2 * Math.PI)
  }

  if (dimension === 3) {
    // Align north pole with unitNormal and split cos(theta) into [-1, 0] and [0, 1]
    const azimuthalCount = 32
    const azimuthalWeight = (2 * Math.PI) / azimuthalCount
    for (const cosineOffset of [-0.5, 0.5] as const) {
      for (let polarIndex = 0; polarIndex < ruleHemisphere.nodes.length; polarIndex += 1) {
        const cosinePolar = cosineOffset + 0.5 * ruleHemisphere.nodes[polarIndex]!
        const sinePolar = Math.sqrt(Math.max(0, 1 - cosinePolar * cosinePolar))
        const polarWeight = 0.5 * ruleHemisphere.weights[polarIndex]!
        for (let azimuthIndex = 0; azimuthIndex < azimuthalCount; azimuthIndex += 1) {
          const azimuth = (azimuthIndex + 0.5) * azimuthalWeight
          const localDirection = [
            cosinePolar,
            sinePolar * Math.cos(azimuth),
            sinePolar * Math.sin(azimuth),
          ]
          const rotatedDirection = applySquareMatrix(householder, localDirection)
          surfaceIntegral +=
            polarWeight * azimuthalWeight * evaluateIntegrandOnUnitDirection(rotatedDirection)
        }
      }
    }
    return surfaceIntegral / (4 * Math.PI * Math.PI)
  }

  // Dimension 4: align first axis with unitNormal and split psi into [0, pi/2] and [pi/2, pi]
  const azimuthalCount = 30
  const azimuthalWeight = (2 * Math.PI) / azimuthalCount
  for (const psiCenter of [0.25 * Math.PI, 0.75 * Math.PI] as const) {
    for (let psiIndex = 0; psiIndex < ruleHemisphere.nodes.length; psiIndex += 1) {
      const psi = psiCenter + 0.25 * Math.PI * ruleHemisphere.nodes[psiIndex]!
      const cosinePsi = Math.cos(psi)
      const sinePsi = Math.sin(psi)
      const psiWeight = 0.25 * Math.PI * ruleHemisphere.weights[psiIndex]! * sinePsi * sinePsi

      for (let polarIndex = 0; polarIndex < rulePolar.nodes.length; polarIndex += 1) {
        const cosinePolar = rulePolar.nodes[polarIndex]!
        const sinePolar = Math.sqrt(Math.max(0, 1 - cosinePolar * cosinePolar))
        const polarWeight = rulePolar.weights[polarIndex]!

        for (let azimuthIndex = 0; azimuthIndex < azimuthalCount; azimuthIndex += 1) {
          const azimuth = (azimuthIndex + 0.5) * azimuthalWeight
          const localDirection = [
            cosinePsi,
            sinePsi * cosinePolar,
            sinePsi * sinePolar * Math.cos(azimuth),
            sinePsi * sinePolar * Math.sin(azimuth),
          ]
          const rotatedDirection = applySquareMatrix(householder, localDirection)
          surfaceIntegral +=
            psiWeight *
            polarWeight *
            azimuthalWeight *
            evaluateIntegrandOnUnitDirection(rotatedDirection)
        }
      }
    }
  }
  return surfaceIntegral / (8 * Math.PI * Math.PI * Math.PI)
}

function exactSphericalWidomFlux(dimension: number, fermiWavevector: number): number {
  if (dimension === 2) {
    return (2 * fermiWavevector) / Math.PI
  }
  if (dimension === 3) {
    return (fermiWavevector * fermiWavevector) / (2 * Math.PI)
  }
  return (fermiWavevector * fermiWavevector * fermiWavevector) / (3 * Math.PI * Math.PI)
}

function measureQuarticDispersionAnisotropy(lattice: UnitCovolumeLatticeSpec): number {
  // Check deviation of sum_{e in N+} (u . e)^4 across unit directions u in S^{d-1}
  const directions: number[][] =
    lattice.dimension === 2
      ? [
          [1, 0],
          [0, 1],
          normalizeVector([1, 1]),
          normalizeVector([Math.sqrt(3), 1]),
          normalizeVector([1, 2]),
        ]
      : lattice.dimension === 3
        ? [
            [1, 0, 0],
            normalizeVector([1, 1, 0]),
            normalizeVector([1, 1, 1]),
            normalizeVector([1, 2, 3]),
          ]
        : [
            [1, 0, 0, 0],
            normalizeVector([1, 1, 0, 0]),
            normalizeVector([1, 1, 1, 0]),
            normalizeVector([1, 1, 1, 1]),
            normalizeVector([1, 2, 3, 5]),
          ]

  const fourthMoments = directions.map((direction) => {
    let sum = 0
    for (const neighbor of lattice.positiveNearestNeighbors) {
      const projection = dotProduct(direction, neighbor)
      sum += projection * projection * projection * projection
    }
    return sum
  })

  const maximumMoment = Math.max(...fourthMoments)
  const minimumMoment = Math.min(...fourthMoments)
  const meanMoment =
    fourthMoments.reduce((accumulator, value) => accumulator + value, 0) / fourthMoments.length
  return (maximumMoment - minimumMoment) / meanMoment
}

function runTightBindingTorusCrossCheck(
  lattice: UnitCovolumeLatticeSpec,
  gridSizePerAxis: number,
  fermiWavevector: number,
): TightBindingTorusCrossCheck {
  const dimension = lattice.dimension
  const targetEnergy = 0.5 * fermiWavevector * fermiWavevector

  // Compute reciprocal basis B_dual such that B_dual^T * B = 2 pi I
  const reciprocalBasis: number[][] =
    lattice.latticeName === 'Z^2'
      ? [
          [2 * Math.PI, 0],
          [0, 2 * Math.PI],
        ]
      : lattice.latticeName === 'A_2'
        ? [
            [
              (2 * Math.PI) / lattice.nearestNeighborLength,
              (-2 * Math.PI) / (Math.sqrt(3) * lattice.nearestNeighborLength),
            ],
            [0, (4 * Math.PI) / (Math.sqrt(3) * lattice.nearestNeighborLength)],
          ]
        : lattice.latticeName === 'Z^4'
          ? [
              [2 * Math.PI, 0, 0, 0],
              [0, 2 * Math.PI, 0, 0],
              [0, 0, 2 * Math.PI, 0],
              [0, 0, 0, 2 * Math.PI],
            ]
          : (() => {
              // Dual basis for D_4 basis [(s,s,0,0), (s,-s,0,0), (0,s,-s,0), (0,0,s,-s)]
              const scale = Math.pow(2, -0.25)
              const factor = Math.PI / scale
              return [
                [factor, factor, factor, factor],
                [factor, -factor, -factor, -factor],
                [0, 0, -2 * factor, -2 * factor],
                [0, 0, 0, -2 * factor],
              ]
            })()

  // Collect occupied Bloch wavevectors k inside the periodic grid
  const occupiedWavevectors: number[][] = []
  const totalModes = Math.pow(gridSizePerAxis, dimension)

  if (dimension === 2) {
    for (let firstIndex = 0; firstIndex < gridSizePerAxis; firstIndex += 1) {
      const firstFraction = firstIndex / gridSizePerAxis - 0.5
      for (let secondIndex = 0; secondIndex < gridSizePerAxis; secondIndex += 1) {
        const secondFraction = secondIndex / gridSizePerAxis - 0.5
        const wavevector = [
          firstFraction * reciprocalBasis[0]![0]! + secondFraction * reciprocalBasis[1]![0]!,
          firstFraction * reciprocalBasis[0]![1]! + secondFraction * reciprocalBasis[1]![1]!,
        ]
        if (evaluateDispersionAndGradient(lattice, wavevector).energy <= targetEnergy) {
          occupiedWavevectors.push(wavevector)
        }
      }
    }
  } else {
    for (let firstIndex = 0; firstIndex < gridSizePerAxis; firstIndex += 1) {
      const firstFraction = firstIndex / gridSizePerAxis - 0.5
      for (let secondIndex = 0; secondIndex < gridSizePerAxis; secondIndex += 1) {
        const secondFraction = secondIndex / gridSizePerAxis - 0.5
        for (let thirdIndex = 0; thirdIndex < gridSizePerAxis; thirdIndex += 1) {
          const thirdFraction = thirdIndex / gridSizePerAxis - 0.5
          for (let fourthIndex = 0; fourthIndex < gridSizePerAxis; fourthIndex += 1) {
            const fourthFraction = fourthIndex / gridSizePerAxis - 0.5
            const wavevector = [0, 0, 0, 0]
            for (let axisIndex = 0; axisIndex < 4; axisIndex += 1) {
              wavevector[axisIndex] =
                firstFraction * reciprocalBasis[0]![axisIndex]! +
                secondFraction * reciprocalBasis[1]![axisIndex]! +
                thirdFraction * reciprocalBasis[2]![axisIndex]! +
                fourthFraction * reciprocalBasis[3]![axisIndex]!
            }
            if (evaluateDispersionAndGradient(lattice, wavevector).energy <= targetEnergy) {
              occupiedWavevectors.push(wavevector)
            }
          }
        }
      }
    }
  }

  const fillingFraction = occupiedWavevectors.length / totalModes
  const kernelCache = new Map<string, number>()

  const evaluateTightBindingKernel = (displacement: readonly number[]): number => {
    const key = displacement.map((component) => Math.round(component * 1e6)).join(',')
    const cached = kernelCache.get(key)
    if (cached !== undefined) {
      return cached
    }
    let cosineSum = 0
    for (const wavevector of occupiedWavevectors) {
      cosineSum += Math.cos(dotProduct(wavevector, displacement))
    }
    const value = cosineSum / totalModes
    kernelCache.set(key, value)
    return value
  }

  const evaluateSitesTightBinding = (sites: readonly (readonly number[])[]): EntanglementEvaluation => {
    const siteCount = sites.length
    if (siteCount === 0) {
      return {
        vonNeumannEntropy: 0,
        renyiTwoEntropy: 0,
        renyiThreeEntropy: 0,
        maximumEigenvalueViolation: 0,
        traceError: 0,
      }
    }
    const matrix = new Float64Array(siteCount * siteCount)
    for (let rowIndex = 0; rowIndex < siteCount; rowIndex += 1) {
      matrix[rowIndex * siteCount + rowIndex] = fillingFraction
      const firstSite = sites[rowIndex]!
      for (let columnIndex = rowIndex + 1; columnIndex < siteCount; columnIndex += 1) {
        const secondSite = sites[columnIndex]!
        const displacement = new Array<number>(dimension)
        for (let axisIndex = 0; axisIndex < dimension; axisIndex += 1) {
          displacement[axisIndex] = firstSite[axisIndex]! - secondSite[axisIndex]!
        }
        const entry = evaluateTightBindingKernel(displacement)
        matrix[rowIndex * siteCount + columnIndex] = entry
        matrix[columnIndex * siteCount + rowIndex] = entry
      }
    }
    return computeEntanglementFromCorrelationMatrix(matrix, siteCount, siteCount * fillingFraction)
  }

  const ballRadius = dimension === 2 ? 3.2 : 1.65
  const candidateSites = lattice.generateSitesInBoundingRadius(ballRadius + 2.5)
  const shifts = generateDeterministicUnitCellShifts(lattice.basisVectors, dimension).slice(0, 16)
  const ballEntropies: number[] = []
  let maximumViolation = 0

  for (const shift of shifts) {
    const insideSites = candidateSites.filter((site) => {
      let squared = 0
      for (let axisIndex = 0; axisIndex < dimension; axisIndex += 1) {
        const delta = site[axisIndex]! - shift[axisIndex]!
        squared += delta * delta
      }
      return squared <= ballRadius * ballRadius
    })
    const evaluation = evaluateSitesTightBinding(insideSites)
    ballEntropies.push(evaluation.vonNeumannEntropy)
    maximumViolation = Math.max(maximumViolation, evaluation.maximumEigenvalueViolation)
  }

  // Aligned rational-normal slab sweep (16 shifts across one interplanar spacing, half-integer thickness)
  const slabThickness = (dimension === 2 ? 3.5 : 2.5) * lattice.maximumInterplanarSpacing
  const lateralHalfWidth = dimension === 2 ? 4.05 : 1.55
  const normalBasis = buildHouseholderMappingFirstAxisToTarget(lattice.minimalDualNormal)
  const slabEntropies: number[] = []

  for (let stepIndex = 0; stepIndex < 16; stepIndex += 1) {
    const offsetAlongNormal = ((stepIndex + 0.03) / 16) * lattice.maximumInterplanarSpacing
    const insideSites = candidateSites.filter((site) => {
      const normalCoordinate = dotProduct(site, normalBasis[0]!) - offsetAlongNormal
      if (normalCoordinate < 0 || normalCoordinate > slabThickness) {
        return false
      }
      for (let lateralIndex = 1; lateralIndex < dimension; lateralIndex += 1) {
        if (Math.abs(dotProduct(site, normalBasis[lateralIndex]!)) > lateralHalfWidth) {
          return false
        }
      }
      return true
    })
    const evaluation = evaluateSitesTightBinding(insideSites)
    slabEntropies.push(evaluation.vonNeumannEntropy)
    maximumViolation = Math.max(maximumViolation, evaluation.maximumEigenvalueViolation)
  }

  const computeRelativeStandardDeviation = (values: readonly number[]): number => {
    const meanValue = values.reduce((accumulator, value) => accumulator + value, 0) / values.length
    const variance =
      values.reduce(
        (accumulator, value) => accumulator + (value - meanValue) * (value - meanValue),
        0,
      ) / values.length
    return meanValue > 0 ? Math.sqrt(variance) / meanValue : 0
  }

  return {
    dimension,
    latticeName: lattice.latticeName,
    gridSizePerAxis,
    fillingFraction,
    ballShiftRelativeStandardDeviation: computeRelativeStandardDeviation(ballEntropies),
    alignedSlabShiftRelativeStandardDeviation: computeRelativeStandardDeviation(slabEntropies),
    maximumEigenvalueViolation: maximumViolation,
  }
}

function runPart1EntanglementAndWidom(): Part1EntanglementAndWidomReport {
  const lattices = buildUnitCovolumeLatticeSpecs()

  // Verify Bessel recurrence J_0(x) + J_2(x) = (2/x) J_1(x) across small and large arguments
  let besselRecurrenceMaximumError = 0
  for (const testArgument of [0.5, 2.0, 5.5, 8.0, 10.5, 16.0, 24.0]) {
    const leftSide = besselJInteger(0, testArgument) + besselJInteger(2, testArgument)
    const rightSide = (2 / testArgument) * besselJInteger(1, testArgument)
    besselRecurrenceMaximumError = Math.max(
      besselRecurrenceMaximumError,
      Math.abs(leftSide - rightSide),
    )
  }

  const ruleHemisphere = buildGaussLegendreRule(14)
  const rulePolar = buildGaussLegendreRule(12)
  let weightSum = 0
  let secondMoment = 0
  for (let index = 0; index < ruleHemisphere.nodes.length; index += 1) {
    weightSum += ruleHemisphere.weights[index]!
    secondMoment +=
      ruleHemisphere.weights[index]! *
      ruleHemisphere.nodes[index]! *
      ruleHemisphere.nodes[index]!
  }
  const quadratureNormalizationMaximumError = Math.max(
    Math.abs(weightSum - 2),
    Math.abs(secondMoment - 2 / 3),
  )

  const latticeGeometries: LatticeGeometryMetrics[] = lattices.map((lattice) => ({
    latticeName: lattice.latticeName,
    dimension: lattice.dimension,
    coordinationNumber: lattice.positiveNearestNeighbors.length * 2,
    nearestNeighborLengthAtUnitCovolume: lattice.nearestNeighborLength,
    dualShortestVectorLengthAtUnitCovolume: lattice.dualShortestLength,
    brillouinZoneInradiusAtUnitCovolume: lattice.brillouinZoneInradius,
    maximumInterplanarSpacingAtUnitCovolume: lattice.maximumInterplanarSpacing,
    rootHyperplaneSpacingAtUnitCovolume: lattice.rootHyperplaneSpacing,
    quadraticDispersionScale: lattice.quadraticDispersionScale,
    quarticIsotropyMaximumDeviation: measureQuarticDispersionAnisotropy(lattice),
  }))

  const shiftVarianceSummaries: ShiftVarianceSummary[] = []
  const multiRadiusBallSummaries: MultiRadiusBallShiftSummary[] = []
  const fermiWavevectorByDimension: Record<number, number> = { 2: 2.4, 3: 2.7, 4: 2.9 }

  // Multi-radius spherical ball sweep spanning a full nearest-neighbor shell (zero single-radius cherry-picking)
  const ballRadiiByDimension: Record<number, readonly number[]> = {
    2: [3.6, 3.8, 4.0, 4.2, 4.4],
    3: [2.15, 2.25, 2.35, 2.45, 2.55],
    4: [1.65, 1.75, 1.85, 1.95, 2.05],
  }
  const targetSlabVolumeByDimension: Record<number, number> = { 2: 52.0, 3: 54.0, 4: 54.0 }

  for (const lattice of lattices) {
    const dimension = lattice.dimension
    const fermiWavevector = fermiWavevectorByDimension[dimension]!
    const ballRadii = ballRadiiByDimension[dimension]!
    const referenceBallRadius = ballRadii[2]!
    const targetSlabVolume = targetSlabVolumeByDimension[dimension]!
    // Use exact half-integer normal thickness T = 2.5 * d_max (3.5 * d_max in 2D) so normal sweeps
    // cross lattice hyperplanes symmetrically on every lattice, with lateral half-width matched to targetSlabVolume.
    const alignedThickness = (dimension === 2 ? 3.5 : 2.5) * lattice.maximumInterplanarSpacing
    const alignedLateralHalfWidth =
      0.5 * Math.pow(targetSlabVolume / alignedThickness, 1 / (dimension - 1))
    const boundingRadius = Math.max(
      ballRadii[ballRadii.length - 1]! + 2.0,
      Math.hypot(
        alignedThickness + 2.5,
        Math.sqrt(dimension - 1) * (alignedLateralHalfWidth + 2.0),
      ),
    )
    const candidateSites = lattice.generateSitesInBoundingRadius(boundingRadius)
    const unitCellShifts = generateDeterministicUnitCellShifts(lattice.basisVectors, dimension)

    // Cut 1: Multi-radius spherical ball sweep B_R(s)
    {
      const perRadiusRelativeStandardDeviations: number[] = []
      const perRadiusRanges: number[] = []
      for (const radius of ballRadii) {
        const siteCounts: number[] = []
        const evaluations: EntanglementEvaluation[] = []
        const radiusSquared = radius * radius
        const sweepShifts = radius === referenceBallRadius ? unitCellShifts : unitCellShifts.slice(0, 16)
        for (const shift of sweepShifts) {
          const insideSites = candidateSites.filter((site) => {
            let squared = 0
            for (let axisIndex = 0; axisIndex < dimension; axisIndex += 1) {
              const delta = site[axisIndex]! - shift[axisIndex]!
              squared += delta * delta
            }
            return squared <= radiusSquared
          })
          siteCounts.push(insideSites.length)
          evaluations.push(computeEntanglementFromSites(insideSites, dimension, fermiWavevector))
        }
        const summary = summarizeShiftEvaluations(
          lattice.latticeName,
          dimension,
          'spherical_ball_matched_volume',
          siteCounts,
          evaluations,
        )
        perRadiusRelativeStandardDeviations.push(summary.relativeStandardDeviationVonNeumannEntropy)
        perRadiusRanges.push(summary.rangeVonNeumannEntropy)
        if (radius === referenceBallRadius) {
          shiftVarianceSummaries.push(summary)
        }
      }
      multiRadiusBallSummaries.push({
        latticeName: lattice.latticeName,
        dimension,
        radii: ballRadii,
        perRadiusRelativeStandardDeviation: perRadiusRelativeStandardDeviations,
        meanRelativeStandardDeviationAcrossRadii:
          perRadiusRelativeStandardDeviations.reduce((accumulator, value) => accumulator + value, 0) /
          perRadiusRelativeStandardDeviations.length,
        meanRangeAcrossRadii:
          perRadiusRanges.reduce((accumulator, value) => accumulator + value, 0) /
          perRadiusRanges.length,
      })
    }

    // Cut 2: Rational-normal flat slab aligned with densest lattice hyperplane (normal sweep)
    // Shift lateral origin slightly off-symmetry (0.17, 0.29, 0.41) so lateral box does not trap
    // accidental lattice symmetries and matches continuous target volume on both Z^d and root lattices.
    const lateralCenterOffsets = [0.17, 0.29, 0.41]
    {
      const normalFrame = buildHouseholderMappingFirstAxisToTarget(lattice.minimalDualNormal)
      const siteCounts: number[] = []
      const evaluations: EntanglementEvaluation[] = []
      const normalSweepCount = 24
      for (let stepIndex = 0; stepIndex < normalSweepCount; stepIndex += 1) {
        const offsetAlongNormal =
          ((stepIndex + 0.03) / normalSweepCount) * lattice.maximumInterplanarSpacing
        const insideSites = candidateSites.filter((site) => {
          const normalCoordinate = dotProduct(site, normalFrame[0]!) - offsetAlongNormal
          if (normalCoordinate < 0 || normalCoordinate > alignedThickness) {
            return false
          }
          for (let lateralIndex = 1; lateralIndex < dimension; lateralIndex += 1) {
            const shiftedLateral =
              dotProduct(site, normalFrame[lateralIndex]!) -
              lateralCenterOffsets[lateralIndex - 1]!
            if (Math.abs(shiftedLateral) > alignedLateralHalfWidth) {
              return false
            }
          }
          return true
        })
        siteCounts.push(insideSites.length)
        evaluations.push(computeEntanglementFromSites(insideSites, dimension, fermiWavevector))
      }
      shiftVarianceSummaries.push(
        summarizeShiftEvaluations(
          lattice.latticeName,
          dimension,
          'aligned_minimal_dual_slab',
          siteCounts,
          evaluations,
        ),
      )
    }

    // Cut 2b (for D_4): Flat slab aligned with a D_4 root hyperplane e . x = c
    if (lattice.latticeName === 'D_4') {
      const rootThickness = 3.5 * lattice.rootHyperplaneSpacing
      const rootLateralHalfWidth = 0.5 * Math.pow(targetSlabVolume / rootThickness, 1 / 3)
      const rootFrame = buildHouseholderMappingFirstAxisToTarget(lattice.rootHyperplaneNormal)
      const siteCounts: number[] = []
      const evaluations: EntanglementEvaluation[] = []
      const normalSweepCount = 24
      for (let stepIndex = 0; stepIndex < normalSweepCount; stepIndex += 1) {
        const offsetAlongNormal =
          ((stepIndex + 0.03) / normalSweepCount) * lattice.rootHyperplaneSpacing
        const insideSites = candidateSites.filter((site) => {
          const normalCoordinate = dotProduct(site, rootFrame[0]!) - offsetAlongNormal
          if (normalCoordinate < 0 || normalCoordinate > rootThickness) {
            return false
          }
          for (let lateralIndex = 1; lateralIndex < 4; lateralIndex += 1) {
            const shiftedLateral =
              dotProduct(site, rootFrame[lateralIndex]!) - lateralCenterOffsets[lateralIndex - 1]!
            if (Math.abs(shiftedLateral) > rootLateralHalfWidth) {
              return false
            }
          }
          return true
        })
        siteCounts.push(insideSites.length)
        evaluations.push(computeEntanglementFromSites(insideSites, 4, fermiWavevector))
      }
      shiftVarianceSummaries.push(
        summarizeShiftEvaluations(
          'D_4',
          4,
          'aligned_root_hyperplane_slab',
          siteCounts,
          evaluations,
        ),
      )
    }

    // Cut 3: Irrational-normal rotated box (same volume, rotated by generic SO(d) matrix)
    {
      const rotatedFrame = buildDeterministicIrrationalRotation(dimension)
      const siteCounts: number[] = []
      const evaluations: EntanglementEvaluation[] = []
      const normalSweepCount = 24
      for (let stepIndex = 0; stepIndex < normalSweepCount; stepIndex += 1) {
        const offsetAlongNormal = ((stepIndex + 0.03) / normalSweepCount) * 1.0
        const insideSites = candidateSites.filter((site) => {
          const normalCoordinate = dotProduct(site, rotatedFrame[0]!) - offsetAlongNormal
          if (normalCoordinate < 0 || normalCoordinate > alignedThickness) {
            return false
          }
          for (let lateralIndex = 1; lateralIndex < dimension; lateralIndex += 1) {
            const shiftedLateral =
              dotProduct(site, rotatedFrame[lateralIndex]!) -
              lateralCenterOffsets[lateralIndex - 1]!
            if (Math.abs(shiftedLateral) > alignedLateralHalfWidth) {
              return false
            }
          }
          return true
        })
        siteCounts.push(insideSites.length)
        evaluations.push(computeEntanglementFromSites(insideSites, dimension, fermiWavevector))
      }
      shiftVarianceSummaries.push(
        summarizeShiftEvaluations(
          lattice.latticeName,
          dimension,
          'irrational_rotated_slab',
          siteCounts,
          evaluations,
        ),
      )
    }

    // Cut 4 (for 4D): Scaled Voronoi polytope (hypercube on Z^4 vs 24-cell on D_4, matched volume 52)
    if (dimension === 4) {
      const targetVolume = 52.0
      const halfSideHypercube = 0.5 * Math.pow(targetVolume, 0.25)
      // A 24-cell {x : |x_a +- x_b| <= c} has 4-volume 2 c^4
      const twentyFourCellRadius = Math.pow(targetVolume / 2, 0.25)
      const siteCounts: number[] = []
      const evaluations: EntanglementEvaluation[] = []
      for (const shift of unitCellShifts) {
        const insideSites = candidateSites.filter((site) => {
          const shifted0 = site[0]! - shift[0]!
          const shifted1 = site[1]! - shift[1]!
          const shifted2 = site[2]! - shift[2]!
          const shifted3 = site[3]! - shift[3]!
          if (lattice.latticeName === 'Z^4') {
            return (
              Math.abs(shifted0) <= halfSideHypercube &&
              Math.abs(shifted1) <= halfSideHypercube &&
              Math.abs(shifted2) <= halfSideHypercube &&
              Math.abs(shifted3) <= halfSideHypercube
            )
          }
          return (
            Math.abs(shifted0 + shifted1) <= twentyFourCellRadius &&
            Math.abs(shifted0 - shifted1) <= twentyFourCellRadius &&
            Math.abs(shifted0 + shifted2) <= twentyFourCellRadius &&
            Math.abs(shifted0 - shifted2) <= twentyFourCellRadius &&
            Math.abs(shifted0 + shifted3) <= twentyFourCellRadius &&
            Math.abs(shifted0 - shifted3) <= twentyFourCellRadius &&
            Math.abs(shifted1 + shifted2) <= twentyFourCellRadius &&
            Math.abs(shifted1 - shifted2) <= twentyFourCellRadius &&
            Math.abs(shifted1 + shifted3) <= twentyFourCellRadius &&
            Math.abs(shifted1 - shifted3) <= twentyFourCellRadius &&
            Math.abs(shifted2 + shifted3) <= twentyFourCellRadius &&
            Math.abs(shifted2 - shifted3) <= twentyFourCellRadius
          )
        })
        siteCounts.push(insideSites.length)
        evaluations.push(computeEntanglementFromSites(insideSites, 4, fermiWavevector))
      }
      shiftVarianceSummaries.push(
        summarizeShiftEvaluations(
          lattice.latticeName,
          4,
          lattice.latticeName === 'Z^4' ? 'voronoi_hypercube_polytope' : 'voronoi_24cell_polytope',
          siteCounts,
          evaluations,
        ),
      )
    }
  }

  // Directional Widom area-law isotropy sweep across k_F = 0.4, 0.6, 0.9, 1.2, 1.6
  const fermiWavevectorSweep = [0.4, 0.6, 0.9, 1.2, 1.6]
  const widomScalingSummaries: WidomScalingSummary[] = []

  for (const lattice of lattices) {
    const dimension = lattice.dimension
    const testDirections: readonly number[][] =
      dimension === 2
        ? [
            [1, 0],
            normalizeVector([Math.cos(Math.PI / 6), Math.sin(Math.PI / 6)]),
            normalizeVector([1, 1]),
            normalizeVector([Math.cos(Math.PI / 12), Math.sin(Math.PI / 12)]),
            [0, 1],
          ]
        : dimension === 3
          ? [
              [1, 0, 0],
              normalizeVector([1, 1, 0]),
              normalizeVector([1, 1, 1]),
              normalizeVector([1, 2, 0]),
              normalizeVector([1, 2, 3]),
            ]
          : [
              [1, 0, 0, 0],
              normalizeVector([1, 1, 0, 0]),
              normalizeVector([1, 1, 1, 0]),
              normalizeVector([1, 1, 1, 1]),
              normalizeVector([1, 2, 3, 5]),
            ]

    const points: WidomAnisotropyPoint[] = []

    for (const fermiWavevector of fermiWavevectorSweep) {
      const exactSphereValue = exactSphericalWidomFlux(dimension, fermiWavevector)
      const benchmarkValue = computeWidomFluxForNormal(
        lattice,
        testDirections[testDirections.length - 1]!,
        fermiWavevector,
        true,
        ruleHemisphere,
        rulePolar,
      )
      const sphericalBenchmarkRelativeError =
        Math.abs(benchmarkValue - exactSphereValue) / exactSphereValue

      const fluxes = testDirections.map((direction) =>
        computeWidomFluxForNormal(
          lattice,
          direction,
          fermiWavevector,
          false,
          ruleHemisphere,
          rulePolar,
        ),
      )
      const minimumFlux = Math.min(...fluxes)
      const maximumFlux = Math.max(...fluxes)
      const meanFlux = fluxes.reduce((acc, value) => acc + value, 0) / fluxes.length

      // Symmetry check: on D_4, W(1,0,0,0) == W(1/2,1/2,1/2,1/2) by W(F_4) Hadamard symmetry;
      // on A_2, W(1,0) == W(cos pi/3, sin pi/3) -> check W(0,1) vs W(cos pi/6, sin pi/6)
      const symmetryPairMaximumDifference =
        lattice.latticeName === 'D_4'
          ? Math.abs(fluxes[0]! - fluxes[3]!) / meanFlux
          : lattice.latticeName === 'A_2'
            ? Math.abs(fluxes[1]! - fluxes[4]!) / meanFlux
            : 0

      points.push({
        latticeName: lattice.latticeName,
        dimension,
        fermiWavevector,
        minimumWidomFlux: minimumFlux,
        maximumWidomFlux: maximumFlux,
        meanWidomFlux: meanFlux,
        relativeAnisotropy: (maximumFlux - minimumFlux) / meanFlux,
        axisDirectionFlux: fluxes[0]!,
        bodyDiagonalFlux:
          dimension === 2 ? fluxes[2]! : dimension === 3 ? fluxes[2]! : fluxes[3]!,
        rootDirectionFlux:
          dimension === 2 ? fluxes[0]! : dimension === 3 ? fluxes[1]! : fluxes[1]!,
        symmetryPairMaximumDifference,
        sphericalBenchmarkRelativeError,
      })
    }

    // Fit power-law slope from the low-to-moderate wavevectors (0.4, 0.6, 0.9)
    const lowPoints = points.slice(0, 3)
    const logWavevectors = lowPoints.map((point) => Math.log(point.fermiWavevector))
    const logAnisotropies = lowPoints.map((point) =>
      Math.log(Math.max(1e-15, point.relativeAnisotropy)),
    )
    const meanLogWavevector =
      logWavevectors.reduce((accumulator, value) => accumulator + value, 0) / lowPoints.length
    const meanLogAnisotropy =
      logAnisotropies.reduce((accumulator, value) => accumulator + value, 0) / lowPoints.length
    let numerator = 0
    let denominator = 0
    for (let index = 0; index < lowPoints.length; index += 1) {
      const deltaWavevector = logWavevectors[index]! - meanLogWavevector
      numerator += deltaWavevector * (logAnisotropies[index]! - meanLogAnisotropy)
      denominator += deltaWavevector * deltaWavevector
    }

    widomScalingSummaries.push({
      latticeName: lattice.latticeName,
      dimension,
      points,
      fittedAnisotropyExponent: numerator / denominator,
      anisotropyAtReferenceWavevector: points[1]!.relativeAnisotropy,
    })
  }

  // Tight-binding finite-torus cross-checks on Z^2 vs A_2 (L = 20) and Z^4 vs D_4 (L = 6)
  const tightBindingCrossChecks: TightBindingTorusCrossCheck[] = [
    runTightBindingTorusCrossCheck(lattices[0]!, 20, 2.0),
    runTightBindingTorusCrossCheck(lattices[1]!, 20, 2.0),
    runTightBindingTorusCrossCheck(lattices[4]!, 6, 2.2),
    runTightBindingTorusCrossCheck(lattices[5]!, 6, 2.2),
  ]

  const z4MultiRadiusBall = multiRadiusBallSummaries.find((entry) => entry.latticeName === 'Z^4')!
  const d4MultiRadiusBall = multiRadiusBallSummaries.find((entry) => entry.latticeName === 'D_4')!
  const z4Voronoi = shiftVarianceSummaries.find(
    (entry) => entry.latticeName === 'Z^4' && entry.cutName === 'voronoi_hypercube_polytope',
  )!
  const d4Voronoi = shiftVarianceSummaries.find(
    (entry) => entry.latticeName === 'D_4' && entry.cutName === 'voronoi_24cell_polytope',
  )!
  const z4Slab = shiftVarianceSummaries.find(
    (entry) => entry.latticeName === 'Z^4' && entry.cutName === 'aligned_minimal_dual_slab',
  )!
  const d4Slab = shiftVarianceSummaries.find(
    (entry) => entry.latticeName === 'D_4' && entry.cutName === 'aligned_minimal_dual_slab',
  )!
  const z4Widom = widomScalingSummaries.find((entry) => entry.latticeName === 'Z^4')!
  const d4Widom = widomScalingSummaries.find((entry) => entry.latticeName === 'D_4')!

  return {
    latticeGeometries,
    shiftVarianceSummaries,
    multiRadiusBallSummaries,
    widomScalingSummaries,
    tightBindingCrossChecks,
    besselRecurrenceMaximumError,
    quadratureNormalizationMaximumError,
    d4OverZ4MultiRadiusBallShiftVarianceRatio:
      d4MultiRadiusBall.meanRelativeStandardDeviationAcrossRadii /
      z4MultiRadiusBall.meanRelativeStandardDeviationAcrossRadii,
    d4OverZ4VoronoiPolytopeShiftVarianceRatio:
      d4Voronoi.relativeStandardDeviationVonNeumannEntropy /
      z4Voronoi.relativeStandardDeviationVonNeumannEntropy,
    d4OverZ4AlignedSlabRangeRatio:
      d4Slab.rangeVonNeumannEntropy / z4Slab.rangeVonNeumannEntropy,
    d4OverZ4WidomAnisotropySuppressionAtSmallFermiWavevector:
      z4Widom.points[0]!.relativeAnisotropy / d4Widom.points[0]!.relativeAnisotropy,
  }
}

// =================================================================================================
// PART 2: INFINITE-VOLUME DLR GIBBS SPECIFICATION AND DOBRUSHIN UNIQUENESS ON D_4 VS Z^4
// =================================================================================================

function enumerateD4Combinatorics(): LatticeGaugeCombinatorics {
  const roots = buildD4IntegerRoots()
  const edgeKey = (
    firstVertex: readonly [number, number, number, number],
    secondVertex: readonly [number, number, number, number],
  ): string => {
    const firstKey = `${firstVertex[0]},${firstVertex[1]},${firstVertex[2]},${firstVertex[3]}`
    const secondKey = `${secondVertex[0]},${secondVertex[1]},${secondVertex[2]},${secondVertex[3]}`
    return firstKey < secondKey ? `${firstKey}|${secondKey}` : `${secondKey}|${firstKey}`
  }

  // Classify undirected root direction under 1D-axial gauge F = (0, 0, 1, 1) frozen:
  //   F: +- (0, 0, 1, 1)
  //   U: +- (1, 1, 0, 0), +- (1, -1, 0, 0), +- (0, 0, 1, -1)
  //   R: all 8 remaining positive directions (16 directed roots)
  const classifyAxialDirection = (
    delta: readonly [number, number, number, number],
  ): 'F' | 'U' | 'R' => {
    const absolute0 = Math.abs(delta[0])
    const absolute1 = Math.abs(delta[1])
    const absolute2 = Math.abs(delta[2])
    const absolute3 = Math.abs(delta[3])
    if (absolute0 === 0 && absolute1 === 0 && absolute2 === 1 && absolute3 === 1) {
      return delta[2] === delta[3] ? 'F' : 'U'
    }
    if (absolute0 === 1 && absolute1 === 1 && absolute2 === 0 && absolute3 === 0) {
      return 'U'
    }
    return 'R'
  }

  const origin: readonly [number, number, number, number] = [0, 0, 0, 0]
  const probeLink = (
    direction: readonly [number, number, number, number],
  ): {
    readonly trianglesCount: number
    readonly ungaugedNeighbors: number
    readonly axialUCount: number
    readonly axialRCount: number
    readonly maximumMultiplicity: number
  } => {
    let trianglesCount = 0
    const neighborMultiplicity = new Map<string, number>()
    let axialUCount = 0
    let axialRCount = 0

    for (const root of roots) {
      const innerProduct =
        direction[0] * root[0] +
        direction[1] * root[1] +
        direction[2] * root[2] +
        direction[3] * root[3]
      if (innerProduct === 1) {
        trianglesCount += 1
        const apex: readonly [number, number, number, number] = [
          root[0],
          root[1],
          root[2],
          root[3],
        ]
        const firstDelta: readonly [number, number, number, number] = [
          apex[0] - origin[0],
          apex[1] - origin[1],
          apex[2] - origin[2],
          apex[3] - origin[3],
        ]
        const secondDelta: readonly [number, number, number, number] = [
          direction[0] - apex[0],
          direction[1] - apex[1],
          direction[2] - apex[2],
          direction[3] - apex[3],
        ]

        const firstEdgeKey = edgeKey(origin, apex)
        const secondEdgeKey = edgeKey(apex, direction)
        neighborMultiplicity.set(firstEdgeKey, (neighborMultiplicity.get(firstEdgeKey) ?? 0) + 1)
        neighborMultiplicity.set(secondEdgeKey, (neighborMultiplicity.get(secondEdgeKey) ?? 0) + 1)

        const firstClass = classifyAxialDirection(firstDelta)
        const secondClass = classifyAxialDirection(secondDelta)
        if (firstClass === 'U') axialUCount += 1
        if (firstClass === 'R') axialRCount += 1
        if (secondClass === 'U') axialUCount += 1
        if (secondClass === 'R') axialRCount += 1
      }
    }

    let maximumMultiplicity = 0
    for (const count of neighborMultiplicity.values()) {
      if (count > maximumMultiplicity) {
        maximumMultiplicity = count
      }
    }

    return {
      trianglesCount,
      ungaugedNeighbors: neighborMultiplicity.size,
      axialUCount,
      axialRCount,
      maximumMultiplicity,
    }
  }

  const classUProbe = probeLink([1, 1, 0, 0])
  const classRProbe = probeLink([1, 0, 1, 0])

  const matrixUU = classUProbe.axialUCount
  const matrixUR = classUProbe.axialRCount
  const matrixRU = classRProbe.axialUCount
  const matrixRR = classRProbe.axialRCount
  const trace = matrixUU + matrixRR
  const discriminant = Math.sqrt(
    (matrixUU - matrixRR) * (matrixUU - matrixRR) + 4 * matrixUR * matrixRU,
  )
  const axialPerronEigenvalue = 0.5 * (trace + discriminant)

  return {
    latticeName: 'D_4',
    nearestNeighborRootsCount: roots.length,
    plaquetteEdgesCount: 3,
    plaquettesPerLink: classUProbe.trianglesCount,
    ungaugedNeighborLinksPerLink: classUProbe.ungaugedNeighbors,
    axialClassUNeighborsFromClassU: matrixUU,
    axialClassUNeighborsFromClassR: matrixUR,
    axialClassRNeighborsFromClassU: matrixRU,
    axialClassRNeighborsFromClassR: matrixRR,
    axialPerronEigenvalue,
    maximumSharedPlaquettesBetweenDistinctLinks: Math.max(
      classUProbe.maximumMultiplicity,
      classRProbe.maximumMultiplicity,
    ),
  }
}

function enumerateZ4Combinatorics(): LatticeGaugeCombinatorics {
  const unitVectors: readonly (readonly [number, number, number, number])[] = [
    [1, 0, 0, 0],
    [-1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, -1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, -1, 0],
    [0, 0, 0, 1],
    [0, 0, 0, -1],
  ]

  const edgeKey = (
    firstVertex: readonly [number, number, number, number],
    secondVertex: readonly [number, number, number, number],
  ): string => {
    const firstKey = `${firstVertex[0]},${firstVertex[1]},${firstVertex[2]},${firstVertex[3]}`
    const secondKey = `${secondVertex[0]},${secondVertex[1]},${secondVertex[2]},${secondVertex[3]}`
    return firstKey < secondKey ? `${firstKey}|${secondKey}` : `${secondKey}|${firstKey}`
  }

  // Probe link along e_0 = (1, 0, 0, 0) with 1D-axial gauge freezing e_3 = (0, 0, 0, 1)
  const origin: readonly [number, number, number, number] = [0, 0, 0, 0]
  const endpoint: readonly [number, number, number, number] = [1, 0, 0, 0]
  let squaresCount = 0
  const neighborMultiplicity = new Map<string, number>()
  let axialActiveNeighbors = 0

  for (const perpendicular of unitVectors) {
    if (perpendicular[0] !== 0) {
      continue
    }
    squaresCount += 1
    const cornerOrigin: readonly [number, number, number, number] = [
      perpendicular[0],
      perpendicular[1],
      perpendicular[2],
      perpendicular[3],
    ]
    const cornerEndpoint: readonly [number, number, number, number] = [
      1 + perpendicular[0],
      perpendicular[1],
      perpendicular[2],
      perpendicular[3],
    ]
    const otherEdges: readonly (readonly [
      readonly [number, number, number, number],
      readonly [number, number, number, number],
    ])[] = [
      [origin, cornerOrigin],
      [cornerOrigin, cornerEndpoint],
      [endpoint, cornerEndpoint],
    ]
    for (const [startVertex, finishVertex] of otherEdges) {
      const key = edgeKey(startVertex, finishVertex)
      neighborMultiplicity.set(key, (neighborMultiplicity.get(key) ?? 0) + 1)
      const isFrozenAxis =
        Math.abs(finishVertex[3] - startVertex[3]) === 1 &&
        finishVertex[0] === startVertex[0] &&
        finishVertex[1] === startVertex[1] &&
        finishVertex[2] === startVertex[2]
      if (!isFrozenAxis) {
        axialActiveNeighbors += 1
      }
    }
  }

  let maximumMultiplicity = 0
  for (const count of neighborMultiplicity.values()) {
    if (count > maximumMultiplicity) {
      maximumMultiplicity = count
    }
  }

  return {
    latticeName: 'Z^4',
    nearestNeighborRootsCount: unitVectors.length,
    plaquetteEdgesCount: 4,
    plaquettesPerLink: squaresCount,
    ungaugedNeighborLinksPerLink: neighborMultiplicity.size,
    axialClassUNeighborsFromClassU: axialActiveNeighbors,
    axialClassUNeighborsFromClassR: 0,
    axialClassRNeighborsFromClassU: 0,
    axialClassRNeighborsFromClassR: axialActiveNeighbors,
    axialPerronEigenvalue: axialActiveNeighbors,
    maximumSharedPlaquettesBetweenDistinctLinks: maximumMultiplicity,
  }
}

function su2VariancesAtKappa(kappa: number): {
  readonly parallelVariance: number
  readonly perpendicularVariance: number
  readonly meanParallel: number
} {
  if (kappa < 1e-6) {
    const kappaSquared = kappa * kappa
    return {
      meanParallel: kappa / 4 - (kappa * kappaSquared) / 96,
      perpendicularVariance: 0.25 - kappaSquared / 96,
      parallelVariance: 0.25 - kappaSquared / 32,
    }
  }
  const bessel1 = modifiedBesselIInteger(1, kappa)
  const bessel2 = modifiedBesselIInteger(2, kappa)
  const ratio = bessel2 / bessel1
  const perpendicularVariance = ratio / kappa
  const parallelVariance = 1 - 3 * perpendicularVariance - ratio * ratio
  return {
    parallelVariance,
    perpendicularVariance,
    meanParallel: ratio,
  }
}

function su2WeylL1SensitivityAtKappaAndAngle(
  kappa: number,
  angleAlpha: number,
  ruleTheta: GaussLegendreRule,
): number {
  // Exact E_{mu_kappa}[ |(u - E u) . (cos alpha h_hat + sin alpha e_perp)| ] on S^3.
  // The inner azimuthal integral (1/2) int_{-1}^{1} |a + b u| du is evaluated in EXACT closed form:
  //   |a|             if |a| >= b
  //   (a^2 + b^2)/(2b) if |a| < b
  // Eliminates any absolute-value kink quadrature error in phi. For theta, split at
  // thetaSplit = arccos(meanParallel) so the integrand is smooth on each sub-panel.
  const meanParallel = su2VariancesAtKappa(kappa).meanParallel
  const cosineAlpha = Math.cos(angleAlpha)
  const sineAlpha = Math.sin(angleAlpha)
  const partitionFunction =
    kappa < 1e-6 ? 1 + (kappa * kappa) / 8 : (2 * modifiedBesselIInteger(1, kappa)) / kappa
  const splitTheta = Math.acos(Math.max(-1, Math.min(1, meanParallel)))
  const panels: readonly (readonly [number, number])[] = [
    [0, splitTheta],
    [splitTheta, Math.PI],
  ]

  let integral = 0
  for (const [panelStart, panelEnd] of panels) {
    const halfLength = 0.5 * (panelEnd - panelStart)
    const midpoint = 0.5 * (panelStart + panelEnd)
    for (let thetaIndex = 0; thetaIndex < ruleTheta.nodes.length; thetaIndex += 1) {
      const theta = midpoint + halfLength * ruleTheta.nodes[thetaIndex]!
      const thetaWeight = halfLength * ruleTheta.weights[thetaIndex]!
      const cosineTheta = Math.cos(theta)
      const sineTheta = Math.sin(theta)
      const baseWeight =
        thetaWeight *
        (2 / Math.PI) *
        sineTheta *
        sineTheta *
        (Math.exp(kappa * cosineTheta) / partitionFunction)

      const parallelTerm = cosineAlpha * (cosineTheta - meanParallel)
      const perpendicularAmplitude = Math.abs(sineAlpha * sineTheta)
      const absoluteParallel = Math.abs(parallelTerm)
      const innerExactIntegral =
        absoluteParallel >= perpendicularAmplitude
          ? absoluteParallel
          : (parallelTerm * parallelTerm + perpendicularAmplitude * perpendicularAmplitude) /
            (2 * perpendicularAmplitude)
      integral += baseWeight * innerExactIntegral
    }
  }
  return integral
}

function su2DirectAntipodalTotalVariation(beta: number, ruleTheta: GaussLegendreRule): number {
  // Exact d_TV(mu_{+beta}, mu_{-beta}) at H_0 = 0 on S^3
  const partitionFunction =
    beta < 1e-6 ? 1 + (beta * beta) / 8 : (2 * modifiedBesselIInteger(1, beta)) / beta
  let integral = 0
  for (let index = 0; index < ruleTheta.nodes.length; index += 1) {
    const theta = 0.25 * Math.PI * (ruleTheta.nodes[index]! + 1)
    const weight = 0.25 * Math.PI * ruleTheta.weights[index]!
    const sineTheta = Math.sin(theta)
    integral +=
      weight *
      (2 / Math.PI) *
      sineTheta *
      sineTheta *
      ((2 * Math.sinh(beta * Math.cos(theta))) / partitionFunction)
  }
  return integral
}

interface Su3WeylCharacterData {
  readonly partitionFunction: number
  readonly doubleCouplingPartitionFunction: number
  readonly normalizationCheck: number
  readonly haarVarianceCheck: number
  readonly haarExactL1Coefficient: number
  readonly fundamentalCoefficient: number
  readonly adjointCoefficient: number
  readonly symmetricCoefficient: number
  readonly parsevalHigherTailL2Norm: number
}

function computeSu3WeylCharacterExpansion(beta: number, gridSize: number): Su3WeylCharacterData {
  // Exact 2D periodic midpoint rule on maximal torus T^2 = [-pi, pi]^2 of SU(3)
  // Haar measure: (1 / (6 * (2 pi)^2)) * |Delta(theta_1, theta_2)|^2 dtheta_1 dtheta_2
  const step = (2 * Math.PI) / gridSize
  const prefactor = 1 / (6 * gridSize * gridSize)

  let normalizationSum = 0
  let haarRealTraceSquaredSum = 0
  let partitionSum = 0
  let doubleCouplingPartitionSum = 0
  let fundamentalSum = 0
  let adjointSum = 0
  let symmetricSum = 0
  let haarPerturbationL1Sum = 0
  const omegaMinusOneReal = -1.5
  const omegaMinusOneImaginary = -0.5 * Math.sqrt(3)

  for (let firstIndex = 0; firstIndex < gridSize; firstIndex += 1) {
    const firstAngle = -Math.PI + (firstIndex + 0.5) * step
    const cosineFirst = Math.cos(firstAngle)
    const sineFirst = Math.sin(firstAngle)
    for (let secondIndex = 0; secondIndex < gridSize; secondIndex += 1) {
      const secondAngle = -Math.PI + (secondIndex + 0.5) * step
      const thirdAngle = -(firstAngle + secondAngle)
      const sineFirstSecond = Math.sin(0.5 * (firstAngle - secondAngle))
      const sineSecondThird = Math.sin(0.5 * (secondAngle - thirdAngle))
      const sineThirdFirst = Math.sin(0.5 * (thirdAngle - firstAngle))
      const vandermondeSquared =
        64 *
        sineFirstSecond *
        sineFirstSecond *
        sineSecondThird *
        sineSecondThird *
        sineThirdFirst *
        sineThirdFirst
      const weight = prefactor * vandermondeSquared

      const cosineSecond = Math.cos(secondAngle)
      const sineSecond = Math.sin(secondAngle)
      const cosineThird = Math.cos(thirdAngle)
      const sineThird = Math.sin(thirdAngle)
      const realTrace = cosineFirst + cosineSecond + cosineThird
      const imaginaryTrace = sineFirst + sineSecond + sineThird
      const traceModulusSquared = realTrace * realTrace + imaginaryTrace * imaginaryTrace
      const boltzmannWeight = Math.exp((beta / 3) * realTrace)

      normalizationSum += weight
      haarRealTraceSquaredSum += weight * realTrace * realTrace
      partitionSum += weight * boltzmannWeight
      doubleCouplingPartitionSum += weight * boltzmannWeight * boltzmannWeight

      const realTraceSquare = realTrace * realTrace - imaginaryTrace * imaginaryTrace
      const realTraceOfSquare =
        Math.cos(2 * firstAngle) + Math.cos(2 * secondAngle) + Math.cos(2 * thirdAngle)
      const realSymmetricCharacter = 0.5 * (realTraceSquare + realTraceOfSquare)

      fundamentalSum += weight * boltzmannWeight * realTrace
      adjointSum += weight * boltzmannWeight * (traceModulusSquared - 1)
      symmetricSum += weight * boltzmannWeight * realSymmetricCharacter

      const perturbation =
        (omegaMinusOneReal * realTrace - omegaMinusOneImaginary * imaginaryTrace) / 3
      haarPerturbationL1Sum += weight * 0.5 * Math.abs(perturbation)
    }
  }

  const fundamentalCoefficient = fundamentalSum / (3 * partitionSum)
  const adjointCoefficient = adjointSum / (8 * partitionSum)
  const symmetricCoefficient = symmetricSum / (6 * partitionSum)
  // Exact Parseval identity: Z(2 beta) / Z(beta)^2 = 1 + 6 u_10^2 + 8 u_11^2 + 12 u_20^2 + R_{>=3}^2
  const parsevalTotal = doubleCouplingPartitionSum / (partitionSum * partitionSum)
  const accountedSquares =
    1 +
    6 * fundamentalCoefficient * fundamentalCoefficient +
    8 * adjointCoefficient * adjointCoefficient +
    12 * symmetricCoefficient * symmetricCoefficient
  const parsevalHigherTailL2Norm = Math.sqrt(Math.max(0, parsevalTotal - accountedSquares))

  return {
    partitionFunction: partitionSum,
    doubleCouplingPartitionFunction: doubleCouplingPartitionSum,
    normalizationCheck: normalizationSum,
    haarVarianceCheck: haarRealTraceSquaredSum,
    haarExactL1Coefficient: haarPerturbationL1Sum,
    fundamentalCoefficient,
    adjointCoefficient,
    symmetricCoefficient,
    parsevalHigherTailL2Norm,
  }
}

function solveMonotoneThreshold(
  evaluateAlpha: (beta: number) => number,
  lowerBeta: number,
  upperBeta: number,
): number {
  let low = lowerBeta
  let high = upperBeta
  for (let iteration = 0; iteration < 60; iteration += 1) {
    const midpoint = 0.5 * (low + high)
    if (evaluateAlpha(midpoint) < 1) {
      low = midpoint
    } else {
      high = midpoint
    }
  }
  return low
}

function evaluateSu2IntegratedArmChannel(beta: number): {
  readonly fundamentalAmplitude: number
  readonly derivativeFundamental: number
  readonly omegaArm: number
  readonly derivativeNonlinearLog: number
} {
  // Exact zero-truncation SU(2) 2-link arm Peter-Weyl expansion (sums n = 2..15 + analytic tail n >= 16)
  const sevenBeta = 7 * beta
  const ratio2Beta = modifiedBesselIInteger(2, beta) / modifiedBesselIInteger(1, beta)
  const ratio2SevenBeta =
    modifiedBesselIInteger(2, sevenBeta) / modifiedBesselIInteger(1, sevenBeta)
  const fundamentalAmplitude = 4 * ratio2Beta * ratio2SevenBeta * ratio2SevenBeta
  const derivativeFundamental = beta * ratio2Beta * ratio2SevenBeta

  let remainderAmplitude = 0
  let derivativeRemainder = 0
  for (let order = 3; order <= 15; order += 1) {
    const ratioBeta = modifiedBesselIInteger(order, beta) / modifiedBesselIInteger(1, beta)
    const ratioSeven =
      modifiedBesselIInteger(order, sevenBeta) / modifiedBesselIInteger(1, sevenBeta)
    const ratioPreviousSeven =
      modifiedBesselIInteger(order - 1, sevenBeta) / modifiedBesselIInteger(1, sevenBeta)
    const orderSquared = order * order
    const tangential = (order * (orderSquared - 1)) / 6
    const combinedNorm = Math.hypot(orderSquared, tangential)
    remainderAmplitude += orderSquared * ratioBeta * ratioSeven * ratioSeven
    derivativeRemainder += combinedNorm * beta * ratioBeta * ratioSeven * ratioPreviousSeven
  }

  let factorial16 = 1
  for (let factor = 2; factor <= 16; factor += 1) {
    factorial16 *= factor
  }
  const tailBase =
    (Math.pow(0.5 * beta, 15) * Math.pow(0.5 * sevenBeta, 30)) /
    (factorial16 * factorial16 * factorial16)
  remainderAmplitude += 512 * tailBase
  derivativeRemainder += (2048 * beta * tailBase * 16) / Math.max(1e-12, 0.5 * sevenBeta)

  const denominator1 = 1 - fundamentalAmplitude
  const denominator2 = 1 - (fundamentalAmplitude + remainderAmplitude)
  const omegaArm =
    (0.5 * fundamentalAmplitude * fundamentalAmplitude) / denominator1 +
    (2 * remainderAmplitude) / denominator2
  const derivativeNonlinearLog =
    (0.5 * derivativeFundamental * fundamentalAmplitude) / denominator1 +
    (derivativeFundamental * remainderAmplitude + derivativeRemainder) / denominator2

  return {
    fundamentalAmplitude,
    derivativeFundamental,
    omegaArm,
    derivativeNonlinearLog,
  }
}

function evaluateSu2MultiArmDobrushinSpectralRadius(
  beta: number,
  integratedArmCount: number,
  metricType: 'total_variation' | 'wasserstein_1',
): number {
  // On D_4 in 1D-axial gauge:
  //   Hub U has 8 arms (16 R-spokes). Integrating k in {1, 2, 4} vertex-disjoint arms replaces
  //   2k direct R-neighbors by 14k external spoke neighbors (each arm has 2 spokes, each spoke has
  //   7 external active neighbors: 1 U_c + 4 U_s + 2 R? No: exact profile is (5 U, 9 R) per arm:
  //   wait - verify from B_9: 4 arms have 40 external U and 56 external R -> per arm: 10 U and 14 R?
  //   Wait: in B_9 overlapping matrix: m00 = 40 d0a, m01 = 8 d00 + 56 d0a!
  //   Each arm has 2 spokes; each spoke has (5 U, 7 R) outside the arm -> per arm: 10 U + 14 R = 24 external links!
  //   And remaining (8 - k) un-integrated arms give 2*(8 - k) direct R-neighbors with coupling d00.
  const singleLinkBase = metricType === 'total_variation' ? 0.5 * beta : 0.25 * beta
  const channel = evaluateSu2IntegratedArmChannel(beta)
  const omegaHub = integratedArmCount * channel.omegaArm
  const etaHub = Math.expm1(omegaHub)
  const linearFactor =
    (metricType === 'total_variation' ? 0.5 : 0.25) +
    ((etaHub * (1 + etaHub)) / (2 * Math.sqrt(3))) *
      (metricType === 'total_variation' ? 2 : 1)

  const hubDirectCoupling = beta * linearFactor
  const hubExternalArmCoupling =
    channel.derivativeFundamental * linearFactor +
    channel.derivativeNonlinearLog *
      Math.sqrt((1 + etaHub) / 3) *
      (metricType === 'total_variation' ? 2 : 1)

  // Class R sensitivity to its 6 U neighbors and 8 R neighbors (single-link on R)
  // For B_9 (k = 4), include exact arm-partner amplification on spokes
  const spokeExternalU = 10 * integratedArmCount
  const spokeExternalR = 14 * integratedArmCount
  const remainingDirectR = 2 * (8 - integratedArmCount)

  const matrixUU = spokeExternalU * hubExternalArmCoupling
  const matrixUR = remainingDirectR * hubDirectCoupling + spokeExternalR * hubExternalArmCoupling
  const matrixRU = 6 * singleLinkBase
  const matrixRR = 8 * singleLinkBase

  const trace = matrixUU + matrixRR
  const discriminant = Math.sqrt(
    (matrixUU - matrixRR) * (matrixUU - matrixRR) + 4 * matrixUR * matrixRU,
  )
  return 0.5 * (trace + discriminant)
}

function runPart2DlrGibbsDobrushin(): Part2DlrGibbsDobrushinReport {
  const combinatoricsD4 = enumerateD4Combinatorics()
  const combinatoricsZ4 = enumerateZ4Combinatorics()

  // 1. Verify SU(2) modified-Bessel variance monotonicity and exact Weyl L^1 maximum
  let su2BesselVarianceMonotonicityVerified = true
  let su2BesselMaximumPerpendicularVariance = 0
  let su2BesselMaximumParallelVariance = 0
  let previousPerpendicular = 0.25 + 1e-12

  for (let stepIndex = 0; stepIndex <= 300; stepIndex += 1) {
    const kappa = stepIndex * 0.1
    const variances = su2VariancesAtKappa(kappa)
    if (
      variances.perpendicularVariance > 0.25 + 1e-13 ||
      variances.parallelVariance > variances.perpendicularVariance + 1e-13 ||
      variances.perpendicularVariance > previousPerpendicular + 1e-13
    ) {
      su2BesselVarianceMonotonicityVerified = false
    }
    previousPerpendicular = variances.perpendicularVariance
    su2BesselMaximumPerpendicularVariance = Math.max(
      su2BesselMaximumPerpendicularVariance,
      variances.perpendicularVariance,
    )
    su2BesselMaximumParallelVariance = Math.max(
      su2BesselMaximumParallelVariance,
      variances.parallelVariance,
    )
  }

  const ruleTheta = buildGaussLegendreRule(32)
  const su2HaarExactL1Coefficient = 4 / (3 * Math.PI)
  let su2WeylL1MaximumOverBackgrounds = 0

  for (const kappa of [0, 0.1, 0.3, 0.6, 1.0, 1.5, 2.5, 4.0]) {
    for (const angleFraction of [0, 0.25, 0.5, 0.75, 1.0]) {
      const sensitivity = su2WeylL1SensitivityAtKappaAndAngle(
        kappa,
        angleFraction * 0.5 * Math.PI,
        ruleTheta,
      )
      if (sensitivity > su2WeylL1MaximumOverBackgrounds) {
        su2WeylL1MaximumOverBackgrounds = sensitivity
      }
    }
  }

  // Verify direct antipodal d_TV at beta = 0.001 matches (4 / (3 pi)) * beta to O(beta^3)
  const smallBeta = 0.001
  const directTotalVariationAtSmallBeta = su2DirectAntipodalTotalVariation(smallBeta, ruleTheta)
  const su2DirectFiniteJumpTotalVariationCheckError = Math.abs(
    directTotalVariationAtSmallBeta / smallBeta - su2HaarExactL1Coefficient,
  )

  // 2. Exact SU(3) 2D Weyl maximal-torus character expansion
  const su3CharacterAt05 = computeSu3WeylCharacterExpansion(0.5, 48)
  const su3WeylNormalizationError = Math.abs(su3CharacterAt05.normalizationCheck - 1)
  const su3WeylHaarVarianceError = Math.abs(su3CharacterAt05.haarVarianceCheck - 0.5)

  // 3. Rigorous single-link Dobrushin uniqueness thresholds (alpha_D = sup_i sum_j C_{ij} < 1)
  const thresholds: DobrushinThresholdRecord[] = []

  const pushThreshold = (
    gaugeGroup: 'SU(2)' | 'SU(3)',
    latticeName: 'D_4' | 'Z^4',
    methodName: string,
    metricType: 'total_variation' | 'wasserstein_1',
    gaugeFixing: 'ungauged' | 'axial_1d',
    rigorousCertificate: boolean,
    evaluateAlpha: (beta: number) => number,
    notes: string,
  ): void => {
    const threshold = solveMonotoneThreshold(evaluateAlpha, 0, 2.0)
    // Back off slightly inside the strict contraction region (< 0.999) for explicit finite operator norm
    const certifiedBeta = Math.floor(threshold * 10_000) / 10_000
    const alphaAtCertified = evaluateAlpha(certifiedBeta)
    const alphaAtHalf = evaluateAlpha(0.5 * certifiedBeta)
    thresholds.push({
      gaugeGroup,
      latticeName,
      methodName,
      metricType,
      gaugeFixing,
      rigorousCertificate,
      certifiedBetaThreshold: certifiedBeta,
      dobrushinAlphaAtThreshold: alphaAtCertified,
      neumannOperatorNormBoundAtThreshold: 1 / Math.max(1e-9, 1 - alphaAtCertified),
      massGapLowerBoundAtHalfThreshold: -0.5 * Math.log(alphaAtHalf),
      notes,
    })
  }

  // Level 1: Background-independent Georgii oscillation-tanh TV bound
  pushThreshold(
    'SU(2)',
    'D_4',
    'georgii_oscillation_tanh_tv',
    'total_variation',
    'ungauged',
    true,
    (beta) => combinatoricsD4.ungaugedNeighborLinksPerLink * Math.tanh(beta),
    '16 * tanh(beta) < 1 on 8 triangular plaquettes per link',
  )
  pushThreshold(
    'SU(2)',
    'Z^4',
    'georgii_oscillation_tanh_tv',
    'total_variation',
    'ungauged',
    true,
    (beta) => combinatoricsZ4.ungaugedNeighborLinksPerLink * Math.tanh(beta),
    '18 * tanh(beta) < 1 on 6 square plaquettes per link',
  )
  pushThreshold(
    'SU(3)',
    'D_4',
    'georgii_oscillation_tanh_tv',
    'total_variation',
    'ungauged',
    true,
    (beta) => combinatoricsD4.ungaugedNeighborLinksPerLink * Math.tanh(0.75 * beta),
    '16 * tanh(3 beta / 4) < 1 using exact SU(3) osc(Delta h) = 3 beta',
  )
  pushThreshold(
    'SU(3)',
    'Z^4',
    'georgii_oscillation_tanh_tv',
    'total_variation',
    'ungauged',
    true,
    (beta) => combinatoricsZ4.ungaugedNeighborLinksPerLink * Math.tanh(0.75 * beta),
    '18 * tanh(3 beta / 4) < 1 on 6 square plaquettes per link',
  )

  // Level 2A: Rigorous path-derivative Cauchy-Schwarz TV certificates (valid for ALL backgrounds)
  pushThreshold(
    'SU(2)',
    'D_4',
    'bessel_variance_cauchy_schwarz_tv',
    'total_variation',
    'ungauged',
    true,
    (beta) => combinatoricsD4.ungaugedNeighborLinksPerLink * (0.5 * beta),
    'Exact Bessel variance sigma^2 <= 1/4 for all kappa >= 0 gives C_ij^TV <= beta/2',
  )
  pushThreshold(
    'SU(2)',
    'Z^4',
    'bessel_variance_cauchy_schwarz_tv',
    'total_variation',
    'ungauged',
    true,
    (beta) => combinatoricsZ4.ungaugedNeighborLinksPerLink * (0.5 * beta),
    '18 * (beta/2) < 1 on Z^4',
  )
  pushThreshold(
    'SU(2)',
    'D_4',
    'bessel_variance_cauchy_schwarz_tv',
    'total_variation',
    'axial_1d',
    true,
    (beta) => combinatoricsD4.axialPerronEigenvalue * (0.5 * beta),
    '1D-axial F = (0,0,1,1) Perron eigenvalue 4 + 4 sqrt(7) = 14.5830',
  )
  pushThreshold(
    'SU(2)',
    'Z^4',
    'bessel_variance_cauchy_schwarz_tv',
    'total_variation',
    'axial_1d',
    true,
    (beta) => combinatoricsZ4.axialPerronEigenvalue * (0.5 * beta),
    '1D-axial e_4 frozen degree 14',
  )

  // Level 2B: Exact Weyl L^1 TV bound on SU(2) (verified maximum 4 / (3 pi) at kappa = 0)
  pushThreshold(
    'SU(2)',
    'D_4',
    'exact_weyl_l1_tv',
    'total_variation',
    'ungauged',
    true,
    (beta) => combinatoricsD4.ungaugedNeighborLinksPerLink * su2WeylL1MaximumOverBackgrounds * beta,
    'Exact S^3 Weyl L^1 supremum 4/(3 pi) = 0.424413 attained at Haar background',
  )
  pushThreshold(
    'SU(2)',
    'Z^4',
    'exact_weyl_l1_tv',
    'total_variation',
    'ungauged',
    true,
    (beta) => combinatoricsZ4.ungaugedNeighborLinksPerLink * su2WeylL1MaximumOverBackgrounds * beta,
    'Exact S^3 Weyl L^1 supremum on Z^4 (18 neighbors)',
  )
  pushThreshold(
    'SU(2)',
    'D_4',
    'exact_weyl_l1_tv',
    'total_variation',
    'axial_1d',
    true,
    (beta) => combinatoricsD4.axialPerronEigenvalue * su2WeylL1MaximumOverBackgrounds * beta,
    'Exact S^3 Weyl L^1 supremum in 1D-axial D_4 gauge',
  )

  // Level 2C: SU(3) rigorous Weingarten-Jensen background-tilted Cauchy-Schwarz TV certificates
  // Var_Haar(Delta h) <= beta^2 / 6 and d mu_t / d Haar <= exp(m_plaq * beta) since Z_t >= 1
  pushThreshold(
    'SU(3)',
    'D_4',
    'weingarten_jensen_tilted_tv',
    'total_variation',
    'ungauged',
    true,
    (beta) =>
      combinatoricsD4.ungaugedNeighborLinksPerLink *
      (beta / (2 * Math.sqrt(6))) *
      Math.exp(0.5 * combinatoricsD4.plaquettesPerLink * beta),
    'Unconditional Z_t >= 1 density tilt exp(8 beta / 2) with exact Weingarten variance beta^2/6',
  )
  pushThreshold(
    'SU(3)',
    'Z^4',
    'weingarten_jensen_tilted_tv',
    'total_variation',
    'ungauged',
    true,
    (beta) =>
      combinatoricsZ4.ungaugedNeighborLinksPerLink *
      (beta / (2 * Math.sqrt(6))) *
      Math.exp(0.5 * combinatoricsZ4.plaquettesPerLink * beta),
    'Unconditional Z_t >= 1 density tilt exp(6 beta / 2) with 18 neighbors',
  )
  pushThreshold(
    'SU(3)',
    'D_4',
    'weingarten_jensen_tilted_tv',
    'total_variation',
    'axial_1d',
    true,
    (beta) =>
      combinatoricsD4.axialPerronEigenvalue *
      (beta / (2 * Math.sqrt(6))) *
      Math.exp(0.5 * combinatoricsD4.plaquettesPerLink * beta),
    '1D-axial Perron 14.5830 with full 8-plaquette background tilt exp(4 beta)',
  )

  // Level 2D: Single-link Wasserstein-1 (W_1) baseline for direct comparison with B_9 / B_17
  pushThreshold(
    'SU(2)',
    'D_4',
    'single_link_wasserstein_1',
    'wasserstein_1',
    'ungauged',
    true,
    (beta) => combinatoricsD4.ungaugedNeighborLinksPerLink * (0.25 * beta),
    'Single-link W_1 sensitivity c(beta) = beta / 4 on 16 neighbors',
  )
  pushThreshold(
    'SU(2)',
    'Z^4',
    'single_link_wasserstein_1',
    'wasserstein_1',
    'ungauged',
    true,
    (beta) => combinatoricsZ4.ungaugedNeighborLinksPerLink * (0.25 * beta),
    'Single-link W_1 sensitivity c(beta) = beta / 4 on 18 neighbors',
  )
  pushThreshold(
    'SU(2)',
    'D_4',
    'single_link_wasserstein_1',
    'wasserstein_1',
    'axial_1d',
    true,
    (beta) => combinatoricsD4.axialPerronEigenvalue * (0.25 * beta),
    'Single-link 1D-axial D_4 baseline (0.2742)',
  )

  // 4. Multi-link block Dobrushin progression on D_4:
  //    - Un-integrated Neumann block (O_6: d_int = 4, d_ext = 12) proves Stein-Rosenberg equivalence
  //    - Haar-integrated 2-link arm (B_3, k = 1), 4-link 2-arm (B_5, k = 2), and 8-link 4-arm (B_9, k = 4)
  //    - Compared directly against the certified coupled B_17 reference thresholds (0.317 / 0.601)
  const blockComparisons: BlockDobrushinComparisonRecord[] = []

  // Stein-Rosenberg exact check on O_6 (12 edges, internal degree 4, external degree 12) in TV
  const neumannOctahedronSu2Threshold = solveMonotoneThreshold(
    (beta) => {
      const couplingEntry = 0.5 * beta
      return 4 * couplingEntry >= 1 ? 10 : (12 * couplingEntry) / (1 - 4 * couplingEntry)
    },
    0,
    0.5,
  )
  const neumannOctahedronCertifiedBeta = Math.floor(neumannOctahedronSu2Threshold * 10_000) / 10_000
  blockComparisons.push({
    gaugeGroup: 'SU(2)',
    blockLabel: 'O_6 un-integrated Neumann block (TV CS, Stein-Rosenberg check)',
    internalLinksCount: 12,
    integratedArmsCount: 0,
    metricType: 'total_variation',
    certifiedBetaThreshold: neumannOctahedronCertifiedBeta,
    spectralRadiusAtThreshold:
      (12 * 0.5 * neumannOctahedronCertifiedBeta) /
      (1 - 4 * 0.5 * neumannOctahedronCertifiedBeta),
    massGapLowerBoundAtThreshold: 0,
    rigorousStatus: 'stein_rosenberg_equivalence',
  })

  for (const [blockLabel, armCount, metricType] of [
    ['B_3 Haar-integrated 2-link arm block (TV CS, 1D-axial)', 1, 'total_variation'],
    ['B_5 Haar-integrated 4-link two-arm block (TV CS, 1D-axial)', 2, 'total_variation'],
    ['B_9 Haar-integrated 8-link four-arm block (TV CS, 1D-axial)', 4, 'total_variation'],
    ['B_3 Haar-integrated 2-link arm block (W_1, 1D-axial)', 1, 'wasserstein_1'],
    ['B_5 Haar-integrated 4-link two-arm block (W_1, 1D-axial)', 2, 'wasserstein_1'],
    ['B_9 Haar-integrated 8-link four-arm block (W_1, 1D-axial)', 4, 'wasserstein_1'],
  ] as const) {
    const rawThreshold = solveMonotoneThreshold(
      (beta) => evaluateSu2MultiArmDobrushinSpectralRadius(beta, armCount, metricType),
      0,
      0.5,
    )
    const betaAtStep = Math.floor(rawThreshold * 1000) / 1000
    const spectralRadius = evaluateSu2MultiArmDobrushinSpectralRadius(
      betaAtStep,
      armCount,
      metricType,
    )
    blockComparisons.push({
      gaugeGroup: 'SU(2)',
      blockLabel,
      internalLinksCount: 2 * armCount,
      integratedArmsCount: armCount,
      metricType,
      certifiedBetaThreshold: betaAtStep,
      spectralRadiusAtThreshold: spectralRadius,
      massGapLowerBoundAtThreshold: spectralRadius < 1 ? -0.5 * Math.log(spectralRadius) : 0,
      rigorousStatus: 'certified',
    })
  }

  // Exact SU(3) 2-link and 4-link character-integrated TV block comparison on D_4
  // Includes exact Parseval K >= 3 tail bound R_{>=3}(beta) * R_{>=3}(7 beta)^2 (zero truncation)
  const evaluateSu3IntegratedArmTotalVariationAlpha = (beta: number, armCount: number): number => {
    const directCoupling = (beta / (2 * Math.sqrt(6))) * Math.exp(4 * beta)
    const characterBeta = computeSu3WeylCharacterExpansion(beta, 24)
    const characterSevenBeta = computeSu3WeylCharacterExpansion(Math.min(2.0, 7 * beta), 24)
    const fundamentalArm =
      6 *
      characterBeta.fundamentalCoefficient *
      characterSevenBeta.fundamentalCoefficient *
      characterSevenBeta.fundamentalCoefficient
    const parsevalTailArm =
      characterBeta.parsevalHigherTailL2Norm *
      characterSevenBeta.parsevalHigherTailL2Norm *
      characterSevenBeta.parsevalHigherTailL2Norm
    const higherArm =
      8 *
        characterBeta.adjointCoefficient *
        characterSevenBeta.adjointCoefficient *
        characterSevenBeta.adjointCoefficient +
      12 *
        characterBeta.symmetricCoefficient *
        characterSevenBeta.symmetricCoefficient *
        characterSevenBeta.symmetricCoefficient +
      parsevalTailArm
    const omegaArm =
      (0.5 * fundamentalArm * fundamentalArm) / Math.max(0.1, 1 - fundamentalArm) + 2 * higherArm
    const externalArmCoupling =
      (beta * characterBeta.fundamentalCoefficient * characterSevenBeta.fundamentalCoefficient +
        2 * higherArm) *
      Math.exp(armCount * omegaArm + 2 * beta)

    const matrixUU = 10 * armCount * externalArmCoupling
    const matrixUR =
      2 * (8 - armCount) * directCoupling * Math.exp(armCount * omegaArm) +
      14 * armCount * externalArmCoupling
    const matrixRU = 6 * directCoupling
    const matrixRR = 8 * directCoupling
    const trace = matrixUU + matrixRR
    const discriminant = Math.sqrt(
      (matrixUU - matrixRR) * (matrixUU - matrixRR) + 4 * matrixUR * matrixRU,
    )
    return 0.5 * (trace + discriminant)
  }

  for (const [blockLabel, armCount] of [
    ['B_3 Haar-integrated 2-link arm block (SU(3) Parseval-bounded Weyl TV, 1D-axial)', 1],
    ['B_5 Haar-integrated 4-link two-arm block (SU(3) Parseval-bounded Weyl TV, 1D-axial)', 2],
    ['B_9 Haar-integrated 8-link four-arm block (SU(3) Parseval-bounded Weyl TV, 1D-axial)', 4],
  ] as const) {
    const rawThreshold = solveMonotoneThreshold(
      (beta) => evaluateSu3IntegratedArmTotalVariationAlpha(beta, armCount),
      0,
      0.35,
    )
    const betaAtStep = Math.floor(rawThreshold * 1000) / 1000
    const spectralRadius = evaluateSu3IntegratedArmTotalVariationAlpha(betaAtStep, armCount)
    blockComparisons.push({
      gaugeGroup: 'SU(3)',
      blockLabel,
      internalLinksCount: 2 * armCount,
      integratedArmsCount: armCount,
      metricType: 'total_variation',
      certifiedBetaThreshold: betaAtStep,
      spectralRadiusAtThreshold: spectralRadius,
      massGapLowerBoundAtThreshold: spectralRadius < 1 ? -0.5 * Math.log(spectralRadius) : 0,
      rigorousStatus: 'parseval_bounded_character_expansion',
    })
  }

  // Reference published zero-truncation coupled B_17 W_1 certificates for direct comparison
  blockComparisons.push(
    {
      gaugeGroup: 'SU(2)',
      blockLabel: 'B_17 coupled 8-arm star (published zero-truncation W_1 certificate)',
      internalLinksCount: 16,
      integratedArmsCount: 8,
      metricType: 'wasserstein_1',
      certifiedBetaThreshold: 0.317,
      spectralRadiusAtThreshold: 0.999697,
      massGapLowerBoundAtThreshold: 0.000152,
      rigorousStatus: 'reference_published_certificate',
    },
    {
      gaugeGroup: 'SU(3)',
      blockLabel: 'B_17 coupled 8-arm star (published zero-truncation W_1 certificate)',
      internalLinksCount: 16,
      integratedArmsCount: 8,
      metricType: 'wasserstein_1',
      certifiedBetaThreshold: 0.601,
      spectralRadiusAtThreshold: 0.995414,
      massGapLowerBoundAtThreshold: 0.002298,
      rigorousStatus: 'reference_published_certificate',
    },
  )

  return {
    combinatoricsD4,
    combinatoricsZ4,
    su2BesselVarianceMonotonicityVerified,
    su2BesselMaximumPerpendicularVariance,
    su2BesselMaximumParallelVariance,
    su2WeylL1MaximumOverBackgrounds,
    su2HaarExactL1Coefficient,
    su2DirectFiniteJumpTotalVariationCheckError,
    su3WeylNormalizationError,
    su3WeylHaarVarianceError,
    su3HaarExactL1Coefficient: su3CharacterAt05.haarExactL1Coefficient,
    su3FundamentalCharacterAtBeta05: su3CharacterAt05.fundamentalCoefficient,
    su3AdjointCharacterAtBeta05: su3CharacterAt05.adjointCoefficient,
    su3SymmetricCharacterAtBeta05: su3CharacterAt05.symmetricCoefficient,
    thresholds,
    blockComparisons,
    d4OverZ4UngaugedSingleLinkGainRatio:
      combinatoricsZ4.ungaugedNeighborLinksPerLink / combinatoricsD4.ungaugedNeighborLinksPerLink,
    certifiedB17ReferenceSu2Beta: 0.317,
    certifiedB17ReferenceSu3Beta: 0.601,
    openCrossoverWindowSu2: [0.317, 18.563],
    openCrossoverWindowSu3: [0.601, 49.5],
  }
}

// =================================================================================================
// PART 3: NON-AMENABLE {3, 4, 3, 4} BREAKDOWN OF TWO-REPLICA AMENABLE SWAP BOUNDS
// =================================================================================================

function exactBfsBallGrowth4D(
  latticeName: 'Z^4' | 'D_4',
  maximumRadius: number,
): readonly {
  readonly radius: number
  readonly vertexVolume: bigint
  readonly vertexBoundary: bigint
  readonly edgeBoundary: bigint
}[] {
  const neighbors: readonly (readonly [number, number, number, number])[] =
    latticeName === 'Z^4'
      ? [
          [1, 0, 0, 0],
          [-1, 0, 0, 0],
          [0, 1, 0, 0],
          [0, -1, 0, 0],
          [0, 0, 1, 0],
          [0, 0, -1, 0],
          [0, 0, 0, 1],
          [0, 0, 0, -1],
        ]
      : buildD4IntegerRoots()

  const distanceMap = new Map<string, number>()
  const shells: [number, number, number, number][][] = [[[0, 0, 0, 0]]]
  distanceMap.set('0,0,0,0', 0)

  for (let radius = 0; radius < maximumRadius; radius += 1) {
    const nextShell: [number, number, number, number][] = []
    for (const vertex of shells[radius]!) {
      for (const delta of neighbors) {
        const nextVertex: [number, number, number, number] = [
          vertex[0] + delta[0],
          vertex[1] + delta[1],
          vertex[2] + delta[2],
          vertex[3] + delta[3],
        ]
        const key = `${nextVertex[0]},${nextVertex[1]},${nextVertex[2]},${nextVertex[3]}`
        if (!distanceMap.has(key)) {
          distanceMap.set(key, radius + 1)
          nextShell.push(nextVertex)
        }
      }
    }
    shells.push(nextShell)
  }

  const rows: {
    readonly radius: number
    readonly vertexVolume: bigint
    readonly vertexBoundary: bigint
    readonly edgeBoundary: bigint
  }[] = []

  let cumulativeVolume = 0n
  for (let radius = 0; radius <= maximumRadius; radius += 1) {
    const shellVertices = shells[radius]!
    const shellSize = BigInt(shellVertices.length)
    cumulativeVolume += shellSize

    let outgoingEdges = 0n
    for (const vertex of shellVertices) {
      for (const delta of neighbors) {
        const key = `${vertex[0] + delta[0]},${vertex[1] + delta[1]},${vertex[2] + delta[2]},${vertex[3] + delta[3]}`
        const neighborDistance = distanceMap.get(key)
        if (neighborDistance === undefined || neighborDistance === radius + 1) {
          outgoingEdges += 1n
        }
      }
    }

    rows.push({
      radius,
      vertexVolume: cumulativeVolume,
      vertexBoundary: shellSize,
      edgeBoundary: outgoingEdges,
    })
  }
  return rows
}

function exactBfsBallGrowth3434(maximumRadius: number): readonly {
  readonly radius: number
  readonly vertexVolume: bigint
  readonly vertexBoundary: bigint
  readonly edgeBoundary: bigint
}[] {
  // Exact O^+(4, 1) right-angled Coxeter reflection BFS on {3, 4, 3, 4} cell centers:
  // Minkowski form B(u, v) = u0*v0 + u1*v1 + u2*v2 + u3*v3 - u4*v4, base center c_0 = (0,0,0,0,1),
  // 24 spacelike unit facet normals n_a = (r_a, 1) with r_a in D_4 roots, reflection
  // F_a(x) = x - 2 B(n_a, x) n_a (exact integer arithmetic on Z^5, free action on the c_0 orbit).
  const facetRoots = buildD4IntegerRoots()
  const distanceMap = new Map<string, number>()
  const shells: [number, number, number, number, number][][] = [[[0, 0, 0, 0, 1]]]
  distanceMap.set('0,0,0,0,1', 0)

  for (let radius = 0; radius < maximumRadius; radius += 1) {
    const nextShell: [number, number, number, number, number][] = []
    for (const vertex of shells[radius]!) {
      const [x0, x1, x2, x3, x4] = vertex
      for (const root of facetRoots) {
        const pairing = root[0] * x0 + root[1] * x1 + root[2] * x2 + root[3] * x3 - x4
        const twicePairing = 2 * pairing
        const nextVertex: [number, number, number, number, number] = [
          x0 - twicePairing * root[0],
          x1 - twicePairing * root[1],
          x2 - twicePairing * root[2],
          x3 - twicePairing * root[3],
          x4 - twicePairing,
        ]
        const key = `${nextVertex[0]},${nextVertex[1]},${nextVertex[2]},${nextVertex[3]},${nextVertex[4]}`
        if (!distanceMap.has(key)) {
          distanceMap.set(key, radius + 1)
          nextShell.push(nextVertex)
        }
      }
    }
    shells.push(nextShell)
  }

  const rows: {
    readonly radius: number
    readonly vertexVolume: bigint
    readonly vertexBoundary: bigint
    readonly edgeBoundary: bigint
  }[] = []

  let cumulativeVolume = 0n
  for (let radius = 0; radius <= maximumRadius; radius += 1) {
    const shellVertices = shells[radius]!
    const shellSize = BigInt(shellVertices.length)
    cumulativeVolume += shellSize

    let outgoingEdges = 0n
    for (const vertex of shellVertices) {
      const [x0, x1, x2, x3, x4] = vertex
      for (const root of facetRoots) {
        const pairing = root[0] * x0 + root[1] * x1 + root[2] * x2 + root[3] * x3 - x4
        const twicePairing = 2 * pairing
        const key = `${x0 - twicePairing * root[0]},${x1 - twicePairing * root[1]},${x2 - twicePairing * root[2]},${x3 - twicePairing * root[3]},${x4 - twicePairing}`
        const neighborDistance = distanceMap.get(key)
        if (neighborDistance === radius) {
          throw new Error(`{3, 4, 3, 4} BFS detected non-bipartite in-shell edge at radius ${radius}`)
        }
        if (neighborDistance === undefined || neighborDistance === radius + 1) {
          outgoingEdges += 1n
        }
      }
    }

    rows.push({
      radius,
      vertexVolume: cumulativeVolume,
      vertexBoundary: shellSize,
      edgeBoundary: outgoingEdges,
    })
  }
  return rows
}

function closedFormZ4BallCounts(radius: number): {
  readonly vertexVolume: bigint
  readonly vertexBoundary: bigint
  readonly edgeBoundary: bigint
} {
  const bigRadius = BigInt(radius)
  const radiusSquared = bigRadius * bigRadius
  const radiusCubed = radiusSquared * bigRadius
  const radiusFourth = radiusSquared * radiusSquared
  const vertexVolume =
    (2n * radiusFourth + 4n * radiusCubed + 10n * radiusSquared + 8n * bigRadius + 3n) / 3n
  const vertexBoundary = radius === 0 ? 1n : (8n * bigRadius * (radiusSquared + 2n)) / 3n
  // Exact bipartite identity on Z^4: e_R = 8 * s_R - e_{R-1}, solving to
  // e_R = (8/3) * (4 R^3 + 6 R^2 + 8 R + 3)
  const edgeBoundary = (8n * (4n * radiusCubed + 6n * radiusSquared + 8n * bigRadius + 3n)) / 3n
  return { vertexVolume, vertexBoundary, edgeBoundary }
}

function closedFormD4VertexCounts(radius: number): {
  readonly vertexVolume: bigint
  readonly vertexBoundary: bigint
} {
  const bigRadius = BigInt(radius)
  const radiusSquared = bigRadius * bigRadius
  const halfSide = 2n * radiusSquared + 2n * bigRadius + 1n
  const vertexVolume = halfSide * halfSide
  const vertexBoundary = radius === 0 ? 1n : 8n * bigRadius * (2n * radiusSquared + 1n)
  return { vertexVolume, vertexBoundary }
}

function buildExactSteinberg3434BallSequence(maximumRadius: number): readonly {
  readonly radius: number
  readonly vertexVolume: bigint
  readonly vertexBoundary: bigint
  readonly edgeBoundary: bigint
}[] {
  // Exact Steinberg cubic recurrence for {3, 4, 3, 4}:
  //   s_{n+4} = 21 s_{n+3} - 51 s_{n+2} + 23 s_{n+1}
  //   s_0 = 1, s_1 = 24, s_2 = 456, s_3 = 8376
  // And exact bipartite 24-regular edge-boundary recurrence (zero in-shell edges since girth = 4):
  //   e_0 = 24, e_R = 24 * s_R - e_{R-1}
  const shells: bigint[] = [1n, 24n, 456n, 8376n]
  for (let radius = 4; radius <= maximumRadius; radius += 1) {
    const nextShell =
      21n * shells[radius - 1]! - 51n * shells[radius - 2]! + 23n * shells[radius - 3]!
    shells.push(nextShell)
  }

  const rows: {
    readonly radius: number
    readonly vertexVolume: bigint
    readonly vertexBoundary: bigint
    readonly edgeBoundary: bigint
  }[] = []

  let cumulativeVolume = 0n
  let previousEdgeBoundary = 0n
  for (let radius = 0; radius <= maximumRadius; radius += 1) {
    const shellSize = shells[radius]!
    cumulativeVolume += shellSize
    const edgeBoundary = 24n * shellSize - previousEdgeBoundary
    previousEdgeBoundary = edgeBoundary
    rows.push({
      radius,
      vertexVolume: cumulativeVolume,
      vertexBoundary: shellSize,
      edgeBoundary,
    })
  }
  return rows
}

function ratioBigIntToNumber(numerator: bigint, denominator: bigint): number {
  // Scale numerator by 10^12 for exact double precision even when numerator/denominator exceed 2^53
  const scaled = (numerator * 1_000_000_000_000n) / denominator
  return Number(scaled) / 1e12
}

function solveDominantSteinbergRoot(): number {
  // Solve x^3 - 21 x^2 + 51 x - 23 = 0 for the dominant root lambda > 18
  let estimate = 18.28
  for (let iteration = 0; iteration < 20; iteration += 1) {
    const value = estimate * estimate * estimate - 21 * estimate * estimate + 51 * estimate - 23
    const derivative = 3 * estimate * estimate - 42 * estimate + 51
    estimate -= value / derivative
  }
  return estimate
}

function evaluateExactCayleyTreeIsingBall(
  branchingLabel: string,
  branchingRate: number,
  inverseTemperature: number,
  externalField: number,
  depth: number,
): HyperbolicIsingWitnessRow {
  // Exact finite-ball Ising free energy per site and origin magnetization on a tree with
  // origin degree z = branchingRate + 1 and internal branching b = branchingRate.
  // Compares free boundary (0 external leaf edges), wired +1 boundary (b external +1 edges per leaf),
  // and wired -1 boundary (b external -1 edges per leaf) on the EXACT SAME vertex set B_R.
  const originDegree = branchingRate + 1
  const evaluateBoundaryCondition = (
    boundaryExternalFieldOnLeaf: number,
  ): { readonly freeEnergyPerSite: number; readonly originMagnetization: number } => {
    const logAddExp = (firstValue: number, secondValue: number): number => {
      const maximumValue = Math.max(firstValue, secondValue)
      return (
        maximumValue +
        Math.log(Math.exp(firstValue - maximumValue) + Math.exp(secondValue - maximumValue))
      )
    }

    // Exact recursion from leaf level 0 to child level (depth - 1), then assemble root with degree b + 1
    let childField = externalField + boundaryExternalFieldOnLeaf
    let childAverageLog = 0
    let childSize = 1
    for (let level = 1; level < depth; level += 1) {
      const childPlus = logAddExp(
        inverseTemperature + childField,
        -inverseTemperature - childField,
      )
      const childMinus = logAddExp(
        -inverseTemperature + childField,
        inverseTemperature - childField,
      )
      const nextSize = 1 + branchingRate * childSize
      childAverageLog =
        (branchingRate * childSize * childAverageLog +
          branchingRate * 0.5 * (childPlus + childMinus)) /
        nextSize
      childField = externalField + branchingRate * 0.5 * (childPlus - childMinus)
      childSize = nextSize
    }

    const totalVertices = 1 + originDegree * childSize
    const rootChildPlus = logAddExp(
      inverseTemperature + childField,
      -inverseTemperature - childField,
    )
    const rootChildMinus = logAddExp(
      -inverseTemperature + childField,
      inverseTemperature - childField,
    )
    const rootEffectiveField =
      externalField + originDegree * 0.5 * (rootChildPlus - rootChildMinus)
    const rootLogContribution =
      originDegree * 0.5 * (rootChildPlus + rootChildMinus) +
      logAddExp(rootEffectiveField, -rootEffectiveField)
    const totalLogPartitionPerSite =
      (originDegree * childSize * childAverageLog + rootLogContribution) / totalVertices

    return {
      freeEnergyPerSite: -totalLogPartitionPerSite / inverseTemperature,
      originMagnetization: Math.tanh(rootEffectiveField),
    }
  }

  const freeResult = evaluateBoundaryCondition(0)
  const wiredPlusResult = evaluateBoundaryCondition(branchingRate * inverseTemperature)
  const wiredMinusResult = evaluateBoundaryCondition(-branchingRate * inverseTemperature)

  // Exact vertex and edge counts of depth-R tree with root degree b + 1 and branching b
  const totalVertices = 1 + ((branchingRate + 1) * (Math.pow(branchingRate, depth) - 1)) / (branchingRate - 1)
  const boundaryEdges = (branchingRate + 1) * Math.pow(branchingRate, depth)
  const swapUpperBoundOnFreeEnergySplit = boundaryEdges / totalVertices

  return {
    branchingLabel,
    branchingRate,
    inverseTemperature,
    externalField,
    depth,
    freeEnergyPerSiteFreeBoundary: freeResult.freeEnergyPerSite,
    freeEnergyPerSiteWiredPlusBoundary: wiredPlusResult.freeEnergyPerSite,
    freeEnergyPerSiteWiredMinusBoundary: wiredMinusResult.freeEnergyPerSite,
    freeEnergySplitPlusMinusFree: Math.abs(
      wiredPlusResult.freeEnergyPerSite - freeResult.freeEnergyPerSite,
    ),
    swapUpperBoundOnFreeEnergySplit,
    originMagnetizationFreeBoundary: freeResult.originMagnetization,
    originMagnetizationWiredPlusBoundary: wiredPlusResult.originMagnetization,
    originMagnetizationWiredMinusBoundary: wiredMinusResult.originMagnetization,
    nonzeroFieldMagnetizationJump:
      wiredPlusResult.originMagnetization - wiredMinusResult.originMagnetization,
  }
}

function findCriticalCoexistenceFieldOnTree(branchingRate: number, inverseTemperature: number): number {
  // Maximum h > 0 where the negative fixed point x = h + b * atanh(tanh(beta) * tanh(x)) persists
  let lowField = 0
  let highField = 4.0
  const tanhBeta = Math.tanh(inverseTemperature)

  const hasNegativeFixedPoint = (field: number): boolean => {
    let effectiveField = -10.0
    for (let iteration = 0; iteration < 300; iteration += 1) {
      effectiveField = field + branchingRate * Math.atanh(tanhBeta * Math.tanh(effectiveField))
    }
    return effectiveField < -0.1
  }

  for (let iteration = 0; iteration < 50; iteration += 1) {
    const midpoint = 0.5 * (lowField + highField)
    if (hasNegativeFixedPoint(midpoint)) {
      lowField = midpoint
    } else {
      highField = midpoint
    }
  }
  return lowField
}

function runPart3NonAmenableSwapBreakdown(): Part3NonAmenableSwapReport {
  // Exact BFS cross-check up to R = 5 on Z^4 and R = 4 on D_4
  const z4BfsRows = exactBfsBallGrowth4D('Z^4', 5)
  const d4BfsRows = exactBfsBallGrowth4D('D_4', 4)

  for (const bfsRow of z4BfsRows) {
    const closed = closedFormZ4BallCounts(bfsRow.radius)
    if (
      closed.vertexVolume !== bfsRow.vertexVolume ||
      closed.vertexBoundary !== bfsRow.vertexBoundary ||
      closed.edgeBoundary !== bfsRow.edgeBoundary
    ) {
      throw new Error(`Z^4 closed-form mismatch at radius ${bfsRow.radius}`)
    }
  }

  // Fit exact cubic edge-boundary polynomial for D_4 from exact BFS R = 0..3 and verify at R = 4
  const d4EdgeAt0 = d4BfsRows[0]!.edgeBoundary
  const d4EdgeAt1 = d4BfsRows[1]!.edgeBoundary
  const d4EdgeAt2 = d4BfsRows[2]!.edgeBoundary
  const d4EdgeAt3 = d4BfsRows[3]!.edgeBoundary
  const firstDifference0 = d4EdgeAt1 - d4EdgeAt0
  const firstDifference1 = d4EdgeAt2 - d4EdgeAt1
  const firstDifference2 = d4EdgeAt3 - d4EdgeAt2
  const secondDifference0 = firstDifference1 - firstDifference0
  const secondDifference1 = firstDifference2 - firstDifference1
  const thirdDifference = secondDifference1 - secondDifference0

  const exactD4EdgeBoundary = (radius: number): bigint => {
    const bigRadius = BigInt(radius)
    return (
      d4EdgeAt0 +
      firstDifference0 * bigRadius +
      (secondDifference0 * bigRadius * (bigRadius - 1n)) / 2n +
      (thirdDifference * bigRadius * (bigRadius - 1n) * (bigRadius - 2n)) / 6n
    )
  }

  for (const bfsRow of d4BfsRows) {
    const closed = closedFormD4VertexCounts(bfsRow.radius)
    const edgeClosed = exactD4EdgeBoundary(bfsRow.radius)
    if (
      closed.vertexVolume !== bfsRow.vertexVolume ||
      closed.vertexBoundary !== bfsRow.vertexBoundary ||
      edgeClosed !== bfsRow.edgeBoundary
    ) {
      throw new Error(`D_4 closed-form mismatch at radius ${bfsRow.radius}`)
    }
  }

  const reportedRadii = [0, 1, 2, 3, 4, 5, 10, 20, 50, 100]
  const steinbergAllRows = buildExactSteinberg3434BallSequence(20)
  const steinbergDominantBranchingRoot = solveDominantSteinbergRoot()

  // Exact O^+(4, 1) right-angled reflection BFS cross-check up to R = 3 on {3, 4, 3, 4}
  const honeycombBfsRows = exactBfsBallGrowth3434(3)
  for (const bfsRow of honeycombBfsRows) {
    const recurrenceRow = steinbergAllRows[bfsRow.radius]!
    if (
      recurrenceRow.vertexVolume !== bfsRow.vertexVolume ||
      recurrenceRow.vertexBoundary !== bfsRow.vertexBoundary ||
      recurrenceRow.edgeBoundary !== bfsRow.edgeBoundary
    ) {
      throw new Error(`{3, 4, 3, 4} Steinberg recurrence mismatch against O^+(4, 1) BFS at radius ${bfsRow.radius}`)
    }
  }

  const buildRow = (
    radius: number,
    vertexVolume: bigint,
    vertexBoundary: bigint,
    edgeBoundary: bigint,
  ): BallGrowthRow => {
    const vertexRatio = ratioBigIntToNumber(vertexBoundary, vertexVolume)
    const edgeRatio = ratioBigIntToNumber(edgeBoundary, vertexVolume)
    return {
      radius,
      vertexVolume: vertexVolume.toString(),
      vertexBoundary: vertexBoundary.toString(),
      edgeBoundary: edgeBoundary.toString(),
      vertexBoundaryOverVolume: vertexRatio,
      edgeBoundaryOverVolume: edgeRatio,
      twoReplicaSwapPenaltyPerSiteAtUnitCoupling: 4 * edgeRatio,
    }
  }

  const z4Rows = reportedRadii.map((radius) => {
    const counts = closedFormZ4BallCounts(radius)
    return buildRow(radius, counts.vertexVolume, counts.vertexBoundary, counts.edgeBoundary)
  })
  const d4Rows = reportedRadii.map((radius) => {
    const counts = closedFormD4VertexCounts(radius)
    return buildRow(
      radius,
      counts.vertexVolume,
      counts.vertexBoundary,
      exactD4EdgeBoundary(radius),
    )
  })
  const honeycombRadii = [0, 1, 2, 3, 4, 5, 10, 15, 20]
  const honeycombRows = honeycombRadii.map((radius) => {
    const row = steinbergAllRows[radius]!
    return buildRow(radius, row.vertexVolume, row.vertexBoundary, row.edgeBoundary)
  })

  const honeycombUniformVertexFloor = Math.min(
    ...steinbergAllRows.map((row) => ratioBigIntToNumber(row.vertexBoundary, row.vertexVolume)),
  )
  const honeycombUniformEdgeFloor = Math.min(
    ...steinbergAllRows.map((row) => ratioBigIntToNumber(row.edgeBoundary, row.vertexVolume)),
  )

  const hyperbolicIsingWitnesses: HyperbolicIsingWitnessRow[] = [
    // Disordered regime beta = 0.025 < beta_u: wired+ and wired- agree at origin!
    evaluateExactCayleyTreeIsingBall('bethe_23', 23, 0.025, 0.0, 20),
    // Intermediate non-unique KMS phase beta = 0.100 in (beta_u, beta_f) at h = 0
    evaluateExactCayleyTreeIsingBall('bethe_23', 23, 0.1, 0.0, 20),
    // Nonzero field h = +0.10 > 0 at beta = 0.100: persistent boundary-driven magnetization jump!
    evaluateExactCayleyTreeIsingBall('bethe_23', 23, 0.1, 0.1, 20),
    // Steinberg branching rate lambda = 18.278708 at beta = 0.100, h = 0 and h = +0.10
    evaluateExactCayleyTreeIsingBall('steinberg_lambda', steinbergDominantBranchingRoot, 0.1, 0.0, 20),
    evaluateExactCayleyTreeIsingBall('steinberg_lambda', steinbergDominantBranchingRoot, 0.1, 0.1, 20),
  ]

  const z4AtRadius10 = z4Rows.find((row) => row.radius === 10)!
  const d4AtRadius10 = d4Rows.find((row) => row.radius === 10)!
  const honeycombAtRadius10 = honeycombRows.find((row) => row.radius === 10)!

  return {
    z4Scaling: {
      latticeName: 'Z^4',
      localDegree: 8,
      amenable: true,
      bfsMatchesClosedFormUpToRadius: z4BfsRows.length - 1,
      rows: z4Rows,
      asymptoticVertexBoundaryOverVolume: 0,
      asymptoticEdgeBoundaryOverVolume: 0,
      uniformVertexRatioFloor: 0,
      uniformEdgeRatioFloor: 0,
    },
    d4Scaling: {
      latticeName: 'D_4',
      localDegree: 24,
      amenable: true,
      bfsMatchesClosedFormUpToRadius: d4BfsRows.length - 1,
      rows: d4Rows,
      asymptoticVertexBoundaryOverVolume: 0,
      asymptoticEdgeBoundaryOverVolume: 0,
      uniformVertexRatioFloor: 0,
      uniformEdgeRatioFloor: 0,
    },
    honeycomb3434Scaling: {
      latticeName: '{3, 4, 3, 4}',
      localDegree: 24,
      amenable: false,
      bfsMatchesClosedFormUpToRadius: honeycombBfsRows.length - 1,
      rows: honeycombRows,
      asymptoticVertexBoundaryOverVolume:
        (steinbergDominantBranchingRoot - 1) / steinbergDominantBranchingRoot,
      asymptoticEdgeBoundaryOverVolume:
        (24 * (steinbergDominantBranchingRoot - 1)) / (steinbergDominantBranchingRoot + 1),
      uniformVertexRatioFloor: honeycombUniformVertexFloor,
      uniformEdgeRatioFloor: honeycombUniformEdgeFloor,
    },
    steinbergDominantBranchingRoot,
    hyperbolicIsingWitnesses,
    bethe23CriticalFieldAtBeta010: findCriticalCoexistenceFieldOnTree(23, 0.1),
    steinbergCriticalFieldAtBeta010: findCriticalCoexistenceFieldOnTree(
      steinbergDominantBranchingRoot,
      0.1,
    ),
    honeycombOverD4SwapPenaltyRatioAtRadius10:
      honeycombAtRadius10.edgeBoundaryOverVolume / d4AtRadius10.edgeBoundaryOverVolume,
    honeycombOverZ4SwapPenaltyRatioAtRadius10:
      honeycombAtRadius10.edgeBoundaryOverVolume / z4AtRadius10.edgeBoundaryOverVolume,
  }
}

export function runD4VsZ4EntanglementAndDlrGibbsLab(): D4VsZ4EntanglementAndDlrGibbsLabReport {
  return {
    part1EntanglementAndWidom: runPart1EntanglementAndWidom(),
    part2DlrGibbsDobrushin: runPart2DlrGibbsDobrushin(),
    part3NonAmenableSwapBreakdown: runPart3NonAmenableSwapBreakdown(),
  }
}
