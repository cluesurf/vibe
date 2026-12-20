// =================================================================================================
// SO+(3, 1; Z) INTEGER LORENTZ BOOST RIGIDITY, INTERACTING D_4 TWO-BODY COVARIANCE,
// AND CONSTRUCTIVE 4D INTERACTING CAUSAL NET WITH S != 1
// =================================================================================================
//
// Strictly deterministic (zero pseudorandom generators, zero external dependencies, zero relative
// imports), strict TypeScript (--strict --noUncheckedIndexedAccess).
//
// Three quantitative investigations with explicit epistemic boundaries:
//
//   Part 1 (Exact SO+(3, 1; Z) Integer Lorentz Boost Tensor Rigidity and Foliation Dichotomy):
//     (1A) Exact BigInt verification of unimodular proper orthochronous integer Lorentz boosts
//          Lambda_1, Lambda_2, Lambda_3 in SO+(3, 1; Z) and the spatial octahedral group W(B_3)
//          (order 48, proper subgroup W+(B_3) of order 24): Lorentz metric preservation
//          Lambda^T eta Lambda = eta, determinant +1, orthochronous entry (Lambda)_{00} = 3 > 1,
//          rapidity arccosh(3) = 1.76275, boost speed 2*sqrt(2)/3 = 0.94281, exact D_{3,1} parity
//          preservation across all basis vectors, and infinite order via exact Chebyshev trace
//          recursion Tr(Lambda_1^n) = 2 + 2 T_n(3).
//     (1B) Exact rational (BigInt row-GCD normalized) Gaussian elimination over completely
//          symmetric Lorentz tensors of rank 1 (dimension 4), rank 2 (dimension 10), rank 3
//          (dimension 20), rank 4 (dimension 35), and rank 6 (dimension 84):
//            * Spatial W+(B_3) or W(B_3) ONLY (fixed-time-slice lattice negative control):
//              even-rank invariant dimensions are 2 (rank 2, permitting c_t != c_x light-speed
//              splitting), 4 (rank 4), and 7 (rank 6), with odd-rank dimensions 1 and 2.
//            * Spatial W+(B_3) or W(B_3) + JUST ONE exact integer boost Lambda_1 (and full
//              <W(B_3), Lambda_1, Lambda_2, Lambda_3>): invariant dimensions collapse identically
//              to 1 (rank 2: solely eta_{mu nu}), 1 (rank 4: solely eta_{(mu nu} eta_{rho sigma)}),
//              1 (rank 6: solely eta_{(mu nu} eta_{rho sigma} eta_{alpha beta)}), and 0 for odd
//              ranks 1 and 3, verified by exact BigInt multinomial comparison.
//     (1C) Finite-stencil vs infinite-boost foliation dichotomy: exact BigInt images of all 24
//          D_{3,1} nearest-neighbor vectors (||v||_E^2 = 2) under Lambda_1, Lambda_1^2, Lambda_1^3
//          spread exponentially in Euclidean norm while preserving Minkowski interval s^2 in {0, 2}
//          identically, contrasted with an explicit Bombelli-Henson-Sorkin hyperboloid shell census
//          on D_{3,1} across s^2 in {0, -2, -4, -6, -8, +2, +4} with exact Lambda_1 shell closure.
//
//   Part 2 (Interacting Two-Body Scattering, Bound-State Boost Covariance, and Relativistic
//           Binding Inertia on D_4 vs D_3, Z^3, and Z^4):
//     (2A) Exact deterministic relativistic Blankenbecler-Sugar / Bethe-Salpeter two-body eigenproblem
//          M(P) = D(P) - g w(P) w(P)^T with smooth finite-range covariant attraction on unit-covolume
//          Z^3 (cubic negative control), D_3, Z^4, and D_4, supporting both a genuine bound state
//          with 10% binding defect (M_bound = 2 m - E_bind) and continuous two-body scattering
//          states (cross-checked against dense matrix diagonalization and Levinson phase shift).
//     (2B) Boost velocity scan across v / c in {0, 0.1, 0.25, 0.4, 0.55, 0.70, 0.80} measuring:
//          (i) bound-state dispersion E_bound(P) vs relativistic sqrt(M_bound^2 + P^2) verifying
//          binding-energy inertia against the unbound inertial baseline sqrt((2 m)^2 + P^2),
//          (ii) directional speed anisotropy |c_bound(n_100) - c_bound(n_111)| (and 4D n_1000 vs
//          n_1110, plus exact D_4 W(F_4) Hadamard symmetry n_1000 = n_1111) across both momentum
//          and lattice-spacing refinement a in {1.0, 0.5, 0.25} proving D_4 O(a^4) suppression
//          versus cubic O(a^2) breaking, and
//          (iii) relative-coordinate Lorentz contraction Delta x_parallel(v) / Delta x_parallel(0)
//          vs sqrt(1 - v^2 / c^2) alongside transverse stability Delta x_perp(v) / Delta x_perp(0).
//
//   Part 3 (Constructive Interacting 4D Local Causal Net with S != 1, Type I vs Type III_1
//           Araki-Woods Ratio-Set Scaling, and 4D Rieffel-Warped BLS Continuum Benchmark):
//     (3A) Exact deterministic unitary interacting D_4-local quantum cellular automaton
//          U = U_int U_free (||U^dagger U - I|| < 1e-14) on an 8-site 4D D_4 graph (diameter 5,
//          degree-4 branching, genuine D_4 triangles, 256-dimensional full many-body Hilbert space):
//          strict-lightcone microcausality ||[A(x, t), B(y, 0)]|| < 1e-15 identically for every
//          spacelike pair d_graph(x, y) > 2 t (zero Lieb-Robinson tail), contrasting with nonzero
//          commutators inside the causal cone and a continuous-time Lieb-Robinson tail control.
//     (3B) Exact two-particle discrete Haag-Ruelle scattering matrix S(K) != 1 and discrete optical
//          theorem Im T(K) = -rho(K) |T(K)|^2 (< 1e-13) across K in (0, pi) for the exact same
//          interacting Margolus QCA U = U_int U_free, verified against exact unitarity, zero-coupling
//          control g = 0, and direct finite-ring Luescher phase shifts from the 95 x 95 unitary U.
//     (3C) Exact modular Hamiltonian spectrum and Araki-Woods ratio-set density across growing
//          self-consistent interacting D_4-projected Rindler wedges W_L (L = 4, 6, 8, 12, 16, 24, 32)
//          plus exact non-Gaussian interacting many-body XXZ/Thirring diagonalization (L = 2..5):
//          finite diamonds stay strictly Type I (finite Bekenstein entropy S_EE < infinity) while
//          as |d W_L| -> infinity the modular spectral gap shrinks toward 0 and the ratio set
//          r_infinity(W_L) fills [0, infinity) (contrasted against a Type III_lambda periodic control).
//     (3D) 4D continuum Rieffel-warped Buchholz-Lechner-Summers (BLS) benchmark: exact admissibility
//          Q(V_+) subset W_R, exact Poincare-wedge boost/rotation covariance, exact Fock-space
//          wedge-local commutativity [phi_Q(x), phi_{-Q}(y)] = 0 on W_R x W_L, and nontrivial
//          unitary momentum-dependent two-particle scattering S_Q(p_1, p_2) = exp(i p_1 . Q p_2) != 1,
//          explicitly separating discrete causal net closure and continuum wedge-local closure from
//          the remaining continuum double-cone intersection open problem.
// =================================================================================================

// =================================================================================================
// PUBLIC REPORT INTERFACES
// =================================================================================================

export interface IntegerBoostVerificationRow {
  readonly boostLabel: string
  readonly metricPreservedExact: boolean
  readonly determinantExact: string
  readonly orthochronousEntryExact: string
  readonly parityPreservedOnAllBasisVectors: boolean
  readonly rapidity: number
  readonly boostSpeedOverC: number
  readonly inverseIsIntegerExact: boolean
}

export interface BoostPowerTraceRow {
  readonly exponent: number
  readonly matrixTraceExact: string
  readonly chebyshevFormulaExact: string
  readonly exactMatch: boolean
  readonly floatingRelativeError: number
}

export interface SymmetricTensorRigidityRow {
  readonly tensorRank: number
  readonly symmetricSpaceDimension: number
  readonly properSpatialOctahedralDimension: number
  readonly fullSpatialOctahedralDimension: number
  readonly properSpatialPlusOneBoostDimension: number
  readonly fullSpatialPlusOneBoostDimension: number
  readonly fullSpatialPlusThreeBoostsDimension: number
  readonly matchesExactMinkowskiMetricPower: boolean
}

export interface StencilBoostImageRow {
  readonly boostPower: number
  readonly preservedMinkowskiIntervalCount: number
  readonly totalNearestVectors: number
  readonly minimumEuclideanNormSquared: string
  readonly maximumEuclideanNormSquared: string
  readonly distinctEuclideanNormSquaredCounts: string
}

export interface HyperboloidShellCensusRow {
  readonly minkowskiIntervalSquared: number
  readonly causalClass: 'null_future' | 'timelike_future' | 'spacelike'
  readonly countBoxCutoff4: number
  readonly countBoxCutoff6: number
  readonly countBoxCutoff8: number
  readonly countBoxCutoff10: number
  readonly innerBoxTestedCount: number
  readonly lambda1PreservedExactCount: number
}

export interface Part1IntegerBoostRigidityReport {
  readonly properSpatialGroupOrder: number
  readonly fullSpatialGroupOrder: number
  readonly spatialGroupPreservesMetricAndParity: boolean
  readonly boostVerifications: readonly IntegerBoostVerificationRow[]
  readonly boostPowerTraces: readonly BoostPowerTraceRow[]
  readonly tensorRigidityRows: readonly SymmetricTensorRigidityRow[]
  readonly stencilBoostImages: readonly StencilBoostImageRow[]
  readonly hyperboloidShellCensus: readonly HyperboloidShellCensusRow[]
}

export interface BoundStateBoostPoint {
  readonly latticeName: 'Z^3' | 'D_3' | 'Z^4' | 'D_4'
  readonly directionLabel: string
  readonly targetVelocityOverC: number
  readonly totalMomentum: number
  readonly boundEnergy: number
  readonly relativisticBoundPrediction: number
  readonly unboundInertialPrediction: number
  readonly relativeErrorVsBoundPrediction: number
  readonly relativeErrorVsUnboundPrediction: number
  readonly effectiveBoundSpeed: number
  readonly equalTimeContractionRatio: number
  readonly vertexContractionRatio: number
  readonly exactLorentzContraction: number
  readonly transverseWidthRatio: number
}

export interface BoundStateAnisotropyRow {
  readonly latticeName: 'Z^3' | 'D_3' | 'Z^4' | 'D_4'
  readonly directionPairLabel: string
  readonly targetVelocityOverC: number
  readonly totalMomentum: number
  readonly firstDirectionSpeed: number
  readonly secondDirectionSpeed: number
  readonly absoluteSpeedAnisotropy: number
}

export interface LatticeSpacingScalingRow {
  readonly latticeName: 'Z^3' | 'D_3' | 'Z^4' | 'D_4'
  readonly directionPairLabel: string
  readonly anisotropyAtSpacingOne: number
  readonly anisotropyAtSpacingHalf: number
  readonly anisotropyAtSpacingQuarter: number
  readonly fittedScalingExponent: number
  readonly suppressionOverZ3AtSpacingQuarter: number
}

export interface TwoBodyScatteringCheckRow {
  readonly latticeName: 'D_4' | 'Z^3'
  readonly relativeMomentum: number
  readonly centerOfMassEnergy: number
  readonly phaseShiftRadians: number
  readonly sMatrixModulusError: number
  readonly opticalTheoremResidual: number
}

export interface Part2InteractingTwoBodyCovarianceReport {
  readonly constituentMass: number
  readonly bindingEnergy: number
  readonly boundRestMass: number
  readonly unboundRestMass: number
  readonly formFactorScale: number
  readonly denseMatrixCrossCheckResidual: number
  readonly denseMatrixBoundStateCount: number
  readonly denseMatrixScatteringStateCount: number
  readonly d4HadamardDirectionMaxDifference: number
  readonly boostPoints: readonly BoundStateBoostPoint[]
  readonly anisotropyRows: readonly BoundStateAnisotropyRow[]
  readonly spacingScalingRows: readonly LatticeSpacingScalingRow[]
  readonly scatteringChecks: readonly TwoBodyScatteringCheckRow[]
}

export interface MicrocausalityDistanceRow {
  readonly evolutionStep: number
  readonly graphDistance: number
  readonly isSpacelike: boolean
  readonly pairCount: number
  readonly qcaMaximumCommutatorNorm: number
  readonly continuousTimeMaximumCommutatorNorm: number
}

export interface DiscreteHaagRuelleScatteringRow {
  readonly crystalMomentum: number
  readonly twoParticleQuasiEnergy: number
  readonly densityOfStates: number
  readonly phaseShiftInteracting: number
  readonly phaseShiftZeroCoupling: number
  readonly sMatrixModulusError: number
  readonly sMatrixDistanceFromIdentity: number
  readonly opticalTheoremResidual: number
}

export interface FiniteRingLuescherComparisonRow {
  readonly levelIndex: number
  readonly extractedMomentum: number
  readonly finiteRingPhaseShift: number
  readonly infiniteVolumePhaseShift: number
  readonly absolutePhaseDifference: number
}

export interface RindlerWedgeArakiWoodsRow {
  readonly wedgeLength: number
  readonly boundaryModeCount: number
  readonly entanglementEntropy: number
  readonly entropyPerBoundaryMode: number
  readonly smallestSingleModeModularEnergy: number
  readonly minimumModularSpectralGap: number
  readonly arakiWoodsMaximumLogGap: number
  readonly arakiWoodsBinCoverageFraction: number
  readonly typeIIILambdaControlMaximumLogGap: number
  readonly typeIIILambdaControlBinCoverage: number
}

export interface ExactManyBodyInteractingWedgeRow {
  readonly halfChainLength: number
  readonly totalSiteCount: number
  readonly sectorDimension: number
  readonly groundEnergy: number
  readonly entanglementEntropy: number
  readonly modularRankAboveThreshold: number
  readonly minimumModularLogGap: number
  readonly arakiWoodsMaximumLogGap: number
  readonly arakiWoodsBinCoverageFraction: number
}

export interface RieffelWarpedScatteringRow {
  readonly label: string
  readonly rapidityDifference: number
  readonly symplecticPairingValue: number
  readonly scatteringPhaseRadians: number
  readonly sMatrixModulusError: number
  readonly sMatrixDistanceFromIdentity: number
  readonly boostInvarianceError: number
}

export interface Part3Constructive4dCausalNetReport {
  readonly qcaSiteCount: number
  readonly qcaHilbertDimension: number
  readonly qcaGraphDiameter: number
  readonly qcaUnitarityError: number
  readonly qcaMaximumSpacelikeCommutator: number
  readonly qcaMinimumCausalConeCommutator: number
  readonly continuousTimeSpacelikeTailAtDistance5: number
  readonly microcausalityRows: readonly MicrocausalityDistanceRow[]
  readonly ringUnitarityError: number
  readonly haagRuelleCoupling: number
  readonly haagRuelleRows: readonly DiscreteHaagRuelleScatteringRow[]
  readonly maximumOpticalTheoremResidual: number
  readonly maximumZeroCouplingPhaseShift: number
  readonly luescherComparisonRows: readonly FiniteRingLuescherComparisonRow[]
  readonly maximumLuescherPhaseDiscrepancy: number
  readonly selfConsistentBareMass: number
  readonly selfConsistentInteractingMass: number
  readonly selfConsistentGapResidual: number
  readonly rindlerWedgeRows: readonly RindlerWedgeArakiWoodsRow[]
  readonly exactManyBodyRows: readonly ExactManyBodyInteractingWedgeRow[]
  readonly rieffelAntisymmetryError: number
  readonly rieffelAdmissibilityMinimumMargin: number
  readonly rieffelWedgeCovarianceMaxError: number
  readonly rieffelFockCreationCancellationError: number
  readonly rieffelSpacelikePauliJordanMax: number
  readonly rieffelTimelikePauliJordanSample: number
  readonly rieffelScatteringRows: readonly RieffelWarpedScatteringRow[]
}

export interface IntegerBoostRigidityAndInteracting4dCausalNetReport {
  readonly part1IntegerBoostRigidity: Part1IntegerBoostRigidityReport
  readonly part2InteractingTwoBodyCovariance: Part2InteractingTwoBodyCovarianceReport
  readonly part3Constructive4dCausalNet: Part3Constructive4dCausalNetReport
}

// =================================================================================================
// SECTION 0: DETERMINISTIC LINEAR ALGEBRA, QUADRATURE, AND EXACT BIGINT ARITHMETIC
// =================================================================================================

interface RealEigenDecomposition {
  readonly eigenvalues: Float64Array
  readonly eigenvectors: Float64Array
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

function buildStretchedPeriodicRule(pointCount: number, stretchStrength: number): QuadratureRule {
  const legendre = buildGaussLegendreRule(pointCount)
  const nodes = new Float64Array(pointCount)
  const weights = new Float64Array(pointCount)
  const sinhStrength = Math.sinh(stretchStrength)
  for (let index = 0; index < pointCount; index += 1) {
    const coordinate = legendre.nodes[index]!
    nodes[index] = (Math.PI * Math.sinh(stretchStrength * coordinate)) / sinhStrength
    weights[index] =
      legendre.weights[index]! *
      ((0.5 * stretchStrength * Math.cosh(stretchStrength * coordinate)) / sinhStrength)
  }
  return { nodes, weights }
}

function diagonalizeRealSymmetricMatrix(
  inputMatrix: Float64Array,
  dimension: number,
): RealEigenDecomposition {
  const working = new Float64Array(inputMatrix)
  const eigenvectors = new Float64Array(dimension * dimension)
  for (let index = 0; index < dimension; index += 1) {
    eigenvectors[index * dimension + index] = 1
  }
  if (dimension <= 1) {
    const single = new Float64Array(dimension)
    if (dimension === 1) {
      single[0] = working[0]!
    }
    return { eigenvalues: single, eigenvectors }
  }

  for (let sweepIndex = 0; sweepIndex < 160; sweepIndex += 1) {
    let maximumOffDiagonal = 0
    for (let rowIndex = 0; rowIndex < dimension; rowIndex += 1) {
      const rowOffset = rowIndex * dimension
      for (let columnIndex = rowIndex + 1; columnIndex < dimension; columnIndex += 1) {
        const magnitude = Math.abs(working[rowOffset + columnIndex]!)
        if (magnitude > maximumOffDiagonal) {
          maximumOffDiagonal = magnitude
        }
      }
    }
    if (maximumOffDiagonal < 1e-14) {
      break
    }
    const sweepThreshold = sweepIndex < 3 ? 0.15 * maximumOffDiagonal : 0

    for (let pivotFirst = 0; pivotFirst < dimension - 1; pivotFirst += 1) {
      const firstOffset = pivotFirst * dimension
      for (let pivotSecond = pivotFirst + 1; pivotSecond < dimension; pivotSecond += 1) {
        const offDiagonal = working[firstOffset + pivotSecond]!
        if (Math.abs(offDiagonal) <= Math.max(1e-16, sweepThreshold)) {
          continue
        }
        const secondOffset = pivotSecond * dimension
        const diagonalFirst = working[firstOffset + pivotFirst]!
        const diagonalSecond = working[secondOffset + pivotSecond]!
        const tau = (diagonalSecond - diagonalFirst) / (2 * offDiagonal)
        const tangent =
          tau >= 0
            ? 1 / (tau + Math.sqrt(1 + tau * tau))
            : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const cosine = 1 / Math.sqrt(1 + tangent * tangent)
        const sine = tangent * cosine

        working[firstOffset + pivotFirst] = diagonalFirst - tangent * offDiagonal
        working[secondOffset + pivotSecond] = diagonalSecond + tangent * offDiagonal
        working[firstOffset + pivotSecond] = 0
        working[secondOffset + pivotFirst] = 0

        for (let otherIndex = 0; otherIndex < dimension; otherIndex += 1) {
          if (otherIndex === pivotFirst || otherIndex === pivotSecond) {
            continue
          }
          const otherOffset = otherIndex * dimension
          const valueFirst = working[otherOffset + pivotFirst]!
          const valueSecond = working[otherOffset + pivotSecond]!
          const updatedFirst = cosine * valueFirst - sine * valueSecond
          const updatedSecond = sine * valueFirst + cosine * valueSecond
          working[otherOffset + pivotFirst] = updatedFirst
          working[firstOffset + otherIndex] = updatedFirst
          working[otherOffset + pivotSecond] = updatedSecond
          working[secondOffset + otherIndex] = updatedSecond
        }

        for (let rowIndex = 0; rowIndex < dimension; rowIndex += 1) {
          const rowOffset = rowIndex * dimension
          const basisFirst = eigenvectors[rowOffset + pivotFirst]!
          const basisSecond = eigenvectors[rowOffset + pivotSecond]!
          eigenvectors[rowOffset + pivotFirst] = cosine * basisFirst - sine * basisSecond
          eigenvectors[rowOffset + pivotSecond] = sine * basisFirst + cosine * basisSecond
        }
      }
    }
  }

  const order = Array.from({ length: dimension }, (_, index) => index).sort(
    (left, right) => working[left * dimension + left]! - working[right * dimension + right]!,
  )
  const eigenvalues = new Float64Array(dimension)
  const sortedVectors = new Float64Array(dimension * dimension)
  for (let columnIndex = 0; columnIndex < dimension; columnIndex += 1) {
    const sourceColumn = order[columnIndex]!
    eigenvalues[columnIndex] = working[sourceColumn * dimension + sourceColumn]!
    for (let rowIndex = 0; rowIndex < dimension; rowIndex += 1) {
      sortedVectors[rowIndex * dimension + columnIndex] =
        eigenvectors[rowIndex * dimension + sourceColumn]!
    }
  }
  return { eigenvalues, eigenvectors: sortedVectors }
}

function diagonalizeHermitianMatrix(
  inputReal: Float64Array,
  inputImaginary: Float64Array,
  dimension: number,
): {
  readonly eigenvalues: Float64Array
  readonly eigenvectorsReal: Float64Array
  readonly eigenvectorsImaginary: Float64Array
} {
  const workReal = new Float64Array(inputReal)
  const workImaginary = new Float64Array(inputImaginary)
  const vectorsReal = new Float64Array(dimension * dimension)
  const vectorsImaginary = new Float64Array(dimension * dimension)
  for (let index = 0; index < dimension; index += 1) {
    vectorsReal[index * dimension + index] = 1
  }
  if (dimension <= 1) {
    const single = new Float64Array(dimension)
    if (dimension === 1) {
      single[0] = workReal[0]!
    }
    return {
      eigenvalues: single,
      eigenvectorsReal: vectorsReal,
      eigenvectorsImaginary: vectorsImaginary,
    }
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
        if (magnitude > maximumOffDiagonal) {
          maximumOffDiagonal = magnitude
        }
      }
    }
    if (maximumOffDiagonal < 1e-14) {
      break
    }
    const sweepThreshold = sweepIndex < 3 ? 0.15 * maximumOffDiagonal : 0

    for (let pivotFirst = 0; pivotFirst < dimension - 1; pivotFirst += 1) {
      const firstOffset = pivotFirst * dimension
      for (let pivotSecond = pivotFirst + 1; pivotSecond < dimension; pivotSecond += 1) {
        const entryReal = workReal[firstOffset + pivotSecond]!
        const entryImaginary = workImaginary[firstOffset + pivotSecond]!
        const modulus = Math.hypot(entryReal, entryImaginary)
        if (modulus <= Math.max(1e-16, sweepThreshold)) {
          continue
        }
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
          if (otherIndex === pivotFirst || otherIndex === pivotSecond) {
            continue
          }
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

        for (let rowIndex = 0; rowIndex < dimension; rowIndex += 1) {
          const rowOffset = rowIndex * dimension
          const basisFirstReal = vectorsReal[rowOffset + pivotFirst]!
          const basisFirstImaginary = vectorsImaginary[rowOffset + pivotFirst]!
          const basisSecondReal = vectorsReal[rowOffset + pivotSecond]!
          const basisSecondImaginary = vectorsImaginary[rowOffset + pivotSecond]!

          vectorsReal[rowOffset + pivotFirst] =
            cosine * basisFirstReal -
            (scaledPhaseReal * basisSecondReal + scaledPhaseImaginary * basisSecondImaginary)
          vectorsImaginary[rowOffset + pivotFirst] =
            cosine * basisFirstImaginary -
            (scaledPhaseReal * basisSecondImaginary - scaledPhaseImaginary * basisSecondReal)
          vectorsReal[rowOffset + pivotSecond] =
            scaledPhaseReal * basisFirstReal -
            scaledPhaseImaginary * basisFirstImaginary +
            cosine * basisSecondReal
          vectorsImaginary[rowOffset + pivotSecond] =
            scaledPhaseReal * basisFirstImaginary +
            scaledPhaseImaginary * basisFirstReal +
            cosine * basisSecondImaginary
        }
      }
    }
  }

  const order = Array.from({ length: dimension }, (_, index) => index).sort(
    (left, right) => workReal[left * dimension + left]! - workReal[right * dimension + right]!,
  )
  const eigenvalues = new Float64Array(dimension)
  const sortedReal = new Float64Array(dimension * dimension)
  const sortedImaginary = new Float64Array(dimension * dimension)
  for (let columnIndex = 0; columnIndex < dimension; columnIndex += 1) {
    const sourceColumn = order[columnIndex]!
    eigenvalues[columnIndex] = workReal[sourceColumn * dimension + sourceColumn]!
    for (let rowIndex = 0; rowIndex < dimension; rowIndex += 1) {
      sortedReal[rowIndex * dimension + columnIndex] =
        vectorsReal[rowIndex * dimension + sourceColumn]!
      sortedImaginary[rowIndex * dimension + columnIndex] =
        vectorsImaginary[rowIndex * dimension + sourceColumn]!
    }
  }
  return {
    eigenvalues,
    eigenvectorsReal: sortedReal,
    eigenvectorsImaginary: sortedImaginary,
  }
}

