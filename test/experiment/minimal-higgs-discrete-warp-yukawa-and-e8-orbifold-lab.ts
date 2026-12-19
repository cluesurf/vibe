// =================================================================================================
// TEST SUITE: MINIMAL-HIGGS FRG RESOLUTION, DISCRETE-WARP + 2T YUKAWA CLOSURE, AND E_8 ORBIFOLD
// =================================================================================================
// Run:
//   node --experimental-strip-types test/experiment/minimal-higgs-discrete-warp-yukawa-and-e8-orbifold-lab.ts
// =================================================================================================

import {
  OMEGA_C,
  THROAT_DEPTH_DELTA_D,
  runMinimalHiggsDiscreteWarpAndE8OrbifoldLab,
  type EighteenObservableModelReport,
} from '../../code/physics/minimal-higgs-discrete-warp-yukawa-and-e8-orbifold-lab.ts'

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

function formatNumber(value: number, digits = 4): string {
  if (!Number.isFinite(value)) return 'NONE'
  return value.toFixed(digits)
}

function formatScientific(value: number, digits = 3): string {
  if (!Number.isFinite(value)) return 'NONE'
  return value.toExponential(digits)
}

function printModelSummary(model: EighteenObservableModelReport): void {
  const [lowO1, highO1] = model.continuousO1Range
  console.log(
    `  ${model.modelCode.padEnd(26)} | N_S=${String(model.higgsScalarCount).padStart(2)} | p=${String(model.continuousParameterCount).padStart(2)} | DoF=${String(model.degreesOfFreedom).padStart(2)} | chi2=${model.chi2Total.toFixed(2).padStart(8)} | chi2/DoF=${model.chi2PerDof.toFixed(2).padStart(7)} | maxPull=${model.maximumAbsolutePull.toFixed(2).padStart(5)}s (${model.observablesWithin3SigmaCount}/18 <=3s) | O(1)=[${lowO1.toFixed(2)},${highO1.toFixed(2)}]`,
  )
  console.log(
    `    tau=(${model.tau.real.toFixed(4)}, ${model.tau.imaginary.toFixed(4)}i) | |tau-w|=${model.tauDistanceFromOmega.toFixed(4)} | Q=${model.chi2Quark.toFixed(2)} E=${model.chi2ChargedLepton.toFixed(2)} Nu=${model.chi2Neutrino.toFixed(2)} | J_CKM=${model.jarlskogQuarkAbs.toExponential(3)} | delta_l=${model.deltaCpLeptonDegrees.toFixed(1)} deg | sum_mnu=${model.sumNeutrinoMassesMeV.toFixed(2)} meV | m_bb=${model.effectiveMajoranaMassBetaBetaMeV.toFixed(2)} meV | Lambda_W=${model.weinbergCutoffLambdaGeV.toExponential(2)} GeV`,
  )
}

const startedAt = Date.now()
const report = runMinimalHiggsDiscreteWarpAndE8OrbifoldLab()
const elapsedMilliseconds = Date.now() - startedAt

// =================================================================================================
// PART 1: FRG SCALAR-SCREENING RESOLUTION
// =================================================================================================
console.log('=================================================================================================')
console.log('PART 1: 4D TYPE-II LITIM FRG SCALAR-SCREENING THRESHOLDS AND 5D ORBIFOLD MINIMAL-HIGGS ESCAPE')
console.log('=================================================================================================')

for (const group of report.frgAudit.gaugeGroupAudits) {
  console.log(`\n${group.gaugeGroupLabel}`)
  console.log(
    `  Analytic ceilings: N_S^{div} = ${group.asymptoticDivergenceScalarCeiling}, N_S^{screen} (B_1(0)=0) = ${group.flatSpaceScreeningScalarCeiling}, N_S^{unimod} (D(0)=0) = ${group.unimodularFlatSpaceScalarCeiling}`,
  )
  console.log(
    `  Integer scan: last physical lam<0 at N_S=${group.lastPhysicalNegativeLambdaScalarCount}, no-FP gap=[${group.noFixedPointGapStart}, ${group.noFixedPointGapEnd}], first pole-artifact screening at N_S=${group.firstPoleArtifactScalarCount}`,
  )
  console.log(
    '  N_S | B_1(0)  | Class                     | g_*      | lam_*    | theta_1  | theta_2  | g(k_UV)   | g(k_UV)/g_* | IR->UV',
  )
  for (const row of group.rows) {
    console.log(
      `  ${String(row.scalarCount).padStart(3)} | ${row.flatSpaceB1.toFixed(3).padStart(7)} | ${row.branchClassification.padEnd(25)} | ${formatNumber(row.gStar, 4).padStart(8)} | ${formatNumber(row.lambdaStar, 4).padStart(8)} | ${formatNumber(row.theta1Real, 2).padStart(8)} | ${formatNumber(row.theta2Real, 2).padStart(8)} | ${formatScientific(row.gAtD4Cutoff0231MplRed, 2).padStart(9)} | ${formatScientific(row.gAtD4CutoffFractionOfGStar, 2).padStart(11)} | ${row.irToUvTrajectoryConverges}`,
    )
  }
}

