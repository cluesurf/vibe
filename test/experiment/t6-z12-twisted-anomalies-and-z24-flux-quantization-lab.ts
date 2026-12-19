// =================================================================================================
// TEST SUITE: T^6 / Z_{12}-I TWISTED ANOMALIES & Z/24 BULK FLUX-QUANTIZATION LABORATORY
// =================================================================================================
// Run:
//   npx tsx --no-warnings=ExperimentalWarning test/experiment/t6-z12-twisted-anomalies-and-z24-flux-quantization-lab.ts
// =================================================================================================

import {
  formatRational,
  isZeroRational,
  runT6Z12TwistedAnomaliesAndZ24FluxQuantizationLab,
  type Z12IHeteroticModelAudit,
} from '../../code/physics/t6-z12-twisted-anomalies-and-z24-flux-quantization-lab'

let passedCount = 0
let failedCount = 0

function assertCondition(condition: boolean, label: string, detail = ''): void {
  if (condition) {
    passedCount += 1
  } else {
    failedCount += 1
    console.error(`FAIL: ${label}${detail ? ` (${detail})` : ''}`)
  }
}

function printHeteroticModelSummary(model: Z12IHeteroticModelAudit): void {
  const greenSchwarz = model.greenSchwarzAudit
  const anomalyStatus = greenSchwarz.hasAnomalousU1
    ? `U(1)_A: Tr(Q_A)=${formatRational(greenSchwarz.traceAnomalousGravitational)}, C_GS=${formatRational(greenSchwarz.commonGreenSchwarzConstant)}, exact=${greenSchwarz.allGreenSchwarzRatiosMatchExactly}`
    : `anomaly-free (all U(1) traces = 0, exact=${greenSchwarz.allGreenSchwarzRatiosMatchExactly})`
  console.log(
    `  ${model.modelName}\n` +
      `    Gauge: ${model.survivingGaugeLabel} | modInv=${model.modularInvariancePassed} (12*d=${formatRational(model.twelveTimesLevelMismatch)}) | CPT=${model.cptConjugacyExactAcrossAllSectors} | intMult=${model.allMultiplicitiesExactNonNegativeIntegers} | phases=${model.allLevelMatchingPhasesExact}\n` +
      `    Matter: ${model.total27Count} x 27 + ${model.total27BarCount} x 27bar (net=${model.netE6Generations}) + ${model.totalE6SingletStates} E_6-singlet states (total left states=${model.totalLeftChiralStates})\n` +
      `    A_2 cubic: untwisted(T_8^3=${formatRational(model.untwistedQ8CubedScaledBy2Sqrt3)}, T_3^2 T_8=${formatRational(model.untwistedQ3SquaredQ8ScaledBy2Sqrt3)}), twisted(${formatRational(model.twistedQ8CubedScaledBy2Sqrt3)}, ${formatRational(model.twistedQ3SquaredQ8ScaledBy2Sqrt3)}), total(${formatRational(model.totalQ8CubedScaledBy2Sqrt3)}, ${formatRational(model.totalQ3SquaredQ8ScaledBy2Sqrt3)})\n` +
      `    Green-Schwarz: ${anomalyStatus}`,
  )
  if (greenSchwarz.hasAnomalousU1) {
    const nonAbelianSummary = greenSchwarz.ratioNonAbelianFactors
      .map((entry) => `${entry.factorLabel}:${formatRational(entry.ratioOverFactorLevel)}`)
      .join(', ')
    const nonAnomalousSummary = greenSchwarz.ratioNonAnomalousU1s
      .map((entry) => `${entry.generatorName}:${formatRational(entry.ratioOverNonAnomalousLevel)}`)
      .join(', ')
    console.log(
      `      GS ratios: grav/24=${formatRational(greenSchwarz.ratioGravitationalOver24)}, cubic/(3 k_A)=${formatRational(greenSchwarz.ratioCubicOverThreeKA)}, nonAbelian=[${nonAbelianSummary}], nonAnomalousU1=[${nonAnomalousSummary}]`,
    )
    console.log(
      `      Non-anomalous zeros: grav=${greenSchwarz.allNonAnomalousGravitationalTracesZero}, nonAbelian=${greenSchwarz.allNonAnomalousNonAbelianTracesZero}, cubic=${greenSchwarz.allNonAnomalousPureAndMixedCubicTracesZero}`,
    )
  }
}

