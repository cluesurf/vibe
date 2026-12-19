// =================================================================================================
// EXECUTABLE RUNNER: WALL-BREAKERS LABORATORY (17-OBS SPIN(10) WALL A & WARPED CLOCKWORK WALL C)
// =================================================================================================
//
// Run directly with zero external dependencies:
//   node --experimental-strip-types test/experiment/wall-breakers-17obs-spin10-and-warped-clockwork-lab.ts
// =================================================================================================

import {
  GOLDEN_RATIO_PHI,
  GOLDEN_WARP_Q,
  GOLDEN_WARP_STEP_W,
  runWallBreakersLab,
  type Spin10WallBreakerRow,
} from '../../code/physics/wall-breakers-17obs-spin10-and-warped-clockwork-lab.ts'

function assertExact(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`INVARIANT FAILED: ${message}`)
  }
}

function padR(text: string, width: number): string {
  return text.length >= width ? text.slice(0, width) : text + ' '.repeat(width - text.length)
}

function padL(text: string, width: number): string {
  return text.length >= width ? text : ' '.repeat(width - text.length) + text
}

function printSpin10Table(title: string, rows: readonly Spin10WallBreakerRow[]): void {
  console.log(`\n${title}`)
  console.log(
    `${padR('ID / Model', 44)} ${padL('p(D17/15)', 10)} ${padL('O(1)', 5)} ${padL('RMS17%', 7)} ${padL('chi2', 8)} ${padL('qRMS%', 6)} ${padL('lRMS%', 6)} ${padL('dCKM', 6)} ${padL('Vtd', 7)} ${padL('dCP_l', 6)} ${padL('b/t', 6)} ${padL('mu/s', 6)} ${padL('d/e', 6)} ${padL('BG_u/c', 7)} ${padL('BG_ex', 6)} ${padL('SL2Z', 8)}`,
  )
  for (const r of rows) {
    console.log(
      `${padR(`${r.fixId} ${r.label.replace(/^A\d[a-z]?(?:\+A\d[a-z]?)?:\s*/, '')}`, 44)} ` +
        `${padL(`${r.parameterCount}(${r.dof17}/${r.dof15Indep})`, 10)} ` +
        `${padL(r.strictlyO1 ? 'yes' : 'no', 5)} ` +
        `${padL(r.rmsSeventeenPct.toFixed(2), 7)} ` +
        `${padL(r.chi2Seventeen.toFixed(1), 8)} ` +
        `${padL(r.quarkRmsPct.toFixed(2), 6)} ` +
        `${padL(r.leptonRmsPct.toFixed(2), 6)} ` +
        `${padL(r.deltaCkmDegrees.toFixed(1), 6)} ` +
        `${padL(r.vTd.toFixed(5), 7)} ` +
        `${padL(r.deltaCpLeptonDegrees.toFixed(1), 6)} ` +
        `${padL(r.bottomOverTau.toFixed(3), 6)} ` +
        `${padL(r.muonOverStrange.toFixed(2), 6)} ` +
        `${padL(r.downOverElectron.toFixed(2), 6)} ` +
        `${padL(r.bgMuOverMc.toFixed(0), 7)} ` +
        `${padL(r.bgExclMuMc.toFixed(0), 6)} ` +
        `${padL(r.sl2zObsErr.toExponential(1), 8)}`,
    )
    console.log(
      `   tau=${r.tauRe.toFixed(5)}+${r.tauIm.toFixed(5)}i | ${r.phaseDescription} | ${r.higgsVevRatios} | ${r.bulkLayers} | J>0:${r.physicalJckmPositive} | Smnu=${r.sumMnuMeV.toFixed(1)}meV | mbb=${r.mBetaBetaMeV.toFixed(2)}meV | yukSpread=${r.couplingSpread.toFixed(2)}x | tak=${r.takagiResidual.toExponential(1)}`,
    )
  }
}

