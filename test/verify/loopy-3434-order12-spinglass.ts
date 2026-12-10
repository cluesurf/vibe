// =================================================================================================
// FAIL-CLOSED VERIFICATION SUITE: ORDER-12 LOOPY {3,4,3,4} HIGH-TEMPERATURE SERIES,
// 24-CELL KIKUCHI CVM, SPIN-GLASS SUSCEPTIBILITY & EXACT RADIUS-4 O^+(5, F_23) QUOTIENTS
// =================================================================================================
//
// Strictly deterministic (zero stochastic PRNG calls), strict TypeScript clean (--strict
// --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters), zero cwd dependence
// (import.meta.url), Rust < 15 s, TS full-parity < 40 s & < 450 MB RSS, fail-closed, full & --allow-smoke.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  analyzeSeries,
  cvmIsingCube,
  cvmIsingSquare,
  cvmPotts3Square,
  evalWordMat5,
  runLoopy3434Order12SpinGlassAll,
  verifyCongruenceR4,
  type FullLoopyOrder12Result,
} from '../../code/compute/physics/loopy-3434-order12-spinglass'
import {
  assertMutantRejected,
  assertNumericMutantRejected,
  runMutantSuite,
  type MutantCase,
} from '../../code/verify/mutant'

const START_MS = performance.now()
const MAX_WALL_MS = 40_000
const MAX_RSS_BYTES = 450 * 1024 * 1024
const ALLOW_SMOKE = process.argv.includes('--allow-smoke')

const THIS_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_PATH), '../..')
const TS_ENGINE_PATH = resolve(REPO_ROOT, 'code/compute/physics/loopy-3434-order12-spinglass.ts')
const RUST_DIR = resolve(REPO_ROOT, 'code/compute/physics/loopy-3434-order12-spinglass-rust')
const RUST_CARGO = resolve(RUST_DIR, 'Cargo.toml')
const RUST_MAIN = resolve(RUST_DIR, 'src/main.rs')
const RUST_SMOKE_JSON = resolve(RUST_DIR, 'results-smoke.json')
const RUST_FULL_JSON = resolve(RUST_DIR, 'results-full.json')
const LEAN_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/Loopy3434Order12SeriesSpinGlassAndRadius4Quotients.lean',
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

function assertStrArrayEqual(a: readonly string[], b: readonly string[], label: string): void {
  assert(a.length === b.length, `${label} length (${a.length} vs ${b.length})`)
  for (let i = 0; i < a.length; i++) {
    assert(a[i] === b[i], `${label}[${i}]: ${a[i]} !== ${b[i]}`)
  }
}

function mat5Equal(a: Int32Array, b: Int32Array): boolean {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false
  }
  return true
}