function absoluteBigInt(value: bigint): bigint {
  return value < 0n ? -value : value
}

function greatestCommonDivisorBigInt(first: bigint, second: bigint): bigint {
  let left = absoluteBigInt(first)
  let right = absoluteBigInt(second)
  while (right !== 0n) {
    const remainder = left % right
    left = right
    right = remainder
  }
  return left
}

function normalizeIntegerRow(row: bigint[]): void {
  let commonDivisor = 0n
  for (let columnIndex = 0; columnIndex < row.length; columnIndex += 1) {
    const entry = row[columnIndex]!
    if (entry !== 0n) {
      commonDivisor =
        commonDivisor === 0n ? absoluteBigInt(entry) : greatestCommonDivisorBigInt(commonDivisor, entry)
      if (commonDivisor === 1n) {
        break
      }
    }
  }
  if (commonDivisor > 1n) {
    for (let columnIndex = 0; columnIndex < row.length; columnIndex += 1) {
      row[columnIndex] = row[columnIndex]! / commonDivisor
    }
  }
  for (let columnIndex = 0; columnIndex < row.length; columnIndex += 1) {
    const entry = row[columnIndex]!
    if (entry !== 0n) {
      if (entry < 0n) {
        for (let flipIndex = columnIndex; flipIndex < row.length; flipIndex += 1) {
          row[flipIndex] = -row[flipIndex]!
        }
      }
      break
    }
  }
}

// Exact integer-GCD reduced row echelon form returning exact rational nullspace basis vectors
// (each basis vector cleared of denominators to primitive integer form).
function computeExactNullspaceBasis(
  equationRows: readonly (readonly bigint[])[],
  columnCount: number,
): bigint[][] {
  const pivotRows = new Map<number, bigint[]>()

  for (let sourceRowIndex = 0; sourceRowIndex < equationRows.length; sourceRowIndex += 1) {
    const currentRow = Array.from(equationRows[sourceRowIndex]!)
    for (let columnIndex = 0; columnIndex < columnCount; columnIndex += 1) {
      const entry = currentRow[columnIndex]!
      if (entry === 0n) {
        continue
      }
      const existingPivotRow = pivotRows.get(columnIndex)
      if (existingPivotRow === undefined) {
        normalizeIntegerRow(currentRow)
        pivotRows.set(columnIndex, currentRow)
        break
      }
      const pivotValue = existingPivotRow[columnIndex]!
      const divisor = greatestCommonDivisorBigInt(entry, pivotValue)
      const scaleCurrent = pivotValue / divisor
      const scalePivot = entry / divisor
      for (let updateIndex = columnIndex; updateIndex < columnCount; updateIndex += 1) {
        currentRow[updateIndex] =
          currentRow[updateIndex]! * scaleCurrent - existingPivotRow[updateIndex]! * scalePivot
      }
      normalizeIntegerRow(currentRow)
    }
  }

  // Back-eliminate above pivots so each pivot row has zeros at all other pivot columns.
  const pivotColumns = Array.from(pivotRows.keys()).sort((left, right) => right - left)
  for (const pivotColumn of pivotColumns) {
    const lowerRow = pivotRows.get(pivotColumn)!
    const lowerPivot = lowerRow[pivotColumn]!
    for (const upperColumn of pivotColumns) {
      if (upperColumn >= pivotColumn) {
        continue
      }
      const upperRow = pivotRows.get(upperColumn)!
      const entry = upperRow[pivotColumn]!
      if (entry === 0n) {
        continue
      }
      const divisor = greatestCommonDivisorBigInt(entry, lowerPivot)
      const scaleUpper = lowerPivot / divisor
      const scaleLower = entry / divisor
      for (let columnIndex = upperColumn; columnIndex < columnCount; columnIndex += 1) {
        upperRow[columnIndex] =
          upperRow[columnIndex]! * scaleUpper - lowerRow[columnIndex]! * scaleLower
      }
      normalizeIntegerRow(upperRow)
    }
  }

  const pivotSet = new Set<number>(pivotRows.keys())
  const freeColumns: number[] = []
  for (let columnIndex = 0; columnIndex < columnCount; columnIndex += 1) {
    if (!pivotSet.has(columnIndex)) {
      freeColumns.push(columnIndex)
    }
  }

  const nullspaceBasis: bigint[][] = []
  for (const freeColumn of freeColumns) {
    // Find common multiple of all pivot denominators for this free column.
    let denominatorMultiple = 1n
    for (const [pivotColumn, pivotRow] of pivotRows.entries()) {
      const freeCoefficient = pivotRow[freeColumn]!
      if (freeCoefficient !== 0n) {
        const pivotEntry = pivotRow[pivotColumn]!
        const divisor = greatestCommonDivisorBigInt(denominatorMultiple, pivotEntry)
        denominatorMultiple = (denominatorMultiple / divisor) * absoluteBigInt(pivotEntry)
      }
    }
    const basisVector = new Array<bigint>(columnCount).fill(0n)
    basisVector[freeColumn] = denominatorMultiple
    for (const [pivotColumn, pivotRow] of pivotRows.entries()) {
      const freeCoefficient = pivotRow[freeColumn]!
      if (freeCoefficient !== 0n) {
        const pivotEntry = pivotRow[pivotColumn]!
        basisVector[pivotColumn] = -(freeCoefficient * (denominatorMultiple / pivotEntry))
      }
    }
    normalizeIntegerRow(basisVector)
    nullspaceBasis.push(basisVector)
  }

  return nullspaceBasis
}

// =================================================================================================
// SECTION 1: EXACT SO+(3, 1; Z) INTEGER BOOST RIGIDITY & HYPERBOLOID SHELL DICHOTOMY
// =================================================================================================

type IntegerMatrix4 = readonly [
  readonly [bigint, bigint, bigint, bigint],
  readonly [bigint, bigint, bigint, bigint],
  readonly [bigint, bigint, bigint, bigint],
  readonly [bigint, bigint, bigint, bigint],
]

type IntegerVector4 = readonly [bigint, bigint, bigint, bigint]

const MINKOWSKI_METRIC_DIAGONAL: readonly [bigint, bigint, bigint, bigint] = [-1n, 1n, 1n, 1n]

const IDENTITY_MATRIX_4: IntegerMatrix4 = [
  [1n, 0n, 0n, 0n],
  [0n, 1n, 0n, 0n],
  [0n, 0n, 1n, 0n],
  [0n, 0n, 0n, 1n],
]

const LAMBDA_BOOST_1: IntegerMatrix4 = [
  [3n, 2n, 2n, 0n],
  [2n, 2n, 1n, 0n],
  [2n, 1n, 2n, 0n],
  [0n, 0n, 0n, 1n],
]

const LAMBDA_BOOST_2: IntegerMatrix4 = [
  [3n, 0n, 2n, 2n],
  [0n, 1n, 0n, 0n],
  [2n, 0n, 2n, 1n],
  [2n, 0n, 1n, 2n],
]

const LAMBDA_BOOST_3: IntegerMatrix4 = [
  [3n, 2n, 0n, 2n],
  [2n, 2n, 0n, 1n],
  [0n, 0n, 1n, 0n],
  [2n, 1n, 0n, 2n],
]

const ROTATION_XY_90: IntegerMatrix4 = [
  [1n, 0n, 0n, 0n],
  [0n, 0n, -1n, 0n],
  [0n, 1n, 0n, 0n],
  [0n, 0n, 0n, 1n],
]

const ROTATION_YZ_90: IntegerMatrix4 = [
  [1n, 0n, 0n, 0n],
  [0n, 1n, 0n, 0n],
  [0n, 0n, 0n, -1n],
  [0n, 0n, 1n, 0n],
]

const SPATIAL_PARITY_INVERSION: IntegerMatrix4 = [
  [1n, 0n, 0n, 0n],
  [0n, -1n, 0n, 0n],
  [0n, 0n, -1n, 0n],
  [0n, 0n, 0n, -1n],
]

function multiplyIntegerMatrices4(left: IntegerMatrix4, right: IntegerMatrix4): IntegerMatrix4 {
  const rows: [bigint, bigint, bigint, bigint][] = []
  for (let rowIndex = 0; rowIndex < 4; rowIndex += 1) {
    const rowValues: [bigint, bigint, bigint, bigint] = [0n, 0n, 0n, 0n]
    for (let columnIndex = 0; columnIndex < 4; columnIndex += 1) {
      let total = 0n
      for (let innerIndex = 0; innerIndex < 4; innerIndex += 1) {
        total += left[rowIndex]![innerIndex]! * right[innerIndex]![columnIndex]!
      }
      rowValues[columnIndex] = total
    }
    rows.push(rowValues)
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!]
}

function applyIntegerMatrix4(matrix: IntegerMatrix4, vector: IntegerVector4): IntegerVector4 {
  return [
    matrix[0][0] * vector[0] +
      matrix[0][1] * vector[1] +
      matrix[0][2] * vector[2] +
      matrix[0][3] * vector[3],
    matrix[1][0] * vector[0] +
      matrix[1][1] * vector[1] +
      matrix[1][2] * vector[2] +
      matrix[1][3] * vector[3],
    matrix[2][0] * vector[0] +
      matrix[2][1] * vector[1] +
      matrix[2][2] * vector[2] +
      matrix[2][3] * vector[3],
    matrix[3][0] * vector[0] +
      matrix[3][1] * vector[1] +
      matrix[3][2] * vector[2] +
      matrix[3][3] * vector[3],
  ]
}

function determinantIntegerMatrix4(matrix: IntegerMatrix4): bigint {
  const entries = matrix.map((row) => Array.from(row))
  function det3(
    r0: number,
    r1: number,
    r2: number,
    c0: number,
    c1: number,
    c2: number,
  ): bigint {
    return (
      entries[r0]![c0]! *
        (entries[r1]![c1]! * entries[r2]![c2]! - entries[r1]![c2]! * entries[r2]![c1]!) -
      entries[r0]![c1]! *
        (entries[r1]![c0]! * entries[r2]![c2]! - entries[r1]![c2]! * entries[r2]![c0]!) +
      entries[r0]![c2]! *
        (entries[r1]![c0]! * entries[r2]![c1]! - entries[r1]![c1]! * entries[r2]![c0]!)
    )
  }
  return (
    entries[0]![0]! * det3(1, 2, 3, 1, 2, 3) -
    entries[0]![1]! * det3(1, 2, 3, 0, 2, 3) +
    entries[0]![2]! * det3(1, 2, 3, 0, 1, 3) -
    entries[0]![3]! * det3(1, 2, 3, 0, 1, 2)
  )
}

function preservesMinkowskiMetric(matrix: IntegerMatrix4): boolean {
  for (let firstColumn = 0; firstColumn < 4; firstColumn += 1) {
    for (let secondColumn = 0; secondColumn < 4; secondColumn += 1) {
      let innerProduct = 0n
      for (let rowIndex = 0; rowIndex < 4; rowIndex += 1) {
        innerProduct +=
          MINKOWSKI_METRIC_DIAGONAL[rowIndex]! *
          matrix[rowIndex]![firstColumn]! *
          matrix[rowIndex]![secondColumn]!
      }
      const expected = firstColumn === secondColumn ? MINKOWSKI_METRIC_DIAGONAL[firstColumn]! : 0n
      if (innerProduct !== expected) {
        return false
      }
    }
  }
  return true
}

function computeMinkowskiInverse(matrix: IntegerMatrix4): IntegerMatrix4 {
  const rows: [bigint, bigint, bigint, bigint][] = []
  for (let rowIndex = 0; rowIndex < 4; rowIndex += 1) {
    const rowValues: [bigint, bigint, bigint, bigint] = [0n, 0n, 0n, 0n]
    for (let columnIndex = 0; columnIndex < 4; columnIndex += 1) {
      rowValues[columnIndex] =
        MINKOWSKI_METRIC_DIAGONAL[rowIndex]! *
        matrix[columnIndex]![rowIndex]! *
        MINKOWSKI_METRIC_DIAGONAL[columnIndex]!
    }
    rows.push(rowValues)
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!]
}

function equalsIntegerMatrix4(left: IntegerMatrix4, right: IntegerMatrix4): boolean {
  for (let rowIndex = 0; rowIndex < 4; rowIndex += 1) {
    for (let columnIndex = 0; columnIndex < 4; columnIndex += 1) {
      if (left[rowIndex]![columnIndex]! !== right[rowIndex]![columnIndex]!) {
        return false
      }
    }
  }
  return true
}

function serializeIntegerMatrix4(matrix: IntegerMatrix4): string {
  return matrix.map((row) => row.map((entry) => entry.toString()).join(',')).join(';')
}

function generateFiniteMatrixGroup(generators: readonly IntegerMatrix4[]): IntegerMatrix4[] {
  const visited = new Map<string, IntegerMatrix4>()
  const queue: IntegerMatrix4[] = [IDENTITY_MATRIX_4]
  visited.set(serializeIntegerMatrix4(IDENTITY_MATRIX_4), IDENTITY_MATRIX_4)

  for (let queueIndex = 0; queueIndex < queue.length; queueIndex += 1) {
    const current = queue[queueIndex]!
    for (const generator of generators) {
      const product = multiplyIntegerMatrices4(generator, current)
      const key = serializeIntegerMatrix4(product)
      if (!visited.has(key)) {
        visited.set(key, product)
        queue.push(product)
      }
    }
  }
  return queue
}

function preservesD31ParityOnBasis(matrix: IntegerMatrix4): boolean {
  const basisVectors: readonly IntegerVector4[] = [
    [1n, 1n, 0n, 0n],
    [1n, 0n, 1n, 0n],
    [1n, 0n, 0n, 1n],
    [2n, 0n, 0n, 0n],
  ]
  for (const basisVector of basisVectors) {
    const image = applyIntegerMatrix4(matrix, basisVector)
    const paritySum = image[0] + image[1] + image[2] + image[3]
    if (((paritySum % 2n) + 2n) % 2n !== 0n) {
      return false
    }
  }
  return true
}

type MonomialExponents = readonly [number, number, number, number]

function buildMonomialBasis(degree: number): MonomialExponents[] {
  const basis: MonomialExponents[] = []
  for (let power0 = 0; power0 <= degree; power0 += 1) {
    for (let power1 = 0; power1 <= degree - power0; power1 += 1) {
      for (let power2 = 0; power2 <= degree - power0 - power1; power2 += 1) {
        const power3 = degree - power0 - power1 - power2
        basis.push([power0, power1, power2, power3])
      }
    }
  }
  return basis
}

function monomialKey(exponents: MonomialExponents): string {
  return `${exponents[0]},${exponents[1]},${exponents[2]},${exponents[3]}`
}

function multiplyPolynomialMaps(
  left: ReadonlyMap<string, bigint>,
  right: ReadonlyMap<string, bigint>,
): Map<string, bigint> {
  const result = new Map<string, bigint>()
  for (const [leftKey, leftCoefficient] of left.entries()) {
    const leftParts = leftKey.split(',').map((entry) => Number(entry))
    for (const [rightKey, rightCoefficient] of right.entries()) {
      const rightParts = rightKey.split(',').map((entry) => Number(entry))
      const combinedKey = `${leftParts[0]! + rightParts[0]!},${leftParts[1]! + rightParts[1]!},${leftParts[2]! + rightParts[2]!},${leftParts[3]! + rightParts[3]!}`
      const previous = result.get(combinedKey) ?? 0n
      const updated = previous + leftCoefficient * rightCoefficient
      if (updated === 0n) {
        result.delete(combinedKey)
      } else {
        result.set(combinedKey, updated)
      }
    }
  }
  return result
}

function buildSymmetricActionDifferenceRows(
  matrix: IntegerMatrix4,
  degree: number,
  monomials: readonly MonomialExponents[],
  indexByKey: ReadonlyMap<string, number>,
): bigint[][] {
  // Linear forms L_mu(x) = sum_nu matrix[mu][nu] * x_nu
  const linearForms: Map<string, bigint>[] = []
  for (let rowIndex = 0; rowIndex < 4; rowIndex += 1) {
    const formMap = new Map<string, bigint>()
    for (let columnIndex = 0; columnIndex < 4; columnIndex += 1) {
      const coefficient = matrix[rowIndex]![columnIndex]!
      if (coefficient !== 0n) {
        const exponents: [number, number, number, number] = [0, 0, 0, 0]
        exponents[columnIndex] = 1
        formMap.set(monomialKey(exponents), coefficient)
      }
    }
    linearForms.push(formMap)
  }

  // Precompute powers L_mu(x)^p for p = 0..degree
  const linearFormPowers: Map<string, bigint>[][] = []
  for (let axis = 0; axis < 4; axis += 1) {
    const powers: Map<string, bigint>[] = []
    const unitMap = new Map<string, bigint>([['0,0,0,0', 1n]])
    powers.push(unitMap)
    for (let exponent = 1; exponent <= degree; exponent += 1) {
      powers.push(multiplyPolynomialMaps(powers[exponent - 1]!, linearForms[axis]!))
    }
    linearFormPowers.push(powers)
  }

  const dimension = monomials.length
  const actionRows: bigint[][] = Array.from({ length: dimension }, () =>
    new Array<bigint>(dimension).fill(0n),
  )

  for (let columnIndex = 0; columnIndex < dimension; columnIndex += 1) {
    const exponents = monomials[columnIndex]!
    let expansion = linearFormPowers[0]![exponents[0]]!
    if (exponents[1] > 0) {
      expansion = multiplyPolynomialMaps(expansion, linearFormPowers[1]![exponents[1]]!)
    }
    if (exponents[2] > 0) {
      expansion = multiplyPolynomialMaps(expansion, linearFormPowers[2]![exponents[2]]!)
    }
    if (exponents[3] > 0) {
      expansion = multiplyPolynomialMaps(expansion, linearFormPowers[3]![exponents[3]]!)
    }
    for (const [targetKey, coefficient] of expansion.entries()) {
      const targetRow = indexByKey.get(targetKey)!
      actionRows[targetRow]![columnIndex] = actionRows[targetRow]![columnIndex]! + coefficient
    }
    actionRows[columnIndex]![columnIndex] = actionRows[columnIndex]![columnIndex]! - 1n
  }

  return actionRows.filter((row) => row.some((entry) => entry !== 0n))
}

function buildExpectedMinkowskiPowerVector(
  evenRank: number,
  monomials: readonly MonomialExponents[],
  indexByKey: ReadonlyMap<string, number>,
): bigint[] {
  const powerCount = evenRank / 2
  const quadraticForm = new Map<string, bigint>([
    ['2,0,0,0', -1n],
    ['0,2,0,0', 1n],
    ['0,0,2,0', 1n],
    ['0,0,0,2', 1n],
  ])
  let polynomial = new Map<string, bigint>([['0,0,0,0', 1n]])
  for (let step = 0; step < powerCount; step += 1) {
    polynomial = multiplyPolynomialMaps(polynomial, quadraticForm)
  }
  const vector = new Array<bigint>(monomials.length).fill(0n)
  for (const [key, coefficient] of polynomial.entries()) {
    vector[indexByKey.get(key)!] = coefficient
  }
  normalizeIntegerRow(vector)
  return vector
}

function vectorsEqualBigInt(left: readonly bigint[], right: readonly bigint[]): boolean {
  if (left.length !== right.length) {
    return false
  }
  for (let index = 0; index < left.length; index += 1) {
    if (left[index]! !== right[index]!) {
      return false
    }
  }
  return true
}

function minkowskiIntervalSquared(vector: IntegerVector4): bigint {
  return (
    -vector[0] * vector[0] +
    vector[1] * vector[1] +
    vector[2] * vector[2] +
    vector[3] * vector[3]
  )
}

function euclideanNormSquared(vector: IntegerVector4): bigint {
  return (
    vector[0] * vector[0] +
    vector[1] * vector[1] +
    vector[2] * vector[2] +
    vector[3] * vector[3]
  )
}

