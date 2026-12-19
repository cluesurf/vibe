// =================================================================================================
// TEST SUITE: FRG-SAFE PATI-SALAM UNIFICATION AND SO(5)/SO(4) GAUGE-HIGGS UNIFICATION LABORATORY
// =================================================================================================
// Run:
//   npx tsx --no-warnings=ExperimentalWarning test/experiment/frg-safe-patisalam-and-gauge-higgs-unification-lab.ts
// =================================================================================================

import {
  DISCRETE_THROAT_SCALES,
  UNIFICATION_ANCHORS,
  evaluateHolographicMchm5Potential,
  runFrgSafePatiSalamAndGaugeHiggsLab,
} from '../../code/physics/frg-safe-patisalam-and-gauge-higgs-unification-lab'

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

function formatFixed(value: number, digits = 4): string {
  if (!Number.isFinite(value)) return 'NONE'
  return value.toFixed(digits)
}

function formatExponential(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return 'NONE'
  return value.toExponential(digits)
}

const startedMilliseconds = Date.now()
const report = runFrgSafePatiSalamAndGaugeHiggsLab()
const elapsedMilliseconds = Date.now() - startedMilliseconds

// =================================================================================================
// PART 1: THROAT 1 FRG-SAFE PATI-SALAM UNIFICATION
// =================================================================================================
console.log(
  '=================================================================================================',
)
console.log('PART 1: THROAT 1 FRG-SAFE PATI-SALAM UNIFICATION AND 5D ORBIFOLD AUDIT')
console.log(
  '=================================================================================================',
)

const decoupling = report.part1PatiSalam.quarkDecoupling
console.log(
  `SM 2-loop matrix check error: ${decoupling.smTwoLoopMatrixVerificationError.toExponential(2)}`,
)
console.log(
  `6->5->4->3 QCD decoupling: alpha_s(m_t, 5f)=${decoupling.alphaStrongAtTopFiveFlavor.toFixed(5)}, alpha_s(m_t, 6f)=${decoupling.alphaStrongAtTopSixFlavor.toFixed(5)} (shift=${decoupling.twoLoopTopMatchingShift.toExponential(2)})`,
)
console.log(
  `Downward QCD thresholds: alpha_s(m_b, 4f)=${decoupling.alphaStrongAtBottomFourFlavor.toFixed(4)}, alpha_s(m_c, 3f)=${decoupling.alphaStrongAtCharmThreeFlavor.toFixed(4)}, alpha_s(m_tau)=${decoupling.alphaStrongAtTauGeV.toFixed(4)}`,
)
console.log(
  `2-loop Lambda_QCD: Lambda^(5)=${decoupling.lambdaQcdFiveFlavorMeV.toFixed(1)} MeV, Lambda^(4)=${decoupling.lambdaQcdFourFlavorMeV.toFixed(1)} MeV, Lambda^(3)=${decoupling.lambdaQcdThreeFlavorMeV.toFixed(1)} MeV`,
)
console.log(
  `Discrete throat scales: Delta D=5 -> M_GUT=${DISCRETE_THROAT_SCALES.gutScaleGeV.toExponential(3)} GeV (kL=${DISCRETE_THROAT_SCALES.gutLogWarpKL.toFixed(4)}), Delta D=16 -> M_PS=${DISCRETE_THROAT_SCALES.patiSalamScaleGeV.toExponential(3)} GeV (kL=${DISCRETE_THROAT_SCALES.patiSalamLogWarpKL.toFixed(4)})`,
)

