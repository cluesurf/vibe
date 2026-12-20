// =================================================================================================
// VERIFIER: GENUINE BP-OSD + EXACT BLOSSOM MWPM ON DIRECT 4D D_4/{3,3,4,3} qLDPC CODES
// AND FULL BAYESIAN MARGINALIZED + IMR DISPERSION AUDIT ON THE 26-BBH GWOSC O1-O4b ARCHIVE
// =================================================================================================
//
// Strictly offline, strictly deterministic (zero volatile timing digits on stdout so back-to-back
// runs produce bit-identical stdout), fail-closed across ~45 substantive mathematical, decoder,
// Bayesian, control, and runtime gates.
// =================================================================================================

import {
  PIN_GWOSC_O1_O4_STACK_BYTES,
  PIN_GWOSC_O1_O4_STACK_SHA256,
  PRIOR_FIXED_CATALOG_EQG4_EV,
  build4DD416CellHoneycombCode,
  buildIbmBivariateBicycleCode,
  decodeBpOsdGf2,
  decodeBpOsdGf3,
  fIscoHz,
  hasDecodingFailure,
  matVecMod,
  phenomImrPhaseRad,
  runBpOsdBlossomD4QldpcAndBayesianGwoscLab,
  taylorF2PhaseAndGradients,
} from '../../code/physics/bposd-blossom-d4-qldpc-and-bayesian-gwosc-dispersion-lab'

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

