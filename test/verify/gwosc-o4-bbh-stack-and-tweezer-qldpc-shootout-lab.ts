// =================================================================================================
// VERIFIER: EXPANDED REAL PUBLIC GWOSC O1-O4 BBH COHERENT ECHO & QUARTIC DISPERSION STACK
// AND PHYSICAL OPTICAL-TWEEZER HEATING WALL-CLOCK LOGICAL LIFETIME SHOOTOUT LAB
// =================================================================================================
//
// Strictly offline (reads SHA-256-pinned real public GWOSC O1-O4 strain stack), strictly
// deterministic (explicit-seed SplitMix64 PRNG only; zero Math.random(), zero Date.now()),
// fail-closed across every algebraic, numerical, statistical, and physical control gate,
// runtime budget < 15 s.
//
// Usage:
//   npx tsx test/verify/gwosc-o4-bbh-stack-and-tweezer-qldpc-shootout-lab.ts
// =================================================================================================

import {
  BASELINE_4BBH_A95_REL,
  BASELINE_4BBH_EQG4_EV,
  NOMINAL_T2_S,
  NOMINAL_TRAP_FREQ_HZ,
  PIN_GWOSC_O1_O4_STACK_SHA256,
  analyticLogicalErrorBreakdown,
  build4DTernaryMdsProductCode,
  build4DTernaryToricCode,
  buildIbmGrossBB144Code,
  buildRotatedSurfaceCode,
  clopperPearsonUpper,
  evaluateHardwareShuttleCycle,
  hasDecodingFailure,
  hasNonzeroSyndrome,
  nrFinalSpinHbr2016Aligned,
  perLogicalErrorRate,
  runGwoscO4BbhStackAndTweezerQldpcShootoutLab,
} from '../../code/physics/gwosc-o4-bbh-stack-and-tweezer-qldpc-shootout-lab'

let passedAssertions = 0
let failedAssertions = 0

function assert(condition: boolean, message: string): void {
  if (!condition) {
    console.error(`FAIL-CLOSED ASSERTION FAILED: ${message}`)
    failedAssertions += 1
    return
  }
  passedAssertions += 1
}

function assertAllFiniteRecursive(value: unknown, path: string): void {
  if (typeof value === 'number') {
    assert(Number.isFinite(value), `Non-finite number at ${path}: ${String(value)}`)
    return
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) {
      assertAllFiniteRecursive(value[i], `${path}[${i}]`)
    }
    return
  }
  if (value !== null && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      assertAllFiniteRecursive(v, `${path}.${k}`)
    }
  }
}

function fmt(val: number, digits = 4): string {
  return val.toFixed(digits)
}

function sci(val: number, digits = 3): string {
  return val.toExponential(digits)
}

