// =================================================================================================
// EXECUTABLE LABORATORY RUNNER: EXACT WARPED AdS_5 {3,3,3,4,3} 5D SU(3) MONTE CARLO ON D_4 x [0,5]
// =================================================================================================
//
// Run directly with zero external dependencies:
//   node --experimental-strip-types test/experiment/warped-ads5-su3-d4-monte-carlo-lab.ts
// =================================================================================================

import {
  ADS5_CELL_STEP,
  CELL_INTEGRAL_TO_MIDPOINT_RATIO,
  computeWarpedAds5Couplings,
  GOLDEN_WARP_FACTOR_PHI_SQ,
  PHYSICAL_UNIFICATION_G5_SQUARED,
  runFastWarpedSanityLab,
  type WarpedHysteresisPairRow,
} from '../../code/physics/warped-ads5-su3-d4-monte-carlo-lab.ts'

function assertExact(condition: boolean, message: string): asserts condition {
  if (!condition) {
    throw new Error(`FAIL: ${message}`)
  }
}

function padLeft(text: string, width: number): string {
  return text.length >= width ? text : ' '.repeat(width - text.length) + text
}

function formatSliceTable(pair: WarpedHysteresisPairRow): void {
  const cold = pair.cold
  const hot = pair.hot
  const L5 = cold.config.spec.layers5D
  console.log(`\n=== ${pair.label} ===`)
  console.log(
    `Phase: ${pair.phaseClassification} | Gap UV-bulk P4=${pair.hysteresisGapUvBulkP4.toFixed(4)} | Gap IR P4=${pair.hysteresisGapIrP4.toFixed(4)} | Gap IR P5=${pair.hysteresisGapIrLinkP5.toFixed(4)} | Corr(0,L5-2)=${cold.polyakovCrossCorrUv0ToPreIr.toFixed(3)}/${hot.polyakovCrossCorrUv0ToPreIr.toFixed(3)} | Corr(0,IR)=${cold.polyakovCrossCorrUv0ToIr.toFixed(3)}/${hot.polyakovCrossCorrUv0ToIr.toFixed(3)}`,
  )
  console.log(
    [
      padLeft('y', 2),
      padLeft('a(y)', 8),
      padLeft('b_tri', 6),
      padLeft('P4(c/h)', 15),
      padLeft('|L4|(c/h)', 13),
      padLeft('sig_rh(c/h)', 15),
      padLeft('b_rect', 8),
      padLeft('P5(c/h)', 15),
      padLeft('C_L(y,y+1)', 12),
    ].join('  '),
  )
  for (let y = 0; y < L5; y += 1) {
    const sc = cold.slices[y]!
    const sh = hot.slices[y]!
    const sigC = sc.rhombicStringTensionA4Sq !== null ? sc.rhombicStringTensionA4Sq.mean.toFixed(3) : 'noise'
    const sigH = sh.rhombicStringTensionA4Sq !== null ? sh.rhombicStringTensionA4Sq.mean.toFixed(3) : 'noise'
    const ic = y < L5 - 1 ? cold.intervals[y]! : null
    const ih = y < L5 - 1 ? hot.intervals[y]! : null
    console.log(
      [
        padLeft(String(y), 2),
        padLeft(sc.scaleFactorA.toFixed(2), 8),
        padLeft(sc.beta4D.toFixed(3), 6),
        padLeft(`${sc.plaquette4D.mean.toFixed(4)}/${sh.plaquette4D.mean.toFixed(4)}`, 15),
        padLeft(`${sc.polyakov4DAbs.mean.toFixed(3)}/${sh.polyakov4DAbs.mean.toFixed(3)}`, 13),
        padLeft(`${sigC}/${sigH}`, 15),
        padLeft(ic !== null ? ic.beta5D.toFixed(2) : '-', 8),
        padLeft(ic !== null && ih !== null ? `${ic.plaquette5D.mean.toFixed(4)}/${ih.plaquette5D.mean.toFixed(4)}` : '-', 15),
        padLeft(ic !== null && ih !== null ? `${ic.polyakovCrossCorrAdjacent.toFixed(2)}/${ih.polyakovCrossCorrAdjacent.toFixed(2)}` : '-', 12),
      ].join('  '),
    )
  }
}