console.log('\n--- Baseline (Superseded) and Candidate A (Fundamental Doublet + 45_H Submultiplets) ---')
console.log(
  'Candidate                     | N_S | (b_4, b_2L, b_2R)        | M_PS [GeV] | M_GUT [GeV] | aG^-1 | tau_p(cons) | tau_p(JLQ) | M_R(d5)   | B_1(0) | g_*    | lam_*   | th_1  | FRG',
)
for (const row of report.part1PatiSalam.baselineAndCandidateARows) {
  const [b4, b2L, b2R] = row.oneLoopBetas4C2L2R
  console.log(
    `${row.candidateId.padEnd(29)} | ${String(row.totalRealScalarCount).padStart(3)} | (${b4.toFixed(2).padStart(6)},${b2L.toFixed(2).padStart(6)},${b2R.toFixed(2).padStart(6)}) | ${formatExponential(row.patiSalamScaleGeV, 2).padStart(10)} | ${formatExponential(row.gutScaleGeV, 2).padStart(11)} | ${formatFixed(row.inverseAlphaGut, 2).padStart(5)} | ${formatExponential(row.protonLifetimeConservativeYears, 2).padStart(11)} | ${formatExponential(row.protonLifetimeJlqcdYears, 2).padStart(10)} | ${formatExponential(row.seesawMassDim5AtGutGeV, 2).padStart(9)} | ${row.frgPatiSalam.flatSpaceB1.toFixed(2).padStart(6)} | ${formatFixed(row.frgPatiSalam.gStar, 3).padStart(6)} | ${formatFixed(row.frgPatiSalam.lambdaStar, 3).padStart(7)} | ${formatFixed(row.frgPatiSalam.theta1Real, 2).padStart(5)} | ${row.frgPatiSalam.strictlyInsidePhysicalWindow ? 'SAFE' : row.frgPatiSalam.branchClass}`,
  )
  console.log(
    `    locked dD=5,16 alpha_s(M_Z)=${formatFixed(row.predictedAlphaStrongAtZFromDiscreteThroat, 4)} (${formatFixed(row.discreteThroatAlphaStrongPullSigma, 1)}s) | m_nu(d5,y_t)=${formatExponential(row.seesawNeutrinoMassAtGutEv, 2)} eV | ${row.verdict}`,
  )
}

console.log('\n--- Candidate B (Pure 5D S^1/(Z_2 x Z_2\') Orbifold Breaking, N_S = 4 or 10) ---')
console.log(
  'Candidate                     | N_S | dD | kkDiffBetas              | free M_PS  | free M_GUT | locked a_s | pull(s) | missUV | tau_p(cons) | Verdict',
)
for (const row of report.part1PatiSalam.candidateBFiveDOrbifoldRows) {
  const [bA, bB, bC] = row.kkDifferentialBetas
  console.log(
    `${row.candidateId.padEnd(29)} | ${String(row.lightScalarCount).padStart(3)} | ${String(row.throatDepthDeltaD).padStart(2)} | (${bA.toFixed(2).padStart(6)},${bB.toFixed(2).padStart(6)},${bC.toFixed(2).padStart(6)}) | ${formatExponential(row.freeUnificationIntermediateGeV, 2).padStart(10)} | ${formatExponential(row.freeUnificationGutGeV, 2).padStart(10)} | ${formatFixed(row.lockedThroatPredictedAlphaStrongAtZ, 4).padStart(10)} | ${formatFixed(row.lockedThroatAlphaStrongPullSigma, 1).padStart(7)} | ${formatFixed(row.lockedThroatCouplingMissAtUv, 2).padStart(6)} | ${formatExponential(row.protonLifetimeConservativeYears, 2).padStart(11)} | ${row.passesSuperKConservative && row.passesAlphaStrongWithin3Sigma ? 'PASS' : 'WALL'}`,
  )
  console.log(`    ${row.verdict}`)
}

console.log(
  `\nPart 1 summary: bestFrgSafeCandidateAId=${report.part1PatiSalam.bestFrgSafeCandidateAId}, highestProtonLifetimeFrgSafeCandidateAId=${report.part1PatiSalam.highestProtonLifetimeFrgSafeCandidateAId}, anyA_cons=${report.part1PatiSalam.anyCandidateAPassesJointFrgAndSuperKConservative}, anyA_JLQCD=${report.part1PatiSalam.anyCandidateAPassesJointFrgAndSuperKJlqcd}, anyB=${report.part1PatiSalam.anyCandidateBPassesAlphaStrongAndSuperK}`,
)

