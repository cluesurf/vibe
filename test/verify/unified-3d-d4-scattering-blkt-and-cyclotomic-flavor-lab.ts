// =================================================================================================
// VERIFICATION SUITE: UNIFIED CONDUCTOR-360 3+1D D_4 SCATTERING, TWO-LOOP SPIN(7) BLKT UNIFICATION,
// AND NATIVE Z[zeta_9] CYCLOTOMIC TRIALITY FLAVOR LABORATORY
// =================================================================================================

import {
  PHYSICAL_ANCHORS,
  runUnified3dD4ScatteringBlktAndCyclotomicFlavorLab,
} from '../../code/physics/unified-3d-d4-scattering-blkt-and-cyclotomic-flavor-lab'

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

const report = runUnified3dD4ScatteringBlktAndCyclotomicFlavorLab()

// =================================================================================================
// PARAMETER AND REGULATOR DISCLOSURE
// =================================================================================================
console.log(
  '=================================================================================================',
)
console.log('REGULATOR, CONVERGENCE, AND (k_continuous, k_discrete) PARAMETER DISCLOSURE')
console.log(
  '=================================================================================================',
)
console.log(`Experiment 1 regulators : ${report.disclosure.experiment1Regulators}`)
console.log(`Experiment 1 parameters : ${report.disclosure.experiment1ParameterCounts}`)
console.log(`Experiment 2 regulators : ${report.disclosure.experiment2Regulators}`)
console.log(`Experiment 2 parameters : ${report.disclosure.experiment2ParameterCounts}`)
console.log(`Experiment 3 regulators : ${report.disclosure.experiment3Regulators}`)
console.log(`Experiment 3 parameters : ${report.disclosure.experiment3ParameterCounts}`)
console.log(`Silent-clamp policy     : ${report.disclosure.silentClampPolicy}`)

// =================================================================================================
// EXPERIMENT 1 REPORT
// =================================================================================================
console.log(
  '\n=================================================================================================',
)
console.log(
  'EXPERIMENT 1: CONDUCTOR-360 Z[zeta_360][1/30] RING & 3+1D D_4/FCC INTERACTING SCATTERING U_*',
)
console.log(
  '=================================================================================================',
)

const exp1 = report.experiment1Unified3dScattering
const ring = exp1.conductor360Ring
console.log(
  `Ring arithmetic: conductor=${ring.conductor}, lcm(72,5)=${ring.lcm72And5}, phi(360)=${ring.totientPhi360}, 5|72=${ring.fiveDivides72}, primitiveOrder360=${ring.zeta360ExactPrimitiveOrder}`,
)
console.log(
  `Exact embeddings: Phi_5(zeta_5)=0:${ring.zeta5RelationZero}, (sqrt5)^2=5 & real:${ring.sqrt5SquaresToFiveAndIsReal} (floatErr=${ring.sqrt5FloatEmbeddingError.toExponential(2)}), (sqrt2)^2=2 & real:${ring.sqrt2SquaresToTwoAndIsReal} (floatErr=${ring.sqrt2FloatEmbeddingError.toExponential(2)}), (sqrt3)^2=3:${ring.sqrt3SquaresToThreeAndIsReal}, i^2=-1:${ring.imagISquaresToMinusOne}, Phi_9(zeta_9)=0:${ring.zeta9Phi9Zero}`,
)
console.log(
  `Exact operator unitarity in Z[zeta_360][1/30]: LPS(S_5) count=${ring.lpsS5GeneratorCount} unitary=${ring.lpsS5AllExactUnitaryInZ360Inv30} det1=${ring.lpsS5AllExactDetOneInZ360Inv30}, WeylHopCoin=${ring.weylFccHoppingCoinExactUnitaryInZ360Inv30}, LPSMassCoin=${ring.lpsMassCoinExactUnitaryInZ360Inv30}, A4_12frame=${ring.a4TwelveFrameInternalUnitaryExactInZ360Inv30}, TwoBodyPhases=${ring.twoBodyInteractionPhasesExactUnitModulus}`,
)
console.log(
  `Modular obstructions: p=73 (Phi_72(5)=0 & 5 non-residue => sqrt(5) not in Q(zeta_72)): ${ring.mod73Phi72ZeroAndFiveNonResidue} | p=1801 (=1 mod 360) sqrt(5) mod 1801 witness = ${ring.mod1801FiveQuadraticResidueWitness}`,
)
console.log(
  `Corrupted Phi_360 negative control: failsSqrt5=${ring.corruptedPhi360NegativeControlFailsSqrt5}, failsLpsUnitarity=${ring.corruptedPhi360NegativeControlFailsLpsUnitarity}`,
)

console.log(
  `\n3D FCC QCA U_* kinematics & locality: omega_1 in [${exp1.singleParticleMinQuasiEnergy.toFixed(6)}, ${exp1.singleParticleMaxQuasiEnergy.toFixed(6)}] rad (bandSeparated=${exp1.twoParticleBandStrictlySeparated}), Bloch unitarity err=${exp1.blochUnitarityMaximumError.toExponential(2)}, omega(k)=omega(-k) err=${exp1.inversionSymmetryMaximumError.toExponential(2)}, exact L=4 (256-dim) ||U_*^dag U_* - I||=${exp1.exactSmallBoxUnitarityError.toExponential(2)}`,
)
console.log(
  `Strict 3+1D discrete light-cone on L=16 FCC: step1 maxOutside=${exp1.lightConeRadiusL16Step1MaxOutsideAmplitude.toExponential(2)} (maxInside=${exp1.lightConeStep1MaxInsideAmplitude.toFixed(4)}), step2 maxOutside=${exp1.lightConeRadiusL16Step2MaxOutsideAmplitude.toExponential(2)}`,
)
console.log(
  `Lippmann-Schwinger quadrature convergence (10/20/24/16 vs 14/28/32/20 at k=0.65): |Delta delta_0|=${exp1.quadratureConvergenceDelta0Diff.toExponential(2)}, relDiff(sigma_tot)=${exp1.quadratureConvergenceSigmaTotRelDiff.toExponential(2)}`,
)

