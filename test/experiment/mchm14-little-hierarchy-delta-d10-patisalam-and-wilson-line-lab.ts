// =================================================================================================
// TEST SUITE: LAB 9E - DISCRETE DELTA D = 10 PATI-SALAM, TWO-THROAT PLANCK MATCHING,
//             MCHM_{14} LITTLE HIERARCHY, AND T^6 / Z_{12}-I ORDER-3 WILSON LINES
// =================================================================================================
// Run:
//   npx tsx --no-warnings=ExperimentalWarning test/experiment/mchm14-little-hierarchy-delta-d10-patisalam-and-wilson-line-lab.ts
// =================================================================================================

import {
  runLab9EMchm14DeltaD10AndWilsonLineLab,
  type DiscreteDepthLockedEvaluation,
} from '../../code/physics/mchm14-little-hierarchy-delta-d10-patisalam-and-wilson-line-lab'
import { formatRational } from '../../code/physics/t6-z12-twisted-anomalies-and-z24-flux-quantization-lab'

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

function formatFixed(value: number, digits = 3): string {
  if (!Number.isFinite(value)) return 'NONE'
  return value.toFixed(digits)
}

function formatExponential(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return 'NONE'
  return value.toExponential(digits)
}

function printDiscreteDepthRow(row: DiscreteDepthLockedEvaluation): void {
  const shortCandidate = row.candidateId.includes('A14') ? 'A14(44)' : 'A12(46)'
  const shortAnchor = row.ultravioletAnchorId.padEnd(22)
  console.log(
    `${shortCandidate} | ${shortAnchor} | (${row.gutDepthDeltaD},${String(row.patiSalamDepthDeltaD).padStart(2)}) | ${formatExponential(row.lockedGutScaleGeV, 2).padStart(8)} | ${formatExponential(row.lockedPatiSalamScaleGeV, 2).padStart(8)} | ${formatFixed(row.solvedAlphaStrongAtZ, 4)} (${formatFixed(row.solvedAlphaStrongPullSigma, 2).padStart(6)}s) | ${formatFixed(row.solvedRightHandedMismatchAtGut, 2).padStart(6)} | ${formatFixed(row.pdgThreeCouplingSpreadAtGut, 2).padStart(5)} (${formatFixed(row.pdgRequiredThresholdPercent, 2).padStart(5)}%) | ${formatExponential(row.protonLifetimeConservativeYears, 2).padStart(8)} | ${formatExponential(row.protonLifetimeJlqcdYears, 2).padStart(8)} | ${formatExponential(row.seesawMassDim5AtGutGeV, 2).padStart(8)} | ${row.passesJointClosureConservative ? 'PASS(C)' : row.passesJointClosureJlqcd ? 'PASS(J)' : '---'}`,
  )
}

const startedMilliseconds = Date.now()
const report = runLab9EMchm14DeltaD10AndWilsonLineLab()
const elapsedMilliseconds = Date.now() - startedMilliseconds

// =================================================================================================
// EXPERIMENT 9E.1 OUTPUT
// =================================================================================================
console.log(
  '=================================================================================================',
)
console.log('EXPERIMENT 9E.1: DISCRETE THROAT 1 DEPTH LOCKING & TWO-THROAT PLANCK-MASS MATCHING')
console.log(
  '=================================================================================================',
)
const report9E1 = report.experiment9E1
console.log(
  `Free-scale cross-check A14 (N_S=44): M_PS=${report9E1.freeScaleCrossCheckCandidateA14.patiSalamScaleGeV.toExponential(3)} GeV, M_GUT=${report9E1.freeScaleCrossCheckCandidateA14.gutScaleGeV.toExponential(3)} GeV, aG^-1=${report9E1.freeScaleCrossCheckCandidateA14.inverseAlphaGut.toFixed(2)}, tau_p(cons)=${report9E1.freeScaleCrossCheckCandidateA14.protonLifetimeConservativeYears.toExponential(2)} yr, B_1(0)=${report9E1.freeScaleCrossCheckCandidateA14.flatSpaceB1.toFixed(3)}`,
)
console.log(
  `Free-scale cross-check A12 (N_S=46): M_PS=${report9E1.freeScaleCrossCheckCandidateA12.patiSalamScaleGeV.toExponential(3)} GeV, M_GUT=${report9E1.freeScaleCrossCheckCandidateA12.gutScaleGeV.toExponential(3)} GeV, aG^-1=${report9E1.freeScaleCrossCheckCandidateA12.inverseAlphaGut.toFixed(2)}, tau_p(cons)=${report9E1.freeScaleCrossCheckCandidateA12.protonLifetimeConservativeYears.toExponential(2)} yr, tau_p(JLQ)=${report9E1.freeScaleCrossCheckCandidateA12.protonLifetimeJlqcdYears.toExponential(2)} yr, B_1(0)=${report9E1.freeScaleCrossCheckCandidateA12.flatSpaceB1.toFixed(3)}`,
)

