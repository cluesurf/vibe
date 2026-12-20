// =================================================================================================
// VERIFICATION SUITE: RADIATIVE CAND_A14 RGE, BRANE-KINETIC NORMALIZATION, WL7 SU(6) -> SU(5)
// VECTOR-LIKE 3 x (5 + 5bar) MIXING, AND DISCRETE T^6 / Z_{12}-I CP PHASE LABORATORY
// =================================================================================================
// Run:
//   npx tsx --no-warnings=ExperimentalWarning test/experiment/radiative-brane-kinetic-and-wl7-su6-flavor-closure-lab.ts
// =================================================================================================

import {
  CANDIDATE_A14_SCALES,
  runRadiativeBraneKineticAndWl7Su6FlavorClosureLab,
  type LadderModelReport,
} from '../../code/physics/radiative-brane-kinetic-and-wl7-su6-flavor-closure-lab'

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

function printLadderTable(title: string, rows: readonly LadderModelReport[]): void {
  console.log(`\n${title}`)
  for (const row of rows) {
    console.log(
      `  ${row.modelId.padEnd(46)} | k_c=${String(row.totalContinuousParameterCount).padStart(2)} (k_tot=${String(row.totalParameterCountWithFlux).padStart(2)}) | chi2=${row.chiSquaredTotal.toFixed(2).padStart(8)} (q=${row.chiSquaredQuark.toFixed(1).padStart(6)}, l=${row.chiSquaredChargedLepton.toFixed(1).padStart(6)}, nu=${row.chiSquaredNeutrino.toFixed(1).padStart(5)}) | AIC_c=${row.aicContinuous.toFixed(1).padStart(7)} BIC_c=${row.bicContinuous.toFixed(1).padStart(7)} | AIC_t=${row.aicTotalWithFlux.toFixed(1).padStart(7)} BIC_t=${row.bicTotalWithFlux.toFixed(1).padStart(7)} | <=3s=${String(row.observablesWithin3SigmaCount).padStart(2)}/18 max=${row.maximumAbsolutePull.toFixed(2)}s (${row.worstObservableName})`,
    )
    console.log(
      `    ratios(d/e,s/mu,b/tau): pred=[${row.downOverLeptonRatiosPredicted.map((value) => value.toFixed(3)).join(', ')}] vs target=[${row.downOverLeptonRatiosTarget.map((value) => value.toFixed(3)).join(', ')}] | J_q=${row.jarlskogQuarkAbsolute.toExponential(2)} d_q=${row.deltaCkmRadians.toFixed(3)} rad d_l=${row.deltaCpLeptonDegrees.toFixed(1)} deg`,
    )
  }
}

const startedAt = Date.now()
const report = runRadiativeBraneKineticAndWl7Su6FlavorClosureLab()
const elapsedMilliseconds = Date.now() - startedAt

// =================================================================================================
// PART 1: EXACT 1-LOOP + 2-LOOP QCD, EW, AND CAND_A14 PATI-SALAM YUKAWA RG RUNNING
// =================================================================================================
console.log(
  '=================================================================================================',
)
console.log(
  'PART 1: EXACT 1-LOOP + 2-LOOP QCD, ELECTROWEAK, AND CAND_A14 PATI-SALAM YUKAWA RG RUNNING',
)
console.log(
  '=================================================================================================',
)

const rge = report.radiativeRenormalizationAudit
console.log(
  `CAND_A14 discrete scales: M_GUT(Delta D=4)=${CANDIDATE_A14_SCALES.grandUnificationScaleGeV.toExponential(3)} GeV, M_PS(Delta D=10)=${CANDIDATE_A14_SCALES.patiSalamScaleGeV.toExponential(3)} GeV, M_IR(2-throat)=${CANDIDATE_A14_SCALES.infraredTwoThroatScaleGeV.toFixed(1)} GeV, M_IR(canonical)=${CANDIDATE_A14_SCALES.infraredCanonicalScaleGeV.toFixed(1)} GeV`,
)
console.log(
  `CAND_A14 1-loop betas: (b_4, b_2L, b_2R) = (${rge.candidateA14OneLoopBetas.map((value) => value.toFixed(4)).join(', ')}) | exact=${rge.candidateA14ExactBetasVerified}`,
)
console.log(
  `Numerical checks: bidirectional M_Z <-> M_GUT max error = ${rge.bidirectionalReversibilityMaximumError.toExponential(2)} | G_422 degeneracy error = ${rge.patiSalamGaugeDegeneracyError.toExponential(2)}`,
)