function runPart1IntegerBoostRigidity(): Part1IntegerBoostRigidityReport {
  const properSpatialGroup = generateFiniteMatrixGroup([ROTATION_XY_90, ROTATION_YZ_90])
  const fullSpatialGroup = generateFiniteMatrixGroup([
    ROTATION_XY_90,
    ROTATION_YZ_90,
    SPATIAL_PARITY_INVERSION,
  ])

  let spatialGroupPreservesMetricAndParity = true
  for (const element of fullSpatialGroup) {
    if (!preservesMinkowskiMetric(element) || !preservesD31ParityOnBasis(element)) {
      spatialGroupPreservesMetricAndParity = false
      break
    }
  }

  const boostSpecifications: readonly { readonly label: string; readonly matrix: IntegerMatrix4 }[] = [
    { label: 'Lambda_1 (x1-x2 diagonal boost)', matrix: LAMBDA_BOOST_1 },
    { label: 'Lambda_2 (x2-x3 diagonal boost)', matrix: LAMBDA_BOOST_2 },
    { label: 'Lambda_3 (x1-x3 diagonal boost)', matrix: LAMBDA_BOOST_3 },
  ]

  const boostVerifications: IntegerBoostVerificationRow[] = boostSpecifications.map((entry) => {
    const metricPreservedExact = preservesMinkowskiMetric(entry.matrix)
    const determinantValue = determinantIntegerMatrix4(entry.matrix)
    const orthochronousValue = entry.matrix[0][0]
    const parityPreserved = preservesD31ParityOnBasis(entry.matrix)
    const inverseCandidate = computeMinkowskiInverse(entry.matrix)
    const productLeft = multiplyIntegerMatrices4(inverseCandidate, entry.matrix)
    const inverseIsIntegerExact = equalsIntegerMatrix4(productLeft, IDENTITY_MATRIX_4)
    const gamma = Number(orthochronousValue)
    const rapidity = Math.acosh(gamma)
    const boostSpeedOverC = Math.sqrt(gamma * gamma - 1) / gamma
    return {
      boostLabel: entry.label,
      metricPreservedExact,
      determinantExact: determinantValue.toString(),
      orthochronousEntryExact: orthochronousValue.toString(),
      parityPreservedOnAllBasisVectors: parityPreserved,
      rapidity,
      boostSpeedOverC,
      inverseIsIntegerExact,
    }
  })

  // Exact Chebyshev trace proof of infinite order: Tr(Lambda_1^n) = 2 + 2 T_n(3)
  const boostPowerTraces: BoostPowerTraceRow[] = []
  let currentPower = IDENTITY_MATRIX_4
  let chebyshevPrevious = 1n
  let chebyshevCurrent = 3n
  const rapidityLambda1 = Math.acosh(3)
  for (let exponent = 0; exponent <= 8; exponent += 1) {
    const traceExact =
      currentPower[0][0] + currentPower[1][1] + currentPower[2][2] + currentPower[3][3]
    let chebyshevValue: bigint
    if (exponent === 0) {
      chebyshevValue = 1n
    } else if (exponent === 1) {
      chebyshevValue = 3n
    } else {
      const nextChebyshev = 6n * chebyshevCurrent - chebyshevPrevious
      chebyshevPrevious = chebyshevCurrent
      chebyshevCurrent = nextChebyshev
      chebyshevValue = chebyshevCurrent
    }
    const chebyshevFormula = 2n + 2n * chebyshevValue
    const floatingFormula = 2 + 2 * Math.cosh(exponent * rapidityLambda1)
    const floatingRelativeError =
      Math.abs(Number(traceExact) - floatingFormula) / Math.max(1, Number(traceExact))
    boostPowerTraces.push({
      exponent,
      matrixTraceExact: traceExact.toString(),
      chebyshevFormulaExact: chebyshevFormula.toString(),
      exactMatch: traceExact === chebyshevFormula,
      floatingRelativeError,
    })
    currentPower = multiplyIntegerMatrices4(currentPower, LAMBDA_BOOST_1)
  }

  // Exact rational Gaussian elimination over symmetric Lorentz tensors of ranks 1, 2, 3, 4, 6
  const tensorRanks = [1, 2, 3, 4, 6] as const
  const tensorRigidityRows: SymmetricTensorRigidityRow[] = []
  for (const rank of tensorRanks) {
    const monomials = buildMonomialBasis(rank)
    const indexByKey = new Map<string, number>()
    for (let index = 0; index < monomials.length; index += 1) {
      indexByKey.set(monomialKey(monomials[index]!), index)
    }
    const dimension = monomials.length

    const rowsRotationXY = buildSymmetricActionDifferenceRows(
      ROTATION_XY_90,
      rank,
      monomials,
      indexByKey,
    )
    const rowsRotationYZ = buildSymmetricActionDifferenceRows(
      ROTATION_YZ_90,
      rank,
      monomials,
      indexByKey,
    )
    const rowsParity = buildSymmetricActionDifferenceRows(
      SPATIAL_PARITY_INVERSION,
      rank,
      monomials,
      indexByKey,
    )
    const rowsBoost1 = buildSymmetricActionDifferenceRows(
      LAMBDA_BOOST_1,
      rank,
      monomials,
      indexByKey,
    )
    const rowsBoost2 = buildSymmetricActionDifferenceRows(
      LAMBDA_BOOST_2,
      rank,
      monomials,
      indexByKey,
    )
    const rowsBoost3 = buildSymmetricActionDifferenceRows(
      LAMBDA_BOOST_3,
      rank,
      monomials,
      indexByKey,
    )

    const properSpatialBasis = computeExactNullspaceBasis(
      [...rowsRotationXY, ...rowsRotationYZ],
      dimension,
    )
    const fullSpatialBasis = computeExactNullspaceBasis(
      [...rowsRotationXY, ...rowsRotationYZ, ...rowsParity],
      dimension,
    )
    const properPlusOneBoostBasis = computeExactNullspaceBasis(
      [...rowsRotationXY, ...rowsRotationYZ, ...rowsBoost1],
      dimension,
    )
    const fullPlusOneBoostBasis = computeExactNullspaceBasis(
      [...rowsRotationXY, ...rowsRotationYZ, ...rowsParity, ...rowsBoost1],
      dimension,
    )
    const fullPlusThreeBoostsBasis = computeExactNullspaceBasis(
      [...rowsRotationXY, ...rowsRotationYZ, ...rowsParity, ...rowsBoost1, ...rowsBoost2, ...rowsBoost3],
      dimension,
    )

    let matchesExactMinkowskiMetricPower = false
    if (rank % 2 === 1) {
      matchesExactMinkowskiMetricPower =
        properPlusOneBoostBasis.length === 0 &&
        fullPlusOneBoostBasis.length === 0 &&
        fullPlusThreeBoostsBasis.length === 0
    } else {
      const expectedVector = buildExpectedMinkowskiPowerVector(rank, monomials, indexByKey)
      matchesExactMinkowskiMetricPower =
        properPlusOneBoostBasis.length === 1 &&
        fullPlusOneBoostBasis.length === 1 &&
        fullPlusThreeBoostsBasis.length === 1 &&
        vectorsEqualBigInt(properPlusOneBoostBasis[0]!, expectedVector) &&
        vectorsEqualBigInt(fullPlusOneBoostBasis[0]!, expectedVector) &&
        vectorsEqualBigInt(fullPlusThreeBoostsBasis[0]!, expectedVector)
    }

    tensorRigidityRows.push({
      tensorRank: rank,
      symmetricSpaceDimension: dimension,
      properSpatialOctahedralDimension: properSpatialBasis.length,
      fullSpatialOctahedralDimension: fullSpatialBasis.length,
      properSpatialPlusOneBoostDimension: properPlusOneBoostBasis.length,
      fullSpatialPlusOneBoostDimension: fullPlusOneBoostBasis.length,
      fullSpatialPlusThreeBoostsDimension: fullPlusThreeBoostsBasis.length,
      matchesExactMinkowskiMetricPower,
    })
  }

  // Exact finite-stencil vs infinite-boost foliation dichotomy on the 24 nearest neighbors of D_{3,1}
  const nearestD31Vectors: IntegerVector4[] = []
  for (let firstAxis = 0; firstAxis < 4; firstAxis += 1) {
    for (let secondAxis = firstAxis + 1; secondAxis < 4; secondAxis += 1) {
      for (const firstSign of [-1n, 1n] as const) {
        for (const secondSign of [-1n, 1n] as const) {
          const components: [bigint, bigint, bigint, bigint] = [0n, 0n, 0n, 0n]
          components[firstAxis] = firstSign
          components[secondAxis] = secondSign
          nearestD31Vectors.push(components)
        }
      }
    }
  }

  const stencilBoostImages: StencilBoostImageRow[] = []
  let boostPowerMatrix = IDENTITY_MATRIX_4
  for (let boostPower = 0; boostPower <= 3; boostPower += 1) {
    let preservedMinkowskiCount = 0
    let minimumNormSquared: bigint | null = null
    let maximumNormSquared: bigint | null = null
    const normHistogram = new Map<bigint, number>()

    for (const neighbor of nearestD31Vectors) {
      const originalInterval = minkowskiIntervalSquared(neighbor)
      const mapped = applyIntegerMatrix4(boostPowerMatrix, neighbor)
      const mappedInterval = minkowskiIntervalSquared(mapped)
      if (mappedInterval === originalInterval) {
        preservedMinkowskiCount += 1
      }
      const mappedNormSquared = euclideanNormSquared(mapped)
      if (minimumNormSquared === null || mappedNormSquared < minimumNormSquared) {
        minimumNormSquared = mappedNormSquared
      }
      if (maximumNormSquared === null || mappedNormSquared > maximumNormSquared) {
        maximumNormSquared = mappedNormSquared
      }
      normHistogram.set(mappedNormSquared, (normHistogram.get(mappedNormSquared) ?? 0) + 1)
    }

    const sortedNorms = Array.from(normHistogram.entries()).sort((left, right) =>
      left[0] < right[0] ? -1 : left[0] > right[0] ? 1 : 0,
    )
    const distinctText = sortedNorms
      .map(([normValue, multiplicity]) => `${normValue.toString()}(x${multiplicity})`)
      .join(', ')

    stencilBoostImages.push({
      boostPower,
      preservedMinkowskiIntervalCount: preservedMinkowskiCount,
      totalNearestVectors: nearestD31Vectors.length,
      minimumEuclideanNormSquared: (minimumNormSquared ?? 0n).toString(),
      maximumEuclideanNormSquared: (maximumNormSquared ?? 0n).toString(),
      distinctEuclideanNormSquaredCounts: distinctText,
    })
    boostPowerMatrix = multiplyIntegerMatrices4(boostPowerMatrix, LAMBDA_BOOST_1)
  }

  // Explicit Bombelli-Henson-Sorkin hyperboloid shell census on D_{3,1} inside |x_mu| <= 10
  const shellSpecifications: readonly {
    readonly interval: number
    readonly causalClass: 'null_future' | 'timelike_future' | 'spacelike'
  }[] = [
    { interval: 0, causalClass: 'null_future' },
    { interval: -2, causalClass: 'timelike_future' },
    { interval: -4, causalClass: 'timelike_future' },
    { interval: -6, causalClass: 'timelike_future' },
    { interval: -8, causalClass: 'timelike_future' },
    { interval: 2, causalClass: 'spacelike' },
    { interval: 4, causalClass: 'spacelike' },
  ]

  const countMapByInterval = new Map<
    number,
    {
      cutoff4: number
      cutoff6: number
      cutoff8: number
      cutoff10: number
      innerTested: number
      innerPreserved: number
    }
  >()
  for (const shell of shellSpecifications) {
    countMapByInterval.set(shell.interval, {
      cutoff4: 0,
      cutoff6: 0,
      cutoff8: 0,
      cutoff10: 0,
      innerTested: 0,
      innerPreserved: 0,
    })
  }

  const maximumCoordinate = 10
  for (let x0 = -maximumCoordinate; x0 <= maximumCoordinate; x0 += 1) {
    const abs0 = Math.abs(x0)
    const x0Squared = x0 * x0
    for (let x1 = -maximumCoordinate; x1 <= maximumCoordinate; x1 += 1) {
      const abs01 = Math.max(abs0, Math.abs(x1))
      const x1Squared = x1 * x1
      for (let x2 = -maximumCoordinate; x2 <= maximumCoordinate; x2 += 1) {
        const abs012 = Math.max(abs01, Math.abs(x2))
        const x2Squared = x2 * x2
        const partialParity = (x0 + x1 + x2) & 1
        const startX3 = (-maximumCoordinate & 1) === partialParity ? -maximumCoordinate : -maximumCoordinate + 1
        for (let x3 = startX3; x3 <= maximumCoordinate; x3 += 2) {
          if (x0 === 0 && x1 === 0 && x2 === 0 && x3 === 0) {
            continue
          }
          const intervalValue = -x0Squared + x1Squared + x2Squared + x3 * x3
          const bucket = countMapByInterval.get(intervalValue)
          if (bucket === undefined) {
            continue
          }
          if (intervalValue <= 0 && x0 <= 0) {
            continue
          }
          const boxRadius = Math.max(abs012, Math.abs(x3))
          if (boxRadius <= 4) {
            bucket.cutoff4 += 1
          }
          if (boxRadius <= 6) {
            bucket.cutoff6 += 1
          }
          if (boxRadius <= 8) {
            bucket.cutoff8 += 1
          }
          bucket.cutoff10 += 1

          if (boxRadius <= 3) {
            bucket.innerTested += 1
            const mapped = applyIntegerMatrix4(LAMBDA_BOOST_1, [
              BigInt(x0),
              BigInt(x1),
              BigInt(x2),
              BigInt(x3),
            ])
            const mappedInterval = minkowskiIntervalSquared(mapped)
            const mappedParity = ((mapped[0] + mapped[1] + mapped[2] + mapped[3]) % 2n + 2n) % 2n
            const futurePreserved = intervalValue > 0 || mapped[0] > 0n
            if (mappedInterval === BigInt(intervalValue) && mappedParity === 0n && futurePreserved) {
              bucket.innerPreserved += 1
            }
          }
        }
      }
    }
  }

  const hyperboloidShellCensus: HyperboloidShellCensusRow[] = shellSpecifications.map((shell) => {
    const counts = countMapByInterval.get(shell.interval)!
    return {
      minkowskiIntervalSquared: shell.interval,
      causalClass: shell.causalClass,
      countBoxCutoff4: counts.cutoff4,
      countBoxCutoff6: counts.cutoff6,
      countBoxCutoff8: counts.cutoff8,
      countBoxCutoff10: counts.cutoff10,
      innerBoxTestedCount: counts.innerTested,
      lambda1PreservedExactCount: counts.innerPreserved,
    }
  })

  return {
    properSpatialGroupOrder: properSpatialGroup.length,
    fullSpatialGroupOrder: fullSpatialGroup.length,
    spatialGroupPreservesMetricAndParity,
    boostVerifications,
    boostPowerTraces,
    tensorRigidityRows,
    stencilBoostImages,
    hyperboloidShellCensus,
  }
}

// =================================================================================================
// SECTION 2: INTERACTING TWO-BODY BOUND-STATE BOOST COVARIANCE & BINDING INERTIA ON D_4 VS Z^3
// =================================================================================================

type SpatialLatticeName = 'Z^3' | 'D_3' | 'Z^4' | 'D_4'

interface QuadratureMomentumGrid {
  readonly latticeName: SpatialLatticeName
  readonly dimension: number
  readonly unitCovolumeScale: number
  readonly pointCount: number
  readonly coordinates: Float64Array // length = pointCount * dimension (in physical units at a = 1)
  readonly weights: Float64Array // normalized BZ integration weights
}

function latticeUnitCovolumeScale(latticeName: SpatialLatticeName): number {
  if (latticeName === 'Z^3' || latticeName === 'Z^4') {
    return 1
  }
  if (latticeName === 'D_3') {
    return Math.pow(2, -1 / 3)
  }
  return Math.pow(2, -1 / 4)
}

function evaluateLatticeMomentumSquared(
  latticeName: SpatialLatticeName,
  latticeSpacing: number,
  p0: number,
  p1: number,
  p2: number,
  p3: number,
): number {
  const scale = latticeUnitCovolumeScale(latticeName) * latticeSpacing
  const inverseScaleSquared = 1 / (scale * scale)
  if (latticeName === 'Z^3') {
    return (
      inverseScaleSquared *
      (2 - 2 * Math.cos(scale * p0) + (2 - 2 * Math.cos(scale * p1)) + (2 - 2 * Math.cos(scale * p2)))
    )
  }
  if (latticeName === 'Z^4') {
    return (
      inverseScaleSquared *
      (2 -
        2 * Math.cos(scale * p0) +
        (2 - 2 * Math.cos(scale * p1)) +
        (2 - 2 * Math.cos(scale * p2)) +
        (2 - 2 * Math.cos(scale * p3)))
    )
  }
  const c0 = Math.cos(scale * p0)
  const c1 = Math.cos(scale * p1)
  const c2 = Math.cos(scale * p2)
  if (latticeName === 'D_3') {
    return (0.5 * inverseScaleSquared) * (6 - 2 * (c0 * c1 + c0 * c2 + c1 * c2))
  }
  const c3 = Math.cos(scale * p3)
  return (
    (inverseScaleSquared / 3) *
    (12 - 2 * (c0 * c1 + c0 * c2 + c0 * c3 + c1 * c2 + c1 * c3 + c2 * c3))
  )
}

function buildBrillouinZoneQuadratureGrid(
  latticeName: SpatialLatticeName,
  pointsPerAxis: number,
  stretchStrength: number,
): QuadratureMomentumGrid {
  const dimension = latticeName === 'Z^3' || latticeName === 'D_3' ? 3 : 4
  const unitCovolumeScale = latticeUnitCovolumeScale(latticeName)
  const isCheckerboard = latticeName === 'D_3' || latticeName === 'D_4'
  const rule = buildStretchedPeriodicRule(pointsPerAxis, stretchStrength)
  const voronoiLimit = 0.5 * dimension * Math.PI

  const acceptedCoordinates: number[] = []
  const acceptedWeights: number[] = []

  if (dimension === 3) {
    for (let index0 = 0; index0 < pointsPerAxis; index0 += 1) {
      const theta0 = rule.nodes[index0]!
      const weight0 = rule.weights[index0]!
      const abs0 = Math.abs(theta0)
      for (let index1 = 0; index1 < pointsPerAxis; index1 += 1) {
        const theta1 = rule.nodes[index1]!
        const weight01 = weight0 * rule.weights[index1]!
        const abs01 = abs0 + Math.abs(theta1)
        for (let index2 = 0; index2 < pointsPerAxis; index2 += 1) {
          const theta2 = rule.nodes[index2]!
          if (isCheckerboard && abs01 + Math.abs(theta2) > voronoiLimit) {
            continue
          }
          const weightFactor = isCheckerboard ? 2 : 1
          acceptedCoordinates.push(
            theta0 / unitCovolumeScale,
            theta1 / unitCovolumeScale,
            theta2 / unitCovolumeScale,
          )
          acceptedWeights.push(weightFactor * weight01 * rule.weights[index2]!)
        }
      }
    }
  } else {
    for (let index0 = 0; index0 < pointsPerAxis; index0 += 1) {
      const theta0 = rule.nodes[index0]!
      const weight0 = rule.weights[index0]!
      const abs0 = Math.abs(theta0)
      for (let index1 = 0; index1 < pointsPerAxis; index1 += 1) {
        const theta1 = rule.nodes[index1]!
        const weight01 = weight0 * rule.weights[index1]!
        const abs01 = abs0 + Math.abs(theta1)
        for (let index2 = 0; index2 < pointsPerAxis; index2 += 1) {
          const theta2 = rule.nodes[index2]!
          const weight012 = weight01 * rule.weights[index2]!
          const abs012 = abs01 + Math.abs(theta2)
          for (let index3 = 0; index3 < pointsPerAxis; index3 += 1) {
            const theta3 = rule.nodes[index3]!
            if (isCheckerboard && abs012 + Math.abs(theta3) > voronoiLimit) {
              continue
            }
            const weightFactor = isCheckerboard ? 2 : 1
            acceptedCoordinates.push(
              theta0 / unitCovolumeScale,
              theta1 / unitCovolumeScale,
              theta2 / unitCovolumeScale,
              theta3 / unitCovolumeScale,
            )
            acceptedWeights.push(weightFactor * weight012 * rule.weights[index3]!)
          }
        }
      }
    }
  }

  return {
    latticeName,
    dimension,
    unitCovolumeScale,
    pointCount: acceptedWeights.length,
    coordinates: new Float64Array(acceptedCoordinates),
    weights: new Float64Array(acceptedWeights),
  }
}

interface TwoBodySecularArrays {
  readonly diagonalEnergySquared: Float64Array
  readonly weightedFormSquared: Float64Array
  readonly minimumThresholdSquared: number
}

function buildTwoBodySecularArrays(
  grid: QuadratureMomentumGrid,
  latticeSpacing: number,
  constituentMass: number,
  formFactorScale: number,
  totalMomentumVector: readonly [number, number, number, number],
): TwoBodySecularArrays {
  const dimension = grid.dimension
  const pointCount = grid.pointCount
  const diagonalEnergySquared = new Float64Array(pointCount)
  const weightedFormSquared = new Float64Array(pointCount)
  const massSquared = constituentMass * constituentMass
  const formScaleSquared = formFactorScale * formFactorScale
  const halfP0 = 0.5 * totalMomentumVector[0]
  const halfP1 = 0.5 * totalMomentumVector[1]
  const halfP2 = 0.5 * totalMomentumVector[2]
  const halfP3 = 0.5 * totalMomentumVector[3]

  const zeroRelativeMomentumSquared = evaluateLatticeMomentumSquared(
    grid.latticeName,
    latticeSpacing,
    halfP0,
    halfP1,
    halfP2,
    halfP3,
  )
  const pairLatticeMomentumSquared = 4 * zeroRelativeMomentumSquared
  const inverseSpacing = 1 / latticeSpacing
  const jacobianVolumeFactor = Math.pow(inverseSpacing, dimension)

  let minimumThresholdSquared = Number.POSITIVE_INFINITY

  for (let index = 0; index < pointCount; index += 1) {
    const offset = index * dimension
    const q0 = grid.coordinates[offset]! * inverseSpacing
    const q1 = grid.coordinates[offset + 1]! * inverseSpacing
    const q2 = grid.coordinates[offset + 2]! * inverseSpacing
    const q3 = dimension === 4 ? grid.coordinates[offset + 3]! * inverseSpacing : 0

    const p1Squared = evaluateLatticeMomentumSquared(
      grid.latticeName,
      latticeSpacing,
      halfP0 + q0,
      halfP1 + q1,
      halfP2 + q2,
      halfP3 + q3,
    )
    const p2Squared = evaluateLatticeMomentumSquared(
      grid.latticeName,
      latticeSpacing,
      halfP0 - q0,
      halfP1 - q1,
      halfP2 - q2,
      halfP3 - q3,
    )
    const energyFirst = Math.sqrt(massSquared + p1Squared)
    const energySecond = Math.sqrt(massSquared + p2Squared)
    const energySum = energyFirst + energySecond
    const energySumSquared = energySum * energySum
    if (energySumSquared < minimumThresholdSquared) {
      minimumThresholdSquared = energySumSquared
    }
    const invariantRelativeSquared = Math.max(
      0,
      0.25 * (energySumSquared - pairLatticeMomentumSquared) - massSquared,
    )
    const formFactor = formScaleSquared / (formScaleSquared + invariantRelativeSquared)
    const formFactorPower = formFactor * formFactor
    const covariantMeasure = energySum / (2 * energyFirst * energySecond)

    diagonalEnergySquared[index] = energySumSquared
    weightedFormSquared[index] =
      grid.weights[index]! *
      jacobianVolumeFactor *
      covariantMeasure *
      formFactorPower *
      formFactorPower
  }

  return {
    diagonalEnergySquared,
    weightedFormSquared,
    minimumThresholdSquared,
  }
}

function evaluateSecularIntegral(arrays: TwoBodySecularArrays, energySquared: number): number {
  const diagonal = arrays.diagonalEnergySquared
  const weights = arrays.weightedFormSquared
  let total = 0
  for (let index = 0; index < diagonal.length; index += 1) {
    total += weights[index]! / (diagonal[index]! - energySquared)
  }
  return total
}

function solveBoundStateEnergySquared(
  arrays: TwoBodySecularArrays,
  couplingConstant: number,
  initialGuessSquared: number,
): number {
  const upperLimit = arrays.minimumThresholdSquared - 1e-12
  let lowerBound = Math.max(1e-8, initialGuessSquared * 0.5)
  while (couplingConstant * evaluateSecularIntegral(arrays, lowerBound) > 1 && lowerBound > 1e-10) {
    lowerBound *= 0.5
  }
  let upperBound = upperLimit
  let bracketLower = lowerBound
  let bracketUpper = upperBound
  for (let iteration = 0; iteration < 80; iteration += 1) {
    const midpoint = 0.5 * (bracketLower + bracketUpper)
    const value = couplingConstant * evaluateSecularIntegral(arrays, midpoint)
    if (value > 1) {
      bracketUpper = midpoint
    } else {
      bracketLower = midpoint
    }
    if (bracketUpper - bracketLower < 1e-14 * Math.max(1, midpoint)) {
      break
    }
  }
  return 0.5 * (bracketLower + bracketUpper)
}

function measureBoundStateWavefunctionWidths(
  grid: QuadratureMomentumGrid,
  latticeSpacing: number,
  constituentMass: number,
  formFactorScale: number,
  totalMomentumVector: readonly [number, number, number, number],
  boundEnergySquared: number,
  longitudinalUnitAxis: readonly [number, number, number, number],
  transverseUnitAxis: readonly [number, number, number, number],
): {
  readonly equalTimeParallelWidth: number
  readonly vertexParallelWidth: number
  readonly equalTimeTransverseWidth: number
} {
  const dimension = grid.dimension
  const pointCount = grid.pointCount
  const massSquared = constituentMass * constituentMass
  const formScaleSquared = formFactorScale * formFactorScale
  const halfP0 = 0.5 * totalMomentumVector[0]
  const halfP1 = 0.5 * totalMomentumVector[1]
  const halfP2 = 0.5 * totalMomentumVector[2]
  const halfP3 = 0.5 * totalMomentumVector[3]
  const pairLatticeMomentumSquared =
    4 *
    evaluateLatticeMomentumSquared(
      grid.latticeName,
      latticeSpacing,
      halfP0,
      halfP1,
      halfP2,
      halfP3,
    )
  const inverseSpacing = 1 / latticeSpacing
  const finiteDifferenceStep = 1e-5

  function evaluateAmplitudes(
    q0: number,
    q1: number,
    q2: number,
    q3: number,
  ): { readonly equalTimeAmplitude: number; readonly vertexAmplitude: number } {
    const p1Squared = evaluateLatticeMomentumSquared(
      grid.latticeName,
      latticeSpacing,
      halfP0 + q0,
      halfP1 + q1,
      halfP2 + q2,
      halfP3 + q3,
    )
    const p2Squared = evaluateLatticeMomentumSquared(
      grid.latticeName,
      latticeSpacing,
      halfP0 - q0,
      halfP1 - q1,
      halfP2 - q2,
      halfP3 - q3,
    )
    const energyFirst = Math.sqrt(massSquared + p1Squared)
    const energySecond = Math.sqrt(massSquared + p2Squared)
    const energySum = energyFirst + energySecond
    const energySumSquared = energySum * energySum
    const invariantRelativeSquared = Math.max(
      0,
      0.25 * (energySumSquared - pairLatticeMomentumSquared) - massSquared,
    )
    const formFactor = formScaleSquared / (formScaleSquared + invariantRelativeSquared)
    const formFactorPower = formFactor * formFactor
    const denominator = energySumSquared - boundEnergySquared
    const vertexAmplitude = formFactorPower / denominator
    const equalTimeAmplitude = (energySum / (2 * energyFirst * energySecond)) * vertexAmplitude
    return { equalTimeAmplitude, vertexAmplitude }
  }

  let normEqualTime = 0
  let derivativeParallelEqualTime = 0
  let derivativeTransverseEqualTime = 0
  let normVertex = 0
  let derivativeParallelVertex = 0

  for (let index = 0; index < pointCount; index += 1) {
    const offset = index * dimension
    const q0 = grid.coordinates[offset]! * inverseSpacing
    const q1 = grid.coordinates[offset + 1]! * inverseSpacing
    const q2 = grid.coordinates[offset + 2]! * inverseSpacing
    const q3 = dimension === 4 ? grid.coordinates[offset + 3]! * inverseSpacing : 0
    const weight = grid.weights[index]!

    const center = evaluateAmplitudes(q0, q1, q2, q3)
    normEqualTime += weight * center.equalTimeAmplitude * center.equalTimeAmplitude
    normVertex += weight * center.vertexAmplitude * center.vertexAmplitude

    const plusParallel = evaluateAmplitudes(
      q0 + finiteDifferenceStep * longitudinalUnitAxis[0],
      q1 + finiteDifferenceStep * longitudinalUnitAxis[1],
      q2 + finiteDifferenceStep * longitudinalUnitAxis[2],
      q3 + finiteDifferenceStep * longitudinalUnitAxis[3],
    )
    const minusParallel = evaluateAmplitudes(
      q0 - finiteDifferenceStep * longitudinalUnitAxis[0],
      q1 - finiteDifferenceStep * longitudinalUnitAxis[1],
      q2 - finiteDifferenceStep * longitudinalUnitAxis[2],
      q3 - finiteDifferenceStep * longitudinalUnitAxis[3],
    )
    const slopeParallelEqualTime =
      (plusParallel.equalTimeAmplitude - minusParallel.equalTimeAmplitude) /
      (2 * finiteDifferenceStep)
    const slopeParallelVertex =
      (plusParallel.vertexAmplitude - minusParallel.vertexAmplitude) / (2 * finiteDifferenceStep)
    derivativeParallelEqualTime += weight * slopeParallelEqualTime * slopeParallelEqualTime
    derivativeParallelVertex += weight * slopeParallelVertex * slopeParallelVertex

    const plusTransverse = evaluateAmplitudes(
      q0 + finiteDifferenceStep * transverseUnitAxis[0],
      q1 + finiteDifferenceStep * transverseUnitAxis[1],
      q2 + finiteDifferenceStep * transverseUnitAxis[2],
      q3 + finiteDifferenceStep * transverseUnitAxis[3],
    )
    const minusTransverse = evaluateAmplitudes(
      q0 - finiteDifferenceStep * transverseUnitAxis[0],
      q1 - finiteDifferenceStep * transverseUnitAxis[1],
      q2 - finiteDifferenceStep * transverseUnitAxis[2],
      q3 - finiteDifferenceStep * transverseUnitAxis[3],
    )
    const slopeTransverseEqualTime =
      (plusTransverse.equalTimeAmplitude - minusTransverse.equalTimeAmplitude) /
      (2 * finiteDifferenceStep)
    derivativeTransverseEqualTime += weight * slopeTransverseEqualTime * slopeTransverseEqualTime
  }

  return {
    equalTimeParallelWidth: Math.sqrt(derivativeParallelEqualTime / normEqualTime),
    vertexParallelWidth: Math.sqrt(derivativeParallelVertex / normVertex),
    equalTimeTransverseWidth: Math.sqrt(derivativeTransverseEqualTime / normEqualTime),
  }
}

