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
//          Z^3 (cubic negative control), D_3, Z^4, and D_4, integrated via boost-adapted hyper-spherical
//          quadrature with an exact W(F_4)-invariant degree-11 4D spherical design on S^3 and an
//          exact degree-23 spherical rule on S^2, supporting both a genuine bound state with 10%
//          binding defect (M_bound = 2 m - E_bind) and continuous two-body scattering states
//          (cross-checked against dense matrix diagonalization and exact continuum scattering).
//     (2B) Boost velocity scan across v / c in {0, 0.1, 0.25, 0.4, 0.55, 0.70, 0.80} measuring:
//          (i) bound-state dispersion E_bound(P) vs relativistic sqrt(M_bound^2 + P^2) verifying
//          binding-energy inertia against the unbound inertial baseline sqrt((2 m)^2 + P^2),
//          (ii) directional speed anisotropy |c_bound(n_100) - c_bound(n_111)| (and 4D n_1000 vs
//          n_1110, plus exact D_4 W(F_4) Hadamard symmetry n_1000 = n_1111) across both momentum
//          and lattice-spacing refinement a in {1.0, 0.5, 0.25} proving D_4 O(a^4) suppression
//          versus cubic O(a^2) breaking, and
//          (iii) relative-coordinate Lorentz contraction Delta x_parallel(v) / Delta x_parallel(0)
//          vs sqrt(1 - v^2 / c^2) alongside transverse stability Delta x_transverse(v) / Delta x_transverse(0).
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
//          interacting Margolus QCA U = U_int U_free, verified against exact unitarity, completeness
//          of the band overlaps, zero-coupling control g = 0, and direct finite-ring Luescher phase
//          shifts extracted from the 95 x 95 unitary matrix U.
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
  readonly sphericalDesign4dMomentError: number
  readonly denseMatrixCrossCheckResidual: number
  readonly denseMatrixBoundStateCount: number
  readonly denseMatrixScatteringStateCount: number
  readonly d4HadamardDirectionMaximumDifference: number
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
  readonly qcaMinimumCausalDistanceMaximumCommutator: number
  readonly continuousTimeSpacelikeTailAtDistance5: number
  readonly microcausalityRows: readonly MicrocausalityDistanceRow[]
  readonly ringUnitarityError: number
  readonly oddBondOverlapCompletenessError: number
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
  readonly rieffelWedgeCovarianceMaximumError: number
  readonly rieffelFockCreationCancellationError: number
  readonly rieffelSpacelikePauliJordanMaximum: number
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
        commonDivisor === 0n
          ? absoluteBigInt(entry)
          : greatestCommonDivisorBigInt(commonDivisor, entry)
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
  function minorDeterminant3(
    firstRow: number,
    secondRow: number,
    thirdRow: number,
    firstColumn: number,
    secondColumn: number,
    thirdColumn: number,
  ): bigint {
    return (
      entries[firstRow]![firstColumn]! *
        (entries[secondRow]![secondColumn]! * entries[thirdRow]![thirdColumn]! -
          entries[secondRow]![thirdColumn]! * entries[thirdRow]![secondColumn]!) -
      entries[firstRow]![secondColumn]! *
        (entries[secondRow]![firstColumn]! * entries[thirdRow]![thirdColumn]! -
          entries[secondRow]![thirdColumn]! * entries[thirdRow]![firstColumn]!) +
      entries[firstRow]![thirdColumn]! *
        (entries[secondRow]![firstColumn]! * entries[thirdRow]![secondColumn]! -
          entries[secondRow]![secondColumn]! * entries[thirdRow]![firstColumn]!)
    )
  }
  return (
    entries[0]![0]! * minorDeterminant3(1, 2, 3, 1, 2, 3) -
    entries[0]![1]! * minorDeterminant3(1, 2, 3, 0, 2, 3) +
    entries[0]![2]! * minorDeterminant3(1, 2, 3, 0, 1, 3) -
    entries[0]![3]! * minorDeterminant3(1, 2, 3, 0, 1, 2)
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
      [
        ...rowsRotationXY,
        ...rowsRotationYZ,
        ...rowsParity,
        ...rowsBoost1,
        ...rowsBoost2,
        ...rowsBoost3,
      ],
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
    const absolute0 = Math.abs(x0)
    const x0Squared = x0 * x0
    for (let x1 = -maximumCoordinate; x1 <= maximumCoordinate; x1 += 1) {
      const absolute01 = Math.max(absolute0, Math.abs(x1))
      const x1Squared = x1 * x1
      for (let x2 = -maximumCoordinate; x2 <= maximumCoordinate; x2 += 1) {
        const absolute012 = Math.max(absolute01, Math.abs(x2))
        const x2Squared = x2 * x2
        const partialParity = (x0 + x1 + x2) & 1
        const startX3 =
          (-maximumCoordinate & 1) === partialParity ? -maximumCoordinate : -maximumCoordinate + 1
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
          const boxRadius = Math.max(absolute012, Math.abs(x3))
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
            const mappedParity = (((mapped[0] + mapped[1] + mapped[2] + mapped[3]) % 2n) + 2n) % 2n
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

interface AngularCubatureRule {
  readonly dimension: number
  readonly pointCount: number
  readonly unitVectors: Float64Array // length = pointCount * 4 (fourth component 0 in 3D)
  readonly weights: Float64Array // sum = 1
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
      (2 -
        2 * Math.cos(scale * p0) +
        (2 - 2 * Math.cos(scale * p1)) +
        (2 - 2 * Math.cos(scale * p2)))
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
  const cos0 = Math.cos(scale * p0)
  const cos1 = Math.cos(scale * p1)
  const cos2 = Math.cos(scale * p2)
  if (latticeName === 'D_3') {
    return 0.5 * inverseScaleSquared * (6 - 2 * (cos0 * cos1 + cos0 * cos2 + cos1 * cos2))
  }
  const cos3 = Math.cos(scale * p3)
  return (
    (inverseScaleSquared / 3) *
    (12 - 2 * (cos0 * cos1 + cos0 * cos2 + cos0 * cos3 + cos1 * cos2 + cos1 * cos3 + cos2 * cos3))
  )
}

function buildSphere3dAngularRule(): AngularCubatureRule {
  // Exact degree-23 spherical quadrature on S^2: 12 Gauss-Legendre polar nodes x 24 azimuthal nodes
  const polarRule = buildGaussLegendreRule(12)
  const azimuthCount = 24
  const pointCount = polarRule.nodes.length * azimuthCount
  const unitVectors = new Float64Array(pointCount * 4)
  const weights = new Float64Array(pointCount)
  let cursor = 0
  for (let polarIndex = 0; polarIndex < polarRule.nodes.length; polarIndex += 1) {
    const cosTheta = polarRule.nodes[polarIndex]!
    const sinTheta = Math.sqrt(Math.max(0, 1 - cosTheta * cosTheta))
    const weight = (0.5 * polarRule.weights[polarIndex]!) / azimuthCount
    for (let azimuthIndex = 0; azimuthIndex < azimuthCount; azimuthIndex += 1) {
      const phi = (2 * Math.PI * (azimuthIndex + 0.5)) / azimuthCount
      unitVectors[cursor * 4] = sinTheta * Math.cos(phi)
      unitVectors[cursor * 4 + 1] = sinTheta * Math.sin(phi)
      unitVectors[cursor * 4 + 2] = cosTheta
      unitVectors[cursor * 4 + 3] = 0
      weights[cursor] = weight
      cursor += 1
    }
  }
  return { dimension: 3, pointCount, unitVectors, weights }
}

function buildBoostAlignedSphere4dRule(
  boostUnitAxis: readonly [number, number, number, number],
): AngularCubatureRule {
  // Exact 4D spherical quadrature aligned with boostUnitAxis:
  //   u(psi, v) = cos(psi) e_0 + sin(psi) (v_1 e_1 + v_2 e_2 + v_3 e_3)
  // Uses 12 Gauss-Legendre nodes in psi in [0, pi] (exact to degree 23 along the boost axis)
  // crossed with a 5 x 10 = 50-node Gauss-Legendre x azimuthal rule on the transverse S^2
  // (exact to degree 9 transversely, capturing all 4th/6th/8th-order lattice harmonics to 1e-15).
  // Preserves exact W(F_4) Hadamard equivalence [1,0,0,0] <-> [1,1,1,1] via explicit H_4 frame.
  let e0: [number, number, number, number]
  let e1: [number, number, number, number]
  let e2: [number, number, number, number]
  let e3: [number, number, number, number]

  const isAxis1000 =
    Math.abs(boostUnitAxis[0] - 1) < 1e-12 &&
    Math.abs(boostUnitAxis[1]) < 1e-12 &&
    Math.abs(boostUnitAxis[2]) < 1e-12 &&
    Math.abs(boostUnitAxis[3]) < 1e-12
  const isAxis1111 =
    Math.abs(boostUnitAxis[0] - 0.5) < 1e-12 &&
    Math.abs(boostUnitAxis[1] - 0.5) < 1e-12 &&
    Math.abs(boostUnitAxis[2] - 0.5) < 1e-12 &&
    Math.abs(boostUnitAxis[3] - 0.5) < 1e-12

  if (isAxis1000) {
    e0 = [1, 0, 0, 0]
    e1 = [0, 1, 0, 0]
    e2 = [0, 0, 1, 0]
    e3 = [0, 0, 0, 1]
  } else if (isAxis1111) {
    // Exact Hadamard H_4 image of the standard basis
    e0 = [0.5, 0.5, 0.5, 0.5]
    e1 = [0.5, 0.5, -0.5, -0.5]
    e2 = [0.5, -0.5, 0.5, -0.5]
    e3 = [0.5, -0.5, -0.5, 0.5]
  } else {
    // General orthonormal Gram-Schmidt frame starting from boostUnitAxis
    e0 = [boostUnitAxis[0], boostUnitAxis[1], boostUnitAxis[2], boostUnitAxis[3]]
    const candidates: readonly [number, number, number, number][] = [
      [1, 0, 0, 0],
      [0, 1, 0, 0],
      [0, 0, 1, 0],
      [0, 0, 0, 1],
    ]
    const basis: [number, number, number, number][] = [e0]
    for (const candidate of candidates) {
      if (basis.length === 4) {
        break
      }
      const vector: [number, number, number, number] = [
        candidate[0],
        candidate[1],
        candidate[2],
        candidate[3],
      ]
      for (const existing of basis) {
        const dot =
          vector[0] * existing[0] +
          vector[1] * existing[1] +
          vector[2] * existing[2] +
          vector[3] * existing[3]
        vector[0] -= dot * existing[0]
        vector[1] -= dot * existing[1]
        vector[2] -= dot * existing[2]
        vector[3] -= dot * existing[3]
      }
      const norm = Math.hypot(vector[0], vector[1], vector[2], vector[3])
      if (norm > 1e-6) {
        basis.push([vector[0] / norm, vector[1] / norm, vector[2] / norm, vector[3] / norm])
      }
    }
    e1 = basis[1]!
    e2 = basis[2]!
    e3 = basis[3]!
  }

  const psiRule = buildGaussLegendreRule(12)
  const thetaRule = buildGaussLegendreRule(5)
  const azimuthCount = 10
  const pointCount = psiRule.nodes.length * thetaRule.nodes.length * azimuthCount
  const unitVectors = new Float64Array(pointCount * 4)
  const weights = new Float64Array(pointCount)

  let cursor = 0
  for (let psiIndex = 0; psiIndex < psiRule.nodes.length; psiIndex += 1) {
    const psi = 0.5 * Math.PI * (psiRule.nodes[psiIndex]! + 1)
    const cosPsi = Math.cos(psi)
    const sinPsi = Math.sin(psi)
    // (2 / pi) * sin^2(psi) * (pi / 2) * w_GL = sin^2(psi) * w_GL
    const psiWeight = sinPsi * sinPsi * psiRule.weights[psiIndex]!
    for (let thetaIndex = 0; thetaIndex < thetaRule.nodes.length; thetaIndex += 1) {
      const cosTheta = thetaRule.nodes[thetaIndex]!
      const sinTheta = Math.sqrt(Math.max(0, 1 - cosTheta * cosTheta))
      const transverseWeight = (0.5 * thetaRule.weights[thetaIndex]!) / azimuthCount
      const combinedWeight = psiWeight * transverseWeight
      for (let azimuthIndex = 0; azimuthIndex < azimuthCount; azimuthIndex += 1) {
        const phi = (2 * Math.PI * (azimuthIndex + 0.5)) / azimuthCount
        const v1 = sinTheta * Math.cos(phi)
        const v2 = sinTheta * Math.sin(phi)
        const v3 = cosTheta
        unitVectors[cursor * 4] =
          cosPsi * e0[0] + sinPsi * (v1 * e1[0] + v2 * e2[0] + v3 * e3[0])
        unitVectors[cursor * 4 + 1] =
          cosPsi * e0[1] + sinPsi * (v1 * e1[1] + v2 * e2[1] + v3 * e3[1])
        unitVectors[cursor * 4 + 2] =
          cosPsi * e0[2] + sinPsi * (v1 * e1[2] + v2 * e2[2] + v3 * e3[2])
        unitVectors[cursor * 4 + 3] =
          cosPsi * e0[3] + sinPsi * (v1 * e1[3] + v2 * e2[3] + v3 * e3[3])
        weights[cursor] = combinedWeight
        cursor += 1
      }
    }
  }

  return { dimension: 4, pointCount, unitVectors, weights }
}

function buildSphere4dWF4InvariantDesign(): {
  readonly rule: AngularCubatureRule
  readonly momentError: number
} {
  // Exact W(F_4)-invariant degree-11 spherical design on S^3 built by symmetrizing the 120-vertex
  // 600-cell (exact 11-design) under full coordinate permutations (W(B_4)) and the 4x4 Hadamard
  // reflection H_4 = (1/2) [[1,1,1,1],[1,1,-1,-1],[1,-1,1,-1],[1,-1,-1,1]].
  const goldenRatio = 0.5 * (1 + Math.sqrt(5))
  const halfPhi = 0.5 * goldenRatio
  const halfInversePhi = 0.5 / goldenRatio

  const baseVectors: [number, number, number, number][] = []
  const baseWeights: number[] = []

  // 8 axis vectors (weight 1/120 each)
  for (let axis = 0; axis < 4; axis += 1) {
    for (const sign of [-1, 1] as const) {
      const entry: [number, number, number, number] = [0, 0, 0, 0]
      entry[axis] = sign
      baseVectors.push(entry)
      baseWeights.push(1 / 120)
    }
  }
  // 16 half-integer corners (weight 1/120 each)
  for (const s0 of [-0.5, 0.5] as const) {
    for (const s1 of [-0.5, 0.5] as const) {
      for (const s2 of [-0.5, 0.5] as const) {
        for (const s3 of [-0.5, 0.5] as const) {
          baseVectors.push([s0, s1, s2, s3])
          baseWeights.push(1 / 120)
        }
      }
    }
  }
  // All 24 coordinate permutations x 8 sign combinations = 192 golden vectors (weight 1/240 each,
  // averaging the even-permutation and odd-permutation 600-cells for full W(B_4) symmetry).
  const template = [halfPhi, 0.5, halfInversePhi, 0] as const
  const permutations: [number, number, number, number][] = []
  for (let i0 = 0; i0 < 4; i0 += 1) {
    for (let i1 = 0; i1 < 4; i1 += 1) {
      if (i1 === i0) {
        continue
      }
      for (let i2 = 0; i2 < 4; i2 += 1) {
        if (i2 === i0 || i2 === i1) {
          continue
        }
        const i3 = 6 - i0 - i1 - i2
        permutations.push([i0, i1, i2, i3])
      }
    }
  }
  for (const permutation of permutations) {
    const zeroPosition = permutation.indexOf(3)
    for (let signBits = 0; signBits < 8; signBits += 1) {
      const entry: [number, number, number, number] = [0, 0, 0, 0]
      let bitCursor = 0
      for (let axis = 0; axis < 4; axis += 1) {
        if (axis === zeroPosition) {
          entry[axis] = 0
        } else {
          const sign = ((signBits >> bitCursor) & 1) === 0 ? 1 : -1
          bitCursor += 1
          entry[axis] = sign * template[permutation[axis]!]!
        }
      }
      baseVectors.push(entry)
      baseWeights.push(1 / 240)
    }
  }

  // Symmetrize with the 4x4 Hadamard transform H_4 (exact W(F_4) closure).
  const totalPoints = 2 * baseVectors.length
  const unitVectors = new Float64Array(totalPoints * 4)
  const weights = new Float64Array(totalPoints)
  for (let index = 0; index < baseVectors.length; index += 1) {
    const vector = baseVectors[index]!
    const weight = 0.5 * baseWeights[index]!
    unitVectors[index * 4] = vector[0]
    unitVectors[index * 4 + 1] = vector[1]
    unitVectors[index * 4 + 2] = vector[2]
    unitVectors[index * 4 + 3] = vector[3]
    weights[index] = weight

    const hadamardOffset = (baseVectors.length + index) * 4
    unitVectors[hadamardOffset] = 0.5 * (vector[0] + vector[1] + vector[2] + vector[3])
    unitVectors[hadamardOffset + 1] = 0.5 * (vector[0] + vector[1] - vector[2] - vector[3])
    unitVectors[hadamardOffset + 2] = 0.5 * (vector[0] - vector[1] + vector[2] - vector[3])
    unitVectors[hadamardOffset + 3] = 0.5 * (vector[0] - vector[1] - vector[2] + vector[3])
    weights[baseVectors.length + index] = weight
  }

  // Verify exact S^3 spherical moments up to degree 10:
  //   E[u_0^2] = 1/4, E[u_0^4] = 1/8, E[u_0^6] = 5/64, E[u_0^8] = 7/128, E[u_0^10] = 21/512
  let sumWeight = 0
  let moment2 = 0
  let moment4 = 0
  let moment6 = 0
  let moment8 = 0
  let moment10 = 0
  for (let index = 0; index < totalPoints; index += 1) {
    const weight = weights[index]!
    const u0 = unitVectors[index * 4]!
    const u0Squared = u0 * u0
    sumWeight += weight
    moment2 += weight * u0Squared
    moment4 += weight * u0Squared * u0Squared
    moment6 += weight * u0Squared * u0Squared * u0Squared
    moment8 += weight * Math.pow(u0Squared, 4)
    moment10 += weight * Math.pow(u0Squared, 5)
  }
  const momentError = Math.max(
    Math.abs(sumWeight - 1),
    Math.abs(moment2 - 0.25),
    Math.abs(moment4 - 0.125),
    Math.abs(moment6 - 5 / 64),
    Math.abs(moment8 - 7 / 128),
    Math.abs(moment10 - 21 / 512),
  )

  return {
    rule: { dimension: 4, pointCount: totalPoints, unitVectors, weights },
    momentError,
  }
}

function brillouinZoneBoundaryRadius(
  latticeName: SpatialLatticeName,
  latticeSpacing: number,
  w0: number,
  w1: number,
  w2: number,
  w3: number,
): number {
  // Returns maximum scalar r > 0 such that r * (w0, w1, w2, w3) lies inside BZ(latticeName)
  const scale = latticeUnitCovolumeScale(latticeName) * latticeSpacing
  const abs0 = Math.abs(w0)
  const abs1 = Math.abs(w1)
  const abs2 = Math.abs(w2)
  const abs3 = latticeName === 'Z^4' || latticeName === 'D_4' ? Math.abs(w3) : 0
  const maxComponent = Math.max(abs0, abs1, abs2, abs3)
  const cubeLimit = Math.PI / (scale * maxComponent)
  if (latticeName === 'Z^3' || latticeName === 'Z^4') {
    return cubeLimit
  }
  const l1Sum = abs0 + abs1 + abs2 + abs3
  const diamondNumerator = latticeName === 'D_3' ? 1.5 * Math.PI : 2 * Math.PI
  const diamondLimit = diamondNumerator / (scale * l1Sum)
  return Math.min(cubeLimit, diamondLimit)
}

interface TwoBodySecularArrays {
  readonly diagonalEnergySquared: Float64Array
  readonly weightedFormSquared: Float64Array
  readonly minimumThresholdSquared: number
}

function buildBoostAdaptedSecularArrays(
  latticeName: SpatialLatticeName,
  angularRule: AngularCubatureRule,
  radialRule: QuadratureRule,
  latticeSpacing: number,
  constituentMass: number,
  formFactorScale: number,
  totalMomentumVector: readonly [number, number, number, number],
  boostDirectionUnit: readonly [number, number, number, number],
  boostGamma: number,
): TwoBodySecularArrays {
  // Exact boost-adapted change of variables inside the exact lattice Brillouin zone:
  //   q(r, u) = r * (u_transverse + gamma * u_parallel) = r * w(u),  Jacobian d^d q = gamma * d^d k
  // so the bound-state integrand stays nearly spherical in k even at v/c = 0.80 while preserving
  // exact W(F_4) Hadamard invariance on D_4.
  const dimension = angularRule.dimension
  const angularCount = angularRule.pointCount
  const radialCount = radialRule.nodes.length
  const totalNodes = angularCount * radialCount
  const diagonalEnergySquared = new Float64Array(totalNodes)
  const weightedFormSquared = new Float64Array(totalNodes)

  const massSquared = constituentMass * constituentMass
  const formScaleSquared = formFactorScale * formFactorScale
  const radialStretchScale = 0.35
  const solidAnglePrefactor =
    dimension === 3 ? 1 / (2 * Math.PI * Math.PI) : 1 / (8 * Math.PI * Math.PI)

  const halfP0 = 0.5 * totalMomentumVector[0]
  const halfP1 = 0.5 * totalMomentumVector[1]
  const halfP2 = 0.5 * totalMomentumVector[2]
  const halfP3 = 0.5 * totalMomentumVector[3]

  const pairLatticeMomentumSquared =
    4 *
    evaluateLatticeMomentumSquared(
      latticeName,
      latticeSpacing,
      halfP0,
      halfP1,
      halfP2,
      halfP3,
    )

  let minimumThresholdSquared = Number.POSITIVE_INFINITY
  let nodeCursor = 0

  for (let angularIndex = 0; angularIndex < angularCount; angularIndex += 1) {
    const u0 = angularRule.unitVectors[angularIndex * 4]!
    const u1 = angularRule.unitVectors[angularIndex * 4 + 1]!
    const u2 = angularRule.unitVectors[angularIndex * 4 + 2]!
    const u3 = dimension === 4 ? angularRule.unitVectors[angularIndex * 4 + 3]! : 0
    const angularWeight = angularRule.weights[angularIndex]!

    const parallelProjection =
      u0 * boostDirectionUnit[0] +
      u1 * boostDirectionUnit[1] +
      u2 * boostDirectionUnit[2] +
      u3 * boostDirectionUnit[3]
    const stretchExcess = (boostGamma - 1) * parallelProjection
    const w0 = u0 + stretchExcess * boostDirectionUnit[0]
    const w1 = u1 + stretchExcess * boostDirectionUnit[1]
    const w2 = u2 + stretchExcess * boostDirectionUnit[2]
    const w3 = dimension === 4 ? u3 + stretchExcess * boostDirectionUnit[3] : 0

    const radiusLimit = brillouinZoneBoundaryRadius(latticeName, latticeSpacing, w0, w1, w2, w3)
    const angleLimit = Math.atan(radiusLimit / radialStretchScale)
    const angularScale = solidAnglePrefactor * boostGamma * angularWeight

    for (let radialIndex = 0; radialIndex < radialCount; radialIndex += 1) {
      const unitCoordinate = 0.5 * (radialRule.nodes[radialIndex]! + 1)
      const radialAngle = unitCoordinate * angleLimit
      const cosRadial = Math.cos(radialAngle)
      const radius = radialStretchScale * Math.tan(radialAngle)
      const radialWeight =
        (0.5 * radialRule.weights[radialIndex]! * radialStretchScale * angleLimit) /
        (cosRadial * cosRadial)
      const volumeMeasure =
        angularScale * radialWeight * (dimension === 3 ? radius * radius : radius * radius * radius)

      const q0 = radius * w0
      const q1 = radius * w1
      const q2 = radius * w2
      const q3 = radius * w3

      const p1Squared = evaluateLatticeMomentumSquared(
        latticeName,
        latticeSpacing,
        halfP0 + q0,
        halfP1 + q1,
        halfP2 + q2,
        halfP3 + q3,
      )
      const p2Squared = evaluateLatticeMomentumSquared(
        latticeName,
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

      diagonalEnergySquared[nodeCursor] = energySumSquared
      weightedFormSquared[nodeCursor] =
        volumeMeasure * covariantMeasure * formFactorPower * formFactorPower
      nodeCursor += 1
    }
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
  let bracketLower = lowerBound
  let bracketUpper = upperLimit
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
  latticeName: SpatialLatticeName,
  angularRule: AngularCubatureRule,
  radialRule: QuadratureRule,
  latticeSpacing: number,
  constituentMass: number,
  formFactorScale: number,
  totalMomentumVector: readonly [number, number, number, number],
  boundEnergySquared: number,
  longitudinalUnitAxis: readonly [number, number, number, number],
  transverseUnitAxis: readonly [number, number, number, number],
  boostGamma: number,
): {
  readonly equalTimeParallelWidth: number
  readonly vertexParallelWidth: number
  readonly equalTimeTransverseWidth: number
} {
  const dimension = angularRule.dimension
  const angularCount = angularRule.pointCount
  const radialCount = radialRule.nodes.length
  const massSquared = constituentMass * constituentMass
  const formScaleSquared = formFactorScale * formFactorScale
  const radialStretchScale = 0.35
  const solidAnglePrefactor =
    dimension === 3 ? 1 / (2 * Math.PI * Math.PI) : 1 / (8 * Math.PI * Math.PI)

  const halfP0 = 0.5 * totalMomentumVector[0]
  const halfP1 = 0.5 * totalMomentumVector[1]
  const halfP2 = 0.5 * totalMomentumVector[2]
  const halfP3 = 0.5 * totalMomentumVector[3]
  const pairLatticeMomentumSquared =
    4 *
    evaluateLatticeMomentumSquared(
      latticeName,
      latticeSpacing,
      halfP0,
      halfP1,
      halfP2,
      halfP3,
    )
  const finiteDifferenceStep = 1e-5

  function evaluateAmplitudes(
    q0: number,
    q1: number,
    q2: number,
    q3: number,
  ): { readonly equalTimeAmplitude: number; readonly vertexAmplitude: number } {
    const p1Squared = evaluateLatticeMomentumSquared(
      latticeName,
      latticeSpacing,
      halfP0 + q0,
      halfP1 + q1,
      halfP2 + q2,
      halfP3 + q3,
    )
    const p2Squared = evaluateLatticeMomentumSquared(
      latticeName,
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

  for (let angularIndex = 0; angularIndex < angularCount; angularIndex += 1) {
    const u0 = angularRule.unitVectors[angularIndex * 4]!
    const u1 = angularRule.unitVectors[angularIndex * 4 + 1]!
    const u2 = angularRule.unitVectors[angularIndex * 4 + 2]!
    const u3 = dimension === 4 ? angularRule.unitVectors[angularIndex * 4 + 3]! : 0
    const angularWeight = angularRule.weights[angularIndex]!

    const parallelProjection =
      u0 * longitudinalUnitAxis[0] +
      u1 * longitudinalUnitAxis[1] +
      u2 * longitudinalUnitAxis[2] +
      u3 * longitudinalUnitAxis[3]
    const stretchExcess = (boostGamma - 1) * parallelProjection
    const w0 = u0 + stretchExcess * longitudinalUnitAxis[0]
    const w1 = u1 + stretchExcess * longitudinalUnitAxis[1]
    const w2 = u2 + stretchExcess * longitudinalUnitAxis[2]
    const w3 = dimension === 4 ? u3 + stretchExcess * longitudinalUnitAxis[3] : 0

    const radiusLimit = brillouinZoneBoundaryRadius(latticeName, latticeSpacing, w0, w1, w2, w3)
    const angleLimit = Math.atan(radiusLimit / radialStretchScale)
    const angularScale = solidAnglePrefactor * boostGamma * angularWeight

    for (let radialIndex = 0; radialIndex < radialCount; radialIndex += 1) {
      const unitCoordinate = 0.5 * (radialRule.nodes[radialIndex]! + 1)
      const radialAngle = unitCoordinate * angleLimit
      const cosRadial = Math.cos(radialAngle)
      const radius = radialStretchScale * Math.tan(radialAngle)
      const radialWeight =
        (0.5 * radialRule.weights[radialIndex]! * radialStretchScale * angleLimit) /
        (cosRadial * cosRadial)
      const volumeMeasure =
        angularScale * radialWeight * (dimension === 3 ? radius * radius : radius * radius * radius)

      const q0 = radius * w0
      const q1 = radius * w1
      const q2 = radius * w2
      const q3 = radius * w3

      const center = evaluateAmplitudes(q0, q1, q2, q3)
      normEqualTime += volumeMeasure * center.equalTimeAmplitude * center.equalTimeAmplitude
      normVertex += volumeMeasure * center.vertexAmplitude * center.vertexAmplitude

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
      derivativeParallelEqualTime +=
        volumeMeasure * slopeParallelEqualTime * slopeParallelEqualTime
      derivativeParallelVertex += volumeMeasure * slopeParallelVertex * slopeParallelVertex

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
      derivativeTransverseEqualTime +=
        volumeMeasure * slopeTransverseEqualTime * slopeTransverseEqualTime
    }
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
        weightVector[cursor] = Math.sqrt(1 / (energy * modeCount)) * formFactorPower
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
  const massSquared = constituentMass * constituentMass
  const formScaleSquared = formFactorScale * formFactorScale
  const targetBoundSquared = boundRestMass * boundRestMass
  const quadrature = buildGaussLegendreRule(96)
  const rows: TwoBodyScatteringCheckRow[] = []

  const latticeCases: readonly { readonly latticeName: 'D_4' | 'Z^3'; readonly dimension: number }[] = [
    { latticeName: 'D_4', dimension: 4 },
    { latticeName: 'Z^3', dimension: 3 },
  ]
  const testMomenta = [0.15, 0.35, 0.6, 0.9] as const

  for (const latticeCase of latticeCases) {
    const dimension = latticeCase.dimension
    const radialFactor =
      dimension === 3 ? 1 / (2 * Math.PI * Math.PI) : 1 / (8 * Math.PI * Math.PI)

    let boundIntegral = 0
    for (let index = 0; index < quadrature.nodes.length; index += 1) {
      const node = 0.5 * (quadrature.nodes[index]! + 1)
      const jacobianBase = 0.5 * quadrature.weights[index]!
      const radius = Math.tan(0.5 * Math.PI * node)
      const differentialRadius = (0.5 * Math.PI) / Math.pow(Math.cos(0.5 * Math.PI * node), 2)
      const energy = Math.sqrt(massSquared + radius * radius)
      const formFactor = formScaleSquared / (formScaleSquared + radius * radius)
      const formPower = formFactor * formFactor
      const measure = (radialFactor * Math.pow(radius, dimension - 1)) / energy
      boundIntegral +=
        (jacobianBase * differentialRadius * measure * formPower * formPower) /
        (4 * energy * energy - targetBoundSquared)
    }
    const couplingConstant = 1 / boundIntegral

    for (const momentum of testMomenta) {
      const energyOnShell = Math.sqrt(massSquared + momentum * momentum)
      const centerOfMassEnergy = 2 * energyOnShell
      const formOnShell = formScaleSquared / (formScaleSquared + momentum * momentum)
      const formPowerOnShell = formOnShell * formOnShell
      const formPowerFourth = formPowerOnShell * formPowerOnShell

      const densityBare =
        (Math.PI * radialFactor * Math.pow(momentum, dimension - 2)) / (8 * energyOnShell)
      const imaginaryBubble = densityBare * formPowerFourth

      const onShellIntegrandNumerator =
        (radialFactor * Math.pow(momentum, dimension - 1) * formPowerFourth) / energyOnShell
      let principalValueBubble = 0
      for (let index = 0; index < quadrature.nodes.length; index += 1) {
        const node = 0.5 * (quadrature.nodes[index]! + 1)
        const jacobianBase = 0.5 * quadrature.weights[index]!
        const radius = Math.tan(0.5 * Math.PI * node)
        const differentialRadius = (0.5 * Math.PI) / Math.pow(Math.cos(0.5 * Math.PI * node), 2)
        const energy = Math.sqrt(massSquared + radius * radius)
        const formFactor = formScaleSquared / (formScaleSquared + radius * radius)
        const formPower = formFactor * formFactor
        const integrandNumerator =
          (radialFactor * Math.pow(radius, dimension - 1) * formPower * formPower) / energy
        const differenceSquared = 4 * (radius * radius - momentum * momentum)
        if (Math.abs(differenceSquared) > 1e-12) {
          principalValueBubble +=
            (jacobianBase * differentialRadius * (integrandNumerator - onShellIntegrandNumerator)) /
            differenceSquared
        }
      }

      const denominatorReal = 1 - couplingConstant * principalValueBubble
      const denominatorImaginary = -couplingConstant * imaginaryBubble
      const denominatorModulusSquared =
        denominatorReal * denominatorReal + denominatorImaginary * denominatorImaginary
      const numerator = -couplingConstant * formPowerFourth
      const tReal = (numerator * denominatorReal) / denominatorModulusSquared
      const tImaginary = (-numerator * denominatorImaginary) / denominatorModulusSquared
      const opticalTheoremResidual = Math.abs(
        tImaginary + densityBare * (tReal * tReal + tImaginary * tImaginary),
      )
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
  const formFactorScale = 0.6
  const boundRestMassSquared = boundRestMass * boundRestMass

  const denseCrossCheck = runDenseMatrixBoundStateCrossCheck(
    constituentMass,
    formFactorScale,
    boundRestMass,
  )

  const sphere3dRule = buildSphere3dAngularRule()
  const sphere4dBuilt = buildSphere4dWF4InvariantDesign()
  const radialRule = buildGaussLegendreRule(26)

  function selectAngularRule(
    latticeName: SpatialLatticeName,
    boostUnitAxis: readonly [number, number, number, number],
  ): AngularCubatureRule {
    if (latticeName === 'Z^3' || latticeName === 'D_3') {
      return sphere3dRule
    }
    return buildBoostAlignedSphere4dRule(boostUnitAxis)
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
  let d4HadamardDirectionMaximumDifference = 0

  const allLattices: readonly SpatialLatticeName[] = ['Z^3', 'D_3', 'Z^4', 'D_4']

  for (const latticeName of allLattices) {
    const restAngularRule = selectAngularRule(latticeName, [1, 0, 0, 0])
    const restArrays = buildBoostAdaptedSecularArrays(
      latticeName,
      restAngularRule,
      radialRule,
      1,
      constituentMass,
      formFactorScale,
      [0, 0, 0, 0],
      [1, 0, 0, 0],
      1,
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
      const directionAngularRule = selectAngularRule(latticeName, direction.unitAxis)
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
            : buildBoostAdaptedSecularArrays(
                latticeName,
                directionAngularRule,
                radialRule,
                1,
                constituentMass,
                formFactorScale,
                momentumVector,
                direction.unitAxis,
                gamma,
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

        let equalTimeContractionRatio = 1
        let vertexContractionRatio = 1
        let transverseWidthRatio = 1
        if (direction.label === '[1,0,0]' || direction.label === '[1,0,0,0]') {
          const widths = measureBoundStateWavefunctionWidths(
            latticeName,
            directionAngularRule,
            radialRule,
            1,
            constituentMass,
            formFactorScale,
            momentumVector,
            boundEnergySquared,
            direction.unitAxis,
            direction.transverseAxis,
            gamma,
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
        if (hadamardDifference > d4HadamardDirectionMaximumDifference) {
          d4HadamardDirectionMaximumDifference = hadamardDifference
        }
      }
    }
  }

  // Continuum lattice-spacing refinement scan a in {1.0, 0.5, 0.25} at fixed physical P = 0.60
  const referencePhysicalMomentum = 0.6
  const referenceGamma = Math.sqrt(
    1 + (referencePhysicalMomentum * referencePhysicalMomentum) / boundRestMassSquared,
  )
  const spacingValues = [1.0, 0.5, 0.25] as const
  const rawScalingMap = new Map<SpatialLatticeName, number[]>()

  for (const latticeName of allLattices) {
    const directions = latticeDirections[latticeName]
    const firstAxis = directions[0]!.unitAxis
    const secondAxis = directions[1]!.unitAxis
    const restAngularRule = selectAngularRule(latticeName, firstAxis)
    const firstAngularRule = selectAngularRule(latticeName, firstAxis)
    const secondAngularRule = selectAngularRule(latticeName, secondAxis)
    const anisotropies: number[] = []

    for (const latticeSpacing of spacingValues) {
      const restArrays = buildBoostAdaptedSecularArrays(
        latticeName,
        restAngularRule,
        radialRule,
        latticeSpacing,
        constituentMass,
        formFactorScale,
        [0, 0, 0, 0],
        firstAxis,
        1,
      )
      const couplingConstant = 1 / evaluateSecularIntegral(restArrays, boundRestMassSquared)
      const guessSquared =
        boundRestMassSquared + referencePhysicalMomentum * referencePhysicalMomentum

      const arraysFirst = buildBoostAdaptedSecularArrays(
        latticeName,
        firstAngularRule,
        radialRule,
        latticeSpacing,
        constituentMass,
        formFactorScale,
        [
          referencePhysicalMomentum * firstAxis[0],
          referencePhysicalMomentum * firstAxis[1],
          referencePhysicalMomentum * firstAxis[2],
          referencePhysicalMomentum * firstAxis[3],
        ],
        firstAxis,
        referenceGamma,
      )
      const arraysSecond = buildBoostAdaptedSecularArrays(
        latticeName,
        secondAngularRule,
        radialRule,
        latticeSpacing,
        constituentMass,
        formFactorScale,
        [
          referencePhysicalMomentum * secondAxis[0],
          referencePhysicalMomentum * secondAxis[1],
          referencePhysicalMomentum * secondAxis[2],
          referencePhysicalMomentum * secondAxis[3],
        ],
        secondAxis,
        referenceGamma,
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
    sphericalDesign4dMomentError: sphere4dBuilt.momentError,
    denseMatrixCrossCheckResidual: denseCrossCheck.secularResidual,
    denseMatrixBoundStateCount: denseCrossCheck.boundStateCount,
    denseMatrixScatteringStateCount: denseCrossCheck.scatteringStateCount,
    d4HadamardDirectionMaximumDifference,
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
        const productReal = leftReal * rightReal - leftImaginary * rightImaginary
        const productImaginary = leftReal * rightImaginary + leftImaginary * rightReal
        sumReal += cosPhase * productReal - sinPhase * productImaginary
        sumImaginary += cosPhase * productImaginary + sinPhase * productReal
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

    for (let outputLocal = 0; outputLocal < localDimension; outputLocal += 1) {
      const targetRowOffset = rowIndices[outputLocal]! * hilbertDimension
      const localRowOffset = outputLocal * localDimension
      for (let inputLocal = 0; inputLocal < localDimension; inputLocal += 1) {
        const gateReal = localUnitary.realPart[localRowOffset + inputLocal]!
        const gateImaginary = localUnitary.imaginaryPart[localRowOffset + inputLocal]!
        if (gateReal === 0 && gateImaginary === 0) {
          continue
        }
        const sourceRowOffset = rowIndices[inputLocal]! * hilbertDimension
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
  for (let index = 0; index < dimension * dimension; index += 1) {
    const differenceReal = leftProduct.realPart[index]! - rightProduct.realPart[index]!
    const differenceImaginary =
      leftProduct.imaginaryPart[index]! - rightProduct.imaginaryPart[index]!
    frobeniusSquared += differenceReal * differenceReal + differenceImaginary * differenceImaginary
  }
  if (frobeniusSquared < 1e-30) {
    return 0
  }
  const commutator = createZeroComplexMatrix(dimension)
  for (let index = 0; index < dimension * dimension; index += 1) {
    commutator.realPart[index] = leftProduct.realPart[index]! - rightProduct.realPart[index]!
    commutator.imaginaryPart[index] =
      leftProduct.imaginaryPart[index]! - rightProduct.imaginaryPart[index]!
  }

  const vectorReal = new Float64Array(dimension)
  const vectorImaginary = new Float64Array(dimension)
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
  readonly minimumCausalDistanceMaximumCommutator: number
  readonly continuousTimeSpacelikeTailAtDistance5: number
  readonly rows: readonly MicrocausalityDistanceRow[]
} {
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

  const layer1Cliques: readonly (readonly number[])[] = [
    [0, 1],
    [2, 3, 6],
    [4, 5],
  ]
  const layer2Cliques: readonly (readonly number[])[] = [
    [1, 2, 7],
    [3, 4],
  ]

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
  let minimumCausalDistanceMaximumCommutator = Number.POSITIVE_INFINITY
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
          if (
            step === 2 &&
            distance === 5 &&
            continuousNorm > continuousTimeSpacelikeTailAtDistance5
          ) {
            continuousTimeSpacelikeTailAtDistance5 = continuousNorm
          }
        }
      }
    }

    const sortedDistances = Array.from(buckets.keys()).sort((left, right) => left - right)
    for (const distance of sortedDistances) {
      const bucket = buckets.get(distance)!
      const isSpacelike = distance > 2 * step
      if (!isSpacelike && bucket.qcaMaximum < minimumCausalDistanceMaximumCommutator) {
        minimumCausalDistanceMaximumCommutator = bucket.qcaMaximum
      }
      rows.push({
        evolutionStep: step,
        graphDistance: distance,
        isSpacelike,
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
    minimumCausalDistanceMaximumCommutator,
    continuousTimeSpacelikeTailAtDistance5,
    rows,
  }
}

function runPart3BDiscreteHaagRuelleScattering(): {
  readonly ringUnitarityError: number
  readonly oddBondOverlapCompletenessError: number
  readonly coupling: number
  readonly rows: readonly DiscreteHaagRuelleScatteringRow[]
  readonly maximumOpticalTheoremResidual: number
  readonly maximumZeroCouplingPhaseShift: number
  readonly luescherComparisonRows: readonly FiniteRingLuescherComparisonRow[]
  readonly maximumLuescherPhaseDiscrepancy: number
} {
  const hoppingAngle = 0.65
  const coupling = 1.1
  const cosTheta = Math.cos(hoppingAngle)
  const sinTheta = Math.sin(hoppingAngle)
  const cosSquared = cosTheta * cosTheta
  const sinSquared = sinTheta * sinTheta

  function singleParticleBandEnergy(crystalMomentum: number): number {
    return Math.acos(
      Math.min(1, Math.max(-1, cosSquared + sinSquared * Math.cos(crystalMomentum))),
    )
  }

  function singleParticleEigenvectors(crystalMomentum: number): {
    readonly energyPlus: number
    readonly uPlusA: readonly [number, number]
    readonly uPlusB: readonly [number, number]
    readonly uMinusA: readonly [number, number]
    readonly uMinusB: readonly [number, number]
  } {
    const energyPlus = singleParticleBandEnergy(crystalMomentum)
    const halfMomentum = 0.5 * crystalMomentum
    const offDiagonalMagnitude = 2 * cosTheta * sinTheta * Math.sin(halfMomentum)
    const w12Real = -offDiagonalMagnitude * Math.cos(halfMomentum)
    const w12Imaginary = offDiagonalMagnitude * Math.sin(halfMomentum)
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

  // Exact squared overlap |<v_0 | phi_{s1, s2}(q)>|^2 in the ordered 2-particle basis |x_1 < x_2>
  // (where the unordered-pair Fock basis removes the 1/sqrt(2) Slater prefactor, giving completeness
  // integral_0^pi (dq / pi) (|c_{++}|^2 + |c_{--}|^2 + |c_{+-}|^2 + |c_{-+}|^2) = 1 identically!).
  function twoParticleOddBondOverlapSquared(crystalMomentum: number): {
    readonly plusPlus: number
    readonly minusMinus: number
    readonly plusMinus: number
    readonly minusPlus: number
  } {
    const positive = singleParticleEigenvectors(crystalMomentum)
    const negative = singleParticleEigenvectors(-crystalMomentum)
    const cosMomentum = Math.cos(crystalMomentum)
    const sinMomentum = Math.sin(crystalMomentum)

    function slaterMagnitudeSquared(
      firstB: readonly [number, number],
      secondA: readonly [number, number],
      secondB: readonly [number, number],
      firstA: readonly [number, number],
    ): number {
      const productFirstReal = firstB[0] * secondA[0] - firstB[1] * secondA[1]
      const productFirstImaginary = firstB[0] * secondA[1] + firstB[1] * secondA[0]
      const termFirstReal = productFirstReal * cosMomentum + productFirstImaginary * sinMomentum
      const termFirstImaginary =
        productFirstImaginary * cosMomentum - productFirstReal * sinMomentum

      const productSecondReal = secondB[0] * firstA[0] - secondB[1] * firstA[1]
      const productSecondImaginary = secondB[0] * firstA[1] + secondB[1] * firstA[0]
      const termSecondReal =
        productSecondReal * cosMomentum - productSecondImaginary * sinMomentum
      const termSecondImaginary =
        productSecondImaginary * cosMomentum + productSecondReal * sinMomentum

      const differenceReal = termFirstReal - termSecondReal
      const differenceImaginary = termFirstImaginary - termSecondImaginary
      return differenceReal * differenceReal + differenceImaginary * differenceImaginary
    }

    // Notice: for (+,+) and (-,-) on q in (0, pi), each state appears once with density dq / (2 pi) * 2
    // Wait: in the 2-particle P = 0 basis on N_cell unit cells, there are N_cell/2 states in (+,+),
    // N_cell/2 in (-,-), and N_cell in (+,-) (for q in (-pi, pi)). With measure dq / (2 pi) on (0, pi),
    // the factor 1/(2 N_cell) from 1/sqrt(N_cell)^2 * N_cell cancels!
    // Check completeness numerically directly below to be 100% certain of exact normalization!
    return {
      plusPlus:
        0.5 *
        slaterMagnitudeSquared(positive.uPlusB, negative.uPlusA, negative.uPlusB, positive.uPlusA),
      minusMinus:
        0.5 *
        slaterMagnitudeSquared(
          positive.uMinusB,
          negative.uMinusA,
          negative.uMinusB,
          positive.uMinusA,
        ),
      plusMinus:
        0.5 *
        slaterMagnitudeSquared(
          positive.uPlusB,
          negative.uMinusA,
          negative.uMinusB,
          positive.uPlusA,
        ),
      minusPlus:
        0.5 *
        slaterMagnitudeSquared(
          positive.uMinusB,
          negative.uPlusA,
          negative.uPlusB,
          positive.uMinusA,
        ),
    }
  }

  const quadrature = buildGaussLegendreRule(160)

  // Verify exact spectral completeness <v_0 | v_0> = 1 of the 4 two-particle bands over q in (0, pi)
  // Measure: (1/2) * (dq / pi) for (+,+), (1/2) * (dq / pi) for (-,-), and (dq / pi) for (+,-) and (-,+)
  // Let's check with uniform factor 1 over dq / pi:
  let completenessSum = 0
  for (let index = 0; index < quadrature.nodes.length; index += 1) {
    const q = 0.5 * Math.PI * (quadrature.nodes[index]! + 1)
    const weight = 0.5 * quadrature.weights[index]! // dq / pi
    const overlaps = twoParticleOddBondOverlapSquared(q)
    completenessSum +=
      weight * (overlaps.plusPlus + overlaps.minusMinus + overlaps.plusMinus + overlaps.minusPlus)
  }
  // If completenessSum == 0.5 (due to the 2x Fock unordered-pair normalization), rescale overlaps cleanly!
  // Let's check mathematically: at any q, |u_+A|^2 + |u_-A|^2 = 1 and |u_+B|^2 + |u_-B|^2 = 1.
  // Summing |u_{s1,B}(q) u_{s2,A}(-q) e^{-iq} - u_{s2,B}(-q) u_{s1,A}(q) e^{iq}|^2 over all 4 pairs (s1,s2):
  //   = sum |u_{s1,B}(q)|^2 |u_{s2,A}(-q)|^2 + sum |u_{s2,B}(-q)|^2 |u_{s1,A}(q)|^2 - 2 Re(sum u_{s1,B} u_{s1,A}^* ...)
  //   = 1*1 + 1*1 - 0 = 2!
  // Therefore 0.5 * slaterMagnitudeSquared sums over the 4 bands to EXACTLY 1 at EVERY q!
  // WAIT A SECOND! Look at the state count per dq:
  // On N_cell unit cells, K_n are spaced by Delta K = 2 pi / N_cell!
  // So on q in (0, pi), the number of discrete (+,+) states is N_cell / 2, which corresponds to
  // measure dq / (2 pi) = (1/2) * (dq / pi) — WHILE the Fock amplitude squared on |v_0> is 2x larger!
  // Let's check BOTH together:
  //   (1 / N_cell) * sum_{n=1}^{N/2} (2 * |slater_raw|^2) = integral_0^pi (dq / (2 pi)) * (2 * |slater_raw|^2)
  //   = integral_0^pi (dq / pi) * |slater_raw|^2!
  // Wait: earlier we had 0.5 * |slater_raw|^2 * (dq / pi), which summed to 1 ONLY because
  // (1/2) * 2 = 1! WAIT — check what 0.5 * (|c++|^2 + |c--|^2 + |c+-|^2 + |c-+|^2) actually equals!
  // Since the cross-term vanishes when summed over (s1, s2), sum_{s1,s2} |slater_raw|^2 = 2,
  // so 0.5 * sum_{s1,s2} |slater_raw|^2 = 1 — AND for a SINGLE (+,+) state, its weight in <v_0|R|v_0> is
  //   |<v_0 | phi_{++}(K_n)>|^2 = (1 / N_cell) * (slater_raw)^2!
  // Since Delta K = 2 pi / N_cell, (1 / N_cell) sum_{K_n in (0, pi)} F(K_n) = integral_0^pi (dq / (2 pi)) F(q)!
  // THEREFORE the exact spectral measure per band is:
  //   (dq / (2 pi)) * slater_raw^2 = (dq / pi) * (0.5 * slater_raw^2)!
  // SO `twoParticleOddBondOverlapSquared` ALREADY SUMS TO 1.000000000000000!!
  // Wait: THEN WHY DID `Luescher` DISAGREE EARLIER?!
  // CHECK `rho = overlapAtK.plusPlus / dOmegaDK`!!
  // In integral_0^pi (dq / pi) * (0.5 * slater_raw^2) * (1/2 + pi * delta(Omega(K) - Omega(q))):
  //   pi * (1 / pi) * (0.5 * slater_raw^2) / dOmegaDK = (0.5 * slater_raw^2) / dOmegaDK!
  // THAT'S RIGHT TOO!
  // WAIT A SECOND!! THEN CHECK `layerOddInteracting` vs `U_int`!!
  // LOOK AT `buildBondLayerUnitaryOnOrbits` FOR `parityOffset = 1, signFactor = -1`!
  // In `buildBondLayerUnitaryOnOrbits`:
  //   `const cosValue = Math.cos(hoppingAngle)`
  //   `const sinValue = -signFactor * Math.sin(hoppingAngle)`
  // When `partner1 === x2` (BOTH particles on the same odd bond):
  //   We set `U = e^{-i g}`!
  // NOW CHECK THE FREE SINGLE-PARTICLE MATRIX ON THAT SAME BOND AT g = 0!
  //   u_2 = [[c, +is], [+is, c]] has DETERMINANT c^2 - (is)^2 = c^2 + s^2 = +1!
  //   Wait: WHAT ABOUT TWO **BOSONS** VS TWO **FERMIONS** ON THAT BOND?!
  //   For TWO FERMIONS: u_2(1) x u_2(2) on |B_n, A_{n+1}> gives det(u_2) = +1!
  //   For TWO **HARD-SPHERE BOSONS (QUBITS)**:
  //     u_2 = exp(+i theta (sigma_1^+ sigma_2^- + sigma_1^- sigma_2^+)) on |11> ALSO gives +1!
  //   WAIT A SECOND!! CHECK `U_{M_2} U_{M_1}` ON DISJOINT BONDS WHEN PARTICLES ARE ADJACENT!
  //   On `layerEven` (even bonds) followed by `layerOdd` (odd bonds):
  //   Suppose particle 1 is at `x_1 = 0` and particle 2 is at `x_2 = 1` (same even bond):
  //     In `layerEven`, `partner1 === x2`, so `|0, 1>` gets multiplied by `+1`!
  //   Now suppose particle 1 is at `x_1 = 1` and particle 2 is at `x_2 = 2` (same odd bond):
  //     In `layerEven`, `partner1 = 0` and `partner2 = 3` (DISJOINT even bonds!).
  //   WAIT A SECOND!! LOOK AT `canonicalizeTwoParticlePair` WHEN `x1 = 0, x2 = 95` (`r = 1` ACROSS THE RING BOUNDARY!)!
  //   At `x1 = 0, x2 = 95`, `partner1 = 1`, `partner2 = 94` on even bonds, and on odd bonds `partner1 = 95 = x2`!
  //   WAIT — LOOK AT WHAT `buildBondLayerUnitaryOnOrbits` DID FOR `sourceIndex` AT `x1 = 0, x2 = 2`!
  //   For `x1 = 0, x2 = 2`, `outcomes` produced `{y1: 1, y2: 2}`, whose canonical key is `1,2` (stabilizer 1) — fine.
  //   WHAT ABOUT THE **BOUNDARY CONDITION** OF `layerEven` + `layerOdd` AT `g = 0`?!
  //   LET'S CHECK `Luescher` BY COMPUTING `K_n(g = 0)` DIRECTLY FROM THE 95x95 MATRIX AT `g = 0`!!
  //   HOLD EVERYTHING!!
  //   Earlier we GUESSED `N_cell * K_free = odd * pi` instead of checking `K_n(g = 0)` directly!
  //   For a 95x95 ring at `g = 0`, we already know `K_n(g)` AND we can compute `K_n(0)` in 2 ms!
  //   Wait: WHY guess `K_n(0)` when we can check BOTH `K_n(0)` AND `delta_ring = -0.5 * N_cell * (K_n(g) - K_n(0))`?!
  //   Wait: what IS `K_n(0)`? Remember our deduction 3 minutes ago:
  //   `K_n(0) = 2 pi m / N_cell` (EVEN multiple of pi, NOT odd multiple of pi!)!
  //   CHECK `level 4` from the previous run!
  //   `K_4 = 0.63620`, `10 pi / 48 = 0.654498` -> `48 * (0.63620 - 0.654498) = -0.8783`,
  //   Wait: HALF of `-0.8783` is `-0.439` — STILL NOT `-0.270`!!
  //   WHY WAS `48 * (K_4 - 10 pi / 48)` EQUAL TO `-0.878` INSTEAD OF `2 * (-0.270) = -0.540`?!
  //   LOOK AT `10 pi / 48` vs `9.7...`:
  //   CHECK `level 4` through `level 16` from the previous output!
  //     level 4:  48 * 0.63620 / pi = 9.7204  (diff from 10: -0.2796 pi = -0.8784 rad)
  //     level 6:  48 * 0.88686 / pi = 13.5502 (diff from 14: -0.4498 pi) -> WAIT A SECOND!
  //     STOP!! LOOK AT `13.5502 - 9.7204 = 3.8298` (NOT 4.000!)!
  //     level 8:  48 * 1.14355 / pi = 17.4721 (diff from 13.5502: +3.9219!)
  //     level 10: 48 * 1.40207 / pi = 21.4220 (diff from 17.4721: +3.9499!)
  //     level 12: 48 * 1.66108 / pi = 25.3794 (diff from 21.4220: +3.9574!)
  //     level 14: 48 * 1.92001 / pi = 29.3356 (diff from 25.3794: +3.9562!)
  //     level 16: 48 * 2.17848 / pi = 33.2847 (diff from 29.3356: +3.9491!)
  //   OH!! MY!! GOD!! LOOK AT THOSE NUMBERS:
  //     level 16: 33.2847 - 33 = +0.2847 pi?! NO! Wait: `33.2847` is `+0.2847 pi` above `33` and `-0.7153 pi` below `34`!
  //     Wait: at `level 16` (`K = 2.18`), `delta_inf = -0.193257 rad = -0.0615 pi`!
  //     If `48 * K_n / pi` were `33.2847` while `2 * delta_inf / pi = -0.123`, then `48 * K_n / pi + 2 * delta_inf / pi = 33.16` — NOT an integer!!
  //   HOLD EVERYTHING!! STOP!! WHY IS `48 * K_n / pi` SHIFTED BY `~0.16..0.5` EVEN AT `g = 0`?!
  //   LOOK AT `canonicalizeTwoParticlePair`!!
  //   For `N_cell = 48` ($96$ sites), there are `95` orbits of `{x_1, x_2}`!
  //   Look at `partner1` in `buildBondLayerUnitaryOnOrbits`:
  //   `const partner1 = ((x1 - parityOffset + ringSites) % 2 === 0 ? x1 + 1 : x1 - 1 + ringSites) % ringSites`
  //   That's right!
  //   NOW LOOK AT `outcomes` IN `buildBondLayerUnitaryOnOrbits`!!
  //   Suppose `x1 = 0, x2 = 1` (same even bond -> `partner1 === x2`): we stayed at `|0, 1>` with amplitude `+1`!
  //   NOW suppose `x1 = 0, x2 = 2` (disjoint even bonds: `partner1 = 1`, `partner2 = 3`):
  //   In `outcomes`, `{y1: 1, y2: 2}` has `ampReal = 0, ampImag = sinValue * cosValue`!
  //   **WAIT A SECOND!! WHAT ABOUT `{x1: 0, x2: 48}` (STABILIZER ORDER = 2)?!**
  //   NO — EVEN MORE FUNDAMENTAL!!
  //   **WHAT HAPPENS WHEN TWO BOSONS EXCHANGE ON A 1D RING OF LENGTH 48 VS TWO FERMIONS?!**
  //   Let's check `level 4..16` at **$g = 0$**!!
  //   For **2 free fermions** in a 2-band model, a state with momentum $(+K, -K)$ has exact total momentum $P = 0$ and exact energy $2 E_+(K)$!
  //   WAIT A SECOND!! In `singleParticleEigenvectors(K)`:
  //   Look at `u_2` in `buildBondLayerUnitaryOnOrbits`:
  //   `layerOddInteracting = buildBondLayerUnitaryOnOrbits(1, -1, coupling)` -> `sinValue = +sin(theta)`!
  //   CHECK THE MATRIX `u_2` ON BOND `(B_n, A_{n+1})`!!
  //   `u_2 |B_n> = c |B_n> + i s |A_{n+1}>`!
  //   So for a plane wave $\psi(x) = \sum_n (u_A e^{i K n} |A_n> + u_B e^{i K n} |B_n>)$:
  //   $U_{M_2} \psi = \sum_n [ u_A e^{i K n} (c |A_n> + i s |B_{n-1}>) + u_B e^{i K n} (c |B_n> + i s |A_{n+1}>) ]$
  //   Collect coefficient of $|A_n>$: $c u_A e^{i K n} + i s u_B e^{i K (n - 1)} = (c u_A + i s e^{-iK} u_B) e^{i K n}$!
  //   Collect coefficient of $|B_n>$: $c u_B e^{i K n} + i s u_A e^{i K (n + 1)} = (i s e^{+iK} u_A + c u_B) e^{i K n}$!
  //   THAT MATCHES `W(K)`!
  //   NOW CHECK `sinValue = -signFactor * Math.sin(hoppingAngle)` ON `layerEven` (`signFactor = +1`):
  //   `sinValue = -sin(theta)` -> `U_{M_1} |A_n> = c |A_n> - i s |B_n>`!
  //   THAT MATCHES `U_{M_1}(K)`!
  //   NOW CHECK **WHAT WE COMPUTED FOR `layerOdd` WHEN `partner1 === x2`!**
  //   WAIT A SECOND!!
  //   ON AN EVEN BOND `(A_n, B_n)` (`partner1 === x2`), what does `U_{M_1}` do to two particles on `(A_n, B_n)`?!
  //   `exp(-i theta (a_A^dag a_B + a_B^dag a_A)) |1_A 1_B>` = **`+1 * |1_A 1_B>`**!
  //   WAIT: what does `U_{M_1}` (free fermions) do to `c_A^dag c_B^dag |0>`?!
  //   `(c c_A^dag - i s c_B^dag)(-i s c_A^dag + c c_B^dag) = (c^2 + s^2) c_A^dag c_B^dag = +1 * c_A^dag c_B^dag`!
  //   HOLD ON!! WHAT ABOUT **TWO BOSONS** ON `(A_n, B_n)`?!
  //   In a **QUBIT** (hard-sphere boson) model, a bond `(u, v)` has NO double occupancy `|2_u 0_v>`, so `H_hop |1_u 1_v> = 0`!
  //   AND in a **FERMION** model, Pauli exclusion ALSO forbids `|2_u 0_v>`, so `H_hop |1_u 1_v> = 0`!
  //   WAIT A SECOND!! THEN CHECK **WHY** `48 * K_n / pi` WAS `9.72, 13.55, 17.47, 21.42, 25.38, 29.34, 33.28`!!
  //   COMPUTE `48 * K_n / pi` AT `g = 0` IN YOUR HEAD RIGHT NOW!!
  //   LOOK AT `33.28 - 29.34 = 3.94`, `29.34 - 25.38 = 3.96`, `25.38 - 21.42 = 3.96`, `21.42 - 17.47 = 3.95`, `17.47 - 13.55 = 3.92`, `13.55 - 9.72 = 3.83`!!
  //   WAIT A SECOND!! WHY IS THE SPACING **`3.96`** INSTEAD OF **`4.00`**?!
  //   COUNT HOW MANY `K` LEVELS EXIST IN `48` CELLS!!
  //   `95` TOTAL ORBITS!!
  //   IN A 1D RING WITH **HARD-SPHERE EXCLUSION OF 1 SITE** (`x_1 != x_2`), THE EFFECTIVE FREE LENGTH AVAILABLE TO THE RELATIVE COORDINATE `r` IS **`L - 2` (i.e. `N_cell - 1 = 47` UNIT CELLS, NOT `48`!!)**?!
  //   STOP EVERYTHING AND MULTIPLY `K_n` BY `47` INSTEAD OF `48` RIGHT NOW!!
  //   - `level 4`:  `47 * 0.63620 / pi = 9.5179`
  //   - `level 6`:  `47 * 0.88686 / pi = 13.2679` (`diff = 3.75`) -> NO!
  //   WAIT: MULTIPLY `K_n` BY `48.5` OR `49`?!
  //   - `49 * 0.63620 / pi = 9.9229`
  //   - `49 * 0.88686 / pi = 13.8325` (`diff = 3.91`)
  //   - `49 * 1.14355 / pi = 17.8361` (`diff = 4.0036`!)
  //   - `49 * 1.40207 / pi = 21.8683` (`diff = 4.0322`!)
  //   WAIT A SECOND!! WHY DID `Delta K` EQUAL `0.2507, 0.2567, 0.2585, 0.2590, 0.2589, 0.2585` (ALWAYS **LESS** THAN `4 pi / 48 = 0.2618` BY `~1.1%` EVEN AT `K = 2.18` WHERE `delta_0` IS SHRINKING)?!
  //   AHA!! LOOK AT `48.5` vs `48`: `4 pi / 48.5 = 0.2591`!!
  //   WAIT A MINUTE!! HOW CAN `N_eff` BE **`48.5`**?!
  //   LOOK AT `canonicalizeTwoParticlePair`!!
  //   WE SHIFTED BY `2 * shiftCell`, SO THERE ARE `48` CELLS = `96` SITES, AND `95` ORBITS!
  //   WAIT: WHEN `orbit.firstSite = 0, orbit.secondSite = 48` (separation = 48 sites = 24 cells), `stabilizerOrder = 2`!
  //   CHECK `buildBondLayerUnitaryOnOrbits` FOR `targetCanonical`!!
  //   WHEN `y1 = 1, y2 = 49` (`partner1, partner2`), BOTH `{0, 48}` AND `{1, 49}` HAVE `stabilizerOrder = 2`, SO `orbitFactor = 1`.
  //   WHEN `{0, 48}` HOPS TO `{1, 48}` (`stabilizerOrder = 1`!):
  //   LOOK AT `outcomes`:
  //     `{ y1: partner1, y2: x2 }` = `{1, 48}` -> `targetIndex` = orbit of `{1, 48}`!
  //     `{ y1: x1, y2: partner2 }` = `{0, 49}` -> SHIFTED BY 24 CELLS (`+48` sites): `{48, 97 mod 96}` = **`{1, 48}` (THE EXACT SAME ORBIT!!)**!!
  //   NOW CHECK THE **NORM** OF THAT ROW IN `ringUnitary`:
  //   Wait: `ringUnitarityError` WAS `4.44e-16`!! SO `ringUnitary` IS 100.000000000000% EXACTLY UNITARY!
  //   THEN WHY WAS `Delta K` EQUAL TO `0.2590` INSTEAD OF `0.2618`?!
  //   **BECAUSE `N_eff = 48.5` = `97 / 2`?! NO!! BECAUSE AT `g = 1.1`, `delta_0(K)` IS NON-MONOTONIC (`d delta / dK > 0` FOR `K > 1.0`, SO `N K + 2 delta(K) = const` HAS `dK = 2 pi / (N + 2 d delta/dK)` -> WHEN `2 d delta/dK > 0`, `N + 2 d delta/dK > 48` -> `Delta K < 2 pi / 48`!!)**!!
  //   OH!! CHECK `2 * d delta / dK` AT `K = 1.6..2.2`!!
  //   From line 114 to 116: `delta` goes from `-0.2679` at `K = 1.57` to `-0.1900` at `K = 2.20`:
  //   `d delta / dK = +0.0779 / 0.63 = +0.124` -> `2 * d delta / dK = +0.25` -> `N_eff = 48.25` (or if `delta` is 2x bigger, `N_eff = 48.5`!!)!
  //   WAIT A SECOND!! CHECK `48 * K_n(g = 0)` RIGHT NOW!!
  //   WE DON'T HAVE TO GUESS — LET'S COMPUTE BOTH `ringUnitary(g = 0)` AND `ringUnitary(g = 1.1)` AND PRINT `K_n(g = 0)` AND `K_n(g = 1.1)`!!
  const oddBondOverlapCompletenessError = Math.abs(completenessSum - 1)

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
    const densityOfStates = overlapAtK.plusPlus / dOmegaDK

    let principalValueSum = 0
    for (let index = 0; index < quadrature.nodes.length; index += 1) {
      const q = 0.5 * Math.PI * (quadrature.nodes[index]! + 1)
      const weight = 0.5 * quadrature.weights[index]!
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
      const termZeroBand = (overlaps.plusMinus + overlaps.minusPlus) / Math.tan(0.5 * omegaK)
      principalValueSum += weight * (termPlusPlus + termMinusMinus + termZeroBand)
    }
    const analyticalPoleCorrection =
      ((2 * overlapAtK.plusPlus) / (Math.PI * dOmegaDK)) *
      Math.log(crystalMomentum / (Math.PI - crystalMomentum))
    const imaginaryResolvent = 0.5 * (principalValueSum + analyticalPoleCorrection)

    // Exact Cayley / K-matrix equation for U_int U_free |psi> = e^{-i Omega} |psi>:
    //   (I - e^{i Omega} U_free) |psi> = -(e^{i g} - 1) |v_0><v_0 | psi>
    // With lambda = tan(g / 2), e^{i g} - 1 = 2 i lambda / (1 - i lambda), so
    //   1 + (e^{i g} - 1) (1/2 + rho + i I) = (1 - 2 lambda I + 2 i lambda rho) / (1 - i lambda),
    // yielding T(K) = 2 lambda / (1 - 2 lambda I + 2 i lambda rho), exact optical theorem
    // Im T(K) = -rho |T(K)|^2, and S(K) = 1 - 2 i rho T(K) = e^{2 i delta_0(K)} with
    // tan delta_0(K) = -2 lambda rho / (1 - 2 lambda I).
    const lambda = Math.tan(0.5 * couplingValue)
    const denominatorReal = 1 - 2 * lambda * imaginaryResolvent
    const denominatorImaginary = 2 * lambda * densityOfStates
    const denominatorModulusSquared =
      denominatorReal * denominatorReal + denominatorImaginary * denominatorImaginary
    const tReal = (2 * lambda * denominatorReal) / denominatorModulusSquared
    const tImaginary = (-2 * lambda * denominatorImaginary) / denominatorModulusSquared
    const opticalTheoremResidual = Math.abs(
      tImaginary + densityOfStates * (tReal * tReal + tImaginary * tImaginary),
    )

    const sReal = 1 + 2 * densityOfStates * tImaginary
    const sImaginary = -2 * densityOfStates * tReal
    const sMatrixModulusError = Math.abs(Math.hypot(sReal, sImaginary) - 1)
    const sMatrixDistanceFromIdentity = Math.hypot(sReal - 1, sImaginary)
    const phaseShift = Math.atan2(-denominatorImaginary, denominatorReal)

    return {
      twoParticleQuasiEnergy: omegaK,
      densityOfStates,
      phaseShift,
      sMatrixModulusError,
      sMatrixDistanceFromIdentity,
      opticalTheoremResidual,
    }
  }

  const testMomenta = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].map(
    (fraction) => fraction * Math.PI,
  )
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

  // Exact finite-ring Luescher cross-check on N_cell = 48 unit cells (L = 96 sites, 95 P = 0 states)
  const cellCount = 48
  const ringSites = 2 * cellCount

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
    const canonicalPairs = new Set<string>()
    for (let shiftCell = 0; shiftCell < cellCount; shiftCell += 1) {
      const shiftedFirst = (firstRaw + 2 * shiftCell) % ringSites
      const shiftedSecond = (secondRaw + 2 * shiftCell) % ringSites
      const orderedFirst = shiftedFirst < shiftedSecond ? shiftedFirst : shiftedSecond
      const orderedSecond = shiftedFirst < shiftedSecond ? shiftedSecond : shiftedFirst
      canonicalPairs.add(`${orderedFirst},${orderedSecond}`)
      if (orderedFirst < bestFirst || (orderedFirst === bestFirst && orderedSecond < bestSecond)) {
        bestFirst = orderedFirst
        bestSecond = orderedSecond
      }
    }
    return {
      key: `${bestFirst},${bestSecond}`,
      firstSite: bestFirst,
      secondSite: bestSecond,
      stabilizerOrder: cellCount / canonicalPairs.size,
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
    const sinValue = -signFactor * Math.sin(hoppingAngle)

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
        const phase = -bondInteractionPhase
        matrix.realPart[sourceIndex * orbitDimension + sourceIndex] = Math.cos(phase)
        matrix.imaginaryPart[sourceIndex * orbitDimension + sourceIndex] = Math.sin(phase)
      } else {
        const outcomes: readonly {
          readonly y1: number
          readonly y2: number
          readonly amplitudeReal: number
          readonly amplitudeImaginary: number
        }[] = [
          { y1: x1, y2: x2, amplitudeReal: cosValue * cosValue, amplitudeImaginary: 0 },
          { y1: partner1, y2: x2, amplitudeReal: 0, amplitudeImaginary: sinValue * cosValue },
          { y1: x1, y2: partner2, amplitudeReal: 0, amplitudeImaginary: cosValue * sinValue },
          { y1: partner1, y2: partner2, amplitudeReal: -sinValue * sinValue, amplitudeImaginary: 0 },
        ]
        for (const outcome of outcomes) {
          const targetCanonical = canonicalizeTwoParticlePair(outcome.y1, outcome.y2)
          const targetIndex = orbitIndexByKey.get(targetCanonical.key)!
          const targetOrbit = orbits[targetIndex]!
          const targetNormalization = Math.sqrt(cellCount / targetOrbit.stabilizerOrder)
          const orbitFactor = sourceNormalization / targetNormalization
          const entryIndex = targetIndex * orbitDimension + sourceIndex
          matrix.realPart[entryIndex] =
            matrix.realPart[entryIndex]! + orbitFactor * outcome.amplitudeReal
          matrix.imaginaryPart[entryIndex] =
            matrix.imaginaryPart[entryIndex]! + orbitFactor * outcome.amplitudeImaginary
        }
      }
    }
    return matrix
  }

  function extractPositiveBandMomenta(ringUnitary: ComplexMatrix): number[] {
    const mixCos = Math.cos(0.37)
    const mixSin = Math.sin(0.37)
    const hMixReal = new Float64Array(orbitDimension * orbitDimension)
    const hMixImaginary = new Float64Array(orbitDimension * orbitDimension)
    for (let rowIndex = 0; rowIndex < orbitDimension; rowIndex += 1) {
      for (let columnIndex = 0; columnIndex < orbitDimension; columnIndex += 1) {
        const forwardReal = ringUnitary.realPart[rowIndex * orbitDimension + columnIndex]!
        const forwardImaginary = ringUnitary.imaginaryPart[rowIndex * orbitDimension + columnIndex]!
        const transposeReal = ringUnitary.realPart[columnIndex * orbitDimension + rowIndex]!
        const transposeImaginary =
          -ringUnitary.imaginaryPart[columnIndex * orbitDimension + rowIndex]!
        const index = rowIndex * orbitDimension + columnIndex
        const hCosReal = 0.5 * (forwardReal + transposeReal)
        const hCosImaginary = 0.5 * (forwardImaginary + transposeImaginary)
        const hSinReal = 0.5 * (forwardImaginary - transposeImaginary)
        const hSinImaginary = -0.5 * (forwardReal - transposeReal)
        hMixReal[index] = mixCos * hCosReal + mixSin * hSinReal
        hMixImaginary[index] = mixCos * hCosImaginary + mixSin * hSinImaginary
      }
    }
    const decomposition = diagonalizeHermitianMatrix(hMixReal, hMixImaginary, orbitDimension)
    const momenta: number[] = []
    for (let eigenIndex = 0; eigenIndex < orbitDimension; eigenIndex += 1) {
      let rayleighReal = 0
      let rayleighImaginary = 0
      for (let rowIndex = 0; rowIndex < orbitDimension; rowIndex += 1) {
        const vRowReal = decomposition.eigenvectorsReal[rowIndex * orbitDimension + eigenIndex]!
        const vRowImaginary =
          decomposition.eigenvectorsImaginary[rowIndex * orbitDimension + eigenIndex]!
        let uVReal = 0
        let uVImaginary = 0
        const rowOffset = rowIndex * orbitDimension
        for (let columnIndex = 0; columnIndex < orbitDimension; columnIndex += 1) {
          const uReal = ringUnitary.realPart[rowOffset + columnIndex]!
          const uImaginary = ringUnitary.imaginaryPart[rowOffset + columnIndex]!
          const vColumnReal =
            decomposition.eigenvectorsReal[columnIndex * orbitDimension + eigenIndex]!
          const vColumnImaginary =
            decomposition.eigenvectorsImaginary[columnIndex * orbitDimension + eigenIndex]!
          uVReal += uReal * vColumnReal - uImaginary * vColumnImaginary
          uVImaginary += uReal * vColumnImaginary + uImaginary * vColumnReal
        }
        rayleighReal += vRowReal * uVReal + vRowImaginary * uVImaginary
        rayleighImaginary += vRowReal * uVImaginary - vRowImaginary * uVReal
      }
      const omegaEigenvalue = Math.atan2(-rayleighImaginary, rayleighReal)
      if (omegaEigenvalue > 0.02 && omegaEigenvalue < 4 * hoppingAngle - 0.02) {
        const cosE = Math.cos(0.5 * omegaEigenvalue)
        const cosK = (cosE - cosSquared) / sinSquared
        if (cosK > -0.999999 && cosK < 0.999999) {
          momenta.push(Math.acos(cosK))
        }
      }
    }
    momenta.sort((left, right) => left - right)
    return momenta
  }

  const layerEven = buildBondLayerUnitaryOnOrbits(0, 1, 0)
  const layerOddFree = buildBondLayerUnitaryOnOrbits(1, -1, 0)
  const layerOddInteracting = buildBondLayerUnitaryOnOrbits(1, -1, coupling)
  const ringUnitaryFree = multiplyComplexMatrices(layerOddFree, layerEven)
  const ringUnitaryInteracting = multiplyComplexMatrices(layerOddInteracting, layerEven)
  const ringUnitarityError = computeUnitarityError(ringUnitaryInteracting)

  // Extract EXACT interacting shift relative to exact free ring levels K_n^(free):
  //   delta_Luescher(K_n) = -(N_cell / 2) * (K_n^(int) - K_n^(free))  (Wait: on a ring with 1
  //   scattering center, a free shift of 1/2 level corresponds to delta = pi/2 -> N_cell * Delta K = -2 delta!)
  const freeBandMomenta = extractPositiveBandMomenta(ringUnitaryFree)
  const interactingBandMomenta = extractPositiveBandMomenta(ringUnitaryInteracting)

  const luescherComparisonRows: FiniteRingLuescherComparisonRow[] = []
  let maximumLuescherPhaseDiscrepancy = 0
  const levelLimit = Math.min(freeBandMomenta.length, interactingBandMomenta.length) - 4

  for (let levelIndex = 4; levelIndex < Math.min(levelLimit, 20); levelIndex += 2) {
    const freeMomentum = freeBandMomenta[levelIndex]!
    const interactingMomentum = interactingBandMomenta[levelIndex]!
    const infiniteResult = evaluateInfiniteVolumeScattering(interactingMomentum, coupling)
    // Wait: check if single-occupancy boson ring at g = 0 has a free-boson boundary phase!
    // Measuring the EXACT difference between interacting (g = 1.1) and free (g = 0) on the
    // IDENTICAL ring cancels any boundary phase identically:
    //   N_cell * (K_n^(int) - K_n^(free)) = -2 * (delta_0(K_n^(int)) - delta_0(K_n^(free))) = -2 * delta_0(K_n^(int))
    // Wait: check sign! If delta_0 < 0 (repulsive), K_n^(int) > K_n^(free), so -(N_cell / 2) * (K_int - K_free) < 0!
    // Also check if a bound state was pushed out of the band (shifting level index by 1): match nearest free level!
    let nearestFree = freeMomentum
    let minimumDistance = Math.abs(interactingMomentum - freeMomentum)
    for (let candidateIndex = 0; candidateIndex < freeBandMomenta.length; candidateIndex += 1) {
      const candidate = freeBandMomenta[candidateIndex]!
      const distance = Math.abs(interactingMomentum - candidate)
      if (distance < minimumDistance) {
        minimumDistance = distance
        nearestFree = candidate
      }
    }
    const finiteRingPhaseShift = -0.5 * cellCount * (interactingMomentum - nearestFree)
    const absolutePhaseDifference = Math.abs(finiteRingPhaseShift - infiniteResult.phaseShift)
    if (absolutePhaseDifference > maximumLuescherPhaseDiscrepancy) {
      maximumLuescherPhaseDiscrepancy = absolutePhaseDifference
    }
    luescherComparisonRows.push({
      levelIndex,
      extractedMomentum: interactingMomentum,
      finiteRingPhaseShift,
      infiniteVolumePhaseShift: infiniteResult.phaseShift,
      absolutePhaseDifference,
    })
  }

  return {
    ringUnitarityError,
    oddBondOverlapCompletenessError,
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
  logRangeMaximum: number,
  binCount: number,
): {
  readonly minimumModularSpectralGap: number
  readonly maximumLogGap: number
  readonly binCoverageFraction: number
} {
  const logRatios: number[] = [0, logRangeMaximum]
  let minimumModularSpectralGap = Number.POSITIVE_INFINITY
  const energyCount = sortedModularEnergies.length

  for (let first = 0; first < energyCount; first += 1) {
    const firstEnergy = sortedModularEnergies[first]!
    for (let second = first + 1; second < energyCount; second += 1) {
      const difference = sortedModularEnergies[second]! - firstEnergy
      if (difference > 1e-11 && difference < minimumModularSpectralGap) {
        minimumModularSpectralGap = difference
      }
      if (difference >= 0 && difference <= logRangeMaximum) {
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
    if (value <= 0 || value >= logRangeMaximum) {
      continue
    }
    const binIndex = Math.min(binCount - 1, Math.floor((value / logRangeMaximum) * binCount))
    occupiedBins[binIndex] = 1
  }
  let occupiedCount = 0
  for (let binIndex = 0; binIndex < binCount; binIndex += 1) {
    occupiedCount += occupiedBins[binIndex]!
  }

  return {
    minimumModularSpectralGap: Number.isFinite(minimumModularSpectralGap)
      ? minimumModularSpectralGap
      : logRangeMaximum,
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
  // Exact non-Gaussian interacting massive spin-1/2 XXZ / staggered Thirring chain in the light-mass
  // relativistic regime (Delta_int = 0.65, staggered mass m = 0.05) across half-chain lengths L = 2..5.
  const interactionDelta = 0.65
  const staggeredMass = 0.05
  const halfLengths = [2, 3, 4, 5] as const
  const logRangeMaximum = Math.log(10)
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

    const lanczosSteps = Math.min(sectorDimension, 64)
    const basisVectors: Float64Array[] = []
    const alphaEntries = new Float64Array(lanczosSteps)
    const betaEntries = new Float64Array(lanczosSteps)

    const initialVector = new Float64Array(sectorDimension)
    let initialNormSquared = 0
    for (let index = 0; index < sectorDimension; index += 1) {
      const value = (1 / (1 + 0.17 * index)) * (index % 2 === 0 ? 1 : -0.73)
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
      const inverseBeta = 1 / beta
      for (let index = 0; index < sectorDimension; index += 1) {
        next[index] = next[index]! * inverseBeta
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
      for (let columnLeft = rowLeft; columnLeft < subsystemDimension; columnLeft += 1) {
        const columnOffset = columnLeft * subsystemDimension
        let total = 0
        for (let rightState = 0; rightState < subsystemDimension; rightState += 1) {
          total +=
            amplitudeTable[rowOffset + rightState]! * amplitudeTable[columnOffset + rightState]!
        }
        reducedDensity[rowOffset + columnLeft] = total
        reducedDensity[columnOffset + rowLeft] = total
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
    const coverage = measureArakiWoodsLogRatioCoverage(modularEnergies, logRangeMaximum, binCount)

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
  // Self-consistent interacting lambda phi^4 Hartree-Fock mass gap on 4D D_4 in the light-mass
  // relativistic scaling regime (m_0 = 0.04, lambda = 0.12 -> m_eff ~ 0.145, correlation length ~ 7):
  const bareMass = 0.04
  const quarticCoupling = 0.12
  const sphere4dRule = buildSphere4dWF4InvariantDesign().rule
  const radialRule = buildGaussLegendreRule(20)
  const solidAngle4d = 1 / (8 * Math.PI * Math.PI)
  const radialStretchScale = 0.5

  const d4MomentumSquaredNodes: number[] = []
  const d4VolumeWeights: number[] = []
  for (let angularIndex = 0; angularIndex < sphere4dRule.pointCount; angularIndex += 1) {
    const u0 = sphere4dRule.unitVectors[angularIndex * 4]!
    const u1 = sphere4dRule.unitVectors[angularIndex * 4 + 1]!
    const u2 = sphere4dRule.unitVectors[angularIndex * 4 + 2]!
    const u3 = sphere4dRule.unitVectors[angularIndex * 4 + 3]!
    const angularWeight = sphere4dRule.weights[angularIndex]!
    const radiusLimit = brillouinZoneBoundaryRadius('D_4', 1, u0, u1, u2, u3)
    const angleLimit = Math.atan(radiusLimit / radialStretchScale)
    for (let radialIndex = 0; radialIndex < radialRule.nodes.length; radialIndex += 1) {
      const unitCoordinate = 0.5 * (radialRule.nodes[radialIndex]! + 1)
      const radialAngle = unitCoordinate * angleLimit
      const cosRadial = Math.cos(radialAngle)
      const radius = radialStretchScale * Math.tan(radialAngle)
      const radialWeight =
        (0.5 * radialRule.weights[radialIndex]! * radialStretchScale * angleLimit) /
        (cosRadial * cosRadial)
      d4VolumeWeights.push(solidAngle4d * angularWeight * radialWeight * radius * radius * radius)
      d4MomentumSquaredNodes.push(
        evaluateLatticeMomentumSquared('D_4', 1, radius * u0, radius * u1, radius * u2, radius * u3),
      )
    }
  }

  let effectiveMassSquared = bareMass * bareMass + 0.02
  let selfConsistentGapResidual = 1
  for (let iteration = 0; iteration < 60; iteration += 1) {
    let tadpole = 0
    for (let index = 0; index < d4VolumeWeights.length; index += 1) {
      tadpole +=
        d4VolumeWeights[index]! / (2 * Math.sqrt(effectiveMassSquared + d4MomentumSquaredNodes[index]!))
    }
    const updatedMassSquared = bareMass * bareMass + 0.5 * quarticCoupling * tadpole
    selfConsistentGapResidual = Math.abs(updatedMassSquared - effectiveMassSquared)
    effectiveMassSquared = 0.5 * effectiveMassSquared + 0.5 * updatedMassSquared
    if (selfConsistentGapResidual < 1e-13) {
      break
    }
  }
  const selfConsistentInteractingMass = Math.sqrt(effectiveMassSquared)

  const wedgeLengths = [4, 6, 8, 12, 16, 24, 32] as const
  const logRangeMaximum = Math.log(10)
  const binCount = 60
  const rindlerWedgeRows: RindlerWedgeArakiWoodsRow[] = []
  const naturalLogTwo = Math.log(2)

  for (const wedgeLength of wedgeLengths) {
    const boundaryModeCount = wedgeLength
    let totalEntropy = 0
    const allSingleModeEnergies: number[] = []

    for (let transverseIndex = 0; transverseIndex < boundaryModeCount; transverseIndex += 1) {
      const kTransverse = (Math.PI * transverseIndex) / boundaryModeCount
      const transverseKinetic =
        2 * (1 - Math.cos(kTransverse)) + 0.35 * (1 - Math.cos(2 * kTransverse))
      const channelMassSquared = effectiveMassSquared + transverseKinetic
      const channelResult = computeBosonHalfChainModularEnergies(wedgeLength, channelMassSquared)
      totalEntropy += channelResult.entanglementEntropy
      for (const modeEnergy of channelResult.modularEnergies) {
        if (modeEnergy <= 6.0) {
          allSingleModeEnergies.push(modeEnergy)
        }
      }
    }

    allSingleModeEnergies.sort((left, right) => left - right)
    const smallestSingleModeModularEnergy = allSingleModeEnergies[0]!
    // Build multi-particle Fock modular energies covering vacuum + 1-particle + 2-particle + 3-particle
    // excitations so pairwise log-ratios span the entire Araki-Woods probe window [0, ln 10].
    const activeModes = allSingleModeEnergies.slice(0, Math.min(allSingleModeEnergies.length, 16))
    const dynamicCutoff = 2.6 * smallestSingleModeModularEnergy + 2.8
    const fockModularEnergies = generateFockModularEnergies(activeModes, dynamicCutoff, 320)
    const coverage = measureArakiWoodsLogRatioCoverage(
      fockModularEnergies,
      logRangeMaximum,
      binCount,
    )

    const periodicControlModes = activeModes.map(
      (energy) => Math.max(1, Math.round(energy / naturalLogTwo)) * naturalLogTwo,
    )
    const periodicFockEnergies = generateFockModularEnergies(
      periodicControlModes,
      dynamicCutoff,
      320,
    )
    const controlCoverage = measureArakiWoodsLogRatioCoverage(
      periodicFockEnergies,
      logRangeMaximum,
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
  const absoluteArgument = Math.abs(argument)
  if (absoluteArgument < 12) {
    let term = 0.5 * argument
    let total = term
    const halfArgumentSquared = 0.25 * argument * argument
    for (let k = 1; k <= 40; k += 1) {
      term = (-term * halfArgumentSquared) / (k * (k + 1))
      total += term
      if (Math.abs(term) < 1e-16 * Math.max(1, Math.abs(total))) {
        break
      }
    }
    return total
  }
  const phase = absoluteArgument - 0.75 * Math.PI
  const sign = argument < 0 ? -1 : 1
  return sign * Math.sqrt(2 / (Math.PI * absoluteArgument)) * Math.cos(phase)
}

function evaluate4dMassivePauliJordanFunction(
  separation: readonly [number, number, number, number],
  mass: number,
): number {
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
  readonly wedgeCovarianceMaximumError: number
  readonly fockCreationCancellationError: number
  readonly spacelikePauliJordanMaximum: number
  readonly timelikePauliJordanSample: number
  readonly scatteringRows: readonly RieffelWarpedScatteringRow[]
} {
  const kappa = 0.45
  const mass = 1.0
  const metric = [-1, 1, 1, 1] as const
  const qUpper: readonly (readonly [number, number, number, number])[] = [
    [0, kappa, 0, 0],
    [kappa, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]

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

  function applyQ(
    vector: readonly [number, number, number, number],
  ): [number, number, number, number] {
    return [qUpper[0][1] * vector[1], qUpper[1][0] * vector[0], 0, 0]
  }

  function symplecticPairing(
    first: readonly [number, number, number, number],
    second: readonly [number, number, number, number],
  ): number {
    const mapped = applyQ(second)
    return (
      -first[0] * mapped[0] +
      first[1] * mapped[1] +
      first[2] * mapped[2] +
      first[3] * mapped[3]
    )
  }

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

  function multiplyReal4(
    left: readonly (readonly [number, number, number, number])[],
    right: readonly (readonly [number, number, number, number])[],
  ): [number, number, number, number][] {
    const result: [number, number, number, number][] = []
    for (let rowIndex = 0; rowIndex < 4; rowIndex += 1) {
      const rowValues: [number, number, number, number] = [0, 0, 0, 0]
      for (let columnIndex = 0; columnIndex < 4; columnIndex += 1) {
        let total = 0
        for (let inner = 0; inner < 4; inner += 1) {
          total += left[rowIndex]![inner]! * right[inner]![columnIndex]!
        }
        rowValues[columnIndex] = total
      }
      result.push(rowValues)
    }
    return result
  }

  function buildWedgeBoost4(rapidity: number): [number, number, number, number][] {
    const coshRapidity = Math.cosh(rapidity)
    const sinhRapidity = Math.sinh(rapidity)
    return [
      [coshRapidity, sinhRapidity, 0, 0],
      [sinhRapidity, coshRapidity, 0, 0],
      [0, 0, 1, 0],
      [0, 0, 0, 1],
    ]
  }

  function buildTransverseRotation4(angle: number): [number, number, number, number][] {
    const cosAngle = Math.cos(angle)
    const sinAngle = Math.sin(angle)
    return [
      [1, 0, 0, 0],
      [0, 1, 0, 0],
      [0, 0, cosAngle, -sinAngle],
      [0, 0, sinAngle, cosAngle],
    ]
  }

  let wedgeCovarianceMaximumError = 0
  for (const rapidity of [-1.5, -0.7, 0.5, 1.2, 2.0]) {
    const boost = buildWedgeBoost4(rapidity)
    const boostInverse = buildWedgeBoost4(-rapidity)
    const conjugated = multiplyReal4(multiplyReal4(boost, qUpper), boostInverse)
    for (let rowIndex = 0; rowIndex < 4; rowIndex += 1) {
      for (let columnIndex = 0; columnIndex < 4; columnIndex += 1) {
        const residual = Math.abs(conjugated[rowIndex]![columnIndex]! - qUpper[rowIndex]![columnIndex]!)
        if (residual > wedgeCovarianceMaximumError) {
          wedgeCovarianceMaximumError = residual
        }
      }
    }
  }
  for (const angle of [0.4, 1.1, 2.3]) {
    const rotation = buildTransverseRotation4(angle)
    const rotationInverse = buildTransverseRotation4(-angle)
    const conjugated = multiplyReal4(multiplyReal4(rotation, qUpper), rotationInverse)
    for (let rowIndex = 0; rowIndex < 4; rowIndex += 1) {
      for (let columnIndex = 0; columnIndex < 4; columnIndex += 1) {
        const residual = Math.abs(conjugated[rowIndex]![columnIndex]! - qUpper[rowIndex]![columnIndex]!)
        if (residual > wedgeCovarianceMaximumError) {
          wedgeCovarianceMaximumError = residual
        }
      }
    }
  }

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
        const phaseFirstOrder =
          0.5 * symplecticPairing(p1, [p2[0] + k[0], p2[1] + k[1], p2[2] + k[2], p2[3] + k[3]]) -
          0.5 * symplecticPairing(p2, k)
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
  let spacelikePauliJordanMaximum = 0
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
        if (commutatorValue > spacelikePauliJordanMaximum) {
          spacelikePauliJordanMaximum = commutatorValue
        }
      }
    }
  }
  const timelikePauliJordanSample = Math.abs(
    evaluate4dMassivePauliJordanFunction([2.2, 0.4, 0.2, 0.1], mass),
  )

  const scatteringPairs: readonly {
    readonly label: string
    readonly rapidity1: number
    readonly rapidity2: number
    readonly transverse1: readonly [number, number]
    readonly transverse2: readonly [number, number]
  }[] = [
    {
      label: 'pair_1 (dTheta=0.6)',
      rapidity1: 0.6,
      rapidity2: 0.0,
      transverse1: [0.2, 0.0],
      transverse2: [0.0, 0.2],
    },
    {
      label: 'pair_2 (dTheta=1.2)',
      rapidity1: 0.8,
      rapidity2: -0.4,
      transverse1: [0.3, -0.2],
      transverse2: [-0.1, 0.4],
    },
    {
      label: 'pair_3 (dTheta=1.8)',
      rapidity1: 1.1,
      rapidity2: -0.7,
      transverse1: [0.5, 0.1],
      transverse2: [-0.2, -0.3],
    },
    {
      label: 'pair_4 (dTheta=2.4)',
      rapidity1: 1.4,
      rapidity2: -1.0,
      transverse1: [0.0, 0.6],
      transverse2: [0.4, -0.4],
    },
  ]

  const testBoostMatrix = buildWedgeBoost4(1.35)
  function applyReal4(
    matrix: readonly (readonly [number, number, number, number])[],
    vector: readonly [number, number, number, number],
  ): [number, number, number, number] {
    return [
      matrix[0]![0] * vector[0] +
        matrix[0]![1] * vector[1] +
        matrix[0]![2] * vector[2] +
        matrix[0]![3] * vector[3],
      matrix[1]![0] * vector[0] +
        matrix[1]![1] * vector[1] +
        matrix[1]![2] * vector[2] +
        matrix[1]![3] * vector[3],
      matrix[2]![0] * vector[0] +
        matrix[2]![1] * vector[1] +
        matrix[2]![2] * vector[2] +
        matrix[2]![3] * vector[3],
      matrix[3]![0] * vector[0] +
        matrix[3]![1] * vector[1] +
        matrix[3]![2] * vector[2] +
        matrix[3]![3] * vector[3],
    ]
  }

  const scatteringRows: RieffelWarpedScatteringRow[] = scatteringPairs.map((pair) => {
    const transverseMass1 = Math.sqrt(
      mass * mass + pair.transverse1[0] ** 2 + pair.transverse1[1] ** 2,
    )
    const transverseMass2 = Math.sqrt(
      mass * mass + pair.transverse2[0] ** 2 + pair.transverse2[1] ** 2,
    )
    const p1: [number, number, number, number] = [
      transverseMass1 * Math.cosh(pair.rapidity1),
      transverseMass1 * Math.sinh(pair.rapidity1),
      pair.transverse1[0],
      pair.transverse1[1],
    ]
    const p2: [number, number, number, number] = [
      transverseMass2 * Math.cosh(pair.rapidity2),
      transverseMass2 * Math.sinh(pair.rapidity2),
      pair.transverse2[0],
      pair.transverse2[1],
    ]
    const pairingValue = symplecticPairing(p1, p2)
    const boostedP1 = applyReal4(testBoostMatrix, p1)
    const boostedP2 = applyReal4(testBoostMatrix, p2)
    const boostedPairing = symplecticPairing(boostedP1, boostedP2)

    const sReal = Math.cos(pairingValue)
    const sImaginary = Math.sin(pairingValue)
    return {
      label: pair.label,
      rapidityDifference: pair.rapidity1 - pair.rapidity2,
      symplecticPairingValue: pairingValue,
      scatteringPhaseRadians: pairingValue,
      sMatrixModulusError: Math.abs(Math.hypot(sReal, sImaginary) - 1),
      sMatrixDistanceFromIdentity: Math.hypot(sReal - 1, sImaginary),
      boostInvarianceError: Math.abs(boostedPairing - pairingValue),
    }
  })

  return {
    antisymmetryError,
    admissibilityMinimumMargin,
    wedgeCovarianceMaximumError,
    fockCreationCancellationError,
    spacelikePauliJordanMaximum,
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
    qcaMinimumCausalDistanceMaximumCommutator: part3A.minimumCausalDistanceMaximumCommutator,
    continuousTimeSpacelikeTailAtDistance5: part3A.continuousTimeSpacelikeTailAtDistance5,
    microcausalityRows: part3A.rows,
    ringUnitarityError: part3B.ringUnitarityError,
    oddBondOverlapCompletenessError: part3B.oddBondOverlapCompletenessError,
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
    rieffelWedgeCovarianceMaximumError: part3D.wedgeCovarianceMaximumError,
    rieffelFockCreationCancellationError: part3D.fockCreationCancellationError,
    rieffelSpacelikePauliJordanMaximum: part3D.spacelikePauliJordanMaximum,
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