console.log('\nExact 3+1D FCC Lippmann-Schwinger T-Matrix Scan (g_s = atan(4/3), g_p = 2*pi/9):')
for (const row of exp1.lippmannSchwingerRows) {
  console.log(
    `  dir=${row.directionLabel.padEnd(14)} k=${row.momentumMagnitude.toFixed(2)} | Omega=${row.twoParticleQuasiEnergy.toFixed(4)} | delta_0=${row.sWavePhaseShiftRadians.toFixed(5)} rad | delta_1=${row.pWavePhaseShiftRadians.toFixed(5)} rad | f(0)=(${row.forwardAmplitudeReal.toFixed(5)}, ${row.forwardAmplitudeImaginary.toFixed(5)}) | |f(pi)|=${row.backwardAmplitudeMagnitude.toFixed(5)} | |f(pi/2)|=${row.ninetyDegreeAmplitudeMagnitude.toFixed(5)} | sigma_tot=${row.totalCrossSection.toFixed(6)} | optThmRes=${row.opticalTheoremResidual.toExponential(2)} | latUnitRes=${row.latticeUnitarityResidual.toExponential(2)} | ||S_0-1||=${row.sMatrixDistanceFromIdentity.toFixed(5)} | g=0 ctrl=${row.zeroCouplingDistanceFromIdentity.toExponential(1)} | gp=0 delta_1=${row.pureSWaveControlPWavePhase.toExponential(2)}`,
  )
}

const wp12 = exp1.wavepacketCollisionL12
const wp16 = exp1.wavepacketCollisionL16
const wp16OnSite = exp1.wavepacketCollisionL16OnSite
console.log('\nDual-Method Cross-Check: Exact Real-Space 3D Two-Wavepacket Collision vs Lippmann-Schwinger:')
for (const [label, wp] of [
  ['Full s+p L=12', wp12],
  ['Full s+p L=16', wp16],
  ['On-site s L=16', wp16OnSite],
] as const) {
  console.log(
    `  ${label.padEnd(15)} (${wp.totalRelativeSites} sites, T=${wp.evolutionHalfStepsT}, Delta=${wp.gaussianWidthDelta.toFixed(1)}, k0=${wp.incidentMomentumMagnitude.toFixed(2)}): unitErr=${wp.unitarityNormError.toExponential(2)} | wpOptThmRes=${wp.wavepacketOpticalTheoremResidual.toExponential(2)} | ||(S_T-I)Phi_0||^2=${wp.scatteredWaveNormSquared.toFixed(6)} | g=0 ctrl=${wp.zeroCouplingControlScatteredNorm.toExponential(2)} | sigma_WP=${wp.wavepacketCrossSection.toFixed(6)} vs sigma_LS(avg)=${wp.wavepacketAveragedLippmannSchwingerCrossSection.toFixed(6)} (center=${wp.lippmannSchwingerCrossSectionAtCenterK.toFixed(6)}, relDiff=${(100 * wp.crossSectionRelativeAgreement).toFixed(2)}%) | Im f_WP(0)=${wp.wavepacketForwardImF.toFixed(6)} vs Im f_LS(0)=${wp.lippmannSchwingerForwardImF.toFixed(6)} | fwd/bwd=${(100 * wp.forwardScatteredFraction).toFixed(2)}%/${(100 * wp.backwardScatteredFraction).toFixed(2)}%`,
  )
}

// =================================================================================================
// EXPERIMENT 2 REPORT
// =================================================================================================
console.log(
  '\n=================================================================================================',
)
console.log(
  'EXPERIMENT 2: TWO-LOOP SPIN(7) BULK KK + BRANE-LOCALIZED KINETIC TERMS (BLKT) FOR sin^2(theta_W)',
)
console.log(
  '=================================================================================================',
)

const exp2 = report.experiment2Spin7BlktUnification
console.log(
  `Benchmark L_5 = ${exp2.benchmarkDepthL5}, M_KK = ${exp2.benchmarkThresholdGeV.toFixed(2)} GeV, k*pi*R = ${exp2.warpLogLengthKPiR.toFixed(6)}`,
)
console.log(
  `Exact PDG 5-flavor decoupling: b^(5f)=(${exp2.sm5fOneLoopBetas.map((v) => v.toFixed(6)).join(', ')}), b_em^(5f)=${exp2.sm5fElectromagneticBeta.toFixed(6)} (17/9=${(17 / 9).toFixed(6)}, diff=${Math.abs(exp2.sm5fElectromagneticBeta - 17 / 9).toExponential(2)}), B_33^(5f)=${exp2.sm5fTwoLoopQcdBeta33.toFixed(6)} (-116/3), (5/3)B_13+B_23=${exp2.sm5fTwoLoopEmQcdMixedBeta.toFixed(6)} (176/9), Delta b_KK=(${exp2.deltaBkkOneLoop.map((v) => v.toFixed(6)).join(', ')})`,
)
console.log(
  `Engine & dual-method cross-check (M_Z -> 1.205e16 GeV): RK4 64 vs 128 err=${exp2.rk4StepConvergenceError64Vs128.toExponential(2)}, Analytic bare vs RK4 max err=${exp2.analyticBareVsRk4MaximumError.toExponential(3)}, Analytic Picard vs RK4 max err=${exp2.analyticPicardVsRk4MaximumError.toExponential(3)}`,
)
console.log(
  `Warped IR-BLKT dual-method sign & threshold cross-check: 1-loop direct 2-stage vs (+d1,+d2,0) shift err=${exp2.irKkSplitOneLoopSignExactCheckError.toExponential(2)}, 2-loop analytic vs direct 2-stage max |Delta(Delta_unif)|=${exp2.irKkSplitTwoLoopAnalyticVsDirectMaxDeltaUnifDiff.toExponential(3)}`,
)

