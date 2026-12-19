// =================================================================================================
// EXECUTABLE LABORATORY RUNNER: UNIFIED O(5, 2; Z) / II_{10, 2} + FORWARD TUBE T_+ ARITHMETIC
// PARENT AND NONLINEAR 3+1D D_4 REGGE GRAVITY, CONFORMAL-FACTOR WALL, & 4D FRG ASYMPTOTIC SAFETY
// =================================================================================================
//
// Run directly with zero external dependencies:
//   node --experimental-strip-types test/experiment/unified-tube-domain-o52-and-nonlinear-d4-regge-gravity-lab.ts
// =================================================================================================

import { runUnifiedTubeO52AndNonlinearD4ReggeLab } from '../../code/physics/unified-tube-domain-o52-and-nonlinear-d4-regge-gravity-lab.ts'

function assertExact(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`FAIL: ${message}`)
  }
}

function padRight(text: string, width: number): string {
  return text.length >= width ? text : text + ' '.repeat(width - text.length)
}

function main(): void {
  const startedMs = performance.now()
  const report = runUnifiedTubeO52AndNonlinearD4ReggeLab()
  const elapsedSec = (performance.now() - startedMs) / 1000

  const t1a = report.test1UnifiedParent.part1AForwardTube
  const t1b = report.test1UnifiedParent.part1BParentL52
  const t1c = report.test1UnifiedParent.part1CParentII102
  const t2 = report.test2ReggeConvergence
  const t3 = report.test3QuantumGravityWall

  console.log(
    '=================================================================================================',
  )
  console.log(
    'UNIFIED O(5, 2; Z) / II_{10, 2} + FORWARD TUBE T_+ PARENT & NONLINEAR 3+1D D_4 REGGE GRAVITY LAB',
  )
  console.log(
    '=================================================================================================',
  )
  console.log(`Elapsed: ${elapsedSec.toFixed(2)} s`)
  console.log('')

  // --- TEST 1A ---
  console.log('--- TEST 1A: COMPACT-STABILIZER FORWARD TUBE T_+ = SO^+(4,2)/(SO(4)xSO(2)) IN O(4,2;Z) ---')
  console.log(
    `Plane P_0 (z_0 = i sqrt(2) e_0): Gram=[[${t1a.planeP0Gram2x2[0]!.join(',')}],[${t1a.planeP0Gram2x2[1]!.join(',')}]] | P_0^perp = D_3 (+) A_1 (exact=${t1a.planeP0OrthoIsD3PlusA1}, det=${t1a.planeP0OrthoLatticeDet}, roots=${t1a.planeP0OrthoRootCount}) | |Stab_O|=${t1a.planeP0StabilizerOrderInO}, |Stab_SO+|=${t1a.planeP0StabilizerOrderInSOPlus} (allExact=${t1a.planeP0StabilizerAllExact})`,
  )
  console.log(
    `Plane P_* (z_* = (1+i,0,0,0)):   Gram=[[${t1a.planePStarGram2x2[0]!.join(',')}],[${t1a.planePStarGram2x2[1]!.join(',')}]] | P_*^perp = D_4 24-cell (exact=${t1a.planePStarOrthoIsD4Exact}, det=${t1a.planePStarOrthoLatticeDet}, roots=${t1a.planePStarOrthoRootCount}, z_*=${t1a.planePStarBorelPointZStarExact}) | |Stab_O|=${t1a.planePStarStabilizerOrderInO}, |Stab_SO+|=${t1a.planePStarStabilizerOrderInSOPlus} (allExact=${t1a.planePStarStabilizerAllExact})`,
  )
  console.log(
    `Borel embedding Z(z): nullErr=${t1a.borelNullMaxError.toExponential(2)}, hermErr=${t1a.borelHermitianNormMaxError.toExponential(2)}, 24 T_v err=${t1a.borelTranslationEquivarianceMaxError.toExponential(2)}, 4 boosts err=${t1a.borelAll4BoostEquivarianceMaxError.toExponential(2)}, J_+ err=${t1a.borelProperInversionStaysInTubeAndEquivariantMaxError.toExponential(2)}`,
  )
  console.log(
    `Bergman Kahler metric: minEig=${t1a.bergmanMetricMinEigenvalueOnTestGrid.toFixed(6)} > 0 | imag-cone R_+xH^3 err=${t1a.imaginaryConeSliceMatchesRPlusTimesH3MaxError.toExponential(2)} | Wick H^4 involution err=${t1a.wickSliceInvolutionIsIsometryMaxError.toExponential(2)}, metric err=${t1a.wickSliceMatchesH4PoincareMetricMaxError.toExponential(2)}`,
  )
  console.log(
    `SO(5) not in SO(4)xSO(2) obstruction (dim 10 > 7): verified=${t1a.so5DoesNotEmbedInSo4xSo2ObstructionVerified}`,
  )
  console.log('')

  // --- TEST 1B ---
  console.log('--- TEST 1B: SINGLE 7D O(5, 2; Z) PARENT L_{5, 2} = D_4 (+) U (+) <-2> ---')
  console.log(
    `L_{5, 2} basis Gram: det=${t1b.latticeBasisGramDet}, evenDiag=${t1b.latticeBasisDiagonalAllEven}, sig=(${t1b.signaturePositive}, ${t1b.signatureNegative})`,
  )
  console.log(
    `Euclidean L_{5,1} ({3,3,3,4,3} = e_s^perp): primitive=${t1b.euclideanL51EmbeddingPrimitive}, gramExact=${t1b.euclideanL51GramMatches33343Exact}, directSum=${t1b.euclideanL51OrthogonalDirectSumVerified}, 6 lifts exact=${t1b.lifted33343All6PreserveL52AndGramExact}, all 15 braids in GL(7,Z)=${t1b.lifted33343All15BraidsExactInGL7Z}`,
  )
  console.log(
    `Lorentzian L_{4,2} (D_{3,1}(+)U = v_+^perp, Q(v_+)=+${t1b.lorentzianNormalVPlusNormSq}): primitive=${t1b.lorentzianL42EmbeddingPrimitive}, gramExact=${t1b.lorentzianL42GramMatchesL42Exact}, directSum=${t1b.lorentzianL42OrthogonalDirectSumVerified}`,
  )
  console.log(
    `Lifted L_{4,2} in GL(7,Z): 24 T_v=${t1b.liftedL42All24TranslationsExactInGL7Z}, 4 boosts=${t1b.liftedL42All4BoostsExactInGL7Z}, J_+ & 24 K_v=${t1b.liftedL42ProperInversionAndSpecialConformalExact}, phi^4 H_v=${t1b.liftedL42Phi4HyperbolicTraceAndEigenvalueExact}`,
  )
  console.log(
    `Intersection L_{5,1} cap L_{4,2} = D_3 (+) U: rank=${t1b.intersectionL51CapL42Rank}, det=${t1b.intersectionL51CapL42Det}, exact=${t1b.intersectionL51CapL42MatchesD3PlusUExact}`,
  )
  console.log(
    `Wick 2-plane span(v_+, e_s): Gram=[[${t1b.wickPlaneGram2x2[0]!.join(',')}],[${t1b.wickPlaneGram2x2[1]!.join(',')}]] (det=${t1b.wickPlaneDet}, sig=(${t1b.wickPlaneSignature.join(',')})) | SO(1,1;C) psi_Wick err=${t1b.analyticWickContinuationMaxError.toExponential(2)} | int boost tr=${t1b.integerWickPlaneBoostTrace} exact=${t1b.integerWickPlaneBoostPreservesL52Exact} (rapidity=2Re(psi) err=${t1b.integerWickBoostRapidityEqualsTwiceRePsiWickError.toExponential(2)})`,
  )
  console.log('')

  // --- TEST 1C ---
  console.log('--- TEST 1C: 12D EVEN UNIMODULAR F-THEORY PARENT II_{10, 2} = E_8 (+) U_1 (+) U_2 ---')
  console.log(
    `II_{10, 2}: det=${t1c.gramII102Det}, evenDiag=${t1c.gramII102EvenDiagonal}, sig=(${t1c.gramII102Signature.join(',')})`,
  )
  console.log(
    `Primitive isometric embeddings: E_10=${t1c.e10EmbeddingPrimitiveAndIsometric}, L_{5,2}=${t1c.l52EmbeddingPrimitiveAndIsometric}, L_{5,1} direct=${t1c.l51DirectEmbeddingPrimitiveAndIsometric}, L_{5,1} E_6^{++}-folded=${t1c.l51FoldedE6PlusPlusEmbeddingPrimitiveAndIsometric}, L_{4,2}=${t1c.l42EmbeddingPrimitiveAndIsometric}`,
  )
  console.log(
    `L_{5,2}^perp cap II_{10,2} = D_4 (+) <+2>: det=${t1c.l52OrthogonalComplementDet}, roots=${t1c.l52OrthogonalComplementRootCount}, glueIndex=${t1c.l52GlueIndexInII102} | norm-4 single-reflection no-go=${t1c.norm4SingleReflectionNoGoInII102Verified}`,
  )
  console.log('')

  // --- TEST 2 ---
  console.log('--- TEST 2: LIVE a -> 0 NONLINEAR 3+1D D_4 REGGE CALCULUS CONVERGENCE ---')
  console.log(
    `Complex topology (all N): D_4 valid=${t2.d4ComplexTopologyVerifiedAllN} (flat max|eps|=${t2.d4FlatMaxDeficitAngle.toExponential(2)}, volErr=${t2.d4FlatVolumeError.toExponential(2)}), Z^4 valid=${t2.z4ComplexTopologyVerifiedAllN} (flat max|eps|=${t2.z4FlatMaxDeficitAngle.toExponential(2)}, volErr=${t2.z4FlatVolumeError.toExponential(2)})`,
  )
  console.log(
    `4-simplex quality: D_4 fatness=${t2.d4SimplexFatness.toFixed(6)}, GramCond=${t2.d4SimplexGramCond.toFixed(2)}, l_max/l_min=${t2.d4MaxEdgeOverMinEdge.toFixed(4)} | Z^4 fatness=${t2.z4SimplexFatness.toFixed(6)}, GramCond=${t2.z4SimplexGramCond.toFixed(2)}, l_max/l_min=${t2.z4MaxEdgeOverMinEdge.toFixed(4)}`,
  )
  for (const m of [t2.metricAConformal, t2.metricBUnimodularShear, t2.metricCSchwarzschildWell]) {
    console.log(
      `  ${m.metricName} | I_EH=${m.continuumEHExact.toFixed(8)}, max|Weyl_0101|=${m.continuumMaxAbsWeyl0101.toFixed(4)}`,
    )
    console.log(
      `    D_4 slope p=${m.d4ConvergenceSlope.toFixed(4)} | Z^4 slope p=${m.z4ConvergenceSlope.toFixed(4)} | |err_D4|/|err_Z4| at N=4: ${m.d4ErrorOverZ4AtMatchedSpacingN4.toFixed(4)}`,
    )
    for (const pt of m.d4Points) {
      console.log(
        `      D_4 N=${pt.nGrid} (a=${pt.spacingA.toFixed(3)}, V=${pt.vertexCount}, P=${pt.simplexCount}): S_Regge=${pt.sRegge.toFixed(8)}, absErr=${pt.absError.toExponential(3)}, relErr=${(100 * pt.relError).toFixed(3)}%`,
      )
    }
    for (const pt of m.z4Points) {
      console.log(
        `      Z^4 N=${pt.nGrid} (a=${pt.spacingA.toFixed(3)}, V=${pt.vertexCount}, P=${pt.simplexCount}): S_Regge=${pt.sRegge.toFixed(8)}, absErr=${pt.absError.toExponential(3)}, relErr=${(100 * pt.relError).toFixed(3)}%`,
      )
    }
  }
  const se = t2.schlafliAndEinsteinEq
  console.log(
    `Schlafli identity residual (curved D_4, 3 metrics): max|sum A_t d eps_t/d l_e|=${se.maxSchlafliIdentityResidualAcross3Metrics.toExponential(3)}, |Schlafli - direct dS/ds|=${se.schlafliVsDirectFirstVariationDiff.toExponential(3)}`,
  )
  console.log(
    `Discrete Regge Eq -> Continuum Einstein Tensor (-1/2 int sqrt(g) G^{mu nu} dg_{mu nu}):`,
  )
  console.log(
    `  Conformal mode: continuum=${se.conformalModeContinuumVariation.toFixed(8)}, D_4 slope p=${se.conformalModeConvergenceSlope.toFixed(4)} [${se.conformalModeD4Variations.map((x) => `N=${x.nGrid}:err=${x.absError.toExponential(2)}`).join(', ')}]`,
  )
  console.log(
    `  Spin-2 TT mode: continuum=${se.spin2TTModeContinuumVariation.toFixed(8)}, D_4 slope p=${se.spin2TTModeConvergenceSlope.toFixed(4)} [${se.spin2TTModeD4Variations.map((x) => `N=${x.nGrid}:err=${x.absError.toExponential(2)}`).join(', ')}]`,
  )
  console.log('')

  // --- TEST 3 ---
  console.log('--- TEST 3: CONFORMAL-FACTOR INSTABILITY, R^2 / LORENTZIAN PHASE, & 4D FRG FLOW ---')
  const ch = t3.conformalHessianAndStabilization
  console.log(
    `Curved N=2 D_4 32x32 Conformal Hessian: negative non-const modes=${ch.bareEuclideanNegativeConformalModeCount}/31, range=[${ch.bareEuclideanMostNegativeConformalEigenvalue.toFixed(4)}, ${ch.bareEuclideanLeastNegativeNonConstantConformalEigenvalue.toFixed(4)}], constMode=${ch.bareEuclideanScalingZeroOrConstantModeEigenvalue.toFixed(4)}`,
  )
  console.log(
    `Joint Mode Hessian (N=4 D_4): TT=+${ch.jointModeTTPositiveEigenvalue.toFixed(4)}, Conformal=${ch.jointModeConformalNegativeEigenvalue.toFixed(4)}, Diffeo=${ch.jointModeDiffeoNearZeroEigenvalue.toFixed(4)} | canonical conf/TT per ||dg||_F^2 = ${ch.canonicalConformalOverTTRatioPerUnitFrobenius.toFixed(4)} (continuum=${ch.continuumConformalOverTTExpectedRatio.toFixed(4)})`,
  )
  console.log(
    `R^2 stabilization: alpha_crit=${ch.r2CriticalAlphaAll31ModesPositive.toExponential(4)}, minEig(2*alpha_crit)=+${ch.r2MinNonConstantEigenvalueAt2xAlphaCrit.toFixed(4)}, all31Positive=${ch.r2All31ConformalModesStabilizedAboveAlphaCrit}`,
  )
  console.log(
    `Lorentzian Fresnel conformal phase: exact=${ch.lorentzianFresnelExactReal.toFixed(6)}+${ch.lorentzianFresnelExactImag.toFixed(6)}i, num=${ch.lorentzianFresnelNumericalReal.toFixed(6)}+${ch.lorentzianFresnelNumericalImag.toFixed(6)}i, err=${ch.lorentzianFresnelConvergenceError.toExponential(2)} (Euclidean diverges=${ch.euclideanIntegralDivergesAtCutoff})`,
  )
  console.log('Exact 4D Litim-Cutoff Wetterich/Reuter FRG Asymptotic Safety Audit:')
  for (const frg of t3.frgSpectra) {
    if (frg.fixedPointExists) {
      const th1 =
        Math.abs(frg.theta1Imag) > 1e-6
          ? `${frg.theta1Real.toFixed(3)} +- ${Math.abs(frg.theta1Imag).toFixed(3)}i`
          : `${frg.theta1Real.toFixed(3)}, ${frg.theta2Real.toFixed(3)}`
      console.log(
        `  ${padRight(frg.label, 54)} g*=${frg.gStar.toFixed(4)} lam*=${frg.lambdaStar.toFixed(4)} theta=(${th1}) rel=${frg.uvRelevantDirectionCount} IR->UV=${frg.trajectoryReachesTinyPositiveLambdaIR} g(k_UV)=${frg.gAtD4Cutoff0231MplRed.toExponential(3)} (${(100 * frg.gAtD4CutoffFractionOfGStar).toFixed(2)}% g*)`,
      )
    } else {
      console.log(
        `  ${padRight(frg.label, 54)} NO UV FIXED POINT (matterB1=${frg.matterB1Numerator} violates DEP scalar screening bound!)`,
      )
    }
  }
  console.log('')

  // ===============================================================================================
  // STRICT INVARIANT ASSERTIONS
  // ===============================================================================================
  // Test 1A assertions
  assertExact(t1a.planeP0OrthoIsD3PlusA1, 'P_0^perp cap L_{4,2} must be D_3 (+) A_1')
  assertExact(t1a.planeP0StabilizerOrderInO === 384, `Expected |Stab_O(P_0)| = 384, got ${t1a.planeP0StabilizerOrderInO}`)
  assertExact(t1a.planeP0StabilizerOrderInSOPlus === 96, `Expected |Stab_{SO+}(P_0)| = 96, got ${t1a.planeP0StabilizerOrderInSOPlus}`)
  assertExact(t1a.planeP0StabilizerAllExact, 'All 384 elements of Stab_O(P_0) must preserve Gram, L_{4,2}, and P_0')
  assertExact(t1a.planePStarOrthoIsD4Exact, 'P_*^perp cap L_{4,2} must be exact 24-cell D_4')
  assertExact(t1a.planePStarBorelPointZStarExact, 'z_* = (1+i,0,0,0) must map exactly to P_*')
  assertExact(t1a.planePStarStabilizerOrderInO === 3072, `Expected |Stab_O(P_*)| = 3072, got ${t1a.planePStarStabilizerOrderInO}`)
  assertExact(t1a.planePStarStabilizerOrderInSOPlus === 768, `Expected |Stab_{SO+}(P_*)| = 768, got ${t1a.planePStarStabilizerOrderInSOPlus}`)
  assertExact(t1a.planePStarStabilizerAllExact, 'All 3,072 elements of Stab_O(P_*) must preserve Gram, L_{4,2}, and P_*')
  assertExact(t1a.borelNullMaxError < 1e-13, 'Borel vector Z(z) must be null')
  assertExact(t1a.borelHermitianNormMaxError < 1e-13, 'Borel Hermitian norm must equal 2 eta(y,y)')
  assertExact(t1a.borelTranslationEquivarianceMaxError < 1e-12, 'All 24 minimal T_v must act by z -> z + v on T_+')
  assertExact(t1a.borelAll4BoostEquivarianceMaxError < 1e-11, 'All 4 integer boosts must act by z -> Lambda z on T_+')
  assertExact(t1a.borelProperInversionStaysInTubeAndEquivariantMaxError < 1e-12, 'J_+ must preserve T_+ equivariantly')
  assertExact(t1a.bergmanMetricMinEigenvalueOnTestGrid > 0, 'Bergman metric must be positive definite on T_+')
  assertExact(t1a.imaginaryConeSliceMatchesRPlusTimesH3MaxError < 1e-13, 'Imaginary cone slice must equal (dr/r)^2 + ds^2_{H^3}')
  assertExact(t1a.wickSliceInvolutionIsIsometryMaxError < 1e-14, 'sigma_W must preserve Kahler potential K identically')
  assertExact(t1a.wickSliceMatchesH4PoincareMetricMaxError < 1e-13, 'Fix(sigma_W) must have exact H^4 metric')
  assertExact(t1a.so5DoesNotEmbedInSo4xSo2ObstructionVerified, 'SO(5) obstruction must hold')

  // Test 1B assertions
  assertExact(t1b.latticeBasisGramDet === 8n, `Expected det(L_{5,2}) = +8, got ${t1b.latticeBasisGramDet}`)
  assertExact(t1b.latticeBasisDiagonalAllEven, 'L_{5,2} must be an even lattice')
  assertExact(t1b.signaturePositive === 5 && t1b.signatureNegative === 2, 'L_{5,2} must have signature (5, 2)')
  assertExact(t1b.euclideanL51EmbeddingPrimitive && t1b.euclideanL51GramMatches33343Exact, 'L_{5,1} must embed primitively & isometrically in L_{5,2}')
  assertExact(t1b.euclideanL51OrthogonalDirectSumVerified, 'L_{5,2} = L_{5,1} (+) Z e_s must be exact')
  assertExact(t1b.lifted33343All6PreserveL52AndGramExact && t1b.lifted33343All15BraidsExactInGL7Z, 'All 6 [3,3,3,4,3] generators & 15 braids must hold in GL(7, Z)')
  assertExact(t1b.lorentzianL42EmbeddingPrimitive && t1b.lorentzianL42GramMatchesL42Exact, 'L_{4,2} must embed primitively & isometrically in L_{5,2}')
  assertExact(t1b.lorentzianL42OrthogonalDirectSumVerified && t1b.lorentzianNormalVPlusNormSq === 2n, 'L_{5,2} = L_{4,2} (+) Z v_+ with Q(v_+) = +2')
  assertExact(t1b.liftedL42All24TranslationsExactInGL7Z, 'All 24 minimal T_v must lift to GL(7, Z)')
  assertExact(t1b.liftedL42All4BoostsExactInGL7Z, 'All 4 boosts must lift to GL(7, Z)')
  assertExact(t1b.liftedL42ProperInversionAndSpecialConformalExact, 'J_+ and all 24 K_v must lift to GL(7, Z)')
  assertExact(t1b.liftedL42Phi4HyperbolicTraceAndEigenvalueExact, 'phi^4 hyperbolic element H_v must lift to GL(7, Z)')
  assertExact(t1b.intersectionL51CapL42MatchesD3PlusUExact, 'L_{5,1} cap L_{4,2} must equal D_3 (+) U')
  assertExact(t1b.wickPlaneDet === -8n && t1b.wickPlaneSignature[0] === 1 && t1b.wickPlaneSignature[1] === 1, 'Wick 2-plane must have signature (1, 1) and det -8')
  assertExact(t1b.analyticWickContinuationMaxError < 1e-14, 'Analytic SO(1,1;C) Wick continuation must be exact')
  assertExact(t1b.integerWickPlaneBoostPreservesL52Exact && t1b.integerWickPlaneBoostTrace === 11n, 'Integer Wick-plane boost must preserve L_{5,2} with trace 11')
  assertExact(t1b.integerWickBoostRapidityEqualsTwiceRePsiWickError < 1e-14, 'Boost rapidity must equal 2 Re(psi_Wick)')

  // Test 1C assertions
  assertExact(t1c.gramII102Det === 1n && t1c.gramII102EvenDiagonal, 'II_{10,2} must be even unimodular det = +1')
  assertExact(t1c.gramII102Signature[0] === 10 && t1c.gramII102Signature[1] === 2, 'II_{10,2} must have signature (10, 2)')
  assertExact(t1c.e10EmbeddingPrimitiveAndIsometric, 'E_{10} must embed primitively & isometrically in II_{10,2}')
  assertExact(t1c.l52EmbeddingPrimitiveAndIsometric, 'L_{5,2} must embed primitively & isometrically in II_{10,2}')
  assertExact(t1c.l51DirectEmbeddingPrimitiveAndIsometric, 'L_{5,1} direct must embed primitively & isometrically in II_{10,2}')
  assertExact(t1c.l51FoldedE6PlusPlusEmbeddingPrimitiveAndIsometric, 'L_{5,1} E_6^{++}-folded must embed primitively & isometrically in II_{10,2}')
  assertExact(t1c.l42EmbeddingPrimitiveAndIsometric, 'L_{4,2} must embed primitively & isometrically in II_{10,2}')
  assertExact(t1c.l52OrthogonalComplementDet === 8n && t1c.l52GlueIndexInII102 === 8n, 'L_{5,2}^perp = D_4 (+) <+2> must have det 8 and glue index 8')
  assertExact(t1c.norm4SingleReflectionNoGoInII102Verified, 'Norm-4 single reflection no-go must hold in II_{10,2}')

  // Test 2 assertions
  assertExact(t2.d4ComplexTopologyVerifiedAllN, 'D_4 periodic 4-complexes must have exact 2-simplex-per-3-face closure and chi = 0')
  assertExact(t2.z4ComplexTopologyVerifiedAllN, 'Z^4 periodic 4-complexes must have exact 2-simplex-per-3-face closure and chi = 0')
  assertExact(t2.d4FlatMaxDeficitAngle < 1e-13 && t2.z4FlatMaxDeficitAngle < 1e-13, 'Flat deficit angle must vanish to machine precision')
  assertExact(t2.d4FlatVolumeError < 1e-11 && t2.z4FlatVolumeError < 1e-11, 'Flat total volume must equal 1 to IEEE-754 summation precision')
  assertExact(t2.d4SimplexFatness > t2.z4SimplexFatness && t2.d4SimplexGramCond < t2.z4SimplexGramCond, 'D_4 16-cell 4-simplices must be fatter and better conditioned than Z^4 Kuhn simplices')
  assertExact(t2.metricAConformal.d4ConvergenceSlope > 1.70 && t2.metricAConformal.z4ConvergenceSlope > 1.70, 'Metric A must converge at O(a^2) on both D_4 and Z^4')
  assertExact(t2.metricBUnimodularShear.d4ConvergenceSlope > 1.75 && t2.metricBUnimodularShear.z4ConvergenceSlope > 1.75, 'Metric B (det=1 shear, nonzero Weyl) must converge at O(a^2)')
  assertExact(t2.metricCSchwarzschildWell.d4ConvergenceSlope > 1.70 && t2.metricCSchwarzschildWell.z4ConvergenceSlope > 1.70, 'Metric C (Schwarzschild well) must converge at O(a^2)')
  assertExact(t2.metricBUnimodularShear.continuumMaxAbsWeyl0101 > 0.5, 'Metric B must have genuinely large nonzero Weyl curvature')
  assertExact(se.maxSchlafliIdentityResidualAcross3Metrics < 1e-10, `Schlafli residual too large: ${se.maxSchlafliIdentityResidualAcross3Metrics}`)
  assertExact(se.schlafliVsDirectFirstVariationDiff < 1e-7, `Schlafli vs direct variation diff too large: ${se.schlafliVsDirectFirstVariationDiff}`)
  assertExact(se.conformalModeConvergenceSlope > 1.80, 'Conformal Regge equation variation must converge at O(a^2) to continuum Einstein tensor')
  assertExact(se.spin2TTModeConvergenceSlope > 1.75, 'Spin-2 TT Regge equation variation must converge at O(a^2) to continuum Einstein tensor')

  // Test 3 assertions
  assertExact(ch.bareEuclideanNegativeConformalModeCount === 31, `Expected 31 negative non-constant conformal modes, got ${ch.bareEuclideanNegativeConformalModeCount}`)
  assertExact(ch.jointModeTTPositiveEigenvalue > 0, 'Spin-2 TT mode must have positive Euclidean Hessian eigenvalue')
  assertExact(ch.jointModeConformalNegativeEigenvalue < 0, 'Conformal mode must have negative Euclidean Hessian eigenvalue')
  assertExact(Math.abs(ch.jointModeDiffeoNearZeroEigenvalue) < 0.05 * Math.abs(ch.jointModeTTPositiveEigenvalue), 'Diffeomorphism mode must be near-zero relative to physical spin-2 mode')
  assertExact(Math.abs(ch.canonicalConformalOverTTRatioPerUnitFrobenius - -1.5) < 0.15, `Conformal/TT Frobenius ratio ${ch.canonicalConformalOverTTRatioPerUnitFrobenius} must approach continuum -1.5`)
  assertExact(ch.r2All31ConformalModesStabilizedAboveAlphaCrit, 'R^2 term must stabilize all 31 non-constant conformal modes above alpha_crit')
  assertExact(ch.lorentzianFresnelConvergenceError < 5e-3, `Lorentzian Fresnel quadrature error too large: ${ch.lorentzianFresnelConvergenceError}`)

  const pureGrav = t3.frgSpectra[0]!
  const sm3x16 = t3.frgSpectra[1]!
  const minSpin10 = t3.frgSpectra[3]!
  const overScalarSm = t3.frgSpectra[5]!
  assertExact(pureGrav.fixedPointExists && Math.abs(pureGrav.gStar - 0.7073) < 0.01 && Math.abs(pureGrav.lambdaStar - 0.1932) < 0.01, 'Pure 4D gravity Litim FRG must reproduce (g*, lam*) = (0.707, 0.193)')
  assertExact(pureGrav.uvRelevantDirectionCount === 2 && pureGrav.trajectoryReachesTinyPositiveLambdaIR, 'Pure gravity UV fixed point must have 2 relevant directions and connect to tiny positive Lambda_IR')
  assertExact(sm3x16.fixedPointExists && sm3x16.uvRelevantDirectionCount === 2 && sm3x16.trajectoryReachesTinyPositiveLambdaIR, 'SM 3x16_L UV fixed point must exist with 2 relevant directions and smooth IR->UV flow')
  assertExact(sm3x16.gAtD4CutoffFractionOfGStar < 0.02, 'D_4 cutoff k_UV = 0.231 M_{Pl,red} must sit deep in weakly-coupled semiclassical regime (g << g*)')
  assertExact(minSpin10.fixedPointExists && minSpin10.uvRelevantDirectionCount === 2, 'Minimal Spin(10) bulk must preserve UV fixed point')
  assertExact(!overScalarSm.fixedPointExists, 'Over-scalarized SM (N_S=34) must destroy UV fixed point via DEP scalar bound')

  console.log('ALL ASSERTIONS PASSED.')
}

main()
