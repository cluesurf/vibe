// =================================================================================================
// EXECUTABLE LABORATORY RUNNER: FIVE-DIMENSIONAL HYPERBOLIC {3, 3, 3, 4, 3} DISCRETE HODGE-STAR
// CALIBRATION, OCTAHEDRAL 4-CYCLE PLAQUETTE ACTION, DEEP NEGATIVE-ADJOINT SU(2) PHASE DIAGRAM,
// AND FOLIATION-FREE O^+(3, 1; Z) COVARIANT 1-LOOP SELF-ENERGY VERSUS FIXED-CLOCK O_h x Z_t
// =================================================================================================
//
// Run directly with zero external dependencies:
//   npx tsx --no-warnings=ExperimentalWarning test/experiment/five-d-octahedral-plaquette-q3-mc-and-causal-poset-lorentz-lab.ts
// =================================================================================================

import {
  CRAB_NEBULA_SYNCHROTRON_BOUND,
  PHYSICAL_UNIFICATION_G5_SQUARED,
  REFERENCE_SU3_V4_THREE_CYCLE_CRITICAL_BETA,
  runFiveDOctahedralAndCausalLorentzLab,
  type FundamentalAdjointSlice,
  type OneLoopSpeedSplittingChannel,
  type PlaquetteHysteresisRow,
} from '../../code/physics/five-d-octahedral-plaquette-q3-mc-and-causal-poset-lorentz-lab'

function assertInvariant(condition: boolean, message: string): asserts condition {
  if (!condition) {
    throw new Error(`FAIL: ${message}`)
  }
}

function padLeft(text: string, width: number): string {
  return text.length >= width ? text : ' '.repeat(width - text.length) + text
}

function padRight(text: string, width: number): string {
  return text.length >= width ? text : text + ' '.repeat(width - text.length)
}

function printHysteresisTable(title: string, rows: readonly PlaquetteHysteresisRow[]): void {
  console.log(`\n  --- ${title} ---`)
  for (const row of rows) {
    const creutzCold = row.coldCreutzRatio !== null ? row.coldCreutzRatio.toFixed(3) : 'noise'
    const creutzHot = row.hotCreutzRatio !== null ? row.hotCreutzRatio.toFixed(3) : 'noise'
    console.log(
      `    beta=${padLeft(row.betaKindZero.toFixed(2), 5)}` +
        ` | P cold/hot=${row.coldPlaquette.toFixed(4)}/${row.hotPlaquette.toFixed(4)}` +
        ` (DeltaP=${(row.hysteresisGap >= 0 ? '+' : '') + row.hysteresisGap.toFixed(4)})` +
        ` | chi_P=${row.coldSusceptibility.toFixed(2)}/${row.hotSusceptibility.toFixed(2)}` +
        ` | chi_horo=${creutzCold}/${creutzHot}`,
    )
  }
}

function printFundamentalAdjointTable(
  title: string,
  slices: readonly FundamentalAdjointSlice[],
): void {
  console.log(`\n  --- ${title} ---`)
  for (const slice of slices) {
    console.log(
      `    beta_A=${padLeft(slice.betaAdjoint.toFixed(1), 5)}` +
        ` | peak DeltaP=${(slice.peakHysteresisGap >= 0 ? '+' : '') + slice.peakHysteresisGap.toFixed(4)}` +
        ` @ beta_F=${slice.peakBetaFundamental.toFixed(2)} (beta_eff=${slice.peakEffectiveContinuumBeta.toFixed(2)})` +
        ` | peak chi_P=${slice.peakSusceptibility.toFixed(2)}`,
    )
    for (const row of slice.rows) {
      const creutzCold = row.coldCreutzRatio !== null ? row.coldCreutzRatio.toFixed(3) : 'noise'
      const creutzHot = row.hotCreutzRatio !== null ? row.hotCreutzRatio.toFixed(3) : 'noise'
      console.log(
        `      bF=${padLeft(row.betaFundamental.toFixed(2), 5)}` +
          ` (beff=${padLeft(row.effectiveContinuumBeta.toFixed(2), 5)})` +
          ` | P=${row.coldPlaquette.toFixed(4)}/${row.hotPlaquette.toFixed(4)}` +
          ` (${(row.hysteresisGap >= 0 ? '+' : '') + row.hysteresisGap.toFixed(4)})` +
          ` | P_A=${row.coldAdjointPlaquette.toFixed(3)}/${row.hotAdjointPlaquette.toFixed(3)}` +
          ` | chi_P=${row.coldSusceptibility.toFixed(2)}/${row.hotSusceptibility.toFixed(2)}` +
          ` | W1/W2/W4=${row.coldWilsonOne.toFixed(3)}/${row.coldWilsonTwo.toFixed(3)}/${row.coldWilsonFour.toFixed(3)}` +
          ` | chi_W=${creutzCold}/${creutzHot}`,
      )
    }
  }
}