// =================================================================================================
// PART 2: THROAT 2 SO(5)/SO(4) GAUGE-HIGGS UNIFICATION
// =================================================================================================
console.log(
  '\n=================================================================================================',
)
console.log('PART 2: THROAT 2 SO(5)/SO(4) GAUGE-HIGGS UNIFICATION (A_5 HIGGS, N_S = 0)')
console.log(
  '=================================================================================================',
)
const part2 = report.part2GaugeHiggs
console.log(
  `Special-function verification: Bessel Wronskian max err=${part2.modifiedBesselWronskianMaximumError.toExponential(2)}, Fermion transfer Wronskian max err=${part2.fermionTransferWronskianMaximumError.toExponential(2)}, 4D CW limit err=${part2.colemanWeinberg4DLimitMaximumError.toExponential(2)}`,
)
console.log(
  `Bulk coupling landmarks: matched g_*(dD=34)=${part2.perturbativeMatchedGStarDepth34.toFixed(4)}, matched g_*(dD=35)=${part2.perturbativeMatchedGStarDepth35.toFixed(4)}, NDA strong limit 4pi/sqrt(3)=${part2.ndaStrongBulkLimitGStar.toFixed(4)}`,
)

console.log('\n--- Warped AdS_5 Decay Constant f = 2 M_IR / (g_5 sqrt(k)) and Misalignment Sweep ---')
console.log(
  'Throat (M_IR)  | g_*    | r_UV>=0 | f [GeV] | xi      | 1/xi   | dS_tot | dT_IR   | LHC_xi | Tag',
)
for (const row of part2.couplingSweepRows) {
  const shortThroat = `dD=${row.deltaD} ${(row.irScaleGeV / 1000).toFixed(2)}TeV`
  console.log(
    `${shortThroat.padEnd(14)} | ${row.bulkCouplingGStar.toFixed(3).padStart(6)} | ${String(row.uvBraneKineticTermPositive).padEnd(7)} | ${row.decayConstantFGeV.toFixed(1).padStart(7)} | ${row.misalignmentXi.toFixed(5).padStart(7)} | ${row.minimalTuningFloorOneOverXi.toFixed(1).padStart(6)} | ${row.deltaSTotal.toFixed(4).padStart(6)} | ${row.deltaTOneLoopIrLog.toFixed(4).padStart(7)} | ${String(row.passesLhcHiggsCouplingXiBound).padEnd(6)} | ${row.bulkCouplingTag}`,
  )
}

console.log('\n--- Exact 64-pt Gauss-Legendre MCHM_5 Holographic Potential & Barbieri-Giudice Tuning ---')
console.log(
  'Benchmark                  | g_*   | f[GeV] | c_q    | M_1   | M_4   | v[GeV] | m_H[GeV] | m_t[GeV] | m_T\'[GeV] | dS_tot | dT_IR  | 1/xi  | BG_max | Elem_Dv | Reduc',
)
for (const row of part2.holographicBenchmarkRows) {
  console.log(
    `${row.benchmarkId.padEnd(26)} | ${row.bulkCouplingGStar.toFixed(2).padStart(5)} | ${row.decayConstantFGeV.toFixed(0).padStart(6)} | ${row.bulkMassCq.toFixed(3).padStart(6)} | ${row.solvedIrMixingM1.toFixed(3).padStart(5)} | ${row.solvedIrMixingM4.toFixed(3).padStart(5)} | ${row.solvedVevGeV.toFixed(2).padStart(6)} | ${row.solvedHiggsMassGeV.toFixed(2).padStart(8)} | ${row.solvedRunningTopMassGeV.toFixed(2).padStart(8)} | ${row.lightestTopPartnerMassGeV.toFixed(0).padStart(9)} | ${row.deltaSTotal.toFixed(4).padStart(6)} | ${row.deltaTOneLoopIrLog.toFixed(4).padStart(6)} | ${row.minimalTuningFloorOneOverXi.toFixed(1).padStart(5)} | ${row.barbieriGiudiceMaximumTuning.toFixed(1).padStart(6)} | ${row.elementaryHiggsTuningDeltaV.toFixed(0).padStart(7)} | ${row.tuningReductionVsElementaryHiggs.toFixed(2).padStart(5)}x`,
  )
  const sens = row.barbieriGiudiceSensitivityByParameter
  console.log(
    `    BG breakdown: c_q=${sens.bulkMassCq.toFixed(1)}, c_u=${sens.bulkMassCu.toFixed(1)}, M_1=${sens.irMixingM1.toFixed(1)}, M_4=${sens.irMixingM4.toFixed(1)}, g_*=${sens.bulkCouplingGStar.toFixed(1)}, M_IR=${sens.irScaleGeV.toFixed(1)} | X53=${row.lightestTopPartnerX53GeV.toFixed(0)}, T1=${row.lightestTopPartnerSingletGeV.toFixed(0)} GeV | alpha=${row.alphaTotalGeV4.toExponential(2)}, beta=${row.betaTotalGeV4.toExponential(2)}`,
  )
}

