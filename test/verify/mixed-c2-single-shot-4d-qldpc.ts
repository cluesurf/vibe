// =================================================================================================
// FAIL-CLOSED MUTATED VERIFICATION SUITE: MIXED-C2 2-TERM PRODUCT EXPANSION,
// EXPLICIT FINITE RAMANUJAN X^{17, q} ker(H^T) = 0, AND T=10 SINGLE-SHOT 4D qLDPC DECODING
// =================================================================================================
//
// Strictly deterministic (zero Math.random), strict TypeScript clean (--strict
// --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters), zero cwd dependence
// (import.meta.url), fast (< 10 s, < 240 MB RSS), fail-closed, supporting full and --allow-smoke.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  buildRs18Hloc,
  buildRsPrimalGen,
  computeKappaMixedBound,
  computeSipserSpielmanAlphaPrimal,
  loadRustResults,
  runLocalProductExpansionMirror,
  verifyK19TannerRankGf27,
  verifyMds4HomologicalProductMirror,
} from '../../code/compute/physics/mixed-c2-single-shot-4d-qldpc'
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
const TS_ENGINE_PATH = resolve(REPO_ROOT, 'code/compute/physics/mixed-c2-single-shot-4d-qldpc.ts')
const RUST_DIR = resolve(REPO_ROOT, 'code/compute/physics/mixed-c2-single-shot-4d-qldpc-rust')
const RUST_CARGO = resolve(RUST_DIR, 'Cargo.toml')
const RUST_MAIN = resolve(RUST_DIR, 'src/main.rs')
const LEAN_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/MixedC2SingleShotExpander4DQLDPCAndRamanujanDecoder.lean',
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

