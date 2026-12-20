// =================================================================================================
// EXECUTABLE VERIFIER: DYNAMICAL BACKREACTING D_4 HORIZON EVAPORATION, BARE D_4 LOGARITHMIC
// ENTROPY, BAHR-DITTRICH LEVEL-3 DOME REFINEMENT, CURVED OFF-CENTER GRIBOV HORIZON,
// AND COMPLEXIFIED MULTI-SHEET RIEMANN REGGE CONTINUATION LABORATORY
// =================================================================================================
//
// Run directly:
//   npx tsx --tsconfig tsconfig.json test/verify/backreacting-d4-horizon-and-level3-regge-gribov-lab.ts
// =================================================================================================

import {
  ComplexNumber,
  runBackreactingD4HorizonAndLevel3ReggeGribovLab,
} from '../../code/physics/backreacting-d4-horizon-and-level3-regge-gribov-lab'

let passedAssertions = 0

function assertCondition(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`FAIL: ${message}`)
  }
  passedAssertions += 1
}

function formatComplex(value: ComplexNumber, digits = 6): string {
  const sign = value.imaginaryPart >= 0 ? '+' : '-'
  return `${value.realPart.toFixed(digits)} ${sign} ${Math.abs(value.imaginaryPart).toFixed(digits)}i`
}

