// =================================================================================================
// FAIL-CLOSED MUTATED VERIFICATION SUITE: POLYNOMIAL-DISTANCE 4D HOMOLOGICAL-PRODUCT qLDPC,
// PEIERLS FINITE UPPER BOUNDS ON beta_f({3,4,3,4}), 4-CYCLE KIKUCHI CVM, AND COMPACT QUOTIENT MC
// =================================================================================================
//
// Strictly deterministic (zero Math.random), strict TypeScript clean (--strict
// --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters), zero cwd dependence
// (import.meta.url), fast (< 5 s, < 256 MB RSS), fail-closed, supporting full and --allow-smoke.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  build4dHomologicalProductCode,
  buildM64AndM512Graphs,
  cvmIsingParamag,
  cvmPotts3Paramag,
  peierlsTailBound,
  runGraphMcSweep,
  runPolyDistQldpcAndLoopyKmsSuite,
  runSingleShotSweep,
  verifyAndBuildCayleyGraph,
  type PolyDistQldpcLoopyKmsSuite,
} from '../../code/physics/polynomial-distance-4d-qldpc-and-loopy-3434-kms'
import {
  assertMutantRejected,
  assertNumericMutantRejected,
  runMutantSuite,
  type MutantCase,
} from '../../code/verify/mutant'

const START_MS = performance.now()
const MAX_WALL_MS = 5_000
const MAX_RSS_BYTES = 256 * 1024 * 1024
const ALLOW_SMOKE = process.argv.includes('--allow-smoke')

const THIS_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_PATH), '../..')
const TS_ENGINE_PATH = resolve(
  REPO_ROOT,
  'code/physics/polynomial-distance-4d-qldpc-and-loopy-3434-kms.ts',
)
const RUST_DIR = resolve(REPO_ROOT, 'code/compute/physics/poly-dist-qldpc-loopy-kms-rust')
const RUST_CARGO = resolve(RUST_DIR, 'Cargo.toml')
const RUST_MAIN = resolve(RUST_DIR, 'src/main.rs')
const RUST_SMOKE_JSON = resolve(RUST_DIR, 'results-smoke.json')
const RUST_FULL_JSON = resolve(RUST_DIR, 'results-full.json')
const LEAN_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/PolynomialDistance4DQLDPCAndLoopyKMS.lean')
const NOTE_PATH = resolve(REPO_ROOT, 'note/polynomial-distance-4d-qldpc-and-loopy-3434-kms.md')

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

interface RustJson extends PolyDistQldpcLoopyKmsSuite {
  readonly elapsedMs: number
}

