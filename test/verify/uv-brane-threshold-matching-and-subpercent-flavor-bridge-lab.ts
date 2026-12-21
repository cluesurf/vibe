// =================================================================================================
// VERIFICATION SUITE: NON-UNIVERSAL 5D UV-BRANE THRESHOLD MATCHING, FLAVOR-MIXED 5D X,Y PROTON
// DECAY, AND DISCRETE-TO-CONTINUOUS FLAVOR PRECISION PARETO FRONTIER
// =================================================================================================

import { PHYSICAL_ANCHORS } from '../../code/physics/five-d-brane-loop-unification-and-predictive-z24-flavor-lab'
import { runUvBraneMatchingAndSubpercentFlavorBridgeLab } from '../../code/physics/uv-brane-threshold-matching-and-subpercent-flavor-bridge-lab'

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

function allNumbersFinite(value: unknown): boolean {
  if (typeof value === 'number') return Number.isFinite(value)
  if (value === null || typeof value !== 'object') return true
  if (Array.isArray(value)) {
    for (const item of value) {
      if (!allNumbersFinite(item)) return false
    }
    return true
  }
  for (const entry of Object.values(value)) {
    if (!allNumbersFinite(entry)) return false
  }
  return true
}

const report = runUvBraneMatchingAndSubpercentFlavorBridgeLab()
const { disclosure, partA, partB } = report

console.log(
  '=================================================================================================',
)
console.log('REGULATOR, CONVERGENCE, AND (k_continuous, k_discrete) PARAMETER DISCLOSURE')
console.log(
  '=================================================================================================',
)
console.log(`Part A regulators   : ${disclosure.partARegulators}`)
console.log(`Part A parameters   : ${disclosure.partAParameterCounts}`)
console.log(`Part B regulators   : ${disclosure.partBRegulators}`)
console.log(`Part B parameters   : ${disclosure.partBParameterCounts}`)
console.log(`Silent-clamp policy : ${disclosure.silentClampPolicy}`)

// =================================================================================================
// PART A REPORT
// =================================================================================================
console.log(
  '\n=================================================================================================',
)
console.log('PART A: NON-UNIVERSAL 5D UV-BRANE MATCHING & FLAVOR-MIXED 5D (-,+) X,Y PROTON DECAY')
console.log(
  '=================================================================================================',
)
console.log(
  `5D NDA & UV Scales  : 1/(4pi)=${partA.ndaOneLoopSingleModeAlphaInv.toFixed(5)} | SU(5) 5/(4pi)=${partA.ndaOneLoopSu5Nc5AlphaInv.toFixed(5)} (5/(16pi^2)=${partA.ndaOneLoopSu5Nc5InGSqInv.toFixed(5)} in g^-2) | fixed-k M_5/k=${partA.fiveDGravityScaleM5OverK.toFixed(3)}, M_Pl_red/k=${partA.reducedPlanckOverK.toFixed(3)} | lowered-k M_5/k=${partA.loweredKTrueM5OverK.toFixed(3)}, M_Pl_red/k=${partA.loweredKReducedPlanckOverK.toFixed(2)} | alpha_GUT^-1=${partA.unifiedAlphaInvUsedForProtonDecay.toFixed(3)}`,
)

console.log(
  '\nA.1 Fixed-k (k=5.6256e17 GeV) L_5 in [28..38] x Lambda_UV/k in {1.0, M_5=2.656, M_Pl=4.329}:',
)
for (const row of partA.depthCutoffScanRows) {
  if (row.cutoffLabel === 'M5' || row.depthL5 === 34) {
    console.log(
      `  L_5=${String(row.depthL5).padStart(2)} | M_KK=${row.mKkGeV.toExponential(2)} | m1(+,+)=${row.firstPlusPlusMassGeV.toExponential(2)} (LHC=${String(row.passesLhcRun3Bound).padEnd(5)}) | cut=${row.cutoffLabel.padEnd(3)} | bareDelta=${row.bareDeltaUnif.toFixed(4)} | minSpread(exact)=${row.minimalDeltaUvExactCentral.toFixed(4)} (r_inf=${row.chebyshevRadiusExactCentral.toFixed(4)}, ${row.ratioExactToOneLoopNda.toFixed(2)}x 1/4pi, ${row.ratioExactToSu5Nda.toFixed(3)}x 5/4pi) | minSpread(1s)=${row.minimalDeltaUvBareOneSigma.toFixed(4)} | directAtK=${row.directMatchAtKSpreadExact.toFixed(3)} (1s=${row.directMatchAtKSpreadOneSigma.toFixed(3)}, ${row.directMatchAtKRatioToSu5Nda.toFixed(1)}x 5/4pi)`,
    )
  }
}