const smGroup = report.frgAudit.gaugeGroupAudits[0]!
const psGroup = report.frgAudit.gaugeGroupAudits[1]!
const spin10Group = report.frgAudit.gaugeGroupAudits[2]!

assertCondition(smGroup.asymptoticDivergenceScalarCeiling === 14, 'SM N_S^{div} = 14')
assertCondition(smGroup.flatSpaceScreeningScalarCeiling === 22, 'SM N_S^{screen} = 22')
assertCondition(psGroup.asymptoticDivergenceScalarCeiling === 50, 'Pati-Salam N_S^{div} = 50')
assertCondition(psGroup.flatSpaceScreeningScalarCeiling === 58, 'Pati-Salam N_S^{screen} = 58')
assertCondition(spin10Group.asymptoticDivergenceScalarCeiling === 146, 'Spin(10) N_S^{div} = 146')
assertCondition(spin10Group.flatSpaceScreeningScalarCeiling === 154, 'Spin(10) N_S^{screen} = 154')
assertCondition(smGroup.lastPhysicalNegativeLambdaScalarCount === 13, 'SM last physical N_S = 13')
assertCondition(
  smGroup.noFixedPointGapStart === 14 && smGroup.noFixedPointGapEnd === 57,
  'SM no-FP gap is [14, 57]',
  `got [${smGroup.noFixedPointGapStart}, ${smGroup.noFixedPointGapEnd}]`,
)
assertCondition(smGroup.firstPoleArtifactScalarCount === 58, 'SM first pole artifact at N_S = 58')
assertCondition(
  report.frgAudit.jointFrgSafeScalarCeiling === 14,
  'Joint FRG-safe scalar ceiling across SM + PS + Spin(10) is N_S < 14',
)
assertCondition(
  report.frgAudit.minimalOneDoubletSafeAcrossAllThreeGroups,
  'Minimal 1-Higgs doublet (N_S = 4) is FRG-safe across all 3 gauge groups',
)
assertCondition(
  report.frgAudit.minimalTwoHiggsPlusSingletSafeAcrossAllThreeGroups,
  'Minimal 2HDM + singlet (N_S = 10) is FRG-safe across all 3 gauge groups',
)
assertCondition(
  report.frgAudit.spin10FullHiggsFailsFlatSpaceAntiScreeningEverywhere,
  'Full 10_H + 126bar_H + 120_H (N_S = 262, 382) violates B_1(0) < 0 in all 3 gauge groups',
)
for (const group of report.frgAudit.gaugeGroupAudits) {
  const row4 = group.rows.find((entry) => entry.scalarCount === 4)!
  const row10 = group.rows.find((entry) => entry.scalarCount === 10)!
  const row262 = group.rows.find((entry) => entry.scalarCount === 262)!
  assertCondition(
    row4.gAtD4CutoffFractionOfGStar > 0 && row4.gAtD4CutoffFractionOfGStar < 0.02,
    `${group.gaugeGroupLabel} N_S=4 perturbative g(k_UV) < 0.02 g_*`,
    `ratio=${row4.gAtD4CutoffFractionOfGStar}`,
  )
  assertCondition(
    row10.gAtD4CutoffFractionOfGStar > 0 && row10.gAtD4CutoffFractionOfGStar < 0.02,
    `${group.gaugeGroupLabel} N_S=10 perturbative g(k_UV) < 0.02 g_*`,
    `ratio=${row10.gAtD4CutoffFractionOfGStar}`,
  )
  assertCondition(
    row262.branchClassification === 'pole_artifact_screening' && row262.theta1Real > 25,
    `${group.gaugeGroupLabel} N_S=262 classified as pole-artifact screening with theta_1 > 25`,
    `class=${row262.branchClassification}, theta1=${row262.theta1Real}`,
  )
}

