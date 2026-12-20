// =================================================================================================
// EXECUTABLE LABORATORY RUNNER: CURVED D_4 HORIZON ENTANGLEMENT AREA LAW, SAKHAROV 1 / (4 G_N),
// DISCRETE BISOGNANO-WICHMANN MODULAR FLOW, AND UNITARY PAGE / PETZ RECOVERY ON {3, 4, 3, 4}
// =================================================================================================
//
// Run directly:
//   npx tsx --no-warnings=ExperimentalWarning test/experiment/curved-d4-horizon-entanglement-area-and-modular-flow-lab.ts
// =================================================================================================

import { runCurvedD4HorizonEntanglementAndModularFlowLab } from '../../code/physics/curved-d4-horizon-entanglement-area-and-modular-flow-lab'

function assertCondition(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`FAIL: ${message}`)
  }
}

function main(): void {
  const startedMilliseconds = performance.now()
  const report = runCurvedD4HorizonEntanglementAndModularFlowLab()
  const elapsedSeconds = (performance.now() - startedMilliseconds) / 1000

  const part1 = report.part1AreaLawAndSakharov
  const part2 = report.part2ModularFlowAndFirstLaw
  const part3 = report.part3HyperbolicPageAndPetz

  console.log(
    '=================================================================================================',
  )
  console.log(
    'CURVED D_4 HORIZON ENTANGLEMENT AREA LAW, MODULAR FLOW, AND {3,4,3,4} UNITARY PAGE / PETZ LAB',
  )
  console.log(
    '=================================================================================================',
  )
  console.log(`Elapsed: ${elapsedSeconds.toFixed(2)} s`)
  console.log('')

  // --- PART 1 ---
  console.log('--- PART 1A: UNIT-COVOLUME LATTICE DISPERSIONS & BARE SAKHAROV 1 / (4 G_{N, ind}) ---')
  for (const summary of part1.dispersionSummaries) {
    console.log(
      `  ${summary.latticeName.padEnd(4)} (d=${summary.spatialDimension}, z=${String(summary.coordinationNumber).padStart(2)}): a=${summary.nearestNeighborLength.toFixed(4)}, quarticAniso=${summary.quarticIsotropyMaximumDeviation.toExponential(2)} | scalar I=${summary.scalarBarePropagatorIntegral.toFixed(5)}, 1/(4G)=${summary.scalarBareInverseFourG.toFixed(5)} | dirac I=${summary.diracBarePropagatorIntegral.toFixed(5)}, 1/(4G)=${summary.diracBareInverseFourG.toFixed(5)}`,
    )
  }
  console.log('')

  console.log('--- PART 1B: FLAT HORIZON CUTS (BARE UV VS REGULATOR-INDEPENDENT PAULI-VILLARS R_BH) ---')
  for (const row of part1.flatHorizonResults) {
    console.log(
      `  ${row.latticeName.padEnd(4)} | ${row.fieldType.padEnd(13)} | ${row.orientationLabel.padEnd(9)} | d_perp=${row.interplanarSpacing.toFixed(4)} | bare alpha=${row.bareAreaCoefficient.toFixed(5)}, R_BH^(bare)=${row.bareRatioBekensteinHawking.toFixed(4)} | PV(m0=${row.pauliVillarsMassScale.toFixed(2)}) alpha=${row.pauliVillarsAreaCoefficient.toExponential(4)}, inv4G_lat=${row.pauliVillarsLatticeInverseFourG.toExponential(4)}, R_BH^(PV)=${row.pauliVillarsRatioBekensteinHawking.toFixed(4)}, R_cont=${row.pauliVillarsContinuumRatio.toFixed(4)} | specErr=${row.maximumSpectralViolation.toExponential(1)}`,
    )
  }
  console.log('')

  console.log('--- PART 1B-2: PAULI-VILLARS MASS CONVERGENCE ON 3D D_3 [1,0,0] (R_BH^(PV) -> 1) ---')
  for (const row of part1.pauliVillarsMassConvergenceD3) {
    console.log(
      `  m_0 = ${row.massScale.toFixed(2)} | scalar R_BH^(PV) = ${row.scalarRatioBekensteinHawking.toFixed(4)} (vs cont ${row.scalarContinuumRatio.toFixed(4)}) | dirac R_BH^(PV) = ${row.diracRatioBekensteinHawking.toFixed(4)} (vs cont ${row.diracContinuumRatio.toFixed(4)})`,
    )
  }
  console.log('')

  console.log('--- PART 1B-3: DIRECTIONAL AREA-LAW ANISOTROPY (BARE UV VS PAULI-VILLARS) ---')
  for (const comparison of part1.directionalAnisotropyComparisons) {
    const hadamardText =
      comparison.d4HadamardSymmetryDifference !== null
        ? ` | D_4 Hadamard |[1,0,0,0]-[1,1,1,1]|=${comparison.d4HadamardSymmetryDifference.toExponential(2)}`
        : ''
    console.log(
      `  d=${comparison.spatialDimension} ${comparison.fieldType.padEnd(13)} (${comparison.rootLatticeName} vs ${comparison.cubicLatticeName}): bare(${comparison.cubicLatticeName}=${(100 * comparison.cubicBareRelativeAnisotropy).toFixed(2)}%, ${comparison.rootLatticeName}=${(100 * comparison.rootBareRelativeAnisotropy).toFixed(2)}%) | PV(${comparison.cubicLatticeName}=${(100 * comparison.cubicPauliVillarsRelativeAnisotropy).toFixed(3)}%, ${comparison.rootLatticeName}=${(100 * comparison.rootPauliVillarsRelativeAnisotropy).toFixed(3)}%, suppression=${comparison.pauliVillarsAnisotropySuppressionFactor.toFixed(2)}x)${hadamardText}`,
    )
  }
  console.log('')

  console.log('--- PART 1B-4: KABAT (1995) / SOLODUKHIN SPIN-SECTOR RATIO R_BH IN 3+1D ---')
  for (const sector of part1.kabatSpinSectorComparisons) {
    console.log(
      `  ${sector.sectorName.padEnd(35)} | S_bulk/S_0=${sector.physicalBulkEntropyCoefficientOverScalar.toFixed(1).padStart(4)} | S_contact/S_0=${sector.kabatContactCoefficientOverScalar.toFixed(1).padStart(5)} | S_tot/S_0=${sector.totalConicalEntropyCoefficientOverScalar.toFixed(1).padStart(5)} | (1/4G)/S_0=${sector.inducedInverseFourGCoefficientOverScalar.toFixed(1).padStart(5)} | R_BH=${sector.continuumRatioBekensteinHawking.toFixed(2)}`,
    )
  }
  console.log('')

  console.log('--- PART 1C: FINITE-PATCH FLAT VS CURVED SCHWARZSCHILD/RINDLER HORIZON CUTS ---')
  for (const summary of part1.curvedHorizonScalingSummaries) {
    console.log(
      `  ${summary.latticeName.padEnd(4)} | ${summary.backgroundType.padEnd(28)} | sphere Area R^2=${summary.sphericalAreaLinearFitRSquared.toFixed(4)} | Edge R^2=${summary.sphericalBoundaryEdgeLinearFitRSquared.toFixed(4)} | slope=${summary.sphericalFittedAreaSlope.toFixed(5)} | S/edge=${summary.meanEntropyPerBoundaryEdge.toFixed(5)} | shiftVsFlat=${(100 * summary.relativeShiftFromFlatAtReferenceRadius).toFixed(2)}%`,
    )
  }
  for (const point of part1.curvedHorizonPatchPoints) {
    if (point.geometryType === 'voronoi') {
      console.log(
        `    Voronoi ${point.latticeName.padEnd(4)} (${point.backgroundType.padEnd(28)}): sites=${String(point.subsystemSiteCount).padStart(3)}, edges=${String(point.boundaryEdgeCount).padStart(4)}, Area=${point.continuumBoundaryArea.toFixed(2)}, ProperArea=${point.properBoundaryArea.toFixed(2)}, meanN=${point.meanHorizonLapse.toFixed(3)}, S_EE=${point.entanglementEntropy.toFixed(4)}, S/Area=${point.entropyPerContinuumArea.toFixed(5)}, S/edge=${point.entropyPerBoundaryEdge.toFixed(5)}`,
      )
    }
  }
  console.log('')

  // --- PART 2 ---
  console.log('--- PART 2A: DISCRETE BISOGNANO-WICHMANN MODULAR HAMILTONIAN ON D_4 RINDLER WEDGES ---')
  for (const wedge of part2.wedgeSummaries) {
    console.log(
      `  ${wedge.wedgeLabel.padEnd(24)} (${wedge.fieldType.padEnd(13)}, ${wedge.backgroundType}): S=${wedge.entanglementEntropy.toFixed(4)}, minMargin=${wedge.minimumSpectralBoundaryMargin.toExponential(2)} | interiorSlopeRatio=${wedge.interiorMeanSlopeRatio.toFixed(4)} (R^2=${wedge.interiorSlopeLinearityRSquared.toFixed(4)}), nearHorizon=${wedge.nearHorizonSlopeRatio.toFixed(4)}, IR=${wedge.infraredBoundarySlopeRatio.toFixed(4)} | nonlocalFrob=${(100 * wedge.beyondNearestNonlocalFrobeniusWeight).toFixed(2)}%, fullBwErr=${(100 * wedge.fullBisognanoWichmannFrobeniusError).toFixed(2)}%`,
    )
    const rowSummary = wedge.profileRows
      .map(
        (row) =>
          `x=${row.coordinateDistance.toFixed(2)}:r=${(wedge.fieldType === 'real_scalar' ? row.localSlopeRatio : row.nearestBondSlopeRatio).toFixed(3)}`,
      )
      .join(' ')
    console.log(`    profile: ${rowSummary}`)
  }
  console.log('')

  console.log('--- PART 2B: EXACT QUANTUM FIRST LAW & KLEIN RELATIVE ENTROPY POSITIVITY ---')
  for (const point of part2.firstLawPoints) {
    console.log(
      `  ${point.wedgeLabel.padEnd(24)} | eps=${point.perturbationAmplitude.toExponential(0).padEnd(5)} | dS=${point.deltaEntanglementEntropy.toExponential(4)} | d<K>=${point.deltaModularExpectation.toExponential(4)} | |d<K>-dS|=${point.firstLawResidual.toExponential(2)} | S(rho||sig)=${point.kleinRelativeEntropy.toExponential(4)} | S/eps^2=${point.relativeEntropyOverAmplitudeSquared.toFixed(4)}`,
    )
  }
  console.log('')

  // --- PART 3 ---
  console.log('--- PART 3A: EXACT UNITARY PAGE TURNOVER (8-QUBIT & 6-QUTRIT BLACK HOLES) ---')
  console.log(
    `  Maximum local scrambler unitarity error ||U^dag U - I|| = ${part3.maximumScramblerUnitarityError.toExponential(2)}`,
  )
  console.log('  8-qubit black hole evaporation (d_BH = 256):')
  for (const step of part3.qubitPageEvaporationCurve) {
    console.log(
      `    t=${step.emittedStep}: |B|=${step.remainingHorizonParticles}, |R|=${step.emittedRadiationParticles} | S(R)=${step.radiationEntropyNats.toFixed(4)} nats (${step.radiationEntropyBits.toFixed(3)} bits) | S_Page=${step.pageFormulaEntropyNats.toFixed(4)} | S_Hawking=${step.hawkingThermalEntropyNats.toFixed(4)} | |S(R)-S(B)|=${step.purityComplementError.toExponential(1)}`,
    )
  }
  console.log('  6-qutrit black hole evaporation (d_BH = 729):')
  for (const step of part3.qutritPageEvaporationCurve) {
    console.log(
      `    t=${step.emittedStep}: |B|=${step.remainingHorizonParticles}, |R|=${step.emittedRadiationParticles} | S(R)=${step.radiationEntropyNats.toFixed(4)} nats | S_Page=${step.pageFormulaEntropyNats.toFixed(4)} | S_Hawking=${step.hawkingThermalEntropyNats.toFixed(4)}`,
    )
  }
  console.log('')

  console.log('--- PART 3B: HAYDEN-PRESKILL MIRRORING & EXACT PETZ RECOVERY CHANNEL ---')
  console.log('  Old black hole 14-qubit mirror (6 early Bell pairs + 1 diary + 1 memory):')
  for (const step of part3.haydenPreskillOldMirrorSteps) {
    console.log(
      `    k_late=${step.emittedLateQubits} (|R|=${step.totalRadiationQubits}, |B|=${step.remainingHorizonQubits}): S(R)=${step.radiationEntropyBits.toFixed(4)}, S(MR)=${step.jointMemoryRadiationEntropyBits.toFixed(4)}, I(M:R)=${step.mutualInformationBits.toFixed(4)} bits | F_Petz=${step.petzEntanglementFidelity.toFixed(6)}, minPureF=${step.petzPureStateMinimumFidelity.toFixed(6)}, cptpErr=${step.petzTracePreservationError.toExponential(1)}`,
    )
  }
  console.log('  Fresh 10-qubit black hole evaporation with early-infalling diary:')
  for (const step of part3.haydenPreskillFreshEvaporationSteps) {
    console.log(
      `    t=${step.emittedLateQubits} (|R|=${step.totalRadiationQubits}, |B|=${step.remainingHorizonQubits}): S(R)=${step.radiationEntropyBits.toFixed(4)}, S(MR)=${step.jointMemoryRadiationEntropyBits.toFixed(4)}, I(M:R)=${step.mutualInformationBits.toFixed(4)} bits | F_Petz=${step.petzEntanglementFidelity.toFixed(6)}, cptpErr=${step.petzTracePreservationError.toExponential(1)}`,
    )
  }
  console.log('')

  console.log('--- PART 3C: {3, 4, 3, 4} HYPERBOLIC BATH VS FLAT 1D RING & PERIODIC 4D D_4 BOX ---')
  console.log(`  Steinberg shells s_0..s_6: ${part3.steinbergShellCounts.join(', ')}`)
  console.log(`  Steinberg edges  e_0..e_5: ${part3.steinbergEdgeCounts.join(', ')}`)
  for (const bath of part3.bathPropagationSummaries) {
    const extraText =
      bath.equitablePartitionAgreementError !== null
        ? ` | equitableErr=${bath.equitablePartitionAgreementError.toExponential(2)}, loopRatio=${bath.fourCycleShellCouplingRatio!.toFixed(5)}, disorderedBackRefl=${bath.backReflectionWithBoundaryPhases!.toFixed(5)}`
        : ''
    console.log(
      `  ${bath.bathLabel.padEnd(56)} | unitErr=${bath.unitarityMaximumError.toExponential(1)} | lateMaxRevival=${bath.lateTimeMaximumRevivalOccupation.toFixed(5)} | lateMean=${bath.lateTimeMeanOccupation.toFixed(5)} | steadyDepl=${(100 * bath.steadyDepletionWindowFraction).toFixed(1)}%${extraText}`,
    )
  }
  console.log('')

  // ===============================================================================================
  // FAIL-CLOSED VERIFICATION ASSERTIONS
  // ===============================================================================================

  const d4Dispersion = part1.dispersionSummaries.find((entry) => entry.latticeName === 'D_4')!
  const z4Dispersion = part1.dispersionSummaries.find((entry) => entry.latticeName === 'Z^4')!
  const d3Dispersion = part1.dispersionSummaries.find((entry) => entry.latticeName === 'D_3')!
  const z3Dispersion = part1.dispersionSummaries.find((entry) => entry.latticeName === 'Z^3')!
  assertCondition(
    d4Dispersion.quarticIsotropyMaximumDeviation < 1e-14,
    `D_4 must be an exact spherical 5-design with zero quartic anisotropy, got ${d4Dispersion.quarticIsotropyMaximumDeviation}`,
  )
  assertCondition(
    z4Dispersion.quarticIsotropyMaximumDeviation > 0.3 &&
      z3Dispersion.quarticIsotropyMaximumDeviation > 0.3 &&
      d3Dispersion.quarticIsotropyMaximumDeviation > 0.1,
    `Z^4, Z^3, and D_3 must exhibit nonzero O(k^4) quartic anisotropy`,
  )

  for (const row of part1.flatHorizonResults) {
    assertCondition(
      row.maximumSpectralViolation < 1e-11,
      `Spectral bound violation on ${row.latticeName} ${row.fieldType} ${row.orientationLabel}: ${row.maximumSpectralViolation}`,
    )
    assertCondition(
      row.bareAreaCoefficient > 0 && row.pauliVillarsAreaCoefficient > 0,
      `Area coefficients must be strictly positive for ${row.latticeName} ${row.fieldType} ${row.orientationLabel}`,
    )
    assertCondition(
      row.bareRatioBekensteinHawking > 0.02 && row.bareRatioBekensteinHawking < 0.80,
      `Bare UV ratio outside expected lattice-regulator range for ${row.latticeName} ${row.fieldType}: ${row.bareRatioBekensteinHawking}`,
    )
    const lowerBoundPauliVillars = row.spatialDimension === 3 ? 0.78 : 0.50
    assertCondition(
      row.pauliVillarsRatioBekensteinHawking > lowerBoundPauliVillars &&
        row.pauliVillarsRatioBekensteinHawking < 1.25,
      `Pauli-Villars ratio deviated excessively from 1 for ${row.latticeName} ${row.fieldType} ${row.orientationLabel}: ${row.pauliVillarsRatioBekensteinHawking}`,
    )
  }

  const d3SmallestMass =
    part1.pauliVillarsMassConvergenceD3[part1.pauliVillarsMassConvergenceD3.length - 1]!
  assertCondition(
    Math.abs(d3SmallestMass.scalarContinuumRatio - 1) < 0.05 &&
      Math.abs(d3SmallestMass.scalarRatioBekensteinHawking - 1) < 0.12,
    `3D D_3 scalar R_BH^(PV) at m_0 = ${d3SmallestMass.massScale} must approach 1 cleanly, got lat=${d3SmallestMass.scalarRatioBekensteinHawking}, cont=${d3SmallestMass.scalarContinuumRatio}`,
  )
  assertCondition(
    Math.abs(d3SmallestMass.diracContinuumRatio - 1) < 0.10 &&
      Math.abs(d3SmallestMass.diracRatioBekensteinHawking - 1) < 0.12,
    `3D D_3 Dirac R_BH^(PV) at m_0 = ${d3SmallestMass.massScale} must approach 1 cleanly, got lat=${d3SmallestMass.diracRatioBekensteinHawking}, cont=${d3SmallestMass.diracContinuumRatio}`,
  )

  const d4ScalarAnisotropy = part1.directionalAnisotropyComparisons.find(
    (entry) => entry.spatialDimension === 4 && entry.fieldType === 'real_scalar',
  )!
  const d4DiracAnisotropy = part1.directionalAnisotropyComparisons.find(
    (entry) => entry.spatialDimension === 4 && entry.fieldType === 'dirac_fermion',
  )!
  assertCondition(
    d4ScalarAnisotropy.d4HadamardSymmetryDifference !== null &&
      d4ScalarAnisotropy.d4HadamardSymmetryDifference < 1e-11,
    `D_4 scalar Hadamard symmetry [1,0,0,0] = [1,1,1,1] failed: ${d4ScalarAnisotropy.d4HadamardSymmetryDifference}`,
  )
  assertCondition(
    d4DiracAnisotropy.d4HadamardSymmetryDifference !== null &&
      d4DiracAnisotropy.d4HadamardSymmetryDifference < 1e-10,
    `D_4 Dirac Hadamard symmetry [1,0,0,0] = [1,1,1,1] failed: ${d4DiracAnisotropy.d4HadamardSymmetryDifference}`,
  )
  assertCondition(
    d4ScalarAnisotropy.pauliVillarsAnisotropySuppressionFactor > 1.5,
    `D_4 must suppress 4D scalar PV directional anisotropy relative to Z^4, got ${d4ScalarAnisotropy.pauliVillarsAnisotropySuppressionFactor}`,
  )

  const maxwellPhysical = part1.kabatSpinSectorComparisons.find(
    (entry) => entry.sectorName === 'maxwell_vector_physical',
  )!
  const maxwellTotal = part1.kabatSpinSectorComparisons.find(
    (entry) => entry.sectorName === 'maxwell_vector_with_kabat_contact',
  )!
  assertCondition(
    Math.abs(maxwellPhysical.continuumRatioBekensteinHawking + 0.5) < 1e-14 &&
      Math.abs(maxwellTotal.continuumRatioBekensteinHawking - 1) < 1e-14,
    `Kabat spin-1 contact accounting mismatch`,
  )

  for (const point of part1.curvedHorizonPatchPoints) {
    assertCondition(
      point.maximumUncertaintyViolation < 1e-11,
      `Bosonic Heisenberg uncertainty violation on ${point.latticeName} ${point.backgroundType}: ${point.maximumUncertaintyViolation}`,
    )
    assertCondition(
      point.entanglementEntropy > 0 && point.boundaryEdgeCount > 0,
      `Finite-patch entropy and boundary edges must be positive on ${point.latticeName} ${point.geometryType}`,
    )
  }
  for (const summary of part1.curvedHorizonScalingSummaries) {
    assertCondition(
      summary.sphericalAreaLinearFitRSquared > 0.90 &&
        summary.sphericalBoundaryEdgeLinearFitRSquared > 0.92,
      `Spherical area/edge scaling R^2 too low for ${summary.latticeName} ${summary.backgroundType}: area=${summary.sphericalAreaLinearFitRSquared}, edge=${summary.sphericalBoundaryEdgeLinearFitRSquared}`,
    )
  }

  for (const wedge of part2.wedgeSummaries) {
    const minimumAllowedMargin = wedge.fieldType === 'real_scalar' ? 1e-15 : 1e-12
    assertCondition(
      wedge.minimumSpectralBoundaryMargin > minimumAllowedMargin,
      `Modular spectrum too close to precision floor on ${wedge.wedgeLabel}: ${wedge.minimumSpectralBoundaryMargin}`,
    )
    assertCondition(
      wedge.interiorSlopeLinearityRSquared > 0.98,
      `Bisognano-Wichmann interior linearity R^2 too low on ${wedge.wedgeLabel}: ${wedge.interiorSlopeLinearityRSquared}`,
    )
    assertCondition(
      wedge.interiorMeanSlopeRatio > 0.75 && wedge.interiorMeanSlopeRatio < 1.25,
      `Bisognano-Wichmann interior slope ratio out of range on ${wedge.wedgeLabel}: ${wedge.interiorMeanSlopeRatio}`,
    )
    assertCondition(
      wedge.beyondNearestNonlocalFrobeniusWeight > 0.005,
      `Discrete lattice non-locality must be honestly nonzero on ${wedge.wedgeLabel}`,
    )
  }
  assertCondition(
    part2.maximumSmallAmplitudeFirstLawResidual < 1e-10,
    `First law residual at eps = 1e-6 exceeded 1e-10: ${part2.maximumSmallAmplitudeFirstLawResidual}`,
  )
  assertCondition(
    part2.minimumFiniteAmplitudeRelativeEntropy > 0,
    `Klein relative entropy must be strictly positive for all finite perturbations, got ${part2.minimumFiniteAmplitudeRelativeEntropy}`,
  )
  for (const point of part2.firstLawPoints) {
    assertCondition(
      point.kleinRelativeEntropy >= -1e-14,
      `Relative entropy positivity violated for ${point.wedgeLabel} at eps=${point.perturbationAmplitude}: ${point.kleinRelativeEntropy}`,
    )
  }

  assertCondition(
    part3.maximumScramblerUnitarityError < 1e-14,
    `Local unitary scrambler violated ||U^dag U - I|| < 1e-14: ${part3.maximumScramblerUnitarityError}`,
  )
  assertCondition(
    part3.qubitPeakRadiationEntropyNats > 2.0 &&
      Math.abs(part3.qubitPeakRadiationEntropyNats - part3.qubitPeakPageFormulaNats) < 0.25 &&
      part3.qubitFinalRadiationEntropyNats < 1e-12,
    `8-qubit Page turnover failed: peak=${part3.qubitPeakRadiationEntropyNats}, page=${part3.qubitPeakPageFormulaNats}, final=${part3.qubitFinalRadiationEntropyNats}`,
  )
  assertCondition(
    part3.qutritPeakRadiationEntropyNats > 2.6 &&
      Math.abs(part3.qutritPeakRadiationEntropyNats - part3.qutritPeakPageFormulaNats) < 0.25 &&
      part3.qutritFinalRadiationEntropyNats < 1e-12,
    `6-qutrit Page turnover failed: peak=${part3.qutritPeakRadiationEntropyNats}, page=${part3.qutritPeakPageFormulaNats}, final=${part3.qutritFinalRadiationEntropyNats}`,
  )
  for (const step of part3.qubitPageEvaporationCurve) {
    assertCondition(
      step.purityComplementError < 1e-12,
      `Pure-state Schmidt identity S(R) = S(B) violated at t=${step.emittedStep}: ${step.purityComplementError}`,
    )
  }

  assertCondition(
    part3.oldMirrorMutualInformationAtZeroLateBits < 1e-12 &&
      part3.oldMirrorMutualInformationAtFourLateBits > 1.90 &&
      part3.oldMirrorPetzFidelityAtFourLate > 0.99,
    `14-qubit Hayden-Preskill Petz recovery failed: I(0)=${part3.oldMirrorMutualInformationAtZeroLateBits}, I(4)=${part3.oldMirrorMutualInformationAtFourLateBits}, F_Petz(4)=${part3.oldMirrorPetzFidelityAtFourLate}`,
  )
  assertCondition(
    part3.freshEvaporationPetzFidelityAtEightEmitted > 0.99,
    `10-qubit fresh black hole Petz recovery failed at t=8: ${part3.freshEvaporationPetzFidelityAtEightEmitted}`,
  )
  for (const step of [
    ...part3.haydenPreskillOldMirrorSteps,
    ...part3.haydenPreskillFreshEvaporationSteps,
  ]) {
    assertCondition(
      step.petzTracePreservationError < 1e-13,
      `Petz Kraus completeness error too large (${step.scenarioLabel}, k=${step.emittedLateQubits}): ${step.petzTracePreservationError}`,
    )
  }

  const steinbergBath = part3.bathPropagationSummaries.find(
    (entry) => entry.bathKind === 'hyperbolic_3434_shells',
  )!
  const ball481Bath = part3.bathPropagationSummaries.find(
    (entry) => entry.bathKind === 'hyperbolic_3434_explicit_481_ball',
  )!
  const ringBath = part3.bathPropagationSummaries.find(
    (entry) => entry.bathKind === 'flat_1d_ring',
  )!
  const d4BoxBath = part3.bathPropagationSummaries.find(
    (entry) => entry.bathKind === 'periodic_4d_d4_box',
  )!

  for (const bath of part3.bathPropagationSummaries) {
    assertCondition(
      bath.unitarityMaximumError < 1e-13,
      `Bath propagation unitarity error too large for ${bath.bathLabel}: ${bath.unitarityMaximumError}`,
    )
  }
  assertCondition(
    ball481Bath.equitablePartitionAgreementError !== null &&
      ball481Bath.equitablePartitionAgreementError < 1e-13,
    `Explicit 481-vertex {3,4,3,4} ball disagreed with exact 4-orbit equitable partition: ${ball481Bath.equitablePartitionAgreementError}`,
  )
  assertCondition(
    steinbergBath.lateTimeMaximumRevivalOccupation < 0.02 &&
      ringBath.lateTimeMaximumRevivalOccupation > 0.35 &&
      d4BoxBath.lateTimeMaximumRevivalOccupation > 0.15,
    `Hyperbolic bath revival suppression contrast failed: steinberg=${steinbergBath.lateTimeMaximumRevivalOccupation}, ring=${ringBath.lateTimeMaximumRevivalOccupation}, d4Box=${d4BoxBath.lateTimeMaximumRevivalOccupation}`,
  )
  assertCondition(
    ball481Bath.backReflectionWithBoundaryPhases !== null &&
      ball481Bath.steadyDepletionWindowFraction > 0.65,
    `481-vertex shell-2 tangential dephasing must strongly suppress coherent back-reflection, got ${ball481Bath.steadyDepletionWindowFraction}`,
  )

  console.log(
    '=================================================================================================',
  )
  console.log(
    'ALL CURVED D_4 HORIZON ENTANGLEMENT, MODULAR FLOW, & {3,4,3,4} PAGE/PETZ ASSERTIONS PASSED!',
  )
  console.log(
    '=================================================================================================',
  )
}

main()