console.log('\n--- Exact N_S = 0 Type-II Litim 4D FRG Fixed-Point Audit ---')
console.log(
  'Regime                                         | N_S | N_V | B_1(0) | Class                   | g_*    | lam_*   | theta_1 | theta_2 | g(k_UV)  | g(k_UV)/g_* | IR->UV',
)
for (const row of part2.zeroScalarFrgAuditRows) {
  console.log(
    `${row.regimeLabel.padEnd(46)} | ${String(row.scalarCount).padStart(3)} | ${String(row.vectorCount).padStart(3)} | ${row.flatSpaceB1.toFixed(3).padStart(6)} | ${row.branchClass.padEnd(23)} | ${formatFixed(row.gStar, 4).padStart(6)} | ${formatFixed(row.lambdaStar, 4).padStart(7)} | ${formatFixed(row.theta1Real, 2).padStart(7)} | ${formatFixed(row.theta2Real, 2).padStart(7)} | ${formatExponential(row.gAtCutoffUv, 2).padStart(8)} | ${formatExponential(row.gAtCutoffFractionOfGStar, 2).padStart(11)} | ${row.irToUvConverges}`,
  )
}

// =================================================================================================
// FAIL-CLOSED SCIENTIFIC INVARIANT ASSERTIONS
// =================================================================================================

// 1. Special functions & numerical accuracy invariants
assertCondition(
  decoupling.smTwoLoopMatrixVerificationError < 1e-13,
  'SM 2-loop Machacek-Vaughn matrix reproduces exact textbook fractions (< 1e-13)',
  `err=${decoupling.smTwoLoopMatrixVerificationError}`,
)
assertCondition(
  decoupling.lambdaQcdFiveFlavorMeV > 180 &&
    decoupling.lambdaQcdFiveFlavorMeV < 260 &&
    decoupling.lambdaQcdThreeFlavorMeV > 280 &&
    decoupling.lambdaQcdThreeFlavorMeV < 400,
  '6->5->4->3 QCD threshold decoupling reproduces physical Lambda_QCD^{(5,3)}',
  `L5=${decoupling.lambdaQcdFiveFlavorMeV.toFixed(1)}, L3=${decoupling.lambdaQcdThreeFlavorMeV.toFixed(1)}`,
)
assertCondition(
  part2.modifiedBesselWronskianMaximumError < 1e-12,
  'Arbitrary real-order modified Bessel Wronskian I_nu K_{nu+1} + I_{nu+1} K_nu = 1/x (< 1e-12)',
  `err=${part2.modifiedBesselWronskianMaximumError}`,
)
assertCondition(
  part2.fermionTransferWronskianMaximumError < 1e-12,
  'Warped AdS_5 fermion transfer matrix Wronskian F_{++}F_{--} - F_{+-}F_{-+} exact (< 1e-12)',
  `err=${part2.fermionTransferWronskianMaximumError}`,
)
assertCondition(
  part2.colemanWeinberg4DLimitMaximumError < 1e-11,
  '64-point Gauss-Legendre quadrature matches analytic 4D Coleman-Weinberg integral (< 1e-11)',
  `err=${part2.colemanWeinberg4DLimitMaximumError}`,
)