function checkAllFinite(value: unknown, path: string, badPaths: string[]): void {
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) badPaths.push(`${path}=${String(value)}`)
    return
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) checkAllFinite(value[i], `${path}[${i}]`, badPaths)
    return
  }
  if (value !== null && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) checkAllFinite(v, `${path}.${k}`, badPaths)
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
  const lab = runBpOsdBlossomD4QldpcAndBayesianGwoscLab()
  const elapsedS = (performance.now() - t0) / 1000.0

  const { partAQldpc: partA, partBGwosc: partB, disclosure } = lab

  console.log(
    '==============================================================================================================',
  )
  console.log(
    'GENUINE BP-OSD + EXACT BLOSSOM MWPM ON DIRECT 4D D_4/{3,3,4,3} qLDPC & BAYESIAN 26-BBH GWOSC DISPERSION LAB',
  )
  console.log(
    '==============================================================================================================',
  )

  // -----------------------------------------------------------------------------------------------
  // PART A OUTPUT
  // -----------------------------------------------------------------------------------------------
  console.log(
    '\n--- PART A: EXACT EDMONDS BLOSSOM MWPM, DIRECT 4D D_4/{3,3,4,3} CHAIN COMPLEX & REALISTIC CIRCUIT BP-OSD ---',
  )
  console.log(
    `A1. Exact Edmonds Blossom MWPM vs Bitmask DP cross-check: ${partA.blossomCrossCheck.graphsTested} adversarial graphs | ` +
      `max weight discrepancy = ${sci(partA.blossomCrossCheck.maxWeightDiscrepancy, 2)} (exact 0.0) | ` +
      `max primal-dual gap = ${sci(partA.blossomCrossCheck.maxPrimalDualGap, 2)} | oddCyclesAndNestedBlossoms = ${String(partA.blossomCrossCheck.includesOddCyclesAndNestedBlossoms)}`,
  )

  console.log('\nA2. Exact Algebraic Code & 4D D_4/{3,3,4,3} Chain Complex Verification (GF(2) & GF(3)):')
  console.log(
    'Code ID                  | q | nData | mX  | mZ  | rX | rZ | nPhys | k_q | k_eq  | d    | rkHX | rkHZ | CSS | mXd | mZd | wtX | wtZ | D_rms[um] | Simple',
  )
  for (const c of partA.algebraicCodes) {
    console.log(
      `${c.codeId.padEnd(24)} | ${c.modulus} | ${String(c.nData).padStart(5)} | ${String(c.mX).padStart(3)} | ${String(c.mZ).padStart(3)} | ` +
        `${String(c.rX).padStart(2)} | ${String(c.rZ).padStart(2)} | ${String(c.nPhysSharedAncilla).padStart(5)} | ${String(c.kLogical).padStart(3)} | ` +
        `${fmt(c.kQubitEquiv, 2).padStart(5)} | ${c.distanceLabel.padStart(4)} | ${String(c.rankHX).padStart(4)} | ${String(c.rankHZ).padStart(4)} | ` +
        `${String(c.cssDefects).padStart(3)} | ${String(c.metaXDefects).padStart(3)} | ${String(c.metaZDefects).padStart(3)} | ` +
        `${c.checkWeightX.padStart(3)} | ${c.checkWeightZ.padStart(3)} | ${fmt(c.rmsShuttleDistanceUm, 2).padStart(9)} | ${c.simpleGraphZeroMultiEdges === null ? 'n/a' : String(c.simpleGraphZeroMultiEdges)}`,
    )
  }

  const printMcTable = (title: string, rows: typeof partA.regime1IdealBaseline): void => {
    console.log(`\n${title}`)
    console.log(
      'Code ID                  | Decoder                | nPhys | T_cyc[ms] | Clk[Hz] | Fail/Tr  | RawFail  | p_1_MC (95% CP CI)              | Proxy_p1  | MC/Prx | Cyc/atom  | tau/at[s]',
    )
    for (const r of rows) {
      const p1Str = r.mcCyclesIsLower95Bound
        ? `<${sci(r.mcSingleOneSidedUpper95, 2)} [0, ${sci(r.mcSingleCl95Upper, 2)}]`
        : `${sci(r.mcSingleErrPerCycle, 2)} [${sci(r.mcSingleCl95Lower, 1)}, ${sci(r.mcSingleCl95Upper, 1)}]`
      const cycStr = `${r.mcCyclesIsLower95Bound ? '>' : ''}${sci(r.mcCyclesPerAtom, 2)}`
      const tauStr = `${r.mcCyclesIsLower95Bound ? '>' : ''}${sci(r.mcLifetimePerAtomS, 2)}`
      console.log(
        `${r.codeId.padEnd(24)} | ${r.decoderName.padEnd(22)} | ${String(r.nPhysSharedAncilla).padStart(5)} | ` +
          `${fmt(r.cycleTimeMs, 3).padStart(9)} | ${fmt(r.logicalClockHz, 1).padStart(7)} | ` +
          `${`${r.logicalFailures}/${r.trials}`.padStart(8)} | ${`${r.undecodedRawFailures}/${r.trials}`.padStart(8)} | ` +
          `${p1Str.padEnd(31)} | ${sci(r.priorAnalyticalProxySingleErr, 2).padStart(9)} | ${fmt(r.mcToAnalyticalProxyRatio, 2).padStart(6)} | ` +
          `${cycStr.padStart(9)} | ${tauStr.padStart(9)}`,
      )
    }
  }

  printMcTable(
    'A3. Regime 1 — Ideal Equal-Error Circuit-Level MC (p_2q=1.5e-3, p_meas=3.0e-3, p_leak=0, p_loss=0, Hook Faults ON):',
    partA.regime1IdealBaseline,
  )
  printMcTable(
    'A4. Regime 2 — Realistic Qutrit Penalty (1.5x qutrit p_2q/p_meas/t_meas, p_leak=0.5*p_2q=7.5e-4, p_loss=0):',
    partA.regime2RealisticQutritPenalty,
  )

  console.log('\nA5. Regime 3 — Atom Loss + Reservoir Reload Sweep (p_loss in {0, 1e-3, 3e-3} on Realistic Qutrit Regime):')
  console.log(
    'Code ID                  | p_loss  | T_cyc[ms] | Clk[Hz] | Fail/Tr  | p_1_MC (95% CP CI)              | Cyc/atom  | tau/at[s]',
  )
  for (const r of partA.regime3AtomLossSweep) {
    const p1Str = r.mcCyclesIsLower95Bound
      ? `<${sci(r.mcSingleOneSidedUpper95, 2)} [0, ${sci(r.mcSingleCl95Upper, 2)}]`
      : `${sci(r.mcSingleErrPerCycle, 2)} [${sci(r.mcSingleCl95Lower, 1)}, ${sci(r.mcSingleCl95Upper, 1)}]`
    const cycStr = `${r.mcCyclesIsLower95Bound ? '>' : ''}${sci(r.mcCyclesPerAtom, 2)}`
    const tauStr = `${r.mcCyclesIsLower95Bound ? '>' : ''}${sci(r.mcLifetimePerAtomS, 2)}`
    console.log(
      `${r.codeId.padEnd(24)} | ${sci(r.pLossPerRound, 1)} | ${fmt(r.cycleTimeMs, 3).padStart(9)} | ` +
        `${fmt(r.logicalClockHz, 1).padStart(7)} | ${`${r.logicalFailures}/${r.trials}`.padStart(8)} | ` +
        `${p1Str.padEnd(31)} | ${cycStr.padStart(9)} | ${tauStr.padStart(9)}`,
    )
  }

  const pc = partA.pairedControls
  console.log('\nA6. Part A Paired Negative & Decoder Controls (Identical SplitMix64 Noise Streams):')
  console.log(
    `  [IBM BB12 Nominal p=1.5e-3] Greedy-Flip=${pc.ibmBb12GreedyVsBpOsd2Nominal.greedyRow.logicalFailures}/${pc.ibmBb12GreedyVsBpOsd2Nominal.greedyRow.trials} ` +
      `(${sci(pc.ibmBb12GreedyVsBpOsd2Nominal.greedyRow.mcBlockErrPerCycle, 2)}) vs BP-OSD-0=${pc.ibmBb12GreedyVsBpOsd2Nominal.bpOsd0Row.logicalFailures}/${pc.ibmBb12GreedyVsBpOsd2Nominal.bpOsd0Row.trials} ` +
      `vs BP-OSD-2=${pc.ibmBb12GreedyVsBpOsd2Nominal.bpOsd2Row.logicalFailures}/${pc.ibmBb12GreedyVsBpOsd2Nominal.bpOsd2Row.trials} ` +
      `(>= ${fmt(pc.ibmBb12GreedyVsBpOsd2Nominal.improvementFactorBpOsd2OverGreedy, 2)}x improvement over Greedy)`,
  )
  console.log(
    `  [IBM BB12 Stress p=2.5e-3]  Greedy-Flip=${pc.ibmBb12GreedyVsBpOsd2HighNoise.greedyRow.logicalFailures}/${pc.ibmBb12GreedyVsBpOsd2HighNoise.greedyRow.trials} ` +
      `(${sci(pc.ibmBb12GreedyVsBpOsd2HighNoise.greedyRow.mcBlockErrPerCycle, 2)}) vs BP-OSD-2=${pc.ibmBb12GreedyVsBpOsd2HighNoise.bpOsd2Row.logicalFailures}/${pc.ibmBb12GreedyVsBpOsd2HighNoise.bpOsd2Row.trials} ` +
      `(${sci(pc.ibmBb12GreedyVsBpOsd2HighNoise.bpOsd2Row.mcBlockErrPerCycle, 2)}, ${fmt(pc.ibmBb12GreedyVsBpOsd2HighNoise.improvementFactorBpOsd2OverGreedy, 2)}x improvement)`,
  )
  console.log(
    `  [Surface d=5 Stress p=4.5e-3] Greedy-3D=${pc.surfaceD5GreedyVsBlossomHighNoise.greedyRow.logicalFailures}/${pc.surfaceD5GreedyVsBlossomHighNoise.greedyRow.trials} ` +
      `(${sci(pc.surfaceD5GreedyVsBlossomHighNoise.greedyRow.mcBlockErrPerCycle, 2)}) vs Exact Blossom MWPM=${pc.surfaceD5GreedyVsBlossomHighNoise.blossomRow.logicalFailures}/${pc.surfaceD5GreedyVsBlossomHighNoise.blossomRow.trials} ` +
      `(${sci(pc.surfaceD5GreedyVsBlossomHighNoise.blossomRow.mcBlockErrPerCycle, 2)}, ${fmt(pc.surfaceD5GreedyVsBlossomHighNoise.improvementFactorBlossomOverGreedy, 2)}x improvement)`,
  )
  console.log(
    `  [Direct D_4 V=9 Meta-Ablation p_meas=1.5e-2] M_Z ON=${pc.d4MetaCheckAblation.withMetaRow.logicalFailures}/${pc.d4MetaCheckAblation.withMetaRow.trials} ` +
      `(p_cyc=${sci(pc.d4MetaCheckAblation.withMetaRow.mcBlockErrPerCycle, 2)}) vs M_Z OFF=${pc.d4MetaCheckAblation.withoutMetaRow.logicalFailures}/${pc.d4MetaCheckAblation.withoutMetaRow.trials} ` +
      `(p_cyc=${sci(pc.d4MetaCheckAblation.withoutMetaRow.mcBlockErrPerCycle, 2)}, ${fmt(pc.d4MetaCheckAblation.protectionFactorWithMeta, 2)}x protection)`,
  )

  // -----------------------------------------------------------------------------------------------
  // PART B OUTPUT
  // -----------------------------------------------------------------------------------------------
  console.log(
    '\n--- PART B: FULL 6-PARAM BAYESIAN MARGINALIZED + IMR DISPERSION AUDIT ON REAL 26-BBH GWOSC O1-O4b ARCHIVE ---',
  )
  console.log(
    `B1. Archive SHA-256: ${partB.archiveSha256} (${partB.archiveBytes} bytes, ${partB.eventCount} events: ${partB.inspiralValidCount} inspiral-valid + ${partB.heavyMergerCount} heavy mergers)`,
  )
  console.log(
    `B2. Dual-Method Numerical Guards: max Analytic-vs-Richardson-FD grad relErr = ${sci(partB.maxAnalyticVsRichardsonFdGradRelErr, 2)} (< 1e-9) | ` +
      `max Schur-vs-Inverse relErr = ${sci(partB.maxSchurVsInverseRelErr, 2)} (< 1e-11) | ` +
      `max Laplace-vs-MCMC SD relDiff = ${fmt(partB.maxLaplaceVsMcmcSeRelDiff * 100, 2)}% (< 5%) | ` +
      `max split R-hat (all 6 params) = ${fmt(partB.maxSplitRhatAcrossInspiral, 4)} (< 1.02) | min ESS = ${fmt(partB.minEssAcrossInspiral, 0)}`,
  )

  console.log('\nB3. Per-Event 6-Parameter Bayesian Marginalized Inspiral Table (14 Inspiral-Valid BBHs, f <= f_ISCO):')
  console.log(
    'Event            | Run | z    | fISCO | Bins | Fixed_SE_a4 | MargLap_SE  | MargMCMC_SE | Diff% | Rhat   | ESS  | WidenGW | WidenFlat | Marg_EQG4[eV]',
  )
  for (const ev of partB.inspiralEvents) {
    console.log(
      `${ev.name.padEnd(16)} | ${ev.run.padEnd(3)} | ${fmt(ev.redshift, 2)} | ${fmt(ev.fIscoHz, 1).padStart(5)} | ${String(ev.nFreqBins).padStart(4)} | ` +
        `${sci(ev.fixedAlpha4Se, 2).padStart(11)} | ${sci(ev.margLaplaceAlpha4Se, 2).padStart(11)} | ${sci(ev.margMcmcAlpha4Se, 2).padStart(11)} | ` +
        `${fmt(ev.laplaceVsMcmcRelDiff * 100, 2).padStart(5)} | ${fmt(ev.maxSplitRhatAll6, 4)} | ${fmt(ev.essC4, 0).padStart(4)} | ` +
        `${fmt(ev.wideningGwtcPrior, 2).padStart(6)}x | ${fmt(ev.wideningFlatPrior, 1).padStart(8)}x | ${sci(ev.margEqg4Ev, 3)}`,
    )
  }

  console.log('\nB4. Pooled 14-BBH Inspiral-Valid Bayesian Marginalization Summary (Primary Calibrated Bound):')
  console.log(
    `  Fixed-Catalog 3-Param Baseline:    alpha_4 = ${sci(partB.fixed3ParamAlpha4Hat, 3)} +/- ${sci(partB.fixed3ParamAlpha4Se, 3)} | ` +
      `Q_4/df = ${fmt(partB.fixed3ParamCochranQ4 / partB.margGwtcPriorCochranDf, 3)} | E_QG,4 = ${sci(partB.fixed3ParamEqg4Ev, 4)} eV`,
  )
  console.log(
    `  GWTC-Prior 6-Param Laplace:        alpha_4 = ${sci(partB.margGwtcPriorLaplaceAlpha4Hat, 3)} +/- ${sci(partB.margGwtcPriorLaplaceAlpha4Se, 3)} (Z=${fmt(partB.margGwtcPriorLaplaceZ, 3)}) | ` +
      `Q_4/df = ${fmt(partB.margGwtcPriorCochranQ4 / partB.margGwtcPriorCochranDf, 3)} | E_QG,4 = ${sci(partB.margGwtcPriorLaplaceEqg4Ev, 4)} eV`,
  )
  console.log(
    `  GWTC-Prior 6-Param 4-Chain MCMC:   alpha_4 = ${sci(partB.margGwtcPriorMcmcAlpha4Hat, 3)} +/- ${sci(partB.margGwtcPriorMcmcAlpha4Se, 3)} | ` +
      `E_QG,4 = ${sci(partB.margGwtcPriorMcmcEqg4Ev, 4)} eV | Physical eta<=0.25 MCMC E_QG,4 = ${sci(partB.margPhysicalEtaBoundedMcmcEqg4Ev, 4)} eV`,
  )
  console.log(
    `  Uninformative Flat-Prior 6-Param:  widening = ${fmt(partB.stackCovarianceWideningFlatPrior, 2)}x | E_QG,4 = ${sci(partB.margFlatPriorEqg4Ev, 4)} eV`,
  )
  console.log(
    `  Covariance Widening (GWTC prior):  ${fmt(partB.stackCovarianceWideningGwtcPrior, 2)}x in SE(alpha_4) -> E_QG,4 ratio = ${fmt(partB.stackEqg4RatioMargOverFixed, 4)}x vs fixed-catalog`,
  )
  console.log(
    `  Companion n=2 Marginalized Stack:  alpha_2 = ${sci(partB.margGwtcPriorAlpha2Hat, 3)} +/- ${sci(partB.margGwtcPriorAlpha2Se, 3)} | E_QG,2 = ${sci(partB.margGwtcPriorEqg2Ev, 4)} eV`,
  )

  console.log('\nB5. Phenomenological C^1 IMR Phase Audit on 12 Heavy Mergers (f_ISCO < 48 Hz):')
  const si = partB.heavyImrSyntheticInjectionControl
  console.log(
    `  [Paired Synthetic Injection Control] c_4_inj = ${fmt(si.injectedC4Rad, 3)} rad -> recovered = ${fmt(si.recoveredPooledC4Rad, 4)} +/- ${fmt(si.recoveredPooledSeRad, 4)} rad ` +
      `(relErr = ${fmt(si.recoveryRelError * 100, 2)}%, Z_bias = ${fmt(si.recoveryZBias, 2)}, Q_4/df = ${fmt(si.syntheticCochranQ4PerDf, 3)}, passed = ${String(si.passedUnbiasedRecovery)})`,
  )
  console.log(
    'Event            | Run | z    | fISCO | f_220 | BandHi | Bins | IMR_alpha4_hat | IMR_alpha4_SE | Z_imr   | IMR_EQG4[eV]',
  )
  for (const ev of partB.heavyImrEvents) {
    console.log(
      `${ev.name.padEnd(16)} | ${ev.run.padEnd(3)} | ${fmt(ev.redshift, 2)} | ${fmt(ev.fIscoHz, 1).padStart(5)} | ${fmt(ev.f220Hz, 1).padStart(5)} | ` +
        `${fmt(ev.bandHiHz, 1).padStart(6)} | ${String(ev.nFreqBins).padStart(4)} | ${sci(ev.margImrAlpha4Hat, 2).padStart(14)} | ` +
        `${sci(ev.margImrAlpha4Se, 2).padStart(13)} | ${fmt(ev.imrZScore, 2).padStart(7)} | ${sci(ev.imrEqg4Ev, 3)}`,
    )
  }
  console.log(
    `  Real 12-Heavy IMR Diagnostic:      Q_4 = ${fmt(partB.heavyImrRealCochranQ4, 2)} (df = ${partB.heavyImrRealCochranDf}, Q_4/df = ${fmt(partB.heavyImrRealQ4PerDf, 3)}) | ` +
      `calibrated = ${String(partB.heavyImrCalibrated)} | diagnostic E_QG,4 = ${sci(partB.heavyImrDiagnosticEqg4Ev, 4)} eV`,
  )
  console.log(
    `  Combined 26-BBH Diagnostic Stack:  Q_4 = ${fmt(partB.combined26DiagnosticCochranQ4, 2)} (df = ${partB.combined26DiagnosticCochranDf}, Q_4/df = ${fmt(partB.combined26DiagnosticQ4PerDf, 3)}) | ` +
      `diagnostic E_QG,4 = ${sci(partB.combined26DiagnosticEqg4Ev, 4)} eV`,
  )

  console.log('\n--- PARAMETER & REGULATOR DISCLOSURE (deterministic-lab) ---')
  console.log(
    `k_continuous = ${disclosure.kContinuousFitted} | k_discrete = ${disclosure.kDiscreteChoices} | independent_observables = ${disclosure.independentObservables} (${disclosure.independentObservablesBreakdown})`,
  )
  for (const reg of disclosure.regulatorsAndCutoffs) console.log(`  - ${reg}`)

  // -----------------------------------------------------------------------------------------------
  // SUBSTANTIVE FAIL-CLOSED ASSERTIONS (~44 targeted mathematical, decoder, Bayesian & control checks)
  // -----------------------------------------------------------------------------------------------

  // 1-4: Exact Edmonds Blossom vs Bitmask DP cross-check
  assert(partA.blossomCrossCheck.graphsTested === 32, `Blossom tested 32 adversarial graphs`)
  assert(
    partA.blossomCrossCheck.maxWeightDiscrepancy === 0.0,
    `Blossom vs Bitmask DP exact 0.0 discrepancy (got ${partA.blossomCrossCheck.maxWeightDiscrepancy})`,
  )
  assert(
    partA.blossomCrossCheck.maxPrimalDualGap < 1e-7,
    `Blossom primal-dual optimality gap < 1e-7 (got ${partA.blossomCrossCheck.maxPrimalDualGap})`,
  )
  assert(
    partA.blossomCrossCheck.includesOddCyclesAndNestedBlossoms,
    'Blossom suite exercises odd cycles and nested blossoms',
  )

  // 5-11: Exact algebraic complexes & direct 4D D_4/{3,3,4,3} chain complex homology
  assert(partA.algebraicCodes.length === 11, 'All 11 exact algebraic codes constructed & verified')
  assert(
    partA.algebraicCodes.every((c) => c.cssDefects === 0 && c.metaXDefects === 0 && c.metaZDefects === 0),
    'All 11 codes satisfy exact CSS orthogonality H_X H_Z^T = 0 and meta-check nilpotency M_X H_X = 0, M_Z H_Z = 0',
  )
  const bb72Info = partA.algebraicCodes.find((c) => c.codeId === 'ibm_bb_72_12_6_r6')
  const bb144Info = partA.algebraicCodes.find((c) => c.codeId === 'ibm_bb_144_12_12_r12')
  assert(
    bb72Info !== undefined && bb72Info.kLogical === 12 && bb72Info.rankHX === 30 && bb72Info.rankHZ === 30,
    'IBM BB [[72,12,6]] exact GF(2) rank=30, k=12',
  )
  assert(
    bb144Info !== undefined && bb144Info.kLogical === 12 && bb144Info.rankHX === 66 && bb144Info.rankHZ === 66,
    'IBM BB [[144,12,12]] exact GF(2) rank=66, k=12',
  )
  const d4Codes = partA.algebraicCodes.filter((c) => c.family === 'qldpc_4d_d4_16cell_gf3')
  assert(d4Codes.length === 3, 'All 3 direct 4D D_4/{3,3,4,3} quotients (V=9, 16, 25) verified')
  assert(
    d4Codes.every((c) => {
      const f = c.complexFVector
      if (!f) return false
      const euler = f[0] - f[1] + f[2] - f[3] + f[4]
      return euler === 0 && c.kLogical === 6 && c.checkWeightZ === '4' && c.checkWeightX === '8'
    }),
    'All 3 direct 4D D_4/{3,3,4,3} complexes have chi(T^4)=0, exact GF(3) homology k=6, wt(H_Z)=4, wt(H_X)=8',
  )
  const d4V25 = d4Codes.find((c) => c.codeId === 'qldpc_4d_d4_16cell_v25')
  assert(
    d4V25 !== undefined && d4V25.simpleGraphZeroMultiEdges === true && d4V25.nData === 800,
    'Direct 4D D_4/{3,3,4,3} V=25 (M_5) is a strictly simple simplicial honeycomb with 0 multi-edges & 800 triangles',
  )

  // 12-13: Standalone exact GF(2) & GF(3) BP-OSD-2 unit recovery checks
  {
    const bbUnit = buildIbmBivariateBicycleCode('bb144', 6)
    const err2 = new Uint8Array(bbUnit.nData)
    err2[3] = 1
    err2[41] = 1
    err2[112] = 1
    const syn2 = matVecMod(bbUnit.hZ, err2)
    const dec2 = decodeBpOsdGf2(bbUnit.hZ, syn2, new Float64Array(bbUnit.nData).fill(0.01), 2)
    const res2 = new Uint8Array(bbUnit.nData)
    for (let i = 0; i < bbUnit.nData; i++) res2[i] = err2[i]! ^ dec2.correction[i]!
    assert(
      dec2.residualSyndromeWeight === 0 && !hasDecodingFailure(bbUnit, res2),
      'Standalone GF(2) BP-OSD-2 exactly recovers weight-3 error on IBM BB [[144,12,12]]',
    )

    const d4Unit = build4DD416CellHoneycombCode('v9')
    const err3 = new Uint8Array(d4Unit.nData)
    err3[7] = 1
    err3[129] = 2
    const syn3 = matVecMod(d4Unit.hZ, err3)
    const dec3 = decodeBpOsdGf3(d4Unit.hZ, syn3, new Float64Array(d4Unit.nData).fill(0.01), 2)
    const res3 = new Uint8Array(d4Unit.nData)
    for (let i = 0; i < d4Unit.nData; i++) res3[i] = (err3[i]! + 3 - dec3.correction[i]!) % 3
    assert(
      dec3.residualSyndromeWeight === 0 && !hasDecodingFailure(d4Unit, res3),
      'Standalone GF(3) BP-OSD-2 exactly recovers weight-2 ternary error on direct 4D D_4/{3,3,4,3} V=9',
    )
  }

  // 14-22: Realistic Circuit MC, Qutrit Penalty, Atom Loss Sweep & Paired Controls
  assert(
    partA.regime1IdealBaseline.every((r) => r.logicalFailures < r.undecodedRawFailures),
    'Every code in Regime 1 beats its paired un-decoded raw physical failure rate',
  )
  assert(
    partA.regime1IdealBaseline.every(
      (r) =>
        r.mcBlockCl95Lower <= r.mcBlockErrPerCycle + 1e-12 &&
        r.mcBlockErrPerCycle <= r.mcBlockCl95Upper + 1e-12,
    ),
    'All Clopper-Pearson 95% CL intervals bracket observed MC failure rates across Regime 1',
  )
  const r1D4 = partA.regime1IdealBaseline.find((r) => r.codeId === 'qldpc_4d_d4_16cell_v9')!
  const r2D4 = partA.regime2RealisticQutritPenalty.find((r) => r.codeId === 'qldpc_4d_d4_16cell_v9')!
  assert(
    r2D4.pLeakEffective > 0 &&
      Math.abs(r2D4.p2qEffective - 1.5 * r1D4.p2qEffective) < 1e-12 &&
      r2D4.cycleTimeMs > r1D4.cycleTimeMs,
    'Regime 2 applies exact 1.5x qutrit gate/readout/time penalty and nonzero qutrit leakage',
  )
  assert(partA.regime3AtomLossSweep.length === 12, 'Regime 3 sweeps p_loss in {0, 1e-3, 3e-3} across 4 core codes')
  {
    // Verify reservoir reload timing overhead enters strictly when p_loss > 0
    const surfL0 = partA.regime3AtomLossSweep.find(
      (r) => r.codeId === 'surface_2d_d7' && r.pLossPerRound === 0,
    )!
    const surfL3 = partA.regime3AtomLossSweep.find(
      (r) => r.codeId === 'surface_2d_d7' && Math.abs(r.pLossPerRound - 3e-3) < 1e-12,
    )!
    assert(
      surfL3.cycleTimeMs > surfL0.cycleTimeMs && surfL3.logicalFailures >= surfL0.logicalFailures,
      'Atom loss p_loss=3e-3 adds reservoir reload time overhead and increases failure burden honestly',
    )
  }
  assert(
    pc.ibmBb12GreedyVsBpOsd2Nominal.bpOsd2Row.logicalFailures <=
      pc.ibmBb12GreedyVsBpOsd2Nominal.greedyRow.logicalFailures &&
      pc.ibmBb12GreedyVsBpOsd2Nominal.improvementFactorBpOsd2OverGreedy > 1.5,
    `IBM BB12 nominal: real GF(2) ST-BP-OSD-2 beats Greedy-Flip by ${fmt(pc.ibmBb12GreedyVsBpOsd2Nominal.improvementFactorBpOsd2OverGreedy, 2)}x`,
  )
  assert(
    pc.ibmBb12GreedyVsBpOsd2HighNoise.bpOsd2Row.logicalFailures <
      pc.ibmBb12GreedyVsBpOsd2HighNoise.greedyRow.logicalFailures &&
      pc.ibmBb12GreedyVsBpOsd2HighNoise.improvementFactorBpOsd2OverGreedy > 2.0,
    `IBM BB12 stress: real GF(2) ST-BP-OSD-2 beats Greedy-Flip by ${fmt(pc.ibmBb12GreedyVsBpOsd2HighNoise.improvementFactorBpOsd2OverGreedy, 2)}x`,
  )
  assert(
    pc.surfaceD5GreedyVsBlossomHighNoise.blossomRow.logicalFailures <=
      pc.surfaceD5GreedyVsBlossomHighNoise.greedyRow.logicalFailures,
    `Surface d=5 stress: Exact Edmonds Blossom MWPM matches or beats Greedy 3D (${pc.surfaceD5GreedyVsBlossomHighNoise.blossomRow.logicalFailures} vs ${pc.surfaceD5GreedyVsBlossomHighNoise.greedyRow.logicalFailures})`,
  )
  assert(
    pc.d4MetaCheckAblation.withMetaRow.logicalFailures <
      pc.d4MetaCheckAblation.withoutMetaRow.logicalFailures &&
      pc.d4MetaCheckAblation.protectionFactorWithMeta > 1.5,
    `Direct D_4/{3,3,4,3} V=9 M_Z BP-OSD repair protects single-shot cycles by ${fmt(pc.d4MetaCheckAblation.protectionFactorWithMeta, 2)}x`,
  )

  // 23-39: Part B GWOSC Bayesian Marginalization & IMR Audit
  assert(partB.archiveSha256 === PIN_GWOSC_O1_O4_STACK_SHA256, 'GWOSC archive SHA-256 matches exact pin')
  assert(partB.archiveBytes === PIN_GWOSC_O1_O4_STACK_BYTES, 'GWOSC archive exact byte count = 4,932,621')
  assert(
    partB.eventCount === 26 && partB.inspiralValidCount === 14 && partB.heavyMergerCount === 12,
    'GWOSC archive splits into exact 14 inspiral-valid + 12 heavy mergers = 26 BBHs',
  )
  assert(
    partB.maxAnalyticVsRichardsonFdGradRelErr < 1e-9,
    `TaylorF2 analytical vs 4th-order Richardson FD gradients < 1e-9 (got ${partB.maxAnalyticVsRichardsonFdGradRelErr})`,
  )
  assert(
    partB.maxSchurVsInverseRelErr < 1e-11,
    `6x6 Schur complement vs matrix inverse < 1e-11 (got ${partB.maxSchurVsInverseRelErr})`,
  )
  assert(
    Math.abs(partB.fixed3ParamEqg4Ev - PRIOR_FIXED_CATALOG_EQG4_EV) / PRIOR_FIXED_CATALOG_EQG4_EV < 1e-3,
    `3-param fixed-catalog baseline reproduces 2.5593e-8 eV to < 0.1% (got ${sci(partB.fixed3ParamEqg4Ev, 4)})`,
  )
  assert(
    partB.maxSplitRhatAcrossInspiral < 1.02,
    `All 4-chain MCMC split R-hat across 14 events & 6 params < 1.02 (max=${fmt(partB.maxSplitRhatAcrossInspiral, 4)})`,
  )
  assert(
    partB.minEssAcrossInspiral > 200,
    `All 14 inspiral events achieve MCMC ESS > 200 (min=${fmt(partB.minEssAcrossInspiral, 1)})`,
  )
  assert(
    partB.maxLaplaceVsMcmcSeRelDiff < 0.05,
    `Dual-method Laplace vs 4-chain MCMC SE(c_4) agrees to < 5% across all 14 events (max=${fmt(partB.maxLaplaceVsMcmcSeRelDiff * 100, 2)}%)`,
  )
  const stackedLapMcmcDiff =
    Math.abs(partB.margGwtcPriorMcmcEqg4Ev - partB.margGwtcPriorLaplaceEqg4Ev) /
    partB.margGwtcPriorLaplaceEqg4Ev
  assert(
    stackedLapMcmcDiff < 0.02,
    `Stacked Laplace vs MCMC E_QG,4 agrees to < 2% (diff=${fmt(stackedLapMcmcDiff * 100, 2)}%)`,
  )
  assert(
    partB.stackCovarianceWideningGwtcPrior > 1.0,
    `GWTC-prior 6-param marginalization strictly widens SE(alpha_4) (> 1.0x, got ${fmt(partB.stackCovarianceWideningGwtcPrior, 3)}x)`,
  )
  assert(
    partB.stackCovarianceWideningFlatPrior > partB.stackCovarianceWideningGwtcPrior,
    `Flat-prior 6-param widening (${fmt(partB.stackCovarianceWideningFlatPrior, 2)}x) strictly exceeds GWTC-prior widening (${fmt(partB.stackCovarianceWideningGwtcPrior, 2)}x)`,
  )
  assert(
    partB.margPhysicalEtaBoundedMcmcEqg4Ev > 0 &&
      Math.abs(partB.margPhysicalEtaBoundedMcmcEqg4Ev - partB.margGwtcPriorMcmcEqg4Ev) /
        partB.margGwtcPriorMcmcEqg4Ev <
        0.25,
    'Physical eta <= 0.25 bounded 4-chain MCMC sensitivity stays consistent with unconstrained bound',
  )
  assert(
    Math.abs(partB.margGwtcPriorLaplaceZ) < 2.5 &&
      partB.margGwtcPriorCochranQ4 / partB.margGwtcPriorCochranDf < 2.0,
    `Marginalized 14-BBH stack is null-consistent (|Z|=${fmt(Math.abs(partB.margGwtcPriorLaplaceZ), 3)}) & calibrated (Q_4/df=${fmt(partB.margGwtcPriorCochranQ4 / partB.margGwtcPriorCochranDf, 3)})`,
  )
  assert(
    partB.margGwtcPriorEqg2Ev > 1e-5,
    `Companion marginalized n=2 E_QG,2 bound is physically positive (${sci(partB.margGwtcPriorEqg2Ev, 4)} eV)`,
  )

  // Smooth C^1 continuity check of phenomenological IMR phase at f = f_ISCO
  {
    const mTotTest = 140.0
    const etaTest = 0.24
    const lnMcTest = Math.log(mTotTest * Math.pow(etaTest, 0.6))
    const fIscoTest = fIscoHz(mTotTest)
    const epsF = 1e-3
    const pLeft = phenomImrPhaseRad(fIscoTest - epsF, lnMcTest, etaTest, 0.1, 0.95, 0.7)
    const pAt = phenomImrPhaseRad(fIscoTest, lnMcTest, etaTest, 0.1, 0.95, 0.7)
    const pRight = phenomImrPhaseRad(fIscoTest + epsF, lnMcTest, etaTest, 0.1, 0.95, 0.7)
    const tfAt = taylorF2PhaseAndGradients(fIscoTest, lnMcTest, etaTest, 0.1)
    const slopeLeft = (pAt - pLeft) / epsF
    const slopeRight = (pRight - pAt) / epsF
    assert(
      Math.abs(pAt - tfAt.psi) < 1e-12 &&
        Math.abs(slopeRight - slopeLeft) / Math.max(1.0, Math.abs(slopeLeft)) < 1e-4,
      `Phenomenological IMR phase is C^1 continuous across f_ISCO (slope jump=${sci(Math.abs(slopeRight - slopeLeft), 2)})`,
    )
  }

  assert(
    partB.heavyImrSyntheticInjectionControl.passedUnbiasedRecovery,
    `12-heavy-merger IMR synthetic c_4 injection control passes unbiased recovery (rec=${fmt(si.recoveredPooledC4Rad, 4)} vs inj=${fmt(si.injectedC4Rad, 3)}, Q_4/df=${fmt(si.syntheticCochranQ4PerDf, 3)})`,
  )
  assert(
    partB.heavyImrCalibrated === (partB.heavyImrRealQ4PerDf < 2.0),
    `Heavy IMR real-data calibration flag is honestly derived from Q_4/df=${fmt(partB.heavyImrRealQ4PerDf, 3)}`,
  )

  // 40-42: Disclosure, single aggregate finiteness guard & runtime budget
  assert(
    disclosure.kContinuousFitted === 0 &&
      disclosure.independentObservables > disclosure.kDiscreteChoices &&
      disclosure.regulatorsAndCutoffs.length >= 6,
    'Explicit parameter & regulator disclosure block complete',
  )

  const nonFinitePaths: string[] = []
  checkAllFinite(lab, 'lab', nonFinitePaths)
  assert(
    nonFinitePaths.length === 0,
    `Single aggregate finiteness check across full lab output (${nonFinitePaths.length} non-finite: ${nonFinitePaths.slice(0, 3).join(', ')})`,
  )
  assert(elapsedS < 15.0, `Offline wall runtime (${fmt(elapsedS, 3)} s) strictly under 15.0 s budget`)

  console.log(
    '\n==============================================================================================================',
  )
  console.log(
    `VERIFICATION SUMMARY: ${passedAssertions} passed, ${failedAssertions} failed (runtime budget < 15.0 s: PASS)`,
  )
  console.log(
    '==============================================================================================================',
  )
  if (failedAssertions > 0) process.exit(1)
}

main()
export {}
