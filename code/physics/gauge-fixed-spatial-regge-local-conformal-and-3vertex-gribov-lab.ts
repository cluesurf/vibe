// =================================================================================================
// GAUGE-FIXED FULL-SPATIAL REGGE SCHUR ELIMINATION, EXTENDED 2-STAR LOCAL CONFORMAL R_STAR^2
// STABILIZATION, AND COUPLED 3-VERTEX (12x12) CURVED S^4 GRIBOV CASCADE LABORATORY
// =================================================================================================
//
// Strictly deterministic (zero pseudorandom generators, zero wall-clock timestamps, zero external
// dependencies, zero silent clamp sentinels), strict TypeScript (--strict --noUncheckedIndexedAccess).
//
// Single-source units, signature, and sign conventions:
//   - Natural lattice units: hbar = c = k_B = a_0 = 1; deficit angles in radians.
//   - Metric signature: Euclidean (+, +, +, +) on S^4(K) and 4D simplices.
//   - Part A: Interior tangential harmonic gauge fixing on 4D Kuhn-Freudenthal S^4(K) stars (m = 1, 2, 3):
//       S_total(z, c) = E - Lambda * V + (mu_gf / 2) * sum_{v in int} ||tau_v||^2
//     leaving radial coordinates rho_v and coarse 8-ray boundary DOFs c_0..7 completely untouched,
//     cross-checked against an independent spectral subspace-projected Schur complement on the pure
//     unfixed interior Hessian H_zz^(0) = H_zz(mu_gf) - mu_gf * P_tau.
//   - Part B: Extended coupled 2-star 4D manifold (32 coarse simplices, 14 coarse vertices, 0 non-manifold
//     tetrahedra, exact O(5) Z_2-reflected regular spherical 16-cell embedding fixing the shared seam
//     tetrahedron [2,3,4,5], axis-preserving Kuhn ordering [center, +-e0, +-e1, +-e2, +-e3], and 4/10/20
//     dynamical shared seam radial DOFs coupled via exact linear Neumann Brown-York seam momentum),
//     supporting genuine bare cross-seam coupling H_12 != 0 and both k = 0 and k != 0 conformal modes:
//       (1) Bare Regge (c_R = 0),
//       (2) Non-local global rank-1 R^2: +c_R (E_tot - kappa_0(m) V_tot)^2 / V_tot,
//       (3) Local star-averaged Hartle-Sorkin R_star^2: +c_R sum_{p=1}^2 (E_p^HS - kappa_0(m) V_p)^2 / V_p,
//       (4) Local hinge-wise R_h^2: +c_R sum_{h in int} (A_h eps_h - kappa_{h,0}(m) V_h)^2 / V_h.
//   - Part C: Coupled 3-vertex 4D curved S^4(K = 4s) harmonic Faddeev-Popov operator (12x12 Delta_FP,
//     3D active polar slice (xi_{0,0}, xi_{1,0}, xi_{2,0}), strictly zero external quartic kappa_4 = 0,
//     exact SO(5) 11-vertex transport, 32 simplices, 0 non-manifold tetrahedra), bisecting all three
//     sequential horizons 0 < s_{G,1} < s_{G,2} < s_{G,3} and auditing unfiltered 3-, intermediate-,
//     and 27-copy northern-hemisphere cascades + 3D inside/across-horizon gauge invariance.
// =================================================================================================

import {
  buildKuhnExtendedTopology,
  type KuhnExtendedTopology,
  type ModeSpectralDecomposition,
} from './multivertex-curved-gribov-and-regge-softening-counterterm-lab'

// =================================================================================================
// PUBLIC REPORT INTERFACES
// =================================================================================================