// 2. Part 1 Pati-Salam & FRG invariants
const baselineComplex = report.part1PatiSalam.baselineAndCandidateARows.find(
  (row) => row.candidateId === 'BASELINE_DELTA_R_COMPLEX_PHI',
)!
const candidateA1 = report.part1PatiSalam.baselineAndCandidateARows.find(
  (row) => row.candidateId === 'CAND_A1_NR1_REAL_PHI',
)!
const candidateA2 = report.part1PatiSalam.baselineAndCandidateARows.find(
  (row) => row.candidateId === 'CAND_A2_NR2_REAL_PHI',
)!
const candidateA3 = report.part1PatiSalam.baselineAndCandidateARows.find(
  (row) => row.candidateId === 'CAND_A3_NR1_ADJOINT15',
)!
const candidateA4 = report.part1PatiSalam.baselineAndCandidateARows.find(
  (row) => row.candidateId === 'CAND_A4_NR1_TRIPLET3R',
)!
const candidateA5 = report.part1PatiSalam.baselineAndCandidateARows.find(
  (row) => row.candidateId === 'CAND_A5_NR2_TRIPLET3R',
)!
const candidateA9Boundary = report.part1PatiSalam.baselineAndCandidateARows.find(
  (row) => row.candidateId === 'CAND_A9_NR2_ADJ15_BOUNDARY',
)!
const candidateA12 = report.part1PatiSalam.baselineAndCandidateARows.find(
  (row) => row.candidateId === 'CAND_A12_NR1_20PRIME_6',
)!
const candidateA14 = report.part1PatiSalam.baselineAndCandidateARows.find(
  (row) => row.candidateId === 'CAND_A14_ORBIFOLD_2X20P',
)!

assertCondition(
  baselineComplex.totalRealScalarCount === 68 &&
    !baselineComplex.frgPatiSalam.flatSpaceAntiScreening &&
    baselineComplex.frgPatiSalam.branchClass === 'pole_artifact_screening',
  'Superseded (10bar,1,3)+(1,2,2)_C baseline has N_S = 68 > 58 and fails flat-space FRG anti-screening',
)
assertCondition(
  candidateA1.totalRealScalarCount === 20 &&
    candidateA2.totalRealScalarCount === 36 &&
    candidateA3.totalRealScalarCount === 35 &&
    candidateA4.totalRealScalarCount === 23 &&
    candidateA5.totalRealScalarCount === 39,
  'Exact real scalar counts match: A1=20, A2=36, A3=35, A4=23, A5=39',
)
assertCondition(
  [candidateA1, candidateA2, candidateA3, candidateA4, candidateA5].every(
    (row) =>
      row.frgPatiSalam.strictlyInsidePhysicalWindow &&
      row.exactUnificationExists &&
      row.gutCouplingSpread < 1e-4 &&
      row.passesKaonMuEBound &&
      !row.passesSuperKConservative,
  ),
  'Core doublet + 45_H candidates (N_S in {20, 23, 35, 36, 39}) are strictly FRG-safe and unify cleanly, while honestly exposing the M_GUT < 2e15 GeV proton-decay wall',
)
assertCondition(
  candidateA12.totalRealScalarCount === 46 &&
    candidateA12.frgPatiSalam.strictlyInsidePhysicalWindow &&
    candidateA12.passesSuperKJlqcd &&
    candidateA14.totalRealScalarCount === 44 &&
    candidateA14.passesJointFrgAndSuperKAndKaon &&
    candidateA14.gutScaleGeV > 1.0e16,
  '54_H (20\',1,1)_R extensions break through the proton-decay wall strictly below N_S^{div}=50 (A12 JLQCD pass at N_S=46, A14 unconditional joint pass at N_S=44)',
  `A12_JLQCD=${candidateA12.protonLifetimeJlqcdYears.toExponential(2)}, A14_cons=${candidateA14.protonLifetimeConservativeYears.toExponential(2)}`,
)
assertCondition(
  candidateA9Boundary.totalRealScalarCount === 51 &&
    !candidateA9Boundary.frgPatiSalam.strictlyInsidePhysicalWindow &&
    candidateA9Boundary.frgPatiSalam.flatSpaceAntiScreening,
  'Boundary probe N_S = 51 sits honestly between N_S^{div} = 50 and N_S^{screen} = 58',
)
assertCondition(
  !report.part1PatiSalam.anyCandidateBPassesAlphaStrongAndSuperK,
  'Pure 5D S^1/(Z_2 x Z_2\') orbifold breaking without heavy breaking scalars exhibits a sharp alpha_s / tau_p obstruction',
)