console.log('\n--- Canonical 3-Anchor Discrete Grid: (Delta D_GUT, Delta D_PS) in {4,5} x {9,10,11,12} ---')
console.log(
  'Cand    | UV Anchor              | (dG,dP) | M_GUT    | M_PS     | alpha_s (pull)  | d2R    | PDG miss (%)  | tau_p(C) | tau_p(J) | M_R(d5)  | Status',
)
for (const row of report9E1.canonicalLockedGridRows) {
  printDiscreteDepthRow(row)
}

console.log('\n--- Two-Throat Fixed-(k/M_5) 2^{-1/2}-Shifted UV Anchors (Best Subset: PDG spread < 3.0) ---')
for (const row of report9E1.twoThroatShiftedAnchorRows) {
  if (row.pdgThreeCouplingSpreadAtGut < 3.0) {
    printDiscreteDepthRow(row)
  }
}

console.log(
  `\nBest Canonical A14: ${report9E1.bestCanonicalCandidateA14Row.ultravioletAnchorId} (${report9E1.bestCanonicalCandidateA14Row.gutDepthDeltaD},${report9E1.bestCanonicalCandidateA14Row.patiSalamDepthDeltaD}) -> ${report9E1.bestCanonicalCandidateA14Row.verdict}`,
)
console.log(
  `Best Canonical A12: ${report9E1.bestCanonicalCandidateA12Row.ultravioletAnchorId} (${report9E1.bestCanonicalCandidateA12Row.gutDepthDeltaD},${report9E1.bestCanonicalCandidateA12Row.patiSalamDepthDeltaD}) -> ${report9E1.bestCanonicalCandidateA12Row.verdict}`,
)
console.log(
  `Best 2-Throat Shifted A14: ${report9E1.bestTwoThroatShiftedCandidateA14Row.ultravioletAnchorId} (${report9E1.bestTwoThroatShiftedCandidateA14Row.gutDepthDeltaD},${report9E1.bestTwoThroatShiftedCandidateA14Row.patiSalamDepthDeltaD}) -> ${report9E1.bestTwoThroatShiftedCandidateA14Row.verdict}`,
)