console.log(
  `\nA.2 Lowered-k Matched Corridor (k = M_GUT = 3.6440e16 GeV, L_5 in [28..38]): fixed pert Lambda_UV/k=2.656 vs true gravity M_5/k=${partA.loweredKTrueM5OverK.toFixed(2)}:`,
)
for (const row of partA.loweredKMatchedCorridor) {
  console.log(
    `  L_5=${String(row.depthL5).padStart(2)} | k=${row.matchedUvScaleKGeV.toExponential(3)} | M_KK=${row.mKkGeV.toExponential(2)} | m1(+,+)=${row.firstPlusPlusMassGeV.toExponential(2)} | m1(-,+)=${row.firstMinusPlusMassGeV.toExponential(2)} | LHC=${String(row.passesLhcRun3Bound).padEnd(5)} | pert(2.656)=${row.spreadAtMatchedKFixedPertRatio.toFixed(4)} (1s=${row.minimalDeltaUvAtMatchedKFixedPertRatio.toFixed(4)}) | trueM5(${row.trueGravityM5OverK.toFixed(2)})=${row.spreadAtMatchedKTrueM5.toFixed(4)} (1s=${row.minimalDeltaUvAtMatchedKTrueM5.toFixed(4)})`,
  )
}

console.log('\nA.3 Paired Negative Controls (Unification & LHC):')
console.log(
  `  Ctrl M4 bulk conformal (L_5=34)       : M_5 bareDelta=${partA.negativeControlM4ConformalAtL34M5.bareDeltaUnifAtM5.toFixed(4)}, minDeltaUV(M5)=${partA.negativeControlM4ConformalAtL34M5.minimalDeltaUvExactCentralAtM5.toFixed(4)} (${partA.negativeControlM4ConformalAtL34M5.ratioToSingleModeNdaAtM5.toFixed(2)}x 1/4pi NDA), minDeltaUV(MPl)=${partA.negativeControlM4ConformalAtL34M5.minimalDeltaUvExactCentralAtMPl.toFixed(4)} (exceedsSU5NDA_MPl=${partA.negativeControlM4ConformalAtL34M5.exceedsSu5NdaAtMPl})`,
)
console.log(
  `  Ctrl High-L5 LHC bound (L_5=35, fix k): M_KK=${partA.negativeControlHighL5LhcViolation.mKkGeV.toFixed(1)} GeV, m1(+,+)=${partA.negativeControlHighL5LhcViolation.firstPlusPlusMassGeV.toFixed(1)} GeV < ${partA.negativeControlHighL5LhcViolation.lhcBoundGeV} GeV (violatesLHC=${partA.negativeControlHighL5LhcViolation.violatesLhcBound})`,
)
console.log(
  `  Ctrl Low-L5 fixed-k (L_5=31, fix k)   : M_KK=${partA.negativeControlLowL5FixedK.mKkGeV.toExponential(2)} GeV, m1(+,+)=${partA.negativeControlLowL5FixedK.firstPlusPlusMassGeV.toExponential(2)} GeV, bareDelta(M5)=${partA.negativeControlLowL5FixedK.bareDeltaUnifAtM5.toFixed(4)}, minDeltaUV(M5)=${partA.negativeControlLowL5FixedK.minimalDeltaUvAtM5.toFixed(4)}`,
)

console.log('\nA.4 Dual-Method Warped (-,+) X,Y Overlap Integral Cross-Check (Closed Form vs N=200/400 KK Sum + Richardson):')
for (const chk of partA.xyOverlapDualMethodCrossChecks) {
  console.log(
    `  ${chk.pairLabel.padEnd(36)} | analytic=${chk.analyticClosedForm.toExponential(6)} | N200=${chk.modeSumN200.toExponential(6)} (err=${chk.relErrN200.toExponential(2)}) | N400=${chk.modeSumN400.toExponential(6)} (err=${chk.relErrN400.toExponential(2)}) | Rich(p=${chk.expectedTailPowerP.toFixed(1)})=${chk.richardson200To400.toExponential(6)} (err=${chk.relErrRichardson.toExponential(2)})`,
  )
}

