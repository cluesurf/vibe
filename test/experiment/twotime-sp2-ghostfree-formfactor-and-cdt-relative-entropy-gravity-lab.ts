// =================================================================================================
// EXECUTABLE LABORATORY RUNNER: TWO-TIME Sp(2, R) / F-THEORY U_2 GHOST ELIMINATION, GHOST-FREE
// ENTIRE-FUNCTION D_4 HEAT-KERNEL GRAVITY & UNITARY D_{3, 1} CAUSAL OPERATOR, AND
// REFLECTION-POSITIVE CDT / SECOND-ORDER HOLOGRAPHIC RELATIVE-ENTROPY GRAVITY LAB
// =================================================================================================
//
// Run directly with zero external dependencies:
//   node --experimental-strip-types test/experiment/twotime-sp2-ghostfree-formfactor-and-cdt-relative-entropy-gravity-lab.ts
// =================================================================================================

import { runTwoTimeSp2GhostFreeAndCdtRelativeEntropyLab } from '../../code/physics/twotime-sp2-ghostfree-formfactor-and-cdt-relative-entropy-gravity-lab.ts'

function assertExact(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`FAIL: ${message}`)
  }
}

function main(): void {
  const startedMs = performance.now()
  const report = runTwoTimeSp2GhostFreeAndCdtRelativeEntropyLab()
  const elapsedSec = (performance.now() - startedMs) / 1000

  const t1 = report.test1TwoTimeElimination
  const t2 = report.test2GhostFreeAndUnitary
  const t3 = report.test3CdtAndRelativeEntropy

  console.log(
    '=================================================================================================',
  )
  console.log(
    'TWO-TIME Sp(2, R) / U_2, GHOST-FREE ENTIRE-FUNCTION & UNITARY D_{3, 1}, AND CDT / KMB LAB',
  )
  console.log(
    '=================================================================================================',
  )
  console.log(`Elapsed: ${elapsedSec.toFixed(3)} s`)
  console.log('')

  // --- TEST 1 ---
  console.log('--- TEST 1: ELIMINATING TWO-TIME GHOSTS (Sp(2, R) GAUGE ALGEBRA & F-THEORY II_{10, 2}) ---')
  for (const red of [t1.reductionL42, t1.reductionL52Ambient, t1.reductionL52OrthogonalDirectSum]) {
    console.log(
      `  ${red.latticeLabel} | ambSig=(${red.ambientSignature.join(',')}) -> redSig=(${red.reducedSignature.join(',')}) | phaseSpace ${red.phaseSpaceDimensionInitial}->${red.phaseSpaceDimensionAfterUFixed}->${red.physicalPhaseSpaceDimensionAfterMassShell}`,
    )
    console.log(
      `    Exact bigint Sp(2,R)+{L_AB,Q_a}=0: ${red.exactBigIntSp2AndLorentzClosureZeroError} | Float64 Chevalley err=${red.sp2ChevalleyBracketMaxError.toExponential(2)}, Bars T_ij err=${red.sp2BarsSymmetricTensorMaxError.toExponential(2)}, Jacobi err=${red.sp2JacobiIdentityMaxError.toExponential(2)}`,
    )
    console.log(
      `    ${red.lorentzConformalGeneratorCount} generators: {L_AB,Q_a} err=${red.generatorsCommuteWithSp2MaxError.toExponential(2)}, Lie err=${red.generatorsLieAlgebraBracketMaxError.toExponential(2)}, Dirac Lie err=${red.reducedGeneratorsDiracAlgebraMaxError.toExponential(2)}`,
    )
    console.log(
      `    det(C)=${red.secondClassConstraintDeterminant.toFixed(6)}, {Q_2,Phi} err=${red.remainingHamiltonianQ2FirstClassMaxError.toExponential(2)}, Borel X^u err=${red.borelCayleyCoordinateMatchMaxError.toExponential(2)}, {x,p}_D err=${red.diracCanonicalBracketMaxError.toExponential(2)}, {Phi,Z}_D err=${red.diracConstraintVanishingMaxError.toExponential(2)}`,
    )
    console.log(
      `    Physical kinetic energy: allPositive=${red.allSampleStatesPositiveKineticNorm}, min(p_time^2)=${red.minimumPhysicalEnergySquared.toFixed(6)}, min(-g^{tt} p_time^2)=${red.minimumSpatialKineticNorm.toFixed(6)} (g^{tt}=${red.timeInverseMetricEntry.toFixed(2)}), ghosts=${red.negativeNormGhostModeCount}`,
    )
  }
  const ft = t1.fTheorySplitII102
  console.log(
    `  F-Theory II_{10,2} = E_{10} (+) U_2: det(II_{10,2})=${ft.gramII102Determinant}, even=${ft.gramII102EvenDiagonal}, sig=(${ft.gramII102Signature.join(',')}) | E_{10}: det=${ft.e10BlockDeterminant}, sig=(${ft.e10BlockSignature.join(',')}) | U_2: det=${ft.u2BlockDeterminant}, sig=(${ft.u2BlockSignature.join(',')})`,
  )
  console.log(
    `    SL(2,Z): det(S)=${ft.sl2zGeneratorSDeterminant}, det(T)=${ft.sl2zGeneratorTDeterminant}, S^2=-I_2=${ft.sl2zS2OnU2IsMinusIdentity}, (ST)^3=-I_2=${ft.sl2zSTCubedOnU2IsMinusIdentity}, S^4=I=${ft.sl2zS4IsIdentity12}, (ST)^6=I=${ft.sl2zST6IsIdentity12}`,
  )
  console.log(
    `    Fixes all 10 E_{10} basis=${ft.sl2zFixesAllTenE10BasisVectorsPointwise}, preserves Omega_{U_2}=${ft.sl2zPreservesAntisymmetricSymplecticFormOmegaU2}, breaks indefinite G_{U_2}=${ft.sl2zDoesNotPreserveIndefiniteSpacetimeMetricGU2}`,
  )
  console.log(
    `    Upper half-plane Im err=${ft.mobiusUpperHalfPlanePositivityMaxError.toExponential(2)}, torus M(tau) minEig=${ft.positiveDefiniteTorusMetricMinEigenvalue.toFixed(6)} > 0, SL(2,Z) cov err=${ft.torusMetricSl2zCovarianceMaxError.toExponential(2)}`,
  )
  console.log('')

  // --- TEST 2 ---
  console.log('--- TEST 2: STELLE C^2 GHOST VS STAROBINSKY R^2 VS ENTIRE-FUNCTION IDG VS UNITARY D_{3,1} ---')
  const ta = t2.theoryAStelle
  console.log(
    `  Theory A (Stelle alpha=1/6, beta=1/2): N_zeros=${ta.spin2ZeroCountsByRadius.map((z) => `R=${z.radius}:${z.zeroCountReal.toFixed(6)}`).join(', ')}`,
  )
  console.log(
    `    Res(s=0)=${ta.spin2ResidueAtZero.re.toFixed(12)}+${ta.spin2ResidueAtZero.im.toExponential(1)}i, Res(s=2 ghost)=${ta.spin2ResidueAtGhostPole.re.toFixed(12)}+${ta.spin2ResidueAtGhostPole.im.toExponential(1)}i, scalaron projRes=${ta.spin0ProjectorResidueAtScalaron.re.toFixed(12)}`,
  )
  console.log(
    `    Static Yukawa ratios: GR=+1, ghost=${ta.staticSourceGhostYukawaRatio.toFixed(12)} (-4/3), scalaron=+${ta.staticSourceScalaronYukawaRatio.toFixed(12)} (+1/3), sum=${ta.staticPotentialCancellationSum.toExponential(2)}`,
  )

  const tb = t2.theoryBStarobinsky
  console.log(
    `  Theory B (Pure Starobinsky alpha=1/6, beta=0): spin-2 N_zeros=${tb.spin2ZeroCountsByRadius.map((z) => `R=${z.radius}:${z.zeroCountReal.toFixed(6)}`).join(', ')} (ghosts=${tb.spin2GhostCount})`,
  )
  console.log(
    `    spin-2 Res(s=0)=+${tb.spin2ResidueAtZero.re.toFixed(12)}, spin-0 N_zeros=${tb.spin0ZeroCountsByRadius.map((z) => `R=${z.radius}:${z.zeroCountReal.toFixed(6)}`).join(', ')}, scalaron projRes=+${tb.spin0ProjectorResidueAtScalaron.re.toFixed(12)}, Yukawa=+${tb.staticSourceScalaronYukawaRatio.toFixed(12)} (+1/3)`,
  )
  console.log(
    `    1-loop matter C^2 regeneration: SM+3nu_R (${tb.smPlus3NuRMatterCounts.join(',')}) -> N_eff=${tb.smPlus3NuREffectiveWeylNumerator}, c_W=${tb.smPlus3NuROneLoopC2Coefficient.toFixed(10)} | Min Spin(10) -> N_eff=${tb.minimalSpin10EffectiveWeylNumerator}, c_W=${tb.minimalSpin10OneLoopC2Coefficient.toFixed(10)}`,
  )

  const tc = t2.theoryCEntireFunctionIDG
  console.log(
    `  Theory C1 (D_4 heat-kernel IDG s*e^{-s/M^2}): N_zeros=${tc.heatKernelC1ZeroCountsByRadius.map((z) => `R=${z.radius}:${z.zeroCountReal.toFixed(12)}`).join(', ')}, Res(s=0)=+${tc.heatKernelC1ResidueAtZero.re.toFixed(12)}`,
  )
  console.log(
    `    1-loop graviton bubble: num=${tc.heatKernelC1OneLoopBubbleNumerical.toFixed(12)}, exact=M^4/8=${tc.heatKernelC1OneLoopBubbleExact.toFixed(12)} (relErr=${tc.heatKernelC1OneLoopBubbleRelativeError.toExponential(2)}) | massive scalar bubble=${tc.heatKernelC1MassiveScalarBubbleFinite.toFixed(10)}`,
  )
  console.log(
    `    Newtonian potential: V(0) num=${tc.heatKernelC1PotentialAtOriginNumerical.toFixed(12)}, exact=-M/sqrt(pi)=${tc.heatKernelC1PotentialAtOriginExact.toFixed(12)} | relDiff vs -1/r at r=12/M: ${tc.heatKernelC1RelativeDiffAtR12.toExponential(3)} | max Fourier vs erf relErr=${Math.max(...tc.heatKernelC1NewtonianProfile.map((p) => p.relativeErrorVsAnalytic)).toExponential(2)}`,
  )
  console.log(
    `    Honest C1 timelike UV blowup at E=3M: |G_2(+9M^2)| = ${tc.heatKernelC1TimelikePropagatorAtE3M.toFixed(4)}`,
  )
  console.log(
    `  Theory C2 (Tomboulis quartic s*e^{+s^2/M^4}): N_zeros=${tc.tomboulisC2ZeroCountsByRadius.map((z) => `R=${z.radius}:${z.zeroCountReal.toFixed(12)}`).join(', ')}, Res(s=0)=+${tc.tomboulisC2ResidueAtZero.re.toFixed(12)}`,
  )
  console.log(
    `    1-loop bubble=${tc.tomboulisC2OneLoopBubbleNumerical.toFixed(12)} (exact M^4/8=${tc.tomboulisC2OneLoopBubbleExact.toFixed(12)}), V(0)=${tc.tomboulisC2PotentialAtOriginNumerical.toFixed(10)}`,
  )
  console.log(
    `    Damped BOTH real axes: Euclidean |G_2(-9M^2)|=${tc.tomboulisC2EuclideanPropagatorAtK3M.toExponential(3)}, Timelike |G_2(+9M^2)|=${tc.tomboulisC2TimelikePropagatorAtE3M.toExponential(3)} | Honest Stokes-wedge blowup |G_2(9iM^2)|=${tc.tomboulisC2StokesWedgePropagatorAt9iM2.toExponential(3)}, micro-acausal L1 tail (|t|>1/M)=${(100 * tc.tomboulisC2MicroAcausalTailFractionOutsideOneOverM).toFixed(2)}%`,
  )

  const td = t2.theoryDDiscreteUnitaryD31
  console.log(
    `  Theory D (Discrete Unitary 3+1D D_{3,1} 6-port QCA): coin err=${td.coinUnitarityMaxError.toExponential(2)}, full L=${td.latticeExtentUnitarityCheck} (${td.hilbertSpaceDimensionUnitarityCheck}-dim) U^dag U err=${td.fullOperatorUnitarityMaxError.toExponential(2)}, ||U||=${td.operatorSpectralNorm.toFixed(12)}, max|sigma_k-1|=${td.singularValueMaxDeviationFromOne.toExponential(2)}`,
  )
  console.log(
    `    L=${td.propagationLatticeExtent} (${td.propagationHilbertDimension}-dim), T=${td.propagationTicks} ticks: outside-lightcone prob=${td.probabilityOutsideLightconeAllTicks.toExponential(2)}, wrong D_{3,1} parity prob=${td.probabilityOnWrongD31ParityAllTicks.toExponential(2)}, norm err=${td.normConservationMaxErrorAllTicks.toExponential(2)}, boundedAmp=${td.transitionAmplitudeBoundedVerified}, ghosts=${td.ghostModeCount}`,
  )
  console.log('')

  // --- TEST 3 ---
  console.log('--- TEST 3: REFLECTION-POSITIVE CDT TRANSFER MATRIX & HOLOGRAPHIC RELATIVE-ENTROPY GRAVITY ---')
  for (const cdt of [t3.cdtAgjlKernel, t3.cdtBochnerKernel]) {
    console.log(`  ${cdt.kernelName}:`)
    console.log(
      `    symErr=${cdt.symmetryMaxError.toExponential(2)}, eigs=[${cdt.minEigenvalue.toExponential(4)}, ${cdt.maxEigenvalue.toExponential(4)}], negEigs=${cdt.negativeEigenvalueCount}/64, Cholesky=${cdt.choleskyReflectionPositiveSucceeded} (err=${cdt.choleskyMaxReconstructionError.toExponential(2)}), psi_0>0=${cdt.groundStateAllPositive} (min=${cdt.groundStateMinEntry.toExponential(2)}, <V>_0=${cdt.groundStateExpectedVolume.toFixed(4)})`,
    )
    console.log(
      `    Quantum V_4=${cdt.fixedTotalFourVolume} (N=${cdt.sliceCount}): peak=${cdt.dropletPeakVolume.toFixed(4)} at t=${cdt.dropletPeakSlice} | cos^3 fit: A=${cdt.deSitterAmplitudeA.toFixed(4)}, R_dS=${cdt.deSitterRadiusRdS.toFixed(4)}, stalk=${cdt.deSitterStalkFloor.toFixed(4)}, R^2=${cdt.deSitterCosCubedR2.toFixed(6)}, maxRes=${cdt.deSitterMaxPointwiseResidual.toFixed(4)}`,
    )
    console.log(
      `    Quantum V_4=${cdt.secondFourVolume}: peak=${cdt.secondDropletPeakVolume.toFixed(4)}, R_dS=${cdt.secondDeSitterRadiusRdS.toFixed(4)}, R^2=${cdt.secondCosCubedR2.toFixed(6)}`,
    )
    console.log(
      `    Stationary CDT instanton (V_4=500 vs 2000 on N=120): R^2=(${cdt.stationaryInstantonCosCubedR2Small.toFixed(6)}, ${cdt.stationaryInstantonCosCubedR2Large.toFixed(6)}), maxProjGrad=(${cdt.stationaryInstantonMaxProjectedGradientSmall.toExponential(2)}, ${cdt.stationaryInstantonMaxProjectedGradientLarge.toExponential(2)}), A~V_4^${cdt.stationaryPeakScalingExponent.toFixed(4)}, R_dS~V_4^${cdt.stationaryRadiusScalingExponent.toFixed(4)} (d_H=${cdt.stationaryImpliedHausdorffDimension.toFixed(3)})`,
    )
  }
  const wg = t3.wrongSignGhpControl
  console.log(
    `  Wrong-sign Euclidean GHP control (unclamped, c_1=${wg.matchedControlC1.toFixed(1)}): negEigs=${wg.negativeEigenvalueCount}/64, eigRange=[${wg.minEigenvalue.toExponential(3)}, ${wg.maxEigenvalue.toExponential(3)}], Cholesky=${wg.choleskySucceeded}`,
  )
  console.log(
    `    Matched AGJL CDT control (c_1=${wg.matchedControlC1.toFixed(1)}): negEigs(<-1e-12)=${wg.matchedAgjlCdtMacroscopicNegativeEigenvalueCount}/64, eigRange=[${wg.matchedAgjlCdtMinEigenvalue.toExponential(3)}, ${wg.matchedAgjlCdtMaxEigenvalue.toExponential(3)}] (min/max=${(wg.matchedAgjlCdtMinEigenvalue / wg.matchedAgjlCdtMaxEigenvalue).toExponential(2)}, IEEE-754 floor)`,
  )
  console.log(
    `    Blowup ratio vs matched c_1=2.0 CDT=${wg.eigenvalueBlowupRatioVsMatchedCdt.toExponential(2)} (vs droplet c_1=0.06 CDT=${wg.eigenvalueBlowupRatioVsDropletCdt.toExponential(2)}) | <(V-V')^2>: wrong=${wg.uvExtremeVolumeJumpMeanSquared.toFixed(1)} vs matched c_1=2.0 CDT=${wg.matchedCdtVolumeJumpMeanSquared.toFixed(3)} (droplet c_1=0.06 CDT=${wg.dropletCdtVolumeJumpMeanSquared.toFixed(3)})`,
  )

  const hre = t3.holographicRelativeEntropy
  console.log(
    `  Holographic Relative Entropy (dim=${hre.hilbertDimension}, ||[K_0,dK]||_F=${hre.nonCommutativityFrobeniusNorm.toFixed(4)}, ||[K_0,d^2K]||_F=${hre.secondOrderNonCommutativityNorm.toFixed(4)}):`,
  )
  console.log(
    `    S(rho||sigma)=Delta<K_0>-Delta S_EE err=${hre.relativeEntropyIdentityMaxError.toExponential(2)} | 1st-law err: num=${hre.modularFirstLawNumericalError.toExponential(2)}, exact=${hre.modularFirstLawAnalyticalError.toExponential(2)}`,
  )
  console.log(
    `    2nd-order KMB Quantum Fisher: spectral=${hre.kmbQuantumFisherExactSpectral.toFixed(12)}, quad=${hre.kmbQuantumFisherQuadrature.toFixed(12)}, Rich(S)=${hre.kmbFromRelativeEntropyRichardson.toFixed(12)}, Rich(dK-dS)=${hre.kmbFromModularDiffRichardson.toFixed(12)}`,
  )
  console.log(
    `    maxDiscrepancy(4 methods)=${hre.kmbMaxDiscrepancyAcross4Methods.toExponential(2)}, d^2K-invariance err=${hre.kmbInvarianceToDelta2KError.toExponential(2)}`,
  )
  console.log(
    `    Bipartite (4x4=${hre.bipartiteDimTotal}) DPI: S_AB=${hre.bipartiteRelativeEntropyFull.toFixed(8)} > S_A=${hre.bipartiteRelativeEntropyReducedA.toFixed(8)} > 0, KMB_AB=${hre.bipartiteKmbFull.toFixed(8)} > KMB_A=${hre.bipartiteKmbReducedA.toFixed(8)} > 0 (verified=${hre.dataProcessingMonotonicityVerified})`,
  )

  const hw = t3.hollandsWaldD3Energy
  console.log(
    `  Hollands-Wald O(h^2) Canonical Energy on D_3 slice (exact continuum=${hw.continuumCanonicalEnergyExact.toFixed(8)}, slope p=${hw.convergenceSlope.toFixed(4)}, allPos=${hw.allResolutionsStrictlyPositive}):`,
  )
  for (const pt of hw.points) {
    console.log(
      `    N=${pt.gridSizeN} (${pt.siteCountD3} D_3 sites, a=${pt.spacingA.toFixed(4)}): E_D3=${pt.discreteCanonicalEnergy.toFixed(8)}, relErr=${(100 * pt.relativeError).toFixed(4)}%`,
    )
  }
  console.log('')

  // ===============================================================================================
  // STRICT INVARIANT ASSERTIONS
  // ===============================================================================================
  // Test 1 assertions
  for (const red of [t1.reductionL42, t1.reductionL52Ambient, t1.reductionL52OrthogonalDirectSum]) {
    assertExact(red.exactBigIntSp2AndLorentzClosureZeroError, `${red.latticeLabel}: exact bigint Sp(2,R) + {L_AB,Q_a}=0 failed`)
    assertExact(red.sp2ChevalleyBracketMaxError < 1e-13, `${red.latticeLabel}: Sp(2,R) Chevalley closure failed`)
    assertExact(red.sp2BarsSymmetricTensorMaxError < 1e-13, `${red.latticeLabel}: Bars T_ij closure failed`)
    assertExact(red.sp2JacobiIdentityMaxError < 1e-13, `${red.latticeLabel}: Jacobi identity failed`)
    assertExact(red.generatorsCommuteWithSp2MaxError < 1e-13, `${red.latticeLabel}: {L_AB, Q_a} != 0`)
    assertExact(red.generatorsLieAlgebraBracketMaxError < 1e-13, `${red.latticeLabel}: so(p,q) Lie algebra failed`)
    assertExact(Math.abs(red.secondClassConstraintDeterminant - 1) < 1e-14, `${red.latticeLabel}: det(C) != 1`)
    assertExact(red.remainingHamiltonianQ2FirstClassMaxError < 1e-14, `${red.latticeLabel}: Q_2 not first-class`)
    assertExact(red.borelCayleyCoordinateMatchMaxError < 1e-13, `${red.latticeLabel}: Borel coordinate X^u mismatch`)
    assertExact(red.diracCanonicalBracketMaxError < 1e-14, `${red.latticeLabel}: Dirac {x,p}_D != delta`)
    assertExact(red.diracConstraintVanishingMaxError < 1e-14, `${red.latticeLabel}: Dirac {Phi,Z}_D != 0`)
    assertExact(red.reducedGeneratorsDiracAlgebraMaxError < 1e-13, `${red.latticeLabel}: Reduced Dirac Lie algebra failed`)
    assertExact(red.allSampleStatesPositiveKineticNorm && red.negativeNormGhostModeCount === 0, `${red.latticeLabel}: Ghost or negative energy detected`)
  }
  assertExact(
    t1.reductionL42.reducedSignature[0] === 3 && t1.reductionL42.reducedSignature[1] === 1,
    'L_{4,2} must reduce to exact (3, 1)',
  )
  assertExact(
    t1.reductionL52Ambient.reducedSignature[0] === 4 &&
      t1.reductionL52Ambient.reducedSignature[1] === 1 &&
      t1.reductionL52OrthogonalDirectSum.reducedSignature[0] === 4 &&
      t1.reductionL52OrthogonalDirectSum.reducedSignature[1] === 1,
    'L_{5,2} must reduce to exact (4, 1)',
  )
  assertExact(
    Math.abs(t1.reductionL52Ambient.minimumPhysicalEnergySquared - 5.4) < 1e-12 &&
      Math.abs(t1.reductionL52Ambient.minimumSpatialKineticNorm - 2.7) < 1e-12 &&
      Math.abs(t1.reductionL52Ambient.timeInverseMetricEntry - -0.5) < 1e-12,
    'L_{5,2} ambient must report true p_time^2 = spatialEnergySquared / (-g^{tt}) = 5.4 and -g^{tt} p_time^2 = 2.7',
  )

  assertExact(ft.gramII102Determinant === 1n && ft.gramII102EvenDiagonal, 'II_{10,2} must be even unimodular det=+1')
  assertExact(ft.e10BlockDeterminant === -1n && ft.e10BlockSignature[0] === 9 && ft.e10BlockSignature[1] === 1, 'E_{10} must have det=-1 and sig (9,1)')
  assertExact(ft.sl2zGeneratorSDeterminant === 1n && ft.sl2zGeneratorTDeterminant === 1n, 'SL(2,Z) generators must have det=+1')
  assertExact(ft.sl2zS2OnU2IsMinusIdentity && ft.sl2zSTCubedOnU2IsMinusIdentity && ft.sl2zS4IsIdentity12 && ft.sl2zST6IsIdentity12, 'SL(2,Z) presentation failed')
  assertExact(ft.sl2zFixesAllTenE10BasisVectorsPointwise, 'SL(2,Z) must fix all of E_{10} pointwise')
  assertExact(ft.sl2zPreservesAntisymmetricSymplecticFormOmegaU2, 'SL(2,Z) must preserve Omega_{U_2}')
  assertExact(ft.sl2zDoesNotPreserveIndefiniteSpacetimeMetricGU2, 'SL(2,Z) must NOT preserve indefinite G_{U_2}')
  assertExact(ft.mobiusUpperHalfPlanePositivityMaxError < 1e-14, 'Mobius Im(gamma tau) identity failed')
  assertExact(ft.positiveDefiniteTorusMetricMinEigenvalue > 0.1, 'Torus metric M(tau) must be strictly positive definite')
  assertExact(ft.torusMetricSl2zCovarianceMaxError < 1e-13, 'Torus metric M(tau) SL(2,Z) covariance failed')

  // Test 2 assertions
  assertExact(ta.spin2ZeroCountsByRadius[0]!.nearestIntegerCount === 1 && ta.spin2ZeroCountsByRadius[3]!.nearestIntegerCount === 2, 'Stelle spin-2 must have 2 zeros in C')
  assertExact(Math.abs(ta.spin2ResidueAtZero.re - 1) < 1e-12 && Math.abs(ta.spin2ResidueAtZero.im) < 1e-12, 'Stelle Res(s=0) != +1')
  assertExact(Math.abs(ta.spin2ResidueAtGhostPole.re - -1) < 1e-12 && ta.hasNegativeResidueGhost, 'Stelle Res(s=2) != -1 ghost')
  assertExact(Math.abs(ta.staticPotentialCancellationSum) < 1e-12, 'Stelle static Yukawa sum 1 - 4/3 + 1/3 != 0')

  assertExact(tb.spin2GhostCount === 0 && tb.spin2ZeroCountsByRadius.every((z) => z.nearestIntegerCount === 1 && z.residualFromInteger < 1e-12), 'Starobinsky spin-2 must have exactly 1 zero (0 ghosts)')
  assertExact(Math.abs(tb.spin0ProjectorResidueAtScalaron.re - 0.5) < 1e-12 && Math.abs(tb.staticSourceScalaronYukawaRatio - 1 / 3) < 1e-12, 'Starobinsky scalaron residue mismatch')
  assertExact(tb.smPlus3NuREffectiveWeylNumerator === 292 && Math.abs(tb.smPlus3NuROneLoopC2Coefficient - 292 / (1920 * Math.PI * Math.PI)) < 1e-15, 'SM+3nu_R 1-loop c_W mismatch')

  assertExact(tc.heatKernelC1ZeroCountsByRadius.every((z) => z.nearestIntegerCount === 1 && z.residualFromInteger < 1e-11), 'C1 IDG must have exactly 1 zero in C (0 ghosts)')
  assertExact(Math.abs(tc.heatKernelC1ResidueAtZero.re - 1) < 1e-12, 'C1 IDG Res(s=0) != +1')
  assertExact(tc.heatKernelC1OneLoopBubbleRelativeError < 1e-12, 'C1 1-loop graviton bubble must equal M^4 / 8')
  assertExact(Math.abs(tc.heatKernelC1PotentialAtOriginNumerical - tc.heatKernelC1PotentialAtOriginExact) < 1e-12, 'C1 V(0) != -M/sqrt(pi)')
  assertExact(tc.heatKernelC1NewtonianProfile.every((p) => p.relativeErrorVsAnalytic < 1e-11), 'C1 numerical Fourier potential must match -(1/r) erf(M r / 2)')
  assertExact(tc.heatKernelC1RelativeDiffAtR12 < 1e-9, 'C1 potential must match -1/r to < 1e-9 for r >= 12/M')
  assertExact(tc.heatKernelC1TimelikePropagatorAtE3M > 100, 'C1 must honestly show timelike blowup at E=3M')

  assertExact(tc.tomboulisC2ZeroCountsByRadius.every((z) => z.nearestIntegerCount === 1 && z.residualFromInteger < 1e-12), 'Tomboulis C2 must have exactly 1 zero in C (0 ghosts)')
  assertExact(Math.abs(tc.tomboulisC2ResidueAtZero.re - 1) < 1e-12, 'Tomboulis C2 Res(s=0) != +1')
  assertExact(Math.abs(tc.tomboulisC2OneLoopBubbleNumerical - tc.tomboulisC2OneLoopBubbleExact) < 1e-12, 'Tomboulis C2 1-loop bubble must equal M^4 / 8')
  assertExact(tc.tomboulisC2EuclideanPropagatorAtK3M < 1e-30 && tc.tomboulisC2TimelikePropagatorAtE3M < 1e-30, 'Tomboulis C2 must decay on BOTH Euclidean and timelike real axes')
  assertExact(
    Math.abs(
      tc.tomboulisC2StokesWedgePropagatorAt9iM2 - Math.exp(81) / (9 * tc.massScaleM * tc.massScaleM),
    ) /
      (Math.exp(81) / (9 * tc.massScaleM * tc.massScaleM)) <
      1e-12 && tc.tomboulisC2StokesWedgePropagatorAt9iM2 > 1e34,
    'Tomboulis C2 must match exact |G_2(9 i M^2)| = exp(81) / (9 M^2) = 1.673e+34',
  )
  assertExact(tc.tomboulisC2MicroAcausalTailFractionOutsideOneOverM > 0.01, 'Tomboulis C2 must honestly exhibit nonlocal smearing tail')

  assertExact(td.coinUnitarityMaxError < 1e-14 && td.fullOperatorUnitarityMaxError < 1e-14, 'D_{3,1} QCA must be strictly unitary')
  assertExact(td.singularValueMaxDeviationFromOne < 1e-13, 'All D_{3,1} QCA singular values must equal 1')
  assertExact(td.probabilityOutsideLightconeAllTicks === 0, 'D_{3,1} QCA must have literally 0 probability outside c=1 lightcone')
  assertExact(td.probabilityOnWrongD31ParityAllTicks === 0, 'D_{3,1} QCA must preserve D_{3,1} parity identically')
  assertExact(td.normConservationMaxErrorAllTicks < 1e-13 && td.transitionAmplitudeBoundedVerified, 'D_{3,1} QCA must conserve norm and give bounded amplitudes')

  // Test 3 assertions
  for (const cdt of [t3.cdtAgjlKernel, t3.cdtBochnerKernel]) {
    assertExact(cdt.symmetryMaxError === 0, `${cdt.kernelName}: transfer matrix not symmetric`)
    assertExact(cdt.negativeEigenvalueCount === 0 && cdt.minEigenvalue > 0, `${cdt.kernelName}: transfer matrix must be strictly positive definite (got minEig=${cdt.minEigenvalue})`)
    assertExact(cdt.choleskyReflectionPositiveSucceeded && cdt.choleskyMaxReconstructionError < 1e-13, `${cdt.kernelName}: Cholesky reflection positivity failed`)
    assertExact(cdt.groundStateAllPositive, `${cdt.kernelName}: Perron-Frobenius ground state must be strictly positive (min=${cdt.groundStateMinEntry})`)
    assertExact(cdt.dropletPeakVolume < 58 && cdt.dropletPeakVolume > 15, `${cdt.kernelName}: de Sitter peak ${cdt.dropletPeakVolume} should sit cleanly below V_max=64`)
    assertExact(cdt.deSitterCosCubedR2 > 0.99, `${cdt.kernelName}: de Sitter cos^3 R^2=${cdt.deSitterCosCubedR2} must exceed 0.99`)
    assertExact(cdt.secondCosCubedR2 > 0.99, `${cdt.kernelName}: second V_4 de Sitter cos^3 R^2=${cdt.secondCosCubedR2} must exceed 0.99`)
    assertExact(cdt.stationaryInstantonCosCubedR2Small > 0.998 && cdt.stationaryInstantonCosCubedR2Large > 0.998, `${cdt.kernelName}: stationary CDT instanton cos^3 R^2 must exceed 0.998`)
    assertExact(
      cdt.stationaryInstantonMaxProjectedGradientSmall < 1e-12 &&
        cdt.stationaryInstantonMaxProjectedGradientLarge < 1e-12,
      `${cdt.kernelName}: stationary CDT instanton KKT projected gradient not converged (${cdt.stationaryInstantonMaxProjectedGradientSmall}, ${cdt.stationaryInstantonMaxProjectedGradientLarge})`,
    )
    assertExact(Math.abs(cdt.stationaryImpliedHausdorffDimension - 4.0) < 0.25, `${cdt.kernelName}: stationary Hausdorff dimension ${cdt.stationaryImpliedHausdorffDimension} must match d_H = 4`)
  }
  assertExact(wg.negativeEigenvalueCount > 0 && !wg.choleskySucceeded, 'Wrong-sign Euclidean GHP control must violate reflection positivity')
  assertExact(
    wg.matchedAgjlCdtMacroscopicNegativeEigenvalueCount === 0 &&
      wg.matchedAgjlCdtMinEigenvalue > -1e-15 * wg.matchedAgjlCdtMaxEigenvalue,
    'Matched c_1 = 2.0 AGJL CDT control must have zero negative eigenvalues beyond Float64 roundoff',
  )
  assertExact(
    wg.eigenvalueBlowupRatioVsMatchedCdt > 1e10 &&
      wg.uvExtremeVolumeJumpMeanSquared > 100 * wg.matchedCdtVolumeJumpMeanSquared,
    'Wrong-sign Euclidean GHP control must show massive UV blowup and jump instability vs matched c_1 = 2.0 AGJL CDT',
  )

  assertExact(hre.nonCommutativityFrobeniusNorm > 1.0, '[K_0, dK] must be genuinely non-commuting')
  assertExact(hre.relativeEntropyIdentityMaxError < 1e-13, 'S(rho||sigma) = Delta<K_0> - Delta S_EE identity failed')
  assertExact(hre.modularFirstLawNumericalError < 1e-11 && hre.modularFirstLawAnalyticalError < 1e-14, 'First-order modular first law failed')
  assertExact(hre.kmbQuantumFisherExactSpectral > 0 && hre.kmbMaxDiscrepancyAcross4Methods < 1e-11, `KMB 4-method discrepancy too large: ${hre.kmbMaxDiscrepancyAcross4Methods}`)
  assertExact(hre.kmbInvarianceToDelta2KError < 1e-10, `KMB should be invariant to delta^2 K: err=${hre.kmbInvarianceToDelta2KError}`)
  assertExact(hre.dataProcessingMonotonicityVerified, 'Bipartite Data Processing Inequality failed')

  assertExact(hw.allResolutionsStrictlyPositive && hw.continuumCanonicalEnergyExact > 0, 'Hollands-Wald canonical energy must be strictly positive')
  assertExact(hw.convergenceSlope > 1.90 && hw.convergenceSlope < 2.15, `Hollands-Wald D_3 O(a^2) slope out of range: ${hw.convergenceSlope}`)

  console.log('ALL ASSERTIONS PASSED.')
}

main()