// =================================================================================================
// PART 2: OVERDETERMINED DISCRETE-WARP + 2T MINIMAL-HIGGS 18-OBSERVABLE CLOSURE
// =================================================================================================
console.log('\n=================================================================================================')
console.log('PART 2: OVERDETERMINED DISCRETE-WARP (Delta D = 34) + 2T MINIMAL-HIGGS 18-OBSERVABLE CLOSURE')
console.log('=================================================================================================')
const yuk = report.yukawaAudit
console.log(
  `Matching scale M_IR = ${yuk.matchingScaleGeV.toFixed(1)} GeV | Delta D = ${yuk.throatDepthDeltaD} | k L = ${yuk.throatLogWarpKL.toFixed(6)} | 2T S,T equivariance max err = ${yuk.modularEquivarianceMaxError.toExponential(2)}`,
)
console.log(
  `Previous Round 7 Spin(10) baseline: ${yuk.previousRound7Spin10Baseline.higgsSector} (N_S>=${yuk.previousRound7Spin10Baseline.scalarCount}, p=${yuk.previousRound7Spin10Baseline.continuousParameters}, obs=${yuk.previousRound7Spin10Baseline.observables}, DoF=${yuk.previousRound7Spin10Baseline.degreesOfFreedom}, chi2/DoF=${yuk.previousRound7Spin10Baseline.chi2PerDof.toFixed(2)})`,
)
console.log('\nModel comparison across parameter budgets (18 PDG observables, ZERO 126bar_H, ZERO 120_H):')
printModelSummary(yuk.modelAFixedOmegaP6)
printModelSummary(yuk.modelAFixedIP6)
printModelSummary(yuk.modelAZ12FixedOmegaP6)
printModelSummary(yuk.modelB1FixedOmegaP7)
printModelSummary(yuk.modelB2aFreeTauE4P8)
printModelSummary(yuk.modelB2bTwoHiggsFixedOmegaP8)
printModelSummary(yuk.modelB2cFreeImTauTwoTermWeinbergP8)

console.log('\nBest 1-Higgs fixed-tau=omega model (Model B1, p=7, DoF=11) observable-by-observable pulls:')
for (const entry of yuk.modelB1FixedOmegaP7.entries) {
  console.log(
    `  ${entry.name.padEnd(22)} | pred=${entry.predicted.toExponential(4)} | tgt=${entry.target.toExponential(4)} | rel=${entry.relativeErrorPct.toFixed(2).padStart(7)}% | pull=${entry.pull.toFixed(2).padStart(6)} sigma`,
  )
}
console.log('  Continuous parameters (Model A):', JSON.stringify(yuk.modelAFixedOmegaP6.namedContinuousParameters))
console.log('  Continuous parameters (Model B1):', JSON.stringify(yuk.modelB1FixedOmegaP7.namedContinuousParameters))
console.log('  Continuous parameters (Model B2b 2HDM):', JSON.stringify(yuk.modelB2bTwoHiggsFixedOmegaP8.namedContinuousParameters))

console.log('\nModel C strict p = 0 negative control (all O(1) couplings = 1, tau = omega):')
console.log(
  `  Lambda_W = M_PS (1.45e11 GeV): chi2 = ${yuk.modelCNegativeControlP0.withLambdaAtPatiSalam.chi2Total.toExponential(3)}, chi2/DoF = ${yuk.modelCNegativeControlP0.withLambdaAtPatiSalam.chi2PerDof.toExponential(3)}`,
)
console.log(
  `  Lambda_W = M_GUT (7.35e15 GeV): chi2 = ${yuk.modelCNegativeControlP0.withLambdaAtGutScale.chi2Total.toExponential(3)}, chi2/DoF = ${yuk.modelCNegativeControlP0.withLambdaAtGutScale.chi2PerDof.toExponential(3)}`,
)
console.log(
  `  Z/24 single-step factor = ${yuk.modelCNegativeControlP0.z24SingleStepRatio.toFixed(4)} | half-step factor = ${yuk.modelCNegativeControlP0.z24HalfStepRoundingFactor.toFixed(4)} (~${yuk.modelCNegativeControlP0.z24HalfStepPercentageMismatch.toFixed(1)}% rounding floor)`,
)
for (const check of yuk.modelCNegativeControlP0.dimensionlessRatioChecks) {
  console.log(
    `    ${check.label.padEnd(18)} | pred=${check.predicted.toFixed(4).padStart(9)} | tgt=${check.target.toFixed(4).padStart(9)} | relErr=${check.relativeErrorPct.toFixed(1).padStart(7)}%`,
  )
}

