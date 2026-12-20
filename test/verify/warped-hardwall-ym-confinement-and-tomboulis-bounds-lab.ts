// =================================================================================================
// VERIFIER: WARPED HARD-WALL {3, 3, 3, 4, 3} YANG-MILLS CONFINEMENT BRIDGE AND TOMBOULIS
// REFLECTION-POSITIVE BLOCK-SPIN UPPER/LOWER DECIMATION BOUNDS
// =================================================================================================
//
// Standalone, 100% deterministic (zero Math.random, zero PRNGs), strict TypeScript clean,
// fast (< 15 s runtime budget), fail-closed across every mathematical and physical gate.
//
// Usage:
//   npx tsx --tsconfig tsconfig.json test/verify/warped-hardwall-ym-confinement-and-tomboulis-bounds-lab.ts
// =================================================================================================

import {
  ADS5_CELL_STEP_D,
  CERTIFIED_D4_SU3_OS_BETA_RADIUS,
  EXACT_BESSEL_ZEROS,
  GOLDEN_RATIO_PHI,
  MORNINGSTAR_PEARDON_BENCHMARKS,
  PURE_YM_SU3_TRUE_RG_SLOPE_PER_SHELL_D4,
  PURE_YM_SU3_TRUE_RG_SLOPE_PER_SHELL_Z4,
  PURE_YM_SU3_TWO_LOOP_C1_D4,
  PURE_YM_SU3_TWO_LOOP_C1_Z4,
  WARP_CONTRACTION_W,
  runWarpedHardWallYmAndTomboulisBoundsLab,
} from '../../code/physics/warped-hardwall-ym-confinement-and-tomboulis-bounds-lab'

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
    assertCondition(Number.isFinite(value), `Non-finite numeric value at ${location}: ${String(value)}`)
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

function formatLog10Compact(value: number): string {
  if (Math.abs(value) >= 1e4) return value.toExponential(2)
  return value.toFixed(1)
}

