// =================================================================================================
// EXECUTABLE VERIFIER: MULTI-VERTEX CURVED S^4 GRIBOV COPIES (ZERO EXTERNAL QUARTIC) AND
// KUHN-FREUDENTHAL PHYSICAL-MODE SOFTENING DIAGNOSTICS WITH HIGHER-CURVATURE REGGE COUNTERTERMS
// =================================================================================================
//
// Run directly:
//   npx tsx --tsconfig tsconfig.json test/verify/multivertex-curved-gribov-and-regge-softening-counterterm-lab.ts
// =================================================================================================

import {
  buildKuhnExtendedTopology,
  runPartBMultiVertexGribov,
  solveKuhnStarGeneral,
} from '../../code/physics/multivertex-curved-gribov-and-regge-softening-counterterm-lab'

let passedAssertions = 0

function assertCondition(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`FAIL: ${message}`)
  }
  passedAssertions += 1
}

function main(): void {
  const startedMilliseconds = performance.now()
  const tB0 = performance.now()
  const partB = runPartBMultiVertexGribov()
  const tB = (performance.now() - tB0) / 1000
  console.log(`[TIMING] Part B finished in ${tB.toFixed(2)} s`)
  console.log('--- PART B QUICK SUMMARY ---')
  console.log(
    `  2-vertex complex: V=${partB.twoVertexComplexVertexCount}, S=${partB.twoVertexComplexSimplexCount}, E=${partB.twoVertexComplexEdgeCount} (${partB.twoVertexComplexInteriorEdgeCount} int), nonManifold=${partB.twoVertexComplexNonManifoldTetCount}`,
  )
  console.log('  Pure Regge 1-vertex:')
  for (const r of partB.pureReggeSingleVertexSweep) {
    console.log(
      `    s=${r.curvatureAmplitude.toFixed(2)}: meanEps=${r.meanInteriorDeficitRadians.toFixed(4)}, lam=[${r.lowestReggeHessianEigenvalue.toExponential(3)}, ${r.highestReggeHessianEigenvalue.toExponential(3)}], pos/neg=(${r.positiveEigenvalueCount}/${r.negativeEigenvalueCount}), fd=${r.hessianVsFiniteDifferenceError.toExponential(1)}`,
    )
  }
  console.log('  Pure Regge 2-vertex:')
  for (const r of partB.pureReggeTwoVertexSweep) {
    console.log(
      `    s=${r.curvatureAmplitude.toFixed(2)}: meanEps=${r.meanInteriorDeficitRadians.toFixed(4)}, lam=[${r.lowestReggeHessianEigenvalue.toExponential(3)}, ${r.highestReggeHessianEigenvalue.toExponential(3)}], pos/neg=(${r.positiveEigenvalueCount}/${r.negativeEigenvalueCount}), fd=${r.hessianVsFiniteDifferenceError.toExponential(1)}`,
    )
  }
  console.log('  Coupled 2-vertex sweep rows:')
  for (const r of partB.coupledHarmonicSweepRows) {
    console.log(
      `    s=${r.curvatureAmplitude.toFixed(2)}: |chi|=${r.constraintResidual.toExponential(1)}, lam0=${r.lowestEigenvalueJacobi.toFixed(4)}, lam1=${r.secondLowestEigenvalueJacobi.toFixed(4)}, pos=(${r.positiveEigenvalueCount}/${r.positiveLdlPivotCount})`,
    )
  }
  console.log(
    `  Coupled 2-vertex harmonic (kappa_4=0): fdErr=${partB.coupledHarmonicZeroQuarticFdError.toExponential(2)}, schur2v8=${partB.schur2dVs8dJacobianReductionError.toExponential(2)}, sG1=${partB.firstGribovHorizonCurvature.toFixed(8)} (res=${partB.firstGribovHorizonLowestEigenvalueResidual.toExponential(1)}), sG2=${partB.secondGribovHorizonCurvature.toFixed(8)} (res=${partB.secondGribovHorizonSecondEigenvalueResidual.toExponential(1)})`,
  )
  console.log(
    `  Post-sG1 (${partB.postFirstHorizonProbeCurvature.toFixed(4)}): copies=${partB.postFirstHorizonCopies.length}, PH=${partB.postFirstHorizonPoincareHopfSum}, GL=(${partB.postFirstHorizonRaw2dGaussSignedWeight.toFixed(6)}, ${partB.postFirstHorizonRaw2dGaussUnsignedWeight.toFixed(6)}), Simp=(${partB.postFirstHorizonRaw2dSimpsonSignedWeight.toFixed(6)}, ${partB.postFirstHorizonRaw2dSimpsonUnsignedWeight.toFixed(6)})`,
  )
  console.log(
    `  Post-sG2 (${partB.postSecondHorizonProbeCurvature.toFixed(4)}): copies=${partB.postSecondHorizonCopies.length}, PH=${partB.postSecondHorizonPoincareHopfSum}, GL=(${partB.postSecondHorizonRaw2dGaussSignedWeight.toFixed(6)}, ${partB.postSecondHorizonRaw2dGaussUnsignedWeight.toFixed(6)})`,
  )
  console.log(
    `  Inside Gribov: SO5=${partB.insideMaxSo5IsometryError.toExponential(2)}, sep=[${partB.insideMinGaugeSliceSeparation.toFixed(4)},${partB.insideMaxGaugeSliceSeparation.toFixed(4)}], detRatio=[${partB.insideMinDeterminantRatio.toExponential(2)},${partB.insideMaxDeterminantRatio.toExponential(2)}], GLvSimp=${partB.insideDualMethodGaussVsSimpsonMaxError.toExponential(2)}`,
  )
  console.log(
    `  Inside WITH det: V4=${partB.insideGaugeRelativeErrorFourVolume.toExponential(2)}, Ah=${partB.insideGaugeRelativeErrorTriangleArea.toExponential(2)}, L01=${partB.insideGaugeRelativeErrorSharedLink.toExponential(2)}`,
  )
  console.log(
    `  Inside NO det:   V4=${(100 * partB.insideNoDetControlErrorFourVolume).toFixed(2)}%, Ah=${(100 * partB.insideNoDetControlErrorTriangleArea).toFixed(2)}%, L01=${(100 * partB.insideNoDetControlErrorSharedLink).toFixed(2)}%`,
  )
  console.log(
    `  Across single:   V4=${(100 * partB.acrossHorizonNaiveSingleControlErrorFourVolume).toFixed(2)}%, Ah=${(100 * partB.acrossHorizonNaiveSingleControlErrorTriangleArea).toFixed(2)}%, L01=${(100 * partB.acrossHorizonNaiveSingleControlErrorSharedLink).toFixed(2)}%`,
  )
  console.log(
    `  Across unsigned: V4=${(100 * partB.acrossHorizonUnsignedControlErrorFourVolume).toFixed(2)}%, Ah=${(100 * partB.acrossHorizonUnsignedControlErrorTriangleArea).toFixed(2)}%, L01=${(100 * partB.acrossHorizonUnsignedControlErrorSharedLink).toFixed(2)}%`,
  )
  const nb = partB.compactOrbitNeubergerAudit
  console.log(
    `  Neuberger S^1: copies=${nb.fixedCopyCount}, signs=[${nb.copyDeterminantSigns.join(',')}], GL=(${nb.rawGaussLegendreSignedWeight.toExponential(2)}, ${nb.rawGaussLegendreUnsignedWeight.toFixed(6)}), Simp=(${nb.rawSimpsonSignedWeight.toExponential(2)}, ${nb.rawSimpsonUnsignedWeight.toFixed(6)})`,
  )
  console.log('')

  console.log('--- PART A MICRO-PROFILE ---')
  const K = 0.16174525
  const L = 3 * K
  const topos = [1, 2, 3, 4].map((m) => buildKuhnExtendedTopology(m))
  for (const m of [1, 2, 3, 4]) {
    const t0 = performance.now()
    const r = solveKuhnStarGeneral(topos[m - 1]!, K, L, 0, 'radial_only_1N', 0, false)
    console.log(
      `  A(i) baseline m=${m} (${((performance.now() - t0) / 1000).toFixed(2)}s): |g_z|=${r.fineGradientNorm.toExponential(1)}, |g_c|=${r.coarseGradientNorm.toExponential(1)}, fd=${r.schurVsFiniteDifferenceError.toExponential(1)}, |lam_g|=${r.spectrum.gaugeQuadraticMean.toExponential(4)}, conf=${r.spectrum.conformalEigenvalue.toFixed(5)}, TT=[${r.spectrum.transverseTracelessEigenvalues.map((v) => v.toFixed(4)).join(',')}], ratio=${r.spectrum.gaugeToPhysicalMinimumRatio.toExponential(3)}, softest=${r.spectrum.softestPhysicalClassification}`,
    )
  }
  for (const mode of ['tangential_only_4N', 'full_spatial_5N'] as const) {
    for (const m of [2]) {
      const t0 = performance.now()
      const r = solveKuhnStarGeneral(topos[m - 1]!, K, L, 0, mode, 0, false)
      console.log(
        `  A(ii) ${mode} m=${m} (${((performance.now() - t0) / 1000).toFixed(2)}s): |g_z|=${r.fineGradientNorm.toExponential(1)}, |g_c|=${r.coarseGradientNorm.toExponential(1)}, fd=${r.schurVsFiniteDifferenceError.toExponential(1)}, |lam_g|=${r.spectrum.gaugeQuadraticMean.toExponential(4)}, conf=${r.spectrum.conformalEigenvalue.toFixed(5)}, TT=[${r.spectrum.transverseTracelessEigenvalues.map((v) => v.toFixed(4)).join(',')}], ratio=${r.spectrum.gaugeToPhysicalMinimumRatio.toExponential(3)}`,
      )
    }
  }
  for (const cR of [0.01, 0.05, 0.1, 0.25]) {
    for (const m of [1, 2, 3, 4]) {
      const t0 = performance.now()
      const r = solveKuhnStarGeneral(
        topos[m - 1]!,
        K,
        L,
        0,
        'radial_only_1N',
        cR,
        m === 2,
        'integrated_starobinsky_r2',
      )
      console.log(
        `  A(iii) Starobinsky cR=${cR.toFixed(2)} m=${m} (${((performance.now() - t0) / 1000).toFixed(2)}s): |g_z|=${r.fineGradientNorm.toExponential(1)}, |g_c|=${r.coarseGradientNorm.toExponential(1)}, fd=${r.schurVsFiniteDifferenceError.toExponential(1)}, gFD=${r.countertermHessianVsFiniteDifferenceError.toExponential(1)}, |lam_g|=${r.spectrum.gaugeQuadraticMean.toExponential(4)}, conf=${r.spectrum.conformalEigenvalue.toFixed(5)}, TT=[${r.spectrum.transverseTracelessEigenvalues.map((v) => v.toFixed(4)).join(',')}], ratio=${r.spectrum.gaugeToPhysicalMinimumRatio.toExponential(3)}`,
      )
    }
  }
  const elapsedSeconds = (performance.now() - startedMilliseconds) / 1000
  assertCondition(elapsedSeconds < 120, 'profile')
  console.log(`PROFILE COMPLETE (${elapsedSeconds.toFixed(2)} s)`)
}

main()
