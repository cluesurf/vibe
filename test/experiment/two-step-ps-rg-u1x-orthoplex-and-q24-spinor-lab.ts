// =================================================================================================
// EXECUTABLE RUNNER: TWO-STEP PATI-SALAM MATRIX YUKAWA RG, CANONICAL 5-ORTHOPLEX U(1)_X GRADING,
// AND 2_s (+) 1 SPINOR-PLUS-SINGLET EMBEDDING INSIDE C[Q_24]
// =================================================================================================
//
// Run directly with zero external dependencies:
//   node --experimental-strip-types test/experiment/two-step-ps-rg-u1x-orthoplex-and-q24-spinor-lab.ts
// =================================================================================================

import {
  PATI_SALAM_SCALE_DELTA_D16_GEV,
  GUT_SCALE_DELTA_D5_GEV,
  runTwoStepPsU1xAndQ24SpinorLab,
  type Spin10TwoStepFitRow,
} from '../../code/physics/two-step-ps-rg-u1x-orthoplex-and-q24-spinor-lab.ts'

function assertInvariant(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`INVARIANT FAILED: ${message}`)
  }
}

function padRight(text: string, width: number): string {
  return text.length >= width ? text.slice(0, width) : text + ' '.repeat(width - text.length)
}

function padLeft(text: string, width: number): string {
  return text.length >= width ? text : ' '.repeat(width - text.length) + text
}

function printClosureTable(title: string, rows: readonly Spin10TwoStepFitRow[]): void {
  console.log(`\n${title}`)
  console.log(
    `${padRight('ID / Model', 54)} ${padLeft('p(D17/15)', 10)} ${padLeft('O(1)', 5)} ${padLeft('dPS%', 6)} ${padLeft('RMS17%', 7)} ${padLeft('chi2', 8)} ${padLeft('c2/D17', 7)} ${padLeft('qRMS%', 6)} ${padLeft('lRMS%', 6)} ${padLeft('dCKM', 6)} ${padLeft('dPMNS', 6)} ${padLeft('b/t', 6)} ${padLeft('mu/s', 6)} ${padLeft('d/e', 6)} ${padLeft('BG_uc', 6)} ${padLeft('BG_ex', 6)} ${padLeft('SL2Z', 8)}`,
  )
  for (const r of rows) {
    console.log(
      `${padRight(`${r.benchmarkId} ${r.label}`, 54)} ` +
        `${padLeft(`${r.parameterCount}(${r.dof17}/${r.dof15Indep})`, 10)} ` +
        `${padLeft(r.strictlyO1 ? 'yes' : 'no', 5)} ` +
        `${padLeft(r.deltaPsThresholdPct.toFixed(2), 6)} ` +
        `${padLeft(r.rmsSeventeenPct.toFixed(2), 7)} ` +
        `${padLeft(r.chi2Seventeen.toFixed(2), 8)} ` +
        `${padLeft(r.chi2PerDof17.toFixed(2), 7)} ` +
        `${padLeft(r.quarkRmsPct.toFixed(2), 6)} ` +
        `${padLeft(r.leptonRmsPct.toFixed(2), 6)} ` +
        `${padLeft(r.deltaCkmDegrees.toFixed(1), 6)} ` +
        `${padLeft(r.deltaPmnsDegrees.toFixed(1), 6)} ` +
        `${padLeft(r.bottomOverTau.toFixed(3), 6)} ` +
        `${padLeft(r.muonOverStrange.toFixed(2), 6)} ` +
        `${padLeft(r.downOverElectron.toFixed(2), 6)} ` +
        `${padLeft(r.bgMuOverMc.toFixed(0), 6)} ` +
        `${padLeft(r.bgExclMuMc.toFixed(0), 6)} ` +
        `${padLeft(r.sl2zObsErr.toExponential(1), 8)}`,
    )
    console.log(
      `   ${r.bulkLabel} | ${r.vevSummary} | yukSpread=${r.yukawaSpread.toFixed(2)}x | c2/D15=${r.chi2PerDof15.toFixed(2)} | Smnu=${r.sumMnuMeV.toFixed(1)}meV | mbb=${r.mBetaBetaMeV.toFixed(2)}meV | J>0:${r.physicalJckmPositive} | tak=${r.takagiResidual.toExponential(1)} | mrRes=${r.mrInvResidual.toExponential(1)}`,
    )
    console.log(`   res: ${r.observableSummary}`)
  }
}

