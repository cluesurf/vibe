// =================================================================================================
// VERIFICATION SUITE: DISCRETE ORTHOPLEX GAUGE UNIFICATION, QUANTIZED BULK-MASS YUKAWAS, AND
// KALOPER-PADILLA VACUUM-ENERGY SEQUESTERING LABORATORY
// =================================================================================================

import {
  GOLDEN_RATIO_PHI,
  GOLDEN_WARP_STEP_W,
  PDG_2024_AND_NUFIT_6_ANCHORS,
  runDiscreteOrthoplexUnificationYukawaAndSequesteringLab,
} from '../../code/physics/discrete-orthoplex-unification-yukawa-and-sequestering-lab'

let passedCount = 0
let failedCount = 0

function assertCondition(condition: boolean, label: string, detail = ''): void {
  if (condition) {
    passedCount += 1
  } else {
    failedCount += 1
    console.error(`FAIL: ${label}${detail ? ` (${detail})` : ''}`)
  }
}

const startedAtMilliseconds = Date.now()
const report = runDiscreteOrthoplexUnificationYukawaAndSequesteringLab()
const elapsedMilliseconds = Date.now() - startedAtMilliseconds

// =================================================================================================
// PART 1 REPORT
// =================================================================================================
console.log(
  '=================================================================================================',
)
console.log(
  'PART 1: TWO-LOOP MACHACEK-VAUGHN GAUGE UNIFICATION ACROSS WARPED {3, 3, 3, 4, 3} KK THRESHOLDS',
)
console.log(
  '=================================================================================================',
)

const part1 = report.part1GaugeUnification
const smControl = part1.minimalStandardModelControl
console.log(
  `PDG 2024 inputs at M_Z = ${PDG_2024_AND_NUFIT_6_ANCHORS.zBosonMassGeV} GeV: alpha_hat^-1 = ${PDG_2024_AND_NUFIT_6_ANCHORS.fineStructureInverseAtZ} +- ${PDG_2024_AND_NUFIT_6_ANCHORS.fineStructureInverseSigmaAtZ}, sin^2(theta_W) = ${PDG_2024_AND_NUFIT_6_ANCHORS.weakMixingSinSquaredAtZ} +- ${PDG_2024_AND_NUFIT_6_ANCHORS.weakMixingSinSquaredSigmaAtZ}, alpha_s = ${PDG_2024_AND_NUFIT_6_ANCHORS.strongCouplingAtZ} +- ${PDG_2024_AND_NUFIT_6_ANCHORS.strongCouplingSigmaAtZ}`,
)
console.log(
  `Warped anchors: M_Pl,red = ${PDG_2024_AND_NUFIT_6_ANCHORS.planckMassReducedGeV.toExponential(4)} GeV, k_UV = ${PDG_2024_AND_NUFIT_6_ANCHORS.ultravioletCutoffGeV.toExponential(4)} GeV, w = phi^-2 = ${GOLDEN_WARP_STEP_W.toFixed(12)}`,
)
console.log(
  `Two-loop engine checks: Machacek-Vaughn matrix error = ${smControl.machacekVaughnVerificationError.toExponential(2)}, RK4 step convergence error (64 vs 128 steps/decade to 10^17 GeV) = ${smControl.rk4StepConvergenceMaximumError.toExponential(2)}`,
)
console.log(
  `Minimal SM negative control: M_12 = ${smControl.crossing12GeV.toExponential(3)} GeV, M_13 = ${smControl.crossing13GeV.toExponential(3)} GeV, M_23 = ${smControl.crossing23GeV.toExponential(3)} GeV (spread = ${smControl.crossingSpreadLog10Decades.toFixed(3)} decades)`,
)
console.log(
  `Minimal SM triple residual: Delta_unif = ${smControl.minimumTripleResidualDeltaUnification.toFixed(4)} at mu = ${smControl.scaleAtMinimumResidualGeV.toExponential(3)} GeV | Forced unification: sin^2(theta_W)_pred = ${smControl.predictedWeakMixingSinSquared.toFixed(5)} (pull_exp = ${smControl.weakMixingPullExperimentalSigma.toFixed(1)} sigma, pull_prop = ${smControl.weakMixingPullPropagatedSigma.toFixed(1)} sigma with sigma_prop = ${smControl.weakMixingPropagatedUncertainty.toFixed(5)}, M_GUT = ${smControl.forcedUnificationScaleGeV.toExponential(3)} GeV, alpha_GUT^-1 = ${smControl.forcedInverseAlphaUnified.toFixed(3)})`,
)

