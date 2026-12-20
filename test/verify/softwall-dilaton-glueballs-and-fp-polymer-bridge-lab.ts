// =================================================================================================
// VERIFIER: SOFT-WALL DILATON GLUEBALL SPECTRUM ON {3, 3, 3, 4, 3}, EXACT D_4 PLAQUETTE CONFLICT
// GRAPH FERNANDEZ-PROCACCI CLUSTER EXPANSION, AND MIXED-ACTION / HEAT-KERNEL DECIMATION BRIDGE
// =================================================================================================
//
// Standalone, 100% deterministic (zero Math.random, zero Date.now in output, zero PRNGs),
// strict TypeScript clean, fast (< 12 s runtime budget), fail-closed across every mathematical
// and physical gate.
//
// Usage:
//   npx tsx --tsconfig tsconfig.json test/verify/softwall-dilaton-glueballs-and-fp-polymer-bridge-lab.ts
// =================================================================================================

import { createHash } from 'node:crypto'
import {
  CERTIFIED_D4_WINDOW_BENCHMARKS,
  GLUEBALL_LATTICE_BENCHMARKS,
  runSoftWallDilatonAndFpPolymerBridgeLab,
} from '../../code/physics/softwall-dilaton-glueballs-and-fp-polymer-bridge-lab'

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
  const startTotal = performance.now()
  const result = runSoftWallDilatonAndFpPolymerBridgeLab()
  const elapsedSeconds = (performance.now() - startTotal) / 1000
  const resultDigest = createHash('sha256').update(JSON.stringify(result)).digest('hex')

  const { experiment1, experiment2, experiment3, disclosure } = result

  console.log(
    '====================================================================================================',
  )
  console.log(
    'SOFT-WALL DILATON GLUEBALLS ON {3,3,3,4,3} & EXACT D_4 FERNANDEZ-PROCACCI POLYMER BRIDGE LAB',
  )
  console.log(
    '====================================================================================================',
  )
  console.log(`Deterministic payload SHA-256: ${resultDigest}`)
  console.log(
    `Geometry check: phi=${formatFixed(result.geometryConstantsCheck.phi, 12)} | w=${formatFixed(result.geometryConstantsCheck.warpContractionW, 12)} | d_cell=${formatFixed(result.geometryConstantsCheck.cellStepD, 12)} | cosh(d_cell)=${formatFixed(result.geometryConstantsCheck.coshCellStepD, 12)}`,
  )

  // -----------------------------------------------------------------------------------------------
  // EXPERIMENT 1 OUTPUT
  // -----------------------------------------------------------------------------------------------
  console.log('\n--- EXPERIMENT 1A: STEP CONVERGENCE (N_z = 120, 240, 480) & DUAL-METHOD CROSS-CHECK ---')
  console.log(
    'Channel                           | n | Analytic |  FD(120) |  FD(240) |  FD(480) | RichRatio | FD480 relErr | Numerov  | Num relErr',
  )
  for (const row of experiment1.stepConvergenceTable) {
    console.log(
      `${row.label.padEnd(33)} | ${row.modeIndex} | ${formatFixed(row.analyticMassSquared, 4).padStart(8)} | ${formatFixed(row.finiteDifference120, 5).padStart(8)} | ${formatFixed(row.finiteDifference240, 5).padStart(8)} | ${formatFixed(row.finiteDifference480, 5).padStart(8)} | ${formatFixed(row.richardsonRatio, 4).padStart(9)} | ${formatScientific(row.relativeError480VsAnalytic, 2).padStart(12)} | ${formatFixed(row.numerovMassSquared, 5).padStart(8)} | ${formatScientific(row.relativeErrorNumerovVsAnalytic, 2).padStart(10)}`,
    )
  }
  console.log(
    `Max FD eigenvector residual = ${formatScientific(experiment1.maximumFdEigenvectorResidual, 2)} | Max Numerov Wronskian mismatch = ${formatScientific(experiment1.maximumNumerovWronskianMismatch, 2)}`,
  )

  console.log('\n--- EXPERIMENT 1B: LINEAR REGGE TRAJECTORY VS HARD-WALL c=0 NEGATIVE CONTROL ---')
  const swRegge = experiment1.softWallReggeAudit
  const hw = experiment1.hardWallNegativeControl
  const hwRegge = hw.pureAdsReggeAudit
  console.log(
    `Soft-wall 0++ m_n^2 (n=0..4): [${swRegge.eigenvaluesMassSquared.map((v) => formatFixed(v, 4)).join(', ')}] | Delta(m^2)=[${swRegge.firstDifferencesDeltaMassSquared.map((v) => formatFixed(v, 4)).join(', ')}] | max|Delta^2|=${formatScientific(swRegge.maximumSecondDifferenceMagnitude, 2)} | slope=${formatFixed(swRegge.linearReggeSlope, 5)} | R^2=${formatFixed(swRegge.linearReggeRSquared, 8)}`,
  )
  console.log(
    `Hard-wall c=0 m_n^2 (n=0..4): [${hwRegge.eigenvaluesMassSquared.map((v) => formatFixed(v, 2)).join(', ')}] | Delta(m^2)=[${hwRegge.firstDifferencesDeltaMassSquared.map((v) => formatFixed(v, 2)).join(', ')}] | max|Delta^2|=${formatFixed(hwRegge.maximumSecondDifferenceMagnitude, 4)} | R^2=${formatFixed(hwRegge.linearReggeRSquared, 6)}`,
  )
  console.log(
    `Hard-wall c=0 Bessel zeros: j_{2,1}=${formatFixed(hw.pureAdsJ2FirstComputed, 5)} (exact ${formatFixed(hw.pureAdsJ2FirstExact, 5)}, err=${formatScientific(hw.pureAdsJ2FirstRelErr, 2)}) | j_{2,2}=${formatFixed(hw.pureAdsJ2SecondComputed, 5)} (exact ${formatFixed(hw.pureAdsJ2SecondExact, 5)}, err=${formatScientific(hw.pureAdsJ2SecondRelErr, 2)}) | j_{4,1}=${formatFixed(hw.pureAdsJ4FirstComputed, 5)} (exact ${formatFixed(hw.pureAdsJ4FirstExact, 5)}, err=${formatScientific(hw.pureAdsJ4FirstRelErr, 2)})`,
  )
  console.log(
    `RG-weighted hard-wall {3,3,3,4,3} y_IR=45 control: 2++/0++=${formatFixed(hw.rgHardWallDepth45TensorOverScalar, 4)} | 0++*/0++=${formatFixed(hw.rgHardWallDepth45ExcitedOverScalar, 4)} | 1--/0++=${formatFixed(hw.rgHardWallDepth45OdderonOverScalar, 4)}`,
  )

  console.log('\n--- EXPERIMENT 1C: SOFT-WALL GLUEBALL RATIOS WITH (k_continuous, k_discrete) DISCLOSURE ---')
  console.log(
    'Model                                                        | (kc,kd) | 2++/0++ | 0++*/0++ | 1+-/0++ | 1--(D6) | 1--(D8) | DualErr   | Deg?',
  )
  for (const row of experiment1.modelComparisonTable) {
    console.log(
      `${row.modelName.padEnd(60)} | (${row.kContinuous},${row.kDiscrete})   | ${formatFixed(row.ratioTensorOverScalar, 4).padStart(7)} | ${formatFixed(row.ratioExcitedScalarOverScalar, 4).padStart(8)} | ${formatFixed(row.ratioAxial1pmOverScalar, 4).padStart(7)} | ${formatFixed(row.ratioOdderonDelta6OverScalar, 4).padStart(7)} | ${formatFixed(row.ratioOdderonDelta8OverScalar, 4).padStart(7)} | ${formatScientific(row.dualMethodMaximumRelativeError, 2).padStart(9)} | ${row.scalar2ppDegenerate ? 'YES' : 'no '}`,
    )
  }
  console.log(
    `Lattice QCD benchmarks (Morningstar-Peardon 1999): 2++/0++ in [${GLUEBALL_LATTICE_BENCHMARKS.tensorOverScalarMinimum}, ${GLUEBALL_LATTICE_BENCHMARKS.tensorOverScalarMaximum}] | 0++*/0++ in [${GLUEBALL_LATTICE_BENCHMARKS.excitedScalarOverScalarMinimum}, ${GLUEBALL_LATTICE_BENCHMARKS.excitedScalarOverScalarMaximum}] | 1+-/0++ = ${GLUEBALL_LATTICE_BENCHMARKS.axialVector1pmOverScalarReference} | 1--/0++ = ${GLUEBALL_LATTICE_BENCHMARKS.odderon1mmOverScalarReference}`,
  )
  console.log(
    `Calibrated 1-param backreaction shift p_0 = ${formatFixed(experiment1.continuousCurvatureShiftCalibratedP0, 6)}`,
  )

  console.log('\n--- EXPERIMENT 1D: NON-ANALYTIC {3,3,3,4,3} DISCRETE WARPED METRIC PERTURBATION ---')
  console.log(
    'eps_cell | 0++ FD120 | 0++ FD240 | 0++ FD480 | RichRatio | 0++ Numerov | FD/NumErr | 0++* FD480 | 0++* Num  | 0++* Err  | 1-- FD480 | 1-- Num   | 1-- Err   | 0++*/0++ | 1--/0++ | Regge R^2',
  )
  for (const row of experiment1.discreteHoneycombPerturbationTable) {
    console.log(
      `${formatFixed(row.epsilonCell, 2).padStart(8)} | ${formatFixed(row.scalar0ppFd120, 5).padStart(9)} | ${formatFixed(row.scalar0ppFd240, 5).padStart(9)} | ${formatFixed(row.scalar0ppFd480, 5).padStart(9)} | ${formatFixed(row.scalar0ppRichardsonRatio, 4).padStart(9)} | ${formatFixed(row.scalar0ppNumerov, 5).padStart(11)} | ${formatScientific(row.scalar0ppFdVsNumerovRelErr, 2).padStart(9)} | ${formatFixed(row.excited0ppFd480, 5).padStart(10)} | ${formatFixed(row.excited0ppNumerov, 5).padStart(9)} | ${formatScientific(row.excited0ppFdVsNumerovRelErr, 2).padStart(9)} | ${formatFixed(row.odderon1mmFd480, 5).padStart(9)} | ${formatFixed(row.odderon1mmNumerov, 5).padStart(9)} | ${formatScientific(row.odderon1mmFdVsNumerovRelErr, 2).padStart(9)} | ${formatFixed(row.ratioExcitedScalarOverScalar, 4).padStart(8)} | ${formatFixed(row.ratioOdderonOverScalar, 4).padStart(7)} | ${formatFixed(row.reggeLinearRSquared, 6).padStart(9)}`,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // EXPERIMENT 2 OUTPUT
  // -----------------------------------------------------------------------------------------------
  console.log('\n--- EXPERIMENT 2A: EXACT D_4 PLAQUETTE GEOMETRY & HAAR-CLOSED SMALL CLUSTERS ---')
  console.log(
    `D_4 minimal vectors = ${experiment2.d4MinimalVectorCount} | triangles/edge = ${experiment2.d4TrianglesPerEdge} | triangles/vertex = ${experiment2.d4TrianglesPerVertex} | triangles/site = ${experiment2.d4TrianglesPerSite} | inter-clique K_3 bridges = ${experiment2.d4InterCliqueTetrahedralBridges}`,
  )
  const hc = experiment2.d4HaarSmallClusterAudit
  console.log(
    `Exhaustive D_4 Haar-closed clusters containing p_0: N_1=${hc.closedCountSize1}, N_2=${hc.closedCountSize2}, N_3=${hc.closedCountSize3}, N_4(tetrahedra)=${hc.closedCountSize4Tetrahedra}, N_5=${hc.closedCountSize5} | tetrahedra/edge=${hc.tetrahedraPerEdge}`,
  )

  console.log('\n--- EXPERIMENT 2B: FERNANDEZ-PROCACCI / GRUBER-KUNZ VS KOTECKY-PREISS CONVERGENCE RADII ---')
  for (const audit of [
    experiment2.edgeConflictGraphD4,
    experiment2.vertexConflictGraphD4,
    experiment2.z4SquareEdgeConflictControl,
  ]) {
    console.log(`${audit.graphLabel}:`)
    console.log(
      `  Delta=${audit.openDegreeDelta} | |N[p_0]|=${audit.closedNeighborhoodSize} | cliques=${audit.cliqueCoverCount} | polyExact=[${audit.exactPolynomialMethod2CliqueCover.join(', ')}] | polyCliqueUB=[${audit.cliqueCoverUpperBoundPolynomial.join(', ')}] | Method1==Method2: ${audit.dualMethodPolynomialExactMatch}`,
    )
    console.log(
      `  r_KP=${formatFixed(audit.radiusNaiveKoteckyPreiss, 6)} | r_GK=${formatFixed(audit.radiusGruberKunzProduct, 6)} (${formatFixed(audit.ratioGruberKunzOverKp, 4)}x) | r_clique=${formatFixed(audit.radiusCliqueCoverFp, 6)} (${formatFixed(audit.ratioCliqueCoverOverKp, 4)}x) | r_FP=${formatFixed(audit.radiusExactFernandezProcacci, 6)} (${formatFixed(audit.ratioExactFpOverKp, 4)}x) | mu*=${formatFixed(audit.fpExactOptimum.optimalMuNewton, 6)} | Newt/Gold diff=${formatScientific(audit.fpExactOptimum.dualMethodRelativeDifference, 2)}`,
    )
  }
  console.log(
    `Negative control (edgeless neighborhood, |N|=22): r_edgeless=${formatFixed(experiment2.edgelessNegativeControl.radiusEdgelessFp, 8)} vs exact r_GK=${formatFixed(experiment2.edgelessNegativeControl.radiusGruberKunzExact, 8)} (relErr=${formatScientific(experiment2.edgelessNegativeControl.relativeErrorVsGruberKunz, 2)})`,
  )

  console.log(
    '\n--- EXPERIMENT 2C: HARD-CORE SINGLE-PLAQUETTE MONOMER BENCHMARKS VS UNCONDITIONAL MULTI-PLAQUETTE D_4 YM THRESHOLDS ---',
  )
  console.log(
    'Group        | MonoL8KP | MonoL8GK | MonoCliq | MonoL8FP | MonoFP/KP | MonoSupKP | MonoSupFP | YM PlqKP | YM EdgKP | YM EdgFP | YM FP/PlqKP | YM FP/EdgKP',
  )
  for (const row of experiment2.wilsonGroupThresholds) {
    console.log(
      `${row.groupLabel.padEnd(12)} | ${formatFixed(row.betaSinglePlaquetteL8Kp, 5).padStart(8)} | ${formatFixed(row.betaSinglePlaquetteL8Gk, 5).padStart(8)} | ${formatFixed(row.betaSinglePlaquetteL8CliqueFp, 5).padStart(8)} | ${formatFixed(row.betaSinglePlaquetteL8ExactFp, 5).padStart(8)} | ${formatFixed(row.singlePlaquetteL8FpOverKpGain, 4).padStart(9)} | ${formatFixed(row.betaSinglePlaquetteSupKp, 5).padStart(9)} | ${formatFixed(row.betaSinglePlaquetteSupExactFp, 5).padStart(9)} | ${formatFixed(row.betaMultiPlaquettePlaquetteKp, 5).padStart(8)} | ${formatFixed(row.betaMultiPlaquetteEdgeKp, 5).padStart(8)} | ${formatFixed(row.betaMultiPlaquetteEdgeCliqueFp, 5).padStart(8)} | ${formatFixed(row.multiPlaquetteFpOverPlaquetteKpGain, 4).padStart(11)} | ${formatFixed(row.multiPlaquetteFpOverEdgeKpGain, 4).padStart(11)}`,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // EXPERIMENT 3 OUTPUT
  // -----------------------------------------------------------------------------------------------
  const xchk = experiment3.dualMethodCrossChecks
  console.log('\n--- EXPERIMENT 3A: WEYL QUADRATURE VS ANALYTIC BESSEL / BARS-GREEN / GRID CONVERGENCE ---')
  console.log(
    `SU(2) mixed quadrature vs analytic Bessel maxErr = ${formatScientific(xchk.su2MixedQuadratureVsAnalyticBesselMaxError, 2)} | SU(3) Wilson vs Bars-Green maxErr = ${formatScientific(xchk.su3WilsonQuadratureVsBarsGreenMaxError, 2)} | SU(3) mixed 72x72 vs 88x88 maxErr = ${formatScientific(xchk.su3MixedGrid72Vs88MaxError, 2)}`,
  )
  console.log(
    `SU(3) mild neg-adjoint (beta_eff=4.0) min_u_r grid check: 72x72=${formatScientific(xchk.su3MildNegAdjointBetaFourMinimumCharacterGrid72, 4)} vs 88x88=${formatScientific(xchk.su3MildNegAdjointBetaFourMinimumCharacterGrid88, 4)} (relDiff=${formatScientific(xchk.su3MildNegAdjointBetaFourMinimumCharacterRelativeDifference, 2)})`,
  )
  console.log(
    `Weak-coupling HK/Wilson u_F ratio: SU(2) at beta=24 -> ${formatFixed(xchk.su2HeatKernelVsWilsonAsymptoticRatioAtBeta24, 6)} | SU(3) at beta=30 -> ${formatFixed(xchk.su3HeatKernelVsWilsonAsymptoticRatioAtBeta30, 6)}`,
  )

  console.log('\n--- EXPERIMENT 3B: WILSON VS MIXED (beta_F, beta_A) VS HEAT-KERNEL & NEGATIVE CONTROLS ---')
  console.log(
    'Grp | Action Family                                    | b_eff  | beta_F | beta_A  |   u_F   |   u_A   | min_u_r   | Pos? | L8 act  | w_tet     | W(z)/W(I) | Var(S)',
  )
  for (const row of experiment3.actionComparisonTable) {
    console.log(
      `${row.groupName.toUpperCase().padEnd(3)} | ${row.actionFamily.padEnd(48)} | ${formatFixed(row.betaEffective, 3).padStart(6)} | ${formatFixed(row.betaFundamental, 3).padStart(6)} | ${formatFixed(row.betaAdjoint, 3).padStart(7)} | ${formatFixed(row.fundamentalRatioU, 5).padStart(7)} | ${formatFixed(row.adjointRatioU, 5).padStart(7)} | ${formatScientific(row.minimumCharacterRatio, 2).padStart(9)} | ${row.characterPositive ? 'YES ' : 'NO  '} | ${formatFixed(row.holderL8Activity, 5).padStart(7)} | ${formatScientific(row.tetrahedronWeightW4, 2).padStart(9)} | ${formatScientific(row.centerPeakRatioWCenterOverWIdentity, 2).padStart(9)} | ${formatFixed(row.actionVariance, 4).padStart(6)}`,
    )
  }

  console.log('\n--- EXPERIMENT 3C: MULTI-STEP POSITIVE-CHARACTER DECIMATION + FP CONVERGENCE REACH ---')
  console.log(
    'Grp | Action Family          | k | MonoL8 KP | MonoL8 FP | YM EdgKP | YM EdgFP | min_u_r(FP)',
  )
  for (const row of experiment3.decimationBridgeTable) {
    console.log(
      `${row.groupName.toUpperCase().padEnd(3)} | ${row.actionFamily.padEnd(22)} | ${row.decimationStepsK} | ${formatFixed(row.betaEffectiveReachSinglePlaquetteKp, 5).padStart(9)} | ${formatFixed(row.betaEffectiveReachSinglePlaquetteFp, 5).padStart(9)} | ${formatFixed(row.betaEffectiveReachMultiPlaquetteEdgeKp, 5).padStart(8)} | ${formatFixed(row.betaEffectiveReachMultiPlaquetteEdgeFp, 5).padStart(8)} | ${formatScientific(row.minimumCharacterRatioAtFpEdge, 2).padStart(11)}`,
    )
  }

  console.log('\n--- EXPERIMENT 3D: EXACT REMAINING OPEN CROSSOVER WINDOW [beta_rig, beta_Balaban] ---')
  for (const summary of experiment3.crossoverWindowSummaries) {
    console.log(`${summary.groupLabel}:`)
    console.log(
      `  Unconditional k=0 multi-plaquette Haar-closed YM thresholds: Wilson EdgKP=${formatFixed(summary.strictZeroStepWilsonMultiEdgeKp, 5)}, Wilson EdgFP=${formatFixed(summary.strictZeroStepWilsonMultiEdgeFp, 5)} (u_F=${formatFixed(summary.fundamentalRatioUAtZeroStepWilsonMultiFp, 5)}) | NegAdj EdgFP=${formatFixed(summary.strictZeroStepMixedNegAdjointMultiEdgeFp, 5)} | HeatKernel EdgFP=${formatFixed(summary.strictZeroStepHeatKernelMultiEdgeFp, 5)} (u_F=${formatFixed(summary.fundamentalRatioUAtZeroStepHeatKernelMultiFp, 5)})`,
    )
    console.log(
      `  Hard-core single-plaquette monomer gas benchmarks (G_edge(D_4) L^8): Wilson KP=${formatFixed(summary.strictZeroStepWilsonSingleL8Kp, 5)}, Wilson FP=${formatFixed(summary.strictZeroStepWilsonSingleL8Fp, 5)}`,
    )
    console.log(
      `  Certified multi-link B17 benchmark = ${formatFixed(summary.certifiedMultiLinkD4BenchmarkB17, 3)} | Balaban UV floor = ${formatFixed(summary.balabanWeakFloorOnePercent, 1)} (1% defect) / ${formatFixed(summary.balabanWeakFloorTenPercent, 1)} (10% defect)`,
    )
    console.log(
      `  Remaining open rigorous crossover window (this lab multi-FP): [${formatFixed(summary.openCrossoverWindowRigorousExactFp[0], 5)}, ${formatFixed(summary.openCrossoverWindowRigorousExactFp[1], 1)}] | (with certified B17): [${formatFixed(summary.openCrossoverWindowCertifiedB17[0], 3)}, ${formatFixed(summary.openCrossoverWindowCertifiedB17[1], 1)}]`,
    )
    console.log(
      `  Steady-state MK beta drop per step: analytic N^2/8=${formatFixed(summary.analyticWeakCouplingMkBetaDrop, 6)} | HK direct (beta=8, steps 1..3)=${formatFixed(summary.measuredSteadyStateHeatKernelBetaDropAtBetaEight, 5)} | Wilson post-transient (beta=8, steps 2..4)=${formatFixed(summary.measuredWilsonPostTransientBetaDropStepsTwoToFourAtBetaEight, 5)}`,
    )
    console.log(
      `  Direct multi-step B_2 o D_4 o B_2 steps: Wilson beta=4.0 -> FP=${summary.decimationStepsToReachBetaFourWilsonFp} (KP=${summary.decimationStepsToReachBetaFourWilsonKp}) | Wilson beta=8.0 -> FP=${summary.decimationStepsToReachBetaEightWilsonFp} (KP=${summary.decimationStepsToReachBetaEightWilsonKp}) | HK beta=8.0 -> FP=${summary.decimationStepsToReachBetaEightHeatKernelFp} (KP=${summary.decimationStepsToReachBetaEightHeatKernelKp})`,
    )
    console.log(
      `  Matched Balaban-floor steps (analytic N^2/8 to beta=8 + direct): Wilson handover FP=${summary.decimationStepsToReachBalabanFloorWilsonFp} (KP=${summary.decimationStepsToReachBalabanFloorWilsonKp}) | HK handover FP=${summary.decimationStepsToReachBalabanFloorHeatKernelHandoverFp}`,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // REGULATOR & PARAMETER-COUNT DISCLOSURE BLOCK
  // -----------------------------------------------------------------------------------------------
  console.log('\n--- REGULATOR AND PARAMETER-COUNT (k_continuous, k_discrete) DISCLOSURE ---')
  for (const line of disclosure.regulatorsAndTolerances) {
    console.log(`  Regulator: ${line}`)
  }
  for (const entry of disclosure.experiment1ParameterCounts) {
    console.log(
      `  Exp 1 | ${entry.modelLabel}: k_continuous=${entry.kContinuous}, k_discrete=${entry.kDiscrete}, observables=${entry.independentObservablesCompared}`,
    )
  }
  console.log(
    `  Exp 2 | k_continuous=${disclosure.experiment2ParameterCounts.kContinuous}, k_discrete=${disclosure.experiment2ParameterCounts.kDiscrete} (${disclosure.experiment2ParameterCounts.note})`,
  )
  console.log(
    `  Exp 3 | k_continuous=${disclosure.experiment3ParameterCounts.kContinuous}, k_discrete=${disclosure.experiment3ParameterCounts.kDiscrete} (${disclosure.experiment3ParameterCounts.note})`,
  )

  // -----------------------------------------------------------------------------------------------
  // FAIL-CLOSED ASSERTIONS
  // -----------------------------------------------------------------------------------------------
  assertAllFiniteRecursive(result, 'result')

  // Geometry checks
  assertCondition(
    Math.abs(result.geometryConstantsCheck.coshCellStepD - 1.5) < 1e-14,
    'cosh(d_cell) must equal 3/2 to < 1e-14',
  )

  // Experiment 1 assertions
  assertCondition(
    experiment1.maximumFdEigenvectorResidual < 1e-11,
    `FD eigenvector residual must be < 1e-11, got ${experiment1.maximumFdEigenvectorResidual}`,
  )
  assertCondition(
    experiment1.maximumNumerovWronskianMismatch < 1e-8,
    `Numerov Wronskian mismatch must be < 1e-8, got ${experiment1.maximumNumerovWronskianMismatch}`,
  )
  for (const row of experiment1.stepConvergenceTable) {
    assertCondition(
      row.richardsonRatio > 3.85 && row.richardsonRatio < 4.15,
      `Step convergence O(h^2) Richardson ratio must lie in [3.85, 4.15] for ${row.label} n=${row.modeIndex}, got ${row.richardsonRatio}`,
    )
    assertCondition(
      row.relativeError480VsAnalytic < 2e-3,
      `FD(480) must match analytic Laguerre to < 2e-3 for ${row.label} n=${row.modeIndex}, got ${row.relativeError480VsAnalytic}`,
    )
    assertCondition(
      row.relativeErrorNumerovVsAnalytic < 1e-5,
      `Langer Numerov shooting must match analytic Laguerre to < 1e-5 for ${row.label} n=${row.modeIndex}, got ${row.relativeErrorNumerovVsAnalytic}`,
    )
  }

  // Soft-wall linear Regge vs hard-wall quadratic growth
  assertCondition(
    swRegge.linearReggeRSquared > 0.999999 &&
      Math.abs(swRegge.linearReggeSlope - 4.0) < 5e-3 &&
      swRegge.maximumSecondDifferenceMagnitude < 5e-3,
    `Soft-wall 0++ must exhibit exact linear Regge slope 4c (R^2 > 0.999999), got slope=${swRegge.linearReggeSlope}, R^2=${swRegge.linearReggeRSquared}, maxDelta2=${swRegge.maximumSecondDifferenceMagnitude}`,
  )
  assertCondition(
    hwRegge.maximumSecondDifferenceMagnitude > 18.0 &&
      hwRegge.linearReggeRSquared < 0.985,
    `Hard-wall c=0 negative control must show quadratic m_n^2 ~ n^2 growth (maxDelta2 > 18, R^2 < 0.985), got maxDelta2=${hwRegge.maximumSecondDifferenceMagnitude}, R^2=${hwRegge.linearReggeRSquared}`,
  )
  assertCondition(
    hw.pureAdsJ2FirstRelErr < 5e-4 &&
      hw.pureAdsJ2SecondRelErr < 1e-3 &&
      hw.pureAdsJ4FirstRelErr < 5e-4,
    'Hard-wall c=0 control must reproduce Bessel zeros j_{2,1}, j_{2,2}, j_{4,1} to < 0.1%',
  )
  assertCondition(
    Math.abs(hw.rgHardWallDepth45TensorOverScalar - 1.1481) < 2e-3 &&
      Math.abs(hw.rgHardWallDepth45OdderonOverScalar - 1.6306) < 2e-3,
    `RG-weighted hard-wall control must recover 2++/0++ ~ 1.1481 and 1--/0++ ~ 1.6306, got ${hw.rgHardWallDepth45TensorOverScalar} and ${hw.rgHardWallDepth45OdderonOverScalar}`,
  )

  // Soft-wall model honesty checks (minimal KKSS degeneracy + split models + dual-method agreement)
  const minimalModel = experiment1.modelComparisonTable[0]!
  const bfModel = experiment1.modelComparisonTable[1]!
  const negDilModel = experiment1.modelComparisonTable[2]!
  assertCondition(
    minimalModel.scalar2ppDegenerate && Math.abs(minimalModel.ratioTensorOverScalar - 1.0) < 1e-12,
    'Minimal KKSS soft-wall must honestly disclose exact 0++ / 2++ degeneracy (ratio 1.0000)',
  )
  assertCondition(
    !bfModel.scalar2ppDegenerate &&
      bfModel.ratioTensorOverScalar >= GLUEBALL_LATTICE_BENCHMARKS.tensorOverScalarMinimum &&
      bfModel.ratioTensorOverScalar <= GLUEBALL_LATTICE_BENCHMARKS.tensorOverScalarMaximum,
    'BF-bound soft-wall split must land 2++/0++ inside lattice QCD [1.39, 1.48]',
  )
  assertCondition(
    !negDilModel.scalar2ppDegenerate &&
      Math.abs(negDilModel.ratioTensorOverScalar - Math.SQRT2) < 1e-12,
    'Dilaton-sign split must give exact 2++/0++ = sqrt(2)',
  )
  for (const row of experiment1.modelComparisonTable) {
    assertCondition(
      row.dualMethodMaximumRelativeError < 2e-4,
      `Dual-method Numerov vs Laguerre mismatch too large for ${row.modelName}: ${row.dualMethodMaximumRelativeError}`,
    )
  }

  // Non-analytic {3,3,3,4,3} discrete metric modulation dual-method cross-check
  for (const row of experiment1.discreteHoneycombPerturbationTable) {
    assertCondition(
      row.scalar0ppRichardsonRatio > 3.8 &&
        row.scalar0ppRichardsonRatio < 4.2 &&
        row.scalar0ppFdVsNumerovRelErr < 2e-3 &&
        row.excited0ppFdVsNumerovRelErr < 2e-3 &&
        row.odderon1mmFdVsNumerovRelErr < 2e-3,
      `Discrete {3,3,3,4,3} modulation eps=${row.epsilonCell} must pass O(h^2) convergence and FD vs Numerov dual-method check`,
    )
  }

  // Experiment 2 assertions: exact D_4 geometry, dual-method polynomials, strict FP > Clique > GK > KP hierarchy
  assertCondition(
    experiment2.d4MinimalVectorCount === 24 &&
      experiment2.d4TrianglesPerEdge === 8 &&
      experiment2.d4TrianglesPerVertex === 96 &&
      experiment2.d4TrianglesPerSite === 32 &&
      experiment2.d4InterCliqueTetrahedralBridges === 3,
    'Exact D_4 plaquette combinatorics must be 24 minimal vectors, 8 tri/edge, 96 tri/vertex, 32 tri/site, 3 K_3 bridges',
  )
  assertCondition(
    hc.closedCountSize1 === 0 &&
      hc.closedCountSize2 === 0 &&
      hc.closedCountSize3 === 0 &&
      hc.closedCountSize4Tetrahedra === 3 &&
      hc.closedCountSize5 === 0 &&
      hc.tetrahedraPerEdge === 12,
    'Exhaustive D_4 Haar-closed cluster audit must prove N_1=N_2=N_3=0, N_4=3, N_5=0, and 12 tetrahedra/edge',
  )

  const gEdge = experiment2.edgeConflictGraphD4
  const gVertex = experiment2.vertexConflictGraphD4
  const gZ4 = experiment2.z4SquareEdgeConflictControl
  assertCondition(
    gEdge.openDegreeDelta === 21 &&
      gEdge.closedNeighborhoodSize === 22 &&
      gEdge.dualMethodPolynomialExactMatch &&
      gEdge.exactPolynomialMethod2CliqueCover.join(',') === '1,22,138,286',
    `G_edge(D_4) exact polynomial must be [1,22,138,286] by both methods, got [${gEdge.exactPolynomialMethod2CliqueCover.join(',')}]`,
  )
  assertCondition(
    gVertex.openDegreeDelta === 264 &&
      gVertex.closedNeighborhoodSize === 265 &&
      gVertex.dualMethodPolynomialExactMatch &&
      gVertex.exactPolynomialMethod2CliqueCover.length === 4,
    'G_vertex(D_4) must have Delta=264, |N[p_0]|=265, alpha=3, and exact dual-method polynomial match',
  )
  assertCondition(
    gZ4.openDegreeDelta === 20 &&
      gZ4.closedNeighborhoodSize === 21 &&
      gZ4.dualMethodPolynomialExactMatch,
    'G_edge(Z^4) control must have Delta=20, |N[p_0]|=21, and exact dual-method polynomial match',
  )

  for (const audit of [gEdge, gVertex, gZ4]) {
    assertCondition(
      audit.radiusExactFernandezProcacci > audit.radiusCliqueCoverFp &&
        audit.radiusCliqueCoverFp > audit.radiusGruberKunzProduct &&
        audit.radiusGruberKunzProduct > audit.radiusNaiveKoteckyPreiss &&
        audit.ratioExactFpOverKp > 1.2 &&
        audit.fpExactOptimum.dualMethodRelativeDifference < 1e-12,
      `Strict hierarchy r_FP > r_clique > r_GK > r_KP (>1.2x gain) and Newton==Golden (<1e-12) must hold on ${audit.graphLabel}`,
    )
  }
  assertCondition(
    experiment2.edgelessNegativeControl.relativeErrorVsGruberKunz < 1e-13,
    'Edgeless negative control must recover exact Gruber-Kunz radius to < 1e-13',
  )

  for (const row of experiment2.wilsonGroupThresholds) {
    assertCondition(
      row.betaSinglePlaquetteL8ExactFp > row.betaSinglePlaquetteL8CliqueFp &&
        row.betaSinglePlaquetteL8CliqueFp > row.betaSinglePlaquetteL8Gk &&
        row.betaSinglePlaquetteL8Gk > row.betaSinglePlaquetteL8Kp &&
        row.singlePlaquetteL8FpOverKpGain > 1.2 &&
        row.betaSinglePlaquetteSupExactFp > row.betaSinglePlaquetteSupKp &&
        row.betaMultiPlaquetteEdgeCliqueFp > row.betaMultiPlaquetteEdgeKp &&
        row.betaMultiPlaquetteEdgeKp > row.betaMultiPlaquettePlaquetteKp,
      `Strict Wilson D_4 threshold hierarchy beta_FP > beta_clique > beta_GK > beta_KP must hold for ${row.groupLabel}`,
    )
  }
  const su2Thresholds = experiment2.wilsonGroupThresholds.find((r) => r.groupName === 'su2')!
  const su3Thresholds = experiment2.wilsonGroupThresholds.find((r) => r.groupName === 'su3')!
  assertCondition(
    su3Thresholds.betaSinglePlaquetteSupKp < su2Thresholds.betaSinglePlaquetteSupKp &&
      su3Thresholds.betaSinglePlaquetteSupExactFp < su2Thresholds.betaSinglePlaquetteSupExactFp,
    `Exact U=I boundary L^inf thresholds must satisfy SU(3) < SU(2) (17/36 > 3/8), got KP=${su3Thresholds.betaSinglePlaquetteSupKp} vs ${su2Thresholds.betaSinglePlaquetteSupKp}, FP=${su3Thresholds.betaSinglePlaquetteSupExactFp} vs ${su2Thresholds.betaSinglePlaquetteSupExactFp}`,
  )

  // Experiment 3 assertions: dual-method quadrature checks, negative controls, decimation & open window
  assertCondition(
    xchk.su2MixedQuadratureVsAnalyticBesselMaxError < 1e-13 &&
      xchk.su3WilsonQuadratureVsBarsGreenMaxError < 1e-12 &&
      xchk.su3MixedGrid72Vs88MaxError < 1e-12,
    `Weyl quadrature dual-method checks must hold to < 1e-12 (SU2=${xchk.su2MixedQuadratureVsAnalyticBesselMaxError}, SU3_BG=${xchk.su3WilsonQuadratureVsBarsGreenMaxError}, SU3_grid=${xchk.su3MixedGrid72Vs88MaxError})`,
  )
  assertCondition(
    xchk.su3MildNegAdjointBetaFourMinimumCharacterGrid72 < -5e-16 &&
      xchk.su3MildNegAdjointBetaFourMinimumCharacterGrid88 < -5e-16 &&
      xchk.su3MildNegAdjointBetaFourMinimumCharacterRelativeDifference < 1e-3,
    `SU(3) mild negative-adjoint beta_eff=4.0 min_u_r must be strictly negative and grid-invariant across 72x72 and 88x88`,
  )
  assertCondition(
    Math.abs(xchk.su2HeatKernelVsWilsonAsymptoticRatioAtBeta24 - 1) < 5e-3 &&
      Math.abs(xchk.su3HeatKernelVsWilsonAsymptoticRatioAtBeta30 - 1) < 1e-2,
    'Heat-kernel u_F must match Wilson u_F asymptotically at matched tree-level coupling beta',
  )
  assertCondition(
    experiment3.positiveAdjointCenterPeakControl.su2PositiveAdjointCenterPeakExceedsWilson &&
      experiment3.positiveAdjointCenterPeakControl.su3PositiveAdjointCenterPeakExceedsWilson &&
      experiment3.positiveAdjointCenterPeakControl.su2PositiveAdjointAdjointExceedsFundamental &&
      experiment3.positiveAdjointCenterPeakControl.su3PositiveAdjointAdjointExceedsFundamental,
    'Positive beta_A negative control must amplify W(z)/W(I) center peak and flip u_A > u_F for both SU(2) and SU(3)',
  )
  assertCondition(
    experiment3.ferromagneticNegativeAdjointControl.su2BetaEffective > 0 &&
      experiment3.ferromagneticNegativeAdjointControl.su3BetaEffective > 0 &&
      experiment3.ferromagneticNegativeAdjointControl.su2AdjointRatioU < 0 &&
      experiment3.ferromagneticNegativeAdjointControl.su3AdjointRatioU < 0 &&
      experiment3.ferromagneticNegativeAdjointControl.su2MinCharacterNegative &&
      experiment3.ferromagneticNegativeAdjointControl.su3MinCharacterNegative,
    'Physical ferromagnetic (beta_eff > 0) negative-adjoint control must trigger u_A < 0 for both SU(2) and SU(3)',
  )
  assertCondition(
    experiment3.overNegativeAdjointNonPositivityControl.su2MinCharacterNegative &&
      experiment3.overNegativeAdjointNonPositivityControl.su3MinCharacterNegative &&
      experiment3.overNegativeAdjointNonPositivityControl.su2NegativeAdjointRatio < 0 &&
      experiment3.overNegativeAdjointNonPositivityControl.su3NegativeAdjointRatio < 0,
    'Overly negative beta_A negative control must trigger strict character non-positivity (u_A < 0)',
  )

  for (const row of experiment3.actionComparisonTable) {
    if (row.actionFamily === 'wilson' || row.actionFamily === 'heat_kernel') {
      assertCondition(
        row.characterPositive,
        `All-irrep positive action family ${row.actionFamily} (${row.groupName}, beta_eff=${row.betaEffective}) must maintain character positivity`,
      )
    }
    if (row.actionFamily === 'mixed_negative_adjoint_positive_char') {
      const wilsonPeer = experiment3.actionComparisonTable.find(
        (candidate) =>
          candidate.groupName === row.groupName &&
          candidate.actionFamily === 'wilson' &&
          Math.abs(candidate.betaEffective - row.betaEffective) < 1e-9,
      )!
      assertCondition(
        row.fundamentalRatioU > 0 &&
          row.adjointRatioU > 0 &&
          !row.characterPositive &&
          row.centerPeakRatioWCenterOverWIdentity < wilsonPeer.centerPeakRatioWCenterOverWIdentity,
        `Mild negative-adjoint mixed action (${row.groupName}, beta_eff=${row.betaEffective}) must keep u_F > 0, u_A > 0, suppress W(z)/W(I) below Wilson, and honestly flag all-irrep positivity NO`,
      )
    }
  }

  for (const row of experiment3.decimationBridgeTable) {
    assertCondition(
      row.betaEffectiveReachSinglePlaquetteFp > row.betaEffectiveReachSinglePlaquetteKp &&
        row.betaEffectiveReachMultiPlaquetteEdgeFp > row.betaEffectiveReachMultiPlaquetteEdgeKp,
      `Decimation step k=${row.decimationStepsK} (${row.groupName} ${row.actionFamily}) must strictly satisfy FP > KP`,
    )
    if (row.actionFamily === 'wilson' || row.actionFamily === 'heat_kernel') {
      assertCondition(
        row.minimumCharacterRatioAtFpEdge >= -5e-16,
        `Decimation step k=${row.decimationStepsK} (${row.groupName} ${row.actionFamily}) must preserve all-irrep character positivity within float64 noise floor`,
      )
    }
  }

  // Verify 1e-7 tolerance consistency between Table 2C and Table 3C k=0 Wilson thresholds
  for (const groupName of ['su2', 'su3'] as const) {
    const t2 = experiment2.wilsonGroupThresholds.find((r) => r.groupName === groupName)!
    const t3 = experiment3.decimationBridgeTable.find(
      (r) => r.groupName === groupName && r.actionFamily === 'wilson' && r.decimationStepsK === 0,
    )!
    assertCondition(
      Math.abs(t2.betaSinglePlaquetteL8Kp - t3.betaEffectiveReachSinglePlaquetteKp) < 1e-6 &&
        Math.abs(t2.betaSinglePlaquetteL8ExactFp - t3.betaEffectiveReachSinglePlaquetteFp) < 1e-6 &&
        Math.abs(t2.betaMultiPlaquetteEdgeKp - t3.betaEffectiveReachMultiPlaquetteEdgeKp) < 1e-6 &&
        Math.abs(t2.betaMultiPlaquetteEdgeCliqueFp - t3.betaEffectiveReachMultiPlaquetteEdgeFp) < 1e-6,
      `Table 2C and Table 3C k=0 Wilson thresholds must match to < 1e-6 for ${groupName}`,
    )
  }

  for (const summary of experiment3.crossoverWindowSummaries) {
    const expectedAnalyticDrop = summary.groupName === 'su2' ? 0.5 : 1.125
    assertCondition(
      Math.abs(summary.analyticWeakCouplingMkBetaDrop - expectedAnalyticDrop) < 1e-14 &&
        summary.measuredSteadyStateHeatKernelBetaDropAtBetaEight > 0.98 * expectedAnalyticDrop &&
        summary.measuredSteadyStateHeatKernelBetaDropAtBetaEight < 1.15 * expectedAnalyticDrop &&
        summary.measuredWilsonPostTransientBetaDropStepsTwoToFourAtBetaEight >
          0.95 * expectedAnalyticDrop &&
        summary.measuredWilsonPostTransientBetaDropStepsTwoToFourAtBetaEight <
          1.15 * expectedAnalyticDrop,
      `Steady-state MK beta drop for ${summary.groupLabel} must match exact N^2/8 = ${expectedAnalyticDrop}`,
    )
    assertCondition(
      summary.openCrossoverWindowRigorousExactFp[0] > 0 &&
        summary.openCrossoverWindowRigorousExactFp[0] <
          summary.openCrossoverWindowRigorousExactFp[1] &&
        summary.decimationStepsToReachBetaFourWilsonFp <=
          summary.decimationStepsToReachBetaFourWilsonKp &&
        summary.decimationStepsToReachBetaEightWilsonFp <=
          summary.decimationStepsToReachBetaEightWilsonKp &&
        summary.decimationStepsToReachBalabanFloorWilsonFp <=
          summary.decimationStepsToReachBalabanFloorWilsonKp,
      `Crossover window summary for ${summary.groupLabel} must show strictly open rigorous window and consistent FP/KP steps`,
    )
    assertCondition(
      summary.balabanWeakFloorOnePercent ===
        (summary.groupName === 'su2'
          ? CERTIFIED_D4_WINDOW_BENCHMARKS.su2BalabanWeakFloorOnePercent
          : CERTIFIED_D4_WINDOW_BENCHMARKS.su3BalabanWeakFloorOnePercent),
      'Balaban floor must match single-source certified D_4 benchmark',
    )
  }
  const su2Window = experiment3.crossoverWindowSummaries.find((s) => s.groupName === 'su2')!
  const su3Window = experiment3.crossoverWindowSummaries.find((s) => s.groupName === 'su3')!
  assertCondition(
    su3Window.decimationStepsToReachBetaEightWilsonFp === 6 &&
      su2Window.decimationStepsToReachBetaEightWilsonFp === 15 &&
      su3Window.decimationStepsToReachBalabanFloorWilsonFp <
        su2Window.decimationStepsToReachBalabanFloorWilsonFp,
    `Direct beta=8.0 trajectory must take 6 steps (SU(3)) / 15 steps (SU(2)) and Balaban steps must preserve true SU(3) < SU(2) ordering (got SU(3)=${su3Window.decimationStepsToReachBalabanFloorWilsonFp} vs SU(2)=${su2Window.decimationStepsToReachBalabanFloorWilsonFp})`,
  )

  // Runtime budget gate (< 12.0 s)
  assertCondition(
    elapsedSeconds < 12.0,
    `Runtime exceeded 12.0 s budget: ${elapsedSeconds.toFixed(3)} s`,
  )

  console.log(
    '\n====================================================================================================',
  )
  console.log(
    `SUMMARY: ${failedAssertionCount === 0 ? 'ALL ASSERTIONS PASSED' : `${failedAssertionCount} FAILURES`} (${passedAssertionCount} passed, ${failedAssertionCount} failed) | wall runtime = ${formatFixed(elapsedSeconds, 3)} s (< 12.0 s budget)`,
  )
  console.log(
    '====================================================================================================',
  )

  if (failedAssertionCount > 0) {
    process.exitCode = 1
  }
}

main()

export {}