function main(): void {
  const startTotal = performance.now()
  const result = runWarpedHardWallYmAndTomboulisBoundsLab()
  const elapsedSeconds = (performance.now() - startTotal) / 1000

  const { part1, part2 } = result

  console.log('====================================================================================================')
  console.log('WARPED HARD-WALL {3, 3, 3, 4, 3} YM CONFINEMENT BRIDGE & TOMBOULIS DECIMATION BOUNDS LAB')
  console.log('====================================================================================================')
  console.log(`Total wall runtime: ${formatFixed(elapsedSeconds, 3)} s (budget < 15.0 s)`)

  // -----------------------------------------------------------------------------------------------
  // PART 1 OUTPUT
  // -----------------------------------------------------------------------------------------------
  const osAudit = part1.irBraneOsterwalderSeilerAudit
  console.log('\n--- PART 1A: {3, 3, 3, 4, 3} WARP GEOMETRY & GEOMETRY-SEPARATED IR BRANE AUDIT ---')
  console.log(
    `phi = ${formatFixed(GOLDEN_RATIO_PHI, 12)} | w = phi^-2 = ${formatFixed(WARP_CONTRACTION_W, 12)} | d_cell = arccosh(3/2) = ${formatFixed(ADS5_CELL_STEP_D, 12)} | cosh(d_cell) = ${formatFixed(Math.cosh(ADS5_CELL_STEP_D), 12)}`,
  )
  console.log(
    `IR Brane SU(3) D_4: beta_D4 = ${formatFixed(osAudit.betaD4, 4)} | c_0(D_4) = ${formatFixed(osAudit.normalizationC0D4, 6)} | u_3(D_4) = ${formatFixed(osAudit.fundamentalRatioU3D4, 6)} | per-triangle -ln u_3 = ${formatFixed(osAudit.d4SinglePlaquetteLogGap, 4)} | 6-triangle prism -6 ln u_3 = ${formatFixed(osAudit.d4SixTrianglePrismTubeGap, 4)}`,
  )
  console.log(
    `IR Brane SU(3) Z^4 (tree-matched): beta_Z4 = ${formatFixed(osAudit.betaMatchedZ4, 4)} | c_0(Z^4) = ${formatFixed(osAudit.normalizationC0MatchedZ4, 6)} | u_3(Z^4) = ${formatFixed(osAudit.fundamentalRatioU3MatchedZ4, 6)} | 4-plaquette Z^4 tube -4 ln u_3 = ${formatFixed(osAudit.z4FourPlaquetteTubeGap, 4)}`,
  )
  console.log(
    `Cited multi-link D_4 radius: beta_OS(D_4) = ${formatFixed(osAudit.certifiedOsterwalderSeilerRadiusD4, 4)} (c_OS = ${formatFixed(osAudit.osterwalderSeilerConstantD4, 4)}) | Delta_OS >= -ln(c_OS beta_D4) = ${formatFixed(osAudit.osterwalderSeilerGapLowerBoundD4, 4)} | elementary Bakry-Emery D_4 radius = ${formatFixed(osAudit.elementaryBakryEmeryRadiusD4, 4)} (beta_D4 lies above BE and below cited beta_OS)`,
  )
  console.log(
    `Holder-Fubini exact L^q activity: ||w - 1||_L8(beta_D4=0.50) = ${formatFixed(osAudit.holderFubiniL8ActivityD4, 5)} (exceeds naive 1-step KP 1/(22e) = ${formatFixed(osAudit.naiveD4SingleStepKoteckyPreissThreshold, 5)}) | ||w - 1||_L6(beta_Z4=1.00) = ${formatFixed(osAudit.holderFubiniL6ActivityMatchedZ4, 5)}`,
  )

  console.log('\n--- PART 1B-i: TRUE UNRESCALED PURE SU(3) TWO-LOOP ASYMPTOTIC-FREEDOM FLOW (DUAL Z^4 / D_4) ---')
  console.log(
    `Consistent Z^4 constants: c_1^(Z^4) = ${formatFixed(PURE_YM_SU3_TWO_LOOP_C1_Z4, 6)} | gamma_RG^true(Z^4) = ${formatFixed(PURE_YM_SU3_TRUE_RG_SLOPE_PER_SHELL_Z4, 6)} / shell | beta_IR^(Z^4) = ${formatFixed(part1.betaIrConfZ4, 4)}`,
  )
  console.log(
    `Consistent D_4 constants: c_1^(D_4) = ${formatFixed(PURE_YM_SU3_TWO_LOOP_C1_D4, 6)} | gamma_RG^true(D_4) = ${formatFixed(PURE_YM_SU3_TRUE_RG_SLOPE_PER_SHELL_D4, 6)} / shell | beta_IR^(D_4) = ${formatFixed(part1.betaIrConfD4, 4)}`,
  )
  console.log('Natural UV coupling flowing to beta_IR under exact unrescaled pure SU(3) two-loop running:')
  console.log(
    'y_IR | beta_UV(Z^4) | beta_UV(D_4) | alpha_s(UV) | 0++*z_IR | 2++*z_IR | 2++/0++ | 0++*/0++ | 1--/0++ | 0++/M_UV  | 0++[GeV] | Z4/D4 specErr',
  )
  for (const row of part1.unrescaledPureYmDepthAnchors) {
    console.log(
      `${String(row.depthIr).padStart(4)} | ${formatFixed(row.requiredBetaUvZ4, 4).padStart(12)} | ${formatFixed(row.requiredBetaUvD4, 4).padStart(12)} | ${formatFixed(row.alphaSUv, 5).padStart(11)} | ${formatFixed(row.rgScalar0ppMassZir, 4).padStart(8)} | ${formatFixed(row.rgTensor2ppMassZir, 4).padStart(8)} | ${formatFixed(row.ratioTensorOverScalar, 4).padStart(7)} | ${formatFixed(row.ratioExcitedScalarOverScalar, 4).padStart(8)} | ${formatFixed(row.ratioOdderonOverScalar, 4).padStart(7)} | ${formatScientific(row.rgScalar0ppOverUv, 2).padStart(9)} | ${formatFixed(row.rgScalar0ppGevAtPlanck, 3).padStart(8)} | ${formatScientific(row.z4VsD4SpectrumInvarianceError, 2).padStart(13)}`,
    )
  }
  console.log('Bare lattice UV anchors under exact unrescaled pure SU(3) two-loop running to beta_IR:')
  console.log('beta_UV(Z^4) | beta_UV(D_4) | alpha_s(UV) | y_SC^true(Z^4) | y_SC^true(D_4) | Z4/D4 diff | w^{y_SC}')
  for (const row of part1.unrescaledBareUvReachRows) {
    console.log(
      `${formatFixed(row.betaUvZ4, 2).padStart(12)} | ${formatFixed(row.betaUvD4, 2).padStart(12)} | ${formatFixed(row.alphaSUv, 5).padStart(11)} | ${formatFixed(row.unrescaledStrongCouplingDepthZ4, 4).padStart(14)} | ${formatFixed(row.unrescaledStrongCouplingDepthD4, 4).padStart(14)} | ${formatScientific(row.depthConsistencyError, 2).padStart(10)} | ${formatScientific(row.unrescaledWarpScaleRatio, 2).padStart(8)}`,
    )
  }

  console.log('\n--- PART 1B-ii: TWO-LOOP-SHAPED BOUNDARY-VALUE INTERPOLATION (RESCALED SLOPE) VS BARE WARPING CONTROL ---')
  console.log(
    'bUV(Z4) | bUV(D4) | y_IR | gEff(Z4) | gEff(D4) | gEff/gTrue | maxInvErr  | Z4-2*D4   | bareB_D4(IR) | haarSh | bareDis(D4) | irDis(D4)',
  )
  for (const audit of part1.couplingProfileAudits) {
    console.log(
      `${formatFixed(audit.betaUvZ4, 2).padStart(7)} | ${formatFixed(audit.betaUvD4, 2).padStart(7)} | ${String(audit.depthIr).padStart(4)} | ${formatFixed(audit.effectiveSlopePerShellZ4, 4).padStart(8)} | ${formatFixed(audit.effectiveSlopePerShellD4, 4).padStart(8)} | ${formatFixed(audit.slopeRescalingRatioOverTruePureYm, 4).padStart(10)} | ${formatScientific(audit.maximumTwoLoopInversionErrorZ4, 2).padStart(10)} | ${formatScientific(audit.maximumZ4VsD4ConsistencyError, 2).padStart(9)} | ${formatScientific(audit.bareWarpedIrBetaD4, 2).padStart(12)} | ${String(audit.bareHaarBreakdownShellD4).padStart(6)} | ${formatFixed(audit.bareIrPlaquetteDisorderD4, 6).padStart(11)} | ${formatFixed(audit.irBranePlaquetteDisorderD4, 6).padStart(9)}`,
    )
  }

  const bessel = part1.continuumBesselValidation
  console.log('\n--- PART 1C: CONTINUUM BESSEL ZERO VALIDATION (y_IR = 12, 24 SUBDIVISIONS/SHELL) ---')
  console.log(
    `j_{2,1}: computed=${formatFixed(bessel.scalarDirichletFirstZir, 5)} exact=${formatFixed(EXACT_BESSEL_ZEROS.j2First, 5)} relErr=${formatScientific(bessel.relativeErrorJ2First, 2)}`,
  )
  console.log(
    `j_{2,2}: computed=${formatFixed(bessel.scalarDirichletSecondZir, 5)} exact=${formatFixed(EXACT_BESSEL_ZEROS.j2Second, 5)} relErr=${formatScientific(bessel.relativeErrorJ2Second, 2)}`,
  )
  console.log(
    `j_{1,1}: computed=${formatFixed(bessel.scalarNeumannFirstZir, 5)} exact=${formatFixed(EXACT_BESSEL_ZEROS.j1First, 5)} relErr=${formatScientific(bessel.relativeErrorJ1First, 2)}`,
  )
  console.log(
    `j_{4,1}: computed=${formatFixed(bessel.odderonDirichletFirstZir, 5)} exact=${formatFixed(EXACT_BESSEL_ZEROS.j4First, 5)} relErr=${formatScientific(bessel.relativeErrorJ4First, 2)}`,
  )

  for (const [label, table] of [
    ['PART 1D: DISCRETE {3,3,3,4,3} SHELL LADDER (1 NODE / SHELL, BVP beta_UV^(Z^4)=8.88 -> 1.00)', part1.discreteShellDepthTable],
    ['PART 1E: REFINED CONTINUUM-MATCHED WARPED LADDER (12 SUBDIV / SHELL, BVP beta_UV^(Z^4)=8.88 -> 1.00)', part1.refinedContinuumDepthTable],
  ] as const) {
    console.log(`\n--- ${label} ---`)
    console.log(
      'y_IR |   w^{y_IR}   | 0++(RG) | 0++*(RG) | 2++(RG) | 1--(RG) | 2++/0++ | 0++*/0++ | 1--/0++ | BFB | g_Neu | gD(AdS) | CG_an | gD(RG) | g_Rob | 0++/M_UV  | 0++[GeV]  | maxRes',
    )
    for (const row of table) {
      console.log(
        `${String(row.depthIr).padStart(4)} | ${formatScientific(row.warpFactorIr, 2).padStart(12)} | ${formatFixed(row.rgScalar0ppMassZir, 4).padStart(7)} | ${formatFixed(row.rgScalar0ppExcitedMassZir, 4).padStart(8)} | ${formatFixed(row.rgTensor2ppMassZir, 4).padStart(7)} | ${formatFixed(row.rgOdderon1mmMassZir, 4).padStart(7)} | ${formatFixed(row.ratioTensorOverScalarRg, 4).padStart(7)} | ${formatFixed(row.ratioExcitedScalarOverScalarRg, 4).padStart(8)} | ${formatFixed(row.ratioOdderonOverScalarRg, 4).padStart(7)} | ${formatFixed(row.ratioTensorOverScalarBoschiFilhoBraga, 3).padStart(5)} | ${formatFixed(row.gluonNeumannMassZir, 3).padStart(5)} | ${formatFixed(row.gluonDirichletPureAdsMassZir, 3).padStart(7)} | ${formatFixed(row.gluonDirichletCsakiGrojeanFormulaZir, 3).padStart(5)} | ${formatFixed(row.gluonDirichletIrMassZir, 3).padStart(6)} | ${formatFixed(row.gluonRobinOsIrMassZir, 3).padStart(5)} | ${formatScientific(row.rgScalar0ppOverUv, 2).padStart(9)} | ${formatScientific(row.rgScalar0ppGevAtPlanck, 2).padStart(9)} | ${formatScientific(row.maximumEigenResidual, 1).padStart(6)}`,
      )
    }
  }

  console.log('\n--- PART 1F: DEPTH y_IR = 45 PROFILE SENSITIVITY (RESCALED BVP VS EXACT UNRESCALED PURE SU(3)) ---')
  console.log(`Exponential UV-to-IR log-slope relative error vs -2 ln(phi): ${formatScientific(part1.exponentialScalingLogSlopeError, 2)}`)
  for (const row of part1.uvCouplingStabilityAtDepth45) {
    const tag = row.isTrueUnrescaledPureYm ? 'UNRESCALED' : 'BVP-RESCALED'
    console.log(
      `[${tag.padEnd(12)}] bUV(Z4)=${formatFixed(row.betaUvZ4, 2).padStart(5)} bUV(D4)=${formatFixed(row.betaUvD4, 2).padStart(5)} | gEff/gTrue=${formatFixed(row.slopeRescalingRatioOverTruePureYm, 4)} | 0++*zIR=${formatFixed(row.rgScalar0ppMassZir, 4)} | 2++*zIR=${formatFixed(row.rgTensor2ppMassZir, 4)} | 2++/0++=${formatFixed(row.ratioTensorOverScalar, 4)} | 0++*/0++=${formatFixed(row.ratioExcitedScalarOverScalar, 4)} | 1--/0++=${formatFixed(row.ratioOdderonOverScalar, 4)} | 0++/M_UV=${formatScientific(row.rgScalar0ppOverUv, 3)} | m0++=${formatFixed(row.rgScalar0ppGevAtPlanck, 3)} GeV`,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // PART 2 OUTPUT
  // -----------------------------------------------------------------------------------------------
  const pw = part2.peterWeylVerification
  console.log('\n--- PART 2A: EXACT PETER-WEYL ORTHOGONALITY, U(1) LOG-GROUP CROSS-CHECK & MK SCALING ---')
  console.log(
    `U(1) (${pw.u1FullIrrepCount} irreps): orthoErr = ${formatScientific(pw.u1OrthogonalityError, 2)} | SU(2) (${pw.su2FullIrrepCount} irreps): orthoErr = ${formatScientific(pw.su2OrthogonalityError, 2)} | SU(3) (${pw.su3FullIrrepCount} irreps): orthoErr = ${formatScientific(pw.su3OrthogonalityError, 2)} | SU(2) Bessel err = ${formatScientific(pw.su2BesselAnalyticCrossCheckError, 2)}`,
  )
  console.log(
    `U(1) direct log-group convolution cross-check: max unsaturated relErr (beta=2..6) = ${formatScientific(part2.u1LogGroupCrossCheck.maximumUnsaturatedRelativeError, 2)} | beta=14 M=128 vs M=160 relErr = ${formatScientific(part2.u1LogGroupCrossCheck.beta14Grid128Vs160RelativeError, 2)}`,
  )
  console.log(
    `U(1) 4D Coulomb critical couplings: Kadanoff beta_c = ${formatFixed(part2.u1CriticalCouplingBracket.kadanoffLowerBetaC, 5)} | Symmetrized Tomboulis beta_c = ${formatFixed(part2.u1CriticalCouplingBracket.symmetrizedBetaC, 5)} | Migdal beta_c = ${formatFixed(part2.u1CriticalCouplingBracket.migdalUpperBetaC, 5)}`,
  )
  console.log(
    `5D Q_3^(192) SU(2) (zeta_5D = 8) deconfining bracket: beta_c^(5D) in [${formatFixed(part2.fiveDQ3Comparison.su2FiveDCriticalBetaBracket[0], 4)}, ${formatFixed(part2.fiveDQ3Comparison.su2FiveDCriticalBetaBracket[1], 4)}]`,
  )
  console.log(
    `SU(2) Kadanoff order (move then decimate, exact upper bound on Z) at beta = 6.0 (32 steps): u_0 = ${formatFixed(part2.su2KadanoffWeakCouplingFlowCheck.initialFundamentalRatioU, 5)} -> u_32 = ${formatScientific(part2.su2KadanoffWeakCouplingFlowCheck.finalFundamentalRatioU, 2)}`,
  )
  const wcs = part2.weakCouplingScalingAudit
  console.log(
    `MK weak-coupling scaling vs true 4D pure-YM 1-loop AF: SU(2) decades(3->14)=${formatFixed(wcs.su2DecadesBeta3To14, 2)} (2->14: ${formatFixed(wcs.su2DecadesBeta2To14, 2)}), MK slope=${formatFixed(wcs.su2MkExponentialSlopeBeta3To14, 3)} vs true 1-loop=${formatFixed(wcs.su2TrueOneLoopAfSlope, 3)} (ratio=${formatFixed(wcs.su2MkOverTrueOneLoopRatio, 3)}x) | SU(3) decades(6->14)=${formatFixed(wcs.su3DecadesBeta6To14, 2)}, MK slope=${formatFixed(wcs.su3MkExponentialSlopeBeta6To14, 3)} vs true 1-loop=${formatFixed(wcs.su3TrueOneLoopAfSlope, 3)} (ratio=${formatFixed(wcs.su3MkOverTrueOneLoopRatio, 3)}x)`,
  )

  for (const [label, flows] of [
    ['PART 2B: U(1) 4D DECIMATION FLOW (NEGATIVE CONTROL, k = 30 STEPS, EXACT LOG-GROUP COULOMB F_vortex)', part2.u1Flows],
    ['PART 2C: SU(2) 4D DECIMATION FLOW (j <= 24, k = 30 STEPS)', part2.su2Flows],
    ['PART 2D: SU(3) 4D DECIMATION FLOW (p + q <= 10, k = 30 STEPS)', part2.su3Flows],
  ] as const) {
    console.log(`\n--- ${label} ---`)
    console.log(
      '  beta |   u_0   |  u_final  | Z_tw/Z_un | F_vortex  | log10(Fv) | altSumSat | sigma_dec | f_free   | k_SC | minCharU  | Phase',
    )
    for (const flow of flows) {
      const ratioStr =
        flow.finalVortexPartitionRatio > 0 && flow.finalVortexPartitionRatio < 1e-5
          ? formatScientific(flow.finalVortexPartitionRatio, 2).padStart(9)
          : formatFixed(flow.finalVortexPartitionRatio, 6).padStart(9)
      const satStr = flow.vortexAlternatingSumSaturated ? 'YES(>36)' : 'no'
      console.log(
        `${formatFixed(flow.beta, 2).padStart(6)} | ${formatFixed(flow.initialFundamentalRatioU, 5).padStart(7)} | ${formatScientific(flow.finalFundamentalRatioU, 2).padStart(9)} | ${ratioStr} | ${formatScientific(flow.finalVortexFreeEnergy, 2).padStart(9)} | ${formatLog10Compact(flow.finalLog10VortexFreeEnergy).padStart(9)} | ${satStr.padStart(9)} | ${formatScientific(flow.finalStringTension, 2).padStart(9)} | ${formatFixed(flow.freeEnergyDensityPerPlaquette, 4).padStart(8)} | ${String(flow.crossoverStrongCouplingStep).padStart(4)} | ${formatScientific(flow.minimumCharacterRatioAcrossSteps, 1).padStart(9)} | ${flow.confiningPhase ? 'CONFINING' : 'COULOMB'}`,
      )
    }
  }

  console.log('\n--- PART 2E: TOMBOULIS p-INTERPOLATION UPPER/LOWER FREE-ENERGY BOUND SPREAD (beta in [2.0, 6.0]) ---')
  console.log(
    'Group | beta | f_low(MK) | f_low(3P) | f_low*   | f_up(3P) | f_up(p=inf) | f_up*    | spread   | relSpread | sigma_dec | spread/sigma',
  )
  for (const row of part2.pInterpolationCrossoverBounds) {
    console.log(
      `${row.groupName.toUpperCase().padEnd(5)} | ${formatFixed(row.beta, 1).padStart(4)} | ${formatFixed(row.lowerBoundMigdalKadanoffFreeEnergy, 4).padStart(9)} | ${formatFixed(row.lowerBoundThreePairChessboard, 4).padStart(9)} | ${formatFixed(row.sharpestLowerBoundFreeEnergy, 4).padStart(8)} | ${formatFixed(row.upperBoundThreePairJensen, 4).padStart(8)} | ${formatFixed(row.upperBoundZeroBondMovingDecimation, 4).padStart(11)} | ${formatFixed(row.sharpestUpperBoundFreeEnergy, 4).padStart(8)} | ${formatFixed(row.exactFreeEnergySpread, 4).padStart(8)} | ${formatFixed(row.relativeSpreadFraction, 4).padStart(9)} | ${formatScientific(row.decimationStringTensionMigdal, 2).padStart(9)} | ${formatScientific(row.spreadToStringTensionRatio, 2).padStart(12)}`,
    )
  }

  console.log('\n--- PART 2F: TOMBOULIS p-SWEEP AT CROSSOVER beta = 4.0 (d_eff(p) = 2 + log_2(1 + 3 / p)) ---')
  console.log('Group |   p  | zeta(p) | d_eff(p) | f_dec(p) | f_Jensen_up(p) | sigma_dec(p)')
  for (const row of part2.pInterpolationCrossoverBounds) {
    if (row.beta !== 4.0) continue
    for (const sweep of row.pSweepValues) {
      console.log(
        `${row.groupName.toUpperCase().padEnd(5)} | ${formatFixed(sweep.parameterP, 2).padStart(4)} | ${formatFixed(sweep.effectiveZeta, 4).padStart(7)} | ${formatFixed(sweep.effectiveDimension, 4).padStart(8)} | ${formatFixed(sweep.decimatedFreeEnergy, 4).padStart(8)} | ${formatFixed(sweep.jensenUpperBoundFreeEnergy, 4).padStart(14)} | ${formatScientific(sweep.finalStringTension, 2).padStart(12)}`,
      )
    }
  }

  // -----------------------------------------------------------------------------------------------
  // FAIL-CLOSED ASSERTIONS
  // -----------------------------------------------------------------------------------------------
  assertAllFiniteRecursive(result, 'result')

  // Geometry checks
  assertCondition(
    Math.abs(Math.cosh(ADS5_CELL_STEP_D) - 1.5) < 1e-14,
    'cosh(d_cell) must equal 3/2 to < 1e-14',
  )
  assertCondition(
    Math.abs(WARP_CONTRACTION_W - 1 / (GOLDEN_RATIO_PHI * GOLDEN_RATIO_PHI)) < 1e-15,
    'w must equal phi^{-2} to < 1e-15',
  )

  // Part 1: Geometry-separated Osterwalder-Seiler strong-coupling check at IR brane
  assertCondition(
    osAudit.betaD4 >= 0.4 &&
      osAudit.betaD4 <= 1.2 &&
      osAudit.betaMatchedZ4 >= 0.4 &&
      osAudit.betaMatchedZ4 <= 1.2 &&
      Math.abs(osAudit.betaMatchedZ4 - 2 * osAudit.betaD4) < 1e-15,
    'IR confinement coupling must sit inside [0.4, 1.2] in both D_4 and matched Z^4 units with beta_Z4 = 2 beta_D4',
  )
  assertCondition(
    osAudit.insideOsterwalderSeilerRegime &&
      osAudit.betaD4 > osAudit.elementaryBakryEmeryRadiusD4 &&
      osAudit.betaD4 < CERTIFIED_D4_SU3_OS_BETA_RADIUS &&
      osAudit.osterwalderSeilerGapLowerBoundD4 > 0.2 &&
      osAudit.z4FourPlaquetteTubeGap > 11 &&
      osAudit.d4SixTrianglePrismTubeGap > 21 &&
      osAudit.d4SinglePlaquetteLogGap > 3.5 &&
      osAudit.holderFubiniL8ActivityD4 > osAudit.naiveD4SingleStepKoteckyPreissThreshold,
    'IR brane must satisfy geometry-separated Z^4 (>11) and D_4 6-triangle (>21) tube bounds and disclose L^8 > naive 1-step KP',
  )

  // Part 1: True unrescaled pure SU(3) two-loop flow consistency (Z^4 vs D_4)
  for (const anchor of part1.unrescaledPureYmDepthAnchors) {
    assertCondition(
      anchor.z4VsD4NormalizationError < 1e-12 &&
        anchor.z4VsD4SpectrumInvarianceError < 1e-12 &&
        anchor.requiredBetaUvZ4 > 35 &&
        anchor.requiredBetaUvZ4 < 42 &&
        anchor.alphaSUv > 0.01 &&
        anchor.alphaSUv < 0.02 &&
        anchor.gluonNeumannMassZir < 1e-12 &&
        anchor.gluonDirichletIrMassZir > 0.03 &&
        anchor.gluonRobinOsIrMassZir > 0.004,
      `Unrescaled pure SU(3) flow at y_IR=${anchor.depthIr} must preserve exact Z^4/D_4 invariance and hit physical UV coupling`,
    )
  }
  for (const reach of part1.unrescaledBareUvReachRows) {
    assertCondition(
      reach.depthConsistencyError < 1e-12 &&
        reach.unrescaledStrongCouplingDepthZ4 > 4 &&
        reach.unrescaledStrongCouplingDepthZ4 < 15,
      `Bare lattice UV coupling beta_UV^(Z^4)=${reach.betaUvZ4} must reach beta_IR in short depth ~5-13 shells under unrescaled 2-loop running`,
    )
  }

  // Part 1: Two-loop-shaped BVP interpolation vs bare un-terminated warping negative control
  for (const audit of part1.couplingProfileAudits) {
    assertCondition(
      audit.flowStrictlySmoothAndMonotone &&
        audit.maximumTwoLoopInversionErrorZ4 < 1e-12 &&
        audit.maximumZ4VsD4ConsistencyError < 1e-12,
      `Two-loop BVP interpolation must be smooth, monotone, and Z^4/D_4 consistent for beta_UV(Z^4)=${audit.betaUvZ4}, y_IR=${audit.depthIr}`,
    )
    assertCondition(
      Math.abs(audit.minimumInterpolatedBetaD4 - part1.betaIrConfD4) < 1e-10 &&
        Math.abs(audit.minimumInterpolatedBetaZ4 - part1.betaIrConfZ4) < 1e-10,
      'Two-loop BVP interpolation must terminate precisely at beta_IR in both Z^4 and D_4 units',
    )
    if (audit.depthIr >= 12) {
      assertCondition(
        audit.bareHaarBreakdownShellD4 > 0 &&
          audit.bareHaarBreakdownShellD4 <= 6 &&
          audit.bareIrPlaquetteDisorderD4 > 0.999,
        `Bare un-terminated warping negative control must suffer Haar breakdown by y_IR=${audit.depthIr}`,
      )
    }
  }

  // Part 1: Continuum Bessel zero calibration
  assertCondition(
    bessel.relativeErrorJ2First < 5e-3 &&
      bessel.relativeErrorJ2Second < 5e-3 &&
      bessel.relativeErrorJ1First < 5e-3 &&
      bessel.relativeErrorJ4First < 5e-3,
    'Refined hard-wall Sturm-Liouville solver must reproduce continuum Bessel zeros j_{1,1}, j_{2,1}, j_{2,2}, j_{4,1} to < 0.5%',
  )

  // Part 1: Discrete & refined depth tables + Neumann negative control vs Dirichlet/Robin hard wall
  for (const table of [part1.discreteShellDepthTable, part1.refinedContinuumDepthTable]) {
    for (const row of table) {
      assertCondition(
        row.gluonNeumannMassZir < 1e-12,
        `Negative control (ii): Neumann-Neumann spin-1 gluon must have exact zero mode at y_IR=${row.depthIr}, got ${row.gluonNeumannMassZir}`,
      )
      assertCondition(
        row.gluonDirichletIrMassZir > 0.05 && row.gluonRobinOsIrMassZir > 0.005,
        `Dirichlet and Osterwalder-Seiler Robin IR wall must produce strictly positive spin-1 gap at y_IR=${row.depthIr}, got Dir=${row.gluonDirichletIrMassZir}, Rob=${row.gluonRobinOsIrMassZir}`,
      )
      assertCondition(
        row.rgScalar0ppMassZir > 1.0 &&
          row.rgTensor2ppMassZir > row.rgScalar0ppMassZir &&
          row.rgOdderon1mmMassZir > row.rgScalar0ppMassZir,
        `RG-matched hard-wall glueball tower must have strict gap and m_{2++}, m_{1--} > m_{0++} at y_IR=${row.depthIr}`,
      )
      assertCondition(
        row.maximumEigenResidual < 1e-10,
        `Sturm-Liouville eigenvector residual must be < 1e-10 at y_IR=${row.depthIr}, got ${row.maximumEigenResidual}`,
      )
    }
  }

  // Part 1: Exponential scale generation reaching Lambda_QCD / M_Pl ~ 10^{-19} at y_IR = 45..46
  const refinedDepth45 = part1.refinedContinuumDepthTable.find((row) => row.depthIr === 45)!
  const refinedDepth46 = part1.refinedContinuumDepthTable.find((row) => row.depthIr === 46)!
  assertCondition(
    part1.exponentialScalingLogSlopeError < 5e-3,
    `Exponential scale slope must match -2 ln(phi) to < 0.5%, got ${part1.exponentialScalingLogSlopeError}`,
  )
  assertCondition(
    refinedDepth45.rgScalar0ppOverUv > 1e-19 &&
      refinedDepth45.rgScalar0ppOverUv < 2e-18 &&
      refinedDepth46.rgScalar0ppOverUv > 5e-20 &&
      refinedDepth46.rgScalar0ppOverUv < 8e-19,
    `Hard-wall 0++ gap over M_UV must reach ~10^-19 at y_IR = 45..46, got y=45:${refinedDepth45.rgScalar0ppOverUv}, y=46:${refinedDepth46.rgScalar0ppOverUv}`,
  )
  assertCondition(
    refinedDepth45.ratioExcitedScalarOverScalarPureAds >=
      MORNINGSTAR_PEARDON_BENCHMARKS.excitedScalarOverScalarMinimum &&
      refinedDepth45.ratioExcitedScalarOverScalarPureAds <=
        MORNINGSTAR_PEARDON_BENCHMARKS.excitedScalarOverScalarMaximum,
    'Pure AdS Dirichlet 0++*/0++ ratio must lie inside Morningstar-Peardon [1.54, 1.66]',
  )

  // Part 2: Peter-Weyl orthogonality and Bessel verification
  assertCondition(
    pw.u1OrthogonalityError < 1e-13 &&
      pw.su2OrthogonalityError < 1e-13 &&
      pw.su3OrthogonalityError < 1e-13 &&
      pw.su2BesselAnalyticCrossCheckError < 1e-13,
    'Peter-Weyl orthogonality for U(1), SU(2), SU(3) and SU(2) Bessel ratios must hold to < 1e-13',
  )

  // Part 2: Crisp U(1) Coulomb transition vs SU(2)/SU(3) all-beta confinement dichotomy
  assertCondition(
    part2.u1CriticalCouplingBracket.kadanoffLowerBetaC < 1.01 &&
      part2.u1CriticalCouplingBracket.migdalUpperBetaC > 1.01 &&
      part2.u1CriticalCouplingBracket.symmetrizedBetaC > 0.9 &&
      part2.u1CriticalCouplingBracket.symmetrizedBetaC < 1.5,
    `U(1) 4D decimation critical couplings must bracket exact 1.01 (Kadanoff < 1.01 < Migdal) with symmetrized beta_c near 1.0-1.3, got K=${part2.u1CriticalCouplingBracket.kadanoffLowerBetaC}, S=${part2.u1CriticalCouplingBracket.symmetrizedBetaC}, M=${part2.u1CriticalCouplingBracket.migdalUpperBetaC}`,
  )
  assertCondition(
    part2.fiveDQ3Comparison.u1FourDDeconfinesAboveBetaC &&
      part2.fiveDQ3Comparison.su2FourDAllBetaConfining &&
      part2.fiveDQ3Comparison.su3FourDAllBetaConfining,
    'Must verify crisp U(1) deconfinement above beta_c vs SU(2)/SU(3) all-beta confinement across (0, 14]',
  )
  assertCondition(
    part2.su2KadanoffWeakCouplingFlowCheck.strictlyDecreasingTowardStrongCoupling,
    'Kadanoff order (move then decimate) must also drive SU(2) weak coupling into confinement',
  )
  assertCondition(
    part2.fiveDQ3Comparison.su2FiveDCriticalBetaBracket[0] > 0.8 &&
      part2.fiveDQ3Comparison.su2FiveDCriticalBetaBracket[1] < 3.5,
    '5D Q_3^(192) bond-moving (zeta = 8) must exhibit a finite SU(2) bulk deconfining transition',
  )

  for (const flow of [...part2.su2Flows, ...part2.su3Flows]) {
    assertCondition(
      flow.finalStringTension > 0 &&
        flow.finalVortexPartitionRatio > 0.99 &&
        flow.finalVortexFreeEnergy < 1e-4 &&
        flow.minimumCharacterRatioAcrossSteps >= -1e-13,
      `Non-Abelian ${flow.groupName} at beta=${flow.beta} must preserve character positivity and confine with sigma > 0 and Z_twist/Z_untwist -> 1`,
    )
  }

  // Part 2: Tomboulis p-interpolation upper vs lower free-energy bounds across crossover [2.0, 6.0]
  for (const row of part2.pInterpolationCrossoverBounds) {
    assertCondition(
      row.sharpestLowerBoundFreeEnergy < row.sharpestUpperBoundFreeEnergy &&
        row.exactFreeEnergySpread > 0 &&
        row.decimationStringTensionMigdal > 0,
      `Tomboulis upper/lower free-energy bounds must bracket strictly with positive spread at ${row.groupName} beta=${row.beta}`,
    )
    // Verify monotonic ordering of p-sweep effective dimensions < 4 for p > 1
    for (const sweepEntry of row.pSweepValues) {
      assertCondition(
        sweepEntry.effectiveZeta > 1 &&
          sweepEntry.effectiveZeta < 4 &&
          sweepEntry.effectiveDimension < 4 &&
          sweepEntry.jensenUpperBoundFreeEnergy >= row.sharpestLowerBoundFreeEnergy,
        `p-interpolation entry p=${sweepEntry.parameterP} must satisfy d_eff < 4 and valid Jensen upper bound`,
      )
    }
  }

  // Part 2: U(1) exact log-group cross-check (zero 700 clamp!) & MK weak-coupling scaling ratio
  // Note: at beta = 6.0, Z_twist/Z_untwist = 1.54e-12 so IEEE-754 alternating-sum rounding is ~4e-6;
  // at beta = 14.0, M = 128 vs M = 160 log-group convergence holds to ~5e-15.
  assertCondition(
    part2.u1LogGroupCrossCheck.maximumUnsaturatedRelativeError < 1e-5 &&
      part2.u1LogGroupCrossCheck.beta14Grid128Vs160RelativeError < 1e-12,
    `U(1) direct log-group convolution must match non-saturated character series (<1e-5) and converge in M (<1e-12) (err=${part2.u1LogGroupCrossCheck.maximumUnsaturatedRelativeError}, M-err=${part2.u1LogGroupCrossCheck.beta14Grid128Vs160RelativeError})`,
  )
  for (const row of part1.refinedContinuumDepthTable) {
    if (row.depthIr >= 38) {
      const relativeCgError =
        Math.abs(row.gluonDirichletPureAdsMassZir - row.gluonDirichletCsakiGrojeanFormulaZir) /
        row.gluonDirichletCsakiGrojeanFormulaZir
      assertCondition(
        relativeCgError < 0.03 && row.gluonDirichletIrMassZir < row.gluonDirichletPureAdsMassZir,
        `Pure-AdS_5 g_Dir must match Csaki-Grojean sqrt(2/(y_IR d_cell)) within 3% at y_IR=${row.depthIr}, while RG-weighted g_Dir is suppressed`,
      )
    }
  }
  for (const flow of part2.u1Flows) {
    if (!flow.confiningPhase) {
      assertCondition(
        flow.vortexFreeEnergySource === 'exact_log_group_convolution' &&
          flow.finalVortexFreeEnergy > 5 &&
          flow.finalVortexFreeEnergy < 100,
        `U(1) Coulomb flow at beta=${flow.beta} must report exact non-clamped log-group F_vortex, got ${flow.finalVortexFreeEnergy}`,
      )
    }
  }
  assertCondition(
    wcs.su2DecadesBeta3To14 > 12.5 &&
      wcs.su2DecadesBeta3To14 < 13.5 &&
      wcs.su3DecadesBeta6To14 > 3.9 &&
      wcs.su3DecadesBeta6To14 < 4.4 &&
      wcs.su2MkOverTrueOneLoopRatio > 0.45 &&
      wcs.su2MkOverTrueOneLoopRatio < 0.56 &&
      wcs.su3MkOverTrueOneLoopRatio > 0.45 &&
      wcs.su3MkOverTrueOneLoopRatio < 0.56,
    'MK weak-coupling exponential scaling must match classic ~0.5x 1-loop distortion and exact decade counts',
  )

  // Runtime budget gate
  assertCondition(
    elapsedSeconds < 15.0,
    `Runtime exceeded 15 s budget: ${elapsedSeconds.toFixed(3)} s`,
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