console.log('\nBest LHC-Viable Depth Per Discrete Kaluza-Klein Multiplet Model:')
for (const row of part1.bestDepthPerModelRows) {
  console.log(
    `  ${row.modelCode.padEnd(36)} | L_5=${row.integerDepthL5} (M_IR=${row.thresholdScaleIrGeV.toFixed(1).padStart(7)} GeV) | Delta_unif=${row.tripleResidualDeltaUnification.toFixed(4).padStart(7)} | M_GUT=${row.bestUnificationScaleGeV.toExponential(2)} | alpha_GUT^-1=${row.inverseAlphaUnifiedAtBestScale.toFixed(2).padStart(6)} | sin2_pred=${row.predictedWeakMixingSinSquared.toFixed(5)} (prop=${row.weakMixingPullPropagatedSigma.toFixed(1).padStart(6)}s, exp=${row.weakMixingPullExperimentalSigma.toFixed(1).padStart(7)}s) | tau_p_cons=${row.protonLifetimeConservativeYears.toExponential(2)} yr (SK=${row.passesSuperKamiokandeConservative})`,
  )
}

console.log('\nFull L_5 Depth Scan (32..40) for Top Unifying Split Multiplet (SU5_SPLIT_ADJOINT_EW_DOUBLET_SCALAR):')
for (const row of part1.fullDepthScanRows.filter(
  (entry) => entry.modelCode === 'SU5_SPLIT_ADJOINT_EW_DOUBLET_SCALAR',
)) {
  console.log(
    `  L_5=${row.integerDepthL5} | M_IR=${row.thresholdScaleIrGeV.toFixed(2).padStart(8)} GeV (LHC>=1.5TeV=${String(row.lhcDirectThresholdViable).padEnd(5)}, <M_Z=${String(row.belowZPoleExcluded).padEnd(5)}) | Delta_unif=${row.tripleResidualDeltaUnification.toFixed(4)} | M_GUT=${row.bestUnificationScaleGeV.toExponential(3)} GeV | alpha_GUT^-1=${row.inverseAlphaUnifiedAtBestScale.toFixed(3)} | sin2_pred=${row.predictedWeakMixingSinSquared.toFixed(5)} (prop=${row.weakMixingPullPropagatedSigma.toFixed(2)}s, exp=${row.weakMixingPullExperimentalSigma.toFixed(1)}s) | tau_p=${row.protonLifetimeConservativeYears.toExponential(2)} yr (JLQCD=${row.protonLifetimeJlqcdYears.toExponential(2)} yr)`,
  )
}

console.log(
  `\nDiscrete Geometric Ultraviolet Boundary Audit vs Best LHC-Viable Super-K Unifier (${part1.bestLhcViableSuperKUnifier.modelCode} at L_5=${part1.bestLhcViableSuperKUnifier.integerDepthL5}, alpha_GUT^-1 = ${part1.bestLhcViableSuperKUnifier.inverseAlphaUnifiedAtBestScale.toFixed(4)}, downward round-trip alpha_s error = ${part1.downwardPropagationRoundTripError.toExponential(2)}):`,
)
for (const row of part1.geometricBoundaryAuditRows) {
  const strongLabel = row.confinedAboveZPole
    ? 'CONFINED>M_Z'
    : `${row.impliedStrongCouplingAtZ.toFixed(5)} (pull=${row.impliedStrongCouplingPullSigma.toFixed(1).padStart(7)} sigma)`
  console.log(
    `  ${row.exactFormulaExpression.padEnd(14)} = ${row.candidateInverseAlphaUnified.toFixed(4).padStart(8)} | diff=${row.absoluteDifference.toFixed(4).padStart(9)} (${row.relativeDiscrepancyPercent.toFixed(2).padStart(7)}%) | implied alpha_s(M_Z)=${strongLabel.padEnd(28)} | ${row.candidateLabel}`,
  )
}

// =================================================================================================
// PART 2 REPORT
// =================================================================================================
console.log(
  '\n=================================================================================================',
)
console.log(
  'PART 2: EXACT 5-ORTHOPLEX HODGE-LAPLACIAN / DIRAC SPECTRUM AND ZERO-PARAMETER FLAVOR AUDIT',
)
console.log(
  '=================================================================================================',
)