const b2 = exp2.baselineTwoLoopBlktZero
const leg = exp2.legacySinglet5fDiagnostic
const c1 = exp2.controlOneLoopBlktZero
const cSm = exp2.controlMinimalSm
console.log(
  `Baseline (PDG 5f, 2-loop ON, BLKT=0)  : Delta_unif=${b2.deltaUnifResidual.toFixed(4)} | M_GUT=${b2.bestGutScaleGeV.toExponential(3)} GeV | alpha_GUT^-1=${b2.bulkInverseAlphaUnified.toFixed(3)} | sin^2_W=${b2.predictedSinSquaredThetaW.toFixed(5)} (prop=${b2.weakMixingPullPropagatedSigma.toFixed(2)}s, bare=${b2.weakMixingPullBareSigma.toFixed(1)}s) | tau_p=${b2.protonLifetimeConservativeYears.toExponential(2)} yr (SK=${b2.passesSuperKamiokande})`,
)
console.log(
  `Legacy diagnostic (unphys b_L_5f, b_em=${leg.legacyElectromagneticBeta.toFixed(4)}!=17/9): Delta_unif=${leg.result.deltaUnifResidual.toFixed(4)} | M_GUT=${leg.result.bestGutScaleGeV.toExponential(3)} GeV | alpha_GUT^-1=${leg.result.bulkInverseAlphaUnified.toFixed(3)} | sin^2_W=${leg.result.predictedSinSquaredThetaW.toFixed(5)} (prop=${leg.result.weakMixingPullPropagatedSigma.toFixed(2)}s, bare=${leg.result.weakMixingPullBareSigma.toFixed(1)}s) | tau_p=${leg.result.protonLifetimeConservativeYears.toExponential(2)} yr`,
)
console.log(
  `Control  (PDG 5f, 1-loop ONLY, BLKT=0): Delta_unif=${c1.deltaUnifResidual.toFixed(4)} | M_GUT=${c1.bestGutScaleGeV.toExponential(3)} GeV | alpha_GUT^-1=${c1.bulkInverseAlphaUnified.toFixed(3)} | sin^2_W=${c1.predictedSinSquaredThetaW.toFixed(5)} (prop=${c1.weakMixingPullPropagatedSigma.toFixed(2)}s, bare=${c1.weakMixingPullBareSigma.toFixed(1)}s) | tau_p=${c1.protonLifetimeConservativeYears.toExponential(2)} yr`,
)
console.log(
  `Control  (Minimal SM, BLKT=0)         : Delta_unif=${cSm.deltaUnifResidual.toFixed(4)} | M_GUT=${cSm.bestGutScaleGeV.toExponential(3)} GeV | alpha_GUT^-1=${cSm.bulkInverseAlphaUnified.toFixed(3)} | sin^2_W=${cSm.predictedSinSquaredThetaW.toFixed(5)} (prop=${cSm.weakMixingPullPropagatedSigma.toFixed(2)}s, bare=${cSm.weakMixingPullBareSigma.toFixed(1)}s) | tau_p=${cSm.protonLifetimeConservativeYears.toExponential(2)} yr`,
)

console.log('\nComplete Spin(7)/SU(5) Bulk KK Shells (5 + 5bar at M_KK, 2-Loop Effect with BLKT = 0):')
for (const row of exp2.spin7CompleteShellRows) {
  console.log(
    `  N_KK=${row.shellCount} | Delta_unif=${row.deltaUnifResidual.toFixed(4)} | M_GUT=${row.gutScaleGeV.toExponential(3)} GeV | alpha_GUT^-1=${row.bulkInverseAlphaUnified.toFixed(3)} | sin^2_W=${row.predictedSinSquaredThetaW.toFixed(5)} (prop=${row.weakMixingPullPropagatedSigma.toFixed(2)}s, bare=${row.weakMixingPullBareSigma.toFixed(1)}s) | tau_p=${row.protonLifetimeConservativeYears.toExponential(2)} yr (SK=${row.passesSuperKamiokande})`,
  )
}

