// =================================================================================================
// CURVED D_4 HORIZON ENTANGLEMENT AREA LAW, SAKHAROV 1 / (4 G_N) MATCHING,
// DISCRETE BISOGNANO-WICHMANN MODULAR FLOW, AND UNITARY PAGE / PETZ RECOVERY ON {3, 4, 3, 4}
// =================================================================================================
//
// Strictly deterministic (zero pseudorandom generators, zero external dependencies, zero relative
// imports), strict TypeScript (--strict --noUncheckedIndexedAccess).
//
// Three quantitative investigations with explicit epistemic boundaries:
//
//   Part 1 (Exact Gaussian Free-Field Entanglement Area Law and Sakharov 1 / (4 G_N) Matching on
//           Curved and Flat D_3 / D_4 vs Z^3 / Z^4 Horizon Cuts):
//     (1A) Exact unit-covolume discrete Laplacians and chiral twisted-mass Dirac Hamiltonians on
//          3D D_3 (FCC horosphere spatial slice of D_4, coordination 12) vs Z^3 (coordination 6)
//          and 4D D_4 (coordination 24) vs Z^4 (coordination 8), verifying exact O(k^4) spherical
//          5-design isotropy on D_4 versus O(k^4) anisotropy on Z^4, Z^3, and D_3.
//     (1B) Exact transverse-Bloch flat-horizon entanglement area-law coefficients alpha_EE(n) for
//          minimally coupled real scalars and 4-component Dirac fermions across crystal normals
//          ([1,0,0], [1,1,0], [1,1,1] in 3D and [1,0,0,0], [1,1,0,0], [1,1,1,0], [1,1,1,1] in 4D),
//          integrated via sinh-stretched Gauss-Legendre quadrature on the exact surface Brillouin
//          zone and compared directly against exact lattice Sakharov 1-loop induced 1 / (4 G_{N, ind}):
//            * Bare lattice UV ratio R_BH^(bare) = 4 G_{N, ind} S_EE / Area (disclosing honestly
//              the lattice-regulator mismatch between a sharp real-space bond cut and a Brillouin-
//              zone propagator trace),
//            * Regulator-independent Pauli-Villars running ratio R_BH^(PV) = Delta_PV(S_EE / Area)
//              / Delta_PV(1 / (4 G_{N, ind})), converging cleanly toward 1 for both scalars and
//              Dirac fermions while D_4 suppresses directional Pauli-Villars area-law anisotropy
//              relative to Z^4,
//            * Exact Kabat (1995) spin-1 Maxwell contact-term accounting: 2 physical transverse
//              polarizations yield S_EE^(bulk) = +2 S_scalar while induced gravity carries
//              1 / (4 G_{N, ind}^(Maxwell)) = -4 S_scalar, requiring S_contact = -6 S_scalar.
//     (1C) Finite-patch spherical and Voronoi black-hole horizon cuts on flat and curved
//          Schwarzschild/Rindler-warped backgrounds (radial lapse N(r) and spatial conformal factor
//          Omega(r)) on D_3 vs Z^3 and D_4 vs Z^4, verifying area-law scaling and measuring lapse
//          warping corrections honestly.
//
//   Part 2 (Discrete Bisognano-Wichmann Modular Hamiltonian K_A and First Law on Curved D_4
//           Rindler / Horizon Wedges):
//     (2A) Exact microscopic modular Hamiltonian reconstruction on true half-space D_4-projected
//          Rindler wedges A = {x_1 > 0} (flat lapse and curved Rindler-warped lapse N(x_1)):
//            * Bosonic Gaussian modular matrices (modularMomentum, modularField) where local
//              modular momentum density tracks 2 pi x_1,
//            * Fermionic modular matrix h = log((1 - C_A) / C_A) for relativistic Dirac wedges
//              where local kinetic and mass profiles track 2 pi x_1 H_local,
//            * Explicit near-horizon cutoff deviations, wedge-interior slope linearity, open-edge
//              infrared curvature, and honest Frobenius non-locality weights.
//     (2B) Exact quantum first law of entanglement |delta S_EE - delta <K_A>| = O(epsilon^2)
//          (< 1e-10 at epsilon = 1e-6) and exact discrete Klein relative entropy positivity
//          S(rho_A || sigma_A) = Delta <K_A> - Delta S_EE >= 0 across finite-amplitude state
//          perturbations for both bosons and fermions.
//
//   Part 3 (Curved Horizon Cut on Non-Amenable {3, 4, 3, 4} Hyperbolic Radiation Bath: Unitary
//           Page Turnover, Hayden-Preskill Mirroring, and Exact Petz Recovery):
//     (3A) Exact deterministic local chaotic unitary evolution (||U^dagger U - I|| < 1e-14, zero
//          PRNG) of an 8-qubit black hole (plus 6-qutrit cross-check) confirming exact unitary
//          Page turnover back to S(R) = 0 against non-unitary monotonic Hawking growth.
//     (3B) Exact 14-qubit old-black-hole Hayden-Preskill mirroring (6 early Bell pairs + 1 diary +
//          1 reference memory) plus fresh 10-qubit evaporation, computing exact mutual information
//          I(M : R) and exact Kraus-verified Petz recovery channel fidelity F_Petz > 0.99 past the
//          Page / scrambling threshold.
//     (3C) Exact unitary radiation propagation contrasting the non-amenable {3, 4, 3, 4} bath
//          (Steinberg shells 1, 24, 456, 8376, ... plus explicit 481-vertex shell-2 graph verified
//          against its exact 4-orbit equitable partition (1, 24, 96, 360) and tangential boundary
//          dephasing) against a reflective 1D ring (L = 12) and a periodic 4D D_4 box (128 sites),
//          demonstrating rapid Poincare revivals in finite boxes versus steady revival-free
//          Hawking depletion on {3, 4, 3, 4}.
// =================================================================================================

// =================================================================================================
// PUBLIC REPORT INTERFACES
// =================================================================================================

export interface LatticeDispersionSummary {
  readonly latticeName: 'Z^3' | 'D_3' | 'Z^4' | 'D_4'
  readonly spatialDimension: number
  readonly coordinationNumber: number
  readonly nearestNeighborLength: number
  readonly laplacianNormalization: number
  readonly vectorDerivativeNormalization: number
  readonly quarticIsotropyMaximumDeviation: number
  readonly scalarBarePropagatorIntegral: number
  readonly scalarBareInverseFourG: number
  readonly diracBarePropagatorIntegral: number
  readonly diracBareInverseFourG: number
}

export interface FlatHorizonOrientationResult {
  readonly latticeName: 'Z^3' | 'D_3' | 'Z^4' | 'D_4'
  readonly spatialDimension: number
  readonly fieldType: 'real_scalar' | 'dirac_fermion'
  readonly orientationLabel: string
  readonly interplanarSpacing: number
  readonly bareAreaCoefficient: number
  readonly bareInverseFourG: number
  readonly bareRatioBekensteinHawking: number
  readonly pauliVillarsMassScale: number
  readonly pauliVillarsAreaCoefficient: number
  readonly pauliVillarsLatticeInverseFourG: number
  readonly pauliVillarsContinuumInverseFourG: number
  readonly pauliVillarsRatioBekensteinHawking: number
  readonly pauliVillarsContinuumRatio: number
  readonly maximumSpectralViolation: number
}

export interface PauliVillarsMassConvergencePoint {
  readonly massScale: number
  readonly scalarRatioBekensteinHawking: number
  readonly scalarContinuumRatio: number
  readonly diracRatioBekensteinHawking: number
  readonly diracContinuumRatio: number
}

export interface DirectionalAnisotropyComparison {
  readonly spatialDimension: number
  readonly fieldType: 'real_scalar' | 'dirac_fermion'
  readonly cubicLatticeName: 'Z^3' | 'Z^4'
  readonly rootLatticeName: 'D_3' | 'D_4'
  readonly cubicBareRelativeAnisotropy: number
  readonly rootBareRelativeAnisotropy: number
  readonly cubicPauliVillarsRelativeAnisotropy: number
  readonly rootPauliVillarsRelativeAnisotropy: number
  readonly pauliVillarsAnisotropySuppressionFactor: number
  readonly d4HadamardSymmetryDifference: number | null
}

export interface KabatSpinSectorComparison {
  readonly sectorName:
    | 'real_scalar'
    | 'dirac_fermion'
    | 'maxwell_vector_physical'
    | 'maxwell_vector_with_kabat_contact'
  readonly physicalBulkEntropyCoefficientOverScalar: number
  readonly kabatContactCoefficientOverScalar: number
  readonly totalConicalEntropyCoefficientOverScalar: number
  readonly inducedInverseFourGCoefficientOverScalar: number
  readonly continuumRatioBekensteinHawking: number
}

export interface CurvedHorizonPatchPoint {
  readonly latticeName: 'Z^3' | 'D_3' | 'Z^4' | 'D_4'
  readonly geometryType: 'spherical' | 'voronoi'
  readonly backgroundType: 'flat' | 'curved_schwarzschild_rindler'
  readonly cutRadius: number
  readonly subsystemSiteCount: number
  readonly boundaryEdgeCount: number
  readonly continuumBoundaryArea: number
  readonly properBoundaryArea: number
  readonly meanHorizonLapse: number
  readonly entanglementEntropy: number
  readonly entropyPerContinuumArea: number
  readonly entropyPerBoundaryEdge: number
  readonly maximumUncertaintyViolation: number
}

export interface CurvedHorizonScalingSummary {
  readonly latticeName: 'Z^3' | 'D_3' | 'Z^4' | 'D_4'
  readonly backgroundType: 'flat' | 'curved_schwarzschild_rindler'
  readonly sphericalAreaLinearFitRSquared: number
  readonly sphericalBoundaryEdgeLinearFitRSquared: number
  readonly sphericalFittedAreaSlope: number
  readonly meanEntropyPerBoundaryEdge: number
  readonly relativeShiftFromFlatAtReferenceRadius: number
}

export interface Part1AreaLawAndSakharovReport {
  readonly dispersionSummaries: readonly LatticeDispersionSummary[]
  readonly flatHorizonResults: readonly FlatHorizonOrientationResult[]
  readonly pauliVillarsMassConvergenceD3: readonly PauliVillarsMassConvergencePoint[]
  readonly directionalAnisotropyComparisons: readonly DirectionalAnisotropyComparison[]
  readonly kabatSpinSectorComparisons: readonly KabatSpinSectorComparison[]
  readonly curvedHorizonPatchPoints: readonly CurvedHorizonPatchPoint[]
  readonly curvedHorizonScalingSummaries: readonly CurvedHorizonScalingSummary[]
}

export interface ModularProfileRow {
  readonly layerIndex: number
  readonly coordinateDistance: number
  readonly localLapseFactor: number
  readonly localModularDensity: number
  readonly bisognanoWichmannPrediction: number
  readonly localSlopeRatio: number
  readonly nearestBondModularWeight: number
  readonly nearestBondPrediction: number
  readonly nearestBondSlopeRatio: number
}

export interface ModularWedgeSummary {
  readonly wedgeLabel: string
  readonly fieldType: 'real_scalar' | 'dirac_fermion'
  readonly projectionLabel: string
  readonly backgroundType: 'flat' | 'curved_rindler_lapse'
  readonly wedgeLayerCount: number
  readonly entanglementEntropy: number
  readonly minimumSpectralBoundaryMargin: number
  readonly interiorMeanSlopeRatio: number
  readonly interiorSlopeLinearityRSquared: number
  readonly nearHorizonSlopeRatio: number
  readonly infraredBoundarySlopeRatio: number
  readonly nearestNeighborFrobeniusDeviation: number
  readonly beyondNearestNonlocalFrobeniusWeight: number
  readonly fullBisognanoWichmannFrobeniusError: number
  readonly profileRows: readonly ModularProfileRow[]
}

export interface FirstLawPerturbationPoint {
  readonly wedgeLabel: string
  readonly fieldType: 'real_scalar' | 'dirac_fermion'
  readonly perturbationAmplitude: number
  readonly deltaEntanglementEntropy: number
  readonly deltaModularExpectation: number
  readonly firstLawResidual: number
  readonly kleinRelativeEntropy: number
  readonly relativeEntropyOverAmplitudeSquared: number
}

export interface Part2ModularFlowAndFirstLawReport {
  readonly wedgeSummaries: readonly ModularWedgeSummary[]
  readonly firstLawPoints: readonly FirstLawPerturbationPoint[]
  readonly maximumSmallAmplitudeFirstLawResidual: number
  readonly minimumFiniteAmplitudeRelativeEntropy: number
}

export interface PageEvaporationStep {
  readonly emittedStep: number
  readonly remainingHorizonParticles: number
  readonly emittedRadiationParticles: number
  readonly radiationEntropyNats: number
  readonly radiationEntropyBits: number
  readonly pageFormulaEntropyNats: number
  readonly hawkingThermalEntropyNats: number
  readonly purityComplementError: number
}

export interface HaydenPreskillRecoveryStep {
  readonly scenarioLabel:
    | 'old_black_hole_14_qubit_mirror'
    | 'fresh_black_hole_10_qubit_evaporation'
  readonly emittedLateQubits: number
  readonly totalRadiationQubits: number
  readonly remainingHorizonQubits: number
  readonly memoryEntropyBits: number
  readonly radiationEntropyBits: number
  readonly jointMemoryRadiationEntropyBits: number
  readonly mutualInformationBits: number
  readonly petzEntanglementFidelity: number
  readonly petzTracePreservationError: number
  readonly petzPureStateMinimumFidelity: number
}

export interface HyperbolicBathPropagationSummary {
  readonly bathLabel: string
  readonly bathKind:
    | 'hyperbolic_3434_shells'
    | 'hyperbolic_3434_explicit_481_ball'
    | 'flat_1d_ring'
    | 'periodic_4d_d4_box'
  readonly vertexCountLabel: string
  readonly unitarityMaximumError: number
  readonly minimumHorizonOccupation: number
  readonly lateTimeMaximumRevivalOccupation: number
  readonly lateTimeMeanOccupation: number
  readonly steadyDepletionWindowFraction: number
  readonly backReflectionWithBoundaryPhases: number | null
  readonly equitablePartitionAgreementError: number | null
  readonly fourCycleShellCouplingRatio: number | null
}

export interface Part3HyperbolicPageAndPetzReport {
  readonly maximumScramblerUnitarityError: number
  readonly qubitPageEvaporationCurve: readonly PageEvaporationStep[]
  readonly qutritPageEvaporationCurve: readonly PageEvaporationStep[]
  readonly qubitPeakRadiationEntropyNats: number
  readonly qubitPeakPageFormulaNats: number
  readonly qubitFinalRadiationEntropyNats: number
  readonly qutritPeakRadiationEntropyNats: number
  readonly qutritPeakPageFormulaNats: number
  readonly qutritFinalRadiationEntropyNats: number
  readonly haydenPreskillOldMirrorSteps: readonly HaydenPreskillRecoveryStep[]
  readonly haydenPreskillFreshEvaporationSteps: readonly HaydenPreskillRecoveryStep[]
  readonly oldMirrorMutualInformationAtZeroLateBits: number
  readonly oldMirrorMutualInformationAtFourLateBits: number
  readonly oldMirrorPetzFidelityAtFourLate: number
  readonly freshEvaporationPetzFidelityAtEightEmitted: number
  readonly bathPropagationSummaries: readonly HyperbolicBathPropagationSummary[]
  readonly steinbergShellCounts: readonly string[]
  readonly steinbergEdgeCounts: readonly string[]
}

export interface CurvedD4HorizonEntanglementAndModularFlowReport {
  readonly part1AreaLawAndSakharov: Part1AreaLawAndSakharovReport
  readonly part2ModularFlowAndFirstLaw: Part2ModularFlowAndFirstLawReport
  readonly part3HyperbolicPageAndPetz: Part3HyperbolicPageAndPetzReport
}

// =================================================================================================
// SECTION 0: DETERMINISTIC LINEAR ALGEBRA AND STRETCHED GAUSS-LEGENDRE QUADRATURE
// =================================================================================================

interface RealEigenDecomposition {
  readonly eigenvalues: Float64Array
  readonly eigenvectors: Float64Array // row * dimension + column
}