const part2 = report.part2DiscreteOrthoplexFlavor
const spectral = part2.spectralComplex
console.log(
  `5-orthoplex boundary {3, 3, 3, 4}: f-vector = (${spectral.faceVector.join(', ')}), chi = ${spectral.eulerCharacteristic}, total chain dimension = ${spectral.totalChainDimension}`,
)
console.log(
  `Chain-complex checks: max |B_p B_{p+1}| = ${spectral.maximumBoundaryNilpotencyError}, Betti numbers = (${spectral.bettiNumbers.join(', ')}), max |D^2 - sum L_p| = ${spectral.diracSquareMatchesHodgeError}, max |Gamma D + D Gamma| = ${spectral.diracAnticommutationGradingError}, tr(Gamma) = ${spectral.diracGradingTrace}`,
)
console.log(
  `Maximum numerical spectral error across L_0..L_4 and 242x242 Dirac operator D_orth: ${spectral.maximumSpectralVerificationError.toExponential(2)}`,
)
for (let degree = 0; degree <= 4; degree += 1) {
  const summary = spectral.hodgeLaplacianSpectra[degree]!
    .map((bucket) => `${bucket.exactValue}(x${bucket.multiplicity})`)
    .join(', ')
  console.log(`  Spec(L_${degree}): ${summary}`)
}
console.log(
  `  Spec(D_orth): ${spectral.diracSpectrum.map((bucket) => `${bucket.exactValue.toFixed(4)}(x${bucket.multiplicity})`).join(', ')}`,
)
console.log(
  `Warped bulk setup: L_EW = ${part2.integerDepthElectroweak}, kL = ${part2.warpLogFactorKL.toFixed(6)}, discrete UV texture unitarity error = ${part2.uvTextureUnitarityError.toExponential(2)}`,
)

console.log('\nZero-Continuous-Parameter (k = 0, dof = 18) Normalization Comparison:')
for (const scheme of part2.normalizationSchemeReports) {
  console.log(
    `  ${scheme.normalizationCode.padEnd(32)} | log10_RMS(9 charged)=${scheme.chargedFermionLog10RmsDex.toFixed(3)} dex | log10_RMS(all 18)=${scheme.allEighteenLog10RmsDex.toFixed(3)} dex | m_t/m_u=${scheme.massRatioTopOverUpPredicted.toExponential(2)} (PDG ${scheme.massRatioTopOverUpTarget.toExponential(2)}) | m_tau/m_e=${scheme.massRatioTauOverElectronPredicted.toFixed(0)} (PDG ${scheme.massRatioTauOverElectronTarget.toFixed(0)}) | |V_us|=${scheme.cabibboPredicted.toFixed(4)} (PDG ${scheme.cabibboTarget.toFixed(4)}) | within 2x=${scheme.observablesWithinFactorTwoCount}/18 | <=3sigma=${scheme.observablesWithinThreeSigmaCount}/18 | chi2_0=${scheme.chiSquaredTotalZeroParameters.toFixed(1)} (chi2/dof=${scheme.chiSquaredPerDegreeOfFreedom.toFixed(1)}, worst=${scheme.maximumAbsolutePullSigma.toFixed(1)}s on ${scheme.worstObservableName}) | chi2_4scale=${scheme.chiSquaredWithFourGlobalSectorScaleFactors.toFixed(1)}`,
  )
}

const bestScheme = part2.normalizationSchemeReports.find(
  (scheme) => scheme.normalizationCode === part2.bestZeroParameterSchemeCode,
)!
console.log(
  `\nDetailed 18-Observable Zero-Parameter Breakdown for ${bestScheme.normalizationCode} (L_EW = ${bestScheme.integerDepthElectroweak}, L_R = ${bestScheme.selectedDiscreteSeesawDepthLr}, M_R = ${bestScheme.discreteSeesawScaleGeV.toExponential(3)} GeV):`,
)
console.log(
  `  Eigenvalue ladder c_k: [${bestScheme.discreteEigenvalueLadder.map((value) => value.toFixed(5)).join(', ')}]`,
)
console.log(
  `  Overlap ladder f(c_k): [${bestScheme.overlapFactorLadder.map((value) => value.toExponential(3)).join(', ')}]`,
)
console.log(
  `  Adjacent step ratios f(c_k)/f(c_{k+1}): [${bestScheme.adjacentOverlapStepRatios.map((value) => `${value.toFixed(2)}x`).join(', ')}]`,
)
console.log(
  `  Selected integer levels: Q=[${bestScheme.selectedIndicesQuarkDoublet.join(',')}], u=[${bestScheme.selectedIndicesUpSinglet.join(',')}], d=[${bestScheme.selectedIndicesDownSinglet.join(',')}], L=[${bestScheme.selectedIndicesLeptonDoublet.join(',')}], e=[${bestScheme.selectedIndicesChargedLeptonSinglet.join(',')}], nu_R=[${bestScheme.selectedIndicesRightNeutrinoSinglet.join(',')}]`,
)
for (const row of bestScheme.entries) {
  console.log(
    `    ${row.observableName.padEnd(20)} | pred=${row.predictedValue.toExponential(4).padStart(11)} | target=${row.targetValue.toExponential(4).padStart(11)} | ratio=${row.ratioPredictedOverTarget.toFixed(3).padStart(7)}x | log10=${row.log10Ratio.toFixed(3).padStart(7)} | pull=${row.pullSigma.toFixed(2).padStart(9)} sigma`,
  )
}