// 3. Part 2 SO(5)/SO(4) Gauge-Higgs Unification & N_S = 0 FRG invariants
const probeBench = part2.holographicBenchmarkRows[0]!
const probeEval = evaluateHolographicMchm5Potential({
  irScaleGeV: probeBench.irScaleGeV,
  warpLogKL: DISCRETE_THROAT_SCALES.electroweakDepth34KL,
  bulkCouplingGStar: probeBench.bulkCouplingGStar,
  bulkMassCq: probeBench.bulkMassCq,
  bulkMassCu: probeBench.bulkMassCu,
  irMixingMassM1: probeBench.solvedIrMixingM1,
  irMixingMassM4: probeBench.solvedIrMixingM4,
  g2Weak: 0.635,
  gPrimeWeak: 0.365,
})
assertCondition(
  probeEval.so5RestorationResidualAtEqualMasses < 1e-14 &&
    probeEval.gaugeFormFactorZeroCheckError < 1e-8,
  'Exact SO(5) Goldstone shift symmetry (V_top = 0 at M_1 = M_4) and gauge Pi_1(0) normalization verified',
  `so5=${probeEval.so5RestorationResidualAtEqualMasses}, pi1=${probeEval.gaugeFormFactorZeroCheckError}`,
)

// Independent finite-difference cross-check of exact IFT Barbieri-Giudice derivative on M_4
const deltaStepM4 = 1e-6 * Math.abs(probeBench.solvedIrMixingM4)
const probeDirectBase = evaluateHolographicMchm5Potential(
  {
    irScaleGeV: probeBench.irScaleGeV,
    warpLogKL: DISCRETE_THROAT_SCALES.electroweakDepth34KL,
    bulkCouplingGStar: probeBench.bulkCouplingGStar,
    bulkMassCq: probeBench.bulkMassCq,
    bulkMassCu: probeBench.bulkMassCu,
    irMixingMassM1: probeBench.solvedIrMixingM1,
    irMixingMassM4: probeBench.solvedIrMixingM4,
    g2Weak: probeBench.g2WeakAtIr,
    gPrimeWeak: probeBench.gPrimeWeakAtIr,
  },
  false,
)
const probeDirectPlus = evaluateHolographicMchm5Potential(
  {
    irScaleGeV: probeBench.irScaleGeV,
    warpLogKL: DISCRETE_THROAT_SCALES.electroweakDepth34KL,
    bulkCouplingGStar: probeBench.bulkCouplingGStar,
    bulkMassCq: probeBench.bulkMassCq,
    bulkMassCu: probeBench.bulkMassCu,
    irMixingMassM1: probeBench.solvedIrMixingM1,
    irMixingMassM4: probeBench.solvedIrMixingM4 + deltaStepM4,
    g2Weak: probeBench.g2WeakAtIr,
    gPrimeWeak: probeBench.gPrimeWeakAtIr,
  },
  false,
)
const probeDirectMinus = evaluateHolographicMchm5Potential(
  {
    irScaleGeV: probeBench.irScaleGeV,
    warpLogKL: DISCRETE_THROAT_SCALES.electroweakDepth34KL,
    bulkCouplingGStar: probeBench.bulkCouplingGStar,
    bulkMassCq: probeBench.bulkMassCq,
    bulkMassCu: probeBench.bulkMassCu,
    irMixingMassM1: probeBench.solvedIrMixingM1,
    irMixingMassM4: probeBench.solvedIrMixingM4 - deltaStepM4,
    g2Weak: probeBench.g2WeakAtIr,
    gPrimeWeak: probeBench.gPrimeWeakAtIr,
  },
  false,
)
const directBgM4 = Math.abs(
  (probeBench.solvedIrMixingM4 /
    (probeDirectBase.electroweakVevGeV * probeDirectBase.electroweakVevGeV)) *
    ((probeDirectPlus.electroweakVevGeV * probeDirectPlus.electroweakVevGeV -
      probeDirectMinus.electroweakVevGeV * probeDirectMinus.electroweakVevGeV) /
      (2 * deltaStepM4)),
)
const iftRelativeAgreement =
  Math.abs(directBgM4 - probeBench.barbieriGiudiceSensitivityByParameter.irMixingM4) /
  probeBench.barbieriGiudiceSensitivityByParameter.irMixingM4