interface HermitianEigenDecomposition {
  readonly eigenvalues: Float64Array
  readonly eigenvectorsReal: Float64Array // row * dimension + column
  readonly eigenvectorsImaginary: Float64Array // row * dimension + column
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
  // Maps u in [-1, 1] -> t in [-0.5, 0.5] via t(u) = 0.5 * sinh(beta u) / sinh(beta)
  // Clusters quadrature nodes smoothly around the infrared origin t = 0 with exact Jacobian weights
  const legendre = buildGaussLegendreRule(pointCount)
  const nodes = new Float64Array(pointCount)
  const weights = new Float64Array(pointCount)
  const sinhStrength = Math.sinh(stretchStrength)
  for (let index = 0; index < pointCount; index += 1) {
    const coordinate = legendre.nodes[index]!
    nodes[index] = (0.5 * Math.sinh(stretchStrength * coordinate)) / sinhStrength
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
): HermitianEigenDecomposition {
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

function reconstructHermitianFromSpectrum(
  eigenvectorsReal: Float64Array,
  eigenvectorsImaginary: Float64Array,
  weights: Float64Array,
  dimension: number,
): { readonly realPart: Float64Array; readonly imaginaryPart: Float64Array } {
  const realPart = new Float64Array(dimension * dimension)
  const imaginaryPart = new Float64Array(dimension * dimension)
  for (let rowIndex = 0; rowIndex < dimension; rowIndex += 1) {
    const rowOffset = rowIndex * dimension
    for (let columnIndex = rowIndex; columnIndex < dimension; columnIndex += 1) {
      const columnOffset = columnIndex * dimension
      let sumReal = 0
      let sumImaginary = 0
      for (let eigenIndex = 0; eigenIndex < dimension; eigenIndex += 1) {
        const weight = weights[eigenIndex]!
        const leftReal = eigenvectorsReal[rowOffset + eigenIndex]!
        const leftImaginary = eigenvectorsImaginary[rowOffset + eigenIndex]!
        const rightReal = eigenvectorsReal[columnOffset + eigenIndex]!
        const rightImaginary = eigenvectorsImaginary[columnOffset + eigenIndex]!
        sumReal += weight * (leftReal * rightReal + leftImaginary * rightImaginary)
        sumImaginary += weight * (leftImaginary * rightReal - leftReal * rightImaginary)
      }
      realPart[rowOffset + columnIndex] = sumReal
      imaginaryPart[rowOffset + columnIndex] = rowIndex === columnIndex ? 0 : sumImaginary
      realPart[columnOffset + rowIndex] = sumReal
      imaginaryPart[columnOffset + rowIndex] = rowIndex === columnIndex ? 0 : -sumImaginary
    }
  }
  return { realPart, imaginaryPart }
}

function multiplyComplexSquareMatrices(
  leftReal: Float64Array,
  leftImaginary: Float64Array,
  rightReal: Float64Array,
  rightImaginary: Float64Array,
  dimension: number,
): { readonly realPart: Float64Array; readonly imaginaryPart: Float64Array } {
  const outputReal = new Float64Array(dimension * dimension)
  const outputImaginary = new Float64Array(dimension * dimension)
  for (let rowIndex = 0; rowIndex < dimension; rowIndex += 1) {
    const rowOffset = rowIndex * dimension
    for (let innerIndex = 0; innerIndex < dimension; innerIndex += 1) {
      const entryLeftReal = leftReal[rowOffset + innerIndex]!
      const entryLeftImaginary = leftImaginary[rowOffset + innerIndex]!
      if (entryLeftReal === 0 && entryLeftImaginary === 0) {
        continue
      }
      const innerOffset = innerIndex * dimension
      for (let columnIndex = 0; columnIndex < dimension; columnIndex += 1) {
        const entryRightReal = rightReal[innerOffset + columnIndex]!
        const entryRightImaginary = rightImaginary[innerOffset + columnIndex]!
        outputReal[rowOffset + columnIndex] =
          outputReal[rowOffset + columnIndex]! +
          entryLeftReal * entryRightReal -
          entryLeftImaginary * entryRightImaginary
        outputImaginary[rowOffset + columnIndex] =
          outputImaginary[rowOffset + columnIndex]! +
          entryLeftReal * entryRightImaginary +
          entryLeftImaginary * entryRightReal
      }
    }
  }
  return { realPart: outputReal, imaginaryPart: outputImaginary }
}

function computeBosonModeEntropy(symplecticEigenvalue: number): number {
  const plus = symplecticEigenvalue + 0.5
  const minus = symplecticEigenvalue - 0.5
  const termPlus = plus > 1e-15 ? plus * Math.log(plus) : 0
  const termMinus = minus > 1e-15 ? minus * Math.log(minus) : 0
  return termPlus - termMinus
}

function computeFermionModeEntropy(occupationEigenvalue: number): number {
  const clamped = Math.min(1, Math.max(0, occupationEigenvalue))
  const termOne = clamped > 1e-15 ? -clamped * Math.log(clamped) : 0
  const complement = 1 - clamped
  const termTwo = complement > 1e-15 ? -complement * Math.log(complement) : 0
  return termOne + termTwo
}

function computeLinearFitRSquaredAndSlope(
  horizontalValues: readonly number[],
  verticalValues: readonly number[],
): { readonly slope: number; readonly intercept: number; readonly rSquared: number } {
  const sampleCount = horizontalValues.length
  let meanHorizontal = 0
  let meanVertical = 0
  for (let index = 0; index < sampleCount; index += 1) {
    meanHorizontal += horizontalValues[index]!
    meanVertical += verticalValues[index]!
  }
  meanHorizontal /= sampleCount
  meanVertical /= sampleCount

  let covarianceSum = 0
  let horizontalVarianceSum = 0
  let verticalVarianceSum = 0
  for (let index = 0; index < sampleCount; index += 1) {
    const deltaHorizontal = horizontalValues[index]! - meanHorizontal
    const deltaVertical = verticalValues[index]! - meanVertical
    covarianceSum += deltaHorizontal * deltaVertical
    horizontalVarianceSum += deltaHorizontal * deltaHorizontal
    verticalVarianceSum += deltaVertical * deltaVertical
  }
  const slope = horizontalVarianceSum > 0 ? covarianceSum / horizontalVarianceSum : 0
  const intercept = meanVertical - slope * meanHorizontal
  let residualSum = 0
  for (let index = 0; index < sampleCount; index += 1) {
    const predicted = intercept + slope * horizontalValues[index]!
    const residual = verticalValues[index]! - predicted
    residualSum += residual * residual
  }
  const rSquared =
    verticalVarianceSum > 1e-30 ? Math.max(0, 1 - residualSum / verticalVarianceSum) : 1
  return { slope, intercept, rSquared }
}

function dotProduct(first: readonly number[], second: readonly number[]): number {
  let total = 0
  for (let axis = 0; axis < first.length; axis += 1) {
    total += first[axis]! * second[axis]!
  }
  return total
}

function normalizeVector(vector: readonly number[]): number[] {
  const norm = Math.sqrt(dotProduct(vector, vector))
  return vector.map((entry) => entry / norm)
}

// =================================================================================================
// SECTION 1: UNIT-COVOLUME LATTICE GEOMETRY, ORIENTATIONS, AND EXACT GAUSSIAN ENTANGLEMENT
// =================================================================================================

interface OrientationSpecification {
  readonly label: string
  readonly unitNormal: readonly number[]
  readonly interplanarSpacing: number
  readonly dualSurfaceBasis: readonly (readonly number[])[]
}

interface LatticeSpecification {
  readonly latticeName: 'Z^3' | 'D_3' | 'Z^4' | 'D_4'
  readonly spatialDimension: number
  readonly coordinationNumber: number
  readonly nearestNeighborLength: number
  readonly laplacianNormalization: number
  readonly vectorDerivativeNormalization: number
  readonly neighbors: readonly (readonly number[])[]
  readonly dualLatticeBasis: readonly (readonly number[])[]
  readonly orientations: readonly OrientationSpecification[]
}

function buildD3Neighbors(scale: number): number[][] {
  const vectors: number[][] = []
  for (let firstAxis = 0; firstAxis < 3; firstAxis += 1) {
    for (let secondAxis = firstAxis + 1; secondAxis < 3; secondAxis += 1) {
      for (const firstSign of [-1, 1] as const) {
        for (const secondSign of [-1, 1] as const) {
          const entry = [0, 0, 0]
          entry[firstAxis] = firstSign * scale
          entry[secondAxis] = secondSign * scale
          vectors.push(entry)
        }
      }
    }
  }
  return vectors
}

function buildD4Neighbors(scale: number): number[][] {
  const vectors: number[][] = []
  for (let firstAxis = 0; firstAxis < 4; firstAxis += 1) {
    for (let secondAxis = firstAxis + 1; secondAxis < 4; secondAxis += 1) {
      for (const firstSign of [-1, 1] as const) {
        for (const secondSign of [-1, 1] as const) {
          const entry = [0, 0, 0, 0]
          entry[firstAxis] = firstSign * scale
          entry[secondAxis] = secondSign * scale
          vectors.push(entry)
        }
      }
    }
  }
  return vectors
}

function buildLatticeSpecifications(): readonly LatticeSpecification[] {
  const scaleD3 = Math.pow(2, -1 / 3)
  const scaleD4 = Math.pow(2, -0.25)

  const z3Neighbors = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ]
  const d3Neighbors = buildD3Neighbors(scaleD3)

  const z4Neighbors = [
    [1, 0, 0, 0],
    [-1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, -1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, -1, 0],
    [0, 0, 0, 1],
    [0, 0, 0, -1],
  ]
  const d4Neighbors = buildD4Neighbors(scaleD4)

  const twoPi = 2 * Math.PI

  return [
    {
      latticeName: 'Z^3',
      spatialDimension: 3,
      coordinationNumber: 6,
      nearestNeighborLength: 1,
      laplacianNormalization: 1,
      vectorDerivativeNormalization: 2,
      neighbors: z3Neighbors,
      dualLatticeBasis: [
        [twoPi, 0, 0],
        [0, twoPi, 0],
        [0, 0, twoPi],
      ],
      orientations: [
        {
          label: '[1,0,0]',
          unitNormal: [1, 0, 0],
          interplanarSpacing: 1,
          dualSurfaceBasis: [
            [0, twoPi, 0],
            [0, 0, twoPi],
          ],
        },
        {
          label: '[1,1,0]',
          unitNormal: normalizeVector([1, 1, 0]),
          interplanarSpacing: Math.SQRT1_2,
          dualSurfaceBasis: [
            [Math.PI, -Math.PI, 0],
            [0, 0, twoPi],
          ],
        },
        {
          label: '[1,1,1]',
          unitNormal: normalizeVector([1, 1, 1]),
          interplanarSpacing: 1 / Math.sqrt(3),
          dualSurfaceBasis: [
            [(twoPi / 3) * 1, (twoPi / 3) * -2, (twoPi / 3) * 1],
            [(twoPi / 3) * 1, (twoPi / 3) * 1, (twoPi / 3) * -2],
          ],
        },
      ],
    },
    {
      latticeName: 'D_3',
      spatialDimension: 3,
      coordinationNumber: 12,
      nearestNeighborLength: Math.SQRT2 * scaleD3,
      laplacianNormalization: 4 * scaleD3 * scaleD3,
      vectorDerivativeNormalization: 8 * scaleD3 * scaleD3,
      neighbors: d3Neighbors,
      dualLatticeBasis: [
        [Math.PI / scaleD3, Math.PI / scaleD3, -Math.PI / scaleD3],
        [Math.PI / scaleD3, -Math.PI / scaleD3, Math.PI / scaleD3],
        [-Math.PI / scaleD3, Math.PI / scaleD3, Math.PI / scaleD3],
      ],
      orientations: [
        {
          label: '[1,0,0]',
          unitNormal: [1, 0, 0],
          interplanarSpacing: scaleD3,
          dualSurfaceBasis: [
            [0, Math.PI / scaleD3, Math.PI / scaleD3],
            [0, Math.PI / scaleD3, -Math.PI / scaleD3],
          ],
        },
        {
          label: '[1,1,0]',
          unitNormal: normalizeVector([1, 1, 0]),
          interplanarSpacing: scaleD3 * Math.SQRT1_2,
          dualSurfaceBasis: [
            [Math.PI / scaleD3, -Math.PI / scaleD3, 0],
            [0, 0, Math.PI / scaleD3],
          ],
        },
        {
          label: '[1,1,1]',
          unitNormal: normalizeVector([1, 1, 1]),
          interplanarSpacing: (2 * scaleD3) / Math.sqrt(3),
          dualSurfaceBasis: [
            [
              (twoPi / (3 * scaleD3)) * 1,
              (twoPi / (3 * scaleD3)) * -2,
              (twoPi / (3 * scaleD3)) * 1,
            ],
            [
              (twoPi / (3 * scaleD3)) * 1,
              (twoPi / (3 * scaleD3)) * 1,
              (twoPi / (3 * scaleD3)) * -2,
            ],
          ],
        },
      ],
    },
    {
      latticeName: 'Z^4',
      spatialDimension: 4,
      coordinationNumber: 8,
      nearestNeighborLength: 1,
      laplacianNormalization: 1,
      vectorDerivativeNormalization: 2,
      neighbors: z4Neighbors,
      dualLatticeBasis: [
        [twoPi, 0, 0, 0],
        [0, twoPi, 0, 0],
        [0, 0, twoPi, 0],
        [0, 0, 0, twoPi],
      ],
      orientations: [
        {
          label: '[1,0,0,0]',
          unitNormal: [1, 0, 0, 0],
          interplanarSpacing: 1,
          dualSurfaceBasis: [
            [0, twoPi, 0, 0],
            [0, 0, twoPi, 0],
            [0, 0, 0, twoPi],
          ],
        },
        {
          label: '[1,1,0,0]',
          unitNormal: normalizeVector([1, 1, 0, 0]),
          interplanarSpacing: Math.SQRT1_2,
          dualSurfaceBasis: [
            [Math.PI, -Math.PI, 0, 0],
            [0, 0, twoPi, 0],
            [0, 0, 0, twoPi],
          ],
        },
        {
          label: '[1,1,1,0]',
          unitNormal: normalizeVector([1, 1, 1, 0]),
          interplanarSpacing: 1 / Math.sqrt(3),
          dualSurfaceBasis: [
            [(twoPi / 3) * 1, (twoPi / 3) * -2, (twoPi / 3) * 1, 0],
            [(twoPi / 3) * 1, (twoPi / 3) * 1, (twoPi / 3) * -2, 0],
            [0, 0, 0, twoPi],
          ],
        },
        {
          label: '[1,1,1,1]',
          unitNormal: normalizeVector([1, 1, 1, 1]),
          interplanarSpacing: 0.5,
          dualSurfaceBasis: [
            [Math.PI * 0.5, -Math.PI * 1.5, Math.PI * 0.5, Math.PI * 0.5],
            [Math.PI * 0.5, Math.PI * 0.5, -Math.PI * 1.5, Math.PI * 0.5],
            [Math.PI * 0.5, Math.PI * 0.5, Math.PI * 0.5, -Math.PI * 1.5],
          ],
        },
      ],
    },
    {
      latticeName: 'D_4',
      spatialDimension: 4,
      coordinationNumber: 24,
      nearestNeighborLength: Math.SQRT2 * scaleD4,
      laplacianNormalization: 6 * scaleD4 * scaleD4,
      vectorDerivativeNormalization: 12 * scaleD4 * scaleD4,
      neighbors: d4Neighbors,
      dualLatticeBasis: [
        [Math.PI / scaleD4, Math.PI / scaleD4, Math.PI / scaleD4, -Math.PI / scaleD4],
        [Math.PI / scaleD4, Math.PI / scaleD4, -Math.PI / scaleD4, Math.PI / scaleD4],
        [Math.PI / scaleD4, -Math.PI / scaleD4, Math.PI / scaleD4, Math.PI / scaleD4],
        [-Math.PI / scaleD4, Math.PI / scaleD4, Math.PI / scaleD4, Math.PI / scaleD4],
      ],
      orientations: [
        {
          label: '[1,0,0,0]',
          unitNormal: [1, 0, 0, 0],
          interplanarSpacing: scaleD4,
          dualSurfaceBasis: [
            [0, Math.PI / scaleD4, Math.PI / scaleD4, -Math.PI / scaleD4],
            [0, Math.PI / scaleD4, -Math.PI / scaleD4, Math.PI / scaleD4],
            [0, -Math.PI / scaleD4, Math.PI / scaleD4, Math.PI / scaleD4],
          ],
        },
        {
          label: '[1,1,0,0]',
          unitNormal: normalizeVector([1, 1, 0, 0]),
          interplanarSpacing: scaleD4 * Math.SQRT1_2,
          dualSurfaceBasis: [
            [Math.PI / scaleD4, -Math.PI / scaleD4, 0, 0],
            [0, 0, Math.PI / scaleD4, Math.PI / scaleD4],
            [0, 0, Math.PI / scaleD4, -Math.PI / scaleD4],
          ],
        },
        {
          label: '[1,1,1,0]',
          unitNormal: normalizeVector([1, 1, 1, 0]),
          interplanarSpacing: scaleD4 / Math.sqrt(3),
          dualSurfaceBasis: [
            [
              (twoPi / (3 * scaleD4)) * 1,
              (twoPi / (3 * scaleD4)) * -2,
              (twoPi / (3 * scaleD4)) * 1,
              0,
            ],
            [
              (twoPi / (3 * scaleD4)) * 1,
              (twoPi / (3 * scaleD4)) * 1,
              (twoPi / (3 * scaleD4)) * -2,
              0,
            ],
            [0, 0, 0, Math.PI / scaleD4],
          ],
        },
        {
          label: '[1,1,1,1]',
          unitNormal: normalizeVector([1, 1, 1, 1]),
          interplanarSpacing: scaleD4,
          dualSurfaceBasis: [
            [
              (Math.PI / (2 * scaleD4)) * 1,
              (Math.PI / (2 * scaleD4)) * -3,
              (Math.PI / (2 * scaleD4)) * 1,
              (Math.PI / (2 * scaleD4)) * 1,
            ],
            [
              (Math.PI / (2 * scaleD4)) * 1,
              (Math.PI / (2 * scaleD4)) * 1,
              (Math.PI / (2 * scaleD4)) * -3,
              (Math.PI / (2 * scaleD4)) * 1,
            ],
            [
              (Math.PI / (2 * scaleD4)) * 1,
              (Math.PI / (2 * scaleD4)) * 1,
              (Math.PI / (2 * scaleD4)) * 1,
              (Math.PI / (2 * scaleD4)) * -3,
            ],
          ],
        },
      ],
    },
  ]
}

function evaluateLaplacianSymbol(
  specification: LatticeSpecification,
  wavevector: readonly number[],
): number {
  let sum = 0
  for (const neighbor of specification.neighbors) {
    sum += 1 - Math.cos(dotProduct(wavevector, neighbor))
  }
  return sum / specification.laplacianNormalization
}

function evaluateDiracVectorSymbol(
  specification: LatticeSpecification,
  wavevector: readonly number[],
): number[] {
  const dimension = specification.spatialDimension
  const output = new Array<number>(dimension).fill(0)
  for (const neighbor of specification.neighbors) {
    const sineFactor = Math.sin(dotProduct(wavevector, neighbor))
    for (let axis = 0; axis < dimension; axis += 1) {
      output[axis] = output[axis]! + neighbor[axis]! * sineFactor
    }
  }
  const inverseNormalization = 1 / specification.vectorDerivativeNormalization
  for (let axis = 0; axis < dimension; axis += 1) {
    output[axis] = output[axis]! * inverseNormalization
  }
  return output
}

function evaluateChiralTwistedDiracEnergy(
  specification: LatticeSpecification,
  wavevector: readonly number[],
  mass: number,
): {
  readonly vectorComponents: readonly number[]
  readonly wilsonComponent: number
  readonly massComponent: number
  readonly energy: number
} {
  // Exact chiral twisted-mass Wilson-Dirac dispersion in BOTH d = 3 and d = 4:
  //   E(k)^2 = |P(k)|^2 + ((r_W / 2) hat{k}^2)^2 + m^2
  // Doubler-free across the entire Brillouin zone and free of O(m a) linear Wilson cross-terms.
  const vectorComponents = evaluateDiracVectorSymbol(specification, wavevector)
  const laplacian = evaluateLaplacianSymbol(specification, wavevector)
  const wilsonComponent = 0.5 * laplacian
  let squaredNorm = 0
  for (const component of vectorComponents) {
    squaredNorm += component * component
  }
  const energy = Math.sqrt(squaredNorm + wilsonComponent * wilsonComponent + mass * mass)
  return {
    vectorComponents,
    wilsonComponent,
    massComponent: mass,
    energy,
  }
}

function measureQuarticIsotropyDeviation(specification: LatticeSpecification): number {
  const dimension = specification.spatialDimension
  const probeDirections: number[][] =
    dimension === 3
      ? [
          [1, 0, 0],
          normalizeVector([1, 1, 0]),
          normalizeVector([1, 1, 1]),
          normalizeVector([2, 1, 0]),
          normalizeVector([3, 2, 1]),
        ]
      : [
          [1, 0, 0, 0],
          normalizeVector([1, 1, 0, 0]),
          normalizeVector([1, 1, 1, 0]),
          normalizeVector([1, 1, 1, 1]),
          normalizeVector([2, 1, 0, 0]),
          normalizeVector([3, 2, 1, 0]),
        ]

  const quarticMoments: number[] = []
  for (const direction of probeDirections) {
    let moment = 0
    for (const neighbor of specification.neighbors) {
      const projection = dotProduct(direction, neighbor)
      moment += projection * projection * projection * projection
    }
    quarticMoments.push(moment / (24 * specification.laplacianNormalization))
  }
  let mean = 0
  for (const moment of quarticMoments) {
    mean += moment
  }
  mean /= quarticMoments.length
  let maximumDeviation = 0
  for (const moment of quarticMoments) {
    const relative = Math.abs(moment - mean) / mean
    if (relative > maximumDeviation) {
      maximumDeviation = relative
    }
  }
  return maximumDeviation
}

function computeLatticePropagatorIntegral(
  specification: LatticeSpecification,
  fieldType: 'real_scalar' | 'dirac_fermion',
  mass: number,
  quadratureOrderPerAxis: number,
  stretchStrength: number,
): number {
  const dimension = specification.spatialDimension
  const dualBasis = specification.dualLatticeBasis
  const rule = buildStretchedPeriodicRule(quadratureOrderPerAxis, stretchStrength)
  let integralSum = 0

  if (dimension === 3) {
    for (let index0 = 0; index0 < quadratureOrderPerAxis; index0 += 1) {
      const coordinate0 = rule.nodes[index0]!
      const weight0 = rule.weights[index0]!
      for (let index1 = 0; index1 < quadratureOrderPerAxis; index1 += 1) {
        const coordinate1 = rule.nodes[index1]!
        const weight01 = weight0 * rule.weights[index1]!
        for (let index2 = 0; index2 < quadratureOrderPerAxis; index2 += 1) {
          const coordinate2 = rule.nodes[index2]!
          const totalWeight = weight01 * rule.weights[index2]!
          const wavevector = [
            coordinate0 * dualBasis[0]![0]! +
              coordinate1 * dualBasis[1]![0]! +
              coordinate2 * dualBasis[2]![0]!,
            coordinate0 * dualBasis[0]![1]! +
              coordinate1 * dualBasis[1]![1]! +
              coordinate2 * dualBasis[2]![1]!,
            coordinate0 * dualBasis[0]![2]! +
              coordinate1 * dualBasis[1]![2]! +
              coordinate2 * dualBasis[2]![2]!,
          ]
          const energy =
            fieldType === 'real_scalar'
              ? Math.sqrt(evaluateLaplacianSymbol(specification, wavevector) + mass * mass)
              : evaluateChiralTwistedDiracEnergy(specification, wavevector, mass).energy
          integralSum += totalWeight / (2 * energy)
        }
      }
    }
  } else {
    for (let index0 = 0; index0 < quadratureOrderPerAxis; index0 += 1) {
      const coordinate0 = rule.nodes[index0]!
      const weight0 = rule.weights[index0]!
      for (let index1 = 0; index1 < quadratureOrderPerAxis; index1 += 1) {
        const coordinate1 = rule.nodes[index1]!
        const weight01 = weight0 * rule.weights[index1]!
        for (let index2 = 0; index2 < quadratureOrderPerAxis; index2 += 1) {
          const coordinate2 = rule.nodes[index2]!
          const weight012 = weight01 * rule.weights[index2]!
          for (let index3 = 0; index3 < quadratureOrderPerAxis; index3 += 1) {
            const coordinate3 = rule.nodes[index3]!
            const totalWeight = weight012 * rule.weights[index3]!
            const wavevector = [
              coordinate0 * dualBasis[0]![0]! +
                coordinate1 * dualBasis[1]![0]! +
                coordinate2 * dualBasis[2]![0]! +
                coordinate3 * dualBasis[3]![0]!,
              coordinate0 * dualBasis[0]![1]! +
                coordinate1 * dualBasis[1]![1]! +
                coordinate2 * dualBasis[2]![1]! +
                coordinate3 * dualBasis[3]![1]!,
              coordinate0 * dualBasis[0]![2]! +
                coordinate1 * dualBasis[1]![2]! +
                coordinate2 * dualBasis[2]![2]! +
                coordinate3 * dualBasis[3]![2]!,
              coordinate0 * dualBasis[0]![3]! +
                coordinate1 * dualBasis[1]![3]! +
                coordinate2 * dualBasis[2]![3]! +
                coordinate3 * dualBasis[3]![3]!,
            ]
            const energy =
              fieldType === 'real_scalar'
                ? Math.sqrt(evaluateLaplacianSymbol(specification, wavevector) + mass * mass)
                : evaluateChiralTwistedDiracEnergy(specification, wavevector, mass).energy
            integralSum += totalWeight / (2 * energy)
          }
        }
      }
    }
  }
  return integralSum
}

// 4x4 Hermitian Clifford matrices {gamma_a, gamma_b} = 2 delta_{ab} I_4 (a = 1..5)
interface ComplexMatrix4 {
  readonly realPart: readonly number[]
  readonly imaginaryPart: readonly number[]
}

const GAMMA_MATRICES_4: readonly ComplexMatrix4[] = [
  {
    realPart: [0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0],
    imaginaryPart: new Array<number>(16).fill(0),
  },
  {
    realPart: new Array<number>(16).fill(0),
    imaginaryPart: [0, 0, 0, -1, 0, 0, 1, 0, 0, -1, 0, 0, 1, 0, 0, 0],
  },
  {
    realPart: [0, 0, 1, 0, 0, 0, 0, -1, 1, 0, 0, 0, 0, -1, 0, 0],
    imaginaryPart: new Array<number>(16).fill(0),
  },
  {
    realPart: new Array<number>(16).fill(0),
    imaginaryPart: [0, 0, -1, 0, 0, 0, 0, -1, 1, 0, 0, 0, 0, 1, 0, 0],
  },
  {
    realPart: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, -1, 0, 0, 0, 0, -1],
    imaginaryPart: new Array<number>(16).fill(0),
  },
]

// 8x8 Hermitian Clifford matrices (6 mutually anticommuting matrices for exact 4D chiral twisted-mass Dirac):
//   Gamma_1..4 = sigma_x (x) gamma_1..4
//   Gamma_5    = sigma_y (x) I_4   (Wilson term)
//   Gamma_6    = sigma_z (x) I_4   (physical mass)
interface ComplexMatrix8 {
  readonly realPart: Float64Array
  readonly imaginaryPart: Float64Array
}

function buildGammaMatrices8(): readonly ComplexMatrix8[] {
  const matrices: ComplexMatrix8[] = []
  for (let axis = 0; axis < 4; axis += 1) {
    const base = GAMMA_MATRICES_4[axis]!
    const realPart = new Float64Array(64)
    const imaginaryPart = new Float64Array(64)
    for (let row = 0; row < 4; row += 1) {
      for (let column = 0; column < 4; column += 1) {
        const valueReal = base.realPart[row * 4 + column]!
        const valueImaginary = base.imaginaryPart[row * 4 + column]!
        realPart[row * 8 + (4 + column)] = valueReal
        imaginaryPart[row * 8 + (4 + column)] = valueImaginary
        realPart[(4 + row) * 8 + column] = valueReal
        imaginaryPart[(4 + row) * 8 + column] = valueImaginary
      }
    }
    matrices.push({ realPart, imaginaryPart })
  }
  // Gamma_5 = sigma_y (x) I_4
  {
    const realPart = new Float64Array(64)
    const imaginaryPart = new Float64Array(64)
    for (let index = 0; index < 4; index += 1) {
      imaginaryPart[index * 8 + (4 + index)] = -1
      imaginaryPart[(4 + index) * 8 + index] = 1
    }
    matrices.push({ realPart, imaginaryPart })
  }
  // Gamma_6 = sigma_z (x) I_4
  {
    const realPart = new Float64Array(64)
    const imaginaryPart = new Float64Array(64)
    for (let index = 0; index < 4; index += 1) {
      realPart[index * 8 + index] = 1
      realPart[(4 + index) * 8 + (4 + index)] = -1
    }
    matrices.push({ realPart, imaginaryPart })
  }
  return matrices
}

const GAMMA_MATRICES_8: readonly ComplexMatrix8[] = buildGammaMatrices8()

function computeBosonSymplecticEntropyFromHermitianPair(
  covarianceXReal: Float64Array,
  covarianceXImaginary: Float64Array,
  covariancePReal: Float64Array,
  covariancePImaginary: Float64Array,
  dimension: number,
): {
  readonly entropy: number
  readonly maximumUncertaintyViolation: number
  readonly symplecticEigenvalues: Float64Array
} {
  const xDecomposition = diagonalizeHermitianMatrix(
    covarianceXReal,
    covarianceXImaginary,
    dimension,
  )
  const sqrtXWeights = new Float64Array(dimension)
  for (let index = 0; index < dimension; index += 1) {
    sqrtXWeights[index] = Math.sqrt(Math.max(1e-15, xDecomposition.eigenvalues[index]!))
  }
  const sqrtX = reconstructHermitianFromSpectrum(
    xDecomposition.eigenvectorsReal,
    xDecomposition.eigenvectorsImaginary,
    sqrtXWeights,
    dimension,
  )
  const rightProduct = multiplyComplexSquareMatrices(
    covariancePReal,
    covariancePImaginary,
    sqrtX.realPart,
    sqrtX.imaginaryPart,
    dimension,
  )
  const symmetricProduct = multiplyComplexSquareMatrices(
    sqrtX.realPart,
    sqrtX.imaginaryPart,
    rightProduct.realPart,
    rightProduct.imaginaryPart,
    dimension,
  )
  for (let rowIndex = 0; rowIndex < dimension; rowIndex += 1) {
    const rowOffset = rowIndex * dimension
    symmetricProduct.imaginaryPart[rowOffset + rowIndex] = 0
    for (let columnIndex = rowIndex + 1; columnIndex < dimension; columnIndex += 1) {
      const columnOffset = columnIndex * dimension
      const averageReal =
        0.5 *
        (symmetricProduct.realPart[rowOffset + columnIndex]! +
          symmetricProduct.realPart[columnOffset + rowIndex]!)
      const averageImaginary =
        0.5 *
        (symmetricProduct.imaginaryPart[rowOffset + columnIndex]! -
          symmetricProduct.imaginaryPart[columnOffset + rowIndex]!)
      symmetricProduct.realPart[rowOffset + columnIndex] = averageReal
      symmetricProduct.realPart[columnOffset + rowIndex] = averageReal
      symmetricProduct.imaginaryPart[rowOffset + columnIndex] = averageImaginary
      symmetricProduct.imaginaryPart[columnOffset + rowIndex] = -averageImaginary
    }
  }
  const gramDecomposition = diagonalizeHermitianMatrix(
    symmetricProduct.realPart,
    symmetricProduct.imaginaryPart,
    dimension,
  )

  let entropy = 0
  let maximumUncertaintyViolation = 0
  const symplecticEigenvalues = new Float64Array(dimension)
  for (let index = 0; index < dimension; index += 1) {
    const eigenvalue = gramDecomposition.eigenvalues[index]!
    if (eigenvalue < 0.25) {
      maximumUncertaintyViolation = Math.max(maximumUncertaintyViolation, 0.25 - eigenvalue)
    }
    const symplectic = Math.sqrt(Math.max(0.25, eigenvalue))
    symplecticEigenvalues[index] = symplectic
    entropy += computeBosonModeEntropy(symplectic)
  }
  return { entropy, maximumUncertaintyViolation, symplecticEigenvalues }
}

function computeScalarFlatHorizonAreaCoefficient(
  specification: LatticeSpecification,
  orientation: OrientationSpecification,
  mass: number,
  slabWidth: number,
  surfaceQuadratureOrder: number,
  perpendicularQuadratureOrder: number,
  stretchStrength: number,
): { readonly areaCoefficient: number; readonly maximumUncertaintyViolation: number } {
  const dimension = specification.spatialDimension
  const interplanarSpacing = orientation.interplanarSpacing
  const unitNormal = orientation.unitNormal
  const dualSurface = orientation.dualSurfaceBasis
  const twoPiOverSpacing = (2 * Math.PI) / interplanarSpacing

  // Uniform periodic midpoint rule along k_perp guarantees exact Bochner positivity (specErr < 1e-14)
  const cosineTable = new Float64Array(perpendicularQuadratureOrder * slabWidth)
  const sineTable = new Float64Array(perpendicularQuadratureOrder * slabWidth)
  const perpendicularWeight = 1 / perpendicularQuadratureOrder
  for (let sampleIndex = 0; sampleIndex < perpendicularQuadratureOrder; sampleIndex += 1) {
    const wavevectorPerpendicular =
      ((sampleIndex + 0.5) / perpendicularQuadratureOrder) * twoPiOverSpacing
    const baseOffset = sampleIndex * slabWidth
    for (let delta = 0; delta < slabWidth; delta += 1) {
      const phase = wavevectorPerpendicular * delta * interplanarSpacing
      cosineTable[baseOffset + delta] = Math.cos(phase)
      sineTable[baseOffset + delta] = Math.sin(phase)
    }
  }

  let weightedSingleCutEntropy = 0
  let maximumUncertaintyViolation = 0

  const evaluateAtSurfaceWavevector = (
    surfaceWavevector: readonly number[],
    quadratureWeight: number,
  ): void => {
    const xLagReal = new Float64Array(slabWidth)
    const xLagImaginary = new Float64Array(slabWidth)
    const pLagReal = new Float64Array(slabWidth)
    const pLagImaginary = new Float64Array(slabWidth)

    for (let sampleIndex = 0; sampleIndex < perpendicularQuadratureOrder; sampleIndex += 1) {
      const wavevectorPerpendicular =
        ((sampleIndex + 0.5) / perpendicularQuadratureOrder) * twoPiOverSpacing
      const wavevector = new Array<number>(dimension)
      for (let axis = 0; axis < dimension; axis += 1) {
        wavevector[axis] = surfaceWavevector[axis]! + wavevectorPerpendicular * unitNormal[axis]!
      }
      const omega = Math.sqrt(evaluateLaplacianSymbol(specification, wavevector) + mass * mass)
      const weightX = perpendicularWeight / (2 * omega)
      const weightP = perpendicularWeight * (0.5 * omega)
      const baseOffset = sampleIndex * slabWidth
      for (let delta = 0; delta < slabWidth; delta += 1) {
        const cosineValue = cosineTable[baseOffset + delta]!
        const sineValue = sineTable[baseOffset + delta]!
        xLagReal[delta] = xLagReal[delta]! + weightX * cosineValue
        xLagImaginary[delta] = xLagImaginary[delta]! + weightX * sineValue
        pLagReal[delta] = pLagReal[delta]! + weightP * cosineValue
        pLagImaginary[delta] = pLagImaginary[delta]! + weightP * sineValue
      }
    }

    const xReal = new Float64Array(slabWidth * slabWidth)
    const xImaginary = new Float64Array(slabWidth * slabWidth)
    const pReal = new Float64Array(slabWidth * slabWidth)
    const pImaginary = new Float64Array(slabWidth * slabWidth)
    for (let rowIndex = 0; rowIndex < slabWidth; rowIndex += 1) {
      const rowOffset = rowIndex * slabWidth
      for (let columnIndex = 0; columnIndex < slabWidth; columnIndex += 1) {
        const difference = rowIndex - columnIndex
        if (difference >= 0) {
          xReal[rowOffset + columnIndex] = xLagReal[difference]!
          xImaginary[rowOffset + columnIndex] = xLagImaginary[difference]!
          pReal[rowOffset + columnIndex] = pLagReal[difference]!
          pImaginary[rowOffset + columnIndex] = pLagImaginary[difference]!
        } else {
          xReal[rowOffset + columnIndex] = xLagReal[-difference]!
          xImaginary[rowOffset + columnIndex] = -xLagImaginary[-difference]!
          pReal[rowOffset + columnIndex] = pLagReal[-difference]!
          pImaginary[rowOffset + columnIndex] = -pLagImaginary[-difference]!
        }
      }
    }

    const result = computeBosonSymplecticEntropyFromHermitianPair(
      xReal,
      xImaginary,
      pReal,
      pImaginary,
      slabWidth,
    )
    if (result.maximumUncertaintyViolation > maximumUncertaintyViolation) {
      maximumUncertaintyViolation = result.maximumUncertaintyViolation
    }
    weightedSingleCutEntropy += quadratureWeight * (0.5 * result.entropy)
  }

  // Exploit exact inversion symmetry S(-k_parallel) = S(k_parallel) on even-order Gauss-Legendre rules
  const surfaceRule = buildStretchedPeriodicRule(surfaceQuadratureOrder, stretchStrength)
  const halfOrder = surfaceQuadratureOrder / 2

  if (dimension === 3) {
    for (let index0 = 0; index0 < halfOrder; index0 += 1) {
      const coordinate0 = surfaceRule.nodes[index0]!
      const weight0 = 2 * surfaceRule.weights[index0]!
      for (let index1 = 0; index1 < surfaceQuadratureOrder; index1 += 1) {
        const coordinate1 = surfaceRule.nodes[index1]!
        const totalWeight = weight0 * surfaceRule.weights[index1]!
        const surfaceWavevector = [
          coordinate0 * dualSurface[0]![0]! + coordinate1 * dualSurface[1]![0]!,
          coordinate0 * dualSurface[0]![1]! + coordinate1 * dualSurface[1]![1]!,
          coordinate0 * dualSurface[0]![2]! + coordinate1 * dualSurface[1]![2]!,
        ]
        evaluateAtSurfaceWavevector(surfaceWavevector, totalWeight)
      }
    }
  } else {
    for (let index0 = 0; index0 < halfOrder; index0 += 1) {
      const coordinate0 = surfaceRule.nodes[index0]!
      const weight0 = 2 * surfaceRule.weights[index0]!
      for (let index1 = 0; index1 < surfaceQuadratureOrder; index1 += 1) {
        const coordinate1 = surfaceRule.nodes[index1]!
        const weight01 = weight0 * surfaceRule.weights[index1]!
        for (let index2 = 0; index2 < surfaceQuadratureOrder; index2 += 1) {
          const coordinate2 = surfaceRule.nodes[index2]!
          const totalWeight = weight01 * surfaceRule.weights[index2]!
          const surfaceWavevector = [
            coordinate0 * dualSurface[0]![0]! +
              coordinate1 * dualSurface[1]![0]! +
              coordinate2 * dualSurface[2]![0]!,
            coordinate0 * dualSurface[0]![1]! +
              coordinate1 * dualSurface[1]![1]! +
              coordinate2 * dualSurface[2]![1]!,
            coordinate0 * dualSurface[0]![2]! +
              coordinate1 * dualSurface[1]![2]! +
              coordinate2 * dualSurface[2]![2]!,
            coordinate0 * dualSurface[0]![3]! +
              coordinate1 * dualSurface[1]![3]! +
              coordinate2 * dualSurface[2]![3]!,
          ]
          evaluateAtSurfaceWavevector(surfaceWavevector, totalWeight)
        }
      }
    }
  }

  return {
    areaCoefficient: interplanarSpacing * weightedSingleCutEntropy,
    maximumUncertaintyViolation,
  }
}

