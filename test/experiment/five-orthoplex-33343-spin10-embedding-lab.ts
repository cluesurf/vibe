// =================================================================================================
// EXECUTABLE RUNNER: FIVE-ORTHOPLEX {3, 3, 3, 4, 3} -> SPIN(10) & [3, 4, 3, 4] EMBEDDING LAB
// =================================================================================================
//
// Run directly with zero external dependencies:
//   node --experimental-strip-types test/experiment/five-orthoplex-33343-spin10-embedding-lab.ts
// =================================================================================================

import {
  EMPIRICAL_SCALE_ANCHORS,
  runFiveOrthoplexSpin10EmbeddingLab,
} from '../../code/physics/five-orthoplex-33343-spin10-embedding-lab.ts'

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

function formatPoly(coeffs: readonly bigint[]): string {
  const terms: string[] = []
  for (let i = 0; i < coeffs.length; i++) {
    const c = coeffs[i]!
    if (c === 0n) continue
    const abs = c < 0n ? -c : c
    const sign = c < 0n ? ' - ' : terms.length > 0 ? ' + ' : ''
    if (i === 0) terms.push(`${c < 0n ? '-' : ''}${abs}`)
    else if (i === 1) terms.push(`${sign}${abs === 1n ? '' : abs}t`)
    else terms.push(`${sign}${abs === 1n ? '' : abs}t^${i}`)
  }
  return terms.length > 0 ? terms.join('') : '0'
}

