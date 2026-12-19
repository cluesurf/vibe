// =================================================================================================
// EXECUTABLE RUNNER: TWO-STEP PATI-SALAM GLOBAL BASIN CLOSURE, NATURALNESS PARETO, AND M_PS SHELLS
// =================================================================================================
//
// Run directly with zero external dependencies:
//   node --experimental-strip-types test/experiment/two-step-ps-global-basin-closure-lab.ts
// =================================================================================================

import { PATI_SALAM_SCALE_DELTA_D16_GEV } from '../../code/physics/two-step-ps-rg-u1x-orthoplex-and-q24-spinor-lab.ts'
import {
  PATI_SALAM_SCALE_DELTA_D15_GEV,
  PATI_SALAM_SCALE_DELTA_D17_GEV,
  runTwoStepPsGlobalBasinClosureLab,
  type CertifiedClosureRow,
} from '../../code/physics/two-step-ps-global-basin-closure-lab.ts'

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

function printClosureRows(title: string, rows: readonly CertifiedClosureRow[], showParams = false): void {
  console.log(`\n${title}`)
  console.log(
    `${padRight('ID / Vacuum / Bulk / Phases', 62)} ${padLeft('p(D17/15)', 9)} ${padLeft('O(1)', 4)} ${padLeft('RMS17%', 7)} ${padLeft('chi2', 7)} ${padLeft('c2/D17', 6)} ${padLeft('qRMS%', 6)} ${padLeft('lRMS%', 6)} ${padLeft('dCKM', 5)} ${padLeft('b/t', 6)} ${padLeft('mu/s', 5)} ${padLeft('d/e', 5)} ${padLeft('BGuc', 5)} ${padLeft('BGex', 5)} ${padLeft('SL2Z', 8)}`,
  )
  for (const r of rows) {
    const capTag = r.naturalnessCap !== null ? ` [BG<=${r.naturalnessCap}]` : ''
    console.log(
      `${padRight(`${r.benchmarkId} ${r.vacuumId} ${r.bulkLabel} ${r.phaseLabel}${capTag}`, 62)} ` +
        `${padLeft(`${r.parameterCount}(${r.dof17}/${r.dof15Indep})`, 9)} ` +
        `${padLeft(r.strictlyO1 ? 'yes' : 'no', 4)} ` +
        `${padLeft(r.rmsSeventeenPct.toFixed(2), 7)} ` +
        `${padLeft(r.chi2Seventeen.toFixed(2), 7)} ` +
        `${padLeft(r.chi2PerDof17.toFixed(2), 6)} ` +
        `${padLeft(r.quarkRmsPct.toFixed(2), 6)} ` +
        `${padLeft(r.leptonRmsPct.toFixed(2), 6)} ` +
        `${padLeft(r.deltaCkmDegrees.toFixed(1), 5)} ` +
        `${padLeft(r.bottomOverTau.toFixed(3), 6)} ` +
        `${padLeft(r.muonOverStrange.toFixed(2), 5)} ` +
        `${padLeft(r.downOverElectron.toFixed(2), 5)} ` +
        `${padLeft(r.bgMuOverMc.toFixed(1), 5)} ` +
        `${padLeft(r.bgExclMuMc.toFixed(1), 5)} ` +
        `${padLeft(r.sl2zObsErr.toExponential(1), 8)}`,
    )
    console.log(
      `   ${r.higgsMode} | D=${r.deltaD} | ${r.vevSummary} | yuk=[${r.minYukawa.toFixed(3)},${r.maxYukawa.toFixed(3)}] (${r.yukawaSpread.toFixed(2)}x) | c2/D15=${r.chi2PerDof15.toFixed(2)} | dPMNS=${r.deltaPmnsDegrees.toFixed(1)} | Smnu=${r.sumMnuMeV.toFixed(1)}meV | mbb=${r.mBetaBetaMeV.toFixed(2)}meV | worstEx=${r.worstExclBgLabel} | tak=${r.takagiResidual.toExponential(1)} | mr=${r.mrInvResidual.toExponential(1)}`,
    )
    console.log(`   res: ${r.observableSummary}`)
    if (showParams) {
      console.log(`   params: [${r.params.map((x) => x.toFixed(6)).join(', ')}]`)
    }
  }
}

