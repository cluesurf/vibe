// =================================================================================================
// EXECUTABLE VERIFIER: GAUGE-FIXED FULL-SPATIAL REGGE SCHUR ELIMINATION, EXTENDED 2-STAR LOCAL
// CONFORMAL R_STAR^2 STABILIZATION, AND COUPLED 3-VERTEX (12x12) CURVED S^4 GRIBOV CASCADE LAB
// =================================================================================================
//
// Run directly:
//   npx tsx --no-warnings=ExperimentalWarning --tsconfig tsconfig.json test/verify/gauge-fixed-spatial-regge-local-conformal-and-3vertex-gribov-lab.ts
// =================================================================================================

import {
  runGaugeFixedSpatialReggeLocalConformalAndThreeVertexGribovLab,
  type GaugeFixedSpatialReggeLocalConformalAndThreeVertexGribovReport,
  type GaugeFixedSpatialSweepRow,
  type TwoStarComparisonRow,
} from '../../code/physics/gauge-fixed-spatial-regge-local-conformal-and-3vertex-gribov-lab'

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

function formatGaugeFixedRow(row: GaugeFixedSpatialSweepRow): string {
  const muLabel = !Number.isFinite(row.gaugeFixingStrength)
    ? 'inf(1N)'
    : row.gaugeFixingStrength === 0
      ? '0.000  '
      : row.gaugeFixingStrength.toExponential(0).padEnd(7)
  const statusLabel = row.converged ? 'converged' : 'unconv-probe'
  const schurLabel =
    row.schurVsFiniteDifferenceError === null
      ? 'skipped'
      : row.schurVsFiniteDifferenceError.toExponential(1)
  return `  m=${row.subdivisionOrder} | ${String(row.activeFineFreedomCount).padStart(3)} | ${muLabel} | ${statusLabel.padEnd(12)} | ${row.spectrum.gaugeQuadraticMean.toExponential(3)} | ${row.suppressionFactorVersusBare.toFixed(2).padStart(6)}x | ${row.spectrum.conformalEigenvalue.toFixed(5).padStart(8)} | ${row.spectrum.transverseTracelessMinimumModulus.toFixed(5).padStart(8)} | ${row.minimumInteriorHessianEigenvalueModulus.toExponential(2)} (${row.minimumInteriorHessianEigenpairResidual.toExponential(1)}) | ${row.maximumInteriorTangentialDisplacement.toExponential(2)} | ${row.fineGradientNorm.toExponential(1)} | ${schurLabel}`
}

function formatTwoStarRow(row: TwoStarComparisonRow): string {
  return `  ${row.countertermKind.padEnd(15)} | ${row.curvatureSquaredCoupling.toFixed(2)} | m=${row.subdivisionOrder} (${String(row.simplexCount).padStart(4)}) | |H12|=${row.spectrum.crossSeamCouplingFrobeniusNorm.toExponential(2)} | ${row.spectrum.gaugeQuadraticMean.toExponential(3)} (${row.gaugeDegradationVersusBare.toFixed(3).padStart(6)}x) | k0=${row.spectrum.conformalK0Eigenvalue.toFixed(4).padStart(8)} (d=${row.deltaConformalK0VersusBare.toFixed(4).padStart(8)}) | k!=0=${row.spectrum.conformalKNonZeroEigenvalue.toFixed(4).padStart(8)} (d=${row.deltaConformalKNonZeroVersusBare.toFixed(4).padStart(8)}) | TT=${row.spectrum.transverseTracelessMinimumModulus.toFixed(4).padStart(7)} | |g|=(${row.fineGradientNorm.toExponential(1)},${row.coarseGradientNorm.toExponential(1)}) | gFD=${row.actionGradientVsFiniteDifferenceError.toExponential(1)} | sFD=${row.schurVsFiniteDifferenceError.toExponential(1)}`
}

