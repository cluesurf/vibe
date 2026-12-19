// =================================================================================================
// EXECUTABLE LABORATORY RUNNER: FRACTAL D_4 HURWITZ (pi = 1 + i) TOWER & BRANCHING SU(3) RG
// =================================================================================================
//
// Run directly with zero external dependencies:
//   node --experimental-strip-types test/experiment/fractal-d4-hurwitz-blocking-and-branching-su3-rg-lab.ts
// =================================================================================================

import {
  CONTINUUM_SU3_B0_STANDARD,
  CONTINUUM_SU3_DBETA_DLNA_D4,
  CONTINUUM_SU3_DBETA_DLNA_Z4,
  CONTINUUM_SU3_FOUR_B0,
  CONTINUUM_SU3_TWO_B0,
  FLAT_5D_D4_MC_CRITICAL_G5_SQUARED,
  HYPERBOLIC_33343_BULK_BRANCHING,
  PHYSICAL_UNIFICATION_BETA_D4,
  PHYSICAL_UNIFICATION_G5_SQUARED,
  runFractalD4AndBranchingSu3RgLab,
  type BackwardUvTrajectory,
  type BranchingCriticalPointRow,
} from '../../code/physics/fractal-d4-hurwitz-blocking-and-branching-su3-rg-lab.ts'

function assertExact(condition: boolean, message: string): asserts condition {
  if (!condition) {
    throw new Error(`FAIL: ${message}`)
  }
}

function padLeft(text: string, width: number): string {
  return text.length >= width ? text : ' '.repeat(width - text.length) + text
}

function padRight(text: string, width: number): string {
  return text.length >= width ? text : text + ' '.repeat(width - text.length)
}

function printBranchingTable(title: string, rows: readonly BranchingCriticalPointRow[]): void {
  console.log(`\n--- ${title} ---`)
  console.log(
    [
      padRight('Regime', 48),
      padLeft('b_bond', 7),
      padLeft('d_eff', 6),
      padLeft('beta_c^W', 9),
      padLeft('beta_*^f', 9),
      padLeft('a10*', 7),
      padLeft('y1', 7),
      padLeft('nu', 6),
      padLeft('3/bc', 7),
      padLeft('6/bc', 7),
      padLeft('W_5D', 6),
      padLeft('MC*W', 7),
      padLeft('res_FP', 9),
    ].join('  '),
  )
  for (const r of rows) {
    console.log(
      [
        padRight(r.label, 48),
        padLeft(r.bBond.toFixed(4), 7),
        padLeft(r.effectiveDimension.toFixed(3), 6),
        padLeft(r.betaCriticalWilson !== null ? r.betaCriticalWilson.toFixed(5) : 'inf', 9),
        padLeft(r.fixedPointBetaFund !== null ? r.fixedPointBetaFund.toFixed(5) : 'inf', 9),
        padLeft(r.fixedPointFundA10 !== null ? r.fixedPointFundA10.toFixed(4) : '1.0000', 7),
        padLeft(r.relevantEigenvalueY1 !== null ? r.relevantEigenvalueY1.toFixed(4) : '-', 7),
        padLeft(r.correlationExponentNu !== null ? r.correlationExponentNu.toFixed(4) : '-', 6),
        padLeft(r.g5SqCriticalDirectD4 !== null ? r.g5SqCriticalDirectD4.toFixed(4) : '0.0000', 7),
        padLeft(r.g5SqCriticalDirectZ4 !== null ? r.g5SqCriticalDirectZ4.toFixed(4) : '0.0000', 7),
        padLeft(r.wideningRatioVsFlat5D !== null ? r.wideningRatioVsFlat5D.toFixed(3) : '-', 6),
        padLeft(r.g5SqCriticalMcAnchoredD4 !== null ? r.g5SqCriticalMcAnchoredD4.toFixed(4) : '0.0000', 7),
        padLeft(r.fixedPointResidualLInf !== null ? r.fixedPointResidualLInf.toExponential(1) : '-', 9),
      ].join('  '),
    )
  }
}