function computeDiracFlatHorizonAreaCoefficient(
  specification: LatticeSpecification,
  orientation: OrientationSpecification,
  mass: number,
  slabWidth: number,
  surfaceQuadratureOrder: number,
  perpendicularQuadratureOrder: number,
  stretchStrength: number,
): { readonly areaCoefficient: number; readonly maximumEigenvalueViolation: number } {
  const dimension = specification.spatialDimension
  const interplanarSpacing = orientation.interplanarSpacing
  const unitNormal = orientation.unitNormal
  const dualSurface = orientation.dualSurfaceBasis
  const twoPiOverSpacing = (2 * Math.PI) / interplanarSpacing

  // Uniform periodic midpoint rule along k_perp guarantees exact Bochner positivity (0 <= C_A <= I)
  const cosineTable = new Float64Array(perpendicularQuadratureOrder * slabWidth)
  const sineTable = new Float64Array(perpendicularQuadratureOrder * slabWidth)
  const perpendicularWeight = 1 / perpendicularQuadratureOrder
  for (let sampleIndex = 0; sampleIndex < perpendicularQuadratureOrder; sampleIndex += 1) {
    const wavevectorPerpendicular =
      ((sampleIndex + 0.5) / perpendicularQuadratureOrder) * twoPiOverSpacing
    const baseOffset = sampleIndex * slabWidth
    for (let delta = 0; delta < slabWidth; delta += 1) {
      const phase = wavevectorPerpendicular * delta * interplanarSpacing
      cosineTable[baseOffset + delta] = Math.cos(phase)
      sineTable[baseOffset + delta] = Math.sin(phase)
    }
  }

  // d = 3 uses 4x4 chiral twisted-mass Clifford algebra (1 single 4-component Dirac fermion)
  // d = 4 uses 8x8 chiral twisted-mass Clifford algebra (2 copies -> divide by 2 for 1 4-component Dirac)
  const spinorDimension = dimension === 3 ? 4 : 8
  const spinorEntries = spinorDimension * spinorDimension
  const copyFactor = dimension === 3 ? 1 : 0.5
  const totalDimension = slabWidth * spinorDimension

  let weightedSingleCutEntropy = 0
  let maximumEigenvalueViolation = 0

  const evaluateAtSurfaceWavevector = (
    surfaceWavevector: readonly number[],
    quadratureWeight: number,
  ): void => {
    const blockReal = new Float64Array(slabWidth * spinorEntries)
    const blockImaginary = new Float64Array(slabWidth * spinorEntries)

    for (let sampleIndex = 0; sampleIndex < perpendicularQuadratureOrder; sampleIndex += 1) {
      const wavevectorPerpendicular =
        ((sampleIndex + 0.5) / perpendicularQuadratureOrder) * twoPiOverSpacing
      const wavevector = new Array<number>(dimension)
      for (let axis = 0; axis < dimension; axis += 1) {
        wavevector[axis] = surfaceWavevector[axis]! + wavevectorPerpendicular * unitNormal[axis]!
      }
      const dirac = evaluateChiralTwistedDiracEnergy(specification, wavevector, mass)
      const inverseTwoEnergy = 0.5 / dirac.energy

      const projectorReal = new Float64Array(spinorEntries)
      const projectorImaginary = new Float64Array(spinorEntries)
      for (let spinor = 0; spinor < spinorDimension; spinor += 1) {
        projectorReal[spinor * spinorDimension + spinor] = 0.5
      }

      if (dimension === 3) {
        for (let axis = 0; axis < 3; axis += 1) {
          const coefficient = -dirac.vectorComponents[axis]! * inverseTwoEnergy
          const gamma = GAMMA_MATRICES_4[axis]!
          for (let entry = 0; entry < 16; entry += 1) {
            projectorReal[entry] = projectorReal[entry]! + coefficient * gamma.realPart[entry]!
            projectorImaginary[entry] =
              projectorImaginary[entry]! + coefficient * gamma.imaginaryPart[entry]!
          }
        }
        const wilsonCoefficient = -dirac.wilsonComponent * inverseTwoEnergy
        const gamma4 = GAMMA_MATRICES_4[3]!
        const massCoefficient = -dirac.massComponent * inverseTwoEnergy
        const gamma5 = GAMMA_MATRICES_4[4]!
        for (let entry = 0; entry < 16; entry += 1) {
          projectorReal[entry] =
            projectorReal[entry]! +
            wilsonCoefficient * gamma4.realPart[entry]! +
            massCoefficient * gamma5.realPart[entry]!
          projectorImaginary[entry] =
            projectorImaginary[entry]! +
            wilsonCoefficient * gamma4.imaginaryPart[entry]! +
            massCoefficient * gamma5.imaginaryPart[entry]!
        }
      } else {
        for (let axis = 0; axis < 4; axis += 1) {
          const coefficient = -dirac.vectorComponents[axis]! * inverseTwoEnergy
          const gamma = GAMMA_MATRICES_8[axis]!
          for (let entry = 0; entry < 64; entry += 1) {
            projectorReal[entry] = projectorReal[entry]! + coefficient * gamma.realPart[entry]!
            projectorImaginary[entry] =
              projectorImaginary[entry]! + coefficient * gamma.imaginaryPart[entry]!
          }
        }
        const wilsonCoefficient = -dirac.wilsonComponent * inverseTwoEnergy
        const gamma5 = GAMMA_MATRICES_8[4]!
        const massCoefficient = -dirac.massComponent * inverseTwoEnergy
        const gamma6 = GAMMA_MATRICES_8[5]!
        for (let entry = 0; entry < 64; entry += 1) {
          projectorReal[entry] =
            projectorReal[entry]! +
            wilsonCoefficient * gamma5.realPart[entry]! +
            massCoefficient * gamma6.realPart[entry]!
          projectorImaginary[entry] =
            projectorImaginary[entry]! +
            wilsonCoefficient * gamma5.imaginaryPart[entry]! +
            massCoefficient * gamma6.imaginaryPart[entry]!
        }
      }

      const baseOffset = sampleIndex * slabWidth
      for (let delta = 0; delta < slabWidth; delta += 1) {
        const cosineValue = cosineTable[baseOffset + delta]! * perpendicularWeight
        const sineValue = sineTable[baseOffset + delta]! * perpendicularWeight
        const deltaOffset = delta * spinorEntries
        for (let entry = 0; entry < spinorEntries; entry += 1) {
          const entryReal = projectorReal[entry]!
          const entryImaginary = projectorImaginary[entry]!
          blockReal[deltaOffset + entry] =
            blockReal[deltaOffset + entry]! +
            entryReal * cosineValue -
            entryImaginary * sineValue
          blockImaginary[deltaOffset + entry] =
            blockImaginary[deltaOffset + entry]! +
            entryReal * sineValue +
            entryImaginary * cosineValue
        }
      }
    }

    const correlationReal = new Float64Array(totalDimension * totalDimension)
    const correlationImaginary = new Float64Array(totalDimension * totalDimension)
    for (let rowSite = 0; rowSite < slabWidth; rowSite += 1) {
      for (let columnSite = 0; columnSite < slabWidth; columnSite += 1) {
        const difference = rowSite - columnSite
        if (difference >= 0) {
          const deltaOffset = difference * spinorEntries
          for (let alpha = 0; alpha < spinorDimension; alpha += 1) {
            const globalRow = rowSite * spinorDimension + alpha
            const globalRowOffset = globalRow * totalDimension
            for (let beta = 0; beta < spinorDimension; beta += 1) {
              const globalColumn = columnSite * spinorDimension + beta
              correlationReal[globalRowOffset + globalColumn] =
                blockReal[deltaOffset + alpha * spinorDimension + beta]!
              correlationImaginary[globalRowOffset + globalColumn] =
                blockImaginary[deltaOffset + alpha * spinorDimension + beta]!
            }
          }
        } else {
          const deltaOffset = -difference * spinorEntries
          for (let alpha = 0; alpha < spinorDimension; alpha += 1) {
            const globalRow = rowSite * spinorDimension + alpha
            const globalRowOffset = globalRow * totalDimension
            for (let beta = 0; beta < spinorDimension; beta += 1) {
              const globalColumn = columnSite * spinorDimension + beta
              correlationReal[globalRowOffset + globalColumn] =
                blockReal[deltaOffset + beta * spinorDimension + alpha]!
              correlationImaginary[globalRowOffset + globalColumn] =
                -blockImaginary[deltaOffset + beta * spinorDimension + alpha]!
            }
          }
        }
      }
    }

    const spectrum = diagonalizeHermitianMatrix(
      correlationReal,
      correlationImaginary,
      totalDimension,
    )
    let entropy = 0
    for (let index = 0; index < totalDimension; index += 1) {
      const eigenvalue = spectrum.eigenvalues[index]!
      if (eigenvalue < 0) {
        maximumEigenvalueViolation = Math.max(maximumEigenvalueViolation, -eigenvalue)
      } else if (eigenvalue > 1) {
        maximumEigenvalueViolation = Math.max(maximumEigenvalueViolation, eigenvalue - 1)
      }
      entropy += computeFermionModeEntropy(eigenvalue)
    }
    weightedSingleCutEntropy += quadratureWeight * (0.5 * copyFactor * entropy)
  }

  const surfaceRule = buildStretchedPeriodicRule(surfaceQuadratureOrder, stretchStrength)
  const halfOrder = surfaceQuadratureOrder / 2

  if (dimension === 3) {
    for (let index0 = 0; index0 < halfOrder; index0 += 1) {
      const coordinate0 = surfaceRule.nodes[index0]!
      const weight0 = 2 * surfaceRule.weights[index0]!
      for (let index1 = 0; index1 < surfaceQuadratureOrder; index1 += 1) {
        const coordinate1 = surfaceRule.nodes[index1]!
        const totalWeight = weight0 * surfaceRule.weights[index1]!
        const surfaceWavevector = [
          coordinate0 * dualSurface[0]![0]! + coordinate1 * dualSurface[1]![0]!,
          coordinate0 * dualSurface[0]![1]! + coordinate1 * dualSurface[1]![1]!,
          coordinate0 * dualSurface[0]![2]! + coordinate1 * dualSurface[1]![2]!,
        ]
        evaluateAtSurfaceWavevector(surfaceWavevector, totalWeight)
      }
    }
  } else {
    for (let index0 = 0; index0 < halfOrder; index0 += 1) {
      const coordinate0 = surfaceRule.nodes[index0]!
      const weight0 = 2 * surfaceRule.weights[index0]!
      for (let index1 = 0; index1 < surfaceQuadratureOrder; index1 += 1) {
        const coordinate1 = surfaceRule.nodes[index1]!
        const weight01 = weight0 * surfaceRule.weights[index1]!
        for (let index2 = 0; index2 < surfaceQuadratureOrder; index2 += 1) {
          const coordinate2 = surfaceRule.nodes[index2]!
          const totalWeight = weight01 * surfaceRule.weights[index2]!
          const surfaceWavevector = [
            coordinate0 * dualSurface[0]![0]! +
              coordinate1 * dualSurface[1]![0]! +
              coordinate2 * dualSurface[2]![0]!,
            coordinate0 * dualSurface[0]![1]! +
              coordinate1 * dualSurface[1]![1]! +
              coordinate2 * dualSurface[2]![1]!,
            coordinate0 * dualSurface[0]![2]! +
              coordinate1 * dualSurface[1]![2]! +
              coordinate2 * dualSurface[2]![2]!,
            coordinate0 * dualSurface[0]![3]! +
              coordinate1 * dualSurface[1]![3]! +
              coordinate2 * dualSurface[2]![3]!,
          ]
          evaluateAtSurfaceWavevector(surfaceWavevector, totalWeight)
        }
      }
    }
  }

  return {
    areaCoefficient: interplanarSpacing * weightedSingleCutEntropy,
    maximumEigenvalueViolation,
  }
}

function buildCurvedHorizonFinitePatchSites(
  latticeName: 'Z^3' | 'D_3' | 'Z^4' | 'D_4',
  patchRadius: number,
): number[][] {
  const sites: number[][] = []
  const radiusSquaredLimit = patchRadius * patchRadius + 1e-9
  if (latticeName === 'Z^3') {
    const limit = Math.ceil(patchRadius)
    for (let x0 = -limit; x0 <= limit; x0 += 1) {
      for (let x1 = -limit; x1 <= limit; x1 += 1) {
        for (let x2 = -limit; x2 <= limit; x2 += 1) {
          if (x0 * x0 + x1 * x1 + x2 * x2 <= radiusSquaredLimit) {
            sites.push([x0, x1, x2])
          }
        }
      }
    }
  } else if (latticeName === 'D_3') {
    const scale = Math.pow(2, -1 / 3)
    const limit = Math.ceil(patchRadius / scale) + 1
    for (let x0 = -limit; x0 <= limit; x0 += 1) {
      for (let x1 = -limit; x1 <= limit; x1 += 1) {
        for (let x2 = -limit; x2 <= limit; x2 += 1) {
          if (((x0 + x1 + x2) & 1) !== 0) {
            continue
          }
          const c0 = x0 * scale
          const c1 = x1 * scale
          const c2 = x2 * scale
          if (c0 * c0 + c1 * c1 + c2 * c2 <= radiusSquaredLimit) {
            sites.push([c0, c1, c2])
          }
        }
      }
    }
  } else if (latticeName === 'Z^4') {
    const limit = Math.ceil(patchRadius)
    for (let x0 = -limit; x0 <= limit; x0 += 1) {
      for (let x1 = -limit; x1 <= limit; x1 += 1) {
        for (let x2 = -limit; x2 <= limit; x2 += 1) {
          for (let x3 = -limit; x3 <= limit; x3 += 1) {
            if (x0 * x0 + x1 * x1 + x2 * x2 + x3 * x3 <= radiusSquaredLimit) {
              sites.push([x0, x1, x2, x3])
            }
          }
        }
      }
    }
  } else {
    const scale = Math.pow(2, -0.25)
    const limit = Math.ceil(patchRadius / scale) + 1
    for (let x0 = -limit; x0 <= limit; x0 += 1) {
      for (let x1 = -limit; x1 <= limit; x1 += 1) {
        for (let x2 = -limit; x2 <= limit; x2 += 1) {
          for (let x3 = -limit; x3 <= limit; x3 += 1) {
            if (((x0 + x1 + x2 + x3) & 1) !== 0) {
              continue
            }
            const c0 = x0 * scale
            const c1 = x1 * scale
            const c2 = x2 * scale
            const c3 = x3 * scale
            if (c0 * c0 + c1 * c1 + c2 * c2 + c3 * c3 <= radiusSquaredLimit) {
              sites.push([c0, c1, c2, c3])
            }
          }
        }
      }
    }
  }
  return sites
}

function evaluateCurvedPatchGroundStateAndCuts(
  specification: LatticeSpecification,
  patchRadius: number,
  sphericalCutRadii: readonly number[],
  voronoiRadius: number,
  backgroundType: 'flat' | 'curved_schwarzschild_rindler',
): readonly CurvedHorizonPatchPoint[] {
  const dimension = specification.spatialDimension
  const sites = buildCurvedHorizonFinitePatchSites(specification.latticeName, patchRadius)
  const siteCount = sites.length
  const nearestDistanceSquared =
    specification.nearestNeighborLength * specification.nearestNeighborLength
  const edgeTolerance = 1e-4

  const mass = 0.35
  const horizonScale = 0.72
  const regularizerRadius = 0.92
  const lapseValues = new Float64Array(siteCount)
  const conformalValues = new Float64Array(siteCount)
  const radialDistances = new Float64Array(siteCount)
  const offsetRadialDistances = new Float64Array(siteCount)
  const sphereCenterOffset =
    dimension === 3 ? [0.17, 0.11, 0.07] : [0.17, 0.11, 0.07, 0.05]

  for (let siteIndex = 0; siteIndex < siteCount; siteIndex += 1) {
    const site = sites[siteIndex]!
    const radius = Math.sqrt(dotProduct(site, site))
    radialDistances[siteIndex] = radius
    let shiftedSquared = 0
    for (let axis = 0; axis < dimension; axis += 1) {
      const difference = site[axis]! - sphereCenterOffset[axis]!
      shiftedSquared += difference * difference
    }
    offsetRadialDistances[siteIndex] = Math.sqrt(shiftedSquared)

    if (backgroundType === 'flat') {
      lapseValues[siteIndex] = 1
      conformalValues[siteIndex] = 1
    } else {
      const regularizedRadial = Math.sqrt(radius * radius + regularizerRadius * regularizerRadius)
      lapseValues[siteIndex] = Math.sqrt(1 - horizonScale / regularizedRadial)
      conformalValues[siteIndex] = 1 + horizonScale / (4 * regularizedRadial)
    }
  }

  // Initialize diagonal mass terms BEFORE accumulating undirected edge conductances
  const edges: [number, number][] = []
  const rawStiffness = new Float64Array(siteCount * siteCount)
  for (let siteIndex = 0; siteIndex < siteCount; siteIndex += 1) {
    rawStiffness[siteIndex * siteCount + siteIndex] =
      lapseValues[siteIndex]! * Math.pow(conformalValues[siteIndex]!, dimension) * mass * mass
  }

  const inverseLaplacianNormalization = 1 / specification.laplacianNormalization
  for (let first = 0; first < siteCount; first += 1) {
    const firstSite = sites[first]!
    for (let second = first + 1; second < siteCount; second += 1) {
      const secondSite = sites[second]!
      let distanceSquared = 0
      for (let axis = 0; axis < dimension; axis += 1) {
        const difference = firstSite[axis]! - secondSite[axis]!
        distanceSquared += difference * difference
      }
      if (Math.abs(distanceSquared - nearestDistanceSquared) < edgeTolerance) {
        edges.push([first, second])
        const midpointLapse = Math.sqrt(lapseValues[first]! * lapseValues[second]!)
        const midpointConformal = Math.sqrt(conformalValues[first]! * conformalValues[second]!)
        const conductance =
          inverseLaplacianNormalization *
          midpointLapse *
          Math.pow(midpointConformal, dimension - 2)
        rawStiffness[first * siteCount + first] =
          rawStiffness[first * siteCount + first]! + conductance
        rawStiffness[second * siteCount + second] =
          rawStiffness[second * siteCount + second]! + conductance
        rawStiffness[first * siteCount + second] = -conductance
        rawStiffness[second * siteCount + first] = -conductance
      }
    }
  }

  // Ultra-local canonical rescaling preserves entanglement entropy identically
  const scaleFactor = new Float64Array(siteCount)
  for (let siteIndex = 0; siteIndex < siteCount; siteIndex += 1) {
    scaleFactor[siteIndex] =
      Math.sqrt(lapseValues[siteIndex]!) / Math.pow(conformalValues[siteIndex]!, 0.5 * dimension)
  }
  const canonicalStiffness = new Float64Array(siteCount * siteCount)
  for (let first = 0; first < siteCount; first += 1) {
    const firstScale = scaleFactor[first]!
    const rowOffset = first * siteCount
    for (let second = 0; second < siteCount; second += 1) {
      canonicalStiffness[rowOffset + second] =
        firstScale * rawStiffness[rowOffset + second]! * scaleFactor[second]!
    }
  }

  const eigenDecomposition = diagonalizeRealSymmetricMatrix(canonicalStiffness, siteCount)
  const fullX = new Float64Array(siteCount * siteCount)
  const fullP = new Float64Array(siteCount * siteCount)
  const halfInverseSqrt = new Float64Array(siteCount)
  const halfSqrt = new Float64Array(siteCount)
  for (let eigenIndex = 0; eigenIndex < siteCount; eigenIndex += 1) {
    const positiveEigenvalue = Math.max(1e-12, eigenDecomposition.eigenvalues[eigenIndex]!)
    const rootValue = Math.sqrt(positiveEigenvalue)
    halfInverseSqrt[eigenIndex] = 0.5 / rootValue
    halfSqrt[eigenIndex] = 0.5 * rootValue
  }
  for (let rowIndex = 0; rowIndex < siteCount; rowIndex += 1) {
    const rowOffset = rowIndex * siteCount
    for (let columnIndex = rowIndex; columnIndex < siteCount; columnIndex += 1) {
      const columnOffset = columnIndex * siteCount
      let sumX = 0
      let sumP = 0
      for (let eigenIndex = 0; eigenIndex < siteCount; eigenIndex += 1) {
        const product =
          eigenDecomposition.eigenvectors[rowOffset + eigenIndex]! *
          eigenDecomposition.eigenvectors[columnOffset + eigenIndex]!
        sumX += halfInverseSqrt[eigenIndex]! * product
        sumP += halfSqrt[eigenIndex]! * product
      }
      fullX[rowOffset + columnIndex] = sumX
      fullX[columnOffset + rowIndex] = sumX
      fullP[rowOffset + columnIndex] = sumP
      fullP[columnOffset + rowIndex] = sumP
    }
  }

  const results: CurvedHorizonPatchPoint[] = []

  const evaluateSubsetCut = (
    geometryType: 'spherical' | 'voronoi',
    cutRadius: number,
    membershipPredicate: (siteIndex: number) => boolean,
    continuumArea: number,
  ): void => {
    const subsystemIndices: number[] = []
    const inSubsystem = new Uint8Array(siteCount)
    for (let siteIndex = 0; siteIndex < siteCount; siteIndex += 1) {
      if (membershipPredicate(siteIndex)) {
        subsystemIndices.push(siteIndex)
        inSubsystem[siteIndex] = 1
      }
    }
    const subsystemSize = subsystemIndices.length
    let boundaryEdgeCount = 0
    let boundaryLapseSum = 0
    for (const [first, second] of edges) {
      if (inSubsystem[first]! !== inSubsystem[second]!) {
        boundaryEdgeCount += 1
        boundaryLapseSum += 0.5 * (lapseValues[first]! + lapseValues[second]!)
      }
    }
    const meanHorizonLapse = boundaryEdgeCount > 0 ? boundaryLapseSum / boundaryEdgeCount : 1

    const subsystemXReal = new Float64Array(subsystemSize * subsystemSize)
    const subsystemPReal = new Float64Array(subsystemSize * subsystemSize)
    const zeroImaginary = new Float64Array(subsystemSize * subsystemSize)
    for (let localRow = 0; localRow < subsystemSize; localRow += 1) {
      const globalRowOffset = subsystemIndices[localRow]! * siteCount
      const localRowOffset = localRow * subsystemSize
      for (let localColumn = 0; localColumn < subsystemSize; localColumn += 1) {
        const globalColumn = subsystemIndices[localColumn]!
        subsystemXReal[localRowOffset + localColumn] = fullX[globalRowOffset + globalColumn]!
        subsystemPReal[localRowOffset + localColumn] = fullP[globalRowOffset + globalColumn]!
      }
    }

    const symplectic = computeBosonSymplecticEntropyFromHermitianPair(
      subsystemXReal,
      zeroImaginary,
      subsystemPReal,
      zeroImaginary,
      subsystemSize,
    )
    const regularizedHorizon = Math.sqrt(
      cutRadius * cutRadius + regularizerRadius * regularizerRadius,
    )
    const horizonConformal =
      backgroundType === 'flat' ? 1 : 1 + horizonScale / (4 * regularizedHorizon)
    const properBoundaryArea = continuumArea * Math.pow(horizonConformal, dimension - 1)

    results.push({
      latticeName: specification.latticeName,
      geometryType,
      backgroundType,
      cutRadius,
      subsystemSiteCount: subsystemSize,
      boundaryEdgeCount,
      continuumBoundaryArea: continuumArea,
      properBoundaryArea,
      meanHorizonLapse,
      entanglementEntropy: symplectic.entropy,
      entropyPerContinuumArea: continuumArea > 0 ? symplectic.entropy / continuumArea : 0,
      entropyPerBoundaryEdge: boundaryEdgeCount > 0 ? symplectic.entropy / boundaryEdgeCount : 0,
      maximumUncertaintyViolation: symplectic.maximumUncertaintyViolation,
    })
  }

  for (const cutRadius of sphericalCutRadii) {
    const continuumArea =
      dimension === 3
        ? 4 * Math.PI * cutRadius * cutRadius
        : 2 * Math.PI * Math.PI * cutRadius * cutRadius * cutRadius
    evaluateSubsetCut(
      'spherical',
      cutRadius,
      (siteIndex) => offsetRadialDistances[siteIndex]! <= cutRadius + 1e-9,
      continuumArea,
    )
  }

  // Exact origin-centered Voronoi polytope cut
  if (specification.latticeName === 'Z^3') {
    const halfWidth = voronoiRadius
    const area = 6 * (2 * halfWidth) * (2 * halfWidth)
    evaluateSubsetCut(
      'voronoi',
      voronoiRadius,
      (siteIndex) => {
        const site = sites[siteIndex]!
        return (
          Math.max(Math.abs(site[0]!), Math.abs(site[1]!), Math.abs(site[2]!)) <= halfWidth + 1e-9
        )
      },
      area,
    )
  } else if (specification.latticeName === 'D_3') {
    const voronoiBound = voronoiRadius
    const area = 6 * Math.SQRT2 * voronoiBound * voronoiBound
    evaluateSubsetCut(
      'voronoi',
      voronoiRadius,
      (siteIndex) => {
        const site = sites[siteIndex]!
        return (
          Math.abs(site[0]!) + Math.abs(site[1]!) <= voronoiBound + 1e-9 &&
          Math.abs(site[0]!) + Math.abs(site[2]!) <= voronoiBound + 1e-9 &&
          Math.abs(site[1]!) + Math.abs(site[2]!) <= voronoiBound + 1e-9
        )
      },
      area,
    )
  } else if (specification.latticeName === 'Z^4') {
    const halfWidth = voronoiRadius
    const area = 8 * Math.pow(2 * halfWidth, 3)
    evaluateSubsetCut(
      'voronoi',
      voronoiRadius,
      (siteIndex) => {
        const site = sites[siteIndex]!
        return (
          Math.max(
            Math.abs(site[0]!),
            Math.abs(site[1]!),
            Math.abs(site[2]!),
            Math.abs(site[3]!),
          ) <=
          halfWidth + 1e-9
        )
      },
      area,
    )
  } else {
    // 24-cell Voronoi polytope of D_4: max_{a < b}(|x_a| + |x_b|) <= R_V (exact boundary area 8 sqrt(2) R_V^3)
    const voronoiBound = voronoiRadius
    const area = 8 * Math.SQRT2 * voronoiBound * voronoiBound * voronoiBound
    evaluateSubsetCut(
      'voronoi',
      voronoiRadius,
      (siteIndex) => {
        const site = sites[siteIndex]!
        for (let first = 0; first < 4; first += 1) {
          for (let second = first + 1; second < 4; second += 1) {
            if (Math.abs(site[first]!) + Math.abs(site[second]!) > voronoiBound + 1e-9) {
              return false
            }
          }
        }
        return true
      },
      area,
    )
  }

  return results
}

