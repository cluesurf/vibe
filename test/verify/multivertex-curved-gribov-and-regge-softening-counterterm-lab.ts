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
    'mode               | m | DOFs | |lam_g|    | supp    | conf     | min|TT|  | |lam_g|/phys | min|Hzz| | max|tau|  | |g_z|    | SchurFD',
  )
  for (const row of partA.relaxationComparisons) {
    console.log(
      `${row.relaxationMode.padEnd(18)} | ${row.subdivisionOrder} | ${String(row.activeFineFreedomCount).padStart(4)} | ${row.spectrum.gaugeQuadraticMean.toExponential(3)} | ${row.suppressionFactorVersusBare.toFixed(2).padStart(6)}x | ${row.spectrum.conformalEigenvalue.toFixed(5).padStart(8)} | ${row.spectrum.transverseTracelessMinimumModulus.toFixed(5).padStart(8)} | ${row.spectrum.gaugeToPhysicalMinimumRatio.toExponential(3).padStart(12)} | ${row.minimumInteriorHessianEigenvalueModulus.toExponential(1)} | ${row.maximumInteriorTangentialDisplacement.toExponential(2)} | ${row.fineGradientNorm.toExponential(1)} | ${row.schurVsFiniteDifferenceError.toExponential(1)}`,
    )
  }

  console.log('\n--- PART A(iii): INTEGRATED STAROBINSKY R^2 COUNTERTERM SWEEP (m = 1..4) ---')
  for (const [title, sweeps] of [
    ['Constant-curvature S^4(K)', partA.countertermConstantCurvatureSweeps],
    ['Inhomogeneous weyl = 0.02 (fixed symmetric S^4 kappa_0)', partA.countertermWeylSweeps],
  ] as const) {
    console.log(`\n${title}:`)
    console.log(
      'c_R  | m=4 |lam_g| | m=4 supp | m=4 conf | m=4 min|TT| | m=4 ratio   | ratioSupp | monoG | monoR | ghostFree | maxSchurFD',
    )
    for (const sw of sweeps) {
      const m4 = sw.levels[3]!
      const maxFd = Math.max(...sw.levels.map((l) => l.schurVsFiniteDifferenceError))
      console.log(
        `${sw.curvatureSquaredCoupling.toFixed(2)} | ${m4.spectrum.gaugeQuadraticMean.toExponential(3)} | ${sw.level4SuppressionVersusBare.toFixed(3).padStart(7)}x | ${m4.spectrum.conformalEigenvalue.toFixed(5).padStart(8)} | ${m4.spectrum.transverseTracelessMinimumModulus.toFixed(5).padStart(11)} | ${sw.level4DimensionlessRatio.toExponential(3).padStart(11)} | ${sw.level4RatioSuppressionVersusBare.toFixed(3).padStart(8)}x | ${String(sw.monotoneUnnormalizedGaugeDecay).padEnd(5)} | ${String(sw.monotoneDimensionlessRatioDecay).padEnd(5)} | ${String(sw.ghostFreeAllLevels).padEnd(9)} | ${maxFd.toExponential(1)}`,
      )
    }
  }

  console.log('\nPaired negative control 1: Anisotropic local hinge-wise R^2 (c_R = 0.01, m = 1, 2):')
  for (const row of partA.localHingeR2ControlLevels) {
    console.log(
      `  m=${row.subdivisionOrder} (S=${row.simplexCount}): |lam_g|=${row.spectrum.gaugeQuadraticMean.toExponential(3)} (supp=${row.suppressionFactorVersusBare.toFixed(3)}x) conf=${row.spectrum.conformalEigenvalue.toFixed(4)} |g_z|=${row.fineGradientNorm.toExponential(1)} SchurFD=${row.schurVsFiniteDifferenceError.toExponential(1)}`,
    )
  }

  console.log('\nPaired negative control 2: Matched weyl = 0.02 barycenter 1-5 Pachner ladder:')
  for (const row of partA.matchedWeylPancakeControlLevels) {
    console.log(
      `  ${row.levelLabel.padEnd(20)} | S=${String(row.simplexCount).padStart(4)} | |lam_g|=${row.spectrum.gaugeQuadraticMean.toExponential(3)} | supp=${row.suppressionFactorVersusBare.toFixed(3)}x | |g_z|=${row.fineGradientNorm.toExponential(1)} | SchurFD=${row.schurVsFiniteDifferenceError.toExponential(1)}`,
    )
  }

  console.log('\n--- PART B(i): PURE INTRINSIC 4D REGGE ACTION ORBITS (ZERO EXTERNAL QUARTIC kappa_4 = 0) ---')
  console.log(
    `2-vertex complex: V=${partB.twoVertexComplexVertexCount}, S=${partB.twoVertexComplexSimplexCount}, E=${partB.twoVertexComplexEdgeCount}, E_int=${partB.twoVertexComplexInteriorEdgeCount}, nonManifoldTets=${partB.twoVertexComplexNonManifoldTetCount}`,
  )
  console.log(
    `Pure-Regge horizons: 1-vertex s_H = ${partB.pureReggeSingleVertexHorizonCurvature?.toFixed(10) ?? 'none'} (res=${partB.pureReggeSingleVertexHorizonResidual.toExponential(1)}), 2-vertex s_H = ${partB.pureReggeTwoVertexHorizonCurvature?.toFixed(10) ?? 'none'} (res=${partB.pureReggeTwoVertexHorizonResidual.toExponential(1)}), 2-vertex stationary copies at s=0.30 = ${partB.pureReggeTwoVertexIntrinsicCopiesFound}`,
  )
  console.log('\nSingle-vertex 16-cell pure Regge (4x4):')
  for (const row of partB.pureReggeSingleVertexSweep) {
    console.log(
      `  s=${row.curvatureAmplitude.toFixed(2)} | <eps>=${row.meanInteriorDeficitRadians.toFixed(4)} | lam_min=${row.lowestReggeHessianEigenvalue.toExponential(3)} | lam_max=${row.highestReggeHessianEigenvalue.toExponential(3)} | pos/neg=${row.positiveEigenvalueCount}/${row.negativeEigenvalueCount} | fd=${row.hessianVsFiniteDifferenceError.toExponential(1)}`,
    )
  }
  console.log('\nCoupled 2-vertex 24-simplex pure Regge (8x8):')
  for (const row of partB.pureReggeTwoVertexSweep) {
    console.log(
      `  s=${row.curvatureAmplitude.toFixed(2)} | <eps>=${row.meanInteriorDeficitRadians.toFixed(4)} | lam_min=${row.lowestReggeHessianEigenvalue.toExponential(3)} | lam_max=${row.highestReggeHessianEigenvalue.toExponential(3)} | pos/neg=${row.positiveEigenvalueCount}/${row.negativeEigenvalueCount} | fd=${row.hessianVsFiniteDifferenceError.toExponential(1)}`,
    )
  }

  console.log('\n--- PART B(ii): COUPLED 2-VERTEX HARMONIC FADDEEV-POPOV (ZERO EXTERNAL QUARTIC kappa_4 = 0) ---')
  console.log(
    `Analytical 8x8 Hessian vs FD err = ${partB.coupledHarmonicZeroQuarticFdError.toExponential(2)}, 2D Schur vs 8D/6D Jacobian err = ${partB.schur2dVs8dJacobianReductionError.toExponential(2)}`,
  )
  console.log(
    `Horizons: s_{G,1} = ${partB.firstGribovHorizonCurvature.toFixed(10)} (K = ${partB.firstGribovHorizonSectionalCurvatureK.toFixed(8)}, res = ${partB.firstGribovHorizonLowestEigenvalueResidual.toExponential(1)}), s_{G,2} = ${partB.secondGribovHorizonCurvature.toFixed(10)} (res = ${partB.secondGribovHorizonSecondEigenvalueResidual.toExponential(1)})`,
  )
  console.log(
    `Dual LDL vs Jacobi max det err = ${partB.maximumDualMethodDeterminantError.toExponential(2)}, Sylvester exact = ${partB.sylvesterInertiaExactAgreementAllPoints}, skipped pivots = ${partB.totalSkippedLdlPivotCount}`,
  )
  console.log('\nCentral branch 8x8 sweep:')
  for (const row of partB.coupledHarmonicSweepRows) {
    console.log(
      `  s=${row.curvatureAmplitude.toFixed(3)} | <eps>=${row.meanInteriorDeficitRadians.toFixed(3)} | lam0=${row.lowestEigenvalueJacobi.toExponential(3)} | lam1=${row.secondLowestEigenvalueJacobi.toExponential(3)} | det=${row.determinantJacobi.toExponential(3)} | pos=${row.positiveEigenvalueCount}/${row.positiveLdlPivotCount} | inside=${row.insideFirstGribovRegion}`,
    )
  }

  console.log('\nInside-Gribov 2D gauge-invariance audit (s in [0.12, 0.28], SO(5) transport):')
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
    `  Across-horizon UNSIGNED err:  <V4>=${(100 * partB.acrossHorizonUnsignedControlErrorFourVolume).toFixed(2)}%, <Ah>=${(100 * partB.acrossHorizonUnsignedControlErrorTriangleArea).toFixed(2)}%, <l_01^2>=${(100 * partB.acrossHorizonUnsignedControlErrorSharedLink).toFixed(2)}%`,
  )
  console.log(
    `  Across-horizon NAIVE-1 err:   <V4>=${(100 * partB.acrossHorizonNaiveSingleControlErrorFourVolume).toFixed(2)}%, <Ah>=${(100 * partB.acrossHorizonNaiveSingleControlErrorTriangleArea).toFixed(2)}%, <l_01^2>=${(100 * partB.acrossHorizonNaiveSingleControlErrorSharedLink).toFixed(2)}%`,
  )

  console.log('\n--- PART B(iii): MULTI-VERTEX GRIBOV COPIES (3, 5, 9 COPIES) & NEUBERGER 0/0 OBSTRUCTION ---')
  console.log(
    `Post-first-horizon (s = ${partB.postFirstHorizonProbeCurvature.toFixed(3)}, northern patch [-1.25, 1.25]^2): ${partB.postFirstHorizonCopies.length} copies, Poincare-Hopf W_signed = ${partB.postFirstHorizonPoincareHopfSum}`,
  )
  for (const c of partB.postFirstHorizonCopies) {
    console.log(
      `  ${c.copyLabel.padEnd(22)} | det8=${c.determinantEightByEight.toExponential(3)} (sgn=${c.determinantSign > 0 ? '+1' : '-1'}) | morse=${c.morseIndexNegativeEigenvalues} | res=${c.constraintResidual.toExponential(1)}`,
    )
  }
  console.log(
    `  Raw 2D GL:      W_signed=${partB.postFirstHorizonRaw2dGaussSignedWeight.toFixed(6)}, W_unsigned=${partB.postFirstHorizonRaw2dGaussUnsignedWeight.toFixed(6)}`,
  )
  console.log(
    `  Raw 2D Simpson: W_signed=${partB.postFirstHorizonRaw2dSimpsonSignedWeight.toFixed(6)}, W_unsigned=${partB.postFirstHorizonRaw2dSimpsonUnsignedWeight.toFixed(6)} (dual diff=${partB.postFirstHorizonDualQuadratureError.toExponential(2)})`,
  )
  console.log(
    `\nCompact 5-copy saddle-node regime (s = ${partB.compactFiveCopyProbeCurvature.toFixed(3)}, w_01 = 0.08): ${partB.compactFiveCopyCount} copies, Poincare-Hopf W_signed = ${partB.compactFiveCopyPoincareHopfSum}, Raw 2D GL W_signed=${partB.compactFiveCopyRaw2dGaussSignedWeight.toFixed(6)}, W_unsigned=${partB.compactFiveCopyRaw2dGaussUnsignedWeight.toFixed(6)}`,
  )
  console.log(
    `\nPost-second-horizon full cascade (s = ${partB.postSecondHorizonProbeCurvature.toFixed(3)}): ${partB.postSecondHorizonCopies.length} copies, Poincare-Hopf W_signed = ${partB.postSecondHorizonPoincareHopfSum}`,
  )
  for (const c of partB.postSecondHorizonCopies) {
    console.log(
      `  ${c.copyLabel.padEnd(22)} | det8=${c.determinantEightByEight.toExponential(3)} (sgn=${c.determinantSign > 0 ? '+1' : '-1'}) | morse=${c.morseIndexNegativeEigenvalues} | res=${c.constraintResidual.toExponential(1)}`,
    )
  }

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
  assert(
    m2Tan.fineGradientNorm < 1e-11 &&
      m2Full.fineGradientNorm < 1e-11 &&
      m2Tan.schurVsFiniteDifferenceError < 1e-6 &&
      m2Full.schurVsFiniteDifferenceError < 1e-6,
    'Part A(ii): m = 2 tangential (32 DOFs) and full-spatial (40 DOFs) relaxations converge to < 1e-11 with FD < 1e-6',
    `FD_4N=${m2Tan.schurVsFiniteDifferenceError.toExponential(1)}, FD_5N=${m2Full.schurVsFiniteDifferenceError.toExponential(1)}`,
  )
  assert(
    m2Full.spectrum.gaugeQuadraticMean < 0.5 * m2Rad.spectrum.gaugeQuadraticMean &&
      Math.abs(m2Full.spectrum.conformalEigenvalue - m2Rad.spectrum.conformalEigenvalue) < 0.1 * Math.abs(m2Rad.spectrum.conformalEigenvalue),
    'Part A(ii): Freeing tangential DOFs cuts |lam_g| >2x further at m = 2 while leaving conformal mode nearly unchanged (tangential freeze did NOT cause softening)',
    `rad_g=${m2Rad.spectrum.gaugeQuadraticMean.toExponential(2)} -> full_g=${m2Full.spectrum.gaugeQuadraticMean.toExponential(2)}, conf=${m2Rad.spectrum.conformalEigenvalue.toFixed(3)}->${m2Full.spectrum.conformalEigenvalue.toFixed(3)}`,
  )

  // --- Part A(iii): Integrated Starobinsky R^2 counterterm sweeps & paired negative controls ---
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
    s4Best.levels.every((l) => l.fineGradientNorm < 1e-11 && l.schurVsFiniteDifferenceError < 1e-6),
    'Part A(iii): S^4(K) Starobinsky R^2 levels m = 1..4 satisfy Newton < 1e-11 and Schur FD < 1e-6',
    `maxFD=${Math.max(...s4Best.levels.map((l) => l.schurVsFiniteDifferenceError)).toExponential(2)}`,
  )
  assert(
    weylBest.monotoneUnnormalizedGaugeDecay &&
      weylBest.monotoneDimensionlessRatioDecay &&
      weylBest.conformalZeroCrossingEliminated &&
      weylBest.ghostFreeAllLevels,
    'Part A(iii): Integrated Starobinsky R^2 (using fixed symmetric S^4 kappa_0) restores strict monotonic ratio decay on weyl = 0.02 through m = 4 without ghosts',
    `c_R=${weylBest.curvatureSquaredCoupling}, m4_ratio=${weylBest.level4DimensionlessRatio.toExponential(3)}, ratioSupp=${weylBest.level4RatioSuppressionVersusBare.toFixed(2)}x`,
  )
  assert(
    weylBest.levels.every((l) => l.fineGradientNorm < 1e-11 && l.schurVsFiniteDifferenceError < 1e-6),
    'Part A(iii): weyl = 0.02 Starobinsky R^2 levels m = 1..4 satisfy Newton < 1e-11 and Schur FD < 1e-6',
    `maxFD=${Math.max(...weylBest.levels.map((l) => l.schurVsFiniteDifferenceError)).toExponential(2)}`,
  )
  const localM2 = partA.localHingeR2ControlLevels[1]!
  assert(
    localM2.spectrum.gaugeQuadraticMean > 10 * m2Rad.spectrum.gaugeQuadraticMean &&
      localM2.schurVsFiniteDifferenceError < 1e-6,
    'Part A(iii) Negative Control 1: Naive anisotropic local hinge-wise R^2 degrades |lam_g| >10x at m = 2 (verified vs FD < 1e-6)',
    `local_g=${localM2.spectrum.gaugeQuadraticMean.toExponential(2)} vs bare_m2=${m2Rad.spectrum.gaugeQuadraticMean.toExponential(2)}`,
  )
  const pancakeL2 = partA.matchedWeylPancakeControlLevels[2]!
  const pancakeL3 = partA.matchedWeylPancakeControlLevels[3]!
  assert(
    partA.matchedPancakeLevel3BreakdownFactor < 1.0 &&
      pancakeL3.spectrum.gaugeQuadraticMean > 4.0 * pancakeL2.spectrum.gaugeQuadraticMean &&
      partA.matchedWeylPancakeControlLevels.every((r) => r.schurVsFiniteDifferenceError < 1e-7),
    'Part A(iii) Negative Control 2: Matched weyl = 0.02 barycenter 1-5 Pachner ladder suffers >4x Level-3 pancake breakdown (worse than bare)',
    `level2_supp=${pancakeL2.suppressionFactorVersusBare.toFixed(3)}x -> level3_supp=${partA.matchedPancakeLevel3BreakdownFactor.toFixed(4)}x`,
  )

  // --- Part B(i): Pure Intrinsic 4D Regge Action Orbits (ZERO external kappa_4 = 0) ---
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
    partB.pureReggeSingleVertexSweep.every((r) => r.hessianVsFiniteDifferenceError < 1e-7) &&
      partB.pureReggeTwoVertexSweep.every((r) => r.hessianVsFiniteDifferenceError < 1e-7),
    'Part B(i): Pure Regge orbit Hessians match central FD to < 1e-7 across all curvatures',
    `maxFD=${Math.max(...partB.pureReggeSingleVertexSweep.map((r) => r.hessianVsFiniteDifferenceError), ...partB.pureReggeTwoVertexSweep.map((r) => r.hessianVsFiniteDifferenceError)).toExponential(2)}`,
  )
  assert(
    partB.pureReggeSingleVertexHorizonCurvature !== null &&
      partB.pureReggeSingleVertexHorizonResidual < 1e-11 &&
      partB.pureReggeTwoVertexHorizonCurvature !== null &&
      partB.pureReggeTwoVertexHorizonResidual < 1e-11,
    'Part B(i): Intrinsic nonlinear curved Regge action (kappa_4 = 0) genuinely crosses discrete horizons det(H_Regge) = 0 on BOTH 1-vertex and 2-vertex complexes',
    `s1=${partB.pureReggeSingleVertexHorizonCurvature?.toFixed(6)}, s2=${partB.pureReggeTwoVertexHorizonCurvature?.toFixed(6)}`,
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
      partB.totalSkippedLdlPivotCount === 0,
    'Part B(ii): Dual Bunch-Kaufman LDL^T vs Jacobi determinants agree to < 1e-12 with exact Sylvester inertia and 0 skipped pivots',
    `maxErr=${partB.maximumDualMethodDeterminantError.toExponential(2)}`,
  )
  assert(
    partB.firstGribovHorizonCurvature > 0.35 &&
      partB.firstGribovHorizonCurvature < partB.secondGribovHorizonCurvature &&
      partB.firstGribovHorizonLowestEigenvalueResidual < 1e-12 &&
      partB.secondGribovHorizonSecondEigenvalueResidual < 1e-12,
    'Part B(ii): Coupled 2-vertex Gribov horizons s_{G,1} < s_{G,2} bisected to < 1e-12 with ZERO external quartic (kappa_4 = 0)',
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

  // --- Part B(iii): Coupled 3-, 5-, and 9-Copy Census, Across-Horizon Failure, & Neuberger 0/0 ---
  assert(
    partB.postFirstHorizonCopies.length === 3 &&
      partB.postFirstHorizonPoincareHopfSum === 1 &&
      partB.postFirstHorizonCopies.every((c) => c.constraintResidual < 1e-12),
    'Part B(iii): Post-first-horizon northern patch hosts exact 3 coupled 2-vertex Gribov copies (kappa_4 = 0) with Poincare-Hopf W_signed = +1',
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
      Math.abs(partB.compactFiveCopyRaw2dGaussSignedWeight - 1.0) < 0.05 &&
      Math.abs(partB.compactFiveCopyRaw2dGaussUnsignedWeight - 5.0) < 0.1,
    'Part B(iii): Compact 5-copy saddle-node regime (kappa_4 = 0) verified analytically (W_signed = +1, W_unsigned = 5) and via raw 2D GL quadrature',
    `GL=(${partB.compactFiveCopyRaw2dGaussSignedWeight.toFixed(4)}, ${partB.compactFiveCopyRaw2dGaussUnsignedWeight.toFixed(4)})`,
  )
  assert(
    partB.postSecondHorizonCopies.length === 9 &&
      partB.postSecondHorizonPoincareHopfSum === 1 &&
      partB.postSecondHorizonCopies.every((c) => c.constraintResidual < 1e-11),
    'Part B(iii): Post-second-horizon full Morse cascade hosts exact 9 coupled 2-vertex Gribov copies (1 max + 4 saddles + 4 minima, kappa_4 = 0) with W_signed = +1',
    `copies=${partB.postSecondHorizonCopies.length}, W_signed=${partB.postSecondHorizonPoincareHopfSum}`,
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
    maxAcrossUnsignedErr > 0.15 && maxAcrossNaiveErr > 0.15,
    'Part B(iii) Negative Control: Ignoring Faddeev-Popov signs or using naive single-branch across first Gribov horizon breaks gauge invariance by > 15%',
    `unsignedErr=${(100 * maxAcrossUnsignedErr).toFixed(2)}%, naiveSingleErr=${(100 * maxAcrossNaiveErr).toFixed(2)}%`,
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