console.log('\nTwo-loop scale evolution snapshots (down/lepton ratios & double ratio):')
for (const snapshot of rge.twoLoopSnapshots) {
  console.log(
    `  ${snapshot.scaleLabel.padEnd(42)} | m_d/m_e=${snapshot.ratioDownOverElectron.toFixed(3).padStart(6)} | m_s/m_mu=${snapshot.ratioStrangeOverMuon.toFixed(3).padStart(6)} | m_b/m_tau=${snapshot.ratioBottomOverTau.toFixed(3).padStart(6)} | m_t/m_b=${snapshot.ratioTopOverBottom.toFixed(2).padStart(6)} | (d/e)/(s/mu)=${snapshot.doubleRatioDownElectronOverStrangeMuon.toFixed(3)} | a^-1=[${snapshot.inverseGaugeCouplings.map((value) => value.toFixed(2)).join(', ')}]`,
  )
}

console.log('\nLow-scale PDG mass cross-check (2-loop and 3-loop QCD + 1-loop QED downward from M_Z):')
for (const row of rge.lowScaleQuarkCrossChecks) {
  console.log(
    `  ${row.quarkName.padEnd(6)} (${row.referenceScaleLabel.padEnd(18)}) | 2L=${row.evolvedFromMzTwoLoopGeV.toPrecision(4)} GeV (${row.relativeDifferenceTwoLoopPercent.toFixed(2).padStart(6)}%) | 3L=${row.evolvedFromMzThreeLoopGeV.toPrecision(4)} GeV (${row.relativeDifferenceThreeLoopPercent.toFixed(2).padStart(6)}%) | PDG=${row.pdgLowScaleGeV.toPrecision(4)} GeV`,
  )
}

console.log(
  `\nRG Enhancement factors eta_q / eta_l (1-loop vs 2-loop, Z/24 single step = ${rge.z24SingleStepFactor.toFixed(3)}x):`,
)
for (const row of rge.renormalizationEnhancementTable) {
  console.log(
    `  ${row.intervalLabel.padEnd(42)} | b/tau: 1L=${row.oneLoopBottomOverTauEnhancement.toFixed(3)} 2L=${row.twoLoopBottomOverTauEnhancement.toFixed(3)} (${row.equivalentZ24StepBottomOverTau.toFixed(2)} step) | s/mu: 1L=${row.oneLoopStrangeOverMuonEnhancement.toFixed(3)} 2L=${row.twoLoopStrangeOverMuonEnhancement.toFixed(3)} (${row.equivalentZ24StepStrangeOverMuon.toFixed(2)} step) | d/e: 2L=${row.twoLoopDownOverElectronEnhancement.toFixed(3)} | t/b: 2L=${row.twoLoopTopOverBottomEnhancement.toFixed(3)}`,
  )
}

console.log(
  `\nRG-invariance double-ratio audit: (d/e)/(s/mu) = ${rge.z24DiscrepancyAudit.doubleRatioAtLowScale.toFixed(3)} (low) -> ${rge.z24DiscrepancyAudit.doubleRatioAtZBosonScale.toFixed(3)} (M_Z) -> ${rge.z24DiscrepancyAudit.doubleRatioAtInfraredTwoThroat.toFixed(3)} (2.45 TeV) -> ${rge.z24DiscrepancyAudit.doubleRatioAtGrandUnification.toFixed(3)} (M_GUT) [M_Z->M_GUT drift=${rge.z24DiscrepancyAudit.doubleRatioDriftMzToGutPercent.toFixed(3)}%, Low->M_GUT QED+QCD=${rge.z24DiscrepancyAudit.doubleRatioDriftLowToGutPercent.toFixed(2)}%]`,
)