const startedAt = Date.now()
const report = runT6Z12TwistedAnomaliesAndZ24FluxQuantizationLab()
const elapsedMilliseconds = Date.now() - startedAt

// =================================================================================================
// PART 1: T^6 / Z_{12}-I TWISTED-SECTOR SPECTRUM AND GREEN-SCHWARZ ANOMALY CANCELLATION
// =================================================================================================
console.log('=================================================================================================')
console.log('PART 1: T^6 / Z_{12}-I TWISTED-SECTOR SPECTRUM AND GREEN-SCHWARZ ANOMALY CANCELLATION')
console.log('=================================================================================================')

const orbifoldReport = report.twistedOrbifoldAudit
const levelMatch = orbifoldReport.levelMatchingAudit
console.log(
  `Level matching: 12 v^2 = ${formatRational(levelMatch.twelveTimesTwistSquared)}, 12 V^2 = ${formatRational(levelMatch.twelveTimesCanonicalShiftSquared)}, 12(V^2 - v^2) = ${formatRational(levelMatch.twelveTimesShiftDifferenceLevelMatch)}`,
)
console.log(
  `V - V_standard = (${levelMatch.shiftDifferenceVector.join(', ')}) in E_8 = ${levelMatch.shiftDifferenceIsInE8Lattice}`,
)

for (const lattice of [orbifoldReport.latticeE6, orbifoldReport.latticeF4TimesA2]) {
  console.log(`\nLattice: ${lattice.latticeLabel}`)
  console.log(
    `  order 12 = ${lattice.orderTwelveVerified} | charPoly = [${lattice.characteristicPolynomialCoefficients.join(', ')}] | matches Phi_12*Phi_3 = ${lattice.matchesPhi12TimesPhi3}`,
  )
  console.log(`  Fixed component counts k=0..11: [${lattice.fixedComponentCounts.join(', ')}]`)
  for (const sectorK of [1, 2, 3, 4, 6]) {
    console.log(
      `    chi_tilde(k=${sectorK}, l=0..11) = [${lattice.fixedTraceTable[sectorK]!.join(', ')}]`,
    )
  }
}

console.log('\nStandard embedding models (V\' = 0):')
printHeteroticModelSummary(orbifoldReport.standardEmbeddingE6CanonicalShift)
printHeteroticModelSummary(orbifoldReport.standardEmbeddingF4TimesA2)
console.log(
  `  V vs V_standard spectrum bit-for-bit identical: ${orbifoldReport.canonicalAndStandardEmbeddingSpectraIdentical}`,
)

console.log('\nSector-by-sector breakdown on E_6 standard embedding:')
for (const row of orbifoldReport.standardEmbeddingE6CanonicalShift.sectorBreakdown) {
  console.log(
    `  k=${String(row.sectorK).padStart(2)} | dc=${String(row.deltaCOver48).padStart(2)}/48 | fix=${String(row.fixedComponentCount).padStart(2)} | 27=${String(row.count27).padStart(2)} | 27bar=${String(row.count27Bar).padStart(2)} | singlets=${String(row.countE6SingletStates).padStart(4)} | T_8^3=${formatRational(row.sectorQ8CubedScaled).padStart(8)} | T_3^2 T_8=${formatRational(row.sectorQ3SquaredQ8Scaled).padStart(8)}`,
  )
}

console.log('\nNon-standard modular-invariant hidden-sector shifts V\' != 0 on E_6 lattice:')
for (const model of orbifoldReport.hiddenShiftModelsOnE6) {
  printHeteroticModelSummary(model)
}

console.log('\nNon-standard modular-invariant hidden-sector shifts V\' != 0 on F_4 x A_2 lattice:')
for (const model of orbifoldReport.hiddenShiftModelsOnF4TimesA2) {
  printHeteroticModelSummary(model)
}