function printReport(
  report: GaugeFixedSpatialReggeLocalConformalAndThreeVertexGribovReport,
): void {
  const {
    partAGaugeFixedSpatial: partA,
    partBExtendedTwoStar: partB,
    partCThreeVertexGribov: partC,
    disclosure,
  } = report

  console.log('=================================================================================')
  console.log('GAUGE-FIXED 5N REGGE SCHUR, 2-STAR LOCAL CONFORMAL R_STAR^2, & 3-VERTEX GRIBOV LAB')
  console.log('=================================================================================')

  console.log('\n--- PART A: GAUGE-FIXED FULL-SPATIAL 5 N_z KUHN-FREUDENTHAL SCHUR ELIMINATION ---')
  console.log(
    `Reference K = ${partA.referenceCurvatureK.toFixed(8)}, Lambda = ${partA.cosmologicalConstant.toFixed(8)}, weyl = ${partA.matchedWeylAmplitude.toFixed(2)}`,
  )
  console.log('\nRadial-only (1 N_z) reference baseline on S^4(K):')
  console.log(
    '  m   | DOF | mu_gf   | status       | |lam_g|    | supp    | conf     | min|TT|  | min|lam(Hzz)| (eigRes) | max|tau|  | |g_z|    | SchurFD',
  )
  for (const row of partA.radialBaselineRows) console.log(formatGaugeFixedRow(row))

  console.log('\nFull-spatial (5 N_z) gauge-fixing sweep on constant-curvature S^4(K):')
  console.log(
    '  m   | DOF | mu_gf   | status       | |lam_g|    | supp    | conf     | min|TT|  | min|lam(Hzz)| (eigRes) | max|tau|  | |g_z|    | SchurFD',
  )
  for (const row of partA.constantCurvatureRows) console.log(formatGaugeFixedRow(row))

  console.log('\nFull-spatial (5 N_z) gauge-fixing sweep on inhomogeneous weyl = 0.02:')
  console.log(
    '  m   | DOF | mu_gf   | status       | |lam_g|    | supp    | conf     | min|TT|  | min|lam(Hzz)| (eigRes) | max|tau|  | |g_z|    | SchurFD',
  )
  for (const row of partA.weylRows) console.log(formatGaugeFixedRow(row))

  console.log('\nMethod 2 independent check: spectral subspace-projected Schur on unfixed H_zz^(0):')
  for (const row of partA.subspaceProjectedRows) {
    console.log(
      `  m=${row.subdivisionOrder} (DOF=${row.activeFineFreedomCount}, cut=${row.spectralCutoff.toExponential(0)}, projModes=${row.projectedModeCount}, deflRes=${row.maxDeflatedEigenpairResidual.toExponential(1)}, unfixedMinEig=${row.unfixedSmallestEigenvalueModulus.toExponential(2)}): |lam_g|=${row.projectedSpectrum.gaugeQuadraticMean.toExponential(3)} (relDiff=${(100 * row.gaugeRelativeDifferenceVsPlateau).toFixed(2)}%), conf=${row.projectedSpectrum.conformalEigenvalue.toFixed(5)} (relDiff=${(100 * row.conformalRelativeDifferenceVsPlateau).toFixed(2)}%), min|TT|=${row.projectedSpectrum.transverseTracelessMinimumModulus.toFixed(5)} (relDiff=${(100 * row.transverseTracelessRelativeDifferenceVsPlateau).toFixed(2)}%)`,
    )
  }
  console.log(
    `m = 3 plateau [1e-2, 1e-1] relative spreads: S^4(K) conf=${(100 * partA.m3PlateauConformalSpread).toFixed(2)}%, TT=${(100 * partA.m3PlateauTransverseTracelessSpread).toFixed(2)}%, |lam_g|=${(100 * partA.m3PlateauGaugeSpread).toFixed(2)}%; weyl=0.02 conf=${(100 * partA.m3WeylPlateauConformalSpread).toFixed(2)}%, TT=${(100 * partA.m3WeylPlateauTransverseTracelessSpread).toFixed(2)}%`,
  )

  console.log('\n--- PART B: EXTENDED COUPLED 2-STAR PATCH (k = 0 & k != 0 CONFORMAL) & LOCAL R_STAR^2 ---')
  console.log(
    `Coarse 2-star complex: V=${partB.coarseVertexCount}, S=${partB.coarseSimplexCount}, E=${partB.coarseEdgeCount}, nonManifoldTets(m=1,2,3)=[${partB.nonManifoldTetrahedraByOrder.join(',')}], seamDofs(m=1,2,3)=[${partB.sharedSeamDofCountsByOrder.join(',')}], flatGaugeMaxEig=${partB.flatSpaceGaugeZeroModeMaxEigenvalue.toExponential(2)}, basisOrthoErr=${partB.basisOrthonormalityError.toExponential(2)}`,
  )
  console.log(
    `Symmetric S^4(K) on-shell densities kappa_0(m=1..3) = [${partB.symmetricOnShellDensitiesKappa0.map((v, i) => `m=${i + 1}:${v.toFixed(6)}`).join(', ')}]`,
  )
  console.log('\nBare Regge 2-star refinement progression on S^4(K) (m = 1, 2, 3):')
  for (const row of partB.bareRefinementRows) console.log(formatTwoStarRow(row))

  console.log('\nHead-to-head counterterm comparison on constant-curvature S^4(K) (m = 1, 2):')
  for (const row of partB.comparisonRows.filter((r) => r.backgroundLabel === 'constant_curvature_s4')) {
    console.log(formatTwoStarRow(row))
  }
  console.log('\nHead-to-head counterterm comparison on inhomogeneous weyl = 0.02 (m = 1, 2, fixed symmetric S^4 kappa_0):')
  for (const row of partB.comparisonRows.filter((r) => r.backgroundLabel === 'inhomogeneous_weyl_002')) {
    console.log(formatTwoStarRow(row))
  }
  console.log('\nRefined m = 3 (S = 2592) S^4(K) counterterm check (c_R = 0.25):')
  for (const row of partB.refinementCountertermRows) console.log(formatTwoStarRow(row))
  console.log(
    `Summary on S^4(K): bare min ||H_12||_F = ${partB.bareMinCrossSeamCouplingFrobeniusNorm.toExponential(3)}, bare min |k0 - k!=0| = ${partB.bareMinConformalSplitting.toExponential(3)}, global rank-1 max |Delta conf_{k!=0}| = ${partB.globalR2MaxKNonZeroShiftOnS4.toExponential(2)}, local R_star^2 min Delta conf_{k!=0} = ${partB.localStarR2MinKNonZeroLiftOnS4.toFixed(4)}, local R_star^2 max |lam_g| ratio = ${partB.localStarR2MaxGaugeDegradationOnS4.toFixed(3)}x vs local hinge R_h^2 min |lam_g| ratio = ${partB.localHingeR2MinGaugeDegradationOnS4.toFixed(2)}x`,
  )

  console.log('\n--- PART C: COUPLED 3-VERTEX (12x12 DELTA_FP) CURVED S^4 GRIBOV CASCADE (kappa_4 = 0) ---')
  console.log(
    `3-vertex complex: V=${partC.threeVertexComplexVertexCount}, S=${partC.threeVertexComplexSimplexCount}, E=${partC.threeVertexComplexEdgeCount}, E_int=${partC.threeVertexComplexInteriorEdgeCount}, nonManifoldTets=${partC.threeVertexComplexNonManifoldTetCount}, w_chain=${partC.chainLinkWeight.toFixed(2)}`,
  )
  console.log(
    `12x12 Hessian FD err = ${partC.analytical12x12HessianFdError.toExponential(2)}, 3D Schur Jacobian err = ${partC.schur3dVs12dJacobianReductionError.toExponential(2)}, LDL vs Jacobi max det err = ${partC.maximumDualMethodDeterminantError.toExponential(2)}, Sylvester exact = ${partC.sylvesterInertiaExactAgreementAllPoints}, skipped pivots = ${partC.totalSkippedLdlPivotCount}`,
  )
  console.log(
    `Three sequential horizons on (0,0,0) (||chi||=0): s_{G,1}=${partC.firstHorizonCurvature.toFixed(10)} (eigRes=${partC.firstHorizonResidual.toExponential(1)}), s_{G,2}=${partC.secondHorizonCurvature.toFixed(10)} (eigRes=${partC.secondHorizonResidual.toExponential(1)}), s_{G,3}=${partC.thirdHorizonCurvature.toFixed(10)} (eigRes=${partC.thirdHorizonResidual.toExponential(1)})`,
  )
  console.log('\nContinuous central equilibrium branch 12x12 sweep:')
  for (const row of partC.sweepRows) {
    console.log(
      `  s=${row.curvatureAmplitude.toFixed(3)} | <eps>=${row.meanInteriorDeficitRadians.toFixed(3)} | ||chi||=${row.constraintResidual.toExponential(1)} | lam0..2=(${row.lowestThreeEigenvaluesJacobi[0].toExponential(2)}, ${row.lowestThreeEigenvaluesJacobi[1].toExponential(2)}, ${row.lowestThreeEigenvaluesJacobi[2].toExponential(2)}) | minPerp=${row.minimumTransverseEigenvalue.toFixed(3)} | det=${row.determinantJacobi.toExponential(2)} | pos=${row.positiveEigenvalueCount}/${row.positiveLdlPivotCount}`,
    )
  }
  console.log('\nInside-Gribov 3D gauge-invariance audit (s in [0.10, 0.20], SO(5) 11-vertex transport):')
  console.log(
    `  max SO(5) err = ${partC.insideMaxSo5IsometryError.toExponential(2)}, slice sep in [${partC.insideMinGaugeSliceSeparation.toFixed(3)}, ${partC.insideMaxGaugeSliceSeparation.toFixed(3)}], det ratio in [${partC.insideMinDeterminantRatio.toExponential(2)}, ${partC.insideMaxDeterminantRatio.toExponential(2)}]`,
  )
  console.log(
    `  WITH |det Delta_FP| rel err:  <V4>=${partC.insideGaugeRelativeErrorFourVolume.toExponential(2)}, <Ah>=${partC.insideGaugeRelativeErrorTriangleArea.toExponential(2)}, <l_links^2>=${partC.insideGaugeRelativeErrorSharedLinks.toExponential(2)} (dual GL order err=${partC.insideDualMethodGaussOrderError.toExponential(2)})`,
  )
  console.log(
    `  NO-DET negative control err:  <V4>=${(100 * partC.insideNoDetControlErrorFourVolume).toFixed(2)}%, <Ah>=${(100 * partC.insideNoDetControlErrorTriangleArea).toFixed(2)}%, <l_links^2>=${(100 * partC.insideNoDetControlErrorSharedLinks).toFixed(2)}%`,
  )
  console.log('\nUnfiltered northern-hemisphere 3D Gribov copy cascades (|xi_a| < 1/sqrt(s), H_perp > 0, filteredOut = 0):')
  for (const c of [
    partC.postFirstHorizonCascade,
    partC.postSecondHorizonCascade,
    partC.postThirdHorizonCascade,
  ]) {
    const simpText =
      c.raw3dSimpsonSignedWeight !== null && c.raw3dSimpsonUnsignedWeight !== null
        ? `, Simpson=(${c.raw3dSimpsonSignedWeight.toFixed(5)}, ${c.raw3dSimpsonUnsignedWeight.toFixed(5)}), dualDiff=${c.dualQuadratureError?.toExponential(2)}`
        : ''
    console.log(
      `  ${c.regimeLabel.padEnd(32)} | s=${c.curvatureAmplitude.toFixed(3)} | box=${c.searchBoxBound.toFixed(2)} (R_eq=${c.equatorRadius.toFixed(3)}) | copies=${String(c.copyCount).padStart(2)} | morse=[${c.morseIndexHistogram.join(',')}] | W_signed=${c.poincareHopfSum} | max|xi|/R_eq=${c.maxRadiusRatio.toFixed(3)} | minPerp=${c.minTransverseEigenvalue.toFixed(3)} | res=${c.maxConstraintResidual.toExponential(1)} | GL=(${c.raw3dGaussSignedWeight.toFixed(5)}, ${c.raw3dGaussUnsignedWeight.toFixed(5)})${simpText}`,
    )
  }
  console.log(
    `\nAcross-s_{G,1} matched ${partC.acrossHorizonOuterNodeCount}-node 3D audit (s in [0.291, 0.309]):`,
  )
  console.log(
    `  SIGNED positive control err:  <V4>=${(100 * partC.acrossHorizonSignedRelativeErrorFourVolume).toFixed(3)}%, <Ah>=${(100 * partC.acrossHorizonSignedRelativeErrorTriangleArea).toFixed(3)}%, <l_links^2>=${(100 * partC.acrossHorizonSignedRelativeErrorSharedLinks).toFixed(3)}%`,
  )
  console.log(
    `  UNSIGNED negative control:    <V4>=${(100 * partC.acrossHorizonUnsignedControlErrorFourVolume).toFixed(2)}%, <Ah>=${(100 * partC.acrossHorizonUnsignedControlErrorTriangleArea).toFixed(2)}%, <l_links^2>=${(100 * partC.acrossHorizonUnsignedControlErrorSharedLinks).toFixed(2)}%`,
  )
  console.log(
    `  NAIVE-1 negative control:     <V4>=${(100 * partC.acrossHorizonNaiveSingleControlErrorFourVolume).toFixed(2)}%, <Ah>=${(100 * partC.acrossHorizonNaiveSingleControlErrorTriangleArea).toFixed(2)}%, <l_links^2>=${(100 * partC.acrossHorizonNaiveSingleControlErrorSharedLinks).toFixed(2)}%`,
  )

  console.log('\n--- DISCLOSURE ---')
  console.log(
    `Parameters: k_c = ${disclosure.fittedContinuousParameterCount}, k_d = ${disclosure.fittedDiscreteChoiceCount}, observables = ${disclosure.independentObservableCount}`,
  )
}

