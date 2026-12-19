// =================================================================================================
// EXECUTABLE LABORATORY RUNNER: CURVED 5D {3, 3, 3, 4, 3} BULK-GRAPH CHIRAL ORBIFOLD,
// W(F_4)/2T GENERATION SPLITTING, AND D_4 HOROSPHERE OSTERWALDER-SCHRADER REFLECTION POSITIVITY
// =================================================================================================
//
// Run directly with zero external dependencies:
//   node --experimental-strip-types test/experiment/curved-5d-bulk-orbifold-and-horosphere-os-lab.ts
// =================================================================================================

import { runCurved5DBulkOrbifoldAndHorosphereOSLab } from '../../code/physics/curved-5d-bulk-orbifold-and-horosphere-os-lab.ts'

function assertExact(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`FAIL: ${message}`)
  }
}

function padRight(text: string, width: number): string {
  return text.length >= width ? text : text + ' '.repeat(width - text.length)
}

function padLeft(text: string, width: number): string {
  return text.length >= width ? text : ' '.repeat(width - text.length) + text
}

function main(): void {
  const startedMs = performance.now()
  const result = runCurved5DBulkOrbifoldAndHorosphereOSLab()
  const elapsedSec = (performance.now() - startedMs) / 1000

  const t1 = result.test1Curved5DBulkOrbifold
  const g1 = t1.singleSeedGraph
  const g3 = t1.threeColorTriadGraph
  const t2 = result.test2FiniteGroupGenerationSplitting
  const t3 = result.test3D4HorosphereOS

  // ===============================================================================================
  // STRUCTURED REPORT OUTPUT (PRINTED BEFORE FAIL-CLOSED ASSERTIONS FOR TRANSPARENCY)
  // ===============================================================================================

  const wf4 = t2.gl6zWF4Audit
  const s3 = t2.s3Decomposition
  const twoT = t2.binaryTetrahedral2TAudit
  const twoO = t2.binaryOctahedral2OAudit
  const slice = t3.rootSlicingAudit
  const momOS = t3.momentumSpaceOSAudit
  const posOS = t3.positionSpaceOSAudit
  const disp = t3.dispersionIsotropyAudit
  const gauge = t3.gaugeTrianglePlaquetteOSAudit

  console.log('=================================================================================================')
  console.log('CURVED 5D {3,3,3,4,3} BULK-GRAPH CHIRAL ORBIFOLD, W(F_4)/2T SPLITTING, & D_4 HOROSPHERE OS LAB')
  console.log('=================================================================================================')
  console.log(`Elapsed: ${elapsedSec.toFixed(2)} s`)
  console.log('')

  console.log('--- TEST 1A: SINGLE-CELL CURVED 5D {3,3,3,4,3} BRANCHING BULK GRAPH (v_0^perp) ---')
  console.log(
    `det(G_v) = ${t1.determinantGv} | Cells = ${g1.totalCells} (brane=${g1.braneCells}, bulk=${g1.bulkCells}) | Edges = ${g1.undirectedEdgeCount}`,
  )
  console.log(`Shell counts N(r=0..3):          [${g1.shellCounts.join(', ')}]`)
  console.log(
    `Shell mean y(r=0..3):            [${g1.shellMeanHyperbolicDistances.map((v) => v.toFixed(4)).join(', ')}]`,
  )
  console.log(
    `Color histogram (0, 1, 2):       [${g1.colorHistogram.join(', ')}] (conflicts=${g1.coloringConflicts}, improper=${g1.improperAdjacentEdges})`,
  )
  console.log(`v_0 pairing histogram:           ${JSON.stringify(g1.v0PairingHistogram)}`)
  console.log(
    `Effective branching b = ${g1.effectiveShellBranchingRatio.toFixed(4)} | h_eff = ${g1.effectiveHyperbolicGrowthExponentH.toFixed(4)} | alpha_crit = (1/2) h_eff = ${g1.criticalAlphaHalfH.toFixed(4)}`,
  )
  console.log(
    `Orbifold dim (16-flavor) = ${g1.fullSpinorOrbifoldDim} | 16_L zero modes = ${g1.exactChiral16LZeroModeCount} | 16_R mirrors = ${g1.exactMirror16RZeroModeCount}`,
  )
  console.log('')
  console.log(
    `${padRight('Regime', 16)} ${padLeft('alpha', 7)} ${padLeft('P(r=0)', 9)} ${padLeft('P(r=1)', 9)} ${padLeft('P(r=2)', 9)} ${padLeft('P(r=3)', 9)} ${padLeft('sigma_min', 10)} ${padLeft('lanczosRes', 11)} ${padLeft('||Q psi||', 11)}`,
  )
  for (const row of g1.alphaSweep) {
    console.log(
      `${padRight(row.regime, 16)} ${padLeft(row.alpha.toFixed(2), 7)} ${padLeft(row.shellProbabilities[0]!.toFixed(5), 9)} ${padLeft(row.shellProbabilities[1]!.toFixed(5), 9)} ${padLeft(row.shellProbabilities[2]!.toFixed(5), 9)} ${padLeft(row.shellProbabilities[3]!.toFixed(5), 9)} ${padLeft(row.smallestMirrorSingularValueSigmaMin.toFixed(5), 10)} ${padLeft(row.smallestMirrorResidualNorm.toExponential(2), 11)} ${padLeft(row.zeroModeNormResidual.toExponential(2), 11)}`,
    )
  }
  console.log('')
  console.log('50-Beat Unitary Evolution on the Actual Branching 5D Graph:')
  console.log(
    `  Bare Grover (${g1.bareGroverControl.directedEdgeStateCount} arcs):  step0=${(100 * g1.bareGroverControl.braneRetentionStep0).toFixed(2)}%, step1=${(100 * g1.bareGroverControl.braneRetentionStep1).toFixed(2)}%, step10=${(100 * g1.bareGroverControl.braneRetentionStep10).toFixed(2)}%, step50=${(100 * g1.bareGroverControl.braneRetentionStep50).toFixed(2)}%, avg=${(100 * g1.bareGroverControl.averageBraneRetention1To50).toFixed(2)}% (unitErr=${g1.bareGroverControl.unitaritySampleResidual.toExponential(2)})`,
  )
  for (const walk of [g1.bareDiracWalkAlpha0, g1.subCriticalChiralWalk, g1.superCriticalChiralWalk]) {
    console.log(
      `  ${padRight(walk.label, 25)} bound: ${(100 * walk.bound16LBraneRetentionStep0).toFixed(2)}% -> ${(100 * walk.bound16LBraneRetentionStep50).toFixed(2)}% (drift=${walk.bound16LMaxDriftOver50Steps.toExponential(2)}) | raw16L avg=${(100 * walk.rawDelta16LAvgBraneRetention1To50).toFixed(2)}% (min=${(100 * walk.rawDelta16LMinBraneRetention1To50).toFixed(2)}%) | raw16R_s1 avg=${(100 * walk.rawDelta16RAvgFirstBulkRetention1To50).toFixed(2)}% | unitErr=${walk.unitarityMaxNormError.toExponential(2)} chiErr=${walk.chiralSymmetryMaxError.toExponential(2)}`,
    )
  }
  console.log('')

  console.log('--- TEST 1B: 3-COLORED BRANE TRIAD ON v_0^perp (3 x 16_L = 48 CHIRAL WEYL ZERO MODES) ---')
  console.log(
    `Cells = ${g3.totalCells} (brane=${g3.braneCells}, bulk=${g3.bulkCells}) | Shells = [${g3.shellCounts.join(', ')}] | Edges = ${g3.undirectedEdgeCount} | Colors = [${g3.colorHistogram.join(', ')}]`,
  )
  console.log(
    `Exact 16_L zero modes = ${g3.exactChiral16LZeroModeCount} | 16_R mirrors = ${g3.exactMirror16RZeroModeCount} | max ||Q psi|| = ${g3.zeroModeMaxResidual.toExponential(2)} | orthoErr = ${g3.zeroModeOrthonormalityError.toExponential(2)} | sigma_min = ${g3.mirrorSpectralGapSigmaMin.toFixed(5)} (res=${g3.mirrorGapLanczosResidual.toExponential(2)})`,
  )
  console.log(
    `Shell P(r=0..2) at alpha=${g3.superCriticalAlpha}: [${g3.shellProbabilities.map((v) => v.toFixed(5)).join(', ')}] | 50-beat bound retention = ${(100 * g3.fiftyBeatWalk.bound16LBraneRetentionStep50).toFixed(4)}% (drift=${g3.fiftyBeatWalk.bound16LMaxDriftOver50Steps.toExponential(2)})`,
  )
  console.log('')

  console.log('--- TEST 2: W(F_4) / 2O / 2T GENERATION SPLITTING ON {C_0, C_1, C_2} (8 + 8 + 8) ---')
  console.log(
    `GL(6,Z) W(F_4) order = ${wf4.wf4Order} (W(F_4)^+ = ${wf4.wf4RotationSubgroupOrder}) | 24-cell blocks = [${wf4.threeColor16CellSizes.join('+')}] (all exact 16-cells=${wf4.eachColorBlockIsExact16Cell})`,
  )
  console.log(
    `Induced action pi(W(F_4)) = S_3 (order ${wf4.inducedImageOn3ColorsOrder}), ker = W(D_4) (order ${wf4.inducedKernelOrderWD4}), pi = phi on all 1,152 = ${wf4.inducedActionMatchesGlobalPhiOnAll1152}, U_S3 blockErr = ${wf4.orthogonalIntertwinerBlockDiagErrorAll1152.toExponential(2)}`,
  )
  console.log(
    `S_3 (order 6):   3_color = ${JSON.stringify(s3.multiplicitiesIn3Color)} (2_{S_3} + 1_{S_3}) | orthoErr=${s3.irrepOrthogonalityMaxError.toExponential(2)}`,
  )
  console.log(
    `2T  (order 24):  7 classes, sum(d^2)=${twoT.sumDimSquared}, homErr=${twoT.irrepHomomorphismMaxError.toExponential(2)}, orthoErr=${twoT.irrepOrthogonalityMaxError.toExponential(2)}`,
  )
  console.log(
    `  3_color|_{2T}         = ${JSON.stringify(twoT.leftAction3ColorMultiplicities)} (1 + 1' + 1'', ker=Q_8[${twoT.leftActionKernelOrderQ8}], im=Z_3[${twoT.leftActionImageOrderZ3}], DFT err=${twoT.dftIntertwinerDiagonalizationMaxError.toExponential(2)})`,
  )
  console.log(
    `  (3_color x 2)|_{2T}   = ${JSON.stringify(twoT.tensor3ColorWithSpinor2Multiplicities)} (2 + 2' + 2'', 6x6 err=${twoT.tensor6x6IntertwinerMaxError.toExponential(2)})`,
  )
  console.log(`  C[Q_24]|_{2T} regular = ${JSON.stringify(twoT.regularRepQ24Multiplicities)}`)
  console.log(
    `2O  (order 48):  8 classes, sum(d^2)=${twoO.sumDimSquared}, homErr=${twoO.irrepHomomorphismMaxError.toExponential(2)}, orthoErr=${twoO.irrepOrthogonalityMaxError.toExponential(2)}`,
  )
  console.log(
    `  3_color|_{2O}         = ${JSON.stringify(twoO.threeColorMultiplicitiesIn2O)} (2_{2O} + 1_{2O} via 2O/Q_8 ~= S_4/V_4 ~= S_3)`,
  )
  console.log(
    `  Branching 2O -> 2T:   2_{2O}|_{2T} = ${JSON.stringify(twoO.restriction2TwoOTo2TMultiplicities)} (1' + 1''), 1_{2O}|_{2T} = ${JSON.stringify(twoO.restriction1TwoOTo2TMultiplicities)} (1)`,
  )
  console.log('')

  console.log('--- TEST 3: {3, 3, 4, 3} D_4 HOROSPHERE OSTERWALDER-SCHRADER REFLECTION POSITIVITY ---')
  console.log(
    `D_4 minimal vectors = ${slice.totalD4MinimalVectors} | coord t=x_0: ${JSON.stringify(slice.coordinateSlicingHistogram)} | body-diag tau: ${JSON.stringify(slice.bodyDiagonalSlicingHistogram)} | short s=x0+x1: ${JSON.stringify(slice.shortRootSlicingHistogram)}`,
  )
  console.log(
    `Hadamard H_4 in W(F_4) isometry = ${slice.hadamardH4InWF4MapsCoordToBodyDiagIsometrically} | Theta_site preserves D_4 = ${slice.thetaSitePreservesD4} | pure x_0->1-x_0 preserves D_4 = ${slice.pureLinkReflectionX0To1MinusX0PreservesD4} | pure time step = 2 (${slice.pureTimeTranslationStepIsTwoInD4})`,
  )
  console.log(
    `Interior BZ(D_3) sign-flip witness p=(0.74pi,0.74pi,0): sum|p|=${momOS.bzNegativeBWitnessInTruncatedOctahedron.sumAbsP.toFixed(4)} < 3pi/2=${momOS.bzNegativeBWitnessInTruncatedOctahedron.threePiOverTwo.toFixed(4)}, B=${momOS.bzNegativeBWitnessInTruncatedOctahedron.valueB.toFixed(5)}, T(m=0.5)=${momOS.bzNegativeBWitnessInTruncatedOctahedron.valueTAtM05.toFixed(5)}`,
  )
  for (const scan of momOS.scansByMass) {
    console.log(
      `  m=${scan.massParameterM.toFixed(1)} (${scan.momentaCheckedCount} p): min(A-|B|)=${scan.minAMinusAbsB.toFixed(4)} | B(+/0/-)=${scan.positiveBCount}/${scan.zeroBCount}/${scan.negativeBCount} | T in [${scan.minSingleStepTransferT.toFixed(4)}, ${scan.maxSingleStepTransferT.toFixed(4)}] | min(T^2)=${scan.minTwoStepTransferTSquared.toExponential(2)} | minEig(SiteOS)=${scan.minSiteReflectionGramEigenvalue.toExponential(2)} | minEig(Link1 at B<0)=${scan.minLinkStep1GramEigenvalueAtNegativeB.toFixed(5)}`,
    )
  }
  console.log(
    `Full 256x256 position-space (L_t=8, L_s=4, m=0.5): invErr=${posOS.covarianceInversionMaxError.toExponential(2)}, symErr=${posOS.closedHalfTorusSymmetryError.toExponential(2)}, closed160 minEig=${posOS.closedHalfTorusMinEigenvalue.toExponential(2)}, open96 minEig=${posOS.openHalfTorusMinEigenvalue.toExponential(2)}`,
  )
  console.log(
    `Dispersion anisotropy slopes: massless D_4=${disp.masslessD4LogSlope.toFixed(4)} vs Z^4=${disp.masslessZ4LogSlope.toFixed(4)} (p=0.025 gain=${disp.masslessRows[3]!.anisotropyImprovementFactorZ4OverD4.toFixed(1)}x) | continuum m=p D_4=${disp.continuumMassiveD4LogSlope.toFixed(4)} vs Z^4=${disp.continuumMassiveZ4LogSlope.toFixed(4)} (p=0.025 gain=${disp.continuumMassiveRows[3]!.anisotropyImprovementFactorZ4OverD4.toFixed(1)}x) | fixed ma=0.25 D_4=${disp.massiveM025D4LogSlope.toFixed(4)} (gain=${disp.massiveM025Rows[3]!.anisotropyImprovementFactorZ4OverD4.toFixed(1)}x)`,
  )
  console.log(
    `D_4 Gauge Triangles (L_t=8, L_s=4): total=${gauge.totalTriangles} (${gauge.trianglesPerVertex}/vertex), H+=${gauge.trianglesStrictlyInHPlus}, H-=${gauge.trianglesStrictlyInHMinus}, T0=${gauge.trianglesOnReflectionPlaneT0}, T4=${gauge.trianglesOnReflectionPlaneTHalf}, CROSSING=${gauge.crossingTrianglesAcrossT0OrTHalf}, mirrorExact=${gauge.hPlusAndHMinusExactMirrorMatch}`,
  )
  for (const row of gauge.exactZ2OSByBeta) {
    console.log(
      `  Exact Z_2 512-cfg D_4 slab beta=${row.beta.toFixed(1)}: <P>=${row.averagePlaquetteExpectation.toFixed(5)}, hermErr=${row.gramHermiticityError.toExponential(2)}, OS Gram minEig=${row.gramMinEigenvalue.toExponential(3)}, maxEig=${row.gramMaxEigenvalue.toFixed(4)}`,
    )
  }
  console.log('')

  // ===============================================================================================
  // TEST 1: FAIL-CLOSED INVARIANT ASSERTIONS (CURVED 5D BRANCHING BULK-GRAPH CHIRAL ORBIFOLD)
  // ===============================================================================================

  assertExact(t1.determinantGv === -4n, `det(G_v) must be -4, got ${t1.determinantGv}`)
  assertExact(
    g1.braneCells === 1 &&
      g1.totalCells >= 200 &&
      g1.totalCells <= 2500 &&
      g1.bulkCells === g1.totalCells - g1.braneCells &&
      g1.shellCounts.length === 4 &&
      g1.shellCounts[0] === 1 &&
      g1.shellCounts[1] === 8 &&
      g1.shellCounts[2]! > g1.shellCounts[1]! &&
      g1.shellCounts[3]! > g1.shellCounts[2]! &&
      g1.coloringConflicts === 0 &&
      g1.improperAdjacentEdges === 0 &&
      g1.allBraneCellsHave16InPlaneAnd8Plus8Transverse &&
      g1.allBulkCellsHaveInwardParent &&
      g1.lowerTriangularDiagonalDetEqualsOne &&
      g1.exactZeroModeCountPerFlavor === 1 &&
      g1.exactChiral16LZeroModeCount === 16 &&
      g1.exactMirror16RZeroModeCount === 0,
    `Single-seed curved 5D bulk graph invariants failed: total=${g1.totalCells}, shells=${g1.shellCounts.join(',')}, conflicts=${g1.coloringConflicts}, improper=${g1.improperAdjacentEdges}`,
  )

  const bareSweep = g1.alphaSweep.find((row) => row.regime === 'bare_unweighted')!
  const subSweep = g1.alphaSweep.find((row) => row.regime === 'sub_critical')!
  const superSweep = g1.alphaSweep.find((row) => row.regime === 'super_critical')!

  assertExact(
    bareSweep.zeroModeNormResidual < 1e-13 &&
      bareSweep.smallestMirrorSingularValueSigmaMin > 0.05 &&
      bareSweep.smallestMirrorResidualNorm < 1e-10 &&
      bareSweep.lastToFirstShellRatio > 10 &&
      !bareSweep.monotoneShellDecay &&
      bareSweep.braneProbabilityR0 < 0.05,
    `Bare unweighted alpha=0 branching no-go failed: P(r=0)=${bareSweep.braneProbabilityR0}, ratio=${bareSweep.lastToFirstShellRatio}`,
  )

  assertExact(
    subSweep.zeroModeNormResidual < 1e-13 &&
      subSweep.smallestMirrorSingularValueSigmaMin > 0.1 &&
      subSweep.smallestMirrorResidualNorm < 1e-10 &&
      !subSweep.monotoneShellDecay &&
      subSweep.outerShellProbabilityLast > subSweep.braneProbabilityR0,
    `Sub-critical alpha=${subSweep.alpha} must fail normalizability (outer shell > brane): P=${subSweep.shellProbabilities.map((v) => v.toFixed(4)).join(',')}`,
  )

  assertExact(
    superSweep.zeroModeNormResidual < 1e-13 &&
      superSweep.smallestMirrorSingularValueSigmaMin > 0.5 &&
      superSweep.smallestMirrorResidualNorm < 1e-10 &&
      superSweep.monotoneShellDecay &&
      superSweep.braneProbabilityR0 > 0.95 &&
      superSweep.outerShellProbabilityLast < 5e-4,
    `Super-critical alpha=${superSweep.alpha} localization failed: P(r=0)=${superSweep.braneProbabilityR0}, P(last)=${superSweep.outerShellProbabilityLast}`,
  )

  assertExact(
    g1.bareGroverControl.unitaritySampleResidual < 1e-13 &&
      g1.bareGroverControl.fiftyStepNormDrift < 1e-12 &&
      g1.bareGroverControl.fiftyStepReversibilityError < 1e-12 &&
      g1.bareGroverControl.braneRetentionStep0 > 0.999999 &&
      g1.bareGroverControl.averageBraneRetention1To50 < 0.15,
    `Bare Grover branching control failed: avgRetention=${g1.bareGroverControl.averageBraneRetention1To50}`,
  )

  assertExact(
    g1.bareDiracWalkAlpha0.unitarityMaxNormError < 1e-13 &&
      g1.bareDiracWalkAlpha0.chiralSymmetryMaxError < 1e-13 &&
      g1.bareDiracWalkAlpha0.bound16LBraneRetentionStep50 < 0.05 &&
      g1.superCriticalChiralWalk.unitarityMaxNormError < 1e-13 &&
      g1.superCriticalChiralWalk.chiralSymmetryMaxError < 1e-13 &&
      g1.superCriticalChiralWalk.fiftyStepNormDrift < 1e-12 &&
      g1.superCriticalChiralWalk.fiftyStepReversibilityError < 1e-12 &&
      g1.superCriticalChiralWalk.bound16LBraneRetentionStep0 > 0.95 &&
      g1.superCriticalChiralWalk.bound16LBraneRetentionStep50 > 0.95 &&
      g1.superCriticalChiralWalk.bound16LMaxDriftOver50Steps < 1e-12 &&
      g1.superCriticalChiralWalk.rawDelta16LAvgBraneRetention1To50 > 0.9 &&
      g1.superCriticalChiralWalk.rawDelta16LMinBraneRetention1To50 > 0.85,
    `Unitary branching walk verification failed: bare50=${g1.bareDiracWalkAlpha0.bound16LBraneRetentionStep50}, super50=${g1.superCriticalChiralWalk.bound16LBraneRetentionStep50}, rawLAvg=${g1.superCriticalChiralWalk.rawDelta16LAvgBraneRetention1To50}`,
  )

  assertExact(
    g3.braneTriadMutuallyAdjacent &&
      g3.braneTriadColors[0] === 0 &&
      g3.braneTriadColors[1] === 1 &&
      g3.braneTriadColors[2] === 2 &&
      g3.braneCells === 3 &&
      g3.coloringConflicts === 0 &&
      g3.improperAdjacentEdges === 0 &&
      g3.exactChiral16LZeroModeCount === 48 &&
      g3.exactMirror16RZeroModeCount === 0 &&
      g3.zeroModeMaxResidual < 1e-13 &&
      g3.zeroModeOrthonormalityError < 1e-13 &&
      g3.mirrorSpectralGapSigmaMin > 0.5 &&
      g3.mirrorGapLanczosResidual < 1e-10 &&
      g3.shellProbabilities[0]! > 0.95 &&
      g3.fiftyBeatWalk.unitarityMaxNormError < 1e-13 &&
      g3.fiftyBeatWalk.chiralSymmetryMaxError < 1e-13 &&
      g3.fiftyBeatWalk.bound16LBraneRetentionStep50 > 0.95 &&
      g3.fiftyBeatWalk.bound16LMaxDriftOver50Steps < 1e-12,
    `3-color brane triad curved 5D orbifold failed: zeroModes=${g3.exactChiral16LZeroModeCount}, res=${g3.zeroModeMaxResidual}, gap=${g3.mirrorSpectralGapSigmaMin}`,
  )

  // ===============================================================================================
  // TEST 2: FAIL-CLOSED INVARIANT ASSERTIONS (W(F_4) / 2O / 2T GENERATION SPLITTING)
  // ===============================================================================================

  assertExact(
    wf4.wf4Order === 1152 &&
      wf4.wf4RotationSubgroupOrder === 576 &&
      wf4.edgeFigureCellCount === 24 &&
      wf4.threeColor16CellSizes[0] === 8 &&
      wf4.threeColor16CellSizes[1] === 8 &&
      wf4.threeColor16CellSizes[2] === 8 &&
      wf4.eachColorBlockIsExact16Cell &&
      wf4.all1152PreserveColorImprimitivity &&
      wf4.inducedImageOn3ColorsOrder === 6 &&
      wf4.inducedKernelOrderWD4 === 192 &&
      wf4.inducedRotationImageOrder === 6 &&
      wf4.inducedRotationKernelOrderWD4Plus === 96 &&
      wf4.inducedActionMatchesGlobalPhiOnAll1152 &&
      wf4.orthogonalIntertwinerBlockDiagErrorAll1152 < 1e-13,
    `GL(6, Z) W(F_4) 24-cell imprimitivity audit failed: order=${wf4.wf4Order}, ker=${wf4.inducedKernelOrderWD4}, err=${wf4.orthogonalIntertwinerBlockDiagErrorAll1152}`,
  )

  assertExact(
    s3.groupOrder === 6 &&
      s3.irrepOrthogonalityMaxError < 1e-14 &&
      s3.sumDimSquared === 6 &&
      s3.multiplicitiesIn3Color['1'] === 1 &&
      s3.multiplicitiesIn3Color["1'"] === 0 &&
      s3.multiplicitiesIn3Color['2'] === 1,
    `S_3 3_color = 2 + 1 decomposition failed`,
  )

  assertExact(
    twoT.groupOrder === 24 &&
      twoT.conjugacyClassCount === 7 &&
      twoT.irrepHomomorphismMaxError < 1e-13 &&
      twoT.irrepOrthogonalityMaxError < 1e-13 &&
      twoT.sumDimSquared === 24 &&
      twoT.leftActionKernelOrderQ8 === 8 &&
      twoT.leftActionImageOrderZ3 === 3 &&
      twoT.rightActionMultiplicitiesMatchLeft &&
      twoT.conjugationActionBy2TIsTrivialOn3Colors &&
      twoT.leftAction3ColorMultiplicities['1'] === 1 &&
      twoT.leftAction3ColorMultiplicities["1'"] === 1 &&
      twoT.leftAction3ColorMultiplicities["1''"] === 1 &&
      twoT.leftAction3ColorMultiplicities['2'] === 0 &&
      twoT.leftAction3ColorMultiplicities["2'"] === 0 &&
      twoT.leftAction3ColorMultiplicities["2''"] === 0 &&
      twoT.leftAction3ColorMultiplicities['3'] === 0 &&
      twoT.dftIntertwinerDiagonalizationMaxError < 1e-13 &&
      twoT.tensor3ColorWithSpinor2Multiplicities['2'] === 1 &&
      twoT.tensor3ColorWithSpinor2Multiplicities["2'"] === 1 &&
      twoT.tensor3ColorWithSpinor2Multiplicities["2''"] === 1 &&
      twoT.tensor3ColorWithSpinor2Multiplicities['1'] === 0 &&
      twoT.tensor3ColorWithSpinor2Multiplicities['3'] === 0 &&
      twoT.tensor6x6IntertwinerMaxError < 1e-13 &&
      twoT.regularRepQ24Multiplicities['1'] === 1 &&
      twoT.regularRepQ24Multiplicities["1'"] === 1 &&
      twoT.regularRepQ24Multiplicities["1''"] === 1 &&
      twoT.regularRepQ24Multiplicities['2'] === 2 &&
      twoT.regularRepQ24Multiplicities["2'"] === 2 &&
      twoT.regularRepQ24Multiplicities["2''"] === 2 &&
      twoT.regularRepQ24Multiplicities['3'] === 3,
    `2T = SL(2, 3) character & intertwiner audit failed`,
  )

  assertExact(
    twoO.groupOrder === 48 &&
      twoO.conjugacyClassCount === 8 &&
      twoO.q8IsNormalIn2O &&
      twoO.quotient2OModQ8OrderIs6 &&
      twoO.conjugationBy2OSwapsC1AndC2 &&
      twoO.irrepHomomorphismMaxError < 1e-13 &&
      twoO.irrepOrthogonalityMaxError < 1e-13 &&
      twoO.sumDimSquared === 48 &&
      twoO.threeColorMultiplicitiesIn2O['1'] === 1 &&
      twoO.threeColorMultiplicitiesIn2O['2'] === 1 &&
      twoO.threeColorMultiplicitiesIn2O["1'"] === 0 &&
      twoO.threeColorMultiplicitiesIn2O['2_s'] === 0 &&
      twoO.restriction2TwoOTo2TMultiplicities["1'"] === 1 &&
      twoO.restriction2TwoOTo2TMultiplicities["1''"] === 1 &&
      twoO.restriction2TwoOTo2TMultiplicities['1'] === 0 &&
      twoO.restriction1TwoOTo2TMultiplicities['1'] === 1 &&
      twoO.spinor2SPlus1CannotFactorThroughQ8Trivial3Color,
    `2O = GL(2, 3) branching audit failed`,
  )

  // ===============================================================================================
  // TEST 3: FAIL-CLOSED INVARIANT ASSERTIONS (D_4 HOROSPHERE OS REFLECTION POSITIVITY)
  // ===============================================================================================

  assertExact(
    slice.totalD4MinimalVectors === 24 &&
      slice.coordinateSlicingHistogram['1'] === 6 &&
      slice.coordinateSlicingHistogram['0'] === 12 &&
      slice.coordinateSlicingHistogram['-1'] === 6 &&
      slice.bodyDiagonalSlicingHistogram['1'] === 6 &&
      slice.bodyDiagonalSlicingHistogram['0'] === 12 &&
      slice.bodyDiagonalSlicingHistogram['-1'] === 6 &&
      slice.shortRootSlicingHistogram['2'] === 1 &&
      slice.shortRootSlicingHistogram['1'] === 8 &&
      slice.shortRootSlicingHistogram['0'] === 6 &&
      slice.shortRootSlicingHistogram['-1'] === 8 &&
      slice.shortRootSlicingHistogram['-2'] === 1 &&
      slice.hadamardH4InWF4MapsCoordToBodyDiagIsometrically &&
      slice.thetaSitePreservesD4 &&
      slice.thetaDiagSitePreservesD4 &&
      !slice.pureLinkReflectionX0To1MinusX0PreservesD4 &&
      !slice.pureDiagMidplaneTauHalfPreservesD4 &&
      slice.glideLinkReflectionPreservesD4 &&
      !slice.glideLinkReflectionIsInvolution &&
      slice.pureTimeTranslationStepIsTwoInD4,
    `D_4 root slicing & reflection preservation audit failed`,
  )

  assertExact(
    momOS.bzNegativeBWitnessInTruncatedOctahedron.sumAbsP <
      momOS.bzNegativeBWitnessInTruncatedOctahedron.threePiOverTwo &&
      momOS.bzNegativeBWitnessInTruncatedOctahedron.valueB < -0.2 &&
      momOS.bzNegativeBWitnessInTruncatedOctahedron.valueTAtM05 < 0,
    `Interior BZ(D_3) negative-B witness failed`,
  )

  for (const scan of momOS.scansByMass) {
    assertExact(
      scan.minAMinusAbsB > 0 &&
        scan.negativeBCount > 0 &&
        scan.minSingleStepTransferT < 0 &&
        scan.maxSingleStepTransferT > 0 &&
        scan.minTwoStepTransferTSquared >= 0 &&
        scan.minSiteReflectionGramEigenvalue > -1e-13 &&
        scan.minLinkStep1GramEigenvalueAtNegativeB < -1e-3 &&
        scan.negativeBWitnessSiteGramMinEig > -1e-13 &&
        scan.negativeBWitnessLinkGramMinEig < -1e-3,
      `Momentum-space OS scan failed at m=${scan.massParameterM}: minSite=${scan.minSiteReflectionGramEigenvalue}, minLink=${scan.minLinkStep1GramEigenvalueAtNegativeB}`,
    )
  }

  assertExact(
    posOS.siteCount === 256 &&
      posOS.undirectedLinkCount === 3072 &&
      posOS.covarianceInversionMaxError < 1e-13 &&
      posOS.thetaSiteSymmetryOfCovarianceError < 1e-13 &&
      posOS.closedHalfTorusDim === 160 &&
      posOS.closedHalfTorusSymmetryError < 1e-13 &&
      posOS.closedHalfTorusMinEigenvalue > -1e-13 &&
      posOS.openHalfTorusDim === 96 &&
      posOS.openHalfTorusMinEigenvalue > -1e-13,
    `Full 256x256 position-space OS audit failed: closedMin=${posOS.closedHalfTorusMinEigenvalue}, openMin=${posOS.openHalfTorusMinEigenvalue}`,
  )

  assertExact(
    Math.abs(disp.masslessD4LogSlope - 6.0) < 0.05 &&
      Math.abs(disp.masslessZ4LogSlope - 4.0) < 0.05 &&
      Math.abs(disp.continuumMassiveD4LogSlope - 6.0) < 0.05 &&
      Math.abs(disp.continuumMassiveZ4LogSlope - 4.0) < 0.05 &&
      disp.masslessRows[3]!.anisotropyImprovementFactorZ4OverD4 > 1000 &&
      disp.continuumMassiveRows[3]!.anisotropyImprovementFactorZ4OverD4 > 500 &&
      disp.massiveM025Rows[3]!.anisotropyImprovementFactorZ4OverD4 > 50,
    `Dispersion isotropy scaling failed: massless D_4=${disp.masslessD4LogSlope}, continuum m=p D_4=${disp.continuumMassiveD4LogSlope}, Z^4=${disp.masslessZ4LogSlope}`,
  )

  assertExact(
    gauge.totalTriangles === 8192 &&
      gauge.trianglesPerVertex === 96 &&
      gauge.crossingTrianglesAcrossT0OrTHalf === 0 &&
      gauge.trianglesStrictlyInHPlus === gauge.trianglesStrictlyInHMinus &&
      gauge.hPlusAndHMinusExactMirrorMatch &&
      gauge.timeSpanHistogram['0']! + gauge.timeSpanHistogram['1']! === gauge.totalTriangles &&
      gauge.exactZ2ClusterConfigCount === 512 &&
      gauge.exactZ2ClusterCrossingTriangles === 0 &&
      gauge.exactZ2OSByBeta.every(
        (row) => row.gramHermiticityError < 1e-14 && row.gramMinEigenvalue > -1e-13,
      ),
    `D_4 gauge triangle-plaquette OS audit failed: total=${gauge.totalTriangles}, crossing=${gauge.crossingTrianglesAcrossT0OrTHalf}`,
  )

  console.log('ALL FAIL-CLOSED INVARIANT ASSERTIONS: PASS')
}

main()
