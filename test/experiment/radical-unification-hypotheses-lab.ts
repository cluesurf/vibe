// =================================================================================================
// EXECUTABLE RUNNER: RADICAL UNIFICATION HYPOTHESES LABORATORY
// =================================================================================================
//
// Run directly with zero external dependencies:
//   node --experimental-strip-types test/experiment/radical-unification-hypotheses-lab.ts
// =================================================================================================

import {
  EMPIRICAL_ANCHORS,
  runRadicalUnificationHypothesesLab,
} from '../../code/physics/radical-unification-hypotheses-lab.ts'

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
  const report = runRadicalUnificationHypothesesLab()
  const { hypothesisOne, hypothesisTwo, hypothesisThree, hypothesisFour } = report

  // -----------------------------------------------------------------------------------------------
  // FAIL-CLOSED MATHEMATICAL INVARIANT CHECKS
  // -----------------------------------------------------------------------------------------------
  assertInvariant(
    hypothesisOne.twiceCenterNorm[0] === -2n && hypothesisOne.twiceCenterNorm[1] === 0n,
    `Base center 2B(c0, c0) must be -2, got ${hypothesisOne.twiceCenterNorm}`,
  )
  assertInvariant(
    hypothesisOne.twiceCuspNorm[0] === 0n && hypothesisOne.twiceCuspNorm[1] === 0n,
    `Cusp vertex 2B(v, v) must be 0, got ${hypothesisOne.twiceCuspNorm}`,
  )
  assertInvariant(
    hypothesisOne.baseNormalNorm[0] === 2n && hypothesisOne.baseNormalNorm[1] === 0n,
    `Base normal 2B(n0, n0) must be +2, got ${hypothesisOne.baseNormalNorm}`,
  )
  assertInvariant(
    hypothesisOne.allGeneratorsIntegerInVBasis && hypothesisOne.allGeneratorsPreserveIntegerGram,
    'All [3,4,3,4] simple reflections must be exact GL(5, Z) integer matrices preserving G_v',
  )
  assertInvariant(
    hypothesisOne.galoisConjugateHasSameSignature41,
    'Galois conjugate sigma(2B) must be congruent to 2B (signature (4,1), not compact O(5))',
  )
  assertInvariant(
    hypothesisOne.baseCellStabilizerOrder === 1152 && hypothesisOne.baseCellFacetCount === 24,
    'Base 24-cell stabilizer must be W(F_4) of order 1152 with 24 facets',
  )
  assertInvariant(
    hypothesisOne.allNormalsExactDS4Membership &&
      hypothesisOne.allNormalsExactIntegerVBasis &&
      hypothesisOne.allPairwiseInnerProductsExactInteger,
    'Every normal in W = Gamma*n0 must satisfy <n,n>=+1, lie in Z^5_v, and have integer <n1,n2>',
  )
  assertInvariant(
    hypothesisOne.intermediateSpacelikeAnglesCount === 0 &&
      hypothesisOne.minimalPositiveGapFromLightcone === 1,
    'Zero intermediate spacelike angles and exact integer lightcone gap = 1 must hold',
  )
  assertInvariant(
    hypothesisOne.stabilizerOfN0AllFixN0 && hypothesisOne.stabilizerOfN0ExceedsFiniteWF4,
    'Stab_Gamma(n0) must fix n0 and exceed |W(F_4)|=1152 (proving non-compact infinite [3,4,4])',
  )
  assertInvariant(
    hypothesisOne.causalTransitivityCheckedTriples > 0 &&
      hypothesisOne.causalTransitivityViolations === 0,
    `Causal partial-order transitivity failed: ${hypothesisOne.causalTransitivityViolations} violations`,
  )

  assertInvariant(
    hypothesisTwo.geometryCheck.coordinationNumberD4 === 24 &&
      hypothesisTwo.geometryCheck.trianglesPerLinkD4 === 8 &&
      hypothesisTwo.geometryCheck.trianglesPerSiteD4 === 32 &&
      Math.abs(hypothesisTwo.geometryCheck.siteVolumeD4 - 0.5) < 1e-12 &&
      Math.abs(hypothesisTwo.geometryCheck.magneticFluxNormPerPlaneD4 - 1.0) < 1e-12 &&
      Math.abs(hypothesisTwo.geometryCheck.electricKineticNormPerAxisD4 - 3.0) < 1e-12 &&
      Math.abs(hypothesisTwo.geometryCheck.legendreProductCeTimesCbD4 - 3.0) < 1e-12,
    'D_4 plaquette/link continuum normalization verification failed',
  )
  assertInvariant(
    hypothesisTwo.qutritAnalyticalNumericMaxError < 1e-5 &&
      hypothesisTwo.d4CbInvarianceMaxError < 1e-5,
    `Analytical vs numerical S=1 qutrit critical coupling or c_B-invariance mismatch: ` +
      `err=${hypothesisTwo.qutritAnalyticalNumericMaxError}, cbInv=${hypothesisTwo.d4CbInvarianceMaxError}`,
  )
  assertInvariant(
    hypothesisTwo.qutritAnalyticalD4VolumeMatchedG5Sq <
      hypothesisTwo.qutritAnalyticalD4SiteDensityMatchedG5Sq &&
      hypothesisTwo.qutritAnalyticalD4SiteDensityMatchedG5Sq <
        hypothesisTwo.qutritAnalyticalD4PerSiteIsotropicG5Sq &&
      hypothesisTwo.qutritAnalyticalD4PerSiteIsotropicG5Sq < hypothesisTwo.qutritAnalyticalZ4G5Sq &&
      hypothesisTwo.qutritAnalyticalZ4G5Sq < hypothesisTwo.qutritAnalyticalD4BareAnisotropicG5Sq,
    'D_4 Legendre-transformed isotropic shrink vs bare anisotropic expansion ordering failed',
  )
  const su3At2Row = hypothesisTwo.dTheoryDepthRows.find(
    (row) => row.gaugeGroup === 'SU(3)' && Math.abs(row.dimensionlessG5Sq - 2.0) < 1e-12,
  )
  assertInvariant(
    su3At2Row !== undefined &&
      su3At2Row.layersForLambdaQcdTwoLoop > su3At2Row.layersForLambdaQcdOneLoop &&
      su3At2Row.layersForLambdaQcdTwoLoop > 13.0 &&
      su3At2Row.layersForLambdaQcdTwoLoop < 13.3,
    `Corrected 2-loop SU(3) (+51/121 log sign) layer check failed: got ${su3At2Row?.layersForLambdaQcdTwoLoop}`,
  )

  assertInvariant(
    Math.abs(hypothesisThree.m96SinSquaredThetaW - 0.375) < 1e-15,
    'M_96 sin^2(theta_W) must equal 3/8 exactly',
  )
  const expectedHeatKernelCcLog10 = Math.log10(
    ((3 / Math.PI) *
      EMPIRICAL_ANCHORS.minimalPatiSalamInverseAlphaGut *
      EMPIRICAL_ANCHORS.minimalPatiSalamGutScaleGeV ** 4) /
      EMPIRICAL_ANCHORS.observedDarkEnergyDensityGeV4,
  )
  assertInvariant(
    Math.abs(
      hypothesisThree.cutoffLockRows[0]!.bareCosmologicalConstantOvershootLog10 -
        expectedHeatKernelCcLog10,
    ) < 1e-12,
    'a_0 bare vacuum-energy density must match exact (3/pi) alpha_GUT^-1 (f_4/f_0) Lambda^4 formula',
  )
  assertInvariant(
    hypothesisThree.anisotropyAudit.d4LaplacianOrder4Anisotropy < 1e-6 &&
      hypothesisThree.anisotropyAudit.d4DiracOrder4Anisotropy < 1e-6 &&
      hypothesisThree.anisotropyAudit.z4LaplacianOrder4Anisotropy > 0.05,
    'D_4 vs Z^4 order-k^4 SO(4) isotropy check failed',
  )
  assertInvariant(
    hypothesisThree.maxQuadratureDiffAcrossT < 1e-11,
    `D_4 heat-kernel quadrature convergence error too high: ${hypothesisThree.maxQuadratureDiffAcrossT}`,
  )

  assertInvariant(
    hypothesisFour.feruglioIdentityResidual < 1e-13 &&
      hypothesisFour.modularSCovarianceResidual < 1e-13 &&
      hypothesisFour.modularTCovarianceResidual < 1e-13,
    `A_4 modular form precision check failed: feruglio=${hypothesisFour.feruglioIdentityResidual}, S=${hypothesisFour.modularSCovarianceResidual}, T=${hypothesisFour.modularTCovarianceResidual}`,
  )
  assertInvariant(
    hypothesisFour.y4Singlet1AtExactOmegaNorm < 1e-13 &&
      hypothesisFour.y6Singlet1AtExactINorm < 1e-13,
    `Residual symmetry vanishings failed: Y4_1(omega)=${hypothesisFour.y4Singlet1AtExactOmegaNorm}, Y6_1(i)=${hypothesisFour.y6Singlet1AtExactINorm}`,
  )

  console.log('=================================================================================================')
  console.log('RADICAL UNIFICATION HYPOTHESES LABORATORY — LIVE EXACT COMPUTATIONAL RESULTS')
  console.log('=================================================================================================')

  // -----------------------------------------------------------------------------------------------
  // HYPOTHESIS 1 PRINT
  // -----------------------------------------------------------------------------------------------
  console.log('\n[HYPOTHESIS 1] EXACT H^4 <-> dS_4 POLAR DUALITY OF {3,4,3,4}')
  console.log(
    `  2B(c0, c0) = (${hypothesisOne.twiceCenterNorm[0]}, ${hypothesisOne.twiceCenterNorm[1]})  ` +
      `2B(v_cusp, v_cusp) = (${hypothesisOne.twiceCuspNorm[0]}, ${hypothesisOne.twiceCuspNorm[1]})  ` +
      `2B(n0, n0) = (${hypothesisOne.baseNormalNorm[0]}, ${hypothesisOne.baseNormalNorm[1]})`,
  )
  console.log(
    `  All s0..s4 exact GL(5, Z) in v-basis: ${hypothesisOne.allGeneratorsIntegerInVBasis}  ` +
      `Preserve integer G_v (det=-8): ${hypothesisOne.allGeneratorsPreserveIntegerGram}`,
  )
  console.log(
    `  Galois conjugate sigma(2B) congruent to 2B (signature (4,1), NOT compact O(5)): ${hypothesisOne.galoisConjugateHasSameSignature41}`,
  )
  console.log(
    `  Base 24-cell: |W(F_4)|=${hypothesisOne.baseCellStabilizerOrder}, facets=${hypothesisOne.baseCellFacetCount} ` +
      `(orthogonal pi/2: ${hypothesisOne.baseCellOrthogonalFacetsToN0}, null cusp: ${hypothesisOne.baseCellNullFacetsToN0}, ` +
      `ultraparallel: ${hypothesisOne.baseCellUltraparallelFacetsToN0})`,
  )
  console.log(
    `  Coxeter s0..s4 BFS depth growth: ` +
      hypothesisOne.coxeterBfsDepthCounts
        .map((row) => `d${row.depth}=${row.cumulativeNormals}`)
        .join(', '),
  )
  console.log(
    `  Multi-cell orbit sampled: ${hypothesisOne.multiCellNormalsCount} exact normals  |  ` +
      `100% on dS_4 (<n,n>=+1): ${hypothesisOne.allNormalsExactDS4Membership}  |  ` +
      `100% in Z^5_v: ${hypothesisOne.allNormalsExactIntegerVBasis}  |  ` +
      `100% integer <n1,n2>: ${hypothesisOne.allPairwiseInnerProductsExactInteger}`,
  )
  console.log(
    `  Intermediate spacelike angles (0 < |<n1,n2>| < 1): ${hypothesisOne.intermediateSpacelikeAnglesCount}  |  ` +
      `Min positive gap |<n1,n2> - 1|: ${hypothesisOne.minimalPositiveGapFromLightcone} (EXACT INTEGER GAP)`,
  )
  console.log(
    `  Stab_Gamma(n0) BFS from <s0,s1,s2, 8 orth reflections>: ${hypothesisOne.stabilizerOfN0BfsCount} distinct elements ` +
      `(all fix n0: ${hypothesisOne.stabilizerOfN0AllFixN0}, exceeds |W(F_4)|=1152: ${hypothesisOne.stabilizerOfN0ExceedsFiniteWF4}) -> INFINITE [3,4,4] in O^+(3,1)!`,
  )
  console.log(
    `  Causal partial order transitivity: ${hypothesisOne.causalTransitivityCheckedTriples} triples checked, ` +
      `${hypothesisOne.causalTransitivityViolations} violations`,
  )

  console.log('\n  Pairwise Lorentzian inner product distribution <n0, n> in W (|k| <= 7):')
  for (const row of hypothesisOne.innerProductHistogramFromN0) {
    console.log(
      `    <n0, n> = ${padLeft(String(row.innerProduct), 3)} : ${padLeft(String(row.count), 5)} normals  [${row.causalClass}]`,
    )
  }

  console.log('\n  EXACT COMPLETE INFINITE-LATTICE CAUSAL DIAMONDS J^+(n1) cap J^-(n2) cap (Z^5_v cap dS_4):')
  console.log(
    '    k   | tau / L_dS | Total Z^5 Diamond | Strictly Timelike | Lightlike Boundary | BFS Orbit Witnesses',
  )
  for (const row of hypothesisOne.causalDiamondRows) {
    console.log(
      `    ${padLeft(String(row.kSeparation), 2)}  | ` +
        `${padLeft(row.properTimeInHubbleUnits.toFixed(4), 10)} | ` +
        `${padLeft(String(row.totalIntegerLatticePointsInCausalDiamond), 17)} | ` +
        `${padLeft(String(row.strictlyTimelikeInteriorPoints), 17)} | ` +
        `${padLeft(String(row.lightlikeBoundaryPoints), 18)} | ` +
        `${padLeft(String(row.bfsOrbitWitnessesFound), 19)}`,
    )
  }

  console.log('\n  Finite congruence quotients mod p (on Z^5_v):')
  for (const quotient of hypothesisOne.congruenceQuotients) {
    console.log(
      `    mod ${quotient.prime}: |W_${quotient.prime}|=${quotient.finiteOrbitSize} ` +
        `(dot=0: ${quotient.spacelikeCount}, dot=+-1: ${quotient.nullCount}, other: ${quotient.timelikeLikeCount}, ` +
        `destroys global partial order: ${quotient.destroysGlobalPartialOrder})`,
    )
  }
  console.log(
    `  Planckian curvature obstruction: tau_min = arccosh(2) = ${hypothesisOne.minimalTimelikeStepInHubbleUnits.toFixed(4)} L_dS; ` +
      `today L_dS / l_Pl = ${hypothesisOne.physicalHubbleRadiusMismatchAtPlanckSpacing.toExponential(3)}`,
  )

  // -----------------------------------------------------------------------------------------------
  // HYPOTHESIS 2 PRINT
  // -----------------------------------------------------------------------------------------------
  console.log('\n[HYPOTHESIS 2] D-THEORY DIMENSIONAL REDUCTION ON D_4 & {3,4,3,4} CUSP DEPTH D')
  console.log(
    `  D_4 vs Z^4 geometry: z=${hypothesisTwo.geometryCheck.coordinationNumberD4} vs ${hypothesisTwo.geometryCheck.coordinationNumberZ4}, ` +
      `plaq/link=${hypothesisTwo.geometryCheck.trianglesPerLinkD4} tri vs ${hypothesisTwo.geometryCheck.squaresPerLinkZ4} sq, ` +
      `tri/site=${hypothesisTwo.geometryCheck.trianglesPerSiteD4}, v_0(D_4)=${hypothesisTwo.geometryCheck.siteVolumeD4.toFixed(4)}`,
  )
  console.log(
    `  Continuum action norms: magnetic bNorm D_4=${hypothesisTwo.geometryCheck.magneticFluxNormPerPlaneD4.toFixed(6)} vs Z^4=${hypothesisTwo.geometryCheck.magneticFluxNormPerPlaneZ4.toFixed(6)}; ` +
      `electric eNorm D_4=${hypothesisTwo.geometryCheck.electricKineticNormPerAxisD4.toFixed(6)} vs Z^4=${hypothesisTwo.geometryCheck.electricKineticNormPerAxisZ4.toFixed(6)}; ` +
      `Legendre unit-speed product c_E*c_B = eNorm/bNorm = ${hypothesisTwo.geometryCheck.legendreProductCeTimesCbD4.toFixed(6)}`,
  )
  console.log(
    `  Abelian U(1) S = 1 qutrit ({-1,0,+1}) exact closed-form check (max err=${hypothesisTwo.qutritAnalyticalNumericMaxError.toExponential(2)}, ` +
      `c_B-inv err=${hypothesisTwo.d4CbInvarianceMaxError.toExponential(2)}):`,
  )
  console.log(
    `    Z^4 (c_E=1, c_B=1)                = (16/3)^(1/4) = ${hypothesisTwo.qutritAnalyticalZ4G5Sq.toFixed(4)}`,
  )
  console.log(
    `    D_4 bare anisotropic (c_5=1/s3)   = 32^(1/4)     = ${hypothesisTwo.qutritAnalyticalD4BareAnisotropicG5Sq.toFixed(4)} ` +
      `(${(hypothesisTwo.qutritAnalyticalD4BareAnisotropicG5Sq / hypothesisTwo.qutritAnalyticalZ4G5Sq).toFixed(4)}x vs Z^4)`,
  )
  console.log(
    `    D_4 per-site isotropic (c_E=3)    = (32/9)^(1/4) = ${hypothesisTwo.qutritAnalyticalD4PerSiteIsotropicG5Sq.toFixed(4)} ` +
      `(${(hypothesisTwo.qutritAnalyticalD4PerSiteIsotropicG5Sq / hypothesisTwo.qutritAnalyticalZ4G5Sq).toFixed(4)}x vs Z^4, SHRINKS)`,
  )
  console.log(
    `    D_4 volume-matched (c_E=6,c_B=.5) = (2/9)^(1/4)  = ${hypothesisTwo.qutritAnalyticalD4VolumeMatchedG5Sq.toFixed(4)} ` +
      `(${(hypothesisTwo.qutritAnalyticalD4VolumeMatchedG5Sq / hypothesisTwo.qutritAnalyticalZ4G5Sq).toFixed(4)}x vs Z^4, SHRINKS)`,
  )
  console.log(
    `    D_4 site-density (g_cont^2/v0^.25)= (4/9)^(1/4)  = ${hypothesisTwo.qutritAnalyticalD4SiteDensityMatchedG5Sq.toFixed(4)} ` +
      `(${(hypothesisTwo.qutritAnalyticalD4SiteDensityMatchedG5Sq / hypothesisTwo.qutritAnalyticalZ4G5Sq).toFixed(4)}x vs Z^4, SHRINKS)`,
  )
  console.log(
    `  Classical Drouffe-Zuber U(1) critical g_c^2 (bare): Z^4=${hypothesisTwo.drouffeZuberClassicalU1G5cZ4.toFixed(4)}, ` +
      `D_4=${hypothesisTwo.drouffeZuberClassicalU1G5cD4.toFixed(4)} (ratio ${hypothesisTwo.drouffeZuberClassicalRatioD4OverZ4.toFixed(3)}x)`,
  )

  console.log('\n  Abelian U(1) Finite-Spin Quantum Link 5D Coulomb-Phase Critical Coupling g_c^2 (Single-Link MF):')
  console.log(
    '    Spin / Link Register                   | States |  Z^4 g_c^2  | D_4 bare | D_4 site-iso | D_4 vol-iso | D_4 dens-iso | Bare/Z4 | Site/Z4 | Vol/Z4',
  )
  for (const row of hypothesisTwo.spinCriticalRows) {
    const fmt = (value: number): string => (Number.isFinite(value) ? value.toFixed(4) : '   inf ')
    const fmtR = (value: number, finite: boolean): string => (finite ? value.toFixed(4) + 'x' : '   n/a ')
    const fin = Number.isFinite(row.z4CriticalG5Sq)
    console.log(
      `    ${padRight(row.label, 38)} | ${padLeft(String(row.statesPerLink), 6)} | ` +
        `${padLeft(fmt(row.z4CriticalG5Sq), 11)} | ${padLeft(fmt(row.d4BareAnisotropicCriticalG5Sq), 8)} | ` +
        `${padLeft(fmt(row.d4PerSiteIsotropicCriticalG5Sq), 12)} | ` +
        `${padLeft(fmt(row.d4VolumeMatchedCriticalG5Sq), 11)} | ` +
        `${padLeft(fmt(row.d4SiteDensityMatchedCriticalG5Sq), 12)} | ` +
        `${padLeft(fmtR(row.bareRatioD4OverZ4, fin), 7)} | ` +
        `${padLeft(fmtR(row.perSiteIsotropicRatioD4OverZ4, fin), 7)} | ` +
        `${padLeft(fmtR(row.volumeMatchedRatioD4OverZ4, fin), 6)}`,
    )
  }

  console.log('\n  4D SU(N) D-Theory Perturbative Extra-Dimension Depth L_5 (illustrative e_5^2 input; corrected +51/121 2L log sign):')
  console.log(
    `    Targets: ln(M_Pl/M_GUT)=${hypothesisTwo.targetLogXiGut.toFixed(3)}, ` +
      `ln(M_Pl/M_Z)=${hypothesisTwo.targetLogXiMz.toFixed(3)}, ` +
      `ln(M_Pl/Lambda_QCD)=${hypothesisTwo.targetLogXiLambdaQcd.toFixed(3)}`,
  )
  console.log(
    `    {3,4,3,4} 18^D cusp depths: M_Z -> D=${hypothesisTwo.cuspDepth18ForMz.toFixed(2)}, ` +
      `Lambda_QCD -> D=${hypothesisTwo.cuspDepth18ForLambdaQcd.toFixed(2)}, ` +
      `rho_Lambda -> D=${hypothesisTwo.cuspDepth18ForCosmologicalConstant.toFixed(2)}`,
  )
  console.log(
    '    Group | e_5^2 | D_4 bare U1 | D_4 site U1 | D_4 vol U1 | Z^4 U1 | L_5(GUT) | L_5(M_Z) | L_5(QCD,1L) | L_5(QCD,2L) | log10(xi/a)@D=14 | @D=16',
  )
  for (const row of hypothesisTwo.dTheoryDepthRows) {
    console.log(
      `    ${padRight(row.gaugeGroup, 5)} | ${padLeft(row.dimensionlessG5Sq.toFixed(1), 5)} | ` +
        `${padLeft(row.insideD4BareAnisotropicU1QutritMf ? 'YES' : 'NO', 11)} | ` +
        `${padLeft(row.insideD4PerSiteIsotropicU1QutritMf ? 'YES' : 'NO', 11)} | ` +
        `${padLeft(row.insideD4VolumeMatchedU1QutritMf ? 'YES' : 'NO', 10)} | ` +
        `${padLeft(row.insideZ4U1QutritMf ? 'YES' : 'NO', 6)} | ` +
        `${padLeft(row.layersForGutOneLoop.toFixed(2), 8)} | ` +
        `${padLeft(row.layersForMzOneLoop.toFixed(2), 8)} | ` +
        `${padLeft(row.layersForLambdaQcdOneLoop.toFixed(2), 11)} | ` +
        `${padLeft(row.layersForLambdaQcdTwoLoop.toFixed(2), 11)} | ` +
        `${padLeft(row.log10XiOverAAtD14.toFixed(2), 16)} | ` +
        `${padLeft(row.log10XiOverAAtD16.toFixed(2), 5)}`,
    )
  }
  console.log(
    `  Dimensional audit: 5D hyperbolic warp cancels in sqrt(g) F^2 = exact (${hypothesisTwo.fiveDHyperbolicGaugeWarpCancellationExact}); ` +
      `bare H^4 ({3,4,3,4}) already has 5th dim orthogonal to 4D spacetime = ${hypothesisTwo.h4DimensionMatches4DSpacetimeWithoutExtraDim}`,
  )

  // -----------------------------------------------------------------------------------------------
  // HYPOTHESIS 3 PRINT
  // -----------------------------------------------------------------------------------------------
  console.log('\n[HYPOTHESIS 3] EXACT UNITARY-BEAT SPECTRAL ACTION Tr f(D_U) ON M_96 x D_4')
  console.log(
    `  M_96 exact traces: Tr(T_3L^2)=${hypothesisThree.m96TrT3LSquared}, Tr(Q^2)=${hypothesisThree.m96TrQSquared}, ` +
      `sin^2(theta_W)=${hypothesisThree.m96SinSquaredThetaW.toFixed(4)}`,
  )
  console.log(
    `  Order-k^4 SO(4) anisotropy spread: ` +
      `Z^4 Lap=${hypothesisThree.anisotropyAudit.z4LaplacianOrder4Anisotropy.toExponential(3)} vs ` +
      `D_4 Lap=${hypothesisThree.anisotropyAudit.d4LaplacianOrder4Anisotropy.toExponential(3)}  |  ` +
      `Z^4 Dirac=${hypothesisThree.anisotropyAudit.z4DiracOrder4Anisotropy.toExponential(3)} vs ` +
      `D_4 Dirac=${hypothesisThree.anisotropyAudit.d4DiracOrder4Anisotropy.toExponential(3)} ` +
      `(D_4 first breaks at k^6: ${hypothesisThree.anisotropyAudit.d4DiracOrder6Anisotropy.toExponential(3)})`,
  )
  console.log(
    `  D_4 heat-kernel quadrature convergence (N=26 vs N=34): max diff = ${hypothesisThree.maxQuadratureDiffAcrossT.toExponential(3)}`,
  )
  console.log(
    '    t    |  K_{Z^4}(t)  |  K_{D_4}(t)  | (4pi t)^2 K_Z4 | (4pi t)^2 K_D4 | t*(scaled_Z4-1) | t*(scaled_D4-1)',
  )
  for (const row of hypothesisThree.heatKernelRows) {
    console.log(
      `    ${padLeft(row.diffusionTimeT.toFixed(1), 4)} | ` +
        `${padLeft(row.z4Kernel.toExponential(4), 12)} | ` +
        `${padLeft(row.d4KernelN28.toExponential(4), 12)} | ` +
        `${padLeft(row.z4ScaledBy4PiTSq.toFixed(6), 14)} | ` +
        `${padLeft(row.d4ScaledBy4PiTSq.toFixed(6), 14)} | ` +
        `${padLeft(row.extractedOrderOneOverTZ4.toFixed(6), 15)} | ` +
        `${padLeft(row.extractedOrderOneOverTD4.toFixed(6), 15)}`,
    )
  }

  console.log('\n  Chamseddine-Connes Higgs Mass Predictions from M_96 at M_GUT = 7.94e15 GeV (alpha_GUT^-1 = 45.13):')
  console.log(
    '    Scenario                                            | b/a^2  | lam_H(UV) |  m_H (GeV) | Delta PDG | Params',
  )
  for (const row of hypothesisThree.higgsScenarios) {
    const sign = row.deltaFromPdgGeV >= 0 ? '+' : ''
    console.log(
      `    ${padRight(row.scenarioLabel, 51)} | ${padLeft(row.bOverASquared.toFixed(4), 6)} | ` +
        `${padLeft(row.lambdaHAtUv.toFixed(5), 9)} | ${padLeft(row.higgsMassPredictedGeV.toFixed(2), 10)} | ` +
        `${padLeft(sign + row.deltaFromPdgGeV.toFixed(2), 9)} | ${padLeft(String(row.freeParametersCount), 6)}`,
    )
  }

  console.log(
    `\n  Simultaneous Gravity + Gauge Lock (f_0 required: full=${hypothesisThree.requiredF0FullTrace.toFixed(3)}, ` +
      `chiral=${hypothesisThree.requiredF0ChiralTrace.toFixed(3)}):`,
  )
  console.log(
    '    Cutoff f(x)                    | f_2/f_0 | Req f_2/f_0 | Mismatch   | M_Pl@M_GUT (GeV) | Lambda@M_Pl (GeV) | Lam/M_GUT | CC log10',
  )
  for (const row of hypothesisThree.cutoffLockRows) {
    console.log(
      `    ${padRight(row.cutoffName, 30)} | ${padLeft(row.ratioF2OverF0.toFixed(3), 7)} | ` +
        `${padLeft(row.requiredF2OverF0AtMgut.toExponential(3), 11)} | ` +
        `${padLeft(row.f2OverF0MismatchFactor.toFixed(0) + 'x', 10)} | ` +
        `${padLeft(row.predictedPlanckMassAtMgutGeV.toExponential(3), 16)} | ` +
        `${padLeft(row.predictedCutoffForObservedPlanckGeV.toExponential(3), 17)} | ` +
        `${padLeft(row.cutoffOverMgutRatio.toFixed(1) + 'x', 9)} | ` +
        `${padLeft('+' + row.bareCosmologicalConstantOvershootLog10.toFixed(1), 8)}`,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // HYPOTHESIS 4 PRINT
  // -----------------------------------------------------------------------------------------------
  console.log('\n[HYPOTHESIS 4] NATIVE Z[zeta_72] DUAL-FIXED-POINT MODULAR FLAVOR (tau_l ~ omega, tau_nu ~ i)')
  console.log(
    `  Precision checks: Feruglio |Y2^2+2Y1Y3|=${hypothesisFour.feruglioIdentityResidual.toExponential(2)}, ` +
      `S-cov=${hypothesisFour.modularSCovarianceResidual.toExponential(2)}, ` +
      `T-cov=${hypothesisFour.modularTCovarianceResidual.toExponential(2)}`,
  )
  console.log(
    `  Exact residual vanishings: |Y^(4)_1(omega)|=${hypothesisFour.y4Singlet1AtExactOmegaNorm.toExponential(2)}, ` +
      `|Y^(6)_1(i)|=${hypothesisFour.y6Singlet1AtExactINorm.toExponential(2)}`,
  )
  console.log(
    `  NPT aligned M_l singular values at EXACT tau_l = omega: ` +
      `(${hypothesisFour.nptMatrixSingularValuesAtExactOmega.map((v) => v.toExponential(3)).join(', ')})`,
  )
  console.log(
    `  Exact symmetry limit (tau_l -> omega, tau_nu = i): trimaximal column |U|^2 = ` +
      `(${hypothesisFour.exactSymmetryLimitTrimaximalColumnSq.map((v) => v.toFixed(5)).join(', ')})  |  ` +
      `sin^2(th12)=${hypothesisFour.exactSymmetryLimitSinSq12.toFixed(4)}, ` +
      `sin^2(th13)=${hypothesisFour.exactSymmetryLimitSinSq13.toFixed(4)}, ` +
      `sin^2(th23)=${hypothesisFour.exactSymmetryLimitSinSq23.toFixed(4)}`,
  )
  const hCheck = hypothesisFour.hierarchyScalingCheckAtEps1Over24
  console.log(
    `  Hierarchy scaling at tau_l = omega + i/24 (|u|=${hCheck.cayleySpurionU.toFixed(5)}): ` +
      `m_mu/m_tau=${hCheck.muonOverTau.toFixed(5)} (${hCheck.ratioMuOverTauToU.toFixed(2)}*|u|), ` +
      `m_e/m_mu=${hCheck.electronOverMuon.toFixed(5)} (${hCheck.ratioEOverMuToU.toFixed(2)}*|u|)`,
  )

  console.log(
    `\n  PDG 2026 Targets: m_e/m_mu=${hypothesisFour.pdgTargets.electronOverMuon.toFixed(5)}, ` +
      `m_mu/m_tau=${hypothesisFour.pdgTargets.muonOverTau.toFixed(5)}, ` +
      `sin^2(12)=${hypothesisFour.pdgTargets.sinSquaredTheta12.toFixed(4)}, ` +
      `sin^2(13)=${hypothesisFour.pdgTargets.sinSquaredTheta13.toFixed(4)}, ` +
      `sin^2(23)=${hypothesisFour.pdgTargets.sinSquaredTheta23.toFixed(4)}, ` +
      `r_nu=${hypothesisFour.pdgTargets.neutrinoMassSqRatio.toFixed(4)}`,
  )
  for (const row of hypothesisFour.tierBestRows) {
    console.log(`\n  ${row.tierLabel}`)
    console.log(
      `    tau_l = ${row.tauLeptonLabel}  |  tau_nu = ${row.tauNeutrinoLabel}  |  ${row.ordering}  |  ${row.parameterSummary}`,
    )
    console.log(
      `    m_e/m_mu=${row.electronOverMuon.toFixed(5)}  m_mu/m_tau=${row.muonOverTau.toFixed(5)}  ` +
        `sin^2(12)=${row.sinSquaredTheta12.toFixed(4)}  sin^2(13)=${row.sinSquaredTheta13.toFixed(4)}  ` +
        `sin^2(23)=${row.sinSquaredTheta23.toFixed(4)}  r_nu=${row.neutrinoMassSqRatio.toFixed(4)}`,
    )
    console.log(
      `    5-obs RMS error = ${row.rmsRelativeErrorFiveObsPct.toFixed(2)}%, ` +
        `max error = ${row.maxRelativeErrorFiveObsPct.toFixed(2)}%, ` +
        `all 5 within 20%: ${row.allFiveWithinTwentyPercent}`,
    )
  }

  const elapsedMilliseconds = performance.now() - startTimeMilliseconds
  console.log('\n=================================================================================================')
  console.log(`ALL INVARIANTS PASSED IN ${elapsedMilliseconds.toFixed(1)} ms`)
  console.log(
    `Anchors: M_Pl=${EMPIRICAL_ANCHORS.planckMassGeV.toExponential(5)} GeV, M_GUT=${EMPIRICAL_ANCHORS.minimalPatiSalamGutScaleGeV.toExponential(3)} GeV, alpha_GUT^-1=${EMPIRICAL_ANCHORS.minimalPatiSalamInverseAlphaGut}`,
  )
  console.log('=================================================================================================')
}

main()