function main(): void {
  const report = runTwoStepPsU1xAndQ24SpinorLab()
  const {
    lockedTau1610,
    lockedTau398,
    test1OrthoplexGrading,
    test2TwoStepClosure,
    test3Q24SpinorEmbedding,
    elapsedSeconds,
  } = report

  console.log('====================================================================================================================')
  console.log('TWO-STEP PATI-SALAM MATRIX YUKAWA RG, CANONICAL 5-ORTHOPLEX U(1)_X GRADING, AND C[Q_24] SPINOR EMBEDDING')
  console.log('====================================================================================================================')

  console.log('\n[LOCKED GLOBAL MINKOWSKI VACUA]')
  console.log(
    `  W = S(1 + 6u + 10u^2)/eta^6 [CP+]: tau = +${lockedTau1610.tau.real.toFixed(8)} + ${lockedTau1610.tau.imaginary.toFixed(8)}i | u = ${lockedTau1610.uValue.real.toFixed(6)}${lockedTau1610.uValue.imaginary.toFixed(6)}i | V = ${lockedTau1610.potentialV.toExponential(2)} | SL(2,Z) = ${lockedTau1610.sl2zPotentialErr.toExponential(2)}`,
  )
  console.log(
    `  W = S(3 + 9u + 8u^2)/eta^6       : tau = ${lockedTau398.tau.real.toFixed(8)} + ${lockedTau398.tau.imaginary.toFixed(8)}i | u = ${lockedTau398.uValue.real.toFixed(6)}+${lockedTau398.uValue.imaginary.toFixed(6)}i | V = ${lockedTau398.potentialV.toExponential(2)} | SL(2,Z) = ${lockedTau398.sl2zPotentialErr.toExponential(2)}`,
  )

  console.log('\n[TEST 1A] CANONICAL 5-ORTHOPLEX U(1)_X AND PATI-SALAM G_{422} GRADING ON 16_L FACETS')
  const t1 = test1OrthoplexGrading
  console.log(
    `  Facets: ${t1.totalFacets} total, ${t1.chiral16LCount} chiral 16_L | SU(5)xU(1)_X counts: 10_{+1}=${t1.su5Count10}, 5bar_{-3}=${t1.su5Count5bar}, 1_{+5}=${t1.su5Count1} | G_422 counts: (4,2,1)=${t1.patiSalamCount421}, (4bar,1,2)=${t1.patiSalamCount4bar12}`,
  )
  console.log(
    `  Exact U(1)_X anomalies: Tr(X)=${t1.traceX.toFixed(12)}, Tr(X^3)=${t1.traceXCubed.toFixed(12)}, Tr(Y^2 X)=${t1.traceYSqX.toFixed(12)}, Tr(Y X^2)=${t1.traceYXSq.toFixed(12)}, Tr(T3L^2 X)=${t1.traceT3LSqX.toFixed(12)}, Tr(T3C^2 X)=${t1.traceT3CSqX.toFixed(12)}, Tr(T8C^2 X)=${t1.traceT8CSqX.toFixed(12)}`,
  )
  console.log(
    `  Cl(10) commutants: ||[SU(5), X]||=${t1.su5CommutatorWithXMaxErr.toExponential(1)}, SU(5) closure=${t1.su5LieAlgebraClosureErr.toExponential(1)} | ||[G_422, P_LR]||=${t1.patiSalamCommutatorWithPLRMaxErr.toExponential(1)}, G_422 closure=${t1.patiSalamLieAlgebraClosureErr.toExponential(1)} | W(D_5) sign alignment=${t1.flippedVsCanonicalWeylD5Exact}`,
  )
  console.log(
    `${padRight('Mask', 5)} ${padRight('eps (5-orthoplex)', 20)} ${padRight('eta (canonical)', 20)} ${padLeft('X', 4)} ${padLeft('q_X', 4)} ${padRight('SU(5)', 10)} ${padLeft('P_LR', 5)} ${padRight('G_422', 11)} ${padLeft('B-L', 6)} ${padLeft('T3L', 5)} ${padLeft('T3R', 5)} ${padLeft('Y', 6)} ${padLeft('Q', 6)} ${padRight('State', 7)} ${padLeft('n528', 5)}`,
  )
  for (const row of t1.facetRows) {
    const fmtS = (s: readonly [number, number, number, number, number]) =>
      `(${s.map((v) => (v > 0 ? '+' : '-')).join(',')})`
    console.log(
      `${padRight(String(row.mask), 5)} ${padRight(fmtS(row.orthoplexSignsEps), 20)} ${padRight(fmtS(row.canonicalSu5SignsEta), 20)} ${padLeft(String(row.chargeX), 4)} ${padLeft(String(row.integerStepQx), 4)} ${padRight(row.su5Multiplet, 10)} ${padLeft(String(row.parityLR), 5)} ${padRight(row.patiSalamMultiplet, 11)} ${padLeft(row.bMinusL.toFixed(2), 6)} ${padLeft(row.t3L.toFixed(1), 5)} ${padLeft(row.t3R.toFixed(1), 5)} ${padLeft(row.hyperchargeY.toFixed(2), 6)} ${padLeft(row.electricChargeQ.toFixed(2), 6)} ${padRight(row.particleLabel, 7)} ${padLeft(String(row.linearU1xLayer528), 5)}`,
    )
  }

  console.log('\n[TEST 1B] ZERO-AD-HOC BULK LOCALIZATION LAWS & EXACT TYPE-I SEESAW F_1 CANCELLATION')
  for (const law of t1.localizationLaws) {
    console.log(
      `  ${padRight(law.lawName, 36)} | ${padRight(law.formula, 40)} | (${law.n10},${law.n5bar},${law.n1}) | valid=${law.allNonNegativeIntegers} | ${law.notes}`,
    )
  }
  const sc = t1.seesawCancellation
  console.log(
    `  Seesaw cancellation (${sc.layersCompared}): max ||M_nu(528)-M_nu(522)||/||M_nu|| = ${sc.maxMnuRelativeDiff.toExponential(2)} | max diff across all 17 obs = ${sc.maxAll17ObservablesRelativeDiff.toExponential(2)}`,
  )
  console.log(
    `  Heavy M_R singular values (5,2,2): [${sc.mrEigenvaluesBase522.map((x) => x.toExponential(3)).join(', ')}]`,
  )
  console.log(
    `  Heavy M_R singular values (5,2,8): [${sc.mrEigenvaluesLinear528.map((x) => x.toExponential(3)).join(', ')}]`,
  )
  console.log(
    `  EXACT |det M_R(528)/det M_R(522)| = ${sc.mrDetSuppressionRatio.toExponential(6)} vs w^24 = phi^{-48} = ${sc.exactPhiMinus48.toExponential(6)} (relErr = ${sc.mrDetSuppressionRatioErr.toExponential(2)})`,
  )
  console.log(
    `  Asymptotic s_1(528)/s_1(522) = ${sc.mrDoubletSuppressionRatio.toExponential(5)} vs w^12 = phi^{-24} = ${sc.exactPhiMinus24.toExponential(5)} (O(w^4) shift = ${(sc.mrDoubletSuppressionRatioErr * 100).toFixed(2)}%) | s_3 ratio = ${sc.mrHeavyPairSuppressionRatio.toExponential(4)} vs phi^{-12} = ${sc.exactPhiMinus12.toExponential(4)}`,
  )
  console.log(
    `  Uniform n_{1,3} scale targets from M_GUT = 7.35e15: phi^{-12} -> ${sc.uniformShiftN3Equals3ScaleGeV.toExponential(2)} GeV | phi^{-20} -> ${sc.uniformShiftN3Equals5ScaleGeV.toExponential(2)} GeV | phi^{-24} -> ${sc.uniformShiftN3Equals6ScaleGeV.toExponential(2)} GeV`,
  )

  console.log('\n[TEST 1C] DIRECT PATI-SALAM (n_L, n_R) BULK-SPLITTING AUDIT (ZERO SU(5) BREAKING IN BULK)')
  console.log(
    `${padRight('ID / Bulk (nL, nR)', 28)} ${padLeft('p(D17/15)', 10)} ${padLeft('O(1)', 5)} ${padLeft('RMS17%', 7)} ${padLeft('chi2', 9)} ${padLeft('qRMS%', 7)} ${padLeft('lRMS%', 7)} ${padLeft('dCKM', 6)} ${padLeft('b/t', 6)} ${padLeft('mu/s', 6)} ${padLeft('d/e', 6)} ${padLeft('BG_uc', 6)} ${padLeft('BG_ex', 6)} ${padLeft('SL2Z', 8)}`,
  )
  for (const r of t1.patiSalamBulkSplitRows) {
    console.log(
      `${padRight(`${r.benchmarkId} G_422 (nL=${r.nLeft}, nR=${r.nRight})`, 28)} ` +
        `${padLeft(`${r.parameterCount}(${r.dof17}/${r.dof15Indep})`, 10)} ` +
        `${padLeft(r.strictlyO1 ? 'yes' : 'no', 5)} ` +
        `${padLeft(r.rmsSeventeenPct.toFixed(2), 7)} ` +
        `${padLeft(r.chi2Seventeen.toFixed(2), 9)} ` +
        `${padLeft(r.quarkRmsPct.toFixed(2), 7)} ` +
        `${padLeft(r.leptonRmsPct.toFixed(2), 7)} ` +
        `${padLeft(r.deltaCkmDegrees.toFixed(1), 6)} ` +
        `${padLeft(r.bottomOverTau.toFixed(3), 6)} ` +
        `${padLeft(r.muonOverStrange.toFixed(2), 6)} ` +
        `${padLeft(r.downOverElectron.toFixed(2), 6)} ` +
        `${padLeft(r.bgMuOverMc.toFixed(0), 6)} ` +
        `${padLeft(r.bgExclMuMc.toFixed(0), 6)} ` +
        `${padLeft(r.sl2zObsErr.toExponential(1), 8)}`,
    )
  }

  console.log('\n[TEST 2A] EXACT TWO-STEP SM -> G_PS (M_PS = 1.95e11 GeV) -> Spin(10) (M_GUT = 7.35e15 GeV) MATRIX YUKAWA RG')
  const rg = test2TwoStepClosure.rgReport
  console.log(
    `  Exact G_422 gauge coeff 3(C_2(4)+C_2(4bar)) = 45/4 verified=${rg.g422GaugeCoeff45Over4Verified} | Y_d=Y_e degeneracy preservation err=${rg.g422ExactDegeneracyPreservationErr.toExponential(2)}`,
  )
  const rgRows = [
    { label: 'SM at M_Z (91.19 GeV)', t: rg.smAtMzTargets, a: 'n/a' },
    { label: 'SM at M_PS (1.95e11 GeV)', t: rg.smAtMps195Targets, a: 'n/a' },
    { label: '1-step SM at M_GUT (7.35e15 GeV)', t: rg.smOneStepAtMgut, a: 'n/a' },
    {
      label: rg.psModeAAtMgut195.label,
      t: rg.psModeAAtMgut195.targets,
      a: `a2R=${rg.psModeAAtMgut195.alpha2RInvAtGut.toFixed(2)},a2L=${rg.psModeAAtMgut195.alpha2LInvAtGut.toFixed(2)},a4C=${rg.psModeAAtMgut195.alpha4CInvAtGut.toFixed(2)}`,
    },
    {
      label: rg.psModeANoYnuAtMgut195.label,
      t: rg.psModeANoYnuAtMgut195.targets,
      a: `a2R=${rg.psModeANoYnuAtMgut195.alpha2RInvAtGut.toFixed(2)},a2L=${rg.psModeANoYnuAtMgut195.alpha2LInvAtGut.toFixed(2)},a4C=${rg.psModeANoYnuAtMgut195.alpha4CInvAtGut.toFixed(2)}`,
    },
    {
      label: rg.psModeBWith15AtMgut195.label,
      t: rg.psModeBWith15AtMgut195.targets,
      a: `a2R=${rg.psModeBWith15AtMgut195.alpha2RInvAtGut.toFixed(2)},a2L=${rg.psModeBWith15AtMgut195.alpha2LInvAtGut.toFixed(2)},a4C=${rg.psModeBWith15AtMgut195.alpha4CInvAtGut.toFixed(2)}`,
    },
    {
      label: rg.psModeAAtMgut145.label,
      t: rg.psModeAAtMgut145.targets,
      a: `a2R=${rg.psModeAAtMgut145.alpha2RInvAtGut.toFixed(2)},a2L=${rg.psModeAAtMgut145.alpha2LInvAtGut.toFixed(2)},a4C=${rg.psModeAAtMgut145.alpha4CInvAtGut.toFixed(2)}`,
    },
    {
      label: rg.psModeAAtMgut1390.label,
      t: rg.psModeAAtMgut1390.targets,
      a: `a2R=${rg.psModeAAtMgut1390.alpha2RInvAtGut.toFixed(2)},a2L=${rg.psModeAAtMgut1390.alpha2LInvAtGut.toFixed(2)},a4C=${rg.psModeAAtMgut1390.alpha4CInvAtGut.toFixed(2)}`,
    },
  ]
  console.log(
    `${padRight('RG Stage / Model', 48)} ${padLeft('b/tau', 7)} ${padLeft('mu/s', 7)} ${padLeft('d/e', 7)} ${padLeft('u/c', 8)} ${padLeft('c/t', 8)} ${padLeft('d/s', 7)} ${padLeft('s/b', 7)} ${padLeft('Vcb', 7)} ${padLeft('Vub', 7)} ${padLeft('dCKM', 6)}`,
  )
  for (const r of rgRows) {
    const t = r.t
    console.log(
      `${padRight(r.label, 48)} ${padLeft(t.mBottomOverTau.toFixed(4), 7)} ${padLeft(t.mMuonOverStrange.toFixed(3), 7)} ${padLeft(t.mDownOverElectron.toFixed(3), 7)} ${padLeft(t.mUpOverCharm.toFixed(5), 8)} ${padLeft(t.mCharmOverTop.toFixed(5), 8)} ${padLeft(t.mDownOverStrange.toFixed(4), 7)} ${padLeft(t.mStrangeOverBottom.toFixed(4), 7)} ${padLeft(t.vCb.toFixed(4), 7)} ${padLeft(t.vUb.toFixed(5), 7)} ${padLeft(t.deltaCkmDegrees.toFixed(2), 6)}`,
    )
    if (r.a !== 'n/a') console.log(`   gauge at M_GUT: ${r.a}`)
  }
  console.log(
    `  2-step PS shift vs 1-step SM: Mode A (Phi) b/tau=${rg.psShiftVsOneStepSmPct.bottomOverTauModeAPct.toFixed(2)}%, mu/s=${rg.psShiftVsOneStepSmPct.muonOverStrangeModeAPct.toFixed(2)}%, d/e=${rg.psShiftVsOneStepSmPct.downOverElectronModeAPct.toFixed(2)}% | Mode B (Phi+15) b/tau=${rg.psShiftVsOneStepSmPct.bottomOverTauModeBPct.toFixed(2)}%, mu/s=${rg.psShiftVsOneStepSmPct.muonOverStrangeModeBPct.toFixed(2)}%, d/e=${rg.psShiftVsOneStepSmPct.downOverElectronModeBPct.toFixed(2)}%`,
  )

  printClosureTable(
    `[TEST 2B] LOCKED +tau_{1610} SPIN(10) 17-OBS CLOSURE ON TWO-STEP PS TARGETS (M_PS=${PATI_SALAM_SCALE_DELTA_D16_GEV.toExponential(2)}, M_GUT=${GUT_SCALE_DELTA_D5_GEV.toExponential(2)})`,
    test2TwoStepClosure.closureRows,
  )

  console.log('\n[TEST 3] EXACT 2_s (+) 1 SPINOR-PLUS-SINGLET EMBEDDING DIRECTLY INSIDE THE 24-CELL C[Q_24]')
  const t3 = test3Q24SpinorEmbedding
  console.log(
    `  |2T|=${t3.groupOrder2T}, cosets=${t3.cosetSizes.join('+')}, ||[rho_L, rho_R]||_576=${t3.leftRightCommutatorMaxErr576.toExponential(1)}, <g_S,g_T> order=${t3.generatorRelationsErr.generatedOrder}, S^2-Z=${t3.generatorRelationsErr.sSqMinusZ.toExponential(1)}, T^3-I=${t3.generatorRelationsErr.tCubedMinusI.toExponential(1)}, (ST)^3-Z=${t3.generatorRelationsErr.stCubedMinusZ.toExponential(1)}, V_-(S^2+I)=${t3.generatorRelationsErr.vMinusSSqPlusPiMinus.toExponential(1)}, V_-((ST)^3+I)=${t3.generatorRelationsErr.vMinusStCubedPlusPiMinus.toExponential(1)}`,
  )
  console.log(
    `  Antipodal split C[Q_24] = V_+ (+) V_-: Z^2-I=${t3.antipodalCentralSplit.zSquaredMinusIErr.toExponential(1)}, ||[Z,rho_L]||=${t3.antipodalCentralSplit.zCommutesWithAll24Err.toExponential(1)}, dims=(${t3.antipodalCentralSplit.dimVPlus}, ${t3.antipodalCentralSplit.dimVMinus}), Pi_+ Pi_-=${t3.antipodalCentralSplit.orthogonalityVPlusVMinusErr.toExponential(1)}`,
  )
  console.log(`  V_+ (bosonic A_4) irreps: ${JSON.stringify(t3.antipodalCentralSplit.vPlusIrrepMultiplicities)}`)
  console.log(`  V_- (spinorial 2T) irreps: ${JSON.stringify(t3.antipodalCentralSplit.vMinusIrrepMultiplicities)}`)
  for (const r of t3.embeddedReps) {
    console.log(
      `  repD=${r.repD} [${r.repLabel}]: P^2-P=${r.projectorIdempotencyErr.toExponential(1)}, rank(P)=${r.projectorTraceRank}, P in V_-=${r.projectorLivesInVMinusErr.toExponential(1)}, B^dag B-I=${r.basisOrthonormalityErr.toExponential(1)}, 2T-inv(all 24)=${r.twoTInvarianceMaxErrAll24.toExponential(1)}, hom(576)=${r.all24HomomorphismErr.toExponential(1)}, U-unit=${r.unitaryIntertwinerErr.toExponential(1)}, match(S/T)=${r.modularMatchSErr.toExponential(1)}/${r.modularMatchTErr.toExponential(1)}, Tr(rho(-1))=${r.centralElementTraceReal.toFixed(6)}+${r.centralElementTraceImag.toFixed(6)}i, Z-support(01/2)=${r.basisSupportOnVMinusCols01Err.toExponential(1)}/${r.basisSupportOnVPlusCol2Err.toExponential(1)}`,
    )
  }
  console.log(
    `  Live modular form Y^{(1)}_2(+tau_{1610}) covariance using extracted Q_24 matrices: S-err=${t3.liveModularFormCheckAtLockedTau.y1DoubletSCovarianceErr.toExponential(2)}, T-err=${t3.liveModularFormCheckAtLockedTau.y1DoubletTCovarianceErr.toExponential(2)}`,
  )
  console.log(
    `  Central-element trace contrast: Tr_{3_color}(-1) = +${t3.traceContrastColorVsSpinor.trace3ColorAtMinusOne} vs Tr_{2_s (+) 1}(-1) = ${t3.traceContrastColorVsSpinor.trace2sPlus1AtMinusOne}`,
  )
  console.log(`\nTotal runtime: ${elapsedSeconds.toFixed(2)} s`)

  // -----------------------------------------------------------------------------------------------
  // FAIL-CLOSED MATHEMATICAL INVARIANT ASSERTIONS
  // -----------------------------------------------------------------------------------------------
  assertInvariant(lockedTau1610.potentialV < 1e-26 && lockedTau1610.sl2zPotentialErr < 1e-11, 'Locked +tau_{1610} vacuum must satisfy V < 1e-26 and SL(2,Z) < 1e-11')
  assertInvariant(lockedTau398.potentialV < 1e-26 && lockedTau398.sl2zPotentialErr < 1e-11, 'Locked tau_{398} vacuum must satisfy V < 1e-26 and SL(2,Z) < 1e-11')

  // Test 1 invariants
  assertInvariant(
    t1.totalFacets === 32 && t1.chiral16LCount === 16 && t1.su5Count10 === 10 && t1.su5Count5bar === 5 && t1.su5Count1 === 1,
    'Canonical 5-orthoplex 16_L facets must split cleanly into 10_{+1} + 5bar_{-3} + 1_{+5}',
  )
  assertInvariant(
    t1.patiSalamCount421 === 8 && t1.patiSalamCount4bar12 === 8,
    'Pati-Salam parity P_LR must split 16_L cleanly into 8 + 8 = (4,2,1) + (4bar,1,2)',
  )
  assertInvariant(
    Math.abs(t1.traceX) < 1e-12 &&
      Math.abs(t1.traceXCubed) < 1e-12 &&
      Math.abs(t1.traceYSqX) < 1e-12 &&
      Math.abs(t1.traceYXSq) < 1e-12 &&
      Math.abs(t1.traceT3LSqX) < 1e-12 &&
      Math.abs(t1.traceT3CSqX) < 1e-12 &&
      Math.abs(t1.traceT8CSqX) < 1e-12,
    'All U(1)_X pure and mixed gauge anomalies must vanish identically on 16_L',
  )
  assertInvariant(
    t1.su5CommutatorWithXMaxErr < 1e-14 &&
      t1.su5LieAlgebraClosureErr < 1e-14 &&
      t1.patiSalamCommutatorWithPLRMaxErr < 1e-14 &&
      t1.patiSalamLieAlgebraClosureErr < 1e-14 &&
      t1.flippedVsCanonicalWeylD5Exact,
    'Cl(10) SU(5)xU(1)_X and G_422 commutants must close to machine precision',
  )
  assertInvariant(
    sc.maxMnuRelativeDiff < 1e-13 && sc.maxAll17ObservablesRelativeDiff < 1e-13,
    `Exact Type-I seesaw F_1 cancellation (5,2,8) vs (5,2,2) must hold to < 1e-13 (got Mnu=${sc.maxMnuRelativeDiff}, obs=${sc.maxAll17ObservablesRelativeDiff})`,
  )
  assertInvariant(
    sc.mrDetSuppressionRatioErr < 1e-13 && sc.mrDoubletSuppressionRatio < 1e-3,
    `Exact |det M_R| ratio must match w^24 = phi^{-48} to < 1e-13 (got ${sc.mrDetSuppressionRatioErr}) and s_1 ratio must be < 1e-3 (got ${sc.mrDoubletSuppressionRatio})`,
  )
  assertInvariant(t1.quadraticCasimirNoGoProof.negativeAndUnphysical && t1.quadraticCasimirNoGoProof.impliedN1For52 === -4, 'Quadratic X^2 Casimir no-go must give n_1 = -4')

  // Test 2 invariants
  assertInvariant(rg.g422GaugeCoeff45Over4Verified && rg.g422ExactDegeneracyPreservationErr < 1e-14, 'G_422 RG must preserve Y_d = Y_e identically when matched')
  for (const r of test2TwoStepClosure.closureRows) {
    assertInvariant(r.strictlyO1, `${r.benchmarkId} must stay strictly O(1) [0.25, 4.0]`)
    assertInvariant(r.physicalJckmPositive, `${r.benchmarkId} must stay on the physical J_CKM > 0 branch`)
    assertInvariant(r.takagiResidual < 1e-13 && r.mrInvResidual < 1e-9, `${r.benchmarkId} Takagi/M_R residuals must be tiny`)
    assertInvariant(r.sl2zObsErr < 1e-10, `${r.benchmarkId} must preserve SL(2,Z) invariance to < 1e-10 (got ${r.sl2zObsErr})`)
  }
  assertInvariant(
    test2TwoStepClosure.referenceSm528Row.chi2Seventeen < 16.0 &&
      test2TwoStepClosure.referenceSm528Row.rmsSeventeenPct < 6.0,
    '1-step SM U(1)_X (5,2,8) control must reproduce C6 (< 16 chi2, < 6% RMS)',
  )

  // Test 3 invariants
  assertInvariant(
    t3.groupOrder2T === 24 &&
      t3.leftRightCommutatorMaxErr576 < 1e-14 &&
      t3.generatorRelationsErr.generatedOrder === 24 &&
      t3.generatorRelationsErr.sSqMinusZ < 1e-14 &&
      t3.generatorRelationsErr.tCubedMinusI < 1e-14 &&
      t3.generatorRelationsErr.stCubedMinusZ < 1e-14 &&
      t3.generatorRelationsErr.vMinusSSqPlusPiMinus < 1e-14 &&
      t3.generatorRelationsErr.vMinusStCubedPlusPiMinus < 1e-14,
    'Q_24 regular rep and (g_S, g_T) SL(2,3) presentation must be exact on C[Q_24] and V_-',
  )
  assertInvariant(
    t3.antipodalCentralSplit.dimVPlus === 12 &&
      t3.antipodalCentralSplit.dimVMinus === 12 &&
      t3.antipodalCentralSplit.zSquaredMinusIErr < 1e-14 &&
      t3.antipodalCentralSplit.zCommutesWithAll24Err < 1e-14 &&
      t3.antipodalCentralSplit.orthogonalityVPlusVMinusErr < 1e-14 &&
      t3.antipodalCentralSplit.vPlusIrrepMultiplicities['1'] === 1 &&
      t3.antipodalCentralSplit.vPlusIrrepMultiplicities['3'] === 3 &&
      t3.antipodalCentralSplit.vMinusIrrepMultiplicities['2_0'] === 2 &&
      t3.antipodalCentralSplit.vMinusIrrepMultiplicities['2_1'] === 2 &&
      t3.antipodalCentralSplit.vMinusIrrepMultiplicities['2_2'] === 2,
    'Antipodal split C[Q_24] = V_+ (+) V_- must yield exact 12+12 A_4 vs 2T spinor decomposition',
  )
  for (const r of t3.embeddedReps) {
    assertInvariant(
      r.projectorIdempotencyErr < 1e-14 &&
        r.projectorHermiticityErr < 1e-14 &&
        r.projectorTraceRank === 4 &&
        r.projectorLivesInVMinusErr < 1e-14 &&
        r.basisOrthonormalityErr < 1e-14 &&
        r.twoTInvarianceMaxErrAll24 < 1e-14 &&
        r.all24HomomorphismErr < 1e-14 &&
        r.unitaryIntertwinerErr < 1e-14 &&
        r.modularMatchSErr < 1e-14 &&
        r.modularMatchTErr < 1e-14 &&
        Math.abs(r.centralElementTraceReal + 1) < 1e-14 &&
        Math.abs(r.centralElementTraceImag) < 1e-14 &&
        r.basisSupportOnVMinusCols01Err < 1e-14 &&
        r.basisSupportOnVPlusCol2Err < 1e-14,
      `Embedded 2_s (+) 1 inside C[Q_24] failed precision check for repD=${r.repD}`,
    )
  }
  assertInvariant(
    t3.liveModularFormCheckAtLockedTau.y1DoubletSCovarianceErr < 1e-13 &&
      t3.liveModularFormCheckAtLockedTau.y1DoubletTCovarianceErr < 1e-13,
    'Live modular Y^{(1)}_2(+tau_{1610}) covariance against Q_24-extracted matrices must be < 1e-13',
  )

  console.log('\nALL FAIL-CLOSED MATHEMATICAL INVARIANTS PASSED (0 FAILURES).')
}

main()