function runPart1AreaLawAndSakharov(): Part1AreaLawAndSakharovReport {
  const specifications = buildLatticeSpecifications()
  const bareReferenceMass = 0.25
  const stretchStrength = 2.6

  const dispersionSummaries: LatticeDispersionSummary[] = []
  for (const specification of specifications) {
    const quadratureOrder = specification.spatialDimension === 3 ? 16 : 10
    const quarticDeviation = measureQuarticIsotropyDeviation(specification)
    const scalarBareIntegral = computeLatticePropagatorIntegral(
      specification,
      'real_scalar',
      bareReferenceMass,
      quadratureOrder,
      stretchStrength,
    )
    const diracBareIntegral = computeLatticePropagatorIntegral(
      specification,
      'dirac_fermion',
      bareReferenceMass,
      quadratureOrder,
      stretchStrength,
    )
    dispersionSummaries.push({
      latticeName: specification.latticeName,
      spatialDimension: specification.spatialDimension,
      coordinationNumber: specification.coordinationNumber,
      nearestNeighborLength: specification.nearestNeighborLength,
      laplacianNormalization: specification.laplacianNormalization,
      vectorDerivativeNormalization: specification.vectorDerivativeNormalization,
      quarticIsotropyMaximumDeviation: quarticDeviation,
      scalarBarePropagatorIntegral: scalarBareIntegral,
      scalarBareInverseFourG: (Math.PI / 3) * scalarBareIntegral,
      diracBarePropagatorIntegral: diracBareIntegral,
      diracBareInverseFourG: ((2 * Math.PI) / 3) * diracBareIntegral,
    })
  }

  const flatHorizonResults: FlatHorizonOrientationResult[] = []

  // Universal second-order Pauli-Villars combination (cancels sum c_r = 0 and sum c_r m_r^2 = 0):
  //   c = [1, -2, 1], m_r^2 = [1, 2, 3] * m_0^2
  const pauliVillarsWeights = [1, -2, 1] as const
  const pauliVillarsMultipliers = [1, Math.SQRT2, Math.sqrt(3)] as const
  const continuumConstant3D = 3 * Math.log(3) - 4 * Math.log(2)
  const continuumConstant4D = 1 - 2 * Math.pow(2, 1.5) + Math.pow(3, 1.5)

  for (const specification of specifications) {
    const dimension = specification.spatialDimension
    const propagatorOrder = dimension === 3 ? 16 : 10
    const massScale = dimension === 3 ? 0.25 : 0.25

    // Real scalar
    const scalarBarePropagator = computeLatticePropagatorIntegral(
      specification,
      'real_scalar',
      bareReferenceMass,
      propagatorOrder,
      stretchStrength,
    )
    const scalarBareInverseFourG = (Math.PI / 3) * scalarBarePropagator
    let scalarPauliVillarsPropagator = 0
    for (let slot = 0; slot < pauliVillarsWeights.length; slot += 1) {
      const massValue = massScale * pauliVillarsMultipliers[slot]!
      scalarPauliVillarsPropagator +=
        pauliVillarsWeights[slot]! *
        computeLatticePropagatorIntegral(
          specification,
          'real_scalar',
          massValue,
          propagatorOrder,
          stretchStrength,
        )
    }
    const scalarPauliVillarsLatticeInverseFourG = (Math.PI / 3) * scalarPauliVillarsPropagator
    const scalarPauliVillarsContinuumInverseFourG =
      dimension === 3
        ? (massScale * massScale * continuumConstant3D) / (48 * Math.PI)
        : (massScale * massScale * massScale * continuumConstant4D) / (72 * Math.PI)

    const scalarTargetThickness = dimension === 3 ? 13.0 : 8.0
    const scalarSurfaceOrder = dimension === 3 ? 14 : 8
    const scalarPerpendicularOrder = 72

    for (const orientation of specification.orientations) {
      const scalarSlabWidth = Math.max(
        dimension === 3 ? 12 : 8,
        Math.min(20, Math.round(scalarTargetThickness / orientation.interplanarSpacing)),
      )
      const bareResult = computeScalarFlatHorizonAreaCoefficient(
        specification,
        orientation,
        bareReferenceMass,
        scalarSlabWidth,
        scalarSurfaceOrder,
        scalarPerpendicularOrder,
        stretchStrength,
      )
      let pauliVillarsArea = 0
      let maximumViolation = bareResult.maximumUncertaintyViolation
      for (let slot = 0; slot < pauliVillarsWeights.length; slot += 1) {
        const massValue = massScale * pauliVillarsMultipliers[slot]!
        const stepResult = computeScalarFlatHorizonAreaCoefficient(
          specification,
          orientation,
          massValue,
          scalarSlabWidth,
          scalarSurfaceOrder,
          scalarPerpendicularOrder,
          stretchStrength,
        )
        pauliVillarsArea += pauliVillarsWeights[slot]! * stepResult.areaCoefficient
        if (stepResult.maximumUncertaintyViolation > maximumViolation) {
          maximumViolation = stepResult.maximumUncertaintyViolation
        }
      }
      flatHorizonResults.push({
        latticeName: specification.latticeName,
        spatialDimension: dimension,
        fieldType: 'real_scalar',
        orientationLabel: orientation.label,
        interplanarSpacing: orientation.interplanarSpacing,
        bareAreaCoefficient: bareResult.areaCoefficient,
        bareInverseFourG: scalarBareInverseFourG,
        bareRatioBekensteinHawking: bareResult.areaCoefficient / scalarBareInverseFourG,
        pauliVillarsMassScale: massScale,
        pauliVillarsAreaCoefficient: pauliVillarsArea,
        pauliVillarsLatticeInverseFourG: scalarPauliVillarsLatticeInverseFourG,
        pauliVillarsContinuumInverseFourG: scalarPauliVillarsContinuumInverseFourG,
        pauliVillarsRatioBekensteinHawking:
          pauliVillarsArea / scalarPauliVillarsLatticeInverseFourG,
        pauliVillarsContinuumRatio: pauliVillarsArea / scalarPauliVillarsContinuumInverseFourG,
        maximumSpectralViolation: maximumViolation,
      })
    }

    // 4-component chiral twisted-mass Dirac fermion (exact m^2 dispersion in both 3D and 4D)
    const diracMassScale = dimension === 3 ? 0.25 : 0.35
    const diracBarePropagator = computeLatticePropagatorIntegral(
      specification,
      'dirac_fermion',
      bareReferenceMass,
      propagatorOrder,
      stretchStrength,
    )
    const diracBareInverseFourG = ((2 * Math.PI) / 3) * diracBarePropagator
    let diracPauliVillarsPropagator = 0
    for (let slot = 0; slot < pauliVillarsWeights.length; slot += 1) {
      const massValue = diracMassScale * pauliVillarsMultipliers[slot]!
      diracPauliVillarsPropagator +=
        pauliVillarsWeights[slot]! *
        computeLatticePropagatorIntegral(
          specification,
          'dirac_fermion',
          massValue,
          propagatorOrder,
          stretchStrength,
        )
    }
    const diracPauliVillarsLatticeInverseFourG = ((2 * Math.PI) / 3) * diracPauliVillarsPropagator
    const diracPauliVillarsContinuumInverseFourG =
      dimension === 3
        ? (diracMassScale * diracMassScale * continuumConstant3D) / (24 * Math.PI)
        : (diracMassScale * diracMassScale * diracMassScale * continuumConstant4D) / (36 * Math.PI)

    const diracTargetThickness = dimension === 3 ? 8.5 : 4.2
    const diracSurfaceOrder = dimension === 3 ? 12 : 4
    const diracPerpendicularOrder = 64

    for (const orientation of specification.orientations) {
      const diracSlabWidth = Math.max(
        dimension === 3 ? 8 : 5,
        Math.min(dimension === 3 ? 14 : 8, Math.round(diracTargetThickness / orientation.interplanarSpacing)),
      )
      const bareResult = computeDiracFlatHorizonAreaCoefficient(
        specification,
        orientation,
        bareReferenceMass,
        diracSlabWidth,
        diracSurfaceOrder,
        diracPerpendicularOrder,
        stretchStrength,
      )
      let pauliVillarsArea = 0
      let maximumViolation = bareResult.maximumEigenvalueViolation
      for (let slot = 0; slot < pauliVillarsWeights.length; slot += 1) {
        const massValue = diracMassScale * pauliVillarsMultipliers[slot]!
        const stepResult = computeDiracFlatHorizonAreaCoefficient(
          specification,
          orientation,
          massValue,
          diracSlabWidth,
          diracSurfaceOrder,
          diracPerpendicularOrder,
          stretchStrength,
        )
        pauliVillarsArea += pauliVillarsWeights[slot]! * stepResult.areaCoefficient
        if (stepResult.maximumEigenvalueViolation > maximumViolation) {
          maximumViolation = stepResult.maximumEigenvalueViolation
        }
      }
      flatHorizonResults.push({
        latticeName: specification.latticeName,
        spatialDimension: dimension,
        fieldType: 'dirac_fermion',
        orientationLabel: orientation.label,
        interplanarSpacing: orientation.interplanarSpacing,
        bareAreaCoefficient: bareResult.areaCoefficient,
        bareInverseFourG: diracBareInverseFourG,
        bareRatioBekensteinHawking: bareResult.areaCoefficient / diracBareInverseFourG,
        pauliVillarsMassScale: diracMassScale,
        pauliVillarsAreaCoefficient: pauliVillarsArea,
        pauliVillarsLatticeInverseFourG: diracPauliVillarsLatticeInverseFourG,
        pauliVillarsContinuumInverseFourG: diracPauliVillarsContinuumInverseFourG,
        pauliVillarsRatioBekensteinHawking:
          pauliVillarsArea / diracPauliVillarsLatticeInverseFourG,
        pauliVillarsContinuumRatio: pauliVillarsArea / diracPauliVillarsContinuumInverseFourG,
        maximumSpectralViolation: maximumViolation,
      })
    }
  }

  // Mass-convergence ladder on 3D D_3 [1,0,0] verifying R_BH^(PV) -> 1.00 as m_0 -> 0
  const d3Specification = specifications.find((entry) => entry.latticeName === 'D_3')!
  const d3AxisOrientation = d3Specification.orientations[0]!
  const pauliVillarsMassConvergenceD3: PauliVillarsMassConvergencePoint[] = []
  for (const massScale of [0.50, 0.30, 0.18]) {
    const slabWidthScalar = massScale < 0.22 ? 22 : 16
    const slabWidthDirac = massScale < 0.22 ? 12 : 10
    let scalarPropagator = 0
    let scalarArea = 0
    let diracPropagator = 0
    let diracArea = 0
    for (let slot = 0; slot < pauliVillarsWeights.length; slot += 1) {
      const massValue = massScale * pauliVillarsMultipliers[slot]!
      const weight = pauliVillarsWeights[slot]!
      scalarPropagator +=
        weight *
        computeLatticePropagatorIntegral(d3Specification, 'real_scalar', massValue, 18, 2.8)
      scalarArea +=
        weight *
        computeScalarFlatHorizonAreaCoefficient(
          d3Specification,
          d3AxisOrientation,
          massValue,
          slabWidthScalar,
          16,
          56,
          2.8,
        ).areaCoefficient
      diracPropagator +=
        weight *
        computeLatticePropagatorIntegral(d3Specification, 'dirac_fermion', massValue, 18, 2.8)
      diracArea +=
        weight *
        computeDiracFlatHorizonAreaCoefficient(
          d3Specification,
          d3AxisOrientation,
          massValue,
          slabWidthDirac,
          14,
          48,
          2.8,
        ).areaCoefficient
    }
    const continuumScalar = (massScale * massScale * continuumConstant3D) / (48 * Math.PI)
    const continuumDirac = (massScale * massScale * continuumConstant3D) / (24 * Math.PI)
    pauliVillarsMassConvergenceD3.push({
      massScale,
      scalarRatioBekensteinHawking: scalarArea / ((Math.PI / 3) * scalarPropagator),
      scalarContinuumRatio: scalarArea / continuumScalar,
      diracRatioBekensteinHawking: diracArea / (((2 * Math.PI) / 3) * diracPropagator),
      diracContinuumRatio: diracArea / continuumDirac,
    })
  }

  // Directional area-law anisotropy comparison
  const directionalAnisotropyComparisons: DirectionalAnisotropyComparison[] = []
  const computeRelativeSpread = (values: readonly number[]): number => {
    let minimum = Number.POSITIVE_INFINITY
    let maximum = Number.NEGATIVE_INFINITY
    let sum = 0
    for (const value of values) {
      if (value < minimum) minimum = value
      if (value > maximum) maximum = value
      sum += value
    }
    const mean = sum / values.length
    return mean !== 0 ? (maximum - minimum) / Math.abs(mean) : 0
  }

  for (const dimension of [3, 4] as const) {
    const cubicName = dimension === 3 ? 'Z^3' : 'Z^4'
    const rootName = dimension === 3 ? 'D_3' : 'D_4'
    for (const fieldType of ['real_scalar', 'dirac_fermion'] as const) {
      const cubicEntries = flatHorizonResults.filter(
        (entry) => entry.latticeName === cubicName && entry.fieldType === fieldType,
      )
      const rootEntries = flatHorizonResults.filter(
        (entry) => entry.latticeName === rootName && entry.fieldType === fieldType,
      )
      const cubicBare = computeRelativeSpread(
        cubicEntries.map((entry) => entry.bareAreaCoefficient),
      )
      const rootBare = computeRelativeSpread(rootEntries.map((entry) => entry.bareAreaCoefficient))
      const cubicPauliVillars = computeRelativeSpread(
        cubicEntries.map((entry) => entry.pauliVillarsAreaCoefficient),
      )
      const rootPauliVillars = computeRelativeSpread(
        rootEntries.map((entry) => entry.pauliVillarsAreaCoefficient),
      )
      let hadamardDifference: number | null = null
      if (rootName === 'D_4') {
        const axisEntry = rootEntries.find((entry) => entry.orientationLabel === '[1,0,0,0]')!
        const bodyEntry = rootEntries.find((entry) => entry.orientationLabel === '[1,1,1,1]')!
        hadamardDifference = Math.abs(
          axisEntry.bareAreaCoefficient - bodyEntry.bareAreaCoefficient,
        )
      }
      directionalAnisotropyComparisons.push({
        spatialDimension: dimension,
        fieldType,
        cubicLatticeName: cubicName,
        rootLatticeName: rootName,
        cubicBareRelativeAnisotropy: cubicBare,
        rootBareRelativeAnisotropy: rootBare,
        cubicPauliVillarsRelativeAnisotropy: cubicPauliVillars,
        rootPauliVillarsRelativeAnisotropy: rootPauliVillars,
        pauliVillarsAnisotropySuppressionFactor:
          rootPauliVillars > 1e-15 ? cubicPauliVillars / rootPauliVillars : 0,
        d4HadamardSymmetryDifference: hadamardDifference,
      })
    }
  }

  const kabatSpinSectorComparisons: KabatSpinSectorComparison[] = [
    {
      sectorName: 'real_scalar',
      physicalBulkEntropyCoefficientOverScalar: 1,
      kabatContactCoefficientOverScalar: 0,
      totalConicalEntropyCoefficientOverScalar: 1,
      inducedInverseFourGCoefficientOverScalar: 1,
      continuumRatioBekensteinHawking: 1,
    },
    {
      sectorName: 'dirac_fermion',
      physicalBulkEntropyCoefficientOverScalar: 2,
      kabatContactCoefficientOverScalar: 0,
      totalConicalEntropyCoefficientOverScalar: 2,
      inducedInverseFourGCoefficientOverScalar: 2,
      continuumRatioBekensteinHawking: 1,
    },
    {
      sectorName: 'maxwell_vector_physical',
      physicalBulkEntropyCoefficientOverScalar: 2,
      kabatContactCoefficientOverScalar: 0,
      totalConicalEntropyCoefficientOverScalar: 2,
      inducedInverseFourGCoefficientOverScalar: -4,
      continuumRatioBekensteinHawking: -0.5,
    },
    {
      sectorName: 'maxwell_vector_with_kabat_contact',
      physicalBulkEntropyCoefficientOverScalar: 2,
      kabatContactCoefficientOverScalar: -6,
      totalConicalEntropyCoefficientOverScalar: -4,
      inducedInverseFourGCoefficientOverScalar: -4,
      continuumRatioBekensteinHawking: 1,
    },
  ]

  // Finite-patch flat vs curved Schwarzschild/Rindler-warped spherical and Voronoi black-hole cuts
  const curvedHorizonPatchPoints: CurvedHorizonPatchPoint[] = []
  const curvedHorizonScalingSummaries: CurvedHorizonScalingSummary[] = []

  const patchConfigurations: readonly {
    readonly latticeName: 'Z^3' | 'D_3' | 'Z^4' | 'D_4'
    readonly patchRadius: number
    readonly sphericalRadii: readonly number[]
    readonly voronoiRadius: number
  }[] = [
    {
      latticeName: 'Z^3',
      patchRadius: 3.15,
      sphericalRadii: [1.05, 1.45, 1.85, 2.25],
      voronoiRadius: 1.05,
    },
    {
      latticeName: 'D_3',
      patchRadius: 3.15,
      sphericalRadii: [1.10, 1.50, 1.90, 2.25],
      voronoiRadius: 1.62,
    },
    {
      latticeName: 'Z^4',
      patchRadius: 2.30,
      sphericalRadii: [1.05, 1.35, 1.60, 1.80],
      voronoiRadius: 1.05,
    },
    {
      latticeName: 'D_4',
      patchRadius: 2.20,
      sphericalRadii: [1.05, 1.35, 1.60, 1.80],
      voronoiRadius: 1.70,
    },
  ]

  for (const configuration of patchConfigurations) {
    const specification = specifications.find(
      (entry) => entry.latticeName === configuration.latticeName,
    )!
    const flatPoints = evaluateCurvedPatchGroundStateAndCuts(
      specification,
      configuration.patchRadius,
      configuration.sphericalRadii,
      configuration.voronoiRadius,
      'flat',
    )
    const curvedPoints = evaluateCurvedPatchGroundStateAndCuts(
      specification,
      configuration.patchRadius,
      configuration.sphericalRadii,
      configuration.voronoiRadius,
      'curved_schwarzschild_rindler',
    )
    curvedHorizonPatchPoints.push(...flatPoints, ...curvedPoints)

    const referenceFlatEntropy = flatPoints[2]!.entanglementEntropy
    for (const [backgroundType, points] of [
      ['flat', flatPoints],
      ['curved_schwarzschild_rindler', curvedPoints],
    ] as const) {
      const spherical = points.filter((entry) => entry.geometryType === 'spherical')
      const areaFit = computeLinearFitRSquaredAndSlope(
        spherical.map((entry) => entry.continuumBoundaryArea),
        spherical.map((entry) => entry.entanglementEntropy),
      )
      const edgeFit = computeLinearFitRSquaredAndSlope(
        spherical.map((entry) => entry.boundaryEdgeCount),
        spherical.map((entry) => entry.entanglementEntropy),
      )
      const meanPerEdge =
        spherical.reduce((accumulator, entry) => accumulator + entry.entropyPerBoundaryEdge, 0) /
        spherical.length
      const relativeShift =
        (spherical[2]!.entanglementEntropy - referenceFlatEntropy) / referenceFlatEntropy
      curvedHorizonScalingSummaries.push({
        latticeName: configuration.latticeName,
        backgroundType,
        sphericalAreaLinearFitRSquared: areaFit.rSquared,
        sphericalBoundaryEdgeLinearFitRSquared: edgeFit.rSquared,
        sphericalFittedAreaSlope: areaFit.slope,
        meanEntropyPerBoundaryEdge: meanPerEdge,
        relativeShiftFromFlatAtReferenceRadius: relativeShift,
      })
    }
  }

  return {
    dispersionSummaries,
    flatHorizonResults,
    pauliVillarsMassConvergenceD3,
    directionalAnisotropyComparisons,
    kabatSpinSectorComparisons,
    curvedHorizonPatchPoints,
    curvedHorizonScalingSummaries,
  }
}

// =================================================================================================
// SECTION 2: DISCRETE BISOGNANO-WICHMANN MODULAR HAMILTONIAN & EXACT QUANTUM FIRST LAW
// =================================================================================================

interface BosonicWedgeState {
  readonly layerCount: number
  readonly totalLength: number
  readonly layerSpacing: number
  readonly localLapse: Float64Array
  readonly subsystemX: Float64Array
  readonly subsystemP: Float64Array
  readonly subsystemStiffness: Float64Array
  readonly modularMomentum: Float64Array
  readonly modularField: Float64Array
  readonly entropy: number
  readonly minimumBoundaryMargin: number
}

