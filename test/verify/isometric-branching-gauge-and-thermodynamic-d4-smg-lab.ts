// =================================================================================================
// VERIFIER: ISOMETRIC {3, 3, 3, 4, 3} HYPERBOLIC GAUGE TRANSFER, THERMODYNAMIC D_4 Spin(7) SMG
// WITH DYNAMICAL SU(2)_L GAUGE LINKS, AND GENERIC U(1)_Y PFAFFIAN PHASE DISPERSION
// =================================================================================================
//
// Zero external dependencies. Strict TypeScript (--strict --noUncheckedIndexedAccess).
// Strictly deterministic: zero ambient random generator calls, zero wall-clock seeds, zero silent clamps.
//
// Usage:
//   npx tsx --no-warnings=ExperimentalWarning --tsconfig tsconfig.json test/verify/isometric-branching-gauge-and-thermodynamic-d4-smg-lab.ts
// =================================================================================================

import {
  ISOMETRIC_WARP_FACTOR_W,
  runIsometricBranchingAndThermodynamicD4SmgLab,
} from '../../code/physics/isometric-branching-gauge-and-thermodynamic-d4-smg-lab'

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

function collectNonFinitePaths(
  value: unknown,
  location: string,
  allowedInfinityKeys: ReadonlySet<string>,
  outPaths: string[],
): void {
  if (typeof value === 'number') {
    const key = location.slice(location.lastIndexOf('.') + 1)
    if (allowedInfinityKeys.has(key) && value === Infinity) return
    if (!Number.isFinite(value)) {
      outPaths.push(`${location}=${String(value)}`)
    }
    return
  }
  if (Array.isArray(value)) {
    for (let index = 0; index < value.length; index += 1) {
      collectNonFinitePaths(value[index], `${location}[${index}]`, allowedInfinityKeys, outPaths)
    }
    return
  }
  if (value !== null && typeof value === 'object') {
    for (const [key, entry] of Object.entries(value)) {
      collectNonFinitePaths(entry, `${location}.${key}`, allowedInfinityKeys, outPaths)
    }
  }
}

function formatFixed(value: number, digits = 4): string {
  if (!Number.isFinite(value)) return value > 0 ? 'Inf' : '-Inf'
  return value.toFixed(digits)
}

function formatScientific(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return value > 0 ? 'Inf' : '-Inf'
  return value.toExponential(digits)
}