// =================================================================================================
// PART 2: STRICT PARAMETER-HIERARCHY LADDER (M_0..M_5) WITH AIC & BIC
// =================================================================================================
console.log(
  '\n=================================================================================================',
)
console.log(
  'PART 2: STRICT PARAMETER-HIERARCHY LADDER (M_0..M_5) WITH AIC AND BIC ON ALL 18 PDG OBSERVABLES',
)
console.log(
  '=================================================================================================',
)

const ladder = report.parameterHierarchyLadder
const wl7 = ladder.wilsonLineSevenBranching
console.log(
  `WL7 SU(6) -> SU(5) exact branching: ${wl7.su6ChiralContent} -> ${wl7.su5DecomposedContent} | SU(6)^3=${wl7.su6CubicAnomalySum}, SU(5)^3=${wl7.su5CubicAnomalySum} | VL 5+5bar=${wl7.vectorLikeFivePairsCount}, VL 10+10bar=${wl7.vectorLikeTenPairsCount} | Y(L)/Y(d^c)=${wl7.hyperchargeRatioLeptonOverDown.toFixed(3)}`,
)

printLadderTable(
  'Track I: Compressed 6-Integer Flux Parameter Ladder (M_0 -> M_5):',
  ladder.compressedFluxLadder,
)
printLadderTable(
  'Track II: Canonical 15-Integer Z/24 Benchmark Reference Ladder (B_1 -> B_5):',
  ladder.benchmarkReferenceLadder,
)

console.log(
  `\nBest compressed model (BIC_cont): ${ladder.bestCompressedByBicContinuous.modelId} | chi2=${ladder.bestCompressedByBicContinuous.chiSquaredTotal.toFixed(2)}, AIC_c=${ladder.bestCompressedByBicContinuous.aicContinuous.toFixed(2)}, BIC_c=${ladder.bestCompressedByBicContinuous.bicContinuous.toFixed(2)}`,
)
console.log(
  `Best benchmark model (BIC_cont):  ${ladder.bestBenchmarkByBicContinuous.modelId} | chi2=${ladder.bestBenchmarkByBicContinuous.chiSquaredTotal.toFixed(2)}, AIC_c=${ladder.bestBenchmarkByBicContinuous.aicContinuous.toFixed(2)}, BIC_c=${ladder.bestBenchmarkByBicContinuous.bicContinuous.toFixed(2)}`,
)

// =================================================================================================
// PART 3: DISCRETE T^6 / Z_{12}-I (tau = omega) CKM + PMNS CP PHASES & JARLSKOG PREDICTIVITY
// =================================================================================================
console.log(
  '\n=================================================================================================',
)
console.log(
  'PART 3: DISCRETE T^6 / Z_{12}-I (tau = omega) CKM + PMNS CP PHASES AND JARLSKOG PREDICTIVITY',
)
console.log(
  '=================================================================================================',
)

const cpAudit = report.discreteCpPhaseAudit
console.log(
  `Generalized CP Conservation at tau = omega (real couplings): max |J_CP^q|=${cpAudit.generalizedCpConservationAtOmegaMaximumJarlskogQuark.toExponential(2)}, max |J_CP^l|=${cpAudit.generalizedCpConservationAtOmegaMaximumJarlskogLepton.toExponential(2)} | verified=${cpAudit.generalizedCpTheoremVerified}`,
)
console.log(
  `Exact CP conjugation flip k -> -k mod 12: quark error=${cpAudit.cpConjugationSignFlipQuarkError.toExponential(2)}, lepton error=${cpAudit.cpConjugationSignFlipLeptonError.toExponential(2)} | verified=${cpAudit.cpConjugationExactVerified}`,
)

