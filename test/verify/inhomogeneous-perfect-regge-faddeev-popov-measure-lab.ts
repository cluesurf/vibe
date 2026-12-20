// =================================================================================================
// EXECUTABLE VERIFIER: INHOMOGENEOUS BAHR-DITTRICH PERFECT 4D D_4 REGGE ACTION,
// EXACT DISCRETE FADDEEV-POPOV DETERMINANT, AND FINITE-DIAMOND UNITARY GRAVITY MEASURE
// =================================================================================================
//
// Run directly:
//   npx tsx --tsconfig tsconfig.json test/verify/inhomogeneous-perfect-regge-faddeev-popov-measure-lab.ts
// =================================================================================================

import {
  ComplexNumber,
  runInhomogeneousPerfectReggeFaddeevPopovLab,
} from '../../code/physics/inhomogeneous-perfect-regge-faddeev-popov-measure-lab'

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
  const report = runInhomogeneousPerfectReggeFaddeevPopovLab()
  const elapsedSeconds = (performance.now() - startedMilliseconds) / 1000

  const part1A = report.part1AFlatInhomogeneous
  const part1B = report.part1BCurvedBare
  const part1C = report.part1CGeodesicRefinement
  const part2A = report.part2AFaddeevPopovMeasure
  const part2B = report.part2BPolarizationGhost

  console.log(
    '=================================================================================================',
  )
  console.log(
    'INHOMOGENEOUS BAHR-DITTRICH 4D D_4 REGGE, FADDEEV-POPOV DETERMINANT, AND QUANTUM MEASURE LAB',
  )
  console.log(
    '=================================================================================================',
  )
  console.log(`Elapsed: ${elapsedSeconds.toFixed(2)} s`)
  console.log('')

  // --- PART 1A ---
  console.log('--- PART 1A: FLAT INHOMOGENEOUS 2-VERTEX D_4 STAR + PACHNER 1-5 & 2-4 AUDIT ---')
  console.log(
    `  Topology: V=${part1A.vertexCount} (V_interior=${part1A.interiorVertexCount}), E=${part1A.edgeCount} (E_interior=${part1A.interiorEdgeCount}), F_interior=${part1A.interiorTriangleCount}, S=${part1A.simplexCount}, nonManifoldTets=${part1A.nonManifoldTetrahedronCount}`,
  )
  console.log(
    `  Mode count: 4*V_interior=${part1A.diffeomorphismModeCount} diffeomorphism modes, ${part1A.physicalModeCount} physical interior edge modes`,
  )
  console.log(
    `  Flat max deficit=${part1A.maximumFlatDeficit.toExponential(2)} | Flat |grad S|=${part1A.flatGradientNorm.toExponential(2)} | Bordered CM err=${part1A.maximumBorderedCayleyMengerDiscrepancy.toExponential(2)} | Schlafli=${part1A.maximumSimplexSchlafliResidual.toExponential(2)}`,
  )
  console.log(
    `  Analytical vs FD: grad err=${part1A.analyticalVsFiniteDifferenceGradientError.toExponential(2)} | full ${part1A.edgeCount}x${part1A.edgeCount} Hessian err=${part1A.analyticalVsFiniteDifferenceFullHessianError.toExponential(2)} | Hessian asym=${part1A.analyticalHessianAsymmetry.toExponential(2)}`,
  )
  console.log(
    `  Kernel check: rank(J)=${part1A.vertexJacobianRank} | max |lambda_gauge|=${part1A.maximumGaugeKernelEigenvalue.toExponential(2)} | ||H J||_F/||H||_F=${part1A.relativeHessianKernelResidual.toExponential(2)} | min |lambda_phys|=${part1A.minimumPhysicalEigenvalueModulus.toFixed(4)}`,
  )
  console.log(
    `  Discrete Bianchi: nonlinear flat-orbit ||J^T E||=${part1A.nonlinearFlatOrbitBianchiResidual.toExponential(2)} | linearized ||J^T H ds||/||H ds||=${part1A.linearizedBianchiResidual.toExponential(2)} | SO^+(3,1) curved ||[U1,U2]||=${part1A.nonAbelianCurvedCommutatorNorm.toFixed(3)}, ||Prod U - I||=${part1A.nonAbelianCurvedBianchiResidual.toExponential(2)}`,
  )
  console.log(
    `  Pachner 2-4 bipyramid control: |S_2 - S_4|=${part1A.pachnerTwoFourActionDifference.toExponential(2)} | max interior deficit=${part1A.pachnerTwoFourMaximumDeficit.toExponential(2)}`,
  )
  console.log('')

  // --- PART 1B ---
  console.log('--- PART 1B: CURVED INHOMOGENEOUS BARE REGGE NEGATIVE CONTROL (O(epsilon_0^2) BREAKING) ---')
  console.log(
    `  Curved analytical vs FD interior Hessian error=${part1B.analyticalVsFiniteDifferenceCurvedHessianError.toExponential(2)}`,
  )
  for (const row of part1B.rows) {
    console.log(
      `  eps0=${row.targetMeanDeficit.toFixed(2)} (K=${row.curvatureParameterK.toFixed(5)}, Lambda=${row.cosmologicalConstant.toFixed(5)}): meanEps=${row.measuredMeanDeficit.toFixed(5)} [${row.minimumInteriorDeficit.toFixed(5)}, ${row.maximumInteriorDeficit.toFixed(5)}] (spread ${(100 * row.inhomogeneousDeficitSpreadFraction).toFixed(1)}%), |grad|=${row.onShellGradientNorm.toExponential(2)}, |lambda_bare_gauge|=${row.bareGaugeQuadraticMeanEigenvalue.toExponential(4)}, |lambda_phys|=${row.physicalMinimumEigenvalueModulus.toFixed(4)}, ratio=${row.gaugeToPhysicalRatio.toExponential(3)}`,
    )
  }
  console.log(
    `  Fitted bare gauge-breaking log-log slope: p_epsilon=${part1B.fittedBareGaugeSlopeVersusDeficit.toFixed(4)}, p_K=${part1B.fittedBareGaugeSlopeVersusCurvature.toFixed(4)}`,
  )
  console.log('')

  // --- PART 1C ---
  console.log('--- PART 1C: BAHR-DITTRICH GEODESIC-REFINED EFFECTIVE ACTION (LEVEL 0 -> 1 -> 2) ---')
  console.log(
    `  Reference curved inhomogeneous star: target epsilon_0=${part1C.referenceTargetMeanDeficit.toFixed(2)} rad, K=${part1C.referenceCurvatureParameterK.toFixed(5)}`,
  )
  console.log('  D_4-isotropic star geodesic refinement ladder:')
  for (const level of part1C.d4IsotropicLevels) {
    console.log(
      `    ${level.levelLabel.padEnd(32)} (depth=${level.refinementDepth}, S=${String(level.simplexCount).padStart(3)}, E_fine=${String(level.fineEdgeCount).padStart(3)}, badTets=${level.nonManifoldTetrahedronCount}): |grad_fine|=${level.fineSolveGradientNorm.toExponential(2)}, |grad_coarse|=${level.coarseOnShellGradientNorm.toExponential(2)}, SchurVsFD=${level.schurVsFiniteDifferenceEffectiveHessianError.toExponential(2)}, |lambda_gauge|=${level.gaugeQuadraticMeanEigenvalue.toExponential(4)}, ratio=${level.gaugeToPhysicalRatio.toExponential(3)}, suppression=${level.suppressionFactorVersusBare.toFixed(2)}x`,
    )
  }
  console.log('  Anisotropic stretched negative-control simplex ladder:')
  for (const level of part1C.anisotropicStretchedLevels) {
    console.log(
      `    ${level.levelLabel.padEnd(32)} (depth=${level.refinementDepth}, S=${String(level.simplexCount).padStart(3)}, E_fine=${String(level.fineEdgeCount).padStart(3)}): |grad_fine|=${level.fineSolveGradientNorm.toExponential(2)}, |lambda_gauge|=${level.gaugeQuadraticMeanEigenvalue.toExponential(4)}, ratio=${level.gaugeToPhysicalRatio.toExponential(3)}, suppression=${level.suppressionFactorVersusBare.toFixed(2)}x`,
    )
  }
  console.log(
    `  D_4 suppression: Level 1=${part1C.d4Level1SuppressionFactor.toFixed(2)}x, Level 2=${part1C.d4Level2SuppressionFactor.toFixed(2)}x | Stretched bare ratio penalty=${part1C.stretchedBarePenaltyFactorVersusD4.toFixed(2)}x`,
  )
  console.log('  Angular dispersion isotropy comparison (D_4 vs stretched vs cubic Z^4):')
  for (const row of part1C.dispersionIsotropyComparison.rows) {
    console.log(
      `    k*a0=${row.waveNumber.toFixed(2)}: D_4=${row.d4IsotropicRelativeAnisotropy.toExponential(3)} | stretched=${row.stretchedSimplexRelativeAnisotropy.toExponential(3)} | cubic Z^4=${row.cubicControlRelativeAnisotropy.toExponential(3)}`,
    )
  }
  console.log(
    `  Fitted angular isotropy slopes: D_4=${part1C.dispersionIsotropyComparison.d4FittedIsotropySlope.toFixed(3)} (O((k a_0)^4)), stretched=${part1C.dispersionIsotropyComparison.stretchedFittedIsotropySlope.toFixed(3)} (O((k a_0)^2)), cubic=${part1C.dispersionIsotropyComparison.cubicFittedIsotropySlope.toFixed(3)} (O((k a_0)^2))`,
  )
  console.log('')

  // --- PART 2A ---
  console.log('--- PART 2A: EXACT DISCRETE FADDEEV-POPOV DETERMINANT & FINITE-DIAMOND QUANTUM MEASURE ---')
  console.log(
    `  Lorentzian causal diamond saddle: r*=${part2A.saddleScaleModulusR.toFixed(8)}, q*=${part2A.saddleShearModulusQ.toFixed(6)}, S_L=${part2A.saddleLorentzianAction.toFixed(6)}, |Re(I)|=${part2A.saddleRealExponentResidual.toExponential(2)}, |grad|=${part2A.saddleGradientNorm.toExponential(2)}`,
  )
  console.log(
    `  Saddle checks: CM err=${part2A.saddleBorderedCayleyMengerDiscrepancy.toExponential(2)} | Schlafli=${part2A.saddleMaximumSimplexSchlafliResidual.toExponential(2)} | complex-step grad err=${part2A.saddleComplexStepGradientError.toExponential(2)} | Hessian=[${part2A.saddleHessianEigenvalues[0].toFixed(4)}, ${part2A.saddleHessianEigenvalues[1].toFixed(4)}] (indefinite=${part2A.indefiniteHessianVerified})`,
  )
  console.log(
    `  Pure PL flow invariants: downMonotonic=${part2A.downwardRayMorseMonotonicVerified} (h_end=${part2A.downwardRayTerminalMorseHeight.toFixed(5)}, maxImDrift=${part2A.downwardRayMaximumImaginaryPhaseDrift.toExponential(2)}) | upMonotonic=${part2A.upwardRayMorseMonotonicVerified} (h_end=${part2A.upwardRayTerminalMorseHeight.toFixed(5)}, maxImDrift=${part2A.upwardRayMaximumImaginaryPhaseDrift.toExponential(2)}) | JacTransportVsFD=${part2A.jacobianTransportVsFiniteDifferenceError.toExponential(2)}`,
  )
  console.log(
    `  Gauge 1 slice at saddle: |xi_*^(1)|=${part2A.gauge1NonzeroSliceShiftNormAtSaddle.toFixed(5)}, |chi^(1)|=${part2A.gauge1SliceResidualAtSaddle.toExponential(2)}, Delta_FP^(1) range=[${part2A.gauge1FaddeevPopovDeterminantRange[0].toFixed(3)}, ${part2A.gauge1FaddeevPopovDeterminantRange[1].toFixed(3)}] | Gauge 2 Delta_FP^(2)=${part2A.gauge2FaddeevPopovDeterminantAtSaddle.toFixed(3)}`,
  )
  for (const row of part2A.flowTimeRows) {
    console.log(
      `  T=${row.flowTime.toFixed(2)} (nodes=${row.quadratureNodesR}x${row.quadratureNodesQ}): |<e^{i phi}>|=${row.gauge1WithFaddeevPopov.averagePhaseModulus.toFixed(5)} | G1 <V4>=(${formatComplex(row.gauge1WithFaddeevPopov.expectationLorentzianFourVolume, 5)}), G2 <V4>=(${formatComplex(row.gauge2WithFaddeevPopov.expectationLorentzianFourVolume, 5)}), NoFP <V4>=(${formatComplex(row.gauge1MissingFaddeevPopovControl.expectationLorentzianFourVolume, 5)}) | min|V4|=${row.minimumSimplexVolumeModulus.toExponential(2)}`,
    )
  }
  const peakRow = part2A.flowTimeRows[part2A.flowTimeRows.length - 1]!
  console.log(
    `  Peak T=${peakRow.flowTime.toFixed(2)} <sum A eps>: G1=(${formatComplex(peakRow.gauge1WithFaddeevPopov.expectationEinsteinHilbertAction, 5)}), G2=(${formatComplex(peakRow.gauge2WithFaddeevPopov.expectationEinsteinHilbertAction, 5)}), NoFP=(${formatComplex(peakRow.gauge1MissingFaddeevPopovControl.expectationEinsteinHilbertAction, 5)})`,
  )
  console.log(
    `  Peak T=${peakRow.flowTime.toFixed(2)} Var(q): G1=(${formatComplex(peakRow.gauge1WithFaddeevPopov.spinTwoCurvatureVariance, 6)}), G2=(${formatComplex(peakRow.gauge2WithFaddeevPopov.spinTwoCurvatureVariance, 6)}), NoFP=(${formatComplex(peakRow.gauge1MissingFaddeevPopovControl.spinTwoCurvatureVariance, 6)})`,
  )
  console.log(
    `  Sign-problem cure: raw T=0 |<e^{i phi}>|=${part2A.rawRealAxisAveragePhaseModulus.toFixed(5)} -> peak M_T=${part2A.peakFlowedAveragePhaseModulus.toFixed(5)} (${part2A.signProblemCureFactor.toFixed(2)}x cure)`,
  )
  console.log(
    `  Cauchy contour spreads (T=0..1.5): <V4>=${part2A.maximumCauchyRelativeSpreadFourVolume.toExponential(2)}, <sum A eps>=${part2A.maximumCauchyRelativeSpreadEinsteinHilbert.toExponential(2)}, Var(q)=${part2A.maximumCauchyRelativeSpreadSpinTwoVariance.toExponential(2)}`,
  )
  console.log(
    `  Gauge 1 vs Gauge 2 (WITH exact FP): <V4> err=${part2A.gauge1VsGauge2RelativeErrorFourVolume.toExponential(2)}, <sum A eps> err=${part2A.gauge1VsGauge2RelativeErrorEinsteinHilbert.toExponential(2)}, Var(q) err=${part2A.gauge1VsGauge2RelativeErrorSpinTwoVariance.toExponential(2)}`,
  )
  console.log(
    `  Missing-FP negative control (OMITTING Delta_FP): <V4> err=${(100 * part2A.missingFaddeevPopovRelativeErrorFourVolume).toFixed(2)}%, <sum A eps> err=${(100 * part2A.missingFaddeevPopovRelativeErrorEinsteinHilbert).toFixed(2)}%, Var(q) err=${(100 * part2A.missingFaddeevPopovRelativeErrorSpinTwoVariance).toFixed(2)}%`,
  )
  console.log('')

  // --- PART 2B ---
  console.log('--- PART 2B: SPIN-2 POLARIZATION (+2, -2) AND ZERO BOULWARE-DESER 6TH GHOST AUDIT ---')
  console.log(
    `  Periodic N=2 D_4 torus: V=${part2B.periodicTorusVertexCount}, E=${part2B.periodicTorusEdgeCount}, S=${part2B.periodicTorusSimplexCount}, badTets=${part2B.periodicTorusNonManifoldTetrahedra}, flatDeficit=${part2B.periodicTorusMaximumFlatDeficit.toExponential(2)}, finite-a0 Ward ||H J||/||H||=${part2B.periodicTorusFiniteCutoffWardResidual.toExponential(2)}`,
  )
  console.log(
    `  Lorentzian 10x10 Lichnerowicz Ward residual=${part2B.continuumLichnerowiczWardResidual.toExponential(2)}`,
  )
  console.log(
    `  Conserved-source on-shell residue eigenvalues (6 modes): [${part2B.conservedSourceResidueEigenvalues.map((value) => value.toExponential(3)).join(', ')}]`,
  )
  console.log(
    `  Active massless helicities=${part2B.activeMasslessHelicityCount} (R_{+2}=${part2B.helicityPlusTwoResidue.toFixed(6)}, R_{-2}=${part2B.helicityMinusTwoResidue.toFixed(6)}, |R_{+2}-R_{-2}|=${part2B.helicityBirefringenceDifference.toExponential(2)}) | BD 6th ghost residue=${part2B.boulwareDeserSixthModeGhostResidueAtExactDiffeo.toExponential(2)}`,
  )
  console.log(
    `  Curved non-FP ghost scalar shift: bare=${part2B.bareCurvedGhostPollutedScalarResidue.toExponential(3)} -> Level 1=${part2B.refinedLevel1GhostScalarResidue.toExponential(3)} -> Level 2=${part2B.refinedLevel2GhostScalarResidue.toExponential(3)} (${part2B.ghostSuppressionFactorLevel0ToLevel2.toFixed(2)}x suppression)`,
  )
  console.log('')

  // ===============================================================================================
  // FAIL-CLOSED HARD ASSERTIONS
  // ===============================================================================================

  // Part 1A assertions
  assertCondition(
    part1A.interiorVertexCount === 2 &&
      part1A.diffeomorphismModeCount === 8 &&
      part1A.physicalModeCount === 5 &&
      part1A.nonManifoldTetrahedronCount === 0,
    'Part 1A inhomogeneous complex must have 2 interior vertices (8 gauge, 5 physical modes) and 0 non-manifold tetrahedra',
  )
  assertCondition(
    part1A.maximumFlatDeficit < 1e-12 &&
      part1A.flatGradientNorm < 1e-12 &&
      part1A.maximumBorderedCayleyMengerDiscrepancy < 1e-12 &&
      part1A.maximumSimplexSchlafliResidual < 1e-13,
    'Part 1A must satisfy flat zero deficits, flat stationarity, bordered CM (<1e-12), and Schlafli (<1e-13)',
  )
  assertCondition(
    part1A.analyticalVsFiniteDifferenceGradientError < 1e-9 &&
      part1A.analyticalVsFiniteDifferenceFullHessianError < 1e-9 &&
      part1A.analyticalHessianAsymmetry < 1e-12,
    `Part 1A analytical gradient and full E x E Hessian must match finite differences to < 1e-9 (got grad=${part1A.analyticalVsFiniteDifferenceGradientError}, hess=${part1A.analyticalVsFiniteDifferenceFullHessianError})`,
  )
  assertCondition(
    part1A.vertexJacobianRank === 8 &&
      part1A.maximumGaugeKernelEigenvalue < 1e-12 &&
      part1A.relativeHessianKernelResidual < 1e-12 &&
      part1A.minimumPhysicalEigenvalueModulus > 1e-2,
    `Part 1A all 8 vertex-displacement modes must lie in the exact flat Regge Hessian kernel (<1e-12, got ${part1A.maximumGaugeKernelEigenvalue})`,
  )
  assertCondition(
    part1A.nonlinearFlatOrbitBianchiResidual < 1e-12 &&
      part1A.linearizedBianchiResidual < 1e-12 &&
      part1A.nonAbelianCurvedCommutatorNorm > 1.0 &&
      part1A.nonAbelianCurvedBianchiResidual < 1e-12 &&
      part1A.pachnerTwoFourActionDifference < 1e-12 &&
      part1A.pachnerTwoFourMaximumDeficit < 1e-12,
    'Part 1A must satisfy exact nonlinear/linearized/non-Abelian discrete Bianchi identities and Pachner 2-4 invariance (<1e-12)',
  )

  // Part 1B assertions
  assertCondition(
    part1B.rows.length === 4 &&
      part1B.analyticalVsFiniteDifferenceCurvedHessianError < 1e-9 &&
      part1B.rows.every(
        (row) =>
          row.onShellGradientNorm < 1e-11 &&
          row.inhomogeneousDeficitSpreadFraction > 0.08 &&
          row.bareGaugeQuadraticMeanEigenvalue > 0,
      ),
    'Part 1B must achieve on-shell curved inhomogeneous equilibria with distinct interior deficits and nonzero bare gauge lift',
  )
  assertCondition(
    part1B.fittedBareGaugeSlopeVersusDeficit > 1.9 &&
      part1B.fittedBareGaugeSlopeVersusDeficit < 2.1 &&
      part1B.fittedBareGaugeSlopeVersusCurvature > 1.9 &&
      part1B.fittedBareGaugeSlopeVersusCurvature < 2.1,
    `Part 1B bare curved gauge-breaking eigenvalue must scale quadratically O(epsilon_0^2) (got p_eps=${part1B.fittedBareGaugeSlopeVersusDeficit})`,
  )

  // Part 1C assertions
  assertCondition(
    part1C.d4IsotropicLevels.every(
      (level) =>
        level.nonManifoldTetrahedronCount === 0 &&
        level.fineSolveGradientNorm < 1e-12 &&
        level.coarseOnShellGradientNorm < 1e-12 &&
        level.schurVsFiniteDifferenceEffectiveHessianError < 1e-8,
    ),
    'Part 1C Bahr-Dittrich geodesic refinement levels must solve to <1e-12 and match Schur complement Hessian vs FD (<1e-8)',
  )
  assertCondition(
    part1C.d4Level1SuppressionFactor > 1.5 &&
      part1C.d4Level2SuppressionFactor > part1C.d4Level1SuppressionFactor,
    `Part 1C geodesic refinement must monotonically suppress gauge breaking across Level 0 -> Level 1 -> Level 2 (got L1=${part1C.d4Level1SuppressionFactor}x, L2=${part1C.d4Level2SuppressionFactor}x)`,
  )
  assertCondition(
    part1C.dispersionIsotropyComparison.d4FittedIsotropySlope > 3.9 &&
      part1C.dispersionIsotropyComparison.stretchedFittedIsotropySlope < 2.15 &&
      part1C.dispersionIsotropyComparison.cubicFittedIsotropySlope < 2.15,
    'Part 1C must verify O((k a_0)^4) D_4 isotropy versus O((k a_0)^2) stretched and cubic negative controls',
  )

  // Part 2A assertions
  assertCondition(
    part2A.saddleGradientNorm < 1e-11 &&
      part2A.saddleRealExponentResidual < 1e-11 &&
      part2A.saddleMaximumSimplexSchlafliResidual < 1e-13 &&
      part2A.saddleBorderedCayleyMengerDiscrepancy < 1e-12 &&
      part2A.saddleComplexStepGradientError < 1e-9 &&
      part2A.indefiniteHessianVerified,
    'Part 2A Lorentzian causal diamond saddle must verify stationarity, Schlafli, CM, complex-step gradient, and indefinite (-, +) Hessian',
  )
  assertCondition(
    part2A.downwardRayMorseMonotonicVerified &&
      part2A.downwardRayTerminalMorseHeight < -1e-4 &&
      part2A.downwardRayMaximumImaginaryPhaseDrift < 1e-11 &&
      part2A.upwardRayMorseMonotonicVerified &&
      part2A.upwardRayTerminalMorseHeight > 1e-4 &&
      part2A.upwardRayMaximumImaginaryPhaseDrift < 1e-11 &&
      part2A.jacobianTransportVsFiniteDifferenceError < 1e-7,
    'Part 2A pure Picard-Lefschetz flow must satisfy Morse monotonicity, constant phase (<1e-11), and Jacobian transport (<1e-7)',
  )
  assertCondition(
    part2A.rawRealAxisAveragePhaseModulus < 0.3 &&
      part2A.peakFlowedAveragePhaseModulus > 0.96 &&
      part2A.signProblemCureFactor > 3.5 &&
      part2A.maximumCauchyRelativeSpreadFourVolume < 1e-4 &&
      part2A.maximumCauchyRelativeSpreadEinsteinHilbert < 1e-4 &&
      part2A.maximumCauchyRelativeSpreadSpinTwoVariance < 1e-4,
    'Part 2A generalized thimble must cure sign problem and preserve Cauchy contour invariance (<1e-4)',
  )
  assertCondition(
    part2A.gauge1VsGauge2RelativeErrorFourVolume < 1e-9 &&
      part2A.gauge1VsGauge2RelativeErrorEinsteinHilbert < 1e-9 &&
      part2A.gauge1VsGauge2RelativeErrorSpinTwoVariance < 1e-9,
    `Part 2A Gauge 1 vs Gauge 2 WITH exact Faddeev-Popov determinant must agree to < 1e-9 (got V4=${part2A.gauge1VsGauge2RelativeErrorFourVolume}, EH=${part2A.gauge1VsGauge2RelativeErrorEinsteinHilbert}, VarQ=${part2A.gauge1VsGauge2RelativeErrorSpinTwoVariance})`,
  )
  assertCondition(
    part2A.missingFaddeevPopovRelativeErrorFourVolume > 0.08 &&
      part2A.missingFaddeevPopovRelativeErrorEinsteinHilbert > 0.08,
    `Part 2A missing-FP negative control must break gauge independence by O(10% - 40%) (got V4=${(100 * part2A.missingFaddeevPopovRelativeErrorFourVolume).toFixed(2)}%, EH=${(100 * part2A.missingFaddeevPopovRelativeErrorEinsteinHilbert).toFixed(2)}%)`,
  )

  // Part 2B assertions
  assertCondition(
    part2B.periodicTorusSimplexCount === 768 &&
      part2B.periodicTorusNonManifoldTetrahedra === 0 &&
      part2B.periodicTorusMaximumFlatDeficit < 1e-12 &&
      part2B.periodicTorusFiniteCutoffWardResidual < 1e-12 &&
      part2B.continuumLichnerowiczWardResidual < 1e-12,
    'Part 2B must satisfy exact finite-a_0 D_4 periodic torus and Lichnerowicz Bianchi Ward identities (<1e-12)',
  )
  assertCondition(
    part2B.activeMasslessHelicityCount === 2 &&
      part2B.helicityPlusTwoResidue > 0.5 &&
      part2B.helicityMinusTwoResidue > 0.5 &&
      part2B.helicityBirefringenceDifference < 1e-12 &&
      part2B.boulwareDeserSixthModeGhostResidueAtExactDiffeo < 1e-11,
    'Part 2B physical graviton propagator must carry strictly 2 degenerate positive-norm spin-2 helicities (+2, -2) and 0 Boulware-Deser 6th ghost',
  )
  assertCondition(
    part2B.bareCurvedGhostPollutedScalarResidue > part2B.refinedLevel1GhostScalarResidue &&
      part2B.refinedLevel1GhostScalarResidue > part2B.refinedLevel2GhostScalarResidue &&
      part2B.ghostSuppressionFactorLevel0ToLevel2 > 2.0,
    'Part 2B curved non-FP ghost scalar shift must be monotonically suppressed by Bahr-Dittrich geodesic refinement',
  )

  assertCondition(
    elapsedSeconds < 15.0,
    `Total runtime must stay below 15 s budget (got ${elapsedSeconds.toFixed(2)} s)`,
  )

  console.log(`ALL ${passedAssertions} ASSERTIONS PASSED (0 failures, ${elapsedSeconds.toFixed(2)} s).`)
}

main()