assertCondition(yuk.throatDepthDeltaD === THROAT_DEPTH_DELTA_D, 'Throat depth Delta D = 34 exact')
assertCondition(
  yuk.modularEquivarianceMaxError < 1e-13,
  'All 2T triplet-triplet and singlet contractions satisfy exact S and T equivariance (< 1e-13)',
  `err=${yuk.modularEquivarianceMaxError}`,
)
assertCondition(
  yuk.modelAFixedOmegaP6.degreesOfFreedom === 12 &&
    yuk.modelAFixedOmegaP6.chi2PerDof < 6.0 &&
    yuk.modelAFixedOmegaP6.chi2PerDof < yuk.previousRound7Spin10Baseline.chi2PerDof / 2.8,
  'Model A (p=6, DoF=12, fixed tau=omega, N_S=4, a_d=a_e) cuts chi2/DoF by > 2.8x below 17.0',
  `chi2/DoF=${yuk.modelAFixedOmegaP6.chi2PerDof.toFixed(3)}`,
)
assertCondition(
  yuk.modelAFixedOmegaP6.chi2Total < yuk.modelAFixedIP6.chi2Total &&
    yuk.modelAFixedOmegaP6.chi2Total < yuk.modelAZ12FixedOmegaP6.chi2Total,
  'Fixed tau=omega on Z/24 strongly outperforms fixed tau=i and coarser Z/12 controls',
  `omega=${yuk.modelAFixedOmegaP6.chi2Total.toFixed(2)}, i=${yuk.modelAFixedIP6.chi2Total.toFixed(2)}, Z12=${yuk.modelAZ12FixedOmegaP6.chi2Total.toFixed(2)}`,
)
assertCondition(
  yuk.modelB1FixedOmegaP7.degreesOfFreedom === 11 &&
    yuk.modelB1FixedOmegaP7.chi2PerDof < 4.8 &&
    yuk.modelB1FixedOmegaP7.maximumAbsolutePull < 3.05 &&
    yuk.modelB1FixedOmegaP7.observablesWithin3SigmaCount >= 17 &&
    yuk.modelB1FixedOmegaP7.chi2Neutrino < 5.0,
  'Model B1 (p=7, DoF=11, fixed tau=omega, N_S=4) reaches chi2/DoF < 4.8, maxPull <= 3.05s, chi2_nu < 5.0',
  `chi2/DoF=${yuk.modelB1FixedOmegaP7.chi2PerDof.toFixed(3)}, maxPull=${yuk.modelB1FixedOmegaP7.maximumAbsolutePull.toFixed(3)}, chi2Nu=${yuk.modelB1FixedOmegaP7.chi2Neutrino.toFixed(2)}`,
)
assertCondition(
  yuk.modelB1FixedOmegaP7.continuousO1Range[0] >= 0.4 &&
    yuk.modelB1FixedOmegaP7.continuousO1Range[1] <= 2.5,
  'Model B1 dimensionless brane couplings are all genuine O(1) in [0.4, 2.5]',
  `range=[${yuk.modelB1FixedOmegaP7.continuousO1Range[0].toFixed(3)}, ${yuk.modelB1FixedOmegaP7.continuousO1Range[1].toFixed(3)}]`,
)
assertCondition(
  yuk.modelB1FixedOmegaP7.takagiFactorizationResidual < 1e-12 &&
    yuk.modelB1FixedOmegaP7.mBetaBetaCrossCheckError < 1e-12,
  'Model B1 exact Takagi residual and m_beta_beta cross-check < 1e-12',
  `takagi=${yuk.modelB1FixedOmegaP7.takagiFactorizationResidual}, mbbErr=${yuk.modelB1FixedOmegaP7.mBetaBetaCrossCheckError}`,
)
assertCondition(
  yuk.modelB2aFreeTauE4P8.tauDistanceFromOmega < 0.02 &&
    yuk.modelB2aFreeTauE4P8.observablesWithin3SigmaCount === 18 &&
    yuk.modelB2cFreeImTauTwoTermWeinbergP8.tauDistanceFromOmega < 0.005 &&
    yuk.modelB2cFreeImTauTwoTermWeinbergP8.observablesWithin3SigmaCount === 18,
  'Free-tau models B2a and B2c stay anchored within |tau - omega| < 0.02 and fit all 18/18 PDG observables within 3.0 sigma',
  `dB2a=${yuk.modelB2aFreeTauE4P8.tauDistanceFromOmega}, nB2a=${yuk.modelB2aFreeTauE4P8.observablesWithin3SigmaCount}, dB2c=${yuk.modelB2cFreeImTauTwoTermWeinbergP8.tauDistanceFromOmega}, nB2c=${yuk.modelB2cFreeImTauTwoTermWeinbergP8.observablesWithin3SigmaCount}`,
)
assertCondition(
  yuk.modelB2bTwoHiggsFixedOmegaP8.chi2Total <= yuk.modelB1FixedOmegaP7.chi2Total + 1e-6 &&
    yuk.modelB2bTwoHiggsFixedOmegaP8.higgsScalarCount === 10,
  'Model B2b (2HDM N_S=10, p=8, DoF=10) improves or matches Model B1 inside FRG-safe window',
  `chi2B2b=${yuk.modelB2bTwoHiggsFixedOmegaP8.chi2Total.toFixed(2)} vs B1=${yuk.modelB1FixedOmegaP7.chi2Total.toFixed(2)}`,
)
assertCondition(
  yuk.modelCNegativeControlP0.withLambdaAtPatiSalam.chi2Total > 1e10 &&
    yuk.modelCNegativeControlP0.withLambdaAtGutScale.chi2Total > 1e4 &&
    Math.abs(yuk.modelCNegativeControlP0.dimensionlessRatioChecks[0]!.relativeErrorPct) > 35 &&
    Math.abs(yuk.modelCNegativeControlP0.dimensionlessRatioChecks[1]!.relativeErrorPct) > 40 &&
    Math.abs(yuk.modelCNegativeControlP0.dimensionlessRatioChecks[2]!.relativeErrorPct) > 60,
  'Model C (p=0 negative control) quantitatively fails m_t/m_b, V_us, m_mu/m_e by > 35-60%',
)
assertCondition(
  Math.abs(yuk.modelAFixedOmegaP6.tau.real - OMEGA_C.real) < 1e-15 &&
    Math.abs(yuk.modelAFixedOmegaP6.tau.imaginary - OMEGA_C.imaginary) < 1e-15,
  'Model A tau fixed exactly at omega = exp(2 pi i / 3)',
)

