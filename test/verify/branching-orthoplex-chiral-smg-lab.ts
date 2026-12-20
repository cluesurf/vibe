// =================================================================================================
// VERIFIER: BRANCHING {3, 3, 3, 4, 3} HYPERBOLIC RADIAL CHIRAL COMPLEX, FRUSTRATED Spin(7)
// FOUR-FERMION SMG PHASE MAP, AND GENERAL 2n x 2n KRAMERS PFAFFIAN POSITIVITY
// =================================================================================================
//
// Zero external dependencies. Strict TypeScript (--strict --noUncheckedIndexedAccess).
// Strictly deterministic: zero ambient random generator calls, zero wall-clock seeds, zero silent clamp sentinels.
//
// Usage:
//   npx tsx --no-warnings=ExperimentalWarning --tsconfig tsconfig.json test/verify/branching-orthoplex-chiral-smg-lab.ts
// =================================================================================================

import {
  CRITICAL_HYPERBOLIC_BRANCHING_PHI_SQUARED,
  GOLDEN_RATIO_PHI,
  runBranchingOrthoplexChiralSmgLab,
} from '../../code/physics/branching-orthoplex-chiral-smg-lab'

let passedAssertionCount = 0
let failedAssertionCount = 0

function assertCondition(condition: boolean, message: string): void {
  if (!condition) {
    console.error(`FAIL: ${message}`)
    failedAssertionCount += 1
    return
  }
  passedAssertionCount += 1
}

function assertAllFiniteRecursive(value: unknown, location: string): void {
  if (typeof value === 'number') {
    assertCondition(
      Number.isFinite(value),
      `Non-finite numeric value at ${location}: ${String(value)}`,
    )
    return
  }
  if (Array.isArray(value)) {
    for (let index = 0; index < value.length; index += 1) {
      assertAllFiniteRecursive(value[index], `${location}[${index}]`)
    }
    return
  }
  if (value !== null && typeof value === 'object') {
    for (const [key, entry] of Object.entries(value)) {
      assertAllFiniteRecursive(entry, `${location}.${key}`)
    }
  }
}

function formatFixed(value: number, digits = 4): string {
  return value.toFixed(digits)
}

function formatScientific(value: number, digits = 2): string {
  return value.toExponential(digits)
}

