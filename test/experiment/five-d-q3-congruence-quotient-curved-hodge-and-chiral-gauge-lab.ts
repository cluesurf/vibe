import {
  ORTHOPLEX_CELL_STEP_ADS,
  PHYSICAL_UNIFICATION_G5_SQUARED,
  runFiveDQ3CurvedHodgeAndChiralGaugeLab,
} from '../../code/physics/five-d-q3-congruence-quotient-curved-hodge-and-chiral-gauge-lab'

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
  const startTimeMilliseconds = Date.now()
  const report = runFiveDQ3CurvedHodgeAndChiralGaugeLab()
  const elapsedSeconds = (Date.now() - startTimeMilliseconds) / 1000

  console.log('====================================================================================================')
  console.log('5D {3, 3, 3, 4, 3} CLOSED QUOTIENT TOWER, CURVED AdS_5 TWO-FORM HODGE STAR, AND CHIRAL GAUGE SLAB')
  console.log('====================================================================================================')
  console.log(
    `Coxeter W(B_5) order = ${report.coxeterWeylB5Order} | d_cell = ${formatNumber(ORTHOPLEX_CELL_STEP_ADS, 6)} L_AdS | g_5^2 = ${formatNumber(PHYSICAL_UNIFICATION_G5_SQUARED, 6)} L_AdS`,
  )
  console.log(
    `V_4 mod-2 cohomology: dim H^1(V_4, Z_2) [triangles] = ${report.v4H1Mod2Dimension} | [triangles + squares] = ${report.v4H1Mod2DimensionIncludingSquares} | full-killer cocycles = ${report.v4FullKillerCocycleCount} (masks ${report.selectedFullKillerMasks[0]}, ${report.selectedFullKillerMasks[1]})`,
  )

  console.log('\n--- PART 1A: CLOSED {3, 3, 3, 4, 3} CONGRUENCE QUOTIENT TOWER & LINEAR b_1 SCALING ---')
  console.log(
    'Quotient                                  |   V |    E |    F_3 |    F_4 | Spurious | NonRidgeGirth | Diam | 3-Col | b_1^(3) | b_1^(4) | Excess | Excess/V',
  )
  for (const quotient of report.quotientTowerReports) {
    console.log(
      `${quotient.label.padEnd(41)} | ${String(quotient.cellCount).padStart(3)} | ${String(quotient.linkCount).padStart(4)} | ${String(quotient.ridgeTriangleCount).padStart(6)} | ${String(quotient.octahedralSquareCount).padStart(6)} | ${String(quotient.spuriousNonRidgeTriangleCount).padStart(8)} | ${String(quotient.shortestNonRidgeCycleLength).padStart(13)} | ${String(quotient.dualGraphDiameter).padStart(4)} | ${String(quotient.globalThreeColorable).padStart(5)} | ${String(quotient.threeCycleCohomology.firstBettiNumber).padStart(7)} | ${String(quotient.fourCycleCohomology.firstBettiNumber).padStart(7)} | ${String(quotient.extensiveOddCycleModeExcess).padStart(6)} | ${formatNumber(quotient.excessModesPerCell, 4)}`,
    )
  }

  console.log('\n--- PART 1B: GAUGE ENGINE AUDIT & DETERMINISTIC 5-PLAQUETTE MEAN-FIELD DIAGNOSTICS ---')
  const verification = report.gaugeEngineVerification
  console.log(
    `Bit-reproducible = ${verification.bitReproducible} | SU(2) Bessel max Z = ${formatNumber(verification.su2HeatbathBesselMaximumZScore, 2)} | SU(2) gauge err = ${formatScientific(verification.su2GaugeInvarianceError)} | SU(2) OR drift = ${formatScientific(verification.su2OverRelaxationDrift)}`,
  )
  console.log(
    `SU(3) unitarity err = ${formatScientific(verification.su3UnitarityMaximumError)} | det err = ${formatScientific(verification.su3DeterminantMaximumError)} | gauge err = ${formatScientific(verification.su3GaugeInvarianceError)} | OR drift = ${formatScientific(verification.su3OverRelaxationDrift)}`,
  )
  console.log(
    `Weak-coupling equipartition ratios on Q_2: SU(2) = ${formatNumber(verification.su2EquipartitionRatioQ2, 4)} | SU(3) = ${formatNumber(verification.su3EquipartitionRatioQ2, 4)}`,
  )
  const meanField = report.meanFieldDiagnostics
  console.log(
    `Exact deterministic z = ${meanField.linkPlaquetteCoordinationZ3} triangular mean-field: SU(2) beta_c^MF = ${formatNumber(meanField.su2MeanFieldCriticalBeta, 2)} (jump ${formatNumber(meanField.su2MeanFieldJumpAmplitude, 3)}) | SU(3) beta_c^MF = ${formatNumber(meanField.su3MeanFieldCriticalBeta, 2)} (jump ${formatNumber(meanField.su3MeanFieldJumpAmplitude, 3)})`,
  )

  console.log('\n--- PART 1C: FINITE-VOLUME SCALING OF 5D BULK TRANSITION (SU(2) & SU(3)) ---')
  for (const summary of [...report.su2FiniteVolumeTower, ...report.su3FiniteVolumeTower, report.su3Q3Confirmation384]) {
    console.log(
      `\n[${summary.gaugeGroup}] ${summary.label} (V=${summary.cellCount}, E=${summary.linkCount}, F_3=${summary.plaquetteCount}) | centroid beta_c=${formatNumber(summary.hysteresisCentroidBeta, 3)} | peak hyst at beta=${formatNumber(summary.peakHysteresisBeta, 2)} (DeltaP=${formatNumber(summary.peakHysteresisGap, 4)}) | peak chi at beta=${formatNumber(summary.peakSusceptibilityBeta, 2)} (chi=${formatNumber(summary.peakSusceptibilityValue, 4)})`,
    )
    console.log('  beta  | P_cold |  P_hot |  DeltaP | chi_cold |  chi_hot | P_weak_target')
    for (const row of summary.rows) {
      console.log(
        `  ${formatNumber(row.beta, 2).padStart(5)} | ${formatNumber(row.coldPlaquette, 4)} | ${formatNumber(row.hotPlaquette, 4)} | ${formatNumber(row.hysteresisGap, 4).padStart(7)} | ${formatNumber(row.coldSusceptibility, 4).padStart(8)} | ${formatNumber(row.hotSusceptibility, 4).padStart(8)} | ${formatNumber(row.weakCouplingEquipartitionTarget, 4)}`,
      )
    }
  }

  console.log('\n--- PART 2: EXACT CURVED-GEODESIC AdS_5 RIEMANNIAN 2-FORM HODGE STAR CALIBRATION ---')
  const hodge = report.curvedHodgeCalibration
  console.log(
    `Vol_5(beta_5): exact (7/12) zeta(3) = ${formatNumber(hodge.idealOrthoplexVolume5ExactFormula, 7)} | quadrature = ${formatNumber(hodge.idealOrthoplexVolume5Quadrature, 7)} | rel err = ${formatScientific(hodge.idealOrthoplexVolume5RelativeError)}`,
  )
  console.log(
    `Maxwell ODE residuals: z=0.2 -> ${formatScientific(hodge.maxwellEquationResidualAtZ02)} | z=0.5 -> ${formatScientific(hodge.maxwellEquationResidualAtZ05)} | z=0.8 -> ${formatScientific(hodge.maxwellEquationResidualAtZ08)}`,
  )
  console.log(
    `Klein 2-form G_{IJ}: analytic radial = ${formatNumber(hodge.kleinTwoFormInnerProductExactAnalyticRadial, 7)} | direct quad = ${formatNumber(hodge.kleinTwoFormInnerProductDirectQuadrature, 7)} | rel err = ${formatScientific(hodge.kleinTwoFormInnerProductRelativeError)}`,
  )
  console.log(
    `Klein 10x10 W(B_5) isotropy: max diagonal dev = ${formatScientific(hodge.kleinTenByTenDiagonalIsotropyMaximumDeviation)} | max off-diagonal = ${formatScientific(hodge.kleinTenByTenOffDiagonalMaximumMagnitude)}`,
  )
  console.log(
    `Areas: A_3^{hyp} = ${formatNumber(hodge.triangleHyperbolicArea, 6)} | A_3^{tan} = ${formatNumber(hodge.triangleGeodesicTangentArea, 6)} | A_3^{chord} (mismatched) = ${formatNumber(hodge.triangleMismatchedEuclideanChordArea, 6)} | Vol_3(ridge) = ${formatNumber(hodge.primalIdealRidgeVolume3, 6)}`,
  )
  console.log(
    'Scheme                                                                         | Cons | Core |    I_5 |   Phi_3 |  star_2 | beta_SU3 | beta_SU2 | Shift%',
  )
  for (const scheme of hodge.schemes) {
    console.log(
      `${scheme.label.padEnd(78)} | ${String(scheme.consistentCurvedPairing ? 'yes' : 'no').padStart(4)} | ${String(scheme.nearHarmonicCoreScheme ? 'yes' : 'no').padStart(4)} | ${formatNumber(scheme.continuumTwoFormNormIntegral, 4).padStart(6)} | ${formatNumber(scheme.discreteTriangleFlux, 5)} | ${formatNumber(scheme.hodgeStarAdSUnits, 5)} | ${formatNumber(scheme.su3PhysicalBetaAdSUnits, 4).padStart(8)} | ${formatNumber(scheme.su2PhysicalBetaAdSUnits, 4).padStart(8)} | ${formatNumber(scheme.relativeShiftFromOnShellMaxwellPercent, 2).padStart(6)}`,
    )
  }
  console.log(
    `Converged exact on-shell Maxwell SU(3) beta_phys = ${formatNumber(hodge.convergedPhysicalSu3BetaExact, 4)} (origin shift c_0 -> m_3 = ${formatNumber(hodge.onShellMaxwellOriginShiftPercent, 2)}%)`,
  )
  console.log(
    `Core near-harmonic 4-scheme band = [${formatNumber(hodge.coreFourSchemeSu3BetaRange[0], 4)}, ${formatNumber(hodge.coreFourSchemeSu3BetaRange[1], 4)}] (+/-${formatNumber(hodge.coreFourSchemeHalfUncertaintyPercent, 2)}%) | Consistent 6-scheme band = [${formatNumber(hodge.allConsistentSixSchemeSu3BetaRange[0], 4)}, ${formatNumber(hodge.allConsistentSixSchemeSu3BetaRange[1], 4)}] (+/-${formatNumber(hodge.allConsistentSixSchemeHalfUncertaintyPercent, 2)}%)`,
  )
  console.log(
    `Q_3^(192) SU(3) beta_c = ${formatNumber(hodge.referenceQ3Su3CriticalBeta, 2)} -> Coulomb safety margin = +${formatNumber(hodge.exactCoulombSafetyMarginPercent, 2)}% (critical g_5^2 = ${formatNumber(hodge.exactCriticalG5SquaredOnQ3, 4)} vs physical ${formatNumber(PHYSICAL_UNIFICATION_G5_SQUARED, 4)})`,
  )

  console.log('\n--- PART 3: COUPLED DYNAMICAL 4D SU(2)_L x U(1) + CHIRAL 16_L 5D ORBIFOLD SLAB + Spin(7) ---')
  const chiral = report.chiralOrbifoldSpin7Report
  console.log(
    `Cl(0,7) Spin(7) algebra audit: antisym = ${formatScientific(chiral.spin7AlgebraAudit.maximumAntisymmetryError)} | Clifford = ${formatScientific(chiral.spin7AlgebraAudit.maximumCliffordRelationError)} | S^6 orth = ${formatScientific(chiral.spin7AlgebraAudit.s6RotorOrthogonalityError)} | SU(2)_L inv = ${formatScientific(chiral.spin7AlgebraAudit.su2GaugeInvarianceError)} | U(1) S^3 neutral = ${formatScientific(chiral.spin7AlgebraAudit.u1NeutralOffDiagonalSubsetError)} | S^3 orth = ${formatScientific(chiral.spin7AlgebraAudit.s3SubsetOrthogonalityError)}`,
  )
  console.log(
    `Free controls (L_5=6, M_5=${chiral.domainWallMassM5}, g_Spin7=${chiral.mirrorGappingCouplingSpin7}):`,
  )
  console.log(
    `  Ungapped (g=0)               : sigma_0 = ${formatScientific(chiral.ungappedControlFreeL6.chiralLowestSingularValue)} | m_mirror = ${formatScientific(chiral.ungappedControlFreeL6.mirrorModeMassGap)} | leak(L_5) = ${formatScientific(chiral.ungappedControlFreeL6.mirrorWallLeakageYL5)}`,
  )
  console.log(
    `  Chiral P_R-only Spin(7)      : sigma_0 = ${formatScientific(chiral.gappedSpin7FreeL6.chiralLowestSingularValue)} | m_mirror = ${formatNumber(chiral.gappedSpin7FreeL6.mirrorModeMassGap, 4)} (${formatNumber(chiral.mirrorGapLiftFactorAtFree, 0)}x lift) | leak(L_5) = ${formatScientific(chiral.gappedSpin7FreeL6.mirrorWallLeakageYL5)} | chirV = ${formatScientific(chiral.gappedSpin7FreeL6.overlapChiralityViolation)}`,
  )
  console.log(
    `  Whole-slice GSP trap control : m_mirror = ${formatNumber(chiral.wholeSliceGoltermanShamirPletcherControlL6.mirrorModeMassGap, 4)} | chiral residual inflation = ${formatNumber(chiral.wholeSliceGoltermanShamirPletcherControlL6.chiralResidualRatioVersusChiralOnly, 1)}x`,
  )
  console.log(
    '\n  beta  | 1-u_p(SU2) | 1-u_p(U1) | gap_H4W | L4:leak(L5) | L6:leak(L5) | L8:leak(L5) | L4/L8 | L8:sigma_0 | dSig(6->8) | L8:y_0 | L8:m_mir | L8:chirV | L8:d_GW  | Phase',
  )
  for (const row of chiral.disorderSweep) {
    console.log(
      `  ${row.betaSu2Label.padStart(5)} | ${formatNumber(row.plaquetteDisorderSu2, 4).padStart(10)} | ${formatNumber(row.plaquetteDisorderU1, 4).padStart(9)} | ${formatNumber(row.fourDimensionalWilsonMobilityGap, 4).padStart(7)} | ${formatScientific(row.slabL4.mirrorWallLeakageYL5).padStart(11)} | ${formatScientific(row.slabL6.mirrorWallLeakageYL5).padStart(11)} | ${formatScientific(row.slabL8.mirrorWallLeakageYL5).padStart(11)} | ${formatNumber(row.leakageDecayRatioL4ToL8, 1).padStart(5)} | ${formatScientific(row.slabL8.chiralLowestSingularValue).padStart(10)} | ${formatScientific(row.chiralMassShiftL6ToL8).padStart(10)} | ${formatNumber(row.slabL8.chiralWallWeightY0, 4)} | ${formatNumber(row.slabL8.mirrorModeMassGap, 4).padStart(8)} | ${formatNumber(row.slabL8.overlapChiralityViolation, 4).padStart(8)} | ${formatScientific(row.slabL8.finiteL5ShamirOverlapResidual).padStart(8)} | ${row.mirrorFreeChiralPhase ? 'MIRROR-FREE' : 'RESURGENCE'}`,
    )
  }
  console.log(
    `Mirror resurgence threshold band in SU(2) plaquette disorder (1 - u_p): [${formatNumber(chiral.mirrorResurgenceCriticalDisorderSu2Band[0], 4)}, ${formatNumber(chiral.mirrorResurgenceCriticalDisorderSu2Band[1], 4)}] (first resurgence at 1 - u_p = ${formatNumber(chiral.mirrorResurgenceFirstViolatingDisorderSu2, 4)})`,
  )
  console.log(
    `Throat 1 benchmark (beta = 8.88, 1 - u_p = ${formatNumber(chiral.throat1BenchmarkRow.plaquetteDisorderSu2, 4)}): phase = ${chiral.throat1BenchmarkRow.mirrorFreeChiralPhase ? 'MIRROR-FREE' : 'RESURGENCE'} | L8 m_mirror = ${formatNumber(chiral.throat1BenchmarkRow.slabL8.mirrorModeMassGap, 4)} | L8 leak = ${formatScientific(chiral.throat1BenchmarkRow.slabL8.mirrorWallLeakageYL5)} | L4->L8 decay = ${formatNumber(chiral.throat1BenchmarkRow.leakageDecayRatioL4ToL8, 1)}x`,
  )

  // =================================================================================================
  // FAIL-CLOSED ASSERTIONS
  // =================================================================================================

  // Part 1 assertions
  assertCondition(report.coxeterWeylB5Order === 3840, `Expected W(B_5) order 3840, got ${report.coxeterWeylB5Order}`)
  assertCondition(report.v4H1Mod2Dimension === 16, `Expected dim H^1(V_4, Z_2) = 16, got ${report.v4H1Mod2Dimension}`)
  assertCondition(
    report.v4H1Mod2DimensionIncludingSquares === 16,
    `Expected dim H^1(V_4, Z_2) with squares = 16, got ${report.v4H1Mod2DimensionIncludingSquares}`,
  )
  assertCondition(
    report.v4FullKillerCocycleCount === 16,
    `Expected 16 full-killer cocycles on V_4, got ${report.v4FullKillerCocycleCount}`,
  )

  const expectedCells = [48, 96, 192, 384]
  const expectedBetti3 = [0, 16, 20, 24]
  const expectedBetti4 = [46, 142, 250, 454]
  for (let index = 0; index < report.quotientTowerReports.length; index += 1) {
    const quotient = report.quotientTowerReports[index]!
    const targetCells = expectedCells[index]!
    assertCondition(quotient.cellCount === targetCells, `${quotient.label}: expected ${targetCells} cells`)
    assertCondition(
      quotient.minimumVertexDegree === 32 && quotient.maximumVertexDegree === 32,
      `${quotient.label}: expected exact 32-regularity`,
    )
    assertCondition(quotient.selfLoopCount === 0, `${quotient.label}: expected 0 self-loops`)
    assertCondition(
      quotient.ridgeTriangleCount === quotient.expectedRidgeTriangleCount && quotient.degenerateTriangleCount === 0,
      `${quotient.label}: expected exact 80V/3 ridge triangles with 0 degeneracies`,
    )
    assertCondition(
      quotient.octahedralSquareCount === quotient.expectedOctahedralSquareCount && quotient.degenerateSquareCount === 0,
      `${quotient.label}: expected exact 40V octahedral squares with 0 degeneracies`,
    )
    assertCondition(
      quotient.globalThreeColorable && quotient.improperColorEdgeCount === 0,
      `${quotient.label}: expected exact global S_3 3-coloring`,
    )
    assertCondition(
      quotient.strictlyTwoColoredSquareCount === quotient.octahedralSquareCount,
      `${quotient.label}: expected 100% 2-colored octahedral squares`,
    )
    assertCondition(
      quotient.threeCycleCohomology.firstBettiNumber === expectedBetti3[index],
      `${quotient.label}: expected b_1^(3) = ${expectedBetti3[index]}, got ${quotient.threeCycleCohomology.firstBettiNumber}`,
    )
    assertCondition(
      quotient.fourCycleCohomology.firstBettiNumber === expectedBetti4[index],
      `${quotient.label}: expected b_1^(4) = ${expectedBetti4[index]}, got ${quotient.fourCycleCohomology.firstBettiNumber}`,
    )
    assertCondition(
      quotient.exceedsUniversalLowerBoundVMinus2,
      `${quotient.label}: expected extensive excess b_1^(4) - b_1^(3) >= V - 2`,
    )
    if (targetCells >= 192) {
      assertCondition(
        quotient.spuriousNonRidgeTriangleCount === 0 && quotient.shortestNonRidgeCycleLength === 4,
        `${quotient.label}: expected 0 spurious triangles and shortest non-ridge cycle 4`,
      )
    }
  }

  assertCondition(verification.bitReproducible, 'Expected bit-exact SplitMix64 reproducibility')
  assertCondition(verification.su2HeatbathBesselMaximumZScore < 4.5, 'Expected SU(2) heatbath Bessel Z < 4.5')
  assertCondition(verification.su2GaugeInvarianceError < 1e-11, 'Expected SU(2) gauge invariance < 1e-11')
  assertCondition(verification.su2OverRelaxationDrift < 1e-11, 'Expected SU(2) over-relaxation drift < 1e-11')
  assertCondition(verification.su3UnitarityMaximumError < 1e-12, 'Expected SU(3) unitarity error < 1e-12')
  assertCondition(verification.su3DeterminantMaximumError < 1e-12, 'Expected SU(3) determinant error < 1e-12')
  assertCondition(verification.su3GaugeInvarianceError < 1e-11, 'Expected SU(3) gauge invariance < 1e-11')
  assertCondition(verification.su3OverRelaxationDrift < 1e-11, 'Expected SU(3) over-relaxation drift < 1e-11')
  assertCondition(
    verification.su2EquipartitionRatioQ2 > 0.92 && verification.su2EquipartitionRatioQ2 < 1.08,
    `Expected SU(2) equipartition ratio near 1, got ${verification.su2EquipartitionRatioQ2}`,
  )
  assertCondition(
    verification.su3EquipartitionRatioQ2 > 0.92 && verification.su3EquipartitionRatioQ2 < 1.08,
    `Expected SU(3) equipartition ratio near 1, got ${verification.su3EquipartitionRatioQ2}`,
  )

  for (const su2Summary of report.su2FiniteVolumeTower) {
    assertCondition(
      su2Summary.peakHysteresisGap > 0.04 &&
        su2Summary.hysteresisCentroidBeta >= 2.75 &&
        su2Summary.hysteresisCentroidBeta <= 3.35,
      `${su2Summary.label} SU(2): expected first-order hysteresis (DeltaP > 0.04) with centroid beta_c in [2.75, 3.35], got DeltaP=${su2Summary.peakHysteresisGap}, centroid=${su2Summary.hysteresisCentroidBeta}`,
    )
  }
  for (const su3Summary of report.su3FiniteVolumeTower) {
    assertCondition(
      su3Summary.peakHysteresisGap > 0.06 &&
        su3Summary.hysteresisCentroidBeta >= 7.15 &&
        su3Summary.hysteresisCentroidBeta <= 7.85,
      `${su3Summary.label} SU(3): expected first-order hysteresis (DeltaP > 0.06) with centroid beta_c in [7.15, 7.85], got DeltaP=${su3Summary.peakHysteresisGap}, centroid=${su3Summary.hysteresisCentroidBeta}`,
    )
  }
  const q3ConfirmationAtPhysical = report.su3Q3Confirmation384.rows.find((row) => Math.abs(row.beta - 8.88) < 1e-6)!
  const q3ConfirmationAtCritical = report.su3Q3Confirmation384.rows.find((row) => Math.abs(row.beta - 7.4) < 1e-6)!
  assertCondition(
    q3ConfirmationAtCritical.hysteresisGap > 0.06 &&
      Math.abs(q3ConfirmationAtPhysical.hysteresisGap) < 0.025 &&
      q3ConfirmationAtPhysical.hotPlaquette > 0.695,
    `Expected Q_3^(384) SU(3) to exhibit clear bulk hysteresis at beta=7.40 (DeltaP=${q3ConfirmationAtCritical.hysteresisGap}) and clean Coulomb ordering at beta=8.88 (DeltaP=${q3ConfirmationAtPhysical.hysteresisGap}, P_hot=${q3ConfirmationAtPhysical.hotPlaquette})`,
  )

  // Part 2 assertions
  assertCondition(
    hodge.idealOrthoplexVolume5RelativeError < 1e-5,
    `Expected Vol_5 quadrature error < 1e-5, got ${hodge.idealOrthoplexVolume5RelativeError}`,
  )
  assertCondition(
    hodge.maxwellEquationResidualAtZ02 < 1e-12 &&
      hodge.maxwellEquationResidualAtZ05 < 1e-12 &&
      hodge.maxwellEquationResidualAtZ08 < 1e-10,
    'Expected exact curved AdS_5 Maxwell differential equation residuals < 1e-10',
  )
  assertCondition(
    hodge.kleinTwoFormInnerProductRelativeError < 1e-5,
    'Expected Klein 2-form analytic radial vs direct quadrature agreement < 1e-5',
  )
  assertCondition(
    hodge.kleinTenByTenDiagonalIsotropyMaximumDeviation < 1e-13 &&
      hodge.kleinTenByTenOffDiagonalMaximumMagnitude < 1e-14,
    'Expected exact W(B_5) isotropy of 10x10 curved Klein 2-form inner product',
  )
  assertCondition(
    hodge.onShellMaxwellOriginShiftPercent < 1.0,
    `Expected c_0 -> m_3 Maxwell origin shift < 1%, got ${hodge.onShellMaxwellOriginShiftPercent}%`,
  )
  assertCondition(
    hodge.coreFourSchemeHalfUncertaintyPercent < 2.5,
    `Expected core near-harmonic uncertainty < 2.5%, got ${hodge.coreFourSchemeHalfUncertaintyPercent}%`,
  )
  assertCondition(
    hodge.convergedPhysicalSu3BetaExact > hodge.referenceQ3Su3CriticalBeta &&
      hodge.exactCoulombSafetyMarginPercent > 12,
    `Expected converged physical beta_SU3 safely above Q_3 beta_c (> 12%), got +${hodge.exactCoulombSafetyMarginPercent}%`,
  )

  // Part 3 assertions
  assertCondition(
    chiral.spin7AlgebraAudit.maximumAntisymmetryError < 1e-14 &&
      chiral.spin7AlgebraAudit.maximumCliffordRelationError < 1e-14 &&
      chiral.spin7AlgebraAudit.s6RotorOrthogonalityError < 1e-14 &&
      chiral.spin7AlgebraAudit.su2GaugeInvarianceError < 1e-14 &&
      chiral.spin7AlgebraAudit.u1NeutralOffDiagonalSubsetError < 1e-14 &&
      chiral.spin7AlgebraAudit.s3SubsetOrthogonalityError < 1e-14,
    'Expected exact Cl(0, 7) Spin(7) algebra and SU(2)_L x U(1) invariance to machine precision',
  )
  assertCondition(
    chiral.mirrorGapLiftFactorAtFree > 5000,
    `Expected > 5000x Spin(7) mirror mass gap lift at free limit, got ${chiral.mirrorGapLiftFactorAtFree}`,
  )
  assertCondition(
    chiral.wholeSliceGoltermanShamirPletcherControlL6.mirrorModeMassGap <
      chiral.gappedSpin7FreeL6.mirrorModeMassGap * 0.6 &&
      chiral.wholeSliceGoltermanShamirPletcherControlL6.chiralResidualRatioVersusChiralOnly > 4,
    'Expected whole-slice Golterman-Shamir-Pletcher trap control to degrade mirror gap (> 40%) and inflate chiral residual (> 4x)',
  )
  assertCondition(
    chiral.throat1BenchmarkRow.mirrorFreeChiralPhase &&
      chiral.throat1BenchmarkRow.leakageDecayRatioL4ToL8 > 50 &&
      chiral.throat1BenchmarkRow.chiralMassShiftL6ToL8 < 1e-4,
    'Expected Throat 1 (beta = 8.88) to stay cleanly mirror-free with > 50x L_4->L_8 leakage decay and < 1e-4 chiral-mirror mass shift',
  )
  assertCondition(
    chiral.mirrorResurgenceFirstViolatingDisorderSu2 >
      chiral.throat1BenchmarkRow.plaquetteDisorderSu2 &&
      chiral.mirrorResurgenceFirstViolatingDisorderSu2 < 0.5,
    'Expected finite critical gauge disorder threshold triggering genuine mirror resurgence above Throat 1',
  )

  console.log('\n====================================================================================================')
  console.log(
    `SUMMARY: ${failureCount === 0 ? 'ALL ASSERTIONS PASSED' : `${failureCount} FAILURES`} | runtime = ${formatNumber(elapsedSeconds, 2)} s`,
  )
  console.log('====================================================================================================')

  if (failureCount > 0) {
    process.exitCode = 1
  }
}

main()
