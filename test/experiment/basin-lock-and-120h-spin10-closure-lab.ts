// =================================================================================================
// EXECUTABLE RUNNER: DYNAMICAL MODULAR BASIN LOCK, CANONICAL 120_H SPIN(10) CLOSURE, & D_4 ORIGIN
// =================================================================================================
//
// Run directly with zero external dependencies:
//   node --experimental-strip-types test/experiment/basin-lock-and-120h-spin10-closure-lab.ts
// =================================================================================================

import {
  TARGET_BASIN_A3_17_3,
  TARGET_BASIN_A3_17_9,
  evaluateStabilizerPolyPotential,
  runBasinLockAnd120HClosureLab,
  type Spin10Closure17Row,
} from '../../code/physics/basin-lock-and-120h-spin10-closure-lab.ts'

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

function printSpin10Table(title: string, rows: readonly Spin10Closure17Row[]): void {
  console.log(`\n${title}`)
  console.log(
    `${padRight('ID / Model', 50)} ${padLeft('p(D17/15)', 10)} ${padLeft('O(1)', 5)} ${padLeft('RMS17%', 7)} ${padLeft('chi2', 8)} ${padLeft('c2/D17', 7)} ${padLeft('qRMS%', 6)} ${padLeft('lRMS%', 6)} ${padLeft('dCKM', 6)} ${padLeft('dPMNS', 6)} ${padLeft('b/t', 6)} ${padLeft('mu/s', 6)} ${padLeft('d/e', 6)} ${padLeft('BG_uc', 6)} ${padLeft('BG_ex', 6)} ${padLeft('SL2Z', 8)}`,
  )
  for (const r of rows) {
    console.log(
      `${padRight(`${r.benchmarkId} ${r.label}`, 50)} ` +
        `${padLeft(`${r.parameterCount}(${r.dof17}/${r.dof15Indep})`, 10)} ` +
        `${padLeft(r.strictlyO1 ? 'yes' : 'no', 5)} ` +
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
      `   tau=${r.tauRe.toFixed(5)}+${r.tauIm.toFixed(5)}i (${r.tauLabel}) | ${r.bulkMode} ${r.bulkLayers} | repD=${r.repD} | ${r.phaseSpec} | ${r.vevSummary} | yukSpread=${r.yukawaSpread.toFixed(2)}x | Smnu=${r.sumMnuMeV.toFixed(1)}meV | mbb=${r.mBetaBetaMeV.toFixed(2)}meV | J>0:${r.physicalJckmPositive} | tak=${r.takagiResidual.toExponential(1)}`,
    )
  }
}

