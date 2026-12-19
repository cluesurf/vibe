// =================================================================================================
// EXECUTABLE LABORATORY RUNNER: DYNAMICAL (3, 1) SIGNATURE SELECTION IN L_{5, 2}, CURVED 2T
// CONFORMAL DILATON GRAVITY ON D_4, AND FIRST-ORDER CARTAN-PALATINI CURVED DISCRETE BIANCHI
// =================================================================================================
//
// Run directly:
//   npx tsx --no-warnings=ExperimentalWarning test/experiment/curved-2t-conformal-dilaton-and-cartan-bianchi-d4-lab.ts
// =================================================================================================

import { runCurved2TConformalAndCartanD4Lab } from '../../code/physics/curved-2t-conformal-dilaton-and-cartan-bianchi-d4-lab'

function assertCondition(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`FAIL: ${message}`)
  }
}

function main(): void {
  const startedMilliseconds = performance.now()
  const report = runCurved2TConformalAndCartanD4Lab()
  const elapsedSeconds = (performance.now() - startedMilliseconds) / 1000

  const test1 = report.test1SignatureSelection
  const test2 = report.test2ConformalDilatonShadow
  const test3 = report.test3CartanPalatiniBianchi

  console.log(
    '=================================================================================================',
  )
  console.log(
    'DYNAMICAL (3, 1) SIGNATURE SELECTION, CURVED 2T CONFORMAL DILATON GRAVITY, & CARTAN-PALATINI LAB',
  )
  console.log(
    '=================================================================================================',
  )
  console.log(`Elapsed: ${elapsedSeconds.toFixed(2)} s`)
  console.log('')

  // --- TEST 1 ---
  console.log('--- TEST 1A: L_{5, 2} PRIMITIVE SUBLATTICES AND EXACT Sp(2, R) REDUCTION ---')
  for (const row of test1.sublatticeAndSp2RAudits) {
    const shadowText =
      row.sp2RReducedShadowSignature === null
        ? 'none'
        : `(${row.sp2RReducedShadowSignature[0]}, ${row.sp2RReducedShadowSignature[1]})`
    const constraintText =
      row.sp2RShadowConstraintMaximumError === null
        ? 'n/a'
        : row.sp2RShadowConstraintMaximumError.toExponential(2)
    console.log(
      `  (${row.spacelikeCount},${row.timelikeCount}) rank=${row.rank} det=${row.gramDeterminant} primitive=${row.primitiveInL52} even=${row.evenLattice} | sp2Error=${row.sp2RBracketClosureMaximumError.toExponential(1)} null2Plane=${row.admitsNonCollinearNullTwoPlane} (||L||=${row.nonCollinearAngularMomentumNorm.toFixed(3)}) -> shadow=${shadowText} (error=${constraintText}) | ${row.label}`,
    )
  }
  console.log('')

  console.log('--- TEST 1B: HADAMARD CAUCHY STABILITY OVER T = 20 STEPS ---')
  for (const row of test1.hadamardCauchyAudits) {
    console.log(
      `  ${row.label} [${row.latticeStencil}, modes=${row.testedModeCount}]: unstable=${row.unstableModeCount} (${(100 * row.unstableModeFraction).toFixed(1)}%), max|lambda|=${row.maximumStepEigenvalueModulus.toFixed(6)}, |lambda|^20=${row.spectralGrowthFactorOver20Steps.toExponential(3)}, minEnergy=${row.minimumCauchyEnergyEigenvalue.toFixed(3)}, unitary=${row.boundedUnitaryPropagation}`,
    )
  }
  console.log(
    `  D_3 FCC spatial slice comparison: (4,0) elliptic max|lambda|=${test1.hadamardD3FccComparison.elliptic40MaximumEigenvalueModulus.toFixed(6)} (growth^20=${test1.hadamardD3FccComparison.elliptic40GrowthOver20Steps.toExponential(3)}) vs (3,1) Lorentzian max|lambda|=${test1.hadamardD3FccComparison.lorentzian31MaximumEigenvalueModulus.toFixed(12)} (growth^20=${test1.hadamardD3FccComparison.lorentzian31GrowthOver20Steps.toFixed(12)})`,
  )
  console.log('')

  console.log('--- TEST 1C: HUYGENS SHARP WAVEFRONT PROPAGATION (2+1D vs 3+1D vs 4+1D) ---')
  for (const row of test1.huygensWavefrontAudits) {
    console.log(
      `  ${row.spacetimeSignature} (d_s=${row.spatialDimension}): frontPeak=${row.wavefrontPeakAmplitude.toFixed(5)}, wakeMaximum=${row.wakeMaximumAmplitude.toExponential(3)}, wake/front=${row.wakeOverFrontAmplitudeRatio.toExponential(3)}, wakeEnergyFraction=${row.wakeOverTotalEnergyFraction.toExponential(3)}, originNumerical=${row.numericalOriginAmplitudeAtEvaluationTime.toExponential(3)}, exactGreenWake=${row.exactRetardedGreenAtWakeProbe.toExponential(3)}, sharp=${row.sharpHuygensWavefront}`,
    )
  }
  console.log('')

  console.log('--- TEST 1D: EHRENFEST ORBIT STABILITY, SPIN-2 POLARIZATIONS, & JOINT SIEVE ---')
  for (const row of test1.ehrenfestOrbitAudits) {
    console.log(
      `  ${row.spacetimeSignature}: V_eff''(1)=${row.analyticEffectivePotentialSecondDerivative.toFixed(1)}, maximumDrift=${row.circularOrbitPerturbationMaximumDrift.toFixed(4)}, bounded=${row.orbitRemainsBoundedOver2000Steps}, spin2Polarizations=${row.propagatingSpin2WeylPolarizations}, pass=${row.passesOrbitAndGravitonTest}`,
    )
  }
  console.log(
    `  Joint four-test sieve unique winner inside L_{5, 2}: ${test1.uniqueSelectedSignatureLabel}`,
  )
  console.log('')

  // --- TEST 2 ---
  console.log('--- TEST 2A/2B: DISCRETE WEYL-INVARIANT CONFORMAL DILATON GRAVITY ON CURVED D_4 ---')
  for (const audit of [test2.metricAWeylAudit, test2.metricCWeylAudit]) {
    console.log(
      `  ${audit.metricName} | exact global constant Weyl residual at N=2: ${audit.globalConstantWeylExactResidualAtN2.toExponential(3)}`,
    )
    for (const point of audit.resolutionPoints) {
      console.log(
        `    N=${point.gridSize} (a=${point.spacing.toFixed(4)}): S_additive=${point.additiveActionBaseline.toFixed(6)}, |dS_additive_Weyl|=${point.additiveWeylAbsoluteResidual.toExponential(3)} (relative=${point.additiveWeylRelativeResidual.toExponential(2)}), |dS_composite_Weyl|=${point.compositeExactWeylAbsoluteResidual.toExponential(2)}, |dS_matter_Weyl|=${point.matterScalarWeylAbsoluteResidual.toExponential(3)}, |S_additive-S_composite|=${point.additiveMinusCompositeAbsoluteDifference.toExponential(3)}`,
      )
    }
    console.log(
      `    Slopes vs a=1/N: additiveWeyl(N=2..5)=${audit.additiveWeylSlopeFullN2ToN5.toFixed(3)} (N=3..5: ${audit.additiveWeylAsymptoticSlopeN3ToN5.toFixed(3)}), matterWeyl(N=2..5)=${audit.matterScalarWeylSlopeFullN2ToN5.toFixed(3)} (N=3..5: ${audit.matterScalarWeylAsymptoticSlopeN3ToN5.toFixed(3)})`,
    )
  }
  console.log('  Smooth continuum-L^2 Weyl gauge second-derivative convergence across N = 2, 3, 4, 5 (Metric A):')
  for (const row of test2.smoothWeylRayleighConvergenceAcrossN) {
    console.log(
      `    N=${row.gridSize}: |d2S_gauge|=${row.additiveSmoothWeylGaugeSecondDerivativeAbsolute.toExponential(3)}, d2S_invariant=${row.additiveSmoothInvariantConformalSecondDerivative.toFixed(4)}, ratio=${row.ratioGaugeOverInvariant.toExponential(3)}`,
    )
  }
  console.log(
    `    Smooth Weyl gauge second-derivative slope vs a = ${test2.smoothWeylRayleighConvergenceSlope.toFixed(3)}`,
  )
  console.log('')

  console.log('--- TEST 2C: FULL 64 x 64 JOINT (log Omega, log phi) HESSIAN & HEALTHY SCALAR s ---')
  for (const hessianAudit of [test2.metricAJoint64Hessian, test2.metricCJoint64Hessian]) {
    console.log(
      `  ${hessianAudit.metricName} (V=${hessianAudit.vertexCount}, 2V=${hessianAudit.jointDimension}):`,
    )
    console.log(
      `    FD cross-check maximumError=${hessianAudit.additiveHessianFiniteDifferenceCheckMaximumError.toExponential(3)}`,
    )
    console.log(
      `    Bare Einstein frame (beta=0): negativeConformal=${hessianAudit.bareEinsteinFrameNegativeConformalModeCount}/31 in [${hessianAudit.bareEinsteinFrameMostNegativeEigenvalue.toFixed(3)}, ${hessianAudit.bareEinsteinFrameLeastNegativeEigenvalue.toFixed(3)}]`,
    )
    console.log(
      `    Composite exact Weyl 64x64: exactZeroModes=${hessianAudit.compositeExactWeylZeroModeCount} (Weyl orbit max|ev|=${hessianAudit.compositeExactWeylOrbitRayleighMaximumAbsolute.toExponential(2)}), invariant GHP negative=${hessianAudit.compositeExactInvariantGibbonsHawkingPerryNegativeCount}/31 in [${hessianAudit.compositeExactInvariantMostNegativeEigenvalue.toFixed(3)}, ${hessianAudit.compositeExactInvariantLeastNegativeEigenvalue.toFixed(3)}]`,
    )
    console.log(
      `    Additive 64x64: smoothGaugeForm=${hessianAudit.additiveSmoothWeylGaugeRayleighAbsolute.toExponential(3)} vs smoothInvariantForm=${hessianAudit.additiveSmoothInvariantConformalRayleigh.toFixed(3)} | Weyl32 range=[${hessianAudit.additiveWeylSubspaceEigenvalueRange[0].toFixed(3)}, ${hessianAudit.additiveWeylSubspaceEigenvalueRange[1].toFixed(3)}] | Invariant31 negative=${hessianAudit.additiveInvariantSubspaceNegativeModeCount}/31 | full64 (negative=${hessianAudit.additiveFull64NegativeCount}, zero=${hessianAudit.additiveFull64ZeroOrNearZeroCount}, positive=${hessianAudit.additiveFull64PositiveCount})`,
    )
    console.log(
      `    Orthogonal physical matter scalar s (31 non-constant modes): positive=${hessianAudit.matterScalarNonConstantPositiveModeCount}/31 in [${hessianAudit.matterScalarMinimumNonConstantEigenvalue.toFixed(4)}, ${hessianAudit.matterScalarMaximumNonConstantEigenvalue.toFixed(4)}]`,
    )
  }
  console.log(
    `  Spin-2 TT graviton eigenvalue at N=4 (phi=sqrt(6)): ${test2.spin2TransverseTracelessPositiveEigenvalue.toFixed(4)} (continuum +4 pi^2 = ${(4 * Math.PI * Math.PI).toFixed(4)}, zero Stelle ghosts=${test2.zeroStelleSpin2GhostsVerified})`,
  )
  console.log('')

  // --- TEST 3 ---
  console.log('--- TEST 3: FIRST-ORDER CARTAN-PALATINI / HOLST CURVED BIANCHI & TRANSLATION AUDIT ---')
  console.log(
    `  Flat T^4 in O(1) nontrivial SO(4) gauge: max||T_e||_F=${test3.flatTorusTorsionEquationZeroInNontrivialGaugeMaximumFrobenius.toExponential(3)} | exact F=0 translation residual=${test3.flatBackgroundExactTranslationResidualFZero.toExponential(3)}`,
  )
  console.log(
    `  Linearized closed curvature delta F = d(delta omega) exact translation residuals: star=${test3.linearizedClosedCurvatureStarTranslationResidualExact.toExponential(3)}, periodicTorus=${test3.linearizedClosedCurvatureTorusTranslationResidualExact.toExponential(3)}`,
  )
  console.log(
    `  Curved S^4(K=0.25) analytical vs 4th-order Richardson FD torsion check: maximumError=${test3.analyticalVsFiniteDifferenceTorsionCheckMaximumError.toExponential(3)}`,
  )
  console.log(
    `  Strong O(1) Lorentzian SO^+(3,1) star: Holst gaugeError=${test3.strongO1LorentzianSo31StarGaugeInvarianceError.toExponential(3)}, Bianchi=${test3.strongO1LorentzianSo31StarBianchiResidual.toExponential(3)}, maxCommutator=${test3.strongO1LorentzianSo31StarMaximumCommutator.toFixed(3)}`,
  )
  console.log(
    `  Strong O(1) SO(4) curved N=2 T^4: gaugeError=${test3.strongO1So4CurvedTorusGaugeInvarianceError.toExponential(3)}, Bianchi(1920 tets)=${test3.strongO1So4CurvedTorusBianchiResidualAcross1920Tetrahedra.toExponential(3)}, exact|d_xi S_Pal|=${test3.strongO1So4CurvedTorusExactTranslationalResidual.toExponential(3)}`,
  )
  console.log(
    `  Dual 24-cell octahedron O(1) Bianchi: SO(4)=${test3.dualOctahedronStrongO1So4BianchiResidual.toExponential(3)}, SO^+(3,1)=${test3.dualOctahedronStrongO1So31BianchiResidual.toExponential(3)}`,
  )
  console.log('  Curved S^4(K) D_4 16-cell star Cartan-Palatini vs Bahr-Dittrich curved simplices:')
  for (const row of test3.curvedSphericalS4StarRows) {
    console.log(
      `    K=${row.curvatureK.toFixed(2)}: S_Pal=${row.centeredPalatiniAction.toFixed(6)} (ref=${row.continuumReferenceHalfIntegralR.toFixed(6)}), S_Holst=${row.centeredHolstActionAtGamma12.toFixed(6)}, gaugeErr=${row.localLorentzGaugeError.toExponential(2)}, Bianchi=${row.maximumBianchiResidualFrobenius.toExponential(2)}, ||U_f-I||=${row.maximumPlaquetteCurvatureNorm.toFixed(4)} | offCenter|d_xi S|=${row.offCenterTranslationalFirstVariationExact.toExponential(3)}, singleVertexQuadId=${row.singleVertexQuadraticShiftIdentityExact.toExponential(2)} | BD_S4_eps=${row.bahrDittrichSphericalS4MaximumDeficit.toExponential(2)} vs flat_eps=${row.flatSimplexReggeMaximumDeficit.toFixed(4)}`,
    )
  }
  console.log(
    `    Curved S^4 star offCenter first-variation slope vs K: ${test3.curvedS4StarOffCenterTranslationalSlopeVsK.toFixed(4)}`,
  )
  console.log('  Weyl-curved periodic T^4 (N=2 D_4, Metric B) Cartan-Palatini:')
  for (const row of test3.weylCurvedTorusN2Rows) {
    console.log(
      `    N=${row.gridSize} shear=${row.shearAmplitude.toFixed(2)}: S_Pal=${row.palatiniAction.toFixed(6)}, gaugeErr=${row.localLorentzGaugeError.toExponential(2)}, Bianchi=${row.maximumBianchiResidualAcrossTetrahedra.toExponential(2)}, ||U_f-I||=${row.maximumPlaquetteCurvatureNorm.toFixed(4)}, exact|d_xi S_Pal|=${row.exactTranslationalFirstVariationAbsolute.toExponential(3)} (relative=${row.relativeTranslationalResidual.toExponential(2)})`,
    )
  }
  console.log('  Weyl-curved periodic T^4 (N=3 D_4 simple graph, Metric B) Cartan-Palatini:')
  for (const row of test3.weylCurvedTorusN3Rows) {
    console.log(
      `    N=${row.gridSize} shear=${row.shearAmplitude.toFixed(2)}: S_Pal=${row.palatiniAction.toFixed(6)}, gaugeErr=${row.localLorentzGaugeError.toExponential(2)}, Bianchi=${row.maximumBianchiResidualAcrossTetrahedra.toExponential(2)}, ||U_f-I||=${row.maximumPlaquetteCurvatureNorm.toFixed(4)}, exact|d_xi S_Pal|=${row.exactTranslationalFirstVariationAbsolute.toExponential(3)} (relative=${row.relativeTranslationalResidual.toExponential(2)})`,
    )
  }
  console.log(
    `    Weyl-curved N=3 T^4 translational residual slope vs shear: ${test3.weylCurvedTorusN3TranslationalSlopeVsShear.toFixed(4)}`,
  )
  console.log('')

  // ===============================================================================================
  // FAIL-CLOSED HARD ASSERTIONS
  // ===============================================================================================

  // Test 1 assertions
  assertCondition(
    test1.sublatticeAndSp2RAudits.length === 8,
    'All 8 accessible signatures in L_{5, 2} must be audited',
  )
  for (const row of test1.sublatticeAndSp2RAudits) {
    assertCondition(row.primitiveInL52, `${row.label} must embed primitively into L_{5, 2}`)
    assertCondition(row.evenLattice, `${row.label} must be an even lattice`)
    assertCondition(
      row.sp2RBracketClosureMaximumError < 1e-13,
      `Sp(2, R) Poisson bracket closure must hold for ${row.label}`,
    )
    if (row.timelikeCount >= 2 && row.spacelikeCount >= 2) {
      assertCondition(
        row.admitsNonCollinearNullTwoPlane &&
          row.sp2RShadowConstraintMaximumError !== null &&
          row.sp2RShadowConstraintMaximumError < 1e-13 &&
          row.sp2RShadowInducedMetricMaximumError !== null &&
          row.sp2RShadowInducedMetricMaximumError < 1e-13,
        `q=2 parent ${row.label} must admit non-collinear Sp(2, R) shadow reduction`,
      )
    } else {
      assertCondition(
        !row.admitsNonCollinearNullTwoPlane,
        `q<=1 signature ${row.label} must NOT admit non-collinear Sp(2, R) null 2-planes`,
      )
    }
  }

  for (const row of test1.hadamardCauchyAudits) {
    if (row.timelikeCount === 1) {
      assertCondition(
        row.boundedUnitaryPropagation &&
          Math.abs(row.maximumStepEigenvalueModulus - 1) < 1e-12 &&
          Math.abs(row.spectralGrowthFactorOver20Steps - 1) < 1e-11,
        `Single-time Lorentzian ${row.label} must have exact |lambda|=1 unitary propagation`,
      )
    } else {
      assertCondition(
        !row.boundedUnitaryPropagation &&
          row.unstableModeCount > 0 &&
          row.spectralGrowthFactorOver20Steps > 1e5,
        `Non-Lorentzian ${row.label} must fail Hadamard stability with exponential blowup`,
      )
    }
  }
  assertCondition(
    test1.hadamardD3FccComparison.elliptic40GrowthOver20Steps > 1e8 &&
      Math.abs(test1.hadamardD3FccComparison.lorentzian31GrowthOver20Steps - 1) < 1e-12,
    'D_3 FCC spatial slice must blow up for (4, 0) elliptic and remain unitary for (3, 1) Lorentzian',
  )

  const huygens2 = test1.huygensWavefrontAudits.find((row) => row.spatialDimension === 2)!
  const huygens3 = test1.huygensWavefrontAudits.find((row) => row.spatialDimension === 3)!
  const huygens4 = test1.huygensWavefrontAudits.find((row) => row.spatialDimension === 4)!
  assertCondition(
    huygens3.sharpHuygensWavefront &&
      huygens3.wakeOverFrontAmplitudeRatio < 1e-4 &&
      Math.abs(huygens3.exactRetardedGreenAtWakeProbe) < 1e-14,
    '3+1D must satisfy Huygens sharp wavefront propagation with zero wake',
  )
  assertCondition(
    !huygens2.sharpHuygensWavefront &&
      huygens2.wakeOverFrontAmplitudeRatio > 0.05 &&
      Math.abs(huygens2.exactRetardedGreenAtWakeProbe) > 1e-3 &&
      Math.abs(
        huygens2.numericalOriginAmplitudeAtEvaluationTime - huygens2.exactRetardedGreenAtWakeProbe,
      ) < 1e-4,
    '2+1D must exhibit a persistent nonzero Huygens wake matching the exact Poisson formula',
  )
  assertCondition(
    !huygens4.sharpHuygensWavefront &&
      huygens4.wakeOverFrontAmplitudeRatio > 0.01 &&
      Math.abs(huygens4.exactRetardedGreenAtWakeProbe) > 1e-4 &&
      Math.abs(
        huygens4.numericalOriginAmplitudeAtEvaluationTime - huygens4.exactRetardedGreenAtWakeProbe,
      ) < 1e-4,
    '4+1D must exhibit a persistent nonzero Huygens wake matching the exact Hadamard formula',
  )
  const ehrenfest4 = test1.ehrenfestOrbitAudits.find((row) => row.spatialDimension === 4)!
  assertCondition(
    !ehrenfest4.orbitRemainsBoundedOver2000Steps &&
      ehrenfest4.circularOrbitPerturbationMaximumDrift > 0.5,
    '4+1D marginal orbit with velocity kick must drift unboundedly',
  )
  assertCondition(
    test1.uniqueSelectedSignatureLabel === '(3, 1)',
    `Joint four-test sieve inside L_{5, 2} must uniquely select (3, 1), got ${test1.uniqueSelectedSignatureLabel}`,
  )

  // Test 2 assertions
  for (const audit of [test2.metricAWeylAudit, test2.metricCWeylAudit]) {
    assertCondition(
      audit.globalConstantWeylExactResidualAtN2 < 1e-13,
      `${audit.metricName} global constant Weyl scaling must be exact to < 1e-13`,
    )
    assertCondition(
      audit.additiveWeylAsymptoticSlopeN3ToN5 > 1.75 &&
        audit.additiveWeylAsymptoticSlopeN3ToN5 < 2.35,
      `${audit.metricName} additive Weyl residual must converge at ~O(a^2) for N=3..5 (got ${audit.additiveWeylAsymptoticSlopeN3ToN5})`,
    )
    assertCondition(
      audit.matterScalarWeylAsymptoticSlopeN3ToN5 > 1.65 &&
        audit.matterScalarWeylAsymptoticSlopeN3ToN5 < 2.35,
      `${audit.metricName} matter scalar Weyl residual must converge toward O(a^2) for N=3..5 (got ${audit.matterScalarWeylAsymptoticSlopeN3ToN5})`,
    )
    for (const point of audit.resolutionPoints) {
      assertCondition(
        point.compositeExactWeylAbsoluteResidual < 1e-13,
        `${audit.metricName} N=${point.gridSize} composite-length Weyl invariance must be < 1e-13`,
      )
    }
  }
  assertCondition(
    test2.smoothWeylRayleighConvergenceSlope > 1.5 && test2.smoothWeylRayleighConvergenceSlope < 2.4,
    `Smooth continuum-L^2 Weyl gauge second derivative must vanish toward 0 with a = 1/N (got ${test2.smoothWeylRayleighConvergenceSlope})`,
  )
  for (const hessianAudit of [test2.metricAJoint64Hessian, test2.metricCJoint64Hessian]) {
    assertCondition(
      hessianAudit.additiveHessianFiniteDifferenceCheckMaximumError < 1e-6,
      `${hessianAudit.metricName} analytical 64x64 Hessian must match direct FD`,
    )
    assertCondition(
      hessianAudit.bareEinsteinFrameNegativeConformalModeCount === 31,
      `${hessianAudit.metricName} bare Einstein frame must have 31/31 GHP negative modes`,
    )
    assertCondition(
      hessianAudit.compositeExactWeylZeroModeCount >= 32 &&
        hessianAudit.compositeExactWeylOrbitRayleighMaximumAbsolute < 1e-11,
      `${hessianAudit.metricName} composite Weyl formulation must have exact 32-mode Weyl zero kernel`,
    )
    assertCondition(
      hessianAudit.compositeExactInvariantGibbonsHawkingPerryNegativeCount === 31 &&
        hessianAudit.additiveInvariantSubspaceNegativeModeCount === 31,
      `${hessianAudit.metricName} must retain 31/31 negative GHP eigenvalues in gauge-invariant (alpha+beta) Einstein frame`,
    )
    assertCondition(
      hessianAudit.matterScalarNonConstantPositiveModeCount === 31 &&
        hessianAudit.matterScalarMinimumNonConstantEigenvalue > 0,
      `${hessianAudit.metricName} physical matter scalar s must have 31/31 strictly positive kinetic eigenvalues`,
    )
  }
  assertCondition(
    test2.zeroStelleSpin2GhostsVerified,
    'Spin-2 TT graviton eigenvalue must remain strictly positive (~ +4 pi^2) with zero Stelle C^2 ghosts',
  )

  // Test 3 assertions
  assertCondition(
    test3.flatTorusTorsionEquationZeroInNontrivialGaugeMaximumFrobenius < 1e-14,
    `Flat T^4 discrete first-order torsion equation must vanish to < 1e-14 in arbitrary O(1) SO(4) gauge (got ${test3.flatTorusTorsionEquationZeroInNontrivialGaugeMaximumFrobenius})`,
  )
  assertCondition(
    test3.analyticalVsFiniteDifferenceTorsionCheckMaximumError < 1e-10,
    'Analytical discrete first-order torsion equation must match 4th-order Richardson FD to < 1e-10',
  )
  assertCondition(
    test3.flatBackgroundExactTranslationResidualFZero < 1e-14,
    'Exact discrete translation delta e = D_U xi must leave S_Pal invariant to < 1e-14 at F = 0',
  )
  assertCondition(
    test3.linearizedClosedCurvatureStarTranslationResidualExact < 1e-14 &&
      test3.linearizedClosedCurvatureTorusTranslationResidualExact < 1e-14,
    `Exact discrete translation delta e = D_U xi must vanish to < 1e-14 under arbitrary linearized closed curvature delta F = d(delta omega) (star=${test3.linearizedClosedCurvatureStarTranslationResidualExact}, torus=${test3.linearizedClosedCurvatureTorusTranslationResidualExact})`,
  )
  assertCondition(
    test3.strongO1LorentzianSo31StarGaugeInvarianceError < 1e-14 &&
      test3.strongO1LorentzianSo31StarBianchiResidual < 5e-14 &&
      test3.strongO1LorentzianSo31StarMaximumCommutator > 0.5,
    'Strong O(1) non-commuting Lorentzian SO^+(3,1) Cartan-Palatini/Holst gauge invariance (< 1e-14) and Bianchi (< 5e-14) must hold',
  )
  assertCondition(
    test3.dualOctahedronStrongO1So4BianchiResidual < 1e-14 &&
      test3.dualOctahedronStrongO1So31BianchiResidual < 5e-14,
    'Dual 24-cell octahedron O(1) non-Abelian Bianchi must hold to < 1e-14 for SO(4) and < 5e-14 for SO^+(3,1)',
  )
  assertCondition(
    test3.strongO1So4CurvedTorusGaugeInvarianceError < 1e-14 &&
      test3.strongO1So4CurvedTorusBianchiResidualAcross1920Tetrahedra < 1e-14 &&
      test3.strongO1So4CurvedTorusExactTranslationalResidual > 1e-2,
    'Strong O(1) non-Abelian SO(4) curved N=2 T^4 must preserve exact gauge/Bianchi (< 1e-14) while exhibiting O(F * xi) curved translational residual',
  )
  for (const row of test3.curvedSphericalS4StarRows) {
    assertCondition(
      row.localLorentzGaugeError < 1e-14,
      `Curved S^4(K=${row.curvatureK}) local Lorentz gauge invariance must hold to < 1e-14`,
    )
    assertCondition(
      row.maximumBianchiResidualFrobenius < 1e-14,
      `Curved S^4(K=${row.curvatureK}) non-Abelian Bianchi must hold to < 1e-14`,
    )
    assertCondition(
      row.offCenterTranslationalFirstVariationExact > 1e-6 &&
        row.singleVertexQuadraticShiftIdentityExact < 1e-14,
      `Curved S^4(K=${row.curvatureK}) must exhibit nonzero off-center curved translational residual and exact xi^xi=0 quadratic identity`,
    )
    assertCondition(
      row.bahrDittrichSphericalS4MaximumDeficit < 1e-13 && row.flatSimplexReggeMaximumDeficit > 1e-3,
      `Bahr-Dittrich curved S^4(K=${row.curvatureK}) simplices must restore < 1e-13 deficit vs nonzero flat-simplex deficit`,
    )
  }
  assertCondition(
    test3.curvedS4StarOffCenterTranslationalSlopeVsK > 1.9 &&
      test3.curvedS4StarOffCenterTranslationalSlopeVsK < 2.15,
    `Curved S^4 star off-center translational residual must scale quadratically O(K^2) (got ${test3.curvedS4StarOffCenterTranslationalSlopeVsK})`,
  )
  for (const row of [...test3.weylCurvedTorusN2Rows, ...test3.weylCurvedTorusN3Rows]) {
    assertCondition(
      row.localLorentzGaugeError < 1e-14,
      `Weyl-curved T^4 (N=${row.gridSize}, shear=${row.shearAmplitude}) local Lorentz gauge invariance must hold to < 1e-14`,
    )
    assertCondition(
      row.maximumBianchiResidualAcrossTetrahedra < 1e-14,
      `Weyl-curved T^4 (N=${row.gridSize}, shear=${row.shearAmplitude}) non-Abelian Bianchi must hold to < 1e-14`,
    )
  }
  for (const row of test3.weylCurvedTorusN3Rows) {
    assertCondition(
      row.exactTranslationalFirstVariationAbsolute > 1e-5,
      `Weyl-curved N=3 T^4 (shear=${row.shearAmplitude}) must exhibit nonzero curved translational residual (got ${row.exactTranslationalFirstVariationAbsolute})`,
    )
  }
  assertCondition(
    test3.weylCurvedTorusN3TranslationalSlopeVsShear > 1.85 &&
      test3.weylCurvedTorusN3TranslationalSlopeVsShear < 2.15,
    `Weyl-curved N=3 T^4 translational residual must scale quadratically O(shear^2) (got ${test3.weylCurvedTorusN3TranslationalSlopeVsShear})`,
  )

  console.log('ALL ASSERTIONS PASSED (0 failures).')
}

main()