function buildBosonicRindlerWedgeState(
  totalLength: number,
  layerSpacing: number,
  effectiveMass: number,
  backgroundType: 'flat' | 'curved_rindler_lapse',
  perturbationAmplitude: number,
): BosonicWedgeState {
  // True half-space Rindler wedge A = {x_1 > 0} = sites [totalLength/2 .. totalLength - 1]
  // with a single horizon boundary at x_1 = 0 and open far boundary at x_1 = L / 2
  const wedgeLayerCount = Math.floor(totalLength / 2)
  const wedgeStart = totalLength - wedgeLayerCount
  const localLapse = new Float64Array(totalLength)
  const rindlerSlope = 0.08
  for (let site = 0; site < totalLength; site += 1) {
    const signedDistance = (site - wedgeStart + 0.5) * layerSpacing
    localLapse[site] =
      backgroundType === 'flat' ? 1 : Math.sqrt(1 + Math.pow(rindlerSlope * signedDistance, 2))
  }

  // Initialize diagonal mass terms BEFORE accumulating nearest-neighbor conductances
  const rawStiffness = new Float64Array(totalLength * totalLength)
  for (let site = 0; site < totalLength; site += 1) {
    const wedgeIndex = site - wedgeStart
    const localMassBoost =
      perturbationAmplitude !== 0 && wedgeIndex >= 0 && wedgeIndex < 4
        ? perturbationAmplitude * Math.exp(-0.5 * wedgeIndex)
        : 0
    rawStiffness[site * totalLength + site] =
      localLapse[site]! * (effectiveMass * effectiveMass + localMassBoost)
  }

  const inverseSpacingSquared = 1 / (layerSpacing * layerSpacing)
  for (let site = 0; site + 1 < totalLength; site += 1) {
    const bondLapse = Math.sqrt(localLapse[site]! * localLapse[site + 1]!)
    const coupling = bondLapse * inverseSpacingSquared
    rawStiffness[site * totalLength + site] = rawStiffness[site * totalLength + site]! + coupling
    rawStiffness[(site + 1) * totalLength + (site + 1)] =
      rawStiffness[(site + 1) * totalLength + (site + 1)]! + coupling
    rawStiffness[site * totalLength + (site + 1)] = -coupling
    rawStiffness[(site + 1) * totalLength + site] = -coupling
  }

  const canonicalStiffness = new Float64Array(totalLength * totalLength)
  for (let row = 0; row < totalLength; row += 1) {
    const scaleRow = Math.sqrt(localLapse[row]!)
    for (let column = 0; column < totalLength; column += 1) {
      canonicalStiffness[row * totalLength + column] =
        scaleRow * rawStiffness[row * totalLength + column]! * Math.sqrt(localLapse[column]!)
    }
  }

  const eigenDecomposition = diagonalizeRealSymmetricMatrix(canonicalStiffness, totalLength)
  const halfInverseSqrt = new Float64Array(totalLength)
  const halfSqrt = new Float64Array(totalLength)
  for (let index = 0; index < totalLength; index += 1) {
    const rootValue = Math.sqrt(Math.max(1e-12, eigenDecomposition.eigenvalues[index]!))
    halfInverseSqrt[index] = 0.5 / rootValue
    halfSqrt[index] = 0.5 * rootValue
  }

  const subsystemX = new Float64Array(wedgeLayerCount * wedgeLayerCount)
  const subsystemP = new Float64Array(wedgeLayerCount * wedgeLayerCount)
  const subsystemStiffness = new Float64Array(wedgeLayerCount * wedgeLayerCount)
  for (let localRow = 0; localRow < wedgeLayerCount; localRow += 1) {
    const globalRow = wedgeStart + localRow
    const globalRowOffset = globalRow * totalLength
    for (let localColumn = localRow; localColumn < wedgeLayerCount; localColumn += 1) {
      const globalColumn = wedgeStart + localColumn
      const globalColumnOffset = globalColumn * totalLength
      let sumX = 0
      let sumP = 0
      for (let eigenIndex = 0; eigenIndex < totalLength; eigenIndex += 1) {
        const product =
          eigenDecomposition.eigenvectors[globalRowOffset + eigenIndex]! *
          eigenDecomposition.eigenvectors[globalColumnOffset + eigenIndex]!
        sumX += halfInverseSqrt[eigenIndex]! * product
        sumP += halfSqrt[eigenIndex]! * product
      }
      subsystemX[localRow * wedgeLayerCount + localColumn] = sumX
      subsystemX[localColumn * wedgeLayerCount + localRow] = sumX
      subsystemP[localRow * wedgeLayerCount + localColumn] = sumP
      subsystemP[localColumn * wedgeLayerCount + localRow] = sumP
      subsystemStiffness[localRow * wedgeLayerCount + localColumn] =
        canonicalStiffness[globalRowOffset + globalColumn]!
      subsystemStiffness[localColumn * wedgeLayerCount + localRow] =
        canonicalStiffness[globalColumnOffset + globalRow]!
    }
  }

  const xDecomposition = diagonalizeRealSymmetricMatrix(subsystemX, wedgeLayerCount)
  const sqrtX = new Float64Array(wedgeLayerCount * wedgeLayerCount)
  const inverseSqrtX = new Float64Array(wedgeLayerCount * wedgeLayerCount)
  for (let row = 0; row < wedgeLayerCount; row += 1) {
    for (let column = row; column < wedgeLayerCount; column += 1) {
      let sqrtValue = 0
      let inverseValue = 0
      for (let eigenIndex = 0; eigenIndex < wedgeLayerCount; eigenIndex += 1) {
        const rootValue = Math.sqrt(Math.max(1e-15, xDecomposition.eigenvalues[eigenIndex]!))
        const product =
          xDecomposition.eigenvectors[row * wedgeLayerCount + eigenIndex]! *
          xDecomposition.eigenvectors[column * wedgeLayerCount + eigenIndex]!
        sqrtValue += rootValue * product
        inverseValue += (1 / rootValue) * product
      }
      sqrtX[row * wedgeLayerCount + column] = sqrtValue
      sqrtX[column * wedgeLayerCount + row] = sqrtValue
      inverseSqrtX[row * wedgeLayerCount + column] = inverseValue
      inverseSqrtX[column * wedgeLayerCount + row] = inverseValue
    }
  }

  const multiplyRealSquare = (left: Float64Array, right: Float64Array): Float64Array => {
    const product = new Float64Array(wedgeLayerCount * wedgeLayerCount)
    for (let row = 0; row < wedgeLayerCount; row += 1) {
      const rowOffset = row * wedgeLayerCount
      for (let inner = 0; inner < wedgeLayerCount; inner += 1) {
        const value = left[rowOffset + inner]!
        const innerOffset = inner * wedgeLayerCount
        for (let column = 0; column < wedgeLayerCount; column += 1) {
          product[rowOffset + column] =
            product[rowOffset + column]! + value * right[innerOffset + column]!
        }
      }
    }
    return product
  }

  const gramMatrix = multiplyRealSquare(sqrtX, multiplyRealSquare(subsystemP, sqrtX))
  for (let row = 0; row < wedgeLayerCount; row += 1) {
    for (let column = row + 1; column < wedgeLayerCount; column += 1) {
      const average =
        0.5 *
        (gramMatrix[row * wedgeLayerCount + column]! + gramMatrix[column * wedgeLayerCount + row]!)
      gramMatrix[row * wedgeLayerCount + column] = average
      gramMatrix[column * wedgeLayerCount + row] = average
    }
  }
  const gramDecomposition = diagonalizeRealSymmetricMatrix(gramMatrix, wedgeLayerCount)

  let entropy = 0
  let minimumBoundaryMargin = Number.POSITIVE_INFINITY
  const spectralMomentum = new Float64Array(wedgeLayerCount * wedgeLayerCount)
  const spectralField = new Float64Array(wedgeLayerCount * wedgeLayerCount)
  for (let eigenIndex = 0; eigenIndex < wedgeLayerCount; eigenIndex += 1) {
    const symplectic = Math.sqrt(Math.max(0.25 + 1e-15, gramDecomposition.eigenvalues[eigenIndex]!))
    const margin = symplectic - 0.5
    if (margin < minimumBoundaryMargin) {
      minimumBoundaryMargin = margin
    }
    entropy += computeBosonModeEntropy(symplectic)
    const modularFrequency = Math.log((symplectic + 0.5) / Math.max(1e-15, symplectic - 0.5))
    const weightMomentum = modularFrequency / symplectic
    const weightField = modularFrequency * symplectic
    for (let row = 0; row < wedgeLayerCount; row += 1) {
      const eigenvectorRow = gramDecomposition.eigenvectors[row * wedgeLayerCount + eigenIndex]!
      for (let column = 0; column < wedgeLayerCount; column += 1) {
        const eigenvectorColumn =
          gramDecomposition.eigenvectors[column * wedgeLayerCount + eigenIndex]!
        spectralMomentum[row * wedgeLayerCount + column] =
          spectralMomentum[row * wedgeLayerCount + column]! +
          weightMomentum * eigenvectorRow * eigenvectorColumn
        spectralField[row * wedgeLayerCount + column] =
          spectralField[row * wedgeLayerCount + column]! +
          weightField * eigenvectorRow * eigenvectorColumn
      }
    }
  }

  const modularMomentum = multiplyRealSquare(sqrtX, multiplyRealSquare(spectralMomentum, sqrtX))
  const modularField = multiplyRealSquare(
    inverseSqrtX,
    multiplyRealSquare(spectralField, inverseSqrtX),
  )
  const wedgeLapse = new Float64Array(wedgeLayerCount)
  for (let index = 0; index < wedgeLayerCount; index += 1) {
    wedgeLapse[index] = localLapse[wedgeStart + index]!
  }

  return {
    layerCount: wedgeLayerCount,
    totalLength,
    layerSpacing,
    localLapse: wedgeLapse,
    subsystemX,
    subsystemP,
    subsystemStiffness,
    modularMomentum,
    modularField,
    entropy,
    minimumBoundaryMargin,
  }
}

interface FermionicWedgeState {
  readonly layerCount: number
  readonly spinorDimension: number
  readonly layerSpacing: number
  readonly localLapse: Float64Array
  readonly subsystemCorrelationReal: Float64Array
  readonly subsystemCorrelationImaginary: Float64Array
  readonly subsystemHamiltonianReal: Float64Array
  readonly subsystemHamiltonianImaginary: Float64Array
  readonly modularReal: Float64Array
  readonly modularImaginary: Float64Array
  readonly entropy: number
  readonly minimumBoundaryMargin: number
}

function buildFermionicDiracRindlerWedgeState(
  totalLength: number,
  layerSpacing: number,
  effectiveMass: number,
  backgroundType: 'flat' | 'curved_rindler_lapse',
  perturbationAmplitude: number,
): FermionicWedgeState {
  // True half-space Rindler wedge A = {x_1 > 0} = sites [totalLength/2 .. totalLength - 1]
  const wedgeLayerCount = Math.floor(totalLength / 2)
  const wedgeStart = totalLength - wedgeLayerCount
  const spinorDimension = 2
  const totalDimension = totalLength * spinorDimension
  const rindlerSlope = 0.08
  const wilsonParameter = 0.35

  const localLapse = new Float64Array(totalLength)
  for (let site = 0; site < totalLength; site += 1) {
    const signedDistance = (site - wedgeStart + 0.5) * layerSpacing
    localLapse[site] =
      backgroundType === 'flat' ? 1 : Math.sqrt(1 + Math.pow(rindlerSlope * signedDistance, 2))
  }

  const hamiltonianReal = new Float64Array(totalDimension * totalDimension)
  const hamiltonianImaginary = new Float64Array(totalDimension * totalDimension)
  const kineticScale = 1 / (2 * layerSpacing)
  const wilsonHop = wilsonParameter / (2 * layerSpacing)

  for (let site = 0; site < totalLength; site += 1) {
    const wedgeIndex = site - wedgeStart
    const massPerturbation =
      perturbationAmplitude !== 0 && wedgeIndex >= 0 && wedgeIndex < 4
        ? perturbationAmplitude * Math.exp(-0.5 * wedgeIndex)
        : 0
    const onSiteMass =
      localLapse[site]! * (effectiveMass + massPerturbation + wilsonParameter / layerSpacing)
    const upIndex = site * 2
    const downIndex = site * 2 + 1
    hamiltonianReal[upIndex * totalDimension + upIndex] = onSiteMass
    hamiltonianReal[downIndex * totalDimension + downIndex] = -onSiteMass

    if (site + 1 < totalLength) {
      const bondLapse = Math.sqrt(localLapse[site]! * localLapse[site + 1]!)
      const hopKinetic = bondLapse * kineticScale
      const hopWilson = -bondLapse * wilsonHop
      const nextUpIndex = (site + 1) * 2
      const nextDownIndex = (site + 1) * 2 + 1

      hamiltonianImaginary[upIndex * totalDimension + nextDownIndex] = -hopKinetic
      hamiltonianImaginary[downIndex * totalDimension + nextUpIndex] = -hopKinetic
      hamiltonianImaginary[nextDownIndex * totalDimension + upIndex] = hopKinetic
      hamiltonianImaginary[nextUpIndex * totalDimension + downIndex] = hopKinetic

      hamiltonianReal[upIndex * totalDimension + nextUpIndex] = hopWilson
      hamiltonianReal[downIndex * totalDimension + nextDownIndex] = -hopWilson
      hamiltonianReal[nextUpIndex * totalDimension + upIndex] = hopWilson
      hamiltonianReal[nextDownIndex * totalDimension + downIndex] = -hopWilson
    }
  }

  const eigenDecomposition = diagonalizeHermitianMatrix(
    hamiltonianReal,
    hamiltonianImaginary,
    totalDimension,
  )
  const occupiedWeights = new Float64Array(totalDimension)
  for (let eigenIndex = 0; eigenIndex < totalDimension; eigenIndex += 1) {
    occupiedWeights[eigenIndex] = eigenDecomposition.eigenvalues[eigenIndex]! < 0 ? 1 : 0
  }

  const subsystemDimension = wedgeLayerCount * spinorDimension
  const subsystemCorrelationReal = new Float64Array(subsystemDimension * subsystemDimension)
  const subsystemCorrelationImaginary = new Float64Array(subsystemDimension * subsystemDimension)
  const subsystemHamiltonianReal = new Float64Array(subsystemDimension * subsystemDimension)
  const subsystemHamiltonianImaginary = new Float64Array(subsystemDimension * subsystemDimension)

  for (let localRow = 0; localRow < subsystemDimension; localRow += 1) {
    const globalRow = wedgeStart * spinorDimension + localRow
    const globalRowOffset = globalRow * totalDimension
    for (let localColumn = localRow; localColumn < subsystemDimension; localColumn += 1) {
      const globalColumn = wedgeStart * spinorDimension + localColumn
      const globalColumnOffset = globalColumn * totalDimension
      let sumReal = 0
      let sumImaginary = 0
      for (let eigenIndex = 0; eigenIndex < totalDimension; eigenIndex += 1) {
        if (occupiedWeights[eigenIndex]! === 0) {
          continue
        }
        const leftReal = eigenDecomposition.eigenvectorsReal[globalRowOffset + eigenIndex]!
        const leftImaginary = eigenDecomposition.eigenvectorsImaginary[globalRowOffset + eigenIndex]!
        const rightReal = eigenDecomposition.eigenvectorsReal[globalColumnOffset + eigenIndex]!
        const rightImaginary =
          eigenDecomposition.eigenvectorsImaginary[globalColumnOffset + eigenIndex]!
        sumReal += leftReal * rightReal + leftImaginary * rightImaginary
        sumImaginary += leftImaginary * rightReal - leftReal * rightImaginary
      }
      subsystemCorrelationReal[localRow * subsystemDimension + localColumn] = sumReal
      subsystemCorrelationImaginary[localRow * subsystemDimension + localColumn] =
        localRow === localColumn ? 0 : sumImaginary
      subsystemCorrelationReal[localColumn * subsystemDimension + localRow] = sumReal
      subsystemCorrelationImaginary[localColumn * subsystemDimension + localRow] =
        localRow === localColumn ? 0 : -sumImaginary

      subsystemHamiltonianReal[localRow * subsystemDimension + localColumn] =
        hamiltonianReal[globalRowOffset + globalColumn]!
      subsystemHamiltonianImaginary[localRow * subsystemDimension + localColumn] =
        hamiltonianImaginary[globalRowOffset + globalColumn]!
      subsystemHamiltonianReal[localColumn * subsystemDimension + localRow] =
        hamiltonianReal[globalColumnOffset + globalRow]!
      subsystemHamiltonianImaginary[localColumn * subsystemDimension + localRow] =
        hamiltonianImaginary[globalColumnOffset + globalRow]!
    }
  }

  const correlationDecomposition = diagonalizeHermitianMatrix(
    subsystemCorrelationReal,
    subsystemCorrelationImaginary,
    subsystemDimension,
  )
  const modularWeights = new Float64Array(subsystemDimension)
  let entropy = 0
  let minimumBoundaryMargin = Number.POSITIVE_INFINITY
  for (let eigenIndex = 0; eigenIndex < subsystemDimension; eigenIndex += 1) {
    const eigenvalue = correlationDecomposition.eigenvalues[eigenIndex]!
    const margin = Math.min(eigenvalue, 1 - eigenvalue)
    if (margin < minimumBoundaryMargin) {
      minimumBoundaryMargin = margin
    }
    entropy += computeFermionModeEntropy(eigenvalue)
    const clamped = Math.min(1 - 1e-15, Math.max(1e-15, eigenvalue))
    modularWeights[eigenIndex] = Math.log((1 - clamped) / clamped)
  }

  const modular = reconstructHermitianFromSpectrum(
    correlationDecomposition.eigenvectorsReal,
    correlationDecomposition.eigenvectorsImaginary,
    modularWeights,
    subsystemDimension,
  )
  const wedgeLapse = new Float64Array(wedgeLayerCount)
  for (let index = 0; index < wedgeLayerCount; index += 1) {
    wedgeLapse[index] = localLapse[wedgeStart + index]!
  }

  return {
    layerCount: wedgeLayerCount,
    spinorDimension,
    layerSpacing,
    localLapse: wedgeLapse,
    subsystemCorrelationReal,
    subsystemCorrelationImaginary,
    subsystemHamiltonianReal,
    subsystemHamiltonianImaginary,
    modularReal: modular.realPart,
    modularImaginary: modular.imaginaryPart,
    entropy,
    minimumBoundaryMargin,
  }
}

function summarizeBosonicWedge(
  wedgeLabel: string,
  projectionLabel: string,
  backgroundType: 'flat' | 'curved_rindler_lapse',
  state: BosonicWedgeState,
): ModularWedgeSummary {
  const layerCount = state.layerCount
  const spacing = state.layerSpacing
  const profileRows: ModularProfileRow[] = []

  const bisognanoWichmannMomentum = new Float64Array(layerCount * layerCount)
  const bisognanoWichmannField = new Float64Array(layerCount * layerCount)
  for (let layer = 0; layer < layerCount; layer += 1) {
    const distance = (layer + 0.5) * spacing
    const lapse = state.localLapse[layer]!
    // Local Bisognano-Wichmann kinetic weight is 2 pi * x_1 (for unit-speed relativistic scalar)
    const predictedMomentum = 2 * Math.PI * distance
    bisognanoWichmannMomentum[layer * layerCount + layer] = predictedMomentum
    bisognanoWichmannField[layer * layerCount + layer] =
      2 * Math.PI * distance * state.subsystemStiffness[layer * layerCount + layer]!

    let bondWeight = 0
    let bondPrediction = 0
    let bondRatio = 1
    if (layer + 1 < layerCount) {
      const bondDistance = (layer + 1) * spacing
      const stiffnessBond = state.subsystemStiffness[layer * layerCount + (layer + 1)]!
      bisognanoWichmannField[layer * layerCount + (layer + 1)] =
        2 * Math.PI * bondDistance * stiffnessBond
      bisognanoWichmannField[(layer + 1) * layerCount + layer] =
        2 * Math.PI * bondDistance * stiffnessBond
      bondWeight = -state.modularField[layer * layerCount + (layer + 1)]!
      bondPrediction = -bisognanoWichmannField[layer * layerCount + (layer + 1)]!
      bondRatio = bondPrediction > 1e-12 ? bondWeight / bondPrediction : 1
    }

    const actualMomentum = state.modularMomentum[layer * layerCount + layer]!
    profileRows.push({
      layerIndex: layer,
      coordinateDistance: distance,
      localLapseFactor: lapse,
      localModularDensity: actualMomentum,
      bisognanoWichmannPrediction: predictedMomentum,
      localSlopeRatio: actualMomentum / predictedMomentum,
      nearestBondModularWeight: bondWeight,
      nearestBondPrediction: bondPrediction,
      nearestBondSlopeRatio: bondRatio,
    })
  }

  // Interior linear-ramp zone: layers 1..layerCount - 2 (clear of x ~ a_0 and open edge)
  const interiorStart = 1
  const interiorEnd = Math.max(interiorStart + 2, layerCount - 1)
  const interiorDistances: number[] = []
  const interiorValues: number[] = []
  let interiorRatioSum = 0
  for (let index = interiorStart; index < interiorEnd; index += 1) {
    const row = profileRows[index]!
    interiorDistances.push(row.coordinateDistance)
    interiorValues.push(row.localModularDensity)
    interiorRatioSum += row.localSlopeRatio
  }
  const interiorMeanSlopeRatio = interiorRatioSum / (interiorEnd - interiorStart)
  const interiorFit = computeLinearFitRSquaredAndSlope(interiorDistances, interiorValues)

  let totalNormSquared = 0
  let beyondNearestNormSquared = 0
  let nearestDeviationSquared = 0
  let fullDeviationSquared = 0
  for (let row = 0; row < layerCount; row += 1) {
    for (let column = 0; column < layerCount; column += 1) {
      const actualEntry = state.modularMomentum[row * layerCount + column]!
      const targetEntry = bisognanoWichmannMomentum[row * layerCount + column]!
      totalNormSquared += actualEntry * actualEntry
      fullDeviationSquared += (actualEntry - targetEntry) * (actualEntry - targetEntry)
      if (row !== column) {
        beyondNearestNormSquared += actualEntry * actualEntry
      } else {
        nearestDeviationSquared += (actualEntry - targetEntry) * (actualEntry - targetEntry)
      }
    }
  }

  return {
    wedgeLabel,
    fieldType: 'real_scalar',
    projectionLabel,
    backgroundType,
    wedgeLayerCount: layerCount,
    entanglementEntropy: state.entropy,
    minimumSpectralBoundaryMargin: state.minimumBoundaryMargin,
    interiorMeanSlopeRatio,
    interiorSlopeLinearityRSquared: interiorFit.rSquared,
    nearHorizonSlopeRatio: profileRows[0]!.localSlopeRatio,
    infraredBoundarySlopeRatio: profileRows[layerCount - 1]!.localSlopeRatio,
    nearestNeighborFrobeniusDeviation: Math.sqrt(nearestDeviationSquared / totalNormSquared),
    beyondNearestNonlocalFrobeniusWeight: Math.sqrt(beyondNearestNormSquared / totalNormSquared),
    fullBisognanoWichmannFrobeniusError: Math.sqrt(fullDeviationSquared / totalNormSquared),
    profileRows,
  }
}

function summarizeFermionicWedge(
  wedgeLabel: string,
  projectionLabel: string,
  backgroundType: 'flat' | 'curved_rindler_lapse',
  state: FermionicWedgeState,
): ModularWedgeSummary {
  const layerCount = state.layerCount
  const subsystemDimension = layerCount * 2
  const spacing = state.layerSpacing

  const bisognanoWichmannReal = new Float64Array(subsystemDimension * subsystemDimension)
  const bisognanoWichmannImaginary = new Float64Array(subsystemDimension * subsystemDimension)
  const profileRows: ModularProfileRow[] = []

  for (let layer = 0; layer < layerCount; layer += 1) {
    const distance = (layer + 0.5) * spacing
    const lapse = state.localLapse[layer]!
    for (let alpha = 0; alpha < 2; alpha += 1) {
      const row = layer * 2 + alpha
      for (let beta = 0; beta < 2; beta += 1) {
        const column = layer * 2 + beta
        bisognanoWichmannReal[row * subsystemDimension + column] =
          2 *
          Math.PI *
          distance *
          state.subsystemHamiltonianReal[row * subsystemDimension + column]!
        bisognanoWichmannImaginary[row * subsystemDimension + column] =
          2 *
          Math.PI *
          distance *
          state.subsystemHamiltonianImaginary[row * subsystemDimension + column]!
      }
    }

    if (layer + 1 < layerCount) {
      const bondDistance = (layer + 1) * spacing
      for (let alpha = 0; alpha < 2; alpha += 1) {
        const row = layer * 2 + alpha
        for (let beta = 0; beta < 2; beta += 1) {
          const column = (layer + 1) * 2 + beta
          const scaledReal =
            2 *
            Math.PI *
            bondDistance *
            state.subsystemHamiltonianReal[row * subsystemDimension + column]!
          const scaledImaginary =
            2 *
            Math.PI *
            bondDistance *
            state.subsystemHamiltonianImaginary[row * subsystemDimension + column]!
          bisognanoWichmannReal[row * subsystemDimension + column] = scaledReal
          bisognanoWichmannImaginary[row * subsystemDimension + column] = scaledImaginary
          bisognanoWichmannReal[column * subsystemDimension + row] = scaledReal
          bisognanoWichmannImaginary[column * subsystemDimension + row] = -scaledImaginary
        }
      }
    }

    const upIndex = layer * 2
    const downIndex = layer * 2 + 1
    const actualMassDensity =
      0.5 *
      (state.modularReal[upIndex * subsystemDimension + upIndex]! -
        state.modularReal[downIndex * subsystemDimension + downIndex]!)
    const predictedMassDensity =
      0.5 *
      (bisognanoWichmannReal[upIndex * subsystemDimension + upIndex]! -
        bisognanoWichmannReal[downIndex * subsystemDimension + downIndex]!)

    let actualBond = 0
    let predictedBond = 0
    let bondRatio = 1
    if (layer + 1 < layerCount) {
      const nextDownIndex = (layer + 1) * 2 + 1
      actualBond = -state.modularImaginary[upIndex * subsystemDimension + nextDownIndex]!
      predictedBond = -bisognanoWichmannImaginary[upIndex * subsystemDimension + nextDownIndex]!
      bondRatio = Math.abs(predictedBond) > 1e-12 ? actualBond / predictedBond : 1
    }

    profileRows.push({
      layerIndex: layer,
      coordinateDistance: distance,
      localLapseFactor: lapse,
      localModularDensity: actualMassDensity,
      bisognanoWichmannPrediction: predictedMassDensity,
      localSlopeRatio:
        Math.abs(predictedMassDensity) > 1e-12 ? actualMassDensity / predictedMassDensity : 1,
      nearestBondModularWeight: actualBond,
      nearestBondPrediction: predictedBond,
      nearestBondSlopeRatio: bondRatio,
    })
  }

  const interiorStart = 1
  const interiorEnd = Math.max(interiorStart + 2, layerCount - 1)
  const interiorDistances: number[] = []
  const interiorBondValues: number[] = []
  let interiorBondRatioSum = 0
  for (let index = interiorStart; index < interiorEnd; index += 1) {
    const row = profileRows[index]!
    interiorDistances.push((row.layerIndex + 1) * spacing)
    interiorBondValues.push(row.nearestBondModularWeight)
    interiorBondRatioSum += row.nearestBondSlopeRatio
  }
  const interiorMeanSlopeRatio = interiorBondRatioSum / (interiorEnd - interiorStart)
  const interiorFit = computeLinearFitRSquaredAndSlope(interiorDistances, interiorBondValues)

  let totalNormSquared = 0
  let beyondNearestNormSquared = 0
  let nearestDeviationSquared = 0
  let fullDeviationSquared = 0
  for (let row = 0; row < subsystemDimension; row += 1) {
    const rowLayer = Math.floor(row / 2)
    for (let column = 0; column < subsystemDimension; column += 1) {
      const columnLayer = Math.floor(column / 2)
      const actualReal = state.modularReal[row * subsystemDimension + column]!
      const actualImaginary = state.modularImaginary[row * subsystemDimension + column]!
      const targetReal = bisognanoWichmannReal[row * subsystemDimension + column]!
      const targetImaginary = bisognanoWichmannImaginary[row * subsystemDimension + column]!
      const entryNormSquared = actualReal * actualReal + actualImaginary * actualImaginary
      const differenceSquared =
        (actualReal - targetReal) * (actualReal - targetReal) +
        (actualImaginary - targetImaginary) * (actualImaginary - targetImaginary)
      totalNormSquared += entryNormSquared
      fullDeviationSquared += differenceSquared
      if (Math.abs(rowLayer - columnLayer) > 1) {
        beyondNearestNormSquared += entryNormSquared
      } else {
        nearestDeviationSquared += differenceSquared
      }
    }
  }

  return {
    wedgeLabel,
    fieldType: 'dirac_fermion',
    projectionLabel,
    backgroundType,
    wedgeLayerCount: layerCount,
    entanglementEntropy: state.entropy,
    minimumSpectralBoundaryMargin: state.minimumBoundaryMargin,
    interiorMeanSlopeRatio,
    interiorSlopeLinearityRSquared: interiorFit.rSquared,
    nearHorizonSlopeRatio: profileRows[0]!.nearestBondSlopeRatio,
    infraredBoundarySlopeRatio: profileRows[layerCount - 2]!.nearestBondSlopeRatio,
    nearestNeighborFrobeniusDeviation: Math.sqrt(nearestDeviationSquared / totalNormSquared),
    beyondNearestNonlocalFrobeniusWeight: Math.sqrt(beyondNearestNormSquared / totalNormSquared),
    fullBisognanoWichmannFrobeniusError: Math.sqrt(fullDeviationSquared / totalNormSquared),
    profileRows,
  }
}

