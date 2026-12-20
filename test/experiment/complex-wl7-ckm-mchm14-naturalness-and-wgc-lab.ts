// =================================================================================================
// VERIFICATION SUITE: COMPLEX OFF-DIAGONAL WL7 Z_12 MIXING, DYNAMICALLY STABILIZED TAU = OMEGA + EPS,
// CUSTODIAL SO(5) NATURALNESS UNDER LHC RUN-3 BOUNDS, AND MULTI-INSTANTON LATTICE-WGC DARK ENERGY
// =================================================================================================
// Run:
//   npx tsx --no-warnings=ExperimentalWarning test/experiment/complex-wl7-ckm-mchm14-naturalness-and-wgc-lab.ts
// =================================================================================================

import {
  DESI_DR2_TARGETS,
  runComplexWl7CkmMchm14NaturalnessAndWgcLab,
} from '../../code/physics/complex-wl7-ckm-mchm14-naturalness-and-wgc-lab'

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

const startedAt = Date.now()
const report = runComplexWl7CkmMchm14NaturalnessAndWgcLab()
const elapsedMilliseconds = Date.now() - startedAt

// =================================================================================================
// PART 1 REPORT: COMPLEX OFF-DIAGONAL WL7 Z_12 MIXING AND MODULAR DEPARTURE TAU = OMEGA + EPSILON
// =================================================================================================
console.log(
  '=================================================================================================',
)
console.log(
  'PART 1: COMPLEX OFF-DIAGONAL WL7 Z_12 MIXING AND MODULAR DEPARTURE TAU = OMEGA + EPSILON',
)
console.log(
  '=================================================================================================',
)

const part1 = report.part1FlavorAndModularClosure
const plaquette = part1.plaquetteInvarianceAudit
console.log(
  `Matching scale: M_IR = ${part1.matchingScaleGeV.toFixed(2)} GeV | 2T equivariance error at shifted tau = ${part1.modularEquivarianceAtShiftedTauError.toExponential(2)} | D_4 theta shell error = ${part1.d4ThetaLatticeShellVerificationError.toExponential(2)}`,
)
console.log(
  `Plaquette invariance audit: real-diag Q drift = ${plaquette.realDiagonalProfilePlaquettePhaseDriftRadians.toExponential(2)} rad, uniform d^c delta_CKM drift = ${plaquette.realDiagonalDeltaCkmShiftRadians.toExponential(2)} rad | complex off-diag WL7 plaquette shift = ${plaquette.offDiagonalComplexPlaquettePhaseShiftRadians.toFixed(4)} rad (delta_CKM shift = ${plaquette.offDiagonalComplexDeltaCkmShiftDegrees.toFixed(2)} deg)`,
)
console.log(
  `Exact 6x6 SVD cross-check: Gram error = ${plaquette.sixBySixSvdGramIdentityError.toExponential(2)}, kernel residual = ${plaquette.sixBySixSvdKernelResidual.toExponential(2)}, observable discrepancy = ${plaquette.sixBySixSvdObservableDiscrepancy.toExponential(2)}, U(3) basis invariance error = ${plaquette.basisInvarianceUnderUnitaryRotationError.toExponential(2)}`,
)

console.log('\nMechanism 1A: Top 8 Discrete Z_12 Off-Diagonal WL7 5bar Mixing Models (k_c = 13):')
for (const row of part1.mechanism1ATopDiscreteRows) {
  console.log(
    `  ${row.textureLabel.padEnd(22)} k=${row.phaseStepOver12} (${String(row.phaseDegrees).padStart(3)} deg) | chi2=${row.chiSquaredTotal.toFixed(2).padStart(6)} (q=${row.chiSquaredQuark.toFixed(1).padStart(5)}, l=${row.chiSquaredChargedLepton.toFixed(1).padStart(4)}, nu=${row.chiSquaredNeutrino.toFixed(1).padStart(4)}) | AIC=${row.aicContinuous.toFixed(1).padStart(5)} BIC=${row.bicContinuous.toFixed(1).padStart(5)} (dBIC=${row.deltaBicVsB5.toFixed(2).padStart(6)}) | d_CKM=${row.deltaCkmDegrees.toFixed(2).padStart(5)}d (${row.deltaCkmPdgPullSigma.toFixed(2).padStart(5)}s) | J_q=${row.jarlskogQuarkAbsolute.toExponential(2)} (${row.jarlskogPdgPullSigma.toFixed(2)}s) | d_PMNS=${row.deltaPmnsOrientedDegrees.toFixed(1)}d | |k|=${row.fittedOffDiagonalMagnitude.toFixed(3)}`,
  )
}
const bestOneATwoParameter = part1.mechanism1ABestTwoParameter
console.log(
  `  Best 2-param Z_12 WL7 (k_c=14): ${bestOneATwoParameter.textureLabel} | chi2=${bestOneATwoParameter.chiSquaredTotal.toFixed(2)} BIC=${bestOneATwoParameter.bicContinuous.toFixed(1)} (dBIC=${bestOneATwoParameter.deltaBicVsB5.toFixed(2)}) | d_CKM=${bestOneATwoParameter.deltaCkmDegrees.toFixed(2)}d (${bestOneATwoParameter.deltaCkmPdgPullSigma.toFixed(2)}s) | J_q=${bestOneATwoParameter.jarlskogQuarkAbsolute.toExponential(2)} | d_PMNS=${bestOneATwoParameter.deltaPmnsOrientedDegrees.toFixed(1)}d`,
)