function printSpeedChannel(channel: OneLoopSpeedSplittingChannel): void {
  const excessText =
    channel.excessOverCrabBoundOrdersOfMagnitude !== null
      ? `+${channel.excessOverCrabBoundOrdersOfMagnitude.toFixed(2)} dex`
      : 'exact zero (< 1e-14)'
  console.log(`  ${channel.label} [${channel.regulatorSymmetry}]:`)
  console.log(
    `    electron delta_c=${channel.electronDeltaSpeed.toExponential(3)}` +
      `, photon delta_c=${channel.photonDeltaSpeed.toExponential(3)}` +
      ` | |c_e - c_gamma|=${channel.electronPhotonSpeedSplittingAbsolute.toExponential(3)}` +
      ` | after IR RG=${channel.afterChadhaNielsenIrRgSplitting.toExponential(3)} (${excessText})`,
  )
}

function main(): void {
  const startedMilliseconds = performance.now()
  const report = runFiveDOctahedralAndCausalLorentzLab()
  const elapsedSeconds = (performance.now() - startedMilliseconds) / 1000

  // ===============================================================================================
  // 1. FAIL-CLOSED ASSERTIONS: ENGINE, EXACT HYPERBOLIC DEC HODGE STAR, & 4-CYCLE COMBINATORICS
  // ===============================================================================================
  const audit = report.engineAudit
  assertInvariant(audit.bitReproducible, 'Deterministic SplitMix32/xoshiro128++ bit identity failed')
  assertInvariant(
    audit.maximumBesselZScore < 4.5,
    `SU(2) heatbath Bessel I_2/I_1 check failed: max|Z|=${audit.maximumBesselZScore.toFixed(2)}`,
  )
  assertInvariant(
    audit.fundamentalAdjointCheckAtMinusOnePointSix.zScore < 4.5 &&
      audit.fundamentalAdjointCheckAtMinusTwoPointFour.zScore < 4.5,
    `Deep negative-adjoint 1-plaquette Gauss-Legendre verification failed: Z(-1.6)=${audit.fundamentalAdjointCheckAtMinusOnePointSix.zScore.toFixed(2)}, Z(-2.4)=${audit.fundamentalAdjointCheckAtMinusTwoPointFour.zScore.toFixed(2)}`,
  )
  assertInvariant(
    audit.threeCycleGaugeInvarianceActionError < 1e-10 &&
      audit.fourCycleGaugeInvarianceActionError < 1e-10 &&
      audit.threeCycleOverRelaxationActionDrift < 1e-10 &&
      audit.fourCycleOverRelaxationActionDrift < 1e-10,
    `SU(2) gauge invariance or over-relaxation failed across 3-cycle/4-cycle complexes`,
  )
  assertInvariant(
    Math.abs(audit.threeCycleEquipartitionRatio - 1) < 0.05 &&
      Math.abs(audit.fourCycleEquipartitionRatio - 1) < 0.05,
    `Weak-coupling equipartition failed: 3-cycle=${audit.threeCycleEquipartitionRatio.toFixed(4)}, 4-cycle=${audit.fourCycleEquipartitionRatio.toFixed(4)}`,
  )

  const calibration = report.hodgeStarCalibration
  assertInvariant(
    calibration.coshCellCenterDistanceError < 1e-14 &&
      Math.abs(calibration.triangleInteriorCosineExact - 0.6) < 1e-15 &&
      Math.abs(calibration.octahedralSquareInteriorCosineExact - 0.2) < 1e-15 &&
      calibration.idealOrthoplexVolume5RelativeError < 1e-7 &&
      calibration.wb5PlaneIsotropyMaximumDeviation < 1e-14 &&
      calibration.continuumActionProbeRelativeErrorTriangle < 1e-8 &&
      calibration.continuumActionProbeRelativeErrorSquare < 1e-8,
    `Exact hyperbolic {3,3,3,4,3} DEC Hodge-star calibration checks failed: volErr=${calibration.idealOrthoplexVolume5RelativeError.toExponential(2)}, isoErr=${calibration.wb5PlaneIsotropyMaximumDeviation.toExponential(2)}`,
  )
  assertInvariant(
    calibration.su3PhysicalBetaThreeCycleAdSUnits > REFERENCE_SU3_V4_THREE_CYCLE_CRITICAL_BETA &&
      calibration.su3CriticalG5SquaredThreeCycleV4 > PHYSICAL_UNIFICATION_G5_SQUARED,
    `Expected volume-matched 3-cycle Hodge star to place g_5^2=1.39224 on the Coulomb side of SU(3) V_4 transition`,
  )

  // Exact zero-degeneracy 3-cycle and octahedral 4-cycle combinatorics on closed Q_2 (48) and V_4 (96)
  const q2 = report.q2ActionComparison
  const v4 = report.v4ActionComparison
  assertInvariant(
    q2.cellCount === 48 &&
      q2.linkCount === 768 &&
      q2.threeCycleCount === 1280 &&
      q2.fourCycleCount === 1920 &&
      q2.degenerateFourCycleCount === 0 &&
      Math.abs(q2.threeCyclePlaquettesPerLink - 5) < 1e-12 &&
      Math.abs(q2.fourCyclePlaquettesPerLink - 10) < 1e-12 &&
      Math.abs(q2.combinedPlaquettesPerLink - 15) < 1e-12 &&
      q2.threeCycleCohomology.firstBettiNumber === 0 &&
      q2.fourCycleCohomology.firstBettiNumber === 46 &&
      v4.cellCount === 96 &&
      v4.linkCount === 1536 &&
      v4.threeCycleCount === 2560 &&
      v4.fourCycleCount === 3840 &&
      v4.degenerateFourCycleCount === 0 &&
      Math.abs(v4.threeCyclePlaquettesPerLink - 5) < 1e-12 &&
      Math.abs(v4.fourCyclePlaquettesPerLink - 10) < 1e-12 &&
      Math.abs(v4.combinedPlaquettesPerLink - 15) < 1e-12 &&
      v4.threeCycleCohomology.firstBettiNumber === 16 &&
      v4.fourCycleCohomology.firstBettiNumber === 142,
    `Closed Q_2/V_4 3-cycle and octahedral 4-cycle combinatorics/cohomology failed`,
  )

  // Head-to-head 4-cycle vs 3-cycle physics:
  // Octahedral 4-cycles halve bare beta_c, strengthen 1st-order hysteresis, and narrow physical g_{5,c}^2!
  assertInvariant(
    q2.fourCyclePeakBeta < q2.threeCyclePeakBeta * 0.65 &&
      v4.fourCyclePeakBeta < v4.threeCyclePeakBeta * 0.65 &&
      q2.fourCyclePeakGap > q2.threeCyclePeakGap * 1.8 &&
      v4.fourCyclePeakGap > v4.threeCyclePeakGap * 1.8 &&
      v4.physicalCoulombWindowRatioThreeOverFour > 3.0,
    `Expected octahedral 4-cycles to lower bare beta_c, strengthen 1st-order hysteresis, and shrink physical g_{5,c}^2`,
  )

  // Deep negative-adjoint (beta_F, beta_A) phase scan on V_4:
  // Negative beta_A weakens hysteresis vs beta_A = 0, but crosses beta_eff = 0 by beta_A = -2.4 with residual gap > 0.015
  const v4AtZero = report.v4DeepNegativeAdjointScans.find(
    (slice) => Math.abs(slice.betaAdjoint) < 1e-6,
  )!
  const v4AtMinusTwoPointFour = report.v4DeepNegativeAdjointScans.find(
    (slice) => Math.abs(slice.betaAdjoint - -2.4) < 1e-6,
  )!
  assertInvariant(
    v4AtZero.peakHysteresisGap > 0.045 &&
      v4AtMinusTwoPointFour.peakHysteresisGap < v4AtZero.peakHysteresisGap * 0.75 &&
      v4AtMinusTwoPointFour.peakHysteresisGap > 0.015 &&
      v4AtMinusTwoPointFour.peakEffectiveContinuumBeta < v4AtZero.peakEffectiveContinuumBeta * 0.25,
    `Deep negative-adjoint V_4 assertions failed: gap(0)=${v4AtZero.peakHysteresisGap.toFixed(4)}, gap(-2.4)=${v4AtMinusTwoPointFour.peakHysteresisGap.toFixed(4)}, beff(-2.4)=${v4AtMinusTwoPointFour.peakEffectiveContinuumBeta.toFixed(2)}`,
  )

  // ===============================================================================================
  // 2. FAIL-CLOSED ASSERTIONS: FOLIATION-FREE GAMMA < O^+(3,1;Z) LORENTZ & HYPERBOLOID NO-GO
  // ===============================================================================================
  const lorentz = report.foliationFreeLorentzAudit
  assertInvariant(
    lorentz.gammaCovariantPauliVillarsChannel.electronPhotonSpeedSplittingAbsolute < 1e-14 &&
      lorentz.pauliVillarsExactWardIdentityResidual < 1e-15 &&
      lorentz.pauliVillarsBoostXyElectronCovarianceError < 1e-14 &&
      lorentz.pauliVillarsBoost111ElectronCovarianceError < 1e-14 &&
      lorentz.pauliVillarsBoostXyPhotonTensorCovarianceError < 1e-14 &&
      lorentz.positionSpaceCausalKernelGammaInvarianceError < 1e-14 &&
      lorentz.positionSpaceCausalKernelTestedVectors >= 80,
    `Gamma-covariant Pauli-Villars 1-loop QED invariance checks failed: |ce-cg|=${lorentz.gammaCovariantPauliVillarsChannel.electronPhotonSpeedSplittingAbsolute.toExponential(2)}`,
  )
  assertInvariant(
    lorentz.euclideanD4WF4DistinctStencilChannel.electronPhotonSpeedSplittingAbsolute < 1e-14 &&
      Math.abs(lorentz.euclideanD4WF4DistinctStencilChannel.electronDeltaSpeed) < 1e-14 &&
      Math.abs(lorentz.euclideanD4WF4DistinctStencilChannel.photonDeltaSpeed) < 1e-14,
    `Euclidean D_4 W(F_4) + T_+ distinct-stencil 1-loop speed protection failed`,
  )
  assertInvariant(
    lorentz.fixedClockSameStencilChannel.electronPhotonSpeedSplittingAbsolute > 3e-5 &&
      (lorentz.fixedClockSameStencilChannel.excessOverCrabBoundOrdersOfMagnitude ?? 0) > 10.0 &&
      lorentz.fixedClockDistinctStencilChannel.electronPhotonSpeedSplittingAbsolute > 5e-5 &&
      (lorentz.fixedClockDistinctStencilChannel.excessOverCrabBoundOrdersOfMagnitude ?? 0) > 10.0,
    `Fixed-clock O_h x Z_t failed to exhibit clock-rescaling-invariant O(alpha) electron-photon splitting > 10 dex above Crab bound`,
  )
  assertInvariant(
    Math.abs(lorentz.nullShellGrowthLogLogSlope - 2.0) < 0.12 &&
      Math.abs(lorentz.timelikeS2GrowthLogLogSlope - 2.0) < 0.12 &&
      Math.abs(lorentz.timelikeS4GrowthLogLogSlope - 2.0) < 0.12 &&
      Math.abs(lorentz.secondMomentTimeSquaredLogLogSlope - 4.0) < 0.15 &&
      lorentz.dampedAlphaTwoBoostViolationLogLogSlope < -1.7 &&
      lorentz.integerBoostOrbitWitnesses.every(
        (witness) =>
          witness.preservedIntervalAcrossAllSteps &&
          Math.abs(witness.asymptoticStepRatio - witness.exactEigenvalueRatio) < 1e-4,
      ),
    `D_{3,1} hyperboloid quadratic growth / quartic second-moment divergence / Lambda_xy orbit checks failed`,
  )

  // ===============================================================================================
  // 3. PRINT COMPLETE QUANTITATIVE REPORT
  // ===============================================================================================
  console.log(
    '=================================================================================================================',
  )
  console.log(
    '5D {3, 3, 3, 4, 3} DEC HODGE-STAR CALIBRATION, OCTAHEDRAL 4-CYCLES, DEEP NEGATIVE beta_A, & CAUSAL POSET LORENTZ',
  )
  console.log(
    '=================================================================================================================',
  )

  console.log('\n[0] FAIL-CLOSED MONTE CARLO ENGINE AUDIT')
  console.log(
    `  Bit-reproducible=${audit.bitReproducible} | SU(2) Bessel max|Z|=${audit.maximumBesselZScore.toFixed(2)}`,
  )
  console.log(
    `  Fund-Adj 1-plaq (4.8,-1.6): exact=${audit.fundamentalAdjointCheckAtMinusOnePointSix.exactMean.toFixed(5)} meas=${audit.fundamentalAdjointCheckAtMinusOnePointSix.sampledMean.toFixed(5)} |Z|=${audit.fundamentalAdjointCheckAtMinusOnePointSix.zScore.toFixed(2)}`,
  )
  console.log(
    `  Fund-Adj 1-plaq (6.4,-2.4): exact=${audit.fundamentalAdjointCheckAtMinusTwoPointFour.exactMean.toFixed(5)} meas=${audit.fundamentalAdjointCheckAtMinusTwoPointFour.sampledMean.toFixed(5)} |Z|=${audit.fundamentalAdjointCheckAtMinusTwoPointFour.zScore.toFixed(2)}`,
  )
  console.log(
    `  Gauge dS (3-cyc/4-cyc)=${audit.threeCycleGaugeInvarianceActionError.toExponential(2)}/${audit.fourCycleGaugeInvarianceActionError.toExponential(2)}` +
      ` | OR drift=${audit.threeCycleOverRelaxationActionDrift.toExponential(2)}/${audit.fourCycleOverRelaxationActionDrift.toExponential(2)}` +
      ` | Equipartition=${audit.threeCycleEquipartitionRatio.toFixed(4)}/${audit.fourCycleEquipartitionRatio.toFixed(4)}`,
  )

  console.log('\n[1] EXACT {3, 3, 3, 4, 3} HYPERBOLIC DEC HODGE-STAR CALIBRATION (L_AdS = 1)')
  console.log(
    `  Inradius r_in=ln(phi)=${calibration.cellInradius.toFixed(8)}, cell step d_cell=2 ln(phi)=${calibration.cellCenterDistance.toFixed(8)}, |cosh(d_cell)-3/2|=${calibration.coshCellCenterDistanceError.toExponential(2)}`,
  )
  console.log(
    `  Dual 3-cycle triangle: cos(theta_3)=3/5, A_3=${calibration.triangleHyperbolicArea.toFixed(8)} (Euclidean chord ${calibration.triangleEuclideanChordArea.toFixed(8)}), n_3=${calibration.trianglesPerCell.toFixed(4)}/cell`,
  )
  console.log(
    `  Dual octahedral 4-cycle: cos(theta_4)=1/5, A_4=${calibration.octahedralSquareHyperbolicArea.toFixed(8)}, n_4=${calibration.octahedralSquaresPerCell.toFixed(1)}/cell`,
  )
  console.log(
    `  Primal ideal ridge Vol_3=Cl_2(pi/3)=${calibration.primalIdealRidgeVolume3.toFixed(8)} | Ideal 5-orthoplex Vol_5=(7/12)zeta(3)=${calibration.idealOrthoplexVolume5ExactFormula.toFixed(10)} (4D quad=${calibration.idealOrthoplexVolume5Quadrature.toFixed(10)}, relErr=${calibration.idealOrthoplexVolume5RelativeError.toExponential(2)})`,
  )
  console.log(
    `  W(B_5) 10x10 plane isotropy maxDev=${calibration.wb5PlaneIsotropyMaximumDeviation.toExponential(2)} | Continuum F^2 probe relErr: 3-cyc=${calibration.continuumActionProbeRelativeErrorTriangle.toExponential(2)}, 4-cyc=${calibration.continuumActionProbeRelativeErrorSquare.toExponential(2)}`,
  )
  console.log(
    `  Hodge star_2^vol (3-cycle)=${calibration.hodgeStarVolumeMatchedTriangle.toFixed(6)} L_AdS (naive DEC Vol_3/A_3=${calibration.hodgeStarNaiveDecRatioTriangle.toFixed(6)}, curvature defect=${calibration.hyperbolicCurvatureWedgeDefectRatio.toFixed(4)}x, Euclidean chord=${calibration.hodgeStarEuclideanChordTriangle.toFixed(6)})`,
  )
  console.log(
    `  Hodge star_2^vol (4-cycle)=${calibration.hodgeStarVolumeMatchedOctahedralSquare.toFixed(6)} L_AdS | Ratio star_2(3-cyc)/star_2(4-cyc)=${calibration.hodgeStarRatioTriangleOverSquare.toFixed(4)}x`,
  )
  console.log(
    `  At physical g_5^2=${calibration.physicalG5Squared.toFixed(5)}: SU(3) beta_phys(3-cyc)=${calibration.su3PhysicalBetaThreeCycleAdSUnits.toFixed(4)} (L_AdS=1) / ${calibration.su3PhysicalBetaThreeCycleCellStepUnits.toFixed(4)} (d_cell=1) / ${calibration.su3PhysicalBetaThreeCycleNaiveDecAdSUnits.toFixed(4)} (naive DEC) vs V_4 beta_c=${REFERENCE_SU3_V4_THREE_CYCLE_CRITICAL_BETA.toFixed(2)} => g_{5,c}^2=${calibration.su3CriticalG5SquaredThreeCycleV4.toFixed(4)} (+${(100 * (calibration.su3CriticalG5SquaredThreeCycleV4 / calibration.physicalG5Squared - 1)).toFixed(1)}% Coulomb margin)`,
  )
  console.log(
    `  At physical g_5^2=${calibration.physicalG5Squared.toFixed(5)}: SU(3) beta_phys(4-cyc)=${calibration.su3PhysicalBetaFourCycleAdSUnits.toFixed(4)}, SU(2) beta_phys(3-cyc/4-cyc)=${calibration.su2PhysicalBetaThreeCycleAdSUnits.toFixed(4)}/${calibration.su2PhysicalBetaFourCycleAdSUnits.toFixed(4)}`,
  )

  console.log('\n[2] CLOSED QUOTIENTS Q_2 (48 CELLS) & V_4 (96 CELLS): 3-CYCLE VS OCTAHEDRAL 4-CYCLE SU(2)')
  for (const summary of [q2, v4]) {
    console.log(
      `  ${padRight(summary.label, 18)} | V=${summary.cellCount}, E=${summary.linkCount}, F3=${summary.threeCycleCount} (z3=${summary.threeCyclePlaquettesPerLink.toFixed(1)}, rho3=${summary.threeCycleBianchiRatio.toFixed(4)}, b1=${summary.threeCycleCohomology.firstBettiNumber}), F4=${summary.fourCycleCount} (deg=${summary.degenerateFourCycleCount}, z4=${summary.fourCyclePlaquettesPerLink.toFixed(1)}, rho4=${summary.fourCycleBianchiRatio.toFixed(4)}, b1=${summary.fourCycleCohomology.firstBettiNumber}), F3+4 z=${summary.combinedPlaquettesPerLink.toFixed(1)} (rho=${summary.combinedBianchiRatio.toFixed(4)})`,
    )
    console.log(
      `    SU(2) peak jump: 3-cyc DeltaP=+${summary.threeCyclePeakGap.toFixed(4)} @ beta=${summary.threeCyclePeakBeta.toFixed(2)} (g_{5,c}^2=${summary.su2CriticalG5SquaredThreeCycle.toFixed(4)})` +
        ` | 4-cyc DeltaP=+${summary.fourCyclePeakGap.toFixed(4)} @ beta=${summary.fourCyclePeakBeta.toFixed(2)} (g_{5,c}^2=${summary.su2CriticalG5SquaredFourCycle.toFixed(4)})` +
        ` | Physical window ratio (3-cyc/4-cyc)=${summary.physicalCoulombWindowRatioThreeOverFour.toFixed(2)}x`,
    )
  }
  printHysteresisTable('Q_2 Triangular 3-Cycle Action (z_plaq=5)', q2.threeCycleScan)
  printHysteresisTable('Q_2 Octahedral 4-Cycle Action (z_plaq=10)', q2.fourCycleScan)
  printHysteresisTable('Q_2 Combined 3+4-Cycle Action (z_plaq=15, equal beta)', q2.combinedEqualWeightScan)
  printHysteresisTable('V_4 Triangular 3-Cycle Action (z_plaq=5)', v4.threeCycleScan)
  printHysteresisTable('V_4 Octahedral 4-Cycle Action (z_plaq=10)', v4.fourCycleScan)
  printHysteresisTable('V_4 Combined 3+4-Cycle Action (z_plaq=15, equal beta)', v4.combinedEqualWeightScan)

  console.log('\n[3] DEEP NEGATIVE-ADJOINT (beta_F, beta_A) PHASE DIAGRAM ON Q_2 & V_4 (SU(2))')
  printFundamentalAdjointTable('Closed Q_2 (48 cells, 1,280 triangles)', report.q2DeepNegativeAdjointScans)
  printFundamentalAdjointTable('Closed V_4 (96 cells, 2,560 triangles)', report.v4DeepNegativeAdjointScans)
  console.log('\n  --- V_4 320-Sweep Metastability Persistence Probes Along Transition Ridge ---')
  for (const probe of report.v4MetastabilityProbes) {
    const trace = probe.checkpoints
      .map(
        (point) =>
          `s=${point.sweepCount}:${point.coldPlaquette.toFixed(3)}/${point.hotPlaquette.toFixed(3)}(${(point.hysteresisGap >= 0 ? '+' : '') + point.hysteresisGap.toFixed(3)})`,
      )
      .join(' | ')
    console.log(
      `    beta_A=${padLeft(probe.betaAdjoint.toFixed(1), 5)}, beta_F=${probe.betaFundamental.toFixed(2)} (beff=${padLeft(probe.effectiveContinuumBeta.toFixed(2), 5)}): ${trace}`,
    )
  }

  console.log('\n[4] FOLIATION-FREE GAMMA < O^+(3, 1; Z) 1-LOOP SELF-ENERGY VS FIXED-CLOCK O_h x Z_t')
  console.log(
    `  Pauli-Villars exact checks: Ward residual=${lorentz.pauliVillarsExactWardIdentityResidual.toExponential(2)}` +
      `, Lambda_xy e-cov=${lorentz.pauliVillarsBoostXyElectronCovarianceError.toExponential(2)}` +
      `, Lambda_111 e-cov=${lorentz.pauliVillarsBoost111ElectronCovarianceError.toExponential(2)}` +
      `, Lambda_xy Pi-tensor=${lorentz.pauliVillarsBoostXyPhotonTensorCovarianceError.toExponential(2)}`,
  )
  console.log(
    `  Position-space K_PV(s) Gamma-invariance across ${lorentz.positionSpaceCausalKernelTestedVectors} D_{3,1} vectors x 4 boosts: maxRelErr=${lorentz.positionSpaceCausalKernelGammaInvarianceError.toExponential(2)}`,
  )
  console.log(
    `  Chadha-Nielsen SM multi-threshold electron-photon IR RG damping (M_Pl -> m_e) = ${lorentz.chadhaNielsenSmDampingFactor.toFixed(4)} (Crab bound = ${CRAB_NEBULA_SYNCHROTRON_BOUND.toExponential(1)})`,
  )
  printSpeedChannel(lorentz.gammaCovariantPauliVillarsChannel)
  printSpeedChannel(lorentz.euclideanD4WF4DistinctStencilChannel)
  printSpeedChannel(lorentz.fixedClockSameStencilChannel)
  printSpeedChannel(lorentz.fixedClockDistinctStencilChannel)

  console.log('\n[5] EXACT D_{3, 1} HYPERBOLOID LATTICE-POINT GROWTH & NON-COMPACTNESS NO-GO AUDIT')
  console.log(
    `  Asymptotic log-log slopes (T=12..64): N(s=0)~T^${lorentz.nullShellGrowthLogLogSlope.toFixed(3)}, N(s=2)~T^${lorentz.timelikeS2GrowthLogLogSlope.toFixed(3)}, N(s=4)~T^${lorentz.timelikeS4GrowthLogLogSlope.toFixed(3)}, sum(t^2 on s=0)~T^${lorentz.secondMomentTimeSquaredLogLogSlope.toFixed(3)}, relBoostViol(alpha=2)~T^${lorentz.dampedAlphaTwoBoostViolationLogLogSlope.toFixed(3)}`,
  )
  console.log(
    `  ${padLeft('T', 4)} ${padLeft('N(s=0)', 8)} ${padLeft('N0/T^2', 8)} ${padLeft('N(s=2)', 8)} ${padLeft('N(s=4)', 8)} ${padLeft('N(s=8)', 8)} ${padLeft('sum_0(t^2)', 13)} ${padLeft('I(a=0.5)', 10)} ${padLeft('I(a=1.0)', 10)} ${padLeft('I(a=2.0)', 10)} ${padLeft('boostViol', 11)}`,
  )
  for (const row of lorentz.hyperboloidGrowthRows) {
    console.log(
      `  ${padLeft(String(row.timeCeiling), 4)} ${padLeft(String(row.nullShellCount), 8)} ${padLeft(row.nullShellNormalizedByTSquared.toFixed(4), 8)} ${padLeft(String(row.timelikeS2Count), 8)} ${padLeft(String(row.timelikeS4Count), 8)} ${padLeft(String(row.timelikeS8Count), 8)} ${padLeft(row.nullShellSecondMomentTimeSquared.toExponential(3), 13)} ${padLeft(row.dampedSumAlphaHalf.toFixed(2), 10)} ${padLeft(row.dampedSumAlphaOne.toFixed(3), 10)} ${padLeft(row.dampedSumAlphaTwo.toFixed(5), 10)} ${padLeft(row.dampedSumAlphaTwoRelativeBoostViolation.toExponential(2), 11)}`,
    )
  }
  console.log('\n  --- Exact BigInt Lambda_xy Orbit Divergence Witnesses (exact eigenvalue 3 + 2 sqrt(2) = 5.828427) ---')
  for (const witness of lorentz.integerBoostOrbitWitnesses) {
    console.log(
      `    v0=(${witness.initialVector.join(',')}) [s=${witness.initialInterval}]: intervalPreserved=${witness.preservedIntervalAcrossAllSteps}, t_n=[${witness.stepTimeValues.slice(0, 7).join(', ')}, ...], t_10/t_9=${witness.asymptoticStepRatio.toFixed(6)}`,
    )
  }

  console.log(`\nALL FAIL-CLOSED INVARIANTS PASSED (0 FAILURES) IN ${elapsedSeconds.toFixed(2)} s.`)
}

main()