// =================================================================================================
// PART 3: EXACT E_8 > E_6 x A_2 CHIRAL ORBIFOLD PROJECTION AND W(A_2) SELECTION
// =================================================================================================
console.log('\n=================================================================================================')
console.log('PART 3: EXACT E_8 > E_6 x A_2 CHIRAL ORBIFOLD PROJECTION AND W(A_2) BASIS SELECTION')
console.log('=================================================================================================')
const e8 = report.e8OrbifoldAudit
console.log(
  `E_8 roots: total=${e8.totalE8Roots} (D_8=${e8.d8RootCount} + spinor=${e8.spinorRootCount}) | partition: E_6=${e8.partitionCounts.e6Roots}, A_2=${e8.partitionCounts.a2Roots}, (27,3)=${e8.partitionCounts.rep27x3Roots}, (27bar,3bar)=${e8.partitionCounts.rep27barx3barRoots}`,
)
console.log(
  `Z_2 exhaustive no-go over all ${e8.z2ExhaustiveNoGo.totalCosetsInHalfE8ModE8} cosets of (1/2)E_8/E_8: trivial=${e8.z2ExhaustiveNoGo.trivialCosetCount}, E_7xSU(2)=${e8.z2ExhaustiveNoGo.e7CrossSu2ClassCount}, SO(16)=${e8.z2ExhaustiveNoGo.so16ClassCount}, separating alpha from -alpha = ${e8.z2ExhaustiveNoGo.cosetsSeparatingAnyRootFromNegative}`,
)
const orbifoldList = [
  e8.z2So16Witness,
  e8.z2E7Su2Witness,
  e8.z3ChiralE6Su3F,
  e8.z6ChiralSpin10Su3F,
  e8.z6ChiralSpin10TwoPlusOne,
  e8.z7ChiralE6OneOneOne,
  e8.z12IChiralE6OneOneOneClean,
]
for (const orb of orbifoldList) {
  console.log(
    `  ${orb.name} | N=${orb.orderN} | N*V in E_8=${orb.nTimesShiftInE8} | gauge dim=${orb.survivingGaugeDimensionWithCartan} (${orb.survivingGaugeLabel}) | |W_rem(A_2)|=${orb.residualWeylA2Order} | mirror-free 27 q=[${orb.chiral27ResiduesMirrorFree.join(',')}] | mirror-free 16 q=[${orb.chiral16ResiduesMirrorFree.join(',')}] | CY sum=0 mod N: ${orb.calabiYauSumModNZero} | T^6 cryst: ${orb.crystallographicOnT6}`,
  )
}
console.log(
  `Z_6 exhaustive 1+1+1 Pigeonhole check: ${e8.z6Exhaustive111NoGo.totalFlavorShiftsChecked} even-sum shifts checked, ${e8.z6Exhaustive111NoGo.shiftsWithThreeDistinct16Residues} give 3 distinct 16 residues, ${e8.z6Exhaustive111NoGo.shiftsWithMirrorFree111Chiral16} are mirror-free`,
)
const z12IINoGo = e8.z12IICrystallographicNoGo
console.log(
  `T^6/Z_{12}-II crystallographic no-go (v=(1,5,6)/12): cryst(1,5,6)=${z12IINoGo.crystallographicPhi12PlusPhi2SqVerified}, non-cryst(1,3,8)=${z12IINoGo.nonCrystallographic138LacksPhi12Partner5}, -6=6 mod 12=${z12IINoGo.negativeSixMod12EqualsSix}, ${z12IINoGo.shiftsRealizingTwistPlanes156}/${z12IINoGo.totalEvenSumFlavorShiftsChecked} shifts hit {1,5,6}, ${z12IINoGo.shiftsWithMirrorFree111Chiral27OnTwist156} mirror-free 27, ${z12IINoGo.shiftsWithMirrorFree111Chiral16OnTwist156} mirror-free 16, ${z12IINoGo.shiftsWithAnyGenerationOnSelfConjugateQ6MirrorFree} mirror-free with any q=6 gen (vs ${z12IINoGo.z12ITwist147MirrorFreeClean27Shifts} clean T^6/Z_{12}-I shifts)`,
)
const anom = e8.z12UntwistedAnomalyAudit
console.log(
  `T^6/Z_{12}-I untwisted anomaly audit over 3 chiral 27s: [E_6]^2 T_3=${anom.traceE6SqU1T3}, [E_6]^2 T_8=${anom.traceE6SqU1T8Scaled}, grav^2 T_3=${anom.traceGravSqU1T3}, grav^2 T_8=${anom.traceGravSqU1T8Scaled}, T_3^3=${anom.traceU1T3Cubed}, T_8^3(scaled)=${anom.traceU1T8CubedScaled}, T_3^2 T_8(scaled)=${anom.traceU1T3SqU1T8Scaled}, T_3 T_8^2(scaled)=${anom.traceU1T3U1T8SqScaled}`,
)

