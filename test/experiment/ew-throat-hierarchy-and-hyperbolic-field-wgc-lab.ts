// =================================================================================================
// EXECUTABLE RUNNER: ELECTROWEAK MULTI-THROAT HIERARCHY & HYPERBOLIC FIELD-SPACE WGC LAB
// =================================================================================================
//
// Run directly with zero external dependencies:
//   node --experimental-strip-types test/experiment/ew-throat-hierarchy-and-hyperbolic-field-wgc-lab.ts
// =================================================================================================

import {
  BESSEL_J1_FIRST_ZERO,
  GOLDEN_CELL_LOG_STEP,
  GOLDEN_RATIO_PHI,
  GOLDEN_WARP_Q,
  GOLDEN_WARP_STEP_W,
  LAB_ANCHORS,
  runEwThroatAndHyperbolicWgcLab,
  type UvAnchorId,
} from '../../code/physics/ew-throat-hierarchy-and-hyperbolic-field-wgc-lab.ts'

function assertExact(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`INVARIANT FAILED: ${message}`)
  }
}

function padR(text: string, width: number): string {
  return text.length >= width ? text.slice(0, width) : text + ' '.repeat(width - text.length)
}

function padL(text: string, width: number): string {
  return text.length >= width ? text : ' '.repeat(width - text.length) + text
}

function formatGeV(value: number): string {
  if (value >= 1e6 || value < 1e-1) return value.toExponential(2)
  if (value >= 1e3) return `${(value / 1e3).toFixed(2)} TeV`
  return `${value.toFixed(1)} GeV`
}