console.log(
  `\nSummary Part 1: achievable net E_6 generations = [${orbifoldReport.achievableNetE6GenerationsInScan.join(', ')}] | exact 3x27+0x27bar models = ${orbifoldReport.exactThreeGenerationMirrorFreeModelCount} | anomalous U(1)_A models verified = ${orbifoldReport.anomalousU1ModelsVerifiedCount} | all models exact GS pass = ${orbifoldReport.allScannedModelsPassGreenSchwarzExactly}`,
)

// =================================================================================================
// PART 2: MICROSCOPIC FLUX-QUANTIZATION ORIGIN OF THE 15 Z/24 BULK LOCALIZATION INTEGERS
// =================================================================================================
console.log('\n=================================================================================================')
console.log('PART 2: MICROSCOPIC FLUX-QUANTIZATION ORIGIN OF THE 15 Z/24 BULK LOCALIZATION INTEGERS')
console.log('=================================================================================================')

const fluxReport = report.bulkFluxQuantizationAudit
console.log(
  `Benchmark reproduction check: Model A chi2=${fluxReport.benchmarkReproductionCheck.modelAChi2.toFixed(2)} (chi2/DoF=${fluxReport.benchmarkReproductionCheck.modelAChi2PerDof.toFixed(2)}), Model B1 chi2=${fluxReport.benchmarkReproductionCheck.modelB1Chi2.toFixed(2)} (chi2/DoF=${fluxReport.benchmarkReproductionCheck.modelB1Chi2PerDof.toFixed(2)}), matches=${fluxReport.benchmarkReproductionCheck.matchesCanonicalBenchmarkWithinTolerance}`,
)
console.log(
  `5x3 Benchmark SVD: raw=[${fluxReport.svdAndChargeStructure.singularValues.map((value) => value.toFixed(3)).join(', ')}], centered=[${fluxReport.svdAndChargeStructure.centeredSingularValues.map((value) => value.toFixed(3)).join(', ')}] | rank1=${(fluxReport.svdAndChargeStructure.rankOneCenteredVarianceFraction * 100).toFixed(1)}%, rank2=${(fluxReport.svdAndChargeStructure.rankTwoCenteredVarianceFraction * 100).toFixed(1)}%`,
)
console.log(
  `SU(5) 10 vs 5bar generation drop: mean drop(10) = ${fluxReport.svdAndChargeStructure.meanDropSu5TenRepresentations.toFixed(2)} vs mean drop(5bar) = ${fluxReport.svdAndChargeStructure.meanDropSu5FiveBarRepresentations.toFixed(2)} | Cartan identities = ${fluxReport.svdAndChargeStructure.gaugeCartanLinearIdentitiesVerified}`,
)
console.log(
  `Abelian Spin(10) Georgi-Jarlskog syzygy Q+d = L+e exact: ${fluxReport.svdAndChargeStructure.abeliansSpin10GeorgiJarlskogSyzygyExact} | benchmark (n_Q+n_d)-(n_L+n_e) = [${fluxReport.svdAndChargeStructure.benchmarkDownMinusLeptonIntegerSumByGeneration.join(', ')}] | target (m_d/m_e, m_s/m_mu, m_b/m_tau) = [${fluxReport.svdAndChargeStructure.targetDownOverLeptonMassRatioByGeneration.map((value) => value.toFixed(3)).join(', ')}]`,
)

console.log('\nRegression of the 15 benchmark integers onto structured flux laws:')
for (const row of fluxReport.benchmarkRegressionLaws) {
  console.log(
    `  ${row.lawCode.padEnd(32)} | k=${row.fluxParameterCount} | cont L2=${row.continuousLeastSquaresL2.toFixed(3)} L_inf=${row.continuousLeastSquaresLInfinity.toFixed(3)} R^2=${row.continuousLeastSquaresRSquared.toFixed(4)} | int L2=${row.integerLatticeL2Residual.toFixed(3)} L_inf=${row.integerLatticeLInfinityResidual} | rounded p=7 chi2=${row.roundedProjectionChi2P7.toFixed(2)} (${row.roundedProjectionWithin3SigmaP7}/18 <=3s)`,
  )
}