console.log('\n--- Exact Two-Throat 4D Planck-Mass Matching Audit ---')
console.log(
  `Asymptotic ratios: (M_5/k)_2/(M_5/k)_1 = 2^{-1/3} = ${report9E1.exactAsymptoticM5OverKShiftRatio.toFixed(6)}, (k/M_Pl)_2/(k/M_Pl)_1 = 2^{-1/2} = ${report9E1.exactAsymptoticKOverPlanckShiftRatio.toFixed(6)}`,
)
console.log(
  `5D NDA ceilings on k_UV / M_{Pl,red}: strict (k/M_5 <= 1): 1-throat=${report9E1.ndaStrictCurvatureCeilingSingleThroatKOverPlanck.toFixed(4)} -> 2-throat=${report9E1.ndaStrictCurvatureCeilingTwoThroatKOverPlanck.toFixed(4)} | Ricci (|R_5|/L_5^2 <= 1): 1-throat=${report9E1.ndaRicciCeilingSingleThroatKOverPlanck.toFixed(4)} -> 2-throat=${report9E1.ndaRicciCeilingTwoThroatKOverPlanck.toFixed(4)}`,
)
console.log(
  'Anchor                       | V_{1+2}  | (M5/k)_1 | (M5/k)_2 | ratio   | (k/M5)_2 | L5/k(2) | |R5|/L5^2 | shifted k/MPl | d34 M_IR[GeV]',
)
for (const row of report9E1.twoThroatPlanckAnchorRows) {
  console.log(
    `${row.anchorId.padEnd(28)} | ${row.twoThroatVolumeFactor.toFixed(6)} | ${row.singleThroatM5OverK.toFixed(4).padStart(8)} | ${row.twoThroatM5OverK.toFixed(4).padStart(8)} | ${row.m5OverKShiftRatio.toFixed(5)} | ${row.twoThroatKOverM5.toFixed(4).padStart(8)} | ${row.twoThroatNdaCutoffOverK.toFixed(2).padStart(7)} | ${row.twoThroatCurvatureRatioRicciOverLambda5Squared.toFixed(5).padStart(9)} | ${row.fixedCurvatureRatioShiftedKOverPlanck.toFixed(5).padStart(13)} | ${row.shiftedThroatTwoDepth34IrGeV.toFixed(1).padStart(13)}`,
  )
}