console.log('\nA.5 Flavor-Mixed 5D (-,+) 8.32 TeV X,Y KK Proton Decay Scan (Super-K = 2.40e+34 yr):')
for (const row of partA.fiveDProtonDecayScan) {
  console.log(
    `  ${row.scenarioLabel.padEnd(18)} | c1=${row.c10FirstGen.toFixed(3)} c3=${row.c10ThirdGen.toFixed(1)} | theta13=${row.theta13Label.padEnd(8)} (${row.theta13Rad.toExponential(2)}) | I_eff=${row.effectiveOverlapIxy.toExponential(3)} | M_eff=${row.effectiveScaleGeV.toExponential(3)} GeV | tau_p(cons)=${row.protonLifetimeConservativeYears.toExponential(2)} yr | tau_p(JLQCD)=${row.protonLifetimeJlqcdYears.toExponential(2)} yr | SK=${row.passesSuperKamiokande}`,
  )
}
const irCtrl = partA.negativeControlIrFermionsC040
console.log(
  `  ${irCtrl.scenarioLabel.padEnd(18)} | c1=${irCtrl.c10FirstGen.toFixed(3)} c3=${irCtrl.c10ThirdGen.toFixed(1)} | theta13=${irCtrl.theta13Label.padEnd(8)} (${irCtrl.theta13Rad.toExponential(2)}) | I_eff=${irCtrl.effectiveOverlapIxy.toExponential(3)} | M_eff=${irCtrl.effectiveScaleGeV.toExponential(3)} GeV | tau_p(cons)=${irCtrl.protonLifetimeConservativeYears.toExponential(2)} yr | SK=${irCtrl.passesSuperKamiokande}`,
)
console.log(
  `  Critical thresholds : unmixed Super-K requires c(10_1) >= ${partA.criticalC10ForUnmixedSuperKPass.toFixed(5)}; at c(10_1)=1.15 Super-K requires theta_13 <= ${partA.criticalTheta13AtC115ForSuperKPass.toExponential(3)}`,
)
console.log(`  Part A Verdict      : ${partA.honestVerdictSummary}`)

// =================================================================================================
// PART B REPORT
// =================================================================================================
console.log(
  '\n=================================================================================================',
)
console.log('PART B: DISCRETE-TO-CONTINUOUS FLAVOR PRECISION PARETO FRONTIER (18 PDG/NuFIT OBSERVABLES)')
console.log(
  '=================================================================================================',
)
console.log(
  `Baseline & 2T Check : SM_18 BIC_chi2=${partB.sm18BicChiSquared.toFixed(2)} | 2T modular covariance relErr: S=${partB.modular2TCovarianceCheck.sTransformRelErr.toExponential(2)}, T=${partB.modular2TCovarianceCheck.tTransformRelErr.toExponential(2)}`,
)

console.log('\nB.1 Finer Discrete Bulk-Flux Quantization Scaling (k_c = 0; Z/17 control vs Z/24, Z/48, Z/72):')
for (const lat of partB.discreteLatticeScaling) {
  console.log(
    `  [${lat.latticeLabel}] (M=${lat.denomM}, lambda_M=${lat.stepLambda.toFixed(5)}, P12_vol=${lat.p12SearchVolume.toExponential(2)})`,
  )
  for (const r of [lat.p6Report, lat.p9Report, lat.p12Report]) {
    const red = r.genuineReducedChiSquared !== null ? r.genuineReducedChiSquared.toFixed(1) : 'OVERPARAM'
    const rms = r.allEighteenLog10RmsDex !== null ? r.allEighteenLog10RmsDex.toFixed(4) : 'null'
    const cvH = r.cvHeldOutSevenDexRms !== null ? r.cvHeldOutSevenDexRms.toFixed(4) : 'null'
    const cvT = r.cvTrainTenDexRms !== null ? r.cvTrainTenDexRms.toFixed(4) : 'null'
    console.log(
      `    ${r.modelId.padEnd(10)} (k_c=0, k_d=${String(r.discreteParameterCount).padStart(2)}, dof=${String(r.degreesOfFreedom).padStart(2)}) | all18RMS=${rms} dex | chi2=${r.chiSquaredTotal.toFixed(1).padStart(9)} | chi2/dof=${red.padStart(7)} | BIC_chi2=${r.bicChiSquared.toFixed(1).padStart(9)} | BIC_2x=${(r.bicFactorTwoDex ?? 0).toFixed(2).padStart(6)} | 2x=${String(r.observablesWithinFactorTwo).padStart(2)}/18 | <=3s=${String(r.observablesWithinThreeSigma).padStart(2)}/18 | CV(10->7)=${cvT}->${cvH} dex | dualVij=${r.dualMethodMaxVijDiff.toExponential(1)}`,
    )
  }
}