function main(): void {
  const t0 = performance.now()
  const lab = runGwoscO4BbhStackAndTweezerQldpcShootoutLab()
  const elapsedS = (performance.now() - t0) / 1000.0
  const { experiment1GwoscStack: exp1, experiment2TweezerShootout: exp2, disclosure } = lab

  console.log('====================================================================================================')
  console.log('EXPANDED REAL PUBLIC GWOSC O1-O4 BBH COHERENT STACK & OPTICAL-TWEEZER qLDPC SHOOTOUT LAB')
  console.log('====================================================================================================')
  console.log(`Offline wall runtime: ${fmt(elapsedS, 3)} s (budget < 15.0 s)`)

  // -----------------------------------------------------------------------------------------------
  // EXPERIMENT 1 OUTPUT & ASSERTIONS
  // -----------------------------------------------------------------------------------------------
  console.log('\n--- EXPERIMENT 1: REAL PUBLIC GWOSC O1-O4 COINCIDENT H1+L1 BBH ECHO & QUARTIC DISPERSION STACK ---')
  console.log(`Archive SHA-256: ${exp1.archiveSha256}`)
  console.log(`Archive size: ${exp1.archiveBytes} bytes (${fmt(exp1.archiveBytes / (1024 * 1024), 3)} MB <= 5.000 MB)`)
  console.log(
    `Events: ${exp1.eventCount} coincident H1+L1 BBH mergers | Runs: ${JSON.stringify(exp1.runCounts)} | Slides/event: ${exp1.slidesPerEvent}`,
  )
  console.log(
    `Dual-method cross-checks: max Parseval FFT-vs-Time relErr = ${sci(exp1.maxParsevalRelErrorAcrossStack, 2)} (< 1e-10) | ` +
      `max SNR diff = ${sci(exp1.maxParsevalSnrDiffAcrossStack, 2)} | max FRW D_4(z) 200-vs-400 step relErr = ${sci(exp1.maxFrwStepConvRelError, 2)}`,
  )
  console.log(
    '\nEvent            | Run | SpinSrc | z    | M_f,det | a_f   | f_220Hz | tau220ms | dtEchoMs | PkOffMs | Echoes | NetPkSig | T_echo | p_emp  | A_95_ev | E_QG4 [eV]',
  )
  for (const ev of exp1.events) {
    const spinTag = ev.finalSpinSource === 'gwosc_pe' ? 'gwoscPE' : 'hbr2016'
    const echoStr = `${ev.echoesInWindowMin}-${ev.echoesInWindowMax}${ev.combComplete ? '' : '*'}`
    console.log(
      `${ev.name.padEnd(16)} | ${ev.run.padEnd(3)} | ${spinTag.padEnd(7)} | ${fmt(ev.redshift, 2).padStart(4)} | ` +
        `${fmt(ev.mFinalDetMsun, 1).padStart(7)} | ${fmt(ev.finalSpin, 3).padStart(5)} | ${fmt(ev.f220Hz, 1).padStart(7)} | ` +
        `${fmt(ev.tau220Ms, 2).padStart(8)} | ${fmt(ev.dtEchoMs, 1).padStart(8)} | ${fmt(ev.mergerPeakOffsetFromTcMs, 1).padStart(7)} | ` +
        `${echoStr.padStart(6)} | ${fmt(ev.mergerNetPeakSigma, 2).padStart(8)} | ` +
        `${fmt(ev.echoOnSourceSnr, 3).padStart(6)} | ${fmt(ev.echoEmpiricalP, 4).padStart(6)} | ${fmt(ev.echoAmp95ClEvent, 4).padStart(7)} | ${ev.dispEqg4LowerEv === null ? 'post-ISCO' : sci(ev.dispEqg4LowerEv, 2)}`,
    )
  }

  console.log('\nCoherent Multi-Event Echo Stack Summary (Full 26-BBH Stack):')
  console.log(
    `  Stouffer Z_stack (SNR-weighted) = ${fmt(exp1.echoStoufferZWeighted, 4)} (one-sided p = ${fmt(exp1.echoStoufferPOneSidedWeighted, 4)}) | ` +
      `Z_stack (equal-weight) = ${fmt(exp1.echoStoufferZEqual, 4)}`,
  )
  console.log(
    `  Cochran Q = ${fmt(exp1.echoCochranQ, 4)} (df = ${exp1.echoCochranDf}) | Higgins I^2 = ${fmt(exp1.echoHigginsISquared, 4)}`,
  )
  console.log(
    `  Stacked excess T_stack_obs = ${fmt(exp1.echoStackedObservedExcess, 4)} | Null mean = ${fmt(exp1.echoStackedNullMean, 4)} +/- ${fmt(exp1.echoStackedNullStd, 4)} | ` +
      `Null median = ${fmt(exp1.echoStackedNullMedian, 4)} | Null 95% = ${fmt(exp1.echoStackedNull95Pct, 4)} | Empirical p = ${fmt(exp1.echoStackedEmpiricalP, 4)} | echoDetected = ${String(exp1.echoDetected)}`,
  )
  console.log(
    `  Power-constrained A_95_stack (threshold max(obs, med)=${fmt(exp1.echoA95StackObsThreshold, 4)}) = ${fmt(exp1.echoA95StackObs, 5)} | ` +
      `A_95_stack (vs null 95%) = ${fmt(exp1.echoA95StackVsNull95, 5)} | ` +
      `Improvement over 4-BBH baseline (${fmt(BASELINE_4BBH_A95_REL, 5)}): ${fmt(exp1.echoA95ImprovementOver4Bbh, 2)}x`,
  )
  console.log(
    `  Tightest single-event A_95 = ${fmt(exp1.echoTightestSingleEventA95, 5)} (${exp1.echoTightestSingleEventName})`,
  )
  const cc = exp1.combCompleteEchoStack
  console.log(
    `  Comb-complete sub-stack (echoesInWindowMin >= 3, ${cc.eventCount}/${exp1.eventCount} BBHs): ` +
      `Z_weighted = ${fmt(cc.stoufferZWeighted, 4)} (p = ${fmt(cc.stoufferPOneSidedWeighted, 4)}) | ` +
      `T_obs = ${fmt(cc.stackedObservedExcess, 4)} (p_emp = ${fmt(cc.stackedEmpiricalP, 4)}) | ` +
      `power-constrained A_95 = ${fmt(cc.a95StackObs, 5)} (vs null 95%: ${fmt(cc.a95StackVsNull95, 5)})`,
  )

  console.log('\nCoherent Multi-Event Quartic O(E^4 / M_Pl^4) Dispersion Stack Summary (Strict TaylorF2 Inspiral f <= f_ISCO):')
  console.log(
    `  Inspiral-valid BBHs (f_ISCO >= 48 Hz): ${exp1.dispInspiralEligibleCount}/${exp1.eventCount} ` +
      `(${exp1.dispPostIscoExcludedCount} heavy post-ISCO IMBHs excluded from inspiral-only TaylorF2)`,
  )
  console.log(
    `  Pooled alpha_4 = ${sci(exp1.dispAlpha4PooledHat, 3)} +/- ${sci(exp1.dispAlpha4PooledSe, 3)} (Z = ${fmt(exp1.dispAlpha4PooledZ, 3)}) | ` +
      `log10(|alpha_4|_95) = ${fmt(exp1.dispAlpha4Pooled95UpperLog10, 4)} | Cochran Q_4 = ${fmt(exp1.dispCochranQ4, 3)} (df = ${exp1.dispCochranDf4})`,
  )
  console.log(
    `  Stacked E_QG,4 (95% CL lower) = ${sci(exp1.dispEqg4StackedLowerEv, 4)} eV (${sci(exp1.dispEqg4StackedLowerGev, 4)} GeV)`,
  )
  console.log(
    `  Improvement over true ${exp1.dispO1O2All5InspiralCount}-event O1-O2 inspiral-valid baseline (${sci(exp1.dispEqg4O1O2InspiralBaselineEv, 3)} eV): ${fmt(exp1.dispEqg4ImprovementOverO1O2Inspiral, 2)}x | ` +
      `vs legacy 2-event {GW150914,GW170814} subset (${sci(exp1.dispEqg4Legacy2EventSubsetEv, 3)} eV): ${fmt(exp1.dispEqg4ImprovementOverLegacy2EventSubset, 2)}x | ` +
      `vs legacy mixed 4-BBH (${sci(BASELINE_4BBH_EQG4_EV, 3)} eV): ${fmt(exp1.dispEqg4RatioVsLegacyMixed4Bbh, 2)}x`,
  )
  console.log(
    `  Pooled alpha_2 = ${sci(exp1.dispAlpha2PooledHat, 3)} +/- ${sci(exp1.dispAlpha2PooledSe, 3)} | ` +
      `Stacked E_QG,2 (95% CL lower) = ${sci(exp1.dispEqg2StackedLowerEv, 4)} eV | D_4 O(1) null-consistent = ${String(exp1.dispD4Alpha1ConsistentWithNull)}`,
  )

  console.log('\nExperiment 1 Paired Controls:')
  console.log(
    `  [Positive Injection Control] A_inj = ${fmt(exp1.positiveInjectionControl.injectedAmplitudeRel, 3)} -> ` +
      `stacked Z = ${fmt(exp1.positiveInjectionControl.stackedInjZSigma, 2)} sigma (p_emp = ${fmt(exp1.positiveInjectionControl.stackedInjEmpiricalP, 4)}) | ` +
      `recovered A_hat = ${fmt(exp1.positiveInjectionControl.recoveredAmplitudeRel, 4)} (relErr = ${fmt(exp1.positiveInjectionControl.recoveryRelError * 100, 2)}%)`,
  )
  console.log(
    `  [Off-Source Null Control] stacked excess = ${fmt(exp1.offSourceNullControl.stackedNullCtrlExcess, 4)} | ` +
      `Z_weighted = ${fmt(exp1.offSourceNullControl.stackedNullCtrlZWeighted, 4)} | p_emp = ${fmt(exp1.offSourceNullControl.stackedNullCtrlEmpiricalP, 4)} | ` +
      `falseDetection = ${String(exp1.offSourceNullControl.falseDetectionTriggered)}`,
  )

  // Fail-closed Experiment 1 assertions
  assert(exp1.archiveSha256 === PIN_GWOSC_O1_O4_STACK_SHA256, 'Archive SHA-256 matches pin')
  assert(exp1.archiveBytes <= 5_000_000, `Archive bytes ${exp1.archiveBytes} <= 5,000,000`)
  assert(exp1.eventCount >= 20 && exp1.eventCount <= 32, `Event count ${exp1.eventCount} in [20, 32]`)
  assert((exp1.runCounts['O1'] ?? 0) >= 1, 'Includes O1 events')
  assert((exp1.runCounts['O2'] ?? 0) >= 4, 'Includes O2 events')
  assert((exp1.runCounts['O3a'] ?? 0) >= 4, 'Includes O3a events')
  assert((exp1.runCounts['O3b'] ?? 0) >= 3, 'Includes O3b events')
  assert((exp1.runCounts['O4a'] ?? 0) >= 3, 'Includes O4a events')
  assert((exp1.runCounts['O4b'] ?? 0) >= 3, 'Includes O4b events')
  assert(exp1.slidesPerEvent === 500, '500 deterministic time-slides per event')
  assert(exp1.maxParsevalRelErrorAcrossStack < 1e-10, `Parseval FFT-vs-Time relErr < 1e-10 (got ${exp1.maxParsevalRelErrorAcrossStack})`)
  assert(exp1.maxParsevalSnrDiffAcrossStack < 1e-10, `Parseval SNR diff < 1e-10 (got ${exp1.maxParsevalSnrDiffAcrossStack})`)
  assert(exp1.maxFrwStepConvRelError < 1e-11, `FRW D_4(z) Simpson 200-vs-400 step conv < 1e-11 (got ${exp1.maxFrwStepConvRelError})`)

  // Verify Hofmann-Barausse-Rezzolla (2016, ApJL 825, L19, M3J3) aligned-spin NR anchor points & Kerr bound
  const hbrEqZero = nrFinalSpinHbr2016Aligned(30, 30, 0)
  const hbrEqPlus1 = nrFinalSpinHbr2016Aligned(30, 30, 1)
  const hbrEqMinus1 = nrFinalSpinHbr2016Aligned(30, 30, -1)
  assert(Math.abs(hbrEqZero - 0.68646) < 0.001, `HBR2016 a_f(0.25, 0) = ${hbrEqZero} matches NR 0.68646`)
  assert(Math.abs(hbrEqPlus1 - 0.9516) < 0.002, `HBR2016 a_f(0.25, +1) = ${hbrEqPlus1} matches NR ~0.9516`)
  assert(Math.abs(hbrEqMinus1 - 0.346) < 0.015, `HBR2016 a_f(0.25, -1) = ${hbrEqMinus1} matches NR ~0.346-0.357`)
  let hbrMaxAbs = 0
  for (let qi = 1; qi <= 20; qi++) {
    const q = qi * 0.05
    for (let ci = -10; ci <= 10; ci++) {
      const chi = ci * 0.099
      const af = nrFinalSpinHbr2016Aligned(1.0, q, chi)
      if (Math.abs(af) > hbrMaxAbs) hbrMaxAbs = Math.abs(af)
    }
  }
  assert(hbrMaxAbs < 1.0, `HBR2016 respects Kerr extremal bound |a_f| < 1 everywhere without clamps (max=${hbrMaxAbs})`)

  for (const ev of exp1.events) {
    assert(ev.h1RawFileSha256.length === 64 && ev.l1RawFileSha256.length === 64, `${ev.name} has 64-hex raw file SHA-256`)
    assert(ev.h1RawWindowSha256.length === 64 && ev.l1RawWindowSha256.length === 64, `${ev.name} has 64-hex raw window SHA-256`)
    assert(ev.f220Hz > 40 && ev.f220Hz < 512, `${ev.name} f_220=${ev.f220Hz} Hz strictly below 512 Hz Nyquist`)
    assert(ev.tau220Ms > 1.0 && ev.tau220Ms < 50.0, `${ev.name} tau_220=${ev.tau220Ms} ms physically valid`)
    assert(ev.dtEchoMs > 100 && ev.dtEchoMs < 3000, `${ev.name} dt_echo=${ev.dtEchoMs} ms physically valid`)
    assert(Math.abs(ev.mergerLagMs) <= 10.1, `${ev.name} H1-L1 lag ${ev.mergerLagMs} ms within light-travel cone`)
    assert(ev.mergerNetPeakSigma > 4.0, `${ev.name} real whitened H1+L1 merger peak > 4 sigma (got ${ev.mergerNetPeakSigma})`)
    const reqGuardSamples = Math.round(Math.max(0.06, 5.0 * (ev.tau220Ms / 1000.0)) * 1024.0)
    assert(
      ev.postStartIdx - ev.mergerNetPeakIdx >= reqGuardSamples,
      `${ev.name} postStartIdx (${ev.postStartIdx}) strictly after netPeakIdx (${ev.mergerNetPeakIdx}) by >= ${reqGuardSamples} samples`,
    )
    assert(
      ev.postStartIdx - ev.mergerAnchorIdx >= reqGuardSamples,
      `${ev.name} postStartIdx (${ev.postStartIdx}) strictly after mergerAnchorIdx (${ev.mergerAnchorIdx}) by >= ${reqGuardSamples} samples`,
    )
    assert(ev.echoesInWindowMin >= 1 && ev.echoesInWindowMax <= 6, `${ev.name} echoesInWindow in [1, 6]`)
    assert(ev.echoEmpiricalP >= 1 / 501 && ev.echoEmpiricalP <= 1.0, `${ev.name} Phipson-Smyth p in [1/501, 1]`)
    assert(ev.echoParsevalMaxRelErr < 1e-10, `${ev.name} Parseval relErr < 1e-10`)
  }
  assert(
    exp1.echoA95StackObsThreshold === Math.max(exp1.echoStackedObservedExcess, exp1.echoStackedNullMedian),
    'Full-stack A_95 uses power-constrained threshold max(T_stack_obs, nullStackMedian)',
  )
  assert(
    cc.a95StackObsThreshold === Math.max(cc.stackedObservedExcess, cc.stackedNullMedian),
    'Comb-complete sub-stack A_95 uses power-constrained threshold max(T_obs, nullMedian)',
  )
  assert(exp1.combCompleteEventCount >= 18, `Comb-complete (>=3 echoes) event count ${exp1.combCompleteEventCount} >= 18`)
  assert(exp1.echoA95StackObs < BASELINE_4BBH_A95_REL, `Stacked power-constrained A_95 (${exp1.echoA95StackObs}) strictly improves on 4-BBH baseline (${BASELINE_4BBH_A95_REL})`)
  assert(cc.a95StackObs < BASELINE_4BBH_A95_REL, `Comb-complete sub-stack power-constrained A_95 (${cc.a95StackObs}) strictly improves on 4-BBH baseline (${BASELINE_4BBH_A95_REL})`)
  assert(
    exp1.echoA95StackVsNull95 > exp1.echoA95StackObs && exp1.echoA95StackVsNull95 < 0.05,
    `Stacked null-95% sensitivity A_95 (${exp1.echoA95StackVsNull95}) strictly exceeds power-constrained obs limit and stays < 0.05`,
  )
  assert(exp1.dispInspiralEligibleCount >= 12, `At least 12 inspiral-valid BBHs with f_ISCO >= 48 Hz (got ${exp1.dispInspiralEligibleCount})`)
  assert(exp1.dispO1O2All5InspiralCount === 5, `True O1-O2 inspiral-valid baseline has exact 5 events (got ${exp1.dispO1O2All5InspiralCount})`)
  assert(exp1.dispD4Alpha1ConsistentWithNull, `Inspiral-valid stacked quartic dispersion null-consistent (Z=${exp1.dispAlpha4PooledZ})`)
  assert(
    exp1.dispCochranQ4 / Math.max(1, exp1.dispCochranDf4) < 2.0,
    `Inspiral-valid dispersion Cochran Q_4/df < 2.0 (got ${exp1.dispCochranQ4}/${exp1.dispCochranDf4})`,
  )
  assert(
    exp1.dispEqg4StackedLowerEv > exp1.dispEqg4O1O2InspiralBaselineEv * 1.4,
    `Stacked inspiral-valid E_QG,4 (${exp1.dispEqg4StackedLowerEv} eV) improves >1.4x over 5-event O1-O2 inspiral baseline (${exp1.dispEqg4O1O2InspiralBaselineEv} eV)`,
  )
  assert(exp1.positiveInjectionControl.recoveredAbove5Sigma, `Positive injection control recovers > 5 sigma (got ${exp1.positiveInjectionControl.stackedInjZSigma})`)
  assert(exp1.positiveInjectionControl.recoveryRelError < 0.25, `Positive injection amplitude recovery error < 25% (got ${exp1.positiveInjectionControl.recoveryRelError})`)
  assert(!exp1.offSourceNullControl.falseDetectionTriggered, 'Off-source time-slide null control triggers zero false detection')

  // -----------------------------------------------------------------------------------------------
  // EXPERIMENT 2 OUTPUT & ASSERTIONS
  // -----------------------------------------------------------------------------------------------
  console.log('\n--- EXPERIMENT 2: PHYSICAL OPTICAL-TWEEZER HEATING WALL-CLOCK LOGICAL LIFETIME SHOOTOUT ---')
  console.log('\n2A. Exact Algebraic Code Verification (GF(2) & GF(3) Gaussian Elimination + Meta-Checks + Distance Provenance):')
  console.log(
    'Code ID                  | q | nData | mX  | mZ  | rZ | nPhys | k_q | k_eq  | d  | d_hk | DistProvenance            | rkHX | rkHZ | CSS | mX_d | mZ_d | Layers | D_rms[um] | D_max[um]',
  )
  for (const c of exp2.algebraicCodes) {
    console.log(
      `${c.codeId.padEnd(24)} | ${c.modulus} | ${String(c.nData).padStart(5)} | ${String(c.mX).padStart(3)} | ${String(c.mZ).padStart(3)} | ` +
        `${String(c.rZ).padStart(2)} | ${String(c.nPhysSharedAncilla).padStart(5)} | ${String(c.kLogical).padStart(3)} | ${fmt(c.kQubitEquiv, 2).padStart(5)} | ` +
        `${String(c.distanceD).padStart(2)} | ${String(c.hookDistanceInterleaved).padStart(4)} | ${c.distanceProvenance.padEnd(25)} | ${String(c.rankHX).padStart(4)} | ${String(c.rankHZ).padStart(4)} | ` +
        `${String(c.cssOrthogonalityDefects).padStart(3)} | ${String(c.metaXDefects).padStart(4)} | ${String(c.metaZDefects).padStart(4)} | ` +
        `${String(c.parallelShuttleLayers).padStart(6)} | ${fmt(c.rmsShuttleDistanceUm, 2).padStart(9)} | ${fmt(c.maxShuttleDistanceUm, 2).padStart(9)}`,
    )
  }

  console.log('\n2B. Dual-Method Minimum-Jerk QHO Heating Verification (Exact Analytic vs Adaptive Composite 16-Node GL 1x vs 2x):')
  console.log(
    `  max relErr (Analytic vs Comp1) = ${sci(exp2.heatingCrossCheck.maxRelErrAnalyticVsComposite1, 2)} (< 1e-11) | ` +
      `max relErr (Comp1 vs Comp2) = ${sci(exp2.heatingCrossCheck.maxRelErrComposite1VsComposite2, 2)} (< 1e-10)`,
  )
  for (const pt of exp2.heatingCrossCheck.samplePoints) {
    console.log(
      `  D=${fmt(pt.distanceUm, 2).padStart(5)} um, T_s=${fmt(pt.shuttleTimeUs, 0).padStart(3)} us, f_trap=${fmt(pt.trapFreqKhz, 0).padStart(3)} kHz -> ` +
        `Delta_n_analytic=${sci(pt.deltaNAnalytic, 5)} | Delta_n_Comp1=${sci(pt.deltaNComposite1, 5)} | relErr=${sci(pt.relErrAnalyticVsComposite1, 2)}`,
    )
  }

  const nom = exp2.nominalHardwareBenchmark
  console.log(
    `\n2C. Nominal Shared-Ancilla Sequential X+Z Shootout (p_2q=${sci(nom.p2q, 1)}, p_meas=${sci(nom.pMeas, 1)}, f_trap=${nom.trapFreqKhz} kHz, T_2=${nom.t2S} s), Analytical & MC Separated:`,
  )
  console.log(
    'Code ID                  | nPhys | k_eq  | R  | T_s*[us] | dn_rnd  | p_heat  | p_idle  | T_cyc[ms] | Clk[Hz] | Anl_p1    | Anl_tau/a | Anl_cyc/a | MC_fail  | MC_p1(95%) | MC_cyc/a',
  )
  for (const r of nom.rows) {
    const mcP1Str = r.mcCyclesIsLower95Bound
      ? `<${sci(r.mcSingleUpper95PerCycle, 2)}`
      : `${sci(r.mcSingleErrPerCycle, 2)}`
    const mcCycStr = r.mcCyclesIsLower95Bound
      ? `>${sci(r.mcCyclesPerAtomOrLower95, 2)}`
      : `${sci(r.mcCyclesPerAtomOrLower95, 2)}`
    console.log(
      `${r.codeId.padEnd(24)} | ${String(r.nPhysSharedAncilla).padStart(5)} | ${fmt(r.kQubitEquiv, 2).padStart(5)} | ${String(r.roundsPerLogicalCycle).padStart(2)} | ` +
        `${fmt(r.optimalShuttleTimeUs, 1).padStart(8)} | ${sci(r.heatingPhononsPerRound, 2).padStart(7)} | ${sci(r.pHeatPerRound, 2).padStart(7)} | ` +
        `${sci(r.pIdlePerRound, 2).padStart(7)} | ${fmt(r.cycleTimeMs, 3).padStart(9)} | ${fmt(r.logicalClockHz, 1).padStart(7)} | ` +
        `${sci(r.analyticSingleErrPerCycle, 2).padStart(9)} | ${sci(r.analyticWallClockLifetimePerAtomS, 2).padStart(9)} | ${sci(r.analyticLogicalCyclesPerAtom, 2).padStart(9)} | ` +
        `${`${r.mcFailures}/${r.mcTrials}`.padStart(8)} | ${mcP1Str.padStart(10)} | ${mcCycStr.padStart(9)}`,
    )
  }

  console.log('\n2D. Finite-Size Breakeven Contour & Honest Falsification Regime (n_phys <= 1,000 atoms, Analytical capSingle=0.5):')
  console.log(
    'f_trap | Mult | p_2q    | Best 4D Code             | Atoms | Mem 4D/S | Mem 4D/BB12 | Cyc 4D/S | Cyc 4D/BB12 | Clk 4D/S | Clk 4D/BB12 | WinMem | WinCyc',
  )
  for (const row of exp2.breakevenSweep) {
    if (row.trapFreqKhz === 50 || (row.trapFreqKhz === 100 && row.shuttleMultiplier === 1.0) || (row.trapFreqKhz === 40 && row.shuttleMultiplier === 0.4)) {
      console.log(
        `${String(row.trapFreqKhz).padStart(4)}kHz | ${fmt(row.shuttleMultiplier, 1).padStart(4)} | ${sci(row.p2q, 1)} | ${row.best4DCodeId.padEnd(24)} | ` +
          `${String(row.best4DAtoms).padStart(5)} | ${fmt(row.ratio4DVsSurfaceLifetime, 2).padStart(8)} | ${fmt(row.ratio4DVsIbmBb12Lifetime, 2).padStart(11)} | ` +
          `${fmt(row.ratio4DVsSurfaceCycles, 2).padStart(8)} | ${fmt(row.ratio4DVsIbmBb12Cycles, 2).padStart(11)} | ` +
          `${fmt(row.ratio4DVsSurfaceClock, 2).padStart(8)} | ${fmt(row.ratio4DVsIbmBb12Clock, 2).padStart(11)} | ` +
          `${String(row.fourDWinsMemoryBothUnder1000Atoms).padEnd(6)} | ${String(row.fourDWinsCyclesBothUnder1000Atoms)}`,
      )
    }
  }
  const fals = exp2.falsificationRegimeSummary
  console.log(
    `  Sweep summary: Memory tau/atom won ${fals.fourDWinsMemoryPoints}/${fals.totalSweepPoints} regimes (max 4D/Surf=${fmt(fals.maxMemoryRatio4DVsSurface, 2)}x, 4D/BB12=${fmt(fals.maxMemoryRatio4DVsIbmBb12, 2)}x); ` +
      `Logical gate-cycles/atom won ${fals.fourDWinsCyclesPoints}/${fals.totalSweepPoints} regimes (max 4D/Surf=${fmt(fals.maxCyclesRatio4DVsSurface, 2)}x, 4D/BB12=${fmt(fals.maxCyclesRatio4DVsIbmBb12, 2)}x; ` +
      `50 kHz max winning p_2q=${sci(fals.nominalTrapCyclesCrossoverP2q, 1)}, 100 kHz=${sci(fals.fastestTrapCyclesCrossoverP2q, 1)}, rushed-hot shuttle erodes=${String(fals.slowHotShuttleErodesAdvantage)})`,
  )

  const ncFast = exp2.negativeControls.fastShuttleAdiabaticBreakdown
  const ncMeta = exp2.negativeControls.metaCheckAblationControl
  console.log('\n2E. Experiment 2 Paired Negative Controls:')
  console.log(
    `  [Fast-Shuttle Adiabatic Breakdown] ${ncFast.codeId} at T_s = ${ncFast.shuttleTimeUs} us -> ` +
      `Delta_n = ${sci(ncFast.deltaNPhononsPerRound, 3)} phonons/round (>> 1), p_heat = ${fmt(ncFast.pHeatPerRound, 4)}, p_L,single = ${fmt(ncFast.fastShuttleSingleErrPerCycle, 4)} -> ` +
      `tau/atom collapses from ${sci(ncFast.optimalLifetimePerAtomS, 3)} s to ${sci(ncFast.fastShuttleLifetimePerAtomS, 3)} s (${sci(ncFast.lifetimeCollapseFactor, 2)}x collapse!)`,
  )
  console.log(
    `  [Meta-Check Syndrome Repair Ablation] ${ncMeta.codeId} (p_2q=${sci(ncMeta.p2q, 1)}, p_meas=${sci(ncMeta.pMeas, 1)}): ` +
      `with M_Z repair res meas wt = ${fmt(ncMeta.withMetaResidualMeasWt, 3)} vs without M_Z raw wt = ${fmt(ncMeta.withoutMetaResidualMeasWt, 3)} -> ` +
      `${fmt(ncMeta.syndromeSuppressionFactor, 2)}x syndrome-error suppression`,
  )
  console.log(
    `  [Unprotected R=1 Single-Round Breakdown] ${ncMeta.unprotectedSurfaceR1CodeId} (0 meta-checks, R=1, p_meas=${sci(ncMeta.unprotectedSurfaceR1PMeas, 1)}): ` +
      `fail/cyc = ${fmt(ncMeta.unprotectedSurfaceR1FailureRate, 4)} (${ncMeta.unprotectedSurfaceR1Failures}/${ncMeta.unprotectedSurfaceR1Trials}) vs ` +
      `${ncMeta.codeId} (with M_Z, R=1) fail/cyc = ${fmt(ncMeta.fourDSingleShotAtSameNoiseFailureRate, 4)} ` +
      `(${ncMeta.fourDSingleShotAtSameNoiseFailures}/${ncMeta.fourDSingleShotAtSameNoiseTrials} over ${ncMeta.fourDSingleShotAtSameNoiseCycles} cyc, Clopper-Pearson 95% upper = ${fmt(ncMeta.fourDSingleShotAtSameNoiseUpper95Cl, 5)}) -> ` +
      `${ncMeta.fourDSingleShotAtSameNoiseFailureRate > 0 ? `${fmt(ncMeta.unprotectedSurfaceR1FailureRate / ncMeta.fourDSingleShotAtSameNoiseFailureRate, 2)}x obs, ` : ''}>${fmt(ncMeta.singleShotProtectionLower95Cl, 2)}x conservative 95% CL lower bound`,
  )

  // Parameter & Regulator Disclosure Block
  console.log('\n--- PARAMETER & REGULATOR DISCLOSURE (deterministic-lab) ---')
  console.log(
    `k_continuous = ${disclosure.kContinuousFitted} | k_discrete = ${disclosure.kDiscreteChoices} | independent_observables = ${disclosure.independentObservables} (${disclosure.independentObservablesBreakdown})`,
  )
  for (const reg of disclosure.regulatorsAndCutoffs) {
    console.log(`  - ${reg}`)
  }

  // Fail-closed Experiment 2 assertions
  const bb12 = exp2.algebraicCodes.find((c) => c.codeId === 'ibm_bb_144_12_12_r12')
  assert(bb12 !== undefined, 'IBM BB Gross [[144,12,12]] present')
  if (bb12) {
    assert(bb12.cssOrthogonalityDefects === 0, 'IBM BB H_X H_Z^T = 0 mod 2')
    assert(bb12.rankHX === 66 && bb12.rankHZ === 66 && bb12.kLogical === 12, 'IBM BB exact GF(2) rank=66, k=12')
    assert(bb12.minCheckWeight === 6 && bb12.maxCheckWeight === 6, 'IBM BB uniform check weight 6')
  }
  for (const d of [5, 7, 9] as const) {
    const sc = exp2.algebraicCodes.find((c) => c.codeId === `surface_2d_d${d}`)
    assert(sc !== undefined, `Rotated surface d=${d} present`)
    if (sc) {
      assert(sc.cssOrthogonalityDefects === 0 && sc.kLogical === 1, `Rotated surface d=${d} CSS exact & k=1`)
      assert(sc.nPhysDedicated === 2 * d * d - 1, `Rotated surface d=${d} total atoms = 2d^2 - 1`)
    }
  }
  const fourDEntries = exp2.algebraicCodes.filter((c) => c.codeId.startsWith('qldpc_4d_'))
  assert(fourDEntries.length === 5, '5 exact 4D single-shot ternary qLDPC codes verified')
  for (const c4 of fourDEntries) {
    assert(c4.modulus === 3, `${c4.codeId} over GF(3)`)
    assert(c4.cssOrthogonalityDefects === 0, `${c4.codeId} H_X H_Z^T = 0 mod 3`)
    assert(c4.metaXDefects === 0 && c4.metaZDefects === 0, `${c4.codeId} exact meta-checks M_X H_X = 0, M_Z H_Z = 0 mod 3`)
    assert(c4.nData - c4.rankHX - c4.rankHZ === c4.kLogical, `${c4.codeId} exact homology k = n - rank(H_X) - rank(H_Z)`)
    assert(c4.nPhysSharedAncilla <= 1000, `${c4.codeId} fits inside <= 1,000 physical atoms`)
    assert(c4.hookDistanceInterleaved >= 4, `${c4.codeId} finite single-shot hook distance >= 4`)
  }
  assert(
    exp2.heatingCrossCheck.maxRelErrAnalyticVsComposite1 < 1e-11,
    `QHO heating Analytic vs Comp1 < 1e-11 (got ${exp2.heatingCrossCheck.maxRelErrAnalyticVsComposite1})`,
  )
  assert(
    exp2.heatingCrossCheck.maxRelErrComposite1VsComposite2 < 1e-10,
    `QHO heating Comp1 vs Comp2 convergence < 1e-10 (got ${exp2.heatingCrossCheck.maxRelErrComposite1VsComposite2})`,
  )
  assert(ncFast.deltaNPhononsPerRound > 100.0, `Fast shuttle T_s=20us triggers adiabatic breakdown Delta_n >> 1 (got ${ncFast.deltaNPhononsPerRound})`)
  assert(ncFast.pHeatPerRound > 0.5, `Fast shuttle heating error spikes > 0.5 (got ${ncFast.pHeatPerRound})`)
  assert(
    Math.abs(ncFast.fastShuttleSingleErrPerCycle - 0.5) < 1e-6,
    `Fast shuttle saturates cleanly to exact maximally-mixed p_L,single = 0.5 (got ${ncFast.fastShuttleSingleErrPerCycle})`,
  )
  assert(ncFast.lifetimeCollapseFactor > 1e2, `Fast shuttle collapses lifetime by > 10^2x to maximally mixed ceiling (got ${ncFast.lifetimeCollapseFactor})`)

  // Universal thermal-meltdown saturation check across all 4 families (zero fake multi-qubit meltdown bonus!)
  const meltdownCodes = [
    buildRotatedSurfaceCode(5),
    buildIbmGrossBB144Code(12),
    build4DTernaryToricCode(3, 3, 3, 3),
    build4DTernaryMdsProductCode(),
  ]
  for (const mcCode of meltdownCodes) {
    const meltRep = evaluateHardwareShuttleCycle(mcCode, 5e-6, NOMINAL_TRAP_FREQ_HZ, NOMINAL_T2_S)
    const meltErr = analyticLogicalErrorBreakdown(mcCode, 1.5e-3, 3.0e-3, meltRep)
    const expectedBlockCeiling = 1.0 - Math.pow(mcCode.modulus, -mcCode.kLogical)
    assert(
      Math.abs(meltErr.pSingle - 0.5) < 1e-6,
      `Thermal meltdown ${mcCode.id} saturates to universal pSingle=0.5 (got ${meltErr.pSingle})`,
    )
    assert(
      Math.abs(meltErr.pBlock - expectedBlockCeiling) < 1e-6,
      `Thermal meltdown ${mcCode.id} saturates to exact 1 - q^(-k) = ${expectedBlockCeiling} (got ${meltErr.pBlock})`,
    )
  }

  // Nonzero-syndrome decoding failure guard: single-qubit/qutrit error MUST trigger nonzero syndrome & failure!
  for (const chkCode of [meltdownCodes[1]!, meltdownCodes[2]!]) {
    const e1 = new Uint8Array(chkCode.nData)
    e1[0] = 1
    assert(hasNonzeroSyndrome(chkCode, e1), `${chkCode.id} weight-1 error has nonzero syndrome`)
    assert(hasDecodingFailure(chkCode, e1), `${chkCode.id} nonzero final syndrome counts as decoding failure`)
  }

  // Table 2C analytical vs Table 2D nominal exact consistency (zero contradiction!)
  const nomSweepRow = exp2.breakevenSweep.find(
    (row) => row.trapFreqKhz === 50 && row.shuttleMultiplier === 1.0 && Math.abs(row.p2q - 1.5e-3) < 1e-12,
  )
  const nomBb12Row = nom.rows.find((r) => r.codeId === 'ibm_bb_144_12_12_r12')
  const nomBest4DRow = nom.rows.find((r) => r.codeId === nomSweepRow?.best4DCodeId)
  assert(nomSweepRow !== undefined && nomBb12Row !== undefined && nomBest4DRow !== undefined, 'Nominal sweep & Table 2C rows present')
  if (nomSweepRow && nomBb12Row && nomBest4DRow) {
    const relDiff4D =
      Math.abs(nomBest4DRow.analyticLogicalCyclesPerAtom - nomSweepRow.best4DCyclesPerAtom) /
      nomSweepRow.best4DCyclesPerAtom
    const relDiffBb =
      Math.abs(nomBb12Row.analyticLogicalCyclesPerAtom - nomSweepRow.ibmBb12CyclesPerAtom) /
      nomSweepRow.ibmBb12CyclesPerAtom
    assert(relDiff4D < 1e-12 && relDiffBb < 1e-12, `Table 2C analytical matches Table 2D nominal to <1e-12 (diffs=${relDiff4D}, ${relDiffBb})`)
  }

  // Exact Clopper-Pearson 95% CL upper bound check for 0 failures
  const cpZero960 = clopperPearsonUpper(0, 960, 0.05)
  assert(
    Math.abs(cpZero960 - (1.0 - Math.pow(0.05, 1.0 / 960.0))) < 1e-15,
    `Clopper-Pearson 95% CL bound for 0/960 exact (got ${cpZero960})`,
  )

  // Scale-invariance check: M=10 disjoint copies of a code must preserve exact per-logical-qubit error rate
  const pSingleTest = 1.7e-3
  const pTenCopies = 1.0 - Math.pow(1.0 - pSingleTest, 10)
  const scaleInvRelErr = Math.abs(perLogicalErrorRate(pTenCopies, 10) - pSingleTest) / pSingleTest
  assert(scaleInvRelErr < 1e-13, `perLogicalErrorRate exact scale invariance across M=10 copies (relErr=${scaleInvRelErr})`)
  assert(
    ncMeta.syndromeSuppressionFactor > 3.0,
    `Meta-check repair slashes residual measurement errors > 3x (${ncMeta.withMetaResidualMeasWt} vs ${ncMeta.withoutMetaResidualMeasWt}, factor=${ncMeta.syndromeSuppressionFactor})`,
  )
  assert(
    ncMeta.unprotectedSurfaceR1FailureRate > 0.01 &&
      ncMeta.singleShotProtectionLower95Cl > 2.0,
    `Unprotected R=1 surface code suffers significant failure jump (${ncMeta.unprotectedSurfaceR1FailureRate} vs 4D 95% CL upper ${ncMeta.fourDSingleShotAtSameNoiseUpper95Cl}, >${ncMeta.singleShotProtectionLower95Cl}x at 95% CL)`,
  )
  assert(
    fals.fourDWinsCyclesPoints > 0 && fals.fourDFalsifiedCyclesPoints > 0,
    `Sweep exposes BOTH genuine 4D single-shot advantage AND honest falsification regime (wins=${fals.fourDWinsCyclesPoints}/${fals.totalSweepPoints})`,
  )
  assert(fals.slowHotShuttleErodesAdvantage, 'Rushed/hot shuttling erodes 4D single-shot advantage')
  assert(elapsedS < 15.0, `Offline runtime ${elapsedS} s < 15.0 s budget`)

  assertAllFiniteRecursive(lab, 'lab')

  console.log('\n====================================================================================================')
  console.log(`VERIFICATION SUMMARY: ${passedAssertions} passed, ${failedAssertions} failed (${fmt(elapsedS, 3)} s)`)
  console.log('====================================================================================================')
  if (failedAssertions > 0) {
    process.exit(1)
  }
}

main()
export {}