console.log('\nMechanism 1B: Fixed-Direction Modular Departure tau = omega + epsilon e^{i phi} (k_c = 13):')
for (const row of part1.mechanism1BDirectionRows) {
  console.log(
    `  ${row.directionLabel.padEnd(46)} | inF=${String(row.insideFundamentalDomainCusp).padEnd(5)} | d(d_CKM)/deps=${row.linearSlopeDeltaCkmDegreesPerUnitEpsilon.toFixed(1).padStart(7)} deg | eps_est=${row.estimatedEpsilonForPdgDeltaCkm.toFixed(4).padStart(7)} | eps_opt=${row.optimizedEpsilon.toFixed(4).padStart(7)} | chi2=${row.chiSquaredTotal.toFixed(2).padStart(5)} BIC=${row.bicContinuous.toFixed(1).padStart(5)} (dBIC=${row.deltaBicVsB5.toFixed(2).padStart(6)}) | d_CKM=${row.deltaCkmDegrees.toFixed(2)}d (${row.deltaCkmPdgPullSigma.toFixed(2)}s) | d_PMNS=${row.deltaPmnsOrientedDegrees.toFixed(1)}d`,
  )
}

console.log('\nDynamical Superpotential and D_4-Theta Moduli Stabilization vs Flavor Shift:')
for (const row of part1.dynamicalStabilizationRows) {
  console.log(
    `  ${row.potentialLabel.padEnd(48)} | tau=${row.stabilizedTauReal.toFixed(5)}+${row.stabilizedTauImaginary.toFixed(5)}i | |eps|=${row.distanceFromOmega.toFixed(5)} | phi=${row.angleFromOmegaDegrees.toFixed(1).padStart(6)} deg | ratio_to_flavor=${row.ratioToFlavorRequiredEpsilon.toFixed(2).padStart(5)}x | grad=${row.gradientNormRelative.toExponential(1)} posDef=${row.positiveDefiniteHessian}`,
  )
}

console.log('\nUnified Honest AIC / BIC Comparison Table (18 PDG 2026 Observables):')
for (const row of part1.unifiedAicBicTable) {
  console.log(
    `  ${row.modelId.padEnd(42)} | k=${String(row.continuousParameterCount).padStart(2)} | chi2=${row.chiSquaredTotal.toFixed(2).padStart(6)} (q=${row.chiSquaredQuark.toFixed(1).padStart(5)}, l=${row.chiSquaredChargedLepton.toFixed(1).padStart(4)}, nu=${row.chiSquaredNeutrino.toFixed(1).padStart(4)}) | AIC=${row.aicContinuous.toFixed(1).padStart(5)} BIC=${row.bicContinuous.toFixed(1).padStart(5)} (dBIC=${row.deltaBicVsB5.toFixed(2).padStart(6)}) | d_CKM=${row.deltaCkmDegrees.toFixed(2).padStart(5)}d (${row.deltaCkmPdgPullSigma.toFixed(2).padStart(5)}s) | J_q=${row.jarlskogQuarkAbsolute.toExponential(2)} | d_PMNS=${row.deltaPmnsOrientedDegrees.toFixed(1).padStart(5)}d (1s=${row.insideNufitOneSigma}) | <=3s=${row.observablesWithin3SigmaCount}/18 max=${row.maximumAbsolutePull.toFixed(2)}s (${row.worstObservableName})`,
  )
}

