// =================================================================================================
// EXECUTABLE LABORATORY RUNNER: RADIATIVE DIM-4/6 LORENTZ PROTECTION (O^+(3,1;Z) & W(F_4))
// AND FINITE-a_0 NONLINEAR DISCRETE BIANCHI IDENTITIES, D_4 REGGE ZERO MODES, & 5D SO(4, 2) CS
// =================================================================================================
//
// Run directly with zero external dependencies:
//   node --experimental-strip-types test/experiment/radiative-lorentz-o31z-wf4-and-discrete-bianchi-regge-lab.ts
// =================================================================================================

import { runRadiativeLorentzAndDiscreteBianchiLab } from '../../code/physics/radiative-lorentz-o31z-wf4-and-discrete-bianchi-regge-lab.ts'

function assertExact(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`FAIL: ${message}`)
  }
}

function main(): void {
  const startedMs = performance.now()
  const report = runRadiativeLorentzAndDiscreteBianchiLab()
  const elapsedSec = (performance.now() - startedMs) / 1000

  const t1 = report.test1RadiativeLorentz
  const t2 = report.test2ReggeBianchi
  const t3 = report.test3So42ChernSimons

  console.log(
    '=================================================================================================',
  )
  console.log(
    'RADIATIVE LORENTZ PROTECTION (O^+(3,1;Z) & W(F_4)) AND FINITE-a_0 DISCRETE BIANCHI / REGGE LAB',
  )
  console.log(
    '=================================================================================================',
  )
  console.log(`Elapsed: ${elapsedSec.toFixed(2)} s`)
  console.log('')

  // --- TEST 1 ---
  console.log('--- TEST 1A: EXACT SYMMETRIC TENSOR INVARIANT DIMENSIONS Inv_G(Sym^{2k}(R^4)) ---')
  for (const g of [t1.groupOhCrossZt, t1.groupWF4, t1.groupO31Z]) {
    const ord = g.finiteOrder === null ? 'infinite' : `${g.finiteOrder}`
    console.log(
      `  ${g.groupName} (order=${ord}): dim(Sym^2)=${g.sym2.exactInvariantDim}/${g.sym2.ambientDim} [modP=${g.sym2.modularUpperBoundAll3Primes.join(',')}], dim(Sym^4)=${g.sym4.exactInvariantDim}/${g.sym4.ambientDim} [modP=${g.sym4.modularUpperBoundAll3Primes.join(',')}], dim(Sym^6)=${g.sym6.exactInvariantDim}/${g.sym6.ambientDim} [modP=${g.sym6.modularUpperBoundAll3Primes.join(',')}]`,
    )
    console.log(
      `    exact BigInt zero residuals: Sym^2=${g.sym2.explicitBasisAllGeneratorsZeroResidualExact}, Sym^4=${g.sym4.explicitBasisAllGeneratorsZeroResidualExact}, Sym^6=${g.sym6.explicitBasisAllGeneratorsZeroResidualExact}${g.sym6.extraCheckBoost111ZeroResidualExact !== null ? ` | Lambda_111 exact=${g.sym2.extraCheckBoost111ZeroResidualExact}/${g.sym4.extraCheckBoost111ZeroResidualExact}/${g.sym6.extraCheckBoost111ZeroResidualExact}` : ''}`,
    )
  }
  console.log('')

  console.log('--- TEST 1B: LIVE 1-LOOP 4D BRILLOUIN-ZONE SELF-ENERGY & CHADHA-NIELSEN IR RG ---')
  console.log(
    `  Analytic 4th-deriv FD self-check maxErr = ${t1.analyticFourthDerivSelfCheckMaxError.toExponential(3)}`,
  )
  for (const row of [
    t1.oneLoopSingleSpeciesFixedClockOhZt,
    t1.oneLoopSingleSpeciesCubicZ4WB4,
    t1.oneLoopSingleSpeciesD4WF4,
    t1.oneLoopTwoSpeciesD4WF4,
  ]) {
    console.log(
      `  ${row.label} [${row.symmetryGroup}, N=${row.latticeGridN}, modes=${row.momentumModeCount}]:`,
    )
    console.log(
      `    Z2_00=${row.z2Time00.toFixed(8)}, Z2_11=${row.z2Space11.toFixed(8)} | |Delta_dim4|=${row.dim4SpeedSplittingAbs.toExponential(3)}`,
    )
    console.log(
      `    Z4_0000=${row.z4Time0000.toFixed(8)}, 3*Z4_0011=${(3 * row.z4Mixed0011).toFixed(8)} | |Delta_dim6(t-s)|=${row.dim6TemporalSpatialAnisotropyAbs.toExponential(3)}, |Delta_dim6(cubic)|=${row.dim6SpatialCubicAnisotropyAbs.toExponential(3)}`,
    )
  }
  const rg = t1.chadhaNielsenRg
  console.log(
    `  Chadha-Nielsen IR RG (ln(M_Pl/m_e)=${rg.logRatioMPlOverMe.toFixed(2)}):`,
  )
  console.log(
    `    flavor-nonsinglet (c_e - c_mu): const-alpha=${rg.constantAlphaDampingFactor.toFixed(4)}, 1-loop QED=${rg.runningQed1LoopDampingFactor.toFixed(4)}, SM thresholds=${rg.runningSmMultiThresholdDampingFactor.toFixed(4)}, SM b1=8 env=${rg.runningSmUpperEnvelopeB8DampingFactor.toFixed(4)}`,
  )
  console.log(
    `    full electron-photon (c_e - c_gamma): 1-loop QED=${rg.runningQed1LoopElectronPhotonDampingFactor.toFixed(4)}, SM thresholds=${rg.runningSmMultiThresholdElectronPhotonDampingFactor.toFixed(4)}, SM b1=8 env=${rg.runningSmUpperEnvelopeB8ElectronPhotonDampingFactor.toFixed(4)}`,
  )
  console.log(
    `  Fixed-clock 1-loop scalar-bubble QED-coupling proxy: |delta(c^2)|=(1/2)g^2|dZ2|=${rg.fixedClockQedProxyRawDeltaCSq.toExponential(3)} => |delta c|=(1/4)g^2|dZ2|=${rg.fixedClockQed1LoopRawSplitting.toExponential(3)}`,
  )
  console.log(
    `    after IR RG: flavor-ns=${rg.fixedClockAfterIrRgSplitting.toExponential(3)} (+${rg.fixedClockExcessOverCrabBoundOrdersOfMagnitude.toFixed(2)} dex), full c_e-c_gamma SM=${rg.fixedClockAfterIrRgElectronPhotonSplitting.toExponential(3)} (+${rg.fixedClockElectronPhotonExcessOverCrabBoundOrdersOfMagnitude.toFixed(2)} dex), SM b1=8 env=${rg.fixedClockAfterIrRgElectronPhotonEnvelopeSplitting.toExponential(3)} (+${rg.fixedClockElectronPhotonEnvelopeExcessOverCrabBoundOrdersOfMagnitude.toFixed(2)} dex vs Crab=${rg.crabNebulaSynchrotronBound.toExponential(1)})`,
  )
  console.log(
    `  W(F_4) dim-8 suppression (E/M_Pl)^4: LHC(10 TeV)=${rg.wf4Dim8AtLhc10TeV.toExponential(2)}, Crab(100 TeV)=${rg.wf4Dim8AtCrab100TeV.toExponential(2)}, UHECR(10^11 GeV)=${rg.wf4Dim8AtUhecr10e11GeV.toExponential(2)}`,
  )
  console.log('')

  console.log('--- TEST 1C: LORENTZIAN O^+(3, 1; Z) FINITE TIME-SHELL CUTOFF TRADE-OFF ---')
  console.log(
    `  N_cut= 1 (1-hop clock): null_rays=${String(t1.lorentzianCausalCutoffTradeoff.oneHopFixedClockNullCount).padStart(4, ' ')}, Lambda_xy escape=${t1.lorentzianCausalCutoffTradeoff.oneHopFixedClockEscapedCount}/${t1.lorentzianCausalCutoffTradeoff.oneHopFixedClockNullCount} (${(100 * t1.lorentzianCausalCutoffTradeoff.oneHopFixedClockBoostXyEscapeFraction).toFixed(1)}%), H_2 modes=   0, relBoostViol(H_0)=${t1.lorentzianCausalCutoffTradeoff.oneHopFixedClockRelativeBoostViolation.toExponential(3)}`,
  )
  for (const r of t1.lorentzianCausalCutoffTradeoff.rows) {
    console.log(
      `  N_cut=${String(r.nCut).padStart(2, ' ')}: null_rays=${String(r.futureNullVectorCount).padStart(4, ' ')}, Lambda_xy escape=${(100 * r.boostXyEscapeFraction).toFixed(1)}%, H_2 modes=${String(r.hyperboloidModesCount).padStart(4, ' ')}, relBoostViol=${r.relativeBoostViolation.toExponential(3)}`,
    )
  }
  console.log(
    `  Asymptotic H_2 boost violation slope vs N_cut (N>=8): p = ${t1.lorentzianCausalCutoffTradeoff.boostViolationPowerLawSlope.toFixed(4)} (expected ~ -2.0)`,
  )
  console.log('')

  // --- TEST 2 ---
  const f2 = t2.periodicD4Flat
  console.log('--- TEST 2A: FINITE-a_0 FLAT D_4 REGGE HESSIAN & EXACT 4V-4 ZERO MODES ---')
  console.log(
    `  Periodic D_4 T^4 (N=${f2.nGrid}): V=${f2.vertexCount}, E=${f2.edgeCount}, F=${f2.triangleCount}, T=${f2.tetrahedronCount}, P=${f2.simplexCount} | chi=${f2.eulerCharacteristic}, nonManifoldTets=${f2.nonManifoldTetrahedraCount}, Vol=${f2.flatTotalVolume.toFixed(10)}, flatMax|eps|=${f2.flatMaxAbsDeficit.toExponential(2)}`,
  )
  console.log(
    `  Schlafli grad check maxErr=${f2.schlafliGradientMaxError.toExponential(3)} | Hessian raw asym=${f2.hessianRawAsymmetryRel.toExponential(3)}`,
  )
  console.log(
    `  Vertex Jacobian J (${f2.edgeCount}x${f2.jacobianColumnCount4V}): rank=${f2.jacobianRankExact} (= 4V-4 = ${4 * f2.vertexCount - 4}), global translations=${f2.globalTranslationKernelDim}`,
  )
  console.log(
    `  EXACT ZERO-MODE PROOF: ||H_Regge * J||_F / ||H_Regge||_F = ${f2.hessianTimesJacobianRelFrob.toExponential(3)} | linearized Bianchi maxRelErr = ${f2.linearizedBianchiMaxRelError.toExponential(3)}`,
  )
  console.log(
    `  Full 480-mode spectrum: zeroModes=${f2.totalHessianZeroModeCount} (max|ev|=${f2.maxZeroModeAbsEigenvalue.toExponential(2)}), minNonzero|ev|=${f2.minNonzeroAbsEigenvalue.toExponential(3)} | pos=${f2.positiveEigenvalueCount}, neg(conformal)=${f2.negativeConformalEigenvalueCount} | Pair-A internal diagonals=${f2.pairADiagonalEdgeCount} (max||H[:,e]||=${f2.pairADiagonalMaxHessianColNorm.toExponential(3)})`,
  )
  console.log('')

  console.log('--- TEST 2B: FINITE-a_0 NONLINEAR CURVED NON-ABELIAN DISCRETE BIANCHI IDENTITY ---')
  for (const b of t2.nonAbelianBianchi2Spheres) {
    console.log(
      `  ${b.complexName} [${b.groupName}, F=${b.faceCount}, E=${b.edgeCount}]: grpErr=${b.maxGroupConstraintError.toExponential(2)}, detErr=${b.maxDetError.toExponential(2)}, ||U_f-I|| in [${b.minPlaquetteCurvatureNorm.toFixed(2)}, ${b.maxPlaquetteCurvatureNorm.toFixed(2)}], max||[U,U']||=${b.maxPairwiseCommutatorNorm.toFixed(2)} | ||Prod U_f - I||_F = ${b.bianchiProductMinusIdentityFrob.toExponential(3)}`,
    )
  }
  console.log('')

  console.log('--- TEST 2C: CURVED BAHR-DITTRICH DIFFEOMORPHISM LIFT & EXACT S^4 RESTORATION ---')
  const cs = t2.curvedStar16CellOnShellScaling
  console.log(`  D_4 16-cell star flat (K=0): max|lambda_diffeo| (4 modes) = ${cs.flatZeroModeMaxAbs.toExponential(3)}`)
  for (const r of cs.rows) {
    console.log(
      `    K=${r.curvatureK.toFixed(3)}, meanEps=${r.meanDeficitAngle.toFixed(5)}, Lambda*=${r.exactOnShellLambdaCC.toFixed(5)}, |grad|=${r.stationarityGradNorm.toExponential(2)} | |lambda_diffeo|=${r.diffeoLiftEigenvalueAbs.toExponential(4)}, |lambda_phys|=${r.physicalModeEigenvalueAbs.toExponential(4)}, ratio=${r.ratioDiffeoOverPhys.toExponential(3)}`,
    )
  }
  console.log(
    `  On-shell curved scaling slope: p_K = ${cs.logLogSlopeDiffeoVsCurvatureK.toFixed(4)} (vs K), p_eps = ${cs.logLogSlopeDiffeoVsDeficitEps.toFixed(4)} (vs eps_t) | quadratic O(a_0^4 R^2) = ${cs.isQuadraticInCurvatureNotStuckelberg}`,
  )
  console.log(
    `  Periodic N=2 D_4 torus curved unimodular shear check (Rayleigh slope vs eps_curv = ${t2.curvedPeriodicTorusRayleighSlopeVsEps.toFixed(4)}):`,
  )
  for (const r of t2.curvedPeriodicTorusOffShellCheck) {
    console.log(
      `    eps_curv=${r.epsCurv.toFixed(2)}: max|eps_t|=${r.maxAbsDeficit.toFixed(5)}, rms(eps_t)=${r.rmsDeficit.toFixed(5)}, max|Rayleigh_J|=${r.rayleighDiffeoMaxAbs.toExponential(3)}, bulkRms=${r.physicalBulkEigenvalueRms.toExponential(3)}`,
    )
  }
  const bd = t2.bahrDittrichSphericalS4Restoration
  console.log('  Bahr-Dittrich curved S^4 1->5 Pachner subdivision (exact spherical vs flat simplices):')
  for (const r of bd.pachner1To5Rows) {
    console.log(
      `    K=${r.curvatureK.toFixed(2)} | ${r.displacementLabel}: max|eps^{S^4}|=${r.maxSphericalS4DeficitAngle.toExponential(3)} vs max|eps^{flat}|=${r.maxFlatSimplexDeficitAngle.toExponential(3)}`,
    )
  }
  console.log(
    `  Bahr-Dittrich curved S^4 16-cell star (K=${bd.s4Star16CellCurvatureK.toFixed(2)}): max|eps^{S^4}|=${bd.s4Star16CellMaxSphericalDeficitUnderDisplacement.toExponential(3)} vs max|eps^{flat}|=${bd.s4Star16CellMaxFlatDeficitUnderDisplacement.toExponential(3)} | curved BD Hessian symErr=${bd.s4Star16CellCurvedHessianSymmetryRelErr.toExponential(2)}, max|lambda_diffeo|=${bd.s4Star16CellCurvedHessianDiffeoLiftMaxAbs.toExponential(3)}`,
  )
  console.log('')

  // --- TEST 3 ---
  console.log('--- TEST 3: EXACT 5D SO(4, 2) MACDOWELL-MANSOURI / CHERN-SIMONS GRAVITY CLOSURE ---')
  console.log(
    `  su(2,2) = so(4,2) (${t3.generatorCount} gens, L=${t3.adsRadiusL}): CliffErr=${t3.cliffordAnticommutatorMaxError.toExponential(2)}, hermErr=${t3.su22HermiticityMaxError.toExponential(2)}, trErr=${t3.su22TracelessMaxError.toExponential(2)}, commErr=${t3.so42CommutatorMaxError.toExponential(2)}, gamma5TrErr=${t3.gamma5TracePfaffianMaxError.toExponential(2)}`,
  )
  console.log(
    `  Curved torsionful 5D check (||R||=${t3.curvatureRiemannNorm.toFixed(3)}, ||T||=${t3.curvatureTorsionNorm.toFixed(3)}): splittingErr=${t3.curvatureSplittingMaxError.toExponential(2)}, offShellBianchiErr=${t3.offShellBianchiMaxError.toExponential(2)}`,
  )
  const cs5 = t3.chernSimonsLovelockMatch
  console.log(
    `  5D CS Lovelock (extracted from delta_e Q_5): alpha_GB=${cs5.alphaGbExactValue.toFixed(6)} (err vs L^2/4=${cs5.alphaGbFormulaL2Over4Error.toExponential(2)}), Lambda_5(AdS5)=${cs5.ads5VacuumEffectiveLambda5.toFixed(6)}, Lambda_bare=${cs5.bareChernSimonsLambdaBare.toFixed(6)} (err vs -3/L^2=${cs5.bareLambdaFormulaMinus3OverL2Error.toExponential(2)})`,
  )
  console.log(
    `  5D CS variations: delta_e EOM err=${cs5.eulerLagrangeDeltaEVariationMaxError.toExponential(3)}, delta_omega EOM err=${cs5.eulerLagrangeDeltaOmegaVariationMaxError.toExponential(3)}, off-shell SO(4,2) gauge inv err=${cs5.offShellGaugeVariationMinusTotalDivMaxError.toExponential(3)}`,
  )
  console.log(
    `  Lovelock GB 3rd/4th-deriv cancellation err=${cs5.gaussBonnetThirdDerivativeCancellationMaxError.toExponential(3)} (zero Ostrogradsky ghosts!)`,
  )
  const deg = t3.ads5DegeneracyWallAudit
  console.log(
    `  AdS_5 linearized kinetic factor (1 - 4 alpha_GB / L^2): CS point=${deg.linearizedKineticFactorAtCsPoint.toExponential(2)} (double zero=${deg.csAdS5DoubleZeroVerified}), half-CS=${deg.linearizedKineticFactorAtHalfCsPoint.toFixed(3)}, pure EH=${deg.linearizedKineticFactorAtPureEh.toFixed(3)}`,
  )
  console.log('')

  // ===============================================================================================
  // HARD ASSERTIONS
  // ===============================================================================================

  // Test 1A: Exact symmetric tensor invariant dimensions
  assertExact(t1.groupOhCrossZt.finiteOrder === 96, 'O_h x Z_t order must be 96')
  assertExact(t1.groupOhCrossZt.sym2.exactInvariantDim === 2, 'dim Inv_{Oh x Zt}(Sym^2) must be 2')
  assertExact(t1.groupOhCrossZt.sym4.exactInvariantDim === 4, 'dim Inv_{Oh x Zt}(Sym^4) must be 4')
  assertExact(t1.groupOhCrossZt.sym6.exactInvariantDim === 7, 'dim Inv_{Oh x Zt}(Sym^6) must be 7')

  assertExact(t1.groupWF4.finiteOrder === 1152, 'W(F_4) order must be 1152')
  assertExact(t1.groupWF4.sym2.exactInvariantDim === 1, 'dim Inv_{W(F4)}(Sym^2) must be 1')
  assertExact(t1.groupWF4.sym4.exactInvariantDim === 1, 'dim Inv_{W(F4)}(Sym^4) must be 1')
  assertExact(t1.groupWF4.sym6.exactInvariantDim === 2, 'dim Inv_{W(F4)}(Sym^6) must be 2')

  assertExact(t1.groupO31Z.sym2.exactInvariantDim === 1, 'dim Inv_{O+(3,1;Z)}(Sym^2) must be 1')
  assertExact(t1.groupO31Z.sym4.exactInvariantDim === 1, 'dim Inv_{O+(3,1;Z)}(Sym^4) must be 1')
  assertExact(t1.groupO31Z.sym6.exactInvariantDim === 1, 'dim Inv_{O+(3,1;Z)}(Sym^6) must be 1')
  assertExact(
    t1.groupO31Z.sym6.extraCheckBoost111ZeroResidualExact === true,
    'Lambda_111 must preserve Q^3 exactly',
  )

  // Test 1B: 1-loop self-energy & Chadha-Nielsen RG
  assertExact(t1.analyticFourthDerivSelfCheckMaxError < 1e-6, '4th derivative formula must match FD')
  assertExact(
    t1.oneLoopSingleSpeciesFixedClockOhZt.dim4SpeedSplittingAbs > 1e-3,
    'Fixed-clock O_h x Z_t must produce nonzero O(10^-2) dim-4 speed splitting',
  )
  assertExact(
    t1.oneLoopSingleSpeciesCubicZ4WB4.dim4SpeedSplittingAbs < 1e-15 &&
      t1.oneLoopSingleSpeciesCubicZ4WB4.dim6TemporalSpatialAnisotropyAbs > 1e-3,
    'Euclidean Z^4 W(B_4) must protect dim-4 but break dim-6',
  )
  assertExact(
    t1.oneLoopSingleSpeciesD4WF4.dim4SpeedSplittingAbs < 1e-15 &&
      t1.oneLoopSingleSpeciesD4WF4.dim6TemporalSpatialAnisotropyAbs /
        Math.abs(t1.oneLoopSingleSpeciesD4WF4.z4Time0000) <
        1e-13 &&
      t1.oneLoopSingleSpeciesD4WF4.dim6SpatialCubicAnisotropyAbs /
        Math.abs(t1.oneLoopSingleSpeciesD4WF4.z4Space1111) <
        1e-13,
    'D_4 W(F_4) single-species must protect BOTH dim-4 (< 1e-15) and relative dim-6 (< 1e-13)',
  )
  assertExact(
    t1.oneLoopTwoSpeciesD4WF4.dim4SpeedSplittingAbs < 1e-15 &&
      t1.oneLoopTwoSpeciesD4WF4.dim6TemporalSpatialAnisotropyAbs /
        Math.abs(t1.oneLoopTwoSpeciesD4WF4.z4Time0000) <
        1e-13 &&
      t1.oneLoopTwoSpeciesD4WF4.dim6SpatialCubicAnisotropyAbs /
        Math.abs(t1.oneLoopTwoSpeciesD4WF4.z4Space1111) <
        1e-13,
    'D_4 W(F_4) two-species (distinct shells and masses) must protect dim-4 and relative dim-6 to < 1e-13',
  )
  assertExact(
    rg.runningQed1LoopDampingFactor > 0.75 && rg.runningQed1LoopDampingFactor < 0.9,
    'Chadha-Nielsen QED flavor-nonsinglet IR RG damping must be ~0.83-0.85',
  )
  assertExact(
    rg.runningQed1LoopElectronPhotonDampingFactor > 0.75 &&
      rg.runningQed1LoopElectronPhotonDampingFactor < 0.85,
    'Chadha-Nielsen QED 1-flavor electron-photon IR RG damping must be ~0.779',
  )
  assertExact(
    rg.runningSmUpperEnvelopeB8ElectronPhotonDampingFactor > 0.25 &&
      rg.runningSmUpperEnvelopeB8ElectronPhotonDampingFactor < 0.35,
    'Chadha-Nielsen SM b1=8 electron-photon upper-envelope lower bound must be ~0.281 > 1/4',
  )
  assertExact(
    rg.fixedClockExcessOverCrabBoundOrdersOfMagnitude > 10 &&
      rg.fixedClockElectronPhotonExcessOverCrabBoundOrdersOfMagnitude > 10 &&
      rg.fixedClockElectronPhotonEnvelopeExcessOverCrabBoundOrdersOfMagnitude > 10,
    'Fixed-clock 1-loop proxy splitting after IR RG (both flavor-ns and full c_e - c_gamma) must exceed Crab Nebula bound by > 10 orders of magnitude',
  )
  assertExact(
    t1.lorentzianCausalCutoffTradeoff.oneHopFixedClockNullCount === 6 &&
      t1.lorentzianCausalCutoffTradeoff.oneHopFixedClockEscapedCount === 4 &&
      Math.abs(t1.lorentzianCausalCutoffTradeoff.oneHopFixedClockBoostXyEscapeFraction - 4 / 6) < 1e-12,
    'N_cut = 1 must have 6 future null rays with exact 4/6 = 66.7% Lambda_xy escape fraction',
  )
  assertExact(
    t1.lorentzianCausalCutoffTradeoff.oneHopFixedClockRelativeBoostViolation > 0.2,
    '1-hop fixed-clock null operator must show O(1) boost violation',
  )
  assertExact(
    t1.lorentzianCausalCutoffTradeoff.boostViolationPowerLawSlope < -1.5 &&
      t1.lorentzianCausalCutoffTradeoff.boostViolationPowerLawSlope > -2.5,
    'Truncated O^+(3,1;Z) H_2 boost violation must decay as ~ O(1 / N_cut^2)',
  )

  // Test 2A: Periodic flat D_4 Regge Hessian & exact 4V-4 zero modes
  assertExact(f2.nonManifoldTetrahedraCount === 0, 'D_4 complex must be a valid 4-manifold')
  assertExact(f2.eulerCharacteristic === 0, 'T^4 Euler characteristic must be 0')
  assertExact(Math.abs(f2.flatTotalVolume - 1) < 1e-12, 'Flat T^4 volume must be 1')
  assertExact(f2.flatMaxAbsDeficit < 1e-13, 'Flat D_4 deficit angles must vanish')
  assertExact(f2.schlafliGradientMaxError < 1e-10, 'Analytical Schlafli gradient must match FD')
  assertExact(f2.hessianRawAsymmetryRel < 1e-10, 'Regge Hessian must be symmetric')
  assertExact(f2.jacobianRankExact === 4 * f2.vertexCount - 4, 'Jacobian J must have rank 4V - 4')
  assertExact(f2.hessianTimesJacobianRelFrob < 1e-11, '||H_Regge * J||_F / ||H_Regge||_F must be < 1e-11')
  assertExact(f2.linearizedBianchiMaxRelError < 1e-11, 'Linearized Bianchi J^T H dl = 0 must hold to < 1e-11')
  assertExact(
    f2.totalHessianZeroModeCount === 4 * f2.vertexCount - 4 + 10 + f2.pairADiagonalEdgeCount,
    'Zero modes must decompose exactly into 4V-4 diffeo + 10 global affine + 96 Pair-A diagonals',
  )
  assertExact(
    f2.pairADiagonalEdgeCount === 96 && f2.pairADiagonalMaxHessianColNorm < 1e-11,
    'All 96 Pair-A internal 16-cell diagonals must be exact flat zero columns (< 1e-11)',
  )

  // Test 2B: Exact nonlinear curved non-Abelian Bianchi identity
  for (const b of t2.nonAbelianBianchi2Spheres) {
    assertExact(b.maxGroupConstraintError < 1e-13, `${b.groupName} group constraint exact`)
    assertExact(b.maxDetError < 1e-13, `${b.groupName} det = +1 exact`)
    assertExact(b.minPlaquetteCurvatureNorm > 0.5, `${b.groupName} curvature must be genuinely O(1)`)
    assertExact(b.maxPairwiseCommutatorNorm > 0.5, `${b.groupName} holonomies must be genuinely non-Abelian`)
    assertExact(
      b.bianchiProductMinusIdentityFrob < 1e-13,
      `${b.complexName} [${b.groupName}] nonlinear Bianchi Prod U_f = I must hold to < 1e-13`,
    )
  }

  // Test 2C: Curved Bahr-Dittrich scaling & exact S^4 restoration
  assertExact(cs.flatZeroModeMaxAbs < 1e-10, 'Flat 16-cell star must have 4 exact diffeo zero modes')
  assertExact(
    cs.isQuadraticInCurvatureNotStuckelberg,
    `On-shell curved 16-cell diffeo lift must scale as O(K^2) (got slope ${cs.logLogSlopeDiffeoVsCurvatureK})`,
  )
  for (const r of bd.pachner1To5Rows) {
    assertExact(
      r.maxSphericalS4DeficitAngle < 1e-13,
      `S^4 Pachner 1->5 spherical deficit must vanish to < 1e-13 (got ${r.maxSphericalS4DeficitAngle})`,
    )
    assertExact(
      r.maxFlatSimplexDeficitAngle > 1e-2,
      `Flat-simplex deficit on curved S^4 must be genuinely nonzero O(a_0^2 K)`,
    )
  }
  assertExact(
    bd.s4Star16CellMaxSphericalDeficitUnderDisplacement < 1e-13,
    'S^4 16-cell spherical deficit must vanish identically under O(1) vertex displacement',
  )
  assertExact(
    t2.curvedPeriodicTorusRayleighSlopeVsEps > 1.8 && t2.curvedPeriodicTorusRayleighSlopeVsEps < 2.2,
    'Periodic D_4 torus unimodular shear Rayleigh diffeo lift must scale quadratically O(eps_curv^2)',
  )
  assertExact(
    bd.s4Star16CellCurvedHessianSymmetryRelErr < 1e-10,
    'Bahr-Dittrich S^4 curved-simplex Hessian must be symmetric (verifying 4D spherical Schlafli)',
  )
  assertExact(
    bd.s4Star16CellCurvedHessianDiffeoLiftMaxAbs < 1e-8,
    'Bahr-Dittrich S^4 curved-simplex Hessian must restore exact zero diffeo lift at K=0.25',
  )

  // Test 3: 5D SO(4, 2) Chern-Simons / MacDowell-Mansouri closure
  assertExact(t3.cliffordAnticommutatorMaxError < 1e-14, '5D Clifford algebra exact')
  assertExact(t3.su22HermiticityMaxError < 1e-14, 'All 15 su(2,2) generators H-anti-Hermitian')
  assertExact(t3.su22TracelessMaxError < 1e-14, 'All 15 su(2,2) generators traceless')
  assertExact(t3.so42CommutatorMaxError < 1e-14, 'All 225 so(4,2) commutator pairs exact')
  assertExact(t3.gamma5TracePfaffianMaxError < 1e-14, 'Tr(G_A G_B G_C G_D G_E) = 4i eps exact')
  assertExact(t3.curvatureSplittingMaxError < 1e-14, 'F^{AB} = R^{AB} + e^A^e^B/L^2 and F^{A5} = T^A/L exact')
  assertExact(t3.offShellBianchiMaxError < 1e-14, 'Off-shell SO(4,2) Bianchi D_{[lam} F_{mu nu]} = 0 exact')
  assertExact(cs5.alphaGbFormulaL2Over4Error < 1e-13, 'Extracted alpha_GB from delta_e Q_5 must match L^2 / 4')
  assertExact(
    cs5.bareLambdaFormulaMinus3OverL2Error < 1e-13,
    'Extracted Lambda_bare from delta_e Q_5 must match -3 / L^2',
  )
  assertExact(cs5.eulerLagrangeDeltaEVariationMaxError < 1e-10, '5D CS delta_e variation exact')
  assertExact(cs5.eulerLagrangeDeltaOmegaVariationMaxError < 1e-10, '5D CS delta_omega variation exact')
  assertExact(
    cs5.offShellGaugeVariationMinusTotalDivMaxError < 1e-9,
    '5D CS off-shell SO(4,2) gauge invariance up to total divergence exact',
  )
  assertExact(
    cs5.gaussBonnetThirdDerivativeCancellationMaxError < 1e-7,
    'Lovelock GB 3rd/4th-derivative total-derivative cancellation exact',
  )
  assertExact(deg.csAdS5DoubleZeroVerified, 'CS AdS_5 linearized kinetic degeneracy must be verified')

  console.log('ALL ASSERTIONS PASSED (0 failures).')
}

main()
