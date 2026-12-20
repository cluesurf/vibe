// =================================================================================================
// EXECUTABLE LABORATORY RUNNER: PICARD-LEFSCHETZ CONFORMAL-DILATON THIMBLE, DISCRETE D_4
// MINISUPERSPACE PERTURBATION STABILITY, AND COMPLEXIFIED SIGNATURE SELECTION IN L_{5, 2}
// =================================================================================================
//
// Run directly:
//   npx tsx --no-warnings=ExperimentalWarning test/experiment/picard-lefschetz-ghp-conformal-mode-and-l52-lorentzian-saddle-lab.ts
// =================================================================================================

import {
  ComplexNumber,
  runPicardLefschetzAndL52LorentzianSaddleLab,
} from '../../code/physics/picard-lefschetz-ghp-conformal-mode-and-l52-lorentzian-saddle-lab'

function assertCondition(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`FAIL: ${message}`)
  }
}

function formatComplex(value: ComplexNumber, digits = 6): string {
  const sign = value.imaginaryPart >= 0 ? '+' : '-'
  return `${value.realPart.toFixed(digits)} ${sign} ${Math.abs(value.imaginaryPart).toFixed(digits)}i`
}

function main(): void {
  const startedMilliseconds = performance.now()
  const report = runPicardLefschetzAndL52LorentzianSaddleLab()
  const elapsedSeconds = (performance.now() - startedMilliseconds) / 1000

  const test1 = report.test1PicardLefschetzConformalDilaton
  const test2 = report.test2MinisuperspacePerturbationStability
  const test3 = report.test3ComplexReggeSignatureSelection

  console.log(
    '=================================================================================================',
  )
  console.log(
    'PICARD-LEFSCHETZ CONFORMAL-DILATON THIMBLE, MINISUPERSPACE STABILITY, & L_{5, 2} SADDLE LAB',
  )
  console.log(
    '=================================================================================================',
  )
  console.log(`Elapsed: ${elapsedSeconds.toFixed(2)} s`)
  console.log('')

  // --- TEST 1 ---
  console.log('--- TEST 1A: 64 x 64 CURVED D_4 CONFORMAL-DILATON & 32 x 32 SCALAR LEFSCHETZ THIMBLE ---')
  for (const audit of [test1.metricAThimbleAudit, test1.metricCThimbleAudit]) {
    console.log(`  ${audit.metricName}:`)
    console.log(
      `    FD cross-check error=${audit.finiteDifferenceCrossCheckMaximumError.toExponential(3)} | Weyl zeros=${audit.weylZeroModeCount}/32 (max|h|=${audit.weylZeroModeMaximumMorseHeight.toExponential(2)})`,
    )
    console.log(
      `    Physical scalar s (31 modes, theta=+pi/4): [${audit.physicalScalarEigenvalueRange[0].toFixed(4)}, ${audit.physicalScalarEigenvalueRange[1].toFixed(4)}] (const=${audit.physicalScalarConstantModeEigenvalue.toFixed(5)})`,
    )
    console.log(
      `    Conformal GHP (alpha+beta) (31 modes, theta=-pi/4): [${audit.conformalGhpEigenvalueRange[0].toFixed(4)}, ${audit.conformalGhpEigenvalueRange[1].toFixed(4)}] (const=${audit.conformalConstantModeEigenvalue.toFixed(5)})`,
    )
    console.log(
      `    All 62 damped=${audit.allSixtyTwoModesStrictlyGaussianDamped}, max h(r=1)=${audit.maximumMorseHeightAtUnitRadiusAcross62Modes.toFixed(4)}, max Fresnel relErr=${audit.maximumFresnelQuadratureRelativeErrorAcross62Modes.toExponential(3)}, max Im(I) drift=${audit.maximumImaginaryActionDriftAlongThimble.toExponential(2)}`,
    )
    console.log(
      `    Closed-wedge Cauchy max residual=${audit.closedWedgeCauchyMaximumResidual.toExponential(3)} | Abel real-line Richardson relErr=${audit.abelRegulatedRealLineRelativeError.toExponential(3)}`,
    )
    console.log(
      `    Jordan arc decay: ${audit.jordanArcDecayRows.map((row) => `R=${row.radius}: |arc|=${row.arcIntegralModulus.toExponential(2)} <= ${row.analyticJordanUpperBound.toExponential(2)}`).join(', ')}`,
    )
  }
  console.log(
    `  Spin-2 TT graviton at N=4: eigenvalue=${test1.spin2TransverseTracelessEigenvalueN4.toFixed(4)} (continuum +4 pi^2=${(4 * Math.PI * Math.PI).toFixed(4)}), theta=+pi/4, Fresnel relErr=${test1.spin2FresnelRelativeError.toExponential(2)}, zero Stelle ghosts=${test1.zeroStelleSpin2GhostsVerified}`,
  )
  console.log('')

  console.log('--- TEST 1B: NONLINEAR 1D QUARTIC CONFORMAL-DILATON THIMBLES & EXACT STOKES TRANSITION ---')
  const printNonlinearAudit = (audit: typeof test1.nonlinearOneDimensionalRealSaddleAudit): void => {
    console.log(
      `  ${audit.regimeLabel} (mu=${audit.muCoefficient.toFixed(4)}, g3=${audit.cubicCoupling.toFixed(4)}, g4=${audit.quarticCoupling.toFixed(2)}, t=${audit.normalizedStokesParameter.toFixed(6)}):`,
    )
    for (const saddle of audit.saddles) {
      console.log(
        `    ${saddle.label}: z=(${formatComplex(saddle.saddlePoint, 4)}), h=${saddle.morseHeight.toFixed(5)}, Im(I)=${saddle.imaginaryPartOfExponent.toFixed(5)}, n=${saddle.intersectionNumber}, maxImDrift=${saddle.maximumImaginaryDriftAlongThimble.toExponential(2)}, h_end=${saddle.terminalMorseHeight.toFixed(1)}`,
      )
    }
    console.log(
      `    Z_thimbles=(${formatComplex(audit.thimbleWeightedSum, 8)}) vs Z_ref=(${formatComplex(audit.independentReferenceIntegral, 8)}), relErr=${audit.relativeErrorAgainstReference.toExponential(3)}`,
    )
  }
  printNonlinearAudit(test1.nonlinearOneDimensionalRealSaddleAudit)
  for (const row of test1.nonlinearOneDimensionalStokesSweep) {
    printNonlinearAudit(row)
  }
  console.log(
    `  Exact analytic Stokes ray t_* = (3 - sqrt(3))/4 = ${test1.exactStokesParameterAnalytic.toFixed(10)}, observed |Delta n_-| = ${test1.stokesJumpMagnitudeObserved}`,
  )
  console.log('')

  console.log('--- TEST 1C: 2D COUPLED (s, u) ANHARMONIC CURVED THIMBLE J_0 IN C^2 ---')
  const coupled = test1.coupledTwoDimensionalAudit
  console.log(
    `  lambda_1=${coupled.physicalEigenvalueLambda1.toFixed(4)}, mu_1=${coupled.conformalEigenvalueMu1.toFixed(4)}, c_cross=${coupled.curvatureCrossCoupling.toFixed(2)}`,
  )
  console.log(
    `  Z_{J_0}=(${formatComplex(coupled.perturbativeSaddleIntegral, 8)}) vs Z_exact=(${formatComplex(coupled.exactOneDimensionalReducedReference, 8)}), relErr=${coupled.relativeErrorAgainstExactReference.toExponential(3)}`,
  )
  console.log(
    `  max Im(I) drift=${coupled.maximumImaginaryActionDriftOn2DThimble.toExponential(3)}, monotonic descent=${coupled.strictlyMonotonicMorseDescentVerified}, off-real saddles=${coupled.complexOffRealSaddlesCount} (h=${coupled.complexOffRealSaddleMorseHeight.toExponential(2)}, Im(I)=${coupled.complexOffRealSaddleImaginaryExponent.toFixed(4)}, n=0 proved=${coupled.complexOffRealSaddleIntersectionNumbersZeroProved})`,
  )
  console.log(
    `  Quartic-stabilized 2D coupled check: max Im(I) drift=${coupled.quarticStabilized2DThimbleMaximumImaginaryDrift.toExponential(3)}, terminal h=${coupled.quarticStabilized2DThimbleTerminalMorseHeight.toFixed(2)}`,
  )
  console.log('')

  // --- TEST 2 ---
  console.log('--- TEST 2: FLT VS HARTLE-HAWKING PERTURBATION STABILITY ACROSS FINITE CUTOFF a_min ---')
  for (const row of test2.cutoffSweepRows) {
    const mode2 = row.modeRows.find((entry) => entry.angularMomentumL === 2)!
    const mode8 = row.modeRows.find((entry) => entry.angularMomentumL === 8)!
    const mode32 = row.modeRows.find((entry) => entry.angularMomentumL === 32)!
    const backgroundText =
      row.backgroundIntegralThimbleVsReferenceRelativeError === null
        ? 'n/a'
        : row.backgroundIntegralThimbleVsReferenceRelativeError.toExponential(2)
    const jointlyStable = row.modeRows.filter(
      (entry) =>
        entry.initialSlicePhi0ConvergenceMargin > 1e-9 &&
        entry.tensorGaussianInitialStateMorseRealPartOnLorentzianSaddle < -1e-9,
    ).length
    console.log(
      `  Q0=${row.normalizedInitialSquaredScaleQ0.toFixed(2)} (a_min*H=${row.initialScaleFactorAMinTimesH.toFixed(3)}) [${row.regime}] N_active=(${formatComplex(row.activeLorentzianLapse, 3)}) bgErr=${backgroundText} jointGaussStable=${jointlyStable}/${row.modeRows.length}`,
    )
    console.log(
      `    l=2:  DirL=${mode2.tensorDirichletMorseRealPartOnLorentzianSaddle.toFixed(4)}, DirHH=${mode2.tensorDirichletMorseRealPartOnHartleHawkingSaddle.toFixed(4)}, NeuL=${mode2.tensorNeumannMorseRealPartOnLorentzianSaddle.toFixed(4)}, phi0Margin=${mode2.initialSlicePhi0ConvergenceMargin.toFixed(4)}, GaussL=${mode2.tensorGaussianInitialStateMorseRealPartOnLorentzianSaddle.toFixed(4)}, LongL=${mode2.tensorGaussianInitialStateMorseRealPartOnLongBounceSaddle === null ? 'n/a' : mode2.tensorGaussianInitialStateMorseRealPartOnLongBounceSaddle.toFixed(4)}, ConfS=${mode2.conformalScalarGaussianInitialStateMorseRealPartOnLorentzianSaddle.toFixed(4)}, RK4Err=${mode2.analyticVsRungeKuttaShootingMaximumError.toExponential(2)}`,
    )
    console.log(
      `    l=8:  DirL=${mode8.tensorDirichletMorseRealPartOnLorentzianSaddle.toFixed(4)}, DirHH=${mode8.tensorDirichletMorseRealPartOnHartleHawkingSaddle.toFixed(4)}, NeuL=${mode8.tensorNeumannMorseRealPartOnLorentzianSaddle.toFixed(4)}, phi0Margin=${mode8.initialSlicePhi0ConvergenceMargin.toFixed(4)}, GaussL=${mode8.tensorGaussianInitialStateMorseRealPartOnLorentzianSaddle.toFixed(4)}, LongL=${mode8.tensorGaussianInitialStateMorseRealPartOnLongBounceSaddle === null ? 'n/a' : mode8.tensorGaussianInitialStateMorseRealPartOnLongBounceSaddle.toFixed(4)}, ConfS=${mode8.conformalScalarGaussianInitialStateMorseRealPartOnLorentzianSaddle.toFixed(4)}, RK4Err=${mode8.analyticVsRungeKuttaShootingMaximumError.toExponential(2)}`,
    )
    console.log(
      `    l=32: DirL=${mode32.tensorDirichletMorseRealPartOnLorentzianSaddle.toFixed(4)}, DirHH=${mode32.tensorDirichletMorseRealPartOnHartleHawkingSaddle.toFixed(4)}, NeuL=${mode32.tensorNeumannMorseRealPartOnLorentzianSaddle.toFixed(4)}, phi0Margin=${mode32.initialSlicePhi0ConvergenceMargin.toFixed(4)}, GaussL=${mode32.tensorGaussianInitialStateMorseRealPartOnLorentzianSaddle.toFixed(4)}, LongL=${mode32.tensorGaussianInitialStateMorseRealPartOnLongBounceSaddle === null ? 'n/a' : mode32.tensorGaussianInitialStateMorseRealPartOnLongBounceSaddle.toFixed(4)}, ConfS=${mode32.conformalScalarGaussianInitialStateMorseRealPartOnLorentzianSaddle.toFixed(4)}, RK4Err=${mode32.analyticVsRungeKuttaShootingMaximumError.toExponential(2)}`,
    )
  }
  console.log('  Exact Gaussian-Initial-State Stability Phase Boundary Q_{0, crit}(l):')
  for (const row of test2.gaussianInitialStatePhaseBoundaryRows) {
    console.log(
      `    l=${row.angularMomentumL}: Q0_crit=${row.criticalNormalizedSquaredScaleQ0.toFixed(6)} (a_min_crit*H=${row.criticalScaleFactorAMinTimesH.toFixed(6)}) | Morse(Q0=1e-4)=${row.tensorMorseAtPlanckianScale1eMinus2.toFixed(4)}, Morse(Q0=1.0)=${row.tensorMorseAtThroatQ0Equal1.toFixed(4)}, Morse(Q0=1.25)=${row.tensorMorseAtSuperThroatQ0Equal125.toFixed(4)}`,
    )
  }
  const robin = test2.diTucciLehnersRobinAudit
  console.log(
    `  Di Tucci-Lehners Robin/momentum saddle N=(${formatComplex(robin.lowerHalfPlaneSaddle, 4)}), |q(0)|=${robin.saddleInitialSquaredScaleZeroResidual.toExponential(2)}, h_HH=${robin.backgroundMorseHeightHartleHawking.toFixed(4)}, realAxisGaussian=${robin.realAxisGaussianConvergenceVerified}, l=2..32 Re(iS_2)=[${robin.tensorMorseRealPartsForL2To32.map((entry) => entry.toFixed(3)).join(', ')}]`,
  )
  console.log('')

  // --- TEST 3 ---
  console.log('--- TEST 3A: COMPLEXIFIED 4D D_4 16-CELL REGGE CALCULUS ACROSS theta IN [0, pi] ---')
  console.log(
    `  Lorentzian Wick rotation (4,0) -> (3,1) [lambda_0 = ${test3.lorentzianStretchLambda0}, amplitude = ${test3.metricACurvedAmplitude}]:`,
  )
  for (const row of test3.lorentzianWickSweepRows) {
    console.log(
      `    theta=${row.angleFractionOfPi.toFixed(3)}*pi: V4=(${formatComplex(row.totalComplexVolume, 4)}), minImV4=${row.minimumSimplexImaginaryVolume.toExponential(2)}, flatMax|eps|=${row.flatTorusMaximumComplexDeficitModulus.toExponential(2)}, I_Regge=(${formatComplex(row.curvedReggeAction, 5)}) vs I_EH=(${formatComplex(row.continuumAnalyticPrediction, 5)}) (diff=${(100 * row.relativeDifferenceVsContinuum).toFixed(2)}%)`,
    )
  }
  console.log(
    `  Double-Wick rotation (4,0) -> (2,2) [lambda_0 = ${test3.doubleWickStretches[0]}, lambda_1 = ${test3.doubleWickStretches[1]}, amplitude = ${test3.metricACurvedAmplitude}]:`,
  )
  for (const row of test3.doubleWickSweepRows) {
    console.log(
      `    theta=${row.angleFractionOfPi.toFixed(3)}*pi: V4=(${formatComplex(row.totalComplexVolume, 4)}), minImV4=${row.minimumSimplexImaginaryVolume.toExponential(2)}, flatMax|eps|=${row.flatTorusMaximumComplexDeficitModulus.toExponential(2)}, I_Regge=(${formatComplex(row.curvedReggeAction, 5)}) vs I_EH=(${formatComplex(row.continuumAnalyticPrediction, 5)}) (diff=${(100 * row.relativeDifferenceVsContinuum).toFixed(2)}%)`,
    )
  }
  console.log('')

  console.log('--- TEST 3B/3C: SIGNATURE COMPARISON INSIDE L_{5, 2}, DIAMONDS, & UNITARY TRANSFER ---')
  console.log(
    `  D_{3,1} finite causal diamonds: ${test3.d31CausalDiamondCardinalities.map((entry) => `T=${entry.timeExtentT}:${entry.exactDiamondSiteCount}`).join(', ')} | D_{2,2} infinite diamond witness count (|m|<=1000)=${test3.d22InfiniteDiamondWitnessVerifiedCount}`,
  )
  const transfer = test3.unitaryD31TransferAudit
  console.log(
    `  D_{3,1} 6-port unitary transfer: dim(L=2)=${transfer.denseHilbertDimensionL2}, ||U^dagger U - I||_max=${transfer.unitarityDefectMaximumNorm.toExponential(2)}, max|sigma-1|=${transfer.maximumSingularValueDeviationFromOne.toExponential(2)}, ||U||=${transfer.operatorNorm.toFixed(12)} | L=8 T=3 normErr=${transfer.wavepacketNormConservationError.toExponential(2)}, outsideCone=${transfer.outsideLightconeProbability.toExponential(2)}, wrongParity=${transfer.wrongParityProbability.toExponential(2)}`,
  )
  for (const row of test3.signatureComparisonTable) {
    console.log(
      `  ${row.signatureLabel}: L52_primEven=${row.primitiveEvenInL52} (det=${row.gramDeterminant}) | ImV4>0=${row.causalImV4StrictlyPositive} | pureImagAction=${row.purelyImaginaryOscillatoryAction} | GHP_div=${row.fluctuationGhpDivergenceCountInRealWeight} | HadamardGrowth20=${row.hadamardSpectralGrowthOver20Steps.toExponential(2)} (minE=${row.minimumCauchyEnergyEigenvalue.toFixed(1)}) | diamondT4=${row.causalDiamondCardinalityAtT4} | spin2=${row.spin2PropagatingPolarizations} | PASS=${row.passesAllDynamicalCriteria}`,
    )
  }
  console.log(`  Unique dynamical winner: ${test3.uniqueSelectedSignatureLabel}`)
  console.log('')

  // ===============================================================================================
  // FAIL-CLOSED HARD ASSERTIONS
  // ===============================================================================================

  // Test 1A assertions
  for (const audit of [test1.metricAThimbleAudit, test1.metricCThimbleAudit]) {
    assertCondition(
      audit.finiteDifferenceCrossCheckMaximumError < 1e-6,
      `${audit.metricName} 64x64 Hessian must match direct finite differences`,
    )
    assertCondition(
      audit.weylZeroModeCount === 32 && audit.weylZeroModeMaximumMorseHeight < 1e-12,
      `${audit.metricName} must retain 32 exact flat Weyl zero modes`,
    )
    assertCondition(
      audit.physicalScalarModeCount === 31 &&
        audit.conformalGhpModeCount === 31 &&
        audit.allSixtyTwoModesStrictlyGaussianDamped &&
        audit.maximumMorseHeightAtUnitRadiusAcross62Modes < -0.4,
      `${audit.metricName} must strictly Gaussian-damp all 62/62 non-gauge modes on J_0`,
    )
    assertCondition(
      audit.maximumFresnelQuadratureRelativeErrorAcross62Modes < 1e-13 &&
        audit.maximumImaginaryActionDriftAlongThimble < 1e-13,
      `${audit.metricName} must achieve < 1e-13 Fresnel quadrature accuracy and zero Im(I) drift across all 62 modes`,
    )
    assertCondition(
      audit.closedWedgeCauchyMaximumResidual < 1e-12 &&
        audit.abelRegulatedRealLineRelativeError < 1e-6,
      `${audit.metricName} must satisfy closed-wedge Cauchy homology (< 1e-12) and Abel real-line limit`,
    )
    for (const row of audit.jordanArcDecayRows) {
      assertCondition(
        row.arcIntegralModulus <= row.analyticJordanUpperBound + 1e-14,
        `${audit.metricName} Jordan arc modulus at R=${row.radius} must obey analytic bound`,
      )
    }
  }
  assertCondition(
    test1.zeroStelleSpin2GhostsVerified && test1.spin2FresnelRelativeError < 1e-13,
    'Spin-2 TT graviton must be strictly positive (~37.49) with zero Stelle ghosts and < 1e-13 Fresnel accuracy',
  )

  // Test 1B assertions
  const realAudit = test1.nonlinearOneDimensionalRealSaddleAudit
  assertCondition(
    realAudit.saddles.length === 3 &&
      realAudit.saddles.every((saddle) => saddle.intersectionNumber === 1) &&
      realAudit.relativeErrorAgainstReference < 1e-10,
    `Nonlinear 1D real-saddle regime (g_4 > 0) must sum all 3 thimbles (n=1,1,1) to < 1e-10 (got ${realAudit.relativeErrorAgainstReference})`,
  )
  for (const row of test1.nonlinearOneDimensionalStokesSweep) {
    const upperSaddle = row.saddles.find((entry) => entry.label === 'complex-upper-saddle')!
    assertCondition(
      upperSaddle.intersectionNumber === 0,
      `Upper complex saddle (h >= 0, off real axis) must have n = 0 in ${row.regimeLabel}`,
    )
    if (!row.isAtExactStokesRay) {
      assertCondition(
        row.relativeErrorAgainstReference < 1e-9,
        `Nonlinear 1D complex-saddle regime ${row.regimeLabel} must match reference to < 1e-9 (got ${row.relativeErrorAgainstReference})`,
      )
    } else {
      const lowerSaddle = row.saddles.find((entry) => entry.label === 'complex-lower-saddle')!
      assertCondition(
        Math.abs(lowerSaddle.imaginaryPartOfExponent) < 1e-11,
        `Exact Stokes ray must have Im(I(z_-)) = 0 to < 1e-11 (got ${lowerSaddle.imaginaryPartOfExponent})`,
      )
    }
  }
  assertCondition(
    test1.stokesJumpMagnitudeObserved === 1,
    `Exact Stokes transition across t_* = (3 - sqrt(3))/4 must produce |Delta n_-| = 1 (got ${test1.stokesJumpMagnitudeObserved})`,
  )

  // Test 1C assertions
  assertCondition(
    coupled.relativeErrorAgainstExactReference < 1e-5 &&
      coupled.maximumImaginaryActionDriftOn2DThimble < 1e-6 &&
      coupled.strictlyMonotonicMorseDescentVerified &&
      coupled.complexOffRealSaddleIntersectionNumbersZeroProved &&
      coupled.quarticStabilized2DThimbleTerminalMorseHeight < -30,
    `Coupled 2D curved thimble J_0 must match exact 1D-reduced reference (got relErr=${coupled.relativeErrorAgainstExactReference}, drift=${coupled.maximumImaginaryActionDriftOn2DThimble})`,
  )

  // Test 2 assertions
  for (const row of test2.cutoffSweepRows) {
    if (row.backgroundIntegralThimbleVsReferenceRelativeError !== null) {
      assertCondition(
        row.backgroundIntegralThimbleVsReferenceRelativeError < 1e-8,
        `Background minisuperspace lapse thimble at Q0=${row.normalizedInitialSquaredScaleQ0} must match reference to < 1e-8 (got ${row.backgroundIntegralThimbleVsReferenceRelativeError})`,
      )
    }
    for (const mode of row.modeRows) {
      if (row.normalizedInitialSquaredScaleQ0 > 0) {
        assertCondition(
          mode.analyticVsRungeKuttaShootingMaximumError < 1e-6,
          `Exact closed-form perturbation matrix must match complex RK4 shooting at Q0=${row.normalizedInitialSquaredScaleQ0}, l=${mode.angularMomentumL} (got ${mode.analyticVsRungeKuttaShootingMaximumError})`,
        )
      }
      const jointlyConvergentCount = row.modeRows.filter(
        (entry) =>
          entry.initialSlicePhi0ConvergenceMargin > 1e-9 &&
          entry.tensorGaussianInitialStateMorseRealPartOnLorentzianSaddle < -1e-9,
      ).length
      if (row.regime === 'sub-horizon-tunneling') {
        assertCondition(
          !row.allTestedModesStableUnderGaussianInitialState &&
            jointlyConvergentCount < row.modeRows.length,
          `Sub-horizon Q0=${row.normalizedInitialSquaredScaleQ0}: high-l UV modes must fail joint real-axis Gaussian stability (jointlyConvergent=${jointlyConvergentCount}/${row.modeRows.length})`,
        )
        assertCondition(
          mode.tensorDirichletMorseRealPartOnLorentzianSaddle > 0 &&
            mode.tensorDirichletMorseRealPartOnHartleHawkingSaddle < 0,
          `Sub-horizon Q0=${row.normalizedInitialSquaredScaleQ0}, l=${mode.angularMomentumL}: Lorentzian Dirichlet must show FLT instability (>0) while Hartle-Hawking is damped (<0)`,
        )
      } else {
        assertCondition(
          Math.abs(mode.tensorDirichletMorseRealPartOnLorentzianSaddle) < 1e-11 &&
            mode.initialSlicePhi0ConvergenceMargin > 0 &&
            mode.tensorGaussianInitialStateMorseRealPartOnLorentzianSaddle < -1e-6 &&
            mode.conformalScalarGaussianInitialStateMorseRealPartOnLorentzianSaddle < -1e-6,
          `At/above de Sitter throat Q0=${row.normalizedInitialSquaredScaleQ0}, l=${mode.angularMomentumL}: Dirichlet must have Re(iS_2)=0 and Gaussian initial state must strictly damp BOTH tensor and conformal scalar (<0)`,
        )
        if (row.regime === 'super-throat-lorentzian-bounce') {
          assertCondition(
            mode.tensorGaussianInitialStateMorseRealPartOnLongBounceSaddle !== null &&
              mode.tensorGaussianInitialStateMorseRealPartOnLongBounceSaddle < -1e-6,
            `Super-throat Q0=${row.normalizedInitialSquaredScaleQ0}, l=${mode.angularMomentumL}: long real bounce saddle N_long must also strictly damp Gaussian perturbations`,
          )
        }
      }
    }
  }
  // Verify phase boundary Q_{0, crit}(l) rises monotonically toward 1 as l increases
  for (let index = 1; index < test2.gaussianInitialStatePhaseBoundaryRows.length; index += 1) {
    const previous = test2.gaussianInitialStatePhaseBoundaryRows[index - 1]!
    const current = test2.gaussianInitialStatePhaseBoundaryRows[index]!
    assertCondition(
      current.criticalNormalizedSquaredScaleQ0 > previous.criticalNormalizedSquaredScaleQ0 &&
        current.criticalNormalizedSquaredScaleQ0 < 1,
      `Phase boundary Q0_crit(l) must increase monotonically toward 1^- with l (${previous.criticalNormalizedSquaredScaleQ0} -> ${current.criticalNormalizedSquaredScaleQ0})`,
    )
    assertCondition(
      current.tensorMorseAtPlanckianScale1eMinus2 > 0 &&
        current.tensorMorseAtThroatQ0Equal1 < 0 &&
        current.tensorMorseAtSuperThroatQ0Equal125 < 0,
      `At Planckian Q0=1e-4 mode l=${current.angularMomentumL} must stay FLT-unstable (>0), while Q0>=1 must strictly damp (<0)`,
    )
  }
  assertCondition(
    robin.saddleInitialSquaredScaleZeroResidual < 1e-14 &&
      robin.backgroundMorseHeightHartleHawking > 30 &&
      robin.realAxisGaussianConvergenceVerified &&
      robin.allModesGaussianSuppressed,
    'Di Tucci-Lehners Robin/momentum condition must recover q(0)=0, Hartle-Hawking weight, and negative Re(iS_2) for all modes',
  )

  // Test 3 assertions
  for (const row of test3.lorentzianWickSweepRows) {
    assertCondition(
      row.flatTorusMaximumComplexDeficitModulus < 1e-12,
      `Flat D_4 complex Regge deficit must vanish to < 1e-12 at theta=${row.angleFractionOfPi}*pi (got ${row.flatTorusMaximumComplexDeficitModulus})`,
    )
    assertCondition(
      row.minimumSimplexImaginaryVolume >= -1e-14 &&
        row.minimumTriangleAreaModulus > 1e-3 &&
        row.minimumTetrahedronVolumeModulus > 1e-4,
      `Lorentzian Wick sweep must maintain causal Im(V_4)>=0 and non-degenerate simplices at theta=${row.angleFractionOfPi}*pi`,
    )
  }
  const lorentzianEnd = test3.lorentzianWickSweepRows[test3.lorentzianWickSweepRows.length - 1]!
  const doubleWickEnd = test3.doubleWickSweepRows[test3.doubleWickSweepRows.length - 1]!
  assertCondition(
    lorentzianEnd.minimumSimplexImaginaryVolume > 0 &&
      Math.abs(lorentzianEnd.totalComplexVolume.realPart) < 1e-12 &&
      Math.abs(lorentzianEnd.curvedReggeAction.realPart) < 1e-10 &&
      Math.abs(lorentzianEnd.curvedReggeAction.imaginaryPart) > 0.1 &&
      lorentzianEnd.relativeDifferenceVsContinuum < 0.25,
    `Lorentzian (3,1) endpoint must yield purely imaginary causal V_4 and purely imaginary I_Regge = +i S_L (got Re=${lorentzianEnd.curvedReggeAction.realPart}, Im=${lorentzianEnd.curvedReggeAction.imaginaryPart})`,
  )
  assertCondition(
    doubleWickEnd.flatTorusMaximumComplexDeficitModulus < 1e-12 &&
      Math.abs(doubleWickEnd.totalComplexVolume.imaginaryPart) < 1e-12 &&
      doubleWickEnd.totalComplexVolume.realPart < -1.0 &&
      Math.abs(doubleWickEnd.curvedReggeAction.imaginaryPart) < 1e-10 &&
      Math.abs(doubleWickEnd.curvedReggeAction.realPart) > 0.05 &&
      doubleWickEnd.relativeDifferenceVsContinuum < 0.35,
    `Double-Wick (2,2) endpoint must yield purely real negative V_4 and purely real non-oscillatory I_Regge matching continuum (got Re=${doubleWickEnd.curvedReggeAction.realPart}, Im=${doubleWickEnd.curvedReggeAction.imaginaryPart}, diff=${doubleWickEnd.relativeDifferenceVsContinuum})`,
  )
  assertCondition(
    test3.d22InfiniteDiamondWitnessVerifiedCount === 2001 &&
      test3.d31CausalDiamondCardinalities.every((row) => row.exactDiamondSiteCount > 0),
    'D_{3,1} must have finite causal diamonds while D_{2,2} has an infinite timelike diamond family',
  )
  assertCondition(
    transfer.unitarityDefectMaximumNorm < 1e-14 &&
      transfer.maximumSingularValueDeviationFromOne < 1e-14 &&
      Math.abs(transfer.operatorNorm - 1) < 1e-14 &&
      transfer.wavepacketNormConservationError < 1e-14 &&
      transfer.outsideLightconeProbability === 0 &&
      transfer.wrongParityProbability === 0,
    'D_{3,1} 6-port unitary transfer operator must satisfy ||U^dagger U - I|| < 1e-14, ||U|| = 1, and exact lightcone/parity causality',
  )
  assertCondition(
    test3.uniqueSelectedSignatureLabel === '(3, 1) Lorentzian',
    `Dynamical criteria must uniquely select (3, 1) Lorentzian, got ${test3.uniqueSelectedSignatureLabel}`,
  )

  console.log('ALL ASSERTIONS PASSED (0 failures).')
}

main()