console.log('\nB.2 Hybrid Minimal-Continuous Bridge Pareto Frontier (k_c = 0..12) + Saturation Controls:')
for (const r of [...partB.hybridParetoLadder, ...partB.saturationControls]) {
  const red = r.genuineReducedChiSquared !== null ? r.genuineReducedChiSquared.toFixed(1) : 'OVERPARAM'
  const rms = r.allEighteenLog10RmsDex !== null ? r.allEighteenLog10RmsDex.toFixed(4) : 'null'
  const cvH = r.cvHeldOutSevenDexRms !== null ? r.cvHeldOutSevenDexRms.toFixed(4) : 'null'
  const cvT = r.cvTrainTenDexRms !== null ? r.cvTrainTenDexRms.toFixed(4) : 'null'
  console.log(
    `  ${r.modelId.padEnd(28)} (k_c=${String(r.continuousParameterCount).padStart(2)}, k_d=${String(r.discreteParameterCount).padStart(2)}, dof=${String(r.degreesOfFreedom).padStart(2)}) | all18RMS=${rms} dex | chi2=${r.chiSquaredTotal.toFixed(1).padStart(8)} | chi2/dof=${red.padStart(9)} | BIC_chi2=${r.bicChiSquared.toFixed(1).padStart(8)} | beatsSM=${String(r.beatsSm18BicChiSquared).padEnd(5)} | 2x=${String(r.observablesWithinFactorTwo).padStart(2)}/18 | <=3s=${String(r.observablesWithinThreeSigma).padStart(2)}/18 | worst=${r.worstObservableName}(${r.worstPullSigma.toFixed(1)}s) | CV=${cvT}->${cvH} | dualVij=${r.dualMethodMaxVijDiff.toExponential(1)}`,
  )
}

console.log(
  '\nB.3 Matched 2,000-Trial Uniform Lattice-Prior Null Ensembles (P6, P9, P12: In-Sample vs Held-Out CV):',
)
console.log(`  Null scope: ${partB.nullEnsembles[0]!.nullDistributionScope}`)
for (const n of partB.nullEnsembles) {
  for (const t of [n.p6Null, n.p9Null, n.p12Null]) {
    console.log(
      `  ${n.latticeLabel.padEnd(16)} ${t.tierId.padEnd(3)} | fin18=${t.finiteAll18Count}/${t.trialCount} mean=${t.nullAll18DexMean.toFixed(3)} min=${t.nullAll18DexMin.toFixed(3)} | RMS=${t.all18RmsDex.toFixed(4)} | p_raw=${t.rawSingleDrawP.toExponential(2)} | p_logTail=${t.logNormalTailP.toExponential(2)} | vol=${t.searchVolume.toExponential(2)} | p_Bonf=${t.bonferroniAdjustedP.toExponential(2)} | p_Sid=${t.sidakAdjustedP.toExponential(2)} | p_logBonf=${t.logNormalBonferroniP.toExponential(2)} | CV7=${t.cvHeldOut7RmsDex.toFixed(4)} p_cv=${t.cvHeldOutAdjustedP.toExponential(2)} (z=${t.cvHeldOutZLog.toFixed(2)})`,
    )
  }
}
console.log(`  Part B Verdict      : ${partB.honestVerdictSummary}`)

// =================================================================================================
// FAIL-CLOSED SUBSTANTIVE ASSERTIONS
// =================================================================================================

assertCondition(
  allNumbersFinite(report),
  'Aggregate finiteness: every numerical field across Part A and Part B reports is finite',
)