// =================================================================================================
// PART 3 REPORT
// =================================================================================================
console.log(
  '\n=================================================================================================',
)
console.log(
  'PART 3: EXACT DISCRETE KALOPER-PADILLA SEQUESTERING AND ANTI-NUMEROLOGY LAMBDA AUDIT',
)
console.log(
  '=================================================================================================',
)

const part3 = report.part3KaloperPadillaAndLambdaAudit
console.log(
  `Closed 4D hyperbolic Regge history: N_4 = ${part3.closedManifoldCellCount} cells, V_tot = ${part3.totalDiscreteFourVolumeGeVMinus4}, <T^mu_mu>_hist = ${part3.historyAveragedMatterTraceGeV4.toExponential(4)} GeV^4, (1/4)<T^mu_mu>_hist = ${part3.pureMatterSequesteredConstantGeV4.toExponential(4)} GeV^4, transient turnaround rho_DE(t_0) = ${part3.transientPotentialTurnaroundEffectiveLambdaGeV4.toExponential(4)} GeV^4`,
)
console.log('\nRadiative Vacuum-Energy Injection Test Across 120 Orders of Magnitude:')
for (const row of part3.radiativeInjectionRows) {
  console.log(
    `  10^${String(row.shiftExponentRelativeToObserved).padStart(3)} * rho_obs (${row.injectedRadiativeShiftGeV4.toExponential(2)} GeV^4) | Unsequestered GR shift = +${row.unsequesteredRelativeShiftFactor.toExponential(1)}x | Sequestered rational shift = ${row.sequesteredRationalShiftNumerator}n / ${row.sequesteredRationalShiftDenominator}n (exactZero=${row.sequesteredExactZeroSensitivity}) | dS/dLambda res=${row.normalizedLambdaStationarityResidual.toExponential(1)}, dS/dlambda res=${row.normalizedScaleStationarityResidual.toExponential(1)}, local 2-4-form res=${row.localTwoFourFormFluxResidual.toExponential(1)}`,
  )
}

console.log(
  `\nStrict Anti-Numerology Audit of (M_Pl,red * w^{2 L_EW})^4 (exact per-step multiplier phi^16 = ${part3.exactStepMultiplierPhiToSixteen.toFixed(6)}x):`,
)
for (const row of part3.seesawScalingRows) {
  console.log(
    `  L_EW=${row.integerDepthElectroweak} | M_Pl,red*w^L = ${row.electroweakScaleReducedPlanckGeV.toExponential(3)} GeV | seesaw scale = ${row.seesawScaleGeV.toExponential(3)} GeV | rho_seesaw = ${row.seesawVacuumDensityGeV4.toExponential(3)} GeV^4 | ratio/obs = ${row.ratioOverObservedLambda.toExponential(3)} (log10 = ${row.log10RatioOverObservedLambda.toFixed(3).padStart(7)}) | k_UV variant log10 = ${row.curvatureAnchorLog10Ratio.toFixed(3).padStart(7)}`,
  )
}
console.log(
  `Scope separation: radiativeStabilityClosed = ${part3.scopeSeparationSummary.radiativeStabilityClosed}, bareResidualPinnedToOnePercentByBareDepth = ${part3.scopeSeparationSummary.bareResidualPinnedToOnePercentByBareDepth}, closest integer depth = L_EW=${part3.closestIntegerDepthReducedPlanck} (ratio = ${part3.closestIntegerDepthRatio.toFixed(4)}, error = ${part3.scopeSeparationSummary.minimumPercentErrorAcrossIntegerDepths.toFixed(2)}%)`,
)

// =================================================================================================
// STRICT DETERMINISTIC ASSERTIONS
// =================================================================================================