function main(): void {
  const startedMilliseconds = performance.now()
  const report = runBackreactingD4HorizonAndLevel3ReggeGribovLab()
  const elapsedSeconds = (performance.now() - startedMilliseconds) / 1000

  const exp1 = report.experiment1HorizonAndLogEntropy
  const exp2 = report.experiment2Level3AndGribov
  const exp3 = report.experiment3MultiSheetRiemann
  const disclosure = report.disclosure

  console.log(
    '=================================================================================================',
  )
  console.log(
    'BACKREACTING D_4 HORIZON, BARE D_4 LOG ENTROPY, LEVEL-3 REGGE GRIBOV, AND MULTI-SHEET RIEMANN LAB',
  )
  console.log(
    '=================================================================================================',
  )
  console.log('')

  // --- EXPERIMENT 1 ---
  console.log('--- EXPERIMENT 1A: DYNAMICAL BACKREACTING D_4 HORIZON EVAPORATION (10 QUBITS, DIM 1024) ---')
  console.log(
    `  Initial qubits=${exp1.initialHorizonQubits} (dim=${exp1.hilbertDimension}) | max gate ||U^dag U - I||=${exp1.maximumGateUnitarityError.toExponential(2)} | max dual S_rad err=${exp1.maximumDualMethodEntropyError.toExponential(2)} | max dual S_2 err=${exp1.maximumDualMethodRenyiTwoError.toExponential(2)} | max trace norm err=${exp1.maximumReducedTraceNormalizationError.toExponential(2)}`,
  )
  console.log(
    `  Page time shift: t_Page(gamma=1.0)=${exp1.pageTimeBackreacting.toFixed(6)} < t_Page(gamma=0.5)=${exp1.pageTimeIntermediateBackreacting.toFixed(6)} < t_Page(static gamma=0)=${exp1.pageTimeStaticControl.toFixed(6)} (advance=${(100 * exp1.pageTimeRelativeAdvanceFraction).toFixed(2)}%)`,
  )
  console.log(
    `  Peak S_rad=${exp1.peakUnitaryEntropyNats.toFixed(6)} nats (Page=${exp1.peakPageFormulaNats.toFixed(6)}) | Final unitary S_rad=${exp1.finalUnitaryEntropyNats.toExponential(2)}, S_2=${exp1.finalRenyiTwoNats.toExponential(2)} | Thermal Hawking control S_rad=${exp1.finalThermalHawkingControlNats.toFixed(6)} nats`,
  )
  for (const step of exp1.evaporationSteps) {
    console.log(
      `    k=${String(step.emissionIndex).padStart(2)} (N_H=${String(step.remainingHorizonQubits).padStart(2)}, A=${step.backreactingHorizonArea.toFixed(1).padStart(4)}): t_back=${step.backreactingCoordinateTime.toFixed(4)}, t_stat=${step.staticCoordinateTime.toFixed(4)} | S_rad=${step.radiationEntropyJacobiNats.toFixed(5)} (SVD diff=${step.radiationEntropyDualMethodError.toExponential(1)}), S_2=${step.renyiTwoJacobiNats.toFixed(5)} (SVD diff=${step.renyiTwoDualMethodError.toExponential(1)}), Page=${step.analyticalPageEntropyNats.toFixed(5)}, Hawking=${step.thermalHawkingControlNats.toFixed(5)}`,
    )
  }
  console.log('')

  console.log('--- EXPERIMENT 1B: HAYDEN-PRESKILL MUTUAL INFORMATION I(A : R, B) & SCRAMBLING DEPTH ---')
  console.log(
    `  Unscrambled control (0 layers, k=3): I=${exp1.unscrambledControlMutualInformationBits.toFixed(6)} bits | Scrambled (7 layers): k=3 -> ${exp1.scrambledMutualInformationAtThreeLateBits.toFixed(6)} bits, k=4 -> ${exp1.scrambledMutualInformationAtFourLateBits.toFixed(6)} bits | layers to 90% plateau=${exp1.scramblingLayersToNinetyPercent}`,
  )
  for (const step of exp1.haydenPreskillSteps) {
    console.log(
      `    k_late=${step.releasedLateQubits} (N_H=${step.remainingHorizonQubits}): S(A)=${step.entropyReferenceBits.toFixed(5)}, S(R,B)=${step.entropyRadiationAndEarlyBits.toFixed(5)}, S(A,R,B)=${step.entropyJointBits.toFixed(5)}, I(A:R,B)=${step.mutualInformationBits.toFixed(6)} bits (dual err=${step.dualMethodEntropyErrorBits.toExponential(1)})`,
    )
  }
  console.log(
    `  Scrambling depth curve (k=3): ${exp1.scramblingDepthCurve.map((point) => `L${point.circuitLayers}=${point.mutualInformationAtThreeLateBits.toFixed(4)}`).join(', ')}`,
  )
  console.log('')

  console.log('--- EXPERIMENT 1C: PLANCK-CELL D_4 HORIZON REMNANT DISCRETE ECHO COMB ---')
  for (const row of exp1.remnantEchoRows) {
    console.log(
      `    L_cav=${row.cavityLength}: Delta_omega=${row.frequencyCombSpacing.toFixed(6)}, T_echo=${row.timeDomainEchoPeriod.toFixed(4)}, (Delta_omega * T_echo)/(2*pi)=${row.dualityProductOverTwoPi.toFixed(5)} | remnant peak=${row.remnantEchoPeakAmplitude.toFixed(5)} vs absorbing control=${row.absorbingControlPeakAmplitude.toFixed(5)}`,
    )
  }
  console.log('')

  console.log('--- EXPERIMENT 1D: BARE D_4 HEAT KERNEL, SPHERICAL LOG ENTROPY, SEN & b_2loop ---')
  console.log(
    `  128-site periodic D_4 torus real-space vs momentum heat-kernel err=${exp1.torusRealSpaceVsMomentumHeatKernelError.toExponential(2)}`,
  )
  console.log(
    `  D_4 asymptotic c_1 Richardson=${exp1.richardsonAsymptoticFirstCoefficientD4.toFixed(6)} vs exact sqrt(2)/4=${exp1.exactTheoreticalFirstCoefficientD4.toFixed(6)}`,
  )
  for (const row of exp1.heatKernelRows) {
    console.log(
      `    t=${row.properTime.toFixed(1)}: K_D4=${row.heatKernelD4Fine.toExponential(6)} (grid conv=${row.gridConvergenceError.toExponential(1)}), (4pi t)^2 K_D4=${row.rescaledFourPiTSquaredD4.toFixed(6)} (1+c1/t=${row.analyticExpansionLeadingOrder.toFixed(6)}) | Z^4 vs Bessel err=${row.cubicAnalyticDiscrepancy.toExponential(2)}`,
    )
  }
  console.log('  Spherical 3+1D entanglement entropy S(R) across R in {4, 6, 8, 10, 12}:')
  for (const row of exp1.sphericalEntropyRows) {
    console.log(
      `    R=${String(row.cutRadius).padStart(2)} (R_eff=${row.effectiveMidpointRadius.toFixed(1).padStart(4)}): S_bare=${row.bareRadialEntropyFine.toFixed(6)} (res shift=${row.resolutionShiftBare.toExponential(1)}), S_D4=${row.d4DispersionEntropyFine.toFixed(6)} (res shift=${row.resolutionShiftD4.toExponential(1)})`,
    )
  }
  console.log(
    `  Extracted bare radial: alpha_A=[${exp1.extractedAreaCoefficientBareWindow1.toFixed(6)}, ${exp1.extractedAreaCoefficientBareWindow2.toFixed(6)}], c_log=[${exp1.extractedLogCoefficientBareWindow1.toFixed(6)}, ${exp1.extractedLogCoefficientBareWindow2.toFixed(6)}] (target -1/90=${exp1.flatSphereScalarAnomalyTarget.toFixed(6)})`,
  )
  console.log(
    `  Extracted D_4 dispersion: alpha_A=[${exp1.extractedAreaCoefficientD4Window1.toFixed(6)}, ${exp1.extractedAreaCoefficientD4Window2.toFixed(6)}], c_log=[${exp1.extractedLogCoefficientD4Window1.toFixed(6)}, ${exp1.extractedLogCoefficientD4Window2.toFixed(6)}]`,
  )
  console.log('  Sen 4D Schwarzschild 1-loop logarithmic black-hole entropy coefficients:')
  for (const row of exp1.senComparisons) {
    console.log(
      `    ${row.spinSector.padEnd(24)}: exact=${row.exactRationalLabel.padStart(7)} (${row.continuumSenSchwarzschildCoefficient.toFixed(6)}), trace=${row.matrixTraceComputedValue.toFixed(6)} (err=${row.matrixTraceError.toExponential(1)})`,
    )
  }
  console.log(
    `  Schwarzschild microcanonical rotational shift=${exp1.schwarzschildMicrocanonicalShift.toFixed(3)} -> total=${exp1.gravitonMicrocanonicalCoefficient.toFixed(6)} (77/90=${(77 / 90).toFixed(6)})`,
  )
  console.log(
    `  Bare 1-loop tadpole: I_D4=${exp1.bareTadpoleIntegralD4.toFixed(8)}, I_Z4=${exp1.bareTadpoleIntegralCubic.toFixed(8)} (vs exact Watson err=${exp1.cubicWatsonReferenceError.toExponential(2)})`,
  )
  console.log(
    `  Bare 2-loop finite-cutoff: fig8_D4=${exp1.twoLoopFigureEightD4.toFixed(8)}, fig8_Z4=${exp1.twoLoopFigureEightCubic.toFixed(8)}`,
  )
  console.log(
    `  Exact 4D 2-loop lattice vacuum sunset sum_x [G(x; m=0.5)]^3: D_4(L=12,16,20)=[${exp1.twoLoopSunsetFiniteCutoffD4L12.toFixed(8)}, ${exp1.twoLoopSunsetFiniteCutoffD4.toFixed(8)}, ${exp1.twoLoopSunsetFiniteCutoffD4L20.toFixed(8)}] (16->20 err=${exp1.twoLoopSunsetGridConvergenceError.toExponential(2)}) | Z^4(L=12,16,20)=[${exp1.twoLoopSunsetFiniteCutoffCubicL12.toFixed(8)}, ${exp1.twoLoopSunsetFiniteCutoffCubic.toFixed(8)}, ${exp1.twoLoopSunsetFiniteCutoffCubicL20.toFixed(8)}] (16->20 err=${exp1.twoLoopSunsetGridConvergenceErrorCubic.toExponential(2)})`,
  )
  console.log(
    `  4D sunset triple check: L=4 FFT vs O(L^8) mom-sum err(D_4=${exp1.twoLoopSunsetDualMomentumCheckErrorD4L4.toExponential(2)}, Z^4=${exp1.twoLoopSunsetDualMomentumCheckErrorCubicL4.toExponential(2)}), D_4 odd-site res=${exp1.twoLoopSunsetOddSiteResidualD4L16.toExponential(2)}, L=4 Green eq res=${exp1.twoLoopSunsetGreenEquationResidualD4L4.toExponential(2)}, G(0) vs tadpole err=${exp1.twoLoopSunsetTadpoleMatchErrorD4L16.toExponential(2)}`,
  )
  console.log('')

  // --- EXPERIMENT 2 ---
  console.log('--- EXPERIMENT 2A: BAHR-DITTRICH LEVEL-3 DOME REFINEMENT (LEVEL 0 -> 1 -> 2 -> 3) ---')
  console.log(
    `  Reference curved star: target epsilon_0=${exp2.referenceTargetDeficit.toFixed(2)} rad, K=${exp2.referenceCurvatureK.toFixed(6)}`,
  )
  console.log('  Conforming 4D Kuhn-Freudenthal on-shell radial dome (S^4(K), Lambda = 3K, weyl = 0):')
  for (const level of exp2.kuhnConstantCurvatureLevels) {
    console.log(
      `    ${level.levelLabel.padEnd(28)} (depth=${level.refinementDepth}, S=${String(level.simplexCount).padStart(4)}, E_fine=${String(level.fineEdgeCount).padStart(4)}, N_z=${String(level.domeFreedomCount).padStart(3)}, V_fine=${String(level.totalFineVertexCount).padStart(3)}, badTets=${level.nonManifoldTetrahedronCount}): |g_z|=${level.fineGradientNorm.toExponential(2)}, |g_c|=${level.coarseGradientNorm.toExponential(2)}, SchurVsFD=${level.schurVsFiniteDifferenceError.toExponential(2)}, |lam_g|=${level.gaugeQuadraticMeanEigenvalue.toExponential(4)}, ratio=${level.gaugeToPhysicalRatio.toExponential(3)}, supp=${level.suppressionFactorVersusBare.toFixed(3)}x`,
    )
  }
  console.log('  Conforming 4D Kuhn-Freudenthal on-shell radial dome (inhomogeneous Weyl star, Lambda = 3K, weyl = 0.02):')
  for (const level of exp2.kuhnInhomogeneousWeylLevels) {
    console.log(
      `    ${level.levelLabel.padEnd(28)} (depth=${level.refinementDepth}, S=${String(level.simplexCount).padStart(4)}, N_z=${String(level.domeFreedomCount).padStart(3)}, V_fine=${String(level.totalFineVertexCount).padStart(3)}): |g_z|=${level.fineGradientNorm.toExponential(2)}, |g_c|=${level.coarseGradientNorm.toExponential(2)}, SchurVsFD=${level.schurVsFiniteDifferenceError.toExponential(2)}, |lam_g|=${level.gaugeQuadraticMeanEigenvalue.toExponential(4)}, ratio=${level.gaugeToPhysicalRatio.toExponential(3)}, supp=${level.suppressionFactorVersusBare.toFixed(3)}x`,
    )
  }
  console.log('  Paired negative control (barycenter-only recursive 1-5 Pachner dome, pancake collapse at Level 3):')
  for (const level of exp2.barycenterOneFivePancakeControlLevels) {
    console.log(
      `    ${level.levelLabel.padEnd(28)} (depth=${level.refinementDepth}, S=${String(level.simplexCount).padStart(4)}, N_z=${String(level.domeFreedomCount).padStart(3)}): |g_z|=${level.fineGradientNorm.toExponential(2)}, |lam_g|=${level.gaugeQuadraticMeanEigenvalue.toExponential(4)}, ratio=${level.gaugeToPhysicalRatio.toExponential(3)}, supp=${level.suppressionFactorVersusBare.toFixed(3)}x`,
    )
  }
  console.log(
    `  Kuhn S^4(K) monotone=${exp2.monotoneKuhnConstantCurvatureLevels0To3}, L3 suppression=${exp2.kuhnConstantCurvatureLevel3Suppression.toFixed(3)}x (slope=${exp2.kuhnConstantCurvatureConvergenceSlope.toFixed(3)}) | Kuhn Weyl monotone=${exp2.monotoneKuhnInhomogeneousLevels0To3}, L3 suppression=${exp2.kuhnInhomogeneousLevel3Suppression.toFixed(3)}x | 1-5 pancake L3 breakdown=${exp2.pancakeControlLevel3BreakdownFactor.toFixed(3)}x`,
  )
  console.log('')

  console.log('--- EXPERIMENT 2B: CURVED OFF-CENTER DISCRETE FADDEEV-POPOV & GRIBOV HORIZON ON S^4(K = 4s) ---')
  console.log(
    `  Analytical vs FD Delta_FP err=${exp2.analyticalVsFiniteDifferenceFaddeevPopovError.toExponential(2)} | max LDL vs Jacobi det err=${exp2.maximumDualMethodDeterminantError.toExponential(2)} | Sylvester inertia exact=${exp2.sylvesterInertiaExactAgreementAllPoints} | skipped LDL pivots=${exp2.totalSkippedLdlPivotCount}`,
  )
  console.log(
    `  Discrete Gribov horizon: s_G=${exp2.gribovHorizonCurvatureAmplitude.toFixed(10)} (K_G=4*s_G=${exp2.gribovHorizonSectionalCurvatureK.toFixed(8)}), |lambda_min(s_G)|=${exp2.gribovHorizonLowestEigenvalueResidual.toExponential(2)}, mean deficit(s_G)=${exp2.gribovHorizonDeficitRadians.toFixed(5)} rad`,
  )
  for (const row of exp2.gribovSweepRows) {
    console.log(
      `    s=${row.curvatureAmplitude.toFixed(2)}: meanEps=${row.meanInteriorDeficitRadians.toFixed(4)}, |xi*|=${row.offCenterSliceShiftNorm.toFixed(5)}, |chi|=${row.sliceConstraintResidual.toExponential(1)} | lam_min=${row.lowestEigenvalueJacobi.toFixed(5)}, minPivot=${row.minimumLdlPivot.toFixed(5)}, det=${row.determinantJacobi.toFixed(5)} (LDL err=${row.determinantDualMethodError.toExponential(1)}), pos=(${row.positiveEigenvalueCount}/${row.positiveLdlPivotCount}), inside=${row.insideFirstGribovRegion}`,
    )
  }
  console.log(
    `  Post-horizon Gribov copies at s=${exp2.postHorizonProbeCurvature.toFixed(4)} (Poincare-Hopf sum=${exp2.poincareHopfIndexSum}, raw orbit W_signed=${exp2.postHorizonRawOrbitSignedWeight.toFixed(10)}, W_unsigned=${exp2.postHorizonRawOrbitUnsignedWeight.toFixed(10)}):`,
  )
  for (const copy of exp2.postHorizonGribovCopies) {
    console.log(
      `    ${copy.copyLabel.padEnd(24)}: |xi|=${copy.shiftNorm.toFixed(5)}, |chi|=${copy.constraintResidual.toExponential(1)}, det=${copy.determinantValue.toFixed(5)} (sgn=${copy.determinantSign >= 0 ? '+1' : '-1'}), lam_min=${copy.lowestEigenvalue.toFixed(5)}`,
    )
  }
  console.log(
    `  Inside Gribov (s=${exp2.insideGribovCurvatureCenter.toFixed(2)}): |xi*_1 - xi*_2| in [${exp2.insideMinGaugeSliceSeparation.toFixed(5)}, ${exp2.insideMaxGaugeSliceSeparation.toFixed(5)}], |det1/det2| in [${exp2.insideMinDeterminantRatio.toFixed(4)}, ${exp2.insideMaxDeterminantRatio.toFixed(4)}], SO(5) isometry err=${exp2.insideMaxSo5IsometryError.toExponential(2)}`,
  )
  console.log(
    `  Inside Gribov WITH det Delta_FP (raw orbit): G1 vs G2 rel err: <V4>=${exp2.insideGaugeRelativeErrorFourVolume.toExponential(2)}, <Ah>=${exp2.insideGaugeRelativeErrorTriangleArea.toExponential(2)}, Var(q)=${exp2.insideGaugeRelativeErrorShearVariance.toExponential(2)}`,
  )
  console.log(
    `  Inside Gribov WITHOUT |det Delta_FP| control: G1 vs G2 breakdown: <V4>=${(100 * exp2.insideNoDetControlErrorFourVolume).toFixed(2)}%, <Ah>=${(100 * exp2.insideNoDetControlErrorTriangleArea).toFixed(2)}%, Var(q)=${(100 * exp2.insideNoDetControlErrorShearVariance).toFixed(2)}%`,
  )
  console.log(
    `  Across Gribov naive single-branch control (s=${exp2.acrossHorizonCurvatureCenter.toFixed(2)}): breakdown: <V4>=${(100 * exp2.acrossHorizonBreakdownFourVolume).toFixed(2)}%, <Ah>=${(100 * exp2.acrossHorizonBreakdownTriangleArea).toFixed(2)}%, Var(q)=${(100 * exp2.acrossHorizonBreakdownShearVariance).toFixed(2)}%`,
  )
  console.log(
    `  Across Gribov naive unsigned 3-copy control (s=${exp2.acrossHorizonCurvatureCenter.toFixed(2)}): breakdown: <V4>=${(100 * exp2.acrossHorizonUnsignedBreakdownFourVolume).toFixed(2)}%, <Ah>=${(100 * exp2.acrossHorizonUnsignedBreakdownTriangleArea).toFixed(2)}%, Var(q)=${(100 * exp2.acrossHorizonUnsignedBreakdownShearVariance).toFixed(2)}%`,
  )
  console.log('')

  // --- EXPERIMENT 3 ---
  console.log('--- EXPERIMENT 3: COMPLEXIFIED MULTI-SHEET RIEMANN CONTINUATION PAST A_h=0 AND V_4=0 ---')
  console.log(
    `  Exact branch points: z_A1=${exp3.areaBranchPointLocation.toFixed(10)} (A_h=0), z_tet1=${exp3.tetrahedronBranchPointLocation.toFixed(10)} (V_3=0 / b_22=0), z_V1=${exp3.volumeBranchPointLocation.toFixed(10)} (V_4=0) | exact 10-hinge Schlafli dI/dz rel err=${exp3.exactTenHingeSchlafliDerivativeError.toExponential(2)}`,
  )
  for (const row of exp3.monodromyRows) {
    console.log(
      `    Monodromy [${row.branchPointLabel.padEnd(15)} at ${row.branchPointLocation.toFixed(6)}, r=${row.loopRadius}]: wind(2pi)=${(row.phaseWindingAfterTwoPiRadians / Math.PI).toFixed(6)}*pi, wind(4pi)=${(row.phaseWindingAfterFourPiRadians / Math.PI).toFixed(6)}*pi | signFlipErr(2pi)=${row.signFlipErrorAtTwoPi.toExponential(2)}, returnErr(4pi)=${row.returnToSheetOneErrorAtFourPi.toExponential(2)}, actionErr(4pi)=${row.actionReturnErrorAtFourPi.toExponential(2)} | R_2 Cauchy(4pi)=${row.multiSheetFourPiCauchyIntegralModulus.toExponential(2)} vs principal-sqrt jump=${row.principalBranchJumpDiscontinuity.toFixed(4)}, Cauchy=${row.principalBranchFourPiCauchyResidual.toExponential(2)}`,
    )
  }
  console.log('  Zero-regulator (alpha = 0) Lorentzian Regge partition function Z(Lambda):')
  for (const row of exp3.partitionRows) {
    console.log(
      `    Lambda=${String(row.cosmologicalConstant).padStart(2)}: z*=${row.realSaddleLocation.toFixed(7)} (|dI|=${row.saddleGradientResidual.toExponential(1)}, dist_A=${row.distanceToAreaBranchPoint.toFixed(5)}), sheetA=${row.rightWingSheetSignA >= 0 ? '+1' : '-1'}, mono=${row.thimbleMorseMonotonicVerified}, phaseDrift=${row.thimbleMaximumImaginaryPhaseDrift.toExponential(1)} | Z_thimble=(${formatComplex(row.partitionFunctionThimbleFlowFine, 6)}), Z_contour=(${formatComplex(row.partitionFunctionDeformedContourFine, 6)}) | dualErr=${row.dualMethodPartitionRelativeError.toExponential(2)}, RK4conv=${row.thimbleRk4StepConvergenceError.toExponential(2)}, GLconv=${row.contourQuadratureConvergenceError.toExponential(2)} | naiveSqrtErr=${(100 * row.naivePrincipalBranchRelativeError).toFixed(2)}%`,
    )
  }
  console.log('')

  // --- DISCLOSURE ---
  console.log('--- PARAMETER, REGULATOR, AND SCOPE DISCLOSURE ---')
  console.log(
    `  k_continuous=${disclosure.fittedContinuousParameterCount}, k_discrete=${disclosure.fittedDiscreteChoiceCount}, independent_observables=${disclosure.independentObservableCount}`,
  )
  console.log(`  Units: ${disclosure.unitSystem}`)
  console.log(`  Signature: ${disclosure.metricSignature}`)
  for (const line of disclosure.regulatorsAndTolerances) {
    console.log(`  Regulator: ${line}`)
  }
  for (const boundary of disclosure.explicitDoesNotProveBoundaries) {
    console.log(`  Does not prove: ${boundary}`)
  }
  console.log('')

  // ===============================================================================================
  // FAIL-CLOSED HARD ASSERTIONS
  // ===============================================================================================

  // Experiment 1A assertions
  assertCondition(
    exp1.hilbertDimension === 1024 && exp1.maximumGateUnitarityError < 1e-13,
    `Exp 1A exact D_4 cyclotomic gates must be unitary to < 1e-13 (got ${exp1.maximumGateUnitarityError})`,
  )
  assertCondition(
    exp1.maximumDualMethodEntropyError < 1e-12 &&
      exp1.maximumDualMethodRenyiTwoError < 1e-12 &&
      exp1.maximumReducedTraceNormalizationError < 1e-12,
    `Exp 1A dual Jacobi vs direct SVD entropies must agree to < 1e-12 (got S=${exp1.maximumDualMethodEntropyError}, S2=${exp1.maximumDualMethodRenyiTwoError})`,
  )
  assertCondition(
    exp1.pageTimeBackreacting < exp1.pageTimeIntermediateBackreacting &&
      exp1.pageTimeIntermediateBackreacting < exp1.pageTimeStaticControl &&
      exp1.pageTimeRelativeAdvanceFraction > 0.08,
    `Exp 1A backreaction must strictly advance Page time (got back=${exp1.pageTimeBackreacting}, static=${exp1.pageTimeStaticControl})`,
  )
  assertCondition(
    exp1.peakUnitaryEntropyNats > 2.8 &&
      exp1.finalUnitaryEntropyNats < 1e-12 &&
      exp1.finalRenyiTwoNats < 1e-12 &&
      exp1.finalThermalHawkingControlNats > 6.9,
    `Exp 1A unitary curve must turn over to < 1e-12 while Hawking control grows monotonically (final=${exp1.finalUnitaryEntropyNats}, hawking=${exp1.finalThermalHawkingControlNats})`,
  )

  // Experiment 1B assertions
  assertCondition(
    exp1.unscrambledControlMutualInformationBits < 1e-12 &&
      exp1.scrambledMutualInformationAtThreeLateBits > 1.75 &&
      exp1.scrambledMutualInformationAtFourLateBits > 1.95 &&
      exp1.haydenPreskillSteps[5]!.mutualInformationBits > 1.999999 &&
      exp1.haydenPreskillSteps.every((step) => step.dualMethodEntropyErrorBits < 1e-12),
    `Exp 1B Hayden-Preskill recovery must jump from 0 unscrambled to >1.95 bits at k=4 (got unscr=${exp1.unscrambledControlMutualInformationBits}, k3=${exp1.scrambledMutualInformationAtThreeLateBits}, k4=${exp1.scrambledMutualInformationAtFourLateBits})`,
  )

  // Experiment 1C assertions
  assertCondition(
    exp1.remnantEchoRows.length === 2 &&
      exp1.remnantEchoRows.every(
        (row) =>
          Math.abs(row.dualityProductOverTwoPi - 1) < 0.12 &&
          row.remnantEchoPeakAmplitude > 3.0 * row.absorbingControlPeakAmplitude,
      ) &&
      exp1.remnantEchoRows[0]!.frequencyCombSpacing >
        exp1.remnantEchoRows[1]!.frequencyCombSpacing,
    'Exp 1C remnant echo comb must obey Delta_omega * T_echo ~ 2*pi, inverse cavity scaling, and >3x contrast vs absorbing control',
  )

  // Experiment 1D assertions
  assertCondition(
    exp1.torusRealSpaceVsMomentumHeatKernelError < 1e-12 &&
      exp1.heatKernelRows.every(
        (row) => row.gridConvergenceError < 1e-8 && row.cubicAnalyticDiscrepancy < 1e-10,
      ) &&
      Math.abs(
        exp1.richardsonAsymptoticFirstCoefficientD4 - exp1.exactTheoreticalFirstCoefficientD4,
      ) < 0.005,
    `Exp 1D heat kernel must pass real-space cross-check, grid convergence, Bessel benchmark, and c_1=sqrt(2)/4`,
  )
  assertCondition(
    exp1.sphericalEntropyRows.every(
      (row) => row.resolutionShiftBare < 1e-3 && row.resolutionShiftD4 < 1e-3,
    ) &&
      Math.abs(exp1.extractedLogCoefficientBareWindow2 - exp1.flatSphereScalarAnomalyTarget) <
        0.0025 &&
      Math.abs(exp1.extractedLogCoefficientD4Window2 - exp1.flatSphereScalarAnomalyTarget) <
        0.004 &&
      Math.abs(exp1.extractedAreaCoefficientBareWindow2 - exp1.extractedAreaCoefficientD4Window2) >
        0.02,
    `Exp 1D spherical entanglement must extract universal c_log near -1/90 while area coefficient shifts with UV dispersion`,
  )
  assertCondition(
    exp1.senComparisons.every((row) => row.matrixTraceError < 1e-13) &&
      exp1.cubicWatsonReferenceError < 2e-3 &&
      exp1.twoLoopSunsetDualMomentumCheckErrorD4L4 < 1e-13 &&
      exp1.twoLoopSunsetDualMomentumCheckErrorCubicL4 < 1e-13 &&
      exp1.twoLoopSunsetOddSiteResidualD4L16 < 1e-14 &&
      exp1.twoLoopSunsetGreenEquationResidualD4L4 < 1e-13 &&
      exp1.twoLoopSunsetTadpoleMatchErrorD4L16 < 1e-13 &&
      exp1.twoLoopSunsetGridConvergenceError < 1e-3 &&
      exp1.twoLoopSunsetGridConvergenceErrorCubic < 1e-3,
    `Exp 1D Sen 4D traces (<1e-13), Watson tadpole, and exact 4D 2-loop lattice vacuum sunset triple-checks must pass`,
  )

  // Experiment 2A assertions
  assertCondition(
    exp2.kuhnConstantCurvatureLevels.length === 4 &&
      exp2.kuhnInhomogeneousWeylLevels.length === 4 &&
      exp2.barycenterOneFivePancakeControlLevels.length === 4 &&
      exp2.kuhnConstantCurvatureLevels.every(
        (level) =>
          level.nonManifoldTetrahedronCount === 0 &&
          level.fineGradientNorm < 1e-10 &&
          level.coarseGradientNorm < 1e-10 &&
          level.schurVsFiniteDifferenceError < 1e-6,
      ) &&
      exp2.kuhnInhomogeneousWeylLevels.every(
        (level) =>
          level.nonManifoldTetrahedronCount === 0 &&
          level.fineGradientNorm < 1e-10 &&
          level.coarseGradientNorm < 1e-10 &&
          level.schurVsFiniteDifferenceError < 1e-6,
      ),
    'Exp 2A Level 0..3 Kuhn-Freudenthal on-shell radial dome must converge (<1e-10) with 0 non-manifold tets and genuine Schur vs FD < 1e-6',
  )
  assertCondition(
    exp2.monotoneKuhnConstantCurvatureLevels0To3 &&
      exp2.kuhnConstantCurvatureLevel3Suppression > 10.0 &&
      exp2.kuhnConstantCurvatureConvergenceSlope < -1.7 &&
      exp2.monotoneKuhnInhomogeneousLevels0To3 &&
      exp2.kuhnInhomogeneousLevel3Suppression > 10.0 &&
      exp2.pancakeControlLevel3BreakdownFactor < 1.5,
    `Exp 2A Kuhn-Freudenthal refinement must monotonically suppress gauge breaking through Level 3 (S^4=${exp2.kuhnConstantCurvatureLevel3Suppression}x, slope=${exp2.kuhnConstantCurvatureConvergenceSlope}, Weyl=${exp2.kuhnInhomogeneousLevel3Suppression}x) while 1-5 pancake control breaks down at Level 3 (${exp2.pancakeControlLevel3BreakdownFactor}x)`,
  )

  // Experiment 2B assertions
  assertCondition(
    exp2.analyticalVsFiniteDifferenceFaddeevPopovError < 1e-8 &&
      exp2.maximumDualMethodDeterminantError < 1e-11 &&
      exp2.sylvesterInertiaExactAgreementAllPoints &&
      exp2.totalSkippedLdlPivotCount === 0 &&
      exp2.gribovHorizonLowestEigenvalueResidual < 1e-11 &&
      Math.abs(exp2.gribovHorizonSectionalCurvatureK - 4 * exp2.gribovHorizonCurvatureAmplitude) <
        1e-12 &&
      exp2.gribovHorizonDeficitRadians > 0.3,
    'Exp 2B curved off-center Delta_FP must verify analytical vs FD, dual Bunch-Kaufman LDL vs Jacobi det & inertia (0 skipped pivots), and exact Gribov horizon s_G (K_G=4*s_G)',
  )
  assertCondition(
    exp2.postHorizonGribovCopies.length === 3 &&
      exp2.postHorizonGribovCopies.every((copy) => copy.constraintResidual < 1e-12) &&
      exp2.poincareHopfIndexSum === 1 &&
      exp2.postHorizonGribovCopies[0]!.determinantSign === -1 &&
      exp2.postHorizonGribovCopies[1]!.determinantSign === 1 &&
      exp2.postHorizonGribovCopies[2]!.determinantSign === 1 &&
      Math.abs(exp2.postHorizonRawOrbitSignedWeight - 1) < 1e-8 &&
      Math.abs(exp2.postHorizonRawOrbitUnsignedWeight - 3) < 1e-8,
    `Exp 2B post-horizon Gribov copies must solve chi=0 to <1e-12 with Poincare-Hopf +1 and raw Gaussian-delta orbit W_signed=1, W_unsigned=3 (got signed=${exp2.postHorizonRawOrbitSignedWeight}, unsigned=${exp2.postHorizonRawOrbitUnsignedWeight})`,
  )
  assertCondition(
    exp2.insideMinGaugeSliceSeparation > 0.005 &&
      exp2.insideMaxDeterminantRatio / exp2.insideMinDeterminantRatio > 10.0 &&
      exp2.insideMaxSo5IsometryError < 1e-13 &&
      exp2.insideGaugeRelativeErrorFourVolume < 1e-12 &&
      exp2.insideGaugeRelativeErrorTriangleArea < 1e-12 &&
      exp2.insideGaugeRelativeErrorShearVariance < 1e-12 &&
      exp2.insideNoDetControlErrorFourVolume > 0.15 &&
      exp2.insideNoDetControlErrorTriangleArea > 0.1 &&
      exp2.insideNoDetControlErrorShearVariance > 0.025,
    `Exp 2B inside Gribov raw-orbit FP invariance (<1e-12) with non-trivial slice separation & >10x det variation must fail cleanly when |det Delta_FP| is omitted (got withDet=[${exp2.insideGaugeRelativeErrorFourVolume},${exp2.insideGaugeRelativeErrorTriangleArea},${exp2.insideGaugeRelativeErrorShearVariance}], noDet=[${exp2.insideNoDetControlErrorFourVolume},${exp2.insideNoDetControlErrorTriangleArea},${exp2.insideNoDetControlErrorShearVariance}])`,
  )
  assertCondition(
    exp2.acrossHorizonBreakdownFourVolume > 0.1 &&
      exp2.acrossHorizonBreakdownTriangleArea > 0.1 &&
      exp2.acrossHorizonBreakdownShearVariance > 0.1 &&
      exp2.acrossHorizonUnsignedBreakdownFourVolume > 0.03 &&
      exp2.acrossHorizonUnsignedBreakdownTriangleArea > 0.015 &&
      exp2.acrossHorizonUnsignedBreakdownShearVariance > 0.01,
    `Exp 2B across-horizon naive single-branch AND unsigned 3-copy controls must both break gauge invariance (got single=[${exp2.acrossHorizonBreakdownFourVolume},${exp2.acrossHorizonBreakdownTriangleArea},${exp2.acrossHorizonBreakdownShearVariance}], unsigned=[${exp2.acrossHorizonUnsignedBreakdownFourVolume},${exp2.acrossHorizonUnsignedBreakdownTriangleArea},${exp2.acrossHorizonUnsignedBreakdownShearVariance}])`,
  )

  // Experiment 3 assertions
  assertCondition(
    exp3.exactTenHingeSchlafliDerivativeError < 1e-8 &&
      exp3.monodromyRows.length === 2 &&
      exp3.monodromyRows.every(
        (row) =>
          Math.abs(Math.abs(row.phaseWindingAfterTwoPiRadians) - 2 * Math.PI) < 1e-12 &&
          Math.abs(Math.abs(row.phaseWindingAfterFourPiRadians) - 4 * Math.PI) < 1e-12 &&
          row.signFlipErrorAtTwoPi < 1e-12 &&
          row.returnToSheetOneErrorAtFourPi < 1e-12 &&
          row.actionReturnErrorAtFourPi < 1e-11 &&
          row.multiSheetFourPiCauchyIntegralModulus < 1e-10 &&
          row.principalBranchJumpDiscontinuity > 0.05 &&
          row.principalBranchFourPiCauchyResidual > 1e-3,
      ),
    `Exp 3 exact 10-hinge Schlafli cross-check (<1e-8) and aligned Z_2 monodromy must flip sign at 2*pi, return to +1 at 4*pi, vanish on R_2 Cauchy loop (<1e-10), and fail on principal-sqrt control`,
  )
  assertCondition(
    exp3.partitionRows.length === 4 &&
      exp3.partitionRows.every(
        (row) =>
          row.saddleGradientResidual < 1e-12 &&
          row.thimbleMorseMonotonicVerified &&
          row.thimbleMaximumImaginaryPhaseDrift < 1e-8 &&
          row.contourQuadratureConvergenceError < 1e-8 &&
          row.thimbleRk4StepConvergenceError < 1e-6 &&
          row.dualMethodPartitionRelativeError < 1e-7,
      ) &&
      exp3.partitionRows
        .filter((row) => row.cosmologicalConstant >= 15)
        .every(
          (row) =>
            row.rightWingLiftedToSecondAreaSheet && row.naivePrincipalBranchRelativeError > 0.05,
        ),
    `Exp 3 multi-sheet partition function Z(Lambda) must lift onto Sheet -1 for Lambda >= 15, agree across dual methods (<1e-7), and fail on naive principal sqrt`,
  )

  // Runtime guard
  assertCondition(
    elapsedSeconds < 12.0,
    `Total runtime must stay strictly below 12 s budget (got ${elapsedSeconds.toFixed(2)} s)`,
  )

  console.log(
    `ALL ${passedAssertions} ASSERTIONS PASSED (0 failures, runtime=${elapsedSeconds.toFixed(2)} s).`,
  )
}

main()