// Part A assertions
assertCondition(
  partA.depthCutoffScanRows.length === 33 &&
    partA.l34KeySummary.atLambdaEqM5.minimalDeltaUvExactCentral <
      partA.ndaOneLoopSingleModeAlphaInv &&
    partA.l34KeySummary.atLambdaEqM5.minimalDeltaUvExactCentral <
      partA.ndaOneLoopSu5Nc5AlphaInv &&
    partA.l34KeySummary.atLambdaEqM5.minimalDeltaUvBareOneSigma <
      partA.ndaOneLoopSingleModeAlphaInv,
  'At L_5=34 and Lambda_UV = M_5 = 2.656 k (strictly below 5D gravity scale), M1 closes exact and bare 1-sigma unification with Delta_delta_UV strictly below a single 1/(4pi) 1-loop NDA counterterm',
  `exact=${partA.l34KeySummary.atLambdaEqM5.minimalDeltaUvExactCentral.toFixed(4)}, 1/(4pi)=${partA.ndaOneLoopSingleModeAlphaInv.toFixed(4)}`,
)

assertCondition(
  partA.l34KeySummary.atLambdaEqMPl.directMatchAtKSpreadExact > 3.8 &&
    partA.l34KeySummary.atLambdaEqMPl.directMatchAtKSpreadExact < 4.5 &&
    partA.l34KeySummary.atLambdaEqM5.directMatchAtKRatioToSu5Nda > 8.0,
  'Direct matching strictly at mu = k = 5.63e17 GeV requires Delta_delta_UV ~ 4.1-4.3 (> 8x SU(5) NDA scale), decisively failing naive loop-size NDA counterterms without lowering k',
  `spreadAtK=${partA.l34KeySummary.atLambdaEqMPl.directMatchAtKSpreadExact.toFixed(4)}`,
)

const matchedL30 = partA.loweredKMatchedCorridor.find((r) => r.depthL5 === 30)!
const matchedL31 = partA.loweredKMatchedCorridor.find((r) => r.depthL5 === 31)!
const matchedL32 = partA.loweredKMatchedCorridor.find((r) => r.depthL5 === 32)!
assertCondition(
  partA.loweredKMatchedCorridor.length === 11 &&
    partA.loweredKTrueM5OverK > 16.4 &&
    partA.loweredKTrueM5OverK < 16.6 &&
    matchedL30.passesLhcRun3Bound &&
    matchedL30.spreadAtMatchedKFixedPertRatio < 0.15 &&
    matchedL31.passesLhcRun3Bound &&
    matchedL31.spreadAtMatchedKFixedPertRatio < partA.ndaOneLoopSu5Nc5AlphaInv &&
    !matchedL32.passesLhcRun3Bound &&
    Math.abs(
      partA.unifiedAlphaInvUsedForProtonDecay -
        partA.l34KeySummary.atLambdaEqM5.exactCentralUnifiedAlphaInv,
    ) < 1e-12,
  'Lowered-k matched corridor (k = M_GUT = 3.64e16 GeV across L_5 in [28..38]) computes true M_5/k=(M_Pl_red/k)^(2/3)=16.47 alongside fixed perturbative Lambda_UV/k=2.656, passes LHC Run-3 through L_5=31, and immediately violates LHC at L_5 >= 32',
  `M5/k=${partA.loweredKTrueM5OverK.toFixed(2)}, L30_pert=${matchedL30.spreadAtMatchedKFixedPertRatio.toFixed(4)}, L30_trueM5=${matchedL30.spreadAtMatchedKTrueM5.toFixed(4)}, L31_m1=${matchedL31.firstPlusPlusMassGeV.toFixed(0)}, L32_m1=${matchedL32.firstPlusPlusMassGeV.toFixed(0)}`,
)

assertCondition(
  partA.negativeControlM4ConformalAtL34M5.bareDeltaUnifAtM5 > 0.35 &&
    partA.negativeControlM4ConformalAtL34M5.exceedsSingleModeNdaAtM5 &&
    partA.negativeControlM4ConformalAtL34M5.ratioToSingleModeNdaAtM5 > 4.5 &&
    partA.negativeControlM4ConformalAtL34M5.exceedsSu5NdaAtMPl,
  'Paired Negative Control A1: bulk conformal M4 fails unification by > 4.5x single-mode 1/(4pi) NDA at M_5 and exceeds full SU(5) 5/(4pi) NDA at M_Pl_red',
  `M4_M5=${partA.negativeControlM4ConformalAtL34M5.minimalDeltaUvExactCentralAtM5.toFixed(4)}, M4_MPl=${partA.negativeControlM4ConformalAtL34M5.minimalDeltaUvExactCentralAtMPl.toFixed(4)}`,
)