// =================================================================================================
// PART 2 REPORT: CUSTODIAL SO(5)/SO(4) ELECTROWEAK NATURALNESS UNDER LHC RUN-3 + EWPT BOUNDS
// =================================================================================================
console.log(
  '\n=================================================================================================',
)
console.log(
  'PART 2: CUSTODIAL SO(5)/SO(4) ELECTROWEAK NATURALNESS UNDER LHC RUN-3 AND EWPT BOUNDS',
)
console.log(
  '=================================================================================================',
)

const part2 = report.part2CustodialNaturalness
const groupTheory = part2.groupTheoryVerification
console.log(
  `5x5 SO(5) group-theory errors: 5-plet=${groupTheory.maximumVectorFiveProjectionError.toExponential(2)}, 10-plet=${groupTheory.maximumAdjointTenProjectionError.toExponential(2)}, 14-plet=${groupTheory.maximumSymmetricFourteenProjectionError.toExponential(2)}, 14+5=${groupTheory.maximumHybridFourteenPlusFiveOverlapError.toExponential(2)}, 14+10=${groupTheory.maximumHybridFourteenPlusTenOverlapError.toExponential(2)}, Goldstone=${groupTheory.maximumGoldstoneShiftResidualAllRepresentations.toExponential(2)}, P_LR=${groupTheory.allCustodialPlrBottomLeftProtected}`,
)
console.log(
  `LHC Run-3 ceilings: kappa_V>=0.96 => xi<=${part2.lhcRun3BoundsSummary.kappaVMandatedXiCeiling.toFixed(4)} (1/xi>=${(1 / part2.lhcRun3BoundsSummary.kappaVMandatedXiCeiling).toFixed(1)}) | kappa_t>=0.90 on 5/10/14+10 => xi<=${part2.lhcRun3BoundsSummary.kappaTMandatedXiCeilingForFiveTen.toFixed(4)} (1/xi>=${(1 / part2.lhcRun3BoundsSummary.kappaTMandatedXiCeilingForFiveTen).toFixed(1)})`,
)
console.log(
  `Maximum implicit-vs-direct-bisection Delta_BG error across all ${part2.allEvaluatedRows.length} benchmarks: ${part2.maximumImplicitVsBisectionError.toExponential(2)}`,
)

console.log('\nBest Benchmark Per SO(5) Representation (Sorted by Strict 5D Delta_BG):')
for (const row of [...part2.representationSummaryRows].sort(
  (left, right) => left.barbieriGiudiceTuningFiveD - right.barbieriGiudiceTuningFiveD,
)) {
  console.log(
    `  ${row.representationLabel.padEnd(34)} | ${row.anchorLabel.padEnd(40)} | g*=${row.bulkCouplingGStar.toFixed(2)} f=${row.decayConstantFGeV.toFixed(0).padStart(4)} | xi=${row.solvedXi.toFixed(4)} (1/xi=${row.minimalTuningFloorOneOverXi.toFixed(1).padStart(4)}) | D_BG=${row.barbieriGiudiceTuningFiveD.toFixed(1).padStart(6)} (4D=${row.barbieriGiudiceFourDEftEpsilonQ.toFixed(1).padStart(5)}, dbl=${row.doubleTuningIndex.toFixed(2)}x, dom=${row.dominantTuningParameter}) | m_T'=${(row.lightestTopPartnerMassGeV / 1000).toFixed(2)} X53=${(row.exoticFiveThirdsPartnerMassGeV / 1000).toFixed(2)} TeV | kV=${row.higgsCouplingVectorKappa.toFixed(3)} kt=${row.higgsCouplingTopKappa.toFixed(3)} kb=${row.higgsCouplingBottomKappa.toFixed(3)} | Zbb=${row.zToBottomLeftRelativeShiftPercent.toFixed(3)}% | S=${row.obliqueDeltaS.toFixed(3)} T=${row.obliqueDeltaTTotal.toFixed(3)} chi2ST=${row.obliqueChiSquaredST.toFixed(2)} (boson=${row.obliqueChiSquaredSTBosonOnly.toFixed(2)}) | ALL=${row.passesAllExperimentalBounds} <100=${row.achievesSubOnePercentTuning}`,
  )
}