assertCondition(e8.totalE8Roots === 240 && e8.d8RootCount === 112 && e8.spinorRootCount === 128, 'Exact 240 E_8 roots')
assertCondition(
  e8.partitionCounts.e6Roots === 72 &&
    e8.partitionCounts.a2Roots === 6 &&
    e8.partitionCounts.rep27x3Roots === 81 &&
    e8.partitionCounts.rep27barx3barRoots === 81,
  'Exact 240 = 72 + 6 + 81 + 81 E_6 x A_2 partition',
)
assertCondition(e8.z2ExhaustiveNoGo.exactNoGoProven, 'Exhaustive Z_2 no-go over all 256 cosets (1 + 120 + 135)')
assertCondition(
  e8.z2So16Witness.survivingGaugeDimensionWithCartan === 120 &&
    e8.z2E7Su2Witness.survivingGaugeDimensionWithCartan === 136 &&
    e8.z2So16Witness.chiral27ResiduesMirrorFree.length === 0 &&
    e8.z2E7Su2Witness.chiral27ResiduesMirrorFree.length === 0,
  'Both Kac Z_2 classes produce non-chiral 120+128 and 136+112 splits',
)
assertCondition(
  e8.z3ChiralE6Su3F.nTimesShiftInE8 &&
    e8.z3ChiralE6Su3F.survivingGaugeDimensionWithCartan === 86 &&
    e8.z3ChiralE6Su3F.residualWeylA2Order === 6 &&
    e8.z3ChiralE6Su3F.eigenspaces[2]!.totalRoots === 81 &&
    e8.z3ChiralE6Su3F.eigenspaces[2]!.mirrorFree27Chiral &&
    e8.z3ChiralE6Su3F.eigenspaces[1]!.totalRoots === 81,
  'Z_3 isolates purely (27, 3) [81] in q=2 and (27bar, 3bar) [81] in q=1 with E_6 x SU(3)_F [86]',
)
assertCondition(
  e8.z6ChiralSpin10Su3F.nTimesShiftInE8 &&
    e8.z6ChiralSpin10Su3F.survivingGaugeDimensionWithCartan === 54 &&
    e8.z6ChiralSpin10Su3F.residualWeylA2Order === 6 &&
    e8.z6ChiralSpin10Su3F.eigenspaces[5]!.totalRoots === 48 &&
    e8.z6ChiralSpin10Su3F.eigenspaces[5]!.mirrorFree16Chiral &&
    e8.z6ChiralSpin10Su3F.eigenspaces[2]!.totalRoots === 33,
  'Z_6 isolates purely (16_{+1}, 3) [48] in q=5 and (10_{-2},3)+(1_{+4},3) [33] in q=2 with Spin(10)xU(1)xSU(3)_F [54]',
)
assertCondition(
  e8.z6ChiralSpin10TwoPlusOne.nTimesShiftInE8 &&
    e8.z6ChiralSpin10TwoPlusOne.survivingGaugeDimensionWithCartan === 50 &&
    e8.z6ChiralSpin10TwoPlusOne.residualWeylA2Order === 2 &&
    e8.z6ChiralSpin10TwoPlusOne.eigenspaces[4]!.gen16Counts[0] === 16 &&
    e8.z6ChiralSpin10TwoPlusOne.eigenspaces[4]!.gen16Counts[1] === 16 &&
    e8.z6ChiralSpin10TwoPlusOne.eigenspaces[4]!.gen16Counts[2] === 0 &&
    e8.z6ChiralSpin10TwoPlusOne.eigenspaces[4]!.mirrorFree16Chiral &&
    e8.z6ChiralSpin10TwoPlusOne.eigenspaces[1]!.gen16Counts[2] === 16 &&
    e8.z6ChiralSpin10TwoPlusOne.eigenspaces[1]!.mirrorFree16Chiral &&
    e8.z6ChiralSpin10TwoPlusOne.eigenspaces[4]!.gen10Counts[2] === 10,
  'Z_6 2+1 breaks W(A_2)=S_3 -> S_2, isolates (16_1,16_2) in q=4, 16_3 in q=1, 10_{H,3} in q=4 (1+1+4=0 mod 6)',
)
assertCondition(
  e8.z6Exhaustive111NoGo.exactPigeonholeNoGoProven,
  'Z_6 exhaustive 1+1+1 Pigeonhole no-go proven over all 108 even-sum flavor shifts',
)
assertCondition(
  e8.z7ChiralE6OneOneOne.nTimesShiftInE8 &&
    e8.z7ChiralE6OneOneOne.survivingGaugeDimensionWithCartan === 80 &&
    e8.z7ChiralE6OneOneOne.residualWeylA2Order === 1 &&
    e8.z7ChiralE6OneOneOne.calabiYauSumModNZero === true &&
    e8.z7ChiralE6OneOneOne.crystallographicOnT6 === true,
  'Z_7 breaks W(A_2) -> {1} on crystallographic T^6/Z_7 with Calabi-Yau 1+2+4=7=0 mod 7',
)
assertCondition(
  e8.z12IChiralE6OneOneOneClean.nTimesShiftInE8 &&
    e8.z12IChiralE6OneOneOneClean.survivingGaugeDimensionWithCartan === 80 &&
    e8.z12IChiralE6OneOneOneClean.residualWeylA2Order === 1 &&
    e8.z12IChiralE6OneOneOneClean.calabiYauSumModNZero === true &&
    e8.z12IChiralE6OneOneOneClean.crystallographicOnT6 === true &&
    e8.z12IChiralE6OneOneOneClean.chiral27ResiduesMirrorFree.join(',') === '1,4,7' &&
    e8.z12IChiralE6OneOneOneClean.eigenspaces[1]!.totalRoots === 27 &&
    e8.z12IChiralE6OneOneOneClean.eigenspaces[1]!.a2Roots === 0 &&
    e8.z12IChiralE6OneOneOneClean.eigenspaces[1]!.mirrorFree27Chiral &&
    e8.z12IChiralE6OneOneOneClean.eigenspaces[1]!.gen16Counts[0] === 16 &&
    e8.z12IChiralE6OneOneOneClean.eigenspaces[4]!.totalRoots === 27 &&
    e8.z12IChiralE6OneOneOneClean.eigenspaces[4]!.a2Roots === 0 &&
    e8.z12IChiralE6OneOneOneClean.eigenspaces[4]!.mirrorFree27Chiral &&
    e8.z12IChiralE6OneOneOneClean.eigenspaces[4]!.gen16Counts[1] === 16 &&
    e8.z12IChiralE6OneOneOneClean.eigenspaces[7]!.totalRoots === 27 &&
    e8.z12IChiralE6OneOneOneClean.eigenspaces[7]!.a2Roots === 0 &&
    e8.z12IChiralE6OneOneOneClean.eigenspaces[7]!.mirrorFree27Chiral &&
    e8.z12IChiralE6OneOneOneClean.eigenspaces[7]!.gen16Counts[2] === 16,
  'Crystallographic T^6/Z_{12}-I isolates purely 27_1 [q=1], 27_2 [q=4], 27_3 [q=7] (27 roots each, 0 mirrors, 0 A_2 exotics, CY 1+4+7=12)',
)
assertCondition(
  e8.z12IChiralE6OneOneOneClean.eigenspaces[11]!.totalRoots === 27 &&
    e8.z12IChiralE6OneOneOneClean.eigenspaces[11]!.gen16BarCounts[0] === 16 &&
    e8.z12IChiralE6OneOneOneClean.eigenspaces[8]!.totalRoots === 27 &&
    e8.z12IChiralE6OneOneOneClean.eigenspaces[8]!.gen16BarCounts[1] === 16 &&
    e8.z12IChiralE6OneOneOneClean.eigenspaces[5]!.totalRoots === 27 &&
    e8.z12IChiralE6OneOneOneClean.eigenspaces[5]!.gen16BarCounts[2] === 16 &&
    e8.z12IChiralE6OneOneOneClean.eigenspaces[3]!.totalRoots === 2 &&
    e8.z12IChiralE6OneOneOneClean.eigenspaces[3]!.a2Roots === 2 &&
    e8.z12IChiralE6OneOneOneClean.eigenspaces[6]!.totalRoots === 2 &&
    e8.z12IChiralE6OneOneOneClean.eigenspaces[6]!.a2Roots === 2 &&
    e8.z12IChiralE6OneOneOneClean.eigenspaces[9]!.totalRoots === 2 &&
    e8.z12IChiralE6OneOneOneClean.eigenspaces[9]!.a2Roots === 2,
  'T^6/Z_{12}-I confines mirrors strictly to {11, 8, 5} and all six A_2 roots strictly to {3, 6, 9}',
)
assertCondition(
  z12IINoGo.exactNoGoProven &&
    z12IINoGo.calabiYauSumMod12Zero &&
    z12IINoGo.crystallographicPhi12PlusPhi2SqVerified &&
    z12IINoGo.nonCrystallographic138LacksPhi12Partner5 &&
    z12IINoGo.negativeSixMod12EqualsSix &&
    z12IINoGo.shiftsRealizingTwistPlanes156 === 24 &&
    z12IINoGo.shiftsWithMirrorFree111Chiral27OnTwist156 === 0 &&
    z12IINoGo.shiftsWithMirrorFree111Chiral16OnTwist156 === 0 &&
    z12IINoGo.shiftsWithAnyGenerationOnSelfConjugateQ6MirrorFree === 0 &&
    z12IINoGo.z12ITwist147MirrorFreeClean27Shifts === 24,
  'Fail-closed T^6/Z_{12}-II no-go: (1,3,8)/12 non-crystallographic, true v=(1,5,6)/12 has self-conjugate q=6 (-6=6 mod 12) with 0 mirror-free 1+1+1 shifts',
)
assertCondition(
  anom.mixedE6AndGravitationalCancelInUntwistedSector &&
    anom.pureCubicU1T8RequiresTwistedOrGreenSchwarzCancellation &&
    anom.traceU1T3Cubed === 0n &&
    anom.traceU1T8CubedScaled === -162n &&
    anom.traceU1T3SqU1T8Scaled === 54n &&
    anom.traceU1T3U1T8SqScaled === 0n,
  'Exact T^6/Z_{12}-I untwisted anomaly traces verified ([E_6]^2 U(1)=grav^2 U(1)=T_3^3=0, T_8^3=-162, T_3^2 T_8=+54)',
)

console.log('\n=================================================================================================')
console.log(
  `SUMMARY: ${passedCount} PASSED, ${failedCount} FAILED | runtime = ${elapsedMilliseconds} ms`,
)
console.log('=================================================================================================')

if (failedCount > 0) {
  process.exit(1)
}