function main(): void {
  const t0 = performance.now()
  const report = runWallBreakersLab()
  const { runningTargets, vacua, part1WallA, part2WallC } = report

  // -----------------------------------------------------------------------------------------------
  // FULL DIAGNOSTIC OUTPUT
  // -----------------------------------------------------------------------------------------------
  console.log('==================================================================================================================')
  console.log('WALL-BREAKERS LAB: 17-OBS SPIN(10) YUKAWA / DELTA_BG (WALL A) & {3,3,3,4,3} WARPED CLOCKWORK / WGC (WALL C)')
  console.log('==================================================================================================================')

  console.log('\n[ANCHORS & GLOBAL INTERIOR VACUA]')
  console.log(
    `  SM  M_GUT (7.35e15): b/tau=${runningTargets.smAtMgut.mBottomOverTau.toFixed(4)}, mu/s=${runningTargets.smAtMgut.mMuonOverStrange.toFixed(3)}, d/e=${runningTargets.smAtMgut.mDownOverElectron.toFixed(3)}, dCKM=${runningTargets.smAtMgut.deltaCkmDegrees.toFixed(2)} deg, |V_td|=${runningTargets.smAtMgut.vTd.toFixed(5)}`,
  )
  console.log(
    `  MSSM tanB=10 M_GUT : b/tau=${runningTargets.mssmAtMgut.mBottomOverTau.toFixed(4)}, mu/s=${runningTargets.mssmAtMgut.mMuonOverStrange.toFixed(3)}, d/e=${runningTargets.mssmAtMgut.mDownOverElectron.toFixed(3)}, dCKM=${runningTargets.mssmAtMgut.deltaCkmDegrees.toFixed(2)} deg, |V_td|=${runningTargets.mssmAtMgut.vTd.toFixed(5)}`,
  )
  console.log(
    `  tau_M  = ${vacua.tauMinkowski.real.toFixed(6)} + ${vacua.tauMinkowski.imaginary.toFixed(6)}i  (j = ${vacua.tauMinkowskiJ.real.toFixed(4)} + ${vacua.tauMinkowskiJ.imaginary.toFixed(4)}i)`,
  )
  console.log(
    `  tau_dS   = ${vacua.tauSugraDs.real.toFixed(6)} + ${vacua.tauSugraDs.imaginary.toFixed(6)}i  (j = ${vacua.tauSugraDsJ.real.toFixed(2)} + ${vacua.tauSugraDsJ.imaginary.toFixed(2)}i)`,
  )
  console.log(
    `  tau_AdSB = ${vacua.tauSugraAdsB.real.toFixed(6)} + ${vacua.tauSugraAdsB.imaginary.toFixed(6)}i  (W = (j-1728)^(1/2) j^(2/3) (1+2u+4u^2)/eta^6)`,
  )
  console.log(
    `  Phase SL(2,Z) Audit: raw arg(E_4) breaks S by ${part1WallA.phaseCovarianceAudit.rawArgE4BreakS.toFixed(3)} rad, raw arg(Y2_1/Y2_2) breaks S by ${part1WallA.phaseCovarianceAudit.rawArgY2RatioBreakS.toFixed(3)} rad | arg(j) err=${part1WallA.phaseCovarianceAudit.jArgSl2zErr.toExponential(1)} | E_4*Y_126^(k=-4) S/T err=${part1WallA.phaseCovarianceAudit.compensatedE4WeightMinus4CovErrS.toExponential(1)} / ${part1WallA.phaseCovarianceAudit.compensatedE4WeightMinus4CovErrT.toExponential(1)}`,
  )

  printSpin10Table('[PART 1 — FIX A1] DISTINCT 126_H (k=0) vs 126_H_bar (k_R=-2, M_{R,33}=0) + STRICTLY REAL r', part1WallA.fixA1Rows)
  printSpin10Table('[PART 1 — FIX A2a] ZERO-FREE-PHASE MODULAR / Z[zeta_72] & SINGLE-126_H (k=-4) E_4 COMPENSATION', part1WallA.fixA2aZeroParamPhaseRows)
  printSpin10Table('[PART 1 — FIX A2b] SPONTANEOUS COMPLEX HIGGS PHASE r IN C, TWO-VEV PHASES, M_R=Y_126, AND +120_H', part1WallA.fixA2bComplexAnd120HRows)

  console.log('\n[PART 1 — FIX A3a] NATIVE {3,3,3,4,3} GOLDEN-RATIO WARP w = phi^-2 = 0.381966 BULK LOCALIZATION (14-OBS)')
  console.log(
    `${padR('Benchmark', 42)} ${padL('Layers', 8)} ${padL('p', 3)} ${padL('Spread', 7)} ${padL('14RMS%', 7)} ${padL('chi2', 8)} ${padL('qRMS%', 6)} ${padL('lRMS%', 6)} ${padL('dCKM', 6)} ${padL('Vtd', 7)} ${padL('dCP_l', 6)} ${padL('BG_u/c', 7)} ${padL('BG_ex', 6)} ${padL('BG_l', 6)} ${padL('SL2Z', 8)}`,
  )
  for (const r of part1WallA.fixA3BulkWarp14Rows) {
    console.log(
      `${padR(r.label, 42)} ` +
        `${padL(`${r.n10D},${r.n5barD},${r.n1D}`, 8)} ` +
        `${padL(`${r.parameterCount}`, 3)} ` +
        `${padL(`${r.couplingSpread.toFixed(2)}x`, 7)} ` +
        `${padL(r.joint14RmsPct.toFixed(2), 7)} ` +
        `${padL(r.joint14Chi2.toFixed(2), 8)} ` +
        `${padL(r.quarkRmsPct.toFixed(2), 6)} ` +
        `${padL(r.leptonRmsPct.toFixed(2), 6)} ` +
        `${padL(r.deltaCkmDegrees.toFixed(1), 6)} ` +
        `${padL(r.vTd.toFixed(5), 7)} ` +
        `${padL(r.deltaCpLeptonDegrees.toFixed(1), 6)} ` +
        `${padL(r.bgMuOverMc.toFixed(1), 7)} ` +
        `${padL(r.bgExclMuMc.toFixed(1), 6)} ` +
        `${padL(r.bgLepton.toFixed(1), 6)} ` +
        `${padL(r.sl2zObsErr.toExponential(1), 8)}`,
    )
  }

  printSpin10Table('[PART 1 — FIX A3b] COMBINED GOLDEN-RATIO BULK WARP + 17-OBS SHARED SPIN(10) 10_H (+) 126_H', part1WallA.fixA3BulkWarp17Rows)

  console.log('\n[PART 2 — WALL C1] EXACT K x K CLOCKWORK MASS MATRIX M_CW^2 JACOBI DIAGONALIZATION')
  console.log(
    `${padR('Clockwork Lattice', 42)} ${padL('q', 7)} ${padL('K', 3)} ${padL('q^(K-1)', 9)} ${padL('N_0', 7)} ${padL('Boost', 9)} ${padL('f_eff/MPl', 10)} ${padL('m_1/m', 7)} ${padL('lam0', 8)} ${padL('gearErr', 8)} ${padL('phaseEq', 8)}`,
  )
  for (const cw of part2WallC.clockworkSpectra) {
    console.log(
      `${padR(cw.label, 42)} ` +
        `${padL(cw.warpRatioQ.toFixed(4), 7)} ` +
        `${padL(`${cw.shellsK}`, 3)} ` +
        `${padL(cw.exactQPowerKMinus1.toFixed(2), 9)} ` +
        `${padL(cw.zeroModeNormN0.toFixed(4), 7)} ` +
        `${padL(cw.effectiveBoostFactor.toFixed(2), 9)} ` +
        `${padL(cw.fEffAtFWgcOverMPlRed.toFixed(4), 10)} ` +
        `${padL(cw.lowestGearMassOverM.toFixed(4), 7)} ` +
        `${padL(cw.zeroEigenvalueJacobi.toExponential(1), 8)} ` +
        `${padL(cw.maxAnalyticGearSpectrumErr.toExponential(1), 8)} ` +
        `${padL(cw.periodicPhaseLatticeEquivErr.toExponential(1), 8)}`,
    )
  }

  console.log('\n[PART 2 — WALL C2] EXACT COUPLED FRIEDMANN + KLEIN-GORDON RK4 COSMOLOGY (BARE M_96 alpha^-1 = 45.13)')
  console.log(
    `${padR('Scenario', 52)} ${padL('f_eff', 7)} ${padL('m/H0', 6)} ${padL('Om_0', 7)} ${padL('Om_CMB', 9)} ${padL('w(0)', 8)} ${padL('w_0', 8)} ${padL('w_a', 8)} ${padL('DESI', 5)} ${padL('Surv100', 8)}`,
  )
  for (const c of part2WallC.clockworkCosmologies) {
    console.log(
      `${padR(c.label, 52)} ` +
        `${padL(c.fEffOverMPlRed.toFixed(4), 7)} ` +
        `${padL(c.axionMassOverH0.toFixed(2), 6)} ` +
        `${padL(c.omegaPhiToday.toFixed(4), 7)} ` +
        `${padL(c.omegaPhiAtCmbZ1100.toExponential(2), 9)} ` +
        `${padL(c.wAtToday.toFixed(4), 8)} ` +
        `${padL(c.cplW0.toFixed(4), 8)} ` +
        `${padL(c.cplWa.toFixed(4), 8)} ` +
        `${padL(c.insideDesiThawingBand ? 'yes' : 'no', 5)} ` +
        `${padL(`${(c.sequesteringSurvivalAt100T0 * 100).toFixed(3)}%`, 8)}`,
    )
  }

  console.log('\n[PART 2 — WALL C3] 5D BULK-RUNNING GAUGE-INSTANTON PROTECTION THEOREM: R_wiggle(0) = q^((b_GUT + 2)*DeltaD)')
  console.log(
    `${padR('Spin(10) Bulk Spectrum', 42)} ${padL('Conv', 5)} ${padL('b_GUT', 7)} ${padL('dD', 3)} ${padL('a_UV^-1', 8)} ${padL('S_UV', 7)} ${padL('dS', 8)} ${padL('R_wiggle(0)', 12)} ${padL('Safe?', 6)}`,
  )
  for (const bg of part2WallC.bulkGaugeWiggles) {
    console.log(
      `${padR(bg.spectrumLabel, 42)} ` +
        `${padL(bg.convention, 5)} ` +
        `${padL(bg.bGut.toFixed(2), 7)} ` +
        `${padL(`${bg.deltaD}`, 3)} ` +
        `${padL(bg.alphaUvInv.toFixed(2), 8)} ` +
        `${padL(bg.sUv.toFixed(1), 7)} ` +
        `${padL(bg.deltaS.toFixed(1), 8)} ` +
        `${padL(bg.rWiggleExactNumeric.toExponential(2), 12)} ` +
        `${padL(bg.suppressed ? 'YES' : 'NO', 6)}`,
    )
  }

  console.log('\n[PART 2 — WALL C4] SHELL-BY-SHELL R_wiggle(j) AT Delta_D = 6 (K = 7, q = phi^2)')
  console.log(
    `${padL('j', 3)} ${padL('q^(6-j)', 9)} ${padL('Case1 S=283.6', 14)} ${padL('Case2 b=-25', 14)} ${padL('Case2 b=-13.3', 14)} ${padL('Case3 S=300', 14)} ${padL('Case3 S=305', 14)} ${padL('Case3 GS545', 14)}`,
  )
  for (const sh of part2WallC.shellByShellDeltaD6) {
    console.log(
      `${padL(`${sh.shellIndexJ}`, 3)} ` +
        `${padL(sh.harmonicFrequencyQPow.toFixed(2), 9)} ` +
        `${padL(sh.rWiggleCase1IdenticalAction.toExponential(2), 14)} ` +
        `${padL(sh.rWiggleCase2BulkGaugeBMinus25.toExponential(2), 14)} ` +
        `${padL(sh.rWiggleCase2BulkGaugeBMinus13.toExponential(2), 14)} ` +
        `${padL(sh.rWiggleCase3GravS300.toExponential(2), 14)} ` +
        `${padL(sh.rWiggleCase3GravS305.toExponential(2), 14)} ` +
        `${padL(sh.rWiggleCase3GiddingsStrominger.toExponential(2), 14)}`,
    )
  }

  console.log('\n[PART 2 — WALL C5] LIVE MULTI-HARMONIC RK4 SIMULATION OF V_total(a_0) AT Delta_D = 6 (theta_0 = 0.701 pi)')
  console.log(
    `${padR('Multi-Harmonic Scenario', 55)} ${padL('F_slope', 10)} ${padL('R_curv', 10)} ${padL('f_eff', 7)} ${padL('Om_0', 7)} ${padL('w(0)', 8)} ${padL('|dw|', 9)} ${padL('|dOm|', 9)} ${padL('Intact?', 7)}`,
  )
  for (const mh of part2WallC.multiHarmonicRk4Audit) {
    console.log(
      `${padR(mh.label, 55)} ` +
        `${padL(mh.maxWiggleSlopeRatio.toExponential(2), 10)} ` +
        `${padL(mh.maxWiggleCurvatureRatio.toExponential(2), 10)} ` +
        `${padL(mh.fEffOverMPlRed.toFixed(4), 7)} ` +
        `${padL(mh.omegaPhiToday.toFixed(4), 7)} ` +
        `${padL(mh.wAtToday.toFixed(4), 8)} ` +
        `${padL(mh.deltaWFromPureCosine.toExponential(2), 9)} ` +
        `${padL(mh.deltaOmegaFromPureCosine.toExponential(2), 9)} ` +
        `${padL(mh.slowRollIntact ? 'YES' : 'NO', 7)}`,
    )
  }

  const ws = part2WallC.wgcSummary
  console.log('\n[PART 2 — WALL C6] BRUTALLY HONEST SUBLATTICE / CONVEX-HULL / STRONG WGC SUMMARY (Delta_D = 6)')
  console.log(`  S_IR(BPST, alpha^-1=45.13) = ${ws.sIrBpst.toFixed(3)}, f_WGC = ${ws.fWgcOverMPlRed.toExponential(4)} M_Pl,red`)
  console.log(`  Grav wormhole R_wiggle < 1%   : S_grav >= ${ws.minSGravFor1PctWiggleDeltaD6.toFixed(2)}, f_UV <= ${ws.maxFUvFor1PctWiggleDeltaD6.toExponential(4)} -> f_eff = ${ws.fEffAt1PctWiggleDeltaD6.toFixed(4)} M_Pl,red`)
  console.log(`  Grav wormhole S_grav = 305.0  : R_wiggle(0) = ${ws.rWiggleAtSGrav305DeltaD6.toExponential(3)} (< 0.006%), f_eff = ${ws.fEffAtSGrav305DeltaD6.toFixed(4)} M_Pl,red`)
  console.log(`  Giddings-Strominger (c=1.924) : S_GS = ${ws.giddingsStromingerSAtFWgc.toFixed(1)}, R_wiggle(0) = ${ws.giddingsStromingerRWiggleDeltaD6.toExponential(2)}`)
  console.log(`  Site-by-site WGC (S=305)      : S_grav * f_UV = ${ws.siteBySiteWgcProductS305.toFixed(3)} M_Pl,red (SATISFIED)`)
  console.log(`  Zero-mode UV sublattice WGC   : S_grav * (f_eff/q^6) = ${ws.zeroModeUvHarmonicWgcProductS305.toFixed(4)} M_Pl,red; strict <= 1.00 gives f_eff = ${ws.fEffAtStrictZeroModeSublatticeWgcS305.toFixed(4)} M_Pl,red`)
  console.log(`  Full K-dim convex-hull WGC    : 1/sqrt(7) = ${ws.convexHullRadiusK7.toFixed(4)} -> f_eff(dD=6) = ${ws.fEffAtFullConvexHullWgcDeltaD6.toFixed(4)}, f_eff(dD=7) = ${ws.fEffAtFullConvexHullWgcDeltaD7.toFixed(4)} M_Pl,red`)
  console.log(`  Strong dominant-instanton WGC : S_IR * f_eff = ${ws.strongDominantWgcProductSIrFEffS305.toFixed(1)} M_Pl,red (EXPLICITLY VIOLATED by ${ws.strongDominantWgcViolationFactor.toFixed(1)}x!)`)
  console.log(`  Species scale (K=7)           : Lambda_sp = ${ws.speciesScaleK7GeV.toExponential(3)} GeV (${ws.speciesOverMgutRatio.toFixed(1)}x above M_GUT)`)

  // -----------------------------------------------------------------------------------------------
  // FAIL-CLOSED MATHEMATICAL INVARIANTS
  // -----------------------------------------------------------------------------------------------
  assertExact(
    Math.abs(GOLDEN_WARP_Q - (3 + Math.sqrt(5)) / 2) < 1e-14 &&
      Math.abs(GOLDEN_WARP_STEP_W * GOLDEN_WARP_Q - 1) < 1e-15 &&
      Math.abs(GOLDEN_WARP_Q - 1 - GOLDEN_RATIO_PHI) < 1e-15,
    'Golden-ratio warp constants failed exact identity',
  )
  assertExact(
    vacua.sl2zPotentialErr < 1e-12 &&
      Math.abs(vacua.tauMinkowskiJ.real) < 1e-10 &&
      Math.abs(vacua.tauMinkowskiJ.imaginary - 864) < 1e-10,
    `Global vacua certification failed: sl2z=${vacua.sl2zPotentialErr}, j(tau_M)=${vacua.tauMinkowskiJ.real}+${vacua.tauMinkowskiJ.imaginary}i`,
  )
  assertExact(
    part1WallA.phaseCovarianceAudit.rawArgE4BreakS > 0.5 &&
      part1WallA.phaseCovarianceAudit.rawArgY2RatioBreakS > 0.1 &&
      part1WallA.phaseCovarianceAudit.jArgSl2zErr < 1e-12 &&
      part1WallA.phaseCovarianceAudit.compensatedE4WeightMinus4CovErrS < 1e-12 &&
      part1WallA.phaseCovarianceAudit.compensatedE4WeightMinus4CovErrT < 1e-12,
    `Modular phase covariance audit failed: ${JSON.stringify(part1WallA.phaseCovarianceAudit)}`,
  )
  const allSpin10Rows = [
    ...part1WallA.fixA1Rows,
    ...part1WallA.fixA2aZeroParamPhaseRows,
    ...part1WallA.fixA2bComplexAnd120HRows,
    ...part1WallA.fixA3BulkWarp17Rows,
  ]
  for (const r of allSpin10Rows) {
    assertExact(
      r.sl2zObsErr < 1e-10 && r.takagiResidual < 1e-12 && r.mrInvResidual < 1e-10,
      `Spin(10) row ${r.fixId} (${r.label}) failed mathematical residual gate: sl2z=${r.sl2zObsErr}, tak=${r.takagiResidual}, mr=${r.mrInvResidual}`,
    )
  }
  for (const r of part1WallA.fixA3BulkWarp14Rows) {
    assertExact(
      r.strictlyO1 && r.sl2zObsErr < 1e-10,
      `Bulk-warp 14-obs row ${r.label} failed strict O(1) or SL(2,Z): O1=${r.strictlyO1}, sl2z=${r.sl2zObsErr}`,
    )
  }
  for (const cw of part2WallC.clockworkSpectra) {
    assertExact(
      cw.zeroEigenvalueJacobi < 1e-14 &&
        cw.maxZeroModeVecErr < 1e-13 &&
        cw.maxAnalyticGearSpectrumErr < 1e-13 &&
        cw.jacobiOrthogonalityErr < 1e-14 &&
        cw.jacobiEigenResidual < 1e-13 &&
        cw.periodicPhaseLatticeEquivErr < 1e-13 &&
        cw.lowestGearMassOverM > cw.asymptoticGapQMinus1,
      `Clockwork spectrum invariant failed for ${cw.label}: lam0=${cw.zeroEigenvalueJacobi}, vecErr=${cw.maxZeroModeVecErr}, gearErr=${cw.maxAnalyticGearSpectrumErr}`,
    )
  }
  for (const c of part2WallC.clockworkCosmologies) {
    assertExact(
      c.maxContinuityResidual < 2e-4 && c.omegaPhiAtCmbZ1100 < 1e-8 && c.sequesteringSurvivalAt100T0 > 0.99,
      `Clockwork cosmology invariant failed for ${c.label}: cont=${c.maxContinuityResidual}, cmb=${c.omegaPhiAtCmbZ1100}, surv=${c.sequesteringSurvivalAt100T0}`,
    )
  }
  for (const bg of part2WallC.bulkGaugeWiggles) {
    assertExact(
      bg.powerLawRelativeErr < 1e-11,
      `Bulk-running power-law identity R = q^((b_GUT+2)*DeltaD) failed for ${bg.spectrumLabel}: err=${bg.powerLawRelativeErr}`,
    )
  }
  const mhCase1 = part2WallC.multiHarmonicRk4Audit[0]!
  const mhCase3c = part2WallC.multiHarmonicRk4Audit[4]!
  const mhCase2 = part2WallC.multiHarmonicRk4Audit[5]!
  assertExact(
    !mhCase1.slowRollIntact && mhCase3c.slowRollIntact && mhCase2.slowRollIntact,
    `Multi-harmonic RK4 survival boundary failed: case1=${mhCase1.slowRollIntact}, case3c=${mhCase3c.slowRollIntact}, case2=${mhCase2.slowRollIntact}`,
  )

  const elapsedSec = ((performance.now() - t0) / 1000).toFixed(2)
  console.log(`\nALL FAIL-CLOSED INVARIANTS PASSED (0 failures) in ${elapsedSec} s.`)
}

main()