console.log(
  `\nExhaustive ${cpAudit.quarkScanTotalClasses}-class Z_{12} quark twist-phase subgroup comparison:`,
)
for (const [label, row] of [
  ['Z_3 subgroup only', cpAudit.quarkSubgroupBestChiSquared.z3Only],
  ['Z_4 subgroup only', cpAudit.quarkSubgroupBestChiSquared.z4Only],
  ['Z_6 subgroup only', cpAudit.quarkSubgroupBestChiSquared.z6Only],
  ['Full Z_{12} group', cpAudit.quarkSubgroupBestChiSquared.fullZ12],
] as const) {
  console.log(
    `  ${label.padEnd(20)} | (k_u,k_d)=(${row.phaseUpStepOver12},${row.phaseDownStepOver12}) (${row.phaseUpDegrees}d,${row.phaseDownDegrees}d) | quark chi2_10=${row.chiSquaredQuarkTenObservables.toFixed(2).padStart(7)} | delta_CKM=${row.deltaCkmRadiansUnsigned.toFixed(4)} rad (${row.deltaCkmDegreesUnsigned.toFixed(1)}d, pull=${row.deltaCkmPullSigma.toFixed(2)}s) | J_CP=${row.jarlskogQuarkAbsolute.toExponential(3)} (pull=${row.jarlskogPullSigma.toFixed(2)}s) | hit<=2s=${row.hitsCkmAndJarlskogWithin2Sigma}`,
  )
}
console.log(
  `  Total discrete Z_{12} quark classes hitting BOTH delta_CKM and J_CP within 2 sigma: ${cpAudit.quarkClassesHittingDeltaAndJarlskogWithin2SigmaCount}/${cpAudit.quarkScanTotalClasses}`,
)

console.log('\nTop 8 discrete Z_{12} quark twist-phase classes:')
for (const row of cpAudit.quarkTopDiscreteWinners) {
  console.log(
    `  (k_u=${row.phaseUpStepOver12}, k_d=${row.phaseDownStepOver12}) | chi2_10=${row.chiSquaredQuarkTenObservables.toFixed(2).padStart(7)} | delta_CKM=${row.deltaCkmRadiansUnsigned.toFixed(4)} rad (${row.deltaCkmDegreesUnsigned.toFixed(1)}d) | J_CP=${row.jarlskogQuarkSigned.toExponential(3)} | Z6=${row.belongsToZ6} | hit2s=${row.hitsCkmAndJarlskogWithin2Sigma}`,
  )
}

console.log(
  `\nTop 12 out-of-sample discrete Z_{12} lepton/Weinberg twist-phase classes (from ${cpAudit.leptonScanTotalClasses} scanned, 1s NuFIT=${cpAudit.leptonWinnersInsideNufitOneSigmaCount}/12, 3s=${cpAudit.leptonWinnersInsideNufitThreeSigmaCount}/12):`,
)
for (const row of cpAudit.leptonTopDiscreteWinners) {
  console.log(
    `  (k_e=${row.phaseLeptonStepOver12}, k_W1=${row.phaseWeinberg1StepOver12}, k_W2=${row.phaseWeinberg2StepOver12}) | lep chi2_8=${row.chiSquaredLeptonEightObservables.toFixed(2).padStart(6)} | delta_PMNS=${row.predictedDeltaPmnsDegrees.toFixed(1).padStart(5)}d (conj=${row.predictedDeltaPmnsConjugatedDegrees.toFixed(1).padStart(5)}d) | J_CP^l=${row.predictedJarlskogLeptonSigned.toExponential(2)} | Sum_mnu=${row.predictedSumNeutrinoMassesMeV.toFixed(1)} meV | m_bb=${row.predictedMajoranaBetaBetaMeV.toFixed(2)} meV | NuFIT1s=${row.insideNufitPdgOneSigmaWindow}`,
  )
}