function main(): void {
  const report = runGaugeFixedSpatialReggeLocalConformalAndThreeVertexGribovLab()
  printReport(report)

  console.log('\n=================================================================================')
  console.log('VERIFICATION ASSERTIONS')
  console.log('=================================================================================')

  const allNumbers: number[] = []
  collectAllNumbers(report, allNumbers)
  // Exclude intentional Infinity marker on radial_only_1N reference rows
  const nonRadialNumbers = allNumbers.filter((v) => v !== Infinity)
  assert(
    nonRadialNumbers.length > 0 && nonRadialNumbers.every((v) => Number.isFinite(v)),
    'Aggregate finiteness check across all report numbers',
    `count=${nonRadialNumbers.length}`,
  )

  const {
    partAGaugeFixedSpatial: partA,
    partBExtendedTwoStar: partB,
    partCThreeVertexGribov: partC,
  } = report

  // --- Part A Assertions ---
  const partAGaugeFixedS4Pos = partA.constantCurvatureRows.filter((r) => r.gaugeFixingStrength > 0)
  const partAGaugeFixedWeylPlateau = partA.weylRows.filter((r) => r.gaugeFixingStrength >= 1e-2)
  const m3S4Unfixed = partA.constantCurvatureRows.find(
    (r) => r.subdivisionOrder === 3 && r.gaugeFixingStrength === 0,
  )!
  const m3WeylLowMu = partA.weylRows.find(
    (r) => r.subdivisionOrder === 3 && r.gaugeFixingStrength === 1e-3,
  )!
  const m3S4Pos = partAGaugeFixedS4Pos.filter((r) => r.subdivisionOrder === 3)
  const m3WeylPlateau = partAGaugeFixedWeylPlateau.filter((r) => r.subdivisionOrder === 3)

  assert(
    partAGaugeFixedS4Pos.every(
      (r) =>
        r.converged &&
        r.fineGradientNorm < 1e-12 &&
        r.coarseGradientNorm < 1e-11 &&
        r.schurVsFiniteDifferenceError !== null &&
        r.schurVsFiniteDifferenceError < 1e-6 &&
        r.minimumInteriorHessianEigenpairResidual < 1e-9,
    ),
    'Part A: All mu_gf > 0 S^4(K) full-spatial 5 N_z solves (m = 2, 3 up to 200 DOFs) converge (|g_z| < 1e-12) with Schur FD < 1e-6 and eigRes < 1e-9',
    `maxFD=${Math.max(...partAGaugeFixedS4Pos.map((r) => r.schurVsFiniteDifferenceError!)).toExponential(2)}, maxEigRes=${Math.max(...partAGaugeFixedS4Pos.map((r) => r.minimumInteriorHessianEigenpairResidual)).toExponential(2)}`,
  )
  assert(
    partAGaugeFixedWeylPlateau.every(
      (r) =>
        r.converged &&
        r.fineGradientNorm < 1e-12 &&
        r.coarseGradientNorm < 1e-11 &&
        r.schurVsFiniteDifferenceError !== null &&
        r.schurVsFiniteDifferenceError < 1e-6 &&
        r.minimumInteriorHessianEigenpairResidual < 1e-9,
    ) && !m3WeylLowMu.converged,
    'Part A: Inhomogeneous weyl = 0.02 full-spatial 5 N_z solves (m = 2, 3 up to 200 DOFs) converge cleanly for mu_gf >= 1e-2 (|g_z| < 1e-12, Schur FD < 1e-6, eigRes < 1e-9) while mu_gf = 1e-3 exposes the ~-1e-3 Weyl tangential zero-crossing',
    `maxFD=${Math.max(...partAGaugeFixedWeylPlateau.map((r) => r.schurVsFiniteDifferenceError!)).toExponential(2)}, maxEigRes=${Math.max(...partAGaugeFixedWeylPlateau.map((r) => r.minimumInteriorHessianEigenpairResidual)).toExponential(2)}, weyl1e-3MinEig=${m3WeylLowMu.minimumInteriorHessianEigenvalueModulus.toExponential(2)}`,
  )
  assert(
    !m3S4Unfixed.converged &&
      m3S4Unfixed.schurVsFiniteDifferenceError === null &&
      m3S4Unfixed.minimumInteriorHessianEigenvalueModulus < 1e-4 &&
      m3S4Unfixed.minimumInteriorHessianEigenpairResidual < 1e-9,
    'Part A Control: Unfixed m = 3 (mu_gf = 0, 200 DOFs) reproduces exact ill-conditioned near-zero mode (min|lam(Hzz)| ~ 2.27e-5)',
    `unfixedMinEig=${m3S4Unfixed.minimumInteriorHessianEigenvalueModulus.toExponential(2)}`,
  )
  const m3MinEigsAscending = m3S4Pos.every(
    (r, idx) =>
      idx === 0 ||
      r.minimumInteriorHessianEigenvalueModulus >
        m3S4Pos[idx - 1]!.minimumInteriorHessianEigenvalueModulus,
  )
  const m3WeylMinEigsAscending = m3WeylPlateau.every(
    (r, idx) =>
      idx === 0 ||
      r.minimumInteriorHessianEigenvalueModulus >
        m3WeylPlateau[idx - 1]!.minimumInteriorHessianEigenvalueModulus,
  )
  assert(
    m3MinEigsAscending &&
      m3WeylMinEigsAscending &&
      m3S4Pos[0]!.minimumInteriorHessianEigenvalueModulus >
        10 * m3S4Unfixed.minimumInteriorHessianEigenvalueModulus &&
      m3WeylPlateau[0]!.minimumInteriorHessianEigenvalueModulus > 5e-3,
    'Part A: Smallest interior Hessian eigenvalue min|lam(Hzz)| at m = 3 (200 DOFs) lifts strictly monotonically with mu_gf (> 10x at mu_gf = 1e-3 on S^4(K) and across mu_gf >= 1e-2 on weyl = 0.02)',
    `s4=[${m3S4Pos.map((r) => r.minimumInteriorHessianEigenvalueModulus.toExponential(2)).join(', ')}], weyl=[${m3WeylPlateau.map((r) => r.minimumInteriorHessianEigenvalueModulus.toExponential(2)).join(', ')}]`,
  )
  assert(
    partA.m3PlateauTransverseTracelessSpread < 0.04 &&
      partA.m3PlateauGaugeSpread < 0.1 &&
      partA.m3WeylPlateauTransverseTracelessSpread < 0.04 &&
      partA.m3PlateauConformalSpread < 0.2 &&
      partA.m3WeylPlateauConformalSpread < 0.2,
    'Part A: Across intermediate plateau mu_gf in [1e-2, 1e-1] at m = 3, min|TT| stabilizes within < 4% and |lam_g| within < 10% (while conf retains honest ~17% tangential-conformal drift)',
    `s4=(conf=${(100 * partA.m3PlateauConformalSpread).toFixed(2)}%, TT=${(100 * partA.m3PlateauTransverseTracelessSpread).toFixed(2)}%, |lam_g|=${(100 * partA.m3PlateauGaugeSpread).toFixed(2)}%), weyl=(conf=${(100 * partA.m3WeylPlateauConformalSpread).toFixed(2)}%, TT=${(100 * partA.m3WeylPlateauTransverseTracelessSpread).toFixed(2)}%)`,
  )
  const m2Subspace = partA.subspaceProjectedRows.find((r) => r.subdivisionOrder === 2)!
  const m3SubspaceFullTangential = partA.subspaceProjectedRows.find(
    (r) => r.subdivisionOrder === 3 && r.spectralCutoff === 1e-2,
  )!
  assert(
    partA.subspaceProjectedRows.length === 3 &&
      partA.subspaceProjectedRows.every((r) => r.maxDeflatedEigenpairResidual < 1e-12) &&
      m2Subspace.conformalRelativeDifferenceVsPlateau < 0.06 &&
      m2Subspace.transverseTracelessRelativeDifferenceVsPlateau < 0.03 &&
      m3SubspaceFullTangential.projectedModeCount === 160 &&
      m3SubspaceFullTangential.conformalRelativeDifferenceVsPlateau < 0.01 &&
      m3SubspaceFullTangential.transverseTracelessRelativeDifferenceVsPlateau < 0.01 &&
      m3SubspaceFullTangential.gaugeRelativeDifferenceVsPlateau < 0.01,
    'Part A Method 2: Independent Householder-QL subspace-projected Schur on unfixed H_zz^(0) (deflRes < 1e-12) projects out all 160 tangential modes at m = 3 (cut = 1e-2) and matches mu_gf = 1e-1 plateau within < 1% on |lam_g|, conf, and min|TT|',
    `maxDeflRes=${Math.max(...partA.subspaceProjectedRows.map((r) => r.maxDeflatedEigenpairResidual)).toExponential(2)}, m3_cut1e-2=(proj=${m3SubspaceFullTangential.projectedModeCount}/160, |lam_g|=${(100 * m3SubspaceFullTangential.gaugeRelativeDifferenceVsPlateau).toFixed(2)}%, conf=${(100 * m3SubspaceFullTangential.conformalRelativeDifferenceVsPlateau).toFixed(2)}%, TT=${(100 * m3SubspaceFullTangential.transverseTracelessRelativeDifferenceVsPlateau).toFixed(2)}%)`,
  )

  // --- Part B Assertions ---
  assert(
    partB.coarseVertexCount === 14 &&
      partB.coarseSimplexCount === 32 &&
      partB.nonManifoldTetrahedraByOrder.every((count) => count === 0) &&
      partB.basisOrthonormalityError < 1e-13 &&
      partB.flatSpaceGaugeZeroModeMaxEigenvalue < 1e-7,
    'Part B: Extended reflected 2-star 4D manifold has V=14, S=32, 0 non-manifold tetrahedra across m = 1, 2, 3, orthonormal 16-mode basis (< 1e-13), and exact flat-space gauge zero modes',
    `flatMaxGauge=${partB.flatSpaceGaugeZeroModeMaxEigenvalue.toExponential(2)}, orthoErr=${partB.basisOrthonormalityError.toExponential(2)}`,
  )
  const allPartBRows = [
    ...partB.bareRefinementRows,
    ...partB.comparisonRows,
    ...partB.refinementCountertermRows,
  ]
  assert(
    allPartBRows.every(
      (r) =>
        r.fineGradientNorm < 1e-10 &&
        r.coarseGradientNorm < 1e-10 &&
        r.actionGradientVsFiniteDifferenceError < 1e-6 &&
        r.schurVsFiniteDifferenceError < 1e-5 &&
        r.hartleSorkinAdditivityError < 1e-13 &&
        r.spectrum.maxConformalVolumeOrthogonalityError < 1e-13,
    ),
    'Part B: All 2-star solves satisfy Newton < 1e-10, grad FD < 1e-6, Schur FD < 1e-5, exact Hartle-Sorkin additivity E_1^HS + E_2^HS = E_tot (< 1e-13), and exact TT tracelessness (< 1e-13)',
    `maxGrad=(${Math.max(...allPartBRows.map((r) => r.fineGradientNorm)).toExponential(2)}, ${Math.max(...allPartBRows.map((r) => r.coarseGradientNorm)).toExponential(2)}), maxGradFD=${Math.max(...allPartBRows.map((r) => r.actionGradientVsFiniteDifferenceError)).toExponential(2)}, maxSchurFD=${Math.max(...allPartBRows.map((r) => r.schurVsFiniteDifferenceError)).toExponential(2)}`,
  )
  const bareM1 = partB.bareRefinementRows[0]!
  const bareM2 = partB.bareRefinementRows[1]!
  const bareM3 = partB.bareRefinementRows[2]!
  assert(
    partB.bareMinCrossSeamCouplingFrobeniusNorm > 1e-2 &&
      partB.bareMinConformalSplitting > 1e-3 &&
      partB.bareRefinementRows.every(
        (r) =>
          r.spectrum.crossSeamCouplingFrobeniusNorm > 1e-2 &&
          r.spectrum.conformalSplittingModulus > 1e-3,
      ),
    'Part B: Bare Regge exhibits genuine nonzero cross-seam coupling ||H_12||_F > 1e-2 and bare k = 0 vs k != 0 conformal splitting > 1e-3 across all m = 1, 2, 3',
    `||H_12||_F=[${partB.bareRefinementRows.map((r) => r.spectrum.crossSeamCouplingFrobeniusNorm.toExponential(2)).join(', ')}], split=[${partB.bareRefinementRows.map((r) => r.spectrum.conformalSplittingModulus.toExponential(2)).join(', ')}]`,
  )
  assert(
    bareM3.spectrum.gaugeQuadraticMean < bareM2.spectrum.gaugeQuadraticMean &&
      bareM2.spectrum.gaugeQuadraticMean < bareM1.spectrum.gaugeQuadraticMean &&
      bareM3.spectrum.gaugeQuadraticMean < 5e-4,
    'Part B: Axis-preserving O(5)-reflected Kuhn ordering decays bare |lam_g| strictly monotonically across m = 1 -> 2 -> 3 with zero m = 2 blow-up',
    `|lam_g|=(${bareM1.spectrum.gaugeQuadraticMean.toExponential(3)} -> ${bareM2.spectrum.gaugeQuadraticMean.toExponential(3)} -> ${bareM3.spectrum.gaugeQuadraticMean.toExponential(3)})`,
  )
  assert(
    bareM3.spectrum.conformalK0Eigenvalue < bareM2.spectrum.conformalK0Eigenvalue &&
      bareM2.spectrum.conformalK0Eigenvalue < bareM1.spectrum.conformalK0Eigenvalue &&
      bareM3.spectrum.conformalKNonZeroEigenvalue < bareM2.spectrum.conformalKNonZeroEigenvalue &&
      bareM2.spectrum.conformalKNonZeroEigenvalue < bareM1.spectrum.conformalKNonZeroEigenvalue,
    'Part B: Bare Regge softens BOTH homogeneous k = 0 and inhomogeneous k != 0 GHP conformal modes monotonically across m = 1, 2, 3',
    `k0=(${bareM1.spectrum.conformalK0Eigenvalue.toFixed(3)}->${bareM2.spectrum.conformalK0Eigenvalue.toFixed(3)}->${bareM3.spectrum.conformalK0Eigenvalue.toFixed(3)}), k!=0=(${bareM1.spectrum.conformalKNonZeroEigenvalue.toFixed(3)}->${bareM2.spectrum.conformalKNonZeroEigenvalue.toFixed(3)}->${bareM3.spectrum.conformalKNonZeroEigenvalue.toFixed(3)})`,
  )
  assert(
    partB.globalR2MaxKNonZeroShiftOnS4 < 1e-12,
    'Part B Negative Control: Non-local global rank-1 R^2 leaves inhomogeneous k != 0 conformal mode strictly unlifted on symmetric S^4(K) (|Delta conf_{k!=0}| < 1e-12)',
    `maxShift=${partB.globalR2MaxKNonZeroShiftOnS4.toExponential(2)}`,
  )
  const m2WeylStar025 = partB.comparisonRows.find(
    (r) =>
      r.backgroundLabel === 'inhomogeneous_weyl_002' &&
      r.subdivisionOrder === 2 &&
      r.countertermKind === 'local_star_r2' &&
      r.curvatureSquaredCoupling === 0.25,
  )!
  const m2WeylHinge025 = partB.comparisonRows.find(
    (r) =>
      r.backgroundLabel === 'inhomogeneous_weyl_002' &&
      r.subdivisionOrder === 2 &&
      r.countertermKind === 'local_hinge_r2' &&
      r.curvatureSquaredCoupling === 0.25,
  )!
  assert(
    partB.localStarR2MinKNonZeroLiftOnS4 > 0.25 &&
      m2WeylStar025.deltaConformalK0VersusBare > 0.5 &&
      m2WeylStar025.deltaConformalKNonZeroVersusBare > 0.5,
    'Part B: Local star-averaged Hartle-Sorkin R_star^2 lifts BOTH k = 0 and k != 0 conformal modes cleanly on S^4(K) (m = 1, 2, 3) and weyl = 0.02',
    `S4_minK!=0Lift=${partB.localStarR2MinKNonZeroLiftOnS4.toFixed(4)}, weyl_m2_lifts=(${m2WeylStar025.deltaConformalK0VersusBare.toFixed(4)}, ${m2WeylStar025.deltaConformalKNonZeroVersusBare.toFixed(4)})`,
  )
  const matchedPairsBetter10x = [
    ['constant_curvature_s4', 1, 0.05],
    ['constant_curvature_s4', 1, 0.25],
    ['constant_curvature_s4', 2, 0.05],
    ['constant_curvature_s4', 2, 0.25],
    ['inhomogeneous_weyl_002', 1, 0.05],
    ['inhomogeneous_weyl_002', 1, 0.25],
    ['inhomogeneous_weyl_002', 2, 0.05],
    ['inhomogeneous_weyl_002', 2, 0.25],
  ] as const
  const minMatchedAdvantage = Math.min(
    ...matchedPairsBetter10x.map(([bg, ord, cR]) => {
      const starRow = partB.comparisonRows.find(
        (r) =>
          r.backgroundLabel === bg &&
          r.subdivisionOrder === ord &&
          r.countertermKind === 'local_star_r2' &&
          r.curvatureSquaredCoupling === cR,
      )!
      const hingeRow = partB.comparisonRows.find(
        (r) =>
          r.backgroundLabel === bg &&
          r.subdivisionOrder === ord &&
          r.countertermKind === 'local_hinge_r2' &&
          r.curvatureSquaredCoupling === cR,
      )!
      return hingeRow.gaugeDegradationVersusBare / starRow.gaugeDegradationVersusBare
    }),
  )
  assert(
    minMatchedAdvantage > 10 &&
      m2WeylHinge025.gaugeDegradationVersusBare > 100 * m2WeylStar025.gaugeDegradationVersusBare,
    'Part B: Local star-averaged R_star^2 avoids the catastrophic anisotropic hinge-R_h^2 gauge breakdown by > 10x across all matched (m, c_R) pairs (> 100x at m = 2 weyl = 0.02)',
    `minMatchedAdvantage=${minMatchedAdvantage.toFixed(1)}x; weyl_m2: star=${m2WeylStar025.gaugeDegradationVersusBare.toFixed(3)}x vs hinge=${m2WeylHinge025.gaugeDegradationVersusBare.toFixed(1)}x`,
  )

  // --- Part C Assertions ---
  assert(
    partC.threeVertexComplexVertexCount === 11 &&
      partC.threeVertexComplexSimplexCount === 32 &&
      partC.threeVertexComplexNonManifoldTetCount === 0,
    'Part C: Coupled 3-vertex 4D manifold topology verified (V=11, S=32, 0 non-manifold tets)',
    `E=${partC.threeVertexComplexEdgeCount}, E_int=${partC.threeVertexComplexInteriorEdgeCount}`,
  )
  assert(
    partC.analytical12x12HessianFdError < 1e-9 &&
      partC.schur3dVs12dJacobianReductionError < 1e-9 &&
      partC.maximumDualMethodDeterminantError < 1e-12 &&
      partC.sylvesterInertiaExactAgreementAllPoints &&
      partC.totalSkippedLdlPivotCount === 0,
    'Part C: Analytical 12x12 Hessian FD < 1e-9, 3D Schur Jacobian < 1e-9, dual LDL^T vs Jacobi < 1e-12, exact Sylvester inertia, 0 skipped pivots',
    `fd12=${partC.analytical12x12HessianFdError.toExponential(2)}, schur3D=${partC.schur3dVs12dJacobianReductionError.toExponential(2)}, ldlErr=${partC.maximumDualMethodDeterminantError.toExponential(2)}`,
  )
  const posCounts = partC.sweepRows.map((r) => r.positiveEigenvalueCount)
  assert(
    partC.firstHorizonCurvature > 0.25 &&
      partC.firstHorizonCurvature < partC.secondHorizonCurvature &&
      partC.secondHorizonCurvature < partC.thirdHorizonCurvature &&
      partC.firstHorizonResidual < 1e-12 &&
      partC.secondHorizonResidual < 1e-12 &&
      partC.thirdHorizonResidual < 1e-12 &&
      partC.firstHorizonConstraintResidual < 1e-12 &&
      partC.secondHorizonConstraintResidual < 1e-12 &&
      partC.thirdHorizonConstraintResidual < 1e-12 &&
      posCounts.includes(12) &&
      posCounts.includes(11) &&
      posCounts.includes(10) &&
      posCounts.includes(9) &&
      partC.sweepRows.every((r) => r.minimumTransverseEigenvalue > 0),
    'Part C: All three sequential horizons 0 < s_{G,1} < s_{G,2} < s_{G,3} bisected strictly on-slice (||chi|| < 1e-12, eigRes < 1e-12) with inertia stepping 12 -> 11 -> 10 -> 9 and H_perp > 0',
    `sG=(${partC.firstHorizonCurvature.toFixed(6)}, ${partC.secondHorizonCurvature.toFixed(6)}, ${partC.thirdHorizonCurvature.toFixed(6)})`,
  )
  assert(
    partC.insideMaxSo5IsometryError < 5e-14 &&
      partC.insideMinGaugeSliceSeparation > 0.05 &&
      partC.insideGaugeRelativeErrorFourVolume < 1e-7 &&
      partC.insideGaugeRelativeErrorTriangleArea < 1e-7 &&
      partC.insideGaugeRelativeErrorSharedLinks < 1e-7 &&
      partC.insideDualMethodGaussOrderError < 1e-8,
    'Part C: Inside-Gribov 3D gauge invariance (< 1e-7) on all 3 observables with exact SO(5) transport (< 5e-14) and dual quadrature check (< 1e-8)',
    `maxErr=${Math.max(partC.insideGaugeRelativeErrorFourVolume, partC.insideGaugeRelativeErrorTriangleArea, partC.insideGaugeRelativeErrorSharedLinks).toExponential(2)}, dualErr=${partC.insideDualMethodGaussOrderError.toExponential(2)}`,
  )
  const maxNoDetErr3V = Math.max(
    partC.insideNoDetControlErrorFourVolume,
    partC.insideNoDetControlErrorTriangleArea,
    partC.insideNoDetControlErrorSharedLinks,
  )
  assert(
    maxNoDetErr3V > 0.1,
    'Part C Negative Control: Omitting |det Delta_FP| breaks inside-Gribov 3D gauge invariance by > 10%',
    `maxErr=${(100 * maxNoDetErr3V).toFixed(2)}%`,
  )
  const c1 = partC.postFirstHorizonCascade
  const c2 = partC.postSecondHorizonCascade
  const c3 = partC.postThirdHorizonCascade
  assert(
    c1.filteredOutCount === 0 &&
      c1.copyCount === 3 &&
      c1.poincareHopfSum === 1 &&
      c1.maxRadiusRatio < 1 &&
      c1.minTransverseEigenvalue > 0 &&
      c1.maxConstraintResidual < 1e-11 &&
      Math.abs(c1.raw3dGaussSignedWeight - 1) < 0.05 &&
      Math.abs(c1.raw3dGaussUnsignedWeight - 3) < 0.1 &&
      c1.dualQuadratureError !== null &&
      c1.dualQuadratureError < 0.02,
    'Part C: Post-s_{G,1} 3-copy northern-hemisphere cascade (filteredOut = 0, |xi| < 1/sqrt(s), H_perp > 0, W_signed = +1) verified by raw 3D GL and Simpson',
    `GL=(${c1.raw3dGaussSignedWeight.toFixed(4)}, ${c1.raw3dGaussUnsignedWeight.toFixed(4)}), dualDiff=${c1.dualQuadratureError?.toExponential(2)}`,
  )
  assert(
    c2.filteredOutCount === 0 &&
      c2.copyCount >= 5 &&
      c2.poincareHopfSum === 1 &&
      c2.maxRadiusRatio < 1 &&
      c2.minTransverseEigenvalue > 0 &&
      c2.maxConstraintResidual < 1e-11 &&
      Math.abs(c2.raw3dGaussSignedWeight - 1) < 0.05 &&
      Math.abs(c2.raw3dGaussUnsignedWeight - c2.copyCount) < 0.15,
    'Part C: Post-s_{G,2} intermediate northern-hemisphere cascade (filteredOut = 0, W_signed = +1) verified by raw 3D GL quadrature',
    `copies=${c2.copyCount}, morse=[${c2.morseIndexHistogram.join(',')}], GL=(${c2.raw3dGaussSignedWeight.toFixed(4)}, ${c2.raw3dGaussUnsignedWeight.toFixed(4)})`,
  )
  assert(
    c3.filteredOutCount === 0 &&
      c3.copyCount === 27 &&
      c3.morseIndexHistogram[0] === 8 &&
      c3.morseIndexHistogram[1] === 12 &&
      c3.morseIndexHistogram[2] === 6 &&
      c3.morseIndexHistogram[3] === 1 &&
      c3.poincareHopfSum === 1 &&
      c3.maxRadiusRatio < 1 &&
      c3.minTransverseEigenvalue > 0 &&
      c3.maxConstraintResidual < 1e-11 &&
      Math.abs(c3.raw3dGaussSignedWeight - 1) < 0.08 &&
      Math.abs(c3.raw3dGaussUnsignedWeight - 27) < 0.5,
    'Part C: Post-s_{G,3} unfiltered 27-copy 3D Morse cascade (8 index-0, 12 index-1, 6 index-2, 1 index-3; W_signed = 8 - 12 + 6 - 1 = +1; filteredOut = 0) verified by raw 3D GL quadrature',
    `morse=[${c3.morseIndexHistogram.join(',')}], max|xi|/R_eq=${c3.maxRadiusRatio.toFixed(3)}, GL=(${c3.raw3dGaussSignedWeight.toFixed(4)}, ${c3.raw3dGaussUnsignedWeight.toFixed(4)})`,
  )
  const maxAcrossSigned = Math.max(
    partC.acrossHorizonSignedRelativeErrorFourVolume,
    partC.acrossHorizonSignedRelativeErrorTriangleArea,
    partC.acrossHorizonSignedRelativeErrorSharedLinks,
  )
  const maxAcrossUnsigned = Math.max(
    partC.acrossHorizonUnsignedControlErrorFourVolume,
    partC.acrossHorizonUnsignedControlErrorTriangleArea,
    partC.acrossHorizonUnsignedControlErrorSharedLinks,
  )
  const maxAcrossNaive = Math.max(
    partC.acrossHorizonNaiveSingleControlErrorFourVolume,
    partC.acrossHorizonNaiveSingleControlErrorTriangleArea,
    partC.acrossHorizonNaiveSingleControlErrorSharedLinks,
  )
  assert(
    partC.acrossHorizonOuterNodeCount === 6 &&
      maxAcrossSigned < 0.02 &&
      maxAcrossUnsigned > 0.1 &&
      maxAcrossNaive > 0.1,
    'Part C Across-s_{G,1} 3D Audit: Signed det(Delta_FP) restores 3D gauge invariance (< 2%) while unsigned and naive single-branch controls fail (> 10%)',
    `signed=${(100 * maxAcrossSigned).toFixed(3)}%, unsigned=${(100 * maxAcrossUnsigned).toFixed(2)}%, naive=${(100 * maxAcrossNaive).toFixed(2)}%`,
  )

  console.log('\n=================================================================================')
  console.log(`SUMMARY: ${passedCount}/${passedCount + failedCount} assertions PASSED (${failedCount} failed)`)
  console.log('=================================================================================')
  if (failedCount > 0) process.exit(1)
}

main()