function printBackwardTrajectory(traj: BackwardUvTrajectory): void {
  console.log(`\n  [${traj.label}]`)
  console.log(
    `    behavior=${traj.uvBehavior} | beta*_1step=${traj.fixedPointBetaC !== null ? traj.fixedPointBetaC.toFixed(6) : 'none (beta->inf)'} | fwdReconMaxErr=${traj.forwardReconstructionMaxError.toExponential(2)}`,
  )
  const sampleIndices = [0, 1, 2, 4, 8, traj.steps.length - 1]
  for (const idx of sampleIndices) {
    if (idx < 0 || idx >= traj.steps.length) continue
    const s = traj.steps[idx]!
    const dist = s.distanceToFixedPoint !== null ? s.distanceToFixedPoint.toExponential(3) : 'n/a'
    console.log(
      `    k=${padLeft(String(s.scaleIndexK), 3)}  a_k/a_0=${padLeft(s.spacingRatioAkOverA0.toExponential(2), 9)}  beta=${padLeft(s.betaWilson.toFixed(6), 10)}  g^2(D4)=${padLeft(s.gSqD4.toFixed(6), 9)}  |beta-beta*|=${dist}`,
    )
  }
}

function main(): void {
  const t0 = performance.now()
  const report = runFractalD4AndBranchingSu3RgLab()
  const elapsedSec = (performance.now() - t0) / 1000

  // ===============================================================================================
  // FAIL-CLOSED ASSERTIONS: TEST 1 (HURWITZ pi = 1 + i D_4 FRACTAL TOWER)
  // ===============================================================================================
  const h = report.hurwitzTower
  assertExact(
    h.orthogonalityErrorMtMMinus2I === 0 && h.determinantMPi === 4 && h.squareMatrixErrorMPiSqMinus2R90 === 0,
    `M_pi matrix algebra failed: orth=${h.orthogonalityErrorMtMMinus2I}, det=${h.determinantMPi}, sq=${h.squareMatrixErrorMPiSqMinus2R90}`,
  )
  assertExact(
    h.basisMatrixInD4IntegerExact && h.basisMatrixDet === 4,
    `M_pi in D_4 basis failed: int=${h.basisMatrixInD4IntegerExact}, det=${h.basisMatrixDet}`,
  )
  assertExact(
    h.boxD4SitesChecked > 3000 &&
      h.allMPiInD4 &&
      h.allMPiInvInHurwitzDual &&
      h.allMPiSqInTwoD4 &&
      h.dualLatticeMatchExact,
    `Hurwitz D_4 self-similarity or duality failed`,
  )
  assertExact(
    h.cosetCount === 4 &&
      h.cosetGroupIsKleinFourZ2xZ2 &&
      h.cosetSimplexPairwiseNormSq.length === 6 &&
      h.cosetSimplexPairwiseNormSq.every((d2) => d2 === 2),
    `D_4 / pi D_4 regular-simplex Z_2 x Z_2 coset check failed`,
  )
  assertExact(
    h.rootToSecondShellBijectionExact && h.wf4Order === 1152 && h.wf4NormalizedByMPiCount === 1152 && h.wf4OuterShortLongSwapExact,
    `W(F_4) normalization failed: order=${h.wf4Order}, normCount=${h.wf4NormalizedByMPiCount}, swap=${h.wf4OuterShortLongSwapExact}`,
  )
  for (const row of h.scaleIsotropyRows) {
    assertExact(
      row.fourthMomentMaxIsotropyError < 1e-13,
      `O(a^4) spherical 5-design isotropy failed at scale k=${row.scaleK}: err=${row.fourthMomentMaxIsotropyError}`,
    )
  }
  assertExact(
    Math.abs(h.exactHausdorffDimension - 4) < 1e-14 &&
      h.fineTrianglesAtOrigin === 96 &&
      h.coarsePiTrianglesAreaRatioExact &&
      h.coarsePiCoplanarInteriorFineVertexCount === 0 &&
      h.coarsePiEdgeOctahedralFinePathCount === 6 &&
      h.coarsePiEdgeCentroidMaxError < 1e-14 &&
      h.coarsePiTriangleCommonApexCount === 3 &&
      h.coarsePi4TriangleTentBoundaryExact &&
      Math.abs(h.coarsePiSymmetrizedConstantFluxRatio - 2) < 1e-14 &&
      h.coarsePiSymmetrizedConstantFluxMaxError < 1e-14 &&
      h.twoStepPlanarSubdivisionFineTriangleCount === 4 &&
      h.twoStepPlanarAreaRatioExact &&
      Math.abs(h.fourDimensionalConformalActionRatio - 1) < 1e-14,
    `Triangle subdivision / octahedral blocking / conformal action check failed`,
  )

  // ===============================================================================================
  // FAIL-CLOSED ASSERTIONS: SECTION 2 (EXACT SU(3) CHARACTER EXPANSION & WEYL INTEGRATION)
  // ===============================================================================================
  const c = report.characterEngine
  assertExact(
    c.irrepCountUpTo10 === 66 &&
      c.haarVolumeError < 1e-14 &&
      c.maxJacobiTrudiVsWeylDetError < 1e-12 &&
      c.maxOrthonormalityErrorUpTo10 < 1e-13 &&
      c.maxImaginaryPartError < 1e-14 &&
      c.maxConjugateSymmetryError < 1e-14,
    `SU(3) character/Weyl check failed: vol=${c.haarVolumeError}, jt=${c.maxJacobiTrudiVsWeylDetError}, ortho=${c.maxOrthonormalityErrorUpTo10}`,
  )
  for (const pr of c.parsevalRows) {
    if (pr.beta <= 3 || pr.maxDegree >= 20) {
      assertExact(
        pr.relativeError < 1e-10,
        `Parseval identity failed at beta=${pr.beta}, S=${pr.maxDegree}: relErr=${pr.relativeError}`,
      )
    }
  }
  assertExact(
    c.weakCouplingMaxRichardsonErrorUpTo10 < 1e-10,
    `Weak-coupling asymptotic Richardson slope failed: maxErr=${c.weakCouplingMaxRichardsonErrorUpTo10}`,
  )

  // ===============================================================================================
  // FAIL-CLOSED ASSERTIONS: TEST 2A (4D FRACTAL D_4 VS Z^4 ASYMPTOTIC FREEDOM)
  // ===============================================================================================
  const fd = report.fourDAsymptoticFreedom
  assertExact(
    fd.d4StrictlyConfiningEverywhere && fd.z4StrictlyConfiningEverywhere,
    `4D asymptotic freedom failed: d4=${fd.d4StrictlyConfiningEverywhere}, z4=${fd.z4StrictlyConfiningEverywhere}`,
  )
  assertExact(
    Math.abs(fd.d4MeasuredDeltaBetaHkAtBeta22 - fd.d4AsymptoticDeltaBetaHk) < 0.08 &&
      Math.abs(fd.z4MeasuredDeltaBetaHkAtBeta22 - fd.z4AsymptoticDeltaBetaHk) < 0.25,
    `4D 1-loop MK asymptotic delta-beta check failed: d4=${fd.d4MeasuredDeltaBetaHkAtBeta22}, z4=${fd.z4MeasuredDeltaBetaHkAtBeta22}`,
  )
  const d4Last = fd.d4TrajectoryFromBeta22[fd.d4TrajectoryFromBeta22.length - 1]!
  const z4Last = fd.z4TrajectoryFromBeta22[fd.z4TrajectoryFromBeta22.length - 1]!
  assertExact(
    d4Last.fundA10 < 1e-5 && z4Last.fundA10 < 1e-5,
    `4D flow from beta=22 did not reach deep confinement: d4=${d4Last.fundA10}, z4=${z4Last.fundA10}`,
  )

  // ===============================================================================================
  // FAIL-CLOSED ASSERTIONS: TEST 2B (5D FLAT VS EXPONENTIALLY BRANCHING 5D HYPERBOLIC)
  // ===============================================================================================
  const fb = report.fiveDBranching
  assertExact(
    fb.betaCDecreasesMonotonicallyWithBranching,
    `beta_c did not decrease monotonically with hyperbolic branching B_hyp`,
  )
  for (const r of [...fb.fractalD4Rows, ...fb.z4ControlRows]) {
    if (r.hasFiniteCriticalPoint) {
      assertExact(
        r.fixedPointResidualLInf !== null &&
          r.fixedPointResidualLInf < 1e-9 &&
          r.relevantEigenvalueY1 !== null &&
          r.relevantEigenvalueY1 > 1 &&
          r.minNormalizedFAtFixedPoint !== null &&
          r.minNormalizedFAtFixedPoint > -1e-11,
        `Fixed-point quality check failed for ${r.label}: res=${r.fixedPointResidualLInf}, y1=${r.relevantEigenvalueY1}, minF=${r.minNormalizedFAtFixedPoint}`,
      )
    }
  }
  for (const cc of fb.convergenceChecks) {
    assertExact(
      cc.maxDiffMidVsHigh < 1e-9,
      `Quadrature/irrep convergence check failed for ${cc.label}: diff=${cc.maxDiffMidVsHigh}`,
    )
  }

  // ===============================================================================================
  // FAIL-CLOSED ASSERTIONS: TEST 3 ("FRACTAL ALL THE WAY BACK" BACKWARD UV AUDIT)
  // ===============================================================================================
  const uv = report.backwardUv
  const allTrajs = [
    uv.fourDFractalD4UvTrajectory,
    uv.fiveDFlatCoulombSideUvTrajectory,
    uv.fiveDFlatConfiningSideUvTrajectory,
    uv.fiveDHyperbolic147PhysicalCoulombUvTrajectory,
    uv.fiveDHyperbolic147ConfiningSideUvTrajectory,
  ]
  for (const tr of allTrajs) {
    assertExact(
      tr.forwardReconstructionMaxError < 1e-8,
      `Backward UV forward-reconstruction failed for ${tr.label}: err=${tr.forwardReconstructionMaxError}`,
    )
  }
  const fourDUvSteps = uv.fourDFractalD4UvTrajectory.steps
  for (let i = 1; i < fourDUvSteps.length; i += 1) {
    assertExact(
      fourDUvSteps[i]!.betaWilson > fourDUvSteps[i - 1]!.betaWilson,
      `4D backward UV trajectory not strictly increasing at step ${i}: ${fourDUvSteps[i]!.betaWilson} <= ${fourDUvSteps[i - 1]!.betaWilson}`,
    )
  }
  const fourDFinalBeta = fourDUvSteps[fourDUvSteps.length - 1]!.betaWilson
  assertExact(
    fourDFinalBeta > 12,
    `4D backward UV trajectory did not grow asymptotically free: final beta=${fourDFinalBeta}`,
  )
  for (const tr of [
    uv.fiveDFlatCoulombSideUvTrajectory,
    uv.fiveDFlatConfiningSideUvTrajectory,
    uv.fiveDHyperbolic147PhysicalCoulombUvTrajectory,
    uv.fiveDHyperbolic147ConfiningSideUvTrajectory,
  ]) {
    const startDist = tr.steps[0]!.distanceToFixedPoint!
    const endDist = tr.steps[tr.steps.length - 1]!.distanceToFixedPoint!
    assertExact(
      endDist < 1e-2 * startDist,
      `5D/hyperbolic backward UV trajectory did not converge into UV fixed point for ${tr.label}: start=${startDist}, end=${endDist}`,
    )
  }

  // ===============================================================================================
  // PRINT COMPREHENSIVE STRUCTURED REPORT
  // ===============================================================================================
  console.log('=================================================================================================================')
  console.log('FRACTAL D_4 HURWITZ (pi = 1 + i) BLOCKING TOWER & BRANCHING 5D HYPERBOLIC SU(3) HIERARCHICAL RG LAB')
  console.log('=================================================================================================================')

  console.log('\n[TEST 1] EXACT HURWITZ pi = 1 + i SELF-SIMILAR D_4 TOWER')
  console.log(`  M_pi^T M_pi - 2 I_4 max err       : ${h.orthogonalityErrorMtMMinus2I}`)
  console.log(`  det(M_pi) / lambda / angle        : ${h.determinantMPi} / sqrt(2)=${h.exactSimilarityFactor.toFixed(12)} / ${h.cliffordRotationAngleDegrees} deg`)
  console.log(`  M_pi^2 - 2 R_90 max err           : ${h.squareMatrixErrorMPiSqMinus2R90}`)
  console.log(`  B^-1 M_pi B integer / det         : ${h.basisMatrixInD4IntegerExact} / ${h.basisMatrixDet}`)
  console.log(`  Box D_4 sites checked ([-4,4]^4)  : ${h.boxD4SitesChecked} (M_pi in D_4=${h.allMPiInD4}, M_pi^-1 in D_4*=H=${h.allMPiInvInHurwitzDual}, pi^2 D_4=2 D_4=${h.allMPiSqInTwoD4})`)
  console.log(`  Exact duality pi^-1 D_4 = D_4* = H: ${h.dualLatticeMatchExact}`)
  console.log(`  Quotient D_4 / pi D_4             : order=${h.cosetCount}, Klein Z_2 x Z_2=${h.cosetGroupIsKleinFourZ2xZ2}, simplex |c_i-c_j|^2=[${h.cosetSimplexPairwiseNormSq.join(',')}]`)
  console.log(`  24 roots -> 24 2nd-shell bijection: ${h.rootToSecondShellBijectionExact} (${h.minimalRootCount} -> ${h.secondShellCount})`)
  console.log(`  W(F_4) normalization M_pi g M_pi^-1: ${h.wf4NormalizedByMPiCount}/${h.wf4Order} exact, outer short<->long swap=${h.wf4OuterShortLongSwapExact}`)
  console.log(`  Max O(a^4) isotropy err k in [-4..4]: ${Math.max(...h.scaleIsotropyRows.map((r) => r.fourthMomentMaxIsotropyError)).toExponential(2)}`)
  console.log(`  Hausdorff dimension ln(4)/ln(sqrt2): ${h.exactHausdorffDimension.toFixed(14)}`)
  console.log(`  Triangle area ratio (96 origin tris): 2.000000000000 (maxErr=${h.coarsePiTriangleAreaRatioMaxError.toExponential(2)})`)
  console.log(`  1-step coplanar interior fine verts: ${h.coarsePiCoplanarInteriorFineVertexCount} (45-deg rotated; 6 octahedral 2-step paths/edge, centroidErr=${h.coarsePiEdgeCentroidMaxError.toExponential(2)})`)
  console.log(`  1-step 4D spanning tent           : ${h.coarsePiTriangleCommonApexCount} common apexes, 4-triangle boundary exact=${h.coarsePi4TriangleTentBoundaryExact}`)
  console.log(`  Symmetrized 6-path constant-F flux: ratio=${h.coarsePiSymmetrizedConstantFluxRatio.toFixed(12)} (bivectorMaxErr=${h.coarsePiSymmetrizedConstantFluxMaxError.toExponential(2)})`)
  console.log(`  2-step pi^2 D_4 = 2 D_4 planar    : ${h.twoStepPlanarSubdivisionFineTriangleCount} congruent fine triangles, area ratio 4 exact=${h.twoStepPlanarAreaRatioExact}, 4D conformal action ratio=${h.fourDimensionalConformalActionRatio}`)

  console.log('\n[SECTION 2] EXACT SU(3) CHARACTER EXPANSION & 2D GAUSS-LEGENDRE WEYL QUADRATURE')
  console.log(`  Irreps (p + q <= 10)              : ${c.irrepCountUpTo10}`)
  console.log(`  Haar volume err / JT vs Weyl err  : ${c.haarVolumeError.toExponential(2)} / ${c.maxJacobiTrudiVsWeylDetError.toExponential(2)}`)
  console.log(`  66x66 Peter-Weyl ortho max err    : ${c.maxOrthonormalityErrorUpTo10.toExponential(2)}`)
  console.log(`  Im(c_{p,q}) / |c_{p,q}-c_{q,p}|   : ${c.maxImaginaryPartError.toExponential(2)} / ${c.maxConjugateSymmetryError.toExponential(2)}`)
  console.log('  Parseval identity sum d_r^2 (c_r/c_0)^2 vs c_0(2 beta) / c_0(beta)^2:')
  for (const pr of c.parsevalRows) {
    console.log(
      `    beta=${padLeft(pr.beta.toFixed(1), 4)}  S_max=${padLeft(String(pr.maxDegree), 2)}  sum=${padLeft(pr.sumDrSqArSq.toExponential(8), 15)}  exact=${padLeft(pr.exactC02BetaOverC0Sq.toExponential(8), 15)}  relErr=${pr.relativeError.toExponential(2)}`,
    )
  }
  console.log(`  Weak-coupling asymptotics (all 66 irreps, 5-pt Richardson 1200..19200): maxRelErr = ${c.weakCouplingMaxRichardsonErrorUpTo10.toExponential(2)}`)
  console.log('    Note: for exp((beta/3) Re Tr U), a_{p,q}(beta) = 1 - (3 / beta) C_2(p,q) + O(beta^-2) [equals 1 - (3/(2 beta_2)) C_2 for beta_2 = beta/2].')
  for (const sr of c.weakCouplingSampleRows) {
    console.log(
      `    (${padLeft(String(sr.p), 2)},${padLeft(String(sr.q), 2)}) d=${padLeft(String(sr.dimension), 3)} C2=${padLeft(sr.casimirC2.toFixed(4), 7)}  3*C2=${padLeft(sr.exactSlopeThreeC2.toFixed(4), 8)}  Rich=${padLeft(sr.richardsonExtrapolatedSlope.toFixed(10), 14)}  err=${sr.richardsonError.toExponential(2)}`,
    )
  }

  console.log('\n[TEST 2A] 4D FRACTAL D_4 (lambda=sqrt(2), b=2) VS 4D Z^4 (lambda=2, b=4) ASYMPTOTIC FREEDOM')
  console.log(`  Strictly confining (Delta beta < 0 everywhere): D_4=${fd.d4StrictlyConfiningEverywhere}, Z^4=${fd.z4StrictlyConfiningEverywhere}`)
  console.log(
    `  1-loop continuum SU(3): b0=${CONTINUUM_SU3_B0_STANDARD.toFixed(6)}, 2 b0=${CONTINUUM_SU3_TWO_B0.toFixed(6)}, 4 b0=11/(4 pi^2)=${CONTINUUM_SU3_FOUR_B0.toFixed(6)}`,
  )
  console.log(
    `  Exact continuum d(beta)/d(ln lambda): Z^4 (beta=6/g^2) = ${CONTINUUM_SU3_DBETA_DLNA_Z4.toFixed(6)}, D_4 (beta=3/g^2) = ${CONTINUUM_SU3_DBETA_DLNA_D4.toFixed(6)}`,
  )
  console.log(
    `  MK-HK asymptotic Delta beta/ln(lambda): D_4 exact=${fd.d4ExactMkSlopeOverLnLambda.toFixed(6)} (meas=${fd.d4MeasuredSlopeOverLnLambda.toFixed(6)}), Z^4 exact=${fd.z4ExactMkSlopeOverLnLambda.toFixed(6)} (meas=${fd.z4MeasuredSlopeOverLnLambda.toFixed(6)})`,
  )
  console.log(
    `  MK/continuum ratios: lambda->1 = 2 pi^2/11 = ${fd.mkContinuumLimitRatioToExactSu3.toFixed(4)}x | finite-lambda overshoot: D_4=${fd.d4DiscretizationOvershootVsMkCont.toFixed(4)}x vs Z^4=${fd.z4DiscretizationOvershootVsMkCont.toFixed(4)}x (D_4 is ${fd.d4ImprovementFactorOverZ4.toFixed(2)}x tighter)`,
  )
  console.log('  Single-step Wilson scan:')
  console.log('    beta     D4_beta\'    D4_dBeta   D4_dB/ln(l)    Z4_beta\'    Z4_dBeta   Z4_dB/ln(l)')
  for (const r of fd.scanRows) {
    console.log(
      `    ${padLeft(r.beta.toFixed(1), 4)}  ${padLeft(r.d4BetaNextWilson.toFixed(5), 10)}  ${padLeft(r.d4DeltaBetaWilson.toFixed(5), 10)}  ${padLeft(r.d4SlopeOverLnLambda.toFixed(5), 12)}  ${padLeft(r.z4BetaNextWilson.toFixed(5), 10)}  ${padLeft(r.z4DeltaBetaWilson.toFixed(5), 10)}  ${padLeft(r.z4SlopeOverLnLambda.toFixed(5), 12)}`,
    )
  }

  console.log('  Multi-step exact functional RG trajectory from beta_0 = 22 (D_4 lambda=sqrt(2), first 6 & final step):')
  for (const idx of [0, 1, 2, 3, 4, 5, fd.d4TrajectoryFromBeta22.length - 1]) {
    const s = fd.d4TrajectoryFromBeta22[idx]!
    console.log(
      `    n=${padLeft(String(s.stepN), 2)}  scale=${padLeft(s.scaleRatioLambdaN.toFixed(2), 7)}  a10=${padLeft(s.fundA10.toExponential(4), 10)}  bW=${padLeft(s.betaEffectiveWilson.toFixed(4), 7)}  dBW=${padLeft(s.deltaBetaWilsonFromPrev !== null ? s.deltaBetaWilsonFromPrev.toFixed(4) : '-', 8)}  bHK=${padLeft(s.betaEffectiveHeatKernel.toFixed(4), 7)}  dBHK=${padLeft(s.deltaBetaHeatKernelFromPrev !== null ? s.deltaBetaHeatKernelFromPrev.toFixed(4) : '-', 8)}`,
    )
  }
  console.log('  Multi-step exact functional RG trajectory from beta_0 = 22 (Z^4 lambda=2, first 5 & final step):')
  for (const idx of [0, 1, 2, 3, 4, fd.z4TrajectoryFromBeta22.length - 1]) {
    const s = fd.z4TrajectoryFromBeta22[idx]!
    console.log(
      `    n=${padLeft(String(s.stepN), 2)}  scale=${padLeft(s.scaleRatioLambdaN.toFixed(2), 7)}  a10=${padLeft(s.fundA10.toExponential(4), 10)}  bW=${padLeft(s.betaEffectiveWilson.toFixed(4), 7)}  dBW=${padLeft(s.deltaBetaWilsonFromPrev !== null ? s.deltaBetaWilsonFromPrev.toFixed(4) : '-', 8)}  bHK=${padLeft(s.betaEffectiveHeatKernel.toFixed(4), 7)}  dBHK=${padLeft(s.deltaBetaHeatKernelFromPrev !== null ? s.deltaBetaHeatKernelFromPrev.toFixed(4) : '-', 8)}`,
    )
  }

  console.log('\n[TEST 2B] 5D FLAT VS EXPONENTIALLY BRANCHING 5D HYPERBOLIC {3, 3, 3, 4, 3} SU(3) RG')
  console.log(
    `  Physical unification target: g_5^2 = ${PHYSICAL_UNIFICATION_G5_SQUARED.toFixed(5)} (beta_tri(D_4) = ${PHYSICAL_UNIFICATION_BETA_D4.toFixed(5)}) | Flat 5D D_4 MC anchor g_{5,c}^2 = ${FLAT_5D_D4_MC_CRITICAL_G5_SQUARED.toFixed(2)}`,
  )
  console.log(`  beta_c decreases monotonically with B_hyp: ${fb.betaCDecreasesMonotonicallyWithBranching}`)
  printBranchingTable('Fractal D_4 (b_area = 2, lambda = sqrt(2)) Across Hyperbolic Branching B_hyp', fb.fractalD4Rows)
  printBranchingTable('Z^4 / 2 D_4 Control (b_area = 4, lambda = 2) Across Hyperbolic Branching B_hyp', fb.z4ControlRows)

  console.log('\n  Quadrature & irrep truncation convergence checks (S=14/64pt vs S=20/80pt vs S=24/96pt):')
  for (const cc of fb.convergenceChecks) {
    console.log(
      `    ${padRight(cc.label, 38)} low=${cc.betaCLowRes.toFixed(9)}  mid=${cc.betaCMidRes.toFixed(9)}  high=${cc.betaCHighRes.toFixed(9)}  |mid-high|=${cc.maxDiffMidVsHigh.toExponential(2)}`,
    )
  }

  const row147 = fb.fractalD4Rows.find((r) => Math.abs(r.bBond - HYPERBOLIC_33343_BULK_BRANCHING) < 1e-9)!
  console.log(
    `\n  DECISIVE PHYSICAL COMPARISON AT {3,3,3,4,3} BRANCHING B_hyp = 14.7 (b_area = 2):`,
  )
  console.log(
    `    beta_c^Wilson(14.7) = ${row147.betaCriticalWilson!.toFixed(6)} vs physical beta_tri = ${PHYSICAL_UNIFICATION_BETA_D4.toFixed(6)}`,
  )
  console.log(
    `    Direct D_4 g_{5,c}^2 = 3 / beta_c = ${row147.g5SqCriticalDirectD4!.toFixed(5)} vs g_5^2 = ${PHYSICAL_UNIFICATION_G5_SQUARED.toFixed(5)} (deconfines direct=${row147.deconfinesPhysical1392DirectD4})`,
  )
  console.log(
    `    Widening vs flat 5D = ${row147.wideningRatioVsFlat5D!.toFixed(4)}x -> MC-anchored g_{5,c}^2 = ${row147.g5SqCriticalMcAnchoredD4!.toFixed(5)} (deconfines MC-anchored=${row147.deconfinesPhysical1392McAnchored})`,
  )

  console.log('\n[TEST 3] "FRACTAL ALL THE WAY BACK" BACKWARD UV FLOW (k -> -infinity, a_k -> 0)')
  printBackwardTrajectory(uv.fourDFractalD4UvTrajectory)
  printBackwardTrajectory(uv.fiveDFlatCoulombSideUvTrajectory)
  printBackwardTrajectory(uv.fiveDFlatConfiningSideUvTrajectory)
  printBackwardTrajectory(uv.fiveDHyperbolic147PhysicalCoulombUvTrajectory)
  printBackwardTrajectory(uv.fiveDHyperbolic147ConfiningSideUvTrajectory)

  console.log(`\nALL FAIL-CLOSED ASSERTIONS PASSED in ${elapsedSec.toFixed(2)} s.`)
}

main()
