// =================================================================================================
// EXECUTABLE RUNNER: E_10 = II_{9, 1} UNIMODULAR PARENT, E_6 x A_2 UNIFICATION, AND BORCHERDS LAB
// =================================================================================================
//
// Run directly with zero external dependencies:
//   node --experimental-strip-types test/experiment/e10-unimodular-parent-and-e6-a2-unification-lab.ts
// =================================================================================================

import {
  type BigMatrix,
  runE10UnimodularParentAndE6A2Lab,
} from '../../code/physics/e10-unimodular-parent-and-e6-a2-unification-lab.ts'

function assertInvariant(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`INVARIANT FAILED: ${message}`)
  }
}

function formatMatrix(matrix: BigMatrix, indent = '    '): string {
  return matrix
    .map((row) => `${indent}[${row.map((v) => v.toString().padStart(3, ' ')).join(', ')}]`)
    .join('\n')
}

function main(): void {
  const startedMs = performance.now()
  const report = runE10UnimodularParentAndE6A2Lab()
  const { test1, test2, test3 } = report

  // ===============================================================================================
  // FAIL-CLOSED MATHEMATICAL INVARIANT ASSERTIONS (ALL 3 TESTS)
  // ===============================================================================================

  // Test 1: E_10 = II_{9, 1} unimodular parent, {3,3,3,4,3} embedding, transverse D_4, nested chain
  assertInvariant(
    test1.determinantE10 === -1n &&
      test1.allE10DiagonalEntriesTwo &&
      test1.signatureE10Positive === 9 &&
      test1.signatureE10Negative === 1,
    `E_10 Cartan invariants failed: det=${test1.determinantE10}, sig=(${test1.signatureE10Positive},${test1.signatureE10Negative})`,
  )
  assertInvariant(
    (test1.unimodularBasisDetP === 1n || test1.unimodularBasisDetP === -1n) &&
      test1.isomorphismToE8PlusUExact &&
      test1.e8SimpleBasisMatchesGramE8Exact,
    `Unimodular isomorphism E_10 = E_8 (+) U failed: det(P)=${test1.unimodularBasisDetP}`,
  )
  assertInvariant(
    test1.singleNorm4ReflectionNoGoVerified && test1.singleNorm4CounterexamplePairingOdd === 1n,
    'Even-unimodular norm-4 reflection no-go theorem verification failed',
  )
  assertInvariant(
    test1.parentE6PlusPlusDet === -3n &&
      test1.parentE6PlusPlusSignature[0] === 7 &&
      test1.parentE6PlusPlusSignature[1] === 1 &&
      test1.parentE6PlusPlusMatchesT334Exact &&
      test1.parentE6PlusPlusOrthogonalA2Det === 3n &&
      test1.parentE6PlusPlusOrthogonalA2Exact &&
      test1.glueIndexE6PlusPlusAndA2 === 3n,
    `Parent E_6^{++} = T_{3,3,4} (+) A_2 check failed: det=${test1.parentE6PlusPlusDet}, a2Det=${test1.parentE6PlusPlusOrthogonalA2Det}, glue=${test1.glueIndexE6PlusPlusAndA2}`,
  )
  assertInvariant(
    test1.embeddingGramMatches33343Exact &&
      test1.embeddingDeterminant33343 === -4n &&
      test1.embeddingIsPrimitiveInII91 &&
      test1.all8ParentAnd4D4RootsConstructivelyInWeylE10,
    `{3,3,3,4,3} primitive isometric embedding or W(E_10) constructive descent failed: det=${test1.embeddingDeterminant33343}, prim=${test1.embeddingIsPrimitiveInII91}, weyl=${test1.all8ParentAnd4D4RootsConstructivelyInWeylE10}`,
  )
  assertInvariant(
    test1.liftedGeneratorsCount === 6 &&
      test1.liftedGeneratorsAllPreserveGE10 &&
      test1.liftedGeneratorsAllInvolutory &&
      test1.liftedGeneratorsDeterminants.join(',') === '-1,-1,-1,-1,1,1' &&
      test1.liftedGeneratorsAll15BraidsExactInGL10Z &&
      test1.liftedGeneratorsEquivariantOnVExact,
    `Lifted generators R_0..R_5 in W(E_10) failed GL(10,Z) / braid / equivariance checks`,
  )
  assertInvariant(
    test1.transverseComplementDet === 4n &&
      test1.transverseComplementSignature[0] === 4 &&
      test1.transverseComplementSignature[1] === 0 &&
      test1.transverseComplementMatchesD4Exact &&
      test1.transverseComplementIsPrimitiveInII91 &&
      test1.glueIndex33343AndD4 === 4n &&
      test1.transverseComplementNorm2RootCount === 24,
    `Transverse complement V_perp = D_4 check failed: det=${test1.transverseComplementDet}, prim=${test1.transverseComplementIsPrimitiveInII91}, glue=${test1.glueIndex33343AndD4}, roots=${test1.transverseComplementNorm2RootCount}`,
  )
  assertInvariant(
    test1.foldingInvolutionSigmaInWD4Exact &&
      test1.foldingInvolutionSigmaCommutesWithAllR &&
      test1.foldingInvolutionSigmaFixesVAndNegatesD4 &&
      test1.foldingInvolutionSigmaSwapsParentLegs,
    'Folding involution sigma = -I_{D_4} in W(D_4) < W(E_10) check failed',
  )
  assertInvariant(
    test1.allSixGeneratorsFixA2Pointwise &&
      test1.transverseActionOnA2TwoGeneratesExactS3Order === 6 &&
      test1.wd5ActsTriviallyOnEntireD4,
    `Transverse D_4 = A_2 (+) A_2(2) S_3 / W(D_5) action check failed: S_3 order=${test1.transverseActionOnA2TwoGeneratesExactS3Order}`,
  )
  assertInvariant(
    test1.embedded3434GramMatchesExactInE10 &&
      test1.embedded3434Det === -8n &&
      test1.embedded3434All10BraidsExactInGL10Z &&
      test1.embedded3434All5FixR0 &&
      test1.embedded3434OrthogonalComplementDet === 8n &&
      test1.embedded3434OrthogonalComplementRootCount === 26 &&
      test1.glueIndex3434AndD4A1 === 8n,
    `Nested {3,4,3,4} lift into W(E_10) failed: det=${test1.embedded3434Det}, compDet=${test1.embedded3434OrthogonalComplementDet}, glue=${test1.glueIndex3434AndD4A1}`,
  )
  assertInvariant(
    test1.ii251Det === -1n &&
      test1.ii251Signature[0] === 25 &&
      test1.ii251Signature[1] === 1 &&
      test1.e10EmbedsIsometricallyInII251 &&
      test1.ii251OrthogonalComplementOfE10RootCount === 480,
    `Nested E_10 < II_{25,1} check failed: det=${test1.ii251Det}, sig=${test1.ii251Signature.join(',')}`,
  )

  // Test 2: E_8 > E_6 x A_2 > Spin(10) x U(1)_psi x SU(3)_F & E_10 higher levels
  assertInvariant(
    test2.totalE8Roots === 240 &&
      test2.d8IntegerRootCount === 112 &&
      test2.spinorHalfIntegerRootCount === 128 &&
      test2.e6RootCount === 72 &&
      test2.e6D5RootCount === 40 &&
      test2.e6SpinorPlus3Count === 16 &&
      test2.e6SpinorMinus3Count === 16 &&
      test2.e6CartanDet === 3n &&
      test2.a2RootCount === 6 &&
      test2.a2CartanDet === 3n &&
      test2.e6AndA2MutuallyOrthogonal &&
      test2.rep27x3RootCount === 81 &&
      test2.rep27barx3barRootCount === 81,
    `E_8 > E_6 x A_2 root decomposition failed`,
  )
  assertInvariant(
    test2.rep27U1PsiChargesExact &&
      test2.rep27U1PsiTraceZero &&
      test2.rep27U1PsiCubedTraceZero &&
      test2.qPsiAndQXMutuallyOrthogonal &&
      test2.rep16Su5U1XCounts.join(',') === '10,5,1' &&
      test2.rep10Su5U1XCounts.join(',') === '5,5' &&
      test2.rep16U1XAnomalyTracesAllZero,
    '27 = 16_{+1} (+) 10_{-2} (+) 1_{+4} or orthogonal U(1)_X grading check failed',
  )
  assertInvariant(
    test2.e6CubicTotalOrderedTriples === 270 &&
      test2.e6CubicYukawa16x16x10OrderedCount === 240 &&
      test2.e6CubicSinglet10x10x1OrderedCount === 30 &&
      test2.e6CubicFreudenthalUnorderedTriangles === 45 &&
      test2.e8CubicDiagonalGenerationSameFlavorCount === 0,
    `E_6 cubic invariant check failed: total=${test2.e6CubicTotalOrderedTriples}, diag=${test2.e8CubicDiagonalGenerationSameFlavorCount}`,
  )
  assertInvariant(
    test2.rep120And126AbsentInE8AdjointProven &&
      test2.lLambda0CharacterFirst6.join(',') === '1,248,4124,34752,213126,1057504' &&
      test2.e10HigherLevelHiggsWitnesses.length === 4 &&
      test2.e10HigherLevelHiggsWitnesses.map((w) => w.e8IrrepDimension).join(',') ===
        '3875,3875,30380,27000' &&
      test2.e10HigherLevelHiggsWitnesses.every(
        (w) => w.isRealE10Root && w.qPsiCharge === -2n && w.matchesE10NormInSimpleBasis,
      ),
    `E_10 level l=1 L(Lambda_0) character or higher-level Higgs real-root witness check failed`,
  )
  assertInvariant(
    test2.dhnSl10Level0PositiveRoots === 45 &&
      test2.dhnSl10Level1RealRoots120 === 120 &&
      test2.dhnSl10Level2RealRoots210 === 210 &&
      test2.dhnSl10Level3RealRoots360 === 360 &&
      test2.dhnSl10Level3NullRoots10 === 10 &&
      test2.dhnSl10Level3TotalDim440 === 440 &&
      test2.weylA2CommutesWithQXExact,
    'DHN SL(10) level decomposition or W(A_2)-U(1)_X commutativity check failed',
  )

  // Test 3: Weyl vectors, BKL finite covolume, Golay G_24 & Leech Lambda_24, E_4 gluing, Borcherds
  assertInvariant(
    test3.weylVectorE10AllPairingsMinusOne &&
      test3.weylVectorE10NormSq === -1240n &&
      test3.weylVectorE10IsTimelike &&
      test3.weylVectorE10MatchesE8StrangeFormula &&
      test3.e10HasFiniteCovolume &&
      test3.e6PlusPlusHasFiniteCovolume,
    `E_10 Weyl vector or finite-covolume simplex check failed: rho^2=${test3.weylVectorE10NormSq}`,
  )
  assertInvariant(
    test3.golayCodewordCount === 4096 &&
      test3.golayDoublyEvenAndSelfDual &&
      test3.golayWeightDistribution['0'] === 1 &&
      test3.golayWeightDistribution['8'] === 759 &&
      test3.golayWeightDistribution['12'] === 2576 &&
      test3.golayWeightDistribution['16'] === 759 &&
      test3.golayWeightDistribution['24'] === 1,
    `Extended binary Golay code G_24 check failed: ${JSON.stringify(test3.golayWeightDistribution)}`,
  )
  assertInvariant(
    test3.leechGramDet === 1n &&
      test3.leechGramAllDiagonalEven &&
      test3.leechGramPositiveDefinite24 &&
      test3.leechZeroNorm2RootsProven &&
      test3.leechTotalMinimalNorm4Count === 196560 &&
      test3.leechAll759OctadVectorsInBasisLattice &&
      test3.leechShape1And3SamplesInBasisLattice,
    `Leech lattice Lambda_24 check failed: det=${test3.leechGramDet}, N_4=${test3.leechTotalMinimalNorm4Count}`,
  )
  assertInvariant(
    test3.ii251LeechPlusUDet === -1n &&
      test3.ii251LeechPlusUSignature[0] === 25 &&
      test3.ii251LeechPlusUSignature[1] === 1 &&
      test3.conwayWeylVectorNormSqZero &&
      test3.conwayLeechRootsAllNorm2AndPairingMinus1 &&
      test3.conwayLeechPairwiseAngleFormulaExact &&
      test3.conwaySampledInnerProductsAtDist468.join(',') === '0,-1,-2',
    'Conway II_{25, 1} = Lambda_24 (+) U null Weyl vector or Leech root check failed',
  )
  assertInvariant(
    test3.e8ShellCountsMatchE4Exact &&
      test3.e8EnumeratedShellCounts0To3.join(',') === '1,240,2160,6720' &&
      test3.e4EqualsThetaD4SqPlus3ThetaD4SSqThroughQ8,
    `E_4 = Theta_{E8} = Theta_{D4}^2 + 3 Theta_{D4,s}^2 gluing check failed`,
  )
  assertInvariant(
    test3.deltaEta24First8.join(',') === '0,1,-24,252,-1472,4830,-6048,-16744' &&
      test3.thetaLeechFromE4CubeMinus720DeltaFirst6.join(',') ===
        '1,0,196560,16773120,398034000,4629381120' &&
      test3.jMinus744First6.join(',') ===
        '1,0,196884,21493760,864299970,20245856256' &&
      test3.borcherdsDenominatorIdentityVerifiedUpToP4Q4 &&
      test3.borcherdsMixedCrossTermErrorsCount === 0,
    `Borcherds modular q-series or denominator identity failed (errors=${test3.borcherdsMixedCrossTermErrorsCount})`,
  )

  // ===============================================================================================
  // STRUCTURED REPORT OUTPUT
  // ===============================================================================================

  console.log('=================================================================================================')
  console.log('E_10 = II_{9, 1} UNIMODULAR PARENT, E_6 x A_2 UNIFICATION, AND II_{25, 1} BORCHERDS LABORATORY')
  console.log('=================================================================================================')

  console.log('\n[TEST 1] EXACT ISOMETRIC EMBEDDING OF {3, 3, 3, 4, 3} INSIDE E_10 = II_{9, 1} AND II_{25, 1}')
  console.log(
    `  G_{E10} (T_{2,3,7}): det=${test1.determinantE10}, diagAll2=${test1.allE10DiagonalEntriesTwo}, sig=(${test1.signatureE10Positive}, ${test1.signatureE10Negative}), P^T G_{E10} P = G_{E8}(+)U exact=${test1.isomorphismToE8PlusUExact} (det P=${test1.unimodularBasisDetP})`,
  )
  console.log(
    `  Even-unimodular reflection no-go: single norm-4 root r_4=2e_5 has <y, r_4>=${test1.singleNorm4CounterexamplePairingOdd} (odd) -> integral reflection impossible (${test1.singleNorm4ReflectionNoGoVerified})`,
  )
  console.log(
    `  Parent hyperbolic E_6^{++} = T_{3,3,4}: det=${test1.parentE6PlusPlusDet}, sig=(${test1.parentE6PlusPlusSignature.join(',')}), exact=${test1.parentE6PlusPlusMatchesT334Exact}, orth complement A_2=SU(3)_F det=${test1.parentE6PlusPlusOrthogonalA2Det} (${test1.parentE6PlusPlusOrthogonalA2Exact}), glueIndex=${test1.glueIndexE6PlusPlusAndA2}`,
  )
  console.log(
    `    Parent roots in E_10 basis: alpha_4=[${test1.parentE6PlusPlusRootsE10[4]!.join(',')}], beta_4=[${test1.parentE6PlusPlusRootsE10[5]!.join(',')}], alpha_5=[${test1.parentE6PlusPlusRootsE10[6]!.join(',')}], beta_5=[${test1.parentE6PlusPlusRootsE10[7]!.join(',')}]`,
  )
  console.log(
    `    A_2 = SU(3)_F roots in E_10 basis: mu_1=[${test1.parentE6PlusPlusOrthogonalA2RootsE10[0]!.join(',')}], mu_2=[${test1.parentE6PlusPlusOrthogonalA2RootsE10[1]!.join(',')}]`,
  )
  console.log(
    `  Folded {3,3,3,4,3} primitive embedding M (10x6 in E_10 basis): M^T G_{E10} M = G_v exact=${test1.embeddingGramMatches33343Exact}, det=${test1.embeddingDeterminant33343}, primitive=${test1.embeddingIsPrimitiveInII91}, all12RootsInW(E_10)=${test1.all8ParentAnd4D4RootsConstructivelyInWeylE10} (maxDescentLen=${test1.maxWeylE10DescentWordLength})`,
  )
  console.log('  Explicit 10x6 integer embedding matrix M_{E10} (rows=alpha_0..alpha_9, cols=r_0..r_5):')
  console.log(formatMatrix(test1.embeddingMatrix10x6E10Basis))
  console.log(
    `  Lifted W(E_10) generators R_0..R_5: preserveG=${test1.liftedGeneratorsAllPreserveGE10}, R^2=I=${test1.liftedGeneratorsAllInvolutory}, dets=[${test1.liftedGeneratorsDeterminants.join(',')}], all15BraidsGL10Z=${test1.liftedGeneratorsAll15BraidsExactInGL10Z}, R_i M = M s_i=${test1.liftedGeneratorsEquivariantOnVExact}`,
  )
  console.log(
    `  Transverse complement V_perp = ({3,3,3,4,3})^perp cap II_{9,1}: Gram=D_4 exact=${test1.transverseComplementMatchesD4Exact}, det=${test1.transverseComplementDet}, sig=(${test1.transverseComplementSignature.join(',')}), primitive=${test1.transverseComplementIsPrimitiveInII91}, glueIndex=${test1.glueIndex33343AndD4}, norm-2 roots=${test1.transverseComplementNorm2RootCount}`,
  )
  console.log('  Explicit 10x4 D_4 transverse basis B_perp (rows=alpha_0..alpha_9, cols=d_0..d_3):')
  console.log(formatMatrix(test1.transverseComplementBasis10x4E10))
  console.log('  Explicit 4x4 Gram matrix of V_perp (= D_4 Cartan matrix):')
  console.log(formatMatrix(test1.transverseComplementGram4x4))
  console.log(
    `  Folding involution sigma = -I_{D4} in W(D_4)<W(E_10): valid=${test1.foldingInvolutionSigmaInWD4Exact}, [sigma, R_i]=0=${test1.foldingInvolutionSigmaCommutesWithAllR}, fixesV/negatesD4=${test1.foldingInvolutionSigmaFixesVAndNegatesD4}, swapsLegs=${test1.foldingInvolutionSigmaSwapsParentLegs}`,
  )
  console.log(
    `  D_4 > A_2 (+) A_2(2) action: all R_0..R_5 fix A_2=SU(3)_F pointwise=${test1.allSixGeneratorsFixA2Pointwise}, action on A_2(2) order=${test1.transverseActionOnA2TwoGeneratesExactS3Order} (=|S_3| 3-coloring!), W(D_5) fixes all D_4=${test1.wd5ActsTriviallyOnEntireD4}`,
  )
  console.log(
    `  Nested chain: {3,4,3,4} in W(E_10) (det=${test1.embedded3434Det}, braids=${test1.embedded3434All10BraidsExactInGL10Z}, fixR0=${test1.embedded3434All5FixR0}, perp=D_4(+)A_1 det=${test1.embedded3434OrthogonalComplementDet}, glue=${test1.glueIndex3434AndD4A1}, ${test1.embedded3434OrthogonalComplementRootCount} roots) < {3,3,3,4,3} < E_6^{++} < E_10 < II_{25,1} (det=${test1.ii251Det}, sig=(${test1.ii251Signature.join(',')}), emb=${test1.e10EmbedsIsometricallyInII251}, perp=E_8(+)E_8 ${test1.ii251OrthogonalComplementOfE10RootCount} roots)`,
  )

  console.log('\n[TEST 2] E_8 > E_6 x SU(3)_F > Spin(10) x U(1)_psi x SU(3)_F & E_10 HIGHER-LEVEL AUDIT')
  console.log(
    `  E_8 roots=${test2.totalE8Roots} (${test2.d8IntegerRootCount} D_8 + ${test2.spinorHalfIntegerRootCount} spinor) = ${test2.e6RootCount} E_6 (40 D_5 + 16bar_+3 + 16_-3, det=${test2.e6CartanDet}) + ${test2.a2RootCount} A_2 (det=${test2.a2CartanDet}, orth=${test2.e6AndA2MutuallyOrthogonal}) + ${test2.rep27x3RootCount} (27,3) + ${test2.rep27barx3barRootCount} (27bar,3bar)`,
  )
  console.log(
    `  Each 27 = 16_{+1} (+) 10_{-2} (+) 1_{+4} under U(1)_psi: perGen=${JSON.stringify(test2.rep27PerGenerationCounts)}, exact=${test2.rep27U1PsiChargesExact}, Tr(Q_psi)=0=${test2.rep27U1PsiTraceZero}, Tr(Q_psi^3)=0=${test2.rep27U1PsiCubedTraceZero}`,
  )
  console.log(
    `  Orthogonal Spin(10) > SU(5) x U(1)_X: <Q_psi, Q_X>=0 (${test2.qPsiAndQXMutuallyOrthogonal}), 16 -> (${test2.rep16Su5U1XCounts.join(', ')})=(10_+1, 5bar_-3, 1_+5), 10 -> (${test2.rep10Su5U1XCounts.join(', ')})=(5_-2, 5bar_+2), anomaliesZero=${test2.rep16U1XAnomalyTracesAllZero}`,
  )
  console.log(
    `  E_6 cubic 27^3 -> 1 inside E_8 (alpha+beta+gamma=0): ${test2.e6CubicTotalOrderedTriples} ordered triples = ${test2.e6CubicYukawa16x16x10OrderedCount} (16*16*10_H) + ${test2.e6CubicSinglet10x10x1OrderedCount} (10_H*10_H*1) = 6 x ${test2.e6CubicFreudenthalUnorderedTriangles} Freudenthal triangles | same-gen diag couplings = ${test2.e8CubicDiagonalGenerationSameFlavorCount} (strictly epsilon_{abc} antisymmetric!)`,
  )
  console.log(
    `  E_8 adjoint obstruction: max ||w_{D5}||^2 in 248 = ${test2.maxSpin10WeightNormSqInE8Adjoint} < 3 = ||w_{120}||^2 < 5 = ||w_{126}||^2 -> 120_H, 126_H ABSENT in E_8 (${test2.rep120And126AbsentInE8AdjointProven})`,
  )
  console.log(
    `  E_10 level l_{E9}=1 L(Lambda_0) character Theta_{E8}/eta^8 = [${test2.lLambda0CharacterFirst6.join(', ')}, ...]`,
  )
  for (const w of test2.e10HigherLevelHiggsWitnesses) {
    console.log(
      `    l=${w.e9LevelEll}, d=${w.e9DepthD} | ${w.multipletLabel}: ||x||^2=${w.e8NormSq}, u=${w.uCoord}, v=${w.vCoord} -> gamma^2=${w.e10RootNormSq} (realRoot=${w.isRealE10Root}), Q_psi=${w.qPsiCharge}, E10normOK=${w.matchesE10NormInSimpleBasis}`,
    )
  }
  console.log(
    `  E_10 SL(10) DHN levels: l=0 (${test2.dhnSl10Level0PositiveRoots} A_9 pos roots), l=1 (${test2.dhnSl10Level1RealRoots120} = Lambda^3 3-form), l=2 (${test2.dhnSl10Level2RealRoots210} = Lambda^6 6-form), l=3 (${test2.dhnSl10Level3RealRoots360} real + ${test2.dhnSl10Level3NullRoots10}x8 null = ${test2.dhnSl10Level3TotalDim440} dual graviton)`,
  )
  console.log(
    `  Honest symmetry boundary: W(A_2)=S_3 commutes identically with Q_X (${test2.weylA2CommutesWithQXExact}) -> does NOT fix (5,2,8)/(5,3,7) slope or the 14 Yukawas`,
  )

  console.log('\n[TEST 3] E_10 vs II_{25, 1} = Lambda_24 (+) U WEYL VECTORS, E_4 GLUING, AND BORCHERDS')
  console.log(
    `  E_10 Weyl vector rho = [${test3.weylVectorE10SimpleBasis.join(', ')}]`,
  )
  console.log(
    `    <rho, alpha_i>=-1 all 10 (${test3.weylVectorE10AllPairingsMinusOne}), rho^2 = ${test3.weylVectorE10NormSq} (timelike=${test3.weylVectorE10IsTimelike}, matches 620-1860=${test3.weylVectorE10MatchesE8StrangeFormula})`,
  )
  console.log(
    `  E_10 simplex vertices: ${test3.e10FiniteVertexCount} finite + ${test3.e10IdealCuspCount} ideal cusp (E_9) -> finite covolume=${test3.e10HasFiniteCovolume}; E_6^{++}: ${test3.e6PlusPlusFiniteVertexCount} finite + ${test3.e6PlusPlusIdealCuspCount} cusp -> finite covolume=${test3.e6PlusPlusHasFiniteCovolume}`,
  )
  console.log(
    `    Vertex norms (k=0..9): [${test3.e10SimplexVertices.map((v) => `${v.droppedNodeIndex}:${v.vertexNormSq}`).join(', ')}]`,
  )
  console.log(
    `  Golay G_24: ${test3.golayCodewordCount} codewords, weights=${JSON.stringify(test3.golayWeightDistribution)}, doublyEvenSelfDual=${test3.golayDoublyEvenAndSelfDual}`,
  )
  console.log(
    `  Leech Lambda_24: det=${test3.leechGramDet}, evenDiag=${test3.leechGramAllDiagonalEven}, posDef24=${test3.leechGramPositiveDefinite24} (minEig=${test3.leechMinEigenvalue.toFixed(6)}), N_2=0 proven=${test3.leechZeroNorm2RootsProven}, N_4=${test3.leechTotalMinimalNorm4Count} (${test3.leechShape1Count1104}+${test3.leechShape2OctadCount97152}+${test3.leechShape3OddCount98304}), all759OctadsInBasis=${test3.leechAll759OctadVectorsInBasisLattice}, samplesInBasis=${test3.leechShape1And3SamplesInBasisLattice}`,
  )
  console.log(
    `  II_{25,1} = Lambda_24 (+) U: det=${test3.ii251LeechPlusUDet}, sig=(${test3.ii251LeechPlusUSignature.join(',')}), Conway null rho^2=0 (${test3.conwayWeylVectorNormSqZero}), Leech roots r^2=2 & <rho,r>=-1 (${test3.conwayLeechRootsAllNorm2AndPairingMinus1}), <r_l,r_m>=2-||l-m||^2/2 (${test3.conwayLeechPairwiseAngleFormulaExact}), dist(4,6,8)->(${test3.conwaySampledInnerProductsAtDist468.join(',')})`,
  )
  console.log(
    `  E_8 shells (n=0..3): [${test3.e8EnumeratedShellCounts0To3.join(', ')}] == E_4 (${test3.e8ShellCountsMatchE4Exact})`,
  )
  console.log(
    `  D_4 triality gluing E_4 = Theta_{D4}^2 + 3 Theta_{D4,s}^2 exact through q^8: ${test3.e4EqualsThetaD4SqPlus3ThetaD4SSqThroughQ8}`,
  )
  console.log(`    Theta_{D4} (q^0..q^8)   = [${test3.d4ThetaCoeffs0To8.join(', ')}]`)
  console.log(
    `    Theta_{D4,s} (q^{1/2}..) = [${test3.d4SpinorCosetThetaCoeffsHalfTo15Half.join(', ')}]`,
  )
  console.log(`  Delta = eta^24 (q^0..q^7) = [${test3.deltaEta24First8.join(', ')}]`)
  console.log(
    `  Theta_{Lambda_24}         = [${test3.thetaLeechFromE4CubeMinus720DeltaFirst6.join(', ')}]`,
  )
  console.log(`  j - 744 (q^{-1}..q^4)     = [${test3.jMinus744First6.join(', ')}]`)
  console.log(
    `  Borcherds denominator identity p^{-1} prod (1 - p^m q^n)^{c(mn)} = j(p) - j(q) exact through p^4 q^4: ${test3.borcherdsDenominatorIdentityVerifiedUpToP4Q4} (errors=${test3.borcherdsMixedCrossTermErrorsCount})`,
  )

  const elapsedMs = performance.now() - startedMs
  console.log(`\nALL THREE TESTS PASSED EVERY FAIL-CLOSED INVARIANT IN ${elapsedMs.toFixed(1)} ms.`)
}

main()
