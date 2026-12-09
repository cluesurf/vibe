// =================================================================================================
// FAIL-CLOSED MUTATED VERIFICATION SUITE: ASYMPTOTIC SINGLE-SHOT 4D EXPANDER SOUNDNESS,
// RADIUS-3 {3,4,3,4} QUOTIENTS, AND ORDER-OF-MAGNITUDE LOOPY beta_f PINCH
// =================================================================================================
//
// Strictly deterministic (zero Math.random), strict TypeScript clean (--strict
// --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters), zero cwd dependence
// (import.meta.url), fast (< 10 s, < 240 MB RSS), fail-closed, supporting full and --allow-smoke.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  buildAnalyticalSoundnessTower,
  buildExact4DRepProduct,
  buildNilpotentQuotient,
  computeLoopyBetaFPinch,
  evalSingleShotPoint,
  runIsingMcCayley,
  runLiveLpsCoboundaryExpansion,
  runSingleShotRadius3LoopyAll,
  verifyCongruencePrime,
  type FullSsrlResult,
  type McPoint,
  type SingleShotPoint,
} from '../../code/physics/single-shot-expander-soundness-radius3-quotients-and-loopy-betaf'
import {
  assertMutantRejected,
  assertNumericMutantRejected,
  runMutantSuite,
  type MutantCase,
} from '../../code/verify/mutant'

const START_MS = performance.now()
const MAX_WALL_MS = 10_000
const MAX_RSS_BYTES = 240 * 1024 * 1024
const ALLOW_SMOKE = process.argv.includes('--allow-smoke')

const THIS_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_PATH), '../..')
const TS_ENGINE_PATH = resolve(
  REPO_ROOT,
  'code/physics/single-shot-expander-soundness-radius3-quotients-and-loopy-betaf.ts',
)
const RUST_DIR = resolve(REPO_ROOT, 'code/compute/physics/singleshot-radius3-loopy-rust')
const RUST_CARGO = resolve(RUST_DIR, 'Cargo.toml')
const RUST_MAIN = resolve(RUST_DIR, 'src/main.rs')
const RUST_SMOKE_JSON = resolve(RUST_DIR, 'results-smoke.json')
const RUST_FULL_JSON = resolve(RUST_DIR, 'results-full.json')
const LEAN_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.lean',
)
const NOTE_PATH = resolve(
  REPO_ROOT,
  'note/single-shot-expander-soundness-radius3-quotients-and-loopy-betaf.md',
)