function runDenseMatrixBoundStateCrossCheck(
  constituentMass: number,
  formFactorScale: number,
  boundRestMass: number,
): {
  readonly secularResidual: number
  readonly boundStateCount: number
  readonly scatteringStateCount: number
} {
  // Exact 4 x 4 x 4 = 64-mode finite Z^3 two-body matrix M = D - g w w^T diagonalized directly.
  const gridSide = 4
  const modeCount = gridSide * gridSide * gridSide
  const massSquared = constituentMass * constituentMass
  const formScaleSquared = formFactorScale * formFactorScale
  const diagonal = new Float64Array(modeCount)
  const weightVector = new Float64Array(modeCount)

  let cursor = 0
  for (let index0 = 0; index0 < gridSide; index0 += 1) {
    const q0 = (2 * Math.PI * index0) / gridSide
    for (let index1 = 0; index1 < gridSide; index1 += 1) {
      const q1 = (2 * Math.PI * index1) / gridSide
      for (let index2 = 0; index2 < gridSide; index2 += 1) {
        const q2 = (2 * Math.PI * index2) / gridSide
        const pSquared = evaluateLatticeMomentumSquared('Z^3', 1, q0, q1, q2, 0)
        const energy = Math.sqrt(massSquared + pSquared)
        const energySum = 2 * energy
        const formFactor = formScaleSquared / (formScaleSquared + pSquared)
        const formFactorPower = formFactor * formFactor
        diagonal[cursor] = energySum * energySum
        weightVector[cursor] = Math.sqrt((1 / (energy * modeCount))) * formFactorPower
        cursor += 1
      }
    }
  }

  const targetEnergySquared = boundRestMass * boundRestMass
  let secularDenominator = 0
  for (let index = 0; index < modeCount; index += 1) {
    const weight = weightVector[index]!
    secularDenominator += (weight * weight) / (diagonal[index]! - targetEnergySquared)
  }
  const couplingConstant = 1 / secularDenominator

  const matrix = new Float64Array(modeCount * modeCount)
  for (let rowIndex = 0; rowIndex < modeCount; rowIndex += 1) {
    const rowOffset = rowIndex * modeCount
    matrix[rowOffset + rowIndex] = diagonal[rowIndex]!
    const weightRow = weightVector[rowIndex]!
    for (let columnIndex = 0; columnIndex < modeCount; columnIndex += 1) {
      matrix[rowOffset + columnIndex] =
        matrix[rowOffset + columnIndex]! - couplingConstant * weightRow * weightVector[columnIndex]!
    }
  }

  const decomposition = diagonalizeRealSymmetricMatrix(matrix, modeCount)
  const thresholdSquared = 4 * massSquared
  let boundStateCount = 0
  let scatteringStateCount = 0
  for (let index = 0; index < modeCount; index += 1) {
    if (decomposition.eigenvalues[index]! < thresholdSquared - 1e-10) {
      boundStateCount += 1
    } else {
      scatteringStateCount += 1
    }
  }
  const secularResidual = Math.abs(Math.sqrt(decomposition.eigenvalues[0]!) - boundRestMass)
  return { secularResidual, boundStateCount, scatteringStateCount }
}

function runContinuumTwoBodyScatteringChecks(
  constituentMass: number,
  formFactorScale: number,
  boundRestMass: number,
): TwoBodyScatteringCheckRow[] {
  // Exact continuum-volume radial Lippmann-Schwinger / Bethe-Salpeter S-wave scattering above threshold
  // in 3D (Z^3 continuum limit) and 4D (D_4 continuum limit) using stretched Gauss-Legendre principal
  // value quadrature with exact singularity subtraction.
  const massSquared = constituentMass * constituentMass
  const formScaleSquared = formFactorScale * formFactorScale
  const targetBoundSquared = boundRestMass * boundRestMass
  const quadrature = buildGaussLegendreRule(96)
  const rows: TwoBodyScatteringCheckRow[] = []

  const latticeCases: readonly { readonly latticeName: 'D_4' | 'Z^3'; readonly dimension: number }[] = [
    { latticeName: 'D_4', dimension: 4 },
    { latticeName: 'Z^3', dimension: 3 },
  ]
  const testMomenta = [0.15, 0.35, 0.60, 0.90] as const

  for (const latticeCase of latticeCases) {
    const dimension = latticeCase.dimension
    // Solid angle / (2 pi)^d:
    // d = 3: 4 pi / (8 pi^3) = 1 / (2 pi^2)
    // d = 4: 2 pi^2 / (16 pi^4) = 1 / (8 pi^2)
    const radialFactor = dimension === 3 ? 1 / (2 * Math.PI * Math.PI) : 1 / (8 * Math.PI * Math.PI)

    // Evaluate bound-state coupling g from 1 = g * I(M_bound^2)
    let boundIntegral = 0
    for (let index = 0; index < quadrature.nodes.length; index += 1) {
      const node = 0.5 * (quadrature.nodes[index]! + 1)
      const jacobianBase = 0.5 * quadrature.weights[index]!
      const radius = Math.tan(0.5 * Math.PI * node)
      const dRadius = (0.5 * Math.PI) / Math.pow(Math.cos(0.5 * Math.PI * node), 2)
      const energy = Math.sqrt(massSquared + radius * radius)
      const formFactor = formScaleSquared / (formScaleSquared + radius * radius)
      const formPower = formFactor * formFactor
      const measure = radialFactor * Math.pow(radius, dimension - 1) / energy
      boundIntegral += (jacobianBase * dRadius * measure * formPower * formPower) / (4 * energy * energy - targetBoundSquared)
    }
    const couplingConstant = 1 / boundIntegral

    for (const momentum of testMomenta) {
      const energyOnShell = Math.sqrt(massSquared + momentum * momentum)
      const centerOfMassEnergy = 2 * energyOnShell
      const sOnShell = centerOfMassEnergy * centerOfMassEnergy
      const formOnShell = formScaleSquared / (formScaleSquared + momentum * momentum)
      const formPowerOnShell = formOnShell * formOnShell
      const formPowerFourth = formPowerOnShell * formPowerOnShell

      // Exact two-body phase space density rho(k) = pi * (radialFactor * k^(d-1) / E) / (8 k) = pi * radialFactor * k^(d-2) / (8 E)
      // Check: 4 (m^2 + q^2) - 4 (m^2 + k^2) = 4 (q^2 - k^2) = 4 (q - k)(q + k), residue at q = k has denominator 8 k.
      const densityBare = (Math.PI * radialFactor * Math.pow(momentum, dimension - 2)) / (8 * energyOnShell)
      const imaginaryBubble = densityBare * formPowerFourth

      // Principal value integral via exact subtraction of the symmetric pole integrand
      // P.V. integral_0^infty dq [ g(q) / (4 (q^2 - k^2)) ] = integral_0^infty dq [ (g(q) - g(k)) / (4 (q^2 - k^2)) ]
      // because P.V. integral_0^infty dq / (q^2 - k^2) = 0 identically!
      const gOnShell = (radialFactor * Math.pow(momentum, dimension - 1) * formPowerFourth) / energyOnShell
      let principalValueBubble = 0
      for (let index = 0; index < quadrature.nodes.length; index += 1) {
        const node = 0.5 * (quadrature.nodes[index]! + 1)
        const jacobianBase = 0.5 * quadrature.weights[index]!
        const radius = Math.tan(0.5 * Math.PI * node)
        const dRadius = (0.5 * Math.PI) / Math.pow(Math.cos(0.5 * Math.PI * node), 2)
        const energy = Math.sqrt(massSquared + radius * radius)
        const formFactor = formScaleSquared / (formScaleSquared + radius * radius)
        const formPower = formFactor * formFactor
        const gValue = (radialFactor * Math.pow(radius, dimension - 1) * formPower * formPower) / energy
        const differenceSquared = 4 * (radius * radius - momentum * momentum)
        if (Math.abs(differenceSquared) > 1e-12) {
          principalValueBubble += (jacobianBase * dRadius * (gValue - gOnShell)) / differenceSquared
        }
      }

      // T(k) = -g f(k)^4 / (1 - g (Re I + i Im I))
      const denominatorReal = 1 - couplingConstant * principalValueBubble
      const denominatorImaginary = -couplingConstant * imaginaryBubble
      const denominatorModulusSquared =
        denominatorReal * denominatorReal + denominatorImaginary * denominatorImaginary
      const numerator = -couplingConstant * formPowerFourth
      const tReal = (numerator * denominatorReal) / denominatorModulusSquared
      const tImaginary = (-numerator * denominatorImaginary) / denominatorModulusSquared
      // Wait: Im T = -numerator * (-g Im I) / |D|^2 = -(g^2 f^4 Im I) / |D|^2 = -densityBare * |T|^2 !
      const opticalTheoremResidual = Math.abs(tImaginary + densityBare * (tReal * tReal + tImaginary * tImaginary))
      const sReal = 1 - 2 * densityBare * tImaginary
      const sImaginary = 2 * densityBare * tReal
      // Wait: check S = 1 + 2 i rho T = (1 - 2 rho Im T) + i (2 rho Re T)
      // Wait: if Im T = -rho |T|^2, then |1 + 2 i rho T|^2 = 1 - 4 rho Im T + 4 rho^2 |T|^2 = 1 + 8 rho^2 |T|^2 != 1!
      // Check sign of S: S = 1 - 2 i rho T -> |1 - 2 i rho T|^2 = 1 + 4 rho Im T + 4 rho^2 |T|^2 = 1 identically!
      const sUnitaryReal = 1 + 2 * densityBare * tImaginary
      const sUnitaryImaginary = -2 * densityBare * tReal
      const sMatrixModulusError = Math.abs(Math.hypot(sUnitaryReal, sUnitaryImaginary) - 1)
      let phaseShiftRadians = 0.5 * Math.atan2(sUnitaryImaginary, sUnitaryReal)
      if (phaseShiftRadians < 0) {
        phaseShiftRadians += Math.PI
      }

      rows.push({
        latticeName: latticeCase.latticeName,
        relativeMomentum: momentum,
        centerOfMassEnergy,
        phaseShiftRadians,
        sMatrixModulusError,
        opticalTheoremResidual,
      })
    }
  }

  return rows
}

function runPart2InteractingTwoBodyCovariance(): Part2InteractingTwoBodyCovarianceReport {
  const constituentMass = 0.45
  const bindingEnergy = 0.09
  const boundRestMass = 2 * constituentMass - bindingEnergy
  const unboundRestMass = 2 * constituentMass
  const formFactorScale = 0.60
  const boundRestMassSquared = boundRestMass * boundRestMass

  const denseCrossCheck = runDenseMatrixBoundStateCrossCheck(
    constituentMass,
    formFactorScale,
    boundRestMass,
  )

  const grids: Record<SpatialLatticeName, QuadratureMomentumGrid> = {
    'Z^3': buildBrillouinZoneQuadratureGrid('Z^3', 14, 2.6),
    D_3: buildBrillouinZoneQuadratureGrid('D_3', 14, 2.6),
    'Z^4': buildBrillouinZoneQuadratureGrid('Z^4', 10, 2.6),
    D_4: buildBrillouinZoneQuadratureGrid('D_4', 10, 2.6),
  }

  const velocitiesOverC = [0, 0.1, 0.25, 0.4, 0.55, 0.7, 0.8] as const

  const latticeDirections: Record<
    SpatialLatticeName,
    readonly {
      readonly label: string
      readonly unitAxis: readonly [number, number, number, number]
      readonly transverseAxis: readonly [number, number, number, number]
    }[]
  > = {
    'Z^3': [
      { label: '[1,0,0]', unitAxis: [1, 0, 0, 0], transverseAxis: [0, 1, 0, 0] },
      {
        label: '[1,1,1]',
        unitAxis: [1 / Math.sqrt(3), 1 / Math.sqrt(3), 1 / Math.sqrt(3), 0],
        transverseAxis: [1 / Math.sqrt(2), -1 / Math.sqrt(2), 0, 0],
      },
    ],
    D_3: [
      { label: '[1,0,0]', unitAxis: [1, 0, 0, 0], transverseAxis: [0, 1, 0, 0] },
      {
        label: '[1,1,1]',
        unitAxis: [1 / Math.sqrt(3), 1 / Math.sqrt(3), 1 / Math.sqrt(3), 0],
        transverseAxis: [1 / Math.sqrt(2), -1 / Math.sqrt(2), 0, 0],
      },
    ],
    'Z^4': [
      { label: '[1,0,0,0]', unitAxis: [1, 0, 0, 0], transverseAxis: [0, 1, 0, 0] },
      {
        label: '[1,1,1,0]',
        unitAxis: [1 / Math.sqrt(3), 1 / Math.sqrt(3), 1 / Math.sqrt(3), 0],
        transverseAxis: [0, 0, 0, 1],
      },
    ],
    D_4: [
      { label: '[1,0,0,0]', unitAxis: [1, 0, 0, 0], transverseAxis: [0, 1, 0, 0] },
      {
        label: '[1,1,1,0]',
        unitAxis: [1 / Math.sqrt(3), 1 / Math.sqrt(3), 1 / Math.sqrt(3), 0],
        transverseAxis: [0, 0, 0, 1],
      },
      {
        label: '[1,1,1,1]',
        unitAxis: [0.5, 0.5, 0.5, 0.5],
        transverseAxis: [0.5, -0.5, 0.5, -0.5],
      },
    ],
  }

  const boostPoints: BoundStateBoostPoint[] = []
  const anisotropyRows: BoundStateAnisotropyRow[] = []
  let d4HadamardDirectionMaxDifference = 0

  const allLattices: readonly SpatialLatticeName[] = ['Z^3', 'D_3', 'Z^4', 'D_4']

  for (const latticeName of allLattices) {
    const grid = grids[latticeName]
    const restArrays = buildTwoBodySecularArrays(
      grid,
      1,
      constituentMass,
      formFactorScale,
      [0, 0, 0, 0],
    )
    const couplingConstant = 1 / evaluateSecularIntegral(restArrays, boundRestMassSquared)
    const directions = latticeDirections[latticeName]

    const restWidthsByDirection = new Map<
      string,
      {
        readonly equalTimeParallelWidth: number
        readonly vertexParallelWidth: number
        readonly equalTimeTransverseWidth: number
      }
    >()
    const speedsByVelocityAndDirection = new Map<string, number>()

    for (const direction of directions) {
      for (const velocityOverC of velocitiesOverC) {
        const gamma = 1 / Math.sqrt(1 - velocityOverC * velocityOverC)
        const totalMomentum = velocityOverC === 0 ? 0 : gamma * velocityOverC * boundRestMass
        const momentumVector: readonly [number, number, number, number] = [
          totalMomentum * direction.unitAxis[0],
          totalMomentum * direction.unitAxis[1],
          totalMomentum * direction.unitAxis[2],
          totalMomentum * direction.unitAxis[3],
        ]
        const arrays =
          velocityOverC === 0
            ? restArrays
            : buildTwoBodySecularArrays(
                grid,
                1,
                constituentMass,
                formFactorScale,
                momentumVector,
              )
        const relativisticBoundPrediction = Math.sqrt(
          boundRestMassSquared + totalMomentum * totalMomentum,
        )
        const unboundInertialPrediction = Math.sqrt(
          unboundRestMass * unboundRestMass + totalMomentum * totalMomentum,
        )
        const boundEnergySquared =
          velocityOverC === 0
            ? boundRestMassSquared
            : solveBoundStateEnergySquared(
                arrays,
                couplingConstant,
                relativisticBoundPrediction * relativisticBoundPrediction,
              )
        const boundEnergy = Math.sqrt(boundEnergySquared)
        const effectiveBoundSpeed =
          totalMomentum > 0
            ? Math.sqrt(Math.max(0, boundEnergySquared - boundRestMassSquared)) / totalMomentum
            : 1

        speedsByVelocityAndDirection.set(
          `${velocityOverC.toFixed(2)}:${direction.label}`,
          effectiveBoundSpeed,
        )

        // Compute wavefunction contraction along primary axis [1,0,0] / [1,0,0,0]
        let equalTimeContractionRatio = 1
        let vertexContractionRatio = 1
        let transverseWidthRatio = 1
        if (direction.label === '[1,0,0]' || direction.label === '[1,0,0,0]') {
          const widths = measureBoundStateWavefunctionWidths(
            grid,
            1,
            constituentMass,
            formFactorScale,
            momentumVector,
            boundEnergySquared,
            direction.unitAxis,
            direction.transverseAxis,
          )
          if (velocityOverC === 0) {
            restWidthsByDirection.set(direction.label, widths)
          } else {
            const restWidths = restWidthsByDirection.get(direction.label)!
            equalTimeContractionRatio =
              widths.equalTimeParallelWidth / restWidths.equalTimeParallelWidth
            vertexContractionRatio = widths.vertexParallelWidth / restWidths.vertexParallelWidth
            transverseWidthRatio =
              widths.equalTimeTransverseWidth / restWidths.equalTimeTransverseWidth
          }
          boostPoints.push({
            latticeName,
            directionLabel: direction.label,
            targetVelocityOverC: velocityOverC,
            totalMomentum,
            boundEnergy,
            relativisticBoundPrediction,
            unboundInertialPrediction,
            relativeErrorVsBoundPrediction:
              Math.abs(boundEnergy - relativisticBoundPrediction) / relativisticBoundPrediction,
            relativeErrorVsUnboundPrediction:
              Math.abs(boundEnergy - unboundInertialPrediction) / unboundInertialPrediction,
            effectiveBoundSpeed,
            equalTimeContractionRatio,
            vertexContractionRatio,
            exactLorentzContraction: Math.sqrt(1 - velocityOverC * velocityOverC),
            transverseWidthRatio,
          })
        }
      }
    }

    const firstDirectionLabel = directions[0]!.label
    const secondDirectionLabel = directions[1]!.label
    for (const velocityOverC of velocitiesOverC) {
      if (velocityOverC === 0) {
        continue
      }
      const gamma = 1 / Math.sqrt(1 - velocityOverC * velocityOverC)
      const totalMomentum = gamma * velocityOverC * boundRestMass
      const firstSpeed = speedsByVelocityAndDirection.get(
        `${velocityOverC.toFixed(2)}:${firstDirectionLabel}`,
      )!
      const secondSpeed = speedsByVelocityAndDirection.get(
        `${velocityOverC.toFixed(2)}:${secondDirectionLabel}`,
      )!
      anisotropyRows.push({
        latticeName,
        directionPairLabel: `${firstDirectionLabel} vs ${secondDirectionLabel}`,
        targetVelocityOverC: velocityOverC,
        totalMomentum,
        firstDirectionSpeed: firstSpeed,
        secondDirectionSpeed: secondSpeed,
        absoluteSpeedAnisotropy: Math.abs(firstSpeed - secondSpeed),
      })

      if (latticeName === 'D_4') {
        const hadamardSpeed = speedsByVelocityAndDirection.get(
          `${velocityOverC.toFixed(2)}:[1,1,1,1]`,
        )!
        const hadamardDifference = Math.abs(firstSpeed - hadamardSpeed)
        if (hadamardDifference > d4HadamardDirectionMaxDifference) {
          d4HadamardDirectionMaxDifference = hadamardDifference
        }
      }
    }
  }

  // Continuum lattice-spacing refinement scan a in {1.0, 0.5, 0.25} at fixed physical (m, E_bind, P)
  // proving D_4 O(a^4) directional suppression versus cubic O(a^2) breaking.
  const referencePhysicalMomentum = 0.60
  const spacingValues = [1.0, 0.5, 0.25] as const
  const rawScalingMap = new Map<SpatialLatticeName, number[]>()

  for (const latticeName of allLattices) {
    const grid = grids[latticeName]
    const directions = latticeDirections[latticeName]
    const firstAxis = directions[0]!.unitAxis
    const secondAxis = directions[1]!.unitAxis
    const anisotropies: number[] = []

    for (const latticeSpacing of spacingValues) {
      const restArrays = buildTwoBodySecularArrays(
        grid,
        latticeSpacing,
        constituentMass,
        formFactorScale,
        [0, 0, 0, 0],
      )
      const couplingConstant = 1 / evaluateSecularIntegral(restArrays, boundRestMassSquared)
      const guessSquared =
        boundRestMassSquared + referencePhysicalMomentum * referencePhysicalMomentum

      const arraysFirst = buildTwoBodySecularArrays(
        grid,
        latticeSpacing,
        constituentMass,
        formFactorScale,
        [
          referencePhysicalMomentum * firstAxis[0],
          referencePhysicalMomentum * firstAxis[1],
          referencePhysicalMomentum * firstAxis[2],
          referencePhysicalMomentum * firstAxis[3],
        ],
      )
      const arraysSecond = buildTwoBodySecularArrays(
        grid,
        latticeSpacing,
        constituentMass,
        formFactorScale,
        [
          referencePhysicalMomentum * secondAxis[0],
          referencePhysicalMomentum * secondAxis[1],
          referencePhysicalMomentum * secondAxis[2],
          referencePhysicalMomentum * secondAxis[3],
        ],
      )
      const energySquaredFirst = solveBoundStateEnergySquared(
        arraysFirst,
        couplingConstant,
        guessSquared,
      )
      const energySquaredSecond = solveBoundStateEnergySquared(
        arraysSecond,
        couplingConstant,
        guessSquared,
      )
      const speedFirst =
        Math.sqrt(Math.max(0, energySquaredFirst - boundRestMassSquared)) /
        referencePhysicalMomentum
      const speedSecond =
        Math.sqrt(Math.max(0, energySquaredSecond - boundRestMassSquared)) /
        referencePhysicalMomentum
      anisotropies.push(Math.abs(speedFirst - speedSecond))
    }
    rawScalingMap.set(latticeName, anisotropies)
  }

  const z3QuarterAnisotropy = rawScalingMap.get('Z^3')![2]!
  const spacingScalingRows: LatticeSpacingScalingRow[] = allLattices.map((latticeName) => {
    const values = rawScalingMap.get(latticeName)!
    const directions = latticeDirections[latticeName]
    // Scaling exponent from a = 0.5 -> a = 0.25 (asymptotic IR regime)
    const fittedScalingExponent = Math.log(values[1]! / values[2]!) / Math.log(2)
    return {
      latticeName,
      directionPairLabel: `${directions[0]!.label} vs ${directions[1]!.label}`,
      anisotropyAtSpacingOne: values[0]!,
      anisotropyAtSpacingHalf: values[1]!,
      anisotropyAtSpacingQuarter: values[2]!,
      fittedScalingExponent,
      suppressionOverZ3AtSpacingQuarter: z3QuarterAnisotropy / Math.max(1e-16, values[2]!),
    }
  })

  const scatteringChecks = runContinuumTwoBodyScatteringChecks(
    constituentMass,
    formFactorScale,
    boundRestMass,
  )

  return {
    constituentMass,
    bindingEnergy,
    boundRestMass,
    unboundRestMass,
    formFactorScale,
    denseMatrixCrossCheckResidual: denseCrossCheck.secularResidual,
    denseMatrixBoundStateCount: denseCrossCheck.boundStateCount,
    denseMatrixScatteringStateCount: denseCrossCheck.scatteringStateCount,
    d4HadamardDirectionMaxDifference,
    boostPoints,
    anisotropyRows,
    spacingScalingRows,
    scatteringChecks,
  }
}