console.log('\nDiscrete Geometric {3,3,3,4,3} BLKT Audit (k_continuous = 0):')
console.log('  [A] Tree-Level RS1 Differential UV BLKT: Delta_2 = alpha_bulk^-1 * (r_UV / L_5)')
for (const row of exp2.discreteTreeBlktRows) {
  console.log(
    `    r/L_5=${row.ratioLabel.padEnd(4)} | Delta_2=${row.blktShiftVector[1].toFixed(4).padStart(7)} | Delta_unif=${row.deltaUnifResidual.toFixed(4)} | M_GUT=${row.gutScaleGeV.toExponential(2)} | sin^2_W=${row.predictedSinSquaredThetaW.toFixed(5)} (prop=${row.weakMixingPullPropagatedSigma.toFixed(2).padStart(6)}s, bare=${row.weakMixingPullBareSigma.toFixed(1).padStart(6)}s) | alpha_s=${row.impliedAlphaStrongAtZ.toFixed(5)} (${row.impliedAlphaStrongPullSigma.toFixed(1)}s) | tau_p=${row.protonLifetimeConservativeYears.toExponential(2)} | 1sigmaAll3=${row.allThreeInsideOneSigma}`,
  )
}
console.log('  [B] Standard 1-Loop Radiative RS1 UV BLKT Correction: Delta_2 = (1 / (4 pi)) * (r_UV / L_5)')
for (const row of exp2.discreteRadiativeBlktRows) {
  console.log(
    `    r/L_5=${row.ratioLabel.padEnd(4)} | Delta_2=${row.blktShiftVector[1].toFixed(5).padStart(7)} | Delta_unif=${row.deltaUnifResidual.toFixed(4)} | M_GUT=${row.gutScaleGeV.toExponential(2)} | sin^2_W=${row.predictedSinSquaredThetaW.toFixed(5)} (prop=${row.weakMixingPullPropagatedSigma.toFixed(2).padStart(6)}s, bare=${row.weakMixingPullBareSigma.toFixed(1).padStart(6)}s) | alpha_s=${row.impliedAlphaStrongAtZ.toFixed(5)} (${row.impliedAlphaStrongPullSigma.toFixed(1)}s) | tau_p=${row.protonLifetimeConservativeYears.toExponential(2)} | 1sigmaAll3=${row.allThreeInsideOneSigma}`,
  )
}
console.log('  [C1] Warped IR-BLKT EW KK Mass-Splitting (1-Loop Positive Threshold Shift):')
for (const row of exp2.discreteIrKkSplitRows) {
  console.log(
    `    r/L_5=${row.ratioLabel.padEnd(4)} | Delta=(+${row.blktShiftVector[0].toFixed(4)},+${row.blktShiftVector[1].toFixed(4)},0) | Delta_unif=${row.deltaUnifResidual.toFixed(4)} | M_GUT=${row.gutScaleGeV.toExponential(2)} | sin^2_W=${row.predictedSinSquaredThetaW.toFixed(5)} (prop=${row.weakMixingPullPropagatedSigma.toFixed(2).padStart(6)}s, bare=${row.weakMixingPullBareSigma.toFixed(1).padStart(6)}s) | alpha_s=${row.impliedAlphaStrongAtZ.toFixed(5)} (${row.impliedAlphaStrongPullSigma.toFixed(1)}s) | tau_p=${row.protonLifetimeConservativeYears.toExponential(2)} | 1sigmaAll3=${row.allThreeInsideOneSigma}`,
  )
}
console.log('  [C2] Warped IR-BLKT EW KK Mass-Splitting (Direct Two-Stage 2-Loop RK4 ODE Integration):')
for (const row of exp2.discreteIrKkSplitDirectTwoStageRows) {
  console.log(
    `    r/L_5=${row.ratioLabel.padEnd(4)} | ${row.channelLabel.padEnd(42)} | Delta_unif=${row.deltaUnifResidual.toFixed(4)} | M_GUT=${row.gutScaleGeV.toExponential(2)} | sin^2_W=${row.predictedSinSquaredThetaW.toFixed(5)} (prop=${row.weakMixingPullPropagatedSigma.toFixed(2).padStart(6)}s, bare=${row.weakMixingPullBareSigma.toFixed(1).padStart(6)}s) | alpha_s=${row.impliedAlphaStrongAtZ.toFixed(5)} (${row.impliedAlphaStrongPullSigma.toFixed(1)}s) | tau_p=${row.protonLifetimeConservativeYears.toExponential(2)} | 1sigmaAll3=${row.allThreeInsideOneSigma}`,
  )
}
console.log(
  `  Best discrete BLKT candidate: ${exp2.bestDiscreteBlktRow.prescriptionLabel} at r/L_5=${exp2.bestDiscreteBlktRow.ratioLabel} (Delta_unif=${exp2.bestDiscreteBlktRow.deltaUnifResidual.toFixed(5)}, sin^2_W=${exp2.bestDiscreteBlktRow.predictedSinSquaredThetaW.toFixed(5)}, prop=${exp2.bestDiscreteBlktRow.weakMixingPullPropagatedSigma.toFixed(2)}s, bare=${exp2.bestDiscreteBlktRow.weakMixingPullBareSigma.toFixed(2)}s, 1sigmaAll3=${exp2.bestDiscreteBlktRow.allThreeInsideOneSigma}, SK=${exp2.bestDiscreteBlktRow.passesSuperKamiokande})`,
)

console.log('\nContinuous BLKT Scan (Exact Closure and Minimal 1-Sigma Simultaneous PDG Threshold):')
for (const row of exp2.continuousBlktSolutions) {
  console.log(
    `  ${row.parameterizationLabel.padEnd(50)} (k_cont=${row.continuousParameterCount}) | Delta=(${row.blktShiftVector.map((v) => v.toFixed(5)).join(', ')}) | ||Delta||_2=${row.l2NormDeltaBlkt.toFixed(5)} (equiv tree r/L_5=${(100 * row.equivalentFractionalTreeBlktRatio).toFixed(3)}%) | Delta_unif=${row.deltaUnifResidual.toFixed(5)} | M_GUT=${row.gutScaleGeV.toExponential(3)} | sin^2_W=${row.predictedSinSquaredThetaW.toFixed(5)} (${row.weakMixingPullBareSigma.toFixed(2)}s) | alpha_s=${row.impliedAlphaStrongAtZ.toFixed(5)} (${row.impliedAlphaStrongPullSigma.toFixed(2)}s) | alpha_em^-1=${row.impliedFineStructureInverseAtZ.toFixed(3)} (${row.impliedFineStructurePullSigma.toFixed(2)}s) | tau_p=${row.protonLifetimeConservativeYears.toExponential(2)} yr | SK=${row.passesSuperKamiokande} | 1sigmaAll3=${row.allThreeInsideOneSigma}`,
  )
}

// =================================================================================================
// EXPERIMENT 3 REPORT
// =================================================================================================
console.log(
  '\n=================================================================================================',
)
console.log(
  'EXPERIMENT 3: NATIVE Z[zeta_9] CYCLOTOMIC TRIALITY PHASES ON partial beta_5 FOR delta_CKM & |V_ub|',
)
console.log(
  '=================================================================================================',
)