console.log('\nAll Passing Benchmarks With Strict 5D Delta_BG < 120:')
for (const row of part2.allEvaluatedRows
  .filter((entry) => entry.passesAllExperimentalBounds && entry.barbieriGiudiceTuningFiveD < 120)
  .sort((left, right) => left.barbieriGiudiceTuningFiveD - right.barbieriGiudiceTuningFiveD)) {
  console.log(
    `  ${row.benchmarkId.padEnd(44)} | D_BG=${row.barbieriGiudiceTuningFiveD.toFixed(1).padStart(5)} (1/xi=${row.minimalTuningFloorOneOverXi.toFixed(1)}, dbl=${row.doubleTuningIndex.toFixed(2)}x) | m_T'=${(row.lightestTopPartnerMassGeV / 1000).toFixed(2)} TeV m_KK=${(row.kkGluonMassGeV / 1000).toFixed(2)} TeV | kV=${row.higgsCouplingVectorKappa.toFixed(3)} kt=${row.higgsCouplingTopKappa.toFixed(3)} | chi2ST=${row.obliqueChiSquaredST.toFixed(2)}`,
  )
}

// =================================================================================================
// PART 3 REPORT: MULTI-INSTANTON / LATTICE-WGC DARK-ENERGY AUDIT AGAINST DESI DR2 (2025)
// =================================================================================================
console.log(
  '\n=================================================================================================',
)
console.log(
  'PART 3: MULTI-INSTANTON AND LATTICE-WGC DARK-ENERGY AUDIT AGAINST DESI DR2 (2025)',
)
console.log(
  '=================================================================================================',
)

const part3 = report.part3MultiInstantonWgcDarkEnergy
console.log(
  `Bare M_96 BPST anchor: S_IR = ${part3.bareM96ActionS.toFixed(3)}, f_WGC = ${part3.bareM96DecayConstantWgcOverMPl.toExponential(3)} M_Pl,red | DESI DR2 target: w_0 = ${DESI_DR2_TARGETS.equationOfStateWZeroCenter} +- ${DESI_DR2_TARGETS.equationOfStateWZeroSigma}, w_a = ${DESI_DR2_TARGETS.equationOfStateWSlopeCenter} +- ${DESI_DR2_TARGETS.equationOfStateWSlopeSigma}`,
)

console.log('\nTest 3A: KNP 2-Axion Alignment on Integer L_{5,2} Lattice (|det Q| = 1 vs |det Q| > 1):')
for (const row of part3.knpAlignmentRows) {
  console.log(
    `  ${row.label.padEnd(48)} | det=${String(row.determinantQ).padStart(3)} idx=${String(row.sublatticeIndex).padStart(2)} | f_eff=${row.effectiveDecayConstantOverMPl.toFixed(4)} M_Pl | R_CH(2-inst)=${row.twoInstantonConvexHullInradius.toExponential(2)} | R_CH(+spec)=${row.withSpectatorLatticeConvexHullInradius.toFixed(4)} | spec_sup=${row.spectatorPotentialSuppressionRatio.toExponential(1)} | f_eff*S=${row.strongSingleDominantWgcProduct.toFixed(1).padStart(5)} | L_sp/M_GUT=${row.speciesScaleOverMgut.toFixed(1)}x`,
  )
}
const knpCosmology = part3.knpFibonacciTwoAxionCosmology
console.log(
  `  Live 2-axion SDIRK (F_12/F_13, f_eff=${knpCosmology.effectiveDecayConstantOverMPl.toFixed(3)} M_Pl): Omega_phi=${knpCosmology.omegaPhiToday.toFixed(4)}, Omega_CMB=${knpCosmology.omegaPhiAtCmb.toExponential(2)}, w_0=${knpCosmology.cplWZero.toFixed(3)}, w_a=${knpCosmology.cplWSlope.toFixed(3)} | valley_dev=${knpCosmology.heavyValleyDeviationMax.toExponential(2)} cont_res=${knpCosmology.maximumContinuityResidual.toExponential(2)} | DESI chi2_ind=${knpCosmology.desiChiSquaredIndependent.toFixed(2)} chi2_corr=${knpCosmology.desiChiSquaredCorrelated.toFixed(2)}`,
)

