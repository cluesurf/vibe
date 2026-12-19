// =================================================================================================
// EXECUTABLE LABORATORY RUNNER: WALL-BREAKERS CHIRAL {3,3,3,4,3} BRANE & NON-ABELIAN D_4 CLUSTERS
// =================================================================================================
//
// Run directly with zero external dependencies:
//   node --experimental-strip-types test/experiment/wall-breakers-chiral-33343-brane-and-d4-clusters-lab.ts
// =================================================================================================

import {
  PART2_ANCHORS,
  runCompleteWallBreakers5BLab,
} from '../../code/physics/wall-breakers-chiral-33343-brane-and-d4-clusters-lab.ts'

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
  const { part1WallB, part2WallD } = runCompleteWallBreakers5BLab()
  const elapsedSec = (performance.now() - startedMs) / 1000

  const s0 = part1WallB.s0OrbifoldAction
  const b1H = part1WallB.modelB1OpenOrbifoldHamiltonian
  const b1Shamir = part1WallB.modelB1OpenShamirUnprojectedMirrorSplit
  const b1U = part1WallB.modelB1UnitaryOrbifoldWalk
  const b2H = part1WallB.modelB2KaplanDomainWallHamiltonian
  const b2U = part1WallB.modelB2UnitaryDomainWallWalk
  const b3 = part1WallB.modelB3ThreeGenerationBrane
  const qcd = part2WallD.qcdL5Matching
  const d1 = part2WallD.testD1Su2Spinor4Diamond1024
  const d1v5 = part2WallD.testD1BonusSu2Vector5Diamond3125
  const d2 = part2WallD.testD2Su3RishonTri8000

  // ===============================================================================================
  // PART 1 (WALL B): FAIL-CLOSED INVARIANT ASSERTIONS
  // ===============================================================================================

  assertExact(
    s0.totalFacets === 32 &&
      s0.inPlaneFacetCount === 16 &&
      s0.plusV0TransverseFacetCount === 8 &&
      s0.minusV0TransverseFacetCount === 8 &&
      s0.s0FixesAll16InPlaneFacets &&
      s0.s0SwapsPlusAndMinusInto8ExactPairs &&
      s0.s0Preserves16LAnd16RSeparately &&
      s0.s0InPlane16LCount === 8 &&
      s0.s0InPlane16RCount === 8 &&
      s0.s0Transverse16LCount === 8 &&
      s0.s0Transverse16RCount === 8 &&
      s0.s4FixesV0AndSwaps16LAnd16R &&
      s0.antipodalInvolutionSwaps16LAnd16R &&
      Math.abs(s0.unprojectedGrover1StepBulkLeakage - 1.0) < 1e-14 &&
      s0.unprojectedGrover1StepBraneRetention < 1e-14,
    `s_0 Z_2-orbifold facet action failed: inPlane=${s0.inPlaneFacetCount}, +2=${s0.plusV0TransverseFacetCount}, -2=${s0.minusV0TransverseFacetCount}`,
  )

  assertExact(
    b1H.hermiticityError < 1e-14 &&
      b1H.chiralAnticommutatorError < 1e-14 &&
      b1H.exactZeroModeCount === 16 &&
      b1H.maxZeroModeEnergyAbs < 1e-13 &&
      b1H.zeroModeLeftCount === 16 &&
      b1H.zeroModeRightMirrorCount === 0 &&
      Math.abs(b1H.zeroModeMinChiralityExpectation - 1) < 1e-13 &&
      Math.abs(b1H.zeroModeMaxChiralityExpectation - 1) < 1e-13 &&
      b1H.zeroModeBraneWeightY01 > 0.99 &&
      b1H.zeroModeFarBoundaryWeightYN < 1e-10 &&
      b1H.firstMassiveKkGap > 0.5,
    `Model B1-H open Z_2 orbifold Hamiltonian failed: zeros=${b1H.exactZeroModeCount}, left=${b1H.zeroModeLeftCount}, right=${b1H.zeroModeRightMirrorCount}`,
  )

  assertExact(
    b1Shamir.nearZeroModeCount === 32 &&
      b1Shamir.leftModeBraneWeightY01 > 0.99 &&
      b1Shamir.rightMirrorModeWeightAtY01 < 1e-10 &&
      b1Shamir.rightMirrorModeWeightAtFarWallYN > 0.99,
    `Unprojected open Shamir mirror split failed`,
  )

  assertExact(
    b1U.unitarityError < 1e-14 &&
      b1U.chiralSymmetryError < 1e-14 &&
      b1U.fiftyStepReversibilityError < 1e-13 &&
      b1U.fiftyStepNormDrift < 1e-13 &&
      b1U.boundLambdaPlusOneZeroModeCount === 16 &&
      b1U.maxBoundEigenResidualNorm < 1e-13 &&
      Math.abs(b1U.boundModeMinChirality - 1) < 1e-13 &&
      Math.abs(b1U.boundModeMaxChirality - 1) < 1e-13 &&
      b1U.boundModeBraneLocalizationWeight > 0.99 &&
      b1U.mirrorModeWeightOnY0Brane < 1e-10 &&
      b1U.bound16LPacketBraneRetentionStep1 > 0.99 &&
      b1U.bound16LPacketBraneRetentionStep50 > 0.99 &&
      b1U.bound16LPacketMaxBraneDriftAcross50Steps < 1e-12 &&
      b1U.rawDelta16LPacketAvgBraneRetention1To50 > 0.85 &&
      b1U.rawDelta16LPacketMinBraneRetention1To50 > 0.8 &&
      b1U.rawDelta16RPacketAvgBraneRetention1To50 < 0.3 &&
      b1U.rawDelta16RPacketMinBraneRetention1To50 < 0.05,
    `Model B1-U unitary orbifold walk failed`,
  )

  assertExact(
    b2H.hermiticityError < 1e-14 &&
      b2H.chiralAnticommutatorError < 1e-14 &&
      b2H.boundLeftZeroModeCountAtY0 === 16 &&
      b2H.boundRightMirrorCountAtAntiWall === 16 &&
      b2H.maxZeroModeEnergyAbs < 1e-5 &&
      Math.abs(b2H.leftModeChiralityAtY0 - 1) < 1e-12 &&
      b2H.leftModeBraneWeightYMinus1ToPlus1 > 0.95 &&
      b2H.rightMirrorModeWeightAtY0 < 1e-8 &&
      b2H.firstBulkKkGap > 0.5,
    `Model B2-H periodic Kaplan domain wall failed`,
  )

  assertExact(
    b2U.unitarityError < 1e-14 &&
      b2U.chiralSymmetryError < 1e-14 &&
      b2U.fiftyStepReversibilityError < 1e-13 &&
      b2U.fiftyStepNormDrift < 1e-13 &&
      b2U.boundLambdaPlusOneZeroModeCount === 16 &&
      b2U.maxBoundEigenResidualNorm < 1e-6 &&
      Math.abs(b2U.boundModeMinChirality - 1) < 1e-12 &&
      b2U.boundModeBraneLocalizationWeight > 0.95 &&
      b2U.mirrorModeWeightOnY0Brane < 1e-12 &&
      b2U.bound16LPacketBraneRetentionStep1 > 0.95 &&
      b2U.bound16LPacketBraneRetentionStep50 > 0.95 &&
      b2U.bound16LPacketMaxBraneDriftAcross50Steps < 1e-10 &&
      b2U.rawDelta16LPacketAvgBraneRetention1To50 > 0.9 &&
      b2U.rawDelta16RPacketAvgBraneRetention1To50 < 0.25,
    `Model B2-U unitary Kitagawa domain-wall walk failed`,
  )

  assertExact(
    b3.mod2CellCount === 48 &&
      b3.mod2ColorHistogram[0] === 16 &&
      b3.mod2ColorHistogram[1] === 16 &&
      b3.mod2ColorHistogram[2] === 16 &&
      b3.mod2PreservesGlobalS3Coloring &&
      b3.phiOfS0IsIdentity &&
      b3.phiOfEmbedded3434SurjectsOntoS3 &&
      b3.totalChiral16LZeroModesOnV0Perp === 48 &&
      b3.totalMirror16RZeroModesAnywhereOnInterval === 0 &&
      b3.threeColorWalkUnitarityError < 1e-14 &&
      b3.threeColorWalkBound16LRetentionStep50 > 0.99 &&
      b3.s3ColorSymmetryLeavesGenerationsDegenerateWithoutModularBreaking,
    `Model B3 3-generation brane failed`,
  )

  // ===============================================================================================
  // PART 2 (WALL D): FAIL-CLOSED INVARIANT ASSERTIONS
  // ===============================================================================================

  assertExact(
    qcd.pureYmNf0AtL5Eq5XiOverA > 1e10 &&
      qcd.pureYmNf0AtL5Eq5XiOverA < 1e11 &&
      qcd.pureYmNf0RequiredL5ForMPlOverLambdaQcd > 9.0 &&
      qcd.pureYmNf0RequiredL5ForMPlOverLambdaQcd < 9.4,
    `Pure YM N_f=0 baseline mismatch: xi/a=${qcd.pureYmNf0AtL5Eq5XiOverA}, L_5=${qcd.pureYmNf0RequiredL5ForMPlOverLambdaQcd}`,
  )
  const warpedPhi10Row = qcd.scenarios[2]!
  const minPsPure2L = qcd.scenarios[0]!
  const directSmNoPs = qcd.scenarios[4]!
  assertExact(
    Math.abs(warpedPhi10Row.predictedAlphaSAtMz - PART2_ANCHORS.pdgAlphaSAtZ) < 0.0005 &&
      Math.abs(warpedPhi10Row.pdgAlphaSSigmaDeviation) < 0.5 &&
      Math.abs(warpedPhi10Row.ratioToObservedMPlOverLambdaQcd - 1.0) < 0.05 &&
      Math.abs(minPsPure2L.predictedAlphaSAtMz - PART2_ANCHORS.pdgAlphaSAtZ) < 0.002 &&
      warpedPhi10Row.insideSu2Vector5Diamond3125Window &&
      warpedPhi10Row.insideSu3Nr2SingleLink175Window &&
      Math.abs(directSmNoPs.pdgAlphaSSigmaDeviation) > 4.0,
    `L_5 = 5 2-loop QCD matching checks failed: warped=${warpedPhi10Row.predictedAlphaSAtMz}, minPs=${minPsPure2L.predictedAlphaSAtMz}, noPs=${directSmNoPs.predictedAlphaSAtMz}`,
  )

  assertExact(
    d1.clusterDim === 1024 &&
      d1.gaugeInvarianceCommutatorMaxError < 1e-13 &&
      d1.maxLanczosResidualNorm < 1e-10 &&
      d1.boundaryLinkSymmetryMaxDiff < 1e-10 &&
      Math.abs(d1.isolatedSingleTri64MaxEv - Math.SQRT2) < 1e-10 &&
      Math.abs(d1.isolatedDiamond1024MaxEv - Math.sqrt(5)) < 1e-10 &&
      Math.abs(d1.sharedLinkFrustrationRatio - Math.sqrt(5 / 8)) < 1e-10 &&
      Math.abs(d1.zeroFieldInteriorSplittingU0At1eMinus5 - 1 / (8 * Math.SQRT2)) < 1e-4 &&
      d1.zeroFieldBoundaryPolarizationAt1eMinus5 < 1e-4 &&
      d1.d4MaxGapUOutMinusU > 0.02 &&
      d1.d4StaysStrictlyOrderedOnDiamond1024 &&
      d1.d3ConfinesOnDiamond1024,
    `Test D1 SU(2) 4-state 1,024-diamond failed: gaugeErr=${d1.gaugeInvarianceCommutatorMaxError}, res=${d1.maxLanczosResidualNorm}, bndDiff=${d1.boundaryLinkSymmetryMaxDiff}, zfU0=${d1.zeroFieldInteriorSplittingU0At1eMinus5}, d3Uni=(${d1.d3UniformSelfConsistentUInterior}, ${d1.d3UniformSelfConsistentUBoundary})`,
  )

  assertExact(
    d1v5.clusterDim === 3125 &&
      d1v5.isolatedTri125PlaquetteMaxEv > 1.0 &&
      d1v5.tri125SingletToCoherentRatio < 4.5 &&
      d1v5.maxLanczosResidualNorm < 1e-9 &&
      d1v5.holdsDeltaD5GSq1392 &&
      d1v5.d4Diamond3125InteriorCriticalGSqB2 > 2.5,
    `Test D1-bonus SU(2) 5-state 3,125-diamond failed: uni=${d1v5.d4Diamond3125UniformCriticalGSqB2}, int=${d1v5.d4Diamond3125InteriorCriticalGSqB2}`,
  )

  const np10Row = d2.npScanRows.find((r) => r.plaquettesPerLinkNp === 10)!
  const np12Row = d2.npScanRows.find((r) => r.plaquettesPerLinkNp === 12)!
  assertExact(
    d2.clusterDim === 8000 &&
      d2.triangleTransitionCountExact === 5832 &&
      d2.gaugeInvarianceG3MaxError < 1e-14 &&
      d2.gaugeInvarianceG1MaxError < 1e-14 &&
      Math.abs(d2.coherentProductTriTraceExact - 0.75) < 1e-12 &&
      d2.isolatedTri8000PlaquetteMaxEv > 10.5 &&
      d2.singletToCoherentRatioNr1 > 14.0 &&
      d2.cyclicLinkSymmetryMaxDiff < 1e-10 &&
      d2.maxLanczosResidualNorm < 1e-10 &&
      d2.d4ConfinesInIsolatedTri8000ClusterMF &&
      d2.criticalMinimumNpForOrdering === 10 &&
      np10Row.ordersAtZeroG &&
      np10Row.criticalGSqB2MatchedAtD4Norm > 0.5 &&
      np12Row.ordersAtZeroG &&
      np12Row.criticalGSqB2MatchedAtD4Norm > np10Row.criticalGSqB2MatchedAtD4Norm,
    `Test D2 SU(3) 20-state 8,000-triangle failed: g3=${d2.gaugeInvarianceG3MaxError}, g1=${d2.gaugeInvarianceG1MaxError}, res=${d2.maxLanczosResidualNorm}, cyc=${d2.cyclicLinkSymmetryMaxDiff}, npMin=${d2.criticalMinimumNpForOrdering}`,
  )

  // ===============================================================================================
  // STRUCTURED REPORT OUTPUT
  // ===============================================================================================

  console.log('=============================================================================================')
  console.log('WALL-BREAKERS 5B: CHIRAL {3,3,3,4,3} BRANE LOCALIZATION & NON-ABELIAN D_4 CLUSTERS — ALL PASS')
  console.log('=============================================================================================')
  console.log('')
  console.log('--- PART 1 (WALL B): s_0 Z_2-ORBIFOLD ACTION ON 32 FACETS OF c_0 IN v_0^perp ---')
  console.log(`gram6(v_0, n) histogram     : ${JSON.stringify(s0.gramV0Histogram)}`)
  console.log(`in-plane (0) / +2 / -2      : ${s0.inPlaneFacetCount} / ${s0.plusV0TransverseFacetCount} / ${s0.minusV0TransverseFacetCount}`)
  console.log(`s_0 in W(D_5) preserves chi : ${s0.s0Preserves16LAnd16RSeparately} (in-plane 16_L/16_R=${s0.s0InPlane16LCount}/${s0.s0InPlane16RCount}, transverse=${s0.s0Transverse16LCount}/${s0.s0Transverse16RCount})`)
  console.log(`s_4 fixes v_0 & swaps chi   : ${s0.s4FixesV0AndSwaps16LAnd16R} | antipodal swaps chi: ${s0.antipodalInvolutionSwaps16LAnd16R}`)
  console.log(`Grover 32x32 1-step leakage : ${(s0.unprojectedGrover1StepBulkLeakage * 100).toFixed(4)}% leaked | ${(s0.unprojectedGrover1StepBraneRetention * 100).toFixed(4)}% retained`)
  console.log('')
  console.log('--- MODEL B1-H: OPEN-INTERVAL Z_2 ORBIFOLD HAMILTONIAN H_orb ON [0, 12] (dim = 400) ---')
  console.log(`Hermiticity / {H,Gamma_chi} : ${b1H.hermiticityError.toExponential(2)} / ${b1H.chiralAnticommutatorError.toExponential(2)}`)
  console.log(`Exact zero modes (|E|<1e-10): ${b1H.exactZeroModeCount} total = ${b1H.zeroModeLeftCount} (16_L) + ${b1H.zeroModeRightMirrorCount} (16_R mirrors) | max|E|=${b1H.maxZeroModeEnergyAbs.toExponential(2)}`)
  console.log(`<Gamma_chi> on zero modes   : [${b1H.zeroModeMinChiralityExpectation.toFixed(12)}, ${b1H.zeroModeMaxChiralityExpectation.toFixed(12)}]`)
  console.log(`Brane localization y=0/0..1 : ${(b1H.zeroModeBraneWeightY0 * 100).toFixed(4)}% / ${(b1H.zeroModeBraneWeightY01 * 100).toFixed(4)}% | far y=12: ${b1H.zeroModeFarBoundaryWeightYN.toExponential(3)} | KK gap=${b1H.firstMassiveKkGap.toFixed(4)}`)
  console.log(`Control unprojected Shamir  : ${b1Shamir.nearZeroModeCount} modes (16_L at y=0..1: ${(b1Shamir.leftModeBraneWeightY01 * 100).toFixed(3)}%, 16_R at y=0..1: ${b1Shamir.rightMirrorModeWeightAtY01.toExponential(2)}, 16_R at y=12: ${(b1Shamir.rightMirrorModeWeightAtFarWallYN * 100).toFixed(3)}%)`)
  console.log('')
  console.log('--- MODEL B1-U & B2-U: EXACT UNITARY SPLIT-STEP CHIRAL WALKS (t = 1..50 TRAPPING) ---')
  for (const w of [b1U, b2U]) {
    console.log(`[${w.modelName}] dim=${w.hilbertDimension}`)
    console.log(`  ||U^dag U - I||=${w.unitarityError.toExponential(2)} | ||G U G - U^dag||=${w.chiralSymmetryError.toExponential(2)} | 50-step rev=${w.fiftyStepReversibilityError.toExponential(2)}`)
    console.log(`  lambda=+1 16_L modes=${w.boundLambdaPlusOneZeroModeCount} (maxRes=${w.maxBoundEigenResidualNorm.toExponential(2)}, <Gamma_chi>=${w.boundModeMinChirality.toFixed(10)}, P_brane=${(w.boundModeBraneLocalizationWeight * 100).toFixed(4)}%)`)
    console.log(`  mirror modes=${w.mirrorAntiWallZeroModeCount} (weight on y=0 brane=${w.mirrorModeWeightOnY0Brane.toExponential(2)})`)
    console.log(`  50-step trapping: bound 16_L=${(w.bound16LPacketBraneRetentionStep1 * 100).toFixed(4)}% -> ${(w.bound16LPacketBraneRetentionStep50 * 100).toFixed(4)}% (drift=${w.bound16LPacketMaxBraneDriftAcross50Steps.toExponential(2)})`)
    console.log(`  raw delta packet at y=0: 16_L avg=${(w.rawDelta16LPacketAvgBraneRetention1To50 * 100).toFixed(2)}% (min ${(w.rawDelta16LPacketMinBraneRetention1To50 * 100).toFixed(2)}%) | 16_R avg=${(w.rawDelta16RPacketAvgBraneRetention1To50 * 100).toFixed(2)}% (min ${(w.rawDelta16RPacketMinBraneRetention1To50 * 100).toFixed(2)}%)`)
  }
  console.log('')
  console.log('--- MODEL B2-H: PERIODIC KAPLAN DOMAIN-WALL HAMILTONIAN (dim = 800, L_y = 25) ---')
  console.log(`16_L at y=0 / 16_R at +-12  : ${b2H.boundLeftZeroModeCountAtY0} / ${b2H.boundRightMirrorCountAtAntiWall} | max|E|=${b2H.maxZeroModeEnergyAbs.toExponential(2)} | <Gamma_chi>=${b2H.leftModeChiralityAtY0.toFixed(10)}`)
  console.log(`P_brane(y in {-1,0,+1}) 16_L: ${(b2H.leftModeBraneWeightYMinus1ToPlus1 * 100).toFixed(4)}% | 16_R mirror weight at y=0: ${b2H.rightMirrorModeWeightAtY0.toExponential(2)} | KK gap=${b2H.firstBulkKkGap.toFixed(4)}`)
  console.log('')
  console.log('--- MODEL B3: 3-GENERATION S_3-COLORED v_0^perp BRANE (3 x 16_L = 48 WEYL FERMIONS) ---')
  console.log(`mod-2 quotient C_2 cells    : ${b3.mod2CellCount} (${b3.mod2ColorHistogram.join(' + ')}) | preserves S_3=${b3.mod2PreservesGlobalS3Coloring}`)
  console.log(`phi(s_0)=id / phi([3434])=S3: ${b3.phiOfS0IsIdentity} / ${b3.phiOfEmbedded3434SurjectsOntoS3} (|im|=${b3.phiOfEmbedded3434ImageSize})`)
  console.log(`3-color orbifold stack dim  : H_orb=${b3.threeColorOrbifoldHamiltonianDim}, U_orb=${b3.threeColorOrbifoldUnitaryWalkDim}`)
  console.log(`Chiral zero modes on v_0^p  : ${b3.totalChiral16LZeroModesOnV0Perp} (${b3.perColorChiralZeroModeCounts.join(' + ')}) | mirror 16_R on [0,12]: ${b3.totalMirror16RZeroModesAnywhereOnInterval}`)
  console.log('')
  console.log('--- PART 2 (WALL D): EXACT L_5 = Delta_D = 5 N_f = 6 -> 5 -> 4 -> 3 2-LOOP QCD MATCHING ---')
  console.log(`Baseline Pure YM (N_f=0) at L_5=5 (g_5^2=1.3922): xi/a = ${qcd.pureYmNf0AtL5Eq5XiOverA.toExponential(3)}, Lambda_YM = ${qcd.pureYmNf0AtL5Eq5LambdaQcdGeV.toExponential(3)} GeV (needs L_5 = ${qcd.pureYmNf0RequiredL5ForMPlOverLambdaQcd.toFixed(2)})`)
  console.log(
    `${padRight('L_5 = 5 Scenario', 66)} ${padLeft('g_5^2', 6)} ${padLeft('a_s(MZ)', 8)} ${padLeft('sig', 6)} ${padLeft('Lam5(MeV)', 10)} ${padLeft('MPl/Lam5', 10)} ${padLeft('SU2d', 5)} ${padLeft('nr2', 5)}`,
  )
  for (const r of qcd.scenarios) {
    console.log(
      `${padRight(r.scenarioLabel, 66)} ${padLeft(r.g5SquaredAtBoundary.toFixed(3), 6)} ${padLeft(r.predictedAlphaSAtMz.toFixed(4), 8)} ${padLeft((r.pdgAlphaSSigmaDeviation >= 0 ? '+' : '') + r.pdgAlphaSSigmaDeviation.toFixed(2), 6)} ${padLeft((r.predictedLambdaQcd5ExactIntegralGeV * 1000).toFixed(1), 10)} ${padLeft(r.predictedMPlOverLambdaQcd5.toExponential(2), 10)} ${padLeft(String(r.insideSu2Vector5Diamond3125Window), 5)} ${padLeft(String(r.insideSu3Nr2SingleLink175Window), 5)}`,
    )
  }
  console.log('')
  console.log('--- TEST D1: EXACT 1,024-STATE 2-TRIANGLE DIAMOND (SU(2) 4-STATE SO(5) SPINOR) ---')
  console.log(`Gauge [H, G_v^a] max error  : ${d1.gaugeInvarianceCommutatorMaxError.toExponential(2)} | max Lanczos res=${d1.maxLanczosResidualNorm.toExponential(2)} | bnd sym diff=${d1.boundaryLinkSymmetryMaxDiff.toExponential(2)}`)
  console.log(`Isolated maxEv: tri64 / dia : ${d1.isolatedSingleTri64MaxEv.toFixed(6)} / ${d1.isolatedDiamond1024MaxEv.toFixed(6)} (exact sqrt(5/8) frustration=${d1.sharedLinkFrustrationRatio.toFixed(6)})`)
  console.log(`Zero-field (h~1e-6) split   : u_0=${d1.zeroFieldInteriorSplittingU0At1eMinus5.toFixed(6)} (exact 1/(8 sqrt 2)=${(1 / (8 * Math.SQRT2)).toFixed(6)}), u_bnd=${d1.zeroFieldBoundaryPolarizationAt1eMinus5.toExponential(2)} -> 0`)
  console.log(`D_4 (n_p=8) maxGap=+${d1.d4MaxGapUOutMinusU.toFixed(5)} | uniform (int/b)=(${d1.d4UniformSelfConsistentUInterior.toFixed(5)}, ${d1.d4UniformSelfConsistentUBoundary.toFixed(5)}) | interior=(${d1.d4InteriorSelfConsistentUInterior.toFixed(5)}, ${d1.d4InteriorSelfConsistentUBoundary.toFixed(5)}) -> ORDERED=${d1.d4StaysStrictlyOrderedOnDiamond1024}`)
  console.log(`D_3 (n_p=4) uniform (int/b) : (${d1.d3UniformSelfConsistentUInterior.toFixed(5)}, ${d1.d3UniformSelfConsistentUBoundary.toFixed(5)}) | interior=(${d1.d3InteriorSelfConsistentUInterior.toFixed(5)}, ${d1.d3InteriorSelfConsistentUBoundary.toFixed(5)}) -> BULK CONFINED=${d1.d3ConfinesOnDiamond1024}`)
  console.log('')
  console.log('--- TEST D1-BONUS: EXACT 3,125-STATE 2-TRIANGLE DIAMOND (SU(2) 5-STATE SO(5) VECTOR) ---')
  console.log(`Isolated tri125 maxEv / coh : ${d1v5.isolatedTri125PlaquetteMaxEv.toFixed(6)} / 0.500000 (singlet/coh ratio=${d1v5.tri125SingletToCoherentRatio.toFixed(3)}x)`)
  console.log(`D_4 B^2 g_c^2 progression   : single=2.667 -> 125-tri=${d1v5.d4SingleTri125CriticalGSqB2.toFixed(3)} -> 3125-dia uni=${d1v5.d4Diamond3125UniformCriticalGSqB2.toFixed(4)} / int=${d1v5.d4Diamond3125InteriorCriticalGSqB2.toFixed(4)} (raw=${d1v5.d4Diamond3125RawCriticalGSqUniform.toFixed(4)}, res=${d1v5.maxLanczosResidualNorm.toExponential(2)})`)
  console.log('')
  console.log('--- TEST D2: EXACT 8,000-STATE FULL 3-LINK CLOSED D_4 TRIANGLE (SU(3) 20-STATE RISHON) ---')
  console.log(`dim / exact tri transitions : ${d2.clusterDim} / ${d2.triangleTransitionCountExact} | gauge [H,G^3]=${d2.gaugeInvarianceG3MaxError.toExponential(2)}, [H,G^1]=${d2.gaugeInvarianceG1MaxError.toExponential(2)}`)
  console.log(`Isolated maxEv / coh trace  : ${d2.isolatedTri8000PlaquetteMaxEv.toFixed(6)} / ${d2.coherentProductTriTraceExact.toFixed(6)} (singlet/coh ratio=${d2.singletToCoherentRatioNr1.toFixed(3)}x vs n_r=2 ${d2.nr2VacuumNormSuppressionFactor.toFixed(3)}x suppression)`)
  console.log(`cyclic link sym / Lanczos   : ${d2.cyclicLinkSymmetryMaxDiff.toExponential(2)} / ${d2.maxLanczosResidualNorm.toExponential(2)}`)
  console.log(`n_p scan at g^2=0 (D_4 B^2) :`)
  for (const row of d2.npScanRows) {
    console.log(`  n_p=${padLeft(String(row.plaquettesPerLinkNp), 2)} | max(u_out - u)=${padLeft((row.maxGapUOutMinusUAtZeroG >= 0 ? '+' : '') + row.maxGapUOutMinusUAtZeroG.toFixed(5), 9)} | orders=${padRight(String(row.ordersAtZeroG), 5)} | g_{cont,c}^2(B^2)=${row.criticalGSqB2MatchedAtD4Norm.toFixed(4)}`)
  }
  console.log(`HONEST WALL D2 VERDICT      : D_4 (n_p=8) confines in isolated 8000-tri MF (g_c^2=0.0000); critical ordering threshold is n_p=${d2.criticalMinimumNpForOrdering} (missing D_4 by 22%, same scale as 21% shared-link monogamy!)`)
  console.log('')
  console.log(`Completed all fail-closed Wall-Breakers 5B checks in ${elapsedSec.toFixed(2)} s (0 failures).`)
}

main()