function main(): void {
  const startWall = performance.now()
  const result = runBranchingOrthoplexChiralSmgLab()
  const elapsedSeconds = (performance.now() - startWall) / 1000

  const { disclosure, experiment1, experiment2, experiment3 } = result

  console.log('====================================================================================================')
  console.log('BRANCHING {3, 3, 3, 4, 3} HYPERBOLIC RADIAL CHIRAL COMPLEX, Spin(7) SMG & KRAMERS PFAFFIAN LAB')
  console.log('====================================================================================================')
  console.log(`Total wall runtime: ${formatFixed(elapsedSeconds, 3)} s (budget < 12.0 s)`)

  // -----------------------------------------------------------------------------------------------
  // PARAMETER & REGULATOR DISCLOSURE
  // -----------------------------------------------------------------------------------------------
  console.log('\n--- PARAMETER & REGULATOR DISCLOSURE ---')
  console.log(
    `Fitted empirical parameters: k_continuous = ${disclosure.fittedContinuousParameterCount}, k_discrete = ${disclosure.fittedDiscreteChoiceCount} (zero empirical curve fitting; all parameters are explicit model / scan controls)`,
  )
  console.log(`Deterministic PRNG: ${disclosure.deterministicPrngSpecification}`)
  for (const item of disclosure.modelContinuousControlParameters) {
    console.log(`  [continuous control] ${item}`)
  }
  for (const item of disclosure.modelDiscreteControlChoices) {
    console.log(`  [discrete control]   ${item}`)
  }
  for (const item of disclosure.regulatorsAndTolerances) {
    console.log(`  [regulator/tol]      ${item}`)
  }

  // -----------------------------------------------------------------------------------------------
  // EXPERIMENT 1 OUTPUT
  // -----------------------------------------------------------------------------------------------
  console.log('\n--- EXPERIMENT 1A: SU(2) QUADRATURE, BESSEL, AND SINGLE-PLAQUETTE HEAT-BATH CALIBRATION ---')
  console.log(
    `phi = ${formatFixed(GOLDEN_RATIO_PHI, 12)} | b_c = phi^2 = ${formatFixed(CRITICAL_HYPERBOLIC_BRANCHING_PHI_SQUARED, 12)} | beta_UV = ${formatFixed(experiment1.betaUv, 2)} | L_5 = ${experiment1.slabDepthL5}`,
  )
  console.log(
    `Peter-Weyl ortho err: N_q=96 -> ${formatScientific(experiment1.peterWeylOrthogonalityErrorCoarse, 2)}, N_q=144 -> ${formatScientific(experiment1.peterWeylOrthogonalityErrorFine, 2)} | Miller Bessel cross-check err = ${formatScientific(experiment1.besselAnalyticCrossCheckError, 2)}`,
  )
  console.log(
    `Single-plaquette SU(2) heat-bath (beta = 2.4): exact I_2/I_1 = ${formatFixed(experiment1.singlePlaquetteHeatbathCheckExact, 5)} | sampled = ${formatFixed(experiment1.singlePlaquetteHeatbathCheckSampled, 5)} | Z = ${formatFixed(experiment1.singlePlaquetteHeatbathZScore, 2)}`,
  )

  console.log('\n--- EXPERIMENT 1B: BRANCHING HYPERBOLIC COMPLEX T_b(L_5) x S^1_2 SUMMARY (b in {1, 2, 3, 4}) ---')
  console.log(
    ' b | b/phi^2 | nodes | edges | gaugeInv  | adjNorm   | quad96v144 | max|Ex-MC| | maxZ | (1-u_5)_Bess | (1-u_5)_Ex | (1-u_5)_MC | chirV_TM(proxy) | chirV_MC +/- SE     | y0_MC  | leak_MC',
  )
  for (const audit of experiment1.branchingAudits) {
    console.log(
      `${String(audit.branchingFactor).padStart(2)} | ${formatFixed(audit.branchingRatioOverPhiSquared, 4).padStart(7)} | ${String(audit.treeNodeCount).padStart(5)} | ${String(audit.treeEdgeCount).padStart(5)} | ${formatScientific(audit.localGaugeInvarianceError, 2).padStart(9)} | ${formatScientific(audit.adjointNormalizationError, 2).padStart(9)} | ${formatScientific(audit.maximumQuadratureConvergenceError, 2).padStart(10)} | ${formatFixed(audit.maximumExactVsMonteCarloDiff, 5).padStart(10)} | ${formatFixed(audit.maximumZScore, 2).padStart(4)} | ${formatFixed(audit.irStep5SinglePlaquetteBesselDisorder, 6).padStart(12)} | ${formatFixed(audit.irStep5ExactDisorder, 6).padStart(10)} | ${formatFixed(audit.irStep5MonteCarloDisorder, 6).padStart(10)} | ${formatFixed(audit.transferMatrixChirV, 4).padStart(15)} | ${formatFixed(audit.monteCarloChirV, 4)} +/- ${formatFixed(audit.monteCarloChirVStandardError, 4)} | ${formatFixed(audit.monteCarloChiralWallWeightY0, 4)} | ${formatScientific(audit.monteCarloMirrorLeakYL5, 2)}`,
    )
  }

  console.log('\n--- EXPERIMENT 1C: SHELL-BY-SHELL DUAL-METHOD TABLE (EXACT TRANSFER MATRIX VS FINITE-TREE MC) ---')
  for (const audit of experiment1.branchingAudits) {
    console.log(
      `[b = ${audit.branchingFactor}: ${audit.regimeLabel}] sweep conv (1-u_5): short=${formatFixed(audit.sweepConvergenceShortDisorderIr5, 5)} long=${formatFixed(audit.sweepConvergenceLongDisorderIr5, 5)}`,
    )
    console.log(
      '  y |    w_y     | beta_eff(y) | 1-I2/I1    | u_y (Exact) | 1-u_y (Ex) | u_y (MC +/- SE)     | |Ex-MC| |  Z   | quadErr',
    )
    for (const row of audit.shellRows) {
      console.log(
        `  ${row.shellStepY} | ${formatScientific(row.bareWarpFactor, 2).padStart(10)} | ${formatFixed(row.effectiveBeta, 4).padStart(11)} | ${formatFixed(row.singlePlaquetteBesselDisorder, 6).padStart(10)} | ${formatFixed(row.exactPlaquetteU, 6).padStart(11)} | ${formatFixed(row.exactDisorderOneMinusU, 6).padStart(10)} | ${formatFixed(row.monteCarloPlaquetteU, 6)} +/- ${formatFixed(row.monteCarloStandardError, 5)} | ${formatFixed(row.absoluteDifference, 5).padStart(7)} | ${formatFixed(row.zScore, 2).padStart(4)} | ${formatScientific(row.quadratureConvergenceErrorCoarseVsFine, 1)}`,
      )
    }
  }

  console.log('\n--- EXPERIMENT 1D: PAIRED NEGATIVE CONTROL (NON-CUMULATIVE CONSTANT MULTIPLICITY M_const = b) ---')
  console.log(' b | beta_eff(y=5) | 1-I2/I1(y=5) | 1 - u_5 (Exact) | chirV_TM(proxy)')
  for (const row of experiment1.nonCumulativeNegativeControl) {
    console.log(
      `${String(row.branchingFactor).padStart(2)} | ${formatFixed(row.irStep5EffectiveBeta, 5).padStart(13)} | ${formatFixed(row.irStep5SinglePlaquetteBesselDisorder, 6).padStart(12)} | ${formatFixed(row.irStep5ExactDisorder, 6).padStart(15)} | ${formatFixed(row.transferMatrixChirV, 4)}`,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // EXPERIMENT 2 OUTPUT
  // -----------------------------------------------------------------------------------------------
  const alg = experiment2.algebraAudit
  console.log('\n--- EXPERIMENT 2A: EXACT Spin(7) CAYLEY 4-FORM & 256-STATE CLUSTER ALGEBRA AUDIT ---')
  console.log(
    `Cayley 4-form quartets = ${alg.cayleyQuartetCount} | Single-site spectrum = {${formatFixed(alg.singleSiteBosonicEigenvalue, 2)} (7x), ${formatFixed(alg.singleSiteOddEigenvalue, 2)} (8x), +${formatFixed(alg.singleSiteGroundEigenvalue, 2)} (1x)} (err = ${formatScientific(alg.singleSiteCayleySpectrumExactError, 2)})`,
  )
  console.log(
    `Free BdG analytical cross-check err = ${formatScientific(alg.freeBdGExactCrossCheckError, 2)} | Spin(7) S^3xS^3 covariance max spectral diff = ${formatScientific(alg.spin7CovarianceMaxSpectralDiff, 2)} | max Hermiticity err = ${formatScientific(alg.maximumHermiticityError, 2)}`,
  )
  console.log(
    `Quadrature convergence (N_q = 24 vs 36) max diff = ${formatScientific(experiment2.quadratureConvergenceError24Vs36, 2)} | crossover g_c = ${formatFixed(experiment2.criticalFourFermionCrossoverG4f, 2)}`,
  )
  console.log(
    `Ordered L_5 = 6 Shamir slab physical-wall sigma_min(K) (direct LU, no K^dagger K squaring): g_mirror=2 -> ${formatScientific(alg.physicalWallFiniteSlabResidualL6, 4)} (analytic see-saw = ${formatScientific(alg.physicalWallAnalyticSeeSawResidualL6, 4)}, relDiff = ${formatScientific(alg.physicalWallSeeSawRelativeDiff, 2)}) | uncoupled g_mirror=0 -> ${formatScientific(alg.physicalWallFiniteSlabNoMirrorResidualL6, 4)}`,
  )

  console.log('\n--- EXPERIMENT 2B: EXACT 2-SITE Spin(7) MIRROR CLUSTER PHASE MAP (y_Yuk = 1.0, isolated mirror wall) ---')
  console.log(
    'y_Yuk | b_rot | g_4f | <|phi|> | chi_phi | chi_stag | <phi.phi> | m_mirror | Delta_SMG | dE_FM  | Phase',
  )
  for (const point of experiment2.twoSitePhaseMap) {
    if (point.yukawaCoupling !== 1.0) continue
    console.log(
      `${formatFixed(point.yukawaCoupling, 2).padStart(5)} | ${formatFixed(point.betaRotor, 2).padStart(5)} | ${formatFixed(point.fourFermionCoupling, 2).padStart(4)} | ${formatFixed(point.meanOrderParameterAbsPhi, 4).padStart(7)} | ${formatFixed(point.rotorSusceptibilityChiPhi, 4).padStart(7)} | ${formatFixed(point.staggeredSusceptibilityChiStag, 4).padStart(8)} | ${formatFixed(point.nearestNeighborDot, 4).padStart(9)} | ${formatFixed(point.mirrorSingleParticleGap, 4).padStart(8)} | ${formatFixed(point.singletPairingGapDeltaSmg, 4).padStart(9)} | ${formatFixed(point.ferromagneticEnergyGain, 4).padStart(6)} | ${point.phaseClassification}`,
    )
  }

  console.log('\n--- EXPERIMENT 2B-ii: SECONDARY YUKAWA SLICES (y_Yuk in {0.5, 1.5}, isolated mirror wall) ---')
  console.log(
    'y_Yuk | b_rot | g_4f | <|phi|> | chi_phi | chi_stag | m_mirror | Delta_SMG | dE_FM  | Phase',
  )
  for (const point of experiment2.twoSitePhaseMap) {
    if (point.yukawaCoupling === 1.0) continue
    console.log(
      `${formatFixed(point.yukawaCoupling, 2).padStart(5)} | ${formatFixed(point.betaRotor, 2).padStart(5)} | ${formatFixed(point.fourFermionCoupling, 2).padStart(4)} | ${formatFixed(point.meanOrderParameterAbsPhi, 4).padStart(7)} | ${formatFixed(point.rotorSusceptibilityChiPhi, 4).padStart(7)} | ${formatFixed(point.staggeredSusceptibilityChiStag, 4).padStart(8)} | ${formatFixed(point.mirrorSingleParticleGap, 4).padStart(8)} | ${formatFixed(point.singletPairingGapDeltaSmg, 4).padStart(9)} | ${formatFixed(point.ferromagneticEnergyGain, 4).padStart(6)} | ${point.phaseClassification}`,
    )
  }

  console.log('\n--- EXPERIMENT 2C: DUAL-METHOD CROSS-CHECK (EXACT 256-STATE QUADRATURE VS UNREDUCED S^3 x S^3 MC) ---')
  console.log(
    'Regime                                                      | <|phi|> Ex/MC   | chi_phi Ex / MC +/- SE     | Z_chi | m_mir Ex/MC   | dSMG Ex/MC',
  )
  for (const row of experiment2.twoSiteDualMethodCrossChecks) {
    console.log(
      `${row.label.padEnd(59)} | ${formatFixed(row.exactAbsPhi, 4)}/${formatFixed(row.monteCarloAbsPhi, 4)} | ${formatFixed(row.exactChiPhi, 4)} / ${formatFixed(row.monteCarloChiPhi, 4)} +/- ${formatFixed(row.monteCarloChiPhiStandardError, 4)} | ${formatFixed(row.chiPhiZScore, 2).padStart(5)} | ${formatFixed(row.exactMirrorGap, 3)}/${formatFixed(row.monteCarloMirrorGap, 3)} | ${formatFixed(row.exactDeltaSmg, 3)}/${formatFixed(row.monteCarloDeltaSmg, 3)}`,
    )
  }

  console.log('\n--- EXPERIMENT 2D: NON-BIPARTITE 8-SITE [2,2,2,2] D_4 MIRROR TORUS MC (1/6 PER-BOND WEIGHT, 4-BLOCK SE, 2-SITE GAP PROXIES) ---')
  console.log(
    'D_4 Mirror Lattice Regime                                      | <|phi|> +/- SE   | chi_phi +/- SE   | chi_stag +/- SE  | <phi.phi> +/- SE  | m_mir(proxy)    | dSMG(proxy)     | Acc  | Phase',
  )
  for (const row of experiment2.d4FrustratedMirrorLatticeSweep) {
    console.log(
      `${row.label.padEnd(62)} | ${formatFixed(row.meanAbsPhi, 4)} +/- ${formatFixed(row.meanAbsPhiStandardError, 4)} | ${formatFixed(row.uniformSusceptibilityChiPhi, 4)} +/- ${formatFixed(row.uniformSusceptibilityChiPhiStandardError, 4)} | ${formatFixed(row.staggeredSusceptibilityChiStag, 4)} +/- ${formatFixed(row.staggeredSusceptibilityChiStagStandardError, 4)} | ${formatFixed(row.nearestNeighborDot, 4).padStart(7)} +/- ${formatFixed(row.nearestNeighborDotStandardError, 4)} | ${formatFixed(row.bondAveragedMirrorGapProxy, 4)} +/- ${formatFixed(row.bondAveragedMirrorGapProxyStandardError, 4)} | ${formatFixed(row.bondAveragedDeltaSmgProxy, 4)} +/- ${formatFixed(row.bondAveragedDeltaSmgProxyStandardError, 4)} | ${formatFixed(row.acceptanceRate, 2)} | ${row.phaseClassification}`,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // EXPERIMENT 3 OUTPUT
  // -----------------------------------------------------------------------------------------------
  console.log('\n--- EXPERIMENT 3A: REAL QUATERNIONIC SKEW-PAIRED M = [[A,-B],[B,A]] (det(M) = Pf(J M)^2 >= 0) ---')
  console.log(
    '2n | log|Pf(JM)| | arg(Pf)   | log|det_LU| | arg(LU)   | |2lnPf-lnLU| | phErr(Pf2,LU) | |lnLU-lnQR| | ||PAP^T-LTL^T|| | det>=0?',
  )
  for (const row of experiment3.realQuaternionicSkewRows) {
    console.log(
      `${String(row.dimension2n).padStart(2)} | ${formatFixed(row.pfaffianLogMagnitude, 5).padStart(11)} | ${formatScientific(row.pfaffianPhaseRadians, 1).padStart(9)} | ${formatFixed(row.luDetLogMagnitude, 5).padStart(11)} | ${formatScientific(row.luDetPhaseRadians, 1).padStart(9)} | ${formatScientific(row.pfaffianSquaredVsLuLogError, 2).padStart(12)} | ${formatScientific(row.pfaffianSquaredVsLuPhaseError, 2).padStart(13)} | ${formatScientific(row.luVsQrLogError, 2).padStart(11)} | ${formatScientific(row.parlettReidReconstructionResidual, 2).padStart(15)} | ${row.determinantStrictlyNonNegativeReal ? 'YES' : 'NO'}`,
    )
  }

  console.log('\n--- EXPERIMENT 3B: COMPLEX KRAMERS-PAIRED M = [[A,-B*],[B,A*]] (Pf(JM) in R => det(M) >= 0) ---')
  console.log(
    '2n | log|Pf(JM)| | sin(argPf)| log|det_LU| | arg(LU)   | |2lnPf-lnLU| | phErr(Pf2,LU) | |lnLU-lnQR| | ||PAP^T-LTL^T|| | det>=0?',
  )
  for (const row of experiment3.complexQuaternionicKramersRows) {
    console.log(
      `${String(row.dimension2n).padStart(2)} | ${formatFixed(row.pfaffianLogMagnitude, 5).padStart(11)} | ${formatScientific(Math.abs(Math.sin(row.pfaffianPhaseRadians)), 1).padStart(11)} | ${formatFixed(row.luDetLogMagnitude, 5).padStart(11)} | ${formatScientific(row.luDetPhaseRadians, 1).padStart(9)} | ${formatScientific(row.pfaffianSquaredVsLuLogError, 2).padStart(12)} | ${formatScientific(row.pfaffianSquaredVsLuPhaseError, 2).padStart(13)} | ${formatScientific(row.luVsQrLogError, 2).padStart(11)} | ${formatScientific(row.parlettReidReconstructionResidual, 2).padStart(15)} | ${row.determinantStrictlyNonNegativeReal ? 'YES' : 'NO'}`,
    )
  }

  console.log('\n--- EXPERIMENT 3C: ARBITRARY REAL QUATERNIONIC M = [[A,-B],[B,A]] (det(M) = |det(A+iB)|^2 >= 0) ---')
  console.log('2n | log|det_LU| | 2*log|det(A+iB)| | relErr(LU,blk) | relErr(LU,QR) | arg(LU)   | det>0?')
  for (const row of experiment3.arbitraryRealQuaternionicRows) {
    console.log(
      `${String(row.dimension2n).padStart(2)} | ${formatFixed(row.luDetLogMagnitude, 5).padStart(11)} | ${formatFixed(row.complexBlockNormSqLogMagnitude, 5).padStart(16)} | ${formatScientific(row.luVsComplexBlockLogError, 2).padStart(14)} | ${formatScientific(row.luVsQrLogError, 2).padStart(13)} | ${formatScientific(row.luDetPhaseRadians, 1).padStart(9)} | ${row.determinantStrictlyPositiveReal ? 'YES' : 'NO'}`,
    )
  }

  console.log('\n--- EXPERIMENT 3D: GENERAL COMPLEX SKEW-SYMMETRIC A = -A^T PARLETT-REID STRESS TEST ---')
  console.log(
    '2n | log|Pf(A)|  | arg(Pf)  | log|det_LU| | arg(LU)  | |2lnPf-lnLU| | phErr(Pf2,LU) | |lnLU-lnQR| | ||PAP^T-LTL^T||',
  )
  for (const row of experiment3.arbitraryComplexSkewStressRows) {
    console.log(
      `${String(row.dimension2n).padStart(2)} | ${formatFixed(row.pfaffianLogMagnitude, 5).padStart(11)} | ${formatFixed(row.pfaffianPhaseRadians, 4).padStart(8)} | ${formatFixed(row.luDetLogMagnitude, 5).padStart(11)} | ${formatFixed(row.luDetPhaseRadians, 4).padStart(8)} | ${formatScientific(row.pfaffianSquaredVsLuLogError, 2).padStart(12)} | ${formatScientific(row.pfaffianSquaredVsLuPhaseError, 2).padStart(13)} | ${formatScientific(row.luVsQrLogError, 2).padStart(11)} | ${formatScientific(row.parlettReidReconstructionResidual, 2).padStart(15)}`,
    )
  }

  console.log('\n--- EXPERIMENT 3E: PAIRED NEGATIVE CONTROLS (KRAMERS BREAKING & SINGULAR FAIL-CLOSED) ---')
  console.log(
    'Control                                                       | 2n | log|det|  | arg(LU)   | arg(QR)   | phErr(LU,QR) | Pf2-LU err | SignProb?',
  )
  for (const row of experiment3.kramersBreakingNegativeControls) {
    const pfStr =
      row.pfaffianSquaredVsLuLogError === null
        ? 'n/a       '
        : formatScientific(
            Math.max(row.pfaffianSquaredVsLuLogError, row.pfaffianSquaredVsLuPhaseError ?? 0),
            2,
          ).padStart(10)
    console.log(
      `${row.controlLabel.padEnd(61)} | ${String(row.dimension2n).padStart(2)} | ${formatFixed(row.luDetLogMagnitude, 4).padStart(9)} | ${formatFixed(row.luDetPhaseRadians, 5).padStart(9)} | ${formatFixed(row.qrDetPhaseRadians, 5).padStart(9)} | ${formatScientific(row.luVsQrPhaseError, 2).padStart(12)} | ${pfStr} | ${row.signProblemDetected ? 'YES' : 'NO'}`,
    )
  }
  console.log(
    `Rank-deficient singular 6 x 6 skew-symmetric matrix fail-closed detection (zero clamp): ${experiment3.singularMatrixFailClosedDetected ? 'PASS (isSingular = true, logMag = -Infinity)' : 'FAIL'}`,
  )
  console.log(
    `Maximum relative error across all Experiment 3 positive dual-method checks: ${formatScientific(experiment3.maximumRelativeErrorAcrossAllPositiveTests, 2)} (bound < 1e-11)`,
  )

  // -----------------------------------------------------------------------------------------------
  // FAIL-CLOSED ASSERTIONS
  // -----------------------------------------------------------------------------------------------
  assertAllFiniteRecursive(result, 'result')

  // Parameter disclosure check
  assertCondition(
    disclosure.fittedContinuousParameterCount === 0 && disclosure.fittedDiscreteChoiceCount === 0,
    'Zero empirical parameters may be fitted in this laboratory',
  )

  // Experiment 1 assertions
  assertCondition(
    experiment1.peterWeylOrthogonalityErrorCoarse < 1e-13 &&
      experiment1.peterWeylOrthogonalityErrorFine < 1e-13 &&
      experiment1.besselAnalyticCrossCheckError < 1e-13,
    'SU(2) Peter-Weyl orthogonality (N_q=96 and N_q=144) and Miller Bessel cross-check must hold to < 1e-13',
  )
  assertCondition(
    experiment1.singlePlaquetteHeatbathZScore < 3.5,
    `Single-plaquette SU(2) heat-bath sampler must match I_2/I_1 within 3.5 sigma, got Z = ${experiment1.singlePlaquetteHeatbathZScore}`,
  )

  const auditB1 = experiment1.branchingAudits.find((item) => item.branchingFactor === 1)!
  const auditB2 = experiment1.branchingAudits.find((item) => item.branchingFactor === 2)!
  const auditB3 = experiment1.branchingAudits.find((item) => item.branchingFactor === 3)!
  const auditB4 = experiment1.branchingAudits.find((item) => item.branchingFactor === 4)!

  for (const audit of experiment1.branchingAudits) {
    assertCondition(
      audit.localGaugeInvarianceError < 1e-13 && audit.adjointNormalizationError < 1e-12,
      `Branching complex b=${audit.branchingFactor} must obey exact local SU(2) gauge invariance (< 1e-13) and tree adjoint normalization (< 1e-12), got gauge=${audit.localGaugeInvarianceError}, adj=${audit.adjointNormalizationError}`,
    )
    assertCondition(
      audit.maximumQuadratureConvergenceError < 1e-11,
      `Branching complex b=${audit.branchingFactor} quadrature N_q=96 vs 144 must converge to < 1e-11, got ${audit.maximumQuadratureConvergenceError}`,
    )
    assertCondition(
      audit.maximumExactVsMonteCarloDiff < 0.025 && audit.maximumZScore < 4.5,
      `Branching complex b=${audit.branchingFactor} exact transfer matrix vs finite-tree MC must agree (< 0.025, Z < 4.5), got diff=${audit.maximumExactVsMonteCarloDiff}, Z=${audit.maximumZScore}`,
    )
    assertCondition(
      Math.abs(audit.sweepConvergenceLongDisorderIr5 - audit.irStep5ExactDisorder) < 0.025,
      `Long-sweep MC IR disorder at b=${audit.branchingFactor} must match exact transfer matrix`,
    )
  }

  // Flat-cylinder negative control b = 1 must suffer deep IR Haar disorder, while b = 3, 4 suppress it strongly
  assertCondition(
    auditB1.irStep5ExactDisorder > 0.97 && auditB1.irStep5MonteCarloDisorder > 0.95,
    `Flat-cylinder negative control b=1 must suffer deep IR Haar disorder (> 0.95), got exact=${auditB1.irStep5ExactDisorder}, MC=${auditB1.irStep5MonteCarloDisorder}`,
  )
  assertCondition(
    auditB2.irStep5ExactDisorder < auditB1.irStep5ExactDisorder &&
      auditB3.irStep5ExactDisorder < auditB2.irStep5ExactDisorder &&
      auditB4.irStep5ExactDisorder < auditB3.irStep5ExactDisorder,
    'IR Haar disorder 1 - u_5 must decrease strictly monotonically with branching factor b = 1 -> 2 -> 3 -> 4',
  )
  assertCondition(
    auditB3.irStep5ExactDisorder < 0.16 && auditB4.irStep5ExactDisorder < 0.05,
    `Super-critical branching b = 3, 4 (> phi^2) must suppress IR disorder below 0.16 and 0.05, got b3=${auditB3.irStep5ExactDisorder}, b4=${auditB4.irStep5ExactDisorder}`,
  )
  assertCondition(
    auditB3.transferMatrixChirV < auditB1.transferMatrixChirV &&
      auditB4.transferMatrixChirV < auditB3.transferMatrixChirV &&
      auditB3.monteCarloChirV < auditB1.monteCarloChirV &&
      auditB4.monteCarloChirV < auditB3.monteCarloChirV,
    `Super-critical branching b = 3, 4 must reduce chirV relative to flat b = 1 in BOTH transfer-matrix and Monte Carlo evaluations`,
  )
  // Non-cumulative constant branching negative control must fail to prevent IR Haar disorder
  for (const row of experiment1.nonCumulativeNegativeControl) {
    assertCondition(
      row.irStep5ExactDisorder > 0.93,
      `Non-cumulative constant branching negative control b=${row.branchingFactor} must remain Haar-disordered at y=5 (> 0.93), got ${row.irStep5ExactDisorder}`,
    )
  }

  // Experiment 2 assertions
  assertCondition(
    alg.cayleyQuartetCount === 14 &&
      alg.singleSiteCayleySpectrumExactError < 1e-12 &&
      alg.freeBdGExactCrossCheckError < 1e-12 &&
      alg.spin7CovarianceMaxSpectralDiff < 1e-12 &&
      alg.maximumHermiticityError < 1e-14,
    'Spin(7) Cayley 4-form algebra (14 quartets, {+14,0,-2} spectrum), free BdG check, SO(4) covariance, and Hermiticity must hold to < 1e-12',
  )
  assertCondition(
    experiment2.quadratureConvergenceError24Vs36 < 1e-11,
    `Experiment 2 S^3 quadrature N_q=24 vs 36 must converge to < 1e-11, got ${experiment2.quadratureConvergenceError24Vs36}`,
  )
  assertCondition(
    alg.physicalWallFiniteSlabResidualL6 > 0 &&
      alg.physicalWallFiniteSlabResidualL6 < 1e-8 &&
      alg.physicalWallSeeSawRelativeDiff < 1e-4 &&
      alg.physicalWallFiniteSlabNoMirrorResidualL6 > 1000 * alg.physicalWallFiniteSlabResidualL6,
    `Ordered L_5 = 6 Shamir slab physical-wall sigma_min(K) must resolve true nonzero finite-L_5 see-saw residual matching analytic formula (< 1e-4 relDiff), got num=${alg.physicalWallFiniteSlabResidualL6}, analytic=${alg.physicalWallAnalyticSeeSawResidualL6}, relDiff=${alg.physicalWallSeeSawRelativeDiff}`,
  )

  // Negative control: beta_rotor = 0, g_4f = 0 must reproduce Smit-Swift FM phase
  const smitSwiftControl = experiment2.twoSitePhaseMap.find(
    (item) =>
      item.yukawaCoupling === 1.0 && item.betaRotor === 0.0 && item.fourFermionCoupling === 0.0,
  )!
  assertCondition(
    smitSwiftControl.phaseClassification === 'SMIT_SWIFT_FM' &&
      smitSwiftControl.rotorSusceptibilityChiPhi > 1.35 &&
      smitSwiftControl.nearestNeighborDot > 0.35 &&
      smitSwiftControl.ferromagneticEnergyGain > 3.0,
    `Negative control beta_rotor=0, g_4f=0 must reproduce Smit-Swift FM alignment, got chi_phi=${smitSwiftControl.rotorSusceptibilityChiPhi}, dot=${smitSwiftControl.nearestNeighborDot}`,
  )

  // Classifier anti-false-positive / anti-false-negative controls:
  //   (a) weak g_4f = 0.10 at beta_rotor = -2.0 must NOT be misclassified as PARAMAGNETIC_SMG
  //   (b) strong g_4f = 3.0 at beta_rotor = 0.0 must BE classified as PARAMAGNETIC_SMG
  const weakG4fControl = experiment2.twoSitePhaseMap.find(
    (item) =>
      item.yukawaCoupling === 1.0 && item.betaRotor === -2.0 && item.fourFermionCoupling === 0.1,
  )!
  const unfrustratedStrongG4f = experiment2.twoSitePhaseMap.find(
    (item) =>
      item.yukawaCoupling === 1.0 && item.betaRotor === 0.0 && item.fourFermionCoupling === 3.0,
  )!
  assertCondition(
    weakG4fControl.phaseClassification !== 'PARAMAGNETIC_SMG',
    `Weak g_4f = 0.10 at beta_rotor = -2.0 must not be misclassified as PARAMAGNETIC_SMG, got ${weakG4fControl.phaseClassification}`,
  )
  assertCondition(
    unfrustratedStrongG4f.phaseClassification === 'PARAMAGNETIC_SMG' &&
      unfrustratedStrongG4f.rotorSusceptibilityChiPhi < 1.15 &&
      unfrustratedStrongG4f.ferromagneticEnergyGain < 0.05,
    `Strong g_4f = 3.0 at beta_rotor = 0.0 must be classified as PARAMAGNETIC_SMG, got ${unfrustratedStrongG4f.phaseClassification}, chi_phi=${unfrustratedStrongG4f.rotorSusceptibilityChiPhi}`,
  )

  // Positive target: frustrated beta_rotor <= 0 + g_4f >= 1.0 must open zero-Goldstone paramagnetic SMG window
  const smgWindowPoints = experiment2.twoSitePhaseMap.filter(
    (item) =>
      item.yukawaCoupling === 1.0 &&
      item.betaRotor <= 0 &&
      item.fourFermionCoupling >= 1.0 &&
      item.phaseClassification === 'PARAMAGNETIC_SMG',
  )
  assertCondition(
    smgWindowPoints.length >= 12,
    `Expected >= 12 zero-Goldstone PARAMAGNETIC_SMG points for beta_rotor <= 0 + g_4f >= 1.0, found ${smgWindowPoints.length}`,
  )
  for (const point of smgWindowPoints) {
    assertCondition(
      point.rotorSusceptibilityChiPhi < 1.15 &&
        point.staggeredSusceptibilityChiStag <= 1.45 &&
        point.mirrorSingleParticleGap > 10.0 &&
        point.singletPairingGapDeltaSmg > 10.0 &&
        point.ferromagneticEnergyGain < 0.5,
      `Paramagnetic SMG point (beta=${point.betaRotor}, g_4f=${point.fourFermionCoupling}) must have bounded chi_phi/chi_stag, suppressed dE_FM, and large mirror & SMG gaps`,
    )
  }

  // Dual-method cross-check on unreduced 2-site S^3 x S^3 cluster
  for (const row of experiment2.twoSiteDualMethodCrossChecks) {
    assertCondition(
      Math.abs(row.exactChiPhi - row.monteCarloChiPhi) < 0.03 &&
        row.chiPhiZScore < 4.5 &&
        Math.abs(row.exactMirrorGap - row.monteCarloMirrorGap) < 0.05 &&
        Math.abs(row.exactDeltaSmg - row.monteCarloDeltaSmg) < 0.05,
      `2-site dual-method cross-check failed for "${row.label}": diffChi=${Math.abs(row.exactChiPhi - row.monteCarloChiPhi)}, Z=${row.chiPhiZScore}`,
    )
  }

  // Non-bipartite 8-site D_4 mirror rotor lattice check (1/6 per-bond weight, 4-block error bars)
  const d4SmitSwift = experiment2.d4FrustratedMirrorLatticeSweep.find(
    (item) => item.betaRotor === 0.0 && item.fourFermionCoupling === 0.0,
  )!
  const d4UnfrustratedG3 = experiment2.d4FrustratedMirrorLatticeSweep.find(
    (item) => item.betaRotor === 0.0 && item.fourFermionCoupling === 3.0,
  )!
  const d4SmgTarget = experiment2.d4FrustratedMirrorLatticeSweep.find(
    (item) => item.betaRotor === -0.5 && item.fourFermionCoupling === 1.0,
  )!
  const d4DeepFrustratedSmg = experiment2.d4FrustratedMirrorLatticeSweep.find(
    (item) => item.betaRotor === -2.0 && item.fourFermionCoupling === 3.0,
  )!
  assertCondition(
    d4SmitSwift.phaseClassification === 'SMIT_SWIFT_FM' &&
      d4SmitSwift.uniformSusceptibilityChiPhi > 1.4,
    `D_4 negative control (beta=0, g_4f=0) must enter Smit-Swift FM phase (chi_phi > 1.4), got ${d4SmitSwift.uniformSusceptibilityChiPhi}`,
  )
  assertCondition(
    d4UnfrustratedG3.phaseClassification === 'PARAMAGNETIC_SMG' &&
      d4UnfrustratedG3.uniformSusceptibilityChiPhi < 1.15 &&
      d4UnfrustratedG3.bondAveragedDeltaSmgProxy > 40.0,
    `D_4 unfrustrated control (beta=0, g_4f=3.0) must separate g_4f into PARAMAGNETIC_SMG with chi_phi < 1.15, got ${d4UnfrustratedG3.uniformSusceptibilityChiPhi}`,
  )
  assertCondition(
    d4SmgTarget.phaseClassification === 'PARAMAGNETIC_SMG' &&
      d4SmgTarget.uniformSusceptibilityChiPhi < 1.0 &&
      d4SmgTarget.staggeredSusceptibilityChiStag < 2.0 &&
      d4SmgTarget.bondAveragedMirrorGapProxy > 10.0 &&
      d4SmgTarget.bondAveragedDeltaSmgProxy > 10.0,
    `D_4 frustrated SMG point (beta=-0.5, g_4f=1.0) must sit in bounded paramagnetic SMG window`,
  )
  assertCondition(
    d4DeepFrustratedSmg.phaseClassification === 'PARAMAGNETIC_SMG' &&
      d4DeepFrustratedSmg.uniformSusceptibilityChiPhi < 0.5 &&
      d4DeepFrustratedSmg.staggeredSusceptibilityChiStag < 2.2,
    `D_4 geometric frustration at beta=-2.0, g_4f=3.0 must suppress chi_phi without diverging chi_stag`,
  )

  // Experiment 3 assertions
  assertCondition(
    experiment3.maximumRelativeErrorAcrossAllPositiveTests < 1e-11,
    `All Experiment 3 Pfaffian/LU/QR positive checks must agree to < 1e-11, got ${experiment3.maximumRelativeErrorAcrossAllPositiveTests}`,
  )
  for (const row of [
    ...experiment3.realQuaternionicSkewRows,
    ...experiment3.complexQuaternionicKramersRows,
  ]) {
    assertCondition(
      row.determinantStrictlyNonNegativeReal &&
        row.skewSymmetryError < 1e-14 &&
        row.parlettReidReconstructionResidual < 1e-12 &&
        row.pfaffianSquaredVsLuLogError < 1e-11 &&
        row.pfaffianSquaredVsLuPhaseError < 1e-11 &&
        row.luVsQrLogError < 1e-11 &&
        row.luVsQrPhaseError < 1e-11,
      `Kramers Pfaffian positivity failed for ${row.familyLabel} at 2n=${row.dimension2n}`,
    )
  }
  for (const row of experiment3.arbitraryRealQuaternionicRows) {
    assertCondition(
      row.determinantStrictlyPositiveReal &&
        row.luVsComplexBlockLogError < 1e-11 &&
        row.luVsQrLogError < 1e-11,
      `Arbitrary real quaternionic det(M) = |det(A+iB)|^2 >= 0 failed at 2n=${row.dimension2n}`,
    )
  }
  for (const row of experiment3.arbitraryComplexSkewStressRows) {
    assertCondition(
      row.skewSymmetryError < 1e-14 &&
        row.parlettReidReconstructionResidual < 1e-12 &&
        row.pfaffianSquaredVsLuLogError < 1e-11 &&
        row.pfaffianSquaredVsLuPhaseError < 1e-11 &&
        row.luVsQrLogError < 1e-11 &&
        row.luVsQrPhaseError < 1e-11,
      `General complex skew-symmetric Parlett-Reid check failed at 2n=${row.dimension2n}`,
    )
  }
  for (const row of experiment3.kramersBreakingNegativeControls) {
    assertCondition(
      row.signProblemDetected && row.luVsQrPhaseError < 1e-11,
      `Kramers-breaking negative control must detect genuine sign problem for "${row.controlLabel}" at 2n=${row.dimension2n}`,
    )
    if (row.pfaffianSquaredVsLuLogError !== null && row.pfaffianSquaredVsLuPhaseError !== null) {
      assertCondition(
        row.pfaffianSquaredVsLuLogError < 1e-11 && row.pfaffianSquaredVsLuPhaseError < 1e-11,
        `Skew-symmetric Kramers-breaking control must still satisfy Pf(J M')^2 = det(M') to < 1e-11 at 2n=${row.dimension2n}`,
      )
    }
  }
  assertCondition(
    experiment3.singularMatrixFailClosedDetected,
    'Rank-deficient singular skew-symmetric matrix must trigger fail-closed isSingular diagnostic with zero clamping',
  )

  // Runtime budget check (< 12.0 s)
  assertCondition(
    elapsedSeconds < 12.0,
    `Runtime exceeded 12.0 s budget: ${elapsedSeconds.toFixed(3)} s`,
  )

  console.log('\n====================================================================================================')
  console.log(
    `SUMMARY: ${failedAssertionCount === 0 ? 'ALL ASSERTIONS PASSED' : `${failedAssertionCount} FAILURES`} (${passedAssertionCount} passed, ${failedAssertionCount} failed) | runtime = ${formatFixed(elapsedSeconds, 3)} s`,
  )
  console.log('====================================================================================================')

  if (failedAssertionCount > 0) {
    process.exitCode = 1
  }
}

main()

export {}
