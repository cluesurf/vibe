// =================================================================================================
// EXECUTABLE RUNNER: SINGLE-MODULUS UNIFIED Spin(10) 16_L FLAVOR & MODULI STABILIZATION LAB
// =================================================================================================
//
// Run directly with zero external dependencies:
//   node --experimental-strip-types test/experiment/single-modulus-unified-16-flavor-lab.ts
// =================================================================================================

import { runSingleModulusUnified16FlavorLab } from '../../code/physics/single-modulus-unified-16-flavor-lab.ts'

function assertInvariant(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`INVARIANT FAILED: ${message}`)
  }
}

function padRight(text: string, width: number): string {
  return text.length >= width ? text : text + ' '.repeat(width - text.length)
}

function padLeft(text: string, width: number): string {
  return text.length >= width ? text : ' '.repeat(width - text.length) + text
}

function main(): void {
  const startMs = performance.now()
  const report = runSingleModulusUnified16FlavorLab()
  const {
    algebraAudit,
    runningTargets,
    dynamicalVacua,
    experiment4B1Leptons,
    experiment4B2Quarks,
    experiment4B3Joint14,
    experiment4B3Spin10Shared17,
  } = report

  // -----------------------------------------------------------------------------------------------
  // FAIL-CLOSED MATHEMATICAL INVARIANT CHECKS
  // -----------------------------------------------------------------------------------------------
  assertInvariant(
    algebraAudit.rho2SSquaredPlusI < 1e-14 &&
      algebraAudit.rho2TCubedMinusI < 1e-14 &&
      algebraAudit.rho2STCubedPlusI < 1e-14,
    `2T double-cover presentation check failed: ${JSON.stringify(algebraAudit)}`,
  )
  assertInvariant(
    algebraAudit.maxModularFormCovErrWeights1To11 < 1e-12 &&
      algebraAudit.maxUnified16MatrixCovErr < 1e-12 &&
      algebraAudit.weight10ThreeTripletsDetMagnitude > 1e-2,
    `2T modular form or unified 16_L matrix covariance failed: formErr=${algebraAudit.maxModularFormCovErrWeights1To11}, blockErr=${algebraAudit.maxUnified16MatrixCovErr}, det10=${algebraAudit.weight10ThreeTripletsDetMagnitude}`,
  )
  assertInvariant(
    algebraAudit.verticalBoundaryCpWallMaxJ < 1e-13 && algebraAudit.unitCircleCpWallMaxJ < 1e-13,
    `Boundary CP wall check failed: vertical=${algebraAudit.verticalBoundaryCpWallMaxJ}, arc=${algebraAudit.unitCircleCpWallMaxJ}`,
  )

  for (const v of dynamicalVacua) {
    assertInvariant(
      v.hessEigMin > 0 && v.sl2zInvarianceErr < 1e-11,
      `Dynamical vacuum ${v.label} failed Hessian stability or SL(2,Z) invariance: eigMin=${v.hessEigMin}, sl2z=${v.sl2zInvarianceErr}`,
    )
  }

  for (const l of experiment4B1Leptons) {
    assertInvariant(
      l.strictlyO1 &&
        l.sl2zObsInvarianceErr < 1e-9 &&
        l.observables.takagiResidual < 1e-11 &&
        l.observables.mrInvResidual < 1e-9 &&
        l.observables.mBetaBetaCrossCheckErr < 1e-10,
      `4B-1 lepton check failed for ${l.label}: O1=${l.strictlyO1}, sl2z=${l.sl2zObsInvarianceErr}, tak=${l.observables.takagiResidual}, mr=${l.observables.mrInvResidual}, mbb=${l.observables.mBetaBetaCrossCheckErr}`,
    )
  }

  for (const q of experiment4B2Quarks) {
    assertInvariant(
      q.sl2zObsInvarianceErr < 1e-9,
      `4B-2 quark SL(2,Z) observable invariance failed for ${q.label}: err=${q.sl2zObsInvarianceErr}`,
    )
    if (!q.label.includes('R3 Control')) {
      assertInvariant(q.strictlyO1, `Expected strict [0.25, 4.0] O(1) bound for ${q.label}`)
    }
    if (q.label.includes('Mechanism')) {
      assertInvariant(
        q.observables.deltaCkmDegrees > 55 && q.observables.deltaCkmDegrees < 75,
        `Expected unambiguous first-quadrant delta_CKM in (55, 75) deg for ${q.label}, got ${q.observables.deltaCkmDegrees}`,
      )
    }
  }

  for (const j of experiment4B3Joint14) {
    assertInvariant(
      j.strictlyO1 &&
        j.physicalJckmPositive &&
        j.quarkObs.deltaCkmDegrees > 58 &&
        j.quarkObs.deltaCkmDegrees < 73 &&
        j.sl2zObsInvarianceErr < 1e-10 &&
        j.leptonObs.takagiResidual < 1e-12 &&
        j.leptonObs.mrInvResidual < 1e-10 &&
        j.leptonObs.mBetaBetaCrossCheckErr < 1e-10,
      `4B-3 Joint-14 invariant failed for ${j.label}: O1=${j.strictlyO1}, J>0=${j.physicalJckmPositive}, dCKM=${j.quarkObs.deltaCkmDegrees}, sl2z=${j.sl2zObsInvarianceErr}, tak=${j.leptonObs.takagiResidual}`,
    )
  }

  assertInvariant(
    experiment4B3Joint14.some((j) => j.degreesOfFreedom >= 3 && j.jointChi2PerDof < 1.5 && j.strictlyO1),
    'Expected at least one DoF >= 3 strict-O(1) single-modulus unified 16_L joint-14 benchmark with chi2/DoF < 1.5',
  )

  console.log('===================================================================================================')
  console.log('SINGLE-MODULUS UNIFIED Spin(10) 16_L (2T = SL(2, 3)) FLAVOR & MODULI LAB — LIVE EXACT RESULTS')
  console.log('===================================================================================================')

  console.log('\n[PART 0] 2T = SL(2, 3) COMPLETE RING (WEIGHTS 1..11) & EXACT BOUNDARY CP-WALL THEOREMS')
  console.log(
    `  2T relations: ||S^2+I||=${algebraAudit.rho2SSquaredPlusI.toExponential(1)}, ` +
      `||T^3-I||=${algebraAudit.rho2TCubedMinusI.toExponential(1)}, ` +
      `||(ST)^3+I||=${algebraAudit.rho2STCubedPlusI.toExponential(1)}`,
  )
  console.log(
    `  Weights 1..11 max S/T cov err: ${algebraAudit.maxModularFormCovErrWeights1To11.toExponential(2)}  |  ` +
      `Unified 16_L sym/anti block cov err: ${algebraAudit.maxUnified16MatrixCovErr.toExponential(2)}  |  ` +
      `|det(Y10_{3,1..3})|=${algebraAudit.weight10ThreeTripletsDetMagnitude.toFixed(2)}`,
  )
  console.log(
    `  Exact boundary CP walls (real 2T couplings): Re(tau)=-1/2 max|J|=${algebraAudit.verticalBoundaryCpWallMaxJ.toExponential(2)}  |  ` +
      `|tau|=1 arc max|J|=${algebraAudit.unitCircleCpWallMaxJ.toExponential(2)}`,
  )
  const sm = runningTargets.smAtMgut
  const ms = runningTargets.mssmAtMgut
  console.log(
    `  SM M_GUT targets:   u/c=${sm.mUpOverCharm.toFixed(5)}, c/t=${sm.mCharmOverTop.toFixed(5)}, d/s=${sm.mDownOverStrange.toFixed(5)}, s/b=${sm.mStrangeOverBottom.toFixed(5)}, ` +
      `|V_us|=${sm.vUs.toFixed(5)}, |V_cb|=${sm.vCb.toFixed(5)}, |V_ub|=${sm.vUb.toFixed(5)}, |V_td|=${sm.vTd.toFixed(5)}, d_CKM=${sm.deltaCkmDegrees.toFixed(1)}d`,
  )
  console.log(
    `  SM/MSSM GJ targets: SM (b/t=${sm.mBottomOverTau.toFixed(4)}, mu/s=${sm.mMuonOverStrange.toFixed(3)}, d/e=${sm.mDownOverElectron.toFixed(3)}) | ` +
      `MSSM (b/t=${ms.mBottomOverTau.toFixed(4)}, mu/s=${ms.mMuonOverStrange.toFixed(3)}, d/e=${ms.mDownOverElectron.toFixed(3)})`,
  )

  console.log('\n[PART 1] LOW-EXPONENT SL(2, Z) DYNAMICAL INTERIOR CP-VIOLATING VACUA (ZERO CONTINUOUS PARAMS)')
  for (const v of dynamicalVacua) {
    console.log(`\n  >> ${v.label} [${v.vacuumType}]`)
    console.log(`     Formula: ${v.superpotentialFormula}`)
    console.log(
      `     Physical tau (J_CKM>0): ${v.tauPhysicalRe.toFixed(6)} + ${v.tauPhysicalIm.toFixed(6)}i  |  ` +
        `u=j/1728 = ${v.uRe.toFixed(5)} + ${v.uIm.toFixed(5)}i`,
    )
    console.log(
      `     V_min=${v.vAtMin.toExponential(2)}, V(i)=${v.vAtI.toExponential(2)}, V(w)=${v.vAtOmega.toExponential(2)}, ` +
        `eigMin(H)=${v.hessEigMin.toExponential(2)}, SL(2,Z)=${v.sl2zInvarianceErr.toExponential(1)}`,
    )
    console.log(`     Note: ${v.dsUpliftSummary}`)
  }

  console.log('\n[PART 2 — EXPERIMENT 4B-1] UNIFIED SINGLE-16_L 2T (2 (+) 1) LEPTONS + SEESAW AT ONE MODULUS')
  console.log(
    '  Benchmark                                     | p_l (DoF) | O(1) (spread) | RMS    | chi2   | s12   | s13    | s23   | rNu     | dCP    | Smnu | mbb  | BG   | SL(2,Z)',
  )
  for (const l of experiment4B1Leptons) {
    const o = l.observables
    console.log(
      `  ${padRight(l.label, 45)} | ${l.parameterCountPl} (${padLeft(String(l.degreesOfFreedom), 2)})   | ` +
        `${padRight(`${l.strictlyO1}(${l.couplingSpread.toFixed(1)}x)`, 13)} | ${padLeft(o.rmsSixObsPct.toFixed(2) + '%', 6)} | ` +
        `${padLeft(o.chi2SixObs.toFixed(2), 6)} | ${o.sinSq12.toFixed(3)} | ${o.sinSq13.toFixed(4)} | ${o.sinSq23.toFixed(3)} | ` +
        `${o.rNu.toFixed(5)} | ${padLeft(o.deltaCpDegrees.toFixed(1) + 'd', 6)} | ${padLeft(o.sumMnuMeV.toFixed(1), 4)} | ` +
        `${padLeft(o.mBetaBetaMeV.toFixed(2), 4)} | ${padLeft(l.barbieriGiudiceMax.toFixed(0), 4)} | ${l.sl2zObsInvarianceErr.toExponential(1)}`,
    )
  }

  console.log('\n[PART 3 — EXPERIMENT 4B-2] BREAKING THE STRICT [0.25, 4.0] O(1) QUARK WALL (MECHANISMS A & B)')
  for (const q of experiment4B2Quarks) {
    const o = q.observables
    console.log(`\n  >> ${q.label}`)
    console.log(`     Mechanism: ${q.mechanism}  |  tau: ${q.tauLabel}  |  Layers: ${q.bulkLayers}`)
    console.log(
      `     p_q=${q.parameterCountPq} (DoF=${q.degreesOfFreedom}) | strictO1=${q.strictlyO1} (spread=${q.globalSpread.toFixed(2)}x) | ` +
        `RMS=${o.rmsEightObsPct.toFixed(2)}%, chi2=${o.chi2EightObs.toFixed(2)}, dCKM=${o.deltaCkmDegrees.toFixed(1)}d, |V_td|=${o.vTd.toFixed(5)}`,
    )
    console.log(
      `     Masses/CKM: u/c=${o.mUpOverCharm.toFixed(5)}, c/t=${o.mCharmOverTop.toFixed(5)}, d/s=${o.mDownOverStrange.toFixed(5)}, s/b=${o.mStrangeOverBottom.toFixed(5)} | ` +
        `Vus=${o.vUs.toFixed(5)}, Vcb=${o.vCb.toFixed(5)}, Vub=${o.vUb.toFixed(5)}`,
    )
    console.log(
      `     Honesty Audit: Barbieri-Giudice BG_all=${q.barbieriGiudiceAll.toFixed(1)}, BG_excl(u/c)=${q.barbieriGiudiceExclMuMc.toFixed(1)}, ` +
        `SL(2,Z)=${q.sl2zObsInvarianceErr.toExponential(1)}  |  c=[${q.couplings}]`,
    )
  }

  console.log('\n[PART 4A — EXPERIMENT 4B-3] GRAND JOINT 14-OBS UNIFIED SINGLE-16_L AT ONE MODULUS (STRICT [0.25, 4.0])')
  for (const j of experiment4B3Joint14) {
    const qo = j.quarkObs
    const lo = j.leptonObs
    console.log(`\n  >> ${j.label}`)
    console.log(`     Vacuum: ${j.vacuumOrigin}`)
    console.log(
      `     Single tau (J_CKM>0): ${j.tauRe.toFixed(6)} + ${j.tauIm.toFixed(6)}i  |  ` +
        `STRICT O(1)=${j.strictlyO1} ([${j.minCouplingMag.toFixed(3)}, ${j.maxCouplingMag.toFixed(3)}], spread=${j.globalSpread.toFixed(2)}x)`,
    )
    console.log(
      `     JOINT (${j.totalParameters} real = ${j.pQuark}q+${j.pLepton}l -> 14 obs, DoF=${j.degreesOfFreedom}): ` +
        `RMS=${j.jointRmsPct.toFixed(2)}%, chi2=${j.jointChi2.toFixed(2)} (chi2/DoF=${j.jointChi2PerDof.toFixed(2)})`,
    )
    console.log(
      `     Quarks (8): RMS=${qo.rmsEightObsPct.toFixed(2)}%, chi2=${qo.chi2EightObs.toFixed(2)}, ` +
        `u/c=${qo.mUpOverCharm.toFixed(5)}, c/t=${qo.mCharmOverTop.toFixed(5)}, d/s=${qo.mDownOverStrange.toFixed(5)}, s/b=${qo.mStrangeOverBottom.toFixed(5)}, ` +
        `Vus=${qo.vUs.toFixed(5)}, Vcb=${qo.vCb.toFixed(5)}, Vub=${qo.vUb.toFixed(5)}, Vtd=${qo.vTd.toFixed(5)}, dCKM=${qo.deltaCkmDegrees.toFixed(1)}d (J=+${qo.jarlskogSigned.toExponential(2)})`,
    )
    console.log(
      `     Lepton (6): RMS=${lo.rmsSixObsPct.toFixed(2)}%, chi2=${lo.chi2SixObs.toFixed(2)}, ` +
        `e/mu=${lo.electronOverMuon.toFixed(5)}, mu/tau=${lo.muonOverTau.toFixed(5)}, rNu=${lo.rNu.toFixed(5)}, ` +
        `s12=${lo.sinSq12.toFixed(3)}, s13=${lo.sinSq13.toFixed(4)}, s23=${lo.sinSq23.toFixed(3)}`,
    )
    console.log(
      `     Predictions: delta_CP^l=${lo.deltaCpDegrees.toFixed(1)} deg, sum(m_nu)=${lo.sumMnuMeV.toFixed(1)} meV, ` +
        `m_bb=${lo.mBetaBetaMeV.toFixed(2)} meV (xcheck=${lo.mBetaBetaCrossCheckErr.toExponential(1)}, takagi=${lo.takagiResidual.toExponential(1)}, MRinv=${lo.mrInvResidual.toExponential(1)})`,
    )
    console.log(
      `     Honesty/Invariance: SL(2,Z)=${j.sl2zObsInvarianceErr.toExponential(1)} | ` +
        `BG_q(all)=${j.quarkBgMax.toFixed(0)}, BG_q(excl u/c)=${j.quarkBgExclMuMc.toFixed(1)}, BG_l=${j.leptonBgMax.toFixed(1)}`,
    )
    console.log(`     Couplings: q=[${j.quarkCouplings}]  |  l=[${j.leptonCouplings}]`)
  }

  console.log('\n[PART 4B — EXPERIMENT 4B-3] EXACT Spin(10) 10_H (+) 126_H ( (+) 120_H ) 17-OBS YUKAWA-SHARING WALL')
  for (const s of experiment4B3Spin10Shared17) {
    console.log(`\n  >> ${s.label} [${s.higgsContent} | ${s.seesawType}]`)
    console.log(
      `     p=${s.parameterCount} -> 17 obs (DoF=${s.degreesOfFreedom}) | tau=${s.tauRe.toFixed(4)}+${s.tauIm.toFixed(4)}i | strictO1=${s.strictlyO1}`,
    )
    console.log(
      `     17-Obs RMS=${s.rmsSeventeenObsPct.toFixed(2)}%, chi2=${s.totalChi2.toFixed(1)} | ` +
        `qRMS=${s.quarkRmsPct.toFixed(2)}% (chi2=${s.quarkChi2.toFixed(1)}, dCKM=${s.deltaCkmDegrees.toFixed(1)}d) | ` +
        `lRMS=${s.leptonRmsPct.toFixed(2)}% (chi2=${s.leptonChi2.toFixed(1)})`,
    )
    console.log(
      `     Cross (3): b/tau=${s.bottomOverTau.toFixed(3)}, mu/s=${s.muonOverStrange.toFixed(2)}, d/e=${s.downOverElectron.toFixed(2)}  |  ${s.verdict}`,
    )
  }

  console.log('\n===================================================================================================')
  console.log(`ALL FAIL-CLOSED INVARIANTS PASSED (0 failures) in ${((performance.now() - startMs) / 1000).toFixed(2)}s`)
  console.log('===================================================================================================')
}

main()
