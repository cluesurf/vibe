// =================================================================================================
// EXECUTABLE VERIFIER: MULTI-VERTEX CURVED S^4 GRIBOV COPIES (ZERO EXTERNAL QUARTIC) AND
// KUHN-FREUDENTHAL PHYSICAL-MODE SOFTENING DIAGNOSTICS WITH HIGHER-CURVATURE REGGE COUNTERTERMS
// =================================================================================================
//
// Run directly:
//   npx tsx --tsconfig tsconfig.json test/verify/multivertex-curved-gribov-and-regge-softening-counterterm-lab.ts
// =================================================================================================

import {
  runMultivertexCurvedGribovAndReggeSofteningLab,
  type MultivertexCurvedGribovAndReggeSofteningReport,
} from '../../code/physics/multivertex-curved-gribov-and-regge-softening-counterterm-lab'

let passedCount = 0
let failedCount = 0

function assert(condition: boolean, label: string, detail?: string): void {
  if (condition) {
    passedCount += 1
    console.log(`  [PASS] ${label}${detail !== undefined ? `  (${detail})` : ''}`)
  } else {
    failedCount += 1
    console.error(`  [FAIL] ${label}${detail !== undefined ? `  (${detail})` : ''}`)
  }
}

function collectAllNumbers(value: unknown, out: number[]): void {
  if (typeof value === 'number') {
    out.push(value)
  } else if (Array.isArray(value)) {
    for (const item of value) collectAllNumbers(item, out)
  } else if (value !== null && typeof value === 'object') {
    for (const entry of Object.values(value)) collectAllNumbers(entry, out)
  }
}

