// =================================================================================================
// EXECUTABLE LABORATORY RUNNER: 5D BKLS FLUID-GRAVITY, ADS_5 BUSEMANN CONFORMAL COMPLETION,
// AND FRACTAL pi = 1 + i D_4 WAVELET / BOUNDARY TRACE BRIDGE
// =================================================================================================
//
// Run directly with zero external dependencies:
//   node --experimental-strip-types test/experiment/five-d-bkls-fluid-gravity-and-busemann-conformal-bridge-lab.ts
// =================================================================================================

import { runFiveDBklsFluidGravityAndBusemannConformalBridgeLab } from '../../code/physics/five-d-bkls-fluid-gravity-and-busemann-conformal-bridge-lab.ts'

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

function main(): void {
  const startedMs = performance.now()
  const report = runFiveDBklsFluidGravityAndBusemannConformalBridgeLab()
  const elapsedSec = (performance.now() - startedMs) / 1000

  const t1 = report.test1BusemannAndCochain
  const ads = t1.continuousAdS5Busemann
  const t2 = report.test2BklsFluidGravity
  const t3 = report.test3FractalWaveletAndBoundaryTrace
  const fw = t3.fractalD4Wavelet
  const sn = t3.scaleNeutralComparison

  console.log('=================================================================================================')
  console.log('5D BKLS FLUID-GRAVITY, ADS_5 BUSEMANN CONFORMAL COMPLETION, AND FRACTAL D_4 WAVELET BRIDGE LAB')
  console.log('=================================================================================================')
  console.log(`Elapsed: ${elapsedSec.toFixed(2)} s`)
  console.log('')

  // --- TEST 1 ---
  console.log('--- TEST 1A: CONTINUOUS 5D POINCARE ADS_5 BUSEMANN CONFORMAL COMPLETION (Xi = 1) ---')
  console.log(
    `Samples = ${ads.samples.length} (L in {1.0, 2.5}, z in [0.1, 5.0]) | maxChristErr = ${ads.maxChristoffelError.toExponential(2)} | maxAdSEinErr = ${ads.maxAdsEinsteinError.toExponential(2)}`,
  )
  console.log(
    `max|theta - 4/L| = ${ads.maxThetaError.toExponential(2)} | max|theta_bar| = ${ads.maxThetaBarError.toExponential(2)} | maxFlatCompletionErr = ${ads.maxFlatCompletionError.toExponential(2)} | max|Xi - 1| = ${ads.maxXiDeviationFromOne.toExponential(2)}`,
  )
  console.log(
    `Omega(0) = ${ads.omegaAtZ0}, dOmega/dz(z=0, L=1) = ${ads.dOmegaDzAtZ0ForL1} | 5D 4-form invariance err = ${ads.maxCurrent4FormInvarianceError.toExponential(2)} | conserved div err = ${ads.maxConservedCurrentDivError.toExponential(2)} | non-conserved scaling err = ${ads.maxNonConservedDivScalingError.toExponential(2)}`,
  )
  console.log('')

  console.log('--- TEST 1B: DISCRETE {3, 3, 3, 4, 3} 5D COCHAIN CONSERVATION (d_4 J = 0 => d_3 J_brane = -S_radial) ---')
  console.log(
    `${padRight('Trajectory', 38)} ${padLeft('Cells', 6)} ${padLeft('NormDrift', 10)} ${padLeft('MaxCont5D', 10)} ${padLeft('MaxBalBrn', 10)} ${padLeft('P(0)', 8)} ${padLeft('P(1)', 8)} ${padLeft('P(20)', 8)} ${padLeft('S_rad(0)', 9)} ${padLeft('SumS_rad', 9)}`,
  )
  for (const row of [
    t1.triadBoundChiralOrbifold,
    t1.triadRawDeltaChiralOrbifold,
    t1.triadBareGrover,
    t1.singleCellBareGrover,
  ]) {
    console.log(
      `${padRight(row.label, 38)} ${padLeft(String(row.totalCells), 6)} ${padLeft(row.maxGlobalNormDrift.toExponential(2), 10)} ${padLeft(row.maxPerCellContinuityResidual.toExponential(2), 10)} ${padLeft(row.maxBraneReservoirBalanceResidual.toExponential(2), 10)} ${padLeft(row.braneProbabilityStep0.toFixed(4), 8)} ${padLeft(row.braneProbabilityStep1.toFixed(4), 8)} ${padLeft(row.braneProbabilityStep20.toFixed(4), 8)} ${padLeft(row.radialFluxStep0.toFixed(4), 9)} ${padLeft(row.cumulativeRadialLeakageOver20Beats.toFixed(4), 9)}`,
    )
  }
  console.log(
    `Triad internal brane-to-brane flux cancellation err (Grover): ${t1.triadBareGrover.maxInternalBraneFluxCancellationError.toExponential(2)} | max|J_edge| raw-delta orbifold: ${t1.triadRawDeltaChiralOrbifold.maxAbsEdgeCurrentSeen.toExponential(2)}`,
  )
  console.log('')

  // --- TEST 2 ---
  console.log('--- TEST 2A: D4Q25 -> D3Q19 PROJECTION ISOTROPY VS CUBIC D3Q7 ---')
  console.log(
    `D3Q19 (from D4Q25 exact=${t2.d4ProjectionIsotropy.d4ProjectionExactMatch}): Q=${t2.d4ProjectionIsotropy.velocityCount}, cs^2=${t2.d4ProjectionIsotropy.soundSpeedSquared.toFixed(6)}, wErr=${t2.d4ProjectionIsotropy.weightSumError.toExponential(2)}, rank2Err=${t2.d4ProjectionIsotropy.rank2IsotropyError.toExponential(2)}, rank4MaxErr=${t2.d4ProjectionIsotropy.rank4IsotropyMaxError.toExponential(2)}, offDiagShear=${t2.d4ProjectionIsotropy.offDiagonalShearTensorSupported}`,
  )
  console.log(
    `D3Q7  (cubic Z^3 control):              Q=${t2.d3q7CubicIsotropy.velocityCount}, cs^2=${t2.d3q7CubicIsotropy.soundSpeedSquared.toFixed(6)}, wErr=${t2.d3q7CubicIsotropy.weightSumError.toExponential(2)}, rank2Err=${t2.d3q7CubicIsotropy.rank2IsotropyError.toExponential(2)}, rank4MaxErr=${t2.d3q7CubicIsotropy.rank4IsotropyMaxError.toExponential(2)}, rank4Frob=${t2.d3q7CubicIsotropy.rank4IsotropyFrobeniusError.toFixed(5)}, offDiagShear=${t2.d3q7CubicIsotropy.offDiagonalShearTensorSupported}`,
  )
  console.log('')

  console.log('--- TEST 2B: DIRECT 5D BKLS METRIC RICCI & EINSTEIN SCALING ON EXACT 3D BELTRAMI SOLUTION ---')
  console.log(
    `${padLeft('eps', 6)} ${padLeft('flatErr', 10)} ${padLeft('maxR_AB(15)', 12)} ${padLeft('|G_An_i|', 11)} ${padLeft('|G_An_t|', 11)} ${padLeft('|R_rt|', 11)} ${padLeft('|R_ri|', 11)} ${padLeft('|R_ti|', 11)} ${padLeft('Codazzi/BY', 11)}`,
  )
  for (const row of t2.analyticBklsScalingAudit) {
    console.log(
      `${padLeft(row.epsilon.toFixed(2), 6)} ${padLeft(row.maxInducedMetricFlatnessError.toExponential(2), 10)} ${padLeft(row.maxAll15RicciResidual.toExponential(2), 12)} ${padLeft(row.maxEinsteinNormalMomentumResidual.toExponential(2), 11)} ${padLeft(row.maxEinsteinNormalHamiltonianResidual.toExponential(2), 11)} ${padLeft(row.maxRicciRtResidual.toExponential(2), 11)} ${padLeft(row.maxRicciRiResidual.toExponential(2), 11)} ${padLeft(row.maxRicciTiResidual.toExponential(2), 11)} ${padLeft(row.brownYorkMomentumIdentityError.toExponential(2), 11)}`,
    )
  }
  console.log(
    `Ricci O(eps^p) scaling exponents: p(0.04->0.02) = ${t2.analyticRicciScalingExponentEps04To02.toFixed(3)}, p(0.02->0.01) = ${t2.analyticRicciScalingExponentEps02To01.toFixed(3)} | Forced source 2 r_c^{3/2} G_{Ai}n^A = +Theta v_i rel err = ${t2.analyticForcedConstraintIdentityError.toExponential(2)}`,
  )
  console.log('')

  console.log('--- TEST 2C: LIVE DISCRETE LATTICE GAS -> CONTINUOUS 5D BKLS VACUUM EINSTEIN CONSTRAINTS ---')
  console.log(
    `${padRight('Model', 34)} ${padLeft('L', 3)} ${padLeft('Ma', 5)} ${padLeft('Theta', 6)} ${padLeft('Beat', 4)} ${padLeft('div/grad', 10)} ${padLeft('NS/visc', 10)} ${padLeft('BY/visc', 10)} ${padLeft('5DGn/visc', 10)} ${padLeft('5DR_max', 10)} ${padLeft('NS/Thv', 8)}`,
  )
  const allLiveRows = [
    ...t2.liveD3Q19DiffusiveScalingReConst,
    ...t2.liveD3Q19ConvergenceMa004,
    ...t2.liveD3Q19ConvergenceMa002,
    ...t2.negativeControl1CubicD3Q7,
    ...t2.negativeControl2DampedChronoflux,
  ]
  for (const row of allLiveRows) {
    console.log(
      `${padRight(row.modelLabel, 34)} ${padLeft(String(row.boxSideL), 3)} ${padLeft(row.machNumber.toFixed(2), 5)} ${padLeft(row.dampingTheta.toFixed(3), 6)} ${padLeft(String(row.evaluationBeat), 4)} ${padLeft(row.divergenceRelativeToGradV.toExponential(2), 10)} ${padLeft(row.navierStokesRelativeToViscous.toExponential(2), 10)} ${padLeft(row.brownYorkRelativeToViscous.toExponential(2), 10)} ${padLeft(row.direct5DEinsteinNormalRelativeToViscous.toExponential(2), 10)} ${padLeft(row.direct5DRicciAll15MaxOnSamples.toExponential(2), 10)} ${padLeft(row.dampingTheta > 0 ? row.measuredToExpectedThetaRatio.toFixed(4) : '-', 8)}`,
    )
  }
  console.log('')

  // --- TEST 3 ---
  console.log('--- TEST 3A: FRACTAL pi = 1 + i D_4 ORTHOGONAL WAVELET & MULTI-SCALE COCHAIN INTERTWINING ---')
  console.log(
    `Torus L=4: fine=${fw.fineD4TorusSites} -> pi D_4=${fw.coarsePiD4Sites} (x${fw.cosetSize}) -> 2 D_4=${fw.superCoarse2D4Sites} | pi^2 D_4 = 2 D_4: ${fw.piSquaredEquals2D4Verified} | M_pi^T M_pi = 2 I err: ${fw.exactSimilitudeError}`,
  )
  console.log(
    `Idempotence err = ${fw.projectionIdempotenceError.toExponential(2)} | R_pi D_pi err = ${fw.projectionOrthogonalityError.toExponential(2)} | max Parseval defect err = ${fw.maxParsevalDefectError.toExponential(2)}`,
  )
  console.log(
    `Cochain intertwining (${fw.canonicalTwoStepPathsPerCoarseEdge} 2-step paths/edge): D_4->pi D_4 err = ${fw.maxCochainIntertwiningErrorScale1D4ToPiD4.toExponential(2)} | pi D_4->2 D_4 err = ${fw.maxCochainIntertwiningErrorScale2PiD4To2D4.toExponential(2)} | 2-step (1/2) err = ${fw.maxCochainIntertwiningErrorTwoStepD4To2D4.toExponential(2)}`,
  )
  for (const row of fw.stateBalanceAudit) {
    console.log(
      `  ${padRight(row.stateLabel, 28)} ||psi||^2=${row.normSquaredTotal.toFixed(4)} = coarse ${row.normSquaredCoarse.toFixed(4)} (${(100 * row.coarseEnergyFraction).toFixed(1)}%) + detail ${row.normSquaredDetail.toFixed(4)} | err=${row.parsevalDefectBalanceError.toExponential(2)} | walshErr=${row.walsh4ChannelSumError.toExponential(2)}`,
    )
  }
  console.log('')

  console.log('--- TEST 3B: SCALE-NEUTRAL V^{-1/2} <-> alpha_c = (1/2) ln b & BOUNDARY TRACE CONDITIONING R_d ---')
  console.log(
    `Fractal D_4 (b=${sn.fractalVolumeBranchingB}): V^{-1/2} = ${sn.fractalAmplitudeFactorVMinusHalf.toFixed(4)}, alpha_c = (1/2) ln 4 = ${sn.fractalAlphaCritHalfLnB.toFixed(4)}`,
  )
  console.log(
    `Hyperbolic {3,3,3,4,3} (b=${sn.hyperbolic5DShellBranchingB.toFixed(4)}): b^{-1/2} = ${sn.hyperbolic5DAmplitudeFactorBMinusHalf.toFixed(4)}, (1/2) ln b = ${sn.hyperbolic5DAlphaCritHalfLnB.toFixed(4)} | h_eff = ${sn.hyperbolic5DHypGrowthH.toFixed(4)}, (1/2) h_eff = ${sn.hyperbolic5DAlphaCritHalfH.toFixed(4)}`,
  )
  console.log('')
  console.log(
    `${padRight('Family', 25)} ${padLeft('D/R', 3)} ${padLeft('|B|', 5)} ${padLeft('|I|', 4)} ${padLeft('|dB|', 5)} ${padLeft('|dB|/|B|', 8)} ${padLeft('lam_min', 8)} ${padLeft('rank', 4)} ${padLeft('maxZeroEv', 10)} ${padLeft('sigMax', 7)} ${padLeft('sigMin+', 9)} ${padLeft('R_d(+)', 9)} ${padLeft('S1_R_d', 9)}`,
  )
  for (const row of t3.boundaryTraceBalls) {
    console.log(
      `${padRight(row.family, 25)} ${padLeft(String(row.depthOrRadius), 3)} ${padLeft(String(row.totalCells), 5)} ${padLeft(String(row.interiorCells), 4)} ${padLeft(String(row.boundaryCells), 5)} ${padLeft(row.boundaryToVolumeRatio.toFixed(4), 8)} ${padLeft(row.dirichletLaplacianMinEigenvalue.toFixed(4), 8)} ${padLeft(String(row.poissonFullRowRank), 4)} ${padLeft(row.maxZeroEigenvalueOfMMT.toExponential(1), 10)} ${padLeft(row.poissonSigmaMax.toFixed(4), 7)} ${padLeft(row.poissonSigmaMinPositive.toExponential(2), 9)} ${padLeft(row.poissonRecoverabilityRatioRPartial.toExponential(2), 9)} ${padLeft(row.deepShell1RecoverabilityRatio.toExponential(2), 9)}`,
    )
  }
  console.log('')

  // ===============================================================================================
  // FAIL-CLOSED INVARIANT ASSERTIONS
  // ===============================================================================================

  // Test 1A assertions (exact continuous 5D Poincare AdS_5 Busemann theorem verified numerically via 8th-order FD)
  assertExact(ads.maxChristoffelError < 1e-11, `AdS_5 Christoffel error ${ads.maxChristoffelError}`)
  assertExact(ads.maxAdsEinsteinError < 1e-10, `AdS_5 Einstein error ${ads.maxAdsEinsteinError}`)
  assertExact(ads.maxThetaError < 1e-12, `AdS_5 theta != 4/L: ${ads.maxThetaError}`)
  assertExact(ads.maxThetaBarError < 1e-11, `Conformal theta_bar != 0: ${ads.maxThetaBarError}`)
  assertExact(ads.maxFlatCompletionError < 1e-12, `Conformal flat metric error ${ads.maxFlatCompletionError}`)
  assertExact(ads.maxXiDeviationFromOne < 1e-14, `Conformal Xi != 1: ${ads.maxXiDeviationFromOne}`)
  assertExact(
    ads.maxCurrent4FormInvarianceError < 1e-14,
    `5D current 4-form invariance error ${ads.maxCurrent4FormInvarianceError}`,
  )
  assertExact(
    ads.maxConservedCurrentDivError < 1e-11,
    `5D conserved current divergence error ${ads.maxConservedCurrentDivError}`,
  )
  assertExact(
    ads.maxNonConservedDivScalingError < 1e-12,
    `5D non-conserved divergence scaling error ${ads.maxNonConservedDivScalingError}`,
  )

  // Test 1B assertions
  for (const row of [
    t1.triadBoundChiralOrbifold,
    t1.triadRawDeltaChiralOrbifold,
    t1.triadBareGrover,
    t1.singleCellBareGrover,
  ]) {
    assertExact(row.maxGlobalNormDrift < 1e-13, `${row.label} norm drift ${row.maxGlobalNormDrift}`)
    assertExact(
      row.maxPerCellContinuityResidual < 1e-14,
      `${row.label} 5D per-cell continuity residual ${row.maxPerCellContinuityResidual}`,
    )
    assertExact(
      row.maxBraneReservoirBalanceResidual < 1e-14,
      `${row.label} brane reservoir balance residual ${row.maxBraneReservoirBalanceResidual}`,
    )
  }
  assertExact(
    t1.triadBoundChiralOrbifold.braneProbabilityStep20 > 0.985,
    `Bound triad chiral mode retention ${t1.triadBoundChiralOrbifold.braneProbabilityStep20}`,
  )
  assertExact(
    Math.abs(t1.triadBoundChiralOrbifold.radialFluxStep0) < 1e-14,
    `Bound triad radial flux nonzero: ${t1.triadBoundChiralOrbifold.radialFluxStep0}`,
  )
  assertExact(
    t1.triadRawDeltaChiralOrbifold.averageBraneProbability1To20 > 0.96,
    `Raw delta triad chiral retention ${t1.triadRawDeltaChiralOrbifold.averageBraneProbability1To20}`,
  )
  assertExact(
    t1.triadRawDeltaChiralOrbifold.maxAbsEdgeCurrentSeen > 1e-4,
    `Raw delta orbifold must exercise non-trivial currents`,
  )
  assertExact(
    Math.abs(t1.singleCellBareGrover.radialFluxStep0 - 1.0) < 1e-14,
    `Single-cell bare Grover beat-1 leakage ${t1.singleCellBareGrover.radialFluxStep0}`,
  )
  assertExact(
    Math.abs(t1.triadBareGrover.radialFluxStep0 - 0.8) < 1e-14,
    `Triad bare Grover beat-1 leakage ${t1.triadBareGrover.radialFluxStep0}`,
  )

  // Test 2 assertions
  assertExact(t2.d4ProjectionIsotropy.d4ProjectionExactMatch, 'D4Q25 projection must match D3Q19 exactly')
  assertExact(
    t2.d4ProjectionIsotropy.rank4IsotropyMaxError < 1e-15,
    `D3Q19 rank-4 isotropy error ${t2.d4ProjectionIsotropy.rank4IsotropyMaxError}`,
  )
  assertExact(
    t2.d3q7CubicIsotropy.rank4IsotropyMaxError > 0.05 &&
      !t2.d3q7CubicIsotropy.offDiagonalShearTensorSupported,
    'Cubic D3Q7 must break rank-4 isotropy and lack off-diagonal shear',
  )
  assertExact(
    t2.analyticRicciScalingExponentEps04To02 > 3.7 && t2.analyticRicciScalingExponentEps02To01 > 3.7,
    `Analytic 5D BKLS Ricci must vanish through O(eps^3) and scale as O(eps^4): got ${t2.analyticRicciScalingExponentEps04To02}, ${t2.analyticRicciScalingExponentEps02To01}`,
  )
  assertExact(
    t2.analyticForcedConstraintIdentityError < 1e-3,
    `Analytic forced 5D Gauss-Codazzi identity error ${t2.analyticForcedConstraintIdentityError}`,
  )

  // Live D3Q19 convergence under exact BKLS diffusive scaling (Re = const: L=12/Ma=0.04 -> L=16/Ma=0.03 -> L=24/Ma=0.02)
  const diffSeq = t2.liveD3Q19DiffusiveScalingReConst
  assertExact(
    diffSeq[2]!.navierStokesRelativeToViscous < diffSeq[1]!.navierStokesRelativeToViscous &&
      diffSeq[1]!.navierStokesRelativeToViscous < diffSeq[0]!.navierStokesRelativeToViscous,
    'D3Q19 diffusive-scaling NS residual must decrease monotonically across L = 12 -> 16 -> 24',
  )
  assertExact(
    diffSeq[2]!.direct5DEinsteinNormalRelativeToViscous <
      diffSeq[1]!.direct5DEinsteinNormalRelativeToViscous &&
      diffSeq[1]!.direct5DEinsteinNormalRelativeToViscous <
        diffSeq[0]!.direct5DEinsteinNormalRelativeToViscous,
    'D3Q19 diffusive-scaling direct 5D Einstein momentum residual must decrease monotonically across L = 12 -> 16 -> 24',
  )
  assertExact(
    diffSeq[2]!.direct5DRicciAll15MaxOnSamples < diffSeq[1]!.direct5DRicciAll15MaxOnSamples &&
      diffSeq[1]!.direct5DRicciAll15MaxOnSamples < diffSeq[0]!.direct5DRicciAll15MaxOnSamples,
    'D3Q19 diffusive-scaling max all-15 5D Ricci residual must decrease monotonically across L = 12 -> 16 -> 24',
  )

  // Live D3Q19 fixed Ma=0.02 convergence with L
  const d19Ma02 = t2.liveD3Q19ConvergenceMa002
  assertExact(
    d19Ma02[2]!.navierStokesRelativeToViscous < d19Ma02[1]!.navierStokesRelativeToViscous &&
      d19Ma02[1]!.navierStokesRelativeToViscous < d19Ma02[0]!.navierStokesRelativeToViscous,
    'D3Q19 NS residual must decrease monotonically across L = 12 -> 16 -> 24',
  )
  assertExact(
    d19Ma02[2]!.direct5DEinsteinNormalRelativeToViscous < 0.01,
    `D3Q19 L=24 Ma=0.02 direct 5D Einstein momentum residual ${d19Ma02[2]!.direct5DEinsteinNormalRelativeToViscous}`,
  )
  assertExact(
    d19Ma02[2]!.direct5DEinsteinNormalRelativeToViscous <
      t2.liveD3Q19ConvergenceMa004[2]!.direct5DEinsteinNormalRelativeToViscous,
    'Lower Mach number must reduce compressibility/relativistic residual at L=24',
  )

  // Negative Control 1: Cubic D3Q7 stays O(1) (~100% failure) across all L
  for (const row of t2.negativeControl1CubicD3Q7) {
    assertExact(
      row.direct5DEinsteinNormalRelativeToViscous > 0.8,
      `Cubic D3Q7 L=${row.boxSideL} must show O(1) 5D Einstein momentum failure, got ${row.direct5DEinsteinNormalRelativeToViscous}`,
    )
  }

  // Negative Control 2: Linearly damped -Theta v gas injects E_i ~= -Theta v_i growing as O(L^2)
  const dampL12 = t2.negativeControl2DampedChronoflux[1]! // Theta = 0.01, L = 12
  const dampL16 = t2.negativeControl2DampedChronoflux[2]! // Theta = 0.01, L = 16
  const dampL24 = t2.negativeControl2DampedChronoflux[3]! // Theta = 0.01, L = 24
  for (const row of t2.negativeControl2DampedChronoflux) {
    assertExact(
      Math.abs(row.measuredToExpectedThetaRatio - 1) < 0.1,
      `Damped gas ${row.modelLabel} must match E_i = -Theta v_i within L-discretization tolerance, got ratio ${row.measuredToExpectedThetaRatio}`,
    )
  }
  assertExact(
    Math.abs(dampL24.measuredToExpectedThetaRatio - 1) < 0.01,
    `Damped gas L=24 Theta=0.01 must match E_i = -Theta v_i to < 1%, got ${dampL24.measuredToExpectedThetaRatio}`,
  )
  assertExact(
    dampL24.direct5DEinsteinNormalRelativeToViscous >
      dampL16.direct5DEinsteinNormalRelativeToViscous &&
      dampL16.direct5DEinsteinNormalRelativeToViscous >
        dampL12.direct5DEinsteinNormalRelativeToViscous,
    'Damped gas normalized 5D Einstein violation must grow with L (as L^2)',
  )

  // Test 3 assertions
  assertExact(fw.fineD4TorusSites === 128 && fw.coarsePiD4Sites === 32 && fw.superCoarse2D4Sites === 8, 'Torus sizes')
  assertExact(fw.exactSimilitudeError === 0 && fw.piSquaredEquals2D4Verified, 'M_pi exact similitude')
  assertExact(fw.projectionIdempotenceError < 1e-15 && fw.projectionOrthogonalityError < 1e-15, 'R_pi projection exact')
  assertExact(fw.maxParsevalDefectError < 1e-13, `Parseval defect balance err ${fw.maxParsevalDefectError}`)
  assertExact(
    fw.maxCochainIntertwiningErrorScale1D4ToPiD4 < 1e-14 &&
      fw.maxCochainIntertwiningErrorScale2PiD4To2D4 < 1e-14 &&
      fw.maxCochainIntertwiningErrorTwoStepD4To2D4 < 1e-14,
    'Multi-scale cochain intertwining failed',
  )

  for (const ball of t3.boundaryTraceBalls) {
    assertExact(
      ball.poissonFullRowRank === ball.penultimateShellCells,
      `Harmonic subspace rank ${ball.poissonFullRowRank} must equal penultimate shell |S_{D-1}|=${ball.penultimateShellCells}`,
    )
    assertExact(
      ball.maxZeroEigenvalueOfMMT < 1e-14,
      `Zero eigenvalues of M M^T must be < 1e-14, got ${ball.maxZeroEigenvalueOfMMT}`,
    )
  }

  const hs3 = t3.boundaryTraceBalls.find(
    (r) => r.family === 'hyperbolic_5d_half_space' && r.depthOrRadius === 3,
  )!
  const full2 = t3.boundaryTraceBalls.find(
    (r) => r.family === 'hyperbolic_5d_full_ball' && r.depthOrRadius === 2,
  )!
  const d4r3 = t3.boundaryTraceBalls.find(
    (r) => r.family === 'euclidean_d4_ball' && r.depthOrRadius === 3,
  )!
  assertExact(
    full2.totalCells === d4r3.totalCells && full2.totalCells === 625,
    'Head-to-head full hyperbolic D=2 and Euclidean D_4 R=3 must both have 625 cells',
  )
  assertExact(
    hs3.boundaryToVolumeRatio > 0.9 && full2.boundaryToVolumeRatio > 0.9 && d4r3.boundaryToVolumeRatio < 0.75,
    'Hyperbolic boundary fraction must dominate Euclidean D_4',
  )
  assertExact(
    full2.dirichletLaplacianMinEigenvalue > 3 * d4r3.dirichletLaplacianMinEigenvalue,
    'Matched-size 625-cell hyperbolic Dirichlet spectral gap must exceed Euclidean D_4 by > 3x',
  )
  assertExact(
    full2.poissonRecoverabilityRatioRPartial > 5 * d4r3.poissonRecoverabilityRatioRPartial &&
      hs3.poissonRecoverabilityRatioRPartial > 4 * d4r3.poissonRecoverabilityRatioRPartial,
    'Hyperbolic harmonic recoverability R_d(+) must exceed Euclidean D_4 by > 4x-5x',
  )
  assertExact(
    full2.deepShell1RecoverabilityRatio > 7 * d4r3.deepShell1RecoverabilityRatio &&
      hs3.deepShell1RecoverabilityRatio > 8 * d4r3.deepShell1RecoverabilityRatio,
    'Hyperbolic deep shell-1 recoverability must exceed Euclidean D_4 by > 7x-8x',
  )

  console.log('ALL FAIL-CLOSED ASSERTIONS PASSED (0 FAILURES).')
}

main()