console.log('\nDirect structured flux-law search through exact 18-observable PDG RGE + 2T (tau = omega):')
for (const result of fluxReport.directFluxLawSearchResults) {
  const localizations = result.generatedLocalizations
  console.log(
    `  ${result.lawCode.padEnd(34)} | nFlux=${String(result.fluxIntegerCount).padStart(2)} (${result.parameterCompressionRatioVs15.toFixed(2)}x) | p=6 chi2=${result.modelP6Report.chi2Total.toFixed(2).padStart(8)} (chi2/DoF=${result.modelP6Report.chi2PerDof.toFixed(2).padStart(6)}, ${String(result.modelP6Report.observablesWithin3SigmaCount).padStart(2)}/18) | p=7 chi2=${result.modelP7Report.chi2Total.toFixed(2).padStart(8)} (chi2/DoF=${result.modelP7Report.chi2PerDof.toFixed(2).padStart(6)}, ${String(result.modelP7Report.observablesWithin3SigmaCount).padStart(2)}/18, max=${result.modelP7Report.maximumAbsolutePull.toFixed(2)}s)`,
  )
  console.log(
    `    flux=${JSON.stringify(result.optimalFluxIntegers)} | Q=[${localizations.integersQ.join(',')}] u=[${localizations.integersU.join(',')}] d=[${localizations.integersD.join(',')}] L=[${localizations.integersL.join(',')}] e=[${localizations.integersE.join(',')}] | distBench=(L2=${result.l2DistanceFromBenchmark15.toFixed(2)}, Linf=${result.lInfinityDistanceFromBenchmark15})`,
  )
}

console.log('\nGrid denominator resolution audit at Delta D = 34 (k L = 32.7224):')
for (const row of fluxReport.z24GridResolutionAudit) {
  console.log(
    `  Z/${String(row.denominatorN).padEnd(2)} | step=${row.singleStepFactorExpKLOverN.toFixed(3).padStart(6)}x | eps=${row.singleStepInverseEpsilon.toFixed(4)} | halfStep=${row.halfStepRoundingMismatchPercent.toFixed(1).padStart(4)}% | eps/V_us=${row.cabibboRatioEpsilonOverVus.toFixed(3)} | ${row.topologicalOriginNote}`,
  )
}