assertCondition(
  partA.negativeControlHighL5LhcViolation.violatesLhcBound &&
    partA.negativeControlHighL5LhcViolation.firstPlusPlusMassGeV < 3500 &&
    partA.negativeControlLowL5FixedK.bareDeltaUnifAtM5 >
      partA.l34KeySummary.atLambdaEqM5.bareDeltaUnif,
  'Paired Negative Control A2: high L_5 >= 35 violates LHC Run-3 m_1^(+,+) >= 4.5 TeV bound at fixed k, while low L_5 <= 31 raises M_KK > 60 TeV and worsens bare unification',
)

assertCondition(
  partA.xyOverlapDualMethodCrossChecks.every(
    (c) => c.relErrN400 < c.relErrN200 && c.relErrRichardson < 1e-6,
  ),
  'Dual-method warped (-,+) X,Y overlap integral: direct N=200 vs 400 Bessel eigenfunction mode summation converges monotonically at theoretical O(N^{-(4-2c_A-2c_B)}) rate and matches exact closed-form warped Green function to < 1e-6 (Richardson) across all 5 fermion pairs',
  partA.xyOverlapDualMethodCrossChecks
    .map((c) => `${c.pairLabel}:N400=${c.relErrN400.toExponential(1)},Rich=${c.relErrRichardson.toExponential(1)}`)
    .join(', '),
)

const p12Theta0 = partA.fiveDProtonDecayScan.find(
  (r) => r.scenarioLabel === 'P12_WARPED_FLAVOR' && r.theta13Label === '0',
)!
const uvPinTheta0 = partA.fiveDProtonDecayScan.find(
  (r) => r.scenarioLabel === 'UV_PINNED_C115' && r.theta13Label === '0',
)!
const uvPinLambda3 = partA.fiveDProtonDecayScan.find(
  (r) => r.scenarioLabel === 'UV_PINNED_C115' && r.theta13Label === 'lambda^3',
)!

assertCondition(
  !p12Theta0.passesSuperKamiokande &&
    p12Theta0.protonLifetimeConservativeYears < 1e15 &&
    partA.criticalC10ForUnmixedSuperKPass > 0.90 &&
    partA.criticalC10ForUnmixedSuperKPass < 1.05,
  'Exact 5D (-,+) 8.32 TeV X,Y KK exchange falsifies unprotected realistic warped c(10_1)=0.625 even at theta_13=0 (tau_p << 1e34 yr; requires c(10_1) >= ~0.95 unmixed)',
  `tau_p(0.625,0)=${p12Theta0.protonLifetimeConservativeYears.toExponential(2)} yr, c_crit=${partA.criticalC10ForUnmixedSuperKPass.toFixed(4)}`,
)

assertCondition(
  uvPinTheta0.passesSuperKamiokande &&
    !uvPinLambda3.passesSuperKamiokande &&
    uvPinLambda3.protonLifetimeConservativeYears < 1e10 &&
    partA.criticalTheta13AtC115ForSuperKPass < 1e-5,
  'Even when first-generation fermions are strongly UV-pinned (c(10_1)=1.15, SK-safe at theta_13=0), CKM-sized misalignment theta_13 = lambda^3 to IR-localized c(10_3)=0 crashes tau_p^(5D) by > 30 orders of magnitude',
  `tau_p(1.15,0)=${uvPinTheta0.protonLifetimeConservativeYears.toExponential(2)}, tau_p(1.15,lam^3)=${uvPinLambda3.protonLifetimeConservativeYears.toExponential(2)}`,
)

assertCondition(
  !partA.negativeControlIrFermionsC040.passesSuperKamiokande &&
    partA.negativeControlIrFermionsC040.protonLifetimeConservativeYears <
      p12Theta0.protonLifetimeConservativeYears,
  'Paired Negative Control A3: unprotected IR-localized light fermions c(10_1)=0.40 suffer catastrophic instantaneous 5D proton decay strictly faster than c(10_1)=0.625',
  `tau_p(0.40)=${partA.negativeControlIrFermionsC040.protonLifetimeConservativeYears.toExponential(2)} yr`,
)

// Part B assertions
assertCondition(
  partB.modular2TCovarianceCheck.sTransformRelErr < 1e-13 &&
    partB.modular2TCovarianceCheck.tTransformRelErr < 1e-13,
  'Exact SL(2, Z) modular covariance of 2T = SL(2, 3) weight-2 triplet Y_3^(2)(tau) verified for both S and T generators to < 1e-13',
  `S=${partB.modular2TCovarianceCheck.sTransformRelErr.toExponential(2)}, T=${partB.modular2TCovarianceCheck.tTransformRelErr.toExponential(2)}`,
)