// =================================================================================================
// EXPERIMENT 9E.2 OUTPUT
// =================================================================================================
console.log(
  '\n=================================================================================================',
)
console.log('EXPERIMENT 9E.2: SYMMETRIC 14-PLET MCHM_{14} (SO(5)/SO(4) A_5 GHU, N_S = 0) VS MCHM_5')
console.log(
  '=================================================================================================',
)
const report9E2 = report.experiment9E2
const groupTheory = report9E2.groupTheoryVerification
console.log(
  `SO(5) 5x5 matrix verification: projErr(t_L)=${groupTheory.maximumMatrixProjectionErrorTopLeft.toExponential(2)}, projErr(b_L)=${groupTheory.maximumMatrixProjectionErrorBottomLeft.toExponential(2)}, projErr(t_R)=${groupTheory.maximumMatrixProjectionErrorTopRight.toExponential(2)}, yukawaErr=${groupTheory.maximumMatrixYukawaOverlapError.toExponential(2)}, unitarityErr=${groupTheory.maximumUnitaritySumError.toExponential(2)}, P_LR(b_L)=${groupTheory.custodialPlrBottomLeftEigenvaluePreserved}, SO(5) shift=${groupTheory.maximumSo5GoldstoneShiftResidual.toExponential(2)}`,
)
console.log(
  `Global invariants: max IFT-vs-Direct-Bisection err = ${report9E2.maximumImplicitVsBisectionError.toExponential(2)}, max SO(5) restoration residual = ${report9E2.maximumSo5RestorationResidual.toExponential(2)} | gauge floors: 3.46 TeV=${report9E2.irreducibleGaugeLoopTuningFloorAt3460GeV.toFixed(1)}, 2.45 TeV=${report9E2.irreducibleGaugeLoopTuningFloorAt2446GeV.toFixed(1)}`,
)
console.log(
  '\nBenchmark                          | g_*   | f[GeV] | c_u   | c_q    | M_1    | M_4    | M_9   | m_H[GeV] | m_t[GeV] | T1/X53/T9 [GeV]       | dS_tot | dT_IR   | 1/xi  | BG_IFT | BG_FD  | 4D_eps | vs M5  | vs Elem | Viable',
)
for (const row of report9E2.benchmarkRows) {
  const tuningAudit = row.barbieriGiudiceAudit
  const partners = `${row.topPartnerSingletMassGeV.toFixed(0)}/${row.topPartnerFourpletMassGeV.toFixed(0)}/${row.topPartnerNinepletMassGeV.toFixed(0)}`
  const viable = row.passesLhcTopPartnerBound && row.passesLhcXiBound && row.passesEwptDeltaS
  console.log(
    `${row.benchmarkId.padEnd(34)} | ${row.bulkCouplingGStar.toFixed(2).padStart(5)} | ${row.decayConstantFGeV.toFixed(0).padStart(6)} | ${row.bulkMassCu.toFixed(2).padStart(5)} | ${row.bulkMassCq.toFixed(3).padStart(6)} | ${row.solvedIrMixingM1.toFixed(3).padStart(6)} | ${row.solvedIrMixingM4.toFixed(3).padStart(6)} | ${row.solvedIrMixingM9.toFixed(2).padStart(5)} | ${row.solvedHiggsMassGeV.toFixed(2).padStart(8)} | ${row.solvedRunningTopMassGeV.toFixed(2).padStart(8)} | ${partners.padEnd(21)} | ${row.deltaSTotal.toFixed(4)} | ${row.deltaTOneLoopIrLog.toFixed(4).padStart(7)} | ${row.minimalTuningFloorOneOverXi.toFixed(1).padStart(5)} | ${tuningAudit.maximumTuningImplicitTheorem.toFixed(1).padStart(6)} | ${tuningAudit.dominantParameterDirectBisectionTuning.toFixed(1).padStart(6)} | ${tuningAudit.sensitivityFourDEftEpsilonQ.toFixed(1).padStart(6)} | ${row.tuningReductionVsBestMchm5.toFixed(2).padStart(5)}x | ${row.tuningReductionVsElementaryHiggs.toFixed(2).padStart(6)}x | ${viable}`,
  )
  console.log(
    `    BG breakdown: c_q=${tuningAudit.sensitivityBulkMassCq.toFixed(1)} (5D/4D=${tuningAudit.fiveDToFourDWarpAmplificationCq.toFixed(2)}x, eps_q=${tuningAudit.sensitivityFourDEftEpsilonQ.toFixed(1)}), c_u=${tuningAudit.sensitivityBulkMassCu.toFixed(1)}, M_1=${tuningAudit.sensitivityIrMixingM1.toFixed(1)}, M_4=${tuningAudit.sensitivityIrMixingM4.toFixed(1)}, M_9=${tuningAudit.sensitivityIrMixingM9.toFixed(1)}, g_*=${tuningAudit.sensitivityBulkCouplingGStar.toFixed(1)}, M_IR=${tuningAudit.sensitivityIrScaleGeV.toFixed(1)} | dom=${tuningAudit.dominantParameterName} (err=${tuningAudit.implicitVsDirectBisectionRelativeError.toExponential(2)})`,
  )
}
console.log(
  `\nBest canonical MCHM_14 (3.46 TeV): ${report9E2.bestViableCanonicalBenchmarkRow.benchmarkId} -> ${report9E2.bestViableCanonicalBenchmarkRow.verdict}`,
)
console.log(
  `Best 2-throat MCHM_14 (2.45 TeV):  ${report9E2.bestViableTwoThroatBenchmarkRow.benchmarkId} -> ${report9E2.bestViableTwoThroatBenchmarkRow.verdict}`,
)
console.log(`Strong-bulk (g_* >= 5.0) LHC-viable canonical MCHM_14 count: ${report9E2.strongBulkLhcClearanceCount}`)

// =================================================================================================
// EXPERIMENT 9E.3 OUTPUT
// =================================================================================================
console.log(
  '\n=================================================================================================',
)
console.log('EXPERIMENT 9E.3: T^6 / Z_{12}-I ORDER-3 DISCRETE WILSON-LINE BREAKING ON F_4 x A_2')
console.log(
  '=================================================================================================',
)
const report9E3 = report.experiment9E3
const torsionProof = report9E3.torsionAndKacProof
console.log(
  `Exact SNF(I_6 - Theta): F_4 x A_2 = [${torsionProof.smithNormalFormF4TimesA2.join(', ')}], E_6 = [${torsionProof.smithNormalFormE6.join(', ')}] => torsion strictly Z_3 = ${torsionProof.wilsonLineTorsionGroupIsStrictlyZ3}, zero order-2 Wilson lines = ${torsionProof.zeroOrderTwoWilsonLinesExist}`,
)
console.log('Kac classification of ALL 5 proper order-3 subgroups of E_6:')
for (const entry of torsionProof.kacOrderThreeE6SubgroupsVerified) {
  console.log(
    `  ${entry.subgroupLabel.padEnd(28)} | roots=${String(entry.rootCount).padStart(2)} | 3*W_3 = (${entry.witnessWilsonLineOver3.join(', ')})`,
  )
}
console.log(
  `Zero-Wilson-line regression vs Lab 9C: passed=${report9E3.zeroWilsonLineRegressionMatchesLab9C} (std emb=${report9E3.zeroWilsonLineStandardEmbedding27Count}x27+${report9E3.zeroWilsonLineStandardEmbedding27BarCount}x27bar; Model B baseline=${report9E3.zeroWilsonLineModelBBaselineStates} states, ${report9E3.zeroWilsonLineModelBBaselineSinglets} singlets)`,
)