// =================================================================================================
// ASSERTIONS
// =================================================================================================
assertCondition(
  levelMatch.canonicalShiftSatisfiesModularInvarianceWithZeroHiddenShift &&
    levelMatch.shiftDifferenceIsInE8Lattice &&
    formatRational(levelMatch.twelveTimesShiftDifferenceLevelMatch) === '28',
  'Canonical T^6/Z_{12}-I shift V satisfies exact modular invariance 12(V^2 - v^2) = 28 = 0 mod 2 and V - V_standard in E_8',
)
assertCondition(
  orbifoldReport.latticeE6.orderTwelveVerified &&
    orbifoldReport.latticeE6.matchesPhi12TimesPhi3 &&
    orbifoldReport.latticeF4TimesA2.orderTwelveVerified &&
    orbifoldReport.latticeF4TimesA2.matchesPhi12TimesPhi3,
  'Both GL(6, Z) Coxeter matrices have exact order 12 and characteristic polynomial Phi_12(x) Phi_3(x) = x^6 + x^5 - x^3 + x + 1',
)
assertCondition(
  orbifoldReport.standardEmbeddingE6CanonicalShift.total27Count === 25 &&
    orbifoldReport.standardEmbeddingE6CanonicalShift.total27BarCount === 1 &&
    orbifoldReport.standardEmbeddingF4TimesA2.total27Count === 29 &&
    orbifoldReport.standardEmbeddingF4TimesA2.total27BarCount === 5,
  'Standard embedding recovers exact Hodge pairs (25, 1) on E_6 and (29, 5) on F_4 x A_2',
)
assertCondition(
  orbifoldReport.canonicalAndStandardEmbeddingSpectraIdentical,
  'Canonical shift V and standard embedding V_standard produce bit-for-bit identical spectra',
)
assertCondition(
  formatRational(orbifoldReport.standardEmbeddingE6CanonicalShift.untwistedQ8CubedScaledBy2Sqrt3) === '-162' &&
    formatRational(orbifoldReport.standardEmbeddingE6CanonicalShift.twistedQ8CubedScaledBy2Sqrt3) === '162' &&
    isZeroRational(orbifoldReport.standardEmbeddingE6CanonicalShift.totalQ8CubedScaledBy2Sqrt3) &&
    formatRational(orbifoldReport.standardEmbeddingE6CanonicalShift.untwistedQ3SquaredQ8ScaledBy2Sqrt3) === '54' &&
    formatRational(orbifoldReport.standardEmbeddingE6CanonicalShift.twistedQ3SquaredQ8ScaledBy2Sqrt3) === '-54' &&
    isZeroRational(orbifoldReport.standardEmbeddingE6CanonicalShift.totalQ3SquaredQ8ScaledBy2Sqrt3),
  'Twisted sectors cancel untwisted T_8^3 = -162 and T_3^2 T_8 = +54 to exact zero in standard embedding',
)
assertCondition(
  orbifoldReport.allScannedModelsPassGreenSchwarzExactly &&
    orbifoldReport.anomalousU1ModelsVerifiedCount >= 4 &&
    orbifoldReport.exactThreeGenerationMirrorFreeModelCount >= 6,
  'All 26 modular-invariant models pass CPT, integer multiplicities, and exact Green-Schwarz universality, including exact 3x27+0x27bar completions',
)
assertCondition(
  fluxReport.benchmarkReproductionCheck.matchesCanonicalBenchmarkWithinTolerance,
  'Local 18-observable RGE + 2T evaluator reproduces canonical Model A (70.61) and Model B1 (51.08)',
)
assertCondition(
  fluxReport.svdAndChargeStructure.gaugeCartanLinearIdentitiesVerified &&
    fluxReport.svdAndChargeStructure.abeliansSpin10GeorgiJarlskogSyzygyExact,
  'Exact Spin(10) Cartan identities and Abelian Georgi-Jarlskog syzygy Q+d = L+e verified',
)
assertCondition(
  fluxReport.directFluxLawSearchResults.every(
    (result) => result.modelP7Report.chi2Total <= result.modelP6Report.chi2Total + 1e-6,
  ),
  'Warm-started p = 7 (split a_d != a_e) never exceeds p = 6 (a_d = a_e) chi^2 across all flux laws',
)
const fluxAdditive5 = fluxReport.directFluxLawSearchResults[0]!
const fluxCoupledAbelian6 = fluxReport.directFluxLawSearchResults[1]!
const fluxSeparable7 = fluxReport.directFluxLawSearchResults[2]!
const fluxMaximalAbelian9 = fluxReport.directFluxLawSearchResults[3]!
const fluxPatiSalamGJ6 = fluxReport.directFluxLawSearchResults[4]!
assertCondition(
  fluxPatiSalamGJ6.modelP7Report.chi2Total < fluxMaximalAbelian9.modelP7Report.chi2Total &&
    fluxPatiSalamGJ6.modelP7Report.chi2Total < fluxCoupledAbelian6.modelP7Report.chi2Total &&
    fluxPatiSalamGJ6.modelP7Report.chi2Total < fluxSeparable7.modelP7Report.chi2Total &&
    fluxPatiSalamGJ6.modelP7Report.chi2Total < fluxAdditive5.modelP7Report.chi2Total,
  '6-integer Pati-Salam Georgi-Jarlskog flux law beats 5-int, 6-int, 7-int separable, and 9-int maximal Abelian laws on chi^2_18',
)
const regressionSeparable7 = fluxReport.benchmarkRegressionLaws[1]!
const regressionA2PatiSalam8 = fluxReport.benchmarkRegressionLaws[7]!
assertCondition(
  regressionSeparable7.continuousLeastSquaresRSquared < 0.75 &&
    regressionA2PatiSalam8.continuousLeastSquaresRSquared > 0.975 &&
    regressionA2PatiSalam8.continuousLeastSquaresLInfinity < 1.0,
  'Benchmark regression proves separable laws stall at R^2 < 0.75 while 8-param A_2 x Pati-Salam reaches R^2 > 0.975 and L_inf < 1.0',
)

console.log(
  `\nCompleted in ${elapsedMilliseconds} ms | assertions passed=${passedCount}, failed=${failedCount}`,
)
if (failedCount > 0) {
  process.exit(1)
}