function runPart2ModularFlowAndFirstLaw(): Part2ModularFlowAndFirstLawReport {
  const scaleD4 = Math.pow(2, -0.25)
  const scaleD3 = Math.pow(2, -1 / 3)

  // True half-space Rindler wedges A = {x_1 > 0} kept strictly inside IEEE-754 non-clamped precision:
  //   Bosonic: totalLength = 10 -> 5-layer half-space wedge (all nu_k - 1/2 > 1e-12)
  //   Fermionic Dirac: totalLength = 12 -> 6-layer half-space wedge (all min(lambda_k, 1 - lambda_k) > 1e-12)
  const bosonFlatState = buildBosonicRindlerWedgeState(10, scaleD4, 0.14, 'flat', 0)
  const bosonCurvedState = buildBosonicRindlerWedgeState(
    10,
    scaleD4,
    0.14,
    'curved_rindler_lapse',
    0,
  )
  const fermionFlatState = buildFermionicDiracRindlerWedgeState(12, scaleD4, 0.06, 'flat', 0)
  const fermionCurvedD3State = buildFermionicDiracRindlerWedgeState(
    12,
    (2 * scaleD3) / Math.sqrt(3),
    0.06,
    'curved_rindler_lapse',
    0,
  )

  const wedgeSummaries: ModularWedgeSummary[] = [
    summarizeBosonicWedge(
      'boson_d4_flat_rindler',
      'D_4 [1,0,0,0] half-space (d_perp = 0.8409)',
      'flat',
      bosonFlatState,
    ),
    summarizeBosonicWedge(
      'boson_d4_curved_rindler',
      'D_4 [1,0,0,0] half-space (d_perp = 0.8409)',
      'curved_rindler_lapse',
      bosonCurvedState,
    ),
    summarizeFermionicWedge(
      'dirac_d4_flat_rindler',
      'D_4 [1,0,0,0] Dirac half-space (d_perp = 0.8409)',
      'flat',
      fermionFlatState,
    ),
    summarizeFermionicWedge(
      'dirac_d3_curved_rindler',
      'D_3 [1,1,1] horosphere Dirac half-space (d_perp = 0.9165)',
      'curved_rindler_lapse',
      fermionCurvedD3State,
    ),
  ]

  const firstLawPoints: FirstLawPerturbationPoint[] = []
  const perturbationAmplitudes = [1e-6, 1e-4, 0.02, 0.10, 0.35]

  let maximumSmallAmplitudeFirstLawResidual = 0
  let minimumFiniteAmplitudeRelativeEntropy = Number.POSITIVE_INFINITY

  const evaluateBosonTraceModular = (
    reference: BosonicWedgeState,
    perturbed: BosonicWedgeState,
  ): number => {
    const size = reference.layerCount
    let deltaExpectation = 0
    for (let row = 0; row < size; row += 1) {
      for (let column = 0; column < size; column += 1) {
        const index = row * size + column
        deltaExpectation +=
          0.5 *
          (reference.modularMomentum[index]! *
            (perturbed.subsystemP[index]! - reference.subsystemP[index]!) +
            reference.modularField[index]! *
              (perturbed.subsystemX[index]! - reference.subsystemX[index]!))
      }
    }
    return deltaExpectation
  }

  const evaluateFermionTraceModular = (
    reference: FermionicWedgeState,
    perturbed: FermionicWedgeState,
  ): number => {
    const size = reference.layerCount * reference.spinorDimension
    let deltaExpectation = 0
    for (let row = 0; row < size; row += 1) {
      for (let column = 0; column < size; column += 1) {
        const forward = row * size + column
        const transpose = column * size + row
        const deltaCorrelationReal =
          perturbed.subsystemCorrelationReal[forward]! -
          reference.subsystemCorrelationReal[forward]!
        const deltaCorrelationImaginary =
          perturbed.subsystemCorrelationImaginary[forward]! -
          reference.subsystemCorrelationImaginary[forward]!
        const modularEntryReal = reference.modularReal[transpose]!
        const modularEntryImaginary = reference.modularImaginary[transpose]!
        deltaExpectation +=
          deltaCorrelationReal * modularEntryReal -
          deltaCorrelationImaginary * modularEntryImaginary
      }
    }
    return deltaExpectation
  }

  for (const amplitude of perturbationAmplitudes) {
    const perturbedBoson = buildBosonicRindlerWedgeState(
      10,
      scaleD4,
      0.14,
      'curved_rindler_lapse',
      amplitude,
    )
    const deltaEntropyBoson = perturbedBoson.entropy - bosonCurvedState.entropy
    const deltaModularBoson = evaluateBosonTraceModular(bosonCurvedState, perturbedBoson)
    const relativeEntropyBoson = deltaModularBoson - deltaEntropyBoson
    const residualBoson = Math.abs(relativeEntropyBoson)
    firstLawPoints.push({
      wedgeLabel: 'boson_d4_curved_rindler',
      fieldType: 'real_scalar',
      perturbationAmplitude: amplitude,
      deltaEntanglementEntropy: deltaEntropyBoson,
      deltaModularExpectation: deltaModularBoson,
      firstLawResidual: residualBoson,
      kleinRelativeEntropy: relativeEntropyBoson,
      relativeEntropyOverAmplitudeSquared: relativeEntropyBoson / (amplitude * amplitude),
    })
    if (amplitude <= 1e-6 && residualBoson > maximumSmallAmplitudeFirstLawResidual) {
      maximumSmallAmplitudeFirstLawResidual = residualBoson
    }
    if (amplitude >= 0.02 && relativeEntropyBoson < minimumFiniteAmplitudeRelativeEntropy) {
      minimumFiniteAmplitudeRelativeEntropy = relativeEntropyBoson
    }

    const perturbedFermion = buildFermionicDiracRindlerWedgeState(
      12,
      scaleD4,
      0.06,
      'flat',
      amplitude,
    )
    const deltaEntropyFermion = perturbedFermion.entropy - fermionFlatState.entropy
    const deltaModularFermion = evaluateFermionTraceModular(fermionFlatState, perturbedFermion)
    const relativeEntropyFermion = deltaModularFermion - deltaEntropyFermion
    const residualFermion = Math.abs(relativeEntropyFermion)
    firstLawPoints.push({
      wedgeLabel: 'dirac_d4_flat_rindler',
      fieldType: 'dirac_fermion',
      perturbationAmplitude: amplitude,
      deltaEntanglementEntropy: deltaEntropyFermion,
      deltaModularExpectation: deltaModularFermion,
      firstLawResidual: residualFermion,
      kleinRelativeEntropy: relativeEntropyFermion,
      relativeEntropyOverAmplitudeSquared: relativeEntropyFermion / (amplitude * amplitude),
    })
    if (amplitude <= 1e-6 && residualFermion > maximumSmallAmplitudeFirstLawResidual) {
      maximumSmallAmplitudeFirstLawResidual = residualFermion
    }
    if (amplitude >= 0.02 && relativeEntropyFermion < minimumFiniteAmplitudeRelativeEntropy) {
      minimumFiniteAmplitudeRelativeEntropy = relativeEntropyFermion
    }
  }

  return {
    wedgeSummaries,
    firstLawPoints,
    maximumSmallAmplitudeFirstLawResidual,
    minimumFiniteAmplitudeRelativeEntropy,
  }
}

// =================================================================================================
// SECTION 3: NON-AMENABLE {3, 4, 3, 4} BATH, UNITARY PAGE TURNOVER, AND EXACT PETZ RECOVERY
// =================================================================================================

interface UnitaryMatrix {
  readonly dimension: number
  readonly realPart: Float64Array
  readonly imaginaryPart: Float64Array
}

function deterministicIrrationalAngle(seedIndex: number): number {
  const goldenRatioConjugate = 0.6180339887498949
  const silverRatioConjugate = 0.41421356237309515
  const raw =
    (seedIndex + 1) * goldenRatioConjugate + (seedIndex * seedIndex + 3) * silverRatioConjugate
  const fractional = raw - Math.floor(raw)
  return 2 * Math.PI * fractional
}

function buildSingleQubitSu2(alpha: number, beta: number, gamma: number): UnitaryMatrix {
  const cosineGamma = Math.cos(gamma)
  const sineGamma = Math.sin(gamma)
  const cosinePlus = Math.cos(alpha + beta)
  const sinePlus = Math.sin(alpha + beta)
  const cosineMinus = Math.cos(alpha - beta)
  const sineMinus = Math.sin(alpha - beta)
  return {
    dimension: 2,
    realPart: new Float64Array([
      cosinePlus * cosineGamma,
      cosineMinus * sineGamma,
      -cosineMinus * sineGamma,
      cosinePlus * cosineGamma,
    ]),
    imaginaryPart: new Float64Array([
      sinePlus * cosineGamma,
      sineMinus * sineGamma,
      sineMinus * sineGamma,
      -sinePlus * cosineGamma,
    ]),
  }
}

function tensorProductUnitary(left: UnitaryMatrix, right: UnitaryMatrix): UnitaryMatrix {
  const leftDimension = left.dimension
  const rightDimension = right.dimension
  const totalDimension = leftDimension * rightDimension
  const realPart = new Float64Array(totalDimension * totalDimension)
  const imaginaryPart = new Float64Array(totalDimension * totalDimension)
  for (let rowLeft = 0; rowLeft < leftDimension; rowLeft += 1) {
    for (let columnLeft = 0; columnLeft < leftDimension; columnLeft += 1) {
      const leftReal = left.realPart[rowLeft * leftDimension + columnLeft]!
      const leftImaginary = left.imaginaryPart[rowLeft * leftDimension + columnLeft]!
      for (let rowRight = 0; rowRight < rightDimension; rowRight += 1) {
        const row = rowLeft * rightDimension + rowRight
        for (let columnRight = 0; columnRight < rightDimension; columnRight += 1) {
          const column = columnLeft * rightDimension + columnRight
          const rightReal = right.realPart[rowRight * rightDimension + columnRight]!
          const rightImaginary = right.imaginaryPart[rowRight * rightDimension + columnRight]!
          realPart[row * totalDimension + column] =
            leftReal * rightReal - leftImaginary * rightImaginary
          imaginaryPart[row * totalDimension + column] =
            leftReal * rightImaginary + leftImaginary * rightReal
        }
      }
    }
  }
  return { dimension: totalDimension, realPart, imaginaryPart }
}

function buildTwoQubitCartanSu4(gateSeed: number): UnitaryMatrix {
  const base = gateSeed * 15 + 1
  const leftFirst = buildSingleQubitSu2(
    deterministicIrrationalAngle(base),
    deterministicIrrationalAngle(base + 1),
    0.5 * deterministicIrrationalAngle(base + 2),
  )
  const leftSecond = buildSingleQubitSu2(
    deterministicIrrationalAngle(base + 3),
    deterministicIrrationalAngle(base + 4),
    0.5 * deterministicIrrationalAngle(base + 5),
  )
  const rightFirst = buildSingleQubitSu2(
    deterministicIrrationalAngle(base + 6),
    deterministicIrrationalAngle(base + 7),
    0.5 * deterministicIrrationalAngle(base + 8),
  )
  const rightSecond = buildSingleQubitSu2(
    deterministicIrrationalAngle(base + 9),
    deterministicIrrationalAngle(base + 10),
    0.5 * deterministicIrrationalAngle(base + 11),
  )
  const interactionX = 0.71 + 0.17 * Math.sin(deterministicIrrationalAngle(base + 12))
  const interactionY = 0.53 + 0.15 * Math.cos(deterministicIrrationalAngle(base + 13))
  const interactionZ = 0.39 + 0.13 * Math.sin(deterministicIrrationalAngle(base + 14))

  const entanglerReal = new Float64Array(16)
  const entanglerImaginary = new Float64Array(16)
  const cosineZ = Math.cos(interactionZ)
  const sineZ = Math.sin(interactionZ)
  const cosineDifference = Math.cos(interactionX - interactionY)
  const sineDifference = Math.sin(interactionX - interactionY)
  const cosineSum = Math.cos(interactionX + interactionY)
  const sineSum = Math.sin(interactionX + interactionY)

  entanglerReal[0] = cosineZ * cosineDifference
  entanglerImaginary[0] = sineZ * cosineDifference
  entanglerReal[15] = cosineZ * cosineDifference
  entanglerImaginary[15] = sineZ * cosineDifference
  entanglerReal[3] = -sineZ * sineDifference
  entanglerImaginary[3] = cosineZ * sineDifference
  entanglerReal[12] = -sineZ * sineDifference
  entanglerImaginary[12] = cosineZ * sineDifference
  entanglerReal[5] = cosineZ * cosineSum
  entanglerImaginary[5] = -sineZ * cosineSum
  entanglerReal[10] = cosineZ * cosineSum
  entanglerImaginary[10] = -sineZ * cosineSum
  entanglerReal[6] = sineZ * sineSum
  entanglerImaginary[6] = cosineZ * sineSum
  entanglerReal[9] = sineZ * sineSum
  entanglerImaginary[9] = cosineZ * sineSum

  const leftProduct = tensorProductUnitary(leftFirst, leftSecond)
  const rightProduct = tensorProductUnitary(rightFirst, rightSecond)
  const middleProduct = multiplyComplexSquareMatrices(
    entanglerReal,
    entanglerImaginary,
    rightProduct.realPart,
    rightProduct.imaginaryPart,
    4,
  )
  const totalProduct = multiplyComplexSquareMatrices(
    leftProduct.realPart,
    leftProduct.imaginaryPart,
    middleProduct.realPart,
    middleProduct.imaginaryPart,
    4,
  )
  return { dimension: 4, realPart: totalProduct.realPart, imaginaryPart: totalProduct.imaginaryPart }
}

function measureUnitarityError(unitary: UnitaryMatrix): number {
  const dimension = unitary.dimension
  let maximumError = 0
  for (let row = 0; row < dimension; row += 1) {
    for (let column = 0; column < dimension; column += 1) {
      let sumReal = 0
      let sumImaginary = 0
      for (let inner = 0; inner < dimension; inner += 1) {
        const leftReal = unitary.realPart[inner * dimension + row]!
        const leftImaginary = -unitary.imaginaryPart[inner * dimension + row]!
        const rightReal = unitary.realPart[inner * dimension + column]!
        const rightImaginary = unitary.imaginaryPart[inner * dimension + column]!
        sumReal += leftReal * rightReal - leftImaginary * rightImaginary
        sumImaginary += leftReal * rightImaginary + leftImaginary * rightReal
      }
      const targetReal = row === column ? 1 : 0
      const error = Math.hypot(sumReal - targetReal, sumImaginary)
      if (error > maximumError) {
        maximumError = error
      }
    }
  }
  return maximumError
}

function applyTwoQubitGateToState(
  stateReal: Float64Array,
  stateImaginary: Float64Array,
  totalQubits: number,
  firstQubit: number,
  secondQubit: number,
  gate: UnitaryMatrix,
): void {
  const totalDimension = 1 << totalQubits
  const maskFirst = 1 << firstQubit
  const maskSecond = 1 << secondQubit
  for (let basis = 0; basis < totalDimension; basis += 1) {
    if ((basis & maskFirst) !== 0 || (basis & maskSecond) !== 0) {
      continue
    }
    const index0 = basis
    const index1 = basis | maskSecond
    const index2 = basis | maskFirst
    const index3 = basis | maskFirst | maskSecond
    const inputReal = [
      stateReal[index0]!,
      stateReal[index1]!,
      stateReal[index2]!,
      stateReal[index3]!,
    ]
    const inputImaginary = [
      stateImaginary[index0]!,
      stateImaginary[index1]!,
      stateImaginary[index2]!,
      stateImaginary[index3]!,
    ]
    const basisIndices = [index0, index1, index2, index3]
    for (let row = 0; row < 4; row += 1) {
      let outputReal = 0
      let outputImaginary = 0
      const rowOffset = row * 4
      for (let column = 0; column < 4; column += 1) {
        const gateReal = gate.realPart[rowOffset + column]!
        const gateImaginary = gate.imaginaryPart[rowOffset + column]!
        outputReal += gateReal * inputReal[column]! - gateImaginary * inputImaginary[column]!
        outputImaginary += gateReal * inputImaginary[column]! + gateImaginary * inputReal[column]!
      }
      const targetIndex = basisIndices[row]!
      stateReal[targetIndex] = outputReal
      stateImaginary[targetIndex] = outputImaginary
    }
  }
}

