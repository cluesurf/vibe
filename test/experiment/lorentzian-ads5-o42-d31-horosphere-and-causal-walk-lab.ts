// =================================================================================================
// EXECUTABLE LABORATORY RUNNER: LORENTZIAN AdS_5 O(4, 2; Z) ON D_{3, 1} (+) U,
// PENROSE TWISTOR SU(2, 2) LIFT, AND STRICTLY CAUSAL c = 1 UNITARY DIRAC WALK
// =================================================================================================
//
// Run directly with zero external dependencies:
//   node --experimental-strip-types test/experiment/lorentzian-ads5-o42-d31-horosphere-and-causal-walk-lab.ts
// =================================================================================================

import { runLorentzianAds5O42D31Lab } from '../../code/physics/lorentzian-ads5-o42-d31-horosphere-and-causal-walk-lab.ts'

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
  const result = runLorentzianAds5O42D31Lab()
  const elapsedSec = (performance.now() - startedMs) / 1000

  const t1 = result.test1LorentzianO42
  const t2 = result.test2BoostAndTwistor
  const t3 = result.test3CausalDiracWalk
  const t4 = result.test4Comparison

  console.log('=================================================================================================')
  console.log('LORENTZIAN AdS_5 O(4, 2; Z) ON D_{3,1} (+) U, TWISTOR SU(2,2) LIFT, & CAUSAL c=1 DIRAC WALK LAB')
  console.log('=================================================================================================')
  console.log(`Elapsed: ${elapsedSec.toFixed(2)} s`)
  console.log('')

  // --- TEST 1 OUTPUT ---
  console.log('--- TEST 1: EXACT GL(6, Z) LORENTZIAN AdS_5 L_{4, 2} = D_{3, 1} (+) U & NULL HOROSPHERE ---')
  console.log(
    `Ambient G_{4,2}: det=${t1.ambientGramDet}, sig=(${t1.ambientSignaturePositive}, ${t1.ambientSignatureNegative}), eigs=[${t1.ambientGramEigenvalues.map((v) => v.toFixed(1)).join(', ')}]`,
  )
  console.log(
    `Lattice basis B_{4,2}: det(B)=${t1.latticeBasisDet}, det(G_basis)=${t1.latticeBasisGramDet}, evenDiag=${t1.latticeBasisGramDiagonalAllEven}, sig=(${t1.latticeSignaturePositive}, ${t1.latticeSignatureNegative})`,
  )
  console.log(
    `24 minimal D_4 vectors under eta: futureNull=${t1.futureNullRayCount} (exactOctahedron=${t1.futureNullOctahedronExact}, c=1 exact=${t1.allFutureNullSpeedExactlyOne}), spacelikeD3=${t1.spacelikeD3LinkCount}, pastNull=${t1.pastNullRayCount}`,
  )
  console.log(
    `Odd-parity witness [${t1.oddParityVectorFailsIntegralityWitness.vector.join(',')}]: eta=${t1.oddParityVectorFailsIntegralityWitness.etaSquared} (even=${t1.oddParityVectorFailsIntegralityWitness.isEven}) -> D_{3,1} evenness required`,
  )
  console.log(
    `Eichler-Siegel T_v (${t1.translationVectorsTestedCount} vectors): allDet+1=${t1.allTranslationsDetPlusOne}, ambientGramExact=${t1.allTranslationsPreserveAmbientGramExact}, basisExact=${t1.allTranslationsPreserveLatticeBasisExact}, fixUInf=${t1.allTranslationsFixCuspUInfExact}`,
  )
  console.log(
    `Unipotency & group law: 12 null (T-I)^2=0 (${t1.all12NullTranslationsNilpotentOrder2}), 12 spacelike (T-I)^3=0 (${t1.all12SpacelikeTranslationsNilpotentOrder3}), 576 products T_v T_w = T_{v+w} (${t1.all576MinimalTranslationProductsExact}), lightconeErr=${t1.projectiveLightconeActionErrors}`,
  )
  console.log(
    `Poincare semidirect D_{3,1} |> O^+(3,1;Z): pairs=${t1.poincareSemidirectPairsTested}, errors=${t1.poincareSemidirectErrors}`,
  )
  console.log(
    `Conformal inversions: J (det=${t1.inversionJDet}, lattice=${t1.inversionJPreservesGramAndLattice}, swapsCusps=${t1.inversionJSwapsCusps}) | J_+ (det=${t1.properInversionJPlusDet}, lattice=${t1.properInversionJPlusPreservesGramAndLattice}, V_- orient=${t1.properInversionJPlusPreservesNegative2PlaneOrientation})`,
  )
  console.log(
    `Special conformal K_v = J T_v J: all24InSOPlus42Z=${t1.all24SpecialConformalInSOPlus42Z}, Mobius maxErr=${t1.specialConformalMobiusMaxError.toExponential(2)}`,
  )
  for (const dil of t1.dilatationAudits) {
    console.log(
      `  Dilatation ${dil.label}: lambda=${dil.lambdaValue.toFixed(6)}, gramErr=${dil.gramPreservationMaxError.toExponential(2)}, conjErr=${dil.conjugationTvMaxError.toExponential(2)}`,
    )
  }
  console.log(
    `Pure-integer hyperbolic H_v = T_v K_{-v} (v=[${t1.pureIntegerHyperbolicTvKMinusV.rootVector.join(',')}]): det=${t1.pureIntegerHyperbolicTvKMinusV.det}, tr=${t1.pureIntegerHyperbolicTvKMinusV.trace}, exactPoly=${t1.pureIntegerHyperbolicTvKMinusV.exactCharPolyVerified}, lam_max=${t1.pureIntegerHyperbolicTvKMinusV.leadingEigenvaluePhi4.toFixed(6)} (phi^4 err=${t1.pureIntegerHyperbolicTvKMinusV.phi4Discrepancy.toExponential(2)})`,
  )
  console.log('')

  // --- TEST 2 OUTPUT ---
  console.log('--- TEST 2: INTEGER LORENTZ BOOSTS O^+(3,1;Z), ZARISKI DENSITY, & TWISTOR SU(2,2) LIFT ---')
  for (const b of t2.boosts) {
    console.log(
      `  ${padRight(b.label, 52)} gamma=${b.gammaExact} xi=${b.rapidityExact.toFixed(6)} det=${b.detExact} eta=${b.preservesEtaExact} D31=${b.preservesD31Exact} L42=${b.preservesL42BasisExact} tr(L^8)=${b.power8TraceExact} (err=${b.power8TraceAnalyticDiscrepancy.toExponential(2)}) SL2C_err=${b.sl2cLiftMaxError.toExponential(2)}`,
    )
  }
  console.log(
    `Pure-axis integer boost no-go: gamma=3 requires beta*gamma=${t2.pureAxisGamma3BetaGammaIrrational.toFixed(6)} (no integer solution for g=2..50: ${t2.pureAxisIntegerBoostNoGoVerified})`,
  )
  console.log(
    `Zariski density <Lambda_xy, Lambda_yz, Lambda_zx>: rank6=${t2.zariskiDensityProof.fullRank6So31Spanned}, minEig(Gram_6)=${t2.zariskiDensityProof.gram6x6MinEigenvalue.toFixed(4)}, eigs=[${t2.zariskiDensityProof.gram6x6Eigenvalues.map((v) => v.toFixed(2)).join(', ')}], [L_xy, L_yz] != I (${t2.zariskiDensityProof.discreteCommutatorXyYzNonTrivial}, tr=${t2.zariskiDensityProof.discreteCommutatorXyYzTrace})`,
  )
  const tw = t2.twistorStructureAudit
  console.log(
    `Twistor wedge^2 C^4 audit: realityErr=${tw.realityInvolutionMaxError.toExponential(2)}, PfaffianErr=${tw.pfaffianMatchesAmbientFormMaxError.toExponential(2)}, g_{J_+}^2=-I_4 err=${tw.doubleCoverJPlusSquaredIsMinusI4Error.toExponential(2)}`,
  )
  console.log(
    `All 24 minimal D_{3,1} translations in SU(2,2): maxSu22Err=${tw.all24MinimalTranslationsMaxSu22Error.toExponential(2)}, maxLiftErr=${tw.all24MinimalTranslationsMaxLiftError.toExponential(2)}`,
  )
  for (const row of tw.liftRows) {
    console.log(
      `  SU(2,2) lift ${padRight(row.label, 48)} PhiErr=${row.su22HermitianFormMaxError.toExponential(2)} detErr=${row.su22DetError.toExponential(2)} liftErr=${row.exteriorSquareLiftMaxError.toExponential(2)}`,
    )
  }
  console.log('')

  // --- TEST 3 OUTPUT ---
  const sp = t3.splitStepWalkAudit
  const oct = t3.octahedralSixRayWalkAudit
  console.log('--- TEST 3: STRICTLY CAUSAL c = 1 UNITARY DIRAC & WEYL WALKS ON D_{3, 1} NULL RAYS ---')
  console.log(
    `3A Split-step Weyl/Dirac: Weyl unitErr=${sp.maxUnitarityErrorWeyl.toExponential(2)}, Dirac4 unitErr=${sp.maxUnitarityErrorDirac4.toExponential(2)}, eigErr=${sp.analyticDiracEigenvalueMaxError.toExponential(2)}, restErr=${sp.massiveDiracRestEnergyError.toExponential(2)}, m=0.25 p^2-slope=${sp.massiveDiracSmallPRelativisticSlope.toFixed(4)}`,
  )
  console.log(
    `   Symmetrized 6-substep W_sym: unitErr=${sp.symInt6SubstepMaxUnitarityError.toExponential(2)}, parityErr=${sp.symInt6SubstepParitySymmetryError.toExponential(2)}`,
  )
  console.log(
    `   32^3 BZ scan (${sp.totalGridPointsScanned} pts): cubic E=0 zeros=${sp.cubicBZZeroCountE0}, E=pi zeros=${sp.cubicBZZeroCountEPi} | BZ(D_3) distinct cones=${sp.bzd3DistinctPhysicalWeylCones} (${sp.bzd3RightHandedCount} R + ${sp.bzd3LeftHandedCount} L, sum chi=${sp.chiralitySumNielsenNinomiya}, E=0<->E=pi bijection=${sp.bzd3E0AndEPiBijectUnderPiPiPi})`,
  )
  for (const z of sp.weylZerosE0InCubicBZ) {
    console.log(
      `     E=0 cone p=(${(z.momentum[0] / Math.PI).toFixed(2)}pi, ${(z.momentum[1] / Math.PI).toFixed(2)}pi, ${(z.momentum[2] / Math.PI).toFixed(2)}pi) chi=${z.chirality > 0 ? '+1' : '-1'} detJ=${z.jacobianDet.toFixed(2)} BZ(D3)_rep=${z.inBZD3Representative}`,
    )
  }
  console.log(
    `3B 1-step 6-ray octahedral Weyl (6x6) & Dirac (12x12): 2compNoGo=${oct.twoComponentOneStepOctahedralNoGoProven}, Weyl6 unitErr=${oct.weyl6MaxUnitarityError.toExponential(2)}, Dirac12 unitErr=${oct.dirac12MaxUnitarityError.toExponential(2)}, analyticDetErr=${oct.analyticDetFormulaMaxErrorOver32Cubed.toExponential(2)}`,
  )
  console.log(
    `   Origin Weyl speed=${oct.originWeylSpeedExactOneThird.toFixed(6)} (err from 1/3=${oct.originWeylSpeedError.toExponential(2)}), OhAxisErr=${oct.originOhAxisSymmetryError.toExponential(2)}, Dirac12 restErr=${oct.dirac12MassiveRestEnergyError.toExponential(2)}, c_eff(m=0.25)=${oct.dirac12MassiveEffectiveSpeedAtM025.toFixed(6)}, c_eff(m=0.01)=${oct.dirac12MassiveEffectiveSpeedAtM001.toFixed(6)}`,
  )
  console.log(
    `   32^3 scan det(I-U_6): isolatedOrigin=${oct.grid32CubedIsolatedOriginZeroVerified}, axialNodalLinePts=${oct.grid32CubedAxialNodalLineZeroCountE0} (3 lines x 32 - 2 overlap = 94), nonAxialSpurious=${oct.grid32CubedNonAxialSpuriousZeroCountE0}`,
  )
  console.log('   Speed-of-light isotropy |c(n) - c_0| / c_0:')
  console.log(
    `   ${padLeft('p', 7)} ${padLeft('split[100]', 11)} ${padLeft('split[110]', 11)} ${padLeft('split[111]', 11)} ${padLeft('sym[111]', 11)} ${padLeft('oct6[100]', 11)} ${padLeft('oct6[110]', 11)} ${padLeft('oct6[111]', 11)}`,
  )
  for (const row of t3.dispersionIsotropyRows) {
    console.log(
      `   ${padLeft(row.pMagnitude.toFixed(3), 7)} ${padLeft(row.splitAxis100SpeedErr.toExponential(2), 11)} ${padLeft(row.splitDiag110SpeedErr.toExponential(2), 11)} ${padLeft(row.splitDiag111SpeedErr.toExponential(2), 11)} ${padLeft(row.symDiag111SpeedErr.toExponential(2), 11)} ${padLeft(row.oct6Axis100RelSpeedErr.toExponential(2), 11)} ${padLeft(row.oct6Diag110RelSpeedErr.toExponential(2), 11)} ${padLeft(row.oct6Diag111RelSpeedErr.toExponential(2), 11)}`,
    )
  }
  console.log(
    `   Log slopes of |c-c0|/c0 vs p: split[111]=${t3.isotropyLogSlopes.splitDiag111SpeedSlope.toFixed(3)} (O(p) parity-breaking!), split[110]=${t3.isotropyLogSlopes.splitDiag110SpeedSlope.toFixed(3)}, sym[111]=${t3.isotropyLogSlopes.symDiag111SpeedSlope.toFixed(3)}, oct6[111]=${t3.isotropyLogSlopes.oct6Diag111RelSpeedSlope.toFixed(3)}, oct6[110]=${t3.isotropyLogSlopes.oct6Diag110RelSpeedSlope.toFixed(3)}`,
  )
  console.log('3C Position-Space Gauged D_{3,1} Causal Walks (L=4, 32 sites/slice, 192 future null links/step):')
  for (const g of t3.gaugedCausalWalks) {
    console.log(
      `   ${padRight(g.label, 48)} dim=${g.hilbertDimPerSlice} plaqDev=${g.gaugeFieldNonFlatPlaquetteDeviation.toFixed(4)} unitErr=${g.unitarityMaxError.toExponential(2)} drift20=${g.twentyStepNormDrift.toExponential(2)} rev20=${g.twentyStepReversibilityError.toExponential(2)} outLC(1,2)=(${g.step1MaxOutsideLightconeProb},${g.step2MaxOutsideLightconeProb}) active1=${g.step1ActiveSiteCount} gaugeCov=${g.localGaugeCovarianceError.toExponential(2)}`,
    )
  }
  console.log('')

  // --- TEST 4 OUTPUT ---
  console.log('--- TEST 4: QUANTITATIVE COMPARISON O(5, 1; Z) {3,3,3,4,3} VS O(4, 2; Z) D_{3,1} (+) U ---')
  console.log(
    `O(5,1;Z) {3,3,3,4,3}: det=${t4.o51Reference.gramDet}, sig=(${t4.o51Reference.signaturePositive},${t4.o51Reference.signatureNegative}), c_0^2=${t4.o51Reference.cellCenterNormSq}, c_0^perp sig=(${t4.o51Reference.cellCenterPerpSignaturePositive},${t4.o51Reference.cellCenterPerpSignatureNegative}) -> COMPACT W(B_5) order ${t4.o51Reference.compactStabilizerOrderWB5}, horosphere sig=(${t4.o51Reference.horosphereSignaturePositive},${t4.o51Reference.horosphereSignatureNegative})`,
  )
  console.log(
    `O(4,2;Z) AdS_5 point c_AdS=[${t4.o42AdsPointStabilizerWall.adsPointVector.join(',')}]: Q=${t4.o42AdsPointStabilizerWall.adsPointNormSq}, c_AdS^perp sig=(${t4.o42AdsPointStabilizerWall.adsPointPerpSignaturePositive},${t4.o42AdsPointStabilizerWall.adsPointPerpSignatureNegative}), 3 boosts fix c_AdS=${t4.o42AdsPointStabilizerWall.allThreeInfiniteBoostsFixAdsPoint}, distinct L^1..L^10=${t4.o42AdsPointStabilizerWall.distinctBoostPowersUpTo10InStabilizer}, tr(L^10)=${t4.o42AdsPointStabilizerWall.tenthPowerTrace} -> NON-COMPACT INFINITE STABILIZER`,
  )
  console.log(
    `O(4,2;Z) maximal negative 2-plane P: P^perp sig=(${t4.o42MaximalNegative2PlaneAudit.planePerpSignaturePositive},${t4.o42MaximalNegative2PlaneAudit.planePerpSignatureNegative}), compact stabilizer ONLY on ${t4.o42MaximalNegative2PlaneAudit.symmetricSpaceRealDimension}D symmetric space SO(4,2)/(SO(4)xSO(2))`,
  )
  console.log(
    `Spherical 5-design isotropy: 6 null rays 4th-moment=${t4.sphericalDesignIsotropyComparison.octahedron6NullFourthMomentAnisotropy.toFixed(4)}, 12 D_3 links=${t4.sphericalDesignIsotropyComparison.d3TwelveSpacelikeFourthMomentAnisotropy.toFixed(4)}, 2:1 combined=${t4.sphericalDesignIsotropyComparison.combined2To1FourthMomentAnisotropy.toFixed(4)}`,
  )
  console.log(
    `Shared arithmetic bridge: rank6Even|det|=4 (${t4.sharedArithmeticBridge.sameRank6EvenDeterminantAbs4}), same24D4Sliced6+12+6 (${t4.sharedArithmeticBridge.sameD4Set24MinimalVectorsSliced6Plus12Plus6}), arcosh(3)=${t4.sharedArithmeticBridge.sharedArccosh3Rapidity.toFixed(6)}, phi^4=${t4.sharedArithmeticBridge.sharedPhi4DilatationEigenvalue.toFixed(6)}`,
  )
  console.log('')

  // ===============================================================================================
  // FAIL-CLOSED INVARIANT ASSERTIONS
  // ===============================================================================================

  // Test 1 assertions
  assertExact(
    t1.ambientGramDet === 1n &&
      t1.ambientSignaturePositive === 4 &&
      t1.ambientSignatureNegative === 2 &&
      t1.latticeBasisDet === 2n &&
      t1.latticeBasisGramDet === 4n &&
      t1.latticeBasisGramDiagonalAllEven &&
      t1.latticeSignaturePositive === 4 &&
      t1.latticeSignatureNegative === 2,
    'Test 1 Gram matrix / signature (4, 2) invariant failed',
  )
  assertExact(
    t1.minimalD4Count === 24 &&
      t1.futureNullRayCount === 6 &&
      t1.spacelikeD3LinkCount === 12 &&
      t1.pastNullRayCount === 6 &&
      t1.futureNullOctahedronExact &&
      t1.allFutureNullSpeedExactlyOne &&
      t1.oddParityVectorFailsIntegralityWitness.etaSquared === -1n &&
      !t1.oddParityVectorFailsIntegralityWitness.isEven,
    'Test 1 6+12+6 null lightcone decomposition invariant failed',
  )
  assertExact(
    t1.translationVectorsTestedCount === 40 &&
      t1.allTranslationsDetPlusOne &&
      t1.allTranslationsPreserveAmbientGramExact &&
      t1.allTranslationsPreserveLatticeBasisExact &&
      t1.allTranslationsFixCuspUInfExact &&
      t1.all12NullTranslationsNilpotentOrder2 &&
      t1.all12SpacelikeTranslationsNilpotentOrder3 &&
      t1.all576MinimalTranslationProductsExact &&
      t1.projectiveLightconeActionErrors === 0 &&
      t1.poincareSemidirectPairsTested === 96 &&
      t1.poincareSemidirectErrors === 0,
    'Test 1 Eichler-Siegel horosphere and Poincare semidirect product invariant failed',
  )
  assertExact(
    t1.inversionJDet === -1n &&
      t1.inversionJPreservesGramAndLattice &&
      t1.inversionJSwapsCusps &&
      t1.properInversionJPlusDet === 1n &&
      t1.properInversionJPlusPreservesGramAndLattice &&
      t1.properInversionJPlusPreservesNegative2PlaneOrientation &&
      t1.all24SpecialConformalInSOPlus42Z &&
      t1.specialConformalMobiusMaxError < 1e-13 &&
      t1.dilatationAudits.every(
        (d) =>
          d.gramPreservationMaxError < 1e-13 &&
          d.cuspScalingError < 1e-13 &&
          d.conjugationTvMaxError < 1e-13,
      ) &&
      t1.pureIntegerHyperbolicTvKMinusV.det === 1n &&
      t1.pureIntegerHyperbolicTvKMinusV.trace === 11n &&
      t1.pureIntegerHyperbolicTvKMinusV.preservesGramAndLattice &&
      t1.pureIntegerHyperbolicTvKMinusV.exactCharPolyVerified &&
      t1.pureIntegerHyperbolicTvKMinusV.phi4Discrepancy < 1e-14,
    'Test 1 conformal inversion, special conformal, and dilatation invariant failed',
  )

  // Test 2 assertions
  assertExact(
    t2.boosts.length === 4 &&
      t2.boosts.every(
        (b) =>
          b.detExact === 1n &&
          b.preservesEtaExact &&
          b.preservesD31Exact &&
          b.preservesL42BasisExact &&
          b.exactBoostEigenvaluesVerified &&
          b.power8TraceAnalyticDiscrepancy < 1e-12 &&
          b.sl2cDetError < 1e-14 &&
          b.sl2cLiftMaxError < 1e-14,
      ) &&
      t2.pureAxisIntegerBoostNoGoVerified,
    'Test 2 integer Lorentz boosts and SL(2, C) lift invariant failed',
  )
  assertExact(
    t2.zariskiDensityProof.lieAlgebraGeneratorCount === 6 &&
      t2.zariskiDensityProof.fullRank6So31Spanned &&
      Math.abs(t2.zariskiDensityProof.gram6x6MinEigenvalue - 0.5) < 1e-12 &&
      t2.zariskiDensityProof.discreteCommutatorXyYzNonTrivial &&
      t2.zariskiDensityProof.discreteCommutatorPreservesEtaAndD31,
    'Test 2 Zariski density proof failed',
  )
  assertExact(
    tw.realityInvolutionMaxError < 1e-14 &&
      tw.pfaffianMatchesAmbientFormMaxError < 1e-14 &&
      tw.doubleCoverJPlusSquaredIsMinusI4Error < 1e-15 &&
      tw.all24MinimalTranslationsMaxSu22Error < 1e-14 &&
      tw.all24MinimalTranslationsMaxLiftError < 1e-14 &&
      tw.liftRows.every(
        (r) =>
          r.su22HermitianFormMaxError < 1e-14 &&
          r.su22DetError < 1e-14 &&
          r.exteriorSquareLiftMaxError < 1e-13,
      ),
    'Test 2 Penrose twistor SU(2, 2) -> SO^+(4, 2) lift invariant failed',
  )

  // Test 3 assertions
  assertExact(
    sp.maxUnitarityErrorWeyl < 1e-15 &&
      sp.maxUnitarityErrorDirac4 < 1e-15 &&
      sp.analyticDiracEigenvalueMaxError < 1e-14 &&
      sp.symInt6SubstepMaxUnitarityError < 1e-14 &&
      sp.symInt6SubstepParitySymmetryError < 1e-14 &&
      sp.massiveDiracRestEnergyError < 1e-14 &&
      Math.abs(sp.massiveDiracSmallPRelativisticSlope - 2.0) < 0.01 &&
      sp.totalGridPointsScanned === 32768 &&
      sp.cubicBZZeroCountE0 === 8 &&
      sp.cubicBZZeroCountEPi === 8 &&
      sp.bzd3DistinctPhysicalWeylCones === 8 &&
      sp.bzd3E0AndEPiBijectUnderPiPiPi &&
      sp.bzd3RightHandedCount === 4 &&
      sp.bzd3LeftHandedCount === 4 &&
      sp.chiralitySumNielsenNinomiya === 0,
    'Test 3A split-step Weyl/Dirac BZ doubling and dispersion invariant failed',
  )
  assertExact(
    oct.twoComponentOneStepOctahedralNoGoProven &&
      oct.weyl6MaxUnitarityError < 1e-15 &&
      oct.dirac12MaxUnitarityError < 1e-14 &&
      oct.analyticDetFormulaMaxErrorOver32Cubed < 1e-12 &&
      oct.originWeylSpeedError < 1e-6 &&
      oct.originOhAxisSymmetryError < 1e-14 &&
      oct.dirac12MassiveRestEnergyError < 1e-14 &&
      Math.abs(oct.dirac12MassiveEffectiveSpeedAtM001 - 1 / 3) < 1e-4 &&
      oct.grid32CubedIsolatedOriginZeroVerified &&
      oct.grid32CubedAxialNodalLineZeroCountE0 === 94 &&
      oct.grid32CubedNonAxialSpuriousZeroCountE0 === 0,
    `Test 3B 6-ray octahedral walk invariant failed: axial=${oct.grid32CubedAxialNodalLineZeroCountE0}, spurious=${oct.grid32CubedNonAxialSpuriousZeroCountE0}`,
  )
  assertExact(
    Math.abs(t3.isotropyLogSlopes.splitDiag111SpeedSlope - 1.0) < 0.05 &&
      Math.abs(t3.isotropyLogSlopes.splitDiag110SpeedSlope - 2.0) < 0.05 &&
      Math.abs(t3.isotropyLogSlopes.symDiag111SpeedSlope - 2.0) < 0.05 &&
      Math.abs(t3.isotropyLogSlopes.oct6Diag111RelSpeedSlope - 2.0) < 0.05 &&
      Math.abs(t3.isotropyLogSlopes.oct6Diag110RelSpeedSlope - 2.0) < 0.05,
    'Test 3 speed-of-light isotropy scaling invariant failed',
  )
  assertExact(
    t3.gaugedCausalWalks.length === 4 &&
      t3.gaugedCausalWalks.every(
        (g) =>
          g.gaugeFieldNonFlatPlaquetteDeviation > 0.1 &&
          g.unitarityMaxError < 1e-14 &&
          g.twentyStepNormDrift < 1e-13 &&
          g.twentyStepReversibilityError < 1e-13 &&
          g.step1MaxOutsideLightconeProb === 0 &&
          g.step2MaxOutsideLightconeProb === 0 &&
          g.localGaugeCovarianceError < 1e-13,
      ) &&
      t3.gaugedCausalWalks[0]!.step1ActiveSiteCount === 6 &&
      t3.gaugedCausalWalks[1]!.step1ActiveSiteCount === 6 &&
      t3.gaugedCausalWalks[2]!.step1ActiveSiteCount === 4 &&
      t3.gaugedCausalWalks[3]!.step1ActiveSiteCount === 4,
    'Test 3C gauged U(1)/SU(3) causal walk invariant failed',
  )

  // Test 4 assertions
  assertExact(
    t4.o51Reference.gramDet === -4n &&
      t4.o51Reference.signaturePositive === 5 &&
      t4.o51Reference.signatureNegative === 1 &&
      t4.o51Reference.cellCenterNormSq === -4n &&
      t4.o51Reference.cellCenterPerpSignaturePositive === 5 &&
      t4.o51Reference.cellCenterPerpSignatureNegative === 0 &&
      t4.o42AdsPointStabilizerWall.adsPointNormSq === -2n &&
      t4.o42AdsPointStabilizerWall.adsPointPerpSignaturePositive === 4 &&
      t4.o42AdsPointStabilizerWall.adsPointPerpSignatureNegative === 1 &&
      t4.o42AdsPointStabilizerWall.allThreeInfiniteBoostsFixAdsPoint &&
      t4.o42AdsPointStabilizerWall.distinctBoostPowersUpTo10InStabilizer === 10 &&
      t4.o42AdsPointStabilizerWall.pointStabilizerIsNonCompactInfinite &&
      t4.o42MaximalNegative2PlaneAudit.planePerpSignaturePositive === 4 &&
      t4.o42MaximalNegative2PlaneAudit.planePerpSignatureNegative === 0 &&
      t4.o42MaximalNegative2PlaneAudit.symmetricSpaceRealDimension === 8 &&
      t4.o42MaximalNegative2PlaneAudit.symmetricSpacePointStabilizerCompact &&
      t4.sphericalDesignIsotropyComparison.d4Euclidean24ShellIsSpherical5Design &&
      t4.sphericalDesignIsotropyComparison.sixNullRaysAloneAreOnlySpherical3Design &&
      t4.sharedArithmeticBridge.sameRank6EvenDeterminantAbs4 &&
      t4.sharedArithmeticBridge.sameD4Set24MinimalVectorsSliced6Plus12Plus6,
    'Test 4 Euclidean O(5,1;Z) vs Lorentzian O(4,2;Z) comparison invariant failed',
  )

  console.log('ALL FAIL-CLOSED INVARIANT ASSERTIONS: PASS')
}

main()