async function main(): Promise<void> {
  const activeMode = ALLOW_SMOKE ? 'smoke' : 'full'
  console.log(`Running Loopy {3,4,3,4} Order-12 / Spin-Glass / Radius-4 Verification Suite (mode=${activeMode})...`)

  const tsRes = runLoopy3434Order12SpinGlassAll(ALLOW_SMOKE)

  // ===============================================================================================
  // GATE 1: EXACT O^+(5, F_p) RADIUS-4 QUOTIENT LADDER & INDEPENDENT B_4(O^+(5, F_23)) AUDIT
  // ===============================================================================================
  const t1 = performance.now()
  const p1 = tsRes.part1Radius4Quotients
  assert(
    p1.universalCoverB3 === 8857 &&
      p1.universalCoverB4 === 162049 &&
      p1.volumeGrowthLambda > 18.278 &&
      p1.volumeGrowthLambda < 18.279,
    'Universal cover B_3=8857, B_4=162049, 18.278 < lambda_vol < 18.279',
  )
  assert(p1.congruenceLadder.length === 6, '6 primes verified in O^+(5, F_p) radius-4 ladder')
  const e7 = at(p1.congruenceLadder, 0)
  const e11 = at(p1.congruenceLadder, 1)
  const e13 = at(p1.congruenceLadder, 2)
  const e17 = at(p1.congruenceLadder, 3)
  const e19 = at(p1.congruenceLadder, 4)
  const e23 = at(p1.congruenceLadder, 5)
  assert(
    e7.primeP === 7 && e7.oppositePairOrder === 3 && e7.b3Size === 8557 && e7.b3Collisions === 300 && !e7.radius3Exact,
    'p=7 hits opposite-pair order 3 and 300 B_3 collisions',
  )
  assert(
    e11.primeP === 11 &&
      e11.orthogonalInvolutions === 24 &&
      e11.allDetMinusOne &&
      e11.commutingPairs === 96 &&
      e11.oppositePairOrder === 6 &&
      e11.b3Size === 8857 &&
      e11.b3Collisions === 0 &&
      e11.radius3Exact &&
      e11.b4Size === 159649 &&
      e11.b4Collisions === 2400 &&
      !e11.radius4Exact &&
      e11.firstCollisionRadius === 4,
    'p=11 exact on B_3 (8857) with 2400 collisions on B_4 (159649)',
  )
  assert(
    mat5Equal(evalWordMat5(e11.witnessWordU, 11), evalWordMat5(e11.witnessWordV, 11)) &&
      !mat5Equal(evalWordMat5(e11.witnessWordU, 23), evalWordMat5(e11.witnessWordV, 23)),
    'Explicit p=11 length-4 collision witness collides mod 11 and separates mod 23',
  )
  assert(
    e13.b4Size === 160705 &&
      e13.b4Collisions === 1344 &&
      e17.b4Size === 161653 &&
      e17.b4Collisions === 396 &&
      e17.oppositePairOrder === 4 &&
      e19.b4Size === 161665 &&
      e19.b4Collisions === 384,
    'p=13, 17, 19 exact B_4 collision counts verified',
  )
  assert(
    e23.primeP === 23 &&
      e23.orthogonalInvolutions === 24 &&
      e23.allDetMinusOne &&
      e23.commutingPairs === 96 &&
      e23.oppositePairOrder === 11 &&
      e23.oppositePairTrace2d === 11 &&
      e23.s0 === 1 &&
      e23.s1 === 24 &&
      e23.s2 === 456 &&
      e23.s3 === 8376 &&
      e23.s4 === 153192 &&
      e23.b3Size === 8857 &&
      e23.b4Size === 162049 &&
      e23.b4Collisions === 0 &&
      e23.radius3Exact &&
      e23.radius4Exact &&
      e23.zeroSpuriousCyclesLe8,
    'p=23 is exact on B_4 (|B_4|=162049, 0 collisions, bipartite, zero spurious <=8-cycles)',
  )
  const b4Audit = p1.b4O5F23IndependentAudit
  assert(
    b4Audit.nSites === 162049 &&
      b4Audit.s4ToS4Edges === 0 &&
      b4Audit.undirected4CyclesOrigin === 96 &&
      b4Audit.undirected6CyclesOrigin === 2304 &&
      b4Audit.undirected8CyclesOrigin === 72576,
    'Independent B_4(O^+(5, F_23)) audit: 162049 sites, 0 S4-S4 edges, 96/2304/72576 4/6/8-cycles',
  )
  logGate(
    'LOSG-1',
    'Exact O^+(5, F_23) Radius-4 Quotient (|B_4|=162,049) and Prime Ladder',
    `p=11 coll=2400 (witness [${e11.witnessWordU.join(',')}]=[${e11.witnessWordV.join(',')}]), p=23 exact R4 (0 coll, zero <=8-cycles, 4/6/8-cyc=96/2304/72576)`,
    t1,
  )

  // ===============================================================================================
  // GATE 2: EXACT ORDER-12 HIGH-TEMPERATURE SERIES, Z^2 VALIDATION & 24-CELL KIKUCHI CVM
  // ===============================================================================================
  const t2 = performance.now()
  const p2 = tsRes.part2Order12SeriesAndCvm
  assert(p2.totalStarTopologiesMLe12 === 61 && p2.nonzero3434StarTopologies === 54, '61 star topologies (54 non-zero on {3,4,3,4})')
  const expectedZ2 = ['1', '4', '12', '36', '100', '276', '740', '1972', '5172', '13492', '34876', '89764', '229628']
  assertStrArrayEqual(p2.z2Validation.isingChi, expectedZ2, 'Z^2 Ising chi OEIS A002902 exact match')
  assertClose(
    p2.z2Validation.isingDlogPade.xCritMedian,
    p2.z2Validation.exactOnsagerVc,
    0.002,
    'Z^2 Dlog-Pade vc vs exact Onsager sqrt(2)-1',
  )
  assert(
    p2.simpleCyclesThroughOrigin[0] === 96 &&
      p2.simpleCyclesThroughOrigin[1] === 2304 &&
      p2.simpleCyclesThroughOrigin[2] === 72576 &&
      p2.simpleCyclesThroughOrigin[3] === 2637600 &&
      p2.simpleCyclesThroughOrigin[4] === 104216736,
    'Exact {3,4,3,4} simple cycles through origin (4..12): 96, 2304, 72576, 2637600, 104216736',
  )
  assert(
    p2.ising3434.chi[4] === '291816' &&
      p2.potts33434.chi[4] === '292104' &&
      p2.betheT24Baseline.chi[4] === '292008',
    'Exact order-4 Bethe contrast: Ising 291816 < Bethe 292008 < Potts-3 292104',
  )
  assert(
    p2.ising3434.betaChiExtrapolated > p2.betheT24Baseline.betaUIsing + 2.5e-5 &&
      Math.abs(p2.ising3434.analysis.gammaMedian - 1.0) < 1e-4,
    'Loopy {3,4,3,4} Ising beta_chi strictly exceeds Bethe with mean-field gamma=1.0000',
  )
  assert(
    p2.potts33434.betaChiExtrapolated < p2.betheT24Baseline.betaFKFreePotts3 - 2.5e-5 &&
      Math.abs(p2.potts33434.analysis.gammaMedian - 1.0) < 1e-4,
    'Loopy {3,4,3,4} Potts-3 beta_chi strictly shifts below Bethe ln(25/22) with gamma=1.0000',
  )
  const cvm = p2.kikuchiCvm24Cell
  assert(
    cvm.isingBetaBethe < cvm.isingBetaCvmC4 &&
      cvm.isingBetaCvmC4 < cvm.isingBetaCvmQ3 &&
      Math.abs(cvm.isingBetaCvmQ3 - p2.ising3434.betaChiExtrapolated) < 1e-7,
    '24-cell Kikuchi CVM hierarchy: Bethe < C4 < Q3 matching order-12 Dlog-Pade to < 1e-7',
  )
  assert(
    cvm.potts3BetaCvmC4 < cvm.potts3BetaBethe &&
      Math.abs(cvm.potts3BetaCvmC4 - p2.potts33434.betaChiExtrapolated) < 2e-6,
    'Potts-3 4-cycle CVM shifts downward matching order-12 Dlog-Pade to < 2e-6',
  )
  for (const pt of cvm.isingFreeEnergyPoints) {
    assert(
      pt.errCvmQ3 !== undefined && pt.errCvmQ3 < pt.errCvmC4 / 100 && pt.errCvmC4 < pt.errBethe / 100,
      `Ising CVM free-energy residual at beta=${pt.beta}: Q3 (${pt.errCvmQ3}) << C4 (${pt.errCvmC4}) << Bethe (${pt.errBethe})`,
    )
  }
  for (const pt of cvm.potts3FreeEnergyPoints) {
    assert(
      pt.errCvmC4 < pt.errBethe / 100,
      `Potts-3 CVM free-energy residual at beta=${pt.beta}: C4 (${pt.errCvmC4}) << Bethe (${pt.errBethe})`,
    )
  }
  logGate(
    'LOSG-2',
    'Order-12 High-Temperature Series, Z^2 OEIS Control, and 24-Cell Kikuchi CVM',
    `Ising beta_chi=${p2.ising3434.betaChiExtrapolated.toFixed(9)} (Q3 CVM=${cvm.isingBetaCvmQ3.toFixed(9)}, Bethe=${cvm.isingBetaBethe.toFixed(9)}), Potts3 beta_chi=${p2.potts33434.betaChiExtrapolated.toFixed(9)} (C4 CVM=${cvm.potts3BetaCvmC4.toFixed(9)})`,
    t2,
  )

  // ===============================================================================================
  // GATE 3: ORDER-12 SPIN-GLASS SUSCEPTIBILITY, CAVITY BP & 3-REGIME PHASE DIAGRAM
  // ===============================================================================================
  const t3 = performance.now()
  const p3 = tsRes.part3SpinGlassAndPhaseDiagram
  assert(
    p3.sg3434.chiSgW[4] === '290664' &&
      BigInt(p2.betheT24Baseline.chi[4]!) - BigInt(p3.sg3434.chiSgW[4]!) === 1344n,
    'Exact 7x 4-cycle frustration drop in spin-glass chi_SG: 290664 = 292008 - 1344',
  )
  assert(
    p3.sg3434.betaSgExtrapolated > p2.betheT24Baseline.betaSg + 4e-4 &&
      p3.sg3434.loopShiftOverBethe > 4e-4 &&
      Math.abs(p3.sg3434.analysis.gammaMedian - 1.0) < 1e-4,
    'Loopy {3,4,3,4} beta_SG strictly exceeds Bethe atanh(1/sqrt 23) by +4.89e-4 with gamma=1.0000',
  )
  const bp = p3.cavityBpO5F11B3
  assert(
    bp.nSites === 8857 &&
      bp.coreB2Sites === 481 &&
      bp.points.length === 11 &&
      bp.ferroFreeScopeNote.includes('finite-ball B_3'),
    'Cavity BP runs on exact B_3(O^+(5, F_11)) (8857 sites, 481 B_2 core, 11 couplings, explicit finite-ball note)',
  )
  const bpLow1 = at(bp.points, 0) // beta = 0.030
  const bpLow2 = at(bp.points, 1) // beta = 0.040
  const bpMid1 = at(bp.points, 3) // beta = 0.055
  const bpMid2 = at(bp.points, 5) // beta = 0.180
  const bpSubSg = at(bp.points, 6) // beta = 0.210 (just below beta_SG = 0.212107)
  const bpSupSg = at(bp.points, 7) // beta = 0.220 (just above beta_SG = 0.212107)
  const bpSg1 = at(bp.points, 8) // beta = 0.240
  const bpSg2 = at(bp.points, 9) // beta = 0.300
  const bpSg3 = at(bp.points, 10) // beta = 0.450
  assert(
    bpLow1.ferroWiredMCore < 1e-8 &&
      bpLow2.ferroWiredMCore < 1e-8 &&
      bpLow1.sgLinearGrowthRate < 0.05 &&
      bpLow1.sgQEaCore < 1e-6 &&
      bpLow2.sgQEaCore < 1e-6,
    'Regime 1 (beta=0.030, 0.040): converged unique Gibbs fixed point m=0, sgLambda<0.05, qEA=0',
  )
  assert(
    bpMid1.ferroWiredMCore > 0.70 &&
      bpMid1.ferroFreeMCore < 1e-3 &&
      bpMid1.sgLinearGrowthRate < 0.10 &&
      bpMid1.sgQEaCore < 1e-6 &&
      bpMid2.ferroWiredMCore > 0.99 &&
      bpMid2.sgLinearGrowthRate < 0.75 &&
      bpMid2.sgQEaCore < 1e-6 &&
      bpSubSg.sgLinearGrowthRate < 1.0 &&
      bpSubSg.regime === 'intermediate_nonunique_paramagnetic_free',
    'Regime 2 (beta=0.055..0.210): wired ferromagnetic order while spin-glass BP contracts (sgLambda<1, qEA<1e-6 for beta<=0.180)',
  )
  assert(
    bpSupSg.sgLinearGrowthRate > 1.0 &&
      bpSupSg.sgQEaCore > 0.02 &&
      bpSupSg.regime === 'spin_glass_rsb_reconstruction_and_lro_window' &&
      bpSg1.sgLinearGrowthRate > 1.20 &&
      bpSg1.sgQEaCore > 0.10 &&
      bpSg2.sgQEaCore > 0.30 &&
      bpSg3.sgLinearGrowthRate > 3.8 &&
      bpSg3.sgQEaCore > 0.50,
    'Regime 3 (beta=0.220..0.450): undamped Mezard-Parisi BP unstable (sgLambda>1) with converged nonzero qEA at 0.22/0.24/0.30/0.45',
  )
  for (const pt of bp.points) {
    const ratio = pt.sgLinearGrowthRate / pt.betheSgGrowthRate
    assert(
      pt.sgLinearGrowthRate < pt.betheSgGrowthRate && ratio > 0.96 && ratio < 0.995,
      `Multi-step Lyapunov sgLambda tracks smooth loopy frustration factor below Bethe at beta=${pt.beta} (ratio=${ratio.toFixed(4)})`,
    )
  }
  const pd = p3.phaseDiagramSummary
  assert(
    0 < p2.betheT24Baseline.betaUIsing &&
      p2.betheT24Baseline.betaUIsing < pd.isingBetaULowerSaw4 &&
      pd.isingBetaULowerSaw4 < pd.isingBetaChiOrder12 &&
      pd.isingBetaChiOrder12 < pd.isingBetaFkFreeUpperU4 &&
      pd.isingBetaFkFreeUpperU4 < pd.isingBetaSgBethe &&
      pd.isingBetaSgBethe < pd.isingBetaSgOrder12 &&
      pd.isingBetaSgOrder12 < pd.isingBetaFLroUpperPeierls &&
      pd.tierCCaveat.includes('remains open'),
    'Complete 3-regime non-amenable phase ordering and Tier C honesty verified',
  )
  logGate(
    'LOSG-3',
    'Order-12 Spin-Glass Susceptibility, Cavity BP Variance Propagation, and 3-Regime Phase Diagram',
    `beta_u(12)=${pd.isingBetaChiOrder12.toFixed(6)} < FK_free=${pd.isingBetaFkFreeUpperU4.toFixed(6)} < beta_SG(12)=${pd.isingBetaSgOrder12.toFixed(6)} < Peierls=${pd.isingBetaFLroUpperPeierls.toFixed(4)}, BP qEA(0.24/0.30/0.45)=${bpSg1.sgQEaCore.toFixed(3)}/${bpSg2.sgQEaCore.toFixed(3)}/${bpSg3.sgQEaCore.toFixed(3)}`,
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
  const rsRes = JSON.parse(readFileSync(rsPath, 'utf8')) as FullLoopyOrder12Result
  assert(rsRes.mode === activeMode, `Rust JSON mode matches ${activeMode}`)
  const TOL = 1e-9

  // Part 1 parity
  assertClose(p1.volumeGrowthLambda, rsRes.part1Radius4Quotients.volumeGrowthLambda, TOL, 'parity lambdaVol')
  for (let i = 0; i < p1.congruenceLadder.length; i++) {
    const a = at(p1.congruenceLadder, i)
    const b = at(rsRes.part1Radius4Quotients.congruenceLadder, i)
    assert(
      a.primeP === b.primeP &&
        a.b3Size === b.b3Size &&
        a.b4Size === b.b4Size &&
        a.b4Collisions === b.b4Collisions &&
        a.oppositePairOrder === b.oppositePairOrder &&
        a.radius4Exact === b.radius4Exact &&
        a.zeroSpuriousCyclesLe8 === b.zeroSpuriousCyclesLe8,
      `parity congruence prime p=${a.primeP}`,
    )
  }
  assert(
    b4Audit.undirected8CyclesOrigin === rsRes.part1Radius4Quotients.b4O5F23IndependentAudit.undirected8CyclesOrigin,
    'parity B_4 8-cycles',
  )

  // Part 2 exact integer series + floating-point parity
  assertStrArrayEqual(p2.z2Validation.isingChi, rsRes.part2Order12SeriesAndCvm.z2Validation.isingChi, 'parity Z^2 Ising chi')
  assertStrArrayEqual(p2.z2Validation.sgChi, rsRes.part2Order12SeriesAndCvm.z2Validation.sgChi, 'parity Z^2 SG chi')
  assertStrArrayEqual(p2.ising3434.chi, rsRes.part2Order12SeriesAndCvm.ising3434.chi, 'parity {3,4,3,4} Ising chi')
  assertStrArrayEqual(p2.ising3434.lnzScaled27720, rsRes.part2Order12SeriesAndCvm.ising3434.lnzScaled27720, 'parity {3,4,3,4} Ising lnz')
  assertStrArrayEqual(p2.potts33434.chi, rsRes.part2Order12SeriesAndCvm.potts33434.chi, 'parity {3,4,3,4} Potts3 chi')
  assertStrArrayEqual(p2.potts33434.lnzScaled27720, rsRes.part2Order12SeriesAndCvm.potts33434.lnzScaled27720, 'parity {3,4,3,4} Potts3 lnz')
  assertStrArrayEqual(p3.sg3434.chiSgW, rsRes.part3SpinGlassAndPhaseDiagram.sg3434.chiSgW, 'parity {3,4,3,4} SG chi_SG')
  assertClose(p2.ising3434.betaChiExtrapolated, rsRes.part2Order12SeriesAndCvm.ising3434.betaChiExtrapolated, TOL, 'parity betaChiIsing')
  assertClose(p2.potts33434.betaChiExtrapolated, rsRes.part2Order12SeriesAndCvm.potts33434.betaChiExtrapolated, TOL, 'parity betaChiPotts3')
  assertClose(cvm.isingBetaCvmC4, rsRes.part2Order12SeriesAndCvm.kikuchiCvm24Cell.isingBetaCvmC4, TOL, 'parity CVM Ising C4')
  assertClose(cvm.isingBetaCvmQ3, rsRes.part2Order12SeriesAndCvm.kikuchiCvm24Cell.isingBetaCvmQ3, TOL, 'parity CVM Ising Q3')
  assertClose(cvm.potts3BetaCvmC4, rsRes.part2Order12SeriesAndCvm.kikuchiCvm24Cell.potts3BetaCvmC4, TOL, 'parity CVM Potts3 C4')
  assertClose(p3.sg3434.betaSgExtrapolated, rsRes.part3SpinGlassAndPhaseDiagram.sg3434.betaSgExtrapolated, TOL, 'parity betaSgLoopy')

  // Part 3 Cavity BP parity
  assert(
    bp.ferroFreeScopeNote === rsRes.part3SpinGlassAndPhaseDiagram.cavityBpO5F11B3.ferroFreeScopeNote,
    'parity BP ferroFreeScopeNote',
  )
  for (let i = 0; i < bp.points.length; i++) {
    const a = at(bp.points, i)
    const b = at(rsRes.part3SpinGlassAndPhaseDiagram.cavityBpO5F11B3.points, i)
    assertClose(a.ferroWiredMCore, b.ferroWiredMCore, TOL, `parity BP[${i}] wiredM`)
    assertClose(a.ferroFreeMCore, b.ferroFreeMCore, TOL, `parity BP[${i}] freeM`)
    assertClose(a.sgLinearGrowthRate, b.sgLinearGrowthRate, TOL, `parity BP[${i}] sgLambda`)
    assertClose(a.sgQEaCore, b.sgQEaCore, TOL, `parity BP[${i}] qEA`)
  }
  assert(rsRes.wallMs < 15_000, `Rust release binary wall time < 15 s (got ${rsRes.wallMs.toFixed(1)} ms)`)
  logGate(
    'LOSG-4',
    'Rust Zero-Dep Hygiene and Exact Bit-for-Bit TS-vs-Rust Parity',
    `0 external deps, Rust ${rsRes.wallMs.toFixed(0)} ms < 15 s, exact BigInt/i128 series parity, < 1e-9 float parity (${activeMode})`,
    t4,
  )

  // ===============================================================================================
  // GATE 5: LEAN 4.35.0 STATIC HYGIENE & OPEN-SOURCE LEAK SCAN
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
      leanRaw.includes('namespace Loopy3434Order12SeriesSpinGlassAndRadius4Quotients'),
    'Lean uses nested Vibe.Loopy3434Order12SeriesSpinGlassAndRadius4Quotients namespace',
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
    'thm_losg_steinberg_racg_growth_and_b4_162049_exact',
    'thm_losg_o5_f23_homomorphism_bipartiteness_and_p11_r4_separation',
    'thm_losg_star_graph_schur_block_additivity_and_c4_series_contrast',
    'thm_losg_24cell_kikuchi_cvm_q3_and_potts3_mobius_exactness',
    'thm_losg_spinglass_susceptibility_dominance_and_3regime_phase_order',
  ]
  assert(
    publicTheorems.length === 5 && expectedTheorems.every((t) => publicTheorems.includes(t)),
    `Lean declares exact 5 thm_losg_* headlines (got ${publicTheorems.join(', ')})`,
  )
  const scopeCount = (leanRaw.match(/\bScope:/g) ?? []).length
  const doesNotProveCount = (leanRaw.match(/\bDoes not prove:/g) ?? []).length
  assert(scopeCount >= 6 && doesNotProveCount >= 6, `Lean Scope:/Does not prove: counts >= 6 (${scopeCount}/${doesNotProveCount})`)

  const privateRules: readonly RegExp[] = [
    new RegExp('/(' + ['Users', 'home'].join('|') + ')/[A-Za-z0-9._-]+/'),
    new RegExp('\\b' + ['note', 'project'].join('/') + '/'),
    new RegExp('\\b' + ['base', 'crew'].join('/') + '/'),
    new RegExp('\\b[A-Za-z0-9_-]+\\.work' + 'tree/'),
    new RegExp('\\b' + 'lap' + 'top\\b', 'i'),
  ]
  const filesToScan = [TS_ENGINE_PATH, RUST_CARGO, RUST_MAIN, LEAN_PATH, THIS_PATH]
  const forbiddenPrng = new RegExp('\\b' + ['Math', 'random'].join('\\.') + '\\b')
  for (const fp of filesToScan) {
    const txt = readFileSync(fp, 'utf8')
    for (const rule of privateRules) {
      assert(!rule.test(txt), `Private leak rule ${rule.source} hit in ${fp}`)
    }
    assert(!forbiddenPrng.test(txt), `Zero non-deterministic PRNG calls in ${fp}`)
  }
  logGate(
    'LOSG-5',
    'Lean 4.35.0 Static Hygiene and Open-Source Leak Scan',
    `5/5 thm_losg_* headlines, 0 forbidden Lean tokens, 0 private leaks across ${filesToScan.length} files`,
    t5,
  )

  // ===============================================================================================
  // GATE 6: 8/8 LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS KILLED VIA runMutantSuite
  // ===============================================================================================
  const t6 = performance.now()
  const mutants: readonly MutantCase[] = [
    {
      id: 'LOSG-M01',
      name: 'p11_fails_radius4_injectivity_with_2400_collisions',
      description: 'Live verifyCongruenceR4(11) yields 2400 B_4 collisions and a concrete length-4 collision pair',
      run: () => {
        const bad = verifyCongruenceR4(11)
        assert(bad.b4Size === 159649 && bad.b4Collisions === 2400 && !bad.radius4Exact, 'M01 p=11 R4 failure')
        assertMutantRejected(() => bad.radius4Exact && bad.b4Collisions === 0, 'LOSG-M01')
      },
    },
    {
      id: 'LOSG-M02',
      name: 'p17_opposite_pair_order4_breaks_radius4_injectivity',
      description: 'Live verifyCongruenceR4(17) hits opposite-pair order 4 (tr_2D=0 mod 17) and 396 B_4 collisions',
      run: () => {
        const bad = verifyCongruenceR4(17)
        assert(bad.oppositePairOrder === 4 && bad.b4Collisions === 396 && !bad.radius4Exact, 'M02 p=17 R4 failure')
        assertMutantRejected(() => bad.radius4Exact && bad.zeroSpuriousCyclesLe8, 'LOSG-M02')
      },
    },
    {
      id: 'LOSG-M03',
      name: 'loopless_bethe_ising_cvm_loses_c4_and_q3_loop_shifts',
      description: 'Zeroing nCube=0, nSq=0 in cvmIsingCube collapses critical point and free energy back to Bethe T_24',
      run: () => {
        const bad = cvmIsingCube(cvm.isingBetaCvmQ3, 24, 0, 0)
        const intact = cvmIsingCube(cvm.isingBetaCvmQ3, 24, 12, 24)
        assert(bad.reducedF === 0 && bad.invChi < -1e-4 && Math.abs(intact.invChi) < 1e-6, 'M03 loopless Bethe collapse')
        assertNumericMutantRejected(bad.invChi, intact.invChi, 1e-4, 'LOSG-M03')
      },
    },
    {
      id: 'LOSG-M04',
      name: 'loopless_bethe_potts3_cvm_loses_negative_loop_shift',
      description: 'Zeroing nSq=0 in cvmPotts3Square collapses Potts-3 critical coupling back to Bethe ln(25/22)',
      run: () => {
        const bad = cvmPotts3Square(cvm.potts3BetaCvmC4, 24, 0)
        const intact = cvmPotts3Square(cvm.potts3BetaCvmC4, 24, 24)
        assert(bad.reducedF === 0 && bad.invChi > 1e-4 && Math.abs(intact.invChi) < 1e-6, 'M04 Potts-3 Bethe collapse')
        assertNumericMutantRejected(bad.invChi, intact.invChi, 1e-4, 'LOSG-M04')
      },
    },
    {
      id: 'LOSG-M05',
      name: 'bethe_t24_series_negative_control_separates_from_loopy_ising_and_sg',
      description: 'Running analyzeSeries on Bethe T_24 coefficients 24*23^{n-1} gives exact 1/23, strictly separated from loopy Ising and spin-glass poles',
      run: () => {
        const betheBig = p2.betheT24Baseline.chi.map((s) => BigInt(s))
        const anaBethe = analyzeSeries(betheBig, 23.0, 0.99, 1.01)
        assertClose(anaBethe.xCritMedian, 1 / 23, 1e-12, 'M05 Bethe exact pole 1/23')
        assertNumericMutantRejected(Math.atanh(anaBethe.xCritMedian), p2.ising3434.betaChiExtrapolated, 1e-5, 'LOSG-M05-Ising')
        assertNumericMutantRejected(Math.atanh(Math.sqrt(anaBethe.xCritMedian)), p3.sg3434.betaSgExtrapolated, 1e-4, 'LOSG-M05-SG')
      },
    },
    {
      id: 'LOSG-M06',
      name: 'ising_c4_square_cvm_misses_q3_6cycle_free_energy_accuracy',
      description: 'At beta=0.0435, 4-cycle CVM has > 100x larger free-energy residual than 3-Cube Q_3 CVM against exact order-12 series',
      run: () => {
        const pt = at(cvm.isingFreeEnergyPoints, 3)
        const c4 = cvmIsingSquare(pt.beta, 24, 24)
        const q3 = cvmIsingCube(pt.beta, 24, 12, 24)
        const err4 = Math.abs(c4.reducedF - pt.fExact12)
        const err6 = Math.abs(q3.reducedF - pt.fExact12)
        assert(err4 > 100 * err6, `M06 err4=${err4} > 100 * err6=${err6}`)
        assertMutantRejected(() => err4 <= err6, 'LOSG-M06')
      },
    },
    {
      id: 'LOSG-M07',
      name: 'spin_glass_order_absent_in_intermediate_regime_2',
      description: 'At beta=0.100 inside (beta_u, beta_SG), cavity BP on B_3(O^+(5, F_11)) gives sgLambda < 0.3 and q_EA < 1e-5, rejecting spin-glass order',
      run: () => {
        const mid = at(bp.points, 4) // beta = 0.100
        assert(mid.beta === 0.1 && mid.sgLinearGrowthRate < 0.3 && mid.sgQEaCore < 1e-5, 'M07 Regime 2 non-glassy')
        assertMutantRejected(() => mid.sgLinearGrowthRate > 1.0 && mid.sgQEaCore > 0.05, 'LOSG-M07')
      },
    },
    {
      id: 'LOSG-M08',
      name: 'corrupting_z2_a4_to_bethe_breaks_onsager_dlog_pade_control',
      description: 'Replacing Z^2 Ising a_4=100 by loopless Bethe 4*3^3=108 corrupts Dlog-Pade away from Onsager sqrt(2)-1',
      run: () => {
        const badZ2 = p2.z2Validation.isingChi.map((s) => BigInt(s))
        badZ2[4] = 108n
        const anaBad = analyzeSeries(badZ2, 3.0, 0.9, 1.5)
        assertNumericMutantRejected(anaBad.xCritMedian, p2.z2Validation.exactOnsagerVc, 0.005, 'LOSG-M08')
      },
    },
  ]

  const mSummary = await runMutantSuite(mutants)
  const survivors = mSummary.results.filter((r) => !r.killed).map((r) => `${r.id}: ${r.reason}`).join(' | ')
  assert(
    mSummary.total === 8 && mSummary.killed === 8 && mSummary.survived === 0,
    `Mutants failed: ${mSummary.killed}/${mSummary.total} (${survivors})`,
  )
  logGate(
    'LOSG-6',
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