console.log('\nJoint 18-observable Discrete Z_{12} vs Continuous Phase comparison:')
for (const row of cpAudit.jointDiscreteVsContinuousTable) {
  console.log(
    `  ${row.label.padEnd(34)} | k_c=${String(row.continuousParameterCount).padStart(2)} | chi2_18=${row.chiSquaredTotal.toFixed(2).padStart(6)} (q=${row.chiSquaredQuark.toFixed(1)}, l=${row.chiSquaredChargedLepton.toFixed(1)}, nu=${row.chiSquaredNeutrino.toFixed(1)}) | AIC=${row.aicContinuous.toFixed(1)} BIC=${row.bicContinuous.toFixed(1)} | d_CKM=${row.deltaCkmRadians.toFixed(4)} rad | J_q=${row.jarlskogQuarkSigned.toExponential(2)} | d_PMNS(J_q>0)=${row.deltaPmnsAtPositiveJarlskogQuarkDegrees.toFixed(1)}d (NuFIT1s=${row.insideNufitPdgOneSigmaAtPositiveJarlskogQuark}) | <=3s=${row.observablesWithin3SigmaCount}/18`,
  )
}
console.log(
  `Continuous phase promotion (+5 continuous): Delta chi2=${cpAudit.continuousPhaseDeltaChiSquared.toFixed(2)}, Delta AIC=${cpAudit.continuousPhaseDeltaAic.toFixed(2)}, Delta BIC=${cpAudit.continuousPhaseDeltaBic.toFixed(2)}`,
)

// =================================================================================================
// STRICT DETERMINISTIC ASSERTIONS
// =================================================================================================
assertCondition(
  rge.candidateA14ExactBetasVerified,
  'CAND_A14 Pati-Salam one-loop gauge betas equal (-8, -19/6, -19/6) identically',
)
assertCondition(
  rge.bidirectionalReversibilityMaximumError < 1e-10,
  'Two-loop CAND_A14 + SM matrix Yukawa RGE is bidirectionally reversible M_Z <-> M_GUT to < 1e-10',
  `error=${rge.bidirectionalReversibilityMaximumError.toExponential(2)}`,
)
assertCondition(
  rge.patiSalamGaugeDegeneracyError < 1e-13,
  'Pati-Salam G_{422} two-loop gauge running preserves quark-lepton degeneracy Y_d = Y_e to < 1e-13',
  `error=${rge.patiSalamGaugeDegeneracyError.toExponential(2)}`,
)
assertCondition(
  rge.lowScaleQuarkCrossChecks.every(
    (row) => Math.abs(row.relativeDifferenceThreeLoopPercent) < 2.5,
  ) &&
    rge.lowScaleQuarkCrossChecks.every(
      (row) => Math.abs(row.relativeDifferenceTwoLoopPercent) < 5.5,
    ),
  'Downward QCD + QED running from M_Z reproduces all PDG low-scale masses (u,d,s,c,b,tau) within 2.5% at 3-loop and 5.5% at 2-loop',
)
const gutToLowRow = rge.renormalizationEnhancementTable[5]!
assertCondition(
  gutToLowRow.twoLoopStrangeOverMuonEnhancement > 3.2 &&
    gutToLowRow.twoLoopStrangeOverMuonEnhancement < 4.5 &&
    Math.abs(rge.z24DiscrepancyAudit.doubleRatioDriftMzToGutPercent) < 0.2,
  'M_GUT -> 2 GeV RG supplies ~3.6x-4.0x flavor-blind quark/lepton enhancement while leaving (d/e)/(s/mu) invariant within < 0.2% from M_Z to M_GUT',
  `driftMzToGut=${rge.z24DiscrepancyAudit.doubleRatioDriftMzToGutPercent.toFixed(3)}%`,
)
assertCondition(
  wl7.su6CubicAnomalySum === 0 &&
    wl7.su5CubicAnomalySum === 0 &&
    wl7.chiralFamilyCount === 3 &&
    wl7.vectorLikeFivePairsCount === 3 &&
    wl7.vectorLikeTenPairsCount === 0 &&
    wl7.tenMultipletsUntouched,
  'WL7 SU(6) -> SU(5) exact branching gives 3 chiral families + 3 vector-like (5 + 5bar) + 0 vector-like (10 + 10bar) with exact anomaly cancellation',
)