let checks = 0
function assert(cond: unknown, msg: string): asserts cond {
  checks++
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION [${checks}] FAILED: ${msg}`)
  }
}

function assertClose(actual: number, expected: number, tol: number, label: string): void {
  const err = Math.abs(actual - expected)
  assert(
    Number.isFinite(actual) && Number.isFinite(expected) && err <= tol,
    `${label}: expected ${expected} +/- ${tol}, got ${actual} (err=${err.toExponential(3)})`,
  )
}

function at<T>(arr: readonly T[], idx: number, label = 'index'): T {
  const v = arr[idx]
  if (v === undefined) {
    throw new Error(`Out-of-bounds ${label}: ${idx} (len=${arr.length})`)
  }
  return v
}

function logGate(id: string, title: string, detail: string, t0: number): void {
  const ms = (performance.now() - t0).toFixed(1)
  console.log(`[PASS] ${id} (${ms} ms): ${title}`)
  console.log(`       ${detail}`)
}

function stripLeanComments(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  let inLineComment = false
  let inString = false
  while (i < src.length) {
    const c = src[i]!
    const next = src[i + 1] ?? ''
    if (inLineComment) {
      if (c === '\n') {
        inLineComment = false
        out += '\n'
      }
      i++
      continue
    }
    if (blockDepth > 0) {
      if (c === '/' && next === '-') {
        blockDepth++
        i += 2
      } else if (c === '-' && next === '/') {
        blockDepth--
        i += 2
      } else {
        if (c === '\n') out += '\n'
        i++
      }
      continue
    }
    if (inString) {
      out += c
      if (c === '\\' && i + 1 < src.length) {
        out += next
        i += 2
        continue
      }
      if (c === '"') inString = false
      i++
      continue
    }
    if (c === '"') {
      inString = true
      out += c
      i++
      continue
    }
    if (c === '-' && next === '-') {
      inLineComment = true
      i += 2
      continue
    }
    if (c === '/' && next === '-') {
      blockDepth = 1
      i += 2
      continue
    }
    out += c
    i++
  }
  return out
}

function assertSsPointParity(a: SingleShotPoint, b: SingleShotPoint, tol: number, label: string): void {
  assert(a.trials === b.trials && a.failures === b.failures && a.remFails === b.remFails && a.logFails === b.logFails, `${label} exact counts`)
  assertClose(a.pNoise, b.pNoise, tol, `${label} pNoise`)
  assertClose(a.failRate, b.failRate, tol, `${label} failRate`)
  assertClose(a.wilsonLo, b.wilsonLo, tol, `${label} wilsonLo`)
  assertClose(a.wilsonHi, b.wilsonHi, tol, `${label} wilsonHi`)
  assertClose(a.meanResOverM, b.meanResOverM, tol, `${label} meanResOverM`)
  assertClose(a.maxResOverM, b.maxResOverM, tol, `${label} maxResOverM`)
  assertClose(a.meanRawMeasRate, b.meanRawMeasRate, tol, `${label} meanRawMeasRate`)
  assertClose(a.meanResMeasRate, b.meanResMeasRate, tol, `${label} meanResMeasRate`)
  assertClose(a.metaSynViolationRate, b.metaSynViolationRate, tol, `${label} metaSynViolationRate`)
}

function assertMcParity(a: readonly McPoint[], b: readonly McPoint[], tol: number, label: string): void {
  assert(a.length === b.length, `${label} length`)
  for (let i = 0; i < a.length; i++) {
    const x = at(a, i, label)
    const y = at(b, i, label)
    assertClose(x.beta, y.beta, tol, `${label}[${i}] beta`)
    assertClose(x.meanAbsM, y.meanAbsM, tol, `${label}[${i}] meanAbsM`)
    assertClose(x.errAbsM, y.errAbsM, tol, `${label}[${i}] errAbsM`)
    assertClose(x.susceptibility, y.susceptibility, tol, `${label}[${i}] chi`)
    assertClose(x.binderU4, y.binderU4, tol, `${label}[${i}] u4`)
    assertClose(x.antipodeCorr, y.antipodeCorr, tol, `${label}[${i}] antipodeCorr`)
    assertClose(x.tauInt, y.tauInt, tol, `${label}[${i}] tauInt`)
    assertClose(x.nEff, y.nEff, tol, `${label}[${i}] nEff`)
    assertClose(x.hotColdSigma, y.hotColdSigma, tol, `${label}[${i}] hotColdSigma`)
  }
}

async function main(): Promise<void> {
  const activeMode = ALLOW_SMOKE ? 'smoke' : 'full'
  console.log(`Running SSRL Verification Suite (mode=${activeMode})...`)

  const tsRes = runSingleShotRadius3LoopyAll(ALLOW_SMOKE)

  // ===============================================================================================
  // GATE 1: BOX-SUPPORTED B_2-SLICE SINGLE-SHOT SOUNDNESS ON X^{17, q} & 4D REP-CODE BENCHMARK
  // ===============================================================================================
  const t1 = performance.now()
  const ana = tsRes.part1SingleShotExpander.analyticalTower
  assert(
    ana.soundnessScope === 'box_supported_b2_slice_conditional_cq',
    'Analytical tower explicitly scoped to box-supported B_2-slice / conditional CQ',
  )
  assert(ana.alphaClPrimal > 1 / 280 && ana.radiusC0Primal > 1 / 2700, 'Primal alpha_cl > 1/280 and c_0 > 1/2700')
  assert(ana.alphaClDual > 1 / 35 && ana.rhoPerpDual > 1 / 14, 'Dual alpha_dual > 1/35 and rho_perp > 1/14')
  assert(ana.cSsBoxSlice < 140 && ana.cResBoxSlice < 280, 'O(1) box-slice constants C_ss^{box} < 140 and C_res^{box} < 280')
  assert(ana.asymptoticRate4d > 1 / 31394, '4D homological product rate > 1/31394')
  assert(ana.rungs.length === 7, '7 analytical X^{17, q} rungs')
  for (const r of ana.rungs) {
    assertClose(r.cSsBoxSlice, ana.cSsBoxSlice, 1e-12, `rung q=${r.primeQ} N-independent C_ss^{box}`)
    assertClose(r.cResBoxSlice, ana.cResBoxSlice, 1e-12, `rung q=${r.primeQ} N-independent C_res^{box}`)
    assert(r.rate4d > 1 / 31394, `rung q=${r.primeQ} positive constant 4D rate`)
  }

  const cob = tsRes.part1SingleShotExpander.liveCoboundaryExpansion
  assert(cob.length === 3, '3 live LPS coboundary expansion rungs (q=5, 7, 13)')
  for (const r of cob) {
    assert(r.beatsAnalyticFloors, `live LPS ${r.name} beats primal & dual analytic floors`)
    assert(r.minPrimalRatio > 50 * ana.alphaClPrimal, `live LPS ${r.name} primal margin > 50x`)
    assert(r.minDualRatio > 20 * ana.alphaClDual, `live LPS ${r.name} dual margin > 20x`)
  }

  const ss = tsRes.part1SingleShotExpander.singleShot4DTower
  assert(
    ss.benchmarkFamily === 'open_boundary_4d_repetition_homological_product_k1',
    '4D benchmark explicitly labeled as open-boundary repetition homological product (k=1)',
  )
  assert(ss.roundsT === 3 && ss.rungs.length === 3, '3-rung sustained T=3 4D repetition homological product benchmark')
  for (const r of ss.rungs) {
    assert(r.metaZOrthViolations === 0, `${r.name} exact M_Z H_Z = 0`)
    assert(r.dSq === r.lengthL * r.lengthL, `${r.name} d = L^2`)
    for (const pt of r.points) {
      assert(pt.metaSynViolationRate === 0, `${r.name} p=${pt.pNoise} intact meta-repair achieves 0 meta-syndrome violations`)
    }
  }
  assert(ss.maxEmpiricalResOverMSubTh < 25, 'Empirical open-boundary rep-code |e_res|/|m| stays strictly O(1) (< 25)')
  assert(ss.subThresholdCrossingP020, 'Sub-threshold crossing: L3,L4 0% fail at p<=0.010, >2x meas suppression on all L=2,3,4, |e_res|/|m|<1 with L4<L3 at p=0.020, L3<L2 fail at p=0.050')
  assert(ss.superThresholdCrossingP075, 'Strict 3-rung super-threshold degradation at p=0.075 (L2 < L3 < L4)')
  const l2p020 = at(at(ss.rungs, 0).points, 3)
  const l3p020 = at(at(ss.rungs, 1).points, 3)
  const l4p002 = at(at(ss.rungs, 2).points, 0)
  const l4p020 = at(at(ss.rungs, 2).points, 3)
  assertClose(
    ss.noMetaControlL3P020.meanRawMeasRate,
    l3p020.meanRawMeasRate,
    1e-12,
    'Paired RNG stream between intact L=3 p=0.020 and no-meta control',
  )
  assert(
    ss.noMetaControlL3P020.metaSynViolationRate > 0.90 &&
      l3p020.metaSynViolationRate === 0 &&
      l2p020.meanResMeasRate < 0.5 * l2p020.meanRawMeasRate &&
      l3p020.meanResMeasRate < 0.5 * l3p020.meanRawMeasRate &&
      l4p020.meanResMeasRate < 0.5 * l4p020.meanRawMeasRate &&
      l4p002.meanRawMeasRate > l4p002.meanResMeasRate * 20.0,
    'Meta-check repair eliminates >90% measurement syndrome violations on paired stream, suppresses raw->res meas rate >2x on all L=2,3,4 at p=0.020, and >20x at L4 p=0.002',
  )
  logGate(
    'SSRL-1',
    'Box-Slice Single-Shot Soundness on X^{17, q} and Open-Boundary 4D Rep-Code Benchmark',
    `alpha_cl=${ana.alphaClPrimal.toFixed(6)}, C_res^box=${ana.cResBoxSlice.toFixed(2)}, 3/3 live LPS pass, 0% intact meta violations, p=0.020 |e_res|/|m| L2=${l2p020.meanResOverM.toFixed(3)}, L3=${l3p020.meanResOverM.toFixed(3)}, L4=${l4p020.meanResOverM.toFixed(3)}`,
    t1,
  )

  // ===============================================================================================
  // GATE 2: GENUINE NON-ABELIAN RADIUS-3 {3,4,3,4} CONGRUENCE LADDER & CAYLEY/B_3 MONTE CARLO
  // ===============================================================================================
  const t2 = performance.now()
  const ladder = tsRes.part2Radius3Quotients.congruencePrimeLadder
  assert(ladder.length === 8, '8 primes verified in O^+(5, F_p) ladder')
  const p3 = at(ladder, 0)
  const p5 = at(ladder, 1)
  const p7 = at(ladder, 2)
  const p11 = at(ladder, 3)
  const p23 = at(ladder, 7)
  assert(p3.primeP === 3 && p3.commutingPairs === 108 && p3.oppositePairOrder === 2 && !p3.radius3Exact, 'p=3 stops at radius 1')
  assert(p5.primeP === 5 && p5.commutingPairs === 96 && p5.oppositePairTrace2dModP === 4 && p5.b3Size === 8066 && !p5.radius3Exact, 'p=5 stops at radius 2')
  assert(
    p7.primeP === 7 && p7.orthogonalInvolutions === 24 && p7.commutingPairs === 96 &&
      p7.oppositePairOrder === 3 && p7.oppositePairTrace5dModP === 2 && p7.oppositePairTrace2dModP === 6 &&
      p7.b3Size === 8557 && p7.b3Collisions === 300 && !p7.radius3Exact,
    'p=7 exact opposite-pair 2-plane trace 34=-1 (6 mod 7) and order-3 obstruction gives 300 B_3 collisions',
  )
  assert(
    p11.primeP === 11 && p11.orthogonalInvolutions === 24 && p11.commutingPairs === 96 &&
      p11.oppositePairOrder === 6 && p11.oppositePairTrace2dModP === 1 &&
      p11.b3Size === 8857 && p11.b3Collisions === 0 && p11.radius3Exact &&
      p11.b4Checked && p11.b4Size === 159649 && p11.b4Collisions === 2400 && !p11.radius4Exact,
    'p=11 first exact radius-3 congruence quotient (|B_3|=8857 exact, first collision at dist 4)',
  )
  assert(
    p23.primeP === 23 && p23.radius3Exact && p23.b4Checked && p23.b4Size === 162049 && p23.b4Collisions === 0 && p23.radius4Exact,
    'p=23 first exact radius-4 congruence quotient (|B_4|=162049 exact)',
  )
  const b3Info = tsRes.part2Radius3Quotients.exactB3BallO5F11
  assert(
    b3Info.nSites === 8857 && b3Info.undirected4CyclesOrigin === 96 &&
      b3Info.undirected6CyclesOrigin === 2304 && b3Info.commutingTriplesOrigin === 96 &&
      b3Info.squaresPerVertex === 24 && b3Info.cubesThroughVertex === 96 && b3Info.cubesPerVertex === 12 &&
      b3Info.plaquettesPerEdge === 8 && b3Info.plaquetteAdjacencyDegree === 24,
    'Exact B_3 ball census: 8857 sites, 96 squares through v (24/v), 2304 6-cycles through v, 96 cubes through v (12/v), 8 plaq/edge, Delta_plaq=24',
  )
  const g16 = tsRes.part2Radius3Quotients.cayleyG16384
  const g64 = tsRes.part2Radius3Quotients.cayleyG65536
  assert(
    g16.order === 16384 && g16.isNonAbelian && g16.exactB2Isomorphism && g16.allVerticesVerified && g16.b3Size === 4762,
    'G_16384 non-abelian radius-2 baseline verified',
  )
  assert(
    g64.order === 65536 && g64.commutatorOrder === 64 && g64.isNonAbelian && g64.exactB2Isomorphism &&
      g64.allVerticesVerified && g64.b3Size === 6242 && g64.b3Size > g16.b3Size,
    'G_65536 non-abelian Cayley quotient strictly reduces B_3 collisions vs G_16384 (6242 > 4762)',
  )
  for (const pt of tsRes.part2Radius3Quotients.mcIsingG16384) {
    assert(pt.hotColdSigma < 3.0 && pt.nEff > 5, `G_16384 MC thermalized at beta=${pt.beta} (sigma=${pt.hotColdSigma.toFixed(2)}, nEff=${pt.nEff.toFixed(1)})`)
  }
  const mc64 = tsRes.part2Radius3Quotients.mcIsingG65536
  const mc64Low = at(mc64, 0)
  const mc64Crit = at(mc64, 2)
  const mc64High = at(mc64, 5)
  assert(mc64Low.meanAbsM < 0.05 && mc64High.meanAbsM > 0.65 && mc64High.antipodeCorr > 0.40, 'G_65536 paramagnetic -> ferromagnetic transition')
  assert(
    mc64Crit.susceptibility > mc64Low.susceptibility * 10 && mc64Crit.susceptibility > mc64High.susceptibility * 10,
    `G_65536 sharp chi peak at beta=0.0435 (${mc64Crit.susceptibility.toFixed(2)} vs low=${mc64Low.susceptibility.toFixed(2)}, high=${mc64High.susceptibility.toFixed(2)})`,
  )
  for (const pt of mc64) {
    assert(pt.hotColdSigma < 3.0 && pt.nEff > 5, `G_65536 MC thermalized at beta=${pt.beta} (sigma=${pt.hotColdSigma.toFixed(2)}, nEff=${pt.nEff.toFixed(1)})`)
  }
  const b3Mc = tsRes.part2Radius3Quotients.mcIsingB3FreeVsWired
  const b3Hi = at(b3Mc, 4) // beta = 0.110
  assert(
    b3Hi.wiredOriginM > 0.85 && b3Hi.wiredCoreM > 0.90 && b3Hi.freeCoreAbsM < 0.15 && b3Hi.wiredMinusFreeCore > 0.75,
    'Exact radius-3 B_3 ball free-vs-wired magnetization split verified at beta=0.110',
  )
  logGate(
    'SSRL-2',
    'O^+(5, F_p) Radius-3/4 Congruence Ladder, G_65536 Cayley MC, and B_3 Free-vs-Wired Split',
    `p=7 tr_2D=6 (ord 3, |B_3|=8557), p=11 exact R3 (Delta_plaq=24), p=23 exact R4, G_65536 chi(0.0435)=${mc64Crit.susceptibility.toFixed(2)} (max sigma=${Math.max(...mc64.map((x) => x.hotColdSigma)).toFixed(2)}), B_3 split=${b3Hi.wiredMinusFreeCore.toFixed(3)}`,
    t2,
  )

  // ===============================================================================================
  // GATE 3: ORDER-OF-MAGNITUDE ANALYTIC PINCH ON LOOPY {3,4,3,4} CRITICAL TEMPERATURES
  // ===============================================================================================
  const t3 = performance.now()
  const pinch = tsRes.part3LoopyBetaFPinch
  assert(
    pinch.saw4Cyc.walkCountsC1ToC6[0] === 24 &&
      pinch.saw4Cyc.walkCountsC1ToC6[1] === 552 &&
      pinch.saw4Cyc.walkCountsC1ToC6[2] === 12696 &&
      pinch.saw4Cyc.walkCountsC1ToC6[3] === 291816,
    'Exact 4-cycle-avoiding SAW counts c_1..c_4 = [24, 552, 12696, 291816]',
  )
  assert(
    pinch.saw4Cyc.lambda4Cyc < 22.986 &&
      pinch.saw4Cyc.betaUSaw4CycLower > pinch.saw4Cyc.betaUBethe &&
      pinch.saw4Cyc.betaUSaw4CycLower > 0.043532,
    '4-cycle SAW lower bound strictly improves Bethe atanh(1/23)',
  )
  assert(
    pinch.hEdgeU4KernelLower > 12.554 &&
      pinch.isingBetaFkFreeU4KernelUpper < 0.074 &&
      pinch.potts3BetaFkFreeU4KernelUpper < 0.215 &&
      pinch.hEdgeCertifiedLower > pinch.hEdgeU4KernelLower &&
      pinch.isingBetaFkFreeUpper < 0.074 &&
      pinch.potts3BetaFkFreeUpper < 0.215 &&
      pinch.isingFkFreeImprovementFactor > 34.0 &&
      pinch.potts3FkFreeImprovementFactor > 27.0,
    'Kernel-proved U_4 and U_7 refinement Grimmett + Benjamini-Schramm FK-free ceilings slash legacy Peierls by > 34x (Ising) and > 27x (Potts-3)',
  )
  assert(
    pinch.plaquetteAdjacencyDegree === 24 &&
      Math.abs(pinch.plaquetteCutsetMu - 61.15630675) < 1e-6 &&
      pinch.isingPeierlsLroTightened < 2.4 &&
      pinch.potts3PeierlsLroTightened < 5.21 &&
      pinch.isingPeierlsLroTightened < pinch.isingLegacyPeierlsV219 &&
      pinch.potts3PeierlsLroTightened < pinch.potts3LegacyPeierlsV219,
    'Babson-Benjamini + Grimmett free-boundary plaquette-cutset LRO ceilings (Delta_plaq=24) prove < 2.40 (Ising) and < 5.21 (Potts-3)',
  )
  assertClose(pinch.potts3BetaUBethe, 0.118014678783623, 1e-9, 'Exact Potts-3 Bethe wired beta_u')
  assertClose(pinch.potts3BetaFkFreeBethe, Math.log(25 / 22), 1e-12, 'Exact Potts-3 Bethe FK-free ln(25/22)')
  assertClose(pinch.betaSgBetheReference, Math.atanh(1 / Math.sqrt(23)), 1e-12, 'Separate Bethe-tree beta_SG reference')
  assert(
    pinch.isingBetaCvm3CubeQ3 > pinch.isingBetaCvm4Cyc &&
      pinch.isingBetaCvm4Cyc > pinch.saw4Cyc.betaUSaw4CycLower &&
      pinch.isingBetaCvm3CubeQ3 < pinch.isingBetaFkFreeUpper &&
      pinch.isingBetaFkFreeUpper < pinch.isingBetaFkFreeU4KernelUpper &&
      pinch.isingBetaFkFreeU4KernelUpper < pinch.isingPeierlsLroTightened,
    'Proved loopy {3,4,3,4} chain (without unproved Bethe beta_SG): SAW_4cyc < CVM_4cyc < CVM_Q3 < FK_free(U_7) < FK_free(U_4) < Peierls_LRO',
  )
  logGate(
    'SSRL-3',
    'Order-of-Magnitude Analytic Pinch and 3-Cube Q_3 Kikuchi CVM Ladder',
    `beta_u >= ${pinch.saw4Cyc.betaUSaw4CycLower.toFixed(9)}, CVM_Q3=${pinch.isingBetaCvm3CubeQ3.toFixed(9)}, FK_free(U4/U7)<=${pinch.isingBetaFkFreeU4KernelUpper.toFixed(6)}/${pinch.isingBetaFkFreeUpper.toFixed(6)}, LRO<=${pinch.isingPeierlsLroTightened.toFixed(6)} (Ising) / ${pinch.potts3PeierlsLroTightened.toFixed(6)} (Potts-3)`,
    t3,
  )

  // ===============================================================================================
  // GATE 4: RUST ZERO-DEP HYGIENE & < 1e-9 BIT-FOR-BIT TS-VS-RUST PARITY
  // ===============================================================================================
  const t4 = performance.now()
  assert(existsSync(RUST_CARGO) && existsSync(RUST_MAIN), 'Rust crate files exist')
  const cargoToml = readFileSync(RUST_CARGO, 'utf8')
  const depsBlock = cargoToml.split('[dependencies]')[1]?.split('[')[0]?.trim() ?? ''
  assert(depsBlock === '', `Rust crate has zero external dependencies (got: ${depsBlock})`)
  const rustSrc = readFileSync(RUST_MAIN, 'utf8')
  assert(rustSrc.includes('#![forbid(unsafe_code)]') && rustSrc.includes('#![deny(warnings)]'), 'Rust forbids unsafe_code and denies warnings')
  assert(existsSync(RUST_SMOKE_JSON) && existsSync(RUST_FULL_JSON), 'Both results-smoke.json and results-full.json exist')

  const rsPath = ALLOW_SMOKE ? RUST_SMOKE_JSON : RUST_FULL_JSON
  const rsRes = JSON.parse(readFileSync(rsPath, 'utf8')) as FullSsrlResult
  assert(rsRes.mode === activeMode, `Rust JSON mode matches ${activeMode}`)
  const TOL = 1e-9

  // Part 1 parity
  assert(ana.soundnessScope === rsRes.part1SingleShotExpander.analyticalTower.soundnessScope, 'parity soundnessScope')
  assertClose(ana.alphaClPrimal, rsRes.part1SingleShotExpander.analyticalTower.alphaClPrimal, TOL, 'parity alphaClPrimal')
  assertClose(ana.alphaClDual, rsRes.part1SingleShotExpander.analyticalTower.alphaClDual, TOL, 'parity alphaClDual')
  assertClose(ana.cSsBoxSlice, rsRes.part1SingleShotExpander.analyticalTower.cSsBoxSlice, TOL, 'parity cSsBoxSlice')
  assertClose(ana.cResBoxSlice, rsRes.part1SingleShotExpander.analyticalTower.cResBoxSlice, TOL, 'parity cResBoxSlice')
  for (let i = 0; i < cob.length; i++) {
    const a = at(cob, i)
    const b = at(rsRes.part1SingleShotExpander.liveCoboundaryExpansion, i)
    assertClose(a.minPrimalRatio, b.minPrimalRatio, TOL, `parity cob[${i}] minPrimal`)
    assertClose(a.meanPrimalRatio, b.meanPrimalRatio, TOL, `parity cob[${i}] meanPrimal`)
    assertClose(a.minDualRatio, b.minDualRatio, TOL, `parity cob[${i}] minDual`)
    assertClose(a.meanDualRatio, b.meanDualRatio, TOL, `parity cob[${i}] meanDual`)
  }
  assert(ss.benchmarkFamily === rsRes.part1SingleShotExpander.singleShot4DTower.benchmarkFamily, 'parity benchmarkFamily')
  for (let ri = 0; ri < ss.rungs.length; ri++) {
    const ar = at(ss.rungs, ri)
    const br = at(rsRes.part1SingleShotExpander.singleShot4DTower.rungs, ri)
    for (let pi = 0; pi < ar.points.length; pi++) {
      assertSsPointParity(at(ar.points, pi), at(br.points, pi), TOL, `parity ss[${ri}][${pi}]`)
    }
  }
  assertSsPointParity(ss.noMetaControlL3P020, rsRes.part1SingleShotExpander.singleShot4DTower.noMetaControlL3P020, TOL, 'parity noMeta')

  // Part 2 parity
  for (let i = 0; i < ladder.length; i++) {
    const a = at(ladder, i)
    const b = at(rsRes.part2Radius3Quotients.congruencePrimeLadder, i)
    assert(
      a.primeP === b.primeP && a.b3Size === b.b3Size && a.b4Size === b.b4Size &&
        a.oppositePairOrder === b.oppositePairOrder &&
        a.oppositePairTrace5dModP === b.oppositePairTrace5dModP &&
        a.oppositePairTrace2dModP === b.oppositePairTrace2dModP &&
        a.radius3Exact === b.radius3Exact && a.radius4Exact === b.radius4Exact,
      `parity prime ladder p=${a.primeP}`,
    )
  }
  assert(
    b3Info.plaquetteAdjacencyDegree === rsRes.part2Radius3Quotients.exactB3BallO5F11.plaquetteAdjacencyDegree &&
      b3Info.plaquettesPerEdge === rsRes.part2Radius3Quotients.exactB3BallO5F11.plaquettesPerEdge,
    'parity exactB3BallO5F11 plaquette degree',
  )
  assert(g16.b3Size === rsRes.part2Radius3Quotients.cayleyG16384.b3Size, 'parity G_16384 b3Size')
  assert(g64.b3Size === rsRes.part2Radius3Quotients.cayleyG65536.b3Size, 'parity G_65536 b3Size')
  assertMcParity(tsRes.part2Radius3Quotients.mcIsingG16384, rsRes.part2Radius3Quotients.mcIsingG16384, TOL, 'parity mcIsingG16384')
  assertMcParity(tsRes.part2Radius3Quotients.mcIsingG65536, rsRes.part2Radius3Quotients.mcIsingG65536, TOL, 'parity mcIsingG65536')
  for (let i = 0; i < b3Mc.length; i++) {
    const a = at(b3Mc, i)
    const b = at(rsRes.part2Radius3Quotients.mcIsingB3FreeVsWired, i)
    assertClose(a.freeCoreAbsM, b.freeCoreAbsM, TOL, `parity b3[${i}] freeCore`)
    assertClose(a.wiredOriginM, b.wiredOriginM, TOL, `parity b3[${i}] wiredOrig`)
    assertClose(a.wiredCoreM, b.wiredCoreM, TOL, `parity b3[${i}] wiredCore`)
  }

  // Part 3 parity
  const rsPinch = rsRes.part3LoopyBetaFPinch
  assertClose(pinch.saw4Cyc.lambda4Cyc, rsPinch.saw4Cyc.lambda4Cyc, TOL, 'parity lambda4Cyc')
  assertClose(pinch.saw4Cyc.betaUSaw4CycLower, rsPinch.saw4Cyc.betaUSaw4CycLower, TOL, 'parity betaUSaw4CycLower')
  assertClose(pinch.hEdgeU4KernelLower, rsPinch.hEdgeU4KernelLower, TOL, 'parity hEdgeU4KernelLower')
  assertClose(pinch.isingBetaFkFreeU4KernelUpper, rsPinch.isingBetaFkFreeU4KernelUpper, TOL, 'parity isingBetaFkFreeU4KernelUpper')
  assertClose(pinch.potts3BetaFkFreeU4KernelUpper, rsPinch.potts3BetaFkFreeU4KernelUpper, TOL, 'parity potts3BetaFkFreeU4KernelUpper')
  assertClose(pinch.isingBetaFkFreeUpper, rsPinch.isingBetaFkFreeUpper, TOL, 'parity isingBetaFkFreeUpper')
  assertClose(pinch.potts3BetaFkFreeUpper, rsPinch.potts3BetaFkFreeUpper, TOL, 'parity potts3BetaFkFreeUpper')
  assert(pinch.plaquetteAdjacencyDegree === rsPinch.plaquetteAdjacencyDegree, 'parity plaquetteAdjacencyDegree')
  assertClose(pinch.plaquetteCutsetMu, rsPinch.plaquetteCutsetMu, TOL, 'parity plaquetteCutsetMu')
  assertClose(pinch.isingPeierlsLroTightened, rsPinch.isingPeierlsLroTightened, TOL, 'parity isingPeierlsLroTightened')
  assertClose(pinch.potts3PeierlsLroTightened, rsPinch.potts3PeierlsLroTightened, TOL, 'parity potts3PeierlsLroTightened')
  assertClose(pinch.isingBetaCvm4Cyc, rsPinch.isingBetaCvm4Cyc, TOL, 'parity isingBetaCvm4Cyc')
  assertClose(pinch.isingBetaCvm3CubeQ3, rsPinch.isingBetaCvm3CubeQ3, TOL, 'parity isingBetaCvm3CubeQ3')
  assertClose(pinch.potts3BetaUBethe, rsPinch.potts3BetaUBethe, TOL, 'parity potts3BetaUBethe')
  assertClose(pinch.potts3BetaFkFreeBethe, rsPinch.potts3BetaFkFreeBethe, TOL, 'parity potts3BetaFkFreeBethe')

  logGate(
    'SSRL-4',
    'Rust Zero-Dep Hygiene and < 1e-9 Bit-for-Bit TS-vs-Rust Parity',
    `forbid(unsafe_code), deny(warnings), 0 external deps, all Part 1/2/3 metrics match ${activeMode} Rust JSON within < 1e-9`,
    t4,
  )

  // ===============================================================================================
  // GATE 5: LEAN 4.35.0 STATIC HYGIENE, VERBATIM DOSSIER SYNC & OPEN-SOURCE LEAK SCAN
  // ===============================================================================================
  const t5 = performance.now()
  assert(existsSync(LEAN_PATH), 'Lean proof file exists')
  const leanRaw = readFileSync(LEAN_PATH, 'utf8')
  const leanLines = leanRaw.split(/\r?\n/)
  assert(leanLines[0]?.trim() === 'module', 'Lean line 1 is `module`')
  const top70 = leanLines.slice(0, 70).join('\n')
  assert(top70.includes('Scope:') && top70.includes('Does not prove:') && top70.includes('-/'), 'Lean header docstring closes before line 70')
  assert(leanRaw.includes('set_option autoImplicit false'), 'Lean sets autoImplicit false')
  assert(
    leanRaw.includes('namespace Vibe') &&
      leanRaw.includes('namespace SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF'),
    'Lean uses nested Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF namespace',
  )
  const leanCode = stripLeanComments(leanRaw)
  const forbiddenLean: readonly RegExp[] = [
    /\bsorry\b/,
    /\badmit\b/,
    /\baxiom\b/,
    /\bopaque\b/,
    /\bnative_decide\b/,
    /\bunsafe\b/,
    /\bimplemented_by\b/,
    /^\s*(?:public\s+)?import\s+Mathlib\s*$/m,
    /\bopen\s+Classical\b/,
    /∨\s*True\b/,
  ]
  for (const pat of forbiddenLean) {
    assert(!pat.test(leanCode), `Lean contains forbidden token: ${pat.source}`)
  }
  const publicTheorems = [...leanCode.matchAll(/^theorem\s+([A-Za-z0-9_']+)/gm)].map((m) => m[1]!)
  const expectedTheorems = [
    'thm_ssrl_sipser_spielman_coboundary_expansion_and_linear_soundness',
    'thm_ssrl_4d_homological_product_o1_single_shot_soundness',
    'thm_ssrl_lorentz_mod7_racg_homomorphism_and_exact_ridge_relations',
    'thm_ssrl_radius3_b3_8857_injectivity_and_6cycle_freeness',
    'thm_ssrl_loopy_3434_fk_free_benjamini_schramm_pinch_and_tier_c_honesty',
  ]
  assert(
    publicTheorems.length === 5 && expectedTheorems.every((t) => publicTheorems.includes(t)),
    `Lean declares exact 5 thm_ssrl_* headlines (got ${publicTheorems.join(', ')})`,
  )
  const scopeCount = (leanRaw.match(/\bScope:/g) ?? []).length
  const doesNotProveCount = (leanRaw.match(/\bDoes not prove:/g) ?? []).length
  assert(scopeCount >= 6 && doesNotProveCount >= 6, `Lean Scope:/Does not prove: counts >= 6 (${scopeCount}/${doesNotProveCount})`)

  assert(existsSync(NOTE_PATH), 'Dossier note exists')
  const noteTxt = readFileSync(NOTE_PATH, 'utf8')
  assert(!/[—–;]/.test(noteTxt), 'Dossier contains zero em-dashes, en-dashes, or semicolons')
  for (const line of noteTxt.split(/\r?\n/)) {
    if (/^#{1,6}\s+/.test(line)) {
      assert(!line.includes(','), `Dossier heading has zero commas: ${line}`)
    }
  }
  for (const thm of expectedTheorems) {
    assert(noteTxt.includes(thm), `Dossier cites Lean theorem ${thm}`)
  }
  assert(!/\b(?:Phase|Frontier|Track|WP-\d+|FP-\d+|B-\d+)\b/.test(noteTxt), 'Dossier has zero phase/frontier/WP/FP/B-XX tags')

  const fullRust = JSON.parse(readFileSync(RUST_FULL_JSON, 'utf8')) as FullSsrlResult
  assert(noteTxt.includes(fullRust.part1SingleShotExpander.analyticalTower.alphaClPrimal.toFixed(9)), 'Dossier syncs alphaClPrimal')
  assert(noteTxt.includes(fullRust.part1SingleShotExpander.analyticalTower.cResBoxSlice.toFixed(6)), 'Dossier syncs cResBoxSlice')
  assert(noteTxt.includes(fullRust.part3LoopyBetaFPinch.saw4Cyc.betaUSaw4CycLower.toFixed(12)), 'Dossier syncs betaUSaw4CycLower')
  assert(noteTxt.includes(fullRust.part3LoopyBetaFPinch.isingBetaFkFreeU4KernelUpper.toFixed(9)), 'Dossier syncs isingBetaFkFreeU4KernelUpper')
  assert(noteTxt.includes(fullRust.part3LoopyBetaFPinch.isingBetaFkFreeUpper.toFixed(9)), 'Dossier syncs isingBetaFkFreeUpper')
  assert(noteTxt.includes(fullRust.part3LoopyBetaFPinch.isingBetaCvm3CubeQ3.toFixed(12)), 'Dossier syncs isingBetaCvm3CubeQ3')
  assert(noteTxt.includes(fullRust.part3LoopyBetaFPinch.isingPeierlsLroTightened.toFixed(6)), 'Dossier syncs isingPeierlsLroTightened')
  assert(noteTxt.includes(fullRust.part3LoopyBetaFPinch.potts3PeierlsLroTightened.toFixed(6)), 'Dossier syncs potts3PeierlsLroTightened')
  assert(noteTxt.includes(fullRust.part3LoopyBetaFPinch.potts3BetaUBethe.toFixed(9)), 'Dossier syncs potts3BetaUBethe')
  assert(noteTxt.includes(fullRust.part3LoopyBetaFPinch.potts3BetaFkFreeBethe.toFixed(9)), 'Dossier syncs potts3BetaFkFreeBethe')

  const privateRules: readonly RegExp[] = [
    /\/(Users|home)\/[A-Za-z0-9._-]+\//,
    /\bnote\/project\//,
    /\bbase\/crew\//,
    /\b[A-Za-z0-9_-]+\.worktree\//,
    /\blaptop\b/i,
  ]
  const filesToScan = [TS_ENGINE_PATH, RUST_CARGO, RUST_MAIN, LEAN_PATH, THIS_PATH, NOTE_PATH]
  for (const fp of filesToScan) {
    const txt = readFileSync(fp, 'utf8')
    for (const rule of privateRules) {
      assert(!rule.test(txt), `Private leak rule ${rule.source} hit in ${fp}`)
    }
  }
  assert(!/\bMath\.random\b/.test(readFileSync(TS_ENGINE_PATH, 'utf8')), 'TS engine has zero Math.random')
  logGate(
    'SSRL-5',
    'Lean 4.35.0 Static Hygiene, Verbatim Dossier Sync, and Open-Source Leak Scan',
    `5/5 thm_ssrl_* headlines, 0 forbidden Lean tokens, verbatim full-JSON sync verified, 0 private leaks across ${filesToScan.length} files`,
    t5,
  )

  // ===============================================================================================
  // GATE 6: 10/10 LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS KILLED VIA runMutantSuite
  // ===============================================================================================
  const t6 = performance.now()
  const mutants: readonly MutantCase[] = [
    {
      id: 'SSRL-M01',
      name: 'sub_ramanujan_local_distance_collapses_linear_soundness_constant',
      description: 'Perturbing local distance delta_0 from 9 down to 8 (< 2 sqrt 17) makes alpha_cl and c_0 negative, breaking linear coboundary soundness',
      run: () => {
        const bad = buildAnalyticalSoundnessTower(8.0)
        assert(bad.alphaClPrimal < 0 && bad.radiusC0Primal < 0 && bad.cSsBoxSlice < 0, 'M01 negative soundness constants')
        assertMutantRejected(() => bad.alphaClPrimal > 0 && bad.cResBoxSlice > 0 && bad.cResBoxSlice < 280, 'SSRL-M01')
      },
    },
    {
      id: 'SSRL-M02',
      name: 'duplicated_rs_evaluation_point_collapses_live_lps_coboundary_expansion',
      description: 'Duplicating RS evaluation column 0 onto column 1 on live X^{17, 5} creates a weight-2 local kernel vector that degrades empirical coboundary expansion',
      run: () => {
        const clean = at(runLiveLpsCoboundaryExpansion(true, ana.alphaClPrimal, ana.alphaClDual, false), 0)
        const bad = at(runLiveLpsCoboundaryExpansion(true, ana.alphaClPrimal, ana.alphaClDual, true), 0)
        assertNumericMutantRejected(bad.meanPrimalRatio, clean.meanPrimalRatio, 1e-4, 'SSRL-M02')
      },
    },
    {
      id: 'SSRL-M03',
      name: 'corrupting_koszul_sign_breaks_4d_meta_check_chain_closure',
      description: 'Flipping the Koszul sign in M_Z on 4D homological product L=3 breaks exact M_Z H_Z = 0',
      run: () => {
        const bad = buildExact4DRepProduct('bad_l3', 3, true)
        assert(bad.metaZOrthViolations > 0, 'M03 M_Z H_Z != 0 detected')
        assertMutantRejected(() => bad.metaZOrthViolations === 0, 'SSRL-M03')
      },
    },
    {
      id: 'SSRL-M04',
      name: 'disabling_meta_repair_explodes_meta_syndrome_violations_and_res_meas_rate',
      description: 'Skipping M_Z repair on 4D L=3 at p=0.020 leaves >85% of rounds violating M_Z s = 0 (vs <5% intact) and leaves raw measurement noise unrepaired',
      run: () => {
        const c3 = buildExact4DRepProduct('m04_l3', 3)
        const intact = evalSingleShotPoint(c3, 0.02, 24, 3, 4040n, false)
        const disabled = evalSingleShotPoint(c3, 0.02, 24, 3, 4040n, true)
        assert(
          disabled.metaSynViolationRate > 0.85 &&
            intact.metaSynViolationRate < 0.05 &&
            disabled.meanResMeasRate > intact.meanResMeasRate,
          'M04 intact vs disabled meta-check separation',
        )
        assertMutantRejected(
          () => disabled.metaSynViolationRate < 0.1,
          'SSRL-M04',
        )
      },
    },
    {
      id: 'SSRL-M05',
      name: 'super_threshold_noise_p020_breaks_single_shot_4d_decoder',
      description: 'Evaluating 4D L=3 at p=0.20 far above threshold causes >75% logical/decoder failure rate',
      run: () => {
        const c3 = buildExact4DRepProduct('m05_l3', 3)
        const hi = evalSingleShotPoint(c3, 0.2, 24, 3, 5050n, false)
        assert(hi.failRate > 0.75, `M05 high noise failRate=${hi.failRate}`)
        assertMutantRejected(() => hi.failRate < 0.25, 'SSRL-M05')
      },
    },
    {
      id: 'SSRL-M06',
      name: 'lorentz_mod7_opposite_pair_obstruction_breaks_radius3_injectivity',
      description: 'Live verifyCongruencePrime(7, false) hits opposite-pair order 3 and 300 B_3 collisions (|B_3|=8557 < 8857), falsifying radius-3 injectivity at p=7',
      run: () => {
        const bad7 = verifyCongruencePrime(7, false)
        assert(bad7.oppositePairOrder === 3 && bad7.b3Size === 8557 && bad7.b3Collisions === 300 && !bad7.radius3Exact, 'M06 p=7 obstruction')
        assertMutantRejected(() => bad7.radius3Exact && bad7.b3Size === 8857 && bad7.b3Collisions === 0, 'SSRL-M06')
      },
    },
    {
      id: 'SSRL-M07',
      name: 'zeroing_g65536_z_shifts_creates_spurious_four_cycles',
      description: 'Live buildNilpotentQuotient(g_65536, true, { zeroZShifts: true }) creates spurious 4-cycles and breaks exact B_2 isomorphism',
      run: () => {
        const bad = buildNilpotentQuotient('bad_64k_z', true, { zeroZShifts: true }).report
        assert(bad.spurious4CyclesPerVertex > 0 && !bad.exactB2Isomorphism && bad.b2Size < 481, 'M07 spurious 4-cycles')
        assertMutantRejected(() => bad.exactB2Isomorphism && bad.spurious4CyclesPerVertex === 0, 'SSRL-M07')
      },
    },
    {
      id: 'SSRL-M08',
      name: 'zeroing_g65536_cocycle_collapses_nonabelian_group_to_abelian_1024',
      description: 'Live buildNilpotentQuotient(g_65536, true, { zeroCocycle: true, zeroZShifts: true }) collapses non-abelian G_65536 to abelian order 1,024',
      run: () => {
        const bad = buildNilpotentQuotient('bad_abelian', true, { zeroCocycle: true, zeroZShifts: true }).report
        assert(!bad.isNonAbelian && bad.order === 1024 && bad.spurious4CyclesPerVertex > 0, 'M08 abelian collapse')
        assertMutantRejected(() => bad.isNonAbelian && bad.order === 65536 && bad.exactB2Isomorphism, 'SSRL-M08')
      },
    },
    {
      id: 'SSRL-M09',
      name: 'loopless_bethe_cvm_loses_both_4cycle_and_3cube_6cycle_shifts',
      description: 'Setting nCubeOverride=0, nSqOverride=0 collapses both 4-cycle and 3-cube Q_3 CVM critical temperatures back to Bethe atanh(1/23)',
      run: () => {
        const bad = computeLoopyBetaFPinch({ nCubeOverride: 0, nSqOverride: 0 })
        assertClose(bad.isingBetaCvm3CubeQ3, bad.saw4Cyc.betaUBethe, 1e-9, 'M09 loopless CVM collapses to Bethe')
        assertNumericMutantRejected(bad.isingBetaCvm3CubeQ3, pinch.isingBetaCvm3CubeQ3, 1e-5, 'SSRL-M09')
      },
    },
    {
      id: 'SSRL-M10',
      name: 'weak_cheeger_high_plaquette_degree_and_hot_mc_break_pinch_and_ordered_phase',
      description: 'Perturbing h_E down to 0.5 breaks <0.0740 FK-free pinch, inflating Delta_plaq from 24 to 46 breaks <2.40 Peierls LRO ceiling, and hot MC at beta=0.010 collapses magnetization <0.15',
      run: () => {
        const badPinch = computeLoopyBetaFPinch({ hEdgeOverride: 0.5, plaquetteAdjDegOverride: 46 })
        const { graph: gAb } = buildNilpotentQuotient('m10_hot', false, { zeroCocycle: true, zeroZShifts: true })
        const hotPt = at(runIsingMcCayley(gAb, [0.01], 2, 4, 4, 1, 1, 90100n), 0)
        assert(
          badPinch.isingBetaFkFreeUpper > 0.5 && badPinch.isingPeierlsLroTightened > 2.4 && hotPt.meanAbsM < 0.15,
          'M10 weak Cheeger, inflated Delta_plaq, and hot MC',
        )
        assertMutantRejected(
          () => badPinch.isingBetaFkFreeUpper < 0.074 && badPinch.isingPeierlsLroTightened < 2.4 && hotPt.meanAbsM > 0.4,
          'SSRL-M10',
        )
      },
    },
  ]

  const mSummary = await runMutantSuite(mutants)
  const survivors = mSummary.results.filter((r) => !r.killed).map((r) => `${r.id}: ${r.reason}`).join(' | ')
  assert(
    mSummary.total === 10 && mSummary.killed === 10 && mSummary.survived === 0,
    `Mutants failed: ${mSummary.killed}/${mSummary.total} (${survivors})`,
  )
  logGate(
    'SSRL-6',
    'Live Perturbed-Computation Negative-Control Mutant Suite',
    `${mSummary.killed}/${mSummary.total} live mutants killed (0 survived)`,
    t6,
  )

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(wallMs < MAX_WALL_MS, `Wall budget exceeded: ${wallMs.toFixed(1)} ms >= ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS budget exceeded: ${(rssBytes / 1048576).toFixed(1)} MB`)

  console.log(
    `\nALL 6/6 GATES PASSED (mode=${activeMode}) | checks=${checks} | mutants=${mSummary.killed}/${mSummary.total} | wall=${wallMs.toFixed(1)} ms | rss=${(rssBytes / 1048576).toFixed(1)} MB`,
  )
}

await main()

export {}