function main(): void {
  const startedMs = performance.now()
  const report = runFiveOrthoplexSpin10EmbeddingLab()
  const {
    investigation1,
    investigation2,
    investigation3,
    investigation4,
    investigation5,
    investigation6,
    investigation7,
  } = report

  // ===============================================================================================
  // FAIL-CLOSED MATHEMATICAL INVARIANT ASSERTIONS (ALL 7 INVESTIGATIONS)
  // ===============================================================================================

  // Investigation 1: Exact GL(6, Z) integral representation of [3, 3, 3, 4, 3]
  assertInvariant(
    investigation1.determinantGv === -4n && Math.abs(investigation1.determinant2B + 1) < 1e-12,
    `Expected det(G_v) = -4 and det(2B) = -1, got det(G_v)=${investigation1.determinantGv}`,
  )
  assertInvariant(
    investigation1.signaturePositiveCount === 5 && investigation1.signatureNegativeCount === 1,
    `Expected signature (5, 1), got (${investigation1.signaturePositiveCount}, ${investigation1.signatureNegativeCount})`,
  )
  assertInvariant(
    investigation1.allGeneratorsInvolutory &&
      investigation1.allGeneratorsDetMinusOne &&
      investigation1.allGeneratorsPreserveGv &&
      investigation1.allCoxeterBraidOrdersExact,
    'Simple reflections s_0..s_5 failed GL(6, Z) / G_v / Coxeter braid relations',
  )
  assertInvariant(
    investigation1.baseCellCenterNormSq === -4n && investigation1.baseCellStabilizerOrder === 3840,
    `Expected c_0^T G c_0 = -4 and |W(B_5)| = 3840, got norm=${investigation1.baseCellCenterNormSq}, order=${investigation1.baseCellStabilizerOrder}`,
  )
  assertInvariant(
    investigation1.idealCuspNormSq === 0n &&
      investigation1.idealCuspFixedByAffineF4 &&
      investigation1.baseCellToCuspPairing === -2n,
    'Ideal cusp v_cusp failed null / affine F~_4 stabilizer / future-cone check',
  )
  assertInvariant(
    investigation1.baseFacetNormalNormSq === 4n &&
      investigation1.baseCellFacetCount === 32 &&
      investigation1.all32NeighborsMatchC0PlusN &&
      investigation1.all32NeighborsNormSqMinus4 &&
      investigation1.all32NeighborsPairingMinus6,
    `32-facet orbit check failed: count=${investigation1.baseCellFacetCount}`,
  )
  assertInvariant(
    Math.abs(investigation1.coshCellDistanceExact - 1.5) < 1e-15 &&
      investigation1.phiSquaredDiscrepancy < 1e-14,
    `Expected cosh(d_cell) = 3/2 and e^{d_cell} = phi^2, diff=${investigation1.phiSquaredDiscrepancy}`,
  )
  assertInvariant(
    investigation1.horizontalFacetCount === 16 &&
      investigation1.deeperFacetCount === 16 &&
      Math.abs(investigation1.horosphereHeightRatioExact - 2) < 1e-15,
    `Expected 16 horizontal + 16 deeper facets with height ratio 2, got ${investigation1.horizontalFacetCount}/${investigation1.deeperFacetCount}/${investigation1.horosphereHeightRatioExact}`,
  )

  // Investigation 2: Decisive test — exact index-1 [3, 4, 3, 4] embedding on v_0^perp
  assertInvariant(
    investigation2.fifthRootMatchesWordConjugate &&
      investigation2.all5GeneratorsFixV0 &&
      investigation2.gramMatrixMatches3434Exactly &&
      investigation2.all10BraidRelations3434Exact,
    'Embedded [3, 4, 3, 4] generators failed exact conjugation, v_0-orthogonality, Gram, or braid checks',
  )
  assertInvariant(
    investigation2.embedded24CellCenterNormSq === -2n &&
      investigation2.embedded24CellStabilizerF4Order === 1152 &&
      investigation2.embedded24CellFacetCount === 24 &&
      investigation2.all24AdjacentCentersPairingMinus6,
    'Embedded 24-cell center c_24 failed F_4 stabilizer (1,152) or 24-facet pairing (-6) check',
  )
  assertInvariant(
    investigation2.embeddedCuspNullAndOrthogonalToV0 && investigation2.embeddedCuspEqualsS1S0Vcusp,
    'Embedded [3, 4, 3, 4] ideal cusp failed null / v_0^perp / s_1 s_0(v_cusp) check',
  )
  assertInvariant(
    investigation2.allShortOrthogonalRootsEvenR1 &&
      investigation2.allLongOrthogonalRootsDiv4R1 &&
      Math.abs(investigation2.minShortSinhDistFromC24 - 1) < 1e-14 &&
      investigation2.minLongSinhDistFromC24 >= Math.SQRT2 - 1e-14 &&
      investigation2.rootsCuttingDelta4InteriorCount === 0 &&
      investigation2.bfsStabilizerElementsOutside3434Count === 0,
    `Maximality / index-1 proof for W_perp(v_0) = [3,4,3,4] failed (cuts=${investigation2.rootsCuttingDelta4InteriorCount}, outside=${investigation2.bfsStabilizerElementsOutside3434Count})`,
  )

  // Investigation 3: Exact Spin(10) & Cl(10) on 32 facets of ONE 5-orthoplex cell
  assertInvariant(
    investigation3.vertexCount10v === 10 &&
      investigation3.edgeRootCountD5 === 40 &&
      investigation3.d5PositiveRootCount === 20 &&
      investigation3.d5CartanDeterminant === 4n &&
      investigation3.so10Dimension === 45 &&
      investigation3.facetCount32 === 32 &&
      investigation3.ridgeCountQ5Edges === 80 &&
      investigation3.q5RegularDegree === 5 &&
      investigation3.q5StrictlyBipartiteBetween16LAnd16R,
    '5-orthoplex geometric correspondence to Spin(10) failed',
  )
  assertInvariant(
    investigation3.equivariantBijectionExact &&
      investigation3.all1024GramInnerProductsMatchSignFormula &&
      investigation3.wb5Order === 3840 &&
      investigation3.wd5Order === 1920 &&
      investigation3.wd5Preserves16LAnd16RDisjoint &&
      investigation3.oddWB5Swaps16LAnd16R,
    'W(B_5) / W(D_5) chirality or equivariant bijection failed',
  )
  assertInvariant(
    investigation3.cliffordHermiticityError < 1e-15 &&
      investigation3.cliffordAnticommutatorError < 1e-15 &&
      investigation3.chiralityDiagonalExactError < 1e-15 &&
      investigation3.chiralityEvenPlusOneCount === 16 &&
      investigation3.chiralityOddMinusOneCount === 16,
    'Cl(10) Clifford anticommutation or chirality check failed',
  )
  assertInvariant(
    investigation3.so10BivectorCommutatorError < 1e-14 &&
      investigation3.so10ChiralityCommutatorError < 1e-14 &&
      investigation3.su3LieBracketError < 1e-14 &&
      investigation3.su2LLieBracketError < 1e-14 &&
      investigation3.smMutualCommutatorError < 1e-14 &&
      investigation3.smChiralityCommutatorError < 1e-14,
    'so(10) or SU(3)_C x SU(2)_L x U(1)_Y Lie algebra bracket check failed',
  )
  assertInvariant(
    Math.abs(investigation3.traceY) < 1e-14 &&
      Math.abs(investigation3.traceYCubed) < 1e-14 &&
      Math.abs(investigation3.traceT3LSqY) < 1e-14 &&
      Math.abs(investigation3.traceT3CSqY) < 1e-14 &&
      Math.abs(investigation3.traceT8CSqY) < 1e-14 &&
      investigation3.sin2ThetaWError < 1e-15,
    `SM anomaly cancellation or sin^2(theta_W)=3/8 failed (err=${investigation3.sin2ThetaWError})`,
  )
  assertInvariant(
    investigation3.even16LParticles.length === 16,
    'Expected exactly 16 states in 16_L',
  )

  // Investigation 4: M_96 = 3 x 32 audit
  assertInvariant(
    investigation4.intraCell16L8sCount === 8 &&
      investigation4.intraCell16L8cCount === 8 &&
      investigation4.intraCell16R8cCount === 8 &&
      investigation4.intraCell16R8sCount === 8 &&
      !investigation4.intraCellCreatesThreeGenerations,
    'Intra-cell Spin(8) x U(1) branching check failed',
  )
  assertInvariant(
    investigation4.globalS3HomomorphismSatisfiesAll15CoxeterRelations &&
      investigation4.phiOfWB5FixesColorZero &&
      investigation4.phiOfWD5IsTrivial &&
      investigation4.phiOfEmbedded3434SurjectsOntoS3,
    'Global canonical S_3 homomorphism phi : Gamma_{33343} ->> S_3 failed',
  )
  assertInvariant(
    investigation4.bfsColoringConflictsCount === 0 &&
      investigation4.bfsImproperAdjacentPairsCount === 0 &&
      investigation4.baseCell16LAllGoToColor1 &&
      investigation4.baseCell16RAllGoToColor2 &&
      investigation4.edgeFigureCellsCount === 24 &&
      investigation4.edgeFigureColorPartition[0] === 8 &&
      investigation4.edgeFigureColorPartition[1] === 8 &&
      investigation4.edgeFigureColorPartition[2] === 8 &&
      investigation4.ridgeClusterFacetStatesCount === 96,
    `Global 3-coloring or 8+8+8 edge-figure partition failed`,
  )

  // Investigation 5: Steinberg exact Poincare series & dual cell-shell BFS
  assertInvariant(
    investigation5.affineF4BottMatchesSteinberg &&
      investigation5.affineC3BottMatchesSteinberg &&
      investigation5.poincare33343SeriesMatchesBfsExact &&
      investigation5.poincare3434SeriesMatchesBfsExact,
    'Steinberg Poincare series failed Bott or exact matrix BFS cross-check',
  )
  assertInvariant(
    investigation5.dualCellShellCounts33343[0] === 1 &&
      investigation5.dualCellShellCounts33343[1] === 32 &&
      investigation5.dualCellShellCounts33343[2] === 592 &&
      investigation5.dualCellShellCounts33343[3] === 8552 &&
      investigation5.dualCellShellCounts33343[4] === 115072 &&
      investigation5.coxeterGrowthRate33343 > 1 &&
      investigation5.coxeterGrowthRate3434 > 1,
    'Dual cell shell or Coxeter growth rate check failed',
  )

  // Investigation 6: 32-port reversible walk U_{33343} and reduction to U_0
  assertInvariant(
    investigation6.mod2CellCount === 48 &&
      investigation6.mod2FacetCount === 768 &&
      investigation6.mod2OrientedEdgeCount === 1536 &&
      investigation6.mod2AllCellsDegree32 &&
      investigation6.mod2AllFacetsDegree2 &&
      investigation6.mod2All32NeighborsDistinct &&
      investigation6.mod2PreservesGlobal3Coloring &&
      investigation6.mod2ColorHistogram[0] === 16 &&
      investigation6.mod2ColorHistogram[1] === 16 &&
      investigation6.mod2ColorHistogram[2] === 16,
    'Mod-2 congruence frame quotient (C_2 u F_2, E_2) failed degree (32, 2) or 16+16+16 3-coloring checks',
  )
  assertInvariant(
    investigation6.mod3VectorOrbitCount === 234 &&
      investigation6.mod3FrameCosetCellCount === 6318 &&
      investigation6.mod3FrameToVectorFiberIndex === 27 &&
      !investigation6.mod3PreservesGlobal3Coloring,
    `Mod-3 O(5, F_3)/W(B_5) fiber audit mismatch: vec=${investigation6.mod3VectorOrbitCount}, frame=${investigation6.mod3FrameCosetCellCount}`,
  )
  for (let i = 0; i < 3; i++) {
    const row = investigation6.walkAudits[i]!
    assertInvariant(
      row.unitarityError < 1e-13 &&
        row.twentyStepReversibilityError < 1e-12 &&
        row.twentyStepNormDrift < 1e-12 &&
        row.maxGeneratorCovarianceError < 1e-13,
      `Walk audit '${row.coinName}' failed unitarity/reversibility/covariance`,
    )
  }
  const chiralRow = investigation6.walkAudits[3]!
  assertInvariant(
    chiralRow.unitarityError < 1e-13 &&
      chiralRow.twentyStepReversibilityError < 1e-12 &&
      chiralRow.twentyStepNormDrift < 1e-12 &&
      investigation6.chiralWalkEvenSubgroupMaxCovError < 1e-13 &&
      investigation6.chiralWalkS4S5RotationCovError < 1e-13 &&
      investigation6.chiralWalkOddParityConjugationError < 1e-13,
    'Chiral W(D_5) Dirac walk failed unitarity, Gamma^+ covariance, or odd-reflection parity conjugation',
  )
  assertInvariant(
    investigation6.embeddedV0Perp24CellCountMod3 === 90 &&
      investigation6.embeddedV0PerpFacetCountMod3 === 1080 &&
      investigation6.embeddedV0PerpOrientedEdgeCountMod3 === 2160 &&
      investigation6.embeddedV0PerpAllDegree24And2 &&
      investigation6.embeddedU0UnitarityError < 1e-13 &&
      investigation6.embeddedU0TwentyStepReversibilityError < 1e-12 &&
      investigation6.embeddedU0Max3434CovarianceError < 1e-13,
    'Embedded v_0^perp [3, 4, 3, 4] U_0 reduction check failed',
  )
  assertInvariant(
    investigation6.baseCellInPlaneV0FacetCount === 16 &&
      investigation6.baseCellTransverseV0FacetCount === 16 &&
      Math.abs(investigation6.groverInPlaneToBulkLeakageFraction - 1.0) < 1e-14,
    `Base cell v_0^perp in-plane/transverse facet split check failed (in=${investigation6.baseCellInPlaneV0FacetCount}, out=${investigation6.baseCellTransverseV0FacetCount}, leak=${investigation6.groverInPlaneToBulkLeakageFraction})`,
  )

  // Investigation 7: Lorentzian signature & polar dS_5 / dS_4 causal sets
  assertInvariant(
    investigation7.w5AllNormSqFour &&
      investigation7.w5AllPairingsEvenInteger &&
      investigation7.w5HasHalfIntegerSpacelikeAngles &&
      Math.abs(investigation7.w5MinPositiveTimelikeK - 1.5) < 1e-15 &&
      Math.abs(investigation7.w5FirstTwoStepTimelikeThresholdK - 3.5) < 1e-15 &&
      investigation7.w5ExactTwoStepChainWitnessVerified &&
      investigation7.w5TransitivityViolations === 0,
    'Polar dS_5 causal set W_5 failed invariant checks',
  )
  assertInvariant(
    investigation7.w4SliceAllOrthogonalToV0 &&
      investigation7.w4SliceAllNormSqTwo &&
      investigation7.w4SliceAllPairingsEvenInteger &&
      investigation7.w4SliceIntermediateSpacelikeCount === 0 &&
      Math.abs(investigation7.w4SliceMinPositiveTimelikeK - 2) < 1e-15 &&
      Math.abs(investigation7.w4SliceFirstTwoStepTimelikeThresholdK - 7) < 1e-15 &&
      investigation7.w4SliceTransitivityViolations === 0,
    'Induced 3+1D dS_4 causal slice W_4 failed isometric recovery checks',
  )
  assertInvariant(
    investigation7.horosphereIsStrictlyEuclidean4D &&
      investigation7.d4ReflectionHyperplaneSliceNeighborsD3 === 12,
    'Euclidean D_4 horosphere / OS D_3 slice check failed',
  )

  // ===============================================================================================
  // STRUCTURED REPORT OUTPUT
  // ===============================================================================================

  console.log('=================================================================================================')
  console.log('FIVE-ORTHOPLEX {3, 3, 3, 4, 3} -> SPIN(10) & [3, 4, 3, 4] EMBEDDING LABORATORY')
  console.log('=================================================================================================')

  console.log('\n[INVESTIGATION 1] EXACT GL(6, Z) INTEGRAL REPRESENTATION OF [3, 3, 3, 4, 3]')
  console.log(
    `  Rescaling D = diag(1, 1, 1, 1, sqrt(2), sqrt(2))  |  det(G_v) = ${investigation1.determinantGv}  |  det(2B) = ${investigation1.determinant2B}`,
  )
  console.log(
    `  Eigenvalues(G_v) = [${investigation1.eigenvaluesGv.map((e) => e.toFixed(6)).join(', ')}]  -> signature (${investigation1.signaturePositiveCount}, ${investigation1.signatureNegativeCount})`,
  )
  console.log(
    `  s_0..s_5 exact GL(6,Z): inv=${investigation1.allGeneratorsInvolutory}, det=-1=${investigation1.allGeneratorsDetMinusOne}, G_v=${investigation1.allGeneratorsPreserveGv}, all15Braids=${investigation1.allCoxeterBraidOrdersExact}`,
  )
  console.log(
    `  c_0 = (2,4,6,8,5,2): c_0^T G_v c_0 = ${investigation1.baseCellCenterNormSq}, |<s_0..s_4>| = ${investigation1.baseCellStabilizerOrder} = |W(B_5)|`,
  )
  console.log(
    `  v_cusp = (0,1,2,3,2,1): v^T G_v v = ${investigation1.idealCuspNormSq}, fixedByF~_4=${investigation1.idealCuspFixedByAffineF4}, c_0^T G_v v = ${investigation1.baseCellToCuspPairing}`,
  )
  console.log(
    `  32 facets H.n_0: count=${investigation1.baseCellFacetCount}, n^T G n=${investigation1.baseFacetNormalNormSq}, c_k=c_0+n_k=${investigation1.all32NeighborsMatchC0PlusN}, c_0^T G c_k=-6=${investigation1.all32NeighborsPairingMinus6}`,
  )
  console.log(
    `  Exact adjacent-cell distance: cosh(d_cell) = ${investigation1.coshCellDistanceExact}, d_cell = ${investigation1.cellDistanceHyperbolic.toFixed(12)}, e^{d_cell} = ${investigation1.expCellDistancePhiSquared.toFixed(12)} = phi^2 (diff=${investigation1.phiSquaredDiscrepancy.toExponential(2)})`,
  )
  console.log(
    `  Horosphere split at v_cusp: ${investigation1.horizontalFacetCount} horizontal (x_0=2) + ${investigation1.deeperFacetCount} deeper (x_0=4, exact height ratio h_1/h_0 = ${investigation1.horosphereHeightRatioExact})`,
  )
  console.log(`  Facet Gram histogram n_0^T G_v n_k: ${JSON.stringify(investigation1.facetGramHistogram)}`)

  console.log('\n[INVESTIGATION 2] DECISIVE TEST — DOES [3, 4, 3, 4] EMBED GLOBALLY IN [3, 3, 3, 4, 3]?')
  console.log(
    `  VERDICT: YES — EXACT INDEX-1 EQUALITY W_perp(v_0) = Stab_Gamma(v_0) = [3, 4, 3, 4] on H^4 = v_0^perp intersect H^5`,
  )
  console.log(
    `  Root pool sampled: ${investigation2.rootPoolTotal} (${investigation2.rootPoolShortCount} short norm^2=2, ${investigation2.rootPoolLongCount} long norm^2=4)`,
  )
  console.log(
    `  5 generators (t_0..t_4) = (s_2, s_3, s_4, s_5, R_{r_*}) with r_* = (1,2,2,2,1,0) = (s_1 s_0 s_2 s_3 s_4 s_3 s_2)(v_1): wordMatch=${investigation2.fifthRootMatchesWordConjugate}`,
  )
  console.log(
    `  All fix v_0=${investigation2.all5GeneratorsFixV0}, exact G_[3,4,3,4]=${investigation2.gramMatrixMatches3434Exactly}, all10Braids=${investigation2.all10BraidRelations3434Exact}`,
  )
  console.log(
    `  Embedded 24-cell center c_24 = (1,2,4,6,4,2) [edge midpoint of {3,3,3,4,3}]: norm^2=${investigation2.embedded24CellCenterNormSq}, |F_4|=${investigation2.embedded24CellStabilizerF4Order}, facets=${investigation2.embedded24CellFacetCount}, allAdjPair(-6)=${investigation2.all24AdjacentCentersPairingMinus6}`,
  )
  console.log(
    `  Embedded cusp u_cusp = (1,2,2,3,2,1) = s_1 s_0(v_cusp): valid=${investigation2.embeddedCuspNullAndOrthogonalToV0}, equalsS1S0=${investigation2.embeddedCuspEqualsS1S0Vcusp}`,
  )
  console.log(
    `  Maximality audit on ${investigation2.v0SliceAudit.orthogonalPoolCount} roots in Phi_pool intersect v_0^perp (${investigation2.v0SliceAudit.orthogonalShortCount} short, ${investigation2.v0SliceAudit.orthogonalLongCount} long):`,
  )
  console.log(
    `    2|r_1 (short)=${investigation2.allShortOrthogonalRootsEvenR1} [min sinh(d)=${investigation2.minShortSinhDistFromC24.toFixed(6)}], 4|r_1 (long)=${investigation2.allLongOrthogonalRootsDiv4R1} [min sinh(d)=${investigation2.minLongSinhDistFromC24.toFixed(6)} > 1]`,
  )
  console.log(
    `    Roots cutting Delta_4 interior = ${investigation2.rootsCuttingDelta4InteriorCount}, BFS Stab(v_0) elements outside [3,4,3,4] = ${investigation2.bfsStabilizerElementsOutside3434Count}`,
  )
  console.log(
    `  Long-root facet slice v_5^perp (${investigation2.v5SliceAudit.orthogonalPoolCount} orth roots: ${investigation2.v5SliceAudit.orthogonalShortCount} short, ${investigation2.v5SliceAudit.orthogonalLongCount} long): ${investigation2.v5SliceAudit.identifiedCoxeterDiagram}`,
  )
  console.log(
    `    v_5^perp Vinberg simple roots (${investigation2.v5SliceAudit.vinbergSimpleRoots.length}): ${investigation2.v5SliceAudit.vinbergSimpleRoots.map((r) => `(${r.join(',')})`).join(', ')}`,
  )
  console.log(
    `    v_5^perp Vinberg Coxeter orders: ${investigation2.v5SliceAudit.vinbergCoxeterOrders.map((row) => `[${row.join(',')}]`).join(' ')}`,
  )

  console.log('\n[INVESTIGATION 3] EXACT SPIN(10) & CL(10) ON THE 32 FACETS OF ONE 5-ORTHOPLEX CELL')
  console.log(
    `  Geometry <-> Spin(10): ${investigation3.vertexCount10v} vertices (10_v), ${investigation3.edgeRootCountD5} edges (D_5 roots, det C=${investigation3.d5CartanDeterminant}, dim so(10)=${investigation3.so10Dimension}), ${investigation3.facetCount32} facets (16_L+16_R), ${investigation3.ridgeCountQ5Edges} ridges (Q_5 deg=${investigation3.q5RegularDegree}, bipartite=${investigation3.q5StrictlyBipartiteBetween16LAnd16R})`,
  )
  console.log(
    `  Equivariant bijection exact=${investigation3.equivariantBijectionExact}, all 1,024 Gram=eps.eps-1=${investigation3.all1024GramInnerProductsMatchSignFormula}`,
  )
  console.log(
    `  Chirality: |W(B_5)|=${investigation3.wb5Order}, |W(D_5)|=${investigation3.wd5Order}, W(D_5) disjoint 16+16=${investigation3.wd5Preserves16LAnd16RDisjoint}, odd W(B_5) swaps 16_L<->16_R=${investigation3.oddWB5Swaps16LAnd16R}`,
  )
  console.log(
    `  Cl(10) on C^32: hermErr=${investigation3.cliffordHermiticityError.toExponential(2)}, anticommErr=${investigation3.cliffordAnticommutatorError.toExponential(2)}, chiDiagErr=${investigation3.chiralityDiagonalExactError.toExponential(2)} (+1:${investigation3.chiralityEvenPlusOneCount}, -1:${investigation3.chiralityOddMinusOneCount})`,
  )
  console.log(
    `  Lie brackets: so(10)=${investigation3.so10BivectorCommutatorError.toExponential(2)}, SU(3)_C=${investigation3.su3LieBracketError.toExponential(2)}, SU(2)_L=${investigation3.su2LLieBracketError.toExponential(2)}, mutual=${investigation3.smMutualCommutatorError.toExponential(2)}, [G_SM,Gamma_chi]=${investigation3.smChiralityCommutatorError.toExponential(2)}`,
  )
  console.log(
    `  Anomalies on 16_L: Tr(Y)=${investigation3.traceY.toExponential(2)}, Tr(Y^3)=${investigation3.traceYCubed.toExponential(2)}, Tr(T3L^2 Y)=${investigation3.traceT3LSqY.toExponential(2)}, Tr(T3C^2 Y)=${investigation3.traceT3CSqY.toExponential(2)}, Tr(T8C^2 Y)=${investigation3.traceT8CSqY.toExponential(2)}`,
  )
  console.log(
    `  Weinberg angle on ONE 5-orthoplex cell: Tr(T3L^2)=${investigation3.traceT3LSq.toFixed(6)}, Tr(Q^2)=${investigation3.traceQSq.toFixed(6)}, sin^2(theta_W)=${investigation3.sin2ThetaW.toFixed(12)} = 3/8 (err=${investigation3.sin2ThetaWError.toExponential(2)})`,
  )

  console.log('\n[INVESTIGATION 4] M_96 = 3 x 32 AUDIT — SPIN(8) TRIALITY vs GLOBAL S_3 3-COLORING')
  console.log(
    `  Intra-cell Spin(8) x U(1): 16_L = 8_s(${investigation4.intraCell16L8sCount}) + 8_c(${investigation4.intraCell16L8cCount}), 16_R = 8_c(${investigation4.intraCell16R8cCount}) + 8_s(${investigation4.intraCell16R8sCount}) -> creates 3 generations inside 1 cell? ${investigation4.intraCellCreatesThreeGenerations}`,
  )
  console.log(
    `  Global canonical phi : Gamma_{33343} ->> S_3: all15Relations=${investigation4.globalS3HomomorphismSatisfiesAll15CoxeterRelations}, phi(W(B_5)) fixes 0=${investigation4.phiOfWB5FixesColorZero}, phi(W(D_5))=id=${investigation4.phiOfWD5IsTrivial}, phi([3,4,3,4])=S_3=${investigation4.phiOfEmbedded3434SurjectsOntoS3}`,
  )
  console.log(
    `  Global BFS proper 3-coloring (${investigation4.bfsCellsColoredCount} cells): conflicts=${investigation4.bfsColoringConflictsCount}, improperPairs=${investigation4.bfsImproperAdjacentPairsCount}, histogram=[${investigation4.colorHistogram.join(', ')}]`,
  )
  console.log(
    `  Chirality-color lock on c_0: 16_L -> Color 1 (${investigation4.baseCell16LAllGoToColor1}), 16_R -> Color 2 (${investigation4.baseCell16RAllGoToColor2})`,
  )
  console.log(
    `  Edge-figure 24-cell cells=${investigation4.edgeFigureCellsCount} -> exact triality partition [${investigation4.edgeFigureColorPartition.join(' + ')}] = 8 + 8 + 8; horosphere sample (${investigation4.horosphereCellsSampled}) = [${investigation4.horosphereColorPartition.join(', ')}]; ridge 3-cell cluster = ${investigation4.ridgeClusterFacetStatesCount} facet states`,
  )

  console.log('\n[INVESTIGATION 5] CANONICAL DISCRETE RADIAL SCALING (STEINBERG POINCARE + DUAL CELL BFS)')
  console.log(
    `  Bott=Steinberg exact: F~_4=${investigation5.affineF4BottMatchesSteinberg}, C~_3=${investigation5.affineC3BottMatchesSteinberg}`,
  )
  console.log(`  W_{[3,3,3,4,3]}(t) = (${formatPoly(investigation5.poincare33343Numerator)}) / (${formatPoly(investigation5.poincare33343Denominator)})`)
  console.log(
    `    Series (0..9): [${investigation5.poincare33343SeriesFirst10.join(', ')}]  |  BFS (0..5): [${investigation5.poincare33343BfsWordCountsFirst6.join(', ')}]  |  match=${investigation5.poincare33343SeriesMatchesBfsExact}`,
  )
  console.log(
    `    Smallest pole t_0 = ${investigation5.poincare33343SmallestPoleT0.toFixed(12)}  ->  exact Coxeter growth rate mu_Cox([3,3,3,4,3]) = ${investigation5.coxeterGrowthRate33343.toFixed(12)}`,
  )
  console.log(`  W_{[3,4,3,4]}(t) = (${formatPoly(investigation5.poincare3434Numerator)}) / (${formatPoly(investigation5.poincare3434Denominator)})`)
  console.log(
    `    Series (0..9): [${investigation5.poincare3434SeriesFirst10.join(', ')}]  |  BFS (0..5): [${investigation5.poincare3434BfsWordCountsFirst6.join(', ')}]  |  match=${investigation5.poincare3434SeriesMatchesBfsExact}`,
  )
  console.log(
    `    Smallest pole t_0 = ${investigation5.poincare3434SmallestPoleT0.toFixed(12)}  ->  exact Coxeter growth rate mu_Cox([3,4,3,4])   = ${investigation5.coxeterGrowthRate3434.toFixed(12)}`,
  )
  console.log(
    `  Dual 32-regular cell shells C_0..C_4: [${investigation5.dualCellShellCounts33343.join(', ')}], ratios=[${investigation5.dualCellShellRatios33343.map((r) => r.toFixed(4)).join(', ')}]`,
  )
  console.log(
    `  Unfitted hierarchy confrontation (Lambda_UV/M_GUT=${EMPIRICAL_SCALE_ANCHORS.uvToGutRatio}, Lambda_UV/M_PS=${EMPIRICAL_SCALE_ANCHORS.uvToPatiSalamRatio.toExponential(3)}, L_dS0/l_Pl=${EMPIRICAL_SCALE_ANCHORS.lateDeSitterToPlanckRatio.toExponential(3)}):`,
  )
  console.log(
    `  ${padRight('Scaling Law', 56)} | ${padLeft('Step', 8)} | ${padLeft('D_GUT', 7)} | ${padLeft('Int', 3)} | ${padLeft('G_N mis', 8)} | ${padLeft('D_PS', 7)} | ${padLeft('D_dS0', 7)}`,
  )
  for (const row of investigation5.confrontationRows) {
    console.log(
      `  ${padRight(row.name, 56)} | ${padLeft(row.stepFactor.toFixed(4), 8)} | ${padLeft(row.exactDepthGut.toFixed(2), 7)} | ${padLeft(String(row.nearestIntegerDepthGut), 3)} | ${padLeft(row.gnMismatchAtIntegerGut.toFixed(3) + 'x', 8)} | ${padLeft(row.exactDepthPatiSalam.toFixed(2), 7)} | ${padLeft(row.exactDepthDeSitter.toFixed(2), 7)}`,
    )
  }

  console.log('\n[INVESTIGATION 6] 32-PORT REVERSIBLE WALK U_{33343} & REDUCTION TO U_0 ON v_0^perp')
  console.log(
    `  Closed mod-2 frame quotient (C_2 u F_2, E_2): |C_2|=${investigation6.mod2CellCount} [${investigation6.mod2ColorHistogram.join('+')}], |F_2|=${investigation6.mod2FacetCount}, |E_2|=${investigation6.mod2OrientedEdgeCount}, deg(32,2)=${investigation6.mod2AllCellsDegree32 && investigation6.mod2AllFacetsDegree2}, 3-colorableMod2=${investigation6.mod2PreservesGlobal3Coloring}`,
  )
  console.log(
    `  Mod-3 congruence fiber contrast: |C_3^vec|=${investigation6.mod3VectorOrbitCount}, |Gamma_3/W(B_5)_3|=${investigation6.mod3FrameCosetCellCount} (${investigation6.mod3FrameToVectorFiberIndex}x = |O(5,F_3)/W(B_5)|), 3-colorableMod3=${investigation6.mod3PreservesGlobal3Coloring}`,
  )
  for (const row of investigation6.walkAudits) {
    console.log(
      `  ${padRight(row.coinName, 56)} | U†U-I=${row.unitarityError.toExponential(2)} | 20-rev=${row.twentyStepReversibilityError.toExponential(2)} | maxCov=${row.maxGeneratorCovarianceError.toExponential(2)}`,
    )
  }
  console.log(
    `    Chiral W(D_5) Gamma^+=phi^{-1}(A_3) symmetry: max(s_0..s_3)=${investigation6.chiralWalkEvenSubgroupMaxCovError.toExponential(2)}, s_4 s_5=${investigation6.chiralWalkS4S5RotationCovError.toExponential(2)}, parity P_{s_4,s_5}U(+m)P=U(-m)=${investigation6.chiralWalkOddParityConjugationError.toExponential(2)}`,
  )
  console.log(
    `  Embedded v_0^perp [3,4,3,4] mod-3 quotient: |C_24|=${investigation6.embeddedV0Perp24CellCountMod3}, |F_24|=${investigation6.embeddedV0PerpFacetCountMod3}, |E_24|=${investigation6.embeddedV0PerpOrientedEdgeCountMod3}, deg(24,2)=${investigation6.embeddedV0PerpAllDegree24And2}`,
  )
  console.log(
    `    Induced U_0: U†U-I=${investigation6.embeddedU0UnitarityError.toExponential(2)}, 20-rev=${investigation6.embeddedU0TwentyStepReversibilityError.toExponential(2)}, max [3,4,3,4] cov=${investigation6.embeddedU0Max3434CovarianceError.toExponential(2)}`,
  )
  console.log(
    `  Transverse leakage on c_0 in v_0^perp: ${investigation6.baseCellInPlaneV0FacetCount} in-plane + ${investigation6.baseCellTransverseV0FacetCount} transverse bulk facets -> unprojected Grover leakage = ${(investigation6.groverInPlaneToBulkLeakageFraction * 100).toFixed(2)}%`,
  )

  console.log('\n[INVESTIGATION 7] LORENTZIAN SIGNATURE & POLAR dS_5 / dS_4 CAUSAL SET AUDIT')
  console.log(
    `  Polar dS_5 orbit W_5 (${investigation7.w5SampledCount} normals): n^T G n=4 (${investigation7.w5AllNormSqFour}), <n1,n2> in (1/2)Z (${investigation7.w5AllPairingsEvenInteger}), half-int spacelike +-1/2 present=${investigation7.w5HasHalfIntegerSpacelikeAngles}`,
  )
  console.log(
    `    Timelike threshold k_min=${investigation7.w5MinPositiveTimelikeK}, tau_min=${investigation7.w5ProperTimeFloorLdS.toFixed(6)} L_dS, 2-step threshold k=${investigation7.w5FirstTwoStepTimelikeThresholdK} (exact chain witness=${investigation7.w5ExactTwoStepChainWitnessVerified}), transitivity=${investigation7.w5TransitivityTriplesChecked} triples (${investigation7.w5TransitivityViolations} violations)`,
  )
  for (const d of investigation7.w5CausalDiamonds) {
    const kLabel = d.kDenominator === 1 ? `${d.kNumerator}` : `${d.kNumerator}/${d.kDenominator}`
    console.log(
      `    dS_5 diamond k=${padRight(kLabel, 4)} (tau=${d.properTimeOverLdS.toFixed(4)} L_dS): strictInt=${d.strictlyTimelikeInteriorBfsCount}, lightBdry=${d.lightlikeBoundaryBfsCount}, R^4 perp posDef=${d.orthogonalComplementPositiveDefinite}`,
    )
  }
  console.log(
    `  Induced 3+1D dS_4 slice W_4 = W_perp(v_0).r_* (${investigation7.w4SliceSampledCount} normals): orthV0=${investigation7.w4SliceAllOrthogonalToV0}, normSq2=${investigation7.w4SliceAllNormSqTwo}, intPairings=${investigation7.w4SliceAllPairingsEvenInteger}, intermedSpacelike=${investigation7.w4SliceIntermediateSpacelikeCount}`,
  )
  console.log(
    `    Timelike threshold k_min=${investigation7.w4SliceMinPositiveTimelikeK}, tau_min=${investigation7.w4SliceProperTimeFloorLdS.toFixed(6)} L_dS, 2-step threshold k=${investigation7.w4SliceFirstTwoStepTimelikeThresholdK}, transitivity=${investigation7.w4SliceTransitivityTriplesChecked} triples (${investigation7.w4SliceTransitivityViolations} violations)`,
  )
  console.log(
    `  Horosphere D_4 metric eigenvalues = [${investigation7.horosphereD4GramEigenvalues.map((e) => e.toFixed(4)).join(', ')}] -> strictly Euclidean E^4=${investigation7.horosphereIsStrictlyEuclidean4D}; OS reflection hyperplane x_0=0 slice = D_3 FCC (${investigation7.d4ReflectionHyperplaneSliceNeighborsD3} neighbors)`,
  )

  const elapsedMs = performance.now() - startedMs
  console.log(`\nALL SEVEN INVESTIGATIONS PASSED FAIL-CLOSED INVARIANTS IN ${elapsedMs.toFixed(1)} ms.`)
}

main()