const exp3 = report.experiment3CyclotomicFlavor
const allFlavorTiers = [
  exp3.referenceBaselineReport,
  exp3.realOverlapZeroPhaseNegativeControl,
  exp3.tier1FixedLevelsUnitaryZ9Diagonal,
  exp3.tier2FixedLevelsUnitaryZ9LeftRightH3M3,
  exp3.tier3FixedLevelsEntrywiseZ9Triality,
  exp3.tier4JointLevelsAndUnitaryZ9Best,
]

for (const tier of allFlavorTiers) {
  const b = tier.discreteParameterBreakdown
  console.log(
    `\n  [${tier.tierLabel}] (k_cont=${tier.continuousParameterCount}, k_disc=${tier.discreteParameterCount} [${b.fermionLevelIntegers}+${b.seesawDepthIntegers}+${b.quarkBasisChoiceIntegers}+${b.quarkZ9PhaseIntegers}+${b.leptonZ9PhaseIntegers}], UV_cond=${tier.textureSingularValueConditionNumberMax.toFixed(3)}, nonZ9Res=${tier.maxNonZ9PhaseResidual.toExponential(2)})`,
  )
  console.log(`    Texture : ${tier.textureDescription}`)
  console.log(
    `    Levels  : Q=[${tier.selectedLevelsQ.join(',')}], u=[${tier.selectedLevelsU.join(',')}], d=[${tier.selectedLevelsD.join(',')}], L=[${tier.selectedLevelsL.join(',')}], e=[${tier.selectedLevelsE.join(',')}], nu_R=[${tier.selectedLevelsNuR.join(',')}], L_R=${tier.selectedSeesawDepthLr} | Z_9: ${tier.z9PhaseSummary}`,
  )
  console.log(
    `    CKM     : |V_us|=${tier.vUs.toFixed(5)} (PDG ${PHYSICAL_ANCHORS.ckmTargetsAtZ.vUs.toFixed(5)}) | |V_cb|=${tier.vCb.toFixed(5)} (PDG ${PHYSICAL_ANCHORS.ckmTargetsAtZ.vCb.toFixed(5)}) | |V_ub|=${tier.vUb.toFixed(6)} (PDG ${PHYSICAL_ANCHORS.ckmTargetsAtZ.vUb.toFixed(5)}, pull=${tier.vUbPullSigma.toFixed(2)}s) | delta_CKM=${tier.deltaCkmDegrees.toFixed(3)} deg (PDG ${PHYSICAL_ANCHORS.ckmTargetsAtZ.deltaDegrees.toFixed(2)} deg, pull=${tier.deltaCkmPullSigma.toFixed(2)}s) | J_CP(signed)=${tier.jarlskogSigned.toExponential(4)} | |J_CP|=${tier.jarlskogAbsolute.toExponential(4)} (PDG ${PHYSICAL_ANCHORS.ckmTargetsAtZ.jarlskogTarget.toExponential(2)})`,
  )
  console.log(
    `    All-18  : chargedRMS=${tier.chargedFermionLog10RmsDex.toFixed(4)} dex | all18RMS=${tier.allEighteenLog10RmsDex.toFixed(4)} dex | chi2=${tier.chiSquaredTotal.toFixed(1)} (chi2/dof=${tier.chiSquaredPerDof.toFixed(1)}, chi2_CKM=${tier.chiSquaredCkmOnly.toFixed(1)}) | within2x=${tier.observablesWithinFactorTwo}/18 | <=3s=${tier.observablesWithinThreeSigma}/18 | worst=${tier.worstObservableName} (${tier.worstPullSigma.toFixed(1)}s)`,
  )
  console.log(
    `    DualChk : ||V^dag V - I||_SVD=${tier.ckmUnitarityErrorSvd.toExponential(2)}, ||V^dag V - I||_Herm=${tier.ckmUnitarityErrorHermitian.toExponential(2)}, max|Delta|V_ij||=${tier.dualMethodMaxVijDifference.toExponential(2)}, |Delta J_CP|=${tier.dualMethodJarlskogDifference.toExponential(2)}, |Delta delta_CKM|=${tier.dualMethodDeltaDegreesDifference.toExponential(2)} deg`,
  )
}

console.log(`\nDetailed 18-Observable Breakdown for Best Native Z[zeta_9] Model (${exp3.bestZ9Overall.tierLabel}):`)
for (const entry of exp3.bestZ9Overall.entries) {
  console.log(
    `    ${entry.observableName.padEnd(20)} | pred=${entry.predictedValue.toExponential(4).padStart(11)} | target=${entry.targetValue.toExponential(4).padStart(11)} | ratio=${entry.ratioPredictedOverTarget.toFixed(3).padStart(7)}x | log10=${entry.log10Residual.toFixed(3).padStart(7)} | pull=${entry.pullSigma.toFixed(2).padStart(9)} sigma`,
  )
}

// =================================================================================================
// STRICT FAIL-CLOSED ASSERTIONS
// =================================================================================================