function main(): void {
  const t0 = performance.now()
  const report = runFastWarpedSanityLab()
  const elapsedSec = (performance.now() - t0) / 1000
  const v = report.verification

  // 1. Exact analytical AdS_5 {3,3,3,4,3} warp weight verification
  const mid5 = computeWarpedAds5Couplings({
    latticeKind: 'D4',
    layers5D: 5,
    g5Squared: PHYSICAL_UNIFICATION_G5_SQUARED,
    anisotropyGamma: 1.0,
    warpWeightScheme: 'midpoint',
    warpOrientation: 'ir_normalized',
  })
  const cell5 = computeWarpedAds5Couplings({
    latticeKind: 'D4',
    layers5D: 5,
    g5Squared: PHYSICAL_UNIFICATION_G5_SQUARED,
    anisotropyGamma: 1.0,
    warpWeightScheme: 'cell_integral',
    warpOrientation: 'ir_normalized',
  })
  assertExact(
    Math.abs(Math.exp(ADS5_CELL_STEP) - GOLDEN_WARP_FACTOR_PHI_SQ) < 1e-14 &&
      Math.abs(mid5.sliceScaleFactorA[4]! - 1) < 1e-14 &&
      Math.abs(mid5.sliceScaleFactorA[0]! - Math.pow(GOLDEN_WARP_FACTOR_PHI_SQ, 4)) < 1e-11 &&
      Math.abs(mid5.intervalWarpWeightA2[3]! - GOLDEN_WARP_FACTOR_PHI_SQ) < 1e-13 &&
      Math.abs(cell5.intervalWarpWeightA2[3]! / mid5.intervalWarpWeightA2[3]! - CELL_INTEGRAL_TO_MIDPOINT_RATIO) < 1e-13,
    `Exact AdS_5 {3,3,3,4,3} warp factors failed`,
  )
  for (let y = 0; y < 5; y += 1) {
    assertExact(
      Math.abs(mid5.beta4DBySlice[y]! - 3 / PHYSICAL_UNIFICATION_G5_SQUARED) < 1e-14,
      `4D conformal invariance failed at slice y=${y}`,
    )
  }

  // 2. Engine integrity, high-alpha Kennedy-Pendleton, continuum matching, and column detailed balance
  assertExact(v.splitMix64BitExactMatch, 'SplitMix64 fast 32-bit implementation mismatched BigInt reference')
  assertExact(
    v.besselAsymptoticCrossCheckErrAt30 < 1e-11,
    `Bessel asymptotic cross-check error too large: ${v.besselAsymptoticCrossCheckErrAt30}`,
  )
  assertExact(
    v.maxHighAlphaZScore < 4.5,
    `High-alpha Kennedy-Pendleton Z-score exceeded threshold: ${v.maxHighAlphaZScore}`,
  )
  assertExact(
    v.maxAbelianContinuumRelErrorAt1eMinus4 < 1e-9 && v.maxNonAbelianSlabRelError < 1e-6,
    `Warped AdS_5 continuum matching failed: ab=${v.maxAbelianContinuumRelErrorAt1eMinus4}, nonAb=${v.maxNonAbelianSlabRelError}`,
  )
  assertExact(
    v.maxUnitarityError < 1e-13 &&
      v.maxDeterminantError < 1e-13 &&
      v.maxSingleLinkStapleError < 1e-9 &&
      v.maxColumnStapleError < 1e-9 &&
      v.maxSingleLinkOrActionDrift < 1e-8 &&
      v.maxColumnOrActionDrift < 1e-8 &&
      v.maxGaugeInvarianceActionError < 1e-9 &&
      v.maxGaugeInvarianceObservableError < 1e-12,
    `Warped SU(3) algebra/staple/column/OR/gauge check failed: unit=${v.maxUnitarityError}, det=${v.maxDeterminantError}, sStap=${v.maxSingleLinkStapleError}, cStap=${v.maxColumnStapleError}, sOR=${v.maxSingleLinkOrActionDrift}, cOR=${v.maxColumnOrActionDrift}, gAct=${v.maxGaugeInvarianceActionError}, gObs=${v.maxGaugeInvarianceObservableError}`,
  )
  assertExact(
    Math.abs(v.weakCouplingWarpedEquipartitionRatio - 1) < 0.04,
    `Warped weak-coupling equipartition check failed: ratio=${v.weakCouplingWarpedEquipartitionRatio}`,
  )
  assertExact(
    v.columnVsSingleLinkP4DiffZScore < 4.0 && v.columnVsSingleLinkP5DiffZScore < 4.0,
    `Column-vs-single-link detailed balance mismatch: zP4=${v.columnVsSingleLinkP4DiffZScore}, zP5=${v.columnVsSingleLinkP5DiffZScore}`,
  )

  // 3. Fast L = 4 x 5 warped AdS_5 physical point fail-closed phase assertions (g_5^2 = 1.39224, gamma = 1)
  const midPair = report.warpedMidpointL4Phys
  const cellPair = report.warpedCellIntegralL4Phys
  const uvCtrl = report.warpedUvNormalizedControlL4Phys

  // IR-normalized warped AdS_5 (both midpoint and cell-integral):
  //   UV+bulk slices y=0..3 deconfine into 4D Coulomb phase (P4 > 0.70 on y=0..2, P5(0) > 0.99,
  //   cold/hot gap < 0.02, sigma(y=0) < 0.12), while IR slice y=4 decouples (P4(4) < 0.20, P5(3) < 0.25).
  for (const pair of [midPair, cellPair]) {
    assertExact(
      pair.phaseClassification === 'UV_BULK_DECONFINED_IR_DECOUPLED_CONFINED' &&
        pair.hysteresisGapUvBulkP4 < 0.02 &&
        pair.hysteresisGapIrP4 < 0.02 &&
        pair.cold.slices[0]!.plaquette4D.mean > 0.72 &&
        pair.hot.slices[0]!.plaquette4D.mean > 0.72 &&
        pair.cold.slices[3]!.plaquette4D.mean > 0.52 &&
        pair.cold.intervals[0]!.plaquette5D.mean > 0.99 &&
        pair.cold.intervals[2]!.plaquette5D.mean > 0.75 &&
        pair.cold.polyakovCrossCorrUv0ToPreIr > 0.70 &&
        pair.cold.slices[0]!.rhombicStringTensionA4Sq !== null &&
        pair.cold.slices[0]!.rhombicStringTensionA4Sq.mean < 0.12 &&
        pair.cold.slices[4]!.plaquette4D.mean > 0.14 &&
        pair.cold.slices[4]!.plaquette4D.mean < 0.20 &&
        pair.cold.intervals[3]!.plaquette5D.mean < 0.25,
      `IR-normalized warped AdS_5 phase assertion failed for ${pair.label}: phase=${pair.phaseClassification}, uvP4=${pair.cold.uvBulkPlaquette4D.mean}, irP4=${pair.cold.irSlicePlaquette4D.mean}`,
    )
  }

  // Opposite-sign UV-normalized control (a(0) = 1, a(4) = phi^-8, gamma_UV = 1):
  //   All 5 slices decouple and confine deeply (P4 < 0.18 on every slice, P5 < 0.05).
  assertExact(
    uvCtrl.phaseClassification === 'FULL_SLAB_CONFINED' &&
      uvCtrl.cold.uvBulkPlaquette4D.mean < 0.18 &&
      uvCtrl.hot.uvBulkPlaquette4D.mean < 0.18 &&
      uvCtrl.cold.irSlicePlaquette4D.mean < 0.18 &&
      uvCtrl.cold.intervals[0]!.plaquette5D.mean < 0.05,
    `UV-normalized opposite-sign control failed: phase=${uvCtrl.phaseClassification}, uvP4=${uvCtrl.cold.uvBulkPlaquette4D.mean}`,
  )

  // 4. Report summary
  console.log('=============================================================================================================')
  console.log('EXACT WARPED AdS_5 {3,3,3,4,3} 5D SU(3) MONTE CARLO VERIFICATION & FAST L = 4 x 5 SANITY AUDIT')
  console.log('=============================================================================================================')
  console.log(`SplitMix64 1,000-draw bit-exact  : ${v.splitMix64BitExactMatch}`)
  console.log(`Bessel ratio cross-check (a=30)  : err=${v.besselAsymptoticCrossCheckErrAt30.toExponential(2)}`)
  console.log(`High-alpha KP heatbath (<=1e5)   : max |Z|=${v.maxHighAlphaZScore.toFixed(2)} across alpha in {0.3..100000}`)
  for (const row of v.highAlphaHeatbathRows) {
    console.log(
      `  alpha=${padLeft(String(row.alpha), 6)} : exact(1-I2/I1)=${row.exactOneMinusRatio.toExponential(5)} meas=${row.measuredTwoDelta.toExponential(5)} (Z=${row.zScoreMean.toFixed(2)}) | sin2 exact=${row.exactSinSq.toExponential(5)} meas=${row.measuredSinSq.toExponential(5)} (Z=${row.zScoreSinSq.toFixed(2)})`,
    )
  }
  console.log(`Warped continuum F_{MN}^2 match  : Abelian(1e-4) max=${v.maxAbelianContinuumRelErrorAt1eMinus4.toExponential(2)} | Non-Abelian slab max=${v.maxNonAbelianSlabRelError.toExponential(2)}`)
  console.log(`SU(3) & gauge invariants         : unit=${v.maxUnitarityError.toExponential(2)} det=${v.maxDeterminantError.toExponential(2)} gAct=${v.maxGaugeInvarianceActionError.toExponential(2)} gObs=${v.maxGaugeInvarianceObservableError.toExponential(2)}`)
  console.log(`Single-link & column identities  : sStaple=${v.maxSingleLinkStapleError.toExponential(2)} cStaple=${v.maxColumnStapleError.toExponential(2)} sOR=${v.maxSingleLinkOrActionDrift.toExponential(2)} cOR=${v.maxColumnOrActionDrift.toExponential(2)}`)
  console.log(`Equipartition & col-vs-single    : weakEq=${v.weakCouplingWarpedEquipartitionRatio.toFixed(4)} | col-vs-single Z(P4)=${v.columnVsSingleLinkP4DiffZScore.toFixed(2)}, Z(P5)=${v.columnVsSingleLinkP5DiffZScore.toFixed(2)}`)

  formatSliceTable(report.warpedMidpointL4Phys)
  formatSliceTable(report.warpedCellIntegralL4Phys)
  formatSliceTable(report.warpedUvNormalizedControlL4Phys)
  console.log(`\nCompleted fast warped verification in ${elapsedSec.toFixed(2)} s.`)
}

main()
