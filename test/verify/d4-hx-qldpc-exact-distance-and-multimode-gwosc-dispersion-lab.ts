// =================================================================================================
// VERIFIER: DIRECT 4D D_4/{3,3,4,3} WEIGHT-8 H_X Z-ERROR SECTOR, JOINT CSS BP-OSD-2, EXACT
// ALGORITHMIC DISTANCE CERTIFICATION, AND MULTI-MODE IMRPhenomD-STYLE GWOSC DISPERSION AUDIT
// =================================================================================================
//
// Strictly offline, strictly deterministic (zero volatile timing digits on stdout so back-to-back
// runs produce bit-identical stdout), fail-closed across substantive algebraic, distance, joint
// CSS circuit-level, Bayesian 9-parameter IMRPhenomD-style ansatz, synthetic injection, and runtime gates.
// =================================================================================================

import {
  PIN_GWOSC_O1_O4_STACK_BYTES,
  PIN_GWOSC_O1_O4_STACK_SHA256,
} from '../../code/physics/bposd-blossom-d4-qldpc-and-bayesian-gwosc-dispersion-lab'
import {
  runD4HxQldpcExactDistanceAndMultiModeGwoscLab,
  type JointCssCircuitRow,
} from '../../code/physics/d4-hx-qldpc-exact-distance-and-multimode-gwosc-dispersion-lab'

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

function printJointTable(title: string, rows: readonly JointCssCircuitRow[]): void {
  console.log(`\n${title}`)
  console.log(
    'Code ID                  | p_loss  | Clk[Hz] | H_X Fail | H_Z Fail | JointFail | RawFail  | H_X p_1    | H_Z p_1    | Joint p_1 (95% CP CI)           | Cyc/at   | tau/at[s]',
  )
  for (const r of rows) {
    const hxStr =
      r.hxLogicalFailures === 0
        ? `<${sci(r.hxSingleOneSidedUpper95, 2)}`
        : sci(r.hxSingleErrPerCycle, 2)
    const hzStr =
      r.hzLogicalFailures === 0
        ? `<${sci(r.hzSingleOneSidedUpper95, 2)}`
        : sci(r.hzSingleErrPerCycle, 2)
    const jStr = r.jointCyclesIsLower95Bound
      ? `<${sci(r.jointSingleOneSidedUpper95, 2)} [0, ${sci(r.jointSingleCl95Upper, 2)}]`
      : `${sci(r.jointSingleErrPerCycle, 2)} [${sci(r.jointSingleCl95Lower, 1)}, ${sci(r.jointSingleCl95Upper, 1)}]`
    const cycStr = `${r.jointCyclesIsLower95Bound ? '>' : ''}${sci(r.jointCyclesPerAtom, 2)}`
    const tauStr = `${r.jointCyclesIsLower95Bound ? '>' : ''}${sci(r.jointLifetimePerAtomS, 2)}`
    console.log(
      `${r.codeId.padEnd(24)} | ${sci(r.pLossPerRound, 1)} | ${fmt(r.logicalClockHz, 1).padStart(7)} | ` +
        `${`${r.hxLogicalFailures}/${r.trials}`.padStart(8)} | ${`${r.hzLogicalFailures}/${r.trials}`.padStart(8)} | ` +
        `${`${r.jointLogicalFailures}/${r.trials}`.padStart(9)} | ${`${r.undecodedRawJointFailures}/${r.trials}`.padStart(8)} | ` +
        `${hxStr.padStart(10)} | ${hzStr.padStart(10)} | ${jStr.padEnd(31)} | ${cycStr.padStart(8)} | ${tauStr.padStart(9)}`,
    )
  }
}