// Experiment 1 assertions
assertCondition(
  ring.conductor === 360 &&
    ring.lcm72And5 === 360 &&
    ring.totientPhi360 === 96 &&
    !ring.fiveDivides72 &&
    ring.zeta360ExactPrimitiveOrder,
  'Conductor-360 ring has exact lcm(72,5)=360, phi(360)=96, 5 does not divide 72, and exact primitive order 360',
)
assertCondition(
  ring.zeta5RelationZero &&
    ring.sqrt5SquaresToFiveAndIsReal &&
    ring.sqrt5FloatEmbeddingError < 1e-13 &&
    ring.sqrt2SquaresToTwoAndIsReal &&
    ring.sqrt2FloatEmbeddingError < 1e-13 &&
    ring.sqrt3SquaresToThreeAndIsReal &&
    ring.imagISquaresToMinusOne &&
    ring.zeta9Phi9Zero,
  'Exact Z[zeta_360] embeddings satisfy (sqrt5)^2=5, (sqrt2)^2=2, (sqrt3)^2=3, i^2=-1, Phi_9(zeta_9)=0',
)
assertCondition(
  ring.lpsS5GeneratorCount === 6 &&
    ring.lpsS5AllExactUnitaryInZ360Inv30 &&
    ring.lpsS5AllExactDetOneInZ360Inv30 &&
    ring.weylFccHoppingCoinExactUnitaryInZ360Inv30 &&
    ring.lpsMassCoinExactUnitaryInZ360Inv30 &&
    ring.a4TwelveFrameInternalUnitaryExactInZ360Inv30 &&
    ring.twoBodyInteractionPhasesExactUnitModulus,
  'All 6 LPS(S_5) SU(2) generators, 3D Weyl-FCC coins, 12-frame A_4 unitary, and collision phases are exact in Z[zeta_360][1/30]',
)
assertCondition(
  ring.mod73Phi72ZeroAndFiveNonResidue &&
    ring.mod1801FiveQuadraticResidueWitness !== null &&
    ring.corruptedPhi360NegativeControlFailsSqrt5 &&
    ring.corruptedPhi360NegativeControlFailsLpsUnitarity,
  'Mod-73 obstruction proves sqrt(5) not in Q(zeta_72), p=1801 splits sqrt(5), and corrupted Phi_360 negative control fails',
)
assertCondition(
  exp1.twoParticleBandStrictlySeparated &&
    exp1.blochUnitarityMaximumError < 1e-13 &&
    exp1.inversionSymmetryMaximumError < 1e-14 &&
    exp1.exactSmallBoxUnitarityError < 1e-12,
  '3D FCC QCA U_* has strictly separated (+,+) band, exact omega(k)=omega(-k), and ||U_*^dag U_* - I|| < 1e-12',
  `unitErr=${exp1.exactSmallBoxUnitarityError.toExponential(2)}`,
)
assertCondition(
  exp1.lightConeRadiusL16Step1MaxOutsideAmplitude === 0 &&
    exp1.lightConeRadiusL16Step2MaxOutsideAmplitude === 0 &&
    exp1.lightConeStep1MaxInsideAmplitude > 0.1,
  'Strict 3+1D discrete light-cone causality holds with exact 0.0 amplitude outside the causal cone at steps 1 and 2',
  `step1Out=${exp1.lightConeRadiusL16Step1MaxOutsideAmplitude}, step2Out=${exp1.lightConeRadiusL16Step2MaxOutsideAmplitude}`,
)
assertCondition(
  exp1.quadratureConvergenceDelta0Diff < 1e-3 &&
    exp1.quadratureConvergenceSigmaTotRelDiff < 5e-3,
  '3D Lippmann-Schwinger Gauss-Legendre quadrature converges across angular/radial orders',
  `dDelta0=${exp1.quadratureConvergenceDelta0Diff.toExponential(2)}, relSigma=${exp1.quadratureConvergenceSigmaTotRelDiff.toExponential(2)}`,
)
assertCondition(
  exp1.lippmannSchwingerRows.every(
    (row) =>
      row.sMatrixDistanceFromIdentity > 1e-3 &&
      Math.abs(row.sWavePhaseShiftRadians) > 1e-3 &&
      Math.abs(row.pWavePhaseShiftRadians) > 1e-4 &&
      row.totalCrossSection > 1e-3,
  ),
  'All 3+1D interacting scattering points exhibit S != I with nonzero s-wave delta_0(k), p-wave delta_1(k), and sigma_tot(k)',
)
assertCondition(
  exp1.maximumOpticalTheoremResidual < 1e-11 &&
    exp1.maximumLatticeUnitarityResidual < 1e-11,
  '3+1D elastic optical theorem Im f(0) = (k / 4pi) sigma_tot and exact lattice unitarity hold to < 1e-11',
  `optRes=${exp1.maximumOpticalTheoremResidual.toExponential(2)}, latRes=${exp1.maximumLatticeUnitarityResidual.toExponential(2)}`,
)
assertCondition(
  exp1.maximumZeroCouplingResidual === 0 &&
    exp1.maximumPureSWaveControlPWaveResidual < 1e-12,
  'Paired negative controls: g=0 yields S=I identically and g_p=0 yields delta_1=0 (< 1e-12)',
  `g0=${exp1.maximumZeroCouplingResidual}, gp0=${exp1.maximumPureSWaveControlPWaveResidual.toExponential(2)}`,
)
assertCondition(
  wp16.unitarityNormError < 1e-12 &&
    wp16.wavepacketOpticalTheoremResidual < 1e-12 &&
    wp16.zeroCouplingControlScatteredNorm < 1e-13 &&
    wp16.scatteredWaveNormSquared > 1e-3 &&
    wp16.scatteredWaveNormSquared <= 4 &&
    Math.abs(wp16.wavepacketCrossSection - wp16.lippmannSchwingerCrossSectionAtCenterK) <
      Math.abs(wp12.wavepacketCrossSection - wp12.lippmannSchwingerCrossSectionAtCenterK) &&
    wp12.crossSectionRelativeAgreement < 0.10 &&
    wp16.crossSectionRelativeAgreement < 0.10 &&
    Math.abs(wp16.forwardScatteredFraction - wp16.backwardScatteredFraction) > 0.01 &&
    wp16OnSite.unitarityNormError < 1e-12 &&
    wp16OnSite.wavepacketOpticalTheoremResidual < 1e-12 &&
    wp16OnSite.crossSectionRelativeAgreement < 0.08 &&
    Math.abs(wp16OnSite.forwardScatteredFraction - 0.5) < 0.02,
  'Exact real-space 3D two-wavepacket collisions satisfy unitarity, optical theorem (< 1e-12), g=0 control (< 1e-13), monotonic L=12->L=16 convergence to monochromatic center sigma_LS, < 10% Gauss-Hermite agreement, s+p asymmetry, and on-site isotropic agreement (< 8%)',
  `s+p L12=${(100 * wp12.crossSectionRelativeAgreement).toFixed(2)}%, L16=${(100 * wp16.crossSectionRelativeAgreement).toFixed(2)}%, onSiteL16=${(100 * wp16OnSite.crossSectionRelativeAgreement).toFixed(2)}%, onSiteFwd=${(100 * wp16OnSite.forwardScatteredFraction).toFixed(2)}%`,
)