const modelM0 = ladder.compressedFluxLadder[0]!
const modelM1 = ladder.compressedFluxLadder[1]!
const modelM3a = ladder.compressedFluxLadder.find((row) => row.modelId.startsWith('M_3a'))!
const modelM3b = ladder.compressedFluxLadder.find((row) => row.modelId.startsWith('M_3b'))!
const modelM4a = ladder.compressedFluxLadder.find((row) => row.modelId.startsWith('M_4a'))!
const modelM4b = ladder.compressedFluxLadder.find((row) => row.modelId.startsWith('M_4b'))!
const modelM4c = ladder.compressedFluxLadder.find((row) => row.modelId.startsWith('M_4c'))!
const modelM5 = ladder.compressedFluxLadder.find((row) => row.modelId.startsWith('M_5'))!
const benchmarkB1 = ladder.benchmarkReferenceLadder[0]!
const benchmarkB2a = ladder.benchmarkReferenceLadder[1]!
const benchmarkB3a = ladder.benchmarkReferenceLadder.find((row) => row.modelId.startsWith('B_3a'))!
const benchmarkB3b = ladder.benchmarkReferenceLadder.find((row) => row.modelId.startsWith('B_3b'))!
const benchmarkB4a = ladder.benchmarkReferenceLadder.find((row) => row.modelId.startsWith('B_4a'))!
const benchmarkB4b = ladder.benchmarkReferenceLadder.find((row) => row.modelId.startsWith('B_4b'))!
const benchmarkB5 = ladder.benchmarkReferenceLadder.find((row) => row.modelId.startsWith('B_5'))!