console.log('\n--- Exact BigInt/BigRational Wilson-Line Model Catalog on F_4 x A_2 ---')
for (const model of report9E3.wilsonLineModels) {
  const greenSchwarz = model.greenSchwarzAudit
  const greenSchwarzLabel = greenSchwarz.hasAnomalousU1
    ? `U(1)_A C_GS=${formatRational(greenSchwarz.commonGreenSchwarzConstant)} (exact=${greenSchwarz.allGreenSchwarzRatiosMatchExactly})`
    : `anomaly-free (exact=${greenSchwarz.allGreenSchwarzRatiosMatchExactly})`
  console.log(`\n  [${model.modelId}] ${model.modelName}`)
  console.log(
    `    Gauge: ${model.fullGaugeLabel} | modInv=${model.modularInvariancePassed} (12dV=${formatRational(model.twelveTimesShiftLevelMismatch)}, 3W^2=${formatRational(model.threeTimesWilsonLineSquared)}, 3VW=${formatRational(model.threeTimesShiftDotWilsonLine)})`,
  )
  console.log(
    `    Checks: CPT=${model.cptConjugacyExactAcrossAllFixedPoints} | intMult=${model.allMultiplicitiesExactNonNegativeIntegers} | phases=${model.allLevelMatchingPhasesExact} | SU(N)^3=0:${model.allPureNonAbelianCubicAnomaliesZero} | GS: ${greenSchwarzLabel}`,
  )
  console.log(
    `    States: total=${model.totalLeftChiralStates} (untwisted=${model.untwistedLeftChiralStates}, twisted=${model.twistedLeftChiralStates}, non-singlet=${model.observableNonSingletLeftStates}, singlets=${model.observableSingletLeftStates}) | reduction vs W_3=0: ${model.exoticReductionPercentVsZeroWilsonLine.toFixed(1)}%`,
  )
  console.log(`    Generations: ${model.generationCountNote}`)
  console.log(`    Splitting:   ${model.colorTripletSplittingNote}`)
  const representationList = model.observableRepresentations
    .filter((entry) => entry.totalDimension > 1)
    .slice(0, 10)
    .map(
      (entry) =>
        `${entry.totalMultiplicity}x${entry.representationSignature}[U:${entry.untwistedMultiplicity},T:${entry.twistedMultiplicity}]`,
    )
    .join(', ')
  console.log(`    Non-singlet reps: ${representationList || 'none'}`)
}

// =================================================================================================
// FAIL-CLOSED SCIENTIFIC INVARIANT ASSERTIONS
// =================================================================================================