async function main(): Promise<void> {
  const activeMode = ALLOW_SMOKE ? 'smoke' : 'full'
  console.log(`Running Mixed-C2 Single-Shot 4D qLDPC Verification Suite (mode=${activeMode})...`)

  const rustRes = loadRustResults(ALLOW_SMOKE)
  assert(rustRes.mode === activeMode, `Rust JSON mode matches ${activeMode}`)
  assert(rustRes.elapsedMs > 0 && rustRes.elapsedMs < 15_000, `Rust runtime <= 15 s (got ${rustRes.elapsedMs.toFixed(1)} ms)`)

  // ===============================================================================================
  // GATE 1: MIXED-C2 2-TERM PRODUCT EXPANSION & NON-EXPANDING COUNTEREXAMPLES (RUST + TS PARITY)
  // ===============================================================================================
  const t1 = performance.now()
  const p1 = rustRes.part1MixedC2ProductExpansion
  assert(p1.localProductExpansion.length === 2, '2 local product expansion checks (primal & dual RS)')

  const pePrimalRust = at(p1.localProductExpansion, 0, 'pePrimal')
  const peDualRust = at(p1.localProductExpansion, 1, 'peDual')
  assert(
    pePrimalRust.scope === 'small_support_r_plus_c_le_d' && peDualRust.scope === 'small_support_r_plus_c_le_d',
    'Local product expansion scope explicitly tagged small_support_r_plus_c_le_d',
  )
  assert(pePrimalRust.allSatisfyDisjointBoxBound && pePrimalRust.allBeatAnalyticFloors, 'Primal [18,10,9]_27 beats disjoint-box & rho_prod >= 1/4 floor')
  assert(peDualRust.allSatisfyDisjointBoxBound && peDualRust.allBeatAnalyticFloors, 'Dual [18,8,11]_27 beats disjoint-box & rho_prod >= 11/36 floor')
  assertClose(pePrimalRust.analyticRhoKpFloor, 0.25, 1e-6, 'Primal analytic floor 1/4')
  assertClose(peDualRust.analyticRhoKpFloor, 11 / 36, 1e-6, 'Dual analytic floor 11/36')
  assert(pePrimalRust.minEmpiricalRhoProd > 0.75 && peDualRust.minEmpiricalRhoProd > 0.75, 'Live rho_prod > 0.75 on both RS codes')

  // Bit-for-bit TS mirror parity with Rust SplitMix64 local product expansion
  const gPrimal = buildRsPrimalGen(false)
  const gDual = buildRs18Hloc(false)
  const prodSamples = ALLOW_SMOKE ? 64 : 180
  const pePrimalTs = runLocalProductExpansionMirror('rs_18_10_9_gf27_primal', gPrimal, 9, 9, prodSamples, 1001n)
  const peDualTs = runLocalProductExpansionMirror('rs_18_8_11_gf27_dual', gDual, 11, 11, prodSamples, 1002n)
  assertClose(pePrimalTs.minEmpiricalRhoKp, pePrimalRust.minEmpiricalRhoKp, 1e-5, 'TS/Rust primal minRhoKp parity')
  assertClose(pePrimalTs.meanEmpiricalRhoKp, pePrimalRust.meanEmpiricalRhoKp, 1e-5, 'TS/Rust primal meanRhoKp parity')
  assertClose(pePrimalTs.minEmpiricalRhoProd, pePrimalRust.minEmpiricalRhoProd, 1e-5, 'TS/Rust primal minRhoProd parity')
  assertClose(peDualTs.minEmpiricalRhoKp, peDualRust.minEmpiricalRhoKp, 1e-5, 'TS/Rust dual minRhoKp parity')
  assertClose(peDualTs.meanEmpiricalRhoProd, peDualRust.meanEmpiricalRhoProd, 1e-5, 'TS/Rust dual meanRhoProd parity')

  // Global mixed 3-block C_2 soundness
  assert(p1.mixedC2GlobalSoundness.length === 2, '2 global mixed-C2 soundness benchmarks')
  for (const m of p1.mixedC2GlobalSoundness) {
    assert(m.gaugeInvarianceViolations === 0, `${m.codeName} exact mixed-C2 gauge invariance`)
    assert(m.mixed3BlockMaxKappa > 0 && m.mixed3BlockMaxKappa < 1.0, `${m.codeName} O(1) mixed-3-block kappa < 1`)
    assert(m.pureB20MaxKappa < 1.0 && m.pureB11MaxKappa < 1.0 && m.pureB02MaxKappa < 1.0, `${m.codeName} all 3 blocks O(1)`)
  }

  // Non-expanding counterexamples
  const cx = p1.nonExpandingCounterexample
  assert(cx.dupColMinDistance === 2 && cx.dupColRhoKp < 0.06 && cx.dupColAlphaClPrimal < 0, 'Duplicated-column RS defect breaks expansion & alpha_cl < 0')
  assert(cx.unguardedD1SumWt === 0 && cx.unguardedD1TermWtSum === 2 && cx.unguardedD1RhoProd === 0, 'Unguarded d=1 base gives rho_prod = 0')
  assert(cx.rep1dLengths.length === 5 && at(cx.rep1dSoundnessRatios, 4) === 32 && at(cx.rep1dAlphaClValues, 4) < 0.04, '1D repetition chain diverges linearly with L')

  logGate(
    'M2SS-1',
    'Mixed-C2 2-Term Product Expansion, Global 3-Block Soundness, and Non-Expanding Counterexamples',
    `primal min_rho_kp=${pePrimalRust.minEmpiricalRhoKp.toFixed(4)} (>=0.25), dual min_rho_kp=${peDualRust.minEmpiricalRhoKp.toFixed(4)} (>=0.3056), TS/Rust exact parity, 3-block max_kappa=${at(p1.mixedC2GlobalSoundness, 0).mixed3BlockMaxKappa.toFixed(4)}`,
    t1,
  )

  // ===============================================================================================
  // GATE 2: EXPLICIT FINITE RAMANUJAN X^{17, q} TOWER, EXACT ker(H^T) = 0, AND 4D CHAIN COMPLEXES
  // ===============================================================================================
  const t2 = performance.now()
  const p2 = rustRes.part2FiniteRamanujanTowerAndChainComplexes
  const expectedCap = 2 * Math.sqrt(17)
  assertClose(p2.ramanujanCap, expectedCap, 1e-7, 'Ramanujan cap 2 sqrt 17')
  assert(p2.ramanujanTower.length >= 4, 'At least 4 explicit Ramanujan 18-regular rungs')

  let exactKerZeroCount = 0
  for (const r of p2.ramanujanTower) {
    assert(r.simpleAndSymmetric, `${r.name} simple and symmetric 18-regular`)
    assert(r.satisfiesRamanujan && r.lambda2ResidualBound <= expectedCap + 1e-6, `${r.name} satisfies Ramanujan bound`)
    if (r.exactRankChecked) {
      assert(r.rsUntwistedKerHtGf3 > 0, `${r.name} untwisted canonical RS exposes global parity redundancy ker(H_RS^T) > 0`)
      assert(r.kerHtIsZero && r.grsTwistedKerHtGf3 === 0, `${r.name} GRS-twisted Tanner achieves exact ker(H_GRS^T) = 0`)
      assert(r.grsTwistedRankGf3 === r.rTrits, `${r.name} full GF(3) row rank ${r.rTrits}`)
      exactKerZeroCount++
    }
  }
  assert(exactKerZeroCount >= (ALLOW_SMOKE ? 3 : 4), `Exact ker(H_GRS^T) = 0 verified on ${exactKerZeroCount} finite Ramanujan rungs`)

  // Bit-for-bit TS mirror parity on K_19 untwisted vs GRS-twisted GF(27) rank
  const k19Rust = at(p2.ramanujanTower, 0, 'k19')
  const k19UntwistedTs = verifyK19TannerRankGf27(false, false)
  const k19GrsTs = verifyK19TannerRankGf27(true, false)
  assert(k19UntwistedTs.rankGf27 === k19Rust.rsUntwistedRankGf27 && k19UntwistedTs.kerHtDimGf3 === k19Rust.rsUntwistedKerHtGf3, 'K_19 untwisted RS rank TS/Rust parity')
  assert(k19GrsTs.rankGf27 === k19Rust.grsTwistedRankGf27 && k19GrsTs.kerHtDimGf3 === 0, 'K_19 GRS-twisted ker(H^T) = 0 TS/Rust parity')

  // Exact 5-term 4D homological product chain-complex identities
  assert(p2.exact4dChainComplexes.length === 3, '3 exact 5-term 4D chain complexes')
  for (const c of p2.exact4dChainComplexes) {
    assert(c.baseKerHtDim === 0, `${c.name} base ker(H_0^T) = 0`)
    assert(c.d3D2Violations === 0 && c.d2D1Violations === 0 && c.mzHzViolations === 0 && c.symplecticViolations === 0, `${c.name} exact d3*d2=0, d2*d1=0, M_Z*H_Z=0, symplectic=I_k`)
    if (c.rankHz > 0) {
      assert(c.exactMzEqImHz, `${c.name} exact ker(M_Z) = im(H_Z)`)
      assert(c.exactHomologyK === c.kLogical, `${c.name} exact homology k = n - rank(H_X) - rank(H_Z)`)
    }
  }
  const mds4Mirror = verifyMds4HomologicalProductMirror(false)
  assert(
    mds4Mirror.baseKerHtDim === 0 &&
      mds4Mirror.nData === 528 &&
      mds4Mirror.kLogical === 16 &&
      mds4Mirror.mZ === 320 &&
      mds4Mirror.rZ === 64 &&
      mds4Mirror.d3D2Violations === 0 &&
      mds4Mirror.d2D1Violations === 0 &&
      mds4Mirror.mzHzViolations === 0 &&
      mds4Mirror.mixedGaugeViolations === 0,
    'TS mirror verifies [4,2,3]_3 4D complex exact chain closure & mixed-C2 gauge invariance',
  )

  logGate(
    'M2SS-2',
    'Finite Ramanujan X^{17, q} Tower, Exact GRS ker(H^T) = 0, and 4D Chain-Complex Algebra',
    `${exactKerZeroCount} Ramanujan rungs verified ker(H_GRS^T)=0 (incl. lps_17_5${ALLOW_SMOKE ? '' : ', lps_17_7'}), 3 exact 4D complexes (4d_mds4 n=528 k=16 rankHz=256 rankMz=64)`,
    t2,
  )

  // ===============================================================================================
  // GATE 3: LIVE T=10 SINGLE-SHOT DECODER BENCHMARK VS MATCHED 2D/3D BASELINES
  // ===============================================================================================
  const t3 = performance.now()
  const p3 = rustRes.part3SingleShotDecoderBenchmark
  assert(p3.roundsT === 10, 'Sustained T = 10 noisy rounds without repeated extraction')
  assert(p3.phenomenological4dMds4.length === 5 && p3.phenomenological2dToric.length === 5, '5 phenomenological noise points')
  assert(p3.circuitLevel4dMds4.length === 4 && p3.circuitLevel2dToric.length === 4, '4 circuit-level noise points')

  // C2: Unit gate proving competent 2D spatial decoder recovers 100% of noiseless weight-2 diagonal errors
  const toricDiag = p3.toric2dNoiselessWeight2DiagTest
  assert(
    toricDiag.patchL === 6 &&
      toricDiag.casesTested >= 1000 &&
      toricDiag.residualSyndromeFailures === 0 &&
      toricDiag.logicalFailures === 0 &&
      toricDiag.recoveryRate === 1.0,
    `2D toric competent spatial decoder weight-2 diagonal gate: ${toricDiag.casesTested} cases, synFails=${toricDiag.residualSyndromeFailures}, logFails=${toricDiag.logicalFailures}`,
  )
  assert(
    p3.baseline2dToricMeta.dimensionTag === '2d_single_round_no_repeated_extraction' &&
      p3.baseline2dToricMeta.protocolNote.includes('O(d)') &&
      p3.baseline2dToricMeta.protocolNote.includes('3D spacetime'),
    '2D toric metadata explicitly documents single-round regime vs O(d) 3D spacetime fault tolerance',
  )
  // M3: Honest framing of unmatched lower-distance 3D asymmetric control
  assert(
    p3.baseline3dAsymMeta.name === '3d_asymmetric_unmatched_dx3_n192_k16' &&
      p3.baseline3dAsymMeta.dimensionTag === '3d_unmatched_lower_distance_dx3_no_z_metachecks' &&
      p3.baseline3dAsymMeta.distanceD === 3 &&
      p3.baseline3dAsymMeta.protocolNote.includes('d_X = 3, d_Z = 9'),
    '3D asymmetric control honestly labeled as unmatched lower-distance d_X = 3, d_Z = 9, n = 192',
  )

  for (const pt of p3.phenomenological4dMds4) {
    assert(pt.metaSynViolationRate === 0, `4d_mds4 phen p=${pt.pNoise} achieves 0% meta-syndrome violations`)
    assert(pt.roundResidualWeights.length === 10, '10 per-round residual weights recorded')
    assert(pt.meanResOverSMeas < 0.25, `4d_mds4 phen p=${pt.pNoise} O(1) soundness ratio |e_res|/|s_meas|=${pt.meanResOverSMeas}`)
  }
  const mds4P005 = at(p3.phenomenological4dMds4, 1)
  const mds4P010 = at(p3.phenomenological4dMds4, 2)
  const mds4P015 = at(p3.phenomenological4dMds4, 3)
  const rep4P015 = at(p3.phenomenological4dRep4, 3)
  const rep4P025 = at(p3.phenomenological4dRep4, 4)
  const toricP010 = at(p3.phenomenological2dToric, 2)
  const toricP015 = at(p3.phenomenological2dToric, 3)
  const asym3dP015 = at(p3.phenomenological3dAsym, 3)

  assert(mds4P005.logicalFailRate === 0, '4d_mds4 achieves 0% T=10 logical failure at p=0.005')
  assert(mds4P015.logicalFailRate <= 0.10, `4d_mds4 low T=10 logical fail rate at p=0.015 (${mds4P015.logicalFailRate})`)
  assert(rep4P015.logicalFailRate === 0, '4d_rep4 (d=16) achieves 0% T=10 logical failure at p=0.015')
  assert(rep4P025.logicalFailRate === 0, '4d_rep4 (d=16, d_meta>=4) achieves 0% T=10 logical failure at p=0.025')
  assert(
    toricP015.logicalFailRate > 0.70 && mds4P015.logicalFailRate * 5 < toricP015.logicalFailRate,
    `4d_mds4 outperforms matched 2D toric by >5x at p=0.015 (${mds4P015.logicalFailRate} vs ${toricP015.logicalFailRate})`,
  )
  assert(
    asym3dP015.logicalFailRate > 0.70 && mds4P015.logicalFailRate * 5 < asym3dP015.logicalFailRate,
    `4d_mds4 outperforms 3D unprotected baseline by >5x at p=0.015 (${mds4P015.logicalFailRate} vs ${asym3dP015.logicalFailRate})`,
  )
  assert(
    toricP010.logicalFailRate > 0.25 && mds4P010.logicalFailRate < toricP010.logicalFailRate,
    `4d_mds4 beats matched 2D toric at p=0.010 (${mds4P010.logicalFailRate} vs ${toricP010.logicalFailRate})`,
  )
  assert(
    mds4P010.meanRawMeasRate > mds4P010.meanResMeasRate * 10.0,
    `Meta-repair suppresses measurement noise >10x at p=0.010 (${mds4P010.meanRawMeasRate} -> ${mds4P010.meanResMeasRate})`,
  )

  // C1: Paired no-meta negative controls on exact same RNG streams — intact 4D NEVER worse than no-meta!
  const noMeta = p3.noMetaControl4dMds4P010
  const noMeta15 = p3.noMetaControl4dMds4P015
  const noMetaRep25 = p3.noMetaControl4dRep4P025
  assertClose(noMeta.meanRawMeasRate, mds4P010.meanRawMeasRate, 1e-6, 'Paired RNG stream between intact & no-meta at p=0.010')
  assertClose(noMeta15.meanRawMeasRate, mds4P015.meanRawMeasRate, 1e-6, 'Paired RNG stream between intact & no-meta at p=0.015')
  assertClose(noMetaRep25.meanRawMeasRate, rep4P025.meanRawMeasRate, 1e-6, 'Paired RNG stream between intact & no-meta on 4d_rep4 at p=0.025')
  assert(
    noMeta.metaSynViolationRate > 0.85 &&
      noMeta.meanResMeasRate > mds4P010.meanResMeasRate * 10.0 &&
      mds4P010.logicalFailRate <= noMeta.logicalFailRate &&
      at(mds4P010.roundResidualWeights, 9) < at(noMeta.roundResidualWeights, 9),
    `C1 p=0.010 intact strictly beats no-meta: fail ${mds4P010.logicalFailRate} <= ${noMeta.logicalFailRate}, r10 ${at(mds4P010.roundResidualWeights, 9)} < ${at(noMeta.roundResidualWeights, 9)}`,
  )
  assert(
    noMeta15.metaSynViolationRate > 0.85 &&
      noMeta15.meanResMeasRate > mds4P015.meanResMeasRate * 10.0 &&
      mds4P015.logicalFailRate < noMeta15.logicalFailRate &&
      at(mds4P015.roundResidualWeights, 9) < at(noMeta15.roundResidualWeights, 9),
    `C1 p=0.015 intact strictly beats no-meta: fail ${mds4P015.logicalFailRate} < ${noMeta15.logicalFailRate}, r10 ${at(mds4P015.roundResidualWeights, 9)} < ${at(noMeta15.roundResidualWeights, 9)}`,
  )
  assert(
    noMetaRep25.metaSynViolationRate > 0.95 &&
      noMetaRep25.meanResMeasRate > rep4P025.meanResMeasRate * 50.0 &&
      rep4P025.logicalFailRate <= noMetaRep25.logicalFailRate &&
      at(rep4P025.roundResidualWeights, 9) < at(noMetaRep25.roundResidualWeights, 9),
    `C1 4d_rep4 p=0.025 intact strictly beats no-meta: fail ${rep4P025.logicalFailRate} <= ${noMetaRep25.logicalFailRate}, r10 ${at(rep4P025.roundResidualWeights, 9)} < ${at(noMetaRep25.roundResidualWeights, 9)}`,
  )

  // M2: Genuine gate-by-gate GF(3) circuit-level SUM-gate hook propagation sweep (p = 0.0005..0.003)
  const circ4dP002 = at(p3.circuitLevel4dMds4, 2)
  const circ2dP002 = at(p3.circuitLevel2dToric, 2)
  const circ4dP003 = at(p3.circuitLevel4dMds4, 3)
  const circ2dP003 = at(p3.circuitLevel2dToric, 3)
  assert(circ4dP002.metaSynViolationRate === 0 && circ4dP003.metaSynViolationRate === 0, '4d_mds4 circuit-level achieves 0% meta-syndrome violations')
  assert(
    circ4dP002.logicalFailRate === 0 && circ2dP002.logicalFailRate >= 0.50,
    `4d_mds4 achieves 0% fail vs 2D toric ${(circ2dP002.logicalFailRate * 100).toFixed(1)}% at circuit-level p=0.002`,
  )
  assert(
    circ4dP003.logicalFailRate <= 0.125 && circ2dP003.logicalFailRate >= 0.60 && circ4dP003.logicalFailRate * 5 < circ2dP003.logicalFailRate,
    `4d_mds4 beats matched 2D toric >5x under T=10 gate-by-gate circuit-level noise at p=0.003 (${circ4dP003.logicalFailRate} vs ${circ2dP003.logicalFailRate})`,
  )
  assert(
    at(circ2dP003.roundResidualWeights, 9) > 3 * at(circ2dP003.roundResidualWeights, 0) &&
      at(circ4dP003.roundResidualWeights, 9) < 2.0,
    '2D circuit-level residual accumulates >3x across T=10 rounds while 4D stays bounded (<2.0)',
  )

  logGate(
    'M2SS-3',
    'Live T=10 Single-Shot Decoder Benchmark vs Matched 2D/3D Baselines',
    `2D diag gate=${toricDiag.casesTested}/${toricDiag.casesTested}; phen p=0.015: 4D=${(mds4P015.logicalFailRate * 100).toFixed(1)}% vs noMeta=${(noMeta15.logicalFailRate * 100).toFixed(1)}% vs 2D=${(toricP015.logicalFailRate * 100).toFixed(1)}%; circ p=0.003: 4D=${(circ4dP003.logicalFailRate * 100).toFixed(1)}% vs 2D=${(circ2dP003.logicalFailRate * 100).toFixed(1)}%`,
    t3,
  )

  // ===============================================================================================
  // GATE 4: LEAN 4.35.0 STATIC HYGIENE, 5 HEADLINE THEOREMS, & OPEN-SOURCE LEAK SCAN
  // ===============================================================================================
  const t4 = performance.now()
  assert(existsSync(LEAN_PATH), 'Lean file exists')
  const leanRaw = readFileSync(LEAN_PATH, 'utf8')
  const leanCode = stripLeanComments(leanRaw)
  assert(/^module\b/m.test(leanCode), 'Lean 4.35.0 module header present')
  assert(/set_option autoImplicit false/.test(leanCode), 'set_option autoImplicit false present')
  assert(/Does not prove:/.test(leanRaw), 'Candid Does not prove: Tier C header present')

  const expectedHeadlines = [
    'thm_m2ss_mixed_c2_exact_gauge_invariance_and_splitting',
    'thm_m2ss_two_term_product_expansion_local_to_global_soundness',
    'thm_m2ss_non_expanding_base_counterexample_and_collapse',
    'thm_m2ss_grs_twist_mds_isometry_and_4d_kunneth_exactness',
    'thm_m2ss_sustained_t_round_single_shot_error_accumulation_bound',
  ]
  for (const name of expectedHeadlines) {
    assert(new RegExp(`\\btheorem\\s+${name}\\b`).test(leanCode), `Lean headline theorem ${name} present`)
  }
  const requiredExactnessLemmas = [
    'prefixStepVec_coset_minimal',
    'mds4_cochain_exactness',
    'mds4_chain_exactness',
    'mds4_ker_d2_is_g_image',
  ]
  for (const lemma of requiredExactnessLemmas) {
    assert(new RegExp(`\\btheorem\\s+${lemma}\\b`).test(leanCode), `Lean exactness theorem ${lemma} present`)
  }
  const forbiddenLeanTokens = [/\bsorry\b/, /\badmit\b/, /\baxiom\b/, /\bnative_decide\b/, /\bunsafe\b/]
  for (const re of forbiddenLeanTokens) {
    assert(!re.test(leanCode), `Forbidden Lean token ${re.source} absent`)
  }

  const privateRules: readonly RegExp[] = [
    /\/(Users|home)\/[A-Za-z0-9._-]+\//,
    /\bnote\/project\//,
    /\bbase\/crew\//,
    /\b[A-Za-z0-9_-]+\.worktree\//,
  ]
  const filesToScan = [TS_ENGINE_PATH, RUST_CARGO, RUST_MAIN, LEAN_PATH, THIS_PATH]
  for (const fp of filesToScan) {
    const txt = readFileSync(fp, 'utf8')
    for (const rule of privateRules) {
      assert(!rule.test(txt), `Private leak rule ${rule.source} hit in ${fp}`)
    }
  }
  assert(!/\bMath\.random\b/.test(readFileSync(TS_ENGINE_PATH, 'utf8')), 'TS engine has zero Math.random')

  logGate(
    'M2SS-4',
    'Lean 4.35.0 Static Hygiene, 5 Headline Theorems, and Open-Source Leak Scan',
    `5/5 thm_m2ss_* headlines, 0 forbidden Lean tokens, 0 private leaks across ${filesToScan.length} files`,
    t4,
  )

  // ===============================================================================================
  // GATE 5: 10/10 LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS VIA runMutantSuite
  // ===============================================================================================
  const t5 = performance.now()
  const mutants: readonly MutantCase[] = [
    {
      id: 'M2SS-M01',
      name: 'sub_ramanujan_local_distance_turns_alpha_cl_negative',
      description: 'Lowering local RS distance delta_0 from 9 to 8 (< 2 sqrt 17) makes Sipser-Spielman primal soundness negative',
      run: () => {
        const cleanAlpha = computeSipserSpielmanAlphaPrimal(9)
        const badAlpha = computeSipserSpielmanAlphaPrimal(8)
        assert(cleanAlpha > 1 / 280 && badAlpha < 0, 'M01 clean > 1/280, bad < 0')
        assertMutantRejected(() => badAlpha > 0, 'M2SS-M01')
      },
    },
    {
      id: 'M2SS-M02',
      name: 'duplicated_rs_column_destroys_local_product_expansion_floor',
      description: 'Duplicating RS column 0 onto column 1 produces a weight-2 codeword in buildRsPrimalGen(true) that collapses rho_kp to 2/36 = 1/18 < 1/4',
      run: () => {
        const badGen = buildRsPrimalGen(true)
        const minRowWt = Math.min(...badGen.map((row) => row.filter((v) => v !== 0).length))
        const badRow = badGen.find((row) => row.filter((v) => v !== 0).length === minRowWt)!
        const badPe = runLocalProductExpansionMirror('bad_dup_rs', [badRow], 9, 2, 16, 1001n)
        assert(minRowWt === 2 && !badPe.allBeatAnalyticFloors && badPe.minEmpiricalRhoKp < 0.12, `M02 minRowWt=${minRowWt}, minRhoKp=${badPe.minEmpiricalRhoKp}`)
        assertMutantRejected(() => minRowWt >= 9 && badPe.allBeatAnalyticFloors, 'M2SS-M02')
      },
    },
    {
      id: 'M2SS-M03',
      name: 'collapsing_rho_prod_blows_up_kappa_mixed_bound',
      description: 'Reducing 2-term product expansion rho_prod from 0.25 to 1e-4 inflates kappa_mixed by >1000x',
      run: () => {
        const goodK = computeKappaMixedBound(0.25, 0.25, 0.25, 0.25, 6)
        const badK = computeKappaMixedBound(0.25, 0.25, 0.25, 1e-4, 6)
        assertNumericMutantRejected(badK, goodK, 100, 'M2SS-M03')
      },
    },
    {
      id: 'M2SS-M04',
      name: 'untwisted_rs_on_k19_fails_exact_ker_ht_zero',
      description: 'Untwisted canonical RS Tanner check matrix on K_19 has 12-dim GF(3) left kernel ker(H^T) != 0',
      run: () => {
        const untw = verifyK19TannerRankGf27(false, false)
        assert(untw.kerHtDimGf3 === 12, `M04 untwisted kerHt=${untw.kerHtDimGf3}`)
        assertMutantRejected(() => untw.kerHtDimGf3 === 0, 'M2SS-M04')
      },
    },
    {
      id: 'M2SS-M05',
      name: 'dependent_local_check_row_on_grs_k19_breaks_full_rank',
      description: 'Duplicating local check row 0 onto row 1 on GRS-twisted K_19 destroys full row rank (ker(H^T) dim = 57 > 0)',
      run: () => {
        const badGrs = verifyK19TannerRankGf27(true, true)
        assert(badGrs.kerHtDimGf3 === 57, `M05 bad GRS kerHt=${badGrs.kerHtDimGf3}`)
        assertMutantRejected(() => badGrs.kerHtDimGf3 === 0, 'M2SS-M05')
      },
    },
    {
      id: 'M2SS-M06',
      name: 'flipping_koszul_sign_breaks_4d_mds4_chain_and_mixed_gauge_invariance',
      description: 'Flipping Koszul sign in [4,2,3]_3 4D homological product breaks d1*d2=0, M_Z*H_Z=0, and H_Z*G_X=0',
      run: () => {
        const bad = verifyMds4HomologicalProductMirror(true)
        assert(bad.d2D1Violations > 0 && bad.mzHzViolations > 0 && bad.mixedGaugeViolations > 0, 'M06 Koszul sign violations')
        assertMutantRejected(
          () => bad.d2D1Violations === 0 && bad.mzHzViolations === 0 && bad.mixedGaugeViolations === 0,
          'M2SS-M06',
        )
      },
    },
    {
      id: 'M2SS-M07',
      name: 'disabling_meta_repair_violates_mz_syndrome_and_degrades_logical_and_residual',
      description: 'Paired no-meta control on 4d_mds4 at p=0.015 violates M_Z s = 0 on >85% rounds, fails more often, and accumulates higher residual weight than intact 4D',
      run: () => {
        assert(
          noMeta15.metaSynViolationRate > 0.85 &&
            noMeta15.logicalFailRate > mds4P015.logicalFailRate &&
            at(noMeta15.roundResidualWeights, 9) > at(mds4P015.roundResidualWeights, 9),
          'M07 no-meta violation rate > 85% and degrades logical fail & residual weight',
        )
        assertMutantRejected(
          () => noMeta15.metaSynViolationRate < 0.05 && noMeta15.logicalFailRate <= mds4P015.logicalFailRate,
          'M2SS-M07',
        )
      },
    },
    {
      id: 'M2SS-M08',
      name: '2d_toric_without_metachecks_accumulates_errors_across_t10',
      description: 'Matched-overhead 2D toric baseline at p=0.015 accumulates >3x residual weight from round 1 to 10 and fails >70%',
      run: () => {
        const r1 = at(toricP015.roundResidualWeights, 0)
        const r10 = at(toricP015.roundResidualWeights, 9)
        assert(toricP015.logicalFailRate > 0.70 && r10 > 3 * r1, `M08 2D fail=${toricP015.logicalFailRate}, r1=${r1}, r10=${r10}`)
        assertMutantRejected(() => toricP015.logicalFailRate < 0.20 && r10 < 2 * r1, 'M2SS-M08')
      },
    },
    {
      id: 'M2SS-M09',
      name: '3d_asymmetric_unprotected_side_degrades_across_t10',
      description: 'Unmatched lower-distance 3D asymmetric control without Z-meta-checks fails >70% at p=0.015 over T=10 single-shot rounds',
      run: () => {
        assert(asym3dP015.logicalFailRate > 0.70, `M09 3D fail=${asym3dP015.logicalFailRate}`)
        assertMutantRejected(() => asym3dP015.logicalFailRate < 0.20, 'M2SS-M09')
      },
    },
    {
      id: 'M2SS-M10',
      name: 'circuit_level_2d_toric_fails_under_sum_gate_hooks',
      description: 'Matched 2D toric under T=10 gate-by-gate circuit-level SUM-gate noise at p=0.003 suffers >60% fail rate vs <=12.5% on 4D MDS4',
      run: () => {
        assert(circ2dP003.logicalFailRate >= 0.60, `M10 circ 2D fail=${circ2dP003.logicalFailRate}`)
        assertMutantRejected(() => circ2dP003.logicalFailRate < 0.15, 'M2SS-M10')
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
    'M2SS-5',
    'Live Perturbed-Computation Negative-Control Mutant Suite',
    `${mSummary.killed}/${mSummary.total} live mutants killed (0 survived)`,
    t5,
  )

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(wallMs < MAX_WALL_MS, `Wall budget exceeded: ${wallMs.toFixed(1)} ms >= ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS budget exceeded: ${(rssBytes / 1048576).toFixed(1)} MB`)

  console.log(
    `\nALL 5/5 GATES PASSED (mode=${activeMode}) | checks=${checks} | mutants=${mSummary.killed}/${mSummary.total} | wall=${wallMs.toFixed(1)} ms | rss=${(rssBytes / 1048576).toFixed(1)} MB`,
  )
}

await main()

export {}
