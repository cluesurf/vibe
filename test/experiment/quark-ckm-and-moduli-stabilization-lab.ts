// =================================================================================================
// EXECUTABLE RUNNER: QUARK CKM UNIFICATION AND MODULI / WARP STABILIZATION LABORATORY
// =================================================================================================
//
// Run directly with zero external dependencies:
//   node --experimental-strip-types test/experiment/quark-ckm-and-moduli-stabilization-lab.ts
// =================================================================================================

import {
  EMPIRICAL_ANCHORS,
  runQuarkCkmAndModuliStabilizationLab,
} from '../../code/physics/quark-ckm-and-moduli-stabilization-lab.ts'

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
  const startTimeMilliseconds = performance.now()
  const report = runQuarkCkmAndModuliStabilizationLab()
  const { quarkAndSpin10, moduliAndWarp } = report

  // -----------------------------------------------------------------------------------------------
  // FAIL-CLOSED MATHEMATICAL INVARIANT CHECKS
  // -----------------------------------------------------------------------------------------------
  const cov2T = quarkAndSpin10.doubleCover2TAudit
  assertInvariant(
    cov2T.rho2SSquaredPlusIdentityError < 1e-14 &&
      cov2T.rho2SFourthMinusIdentityError < 1e-14 &&
      cov2T.rho2TCubedMinusIdentityError < 1e-14 &&
      cov2T.rho2STCubedPlusIdentityError < 1e-14 &&
      cov2T.rho3SSquaredMinusIdentityError < 1e-14 &&
      cov2T.rho3STCubedMinusIdentityError < 1e-14,
    `2T = SL(2, 3) double-cover presentation check failed: ${JSON.stringify(cov2T)}`,
  )
  assertInvariant(
    cov2T.y1DoubletQSeriesMaxRelError < 1e-13 &&
      cov2T.y1DoubletSCovarianceError < 1e-13 &&
      cov2T.y1DoubletTCovarianceError < 1e-13 &&
      cov2T.maxModularCovarianceErrorWeights1To11 < 1e-12,
    `2T modular form q-series or S/T covariance failed: qErr=${cov2T.y1DoubletQSeriesMaxRelError}, maxCov=${cov2T.maxModularCovarianceErrorWeights1To11}`,
  )
  assertInvariant(
    cov2T.jIdentityMaxError < 1e-12 && cov2T.jSl2zInvarianceError < 1e-12,
    `j(tau) identity or SL(2, Z) invariance failed: id=${cov2T.jIdentityMaxError}, sl2z=${cov2T.jSl2zInvarianceError}`,
  )
  assertInvariant(
    quarkAndSpin10.boundaryCpWallTestAtTauL.boundaryCpConservedIdentically,
    `Expected exact CP' conservation (J_CKM = 0) on left boundary Re(tau)=-1/2, got max J=${quarkAndSpin10.boundaryCpWallTestAtTauL.maxJarlskogAcrossAll2TAndA4RealModels}`,
  )

  for (const row of [
    ...quarkAndSpin10.tierRows,
    quarkAndSpin10.exactRationalZ16Best,
    quarkAndSpin10.unconstrainedWt65Control,
  ]) {
    assertInvariant(
      row.muSCovErr < 1e-12 &&
        row.muTCovErr < 1e-12 &&
        row.mdSCovErr < 1e-12 &&
        row.mdTCovErr < 1e-12 &&
        row.sl2zObsInvarianceErr < 1e-9,
      `Quark matrix S/T covariance or SL(2,Z) observable invariance failed for ${row.tierLabel}: ` +
        `muS=${row.muSCovErr}, muT=${row.muTCovErr}, mdS=${row.mdSCovErr}, mdT=${row.mdTCovErr}, obs=${row.sl2zObsInvarianceErr}`,
    )
  }

  assertInvariant(
    moduliAndWarp.moduliScan.analyticalGradCheckErr < 1e-7,
    `Analytical SUGRA gradient check failed: err=${moduliAndWarp.moduliScan.analyticalGradCheckErr}`,
  )
  for (const row of [...moduliAndWarp.moduliScan.integerGridRows, ...moduliAndWarp.moduliScan.rationalPolyRows]) {
    assertInvariant(
      row.sl2zInvarianceRelErr < 1e-11 && row.stableMinimum,
      `SL(2,Z) invariance or stability of V_eff(tau) failed for ${row.label}: err=${row.sl2zInvarianceRelErr}, stable=${row.stableMinimum}`,
    )
  }
  for (const up of [moduliAndWarp.moduliScan.canonicalM2N0Uplift, moduliAndWarp.moduliScan.m3N0Uplift]) {
    assertInvariant(
      up.hessDetDs > 0 && up.hessTraceDs > 0 && up.hessEigMinDs > 0 && up.sl2zInvarianceDsErr < 1e-11,
      `Uplifted dS minimum failed stability or SL(2,Z) invariance for ${up.baseLabel}`,
    )
  }
  for (const gw of [...moduliAndWarp.gwDeltaD5Rows, ...moduliAndWarp.gwPatiSalamIrBraneRows]) {
    assertInvariant(
      gw.gradNorm < 1e-10 && gw.hessDet > 0 && gw.hessTrace > 0,
      `GW stabilization failed stability check for ${gw.label}: grad=${gw.gradNorm}, det=${gw.hessDet}, tr=${gw.hessTrace}`,
    )
  }
  assertInvariant(
    moduliAndWarp.dLambdaSelectionAudit.casimirMonotonicityProof.strictlyMonotonicRunawayWithoutFineTuning,
    'Pure 5D Casimir potential monotonicity verification failed',
  )

  console.log('=================================================================================================')
  console.log('QUARK CKM UNIFICATION & MODULI / WARP STABILIZATION LABORATORY — LIVE EXACT RESULTS')
  console.log('=================================================================================================')

  // -----------------------------------------------------------------------------------------------
  // PART 1: 2T DOUBLE COVER + RGE TARGETS + QUARK UNIFICATION
  // -----------------------------------------------------------------------------------------------
  console.log('\n[PART 1A] 2T = SL(2, 3) DOUBLE-COVER PRESENTATION & MODULAR COVARIANCE AUDIT')
  console.log(
    `  2T relations: ||S^2+I||=${cov2T.rho2SSquaredPlusIdentityError.toExponential(1)}, ` +
      `||S^4-I||=${cov2T.rho2SFourthMinusIdentityError.toExponential(1)}, ` +
      `||T^3-I||=${cov2T.rho2TCubedMinusIdentityError.toExponential(1)}, ` +
      `||(ST)^3+I||=${cov2T.rho2STCubedPlusIdentityError.toExponential(1)}`,
  )
  console.log(
    `  Y^(1)_2 q-series vs eta(tau): maxRelErr=${cov2T.y1DoubletQSeriesMaxRelError.toExponential(2)}  |  ` +
      `S/T cov: S=${cov2T.y1DoubletSCovarianceError.toExponential(2)}, T=${cov2T.y1DoubletTCovarianceError.toExponential(2)}`,
  )
  console.log(
    `  Weights 1..11 max S/T cov error: ${cov2T.maxModularCovarianceErrorWeights1To11.toExponential(2)}  |  ` +
      `j(tau) identity=${cov2T.jIdentityMaxError.toExponential(2)}, SL(2,Z)=${cov2T.jSl2zInvarianceError.toExponential(2)}`,
  )

  console.log('\n[PART 1B] EXACT 3x3 MATRIX YUKAWA RGE TARGETS (M_Z vs M_GUT = 7.350e15 GeV AT Delta_D = 5)')
  const rgeList = [
    quarkAndSpin10.runningTargets.atMz,
    quarkAndSpin10.runningTargets.smAtMgutDeltaD5,
    quarkAndSpin10.runningTargets.mssmTanBeta10AtMgutDeltaD5,
  ]
  console.log(
    '  Scale                                    | m_u/m_c  | m_c/m_t  | m_d/m_s  | m_s/m_b  |  |V_us|  |  |V_cb|  |  |V_ub|  |  |V_td|  |  J_CKM    | d_CKM  | m_b/m_tau | m_mu/m_s | m_d/m_e',
  )
  for (const t of rgeList) {
    console.log(
      `  ${padRight(t.scaleLabel, 40)} | ${t.mUpOverCharm.toFixed(5)} | ${t.mCharmOverTop.toFixed(5)} | ` +
        `${t.mDownOverStrange.toFixed(5)} | ${t.mStrangeOverBottom.toFixed(5)} | ${t.vUs.toFixed(5)} | ` +
        `${t.vCb.toFixed(5)} | ${t.vUb.toFixed(5)} | ${t.vTd.toFixed(5)} | ${t.jarlskogQuark.toExponential(2)} | ${t.deltaCkmDegrees.toFixed(1)}d | ` +
        `${padLeft(t.mBottomOverTau.toFixed(4), 9)} | ${padLeft(t.mMuonOverStrange.toFixed(3), 8)} | ${padLeft(t.mDownOverElectron.toFixed(3), 7)}`,
    )
  }

  console.log('\n[PART 1C] STRUCTURAL OBSTRUCTIONS: BOUNDARY CP WALL & INTRINSIC TRIPLET NORM RATIO')
  console.log(
    `  1) Left boundary Re(tau) = -1/2 (omega + i/108): max |J_CKM| across real 2T models = ` +
      `${quarkAndSpin10.boundaryCpWallTestAtTauL.maxJarlskogAcrossAll2TAndA4RealModels.toExponential(2)} ` +
      `(exact CP' conserved: ${quarkAndSpin10.boundaryCpWallTestAtTauL.boundaryCpConservedIdentically})`,
  )
  console.log(
    `  2) Intrinsic even-weight triplet norm ratio |Y^(4)_1' / Y^(4)_1| at tau_dS(m=2,n=0) = ` +
      `${quarkAndSpin10.intrinsicTripletNormRatioAtTauDsM2.toFixed(2)}x (forces ~30-41x within-sector ratio in any single-Higgs-weight 2T quark matrix!)`,
  )

  console.log('\n[PART 1D] PARAMETER-TIERED 2T QUARK UNIFICATION (EXACT WEIGHT-11/10 vs CLASSIC WT-6/5)')
  const printQuarkRow = (row: (typeof quarkAndSpin10.tierRows)[number]): void => {
    const o = row.observables
    console.log(`\n  >> ${row.tierLabel}`)
    console.log(`     Arch: ${row.architectureName}  |  Moduli: u=${row.tauUpLabel}, d=${row.tauDownLabel}`)
    console.log(
      `     Couplings (strict O(1)=${row.strictlyO1Bounded}, uSpread=${row.withinUpSpread.toFixed(1)}x, dSpread=${row.withinDownSpread.toFixed(1)}x, global=${row.globalSpreadMaxOverMin.toFixed(1)}x): [${row.couplingSummary}]`,
    )
    console.log(
      `     Masses: m_u/m_c=${o.mUpOverCharm.toFixed(5)}, m_c/m_t=${o.mCharmOverTop.toFixed(5)}, ` +
        `m_d/m_s=${o.mDownOverStrange.toFixed(5)}, m_s/m_b=${o.mStrangeOverBottom.toFixed(5)}`,
    )
    console.log(
      `     CKM:    |V_us|=${o.vUs.toFixed(5)}, |V_cb|=${o.vCb.toFixed(5)}, |V_ub|=${o.vUb.toFixed(5)}, ` +
        `|V_td|=${o.vTd.toFixed(5)}, J_CKM=${o.jarlskogAbs.toExponential(3)} (delta=${o.deltaCkmDegrees.toFixed(1)} deg)`,
    )
    console.log(
      `     Fit:    8-obs RMS=${o.rmsEightObsPct.toFixed(2)}%, Max=${o.maxEightObsPct.toFixed(2)}%, chi2=${o.chi2EightObs.toFixed(2)}  |  ` +
        `SL(2,Z) err=${row.sl2zObsInvarianceErr.toExponential(1)}`,
    )
  }

  for (const row of quarkAndSpin10.tierRows) {
    printQuarkRow(row)
  }
  printQuarkRow(quarkAndSpin10.exactRationalZ16Best)
  printQuarkRow(quarkAndSpin10.unconstrainedWt65Control)

  console.log('\n[PART 1E] JOINT 14-OBSERVABLE (6 LEPTON + 8 QUARK) UNIFICATION BENCHMARKS')
  for (const j of quarkAndSpin10.jointFourteenObservableRows) {
    const lc = j.leptonCheck
    const qc = j.quarkCheck.observables
    console.log(`\n  >> ${j.label}`)
    console.log(`     Moduli: tau_q = tau_l = ${j.tauSharedLabel}  |  tau_nu = ${j.tauNeutrinoLabel}`)
    console.log(
      `     Leptons (4 real O(1) -> 6 obs): RMS=${lc.rmsSixObsPct.toFixed(2)}%, Max=${lc.maxSixObsPct.toFixed(2)}%, chi2=${lc.chi2SixObs.toFixed(2)}, ` +
        `delta_CP=${lc.deltaCpDegrees.toFixed(1)} deg, sum(m_nu)=${lc.sumMnuMeV.toFixed(1)} meV`,
    )
    console.log(
      `     Quarks  (7 real -> 8 obs):      RMS=${qc.rmsEightObsPct.toFixed(2)}%, Max=${qc.maxEightObsPct.toFixed(2)}%, chi2=${qc.chi2EightObs.toFixed(2)}, ` +
        `delta_CKM=${qc.deltaCkmDegrees.toFixed(1)} deg`,
    )
    console.log(
      `     JOINT (${j.totalParameters} real -> ${j.totalObservables} obs, DoF=${j.degreesOfFreedom}): ` +
        `RMS=${j.jointRmsPct.toFixed(2)}%, chi2=${j.jointChi2.toFixed(2)} (chi2/DoF=${j.jointChi2PerDof.toFixed(2)})`,
    )
  }

  console.log('\n[PART 1F] SPIN(10) GEORGI-JARLSKOG 10_H (+) 126_H CLEBSCH LINK AUDIT')
  const gj = quarkAndSpin10.georgiJarlskogAudit
  console.log(
    `  SM at M_GUT:   m_b/m_tau=${gj.smAtMgutBottomOverTau.toFixed(4)}, m_mu/m_s=${gj.smAtMgutMuonOverStrange.toFixed(3)}, ` +
      `m_d/m_e=${gj.smAtMgutDownOverElectron.toFixed(3)}, det(Y_e)/det(Y_d)=${gj.smAtMgutDetRatio.toFixed(3)}`,
  )
  console.log(
    `  MSSM at M_GUT: m_b/m_tau=${gj.mssmAtMgutBottomOverTau.toFixed(4)}, m_mu/m_s=${gj.mssmAtMgutMuonOverStrange.toFixed(3)}, ` +
      `m_d/m_e=${gj.mssmAtMgutDownOverElectron.toFixed(3)}, det(Y_e)/det(Y_d)=${gj.mssmAtMgutDetRatio.toFixed(3)}`,
  )
  const gjt = gj.exactClebsch10Plus126DownLeptonTest
  console.log(
    `  Exact M_d = M_10 + M_126, M_e = M_10 - 3 M_126 at ${gjt.tauLabel}: RMS=${gjt.jointDownLeptonRmsPct.toFixed(2)}%  |  ` +
      `m_b/m_tau=${gjt.bottomOverTau.toFixed(4)}, m_mu/m_s=${gjt.muonOverStrange.toFixed(3)}, m_d/m_e=${gjt.downOverElectron.toFixed(3)}  |  ` +
      `${gjt.m10And126CouplingSummary}`,
  )

  // -----------------------------------------------------------------------------------------------
  // PART 2: DYNAMICAL MODULI STABILIZATION V_eff(tau) & WARP/HORIZON SELECTION
  // -----------------------------------------------------------------------------------------------
  console.log('\n[PART 2A] EXACT ANALYTICAL SL(2, Z)-INVARIANT MODULI POTENTIAL V_eff(tau) — INTEGER (m, n) SCAN')
  console.log(
    `  Analytical vs finite-difference gradient check at generic tau: relErr=${moduliAndWarp.moduliScan.analyticalGradCheckErr.toExponential(2)}`,
  )
  console.log(
    '  (m, n) | tau_min (Re + i Im)    | |tau-w|  | |tau-i|  | Class          | Stable | V_min         | Secondary min?',
  )
  for (const r of moduliAndWarp.moduliScan.integerGridRows) {
    console.log(
      `  (${r.m}, ${r.n}) | ${r.tauMinRe.toFixed(5)} + ${r.tauMinIm.toFixed(5)}i | ${r.distToOmega.toFixed(5)} | ` +
        `${r.distToI.toFixed(5)} | ${padRight(r.locationClass, 14)} | ${padRight(String(r.stableMinimum), 6)} | ` +
        `${padLeft(r.vMin.toExponential(2), 13)} | ${r.hasSecondaryLocalMinimumNearOtherCusp ? r.secondaryMinSummary : 'none'}`,
    )
  }

  console.log('\n  Rational Polynomial P(j) & Higher Kahler Curvature h Checks:')
  for (const r of moduliAndWarp.moduliScan.rationalPolyRows) {
    console.log(
      `  ${padRight(r.label, 34)} | ${r.tauMinRe.toFixed(5)} + ${r.tauMinIm.toFixed(5)}i | d_w=${r.distToOmega.toFixed(5)} | ` +
        `d_i=${r.distToI.toFixed(5)} | ${padRight(r.locationClass, 14)} | Stable=${r.stableMinimum}`,
    )
  }

  console.log('\n  Arc-Slide Sequence (m=1, n=1..24) & Zero-Hand-Picked Seesaw E2s Bridge at tau_l = tau_dS(3,0):')
  console.log(
    '  (1, n)  | tau_arc (Re + i Im)    | |tau-i|  | eigMin(H) | Seesaw E2s RMS | chi2  | pred delta_CP',
  )
  for (const a of moduliAndWarp.moduliScan.arcSlideNearIRows) {
    console.log(
      `  (1, ${padLeft(String(a.n), 2)}) | ${a.tauArcRe.toFixed(5)} + ${a.tauArcIm.toFixed(5)}i | ${a.distToI.toFixed(5)} | ` +
        `${padLeft(a.hessEigMin.toExponential(1), 9)} | ${padLeft(a.seesawE2sAtDynamicalTau3RmsPct.toFixed(2) + '%', 14)} | ` +
        `${padLeft(a.seesawE2sAtDynamicalTau3Chi2.toFixed(2), 5)} | ${a.seesawE2sDeltaCpDegrees.toFixed(1)} deg`,
    )
  }

  console.log('\n  AdS-to-dS Nilpotent Goldstino j-Uplift Barrier Audit & Direct Seesaw E2s Bridge:')
  for (const up of [moduliAndWarp.moduliScan.canonicalM2N0Uplift, moduliAndWarp.moduliScan.m3N0Uplift]) {
    console.log(
      `  [${up.baseLabel}] tau_AdS=${up.tauAdsRe.toFixed(5)}+${up.tauAdsIm.toFixed(5)}i -> ` +
        `tau_dS=${up.tauDsRe.toFixed(5)}+${up.tauDsIm.toFixed(5)}i (|tau_dS-w|=${up.distToOmegaDs.toFixed(5)} vs 1/108=${(1 / 108).toFixed(5)})`,
    )
    console.log(
      `     V_dS=${up.vDs.toExponential(2)}, barrier->w=${up.barrierHeightToOmega.toExponential(2)}, ` +
        `barrier->(y=3)=${up.barrierHeightToDecompactificationY3.toExponential(2)}, ` +
        `eigMin(H)=${up.hessEigMinDs.toExponential(2)}, alpha_CP_crit=${up.alphaCpPitchforkCrit.toFixed(5)}`,
    )
    const sl = up.seesawE2sAtDynamicalTauDs
    console.log(
      `     LIVE Seesaw E2s at dynamical tau_dS: 6-obs RMS=${sl.rmsSixObsPct.toFixed(2)}%, Max=${sl.maxSixObsPct.toFixed(2)}%, ` +
        `chi2=${sl.chi2SixObs.toFixed(2)}, delta_CP=${sl.deltaCpDegrees.toFixed(1)} deg, sum(m_nu)=${sl.sumMnuMeV.toFixed(1)} meV`,
    )
  }

  console.log('\n[PART 2B-1] GOLDBERGER-WISE + 5D CASIMIR STABILIZATION OF Delta_D = 5 & LIVE HIGGS PORTAL BRIDGE')
  console.log(
    '  Scenario                                           |  D_*  | Int | IR Scale (GeV) | m_rad (GeV) | In 1e8-1e11? | lam_eff  | min_lam  | m_H (GeV) | Abs Stable?',
  )
  for (const gw of [...moduliAndWarp.gwDeltaD5Rows, ...moduliAndWarp.gwPatiSalamIrBraneRows]) {
    const hp = gw.higgsPortalCheckAtRadionMass
    console.log(
      `  ${padRight(gw.label, 50)} | ${gw.stabilizedDepthDStar.toFixed(2).padStart(5)} | ${padLeft(String(gw.nearestIntegerDepth), 3)} | ` +
        `${padLeft(gw.irBraneScaleGeV.toExponential(2), 14)} | ${padLeft(gw.radionMassGeV.toExponential(2), 11)} | ` +
        `${padLeft(String(gw.radionInside1e8To1e11PortalWindow), 12)} | ${padLeft(hp.lambdaEffAtRadionThreshold.toFixed(4), 8)} | ` +
        `${padLeft(hp.minLambdaBelowPortal.toFixed(4), 8)} | ${padLeft(hp.predictedHiggsMassGeV.toFixed(2), 9)} | ${hp.vacuumAbsolutelyStable}`,
    )
  }
  console.log(
    `  Required backreaction tuning l for a Delta_D=5 GUT-brane radion to reach 10^10 GeV: ` +
      `l_req = ${moduliAndWarp.backreactionTuningForDeltaD5ToHit1e10GeV.toExponential(2)} (SEVERE TUNING unless IR Pati-Salam brane at Delta_D=16!)`,
  )

  console.log('\n[PART 2B-2] HONEST AUDIT OF DYNAMICAL D_Lambda ~ 97 SELECTION MECHANISMS')
  const dl = moduliAndWarp.dLambdaSelectionAudit
  console.log(
    `  Observed targets: D(Hubble 18^{D/2}) = ${dl.exactDLambdaFromHubble.toFixed(2)}, ` +
      `D(Gibbons-Hawking entropy 18^D) = ${dl.exactDLambdaFromEntropy.toFixed(2)}`,
  )
  console.log(
    `  1) Pure 5D Casimir: sign changes on D=1..200 = ${dl.casimirMonotonicityProof.maxDerivativeSignChangesOverD1To200} ` +
      `(monotonic runaway=${dl.casimirMonotonicityProof.strictlyMonotonicRunawayWithoutFineTuning}; tuning to pin D=97: ${dl.casimirMonotonicityProof.fineTuningRequiredToPinD97.toExponential(2)})`,
  )
  console.log(
    `  2) GW at D=97: Hubble scale (ky=${dl.goldbergerWiseAtD97.kyForHubbleScaleD97.toFixed(2)}) needs m^2L^2=${dl.goldbergerWiseAtD97.requiredMPhiSqL2ForHubbleD97.toFixed(4)} -> ${dl.goldbergerWiseAtD97.irHubbleScaleAtD97Ev.toExponential(2)} eV (~H_0); ` +
      `DE scale (ky=${dl.goldbergerWiseAtD97.kyForDarkEnergyScaleD97Half.toFixed(2)}) needs m^2L^2=${dl.goldbergerWiseAtD97.requiredMPhiSqL2ForDarkEnergyScale.toFixed(4)} -> ${dl.goldbergerWiseAtD97.irDarkEnergyScaleAtD97Ev.toExponential(2)} eV (~2.25 meV); ` +
      `cancels UV/EW CC? ${dl.goldbergerWiseAtD97.cancelsUvAndEwVacuumEnergy}`,
  )
  console.log(`  3) Bousso-Polchinski on M_640 (b_2 = ${dl.boussoPolchinskiM640.b2M640}):`)
  for (const row of dl.boussoPolchinskiM640.rows) {
    console.log(
      `     J=${padLeft(String(row.activeFluxCountJ), 3)}, q=${padRight(row.chargeUnitLabel, 10)} -> ` +
        `log10(N_vac)=${row.log10VacuumCountNvac.toFixed(1)}, log10(Delta_Lambda/M_Pl^4)=${row.log10TypicalSpacingOverMPl4.toFixed(1)} ` +
        `(populates D=97..98: ${row.populatesD97To98Window})`,
    )
  }
  const inst = dl.instantonGauginoCondensateCheck
  console.log(
    `  4) M_96 Pati-Salam BPST Instanton / SU(2) Gaugino Condensate (alpha_GUT^-1 = ${inst.alphaGutInvPatiSalam}):`,
  )
  console.log(
    `     S_BPST = 2*pi*alpha_GUT^-1 = ${inst.sBpstPatiSalam.toFixed(2)} -> D_inst = S_BPST/ln(18) = ${inst.predictedDInstPatiSalam.toFixed(2)} ` +
      `(exp(-S) = ${inst.expMinusSBpstPatiSalam.toExponential(2)} vs rho_L/M_Pl,full^4 = ${inst.observedRhoLambdaOverFullMPl4.toExponential(2)}, ratio=${inst.ratioToFullMPl4.toFixed(2)}x!)`,
  )
  console.log(
    `     Contrast SUSY SU(5) (alpha_GUT^-1=${inst.susySu5AlphaGutInv}): D_inst = ${inst.susySu5PredictedDInst.toFixed(2)}, exp(-S) = ${inst.susySu5ExpMinusS.toExponential(2)} (FAILS by 57 OOM!)`,
  )
  console.log(
    `     Sensitivity: +-1 in alpha_GUT^-1 shifts exp(-S) by ${inst.sensitivityFactorPerPlusMinus1AlphaInv.toFixed(1)}x  |  ` +
      `Requires prior perturbative UV+EW+QCD CC cancellation: ${inst.requiresPriorPerturbativeCcCancellation}`,
  )
  console.log(`  HONEST VERDICT: ${dl.honestVerdict}`)

  const elapsedMs = performance.now() - startTimeMilliseconds
  console.log('\n=================================================================================================')
  console.log(`ALL FAIL-CLOSED INVARIANTS PASSED (0 failures) in ${elapsedMs.toFixed(1)} ms`)
  console.log(`Anchors: M_Pl=${EMPIRICAL_ANCHORS.reducedPlanckMassGeV.toExponential(4)} GeV, M_GUT(Delta_D=5)=${EMPIRICAL_ANCHORS.gutScaleDeltaD5GeV.toExponential(4)} GeV`)
  console.log('=================================================================================================')
}

main()