// Experiment 2 assertions
assertCondition(
  Math.abs(exp2.sm5fElectromagneticBeta - 17 / 9) < 1e-14 &&
    Math.abs(exp2.sm5fOneLoopBetas[0] - 103 / 30) < 1e-14 &&
    Math.abs(exp2.sm5fOneLoopBetas[1] - -23 / 6) < 1e-14 &&
    Math.abs(exp2.sm5fOneLoopBetas[2] - -23 / 3) < 1e-14 &&
    Math.abs(exp2.sm5fTwoLoopQcdBeta33 - -116 / 3) < 1e-14 &&
    Math.abs(exp2.sm5fTwoLoopEmQcdMixedBeta - 176 / 9) < 1e-14 &&
    Math.abs(exp2.deltaBkkOneLoop[0] - 0.5) < 1e-14 &&
    Math.abs(exp2.deltaBkkOneLoop[1] - 13 / 6) < 1e-14 &&
    Math.abs(exp2.deltaBkkOneLoop[2] - 2) < 1e-14,
  'Exact PDG 5-flavor top decoupling satisfies b_em^(5f) = 17/9, b_3^(5f) = -23/3, B_33^(5f) = -116/3, (5/3)B_13+B_23 = 176/9, and Delta b_KK = [1/2, 13/6, 2]',
  `b_em=${exp2.sm5fElectromagneticBeta.toFixed(8)}, B_33=${exp2.sm5fTwoLoopQcdBeta33.toFixed(6)}`,
)
assertCondition(
  exp2.rk4StepConvergenceError64Vs128 < 1e-10 &&
    exp2.analyticBareVsRk4MaximumError < 0.05 &&
    exp2.analyticPicardVsRk4MaximumError < 0.01,
  'Two-loop RGE engine achieves RK4 convergence < 1e-10 and matches closed-form analytic 2-loop log-perturbation formula',
  `rk4=${exp2.rk4StepConvergenceError64Vs128.toExponential(2)}, bare=${exp2.analyticBareVsRk4MaximumError.toExponential(2)}, picard=${exp2.analyticPicardVsRk4MaximumError.toExponential(2)}`,
)
assertCondition(
  exp2.irKkSplitOneLoopSignExactCheckError < 1e-12 &&
    exp2.irKkSplitTwoLoopAnalyticVsDirectMaxDeltaUnifDiff < 0.03 &&
    exp2.discreteIrKkSplitRows[0]!.blktShiftVector[0] > 0 &&
    exp2.discreteIrKkSplitRows[0]!.blktShiftVector[1] > 0 &&
    exp2.discreteIrKkSplitRows[0]!.predictedSinSquaredThetaW > b2.predictedSinSquaredThetaW &&
    exp2.discreteIrKkSplitDirectTwoStageRows[0]!.predictedSinSquaredThetaW >
      b2.predictedSinSquaredThetaW &&
    exp2.discreteIrKkSplitDirectTwoStageRows[0]!.deltaUnifResidual < b2.deltaUnifResidual,
  'Warped IR-BLKT EW KK mass splitting passes exact 1-loop sign check (< 1e-12 vs direct two-stage ODE) and moves sin^2(theta_W) and Delta_unif in the physical direction',
  `oneLoopSignErr=${exp2.irKkSplitOneLoopSignExactCheckError.toExponential(2)}, twoLoopDiff=${exp2.irKkSplitTwoLoopAnalyticVsDirectMaxDeltaUnifDiff.toExponential(3)}`,
)
assertCondition(
  b2.deltaUnifResidual > 0.11 &&
    b2.deltaUnifResidual < 0.145 &&
    b2.passesSuperKamiokande &&
    Math.abs(leg.result.deltaUnifResidual - 0.1624) < 0.002 &&
    Math.abs(leg.legacyElectromagneticBeta - 31 / 18) < 1e-14 &&
    Math.abs(c1.deltaUnifResidual - b2.deltaUnifResidual) > 0.05 &&
    cSm.weakMixingPullPropagatedSigma < -50,
  'Paired negative controls verify corrected PDG 5f L_5=34 residual (~0.128), reproduce legacy b_L_5f continuity diagnostic (0.1624), isolate 2-loop shift, and confirm Minimal SM miss',
  `pdg5fDelta=${b2.deltaUnifResidual.toFixed(4)}, legacyDelta=${leg.result.deltaUnifResidual.toFixed(4)}`,
)
assertCondition(
  exp2.discreteTreeBlktRows.length === 7 &&
    exp2.discreteRadiativeBlktRows.length === 7 &&
    exp2.discreteIrKkSplitRows.length === 7 &&
    exp2.discreteIrKkSplitDirectTwoStageRows.length === 7 &&
    exp2.spin7CompleteShellRows.length === 3 &&
    exp2.discreteTreeBlktRows[0]!.blktShiftVector[1] > 1.0 &&
    exp2.discreteRadiativeBlktRows[0]!.blktShiftVector[1] < 0.003 &&
    exp2.discreteRadiativeBlktRows[6]!.blktShiftVector[1] < 0.025,
  'All 7 discrete {3,3,3,4,3} BLKT ratios evaluated across 3 physical prescriptions (tree overshoot > 1, 1-loop (1/4pi)(r/L_5) undershoot < 0.025, sign-corrected IR-BLKT direct 2-stage) plus 3 Spin(7) shells',
)
assertCondition(
  exp2.continuousBlktSolutions.every(
    (row) => row.allThreeInsideOneSigma && row.passesSuperKamiokande,
  ) && exp2.minimalDeltaBlktForOneSigmaAllThree > 0 && exp2.minimalDeltaBlktForOneSigmaAllThree < 0.25,
  'Continuous BLKT scan finds exact minimal Delta_BLKT bringing sin^2(theta_W), alpha_s, and alpha_em^-1 simultaneously inside 1 sigma with tau_p > 2.4e34 yr',
  `minDelta2=${exp2.minimalDeltaBlktForOneSigmaAllThree.toFixed(5)}`,
)

