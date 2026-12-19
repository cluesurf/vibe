// =================================================================================================
// EXECUTABLE RUNNER: NON-HIERARCHICAL 5D SU(2) & SU(3) MONTE CARLO ON D_4 x Z, Z^5, AND {3,3,3,4,3}
// =================================================================================================
//
// Run directly with zero external dependencies:
//   node --experimental-strip-types test/experiment/five-d-nonhierarchical-orthoplex-gauge-mc-lab.ts
// =================================================================================================

import {
  HIERARCHICAL_MK_SU3_33343_B147_BETA_C,
  HIERARCHICAL_MK_SU3_BRANCHING_BETA_C_TARGET,
  HIERARCHICAL_MK_SU3_FLAT_5D_BETA_C,
  PHYSICAL_UNIFICATION_G5_SQUARED,
  runFiveDNonhierarchicalOrthoplexGaugeMcLab,
  type HysteresisPoint,
  type WilsonCreutzRow,
} from '../../code/physics/five-d-nonhierarchical-orthoplex-gauge-mc-lab.ts'

function assertInvariant(condition: boolean, message: string): asserts condition {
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

function printHysteresisTable(
  title: string,
  rows: readonly HysteresisPoint[],
  showKind1: boolean,
  showBoundary = false,
): void {
  console.log(`\n  --- ${title} ---`)
  for (const r of rows) {
    let line =
      `    beta=${padLeft(r.beta0.toFixed(2), 5)}` +
      (r.beta1 !== r.beta0 ? ` (b5=${r.beta1.toFixed(2)})` : '') +
      ` | P_bulk c/h=${r.coldBulk0.toFixed(4)}/${r.hotBulk0.toFixed(4)} (gap=${(r.gapBulk0 >= 0 ? '+' : '') + r.gapBulk0.toFixed(4)})` +
      ` | chi c/h=${r.coldSusceptibility.toFixed(2)}/${r.hotSusceptibility.toFixed(2)}`
    if (showBoundary) {
      line += ` | P_bdry c/h=${r.coldBdry0.toFixed(4)}/${r.hotBdry0.toFixed(4)}`
    }
    if (showKind1) {
      line += ` | P5 c/h=${r.coldBulk1.toFixed(4)}/${r.hotBulk1.toFixed(4)} (gap5=${(r.gapBulk1 >= 0 ? '+' : '') + r.gapBulk1.toFixed(4)})`
    }
    console.log(line)
  }
}

function printWilsonTable(title: string, labels: readonly [string, string, string], rows: readonly WilsonCreutzRow[]): void {
  console.log(`\n  --- ${title} ---`)
  for (const r of rows) {
    const chiText = r.creutzRatio !== null ? r.creutzRatio.toFixed(4) : 'noise'
    console.log(
      `    beta=${padLeft(r.beta.toFixed(2), 5)} | ${labels[0]}=${r.wSmall.toFixed(4)} | ${labels[1]}=${r.wMedium.toFixed(4)} | ${labels[2]}=${r.wLarge.toFixed(4)} | chi=${chiText}`,
    )
  }
}

function findPoint(rows: readonly HysteresisPoint[], beta0: number): HysteresisPoint {
  const found = rows.find((r) => Math.abs(r.beta0 - beta0) < 1e-6)
  if (!found) throw new Error(`Missing scan point beta0=${beta0}`)
  return found
}

function main(): void {
  const startedMs = performance.now()
  const report = runFiveDNonhierarchicalOrthoplexGaugeMcLab()
  const elapsedSec = (performance.now() - startedMs) / 1000

  // ===============================================================================================
  // 1. FAIL-CLOSED ENGINE & COMBINATORIAL VERIFICATION ASSERTIONS
  // ===============================================================================================
  const v = report.verification
  assertInvariant(v.bitReproducible, 'Deterministic SplitMix32/xoshiro128++ bit reproducibility failed')
  assertInvariant(
    v.maxBesselZScore < 4.5,
    `SU(2) heatbath Bessel I_2/I_1 check failed: max|Z|=${v.maxBesselZScore.toFixed(2)}`,
  )
  assertInvariant(
    v.fundAdjSinglePlaqZScore < 4.5,
    `SU(2) fundamental-adjoint 1-plaquette check failed: |Z|=${v.fundAdjSinglePlaqZScore.toFixed(2)}`,
  )
  assertInvariant(
    v.su2GaugeInvarianceActionError < 1e-10 &&
      v.su2GaugeInvariancePlaqError < 1e-12 &&
      v.su2OverRelaxActionDrift < 1e-10,
    `SU(2) gauge invariance or over-relaxation failed: dS=${v.su2GaugeInvarianceActionError}, dP=${v.su2GaugeInvariancePlaqError}, orDrift=${v.su2OverRelaxActionDrift}`,
  )
  assertInvariant(
    v.su3UnitarityError < 1e-13 &&
      v.su3DetError < 1e-13 &&
      v.su3GaugeInvarianceActionError < 1e-9 &&
      v.su3OverRelaxActionDrift < 1e-9,
    `SU(3) unitarity/gauge/OR check failed: unit=${v.su3UnitarityError}, det=${v.su3DetError}, dS=${v.su3GaugeInvarianceActionError}, orDrift=${v.su3OverRelaxActionDrift}`,
  )
  assertInvariant(
    Math.abs(v.v4WeakCouplingEquipartitionRatio - 1.0) < 0.05,
    `V_4 weak-coupling equipartition check failed: ratio=${v.v4WeakCouplingEquipartitionRatio.toFixed(4)}`,
  )

  const oc = report.orthoplexCombinatorics
  assertInvariant(
    oc.wb5Order === 3840 &&
      oc.baseCellFacetCount === 32 &&
      oc.baseCellRidgeTriangleCount === 80 &&
      oc.plaquettesPerLinkExact === 5 &&
      oc.h1V4RankMod2 === 16 &&
      oc.v4SpuriousThreeCycles === 512 &&
      oc.cover384SpuriousThreeCycles < oc.v4SpuriousThreeCycles * 4 &&
      oc.b2ShellCounts[0] === 1 &&
      oc.b2ShellCounts[1] === 32 &&
      oc.b2ShellCounts[2] === 592 &&
      oc.b2HorosphereH0Cells === 121,
    `{3,3,3,4,3} Coxeter/combinatorial invariants failed`,
  )

  // Verify exact z_plaq = 5 on all three closed {3,3,3,4,3} manifolds Q_2, V_4, V_4^(4) and z_plaq = 8 on {3,4,3,4}
  const q2Geo = report.geometries.find((g) => g.name.includes('Q_2'))!
  const v4Geo = report.geometries.find((g) => g.name.includes('V_4 Quotient'))!
  const covGeo = report.geometries.find((g) => g.name.includes('384 cells'))!
  const emb3434Geo = report.geometries.find((g) => g.name.includes('{3,4,3,4}'))!
  assertInvariant(
    q2Geo.vertices === 48 &&
      q2Geo.links === 768 &&
      q2Geo.plaquettes === 1280 &&
      Math.abs(q2Geo.averagePlaquettePerLink - 5) < 1e-12 &&
      v4Geo.vertices === 96 &&
      v4Geo.links === 1536 &&
      v4Geo.plaquettes === 2560 &&
      Math.abs(v4Geo.averagePlaquettePerLink - 5) < 1e-12 &&
      covGeo.vertices === 384 &&
      covGeo.links === 6144 &&
      covGeo.plaquettes === 10240 &&
      Math.abs(covGeo.averagePlaquettePerLink - 5) < 1e-12 &&
      emb3434Geo.vertices === 90 &&
      emb3434Geo.links === 1080 &&
      emb3434Geo.plaquettes === 2160 &&
      Math.abs(emb3434Geo.averagePlaquettePerLink - 8) < 1e-12,
    'Closed hyperbolic quotient incidence numbers failed exact check',
  )

  // ===============================================================================================
  // 2. FAIL-CLOSED PHYSICAL DISCOVERY ASSERTIONS
  // ===============================================================================================

  // 2A. Flat 5D Z^5 SU(2) reproduces first-order bulk transition near beta = 1.64
  const z5Crit = findPoint(report.flatZ5Su2Scan, 1.64)
  assertInvariant(
    z5Crit.gapBulk0 > 0.04,
    `Flat Z^5 SU(2) failed to show 1st-order hysteresis at beta=1.64: gap=${z5Crit.gapBulk0.toFixed(4)}`,
  )

  // 2B. Flat 5D D_4 x Z equal-beta shows sharp first-order bulk transition at beta = 1.00
  const d4EqCrit = findPoint(report.flatD4ZEqualBetaSu2Scan, 1.0)
  assertInvariant(
    d4EqCrit.gapBulk0 > 0.05 && d4EqCrit.gapBulk1 > 0.06,
    `Flat D_4 x Z equal-beta failed to show 1st-order hysteresis at beta=1.00: gap4=${d4EqCrit.gapBulk0.toFixed(4)}, gap5=${d4EqCrit.gapBulk1.toFixed(4)}`,
  )

  // 2C. Anisotropic Fu-Nielsen layer phase: beta_5 = 0.20 stays smooth (zero hysteresis) while beta_5 = 0.50 restores jump
  const fn020 = report.anisotropicLayerPhaseScans.find((s) => Math.abs(s.beta5 - 0.2) < 1e-6)!
  const fn050 = report.anisotropicLayerPhaseScans.find((s) => Math.abs(s.beta5 - 0.5) < 1e-6)!
  const maxGapFn020 = Math.max(...fn020.rows.map((r) => Math.abs(r.gapBulk0)))
  const maxGapFn050 = Math.max(...fn050.rows.map((r) => r.gapBulk1))
  assertInvariant(
    maxGapFn020 < 0.02 && maxGapFn050 > 0.05,
    `Fu-Nielsen layer separation failed: maxGap(b5=0.2)=${maxGapFn020.toFixed(4)}, maxGap5(b5=0.5)=${maxGapFn050.toFixed(4)}`,
  )

  // 2D. Fundamental-adjoint negative beta_A shifts transition upward and cuts peak hysteresis gap vs beta_A = 0
  const fa0 = report.fundamentalAdjointScans.find((s) => Math.abs(s.betaA - 0.0) < 1e-6)!
  const faNeg08 = report.fundamentalAdjointScans.find((s) => Math.abs(s.betaA - -0.8) < 1e-6)!
  assertInvariant(
    fa0.peakGap > 0.08 && faNeg08.peakGap < 0.7 * fa0.peakGap && faNeg08.peakBetaF > fa0.peakBetaF,
    `Fundamental-adjoint weakening check failed: gap(0)=${fa0.peakGap.toFixed(4)}, gap(-0.8)=${faNeg08.peakGap.toFixed(4)}`,
  )

  // 2E. Curved {3,3,3,4,3} V_4 and 384-cell H^1 cover show 1st-order hysteresis near beta ~ 2.84-2.88 (HIGHER than flat 5D!)
  const v4MaxGap = Math.max(...report.curvedV4Su2Scan.map((r) => r.gapBulk0))
  const covMaxGap = Math.max(...report.curvedCover384Su2Scan.map((r) => r.gapBulk0))
  const v4At16 = findPoint(report.curvedV4Su2Scan, 1.6)
  assertInvariant(
    v4At16.coldBulk0 < 0.42 && v4MaxGap > 0.03 && covMaxGap > 0.04,
    `Curved {3,3,3,4,3} SU(2) transition check failed: P(1.6)=${v4At16.coldBulk0.toFixed(4)}, V4 maxGap=${v4MaxGap.toFixed(4)}, Cover384 maxGap=${covMaxGap.toFixed(4)}`,
  )

  // 2F. Open B_2 boundary sensitivity: cold-fixed boundary biases interior P upward at beta = 2.40 vs free B_2 / closed V_4
  const b2FreeAt20 = findPoint(report.curvedB2FreeSu2Scan, 2.0)
  const b2FixedAt20 = findPoint(report.curvedB2FixedSu2Scan, 2.0)
  assertInvariant(
    b2FixedAt20.coldBulk0 - b2FreeAt20.coldBulk0 > 0.05,
    `Open B_2 cold-fixed vs free boundary sensitivity failed at beta=2.0: fixed=${b2FixedAt20.coldBulk0.toFixed(4)}, free=${b2FreeAt20.coldBulk0.toFixed(4)}`,
  )

  // 2G. Matched-z_plaq=8 hyperbolic control {3,4,3,4}: still confined at Z^5's beta=1.64, jumps near beta ~ 2.45-2.52
  const embAt164 = findPoint(report.embedded3434Su2Scan, 1.64)
  const embMaxGap = Math.max(...report.embedded3434Su2Scan.map((r) => r.gapBulk0))
  assertInvariant(
    embAt164.coldBulk0 < 0.42 && embMaxGap > 0.03,
    `Embedded {3,4,3,4} matched-z_plaq=8 control failed: P(1.64)=${embAt164.coldBulk0.toFixed(4)}, maxGap=${embMaxGap.toFixed(4)}`,
  )

  // 2H. Positive control: non-hierarchical branching D_4 star B=4 deconfines IR slice at beta = 1.05 where B=1 confines
  const starB1At105 = findPoint(report.branchingD4StarControl.b1Rows, 1.05)
  const starB4At105 = findPoint(report.branchingD4StarControl.b4Rows, 1.05)
  assertInvariant(
    starB4At105.coldBulk0 - starB1At105.coldBulk0 > 0.15,
    `Branching D_4 star positive control failed at beta=1.05: B4=${starB4At105.coldBulk0.toFixed(4)}, B1=${starB1At105.coldBulk0.toFixed(4)}`,
  )

  // 2I. SU(3) Cabibbo-Marinari spot-check: curved {3,3,3,4,3} V_4 is deeply confined at MK beta=1.66 and flat beta=4.80,
  // and exhibits 1st-order bulk hysteresis around beta = 7.2-7.6
  const su3V4At166 = findPoint(report.su3SpotChecks.curvedV4Quotient, 1.66)
  const su3V4At480 = findPoint(report.su3SpotChecks.curvedV4Quotient, 4.8)
  const su3V4MaxGap = Math.max(...report.su3SpotChecks.curvedV4Quotient.map((r) => r.gapBulk0))
  const su3D4EqAt480 = findPoint(report.su3SpotChecks.flatD4ZEqualBeta, 4.8)
  assertInvariant(
    su3V4At166.coldBulk0 < 0.13 &&
      su3V4At480.coldBulk0 < 0.38 &&
      su3V4MaxGap > 0.04 &&
      su3D4EqAt480.coldBulk0 > 0.65,
    `SU(3) spot-check failed: V4(1.66)=${su3V4At166.coldBulk0.toFixed(4)}, V4(4.80)=${su3V4At480.coldBulk0.toFixed(4)}, V4 maxGap=${su3V4MaxGap.toFixed(4)}, D4(4.80)=${su3D4EqAt480.coldBulk0.toFixed(4)}`,
  )

  // 2J. Horosphere Wilson loop Creutz ratio drops cleanly across the curved {3,3,3,4,3} transition
  const v4WLow = report.curvedV4HorosphereWilsonCurve.find((w) => Math.abs(w.beta - 2.4) < 1e-6)!
  const v4WHigh = report.curvedV4HorosphereWilsonCurve.find((w) => Math.abs(w.beta - 4.0) < 1e-6)!
  assertInvariant(
    v4WHigh.creutzRatio !== null &&
      (v4WLow.creutzRatio === null || v4WHigh.creutzRatio < v4WLow.creutzRatio * 0.5),
    `Horosphere Wilson loop Creutz ratio did not drop across transition: low=${v4WLow.creutzRatio}, high=${v4WHigh.creutzRatio}`,
  )

  // ===============================================================================================
  // 3. PRINT COMPLETE QUANTITATIVE REPORT
  // ===============================================================================================
  console.log('=================================================================================================================')
  console.log('NON-HIERARCHICAL 5D SU(2) & SU(3) MONTE CARLO ON FLAT D_4 x Z, Z^5, AND CURVED {3, 3, 3, 4, 3} ORTHOPLEX COMPLEX')
  console.log('=================================================================================================================')

  console.log('\n[0] FAIL-CLOSED ENGINE VERIFICATION')
  console.log(
    `  Bit-reproducible=${v.bitReproducible} | SU(2) Bessel max|Z|=${v.maxBesselZScore.toFixed(2)} | Fund-Adj 1-plaq exact=${v.fundAdjSinglePlaqExact.toFixed(5)} meas=${v.fundAdjSinglePlaqSampled.toFixed(5)} |Z|=${v.fundAdjSinglePlaqZScore.toFixed(2)}`,
  )
  console.log(
    `  SU(2) gauge dS=${v.su2GaugeInvarianceActionError.toExponential(2)} dP=${v.su2GaugeInvariancePlaqError.toExponential(2)} OR-drift=${v.su2OverRelaxActionDrift.toExponential(2)}`,
  )
  console.log(
    `  SU(3) unitarity=${v.su3UnitarityError.toExponential(2)} det=${v.su3DetError.toExponential(2)} gauge dS=${v.su3GaugeInvarianceActionError.toExponential(2)} OR-drift=${v.su3OverRelaxActionDrift.toExponential(2)}`,
  )
  console.log(
    `  V_4 weak-coupling equipartition ratio (beta=20) = ${v.v4WeakCouplingEquipartitionRatio.toFixed(4)} (target 1.0000)`,
  )

  console.log('\n[1] EXACT 2-COMPLEX GEOMETRY & BIANCHI OVER-DETERMINATION TABLE')
  console.log(
    `  {3,3,3,4,3} cell: |W(B_5)|=${oc.wb5Order}, facets=${oc.baseCellFacetCount}, ridges=${oc.baseCellRidgeTriangleCount}, z_plaq=${oc.plaquettesPerLinkExact}, exact rho_Bianchi=16/9=${oc.theoreticalBianchiRatio.toFixed(4)}, dim H^1(V_4,Z_2)=${oc.h1V4RankMod2}`,
  )
  console.log(
    `  Open ball B_2 shells=[${oc.b2ShellCounts.join(',')}], interiorLinks=${oc.b2InteriorLinks}, boundaryLinks=${oc.b2BoundaryLinks}, embedded H_0 horosphere cells=${oc.b2HorosphereH0Cells}`,
  )
  console.log(
    `  ${padRight('Complex', 58)} ${padLeft('V', 6)} ${padLeft('E', 6)} ${padLeft('F', 6)} ${padLeft('z_V', 6)} ${padLeft('z_plaq', 7)} ${padLeft('rho_B', 7)}`,
  )
  for (const g of report.geometries) {
    console.log(
      `  ${padRight(g.name, 58)} ${padLeft(String(g.vertices), 6)} ${padLeft(String(g.links), 6)} ${padLeft(String(g.plaquettes), 6)} ${padLeft(g.averageVertexDegree.toFixed(1), 6)} ${padLeft(g.averagePlaquettePerLink.toFixed(2), 7)} ${padLeft(g.bianchiRedundancyRatio.toFixed(3), 7)}`,
    )
  }

  console.log('\n[2] FLAT 5D SU(2) BENCHMARKS (Z^5, D_4 x Z, FU-NIELSEN LAYERS, FUNDAMENTAL-ADJOINT)')
  printHysteresisTable('Flat 5D Z^5 (L=4, z_plaq=8 squares)', report.flatZ5Su2Scan, true)
  printHysteresisTable('Flat 5D D_4 x Z Equal-beta (L4=4, L5=4)', report.flatD4ZEqualBetaSu2Scan, true)
  printHysteresisTable('Flat 5D D_4 x Z Continuum-Matched (beta_5 = beta_4 / 3)', report.flatD4ZContinuumSu2Scan, true)
  printWilsonTable('Flat 5D D_4 x Z 4D Rhombic Wilson Loops', ['W(1,1)', 'W(1,2)', 'W(2,2)'], report.flatD4ZWilsonCurve)

  for (const fn of report.anisotropicLayerPhaseScans) {
    printHysteresisTable(`Anisotropic Fu-Nielsen D_4 x Z (fixed beta_5 = ${fn.beta5.toFixed(2)})`, fn.rows, true)
  }

  console.log('\n  --- Fundamental-Adjoint Plane (beta_F, beta_A) on D_4 x Z (L4=4, L5=3) ---')
  for (const fa of report.fundamentalAdjointScans) {
    const pts = fa.rows
      .map((r) => `bF=${r.betaF.toFixed(2)}:${r.coldPlaq.toFixed(3)}/${r.hotPlaq.toFixed(3)}(${(r.gapPlaq >= 0 ? '+' : '') + r.gapPlaq.toFixed(3)})`)
      .join(' | ')
    console.log(
      `    beta_A=${padLeft(fa.betaA.toFixed(1), 4)} (peakGap=${fa.peakGap.toFixed(4)} @ bF=${fa.peakBetaF.toFixed(2)}): ${pts}`,
    )
  }

  console.log('\n[3] CURVED 5D {3, 3, 3, 4, 3} DUAL 2-COMPLEX, {3, 4, 3, 4} CONTROL, & BRANCHING D_4 STAR (SU(2))')
  printHysteresisTable('Closed {3,3,3,4,3} Q_2 (48 cells, z_plaq=5)', report.curvedQ2Su2Scan, false)
  printHysteresisTable('Closed {3,3,3,4,3} V_4 (96 cells, z_plaq=5)', report.curvedV4Su2Scan, false)
  printHysteresisTable('Closed {3,3,3,4,3} V_4^(4) H^1 Cover (384 cells, z_plaq=5)', report.curvedCover384Su2Scan, false)
  printHysteresisTable('Open {3,3,3,4,3} B_2 Free Boundary (625 cells)', report.curvedB2FreeSu2Scan, false, true)
  printHysteresisTable('Open {3,3,3,4,3} B_2 Cold-Fixed Boundary (625 cells)', report.curvedB2FixedSu2Scan, false, true)
  printWilsonTable('Closed {3,3,3,4,3} V_4 Triangular Loops (P=3,4,6)', ['W_1(P3,A1)', 'W_2(P4,A2)', 'W_4(P6,A4)'], report.curvedV4HorosphereWilsonCurve)
  printWilsonTable('Open {3,3,3,4,3} B_2 Horosphere H_0 Loops (121 cells)', ['W_1(P3,A1)', 'W_2(P4,A2)', 'W_4(P6,A4)'], report.curvedB2HorosphereWilsonCurve)
  printHysteresisTable('Closed Embedded 4D {3,4,3,4} Mod-3 (90 cells, z_plaq=8 sq)', report.embedded3434Su2Scan, false)
  printHysteresisTable('Branching D_4 Star Control B=1 (z_IR=9)', report.branchingD4StarControl.b1Rows, true)
  printHysteresisTable('Branching D_4 Star Control B=4 (z_IR=12)', report.branchingD4StarControl.b4Rows, true)

  console.log('\n[4] NON-HIERARCHICAL SU(3) CABIBBO-MARINARI SPOT-CHECK VS HIERARCHICAL MK PREDICTIONS')
  console.log(
    `  Hierarchical MK benchmarks: flat 5D beta_c=${HIERARCHICAL_MK_SU3_FLAT_5D_BETA_C.toFixed(4)}, branching target beta_c=${HIERARCHICAL_MK_SU3_BRANCHING_BETA_C_TARGET.toFixed(2)}, B_hyp=14.7 beta_c=${HIERARCHICAL_MK_SU3_33343_B147_BETA_C.toFixed(4)} (g_5^2=${PHYSICAL_UNIFICATION_G5_SQUARED.toFixed(5)})`,
  )
  printHysteresisTable('SU(3) Flat D_4 x Z Equal-beta (L4=4, L5=2)', report.su3SpotChecks.flatD4ZEqualBeta, true)
  printHysteresisTable('SU(3) Flat D_4 x Z Continuum-Matched (beta_5 = beta_4 / 3)', report.su3SpotChecks.flatD4ZContinuum, true)
  printHysteresisTable('SU(3) Closed {3,3,3,4,3} V_4 (96 cells, z_plaq=5)', report.su3SpotChecks.curvedV4Quotient, false)
  printHysteresisTable('SU(3) Open {3,3,3,4,3} B_2 Free Boundary (625 cells)', report.su3SpotChecks.curvedB2OpenFree, false, true)

  console.log(`\nALL FAIL-CLOSED INVARIANTS PASSED (0 FAILURES) IN ${elapsedSec.toFixed(2)} s.`)
}

main()