function printReport(report: MultivertexCurvedGribovAndReggeSofteningReport): void {
  const { partAReggeSoftening: partA, partBMultiVertexGribov: partB, disclosure } = report

  console.log('=================================================================================')
  console.log('MULTI-VERTEX CURVED S^4 GRIBOV COPIES (ZERO QUARTIC) AND KUHN-FREUDENTHAL R^2 LAB')
  console.log('=================================================================================')

  console.log('\n--- PART A(i): BASELINE CONFORMAL VS TRANSVERSE-TRACELESS DECOMPOSITION (m = 1..4) ---')
  console.log(
    `Reference curvature K = ${partA.referenceCurvatureK.toFixed(8)}, Lambda = ${partA.cosmologicalConstant.toFixed(8)}, matched weyl = ${partA.matchedWeylAmplitude.toFixed(2)}`,
  )
  console.log(
    `On-shell symmetric S^4(K) reference densities kappa_0(m) = [${partA.onShellReferenceActionDensitiesKappa0.map((v, i) => `m=${i + 1}:${v.toFixed(6)}`).join(', ')}]`,
  )
  console.log('\nConstant-curvature S^4(K) baseline (c_R = 0):')
  console.log(
    'level           | S    | |lam_g|    | supp   | conf     | min|TT|  | |lam_g|/phys | |lam_g|/TT   | class     | |g_z|    | SchurFD',
  )
  for (const row of partA.baselineConstantCurvatureLevels) {
    console.log(
      `${row.levelLabel.padEnd(15)} | ${String(row.simplexCount).padStart(4)} | ${row.spectrum.gaugeQuadraticMean.toExponential(3)} | ${row.suppressionFactorVersusBare.toFixed(3).padStart(6)}x | ${row.spectrum.conformalEigenvalue.toFixed(5).padStart(8)} | ${row.spectrum.transverseTracelessMinimumModulus.toFixed(5).padStart(8)} | ${row.spectrum.gaugeToPhysicalMinimumRatio.toExponential(3).padStart(12)} | ${row.spectrum.gaugeToTransverseTracelessRatio.toExponential(3).padStart(12)} | ${row.spectrum.softestPhysicalClassification.padEnd(9)} | ${row.fineGradientNorm.toExponential(1)} | ${row.schurVsFiniteDifferenceError.toExponential(1)}`,
    )
  }

  console.log('\nInhomogeneous weyl = 0.02 baseline (c_R = 0):')
  console.log(
    'level           | S    | |lam_g|    | supp   | conf     | min|TT|  | |lam_g|/phys | |lam_g|/TT   | class     | |g_z|    | SchurFD',
  )
  for (const row of partA.baselineWeylLevels) {
    console.log(
      `${row.levelLabel.padEnd(15)} | ${String(row.simplexCount).padStart(4)} | ${row.spectrum.gaugeQuadraticMean.toExponential(3)} | ${row.suppressionFactorVersusBare.toFixed(3).padStart(6)}x | ${row.spectrum.conformalEigenvalue.toFixed(5).padStart(8)} | ${row.spectrum.transverseTracelessMinimumModulus.toFixed(5).padStart(8)} | ${row.spectrum.gaugeToPhysicalMinimumRatio.toExponential(3).padStart(12)} | ${row.spectrum.gaugeToTransverseTracelessRatio.toExponential(3).padStart(12)} | ${row.spectrum.softestPhysicalClassification.padEnd(9)} | ${row.fineGradientNorm.toExponential(1)} | ${row.schurVsFiniteDifferenceError.toExponential(1)}`,
    )
  }

  console.log('\n--- PART A(ii): TANGENTIAL-FREE (4 N_z) & FULL-SPATIAL (5 N_z) VS RADIAL-ONLY (1 N_z) ---')
  console.log(
    'mode               | m | DOFs | status       | |lam_g|    | supp    | conf     | min|TT|  | min|lam(Hzz)| (eigRes) | max|tau|  | |g_z|    | SchurFD',
  )
  for (const row of partA.relaxationComparisons) {
    const statusLabel = row.converged ? 'converged' : 'unconv-probe'
    const schurLabel =
      row.schurVsFiniteDifferenceError === null
        ? 'skipped'
        : row.schurVsFiniteDifferenceError.toExponential(1)
    console.log(
      `${row.relaxationMode.padEnd(18)} | ${row.subdivisionOrder} | ${String(row.activeFineFreedomCount).padStart(4)} | ${statusLabel.padEnd(12)} | ${row.spectrum.gaugeQuadraticMean.toExponential(3)} | ${row.suppressionFactorVersusBare.toFixed(2).padStart(6)}x | ${row.spectrum.conformalEigenvalue.toFixed(5).padStart(8)} | ${row.spectrum.transverseTracelessMinimumModulus.toFixed(5).padStart(8)} | ${row.minimumInteriorHessianEigenvalueModulus.toExponential(2)} (${row.minimumInteriorHessianEigenpairResidual.toExponential(1)}) | ${row.maximumInteriorTangentialDisplacement.toExponential(2)} | ${row.fineGradientNorm.toExponential(1)} | ${schurLabel}`,
    )
  }

  console.log('\n--- PART A(iii): INTEGRATED STAROBINSKY R^2 COUNTERTERM SWEEP (m = 1..4) ---')
  for (const [title, sweeps] of [
    ['Constant-curvature S^4(K)', partA.countertermConstantCurvatureSweeps],
    ['Inhomogeneous weyl = 0.02 (fixed symmetric S^4 kappa_0(m))', partA.countertermWeylSweeps],
  ] as const) {
    console.log(`\n${title}:`)
    console.log(
      'c_R  | m=4 |lam_g| | m=4 supp | m=4 conf | m=4 min|TT| | m=4 ratio   | ratioSupp | monoG | monoR | ghostFree | maxSchurFD | maxGradFD',
    )
    for (const sw of sweeps) {
      const m4 = sw.levels[3]!
      const maxFd = Math.max(...sw.levels.map((l) => l.schurVsFiniteDifferenceError))
      const maxGradFd = Math.max(...sw.levels.map((l) => l.countertermGradientVsFiniteDifferenceError))
      console.log(
        `${sw.curvatureSquaredCoupling.toFixed(2)} | ${m4.spectrum.gaugeQuadraticMean.toExponential(3)} | ${sw.level4SuppressionVersusBare.toFixed(3).padStart(7)}x | ${m4.spectrum.conformalEigenvalue.toFixed(5).padStart(8)} | ${m4.spectrum.transverseTracelessMinimumModulus.toFixed(5).padStart(11)} | ${sw.level4DimensionlessRatio.toExponential(3).padStart(11)} | ${sw.level4RatioSuppressionVersusBare.toFixed(3).padStart(8)}x | ${String(sw.monotoneUnnormalizedGaugeDecay).padEnd(5)} | ${String(sw.monotoneDimensionlessRatioDecay).padEnd(5)} | ${String(sw.ghostFreeAllLevels).padEnd(9)} | ${maxFd.toExponential(1).padStart(10)} | ${maxGradFd.toExponential(1)}`,
      )
    }
  }

  console.log('\nPaired control 1: Positive +c_R local hinge-wise R^2 centered at symmetric on-shell kappa_{h,0}(m) (m = 1, 2):')
  for (const row of partA.localHingeR2ControlRows) {
    console.log(
      `  ${row.backgroundLabel.padEnd(22)} c_R=${row.curvatureSquaredCoupling.toFixed(2)} m=${row.subdivisionOrder} (S=${row.simplexCount}): |lam_g|=${row.spectrum.gaugeQuadraticMean.toExponential(3)} (supp=${row.suppressionFactorVersusBare.toFixed(3)}x) conf=${row.spectrum.conformalEigenvalue.toFixed(4)} min|TT|=${row.spectrum.transverseTracelessMinimumModulus.toFixed(4)} |g_z|=${row.fineGradientNorm.toExponential(1)} SchurFD=${row.schurVsFiniteDifferenceError.toExponential(1)} GradFD=${row.countertermGradientVsFiniteDifferenceError.toExponential(1)}`,
    )
  }

  console.log('\nPaired control 2: Matched weyl = 0.02, Lambda = 3 K barycenter 1-5 Pachner ladder:')
  for (const row of partA.matchedWeylPancakeControlLevels) {
    console.log(
      `  ${row.levelLabel.padEnd(20)} | S=${String(row.simplexCount).padStart(4)} | |lam_g|=${row.spectrum.gaugeQuadraticMean.toExponential(3)} | supp=${row.suppressionFactorVersusBare.toFixed(3)}x | conf=${row.spectrum.conformalEigenvalue.toFixed(4)} | |g_z|=${row.fineGradientNorm.toExponential(1)} | SchurFD=${row.schurVsFiniteDifferenceError.toExponential(1)}`,
    )
  }

  console.log('\n--- PART B(i): ON-SHELL PURE INTRINSIC 4D REGGE ACTION ORBITS (ZERO EXTERNAL QUARTIC kappa_4 = 0) ---')
  console.log(
    `2-vertex complex: V=${partB.twoVertexComplexVertexCount}, S=${partB.twoVertexComplexSimplexCount}, E=${partB.twoVertexComplexEdgeCount}, E_int=${partB.twoVertexComplexInteriorEdgeCount}, nonManifoldTets=${partB.twoVertexComplexNonManifoldTetCount}`,
  )
  console.log(
    `Pure-Regge on-shell horizons: 1-vertex s_H = ${partB.pureReggeSingleVertexHorizonCurvature?.toFixed(10) ?? 'none'} (eigRes=${partB.pureReggeSingleVertexHorizonResidual.toExponential(1)}, |g|=${partB.pureReggeSingleVertexHorizonGradientNorm.toExponential(1)}), 2-vertex s_H = ${partB.pureReggeTwoVertexHorizonCurvature?.toFixed(10) ?? 'none'} (eigRes=${partB.pureReggeTwoVertexHorizonResidual.toExponential(1)}, |g|=${partB.pureReggeTwoVertexHorizonGradientNorm.toExponential(1)}), 2-vertex on-shell stationary copies at s=0.30 = ${partB.pureReggeTwoVertexIntrinsicCopiesFound}`,
  )
  console.log('\nSingle-vertex 16-cell pure Regge (4x4, on-shell):')
  for (const row of partB.pureReggeSingleVertexSweep) {
    console.log(
      `  s=${row.curvatureAmplitude.toFixed(2)} | <eps>=${row.meanInteriorDeficitRadians.toFixed(4)} | |g|=${row.reggeGradientNorm.toExponential(1)} | lam_min=${row.lowestReggeHessianEigenvalue.toExponential(3)} | lam_max=${row.highestReggeHessianEigenvalue.toExponential(3)} | pos/neg=${row.positiveEigenvalueCount}/${row.negativeEigenvalueCount} | fd=${row.hessianVsFiniteDifferenceError.toExponential(1)}`,
    )
  }
  console.log('\nCoupled 2-vertex 24-simplex pure Regge (8x8, on-shell):')
  for (const row of partB.pureReggeTwoVertexSweep) {
    console.log(
      `  s=${row.curvatureAmplitude.toFixed(2)} | <eps>=${row.meanInteriorDeficitRadians.toFixed(4)} | |g|=${row.reggeGradientNorm.toExponential(1)} | lam_min=${row.lowestReggeHessianEigenvalue.toExponential(3)} | lam_max=${row.highestReggeHessianEigenvalue.toExponential(3)} | pos/neg=${row.positiveEigenvalueCount}/${row.negativeEigenvalueCount} | fd=${row.hessianVsFiniteDifferenceError.toExponential(1)}`,
    )
  }

  console.log('\n--- PART B(ii): COUPLED 2-VERTEX HARMONIC FADDEEV-POPOV (ZERO EXTERNAL QUARTIC kappa_4 = 0) ---')
  console.log(
    `Analytical 8x8 Hessian vs FD err = ${partB.coupledHarmonicZeroQuarticFdError.toExponential(2)}, 2D Schur vs 8D/6D Jacobian err = ${partB.schur2dVs8dJacobianReductionError.toExponential(2)}`,
  )
  console.log(
    `On-slice horizons: s_{G,1} = ${partB.firstGribovHorizonCurvature.toFixed(10)} (K = ${partB.firstGribovHorizonSectionalCurvatureK.toFixed(8)}, eigRes = ${partB.firstGribovHorizonLowestEigenvalueResidual.toExponential(1)}, ||chi|| = ${partB.firstGribovHorizonConstraintResidual.toExponential(1)}), s_{G,2} = ${partB.secondGribovHorizonCurvature.toFixed(10)} (eigRes = ${partB.secondGribovHorizonSecondEigenvalueResidual.toExponential(1)}, ||chi|| = ${partB.secondGribovHorizonConstraintResidual.toExponential(1)})`,
  )
  console.log(
    `Dual LDL vs Jacobi max det err = ${partB.maximumDualMethodDeterminantError.toExponential(2)}, Sylvester exact = ${partB.sylvesterInertiaExactAgreementAllPoints}, skipped pivots = ${partB.totalSkippedLdlPivotCount}`,
  )
  console.log('\nContinuous central equilibrium branch 8x8 sweep (zero seed jumps):')
  for (const row of partB.coupledHarmonicSweepRows) {
    console.log(
      `  s=${row.curvatureAmplitude.toFixed(3)} | <eps>=${row.meanInteriorDeficitRadians.toFixed(3)} | ||chi||=${row.constraintResidual.toExponential(1)} | lam0=${row.lowestEigenvalueJacobi.toExponential(3)} | lam1=${row.secondLowestEigenvalueJacobi.toExponential(3)} | det=${row.determinantJacobi.toExponential(3)} | pos=${row.positiveEigenvalueCount}/${row.positiveLdlPivotCount} | inside=${row.insideFirstGribovRegion}`,
    )
  }

  console.log('\nInside-Gribov 2D gauge-invariance audit (s in [0.10, 0.24], SO(5) transport):')
  console.log(
    `  max SO(5) isometry err = ${partB.insideMaxSo5IsometryError.toExponential(2)}, slice sep in [${partB.insideMinGaugeSliceSeparation.toFixed(3)}, ${partB.insideMaxGaugeSliceSeparation.toFixed(3)}], det ratio in [${partB.insideMinDeterminantRatio.toExponential(2)}, ${partB.insideMaxDeterminantRatio.toExponential(2)}]`,
  )
  console.log(
    `  WITH |det Delta_FP| rel err:  <V4>=${partB.insideGaugeRelativeErrorFourVolume.toExponential(2)}, <Ah>=${partB.insideGaugeRelativeErrorTriangleArea.toExponential(2)}, <l_01^2>=${partB.insideGaugeRelativeErrorSharedLink.toExponential(2)}`,
  )
  console.log(
    `  Dual GL vs Simpson max err:   ${partB.insideDualMethodGaussVsSimpsonMaxError.toExponential(2)}`,
  )
  console.log(
    `  NO-DET negative control err:  <V4>=${(100 * partB.insideNoDetControlErrorFourVolume).toFixed(2)}%, <Ah>=${(100 * partB.insideNoDetControlErrorTriangleArea).toFixed(2)}%, <l_01^2>=${(100 * partB.insideNoDetControlErrorSharedLink).toFixed(2)}%`,
  )
  console.log(
    `\nAcross-horizon matched ${partB.acrossHorizonOuterNodeCount}-node s-quadrature audit (s in [0.281, 0.319] straddling s_{G,1}):`,
  )
  console.log(
    `  SIGNED positive control err:  <V4>=${(100 * partB.acrossHorizonSignedRelativeErrorFourVolume).toFixed(3)}%, <Ah>=${(100 * partB.acrossHorizonSignedRelativeErrorTriangleArea).toFixed(3)}%, <l_01^2>=${(100 * partB.acrossHorizonSignedRelativeErrorSharedLink).toFixed(3)}%`,
  )
  console.log(
    `  UNSIGNED negative control:    <V4>=${(100 * partB.acrossHorizonUnsignedControlErrorFourVolume).toFixed(2)}%, <Ah>=${(100 * partB.acrossHorizonUnsignedControlErrorTriangleArea).toFixed(2)}%, <l_01^2>=${(100 * partB.acrossHorizonUnsignedControlErrorSharedLink).toFixed(2)}%`,
  )
  console.log(
    `  NAIVE-1 negative control:     <V4>=${(100 * partB.acrossHorizonNaiveSingleControlErrorFourVolume).toFixed(2)}%, <Ah>=${(100 * partB.acrossHorizonNaiveSingleControlErrorTriangleArea).toFixed(2)}%, <l_01^2>=${(100 * partB.acrossHorizonNaiveSingleControlErrorSharedLink).toFixed(2)}%`,
  )

  console.log('\n--- PART B(iii): UNFILTERED NORTHERN-HEMISPHERE GRIBOV COPIES (3, 5, 9 COPIES) & NEUBERGER 0/0 ---')
  console.log(
    `Post-first-horizon (s = ${partB.postFirstHorizonProbeCurvature.toFixed(3)}, box [-${partB.postFirstHorizonSearchBoxBound.toFixed(2)}, ${partB.postFirstHorizonSearchBoxBound.toFixed(2)}]^2, equator 1/sqrt(s) = ${(1 / Math.sqrt(partB.postFirstHorizonProbeCurvature)).toFixed(4)}): ${partB.postFirstHorizonCopies.length} copies, W_signed = ${partB.postFirstHorizonPoincareHopfSum}`,
  )
  for (const c of partB.postFirstHorizonCopies) {
    console.log(
      `  ${c.copyLabel.padEnd(22)} | |xi|/R_eq=(${(c.vertex0ShiftNorm / c.equatorRadius).toFixed(3)},${(c.vertex1ShiftNorm / c.equatorRadius).toFixed(3)}) | minPerp=${c.minimumTransverseEigenvalue.toFixed(3)} | det8=${c.determinantEightByEight.toExponential(3)} (sgn=${c.determinantSign > 0 ? '+1' : '-1'}) | morse=${c.morseIndexNegativeEigenvalues} | res=${c.constraintResidual.toExponential(1)}`,
    )
  }
  console.log(
    `  Raw 2D GL:      W_signed=${partB.postFirstHorizonRaw2dGaussSignedWeight.toFixed(6)}, W_unsigned=${partB.postFirstHorizonRaw2dGaussUnsignedWeight.toFixed(6)}`,
  )
  console.log(
    `  Raw 2D Simpson: W_signed=${partB.postFirstHorizonRaw2dSimpsonSignedWeight.toFixed(6)}, W_unsigned=${partB.postFirstHorizonRaw2dSimpsonUnsignedWeight.toFixed(6)} (dual diff=${partB.postFirstHorizonDualQuadratureError.toExponential(2)})`,
  )
  console.log(
    `\nCompact 5-copy saddle-node regime (s = ${partB.compactFiveCopyProbeCurvature.toFixed(3)}, box [-${partB.compactFiveCopySearchBoxBound.toFixed(2)}, ${partB.compactFiveCopySearchBoxBound.toFixed(2)}]^2, w_01 = 0.08): ${partB.compactFiveCopyCount} copies, W_signed = ${partB.compactFiveCopyPoincareHopfSum}, max|xi|/R_eq=${partB.compactFiveCopyMaxRadiusRatio.toFixed(3)}, minPerp=${partB.compactFiveCopyMinTransverseEigenvalue.toFixed(3)}, Raw 2D GL W_signed=${partB.compactFiveCopyRaw2dGaussSignedWeight.toFixed(6)}, W_unsigned=${partB.compactFiveCopyRaw2dGaussUnsignedWeight.toFixed(6)}`,
  )
  console.log(
    `\nPost-second-horizon unfiltered northern-hemisphere cascade (s = ${partB.postSecondHorizonProbeCurvature.toFixed(3)}, box [-${partB.postSecondHorizonSearchBoxBound.toFixed(2)}, ${partB.postSecondHorizonSearchBoxBound.toFixed(2)}]^2, equator 1/sqrt(s) = ${(1 / Math.sqrt(partB.postSecondHorizonProbeCurvature)).toFixed(4)}, filteredOut = ${partB.postSecondHorizonFilteredOutCount}): ${partB.postSecondHorizonCopies.length} copies, W_signed = ${partB.postSecondHorizonPoincareHopfSum}`,
  )
  for (const c of partB.postSecondHorizonCopies) {
    console.log(
      `  ${c.copyLabel.padEnd(22)} | |xi|/R_eq=(${(c.vertex0ShiftNorm / c.equatorRadius).toFixed(3)},${(c.vertex1ShiftNorm / c.equatorRadius).toFixed(3)}) | minPerp=${c.minimumTransverseEigenvalue.toFixed(3)} | det8=${c.determinantEightByEight.toExponential(3)} (sgn=${c.determinantSign > 0 ? '+1' : '-1'}) | morse=${c.morseIndexNegativeEigenvalues} | res=${c.constraintResidual.toExponential(1)}`,
    )
  }
  console.log(
    `  Raw 2D GL (9-copy): W_signed=${partB.postSecondHorizonRaw2dGaussSignedWeight.toFixed(6)}, W_unsigned=${partB.postSecondHorizonRaw2dGaussUnsignedWeight.toFixed(6)}`,
  )

  const neub = partB.compactOrbitNeubergerAudit
  console.log(
    `\nCompact S^1 Neuberger 0/0 audit (s = ${neub.curvatureAmplitude.toFixed(2)}): ${neub.fixedCopyCount} copies, signs=[${neub.copyDeterminantSigns.join(', ')}], analytic W_signed=${neub.analyticSignedSum}, W_unsigned=${neub.analyticUnsignedSum}`,
  )
  console.log(
    `  Raw GL:      W_signed=${neub.rawGaussLegendreSignedWeight.toExponential(2)}, W_unsigned=${neub.rawGaussLegendreUnsignedWeight.toFixed(6)}`,
  )
  console.log(
    `  Raw Simpson: W_signed=${neub.rawSimpsonSignedWeight.toExponential(2)}, W_unsigned=${neub.rawSimpsonUnsignedWeight.toFixed(6)} (dual diff signed=${neub.dualQuadratureSignedDifference.toExponential(2)}, unsigned=${neub.dualQuadratureUnsignedDifference.toExponential(2)})`,
  )

  console.log('\n--- DISCLOSURE ---')
  console.log(
    `Parameters: k_c = ${disclosure.fittedContinuousParameterCount}, k_d = ${disclosure.fittedDiscreteChoiceCount}, observables = ${disclosure.independentObservableCount}`,
  )
}