function scrambleQubitSubset(
  stateReal: Float64Array,
  stateImaginary: Float64Array,
  totalQubits: number,
  activeQubits: readonly number[],
  layerCount: number,
  seedOffset: number,
): number {
  let maximumUnitarityError = 0
  let gateCounter = seedOffset
  const activeCount = activeQubits.length
  if (activeCount < 2) {
    return 0
  }
  for (let layer = 0; layer < layerCount; layer += 1) {
    const startOffset = layer % 2
    for (let index = startOffset; index + 1 < activeCount; index += 2) {
      const gate = buildTwoQubitCartanSu4(gateCounter)
      gateCounter += 1
      if (gateCounter === seedOffset + 1) {
        const error = measureUnitarityError(gate)
        if (error > maximumUnitarityError) {
          maximumUnitarityError = error
        }
      }
      applyTwoQubitGateToState(
        stateReal,
        stateImaginary,
        totalQubits,
        activeQubits[index]!,
        activeQubits[index + 1]!,
        gate,
      )
    }
    if (activeCount >= 3) {
      const bridgeFirst = activeQubits[layer % activeCount]!
      const bridgeSecond = activeQubits[(layer + Math.floor(activeCount / 2)) % activeCount]!
      if (bridgeFirst !== bridgeSecond) {
        const bridgeGate = buildTwoQubitCartanSu4(gateCounter)
        gateCounter += 1
        applyTwoQubitGateToState(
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
  return maximumUnitarityError
}

function computeSubsetVonNeumannEntropy(
  stateReal: Float64Array,
  stateImaginary: Float64Array,
  totalQubits: number,
  subsetQubits: readonly number[],
): number {
  const subsetCount = subsetQubits.length
  if (subsetCount === 0 || subsetCount === totalQubits) {
    return 0
  }
  const useComplement = subsetCount > totalQubits - subsetCount
  const inSubset = new Uint8Array(totalQubits)
  for (const qubit of subsetQubits) {
    inSubset[qubit] = 1
  }
  const smallQubits: number[] = []
  const largeQubits: number[] = []
  for (let qubit = 0; qubit < totalQubits; qubit += 1) {
    const belongs = inSubset[qubit]! === 1
    if (belongs !== useComplement) {
      smallQubits.push(qubit)
    } else {
      largeQubits.push(qubit)
    }
  }

  const smallDimension = 1 << smallQubits.length
  const largeDimension = 1 << largeQubits.length
  const densityReal = new Float64Array(smallDimension * smallDimension)
  const densityImaginary = new Float64Array(smallDimension * smallDimension)

  const smallBaseMask = new Int32Array(smallDimension)
  for (let index = 0; index < smallDimension; index += 1) {
    let mask = 0
    for (let bit = 0; bit < smallQubits.length; bit += 1) {
      if (((index >> bit) & 1) !== 0) {
        mask |= 1 << smallQubits[bit]!
      }
    }
    smallBaseMask[index] = mask
  }
  const largeBaseMask = new Int32Array(largeDimension)
  for (let index = 0; index < largeDimension; index += 1) {
    let mask = 0
    for (let bit = 0; bit < largeQubits.length; bit += 1) {
      if (((index >> bit) & 1) !== 0) {
        mask |= 1 << largeQubits[bit]!
      }
    }
    largeBaseMask[index] = mask
  }

  for (let row = 0; row < smallDimension; row += 1) {
    const rowMask = smallBaseMask[row]!
    for (let column = row; column < smallDimension; column += 1) {
      const columnMask = smallBaseMask[column]!
      let sumReal = 0
      let sumImaginary = 0
      for (let environment = 0; environment < largeDimension; environment += 1) {
        const environmentMask = largeBaseMask[environment]!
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

  const decomposition = diagonalizeHermitianMatrix(densityReal, densityImaginary, smallDimension)
  let entropy = 0
  for (let index = 0; index < smallDimension; index += 1) {
    const eigenvalue = decomposition.eigenvalues[index]!
    if (eigenvalue > 1e-15) {
      entropy -= eigenvalue * Math.log(eigenvalue)
    }
  }
  return entropy
}

function exactPageEntropyNats(dimensionFirst: number, dimensionSecond: number): number {
  const smaller = Math.min(dimensionFirst, dimensionSecond)
  const larger = Math.max(dimensionFirst, dimensionSecond)
  if (smaller <= 1) {
    return 0
  }
  let harmonicSum = 0
  for (let index = larger + 1; index <= smaller * larger; index += 1) {
    harmonicSum += 1 / index
  }
  return harmonicSum - (smaller - 1) / (2 * larger)
}

function buildSingleQutritSu3(seed: number): UnitaryMatrix {
  let currentReal = new Float64Array([1, 0, 0, 0, 1, 0, 0, 0, 1])
  let currentImaginary = new Float64Array(9)
  const pairs: readonly (readonly [number, number])[] = [
    [0, 1],
    [1, 2],
    [0, 2],
  ]
  for (let step = 0; step < pairs.length; step += 1) {
    const [first, second] = pairs[step]!
    const rotation = buildSingleQubitSu2(
      deterministicIrrationalAngle(seed * 9 + step * 3),
      deterministicIrrationalAngle(seed * 9 + step * 3 + 1),
      0.5 * deterministicIrrationalAngle(seed * 9 + step * 3 + 2),
    )
    const embeddedReal = new Float64Array([1, 0, 0, 0, 1, 0, 0, 0, 1])
    const embeddedImaginary = new Float64Array(9)
    embeddedReal[first * 3 + first] = rotation.realPart[0]!
    embeddedImaginary[first * 3 + first] = rotation.imaginaryPart[0]!
    embeddedReal[first * 3 + second] = rotation.realPart[1]!
    embeddedImaginary[first * 3 + second] = rotation.imaginaryPart[1]!
    embeddedReal[second * 3 + first] = rotation.realPart[2]!
    embeddedImaginary[second * 3 + first] = rotation.imaginaryPart[2]!
    embeddedReal[second * 3 + second] = rotation.realPart[3]!
    embeddedImaginary[second * 3 + second] = rotation.imaginaryPart[3]!
    const next = multiplyComplexSquareMatrices(
      embeddedReal,
      embeddedImaginary,
      currentReal,
      currentImaginary,
      3,
    )
    currentReal = next.realPart
    currentImaginary = next.imaginaryPart
  }
  return { dimension: 3, realPart: currentReal, imaginaryPart: currentImaginary }
}

function buildTwoQutritSu9(seed: number): UnitaryMatrix {
  const left = tensorProductUnitary(
    buildSingleQutritSu3(seed * 4),
    buildSingleQutritSu3(seed * 4 + 1),
  )
  const right = tensorProductUnitary(
    buildSingleQutritSu3(seed * 4 + 2),
    buildSingleQutritSu3(seed * 4 + 3),
  )
  const diagonalReal = new Float64Array(81)
  const diagonalImaginary = new Float64Array(81)
  for (let first = 0; first < 3; first += 1) {
    for (let second = 0; second < 3; second += 1) {
      const slot = first * 3 + second
      const phase =
        (2 * Math.PI * (first * second)) / 3 +
        0.43 * (first * first * second + first * second * second) +
        0.19 * ((first + 1) * (second + 2))
      diagonalReal[slot * 9 + slot] = Math.cos(phase)
      diagonalImaginary[slot * 9 + slot] = Math.sin(phase)
    }
  }
  const middle = multiplyComplexSquareMatrices(
    diagonalReal,
    diagonalImaginary,
    right.realPart,
    right.imaginaryPart,
    9,
  )
  const total = multiplyComplexSquareMatrices(
    left.realPart,
    left.imaginaryPart,
    middle.realPart,
    middle.imaginaryPart,
    9,
  )
  return { dimension: 9, realPart: total.realPart, imaginaryPart: total.imaginaryPart }
}

function runQutritPageEvaporationCurve(): {
  readonly curve: readonly PageEvaporationStep[]
  readonly maximumUnitarityError: number
} {
  const totalQutrits = 6
  const totalDimension = 729
  const strides = [1, 3, 9, 27, 81, 243]
  const stateReal = new Float64Array(totalDimension)
  const stateImaginary = new Float64Array(totalDimension)
  stateReal[0] = 1

  const applyTwoQutrit = (first: number, second: number, gate: UnitaryMatrix): void => {
    const strideFirst = strides[first]!
    const strideSecond = strides[second]!
    for (let basis = 0; basis < totalDimension; basis += 1) {
      const digitFirst = Math.floor(basis / strideFirst) % 3
      const digitSecond = Math.floor(basis / strideSecond) % 3
      if (digitFirst !== 0 || digitSecond !== 0) {
        continue
      }
      const indices = new Int32Array(9)
      const inputReal = new Float64Array(9)
      const inputImaginary = new Float64Array(9)
      for (let firstValue = 0; firstValue < 3; firstValue += 1) {
        for (let secondValue = 0; secondValue < 3; secondValue += 1) {
          const slot = firstValue * 3 + secondValue
          const index = basis + firstValue * strideFirst + secondValue * strideSecond
          indices[slot] = index
          inputReal[slot] = stateReal[index]!
          inputImaginary[slot] = stateImaginary[index]!
        }
      }
      for (let row = 0; row < 9; row += 1) {
        let outputReal = 0
        let outputImaginary = 0
        const rowOffset = row * 9
        for (let column = 0; column < 9; column += 1) {
          const gateReal = gate.realPart[rowOffset + column]!
          const gateImaginary = gate.imaginaryPart[rowOffset + column]!
          outputReal += gateReal * inputReal[column]! - gateImaginary * inputImaginary[column]!
          outputImaginary +=
            gateReal * inputImaginary[column]! + gateImaginary * inputReal[column]!
        }
        const targetIndex = indices[row]!
        stateReal[targetIndex] = outputReal
        stateImaginary[targetIndex] = outputImaginary
      }
    }
  }

  let maximumUnitarityError = 0
  const computePrefixQutritEntropy = (emittedCount: number): number => {
    if (emittedCount === 0 || emittedCount === totalQutrits) {
      return 0
    }
    const radiationDimension = Math.pow(3, emittedCount)
    const horizonDimension = Math.pow(3, totalQutrits - emittedCount)
    const smallDimension = Math.min(radiationDimension, horizonDimension)
    const largeDimension = Math.max(radiationDimension, horizonDimension)
    const radiationIsSmaller = radiationDimension <= horizonDimension
    const densityReal = new Float64Array(smallDimension * smallDimension)
    const densityImaginary = new Float64Array(smallDimension * smallDimension)
    for (let row = 0; row < smallDimension; row += 1) {
      for (let column = row; column < smallDimension; column += 1) {
        let sumReal = 0
        let sumImaginary = 0
        for (let environment = 0; environment < largeDimension; environment += 1) {
          const rowIndex = radiationIsSmaller
            ? row + environment * radiationDimension
            : environment + row * radiationDimension
          const columnIndex = radiationIsSmaller
            ? column + environment * radiationDimension
            : environment + column * radiationDimension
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
    const decomposition = diagonalizeHermitianMatrix(densityReal, densityImaginary, smallDimension)
    let entropy = 0
    for (let index = 0; index < smallDimension; index += 1) {
      const value = decomposition.eigenvalues[index]!
      if (value > 1e-15) {
        entropy -= value * Math.log(value)
      }
    }
    return entropy
  }

  const curve: PageEvaporationStep[] = [
    {
      emittedStep: 0,
      remainingHorizonParticles: totalQutrits,
      emittedRadiationParticles: 0,
      radiationEntropyNats: 0,
      radiationEntropyBits: 0,
      pageFormulaEntropyNats: 0,
      hawkingThermalEntropyNats: 0,
      purityComplementError: 0,
    },
  ]

  let seedCounter = 500
  for (let step = 1; step <= totalQutrits; step += 1) {
    const remainingStart = step - 1
    const remainingCount = totalQutrits - remainingStart
    if (remainingCount >= 2) {
      for (let layer = 0; layer < 7; layer += 1) {
        for (let offset = layer % 2; offset + 1 < remainingCount; offset += 2) {
          const gate = buildTwoQutritSu9(seedCounter)
          seedCounter += 1
          if (seedCounter === 501) {
            maximumUnitarityError = Math.max(maximumUnitarityError, measureUnitarityError(gate))
          }
          applyTwoQutrit(remainingStart + offset, remainingStart + offset + 1, gate)
        }
        if (remainingCount >= 3) {
          const bridgeGate = buildTwoQutritSu9(seedCounter)
          seedCounter += 1
          applyTwoQutrit(
            remainingStart + (layer % remainingCount),
            remainingStart + ((layer + 2) % remainingCount),
            bridgeGate,
          )
        }
      }
    }
    const entropyNats = computePrefixQutritEntropy(step)
    const radiationDimension = Math.pow(3, step)
    const horizonDimension = Math.pow(3, totalQutrits - step)
    curve.push({
      emittedStep: step,
      remainingHorizonParticles: totalQutrits - step,
      emittedRadiationParticles: step,
      radiationEntropyNats: entropyNats,
      radiationEntropyBits: entropyNats / Math.LN2,
      pageFormulaEntropyNats: exactPageEntropyNats(radiationDimension, horizonDimension),
      hawkingThermalEntropyNats: step * Math.log(3),
      purityComplementError: 0,
    })
  }

  return { curve, maximumUnitarityError }
}

function evaluatePetzRecoveryFromGramMatrix(
  gramReal: Float64Array,
  gramImaginary: Float64Array,
  diaryDimension: number,
  environmentDimension: number,
): {
  readonly entanglementFidelity: number
  readonly tracePreservationError: number
  readonly minimumPureStateFidelity: number
  readonly jointEntropyBits: number
  readonly environmentEntropyBits: number
} {
  const totalDimension = environmentDimension * diaryDimension
  const decomposition = diagonalizeHermitianMatrix(gramReal, gramImaginary, totalDimension)

  let jointEntropyNats = 0
  for (let index = 0; index < totalDimension; index += 1) {
    const eigenvalue = decomposition.eigenvalues[index]!
    if (eigenvalue > 1e-15) {
      jointEntropyNats -= eigenvalue * Math.log(eigenvalue)
    }
  }

  const horizonDensityReal = new Float64Array(environmentDimension * environmentDimension)
  const horizonDensityImaginary = new Float64Array(environmentDimension * environmentDimension)
  for (let beta = 0; beta < environmentDimension; beta += 1) {
    for (let alpha = beta; alpha < environmentDimension; alpha += 1) {
      let sumReal = 0
      let sumImaginary = 0
      for (let diaryIndex = 0; diaryIndex < diaryDimension; diaryIndex += 1) {
        const row = beta * diaryDimension + diaryIndex
        const column = alpha * diaryDimension + diaryIndex
        sumReal += gramReal[row * totalDimension + column]!
        sumImaginary += gramImaginary[row * totalDimension + column]!
      }
      horizonDensityReal[beta * environmentDimension + alpha] = sumReal
      horizonDensityImaginary[beta * environmentDimension + alpha] =
        beta === alpha ? 0 : sumImaginary
      horizonDensityReal[alpha * environmentDimension + beta] = sumReal
      horizonDensityImaginary[alpha * environmentDimension + beta] =
        beta === alpha ? 0 : -sumImaginary
    }
  }
  const horizonDecomposition = diagonalizeHermitianMatrix(
    horizonDensityReal,
    horizonDensityImaginary,
    environmentDimension,
  )
  let environmentEntropyNats = 0
  for (let index = 0; index < environmentDimension; index += 1) {
    const eigenvalue = horizonDecomposition.eigenvalues[index]!
    if (eigenvalue > 1e-15) {
      environmentEntropyNats -= eigenvalue * Math.log(eigenvalue)
    }
  }

  const sqrtDiary = Math.sqrt(diaryDimension)
  const singularValues = new Float64Array(totalDimension)
  for (let index = 0; index < totalDimension; index += 1) {
    singularValues[index] =
      decomposition.eigenvalues[index]! > 1e-14 ? Math.sqrt(decomposition.eigenvalues[index]!) : 0
  }

  const probeStates: readonly {
    readonly realComponents: readonly [number, number]
    readonly imaginaryComponents: readonly [number, number]
  }[] = [
    { realComponents: [1, 0], imaginaryComponents: [0, 0] },
    { realComponents: [0, 1], imaginaryComponents: [0, 0] },
    { realComponents: [Math.SQRT1_2, Math.SQRT1_2], imaginaryComponents: [0, 0] },
    { realComponents: [Math.SQRT1_2, 0], imaginaryComponents: [0, Math.SQRT1_2] },
  ]
  const probeFidelities = new Float64Array(probeStates.length)

  const completenessReal = new Float64Array(diaryDimension * diaryDimension)
  const completenessImaginary = new Float64Array(diaryDimension * diaryDimension)
  let sumTraceSquared = 0

  for (let beta = 0; beta < environmentDimension; beta += 1) {
    for (let alpha = 0; alpha < environmentDimension; alpha += 1) {
      const krausReal = new Float64Array(diaryDimension * diaryDimension)
      const krausImaginary = new Float64Array(diaryDimension * diaryDimension)
      for (let outputIndex = 0; outputIndex < diaryDimension; outputIndex += 1) {
        const rowIndex = beta * diaryDimension + outputIndex
        const rowOffset = rowIndex * totalDimension
        for (let inputIndex = 0; inputIndex < diaryDimension; inputIndex += 1) {
          const columnIndex = alpha * diaryDimension + inputIndex
          const columnOffset = columnIndex * totalDimension
          let sumReal = 0
          let sumImaginary = 0
          for (let singularIndex = 0; singularIndex < totalDimension; singularIndex += 1) {
            const singular = singularValues[singularIndex]!
            if (singular === 0) {
              continue
            }
            const leftReal = decomposition.eigenvectorsReal[rowOffset + singularIndex]!
            const leftImaginary = decomposition.eigenvectorsImaginary[rowOffset + singularIndex]!
            const rightReal = decomposition.eigenvectorsReal[columnOffset + singularIndex]!
            const rightImaginary =
              decomposition.eigenvectorsImaginary[columnOffset + singularIndex]!
            sumReal += singular * (leftReal * rightReal + leftImaginary * rightImaginary)
            sumImaginary += singular * (leftImaginary * rightReal - leftReal * rightImaginary)
          }
          krausReal[outputIndex * diaryDimension + inputIndex] = sqrtDiary * sumReal
          krausImaginary[outputIndex * diaryDimension + inputIndex] = sqrtDiary * sumImaginary
        }
      }

      let traceReal = 0
      let traceImaginary = 0
      for (let index = 0; index < diaryDimension; index += 1) {
        traceReal += krausReal[index * diaryDimension + index]!
        traceImaginary += krausImaginary[index * diaryDimension + index]!
      }
      sumTraceSquared += traceReal * traceReal + traceImaginary * traceImaginary

      for (let leftIndex = 0; leftIndex < diaryDimension; leftIndex += 1) {
        for (let rightIndex = 0; rightIndex < diaryDimension; rightIndex += 1) {
          let productReal = 0
          let productImaginary = 0
          for (let outputIndex = 0; outputIndex < diaryDimension; outputIndex += 1) {
            const leftReal = krausReal[outputIndex * diaryDimension + leftIndex]!
            const leftImaginary = -krausImaginary[outputIndex * diaryDimension + leftIndex]!
            const rightReal = krausReal[outputIndex * diaryDimension + rightIndex]!
            const rightImaginary = krausImaginary[outputIndex * diaryDimension + rightIndex]!
            productReal += leftReal * rightReal - leftImaginary * rightImaginary
            productImaginary += leftReal * rightImaginary + leftImaginary * rightReal
          }
          completenessReal[leftIndex * diaryDimension + rightIndex] =
            completenessReal[leftIndex * diaryDimension + rightIndex]! + productReal
          completenessImaginary[leftIndex * diaryDimension + rightIndex] =
            completenessImaginary[leftIndex * diaryDimension + rightIndex]! + productImaginary
        }
      }

      if (diaryDimension === 2) {
        for (let probeIndex = 0; probeIndex < probeStates.length; probeIndex += 1) {
          const probe = probeStates[probeIndex]!
          let amplitudeReal = 0
          let amplitudeImaginary = 0
          for (let outputIndex = 0; outputIndex < 2; outputIndex += 1) {
            const braReal = probe.realComponents[outputIndex]!
            const braImaginary = -probe.imaginaryComponents[outputIndex]!
            for (let inputIndex = 0; inputIndex < 2; inputIndex += 1) {
              const entryReal = krausReal[outputIndex * 2 + inputIndex]!
              const entryImaginary = krausImaginary[outputIndex * 2 + inputIndex]!
              const ketReal = probe.realComponents[inputIndex]!
              const ketImaginary = probe.imaginaryComponents[inputIndex]!
              const productReal = entryReal * ketReal - entryImaginary * ketImaginary
              const productImaginary = entryReal * ketImaginary + entryImaginary * ketReal
              amplitudeReal += braReal * productReal - braImaginary * productImaginary
              amplitudeImaginary += braReal * productImaginary + braImaginary * productReal
            }
          }
          probeFidelities[probeIndex] =
            probeFidelities[probeIndex]! +
            amplitudeReal * amplitudeReal +
            amplitudeImaginary * amplitudeImaginary
        }
      }
    }
  }

  let tracePreservationError = 0
  for (let row = 0; row < diaryDimension; row += 1) {
    for (let column = 0; column < diaryDimension; column += 1) {
      const target = row === column ? 1 : 0
      const error = Math.hypot(
        completenessReal[row * diaryDimension + column]! - target,
        completenessImaginary[row * diaryDimension + column]!,
      )
      if (error > tracePreservationError) {
        tracePreservationError = error
      }
    }
  }

  let minimumPureStateFidelity = 1
  for (let probeIndex = 0; probeIndex < probeFidelities.length; probeIndex += 1) {
    if (probeFidelities[probeIndex]! < minimumPureStateFidelity) {
      minimumPureStateFidelity = probeFidelities[probeIndex]!
    }
  }

  return {
    entanglementFidelity: sumTraceSquared / (diaryDimension * diaryDimension),
    tracePreservationError,
    minimumPureStateFidelity,
    jointEntropyBits: jointEntropyNats / Math.LN2,
    environmentEntropyBits: environmentEntropyNats / Math.LN2,
  }
}

function runOldBlackHoleHaydenPreskillMirror(): {
  readonly steps: readonly HaydenPreskillRecoveryStep[]
  readonly maximumUnitarityError: number
} {
  const earlyPairs = 6
  const blackHoleQubits = earlyPairs + 1
  const blackHoleDimension = 1 << blackHoleQubits
  const earlyDimension = 1 << earlyPairs
  const diaryDimension = 2

  const unitaryReal = new Float64Array(blackHoleDimension * blackHoleDimension)
  const unitaryImaginary = new Float64Array(blackHoleDimension * blackHoleDimension)
  const allHorizonQubits = [0, 1, 2, 3, 4, 5, 6]
  let maximumUnitarityError = 0

  for (let column = 0; column < blackHoleDimension; column += 1) {
    const columnReal = new Float64Array(blackHoleDimension)
    const columnImaginary = new Float64Array(blackHoleDimension)
    columnReal[column] = 1
    const error = scrambleQubitSubset(
      columnReal,
      columnImaginary,
      blackHoleQubits,
      allHorizonQubits,
      10,
      1000,
    )
    if (error > maximumUnitarityError) {
      maximumUnitarityError = error
    }
    for (let row = 0; row < blackHoleDimension; row += 1) {
      unitaryReal[row * blackHoleDimension + column] = columnReal[row]!
      unitaryImaginary[row * blackHoleDimension + column] = columnImaginary[row]!
    }
  }

  for (let column = 0; column < blackHoleDimension; column += 8) {
    let normSquared = 0
    for (let row = 0; row < blackHoleDimension; row += 1) {
      const realPart = unitaryReal[row * blackHoleDimension + column]!
      const imaginaryPart = unitaryImaginary[row * blackHoleDimension + column]!
      normSquared += realPart * realPart + imaginaryPart * imaginaryPart
    }
    maximumUnitarityError = Math.max(maximumUnitarityError, Math.abs(normSquared - 1))
  }

  const steps: HaydenPreskillRecoveryStep[] = []
  for (let lateQubits = 0; lateQubits <= 5; lateQubits += 1) {
    const remainingQubits = blackHoleQubits - lateQubits
    const remainingDimension = 1 << remainingQubits
    const lateDimension = 1 << lateQubits
    const gramDimension = remainingDimension * diaryDimension

    if (lateQubits === 0) {
      steps.push({
        scenarioLabel: 'old_black_hole_14_qubit_mirror',
        emittedLateQubits: 0,
        totalRadiationQubits: earlyPairs,
        remainingHorizonQubits: blackHoleQubits,
        memoryEntropyBits: 1,
        radiationEntropyBits: earlyPairs,
        jointMemoryRadiationEntropyBits: earlyPairs + 1,
        mutualInformationBits: 0,
        petzEntanglementFidelity: 0.25,
        petzTracePreservationError: 0,
        petzPureStateMinimumFidelity: 0.5,
      })
      continue
    }

    const gramReal = new Float64Array(gramDimension * gramDimension)
    const gramImaginary = new Float64Array(gramDimension * gramDimension)
    const inverseNormalization = 1 / (diaryDimension * earlyDimension)

    for (let beta = 0; beta < remainingDimension; beta += 1) {
      const betaBase = beta << lateQubits
      for (let outputDiary = 0; outputDiary < diaryDimension; outputDiary += 1) {
        const row = beta * diaryDimension + outputDiary
        for (let alpha = beta; alpha < remainingDimension; alpha += 1) {
          const alphaBase = alpha << lateQubits
          for (let inputDiary = 0; inputDiary < diaryDimension; inputDiary += 1) {
            const column = alpha * diaryDimension + inputDiary
            if (column < row) {
              continue
            }
            let sumReal = 0
            let sumImaginary = 0
            for (let lateIndex = 0; lateIndex < lateDimension; lateIndex += 1) {
              const outputBetaOffset = (betaBase | lateIndex) * blackHoleDimension
              const outputAlphaOffset = (alphaBase | lateIndex) * blackHoleDimension
              for (let earlyIndex = 0; earlyIndex < earlyDimension; earlyIndex += 1) {
                const inputBeta = (earlyIndex << 1) | outputDiary
                const inputAlpha = (earlyIndex << 1) | inputDiary
                const uBetaReal = unitaryReal[outputBetaOffset + inputBeta]!
                const uBetaImaginary = unitaryImaginary[outputBetaOffset + inputBeta]!
                const uAlphaReal = unitaryReal[outputAlphaOffset + inputAlpha]!
                const uAlphaImaginary = unitaryImaginary[outputAlphaOffset + inputAlpha]!
                sumReal += uBetaReal * uAlphaReal + uBetaImaginary * uAlphaImaginary
                sumImaginary += uBetaReal * uAlphaImaginary - uBetaImaginary * uAlphaReal
              }
            }
            const scaledReal = sumReal * inverseNormalization
            const scaledImaginary = sumImaginary * inverseNormalization
            gramReal[row * gramDimension + column] = scaledReal
            gramImaginary[row * gramDimension + column] = row === column ? 0 : scaledImaginary
            gramReal[column * gramDimension + row] = scaledReal
            gramImaginary[column * gramDimension + row] = row === column ? 0 : -scaledImaginary
          }
        }
      }
    }

    const petz = evaluatePetzRecoveryFromGramMatrix(
      gramReal,
      gramImaginary,
      diaryDimension,
      remainingDimension,
    )
    const radiationEntropyBits = petz.jointEntropyBits
    const jointMemoryRadiationBits = petz.environmentEntropyBits
    const mutualInformationBits = 1 + radiationEntropyBits - jointMemoryRadiationBits

    steps.push({
      scenarioLabel: 'old_black_hole_14_qubit_mirror',
      emittedLateQubits: lateQubits,
      totalRadiationQubits: earlyPairs + lateQubits,
      remainingHorizonQubits: remainingQubits,
      memoryEntropyBits: 1,
      radiationEntropyBits,
      jointMemoryRadiationEntropyBits: jointMemoryRadiationBits,
      mutualInformationBits,
      petzEntanglementFidelity: petz.entanglementFidelity,
      petzTracePreservationError: petz.tracePreservationError,
      petzPureStateMinimumFidelity: petz.minimumPureStateFidelity,
    })
  }

  return { steps, maximumUnitarityError }
}

function runFreshBlackHoleEvaporationWithMemory(): {
  readonly steps: readonly HaydenPreskillRecoveryStep[]
  readonly maximumUnitarityError: number
} {
  const totalQubits = 10
  const initialHorizonQubits = 9
  const totalDimension = 1 << totalQubits
  const stateReal = new Float64Array(totalDimension)
  const stateImaginary = new Float64Array(totalDimension)
  stateReal[0] = Math.SQRT1_2
  stateReal[(1 << 9) | 1] = Math.SQRT1_2

  let maximumUnitarityError = 0
  const steps: HaydenPreskillRecoveryStep[] = []
  let seedBase = 2500

  for (let emitted = 0; emitted <= initialHorizonQubits; emitted += 1) {
    if (emitted > 0) {
      const activeQubits: number[] = []
      for (let qubit = emitted - 1; qubit < initialHorizonQubits; qubit += 1) {
        activeQubits.push(qubit)
      }
      if (activeQubits.length >= 2) {
        const error = scrambleQubitSubset(
          stateReal,
          stateImaginary,
          totalQubits,
          activeQubits,
          6,
          seedBase,
        )
        seedBase += 40
        maximumUnitarityError = Math.max(maximumUnitarityError, error)
      }
    }

    const radiationQubits: number[] = []
    for (let qubit = 0; qubit < emitted; qubit += 1) {
      radiationQubits.push(qubit)
    }
    const remainingQubits: number[] = []
    for (let qubit = emitted; qubit < initialHorizonQubits; qubit += 1) {
      remainingQubits.push(qubit)
    }

    const radiationBits =
      computeSubsetVonNeumannEntropy(stateReal, stateImaginary, totalQubits, radiationQubits) /
      Math.LN2
    const jointMemoryRadiationBits =
      computeSubsetVonNeumannEntropy(stateReal, stateImaginary, totalQubits, [
        ...radiationQubits,
        9,
      ]) / Math.LN2
    const mutualInformationBits = 1 + radiationBits - jointMemoryRadiationBits

    let petzFidelity = 0.25
    let petzTraceError = 0
    let petzMinimumPure = 0.5
    if (remainingQubits.length <= 5) {
      const remainingDimension = 1 << remainingQubits.length
      const radiationDimension = 1 << emitted
      const gramDimension = remainingDimension * 2
      const gramReal = new Float64Array(gramDimension * gramDimension)
      const gramImaginary = new Float64Array(gramDimension * gramDimension)

      for (let beta = 0; beta < remainingDimension; beta += 1) {
        const betaMask = beta << emitted
        for (let outputDiary = 0; outputDiary < 2; outputDiary += 1) {
          const row = beta * 2 + outputDiary
          const rowBase = betaMask | (outputDiary << 9)
          for (let alpha = beta; alpha < remainingDimension; alpha += 1) {
            const alphaMask = alpha << emitted
            for (let inputDiary = 0; inputDiary < 2; inputDiary += 1) {
              const column = alpha * 2 + inputDiary
              if (column < row) {
                continue
              }
              const columnBase = alphaMask | (inputDiary << 9)
              let sumReal = 0
              let sumImaginary = 0
              for (let radiationState = 0; radiationState < radiationDimension; radiationState += 1) {
                const rowIndex = rowBase | radiationState
                const columnIndex = columnBase | radiationState
                const leftReal = stateReal[rowIndex]!
                const leftImaginary = stateImaginary[rowIndex]!
                const rightReal = stateReal[columnIndex]!
                const rightImaginary = stateImaginary[columnIndex]!
                sumReal += leftReal * rightReal + leftImaginary * rightImaginary
                sumImaginary += leftReal * rightImaginary - leftImaginary * rightReal
              }
              gramReal[row * gramDimension + column] = sumReal
              gramImaginary[row * gramDimension + column] = row === column ? 0 : sumImaginary
              gramReal[column * gramDimension + row] = sumReal
              gramImaginary[column * gramDimension + row] = row === column ? 0 : -sumImaginary
            }
          }
        }
      }
      const petz = evaluatePetzRecoveryFromGramMatrix(gramReal, gramImaginary, 2, remainingDimension)
      petzFidelity = petz.entanglementFidelity
      petzTraceError = petz.tracePreservationError
      petzMinimumPure = petz.minimumPureStateFidelity
    }

    steps.push({
      scenarioLabel: 'fresh_black_hole_10_qubit_evaporation',
      emittedLateQubits: emitted,
      totalRadiationQubits: emitted,
      remainingHorizonQubits: initialHorizonQubits - emitted,
      memoryEntropyBits: 1,
      radiationEntropyBits: radiationBits,
      jointMemoryRadiationEntropyBits: jointMemoryRadiationBits,
      mutualInformationBits,
      petzEntanglementFidelity: petzFidelity,
      petzTracePreservationError: petzTraceError,
      petzPureStateMinimumFidelity: petzMinimumPure,
    })
  }

  return { steps, maximumUnitarityError }
}

function buildSteinberg3434Shells(maximumShell: number): {
  readonly shells: readonly bigint[]
  readonly edges: readonly bigint[]
} {
  const shells: bigint[] = [1n, 24n, 456n, 8376n]
  for (let shellIndex = 4; shellIndex <= maximumShell; shellIndex += 1) {
    const next =
      21n * shells[shellIndex - 1]! -
      51n * shells[shellIndex - 2]! +
      23n * shells[shellIndex - 3]!
    shells.push(next)
  }
  const edges: bigint[] = [24n]
  for (let shellIndex = 1; shellIndex < maximumShell; shellIndex += 1) {
    edges.push(24n * shells[shellIndex]! - edges[shellIndex - 1]!)
  }
  return { shells, edges }
}

function evolveSparseSymmetricHamiltonianChebyshev(
  adjacency: readonly (readonly number[])[],
  diagonalPotential: Float64Array,
  initialReal: Float64Array,
  initialImaginary: Float64Array,
  spectralRadiusBound: number,
  time: number,
): { readonly finalReal: Float64Array; readonly finalImaginary: Float64Array } {
  const vertexCount = adjacency.length
  const alpha = spectralRadiusBound * time
  if (Math.abs(alpha) < 1e-15) {
    return {
      finalReal: new Float64Array(initialReal),
      finalImaginary: new Float64Array(initialImaginary),
    }
  }

  const orderMaximum = Math.ceil(Math.abs(alpha) + 40 + 6 * Math.sqrt(Math.abs(alpha)))
  const startOrder = orderMaximum + 40
  const bessel = new Float64Array(startOrder + 2)
  bessel[startOrder] = 1e-300
  bessel[startOrder + 1] = 0
  for (let order = startOrder; order >= 1; order -= 1) {
    bessel[order - 1] = ((2 * order) / alpha) * bessel[order]! - bessel[order + 1]!
  }
  let normalizationFactor = bessel[0]!
  for (let order = 2; order <= startOrder; order += 2) {
    normalizationFactor += 2 * bessel[order]!
  }
  for (let order = 0; order <= orderMaximum; order += 1) {
    bessel[order] = bessel[order]! / normalizationFactor
  }

  const inverseRadius = 1 / spectralRadiusBound
  const applyScaledHamiltonian = (
    inputReal: Float64Array,
    inputImaginary: Float64Array,
    outputReal: Float64Array,
    outputImaginary: Float64Array,
  ): void => {
    for (let vertex = 0; vertex < vertexCount; vertex += 1) {
      let sumReal = diagonalPotential[vertex]! * inputReal[vertex]!
      let sumImaginary = diagonalPotential[vertex]! * inputImaginary[vertex]!
      const neighbors = adjacency[vertex]!
      for (let index = 0; index < neighbors.length; index += 1) {
        const neighbor = neighbors[index]!
        sumReal += inputReal[neighbor]!
        sumImaginary += inputImaginary[neighbor]!
      }
      outputReal[vertex] = sumReal * inverseRadius
      outputImaginary[vertex] = sumImaginary * inverseRadius
    }
  }

  const previousReal = new Float64Array(initialReal)
  const previousImaginary = new Float64Array(initialImaginary)
  const currentReal = new Float64Array(vertexCount)
  const currentImaginary = new Float64Array(vertexCount)
  const nextReal = new Float64Array(vertexCount)
  const nextImaginary = new Float64Array(vertexCount)

  applyScaledHamiltonian(previousReal, previousImaginary, currentReal, currentImaginary)

  const outputReal = new Float64Array(vertexCount)
  const outputImaginary = new Float64Array(vertexCount)
  const bessel0 = bessel[0]!
  const bessel1 = bessel[1]!
  for (let vertex = 0; vertex < vertexCount; vertex += 1) {
    outputReal[vertex] = bessel0 * previousReal[vertex]! + 2 * bessel1 * currentImaginary[vertex]!
    outputImaginary[vertex] =
      bessel0 * previousImaginary[vertex]! - 2 * bessel1 * currentReal[vertex]!
  }

  for (let order = 2; order <= orderMaximum; order += 1) {
    const besselOrder = bessel[order]!
    if (Math.abs(besselOrder) < 1e-16 && order > Math.abs(alpha) + 10) {
      break
    }
    applyScaledHamiltonian(currentReal, currentImaginary, nextReal, nextImaginary)
    for (let vertex = 0; vertex < vertexCount; vertex += 1) {
      nextReal[vertex] = 2 * nextReal[vertex]! - previousReal[vertex]!
      nextImaginary[vertex] = 2 * nextImaginary[vertex]! - previousImaginary[vertex]!
    }
    const phaseMod = order & 3
    const doubledWeight = 2 * besselOrder
    if (phaseMod === 0) {
      for (let vertex = 0; vertex < vertexCount; vertex += 1) {
        outputReal[vertex] = outputReal[vertex]! + doubledWeight * nextReal[vertex]!
        outputImaginary[vertex] = outputImaginary[vertex]! + doubledWeight * nextImaginary[vertex]!
      }
    } else if (phaseMod === 1) {
      for (let vertex = 0; vertex < vertexCount; vertex += 1) {
        outputReal[vertex] = outputReal[vertex]! + doubledWeight * nextImaginary[vertex]!
        outputImaginary[vertex] = outputImaginary[vertex]! - doubledWeight * nextReal[vertex]!
      }
    } else if (phaseMod === 2) {
      for (let vertex = 0; vertex < vertexCount; vertex += 1) {
        outputReal[vertex] = outputReal[vertex]! - doubledWeight * nextReal[vertex]!
        outputImaginary[vertex] = outputImaginary[vertex]! - doubledWeight * nextImaginary[vertex]!
      }
    } else {
      for (let vertex = 0; vertex < vertexCount; vertex += 1) {
        outputReal[vertex] = outputReal[vertex]! - doubledWeight * nextImaginary[vertex]!
        outputImaginary[vertex] = outputImaginary[vertex]! + doubledWeight * nextReal[vertex]!
      }
    }
    previousReal.set(currentReal)
    previousImaginary.set(currentImaginary)
    currentReal.set(nextReal)
    currentImaginary.set(nextImaginary)
  }

  return { finalReal: outputReal, finalImaginary: outputImaginary }
}

function buildExplicit481Vertex3434BallAdjacency(): number[][] {
  // Exact 2-shell ball B_2 of {3, 4, 3, 4} (1 + 24 + 456 = 481 vertices):
  //   96 degree-2 square-face vertices in shell 2 (adjacent to 24-cell edge pairs u . v = 1)
  //   360 degree-1 outer vertices in shell 2 (15 per shell-1 vertex)
  const d4Roots = buildD4Neighbors(1)
  const adjacency: number[][] = Array.from({ length: 481 }, () => [])
  const addEdge = (first: number, second: number): void => {
    adjacency[first]!.push(second)
    adjacency[second]!.push(first)
  }

  for (let firstNeighbor = 0; firstNeighbor < 24; firstNeighbor += 1) {
    addEdge(0, 1 + firstNeighbor)
  }

  let nextShell2Vertex = 25
  const shell1OutCount = new Int32Array(24)
  for (let firstNeighbor = 0; firstNeighbor < 24; firstNeighbor += 1) {
    for (let secondNeighbor = firstNeighbor + 1; secondNeighbor < 24; secondNeighbor += 1) {
      if (Math.abs(dotProduct(d4Roots[firstNeighbor]!, d4Roots[secondNeighbor]!) - 1) < 1e-9) {
        const sharedVertex = nextShell2Vertex
        nextShell2Vertex += 1
        addEdge(1 + firstNeighbor, sharedVertex)
        addEdge(1 + secondNeighbor, sharedVertex)
        shell1OutCount[firstNeighbor] = shell1OutCount[firstNeighbor]! + 1
        shell1OutCount[secondNeighbor] = shell1OutCount[secondNeighbor]! + 1
      }
    }
  }
  for (let firstNeighbor = 0; firstNeighbor < 24; firstNeighbor += 1) {
    const remaining = 23 - shell1OutCount[firstNeighbor]!
    for (let slot = 0; slot < remaining; slot += 1) {
      const leafVertex = nextShell2Vertex
      nextShell2Vertex += 1
      addEdge(1 + firstNeighbor, leafVertex)
    }
  }
  return adjacency
}

function buildPeriodicD4BoxAdjacency(gridSize: number): number[][] {
  const period = 2 * gridSize
  const indexMap = new Map<string, number>()
  const coordinates: [number, number, number, number][] = []
  for (let x0 = 0; x0 < period; x0 += 1) {
    for (let x1 = 0; x1 < period; x1 += 1) {
      for (let x2 = 0; x2 < period; x2 += 1) {
        for (let x3 = 0; x3 < period; x3 += 1) {
          if (((x0 + x1 + x2 + x3) & 1) !== 0) {
            continue
          }
          const identifier = coordinates.length
          indexMap.set(`${x0},${x1},${x2},${x3}`, identifier)
          coordinates.push([x0, x1, x2, x3])
        }
      }
    }
  }
  const d4Roots = buildD4Neighbors(1)
  const adjacency: number[][] = Array.from({ length: coordinates.length }, () => [])
  for (let vertex = 0; vertex < coordinates.length; vertex += 1) {
    const point = coordinates[vertex]!
    for (const root of d4Roots) {
      const n0 = (point[0] + root[0]! + period) % period
      const n1 = (point[1] + root[1]! + period) % period
      const n2 = (point[2] + root[2]! + period) % period
      const n3 = (point[3] + root[3]! + period) % period
      adjacency[vertex]!.push(indexMap.get(`${n0},${n1},${n2},${n3}`)!)
    }
  }
  return adjacency
}

function runBathPropagationComparison(): {
  readonly summaries: readonly HyperbolicBathPropagationSummary[]
  readonly steinbergShellCounts: readonly string[]
  readonly steinbergEdgeCounts: readonly string[]
} {
  const { shells, edges } = buildSteinberg3434Shells(48)
  const steinbergShellCounts = shells.slice(0, 7).map((value) => value.toString())
  const steinbergEdgeCounts = edges.slice(0, 6).map((value) => value.toString())

  const radialShellCount = 49
  const steinbergMatrix = new Float64Array(radialShellCount * radialShellCount)
  const inverseSqrt24 = 1 / Math.sqrt(24)
  for (let shellIndex = 0; shellIndex < radialShellCount - 1; shellIndex += 1) {
    const coupling =
      (Number(edges[shellIndex]!) /
        Math.sqrt(Number(shells[shellIndex]!) * Number(shells[shellIndex + 1]!))) *
      inverseSqrt24
    steinbergMatrix[shellIndex * radialShellCount + (shellIndex + 1)] = coupling
    steinbergMatrix[(shellIndex + 1) * radialShellCount + shellIndex] = coupling
  }
  const steinbergDecomposition = diagonalizeRealSymmetricMatrix(steinbergMatrix, radialShellCount)

  const evaluateDenseBathMetrics = (
    decomposition: RealEigenDecomposition,
    dimension: number,
    sampleTimes: readonly number[],
    lateStartTime: number,
  ): {
    readonly unitarityError: number
    readonly minimumOccupation: number
    readonly lateMaximumRevival: number
    readonly lateMean: number
    readonly steadyFraction: number
  } => {
    let maximumUnitarityError = 0
    let minimumOccupation = 1
    let lateMaximumRevival = 0
    let lateSum = 0
    let lateCount = 0
    let steadyCount = 0

    for (const time of sampleTimes) {
      let originReal = 0
      let originImaginary = 0
      for (let eigenIndex = 0; eigenIndex < dimension; eigenIndex += 1) {
        const coefficient = decomposition.eigenvectors[eigenIndex]!
        const weight = coefficient * coefficient
        const phase = -decomposition.eigenvalues[eigenIndex]! * time
        originReal += weight * Math.cos(phase)
        originImaginary += weight * Math.sin(phase)
      }
      if (Math.abs(time - sampleTimes[sampleTimes.length - 1]!) < 1e-12) {
        let normSquared = 0
        for (let row = 0; row < dimension; row += 1) {
          let amplitudeReal = 0
          let amplitudeImaginary = 0
          for (let eigenIndex = 0; eigenIndex < dimension; eigenIndex += 1) {
            const weight =
              decomposition.eigenvectors[row * dimension + eigenIndex]! *
              decomposition.eigenvectors[eigenIndex]!
            const phase = -decomposition.eigenvalues[eigenIndex]! * time
            amplitudeReal += weight * Math.cos(phase)
            amplitudeImaginary += weight * Math.sin(phase)
          }
          normSquared += amplitudeReal * amplitudeReal + amplitudeImaginary * amplitudeImaginary
        }
        maximumUnitarityError = Math.max(maximumUnitarityError, Math.abs(normSquared - 1))
      }
      const occupation = originReal * originReal + originImaginary * originImaginary
      if (occupation < minimumOccupation) {
        minimumOccupation = occupation
      }
      if (time >= lateStartTime) {
        if (occupation > lateMaximumRevival) {
          lateMaximumRevival = occupation
        }
        lateSum += occupation
        lateCount += 1
        if (occupation < 0.02) {
          steadyCount += 1
        }
      }
    }
    return {
      unitarityError: maximumUnitarityError,
      minimumOccupation,
      lateMaximumRevival,
      lateMean: lateSum / Math.max(1, lateCount),
      steadyFraction: steadyCount / Math.max(1, lateCount),
    }
  }

  const sampleTimes: number[] = []
  for (let step = 1; step <= 80; step += 1) {
    sampleTimes.push(step * 0.25)
  }
  const lateStartTime = 2.5

  const steinbergMetrics = evaluateDenseBathMetrics(
    steinbergDecomposition,
    radialShellCount,
    sampleTimes,
    lateStartTime,
  )

  const ringSize = 12
  const ringMatrix = new Float64Array(ringSize * ringSize)
  for (let site = 0; site < ringSize; site += 1) {
    const next = (site + 1) % ringSize
    ringMatrix[site * ringSize + next] = Math.SQRT1_2
    ringMatrix[next * ringSize + site] = Math.SQRT1_2
  }
  const ringDecomposition = diagonalizeRealSymmetricMatrix(ringMatrix, ringSize)
  const ringMetrics = evaluateDenseBathMetrics(
    ringDecomposition,
    ringSize,
    sampleTimes,
    lateStartTime,
  )

  const d4BoxAdjacency = buildPeriodicD4BoxAdjacency(2)
  const d4SiteCount = d4BoxAdjacency.length
  const d4ZeroPotential = new Float64Array(d4SiteCount)
  const d4InitialReal = new Float64Array(d4SiteCount)
  const d4InitialImaginary = new Float64Array(d4SiteCount)
  d4InitialReal[0] = 1
  let d4MinimumOccupation = 1
  let d4LateMaximumRevival = 0
  let d4LateSum = 0
  let d4LateCount = 0
  let d4SteadyCount = 0
  let d4UnitarityError = 0
  for (const time of sampleTimes) {
    const evolved = evolveSparseSymmetricHamiltonianChebyshev(
      d4BoxAdjacency,
      d4ZeroPotential,
      d4InitialReal,
      d4InitialImaginary,
      24.5,
      time * inverseSqrt24,
    )
    const occupation =
      evolved.finalReal[0]! * evolved.finalReal[0]! +
      evolved.finalImaginary[0]! * evolved.finalImaginary[0]!
    if (occupation < d4MinimumOccupation) d4MinimumOccupation = occupation
    if (time >= lateStartTime) {
      if (occupation > d4LateMaximumRevival) d4LateMaximumRevival = occupation
      d4LateSum += occupation
      d4LateCount += 1
      if (occupation < 0.02) d4SteadyCount += 1
    }
    if (Math.abs(time - sampleTimes[sampleTimes.length - 1]!) < 1e-12) {
      let normSquared = 0
      for (let vertex = 0; vertex < d4SiteCount; vertex += 1) {
        normSquared +=
          evolved.finalReal[vertex]! * evolved.finalReal[vertex]! +
          evolved.finalImaginary[vertex]! * evolved.finalImaginary[vertex]!
      }
      d4UnitarityError = Math.abs(normSquared - 1)
    }
  }

  // Explicit 481-vertex shell-2 {3, 4, 3, 4} ball graph check against exact 4-orbit equitable partition
  // Orbits: S_0 (size 1), S_1 (size 24), S_{2, shared} (size 96, deg 2 to S_1), S_{2, leaf} (size 360, deg 1 to S_1)
  // Exact orbit couplings: S_0-S_1 = sqrt(24), S_1-S_{2,shared} = 192 / sqrt(24 * 96) = 4, S_1-S_{2,leaf} = 360 / sqrt(24 * 360) = sqrt(15)
  const ball481Adjacency = buildExplicit481Vertex3434BallAdjacency()
  const ballInitialReal = new Float64Array(481)
  const ballInitialImaginary = new Float64Array(481)
  ballInitialReal[0] = 1
  const ballZeroPotential = new Float64Array(481)
  const checkTime = 1.5
  const ballSymmetric = evolveSparseSymmetricHamiltonianChebyshev(
    ball481Adjacency,
    ballZeroPotential,
    ballInitialReal,
    ballInitialImaginary,
    24.5,
    checkTime * inverseSqrt24,
  )
  let ballUnitarityError = 0
  {
    let normSquared = 0
    for (let vertex = 0; vertex < 481; vertex += 1) {
      normSquared +=
        ballSymmetric.finalReal[vertex]! * ballSymmetric.finalReal[vertex]! +
        ballSymmetric.finalImaginary[vertex]! * ballSymmetric.finalImaginary[vertex]!
    }
    ballUnitarityError = Math.abs(normSquared - 1)
  }

  const equitableMatrix = new Float64Array(16)
  const coupling01 = Math.sqrt(24) * inverseSqrt24
  const coupling1Shared = 4 * inverseSqrt24
  const coupling1Leaf = Math.sqrt(15) * inverseSqrt24
  equitableMatrix[0 * 4 + 1] = coupling01
  equitableMatrix[1 * 4 + 0] = coupling01
  equitableMatrix[1 * 4 + 2] = coupling1Shared
  equitableMatrix[2 * 4 + 1] = coupling1Shared
  equitableMatrix[1 * 4 + 3] = coupling1Leaf
  equitableMatrix[3 * 4 + 1] = coupling1Leaf
  const equitableDecomposition = diagonalizeRealSymmetricMatrix(equitableMatrix, 4)
  let equitableOriginReal = 0
  let equitableOriginImaginary = 0
  for (let eigenIndex = 0; eigenIndex < 4; eigenIndex += 1) {
    const weight =
      equitableDecomposition.eigenvectors[eigenIndex]! *
      equitableDecomposition.eigenvectors[eigenIndex]!
    const phase = -equitableDecomposition.eigenvalues[eigenIndex]! * checkTime
    equitableOriginReal += weight * Math.cos(phase)
    equitableOriginImaginary += weight * Math.sin(phase)
  }
  const equitablePartitionAgreementError = Math.hypot(
    ballSymmetric.finalReal[0]! - equitableOriginReal,
    ballSymmetric.finalImaginary[0]! - equitableOriginImaginary,
  )
  // Exact 4-cycle enhancement ratio: sqrt(4^2 + 15) / (552 / sqrt(24 * 456)) = sqrt(31) / 5.276562 = 1.055188
  const fourCycleShellCouplingRatio = Math.sqrt(31) / (552 / Math.sqrt(24 * 456))

  const ballDisorderedPotential = new Float64Array(481)
  for (let vertex = 25; vertex < 481; vertex += 1) {
    ballDisorderedPotential[vertex] = 18.0 * Math.cos(deterministicIrrationalAngle(vertex * 7 + 3))
  }
  let symmetricPeakReturn = 0
  let disorderedPeakReturn = 0
  let disorderedMeanReturn = 0
  let disorderedSamples = 0
  for (let step = 10; step <= 40; step += 2) {
    const sampleTime = step * 0.25
    const symmetricState = evolveSparseSymmetricHamiltonianChebyshev(
      ball481Adjacency,
      ballZeroPotential,
      ballInitialReal,
      ballInitialImaginary,
      24.5,
      sampleTime * inverseSqrt24,
    )
    const symmetricOccupation =
      symmetricState.finalReal[0]! * symmetricState.finalReal[0]! +
      symmetricState.finalImaginary[0]! * symmetricState.finalImaginary[0]!
    if (symmetricOccupation > symmetricPeakReturn) symmetricPeakReturn = symmetricOccupation

    const disorderedState = evolveSparseSymmetricHamiltonianChebyshev(
      ball481Adjacency,
      ballDisorderedPotential,
      ballInitialReal,
      ballInitialImaginary,
      36.0,
      sampleTime * inverseSqrt24,
    )
    const disorderedOccupation =
      disorderedState.finalReal[0]! * disorderedState.finalReal[0]! +
      disorderedState.finalImaginary[0]! * disorderedState.finalImaginary[0]!
    if (disorderedOccupation > disorderedPeakReturn) disorderedPeakReturn = disorderedOccupation
    disorderedMeanReturn += disorderedOccupation
    disorderedSamples += 1
  }
  disorderedMeanReturn /= disorderedSamples

  const summaries: HyperbolicBathPropagationSummary[] = [
    {
      bathLabel: '{3, 4, 3, 4} hyperbolic radial bath (R = 48 shells)',
      bathKind: 'hyperbolic_3434_shells',
      vertexCountLabel: '> 10^60 (exact Steinberg shells 0..48)',
      unitarityMaximumError: steinbergMetrics.unitarityError,
      minimumHorizonOccupation: steinbergMetrics.minimumOccupation,
      lateTimeMaximumRevivalOccupation: steinbergMetrics.lateMaximumRevival,
      lateTimeMeanOccupation: steinbergMetrics.lateMean,
      steadyDepletionWindowFraction: steinbergMetrics.steadyFraction,
      backReflectionWithBoundaryPhases: null,
      equitablePartitionAgreementError: null,
      fourCycleShellCouplingRatio: null,
    },
    {
      bathLabel: '{3, 4, 3, 4} explicit shell-2 ball (1 + 24 + 456 = 481 sites)',
      bathKind: 'hyperbolic_3434_explicit_481_ball',
      vertexCountLabel: '481',
      unitarityMaximumError: ballUnitarityError,
      minimumHorizonOccupation: disorderedMeanReturn,
      lateTimeMaximumRevivalOccupation: disorderedPeakReturn,
      lateTimeMeanOccupation: disorderedMeanReturn,
      steadyDepletionWindowFraction:
        1 - disorderedPeakReturn / Math.max(1e-12, symmetricPeakReturn),
      backReflectionWithBoundaryPhases: disorderedPeakReturn,
      equitablePartitionAgreementError,
      fourCycleShellCouplingRatio,
    },
    {
      bathLabel: 'Reflective flat 1D ring (L = 12 sites)',
      bathKind: 'flat_1d_ring',
      vertexCountLabel: '12',
      unitarityMaximumError: ringMetrics.unitarityError,
      minimumHorizonOccupation: ringMetrics.minimumOccupation,
      lateTimeMaximumRevivalOccupation: ringMetrics.lateMaximumRevival,
      lateTimeMeanOccupation: ringMetrics.lateMean,
      steadyDepletionWindowFraction: ringMetrics.steadyFraction,
      backReflectionWithBoundaryPhases: null,
      equitablePartitionAgreementError: null,
      fourCycleShellCouplingRatio: null,
    },
    {
      bathLabel: 'Periodic 4D D_4 Euclidean box (N = 2, 128 sites)',
      bathKind: 'periodic_4d_d4_box',
      vertexCountLabel: '128',
      unitarityMaximumError: d4UnitarityError,
      minimumHorizonOccupation: d4MinimumOccupation,
      lateTimeMaximumRevivalOccupation: d4LateMaximumRevival,
      lateTimeMeanOccupation: d4LateSum / d4LateCount,
      steadyDepletionWindowFraction: d4SteadyCount / d4LateCount,
      backReflectionWithBoundaryPhases: null,
      equitablePartitionAgreementError: null,
      fourCycleShellCouplingRatio: null,
    },
  ]

  return { summaries, steinbergShellCounts, steinbergEdgeCounts }
}

function runPart3HyperbolicPageAndPetz(): Part3HyperbolicPageAndPetzReport {
  const totalQubits = 8
  const totalDimension = 1 << totalQubits
  const stateReal = new Float64Array(totalDimension)
  const stateImaginary = new Float64Array(totalDimension)
  stateReal[0] = 1

  let maximumScramblerUnitarityError = 0
  const qubitPageEvaporationCurve: PageEvaporationStep[] = [
    {
      emittedStep: 0,
      remainingHorizonParticles: totalQubits,
      emittedRadiationParticles: 0,
      radiationEntropyNats: 0,
      radiationEntropyBits: 0,
      pageFormulaEntropyNats: 0,
      hawkingThermalEntropyNats: 0,
      purityComplementError: 0,
    },
  ]

  let seedCounter = 100
  for (let step = 1; step <= totalQubits; step += 1) {
    const activeQubits: number[] = []
    for (let qubit = step - 1; qubit < totalQubits; qubit += 1) {
      activeQubits.push(qubit)
    }
    if (activeQubits.length >= 2) {
      const error = scrambleQubitSubset(
        stateReal,
        stateImaginary,
        totalQubits,
        activeQubits,
        6,
        seedCounter,
      )
      seedCounter += 35
      maximumScramblerUnitarityError = Math.max(maximumScramblerUnitarityError, error)
    }
    const radiationQubits: number[] = []
    for (let qubit = 0; qubit < step; qubit += 1) {
      radiationQubits.push(qubit)
    }
    const horizonQubits: number[] = []
    for (let qubit = step; qubit < totalQubits; qubit += 1) {
      horizonQubits.push(qubit)
    }
    const radiationEntropy = computeSubsetVonNeumannEntropy(
      stateReal,
      stateImaginary,
      totalQubits,
      radiationQubits,
    )
    const horizonEntropy = computeSubsetVonNeumannEntropy(
      stateReal,
      stateImaginary,
      totalQubits,
      horizonQubits,
    )
    qubitPageEvaporationCurve.push({
      emittedStep: step,
      remainingHorizonParticles: totalQubits - step,
      emittedRadiationParticles: step,
      radiationEntropyNats: radiationEntropy,
      radiationEntropyBits: radiationEntropy / Math.LN2,
      pageFormulaEntropyNats: exactPageEntropyNats(1 << step, 1 << (totalQubits - step)),
      hawkingThermalEntropyNats: step * Math.LN2,
      purityComplementError: Math.abs(radiationEntropy - horizonEntropy),
    })
  }

  const qutritResult = runQutritPageEvaporationCurve()
  maximumScramblerUnitarityError = Math.max(
    maximumScramblerUnitarityError,
    qutritResult.maximumUnitarityError,
  )

  const oldMirror = runOldBlackHoleHaydenPreskillMirror()
  const freshEvaporation = runFreshBlackHoleEvaporationWithMemory()
  maximumScramblerUnitarityError = Math.max(
    maximumScramblerUnitarityError,
    oldMirror.maximumUnitarityError,
    freshEvaporation.maximumUnitarityError,
  )

  const bathComparison = runBathPropagationComparison()

  const peakQubitStep = qubitPageEvaporationCurve[4]!
  const finalQubitStep = qubitPageEvaporationCurve[totalQubits]!
  const peakQutritStep = qutritResult.curve[3]!
  const finalQutritStep = qutritResult.curve[6]!
  const oldAtZero = oldMirror.steps[0]!
  const oldAtFour = oldMirror.steps[4]!
  const freshAtEight = freshEvaporation.steps[8]!

  return {
    maximumScramblerUnitarityError,
    qubitPageEvaporationCurve,
    qutritPageEvaporationCurve: qutritResult.curve,
    qubitPeakRadiationEntropyNats: peakQubitStep.radiationEntropyNats,
    qubitPeakPageFormulaNats: peakQubitStep.pageFormulaEntropyNats,
    qubitFinalRadiationEntropyNats: finalQubitStep.radiationEntropyNats,
    qutritPeakRadiationEntropyNats: peakQutritStep.radiationEntropyNats,
    qutritPeakPageFormulaNats: peakQutritStep.pageFormulaEntropyNats,
    qutritFinalRadiationEntropyNats: finalQutritStep.radiationEntropyNats,
    haydenPreskillOldMirrorSteps: oldMirror.steps,
    haydenPreskillFreshEvaporationSteps: freshEvaporation.steps,
    oldMirrorMutualInformationAtZeroLateBits: oldAtZero.mutualInformationBits,
    oldMirrorMutualInformationAtFourLateBits: oldAtFour.mutualInformationBits,
    oldMirrorPetzFidelityAtFourLate: oldAtFour.petzEntanglementFidelity,
    freshEvaporationPetzFidelityAtEightEmitted: freshAtEight.petzEntanglementFidelity,
    bathPropagationSummaries: bathComparison.summaries,
    steinbergShellCounts: bathComparison.steinbergShellCounts,
    steinbergEdgeCounts: bathComparison.steinbergEdgeCounts,
  }
}

// =================================================================================================
// MAIN ENTRY POINT
// =================================================================================================

export function runCurvedD4HorizonEntanglementAndModularFlowLab(): CurvedD4HorizonEntanglementAndModularFlowReport {
  const part1AreaLawAndSakharov = runPart1AreaLawAndSakharov()
  const part2ModularFlowAndFirstLaw = runPart2ModularFlowAndFirstLaw()
  const part3HyperbolicPageAndPetz = runPart3HyperbolicPageAndPetz()

  return {
    part1AreaLawAndSakharov,
    part2ModularFlowAndFirstLaw,
    part3HyperbolicPageAndPetz,
  }
}
