// =================================================================================================
// EXECUTABLE VERIFICATION SUITE: SO+(3, 1; Z) INTEGER LORENTZ BOOST RIGIDITY,
// INTERACTING D_4 TWO-BODY COVARIANCE, AND CONSTRUCTIVE 4D INTERACTING CAUSAL NET WITH S != 1
// =================================================================================================
//
// Run directly:
//   npx tsx --tsconfig tsconfig.json test/verify/integer-boost-rigidity-and-interacting-4d-causal-net-lab.ts
// =================================================================================================

import { runIntegerBoostRigidityAndInteracting4dCausalNetLab } from '../../code/physics/integer-boost-rigidity-and-interacting-4d-causal-net-lab'

let assertionCount = 0

function assertCondition(condition: boolean, message: string): void {
  assertionCount += 1
  if (!condition) {
    throw new Error(`FAIL [${assertionCount}]: ${message}`)
  }
}

function main(): void {
  const startedMilliseconds = performance.now()
  const report = runIntegerBoostRigidityAndInteracting4dCausalNetLab()
  const elapsedSeconds = (performance.now() - startedMilliseconds) / 1000

  const part1 = report.part1IntegerBoostRigidity
  const part2 = report.part2InteractingTwoBodyCovariance
  const part3 = report.part3Constructive4dCausalNet

  console.log(
    '=================================================================================================',
  )
  console.log(
    'SO+(3,1;Z) INTEGER BOOST RIGIDITY, INTERACTING D_4 TWO-BODY COVARIANCE, & 4D CAUSAL NET LAB',
  )
  console.log(
    '=================================================================================================',
  )
  console.log(`Elapsed: ${elapsedSeconds.toFixed(2)} s`)
  console.log('')

  // --- PART 1 ---
  console.log('--- PART 1A: EXACT BIGINT SO+(3, 1; Z) BOOSTS & SPATIAL OCTAHEDRAL GROUP W(B_3) ---')
  console.log(
    `  |W+(B_3)| = ${part1.properSpatialGroupOrder}, |W(B_3)| = ${part1.fullSpatialGroupOrder}, all preserve eta & D_{3,1} parity = ${part1.spatialGroupPreservesMetricAndParity}`,
  )
  for (const row of part1.boostVerifications) {
    console.log(
      `  ${row.boostLabel.padEnd(32)} | eta=${row.metricPreservedExact} | det=${row.determinantExact} | L00=${row.orthochronousEntryExact} | parity=${row.parityPreservedOnAllBasisVectors} | inverseZ=${row.inverseIsIntegerExact} | rapidity=${row.rapidity.toFixed(5)} | v/c=${row.boostSpeedOverC.toFixed(5)}`,
    )
  }
  console.log('  Exact Chebyshev trace proof of infinite order Tr(Lambda_1^n) = 2 + 2 T_n(3):')
  for (const traceRow of part1.boostPowerTraces) {
    console.log(
      `    n=${traceRow.exponent}: Tr(Lambda_1^n) = ${traceRow.matrixTraceExact.padStart(8)} | 2+2T_n(3) = ${traceRow.chebyshevFormulaExact.padStart(8)} | exact=${traceRow.exactMatch} | floatRelError=${traceRow.floatingRelativeError.toExponential(2)}`,
    )
  }
  console.log('')

  console.log('--- PART 1B: EXACT RATIONAL SYMMETRIC LORENTZ TENSOR INVARIANT DIMENSIONS ---')
  for (const row of part1.tensorRigidityRows) {
    console.log(
      `  rank ${row.tensorRank} (Sym dimension ${String(row.symmetricSpaceDimension).padStart(2)}) | W+(B_3)=${row.properSpatialOctahedralDimension} | W(B_3)=${row.fullSpatialOctahedralDimension} | W+(B_3)+L1=${row.properSpatialPlusOneBoostDimension} | W(B_3)+L1=${row.fullSpatialPlusOneBoostDimension} | W(B_3)+L1..3=${row.fullSpatialPlusThreeBoostsDimension} | exactEtaPower=${row.matchesExactMinkowskiMetricPower}`,
    )
  }
  console.log('')

  console.log('--- PART 1C: FINITE-STENCIL VS INFINITE-BOOST FOLIATION DICHOTOMY & BHS SHELL CENSUS ---')
  for (const row of part1.stencilBoostImages) {
    console.log(
      `  Lambda_1^${row.boostPower} on 24 nearest D_{3,1}: s^2 preserved ${row.preservedMinkowskiIntervalCount}/${row.totalNearestVectors} | ||v||_E^2 in [${row.minimumEuclideanNormSquared}, ${row.maximumEuclideanNormSquared}] | histogram: ${row.distinctEuclideanNormSquaredCounts}`,
    )
  }
  console.log('  Bombelli-Henson-Sorkin hyperboloid shell census on D_{3,1}:')
  for (const shell of part1.hyperboloidShellCensus) {
    console.log(
      `    s^2=${String(shell.minkowskiIntervalSquared).padStart(2)} (${shell.causalClass.padEnd(15)}) | N(L<=4)=${String(shell.countBoxCutoff4).padStart(4)}, N(L<=6)=${String(shell.countBoxCutoff6).padStart(5)}, N(L<=8)=${String(shell.countBoxCutoff8).padStart(5)}, N(L<=10)=${String(shell.countBoxCutoff10).padStart(6)} | Lambda_1 exact=${shell.lambda1PreservedExactCount}/${shell.innerBoxTestedCount}`,
    )
  }
  console.log('')

  // --- PART 2 ---
  console.log('--- PART 2A: INTERACTING TWO-BODY BOUND STATE & BINDING-ENERGY INERTIA ---')
  console.log(
    `  m=${part2.constituentMass.toFixed(3)}, E_bind=${part2.bindingEnergy.toFixed(3)}, M_bound=${part2.boundRestMass.toFixed(3)} vs 2m=${part2.unboundRestMass.toFixed(3)}, mu=${part2.formFactorScale.toFixed(3)} | S^3 11-design momentError=${part2.sphericalDesign4dMomentError.toExponential(2)}`,
  )
  console.log(
    `  Dense 64x64 matrix cross-check: residual=${part2.denseMatrixCrossCheckResidual.toExponential(2)}, boundStates=${part2.denseMatrixBoundStateCount}, scatteringStates=${part2.denseMatrixScatteringStateCount} | D_4 Hadamard maximum |[1,0,0,0]-[1,1,1,1]|=${part2.d4HadamardDirectionMaximumDifference.toExponential(2)}`,
  )
  for (const latticeName of ['D_4', 'Z^3'] as const) {
    console.log(`  Boost dispersion & Lorentz contraction on ${latticeName}:`)
    for (const point of part2.boostPoints.filter((entry) => entry.latticeName === latticeName)) {
      console.log(
        `    v/c=${point.targetVelocityOverC.toFixed(2)} (P=${point.totalMomentum.toFixed(4)}) | E=${point.boundEnergy.toFixed(5)} vs boundPred=${point.relativisticBoundPrediction.toFixed(5)} (error=${(100 * point.relativeErrorVsBoundPrediction).toFixed(3)}%) vs 2mPred=${point.unboundInertialPrediction.toFixed(5)} (error=${(100 * point.relativeErrorVsUnboundPrediction).toFixed(2)}%) | dx_parallel(ET)=${point.equalTimeContractionRatio.toFixed(4)}, dx_parallel(vertex)=${point.vertexContractionRatio.toFixed(4)} vs 1/gamma=${point.exactLorentzContraction.toFixed(4)} | dx_transverse=${point.transverseWidthRatio.toFixed(4)}`,
      )
    }
  }
  console.log('')

  console.log(
    '--- PART 2B: DIRECTIONAL SPEED ANISOTROPY & LATTICE-SPACING SCALING (D_4 O(a^4) VS Z^3 O(a^2)) ---',
  )
  for (const row of part2.anisotropyRows.filter(
    (entry) => entry.targetVelocityOverC === 0.4 || entry.targetVelocityOverC === 0.7,
  )) {
    console.log(
      `  ${row.latticeName.padEnd(3)} (${row.directionPairLabel.padEnd(20)}) v/c=${row.targetVelocityOverC.toFixed(2)} (P=${row.totalMomentum.toFixed(4)}) | c1=${row.firstDirectionSpeed.toFixed(6)}, c2=${row.secondDirectionSpeed.toFixed(6)} | |dc|=${row.absoluteSpeedAnisotropy.toExponential(3)}`,
    )
  }
  console.log('  Lattice-spacing refinement at fixed physical P=0.60 (a = 1.0 -> 0.5 -> 0.25):')
  for (const row of part2.spacingScalingRows) {
    console.log(
      `    ${row.latticeName.padEnd(3)} (${row.directionPairLabel.padEnd(20)}) | a=1.0: ${row.anisotropyAtSpacingOne.toExponential(3)} | a=0.5: ${row.anisotropyAtSpacingHalf.toExponential(3)} | a=0.25: ${row.anisotropyAtSpacingQuarter.toExponential(3)} | exponent=${row.fittedScalingExponent.toFixed(3)} | suppression vs Z^3=${row.suppressionOverZ3AtSpacingQuarter.toFixed(1)}x`,
    )
  }
  console.log('  Continuum two-body scattering phase shifts above threshold:')
  for (const row of part2.scatteringChecks) {
    console.log(
      `    ${row.latticeName.padEnd(3)} k=${row.relativeMomentum.toFixed(2)} (E_cm=${row.centerOfMassEnergy.toFixed(4)}) | delta_0=${row.phaseShiftRadians.toFixed(4)} rad | |S|-1=${row.sMatrixModulusError.toExponential(2)} | opticalResidual=${row.opticalTheoremResidual.toExponential(2)}`,
    )
  }
  console.log('')

  // --- PART 3 ---
  console.log('--- PART 3A: STRICT-LIGHTCONE MICROCAUSALITY ON 4D D_4 INTERACTING QCA ---')
  console.log(
    `  8-site 4D D_4 graph (Hilbert=${part3.qcaHilbertDimension}, diameter=${part3.qcaGraphDiameter}): ||U^dag U - I||=${part3.qcaUnitarityError.toExponential(2)} | maximumSpacelike=${part3.qcaMaximumSpacelikeCommutator.toExponential(2)} | minimumCausalDistanceMaximum=${part3.qcaMinimumCausalDistanceMaximumCommutator.toFixed(4)} | continuousTail(t=2,d=5)=${part3.continuousTimeSpacelikeTailAtDistance5.toExponential(3)}`,
  )
  for (const row of part3.microcausalityRows) {
    console.log(
      `    t=${row.evolutionStep}, d=${row.graphDistance} (${row.isSpacelike ? 'spacelike' : 'causal   '}, pairs=${String(row.pairCount).padStart(2)}) | QCA ||[A(t),B]||=${row.qcaMaximumCommutatorNorm.toExponential(2)} | Continuous ||[A(t),B]||=${row.continuousTimeMaximumCommutatorNorm.toExponential(2)}`,
    )
  }
  console.log('')

  console.log('--- PART 3B: DISCRETE HAAG-RUELLE S-MATRIX (S != 1), OPTICAL THEOREM & LUESCHER MATCH ---')
  console.log(
    `  95x95 P=0 ring QCA unitarityError=${part3.ringUnitarityError.toExponential(2)} | overlapCompletenessError=${part3.oddBondOverlapCompletenessError.toExponential(2)} | g=${part3.haagRuelleCoupling.toFixed(2)} | maximumOpticalResidual=${part3.maximumOpticalTheoremResidual.toExponential(2)} | maximumZeroCouplingPhase=${part3.maximumZeroCouplingPhaseShift.toExponential(2)} | maximumLuescherDifference=${part3.maximumLuescherPhaseDiscrepancy.toExponential(3)}`,
  )
  for (const row of part3.haagRuelleRows) {
    console.log(
      `    K=${row.crystalMomentum.toFixed(4)} | Omega=${row.twoParticleQuasiEnergy.toFixed(4)} | rho=${row.densityOfStates.toFixed(4)} | delta(g)=${row.phaseShiftInteracting.toFixed(5)} | delta(0)=${row.phaseShiftZeroCoupling.toExponential(1)} | |S-1|=${row.sMatrixDistanceFromIdentity.toFixed(4)} | |S|-1=${row.sMatrixModulusError.toExponential(1)} | opticalResidual=${row.opticalTheoremResidual.toExponential(1)}`,
    )
  }
  for (const row of part3.luescherComparisonRows) {
    console.log(
      `    Luescher level ${String(row.levelIndex).padStart(2)}: K=${row.extractedMomentum.toFixed(5)} | delta_ring=${row.finiteRingPhaseShift.toFixed(6)} vs delta_infinite=${row.infiniteVolumePhaseShift.toFixed(6)} | difference=${row.absolutePhaseDifference.toExponential(2)}`,
    )
  }
  console.log('')

  console.log('--- PART 3C: FINITE-DIAMOND TYPE I VS INFINITE-WEDGE TYPE III_1 ARAKI-WOODS SCALING ---')
  console.log(
    `  Self-consistent interacting D_4 phi^4 mass gap: m_0=${part3.selfConsistentBareMass.toFixed(3)} -> m_eff=${part3.selfConsistentInteractingMass.toFixed(5)} (residual=${part3.selfConsistentGapResidual.toExponential(2)})`,
  )
  for (const row of part3.rindlerWedgeRows) {
    console.log(
      `    W_L (L=${String(row.wedgeLength).padStart(2)}, |dW|=${String(row.boundaryModeCount).padStart(2)}): S_EE=${row.entanglementEntropy.toFixed(4)} (S/|dW|=${row.entropyPerBoundaryMode.toFixed(4)}) | e_minimum=${row.smallestSingleModeModularEnergy.toFixed(4)} | gap_minimum=${row.minimumModularSpectralGap.toExponential(2)} | AW maximumLogGap=${row.arakiWoodsMaximumLogGap.toFixed(4)} (fill=${(100 * row.arakiWoodsBinCoverageFraction).toFixed(1)}%) | III_lambda control maximumLogGap=${row.typeIIILambdaControlMaximumLogGap.toFixed(4)} (fill=${(100 * row.typeIIILambdaControlBinCoverage).toFixed(1)}%)`,
    )
  }
  console.log('  Exact non-Gaussian interacting many-body XXZ/Thirring wedges (Delta=0.65, m=0.05):')
  for (const row of part3.exactManyBodyRows) {
    console.log(
      `    L=${row.halfChainLength} (2L=${String(row.totalSiteCount).padStart(2)}, sector=${String(row.sectorDimension).padStart(3)}): E_0=${row.groundEnergy.toFixed(5)}, S_EE=${row.entanglementEntropy.toFixed(4)}, rank=${String(row.modularRankAboveThreshold).padStart(2)} | gap_minimum=${row.minimumModularLogGap.toFixed(4)} | AW maximumLogGap=${row.arakiWoodsMaximumLogGap.toFixed(4)} (fill=${(100 * row.arakiWoodsBinCoverageFraction).toFixed(1)}%)`,
    )
  }
  console.log('')

  console.log('--- PART 3D: 4D CONTINUUM RIEFFEL-WARPED BUCHHOLZ-LECHNER-SUMMERS BENCHMARK ---')
  console.log(
    `  Q antisymmetryError=${part3.rieffelAntisymmetryError.toExponential(1)} | minimumAdmissibilityMargin=${part3.rieffelAdmissibilityMinimumMargin.toFixed(5)} | wedgeCovarianceError=${part3.rieffelWedgeCovarianceMaximumError.toExponential(1)} | Fock [a_Q^dag,a_{-Q}^dag]=${part3.rieffelFockCreationCancellationError.toExponential(1)} | spacelikePJ=${part3.rieffelSpacelikePauliJordanMaximum.toExponential(1)} | timelikePJ=${part3.rieffelTimelikePauliJordanSample.toFixed(5)}`,
  )
  for (const row of part3.rieffelScatteringRows) {
    console.log(
      `    ${row.label.padEnd(20)} | p1.Qp2=${row.symplecticPairingValue.toFixed(5)} | |S-1|=${row.sMatrixDistanceFromIdentity.toFixed(5)} | |S|-1=${row.sMatrixModulusError.toExponential(1)} | boostInvarianceError=${row.boostInvarianceError.toExponential(1)}`,
    )
  }
  console.log('')

  // ===============================================================================================
  // FAIL-CLOSED VERIFICATION ASSERTIONS
  // ===============================================================================================

  // --- Part 1 Assertions ---
  assertCondition(
    part1.properSpatialGroupOrder === 24 && part1.fullSpatialGroupOrder === 48,
    `Spatial octahedral group orders must be 24 and 48, got ${part1.properSpatialGroupOrder} and ${part1.fullSpatialGroupOrder}`,
  )
  assertCondition(
    part1.spatialGroupPreservesMetricAndParity,
    'Every element of W(B_3) must preserve eta and D_{3,1} parity',
  )
  for (const row of part1.boostVerifications) {
    assertCondition(
      row.metricPreservedExact &&
        row.determinantExact === '1' &&
        row.orthochronousEntryExact === '3' &&
        row.parityPreservedOnAllBasisVectors &&
        row.inverseIsIntegerExact,
      `Exact SO+(3,1;Z) verification failed for ${row.boostLabel}`,
    )
    assertCondition(
      Math.abs(row.rapidity - Math.acosh(3)) < 1e-14 &&
        Math.abs(row.boostSpeedOverC - (2 * Math.sqrt(2)) / 3) < 1e-14,
      `Rapidity or boost speed mismatch for ${row.boostLabel}`,
    )
  }
  for (const traceRow of part1.boostPowerTraces) {
    assertCondition(
      traceRow.exactMatch && traceRow.floatingRelativeError < 1e-12,
      `Chebyshev trace identity failed at n=${traceRow.exponent}`,
    )
  }
  const expectedRigidities: Record<number, { space: number; spatialOnly: number; withBoost: number }> = {
    1: { space: 4, spatialOnly: 1, withBoost: 0 },
    2: { space: 10, spatialOnly: 2, withBoost: 1 },
    3: { space: 20, spatialOnly: 2, withBoost: 0 },
    4: { space: 35, spatialOnly: 4, withBoost: 1 },
    6: { space: 84, spatialOnly: 7, withBoost: 1 },
  }
  for (const row of part1.tensorRigidityRows) {
    const expected = expectedRigidities[row.tensorRank]!
    assertCondition(
      row.symmetricSpaceDimension === expected.space &&
        row.properSpatialOctahedralDimension === expected.spatialOnly &&
        row.fullSpatialOctahedralDimension === expected.spatialOnly &&
        row.properSpatialPlusOneBoostDimension === expected.withBoost &&
        row.fullSpatialPlusOneBoostDimension === expected.withBoost &&
        row.fullSpatialPlusThreeBoostsDimension === expected.withBoost &&
        row.matchesExactMinkowskiMetricPower,
      `Tensor rigidity mismatch at rank ${row.tensorRank}`,
    )
  }
  assertCondition(
    part1.stencilBoostImages[0]!.maximumEuclideanNormSquared === '2' &&
      BigInt(part1.stencilBoostImages[1]!.maximumEuclideanNormSquared) === 50n &&
      BigInt(part1.stencilBoostImages[2]!.maximumEuclideanNormSquared) > 1000n &&
      BigInt(part1.stencilBoostImages[3]!.maximumEuclideanNormSquared) > 40000n,
    'Finite-stencil Euclidean norm expansion under Lambda_1^k did not match expected exponential growth',
  )
  for (const row of part1.stencilBoostImages) {
    assertCondition(
      row.preservedMinkowskiIntervalCount === 24,
      `Minkowski interval preservation failed at Lambda_1^${row.boostPower}`,
    )
  }
  for (const shell of part1.hyperboloidShellCensus) {
    assertCondition(
      shell.countBoxCutoff10 > shell.countBoxCutoff8 &&
        shell.countBoxCutoff8 > shell.countBoxCutoff6 &&
        shell.countBoxCutoff6 > shell.countBoxCutoff4 &&
        shell.innerBoxTestedCount > 0 &&
        shell.lambda1PreservedExactCount === shell.innerBoxTestedCount,
      `Hyperboloid shell census or Lambda_1 closure failed for s^2=${shell.minkowskiIntervalSquared}`,
    )
  }

  // --- Part 2 Assertions ---
  assertCondition(
    part2.sphericalDesign4dMomentError < 1e-14,
    `4D W(F_4) 11-design spherical moment error too large: ${part2.sphericalDesign4dMomentError}`,
  )
  assertCondition(
    part2.denseMatrixCrossCheckResidual < 1e-12 &&
      part2.denseMatrixBoundStateCount === 1 &&
      part2.denseMatrixScatteringStateCount === 63,
    `Dense matrix bound-state cross-check failed: residual=${part2.denseMatrixCrossCheckResidual}, bound=${part2.denseMatrixBoundStateCount}`,
  )
  assertCondition(
    part2.d4HadamardDirectionMaximumDifference < 1e-12,
    `D_4 Hadamard directional equivalence [1,0,0,0]=[1,1,1,1] failed: ${part2.d4HadamardDirectionMaximumDifference}`,
  )
  for (const point of part2.boostPoints.filter((entry) => entry.latticeName === 'D_4')) {
    assertCondition(
      point.relativeErrorVsBoundPrediction < 0.025,
      `D_4 bound-state dispersion deviated too far from sqrt(M_bound^2 + P^2) at v/c=${point.targetVelocityOverC}: ${point.relativeErrorVsBoundPrediction}`,
    )
    if (point.targetVelocityOverC > 0) {
      assertCondition(
        point.relativeErrorVsBoundPrediction < 0.45 * point.relativeErrorVsUnboundPrediction,
        `D_4 bound-state inertia must strongly favor M_bound over 2m at v/c=${point.targetVelocityOverC}`,
      )
      assertCondition(
        Math.abs(point.equalTimeContractionRatio - point.exactLorentzContraction) < 0.03 &&
          Math.abs(point.vertexContractionRatio - point.exactLorentzContraction) < 0.08 &&
          Math.abs(point.transverseWidthRatio - 1) < 0.15,
        `D_4 Lorentz contraction check failed at v/c=${point.targetVelocityOverC}: equalTime=${point.equalTimeContractionRatio}, vertex=${point.vertexContractionRatio}, exact=${point.exactLorentzContraction}, transverse=${point.transverseWidthRatio}`,
      )
    }
  }
  const d4Scaling = part2.spacingScalingRows.find((entry) => entry.latticeName === 'D_4')!
  const z3Scaling = part2.spacingScalingRows.find((entry) => entry.latticeName === 'Z^3')!
  const z4Scaling = part2.spacingScalingRows.find((entry) => entry.latticeName === 'Z^4')!
  assertCondition(
    d4Scaling.fittedScalingExponent > 3.7 &&
      z3Scaling.fittedScalingExponent > 1.8 &&
      z3Scaling.fittedScalingExponent < 2.2 &&
      z4Scaling.fittedScalingExponent > 1.8 &&
      z4Scaling.fittedScalingExponent < 2.2 &&
      d4Scaling.suppressionOverZ3AtSpacingQuarter > 50,
    `Lattice-spacing anisotropy scaling check failed: D_4 exponent=${d4Scaling.fittedScalingExponent}, Z^3 exponent=${z3Scaling.fittedScalingExponent}, suppression=${d4Scaling.suppressionOverZ3AtSpacingQuarter}`,
  )
  for (const scatterRow of part2.scatteringChecks) {
    assertCondition(
      scatterRow.sMatrixModulusError < 1e-13 &&
        scatterRow.opticalTheoremResidual < 1e-12 &&
        scatterRow.phaseShiftRadians > 0.04,
      `Continuum 2-body scattering check failed on ${scatterRow.latticeName} k=${scatterRow.relativeMomentum}`,
    )
  }

  // --- Part 3 Assertions ---
  assertCondition(
    part3.qcaUnitarityError < 1e-14 &&
      part3.qcaGraphDiameter === 5 &&
      part3.qcaMaximumSpacelikeCommutator < 1e-15 &&
      part3.qcaMinimumCausalDistanceMaximumCommutator > 0.5 &&
      part3.continuousTimeSpacelikeTailAtDistance5 > 0.05,
    `Part 3A strict-lightcone microcausality failed: unitarity=${part3.qcaUnitarityError}, maximumSpacelike=${part3.qcaMaximumSpacelikeCommutator}, minimumCausal=${part3.qcaMinimumCausalDistanceMaximumCommutator}, continuousTail=${part3.continuousTimeSpacelikeTailAtDistance5}`,
  )
  assertCondition(
    part3.ringUnitarityError < 1e-14 &&
      part3.oddBondOverlapCompletenessError < 1e-12 &&
      part3.maximumOpticalTheoremResidual < 1e-12 &&
      part3.maximumZeroCouplingPhaseShift < 1e-14 &&
      part3.maximumLuescherPhaseDiscrepancy < 1e-10,
    `Part 3B discrete Haag-Ruelle scattering or Luescher verification failed: ringUnitarity=${part3.ringUnitarityError}, completeness=${part3.oddBondOverlapCompletenessError}, optical=${part3.maximumOpticalTheoremResidual}, zeroCoupling=${part3.maximumZeroCouplingPhaseShift}, luescher=${part3.maximumLuescherPhaseDiscrepancy}`,
  )
  for (const row of part3.haagRuelleRows) {
    assertCondition(
      row.sMatrixModulusError < 1e-13 &&
        row.sMatrixDistanceFromIdentity > 0.05 &&
        Math.abs(row.phaseShiftInteracting) > 0.02,
      `Part 3B S-matrix nontriviality or unitarity failed at K=${row.crystalMomentum}`,
    )
  }
  assertCondition(
    part3.selfConsistentInteractingMass > part3.selfConsistentBareMass + 0.05 &&
      part3.selfConsistentGapResidual < 1e-12,
    'Self-consistent interacting mass gap check failed',
  )
  const firstWedge = part3.rindlerWedgeRows[0]!
  const lastWedge = part3.rindlerWedgeRows[part3.rindlerWedgeRows.length - 1]!
  assertCondition(
    firstWedge.entanglementEntropy > 0 &&
      Number.isFinite(lastWedge.entanglementEntropy) &&
      lastWedge.entanglementEntropy > 5 * firstWedge.entanglementEntropy &&
      lastWedge.minimumModularSpectralGap < 0.05 * firstWedge.minimumModularSpectralGap &&
      lastWedge.arakiWoodsMaximumLogGap < 0.15 &&
      lastWedge.arakiWoodsBinCoverageFraction > 0.85 &&
      lastWedge.typeIIILambdaControlMaximumLogGap > 0.65 &&
      lastWedge.typeIIILambdaControlBinCoverage < 0.15,
    `Part 3C Araki-Woods Type III_1 scaling check failed: L=32 maximumLogGap=${lastWedge.arakiWoodsMaximumLogGap}, fill=${lastWedge.arakiWoodsBinCoverageFraction}, controlGap=${lastWedge.typeIIILambdaControlMaximumLogGap}`,
  )
  const firstManyBody = part3.exactManyBodyRows[0]!
  const lastManyBody = part3.exactManyBodyRows[part3.exactManyBodyRows.length - 1]!
  assertCondition(
    lastManyBody.entanglementEntropy > 0 &&
      lastManyBody.arakiWoodsMaximumLogGap < firstManyBody.arakiWoodsMaximumLogGap &&
      lastManyBody.arakiWoodsBinCoverageFraction > firstManyBody.arakiWoodsBinCoverageFraction,
    'Part 3C exact many-body XXZ/Thirring scaling check failed',
  )
  assertCondition(
    part3.rieffelAntisymmetryError < 1e-15 &&
      part3.rieffelAdmissibilityMinimumMargin > 0.1 &&
      part3.rieffelWedgeCovarianceMaximumError < 1e-14 &&
      part3.rieffelFockCreationCancellationError < 1e-14 &&
      part3.rieffelSpacelikePauliJordanMaximum === 0 &&
      part3.rieffelTimelikePauliJordanSample > 1e-3,
    'Part 3D Rieffel-warped BLS benchmark check failed',
  )
  for (const row of part3.rieffelScatteringRows) {
    assertCondition(
      row.sMatrixModulusError < 1e-14 &&
        row.sMatrixDistanceFromIdentity > 0.2 &&
        row.boostInvarianceError < 1e-13,
      `Part 3D Rieffel-warped scattering check failed for ${row.label}`,
    )
  }
  assertCondition(
    elapsedSeconds < 15,
    `Runtime budget exceeded: ${elapsedSeconds.toFixed(2)} s >= 15 s`,
  )

  console.log(
    '=================================================================================================',
  )
  console.log(
    `ALL ${assertionCount} INTEGER BOOST RIGIDITY, D_4 TWO-BODY COVARIANCE, & 4D CAUSAL NET ASSERTIONS PASSED!`,
  )
  console.log(
    '=================================================================================================',
  )
}

main()

export {}