// 9E.1 Assertions
assertCondition(
  Math.abs(report9E1.freeScaleCrossCheckCandidateA14.gutScaleGeV - 1.10e16) / 1.10e16 < 0.02 &&
    Math.abs(report9E1.freeScaleCrossCheckCandidateA14.patiSalamScaleGeV - 4.30e13) / 4.30e13 <
      0.02 &&
    report9E1.freeScaleCrossCheckCandidateA14.frgSafe,
  '9E.1 free-scale cross-check reproduces Lab 9A CAND_A14 (M_GUT=1.10e16, M_PS=4.30e13, FRG-safe)',
)
assertCondition(
  Math.abs(report9E1.freeScaleCrossCheckCandidateA12.gutScaleGeV - 3.83e15) / 3.83e15 < 0.02 &&
    Math.abs(report9E1.freeScaleCrossCheckCandidateA12.patiSalamScaleGeV - 3.42e13) / 3.42e13 <
      0.02 &&
    report9E1.freeScaleCrossCheckCandidateA12.frgSafe,
  '9E.1 free-scale cross-check reproduces Lab 9A CAND_A12 (M_GUT=3.83e15, M_PS=3.42e13, FRG-safe)',
)
assertCondition(
  report9E1.canonicalLockedGridRows.length === 48,
  '9E.1 evaluates all 2 candidates x 3 UV anchors x 2 Delta D_GUT x 4 Delta D_PS = 48 discrete points',
  `count=${report9E1.canonicalLockedGridRows.length}`,
)
assertCondition(
  report9E1.bestCanonicalCandidateA14Row.passesJointClosureConservative &&
    report9E1.bestCanonicalCandidateA14Row.frgSafe &&
    report9E1.bestCanonicalCandidateA14Row.passesSuperKConservative,
  '9E.1 CAND_A14 achieves unconditional joint discrete-depth closure (FRG + Super-K cons + alpha_s <= 2s + 2R <= 1)',
  report9E1.bestCanonicalCandidateA14Row.verdict,
)
assertCondition(
  Math.abs(report9E1.exactAsymptoticM5OverKShiftRatio - Math.pow(2, -1 / 3)) < 1e-14 &&
    Math.abs(report9E1.exactAsymptoticKOverPlanckShiftRatio - Math.SQRT1_2) < 1e-14,
  '9E.1 exact two-throat Planck-mass shift ratios equal 2^{-1/3} and 2^{-1/2}',
)
assertCondition(
  report9E1.twoThroatPlanckAnchorRows
    .filter((row) => !row.anchorId.startsWith('reduced_planck'))
    .every(
      (row) =>
        row.staysBelowStrictCurvatureBoundKOverM5Leq1 &&
        row.staysDeepInsideFiveDNdaPerturbativeWindow,
    ),
  '9E.1 two-throat matching keeps k = 0.231 M_{Pl,red} and Lambda_spec deeply inside 5D NDA perturbative window',
)

// 9E.2 Assertions
assertCondition(
  groupTheory.maximumMatrixProjectionErrorTopLeft < 1e-14 &&
    groupTheory.maximumMatrixProjectionErrorBottomLeft < 1e-14 &&
    groupTheory.maximumMatrixProjectionErrorTopRight < 1e-14 &&
    groupTheory.maximumMatrixYukawaOverlapError < 1e-14 &&
    groupTheory.maximumUnitaritySumError < 1e-14 &&
    groupTheory.maximumSo5GoldstoneShiftResidual < 1e-14 &&
    groupTheory.custodialPlrBottomLeftEigenvaluePreserved,
  '9E.2 explicit 5x5 SO(5) 14 = 1 + 4 + 9 decomposition, Yukawa overlaps, P_LR(b_L), and shift symmetry verified to < 1e-14',
)
assertCondition(
  report9E2.maximumSo5RestorationResidual < 1e-14,
  '9E.2 holographic MCHM_{14} form factors preserve exact Goldstone shift symmetry (< 1e-14)',
  `max=${report9E2.maximumSo5RestorationResidual}`,
)
assertCondition(
  report9E2.maximumImplicitVsBisectionError < 1e-4,
  '9E.2 Barbieri-Giudice tuning IFT matches independent direct finite-difference bisection to < 1e-4 across all benchmarks',
  `maxErr=${report9E2.maximumImplicitVsBisectionError}`,
)
assertCondition(
  report9E2.benchmarkRows.every(
    (row) =>
      Math.abs(row.solvedVevGeV - 246.22) < 0.05 &&
      Math.abs(row.solvedHiggsMassGeV - 125.25) < 0.1,
  ),
  '9E.2 every MCHM_{14} benchmark reproduces exact v = 246.22 GeV and m_H = 125.25 GeV',
)
assertCondition(
  report9E2.strongBulkLhcClearanceCount >= 6 &&
    report9E2.bestViableCanonicalBenchmarkRow.passesLhcTopPartnerBound &&
    report9E2.bestViableCanonicalBenchmarkRow.passesLhcXiBound &&
    report9E2.bestViableCanonicalBenchmarkRow.passesEwptDeltaS &&
    report9E2.bestViableCanonicalBenchmarkRow.barbieriGiudiceAudit.maximumTuningImplicitTheorem <
      report9E2.mchm5Z24TuningReference,
  '9E.2 canonical MCHM_{14} clears strong-bulk LHC (1, 4, 9 partners >= 1.5 TeV) and improves Z/24 Delta_BG over MCHM_5 (368.6)',
  report9E2.bestViableCanonicalBenchmarkRow.verdict,
)
assertCondition(
  report9E2.bestViableTwoThroatBenchmarkRow.passesLhcTopPartnerBound &&
    report9E2.bestViableTwoThroatBenchmarkRow.passesLhcXiBound &&
    report9E2.bestViableTwoThroatBenchmarkRow.passesEwptDeltaS &&
    report9E2.bestViableTwoThroatBenchmarkRow.barbieriGiudiceAudit.maximumTuningImplicitTheorem <
      report9E2.mchm5BestViableTuningReference,
  '9E.2 two-throat shifted (2.45 TeV) MCHM_{14} clears ALL LHC/EWPT bounds and beats MCHM_5 (216.7)',
  report9E2.bestViableTwoThroatBenchmarkRow.verdict,
)