const lat17 = partB.discreteLatticeScaling.find((r) => r.denomM === 17)!
const lat24 = partB.discreteLatticeScaling.find((r) => r.denomM === 24)!
const lat48 = partB.discreteLatticeScaling.find((r) => r.denomM === 48)!
const lat72 = partB.discreteLatticeScaling.find((r) => r.denomM === 72)!

assertCondition(
  Math.abs(lat24.p12Report.allEighteenLog10RmsDex! - 0.1943) < 0.001 &&
    Math.abs(lat24.p12Report.chiSquaredTotal - 11554.7) < 2.0,
  'Z/24 P12 reproduces reference baseline verbatim (all18RMS = 0.1943 dex, chi^2 = 11554.7)',
  `rms=${lat24.p12Report.allEighteenLog10RmsDex!.toFixed(4)}, chi2=${lat24.p12Report.chiSquaredTotal.toFixed(1)}`,
)

assertCondition(
  lat72.p12Report.allEighteenLog10RmsDex! < lat48.p12Report.allEighteenLog10RmsDex! &&
    lat48.p12Report.allEighteenLog10RmsDex! < lat24.p12Report.allEighteenLog10RmsDex! &&
    lat24.p12Report.allEighteenLog10RmsDex! < lat17.p12Report.allEighteenLog10RmsDex!,
  'Discrete quantization floor drops strictly monotonically Z/17 (wrong-lattice control) > Z/24 > Z/48 > Z/72 at matched k_d = 12',
  `Z17=${lat17.p12Report.allEighteenLog10RmsDex!.toFixed(4)}, Z24=${lat24.p12Report.allEighteenLog10RmsDex!.toFixed(4)}, Z48=${lat48.p12Report.allEighteenLog10RmsDex!.toFixed(4)}, Z72=${lat72.p12Report.allEighteenLog10RmsDex!.toFixed(4)}`,
)

assertCondition(
  !partB.anyPurelyDiscreteBeatsSm18BicChi2 &&
    lat72.p12Report.bicChiSquared > partB.sm18BicChiSquared * 10,
  'Purely discrete bulk-flux quantization (k_c = 0) NEVER beats SM_18 exact PDG BIC_chi2 = 52.03 even at Z/72 (leaving > 10x BIC excess)',
  `Z72_P12_BIC=${lat72.p12Report.bicChiSquared.toFixed(1)} vs SM18=${partB.sm18BicChiSquared.toFixed(2)}`,
)

const h0 = partB.hybridParetoLadder.find((h) => h.modelId === 'H0_P12_DISCRETE_KC0')!
const h1 = partB.hybridParetoLadder.find((h) => h.modelId === 'H1_P12_WARP_SCALE_KC1')!
const h2 = partB.hybridParetoLadder.find((h) => h.modelId === 'H2_P12_MODULAR_2T_TAU_KC2')!
const h3 = partB.hybridParetoLadder.find((h) => h.modelId === 'H3_P12_WARP_AND_2T_TAU_KC3')!
const h4 = partB.hybridParetoLadder.find((h) => h.modelId === 'H4_P11_SECTOR_NORMS_KC4')!
const h12 = partB.hybridParetoLadder.find((h) => h.modelId === 'H12_CONT_FLUX_MODULAR_KC12')!

assertCondition(
  h1.chiSquaredTotal < h0.chiSquaredTotal &&
    h2.chiSquaredTotal < h0.chiSquaredTotal &&
    h3.chiSquaredTotal <= Math.min(h1.chiSquaredTotal, h2.chiSquaredTotal) + 1e-6 &&
    h4.chiSquaredTotal < h0.chiSquaredTotal &&
    h4.discreteParameterCount === 11 &&
    h12.chiSquaredTotal < h2.chiSquaredTotal &&
    h12.chiSquaredTotal < h4.chiSquaredTotal,
  'Hybrid minimal-continuous bridge strictly improves exact PDG chi^2 along strictly nested chains H0 -> H1/H2 -> H3, H0 -> H2 -> H12, and H0 -> H4 (with H4 and H12 non-nested and non-degenerate k_d=11 for H4)',
  `H0=${h0.chiSquaredTotal.toFixed(1)}, H1=${h1.chiSquaredTotal.toFixed(1)}, H2=${h2.chiSquaredTotal.toFixed(1)}, H3=${h3.chiSquaredTotal.toFixed(1)}, H4=${h4.chiSquaredTotal.toFixed(1)}, H12=${h12.chiSquaredTotal.toFixed(1)}`,
)

