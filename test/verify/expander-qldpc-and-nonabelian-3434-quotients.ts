// =================================================================================================
// FAIL-CLOSED MUTATED VERIFICATION SUITE: ASYMPTOTIC LINEAR-DISTANCE GF(3) SIPSER-SPIELMAN
// RAMANUJAN 4D HOMOLOGICAL-PRODUCT qLDPC AND GENUINE NON-ABELIAN RADIUS-2 {3,4,3,4} QUOTIENTS
// =================================================================================================
//
// Strictly deterministic (zero Math.random), strict TypeScript clean (--strict
// --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters), zero cwd dependence
// (import.meta.url), fast (< 10 s, < 240 MB RSS), fail-closed, supporting full and --allow-smoke.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  analyze18RegGraph,
  build4dHomprodFromCompleteTanner,
  buildAndVerifyG16384,
  decodeHz,
  runExpanderQldpcAndNonAbelianSuite,
  runMcSweep,
  runPart1aExpanderTower,
  runSingleShotSweep,
  solveKikuchiCvm3434,
  verifyO5ModP,
  type ExpanderQldpcNonAbelianSuite,
  type McPoint,
  type SingleShotRungReport,
} from '../../code/physics/expander-qldpc-and-nonabelian-3434-quotients'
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
  'code/physics/expander-qldpc-and-nonabelian-3434-quotients.ts',
)
const RUST_DIR = resolve(REPO_ROOT, 'code/compute/physics/expander-qldpc-nonabelian-quotients-rust')
const RUST_CARGO = resolve(RUST_DIR, 'Cargo.toml')
const RUST_MAIN = resolve(RUST_DIR, 'src/main.rs')
const RUST_SMOKE_JSON = resolve(RUST_DIR, 'results-smoke.json')
const RUST_FULL_JSON = resolve(RUST_DIR, 'results-full.json')
const LEAN_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/ExpanderQLDPCAndNonAbelian3434Quotients.lean')
const NOTE_PATH = resolve(REPO_ROOT, 'note/expander-qldpc-and-nonabelian-3434-quotients.md')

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
    } else if (c === '-' && next === '-') {
      inLineComment = true
      i += 2
    } else if (c === '/' && next === '-') {
      blockDepth = 1
      i += 2
    } else {
      out += c
      i++
    }
  }
  return out
}

interface RustJson extends ExpanderQldpcNonAbelianSuite {
  readonly elapsedMs: number
}

function assertSingleShotParity(
  tsRung: SingleShotRungReport,
  rsRung: SingleShotRungReport,
  tol: number,
  tag: string,
): void {
  assert(tsRung.name === rsRung.name, `${tag}: name`)
  assert(tsRung.nData === rsRung.nData && tsRung.kLogical === rsRung.kLogical, `${tag}: nData/kLogical`)
  assert(tsRung.dClExact === rsRung.dClExact, `${tag}: dClExact`)
  assert(tsRung.cssOrthViolations === rsRung.cssOrthViolations, `${tag}: cssOrth`)
  assert(tsRung.symplecticViolations === rsRung.symplecticViolations, `${tag}: symplectic`)
  assertClose(tsRung.rate, rsRung.rate, tol, `${tag}: rate`)
  assert(tsRung.points.length === rsRung.points.length, `${tag}: points length`)
  for (let i = 0; i < tsRung.points.length; i++) {
    const tp = at(tsRung.points, i)
    const rp = at(rsRung.points, i)
    assertClose(tp.pNoise, rp.pNoise, tol, `${tag}[${i}].pNoise`)
    assert(tp.trials === rp.trials && tp.logicalFailures === rp.logicalFailures, `${tag}[${i}].failures`)
    assertClose(tp.failRate, rp.failRate, tol, `${tag}[${i}].failRate`)
    assertClose(tp.wilsonLow, rp.wilsonLow, tol, `${tag}[${i}].wilsonLow`)
    assertClose(tp.wilsonHigh, rp.wilsonHigh, tol, `${tag}[${i}].wilsonHigh`)
    assertClose(tp.meanRawMeasRate, rp.meanRawMeasRate, tol, `${tag}[${i}].rawMeas`)
    assertClose(tp.meanResidualMeasRate, rp.meanResidualMeasRate, tol, `${tag}[${i}].resMeas`)
  }
}

function assertMcParity(
  tsPts: readonly McPoint[],
  rsPts: readonly McPoint[],
  tol: number,
  tag: string,
): void {
  assert(tsPts.length === rsPts.length, `${tag}: length`)
  for (let i = 0; i < tsPts.length; i++) {
    const tp = at(tsPts, i)
    const rp = at(rsPts, i)
    assertClose(tp.beta, rp.beta, tol, `${tag}[${i}].beta`)
    assertClose(tp.meanAbsM, rp.meanAbsM, tol, `${tag}[${i}].meanAbsM`)
    assertClose(tp.errAbsM, rp.errAbsM, tol, `${tag}[${i}].errAbsM`)
    assertClose(tp.susceptibility, rp.susceptibility, tol, `${tag}[${i}].chi`)
    assertClose(tp.errSusceptibility, rp.errSusceptibility, tol, `${tag}[${i}].errChi`)
    assertClose(tp.binderU4, rp.binderU4, tol, `${tag}[${i}].binderU4`)
    assertClose(tp.errBinderU4, rp.errBinderU4, tol, `${tag}[${i}].errBinderU4`)
    assertClose(tp.antipodeCorr, rp.antipodeCorr, tol, `${tag}[${i}].antipodeCorr`)
    assertClose(tp.errAntipodeCorr, rp.errAntipodeCorr, tol, `${tag}[${i}].errAntipodeCorr`)
    assertClose(tp.tauInt, rp.tauInt, tol, `${tag}[${i}].tauInt`)
    assertClose(tp.nEff, rp.nEff, tol, `${tag}[${i}].nEff`)
    assertClose(tp.hotMeanAbsM, rp.hotMeanAbsM, tol, `${tag}[${i}].hotMeanAbsM`)
    assertClose(tp.coldMeanAbsM, rp.coldMeanAbsM, tol, `${tag}[${i}].coldMeanAbsM`)
    assertClose(tp.hotColdSigma, rp.hotColdSigma, tol, `${tag}[${i}].hotColdSigma`)
  }
}