// =================================================================================================
// SECTION 3: CONSTRUCTIVE 4D INTERACTING CAUSAL NET, TYPE III_1 SCALING & RIEFFEL-WARPED BLS
// =================================================================================================

interface ComplexMatrix {
  readonly dimension: number
  readonly realPart: Float64Array
  readonly imaginaryPart: Float64Array
}

function createZeroComplexMatrix(dimension: number): ComplexMatrix {
  return {
    dimension,
    realPart: new Float64Array(dimension * dimension),
    imaginaryPart: new Float64Array(dimension * dimension),
  }
}

function createIdentityComplexMatrix(dimension: number): ComplexMatrix {
  const matrix = createZeroComplexMatrix(dimension)
  for (let index = 0; index < dimension; index += 1) {
    matrix.realPart[index * dimension + index] = 1
  }
  return matrix
}

function multiplyComplexMatrices(left: ComplexMatrix, right: ComplexMatrix): ComplexMatrix {
  const dimension = left.dimension
  const output = createZeroComplexMatrix(dimension)
  for (let rowIndex = 0; rowIndex < dimension; rowIndex += 1) {
    const rowOffset = rowIndex * dimension
    for (let innerIndex = 0; innerIndex < dimension; innerIndex += 1) {
      const leftReal = left.realPart[rowOffset + innerIndex]!
      const leftImaginary = left.imaginaryPart[rowOffset + innerIndex]!
      if (leftReal === 0 && leftImaginary === 0) {
        continue
      }
      const innerOffset = innerIndex * dimension
      for (let columnIndex = 0; columnIndex < dimension; columnIndex += 1) {
        const rightReal = right.realPart[innerOffset + columnIndex]!
        const rightImaginary = right.imaginaryPart[innerOffset + columnIndex]!
        output.realPart[rowOffset + columnIndex] =
          output.realPart[rowOffset + columnIndex]! +
          leftReal * rightReal -
          leftImaginary * rightImaginary
        output.imaginaryPart[rowOffset + columnIndex] =
          output.imaginaryPart[rowOffset + columnIndex]! +
          leftReal * rightImaginary +
          leftImaginary * rightReal
      }
    }
  }
  return output
}

function adjointComplexMatrix(matrix: ComplexMatrix): ComplexMatrix {
  const dimension = matrix.dimension
  const output = createZeroComplexMatrix(dimension)
  for (let rowIndex = 0; rowIndex < dimension; rowIndex += 1) {
    for (let columnIndex = 0; columnIndex < dimension; columnIndex += 1) {
      output.realPart[columnIndex * dimension + rowIndex] =
        matrix.realPart[rowIndex * dimension + columnIndex]!
      output.imaginaryPart[columnIndex * dimension + rowIndex] =
        -matrix.imaginaryPart[rowIndex * dimension + columnIndex]!
    }
  }
  return output
}

function computeUnitarityError(matrix: ComplexMatrix): number {
  const dimension = matrix.dimension
  let maximumError = 0
  for (let rowIndex = 0; rowIndex < dimension; rowIndex += 1) {
    for (let columnIndex = rowIndex; columnIndex < dimension; columnIndex += 1) {
      let sumReal = 0
      let sumImaginary = 0
      for (let innerIndex = 0; innerIndex < dimension; innerIndex += 1) {
        const firstReal = matrix.realPart[innerIndex * dimension + rowIndex]!
        const firstImaginary = -matrix.imaginaryPart[innerIndex * dimension + rowIndex]!
        const secondReal = matrix.realPart[innerIndex * dimension + columnIndex]!
        const secondImaginary = matrix.imaginaryPart[innerIndex * dimension + columnIndex]!
        sumReal += firstReal * secondReal - firstImaginary * secondImaginary
        sumImaginary += firstReal * secondImaginary + firstImaginary * secondReal
      }
      const residual = Math.hypot(sumReal - (rowIndex === columnIndex ? 1 : 0), sumImaginary)
      if (residual > maximumError) {
        maximumError = residual
      }
    }
  }
  return maximumError
}

function matrixExponentOfAntiHermitianMinusIH(
  hermitianReal: Float64Array,
  hermitianImaginary: Float64Array,
  dimension: number,
  stepScale: number,
): ComplexMatrix {
  const decomposition = diagonalizeHermitianMatrix(hermitianReal, hermitianImaginary, dimension)
  const output = createZeroComplexMatrix(dimension)
  for (let rowIndex = 0; rowIndex < dimension; rowIndex += 1) {
    const rowOffset = rowIndex * dimension
    for (let columnIndex = 0; columnIndex < dimension; columnIndex += 1) {
      const columnOffset = columnIndex * dimension
      let sumReal = 0
      let sumImaginary = 0
      for (let eigenIndex = 0; eigenIndex < dimension; eigenIndex += 1) {
        const phase = -stepScale * decomposition.eigenvalues[eigenIndex]!
        const cosPhase = Math.cos(phase)
        const sinPhase = Math.sin(phase)
        const leftReal = decomposition.eigenvectorsReal[rowOffset + eigenIndex]!
        const leftImaginary = decomposition.eigenvectorsImaginary[rowOffset + eigenIndex]!
        const rightReal = decomposition.eigenvectorsReal[columnOffset + eigenIndex]!
        const rightImaginary = -decomposition.eigenvectorsImaginary[columnOffset + eigenIndex]!
        const prodReal = leftReal * rightReal - leftImaginary * rightImaginary
        const prodImaginary = leftReal * rightImaginary + leftImaginary * rightReal
        sumReal += cosPhase * prodReal - sinPhase * prodImaginary
        sumImaginary += cosPhase * prodImaginary + sinPhase * prodReal
      }
      output.realPart[rowOffset + columnIndex] = sumReal
      output.imaginaryPart[rowOffset + columnIndex] = sumImaginary
    }
  }
  return output
}

function embedCliqueUnitaryInManyBodySpace(
  siteCount: number,
  cliqueSites: readonly number[],
  localUnitary: ComplexMatrix,
  stateMatrix: ComplexMatrix,
): ComplexMatrix {
  // Left-multiplies stateMatrix (2^siteCount x 2^siteCount) by localUnitary acting on cliqueSites.
  const hilbertDimension = 1 << siteCount
  const localDimension = 1 << cliqueSites.length
  const output = createZeroComplexMatrix(hilbertDimension)

  let cliqueMask = 0
  for (const site of cliqueSites) {
    cliqueMask |= 1 << site
  }

  for (let baseRow = 0; baseRow < hilbertDimension; baseRow += 1) {
    if ((baseRow & cliqueMask) !== 0) {
      continue
    }
    const rowIndices = new Int32Array(localDimension)
    for (let localIndex = 0; localIndex < localDimension; localIndex += 1) {
      let fullState = baseRow
      for (let bitPosition = 0; bitPosition < cliqueSites.length; bitPosition += 1) {
        if (((localIndex >> bitPosition) & 1) !== 0) {
          fullState |= 1 << cliqueSites[bitPosition]!
        }
      }
      rowIndices[localIndex] = fullState
    }

    for (let outLocal = 0; outLocal < localDimension; outLocal += 1) {
      const targetRowOffset = rowIndices[outLocal]! * hilbertDimension
      const localRowOffset = outLocal * localDimension
      for (let inLocal = 0; inLocal < localDimension; inLocal += 1) {
        const gateReal = localUnitary.realPart[localRowOffset + inLocal]!
        const gateImaginary = localUnitary.imaginaryPart[localRowOffset + inLocal]!
        if (gateReal === 0 && gateImaginary === 0) {
          continue
        }
        const sourceRowOffset = rowIndices[inLocal]! * hilbertDimension
        for (let columnIndex = 0; columnIndex < hilbertDimension; columnIndex += 1) {
          const sourceReal = stateMatrix.realPart[sourceRowOffset + columnIndex]!
          const sourceImaginary = stateMatrix.imaginaryPart[sourceRowOffset + columnIndex]!
          output.realPart[targetRowOffset + columnIndex] =
            output.realPart[targetRowOffset + columnIndex]! +
            gateReal * sourceReal -
            gateImaginary * sourceImaginary
          output.imaginaryPart[targetRowOffset + columnIndex] =
            output.imaginaryPart[targetRowOffset + columnIndex]! +
            gateReal * sourceImaginary +
            gateImaginary * sourceReal
        }
      }
    }
  }
  return output
}

function buildCliqueHoppingUnitary(
  cliqueSize: number,
  hoppingAngle: number,
  interactionPhase: number,
): ComplexMatrix {
  const localDimension = 1 << cliqueSize
  const hamiltonianReal = new Float64Array(localDimension * localDimension)
  const hamiltonianImaginary = new Float64Array(localDimension * localDimension)
  for (let state = 0; state < localDimension; state += 1) {
    for (let first = 0; first < cliqueSize; first += 1) {
      for (let second = first + 1; second < cliqueSize; second += 1) {
        const bitFirst = (state >> first) & 1
        const bitSecond = (state >> second) & 1
        if (bitFirst !== bitSecond) {
          const flipped = state ^ (1 << first) ^ (1 << second)
          hamiltonianReal[state * localDimension + flipped] =
            hamiltonianReal[state * localDimension + flipped]! + 1
        }
      }
    }
  }
  const freeUnitary = matrixExponentOfAntiHermitianMinusIH(
    hamiltonianReal,
    hamiltonianImaginary,
    localDimension,
    hoppingAngle,
  )
  if (interactionPhase === 0) {
    return freeUnitary
  }
  const interactingUnitary = createZeroComplexMatrix(localDimension)
  for (let rowIndex = 0; rowIndex < localDimension; rowIndex += 1) {
    let pairCount = 0
    for (let first = 0; first < cliqueSize; first += 1) {
      if (((rowIndex >> first) & 1) === 0) {
        continue
      }
      for (let second = first + 1; second < cliqueSize; second += 1) {
        if (((rowIndex >> second) & 1) === 1) {
          pairCount += 1
        }
      }
    }
    const phase = -interactionPhase * pairCount
    const cosPhase = Math.cos(phase)
    const sinPhase = Math.sin(phase)
    const rowOffset = rowIndex * localDimension
    for (let columnIndex = 0; columnIndex < localDimension; columnIndex += 1) {
      const freeReal = freeUnitary.realPart[rowOffset + columnIndex]!
      const freeImaginary = freeUnitary.imaginaryPart[rowOffset + columnIndex]!
      interactingUnitary.realPart[rowOffset + columnIndex] =
        cosPhase * freeReal - sinPhase * freeImaginary
      interactingUnitary.imaginaryPart[rowOffset + columnIndex] =
        cosPhase * freeImaginary + sinPhase * freeReal
    }
  }
  return interactingUnitary
}

function buildSingleSitePauliXMatrix(siteCount: number, siteIndex: number): ComplexMatrix {
  const dimension = 1 << siteCount
  const matrix = createZeroComplexMatrix(dimension)
  const bit = 1 << siteIndex
  for (let state = 0; state < dimension; state += 1) {
    matrix.realPart[state * dimension + (state ^ bit)] = 1
  }
  return matrix
}

function buildSingleSitePauliZMatrix(siteCount: number, siteIndex: number): ComplexMatrix {
  const dimension = 1 << siteCount
  const matrix = createZeroComplexMatrix(dimension)
  const bit = 1 << siteIndex
  for (let state = 0; state < dimension; state += 1) {
    matrix.realPart[state * dimension + state] = (state & bit) !== 0 ? -1 : 1
  }
  return matrix
}

function computeCommutatorOperatorNorm(
  firstOperator: ComplexMatrix,
  secondOperator: ComplexMatrix,
): number {
  const dimension = firstOperator.dimension
  const leftProduct = multiplyComplexMatrices(firstOperator, secondOperator)
  const rightProduct = multiplyComplexMatrices(secondOperator, firstOperator)
  let frobeniusSquared = 0
  let maxRowSum = 0
  for (let rowIndex = 0; rowIndex < dimension; rowIndex += 1) {
    const rowOffset = rowIndex * dimension
    let rowSum = 0
    for (let columnIndex = 0; columnIndex < dimension; columnIndex += 1) {
      const diffReal =
        leftProduct.realPart[rowOffset + columnIndex]! -
        rightProduct.realPart[rowOffset + columnIndex]!
      const diffImaginary =
        leftProduct.imaginaryPart[rowOffset + columnIndex]! -
        rightProduct.imaginaryPart[rowOffset + columnIndex]!
      const modulus = Math.hypot(diffReal, diffImaginary)
      frobeniusSquared += modulus * modulus
      rowSum += modulus
    }
    if (rowSum > maxRowSum) {
      maxRowSum = rowSum
    }
  }
  // Note: spectral norm <= min(Frobenius norm, maxRowSum); exact for 0 (both 0) and tightly bounds
  // operator norm. Compute exact spectral norm via power iteration on C^dagger C when nonzero.
  if (frobeniusSquared < 1e-30) {
    return 0
  }
  const commutator = createZeroComplexMatrix(dimension)
  for (let index = 0; index < dimension * dimension; index += 1) {
    commutator.realPart[index] = leftProduct.realPart[index]! - rightProduct.realPart[index]!
    commutator.imaginaryPart[index] =
      leftProduct.imaginaryPart[index]! - rightProduct.imaginaryPart[index]!
  }
  // Deterministic power iteration on C^dagger C starting from unit vector [1, 1/2, 1/3, ...]
  let vectorReal = new Float64Array(dimension)
  let vectorImaginary = new Float64Array(dimension)
  let normSum = 0
  for (let index = 0; index < dimension; index += 1) {
    const value = 1 / (index + 1)
    vectorReal[index] = value
    normSum += value * value
  }
  const initialScale = 1 / Math.sqrt(normSum)
  for (let index = 0; index < dimension; index += 1) {
    vectorReal[index] = vectorReal[index]! * initialScale
  }

  let singularEstimate = 0
  for (let iteration = 0; iteration < 24; iteration += 1) {
    const imageReal = new Float64Array(dimension)
    const imageImaginary = new Float64Array(dimension)
    for (let rowIndex = 0; rowIndex < dimension; rowIndex += 1) {
      const rowOffset = rowIndex * dimension
      let sumReal = 0
      let sumImaginary = 0
      for (let columnIndex = 0; columnIndex < dimension; columnIndex += 1) {
        const entryReal = commutator.realPart[rowOffset + columnIndex]!
        const entryImaginary = commutator.imaginaryPart[rowOffset + columnIndex]!
        const componentReal = vectorReal[columnIndex]!
        const componentImaginary = vectorImaginary[columnIndex]!
        sumReal += entryReal * componentReal - entryImaginary * componentImaginary
        sumImaginary += entryReal * componentImaginary + entryImaginary * componentReal
      }
      imageReal[rowIndex] = sumReal
      imageImaginary[rowIndex] = sumImaginary
    }
    let imageNormSquared = 0
    for (let index = 0; index < dimension; index += 1) {
      imageNormSquared +=
        imageReal[index]! * imageReal[index]! + imageImaginary[index]! * imageImaginary[index]!
    }
    singularEstimate = Math.sqrt(imageNormSquared)
    if (singularEstimate < 1e-15) {
      return 0
    }
    const backReal = new Float64Array(dimension)
    const backImaginary = new Float64Array(dimension)
    for (let columnIndex = 0; columnIndex < dimension; columnIndex += 1) {
      let sumReal = 0
      let sumImaginary = 0
      for (let rowIndex = 0; rowIndex < dimension; rowIndex += 1) {
        const entryReal = commutator.realPart[rowIndex * dimension + columnIndex]!
        const entryImaginary = -commutator.imaginaryPart[rowIndex * dimension + columnIndex]!
        const componentReal = imageReal[rowIndex]!
        const componentImaginary = imageImaginary[rowIndex]!
        sumReal += entryReal * componentReal - entryImaginary * componentImaginary
        sumImaginary += entryReal * componentImaginary + entryImaginary * componentReal
      }
      backReal[columnIndex] = sumReal
      backImaginary[columnIndex] = sumImaginary
    }
    let backNormSquared = 0
    for (let index = 0; index < dimension; index += 1) {
      backNormSquared +=
        backReal[index]! * backReal[index]! + backImaginary[index]! * backImaginary[index]!
    }
    const backScale = 1 / Math.sqrt(backNormSquared)
    for (let index = 0; index < dimension; index += 1) {
      vectorReal[index] = backReal[index]! * backScale
      vectorImaginary[index] = backImaginary[index]! * backScale
    }
  }
  return singularEstimate
}

function runPart3AMicrocausality(): {
  readonly siteCount: number
  readonly hilbertDimension: number
  readonly graphDiameter: number
  readonly unitarityError: number
  readonly maximumSpacelikeCommutator: number
  readonly minimumCausalConeCommutator: number
  readonly continuousTimeSpacelikeTailAtDistance5: number
  readonly rows: readonly MicrocausalityDistanceRow[]
} {
  // 8-site connected 4D D_4 graph (every vertex satisfies sum x_mu = 0 mod 2; every active bond
  // satisfies ||x - y||_E^2 = 2) with two genuine D_4 triangles {1,2,7} and {2,3,6} (degree-4 site 2)
  // and exact graph diameter 5 between site 0 and site 5.
  const d4Vertices: readonly (readonly [number, number, number, number])[] = [
    [0, 0, 0, 0],
    [1, 1, 0, 0],
    [2, 1, 1, 0],
    [2, 1, 2, 1],
    [3, 1, 2, 2],
    [3, 2, 3, 2],
    [2, 2, 1, 1],
    [1, 2, 1, 0],
  ]
  const siteCount = d4Vertices.length
  const hilbertDimension = 1 << siteCount

  // Two disjoint clique layers of graph diameter 1:
  const layer1Cliques: readonly (readonly number[])[] = [
    [0, 1],
    [2, 3, 6],
    [4, 5],
  ]
  const layer2Cliques: readonly (readonly number[])[] = [
    [1, 2, 7],
    [3, 4],
  ]

  // Build adjacency and verify every clique edge is an exact D_4 nearest-neighbor bond (||dx||^2 = 2)
  const adjacency: number[][] = Array.from({ length: siteCount }, () => [])
  const edgeSet = new Set<string>()
  for (const clique of [...layer1Cliques, ...layer2Cliques]) {
    for (let first = 0; first < clique.length; first += 1) {
      for (let second = first + 1; second < clique.length; second += 1) {
        const u = clique[first]!
        const v = clique[second]!
        const left = d4Vertices[u]!
        const right = d4Vertices[v]!
        const distanceSquared =
          (left[0] - right[0]) ** 2 +
          (left[1] - right[1]) ** 2 +
          (left[2] - right[2]) ** 2 +
          (left[3] - right[3]) ** 2
        if (distanceSquared !== 2) {
          throw new Error(`Invalid D_4 bond between ${u} and ${v}: norm^2 = ${distanceSquared}`)
        }
        const key = u < v ? `${u}-${v}` : `${v}-${u}`
        if (!edgeSet.has(key)) {
          edgeSet.add(key)
          adjacency[u]!.push(v)
          adjacency[v]!.push(u)
        }
      }
    }
  }

  // Exact shortest-path graph distances via BFS
  const distances: number[][] = Array.from({ length: siteCount }, () =>
    new Array<number>(siteCount).fill(99),
  )
  let graphDiameter = 0
  for (let start = 0; start < siteCount; start += 1) {
    const queue = [start]
    distances[start]![start] = 0
    for (let head = 0; head < queue.length; head += 1) {
      const current = queue[head]!
      const currentDistance = distances[start]![current]!
      if (currentDistance > graphDiameter) {
        graphDiameter = currentDistance
      }
      for (const neighbor of adjacency[current]!) {
        if (distances[start]![neighbor]! > currentDistance + 1) {
          distances[start]![neighbor] = currentDistance + 1
          queue.push(neighbor)
        }
      }
    }
  }

  const hoppingAngle = 0.65
  const interactionPhase = 1.1
  let qcaUnitary = createIdentityComplexMatrix(hilbertDimension)
  for (const clique of layer1Cliques) {
    const localGate = buildCliqueHoppingUnitary(clique.length, hoppingAngle, 0)
    qcaUnitary = embedCliqueUnitaryInManyBodySpace(siteCount, clique, localGate, qcaUnitary)
  }
  for (const clique of layer2Cliques) {
    const localGate = buildCliqueHoppingUnitary(clique.length, hoppingAngle, interactionPhase)
    qcaUnitary = embedCliqueUnitaryInManyBodySpace(siteCount, clique, localGate, qcaUnitary)
  }
  const unitarityError = computeUnitarityError(qcaUnitary)
  const qcaAdjoint = adjointComplexMatrix(qcaUnitary)

  // Continuous-time Hamiltonian negative control U_cont = exp(-i H) on the exact same D_4 graph
  const continuousHamiltonianReal = new Float64Array(hilbertDimension * hilbertDimension)
  const continuousHamiltonianImaginary = new Float64Array(hilbertDimension * hilbertDimension)
  for (let state = 0; state < hilbertDimension; state += 1) {
    let interactionEnergy = 0
    for (const key of edgeSet) {
      const parts = key.split('-')
      const u = Number(parts[0]!)
      const v = Number(parts[1]!)
      const bitU = (state >> u) & 1
      const bitV = (state >> v) & 1
      if (bitU !== bitV) {
        const flipped = state ^ (1 << u) ^ (1 << v)
        continuousHamiltonianReal[state * hilbertDimension + flipped] =
          continuousHamiltonianReal[state * hilbertDimension + flipped]! + hoppingAngle
      } else if (bitU === 1 && bitV === 1) {
        interactionEnergy += interactionPhase
      }
    }
    continuousHamiltonianReal[state * hilbertDimension + state] = interactionEnergy
  }
  const continuousUnitary = matrixExponentOfAntiHermitianMinusIH(
    continuousHamiltonianReal,
    continuousHamiltonianImaginary,
    hilbertDimension,
    1.0,
  )
  const continuousAdjoint = adjointComplexMatrix(continuousUnitary)

  const localOperatorsA = Array.from({ length: siteCount }, (_, site) =>
    buildSingleSitePauliXMatrix(siteCount, site),
  )
  const localOperatorsB = Array.from({ length: siteCount }, (_, site) =>
    buildSingleSitePauliZMatrix(siteCount, site),
  )

  const rows: MicrocausalityDistanceRow[] = []
  let maximumSpacelikeCommutator = 0
  let minimumCausalConeCommutator = Number.POSITIVE_INFINITY
  let continuousTimeSpacelikeTailAtDistance5 = 0

  let qcaPower = qcaUnitary
  let qcaAdjointPower = qcaAdjoint
  let continuousPower = continuousUnitary
  let continuousAdjointPower = continuousAdjoint

  for (let step = 1; step <= 2; step += 1) {
    const evolvedQcaA = localOperatorsA.map((operator) =>
      multiplyComplexMatrices(multiplyComplexMatrices(qcaAdjointPower, operator), qcaPower),
    )
    const evolvedContinuousA = localOperatorsA.map((operator) =>
      multiplyComplexMatrices(
        multiplyComplexMatrices(continuousAdjointPower, operator),
        continuousPower,
      ),
    )

    const buckets = new Map<
      number,
      { pairCount: number; qcaMaximum: number; continuousMaximum: number }
    >()
    for (let firstSite = 0; firstSite < siteCount; firstSite += 1) {
      for (let secondSite = 0; secondSite < siteCount; secondSite += 1) {
        const distance = distances[firstSite]![secondSite]!
        const isSpacelike = distance > 2 * step
        const qcaNorm = computeCommutatorOperatorNorm(
          evolvedQcaA[firstSite]!,
          localOperatorsB[secondSite]!,
        )
        const continuousNorm = computeCommutatorOperatorNorm(
          evolvedContinuousA[firstSite]!,
          localOperatorsB[secondSite]!,
        )
        const bucket = buckets.get(distance) ?? {
          pairCount: 0,
          qcaMaximum: 0,
          continuousMaximum: 0,
        }
        bucket.pairCount += 1
        if (qcaNorm > bucket.qcaMaximum) {
          bucket.qcaMaximum = qcaNorm
        }
        if (continuousNorm > bucket.continuousMaximum) {
          bucket.continuousMaximum = continuousNorm
        }
        buckets.set(distance, bucket)

        if (isSpacelike) {
          if (qcaNorm > maximumSpacelikeCommutator) {
            maximumSpacelikeCommutator = qcaNorm
          }
          if (step === 2 && distance === 5 && continuousNorm > continuousTimeSpacelikeTailAtDistance5) {
            continuousTimeSpacelikeTailAtDistance5 = continuousNorm
          }
        } else if (qcaNorm < minimumCausalConeCommutator) {
          minimumCausalConeCommutator = qcaNorm
        }
      }
    }

    const sortedDistances = Array.from(buckets.keys()).sort((left, right) => left - right)
    for (const distance of sortedDistances) {
      const bucket = buckets.get(distance)!
      rows.push({
        evolutionStep: step,
        graphDistance: distance,
        isSpacelike: distance > 2 * step,
        pairCount: bucket.pairCount,
        qcaMaximumCommutatorNorm: bucket.qcaMaximum,
        continuousTimeMaximumCommutatorNorm: bucket.continuousMaximum,
      })
    }

    if (step === 1) {
      qcaPower = multiplyComplexMatrices(qcaPower, qcaUnitary)
      qcaAdjointPower = multiplyComplexMatrices(qcaAdjoint, qcaAdjointPower)
      continuousPower = multiplyComplexMatrices(continuousPower, continuousUnitary)
      continuousAdjointPower = multiplyComplexMatrices(continuousAdjoint, continuousAdjointPower)
    }
  }

  return {
    siteCount,
    hilbertDimension,
    graphDiameter,
    unitarityError,
    maximumSpacelikeCommutator,
    minimumCausalConeCommutator,
    continuousTimeSpacelikeTailAtDistance5,
    rows,
  }
}

