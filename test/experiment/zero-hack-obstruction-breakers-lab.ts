// =================================================================================================
// EXECUTABLE RUNNER: ZERO-HACK OBSTRUCTION BREAKERS LABORATORY (ROUND 2)
// =================================================================================================
//
// Run directly with zero external dependencies:
//   node --experimental-strip-types test/experiment/zero-hack-obstruction-breakers-lab.ts
// =================================================================================================

import {
  EMPIRICAL_CONSTANTS,
  runZeroHackObstructionBreakersLab,
} from '../../code/physics/zero-hack-obstruction-breakers-lab.ts'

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
  const report = runZeroHackObstructionBreakersLab()
  const { mechanismOne, mechanismTwo, mechanismThree } = report

  // -----------------------------------------------------------------------------------------------
  // FAIL-CLOSED MATHEMATICAL INVARIANT CHECKS
  // -----------------------------------------------------------------------------------------------
  const bip = mechanismOne.bipartiteAndSJ
  assertInvariant(
    bip.infinitePatchAllInteriorCellsDeg24 &&
      bip.infinitePatchAllFacetsDeg2 &&
      bip.infinitePatchAllAdjacentCellPairingsMinus3 &&
      bip.infinitePatchAllProjectedNormalsExactDS4,
    'Infinite GL(5, Z) bipartite (24, 2) incidence invariants failed',
  )
  assertInvariant(
    bip.distinctFacetsProjectingToSameN0FiberCount > 1,
    'Expected multiple distinct octahedral facets in F projecting to the same global hyperplane n_0 in W',
  )
  assertInvariant(
    bip.closedQuotientP3AllCellsDeg24 &&
      bip.closedQuotientP3AllFacetsDeg2 &&
      bip.closedQuotientP3EdgeCount === 24 * bip.closedQuotientP3CellCount &&
      bip.closedQuotientP3FacetCount === 12 * bip.closedQuotientP3CellCount,
    'Closed p=3 congruence bipartite (24, 2) degree checks failed',
  )
  assertInvariant(
    bip.bipartiteUnitaryDefectNorm < 1e-13 &&
      bip.bipartiteReversibilityDiffAfter20Steps < 1e-13 &&
      bip.bipartiteNormDriftAfter20Steps < 1e-13,
    `Bipartite unitarity/reversibility failed: defect=${bip.bipartiteUnitaryDefectNorm}, rev=${bip.bipartiteReversibilityDiffAfter20Steps}`,
  )
  assertInvariant(
    bip.bipartiteCovarianceMaxErrorAll5Generators < 1e-13 &&
      bip.bipartiteBallisticSwapCovarianceMaxError < 1e-13,
    `Bipartite GL(5, Z) O^+(4,1) covariance failed: scatter=${bip.bipartiteCovarianceMaxErrorAll5Generators}, swap=${bip.bipartiteBallisticSwapCovarianceMaxError}`,
  )
  assertInvariant(
    bip.sjWightmanMinEigenvalue >= -1e-12 &&
      bip.sjCanonicalCommutatorResidual < 1e-12 &&
      bip.sjOrthogonalSupportResidual < 1e-11 &&
      bip.sjFractionOutsideCausalCone === 0,
    `Sorkin-Johnston QFT axioms failed: minEig=${bip.sjWightmanMinEigenvalue}, comm=${bip.sjCanonicalCommutatorResidual}, orth=${bip.sjOrthogonalSupportResidual}`,
  )

  for (const row of mechanismOne.congruencePrimes) {
    assertInvariant(
      row.exactWallOrbitSizeWp === row.analyticWallFormulaP4PlusMinusP2 &&
        row.exactCellOrbitSizeCp === row.analyticCellFormulaP4MinusPlusP2,
      `Orbit size mismatch at p=${row.prime}: |W_p|=${row.exactWallOrbitSizeWp} vs ${row.analyticWallFormulaP4PlusMinusP2}, |C_p|=${row.exactCellOrbitSizeCp} vs ${row.analyticCellFormulaP4MinusPlusP2}`,
    )
    assertInvariant(
      row.allSampledCongruenceTracesModPSquaredEqual5 &&
        row.allSampledCongruenceMinors4ModP4Equal0 &&
        row.provedSystolicLowerBoundLorentzian > row.asymptoticTwoLnP &&
        row.provedSystolicLowerBoundLorentzian < row.asymptoticTwoLnP + 1,
      `Tr(gamma) === 5 (mod p^2), p^4 | c_4, or systolic bound check failed at prime p=${row.prime}`,
    )
  }

  // Mechanism 2 invariants
  const d3g = mechanismTwo.d3Geometry
  assertInvariant(
    d3g.coordinationNumberD3 === 12 &&
      d3g.trianglesPerLinkD3 === 4 &&
      d3g.trianglesPerSiteD3 === 8 &&
      Math.abs(d3g.magneticFluxNormPerPlanePerSiteD3[0] - 0.5) < 1e-12 &&
      Math.abs(d3g.electricKineticNormPerAxisPerSiteD3[0] - 2.0) < 1e-12 &&
      Math.abs(d3g.legendreProductCeTimesCbD3 - 4.0) < 1e-12 &&
      Math.abs(d3g.cBTriMatched - Math.SQRT2) < 1e-12 &&
      Math.abs(d3g.cEHMatched - 2 * Math.SQRT2) < 1e-12 &&
      Math.abs(d3g.cBRadMatched - 1 / (2 * Math.SQRT2)) < 1e-12 &&
      Math.abs(d3g.cERMatched - Math.SQRT2) < 1e-12 &&
      d3g.allSix4DSpatialPlanesUnitVolumeMatched,
    'D_3 = FCC horosphere Legendre-transformed geometry normalization failed',
  )
  assertInvariant(
    mechanismTwo.closedFormVsNumerical3x3MaxError < 1e-13 &&
      mechanismTwo.d3CbInvarianceMaxError < 1e-13,
    `Qutrit closed-form vs 3x3 diagonalization or c_B-invariance error too high: ` +
      `3x3=${mechanismTwo.closedFormVsNumerical3x3MaxError}, cbInv=${mechanismTwo.d3CbInvarianceMaxError}`,
  )
  assertInvariant(
    mechanismTwo.qutritClosedFormD3ContinuumMatched < mechanismTwo.qutritClosedFormZ3 &&
      mechanismTwo.qutritClosedFormD4ContinuumMatched <
        mechanismTwo.qutritClosedFormD4SiteDensityMatched &&
      mechanismTwo.qutritClosedFormD4SiteDensityMatched <
        mechanismTwo.qutritClosedFormD4PerSiteIsotropic &&
      mechanismTwo.qutritClosedFormD4PerSiteIsotropic < mechanismTwo.qutritClosedFormZ4 &&
      mechanismTwo.ddContinuumShrinkRows.every((row) => row.strictlyShrinksBelowZd),
    'General D_d continuum-matched Abelian U(1) shrink law (2^(9-2d)/(d-1)^2 < 16(d-1)^2/27) check failed',
  )
  const su3DTheoryAt2 = mechanismTwo.dTheoryDepthRows.find(
    (row) => row.gaugeGroup === 'SU(3)' && Math.abs(row.couplingG5Sq - 2.0) < 1e-12,
  )
  assertInvariant(
    su3DTheoryAt2 !== undefined &&
      su3DTheoryAt2.cuspDepthDForLambdaQcdTwoLoop > su3DTheoryAt2.cuspDepthDForLambdaQcdOneLoop &&
      su3DTheoryAt2.cuspDepthDForLambdaQcdTwoLoop > 13.0 &&
      su3DTheoryAt2.cuspDepthDForLambdaQcdTwoLoop < 13.3,
    `Corrected 2-loop SU(3) (+51/121 log sign) cusp depth check failed: got ${su3DTheoryAt2?.cuspDepthDForLambdaQcdTwoLoop}`,
  )

  // Mechanism 3 invariants
  const cov = mechanismThree.a4CovarianceAudit
  assertInvariant(
    cov.p1SCovarianceError < 1e-13 &&
      cov.p1TCovarianceError < 1e-13 &&
      cov.msY2SCovarianceError < 1e-13 &&
      cov.msY2TCovarianceError < 1e-13 &&
      cov.maY2SCovarianceError < 1e-13 &&
      cov.maY2TCovarianceError < 1e-13 &&
      cov.p1DoublePrimeY4PrimeSCovarianceError < 1e-13 &&
      cov.p1DoublePrimeY4PrimeTCovarianceError < 1e-13 &&
      cov.identityI3BreaksTCovarianceResidual > 1.0,
    'A_4 modular matrix S/T covariance audit failed',
  )
  assertInvariant(
    mechanismThree.winningSeesawTakagiOffDiagResidual < 1e-12 &&
      mechanismThree.winningSeesawWeight8SCovarianceError < 1e-13 &&
      mechanismThree.winningSeesawWeight8TCovarianceError < 1e-13,
    `Winning Seesaw E2s Takagi/weight-8 certification failed: takagi=${mechanismThree.winningSeesawTakagiOffDiagResidual}, S=${mechanismThree.winningSeesawWeight8SCovarianceError}, T=${mechanismThree.winningSeesawWeight8TCovarianceError}`,
  )

  console.log('=================================================================================================')
  console.log('ZERO-HACK OBSTRUCTION BREAKERS LABORATORY (ROUND 2) — LIVE EXACT COMPUTATIONAL RESULTS')
  console.log('=================================================================================================')

  // -----------------------------------------------------------------------------------------------
  // MECHANISM 1 OUTPUT
  // -----------------------------------------------------------------------------------------------
  console.log('\n[MECHANISM 1A] BIPARTITE H^4 <-> dS_4 (24, 2) POLAR CAUSAL COMPLEX vs SORKIN-JOHNSTON')
  console.log(
    `  Infinite GL(5,Z) patch: ${bip.infinitePatchInteriorCellsChecked} interior cells (100% deg=24: ${bip.infinitePatchAllInteriorCellsDeg24}), ` +
      `${bip.infinitePatchFacetsChecked} facets (100% deg=2: ${bip.infinitePatchAllFacetsDeg2}, 100% <c_a,c_b>=-3: ${bip.infinitePatchAllAdjacentCellPairingsMinus3})`,
  )
  console.log(
    `  Exact polar projection pi({c_a,c_b}) = +-(c_b-c_a)/2 in dS_4: ${bip.infinitePatchAllProjectedNormalsExactDS4}  |  ` +
      `Distinct facets in patch projecting to SAME n_0 hyperplane fiber: ${bip.distinctFacetsProjectingToSameN0FiberCount}`,
  )
  console.log(
    `  Boundary-free congruence quotient (C_3 u F_3, E_3): |C_3|=${bip.closedQuotientP3CellCount}, ` +
      `|F_3|=${bip.closedQuotientP3FacetCount}, |E_3|=${bip.closedQuotientP3EdgeCount} ` +
      `(100% deg(c)=24: ${bip.closedQuotientP3AllCellsDeg24}, 100% deg(f)=2: ${bip.closedQuotientP3AllFacetsDeg2})`,
  )
  console.log(
    `  Unitary evolution U_bipartite = U_wall(pi/3) o U_cell: ` +
      `||U^dag U - I||=${bip.bipartiteUnitaryDefectNorm.toExponential(2)}, ` +
      `20-step revDiff=${bip.bipartiteReversibilityDiffAfter20Steps.toExponential(2)}, ` +
      `normDrift=${bip.bipartiteNormDriftAfter20Steps.toExponential(2)}`,
  )
  console.log(
    `  Exact GL(5,Z) O^+(4,1) covariance across ALL 5 generators s_0..s_4: ` +
      `scatter(pi/3)=${bip.bipartiteCovarianceMaxErrorAll5Generators.toExponential(2)}, ` +
      `ballistic swap=${bip.bipartiteBallisticSwapCovarianceMaxError.toExponential(2)}`,
  )
  console.log(
    `  Discrete Sorkin-Johnston on causal diamond (k=${bip.causalDiamondK}, N=${bip.causalDiamondEventCount} events, max chain=${bip.causalDiamondMaxChainLength}): ` +
      `posModes=${bip.sjPositiveModesCount}, minEig(W_SJ)=${bip.sjWightmanMinEigenvalue.toExponential(2)}, ` +
      `||W-W^T-iDelta||=${bip.sjCanonicalCommutatorResidual.toExponential(2)}, ` +
      `||W*W^*||=${bip.sjOrthogonalSupportResidual.toExponential(2)}`,
  )
  console.log(
    `  SJ top eigenvalues: [${bip.sjTopEigenvalues.map((v) => v.toFixed(4)).join(', ')}]  |  ` +
      `Outside-causal-cone fraction: SJ=${bip.sjFractionOutsideCausalCone.toFixed(4)} vs 1-step bipartite walk=${bip.bipartiteWalkFractionSpacelikeOrOutsideCausalCone.toFixed(4)}`,
  )

  console.log('\n[MECHANISM 1B] CONGRUENCE SUBGROUPS Gamma(p) vs {3,4,3,4} CUSP-DEPTH HORIZON SCALING')
  console.log(
    '    p  | (-1/p) |    |W_p|   |    |C_p|   | Diam(W_p) | C_p Coll. | M_p MinHops | Tr=5 mod p^2 & p^4|c4 | l_sys >= arccosh(1+p^2/2) | 2 ln(p)',
  )
  for (const row of mechanismOne.congruencePrimes) {
    console.log(
      `    ${padLeft(String(row.prime), 2)} | ${padLeft(row.legendreMinusOneOverP > 0 ? '+1' : '-1', 6)} | ` +
        `${padLeft(String(row.exactWallOrbitSizeWp), 10)} | ${padLeft(String(row.exactCellOrbitSizeCp), 10)} | ` +
        `${padLeft(String(row.wallOrbitDiameterUnderCoxeterS), 9)} | ` +
        `${padLeft(String(row.cellGraphExactGirth), 9)} | ` +
        `${padLeft(String(row.trueManifoldMinGeodesicHops), 11)} | ` +
        `${padLeft(`${row.allSampledCongruenceTracesModPSquaredEqual5 && row.allSampledCongruenceMinors4ModP4Equal0} (${row.sampledCongruenceElementsChecked})`, 21)} | ` +
        `${padLeft(row.provedSystolicLowerBoundLorentzian.toFixed(4), 25)} | ` +
        `${padLeft(row.asymptoticTwoLnP.toFixed(4), 7)}`,
    )
  }
  console.log(
    `  Today L_dS,0 / l_Pl = ${mechanismOne.todayHubbleRadiusOverPlanck.toExponential(4)}  |  ` +
      `Exact D for 18^{D/2}: D = ${mechanismOne.exactDFor18HalfPower.toFixed(4)} (at D=97.2 -> ${mechanismOne.ratioAtD97Point2.toExponential(3)})`,
  )
  console.log(
    `  Congruence prime needed for 10^61: via 2 ln p -> ${mechanismOne.primeNeededFor10To61ViaTwoLnP}; ` +
      `via |W_p|~p^4 -> p ~ ${mechanismOne.primeNeededFor10To61ViaOrbitP4.toExponential(3)} (still local Planckian curvature!)`,
  )
  for (const row of mechanismOne.cuspHorizonScalingRows) {
    console.log(
      `    ${padRight(row.scalingLawLabel, 48)} | step=${row.growthFactorPerStep.toFixed(4)} | ` +
        `exact D=${row.exactDepthForTodayLdS.toFixed(2)} | int D=${row.nearestIntegerDepth} -> ` +
        `${row.ratioAtNearestInteger.toExponential(3)} (${row.residualFactorAtNearestInteger.toFixed(2)}x)`,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // MECHANISM 2 OUTPUT
  // -----------------------------------------------------------------------------------------------
  console.log('\n[MECHANISM 2A] 3D D_3 = FCC HOROSPHERE x RADIAL CUSP DEPTH D QUTRIT D-THEORY (ZERO EXTRA DIMS)')
  console.log(
    `  D_3 = FCC geometry: z=${d3g.coordinationNumberD3} (vs Z^3=${d3g.coordinationNumberZ3}), ` +
      `tri/link=${d3g.trianglesPerLinkD3} (vs Z^3=${d3g.squaresPerLinkZ3} sq), tri/site=${d3g.trianglesPerSiteD3}, v_0=${d3g.siteVolumeD3.toFixed(6)}`,
  )
  console.log(
    `  Continuum norms (per site): bNorm=[${d3g.magneticFluxNormPerPlanePerSiteD3.map((v) => v.toFixed(4)).join(', ')}], ` +
      `eNorm=[${d3g.electricKineticNormPerAxisPerSiteD3.map((v) => v.toFixed(4)).join(', ')}], ` +
      `Legendre c_E*c_B = ${d3g.legendreProductCeTimesCbD3.toFixed(4)}  |  ` +
      `Matched 5D: cBTri=${d3g.cBTriMatched.toFixed(4)}, cEH=${d3g.cEHMatched.toFixed(4)}, cBRad=${d3g.cBRadMatched.toFixed(4)}, cER=${d3g.cERMatched.toFixed(4)} (all 6 planes+4 axes ok: ${d3g.allSix4DSpatialPlanesUnitVolumeMatched})`,
  )
  console.log(
    `  Exact Legendre-transformed Abelian U(1) S=1 qutrit thresholds (3x3 err=${mechanismTwo.closedFormVsNumerical3x3MaxError.toExponential(2)}, ` +
      `D_3 c_B-inv err=${mechanismTwo.d3CbInvarianceMaxError.toExponential(2)}):`,
  )
  console.log(
    `    3+1D: Z^3=(64/27)^(1/4)=${mechanismTwo.qutritClosedFormZ3.toFixed(4)}, ` +
      `D_3 bare=8^(1/4)=${mechanismTwo.qutritClosedFormD3Bare.toFixed(4)} (${(mechanismTwo.qutritClosedFormD3Bare / mechanismTwo.qutritClosedFormZ3).toFixed(4)}x, c_4=1/2), ` +
      `D_3 per-site (no v_0)=8^(1/4)=${mechanismTwo.qutritClosedFormD3PerSiteOnly.toFixed(4)}, ` +
      `D_3 continuum (c_4=1)=2^(1/4)=${mechanismTwo.qutritClosedFormD3ContinuumMatched.toFixed(4)} (${mechanismTwo.ratioD3ContinuumOverZ3.toFixed(4)}x vs Z^3, SHRINKS)`,
  )
  console.log(
    `    4+1D: Z^4=(16/3)^(1/4)=${mechanismTwo.qutritClosedFormZ4.toFixed(4)}, ` +
      `D_4 bare=32^(1/4)=${mechanismTwo.qutritClosedFormD4Bare.toFixed(4)} (${(mechanismTwo.qutritClosedFormD4Bare / mechanismTwo.qutritClosedFormZ4).toFixed(4)}x, c_5=1/s3), ` +
      `D_4 per-site=(32/9)^(1/4)=${mechanismTwo.qutritClosedFormD4PerSiteIsotropic.toFixed(4)} (${mechanismTwo.ratioD4PerSiteOverZ4.toFixed(4)}x), ` +
      `D_4 vol=(2/9)^(1/4)=${mechanismTwo.qutritClosedFormD4ContinuumMatched.toFixed(4)} (${mechanismTwo.ratioD4ContinuumOverZ4.toFixed(4)}x), ` +
      `D_4 dens=(4/9)^(1/4)=${mechanismTwo.qutritClosedFormD4SiteDensityMatched.toFixed(4)}`,
  )
  console.log('  General D_d continuum law (g_{cont,c}^2 / a^{d-3})^4 = 2^{9-2d}/(d-1)^2 < 16(d-1)^2/27 (strict shrink for all d >= 3):')
  for (const row of mechanismTwo.ddContinuumShrinkRows) {
    console.log(
      `    d=${row.dimensionD}: D_d cont g_c^2=${row.dLatticeContinuumCriticalGSq.toFixed(4)} (g^4=${row.dLatticeContinuumG4th.toFixed(5)}) vs ` +
        `Z^d g_c^2=${row.zLatticeCriticalGSq.toFixed(4)} (g^4=${row.zLatticeG4th.toFixed(5)}) -> ratio=${row.ratioDdOverZd.toFixed(4)}x (shrinks=${row.strictlyShrinksBelowZd})`,
    )
  }
  const cb = mechanismTwo.coupledD3xZBareCritical
  const cm = mechanismTwo.coupledD3xZMatchedCritical
  console.log(
    `  Coupled 2-field (u_H, u_R) 4+1D stack D_3 x Z_D (4 tri + 2 rad sq / 12 rad sq):`,
  )
  console.log(
    `    Bare (c=1):     full-5D (uH,uR>0) g_{5,c}^2=${cb.coupledFull5DCriticalG5Sq.toFixed(4)} (${(cb.coupledFull5DCriticalG5Sq / mechanismTwo.qutritClosedFormZ4).toFixed(4)}x vs Z^4; uH=${cb.uHBelowFull5D.toFixed(3)}, uR=${cb.uRBelowFull5D.toFixed(3)}), ` +
      `layered (uH>0) g_{5,c}^2=${cb.criticalG5Sq.toFixed(4)} (decoupled phase: ${cb.hasIntermediateDecoupledLayerPhase})`,
  )
  console.log(
    `    Legendre-iso:   full-5D (uH,uR>0) g_{5,c}^2=${cm.coupledFull5DCriticalG5Sq.toFixed(4)} (${(cm.coupledFull5DCriticalG5Sq / mechanismTwo.qutritClosedFormZ4).toFixed(4)}x vs Z^4; uH=${cm.uHBelowFull5D.toFixed(3)}, uR=${cm.uRBelowFull5D.toFixed(3)}), ` +
      `layered (uH>0) g_{5,c}^2=${cm.criticalG5Sq.toFixed(4)} (uH=${cm.criticalUH.toFixed(3)}, uR=${cm.criticalUR.toFixed(3)}; intermediate decoupled-layer phase: ${cm.hasIntermediateDecoupledLayerPhase})`,
  )
  console.log('    Group | g_5^2 | D_3 iso U1 | D_3xZ iso U1 | D_3xZ bare U1 | Z^3 U1 | Z^4 U1 | D(M_Z,1L) | D(QCD,1L) | D(QCD,2L)')
  for (const row of mechanismTwo.dTheoryDepthRows) {
    console.log(
      `    ${padRight(row.gaugeGroup, 5)} | ${padLeft(row.couplingG5Sq.toFixed(1), 5)} | ` +
        `${padLeft(row.insideD3ContinuumMatchedU1Mf ? 'YES' : 'NO', 10)} | ` +
        `${padLeft(row.insideD3xZContinuumMatchedU1Mf ? 'YES' : 'NO', 12)} | ` +
        `${padLeft(row.insideD3xZBareU1Mf ? 'YES' : 'NO', 13)} | ` +
        `${padLeft(row.insideZ3U1Mf ? 'YES' : 'NO', 6)} | ` +
        `${padLeft(row.insideZ4U1Mf ? 'YES' : 'NO', 6)} | ` +
        `${padLeft(row.cuspDepthDForMzOneLoop.toFixed(2), 9)} | ` +
        `${padLeft(row.cuspDepthDForLambdaQcdOneLoop.toFixed(2), 9)} | ` +
        `${padLeft(row.cuspDepthDForLambdaQcdTwoLoop.toFixed(2), 9)}`,
    )
  }

  console.log('\n[MECHANISM 2B] WARPED {3,4,3,4} SPECTRAL ACTION WITH ONE CUTOFF f(x)=exp(-x) (f_2/f_0 = 1 EXACT)')
  console.log(
    `  UV cutoff for observed M_Pl at f_2/f_0=1 & alpha_GUT^-1=45.13: Lambda_UV = ${mechanismTwo.uvCutoffLambdaForF2OverF0Equals1GeV.toExponential(4)} GeV  |  ` +
      `Required warp w(Delta_D)^-1 = ${mechanismTwo.requiredWarpInverseForF2OverF0Equals1.toFixed(4)}`,
  )
  console.log(
    '    Warp Law                                           | Exact dD | Int dD | w^-1(Int) | Pred M_GUT (GeV) | Pred M_Pl (GeV) | G_N Mismatch | Gain vs Flat 4D',
  )
  for (const row of mechanismTwo.warpedSpectralLawRows) {
    console.log(
      `    ${padRight(row.warpLawLabel, 50)} | ${padLeft(row.exactDeltaDForF2OverF0Equals1.toFixed(2), 8)} | ` +
        `${padLeft(String(row.bestIntegerDeltaD), 6)} | ${padLeft(row.predictedWarpInverseAtInt.toFixed(2), 9)} | ` +
        `${padLeft(row.predictedMgutGeVAtInt.toExponential(3), 16)} | ` +
        `${padLeft(row.predictedMPlGeVAtFixedMgut.toExponential(3), 15)} | ` +
        `${padLeft(row.gNewtonMismatchAtInt.toFixed(3) + 'x', 12)} | ` +
        `${padLeft(row.improvementFactorOverFlat4D.toFixed(0) + 'x', 15)}`,
    )
  }

  console.log('\n  Warped Spectral-Action Higgs Mass m_H & Stability-Cliff Audit (PDG 125.20 +- 0.11 GeV):')
  console.log(
    '    Scenario                                                               | Bound (GeV) |  rho   | Cliff Margin | lam_eff |  m_H (GeV) | Offset (GeV)',
  )
  for (const row of mechanismTwo.warpedHiggsRows) {
    const sign = row.deltaFromPdgGeV >= 0 ? '+' : ''
    console.log(
      `    ${padRight(row.scenarioLabel, 70)} | ${padLeft(row.higgsBoundaryScaleGeV.toExponential(2), 11)} | ` +
        `${padLeft(row.rhoNuOverTop.toFixed(4), 6)} | ${padLeft(row.marginBelowStabilityCliff.toFixed(4), 12)} | ` +
        `${padLeft(row.lambdaEffAtThreshold.toFixed(4), 7)} | ${padLeft(row.predictedHiggsMassGeV.toFixed(2), 10)} | ` +
        `${padLeft(sign + row.deltaFromPdgGeV.toFixed(2), 12)}`,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // MECHANISM 3 OUTPUT
  // -----------------------------------------------------------------------------------------------
  console.log('\n[MECHANISM 3] SPIN(10) 16_L NATIVE TYPE-I SEESAW AT Z[zeta_72] DUAL FIXED POINTS (omega, i)')
  console.log(
    `  A_4 matrix S/T covariance audit: P_1 (S=${cov.p1SCovarianceError.toExponential(1)}, T=${cov.p1TCovarianceError.toExponential(1)}), ` +
      `M_S (S=${cov.msY2SCovarianceError.toExponential(1)}, T=${cov.msY2TCovarianceError.toExponential(1)}), ` +
      `M_A (S=${cov.maY2SCovarianceError.toExponential(1)}, T=${cov.maY2TCovarianceError.toExponential(1)}), ` +
      `P_1''Y4' (S=${cov.p1DoublePrimeY4PrimeSCovarianceError.toExponential(1)}, T=${cov.p1DoublePrimeY4PrimeTCovarianceError.toExponential(1)})`,
  )
  console.log(
    `  Round 1 I_3 T-covariance violation fixed (I_3 -> P_1): ||rho(T)^T I_3 rho(T) - I_3|| = ${cov.identityI3BreaksTCovarianceResidual.toFixed(4)}`,
  )
  console.log(
    `  PDG 2026 6 targets: m_e/m_mu=${mechanismThree.pdgSixTargets.electronOverMuon.toFixed(5)}, ` +
      `m_mu/m_tau=${mechanismThree.pdgSixTargets.muonOverTau.toFixed(5)}, ` +
      `r_nu(NO)=${mechanismThree.pdgSixTargets.rNuNormal.toFixed(5)}, ` +
      `s12^2=${mechanismThree.pdgSixTargets.sinSquaredTheta12.toFixed(4)}, ` +
      `s13^2=${mechanismThree.pdgSixTargets.sinSquaredTheta13.toFixed(4)}, ` +
      `s23^2=${mechanismThree.pdgSixTargets.sinSquaredTheta23.toFixed(4)}`,
  )

  const printSeesawRow = (row: NonNullable<typeof mechanismThree.bestOverallO1Solution>): void => {
    const o = row.observables
    console.log(`\n  >> ${row.tierLabel}`)
    console.log(`     Model: ${row.modelName}  |  ${row.ordering}  |  Singlets: ${row.singletAssignment}`)
    console.log(`     Moduli: tau_l = ${row.tauLeptonLabel}  |  tau_nu = ${row.tauNeutrinoLabel}`)
    console.log(`     Couplings (O(1)=${row.allCouplingsO1Bounded}): ${row.couplingSummary}`)
    console.log(
      `     6-Obs: m_e/m_mu=${o.electronOverMuon.toFixed(5)}, m_mu/m_tau=${o.muonOverTau.toFixed(5)}, ` +
        `r_nu=${o.neutrinoMassSqRatio.toFixed(5)}, s12^2=${o.sinSquaredTheta12.toFixed(4)}, ` +
        `s13^2=${o.sinSquaredTheta13.toFixed(4)}, s23^2=${o.sinSquaredTheta23.toFixed(4)}`,
    )
    console.log(
      `     Errors: 6-obs RMS=${o.rmsSixObsPct.toFixed(2)}%, Max=${o.maxSixObsPct.toFixed(2)}%, chi^2~${o.chiSquaredApproxPdg.toFixed(2)}  |  ` +
        `Pred: delta_CP=${o.deltaCpDegrees.toFixed(1)} deg (J_CP=${o.jarlskogInvariant.toExponential(2)}), ` +
        `m_min=${o.lightestNeutrinoMassMeV.toFixed(1)} meV, sum(m_nu)=${o.sumNeutrinoMassesMeV.toFixed(1)} meV`,
    )
  }

  console.log(
    `  Winning Seesaw E2s exact certification: Takagi maxOffDiag=${mechanismThree.winningSeesawTakagiOffDiagResidual.toExponential(2)}, ` +
      `weight-8 covariance (S=${mechanismThree.winningSeesawWeight8SCovarianceError.toExponential(2)}, T=${mechanismThree.winningSeesawWeight8TCovarianceError.toExponential(2)})`,
  )

  if (mechanismThree.correctedWeinbergP1Best) {
    printSeesawRow(mechanismThree.correctedWeinbergP1Best)
  }
  if (mechanismThree.exactTauNuEqualsIBest) {
    printSeesawRow(mechanismThree.exactTauNuEqualsIBest)
  }
  for (const row of mechanismThree.seesawTierResultsByP) {
    printSeesawRow(row)
  }
  if (mechanismThree.exactRationalO1Best) {
    printSeesawRow(mechanismThree.exactRationalO1Best)
  }

  console.log(
    `\n  VERDICT M3: Cracks sin^2(theta_23) & r_nu simultaneously (<=10%)? ${mechanismThree.cracksSinSq23AndRNuSimultaneously}  |  ` +
      `All 6 obs <= 5% with O(1) couplings? ${mechanismThree.cracksAllSixWithinFivePercentO1}`,
  )

  const elapsedMs = performance.now() - startTimeMilliseconds
  console.log('\n=================================================================================================')
  console.log(`ALL FAIL-CLOSED INVARIANTS PASSED (0 failures) in ${elapsedMs.toFixed(1)} ms`)
  console.log(`Anchors: M_Pl=${EMPIRICAL_CONSTANTS.planckMassGeV.toExponential(4)} GeV, M_GUT=${EMPIRICAL_CONSTANTS.minimalPatiSalamGutScaleGeV.toExponential(4)} GeV`)
  console.log('=================================================================================================')
}

main()
