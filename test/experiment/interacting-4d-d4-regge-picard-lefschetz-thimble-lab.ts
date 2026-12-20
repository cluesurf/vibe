// =================================================================================================
// EXECUTABLE LABORATORY RUNNER: INTERACTING MULTI-VARIABLE 4D D_4 LORENTZIAN REGGE
// PICARD-LEFSCHETZ THIMBLE FLOW, PHASE REWEIGHTING, STOKES CROSSINGS, AND BRANCH-POINT AUDIT
// =================================================================================================
//
// Run directly:
//   npx tsx --no-warnings=ExperimentalWarning test/experiment/interacting-4d-d4-regge-picard-lefschetz-thimble-lab.ts
// =================================================================================================

import {
  ComplexNumber,
  runInteractingFourDimensionalD4ReggeThimbleLab,
} from '../../code/physics/interacting-4d-d4-regge-picard-lefschetz-thimble-lab'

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
  const report = runInteractingFourDimensionalD4ReggeThimbleLab()
  const elapsedSeconds = (performance.now() - startedMilliseconds) / 1000

  const part1 = report.part1MultiVariableRegge
  const part2 = report.part2MultiVariableThimbleFlow
  const part3 = report.part3BranchPointAndStokesAudit

  console.log(
    '=================================================================================================',
  )
  console.log(
    'INTERACTING 4D D_4 LORENTZIAN REGGE PICARD-LEFSCHETZ THIMBLE FLOW AND BRANCH-LOCUS LABORATORY',
  )
  console.log(
    '=================================================================================================',
  )
  console.log(`Elapsed: ${elapsedSeconds.toFixed(2)} s`)
  console.log('')

  // --- PART 1 ---
  console.log('--- PART 1A: PERIODIC N = 2 D_4 16-CELL 4-TORUS (Lambda = 0, 6 COUPLED COMPLEX MODES) ---')
  const torus = part1.periodicTorusAudit
  console.log(
    `  Counts: V=${torus.vertexCount}, E=${torus.edgeCount}, F=${torus.triangleCount}, T=${torus.tetrahedronCount}, S=${torus.simplexCount}, backgroundLapse=${torus.backgroundLapse}`,
  )
  console.log(
    `  Flat deficit max=${torus.flatSpaceMaximumDeficitModulus.toExponential(2)} | Flat |grad S|=${torus.flatSpaceGradientNorm.toExponential(2)} | Bordered 6x6/4x4 CM discrepancy=${torus.maximumBorderedCayleyMengerDiscrepancy.toExponential(2)}`,
  )
  console.log(
    `  Schlafli max residual (all 768 simplices, complex z)=${torus.maximumSimplexSchlafliResidualAcross768Simplices.toExponential(2)} | Complex-step grad err=${torus.maximumComplexStepGradientError.toExponential(2)} | Complex Cauchy-Riemann grad err=${torus.maximumComplexCauchyRiemannGradientError.toExponential(2)}`,
  )
  console.log(
    `  6x6 Hessian eigenvalues: [${torus.sixBySixHessianEigenvalues.map((value) => value.toFixed(4)).join(', ')}]`,
  )
  console.log(
    `  Gauge-fixed 5x5 eigenvalues: [${torus.gaugeFixedFiveByFiveHessianEigenvalues.map((value) => value.toFixed(4)).join(', ')}]`,
  )
  console.log(
    `  Physical spin-2 shear (+): [${torus.physicalShearEigenvalues.map((value) => value.toFixed(4)).join(', ')}] | Conformal GHP (-): ${torus.conformalNegativeEigenvalue.toFixed(4)} | Diffeomorphism zero mode: ${torus.diffeomorphismZeroModeEigenvalue.toExponential(2)}`,
  )
  console.log('')

  console.log('--- PART 1B: CLOSED 4D S^0 * (16-CELL) CONSTANT-CURVATURE SADDLE (partial beta_5, Lambda = 1) ---')
  const sphere = part1.closedFourSphereAudit
  console.log(
    `  Counts: V=${sphere.vertexCount}, E=${sphere.edgeCount}, F=${sphere.triangleCount}, S=${sphere.simplexCount} | s*=${sphere.analyticEquilateralSaddleSquaredLength.toFixed(6)} | |grad S|=${sphere.saddleGradientNorm.toExponential(2)}`,
  )
  console.log(
    `  Schlafli max residual (32 simplices)=${sphere.maximumSimplexSchlafliResidualAcross32Simplices.toExponential(2)} | Complex-step grad err=${sphere.maximumComplexStepGradientError.toExponential(2)}`,
  )
  console.log(
    `  40x40 Hessian decomposition: ${sphere.negativeModeCountOutOf40} conformal GHP negative mode (${sphere.conformalNegativeEigenvalue.toFixed(6)}), ${sphere.positiveModeCountOutOf40} positive shear/anisotropy modes [${sphere.positiveShearAnisotropyEigenvalueRange[0].toFixed(6)}, ${sphere.positiveShearAnisotropyEigenvalueRange[1].toFixed(6)}]`,
  )
  console.log('')

  console.log('--- PART 1C: TWO-SLAB 4D D_4 16-CELL LORENTZIAN DE SITTER BOUNCE (128 SIMPLICES -> 8 ORBITS) ---')
  const bounce = part1.cosmologyBounceAudit
  console.log(
    `  Manifold check: S_full=${bounce.fullSimplexCount} -> S_orbit=${bounce.reducedOrbitSimplexCount}, T_int=${bounce.interiorTetrahedronCount}, T_bdry=${bounce.boundaryTetrahedronCount}, badTets=${bounce.nonManifoldTetrahedronCount}`,
  )
  console.log(
    `  Saddle (r0=r2=${bounce.boundaryRadius}, Lambda=${bounce.cosmologicalConstant}): N*=${bounce.saddleLapse.toFixed(8)}, r_mid*=${bounce.saddleMiddleRadius.toFixed(8)}, S_L=${bounce.saddleLorentzianAction.toFixed(6)}, Re(I)=${bounce.saddleRealExponentResidual.toExponential(2)}, V_4=${bounce.saddleTotalFourVolumeImaginary.toFixed(5)}i`,
  )
  console.log(
    `  |grad S|=${bounce.saddleGradientNorm.toExponential(2)} | Full vs 8-orbit err=${bounce.fullVsReducedOrbitAgreementError.toExponential(2)} | Bordered CM err=${bounce.maximumBorderedCayleyMengerDiscrepancy.toExponential(2)} | Schlafli=${bounce.maximumSimplexSchlafliResidual.toExponential(2)} | Complex-step grad err=${bounce.maximumComplexStepGradientError.toExponential(2)}`,
  )
  console.log(
    `  4x4 Hessian eigenvalues (N, r_mid, q_1, q_2): [${bounce.fourByFourHessianEigenvalues.map((value) => value.toFixed(4)).join(', ')}] (positive=${bounce.positiveEigenvalueCount}, negative=${bounce.negativeEigenvalueCount})`,
  )
  console.log('')

  // --- PART 2 ---
  console.log('--- PART 2A: PURE HOLOMORPHIC FLOW INVARIANTS AND JACOBIAN TRANSPORT CHECK ---')
  for (const invariant of part2.pureFlowInvariants) {
    console.log(
      `  d=${invariant.dimension}: downMonotonic=${invariant.downwardRayMorseMonotonicVerified} (h_end=${invariant.downwardRayTerminalMorseHeight.toFixed(4)}, maxImDrift=${invariant.downwardRayMaximumImaginaryPhaseDrift.toExponential(2)}) | upMonotonic=${invariant.upwardRayMorseMonotonicVerified} (h_end=${invariant.upwardRayTerminalMorseHeight.toFixed(4)}, maxImDrift=${invariant.upwardRayMaximumImaginaryPhaseDrift.toExponential(2)}) | JacTransportVsFD=${invariant.jacobianTransportVsFiniteDifferenceError.toExponential(2)}`,
    )
  }
  console.log('')

  console.log('--- PART 2B: GENERALIZED THIMBLE FLOW M_T (d = 2, 3, 4), PHASE REWEIGHTING, & CAUCHY INVARIANCE ---')
  for (const audit of part2.dimensionAudits) {
    console.log(
      `  d=${audit.dimension} ${audit.activeVariablesLabel} [kappa=${audit.gravitationalCouplingKappa}, eta=${audit.oscillationToWidthRatio}]:`,
    )
    for (const row of audit.flowTimeRows) {
      console.log(
        `    T=${row.flowTime.toFixed(2)} (nodes=${row.quadratureNodesPerDimension}^${audit.dimension}): Z=(${formatComplex(row.partitionFunctionValue, 7)}), |<e^{i phi}>|=${row.averagePhaseModulus.toFixed(5)}, <V_4>=(${formatComplex(row.expectationFourVolumeImaginary, 5)}), <A_h>=(${formatComplex(row.expectationTriangleAreaModulus, 4)}), <s^2>=(${formatComplex(row.expectationSquaredScale, 6)}), min|V_4|=${row.minimumSimplexVolumeModulusOnManifold.toExponential(2)}`,
      )
    }
    console.log(
      `    Sign-problem cure: raw T=0 |<e^{i phi}>|=${audit.rawRealAxisAveragePhaseModulus.toFixed(5)} -> peak M_T=${audit.peakFlowedAveragePhaseModulus.toFixed(5)} (${audit.signProblemImprovementFactor.toFixed(2)}x improvement)`,
    )
    console.log(
      `    Cauchy invariance spreads across T=0..1.5: Z=${audit.maximumPartitionFunctionCauchyRelativeSpread.toExponential(2)}, <V_4>=${audit.maximumFourVolumeCauchyRelativeSpread.toExponential(2)}, <A_h>=${audit.maximumTriangleAreaCauchyRelativeSpread.toExponential(2)}, <s^2>=${audit.maximumSquaredScaleCauchyRelativeSpread.toExponential(2)}`,
    )
    console.log(
      `    Nonlinear shift vs quadratic Gaussian: |Z-Z_quad|/|Z|=${(100 * audit.nonlinearDeviationFromQuadraticGaussian).toFixed(3)}%, |<s^2>-<s^2>_quad|=${audit.nonlinearShiftInSquaredScale.toExponential(3)}`,
    )
  }
  console.log('')

  // --- PART 3 ---
  console.log('--- PART 3A: DIRECTIONAL BRANCH-LOCUS MAP AROUND REFERENCE LORENTZIAN BOUNCE SADDLE ---')
  for (const row of part3.directionalBranchLocusMapAtReferenceSaddle) {
    console.log(
      `  ${row.directionLabel.padEnd(42)}: d(A_h=0)=${row.distanceToTriangleLightconeZero.toFixed(4)} | d(V_4=0)=${row.distanceToFourSimplexVolumeZero.toFixed(4)} | nearest=${row.nearestSingularityType} (${row.nearestSingularityDistance.toFixed(4)})`,
    )
  }
  console.log(
    `  Nearest A_h=0=${part3.nearestTriangleLightconeDistanceAtReferenceSaddle.toFixed(4)}, nearest V_4=0=${part3.nearestFourSimplexZeroDistanceAtReferenceSaddle.toFixed(4)}, safe nonlinear radius=${part3.referenceSafeNonlinearRadius.toFixed(4)}, Taylor-predicted shear saddle=${part3.pureReggeTaylorPredictedShearSaddleDistance.toFixed(4)} (screened by A_h=0: ${part3.pureReggeSecondaryComplexSaddleScreenedByLightcone})`,
  )
  console.log('')

  console.log('--- PART 3B: COSMOLOGICAL CONSTANT SWEEP (EUCLIDEAN INSTANTON -> HORIZON FOLD -> BOUNCE -> PINCH) ---')
  for (const row of part3.curvatureSweepRows) {
    console.log(
      `  Lambda=${row.cosmologicalConstant.toFixed(2)} [${row.regime}]: N*=(${formatComplex(row.saddleLapse, 4)}), r_mid*=${row.saddleMiddleRadius.toFixed(4)}, d(A=0)=${row.distanceToNearestTriangleLightcone.toFixed(3)}, d(V4=0)=${row.distanceToNearestFourSimplexZero.toFixed(3)}, R_safe=${row.safeNonlinearRadius.toFixed(3)}, collision(kappa=4)=${row.dominantWeightBranchCollisionAtModerateCoupling}, kappa_safe=${row.criticalCouplingKappaForSafeDominantThimble.toFixed(2)}`,
    )
  }
  console.log('')

  console.log('--- PART 3C: ANISOTROPIC BOUNDARY SHEAR SWEEP AT Lambda = 8.5 ---')
  for (const row of part3.shearSweepRows) {
    console.log(
      `  q_bdry=${row.boundaryShear.toFixed(2)}: N*=${row.saddleLapse.toFixed(4)}, r_mid*=${row.saddleMiddleRadius.toFixed(4)}, q_1*=${row.saddleInteriorShear.toFixed(4)}, d(A=0)=${row.distanceToNearestTriangleLightcone.toFixed(3)}, d(V4=0)=${row.distanceToNearestFourSimplexZero.toFixed(3)}, R_safe=${row.safeNonlinearRadius.toFixed(3)}, collision(kappa=4)=${row.dominantWeightBranchCollisionAtModerateCoupling}`,
    )
  }
  console.log('')

  console.log('--- PART 3D: SHEAR-COUPLED 4D D_4 REGGE REAL STOKES-RAY CROSSING AUDIT ---')
  console.log(
    `  Exact Stokes ray cubic coupling g_{3, *} = ${part3.exactStokesRayCubicCoupling.toFixed(6)}, observed |Delta n_-| = ${part3.observedStokesJumpMagnitude}`,
  )
  for (const row of part3.shearCoupledStokesSweepRows) {
    console.log(
      `  ${row.regimeLabel.padEnd(28)} g3=${row.cubicShearCoupling.toFixed(2)}: z_-=(${formatComplex(row.lowerComplexSaddlePosition, 4)}), h_-=${row.lowerComplexSaddleMorseHeight.toFixed(4)}, dIm=${row.lowerComplexSaddleImaginaryDifferenceFromBounce.toFixed(4)}, n_-=${row.lowerComplexSaddleIntersectionNumber}, min|V4|=${row.minimumSimplexVolumeOnThimbles.toExponential(2)}, min|A|=${row.minimumTriangleAreaOnThimbles.toExponential(2)}, relErr=${row.relativeErrorAgainstIndependentContour.toExponential(2)}`,
    )
  }
  console.log('')

  // ===============================================================================================
  // FAIL-CLOSED HARD ASSERTIONS
  // ===============================================================================================

  // Part 1A assertions (Periodic N = 2 D_4 16-cell 4-torus)
  assertCondition(
    torus.vertexCount === 32 &&
      torus.simplexCount === 768 &&
      torus.flatSpaceMaximumDeficitModulus < 1e-12 &&
      torus.flatSpaceGradientNorm < 1e-12,
    `Periodic N=2 D_4 torus must have 768 simplices, flat deficits < 1e-12, and flat |grad S| < 1e-12`,
  )
  assertCondition(
    torus.maximumBorderedCayleyMengerDiscrepancy < 1e-12 &&
      torus.maximumSimplexSchlafliResidualAcross768Simplices < 1e-13 &&
      torus.maximumComplexStepGradientError < 1e-10 &&
      torus.maximumComplexCauchyRiemannGradientError < 1e-9,
    `Periodic N=2 D_4 torus must satisfy bordered CM (<1e-12), Schlafli (<1e-13 across all 768 simplices), and complex-step gradient (<1e-10)`,
  )
  assertCondition(
    torus.physicalShearEigenvalues[0]! > 10 &&
      torus.physicalShearEigenvalues[1]! > 3 &&
      torus.conformalNegativeEigenvalue < -50 &&
      Math.abs(torus.diffeomorphismZeroModeEigenvalue) < 1e-9 &&
      Math.abs(torus.diffeomorphismZeroModeEigenvalue) /
        Math.abs(torus.conformalNegativeEigenvalue) <
        1e-11,
    `Periodic D_4 6x6 Hessian must cleanly separate positive spin-2 shear, negative conformal GHP, and exact zero diffeomorphism mode (got diff=${torus.diffeomorphismZeroModeEigenvalue})`,
  )
  assertCondition(
    torus.gaugeFixedFiveByFiveHessianEigenvalues.every((value) => Math.abs(value) > 0.1),
    'Gauge-fixed 5x5 periodic D_4 Hessian must have zero residual null modes',
  )

  // Part 1B assertions (Closed 4D S^0 * (16-cell) constant-curvature saddle)
  assertCondition(
    sphere.simplexCount === 32 &&
      sphere.saddleGradientNorm < 1e-12 &&
      sphere.maximumSimplexSchlafliResidualAcross32Simplices < 1e-13 &&
      sphere.maximumComplexStepGradientError < 1e-10 &&
      sphere.negativeModeCountOutOf40 === 1 &&
      sphere.positiveModeCountOutOf40 === 39,
    'Closed S^0 * (16-cell) saddle must satisfy stationarity, Schlafli (<1e-13), complex-step gradient, and 1 negative vs 39 positive 40x40 Hessian modes',
  )

  // Part 1C assertions (Two-slab 4D D_4 16-cell Lorentzian de Sitter bounce saddle)
  assertCondition(
    bounce.fullSimplexCount === 128 &&
      bounce.reducedOrbitSimplexCount === 8 &&
      bounce.nonManifoldTetrahedronCount === 0 &&
      bounce.fullVsReducedOrbitAgreementError < 1e-13,
    'Two-slab 16-cell cosmology must be a valid 128-simplex manifold with bit-exact 8-orbit reduction (<1e-13)',
  )
  assertCondition(
    bounce.saddleGradientNorm < 1e-11 &&
      bounce.saddleRealExponentResidual < 1e-11 &&
      bounce.maximumBorderedCayleyMengerDiscrepancy < 1e-12 &&
      bounce.maximumSimplexSchlafliResidual < 1e-13 &&
      bounce.maximumComplexStepGradientError < 1e-10 &&
      bounce.positiveEigenvalueCount === 1 &&
      bounce.negativeEigenvalueCount === 3,
    `Lorentzian bounce saddle must satisfy stationarity, pure imaginary I=+i S_L, Schlafli (<1e-13), complex-step (<1e-10), and indefinite (-,-,-,+) 4x4 Hessian`,
  )

  // Part 2 assertions (Multi-variable holomorphic flow, Jacobian transport, sign cure, Cauchy invariance)
  for (const invariant of part2.pureFlowInvariants) {
    assertCondition(
      invariant.downwardRayMorseMonotonicVerified &&
        invariant.downwardRayTerminalMorseHeight < -0.05 &&
        invariant.downwardRayMaximumImaginaryPhaseDrift < 1e-11 &&
        invariant.upwardRayMorseMonotonicVerified &&
        invariant.upwardRayTerminalMorseHeight > 0.05 &&
        invariant.upwardRayMaximumImaginaryPhaseDrift < 1e-11 &&
        invariant.jacobianTransportVsFiniteDifferenceError < 1e-7,
      `d=${invariant.dimension} pure holomorphic flow must verify upward/downward Morse monotonicity, constant phase (<1e-11), and Jacobian transport vs FD (<1e-7)`,
    )
  }
  for (const audit of part2.dimensionAudits) {
    assertCondition(
      audit.rawRealAxisAveragePhaseModulus < 0.25 &&
        audit.peakFlowedAveragePhaseModulus > 0.92 &&
        audit.signProblemImprovementFactor > 4.0,
      `d=${audit.dimension} generalized thimble must cure severe sign problem (raw=${audit.rawRealAxisAveragePhaseModulus}, peak=${audit.peakFlowedAveragePhaseModulus})`,
    )
    assertCondition(
      audit.maximumPartitionFunctionCauchyRelativeSpread < 1e-4 &&
        audit.maximumFourVolumeCauchyRelativeSpread < 1e-4 &&
        audit.maximumTriangleAreaCauchyRelativeSpread < 1e-4 &&
        audit.maximumSquaredScaleCauchyRelativeSpread < 1e-4,
      `d=${audit.dimension} Cauchy contour invariance across T=0..1.5 must hold to <1e-4 (got Z=${audit.maximumPartitionFunctionCauchyRelativeSpread}, V4=${audit.maximumFourVolumeCauchyRelativeSpread}, A=${audit.maximumTriangleAreaCauchyRelativeSpread}, s^2=${audit.maximumSquaredScaleCauchyRelativeSpread})`,
    )
    assertCondition(
      audit.nonlinearDeviationFromQuadraticGaussian > 1e-4,
      `d=${audit.dimension} must exhibit genuine nonlinear Regge deviation beyond the quadratic Gaussian approximation`,
    )
    for (const row of audit.flowTimeRows) {
      assertCondition(
        row.minimumSimplexVolumeModulusOnManifold > 1e-3 &&
          row.minimumTriangleAreaModulusOnManifold > 1e-2,
        `d=${audit.dimension} T=${row.flowTime} flowed manifold must stay strictly away from V_4=0 and A_h=0 branch cuts`,
      )
    }
  }

  // Part 3 assertions (Branch-point loci, Euclidean-to-Lorentzian transition, Stokes jump, safe radius)
  assertCondition(
    part3.nearestTriangleLightconeDistanceAtReferenceSaddle > 0.2 &&
      part3.nearestTriangleLightconeDistanceAtReferenceSaddle < 0.6 &&
      part3.nearestFourSimplexZeroDistanceAtReferenceSaddle > 0.3 &&
      part3.referenceSafeNonlinearRadius > 0.15 &&
      part3.pureReggeSecondaryComplexSaddleScreenedByLightcone,
    'Reference bounce saddle must exhibit finite V_4=0 and A_h=0 branch distances screening pure Taylor secondary saddles',
  )
  const euclideanRows = part3.curvatureSweepRows.filter(
    (row) => row.regime === 'sub-horizon-euclidean-instanton-pair',
  )
  const lorentzianRows = part3.curvatureSweepRows.filter(
    (row) => row.regime === 'super-horizon-lorentzian-bounce',
  )
  assertCondition(
    euclideanRows.length === 3 &&
      euclideanRows.every(
        (row) =>
          Math.abs(row.saddleLapse.realPart) < 1e-12 &&
          row.saddleLapse.imaginaryPart > 0.3 &&
          row.saddleMiddleRadius > 1.5 &&
          Math.abs(row.saddleActionExponent.imaginaryPart) < 1e-10,
      ),
    'Sub-horizon Lambda < 3.845 must yield purely imaginary lapse (Euclidean S^4 belt instanton pair) with Im(I) = 0',
  )
  const highCurvatureRow = lorentzianRows[lorentzianRows.length - 1]!
  const moderateCurvatureRow = lorentzianRows.find(
    (row) => Math.abs(row.cosmologicalConstant - 8.5) < 1e-9,
  )!
  assertCondition(
    highCurvatureRow.safeNonlinearRadius < 0.5 * moderateCurvatureRow.safeNonlinearRadius &&
      highCurvatureRow.dominantWeightBranchCollisionAtModerateCoupling,
    'Strong curvature (Lambda = 16.0) must collapse safe nonlinear radius and drive moderate-coupling thimbles into branch cuts',
  )
  assertCondition(
    part3.observedStokesJumpMagnitude === 1,
    `Shear-coupled 4D D_4 Regge sweep across g_{3, *} must observe exact Stokes jump |Delta n_-| = 1 (got ${part3.observedStokesJumpMagnitude})`,
  )
  for (const row of part3.shearCoupledStokesSweepRows) {
    assertCondition(
      !row.thimbleCollidedWithBranchCut &&
        row.minimumSimplexVolumeOnThimbles > 1e-2 &&
        row.minimumTriangleAreaOnThimbles > 1e-2,
      `Stokes sweep row ${row.regimeLabel} must stay strictly inside branch-free analytic Regge disk`,
    )
    if (row.regimeLabel !== 'exact-stokes-ray') {
      assertCondition(
        row.relativeErrorAgainstIndependentContour < 1e-4,
        `Stokes sweep row ${row.regimeLabel} thimble sum must match independent rotated contour to <1e-4 (got ${row.relativeErrorAgainstIndependentContour})`,
      )
    } else {
      assertCondition(
        Math.abs(row.lowerComplexSaddleImaginaryDifferenceFromBounce) < 1e-9,
        `Exact Stokes ray must satisfy Im(I(z_-)) - Im(I(0)) = 0 to <1e-9 (got ${row.lowerComplexSaddleImaginaryDifferenceFromBounce})`,
      )
    }
  }

  console.log('ALL ASSERTIONS PASSED (0 failures).')
}

main()
