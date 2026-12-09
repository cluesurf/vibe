// Dedicated conformance suite for the canonical minimal link-bearing base U_*
// (`code/rule/canonical-link-beat.ts`).
// Strictly deterministic (zero PRNG calls), fail-closed, runs alongside `test/conformance.ts`
// and `test/universe.ts` without touching the preserved 0-link historical baseline U_0.

import {
  applyBeat as applyBareU0Beat,
  basisKet as bareBasisKet,
  decodeConfig as bareDecodeConfig,
  withFreshMesh,
} from '../code/rule/bare-beat'
import {
  CLB_NUC_ALPHA,
  CLB_NUC_OMEGA_RAD,
  CLB_NUC_R_CLOSED,
  CLB_NUC_R_OPEN,
  CLB_SIGMA_E_SU3,
  buildBallB2Coxeter,
  buildDelta27,
  buildGroup2T,
  buildLpsSu2Pool,
  buildTetraGaussBasis,
  buildW2Su3Pool,
  evalOctahedralDelta27Character,
  evalThermalQuenchNucleationSweep,
  nucleationSmallDenseUnitarityErr,
  runBareU0NegativeControl,
  runCOddValenceCycleAudit,
  runCayleyBoundCheck,
  runColdVacuumNucleationTrajectory,
  runConfiningBagTrajectory,
  runExactPocketUStarAudit,
  runWilsonMemoryAudit,
  verifyOctahedralGaugeModels,
} from '../code/rule/canonical-link-beat'

let passed = 0
let failed = 0

function check(name: string, cond: boolean, detail: string): void {
  if (cond) {
    passed += 1
    console.log(`[PASS] ${name}: ${detail}`)
  } else {
    failed += 1
    console.error(`[FAIL] ${name}: ${detail}`)
  }
}