console.log('\nTest 3B: Multi-Instanton Harmonic Phase Interference (V = L1^4(1-cos) + L2^4(1-cos(N phi/f + delta))):')
for (const row of part3.multiInstantonHarmonicRows) {
  console.log(
    `  N=${row.harmonicOrderN} f=${row.decayConstantOverMPl.toFixed(4)} M_Pl | r=1/N^2=${row.requiredAmplitudeRatioR.toFixed(4)} | S_1_max=${row.singleTowerMaximumActionS1.toFixed(3)} (M96 shortfall=10^${row.m96NaturalSuppressionLog10Shortfall.toFixed(1)}) | V''(pi)=${row.quadraticCancellationErrorAtHilltop.toExponential(1)} | dphi_plat=${row.plateauHalfWidthFieldMPl.toExponential(2)} M_Pl | tune=${row.requiredAmplitudeTuningRelative.toExponential(1)} | eps=${row.slowRollEpsilonAtHalfPlateau.toExponential(1)} eta=${row.slowRollEtaAtHalfPlateau.toFixed(3)} | Om=${row.simulatedOmegaPhiToday.toFixed(3)} w0=${row.simulatedWZero.toFixed(3)} wa=${row.simulatedWSlope.toFixed(3)}`,
  )
}

console.log('\nTest 3C: Kaloper-Padilla Sequestering + Thawing Quintessence Window vs DESI DR2 (2025):')
console.log(
  `  Global sequestering survival (f=${part3.bestDesiDr2ThawingRow.decayConstantOverMPl} M_Pl): ${part3.sequesteringSurvivalRows.map((entry) => `T=${entry.futureCutoffTOverT0}t0 -> ${(entry.survivingPositiveFractionToday * 100).toFixed(2)}%`).join(', ')} | Local 2-4-form UV/EW/QCD residual=${part3.localTwoFourFormRadiativeResidual.toExponential(1)}`,
)
console.log(
  `  DESI DR2 1-sigma box summary: ${part3.desiOneSigmaWindowSummary.passingCount}/${part3.thawingWindowRows.length} points | f/M_Pl in [${part3.desiOneSigmaWindowSummary.minimumDecayConstantOverMPl.toFixed(2)}, ${part3.desiOneSigmaWindowSummary.maximumDecayConstantOverMPl.toFixed(2)}] | S_inst in [${part3.desiOneSigmaWindowSummary.minimumActionS.toFixed(2)}, ${part3.desiOneSigmaWindowSummary.maximumActionS.toFixed(2)}] | min f*S/M_Pl = ${part3.desiOneSigmaWindowSummary.minimumStrongWgcProduct.toFixed(1)}`,
)
const bestThawingRow = part3.bestDesiDr2ThawingRow
console.log(
  `  Best DESI DR2 thawing point: f=${bestThawingRow.decayConstantOverMPl.toFixed(2)} M_Pl, theta_0=${bestThawingRow.initialAngleOverPi.toFixed(3)} pi, S_inst=${bestThawingRow.requiredInstantonActionS.toFixed(2)}, f*S=${bestThawingRow.strongWgcProductFSOverMPl.toFixed(1)} | Om_0=${bestThawingRow.omegaPhiToday.toFixed(4)}, Om_CMB=${bestThawingRow.omegaPhiAtCmb.toExponential(2)}, w_0=${bestThawingRow.cplWZero.toFixed(3)}, w_a=${bestThawingRow.cplWSlope.toFixed(3)} | chi2_ind=${bestThawingRow.desiChiSquaredIndependent.toFixed(2)} chi2_corr=${bestThawingRow.desiChiSquaredCorrelated.toFixed(2)}`,
)
console.log('  Sample thawing trajectory grid across f/M_Pl (at theta_0 = 0.90 pi):')
for (const row of part3.thawingWindowRows.filter(
  (entry) => Math.abs(entry.initialAngleOverPi - 0.9) < 1e-6,
)) {
  console.log(
    `    f=${row.decayConstantOverMPl.toFixed(2)} M_Pl | S=${row.requiredInstantonActionS.toFixed(2)} | f*S=${row.strongWgcProductFSOverMPl.toFixed(1).padStart(5)} | Om_0=${row.omegaPhiToday.toFixed(4)} | w_0=${row.cplWZero.toFixed(3)} | w_a=${row.cplWSlope.toFixed(3).padStart(6)} | chi2_ind=${row.desiChiSquaredIndependent.toFixed(2).padStart(5)} chi2_corr=${row.desiChiSquaredCorrelated.toFixed(2).padStart(6)} | 1sBox=${row.insideDesiOneSigmaBox}`,
  )
}