assertCondition(
  iftRelativeAgreement < 1e-4,
  'Implicit-function-theorem Barbieri-Giudice derivative matches independent bisection finite difference (< 0.01%)',
  `direct=${directBgM4.toFixed(4)}, ift=${probeBench.barbieriGiudiceSensitivityByParameter.irMixingM4.toFixed(4)}, rel=${iftRelativeAgreement.toExponential(2)}`,
)

const strongBulkTopPartnerWallIds = new Set([
  'GHU_D34_K_NDA_STRONG',
  'GHU_D34_K_G55_COMP_TR',
])

for (const bench of part2.holographicBenchmarkRows) {
  const expectedTopPartnerPass = !strongBulkTopPartnerWallIds.has(bench.benchmarkId)
  assertCondition(
    Math.abs(bench.solvedVevGeV - UNIFICATION_ANCHORS.electroweakVevGeV) < 0.05 &&
      Math.abs(bench.solvedHiggsMassGeV - UNIFICATION_ANCHORS.higgsMassGeV) < 0.05 &&
      bench.passesLhcXiBound &&
      bench.passesEwptDeltaS &&
      bench.uvBraneKineticTermPositive &&
      bench.passesLhcTopPartnerBound === expectedTopPartnerPass,
    `${bench.benchmarkId}: exact (v=246.22, m_H=125.25), xi<0.08, Delta S<0.12, r_UV>=0, and honest LHC m_T' status (${expectedTopPartnerPass ? '>=1.5 TeV' : '<1.5 TeV wall'})`,
    `v=${bench.solvedVevGeV.toFixed(2)}, mH=${bench.solvedHiggsMassGeV.toFixed(2)}, mT'=${bench.lightestTopPartnerMassGeV.toFixed(0)}, dS=${bench.deltaSTotal.toFixed(4)}`,
  )
  assertCondition(
    bench.barbieriGiudiceMaximumTuning >= 0.9 * bench.minimalTuningFloorOneOverXi &&
      Number.isFinite(bench.barbieriGiudiceMaximumTuning),
    `${bench.benchmarkId}: exact Barbieri-Giudice tuning respects physical 1/xi misalignment floor`,
    `BG=${bench.barbieriGiudiceMaximumTuning.toFixed(1)} vs 1/xi=${bench.minimalTuningFloorOneOverXi.toFixed(1)}`,
  )
}
assertCondition(
  part2.zeroScalarFrgAuditRows.every(
    (row) =>
      row.scalarCount === 0 &&
      row.strictlyInsidePhysicalWindow &&
      row.gAtCutoffFractionOfGStar > 0 &&
      row.gAtCutoffFractionOfGStar < 0.015,
  ),
  'N_S = 0 Gauge-Higgs Unification passes Type-II Litim 4D FRG across all 4 regimes (SM, SO(5)/G_421, PS, Spin(10)) with g(k_UV) < 0.015 g_*',
)

console.log(
  `\n=================================================================================================`,
)
console.log(
  `FINISHED in ${elapsedMilliseconds} ms | PASSED: ${passedCount} | FAILED: ${failedCount}`,
)
console.log(
  `=================================================================================================`,
)

if (failedCount > 0) {
  process.exit(1)
}
