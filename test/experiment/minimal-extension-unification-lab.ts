// =================================================================================================
// EXECUTABLE QUANTITATIVE LABORATORY RUNNER: MINIMAL EXTENSION UNIFICATION (U_ext OVER BARE U_0)
// =================================================================================================
//
// Run directly with zero external dependencies:
//   node --experimental-strip-types test/experiment/minimal-extension-unification-lab.ts
// =================================================================================================

import {
  EMPIRICAL_ANCHORS,
  runMinimalExtensionUnificationLab,
} from '../../code/physics/minimal-extension-unification-lab.ts'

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

function formatSignedPercent(value: number): string {
  const sign = value >= 0 ? '+' : ''
  return `${sign}${value.toFixed(2)}%`
}

function main(): void {
  const startedMilliseconds = performance.now()
  const report = runMinimalExtensionUnificationLab()
  const { probeOne, probeTwo, probeThree, probeFour } = report

  // Fail-closed mathematical invariant assertions
  assertExact(
    probeOne.totalReductionDifferences === 0,
    `U_ext(trivial links) differed from bare U_0: diff=${probeOne.totalReductionDifferences}`,
  )
  assertExact(
    probeOne.reductionRows.every((row) => row.unitNormExact && row.reversalDifference === 0),
    'Probe 1 reduction suite failed exact unitarity or reversibility',
  )
  assertExact(
    probeOne.activeLinkUnitaryExact &&
      probeOne.activeLinkReversalDifferences === 0 &&
      probeOne.activeLinkGaugeCovarianceDifferences === 0 &&
      probeOne.activeLinkHolonomyResponseDifferences > 0,
    'Probe 1 active Spin(4) x G_SM link verification failed',
  )
  assertExact(
    probeOne.d4FourthOrderIsotropyDefect < 1e-14,
    `D_4 4th-order isotropy defect too large: ${probeOne.d4FourthOrderIsotropyDefect}`,
  )
  assertExact(
    Math.abs(probeOne.cubicZ4CoefficientAtOrder2 - 1 / 32) < 1e-4 &&
      Math.abs(probeOne.d4CoefficientAtOrder4 - 1 / 5760) < 1e-6,
    'Lattice dispersion asymptotic coefficient calibration failed',
  )
  assertExact(probeOne.brackets10To122, '18^97 < 10^122 < 18^98 bracket failed')

  assertExact(
    probeTwo.orthoplexBankCount === 3 &&
      probeTwo.orthoplexAxisDisjointCount === 12 &&
      probeTwo.orthoplexPairwiseOrthogonalityError < 1e-14,
    'Native 24 = 8 + 8 + 8 orthoplex bank decomposition check failed',
  )
  assertExact(
    probeTwo.totalExactReversalDifferences === 0,
    `Aperiodic W(F_4)+Hurwitz reversal failed: diff=${probeTwo.totalExactReversalDifferences}`,
  )
  assertExact(
    probeTwo.floatUnitNormDriftAt10000 < 1e-13,
    `Float unit quaternion norm drift exceeded tolerance: ${probeTwo.floatUnitNormDriftAt10000}`,
  )
  assertExact(
    Math.abs(probeTwo.worstCaseSym2BoundaryCoefficient - 1.0) < 1e-12,
    `Worst-case Sym^2_0 boundary coefficient should equal 1.0 (got ${probeTwo.worstCaseSym2BoundaryCoefficient})`,
  )
  assertExact(
    probeTwo.epochAlignedRows.every(
      (row) => row.aperiodicHurwitzSym2 < 1e-13 && row.aperiodicHurwitzSym4 < 1e-13,
    ),
    'Epoch-aligned 12-beat W(F_4)+Hurwitz Sym^2_0 or Sym^4_0 cancellation failed',
  )
  assertExact(
    probeTwo.epochAlignedRows[probeTwo.epochAlignedRows.length - 1]!.aperiodicHurwitzRank6U6 < 0.15,
    'Sturmian Hurwitz SO(4) clocking did not erode the periodic W(F_4) rank-6 U_6 = 1.0 floor',
  )

  assertExact(
    probeThree.modularSCovarianceError < 1e-13 && probeThree.modularTCovarianceError < 1e-13,
    `Gamma_3 modular covariance failed: S=${probeThree.modularSCovarianceError}, T=${probeThree.modularTCovarianceError}`,
  )
  assertExact(
    probeThree.smTwoLoopMatrixVerificationError < 1e-13,
    `SM 2-loop Machacek-Vaughn beta matrix check failed: err=${probeThree.smTwoLoopMatrixVerificationError}`,
  )
  assertExact(
    probeThree.unificationBenchmarks[0]!.couplingMissAtGut < 1e-4,
    'Minimal Spin(10) -> G_PS -> G_SM unification solver did not converge',
  )

  console.log('=================================================================================================')
  console.log('MINIMAL EXTENSION UNIFICATION LABORATORY (U_ext OVER BARE U_0)')
  console.log('=================================================================================================')
  console.log(
    `Anchors: M_Pl=${EMPIRICAL_ANCHORS.planckMassGeV.toExponential(5)} GeV, ` +
      `M_Pl,red=${EMPIRICAL_ANCHORS.reducedPlanckMassGeV.toExponential(5)} GeV, ` +
      `v=${EMPIRICAL_ANCHORS.electroweakVevGeV.toFixed(3)} GeV, ` +
      `Crab=${EMPIRICAL_ANCHORS.crabLorentzBound.toExponential(0)}, ` +
      `Biref=${EMPIRICAL_ANCHORS.vacuumBirefringenceBound.toExponential(0)}`,
  )

  // -----------------------------------------------------------------------------------------------
  // PROBE 1 OUTPUT
  // -----------------------------------------------------------------------------------------------
  console.log('\n--- PROBE 1: UNIFIED Spin(4) x G_SM LINK REGISTER + FIXED CUTOFF a = l_Pl ---')
  console.log('\n1A. Exact Reduction U_ext[U_e = (1,1)] === U_0 (exact BigInt Z[zeta_9][1/6]):')
  console.log(
    `${padRight('Test State', 48)} ${padLeft('Diff(U0)', 9)} ${padLeft('UnitNorm', 9)} ${padLeft('RevDiff', 8)} ${padLeft('Branches', 9)}`,
  )
  for (const row of probeOne.reductionRows) {
    console.log(
      `${padRight(row.label, 48)} ${padLeft(String(row.differenceFromBareU0), 9)} ${padLeft(String(row.unitNormExact), 9)} ${padLeft(String(row.reversalDifference), 8)} ${padLeft(String(row.branchCount), 9)}`,
    )
  }
  console.log(
    `Active link check (2T_L x 2T_R x W_2 x U(1)_Y): unitary=${probeOne.activeLinkUnitaryExact}, ` +
      `revDiff=${probeOne.activeLinkReversalDifferences}, ` +
      `gaugeCovDiff=${probeOne.activeLinkGaugeCovarianceDifferences}, ` +
      `holonomyResponseDiff=${probeOne.activeLinkHolonomyResponseDifferences} (>0)`,
  )

  console.log('\n1B. Fixed-Cutoff a = l_Pl Tree-Level Anisotropy: D_4 (1/5760)(E/M_Pl)^4 vs Z^4 (1/32)(E/M_Pl)^2:')
  console.log(
    `Calibrated from root sums: D_4 rank-4 isotropy defect=${probeOne.d4FourthOrderIsotropyDefect.toExponential(2)}, ` +
      `c_Z4=${probeOne.cubicZ4CoefficientAtOrder2.toFixed(6)} (1/32=${(1 / 32).toFixed(6)}), ` +
      `c_D4=${probeOne.d4CoefficientAtOrder4.toFixed(8)} (1/5760=${(1 / 5760).toFixed(8)})`,
  )
  console.log(
    `${padRight('Physical Scale', 34)} ${padLeft('E (GeV)', 11)} ${padLeft('Z^4 O(E^2)', 12)} ${padLeft('D_4 O(E^4)', 12)} ${padLeft('D_4 Gain', 12)} ${padLeft('D_4 / Crab', 12)}`,
  )
  for (const row of probeOne.cutoffRows) {
    console.log(
      `${padRight(row.label, 34)} ` +
        `${padLeft(row.energyGeV.toExponential(2), 11)} ` +
        `${padLeft(row.cubicZ4Anisotropy.toExponential(2), 12)} ` +
        `${padLeft(row.d4Anisotropy.toExponential(2), 12)} ` +
        `${padLeft(row.d4ImprovementFactor.toExponential(2) + 'x', 12)} ` +
        `${padLeft(row.ratioToCrabBound.toExponential(2), 12)}`,
    )
  }

  console.log('\n1C. Discrete Dyadic Blocking Depths k = log_2(M_Pl / mu) & {3,4,3,4} Cusp Horizon:')
  console.log(
    `${padRight('Scale', 30)} ${padLeft('mu (GeV)', 11)} ${padLeft('k(M_Pl)', 9)} ${padLeft('k(M_Pl,r)', 10)}  Note`,
  )
  for (const row of probeOne.scaleDepthRows) {
    console.log(
      `${padRight(row.label, 30)} ` +
        `${padLeft(row.scaleGeV.toExponential(3), 11)} ` +
        `${padLeft(row.stepsFromPlanckMass.toFixed(2), 9)} ` +
        `${padLeft(row.stepsFromReducedPlanckMass.toFixed(2), 10)}  ${row.physicalInterpretation}`,
    )
  }
  console.log(
    `Planck 2018 Lambda_0 = ${probeOne.cosmologicalLambdaGeV2.toExponential(4)} GeV^2 -> ` +
      `M_Pl^2 / Lambda_0 = ${probeOne.planckSqOverLambda.toExponential(4)} (log_18 = ${probeOne.cuspDepthFromLambda.toFixed(3)}), ` +
      `M_Pl^4 / rho_Lambda = ${probeOne.planckFourthOverRhoLambda.toExponential(4)} (log_18 = ${probeOne.cuspDepthFromRhoLambda.toFixed(3)})`,
  )
  console.log(
    `Cusp bracket check: 18^97 = ${probeOne.power18To97.toExponential(4)} < 1e122 < 18^98 = ${probeOne.power18To98.toExponential(4)} (brackets=${probeOne.brackets10To122})`,
  )

  // -----------------------------------------------------------------------------------------------
  // PROBE 2 OUTPUT
  // -----------------------------------------------------------------------------------------------
  console.log('\n--- PROBE 2: MEMORYLESS-REVERSIBLE APERIODIC W(F_4) / HURWITZ arctan(2) CLOCKING ---')
  console.log(
    `Orthoplex banks: ${probeTwo.orthoplexBankCount} banks x 4 orthonormal axes = ${probeTwo.orthoplexAxisDisjointCount} antipodal lines (24 roots), ` +
      `maxOrthoErr=${probeTwo.orthoplexPairwiseOrthogonalityError.toExponential(2)}, ` +
      `exactBigIntRevDiff=${probeTwo.totalExactReversalDifferences}, ` +
      `unitNormDrift@10000=${probeTwo.floatUnitNormDriftAt10000.toExponential(2)}`,
  )
  console.log('\n2A. Arbitrary Beat Horizons N = 10, 100, 1000, 10000 (non-multiples of 12):')
  console.log(
    `${padLeft('N', 6)} ${padLeft('Fix Sym2', 10)} ${padLeft('Fix Sym4', 10)} ${padLeft('Z4 Sym4', 10)} ${padLeft('WF4 Sym2', 11)} ${padLeft('WF4 U6', 9)} ${padLeft('Hurw Sym2', 11)} ${padLeft('Hurw Sym4', 11)} ${padLeft('Hurw U6', 10)} ${padLeft('Rev', 4)}`,
  )
  for (const row of probeTwo.horizons) {
    console.log(
      `${padLeft(String(row.beats), 6)} ` +
        `${padLeft(row.fixedClockSym2.toFixed(4), 10)} ` +
        `${padLeft(row.fixedClockSym4.toFixed(4), 10)} ` +
        `${padLeft(row.singleOrthoplexSym4.toFixed(4), 10)} ` +
        `${padLeft(row.periodicWf4Sym2.toExponential(2), 11)} ` +
        `${padLeft(row.periodicWf4Rank6U6.toFixed(4), 9)} ` +
        `${padLeft(row.aperiodicHurwitzSym2.toExponential(2), 11)} ` +
        `${padLeft(row.aperiodicHurwitzSym4.toExponential(2), 11)} ` +
        `${padLeft(row.aperiodicHurwitzRank6U6.toExponential(2), 10)} ` +
        `${padLeft(String(row.aperiodicExactReversalDifferences), 4)}`,
    )
  }

  console.log('\n2B. Worst-Case Non-Multiple-of-4 Horizons N = 10, 102, 1002, 10002 (N mod 4 = 2):')
  console.log(
    `Exact boundary envelope coefficients: C_rem(Sym^2_0) = ${probeTwo.worstCaseSym2BoundaryCoefficient.toFixed(6)} (exact 1.0), ` +
      `C_rem(Sym^4_0) = ${probeTwo.worstCaseSym4BoundaryCoefficient.toFixed(6)} (exact sqrt(2) = ${Math.SQRT2.toFixed(6)})`,
  )
  console.log(
    `${padLeft('N', 6)} ${padLeft('WF4 Sym2', 11)} ${padLeft('WF4 Sym4', 11)} ${padLeft('WF4 U6', 9)} ${padLeft('Hurw Sym2', 11)} ${padLeft('Hurw Sym4', 11)} ${padLeft('Hurw U6', 10)}`,
  )
  for (const row of probeTwo.worstCaseNonMultipleOf4Rows) {
    console.log(
      `${padLeft(String(row.beats), 6)} ` +
        `${padLeft(row.periodicWf4Sym2.toExponential(2), 11)} ` +
        `${padLeft(row.periodicWf4Sym4.toExponential(2), 11)} ` +
        `${padLeft(row.periodicWf4Rank6U6.toFixed(4), 9)} ` +
        `${padLeft(row.aperiodicHurwitzSym2.toExponential(2), 11)} ` +
        `${padLeft(row.aperiodicHurwitzSym4.toExponential(2), 11)} ` +
        `${padLeft(row.aperiodicHurwitzRank6U6.toExponential(2), 10)}`,
    )
  }

  console.log('\n2C. Epoch-Aligned Beat Horizons N = 12, 120, 1200, 9996 (multiples of 12):')
  console.log(
    `${padLeft('N', 6)} ${padLeft('WF4 Sym2', 11)} ${padLeft('WF4 Sym4', 11)} ${padLeft('WF4 U6', 9)} ${padLeft('Hurw Sym2', 11)} ${padLeft('Hurw Sym4', 11)} ${padLeft('Hurw U6', 10)}`,
  )
  for (const row of probeTwo.epochAlignedRows) {
    console.log(
      `${padLeft(String(row.beats), 6)} ` +
        `${padLeft(row.periodicWf4Sym2.toExponential(2), 11)} ` +
        `${padLeft(row.periodicWf4Sym4.toExponential(2), 11)} ` +
        `${padLeft(row.periodicWf4Rank6U6.toFixed(4), 9)} ` +
        `${padLeft(row.aperiodicHurwitzSym2.toExponential(2), 11)} ` +
        `${padLeft(row.aperiodicHurwitzSym4.toExponential(2), 11)} ` +
        `${padLeft(row.aperiodicHurwitzRank6U6.toExponential(2), 10)}`,
    )
  }

  console.log('\n2D. Empirical Bound Comparison (Fixed Clock O_h x Z_t vs Aperiodic W(F_4) + Hurwitz):')
  for (const comparison of probeTwo.boundComparisons) {
    console.log(`  * ${comparison.boundName}`)
    console.log(
      `    Fixed O_h x Z_t 1-loop: ${comparison.fixedClockOneLoopEstimate.toExponential(2)} ` +
        `(${comparison.fixedClockViolationFactor.toExponential(2)}x ABOVE bound -> EXCLUDED)`,
    )
    console.log(
      `    Aperiodic over N_phys=${comparison.physicalCoherentBeats.toExponential(2)} beats: ` +
        `${comparison.aperiodicTimeAveragedOneLoopEstimate.toExponential(2)} ` +
        `(${comparison.aperiodicMarginFactor.toExponential(2)}x BELOW bound)`,
    )
    console.log(`    Caveat: ${comparison.honestCaveat}`)
  }

  // -----------------------------------------------------------------------------------------------
  // PROBE 3 OUTPUT
  // -----------------------------------------------------------------------------------------------
  console.log('\n--- PROBE 3: ZERO-HYPE MODULAR-FLAVOR (Gamma_3 = A_4 / 2T) & 2-LOOP Spin(10) SCAN ---')
  console.log(
    `Modular covariance check: S_err=${probeThree.modularSCovarianceError.toExponential(2)}, ` +
      `T_err=${probeThree.modularTCovarianceError.toExponential(2)}, ` +
      `SM 2-loop beta check err=${probeThree.smTwoLoopMatrixVerificationError.toExponential(2)}`,
  )
  console.log(
    `Exact fixed-point bare M_nu (sin^2 th13, th12, th23): ` +
      `tau=omega -> (${probeThree.bareWeinbergAtExactOmega.map((v) => v.toFixed(4)).join(', ')}), ` +
      `tau=i -> (${probeThree.bareWeinbergAtExactI.map((v) => v.toFixed(4)).join(', ')})`,
  )

  console.log('\n3A. Geometric Departures eps near tau = omega and tau = i (zero fitted couplings):')
  console.log(
    `${padRight('eps', 11)} ${padLeft('eps', 8)} ${padLeft('eps^2', 9)} ${padLeft('|u_om|', 8)} ${padLeft('|u_i|', 8)} ${padLeft('d(mu/tau)', 10)} ${padLeft('d(e/mu)', 10)} ${padLeft('d(V_us)', 10)} ${padLeft('om s13^2', 9)} ${padLeft('i s13^2', 9)}`,
  )
  for (const row of probeThree.departureRows) {
    console.log(
      `${padRight(row.epsilonLabel, 11)} ` +
        `${padLeft(row.epsilonValue.toFixed(5), 8)} ` +
        `${padLeft(row.epsilonSquared.toFixed(5), 9)} ` +
        `${padLeft(row.cayleySpurionAtOmega.toFixed(5), 8)} ` +
        `${padLeft(row.cayleySpurionAtI.toFixed(5), 8)} ` +
        `${padLeft(formatSignedPercent(row.residualMuOverTauFromEpsilonPct), 10)} ` +
        `${padLeft(formatSignedPercent(row.residualElectronOverMuonFromEpsilonSqPct), 10)} ` +
        `${padLeft(formatSignedPercent(row.residualCabibboFromEpsilonPct), 10)} ` +
        `${padLeft(row.bareWeinbergAtOmegaSinSq13.toFixed(4), 9)} ` +
        `${padLeft(row.bareWeinbergAtISinSq13.toFixed(4), 9)}`,
    )
  }

  console.log('\n3B. Honest Best-Candidate Audit vs PDG 2026 Targets (near-hits AND failures):')
  console.log(
    `${padRight('Observable', 34)} ${padLeft('PDG 2026', 9)} ${padRight('  Best Candidate', 34)} ${padLeft('Value', 9)} ${padLeft('RelErr', 9)}  Verdict`,
  )
  for (const summary of probeThree.targetSummaries) {
    console.log(
      `${padRight(summary.observable, 34)} ` +
        `${padLeft(summary.pdg2026Value.toFixed(5), 9)} ` +
        `${padRight('  ' + summary.bestCandidateLabel, 34)} ` +
        `${padLeft(summary.bestCandidateValue.toFixed(5), 9)} ` +
        `${padLeft(formatSignedPercent(summary.relativeErrorPct), 9)}  ${summary.verdict}`,
    )
  }

  console.log('\n3C. Exact 2-Loop Spin(10) -> G_PS -> G_SM Gauge Unification Benchmarks:')
  console.log(
    `${padRight('Model', 60)} ${padLeft('lg(M_PS)', 9)} ${padLeft('lg(M_GUT)', 10)} ${padLeft('a_GUT^-1', 9)} ${padLeft('Miss', 8)} ${padLeft('40..46', 7)} ${padLeft('p-safe', 7)}`,
  )
  for (const row of probeThree.unificationBenchmarks) {
    console.log(
      `${padRight(row.modelName, 60)} ` +
        `${padLeft(row.log10PatiSalamScaleGeV === null ? 'n/a' : row.log10PatiSalamScaleGeV.toFixed(2), 9)} ` +
        `${padLeft(row.log10GutScaleGeV.toFixed(2), 10)} ` +
        `${padLeft(row.inverseAlphaGut.toFixed(2), 9)} ` +
        `${padLeft(row.couplingMissAtGut.toExponential(1), 8)} ` +
        `${padLeft(String(row.insideWindow40To46), 7)} ` +
        `${padLeft(String(row.protonDecaySafeAbove1e15Point5), 7)}`,
    )
  }

  console.log('\n3D. Candidate Discrete Geometric Invariants vs Minimal 2-Loop alpha_GUT^-1:')
  console.log(
    `${padRight('Candidate Invariant', 50)} ${padLeft('Value', 6)} ${padLeft('RelErr', 9)}  Classification`,
  )
  for (const row of probeThree.couplingCandidates) {
    console.log(
      `${padRight(row.label, 50)} ` +
        `${padLeft(row.numericValue.toFixed(1), 6)} ` +
        `${padLeft(formatSignedPercent(row.relativeErrorVsMinimalPsPct), 9)}  ${row.status}`,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // PROBE 4 OUTPUT
  // -----------------------------------------------------------------------------------------------
  console.log('\n--- PROBE 4: HONEST UNIFIED 6-WALL ARCHITECTURE SCORECARD (U_ext vs BARE U_0) ---')
  console.log(
    `Summary counts: CLOSED_AT_CUTOFF=${probeFour.summaryCounts.closedAtCutoff}, ` +
      `NARROWED=${probeFour.summaryCounts.narrowed}, ` +
      `STILL_OPEN=${probeFour.summaryCounts.stillOpen}`,
  )
  for (const wall of probeFour.walls) {
    console.log(`\n[Wall ${wall.wallId}] ${wall.wallName}`)
    console.log(`  Bare U_0 -> U_ext : ${wall.bareU0Status} -> ${wall.unifiedUExtStatus}`)
    console.log(`  Unlocked by U_ext : ${wall.whatChangesUnderUExt}`)
    console.log(`  Still open        : ${wall.whatStillRefusesToClose}`)
  }

  const elapsedMilliseconds = performance.now() - startedMilliseconds
  console.log(
    `\nALL ASSERTIONS PASSED (${elapsedMilliseconds.toFixed(1)} ms, zero external dependencies, 100% deterministic)`,
  )
}

main()