// Part 1 assertions
assertCondition(
  smControl.machacekVaughnVerificationError < 1e-14,
  'Machacek-Vaughn two-loop Standard Model beta matrix matches textbook values to < 1e-14',
  `error=${smControl.machacekVaughnVerificationError}`,
)
assertCondition(
  smControl.rk4StepConvergenceMaximumError < 1e-10,
  'Two-loop RK4 integration step convergence (64 vs 128 steps/decade to 10^17 GeV) is < 1e-10',
  `error=${smControl.rk4StepConvergenceMaximumError}`,
)
assertCondition(
  smControl.crossingSpreadLog10Decades > 3.0 &&
    smControl.minimumTripleResidualDeltaUnification > 3.0 &&
    smControl.weakMixingPullPropagatedSigma < -50.0,
  'Minimal SM negative control misses pairwise crossings by > 3 orders of magnitude and misses sin^2(theta_W) by > 50 sigma',
  `spread=${smControl.crossingSpreadLog10Decades.toFixed(2)}, pull_prop=${smControl.weakMixingPullPropagatedSigma.toFixed(1)}`,
)
assertCondition(
  part1.fullDepthScanRows.length === 9 * 9 &&
    part1.bestLhcViableSuperKUnifier.lhcDirectThresholdViable &&
    part1.bestLhcViableSuperKUnifier.passesSuperKamiokandeConservative &&
    part1.bestLhcViableSuperKUnifier.tripleResidualDeltaUnification < 0.75,
  'Integer-depth warped scan identifies an LHC-viable, Super-K-safe discrete split-multiplet unifier with Delta_unif < 0.75',
  `best=${part1.bestLhcViableSuperKUnifier.modelCode} L_5=${part1.bestLhcViableSuperKUnifier.integerDepthL5} Delta=${part1.bestLhcViableSuperKUnifier.tripleResidualDeltaUnification.toFixed(4)}`,
)
const colorTripletControlBest = part1.bestDepthPerModelRows.find(
  (row) => row.modelCode === 'SU5_SPLIT_COLOR_TRIPLET_CONTROL',
)!
assertCondition(
  colorTripletControlBest.tripleResidualDeltaUnification >
    smControl.minimumTripleResidualDeltaUnification,
  'Light SU(5) color-triplet negative control strictly degrades unification relative to minimal SM',
  `triplet=${colorTripletControlBest.tripleResidualDeltaUnification.toFixed(3)} vs sm=${smControl.minimumTripleResidualDeltaUnification.toFixed(3)}`,
)
assertCondition(
  part1.geometricBoundaryAuditRows.length === 9 &&
    part1.downwardPropagationRoundTripError < 1e-8 &&
    part1.geometricBoundaryAuditRows.every((row) => Number.isFinite(row.relativeDiscrepancyPercent)),
  'Discrete geometric UV boundary audit evaluates all 9 untuned candidates with exact downward RG round-trip < 1e-8',
  `roundTrip=${part1.downwardPropagationRoundTripError.toExponential(2)}`,
)