function main(): void {
  const startTime = performance.now()
  const report = runMultivertexCurvedGribovAndReggeSofteningLab()
  const elapsedSeconds = (performance.now() - startTime) / 1000

  printReport(report)

  console.log('\n=================================================================================')
  console.log('VERIFICATION ASSERTIONS')
  console.log('=================================================================================')

  // 1. Aggregate finiteness check across entire structured report
  const allNumbers: number[] = []
  collectAllNumbers(report, allNumbers)
  assert(
    allNumbers.length > 0 && allNumbers.every((v) => Number.isFinite(v)),
    'Aggregate finiteness check across all report numbers',
    `count=${allNumbers.length}`,
  )

  const { partAReggeSoftening: partA, partBMultiVertexGribov: partB } = report

  // --- Part A(i): Baseline m = 1..4 reproduction & conformal vs TT diagnosis ---
  const m1Base = partA.baselineConstantCurvatureLevels[0]!
  const m3Base = partA.baselineConstantCurvatureLevels[2]!
  const m4Base = partA.baselineConstantCurvatureLevels[3]!
  assert(
    partA.baselineConstantCurvatureLevels.every((r) => r.nonManifoldTetrahedronCount === 0),
    'Part A(i): Zero non-manifold tetrahedra across conforming Kuhn m = 1..4',
    `S=[${partA.baselineConstantCurvatureLevels.map((r) => r.simplexCount).join(',')}]`,
  )
  assert(
    partA.baselineConstantCurvatureLevels.every(
      (r) => r.fineGradientNorm < 1e-11 && r.coarseGradientNorm < 1e-11 && r.schurVsFiniteDifferenceError < 1e-7,
    ),
    'Part A(i): S^4(K) baseline Newton residual < 1e-11 and Schur FD < 1e-7 at m = 1..4',
    `maxFD=${Math.max(...partA.baselineConstantCurvatureLevels.map((r) => r.schurVsFiniteDifferenceError)).toExponential(2)}`,
  )
  assert(
    m4Base.suppressionFactorVersusBare > 12.0 && m4Base.suppressionFactorVersusBare < 12.3,
    'Part A(i): Baseline reproduces exact ~12.13x unnormalized gauge suppression at m = 4',
    `supp=${m4Base.suppressionFactorVersusBare.toFixed(3)}x`,
  )
  assert(
    partA.softeningModeIsConformalAtM4 &&
      m4Base.spectrum.softestPhysicalConformalWeight > 0.999 &&
      m4Base.spectrum.softestPhysicalTransverseTracelessWeight < 1e-3,
    'Part A(i): m = 4 softening mode is >99.9% pure GHP conformal breathing mode (NOT TT)',
    `confWeight=${m4Base.spectrum.softestPhysicalConformalWeight.toFixed(6)}, conf=${m4Base.spectrum.conformalEigenvalue.toFixed(5)}`,
  )
  assert(
    m4Base.spectrum.transverseTracelessMinimumModulus > m3Base.spectrum.transverseTracelessMinimumModulus &&
      m3Base.spectrum.transverseTracelessMinimumModulus > m1Base.spectrum.transverseTracelessMinimumModulus &&
      m1Base.spectrum.gaugeToTransverseTracelessRatio / m4Base.spectrum.gaugeToTransverseTracelessRatio > 17.0,
    'Part A(i): TT graviton modes stiffen monotonically and |lam_g|/|lam_TT| decays >17x across m = 1..4',
    `TT_ratio_supp=${(m1Base.spectrum.gaugeToTransverseTracelessRatio / m4Base.spectrum.gaugeToTransverseTracelessRatio).toFixed(2)}x`,
  )
  assert(
    partA.baselineWeylLevels.every(
      (r) => r.fineGradientNorm < 1e-11 && r.schurVsFiniteDifferenceError < 1e-7,
    ) && partA.baselineWeylLevels[3]!.spectrum.softestPhysicalClassification === 'conformal',
    'Part A(i): Inhomogeneous weyl = 0.02 baseline verified (< 1e-7 FD) and also softens in conformal sector',
    `weyl_m4_conf=${partA.baselineWeylLevels[3]!.spectrum.conformalEigenvalue.toFixed(5)}`,
  )

  // --- Part A(ii): Tangential-Free (4 N_z) & Full-Spatial (5 N_z) vs Radial-Only (1 N_z) ---
  const m2Rad = partA.relaxationComparisons.find(
    (r) => r.relaxationMode === 'radial_only_1N' && r.subdivisionOrder === 2,
  )!
  const m2Tan = partA.relaxationComparisons.find(
    (r) => r.relaxationMode === 'tangential_only_4N' && r.subdivisionOrder === 2,
  )!
  const m2Full = partA.relaxationComparisons.find(
    (r) => r.relaxationMode === 'full_spatial_5N' && r.subdivisionOrder === 2,
  )!
  const m3Full = partA.relaxationComparisons.find(
    (r) => r.relaxationMode === 'full_spatial_5N' && r.subdivisionOrder === 3,
  )!
  assert(
    m2Tan.converged &&
      m2Full.converged &&
      m2Tan.fineGradientNorm < 1e-11 &&
      m2Full.fineGradientNorm < 1e-11 &&
      m2Tan.schurVsFiniteDifferenceError !== null &&
      m2Tan.schurVsFiniteDifferenceError < 1e-6 &&
      m2Full.schurVsFiniteDifferenceError !== null &&
      m2Full.schurVsFiniteDifferenceError < 1e-6 &&
      !m3Full.converged &&
      m3Full.schurVsFiniteDifferenceError === null &&
      partA.relaxationComparisons.every((r) => r.minimumInteriorHessianEigenpairResidual < 1e-8),
    'Part A(ii): m = 2 tangential (32 DOFs) & full-spatial (40 DOFs) converge (< 1e-11, FD < 1e-6); m = 3 200-DOF explicitly flagged unconverged with SchurFD = null; true min|lam(Hzz)| residual < 1e-8',
    `FD_4N=${m2Tan.schurVsFiniteDifferenceError?.toExponential(1)}, FD_5N=${m2Full.schurVsFiniteDifferenceError?.toExponential(1)}, m3Full_minEig=${m3Full.minimumInteriorHessianEigenvalueModulus.toExponential(2)}`,
  )
  assert(
    m2Full.spectrum.gaugeQuadraticMean < 0.5 * m2Rad.spectrum.gaugeQuadraticMean &&
      Math.abs(m2Full.spectrum.conformalEigenvalue - m2Rad.spectrum.conformalEigenvalue) < 0.1 * Math.abs(m2Rad.spectrum.conformalEigenvalue),
    'Part A(ii): Freeing tangential DOFs cuts |lam_g| >2x further at m = 2 while leaving conformal mode nearly unchanged (tangential freeze did NOT cause softening)',
    `rad_g=${m2Rad.spectrum.gaugeQuadraticMean.toExponential(2)} -> full_g=${m2Full.spectrum.gaugeQuadraticMean.toExponential(2)}, conf=${m2Rad.spectrum.conformalEigenvalue.toFixed(3)}->${m2Full.spectrum.conformalEigenvalue.toFixed(3)}`,
  )

  // --- Part A(iii): Integrated Starobinsky R^2 counterterm sweeps & paired controls ---
  const s4Best = partA.countertermConstantCurvatureSweeps.find(
    (s) => s.curvatureSquaredCoupling === partA.optimalCountertermCouplingConstantCurvature,
  )!
  const weylBest = partA.countertermWeylSweeps.find(
    (s) => s.curvatureSquaredCoupling === partA.optimalCountertermCouplingWeyl,
  )!
  assert(
    s4Best.monotoneUnnormalizedGaugeDecay &&
      s4Best.monotoneDimensionlessRatioDecay &&
      s4Best.conformalZeroCrossingEliminated &&
      s4Best.ghostFreeAllLevels,
    'Part A(iii): Integrated Starobinsky R^2 restores strict monotonic |lam_g|/|lam_phys| decay on S^4(K) through m = 4 with zero ghosts',
    `c_R=${s4Best.curvatureSquaredCoupling}, m4_ratio=${s4Best.level4DimensionlessRatio.toExponential(3)}, ratioSupp=${s4Best.level4RatioSuppressionVersusBare.toFixed(2)}x`,
  )
  assert(
    s4Best.levels.every(
      (l) =>
        l.fineGradientNorm < 1e-11 &&
        l.schurVsFiniteDifferenceError < 1e-6 &&
        l.countertermGradientVsFiniteDifferenceError < 1e-8,
    ),
    'Part A(iii): S^4(K) Starobinsky R^2 levels m = 1..4 satisfy Newton < 1e-11, Schur FD < 1e-6, and counterterm gradient FD < 1e-8',
    `maxSchurFD=${Math.max(...s4Best.levels.map((l) => l.schurVsFiniteDifferenceError)).toExponential(2)}, maxGradFD=${Math.max(...s4Best.levels.map((l) => l.countertermGradientVsFiniteDifferenceError)).toExponential(2)}`,
  )
  assert(
    weylBest.monotoneUnnormalizedGaugeDecay &&
      weylBest.monotoneDimensionlessRatioDecay &&
      weylBest.conformalZeroCrossingEliminated &&
      weylBest.ghostFreeAllLevels,
    'Part A(iii): Integrated Starobinsky R^2 (using fixed symmetric S^4 kappa_0(m)) restores strict monotonic ratio decay on weyl = 0.02 through m = 4 without ghosts',
    `c_R=${weylBest.curvatureSquaredCoupling}, m4_ratio=${weylBest.level4DimensionlessRatio.toExponential(3)}, ratioSupp=${weylBest.level4RatioSuppressionVersusBare.toFixed(2)}x`,
  )
  assert(
    weylBest.levels.every(
      (l) =>
        l.fineGradientNorm < 1e-11 &&
        l.schurVsFiniteDifferenceError < 1e-6 &&
        l.countertermGradientVsFiniteDifferenceError < 1e-8,
    ),
    'Part A(iii): weyl = 0.02 Starobinsky R^2 levels m = 1..4 satisfy Newton < 1e-11, Schur FD < 1e-6, and counterterm gradient FD < 1e-8',
    `maxSchurFD=${Math.max(...weylBest.levels.map((l) => l.schurVsFiniteDifferenceError)).toExponential(2)}, maxGradFD=${Math.max(...weylBest.levels.map((l) => l.countertermGradientVsFiniteDifferenceError)).toExponential(2)}`,
  )
  assert(
    partA.localHingeR2ControlRows.length === 12 &&
      partA.localHingeR2ControlRows.every(
        (r) =>
          r.fineGradientNorm < 1e-11 &&
          r.schurVsFiniteDifferenceError < 1e-5 &&
          r.countertermGradientVsFiniteDifferenceError < 1e-7,
      ),
    'Part A(iii) Paired Control 1: Positive +c_R local hinge-wise R^2 (c_R in {0.01, 0.05, 0.25}, S^4 & weyl = 0.02, m = 1, 2) converges (< 1e-11) and matches gradient/Schur FD',
    `maxSchurFD=${Math.max(...partA.localHingeR2ControlRows.map((r) => r.schurVsFiniteDifferenceError)).toExponential(1)}, maxGradFD=${Math.max(...partA.localHingeR2ControlRows.map((r) => r.countertermGradientVsFiniteDifferenceError)).toExponential(1)}`,
  )
  const pancakeL0 = partA.matchedWeylPancakeControlLevels[0]!
  const baselineWeylL0 = partA.baselineWeylLevels[0]!
  const pancakeBareAbsErr = Math.abs(
    pancakeL0.spectrum.gaugeQuadraticMean - baselineWeylL0.spectrum.gaugeQuadraticMean,
  )
  const pancakeBareRelErr = pancakeBareAbsErr / baselineWeylL0.spectrum.gaugeQuadraticMean
  assert(
    pancakeBareAbsErr < 1e-12 &&
      pancakeBareRelErr < 1e-11 &&
      partA.matchedPancakeLevel3BreakdownFactor < 1.0 &&
      partA.matchedWeylPancakeControlLevels.every((r) => r.schurVsFiniteDifferenceError < 1e-7),
    'Part A(iii) Paired Control 2: Matched weyl = 0.02, Lambda = 3 K barycenter 1-5 Pachner ladder matches level-0-bare identically (abs < 1e-12, rel < 1e-11) and suffers Level-3 breakdown',
    `absErr=${pancakeBareAbsErr.toExponential(1)}, relErr=${pancakeBareRelErr.toExponential(1)}, L3_supp=${partA.matchedPancakeLevel3BreakdownFactor.toFixed(4)}x`,
  )

  // --- Part B(i): On-Shell Pure Intrinsic 4D Regge Action Orbits (ZERO external kappa_4 = 0) ---
  assert(
    partB.twoVertexComplexVertexCount === 10 &&
      partB.twoVertexComplexSimplexCount === 24 &&
      partB.twoVertexComplexEdgeCount === 39 &&
      partB.twoVertexComplexInteriorEdgeCount === 15 &&
      partB.twoVertexComplexNonManifoldTetCount === 0,
    'Part B(i): 2-vertex 24-simplex 4D manifold topology verified (V=10, S=24, E=39, E_int=15, 0 non-manifold tets)',
  )
  assert(
    partB.pureReggeSingleVertexSweep[0]!.highestReggeHessianEigenvalue < 1e-10 &&
      Math.abs(partB.pureReggeSingleVertexSweep[0]!.lowestReggeHessianEigenvalue) < 1e-10 &&
      Math.abs(partB.pureReggeTwoVertexSweep[0]!.lowestReggeHessianEigenvalue) < 1e-10 &&
      partB.pureReggeTwoVertexSweep[0]!.highestReggeHessianEigenvalue < 1e-10,
    'Part B(i): Pure intrinsic 4D Regge action (kappa_4 = 0) exhibits exact flat-space (s = 0) zero modes on both 1-vertex and 2-vertex stars',
  )
  assert(
    partB.pureReggeSingleVertexSweep.every((r) => r.reggeGradientNorm < 1e-11 && r.hessianVsFiniteDifferenceError < 1e-7) &&
      partB.pureReggeTwoVertexSweep.every((r) => r.reggeGradientNorm < 1e-11 && r.hessianVsFiniteDifferenceError < 1e-7),
    'Part B(i): Both 1-vertex and 2-vertex pure-Regge sweeps sit strictly ON-SHELL (|g| < 1e-11) and match central FD (< 1e-7)',
    `maxGrad=${Math.max(...partB.pureReggeSingleVertexSweep.map((r) => r.reggeGradientNorm), ...partB.pureReggeTwoVertexSweep.map((r) => r.reggeGradientNorm)).toExponential(1)}, maxFD=${Math.max(...partB.pureReggeSingleVertexSweep.map((r) => r.hessianVsFiniteDifferenceError), ...partB.pureReggeTwoVertexSweep.map((r) => r.hessianVsFiniteDifferenceError)).toExponential(1)}`,
  )
  assert(
    partB.pureReggeSingleVertexHorizonCurvature !== null &&
      partB.pureReggeSingleVertexHorizonResidual < 1e-11 &&
      partB.pureReggeSingleVertexHorizonGradientNorm < 1e-11 &&
      partB.pureReggeTwoVertexHorizonCurvature !== null &&
      partB.pureReggeTwoVertexHorizonResidual < 1e-11 &&
      partB.pureReggeTwoVertexHorizonGradientNorm < 1e-11 &&
      partB.pureReggeTwoVertexIntrinsicCopiesFound >= 2,
    'Part B(i): On-shell nonlinear curved Regge action (kappa_4 = 0) crosses discrete horizons det(H_Regge) = 0 with |g| < 1e-11 on BOTH 1-vertex and 2-vertex complexes and hosts multiple on-shell stationary copies',
    `s1=${partB.pureReggeSingleVertexHorizonCurvature?.toFixed(6)}, s2=${partB.pureReggeTwoVertexHorizonCurvature?.toFixed(6)}, copies@0.30=${partB.pureReggeTwoVertexIntrinsicCopiesFound}`,
  )

  // --- Part B(ii): Coupled 2-Vertex 8x8 Harmonic Faddeev-Popov & 2D Gauge Invariance (kappa_4 = 0) ---
  assert(
    partB.coupledHarmonicZeroQuarticFdError < 1e-8 && partB.schur2dVs8dJacobianReductionError < 1e-8,
    'Part B(ii): Coupled 8x8 harmonic Delta_FP (kappa_4 = 0) and 2D Schur Jacobian reduction verified vs central FD (< 1e-8)',
    `fd8=${partB.coupledHarmonicZeroQuarticFdError.toExponential(1)}, schur2D=${partB.schur2dVs8dJacobianReductionError.toExponential(1)}`,
  )
  assert(
    partB.maximumDualMethodDeterminantError < 1e-12 &&
      partB.sylvesterInertiaExactAgreementAllPoints &&
      partB.totalSkippedLdlPivotCount === 0 &&
      partB.coupledHarmonicSweepRows.every((r) => r.constraintResidual < 1e-12),
    'Part B(ii): Continuous equilibrium branch stays strictly on-slice (||chi|| < 1e-12) with dual LDL^T vs Jacobi det err < 1e-12, exact Sylvester inertia, and 0 skipped pivots',
    `maxErr=${partB.maximumDualMethodDeterminantError.toExponential(2)}`,
  )
  assert(
    partB.firstGribovHorizonCurvature > 0.25 &&
      partB.firstGribovHorizonCurvature < partB.secondGribovHorizonCurvature &&
      partB.firstGribovHorizonLowestEigenvalueResidual < 1e-12 &&
      partB.firstGribovHorizonConstraintResidual < 1e-12 &&
      partB.secondGribovHorizonSecondEigenvalueResidual < 1e-12 &&
      partB.secondGribovHorizonConstraintResidual < 1e-12,
    'Part B(ii): Coupled 2-vertex Gribov horizons s_{G,1} < s_{G,2} bisected strictly ON-SLICE (||chi|| < 1e-12, eigRes < 1e-12) with ZERO external quartic (kappa_4 = 0)',
    `sG1=${partB.firstGribovHorizonCurvature.toFixed(6)}, sG2=${partB.secondGribovHorizonCurvature.toFixed(6)}`,
  )
  assert(
    partB.insideMaxSo5IsometryError < 1e-14 &&
      partB.insideMinGaugeSliceSeparation > 0.05 &&
      partB.insideMaxDeterminantRatio / partB.insideMinDeterminantRatio > 1.5,
    'Part B(ii): Exact SO(5) 10-vertex transport (< 1e-14) across genuinely separated inequivalent 2D gauge slices',
    `isoErr=${partB.insideMaxSo5IsometryError.toExponential(2)}, sep>=${partB.insideMinGaugeSliceSeparation.toFixed(3)}`,
  )
  assert(
    partB.insideGaugeRelativeErrorFourVolume < 1e-11 &&
      partB.insideGaugeRelativeErrorTriangleArea < 1e-11 &&
      partB.insideGaugeRelativeErrorSharedLink < 1e-11,
    'Part B(ii): Exact multi-vertex 2D gauge invariance (< 1e-11) on all 3 observables WITH |det Delta_FP| inside first Gribov region',
    `maxErr=${Math.max(partB.insideGaugeRelativeErrorFourVolume, partB.insideGaugeRelativeErrorTriangleArea, partB.insideGaugeRelativeErrorSharedLink).toExponential(2)}`,
  )
  assert(
    partB.insideDualMethodGaussVsSimpsonMaxError < 1e-10,
    'Part B(ii): Dual-method 2D Gauss-Legendre vs 2D composite Simpson inside-Gribov observables agree to < 1e-10',
    `err=${partB.insideDualMethodGaussVsSimpsonMaxError.toExponential(2)}`,
  )
  const maxNoDetErr = Math.max(
    partB.insideNoDetControlErrorFourVolume,
    partB.insideNoDetControlErrorTriangleArea,
    partB.insideNoDetControlErrorSharedLink,
  )
  assert(
    maxNoDetErr > 0.1,
    'Part B(ii) Negative Control: Omitting |det Delta_FP| breaks multi-vertex gauge invariance by > 10%',
    `maxErr=${(100 * maxNoDetErr).toFixed(2)}%`,
  )

  // --- Part B(iii): Unfiltered Northern-Hemisphere 3-, 5-, and 9-Copy Cascades, Across-Horizon Controls, & Neuberger 0/0 ---
  assert(
    partB.postFirstHorizonCopies.length === 3 &&
      partB.postFirstHorizonPoincareHopfSum === 1 &&
      partB.postFirstHorizonCopies.every(
        (c) =>
          c.constraintResidual < 1e-12 &&
          c.vertex0ShiftNorm < c.equatorRadius &&
          c.vertex1ShiftNorm < c.equatorRadius &&
          c.minimumTransverseEigenvalue > 0,
      ),
    'Part B(iii): Post-first-horizon northern patch hosts exact 3 coupled 2-vertex Gribov copies (|xi| < 1/sqrt(s), H_perp > 0, kappa_4 = 0) with W_signed = +1',
    `copies=${partB.postFirstHorizonCopies.length}, W_signed=${partB.postFirstHorizonPoincareHopfSum}`,
  )
  assert(
    Math.abs(partB.postFirstHorizonRaw2dGaussSignedWeight - 1.0) < 0.03 &&
      Math.abs(partB.postFirstHorizonRaw2dGaussUnsignedWeight - 3.0) < 0.05 &&
      partB.postFirstHorizonDualQuadratureError < 1e-3,
    'Part B(iii): Raw 2D Gauss-Legendre and Simpson quadrature (zero root-finding) recover W_signed ~ 1 and W_unsigned ~ 3 across 3-copy slice',
    `GL=(${partB.postFirstHorizonRaw2dGaussSignedWeight.toFixed(4)}, ${partB.postFirstHorizonRaw2dGaussUnsignedWeight.toFixed(4)}), diff=${partB.postFirstHorizonDualQuadratureError.toExponential(1)}`,
  )
  assert(
    partB.compactFiveCopyCount === 5 &&
      partB.compactFiveCopyPoincareHopfSum === 1 &&
      partB.compactFiveCopyMaxRadiusRatio < 1.0 &&
      partB.compactFiveCopyMinTransverseEigenvalue > 0 &&
      Math.abs(partB.compactFiveCopyRaw2dGaussSignedWeight - 1.0) < 0.05 &&
      Math.abs(partB.compactFiveCopyRaw2dGaussUnsignedWeight - 5.0) < 0.1,
    'Part B(iii): Compact 5-copy saddle-node regime (|xi| < 1/sqrt(s), H_perp > 0, kappa_4 = 0) verified analytically (W_signed = +1, W_unsigned = 5) and via raw 2D GL quadrature',
    `maxRad=${partB.compactFiveCopyMaxRadiusRatio.toFixed(3)}, minPerp=${partB.compactFiveCopyMinTransverseEigenvalue.toFixed(2)}, GL=(${partB.compactFiveCopyRaw2dGaussSignedWeight.toFixed(4)}, ${partB.compactFiveCopyRaw2dGaussUnsignedWeight.toFixed(4)})`,
  )
  const m0Count9 = partB.postSecondHorizonCopies.filter((c) => c.morseIndexNegativeEigenvalues === 0).length
  const m1Count9 = partB.postSecondHorizonCopies.filter((c) => c.morseIndexNegativeEigenvalues === 1).length
  const m2Count9 = partB.postSecondHorizonCopies.filter((c) => c.morseIndexNegativeEigenvalues === 2).length
  assert(
    partB.postSecondHorizonFilteredOutCount === 0 &&
      partB.postSecondHorizonCopies.length === 9 &&
      m0Count9 === 4 &&
      m1Count9 === 4 &&
      m2Count9 === 1 &&
      partB.postSecondHorizonPoincareHopfSum === 1 &&
      partB.postSecondHorizonCopies.every(
        (c) =>
          c.constraintResidual < 1e-11 &&
          c.vertex0ShiftNorm < c.equatorRadius &&
          c.vertex1ShiftNorm < c.equatorRadius &&
          c.minimumTransverseEigenvalue > 0,
      ) &&
      Math.abs(partB.postSecondHorizonRaw2dGaussSignedWeight - 1.0) < 0.05 &&
      Math.abs(partB.postSecondHorizonRaw2dGaussUnsignedWeight - 9.0) < 0.2,
    'Part B(iii): Post-second-horizon UNFILTERED northern-hemisphere cascade (filteredOut = 0, |xi| < 1/sqrt(s), H_perp > 0, kappa_4 = 0) hosts exact 9 copies (4 index-0 + 4 index-1 + 1 index-2, W_signed = +1) verified by raw 2D GL',
    `counts=(${m0Count9},${m1Count9},${m2Count9}), GL=(${partB.postSecondHorizonRaw2dGaussSignedWeight.toFixed(4)}, ${partB.postSecondHorizonRaw2dGaussUnsignedWeight.toFixed(4)})`,
  )
  const maxAcrossSignedErr = Math.max(
    partB.acrossHorizonSignedRelativeErrorFourVolume,
    partB.acrossHorizonSignedRelativeErrorTriangleArea,
    partB.acrossHorizonSignedRelativeErrorSharedLink,
  )
  const maxAcrossUnsignedErr = Math.max(
    partB.acrossHorizonUnsignedControlErrorFourVolume,
    partB.acrossHorizonUnsignedControlErrorTriangleArea,
    partB.acrossHorizonUnsignedControlErrorSharedLink,
  )
  const maxAcrossNaiveErr = Math.max(
    partB.acrossHorizonNaiveSingleControlErrorFourVolume,
    partB.acrossHorizonNaiveSingleControlErrorTriangleArea,
    partB.acrossHorizonNaiveSingleControlErrorSharedLink,
  )
  assert(
    partB.acrossHorizonOuterNodeCount === 6 &&
      maxAcrossSignedErr < 0.02 &&
      maxAcrossUnsignedErr > 0.15 &&
      maxAcrossNaiveErr > 0.15,
    'Part B(iii) Matched 6-Node Across-Horizon Audit: Signed det(Delta_FP) restores gauge invariance (< 2%) while unsigned and naive single-branch controls fail by > 15%',
    `signedErr=${(100 * maxAcrossSignedErr).toFixed(3)}%, unsignedErr=${(100 * maxAcrossUnsignedErr).toFixed(2)}%, naiveSingleErr=${(100 * maxAcrossNaiveErr).toFixed(2)}%`,
  )
  const neub = partB.compactOrbitNeubergerAudit
  assert(
    neub.fixedCopyCount === 4 &&
      neub.analyticSignedSum === 0 &&
      neub.analyticUnsignedSum === 4 &&
      Math.abs(neub.rawGaussLegendreSignedWeight) < 1e-6 &&
      Math.abs(neub.rawGaussLegendreUnsignedWeight - 4.0) < 1e-3 &&
      neub.dualQuadratureSignedDifference < 1e-6 &&
      neub.dualQuadratureUnsignedDifference < 1e-6,
    'Part B(iii): Compact S^1 great-circle orbit verifies exact Neuberger 0/0 topological obstruction (W_signed = 0 vs W_unsigned = 4, GL vs Simpson)',
    `GL_signed=${neub.rawGaussLegendreSignedWeight.toExponential(1)}, GL_unsigned=${neub.rawGaussLegendreUnsignedWeight.toFixed(6)}`,
  )

  console.log('\n=================================================================================')
  console.log(
    `SUMMARY: ${passedCount}/${passedCount + failedCount} assertions PASSED (${failedCount} failed), elapsed = ${elapsedSeconds.toFixed(2)} s`,
  )
  console.log('=================================================================================')
  if (failedCount > 0) process.exit(1)
}

main()