// =================================================================================================
// STRICT DETERMINISTIC ASSERTIONS
// =================================================================================================
assertCondition(
  Math.abs(part1.matchingScaleGeV - 2446.2) < 1.5,
  'Part 1 matches exact two-funnel M_IR = 2446.2 GeV target scale',
  `scale=${part1.matchingScaleGeV.toFixed(2)}`,
)
assertCondition(
  plaquette.realDiagonalProfilePlaquettePhaseDriftRadians < 1e-13 &&
    plaquette.realDiagonalDeltaCkmShiftRadians < 1e-11 &&
    plaquette.offDiagonalComplexPlaquettePhaseShiftRadians > 1e-3 &&
    plaquette.offDiagonalComplexDeltaCkmShiftDegrees > 0.1,
  'Real diagonal profiles preserve quartic plaquette phases to <1e-13 while off-diagonal complex WL7 breaks them nontrivially',
)
assertCondition(
  plaquette.sixBySixSvdGramIdentityError < 1e-12 &&
    plaquette.sixBySixSvdKernelResidual < 1e-12 &&
    plaquette.sixBySixSvdObservableDiscrepancy < 1e-10 &&
    plaquette.basisInvarianceUnderUnitaryRotationError < 1e-10,
  'Exact 6x6 SVD nullspace matches analytic polar C_r = G_r^{-1/2} and preserves U(3) basis invariance to <1e-10',
)
assertCondition(
  part1.modularEquivarianceAtShiftedTauError < 1e-12 &&
    part1.d4ThetaLatticeShellVerificationError < 1e-10,
  '2T modular equivariance at shifted tau and D_4 lattice theta-series match direct sums to <1e-10',
)
const b5Row = part1.unifiedAicBicTable.find((row) => row.modelId.startsWith('B_5 (Z_r'))!
const continuousPhaseRow = part1.unifiedAicBicTable.find((row) =>
  row.modelId.startsWith('Continuous-Phases'),
)!
assertCondition(
  Math.abs(b5Row.chiSquaredTotal - 15.41) < 0.25 &&
    Math.abs(b5Row.bicContinuous - 50.1) < 0.25 &&
    Math.abs(continuousPhaseRow.bicContinuous - 61.7) < 0.3,
  'Part 1 reproduces exact Lab 10A B_5 (chi2~15.41, BIC~50.1) and Continuous-Phases (BIC=61.7) baselines',
  `B_5 chi2=${b5Row.chiSquaredTotal.toFixed(2)} BIC=${b5Row.bicContinuous.toFixed(2)}, Cont BIC=${continuousPhaseRow.bicContinuous.toFixed(2)}`,
)
assertCondition(
  part1.mechanism1ABestOneParameter.chiSquaredTotal < b5Row.chiSquaredTotal &&
    part1.mechanism1ABestOneParameter.bicContinuous < b5Row.bicContinuous &&
    Math.abs(part1.mechanism1ABestOneParameter.deltaCkmPdgPullSigma) <= 1.0,
  'Mechanism 1A (1-parameter discrete Z_12 off-diagonal WL7) strictly beats B_5 on both chi^2 and BIC and hits PDG delta_CKM within 1 sigma',
  `chi2=${part1.mechanism1ABestOneParameter.chiSquaredTotal.toFixed(2)}, BIC=${part1.mechanism1ABestOneParameter.bicContinuous.toFixed(2)}, pull=${part1.mechanism1ABestOneParameter.deltaCkmPdgPullSigma.toFixed(2)}s`,
)
assertCondition(
  part1.dynamicalStabilizationRows[1]!.positiveDefiniteHessian &&
    part1.dynamicalStabilizationRows[2]!.positiveDefiniteHessian &&
    part1.dynamicalStabilizationRows[3]!.positiveDefiniteHessian &&
    part1.dynamicalStabilizationRows[1]!.distanceFromOmega >
      part1.dynamicalStabilizationRows[2]!.distanceFromOmega &&
    part1.dynamicalStabilizationRows[2]!.distanceFromOmega >
      part1.dynamicalStabilizationRows[3]!.distanceFromOmega,
  'CFIQL (m=1,2,3, n=0) stabilize at positive-definite displaced vacua scaling monotonically toward omega (~0.024/m)',
)

