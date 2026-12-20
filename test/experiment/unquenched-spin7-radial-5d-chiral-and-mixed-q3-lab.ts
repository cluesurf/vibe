import {
  runPart1UnquenchedSpin7PfaffianAudit,
  runPart2FiveDRadialGaugeAudit,
  runPart3MixedQ3BulkPhaseAudit,
} from '../../code/physics/unquenched-spin7-radial-5d-chiral-and-mixed-q3-lab'

let failureCount = 0

function assertCondition(condition: boolean, message: string): void {
  if (!condition) {
    console.error(`FAIL: ${message}`)
    failureCount += 1
  }
}

function formatNumber(value: number, digits = 4): string {
  return value.toFixed(digits)
}

function formatScientific(value: number): string {
  return value.toExponential(2)
}

function main(): void {
  const startTotal = Date.now()
  const startPart1 = Date.now()
  const part1 = runPart1UnquenchedSpin7PfaffianAudit()
  const elapsedPart1 = (Date.now() - startPart1) / 1000

  const startPart2 = Date.now()
  const part2 = runPart2FiveDRadialGaugeAudit()
  const elapsedPart2 = (Date.now() - startPart2) / 1000

  const startPart3 = Date.now()
  const part3 = runPart3MixedQ3BulkPhaseAudit()
  const elapsedPart3 = (Date.now() - startPart3) / 1000
  const elapsedTotal = (Date.now() - startTotal) / 1000

  console.log('====================================================================================================')
  console.log('UNQUENCHED Spin(7) CHIRAL PFAFFIAN, 5D WARPED RADIAL GAUGE LINKS, AND MIXED Q_3^(192) BULK AUDIT')
  console.log('====================================================================================================')
  console.log(
    `Timing breakdown: Part 1 = ${formatNumber(elapsedPart1, 2)} s | Part 2 = ${formatNumber(elapsedPart2, 2)} s | Part 3 = ${formatNumber(elapsedPart3, 2)} s | Total = ${formatNumber(elapsedTotal, 2)} s`,
  )

  // -----------------------------------------------------------------------------------------------
  // PART 1 OUTPUT
  // -----------------------------------------------------------------------------------------------
  const verify = part1.pfaffianVerification
  console.log('\n--- PART 1A: EXACT SKEW-SYMMETRIC PARLETT-REID PFAFFIAN & SCHUR-COMPLEMENT AUDIT ---')
  console.log(
    `Unreduced 2-site D_4 (L_5=2, N=${verify.unreducedDimension2SiteL2}): skew err = ${formatScientific(verify.unreducedSkewSymmetryError)} | |2 log|Pf| - log|det|| = ${formatScientific(verify.unreducedPfaffianSquaredVersusDetLogError)} | phase(Pf^2/det) err = ${formatScientific(verify.unreducedPfaffianSquaredVersusDetPhaseError)}`,
  )
  console.log(
    `Unreduced vs Schur-reduced K(U,phi): log err = ${formatScientific(verify.unreducedVersusSchurReducedLogError)} | relative phase err = ${formatScientific(verify.unreducedVersusSchurReducedPhaseError)} | 28-bilinear vs full inverse err = ${formatScientific(verify.closedFormBilinearVersusFullInverseError)}`,
  )
  console.log(
    `8-site [2,2,2,2] D_4 boundary Pfaffian (N=${verify.eightSiteL2BoundaryDimension}): L_5=2 log/phase err = ${formatScientific(verify.eightSiteL2PfaffianSquaredVersusDetLogError)} / ${formatScientific(verify.eightSiteL2PfaffianSquaredVersusDetPhaseError)} | L_5=4 log/phase err = ${formatScientific(verify.eightSiteL4PfaffianSquaredVersusDetLogError)} / ${formatScientific(verify.eightSiteL4PfaffianSquaredVersusDetPhaseError)}`,
  )

  console.log('\n--- PART 1B: ENSEMBLE-AVERAGED KRAMERS REALITY / COMPLEX PFAFFIAN PHASE AUDIT (8-SITE D_4, L_5=2) ---')
  console.log(
    'Regime                                          |  mean log|Pf| | max|theta_Pf| | <cos theta> | <sin theta> | |<e^{i th}>| | Real+ Frac',
  )
  for (const row of part1.phaseAuditTable) {
    console.log(
      `${row.regimeLabel.padEnd(47)} | ${formatNumber(row.meanLogAbsPfaffian, 3).padStart(13)} | ${formatScientific(row.maximumAbsImaginaryPhaseRadians).padStart(13)} | ${formatNumber(row.meanCosinePhase, 6).padStart(11)} | ${formatNumber(row.meanSinePhase, 6).padStart(11)} | ${formatNumber(row.complexPhaseCoherenceMagnitude, 6).padStart(12)} | ${formatNumber(row.strictlyRealPositiveFraction, 4).padStart(10)}`,
    )
  }

  console.log('\n--- PART 1C: UNQUENCHED |Pf|-WEIGHTED S^3 ROTOR METROPOLIS (FM g=2 -> CROSSOVER g=6 -> DEEP PMS g=12) & 28 BILINEARS ---')
  console.log(
    'Ensemble                                                               |   g  | Acc  | <|m|>  | chi_phi | chi_rew |  <phi.phi> | xi_phi | max28_raw | max28_Z2  | q!=0_12   | snap_align',
  )
  for (const ensemble of part1.rotorEnsembles) {
    console.log(
      `${ensemble.label.padEnd(70)} | ${formatNumber(ensemble.mirrorCouplingG, 1).padStart(4)} | ${formatNumber(ensemble.metropolisAcceptanceRate, 2)} | ${formatNumber(ensemble.meanRotorMagnetizationMagnitude, 4)} | ${formatNumber(ensemble.rotorSusceptibilityChiPhi, 4).padStart(7)} | ${formatNumber(ensemble.phaseReweightedSusceptibilityChiPhi, 4).padStart(7)} | ${formatNumber(ensemble.nearestNeighborRotorCorrelation, 4).padStart(10)} | ${formatNumber(ensemble.rotorCorrelationLengthXiPhi, 4)} | ${formatScientific(ensemble.rawEnsembleTwentyEightBilinearMaximumMagnitude).padStart(9)} | ${formatScientific(ensemble.antipodalSymmetrizedTwentyEightBilinearMaximumMagnitude).padStart(9)} | ${formatScientific(ensemble.u1ChargedTwelveBilinearMaximumMagnitude).padStart(9)} | ${formatNumber(ensemble.singleSnapshotAlignedBilinearMagnitude, 4)}`,
    )
  }

  console.log('\n--- PART 1D: FULL 16-FLAVOR (2, 8_s) SLAB SPECTRUM AT L_5 = 4 (SHALLOW FUNNEL beta = 8.88) ---')
  console.log(
    'Control                                                        |   g  |   sigma_0  |   y_0  |  leak(L_5) | m_nonch | w_L5   | w_L5-1 |  chirV',
  )
  for (const control of part1.sixteenFlavorSlabControlsL4) {
    console.log(
      `${control.label.padEnd(62)} | ${formatNumber(control.mirrorCouplingG, 1).padStart(4)} | ${formatScientific(control.chiralLowestSingularValue).padStart(10)} | ${formatNumber(control.chiralWallWeightY0, 4)} | ${formatScientific(control.mirrorWallLeakageYL5).padStart(10)} | ${formatNumber(control.mirrorModeMassGap, 4).padStart(7)} | ${formatNumber(control.nonChiralLowestModeMirrorWallWeight, 4)} | ${formatNumber(control.nonChiralLowestModeSubwallWeight, 4)} | ${formatNumber(control.overlapChiralityViolation, 4)}`,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // PART 2 OUTPUT
  // -----------------------------------------------------------------------------------------------
  console.log('\n--- PART 2: GENUINE 5D DYNAMICAL RADIAL GAUGE LINKS U_y(x, y) ON WARPED AdS_5 FUNNEL ---')
  console.log(
    `5D local SU(2)_L x U(1) gauge invariance: dense [2,2,2,2] L_5=1 (N=256) Delta log|det| = ${formatScientific(part2.seedIndependentDenseLogDetGaugeError)} | [4,2,4,2] L_5=6 operator covariance err = ${formatScientific(part2.fullBoxOperatorCovarianceError)} | covariant Lanczos Delta sigma_0 = ${formatScientific(part2.fullBoxCovariantLanczosDeltaSigma0)} | Delta m_mirror = ${formatScientific(part2.fullBoxCovariantLanczosDeltaMirrorGap)} | max adjoint err = ${formatScientific(part2.maximumAdjointInnerProductError)}`,
  )
  console.log(
    `Flat 5D L_5=6 (beta_UV=8.88) codimension-1 mirror gap lift check: g=0.0 m_nonch = ${formatNumber(part2.ungappedMirrorGapControlG0, 4)} -> g=2.0 m_nonch = ${formatNumber(part2.gappedMirrorGapControlG2, 4)} (${formatNumber(part2.gappedMirrorGapControlG2 / Math.max(1e-12, part2.ungappedMirrorGapControlG0), 1)}x lift)`,
  )
  console.log(
    'Regime                                                                   | beta_UV | 1-u4(0) | 1-u4(L) | 1-u5(0) | 1-u5(L-1) | L4:leak    | L6:leak    | L4/L6 | L6:y_0 | L6:mid | L6:m_gap | L6:chirV | Phase',
  )
  for (const row of part2.rows) {
    console.log(
      `${row.regimeLabel.padEnd(72)} | ${formatNumber(row.betaUvSu2, 2).padStart(7)} | ${formatNumber(row.disorder4DLayer0, 4).padStart(7)} | ${formatNumber(row.disorder4DMirrorLayer, 4).padStart(7)} | ${formatNumber(row.disorder5DRadialFirstStep, 4).padStart(7)} | ${formatNumber(row.disorder5DRadialLastStep, 4).padStart(9)} | ${formatScientific(row.slabL4.mirrorWallLeakageYL5).padStart(10)} | ${formatScientific(row.slabL6.mirrorWallLeakageYL5).padStart(10)} | ${formatNumber(row.leakageDecayRatioL4ToL6, 1).padStart(5)} | ${formatNumber(row.slabL6.chiralWallWeightY0, 4)} | ${formatNumber(row.slabL6.bulkMiddleWeight, 4)} | ${formatNumber(row.slabL6.mirrorModeMassGap, 4).padStart(8)} | ${formatNumber(row.slabL6.overlapChiralityViolation, 4).padStart(8)} | ${row.mirrorFreeChiralPhase ? 'MIRROR-FREE' : 'RESURGENCE'}`,
    )
  }
  console.log(
    `First resurgent beta_UV by regime: 4D_y_indep=${part2.firstResurgentBetaByRegime.four_d_y_independent} | flat_5D=${part2.firstResurgentBetaByRegime.flat_five_d_unwarped} | warped_proper=${part2.firstResurgentBetaByRegime.warped_ads5_proper_metric} | warped_IR_damped=${part2.firstResurgentBetaByRegime.warped_ads5_ir_damped}`,
  )

  // -----------------------------------------------------------------------------------------------
  // PART 3 OUTPUT
  // -----------------------------------------------------------------------------------------------
  const check3 = part3.samplerVerification
  console.log('\n--- PART 3: MIXED FUNDAMENTAL-ADJOINT & SYMANZIK-IMPROVED 5D BULK AUDIT ON CLEAN Q_3^(192) ---')
  console.log(
    `Clean Q_3^(192): V=${part3.q3CellCount}, E=${part3.q3LinkCount}, F_3=${part3.q3RidgeTriangleCount}, F_4=${part3.q3OctahedralSquareCount}, spurious=${part3.q3SpuriousTriangleCount}`,
  )
  console.log(
    `Single-plaquette exact quadrature audit: SU(2) exact=${formatNumber(check3.su2SinglePlaquetteExactFundamental, 5)} vs sampled=${formatNumber(check3.su2SinglePlaquetteSampledFundamental, 5)} (Z=${formatNumber(check3.su2SinglePlaquetteZScore, 2)}) | SU(3) exact=${formatNumber(check3.su3SinglePlaquetteExactFundamental, 5)} vs sampled=${formatNumber(check3.su3SinglePlaquetteSampledFundamental, 5)} (Z=${formatNumber(check3.su3SinglePlaquetteZScore, 2)})`,
  )
  console.log(
    `Mixed F-A gauge invariance on Q_3^(192): SU(2) err=${formatScientific(check3.su2MixedGaugeInvarianceError)} | SU(3) err=${formatScientific(check3.su3MixedGaugeInvarianceError)}`,
  )

  for (const groupLabel of ['SU(2)', 'SU(3)'] as const) {
    const slices = groupLabel === 'SU(2)' ? part3.su2MixedSlices : part3.su3MixedSlices
    console.log(`\n[${groupLabel} Mixed Fundamental-Adjoint on Clean Q_3^(192)]`)
    console.log(
      'beta_A | tilde_bA | wall_bF | cent_bF | beta_eff_c | wall_margin | peak_bF | peak_DeltaP | peak_chi | FirstOrder?',
    )
    for (const slice of slices) {
      console.log(
        `${formatNumber(slice.betaAdjoint, 2).padStart(6)} | ${formatNumber(slice.unnormalizedTraceSquaredBetaAdjoint, 3).padStart(8)} | ${formatNumber(slice.classicalWallBetaFundamental, 3).padStart(7)} | ${formatNumber(slice.criticalCentroidBetaFundamental, 3).padStart(7)} | ${formatNumber(slice.criticalEffectiveContinuumBeta, 3).padStart(10)} | ${formatNumber(slice.distanceAboveClassicalWall, 3).padStart(11)} | ${formatNumber(slice.peakHysteresisBetaFundamental, 2).padStart(7)} | ${formatNumber(slice.peakHysteresisGap, 4).padStart(11)} | ${formatNumber(slice.peakSusceptibility, 4).padStart(8)} | ${slice.firstOrderSignalPresent}`,
      )
      for (const row of slice.rows) {
        console.log(
          `    bF=${formatNumber(row.betaFundamental, 2).padStart(5)} (b_eff=${formatNumber(row.effectiveContinuumBeta, 2).padStart(5)}): P_cold=${formatNumber(row.coldPlaquette, 4)} P_hot=${formatNumber(row.hotPlaquette, 4)} DeltaP=${formatNumber(row.hysteresisGap, 4).padStart(7)} P_adj=${formatNumber(row.coldAdjointPlaquette, 4)}/${formatNumber(row.hotAdjointPlaquette, 4)} chi=${formatNumber(row.coldSusceptibility, 3)}/${formatNumber(row.hotSusceptibility, 3)}`,
        )
      }
    }
  }

  console.log('\n[SU(2) Symanzik-Improved 3-Cycle + 4-Cycle on Clean Q_3^(192)]')
  for (const symSlice of part3.su2SymanzikSlices) {
    console.log(
      `${symSlice.label}: peak at beta_3=${formatNumber(symSlice.peakHysteresisBetaThreeCycle, 2)} | peak DeltaP=${formatNumber(symSlice.peakHysteresisGap, 4)} | peak chi=${formatNumber(symSlice.peakSusceptibility, 4)}`,
    )
    for (const row of symSlice.rows) {
      console.log(
        `    b3=${formatNumber(row.betaThreeCycle, 2)} b4=${formatNumber(row.betaFourCycle, 3)}: P_cold=${formatNumber(row.coldThreeCyclePlaquette, 4)} P_hot=${formatNumber(row.hotThreeCyclePlaquette, 4)} DeltaP=${formatNumber(row.hysteresisGap, 4).padStart(7)} chi=${formatNumber(row.maximumSusceptibility, 3)}`,
      )
    }
  }

  // -----------------------------------------------------------------------------------------------
  // FAIL-CLOSED ASSERTIONS
  // -----------------------------------------------------------------------------------------------
  assertCondition(verify.unreducedSkewSymmetryError < 1e-14, 'Unreduced M_Maj must be skew-symmetric')
  assertCondition(
    verify.unreducedPfaffianSquaredVersusDetLogError < 1e-10 &&
      verify.unreducedPfaffianSquaredVersusDetPhaseError < 1e-10,
    'Unreduced Parlett-Reid Pf(M_Maj)^2 must equal det(M_Maj) to < 1e-10',
  )
  assertCondition(
    verify.unreducedVersusSchurReducedLogError < 1e-10 &&
      verify.unreducedVersusSchurReducedPhaseError < 1e-10,
    'Exact Schur-reduced Pfaffian must match unreduced Parlett-Reid to < 1e-10',
  )
  assertCondition(
    verify.closedFormBilinearVersusFullInverseError < 1e-11,
    'Closed-form 28 Majorana bilinears must match full M_Maj inverse to < 1e-11',
  )
  assertCondition(
    verify.eightSiteL2PfaffianSquaredVersusDetLogError < 1e-10 &&
      verify.eightSiteL2PfaffianSquaredVersusDetPhaseError < 1e-10 &&
      verify.eightSiteL4PfaffianSquaredVersusDetLogError < 1e-10 &&
      verify.eightSiteL4PfaffianSquaredVersusDetPhaseError < 1e-10,
    '8-site D_4 boundary Parlett-Reid Pf^2 must equal det to < 1e-10 at L_5 = 2 and L_5 = 4',
  )

  for (const row of part1.phaseAuditTable) {
    if (!row.u1Enabled) {
      assertCondition(
        row.maximumAbsImaginaryPhaseRadians < 1e-9 && row.strictlyRealPositiveFraction === 1,
        `Expected exact Kramers real positivity for ${row.regimeLabel}, got max|theta|=${row.maximumAbsImaginaryPhaseRadians}`,
      )
    }
  }

  for (const ensemble of part1.rotorEnsembles) {
    assertCondition(
      ensemble.antipodalSymmetrizedTwentyEightBilinearMaximumMagnitude < 1e-12 &&
        ensemble.u1ChargedTwelveBilinearMaximumMagnitude < 1e-12,
      `Expected exact Z_2 antipodal & U(1)-charged bilinear vanishing for ${ensemble.label}`,
    )
  }

  assertCondition(
    part2.maximumAdjointInnerProductError < 1e-13,
    `Expected exact K_pair adjoint consistency < 1e-13, got ${part2.maximumAdjointInnerProductError}`,
  )
  assertCondition(
    part2.seedIndependentDenseLogDetGaugeError < 1e-12 &&
      part2.fullBoxOperatorCovarianceError < 1e-12 &&
      part2.fullBoxCovariantLanczosDeltaSigma0 < 1e-12 &&
      part2.fullBoxCovariantLanczosDeltaMirrorGap < 1e-12,
    `Expected 5D local gauge invariance < 1e-12 across dense det, operator covariance, and Lanczos spectrum`,
  )
  assertCondition(
    part2.gappedMirrorGapControlG2 > 3 * part2.ungappedMirrorGapControlG0 &&
      part2.gappedMirrorGapControlG2 > 0.25,
    `Expected strong codimension-1 mirror gap lift at g = 2.0 vs g = 0.0, got ${part2.ungappedMirrorGapControlG0} -> ${part2.gappedMirrorGapControlG2}`,
  )

  assertCondition(
    part3.q3CellCount === 192 && part3.q3SpuriousTriangleCount === 0,
    'Expected spurious-free 192-cell Q_3^(192)',
  )
  assertCondition(
    check3.su2SinglePlaquetteZScore < 4.5 && check3.su3SinglePlaquetteZScore < 4.5,
    `Expected mixed F-A single-plaquette quadrature Z < 4.5, got SU(2)=${check3.su2SinglePlaquetteZScore}, SU(3)=${check3.su3SinglePlaquetteZScore}`,
  )
  assertCondition(
    check3.su2MixedGaugeInvarianceError < 1e-12 && check3.su3MixedGaugeInvarianceError < 1e-12,
    'Expected exact mixed F-A local gauge invariance < 1e-12',
  )

  console.log('\n====================================================================================================')
  console.log(
    `SUMMARY: ${failureCount === 0 ? 'ALL ASSERTIONS PASSED' : `${failureCount} FAILURES`} | runtime = ${formatNumber(elapsedTotal, 2)} s`,
  )
  console.log('====================================================================================================')
  if (failureCount > 0) process.exitCode = 1
}

main()