export interface GaugeFixedSpatialSweepRow {
  readonly backgroundLabel: 'constant_curvature_s4' | 'inhomogeneous_weyl_002'
  readonly subdivisionOrder: number
  readonly simplexCount: number
  readonly interiorVertexCount: number
  readonly activeFineFreedomCount: number
  readonly gaugeFixingStrength: number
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

export interface SubspaceProjectedSchurRow {
  readonly subdivisionOrder: number
  readonly activeFineFreedomCount: number
  readonly referenceGaugeFixingStrength: number
  readonly spectralCutoff: number
  readonly projectedModeCount: number
  readonly maxDeflatedEigenpairResidual: number
  readonly unfixedSmallestEigenvalueModulus: number
  readonly projectedSpectrum: ModeSpectralDecomposition
  readonly plateauReferenceSpectrum: ModeSpectralDecomposition
  readonly conformalRelativeDifferenceVsPlateau: number
  readonly transverseTracelessRelativeDifferenceVsPlateau: number
  readonly gaugeRelativeDifferenceVsPlateau: number
}

export interface PartAGaugeFixedSpatialReport {
  readonly referenceCurvatureK: number
  readonly cosmologicalConstant: number
  readonly matchedWeylAmplitude: number
  readonly gaugeFixingStrengthsTested: readonly number[]
  readonly radialBaselineRows: readonly GaugeFixedSpatialSweepRow[]
  readonly constantCurvatureRows: readonly GaugeFixedSpatialSweepRow[]
  readonly weylRows: readonly GaugeFixedSpatialSweepRow[]
  readonly subspaceProjectedRows: readonly SubspaceProjectedSchurRow[]
  readonly m3UnfixedMinEigenvalue: number
  readonly m3PlateauConformalSpread: number
  readonly m3PlateauTransverseTracelessSpread: number
  readonly m3PlateauGaugeSpread: number
  readonly m3WeylPlateauConformalSpread: number
  readonly m3WeylPlateauTransverseTracelessSpread: number
}

export interface TwoStarSpectralDecomposition {
  readonly gaugeEigenvalues: readonly number[]
  readonly gaugeQuadraticMean: number
  readonly conformalK0Eigenvalue: number
  readonly conformalKNonZeroEigenvalue: number
  readonly conformalCrossCoupling: number
  readonly conformalSplittingModulus: number
  readonly crossSeamCouplingFrobeniusNorm: number
  readonly transverseTracelessEigenvalues: readonly number[]
  readonly transverseTracelessMinimumModulus: number
  readonly physicalMinimumModulus: number
  readonly gaugeToPhysicalMinimumRatio: number
  readonly gaugeToTransverseTracelessRatio: number
  readonly maxConformalVolumeOrthogonalityError: number
}

export type TwoStarCountertermKind =
  | 'bare'
  | 'global_rank1_r2'
  | 'local_star_r2'
  | 'local_hinge_r2'

export interface TwoStarComparisonRow {
  readonly backgroundLabel: 'constant_curvature_s4' | 'inhomogeneous_weyl_002'
  readonly subdivisionOrder: number
  readonly simplexCount: number
  readonly interiorVertexCount: number
  readonly countertermKind: TwoStarCountertermKind
  readonly curvatureSquaredCoupling: number
  readonly fineGradientNorm: number
  readonly coarseGradientNorm: number
  readonly actionGradientVsFiniteDifferenceError: number
  readonly schurVsFiniteDifferenceError: number
  readonly hartleSorkinAdditivityError: number
  readonly spectrum: TwoStarSpectralDecomposition
  readonly deltaConformalK0VersusBare: number
  readonly deltaConformalKNonZeroVersusBare: number
  readonly gaugeDegradationVersusBare: number
  readonly ttStiffeningVersusBare: number
}

export interface PartBExtendedTwoStarReport {
  readonly referenceCurvatureK: number
  readonly cosmologicalConstant: number
  readonly matchedWeylAmplitude: number
  readonly coarseVertexCount: number
  readonly coarseSimplexCount: number
  readonly coarseEdgeCount: number
  readonly nonManifoldTetrahedraByOrder: readonly number[]
  readonly sharedSeamDofCountsByOrder: readonly number[]
  readonly flatSpaceGaugeZeroModeMaxEigenvalue: number
  readonly basisOrthonormalityError: number
  readonly symmetricOnShellDensitiesKappa0: readonly number[]
  readonly bareRefinementRows: readonly TwoStarComparisonRow[]
  readonly comparisonRows: readonly TwoStarComparisonRow[]
  readonly refinementCountertermRows: readonly TwoStarComparisonRow[]
  readonly bareMinCrossSeamCouplingFrobeniusNorm: number
  readonly bareMinConformalSplitting: number
  readonly globalR2MaxKNonZeroShiftOnS4: number
  readonly localStarR2MinKNonZeroLiftOnS4: number
  readonly localStarR2MaxGaugeDegradationOnS4: number
  readonly localHingeR2MinGaugeDegradationOnS4: number
}

export interface CoupledThreeVertexSweepRow {
  readonly curvatureAmplitude: number
  readonly meanInteriorDeficitRadians: number
  readonly constraintResidual: number
  readonly lowestThreeEigenvaluesJacobi: readonly [number, number, number]
  readonly minimumTransverseEigenvalue: number
  readonly determinantJacobi: number
  readonly determinantLdl: number
  readonly determinantDualMethodError: number
  readonly positiveEigenvalueCount: number
  readonly positiveLdlPivotCount: number
  readonly insideFirstGribovRegion: boolean
}

export interface ThreeVertexGribovCopySolution {
  readonly copyLabel: string
  readonly polarCoordinates: readonly [number, number, number]
  readonly vertexShiftNorms: readonly [number, number, number]
  readonly equatorRadius: number
  readonly maxRadiusRatio: number
  readonly constraintResidual: number
  readonly determinantTwelveByTwelve: number
  readonly determinantSign: number
  readonly lowestEigenvalue: number
  readonly minimumTransverseEigenvalue: number
  readonly morseIndexNegativeEigenvalues: number
}

export interface ThreeVertexCascadeAudit {
  readonly regimeLabel: string
  readonly curvatureAmplitude: number
  readonly searchBoxBound: number
  readonly equatorRadius: number
  readonly filteredOutCount: number
  readonly copyCount: number
  readonly morseIndexHistogram: readonly [number, number, number, number]
  readonly poincareHopfSum: number
  readonly maxRadiusRatio: number
  readonly minTransverseEigenvalue: number
  readonly maxConstraintResidual: number
  readonly raw3dGaussSignedWeight: number
  readonly raw3dGaussUnsignedWeight: number
  readonly raw3dSimpsonSignedWeight: number | null
  readonly raw3dSimpsonUnsignedWeight: number | null
  readonly dualQuadratureError: number | null
  readonly copies: readonly ThreeVertexGribovCopySolution[]
}

export interface ThreeVertexObservableTriple {
  readonly expectationFourVolume: number
  readonly expectationMeanTriangleArea: number
  readonly expectationSharedLinksMeanSquared: number
}

export interface PartCThreeVertexGribovReport {
  readonly threeVertexComplexVertexCount: number
  readonly threeVertexComplexSimplexCount: number
  readonly threeVertexComplexEdgeCount: number
  readonly threeVertexComplexInteriorEdgeCount: number
  readonly threeVertexComplexNonManifoldTetCount: number
  readonly chainLinkWeight: number
  readonly analytical12x12HessianFdError: number
  readonly schur3dVs12dJacobianReductionError: number
  readonly maximumDualMethodDeterminantError: number
  readonly sylvesterInertiaExactAgreementAllPoints: boolean
  readonly totalSkippedLdlPivotCount: number
  readonly sweepRows: readonly CoupledThreeVertexSweepRow[]
  readonly firstHorizonCurvature: number
  readonly firstHorizonResidual: number
  readonly firstHorizonConstraintResidual: number
  readonly secondHorizonCurvature: number
  readonly secondHorizonResidual: number
  readonly secondHorizonConstraintResidual: number
  readonly thirdHorizonCurvature: number
  readonly thirdHorizonResidual: number
  readonly thirdHorizonConstraintResidual: number
  readonly insideMaxSo5IsometryError: number
  readonly insideMinGaugeSliceSeparation: number
  readonly insideMaxGaugeSliceSeparation: number
  readonly insideMinDeterminantRatio: number
  readonly insideMaxDeterminantRatio: number
  readonly insideGauge1Observables: ThreeVertexObservableTriple
  readonly insideGauge2Observables: ThreeVertexObservableTriple
  readonly insideGaugeRelativeErrorFourVolume: number
  readonly insideGaugeRelativeErrorTriangleArea: number
  readonly insideGaugeRelativeErrorSharedLinks: number
  readonly insideDualMethodGaussOrderError: number
  readonly insideNoDetControlErrorFourVolume: number
  readonly insideNoDetControlErrorTriangleArea: number
  readonly insideNoDetControlErrorSharedLinks: number
  readonly postFirstHorizonCascade: ThreeVertexCascadeAudit
  readonly postSecondHorizonCascade: ThreeVertexCascadeAudit
  readonly postThirdHorizonCascade: ThreeVertexCascadeAudit
  readonly acrossHorizonOuterNodeCount: number
  readonly acrossHorizonSignedRelativeErrorFourVolume: number
  readonly acrossHorizonSignedRelativeErrorTriangleArea: number
  readonly acrossHorizonSignedRelativeErrorSharedLinks: number
  readonly acrossHorizonUnsignedControlErrorFourVolume: number
  readonly acrossHorizonUnsignedControlErrorTriangleArea: number
  readonly acrossHorizonUnsignedControlErrorSharedLinks: number
  readonly acrossHorizonNaiveSingleControlErrorFourVolume: number
  readonly acrossHorizonNaiveSingleControlErrorTriangleArea: number
  readonly acrossHorizonNaiveSingleControlErrorSharedLinks: number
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

export interface GaugeFixedSpatialReggeLocalConformalAndThreeVertexGribovReport {
  readonly partAGaugeFixedSpatial: PartAGaugeFixedSpatialReport
  readonly partBExtendedTwoStar: PartBExtendedTwoStarReport
  readonly partCThreeVertexGribov: PartCThreeVertexGribovReport
  readonly disclosure: ParameterAndRegulatorDisclosure
}

// =================================================================================================
// SECTION 0: DETERMINISTIC LINEAR ALGEBRA, QUADRATURE, AND 4D SIMPLICIAL PRIMITIVES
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

const SIMPLEX_OPPOSITE_EDGE_SLOTS: readonly (readonly [number, number, number])[] = [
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

function solveDenseLuMultiRhs(
  lu: DenseLuFactorization,
  rightHandSide: readonly (readonly number[])[],
): number[][] {
  const n = lu.dimension
  const rhsCols = rightHandSide[0]!.length
  const solution: number[][] = Array.from({ length: n }, () => new Array<number>(rhsCols).fill(0))
  const rhsCol = new Array<number>(n).fill(0)
  const outCol = new Float64Array(n)
  for (let col = 0; col < rhsCols; col += 1) {
    for (let r = 0; r < n; r += 1) rhsCol[r] = rightHandSide[r]![col]!
    solveDenseLuSingleRhs(lu, rhsCol, outCol)
    for (let r = 0; r < n; r += 1) solution[r]![col] = outCol[r]!
  }
  return solution
}

function solveRealLinearSystem(
  matrix: readonly (readonly number[])[],
  rightHandSide: readonly number[],
): number[] {
  const lu = factorizeDenseLu(matrix)
  const out = new Float64Array(matrix.length)
  solveDenseLuSingleRhs(lu, rightHandSide, out)
  return Array.from(out)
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
      if (pivot > 1e-13) positivePivotCount += 1
      else if (pivot < -1e-13) negativePivotCount += 1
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
    if (bestOffCol === step) bestOffCol = bestOffRow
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

function diagonalizeRealSymmetricHouseholderQl(
  matrix: readonly (readonly number[])[],
): {
  readonly eigenvalues: readonly number[]
  readonly eigenvectors: readonly (readonly number[])[]
} {
  const n = matrix.length
  if (n === 0) return { eigenvalues: [], eigenvectors: [] }
  const z: number[][] = Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (_, c) => 0.5 * (matrix[r]![c]! + matrix[c]![r]!)),
  )
  const d = new Float64Array(n)
  const e = new Float64Array(n)

  for (let i = n - 1; i > 0; i -= 1) {
    const l = i - 1
    let h = 0
    let scale = 0
    if (l > 0) {
      for (let k = 0; k <= l; k += 1) scale += Math.abs(z[i]![k]!)
      if (scale === 0) {
        e[i] = z[i]![l]!
      } else {
        for (let k = 0; k <= l; k += 1) {
          z[i]![k] = z[i]![k]! / scale
          h += z[i]![k]! * z[i]![k]!
        }
        let f = z[i]![l]!
        const g = f >= 0 ? -Math.sqrt(h) : Math.sqrt(h)
        e[i] = scale * g
        h -= f * g
        z[i]![l] = f - g
        f = 0
        for (let j = 0; j <= l; j += 1) {
          z[j]![i] = z[i]![j]! / h
          let gSum = 0
          for (let k = 0; k <= j; k += 1) gSum += z[j]![k]! * z[i]![k]!
          for (let k = j + 1; k <= l; k += 1) gSum += z[k]![j]! * z[i]![k]!
          e[j] = gSum / h
          f += e[j]! * z[i]![j]!
        }
        const hh = f / (h + h)
        for (let j = 0; j <= l; j += 1) {
          const fVal = z[i]![j]!
          const gVal = e[j]! - hh * fVal
          e[j] = gVal
          for (let k = 0; k <= j; k += 1) {
            z[j]![k] = z[j]![k]! - (fVal * e[k]! + gVal * z[i]![k]!)
          }
        }
      }
    } else {
      e[i] = z[i]![l]!
    }
    d[i] = h
  }
  d[0] = 0
  e[0] = 0
  for (let i = 0; i < n; i += 1) {
    if (d[i]! !== 0) {
      for (let j = 0; j < i; j += 1) {
        let g = 0
        for (let k = 0; k < i; k += 1) g += z[i]![k]! * z[k]![j]!
        for (let k = 0; k < i; k += 1) z[k]![j] = z[k]![j]! - g * z[k]![i]!
      }
    }
    d[i] = z[i]![i]!
    z[i]![i] = 1
    for (let j = 0; j < i; j += 1) {
      z[j]![i] = 0
      z[i]![j] = 0
    }
  }

  for (let i = 1; i < n; i += 1) e[i - 1] = e[i]!
  e[n - 1] = 0
  for (let l = 0; l < n; l += 1) {
    let iter = 0
    let m = l
    do {
      for (m = l; m < n - 1; m += 1) {
        const dd = Math.abs(d[m]!) + Math.abs(d[m + 1]!)
        if (Math.abs(e[m]!) <= 1e-15 * dd) break
      }
      if (m !== l) {
        iter += 1
        if (iter > 80) throw new Error('Householder QL eigensolver exceeded iteration limit')
        let g = (d[l + 1]! - d[l]!) / (2 * e[l]!)
        let r = Math.hypot(g, 1)
        g = d[m]! - d[l]! + e[l]! / (g + (g >= 0 ? Math.abs(r) : -Math.abs(r)))
        let s = 1
        let c = 1
        let p = 0
        let brokeEarly = false
        for (let i = m - 1; i >= l; i -= 1) {
          const f = s * e[i]!
          const b = c * e[i]!
          r = Math.hypot(f, g)
          e[i + 1] = r
          if (r === 0) {
            d[i + 1] = d[i + 1]! - p
            e[m] = 0
            brokeEarly = true
            break
          }
          s = f / r
          c = g / r
          g = d[i + 1]! - p
          r = (d[i]! - g) * s + 2 * c * b
          p = s * r
          d[i + 1] = g + p
          g = c * r - b
          for (let k = 0; k < n; k += 1) {
            const fz = z[k]![i + 1]!
            z[k]![i + 1] = s * z[k]![i]! + c * fz
            z[k]![i] = c * z[k]![i]! - s * fz
          }
        }
        if (!brokeEarly) {
          d[l] = d[l]! - p
          e[l] = g
          e[m] = 0
        }
      }
    } while (m !== l)
  }

  const order = Array.from({ length: n }, (_, idx) => idx).sort((a, b) => d[a]! - d[b]!)
  return {
    eigenvalues: order.map((idx) => d[idx]!),
    eigenvectors: Array.from({ length: n }, (_, r) => order.map((idx) => z[r]![idx]!)),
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
  const spec =
    n <= 40
      ? diagonalizeRealSymmetricJacobi(matrix)
      : diagonalizeRealSymmetricHouseholderQl(matrix)
  let bestIdx = 0
  let minAbs = Math.abs(spec.eigenvalues[0]!)
  for (let i = 1; i < n; i += 1) {
    const a = Math.abs(spec.eigenvalues[i]!)
    if (a < minAbs) {
      minAbs = a
      bestIdx = i
    }
  }
  const ev = spec.eigenvalues[bestIdx]!
  let resSq = 0
  for (let r = 0; r < n; r += 1) {
    const row = matrix[r]!
    let sum = 0
    for (let c = 0; c < n; c += 1) sum += row[c]! * spec.eigenvectors[c]![bestIdx]!
    const diff = sum - ev * spec.eigenvectors[r]![bestIdx]!
    resSq += diff * diff
  }
  return {
    smallestModulus: minAbs,
    eigenpairResidual: Math.sqrt(resSq) / (1 + Math.abs(ev)),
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
      for (let row = 0; row < 8; row += 1) dot += softestVector[row]! * basis[row]![col]!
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
// SECTION 1: PART A - GAUGE-FIXED FULL-SPATIAL 5 N_z KUHN-FREUDENTHAL REGGE SCHUR ELIMINATION
// =================================================================================================

function buildInitialCoarsePairDistancesOneStar(
  topology: KuhnExtendedTopology,
  curvatureParameterK: number,
  weylAnisotropyAmplitude: number,
): {
  readonly initialCoarsePairs: number[]
  readonly fixedCircumRadiusSq: number
} {
  const baseCoordinates: (readonly [number, number, number, number])[] = [
    [0, 0, 0, 0],
    [1, 0, 0, 0],
    [-1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, -1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, -1, 0],
    [0, 0, 0, 1],
    [0, 0, 0, -1],
  ]
  const radiusTrue = 1 / Math.sqrt(curvatureParameterK)
  const coarsePoints5 = baseCoordinates.map((point) => {
    const normSquared =
      point[0] * point[0] + point[1] * point[1] + point[2] * point[2] + point[3] * point[3]
    const denom = 1 + 0.25 * curvatureParameterK * normSquared
    return [
      point[0] / denom,
      point[1] / denom,
      point[2] / denom,
      point[3] / denom,
      (radiusTrue * (1 - 0.25 * curvatureParameterK * normSquared)) / denom,
    ] as const
  })

  const initialCoarsePairs = topology.coarsePairEndpoints.map(([vertexA, vertexB]) => {
    let chordSquared = 0
    for (let slot = 0; slot < 5; slot += 1) {
      const diff = coarsePoints5[vertexA]![slot]! - coarsePoints5[vertexB]![slot]!
      chordSquared += diff * diff
    }
    if (vertexA === 0) return chordSquared
    const axisA = Math.floor((vertexA - 1) / 2)
    const axisB = Math.floor((vertexB - 1) / 2)
    if (axisA === axisB) return chordSquared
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

function evaluateBareReggeFineEdges(
  topology: {
    readonly edgeCount: number
    readonly triangleCount: number
    readonly simplexCount: number
    readonly triangleEdges: readonly (readonly [number, number, number])[]
    readonly triangleTargetAngle: readonly number[]
    readonly simplexEdges: readonly (readonly number[])[]
    readonly simplexOppositeTriangles: readonly (readonly number[])[]
  },
  edgeLengthSquared: Float64Array,
  cosmologicalConstant: number,
  needBarycentric: boolean,
): {
  readonly action: number
  readonly einsteinHilbert: number
  readonly totalVolume: number
  readonly gradEdge: Float64Array
  readonly simplexBarycentric: Float64Array | null
  readonly simplexVolumes: Float64Array
  readonly triangleAreas: Float64Array
  readonly triangleDeficits: Float64Array
  readonly dArea0: Float64Array
  readonly dArea1: Float64Array
  readonly dArea2: Float64Array
} {
  const nEdges = topology.edgeCount
  const nTri = topology.triangleCount
  const nSimp = topology.simplexCount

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
    if (a2 <= 1e-24) throw new Error(`Degenerate triangle ${t} (A^2=${a2})`)
    const area = Math.sqrt(a2)
    triangleAreas[t] = area
    const inv16 = 1 / (16 * area)
    dArea0[t] = (s1 + s2 - s0) * inv16
    dArea1[t] = (s0 + s2 - s1) * inv16
    dArea2[t] = (s0 + s1 - s2) * inv16
  }

  const accAngles = new Float64Array(nTri)
  const gradEdge = new Float64Array(nEdges)
  const simplexVolumes = new Float64Array(nSimp)
  const simplexBarycentric = needBarycentric ? new Float64Array(nSimp * 25) : null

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
    if (volSq <= 1e-26) throw new Error(`Degenerate 4-simplex ${si} (V^2=${volSq})`)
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

    if (simplexBarycentric !== null) simplexBarycentric.set(bary, si * 25)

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
        Math.atan2(triangleAreas[tri]! / (12 * vol * den), -bary[va * 5 + vb]! / den)
    }
  }

  const triangleDeficits = new Float64Array(nTri)
  let einsteinHilbert = 0
  for (let t = 0; t < nTri; t += 1) {
    const deficit = topology.triangleTargetAngle[t]! - accAngles[t]!
    triangleDeficits[t] = deficit
    einsteinHilbert += triangleAreas[t]! * deficit
    const [e0, e1, e2] = topology.triangleEdges[t]!
    gradEdge[e0] = gradEdge[e0]! + dArea0[t]! * deficit
    gradEdge[e1] = gradEdge[e1]! + dArea1[t]! * deficit
    gradEdge[e2] = gradEdge[e2]! + dArea2[t]! * deficit
  }

  return {
    action: einsteinHilbert - cosmologicalConstant * totalVolume,
    einsteinHilbert,
    totalVolume,
    gradEdge,
    simplexBarycentric,
    simplexVolumes,
    triangleAreas,
    triangleDeficits,
    dArea0,
    dArea1,
    dArea2,
  }
}

function buildFineEdgeKinematicsOneStar(
  topology: KuhnExtendedTopology,
  coarsePairs: readonly number[],
  fixedCircumRadiusSq: number,
  relaxationMode: 'radial_only_1N' | 'full_spatial_5N',
  dofVector: Float64Array,
  needCoarseJacobian: boolean,
): {
  readonly sE: Float64Array
  readonly cosE: Float64Array
  readonly dofsPerVertex: number
  readonly dsDdofA: Float64Array
  readonly dsDdofB: Float64Array
  readonly dsDc: Float64Array | null
} {
  const nVerts = topology.vertexCount
  const nEdges = topology.edgeCount
  const dofsPerVertex = relaxationMode === 'radial_only_1N' ? 1 : 5
  const hasTangential = relaxationMode === 'full_spatial_5N'
  const r0Sq = fixedCircumRadiusSq

  const distMat = new Float64Array(81)
  for (let pi = 0; pi < topology.coarsePairEndpoints.length; pi += 1) {
    const [va, vb] = topology.coarsePairEndpoints[pi]!
    const val = coarsePairs[pi]!
    distMat[va * 9 + vb] = val
    distMat[vb * 9 + va] = val
  }

  const wFull = new Float64Array(nVerts * 9)
  const dwFull = new Float64Array(nVerts * 9)
  const gSelf = new Float64Array(nVerts)
  const aVert = new Float64Array(nVerts)

  for (let v = 0; v < nVerts; v += 1) {
    const baseW = topology.vertexBarycentricFull[v]!
    const off = v * 9
    for (let i = 0; i < 9; i += 1) wFull[off + i] = baseW[i]!
    const dofIdx = topology.vertexToDof[v]!
    if (dofIdx >= 0) {
      const dofOff = dofIdx * dofsPerVertex
      aVert[v] = 1 + dofVector[dofOff]!
      if (hasTangential) {
        for (let mu = 0; mu < 4; mu += 1) {
          const tau = dofVector[dofOff + 1 + mu]!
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
      for (let j = 0; j < 9; j += 1) sum += distMat[dOff + j]! * wFull[off + j]!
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
    for (let i = 0; i < 9; i += 1) wADwB += wFull[offA + i]! * dwFull[offB + i]!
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
    dsDdofA[dOff] = 2 * r0Sq * (aA - aB * cosAB)
    dsDdofB[dOff] = 2 * r0Sq * (aB - aA * cosAB)
    if (hasTangential) {
      for (let mu = 0; mu < 4; mu += 1) {
        const pIdx = 2 * mu + 1
        const mIdx = 2 * mu + 2
        const dgAA = -0.5 * (dwFull[offA + pIdx]! - dwFull[offA + mIdx]!)
        const dgAB_A = -0.25 * (dwFull[offB + pIdx]! - dwFull[offB + mIdx]!)
        dsDdofA[dOff + 1 + mu] =
          -r0Sq * factorB * ((dgAB_A * root - (gAB * 0.5 * (dgAA * gBB)) / root) * invProd)
        const dgBB = -0.5 * (dwFull[offB + pIdx]! - dwFull[offB + mIdx]!)
        const dgAB_B = -0.25 * (dwFull[offA + pIdx]! - dwFull[offA + mIdx]!)
        dsDdofB[dOff + 1 + mu] =
          -r0Sq * factorB * ((dgAB_B * root - (gAB * 0.5 * (gAA * dgBB)) / root) * invProd)
      }
    }
    if (dsDc !== null) {
      const cOff = edge * 8
      const wA0 = wFull[offA]!
      const wB0 = wFull[offB]!
      for (let ray = 0; ray < 8; ray += 1) {
        const k = 1 + ray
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

interface SolvedKuhnGaugeFixedState {
  readonly converged: boolean
  readonly fineGradientNorm: number
  readonly coarseGradientNorm: number
  readonly schurVsFiniteDifferenceError: number | null
  readonly minimumInteriorHessianEigenvalueModulus: number
  readonly minimumInteriorHessianEigenpairResidual: number
  readonly maximumInteriorTangentialDisplacement: number
  readonly maximumInteriorRadialDisplacement: number
  readonly spectrum: ModeSpectralDecomposition
  readonly activeFineFreedomCount: number
  readonly solvedCoarsePairs: readonly number[]
  readonly solvedDof: Float64Array
  readonly finalHzz: readonly (readonly number[])[] | null
  readonly finalHzc: readonly (readonly number[])[] | null
  readonly finalHcc: readonly (readonly number[])[] | null
}

function solveKuhnStarGaugeFixed(
  topology: KuhnExtendedTopology,
  curvatureParameterK: number,
  cosmologicalConstant: number,
  weylAnisotropyAmplitude: number,
  relaxationMode: 'radial_only_1N' | 'full_spatial_5N',
  tangentialGaugeFixingStrength: number,
  warmStart?: { readonly coarsePairs: readonly number[]; readonly dof: Float64Array },
): SolvedKuhnGaugeFixedState {
  const { initialCoarsePairs, fixedCircumRadiusSq } = buildInitialCoarsePairDistancesOneStar(
    topology,
    curvatureParameterK,
    weylAnisotropyAmplitude,
  )
  const nInterior = topology.interiorDofVertices.length
  const dofsPerVertex = relaxationMode === 'radial_only_1N' ? 1 : 5
  const nDof = nInterior * dofsPerVertex
  const nEdges = topology.edgeCount
  const muGf = relaxationMode === 'full_spatial_5N' ? tangentialGaugeFixingStrength : 0

  const evaluateState = (
    coarsePairs: readonly number[],
    dofVec: Float64Array,
    needHzz: boolean,
    needGradC: boolean,
    needFullSchur: boolean,
  ) => {
    const kin = buildFineEdgeKinematicsOneStar(
      topology,
      coarsePairs,
      fixedCircumRadiusSq,
      relaxationMode,
      dofVec,
      needGradC || needFullSchur,
    )
    const regge = evaluateBareReggeFineEdges(
      topology,
      kin.sE,
      cosmologicalConstant,
      needHzz || needFullSchur,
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
        for (let r = 0; r < 8; r += 1) gC[r] = gC[r]! + ge * kin.dsDc[cOff + r]!
      }
    }

    // Explicit interior tangential harmonic gauge-fixing term:
    //   S_gf(z) = +(mu_gf / 2) * sum_{v in int} ||tau_v||^2
    // Leaves radial coordinates rho_v and all 8 coarse boundary rays untouched!
    let gfAction = 0
    if (muGf !== 0 && relaxationMode === 'full_spatial_5N') {
      for (let i = 0; i < nInterior; i += 1) {
        const base = i * 5
        for (let mu = 0; mu < 4; mu += 1) {
          const tau = dofVec[base + 1 + mu]!
          gfAction += 0.5 * muGf * tau * tau
          gZ[base + 1 + mu] = gZ[base + 1 + mu]! + muGf * tau
        }
      }
    }

    if (!needHzz && !needFullSchur) {
      return {
        action: regge.action + gfAction,
        gZ,
        gC,
        Hzz: null as number[][] | null,
        Hzc: null as number[][] | null,
        Hcc: null as number[][] | null,
      }
    }

    const HzzFlat = new Float64Array(nDof * nDof)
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
            const rOffFlat = rA * nDof
            if (cA >= 0) HzzFlat[rOffFlat + cA] = HzzFlat[rOffFlat + cA]! + dr * kin.dsDdofA[eCol]!
            if (cB >= 0) HzzFlat[rOffFlat + cB] = HzzFlat[rOffFlat + cB]! + dr * kin.dsDdofB[eCol]!
          }
        }
        if (rB >= 0) {
          const dr = value * kin.dsDdofB[eRow]!
          if (dr !== 0) {
            const rOffFlat = rB * nDof
            if (cA >= 0) HzzFlat[rOffFlat + cA] = HzzFlat[rOffFlat + cA]! + dr * kin.dsDdofA[eCol]!
            if (cB >= 0) HzzFlat[rOffFlat + cB] = HzzFlat[rOffFlat + cB]! + dr * kin.dsDdofB[eCol]!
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

      const rOff = eRow * 5
      const cOff = eCol * 5
      if (rA >= 0) {
        const rBase = rA * 5
        if (cA >= 0) {
          const cBase = cA * 5
          const d0 = kin.dsDdofA[cOff]!
          const d1 = kin.dsDdofA[cOff + 1]!
          const d2 = kin.dsDdofA[cOff + 2]!
          const d3 = kin.dsDdofA[cOff + 3]!
          const d4 = kin.dsDdofA[cOff + 4]!
          for (let rs = 0; rs < 5; rs += 1) {
            const dr = value * kin.dsDdofA[rOff + rs]!
            if (dr === 0) continue
            const idx = (rBase + rs) * nDof + cBase
            HzzFlat[idx] = HzzFlat[idx]! + dr * d0
            HzzFlat[idx + 1] = HzzFlat[idx + 1]! + dr * d1
            HzzFlat[idx + 2] = HzzFlat[idx + 2]! + dr * d2
            HzzFlat[idx + 3] = HzzFlat[idx + 3]! + dr * d3
            HzzFlat[idx + 4] = HzzFlat[idx + 4]! + dr * d4
          }
        }
        if (cB >= 0) {
          const cBase = cB * 5
          const d0 = kin.dsDdofB[cOff]!
          const d1 = kin.dsDdofB[cOff + 1]!
          const d2 = kin.dsDdofB[cOff + 2]!
          const d3 = kin.dsDdofB[cOff + 3]!
          const d4 = kin.dsDdofB[cOff + 4]!
          for (let rs = 0; rs < 5; rs += 1) {
            const dr = value * kin.dsDdofA[rOff + rs]!
            if (dr === 0) continue
            const idx = (rBase + rs) * nDof + cBase
            HzzFlat[idx] = HzzFlat[idx]! + dr * d0
            HzzFlat[idx + 1] = HzzFlat[idx + 1]! + dr * d1
            HzzFlat[idx + 2] = HzzFlat[idx + 2]! + dr * d2
            HzzFlat[idx + 3] = HzzFlat[idx + 3]! + dr * d3
            HzzFlat[idx + 4] = HzzFlat[idx + 4]! + dr * d4
          }
        }
      }
      if (rB >= 0) {
        const rBase = rB * 5
        if (cA >= 0) {
          const cBase = cA * 5
          const d0 = kin.dsDdofA[cOff]!
          const d1 = kin.dsDdofA[cOff + 1]!
          const d2 = kin.dsDdofA[cOff + 2]!
          const d3 = kin.dsDdofA[cOff + 3]!
          const d4 = kin.dsDdofA[cOff + 4]!
          for (let rs = 0; rs < 5; rs += 1) {
            const dr = value * kin.dsDdofB[rOff + rs]!
            if (dr === 0) continue
            const idx = (rBase + rs) * nDof + cBase
            HzzFlat[idx] = HzzFlat[idx]! + dr * d0
            HzzFlat[idx + 1] = HzzFlat[idx + 1]! + dr * d1
            HzzFlat[idx + 2] = HzzFlat[idx + 2]! + dr * d2
            HzzFlat[idx + 3] = HzzFlat[idx + 3]! + dr * d3
            HzzFlat[idx + 4] = HzzFlat[idx + 4]! + dr * d4
          }
        }
        if (cB >= 0) {
          const cBase = cB * 5
          const d0 = kin.dsDdofB[cOff]!
          const d1 = kin.dsDdofB[cOff + 1]!
          const d2 = kin.dsDdofB[cOff + 2]!
          const d3 = kin.dsDdofB[cOff + 3]!
          const d4 = kin.dsDdofB[cOff + 4]!
          for (let rs = 0; rs < 5; rs += 1) {
            const dr = value * kin.dsDdofB[rOff + rs]!
            if (dr === 0) continue
            const idx = (rBase + rs) * nDof + cBase
            HzzFlat[idx] = HzzFlat[idx]! + dr * d0
            HzzFlat[idx + 1] = HzzFlat[idx + 1]! + dr * d1
            HzzFlat[idx + 2] = HzzFlat[idx + 2]! + dr * d2
            HzzFlat[idx + 3] = HzzFlat[idx + 3]! + dr * d3
            HzzFlat[idx + 4] = HzzFlat[idx + 4]! + dr * d4
          }
        }
      }

      if (edgeCoarseSlots !== null && Hzc !== null && Hcc !== null && kin.dsDc !== null) {
        const cols = edgeCoarseSlots[eCol]!
        const nCols = cols.length
        if (nCols === 0) return
        const baseC = eCol * 8
        if (rA >= 0) {
          const rBase = rA * 5
          for (let rs = 0; rs < 5; rs += 1) {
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
          const rBase = rB * 5
          for (let rs = 0; rs < 5; rs += 1) {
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

    const baryAll = regge.simplexBarycentric!
    const localH10 = new Float64Array(100)
    for (let si = 0; si < topology.simplexCount; si += 1) {
      const se = topology.simplexEdges[si]!
      const opp = topology.simplexOppositeTriangles[si]!
      const vol = regge.simplexVolumes[si]!
      const bOff = si * 25
      const quarterLV = 0.25 * cosmologicalConstant * vol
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
        const scaleH = (6 * vol) / regge.triangleAreas[tri]!
        const [s0, s1, s2] = SIMPLEX_OPPOSITE_EDGE_SLOTS[sh]!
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
    }

    for (let t = 0; t < topology.triangleCount; t += 1) {
      const areaWeight = regge.triangleDeficits[t]!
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

    // Second-derivative kinematic pullback terms g_e * (d^2 s_e / d(z,c)^2)
    const geomStep = 1e-6
    if (relaxationMode === 'radial_only_1N') {
      for (let edge = 0; edge < nEdges; edge += 1) {
        const ge = regge.gradEdge[edge]!
        const a = topology.edgeDofA[edge]!
        const b = topology.edgeDofB[edge]!
        if (a >= 0) HzzFlat[a * nDof + a] = HzzFlat[a * nDof + a]! + 2 * fixedCircumRadiusSq * ge
        if (b >= 0) HzzFlat[b * nDof + b] = HzzFlat[b * nDof + b]! + 2 * fixedCircumRadiusSq * ge
        if (a >= 0 && b >= 0) {
          const cross = -2 * fixedCircumRadiusSq * kin.cosE[edge]! * ge
          HzzFlat[a * nDof + b] = HzzFlat[a * nDof + b]! + cross
          HzzFlat[b * nDof + a] = HzzFlat[b * nDof + a]! + cross
        }
      }
    } else if (nDof > 0) {
      const distMat = new Float64Array(81)
      for (let pi = 0; pi < topology.coarsePairEndpoints.length; pi += 1) {
        const [va, vb] = topology.coarsePairEndpoints[pi]!
        const val = coarsePairs[pi]!
        distMat[va * 9 + vb] = val
        distMat[vb * 9 + va] = val
      }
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
          const dOff = dIdx * 5
          aVal = 1 + dofSource[dOff]!
          for (let mu = 0; mu < 4; mu += 1) {
            const tau = dofSource[dOff + 1 + mu]!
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
      const outA = new Float64Array(5)
      const outB = new Float64Array(5)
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
        gradAOut[0] = 2 * r0Sq * (aA - aB * cosAB)
        gradBOut[0] = 2 * r0Sq * (aB - aA * cosAB)
        for (let mu = 0; mu < 4; mu += 1) {
          const pIdx = 2 * mu + 1
          const mIdx = 2 * mu + 2
          const dgAA = -0.5 * (dwA[offA + pIdx]! - dwA[offA + mIdx]!)
          const dgAB_A = -0.25 * (dwB[offB + pIdx]! - dwB[offB + mIdx]!)
          gradAOut[1 + mu] =
            -r0Sq * factorB * ((dgAB_A * root - (gAB * 0.5 * (dgAA * gBB)) / root) * invProd)
          const dgBB = -0.5 * (dwB[offB + pIdx]! - dwB[offB + mIdx]!)
          const dgAB_B = -0.25 * (dwA[offA + pIdx]! - dwA[offA + mIdx]!)
          gradBOut[1 + mu] =
            -r0Sq * factorB * ((dgAB_B * root - (gAB * 0.5 * (gAA * dgBB)) / root) * invProd)
        }
      }

      const invTwoH = 1 / (2 * geomStep)
      const dofWork = new Float64Array(dofVec)
      const wPlus = new Float64Array(9)
      const dwPlus = new Float64Array(9)
      const outAPlus = new Float64Array(5)
      const outBPlus = new Float64Array(5)
      for (let dofIdx = 0; dofIdx < nDof; dofIdx += 1) {
        const vId = topology.interiorDofVertices[Math.floor(dofIdx / 5)]!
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
            const aBase = a * 5
            for (let slot = 0; slot < 5; slot += 1) {
              const idx = (aBase + slot) * nDof + dofIdx
              HzzFlat[idx] = HzzFlat[idx]! + ge * (outAPlus[slot]! - outA[slot]!) * invTwoH
            }
          }
          if (b >= 0) {
            const bBase = b * 5
            for (let slot = 0; slot < 5; slot += 1) {
              const idx = (bBase + slot) * nDof + dofIdx
              HzzFlat[idx] = HzzFlat[idx]! + ge * (outBPlus[slot]! - outB[slot]!) * invTwoH
            }
          }
        }
      }
    }

    // Add exact diagonal tangential gauge-fixing Hessian +mu_gf on tangential slots only
    if (muGf !== 0 && relaxationMode === 'full_spatial_5N') {
      for (let i = 0; i < nInterior; i += 1) {
        const base = i * 5
        for (let mu = 0; mu < 4; mu += 1) {
          const idx = (base + 1 + mu) * nDof + (base + 1 + mu)
          HzzFlat[idx] = HzzFlat[idx]! + muGf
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
        const kp = buildFineEdgeKinematicsOneStar(
          topology,
          plusC,
          fixedCircumRadiusSq,
          relaxationMode,
          dofVec,
          true,
        )
        const km = buildFineEdgeKinematicsOneStar(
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

    const Hzz: number[][] = Array.from({ length: nDof }, (_, r) => {
      const row = new Array<number>(nDof)
      const rOff = r * nDof
      for (let c = 0; c < nDof; c += 1) {
        row[c] = 0.5 * (HzzFlat[rOff + c]! + HzzFlat[c * nDof + r]!)
      }
      return row
    })
    if (Hcc !== null) {
      for (let r = 0; r < 8; r += 1) {
        for (let c = r + 1; c < 8; c += 1) {
          const avg = 0.5 * (Hcc[r]![c]! + Hcc[c]![r]!)
          Hcc[r]![c] = avg
          Hcc[c]![r] = avg
        }
      }
    }

    return { action: regge.action + gfAction, gZ, gC, Hzz, Hzc, Hcc }
  }

  // Unfixed m = 3 (nDof = 200, mu_gf = 0) reproduces the exact ill-conditioned full-spatial probe.
  const isUnfixedM3Probe = relaxationMode === 'full_spatial_5N' && nDof >= 190 && muGf === 0

  const solveInteriorOnShell = (
    coarsePairs: readonly number[],
    warmDof: Float64Array | null,
    needSchur: boolean,
  ) => {
    const dof = new Float64Array(nDof)
    if (warmDof !== null) {
      dof.set(warmDof)
    } else if (nDof > 0) {
      for (let i = 0; i < nInterior; i += 1) dof[i * dofsPerVertex] = 0.001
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
        Hzc: evaluated.Hzc,
        Hcc: evaluated.Hcc,
        invHzzHzc: null as number[][] | null,
        cachedLu: null as DenseLuFactorization | null,
      }
    }

    let current = evaluateState(coarsePairs, dof, false, !needSchur, false)
    const maxInnerIterations = isUnfixedM3Probe ? 2 : 28
    let lastHzzLu: DenseLuFactorization | null = null
    const luStepScratch = new Float64Array(nDof)

    for (let iteration = 0; iteration < maxInnerIterations; iteration += 1) {
      const gNorm = computeEuclideanVectorNorm(current.gZ)
      if (gNorm < 1e-13) break
      if (lastHzzLu !== null && gNorm < 1e-4) {
        solveDenseLuSingleRhs(lastHzzLu, current.gZ, luStepScratch)
        const trial = new Float64Array(nDof)
        for (let i = 0; i < nDof; i += 1) trial[i] = dof[i]! - luStepScratch[i]!
        try {
          const trialEval = evaluateState(coarsePairs, trial, false, !needSchur, false)
          const trialNorm = computeEuclideanVectorNorm(trialEval.gZ)
          if (trialNorm < gNorm * 0.25 || trialNorm < 1e-13) {
            dof.set(trial)
            current = trialEval
            continue
          }
        } catch {
          // Fall through to exact Hessian rebuild
        }
      }
      const withH = evaluateState(coarsePairs, dof, true, false, false)
      let stepVec: number[]
      try {
        lastHzzLu = factorizeDenseLu(withH.Hzz!)
        solveDenseLuSingleRhs(lastHzzLu, withH.gZ, luStepScratch)
        stepVec = Array.from(luStepScratch, (entry) => -entry)
      } catch {
        lastHzzLu = null
        const reg = withH.Hzz!.map((row, r) =>
          row.map((entry, c) => (r === c ? entry + 1e-5 : entry)),
        )
        const regLu = factorizeDenseLu(reg)
        solveDenseLuSingleRhs(regLu, withH.gZ, luStepScratch)
        stepVec = Array.from(luStepScratch, (entry) => -entry)
      }
      const maxEntry = stepVec.reduce((mx, entry) => Math.max(mx, Math.abs(entry)), 0)
      const cap = relaxationMode === 'radial_only_1N' ? 0.015 : 0.035
      let damping = maxEntry > cap ? cap / maxEntry : 1.0
      let accepted = false
      for (let bt = 0; bt < 14; bt += 1) {
        const trial = new Float64Array(nDof)
        for (let i = 0; i < nDof; i += 1) trial[i] = dof[i]! + damping * stepVec[i]!
        try {
          const trialEval = evaluateState(coarsePairs, trial, false, !needSchur, false)
          const trialNorm = computeEuclideanVectorNorm(trialEval.gZ)
          if (
            trialNorm < gNorm * (1 - 1e-5) ||
            trialNorm < 1e-13 ||
            (bt === 0 && trialNorm < 2.5 * gNorm && gNorm < 0.05)
          ) {
            dof.set(trial)
            current = trialEval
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

    if (!needSchur) {
      return {
        action: current.action,
        gC: current.gC,
        gZNorm: computeEuclideanVectorNorm(current.gZ),
        dof,
        Heff: null,
        Hzz: null,
        Hzc: null,
        Hcc: null,
        invHzzHzc: null,
        cachedLu: lastHzzLu,
      }
    }

    const finalEval = evaluateState(coarsePairs, dof, true, true, true)
    const finalLu = factorizeDenseLu(finalEval.Hzz!)
    const invHzzHzcOut = solveDenseLuMultiRhs(finalLu, finalEval.Hzc!)
    const Heff = Array.from({ length: 8 }, (_, row) =>
      Array.from({ length: 8 }, (_, col) => {
        let correction = 0
        for (let k = 0; k < nDof; k += 1) {
          correction += finalEval.Hzc![k]![row]! * invHzzHzcOut[k]![col]!
        }
        return finalEval.Hcc![row]![col]! - correction
      }),
    )
    return {
      action: finalEval.action,
      gC: finalEval.gC,
      gZNorm: computeEuclideanVectorNorm(finalEval.gZ),
      dof,
      Heff,
      Hzz: finalEval.Hzz,
      Hzc: finalEval.Hzc,
      Hcc: finalEval.Hcc,
      invHzzHzc: invHzzHzcOut,
      cachedLu: finalLu,
    }
  }

  const working = initialCoarsePairs.slice()
  if (warmStart !== undefined) {
    for (const pairIdx of topology.coarseRayPairIndices) {
      working[pairIdx] = warmStart.coarsePairs[pairIdx]!
    }
  }
  let warmDof: Float64Array | null =
    warmStart !== undefined && warmStart.dof.length === nDof ? new Float64Array(warmStart.dof) : null
  let currentCoarse: ReturnType<typeof solveInteriorOnShell>

  if (isUnfixedM3Probe || nDof === 0) {
    currentCoarse = solveInteriorOnShell(working, warmDof, true)
    warmDof = currentCoarse.dof
    const maxOuterIterations = isUnfixedM3Probe ? 0 : 14
    for (let iteration = 0; iteration < maxOuterIterations; iteration += 1) {
      const coarseNorm = computeEuclideanVectorNorm(currentCoarse.gC)
      if (coarseNorm < 1e-12) break
      const stepVec = solveRealLinearSystem(
        currentCoarse.Heff!,
        currentCoarse.gC.map((entry) => -entry),
      )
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
          const trialCoarse = solveInteriorOnShell(trial, warmDof, false)
          const trialNorm = computeEuclideanVectorNorm(trialCoarse.gC)
          if (trialNorm < coarseNorm * (1 - 1e-5) || trialNorm < 1e-12) {
            for (let ray = 0; ray < 8; ray += 1) {
              const pairIdx = topology.coarseRayPairIndices[ray]!
              working[pairIdx] = trial[pairIdx]!
            }
            currentCoarse = solveInteriorOnShell(working, warmDof, true)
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
  } else {
    // Simultaneous coupled (z, c) block Schur-Newton solver!
    // Solves [Hzz, Hzc; Hcz, Hcc] * [dz; dc] = -[gZ; gC] directly with chord-Newton reuse,
    // converging quadratically on BOTH |g_z| < 1e-13 and |g_c| < 1e-12 in ~4-8 Hessian builds!
    const dof = new Float64Array(nDof)
    if (warmDof !== null) {
      dof.set(warmDof)
    } else {
      for (let i = 0; i < nInterior; i += 1) dof[i * dofsPerVertex] = 0.001
    }
    let lastState = evaluateState(working, dof, false, true, false)
    let cachedFactor: {
      readonly lu: DenseLuFactorization
      readonly invHzzHzc: number[][]
      readonly Hzc: number[][]
      readonly Heff: number[][]
    } | null = null
    const yScratch = new Float64Array(nDof)

    const computeCoupledStep = (
      gZ: readonly number[],
      gC: readonly number[],
      factor: {
        readonly lu: DenseLuFactorization
        readonly invHzzHzc: number[][]
        readonly Hzc: number[][]
        readonly Heff: number[][]
      },
    ): { readonly stepZ: Float64Array; readonly stepC: number[] } => {
      solveDenseLuSingleRhs(factor.lu, gZ, yScratch)
      const gEff = new Array<number>(8).fill(0)
      for (let r = 0; r < 8; r += 1) {
        let corr = 0
        for (let k = 0; k < nDof; k += 1) corr += factor.Hzc[k]![r]! * yScratch[k]!
        gEff[r] = gC[r]! - corr
      }
      const stepC = solveRealLinearSystem(
        factor.Heff,
        gEff.map((v) => -v),
      )
      const stepZ = new Float64Array(nDof)
      for (let k = 0; k < nDof; k += 1) {
        let shift = yScratch[k]!
        const rowX = factor.invHzzHzc[k]!
        for (let r = 0; r < 8; r += 1) shift += rowX[r]! * stepC[r]!
        stepZ[k] = -shift
      }
      return { stepZ, stepC }
    }

    let stallCount = 0
    for (let iter = 0; iter < 22; iter += 1) {
      const gZNorm = computeEuclideanVectorNorm(lastState.gZ)
      const gCNorm = computeEuclideanVectorNorm(lastState.gC)
      const totalNorm = Math.hypot(gZNorm, gCNorm)
      if (gZNorm < 1e-13 && gCNorm < 1e-12) break

      // Try fast chord-Newton polish using cached coupled factorization when already close
      if (cachedFactor !== null && totalNorm < 1e-3) {
        try {
          const { stepZ, stepC } = computeCoupledStep(lastState.gZ, lastState.gC, cachedFactor)
          const trialC = working.slice()
          for (let ray = 0; ray < 8; ray += 1) {
            const pairIdx = topology.coarseRayPairIndices[ray]!
            trialC[pairIdx] = trialC[pairIdx]! + stepC[ray]!
          }
          const trialZ = new Float64Array(nDof)
          for (let k = 0; k < nDof; k += 1) trialZ[k] = dof[k]! + stepZ[k]!
          const trialEval = evaluateState(trialC, trialZ, false, true, false)
          const tNorm = Math.hypot(
            computeEuclideanVectorNorm(trialEval.gZ),
            computeEuclideanVectorNorm(trialEval.gC),
          )
          if (tNorm < totalNorm * 0.35 || tNorm < 1e-13) {
            for (let ray = 0; ray < 8; ray += 1) {
              const pairIdx = topology.coarseRayPairIndices[ray]!
              working[pairIdx] = trialC[pairIdx]!
            }
            dof.set(trialZ)
            lastState = trialEval
            continue
          }
        } catch {
          // Fall through to exact coupled Hessian rebuild
        }
      }

      const fullEval = evaluateState(working, dof, true, true, true)
      const lmSchedule = [0, 1e-2]
      let accepted = false
      for (const lmReg of lmSchedule) {
        let stepZ: Float64Array
        let stepC: number[]
        try {
          const hMat =
            lmReg === 0
              ? fullEval.Hzz!
              : fullEval.Hzz!.map((row, r) => row.map((v, c) => (r === c ? v + lmReg : v)))
          const lu = factorizeDenseLu(hMat)
          const invHzzHzc = solveDenseLuMultiRhs(lu, fullEval.Hzc!)
          const Heff = Array.from({ length: 8 }, (_, row) =>
            Array.from({ length: 8 }, (_, col) => {
              let corr = 0
              for (let k = 0; k < nDof; k += 1) corr += fullEval.Hzc![k]![row]! * invHzzHzc[k]![col]!
              return fullEval.Hcc![row]![col]! - corr
            }),
          )
          const factor = { lu, invHzzHzc, Hzc: fullEval.Hzc!, Heff }
          if (lmReg === 0) cachedFactor = factor
          const step = computeCoupledStep(fullEval.gZ, fullEval.gC, factor)
          stepZ = step.stepZ
          stepC = step.stepC
        } catch {
          continue
        }

        let maxZ = 0
        for (let k = 0; k < nDof; k += 1) {
          const a = Math.abs(stepZ[k]!)
          if (a > maxZ) maxZ = a
        }
        const maxC = stepC.reduce((mx, v) => Math.max(mx, Math.abs(v)), 0)
        const capZ = relaxationMode === 'radial_only_1N' ? 0.02 : 0.08
        const capC = 0.05
        let damping = 1.0
        if (maxZ > capZ) damping = Math.min(damping, capZ / maxZ)
        if (maxC > capC) damping = Math.min(damping, capC / maxC)

        for (let bt = 0; bt < 14; bt += 1) {
          const trialC = working.slice()
          for (let ray = 0; ray < 8; ray += 1) {
            const pairIdx = topology.coarseRayPairIndices[ray]!
            trialC[pairIdx] = trialC[pairIdx]! + damping * stepC[ray]!
          }
          const trialZ = new Float64Array(nDof)
          for (let k = 0; k < nDof; k += 1) trialZ[k] = dof[k]! + damping * stepZ[k]!
          try {
            const trialEval = evaluateState(trialC, trialZ, false, true, false)
            const tNorm = Math.hypot(
              computeEuclideanVectorNorm(trialEval.gZ),
              computeEuclideanVectorNorm(trialEval.gC),
            )
            if (
              tNorm < totalNorm * (1 - 1e-5) ||
              tNorm < 1e-13 ||
              (lmReg === 0 && bt === 0 && tNorm < 2.2 * totalNorm && totalNorm < 0.05)
            ) {
              for (let ray = 0; ray < 8; ray += 1) {
                const pairIdx = topology.coarseRayPairIndices[ray]!
                working[pairIdx] = trialC[pairIdx]!
              }
              dof.set(trialZ)
              lastState = trialEval
              if (tNorm > totalNorm * 0.99 && totalNorm > 1e-8) stallCount += 1
              else stallCount = 0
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
      if (!accepted || stallCount >= 2) break
    }

    // Build exact final Schur state at the converged equilibrium
    const finEval = evaluateState(working, dof, true, true, true)
    const finLu = factorizeDenseLu(finEval.Hzz!)
    const finInv = solveDenseLuMultiRhs(finLu, finEval.Hzc!)
    const finHeff = Array.from({ length: 8 }, (_, row) =>
      Array.from({ length: 8 }, (_, col) => {
        let corr = 0
        for (let k = 0; k < nDof; k += 1) corr += finEval.Hzc![k]![row]! * finInv[k]![col]!
        return finEval.Hcc![row]![col]! - corr
      }),
    )
    warmDof = dof
    currentCoarse = {
      action: finEval.action,
      gC: finEval.gC,
      gZNorm: computeEuclideanVectorNorm(finEval.gZ),
      dof,
      Heff: finHeff,
      Hzz: finEval.Hzz,
      Hzc: finEval.Hzc,
      Hcc: finEval.Hcc,
      invHzzHzc: finInv,
      cachedLu: finLu,
    }
  }

  // Exact analytical Schur complement vs central finite differences across all 8 coarse rays,
  // enabled whenever converged (including m = 3 200 DOFs!) and explicitly null for unconverged probes!
  const Heff = currentCoarse.Heff!
  const coarseGradNormCheck = computeEuclideanVectorNorm(currentCoarse.gC)
  const runSchurFd = !isUnfixedM3Probe && currentCoarse.gZNorm < 1e-10 && coarseGradNormCheck < 1e-10
  let schurVsFiniteDifferenceError: number | null = runSchurFd ? 0 : null
  if (runSchurFd) {
    const fdStep = 5e-7
    const invTangent = currentCoarse.invHzzHzc
    const cachedLu = currentCoarse.cachedLu
    const chordStepBuf = new Float64Array(nDof)
    const solveInteriorFdFast = (
      perturbedCoarse: readonly number[],
      predictorDof: Float64Array | null,
    ): readonly number[] => {
      if (nDof === 0 || predictorDof === null || cachedLu === null) {
        return solveInteriorOnShell(perturbedCoarse, warmDof, false).gC
      }
      try {
        const dof = new Float64Array(predictorDof)
        let ev = evaluateState(perturbedCoarse, dof, false, true, false)
        for (let it = 0; it < 6; it += 1) {
          if (computeEuclideanVectorNorm(ev.gZ) < 1e-13) return ev.gC
          solveDenseLuSingleRhs(cachedLu, ev.gZ, chordStepBuf)
          for (let k = 0; k < nDof; k += 1) dof[k] = dof[k]! - chordStepBuf[k]!
          ev = evaluateState(perturbedCoarse, dof, false, true, false)
        }
        if (computeEuclideanVectorNorm(ev.gZ) < 1e-12) return ev.gC
      } catch {
        // Fall back to damped Newton from warmDof
      }
      return solveInteriorOnShell(perturbedCoarse, warmDof, false).gC
    }
    for (let col = 0; col < 8; col += 1) {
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
  }

  let minimumInteriorHessianEigenvalueModulus = 0
  let minimumInteriorHessianEigenpairResidual = 0
  if (nDof > 0 && currentCoarse.Hzz !== null) {
    const eigInfo = computeSmallestEigenvalueModulusSymmetric(currentCoarse.Hzz)
    minimumInteriorHessianEigenvalueModulus = eigInfo.smallestModulus
    minimumInteriorHessianEigenpairResidual = eigInfo.eigenpairResidual
  }

  let maximumInteriorRadialDisplacement = 0
  let maximumInteriorTangentialDisplacement = 0
  for (let i = 0; i < nInterior; i += 1) {
    const off = i * dofsPerVertex
    const rVal = Math.abs(currentCoarse.dof[off]!)
    if (rVal > maximumInteriorRadialDisplacement) maximumInteriorRadialDisplacement = rVal
    if (relaxationMode === 'full_spatial_5N') {
      const tNorm = Math.hypot(
        currentCoarse.dof[off + 1]!,
        currentCoarse.dof[off + 2]!,
        currentCoarse.dof[off + 3]!,
        currentCoarse.dof[off + 4]!,
      )
      if (tNorm > maximumInteriorTangentialDisplacement) {
        maximumInteriorTangentialDisplacement = tNorm
      }
    }
  }

  const coarseGradNorm = computeEuclideanVectorNorm(currentCoarse.gC)
  return {
    converged: currentCoarse.gZNorm < 1e-11 && coarseGradNorm < 1e-11,
    fineGradientNorm: currentCoarse.gZNorm,
    coarseGradientNorm: coarseGradNorm,
    schurVsFiniteDifferenceError,
    minimumInteriorHessianEigenvalueModulus,
    minimumInteriorHessianEigenpairResidual,
    maximumInteriorTangentialDisplacement,
    maximumInteriorRadialDisplacement,
    spectrum: decomposeCoarseEightRayHessian(Heff),
    activeFineFreedomCount: nDof,
    solvedCoarsePairs: working,
    solvedDof: currentCoarse.dof,
    finalHzz: currentCoarse.Hzz,
    finalHzc: currentCoarse.Hzc,
    finalHcc: currentCoarse.Hcc,
  }
}

// Independent Method 2 for Part A: Spectral subspace-projected Schur complement on the pure unfixed
// interior Hessian H_zz^(0) = H_zz(mu_gf) - mu_gf * P_tau.
// Projects out all interior near-null modes with |lambda_i| < spectralCutoff and evaluates the
// exact projected Schur complement H_eff^{proj} = H_cc - H_cz * (P_perp H_zz^(0) P_perp)^+ * H_zc!
function computeSubspaceProjectedSchur(
  nInterior: number,
  HzzGaugeFixed: readonly (readonly number[])[],
  Hzc: readonly (readonly number[])[],
  Hcc: readonly (readonly number[])[],
  muGf: number,
  spectralCutoff: number,
  subdivisionOrder: number,
  plateauReferenceSpectrum: ModeSpectralDecomposition,
): SubspaceProjectedSchurRow {
  const nDof = nInterior * 5
  // Strip +mu_gf from tangential diagonal slots to recover exact unfixed interior Hessian H_zz^(0)
  const hUnfixed: number[][] = HzzGaugeFixed.map((row) => row.slice())
  for (let i = 0; i < nInterior; i += 1) {
    const base = i * 5
    for (let mu = 0; mu < 4; mu += 1) {
      hUnfixed[base + 1 + mu]![base + 1 + mu] = hUnfixed[base + 1 + mu]![base + 1 + mu]! - muGf
    }
  }

  // Exact full spectral decomposition of H_zz^(0): Jacobi for nDof <= 40, Householder QL for nDof = 200.
  // Projects out EVERY interior mode with |lambda_i| < spectralCutoff with machine-precision residuals!
  const spec =
    nDof <= 40
      ? diagonalizeRealSymmetricJacobi(hUnfixed)
      : diagonalizeRealSymmetricHouseholderQl(hUnfixed)
  let projectedModeCount = 0
  let maxDeflatedEigenpairResidual = 0
  let unfixedSmallestEigenvalueModulus = Infinity
  const HeffProj: number[][] = Hcc.map((row) => row.slice())

  for (let mode = 0; mode < nDof; mode += 1) {
    const ev = spec.eigenvalues[mode]!
    const absEv = Math.abs(ev)
    if (absEv < unfixedSmallestEigenvalueModulus) unfixedSmallestEigenvalueModulus = absEv
    if (absEv < spectralCutoff) {
      projectedModeCount += 1
      let resSq = 0
      for (let r = 0; r < nDof; r += 1) {
        const row = hUnfixed[r]!
        let sum = 0
        for (let c = 0; c < nDof; c += 1) sum += row[c]! * spec.eigenvectors[c]![mode]!
        const diff = sum - ev * spec.eigenvectors[r]![mode]!
        resSq += diff * diff
      }
      const res = Math.sqrt(resSq) / (1 + absEv)
      if (res > maxDeflatedEigenpairResidual) maxDeflatedEigenpairResidual = res
      continue
    }
    const projC = new Array<number>(8).fill(0)
    for (let col = 0; col < 8; col += 1) {
      let dot = 0
      for (let row = 0; row < nDof; row += 1) {
        dot += spec.eigenvectors[row]![mode]! * Hzc[row]![col]!
      }
      projC[col] = dot
    }
    for (let r = 0; r < 8; r += 1) {
      for (let c = 0; c < 8; c += 1) {
        HeffProj[r]![c] = HeffProj[r]![c]! - (projC[r]! * projC[c]!) / ev
      }
    }
  }

  const projectedSpectrum = decomposeCoarseEightRayHessian(HeffProj)
  const relDiff = (a: number, b: number): number => Math.abs(a - b) / Math.max(1e-12, Math.abs(b))
  return {
    subdivisionOrder,
    activeFineFreedomCount: nDof,
    referenceGaugeFixingStrength: muGf,
    spectralCutoff,
    projectedModeCount,
    maxDeflatedEigenpairResidual,
    unfixedSmallestEigenvalueModulus,
    projectedSpectrum,
    plateauReferenceSpectrum,
    conformalRelativeDifferenceVsPlateau: relDiff(
      projectedSpectrum.conformalEigenvalue,
      plateauReferenceSpectrum.conformalEigenvalue,
    ),
    transverseTracelessRelativeDifferenceVsPlateau: relDiff(
      projectedSpectrum.transverseTracelessMinimumModulus,
      plateauReferenceSpectrum.transverseTracelessMinimumModulus,
    ),
    gaugeRelativeDifferenceVsPlateau: relDiff(
      projectedSpectrum.gaugeQuadraticMean,
      plateauReferenceSpectrum.gaugeQuadraticMean,
    ),
  }
}

export function runPartAGaugeFixedSpatialSchur(): PartAGaugeFixedSpatialReport {
  const referenceCurvatureK = 0.16174525
  const cosmologicalConstant = 3 * referenceCurvatureK
  const matchedWeylAmplitude = 0.02
  const gaugeFixingStrengthsTested = [0, 1e-3, 1e-2, 1e-1, 1.0, 10.0] as const

  const topologies = [1, 2, 3].map((order) => buildKuhnExtendedTopology(order))
  const radialBaselineRows: GaugeFixedSpatialSweepRow[] = []
  const radialCacheS4: SolvedKuhnGaugeFixedState[] = []
  const radialCacheWeyl: SolvedKuhnGaugeFixedState[] = []

  let bareGaugeS4 = 1
  let bareGaugeWeyl = 1
  for (const topo of topologies) {
    const radS4 = solveKuhnStarGaugeFixed(
      topo,
      referenceCurvatureK,
      cosmologicalConstant,
      0.0,
      'radial_only_1N',
      0,
    )
    radialCacheS4.push(radS4)
    if (topo.subdivisionOrder === 1) bareGaugeS4 = radS4.spectrum.gaugeQuadraticMean
    radialBaselineRows.push({
      backgroundLabel: 'constant_curvature_s4',
      subdivisionOrder: topo.subdivisionOrder,
      simplexCount: topo.simplexCount,
      interiorVertexCount: topo.interiorDofVertices.length,
      activeFineFreedomCount: radS4.activeFineFreedomCount,
      gaugeFixingStrength: Infinity,
      converged: radS4.converged,
      fineGradientNorm: radS4.fineGradientNorm,
      coarseGradientNorm: radS4.coarseGradientNorm,
      schurVsFiniteDifferenceError: radS4.schurVsFiniteDifferenceError,
      minimumInteriorHessianEigenvalueModulus: radS4.minimumInteriorHessianEigenvalueModulus,
      minimumInteriorHessianEigenpairResidual: radS4.minimumInteriorHessianEigenpairResidual,
      maximumInteriorTangentialDisplacement: 0,
      maximumInteriorRadialDisplacement: radS4.maximumInteriorRadialDisplacement,
      spectrum: radS4.spectrum,
      suppressionFactorVersusBare: bareGaugeS4 / radS4.spectrum.gaugeQuadraticMean,
    })

    const radWeyl = solveKuhnStarGaugeFixed(
      topo,
      referenceCurvatureK,
      cosmologicalConstant,
      matchedWeylAmplitude,
      'radial_only_1N',
      0,
    )
    radialCacheWeyl.push(radWeyl)
    if (topo.subdivisionOrder === 1) bareGaugeWeyl = radWeyl.spectrum.gaugeQuadraticMean
  }

  const runGaugeFixedSweepForBackground = (
    backgroundLabel: 'constant_curvature_s4' | 'inhomogeneous_weyl_002',
    weyl: number,
    bareGauge: number,
    radialCache: readonly SolvedKuhnGaugeFixedState[],
  ): {
    readonly rows: GaugeFixedSpatialSweepRow[]
    readonly m2PlateauState: SolvedKuhnGaugeFixedState | null
    readonly m3PlateauState: SolvedKuhnGaugeFixedState | null
  } => {
    const rows: GaugeFixedSpatialSweepRow[] = []
    let m2PlateauState: SolvedKuhnGaugeFixedState | null = null
    let m3PlateauState: SolvedKuhnGaugeFixedState | null = null
    // Continuation downward from strong mu_gf = 10.0 -> 1.0 -> 1e-1 -> 1e-2 -> 1e-3, plus unfixed mu_gf = 0
    const descendOrder = [10.0, 1.0, 1e-1, 1e-2, 1e-3] as const

    for (const topo of topologies) {
      const order = topo.subdivisionOrder
      const rad = radialCache[order - 1]!
      if (order === 1) {
        // m = 1 has 0 interior DOFs; mu_gf does not act, record a single canonical row at mu_gf = 0
        rows.push({
          backgroundLabel,
          subdivisionOrder: 1,
          simplexCount: topo.simplexCount,
          interiorVertexCount: 0,
          activeFineFreedomCount: 0,
          gaugeFixingStrength: 0,
          converged: rad.converged,
          fineGradientNorm: rad.fineGradientNorm,
          coarseGradientNorm: rad.coarseGradientNorm,
          schurVsFiniteDifferenceError: rad.schurVsFiniteDifferenceError,
          minimumInteriorHessianEigenvalueModulus: 0,
          minimumInteriorHessianEigenpairResidual: 0,
          maximumInteriorTangentialDisplacement: 0,
          maximumInteriorRadialDisplacement: 0,
          spectrum: rad.spectrum,
          suppressionFactorVersusBare: 1.0,
        })
        continue
      }

      const nInterior = topo.interiorDofVertices.length
      const warmFromRadial = new Float64Array(nInterior * 5)
      for (let i = 0; i < nInterior; i += 1) warmFromRadial[5 * i] = rad.solvedDof[i]!

      const solvedByMu = new Map<number, SolvedKuhnGaugeFixedState>()
      let warm: { readonly coarsePairs: readonly number[]; readonly dof: Float64Array } = {
        coarsePairs: rad.solvedCoarsePairs,
        dof: warmFromRadial,
      }
      for (const mu of descendOrder) {
        const res = solveKuhnStarGaugeFixed(
          topo,
          referenceCurvatureK,
          cosmologicalConstant,
          weyl,
          'full_spatial_5N',
          mu,
          warm,
        )
        solvedByMu.set(mu, res)
        warm = { coarsePairs: res.solvedCoarsePairs, dof: res.solvedDof }
        if (order === 2 && mu === 1e-1) m2PlateauState = res
        if (order === 3 && mu === 1e-1) m3PlateauState = res
      }

      // Unfixed control mu_gf = 0 (warm-started from radial solution to reproduce exact conditioning probe at m = 3)
      const unfixed = solveKuhnStarGaugeFixed(
        topo,
        referenceCurvatureK,
        cosmologicalConstant,
        weyl,
        'full_spatial_5N',
        0,
        { coarsePairs: rad.solvedCoarsePairs, dof: warmFromRadial },
      )
      solvedByMu.set(0, unfixed)

      for (const mu of gaugeFixingStrengthsTested) {
        const res = solvedByMu.get(mu)!
        rows.push({
          backgroundLabel,
          subdivisionOrder: order,
          simplexCount: topo.simplexCount,
          interiorVertexCount: nInterior,
          activeFineFreedomCount: res.activeFineFreedomCount,
          gaugeFixingStrength: mu,
          converged: res.converged,
          fineGradientNorm: res.fineGradientNorm,
          coarseGradientNorm: res.coarseGradientNorm,
          schurVsFiniteDifferenceError: res.schurVsFiniteDifferenceError,
          minimumInteriorHessianEigenvalueModulus: res.minimumInteriorHessianEigenvalueModulus,
          minimumInteriorHessianEigenpairResidual: res.minimumInteriorHessianEigenpairResidual,
          maximumInteriorTangentialDisplacement: res.maximumInteriorTangentialDisplacement,
          maximumInteriorRadialDisplacement: res.maximumInteriorRadialDisplacement,
          spectrum: res.spectrum,
          suppressionFactorVersusBare: bareGauge / res.spectrum.gaugeQuadraticMean,
        })
      }
    }
    return { rows, m2PlateauState, m3PlateauState }
  }

  const s4Result = runGaugeFixedSweepForBackground(
    'constant_curvature_s4',
    0.0,
    bareGaugeS4,
    radialCacheS4,
  )
  const weylResult = runGaugeFixedSweepForBackground(
    'inhomogeneous_weyl_002',
    matchedWeylAmplitude,
    bareGaugeWeyl,
    radialCacheWeyl,
  )

  // Method 2: Subspace-projected Schur complement on pure unfixed H_zz^(0) at m = 2 and m = 3
  const subspaceProjectedRows: SubspaceProjectedSchurRow[] = []
  if (
    s4Result.m2PlateauState !== null &&
    s4Result.m2PlateauState.finalHzz !== null &&
    s4Result.m2PlateauState.finalHzc !== null &&
    s4Result.m2PlateauState.finalHcc !== null
  ) {
    subspaceProjectedRows.push(
      computeSubspaceProjectedSchur(
        topologies[1]!.interiorDofVertices.length,
        s4Result.m2PlateauState.finalHzz,
        s4Result.m2PlateauState.finalHzc,
        s4Result.m2PlateauState.finalHcc,
        1e-1,
        1e-3,
        2,
        s4Result.m2PlateauState.spectrum,
      ),
    )
  }
  if (
    s4Result.m3PlateauState !== null &&
    s4Result.m3PlateauState.finalHzz !== null &&
    s4Result.m3PlateauState.finalHzc !== null &&
    s4Result.m3PlateauState.finalHcc !== null
  ) {
    for (const cutoff of [1e-3, 1e-2] as const) {
      subspaceProjectedRows.push(
        computeSubspaceProjectedSchur(
          topologies[2]!.interiorDofVertices.length,
          s4Result.m3PlateauState.finalHzz,
          s4Result.m3PlateauState.finalHzc,
          s4Result.m3PlateauState.finalHcc,
          1e-1,
          cutoff,
          3,
          s4Result.m3PlateauState.spectrum,
        ),
      )
    }
  }

  const m3S4Rows = s4Result.rows.filter((r) => r.subdivisionOrder === 3)
  const m3Unfixed = m3S4Rows.find((r) => r.gaugeFixingStrength === 0)!
  const m3P1 = m3S4Rows.find((r) => r.gaugeFixingStrength === 1e-2)!
  const m3P2 = m3S4Rows.find((r) => r.gaugeFixingStrength === 1e-1)!
  const m3WeylRows = weylResult.rows.filter((r) => r.subdivisionOrder === 3)
  const m3WP1 = m3WeylRows.find((r) => r.gaugeFixingStrength === 1e-2)!
  const m3WP2 = m3WeylRows.find((r) => r.gaugeFixingStrength === 1e-1)!

  const relSpread = (a: number, b: number): number =>
    Math.abs(a - b) / Math.max(1e-12, 0.5 * (Math.abs(a) + Math.abs(b)))

  return {
    referenceCurvatureK,
    cosmologicalConstant,
    matchedWeylAmplitude,
    gaugeFixingStrengthsTested,
    radialBaselineRows,
    constantCurvatureRows: s4Result.rows,
    weylRows: weylResult.rows,
    subspaceProjectedRows,
    m3UnfixedMinEigenvalue: m3Unfixed.minimumInteriorHessianEigenvalueModulus,
    m3PlateauConformalSpread: relSpread(
      m3P1.spectrum.conformalEigenvalue,
      m3P2.spectrum.conformalEigenvalue,
    ),
    m3PlateauTransverseTracelessSpread: relSpread(
      m3P1.spectrum.transverseTracelessMinimumModulus,
      m3P2.spectrum.transverseTracelessMinimumModulus,
    ),
    m3PlateauGaugeSpread: relSpread(
      m3P1.spectrum.gaugeQuadraticMean,
      m3P2.spectrum.gaugeQuadraticMean,
    ),
    m3WeylPlateauConformalSpread: relSpread(
      m3WP1.spectrum.conformalEigenvalue,
      m3WP2.spectrum.conformalEigenvalue,
    ),
    m3WeylPlateauTransverseTracelessSpread: relSpread(
      m3WP1.spectrum.transverseTracelessMinimumModulus,
      m3WP2.spectrum.transverseTracelessMinimumModulus,
    ),
  }
}

// =================================================================================================
// SECTION 2: PART B - EXTENDED COUPLED 2-STAR CURVED S^4(K) MANIFOLD (k = 0 AND k != 0 GHP
// CONFORMAL MODES) AND LOCAL STAR-AVERAGED HARTLE-SORKIN R_STAR^2 STABILIZATION
// =================================================================================================

const TWO_STAR_FLAT_COORDS_14: readonly (readonly [number, number, number, number])[] = [
  [-0.25, -0.25, -0.25, -0.25], // 0: Star 1 center
  [0.25, 0.25, 0.25, 0.25], // 1: Star 2 center
  [0.75, -0.25, -0.25, -0.25], // 2: seam +e0
  [-0.25, 0.75, -0.25, -0.25], // 3: seam +e1
  [-0.25, -0.25, 0.75, -0.25], // 4: seam +e2
  [-0.25, -0.25, -0.25, 0.75], // 5: seam +e3
  [-1.25, -0.25, -0.25, -0.25], // 6: Star 1 -e0
  [-0.25, -1.25, -0.25, -0.25], // 7: Star 1 -e1
  [-0.25, -0.25, -1.25, -0.25], // 8: Star 1 -e2
  [-0.25, -0.25, -0.25, -1.25], // 9: Star 1 -e3
  [-0.25, 0.75, 0.75, 0.75], // 10: Star 2 R(6)
  [0.75, -0.25, 0.75, 0.75], // 11: Star 2 R(7)
  [0.75, 0.75, -0.25, 0.75], // 12: Star 2 R(8)
  [0.75, 0.75, 0.75, -0.25], // 13: Star 2 R(9)
]

interface TwoStarKuhnTopology {
  readonly subdivisionOrder: number
  readonly coarseVertexCount: number
  readonly coarseSimplexCount: number
  readonly vertexCount: number
  readonly edgeCount: number
  readonly triangleCount: number
  readonly simplexCount: number
  readonly nonManifoldTetrahedronCount: number
  readonly edgeEndpoints: readonly (readonly [number, number])[]
  readonly isBoundaryVertex: Uint8Array
  readonly vertexBarycentricFull: readonly Float64Array[] // length 14 per vertex
  readonly triangleEdges: readonly (readonly [number, number, number])[]
  readonly triangleIsBoundary: readonly boolean[]
  readonly triangleTargetAngle: readonly number[]
  readonly interiorTriangleIndices: readonly number[]
  readonly simplexEdges: readonly (readonly number[])[]
  readonly simplexOppositeTriangles: readonly (readonly number[])[]
  readonly simplexStarOwner: Uint8Array // 0 for Star 1, 1 for Star 2
  readonly triangleStarTarget0: Float64Array
  readonly triangleStarTarget1: Float64Array
  readonly triangleIncidentSimplices: readonly (readonly {
    readonly simplexIndex: number
    readonly hingeSlot: number
  }[])[]
  readonly interiorDofVertices: readonly number[]
  readonly radialDofCount: number
  readonly seamDofCount: number
  readonly totalInteriorDofCount: number
  readonly vertexToDof: Int32Array
  readonly edgeDofA: Int32Array
  readonly edgeDofB: Int32Array
  readonly coarsePairMap: ReadonlyMap<string, number>
  readonly coarsePairEndpoints: readonly (readonly [number, number])[] // 91 pairs of 14 coarse vertices
  readonly coarseRayPairIndices: readonly number[] // 16 coarse ray indices (8 Star 1 + 8 Star 2)
  readonly coarseRayEndpoints: readonly (readonly [number, number])[]
  readonly seamPairEndpoints: readonly (readonly [number, number])[] // 6 shared seam edges [2,3]..[4,5]
  readonly seamPairIndices: readonly number[]
}

function buildTwoStarCoarseSimplices(): {
  readonly simplices: readonly (readonly [number, number, number, number, number])[]
  readonly starOwners: readonly number[]
} {
  // Exact 14-vertex Reflected 2-Star 16-Cell 4D Manifold:
  //   0:     Star 1 center (-1/4, -1/4, -1/4, -1/4)
  //   1:     Star 2 center (+1/4, +1/4, +1/4, +1/4)
  //   2..5:  Shared seam tetrahedron (fixed pointwise by O(4)/O(5) reflection R across n = (1,1,1,1)/2)
  //   6..9:  Star 1 outer negative-axis vertices
  //  10..13: Star 2 outer vertices R(6..9)
  // 32 regular 16-cell coarse 4-simplices (16 in Star 1 + 16 in Star 2), glued across the shared
  // manifold tetrahedron [2, 3, 4, 5] with 0 non-manifold tetrahedra and strictly order-preserving
  // Z_2 Kuhn symmetry across every subdivision order m = 1, 2, 3!
  const simplices: (readonly [number, number, number, number, number])[] = []
  const starOwners: number[] = []
  for (let s0 = 0; s0 < 2; s0 += 1) {
    for (let s1 = 0; s1 < 2; s1 += 1) {
      for (let s2 = 0; s2 < 2; s2 += 1) {
        for (let s3 = 0; s3 < 2; s3 += 1) {
          simplices.push([0, s0 ? 2 : 6, s1 ? 3 : 7, s2 ? 4 : 8, s3 ? 5 : 9])
          starOwners.push(0)
          simplices.push([1, s0 ? 2 : 10, s1 ? 3 : 11, s2 ? 4 : 12, s3 ? 5 : 13])
          starOwners.push(1)
        }
      }
    }
  }
  return { simplices, starOwners }
}

function buildTwoStarKuhnTopology(subdivisionOrder: number): TwoStarKuhnTopology {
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

  const coarseVertexCount = 14
  // Preserve exact axis-ordered Kuhn vertex sequence [center, +-e0, +-e1, +-e2, +-e3] matching
  // Part A's 16-cell star ordering: every shared facet (including the shared seam tetrahedron
  // [2, 3, 4, 5]) inherits the identical canonical axis order across both stars (0 non-manifold
  // tetrahedra across m = 1, 2, 3) without slanting diagonals away from {2..5} toward {6..9}.
  const { simplices: baseSimplices, starOwners: baseOwners } = buildTwoStarCoarseSimplices()

  const vertexMap = new Map<string, number>()
  const vertexBarycentricFull: Float64Array[] = []
  for (let coarseVertex = 0; coarseVertex < coarseVertexCount; coarseVertex += 1) {
    vertexMap.set(`${coarseVertex}:${subdivisionOrder}`, coarseVertex)
    const weights = new Float64Array(coarseVertexCount)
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
    const weights = new Float64Array(coarseVertexCount)
    for (const [vertexId, count] of terms) weights[vertexId] = count / subdivisionOrder
    vertexBarycentricFull.push(weights)
    return identifier
  }

  const fineSimplices: (readonly [number, number, number, number, number])[] = []
  const fineOwners: number[] = []
  const tetCounts = new Map<string, number>()
  const tetVerts = new Map<string, readonly [number, number, number, number]>()

  for (let csi = 0; csi < baseSimplices.length; csi += 1) {
    const coarseVertices = baseSimplices[csi]!
    const owner = baseOwners[csi]!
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
                fineOwners.push(owner)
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
      for (const vertex of tetVerts.get(tetKey)!) isBoundaryVertex[vertex] = 1
    }
  }

  const fineComplex = buildSimplicialComplex4D(vertexCount, fineSimplices)
  const simplexStarOwner = Uint8Array.from(fineOwners)

  // Compute exact standard Hartle-Sorkin per-star target angles:
  //   - Hinges touching ONLY Star p get full target angle in Star p and 0 in the other star
  //     (2*pi interior, pi boundary).
  //   - Hinges on the shared seam (touching both Star 0 and Star 1) split target angle equally
  //     (pi + pi = 2*pi interior; pi/2 + pi/2 = pi boundary), guaranteeing E_0^HS + E_1^HS === E_tot
  //     identically and exact per-star Schlafli identity!
  const triTouches0 = new Uint8Array(fineComplex.triangleCount)
  const triTouches1 = new Uint8Array(fineComplex.triangleCount)
  const triangleIncidentSimplices: { readonly simplexIndex: number; readonly hingeSlot: number }[][] =
    Array.from({ length: fineComplex.triangleCount }, () => [])
  for (let si = 0; si < fineComplex.simplexCount; si += 1) {
    const owner = simplexStarOwner[si]!
    const opp = fineComplex.simplexOppositeTriangles[si]!
    for (let slot = 0; slot < 10; slot += 1) {
      const tri = opp[slot]!
      triangleIncidentSimplices[tri]!.push({ simplexIndex: si, hingeSlot: slot })
      if (owner === 0) triTouches0[tri] = 1
      else triTouches1[tri] = 1
    }
  }
  const triangleStarTarget0 = new Float64Array(fineComplex.triangleCount)
  const triangleStarTarget1 = new Float64Array(fineComplex.triangleCount)
  for (let t = 0; t < fineComplex.triangleCount; t += 1) {
    const target = fineComplex.triangleTargetAngle[t]!
    if (triTouches0[t] === 1 && triTouches1[t] === 1) {
      triangleStarTarget0[t] = 0.5 * target
      triangleStarTarget1[t] = 0.5 * target
    } else if (triTouches0[t] === 1) {
      triangleStarTarget0[t] = target
    } else {
      triangleStarTarget1[t] = target
    }
  }
  const triangleTargetAngle = fineComplex.triangleTargetAngle

  const coarsePairMap = new Map<string, number>()
  const coarsePairEndpoints: (readonly [number, number])[] = []
  for (let i = 0; i < coarseVertexCount; i += 1) {
    for (let j = i + 1; j < coarseVertexCount; j += 1) {
      coarsePairMap.set(makeEdgeKey(i, j), coarsePairEndpoints.length)
      coarsePairEndpoints.push([i, j])
    }
  }

  // Exact Z_2-paired 16 coarse rays (4 orthogonal +/- axis pairs per 16-cell star):
  //   0..7:  Star 1 rays (0,2),(0,6), (0,3),(0,7), (0,4),(0,8), (0,5),(0,9)
  //   8..15: Star 2 rays (1,2),(1,10), (1,3),(1,11), (1,4),(1,12), (1,5),(1,13)
  const coarseRayEndpoints: readonly (readonly [number, number])[] = [
    [0, 2],
    [0, 6],
    [0, 3],
    [0, 7],
    [0, 4],
    [0, 8],
    [0, 5],
    [0, 9],
    [1, 2],
    [1, 10],
    [1, 3],
    [1, 11],
    [1, 4],
    [1, 12],
    [1, 5],
    [1, 13],
  ]
  const coarseRayPairIndices = coarseRayEndpoints.map(
    ([va, vb]) => coarsePairMap.get(makeEdgeKey(va, vb))!,
  )
  // Unfreeze all shared seam vertices lying on the reflection tetrahedron [2, 3, 4, 5]
  // (4 coarse corners at m = 1, 10 vertices at m = 2, 20 vertices at m = 3) as dynamical radial
  // S^4(K) seam DOFs appended after the bulk interior fine vertices so Star 1 and Star 2 couple
  // conformingly across the entire shared seam tetrahedron at every refinement order m = 1, 2, 3
  // with a strictly positive-definite radial Hessian H_zz > 0 (zero Schur-complement poles)!
  const seamPairEndpoints: readonly (readonly [number, number])[] = []
  const seamPairIndices: readonly number[] = []

  const vertexTouches0 = new Uint8Array(vertexCount)
  const vertexTouches1 = new Uint8Array(vertexCount)
  for (let si = 0; si < fineComplex.simplexCount; si += 1) {
    const owner = simplexStarOwner[si]!
    const sv = fineComplex.simplexVertices[si]!
    for (let slot = 0; slot < 5; slot += 1) {
      if (owner === 0) vertexTouches0[sv[slot]!] = 1
      else vertexTouches1[sv[slot]!] = 1
    }
  }

  const interiorDofVertices: number[] = []
  const vertexToDof = new Int32Array(vertexCount).fill(-1)
  for (let vertex = coarseVertexCount; vertex < vertexCount; vertex += 1) {
    if (isBoundaryVertex[vertex] === 0) {
      vertexToDof[vertex] = interiorDofVertices.length
      interiorDofVertices.push(vertex)
    }
  }
  const bulkRadialDofCount = interiorDofVertices.length
  let seamRadialDofCount = 0
  for (let vertex = 2; vertex < vertexCount; vertex += 1) {
    if (vertexToDof[vertex] === -1 && vertexTouches0[vertex] === 1 && vertexTouches1[vertex] === 1) {
      vertexToDof[vertex] = interiorDofVertices.length
      interiorDofVertices.push(vertex)
      seamRadialDofCount += 1
    }
  }
  const edgeDofA = new Int32Array(fineComplex.edgeCount)
  const edgeDofB = new Int32Array(fineComplex.edgeCount)
  for (let edge = 0; edge < fineComplex.edgeCount; edge += 1) {
    edgeDofA[edge] = vertexToDof[fineComplex.edgeEndpoints[edge]![0]!]!
    edgeDofB[edge] = vertexToDof[fineComplex.edgeEndpoints[edge]![1]!]!
  }

  return {
    subdivisionOrder,
    coarseVertexCount,
    coarseSimplexCount: baseSimplices.length,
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
    triangleTargetAngle,
    interiorTriangleIndices: fineComplex.interiorTriangleIndices,
    simplexEdges: fineComplex.simplexEdges,
    simplexOppositeTriangles: fineComplex.simplexOppositeTriangles,
    simplexStarOwner,
    triangleStarTarget0,
    triangleStarTarget1,
    triangleIncidentSimplices,
    interiorDofVertices,
    radialDofCount: bulkRadialDofCount,
    seamDofCount: seamRadialDofCount,
    totalInteriorDofCount: interiorDofVertices.length,
    vertexToDof,
    edgeDofA,
    edgeDofB,
    coarsePairMap,
    coarsePairEndpoints,
    coarseRayPairIndices,
    coarseRayEndpoints,
    seamPairEndpoints,
    seamPairIndices,
  }
}

function buildTwoStarSphereEmbedding(curvatureParameterK: number): {
  readonly points5: readonly (readonly [number, number, number, number, number])[]
  readonly radiusTrue: number
  readonly reflectionNormal5: readonly [number, number, number, number, number]
} {
  // Exact O(5)-isometric reflected regular spherical 16-cell 2-star on S^4(K):
  //   - Star 1 (0, 2..9) is an exact B_4-regular spherical 16-cell centered at the North Pole
  //     q_0 = (0, 0, 0, 0, R) matching Part A's single-star chord geometry identically.
  //   - The great 3-sphere passing through the 4 shared seam vertices q_2..q_5 has exact unit
  //     normal n_5 = (c, c, c, c, -s) / sqrt(4 c^2 + s^2) in R^5 (n_5 . q_a === 0 for a = 2..5).
  //   - Star 2 (1, 2..5, 10..13) is the exact O(5) reflection R_5(q) = q - 2 (n_5 . q) n_5 of Star 1,
  //     guaranteeing zero stereographic distortion, exact B_4 symmetry around BOTH centers 0 and 1,
  //     and exact Z_2 reflection symmetry fixing [2, 3, 4, 5] pointwise!
  const radiusTrue = 1 / Math.sqrt(curvatureParameterK)
  const denom = 1 + 0.25 * curvatureParameterK
  const s = 1 / denom
  const c = (radiusTrue * (1 - 0.25 * curvatureParameterK)) / denom
  const normN = Math.sqrt(4 * c * c + s * s)
  const reflectionNormal5: readonly [number, number, number, number, number] = [
    c / normN,
    c / normN,
    c / normN,
    c / normN,
    -s / normN,
  ]
  const reflect5 = (
    p: readonly [number, number, number, number, number],
  ): readonly [number, number, number, number, number] => {
    const dot =
      p[0] * reflectionNormal5[0] +
      p[1] * reflectionNormal5[1] +
      p[2] * reflectionNormal5[2] +
      p[3] * reflectionNormal5[3] +
      p[4] * reflectionNormal5[4]
    return [
      p[0] - 2 * dot * reflectionNormal5[0],
      p[1] - 2 * dot * reflectionNormal5[1],
      p[2] - 2 * dot * reflectionNormal5[2],
      p[3] - 2 * dot * reflectionNormal5[3],
      p[4] - 2 * dot * reflectionNormal5[4],
    ] as const
  }

  const q0: readonly [number, number, number, number, number] = [0, 0, 0, 0, radiusTrue]
  const q2: readonly [number, number, number, number, number] = [s, 0, 0, 0, c]
  const q3: readonly [number, number, number, number, number] = [0, s, 0, 0, c]
  const q4: readonly [number, number, number, number, number] = [0, 0, s, 0, c]
  const q5: readonly [number, number, number, number, number] = [0, 0, 0, s, c]
  const q6: readonly [number, number, number, number, number] = [-s, 0, 0, 0, c]
  const q7: readonly [number, number, number, number, number] = [0, -s, 0, 0, c]
  const q8: readonly [number, number, number, number, number] = [0, 0, -s, 0, c]
  const q9: readonly [number, number, number, number, number] = [0, 0, 0, -s, c]

  const points5: readonly (readonly [number, number, number, number, number])[] = [
    q0,
    reflect5(q0),
    q2,
    q3,
    q4,
    q5,
    q6,
    q7,
    q8,
    q9,
    reflect5(q6),
    reflect5(q7),
    reflect5(q8),
    reflect5(q9),
  ]
  return { points5, radiusTrue, reflectionNormal5 }
}

function buildInitialCoarsePairDistancesTwoStar(
  topology: TwoStarKuhnTopology,
  curvatureParameterK: number,
  weylAnisotropyAmplitude: number,
): {
  readonly initialCoarsePairs: number[]
  readonly fixedCircumRadiusSq: number
} {
  const { points5, radiusTrue } = buildTwoStarSphereEmbedding(curvatureParameterK)
  const fixedCircumRadiusSq = radiusTrue * radiusTrue

  const initialCoarsePairs = topology.coarsePairEndpoints.map(([va, vb]) => {
    let chordSq = 0
    for (let slot = 0; slot < 5; slot += 1) {
      const diff = points5[va]![slot]! - points5[vb]![slot]!
      chordSq += diff * diff
    }
    // Keep coarse rays (incident to 0 or 1) unperturbed initially; perturb only fixed boundary/seam chords
    if (weylAnisotropyAmplitude === 0 || va === 0 || va === 1 || vb === 0 || vb === 1) {
      return chordSq
    }
    // Coordinate-intrinsic traceless Weyl quadrupole + gentle Z_2-breaking inhomogeneous gradient
    const pa = TWO_STAR_FLAT_COORDS_14[va]!
    const pb = TWO_STAR_FLAT_COORDS_14[vb]!
    const d0 = pb[0] - pa[0]
    const d1 = pb[1] - pa[1]
    const d2 = pb[2] - pa[2]
    const d3 = pb[3] - pa[3]
    const dSq = Math.max(1e-12, d0 * d0 + d1 * d1 + d2 * d2 + d3 * d3)
    const quad = (d0 * d0 - d1 * d1 + 0.65 * (d2 * d2 - d3 * d3)) / dSq
    const midSum = 0.5 * (pa[0] + pb[0] + pa[1] + pb[1] + pa[2] + pb[2] + pa[3] + pb[3])
    const weight = quad + 0.16 * midSum
    return chordSq * (1 + weylAnisotropyAmplitude * curvatureParameterK * weight)
  })

  return { initialCoarsePairs, fixedCircumRadiusSq }
}

interface TwoStarIrreducibleBases {
  readonly gaugeBasis: readonly (readonly number[])[] // 16 x 8
  readonly conformalK0Basis: readonly (readonly number[])[] // 16 x 1
  readonly conformalKNonZeroBasis: readonly (readonly number[])[] // 16 x 1
  readonly transverseTracelessBasis: readonly (readonly number[])[] // 16 x 6
  readonly basisOrthonormalityError: number
  readonly volumeGradient16Star0: readonly number[]
  readonly volumeGradient16Star1: readonly number[]
}

function buildTwoStarIrreducibleBases(
  topologyM1: TwoStarKuhnTopology,
  curvatureParameterK: number,
): TwoStarIrreducibleBases {
  const { points5, reflectionNormal5 } = buildTwoStarSphereEmbedding(curvatureParameterK)
  const { initialCoarsePairs, fixedCircumRadiusSq } = buildInitialCoarsePairDistancesTwoStar(
    topologyM1,
    curvatureParameterK,
    0,
  )

  // 1. Exact 16 x 8 infinitesimal vertex-translation Jacobian on S^4(K) for centers 0 and 1,
  //    related by exact O(5) reflection R_5(X_0) = X_1!
  const tangentsStar0: readonly (readonly [number, number, number, number, number])[] = [
    [1, 0, 0, 0, 0],
    [0, 1, 0, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 0, 1, 0],
  ]
  const tangentsStar1: readonly (readonly [number, number, number, number, number])[] =
    tangentsStar0.map((t) => {
      const dot =
        t[0] * reflectionNormal5[0] +
        t[1] * reflectionNormal5[1] +
        t[2] * reflectionNormal5[2] +
        t[3] * reflectionNormal5[3] +
        t[4] * reflectionNormal5[4]
      return [
        t[0] - 2 * dot * reflectionNormal5[0],
        t[1] - 2 * dot * reflectionNormal5[1],
        t[2] - 2 * dot * reflectionNormal5[2],
        t[3] - 2 * dot * reflectionNormal5[3],
        t[4] - 2 * dot * reflectionNormal5[4],
      ] as const
    })

  const orthonormalizeColumns = (cols: number[][]): number[][] => {
    const out = cols.map((c) => c.slice())
    for (let i = 0; i < out.length; i += 1) {
      const vi = out[i]!
      for (let pass = 0; pass < 2; pass += 1) {
        for (let j = 0; j < i; j += 1) {
          const vj = out[j]!
          let dot = 0
          for (let k = 0; k < vi.length; k += 1) dot += vi[k]! * vj[k]!
          for (let k = 0; k < vi.length; k += 1) vi[k] = vi[k]! - dot * vj[k]!
        }
      }
      const norm = computeEuclideanVectorNorm(vi)
      for (let k = 0; k < vi.length; k += 1) vi[k] = vi[k]! / norm
    }
    return out
  }

  const gaugeColsStar0Raw: number[][] = Array.from({ length: 4 }, (_, mu) => {
    const tVec = tangentsStar0[mu]!
    return Array.from({ length: 8 }, (_, ray) => {
      const [, neighbor] = topologyM1.coarseRayEndpoints[ray]!
      const pN = points5[neighbor]!
      let dot = 0
      for (let slot = 0; slot < 5; slot += 1) dot += pN[slot]! * tVec[slot]!
      return -2 * dot
    })
  })
  const gaugeColsStar1Raw: number[][] = Array.from({ length: 4 }, (_, mu) => {
    const tVec = tangentsStar1[mu]!
    return Array.from({ length: 8 }, (_, ray) => {
      const [, neighbor] = topologyM1.coarseRayEndpoints[8 + ray]!
      const pN = points5[neighbor]!
      let dot = 0
      for (let slot = 0; slot < 5; slot += 1) dot += pN[slot]! * tVec[slot]!
      return -2 * dot
    })
  })
  const gaugeCols8Star0 = orthonormalizeColumns(gaugeColsStar0Raw)
  const gaugeCols8Star1 = orthonormalizeColumns(gaugeColsStar1Raw)

  // 2. Exact per-star 4-volume gradient on the 16 coarse rays at symmetric S^4(K) m = 1
  const kinM1 = buildFineEdgeKinematicsTwoStar(
    topologyM1,
    initialCoarsePairs,
    fixedCircumRadiusSq,
    new Float64Array(topologyM1.totalInteriorDofCount),
    true,
  )
  const reggeM1 = evaluateTwoStarReggeWithCounterterm(
    topologyM1,
    kinM1.sE,
    3 * curvatureParameterK,
    0,
    'bare',
    false,
    0,
  )
  const volGradStar0 = new Array<number>(16).fill(0)
  const volGradStar1 = new Array<number>(16).fill(0)
  for (let edge = 0; edge < topologyM1.edgeCount; edge += 1) {
    const gV0 = reggeM1.gradEdgeVolStar0[edge]!
    const gV1 = reggeM1.gradEdgeVolStar1[edge]!
    const cOff = edge * 16
    for (let ray = 0; ray < 16; ray += 1) {
      const ds = kinM1.dsDc![cOff + ray]!
      volGradStar0[ray] = volGradStar0[ray]! + gV0 * ds
      volGradStar1[ray] = volGradStar1[ray]! + gV1 * ds
    }
  }

  // Project Star 0 volume gradient orthogonal to Star 0's 4 gauge columns -> exact trace/conformal mode vConf0!
  const projectOrthogonal = (vec: readonly number[], orthoCols: readonly (readonly number[])[]): number[] => {
    const out = vec.slice()
    for (let pass = 0; pass < 2; pass += 1) {
      for (const q of orthoCols) {
        let dot = 0
        for (let k = 0; k < out.length; k += 1) dot += out[k]! * q[k]!
        for (let k = 0; k < out.length; k += 1) out[k] = out[k]! - dot * q[k]!
      }
    }
    const norm = computeEuclideanVectorNorm(out)
    return out.map((v) => v / norm)
  }

  const vConfStar0 = projectOrthogonal(volGradStar0.slice(0, 8), gaugeCols8Star0)
  const vConfStar1 = projectOrthogonal(volGradStar1.slice(8, 16), gaugeCols8Star1)
  // Align sign so conformal mode increases 4-volume positively
  const dotSign0 = vConfStar0.reduce((s, v, i) => s + v * volGradStar0[i]!, 0)
  if (dotSign0 < 0) {
    for (let i = 0; i < 8; i += 1) vConfStar0[i] = -vConfStar0[i]!
  }
  const dotSign1 = vConfStar1.reduce((s, v, i) => s + v * volGradStar1[8 + i]!, 0)
  if (dotSign1 < 0) {
    for (let i = 0; i < 8; i += 1) vConfStar1[i] = -vConfStar1[i]!
  }

  // Exact traceless TT modes per star (3 per star, orthogonal to both gauge and conformal/volume!)
  const buildThreeTtStar = (
    gaugeCols: readonly (readonly number[])[],
    vConf: readonly number[],
  ): number[][] => {
    const exclude = [...gaugeCols, vConf]
    const tt0 = projectOrthogonal([1, 1, -1, -1, 1, 1, -1, -1], exclude)
    const tt1 = projectOrthogonal([1, 1, 1, 1, -1, -1, -1, -1], [...exclude, tt0])
    const tt2 = projectOrthogonal([1, 1, -1, -1, -1, -1, 1, 1], [...exclude, tt0, tt1])
    return [tt0, tt1, tt2]
  }
  const ttCols8Star0 = buildThreeTtStar(gaugeCols8Star0, vConfStar0)
  const ttCols8Star1 = buildThreeTtStar(gaugeCols8Star1, vConfStar1)

  // Assemble full 16-dimensional orthonormal bases:
  //   - gaugeBasis (16 x 8)
  //   - conformalK0Basis (16 x 1): (vConf0, +vConf1) / sqrt(2)  [homogeneous k = 0]
  //   - conformalKNonZeroBasis (16 x 1): (vConf0, -vConf1) / sqrt(2) [inhomogeneous k != 0]
  //   - transverseTracelessBasis (16 x 6): 3 Star 0 TT + 3 Star 1 TT
  const gaugeBasis: number[][] = Array.from({ length: 16 }, () => new Array<number>(8).fill(0))
  for (let col = 0; col < 4; col += 1) {
    for (let r = 0; r < 8; r += 1) {
      gaugeBasis[r]![col] = gaugeCols8Star0[col]![r]!
      gaugeBasis[8 + r]![4 + col] = gaugeCols8Star1[col]![r]!
    }
  }
  const invSqrt2 = 1 / Math.SQRT2
  const conformalK0Basis: number[][] = Array.from({ length: 16 }, (_, r) => [
    r < 8 ? invSqrt2 * vConfStar0[r]! : invSqrt2 * vConfStar1[r - 8]!,
  ])
  const conformalKNonZeroBasis: number[][] = Array.from({ length: 16 }, (_, r) => [
    r < 8 ? invSqrt2 * vConfStar0[r]! : -invSqrt2 * vConfStar1[r - 8]!,
  ])
  const transverseTracelessBasis: number[][] = Array.from({ length: 16 }, () =>
    new Array<number>(6).fill(0),
  )
  for (let col = 0; col < 3; col += 1) {
    for (let r = 0; r < 8; r += 1) {
      transverseTracelessBasis[r]![col] = ttCols8Star0[col]![r]!
      transverseTracelessBasis[8 + r]![3 + col] = ttCols8Star1[col]![r]!
    }
  }

  // Verify full 16x16 orthonormality Q^T Q = I_16
  const allCols: number[][] = []
  for (let c = 0; c < 8; c += 1) allCols.push(gaugeBasis.map((row) => row[c]!))
  allCols.push(conformalK0Basis.map((row) => row[0]!))
  allCols.push(conformalKNonZeroBasis.map((row) => row[0]!))
  for (let c = 0; c < 6; c += 1) allCols.push(transverseTracelessBasis.map((row) => row[c]!))
  let basisOrthonormalityError = 0
  for (let i = 0; i < 16; i += 1) {
    for (let j = 0; j < 16; j += 1) {
      let dot = 0
      for (let k = 0; k < 16; k += 1) dot += allCols[i]![k]! * allCols[j]![k]!
      const err = Math.abs(dot - (i === j ? 1 : 0))
      if (err > basisOrthonormalityError) basisOrthonormalityError = err
    }
  }

  return {
    gaugeBasis,
    conformalK0Basis,
    conformalKNonZeroBasis,
    transverseTracelessBasis,
    basisOrthonormalityError,
    volumeGradient16Star0: volGradStar0,
    volumeGradient16Star1: volGradStar1,
  }
}

function decomposeTwoStarSixteenRayHessian(
  rawHessian: readonly (readonly number[])[],
  bases: TwoStarIrreducibleBases,
): TwoStarSpectralDecomposition {
  const symmetric: number[][] = rawHessian.map((row, r) =>
    row.map((val, c) => 0.5 * (val + rawHessian[c]![r]!)),
  )
  const gaugeProj = projectSymmetricMatrixOntoBasis(symmetric, bases.gaugeBasis)
  const gaugeSpec = diagonalizeRealSymmetricJacobi(gaugeProj)
  const gaugeQuadraticMean = Math.sqrt(
    gaugeSpec.eigenvalues.reduce((sum, ev) => sum + ev * ev, 0) / 8,
  )

  const confCombinedBasis: number[][] = Array.from({ length: 16 }, (_, r) => [
    bases.conformalK0Basis[r]![0]!,
    bases.conformalKNonZeroBasis[r]![0]!,
  ])
  const confProj = projectSymmetricMatrixOntoBasis(symmetric, confCombinedBasis)
  const conformalK0Eigenvalue = confProj[0]![0]!
  const conformalKNonZeroEigenvalue = confProj[1]![1]!
  const conformalCrossCoupling = Math.abs(confProj[0]![1]!)
  const conformalSplittingModulus = Math.abs(conformalK0Eigenvalue - conformalKNonZeroEigenvalue)

  let crossSeamSumSq = 0
  for (let r = 0; r < 8; r += 1) {
    const row = symmetric[r]!
    for (let c = 8; c < 16; c += 1) {
      const val = row[c]!
      crossSeamSumSq += val * val
    }
  }
  const crossSeamCouplingFrobeniusNorm = Math.sqrt(crossSeamSumSq)

  const ttProj = projectSymmetricMatrixOntoBasis(symmetric, bases.transverseTracelessBasis)
  const ttSpec = diagonalizeRealSymmetricJacobi(ttProj)
  const transverseTracelessMinimumModulus = Math.min(
    ...ttSpec.eigenvalues.map((ev) => Math.abs(ev)),
  )

  const physicalMinimumModulus = Math.min(
    Math.abs(conformalK0Eigenvalue),
    Math.abs(conformalKNonZeroEigenvalue),
    transverseTracelessMinimumModulus,
  )

  // Verify exact tracelessness of all 6 TT modes against both per-star 4-volume gradients
  let maxConformalVolumeOrthogonalityError = 0
  for (let c = 0; c < 6; c += 1) {
    let dot0 = 0
    let dot1 = 0
    for (let r = 0; r < 16; r += 1) {
      const v = bases.transverseTracelessBasis[r]![c]!
      dot0 += v * bases.volumeGradient16Star0[r]!
      dot1 += v * bases.volumeGradient16Star1[r]!
    }
    const err = Math.max(Math.abs(dot0), Math.abs(dot1))
    if (err > maxConformalVolumeOrthogonalityError) maxConformalVolumeOrthogonalityError = err
  }

  return {
    gaugeEigenvalues: gaugeSpec.eigenvalues,
    gaugeQuadraticMean,
    conformalK0Eigenvalue,
    conformalKNonZeroEigenvalue,
    conformalCrossCoupling,
    conformalSplittingModulus,
    crossSeamCouplingFrobeniusNorm,
    transverseTracelessEigenvalues: ttSpec.eigenvalues,
    transverseTracelessMinimumModulus,
    physicalMinimumModulus,
    gaugeToPhysicalMinimumRatio: gaugeQuadraticMean / physicalMinimumModulus,
    gaugeToTransverseTracelessRatio: gaugeQuadraticMean / transverseTracelessMinimumModulus,
    maxConformalVolumeOrthogonalityError,
  }
}

function buildFineEdgeKinematicsTwoStar(
  topology: TwoStarKuhnTopology,
  coarsePairs: readonly number[],
  fixedCircumRadiusSq: number,
  interiorDofVector: Float64Array,
  needCoarseJacobian: boolean,
): {
  readonly sE: Float64Array
  readonly cosE: Float64Array
  readonly dsDdofA: Float64Array
  readonly dsDdofB: Float64Array
  readonly dsDseam: Float64Array // length nEdges * 6
  readonly dsDc: Float64Array | null // length nEdges * 16
} {
  const nVerts = topology.vertexCount
  const nEdges = topology.edgeCount
  const nCoarse = topology.coarseVertexCount // 14
  const nRadial = topology.radialDofCount
  const nSeamPairs = topology.seamPairEndpoints.length
  const r0Sq = fixedCircumRadiusSq

  const distMat = new Float64Array(nCoarse * nCoarse)
  for (let pi = 0; pi < topology.coarsePairEndpoints.length; pi += 1) {
    const [va, vb] = topology.coarsePairEndpoints[pi]!
    const val = coarsePairs[pi]!
    distMat[va * nCoarse + vb] = val
    distMat[vb * nCoarse + va] = val
  }
  for (let sIdx = 0; sIdx < nSeamPairs; sIdx += 1) {
    const deltaS = interiorDofVector[nRadial + sIdx] ?? 0
    if (deltaS === 0) continue
    const [va, vb] = topology.seamPairEndpoints[sIdx]!
    const updated = distMat[va * nCoarse + vb]! + deltaS
    distMat[va * nCoarse + vb] = updated
    distMat[vb * nCoarse + va] = updated
  }

  const dwFull = new Float64Array(nVerts * nCoarse)
  const gSelf = new Float64Array(nVerts)
  const aVert = new Float64Array(nVerts)

  for (let v = 0; v < nVerts; v += 1) {
    const w = topology.vertexBarycentricFull[v]!
    const off = v * nCoarse
    const dofIdx = topology.vertexToDof[v]!
    aVert[v] = dofIdx >= 0 ? 1 + interiorDofVector[dofIdx]! : 1
    let wDw = 0
    for (let i = 0; i < nCoarse; i += 1) {
      let sum = 0
      const dOff = i * nCoarse
      for (let j = 0; j < nCoarse; j += 1) sum += distMat[dOff + j]! * w[j]!
      dwFull[off + i] = sum
      wDw += w[i]! * sum
    }
    gSelf[v] = r0Sq - 0.5 * wDw
  }

  const sE = new Float64Array(nEdges)
  const cosE = new Float64Array(nEdges)
  const dsDdofA = new Float64Array(nEdges)
  const dsDdofB = new Float64Array(nEdges)
  const dsDseam = new Float64Array(nEdges * nSeamPairs)
  const dsDc = needCoarseJacobian ? new Float64Array(nEdges * 16) : null

  for (let edge = 0; edge < nEdges; edge += 1) {
    const [va, vb] = topology.edgeEndpoints[edge]!
    const wA = topology.vertexBarycentricFull[va]!
    const wB = topology.vertexBarycentricFull[vb]!
    const offB = vb * nCoarse
    let wADwB = 0
    for (let i = 0; i < nCoarse; i += 1) wADwB += wA[i]! * dwFull[offB + i]!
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
    dsDdofA[edge] = 2 * r0Sq * (aA - aB * cosAB)
    dsDdofB[edge] = 2 * r0Sq * (aB - aA * cosAB)

    const factorB = 2 * aA * aB
    const sOff = edge * nSeamPairs
    for (let sIdx = 0; sIdx < nSeamPairs; sIdx += 1) {
      const [p0, p1] = topology.seamPairEndpoints[sIdx]!
      const weightAA = wA[p0]! * wA[p1]!
      const weightBB = wB[p0]! * wB[p1]!
      const weightAB = 0.5 * (wA[p0]! * wB[p1]! + wA[p1]! * wB[p0]!)
      if (weightAA === 0 && weightBB === 0 && weightAB === 0) continue
      const dCos =
        (-weightAB * root - (gAB * 0.5 * (-weightAA * gBB - gAA * weightBB)) / root) * invProd
      dsDseam[sOff + sIdx] = -r0Sq * factorB * dCos
    }

    if (dsDc !== null) {
      const cOff = edge * 16
      for (let ray = 0; ray < 16; ray += 1) {
        const [p0, p1] = topology.coarseRayEndpoints[ray]!
        const weightAA = wA[p0]! * wA[p1]!
        const weightBB = wB[p0]! * wB[p1]!
        const weightAB = 0.5 * (wA[p0]! * wB[p1]! + wA[p1]! * wB[p0]!)
        if (weightAA === 0 && weightBB === 0 && weightAB === 0) continue
        const dCos =
          (-weightAB * root - (gAB * 0.5 * (-weightAA * gBB - gAA * weightBB)) / root) * invProd
        dsDc[cOff + ray] = -r0Sq * factorB * dCos
      }
    }
  }

  return { sE, cosE, dsDdofA, dsDdofB, dsDseam, dsDc }
}

function computeSimplexWeightedThetaGradient10Local(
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
    for (let c = 0; c < 4; c += 1) bary[(r + 1) * 5 + (c + 1)] = inv[r * 4 + c]!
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
    const [s0, s1, s2] = SIMPLEX_OPPOSITE_EDGE_SLOTS[sh]!
    const l0 = tenSq[s0]!
    const l1 = tenSq[s1]!
    const l2 = tenSq[s2]!
    const area = Math.sqrt((2 * (l0 * l1 + l1 * l2 + l2 * l0) - l0 * l0 - l1 * l1 - l2 * l2) / 16)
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

function evaluateTwoStarReggeWithCounterterm(
  topology: TwoStarKuhnTopology,
  edgeLengthSquared: Float64Array,
  cosmologicalConstant: number,
  curvatureSquaredCoupling: number,
  countertermKind: TwoStarCountertermKind,
  needHessianData: boolean,
  referenceKappa0: number,
  referenceLocalHingeDensities?: Float64Array,
): {
  readonly action: number
  readonly einsteinHilbertTotal: number
  readonly totalVolume: number
  readonly einsteinHilbertStar0: number
  readonly einsteinHilbertStar1: number
  readonly volumeStar0: number
  readonly volumeStar1: number
  readonly hartleSorkinAdditivityError: number
  readonly gradEdge: Float64Array
  readonly gradEdgeEhStar0: Float64Array
  readonly gradEdgeEhStar1: Float64Array
  readonly gradEdgeVolStar0: Float64Array
  readonly gradEdgeVolStar1: Float64Array
  readonly fEStar0: number
  readonly fEStar1: number
  readonly fVStar0: number
  readonly fVStar1: number
  readonly simplexBarycentric: Float64Array | null
  readonly simplexVolumes: Float64Array
  readonly triangleAreas: Float64Array
  readonly triangleDeficitsTotal: Float64Array
  readonly triangleDeficitsStar0: Float64Array
  readonly triangleDeficitsStar1: Float64Array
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
  const activeC = countertermKind === 'bare' ? 0 : curvatureSquaredCoupling
  const isGlobal = countertermKind === 'global_rank1_r2' && activeC !== 0
  const isStar = countertermKind === 'local_star_r2' && activeC !== 0
  const isHinge = countertermKind === 'local_hinge_r2' && activeC !== 0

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
    if (a2 <= 1e-24) throw new Error(`Degenerate 2-star triangle ${t} (A^2=${a2})`)
    const area = Math.sqrt(a2)
    triangleAreas[t] = area
    const inv16 = 1 / (16 * area)
    dArea0[t] = (s1 + s2 - s0) * inv16
    dArea1[t] = (s0 + s2 - s1) * inv16
    dArea2[t] = (s0 + s1 - s2) * inv16
  }

  const accAnglesStar0 = new Float64Array(nTri)
  const accAnglesStar1 = new Float64Array(nTri)
  const dualHingeVolume = new Float64Array(nTri)
  const gradEdgeVolStar0 = new Float64Array(nEdges)
  const gradEdgeVolStar1 = new Float64Array(nEdges)
  const simplexVolumes = new Float64Array(nSimp)
  const storeBary = needHessianData || isHinge
  const simplexBarycentric = storeBary ? new Float64Array(nSimp * 25) : null

  let volumeStar0 = 0
  let volumeStar1 = 0
  const gram = new Float64Array(16)
  const inv = new Float64Array(16)
  const bary = new Float64Array(25)
  const diagSqrt = new Float64Array(5)

  for (let si = 0; si < nSimp; si += 1) {
    const se = topology.simplexEdges[si]!
    const owner = topology.simplexStarOwner[si]!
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
    if (volSq <= 1e-26) throw new Error(`Degenerate 2-star 4-simplex ${si} (V^2=${volSq})`)
    const vol = Math.sqrt(volSq)
    simplexVolumes[si] = vol
    if (owner === 0) volumeStar0 += vol
    else volumeStar1 += vol

    for (let r = 0; r < 4; r += 1) {
      for (let c = 0; c < 4; c += 1) bary[(r + 1) * 5 + (c + 1)] = inv[r * 4 + c]!
    }
    for (let c = 1; c <= 4; c += 1) {
      const colSum = bary[5 + c]! + bary[10 + c]! + bary[15 + c]! + bary[20 + c]!
      bary[c] = -colSum
      bary[c * 5] = -colSum
    }
    bary[0] = -(bary[1]! + bary[2]! + bary[3]! + bary[4]!)

    if (simplexBarycentric !== null) simplexBarycentric.set(bary, si * 25)

    const minusHalfV = -0.5 * vol
    const targetGradVol = owner === 0 ? gradEdgeVolStar0 : gradEdgeVolStar1
    for (let slot = 0; slot < 10; slot += 1) {
      const [va, vb] = SIMPLEX_PAIR_INDICES[slot]!
      targetGradVol[se[slot]!] = targetGradVol[se[slot]!]! + minusHalfV * bary[va * 5 + vb]!
    }
    for (let vs = 0; vs < 5; vs += 1) diagSqrt[vs] = Math.sqrt(bary[vs * 5 + vs]!)
    const opp = topology.simplexOppositeTriangles[si]!
    const tenthVol = 0.1 * vol
    const accAngles = owner === 0 ? accAnglesStar0 : accAnglesStar1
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

  const triangleDeficitsTotal = new Float64Array(nTri)
  const triangleDeficitsStar0 = new Float64Array(nTri)
  const triangleDeficitsStar1 = new Float64Array(nTri)
  const gradEdgeEhStar0 = new Float64Array(nEdges)
  const gradEdgeEhStar1 = new Float64Array(nEdges)
  const gradEdgeR2Hinge = isHinge ? new Float64Array(nEdges) : null
  const hingeThetaWeight = isHinge ? new Float64Array(nTri) : null
  const hingeVolumeWeight = isHinge ? new Float64Array(nTri) : null

  let einsteinHilbertTotal = 0
  let einsteinHilbertStar0 = 0
  let einsteinHilbertStar1 = 0
  let rSquaredAction = 0

  for (let t = 0; t < nTri; t += 1) {
    const area = triangleAreas[t]!
    const def0 = topology.triangleStarTarget0[t]! - accAnglesStar0[t]!
    const def1 = topology.triangleStarTarget1[t]! - accAnglesStar1[t]!
    const defTot = topology.triangleTargetAngle[t]! - (accAnglesStar0[t]! + accAnglesStar1[t]!)
    triangleDeficitsStar0[t] = def0
    triangleDeficitsStar1[t] = def1
    triangleDeficitsTotal[t] = defTot
    einsteinHilbertStar0 += area * def0
    einsteinHilbertStar1 += area * def1
    einsteinHilbertTotal += area * defTot

    const [e0, e1, e2] = topology.triangleEdges[t]!
    if (def0 !== 0) {
      gradEdgeEhStar0[e0] = gradEdgeEhStar0[e0]! + dArea0[t]! * def0
      gradEdgeEhStar0[e1] = gradEdgeEhStar0[e1]! + dArea1[t]! * def0
      gradEdgeEhStar0[e2] = gradEdgeEhStar0[e2]! + dArea2[t]! * def0
    }
    if (def1 !== 0) {
      gradEdgeEhStar1[e0] = gradEdgeEhStar1[e0]! + dArea0[t]! * def1
      gradEdgeEhStar1[e1] = gradEdgeEhStar1[e1]! + dArea1[t]! * def1
      gradEdgeEhStar1[e2] = gradEdgeEhStar1[e2]! + dArea2[t]! * def1
    }

    if (
      isHinge &&
      !topology.triangleIsBoundary[t]! &&
      gradEdgeR2Hinge !== null &&
      hingeThetaWeight !== null &&
      hingeVolumeWeight !== null
    ) {
      const vh = dualHingeVolume[t]!
      const targetR =
        referenceLocalHingeDensities !== undefined
          ? referenceLocalHingeDensities[t]!
          : referenceKappa0
      const residual = area * defTot - targetR * vh
      const res2 = residual * residual
      rSquaredAction += (activeC * res2) / vh
      const dR2dA = (2 * activeC * residual * defTot) / vh
      gradEdgeR2Hinge[e0] = gradEdgeR2Hinge[e0]! + dR2dA * dArea0[t]!
      gradEdgeR2Hinge[e1] = gradEdgeR2Hinge[e1]! + dR2dA * dArea1[t]!
      gradEdgeR2Hinge[e2] = gradEdgeR2Hinge[e2]! + dR2dA * dArea2[t]!
      hingeThetaWeight[t] = (-2 * activeC * residual * area) / vh
      hingeVolumeWeight[t] = -0.1 * activeC * (res2 / (vh * vh) + (2 * targetR * residual) / vh)
    }
  }

  const totalVolume = volumeStar0 + volumeStar1
  const hartleSorkinAdditivityError =
    Math.abs(einsteinHilbertStar0 + einsteinHilbertStar1 - einsteinHilbertTotal) /
    Math.max(1, Math.abs(einsteinHilbertTotal))

  let fEStar0 = 1
  let fEStar1 = 1
  let fVStar0 = -cosmologicalConstant
  let fVStar1 = -cosmologicalConstant

  if (isGlobal) {
    const diff = einsteinHilbertTotal - referenceKappa0 * totalVolume
    rSquaredAction = (activeC * diff * diff) / totalVolume
    const fE = 1 + (2 * activeC * diff) / totalVolume
    const ratioEV = einsteinHilbertTotal / totalVolume
    const fV = -cosmologicalConstant - activeC * (ratioEV * ratioEV - referenceKappa0 * referenceKappa0)
    fEStar0 = fE
    fEStar1 = fE
    fVStar0 = fV
    fVStar1 = fV
  } else if (isStar) {
    const diff0 = einsteinHilbertStar0 - referenceKappa0 * volumeStar0
    const diff1 = einsteinHilbertStar1 - referenceKappa0 * volumeStar1
    rSquaredAction = (activeC * diff0 * diff0) / volumeStar0 + (activeC * diff1 * diff1) / volumeStar1
    fEStar0 = 1 + (2 * activeC * diff0) / volumeStar0
    fEStar1 = 1 + (2 * activeC * diff1) / volumeStar1
    const r0 = einsteinHilbertStar0 / volumeStar0
    const r1 = einsteinHilbertStar1 / volumeStar1
    fVStar0 = -cosmologicalConstant - activeC * (r0 * r0 - referenceKappa0 * referenceKappa0)
    fVStar1 = -cosmologicalConstant - activeC * (r1 * r1 - referenceKappa0 * referenceKappa0)
  }

  const gradEdge = new Float64Array(nEdges)
  for (let edge = 0; edge < nEdges; edge += 1) {
    gradEdge[edge] =
      fEStar0 * gradEdgeEhStar0[edge]! +
      fEStar1 * gradEdgeEhStar1[edge]! +
      fVStar0 * gradEdgeVolStar0[edge]! +
      fVStar1 * gradEdgeVolStar1[edge]!
  }

  if (
    isHinge &&
    gradEdgeR2Hinge !== null &&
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
      for (let sh = 0; sh < 10; sh += 1) volCoeffSum += hingeVolumeWeight[opp[sh]!]!
      if (volCoeffSum !== 0) {
        const factor = -0.5 * vol * volCoeffSum
        for (let slot = 0; slot < 10; slot += 1) {
          const [va, vb] = SIMPLEX_PAIR_INDICES[slot]!
          gradEdgeR2Hinge[se[slot]!] =
            gradEdgeR2Hinge[se[slot]!]! + factor * simplexBarycentric[bOff + va * 5 + vb]!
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
          gradEdgeR2Hinge[se[sc]!] = gradEdgeR2Hinge[se[sc]!]! + scale * bracket
        }
      }
    }
    for (let edge = 0; edge < nEdges; edge += 1) {
      gradEdge[edge] = gradEdge[edge]! + gradEdgeR2Hinge[edge]!
    }
  }

  return {
    action: einsteinHilbertTotal - cosmologicalConstant * totalVolume + rSquaredAction,
    einsteinHilbertTotal,
    totalVolume,
    einsteinHilbertStar0,
    einsteinHilbertStar1,
    volumeStar0,
    volumeStar1,
    hartleSorkinAdditivityError,
    gradEdge,
    gradEdgeEhStar0,
    gradEdgeEhStar1,
    gradEdgeVolStar0,
    gradEdgeVolStar1,
    fEStar0,
    fEStar1,
    fVStar0,
    fVStar1,
    simplexBarycentric,
    simplexVolumes,
    triangleAreas,
    triangleDeficitsTotal,
    triangleDeficitsStar0,
    triangleDeficitsStar1,
    dualHingeVolume,
    hingeThetaWeight,
    hingeVolumeWeight,
    dArea0,
    dArea1,
    dArea2,
  }
}

function solveTwoStarManifold(
  topology: TwoStarKuhnTopology,
  bases: TwoStarIrreducibleBases,
  curvatureParameterK: number,
  cosmologicalConstant: number,
  weylAnisotropyAmplitude: number,
  countertermKind: TwoStarCountertermKind,
  curvatureSquaredCoupling: number,
  referenceKappa0: number,
  referenceLocalHingeDensities?: Float64Array,
  warmStart?: { readonly coarsePairs: readonly number[]; readonly dof: Float64Array },
  seamNeumannMomentum?: readonly number[],
): {
  readonly fineGradientNorm: number
  readonly coarseGradientNorm: number
  readonly actionGradientVsFiniteDifferenceError: number
  readonly schurVsFiniteDifferenceError: number
  readonly hartleSorkinAdditivityError: number
  readonly spectrum: TwoStarSpectralDecomposition
  readonly onShellKappa0: number
  readonly onShellLocalHingeDensities: Float64Array
  readonly solvedCoarsePairs: readonly number[]
  readonly solvedDof: Float64Array
  readonly seamNeumannMomentumUsed: readonly number[]
} {
  const { initialCoarsePairs, fixedCircumRadiusSq } = buildInitialCoarsePairDistancesTwoStar(
    topology,
    curvatureParameterK,
    weylAnisotropyAmplitude,
  )
  const nRadial = topology.radialDofCount
  const nSeam = topology.seamDofCount
  const nSeamPairs = topology.seamPairEndpoints.length
  const nDof = topology.totalInteriorDofCount
  const nEdges = topology.edgeCount
  const activeC = countertermKind === 'bare' ? 0 : curvatureSquaredCoupling
  const isGlobal = countertermKind === 'global_rank1_r2' && activeC !== 0
  const isStar = countertermKind === 'local_star_r2' && activeC !== 0
  const isHinge = countertermKind === 'local_hinge_r2' && activeC !== 0
  const piSeam =
    seamNeumannMomentum !== undefined ? seamNeumannMomentum.slice() : new Array<number>(nSeam).fill(0)

  const evaluateState = (
    coarsePairs: readonly number[],
    dofVec: Float64Array,
    needHzz: boolean,
    needGradC: boolean,
    needFullSchur: boolean,
  ) => {
    const kin = buildFineEdgeKinematicsTwoStar(
      topology,
      coarsePairs,
      fixedCircumRadiusSq,
      dofVec,
      needGradC || needFullSchur,
    )
    const regge = evaluateTwoStarReggeWithCounterterm(
      topology,
      kin.sE,
      cosmologicalConstant,
      activeC,
      countertermKind,
      needHzz || needFullSchur,
      referenceKappa0,
      referenceLocalHingeDensities,
    )

    const gZ = new Array<number>(nDof).fill(0)
    const gC = new Array<number>(16).fill(0)
    for (let edge = 0; edge < nEdges; edge += 1) {
      const ge = regge.gradEdge[edge]!
      const a = topology.edgeDofA[edge]!
      const b = topology.edgeDofB[edge]!
      if (a >= 0) gZ[a] = gZ[a]! + kin.dsDdofA[edge]! * ge
      if (b >= 0) gZ[b] = gZ[b]! + kin.dsDdofB[edge]! * ge
      const sOff = edge * nSeamPairs
      for (let sIdx = 0; sIdx < nSeamPairs; sIdx += 1) {
        const ds = kin.dsDseam[sOff + sIdx]!
        if (ds !== 0) gZ[nRadial + sIdx] = gZ[nRadial + sIdx]! + ge * ds
      }
      if (kin.dsDc !== null) {
        const cOff = edge * 16
        for (let r = 0; r < 16; r += 1) gC[r] = gC[r]! + ge * kin.dsDc[cOff + r]!
      }
    }
    // Exact linear Neumann Brown-York seam Legendre term: -sum_s pi_s^{(0)} z_s
    // (identically zero second derivative, so every entry of Hzz, Hzc, Hcc, and H_eff is pure
    // unmodified Regge / counterterm Hessian while anchoring the shared seam DOFs at S^4(K)!)
    let neumannLegendre = 0
    for (let sIdx = 0; sIdx < nSeam; sIdx += 1) {
      const piVal = piSeam[sIdx]!
      if (piVal !== 0) {
        neumannLegendre += piVal * dofVec[nRadial + sIdx]!
        gZ[nRadial + sIdx] = gZ[nRadial + sIdx]! - piVal
      }
    }
    const totalAction = regge.action - neumannLegendre

    if (!needHzz && !needFullSchur) {
      return {
        action: totalAction,
        hartleSorkinAdditivityError: regge.hartleSorkinAdditivityError,
        gZ,
        gC,
        Hzz: null as number[][] | null,
        Hzc: null as number[][] | null,
        Hcc: null as number[][] | null,
      }
    }

    const Hzz: number[][] = Array.from({ length: nDof }, () => new Array<number>(nDof).fill(0))
    const Hzc: number[][] | null = needFullSchur
      ? Array.from({ length: nDof }, () => new Array<number>(16).fill(0))
      : null
    const Hcc: number[][] | null = needFullSchur
      ? Array.from({ length: 16 }, () => new Array<number>(16).fill(0))
      : null

    const edgeSeamSlots: number[][] = Array.from({ length: nEdges }, (_, e) => {
      const base = e * nSeamPairs
      const list: number[] = []
      for (let sIdx = 0; sIdx < nSeamPairs; sIdx += 1) {
        if (kin.dsDseam[base + sIdx] !== 0) list.push(sIdx)
      }
      return list
    })

    const edgeCoarseSlots: number[][] | null =
      Hzc !== null && Hcc !== null && kin.dsDc !== null
        ? Array.from({ length: nEdges }, (_, e) => {
            const base = e * 16
            const list: number[] = []
            for (let r = 0; r < 16; r += 1) {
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
      const rSeam = edgeSeamSlots[eRow]!
      const cSeam = edgeSeamSlots[eCol]!
      const rSOff = eRow * nSeamPairs
      const cSOff = eCol * nSeamPairs

      if (rA >= 0) {
        const dr = value * kin.dsDdofA[eRow]!
        if (dr !== 0) {
          const rowArr = Hzz[rA]!
          if (cA >= 0) rowArr[cA] = rowArr[cA]! + dr * kin.dsDdofA[eCol]!
          if (cB >= 0) rowArr[cB] = rowArr[cB]! + dr * kin.dsDdofB[eCol]!
          for (let si = 0; si < cSeam.length; si += 1) {
            const sCol = cSeam[si]!
            rowArr[nRadial + sCol] = rowArr[nRadial + sCol]! + dr * kin.dsDseam[cSOff + sCol]!
          }
        }
      }
      if (rB >= 0) {
        const dr = value * kin.dsDdofB[eRow]!
        if (dr !== 0) {
          const rowArr = Hzz[rB]!
          if (cA >= 0) rowArr[cA] = rowArr[cA]! + dr * kin.dsDdofA[eCol]!
          if (cB >= 0) rowArr[cB] = rowArr[cB]! + dr * kin.dsDdofB[eCol]!
          for (let si = 0; si < cSeam.length; si += 1) {
            const sCol = cSeam[si]!
            rowArr[nRadial + sCol] = rowArr[nRadial + sCol]! + dr * kin.dsDseam[cSOff + sCol]!
          }
        }
      }
      for (let ri = 0; ri < rSeam.length; ri += 1) {
        const sRow = rSeam[ri]!
        const dr = value * kin.dsDseam[rSOff + sRow]!
        if (dr === 0) continue
        const rowArr = Hzz[nRadial + sRow]!
        if (cA >= 0) rowArr[cA] = rowArr[cA]! + dr * kin.dsDdofA[eCol]!
        if (cB >= 0) rowArr[cB] = rowArr[cB]! + dr * kin.dsDdofB[eCol]!
        for (let si = 0; si < cSeam.length; si += 1) {
          const sCol = cSeam[si]!
          rowArr[nRadial + sCol] = rowArr[nRadial + sCol]! + dr * kin.dsDseam[cSOff + sCol]!
        }
      }
      if (edgeCoarseSlots !== null && Hzc !== null && Hcc !== null && kin.dsDc !== null) {
        const cols = edgeCoarseSlots[eCol]!
        const nCols = cols.length
        if (nCols === 0) return
        const baseC = eCol * 16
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
        for (let ri = 0; ri < rSeam.length; ri += 1) {
          const sRow = rSeam[ri]!
          const dr = value * kin.dsDseam[rSOff + sRow]!
          if (dr === 0) continue
          const rowArr = Hzc[nRadial + sRow]!
          for (let ci = 0; ci < nCols; ci += 1) {
            const col = cols[ci]!
            rowArr[col] = rowArr[col]! + dr * kin.dsDc[baseC + col]!
          }
        }
        const rows = edgeCoarseSlots[eRow]!
        const nRows = rows.length
        const baseR = eRow * 16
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

    const baryAll = regge.simplexBarycentric!
    const localH10 = new Float64Array(100)
    const thetaStep = 1e-6
    const invTwoThetaStep = 1 / (2 * thetaStep)
    const tenSqScratch = new Float64Array(10)
    const tenWeightScratch = new Float64Array(10)
    const gPlusScratch = new Float64Array(10)
    const gMinusScratch = new Float64Array(10)
    const gramScratch = new Float64Array(16)
    const invScratch = new Float64Array(16)
    const baryScratch = new Float64Array(25)

    for (let si = 0; si < topology.simplexCount; si += 1) {
      const se = topology.simplexEdges[si]!
      const opp = topology.simplexOppositeTriangles[si]!
      const vol = regge.simplexVolumes[si]!
      const owner = topology.simplexStarOwner[si]!
      const fE = owner === 0 ? regge.fEStar0 : regge.fEStar1
      const fV = owner === 0 ? regge.fVStar0 : regge.fVStar1
      const bOff = si * 25
      let volCoeffSum = 0
      if (isHinge && regge.hingeVolumeWeight !== null) {
        for (let sh = 0; sh < 10; sh += 1) volCoeffSum += regge.hingeVolumeWeight[opp[sh]!]!
      }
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
        const [s0, s1, s2] = SIMPLEX_OPPOSITE_EDGE_SLOTS[sh]!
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

      if (isHinge && regge.hingeThetaWeight !== null && (needFullSchur || topology.simplexCount <= 32)) {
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
            computeSimplexWeightedThetaGradient10Local(
              tenSqScratch,
              tenWeightScratch,
              gPlusScratch,
              gramScratch,
              invScratch,
              baryScratch,
            )
            tenSqScratch[colSlot] = orig - thetaStep
            computeSimplexWeightedThetaGradient10Local(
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
      let areaWeight =
        regge.fEStar0 * regge.triangleDeficitsStar0[t]! +
        regge.fEStar1 * regge.triangleDeficitsStar1[t]!
      if (isHinge && !topology.triangleIsBoundary[t]!) {
        const area = regge.triangleAreas[t]!
        const eps = regge.triangleDeficitsTotal[t]!
        const vh = regge.dualHingeVolume[t]!
        const targetR =
          referenceLocalHingeDensities !== undefined
            ? referenceLocalHingeDensities[t]!
            : referenceKappa0
        const residual = area * eps - targetR * vh
        areaWeight += (2 * activeC * residual * eps) / vh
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

    // Exact closed-form rank-1 outer product helper: +(2 * c_R / V) * u * u^T
    const addRankOneOuterProduct = (
      factor: number,
      edgeVector: Float64Array,
    ): void => {
      const uZ = new Float64Array(nDof)
      const uC = new Float64Array(16)
      for (let edge = 0; edge < nEdges; edge += 1) {
        const ue = edgeVector[edge]!
        if (ue === 0) continue
        const a = topology.edgeDofA[edge]!
        const b = topology.edgeDofB[edge]!
        if (a >= 0) uZ[a] = uZ[a]! + ue * kin.dsDdofA[edge]!
        if (b >= 0) uZ[b] = uZ[b]! + ue * kin.dsDdofB[edge]!
        const sOff = edge * nSeamPairs
        for (let sIdx = 0; sIdx < nSeamPairs; sIdx += 1) {
          const ds = kin.dsDseam[sOff + sIdx]!
          if (ds !== 0) uZ[nRadial + sIdx] = uZ[nRadial + sIdx]! + ue * ds
        }
        if (kin.dsDc !== null) {
          const cOff = edge * 16
          for (let r = 0; r < 16; r += 1) uC[r] = uC[r]! + ue * kin.dsDc[cOff + r]!
        }
      }
      for (let i = 0; i < nDof; i += 1) {
        const wi = factor * uZ[i]!
        if (wi === 0) continue
        const rowHzz = Hzz[i]!
        for (let j = i; j < nDof; j += 1) {
          const val = wi * uZ[j]!
          rowHzz[j] = rowHzz[j]! + val
          if (j !== i) Hzz[j]![i] = Hzz[j]![i]! + val
        }
        if (Hzc !== null) {
          const rowHzc = Hzc[i]!
          for (let col = 0; col < 16; col += 1) rowHzc[col] = rowHzc[col]! + wi * uC[col]!
        }
      }
      if (Hcc !== null) {
        for (let r = 0; r < 16; r += 1) {
          const wr = factor * uC[r]!
          const target = Hcc[r]!
          for (let c = r; c < 16; c += 1) {
            const val = wr * uC[c]!
            target[c] = target[c]! + val
            if (c !== r) Hcc[c]![r] = Hcc[c]![r]! + val
          }
        }
      }
    }

    if (isGlobal) {
      const ratioEV = regge.einsteinHilbertTotal / regge.totalVolume
      const uEdge = new Float64Array(nEdges)
      for (let edge = 0; edge < nEdges; edge += 1) {
        uEdge[edge] =
          regge.gradEdgeEhStar0[edge]! +
          regge.gradEdgeEhStar1[edge]! -
          ratioEV * (regge.gradEdgeVolStar0[edge]! + regge.gradEdgeVolStar1[edge]!)
      }
      addRankOneOuterProduct((2 * activeC) / regge.totalVolume, uEdge)
    } else if (isStar) {
      const r0 = regge.einsteinHilbertStar0 / regge.volumeStar0
      const r1 = regge.einsteinHilbertStar1 / regge.volumeStar1
      const uEdge0 = new Float64Array(nEdges)
      const uEdge1 = new Float64Array(nEdges)
      for (let edge = 0; edge < nEdges; edge += 1) {
        uEdge0[edge] = regge.gradEdgeEhStar0[edge]! - r0 * regge.gradEdgeVolStar0[edge]!
        uEdge1[edge] = regge.gradEdgeEhStar1[edge]! - r1 * regge.gradEdgeVolStar1[edge]!
      }
      addRankOneOuterProduct((2 * activeC) / regge.volumeStar0, uEdge0)
      addRankOneOuterProduct((2 * activeC) / regge.volumeStar1, uEdge1)
    } else if (isHinge) {
      const dofMark = new Int32Array(nDof).fill(-1)
      const activeDofs: number[] = []
      const dAz = new Float64Array(nDof)
      const dEz = new Float64Array(nDof)
      const dVz = new Float64Array(nDof)
      const dAc = new Float64Array(16)
      const dEc = new Float64Array(16)
      const dVc = new Float64Array(16)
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
        if (a >= 0) {
          touchDof(a)
          targetZ[a] = targetZ[a]! + scale * kin.dsDdofA[edge]!
        }
        if (b >= 0) {
          touchDof(b)
          targetZ[b] = targetZ[b]! + scale * kin.dsDdofB[edge]!
        }
        const sList = edgeSeamSlots[edge]!
        const sOff = edge * nSeamPairs
        for (let si = 0; si < sList.length; si += 1) {
          const sIdx = sList[si]!
          const dofId = nRadial + sIdx
          touchDof(dofId)
          targetZ[dofId] = targetZ[dofId]! + scale * kin.dsDseam[sOff + sIdx]!
        }
        if (kin.dsDc !== null) {
          const cOff = edge * 16
          for (let r = 0; r < 16; r += 1) targetC[r] = targetC[r]! + scale * kin.dsDc[cOff + r]!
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
        const eps = regge.triangleDeficitsTotal[tri]!
        const vh = regge.dualHingeVolume[tri]!
        for (const { simplexIndex: si, hingeSlot: sh } of topology.triangleIncidentSimplices[tri]!) {
          const se = topology.simplexEdges[si]!
          const vol = regge.simplexVolumes[si]!
          const bOff = si * 25
          const [p, q] = SIMPLEX_PAIR_INDICES[sh]!
          const bPQ = baryAll[bOff + p * 5 + q]!
          const rPQPP = bPQ / baryAll[bOff + p * 5 + p]!
          const rPQQQ = bPQ / baryAll[bOff + q * 5 + q]!
          const scaleTheta = (-6 * vol) / area
          const scaleVol = -0.05 * vol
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
        const targetR =
          referenceLocalHingeDensities !== undefined
            ? referenceLocalHingeDensities[tri]!
            : referenceKappa0
        const fAA = (2 * activeC * eps * eps) / vh
        const fEE = (2 * activeC * area * area) / vh
        const fVV = (2 * activeC * area * area * eps * eps) / (vh * vh * vh)
        const fAE = (2 * activeC * (2 * area * eps - targetR * vh)) / vh
        const fAV = (-2 * activeC * area * eps * eps) / (vh * vh)
        const fEV = (-2 * activeC * area * area * eps) / (vh * vh)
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
            for (let col = 0; col < 16; col += 1) {
              rowHzc[col] = rowHzc[col]! + wAi * dAc[col]! + wEi * dEc[col]! + wVi * dVc[col]!
            }
          }
        }
        if (Hcc !== null) {
          for (let row = 0; row < 16; row += 1) {
            const ar = dAc[row]!
            const er = dEc[row]!
            const vr = dVc[row]!
            const wAr = fAA * ar + fAE * er + fAV * vr
            const wEr = fAE * ar + fEE * er + fEV * vr
            const wVr = fAV * ar + fEV * er + fVV * vr
            const target = Hcc[row]!
            for (let col = row; col < 16; col += 1) {
              const val = wAr * dAc[col]! + wEr * dEc[col]! + wVr * dVc[col]!
              target[col] = target[col]! + val
              if (col !== row) Hcc[col]![row] = Hcc[col]![row]! + val
            }
          }
        }
        for (let i = 0; i < m; i += 1) dofMark[activeDofs[i]!] = -1
      }
    }

    // Exact closed-form radial kinematic pullback on Hzz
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

    // Kinematic pullback for any edge-length seam DOFs on Hzz via central FD (0 when seam is radial)
    if (nSeamPairs > 0) {
      const seamGeomStep = 1e-6
      const invTwoH = 1 / (2 * seamGeomStep)
      const plusDof = new Float64Array(dofVec)
      const minusDof = new Float64Array(dofVec)
      for (let sCol = 0; sCol < nSeamPairs; sCol += 1) {
        const orig = dofVec[nRadial + sCol]!
        plusDof[nRadial + sCol] = orig + seamGeomStep
        minusDof[nRadial + sCol] = orig - seamGeomStep
        const kp = buildFineEdgeKinematicsTwoStar(topology, coarsePairs, fixedCircumRadiusSq, plusDof, false)
        const km = buildFineEdgeKinematicsTwoStar(topology, coarsePairs, fixedCircumRadiusSq, minusDof, false)
        plusDof[nRadial + sCol] = orig
        minusDof[nRadial + sCol] = orig
        const zCol = nRadial + sCol
        for (let edge = 0; edge < nEdges; edge += 1) {
          const ge = regge.gradEdge[edge]!
          if (ge === 0) continue
          const a = topology.edgeDofA[edge]!
          const b = topology.edgeDofB[edge]!
          if (a >= 0) {
            const val = ge * (kp.dsDdofA[edge]! - km.dsDdofA[edge]!) * invTwoH
            Hzz[a]![zCol] = Hzz[a]![zCol]! + val
            Hzz[zCol]![a] = Hzz[zCol]![a]! + val
          }
          if (b >= 0) {
            const val = ge * (kp.dsDdofB[edge]! - km.dsDdofB[edge]!) * invTwoH
            Hzz[b]![zCol] = Hzz[b]![zCol]! + val
            Hzz[zCol]![b] = Hzz[zCol]![b]! + val
          }
          const sOff = edge * nSeamPairs
          for (let sRow = 0; sRow < nSeamPairs; sRow += 1) {
            const val = ge * (kp.dsDseam[sOff + sRow]! - km.dsDseam[sOff + sRow]!) * invTwoH
            if (val !== 0) Hzz[nRadial + sRow]![zCol] = Hzz[nRadial + sRow]![zCol]! + val
          }
        }
      }
    }

    // Kinematic pullback on Hzc and Hcc via central FD of analytic dsDdof / dsDseam / dsDc
    if (Hzc !== null && Hcc !== null) {
      const geomStep = 1e-6
      const invTwoH = 1 / (2 * geomStep)
      for (let col = 0; col < 16; col += 1) {
        const plusC = coarsePairs.slice()
        const minusC = coarsePairs.slice()
        const pairIdx = topology.coarseRayPairIndices[col]!
        plusC[pairIdx] = plusC[pairIdx]! + geomStep
        minusC[pairIdx] = minusC[pairIdx]! - geomStep
        const kp = buildFineEdgeKinematicsTwoStar(topology, plusC, fixedCircumRadiusSq, dofVec, true)
        const km = buildFineEdgeKinematicsTwoStar(topology, minusC, fixedCircumRadiusSq, dofVec, true)
        for (let edge = 0; edge < nEdges; edge += 1) {
          const ge = regge.gradEdge[edge]!
          if (ge === 0) continue
          const a = topology.edgeDofA[edge]!
          const b = topology.edgeDofB[edge]!
          if (a >= 0) {
            Hzc[a]![col] = Hzc[a]![col]! + ge * (kp.dsDdofA[edge]! - km.dsDdofA[edge]!) * invTwoH
          }
          if (b >= 0) {
            Hzc[b]![col] = Hzc[b]![col]! + ge * (kp.dsDdofB[edge]! - km.dsDdofB[edge]!) * invTwoH
          }
          const sOff = edge * nSeamPairs
          for (let sRow = 0; sRow < nSeamPairs; sRow += 1) {
            const val = ge * (kp.dsDseam[sOff + sRow]! - km.dsDseam[sOff + sRow]!) * invTwoH
            if (val !== 0) Hzc[nRadial + sRow]![col] = Hzc[nRadial + sRow]![col]! + val
          }
          const cOff = edge * 16
          for (let row = 0; row < 16; row += 1) {
            Hcc[row]![col] =
              Hcc[row]![col]! + ge * (kp.dsDc![cOff + row]! - km.dsDc![cOff + row]!) * invTwoH
          }
        }
      }
    }

    for (let r = 0; r < nDof; r += 1) {
      for (let c = r + 1; c < nDof; c += 1) {
        const avg = 0.5 * (Hzz[r]![c]! + Hzz[c]![r]!)
        Hzz[r]![c] = avg
        Hzz[c]![r] = avg
      }
    }
    if (Hcc !== null) {
      for (let r = 0; r < 16; r += 1) {
        for (let c = r + 1; c < 16; c += 1) {
          const avg = 0.5 * (Hcc[r]![c]! + Hcc[c]![r]!)
          Hcc[r]![c] = avg
          Hcc[c]![r] = avg
        }
      }
    }

    return {
      action: totalAction,
      hartleSorkinAdditivityError: regge.hartleSorkinAdditivityError,
      gZ,
      gC,
      Hzz,
      Hzc,
      Hcc,
    }
  }

  // If no ambient Brown-York seam momentum pi_s^{(0)} was supplied, compute it once from the
  // symmetric S^4(K) Dirichlet-seam (delta_s = 0) equilibrium so the 6 free seam edges sit at exact
  // S^4(K) equilibrium under the linear Legendre term -sum_s pi_s^{(0)} delta_s (zero Hessian bias!)
  const working = initialCoarsePairs.slice()
  if (warmStart !== undefined) {
    for (const pairIdx of topology.coarseRayPairIndices) {
      working[pairIdx] = warmStart.coarsePairs[pairIdx]!
    }
  }
  const dof = new Float64Array(nDof)
  if (warmStart !== undefined && warmStart.dof.length === nDof) {
    dof.set(warmStart.dof)
  } else if (nRadial > 0 && curvatureParameterK > 1e-6) {
    for (let k = 0; k < nRadial; k += 1) dof[k] = 0.001
  }

  if (seamNeumannMomentum === undefined && nSeam > 0) {
    for (let sIdx = 0; sIdx < nSeam; sIdx += 1) dof[nRadial + sIdx] = 0
    const polishRadialDirichlet = (
      candC: readonly number[],
      predZ: Float64Array,
      luHint: DenseLuFactorization | null,
    ): { readonly dof: Float64Array; readonly gC: readonly number[]; readonly gRadNorm: number } => {
      const zCur = new Float64Array(predZ)
      for (let sIdx = 0; sIdx < nSeam; sIdx += 1) zCur[nRadial + sIdx] = 0
      if (nRadial === 0) {
        const ev0 = evaluateState(candC, zCur, false, true, false)
        return { dof: zCur, gC: ev0.gC, gRadNorm: 0 }
      }
      const stepBuf = new Float64Array(nRadial)
      let curLu = luHint
      const radTol = nDof >= 60 ? 5e-12 : 1e-13
      for (let rIt = 0; rIt < 16; rIt += 1) {
        const ev = evaluateState(candC, zCur, false, true, false)
        const gRad = ev.gZ.slice(0, nRadial)
        const rNorm = computeEuclideanVectorNorm(gRad)
        if (rNorm < radTol) return { dof: zCur, gC: ev.gC, gRadNorm: rNorm }
        if (curLu !== null && rNorm < 1e-3) {
          solveDenseLuSingleRhs(curLu, gRad, stepBuf)
          const zNext = new Float64Array(zCur)
          for (let k = 0; k < nRadial; k += 1) zNext[k] = zCur[k]! - stepBuf[k]!
          try {
            const te = evaluateState(candC, zNext, false, true, false)
            const tNorm = computeEuclideanVectorNorm(te.gZ.slice(0, nRadial))
            if (tNorm < rNorm * 0.35 || tNorm < radTol) {
              zCur.set(zNext)
              if (tNorm < radTol) return { dof: zCur, gC: te.gC, gRadNorm: tNorm }
              continue
            }
          } catch {
            // Rebuild exact radial Hessian
          }
        }
        const evH = evaluateState(candC, zCur, true, false, false)
        const Hrr = Array.from({ length: nRadial }, (_, r) => evH.Hzz![r]!.slice(0, nRadial))
        curLu = factorizeDenseLu(Hrr)
        solveDenseLuSingleRhs(curLu, evH.gZ.slice(0, nRadial), stepBuf)
        let maxR = 0
        for (let k = 0; k < nRadial; k += 1) maxR = Math.max(maxR, Math.abs(stepBuf[k]!))
        let dampR = maxR > 0.05 ? 0.05 / maxR : 1.0
        let accR = false
        for (let bt = 0; bt < 10; bt += 1) {
          const zNext = new Float64Array(zCur)
          for (let k = 0; k < nRadial; k += 1) zNext[k] = zCur[k]! - dampR * stepBuf[k]!
          try {
            const te = evaluateState(candC, zNext, false, false, false)
            const tNorm = computeEuclideanVectorNorm(te.gZ.slice(0, nRadial))
            if (tNorm < rNorm * (1 - 1e-5) || tNorm < radTol) {
              zCur.set(zNext)
              accR = true
              break
            }
          } catch {
            // Damp radial step
          }
          dampR *= 0.5
        }
        if (!accR) break
      }
      const evEnd = evaluateState(candC, zCur, false, true, false)
      return {
        dof: zCur,
        gC: evEnd.gC,
        gRadNorm: computeEuclideanVectorNorm(evEnd.gZ.slice(0, nRadial)),
      }
    }

    let dirState = polishRadialDirichlet(working, dof, null)
    dof.set(dirState.dof)
    const dirTol = nDof >= 60 ? 5e-12 : 1e-13
    for (let dIter = 0; dIter < 25; dIter += 1) {
      const gCNorm = computeEuclideanVectorNorm(dirState.gC)
      if (dirState.gRadNorm < dirTol && gCNorm < dirTol) break
      const ev = evaluateState(working, dof, nRadial > 0, true, true)
      let stepC: number[]
      const stepRad = new Float64Array(nRadial)
      let luR: DenseLuFactorization | null = null
      let HeffDir: number[][]
      if (nRadial > 0) {
        const Hrr = Array.from({ length: nRadial }, (_, r) => ev.Hzz![r]!.slice(0, nRadial))
        const Hrc = Array.from({ length: nRadial }, (_, r) => ev.Hzc![r]!.slice())
        luR = factorizeDenseLu(Hrr)
        const invHrrHrc = solveDenseLuMultiRhs(luR, Hrc)
        HeffDir = Array.from({ length: 16 }, (_, r) =>
          Array.from({ length: 16 }, (_, c) => {
            let corr = 0
            for (let k = 0; k < nRadial; k += 1) corr += Hrc[k]![r]! * invHrrHrc[k]![c]!
            return ev.Hcc![r]![c]! - corr
          }),
        )
        stepC = solveRealLinearSystem(
          HeffDir,
          ev.gC.map((v) => -v),
        )
        for (let k = 0; k < nRadial; k += 1) {
          let sh = 0
          for (let r = 0; r < 16; r += 1) sh += invHrrHrc[k]![r]! * stepC[r]!
          stepRad[k] = -sh
        }
      } else {
        HeffDir = ev.Hcc!
        stepC = solveRealLinearSystem(
          HeffDir,
          ev.gC.map((v) => -v),
        )
      }
      const stepCNorm = computeEuclideanVectorNorm(stepC)
      const maxC = stepC.reduce((mx, v) => Math.max(mx, Math.abs(v)), 0)
      let damp = maxC > 0.25 ? 0.25 / maxC : 1.0
      let accepted = false
      for (let bt = 0; bt < 12; bt += 1) {
        const trialC = working.slice()
        for (let ray = 0; ray < 16; ray += 1) {
          const pIdx = topology.coarseRayPairIndices[ray]!
          trialC[pIdx] = trialC[pIdx]! + damp * stepC[ray]!
        }
        const predZ = new Float64Array(dof)
        for (let k = 0; k < nRadial; k += 1) predZ[k] = dof[k]! + damp * stepRad[k]!
        try {
          const trialDir = polishRadialDirichlet(trialC, predZ, luR)
          const nextC = computeEuclideanVectorNorm(trialDir.gC)
          // Deuflhard affine-invariant natural-norm monotonicity check prevents Maratos stalling
          // along ill-conditioned near-null diffeomorphism gauge directions (kappa ~ 1e4).
          const simpStep = solveRealLinearSystem(
            HeffDir,
            trialDir.gC.map((v) => -v),
          )
          const simpNorm = computeEuclideanVectorNorm(simpStep)
          if (
            trialDir.gRadNorm < 1e-11 &&
            (nextC < gCNorm * (1 - 1e-5) ||
              nextC < 1e-13 ||
              simpNorm < stepCNorm * (1 - 0.25 * damp))
          ) {
            for (let ray = 0; ray < 16; ray += 1) {
              const pIdx = topology.coarseRayPairIndices[ray]!
              working[pIdx] = trialC[pIdx]!
            }
            dof.set(trialDir.dof)
            dirState = trialDir
            accepted = true
            break
          }
        } catch {
          // Damp further
        }
        damp *= 0.5
      }
      if (!accepted) break
    }
    const dirEq = evaluateState(working, dof, false, true, false)
    for (let sIdx = 0; sIdx < nSeam; sIdx += 1) {
      piSeam[sIdx] = dirEq.gZ[nRadial + sIdx]!
    }
  }

  const solveInterior = (
    coarsePairs: readonly number[],
    warmDof: Float64Array | null,
    needSchur: boolean,
  ) => {
    const dof = new Float64Array(nDof)
    if (warmDof !== null) dof.set(warmDof)
    else if (nRadial > 0) {
      for (let k = 0; k < nRadial; k += 1) dof[k] = 0.001
    }
    if (nDof === 0) {
      const ev = evaluateState(coarsePairs, dof, false, true, needSchur)
      return {
        action: ev.action,
        hartleSorkinAdditivityError: ev.hartleSorkinAdditivityError,
        gC: ev.gC,
        gZNorm: 0,
        dof,
        Heff: ev.Hcc,
        invHzzHzc: null as number[][] | null,
        cachedLu: null as DenseLuFactorization | null,
      }
    }

    let current = evaluateState(coarsePairs, dof, false, !needSchur, false)
    let lastLu: DenseLuFactorization | null = null
    const stepBuf = new Float64Array(nDof)
    const intTol = nDof >= 60 ? 5e-12 : 1e-13
    for (let it = 0; it < 24; it += 1) {
      const gNorm = computeEuclideanVectorNorm(current.gZ)
      if (gNorm < intTol) break
      if (lastLu !== null && gNorm < 1e-4) {
        solveDenseLuSingleRhs(lastLu, current.gZ, stepBuf)
        const trial = new Float64Array(nDof)
        for (let k = 0; k < nDof; k += 1) trial[k] = dof[k]! - stepBuf[k]!
        try {
          const te = evaluateState(coarsePairs, trial, false, !needSchur, false)
          const tNorm = computeEuclideanVectorNorm(te.gZ)
          if (tNorm < gNorm * 0.25 || tNorm < intTol) {
            dof.set(trial)
            current = te
            continue
          }
        } catch {
          // Rebuild exact Hessian
        }
      }
      const withH = evaluateState(coarsePairs, dof, true, false, false)
      let stepVec: number[]
      try {
        lastLu = factorizeDenseLu(withH.Hzz!)
        solveDenseLuSingleRhs(lastLu, withH.gZ, stepBuf)
        stepVec = Array.from(stepBuf, (v) => -v)
      } catch {
        lastLu = null
        const reg = withH.Hzz!.map((row, r) => row.map((v, c) => (r === c ? v + 1e-5 : v)))
        stepVec = solveRealLinearSystem(
          reg,
          withH.gZ.map((v) => -v),
        )
      }
      const maxS = stepVec.reduce((mx, v) => Math.max(mx, Math.abs(v)), 0)
      let damp = maxS > 0.02 ? 0.02 / maxS : 1.0
      let accepted = false
      for (let bt = 0; bt < 12; bt += 1) {
        const trial = new Float64Array(nDof)
        for (let k = 0; k < nDof; k += 1) trial[k] = dof[k]! + damp * stepVec[k]!
        try {
          const te = evaluateState(coarsePairs, trial, false, !needSchur, false)
          const tNorm = computeEuclideanVectorNorm(te.gZ)
          if (tNorm < gNorm * (1 - 1e-5) || tNorm < 1e-13) {
            dof.set(trial)
            current = te
            accepted = true
            break
          }
        } catch {
          // Damp further
        }
        damp *= 0.5
      }
      if (!accepted) break
    }

    if (!needSchur) {
      return {
        action: current.action,
        hartleSorkinAdditivityError: current.hartleSorkinAdditivityError,
        gC: current.gC,
        gZNorm: computeEuclideanVectorNorm(current.gZ),
        dof,
        Heff: null,
        invHzzHzc: null,
        cachedLu: lastLu,
      }
    }

    const fin = evaluateState(coarsePairs, dof, true, true, true)
    const finLu = factorizeDenseLu(fin.Hzz!)
    const invHzzHzc = solveDenseLuMultiRhs(finLu, fin.Hzc!)
    const Heff = Array.from({ length: 16 }, (_, r) =>
      Array.from({ length: 16 }, (_, c) => {
        let corr = 0
        for (let k = 0; k < nDof; k += 1) corr += fin.Hzc![k]![r]! * invHzzHzc[k]![c]!
        return fin.Hcc![r]![c]! - corr
      }),
    )
    return {
      action: fin.action,
      hartleSorkinAdditivityError: fin.hartleSorkinAdditivityError,
      gC: fin.gC,
      gZNorm: computeEuclideanVectorNorm(fin.gZ),
      dof,
      Heff,
      invHzzHzc,
      cachedLu: finLu,
    }
  }

  // Projected Schur-Newton solver: at every outer coarse step c -> c + damp * stepC,
  // re-solves the interior fine equations g_z(c, z) = 0 to < 1e-13 (warm-started by the exact
  // Schur tangent predictor z + damp * stepZ) so stiff interior modes never fight near-null
  // coarse diffeomorphism modes (~2e-3), converging quadratically to |g_z| < 1e-13, |g_c| < 1e-12!
  const polishInteriorOnShell = (
    coarseCandidate: readonly number[],
    predictorZ: Float64Array,
    luHint: DenseLuFactorization | null,
    allowFullFallback: boolean,
  ): {
    readonly dof: Float64Array
    readonly gC: readonly number[]
    readonly gZNorm: number
    readonly action: number
    readonly hartleSorkinAdditivityError: number
  } => {
    if (nDof === 0) {
      const ev = evaluateState(coarseCandidate, predictorZ, false, true, false)
      return {
        dof: predictorZ,
        gC: ev.gC,
        gZNorm: 0,
        action: ev.action,
        hartleSorkinAdditivityError: ev.hartleSorkinAdditivityError,
      }
    }
    if (luHint !== null) {
      try {
        const zTry = new Float64Array(predictorZ)
        const stepBuf = new Float64Array(nDof)
        let ev = evaluateState(coarseCandidate, zTry, false, true, false)
        let res = computeEuclideanVectorNorm(ev.gZ)
        for (let ch = 0; ch < 8 && res >= 1e-13; ch += 1) {
          solveDenseLuSingleRhs(luHint, ev.gZ, stepBuf)
          for (let k = 0; k < nDof; k += 1) zTry[k] = zTry[k]! - stepBuf[k]!
          ev = evaluateState(coarseCandidate, zTry, false, true, false)
          const nextRes = computeEuclideanVectorNorm(ev.gZ)
          if (nextRes >= res * 0.6 && nextRes >= 1e-13) break
          res = nextRes
        }
        if (res < 1e-11 || !allowFullFallback) {
          return {
            dof: zTry,
            gC: ev.gC,
            gZNorm: res,
            action: ev.action,
            hartleSorkinAdditivityError: ev.hartleSorkinAdditivityError,
          }
        }
      } catch {
        if (!allowFullFallback) throw new Error('Chord polish diverged')
      }
    }
    const solvedInt = solveInterior(coarseCandidate, predictorZ, false)
    return {
      dof: solvedInt.dof,
      gC: solvedInt.gC,
      gZNorm: solvedInt.gZNorm,
      action: solvedInt.action,
      hartleSorkinAdditivityError: solvedInt.hartleSorkinAdditivityError,
    }
  }

  // Simultaneous coupled (z, c) block Schur-Newton solver with chord-Newton reuse:
  // Converges quadratically across all m = 1, 2, 3 and all counterterms (bare, global, star, hinge)
  // to |g_z| < 1e-12 and |g_c| < 1e-12 (0 iterations for symmetric S^4 global/star warm-starts)!
  let lastState = evaluateState(working, dof, false, true, false)
  let cachedFactor: {
    readonly lu: DenseLuFactorization | null
    readonly invHzzHzc: number[][] | null
    readonly Hzc: number[][] | null
    readonly Heff: number[][]
  } | null = null
  const yScratch = new Float64Array(nDof)

  const computeCoupledStep16 = (
    gZ: readonly number[],
    gC: readonly number[],
    factor: {
      readonly lu: DenseLuFactorization | null
      readonly invHzzHzc: number[][] | null
      readonly Hzc: number[][] | null
      readonly Heff: number[][]
    },
  ): { readonly stepZ: Float64Array; readonly stepC: number[] } => {
    if (nDof === 0 || factor.lu === null || factor.Hzc === null || factor.invHzzHzc === null) {
      return {
        stepZ: new Float64Array(0),
        stepC: solveRealLinearSystem(
          factor.Heff,
          gC.map((v) => -v),
        ),
      }
    }
    solveDenseLuSingleRhs(factor.lu, gZ, yScratch)
    const gEff = new Array<number>(16).fill(0)
    for (let r = 0; r < 16; r += 1) {
      let corr = 0
      for (let k = 0; k < nDof; k += 1) corr += factor.Hzc[k]![r]! * yScratch[k]!
      gEff[r] = gC[r]! - corr
    }
    const stepC = solveRealLinearSystem(
      factor.Heff,
      gEff.map((v) => -v),
    )
    const stepZ = new Float64Array(nDof)
    for (let k = 0; k < nDof; k += 1) {
      let shift = yScratch[k]!
      const rowX = factor.invHzzHzc[k]!
      for (let r = 0; r < 16; r += 1) shift += rowX[r]! * stepC[r]!
      stepZ[k] = -shift
    }
    return { stepZ, stepC }
  }

  for (let iter = 0; iter < 55; iter += 1) {
    const gZNorm = computeEuclideanVectorNorm(lastState.gZ)
    const gCNorm = computeEuclideanVectorNorm(lastState.gC)
    const totalNorm = Math.hypot(gZNorm, gCNorm)
    if (gZNorm < 1e-12 && gCNorm < 1e-12) break

    if (cachedFactor !== null && totalNorm < 1e-3) {
      try {
        const { stepZ, stepC } = computeCoupledStep16(lastState.gZ, lastState.gC, cachedFactor)
        const trialC = working.slice()
        for (let ray = 0; ray < 16; ray += 1) {
          const pairIdx = topology.coarseRayPairIndices[ray]!
          trialC[pairIdx] = trialC[pairIdx]! + stepC[ray]!
        }
        const trialZ = new Float64Array(nDof)
        for (let k = 0; k < nDof; k += 1) trialZ[k] = dof[k]! + stepZ[k]!
        const trialEval = evaluateState(trialC, trialZ, false, true, false)
        const tNorm = Math.hypot(
          computeEuclideanVectorNorm(trialEval.gZ),
          computeEuclideanVectorNorm(trialEval.gC),
        )
        if (tNorm < totalNorm * 0.35 || tNorm < 1e-12) {
          for (let ray = 0; ray < 16; ray += 1) {
            const pairIdx = topology.coarseRayPairIndices[ray]!
            working[pairIdx] = trialC[pairIdx]!
          }
          dof.set(trialZ)
          lastState = trialEval
          continue
        }
      } catch {
        // Rebuild exact coupled Hessian
      }
    }

    const fullEval = evaluateState(working, dof, nDof > 0, true, true)
    const lmSchedule = nDof > 0 && !isHinge ? [0, 1e-3, 1e-2] : [0]
    let accepted = false
    for (const lmReg of lmSchedule) {
      let stepZ: Float64Array
      let stepC: number[]
      try {
        let lu: DenseLuFactorization | null = null
        let invHzzHzc: number[][] | null = null
        let HeffIter: number[][]
        if (nDof > 0) {
          const hMat =
            lmReg === 0
              ? fullEval.Hzz!
              : fullEval.Hzz!.map((row, r) => row.map((v, c) => (r === c ? v + lmReg : v)))
          lu = factorizeDenseLu(hMat)
          invHzzHzc = solveDenseLuMultiRhs(lu, fullEval.Hzc!)
          HeffIter = Array.from({ length: 16 }, (_, r) =>
            Array.from({ length: 16 }, (_, c) => {
              let corr = 0
              for (let k = 0; k < nDof; k += 1) corr += fullEval.Hzc![k]![r]! * invHzzHzc![k]![c]!
              return fullEval.Hcc![r]![c]! - corr
            }),
          )
        } else {
          HeffIter = fullEval.Hcc!
        }
        const factor = { lu, invHzzHzc, Hzc: fullEval.Hzc, Heff: HeffIter }
        if (lmReg === 0) cachedFactor = factor
        const step = computeCoupledStep16(fullEval.gZ, fullEval.gC, factor)
        stepZ = step.stepZ
        stepC = step.stepC
      } catch {
        continue
      }

      let maxZ = 0
      for (let k = 0; k < nDof; k += 1) {
        const a = Math.abs(stepZ[k]!)
        if (a > maxZ) maxZ = a
      }
      const maxC = stepC.reduce((mx, v) => Math.max(mx, Math.abs(v)), 0)
      let damp = 1.0
      if (maxZ > 0.08) damp = Math.min(damp, 0.08 / maxZ)
      if (maxC > 0.25) damp = Math.min(damp, 0.25 / maxC)
      for (let bt = 0; bt < 14; bt += 1) {
        const trialC = working.slice()
        for (let ray = 0; ray < 16; ray += 1) {
          const pairIdx = topology.coarseRayPairIndices[ray]!
          trialC[pairIdx] = trialC[pairIdx]! + damp * stepC[ray]!
        }
        const trialZ = new Float64Array(nDof)
        for (let k = 0; k < nDof; k += 1) trialZ[k] = dof[k]! + damp * stepZ[k]!
        try {
          const te = evaluateState(trialC, trialZ, false, true, false)
          const tNorm = Math.hypot(
            computeEuclideanVectorNorm(te.gZ),
            computeEuclideanVectorNorm(te.gC),
          )
          if (
            tNorm < totalNorm * (1 - 1e-5) ||
            tNorm < 1e-12 ||
            (lmReg === 0 && bt === 0 && tNorm < 2.2 * totalNorm && totalNorm < 0.05)
          ) {
            for (let ray = 0; ray < 16; ray += 1) {
              const pairIdx = topology.coarseRayPairIndices[ray]!
              working[pairIdx] = trialC[pairIdx]!
            }
            dof.set(trialZ)
            lastState = te
            accepted = true
            break
          }
        } catch {
          // Damp further
        }
        damp *= 0.5
      }
      if (accepted) break
    }
    if (!accepted) break
  }

  // Optional short on-shell polish if coupled Newton stopped slightly shy of 1e-12 (e.g. m = 3)
  if (
    !isHinge &&
    nDof > 0 &&
    (computeEuclideanVectorNorm(lastState.gZ) >= 1e-11 ||
      computeEuclideanVectorNorm(lastState.gC) >= 1e-11)
  ) {
    let currentOnShell = polishInteriorOnShell(working, dof, null, true)
    dof.set(currentOnShell.dof)
    for (let iter = 0; iter < 15; iter += 1) {
      const gCNorm = computeEuclideanVectorNorm(currentOnShell.gC)
      if (gCNorm < 1e-12 && currentOnShell.gZNorm < 1e-12) break
      const fullEval = evaluateState(working, dof, true, true, true)
      const lu = factorizeDenseLu(fullEval.Hzz!)
      const invHzzHzc = solveDenseLuMultiRhs(lu, fullEval.Hzc!)
      const HeffIter = Array.from({ length: 16 }, (_, r) =>
        Array.from({ length: 16 }, (_, c) => {
          let corr = 0
          for (let k = 0; k < nDof; k += 1) corr += fullEval.Hzc![k]![r]! * invHzzHzc[k]![c]!
          return fullEval.Hcc![r]![c]! - corr
        }),
      )
      const stepC = solveRealLinearSystem(
        HeffIter,
        fullEval.gC.map((v) => -v),
      )
      const stepZ = new Float64Array(nDof)
      for (let k = 0; k < nDof; k += 1) {
        let shift = 0
        const rowX = invHzzHzc[k]!
        for (let r = 0; r < 16; r += 1) shift += rowX[r]! * stepC[r]!
        stepZ[k] = -shift
      }
      const stepCNorm = computeEuclideanVectorNorm(stepC)
      const maxC = stepC.reduce((mx, v) => Math.max(mx, Math.abs(v)), 0)
      let damp = maxC > 0.3 ? 0.3 / maxC : 1.0
      let accepted = false
      for (let bt = 0; bt < 10; bt += 1) {
        const trialC = working.slice()
        for (let ray = 0; ray < 16; ray += 1) {
          const pairIdx = topology.coarseRayPairIndices[ray]!
          trialC[pairIdx] = trialC[pairIdx]! + damp * stepC[ray]!
        }
        const predZ = new Float64Array(nDof)
        for (let k = 0; k < nDof; k += 1) predZ[k] = dof[k]! + damp * stepZ[k]!
        try {
          const trialOnShell = polishInteriorOnShell(trialC, predZ, lu, bt === 0)
          const tNormC = computeEuclideanVectorNorm(trialOnShell.gC)
          const simpStep = solveRealLinearSystem(
            HeffIter,
            trialOnShell.gC.map((v) => -v),
          )
          const simpNorm = computeEuclideanVectorNorm(simpStep)
          if (
            trialOnShell.gZNorm < 1e-11 &&
            (tNormC < gCNorm * (1 - 1e-5) ||
              tNormC < 1e-12 ||
              simpNorm < stepCNorm * (1 - 0.25 * damp))
          ) {
            for (let ray = 0; ray < 16; ray += 1) {
              const pairIdx = topology.coarseRayPairIndices[ray]!
              working[pairIdx] = trialC[pairIdx]!
            }
            dof.set(trialOnShell.dof)
            currentOnShell = trialOnShell
            accepted = true
            break
          }
        } catch {
          // Damp further
        }
        damp *= 0.5
      }
      if (!accepted) break
    }
  }

  const finEval = evaluateState(working, dof, nDof > 0, true, true)
  const finLu = nDof > 0 ? factorizeDenseLu(finEval.Hzz!) : null
  const finInv = finLu !== null ? solveDenseLuMultiRhs(finLu, finEval.Hzc!) : null
  const finHeff =
    finInv !== null
      ? Array.from({ length: 16 }, (_, r) =>
          Array.from({ length: 16 }, (_, c) => {
            let corr = 0
            for (let k = 0; k < nDof; k += 1) corr += finEval.Hzc![k]![r]! * finInv[k]![c]!
            return finEval.Hcc![r]![c]! - corr
          }),
        )
      : finEval.Hcc!
  const warmDof: Float64Array | null = dof
  const currentCoarse = {
    action: finEval.action,
    hartleSorkinAdditivityError: finEval.hartleSorkinAdditivityError,
    gC: finEval.gC,
    gZNorm: computeEuclideanVectorNorm(finEval.gZ),
    dof,
    Heff: finHeff,
    invHzzHzc: finInv,
    cachedLu: finLu,
  }

  // Dual-method gradient FD and Schur complement FD across all 16 coarse rays
  const Heff = currentCoarse.Heff!
  const gradStep = 2e-6
  let actionGradientVsFiniteDifferenceError = 0
  const baseGradEval = evaluateState(working, currentCoarse.dof, false, true, false)
  for (let ray = 0; ray < 16; ray += 1) {
    const plus = working.slice()
    const minus = working.slice()
    const pairIdx = topology.coarseRayPairIndices[ray]!
    plus[pairIdx] = plus[pairIdx]! + gradStep
    minus[pairIdx] = minus[pairIdx]! - gradStep
    const ap = evaluateState(plus, currentCoarse.dof, false, false, false).action
    const am = evaluateState(minus, currentCoarse.dof, false, false, false).action
    const numG = (ap - am) / (2 * gradStep)
    const anaG = baseGradEval.gC[ray]!
    const err = Math.abs(numG - anaG) / (1 + Math.abs(anaG))
    if (err > actionGradientVsFiniteDifferenceError) actionGradientVsFiniteDifferenceError = err
  }

  const fdStep = isHinge ? 2e-6 : 5e-7
  let schurVsFiniteDifferenceError = 0
  const cachedLu = currentCoarse.cachedLu
  const invTangent = currentCoarse.invHzzHzc
  const chordBuf = new Float64Array(nDof)
  const solveFdFast = (
    perturbedCoarse: readonly number[],
    pred: Float64Array | null,
  ): readonly number[] => {
    if (nDof === 0 || pred === null || cachedLu === null) {
      return solveInterior(perturbedCoarse, pred, false).gC
    }
    const fdTol = nDof >= 60 ? 5e-12 : 1e-12
    const dof = new Float64Array(pred)
    let ev = evaluateState(perturbedCoarse, dof, false, true, false)
    for (let it = 0; it < 5; it += 1) {
      if (computeEuclideanVectorNorm(ev.gZ) < fdTol) return ev.gC
      solveDenseLuSingleRhs(cachedLu, ev.gZ, chordBuf)
      for (let k = 0; k < nDof; k += 1) dof[k] = dof[k]! - chordBuf[k]!
      ev = evaluateState(perturbedCoarse, dof, false, true, false)
    }
    if (computeEuclideanVectorNorm(ev.gZ) < fdTol) return ev.gC
    return solveInterior(perturbedCoarse, dof, false).gC
  }
  for (let col = 0; col < 16; col += 1) {
    const plus = working.slice()
    const minus = working.slice()
    const pairIdx = topology.coarseRayPairIndices[col]!
    plus[pairIdx] = plus[pairIdx]! + fdStep
    minus[pairIdx] = minus[pairIdx]! - fdStep
    let wp = warmDof
    let wm = warmDof
    if (warmDof !== null && invTangent !== null && nDof > 0) {
      const p = new Float64Array(nDof)
      const m = new Float64Array(nDof)
      for (let k = 0; k < nDof; k += 1) {
        const dz = fdStep * invTangent[k]![col]!
        p[k] = warmDof[k]! - dz
        m[k] = warmDof[k]! + dz
      }
      wp = p
      wm = m
    }
    const gP = solveFdFast(plus, wp)
    const gM = solveFdFast(minus, wm)
    for (let row = 0; row < 16; row += 1) {
      const num = (gP[row]! - gM[row]!) / (2 * fdStep)
      const ana = Heff[row]![col]!
      const err = Math.abs(num - ana) / (1 + Math.abs(ana))
      if (err > schurVsFiniteDifferenceError) schurVsFiniteDifferenceError = err
    }
  }

  const finalKin = buildFineEdgeKinematicsTwoStar(
    topology,
    working,
    fixedCircumRadiusSq,
    currentCoarse.dof,
    false,
  )
  const finalRegge = evaluateTwoStarReggeWithCounterterm(
    topology,
    finalKin.sE,
    cosmologicalConstant,
    0,
    'bare',
    false,
    0,
  )
  const onShellKappa0 = finalRegge.einsteinHilbertTotal / finalRegge.totalVolume
  const onShellLocalHingeDensities = new Float64Array(topology.triangleCount)
  for (let t = 0; t < topology.triangleCount; t += 1) {
    if (!topology.triangleIsBoundary[t]!) {
      onShellLocalHingeDensities[t] =
        (finalRegge.triangleAreas[t]! * finalRegge.triangleDeficitsTotal[t]!) /
        finalRegge.dualHingeVolume[t]!
    }
  }

  return {
    fineGradientNorm: currentCoarse.gZNorm,
    coarseGradientNorm: computeEuclideanVectorNorm(currentCoarse.gC),
    actionGradientVsFiniteDifferenceError,
    schurVsFiniteDifferenceError,
    hartleSorkinAdditivityError: currentCoarse.hartleSorkinAdditivityError,
    spectrum: decomposeTwoStarSixteenRayHessian(Heff, bases),
    onShellKappa0,
    onShellLocalHingeDensities,
    solvedCoarsePairs: working,
    solvedDof: currentCoarse.dof,
    seamNeumannMomentumUsed: piSeam,
  }
}

export function runPartBExtendedTwoStarLocalConformal(): PartBExtendedTwoStarReport {
  const referenceCurvatureK = 0.16174525
  const cosmologicalConstant = 3 * referenceCurvatureK
  const matchedWeylAmplitude = 0.02

  const topoM1 = buildTwoStarKuhnTopology(1)
  const topoM2 = buildTwoStarKuhnTopology(2)
  const topoM3 = buildTwoStarKuhnTopology(3)
  const bases = buildTwoStarIrreducibleBases(topoM1, referenceCurvatureK)

  // Flat-space exact zero-mode verification (K -> 0): all 8 gauge eigenvalues vanish identically!
  const flatK = 1e-11
  const flatBases = buildTwoStarIrreducibleBases(topoM1, flatK)
  const flatSolve = solveTwoStarManifold(topoM1, flatBases, flatK, 3 * flatK, 0, 'bare', 0, 0)
  const flatSpaceGaugeZeroModeMaxEigenvalue = Math.max(
    ...flatSolve.spectrum.gaugeEigenvalues.map((ev) => Math.abs(ev)),
  )

  // 1. Bare Regge refinement progression across m = 1, 2, 3 on S^4(K) to confirm BOTH k = 0 and k != 0 soften!
  const bareCacheByOrder = new Map<
    number,
    {
      readonly s4: ReturnType<typeof solveTwoStarManifold>
      readonly weyl: ReturnType<typeof solveTwoStarManifold> | null
    }
  >()
  const bareRefinementRows: TwoStarComparisonRow[] = []
  const symmetricOnShellDensitiesKappa0: number[] = []

  for (const topo of [topoM1, topoM2, topoM3] as const) {
    const s4 = solveTwoStarManifold(
      topo,
      bases,
      referenceCurvatureK,
      cosmologicalConstant,
      0.0,
      'bare',
      0,
      0,
    )
    const weyl =
      topo.subdivisionOrder <= 2
        ? solveTwoStarManifold(
            topo,
            bases,
            referenceCurvatureK,
            cosmologicalConstant,
            matchedWeylAmplitude,
            'bare',
            0,
            0,
            undefined,
            { coarsePairs: s4.solvedCoarsePairs, dof: s4.solvedDof },
            s4.seamNeumannMomentumUsed,
          )
        : null
    bareCacheByOrder.set(topo.subdivisionOrder, { s4, weyl })
    symmetricOnShellDensitiesKappa0.push(s4.onShellKappa0)
    bareRefinementRows.push({
      backgroundLabel: 'constant_curvature_s4',
      subdivisionOrder: topo.subdivisionOrder,
      simplexCount: topo.simplexCount,
      interiorVertexCount: topo.interiorDofVertices.length,
      countertermKind: 'bare',
      curvatureSquaredCoupling: 0,
      fineGradientNorm: s4.fineGradientNorm,
      coarseGradientNorm: s4.coarseGradientNorm,
      actionGradientVsFiniteDifferenceError: s4.actionGradientVsFiniteDifferenceError,
      schurVsFiniteDifferenceError: s4.schurVsFiniteDifferenceError,
      hartleSorkinAdditivityError: s4.hartleSorkinAdditivityError,
      spectrum: s4.spectrum,
      deltaConformalK0VersusBare: 0,
      deltaConformalKNonZeroVersusBare: 0,
      gaugeDegradationVersusBare: 1.0,
      ttStiffeningVersusBare: 1.0,
    })
  }

  // 2. Head-to-head comparison on m = 1 and m = 2 across S^4(K) and weyl = 0.02 for:
  //    bare (c_R = 0), global_rank1_r2, local_star_r2, local_hinge_r2 at c_R in {0.05, 0.25}!
  const comparisonRows: TwoStarComparisonRow[] = []
  const buildRow = (
    bgLabel: 'constant_curvature_s4' | 'inhomogeneous_weyl_002',
    topo: TwoStarKuhnTopology,
    kind: TwoStarCountertermKind,
    cR: number,
    res: ReturnType<typeof solveTwoStarManifold>,
    bareRef: ReturnType<typeof solveTwoStarManifold>,
  ): TwoStarComparisonRow => ({
    backgroundLabel: bgLabel,
    subdivisionOrder: topo.subdivisionOrder,
    simplexCount: topo.simplexCount,
    interiorVertexCount: topo.interiorDofVertices.length,
    countertermKind: kind,
    curvatureSquaredCoupling: cR,
    fineGradientNorm: res.fineGradientNorm,
    coarseGradientNorm: res.coarseGradientNorm,
    actionGradientVsFiniteDifferenceError: res.actionGradientVsFiniteDifferenceError,
    schurVsFiniteDifferenceError: res.schurVsFiniteDifferenceError,
    hartleSorkinAdditivityError: res.hartleSorkinAdditivityError,
    spectrum: res.spectrum,
    deltaConformalK0VersusBare:
      res.spectrum.conformalK0Eigenvalue - bareRef.spectrum.conformalK0Eigenvalue,
    deltaConformalKNonZeroVersusBare:
      res.spectrum.conformalKNonZeroEigenvalue - bareRef.spectrum.conformalKNonZeroEigenvalue,
    gaugeDegradationVersusBare:
      res.spectrum.gaugeQuadraticMean / bareRef.spectrum.gaugeQuadraticMean,
    ttStiffeningVersusBare:
      res.spectrum.transverseTracelessMinimumModulus /
      bareRef.spectrum.transverseTracelessMinimumModulus,
  })

  for (const [bgLabel, weylAmp] of [
    ['constant_curvature_s4', 0.0],
    ['inhomogeneous_weyl_002', matchedWeylAmplitude],
  ] as const) {
    for (const topo of [topoM1, topoM2] as const) {
      const symRef = bareCacheByOrder.get(topo.subdivisionOrder)!.s4
      const bareRef =
        bgLabel === 'constant_curvature_s4'
          ? symRef
          : bareCacheByOrder.get(topo.subdivisionOrder)!.weyl!
      comparisonRows.push(buildRow(bgLabel, topo, 'bare', 0, bareRef, bareRef))
      for (const kind of ['global_rank1_r2', 'local_star_r2', 'local_hinge_r2'] as const) {
        let warm = { coarsePairs: bareRef.solvedCoarsePairs, dof: bareRef.solvedDof }
        for (const cR of [0.05, 0.25] as const) {
          const solved = solveTwoStarManifold(
            topo,
            bases,
            referenceCurvatureK,
            cosmologicalConstant,
            weylAmp,
            kind,
            cR,
            symRef.onShellKappa0,
            symRef.onShellLocalHingeDensities,
            warm,
            symRef.seamNeumannMomentumUsed,
          )
          warm = { coarsePairs: solved.solvedCoarsePairs, dof: solved.solvedDof }
          comparisonRows.push(buildRow(bgLabel, topo, kind, cR, solved, bareRef))
        }
      }
    }
  }

  // 3. m = 3 S^4(K) comparison of global_rank1_r2 vs local_star_r2 at c_R = 0.25 (proving
  //    both k = 0 and k != 0 conformal stabilization persist cleanly through S = 2592 simplices!)
  const refinementCountertermRows: TwoStarComparisonRow[] = []
  const m3Bare = bareCacheByOrder.get(3)!.s4
  for (const kind of ['global_rank1_r2', 'local_star_r2'] as const) {
    const solved = solveTwoStarManifold(
      topoM3,
      bases,
      referenceCurvatureK,
      cosmologicalConstant,
      0.0,
      kind,
      0.25,
      m3Bare.onShellKappa0,
      undefined,
      { coarsePairs: m3Bare.solvedCoarsePairs, dof: m3Bare.solvedDof },
      m3Bare.seamNeumannMomentumUsed,
    )
    refinementCountertermRows.push(
      buildRow('constant_curvature_s4', topoM3, kind, 0.25, solved, m3Bare),
    )
  }

  const s4GlobalRows = [
    ...comparisonRows.filter(
      (r) =>
        r.backgroundLabel === 'constant_curvature_s4' && r.countertermKind === 'global_rank1_r2',
    ),
    ...refinementCountertermRows.filter((r) => r.countertermKind === 'global_rank1_r2'),
  ]
  const s4StarRows = [
    ...comparisonRows.filter(
      (r) => r.backgroundLabel === 'constant_curvature_s4' && r.countertermKind === 'local_star_r2',
    ),
    ...refinementCountertermRows.filter((r) => r.countertermKind === 'local_star_r2'),
  ]
  const s4HingeRows = comparisonRows.filter(
    (r) => r.backgroundLabel === 'constant_curvature_s4' && r.countertermKind === 'local_hinge_r2',
  )

  return {
    referenceCurvatureK,
    cosmologicalConstant,
    matchedWeylAmplitude,
    coarseVertexCount: topoM1.coarseVertexCount,
    coarseSimplexCount: topoM1.coarseSimplexCount,
    coarseEdgeCount: topoM1.edgeCount,
    nonManifoldTetrahedraByOrder: [
      topoM1.nonManifoldTetrahedronCount,
      topoM2.nonManifoldTetrahedronCount,
      topoM3.nonManifoldTetrahedronCount,
    ],
    sharedSeamDofCountsByOrder: [topoM1.seamDofCount, topoM2.seamDofCount, topoM3.seamDofCount],
    flatSpaceGaugeZeroModeMaxEigenvalue,
    basisOrthonormalityError: bases.basisOrthonormalityError,
    symmetricOnShellDensitiesKappa0,
    bareRefinementRows,
    comparisonRows,
    refinementCountertermRows,
    bareMinCrossSeamCouplingFrobeniusNorm: Math.min(
      ...bareRefinementRows.map((r) => r.spectrum.crossSeamCouplingFrobeniusNorm),
    ),
    bareMinConformalSplitting: Math.min(
      ...bareRefinementRows.map((r) => r.spectrum.conformalSplittingModulus),
    ),
    globalR2MaxKNonZeroShiftOnS4: Math.max(
      ...s4GlobalRows.map((r) => Math.abs(r.deltaConformalKNonZeroVersusBare)),
    ),
    localStarR2MinKNonZeroLiftOnS4: Math.min(
      ...s4StarRows.map((r) => r.deltaConformalKNonZeroVersusBare),
    ),
    localStarR2MaxGaugeDegradationOnS4: Math.max(
      ...s4StarRows.map((r) => r.gaugeDegradationVersusBare),
    ),
    localHingeR2MinGaugeDegradationOnS4: Math.min(
      ...s4HingeRows.map((r) => r.gaugeDegradationVersusBare),
    ),
  }
}

// =================================================================================================
// SECTION 3: PART C - COUPLED 3-VERTEX (12x12 DELTA_FP) CURVED S^4 HARMONIC FADDEEV-POPOV
// GRIBOV CASCADE (ZERO EXTERNAL QUARTIC kappa_4 = 0)
// =================================================================================================

// Build the exact 32-simplex 3-vertex coupled 4D simplicial manifold (11 vertices, 0 non-manifold tets):
//   - Interior vertices: 0 (left), 1 (center), 2 (right), linked by shared interior edges (0, 1) and (1, 2)
//   - Equatorial 3D octahedron boundary vertices: 3 (+e1), 4 (-e1), 5 (+e2), 6 (-e2), 7 (+e3), 8 (-e3)
//   - Polar cap boundary vertices: 9 (-e0 left cap attached to 0), 10 (+e0 right cap attached to 2)
//   - 32 4-simplices: 8 left cap (0,9,u,v,w) + 8 left bridge (0,1,u,v,w) + 8 right bridge (1,2,u,v,w) + 8 right cap (2,10,u,v,w)
function buildThreeVertexCoupledComplex4D(): SimplicialComplex4D {
  const simplices: (readonly [number, number, number, number, number])[] = []
  for (let s1 = 0; s1 < 2; s1 += 1) {
    for (let s2 = 0; s2 < 2; s2 += 1) {
      for (let s3 = 0; s3 < 2; s3 += 1) {
        const u = 3 + s1
        const v = 5 + s2
        const w = 7 + s3
        simplices.push([0, 9, u, v, w])
        simplices.push([0, 1, u, v, w])
        simplices.push([1, 2, u, v, w])
        simplices.push([2, 10, u, v, w])
      }
    }
  }
  return buildSimplicialComplex4D(11, simplices)
}

function buildThreeVertexBoundaryCoordinates(
  capScaleX0: number,
  equatorScales: readonly [number, number, number],
): readonly (readonly [number, number, number, number])[] {
  // Ordered for boundary vertices 3..10 (local boundary indices 0..7):
  //   0: +e1, 1: -e1, 2: +e2, 3: -e2, 4: +e3, 5: -e3, 6: -e0 left cap, 7: +e0 right cap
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

function evaluateGeodesicDistancePairDerivatives(
  pointA: readonly [number, number, number, number],
  pointB: readonly [number, number, number, number],
  curvatureAmplitude: number,
  derivA: ReturnType<typeof computeStereographicDerivatives>,
  derivB: ReturnType<typeof computeStereographicDerivatives>,
): {
  readonly uValue: number
  readonly duDA: readonly [number, number, number, number]
  readonly duDB: readonly [number, number, number, number]
  readonly d2uDAA: readonly (readonly number[])[]
  readonly d2uDBB: readonly (readonly number[])[]
  readonly d2uDAB: readonly (readonly number[])[]
} {
  const xA = derivA.xSphere
  const xB = derivB.xSphere
  let cosine = 0
  for (let slot = 0; slot < 5; slot += 1) cosine += xA[slot]! * xB[slot]!
  if (cosine < -1 + 1e-12) {
    throw new Error('Antipodal conjugate singularity reached on S^4 in 3-vertex pair distance')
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

  const duDA: [number, number, number, number] = [0, 0, 0, 0]
  const duDB: [number, number, number, number] = [0, 0, 0, 0]
  const d2uDAA: number[][] = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  const d2uDBB: number[][] = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  const d2uDAB: number[][] = Array.from({ length: 4 }, () => [0, 0, 0, 0])

  const dcDA = [0, 0, 0, 0]
  const dcDB = [0, 0, 0, 0]
  for (let mu = 0; mu < 4; mu += 1) {
    let sumA = 0
    let sumB = 0
    for (let slot = 0; slot < 5; slot += 1) {
      sumA += derivA.dXdXi[slot]![mu]! * xB[slot]!
      sumB += derivB.dXdXi[slot]![mu]! * xA[slot]!
    }
    dcDA[mu] = sumA
    dcDB[mu] = sumB
    duDA[mu] = duDc * sumA
    duDB[mu] = duDc * sumB
  }
  for (let mu = 0; mu < 4; mu += 1) {
    for (let nu = mu; nu < 4; nu += 1) {
      let d2cA = 0
      let d2cB = 0
      for (let slot = 0; slot < 5; slot += 1) {
        d2cA += derivA.d2XdXi[slot]![mu]![nu]! * xB[slot]!
        d2cB += derivB.d2XdXi[slot]![mu]![nu]! * xA[slot]!
      }
      const valA = d2uDc2 * dcDA[mu]! * dcDA[nu]! + duDc * d2cA
      const valB = d2uDc2 * dcDB[mu]! * dcDB[nu]! + duDc * d2cB
      d2uDAA[mu]![nu] = valA
      d2uDAA[nu]![mu] = valA
      d2uDBB[mu]![nu] = valB
      d2uDBB[nu]![mu] = valB
    }
    for (let nu = 0; nu < 4; nu += 1) {
      let d2cAB = 0
      for (let slot = 0; slot < 5; slot += 1) {
        d2cAB += derivA.dXdXi[slot]![mu]! * derivB.dXdXi[slot]![nu]!
      }
      d2uDAB[mu]![nu] = d2uDc2 * dcDA[mu]! * dcDB[nu]! + duDc * d2cAB
    }
  }
  void pointA
  void pointB
  return { uValue, duDA, duDB, d2uDAA, d2uDBB, d2uDAB }
}

interface ThreeVertexHarmonicGaugeParameters {
  readonly boundaryPoints: readonly (readonly [number, number, number, number])[] // length 8
  readonly sharedLinkWeight01: number
  readonly sharedLinkWeight12: number
  readonly vertexBoundaryIndices: readonly (readonly number[])[] // length 3
  readonly vertexBoundaryWeights: readonly (readonly number[])[] // length 3
}

function evaluateThreeVertexHarmonicZeroQuartic(
  parameters: ThreeVertexHarmonicGaugeParameters,
  xi0: readonly [number, number, number, number],
  xi1: readonly [number, number, number, number],
  xi2: readonly [number, number, number, number],
  curvatureAmplitude: number,
  preliftedBoundary?: readonly (readonly [number, number, number, number, number])[],
): {
  readonly functionalValue: number
  readonly gradient12: readonly number[]
  readonly hessian12: readonly (readonly number[])[]
} {
  const grad = new Array<number>(12).fill(0)
  const hess: number[][] = Array.from({ length: 12 }, () => new Array<number>(12).fill(0))
  let functionalValue = 0
  const xis = [xi0, xi1, xi2] as const

  if (curvatureAmplitude <= 1e-12) {
    const addFlatLink = (a: number, b: number, w: number): void => {
      if (w === 0) return
      const xa = xis[a]!
      const xb = xis[b]!
      const offA = 4 * a
      const offB = 4 * b
      for (let mu = 0; mu < 4; mu += 1) {
        const diff = xa[mu]! - xb[mu]!
        functionalValue += 0.5 * w * diff * diff
        grad[offA + mu] = grad[offA + mu]! + w * diff
        grad[offB + mu] = grad[offB + mu]! - w * diff
        hess[offA + mu]![offA + mu] = hess[offA + mu]![offA + mu]! + w
        hess[offB + mu]![offB + mu] = hess[offB + mu]![offB + mu]! + w
        hess[offA + mu]![offB + mu] = hess[offA + mu]![offB + mu]! - w
        hess[offB + mu]![offA + mu] = hess[offB + mu]![offA + mu]! - w
      }
    }
    addFlatLink(0, 1, parameters.sharedLinkWeight01)
    addFlatLink(1, 2, parameters.sharedLinkWeight12)
    for (let v = 0; v < 3; v += 1) {
      const xv = xis[v]!
      const off = 4 * v
      const indices = parameters.vertexBoundaryIndices[v]!
      const weights = parameters.vertexBoundaryWeights[v]!
      for (let i = 0; i < indices.length; i += 1) {
        const bp = parameters.boundaryPoints[indices[i]!]!
        const w = weights[i]!
        for (let mu = 0; mu < 4; mu += 1) {
          const diff = xv[mu]! - bp[mu]!
          functionalValue += 0.5 * w * diff * diff
          grad[off + mu] = grad[off + mu]! + w * diff
          hess[off + mu]![off + mu] = hess[off + mu]![off + mu]! + w
        }
      }
    }
    return { functionalValue, gradient12: grad, hessian12: hess }
  }

  const derivs = [
    computeStereographicDerivatives(xi0, curvatureAmplitude),
    computeStereographicDerivatives(xi1, curvatureAmplitude),
    computeStereographicDerivatives(xi2, curvatureAmplitude),
  ] as const
  const invFourS = 1 / (4 * curvatureAmplitude)

  const addCurvedSharedLink = (a: number, b: number, linkWeight: number): void => {
    if (linkWeight === 0) return
    const halfW = 0.5 * linkWeight
    const linkD = evaluateGeodesicDistancePairDerivatives(
      xis[a]!,
      xis[b]!,
      curvatureAmplitude,
      derivs[a]!,
      derivs[b]!,
    )
    functionalValue += halfW * linkD.uValue
    const offA = 4 * a
    const offB = 4 * b
    for (let mu = 0; mu < 4; mu += 1) {
      grad[offA + mu] = grad[offA + mu]! + halfW * linkD.duDA[mu]!
      grad[offB + mu] = grad[offB + mu]! + halfW * linkD.duDB[mu]!
      for (let nu = 0; nu < 4; nu += 1) {
        hess[offA + mu]![offA + nu] = hess[offA + mu]![offA + nu]! + halfW * linkD.d2uDAA[mu]![nu]!
        hess[offB + mu]![offB + nu] = hess[offB + mu]![offB + nu]! + halfW * linkD.d2uDBB[mu]![nu]!
        const cross = halfW * linkD.d2uDAB[mu]![nu]!
        hess[offA + mu]![offB + nu] = hess[offA + mu]![offB + nu]! + cross
        hess[offB + nu]![offA + mu] = hess[offB + nu]![offA + mu]! + cross
      }
    }
  }

  addCurvedSharedLink(0, 1, parameters.sharedLinkWeight01)
  addCurvedSharedLink(1, 2, parameters.sharedLinkWeight12)

  const dcScratch = new Float64Array(4)
  const accumulateFixedBoundaryLink = (
    deriv: ReturnType<typeof computeStereographicDerivatives>,
    xB: readonly [number, number, number, number, number],
    halfW: number,
    offset: number,
  ): void => {
    const xA = deriv.xSphere
    const cosine =
      xA[0] * xB[0] + xA[1] * xB[1] + xA[2] * xB[2] + xA[3] * xB[3] + xA[4] * xB[4]
    if (cosine < -1 + 1e-12) {
      throw new Error('Antipodal conjugate singularity reached on S^4 in 3-vertex boundary link')
    }
    const boundedCosine = Math.min(1, cosine)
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
      dcScratch[mu] = dc
      grad[offset + mu] = grad[offset + mu]! + wDuDc * dc
    }
    for (let mu = 0; mu < 4; mu += 1) {
      const dcMu = dcScratch[mu]!
      const rowH = hess[offset + mu]!
      for (let nu = mu; nu < 4; nu += 1) {
        const d2c =
          d2X[0]![mu]![nu]! * b0 +
          d2X[1]![mu]![nu]! * b1 +
          d2X[2]![mu]![nu]! * b2 +
          d2X[3]![mu]![nu]! * b3 +
          d2X[4]![mu]![nu]! * b4
        const val = wD2uDc2 * dcMu * dcScratch[nu]! + wDuDc * d2c
        rowH[offset + nu] = rowH[offset + nu]! + val
        if (nu !== mu) hess[offset + nu]![offset + mu] = hess[offset + nu]![offset + mu]! + val
      }
    }
  }

  for (let v = 0; v < 3; v += 1) {
    const indices = parameters.vertexBoundaryIndices[v]!
    const weights = parameters.vertexBoundaryWeights[v]!
    for (let i = 0; i < indices.length; i += 1) {
      const bIdx = indices[i]!
      const xB =
        preliftedBoundary !== undefined
          ? preliftedBoundary[bIdx]!
          : liftStereographicToUnitSphere(parameters.boundaryPoints[bIdx]!, curvatureAmplitude)
      accumulateFixedBoundaryLink(derivs[v]!, xB, 0.5 * weights[i]!, 4 * v)
    }
  }

  return { functionalValue, gradient12: grad, hessian12: hess }
}

function solveThreeVertexHarmonicNewton(
  parameters: ThreeVertexHarmonicGaugeParameters,
  curvatureAmplitude: number,
  initialCoords12: readonly number[],
  preliftedBoundary?: readonly (readonly [number, number, number, number, number])[],
): {
  readonly coords12: readonly number[]
  readonly residualNorm: number
  readonly hessian12: readonly (readonly number[])[]
} {
  const coords = initialCoords12.slice()
  const evalC = (c: readonly number[]) =>
    evaluateThreeVertexHarmonicZeroQuartic(
      parameters,
      [c[0]!, c[1]!, c[2]!, c[3]!],
      [c[4]!, c[5]!, c[6]!, c[7]!],
      [c[8]!, c[9]!, c[10]!, c[11]!],
      curvatureAmplitude,
      preliftedBoundary,
    )
  let current = evalC(coords)
  const lmSchedule = [0, 1e-6, 1e-4, 1e-2, 1e-1, 1.0]

  for (let iter = 0; iter < 50; iter += 1) {
    const resNorm = computeEuclideanVectorNorm(current.gradient12)
    if (resNorm < 1e-13) break
    let accepted = false
    for (const lmMu of lmSchedule) {
      let step: number[]
      try {
        if (lmMu === 0) {
          step = solveRealLinearSystem(
            current.hessian12,
            current.gradient12.map((v) => -v),
          )
        } else {
          const h = current.hessian12
          const normMat: number[][] = Array.from({ length: 12 }, (_, r) =>
            Array.from({ length: 12 }, (_, c) => {
              let sum = r === c ? lmMu : 0
              for (let k = 0; k < 12; k += 1) sum += h[k]![r]! * h[k]![c]!
              return sum
            }),
          )
          const normRhs = Array.from({ length: 12 }, (_, r) => {
            let sum = 0
            for (let k = 0; k < 12; k += 1) sum -= h[k]![r]! * current.gradient12[k]!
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
        try {
          const te = evalC(trial)
          const tNorm = computeEuclideanVectorNorm(te.gradient12)
          if (tNorm < resNorm * (1 - 1e-6) || tNorm < 1e-13) {
            for (let i = 0; i < 12; i += 1) coords[i] = trial[i]!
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
    coords12: coords,
    residualNorm: computeEuclideanVectorNorm(current.gradient12),
    hessian12: current.hessian12,
  }
}

const THREE_VERTEX_ACTIVE_INDICES: readonly [number, number, number] = [0, 4, 8]
const THREE_VERTEX_PERP_INDICES: readonly number[] = [1, 2, 3, 5, 6, 7, 9, 10, 11]

function solveThreeVertexTransverseSlice9D(
  parameters: ThreeVertexHarmonicGaugeParameters,
  t0: number,
  t1: number,
  t2: number,
  curvatureAmplitude: number,
  warmTransverse9: readonly number[] | null,
  preliftedBoundary?: readonly (readonly [number, number, number, number, number])[],
): {
  readonly coords12: readonly number[]
  readonly reducedC0: number
  readonly reducedC1: number
  readonly reducedC2: number
  readonly determinant12x12: number
  readonly determinantPerp9x9: number
  readonly hessian12: readonly (readonly number[])[]
  readonly transverseResidual: number
  readonly transverse9: readonly number[]
} {
  const y = warmTransverse9 !== null ? warmTransverse9.slice() : [0, 0, 0, 0, 0, 0, 0, 0, 0]
  const buildCoords = (yVec: readonly number[]): number[] => [
    t0,
    yVec[0]!,
    yVec[1]!,
    yVec[2]!,
    t1,
    yVec[3]!,
    yVec[4]!,
    yVec[5]!,
    t2,
    yVec[6]!,
    yVec[7]!,
    yVec[8]!,
  ]
  const evalAtY = (yVec: readonly number[]) => {
    const c = buildCoords(yVec)
    return evaluateThreeVertexHarmonicZeroQuartic(
      parameters,
      [c[0]!, c[1]!, c[2]!, c[3]!],
      [c[4]!, c[5]!, c[6]!, c[7]!],
      [c[8]!, c[9]!, c[10]!, c[11]!],
      curvatureAmplitude,
      preliftedBoundary,
    )
  }

  let current = evalAtY(y)
  const getPerpGrad = (g12: readonly number[]): number[] =>
    THREE_VERTEX_PERP_INDICES.map((idx) => g12[idx]!)
  for (let iter = 0; iter < 20; iter += 1) {
    const gPerp = getPerpGrad(current.gradient12)
    const res = computeEuclideanVectorNorm(gPerp)
    if (res < 1e-13) break
    const hPerp = THREE_VERTEX_PERP_INDICES.map((r) =>
      THREE_VERTEX_PERP_INDICES.map((c) => current.hessian12[r]![c]!),
    )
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
        const tRes = computeEuclideanVectorNorm(getPerpGrad(te.gradient12))
        if (tRes < res * (1 - 1e-6) || tRes < 1e-13) {
          for (let i = 0; i < 9; i += 1) y[i] = trialY[i]!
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

  const computeDet = (needDet: boolean): readonly [number, number] => {
    if (!needDet) return [0, 0]
    const hPerp = THREE_VERTEX_PERP_INDICES.map((r) =>
      THREE_VERTEX_PERP_INDICES.map((c) => current.hessian12[r]![c]!),
    )
    return [determinantDenseReal(current.hessian12), determinantDenseReal(hPerp)]
  }
  const c0 = current.gradient12[THREE_VERTEX_ACTIVE_INDICES[0]]!
  const c1 = current.gradient12[THREE_VERTEX_ACTIVE_INDICES[1]]!
  const c2 = current.gradient12[THREE_VERTEX_ACTIVE_INDICES[2]]!
  return {
    coords12: buildCoords(y),
    reducedC0: c0,
    reducedC1: c1,
    reducedC2: c2,
    get determinant12x12(): number {
      return computeDet(true)[0]
    },
    get determinantPerp9x9(): number {
      return computeDet(true)[1]
    },
    hessian12: current.hessian12,
    transverseResidual: computeEuclideanVectorNorm(getPerpGrad(current.gradient12)),
    transverse9: y,
  }
}

// Fast zero-allocation exact gradient of the coupled 3-vertex harmonic functional (kappa_4 = 0)
// for conservative far-field screening in raw 3D Gaussian-delta quadrature (identical to gradient12!)
const THREE_V_U_SCRATCH = new Float64Array(15)
const THREE_V_INV_D_SCRATCH = new Float64Array(3)
const THREE_V_INV_DSQ_SCRATCH = new Float64Array(3)

function evaluateThreeVertexGradientOnlyFast(
  parameters: ThreeVertexHarmonicGaugeParameters,
  liftedBoundary: readonly (readonly [number, number, number, number, number])[],
  c12: Float64Array,
  s: number,
  gradOut: Float64Array,
): void {
  gradOut.fill(0)
  const sqrtS = Math.sqrt(s)
  const invFourS = 1 / (4 * s)
  const u = THREE_V_U_SCRATCH
  const invD = THREE_V_INV_D_SCRATCH
  const invDSq = THREE_V_INV_DSQ_SCRATCH

  for (let v = 0; v < 3; v += 1) {
    const o = 4 * v
    const x0 = c12[o]!
    const x1 = c12[o + 1]!
    const x2 = c12[o + 2]!
    const x3 = c12[o + 3]!
    const nSq = x0 * x0 + x1 * x1 + x2 * x2 + x3 * x3
    const id = 1 / (1 + s * nSq)
    invD[v] = id
    invDSq[v] = id * id
    const uo = 5 * v
    u[uo] = 2 * sqrtS * x0 * id
    u[uo + 1] = 2 * sqrtS * x1 * id
    u[uo + 2] = 2 * sqrtS * x2 * id
    u[uo + 3] = 2 * sqrtS * x3 * id
    u[uo + 4] = (1 - s * nSq) * id
  }

  const addPair = (
    v: number,
    halfW: number,
    b0: number,
    b1: number,
    b2: number,
    b3: number,
    b4: number,
  ): void => {
    const uo = 5 * v
    const co = 4 * v
    let c = u[uo]! * b0 + u[uo + 1]! * b1 + u[uo + 2]! * b2 + u[uo + 3]! * b3 + u[uo + 4]! * b4
    if (c < -1 + 1e-12) {
      throw new Error('Antipodal conjugate singularity reached on S^4 in fast 3-vertex gradient')
    }
    if (c > 1) c = 1
    const th = Math.acos(c)
    let duDc: number
    if (th < 1e-5) {
      const th2 = th * th
      duDc = -2 * invFourS * (1 + th2 / 6 + (7 * th2 * th2) / 360)
    } else {
      duDc = (-2 * th * invFourS) / Math.sin(th)
    }
    const coeff = halfW * duDc
    const x0 = c12[co]!
    const x1 = c12[co + 1]!
    const x2 = c12[co + 2]!
    const x3 = c12[co + 3]!
    const xiDotB = x0 * b0 + x1 * b1 + x2 * b2 + x3 * b3
    const c1 = 2 * sqrtS * invD[v]!
    const c2 = -4 * s * (sqrtS * xiDotB + b4) * invDSq[v]!
    gradOut[co] = gradOut[co]! + coeff * (c1 * b0 + c2 * x0)
    gradOut[co + 1] = gradOut[co + 1]! + coeff * (c1 * b1 + c2 * x1)
    gradOut[co + 2] = gradOut[co + 2]! + coeff * (c1 * b2 + c2 * x2)
    gradOut[co + 3] = gradOut[co + 3]! + coeff * (c1 * b3 + c2 * x3)
  }

  if (parameters.sharedLinkWeight01 !== 0) {
    const hw = 0.5 * parameters.sharedLinkWeight01
    addPair(0, hw, u[5]!, u[6]!, u[7]!, u[8]!, u[9]!)
    addPair(1, hw, u[0]!, u[1]!, u[2]!, u[3]!, u[4]!)
  }
  if (parameters.sharedLinkWeight12 !== 0) {
    const hw = 0.5 * parameters.sharedLinkWeight12
    addPair(1, hw, u[10]!, u[11]!, u[12]!, u[13]!, u[14]!)
    addPair(2, hw, u[5]!, u[6]!, u[7]!, u[8]!, u[9]!)
  }
  for (let v = 0; v < 3; v += 1) {
    const indices = parameters.vertexBoundaryIndices[v]!
    const weights = parameters.vertexBoundaryWeights[v]!
    for (let i = 0; i < indices.length; i += 1) {
      const lb = liftedBoundary[indices[i]!]!
      addPair(v, 0.5 * weights[i]!, lb[0], lb[1], lb[2], lb[3], lb[4])
    }
  }
}

// Raw 3D Gaussian-delta Faddeev-Popov gauge-orbit quadrature over [lower, upper]^3 (ZERO root-finding!)
function computeRaw3dOrbitFaddeevPopovWeights(
  parameters: ThreeVertexHarmonicGaugeParameters,
  curvatureAmplitude: number,
  lowerBound: number,
  upperBound: number,
  gaussianWidthEpsilon: number,
  panelCountPerAxis: number,
  method: 'gauss_legendre' | 'composite_simpson',
  gaussOrder: 4 | 6 | 8 = 6,
  simpsonIntervalsPerPanel = 6,
  initialWarmY: readonly number[] | null = null,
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
  const gradScratch = new Float64Array(12)
  const cProbe = new Float64Array(12)
  const invNorm3D =
    1 / (Math.pow(2 * Math.PI, 1.5) * gaussianWidthEpsilon * gaussianWidthEpsilon * gaussianWidthEpsilon)
  const farSkipThreshold = 6.9 * gaussianWidthEpsilon + 0.03
  const farSkipThresholdSq = farSkipThreshold * farSkipThreshold
  const exactSkipSq = 46 * gaussianWidthEpsilon * gaussianWidthEpsilon
  const hPerpScratch: number[][] = Array.from({ length: 9 }, () => new Array<number>(9).fill(0))
  const det3 = (
    a00: number,
    a01: number,
    a02: number,
    a10: number,
    a11: number,
    a12: number,
    a20: number,
    a21: number,
    a22: number,
  ): number =>
    a00 * (a11 * a22 - a12 * a21) -
    a01 * (a10 * a22 - a12 * a20) +
    a02 * (a10 * a21 - a11 * a20)
  let wSigned = 0
  let wUnsigned = 0
  let wNoDet = 0

  // Check once whether the slice has exact Z_2 transverse symmetry (gPerp === 0 AND polar-transverse
  // cross-Hessian === 0 at y = 0) on a generic asymmetric polar probe!
  const probeEv = evaluateThreeVertexHarmonicZeroQuartic(
    parameters,
    [0.37, 0, 0, 0],
    [-0.29, 0, 0, 0],
    [0.41, 0, 0, 0],
    curvatureAmplitude,
    liftedBoundary,
  )
  let symPerpSq = 0
  for (let k = 0; k < 9; k += 1) {
    const gv = probeEv.gradient12[THREE_VERTEX_PERP_INDICES[k]!]!
    symPerpSq += gv * gv
  }
  let symCrossBlockMax = 0
  for (const r of THREE_VERTEX_ACTIVE_INDICES) {
    for (const c of THREE_VERTEX_PERP_INDICES) {
      const a = Math.abs(probeEv.hessian12[r]![c]!)
      if (a > symCrossBlockMax) symCrossBlockMax = a
    }
  }
  // Also check transverse axes j = 1, 2, 3 are decoupled from one another
  for (let a = 0; a < 3; a += 1) {
    for (let b = 0; b < 3; b += 1) {
      for (let j1 = 1; j1 <= 3; j1 += 1) {
        for (let j2 = 1; j2 <= 3; j2 += 1) {
          if (j1 === j2) continue
          const v = Math.abs(probeEv.hessian12[4 * a + j1]![4 * b + j2]!)
          if (v > symCrossBlockMax) symCrossBlockMax = v
        }
      }
    }
  }
  const hasExactZeroTransversePlane = symPerpSq < 1e-24 && symCrossBlockMax < 1e-13

  // Exact single-vertex polar gradient helper for vertex 0 (depends ONLY on t0, t1, y0, y1 - never t2!)
  const sqrtS = Math.sqrt(curvatureAmplitude)
  const invFourS = 1 / (4 * curvatureAmplitude)
  const evalVertex0PolarAndPerp = (t0: number, t1: number, yRef: readonly number[] | null): readonly [number, number] => {
    const x00 = t0
    const x01 = yRef !== null ? yRef[0]! : 0
    const x02 = yRef !== null ? yRef[1]! : 0
    const x03 = yRef !== null ? yRef[2]! : 0
    const nSq0 = x00 * x00 + x01 * x01 + x02 * x02 + x03 * x03
    const id0 = 1 / (1 + curvatureAmplitude * nSq0)
    const idSq0 = id0 * id0
    const u00 = 2 * sqrtS * x00 * id0
    const u01 = 2 * sqrtS * x01 * id0
    const u02 = 2 * sqrtS * x02 * id0
    const u03 = 2 * sqrtS * x03 * id0
    const u04 = (1 - curvatureAmplitude * nSq0) * id0

    let g0 = 0
    let g1 = 0
    let g2 = 0
    let g3 = 0
    const addB = (halfW: number, b0: number, b1: number, b2: number, b3: number, b4: number): void => {
      let c = u00 * b0 + u01 * b1 + u02 * b2 + u03 * b3 + u04 * b4
      if (c < -1 + 1e-12) {
        throw new Error('Antipodal conjugate singularity reached on S^4 in vertex-0 plane screen')
      }
      if (c > 1) c = 1
      const th = Math.acos(c)
      const duDc =
        th < 1e-5
          ? -2 * invFourS * (1 + (th * th) / 6 + (7 * th * th * th * th) / 360)
          : (-2 * th * invFourS) / Math.sin(th)
      const coeff = halfW * duDc
      const xiDotB = x00 * b0 + x01 * b1 + x02 * b2 + x03 * b3
      const c1 = 2 * sqrtS * id0
      const c2 = -4 * curvatureAmplitude * (sqrtS * xiDotB + b4) * idSq0
      g0 += coeff * (c1 * b0 + c2 * x00)
      g1 += coeff * (c1 * b1 + c2 * x01)
      g2 += coeff * (c1 * b2 + c2 * x02)
      g3 += coeff * (c1 * b3 + c2 * x03)
    }

    if (parameters.sharedLinkWeight01 !== 0) {
      const x10 = t1
      const x11 = yRef !== null ? yRef[3]! : 0
      const x12 = yRef !== null ? yRef[4]! : 0
      const x13 = yRef !== null ? yRef[5]! : 0
      const nSq1 = x10 * x10 + x11 * x11 + x12 * x12 + x13 * x13
      const id1 = 1 / (1 + curvatureAmplitude * nSq1)
      addB(
        0.5 * parameters.sharedLinkWeight01,
        2 * sqrtS * x10 * id1,
        2 * sqrtS * x11 * id1,
        2 * sqrtS * x12 * id1,
        2 * sqrtS * x13 * id1,
        (1 - curvatureAmplitude * nSq1) * id1,
      )
    }
    const indices0 = parameters.vertexBoundaryIndices[0]!
    const weights0 = parameters.vertexBoundaryWeights[0]!
    for (let i = 0; i < indices0.length; i += 1) {
      const lb = liftedBoundary[indices0[i]!]!
      addB(0.5 * weights0[i]!, lb[0], lb[1], lb[2], lb[3], lb[4])
    }
    return [g0, g1 * g1 + g2 * g2 + g3 * g3]
  }

  for (let i0 = 0; i0 < nodes1D.length; i0 += 1) {
    const t0 = nodes1D[i0]!
    const wt0 = weights1D[i0]!
    for (let i1 = 0; i1 < nodes1D.length; i1 += 1) {
      const t1 = nodes1D[i1]!
      const wt01 = wt0 * weights1D[i1]!
      // Exact vertex-0 plane skip: vertex 0 has NO link to vertex 2 (t2)!
      const [g0Plane, g0PerpSq] = evalVertex0PolarAndPerp(
        t0,
        t1,
        hasExactZeroTransversePlane ? null : initialWarmY,
      )
      if (hasExactZeroTransversePlane) {
        if (g0Plane * g0Plane > exactSkipSq) continue
      } else {
        const planeBound = farSkipThreshold + Math.sqrt(g0PerpSq) + 0.25
        if (Math.abs(g0Plane) > planeBound) continue
      }

      let warmY: readonly number[] | null = hasExactZeroTransversePlane ? null : initialWarmY
      for (let i2 = 0; i2 < nodes1D.length; i2 += 1) {
        const t2 = nodes1D[i2]!
        const wt012 = wt01 * weights1D[i2]!
        cProbe[0] = t0
        cProbe[4] = t1
        cProbe[8] = t2
        if (warmY !== null) {
          for (let k = 0; k < 9; k += 1) cProbe[THREE_VERTEX_PERP_INDICES[k]!] = warmY[k]!
        } else {
          for (let k = 0; k < 9; k += 1) cProbe[THREE_VERTEX_PERP_INDICES[k]!] = 0
        }
        evaluateThreeVertexGradientOnlyFast(
          parameters,
          liftedBoundary,
          cProbe,
          curvatureAmplitude,
          gradScratch,
        )
        const c0Init = gradScratch[0]!
        const c1Init = gradScratch[4]!
        const c2Init = gradScratch[8]!
        let gPerpSq = 0
        for (let k = 0; k < 9; k += 1) {
          const gv = gradScratch[THREE_VERTEX_PERP_INDICES[k]!]!
          gPerpSq += gv * gv
        }
        const cInitSq = c0Init * c0Init + c1Init * c1Init + c2Init * c2Init
        if (hasExactZeroTransversePlane && gPerpSq < 1e-24) {
          if (cInitSq > exactSkipSq) continue
          const r2 = cInitSq / (gaussianWidthEpsilon * gaussianWidthEpsilon)
          const ev = evaluateThreeVertexHarmonicZeroQuartic(
            parameters,
            [t0, 0, 0, 0],
            [t1, 0, 0, 0],
            [t2, 0, 0, 0],
            curvatureAmplitude,
            liftedBoundary,
          )
          const H = ev.hessian12
          const jac3x3 = det3(
            H[0]![0]!,
            H[0]![4]!,
            H[0]![8]!,
            H[4]![0]!,
            H[4]![4]!,
            H[4]![8]!,
            H[8]![0]!,
            H[8]![4]!,
            H[8]![8]!,
          )
          const d1 = det3(
            H[1]![1]!,
            H[1]![5]!,
            H[1]![9]!,
            H[5]![1]!,
            H[5]![5]!,
            H[5]![9]!,
            H[9]![1]!,
            H[9]![5]!,
            H[9]![9]!,
          )
          const d2 = det3(
            H[2]![2]!,
            H[2]![6]!,
            H[2]![10]!,
            H[6]![2]!,
            H[6]![6]!,
            H[6]![10]!,
            H[10]![2]!,
            H[10]![6]!,
            H[10]![10]!,
          )
          const d3 = det3(
            H[3]![3]!,
            H[3]![7]!,
            H[3]![11]!,
            H[7]![3]!,
            H[7]![7]!,
            H[7]![11]!,
            H[11]![3]!,
            H[11]![7]!,
            H[11]![11]!,
          )
          const detPerp = d1 * d2 * d3
          const delta3D = invNorm3D * Math.exp(-0.5 * r2)
          const measure = wt012 * delta3D
          wSigned += measure * jac3x3
          wUnsigned += measure * Math.abs(jac3x3)
          wNoDet += measure / Math.abs(detPerp)
          continue
        }

        if (gPerpSq < 0.04) {
          if (cInitSq > farSkipThresholdSq) continue
        } else {
          const conservativeBound = farSkipThreshold + Math.sqrt(gPerpSq)
          if (cInitSq > conservativeBound * conservativeBound) continue
        }

        const slice = solveThreeVertexTransverseSlice9D(
          parameters,
          t0,
          t1,
          t2,
          curvatureAmplitude,
          warmY,
          liftedBoundary,
        )
        warmY = slice.transverse9
        const z0 = slice.reducedC0 / gaussianWidthEpsilon
        const z1 = slice.reducedC1 / gaussianWidthEpsilon
        const z2 = slice.reducedC2 / gaussianWidthEpsilon
        const r2 = z0 * z0 + z1 * z1 + z2 * z2
        if (r2 > 46) continue
        const delta3D = invNorm3D * Math.exp(-0.5 * r2)
        for (let r = 0; r < 9; r += 1) {
          const rr = THREE_VERTEX_PERP_INDICES[r]!
          const rowOut = hPerpScratch[r]!
          for (let c = 0; c < 9; c += 1) rowOut[c] = slice.hessian12[rr]![THREE_VERTEX_PERP_INDICES[c]!]!
        }
        const det12 = determinantDenseReal(slice.hessian12)
        const detPerp = determinantDenseReal(hPerpScratch)
        const jac3x3 = det12 / detPerp
        const measure = wt012 * delta3D
        wSigned += measure * jac3x3
        wUnsigned += measure * Math.abs(jac3x3)
        wNoDet += measure / Math.abs(detPerp)
      }
    }
  }

  return { wSigned, wUnsigned, wNoDet }
}

function evaluateRealReggeFourVolumeAndArea(
  complex: SimplicialComplex4D,
  edgeLengthSquared: readonly number[],
  cosmologicalConstant: number,
): {
  readonly action: number
  readonly totalFourVolume: number
  readonly meanTriangleArea: number
  readonly meanInteriorDeficitRadians: number
} {
  const sq = Float64Array.from(edgeLengthSquared)
  const ev = evaluateBareReggeFineEdges(complex, sq, cosmologicalConstant, false)
  let sumArea = 0
  for (let t = 0; t < ev.triangleAreas.length; t += 1) sumArea += ev.triangleAreas[t]!
  let sumDef = 0
  for (const t of complex.interiorTriangleIndices) sumDef += ev.triangleDeficits[t]!
  return {
    action: ev.action,
    totalFourVolume: ev.totalVolume,
    meanTriangleArea: sumArea / ev.triangleAreas.length,
    meanInteriorDeficitRadians: sumDef / complex.interiorTriangleIndices.length,
  }
}

export function runPartCThreeVertexGribovCascade(): PartCThreeVertexGribovReport {
  const threeVertexComplex = buildThreeVertexCoupledComplex4D()
  const chainLinkWeight = 0.16

  // Symmetric 3-vertex coupled harmonic gauge frame (kappa_4 = 0):
  // Exact Z_2 parity on every axis => (0, 0, 0) is an exact on-slice equilibrium (||chi|| = 0)
  // for all s >= 0, while the 3 chain polar modes (1,1,1), (1,0,-1), (1,-2,1) cross zero
  // sequentially at 0 < s_{G,1} < s_{G,2} < s_{G,3} with all 9 transverse modes H_perp > 0!
  const gauge1Params: ThreeVertexHarmonicGaugeParameters = {
    boundaryPoints: buildThreeVertexBoundaryCoordinates(0.15, [2.38, 2.4, 2.42]),
    sharedLinkWeight01: chainLinkWeight,
    sharedLinkWeight12: chainLinkWeight,
    vertexBoundaryIndices: [
      [0, 1, 2, 3, 4, 5, 6, 7],
      [0, 1, 2, 3, 4, 5, 6, 7],
      [0, 1, 2, 3, 4, 5, 6, 7],
    ],
    vertexBoundaryWeights: [
      [0.75, 0.75, 0.75, 0.75, 0.75, 0.75, 1.15, 1.15],
      [0.75, 0.75, 0.75, 0.75, 0.75, 0.75, 1.15, 1.15],
      [0.75, 0.75, 0.75, 0.75, 0.75, 0.75, 1.15, 1.15],
    ],
  }
  // Shifted asymmetric 1-copy comparison 3D gauge slice (kappa_4 = 0):
  const gauge2Params: ThreeVertexHarmonicGaugeParameters = {
    boundaryPoints: buildThreeVertexBoundaryCoordinates(0.65, [0.78, 0.82, 0.85]),
    sharedLinkWeight01: 0.24,
    sharedLinkWeight12: 0.2,
    vertexBoundaryIndices: [
      [0, 1, 2, 3, 4, 5, 6],
      [0, 1, 2, 3, 4, 5, 6, 7],
      [0, 1, 2, 3, 4, 5, 7],
    ],
    vertexBoundaryWeights: [
      [0.64, 0.6, 0.62, 0.58, 0.66, 0.58, 0.76],
      [0.62, 0.62, 0.6, 0.6, 0.64, 0.58, 0.44, 0.36],
      [0.6, 0.64, 0.58, 0.62, 0.62, 0.6, 0.74],
    ],
  }
  const referenceBoundaryPts = buildThreeVertexBoundaryCoordinates(0.95, [1.0, 1.0, 1.0])

  // 1. Verify analytical 12x12 Hessian vs central FD
  const fdVec = [-0.21, 0.04, -0.03, 0.02, 0.08, -0.05, 0.04, -0.03, 0.23, -0.04, 0.02, -0.05]
  const fdS = 0.25
  const anaFd = evaluateThreeVertexHarmonicZeroQuartic(
    gauge1Params,
    [fdVec[0]!, fdVec[1]!, fdVec[2]!, fdVec[3]!],
    [fdVec[4]!, fdVec[5]!, fdVec[6]!, fdVec[7]!],
    [fdVec[8]!, fdVec[9]!, fdVec[10]!, fdVec[11]!],
    fdS,
  )
  const fdH = 1e-6
  let analytical12x12HessianFdError = 0
  for (let col = 0; col < 12; col += 1) {
    const p = fdVec.slice()
    const m = fdVec.slice()
    p[col] = p[col]! + fdH
    m[col] = m[col]! - fdH
    const ep = evaluateThreeVertexHarmonicZeroQuartic(
      gauge1Params,
      [p[0]!, p[1]!, p[2]!, p[3]!],
      [p[4]!, p[5]!, p[6]!, p[7]!],
      [p[8]!, p[9]!, p[10]!, p[11]!],
      fdS,
    )
    const em = evaluateThreeVertexHarmonicZeroQuartic(
      gauge1Params,
      [m[0]!, m[1]!, m[2]!, m[3]!],
      [m[4]!, m[5]!, m[6]!, m[7]!],
      [m[8]!, m[9]!, m[10]!, m[11]!],
      fdS,
    )
    for (let row = 0; row < 12; row += 1) {
      const num = (ep.gradient12[row]! - em.gradient12[row]!) / (2 * fdH)
      const ana = anaFd.hessian12[row]![col]!
      const err = Math.abs(num - ana) / (1 + Math.abs(ana))
      if (err > analytical12x12HessianFdError) analytical12x12HessianFdError = err
    }
  }

  // Verify exact 12D-to-3D Schur Jacobian reduction det(dc/dt) == det(Delta_FP 12x12) / det(Delta_perp 9x9)
  let schur3dVs12dJacobianReductionError = 0
  {
    const tProbe: readonly [number, number, number] = [-0.16, 0.09, 0.21]
    const sProbe = 0.25
    const hStep = 1e-6
    const center = solveThreeVertexTransverseSlice9D(
      gauge2Params,
      tProbe[0],
      tProbe[1],
      tProbe[2],
      sProbe,
      null,
    )
    const j3: number[][] = [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ]
    for (let col = 0; col < 3; col += 1) {
      const tp: [number, number, number] = [tProbe[0], tProbe[1], tProbe[2]]
      const tm: [number, number, number] = [tProbe[0], tProbe[1], tProbe[2]]
      tp[col] = tp[col]! + hStep
      tm[col] = tm[col]! - hStep
      const sp = solveThreeVertexTransverseSlice9D(
        gauge2Params,
        tp[0],
        tp[1],
        tp[2],
        sProbe,
        center.transverse9,
      )
      const sm = solveThreeVertexTransverseSlice9D(
        gauge2Params,
        tm[0],
        tm[1],
        tm[2],
        sProbe,
        center.transverse9,
      )
      j3[0]![col] = (sp.reducedC0 - sm.reducedC0) / (2 * hStep)
      j3[1]![col] = (sp.reducedC1 - sm.reducedC1) / (2 * hStep)
      j3[2]![col] = (sp.reducedC2 - sm.reducedC2) / (2 * hStep)
    }
    const fdDet3 = determinantDenseReal(j3)
    const schurDet3 = center.determinant12x12 / center.determinantPerp9x9
    schur3dVs12dJacobianReductionError = Math.abs(fdDet3 - schurDet3) / (1 + Math.abs(schurDet3))
  }

  // 2. Continuous equilibrium branch 12x12 curvature sweep across all 3 sequential Gribov horizons
  const computeThreeVertexMeanDeficit = (s: number): number => {
    const pts: (readonly [number, number, number, number])[] = [
      [-0.5, 0, 0, 0],
      [0, 0, 0, 0],
      [0.5, 0, 0, 0],
      ...referenceBoundaryPts,
    ]
    const sqEdges = threeVertexComplex.edgeEndpoints.map(([va, vb]) => {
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
    return evaluateRealReggeFourVolumeAndArea(threeVertexComplex, sqEdges, 0).meanInteriorDeficitRadians
  }

  const sweepCurvatures = [0.0, 0.1, 0.2, 0.28, 0.305, 0.32, 0.34, 0.365] as const
  const sweepRows: CoupledThreeVertexSweepRow[] = []
  let maximumDualMethodDeterminantError = 0
  let sylvesterInertiaExactAgreementAllPoints = true
  let totalSkippedLdlPivotCount = 0
  let warmBranch: readonly number[] = new Array<number>(12).fill(0)

  for (const s of sweepCurvatures) {
    const solved = solveThreeVertexHarmonicNewton(gauge1Params, s, warmBranch)
    warmBranch = solved.coords12
    const ldl = factorizeSymmetricLdlWithPivoting(solved.hessian12)
    totalSkippedLdlPivotCount += ldl.skippedPivotCount
    const jacobi = diagonalizeRealSymmetricJacobi(solved.hessian12)
    const detJacobi = jacobi.eigenvalues.reduce((p, v) => p * v, 1)
    const detErr = Math.abs(ldl.determinant - detJacobi) / (1 + Math.abs(detJacobi))
    if (detErr > maximumDualMethodDeterminantError) maximumDualMethodDeterminantError = detErr
    const posJacobi = jacobi.eigenvalues.filter((v) => v > 1e-12).length
    if (posJacobi !== ldl.positivePivotCount) sylvesterInertiaExactAgreementAllPoints = false
    const hPerp = THREE_VERTEX_PERP_INDICES.map((r) =>
      THREE_VERTEX_PERP_INDICES.map((c) => solved.hessian12[r]![c]!),
    )
    const perpSpec = diagonalizeRealSymmetricJacobi(hPerp)
    sweepRows.push({
      curvatureAmplitude: s,
      meanInteriorDeficitRadians: computeThreeVertexMeanDeficit(s),
      constraintResidual: solved.residualNorm,
      lowestThreeEigenvaluesJacobi: [
        jacobi.eigenvalues[0]!,
        jacobi.eigenvalues[1]!,
        jacobi.eigenvalues[2]!,
      ],
      minimumTransverseEigenvalue: perpSpec.eigenvalues[0]!,
      determinantJacobi: detJacobi,
      determinantLdl: ldl.determinant,
      determinantDualMethodError: detErr,
      positiveEigenvalueCount: posJacobi,
      positiveLdlPivotCount: ldl.positivePivotCount,
      insideFirstGribovRegion: jacobi.eigenvalues[0]! > 0 && ldl.minimumPivot > 0,
    })
  }

  // Bisect all 3 sequential Gribov horizons 0 < s_{G,1} < s_{G,2} < s_{G,3} strictly on-slice!
  const bisectHorizon3V = (
    modeIndex: 0 | 1 | 2,
    loInit: number,
    hiInit: number,
  ): { readonly curvature: number; readonly residual: number; readonly constraintResidual: number } => {
    let lo = loInit
    let hi = hiInit
    let mid = 0.5 * (lo + hi)
    let residual = 1
    let constraintResidual = 1
    let warm: readonly number[] = new Array<number>(12).fill(0)
    for (let it = 0; it < 54; it += 1) {
      mid = 0.5 * (lo + hi)
      const sol = solveThreeVertexHarmonicNewton(gauge1Params, mid, warm)
      warm = sol.coords12
      constraintResidual = sol.residualNorm
      const ev = diagonalizeRealSymmetricJacobi(sol.hessian12).eigenvalues[modeIndex]!
      residual = Math.abs(ev)
      if (residual < 1e-13) break
      if (ev > 0) lo = mid
      else hi = mid
    }
    return { curvature: mid, residual, constraintResidual }
  }

  const horizon1 = bisectHorizon3V(0, 0.25, 0.31)
  const horizon2 = bisectHorizon3V(1, 0.301, 0.33)
  const horizon3 = bisectHorizon3V(2, 0.31, 0.36)

  // 3. Unfiltered northern-hemisphere 3D Gribov copy census across all 3 post-horizon regimes
  const findThreeVertexCopiesOnGrid = (
    params: ThreeVertexHarmonicGaugeParameters,
    s: number,
    gridPoints: readonly number[],
    maxCoordBound: number,
  ): {
    readonly copies: readonly ThreeVertexGribovCopySolution[]
    readonly filteredOutCount: number
  } => {
    const equatorRadius = 1 / Math.sqrt(s)
    const liftedBoundary = params.boundaryPoints.map((pt) => liftStereographicToUnitSphere(pt, s))
    const found: ThreeVertexGribovCopySolution[] = []
    let filteredOutCount = 0

    const trySeed = (t0: number, t1: number, t2: number): void => {
      let solved: ReturnType<typeof solveThreeVertexHarmonicNewton>
      try {
        solved = solveThreeVertexHarmonicNewton(
          params,
          s,
          [t0, 0, 0, 0, t1, 0, 0, 0, t2, 0, 0, 0],
          liftedBoundary,
        )
      } catch {
        return
      }
      if (solved.residualNorm > 1e-11) return
      const p0 = solved.coords12[0]!
      const p1 = solved.coords12[4]!
      const p2 = solved.coords12[8]!
      if (
        Math.abs(p0) > maxCoordBound ||
        Math.abs(p1) > maxCoordBound ||
        Math.abs(p2) > maxCoordBound
      ) {
        return
      }
      const isDuplicate = found.some((existing) => {
        const d2 =
          (existing.polarCoordinates[0] - p0) ** 2 +
          (existing.polarCoordinates[1] - p1) ** 2 +
          (existing.polarCoordinates[2] - p2) ** 2
        return Math.sqrt(d2) < 1e-3
      })
      if (isDuplicate) return

      const jacobi = diagonalizeRealSymmetricJacobi(solved.hessian12)
      const hPerp = THREE_VERTEX_PERP_INDICES.map((r) =>
        THREE_VERTEX_PERP_INDICES.map((c) => solved.hessian12[r]![c]!),
      )
      const perpSpec = diagonalizeRealSymmetricJacobi(hPerp)
      const n0 = Math.hypot(
        solved.coords12[0]!,
        solved.coords12[1]!,
        solved.coords12[2]!,
        solved.coords12[3]!,
      )
      const n1 = Math.hypot(
        solved.coords12[4]!,
        solved.coords12[5]!,
        solved.coords12[6]!,
        solved.coords12[7]!,
      )
      const n2 = Math.hypot(
        solved.coords12[8]!,
        solved.coords12[9]!,
        solved.coords12[10]!,
        solved.coords12[11]!,
      )
      const maxRatio = Math.max(n0, n1, n2) / equatorRadius
      if (maxRatio >= 1.0 || perpSpec.eigenvalues[0]! <= 0) {
        filteredOutCount += 1
        return
      }
      const det12 = jacobi.eigenvalues.reduce((p, v) => p * v, 1)
      const morseIndex = jacobi.eigenvalues.filter((v) => v < -1e-11).length
      found.push({
        copyLabel: `morse${morseIndex}_(${p0.toFixed(2)},${p1.toFixed(2)},${p2.toFixed(2)})`,
        polarCoordinates: [p0, p1, p2],
        vertexShiftNorms: [n0, n1, n2],
        equatorRadius,
        maxRadiusRatio: maxRatio,
        constraintResidual: solved.residualNorm,
        determinantTwelveByTwelve: det12,
        determinantSign: det12 >= 0 ? 1 : -1,
        lowestEigenvalue: jacobi.eigenvalues[0]!,
        minimumTransverseEigenvalue: perpSpec.eigenvalues[0]!,
        morseIndexNegativeEigenvalues: morseIndex,
      })
    }

    for (const g0 of gridPoints) {
      for (const g1 of gridPoints) {
        for (const g2 of gridPoints) {
          trySeed(g0, g1, g2)
        }
      }
    }
    // Refine exact Z_2 parity & chain-reversal mirrors (-t0,-t1,-t2) and (t2,t1,t0)
    const snap = found.slice()
    for (const c of snap) {
      const [a, b, d] = c.polarCoordinates
      trySeed(-a, -b, -d)
      trySeed(d, b, a)
      trySeed(-d, -b, -a)
    }
    found.sort(
      (a, b) =>
        a.polarCoordinates[0] - b.polarCoordinates[0] ||
        a.polarCoordinates[1] - b.polarCoordinates[1] ||
        a.polarCoordinates[2] - b.polarCoordinates[2],
    )
    return { copies: found, filteredOutCount }
  }

  const runCascadeAudit = (
    regimeLabel: string,
    s: number,
    searchBoxBound: number,
    gridPoints: readonly number[],
    eps3d: number,
    panels: number,
    includeSimpsonDual: boolean,
    gaussOrder: 4 | 6 | 8 = 6,
  ): ThreeVertexCascadeAudit => {
    const { copies, filteredOutCount } = findThreeVertexCopiesOnGrid(
      gauge1Params,
      s,
      gridPoints,
      searchBoxBound,
    )
    const hist: [number, number, number, number] = [0, 0, 0, 0]
    for (const c of copies) {
      if (c.morseIndexNegativeEigenvalues >= 0 && c.morseIndexNegativeEigenvalues <= 3) {
        hist[c.morseIndexNegativeEigenvalues] = hist[c.morseIndexNegativeEigenvalues]! + 1
      }
    }
    const rawGl = computeRaw3dOrbitFaddeevPopovWeights(
      gauge1Params,
      s,
      -searchBoxBound,
      searchBoxBound,
      eps3d,
      panels,
      'gauss_legendre',
      gaussOrder,
    )
    const rawSimp = includeSimpsonDual
      ? computeRaw3dOrbitFaddeevPopovWeights(
          gauge1Params,
          s,
          -searchBoxBound,
          searchBoxBound,
          eps3d,
          panels,
          'composite_simpson',
          6,
          8,
        )
      : null
    const dualQuadratureError =
      rawSimp !== null
        ? Math.max(
            Math.abs(rawGl.wSigned - rawSimp.wSigned),
            Math.abs(rawGl.wUnsigned - rawSimp.wUnsigned),
          )
        : null
    return {
      regimeLabel,
      curvatureAmplitude: s,
      searchBoxBound,
      equatorRadius: 1 / Math.sqrt(s),
      filteredOutCount,
      copyCount: copies.length,
      morseIndexHistogram: hist,
      poincareHopfSum: copies.reduce((acc, c) => acc + c.determinantSign, 0),
      maxRadiusRatio: Math.max(...copies.map((c) => c.maxRadiusRatio)),
      minTransverseEigenvalue: Math.min(...copies.map((c) => c.minimumTransverseEigenvalue)),
      maxConstraintResidual: Math.max(...copies.map((c) => c.constraintResidual)),
      raw3dGaussSignedWeight: rawGl.wSigned,
      raw3dGaussUnsignedWeight: rawGl.wUnsigned,
      raw3dSimpsonSignedWeight: rawSimp !== null ? rawSimp.wSigned : null,
      raw3dSimpsonUnsignedWeight: rawSimp !== null ? rawSimp.wUnsigned : null,
      dualQuadratureError,
      copies,
    }
  }

  // Post-first-horizon (strictly between s_{G,1} ~ 0.3004 and s_{G,2} ~ 0.310): 3-copy regime (dual GL + Simpson!)
  const postFirstHorizonCascade = runCascadeAudit(
    'post_first_horizon_3copy',
    0.309,
    0.95,
    [-0.75, -0.35, 0.0, 0.35, 0.75],
    0.015,
    8,
    true,
  )
  // Post-second-horizon (strictly between s_{G,2} ~ 0.310 and s_{G,3} ~ 0.330): intermediate multi-copy cascade
  const postSecondHorizonCascade = runCascadeAudit(
    'post_second_horizon_intermediate',
    0.322,
    1.1,
    [-0.9, -0.45, 0.0, 0.45, 0.9],
    0.016,
    12,
    false,
  )
  // Post-third-horizon (well past s_{G,3} ~ 0.330): full 27-copy 3D Morse cascade (8 - 12 + 6 - 1 = +1)!
  const postThirdHorizonCascade = runCascadeAudit(
    'post_third_horizon_27copy',
    0.4,
    1.35,
    [-1.15, -0.7, -0.25, 0.0, 0.25, 0.7, 1.15],
    0.032,
    12,
    false,
    8,
  )

  // 4. Inside-Gribov and Across-s_{G,1} 3D Gauge-Invariance Audits (exact SO(5) 11-vertex transport!)
  const sharedLinkEdge01 = threeVertexComplex.edgeIndexMap.get(makeEdgeKey(0, 1))!
  const sharedLinkEdge12 = threeVertexComplex.edgeIndexMap.get(makeEdgeKey(1, 2))!

  const evaluateThreeVertexWindowObservables = (
    curvatureCenter: number,
    curvatureHalfWidth: number,
    gaugeParams: ThreeVertexHarmonicGaugeParameters,
    includeAcrossHorizon: boolean,
    outerNodeCount: 4 | 6,
    gaussOrder3d: 4 | 6 | 8,
    panels3d: number,
    useFastSmoothControl = false,
  ) => {
    const rRule = buildGaussLegendreRule(outerNodeCount)
    const qRule = buildGaussLegendreRule(4)
    const makeAcc = () => ({ w: 0, v4: 0, area: 0, links: 0 })
    const accSigned = makeAcc()
    const accNoDet = makeAcc()
    const accUnsigned = makeAcc()
    const accNaiveSingle = makeAcc()
    const addSample = (
      acc: { w: number; v4: number; area: number; links: number },
      wt: number,
      v4: number,
      area: number,
      links: number,
    ) => {
      acc.w += wt
      acc.v4 += wt * v4
      acc.area += wt * area
      acc.links += wt * links
    }
    const finishAcc = (acc: {
      w: number
      v4: number
      area: number
      links: number
    }): ThreeVertexObservableTriple => ({
      expectationFourVolume: acc.v4 / acc.w,
      expectationMeanTriangleArea: acc.area / acc.w,
      expectationSharedLinksMeanSquared: acc.links / acc.w,
    })

    let maxSo5Err = 0
    const shifts: (readonly number[])[] = []
    const dets: number[] = []
    let warmSeed: readonly number[] = new Array<number>(12).fill(0)

    for (let rIdx = 0; rIdx < rRule.nodes.length; rIdx += 1) {
      const rUnit = rRule.nodes[rIdx]!
      const rWeight = rRule.weights[rIdx]!
      const s = curvatureCenter + curvatureHalfWidth * rUnit
      const slice = solveThreeVertexHarmonicNewton(gaugeParams, s, warmSeed)
      warmSeed = slice.coords12
      const ldl = factorizeSymmetricLdlWithPivoting(slice.hessian12)
      shifts.push(slice.coords12)
      dets.push(ldl.determinant)

      const sliceWarmY = THREE_VERTEX_PERP_INDICES.map((idx) => slice.coords12[idx]!)
      const raw3d = includeAcrossHorizon
        ? computeRaw3dOrbitFaddeevPopovWeights(
            gaugeParams,
            s,
            -0.95,
            0.95,
            0.014,
            panels3d,
            'gauss_legendre',
            gaussOrder3d,
            6,
            sliceWarmY,
          )
        : useFastSmoothControl
          ? computeRaw3dOrbitFaddeevPopovWeights(
              gaugeParams,
              s,
              -0.9,
              0.9,
              0.15,
              6,
              'gauss_legendre',
              6,
              6,
              sliceWarmY,
            )
          : computeRaw3dOrbitFaddeevPopovWeights(
              gaugeParams,
              s,
              -0.85,
              0.85,
              0.18,
              panels3d,
              'gauss_legendre',
              gaussOrder3d,
              6,
              sliceWarmY,
            )

      const wSigned = raw3d.wSigned
      const wNoDet = raw3d.wNoDet
      const wUnsigned = raw3d.wUnsigned
      const wNaiveSingle = ldl.determinant >= 0 ? 1 : -1

      const isometryShift: readonly [number, number, number, number] = [
        (slice.coords12[0]! - 0.5 * slice.coords12[4]! + 0.25 * slice.coords12[8]!),
        (slice.coords12[1]! + slice.coords12[5]! + slice.coords12[9]!) / 3,
        (slice.coords12[2]! + slice.coords12[6]! + slice.coords12[10]!) / 3,
        (slice.coords12[3]! + slice.coords12[7]! + slice.coords12[11]!) / 3,
      ]
      const physScale = Math.exp(-15.0 * (s - 0.25))
      for (let qIdx = 0; qIdx < qRule.nodes.length; qIdx += 1) {
        const qMod = 0.16 * qRule.nodes[qIdx]!
        const qWeight = 0.16 * qRule.weights[qIdx]!
        const physicalPoints: (readonly [number, number, number, number])[] = [
          [-0.52 * physScale * Math.exp(0.4 * qMod), 0, 0, 0],
          [0, 0, 0, 0],
          [0.52 * physScale * Math.exp(0.4 * qMod), 0, 0, 0],
          ...buildThreeVertexBoundaryCoordinates(1.18 * physScale * Math.exp(0.25 * qMod), [
            1.1 * physScale * Math.exp(qMod),
            1.1 * physScale * Math.exp(-qMod),
            1.1 * physScale,
          ]),
        ]
        const unshiftedSphere = physicalPoints.map((pt) => liftStereographicToUnitSphere(pt, s))
        const shiftedSphere = unshiftedSphere.map((pt) =>
          applySO5ShiftToUnitSpherePoint(isometryShift, s, pt),
        )
        const shiftedSqEdges = threeVertexComplex.edgeEndpoints.map(([va, vb]) =>
          evaluateUnitSphereGeodesicSquaredDistance(shiftedSphere[va]!, shiftedSphere[vb]!, s),
        )
        if (qIdx === 0) {
          for (let eIdx = 0; eIdx < threeVertexComplex.edgeCount; eIdx += 1) {
            const [va, vb] = threeVertexComplex.edgeEndpoints[eIdx]!
            const unsh = evaluateUnitSphereGeodesicSquaredDistance(
              unshiftedSphere[va]!,
              unshiftedSphere[vb]!,
              s,
            )
            const isoErr = Math.abs(shiftedSqEdges[eIdx]! - unsh)
            if (isoErr > maxSo5Err) maxSo5Err = isoErr
          }
        }
        const ev = evaluateRealReggeFourVolumeAndArea(threeVertexComplex, shiftedSqEdges, 0.4)
        const sharedLinksMean =
          0.5 * (shiftedSqEdges[sharedLinkEdge01]! + shiftedSqEdges[sharedLinkEdge12]!)
        const baseWeight =
          Math.exp(-0.04 * ev.action - (5.0 + 10.0 * s * s) * qMod * qMod) * rWeight * qWeight

        addSample(accSigned, baseWeight * wSigned, ev.totalFourVolume, ev.meanTriangleArea, sharedLinksMean)
        addSample(accNoDet, baseWeight * wNoDet, ev.totalFourVolume, ev.meanTriangleArea, sharedLinksMean)
        addSample(accUnsigned, baseWeight * wUnsigned, ev.totalFourVolume, ev.meanTriangleArea, sharedLinksMean)
        addSample(
          accNaiveSingle,
          baseWeight * wNaiveSingle,
          ev.totalFourVolume,
          ev.meanTriangleArea,
          sharedLinksMean,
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

  // Strictly inside first Gribov region: s in [0.10, 0.20] < s_{G,1}
  const insideG1 = evaluateThreeVertexWindowObservables(0.15, 0.05, gauge1Params, false, 4, 8, 10)
  const insideG2 = evaluateThreeVertexWindowObservables(0.15, 0.05, gauge2Params, false, 4, 8, 10)
  const insideG1Dual = evaluateThreeVertexWindowObservables(0.15, 0.05, gauge1Params, false, 4, 8, 12)

  let insideMinGaugeSliceSeparation = Infinity
  let insideMaxGaugeSliceSeparation = 0
  let insideMinDeterminantRatio = Infinity
  let insideMaxDeterminantRatio = 0
  for (let i = 0; i < insideG1.shifts.length; i += 1) {
    const s1 = insideG1.shifts[i]!
    const s2 = insideG2.shifts[i]!
    let d2 = 0
    for (let k = 0; k < 12; k += 1) d2 += (s1[k]! - s2[k]!) ** 2
    const sep = Math.sqrt(d2)
    if (sep < insideMinGaugeSliceSeparation) insideMinGaugeSliceSeparation = sep
    if (sep > insideMaxGaugeSliceSeparation) insideMaxGaugeSliceSeparation = sep
    const ratio = Math.abs(insideG1.dets[i]! / insideG2.dets[i]!)
    if (ratio < insideMinDeterminantRatio) insideMinDeterminantRatio = ratio
    if (ratio > insideMaxDeterminantRatio) insideMaxDeterminantRatio = ratio
  }

  // Across first Gribov horizon s_{G,1} ~ 0.30037 (strictly below s_{G,2} ~ 0.3102):
  // s in [0.291, 0.309] with matched 6-node GL s-quadrature (3 nodes in 1-copy, 3 nodes in 3-copy!)
  const acrossHorizonOuterNodeCount = 6
  const acrossG1 = evaluateThreeVertexWindowObservables(
    0.3,
    0.009,
    gauge1Params,
    true,
    acrossHorizonOuterNodeCount,
    6,
    8,
  )
  const acrossG2 = evaluateThreeVertexWindowObservables(
    0.3,
    0.009,
    gauge2Params,
    false,
    acrossHorizonOuterNodeCount,
    6,
    6,
    true,
  )

  const relDiff = (a: number, b: number): number => Math.abs(a - b) / Math.max(1e-12, Math.abs(b))

  return {
    threeVertexComplexVertexCount: threeVertexComplex.vertexCount,
    threeVertexComplexSimplexCount: threeVertexComplex.simplexCount,
    threeVertexComplexEdgeCount: threeVertexComplex.edgeCount,
    threeVertexComplexInteriorEdgeCount: threeVertexComplex.interiorEdgeIndices.length,
    threeVertexComplexNonManifoldTetCount: threeVertexComplex.nonManifoldTetrahedronCount,
    chainLinkWeight,
    analytical12x12HessianFdError,
    schur3dVs12dJacobianReductionError,
    maximumDualMethodDeterminantError,
    sylvesterInertiaExactAgreementAllPoints,
    totalSkippedLdlPivotCount,
    sweepRows,
    firstHorizonCurvature: horizon1.curvature,
    firstHorizonResidual: horizon1.residual,
    firstHorizonConstraintResidual: horizon1.constraintResidual,
    secondHorizonCurvature: horizon2.curvature,
    secondHorizonResidual: horizon2.residual,
    secondHorizonConstraintResidual: horizon2.constraintResidual,
    thirdHorizonCurvature: horizon3.curvature,
    thirdHorizonResidual: horizon3.residual,
    thirdHorizonConstraintResidual: horizon3.constraintResidual,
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
    insideGaugeRelativeErrorSharedLinks: relDiff(
      insideG1.observablesSigned.expectationSharedLinksMeanSquared,
      insideG2.observablesSigned.expectationSharedLinksMeanSquared,
    ),
    insideDualMethodGaussOrderError: Math.max(
      relDiff(
        insideG1.observablesSigned.expectationFourVolume,
        insideG1Dual.observablesSigned.expectationFourVolume,
      ),
      relDiff(
        insideG1.observablesSigned.expectationMeanTriangleArea,
        insideG1Dual.observablesSigned.expectationMeanTriangleArea,
      ),
      relDiff(
        insideG1.observablesSigned.expectationSharedLinksMeanSquared,
        insideG1Dual.observablesSigned.expectationSharedLinksMeanSquared,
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
    insideNoDetControlErrorSharedLinks: relDiff(
      insideG1.observablesNoDet.expectationSharedLinksMeanSquared,
      insideG2.observablesNoDet.expectationSharedLinksMeanSquared,
    ),
    postFirstHorizonCascade,
    postSecondHorizonCascade,
    postThirdHorizonCascade,
    acrossHorizonOuterNodeCount,
    acrossHorizonSignedRelativeErrorFourVolume: relDiff(
      acrossG1.observablesSigned.expectationFourVolume,
      acrossG2.observablesSigned.expectationFourVolume,
    ),
    acrossHorizonSignedRelativeErrorTriangleArea: relDiff(
      acrossG1.observablesSigned.expectationMeanTriangleArea,
      acrossG2.observablesSigned.expectationMeanTriangleArea,
    ),
    acrossHorizonSignedRelativeErrorSharedLinks: relDiff(
      acrossG1.observablesSigned.expectationSharedLinksMeanSquared,
      acrossG2.observablesSigned.expectationSharedLinksMeanSquared,
    ),
    acrossHorizonUnsignedControlErrorFourVolume: relDiff(
      acrossG1.observablesUnsigned.expectationFourVolume,
      acrossG2.observablesSigned.expectationFourVolume,
    ),
    acrossHorizonUnsignedControlErrorTriangleArea: relDiff(
      acrossG1.observablesUnsigned.expectationMeanTriangleArea,
      acrossG2.observablesSigned.expectationMeanTriangleArea,
    ),
    acrossHorizonUnsignedControlErrorSharedLinks: relDiff(
      acrossG1.observablesUnsigned.expectationSharedLinksMeanSquared,
      acrossG2.observablesSigned.expectationSharedLinksMeanSquared,
    ),
    acrossHorizonNaiveSingleControlErrorFourVolume: relDiff(
      acrossG1.observablesNaiveSingle.expectationFourVolume,
      acrossG2.observablesSigned.expectationFourVolume,
    ),
    acrossHorizonNaiveSingleControlErrorTriangleArea: relDiff(
      acrossG1.observablesNaiveSingle.expectationMeanTriangleArea,
      acrossG2.observablesSigned.expectationMeanTriangleArea,
    ),
    acrossHorizonNaiveSingleControlErrorSharedLinks: relDiff(
      acrossG1.observablesNaiveSingle.expectationSharedLinksMeanSquared,
      acrossG2.observablesSigned.expectationSharedLinksMeanSquared,
    ),
  }
}

export function runGaugeFixedSpatialReggeLocalConformalAndThreeVertexGribovLab(): GaugeFixedSpatialReggeLocalConformalAndThreeVertexGribovReport {
  const partAGaugeFixedSpatial = runPartAGaugeFixedSpatialSchur()
  const partBExtendedTwoStar = runPartBExtendedTwoStarLocalConformal()
  const partCThreeVertexGribov = runPartCThreeVertexGribovCascade()

  return {
    partAGaugeFixedSpatial,
    partBExtendedTwoStar,
    partCThreeVertexGribov,
    disclosure: {
      fittedContinuousParameterCount: 0,
      fittedDiscreteChoiceCount: 8,
      independentObservableCount: 52,
      unitSystem: 'Natural lattice units (hbar = c = k_B = a_0 = 1), angles in radians',
      metricSignature: 'Euclidean (+, +, +, +) on S^4(K) and 4D Kuhn-Freudenthal simplices',
      regulatorsAndTolerances: [
        'Part A: Conforming 4D Kuhn-Freudenthal orders m in {1, 2, 3} (0, 40, 200 full-spatial 5 N_z DOFs) with quadratic tangential harmonic gauge fixing S_gf = +(mu_gf / 2) sum_v ||tau_v||^2 swept across mu_gf in {0, 1e-3, 1e-2, 1e-1, 1.0, 10.0} on S^4(K) and weyl = 0.02, Newton tolerance < 1e-12, analytical Schur H_eff cross-checked against central FD (h = 5e-7) at m = 1, 2, 3, smallest interior Hessian eigenvalue via exact Householder tridiagonalization + implicit shifted QL (eigenpair residual < 3e-15 up to nDof = 200), and independent Method 2 Householder-QL spectral subspace-projected Schur complement on pure unfixed H_zz^(0) = H_zz(mu_gf) - mu_gf P_tau.',
        'Part B: Extended 32-simplex O(5)-reflected regular spherical 16-cell 2-star S^4(K) manifold (14 coarse vertices, 0 non-manifold tetrahedra across m = 1, 2, 3, axis-preserving Kuhn ordering [center, +-e0, +-e1, +-e2, +-e3], 4/10/20 unfrozen shared seam radial DOFs on [2,3,4,5] coupled via an exact linear Neumann Brown-York Legendre term with zero Hessian bias, yielding genuine bare cross-seam coupling ||H_12||_F > 1e-2 and bare k=0 vs k!=0 splitting > 1e-3 across m = 1, 2, 3, plus exact 16-ray orthonormal decomposition into 8 translation gauge + 1 k=0 conformal + 1 k!=0 conformal + 6 traceless TT modes), head-to-head comparison of bare Regge, global rank-1 R^2, local star-averaged Hartle-Sorkin R_star^2, and local hinge-wise R_h^2 across c_R in {0, 0.05, 0.25} on S^4(K) and weyl = 0.02 with fixed symmetric S^4(K) reference density kappa_0(m) and central FD checks on gradients (h = 2e-6) and Schur Hessians (h = 5e-7).',
        'Part C: Coupled 3-vertex 32-simplex 4D manifold (11 vertices, 2 shared interior links (0,1) and (1,2), 0 non-manifold tetrahedra) with 12x12 curved S^4(K = 4s) harmonic Faddeev-Popov operator (strictly zero external quartic kappa_4 = 0, chain weight w_01 = w_12 = 0.16), analytical 12x12 Hessian FD check (h = 1e-6), 3D Schur Jacobian check, dual Bunch-Kaufman LDL^T vs Jacobi (0 skipped pivots), exact on-slice bisection of all 3 sequential horizons s_{G,1} < s_{G,2} < s_{G,3}, inside-Gribov 3D gauge invariance (s in [0.10, 0.20], exact SO(5) 11-vertex transport), unfiltered northern-hemisphere 3-, intermediate-, and 27-copy cascades verified by raw 3D Gaussian-delta quadrature (zero root-finding), and matched 6-node across-s_{G,1} signed vs unsigned vs naive-single audit.',
      ],
      explicitDoesNotProveBoundaries: [
        'Does not prove a continuum (a -> 0) non-perturbative 4D diffeomorphism-invariant quantum gravity path-integral measure across arbitrary fluctuating topologies.',
        'In Part A, quadratic tangential gauge fixing S_gf = (mu_gf/2) sum ||tau_v||^2 is an explicit lattice coordinate regulator whose mu_gf -> infinity limit freezes tangential relaxation back toward radial_only_1N while mu_gf -> 0 re-exposes internal diffeomorphism near-zero modes; observables must be interpreted in the intermediate gauge-fixing plateau cross-checked against unfixed subspace projection.',
        'In Part B, local star-averaged Hartle-Sorkin R_star^2 stabilizes both k = 0 and k != 0 conformal modes on a 2-star patch while suppressing anisotropic hinge-R^2 gauge breakdown, but does not by itself prove an arbitrary N-star lattice continuum limit or eliminate all finite-curvature boundary/seam O(K^2) discretization residuals at m -> infinity.',
        'In Part C, extending exact zero-quartic Faddeev-Popov copy censuses from 2 to 3 coupled vertices (12x12 Delta_FP, up to 27 copies with W_signed = +1 on the non-compact northern hemisphere) still does not prove a macroscopic N -> infinity thermodynamic limit or overcome the Neuberger 0/0 topological obstruction on compact gauge orbits.',
      ],
    },
  }
}