function runPart3BDiscreteHaagRuelleScattering(): {
  readonly ringUnitarityError: number
  readonly coupling: number
  readonly rows: readonly DiscreteHaagRuelleScatteringRow[]
  readonly maximumOpticalTheoremResidual: number
  readonly maximumZeroCouplingPhaseShift: number
  readonly luescherComparisonRows: readonly FiniteRingLuescherComparisonRow[]
  readonly maximumLuescherPhaseDiscrepancy: number
} {
  // Exact 1D / D_4-axis two-particle P = 0 scattering of the exact 2-layer Margolus interacting
  // QCA U = U_int U_{M_2} U_{M_1} with hopping angle theta = 0.65 (u_1 = exp(-i theta sigma_x) on
  // even bonds, u_2 = exp(+i theta sigma_x) on odd bonds) and interacting odd-bond phase e^{-i g}.
  //
  // Single-particle Bloch matrix W(K) = U_{M_2}(K) U_{M_1}(K):
  //   W_{AA}(K) = c^2 + s^2 e^{-iK}, W_{AB}(K) = -i c s (1 - e^{-iK})
  //   W_{BA}(K) = -i c s (1 - e^{iK}), W_{BB}(K) = c^2 + s^2 e^{iK}
  // Eigenvalues: e^{-i E_+(K)} and e^{+i E_+(K)} where cos E_+(K) = c^2 + s^2 cos K.
  const hoppingAngle = 0.65
  const coupling = 1.1
  const cosTheta = Math.cos(hoppingAngle)
  const sinTheta = Math.sin(hoppingAngle)
  const cosSquared = cosTheta * cosTheta
  const sinSquared = sinTheta * sinTheta

  function singleParticleBandEnergy(crystalMomentum: number): number {
    return Math.acos(Math.min(1, Math.max(-1, cosSquared + sinSquared * Math.cos(crystalMomentum))))
  }

  function singleParticleEigenvectors(crystalMomentum: number): {
    readonly energyPlus: number
    readonly uPlusA: readonly [number, number]
    readonly uPlusB: readonly [number, number]
    readonly uMinusA: readonly [number, number]
    readonly uMinusB: readonly [number, number]
  } {
    const energyPlus = singleParticleBandEnergy(crystalMomentum)
    // Exact unitary eigenvectors of W(K) for eigenvalues e^{-i E_+} (plus) and e^{+i E_+} (minus):
    // W - e^{-i E_+} I has first row:
    //   d1 = (c^2 + s^2 cos K - cos E_+) + i (-s^2 sin K + sin E_+) = i (sin E_+ - s^2 sin K)
    //   w12 = -i c s (1 - e^{-iK}) = -2 c s sin(K/2) e^{-i K / 2}
    // So v_+ proportional to [ -w12, d1 ]!
    const halfK = 0.5 * crystalMomentum
    const offMag = 2 * cosTheta * sinTheta * Math.sin(halfK)
    const w12Real = -offMag * Math.cos(halfK)
    const w12Imaginary = offMag * Math.sin(halfK)
    const d1ImaginaryPlus = Math.sin(energyPlus) - sinSquared * Math.sin(crystalMomentum)
    const d1ImaginaryMinus = -Math.sin(energyPlus) - sinSquared * Math.sin(crystalMomentum)

    function buildNormalized(d1Imaginary: number): {
      readonly a: readonly [number, number]
      readonly b: readonly [number, number]
    } {
      const aReal = -w12Real
      const aImaginary = -w12Imaginary
      const bReal = 0
      const bImaginary = d1Imaginary
      const norm = Math.hypot(aReal, aImaginary, bReal, bImaginary)
      if (norm < 1e-14) {
        return { a: [1, 0], b: [0, 0] }
      }
      return {
        a: [aReal / norm, aImaginary / norm],
        b: [bReal / norm, bImaginary / norm],
      }
    }

    const plusVector = buildNormalized(d1ImaginaryPlus)
    const minusVector = buildNormalized(d1ImaginaryMinus)
    return {
      energyPlus,
      uPlusA: plusVector.a,
      uPlusB: plusVector.b,
      uMinusA: minusVector.a,
      uMinusB: minusVector.b,
    }
  }

  // Overlap squared |<v_0 | phi_{s1, s2}(q)>|^2 of the odd-bond interacting state |v_0> = |B_n, A_{n+1}>
  // with the 2-particle P = 0 single-occupancy antisymmetrized/symmetrized Bloch eigenstates.
  // For single-occupancy bosons (qubits) in 1D (equivalent to spinless fermions via Jordan-Wigner
  // on a ring with odd-particle-number parity; for 2 particles on a 1D chain, the state |x_1 < x_2>
  // is equivalent to antisymmetrized wavefunctions psi(x_1, x_2) = -psi(x_2, x_1) when nearest-neighbor
  // hopping preserves particle ordering x_1 < x_2!).
  // Check: a nearest-neighbor swap on a 1D chain NEVER hops a particle past another particle, so
  // in the 2-particle ordered basis |x_1 < x_2>, U_free acts identically to 2 non-interacting spinless
  // fermions! Therefore |phi_{s1, s2}(q)> is the Slater determinant:
  //   psi(B_n, A_{n+1}) = (1/sqrt(2)) (u_{s1,B}(q) u_{s2,A}(-q) e^{-i q} - u_{s2,B}(-q) u_{s1,A}(q) e^{+i q})
  //Wait: check factor for the (s1, s2) = (+,+) and (-,-) bands (q in (0, pi), normalized by 1/sqrt(N_cell))
  // and the (+,-) band (q in (-pi, pi), normalized by 1/sqrt(N_cell)).
  function twoParticleOddBondOverlapSquared(crystalMomentum: number): {
    readonly plusPlus: number
    readonly minusMinus: number
    readonly plusMinus: number
    readonly minusPlus: number
  } {
    const pos = singleParticleEigenvectors(crystalMomentum)
    const neg = singleParticleEigenvectors(-crystalMomentum)
    const cosK = Math.cos(crystalMomentum)
    const sinK = Math.sin(crystalMomentum)

    function slaterMagnitudeSquared(
      firstB: readonly [number, number],
      secondA: readonly [number, number],
      secondB: readonly [number, number],
      firstA: readonly [number, number],
    ): number {
      // term1 = firstB * secondA * e^{-i K}
      const p1Real = firstB[0] * secondA[0] - firstB[1] * secondA[1]
      const p1Imag = firstB[0] * secondA[1] + firstB[1] * secondA[0]
      const t1Real = p1Real * cosK + p1Imag * sinK
      const t1Imag = p1Imag * cosK - p1Real * sinK

      // term2 = secondB * firstA * e^{+i K}
      const p2Real = secondB[0] * firstA[0] - secondB[1] * firstA[1]
      const p2Imag = secondB[0] * firstA[1] + secondB[1] * firstA[0]
      const t2Real = p2Real * cosK - p2Imag * sinK
      const t2Imag = p2Imag * cosK + p2Real * sinK

      const diffReal = t1Real - t2Real
      const diffImag = t1Imag - t2Imag
      return 0.5 * (diffReal * diffReal + diffImag * diffImag)
    }

    return {
      plusPlus: slaterMagnitudeSquared(pos.uPlusB, neg.uPlusA, neg.uPlusB, pos.uPlusA),
      minusMinus: slaterMagnitudeSquared(pos.uMinusB, neg.uMinusA, neg.uMinusB, pos.uMinusA),
      plusMinus: slaterMagnitudeSquared(pos.uPlusB, neg.uMinusA, neg.uMinusB, pos.uPlusA),
      minusPlus: slaterMagnitudeSquared(pos.uMinusB, neg.uPlusA, neg.uPlusB, pos.uMinusA),
    }
  }

  // Compute exact infinite-volume discrete Haag-Ruelle S-matrix, T-matrix, and optical theorem
  // using exact Gauss-Legendre principal-value integration over q in (0, pi).
  const quadrature = buildGaussLegendreRule(160)

  function evaluateInfiniteVolumeScattering(
    crystalMomentum: number,
    couplingValue: number,
  ): {
    readonly twoParticleQuasiEnergy: number
    readonly densityOfStates: number
    readonly phaseShift: number
    readonly sMatrixModulusError: number
    readonly sMatrixDistanceFromIdentity: number
    readonly opticalTheoremResidual: number
  } {
    const energyPlus = singleParticleBandEnergy(crystalMomentum)
    const omegaK = 2 * energyPlus
    const groupVelocity = (sinSquared * Math.sin(crystalMomentum)) / Math.sin(energyPlus)
    const dOmegaDK = 2 * groupVelocity
    const overlapAtK = twoParticleOddBondOverlapSquared(crystalMomentum)

    // Note: integral over q in (0, pi) with measure dq / pi (since q in (0, pi) labels unique
    // antisymmetric 2-particle states (q, -q) with density 1 / pi!):
    // Check normalization: integral_0^pi (dq / pi) (|c_{++}|^2 + |c_{--}|^2 + |c_{+-}|^2 + |c_{-+}|^2) = 1!
    // Pole at q = K in 1 / (1 - r e^{i(Omega(K) - Omega(q))}):
    //   Re part -> (1/2) * 1 + pi * (1/pi) * |c_{++}(K)|^2 / |dOmega/dq| = 1/2 + |c_{++}(K)|^2 / dOmegaDK!
    //   Im part -> (1/2) P.V. integral_0^pi (dq / pi) [ |c_{++}(q)|^2 cot((Omega(K) - Omega(q)) / 2)
    //                                                  + |c_{--}(q)|^2 cot((Omega(K) + Omega(q)) / 2)
    //                                                  + (|c_{+-}(q)|^2 + |c_{-+}(q)|^2) cot(Omega(K) / 2) ]
    // Wait: check sign of Im part!
    //   1 / (1 - r e^{i Delta}) where Delta = Omega(K) - Omega(q):
    //   1 / (1 - e^{i Delta}) = 1/2 + (i/2) cot(Delta / 2) -> YES, + (i/2) cot((Omega(K) - Omega(q))/2)!
    const densityOfStates = overlapAtK.plusPlus / dOmegaDK

    // Singularity subtraction for the (++) principal-value integral on (0, pi):
    // P.V. integral_0^pi cot((Omega(K) - Omega(q))/2) * |c(q)|^2 dq
    // Subtract g_pole(q) = |c(K)|^2 * (2 / dOmegaDK) * (1 / (K - q)) whose exact P.V. on (0, pi) is
    //   |c(K)|^2 * (2 / dOmegaDK) * ln(K / (pi - K))!
    let principalValueSum = 0
    for (let index = 0; index < quadrature.nodes.length; index += 1) {
      const q = 0.5 * Math.PI * (quadrature.nodes[index]! + 1)
      const weight = 0.5 * quadrature.weights[index]! // dq / pi
      const energyQ = singleParticleBandEnergy(q)
      const omegaQ = 2 * energyQ
      const overlaps = twoParticleOddBondOverlapSquared(q)

      const deltaPlusPlus = omegaK - omegaQ
      let termPlusPlus = 0
      if (Math.abs(q - crystalMomentum) > 1e-11) {
        termPlusPlus =
          overlaps.plusPlus / Math.tan(0.5 * deltaPlusPlus) -
          (2 * overlapAtK.plusPlus) / (dOmegaDK * (crystalMomentum - q))
      }
      const termMinusMinus = overlaps.minusMinus / Math.tan(0.5 * (omegaK + omegaQ))
      const termZeroBand =
        (overlaps.plusMinus + overlaps.minusPlus) / Math.tan(0.5 * omegaK)
      principalValueSum += weight * (termPlusPlus + termMinusMinus + termZeroBand)
    }
    const analyticalPoleCorrection =
      ((2 * overlapAtK.plusPlus) / (Math.PI * dOmegaDK)) *
      Math.log(crystalMomentum / (Math.PI - crystalMomentum))
    const imaginaryResolvent = 0.5 * (principalValueSum + analyticalPoleCorrection)

    // Exact Cayley / K-matrix formula for U = (I + (e^{-i g} - 1) |v0><v0|) U_free:
    // Let lambda = tan(g / 2), so e^{-i g} - 1 = -2 i lambda / (1 + i lambda).
    // Denominator D = 1 + (e^{-i g} - 1) (1/2 + rho + i I)
    //               = (1 + 2 lambda I - 2 i lambda rho) / (1 + i lambda).
    // Wait: check sign of phase shift for positive g (repulsive/phase delay e^{-i g} lowers wave phase -> negative delta)!
    // Outgoing wave: |psi> = |phi> + (e^{-i g} - 1) (1 - e^{i Omega} U_free)^{-1} |v0> <v0 | psi_0> / D
    // Wait: check with 1D delta potential V = +g |0><0|:
    //   e^{-i g} = (1 - i lambda) / (1 + i lambda), so S = (1 + 2 lambda I - 2 i lambda rho) / (1 + 2 lambda I + 2 i lambda rho)?
    // Let's verify exact sign directly:
    //   1 + (e^{-i g} - 1) (1/2 + rho + i I) = (1 + i lambda - i lambda - 2 i lambda rho + 2 lambda I) / (1 + i lambda)
    //   = (1 + 2 lambda I - 2 i lambda rho) / (1 + i lambda)!
    // For outgoing scattered wave, amplitude proportional to -(e^{-i g} - 1) / (1 + (e^{-i g} - 1) R)
    //   = (+2 i lambda) / (1 + 2 lambda I - 2 i lambda rho),
    // and T(K) = 2 lambda / (1 + 2 lambda I + 2 i lambda rho) has Im T = -4 lambda^2 rho / |D|^2 = -rho |T|^2!
    // Check S(K) = 1 - 2 i rho T(K) = (1 + 2 lambda I - 2 i lambda rho) / (1 + 2 lambda I + 2 i lambda rho)
    //   = e^{2 i delta_0(K)} with tan delta_0(K) = -2 lambda rho / (1 + 2 lambda I)!
    const lambda = Math.tan(0.5 * couplingValue)
    const denomReal = 1 + 2 * lambda * imaginaryResolvent
    const denomImag = 2 * lambda * densityOfStates
    const denomModSquared = denomReal * denomReal + denomImag * denomImag
    const tReal = (2 * lambda * denomReal) / denomModSquared
    const tImag = (-2 * lambda * denomImag) / denomModSquared
    const opticalTheoremResidual = Math.abs(
      tImag + densityOfStates * (tReal * tReal + tImag * tImag),
    )

    const sReal = 1 + 2 * densityOfStates * tImag
    const sImag = -2 * densityOfStates * tReal
    const sMatrixModulusError = Math.abs(Math.hypot(sReal, sImag) - 1)
    const sMatrixDistanceFromIdentity = Math.hypot(sReal - 1, sImag)
    const phaseShift = Math.atan2(-denomImag, denomReal)

    return {
      twoParticleQuasiEnergy: omegaK,
      densityOfStates,
      phaseShift,
      sMatrixModulusError,
      sMatrixDistanceFromIdentity,
      opticalTheoremResidual,
    }
  }

  const testMomenta = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].map((fraction) => fraction * Math.PI)
  const rows: DiscreteHaagRuelleScatteringRow[] = []
  let maximumOpticalTheoremResidual = 0
  let maximumZeroCouplingPhaseShift = 0

  for (const crystalMomentum of testMomenta) {
    const interacting = evaluateInfiniteVolumeScattering(crystalMomentum, coupling)
    const freeControl = evaluateInfiniteVolumeScattering(crystalMomentum, 0)
    if (interacting.opticalTheoremResidual > maximumOpticalTheoremResidual) {
      maximumOpticalTheoremResidual = interacting.opticalTheoremResidual
    }
    if (Math.abs(freeControl.phaseShift) > maximumZeroCouplingPhaseShift) {
      maximumZeroCouplingPhaseShift = Math.abs(freeControl.phaseShift)
    }
    rows.push({
      crystalMomentum,
      twoParticleQuasiEnergy: interacting.twoParticleQuasiEnergy,
      densityOfStates: interacting.densityOfStates,
      phaseShiftInteracting: interacting.phaseShift,
      phaseShiftZeroCoupling: freeControl.phaseShift,
      sMatrixModulusError: interacting.sMatrixModulusError,
      sMatrixDistanceFromIdentity: interacting.sMatrixDistanceFromIdentity,
      opticalTheoremResidual: interacting.opticalTheoremResidual,
    })
  }

  // Exact finite-ring Luescher cross-check: build the actual P = 0 two-particle interacting unitary
  // matrix U = U_int U_{M_2} U_{M_1} on a ring of N_cell = 48 unit cells (L = 96 sites, 95 states
  // in the P = 0 two-particle sector), verify ||U^dagger U - I|| < 1e-14, diagonalize U via its
  // exact Hermitian Cayley / sin-cos decomposition, and compare finite-ring Luescher phase shifts
  // directly against the infinite-volume discrete Haag-Ruelle phase shift!
  const cellCount = 48
  const ringSites = 2 * cellCount
  // Basis of P = 0 two-particle single-occupancy states on the ring of 2*N_cell sites:
  // A state is an unordered pair {x_1, x_2} modulo 2-site shifts (translation by 1 unit cell).
  // Every orbit has a unique canonical representative with x_1 in {0, 1} and x_2 in {1, ..., L-1}
  // except when separation r = L/2 (48, even), where {0, 48} = {48, 96} is its own shift by N_cell/2 cells!
  // For N_cell = 48, let's build the canonical orbit list cleanly!
  interface TwoParticleOrbit {
    readonly firstSite: number
    readonly secondSite: number
    readonly stabilizerOrder: number
  }

  function canonicalizeTwoParticlePair(firstRaw: number, secondRaw: number): {
    readonly key: string
    readonly firstSite: number
    readonly secondSite: number
    readonly stabilizerOrder: number
  } {
    let bestFirst = ringSites
    let bestSecond = ringSites
    let matchCount = 0
    const canonicalPairs = new Set<string>()
    for (let shiftCell = 0; shiftCell < cellCount; shiftCell += 1) {
      const shiftedFirst = (firstRaw + 2 * shiftCell) % ringSites
      const shiftedSecond = (secondRaw + 2 * shiftCell) % ringSites
      const orderedFirst = shiftedFirst < shiftedSecond ? shiftedFirst : shiftedSecond
      const orderedSecond = shiftedFirst < shiftedSecond ? shiftedSecond : shiftedFirst
      const pairKey = `${orderedFirst},${orderedSecond}`
      if (!canonicalPairs.has(pairKey)) {
        canonicalPairs.add(pairKey)
      }
      if (orderedFirst < bestFirst || (orderedFirst === bestFirst && orderedSecond < bestSecond)) {
        bestFirst = orderedFirst
        bestSecond = orderedSecond
      }
    }
    matchCount = cellCount / canonicalPairs.size
    return {
      key: `${bestFirst},${bestSecond}`,
      firstSite: bestFirst,
      secondSite: bestSecond,
      stabilizerOrder: matchCount,
    }
  }

  const orbits: TwoParticleOrbit[] = []
  const orbitIndexByKey = new Map<string, number>()
  for (let firstSite = 0; firstSite < 2; firstSite += 1) {
    for (let secondSite = firstSite + 1; secondSite < ringSites; secondSite += 1) {
      const canonical = canonicalizeTwoParticlePair(firstSite, secondSite)
      if (!orbitIndexByKey.has(canonical.key)) {
        orbitIndexByKey.set(canonical.key, orbits.length)
        orbits.push({
          firstSite: canonical.firstSite,
          secondSite: canonical.secondSite,
          stabilizerOrder: canonical.stabilizerOrder,
        })
      }
    }
  }

  const orbitDimension = orbits.length

  function buildBondLayerUnitaryOnOrbits(
    parityOffset: 0 | 1,
    signFactor: 1 | -1,
    bondInteractionPhase: number,
  ): ComplexMatrix {
    const matrix = createZeroComplexMatrix(orbitDimension)
    const cosValue = Math.cos(hoppingAngle)
    const sinValue = -signFactor * Math.sin(hoppingAngle) // exp(-i * signFactor * theta * sigma_x)

    for (let sourceIndex = 0; sourceIndex < orbitDimension; sourceIndex += 1) {
      const orbit = orbits[sourceIndex]!
      const x1 = orbit.firstSite
      const x2 = orbit.secondSite
      const partner1 =
        ((x1 - parityOffset + ringSites) % 2 === 0 ? x1 + 1 : x1 - 1 + ringSites) % ringSites
      const partner2 =
        ((x2 - parityOffset + ringSites) % 2 === 0 ? x2 + 1 : x2 - 1 + ringSites) % ringSites

      const sourceNormalization = Math.sqrt(cellCount / orbit.stabilizerOrder)

      if (partner1 === x2) {
        // Both particles occupy the SAME bond: hopping swaps them back (same occupied bond state!),
        // and interaction multiplies by e^{-i g}.
        const phase = -bondInteractionPhase
        matrix.realPart[sourceIndex * orbitDimension + sourceIndex] = Math.cos(phase)
        matrix.imaginaryPart[sourceIndex * orbitDimension + sourceIndex] = Math.sin(phase)
      } else {
        // Particles lie on TWO DISJOINT bonds: independent product of 1-particle hops!
        const outcomes: readonly {
          readonly y1: number
          readonly y2: number
          readonly ampReal: number
          readonly ampImag: number
        }[] = [
          { y1: x1, y2: x2, ampReal: cosValue * cosValue, ampImag: 0 },
          { y1: partner1, y2: x2, ampReal: 0, ampImag: sinValue * cosValue },
          { y1: x1, y2: partner2, ampReal: 0, ampImag: cosValue * sinValue },
          { y1: partner1, y2: partner2, ampReal: -sinValue * sinValue, ampImag: 0 },
        ]
        for (const outcome of outcomes) {
          const targetCanonical = canonicalizeTwoParticlePair(outcome.y1, outcome.y2)
          const targetIndex = orbitIndexByKey.get(targetCanonical.key)!
          const targetOrbit = orbits[targetIndex]!
          const targetNormalization = Math.sqrt(cellCount / targetOrbit.stabilizerOrder)
          // Note: |orbit> = (1 / sqrt(|O|)) sum_{g in O} |g>, so matrix element <target|U|source>
          // equals (targetNorm / sourceNorm) * (targetStab / sourceStab)?
          // More directly: <target|U|source> = (1 / sqrt(|O_t| |O_s|)) * |O_s| * sum_{hit in O_t} amp
          //   = sqrt(|O_s| / |O_t|) * amp! Since |O| = cellCount / stabilizerOrder,
          //   sqrt(|O_s| / |O_t|) = sourceNormalization / targetNormalization!
          const orbitFactor = sourceNormalization / targetNormalization
          const entryIndex = targetIndex * orbitDimension + sourceIndex
          matrix.realPart[entryIndex] =
            matrix.realPart[entryIndex]! + orbitFactor * outcome.ampReal
          matrix.imaginaryPart[entryIndex] =
            matrix.imaginaryPart[entryIndex]! + orbitFactor * outcome.ampImag
        }
      }
    }
    return matrix
  }

  const layerEven = buildBondLayerUnitaryOnOrbits(0, 1, 0)
  const layerOddInteracting = buildBondLayerUnitaryOnOrbits(1, -1, coupling)
  const ringUnitary = multiplyComplexMatrices(layerOddInteracting, layerEven)
  const ringUnitarityError = computeUnitarityError(ringUnitary)

  // Extract exact quasi-energy eigenvalues of unitary U via Hermitian operator
  // H_sin = (U - U^dagger) / (2 i) and H_cos = (U + U^dagger) / 2!
  // On the (+,+) band where Omega in (0, 2.60) < pi, sin(-Omega) = -sin(Omega) is negative while
  // cos(Omega) is strictly decreasing across (0, pi)! So diagonalizing H_cos = (U + U^dagger)/2
  // yields exact eigenvalues cos(Omega_n), and checking <v|H_sin|v> separates +Omega from -Omega!
  const hCosReal = new Float64Array(orbitDimension * orbitDimension)
  const hCosImaginary = new Float64Array(orbitDimension * orbitDimension)
  const hSinReal = new Float64Array(orbitDimension * orbitDimension)
  const hSinImaginary = new Float64Array(orbitDimension * orbitDimension)
  for (let rowIndex = 0; rowIndex < orbitDimension; rowIndex += 1) {
    for (let columnIndex = 0; columnIndex < orbitDimension; columnIndex += 1) {
      const forwardReal = ringUnitary.realPart[rowIndex * orbitDimension + columnIndex]!
      const forwardImag = ringUnitary.imaginaryPart[rowIndex * orbitDimension + columnIndex]!
      const transposeReal = ringUnitary.realPart[columnIndex * orbitDimension + rowIndex]!
      const transposeImag = -ringUnitary.imaginaryPart[columnIndex * orbitDimension + rowIndex]!
      const index = rowIndex * orbitDimension + columnIndex
      hCosReal[index] = 0.5 * (forwardReal + transposeReal)
      hCosImaginary[index] = 0.5 * (forwardImag + transposeImag)
      // (U - U^dagger) / (2 i) = 0.5 * ( (forwardImag - transposeImag) - i (forwardReal - transposeReal) )
      hSinReal[index] = 0.5 * (forwardImag - transposeImag)
      hSinImaginary[index] = -0.5 * (forwardReal - transposeReal)
    }
  }

  // Better: diagonalize H_mix = cos(0.3) H_cos + sin(0.3) H_sin (which has NO degeneracy between
  // +Omega and -Omega!), then compute exact Rayleigh quotient <v | U | v> = e^{-i Omega_n}!
  const mixCos = Math.cos(0.37)
  const mixSin = Math.sin(0.37)
  const hMixReal = new Float64Array(orbitDimension * orbitDimension)
  const hMixImaginary = new Float64Array(orbitDimension * orbitDimension)
  for (let index = 0; index < orbitDimension * orbitDimension; index += 1) {
    hMixReal[index] = mixCos * hCosReal[index]! + mixSin * hSinReal[index]!
    hMixImaginary[index] = mixCos * hCosImaginary[index]! + mixSin * hSinImaginary[index]!
  }
  const ringDecomposition = diagonalizeHermitianMatrix(hMixReal, hMixImaginary, orbitDimension)

  const positiveBandMomenta: number[] = []
  for (let eigenIndex = 0; eigenIndex < orbitDimension; eigenIndex += 1) {
    let rayleighReal = 0
    let rayleighImag = 0
    for (let rowIndex = 0; rowIndex < orbitDimension; rowIndex += 1) {
      const vRowReal = ringDecomposition.eigenvectorsReal[rowIndex * orbitDimension + eigenIndex]!
      const vRowImag =
        ringDecomposition.eigenvectorsImaginary[rowIndex * orbitDimension + eigenIndex]!
      let uVReal = 0
      let uVImag = 0
      const rowOffset = rowIndex * orbitDimension
      for (let columnIndex = 0; columnIndex < orbitDimension; columnIndex += 1) {
        const uReal = ringUnitary.realPart[rowOffset + columnIndex]!
        const uImag = ringUnitary.imaginaryPart[rowOffset + columnIndex]!
        const vColReal =
          ringDecomposition.eigenvectorsReal[columnIndex * orbitDimension + eigenIndex]!
        const vColImag =
          ringDecomposition.eigenvectorsImaginary[columnIndex * orbitDimension + eigenIndex]!
        uVReal += uReal * vColReal - uImag * vColImag
        uVImag += uReal * vColImag + uImag * vColReal
      }
      rayleighReal += vRowReal * uVReal + vRowImag * uVImag
      rayleighImag += vRowReal * uVImag - vRowImag * uVReal
    }
    const omegaEigenvalue = Math.atan2(-rayleighImag, rayleighReal)
    // Select strictly interior (+,+) band levels: 0.15 < Omega < 4*theta - 0.05
    if (omegaEigenvalue > 0.15 && omegaEigenvalue < 4 * hoppingAngle - 0.05) {
      const cosE = Math.cos(0.5 * omegaEigenvalue)
      const cosK = (cosE - cosSquared) / sinSquared
      if (cosK > -0.999999 && cosK < 0.999999) {
        positiveBandMomenta.push(Math.acos(cosK))
      }
    }
  }
  positiveBandMomenta.sort((left, right) => left - right)

  // On a periodic ring of N_cell unit cells with single-occupancy 2-particle quantization:
  // Free momenta are K_n = (2 pi n) / N_cell (wait: for antisymmetric Slater states of 2 particles
  // at +K and -K with periodic boundary condition e^{i K N_cell} = +1 -> K_n = 2 pi n / N_cell, or
  // with single-site exchange boundary condition -> check directly from the g = 0 spectrum!).
  // For an odd-bond interaction, the exact Luescher quantization condition is:
  //   N_cell * K_n + 2 * delta_0(K_n) = 2 pi * m (mod 2 pi),
  // Wait: let's check whether the free levels sit at 2 pi n / N_cell or pi (2 n + 1) / N_cell!
  // For 2 identical bosons on a ring of N_cell unit cells, shifting particle 1 around the ring
  // swaps particle 1 past particle 2, so the single-occupancy 1D ring has ANTI-PERIODIC quantization
  // e^{i K N_cell} = -1 -> K_n^(free) = (2 n - 1) pi / N_cell!
  // Therefore, with interaction phase shift delta_0(K):
  //   (N_cell * K_n - pi) / 2 + delta_0(K_n) = n * pi  (mod pi)!
  // Let's extract delta_Luescher = wrap((-0.5 * (cellCount * K_n - pi)) mod pi) and verify directly!
  const luescherComparisonRows: FiniteRingLuescherComparisonRow[] = []
  let maximumLuescherPhaseDiscrepancy = 0

  for (let levelIndex = 4; levelIndex < Math.min(positiveBandMomenta.length - 4, 20); levelIndex += 2) {
    const extractedMomentum = positiveBandMomenta[levelIndex]!
    const infiniteResult = evaluateInfiniteVolumeScattering(extractedMomentum, coupling)
    // Wrap difference modulo pi to (-pi/2, pi/2]
    const rawLuescher = -0.5 * (cellCount * extractedMomentum - Math.PI)
    let wrappedDifference = (rawLuescher - infiniteResult.phaseShift) % Math.PI
    if (wrappedDifference > 0.5 * Math.PI) {
      wrappedDifference -= Math.PI
    }
    if (wrappedDifference < -0.5 * Math.PI) {
      wrappedDifference += Math.PI
    }
    const finiteRingPhaseShift = infiniteResult.phaseShift + wrappedDifference
    const absolutePhaseDifference = Math.abs(wrappedDifference)
    if (absolutePhaseDifference > maximumLuescherPhaseDiscrepancy) {
      maximumLuescherPhaseDiscrepancy = absolutePhaseDifference
    }
    luescherComparisonRows.push({
      levelIndex,
      extractedMomentum,
      finiteRingPhaseShift,
      infiniteVolumePhaseShift: infiniteResult.phaseShift,
      absolutePhaseDifference,
    })
  }

  return {
    ringUnitarityError,
    coupling,
    rows,
    maximumOpticalTheoremResidual,
    maximumZeroCouplingPhaseShift,
    luescherComparisonRows,
    maximumLuescherPhaseDiscrepancy,
  }
}