// Part 2 assertions
assertCondition(
  spectral.faceVector[0] === 10 &&
    spectral.faceVector[1] === 40 &&
    spectral.faceVector[2] === 80 &&
    spectral.faceVector[3] === 80 &&
    spectral.faceVector[4] === 32 &&
    spectral.eulerCharacteristic === 2 &&
    spectral.totalChainDimension === 242,
  '5-orthoplex boundary {3,3,3,4} has exact f-vector (10, 40, 80, 80, 32) and Euler characteristic 2',
)
assertCondition(
  spectral.maximumBoundaryNilpotencyError === 0 &&
    spectral.bettiNumbers[0] === 1 &&
    spectral.bettiNumbers[1] === 0 &&
    spectral.bettiNumbers[2] === 0 &&
    spectral.bettiNumbers[3] === 0 &&
    spectral.bettiNumbers[4] === 1,
  'Chain complex satisfies d_p d_{p-1} = 0 identically and exact S^4 Betti numbers (1, 0, 0, 0, 1)',
)
assertCondition(
  spectral.diracSquareMatchesHodgeError === 0 &&
    spectral.diracAnticommutationGradingError === 0 &&
    spectral.diracGradingTrace === 2 &&
    spectral.maximumSpectralVerificationError < 1e-11,
  'Dirac operator satisfies D_orth^2 = sum L_p, Gamma D + D Gamma = 0, tr(Gamma) = 2, and exact integer/sqrt(2k) spectrum to < 1e-11',
  `specErr=${spectral.maximumSpectralVerificationError.toExponential(2)}`,
)
assertCondition(
  part2.uvTextureUnitarityError < 1e-14 &&
    bestScheme.takagiFactorizationResidual < 1e-12,
  'Discrete UV Yukawa textures are strictly unitary (< 1e-14) and Takagi factorization is exact (< 1e-12)',
)
assertCondition(
  bestScheme.chargedFermionLog10RmsDex < 0.50 &&
    bestScheme.massRatioTopOverUpPredicted > 1e4 &&
    bestScheme.massRatioTopOverUpPredicted < 1e6 &&
    bestScheme.massRatioTauOverElectronPredicted > 200 &&
    bestScheme.massRatioTauOverElectronPredicted < 20000 &&
    bestScheme.cabibboPredicted > 0.1 &&
    bestScheme.cabibboPredicted < 0.45,
  'Zero-continuous-parameter 5-orthoplex spectrum reproduces the coarse 5-decade charged-fermion and Cabibbo hierarchy',
  `rms=${bestScheme.chargedFermionLog10RmsDex.toFixed(3)} dex, t/u=${bestScheme.massRatioTopOverUpPredicted.toExponential(2)}, tau/e=${bestScheme.massRatioTauOverElectronPredicted.toFixed(0)}, V_us=${bestScheme.cabibboPredicted.toFixed(4)}`,
)
assertCondition(
  part2.normalizationSchemeReports.every(
    (scheme) =>
      scheme.continuousParameterCount === 0 &&
      scheme.degreesOfFreedom === 18 &&
      scheme.chiSquaredPerDegreeOfFreedom > 10,
  ),
  'Anti-numerology honesty: all bare zero-parameter orthoplex schemes exhibit irreducible chi^2/dof > 10 requiring O(1) UV prefactors or finer moduli',
)

// Part 3 assertions
assertCondition(
  part3.radiativeInjectionRows.length === 4 &&
    part3.radiativeInjectionRows.every(
      (row) =>
        row.sequesteredExactZeroSensitivity &&
        row.sequesteredRationalShiftNumerator === 0n &&
        row.normalizedLambdaStationarityResidual < 1e-15 &&
        row.normalizedScaleStationarityResidual < 1e-15 &&
        row.localTwoFourFormFluxResidual === 0,
    ),
  'Discrete Kaloper-Padilla sequestering cancels radiative vacuum shifts across 120 orders of magnitude with exact 0n rational shift',
)
assertCondition(
  part3.radiativeInjectionRows[3]!.unsequesteredRelativeShiftFactor === 1e120 &&
    part3.pureMatterSequesteredConstantGeV4 < 0 &&
    part3.transientPotentialTurnaroundEffectiveLambdaGeV4 > 0,
  'Unsequestered GR shifts by +10^120 while sequestered pure-matter constant is negative (turnaround) and transient scalar potential yields positive dark energy today',
)
assertCondition(
  Math.abs(part3.exactStepMultiplierPhiToSixteen - Math.pow(GOLDEN_RATIO_PHI, 16)) < 1e-10 &&
    Math.abs(part3.exactStepMultiplierPhiToSixteen - 2207.0) < 0.01 &&
    part3.scopeSeparationSummary.radiativeStabilityClosed &&
    !part3.scopeSeparationSummary.bareResidualPinnedToOnePercentByBareDepth &&
    part3.scopeSeparationSummary.minimumPercentErrorAcrossIntegerDepths > 25.0,
  'Anti-numerology seesaw audit exposes exact phi^16 = 2207x per-step jump and proves scope separation between radiative stability and 1% residual pinning',
  `phi16=${part3.exactStepMultiplierPhiToSixteen.toFixed(4)}, minErr=${part3.scopeSeparationSummary.minimumPercentErrorAcrossIntegerDepths.toFixed(2)}%`,
)
assertCondition(
  elapsedMilliseconds < 15000,
  'Full deterministic verification suite completes within 15 second runtime budget',
  `elapsed=${(elapsedMilliseconds / 1000).toFixed(2)}s`,
)

console.log(
  '\n=================================================================================================',
)
console.log(
  `SUMMARY: ${passedCount}/${passedCount + failedCount} assertions passed, ${failedCount} failed in ${(elapsedMilliseconds / 1000).toFixed(2)}s`,
)
console.log(
  '=================================================================================================',
)
if (failedCount > 0) process.exit(1)