function main(): void {
  const t0 = performance.now()
  const report = runEwThroatAndHyperbolicWgcLab()
  const { part1ElectroweakThroat: p1, part2HyperbolicWgc: p2 } = report

  console.log('======================================================================================================================')
  console.log('TEST 1: FRACTAL MULTI-THROAT {3,3,3,4,3} ELECTROWEAK HIERARCHY (Delta_D = 33..39), CUSTODIAL SO(5), GW & PROTON DECAY')
  console.log('======================================================================================================================')
  console.log(
    `  Bessel J_0(j01) err=${p1.besselJ0ZeroError.toExponential(1)} | J_1(j11) err=${p1.besselJ1ZeroError.toExponential(1)} | ` +
      `Naive 4D GUT tuning (M_GUT/v)^2 = ${p1.naive4dGutFineTuning.toExponential(2)}`,
  )
  console.log(
    `  Sweet-spot depths (LHC + conservative custodial EWPT): k-anchor Delta_D=${p1.kAnchorSweetSpotDeltaD} | ` +
      `spectral-UV Delta_D=${p1.spectralAnchorSweetSpotDeltaD} | M_Pl,red Delta_D=${p1.mPlAnchorSweetSpotDeltaD}`,
  )

  const anchorOrder: readonly UvAnchorId[] = ['CURVATURE_K_0231_MPL', 'SPECTRAL_UV_909E17', 'REDUCED_PLANCK_MPL']
  for (const anchorId of anchorOrder) {
    const rows = p1.depthLadderRows.filter((r) => r.anchorId === anchorId)
    console.log(`\n[1A] DISCRETE {3,3,3,4,3} LADDER - ANCHOR: ${rows[0]!.anchorLabel} (Lambda_UV = ${rows[0]!.lambdaUvGeV.toExponential(3)} GeV)`)
    console.log(
      `${padL('dD', 3)} ${padL('kL', 6)} ${padL('M_IR', 10)} ${padL('x++', 6)} ${padL('m_KK,1', 10)} ${padL('m_G,1', 10)} ${padL('dT_bare', 8)} ${padL('dT_c1L', 8)} ${padL('dS_6pi', 8)} ${padL('LHC', 4)} ${padL('Bare', 5)} ${padL('Cust', 5)} ${padL('Save?', 5)} ${padL('D_v', 8)} ${padL('RedVsGUT', 10)}`,
    )
    for (const r of rows) {
      console.log(
        `${padL(`${r.deltaD}`, 3)} ` +
          `${padL(r.kL.toFixed(2), 6)} ` +
          `${padL(formatGeV(r.mIrGeV), 10)} ` +
          `${padL(r.besselSpin1PlusPlus.toFixed(3), 6)} ` +
          `${padL(formatGeV(r.mKkGluonGeV), 10)} ` +
          `${padL(formatGeV(r.mKkGravitonGeV), 10)} ` +
          `${padL(r.deltaTBareNonCustodial < 1e3 ? r.deltaTBareNonCustodial.toFixed(4) : r.deltaTBareNonCustodial.toExponential(1), 8)} ` +
          `${padL(r.deltaTCustodialOneLoop.toExponential(1), 8)} ` +
          `${padL(r.deltaSConservative6Pi < 1e3 ? r.deltaSConservative6Pi.toFixed(4) : r.deltaSConservative6Pi.toExponential(1), 8)} ` +
          `${padL(r.passesLhcDirectKkGluon ? 'OK' : 'NO', 4)} ` +
          `${padL(r.passesBareEwpt ? 'OK' : 'NO', 5)} ` +
          `${padL(r.passesCustodialEwptConservative ? 'OK' : 'NO', 5)} ` +
          `${padL(r.custodialSavesThisDepth ? 'YES' : '-', 5)} ` +
          `${padL(r.fineTuningVev2RatioSq < 1e5 ? r.fineTuningVev2RatioSq.toFixed(0) : r.fineTuningVev2RatioSq.toExponential(1), 8)} ` +
          `${padL(r.tuningReductionVs4dGut.toExponential(2), 10)}`,
      )
    }
  }

  console.log('\n[1B] EXACT GOLDBERGER-WISE O(1) STABILIZATION ON {3,3,3,4,3} (k * d_cell = ln(phi^2) = 0.96242)')
  console.log(
    `${padL('dD', 3)} ${padL('kL', 6)} ${padL('vUV/vIR', 7)} ${padL('eps_an', 8)} ${padL('mPhi/k', 7)} ${padL('eps_cal', 8)} ${padL('mCal/k', 7)} ${padL('dD_an', 7)} ${padL('dD_cal', 7)} ${padL('|grad|', 9)} ${padL('detH>0', 6)} ${padL('m_rad(k)', 10)} ${padL('m_rad(MPl)', 10)}`,
  )
  for (const gw of p1.goldbergerWiseRows) {
    console.log(
      `${padL(`${gw.targetDeltaD}`, 3)} ` +
        `${padL(gw.targetKL.toFixed(2), 6)} ` +
        `${padL(gw.vevRatioUvOverIr.toFixed(1), 7)} ` +
        `${padL(gw.analyticEpsilonGw.toFixed(5), 8)} ` +
        `${padL(gw.exactMPhiOverK.toFixed(4), 7)} ` +
        `${padL(gw.exactCalibratedEpsilonGw.toFixed(5), 8)} ` +
        `${padL(gw.calibratedMPhiOverK.toFixed(4), 7)} ` +
        `${padL(gw.numericMinimumAtAnalyticDeltaD.toFixed(3), 7)} ` +
        `${padL(gw.numericMinimumAtCalibratedDeltaD.toFixed(3), 7)} ` +
        `${padL(gw.numericGradNorm.toExponential(1), 9)} ` +
        `${padL(gw.positiveDefiniteMinimum ? 'YES' : 'NO', 6)} ` +
        `${padL(formatGeV(gw.radionMassAtKAnchorGeV), 10)} ` +
        `${padL(formatGeV(gw.radionMassAtMPlAnchorGeV), 10)}`,
    )
  }

  console.log('\n[1C] HOLOGRAPHIC RG EQUIVALENCE & 2-LOOP UNIFICATION COMPATIBILITY ACROSS THROAT ARCHITECTURES')
  console.log(
    `${padR('Architecture', 52)} ${padL('M_PS(GeV)', 10)} ${padL('M_GUT(GeV)', 10)} ${padL('a_G^-1', 7)} ${padL('Spread', 7)} ${padL('dSin2%', 8)} ${padL('MPl^2x', 7)} ${padL('Unif?', 5)}`,
  )
  for (const hr of p1.holographicRgRows) {
    console.log(
      `${padR(hr.architectureLabel, 52)} ` +
        `${padL(hr.mPsSolvedGeV.toExponential(2), 10)} ` +
        `${padL(hr.mGutSolvedGeV.toExponential(2), 10)} ` +
        `${padL(hr.alphaGutInvAtGut.toFixed(2), 7)} ` +
        `${padL(hr.unificationSpreadAtGut.toFixed(3), 7)} ` +
        `${padL(hr.deltaSin2ThetaWPercent.toFixed(2), 8)} ` +
        `${padL(hr.planckMassShiftFactor.toFixed(4), 7)} ` +
        `${padL(hr.preservesUnification ? 'YES' : 'NO', 5)}`,
    )
    console.log(
      `   loop_SU3=${hr.bulkLoopExpansionSU3.toFixed(3)} | loop_SO10=${hr.bulkLoopExpansionSO10.toFixed(3)} | holoRG_1L_err=${hr.holographicRg1LoopMaxErr.toExponential(1)} | ${hr.verdict}`,
    )
  }

  console.log('\n[1D] PROTON DECAY & FLAVOR (K_L -> mu e, RS-GIM epsilon_K) AUDIT ON TeV IR BRANE')
  console.log(
    `${padR('Scenario', 58)} ${padL('c', 5)} ${padL('f_IR', 9)} ${padL('Lambda_eff', 11)} ${padL('tau_p(yr)', 11)} ${padL('SK?', 4)} ${padL('K->ue', 5)}`,
  )
  for (const pd of p1.protonDecayRows) {
    console.log(
      `${padR(pd.scenarioLabel, 58)} ` +
        `${padL(pd.bulkMassParamC.toFixed(2), 5)} ` +
        `${padL(pd.irWavefunctionProfileF.toExponential(2), 9)} ` +
        `${padL(pd.effectiveDim6ScaleGeV.toExponential(2), 11)} ` +
        `${padL(pd.protonLifetimeYears.toExponential(2), 11)} ` +
        `${padL(pd.passesSuperK ? 'OK' : 'NO', 4)} ` +
        `${padL(pd.passesKaonMuE ? 'OK' : 'NO', 5)}`,
    )
    console.log(`   ${pd.verdict}`)
  }

  console.log('\n======================================================================================================================')
  console.log('TEST 2: CURVED HYPERBOLIC FIELD-SPACE (H^2) RAPID-TURN QUINTESSENCE & N-FLATION VS STRONG SINGLE-INSTANTON WGC')
  console.log('======================================================================================================================')

  const pa = p2.poincareAudit
  console.log('\n[2A] POINCARE H^2 (K = -3 ln(2 Im tau)) FUNDAMENTAL DOMAIN F & FLAT-1D BARE M_96 BASELINE')
  console.log(
    `  K = -${pa.kahlerAlpha} ln(2 Im tau) => L = sqrt(3/2) M_Pl,red = ${pa.curvatureRadiusLOverMPlRed.toFixed(6)} M_Pl,red | R_field = ${pa.ricciScalarRFieldMPlSq.toFixed(4)} M_Pl,red^{-2}`,
  )
  console.log(
    `  SL(2,Z) fundamental domain F: y >= sqrt(3)/2 = ${pa.fundamentalDomainMinY.toFixed(6)} => max stretch vs y=1: ${pa.maxMetricStretchOverY1.toFixed(4)}x | max L/y = sqrt(2) = ${pa.maxLOverYMinMPlRed.toFixed(6)} M_Pl,red`,
  )
  console.log(
    `  Bare M_96 BPST: S_IR = ${pa.bareM96SIr.toFixed(3)} | f_WGC = ${pa.bareM96FWgcOverMPlRed.toExponential(4)} M_Pl,red | Lambda^4 = ${pa.bareM96LambdaInst4GeV4.toExponential(3)} GeV^4 | m/H0 = ${pa.bareM96MassOverH0.toFixed(1)}`,
  )
  console.log(
    `  Required boost: ${pa.requiredFEffBoostFactor.toFixed(1)}x => inside F shortfall = ${pa.shortfallFactorInsideFundamentalDomain.toFixed(1)}x (SHARP NO-GO) | holo S(y)*f(y)=L err=${pa.holomorphicInstantonProductMaxErr.toExponential(1)}`,
  )
  console.log(
    `  Flat 1D bare f_WGC RK4: Omega_phi(0)=${pa.flat1DBareM96OmegaToday.toExponential(2)}, w(0)=${pa.flat1DBareM96WToday.toFixed(3)} (DARK MATTER FAIL) | Clockwork ref: Omega=${pa.flat1DClockworkRefOmegaToday.toFixed(4)}, w=${pa.flat1DClockworkRefWToday.toFixed(4)}`,
  )

  console.log('\n[2B] EXACT 2-FIELD CURVED-MANIFOLD POLAR H^2 FRIEDMANN + COVARIANT GEODESIC ADAPTIVE RK4 (z = 10,000 -> 0)')
  console.log(
    `${padR('Scenario', 50)} ${padL('L/MPl', 8)} ${padL('r_max', 6)} ${padL('ds_geo', 7)} ${padL('|dV|/V', 7)} ${padL('Om_0', 6)} ${padL('w(0)', 7)} ${padL('OmT/H', 8)} ${padL('m_eff^2/H2', 11)} ${padL('c_s^2', 8)} ${padL('Cont', 8)} ${padL('Fren', 8)}`,
  )
  for (const s of p2.curvedFieldScenarios) {
    console.log(
      `${padR(s.label, 50)} ` +
        `${padL(s.curvatureRadiusLOverMPlRed.toExponential(1), 8)} ` +
        `${padL(s.radialExcursionMaxMPl.toFixed(3), 6)} ` +
        `${padL(s.geodesicLengthDeltaSMPl.toFixed(3), 7)} ` +
        `${padL(s.potentialSteepnessGradVOverVToday.toFixed(1), 7)} ` +
        `${padL(s.omegaPhiToday.toFixed(3), 6)} ` +
        `${padL(s.wAtToday.toFixed(3), 7)} ` +
        `${padL(s.omegaTurnOverHToday < 1e4 ? s.omegaTurnOverHToday.toFixed(1) : s.omegaTurnOverHToday.toExponential(1), 8)} ` +
        `${padL(Math.abs(s.mEffSqOverH2Today) < 1e4 ? s.mEffSqOverH2Today.toFixed(1) : s.mEffSqOverH2Today.toExponential(2), 11)} ` +
        `${padL(s.soundSpeedSqCs2Today.toFixed(3), 8)} ` +
        `${padL(s.maxContinuityResidual.toExponential(1), 8)} ` +
        `${padL(s.maxFrenetSerretErr.toExponential(1), 8)}`,
    )
    console.log(
      `   alpha_eff=${s.effectiveKahlerAlpha.toExponential(2)} | Lambda_NLSM=${s.curvatureEftCutoffGeV.toExponential(2)} GeV | SDC(1/sqrt6,1/sqrt2)=${s.sdcTowerDropAlphaSqrt6.toExponential(2)},${s.sdcTowerDropAlphaSqrt2.toExponential(2)} | steps=${s.adaptiveStepsTaken} | ${s.verdict}`,
    )
  }

  console.log('\n[2C] ASSISTED / FRACTAL N-AXION N-FLATION & EXACT CONVEX-HULL WGC ALGEBRAIC CANCELLATION')
  console.log(
    `${padL('N', 8)} ${padL('f_eff(uncon)', 13)} ${padL('Lambda_sp(GeV)', 15)} ${padL('L_sp/M_GUT', 11)} ${padL('V_N/rho_obs', 12)} ${padL('R_CH=1/rtN', 11)} ${padL('rtN*R_CH', 10)} ${padL('CancelErr', 10)} ${padL('f_CH/MPl', 10)}`,
  )
  for (const nf of p2.nFlationRows) {
    console.log(
      `${padL(`${nf.axionCountN}`, 8)} ` +
        `${padL(nf.unconstrainedFEffOverMPlRed.toFixed(4), 13)} ` +
        `${padL(nf.speciesScaleGeV.toExponential(3), 15)} ` +
        `${padL(nf.speciesScaleOverMgut.toFixed(2), 11)} ` +
        `${padL(nf.potentialHeightRatioToObserved.toExponential(2), 12)} ` +
        `${padL(nf.convexHullInradiusRCh.toExponential(3), 11)} ` +
        `${padL(nf.maxFEffUnderConvexHullOverFWgc.toFixed(6), 10)} ` +
        `${padL(nf.cancellationExactErr.toExponential(1), 10)} ` +
        `${padL(nf.convexHullMaxFEffOverMPlRed.toExponential(3), 10)}`,
    )
  }
  console.log(
    `  Contrast with {3,3,3,4,3} Clockwork (K=7, dD=6): f_eff(Convex-Hull WGC) = ${p2.clockworkComparisonK7FEffConvexHull.toFixed(4)} M_Pl,red | ` +
      `Lambda_sp = ${p2.clockworkComparisonK7SpeciesOverMgut.toFixed(1)}x M_GUT | Strong Single-Instanton WGC still violated by ${p2.clockworkComparisonK7StrongWgcViolation.toFixed(1)}x`,
  )

  // -----------------------------------------------------------------------------------------------
  // FAIL-CLOSED MATHEMATICAL & PHYSICAL INVARIANTS
  // -----------------------------------------------------------------------------------------------
  assertExact(
    Math.abs(GOLDEN_WARP_Q - (3 + Math.sqrt(5)) / 2) < 1e-14 &&
      Math.abs(GOLDEN_WARP_Q * GOLDEN_WARP_STEP_W - 1) < 1e-15 &&
      Math.abs(GOLDEN_CELL_LOG_STEP - Math.log(GOLDEN_RATIO_PHI * GOLDEN_RATIO_PHI)) < 1e-15,
    'Golden-ratio warp identities failed',
  )
  assertExact(
    p1.besselJ0ZeroError < 1e-14 && p1.besselJ1ZeroError < 1e-14,
    `Bessel zero precision failed: J0=${p1.besselJ0ZeroError}, J1=${p1.besselJ1ZeroError}`,
  )

  // Check exact RS1 Bessel root x_{(+,+)} ~ 2.45 and graviton root 3.8317 at Delta_D = 34 (k-anchor)
  const kRow34 = p1.depthLadderRows.find((r) => r.anchorId === 'CURVATURE_K_0231_MPL' && r.deltaD === 34)!
  const mPlRow35 = p1.depthLadderRows.find((r) => r.anchorId === 'REDUCED_PLANCK_MPL' && r.deltaD === 35)!
  assertExact(
    Math.abs(kRow34.besselSpin1PlusPlus - 2.4516) < 0.005 &&
      Math.abs(kRow34.besselSpin2Graviton - BESSEL_J1_FIRST_ZERO) < 1e-10,
    `RS1 Bessel roots out of range at Delta_D=34: x++=${kRow34.besselSpin1PlusPlus}, xG=${kRow34.besselSpin2Graviton}`,
  )
  assertExact(
    kRow34.custodialSavesThisDepth &&
      mPlRow35.custodialSavesThisDepth &&
      kRow34.deltaTCustodialTree === 0 &&
      kRow34.tuningReductionVs4dGut > 1e24 &&
      kRow34.fineTuningVev2RatioSq > 100,
    `Custodial SO(5) protection or honest little-hierarchy tuning check failed: k34=${JSON.stringify(kRow34)}`,
  )
  assertExact(
    p1.kAnchorSweetSpotDeltaD === 34 && p1.mPlAnchorSweetSpotDeltaD === 35 && p1.spectralAnchorSweetSpotDeltaD === 34,
    `Unexpected sweet-spot depths: k=${p1.kAnchorSweetSpotDeltaD}, spec=${p1.spectralAnchorSweetSpotDeltaD}, MPl=${p1.mPlAnchorSweetSpotDeltaD}`,
  )

  // Goldberger-Wise exact numerical stabilization check
  for (const gw of p1.goldbergerWiseRows) {
    assertExact(
      gw.naturalO1BulkMass &&
        gw.positiveDefiniteMinimum &&
        gw.numericGradNorm < 1e-10 &&
        Math.abs(gw.numericMinimumAtCalibratedDeltaD - gw.targetDeltaD) < 1e-6,
      `Goldberger-Wise numerical minimization failed at dD=${gw.targetDeltaD}: grad=${gw.numericGradNorm}, dD_cal=${gw.numericMinimumAtCalibratedDeltaD}`,
    )
  }

  // Holographic RG equivalence & architecture audits
  const archBranched = p1.holographicRgRows.find((r) => r.architectureId === 'ARCH_A_BRANCHED_MULTI_THROAT')!
  const archLrNaive = p1.holographicRgRows.find((r) => r.architectureId === 'ARCH_D_NAIVE_LR_PARITY_TEV_BULK')!
  const archSu2rBulk = p1.holographicRgRows.find((r) => r.architectureId === 'ARCH_C_NESTED_UV_BROKEN_SU2R_BULK')!
  assertExact(
    archBranched.holographicRg1LoopMaxErr < 1e-12 &&
      archBranched.preservesUnification &&
      Math.abs(archBranched.deltaSin2ThetaWPercent) < 0.05 &&
      archLrNaive.mPsSolvedGeV > 1e21 &&
      !archSu2rBulk.preservesUnification,
    `Holographic RG / unification architecture invariants failed`,
  )

  // Proton decay: localization-only c=0.65 MUST fail Super-K; Pati-Salam / B-protected multi-throat MUST pass
  const pdLocOnly = p1.protonDecayRows[3]!
  const pdProtected = p1.protonDecayRows[5]!
  assertExact(
    !pdLocOnly.passesSuperK &&
      pdLocOnly.protonLifetimeYears < 1e8 &&
      pdProtected.passesSuperK &&
      pdProtected.protonLifetimeYears > LAB_ANCHORS.superKamiokandeProtonLifetimeYears,
    `Proton decay invariant failed: locOnly=${pdLocOnly.protonLifetimeYears}, protected=${pdProtected.protonLifetimeYears}`,
  )

  // Poincare H^2 fundamental-domain & flat-1D baseline invariants
  assertExact(
    Math.abs(pa.maxLOverYMinMPlRed - Math.SQRT2) < 1e-14 &&
      pa.holomorphicInstantonProductMaxErr < 1e-14 &&
      pa.shortfallFactorInsideFundamentalDomain > 150 &&
      pa.flat1DBareM96OmegaToday < 0.05 &&
      pa.flat1DClockworkRefOmegaToday > 0.60 &&
      pa.flat1DClockworkRefWToday < -0.92,
    `Poincare / flat-1D invariants failed: L/ymin=${pa.maxLOverYMinMPlRed}, bareOm=${pa.flat1DBareM96OmegaToday}`,
  )

  // Curved 2-field adaptive RK4 invariants: conservation, Frenet-Serret, and honest trap detections
  for (const s of p2.curvedFieldScenarios) {
    assertExact(
      s.maxContinuityResidual < 5e-4 &&
        s.maxFrenetSerretErr < 1e-10 &&
        !s.evadesAllSwamplandAndStabilityTraps,
      `Curved 2-field invariant failed for ${s.scenarioId}: cont=${s.maxContinuityResidual}, frenet=${s.maxFrenetSerretErr}, evades=${s.evadesAllSwamplandAndStabilityTraps}`,
    )
  }
  const s1 = p2.curvedFieldScenarios.find((s) => s.scenarioId === 'S1_NATIVE_L_METRIC_STRETCH_SDC')!
  const s2 = p2.curvedFieldScenarios.find((s) => s.scenarioId === 'S2_NATIVE_L_UNPINNED_RAPID_TURN')!
  const s3 = p2.curvedFieldScenarios.find((s) => s.scenarioId === 'S3_HUBBLE_FRICTION_WIPEOUT')!
  const s4 = p2.curvedFieldScenarios.find((s) => s.scenarioId === 'S4_SMALL_L_EXP_RAPID_TURN_MOD')!
  const s5 = p2.curvedFieldScenarios.find((s) => s.scenarioId === 'S5_STRONG_WGC_STEEP_RAPID_TURN')!
  const s7 = p2.curvedFieldScenarios.find((s) => s.scenarioId === 'S7_SMALL_L_STIFF_WALL_STABLE')!

  assertExact(
    s1.achievesDarkEnergy && s1.radialExcursionMaxMPl > 7.5 && s1.sdcTowerDropAlphaSqrt2 < 0.01,
    `S1 SDC boundary failed: om=${s1.omegaPhiToday}, r=${s1.radialExcursionMaxMPl}`,
  )
  assertExact(
    !s2.achievesDarkEnergy,
    `S2 native L=sqrt(3/2) unpinned rapid turn should fail DE: om=${s2.omegaPhiToday}, w=${s2.wAtToday}`,
  )
  assertExact(
    s3.omegaTurnOverHToday < 1e-8 && Math.abs(s3.wAtToday + 1) < 1e-6,
    `S3 Hubble-friction wipeout check failed: omT=${s3.omegaTurnOverHToday}, w=${s3.wAtToday}`,
  )
  assertExact(
    s4.achievesDarkEnergy && s4.omegaTurnOverHToday > 10 && s4.tachyonicInstability && s4.soundSpeedSqCs2Today < 0,
    `S4 rapid-turn tachyonic trap failed: om=${s4.omegaPhiToday}, w=${s4.wAtToday}, omT=${s4.omegaTurnOverHToday}, cs2=${s4.soundSpeedSqCs2Today}`,
  )
  assertExact(
    s5.achievesDarkEnergy &&
      s5.potentialSteepnessGradVOverVToday > 200 &&
      s5.omegaTurnOverHToday > 100 &&
      s5.tachyonicInstability &&
      s5.soundSpeedSqCs2Today < 0 &&
      s5.curvatureEftCutoffGeV < LAB_ANCHORS.warpedDeltaD5GutScaleGeV,
    `S5 Strong-WGC rapid-turn trap failed: om=${s5.omegaPhiToday}, w=${s5.wAtToday}, grad=${s5.potentialSteepnessGradVOverVToday}, cs2=${s5.soundSpeedSqCs2Today}`,
  )
  assertExact(
    s7.achievesDarkEnergy &&
      s7.potentialSteepnessGradVOverVToday > 5 &&
      s7.omegaTurnOverHToday > 50 &&
      !s7.tachyonicInstability &&
      Math.abs(s7.soundSpeedSqCs2Today - 0.2) < 0.02 &&
      s7.effectiveKahlerAlpha < 1e-4,
    `S7 steep monotonic wall stability check failed: om=${s7.omegaPhiToday}, w=${s7.wAtToday}, grad=${s7.potentialSteepnessGradVOverVToday}, omT=${s7.omegaTurnOverHToday}, cs2=${s7.soundSpeedSqCs2Today}`,
  )

  // N-flation exact Convex-Hull WGC cancellation invariant
  for (const nf of p2.nFlationRows) {
    assertExact(
      nf.cancellationExactErr < 1e-14 &&
        Math.abs(nf.convexHullMaxFEffOverMPlRed - pa.bareM96FWgcOverMPlRed) < 1e-15,
      `N-flation convex-hull WGC cancellation failed at N=${nf.axionCountN}: err=${nf.cancellationExactErr}`,
    )
  }
  const nf105k = p2.nFlationRows[p2.nFlationRows.length - 1]!
  assertExact(
    nf105k.speciesScaleOverMgut > 0.9 && nf105k.speciesScaleOverMgut < 1.2 && nf105k.potentialHeightRatioToObserved > 5e4,
    `N=104,937 species scale / potential overshoot check failed: L_sp/M_GUT=${nf105k.speciesScaleOverMgut}`,
  )

  const elapsedSec = ((performance.now() - t0) / 1000).toFixed(2)
  console.log(`\nALL FAIL-CLOSED INVARIANTS PASSED (0 failures) in ${elapsedSec} s.`)
}

main()