// 9E.3 Assertions
assertCondition(
  torsionProof.wilsonLineTorsionGroupIsStrictlyZ3 &&
    torsionProof.zeroOrderTwoWilsonLinesExist &&
    torsionProof.kacOrderThreeE6SubgroupsVerified.length === 5 &&
    !torsionProof.canSingleOrderThreeWilsonLineBreakE6DirectlyToGsm,
  '9E.3 exact SNF proves torsion Z_3 on both F_4 x A_2 and E_6 and Kac theorem verifies all 5 proper order-3 E_6 subgroups',
)
assertCondition(
  report9E3.zeroWilsonLineRegressionMatchesLab9C,
  '9E.3 W_3 = 0 regression matches Lab 9C bit-for-bit on F_4 x A_2',
)
assertCondition(
  report9E3.allModelsPassModularInvarianceAndGreenSchwarz,
  '9E.3 all Wilson-line models pass exact modular invariance, CPT conjugacy across n_3 in {0,1,2}, integer multiplicities, and 4D Green-Schwarz universality',
)
assertCondition(
  report9E3.allModelsPassPureNonAbelianCubicAnomalyFree,
  '9E.3 every SU(N) (N >= 3) gauge factor has exact vanishing pure cubic anomaly Tr(T_{SU(N)}^3) = 0 in BigRational',
)
const verifiedGaugeGroups = new Set(
  report9E3.wilsonLineModels.map((model) => model.observableGaugeLabel),
)
assertCondition(
  verifiedGaugeGroups.has('SO(10)') &&
    verifiedGaugeGroups.has('SU(3) x SU(3) x SU(3)') &&
    verifiedGaugeGroups.has('SU(5) x SU(2)') &&
    verifiedGaugeGroups.has('SU(6)') &&
    verifiedGaugeGroups.has('SO(8)') &&
    verifiedGaugeGroups.has('SU(3) x SU(2)'),
  '9E.3 catalog explicitly verifies all 5 Kac order-3 E_6 subgroups plus direct G_SM comparison',
  `found=[${Array.from(verifiedGaugeGroups).join(', ')}]`,
)

console.log(
  '\n=================================================================================================',
)
console.log(
  `LAB 9E VERIFICATION SUMMARY: PASSED=${passedCount} | FAILED=${failedCount} | elapsed=${elapsedMilliseconds} ms`,
)
console.log(
  '=================================================================================================',
)

if (failedCount > 0) {
  process.exit(1)
}