assertCondition(
  Math.abs(benchmarkB1.chiSquaredTotal - 51.08) < 0.08,
  'Canonical 15-integer Z/24 benchmark baseline reproduces chi^2_18 = 51.08 within 0.08',
  `got=${benchmarkB1.chiSquaredTotal.toFixed(3)}`,
)
assertCondition(
  Math.abs(modelM0.chiSquaredTotal - 7913.09) < 1.0 &&
    Math.abs(modelM1.chiSquaredTotal - 1266.27) < 1.0,
  'Compressed 6-integer baselines reproduce Flux-B (7913.09) and Flux-GJ6 (1266.27) within 1.0',
  `M_0=${modelM0.chiSquaredTotal.toFixed(2)}, M_1=${modelM1.chiSquaredTotal.toFixed(2)}`,
)
assertCondition(
  modelM3b.chiSquaredTotal <= modelM3a.chiSquaredTotal + 0.05 &&
    modelM4b.chiSquaredTotal <= modelM4a.chiSquaredTotal + 0.05 &&
    modelM4c.chiSquaredTotal <= modelM4b.chiSquaredTotal + 0.05 &&
    modelM5.chiSquaredTotal <= Math.min(modelM3a.chiSquaredTotal, modelM4b.chiSquaredTotal) + 0.05 &&
    benchmarkB4b.chiSquaredTotal <= benchmarkB4a.chiSquaredTotal + 0.05 &&
    benchmarkB5.chiSquaredTotal <=
      Math.min(benchmarkB3a.chiSquaredTotal, benchmarkB4b.chiSquaredTotal) + 0.05,
  'Strict nested model monotonicity holds across both Track I and Track II (supermodel chi^2 <= submodel chi^2)',
  `M4a=${modelM4a.chiSquaredTotal.toFixed(2)}, M4b=${modelM4b.chiSquaredTotal.toFixed(2)}, M4c=${modelM4c.chiSquaredTotal.toFixed(2)}, M5=${modelM5.chiSquaredTotal.toFixed(2)}`,
)
assertCondition(
  modelM4b.chiSquaredTotal < modelM1.chiSquaredTotal &&
    modelM5.chiSquaredTotal < modelM4b.chiSquaredTotal,
  'WL7 5bar-selective doublet-triplet mixing M_4b strictly lowers chi^2_18 below M_1 baseline and M_5 improves further',
  `M_1=${modelM1.chiSquaredTotal.toFixed(2)}, M_4b=${modelM4b.chiSquaredTotal.toFixed(2)}, M_5=${modelM5.chiSquaredTotal.toFixed(2)}`,
)
assertCondition(
  benchmarkB3b.bicContinuous < benchmarkB2a.bicContinuous - 15 &&
    benchmarkB3b.observablesWithin3SigmaCount === 18 &&
    benchmarkB5.bicContinuous < benchmarkB2a.bicContinuous - 20 &&
    benchmarkB5.observablesWithin3SigmaCount === 18,
  'On Benchmark-15, warped 5D IR BKT (B_3b) and combined Z_r BKT + WL7 5bar DT split (B_5) both hit 18/18 <= 3 sigma and beat B_2a by > 15-20 BIC',
  `B_2a BIC=${benchmarkB2a.bicContinuous.toFixed(1)}, B_3b=${benchmarkB3b.bicContinuous.toFixed(1)}, B_5=${benchmarkB5.bicContinuous.toFixed(1)}`,
)
assertCondition(
  cpAudit.generalizedCpTheoremVerified,
  'Generalized CP Conservation Theorem at tau = omega verified to < 1e-13 for purely real couplings',
)
assertCondition(
  cpAudit.cpConjugationExactVerified,
  'Exact Z_{12} CP-conjugation sign flip k -> -k mod 12 verified on both J_CP^q and J_CP^l to < 1e-11',
)
assertCondition(
  cpAudit.quarkSubgroupBestChiSquared.fullZ12.chiSquaredQuarkTenObservables * 2.5 <
    cpAudit.quarkSubgroupBestChiSquared.z6Only.chiSquaredQuarkTenObservables &&
    cpAudit.quarkSubgroupBestChiSquared.fullZ12.chiSquaredQuarkTenObservables * 6 <
      cpAudit.quarkSubgroupBestChiSquared.z3Only.chiSquaredQuarkTenObservables &&
    Math.abs(cpAudit.quarkSubgroupBestChiSquared.fullZ12.jarlskogPullSigma) < 1.5 &&
    cpAudit.quarkSubgroupBestChiSquared.fullZ12.jarlskogQuarkSigned > 0,
  'Full discrete Z_{12} (4,1) beats Z_6 by > 2.5x and Z_3 by > 6x while matching J_CP > 0 within 1.5 sigma (zero continuous phases)',
)
const rigidContinuousRow = cpAudit.jointDiscreteVsContinuousTable.find((row) =>
  row.label.startsWith('Continuous-Phases'),
)!
const b5DiscreteRow = cpAudit.jointDiscreteVsContinuousTable.find((row) =>
  row.label.startsWith('B_5 + Z12-Best'),
)!
assertCondition(
  cpAudit.leptonWinnersInsideNufitOneSigmaCount >= 6 &&
    cpAudit.leptonWinnersInsideNufitThreeSigmaCount === 12 &&
    b5DiscreteRow.bicContinuous < rigidContinuousRow.bicContinuous - 10,
  'Discrete Z_{12} lepton scan places >= 6/12 top winners inside NuFIT 1-sigma, and at identical k=12 discrete B_5 + Z12-Best beats continuous phases by > 10 BIC',
  `B_5+Z12 BIC=${b5DiscreteRow.bicContinuous.toFixed(1)} vs Cont BIC=${rigidContinuousRow.bicContinuous.toFixed(1)}`,
)

console.log(
  `\nCompleted in ${elapsedMilliseconds} ms | assertions passed=${passedCount}, failed=${failedCount}`,
)
if (failedCount > 0) {
  process.exit(1)
}