// Experiment 3 assertions
assertCondition(
  allFlavorTiers.every((tier) => {
    const b = tier.discreteParameterBreakdown
    return (
      tier.discreteParameterCount ===
      b.fermionLevelIntegers +
        b.seesawDepthIntegers +
        b.quarkBasisChoiceIntegers +
        b.quarkZ9PhaseIntegers +
        b.leptonZ9PhaseIntegers
    )
  }) &&
    exp3.referenceBaselineReport.maxNonZ9PhaseResidual > 0.99 &&
    [
      exp3.realOverlapZeroPhaseNegativeControl,
      exp3.tier1FixedLevelsUnitaryZ9Diagonal,
      exp3.tier2FixedLevelsUnitaryZ9LeftRightH3M3,
      exp3.tier3FixedLevelsEntrywiseZ9Triality,
      exp3.tier4JointLevelsAndUnitaryZ9Best,
    ].every((tier) => tier.maxNonZ9PhaseResidual < 1e-12),
  'All flavor tiers match exact discrete-parameter breakdown sums and Tiers 1-4 plus real control contain zero non-Z_9 phase i (|sin(9*arg(z))| < 1e-12)',
)
assertCondition(
  Math.abs(exp3.referenceBaselineReport.allEighteenLog10RmsDex - 0.363) < 0.002 &&
    Math.abs(exp3.referenceBaselineReport.deltaCkmDegrees - 28.44) < 0.05 &&
    Math.abs(exp3.referenceBaselineReport.vUbPullSigma - 80.27) < 0.2 &&
    Math.abs(exp3.referenceBaselineReport.chiSquaredPerDof - 2813.1) < 1.0,
  'Experiment 3 reproduces exact partial beta_5 baseline (0.363 dex, delta_CKM=28.44 deg, |V_ub| +80.27s, chi2/dof=2813.1)',
  `rms=${exp3.referenceBaselineReport.allEighteenLog10RmsDex.toFixed(4)}, delta=${exp3.referenceBaselineReport.deltaCkmDegrees.toFixed(2)}, vubPull=${exp3.referenceBaselineReport.vUbPullSigma.toFixed(2)}`,
)
assertCondition(
  exp3.realOverlapZeroPhaseNegativeControl.jarlskogAbsolute < 1e-15 &&
    Math.sin((exp3.realOverlapZeroPhaseNegativeControl.deltaCkmDegrees * Math.PI) / 180) < 1e-12,
  'Paired negative control: k = 0 purely real overlaps yield J_CP = 0 (< 1e-15) and sin(delta_CKM) = 0 identically',
  `J_CP=${exp3.realOverlapZeroPhaseNegativeControl.jarlskogAbsolute.toExponential(2)}`,
)
assertCondition(
  allFlavorTiers.every(
    (tier) =>
      tier.continuousParameterCount === 0 &&
      tier.ckmUnitarityErrorSvd < 1e-13 &&
      tier.ckmUnitarityErrorHermitian < 1e-13 &&
      tier.dualMethodMaxVijDifference < 1e-8 &&
      tier.dualMethodJarlskogDifference < 1e-9,
  ),
  'Dual-method CKM cross-check (one-sided Jacobi SVD vs Hermitian Y Y^dag) satisfies ||V^dag V - I|| < 1e-13 and agrees across all tiers',
)
assertCondition(
  Math.abs(exp3.bestZ9Overall.deltaCkmDegrees - PHYSICAL_ANCHORS.ckmTargetsAtZ.deltaDegrees) <
    Math.abs(
      exp3.referenceBaselineReport.deltaCkmDegrees - PHYSICAL_ANCHORS.ckmTargetsAtZ.deltaDegrees,
    ) &&
    exp3.bestZ9Overall.jarlskogAbsolute > 1e-6 &&
    exp3.bestZ9Overall.chiSquaredPerDof > 10,
  'Native Z[zeta_9] triality phases improve delta_CKM with nonzero J_CP while honestly preserving the irreducible discrete orthoplex chi^2/dof floor (> 10)',
  `bestDelta=${exp3.bestZ9Overall.deltaCkmDegrees.toFixed(2)} deg, bestVub=${exp3.bestZ9Overall.vUb.toFixed(5)}, chi2/dof=${exp3.bestZ9Overall.chiSquaredPerDof.toFixed(1)}`,
)

console.log(
  '\n=================================================================================================',
)
console.log(`SUMMARY: ${passedCount}/${passedCount + failedCount} assertions passed, ${failedCount} failed`)
console.log(
  '=================================================================================================',
)
if (failedCount > 0) process.exit(1)