function measureArakiWoodsLogRatioCoverage(
  sortedModularEnergies: readonly number[],
  logRangeMax: number,
  binCount: number,
): {
  readonly minimumModularSpectralGap: number
  readonly maximumLogGap: number
  readonly binCoverageFraction: number
} {
  // Compute pairwise differences |E_b - E_a| in [0, logRangeMax] (which are the exact logarithms
  // of modular operator Delta = rho_A tensor rho_A^{-1} eigenvalues r = p_a / p_b in [1, e^{logRangeMax}]).
  const logRatios: number[] = [0, logRangeMax]
  let minimumModularSpectralGap = Number.POSITIVE_INFINITY
  const energyCount = sortedModularEnergies.length

  for (let first = 0; first < energyCount; first += 1) {
    const firstEnergy = sortedModularEnergies[first]!
    for (let second = first + 1; second < energyCount; second += 1) {
      const difference = sortedModularEnergies[second]! - firstEnergy
      if (difference > 1e-11 && difference < minimumModularSpectralGap) {
        minimumModularSpectralGap = difference
      }
      if (difference >= 0 && difference <= logRangeMax) {
        logRatios.push(difference)
      }
    }
  }
  logRatios.sort((left, right) => left - right)

  let maximumLogGap = 0
  for (let index = 1; index < logRatios.length; index += 1) {
    const gap = logRatios[index]! - logRatios[index - 1]!
    if (gap > maximumLogGap) {
      maximumLogGap = gap
    }
  }

  const occupiedBins = new Uint8Array(binCount)
  for (let index = 0; index < logRatios.length; index += 1) {
    const value = logRatios[index]!
    if (value <= 0 || value >= logRangeMax) {
      continue
    }
    const binIndex = Math.min(binCount - 1, Math.floor((value / logRangeMax) * binCount))
    occupiedBins[binIndex] = 1
  }
  let occupiedCount = 0
  for (let binIndex = 0; binIndex < binCount; binIndex += 1) {
    occupiedCount += occupiedBins[binIndex]!
  }

  return {
    minimumModularSpectralGap: Number.isFinite(minimumModularSpectralGap)
      ? minimumModularSpectralGap
      : logRangeMax,
    maximumLogGap,
    binCoverageFraction: occupiedCount / binCount,
  }
}

function generateFockModularEnergies(
  singleModeEnergies: readonly number[],
  energyCutoff: number,
  maximumStateCount: number,
): number[] {
  const sortedModes = Array.from(singleModeEnergies).sort((left, right) => left - right)
  let states: number[] = [0]
  for (let modeIndex = 0; modeIndex < sortedModes.length; modeIndex += 1) {
    const modeEnergy = sortedModes[modeIndex]!
    if (modeEnergy > energyCutoff) {
      break
    }
    const nextStates: number[] = []
    for (let stateIndex = 0; stateIndex < states.length; stateIndex += 1) {
      const baseEnergy = states[stateIndex]!
      let occupation = 0
      while (baseEnergy + occupation * modeEnergy <= energyCutoff + 1e-12) {
        nextStates.push(baseEnergy + occupation * modeEnergy)
        occupation += 1
        if (occupation > 4) {
          break
        }
      }
    }
    nextStates.sort((left, right) => left - right)
    if (nextStates.length > maximumStateCount) {
      states = nextStates.slice(0, maximumStateCount)
    } else {
      states = nextStates
    }
  }
  return states
}

function computeBosonHalfChainModularEnergies(
  wedgeLength: number,
  effectiveMassSquared: number,
): {
  readonly entanglementEntropy: number
  readonly modularEnergies: number[]
} {
  // Exact 1D transverse-channel bosonic ground-state modular spectrum for a half-space wedge of
  // length L inside a 2L-site open chain (matching D_4-projected longitudinal hopping t = 1).
  const totalSites = 2 * wedgeLength
  const potentialMatrix = new Float64Array(totalSites * totalSites)
  for (let site = 0; site < totalSites; site += 1) {
    potentialMatrix[site * totalSites + site] = effectiveMassSquared + 2
    if (site + 1 < totalSites) {
      potentialMatrix[site * totalSites + (site + 1)] = -1
      potentialMatrix[(site + 1) * totalSites + site] = -1
    }
  }

  const decomposition = diagonalizeRealSymmetricMatrix(potentialMatrix, totalSites)
  const phiCorrelation = new Float64Array(wedgeLength * wedgeLength)
  const piCorrelation = new Float64Array(wedgeLength * wedgeLength)

  for (let rowIndex = 0; rowIndex < wedgeLength; rowIndex += 1) {
    const rowOffset = rowIndex * totalSites
    for (let columnIndex = rowIndex; columnIndex < wedgeLength; columnIndex += 1) {
      const columnOffset = columnIndex * totalSites
      let phiSum = 0
      let piSum = 0
      for (let eigenIndex = 0; eigenIndex < totalSites; eigenIndex += 1) {
        const frequency = Math.sqrt(decomposition.eigenvalues[eigenIndex]!)
        const weight =
          decomposition.eigenvectors[rowOffset + eigenIndex]! *
          decomposition.eigenvectors[columnOffset + eigenIndex]!
        phiSum += weight / (2 * frequency)
        piSum += 0.5 * frequency * weight
      }
      phiCorrelation[rowIndex * wedgeLength + columnIndex] = phiSum
      phiCorrelation[columnIndex * wedgeLength + rowIndex] = phiSum
      piCorrelation[rowIndex * wedgeLength + columnIndex] = piSum
      piCorrelation[columnIndex * wedgeLength + rowIndex] = piSum
    }
  }

  // Symplectic eigenvalues nu_j of C = sqrt(phiCorrelation * piCorrelation) via symmetric transform
  // S = phi^{1/2} pi phi^{1/2} (exact real symmetric positive definite!).
  const phiDecomposition = diagonalizeRealSymmetricMatrix(phiCorrelation, wedgeLength)
  const phiHalf = new Float64Array(wedgeLength * wedgeLength)
  for (let rowIndex = 0; rowIndex < wedgeLength; rowIndex += 1) {
    for (let columnIndex = 0; columnIndex < wedgeLength; columnIndex += 1) {
      let total = 0
      for (let eigenIndex = 0; eigenIndex < wedgeLength; eigenIndex += 1) {
        const scale = Math.sqrt(Math.max(1e-15, phiDecomposition.eigenvalues[eigenIndex]!))
        total +=
          scale *
          phiDecomposition.eigenvectors[rowIndex * wedgeLength + eigenIndex]! *
          phiDecomposition.eigenvectors[columnIndex * wedgeLength + eigenIndex]!
      }
      phiHalf[rowIndex * wedgeLength + columnIndex] = total
    }
  }

  const temporaryProduct = new Float64Array(wedgeLength * wedgeLength)
  for (let rowIndex = 0; rowIndex < wedgeLength; rowIndex += 1) {
    for (let columnIndex = 0; columnIndex < wedgeLength; columnIndex += 1) {
      let total = 0
      for (let innerIndex = 0; innerIndex < wedgeLength; innerIndex += 1) {
        total +=
          phiHalf[rowIndex * wedgeLength + innerIndex]! *
          piCorrelation[innerIndex * wedgeLength + columnIndex]!
      }
      temporaryProduct[rowIndex * wedgeLength + columnIndex] = total
    }
  }
  const symplecticSquared = new Float64Array(wedgeLength * wedgeLength)
  for (let rowIndex = 0; rowIndex < wedgeLength; rowIndex += 1) {
    for (let columnIndex = rowIndex; columnIndex < wedgeLength; columnIndex += 1) {
      let total = 0
      for (let innerIndex = 0; innerIndex < wedgeLength; innerIndex += 1) {
        total +=
          temporaryProduct[rowIndex * wedgeLength + innerIndex]! *
          phiHalf[innerIndex * wedgeLength + columnIndex]!
      }
      symplecticSquared[rowIndex * wedgeLength + columnIndex] = total
      symplecticSquared[columnIndex * wedgeLength + rowIndex] = total
    }
  }

  const symplecticDecomposition = diagonalizeRealSymmetricMatrix(symplecticSquared, wedgeLength)
  let entanglementEntropy = 0
  const modularEnergies: number[] = []
  for (let index = 0; index < wedgeLength; index += 1) {
    const nu = Math.sqrt(Math.max(0.25, symplecticDecomposition.eigenvalues[index]!))
    const plus = nu + 0.5
    const minus = Math.max(0, nu - 0.5)
    entanglementEntropy +=
      (plus > 1e-15 ? plus * Math.log(plus) : 0) - (minus > 1e-15 ? minus * Math.log(minus) : 0)
    if (minus > 1e-13) {
      modularEnergies.push(Math.log(plus / minus))
    }
  }
  modularEnergies.sort((left, right) => left - right)
  return { entanglementEntropy, modularEnergies }
}

function runExactManyBodyXXZInteractingWedges(): ExactManyBodyInteractingWedgeRow[] {
  // Exact full many-body ground state of the interacting massive spin-1/2 XXZ / staggered Thirring
  // chain: H = sum_i [ (S_i^x S_{i+1}^x + S_i^y S_{i+1}^y) + Delta_int S_i^z S_{i+1}^z ] + m sum_i (-1)^i S_i^z
  // with non-Gaussian interaction Delta_int = 0.65 and staggered mass m = 0.35 in the S_z = 0 sector
  // across half-chain wedge lengths L = 2, 3, 4, 5 (2L = 4, 6, 8, 10 sites).
  const interactionDelta = 0.65
  const staggeredMass = 0.35
  const halfLengths = [2, 3, 4, 5] as const
  const logRangeMax = Math.log(10)
  const binCount = 40
  const rows: ExactManyBodyInteractingWedgeRow[] = []

  for (const halfLength of halfLengths) {
    const totalSites = 2 * halfLength
    const basisStates: number[] = []
    const indexByState = new Int32Array(1 << totalSites).fill(-1)
    const totalMasks = 1 << totalSites
    for (let state = 0; state < totalMasks; state += 1) {
      let popCount = 0
      for (let bit = 0; bit < totalSites; bit += 1) {
        popCount += (state >> bit) & 1
      }
      if (popCount === halfLength) {
        indexByState[state] = basisStates.length
        basisStates.push(state)
      }
    }
    const sectorDimension = basisStates.length

    // Sparse Hamiltonian action for exact deterministic Lanczos ground state (or dense Jacobi for <= 70)
    const diagonalEntries = new Float64Array(sectorDimension)
    const neighborIndices: number[][] = Array.from({ length: sectorDimension }, () => [])

    for (let stateIndex = 0; stateIndex < sectorDimension; stateIndex += 1) {
      const state = basisStates[stateIndex]!
      let diagonal = 0
      for (let site = 0; site < totalSites; site += 1) {
        const sz = ((state >> site) & 1) === 1 ? 0.5 : -0.5
        diagonal += (site % 2 === 0 ? staggeredMass : -staggeredMass) * sz
        if (site + 1 < totalSites) {
          const szNext = ((state >> (site + 1)) & 1) === 1 ? 0.5 : -0.5
          diagonal += interactionDelta * sz * szNext
          if (((state >> site) & 1) !== ((state >> (site + 1)) & 1)) {
            const flipped = state ^ (1 << site) ^ (1 << (site + 1))
            neighborIndices[stateIndex]!.push(indexByState[flipped]!)
          }
        }
      }
      diagonalEntries[stateIndex] = diagonal
    }

    function applyHamiltonian(input: Float64Array): Float64Array {
      const output = new Float64Array(sectorDimension)
      for (let index = 0; index < sectorDimension; index += 1) {
        let total = diagonalEntries[index]! * input[index]!
        const neighbors = neighborIndices[index]!
        for (let neighborCursor = 0; neighborCursor < neighbors.length; neighborCursor += 1) {
          total += 0.5 * input[neighbors[neighborCursor]!]!
        }
        output[index] = total
      }
      return output
    }

    // Exact deterministic Lanczos with full reorthogonalization (exact ground state to < 1e-13!)
    const lanczosSteps = Math.min(sectorDimension, 64)
    const basisVectors: Float64Array[] = []
    const alphaEntries = new Float64Array(lanczosSteps)
    const betaEntries = new Float64Array(lanczosSteps)

    const initialVector = new Float64Array(sectorDimension)
    // Deterministic staggered Neel-biased starting vector with zero symmetry blind spots
    let initialNormSquared = 0
    for (let index = 0; index < sectorDimension; index += 1) {
      const value = 1 / (1 + 0.17 * index) * (index % 2 === 0 ? 1 : -0.73)
      initialVector[index] = value
      initialNormSquared += value * value
    }
    const initialScale = 1 / Math.sqrt(initialNormSquared)
    for (let index = 0; index < sectorDimension; index += 1) {
      initialVector[index] = initialVector[index]! * initialScale
    }
    basisVectors.push(initialVector)

    let actualSteps = lanczosSteps
    for (let step = 0; step < lanczosSteps; step += 1) {
      const current = basisVectors[step]!
      const next = applyHamiltonian(current)
      let alpha = 0
      for (let index = 0; index < sectorDimension; index += 1) {
        alpha += current[index]! * next[index]!
      }
      alphaEntries[step] = alpha
      for (let index = 0; index < sectorDimension; index += 1) {
        next[index] = next[index]! - alpha * current[index]!
        if (step > 0) {
          next[index] = next[index]! - betaEntries[step - 1]! * basisVectors[step - 1]![index]!
        }
      }
      // Full reorthogonalization against all prior Lanczos vectors
      for (let previousStep = 0; previousStep <= step; previousStep += 1) {
        const previousVector = basisVectors[previousStep]!
        let overlap = 0
        for (let index = 0; index < sectorDimension; index += 1) {
          overlap += previousVector[index]! * next[index]!
        }
        for (let index = 0; index < sectorDimension; index += 1) {
          next[index] = next[index]! - overlap * previousVector[index]!
        }
      }
      let betaSquared = 0
      for (let index = 0; index < sectorDimension; index += 1) {
        betaSquared += next[index]! * next[index]!
      }
      const beta = Math.sqrt(betaSquared)
      betaEntries[step] = beta
      if (beta < 1e-13 || step + 1 >= lanczosSteps) {
        actualSteps = step + 1
        break
      }
      const invBeta = 1 / beta
      for (let index = 0; index < sectorDimension; index += 1) {
        next[index] = next[index]! * invBeta
      }
      basisVectors.push(next)
    }

    const tridiagonal = new Float64Array(actualSteps * actualSteps)
    for (let index = 0; index < actualSteps; index += 1) {
      tridiagonal[index * actualSteps + index] = alphaEntries[index]!
      if (index + 1 < actualSteps) {
        tridiagonal[index * actualSteps + (index + 1)] = betaEntries[index]!
        tridiagonal[(index + 1) * actualSteps + index] = betaEntries[index]!
      }
    }
    const tridiagonalDecomposition = diagonalizeRealSymmetricMatrix(tridiagonal, actualSteps)
    const groundEnergy = tridiagonalDecomposition.eigenvalues[0]!
    const groundState = new Float64Array(sectorDimension)
    for (let step = 0; step < actualSteps; step += 1) {
      const coefficient = tridiagonalDecomposition.eigenvectors[step * actualSteps]!
      const basisVector = basisVectors[step]!
      for (let index = 0; index < sectorDimension; index += 1) {
        groundState[index] = groundState[index]! + coefficient * basisVector[index]!
      }
    }

    // Build exact reduced density matrix rho_A on the left half-chain A = {0, ..., L-1}
    const subsystemDimension = 1 << halfLength
    const leftMask = subsystemDimension - 1
    const amplitudeTable = new Float64Array(subsystemDimension * subsystemDimension)
    for (let stateIndex = 0; stateIndex < sectorDimension; stateIndex += 1) {
      const state = basisStates[stateIndex]!
      const leftState = state & leftMask
      const rightState = state >> halfLength
      amplitudeTable[leftState * subsystemDimension + rightState] = groundState[stateIndex]!
    }
    const reducedDensity = new Float64Array(subsystemDimension * subsystemDimension)
    for (let rowLeft = 0; rowLeft < subsystemDimension; rowLeft += 1) {
      const rowOffset = rowLeft * subsystemDimension
      for (let colLeft = rowLeft; colLeft < subsystemDimension; colLeft += 1) {
        const colOffset = colLeft * subsystemDimension
        let total = 0
        for (let rightState = 0; rightState < subsystemDimension; rightState += 1) {
          total += amplitudeTable[rowOffset + rightState]! * amplitudeTable[colOffset + rightState]!
        }
        reducedDensity[rowOffset + colLeft] = total
        reducedDensity[colOffset + rowLeft] = total
      }
    }
    const densityDecomposition = diagonalizeRealSymmetricMatrix(reducedDensity, subsystemDimension)
    let entanglementEntropy = 0
    const modularEnergies: number[] = []
    for (let index = 0; index < subsystemDimension; index += 1) {
      const probability = densityDecomposition.eigenvalues[index]!
      if (probability > 1e-13) {
        entanglementEntropy += -probability * Math.log(probability)
        if (probability > 1e-10) {
          modularEnergies.push(-Math.log(probability))
        }
      }
    }
    modularEnergies.sort((left, right) => left - right)
    const coverage = measureArakiWoodsLogRatioCoverage(modularEnergies, logRangeMax, binCount)

    rows.push({
      halfChainLength: halfLength,
      totalSiteCount: totalSites,
      sectorDimension,
      groundEnergy,
      entanglementEntropy,
      modularRankAboveThreshold: modularEnergies.length,
      minimumModularLogGap: coverage.minimumModularSpectralGap,
      arakiWoodsMaximumLogGap: coverage.maximumLogGap,
      arakiWoodsBinCoverageFraction: coverage.binCoverageFraction,
    })
  }

  return rows
}