function main(): void {
  const startWall = performance.now()
  const result = runIsometricBranchingAndThermodynamicD4SmgLab()
  const elapsedSeconds = (performance.now() - startWall) / 1000

  const { disclosure, partA, partB, partC } = result

  console.log(
    '========================================================================================================',
  )
  console.log(
    'ISOMETRIC {3, 3, 3, 4, 3} GAUGE TRANSFER, THERMODYNAMIC D_4 Spin(7) SMG & U(1)_Y PFAFFIAN PHASE LAB',
  )
  console.log(
    '========================================================================================================',
  )
  console.log(`Total wall runtime: ${formatFixed(elapsedSeconds, 3)} s (budget < 25.0 s)`)

  // -----------------------------------------------------------------------------------------------
  // PARAMETER & REGULATOR DISCLOSURE
  // -----------------------------------------------------------------------------------------------
  console.log('\n--- PARAMETER & REGULATOR DISCLOSURE ---')
  console.log(
    `Fitted empirical parameters: k_continuous = ${disclosure.fittedContinuousParameterCount}, k_discrete = ${disclosure.fittedDiscreteChoiceCount} (zero empirical curve fitting)`,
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
  // PART A OUTPUT
  // -----------------------------------------------------------------------------------------------
  console.log(
    '\n--- PART A1: ISOMETRIC PURE RADIAL TREE (FREE LEAVES, beta_rad(y) = beta_UV * w^y) VS INPUT b^y ANSATZ ---',
  )
  console.log(
    `beta_UV = ${formatFixed(partA.betaUv, 2)} | w = phi^-2 = ${formatFixed(ISOMETRIC_WARP_FACTOR_W, 12)} | L_5 = ${partA.slabDepthL5} | quad64v96 = ${formatScientific(partA.quadratureConvergenceError64Vs96, 2)} | zeroBetaHorizRedErr = ${formatScientific(partA.zeroBetaHorizReductionError, 2)}`,
  )
  console.log(
    `Critical horosphere thresholds: beta_horiz,c(z_h = 4) = ${formatFixed(partA.criticalHorosphereBetaZ4, 6)} | beta_horiz,c(D_4, z_h = 24) = ${formatFixed(partA.criticalHorosphereBetaD4Z24, 6)}`,
  )
  console.log(
    ' b | nodes | gaugeInv  | beta_rad(5) | (1-u_5)_Bess | (1-u_5)_Ex | (1-u_5)_MC +/- SE   | |Ex-MC| |  Z   | W_Ex(6)   | W_MC(6)   | (1-u_5)_priorAnsatz',
  )
  for (const row of partA.pureRadialFreeLeafRows) {
    console.log(
      `${String(row.branchingFactor).padStart(2)} | ${String(row.treeNodeCount).padStart(5)} | ${formatScientific(row.localGaugeInvarianceError, 2).padStart(9)} | ${formatFixed(row.irStep5BetaRad, 6).padStart(11)} | ${formatFixed(row.irStep5BesselDisorder, 6).padStart(12)} | ${formatFixed(row.irStep5ExactDisorder, 6).padStart(10)} | ${formatFixed(row.irStep5MonteCarloDisorder, 5)} +/- ${formatFixed(row.irStep5MonteCarloStandardError, 5)} | ${formatFixed(row.exactVsMonteCarloDiff, 5)} | ${formatFixed(row.zScore, 2).padStart(4)} | ${formatScientific(row.irLeafExactHolonomyW, 2).padStart(9)} | ${formatFixed(row.irLeafMonteCarloHolonomyW, 5).padStart(9)} | ${formatFixed(row.priorAnsatzIrStep5ExactDisorder, 6)}`,
    )
  }

  console.log(
    '\n--- PART A2: COUPLED ISOMETRIC RADIAL + HORIZONTAL HOROSPHERE BETHE-PEIERLS SWEEP (b = 3, L_5 = 6) ---',
  )
  for (const [title, rows] of [
    ['Horosphere z_h = 4 (explicit finite-complex cross-check target)', partA.horosphereSweepZ4],
    ['Full 4D D_4 horosphere z_h = 24', partA.horosphereSweepD4Z24],
  ] as const) {
    console.log(`[${title}]`)
    console.log(
      'beta_h | lambda_1 |  xi_horiz | resid     | W_IR(6) | u_horiz(6) | u_rad(5) | 1-u_rad(5) | Regime',
    )
    for (const row of rows) {
      console.log(
        `${formatFixed(row.betaHoriz, 2).padStart(6)} | ${formatFixed(row.horizontalStabilityLambda1, 4).padStart(8)} | ${formatFixed(row.horizontalCorrelationLength, 4).padStart(9)} | ${formatScientific(row.fixedPointResidual, 1).padStart(9)} | ${formatFixed(row.irShellExactHolonomyW, 5).padStart(7)} | ${formatFixed(row.irShellExactHorizontalPlaquetteU, 6).padStart(10)} | ${formatFixed(row.irStep5ExactRadialPlaquetteU, 6).padStart(8)} | ${formatFixed(row.irStep5ExactRadialDisorder, 6).padStart(10)} | ${row.phaseRegime}`,
      )
    }
  }

  console.log(
    '\n--- PART A3: DUAL-METHOD CROSS-CHECK (BETHE-PEIERLS VS FINITE-HOROSPHERE SU(2) HEAT-BATH MC, b = 3, z_h = 4) ---',
  )
  console.log(
    'beta_h | gaugeInv  | W_BP(6) | |m|_MC(6) +/- SE   | u_h_BP  | u_h_MC +/- SE     | |dh|    | (1-u_5)_BP | (1-u_5)_MC +/- SE   | |dr|    |  Z_r',
  )
  for (const row of partA.horosphereMonteCarloCrossCheckZ4) {
    console.log(
      `${formatFixed(row.betaHoriz, 2).padStart(6)} | ${formatScientific(row.localGaugeInvarianceError, 2).padStart(9)} | ${formatFixed(row.bethePeierlsHolonomyW, 5).padStart(7)} | ${formatFixed(row.monteCarloAbsHolonomyM, 4)} +/- ${formatFixed(row.monteCarloAbsHolonomyStandardError, 4)} | ${formatFixed(row.bethePeierlsHorizPlaquetteU, 5).padStart(7)} | ${formatFixed(row.monteCarloHorizPlaquetteU, 4)} +/- ${formatFixed(row.monteCarloHorizPlaquetteStandardError, 4)} | ${formatFixed(row.horizPlaquetteDiff, 5)} | ${formatFixed(row.bethePeierlsRadialDisorderIr5, 6).padStart(10)} | ${formatFixed(row.monteCarloRadialDisorderIr5, 5)} +/- ${formatFixed(row.monteCarloRadialDisorderStandardError, 5)} | ${formatFixed(row.radialDisorderDiff, 5)} | ${formatFixed(row.radialDisorderZScore, 2).padStart(4)}`,
    )
  }
  console.log(
    `Congruent unwarped isometric cell reference (beta_cell = ${formatFixed(partA.congruentUnwarpedCellReference.betaCell, 2)}, D_4 z_h = 24): W_IR(6) = ${formatFixed(partA.congruentUnwarpedCellReference.irShellExactHolonomyW, 5)}, u_horiz(6) = ${formatFixed(partA.congruentUnwarpedCellReference.irShellExactHorizontalPlaquetteU, 5)}, 1-u_rad(5) = ${formatFixed(partA.congruentUnwarpedCellReference.irStep5ExactRadialDisorder, 5)}`,
  )
  console.log(
    `Unbranched b = 1 negative control (beta_horiz attempted = ${formatFixed(partA.unbranchedChainNegativeControl.betaHorizAttempted, 1)}): effective z_h = ${partA.unbranchedChainNegativeControl.effectiveHorosphereCoordination}, 1-u_rad(5) = ${formatFixed(partA.unbranchedChainNegativeControl.irStep5ExactRadialDisorder, 6)}, W_IR(6) = ${formatScientific(partA.unbranchedChainNegativeControl.irLeafExactHolonomyW, 2)}`,
  )

  // -----------------------------------------------------------------------------------------------
  // PART B OUTPUT
  // -----------------------------------------------------------------------------------------------
  console.log(
    '\n--- PART B1: PERIODIC 4D D_4 SUBLATTICE GEOMETRY & Spin(7) ALGEBRA AUDIT (y_Yuk = 1.0, beta_T = 2.0) ---',
  )
  console.log(
    `Cayley quartets = ${partB.cayleyQuartetCount} | single-site spectrum err = ${formatScientific(partB.singleSiteCayleySpectrumError, 2)} | S^3 quad 16v24 err = ${formatScientific(partB.quadratureConvergenceError16Vs24, 2)}`,
  )
  for (const geom of partB.latticeGeometryAudit) {
    console.log(
      `  ${geom.label.padEnd(40)} | N=${String(geom.siteCount).padStart(2)} | edges=${String(geom.simpleEdgeCount).padStart(3)} | z_simple=${String(geom.simpleCoordination).padStart(2)} | triangles=${String(geom.triangleCount).padStart(3)} | roots/site=${geom.rootMultiplicitySumPerSite} | minAF_eig=${formatFixed(geom.minimumAfModeEigenvalue, 1)}`,
    )
  }

  console.log(
    '\n--- PART B2: FINITE-SIZE SCALING OF chi_phi(N) AND chi_stag(N) ACROSS N = 8 -> 16 -> 32 ---',
  )
  console.log(
    'Regime                                            | chi_phi (N=8 / 16 / 32)             | a_phi | chi_stag (N=8 / 16 / 32)            | a_stg | m_mir(32) | dSMG(32) | Verdict',
  )
  for (const row of partB.finiteSizeScalingRows) {
    console.log(
      `${row.label.padEnd(49)} | ${formatFixed(row.volume8.chiPhi, 3).padStart(6)} / ${formatFixed(row.volume16.chiPhi, 3).padStart(6)} / ${formatFixed(row.volume32.chiPhi, 3).padStart(6)} (+/-${formatFixed(row.volume32.chiPhiStandardError, 3)}) | ${formatFixed(row.chiPhiScalingExponent8To32, 2).padStart(5)} | ${formatFixed(row.volume8.chiStag, 3).padStart(6)} / ${formatFixed(row.volume16.chiStag, 3).padStart(6)} / ${formatFixed(row.volume32.chiStag, 3).padStart(6)} (+/-${formatFixed(row.volume32.chiStagStandardError, 3)}) | ${formatFixed(row.chiStagScalingExponent8To32, 2).padStart(5)} | ${formatFixed(row.volume32.bondAveragedMirrorGapProxy, 2).padStart(9)} | ${formatFixed(row.volume32.bondAveragedDeltaSmgProxy, 2).padStart(8)} | ${row.thermodynamicPhaseVerdict}`,
    )
  }

  console.log(
    `\n--- PART B3: DYNAMICAL SU(2)_L GAUGE LINKS ON N = 16 D_4 / (2 D_4) (${partB.latticeGeometryAudit[1]!.simpleEdgeCount} LINKS, ${partB.latticeGeometryAudit[1]!.triangleCount} TRIANGLES) ---`,
  )
  console.log(
    `Exact local SU(2)_L gauge invariance errors: action = ${formatScientific(partB.dynamicalSu2LocalGaugeInvarianceError, 2)} | linkOverlap = ${formatScientific(partB.dynamicalSu2LinkOverlapGaugeInvarianceError, 2)} | plaquette = ${formatScientific(partB.dynamicalSu2PlaquetteGaugeInvarianceError, 2)}`,
  )
  console.log(
    'Regime                                         | b_gauge | P_tri +/- SE      | L_H +/- SE         | chi_L +/- SE     | m_mir  | dSMG   | accU | accP | exact(0)/Z',
  )
  for (const row of partB.dynamicalSu2GaugeRows) {
    const exactZeroText =
      row.exactZeroBetaGaugeLinkOverlap !== null && row.zeroBetaGaugeZScore !== null
        ? `${formatFixed(row.exactZeroBetaGaugeLinkOverlap, 4)} (Z=${formatFixed(row.zeroBetaGaugeZScore, 2)})`
        : 'n/a'
    console.log(
      `${row.regimeLabel.padEnd(46)} | ${formatFixed(row.betaGauge, 1).padStart(7)} | ${formatFixed(row.meanWilsonTrianglePlaquette, 4)} +/- ${formatFixed(row.meanWilsonTrianglePlaquetteStandardError, 4)} | ${formatFixed(row.gaugeInvariantLinkHiggsOverlap, 4).padStart(7)} +/- ${formatFixed(row.gaugeInvariantLinkHiggsOverlapStandardError, 4)} | ${formatFixed(row.gaugeInvariantLinkSusceptibility, 4).padStart(6)} +/- ${formatFixed(row.gaugeInvariantLinkSusceptibilityStandardError, 4)} | ${formatFixed(row.bondAveragedMirrorGapProxy, 2).padStart(6)} | ${formatFixed(row.bondAveragedDeltaSmgProxy, 2).padStart(6)} | ${formatFixed(row.gaugeLinkAcceptanceRate, 2)} | ${formatFixed(row.rotorAcceptanceRate, 2)} | ${exactZeroText}`,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // PART C OUTPUT
  // -----------------------------------------------------------------------------------------------
  console.log(
    '\n--- PART C1: U(1)_Y PFAFFIAN LINEAR ALGEBRA, GAUGE INVARIANCE & KRAMERS CONTROL AUDIT ---',
  )
  console.log(
    `Lattice: ${partC.latticeShape} | samples/slice = ${partC.samplesPerEnsemble}`,
  )
  console.log(
    `max |2 ln|Pf| - ln|det_LU|| = ${formatScientific(partC.maximumPfaffianSquaredVsLuLogError, 2)} | max phaseErr(Pf^2, LU) = ${formatScientific(partC.maximumPfaffianSquaredVsLuPhaseError, 2)} | max Parlett-Reid recon = ${formatScientific(partC.maximumParlettReidReconstructionResidual, 2)} | QR spot err = ${formatScientific(partC.qrDeterminantSpotCheckError, 2)}`,
  )
  console.log(
    `Local SU(2)xU(1) gauge inv = ${formatScientific(partC.localSu2U1GaugeInvarianceError, 2)} | doublet(I)-2*singlet = ${formatScientific(partC.doubletVsTwiceSingletAtIdentityError, 2)} | odd(-Y)+(+Y) = ${formatScientific(partC.chargeConjugationOddPhaseError, 2)}`,
  )
  console.log(
    `Coupled 2n=32 SU(2)_L doublet: local SU(2)_L gauge inv = ${formatScientific(partC.coupledDoubletLocalSu2GaugeInvarianceError, 2)} | odd(-Y)+(+Y) = ${formatScientific(partC.coupledDoubletChargeConjugationOddPhaseError, 2)} | SU(2)_L link sensitivity = ${formatScientific(partC.coupledDoubletSu2LinkSensitivity, 2)}`,
  )
  console.log(
    `Vector-like U_+ = U_- Kramers-exact control (2n=32 SU(2)_L doublet): max |sin arg Pf| = ${formatScientific(partC.vectorLikeKramersMaxImSinArg, 2)} | <cos theta> = ${formatFixed(partC.vectorLikeKramersMeanCosTheta, 12)} | Var(theta) = ${formatScientific(partC.vectorLikeKramersPhaseVariance, 2)}`,
  )

  for (const [title, rows] of [
    ['PART C2: PURE U(1)_Y ENSEMBLE (U_SU(2) = I_2; Coupled = 2n=16 singlet)', partC.pureU1Rows],
    ['PART C3: REALISTIC SU(2)_L x U(1)_Y ENSEMBLE (non-Abelian SU(2)_L + U(1)_Y; Coupled = 2n=32 SU(2)_L doublet)', partC.realisticSu2U1Rows],
  ] as const) {
    console.log(`\n--- ${title} ---`)
    console.log(
      'Coupling          | SM16 <cos>  | SM16 Var(th) | SM16 RMS   | CubicAnom <cos> | CubicAnom RMS | LinAnom <cos> | LinAnom RMS | Coupled <cos> | Coupled RMS',
    )
    for (const row of rows) {
      console.log(
        `${row.couplingLabel.padEnd(17)} | ${formatFixed(row.sm16MeanCosTheta, 6).padStart(11)} | ${formatScientific(row.sm16PhaseVariance, 2).padStart(12)} | ${formatScientific(row.sm16RmsPhase, 2).padStart(10)} | ${formatFixed(row.anomalousCubicOnlyMeanCosTheta, 6).padStart(15)} | ${formatScientific(row.anomalousCubicOnlyRmsPhase, 2).padStart(13)} | ${formatFixed(row.anomalousLinearCubicMeanCosTheta, 6).padStart(13)} | ${formatScientific(row.anomalousLinearCubicRmsPhase, 2).padStart(11)} | ${formatFixed(row.coupledMajoranaU1MeanCosTheta, 6).padStart(13)} | ${formatScientific(row.coupledMajoranaU1RmsPhase, 2).padStart(11)}`,
      )
    }
  }
  console.log(
    `Small-g_1 (0.03 -> 0.08) RMS phase scaling exponents: pure U(1) SM 16_L = ${formatFixed(partC.pureU1Sm16ScalingExponentSmallG1, 2)} (theory ~5) | cubic-only anomalous = ${formatFixed(partC.pureU1CubicAnomalousScalingExponentSmallG1, 2)} (theory ~3) | linear+cubic anomalous = ${formatFixed(partC.pureU1LinearAnomalousScalingExponentSmallG1, 2)} (theory ~1) | realistic SU(2)xU(1) SM 16_L = ${formatFixed(partC.realisticSu2U1Sm16ScalingExponentSmallG1, 2)} (theory ~3)`,
  )

  // -----------------------------------------------------------------------------------------------
  // SUBSTANTIVE FAIL-CLOSED ASSERTIONS (1 aggregate finiteness check + substantive math/control checks)
  // -----------------------------------------------------------------------------------------------

  // 1. Single aggregate finiteness check over the entire lab result
  const nonFinitePaths: string[] = []
  collectNonFinitePaths(
    result,
    'result',
    new Set(['horizontalCorrelationLength', 'betaGauge']),
    nonFinitePaths,
  )
  assertCondition(
    nonFinitePaths.length === 0,
    `All reported lab outputs finite (found ${nonFinitePaths.length}: ${nonFinitePaths.slice(0, 5).join(', ')})`,
  )

  // 2. Runtime and zero-fit disclosure assertions
  assertCondition(
    elapsedSeconds < 25.0,
    `Total runtime ${elapsedSeconds.toFixed(3)}s stays inside 25.0s budget`,
  )
  assertCondition(
    disclosure.fittedContinuousParameterCount === 0 && disclosure.fittedDiscreteChoiceCount === 0,
    'Zero empirically fitted continuous or discrete parameters',
  )

  // 3. Part A calibration, convergence, and negative-control assertions
  assertCondition(
    partA.quadratureConvergenceError64Vs96 < 1e-11,
    `Part A SU(2) quadrature convergence N_q=64 vs 96 (${partA.quadratureConvergenceError64Vs96}) < 1e-11`,
  )
  assertCondition(
    partA.zeroBetaHorizReductionError < 1e-13,
    `Part A beta_horiz=0 reduction to exact Bessel (${partA.zeroBetaHorizReductionError}) < 1e-13`,
  )
  assertCondition(
    partA.criticalHorosphereBetaZ4 > 3.05 &&
      partA.criticalHorosphereBetaZ4 < 3.12 &&
      partA.criticalHorosphereBetaD4Z24 > 0.84 &&
      partA.criticalHorosphereBetaD4Z24 < 0.88,
    `Part A exact critical horosphere thresholds in physical bounds (z_h=4: ${partA.criticalHorosphereBetaZ4}, z_h=24: ${partA.criticalHorosphereBetaD4Z24})`,
  )
  assertCondition(
    partA.pureRadialFreeLeafRows.every((row) => row.localGaugeInvarianceError < 1e-13),
    'Part A pure radial tree exact local SU(2) gauge invariance < 1e-13 across all b in {1..4}',
  )
  assertCondition(
    partA.pureRadialFreeLeafRows.every(
      (row) =>
        Math.abs(row.irStep5ExactDisorder - row.irStep5BesselDisorder) < 1e-13 &&
        row.irStep5ExactDisorder > 0.98 &&
        Math.abs(row.irLeafExactHolonomyW) < 1e-8,
    ),
    'Part A pure isometric radial tree with free leaves stays identically Haar-disordered independent of b (even for b = 3, 4 > phi^2)',
  )
  assertCondition(
    partA.pureRadialFreeLeafRows.every(
      (row) => row.exactVsMonteCarloDiff < 0.03 && row.zScore < 4.5,
    ),
    'Part A pure radial tree exact transfer matrix matches independent finite-tree SU(2) heat-bath MC across all b',
  )
  assertCondition(
    partA.pureRadialFreeLeafRows[3]!.priorAnsatzIrStep5ExactDisorder < 0.05 &&
      partA.pureRadialFreeLeafRows[3]!.irStep5ExactDisorder > 0.98,
    'Part A cleanly separates prior input b^y ansatz ordering (1-u_5 < 0.05 at b=4) from isometric free-leaf radial disorder (> 0.98)',
  )
  assertCondition(
    partA.horosphereSweepZ4.every((row) => row.fixedPointResidual < 1e-11) &&
      partA.horosphereSweepD4Z24.every((row) => row.fixedPointResidual < 1e-11),
    'Part A coupled radial-horosphere Bethe-Peierls fixed-point residuals < 1e-11 across both z_h = 4 and z_h = 24 sweeps',
  )

  const z4BelowCrit = partA.horosphereSweepZ4.find((row) => row.betaHoriz === 2.0)!
  const z4AboveCrit = partA.horosphereSweepZ4.find((row) => row.betaHoriz === 4.5)!
  const z24BelowCrit = partA.horosphereSweepD4Z24.find((row) => row.betaHoriz === 0.4)!
  const z24AboveCrit = partA.horosphereSweepD4Z24.find((row) => row.betaHoriz === 1.5)!
  assertCondition(
    z4BelowCrit.phaseRegime === 'DISORDERED_HOROSPHERE' &&
      z4BelowCrit.irShellExactHolonomyW < 1e-3 &&
      z4AboveCrit.phaseRegime === 'ORDERED_HOROSPHERE' &&
      z4AboveCrit.irShellExactHolonomyW > 0.65,
    'Part A z_h = 4 horosphere undergoes sharp Z_2 ordering transition across beta_horiz,c = 3.087603',
  )
  assertCondition(
    z24BelowCrit.phaseRegime === 'DISORDERED_HOROSPHERE' &&
      z24BelowCrit.irShellExactHolonomyW < 1e-3 &&
      z24AboveCrit.phaseRegime === 'ORDERED_HOROSPHERE' &&
      z24AboveCrit.irShellExactHolonomyW > 0.65,
    'Part A full 4D D_4 horosphere (z_h = 24) undergoes sharp Z_2 ordering transition across beta_horiz,c = 0.859335',
  )
  assertCondition(
    z24AboveCrit.irStep5ExactRadialDisorder > 0.95 &&
      partA.congruentUnwarpedCellReference.irStep5ExactRadialDisorder < 0.2,
    'Part A candidly distinguishes warped radial plaquettes (remaining > 0.95 disordered even on ordered horospheres) from congruent unwarped hyperbolic cells (< 0.20)',
  )
  assertCondition(
    partA.horosphereMonteCarloCrossCheckZ4.every(
      (row) => row.localGaugeInvarianceError < 1e-13 && row.radialDisorderDiff < 0.025,
    ),
    'Part A explicit finite-horosphere SU(2) heat-bath MC passes exact local gauge invariance (< 1e-13) and matches Bethe-Peierls radial disorder (< 0.025)',
  )
  const mcHorizZero = partA.horosphereMonteCarloCrossCheckZ4.find(
    (row) => row.betaHoriz === 0.0,
  )!
  const mcHorizDisordered = partA.horosphereMonteCarloCrossCheckZ4.find(
    (row) => row.betaHoriz === 1.5,
  )!
  const mcHorizNearCritical = partA.horosphereMonteCarloCrossCheckZ4.find(
    (row) => row.betaHoriz === 3.5,
  )!
  const mcHorizOrdered = partA.horosphereMonteCarloCrossCheckZ4.find(
    (row) => row.betaHoriz === 5.0,
  )!
  assertCondition(
    Math.abs(mcHorizZero.monteCarloHorizPlaquetteU) < 0.01 &&
      mcHorizZero.monteCarloAbsHolonomyM < 0.05,
    'Part A finite-horosphere MC at beta_horiz = 0.0 is ergodic across cold/hot starts (Haar horizontal links give |u_h_MC| < 0.01, |m|_MC < 0.05)',
  )
  assertCondition(
    mcHorizDisordered.monteCarloAbsHolonomyM < 0.08 &&
      mcHorizNearCritical.monteCarloAbsHolonomyM > 0.4 &&
      mcHorizNearCritical.monteCarloAbsHolonomyStandardError < 0.025 &&
      Math.abs(mcHorizNearCritical.bethePeierlsHolonomyW - mcHorizNearCritical.monteCarloAbsHolonomyM) <
        0.03 &&
      mcHorizNearCritical.horizPlaquetteDiff < 0.005 &&
      mcHorizOrdered.monteCarloAbsHolonomyM > 0.7 &&
      Math.abs(mcHorizOrdered.bethePeierlsHolonomyW - mcHorizOrdered.monteCarloAbsHolonomyM) <
        0.04 &&
      mcHorizOrdered.horizPlaquetteDiff < 0.02,
    'Part A finite-horosphere MC independently confirms the sharp IR horosphere ordering transition and matches Bethe-Peierls holonomy/plaquette at both near-critical (3.50) and ordered (5.00) couplings',
  )
  assertCondition(
    partA.unbranchedChainNegativeControl.effectiveHorosphereCoordination === 0 &&
      partA.unbranchedChainNegativeControl.irStep5ExactRadialDisorder > 0.98 &&
      Math.abs(partA.unbranchedChainNegativeControl.irLeafExactHolonomyW) < 1e-8,
    'Part A paired negative control: unbranched b = 1 chain cannot form sibling horosphere plaquettes and stays disordered',
  )

  // 4. Part B algebra, D_4 geometry, finite-size scaling, and dynamical SU(2)_L gauge assertions
  assertCondition(
    partB.cayleyQuartetCount === 14 && partB.singleSiteCayleySpectrumError < 1e-13,
    `Part B 14-quartet Spin(7) Cayley 4-form exact spectrum {-2(7x), 0(8x), +14(1x)} verified (err = ${partB.singleSiteCayleySpectrumError})`,
  )
  assertCondition(
    partB.quadratureConvergenceError16Vs24 < 1e-12,
    `Part B S^3 Gauss-Legendre quadrature convergence N_q=16 vs 24 (${partB.quadratureConvergenceError16Vs24}) < 1e-12`,
  )
  assertCondition(
    partB.latticeGeometryAudit.length === 3 &&
      partB.latticeGeometryAudit.every(
        (g) =>
          g.rootMultiplicitySumPerSite === 24 &&
          g.triangleCount >= 32 &&
          Math.abs(g.minimumAfModeEigenvalue + 8) < 1e-12,
      ),
    'Part B all three periodic 4D D_4 sublattices (N = 8, 16, 32) have exact 24 roots/site, triangles, and exact global-min AF eigenvalue -8',
  )

  const orderedHiggsFss = partB.finiteSizeScalingRows.find(
    (r) => r.betaRotor === 0.5 && r.fourFermionCoupling === 0.0,
  )!
  const smitSwiftFss = partB.finiteSizeScalingRows.find(
    (r) => r.betaRotor === 0.0 && r.fourFermionCoupling === 0.0,
  )!
  const unfrustSmg1 = partB.finiteSizeScalingRows.find(
    (r) => r.betaRotor === 0.0 && r.fourFermionCoupling === 1.0,
  )!
  const unfrustSmg3 = partB.finiteSizeScalingRows.find(
    (r) => r.betaRotor === 0.0 && r.fourFermionCoupling === 3.0,
  )!
  const frustSmgHalf = partB.finiteSizeScalingRows.find(
    (r) => r.betaRotor === -0.5 && r.fourFermionCoupling === 1.0,
  )!
  const frustSmgOne = partB.finiteSizeScalingRows.find(
    (r) => r.betaRotor === -1.0 && r.fourFermionCoupling === 2.0,
  )!
  const deepFrustSmg = partB.finiteSizeScalingRows.find(
    (r) => r.betaRotor === -2.0 && r.fourFermionCoupling === 3.0,
  )!
  const extremeAfProbe = partB.finiteSizeScalingRows.find(
    (r) => r.betaRotor === -4.0 && r.fourFermionCoupling === 2.0,
  )!

  assertCondition(
    orderedHiggsFss.volume32.chiPhi > 2.2 * orderedHiggsFss.volume8.chiPhi &&
      orderedHiggsFss.chiPhiScalingExponent8To32 > 0.55 &&
      orderedHiggsFss.thermodynamicPhaseVerdict === 'FERROMAGNETIC_ORDERED_HIGGS',
    'Part B positive FM control: ordered Higgs (beta=+0.5, g_4f=0) scales strongly across N = 8 -> 16 -> 32',
  )
  assertCondition(
    smitSwiftFss.volume32.chiPhi > 1.5 && smitSwiftFss.volume32.chiPhi > unfrustSmg1.volume32.chiPhi,
    'Part B negative control: Smit-Swift Yukawa control (beta=0, g_4f=0) maintains elevated chi_phi above SMG at N = 32',
  )
  assertCondition(
    unfrustSmg1.thermodynamicPhaseVerdict === 'PARAMAGNETIC_SMG_O1_BOUNDED' &&
      unfrustSmg3.thermodynamicPhaseVerdict === 'PARAMAGNETIC_SMG_O1_BOUNDED' &&
      unfrustSmg1.volume32.chiPhi < 1.15 &&
      unfrustSmg1.volume32.chiStag < 1.2 &&
      Math.abs(unfrustSmg3.chiPhiScalingExponent8To32) < 0.15 &&
      Math.abs(unfrustSmg3.chiStagScalingExponent8To32) < 0.15,
    'Part B unfrustrated SMG (beta=0, g_4f >= 1) stays O(1) paramagnetic in BOTH chi_phi(N) and chi_stag(N) across N = 8 -> 16 -> 32',
  )
  assertCondition(
    frustSmgHalf.thermodynamicPhaseVerdict === 'PARAMAGNETIC_SMG_O1_BOUNDED' &&
      frustSmgOne.thermodynamicPhaseVerdict === 'PARAMAGNETIC_SMG_O1_BOUNDED' &&
      frustSmgHalf.volume32.chiStag < 1.6 &&
      frustSmgOne.volume32.chiStag < 2.1 &&
      frustSmgHalf.chiStagScalingExponent8To32 < 0.2,
    'Part B frustrated SMG (beta = -0.5, -1.0; g_4f = 1, 2) keeps chi_stag(N) O(1) bounded without Neel divergence across N = 8 -> 16 -> 32',
  )
  assertCondition(
    deepFrustSmg.volume32.chiPhi < 0.35 &&
      extremeAfProbe.volume32.chiStag > frustSmgHalf.volume32.chiStag,
    'Part B strong negative beta_rotor suppresses chi_phi and raises chi_stag monotonically, mapping the AF/frustrated boundary cleanly',
  )
  assertCondition(
    partB.dynamicalSu2LocalGaugeInvarianceError < 1e-13 &&
      partB.dynamicalSu2LinkOverlapGaugeInvarianceError < 1e-14 &&
      partB.dynamicalSu2PlaquetteGaugeInvarianceError < 1e-14,
    'Part B dynamical SU(2)_L gauge action, link-Higgs overlap, and Wilson triangle plaquette are locally gauge invariant to < 1e-13',
  )
  const zeroGaugeChecks = partB.dynamicalSu2GaugeRows.filter((row) => row.betaGauge === 0.0)
  assertCondition(
    zeroGaugeChecks.length === 3 &&
      zeroGaugeChecks.every(
        (row) =>
          row.exactZeroBetaGaugeLinkOverlap !== null &&
          row.zeroBetaGaugeZScore !== null &&
          Math.abs(row.gaugeInvariantLinkHiggsOverlap - row.exactZeroBetaGaugeLinkOverlap) <
            0.025 &&
          row.zeroBetaGaugeZScore < 4.5,
      ),
    'Part B dual-method cross-check: dynamical SU(2)_L heat-bath MC at beta_gauge = 0 matches exact analytical single-link Gauss-Legendre integral',
  )
  const dynSmitSwiftB15 = partB.dynamicalSu2GaugeRows.find(
    (r) => r.fourFermionCoupling === 0.0 && r.betaGauge === 1.5,
  )!
  const dynSmgRowsFiniteGauge = partB.dynamicalSu2GaugeRows.filter(
    (r) => r.fourFermionCoupling >= 1.0 && Number.isFinite(r.betaGauge) && r.betaGauge > 0,
  )
  const dynSmgUnfrustB15 = partB.dynamicalSu2GaugeRows.find(
    (r) => r.fourFermionCoupling === 1.0 && r.betaRotor === 0.0 && r.betaGauge === 1.5,
  )!
  assertCondition(
    dynSmitSwiftB15.gaugeInvariantLinkHiggsOverlap > 0.035 &&
      dynSmitSwiftB15.gaugeInvariantLinkHiggsOverlap >
        5 * Math.abs(dynSmgUnfrustB15.gaugeInvariantLinkHiggsOverlap) &&
      dynSmgRowsFiniteGauge.length === 9 &&
      dynSmgRowsFiniteGauge.every((r) => r.smgSurvivesDynamicalGauge),
    'Part B paramagnetic SMG window survives dynamical SU(2)_L gauge fluctuations across beta_gauge in {0.5, 1.5, 3.0} while g_4f=0 remains Higgs-aligned (> 5x SMG overlap)',
  )
  const dynPlaq05 = partB.dynamicalSu2GaugeRows.find(
    (r) => r.fourFermionCoupling === 1.0 && r.betaRotor === -0.5 && r.betaGauge === 0.5,
  )!
  const dynPlaq30 = partB.dynamicalSu2GaugeRows.find(
    (r) => r.fourFermionCoupling === 1.0 && r.betaRotor === -0.5 && r.betaGauge === 3.0,
  )!
  assertCondition(
    dynPlaq05.meanWilsonTrianglePlaquette < 0.25 && dynPlaq30.meanWilsonTrianglePlaquette > 0.65,
    'Part B dynamical SU(2)_L gauge links genuinely span strong (P_tri < 0.25) to weak (P_tri > 0.65) coupling regimes',
  )

  // 5. Part C Pfaffian accuracy, gauge invariance, Kramers control, and anomaly-cancellation assertions
  assertCondition(
    partC.maximumPfaffianSquaredVsLuLogError < 1e-12 &&
      partC.maximumPfaffianSquaredVsLuPhaseError < 1e-12 &&
      partC.maximumParlettReidReconstructionResidual < 1e-12 &&
      partC.qrDeterminantSpotCheckError < 1e-12,
    'Part C every Parlett-Reid Pfaffian matches complex LU and QR determinants (|Pf|^2 = |det|) and LTL^T reconstruction to < 1e-12',
  )
  assertCondition(
    partC.localSu2U1GaugeInvarianceError < 1e-13 &&
      partC.doubletVsTwiceSingletAtIdentityError < 1e-13 &&
      partC.chargeConjugationOddPhaseError < 1e-13,
    'Part C 4D Weyl-Wilson Pfaffian satisfies exact local SU(2)xU(1) gauge invariance, doublet(I)=2*singlet, and oddness theta(-Y)=-theta(+Y) to < 1e-13',
  )
  assertCondition(
    partC.coupledDoubletLocalSu2GaugeInvarianceError < 1e-13 &&
      partC.coupledDoubletChargeConjugationOddPhaseError < 1e-13 &&
      partC.coupledDoubletSu2LinkSensitivity > 1e-3,
    'Part C coupled 2n=32 SU(2)_L doublet Majorana-Weyl operator genuinely couples SU(2)_L links (> 1e-3 sensitivity) with exact local SU(2)_L gauge invariance and Kramers oddness (< 1e-13)',
  )
  assertCondition(
    partC.vectorLikeKramersMaxImSinArg < 1e-13 &&
      Math.abs(partC.vectorLikeKramersMeanCosTheta - 1) < 1e-13 &&
      partC.vectorLikeKramersPhaseVariance < 1e-26,
    'Part C vector-like U_+ = U_- Kramers-exact control on 2n=32 SU(2)_L doublet backgrounds gives Im Pf = 0, arg Pf = 0, <cos theta> = 1 to < 1e-13',
  )

  const pureSmall = partC.pureU1Rows[0]! // g_1 = 0.03
  const pureMid = partC.pureU1Rows[2]! // g_1 = 0.16
  const pureHaar = partC.pureU1Rows[partC.pureU1Rows.length - 1]!
  const realSmall = partC.realisticSu2U1Rows[0]! // g_1 = 0.03
  const realHaar = partC.realisticSu2U1Rows[partC.realisticSu2U1Rows.length - 1]!

  assertCondition(
    pureSmall.sm16RmsPhase < 0.05 * pureSmall.anomalousCubicOnlyRmsPhase &&
      pureSmall.anomalousCubicOnlyRmsPhase < 0.15 * pureSmall.anomalousLinearCubicRmsPhase,
    'Part C pure smooth U(1): anomaly-free SM 16_L strongly suppresses RMS phase below cubic-only anomalous, which suppresses below linear+cubic anomalous',
  )
  assertCondition(
    partC.pureU1Sm16ScalingExponentSmallG1 > 4.6 &&
      partC.pureU1Sm16ScalingExponentSmallG1 < 5.4 &&
      partC.pureU1CubicAnomalousScalingExponentSmallG1 > 2.7 &&
      partC.pureU1CubicAnomalousScalingExponentSmallG1 < 3.3 &&
      partC.pureU1LinearAnomalousScalingExponentSmallG1 > 0.85 &&
      partC.pureU1LinearAnomalousScalingExponentSmallG1 < 1.15,
    'Part C pure smooth U(1) exact power-law anomaly-cancellation hierarchy verified: O(g_1^5) SM 16_L vs O(g_1^3) cubic-only vs O(g_1^1) linear+cubic',
  )
  assertCondition(
    partC.realisticSu2U1Sm16ScalingExponentSmallG1 > 2.6 &&
      partC.realisticSu2U1Sm16ScalingExponentSmallG1 < 3.4 &&
      realSmall.sm16RmsPhase < 0.15 * realSmall.anomalousLinearCubicRmsPhase,
    'Part C realistic SU(2)_L x U(1)_Y: SM 16_L cancels O(g_1) cleanly while leaving genuine O(g_1^3) non-topological doublet-vs-singlet lattice dispersion',
  )
  assertCondition(
    pureHaar.sm16MeanCosTheta < 0.85 &&
      realHaar.sm16MeanCosTheta < 0.85 &&
      pureMid.coupledMajoranaU1RmsPhase > 1e-3 &&
      realSmall.sm16RmsPhase > 10 * pureSmall.sm16RmsPhase,
    'Part C candidly exposes the remaining generic U(1)_Y Pfaffian phase obstruction on rough Haar U(1) links (<cos theta> < 0.85) and realistic SU(2)xU(1) backgrounds (> 10x pure U(1) at small g_1)',
  )

  console.log('\n========================================================================================================')
  console.log(
    `VERIFICATION SUMMARY: ${passedAssertionCount} PASSED, ${failedAssertionCount} FAILED (elapsed ${formatFixed(elapsedSeconds, 3)} s)`,
  )
  console.log('========================================================================================================')

  if (failedAssertionCount > 0) {
    process.exitCode = 1
  }
}

main()