function main(): void {
  const t0 = performance.now()
  const lab = runD4HxQldpcExactDistanceAndMultiModeGwoscLab()
  const elapsedS = (performance.now() - t0) / 1000.0

  const { partA, partB, disclosure } = lab

  console.log(
    '====================================================================================================================',
  )
  console.log(
    'DIRECT 4D D_4/{3,3,4,3} WEIGHT-8 H_X, JOINT CSS BP-OSD-2, EXACT DISTANCE & MULTI-MODE IMRPhenomD-STYLE GWOSC AUDIT',
  )
  console.log(
    '====================================================================================================================',
  )

  // -----------------------------------------------------------------------------------------------
  // PART A OUTPUT
  // -----------------------------------------------------------------------------------------------
  console.log(
    '\n--- PART A: DUAL-SECTOR 4D D_4/{3,3,4,3} COMPLEX, ALGORITHMIC DISTANCE CERTIFICATION & JOINT CSS BP-OSD-2 ---',
  )
  console.log('\nA1. Exact Dual-Sector GF(3) Chain Complex & Metacheck Structure:')
  console.log(
    'Code ID                  | V  | nData | mX  | mZ  | rX | rZ | rkMX | rkHX | rkHZ | rkMZ | wX | wZ | wMX | wMZ | b1 | b3 | gMX | gMZ | Symp',
  )
  for (const c of partA.dualComplexSummaries) {
    console.log(
      `${c.codeId.padEnd(24)} | ${String(c.verticesV).padStart(2)} | ${String(c.nData).padStart(5)} | ` +
        `${String(c.mX).padStart(3)} | ${String(c.mZ).padStart(3)} | ${String(c.rX).padStart(2)} | ${String(c.rZ).padStart(2)} | ` +
        `${String(c.rankMX).padStart(4)} | ${String(c.rankHX).padStart(4)} | ${String(c.rankHZ).padStart(4)} | ${String(c.rankMZ).padStart(4)} | ` +
        `${String(c.weightHX).padStart(2)} | ${String(c.weightHZ).padStart(2)} | ${String(c.weightMX).padStart(3)} | ${String(c.weightMZ).padStart(3)} | ` +
        `${String(c.b1HomologyDim).padStart(2)} | ${String(c.b3HomologyDim).padStart(2)} | ${String(c.metaXGirth).padStart(3)} | ${String(c.metaZGirth).padStart(3)} | ${String(c.symplecticPairingExact)}`,
    )
  }

  console.log('\nA2. Algorithmic Minimum Distance Certification (Exact Lower Bounds vs Dual-Method Witness Upper Bounds):')
  console.log(
    'Code ID                  | Sec | BnB_LB (Exh<=w, Nodes)       | Pack_LB (Tr/Ov) | Cert_LB | ISD_UB | BPOSD_UB | Cert_UB | Bracket    | Exact',
  )
  for (const rep of partA.distanceCertifications) {
    for (const s of [rep.dX, rep.dZ] as const) {
      const bnbStr = `${s.lowerBoundBranchAndBound} (<=${s.bnbExhaustedUpToWeight}, ${s.bnbNodesExplored})`
      const pkStr = `${s.lowerBoundDualPacking} (${s.dualPackingTranslateCount}/${s.dualPackingMaxCoordOverlap})`
      const brkStr = `[${s.certifiedLowerBound}, ${s.certifiedUpperBound}]`
      console.log(
        `${rep.codeId.padEnd(24)} | ${s.sector.padEnd(3)} | ${bnbStr.padEnd(28)} | ${pkStr.padEnd(15)} | ` +
          `${String(s.certifiedLowerBound).padStart(7)} | ${String(s.upperBoundPermutedIsd).padStart(6)} | ${String(s.upperBoundBpOsd).padStart(8)} | ` +
          `${String(s.certifiedUpperBound).padStart(7)} | ${brkStr.padEnd(10)} | ${String(s.exactCertified)}`,
      )
    }
  }

  printJointTable(
    'A3. Regime 1 — Ideal Equal-Error Joint CSS (H_X + H_Z simultaneously, p_2q=1.5e-3, p_meas=3.0e-3):',
    partA.regime1IdealJointCss,
  )
  printJointTable(
    'A4. Regime 2 — Realistic Qutrit Penalty Joint CSS (1.5x qutrit gate/meas/time, p_leak=7.5e-4, p_loss=0):',
    partA.regime2RealisticQutritJointCss,
  )
  printJointTable(
    'A5. Regime 3 — Nonzero Atom Loss Joint CSS Sweep (p_loss in {1e-3, 3e-3} on Realistic Qutrit Regime):',
    partA.regime3AtomLossJointCss,
  )

  const pc = partA.pairedControls
  console.log('\nA6. Part A Paired Negative Controls (Identical SplitMix64 Noise Streams on Direct 4D D_4 V=9):')
  console.log(
    `  [Rushed 0.4x T_s* Hot Shuttle] Optimal (T_s=${fmt(pc.rushedHotShuttleControl.optimalRow.shuttleTimeUs, 1)} us, dN=${sci(pc.rushedHotShuttleControl.optimalRow.heatingPhononsPerRound, 2)}): ` +
      `H_X=${pc.rushedHotShuttleControl.optimalRow.hxLogicalFailures}/${pc.rushedHotShuttleControl.optimalRow.trials}, Joint=${pc.rushedHotShuttleControl.optimalRow.jointLogicalFailures}/${pc.rushedHotShuttleControl.optimalRow.trials} ` +
      `vs Rushed 0.4x (T_s=${fmt(pc.rushedHotShuttleControl.rushed04xRow.shuttleTimeUs, 1)} us, dN=${sci(pc.rushedHotShuttleControl.rushed04xRow.heatingPhononsPerRound, 2)}, ${sci(pc.rushedHotShuttleControl.phononHeatingRatio, 2)}x heating): ` +
      `H_X=${pc.rushedHotShuttleControl.rushed04xRow.hxLogicalFailures}/${pc.rushedHotShuttleControl.rushed04xRow.trials}, Joint=${pc.rushedHotShuttleControl.rushed04xRow.jointLogicalFailures}/${pc.rushedHotShuttleControl.rushed04xRow.trials}`,
  )
  console.log(
    `  [Weight-8 H_X 3-Arm Metacheck Ablation p_meas=1.5e-2] ` +
      `M_X ON+[H_X|I] ON: H_X=${pc.hxMetaCheckAblationControl.withMetaXRow.hxLogicalFailures}/${pc.hxMetaCheckAblationControl.withMetaXRow.trials} ` +
      `(Joint=${pc.hxMetaCheckAblationControl.withMetaXRow.jointLogicalFailures}/${pc.hxMetaCheckAblationControl.withMetaXRow.trials}) | ` +
      `M_X OFF+[H_X|I] ON: H_X=${pc.hxMetaCheckAblationControl.withoutMetaXAugOnlyRow.hxLogicalFailures}/${pc.hxMetaCheckAblationControl.withoutMetaXAugOnlyRow.trials} ` +
      `(Joint=${pc.hxMetaCheckAblationControl.withoutMetaXAugOnlyRow.jointLogicalFailures}/${pc.hxMetaCheckAblationControl.withoutMetaXAugOnlyRow.trials}, ${fmt(pc.hxMetaCheckAblationControl.pureMetaXProtectionFactor, 2)}x pure M_X) | ` +
      `M_X OFF+[H_X|I] OFF: H_X=${pc.hxMetaCheckAblationControl.withoutMetaXRow.hxLogicalFailures}/${pc.hxMetaCheckAblationControl.withoutMetaXRow.trials} ` +
      `(Joint=${pc.hxMetaCheckAblationControl.withoutMetaXRow.jointLogicalFailures}/${pc.hxMetaCheckAblationControl.withoutMetaXRow.trials}, ${fmt(pc.hxMetaCheckAblationControl.hxProtectionFactor, 2)}x total)`,
  )
  console.log(
    `  [Super-Threshold Noise Saturation p_2q=1.8e-2, p_meas=3.5e-2] Nominal Joint=${pc.highNoiseSaturationControl.nominalRow.jointLogicalFailures}/${pc.highNoiseSaturationControl.nominalRow.trials} ` +
      `vs High-Noise: H_X=${pc.highNoiseSaturationControl.highNoiseRow.hxLogicalFailures}/${pc.highNoiseSaturationControl.highNoiseRow.trials}, ` +
      `H_Z=${pc.highNoiseSaturationControl.highNoiseRow.hzLogicalFailures}/${pc.highNoiseSaturationControl.highNoiseRow.trials}, ` +
      `Joint=${pc.highNoiseSaturationControl.highNoiseRow.jointLogicalFailures}/${pc.highNoiseSaturationControl.highNoiseRow.trials}`,
  )

  // -----------------------------------------------------------------------------------------------
  // PART B OUTPUT
  // -----------------------------------------------------------------------------------------------
  console.log(
    '\n--- PART B: MULTI-MODE IMRPhenomD-STYLE HEAVY-MERGER AUDIT ON REAL 26-BBH GWOSC O1-O4b ARCHIVE ---',
  )
  console.log(
    `B1. Archive SHA-256: ${partB.archiveSha256} (${partB.archiveBytes} bytes, ${partB.eventCount} events: ${partB.inspiralValidCount} inspiral + ${partB.heavyMergerCount} heavy)`,
  )
  console.log(
    `B2. Dual-Method Numerical Guards: PhenomD-style C^1 jump = ${sci(partB.maxPhenomDC1JumpRel, 2)} | ` +
      `Analytic-vs-Richardson-FD grad err = ${sci(partB.maxPhenomDAnalyticVsFdGradRelErr, 2)} | ` +
      `9x9 Schur-vs-Inverse err = ${sci(partB.maxSchurVsInverseRelErr, 2)} | ` +
      `Laplace-vs-MCMC max diff = ${fmt(partB.maxLaplaceVsMcmcSeRelDiff * 100, 2)}% | ` +
      `max split R-hat (all 9 params) = ${fmt(partB.maxSplitRhatAll9, 4)} | min ESS = ${fmt(partB.minEssHeavy, 0)}`,
  )

  const rc = partB.rootCauseCorrelations
  console.log('\nB3. Root-Cause Correlation Breakdown of Baseline Heavy-Merger Excess Dispersion (|Z_legacy| across 12 Heavy BBHs):')
  console.log(
    `  r(|Z|, 1/f_ISCO) = ${fmt(rc.pearsonAbsZVsInvFIsco, 3)} | r(|Z|, mass asymmetry delta) = ${fmt(rc.pearsonAbsZVsMassAsymmetryDelta, 3)} | ` +
      `r(|Z|, |chi_eff|) = ${fmt(rc.pearsonAbsZVsAbsChiEff, 3)} | r(|Z|, SNR) = ${fmt(rc.pearsonAbsZVsNetworkSnr, 3)}`,
  )
  console.log(`  Dominant empirical drivers: ${rc.dominantDriverSummary}`)

  console.log('\nB4. Per-Event 12 Heavy-Merger Diagnostic & 9-Parameter IMRPhenomD-Style + (3,3) Higher-Mode Table:')
  console.log(
    'Event            | Run | q    | delta | chi   | SNR  | fISCO | Z_leg  | Z_ph9  | Rhat9  | Diff% | Z_ph9HM | Ph9HM_EQG4[eV]',
  )
  for (const ev of partB.heavyEvents) {
    console.log(
      `${ev.name.padEnd(16)} | ${ev.run.padEnd(3)} | ${fmt(ev.massRatioQ, 2)} | ${fmt(ev.massAsymmetryDelta, 3)} | ` +
        `${fmt(ev.chiEff, 2).padStart(5)} | ${fmt(ev.networkSnr, 1).padStart(4)} | ${fmt(ev.fIscoHz, 1).padStart(5)} | ` +
        `${fmt(ev.legacyZ, 2).padStart(6)} | ${fmt(ev.phenom9Z, 2).padStart(6)} | ${fmt(ev.phenom9MaxRhat, 4)} | ` +
        `${fmt(ev.phenom9LapVsMcmcDiff * 100, 1).padStart(5)} | ${fmt(ev.phenom9Hm33Z, 2).padStart(7)} | ${sci(ev.phenom9Hm33Eqg4Ev, 3)}`,
    )
  }

  const sc = partB.syntheticControls
  console.log('\nB5. Part B Paired Synthetic Controls (Positive Injection, Null Injection & Mismatched (3,3) Multimodal Control):')
  for (const ctrl of [
    sc.positiveInjection015,
    sc.nullInjection000,
    sc.mismatchedHm33LegacyNaive,
    sc.mismatchedHm33UpgradedPhenom9,
  ] as const) {
    console.log(
      `  [${ctrl.label}] inj=${fmt(ctrl.injectedC4Rad, 3)} -> rec=${fmt(ctrl.recoveredC4Rad, 4)} +/- ${fmt(ctrl.recoveredSeRad, 4)} ` +
        `(Z_bias=${fmt(ctrl.recoveryZBias, 2)}, Q_4/df=${fmt(ctrl.cochranQ4PerDf, 3)}, passed=${String(ctrl.passed)})`,
    )
  }

  console.log('\nB6. Honest Real-Data Heavy-Merger & Combined 26-BBH Calibration Summary (Causal +atan Kerr Ringdown):')
  console.log(
    `  Baseline 6-Param C^1 IMR (12 heavy):                 Q_4 = ${fmt(partB.legacy12HeavyQ4, 2)} | Q_4/df = ${fmt(partB.legacy12HeavyQ4PerDf, 3)} (FAILED calibration)`,
  )
  console.log(
    `  Upgraded 9-Param IMRPhenomD-Style Only (12 heavy):   Q_4 = ${fmt(partB.phenom9Only12HeavyQ4, 2)} | Q_4/df = ${fmt(partB.phenom9Only12HeavyQ4PerDf, 3)} | E_QG,4 = ${sci(partB.phenom9Only12HeavyEqg4Ev, 4)} eV`,
  )
  console.log(
    `  Upgraded 9-Param PhenomD-Style + HM33 (12 heavy):    Q_4 = ${fmt(partB.phenom9Hm3312HeavyQ4, 2)} | Q_4/df = ${fmt(partB.phenom9Hm3312HeavyQ4PerDf, 3)} | ` +
      `Z = ${fmt(partB.phenom9Hm3312HeavyZ, 3)} | calibrated = ${String(partB.phenom9Hm33Calibrated)} | ` +
      `tau_excess/SE = ${fmt(partB.excessDispersionTauFraction, 2)} (sumW2_n=${fmt(partB.phenom9Hm33DlNormSumW2, 4)}, C_DL_n=${fmt(partB.phenom9Hm33DlNormCDl, 4)}) | E_QG,4 = ${sci(partB.phenom9Hm3312HeavyEqg4Ev, 4)} eV`,
  )
  console.log(
    `  Primary 14-BBH Inspiral-Valid Stack:                 E_QG,4 = ${sci(partB.inspiral14Eqg4Ev, 4)} eV`,
  )
  console.log(
    `  Combined 26-BBH Stack (14 insp + 12 Ph9+HM33):       Q_4 = ${fmt(partB.combined26Q4, 2)} (df=${partB.combined26Df}, Q_4/df=${fmt(partB.combined26Q4PerDf, 3)}) | ` +
      `calibrated = ${String(partB.combined26Calibrated)} | tau_excess/SE = ${fmt(partB.combined26ExcessDispersionTauFraction, 2)} | E_QG,4 = ${sci(partB.combined26Eqg4Ev, 4)} eV`,
  )

  console.log('\n--- PARAMETER & REGULATOR DISCLOSURE (deterministic-lab) ---')
  console.log(
    `k_continuous = ${disclosure.kContinuousFitted} | k_discrete = ${disclosure.kDiscreteChoices} | independent_observables = ${disclosure.independentObservables} (${disclosure.independentObservablesBreakdown})`,
  )
  for (const reg of disclosure.regulatorsAndCutoffs) console.log(`  - ${reg}`)

  // -----------------------------------------------------------------------------------------------
  // FAIL-CLOSED ASSERTIONS
  // -----------------------------------------------------------------------------------------------

  // Part A1: Dual-sector chain complex algebra
  assert(partA.dualComplexSummaries.length === 3, 'All 3 D_4 {3,3,4,3} quotients (V=9, 16, 25) verified')
  assert(
    partA.dualComplexSummaries.every(
      (c) =>
        c.cssDefects === 0 &&
        c.metaXDefects === 0 &&
        c.metaZDefects === 0 &&
        c.kLogical === 6 &&
        c.weightHX === 8 &&
        c.weightHZ === 4 &&
        c.weightMX === 24 &&
        c.weightMZ === 16 &&
        c.b1HomologyDim === 4 &&
        c.b3HomologyDim === 4 &&
        c.symplecticPairingExact,
    ),
    'All 3 D_4 complexes satisfy exact H_X H_Z^T=0, M_X H_X=0, M_Z H_Z=0, b_1=b_3=4, w(H_X)=8, w(H_Z)=4, symplectic L_X L_Z^T=I_6',
  )
  assert(
    partA.dualComplexSummaries[0]!.metaXGirth === 2 &&
      partA.dualComplexSummaries[1]!.metaXGirth === 2 &&
      partA.dualComplexSummaries[2]!.metaXGirth === 3,
    'Exact M_X incidence graph girth is 2 on V=9,16 (parallel edges) and 3 on strictly simple V=25',
  )

  // Part A2: Distance certification invariants
  assert(partA.distanceCertifications.length === 2, 'Distance certifications completed for V=9 and V=16')
  for (const rep of partA.distanceCertifications) {
    for (const s of [rep.dX, rep.dZ] as const) {
      assert(
        s.certifiedLowerBound >= 2 &&
          s.certifiedLowerBound <= s.certifiedUpperBound &&
          s.lowerBoundDualPacking === Math.ceil(s.dualPackingTranslateCount / s.dualPackingMaxCoordOverlap) &&
          s.witnessCheckDefects === 0 &&
          s.witnessDualLogicalNonzero &&
          s.witnessWeight === s.certifiedUpperBound,
        `${rep.codeId} ${s.sector} valid algebraic bracket [${s.certifiedLowerBound}, ${s.certifiedUpperBound}] with exact Pack_LB=ceil(${s.dualPackingTranslateCount}/${s.dualPackingMaxCoordOverlap}) and verified witness`,
      )
    }
  }
  const distV9 = partA.distanceCertifications[0]!
  const distV16 = partA.distanceCertifications[1]!
  assert(
    distV9.dZ.exactCertified &&
      distV9.dZ.certifiedLowerBound === 6 &&
      distV9.dX.certifiedLowerBound >= 11 &&
      distV9.dMinExactCertified &&
      distV9.dMinLower === 6,
    `Exact algorithmic distance certification on D_4 V=9: d_Z=6 exact, d_X>=11 -> d_min=6 exact`,
  )
  assert(
    distV16.dZ.exactCertified &&
      distV16.dZ.certifiedLowerBound === 8 &&
      distV16.dX.certifiedLowerBound >= 11 &&
      distV16.dMinExactCertified &&
      distV16.dMinLower === 8,
    `Exact algorithmic distance certification on D_4 V=16: d_Z=8 exact, d_X>=11 -> d_min=8 exact`,
  )

  // Part A3-A6: Joint CSS Circuit MC & Paired Negative Controls
  assert(
    partA.regime1IdealJointCss.every((r) => r.jointLogicalFailures < r.undecodedRawJointFailures),
    'Every code in Regime 1 beats its paired un-decoded joint raw physical failure count',
  )
  assert(
    partA.regime1IdealJointCss.every(
      (r) =>
        r.jointLogicalFailures >= Math.max(r.hxLogicalFailures, r.hzLogicalFailures) &&
        r.jointLogicalFailures <= r.hxLogicalFailures + r.hzLogicalFailures,
    ),
    'Joint CSS failure counts obey exact union bounds max(H_X, H_Z) <= Joint <= H_X + H_Z',
  )
  assert(
    pc.rushedHotShuttleControl.phononHeatingRatio > 10.0 &&
      pc.rushedHotShuttleControl.rushed04xRow.jointLogicalFailures >
        pc.rushedHotShuttleControl.optimalRow.jointLogicalFailures,
    `Rushed 0.4x T_s* shuttle heating control increases phonon heating (${sci(pc.rushedHotShuttleControl.phononHeatingRatio, 2)}x) and joint failures`,
  )
  assert(
    pc.hxMetaCheckAblationControl.withMetaXRow.hxLogicalFailures <
      pc.hxMetaCheckAblationControl.withoutMetaXRow.hxLogicalFailures &&
      pc.hxMetaCheckAblationControl.withoutMetaXAugOnlyRow.hxLogicalFailures <
        pc.hxMetaCheckAblationControl.withoutMetaXRow.hxLogicalFailures,
    `Weight-8 H_X 3-arm ablation isolates [H_X|I] slack gain (${pc.hxMetaCheckAblationControl.withoutMetaXAugOnlyRow.hxLogicalFailures}/${pc.hxMetaCheckAblationControl.withoutMetaXAugOnlyRow.trials} vs ${pc.hxMetaCheckAblationControl.withoutMetaXRow.hxLogicalFailures}/${pc.hxMetaCheckAblationControl.withoutMetaXRow.trials}) and full M_X+[H_X|I] (${pc.hxMetaCheckAblationControl.withMetaXRow.hxLogicalFailures}/${pc.hxMetaCheckAblationControl.withMetaXRow.trials})`,
  )
  assert(
    pc.highNoiseSaturationControl.highNoiseRow.jointLogicalFailures >
      pc.highNoiseSaturationControl.nominalRow.jointLogicalFailures,
    'Super-threshold noise control drives joint CSS failure rate sharply upward',
  )

  // Part B: GWOSC Archive, 9-param IMRPhenomD-Style Guards, Synthetic Controls & Real-Data Calibration
  assert(partB.archiveSha256 === PIN_GWOSC_O1_O4_STACK_SHA256, 'GWOSC archive SHA-256 matches exact pin')
  assert(partB.archiveBytes === PIN_GWOSC_O1_O4_STACK_BYTES, 'GWOSC archive byte count exact')
  assert(
    partB.eventCount === 26 && partB.inspiralValidCount === 14 && partB.heavyMergerCount === 12,
    'GWOSC archive splits into exact 14 inspiral + 12 heavy = 26 BBHs',
  )
  assert(
    partB.maxPhenomDC1JumpRel < 1e-3,
    `3-region IMRPhenomD-style phase ansatz is C^1 across both f_1 and f_2 (jump=${sci(partB.maxPhenomDC1JumpRel, 2)})`,
  )
  assert(
    partB.maxPhenomDAnalyticVsFdGradRelErr < 1e-11,
    `IMRPhenomD-style analytical nuisance derivatives match 4th-order Richardson FD to <1e-11 (err=${sci(partB.maxPhenomDAnalyticVsFdGradRelErr, 2)})`,
  )
  assert(
    partB.maxSchurVsInverseRelErr < 1e-8,
    `9x9 Schur complement matches full Jacobi-equilibrated inverse (err=${sci(partB.maxSchurVsInverseRelErr, 2)})`,
  )
  assert(
    partB.maxSplitRhatAll9 < 1.03,
    `All 4-chain 9-parameter MCMC split R-hat across 12 heavy mergers < 1.03 (max=${fmt(partB.maxSplitRhatAll9, 4)})`,
  )
  assert(
    partB.minEssHeavy > 200,
    `All 12 heavy mergers achieve 9-param MCMC ESS > 200 (min=${fmt(partB.minEssHeavy, 0)})`,
  )
  const maxDiffGe17 = Math.max(
    ...partB.heavyEvents.filter((e) => e.fIscoHz >= 17.0).map((e) => e.phenom9LapVsMcmcDiff),
  )
  assert(
    maxDiffGe17 < 0.05 && partB.maxLaplaceVsMcmcSeRelDiff < 0.2,
    `9-param Laplace vs 4-chain MCMC SE(c_4) agrees within 5% on all 11 events with f_ISCO>=17 Hz (max=${fmt(maxDiffGe17 * 100, 2)}%) and within 20% including 17-bin ultra-heavy GW231123 (max=${fmt(partB.maxLaplaceVsMcmcSeRelDiff * 100, 2)}%)`,
  )
  assert(
    Math.abs(partB.legacy12HeavyQ4PerDf - 10.816) < 0.05,
    `Legacy 6-param C^1 IMR baseline reproduces prior 6-parameter baseline Q_4/df=10.816 (got ${fmt(partB.legacy12HeavyQ4PerDf, 3)})`,
  )
  assert(
    sc.positiveInjection015.passed &&
      sc.nullInjection000.passed &&
      sc.mismatchedHm33LegacyNaive.passed &&
      sc.mismatchedHm33UpgradedPhenom9.passed,
    'All 4 paired synthetic heavy-merger controls pass (blind positive c_4=0.15, null c_4=0, mismatched (3,3) naive fail vs upgraded pass)',
  )
  assert(
    partB.phenom9Hm3312HeavyQ4PerDf < partB.legacy12HeavyQ4PerDf,
    `Upgraded 9-param IMRPhenomD-style + HM33 strictly reduces heavy-merger Q_4/df (${fmt(partB.phenom9Hm3312HeavyQ4PerDf, 3)} vs ${fmt(partB.legacy12HeavyQ4PerDf, 3)})`,
  )
  assert(
    partB.phenom9Hm33Calibrated === (partB.phenom9Hm3312HeavyQ4PerDf < 2.0),
    `Heavy-merger calibration verdict honestly derived from Q_4/df=${fmt(partB.phenom9Hm3312HeavyQ4PerDf, 3)}`,
  )
  const heavyCsLower =
    partB.phenom9Hm3312HeavyQ4 > 11
      ? Math.sqrt(((partB.phenom9Hm3312HeavyQ4 - 11) * 12) / 11)
      : 0.0
  assert(
    partB.phenom9Hm33DlNormSumW2 > 0 &&
      partB.phenom9Hm33DlNormCDl > 0 &&
      (partB.phenom9Hm3312HeavyQ4 <= 11 || partB.excessDispersionTauFraction >= heavyCsLower),
    `Scale-normalized DerSimonian-Laird (12 heavy) obeys sumW2_n>0, C_DL_n>0, and exact Cauchy-Schwarz bound tau/SE >= ${fmt(heavyCsLower, 2)} (got ${fmt(partB.excessDispersionTauFraction, 2)})`,
  )
  const combCsLower =
    partB.combined26Q4 > 25 ? Math.sqrt(((partB.combined26Q4 - 25) * 26) / 25) : 0.0
  assert(
    partB.combined26DlNormSumW2 > 0 &&
      partB.combined26DlNormCDl > 0 &&
      (partB.combined26Q4 <= 25 || partB.combined26ExcessDispersionTauFraction >= combCsLower),
    `Scale-normalized DerSimonian-Laird (26 combined) obeys sumW2_n>0, C_DL_n>0, and exact Cauchy-Schwarz bound tau/SE >= ${fmt(combCsLower, 2)} (got ${fmt(partB.combined26ExcessDispersionTauFraction, 2)})`,
  )

  // Disclosure, finiteness, and runtime
  assert(
    disclosure.kContinuousFitted === 0 && disclosure.independentObservables > disclosure.kDiscreteChoices,
    'Explicit parameter and regulator disclosure complete',
  )
  const nonFinite: string[] = []
  checkAllFinite(lab, 'lab', nonFinite)
  assert(
    nonFinite.length === 0,
    `Single aggregate finiteness guard across full lab output (${nonFinite.length} bad: ${nonFinite.slice(0, 3).join(', ')})`,
  )
  assert(elapsedS < 120.0, `Offline wall runtime (${fmt(elapsedS, 3)} s) strictly under 120.0 s budget`)

  console.log(
    '\n====================================================================================================================',
  )
  console.log(
    `VERIFICATION SUMMARY: ${passedAssertions} passed, ${failedAssertions} failed (runtime budget < 120.0 s: ${elapsedS < 120.0 ? 'PASS' : 'FAIL'})`,
  )
  console.log(
    '====================================================================================================================',
  )
  if (failedAssertions > 0) process.exit(1)
}

main()
export {}