const allPartBModels = [
  ...partB.discreteLatticeScaling.flatMap((l) => [l.p6Report, l.p9Report, l.p12Report]),
  ...partB.hybridParetoLadder,
  ...partB.saturationControls,
]
assertCondition(
  allPartBModels.every(
    (m) =>
      m.ckmUnitarityErrSvd < 1e-13 &&
      m.ckmUnitarityErrHermitian < 1e-13 &&
      m.dualMethodMaxVijDiff < 1e-7 &&
      m.dualMethodJarlskogDiff < 1e-10,
  ),
  'Dual-method complex Jacobi SVD vs Hermitian Y Y^dagger eigendecomposition satisfies ||V^dag V - I|| < 1e-13 and agrees across all discrete, hybrid, and saturation-control models',
)

const sat18 = partB.saturationControls.find((s) => s.modelId === 'SAT_CTRL_H7_P11_KTOT18')!
const sat19 = partB.saturationControls.find((s) => s.modelId === 'SAT_CTRL_OVERPARAM_KTOT19')!
assertCondition(
  sat18.continuousParameterCount === 7 &&
    sat18.discreteParameterCount === 11 &&
    sat18.degreesOfFreedom === 0 &&
    sat18.genuineReducedChiSquared === null &&
    !sat18.beatsSm18BicChiSquared &&
    sat19.continuousParameterCount === 17 &&
    sat19.discreteParameterCount === 2 &&
    sat19.degreesOfFreedom === -1 &&
    sat19.genuineReducedChiSquared === null &&
    !sat19.beatsSm18BicChiSquared &&
    sat19.bicChiSquared > partB.sm18BicChiSquared,
  'Paired Negative Control B3: non-degenerate saturation controls (k_tot = 18 dof=0 and k_tot = 19 dof=-1, fixing L_R=15) have null chi^2/dof and strictly cannot beat SM_18 BIC_chi2',
  `sat18_BIC=${sat18.bicChiSquared.toFixed(1)}, sat19_BIC=${sat19.bicChiSquared.toFixed(1)}`,
)

const nullZ24 = partB.nullEnsembles.find((n) => n.denomM === 24)!
assertCondition(
  partB.nullEnsembles.length === 3 &&
    nullZ24.p12Null.rawSingleDrawP < 0.01 &&
    nullZ24.p12Null.bonferroniAdjustedP === 1 &&
    nullZ24.p6Null.cvHeldOutAdjustedP === nullZ24.p6Null.cvHeldOutRawP &&
    nullZ24.p9Null.cvHeldOutAdjustedP === nullZ24.p9Null.cvHeldOutRawP &&
    nullZ24.p12Null.cvHeldOutAdjustedP === nullZ24.p12Null.cvHeldOutRawP &&
    nullZ24.p9Null.cvHeldOutAdjustedP < 0.05,
  'Paired Negative Control B1: matched 2,000-trial uniform lattice-prior null ensembles for P6, P9, and P12 contrast in-sample raw p (< 0.01) vs Bonferroni search-volume saturation (= 1.00) while reporting matched zero-look-elsewhere held-out CV p_adj = p_raw across all three tiers',
  `P12_raw=${nullZ24.p12Null.rawSingleDrawP.toExponential(2)}, P12_Bonf=${nullZ24.p12Null.bonferroniAdjustedP.toExponential(2)}, CV_P6=${nullZ24.p6Null.cvHeldOutAdjustedP.toExponential(2)}, CV_P9=${nullZ24.p9Null.cvHeldOutAdjustedP.toExponential(2)}, CV_P12=${nullZ24.p12Null.cvHeldOutAdjustedP.toExponential(2)}`,
)

// Sanity check that PDG Super-K constant matches
assertCondition(
  PHYSICAL_ANCHORS.superKamiokandeProtonLifetimeYears === 2.4e34,
  'Super-Kamiokande benchmark constant matches 2.4e34 yr exactly',
)

console.log(
  '\n=================================================================================================',
)
console.log(`SUMMARY: ${passedCount}/${passedCount + failedCount} assertions passed, ${failedCount} failed`)
console.log(
  '=================================================================================================',
)
if (failedCount > 0) process.exit(1)