function main(): void {
  const report = runTwoStepPsGlobalBasinClosureLab()

  console.log('================================================================================================================================')
  console.log('TWO-STEP PATI-SALAM GLOBAL BASIN CLOSURE, SIMULTANEOUS NATURALNESS PARETO, AND M_PS DISCRETE SHELL SENSITIVITY')
  console.log('================================================================================================================================')

  console.log('\n[PART 1] ALL 16 ZERO-PARAMETER LOCKED GLOBAL MINKOWSKI VACUA W = S(a + b u + c u^2) / eta^6')
  console.log(
    `${padRight('Vacuum ID', 12)} ${padRight('Superpotential Formula', 38)} ${padLeft('Re(tau)', 11)} ${padLeft('Im(tau)', 10)} ${padLeft('V(tau_*)', 10)} ${padLeft('H_min', 10)} ${padLeft('domMin', 10)} ${padLeft('SL(2,Z)', 10)} ${padLeft('Global', 7)}`,
  )
  for (const v of report.certifiedVacua) {
    console.log(
      `${padRight(v.id, 12)} ${padRight(v.formula, 38)} ${padLeft(v.tau.real.toFixed(7), 11)} ${padLeft(v.tau.imaginary.toFixed(7), 10)} ${padLeft(v.potentialV.toExponential(2), 10)} ${padLeft(v.hessianMinEig.toExponential(2), 10)} ${padLeft(v.domainMinOutsideBall.toExponential(2), 10)} ${padLeft(v.sl2zPotentialErr.toExponential(2), 10)} ${padLeft(v.isStrictGlobalMin ? 'YES' : 'NO', 7)}`,
    )
  }

  console.log('\n[PART 2] TWO-STEP SM -> G_PS -> Spin(10) RG ACROSS DISCRETE RADIAL SHELLS Delta_D in {15, 16, 17}')
  console.log(
    `  Canonical Delta_D = 16 cross-check vs computeTwoStepPatiSalamTargets(): maxErr = ${report.rgDeltaD16CrossCheckErr.toExponential(2)}`,
  )
  console.log(
    `  Discrete shells: Delta_D=15 -> ${PATI_SALAM_SCALE_DELTA_D15_GEV.toExponential(3)} GeV | Delta_D=16 -> ${PATI_SALAM_SCALE_DELTA_D16_GEV.toExponential(3)} GeV | Delta_D=17 -> ${PATI_SALAM_SCALE_DELTA_D17_GEV.toExponential(3)} GeV`,
  )
  for (const sh of report.rgShells) {
    const a = sh.modeATargets
    const b = sh.modeBTargets
    console.log(
      `  Delta_D=${sh.deltaD} (M_PS=${sh.mPsGeV.toExponential(2)}): Mode A [b/t=${a.mBottomOverTau.toFixed(4)}, mu/s=${a.mMuonOverStrange.toFixed(3)}, d/e=${a.mDownOverElectron.toFixed(3)}, Vcb=${a.vCb.toFixed(4)}, a^-1=(${sh.alpha2RInvModeA.toFixed(2)},${sh.alpha2LInvModeA.toFixed(2)},${sh.alpha4CInvModeA.toFixed(2)})]`,
    )
    console.log(
      `                           Mode B [b/t=${b.mBottomOverTau.toFixed(4)}, mu/s=${b.mMuonOverStrange.toFixed(3)}, d/e=${b.mDownOverElectron.toFixed(3)}, Vcb=${b.vCb.toFixed(4)}, a^-1=(${sh.alpha2RInvModeB.toFixed(2)},${sh.alpha2LInvModeB.toFixed(2)},${sh.alpha4CInvModeB.toFixed(2)})]`,
    )
  }

  console.log(
    `\n[PART 3] GLOBAL MULTI-START SCAN STATISTICS (delta_PS = 0, strict O(1), Z[zeta_12] subset Z[zeta_72] phases only)`,
  )
  console.log(
    `  Mode A DOWN_1_15 (p=14): ${report.modeADown14Scan.totalConfigsScanned} configs, ${report.modeADown14Scan.totalLmRuns} LM runs, ${report.modeADown14Scan.chargedBasinsUnder25} charged<25, ${report.modeADown14Scan.fullBasinsUnder25} full17<25`,
  )
  console.log(
    `  Mode B DOWN_1_15 (p=14): ${report.modeBDown14Scan.totalConfigsScanned} configs, ${report.modeBDown14Scan.totalLmRuns} LM runs, ${report.modeBDown14Scan.chargedBasinsUnder25} charged<25, ${report.modeBDown14Scan.fullBasinsUnder25} full17<25`,
  )
  console.log(
    `  Mode A PS15_ONLY (p=14): ${report.modeAPs15OnlyScan.totalConfigsScanned} configs, ${report.modeAPs15OnlyScan.totalLmRuns} LM runs, ${report.modeAPs15OnlyScan.chargedBasinsUnder25} charged<25, ${report.modeAPs15OnlyScan.fullBasinsUnder25} full17<25`,
  )

  printClosureRows('[PART 3A] TOP MODE A (Phi, b/t=0.741, dPS=0) DOWN_1_15 (p=14, DoF17=3, DoF15=+1)', report.modeADown14Scan.topRows, true)
  printClosureRows('[PART 3B] TOP MODE B (Phi+15, b/t=0.775, dPS=0) DOWN_1_15 (p=14, DoF17=3, DoF15=+1)', report.modeBDown14Scan.topRows, true)
  printClosureRows('[PART 3C] TOP MODE A (Phi, dPS=0) PS15_ONLY 120(15,2,2) (p=14, DoF17=3, DoF15=+1)', report.modeAPs15OnlyScan.topRows)
  printClosureRows('[PART 3D] FULL 120(1+15) COMPARISON (p=16, DoF17=1, DoF15=-1, dPS=0)', report.full120Comparisons)

  console.log('\n[PART 4] SIMULTANEOUS NATURALNESS PARETO FRONTIERS (Delta_BG(m_u/m_c) vs Delta_BG(excl. u/c) vs chi^2)')
  for (const curve of report.paretoCurves) {
    printClosureRows(
      `PARETO CURVE: ${curve.curveLabel} [${curve.phaseLabel}] (best BG_all<50: ${curve.bestNaturalUnder50 ? `${curve.bestNaturalUnder50.benchmarkId} chi2=${curve.bestNaturalUnder50.chi2Seventeen.toFixed(2)} BG_all=${curve.bestNaturalUnder50.bgAll.toFixed(1)}` : 'NONE'})`,
      curve.points,
      true,
    )
  }

  printClosureRows(
    '[PART 5] M_PS DISCRETE RADIAL SHELL SENSITIVITY (Delta_D = 15, 16, 17 -> 5.105e11, 1.95e11, 7.448e10 GeV, dPS=0)',
    report.shellSensitivityRows,
  )

  console.log('\n[HEADLINE VERIFIED WINNERS]')
  for (const [label, r] of [
    ['Mode A Unconstrained (p=14, dPS=0)', report.headlineModeAWinner],
    ['Mode A Natural BG_all<50 (p=14, dPS=0)', report.headlineModeANaturalWinner],
    ['Mode B Unconstrained (p=14, dPS=0)', report.headlineModeBWinner],
    ['Mode B Natural BG_all<50 (p=14, dPS=0)', report.headlineModeBNaturalWinner],
  ] as const) {
    console.log(
      `  ${padRight(label, 40)} -> ${r.vacuumId} ${r.bulkLabel} [${r.phaseLabel}] | chi2=${r.chi2Seventeen.toFixed(2)} (c2/D17=${r.chi2PerDof17.toFixed(2)}) RMS17=${r.rmsSeventeenPct.toFixed(2)}% q=${r.quarkRmsPct.toFixed(2)}% l=${r.leptonRmsPct.toFixed(2)}% BG_uc=${r.bgMuOverMc.toFixed(1)} BG_ex=${r.bgExclMuMc.toFixed(1)} SL2Z=${r.sl2zObsErr.toExponential(1)}`,
    )
  }
  console.log(`\nTotal runtime: ${report.elapsedSeconds.toFixed(2)} s`)

  // ===============================================================================================
  // FAIL-CLOSED MATHEMATICAL INVARIANT ASSERTIONS
  // ===============================================================================================
  assertInvariant(report.certifiedVacua.length === 16, 'Must certify all 16 CP+/- locked vacua across 8 quadratic families')
  for (const v of report.certifiedVacua) {
    assertInvariant(
      v.isStrictGlobalMin && v.potentialV < 1e-24 && v.sl2zPotentialErr < 1e-12 && v.hessianMinEig > 10,
      `Locked vacuum ${v.id} failed strict global minimum certification`,
    )
  }
  assertInvariant(
    report.rgDeltaD16CrossCheckErr < 1e-12,
    `Delta_D=16 two-step RG must match computeTwoStepPatiSalamTargets() to < 1e-12 (got ${report.rgDeltaD16CrossCheckErr})`,
  )

  const allCertifiedRows: CertifiedClosureRow[] = [
    ...report.modeADown14Scan.topRows,
    ...report.modeBDown14Scan.topRows,
    ...report.modeAPs15OnlyScan.topRows,
    ...report.full120Comparisons,
    ...report.paretoCurves.flatMap((c) => c.points),
    ...report.shellSensitivityRows,
  ]
  for (const r of allCertifiedRows) {
    assertInvariant(r.strictlyO1, `${r.benchmarkId} violated strict O(1) [0.25, 4.0] Yukawa bounds`)
    assertInvariant(r.physicalJckmPositive, `${r.benchmarkId} must stay on the physical J_CKM > 0 branch`)
    assertInvariant(r.takagiResidual < 1e-13 && r.mrInvResidual < 1e-9, `${r.benchmarkId} Takagi/M_R residuals exceeded tolerance`)
    assertInvariant(r.mBetaBetaCrossCheckErr < 1e-11, `${r.benchmarkId} m_beta_beta cross-check exceeded 1e-11`)
    assertInvariant(r.sl2zObsErr < 1e-11, `${r.benchmarkId} violated uncached SL(2,Z) invariance (< 1e-11, got ${r.sl2zObsErr})`)
  }

  // Headline physics closure assertions on TRUE two-step SM -> G_PS -> Spin(10) with delta_PS = 0 and p = 14 (DoF15 = +1)
  assertInvariant(
    report.headlineModeAWinner.parameterCount === 14 &&
      report.headlineModeAWinner.dof15Indep === 1 &&
      report.headlineModeAWinner.chi2Seventeen < 5.0 &&
      report.headlineModeAWinner.rmsSeventeenPct < 3.5,
    `Mode A p=14 (dPS=0) winner must achieve chi2 < 5 and RMS17 < 3.5% (got chi2=${report.headlineModeAWinner.chi2Seventeen}, RMS17=${report.headlineModeAWinner.rmsSeventeenPct})`,
  )
  assertInvariant(
    report.headlineModeANaturalWinner.parameterCount === 14 &&
      report.headlineModeANaturalWinner.dof15Indep === 1 &&
      report.headlineModeANaturalWinner.chi2Seventeen < 5.0 &&
      report.headlineModeANaturalWinner.rmsSeventeenPct < 3.5 &&
      report.headlineModeANaturalWinner.bgMuOverMc < 50 &&
      report.headlineModeANaturalWinner.bgExclMuMc < 50,
    `Mode A natural p=14 (dPS=0) winner must simultaneously achieve chi2 < 5, RMS17 < 3.5%, BG_uc < 50, BG_ex < 50`,
  )
  assertInvariant(
    report.headlineModeBWinner.parameterCount === 14 &&
      report.headlineModeBWinner.dof15Indep === 1 &&
      report.headlineModeBWinner.chi2Seventeen < 5.0 &&
      report.headlineModeBWinner.rmsSeventeenPct < 3.5,
    `Mode B p=14 (dPS=0) winner must achieve chi2 < 5 and RMS17 < 3.5% (got chi2=${report.headlineModeBWinner.chi2Seventeen}, RMS17=${report.headlineModeBWinner.rmsSeventeenPct})`,
  )
  assertInvariant(
    report.headlineModeBNaturalWinner.bgMuOverMc < 50 && report.headlineModeBNaturalWinner.bgExclMuMc < 50,
    `Mode B natural p=14 (dPS=0) Pareto curve must achieve simultaneous BG_uc < 50 and BG_ex < 50`,
  )

  console.log('\nALL FAIL-CLOSED MATHEMATICAL INVARIANTS PASSED (0 FAILURES).')
}

main()