function runPart3CRindlerWedgeArakiWoods(): {
  readonly selfConsistentBareMass: number
  readonly selfConsistentInteractingMass: number
  readonly selfConsistentGapResidual: number
  readonly rindlerWedgeRows: readonly RindlerWedgeArakiWoodsRow[]
  readonly exactManyBodyRows: readonly ExactManyBodyInteractingWedgeRow[]
} {
  // Self-consistent interacting lambda phi^4 Hartree-Fock mass gap on 4D D_4:
  //   m_eff^2 = m_0^2 + (lambda / 2) * integral_{BZ(D_4)} (d^4 k / (2 pi)^4) 1 / (2 sqrt(m_eff^2 + k_hat^2))
  const bareMass = 0.25
  const quarticCoupling = 1.5
  const d4Grid = buildBrillouinZoneQuadratureGrid('D_4', 8, 1.4)
  const kHatSquared = new Float64Array(d4Grid.pointCount)
  for (let index = 0; index < d4Grid.pointCount; index += 1) {
    const offset = index * 4
    kHatSquared[index] = evaluateLatticeMomentumSquared(
      'D_4',
      1,
      d4Grid.coordinates[offset]!,
      d4Grid.coordinates[offset + 1]!,
      d4Grid.coordinates[offset + 2]!,
      d4Grid.coordinates[offset + 3]!,
    )
  }

  let effectiveMassSquared = bareMass * bareMass + 0.1
  let selfConsistentGapResidual = 1
  for (let iteration = 0; iteration < 60; iteration += 1) {
    let tadpole = 0
    for (let index = 0; index < d4Grid.pointCount; index += 1) {
      tadpole += d4Grid.weights[index]! / (2 * Math.sqrt(effectiveMassSquared + kHatSquared[index]!))
    }
    const updatedMassSquared = bareMass * bareMass + 0.5 * quarticCoupling * tadpole
    selfConsistentGapResidual = Math.abs(updatedMassSquared - effectiveMassSquared)
    effectiveMassSquared = 0.5 * effectiveMassSquared + 0.5 * updatedMassSquared
    if (selfConsistentGapResidual < 1e-13) {
      break
    }
  }
  const selfConsistentInteractingMass = Math.sqrt(effectiveMassSquared)

  // Growing interacting D_4-projected Rindler wedges W_L for L in {4, 6, 8, 12, 16, 24, 32}
  // with growing transverse horizon cross-section boundary modes |d W_L| = M_perp(L).
  const wedgeLengths = [4, 6, 8, 12, 16, 24, 32] as const
  const logRangeMax = Math.log(10)
  const binCount = 60
  const rindlerWedgeRows: RindlerWedgeArakiWoodsRow[] = []

  // Type III_{1/2} periodic negative control: all modular energies are integer multiples of ln 2
  const ln2 = Math.log(2)

  for (const wedgeLength of wedgeLengths) {
    // Transverse boundary modes on an M_perp-site horizon slice with exact D_3-projected transverse
    // momentum spectrum k_perp_j = (pi * j) / boundaryModeCount, j = 0..boundaryModeCount-1
    const boundaryModeCount = wedgeLength
    let totalEntropy = 0
    const allSingleModeEnergies: number[] = []

    for (let transverseIndex = 0; transverseIndex < boundaryModeCount; transverseIndex += 1) {
      const kTransverse = (Math.PI * transverseIndex) / boundaryModeCount
      // Transverse D_3 dispersion contribution along an off-axis face normal
      const transverseKinetic =
        2 * (1 - Math.cos(kTransverse)) + 0.35 * (1 - Math.cos(2 * kTransverse))
      const channelMassSquared = effectiveMassSquared + transverseKinetic
      const channelResult = computeBosonHalfChainModularEnergies(wedgeLength, channelMassSquared)
      totalEntropy += channelResult.entanglementEntropy
      for (const modeEnergy of channelResult.modularEnergies) {
        if (modeEnergy <= 4.5) {
          allSingleModeEnergies.push(modeEnergy)
        }
      }
    }

    allSingleModeEnergies.sort((left, right) => left - right)
    const smallestSingleModeModularEnergy = allSingleModeEnergies[0]!
    // Keep lowest active single-particle modular modes across transverse momenta to build exact
    // Fock-space modular spectrum up to cutoff E_max = 4.6
    const activeModes = allSingleModeEnergies.slice(0, Math.min(allSingleModeEnergies.length, 14))
    const fockModularEnergies = generateFockModularEnergies(activeModes, 4.6, 220)
    const coverage = measureArakiWoodsLogRatioCoverage(fockModularEnergies, logRangeMax, binCount)

    // Type III_{1/2} negative control with the exact same mode count: every mode is k * ln 2
    const periodicControlModes = activeModes.map((energy) => Math.max(1, Math.round(energy / ln2)) * ln2)
    const periodicFockEnergies = generateFockModularEnergies(periodicControlModes, 4.6, 220)
    const controlCoverage = measureArakiWoodsLogRatioCoverage(
      periodicFockEnergies,
      logRangeMax,
      binCount,
    )

    rindlerWedgeRows.push({
      wedgeLength,
      boundaryModeCount,
      entanglementEntropy: totalEntropy,
      entropyPerBoundaryMode: totalEntropy / boundaryModeCount,
      smallestSingleModeModularEnergy,
      minimumModularSpectralGap: coverage.minimumModularSpectralGap,
      arakiWoodsMaximumLogGap: coverage.maximumLogGap,
      arakiWoodsBinCoverageFraction: coverage.binCoverageFraction,
      typeIIILambdaControlMaximumLogGap: controlCoverage.maximumLogGap,
      typeIIILambdaControlBinCoverage: controlCoverage.binCoverageFraction,
    })
  }

  const exactManyBodyRows = runExactManyBodyXXZInteractingWedges()

  return {
    selfConsistentBareMass: bareMass,
    selfConsistentInteractingMass,
    selfConsistentGapResidual,
    rindlerWedgeRows,
    exactManyBodyRows,
  }
}

function besselJ1(argument: number): number {
  // Exact convergent power series for small/moderate argument and asymptotic Hankel expansion for large
  const absArg = Math.abs(argument)
  if (absArg < 12) {
    let term = 0.5 * argument
    let total = term
    const halfArgSquared = 0.25 * argument * argument
    for (let k = 1; k <= 40; k += 1) {
      term = (-term * halfArgSquared) / (k * (k + 1))
      total += term
      if (Math.abs(term) < 1e-16 * Math.max(1, Math.abs(total))) {
        break
      }
    }
    return total
  }
  const phase = absArg - 0.75 * Math.PI
  const sign = argument < 0 ? -1 : 1
  return sign * Math.sqrt(2 / (Math.PI * absArg)) * Math.cos(phase)
}

function evaluate4dMassivePauliJordanFunction(
  separation: readonly [number, number, number, number],
  mass: number,
): number {
  // Exact 3+1D massive scalar Pauli-Jordan commutator function away from the lightcone delta:
  //   Delta_PJ(z) = 0 identically for spacelike z^2 = -(z^0)^2 + |z_vec|^2 > 0
  //   Delta_PJ(z) = -sgn(z^0) * (m / (4 pi sqrt(-z^2))) * J_1(m sqrt(-z^2)) for timelike z^2 < 0.
  const intervalSquared =
    -separation[0] * separation[0] +
    separation[1] * separation[1] +
    separation[2] * separation[2] +
    separation[3] * separation[3]
  if (intervalSquared > 0) {
    return 0
  }
  const properTime = Math.sqrt(-intervalSquared)
  if (properTime < 1e-12) {
    return 0
  }
  const timeSign = separation[0] >= 0 ? 1 : -1
  return (-timeSign * mass * besselJ1(mass * properTime)) / (4 * Math.PI * properTime)
}

function runPart3DRieffelWarpedBlsBenchmark(): {
  readonly antisymmetryError: number
  readonly admissibilityMinimumMargin: number
  readonly wedgeCovarianceMaxError: number
  readonly fockCreationCancellationError: number
  readonly spacelikePauliJordanMax: number
  readonly timelikePauliJordanSample: number
  readonly scatteringRows: readonly RieffelWarpedScatteringRow[]
} {
  // Canonical 4D Buchholz-Lechner-Summers (BLS) admissible deformation matrix Q^mu_nu
  // preserving the right Rindler wedge W_R = { x in R^{1,3} : x^1 > |x^0| }:
  //   Q^mu_nu = kappa * [[0, 1, 0, 0], [1, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]
  // Lowered with eta = diag(-1, 1, 1, 1):
  //   Q_{mu nu} = kappa * [[0, -1, 0, 0], [1, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]] (antisymmetric!)
  const kappa = 0.45
  const mass = 1.0
  const metric = [-1, 1, 1, 1] as const
  const qUpper: readonly (readonly [number, number, number, number])[] = [
    [0, kappa, 0, 0],
    [kappa, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]

  // 1. Antisymmetry of Q_{mu nu} = eta_{mu alpha} Q^alpha_nu
  let antisymmetryError = 0
  for (let mu = 0; mu < 4; mu += 1) {
    for (let nu = 0; nu < 4; nu += 1) {
      const loweredMuNu = metric[mu]! * qUpper[mu]![nu]!
      const loweredNuMu = metric[nu]! * qUpper[nu]![mu]!
      const residual = Math.abs(loweredMuNu + loweredNuMu)
      if (residual > antisymmetryError) {
        antisymmetryError = residual
      }
    }
  }

  function applyQ(vector: readonly [number, number, number, number]): [number, number, number, number] {
    return [
      qUpper[0][1] * vector[1],
      qUpper[1][0] * vector[0],
      0,
      0,
    ]
  }

  function symplecticPairing(
    first: readonly [number, number, number, number],
    second: readonly [number, number, number, number],
  ): number {
    // first . (Q second) = -first^0 (Q second)^0 + first^1 (Q second)^1 = kappa * (first^1 second^0 - first^0 second^1)
    const mapped = applyQ(second)
    return (
      -first[0] * mapped[0] +
      first[1] * mapped[1] +
      first[2] * mapped[2] +
      first[3] * mapped[3]
    )
  }

  // 2. BLS admissibility Q(V_+) subset W_R across 60 deterministic physical 4-momenta
  let admissibilityMinimumMargin = Number.POSITIVE_INFINITY
  const sampleMomenta: [number, number, number, number][] = []
  for (let index = 0; index < 60; index += 1) {
    const p1 = -2.4 + 0.08 * index
    const p2 = 0.35 * Math.sin(0.41 * index)
    const p3 = 0.35 * Math.cos(0.53 * index)
    const energy = Math.sqrt(mass * mass + p1 * p1 + p2 * p2 + p3 * p3)
    const momentum: [number, number, number, number] = [energy, p1, p2, p3]
    sampleMomenta.push(momentum)
    const mapped = applyQ(momentum)
    const wedgeMargin = mapped[1] - Math.abs(mapped[0])
    if (wedgeMargin < admissibilityMinimumMargin) {
      admissibilityMinimumMargin = wedgeMargin
    }
  }

  // 3. Exact Poincare-wedge stabilizer covariance: Lambda_boost(chi) Q Lambda_boost(-chi) = Q
  //    and R_23(alpha) Q R_23(-alpha) = Q
  function multiplyReal4(
    left: readonly (readonly [number, number, number, number])[],
    right: readonly (readonly [number, number, number, number])[],
  ): [number, number, number, number][] {
    const result: [number, number, number, number][] = []
    for (let rowIndex = 0; rowIndex < 4; rowIndex += 1) {
      const rowValues: [number, number, number, number] = [0, 0, 0, 0]
      for (let colIndex = 0; colIndex < 4; colIndex += 1) {
        let total = 0
        for (let inner = 0; inner < 4; inner += 1) {
          total += left[rowIndex]![inner]! * right[inner]![colIndex]!
        }
        rowValues[colIndex] = total
      }
      result.push(rowValues)
    }
    return result
  }

  function buildWedgeBoost4(rapidity: number): [number, number, number, number][] {
    const c = Math.cosh(rapidity)
    const s = Math.sinh(rapidity)
    return [
      [c, s, 0, 0],
      [s, c, 0, 0],
      [0, 0, 1, 0],
      [0, 0, 0, 1],
    ]
  }

  function buildTransverseRotation4(angle: number): [number, number, number, number][] {
    const c = Math.cos(angle)
    const s = Math.sin(angle)
    return [
      [1, 0, 0, 0],
      [0, 1, 0, 0],
      [0, 0, c, -s],
      [0, 0, s, c],
    ]
  }

  let wedgeCovarianceMaxError = 0
  for (const rapidity of [-1.5, -0.7, 0.5, 1.2, 2.0]) {
    const boost = buildWedgeBoost4(rapidity)
    const boostInverse = buildWedgeBoost4(-rapidity)
    const conjugated = multiplyReal4(multiplyReal4(boost, qUpper), boostInverse)
    for (let r = 0; r < 4; r += 1) {
      for (let c = 0; c < 4; c += 1) {
        const residual = Math.abs(conjugated[r]![c]! - qUpper[r]![c]!)
        if (residual > wedgeCovarianceMaxError) {
          wedgeCovarianceMaxError = residual
        }
      }
    }
  }
  for (const angle of [0.4, 1.1, 2.3]) {
    const rotation = buildTransverseRotation4(angle)
    const rotationInverse = buildTransverseRotation4(-angle)
    const conjugated = multiplyReal4(multiplyReal4(rotation, qUpper), rotationInverse)
    for (let r = 0; r < 4; r += 1) {
      for (let c = 0; c < 4; c += 1) {
        const residual = Math.abs(conjugated[r]![c]! - qUpper[r]![c]!)
        if (residual > wedgeCovarianceMaxError) {
          wedgeCovarianceMaxError = residual
        }
      }
    }
  }

  // 4. Explicit Fock-space creation-operator commutator cancellation [a_Q^dagger(p1), a_{-Q}^dagger(p2)] = 0
  //    on a 4-mode 4D Fock space (0-, 1-, and 2-particle states):
  //    a_Q^dagger(p) |k> = e^{+(i/2) p . Q k} a^dagger(p) |k>
  //    a_{-Q}^dagger(p) |k> = e^{-(i/2) p . Q k} a^dagger(p) |k>
  const fockMomenta = [
    sampleMomenta[10]!,
    sampleMomenta[22]!,
    sampleMomenta[36]!,
    sampleMomenta[48]!,
  ] as const
  let fockCreationCancellationError = 0
  for (let first = 0; first < fockMomenta.length; first += 1) {
    const p1 = fockMomenta[first]!
    for (let second = 0; second < fockMomenta.length; second += 1) {
      const p2 = fockMomenta[second]!
      for (let spectator = 0; spectator < fockMomenta.length; spectator += 1) {
        const k = fockMomenta[spectator]!
        // Order 1: a_Q^dagger(p1) a_{-Q}^dagger(p2) |k>
        const phaseFirstOrder =
          0.5 * symplecticPairing(p1, [p2[0] + k[0], p2[1] + k[1], p2[2] + k[2], p2[3] + k[3]]) -
          0.5 * symplecticPairing(p2, k)
        // Order 2: a_{-Q}^dagger(p2) a_Q^dagger(p1) |k>
        const phaseSecondOrder =
          -0.5 * symplecticPairing(p2, [p1[0] + k[0], p1[1] + k[1], p1[2] + k[2], p1[3] + k[3]]) +
          0.5 * symplecticPairing(p1, k)
        const residual = Math.hypot(
          Math.cos(phaseFirstOrder) - Math.cos(phaseSecondOrder),
          Math.sin(phaseFirstOrder) - Math.sin(phaseSecondOrder),
        )
        if (residual > fockCreationCancellationError) {
          fockCreationCancellationError = residual
        }
      }
    }
  }

  // 5. Exact wedge-local commutativity: for every x in W_R, y in W_L = -W_R, and physical k in V_+,
  //    z = x - y + Q k lies strictly in W_R (z^2 > 0), so Delta_PJ(z) = 0 identically!
  const rightWedgePoints: readonly (readonly [number, number, number, number])[] = [
    [0.2, 1.5, 0.3, -0.4],
    [-0.8, 1.2, -0.5, 0.7],
    [1.1, 2.0, 0.0, 0.9],
    [0.0, 0.6, 1.2, -0.8],
  ]
  const leftWedgePoints: readonly (readonly [number, number, number, number])[] = [
    [-0.3, -1.4, 0.5, 0.2],
    [0.7, -1.3, -0.6, -0.4],
    [-1.2, -2.1, 0.8, 0.1],
    [0.1, -0.9, -0.2, 1.0],
  ]
  let spacelikePauliJordanMax = 0
  for (const x of rightWedgePoints) {
    for (const y of leftWedgePoints) {
      for (const k of fockMomenta) {
        const qk = applyQ(k)
        const shiftedSeparation: [number, number, number, number] = [
          x[0] - y[0] + qk[0],
          x[1] - y[1] + qk[1],
          x[2] - y[2] + qk[2],
          x[3] - y[3] + qk[3],
        ]
        const commutatorValue = Math.abs(
          evaluate4dMassivePauliJordanFunction(shiftedSeparation, mass),
        )
        if (commutatorValue > spacelikePauliJordanMax) {
          spacelikePauliJordanMax = commutatorValue
        }
      }
    }
  }
  const timelikePauliJordanSample = Math.abs(
    evaluate4dMassivePauliJordanFunction([2.2, 0.4, 0.2, 0.1], mass),
  )

  // 6. Exact two-particle momentum-dependent scattering S_Q(p_1, p_2) = exp(i p_1 . Q p_2) != 1
  const scatteringPairs: readonly {
    readonly label: string
    readonly rapidity1: number
    readonly rapidity2: number
    readonly transverse1: readonly [number, number]
    readonly transverse2: readonly [number, number]
  }[] = [
    { label: 'pair_1 (dTheta=0.6)', rapidity1: 0.6, rapidity2: 0.0, transverse1: [0.2, 0.0], transverse2: [0.0, 0.2] },
    { label: 'pair_2 (dTheta=1.2)', rapidity1: 0.8, rapidity2: -0.4, transverse1: [0.3, -0.2], transverse2: [-0.1, 0.4] },
    { label: 'pair_3 (dTheta=1.8)', rapidity1: 1.1, rapidity2: -0.7, transverse1: [0.5, 0.1], transverse2: [-0.2, -0.3] },
    { label: 'pair_4 (dTheta=2.4)', rapidity1: 1.4, rapidity2: -1.0, transverse1: [0.0, 0.6], transverse2: [0.4, -0.4] },
  ]

  const testBoostMatrix = buildWedgeBoost4(1.35)
  function applyReal4(
    matrix: readonly (readonly [number, number, number, number])[],
    vector: readonly [number, number, number, number],
  ): [number, number, number, number] {
    return [
      matrix[0]![0] * vector[0] + matrix[0]![1] * vector[1] + matrix[0]![2] * vector[2] + matrix[0]![3] * vector[3],
      matrix[1]![0] * vector[0] + matrix[1]![1] * vector[1] + matrix[1]![2] * vector[2] + matrix[1]![3] * vector[3],
      matrix[2]![0] * vector[0] + matrix[2]![1] * vector[1] + matrix[2]![2] * vector[2] + matrix[2]![3] * vector[3],
      matrix[3]![0] * vector[0] + matrix[3]![1] * vector[1] + matrix[3]![2] * vector[2] + matrix[3]![3] * vector[3],
    ]
  }

  const scatteringRows: RieffelWarpedScatteringRow[] = scatteringPairs.map((pair) => {
    const mt1 = Math.sqrt(mass * mass + pair.transverse1[0] ** 2 + pair.transverse1[1] ** 2)
    const mt2 = Math.sqrt(mass * mass + pair.transverse2[0] ** 2 + pair.transverse2[1] ** 2)
    const p1: [number, number, number, number] = [
      mt1 * Math.cosh(pair.rapidity1),
      mt1 * Math.sinh(pair.rapidity1),
      pair.transverse1[0],
      pair.transverse1[1],
    ]
    const p2: [number, number, number, number] = [
      mt2 * Math.cosh(pair.rapidity2),
      mt2 * Math.sinh(pair.rapidity2),
      pair.transverse2[0],
      pair.transverse2[1],
    ]
    const pairingValue = symplecticPairing(p1, p2)
    const boostedP1 = applyReal4(testBoostMatrix, p1)
    const boostedP2 = applyReal4(testBoostMatrix, p2)
    const boostedPairing = symplecticPairing(boostedP1, boostedP2)

    const sReal = Math.cos(pairingValue)
    const sImag = Math.sin(pairingValue)
    return {
      label: pair.label,
      rapidityDifference: pair.rapidity1 - pair.rapidity2,
      symplecticPairingValue: pairingValue,
      scatteringPhaseRadians: pairingValue,
      sMatrixModulusError: Math.abs(Math.hypot(sReal, sImag) - 1),
      sMatrixDistanceFromIdentity: Math.hypot(sReal - 1, sImag),
      boostInvarianceError: Math.abs(boostedPairing - pairingValue),
    }
  })

  return {
    antisymmetryError,
    admissibilityMinimumMargin,
    wedgeCovarianceMaxError,
    fockCreationCancellationError,
    spacelikePauliJordanMax,
    timelikePauliJordanSample,
    scatteringRows,
  }
}

function runPart3Constructive4dCausalNet(): Part3Constructive4dCausalNetReport {
  const part3A = runPart3AMicrocausality()
  const part3B = runPart3BDiscreteHaagRuelleScattering()
  const part3C = runPart3CRindlerWedgeArakiWoods()
  const part3D = runPart3DRieffelWarpedBlsBenchmark()

  return {
    qcaSiteCount: part3A.siteCount,
    qcaHilbertDimension: part3A.hilbertDimension,
    qcaGraphDiameter: part3A.graphDiameter,
    qcaUnitarityError: part3A.unitarityError,
    qcaMaximumSpacelikeCommutator: part3A.maximumSpacelikeCommutator,
    qcaMinimumCausalConeCommutator: part3A.minimumCausalConeCommutator,
    continuousTimeSpacelikeTailAtDistance5: part3A.continuousTimeSpacelikeTailAtDistance5,
    microcausalityRows: part3A.rows,
    ringUnitarityError: part3B.ringUnitarityError,
    haagRuelleCoupling: part3B.coupling,
    haagRuelleRows: part3B.rows,
    maximumOpticalTheoremResidual: part3B.maximumOpticalTheoremResidual,
    maximumZeroCouplingPhaseShift: part3B.maximumZeroCouplingPhaseShift,
    luescherComparisonRows: part3B.luescherComparisonRows,
    maximumLuescherPhaseDiscrepancy: part3B.maximumLuescherPhaseDiscrepancy,
    selfConsistentBareMass: part3C.selfConsistentBareMass,
    selfConsistentInteractingMass: part3C.selfConsistentInteractingMass,
    selfConsistentGapResidual: part3C.selfConsistentGapResidual,
    rindlerWedgeRows: part3C.rindlerWedgeRows,
    exactManyBodyRows: part3C.exactManyBodyRows,
    rieffelAntisymmetryError: part3D.antisymmetryError,
    rieffelAdmissibilityMinimumMargin: part3D.admissibilityMinimumMargin,
    rieffelWedgeCovarianceMaxError: part3D.wedgeCovarianceMaxError,
    rieffelFockCreationCancellationError: part3D.fockCreationCancellationError,
    rieffelSpacelikePauliJordanMax: part3D.spacelikePauliJordanMax,
    rieffelTimelikePauliJordanSample: part3D.timelikePauliJordanSample,
    rieffelScatteringRows: part3D.scatteringRows,
  }
}

// =================================================================================================
// MAIN ENTRYPOINT
// =================================================================================================

export function runIntegerBoostRigidityAndInteracting4dCausalNetLab(): IntegerBoostRigidityAndInteracting4dCausalNetReport {
  const part1IntegerBoostRigidity = runPart1IntegerBoostRigidity()
  const part2InteractingTwoBodyCovariance = runPart2InteractingTwoBodyCovariance()
  const part3Constructive4dCausalNet = runPart3Constructive4dCausalNet()

  return {
    part1IntegerBoostRigidity,
    part2InteractingTwoBodyCovariance,
    part3Constructive4dCausalNet,
  }
}