async function main(): Promise<void> {
  const activeMode = ALLOW_SMOKE ? 'smoke' : 'full'
  const tsRes = runPolyDistQldpcAndLoopyKmsSuite(ALLOW_SMOKE)

  // ===============================================================================================
  // GATE 1: 4D HOMOLOGICAL-PRODUCT FINITE PRE-ASYMPTOTIC BENCHMARK & SINGLE-SHOT DECODING
  // ===============================================================================================
  const t1 = performance.now()
  const p1 = tsRes.polyQldpc
  assert(p1.rungs.length === 4, '4-rung GF(3) 4D homological-product tower (m=6,9,12,15)')
  assert(
    p1.baseFamilyAsymptoticCeiling === 17 && p1.isPreAsymptoticFiniteBenchmark === true,
    'Discloses d_cl <= 17 MacKay-Davey ceiling on fixed 2x3 quasi-negacyclic base family',
  )
  assert(p1.polyFitAlpha >= 0.48, `polyFitAlpha >= 0.48 (got ${p1.polyFitAlpha.toFixed(4)})`)
  assert(
    p1.congruenceLogFitAlpha < 0.08,
    `congruence O(log n) control alpha < 0.08 (got ${p1.congruenceLogFitAlpha.toFixed(4)})`,
  )
  assertClose(p1.constantRateExact, 1 / 29, 1e-12, 'exact constant rate 1/29')

  const expectedN = [116, 261, 464, 725]
  const expectedK = [4, 9, 16, 25]
  const expectedD = [3, 4, 6, 8]
  for (let i = 0; i < 4; i++) {
    const r = at(p1.rungs, i)
    assert(r.nData === at(expectedN, i), `${r.name}: n=${r.nData}`)
    assert(r.kLogical === at(expectedK, i), `${r.name}: k=${r.kLogical}`)
    assert(r.dXExact === at(expectedD, i) && r.dZExact === at(expectedD, i), `${r.name}: exact d_X=d_Z=${at(expectedD, i)}`)
    assert(r.dXExact <= p1.baseFamilyAsymptoticCeiling, `${r.name}: pre-asymptotic d <= 17 ceiling`)
    assert(r.witnessZWeight === r.dZExact && r.witnessXWeight === r.dXExact, `${r.name}: exact witness weights`)
    assertClose(r.rate, 1 / 29, 1e-12, `${r.name}: constant rate 1/29`)
    assert(r.maxRwHz <= 17 && r.maxRwHx <= 17 && r.maxRwMz <= 12 && r.maxRwMx <= 12, `${r.name}: O(1) weights`)
    assert(r.cssOrthViolations === 0, `${r.name}: 0 CSS violations`)
    assert(r.metaZOrthViolations === 0, `${r.name}: 0 M_Z H_Z violations`)
    assert(r.metaXOrthViolations === 0, `${r.name}: 0 M_X H_X violations`)
    assert(r.logicalZOrthViolations === 0, `${r.name}: 0 H_X L_Z^T violations`)
    assert(r.logicalXOrthViolations === 0, `${r.name}: 0 H_Z L_X^T violations`)
    assert(r.symplecticViolations === 0, `${r.name}: 0 L_Z L_X^T - I_k violations`)
    for (const pt of r.points) {
      assert(
        pt.wilsonLow >= 0 && pt.wilsonLow <= pt.failRate && pt.failRate <= pt.wilsonHigh && pt.wilsonHigh <= 1,
        `${r.name} p=${pt.pNoise}: Wilson 95% CI containment`,
      )
      assert(
        pt.meanResidualMeasRate <= pt.meanRawMeasRate + 1e-12,
        `${r.name} p=${pt.pNoise}: Stage 1 meta-repair never amplifies residual measurement faults above raw`,
      )
    }
  }

  const rSmall = at(p1.rungs, 0)
  const rMid = at(p1.rungs, 2)
  const rLarge = at(p1.rungs, 3)
  assert(
    at(rMid.points, 2).meanResidualMeasRate < 0.2 * at(p1.noMetaControl.points, 2).meanResidualMeasRate,
    'm=12 meta-checks suppress residual measurement faults by >5x at p=0.01',
  )
  assert(
    at(rMid.points, 4).failRate <= at(p1.noMetaControl.points, 4).failRate + 1e-12 &&
      at(rMid.points, 5).failRate <= at(p1.noMetaControl.points, 5).failRate + 1e-12,
    'm=12 meta-repair never amplifies logical failures above no-meta baseline at p=0.04 and p=0.07',
  )
  assert(
    p1.subThresholdZeroFailureCeiling >= 0.005,
    `all-rung 0/N sub-threshold ceiling >= 0.005 (got ${p1.subThresholdZeroFailureCeiling})`,
  )
  if (p1.genuineCrossingObserved) {
    assert(
      p1.crossingLowP > 0 && p1.crossingHighP > p1.crossingLowP,
      'genuine crossing bracket is strictly positive and ordered',
    )
  } else {
    assert(
      p1.crossingLowP === 0 && p1.crossingHighP === 0,
      'when no genuine crossing with failures(small) > 0 is observed, crossingLowP/HighP stay 0 (never triggered on 0 <= 0)',
    )
  }
  assert(
    at(rSmall.points, 5).wilsonHigh < at(rLarge.points, 5).wilsonLow,
    'm=6 and m=15 have strictly disjoint Wilson 95% CIs above threshold at p=0.07',
  )
  logGate(
    'PDQK-1',
    'Pre-Asymptotic 4D Homological-Product qLDPC Benchmark and Single-Shot Meta-Repair',
    `n=[116,261,464,725], d=[3,4,6,8] (ceiling=${p1.baseFamilyAsymptoticCeiling}), k/n=1/29, alpha=${p1.polyFitAlpha.toFixed(4)} vs cong ${p1.congruenceLogFitAlpha.toFixed(4)}, zeroFailCeil=${p1.subThresholdZeroFailureCeiling}, genuineCrossing=${p1.genuineCrossingObserved}`,
    t1,
  )

  // ===============================================================================================
  // GATE 2: RIGOROUS PEIERLS FINITE UPPER BOUND ON beta_f({3,4,3,4}) & 4-CYCLE KIKUCHI CVM
  // ===============================================================================================
  const t2 = performance.now()
  const p2 = tsRes.loopyKmsBounds
  assert(p2.deltaWall === 24 && p2.dualBranching === 23, 'exact 24-cell dual wall degree 24')
  assert(p2.muDfs === 96 && Math.abs(p2.muFc - 63.87480284733071) < 1e-6, 'DFS=96 and Fuss-Catalan=63.8748')
  assert(
    p2.isingPeierls.betaUTree > 0 &&
      p2.isingPeierls.betaUTree < p2.isingPeierls.betaSgTree &&
      p2.isingPeierls.betaSgTree < p2.isingPeierls.betaDualUnique &&
      p2.isingPeierls.betaDualUnique < p2.isingPeierls.betaPeierlsFc &&
      p2.isingPeierls.betaPeierlsFc < p2.isingPeierls.betaPeierlsDfs &&
      Number.isFinite(p2.isingPeierls.betaPeierlsDfs),
    'Ising strict finite ordering 0 < beta_u < beta_SG < beta_dual < beta_Peierls_FC < beta_Peierls_DFS < +inf',
  )
  assert(
    p2.potts3Peierls.betaUTree > 0 &&
      p2.potts3Peierls.betaUTree < p2.potts3Peierls.betaLinTree &&
      p2.potts3Peierls.betaLinTree < p2.potts3Peierls.betaSgTree &&
      p2.potts3Peierls.betaSgTree < p2.potts3Peierls.betaDualUnique &&
      p2.potts3Peierls.betaDualUnique < p2.potts3Peierls.betaPeierlsFc &&
      p2.potts3Peierls.betaPeierlsFc < p2.potts3Peierls.betaPeierlsDfs &&
      Number.isFinite(p2.potts3Peierls.betaPeierlsDfs),
    'Potts3 strict finite ordering 0 < beta_u < beta_lin < beta_SG < beta_dual < beta_Peierls < +inf',
  )
  assertClose(p2.isingPeierls.betaPeierlsDfs, 0.5 * Math.log(255), 1e-12, 'Ising beta_Peierls_DFS = (1/2) ln 255')
  assertClose(p2.potts3Peierls.betaPeierlsDfs, Math.log(382), 1e-12, 'Potts3 beta_Peierls_DFS = ln 382')
  assert(p2.isingPeierls.peierlsTailSumAtDfs < 0.125 && p2.isingPeierls.thetaPercLowerAtDfs > 0.875, 'Peierls tail sum < 1/8')
  assert(p2.cvmMobiusSq === 24 && p2.cvmMobiusEdge === -84 && p2.cvmMobiusVert === 73, 'exact CVM Mobius (24,-84,73)')
  assert(
    p2.z2IsingCvmBetaC > p2.z2IsingBetheBetaC && p2.z2IsingCvmBetaC < p2.z2IsingExactBetaC,
    'Z^2 Ising CVM sits strictly between Bethe and exact Onsager',
  )
  assert(
    p2.z2Potts3CvmBetaLin > p2.z2Potts3BetheBetaLin && p2.z2Potts3CvmBetaLin < p2.z2Potts3ExactBetaC,
    'Z^2 Potts3 CVM sits strictly between Bethe and exact Baxter',
  )
  assert(
    p2.honeycombIsingCvmBetaC > p2.honeycombIsingBetheBetaU,
    '{3,4,3,4} Ising 4-cycle CVM shifts upward from loopless b=23 Bethe',
  )
  assert(p2.cvmCurve.length === 5, '5-point paramagnetic CVM curve')
  for (const pt of p2.cvmCurve) {
    assert(pt.isingC1Cvm > pt.isingC1Bethe && pt.isingC2Cvm > 0, `beta=${pt.beta}: 4-cycle CVM boosts c1 and c2`)
  }
  logGate(
    'PDQK-2',
    'Rigorous Peierls Cutset Finite Upper Bound and 4-Cycle Kikuchi CVM',
    `Ising beta_Peierls=${p2.isingPeierls.betaPeierlsDfs.toFixed(6)}, Potts3 beta_Peierls=${p2.potts3Peierls.betaPeierlsDfs.toFixed(6)}, tail=${p2.isingPeierls.peierlsTailSumAtDfs.toFixed(5)}<0.125, CVM Ising=${p2.honeycombIsingCvmBetaC.toFixed(6)}`,
    t2,
  )

  // ===============================================================================================
  // GATE 3: ABELIAN Z_2^d QUOTIENT EXPANDERS (M_64, M_512) VS FLAT D_4 MONTE CARLO
  // ===============================================================================================
  const t3 = performance.now()
  const p3 = tsRes.compactQuotientMc
  assert(p3.betaFExactAnalyticPinchOpen === true, 'Tier C exact analytic pinch candidly marked open')
  assert(
    p3.nonAbelianRadius2QuotientOpen === true,
    'Tier C non-abelian injectivity-radius >= 2 finite {3,4,3,4} quotient candidly marked open',
  )
  assert(p3.isingSweeps.length === 3 && p3.potts3Sweeps.length === 3, '3 graphs x 2 spin models')
  const iM64 = at(p3.isingSweeps, 0)
  const iM512 = at(p3.isingSweeps, 1)
  const iD4 = at(p3.isingSweeps, 2)
  assert(
    iM64.nSites === 64 &&
      iM64.triangles === 0 &&
      iM64.totalRidgeFourCycles === 1536 &&
      iM64.totalFourCyclesPerSite === 4812 &&
      iM64.uniqueDist2Neighbors === 31 &&
      iM64.injectivityRadius3434 === 1 &&
      iM512.nSites === 512 &&
      iM512.triangles === 0 &&
      iM512.totalRidgeFourCycles === 12288 &&
      iM512.totalFourCyclesPerSite === 684 &&
      iM512.uniqueDist2Neighbors === 187 &&
      iM512.injectivityRadius3434 === 1 &&
      iM512.isCoverOfM64,
    'M_64 and M_512 exact triangle-free 8-fold abelian Z_2^d quotient expander geometry (injectivity radius 1, 4812/684 total 4-cycles, 31/187 dist-2 neighbors)',
  )
  assert(
    iD4.nSites === 256 &&
      iD4.triangles === 96 &&
      iD4.maxNontrivEig === 12 &&
      Math.abs(iD4.spectralGap - 0.5) < 1e-12 &&
      iD4.injectivityRadius3434 === 0,
    'flat D_4 control has 256 sites, 96 triangles, dynamic 4D DFT maxNontrivEig=12, spectralGap=0.5000',
  )
  assert(
    p3.isingBinderCrossingLowBeta >= 0.025 && p3.isingBinderCrossingHighBeta <= 0.065,
    `Ising Binder crossing [${p3.isingBinderCrossingLowBeta}, ${p3.isingBinderCrossingHighBeta}]`,
  )
  if (!ALLOW_SMOKE) {
    assert(
      p3.isingBinderCrossing.statisticallyResolved &&
        p3.isingBinderCrossing.zAtResolvedLow < -2 &&
        p3.isingBinderCrossing.zAtResolvedHigh > 2,
      `Ising Binder crossing > 2 sigma on both sides in full mode (z=[${p3.isingBinderCrossing.zAtResolvedLow.toFixed(2)}, ${p3.isingBinderCrossing.zAtResolvedHigh.toFixed(2)}])`,
    )
  }
  assert(
    p3.potts3BinderCrossingLowBeta >= 0.070 && p3.potts3BinderCrossingHighBeta <= 0.155,
    `Potts3 Binder crossing [${p3.potts3BinderCrossingLowBeta}, ${p3.potts3BinderCrossingHighBeta}]`,
  )
  assert(
    p3.m512IsingPeierlsSatM > 0.999 && p3.m512IsingPeierlsSatCorr > 0.999,
    'M_512 Ising saturates > 0.999 at beta=2.80 > beta_Peierls',
  )
  assert(
    at(iM512.points, 5).antipodeCorr > 0.95 && at(iM512.points, 5).bethe23FreeCorrAtD < 1e-3,
    'At beta=0.120, compact M_512 antipode correlation > 0.95 while Bethe free decay < 1e-3',
  )
  for (const sw of [...p3.isingSweeps, ...p3.potts3Sweeps]) {
    for (const pt of sw.points) {
      assert(pt.meanTauInt >= 0.5 && pt.errAbsM >= 0 && pt.errAntipodeCorr >= 0, `${sw.graphName} valid MS stats`)
    }
  }
  logGate(
    'PDQK-3',
    'Abelian Z_2^d Quotient Expanders M_64 and M_512 Versus Flat D_4 Monte Carlo',
    `Ising resolved=${p3.isingBinderCrossing.statisticallyResolved} [${p3.isingBinderCrossingLowBeta}, ${p3.isingBinderCrossingHighBeta}] (z=${p3.isingBinderCrossing.zAtResolvedLow.toFixed(2)}..+${p3.isingBinderCrossing.zAtResolvedHigh.toFixed(2)}), Potts3 resolved=${p3.potts3BinderCrossing.statisticallyResolved} [${p3.potts3BinderCrossingLowBeta}, ${p3.potts3BinderCrossingHighBeta}] (z=${p3.potts3BinderCrossing.zAtResolvedLow.toFixed(2)}..+${p3.potts3BinderCrossing.zAtResolvedHigh.toFixed(2)}), D4 gap=${iD4.spectralGap.toFixed(4)}`,
    t3,
  )

  // ===============================================================================================
  // GATE 4: ZERO-DEPENDENCY RUST HYGIENE & < 1e-9 TS <-> RUST CROSS-PARITY
  // ===============================================================================================
  const t4 = performance.now()
  assert(existsSync(RUST_CARGO) && existsSync(RUST_MAIN), 'Rust crate files present')
  const cargoTxt = readFileSync(RUST_CARGO, 'utf8')
  const rustMainTxt = readFileSync(RUST_MAIN, 'utf8')
  const depsSection = cargoTxt.split('[dependencies]')[1]?.split('[')[0]?.trim() ?? ''
  assert(depsSection === '', `Rust Cargo.toml zero external deps (got: ${depsSection})`)
  assert(!/\[dev-dependencies\]/.test(cargoTxt), 'Rust Cargo.toml zero dev-dependencies')
  assert(/#!\[forbid\(unsafe_code\)\]/.test(rustMainTxt), 'Rust forbids unsafe_code')
  assert(/#!\[deny\(warnings\)\]/.test(rustMainTxt), 'Rust denies warnings')
  assert(!/\bHashMap\b|\bHashSet\b/.test(rustMainTxt), 'Rust uses BTreeMap only')

  const rustJsonPath = ALLOW_SMOKE ? RUST_SMOKE_JSON : RUST_FULL_JSON
  assert(existsSync(rustJsonPath), `Rust JSON exists: ${rustJsonPath}`)
  const rustRes = JSON.parse(readFileSync(rustJsonPath, 'utf8')) as RustJson
  assert(rustRes.mode === activeMode, `Rust JSON mode (${rustRes.mode}) matches ${activeMode}`)

  const TOL = 1e-9
  assert(
    p1.baseFamilyAsymptoticCeiling === rustRes.polyQldpc.baseFamilyAsymptoticCeiling &&
      p1.isPreAsymptoticFiniteBenchmark === rustRes.polyQldpc.isPreAsymptoticFiniteBenchmark &&
      p1.genuineCrossingObserved === rustRes.polyQldpc.genuineCrossingObserved,
    'Part 1 scope and crossing flags parity',
  )
  assertClose(
    p1.subThresholdZeroFailureCeiling,
    rustRes.polyQldpc.subThresholdZeroFailureCeiling,
    TOL,
    'subThresholdZeroFailureCeiling parity',
  )
  assertClose(p1.polyFitAlpha, rustRes.polyQldpc.polyFitAlpha, TOL, 'polyFitAlpha parity')
  assertClose(p1.congruenceLogFitAlpha, rustRes.polyQldpc.congruenceLogFitAlpha, TOL, 'congruenceLogFitAlpha parity')
  for (let i = 0; i < p1.rungs.length; i++) {
    const a = at(p1.rungs, i)
    const b = at(rustRes.polyQldpc.rungs, i)
    assert(a.name === b.name && a.nData === b.nData && a.dXExact === b.dXExact, `rung ${i} exact header`)
    for (let j = 0; j < a.points.length; j++) {
      const pa = at(a.points, j)
      const pb = at(b.points, j)
      assert(pa.failures === pb.failures, `${a.name} p=${pa.pNoise}: exact trial failures (${pa.failures} vs ${pb.failures})`)
      assertClose(pa.failRate, pb.failRate, TOL, `${a.name} p=${pa.pNoise} failRate`)
      assertClose(pa.meanResidualMeasRate, pb.meanResidualMeasRate, TOL, `${a.name} p=${pa.pNoise} resMeas`)
    }
  }
  for (let j = 0; j < p1.noMetaControl.points.length; j++) {
    const pa = at(p1.noMetaControl.points, j)
    const pb = at(rustRes.polyQldpc.noMetaControl.points, j)
    assert(pa.failures === pb.failures, `noMeta p=${pa.pNoise} exact trial failures`)
    assertClose(pa.meanResidualMeasRate, pb.meanResidualMeasRate, TOL, `noMeta p=${pa.pNoise} resMeas`)
  }

  assertClose(p2.isingPeierls.betaPeierlsDfs, rustRes.loopyKmsBounds.isingPeierls.betaPeierlsDfs, TOL, 'Ising Peierls parity')
  assertClose(p2.potts3Peierls.betaPeierlsDfs, rustRes.loopyKmsBounds.potts3Peierls.betaPeierlsDfs, TOL, 'Potts3 Peierls parity')
  assertClose(p2.z2IsingCvmBetaC, rustRes.loopyKmsBounds.z2IsingCvmBetaC, TOL, 'Z^2 Ising CVM parity')
  assertClose(p2.honeycombIsingCvmBetaC, rustRes.loopyKmsBounds.honeycombIsingCvmBetaC, TOL, '3434 Ising CVM parity')
  assertClose(p2.honeycombPotts3CvmBetaLin, rustRes.loopyKmsBounds.honeycombPotts3CvmBetaLin, TOL, '3434 Potts3 CVM parity')
  for (let i = 0; i < p2.cvmCurve.length; i++) {
    const a = at(p2.cvmCurve, i)
    const b = at(rustRes.loopyKmsBounds.cvmCurve, i)
    assertClose(a.isingC1Cvm, b.isingC1Cvm, TOL, `cvmCurve[${i}] isingC1Cvm`)
    assertClose(a.isingFCvm, b.isingFCvm, TOL, `cvmCurve[${i}] isingFCvm`)
    assertClose(a.potts3UCvm, b.potts3UCvm, TOL, `cvmCurve[${i}] potts3UCvm`)
  }

  for (let s = 0; s < 3; s++) {
    const ai = at(p3.isingSweeps, s)
    const bi = at(rustRes.compactQuotientMc.isingSweeps, s)
    const ap = at(p3.potts3Sweeps, s)
    const bp = at(rustRes.compactQuotientMc.potts3Sweeps, s)
    assert(
      ai.totalFourCyclesPerSite === bi.totalFourCyclesPerSite &&
        ai.uniqueDist2Neighbors === bi.uniqueDist2Neighbors &&
        ai.injectivityRadius3434 === bi.injectivityRadius3434 &&
        ai.maxNontrivEig === bi.maxNontrivEig,
      `graph[${s}] exact geometry and spectrum parity`,
    )
    assertClose(ai.spectralGap, bi.spectralGap, TOL, `graph[${s}] spectralGap parity`)
    for (let j = 0; j < ai.points.length; j++) {
      assertClose(at(ai.points, j).meanAbsM, at(bi.points, j).meanAbsM, TOL, `ising[${s}][${j}] meanAbsM`)
      assertClose(at(ai.points, j).binderU4, at(bi.points, j).binderU4, TOL, `ising[${s}][${j}] binderU4`)
      assertClose(at(ai.points, j).antipodeCorr, at(bi.points, j).antipodeCorr, TOL, `ising[${s}][${j}] antipodeCorr`)
      assertClose(at(ai.points, j).errAbsM, at(bi.points, j).errAbsM, TOL, `ising[${s}][${j}] errAbsM`)
      assertClose(at(ap.points, j).meanAbsM, at(bp.points, j).meanAbsM, TOL, `potts3[${s}][${j}] meanAbsM`)
      assertClose(at(ap.points, j).binderU4, at(bp.points, j).binderU4, TOL, `potts3[${s}][${j}] binderU4`)
      assertClose(at(ap.points, j).antipodeCorr, at(bp.points, j).antipodeCorr, TOL, `potts3[${s}][${j}] antipodeCorr`)
      assertClose(at(ap.points, j).errAbsM, at(bp.points, j).errAbsM, TOL, `potts3[${s}][${j}] errAbsM`)
    }
  }
  assertClose(
    p3.isingBinderCrossing.zAtResolvedLow,
    rustRes.compactQuotientMc.isingBinderCrossing.zAtResolvedLow,
    TOL,
    'isingBinderCrossing zLow parity',
  )
  assertClose(
    p3.isingBinderCrossing.zAtResolvedHigh,
    rustRes.compactQuotientMc.isingBinderCrossing.zAtResolvedHigh,
    TOL,
    'isingBinderCrossing zHigh parity',
  )
  assertClose(p3.m512IsingPeierlsSatM, rustRes.compactQuotientMc.m512IsingPeierlsSatM, TOL, 'satM parity')
  logGate(
    'PDQK-4',
    'Zero-Dependency Rust Hygiene and < 1e-9 TS <-> Rust Cross-Parity',
    `mode=${activeMode}, Rust elapsed=${rustRes.elapsedMs.toFixed(1)} ms, exact trial-count and < 1e-9 float parity across all 3 parts`,
    t4,
  )

  // ===============================================================================================
  // GATE 5: CONSTRUCTIVE LEAN 4.35.0 STATIC HYGIENE (5 PUBLIC HEADLINES)
  // ===============================================================================================
  const t5 = performance.now()
  assert(existsSync(LEAN_PATH), 'Lean file exists')
  const leanRaw = readFileSync(LEAN_PATH, 'utf8')
  const leanLines = leanRaw.split(/\r?\n/)
  assert(leanLines[0]?.trim() === 'module', 'Lean line 1 is `module`')
  assert(/\bset_option\s+autoImplicit\s+false\b/.test(leanRaw), 'Lean sets autoImplicit false')
  const top60 = leanLines.slice(0, 60).join('\n')
  assert(/\bScope:/.test(top60) && /\bDoes not prove:/.test(top60), 'Top 60 lines include Scope: and Does not prove:')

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
  ]
  for (const pat of forbiddenLean) {
    assert(!pat.test(leanCode), `Lean contains forbidden token: ${pat.source}`)
  }

  const publicTheorems = [...leanCode.matchAll(/^theorem\s+([A-Za-z0-9_']+)/gm)].map((m) => m[1]!)
  const expectedTheorems = [
    'thm_pdqk_4d_homological_product_exactness_and_ldpc_bounds',
    'thm_pdqk_kunneth_4d_polynomial_distance_and_constant_rate',
    'thm_pdqk_3434_peierls_cutset_finite_beta_f_upper_bound',
    'thm_pdqk_3434_kikuchi_cvm_mobius_and_entropy_exactness',
    'thm_pdqk_compact_quotient_m64_m512_local_3434_and_binder_bounds',
  ]
  assert(
    publicTheorems.length === 5 && expectedTheorems.every((t) => publicTheorems.includes(t)),
    `Lean declares exact 5 thm_pdqk_* headlines (got ${publicTheorems.join(', ')})`,
  )
  const scopeCount = (leanRaw.match(/\bScope:/g) ?? []).length
  const doesNotProveCount = (leanRaw.match(/\bDoes not prove:/g) ?? []).length
  assert(
    scopeCount >= 6 && doesNotProveCount >= 6,
    `Module header + 5 theorems include Scope: (${scopeCount}) and Does not prove: (${doesNotProveCount})`,
  )
  logGate(
    'PDQK-5',
    'Constructive Lean 4.35.0 Static Hygiene (5 Public Headlines)',
    `5/5 thm_pdqk_* headlines, ${scopeCount} Scope: / ${doesNotProveCount} Does not prove:, 0 forbidden tokens`,
    t5,
  )

  // ===============================================================================================
  // GATE 6: VERBATIM DOSSIER SYNC, STYLE AUDIT & OPEN-SOURCE PRIVATE-LEAK SCAN
  // ===============================================================================================
  const t6 = performance.now()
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

  // Verbatim numeric sync against saved results-full.json
  const fullRust = JSON.parse(readFileSync(RUST_FULL_JSON, 'utf8')) as RustJson
  assert(
    noteTxt.includes(fullRust.polyQldpc.polyFitAlpha.toFixed(4)),
    'Dossier syncs exact polyFitAlpha from results-full.json',
  )
  assert(
    noteTxt.includes(fullRust.polyQldpc.congruenceLogFitAlpha.toFixed(4)),
    'Dossier syncs exact congruenceLogFitAlpha from results-full.json',
  )
  assert(
    noteTxt.includes(fullRust.loopyKmsBounds.isingPeierls.betaPeierlsDfs.toFixed(6)),
    'Dossier syncs exact Ising beta_Peierls from results-full.json',
  )
  assert(
    noteTxt.includes(fullRust.loopyKmsBounds.potts3Peierls.betaPeierlsDfs.toFixed(6)),
    'Dossier syncs exact Potts3 beta_Peierls from results-full.json',
  )
  assert(
    noteTxt.includes(fullRust.loopyKmsBounds.honeycombIsingCvmBetaC.toFixed(6)),
    'Dossier syncs exact {3,4,3,4} Ising 4-cycle CVM critical coupling',
  )
  assert(
    noteTxt.includes(at(fullRust.compactQuotientMc.isingSweeps, 1).peakSuscValue.toFixed(2)),
    'Dossier syncs exact M_512 Ising susceptibility peak',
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
    'PDQK-6',
    'Verbatim Dossier Sync, Style Audit, and Open-Source Private-Leak Scan',
    `0 punctuation/heading/tag violations, 5/5 theorems cited, verbatim numeric sync verified, 0 private leaks across ${filesToScan.length} files`,
    t6,
  )

  // ===============================================================================================
  // GATE 7: 10/10 LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS KILLED VIA runMutantSuite
  // ===============================================================================================
  const t7 = performance.now()
  const mutants: readonly MutantCase[] = [
    {
      id: 'PDQK-M01',
      name: 'corrupting_meta_syzygy_sign_breaks_chain_nilpotency',
      description: 'Flipping M = [I+S, 2I] to [I+S, +I] breaks CSS orthogonality and M_Z H_Z = 0',
      run: () => {
        const bad = build4dHomologicalProductCode(2, [1, 0, 0, 0, 1], true)
        assertMutantRejected(
          () => bad.cssOrthViolations === 0 && bad.metaZOrthViolations === 0 && bad.metaXOrthViolations === 0,
          'PDQK-M01',
        )
      },
    },
    {
      id: 'PDQK-M02',
      name: 'congruence_cover_logarithmic_control_fails_polynomial_exponent',
      description: 'O(5, F_p) congruence-cover logarithmic scaling has alpha ~ 0.046 << 0.48',
      run: () => {
        assertMutantRejected(() => p1.congruenceLogFitAlpha >= 0.48, 'PDQK-M02')
      },
    },
    {
      id: 'PDQK-M03',
      name: 'disabling_meta_checks_destroys_measurement_suppression',
      description: 'Toggling disableMeta=true on homprod4d_m12 collapses p=0.01 residual meas from 5e-4 back to 6.59e-3',
      run: () => {
        const c12 = build4dHomologicalProductCode(4, [1, 0, 0, 0, 1])
        const intact = runSingleShotSweep(c12, [0.01], 40, 1400n, false)
        const broken = runSingleShotSweep(c12, [0.01], 40, 1400n, true)
        assert(
          at(intact.points, 0).meanResidualMeasRate < 0.0015 &&
            at(broken.points, 0).meanResidualMeasRate > 0.0045,
          'M03 intact vs broken separation',
        )
        assertMutantRejected(() => at(broken.points, 0).meanResidualMeasRate < 0.002, 'PDQK-M03')
      },
    },
    {
      id: 'PDQK-M04',
      name: 'above_threshold_noise_breaks_low_error_decoding',
      description: 'Driving homprod4d_m15 to p=0.07 pushes logical failure rate > 50%',
      run: () => {
        const c15 = build4dHomologicalProductCode(5, [1, 0, 1, 3, 4])
        const hi = runSingleShotSweep(c15, [0.07], 40, 1600n, false)
        assertMutantRejected(() => at(hi.points, 0).failRate < 0.25, 'PDQK-M04')
      },
    },
    {
      id: 'PDQK-M05',
      name: 'sub_peierls_ratio_breaks_cutset_convergence',
      description: 'Pushing r = mu_DFS*(1-p_eff) = 0.99 explodes the Peierls cutset tail sum >> 1',
      run: () => {
        const badTail = peierlsTailBound(0.99)
        assertMutantRejected(() => badTail < 1.0, 'PDQK-M05')
      },
    },
    {
      id: 'PDQK-M06',
      name: 'loopless_bethe_tree_cvm_loses_four_cycle_boost',
      description: 'Setting nSq=0 in cvmIsingParamag collapses beta_c back to loopless Bethe 0.043506 (missing CVM shift)',
      run: () => {
        const [, , , , schurBethe] = cvmIsingParamag(0.04352, 24, 0)
        const [, , , , schurCvm] = cvmIsingParamag(0.04352, 24, 24)
        assert(schurBethe < 0 && schurCvm > 0, 'M06 at beta=0.04352 Bethe is unstable while 4-cycle CVM is still stable')
        assertMutantRejected(() => schurBethe > 0, 'PDQK-M06')
      },
    },
    {
      id: 'PDQK-M07',
      name: 'potts3_cvm_supercritical_beta_breaks_paramagnetic_stability',
      description: 'Evaluating 4-cycle Potts3 CVM at beta=0.135 > beta_lin drives Hessian Schur complement negative',
      run: () => {
        const [, , schur] = cvmPotts3Paramag(0.135, 24, 24)
        assertMutantRejected(() => schur > 0, 'PDQK-M07')
      },
    },
    {
      id: 'PDQK-M08',
      name: 'even_parity_color_breaks_m512_bipartiteness_and_covering_map',
      description: 'Flipping bit 0 of color 0 on M_512 destroys both zero-triangle bipartiteness and M_64 covering map',
      run: () => {
        const badColors: number[] = []
        const ext = [5, 1, 0, 1, 4, 6, 5, 6, 0, 3, 7, 4, 7, 7, 4, 2, 1, 7, 7, 4, 1, 6, 7, 6]
        for (let a = 0; a < 24; a++) {
          badColors.push((2 * a + 1) | (ext[a]! << 6))
        }
        // Make color 2 = color 0 ^ color 1 (even parity -> creates triangle and breaks covering map)
        badColors[2] = badColors[0]! ^ badColors[1]!
        const badGraph = verifyAndBuildCayleyGraph('bad_m512', 9, badColors)
        assertMutantRejected(() => badGraph.triangles === 0 && badGraph.isCoverOfM64, 'PDQK-M08')
      },
    },
    {
      id: 'PDQK-M09',
      name: 'high_temperature_m512_collapses_magnetization_and_antipode_corr',
      description: 'Running M_512 Ising at beta=0.015 << beta_u collapses <|m|> < 0.15 and antipode corr < 0.05',
      run: () => {
        const { m512 } = buildM64AndM512Graphs()
        const hot = runGraphMcSweep(m512, 2, [0.015], 2, 20, 40, 80000n)
        const pt = at(hot.points, 0)
        assertMutantRejected(() => pt.meanAbsM > 0.5 && pt.antipodeCorr > 0.3, 'PDQK-M09')
      },
    },
    {
      id: 'PDQK-M10',
      name: 'bethe_free_correlation_fails_to_match_compact_quotient_ordering',
      description: 'At beta=0.120, loopless b=23 Bethe free correlation theta^4 = 2.03e-4 differs from compact M_512 C_anti = 0.987',
      run: () => {
        const pt = at(iM512.points, 5)
        assertNumericMutantRejected(pt.bethe23FreeCorrAtD, pt.antipodeCorr, 0.5, 'PDQK-M10')
      },
    },
  ]

  const mSummary = await runMutantSuite(mutants)
  assert(mSummary.total === 10, `Expected 10 mutants, got ${mSummary.total}`)
  assert(
    mSummary.killed === 10 && mSummary.survived === 0,
    `Mutants failed: killed=${mSummary.killed}/${mSummary.total} (${mSummary.results
      .filter((r) => !r.killed)
      .map((r) => `${r.id}: ${r.reason}`)
      .join(', ')})`,
  )
  logGate(
    'PDQK-7',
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
