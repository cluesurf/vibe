// =================================================================================================
// EXECUTABLE QUANTITATIVE LABORATORY RUNNER: 5D HYPERBOLIC D_4 UNIFICATION (ROUND 4A)
// =================================================================================================
//
// Run directly with zero external dependencies:
//   node --experimental-strip-types test/experiment/five-d-hyperbolic-d4-unification-lab.ts
// =================================================================================================

import {
  EMPIRICAL_ANCHORS_5D,
  runFiveDHyperbolicD4UnificationLab,
} from '../../code/physics/five-d-hyperbolic-d4-unification-lab.ts'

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
  const report = runFiveDHyperbolicD4UnificationLab()
  const { frontier4A1, frontier4A2, frontier4A3, frontier4A4 } = report

  // ===============================================================================================
  // FAIL-CLOSED MATHEMATICAL INVARIANT ASSERTIONS
  // ===============================================================================================

  // Frontier 4A-1 assertions
  const paracompactRows = frontier4A1.candidateRows.filter((row) => row.isParacompactFiniteCovolume)
  assertExact(
    paracompactRows.length === 5,
    `Expected all 5 linear paracompact H^5 honeycombs, got ${paracompactRows.length}`,
  )
  assertExact(
    paracompactRows.every(
      (row) =>
        row.isGenuineH5 &&
        row.hasPureIntegerGL6Z &&
        row.allReflectionsInvolutoryAndPreserveGram &&
        row.allBraidRelationsExact,
    ),
    'Every paracompact H^5 honeycomb must realize exact GL(6, Z) reflections and Coxeter braids',
  )
  const ultraIdealControl = frontier4A1.candidateRows.find((r) => r.schlafli === '{3,4,3,4,3}')!
  const indefiniteControl = frontier4A1.candidateRows.find((r) => r.schlafli === '{5,5,3,5,5}')!
  assertExact(
    ultraIdealControl.classification === 'ULTRA_IDEAL_H5' &&
      indefiniteControl.classification === 'INDEFINITE_4_2',
    'Control Coxeter signature/paracompactness classification failed',
  )
  assertExact(
    frontier4A1.candidateRows.find((r) => r.schlafli === '{3,4,3,3,3}')!.embeds4D3434Hyperplane &&
      frontier4A1.candidateRows.find((r) => r.schlafli === '{3,3,3,4,3}')!.embeds4D3434Hyperplane &&
      frontier4A1.candidateRows.find((r) => r.schlafli === '{3,4,3,3,4}')!.embeds4D3434Hyperplane &&
      frontier4A1.candidateRows.find((r) => r.schlafli === '{4,3,3,4,3}')!.embeds4D3434Hyperplane,
    'Exact totally geodesic H^4 {3,4,3,4} reflection hyperplane embedding check failed',
  )
  assertExact(
    frontier4A1.exactSubgroup33433Inside34333Verified,
    '[3,3,4,3,3] < [3,4,3,3,3] exact subgroup verification failed',
  )
  assertExact(
    Math.abs(frontier4A1.orthoplexCellGeodesicCosh - 1.5) < 1e-14 &&
      frontier4A1.orthoplexFacetCountExact === 32,
    '5-orthoplex geodesic cosh = 3/2 or 32-facet count check failed',
  )
  assertExact(
    frontier4A1.polarDS5Audit.innerProductsHalfIntegerStep,
    `Polar dS_5 inner products not half-integer: sample=${frontier4A1.polarDS5Audit.distinctNormalizedInnerProductsSample.join(',')}`,
  )
  assertExact(
    frontier4A1.polarDS5Audit.exactLightconeGapNormalized >= 0.5 - 1e-12,
    `Polar dS_5 lightcone gap < 0.5: gap=${frontier4A1.polarDS5Audit.exactLightconeGapNormalized}`,
  )
  assertExact(
    frontier4A1.polarDS5Audit.diamondEventCount >= 4 &&
      frontier4A1.polarDS5Audit.sjWightmanMinEigenvalue >= -1e-12 &&
      frontier4A1.polarDS5Audit.sjCommutatorResidual < 1e-12 &&
      frontier4A1.polarDS5Audit.sjOrthogonalSupportResidual < 1e-12 &&
      frontier4A1.polarDS5Audit.sjRetardedOutsideConeCount === 0,
    `Polar dS_5 diamond/SJ failed: k=${frontier4A1.polarDS5Audit.diamondEndpointSeparationNormalized}, events=${frontier4A1.polarDS5Audit.diamondEventCount}, minEig=${frontier4A1.polarDS5Audit.sjWightmanMinEigenvalue}, comm=${frontier4A1.polarDS5Audit.sjCommutatorResidual}, orth=${frontier4A1.polarDS5Audit.sjOrthogonalSupportResidual}, out=${frontier4A1.polarDS5Audit.sjRetardedOutsideConeCount}`,
  )

  // Frontier 4A-2 assertions
  assertExact(
    frontier4A2.besselJ0ZeroError < 1e-14 && frontier4A2.besselJ1ZeroError < 1e-14,
    `Bessel J_0/J_1 zero calibration failed: ${frontier4A2.besselJ0ZeroError}, ${frontier4A2.besselJ1ZeroError}`,
  )
  assertExact(
    frontier4A2.spectralActionRows.every((row) => row.perturbativeAdSGravity),
    '5D warped spectral action AdS gravity perturbativity check failed',
  )
  assertExact(
    frontier4A2.spin10BulkRunningRows.every(
      (row) => row.sin2ThetaWPreservedExact && row.perturbativeAtLambdaUv,
    ),
    'Spin(10) bulk throat running perturbativity check failed',
  )
  assertExact(
    frontier4A2.orbifoldGUTThresholdRows[2]!.unificationSpreadAtGut < 0.05 &&
      frontier4A2.orbifoldGUTThresholdRows[4]!.unificationSpreadAtGut < 1e-3,
    'Two-step Pati-Salam and re-solved orbifold unification convergence failed',
  )

  // Frontier 4A-3 assertions
  assertExact(
    frontier4A3.unimodularShiftRows.every(
      (row) =>
        row.traceFreeStressTensorMaxResidual === 0 &&
        row.volumeConstrainedVariationDeltaAction === 0,
    ),
    'Unimodular vacuum shift exact cancellation check failed',
  )
  assertExact(
    frontier4A3.matterDominationAnalyticVolumeRatioError < 1e-8,
    `Past-lightcone 4-volume EdS analytic check failed: err=${frontier4A3.matterDominationAnalyticVolumeRatioError}`,
  )
  assertExact(
    frontier4A3.naiveSorkinCmbViolationFactor > 10 && frontier4A3.naiveSorkinW0SigmaTension > 10,
    'Naive deterministic Sorkin CMB/BAO violation audit did not trigger as expected',
  )
  assertExact(
    frontier4A3.sequesteringTurnaroundRows.every((row) => row.minimalSingleSigmaHasWrongSign) &&
      frontier4A3.sequesteringExactCancellationResidual === 0,
    'Kaloper-Padilla minimal negative-sign theorem or cancellation check failed',
  )
  assertExact(
    frontier4A3.supertraceRows.every((row) => row.overshootLog10OverObservedRhoLambda > 40),
    'Supertrace Coleman-Weinberg overshoot floor check failed',
  )

  // Frontier 4A-4 assertions
  assertExact(
    frontier4A4.su2Spinor4Audit.maxSu2CommutatorError < 1e-14 &&
      frontier4A4.su2Spinor4Audit.maxLinkCovarianceError < 1e-14 &&
      frontier4A4.su2Spinor4Audit.electricGapIsIdenticallyZero,
    'SU(2) SO(5) 4-state spinor algebra or zero-electric-gap proof failed',
  )
  assertExact(
    frontier4A4.su2Vector5CommutatorError < 1e-14 &&
      frontier4A4.su2Vector5LinkCovarianceError < 1e-14 &&
      frontier4A4.su2Vector5ELeftEqualsERightError < 1e-14,
    'SU(2) SO(5) 5-state vector algebra verification failed',
  )
  assertExact(
    frontier4A4.su3Rishon20SectorCounts[0] === 1 &&
      frontier4A4.su3Rishon20SectorCounts[1] === 9 &&
      frontier4A4.su3Rishon20SectorCounts[2] === 9 &&
      frontier4A4.su3Rishon20SectorCounts[3] === 1 &&
      frontier4A4.su3Rishon20CommutatorError < 1e-13 &&
      frontier4A4.su3Rishon20LinkCovarianceError < 1e-13 &&
      frontier4A4.su3Rishon20ELeftEqualsERightError < 1e-13 &&
      frontier4A4.su3Rishon20FullVsAnalytic4x4Error < 1e-13,
    'SU(3) SU(6) 20-state rishon algebra or 20x20 vs 4x4 analytic check failed',
  )
  assertExact(
    frontier4A4.nonAbelianCbInvarianceMaxErrorD4 < 1e-14,
    `Non-Abelian c_B-invariance failed on D_4: err=${frontier4A4.nonAbelianCbInvarianceMaxErrorD4}`,
  )
  assertExact(
    frontier4A4.su2Square625Z3Eps0MaxFixedPointGap < -0.005 &&
      frontier4A4.su2Square625Z4Eps0MaxFixedPointGap > 0.04,
    `SU(2) 625-state Z^3 confinement vs Z^4 Coulomb split failed: Z3gap=${frontier4A4.su2Square625Z3Eps0MaxFixedPointGap}, Z4gap=${frontier4A4.su2Square625Z4Eps0MaxFixedPointGap}`,
  )
  assertExact(
    frontier4A4.clusterRows.every((row) => row.z4CriticalGSq > 0.8),
    'Cluster MF Z^4 critical coupling collapsed unexpectedly',
  )
  assertExact(
    frontier4A4.universalD4ContinuumShrinkHoldsAcrossAllModels,
    'Universal D_4 continuum shrink law check across single-link and cluster MF failed',
  )

  // ===============================================================================================
  // STRUCTURED REPORT PRINTOUT
  // ===============================================================================================
  console.log('=================================================================================================')
  console.log('5D HYPERBOLIC D_4-HOROSPHERE UNIFICATION LABORATORY (ROUND 4A)')
  console.log('=================================================================================================')

  console.log('\n--- FRONTIER 4A-1: EXACT 5D HYPERBOLIC COXETER HONEYCOMBS WITH 4D D_4 HOROSPHERES ---')
  console.log(
    `${padRight('Schlafli', 13)} ${padRight('Class', 15)} ${padLeft('Sig', 7)} ${padLeft('det(2B)', 9)} ${padLeft('det(Gv)', 8)} ${padLeft('GL6Z', 5)} ${padLeft('Braid', 6)} ${padLeft('lam_Cox', 9)} ${padLeft('3434?', 6)}  Hyperplane Witness`,
  )
  for (const row of frontier4A1.candidateRows) {
    console.log(
      `${padRight(row.schlafli, 13)} ` +
        `${padRight(row.classification, 15)} ` +
        `${padLeft(`(${row.signature[0]},${row.signature[1]})`, 7)} ` +
        `${padLeft(row.detDoubledB.toFixed(2), 9)} ` +
        `${padLeft(row.integerGramDet, 8)} ` +
        `${padLeft(String(row.hasPureIntegerGL6Z), 5)} ` +
        `${padLeft(String(row.allBraidRelationsExact), 6)} ` +
        `${padLeft(row.coxeterSpectralRadiusLambda > 0 ? row.coxeterSpectralRadiusLambda.toFixed(4) : 'n/a', 9)} ` +
        `${padLeft(String(row.embeds4D3434Hyperplane), 6)}  ` +
        `${row.hyperplaneWitnessDescription}`,
    )
  }
  console.log(
    `Exact subgroup [3,3,4,3,3] < [3,4,3,3,3]: verified=${frontier4A1.exactSubgroup33433Inside34333Verified}; ` +
      `[3,3,4,3,3] root-wall [3,4,3,4] search=${frontier4A1.search33433RootHyperplane3434Count} (${frontier4A1.search33433RootsAudited} roots audited)`,
  )
  console.log(
    `{3,3,3,4,3} 5-orthoplex cell geometry: facets=${frontier4A1.orthoplexFacetCountExact}, ` +
      `cosh(d_cell)=${frontier4A1.orthoplexCellGeodesicCosh.toFixed(6)}, ` +
      `e^{d_cell}=phi^2=${frontier4A1.orthoplexCellGeodesicStepPhiSq.toFixed(6)}, ` +
      `e^{r_in}=phi=${frontier4A1.orthoplexInradiusStepPhi.toFixed(6)}, ` +
      `4D vol step=phi^8=${frontier4A1.orthoplex4DHorosphereVolumeStepPhi8.toFixed(4)}`,
  )
  console.log(
    `5-orthoplex exact BFS cell shells N(0..3)=[${frontier4A1.orthoplexBfsShellCounts.join(', ')}], ` +
      `ratios=[${frontier4A1.orthoplexBfsShellRatios.map((r) => r.toFixed(4)).join(', ')}]`,
  )

  console.log('\nNative 5D H^5 Warp Laws vs Lambda_UV/M_GUT (114.40), Lambda_UV/M_PS (6.267e6), L_dS/l_Pl (1.028e61):')
  console.log(
    `${padRight('Native 5D Warp Law', 52)} ${padLeft('Step', 8)} ${padLeft('D_GUT', 7)} ${padLeft('G_N mis', 8)} ${padLeft('D_PS', 6)} ${padLeft('PS rat', 8)} ${padLeft('D_LdS', 7)} ${padLeft('LdS rat', 8)}`,
  )
  for (const row of frontier4A1.native5DWarpMatchRows) {
    console.log(
      `${padRight(row.honeycombAndLaw, 52)} ` +
        `${padLeft(row.stepFactor.toFixed(4), 8)} ` +
        `${padLeft(`${row.exactDeltaDGut.toFixed(2)}(${row.intDeltaDGut})`, 7)} ` +
        `${padLeft(row.gutGNMismatchAtInt.toFixed(3) + 'x', 8)} ` +
        `${padLeft(`${row.intDeltaDPs}`, 6)} ` +
        `${padLeft(row.psRatioAtInt.toFixed(3) + 'x', 8)} ` +
        `${padLeft(`${row.intDepthLdS}`, 7)} ` +
        `${padLeft(row.ldsResidualAtInt.toFixed(3) + 'x', 8)}`,
    )
  }

  const ds5 = frontier4A1.polarDS5Audit
  console.log(
    `\nPolar 4+1D dS_5 causal set (${ds5.honeycomb}): norm=${ds5.baseWallNorm}, orbit=${ds5.orbitSampledCount}, ` +
      `halfIntStep=${ds5.innerProductsHalfIntegerStep}, lightconeGap=${ds5.exactLightconeGapNormalized.toFixed(3)}, ` +
      `diamond(k=${ds5.diamondEndpointSeparationNormalized}) events=${ds5.diamondEventCount}, maxChain=${ds5.diamondMaxCausalChainLength}`,
  )
  console.log(
    `dS_5 Sorkin-Johnston QFT axioms: minEig=${ds5.sjWightmanMinEigenvalue.toExponential(2)}, ` +
      `commErr=${ds5.sjCommutatorResidual.toExponential(2)}, orthErr=${ds5.sjOrthogonalSupportResidual.toExponential(2)}, ` +
      `outsideCone=${ds5.sjRetardedOutsideConeCount}`,
  )

  console.log('\n--- FRONTIER 4A-2: 5D WARPED AdS_5 SPECTRAL ACTION & BULK/KK GAUGE RUNNING ---')
  console.log(
    `Bessel calibration: |J_0(j_{0,1})|=${frontier4A2.besselJ0ZeroError.toExponential(2)}, ` +
      `|J_1(j_{1,1})|=${frontier4A2.besselJ1ZeroError.toExponential(2)}, ` +
      `5D heat-kernel f_3/f_1=${frontier4A2.heatKernelMomentRatioF3OverF1Exact}, ` +
      `e^{-4ky}e^{+4ky}=1 exact=${frontier4A2.fiveDF2WarpCancellationExact}`,
  )
  console.log(
    `${padRight('5D Warped Throat', 56)} ${padLeft('kL', 6)} ${padLeft('1-w^2', 9)} ${padLeft('Lam_5', 10)} ${padLeft('k/M5', 6)} ${padLeft('m1_vec', 10)} ${padLeft('m1_grav', 10)}`,
  )
  for (const row of frontier4A2.spectralActionRows) {
    console.log(
      `${padRight(row.label, 56)} ` +
        `${padLeft(row.kL.toFixed(2), 6)} ` +
        `${padLeft(row.uvLocalizationFractionOneMinusW2.toFixed(6), 9)} ` +
        `${padLeft(row.lambda5GeV.toExponential(2), 10)} ` +
        `${padLeft(row.ratioKOverM5Red.toFixed(3), 6)} ` +
        `${padLeft(row.firstSpin1KkMassGeV.toExponential(2), 10)} ` +
        `${padLeft(row.firstSpin2GravitonMassGeV.toExponential(2), 10)}`,
    )
  }

  console.log('\nSpin(10) Universal Bulk Running Across Delta_D = 5 (Lambda_UV -> M_GUT, 4.82 e-folds):')
  console.log(
    `${padRight('Bulk Matter Spectrum', 58)} ${padLeft('Conv', 6)} ${padLeft('b_GUT', 7)} ${padLeft('a^-1(UV)', 9)} ${padLeft('AF?', 5)} ${padLeft('G_N mis', 8)}`,
  )
  for (const row of frontier4A2.spin10BulkRunningRows) {
    console.log(
      `${padRight(row.scenarioLabel, 58)} ` +
        `${padLeft(row.bulkConvention === '4D_ZERO_MODE_11_3' ? '11/3' : '7/2', 6)} ` +
        `${padLeft(row.bGutOneLoop.toFixed(2), 7)} ` +
        `${padLeft(row.alphaGutInvAtLambdaUv.toFixed(2), 9)} ` +
        `${padLeft(String(row.asymptoticallyFree), 5)} ` +
        `${padLeft(row.selfConsistentGNMismatchAtDeltaD5.toFixed(3) + 'x', 8)}`,
    )
  }

  console.log('\n2-Loop Machacek-Vaughn + Exact AdS_5 Orbifold Bessel Thresholds (x++ vs x+-):')
  console.log(
    `${padRight('Orbifold / 2-Step Unification Scenario', 62)} ${padLeft('x++', 6)} ${padLeft('x+-', 6)} ${padLeft('a1/2R', 7)} ${padLeft('a2/2L', 7)} ${padLeft('a3/4C', 7)} ${padLeft('Spread', 7)} ${padLeft('dSin2%', 8)}`,
  )
  for (const row of frontier4A2.orbifoldGUTThresholdRows) {
    console.log(
      `${padRight(row.scenarioLabel, 62)} ` +
        `${padLeft(row.xPlusPlus.toFixed(3), 6)} ` +
        `${padLeft(row.xPlusMinus.toFixed(3), 6)} ` +
        `${padLeft(row.alpha1InvAtGut.toFixed(2), 7)} ` +
        `${padLeft(row.alpha2InvAtGut.toFixed(2), 7)} ` +
        `${padLeft(row.alpha3InvAtGut.toFixed(2), 7)} ` +
        `${padLeft(row.unificationSpreadAtGut.toFixed(3), 7)} ` +
        `${padLeft(row.deltaSin2ThetaWPercent.toFixed(2) + '%', 8)}`,
    )
  }

  console.log('\n--- FRONTIER 4A-3: ZERO-HACK COSMOLOGICAL CONSTANT AUDIT ---')
  const sorkinEinsteinDiv8Pi = frontier4A3.inverseSqrtN4Today / (8 * Math.PI)
  console.log(
    `Observed rho_Lambda / M_Pl^4 = ${frontier4A3.observedRhoLambdaOverMPlFull4.toExponential(3)} | ` +
      `Exact LambdaCDM N_4(0) = ${frontier4A3.exactN4TodayCells.toExponential(3)} -> ` +
      `1/sqrt(N_4(0)) = ${frontier4A3.inverseSqrtN4Today.toExponential(3)} (${frontier4A3.ratioInverseSqrtN4ToObserved.toFixed(2)}x), ` +
      `1/(8pi sqrt(N_4(0))) = ${sorkinEinsteinDiv8Pi.toExponential(3)} (${(sorkinEinsteinDiv8Pi / frontier4A3.observedRhoLambdaOverMPlFull4).toFixed(2)}x) | ` +
      `EdS analytic err=${frontier4A3.matterDominationAnalyticVolumeRatioError.toExponential(2)}`,
  )
  console.log(
    `Unimodular shift immunity: UV (10^72), EW (10^8), QCD (10^-3) trace-free residual = ` +
      `${Math.max(...frontier4A3.unimodularShiftRows.map((r) => r.traceFreeStressTensorMaxResidual)).toExponential(1)}`,
  )
  console.log('\nNaive Deterministic Sorkin 1/sqrt(N_4(z)) vs LambdaCDM (z = 0..1100):')
  console.log(
    `${padLeft('z', 7)} ${padLeft('Age(Gyr)', 9)} ${padLeft('N_4(z)', 11)} ${padLeft('1/sqrt(N4)', 11)} ${padLeft('Om_L(Sork)', 11)} ${padLeft('Om_L(LCDM)', 11)} ${padLeft('w_eff', 8)}`,
  )
  for (const row of frontier4A3.sorkinRedshiftRows) {
    console.log(
      `${padLeft(row.redshiftZ.toFixed(2), 7)} ` +
        `${padLeft(row.cosmicAgeGyr.toFixed(4), 9)} ` +
        `${padLeft(row.pastLightconeN4Cells.toExponential(2), 11)} ` +
        `${padLeft(row.inverseSqrtN4.toExponential(2), 11)} ` +
        `${padLeft(row.naiveSorkinOmegaLambda.toFixed(4), 11)} ` +
        `${padLeft(row.standardLambdaCdmOmegaLambda.toExponential(2), 11)} ` +
        `${padLeft(row.naiveSorkinEffectiveW.toFixed(3), 8)}`,
    )
  }
  console.log(
    `BRUTAL WALL on naive 1/sqrt(N_4(z)): Omega_Lambda(z=1100)=${frontier4A3.naiveSorkinOmegaLambdaAtCmbZ1100.toFixed(4)} ` +
      `(${frontier4A3.naiveSorkinCmbViolationFactor.toFixed(1)}x ABOVE Planck <0.009), ` +
      `w_0=${frontier4A3.naiveSorkinW0AtToday.toFixed(3)} (${frontier4A3.naiveSorkinW0SigmaTension.toFixed(1)} sigma from -1.03+-0.03)!`,
  )
  console.log('\nKaloper-Padilla Global Sequestering Across Finite Turnaround Cosmologies (t_turn / t_0):')
  for (const row of frontier4A3.sequesteringTurnaroundRows) {
    console.log(
      `  t_turn/t_0=${row.turnaroundAgeRatioTturnOverT0.toFixed(1)}: <rho_m>=${row.spacetimeAverageMatterDensityGeV4.toExponential(2)} GeV^4, ` +
        `minimal rho_L=${row.minimalSingleSigmaRhoLambdaGeV4.toExponential(2)} (wrongSign=${row.minimalSingleSigmaHasWrongSign}), ` +
        `|rho_L|/obs=${row.generalizedPositiveMagnitudeOverObserved.toFixed(3)}x, w=${row.exactEquationOfStateW.toFixed(1)}`,
    )
  }
  console.log('\nSpectral-Action Supertrace Str(1) / 1-Loop Coleman-Weinberg Floor:')
  for (const row of frontier4A3.supertraceRows) {
    console.log(
      `  ${padRight(row.modelSpectrumLabel, 66)} Str(1)=${padLeft(String(row.str1NBMinusNF), 4)} ` +
        `1L=${row.oneLoopColemanWeinbergGeV4.toExponential(2)} (+${row.overshootLog10OverObservedRhoLambda.toFixed(1)} OOM)`,
    )
  }

  console.log('\n--- FRONTIER 4A-4: EXACT NON-ABELIAN SU(2) (SO(5)) & SU(3) (SU(6) RISHON) D-THEORY ---')
  console.log(
    `SU(2) SO(5) 4-state spinor (2,1)+(1,2): commErr=${frontier4A4.su2Spinor4Audit.maxSu2CommutatorError.toExponential(2)}, ` +
      `linkErr=${frontier4A4.su2Spinor4Audit.maxLinkCovarianceError.toExponential(2)}, ` +
      `E_L^2+E_R^2=[${frontier4A4.su2Spinor4Audit.eLeftPlusERightSquaredEigenvalues.map((v) => v.toFixed(2)).join(',')}], ` +
      `zeroGap=${frontier4A4.su2Spinor4Audit.electricGapIsIdenticallyZero} (purely magnetic H!)`,
  )
  console.log(
    `SU(2) SO(5) 5-state vector (1,1)+(2,2): commErr=${frontier4A4.su2Vector5CommutatorError.toExponential(2)}, ` +
      `linkErr=${frontier4A4.su2Vector5LinkCovarianceError.toExponential(2)}, ` +
      `E_L^2-E_R^2=${frontier4A4.su2Vector5ELeftEqualsERightError.toExponential(2)}`,
  )
  console.log(
    `SU(3) SU(6) 20-state rishon [${frontier4A4.su3Rishon20SectorCounts.join('+')}]: ` +
      `commErr=${frontier4A4.su3Rishon20CommutatorError.toExponential(2)}, ` +
      `linkErr=${frontier4A4.su3Rishon20LinkCovarianceError.toExponential(2)}, ` +
      `E_L^2-E_R^2=${frontier4A4.su3Rishon20ELeftEqualsERightError.toExponential(2)}, ` +
      `20x20-vs-4x4=${frontier4A4.su3Rishon20FullVsAnalytic4x4Error.toExponential(2)}`,
  )

  console.log('\nSingle-Link Exact MF Under Universal c_B-Invariant Legendre Transform (Bare / Per-Site / Continuum):')
  console.log(
    `${padRight('Quantum Link Model', 46)} ${padLeft('Z3', 6)} ${padLeft('D3b', 6)} ${padLeft('D3s', 6)} ${padLeft('D3c', 6)} ${padLeft('Z4', 6)} ${padLeft('D4b', 6)} ${padLeft('D4s', 6)} ${padLeft('D4c', 6)} ${padLeft('D4/Z4(r)', 9)} ${padLeft('D4/Z4(B)', 9)}`,
  )
  for (const row of frontier4A4.singleLinkRows) {
    console.log(
      `${padRight(row.modelLabel, 46)} ` +
        `${padLeft(row.z3CriticalGSqRaw.toFixed(3), 6)} ` +
        `${padLeft(row.d3BareCriticalGSqRaw.toFixed(3), 6)} ` +
        `${padLeft(row.d3PerSiteCriticalGSqRaw.toFixed(3), 6)} ` +
        `${padLeft(row.d3ContinuumCriticalGSqRaw.toFixed(3), 6)} ` +
        `${padLeft(row.z4CriticalGSqRaw.toFixed(3), 6)} ` +
        `${padLeft(row.d4BareCriticalGSqRaw.toFixed(3), 6)} ` +
        `${padLeft(row.d4PerSiteCriticalGSqRaw.toFixed(3), 6)} ` +
        `${padLeft(row.d4ContinuumCriticalGSqRaw.toFixed(3), 6)} ` +
        `${padLeft(row.d4OverZ4Raw.toFixed(4) + 'x', 9)} ` +
        `${padLeft(row.d4OverZ4B2Matched.toFixed(4) + 'x', 9)}`,
    )
  }

  console.log('\nBeyond Single-Link: Exact Multi-Link & Full-Plaquette Cluster MF (Sparse Lanczos):')
  console.log(
    `${padRight('Cluster MF Model', 48)} ${padLeft('Mode', 5)} ${padLeft('Z^3', 7)} ${padLeft('D3_c', 7)} ${padLeft('D3/Z3', 7)} ${padLeft('Z^4', 7)} ${padLeft('D4_c', 7)} ${padLeft('D4/Z4', 7)}`,
  )
  for (const row of frontier4A4.clusterRows) {
    const z3Text = row.z3CriticalGSq === 0 ? '0(conf)' : row.z3CriticalGSq.toFixed(3)
    const r3Text = Number.isFinite(row.ratioD3OverZ3) ? `${row.ratioD3OverZ3.toFixed(3)}x` : 'conf'
    console.log(
      `${padRight(row.modelAndClusterLabel, 48)} ` +
        `${padLeft(row.normalizationMode === 'RAW_LINK' ? 'raw' : 'B2', 5)} ` +
        `${padLeft(z3Text, 7)} ` +
        `${padLeft(row.d3ContinuumCriticalGSq.toFixed(3), 7)} ` +
        `${padLeft(r3Text, 7)} ` +
        `${padLeft(row.z4CriticalGSq.toFixed(3), 7)} ` +
        `${padLeft(row.d4ContinuumCriticalGSq.toFixed(3), 7)} ` +
        `${padLeft(row.ratioD4OverZ4.toFixed(3) + 'x', 7)}`,
    )
  }
  console.log(
    `Non-Abelian c_B-invariance on D_4: maxErr=${frontier4A4.nonAbelianCbInvarianceMaxErrorD4.toExponential(2)} | ` +
      `SU(2) 625-state eps=0 gap: Z^3=${frontier4A4.su2Square625Z3Eps0MaxFixedPointGap.toFixed(5)} (<0 confines!), ` +
      `Z^4=+${frontier4A4.su2Square625Z4Eps0MaxFixedPointGap.toFixed(5)} (>0 4+1D Coulomb!)`,
  )
  console.log(
    `Universal D_4 continuum shrink across ALL single-link & cluster models: ${frontier4A4.universalD4ContinuumShrinkHoldsAcrossAllModels}`,
  )

  const elapsedMs = performance.now() - startedMs
  console.log('\n=================================================================================================')
  console.log(
    `ALL FAIL-CLOSED INVARIANTS PASSED (0 failures, ${elapsedMs.toFixed(1)} ms, M_Pl=${EMPIRICAL_ANCHORS_5D.planckMassGeV.toExponential(4)} GeV)`,
  )
  console.log('=================================================================================================')
}

main()