async function main(): Promise<void> {
  const activeMode = ALLOW_SMOKE ? 'smoke' : 'full'
  const tsRes = runExpanderQldpcAndNonAbelianSuite(ALLOW_SMOKE)

  // ===============================================================================================
  // GATE 1: INFINITE LPS RAMANUJAN GF(3) EXPANDER TOWER SURPASSING d_cl = 17 CEILING
  // ===============================================================================================
  const t1 = performance.now()
  const exp = tsRes.expanderTower
  assert(exp.fieldOrder === 27 && exp.gf27UnitsVerified === 26, 'GF(27) has 26 verified units')
  assert(
    exp.localCodeDelta === 18 && exp.localCodeK0 === 10 && exp.localCodeDelta0 === 9,
    'Local RS [18, 10, 9]_27 parameters',
  )
  assert(
    exp.gf3LocalCheckRows === 24 &&
      exp.gf3LocalCols === 54 &&
      exp.gf3LocalRank === 24 &&
      exp.gf3LocalMaxRowWeight <= 36 &&
      exp.gf3LocalMaxColWeight <= 18,
    'GF(3) companion-matrix expansion has exact rank 24/24 and O(1) weights',
  )
  assertClose(exp.ramanujanLambda2Cap, 2 * Math.sqrt(17), 1e-12, '2*sqrt(17) cap')
  assert(exp.asymptoticDeltaCl > 1 / 80, `asymptoticDeltaCl > 1/80 (got ${exp.asymptoticDeltaCl})`)
  assertClose(exp.asymptoticRate4DFloor, 1 / 401, 1e-12, '4D constant rate floor 1/401')
  assert(exp.asymptoticDist4DCoeff > 0.005, '4D polynomial distance coeff > 0.005')
  assert(exp.mackayDaveyCeilingV217 === 17 && exp.allRungsSurpassCeiling, 'All rungs surpass d_cl = 17')
  assert(exp.maxCertifiedDCl === 1980, `maxCertifiedDCl === 1980 (got ${exp.maxCertifiedDCl})`)
  assert(
    exp.maxCertifiedDClRamanujanUnconditional === 1190,
    `maxCertifiedDClRamanujanUnconditional === 1190 (got ${exp.maxCertifiedDClRamanujanUnconditional})`,
  )
  assert(exp.rungs.length === 7, '7 explicit 18-regular expander rungs')
  assert(at(exp.rungs, 2).dClLowerBound === 135, 'lps_17_5 exact guarded ceiling d_cl === 135')
  assert(at(exp.rungs, 3).dClLowerBound === 378, 'lps_17_7 exact guarded ceiling d_cl === 378')
  assert(at(exp.rungs, 6).dClLowerBound === 1980, 'lps_17_19 converged certified d_cl === 1980')
  assert(
    at(exp.rungs, 6).dClRamanujanUnconditional === 1190,
    'lps_17_19 unconditional Ramanujan cap d_cl === 1190',
  )
  for (const r of exp.rungs) {
    assert(r.degree === 18 && r.simpleAndSymmetric, `${r.name}: simple symmetric 18-regular`)
    assert(r.lambda2Residual < 1e-10, `${r.name}: converged Lanczos A^2 residual < 1e-10 (got ${r.lambda2Residual})`)
    assert(r.lambda2Upper >= r.lambda2Computed, `${r.name}: lambda2Upper >= lambda2Computed`)
    assert(r.satisfiesRamanujan && r.marginDelta0MinusLam2 > 1.0, `${r.name}: Ramanujan margin > 1`)
    assert(r.surpassesCeiling17 && r.dClLowerBound > 17, `${r.name}: d_cl > 17 (got ${r.dClLowerBound})`)
    assert(r.rate4DLower >= 1 / 401 - 1e-12, `${r.name}: 4D rate >= 1/401`)
    assert(r.distOverSqrtN4D > 0.005, `${r.name}: d/sqrt(n) > 0.005`)
  }
  logGate(
    'EQNA-1',
    'Infinite LPS Ramanujan GF(3) Sipser-Spielman Expander Tower Surpassing d_cl = 17',
    `7/7 rungs Ramanujan (A^2 residual < 1e-10), GF(27) 26/26 units, local rank 24/24, d_cl in [41..${exp.maxCertifiedDCl}] (unconditional Ramanujan ${exp.maxCertifiedDClRamanujanUnconditional}) >> 17, 4D rate >= 1/401`,
    t1,
  )

  // ===============================================================================================
  // GATE 2: IN-MEMORY 4D TANNER HOMOLOGICAL-PRODUCT SINGLE-SHOT DECODING TOWER
  // ===============================================================================================
  const t2 = performance.now()
  const ss = tsRes.singleShot4D
  assert(ss.rungs.length === 3, '3-rung 4D Tanner single-shot tower (K_5, K_7, K_8)')
  const expN = [225, 1421, 3664]
  const expK = [25, 49, 16]
  const expD = [4, 8, 16]
  for (let i = 0; i < 3; i++) {
    const r = at(ss.rungs, i)
    assert(r.nData === at(expN, i) && r.kLogical === at(expK, i) && r.dClExact === at(expD, i), `${r.name}: n/k/d`)
    assert(r.witnessZWeight === r.dClExact && r.witnessXWeight === r.dClExact, `${r.name}: exact witness weight`)
    assert(r.cssOrthViolations === 0, `${r.name}: 0 CSS violations`)
    assert(r.metaZOrthViolations === 0 && r.metaXOrthViolations === 0, `${r.name}: 0 meta violations`)
    assert(r.logicalZOrthViolations === 0 && r.logicalXOrthViolations === 0, `${r.name}: 0 logical violations`)
    assert(r.symplecticViolations === 0, `${r.name}: 0 symplectic violations`)
    for (const pt of r.points) {
      assert(
        pt.wilsonLow >= 0 && pt.wilsonLow <= pt.failRate && pt.failRate <= pt.wilsonHigh && pt.wilsonHigh <= 1,
        `${r.name} p=${pt.pNoise}: Wilson 95% CI`,
      )
      assert(pt.meanResidualMeasRate <= pt.meanRawMeasRate + 1e-12, `${r.name}: meta never amplifies meas noise`)
    }
    assert(at(r.points, 0).logicalFailures === 0 && at(r.points, 2).logicalFailures === 0, `${r.name}: 0 failures at p<=0.01`)
  }
  assert(ss.noMetaControl.metaDisabled === true, 'noMetaControl has metaDisabled=true')
  assert(
    ss.metaSuppressionRatioP010 >= 5.0,
    `metaSuppressionRatioP010 >= 5.0 (got ${ss.metaSuppressionRatioP010.toFixed(2)})`,
  )
  logGate(
    'EQNA-2',
    '4D Tanner Homological-Product Exact CSS Closure and Single-Shot Meta-Repair',
    `n=[225,1421,3664], k=[25,49,16], exact d=[4,8,16], 0 CSS/meta/logical/symplectic violations, meta suppression ${ss.metaSuppressionRatioP010.toFixed(2)}x at p=0.010`,
    t2,
  )

  // ===============================================================================================
  // GATE 3: GENUINE NON-ABELIAN RADIUS-2 {3,4,3,4} QUOTIENTS (G_16384 AND O(5, F_5)) VS M_512
  // ===============================================================================================
  const t3 = performance.now()
  const q = tsRes.nonAbelianQuotients
  const g = q.g16384
  assert(
    g.order === 16384 && g.abelianQuotientOrder === 1024 && g.commutatorOrder === 16 && g.isNonAbelian,
    'G_16384 exact group orders 1 -> Z_2^4 -> G -> Z_2^10 -> 1',
  )
  assert(
    g.degree === 24 && g.bipartite && g.diameter === 6 && g.involutionCount === 24 && g.distinctGeneratorCount === 24,
    'G_16384 simple 24-regular bipartite diameter 6',
  )
  assert(
    g.commutingPairsTotal === 96 && g.commutingRidgePairs === 96 && g.nonCommutingNonRidgePairs === 180,
    'G_16384 exact 96 commuting ridge / 180 non-commuting non-ridge biconditional',
  )
  assert(
    g.trianglesPerVertex === 0 &&
      g.undirected4CyclesPerVertex === 96 &&
      g.ridgeLabeled4CyclesPerVertex === 96 &&
      g.spurious4CyclesPerVertex === 0 &&
      g.squaresPerVertexNSq === 24 &&
      g.totalSquares === 393216 &&
      g.uniqueDist2Neighbors === 456 &&
      g.b2BallSize === 481 &&
      g.injectivityRadius === 2 &&
      g.exactB2Isomorphism &&
      g.allVerticesVerified,
    'G_16384 exact injectivity radius 2: 96 4-cycles, 0 spurious, 456 dist-2 neighbors, all 16,384 vertices verified',
  )
  assertClose(g.maxNontrivEigAbs, 16, 1e-6, 'G_16384 max nontrivial |lambda| = 16')
  assertClose(g.spectralGap, 1 / 3, 1e-6, 'G_16384 spectral gap = 1/3')

  const o5 = q.o5Mod5Witness
  assert(
    o5.fieldModulus === 5 &&
      o5.orthogonalityVerified === 24 &&
      o5.involutionCount === 24 &&
      o5.distinctGeneratorCount === 24 &&
      o5.commutingPairsTotal === 96 &&
      o5.commutingRidgePairs === 96 &&
      o5.nonCommutingNonRidgePairs === 180 &&
      o5.triangles === 0 &&
      o5.uniqueDist2Neighbors === 456 &&
      o5.spurious4Cycles === 0 &&
      o5.exactB2Isomorphism,
    'O(5, F_5) Lorentzian congruence witness exact B_2 isomorphism',
  )

  const m512 = q.m512AbelianControl
  assert(
    m512.order === 512 &&
      !m512.isNonAbelian &&
      m512.undirected4CyclesPerVertex === 684 &&
      m512.spurious4CyclesPerVertex === 588 &&
      m512.uniqueDist2Neighbors === 187 &&
      m512.injectivityRadius === 1,
    'M_512 abelian radius-1 control has 684 4-cycles (588 spurious) and 187 dist-2 neighbors',
  )
  logGate(
    'EQNA-3',
    'Non-Abelian Radius-2 {3,4,3,4} Quotients G_16384 and O(5, F_5) vs Abelian M_512',
    `G_16384: |V|=16384, |[G,G]|=16, 96 4-cycles/v (0 spurious), 456 dist-2, gap=1/3; O(5,F_5): 0 spurious, 456 dist-2; M_512 control: 588 spurious`,
    t3,
  )

  // ===============================================================================================
  // GATE 4: FOUR-CYCLE KIKUCHI CVM AND HYBRID MONTE CARLO ON M_16384 VS M_512
  // ===============================================================================================
  const t4 = performance.now()
  const cvm = tsRes.kikuchiCvm3434
  assert(cvm.nSq === 24 && cvm.mobiusSq === 24 && cvm.mobiusEdge === -84 && cvm.mobiusVertex === 73, 'CVM Mobius (24,-84,73)')
  assertClose(cvm.isingBetaU, Math.atanh(1 / 23), 1e-12, 'Ising Bethe beta_u = atanh(1/23)')
  assert(cvm.isingBetaCvm > cvm.isingBetaU && Math.abs(cvm.isingBetaCvm - 0.043535518392) < 1e-7, 'Ising 4-cycle CVM beta_c = 0.043536')
  assertClose(cvm.potts3BetaBetheSpinodal, Math.log(25 / 22), 1e-12, 'Potts3 Bethe spinodal ln(25/22)')
  assert(
    cvm.potts3BetaCvm < cvm.potts3BetaBetheSpinodal && Math.abs(cvm.potts3BetaCvm - 0.127801809748) < 1e-7,
    'Potts3 4-cycle CVM paramagnetic spinodal shifts down from ln(25/22) to 0.127802',
  )
  assertClose(
    cvm.potts3SpinodalShift,
    cvm.potts3BetaCvm - cvm.potts3BetaBetheSpinodal,
    1e-12,
    'Potts3 4-cycle spinodal shift',
  )

  const mc = tsRes.monteCarlo
  for (const pt of [...mc.m16384Ising, ...mc.m512Ising, ...mc.m16384Potts3, ...mc.m512Potts3]) {
    assert(pt.tauInt >= 0.5 && Number.isFinite(pt.tauInt), `tauInt >= 0.5 at beta=${pt.beta}`)
    assert(pt.nEff > 10 && Number.isFinite(pt.nEff), `nEff > 10 at beta=${pt.beta} (got ${pt.nEff})`)
  }
  assert(
    at(mc.m16384Ising, 0).meanAbsM < 0.05 && at(mc.m16384Ising, 4).meanAbsM > 0.65,
    'M_16384 Ising clean paramagnetic-to-ordered transition',
  )
  assert(
    mc.m16384IsingPeakChi > mc.m512IsingPeakChi * 1.5,
    `M_16384 Ising peak chi (${mc.m16384IsingPeakChi.toFixed(2)}) sharply exceeds M_512 (${mc.m512IsingPeakChi.toFixed(2)})`,
  )
  assert(
    Math.abs(mc.m16384IsingPeakBeta - cvm.isingBetaCvm) < 0.002,
    `M_16384 Ising peak beta (${mc.m16384IsingPeakBeta}) aligns with Kikuchi CVM (${cvm.isingBetaCvm.toFixed(6)})`,
  )
  if (!ALLOW_SMOKE) {
    for (const pt of mc.m16384Ising) {
      assert(pt.hotColdSigma < 2.5, `M_16384 Ising beta=${pt.beta} hot/cold equilibrated (${pt.hotColdSigma.toFixed(2)} sigma)`)
    }
  }
  const p145 = at(mc.m16384Potts3, 4)
  assert(
    at(mc.m16384Potts3, 0).meanAbsM < 0.05 && p145.meanAbsM > 0.84,
    'M_16384 Potts-3 clean paramagnetic-to-ordered transition',
  )
  assert(
    p145.susceptibility < 5.0 && p145.hotColdSigma < 3.0,
    `M_16384 Potts-3 beta=0.145 properly thermalized: chi=${p145.susceptibility.toFixed(3)} O(1), hotColdSigma=${p145.hotColdSigma.toFixed(2)}`,
  )
  assert(
    at(mc.m16384Potts3, 2).hotMeanAbsM < 0.1 && at(mc.m512Potts3, 2).hotMeanAbsM > 0.45,
    'M_16384 preserves metastable paramagnetic hot branch at beta=0.122 whereas M_512 prematurely orders',
  )
  logGate(
    'EQNA-4',
    '4-Cycle Kikuchi CVM and Thermalized Hybrid Monte Carlo on M_16384 vs M_512',
    `CVM: Ising=${cvm.isingBetaCvm.toFixed(6)}, Potts3 spinodal=${cvm.potts3BetaCvm.toFixed(6)} (shift=${cvm.potts3SpinodalShift.toExponential(2)}); M_16384 Ising peak chi=${mc.m16384IsingPeakChi.toFixed(2)} vs M_512 ${mc.m512IsingPeakChi.toFixed(2)}; Potts3(0.145) chi=${p145.susceptibility.toFixed(2)}, hotCold=${p145.hotColdSigma.toFixed(2)} sigma`,
    t4,
  )

  // ===============================================================================================
  // GATE 5: RUST CRATE HYGIENE & < 1e-9 BIT-FOR-BIT TS-VS-RUST PARITY
  // ===============================================================================================
  const t5 = performance.now()
  assert(existsSync(RUST_CARGO) && existsSync(RUST_MAIN), 'Rust crate files exist')
  assert(existsSync(RUST_FULL_JSON) && existsSync(RUST_SMOKE_JSON), 'Rust full and smoke JSON outputs exist')
  const rustMainSrc = readFileSync(RUST_MAIN, 'utf8')
  const rustCargoSrc = readFileSync(RUST_CARGO, 'utf8')
  assert(rustMainSrc.includes('#![forbid(unsafe_code)]'), 'Rust forbids unsafe_code')
  assert(rustMainSrc.includes('#![deny(warnings)]'), 'Rust denies warnings')
  const depSection = rustCargoSrc.split('[dependencies]')[1]?.split(/^\[/m)[0] ?? ''
  const depLines = depSection
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('#'))
  assert(depLines.length === 0, `Rust crate has zero external dependencies (found ${depLines.join(', ')})`)

  const activeJsonPath = ALLOW_SMOKE ? RUST_SMOKE_JSON : RUST_FULL_JSON
  const rsRes = JSON.parse(readFileSync(activeJsonPath, 'utf8')) as RustJson
  assert(rsRes.mode === activeMode, `Rust JSON mode matches active mode (${activeMode})`)

  const TOL = 1e-9
  assertClose(exp.asymptoticDeltaCl, rsRes.expanderTower.asymptoticDeltaCl, TOL, 'parity asymptoticDeltaCl')
  assertClose(exp.asymptoticRate4DFloor, rsRes.expanderTower.asymptoticRate4DFloor, TOL, 'parity asymptoticRate4DFloor')
  assertClose(exp.asymptoticDist4DCoeff, rsRes.expanderTower.asymptoticDist4DCoeff, TOL, 'parity asymptoticDist4DCoeff')
  assertClose(exp.logDistVsLogNSlope, rsRes.expanderTower.logDistVsLogNSlope, TOL, 'parity logDistVsLogNSlope')
  assert(exp.maxCertifiedDCl === rsRes.expanderTower.maxCertifiedDCl, 'parity maxCertifiedDCl')
  assert(
    exp.maxCertifiedDClRamanujanUnconditional === rsRes.expanderTower.maxCertifiedDClRamanujanUnconditional,
    'parity maxCertifiedDClRamanujanUnconditional',
  )
  for (let i = 0; i < exp.rungs.length; i++) {
    const tr = at(exp.rungs, i)
    const rr = at(rsRes.expanderTower.rungs, i)
    assert(
      tr.name === rr.name &&
        tr.dClLowerBound === rr.dClLowerBound &&
        tr.dClRamanujanUnconditional === rr.dClRamanujanUnconditional &&
        tr.kClLower === rr.kClLower,
      `parity rung ${tr.name}`,
    )
    assertClose(tr.lambda2Computed, rr.lambda2Computed, TOL, `parity ${tr.name}.lambda2`)
    assertClose(tr.lambda2Residual, rr.lambda2Residual, TOL, `parity ${tr.name}.lambda2Residual`)
    assertClose(tr.lambda2Upper, rr.lambda2Upper, TOL, `parity ${tr.name}.lambda2Upper`)
    assertClose(tr.sipserSpielmanDeltaCl, rr.sipserSpielmanDeltaCl, TOL, `parity ${tr.name}.deltaCl`)
    assertClose(tr.rate4DLower, rr.rate4DLower, TOL, `parity ${tr.name}.rate4D`)
    assertClose(tr.distOverSqrtN4D, rr.distOverSqrtN4D, TOL, `parity ${tr.name}.distOverSqrtN`)
  }
  for (let i = 0; i < ss.rungs.length; i++) {
    assertSingleShotParity(at(ss.rungs, i), at(rsRes.singleShot4D.rungs, i), TOL, `parity ss[${i}]`)
  }
  assertSingleShotParity(ss.noMetaControl, rsRes.singleShot4D.noMetaControl, TOL, 'parity noMetaControl')
  assertClose(ss.metaSuppressionRatioP010, rsRes.singleShot4D.metaSuppressionRatioP010, TOL, 'parity metaRatio')

  assert(
    g.order === rsRes.nonAbelianQuotients.g16384.order &&
      g.commutatorOrder === rsRes.nonAbelianQuotients.g16384.commutatorOrder &&
      g.undirected4CyclesPerVertex === rsRes.nonAbelianQuotients.g16384.undirected4CyclesPerVertex &&
      g.uniqueDist2Neighbors === rsRes.nonAbelianQuotients.g16384.uniqueDist2Neighbors,
    'parity G_16384 counts',
  )
  assertClose(g.maxNontrivEigAbs, rsRes.nonAbelianQuotients.g16384.maxNontrivEigAbs, TOL, 'parity G_16384 eig')
  assertClose(cvm.isingBetaCvm, rsRes.kikuchiCvm3434.isingBetaCvm, TOL, 'parity isingBetaCvm')
  assertClose(cvm.potts3BetaCvm, rsRes.kikuchiCvm3434.potts3BetaCvm, TOL, 'parity potts3BetaCvm')
  assertClose(cvm.potts3BetaU, rsRes.kikuchiCvm3434.potts3BetaU, TOL, 'parity potts3BetaU')
  assertClose(
    cvm.potts3BetaBetheSpinodal,
    rsRes.kikuchiCvm3434.potts3BetaBetheSpinodal,
    TOL,
    'parity potts3BetaBetheSpinodal',
  )
  assertClose(
    cvm.potts3SpinodalShift,
    rsRes.kikuchiCvm3434.potts3SpinodalShift,
    TOL,
    'parity potts3SpinodalShift',
  )
  assertMcParity(mc.m16384Ising, rsRes.monteCarlo.m16384Ising, TOL, 'parity m16384Ising')
  assertMcParity(mc.m512Ising, rsRes.monteCarlo.m512Ising, TOL, 'parity m512Ising')
  assertMcParity(mc.m16384Potts3, rsRes.monteCarlo.m16384Potts3, TOL, 'parity m16384Potts3')
  assertMcParity(mc.m512Potts3, rsRes.monteCarlo.m512Potts3, TOL, 'parity m512Potts3')
  assertClose(mc.isingBinderShiftAt0445, rsRes.monteCarlo.isingBinderShiftAt0445, TOL, 'parity isingBinderShift')
  assertClose(mc.potts3BinderShiftAt122, rsRes.monteCarlo.potts3BinderShiftAt122, TOL, 'parity potts3BinderShift')

  logGate(
    'EQNA-5',
    'Rust Zero-Dep Hygiene and < 1e-9 Bit-for-Bit TS-vs-Rust Parity',
    `forbid(unsafe_code), deny(warnings), 0 external deps, all Part 1 & Part 2 metrics match ${activeMode} Rust JSON within < 1e-9`,
    t5,
  )

  // ===============================================================================================
  // GATE 6: LEAN 4.35.0 STATIC HYGIENE, VERBATIM DOSSIER SYNC & OPEN-SOURCE LEAK SCAN
  // ===============================================================================================
  const t6 = performance.now()
  assert(existsSync(LEAN_PATH), 'Lean proof file exists')
  const leanRaw = readFileSync(LEAN_PATH, 'utf8')
  const leanLines = leanRaw.split(/\r?\n/)
  assert(leanLines[0]?.trim() === 'module', 'Lean line 1 is `module`')
  const top58 = leanLines.slice(0, 58).join('\n')
  assert(top58.includes('Scope:') && top58.includes('Does not prove:') && top58.includes('-/'), 'Lean header docstring closes before line 58')
  assert(leanRaw.includes('set_option autoImplicit false'), 'Lean sets autoImplicit false')
  assert(
    leanRaw.includes('namespace Vibe') && leanRaw.includes('namespace ExpanderQLDPCAndNonAbelian3434Quotients'),
    'Lean uses nested Vibe.ExpanderQLDPCAndNonAbelian3434Quotients namespace',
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
    'thm_eqna_sipser_spielman_linear_distance_and_mds_gf27',
    'thm_eqna_expander_4d_homological_product_asymptotic_scaling',
    'thm_eqna_nonabelian_g16384_group_and_racg_homomorphism',
    'thm_eqna_g16384_exact_radius2_96_cycles_and_456_dist2',
    'thm_eqna_lorentz_mod5_congruence_radius2_witness',
  ]
  assert(
    publicTheorems.length === 5 && expectedTheorems.every((t) => publicTheorems.includes(t)),
    `Lean declares exact 5 thm_eqna_* headlines (got ${publicTheorems.join(', ')})`,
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

  const fullRust = JSON.parse(readFileSync(RUST_FULL_JSON, 'utf8')) as RustJson
  assert(noteTxt.includes(fullRust.expanderTower.asymptoticDeltaCl.toFixed(12)), 'Dossier syncs asymptoticDeltaCl')
  assert(noteTxt.includes(String(fullRust.expanderTower.maxCertifiedDCl)), 'Dossier syncs maxCertifiedDCl')
  assert(
    noteTxt.includes(String(fullRust.expanderTower.maxCertifiedDClRamanujanUnconditional)),
    'Dossier syncs maxCertifiedDClRamanujanUnconditional',
  )
  assert(noteTxt.includes(fullRust.singleShot4D.metaSuppressionRatioP010.toFixed(6)), 'Dossier syncs metaSuppressionRatioP010')
  assert(noteTxt.includes(fullRust.kikuchiCvm3434.isingBetaCvm.toFixed(12)), 'Dossier syncs isingBetaCvm')
  assert(noteTxt.includes(fullRust.kikuchiCvm3434.potts3BetaCvm.toFixed(12)), 'Dossier syncs potts3BetaCvm')
  assert(
    noteTxt.includes(fullRust.kikuchiCvm3434.potts3BetaBetheSpinodal.toFixed(6)),
    'Dossier syncs potts3BetaBetheSpinodal',
  )
  assert(noteTxt.includes(fullRust.monteCarlo.m16384IsingPeakChi.toFixed(2)), 'Dossier syncs M_16384 Ising peak chi')
  assert(
    noteTxt.includes('shortened Reed-Solomon') && !noteTxt.includes('extended Reed-Solomon'),
    'Dossier uses exact shortened Reed-Solomon terminology',
  )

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
    'EQNA-6',
    'Lean 4.35.0 Static Hygiene, Verbatim Dossier Sync, and Open-Source Leak Scan',
    `5/5 thm_eqna_* headlines, 0 forbidden Lean tokens, verbatim full-JSON sync verified, 0 private leaks across ${filesToScan.length} files`,
    t6,
  )

  // ===============================================================================================
  // GATE 7: 10/10 LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS KILLED VIA runMutantSuite
  // ===============================================================================================
  const t7 = performance.now()
  const mutants: readonly MutantCase[] = [
    {
      id: 'EQNA-M01',
      name: 'corrupting_local_rs_code_column_collapses_mds_distance_and_tower',
      description: 'Live runPart1aExpanderTower(true, true) duplicating RS evaluation point 0 creates a weight-2 GF(27) kernel vector, collapsing local delta_0 from 9 to 2 and all Sipser-Spielman bounds to 0',
      run: () => {
        const bad = runPart1aExpanderTower(true, true)
        assert(
          bad.localCodeDelta0 < 9 && bad.asymptoticDeltaCl < 0 && !bad.allRungsSurpassCeiling,
          'M01 live MDS collapse detected',
        )
        assertMutantRejected(
          () => bad.localCodeDelta0 === 9 && bad.allRungsSurpassCeiling && bad.maxCertifiedDCl > 17,
          'EQNA-M01',
        )
      },
    },
    {
      id: 'EQNA-M02',
      name: 'clustered_18reg_graph_breaks_ramanujan_and_sipser_spielman_positivity',
      description: 'Live analyze18RegGraph on a connected 2-cluster 18-regular graph (two K_19 bridged by 2 swapped edges) yields lambda_2 > 9, breaking Ramanujan and Sipser-Spielman positivity',
      run: () => {
        const badAdj: number[][] = []
        for (let u = 0; u < 19; u++) {
          const row: number[] = []
          for (let v = 0; v < 19; v++) {
            if (u !== v) row.push(v)
          }
          badAdj.push(row)
        }
        for (let u = 0; u < 19; u++) {
          const row: number[] = []
          for (let v = 0; v < 19; v++) {
            if (u !== v) row.push(19 + v)
          }
          badAdj.push(row)
        }
        // Swap edge (0,1) and (19,20) into cross edges (0,19) and (1,20)
        badAdj[0] = badAdj[0]!.map((v) => (v === 1 ? 19 : v))
        badAdj[1] = badAdj[1]!.map((v) => (v === 0 ? 20 : v))
        badAdj[19] = badAdj[19]!.map((v) => (v === 20 ? 0 : v))
        badAdj[20] = badAdj[20]!.map((v) => (v === 19 ? 1 : v))
        const spec = analyze18RegGraph(badAdj, 40)
        assert(spec.simpleAndSymmetric && spec.lambda2Residual < 1e-10 && spec.lambda2Upper > 9, 'M02 clustered graph lambda_2 > 9')
        const badDeltaCl = (9 - spec.lambda2Upper) / (6 * (18 - spec.lambda2Upper))
        assertMutantRejected(
          () => spec.lambda2Upper <= 2 * Math.sqrt(17) && badDeltaCl > 0,
          'EQNA-M02',
        )
      },
    },
    {
      id: 'EQNA-M03',
      name: 'corrupting_meta_syzygy_sign_breaks_4d_tanner_css_and_meta_closure',
      description: 'Flipping M = [I+S, 2I] to [I+S, +I] on K_5 4D Tanner homological product breaks CSS and M_Z H_Z = 0',
      run: () => {
        const bad = build4dHomprodFromCompleteTanner(5, [[1, 1, 1, 1]], true)
        assertMutantRejected(
          () => bad.cssOrthViolations === 0 && bad.metaZOrthViolations === 0 && bad.metaXOrthViolations === 0,
          'EQNA-M03',
        )
      },
    },
    {
      id: 'EQNA-M04',
      name: 'disabling_meta_checks_destroys_single_shot_measurement_suppression',
      description: 'Live runSingleShotSweep with metaDisabled=true on K_5 at p=0.010 leaves raw measurement faults completely unrepaired vs intact meta repair',
      run: () => {
        const c5 = build4dHomprodFromCompleteTanner(5, [[1, 1, 1, 1]])
        const onRun = runSingleShotSweep('m04_on', 'K_5', '[4,3,2]_3', 4, 2, c5, [0.01], 16, 1000n, false)
        const offRun = runSingleShotSweep('m04_off', 'K_5', '[4,3,2]_3', 4, 2, c5, [0.01], 16, 1000n, true)
        const resOn = at(onRun.points, 0).meanResidualMeasRate
        const resOff = at(offRun.points, 0).meanResidualMeasRate
        assert(resOff > resOn * 3.0 && resOff > 0.004, 'M04 intact vs disabled separation')
        assertMutantRejected(() => resOff <= resOn * 1.5, 'EQNA-M04')
      },
    },
    {
      id: 'EQNA-M05',
      name: 'zeroing_g16384_central_z_shifts_creates_spurious_four_cycles',
      description: 'Live buildAndVerifyG16384({ zeroZShifts: true }) keeps the non-abelian cocycle intact while zeroing central z_a shifts, creating spurious 4-cycles (>96/v) and collapsing dist-2 neighbors (<456)',
      run: () => {
        const bad = buildAndVerifyG16384({ zeroZShifts: true }).report
        assert(
          bad.isNonAbelian &&
            bad.undirected4CyclesPerVertex > 96 &&
            bad.spurious4CyclesPerVertex > 0 &&
            bad.uniqueDist2Neighbors < 456,
          'M05 zeroZShifts creates spurious 4-cycles',
        )
        assertMutantRejected(
          () => bad.exactB2Isomorphism && bad.spurious4CyclesPerVertex === 0 && bad.uniqueDist2Neighbors === 456,
          'EQNA-M05',
        )
      },
    },
    {
      id: 'EQNA-M06',
      name: 'zeroing_g16384_cocycle_collapses_nonabelian_group_to_abelian_radius1',
      description: 'Setting COLS7=0 and GEN_Z=0 in buildAndVerifyG16384 collapses |G| from 16,384 to 1,024 and explodes spurious 4-cycles',
      run: () => {
        const bad = buildAndVerifyG16384({ zeroCocycle: true, zeroZShifts: true }).report
        assert(!bad.isNonAbelian && bad.order === 1024 && bad.spurious4CyclesPerVertex > 0, 'M06 collapsed to abelian')
        assertMutantRejected(
          () => bad.isNonAbelian && bad.spurious4CyclesPerVertex === 0 && bad.uniqueDist2Neighbors === 456,
          'EQNA-M06',
        )
      },
    },
    {
      id: 'EQNA-M07',
      name: 'lorentz_mod3_congruence_breaks_exact_ridge_commutation_and_radius2',
      description: 'Reducing Lorentzian reflections mod 3 makes opposite facets commute (-3 = 0 mod 3), creating spurious 4-cycles',
      run: () => {
        const bad = verifyO5ModP(3)
        assert(bad.commutingPairsTotal > 96 && bad.spurious4Cycles > 0 && !bad.exactB2Isomorphism, 'M07 mod 3 fails')
        assertMutantRejected(() => bad.exactB2Isomorphism && bad.commutingPairsTotal === 96, 'EQNA-M07')
      },
    },
    {
      id: 'EQNA-M08',
      name: 'high_noise_and_corrupted_syndrome_breaks_4d_tanner_decoder',
      description: 'Live runSingleShotSweep at p=0.15 and live decodeHz on a corrupted heavy syndrome explode logical failures and residual syndrome weight vs clean sub-threshold runs',
      run: () => {
        const c5 = build4dHomprodFromCompleteTanner(5, [[1, 1, 1, 1]])
        const hiRun = runSingleShotSweep('m08_hi', 'K_5', '[4,3,2]_3', 4, 2, c5, [0.15], 16, 7777n, false)
        const hiFail = at(hiRun.points, 0).failRate
        const badSyn = new Uint8Array(c5.mZ)
        for (let z = 0; z < c5.mZ; z += 2) badSyn[z] = 1
        const eOut = new Uint8Array(c5.nData)
        const remWt = decodeHz(c5, badSyn, true, eOut)
        assert(hiFail > 0.5 && remWt > 0, `M08 high noise failRate=${hiFail}, remWt=${remWt}`)
        assertMutantRejected(() => hiFail < 0.15 && remWt === 0, 'EQNA-M08')
      },
    },
    {
      id: 'EQNA-M09',
      name: 'loopless_bethe_cvm_loses_four_cycle_critical_and_spinodal_shifts',
      description: 'Setting n_sq=0 in solveKikuchiCvm3434 collapses Ising beta_cvm to atanh(1/23) and Potts-3 spinodal to ln(25/22), losing both 4-cycle shifts',
      run: () => {
        const badCvm = solveKikuchiCvm3434(0)
        assertClose(badCvm.potts3SpinodalShift, 0, 1e-10, 'M09 loopless Potts-3 spinodal shift vanishes')
        assertNumericMutantRejected(badCvm.isingBetaCvm, cvm.isingBetaCvm, 1e-5, 'EQNA-M09')
      },
    },
    {
      id: 'EQNA-M10',
      name: 'high_temperature_sweep_collapses_ordered_phase_magnetization',
      description: 'Running Ising MC at beta=0.010 << beta_cvm on quotient graph collapses <|m|> < 0.15 and antipode corr < 0.05',
      run: () => {
        const { graph: gAbelian } = buildAndVerifyG16384({ zeroCocycle: true, zeroZShifts: true })
        const hot = runMcSweep(gAbelian, 2, [0.01], 2, 4, 4, 1, 1, 90000n)
        const pt = at(hot, 0)
        assertMutantRejected(() => pt.meanAbsM > 0.4 && pt.antipodeCorr > 0.2, 'EQNA-M10')
      },
    },
  ]

  const mSummary = await runMutantSuite(mutants)
  assert(mSummary.total === 10, `Expected 10 mutants, got ${mSummary.total}`)
  assert(
    mSummary.killed === 10 && mSummary.survived === 0,
    `Mutants failed: killed=${mSummary.killed}/${mSummary.total}`,
  )
  logGate(
    'EQNA-7',
    'Live Perturbed-Computation Negative-Control Mutant Suite',
    `${mSummary.killed}/${mSummary.total} live mutants killed (0 survived)`,
    t7,
  )

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(wallMs < MAX_WALL_MS, `Wall budget exceeded: ${wallMs.toFixed(1)} ms >= ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS budget exceeded: ${(rssBytes / 1048576).toFixed(1)} MB`)

  console.log(
    `\nALL 7/7 GATES PASSED (mode=${activeMode}) | checks=${checks} | mutants=${mSummary.killed}/${mSummary.total} | wall=${wallMs.toFixed(1)} ms | rss=${(rssBytes / 1048576).toFixed(1)} MB`,
  )
}

await main()

export {}