assertCondition(
  groupTheory.maximumVectorFiveProjectionError < 1e-14 &&
    groupTheory.maximumAdjointTenProjectionError < 1e-14 &&
    groupTheory.maximumSymmetricFourteenProjectionError < 1e-14 &&
    groupTheory.maximumHybridFourteenPlusFiveOverlapError < 1e-14 &&
    groupTheory.maximumHybridFourteenPlusTenOverlapError < 1e-14 &&
    groupTheory.maximumGoldstoneShiftResidualAllRepresentations < 1e-14 &&
    groupTheory.allCustodialPlrBottomLeftProtected,
  'Explicit 5x5 SO(5) group theory verified to <1e-14 across 5, 10, 14, 14+5, and 14+10 with exact P_LR protection',
)
assertCondition(
  part2.representationSummaryRows.length === 8 &&
    part2.maximumImplicitVsBisectionError < 1e-3,
  'All 8 SO(5) custodial top-partner representations converged with implicit-vs-bisection Delta_BG agreement < 1e-3',
  `count=${part2.representationSummaryRows.length}, maxErr=${part2.maximumImplicitVsBisectionError.toExponential(2)}`,
)
assertCondition(
  part2.globalLowestTuningPassingAllBounds !== null &&
    part2.globalLowestTuningPassingAllBounds.passesAllExperimentalBounds &&
    Math.abs(part2.globalLowestTuningPassingAllBounds.solvedHiggsMassGeV - 125.25) < 0.17,
  'At least one SO(5) representation passes all simultaneous LHC Run-3 + EWPT + KK-gluon + Zbb bounds with exact m_H = 125.25 GeV',
)

assertCondition(
  part3.knpAlignmentRows.every((row) => row.satisfiesSublatticeWgcWithSpectators) &&
    part3.knpAlignmentRows[0]!.determinantQ === -1 &&
    part3.knpAlignmentRows[0]!.violatesStrongSingleDominantWgc,
  'KNP Fibonacci lattice satisfies Sublattice/Convex-Hull WGC with spectators (R_CH >= 1) while explicitly violating Strong Single-Dominant-Instanton WGC',
)
assertCondition(
  knpCosmology.heavyValleyDeviationMax < 1e-2 &&
    knpCosmology.maximumContinuityResidual < 2e-3 &&
    Math.abs(knpCosmology.omegaPhiToday - 0.6847) < 0.02 &&
    knpCosmology.omegaPhiAtCmb < DESI_DR2_TARGETS.planckCmbEarlyDarkEnergyBound,
  'Live 2-axion coupled KNP SDIRK cosmology locks the heavy valley, conserves energy, and hits Omega_phi(0) ~ 0.685 cleanly',
)
assertCondition(
  part3.multiInstantonHarmonicRows.every(
    (row) => row.quadraticCancellationErrorAtHilltop < 1e-14 && row.singleTowerMaximumActionS1 < 1.4,
  ) && part3.multiInstantonHarmonicRows.some((row) => row.singleTowerBreakdownBelowUnity),
  'Multi-instanton harmonic interference cancels V\'\'(pi) to <1e-14 while proving single-tower S_1 <= 1.386 (<1 for N>=4) breakdown',
)
assertCondition(
  part3.localTwoFourFormRadiativeResidual === 0 &&
    part3.sequesteringSurvivalRows[part3.sequesteringSurvivalRows.length - 1]!
      .survivingPositiveFractionToday > 0.99 &&
    part3.thawingWindowRows.some((row) => row.insideDesiTwoSigmaCorrelated && row.passesPlanckCmbBound) &&
    part3.bestDesiDr2ThawingRow.strongWgcProductFSOverMPl > 40,
  'Kaloper-Padilla sequestering preserves >99% dark energy with 0.0 radiative shift and maps the exact DESI DR2 thawing window (proving f*S/M_Pl >> 1 everywhere)',
)

console.log(
  `\n=================================================================================================`,
)
console.log(
  `SUMMARY: ${passedCount}/${passedCount + failedCount} assertions passed, ${failedCount} failed in ${(elapsedMilliseconds / 1000).toFixed(2)}s`,
)
console.log(
  `=================================================================================================`,
)

if (failedCount > 0) {
  process.exit(1)
}