function main(): void {
  const report = runBasinLockAnd120HClosureLab()
  const { runningTargets, tauMinkowskiControl, test1BasinLock, test2Spin10Closure, test3D4Origin, elapsedSeconds } =
    report

  console.log('====================================================================================================================')
  console.log('ROUND 6 WALL-BREAKER 6A: DYNAMICAL SL(2,Z) BASIN LOCK, CANONICAL 120_H SPIN(10) CLOSURE, & D_4 THETA ORIGIN')
  console.log('====================================================================================================================')

  console.log('\n[TARGETS & ANCHORS]')
  console.log(
    `  SM  M_GUT (7.35e15): b/t=${runningTargets.smAtMgut.mBottomOverTau.toFixed(4)}, mu/s=${runningTargets.smAtMgut.mMuonOverStrange.toFixed(3)}, d/e=${runningTargets.smAtMgut.mDownOverElectron.toFixed(3)}, dCKM=${runningTargets.smAtMgut.deltaCkmDegrees.toFixed(2)} deg`,
  )
  console.log(
    `  MSSM tanB=10 M_GUT : b/t=${runningTargets.mssmAtMgut.mBottomOverTau.toFixed(4)}, mu/s=${runningTargets.mssmAtMgut.mMuonOverStrange.toFixed(3)}, d/e=${runningTargets.mssmAtMgut.mDownOverElectron.toFixed(3)}, dCKM=${runningTargets.mssmAtMgut.deltaCkmDegrees.toFixed(2)} deg`,
  )
  console.log(
    `  Target A3-17-3: tau=${TARGET_BASIN_A3_17_3.real.toFixed(5)}+${TARGET_BASIN_A3_17_3.imaginary.toFixed(5)}i => u=${test1BasinLock.targetA3173U.real.toFixed(5)}+${test1BasinLock.targetA3173U.imaginary.toFixed(5)}i`,
  )
  console.log(
    `  Target A3-17-9: tau=${TARGET_BASIN_A3_17_9.real.toFixed(5)}+${TARGET_BASIN_A3_17_9.imaginary.toFixed(5)}i => u=${test1BasinLock.targetA3179U.real.toFixed(5)}+${test1BasinLock.targetA3179U.imaginary.toFixed(5)}i`,
  )
  console.log(
    `  Control tau_M : tau=${tauMinkowskiControl.real.toFixed(6)}+${tauMinkowskiControl.imaginary.toFixed(6)}i (j=+864i)`,
  )

  console.log(
    `\n[TEST 1A] STABILIZER MINKOWSKI VACUA W = S P(u) / eta^6 (scanned ${test1BasinLock.stabilizerQuadraticsScanned} quadratics + ${test1BasinLock.stabilizerCubicsScanned} cubics across ${test1BasinLock.domainSampleCount} domain samples)`,
  )
  console.log(
    `${padRight('Superpotential Formula', 34)} ${padLeft('tau_*', 18)} ${padLeft('u_*', 17)} ${padLeft('d(17-3)', 8)} ${padLeft('d(17-9)', 8)} ${padLeft('V(min)', 9)} ${padLeft('H_min', 9)} ${padLeft('bndRoot', 8)} ${padLeft('glob?', 6)} ${padLeft('SL2Z', 8)}`,
  )
  for (const r of test1BasinLock.topStabilizerVacua) {
    console.log(
      `${padRight(r.formula, 34)} ` +
        `${padLeft(`${r.tauRe.toFixed(4)}+${r.tauIm.toFixed(4)}i`, 18)} ` +
        `${padLeft(`${r.uRe.toFixed(3)}+${r.uIm.toFixed(3)}i`, 17)} ` +
        `${padLeft(r.distToA3173.toFixed(4), 8)} ` +
        `${padLeft(r.distToA3179.toFixed(4), 8)} ` +
        `${padLeft(r.vAtMin.toExponential(1), 9)} ` +
        `${padLeft(r.hessianMinEig.toExponential(1), 9)} ` +
        `${padLeft(r.hasCompetingBoundaryRoot ? 'YES(deg)' : 'no', 8)} ` +
        `${padLeft(r.strictGlobalMin ? 'YES' : 'no', 6)} ` +
        `${padLeft(r.sl2zErr.toExponential(1), 8)}`,
    )
  }

  console.log(
    `\n[TEST 1B-i] PURE SINGLE-MODULUS SUGRA W = (j-1728)^(m/2) j^(n/3) P(u) / eta^6 (scanned ${test1BasinLock.sugraCandidatesScanned} candidates; refined global non-negative interior count = ${test1BasinLock.refinedPureSugraGlobalDsOrMinkowskiCount})`,
  )
  console.log(
    `${padRight('Formula', 52)} ${padLeft('Class', 20)} ${padLeft('tau_*', 17)} ${padLeft('d(17-3)', 8)} ${padLeft('V(min)', 10)} ${padLeft('H_min', 9)} ${padLeft('glob?', 6)} ${padLeft('SL2Z', 8)}`,
  )
  for (const r of test1BasinLock.topSugraGlobalVacua) {
    const upNote =
      r.upliftedTauRe !== null && r.upliftedTauIm !== null && r.upliftedDsV !== null
        ? ` | dS-uplift tau=${r.upliftedTauRe.toFixed(4)}+${r.upliftedTauIm.toFixed(4)}i (V=+${r.upliftedDsV.toExponential(1)})`
        : ''
    console.log(
      `${padRight(r.formula, 52)} ` +
        `${padLeft(r.vacuumClass, 20)} ` +
        `${padLeft(`${r.tauRe.toFixed(4)}+${r.tauIm.toFixed(4)}i`, 17)} ` +
        `${padLeft(r.distToA3173.toFixed(4), 8)} ` +
        `${padLeft(r.vAtMin.toExponential(2), 10)} ` +
        `${padLeft(r.hessianMinEig.toExponential(1), 9)} ` +
        `${padLeft(r.strictGlobalMin ? 'YES' : 'no', 6)} ` +
        `${padLeft(r.sl2zErr.toExponential(1), 8)}${upNote}`,
    )
  }

  console.log('\n[TEST 1B-ii] EISENSTEIN WEIGHT AUDIT (a E_4^3 + b E_6^2 + c E_4^{3/2} E_6) / eta^{18 vs 30}')
  for (const r of test1BasinLock.eisensteinWeightAudit) {
    console.log(
      `  ${padRight(r.label, 50)} wt=${padLeft(String(r.modularWeight), 2)} | S-err=${r.errS.toExponential(2)} T-err=${r.errT.toExponential(2)} | omega-monodromy=${r.monodromyAroundOmegaErr.toFixed(3)} | min@${r.globalMinLocation} | ${r.verdict}`,
    )
  }

  console.log('\n[TEST 1C] GAUGINO-CONDENSATE RACETRACK AUDIT W = (A e^{2pi i tau / N1} + B e^{2pi i tau / N2}) / eta^6')
  for (const r of test1BasinLock.racetrackAudit) {
    console.log(
      `  ${padRight(r.label, 30)} N=(${r.dualCoxeter1},${r.dualCoxeter2}) | S-err=${r.errS.toExponential(2)} T-err=${r.errT.toExponential(2)} | T^${r.congruenceShiftLcm}-err=${r.errCongruenceT.toExponential(1)} | min=${r.localMinTauRe.toFixed(3)}+${r.localMinTauIm.toFixed(3)}i (H_min=${r.hessianMinEig.toExponential(1)})`,
    )
  }

  console.log('\n[TEST 2 — CLEBSCH, MODULAR WEIGHT, & 2T COVARIANCE AUDIT FOR CANONICAL 120_H]')
  const ca = test2Spin10Closure.clebschAudit
  console.log(
    `  Y_120^T = -Y_120 err=${ca.antisymmetryErr.toExponential(1)} | 2T cov rep0(k=0) S/T=${ca.covarianceErrRep0K0S.toExponential(1)}/${ca.covarianceErrRep0K0T.toExponential(1)} | 2T cov rep2(k=0) S/T=${ca.covarianceErrRep2K0S.toExponential(1)}/${ca.covarianceErrRep2K0T.toExponential(1)}`,
  )
  console.log(
    `  Weight-consistency theorem: mixed k_120=-2 + k_10=0 S-break=${ca.mixedWeightKm2SBreakErr.toFixed(3)} vs equal k_120=k_10=0 S-err=${ca.equalWeightK0SMatchErr.toExponential(1)}`,
  )
  console.log(
    `  PS<->SU(5) Clebsch: 5bar err=${ca.su5FiveBarTransposeErr.toExponential(1)} | 45bar err=${ca.su5FortyFiveBarTransposeErr.toExponential(1)} | 45(nu=0) err=${ca.su5FortyFiveZeroNuErr.toExponential(1)} | 5(u=0) err=${ca.su5FiveZeroUpErr.toExponential(1)}`,
  )

  printSpin10Table('[TEST 2A] PURE UNSPLIT 16_L (ZERO SU(5) SPLITTING) + CANONICAL 120_H (EXACT k_120 = 0)', test2Spin10Closure.unsplit16Rows)
  printSpin10Table('[TEST 2B] DYNAMICALLY LOCKED BASIN (PURE 10_H + 126_H, ZERO FREE MODULUS, p=12)', test2Spin10Closure.lockedBasin10And126Rows)
  printSpin10Table('[TEST 2C] CANONICAL 10_H + 126_H + 120_H CLOSURE AT LOCKED VACUA (EXACT k_120 = 0, ZERO FREE PHASES)', test2Spin10Closure.canonical120HClosureRows)

  console.log('\n[TEST 2 — 17-OBSERVABLE RESIDUAL BREAKDOWN FOR KEY WINNERS]')
  console.log(`  Best Overall (${test2Spin10Closure.bestOverallRow.benchmarkId}): ${test2Spin10Closure.bestOverallRow.observableSummary}`)
  const bestP14 = [...test2Spin10Closure.canonical120HClosureRows]
    .filter((r) => r.parameterCount === 14)
    .sort((a, b) => a.chi2Seventeen - b.chi2Seventeen)[0]!
  console.log(`  Best p=14 DoF15=1 (${bestP14.benchmarkId}): ${bestP14.observableSummary}`)
  console.log(`  Best Unsplit 16_L (${test2Spin10Closure.bestUnsplitRow.benchmarkId}): ${test2Spin10Closure.bestUnsplitRow.observableSummary}`)

  console.log('\n[TEST 3] MICROSCOPIC ORIGIN FROM D_4 / F_4 (24-CELL) THETA SERIES')
  const sh = test3D4Origin.d4ShellCounts
  console.log(
    `  D_4 integer lattice shells: N(0)=${sh.normSq0}, N(2)=${sh.normSq2}, N(4)=${sh.normSq4}, N(6)=${sh.normSq6}, N(8)=${sh.normSq8} | q-series match err=${sh.thetaSeriesMatchErr.toExponential(2)}`,
  )
  console.log(
    `  Exact special values: |rho(i) - 1/3|=${test3D4Origin.rhoAtIExactErr.toExponential(2)} | |rho(omega)^2 + 1/3|=${test3D4Origin.rhoAtOmegaExactErr.toExponential(2)} | maxErr(all 14 identities x 6 pts)=${test3D4Origin.maxIdentityErrAcrossAllPoints.toExponential(2)}`,
  )
  for (const r of test3D4Origin.identityRows) {
    console.log(
      `  ${padRight(r.label, 24)} rho=${r.rhoRe.toFixed(4)}+${r.rhoIm.toFixed(4)}i | E4_th=${r.e4FromThetaErr.toExponential(1)} E6_th(+)=${r.e6FromThetaPlusSignErr.toExponential(1)} u(rho)=${r.uFromRhoErr.toExponential(1)} S^3(rho)=${r.sCubedFromRhoErr.toExponential(1)} G(k=-3)=${r.kahlerGWeightMinus3Err.toExponential(1)} G(k=-2)_brk=${r.wrongWeightMinus2BreakErr.toFixed(3)}`,
    )
  }
  console.log(`  Honest flux disclosure: ${test3D4Origin.fluxQuantaDisclosure}`)
  console.log(`\nTotal runtime: ${elapsedSeconds.toFixed(2)} s`)

  // -----------------------------------------------------------------------------------------------
  // FAIL-CLOSED MATHEMATICAL INVARIANT ASSERTIONS
  // -----------------------------------------------------------------------------------------------
  assertInvariant(
    test1BasinLock.closestStabilizerForA3173.strictGlobalMin && test1BasinLock.cleanestStabilizerForA3173.strictGlobalMin,
    'Stabilizer vacua for A3-17-3 must be strict global Minkowski minima',
  )
  assertInvariant(
    test1BasinLock.closestStabilizerForA3173.distToA3173 < 0.01 &&
      test1BasinLock.cleanestStabilizerForA3173.distToA3173 < 0.02,
    'Stabilizer vacua must lock tightly onto A3-17-3',
  )
  assertInvariant(
    test1BasinLock.closestStabilizerForA3173.sl2zErr < 1e-11 && test1BasinLock.cleanestStabilizerForA3173.sl2zErr < 1e-11,
    'Stabilizer vacua SL(2,Z) error must be < 1e-11',
  )
  assertInvariant(
    test1BasinLock.tauMinkowskiControl.strictGlobalMin && test1BasinLock.tauMinkowskiControl.vAtMin < 1e-22,
    'Control tau_M must be a verified strict global Minkowski minimum',
  )
  assertInvariant(
    test1BasinLock.bestSugraGlobalForA3173.strictGlobalMin && test1BasinLock.bestSugraGlobalForA3173.sl2zErr < 1e-11,
    'Best single-modulus SUGRA vacuum must be a strict global interior minimum with SL(2,Z) < 1e-11',
  )
  assertInvariant(
    test1BasinLock.eisensteinWeightAudit[0]!.errS > 0.5 && !test1BasinLock.eisensteinWeightAudit[0]!.validSl2zWeightMinus3,
    'Weight +3 /eta^18 Eisenstein control must visibly fail S-invariance',
  )
  assertInvariant(
    test1BasinLock.eisensteinWeightAudit[1]!.validSl2zWeightMinus3 &&
      test1BasinLock.eisensteinWeightAudit[1]!.errS < 1e-11,
    'Exact weight -3 (E_4^3 + E_6^2)/eta^30 must be SL(2,Z)-invariant to < 1e-11',
  )
  assertInvariant(
    test1BasinLock.eisensteinWeightAudit[3]!.monodromyAroundOmegaErr > 1.9,
    'Half-integer power E_4^{3/2} E_6 / eta^30 must display exact -1 monodromy around tau=omega',
  )
  for (const rt of test1BasinLock.racetrackAudit) {
    assertInvariant(
      rt.errS > 0.05 && rt.errT > 0.1,
      `Racetrack ${rt.label} must honestly report SL(2,Z) breaking (S=${rt.errS}, T=${rt.errT})`,
    )
    assertInvariant(rt.errCongruenceT < 1e-11, `Racetrack ${rt.label} must satisfy T^lcm invariance`)
  }

  assertInvariant(ca.antisymmetryErr < 1e-14, 'Y_120 must be strictly antisymmetric')
  assertInvariant(
    ca.covarianceErrRep0K0S < 1e-12 &&
      ca.covarianceErrRep0K0T < 1e-12 &&
      ca.covarianceErrRep2K0S < 1e-12 &&
      ca.covarianceErrRep2K0T < 1e-12,
    'Canonical 120_H (k=0) must be strictly 2T modular covariant under S and T',
  )
  assertInvariant(
    ca.mixedWeightKm2SBreakErr > 0.05 && ca.equalWeightK0SMatchErr < 1e-12,
    'Weight-consistency audit must confirm k_120=-2 breaks S while k_120=0 is exact',
  )
  assertInvariant(
    ca.su5FiveBarTransposeErr < 1e-14 &&
      ca.su5FortyFiveBarTransposeErr < 1e-14 &&
      ca.su5FortyFiveZeroNuErr < 1e-14 &&
      ca.su5FiveZeroUpErr < 1e-14,
    'Pati-Salam (1,2,2)+(15,2,2) <-> SU(5) Clebsch decomposition must be exact to < 1e-14',
  )

  for (const row of [
    ...test2Spin10Closure.unsplit16Rows,
    ...test2Spin10Closure.lockedBasin10And126Rows,
    ...test2Spin10Closure.canonical120HClosureRows,
  ]) {
    assertInvariant(row.strictlyO1, `${row.benchmarkId} must obey strict [0.25, 4.0] O(1) Yukawa bounds`)
    assertInvariant(row.dof17 > 0, `${row.benchmarkId} must remain predictive (DoF_17 > 0, got ${row.dof17})`)
    assertInvariant(row.sl2zObsErr < 1e-10, `${row.benchmarkId} SL(2,Z) error must be < 1e-10 (got ${row.sl2zObsErr})`)
    assertInvariant(row.takagiResidual < 1e-12, `${row.benchmarkId} Takagi residual must be < 1e-12`)
  }
  const cpConjugateA3179V = evaluateStabilizerPolyPotential(
    { real: -test1BasinLock.bestStabilizerForA3179.tauRe, imaginary: test1BasinLock.bestStabilizerForA3179.tauIm },
    test1BasinLock.bestStabilizerForA3179.coeffs,
  )
  assertInvariant(
    cpConjugateA3179V < 1e-24,
    `CP-conjugate +tau_A3179 must also be an exact Minkowski zero (got V=${cpConjugateA3179V})`,
  )
  assertInvariant(
    bestP14.dof17 === 3 &&
      bestP14.dof15Indep === 1 &&
      bestP14.physicalJckmPositive &&
      bestP14.chi2Seventeen < 15 &&
      bestP14.rmsSeventeenPct < 6 &&
      bestP14.sl2zObsErr < 1e-11,
    `Best p=14 DoF15=1 closure (${bestP14.benchmarkId}) must close all 17 obs with J>0, chi2<15, RMS<6%`,
  )

  assertInvariant(
    sh.normSq0 === 1 && sh.normSq2 === 24 && sh.normSq4 === 24 && sh.normSq6 === 96 && sh.normSq8 === 24,
    'D_4 lattice shell counts must equal (1, 24, 24, 96, 24)',
  )
  assertInvariant(sh.thetaSeriesMatchErr < 1e-11, 'D_4 shell sum must match (theta3^4 + theta4^4)/2')
  assertInvariant(
    test3D4Origin.maxIdentityErrAcrossAllPoints < 1e-11,
    `All 14 D_4/E_8/24-cell identities must hold to < 1e-11 (got ${test3D4Origin.maxIdentityErrAcrossAllPoints})`,
  )
  assertInvariant(
    test3D4Origin.rhoAtIExactErr < 1e-14 && test3D4Origin.rhoAtOmegaExactErr < 1e-14,
    'Exact 24-cell theta ratio rho(i) = 1/3 and rho(omega)^2 = -1/3 must hold to < 1e-14',
  )
  assertInvariant(elapsedSeconds < 25, `Runtime must stay under 25 s (got ${elapsedSeconds.toFixed(2)} s)`)

  console.log('\nALL FAIL-CLOSED MATHEMATICAL INVARIANTS PASSED (0 FAILURES).')
}

main()