function main(): void {
  const t0 = performance.now()

  // 1. Exact BigInt Z[zeta_9][1/6] W_2, 2T spinor-sign, pocket reversibility, V1, gauge & C/P/T/CP/CPT
  const pocket = runExactPocketUStarAudit()
  check(
    'W2_EXACT_CYCLOTOMIC_GENERATORS',
    pocket.w2Check.allUnitary &&
      pocket.w2Check.allDetOne &&
      pocket.w2Check.xzNonCommuting &&
      pocket.w2Check.vhT3NonCommuting &&
      pocket.w2Check.vhZ3NonCommuting &&
      pocket.w2Check.escapesIntegralTrace,
    `unitary=${pocket.w2Check.allUnitary}, det=1=${pocket.w2Check.allDetOne}, trDen=${pocket.w2Check.trVhT3Denom}, trNum=[${pocket.w2Check.trVhT3Num.join(',')}]`,
  )
  check(
    'SPINOR_2T_ODD_3K_RESOLUTION',
    pocket.spinorCheck.all3kOddDetNegOne &&
      pocket.spinorCheck.twoTOrder === 24 &&
      pocket.spinorCheck.twoTCentralNegIdDet === 1n &&
      pocket.spinorCheck.twoTClosedUnderMul &&
      pocket.spinorCheck.spinSignPlaqGaugeInvAll64,
    `|2T|=${pocket.spinorCheck.twoTOrder}, closed=${pocket.spinorCheck.twoTClosedUnderMul}, plaqInv64=${pocket.spinorCheck.spinSignPlaqGaugeInvAll64}`,
  )
  check(
    'POCKET_V1_QUIESCENT_FIXED_POINT',
    pocket.v1FixedDiff === 0 && pocket.v1UnitNorm,
    `diff=${pocket.v1FixedDiff}, unitNorm=${pocket.v1UnitNorm}`,
  )
  check(
    'POCKET_EXACT_REVERSIBILITY_3BEAT',
    pocket.rev3BeatDiff === 0 && pocket.rev3BeatNormOk,
    `revDiff=${pocket.rev3BeatDiff}, normOk=${pocket.rev3BeatNormOk}`,
  )
  check(
    'POCKET_IDENTICAL_SPECIES_EXACT_UNITARITY_AND_W2_COVARIANCE',
    pocket.identicalDistinctSlotUnitNorm &&
      pocket.identicalDistinctSlotRevDiff === 0 &&
      pocket.identicalSameSlotUnitNorm &&
      pocket.identicalSameSlotRevDiff === 0 &&
      pocket.identicalW2UnitNorm &&
      pocket.identicalW2RevDiff === 0 &&
      pocket.identicalW2GaugeCovDiff === 0,
    `distinct=(${pocket.identicalDistinctSlotUnitNorm},${pocket.identicalDistinctSlotRevDiff}), same=(${pocket.identicalSameSlotUnitNorm},${pocket.identicalSameSlotRevDiff}), W2=(${pocket.identicalW2UnitNorm},${pocket.identicalW2RevDiff},gCov=${pocket.identicalW2GaugeCovDiff})`,
  )
  check(
    'POCKET_COLOR_HOLONOMY_AND_4CYCLE_TRANSLATION',
    pocket.plaquetteColorHolonomyDiff > 0 && pocket.translationCovDiff === 0,
    `colorHolDiff=${pocket.plaquetteColorHolonomyDiff}, transCovDiff=${pocket.translationCovDiff}`,
  )
  check(
    'POCKET_LOCAL_W2_Z2_GAUGE_COVARIANCE',
    pocket.gaugeCovDiff === 0 && pocket.brokenLinkGaugeDiff > 0,
    `covDiff=${pocket.gaugeCovDiff}, brokenLinkDiff=${pocket.brokenLinkGaugeDiff}`,
  )
  check(
    'POCKET_SYMMETRIC_C_P_T_CP_CPT',
    pocket.symCDiff === 0 &&
      pocket.symPDiff === 0 &&
      pocket.symTDiff === 0 &&
      pocket.symCpDiff === 0 &&
      pocket.symCptDiff === 0,
    `C=${pocket.symCDiff}, P=${pocket.symPDiff}, T=${pocket.symTDiff}, CP=${pocket.symCpDiff}, CPT=${pocket.symCptDiff}`,
  )
  check(
    'POCKET_CHIRAL_T_CP_CPT_AND_C_P_BREAK',
    pocket.chiralTDiff === 0 &&
      pocket.chiralCpDiff === 0 &&
      pocket.chiralCptDiff === 0 &&
      pocket.chiralCViol > 0 &&
      pocket.chiralPViol > 0,
    `T=${pocket.chiralTDiff}, CP=${pocket.chiralCpDiff}, CPT=${pocket.chiralCptDiff}, Cviol=${pocket.chiralCViol}, Pviol=${pocket.chiralPViol}`,
  )

  // 2. Octahedral gauge models & Delta(27) freezing character check
  const d27 = buildDelta27()
  const g2t = buildGroup2T()
  const w2Pool = buildW2Su3Pool()
  const s5 = buildLpsSu2Pool(5, 4)
  const s13 = buildLpsSu2Pool(13, 3)
  const oct = verifyOctahedralGaugeModels(d27, g2t, w2Pool, s5, s13)
  check(
    'OCTAHEDRAL_GAUGE_ALL_FOUR_GROUPS',
    oct.delta27UnitErr < 1e-13 &&
      oct.delta27GaussErr < 1e-13 &&
      oct.delta27BianchiErr < 1e-13 &&
      oct.w2UnitErr < 1e-13 &&
      oct.w2GaussErr < 1e-13 &&
      oct.w2BianchiErr < 1e-13 &&
      oct.lpsS5UnitErr < 1e-13 &&
      oct.lpsS5GaussErr < 1e-13 &&
      oct.lpsS5BianchiErr < 1e-13 &&
      oct.lpsS13UnitErr < 1e-13 &&
      oct.lpsS13GaussErr < 1e-12 &&
      oct.lpsS13BianchiErr < 1e-13 &&
      oct.brokenLinkGaussErr > 10,
    `W2(u=${oct.w2UnitErr.toExponential(1)},g=${oct.w2GaussErr.toExponential(1)},b=${oct.w2BianchiErr.toExponential(1)}), broken=${oct.brokenLinkGaussErr.toFixed(3)}`,
  )
  const ch4 = evalOctahedralDelta27Character(4.0)
  const ch12 = evalOctahedralDelta27Character(12.0)
  check(
    'OCTAHEDRAL_DELTA27_FREEZING_CHAR',
    ch4.plaq > 0.85 && ch12.plaq > 0.9999 && ch12.defectProb < 1e-3,
    `plaq(4)=${ch4.plaq.toFixed(4)}, plaq(12)=${ch12.plaq.toFixed(6)}, defect(12)=${ch12.defectProb.toExponential(2)}`,
  )

  // 3. Cold-vacuum flux-loop nucleation on exact 27-state tetrahedral Gauss sector
  const tetra = buildTetraGaussBasis()
  check(
    'TETRA_GAUSS_27_SPECTRUM',
    tetra.nStates === 27 &&
      tetra.countsByLength[0] === 1 &&
      tetra.countsByLength[1] === 8 &&
      tetra.countsByLength[2] === 6 &&
      tetra.countsByLength[3] === 12,
    `counts(L=0,3,4,5)=[${tetra.countsByLength.join(',')}]`,
  )
  const nucUnitErr = nucleationSmallDenseUnitarityErr(tetra)
  check(
    'NUCLEATION_DENSE_162_UNITARITY',
    nucUnitErr < 1e-13,
    `unitErr=${nucUnitErr.toExponential(2)}`,
  )

  const eThr = 3 * CLB_NUC_ALPHA * CLB_SIGMA_E_SU3
  const nucV1 = runColdVacuumNucleationTrajectory(
    tetra,
    'v1_cold_t0',
    'v1_cold_vacuum',
    CLB_NUC_ALPHA,
    0,
    CLB_NUC_R_OPEN,
  )
  const nucSub = runColdVacuumNucleationTrajectory(
    tetra,
    'sub_threshold_0.4',
    'boundary_injected',
    CLB_NUC_ALPHA,
    0.4 * eThr,
    CLB_NUC_R_OPEN,
  )
  const nucResOpen = runColdVacuumNucleationTrajectory(
    tetra,
    'above_threshold_open',
    'boundary_injected',
    CLB_NUC_ALPHA,
    eThr + CLB_NUC_OMEGA_RAD,
    CLB_NUC_R_OPEN,
  )
  const nucResClosed = runColdVacuumNucleationTrajectory(
    tetra,
    'above_threshold_closed',
    'boundary_injected',
    CLB_NUC_ALPHA,
    eThr + CLB_NUC_OMEGA_RAD,
    CLB_NUC_R_CLOSED,
  )
  const nucUnconfEin6 = runColdVacuumNucleationTrajectory(
    tetra,
    'unconfined_alpha0_ein6',
    'boundary_injected',
    0,
    eThr + CLB_NUC_OMEGA_RAD,
    CLB_NUC_R_OPEN,
  )
  const nucUnconfBand = runColdVacuumNucleationTrajectory(
    tetra,
    'unconfined_alpha0_band_matched',
    'boundary_injected',
    0,
    CLB_NUC_OMEGA_RAD,
    CLB_NUC_R_OPEN,
  )

  check(
    'NUCLEATION_V1_ZERO_SPONTANEOUS',
    nucV1.pLoopT0 === 0 && nucV1.pLoopMax1To60 === 0 && nucV1.roundtripInvErr < 1e-13,
    `P_loop(0)=${nucV1.pLoopT0}, max(1..60)=${nucV1.pLoopMax1To60}, inv=${nucV1.roundtripInvErr.toExponential(1)}`,
  )
  check(
    'NUCLEATION_SUBTHRESHOLD_BARRIER',
    nucSub.pLoopT0 === 0 && nucSub.pLoopMax1To60 < 0.06 && nucSub.roundtripInvErr < 1e-12,
    `E_in=${nucSub.eIn.toFixed(2)} < E_thr=${eThr.toFixed(2)}, maxP=${nucSub.pLoopMax1To60.toFixed(4)}, mean20..120=${nucSub.pLoopMean20To120.toFixed(4)}`,
  )
  check(
    'NUCLEATION_ABOVE_THRESHOLD_OPEN_PERSISTENCE',
    nucResOpen.pLoopT0 === 0 &&
      nucResOpen.pLoopMean20To60 > 0.95 &&
      nucResOpen.pLoopMin20To60 > 0.95 &&
      nucResOpen.pLoopMean20To120 > 0.95 &&
      nucResOpen.pLoopMin20To120 > 0.95 &&
      nucResOpen.roundtripInvErr < 1e-12 &&
      nucResOpen.maxNormErr < 1e-12,
    `P(0)=0, mean20..60=${nucResOpen.pLoopMean20To60.toFixed(4)}, mean20..120=${nucResOpen.pLoopMean20To120.toFixed(4)}, min20..120=${nucResOpen.pLoopMin20To120.toFixed(4)}, radFar120=${nucResOpen.radEscapedRGe4T120.toFixed(4)}, inv=${nucResOpen.roundtripInvErr.toExponential(1)}`,
  )
  check(
    'NUCLEATION_CLOSED_AND_UNCONFINED_CONTRAST',
    nucResClosed.pLoopT0 === 0 &&
      nucResClosed.pLoopMean20To120 < nucResOpen.pLoopMean20To120 - 0.5 &&
      nucResClosed.pLoopMin20To120 < 0.15 &&
      nucUnconfEin6.pLoopMean20To120 < 0.72 &&
      nucUnconfEin6.pLoopMin20To120 < 0.10 &&
      nucUnconfBand.pLoopMean20To120 < 0.80 &&
      nucUnconfBand.pLoopMean20To120 < nucResOpen.pLoopMean20To120 - 0.20 &&
      nucUnconfBand.radEscapedRGe4T120 > 0.95 &&
      nucResClosed.roundtripInvErr < 1e-12,
    `closed mean20..120=${nucResClosed.pLoopMean20To120.toFixed(4)}, unconf(E=6) mean20..120=${nucUnconfEin6.pLoopMean20To120.toFixed(4)} (min=${nucUnconfEin6.pLoopMin20To120.toFixed(4)}), unconf(E=2) mean20..120=${nucUnconfBand.pLoopMean20To120.toFixed(4)} (radFar=${nucUnconfBand.radEscapedRGe4T120.toFixed(4)})`,
  )

  const thermal = evalThermalQuenchNucleationSweep(tetra)
  const t0Row = thermal[0]!
  const tLow = thermal[1]!
  const tHigh = thermal[thermal.length - 1]!
  const boundsOk = thermal.every(
    (r) =>
      r.thermalLoopProb + 1e-12 >= r.arrheniusLowerBound &&
      r.thermalLoopProb <= r.arrheniusUpperBound + 1e-12,
  )
  check(
    'THERMAL_QUENCH_ARRHENIUS_AND_SURVIVAL',
    t0Row.thermalLoopProb === 0 &&
      tLow.thermalLoopProb < 0.05 &&
      tHigh.thermalLoopProb > 0.85 &&
      tHigh.postQuench40BeatSurvival > 0.9 &&
      boundsOk,
    `T=0->${t0Row.thermalLoopProb}, T=0.15->${tLow.thermalLoopProb.toFixed(5)}, T=1.8->${tHigh.thermalLoopProb.toFixed(4)} (40-beat quench surv=${tHigh.postQuench40BeatSurvival.toFixed(4)})`,
  )

  // 4. Bare U_0 negative control, confining bag, Cayley Lean bound, C-odd cycle & Wilson memory
  const ball = buildBallB2Coxeter()
  const bare = runBareU0NegativeControl(ball)
  const bag15 = runConfiningBagTrajectory(1.5)
  const cayley15 = runCayleyBoundCheck(1.5, 0.45)
  const cOdd = runCOddValenceCycleAudit(bare)
  const mem = runWilsonMemoryAudit()

  // Direct cross-parity with untouched `code/rule/bare-beat.ts` applyBeat on t = 0..4
  const bareRefC = withFreshMesh(() => {
    let st = bareBasisKet([[0, 0, 1, 0]])
    const out: number[] = []
    for (let t = 0; t <= 4; t += 1) {
      let p0 = 0
      const invD = 1 / Number(st.den)
      for (const [k, z] of st.amp) {
        const vibes = bareDecodeConfig(k)
        if (vibes.length === 1 && vibes[0]![0] === 0) {
          let re = 0
          let im = 0
          for (let j = 0; j < 6; j += 1) {
            const c = Number(z[j]!)
            if (c === 0) continue
            const ang = (2 * Math.PI * j) / 9
            re += c * Math.cos(ang)
            im += c * Math.sin(ang)
          }
          p0 += (re * re + im * im) * invD * invD
        }
      }
      out.push(p0)
      if (t < 4) st = applyBareU0Beat(st)
    }
    return out
  })

  check(
    'BARE_U0_EXACT_CROSS_PARITY_AND_LATE_DISPERSION',
    bare.nDocksB2 === 481 &&
      Math.abs(bare.cT1 - bareRefC[1]!) < 1e-13 &&
      Math.abs(bare.cT2 - bareRefC[2]!) < 1e-13 &&
      Math.abs(bare.cT2 - 0.75) < 1e-13 &&
      Math.abs(bare.cT4 - bareRefC[4]!) < 1e-13 &&
      bare.maxNormErr < 1e-13 &&
      bare.cT40 < 0.05 &&
      bare.cMean1To40 < 0.08 &&
      bare.escapedRGt2T40 > 0.9 &&
      bare.slotCFlipMaxErr < 1e-14,
    `c(2)=${bare.cT2.toFixed(6)} (bare-beat=${bareRefC[2]!.toFixed(6)}), c(4)=${bare.cT4.toFixed(6)} (bare-beat=${bareRefC[4]!.toFixed(6)}), c(40)=${bare.cT40.toFixed(5)}, esc=${bare.escapedRGt2T40.toFixed(4)}, normErr=${bare.maxNormErr.toExponential(1)}`,
  )
  check(
    'CONFINING_CARRIER_AND_CAYLEY_FLOOR',
    bag15.cMean1To40 > 0.7 &&
      bag15.cT40 > 0.75 &&
      cayley15.unitarityErr < 1e-13 &&
      cayley15.measuredMinC40 >= cayley15.leanLowerBound,
    `bag c_mean=${bag15.cMean1To40.toFixed(4)}, cayley min=${cayley15.measuredMinC40.toFixed(4)} >= floor ${cayley15.leanLowerBound.toFixed(4)}`,
  )
  check(
    'SUSTAINED_C_ODD_VALENCE_CYCLE',
    cOdd.confinedCycleMean > 0.3 &&
      cOdd.confinedCFlipMaxErr < 1e-14 &&
      cOdd.cSymmetricPhi0MaxAbs < 1e-15 &&
      cOdd.confinedOverUnconfinedRatio > 10 &&
      cOdd.confinedOverBareLinearEnvRatio > 5 &&
      cOdd.confinedOverBareLinearAbsRatio > 9,
    `mean=${cOdd.confinedCycleMean.toFixed(4)}, ratioEnv=${cOdd.confinedOverBareLinearEnvRatio.toFixed(2)}x, ratioAbs=${cOdd.confinedOverBareLinearAbsRatio.toFixed(2)}x`,
  )
  check(
    'COUPLED_WILSON_MEMORY_COUNTERFACTUAL',
    mem.deltaPOpenSink > 0.65 &&
      mem.deltaPZeroMemoryControl === 0 &&
      mem.deltaPClosedCavity < 0.15 &&
      mem.deltaPUnconfinedAlpha0 < 0.05 &&
      mem.roundtripInvErr < 1e-13,
    `open=${mem.deltaPOpenSink.toFixed(4)}, closed=${mem.deltaPClosedCavity.toFixed(4)}, zero=${mem.deltaPZeroMemoryControl}, alpha0=${mem.deltaPUnconfinedAlpha0.toFixed(4)}`,
  )

  const elapsed = ((performance.now() - t0) / 1000).toFixed(2)
  console.log(`\nconformance-u-star: ${passed} pass, ${failed} fail (${elapsed}s)`)
  if (failed > 0) process.exit(1)
}

main()
export {}
