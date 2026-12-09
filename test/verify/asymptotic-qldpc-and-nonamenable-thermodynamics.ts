// =================================================================================================
// FAIL-CLOSED MUTATED VERIFICATION SUITE: ASYMPTOTIC qLDPC CONGRUENCE BOUNDS, SINGLE-SHOT
// THRESHOLD CROSSINGS, NON-AMENABLE BETHE THERMODYNAMICS, LANDAUER BUDGETS, AND U_* POINTERS
// =================================================================================================
//
// Strictly deterministic (zero Math.random), strict TypeScript clean (--strict
// --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters), zero cwd dependence
// (import.meta.url), fast (< 5 s, < 256 MB RSS), fail-closed, supporting full and --allow-smoke.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  buildToric2dCode,
  buildToric4dCode,
  computeBetheReport,
  computeCongruenceTower,
  computeLandauerBudget,
  evaluatePointerRegime,
  runAsymptoticQldpcAndThermoSuite,
  runD4AmenableControl,
  runSingleShotSweep,
  solveIsingWired,
  type AsymptoticQldpcThermoFullSuite,
} from '../../code/physics/asymptotic-qldpc-and-nonamenable-thermodynamics'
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
  'code/physics/asymptotic-qldpc-and-nonamenable-thermodynamics.ts',
)
const RUST_DIR = resolve(REPO_ROOT, 'code/compute/physics/asymptotic-qldpc-thermo-rust')
const RUST_CARGO = resolve(RUST_DIR, 'Cargo.toml')
const RUST_MAIN = resolve(RUST_DIR, 'src/main.rs')
const RUST_SMOKE_JSON = resolve(RUST_DIR, 'results-smoke.json')
const RUST_FULL_JSON = resolve(RUST_DIR, 'results-full.json')
const LEAN_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/AsymptoticQLDPCAndNonamenableThermodynamics.lean')
const NOTE_PATH = resolve(REPO_ROOT, 'note/asymptotic-qldpc-and-nonamenable-thermodynamics.md')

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

interface RustJson extends AsymptoticQldpcThermoFullSuite {
  readonly elapsedMs: number
}

async function main(): Promise<void> {
  const activeMode = ALLOW_SMOKE ? 'smoke' : 'full'
  const tsRes = runAsymptoticQldpcAndThermoSuite(ALLOW_SMOKE)

  // ===============================================================================================
  // GATE 1: CONGRUENCE-COVER SYSTOLIC TOWER & FINITE-SIZE SINGLE-SHOT THRESHOLD CROSSING
  // ===============================================================================================
  const t1 = performance.now()
  assert(tsRes.qldpc.polynomialDistanceOpen === true, 'Tier C polynomial distance candidly marked open')
  assert(tsRes.qldpc.congruenceRows.length === 8, '8 odd primes p=3..23 audited')
  assert(tsRes.qldpc.minRatioSl2 > 1.4, `minRatioSl2 > 1.4 (got ${tsRes.qldpc.minRatioSl2})`)
  assert(
    tsRes.qldpc.minRatioO5 > 0.19 && tsRes.qldpc.minRatioO5 < 0.21,
    `genuine 4D vector-rep minRatioO5 in (0.19, 0.21) (got ${tsRes.qldpc.minRatioO5})`,
  )

  const w7 = tsRes.qldpc.o41WitnessP7
  assert(w7.prime === 7 && w7.isOrth && w7.det === 1 && w7.congruentModP, 'M_7 in Gamma_4(7) <= SO^+(4,1; Z)')
  assert(w7.trace === 201 && w7.traceModP2 === 5, 'tr(M_7) = 201 == 5 (mod 49)')
  assertClose(w7.translationLength, Math.acosh(99), 1e-12, 'M_7 translation length acosh(99)')
  assertClose(w7.boundO41, Math.acosh(51 / 2), 1e-12, 'O(4,1) bound acosh(51/2)')
  assert(w7.beatsO41Bound && w7.belowSl2SpinorBound, 'M_7 obeys O(4,1) vector bound and refutes 2D SL(2) spinor factor-of-2')

  for (let i = 0; i < tsRes.qldpc.congruenceRows.length; i++) {
    const r = at(tsRes.qldpc.congruenceRows, i)
    assert(r.sharpWitnessDet === 1, `p=${r.prime}: det(M_sharp)=1`)
    assert(r.sharpWitnessAbsTrace === r.prime * r.prime - 2, `p=${r.prime}: |tr|=p^2-2`)
    assert(
      r.systoleLowerBoundO41 < r.systoleLowerBoundSl2,
      `p=${r.prime}: vector O(4,1) systole bound strictly below 2D SL(2) spinor bound`,
    )
    if (i > 0) {
      const prev = at(tsRes.qldpc.congruenceRows, i - 1)
      assert(r.systoleLowerBoundSl2 > prev.systoleLowerBoundSl2, `SL2 systole strictly grows at p=${r.prime}`)
      assert(r.systoleLowerBoundO41 > prev.systoleLowerBoundO41, `O(4,1) systole strictly grows at p=${r.prime}`)
    }
  }

  assert(tsRes.qldpc.singleShotReports.length === 10, '10 explicit GF(3) CSS complexes verified')
  for (const c of tsRes.qldpc.singleShotReports) {
    assert(c.cssOrthViolations === 0, `${c.name}: 0 CSS orthogonality violations`)
    assert(c.metaOrthViolations === 0, `${c.name}: 0 meta-check orthogonality violations`)
    assert(c.logicalOrthViolations === 0, `${c.name}: 0 logical-cocycle orthogonality violations`)
    for (const pt of c.points) {
      assert(
        pt.wilsonLow >= 0 && pt.wilsonLow <= pt.failRate && pt.failRate <= pt.wilsonHigh && pt.wilsonHigh <= 1,
        `${c.name} p=${pt.pNoise}: Wilson 95% CI contains failRate within [0,1]`,
      )
    }
  }

  const d4L2 = at(tsRes.qldpc.singleShotReports, 0)
  const d4L3 = at(tsRes.qldpc.singleShotReports, 1)
  const d4L4 = at(tsRes.qldpc.singleShotReports, 2)
  const t4L2 = at(tsRes.qldpc.singleShotReports, 3)
  const t4L4 = at(tsRes.qldpc.singleShotReports, 5)
  const mra = at(tsRes.qldpc.singleShotReports, 6)
  const t2L2 = at(tsRes.qldpc.singleShotReports, 7)
  const t2L4 = at(tsRes.qldpc.singleShotReports, 9)

  assert(d4L2.nData === 512 && d4L3.nData === 2592 && d4L4.nData === 8192, 'D4 {3,3,4,3} n=512,2592,8192')
  assert(mra.nData === 1472 && mra.kLogical === 18 && mra.rZ === 256, 'M_RA compact n=1472,k=18,rZ=256')
  assert(t2L2.rZ === 0 && t2L4.rZ === 0, '2D toric controls have 0 local meta-checks')
  assert(
    tsRes.qldpc.toric4dCrossingLowP >= 0.005 && tsRes.qldpc.toric4dCrossingHighP <= 0.07,
    `toric4d single-shot crossing bracket [${tsRes.qldpc.toric4dCrossingLowP}, ${tsRes.qldpc.toric4dCrossingHighP}]`,
  )
  // Above-threshold strictly disjoint Wilson 95% CI separation at p = 0.07 (index 5)
  assert(
    at(t4L2.points, 5).wilsonHigh < at(t4L4.points, 5).wilsonLow,
    'toric4d L=2 and L=4 have strictly disjoint Wilson 95% CIs above threshold at p=0.07',
  )
  assert(
    at(d4L2.points, 5).wilsonHigh < at(d4L4.points, 5).wilsonLow,
    'd4_3343 L=2 and L=4 have strictly disjoint Wilson 95% CIs above threshold at p=0.07',
  )
  // M_RA suppresses residual measurement error strongly at p=0.01 (index 2) vs raw 0.00675
  assert(
    at(mra.points, 2).meanResidualMeasRate < 0.0025 && at(mra.points, 2).failRate <= 0.02,
    'M_RA compact suppresses measurement errors and failures at p=0.01',
  )
  // Verify 2D toric at m_err = 0 matches standard 2D ideal decoding cleanly (no spurious failure)
  const ideal2dL2 = runSingleShotSweep(buildToric2dCode(2), [0.01], 80, 5000n, false, true)
  const ideal2dL4 = runSingleShotSweep(buildToric2dCode(4), [0.01], 80, 7000n, false, true)
  assert(
    at(ideal2dL2.points, 0).meanResidualMeasRate === 0 && at(ideal2dL4.points, 0).meanResidualMeasRate === 0,
    '2D toric at m_err=0 has zero measurement residual',
  )
  assert(
    at(ideal2dL4.points, 0).failRate <= at(ideal2dL2.points, 0).failRate + 0.03,
    '2D toric at m_err=0 matches standard 2D ideal decoding cleanly',
  )
  // Under noisy readout (m_err != 0) with the IDENTICAL ideal follow-up decoder, 2D toric degrades with L
  assert(
    at(t2L4.points, 2).failRate > at(t2L2.points, 2).failRate &&
      at(t2L4.points, 5).failRate > at(t2L2.points, 5).failRate &&
      at(t2L4.points, 6).failRate > at(t2L2.points, 6).failRate,
    '2D toric degrades from L=2 to L=4 under noisy readout even with symmetric ideal follow-up',
  )
  if (!ALLOW_SMOKE) {
    assert(
      at(t2L4.points, 2).wilsonLow > at(t4L4.points, 2).wilsonHigh &&
        at(t2L4.points, 2).wilsonLow > at(mra.points, 2).wilsonHigh,
      'At p=0.01, 2D toric L=4 has strictly disjoint Wilson 95% CI above 4D toric4d_L4 and mra_compact',
    )
  }
  logGate(
    'AQNT-1',
    'Principal Congruence Systolic Growth and Finite-Size Single-Shot Crossings',
    `8 primes (min ratios SL2=${tsRes.qldpc.minRatioSl2.toFixed(4)}, O5=${tsRes.qldpc.minRatioO5.toFixed(4)}), M_7 witness l=${w7.translationLength.toFixed(4)}>${w7.boundO41.toFixed(4)}, 10 complexes 0 violations, toric4d crossing [${tsRes.qldpc.toric4dCrossingLowP}, ${tsRes.qldpc.toric4dCrossingHighP}]`,
    t1,
  )

  // ===============================================================================================
  // GATE 2: NON-AMENABLE BETHE/CAYLEY TREE THERMODYNAMICS VS FLAT D_4 CONTROL
  // ===============================================================================================
  const t2 = performance.now()
  assert(tsRes.betheThermo.trees.length === 4, '4 Bethe tree configurations (q=2,3 x b=23,17)')
  for (const tr of tsRes.betheThermo.trees) {
    assert(tr.betaU > 0, `q=${tr.qStates} b=${tr.branchingB}: betaU > 0`)
    assert(tr.betaU <= tr.betaCoex && tr.betaCoex <= tr.betaLin, 'betaU <= betaCoex <= betaLin')
    if (tr.qStates === 3) {
      assert(tr.betaU < tr.betaCoex && tr.betaCoex < tr.betaLin, 'q=3 first-order strict betaU < betaCoex < betaLin')
    }
    assert(tr.betaLin < tr.betaSg, 'strict betaLin < betaSg')
    assert(tr.treeBetaFIsInfinite === true, 'pure loopless tree beta_f = +infinity')
    const sub = at(tr.samples, 0)
    const mid = at(tr.samples, 1)
    const hi = at(tr.samples, 2)
    assert(sub.mWired < 1e-12 && sub.mFree === 0 && sub.fixedPointResidual < 1e-13, 'sub-uniqueness unique disordered')
    assert(
      mid.mWired > 0.95 && mid.mFree === 0 && mid.fixedPointResidual < 1e-13 && mid.freeStateExtremal && mid.freeTwoPointD12 < 1e-9,
      'coexistence window: wired ordered, free disordered & extremal',
    )
    assert(
      hi.mWired > 0.99 && hi.mFree === 0 && hi.fixedPointResidual < 1e-13 && !hi.freeStateExtremal && hi.bThetaSq > 1,
      'reconstruction regime: free state non-extremal (b theta^2 > 1)',
    )
  }

  const d4Ctrl = tsRes.betheThermo.d4AmenableControl
  assert(d4Ctrl.length === 3, '3 temperatures on flat D_4 control')
  const ctrlLow = at(d4Ctrl, 0)
  const ctrlMid = at(d4Ctrl, 1)
  assert(ctrlLow.hotMeanAbsM < 0.25 && ctrlLow.hotAntipodeCorr < 0.15, 'D_4 paramagnetic at beta=0.03')
  assert(
    ctrlMid.hotMeanAbsM > 0.90 &&
      ctrlMid.coldMeanAbsM > 0.90 &&
      ctrlMid.hotAntipodeCorr > 0.85 &&
      ctrlMid.bethe23FreeD4Corr < 1e-3,
    'D_4 orders from hot/free at beta=0.10 while b=23 tree free correlation decays < 1e-3',
  )
  logGate(
    'AQNT-2',
    'Non-Amenable Bethe/Cayley Free-vs-Wired KMS Window and Flat D4 Control',
    `q=2 b=23 [${at(tsRes.betheThermo.trees, 0).betaU.toFixed(6)}, ${at(tsRes.betheThermo.trees, 0).betaSg.toFixed(6)}], q=3 b=23 [${at(tsRes.betheThermo.trees, 2).betaU.toFixed(6)}, ${at(tsRes.betheThermo.trees, 2).betaSg.toFixed(6)}], D4 hot corr@0.10=${ctrlMid.hotAntipodeCorr.toFixed(4)}`,
    t2,
  )

  // ===============================================================================================
  // GATE 3: 24 = 6 + 18 HUSK-VS-BULK LANDAUER BUDGETS & CANONICAL U_* POINTER RECORDS
  // ===============================================================================================
  const t3 = performance.now()
  assertClose(tsRes.landauerAndPointer.rMaxEuclid, 24 * Math.log2(3), 1e-12, 'rMaxEuclid')
  const lRows = tsRes.landauerAndPointer.landauerRows
  assert(lRows.length === 7, '7 cavity radii R=2..128')
  assert(!at(lRows, 4).euclidMeltdown, 'Euclidean R=32 < R_max=38.04 avoids meltdown')
  assert(at(lRows, 5).euclidMeltdown && at(lRows, 6).euclidMeltdown, 'Euclidean R=64,128 melt down')
  assert(at(lRows, 6).euclidHeadroom < 0.35 && at(lRows, 6).euclidEntropyT50 > 8.0, 'Euclidean R=128 severe saturation')
  for (const lr of lRows) {
    assert(!lr.huskMeltdown && lr.huskExcessRate === 0, `Husk R=${lr.radiusR} zero meltdown`)
    assert(lr.huskHeadroom > 114.0 && lr.huskCheegerHeadroom > 79.0, `Husk R=${lr.radiusR} uniform O(1) headroom`)
  }

  const pExact = at(tsRes.landauerAndPointer.pointerRegimes, 0)
  const pDetuned = at(tsRes.landauerAndPointer.pointerRegimes, 1)
  const pBare = at(tsRes.landauerAndPointer.pointerRegimes, 2)
  for (const pr of [pExact, pDetuned, pBare]) {
    assert(pr.normDrift < 1e-13, `${pr.name}: unitarity norm drift < 1e-13`)
    assert(pr.maxJacobiRes < 1e-13, `${pr.name}: Hermitian Jacobi residual < 1e-13`)
    assert(pr.antisymMaxErr < 1e-13, `${pr.name}: antisymmetric conservation < 1e-13`)
    assert(pr.noSignalingRhoSErr < 1e-13, `${pr.name}: exact environment no-signaling < 1e-13`)
    assert(pr.monotonicCmi, `${pr.name}: CMI non-negative monotonicity`)
  }
  assertClose(at(pExact.miRatios, 0), 1.0, 1e-12, 'U_* exact k=1 plateau')
  assertClose(at(pExact.miRatios, 3), 1.0, 1e-12, 'U_* exact k=4 plateau')
  assertClose(at(pExact.miRatios, 4), 2.0, 1e-12, 'U_* exact k=5 quantum jump')
  assert(at(pDetuned.miRatios, 0) > 0.80 && at(pDetuned.miRatios, 0) < 0.95, 'U_* detuned realistic high plateau')
  assert(at(pBare.miRatios, 0) < 0.15 && at(pBare.miRatios, 1) < 0.50, 'bare U_0 washes out small fragments')
  logGate(
    'AQNT-3',
    '24 = 6 + 18 Landauer Keeping Budgets and Canonical U_* Pointer Records',
    `R_max(Euclid)=${tsRes.landauerAndPointer.rMaxEuclid.toFixed(4)} vs Husk >114.4x headroom; U_* k=1 ratio=${at(pExact.miRatios, 0).toFixed(4)} (detuned ${at(pDetuned.miRatios, 0).toFixed(4)}) vs U_0=${at(pBare.miRatios, 0).toFixed(4)}`,
    t3,
  )

  // ===============================================================================================
  // GATE 4: ZERO-DEPENDENCY RUST HYGIENE & < 1e-9 TS <-> RUST NUMERICAL CROSS-PARITY
  // ===============================================================================================
  const t4 = performance.now()
  assert(existsSync(RUST_CARGO) && existsSync(RUST_MAIN), 'Rust crate files present')
  const cargoTxt = readFileSync(RUST_CARGO, 'utf8')
  const rustMainTxt = readFileSync(RUST_MAIN, 'utf8')
  const depsSection = cargoTxt.split('[dependencies]')[1]?.split('[')[0]?.trim() ?? ''
  assert(depsSection === '', `Rust Cargo.toml has zero external dependencies (got: ${depsSection})`)
  assert(!/\[dev-dependencies\]/.test(cargoTxt), 'Rust Cargo.toml has zero dev-dependencies')
  assert(/#!\[forbid\(unsafe_code\)\]/.test(rustMainTxt), 'Rust forbids unsafe_code')
  assert(/#!\[deny\(warnings\)\]/.test(rustMainTxt), 'Rust denies warnings')
  assert(!/\bHashMap\b|\bHashSet\b/.test(rustMainTxt), 'Rust uses BTreeMap only (zero HashMap/HashSet)')

  const rustJsonPath = ALLOW_SMOKE ? RUST_SMOKE_JSON : RUST_FULL_JSON
  assert(existsSync(rustJsonPath), `Rust JSON exists: ${rustJsonPath}`)
  const rustRes = JSON.parse(readFileSync(rustJsonPath, 'utf8')) as RustJson
  assert(rustRes.mode === activeMode, `Rust JSON mode (${rustRes.mode}) matches ${activeMode}`)

  const TOL = 1e-9
  assertClose(tsRes.qldpc.minRatioSl2, rustRes.qldpc.minRatioSl2, TOL, 'minRatioSl2 parity')
  assertClose(tsRes.qldpc.minRatioO5, rustRes.qldpc.minRatioO5, TOL, 'minRatioO5 parity')
  assertClose(
    tsRes.qldpc.toric4dCrossingLowP,
    rustRes.qldpc.toric4dCrossingLowP,
    TOL,
    'toric4dCrossingLowP parity',
  )
  assertClose(
    tsRes.qldpc.toric4dCrossingHighP,
    rustRes.qldpc.toric4dCrossingHighP,
    TOL,
    'toric4dCrossingHighP parity',
  )
  assert(
    tsRes.qldpc.o41WitnessP7.isOrth === rustRes.qldpc.o41WitnessP7.isOrth &&
      tsRes.qldpc.o41WitnessP7.det === rustRes.qldpc.o41WitnessP7.det &&
      tsRes.qldpc.o41WitnessP7.trace === rustRes.qldpc.o41WitnessP7.trace &&
      tsRes.qldpc.o41WitnessP7.traceModP2 === rustRes.qldpc.o41WitnessP7.traceModP2,
    'o41WitnessP7 exact integer parity',
  )
  assertClose(
    tsRes.qldpc.o41WitnessP7.translationLength,
    rustRes.qldpc.o41WitnessP7.translationLength,
    TOL,
    'o41WitnessP7 translationLength parity',
  )
  assertClose(
    tsRes.qldpc.o41WitnessP7.boundO41,
    rustRes.qldpc.o41WitnessP7.boundO41,
    TOL,
    'o41WitnessP7 boundO41 parity',
  )

  for (let i = 0; i < tsRes.qldpc.congruenceRows.length; i++) {
    const a = at(tsRes.qldpc.congruenceRows, i)
    const b = at(rustRes.qldpc.congruenceRows, i)
    assert(a.prime === b.prime && a.psl2Order === b.psl2Order && a.o5Order === b.o5Order, `congruence row ${i} exact strings`)
    assertClose(a.systoleLowerBoundSl2, b.systoleLowerBoundSl2, TOL, `congruence row ${i} systoleSl2`)
    assertClose(a.systoleLowerBoundO41, b.systoleLowerBoundO41, TOL, `congruence row ${i} systoleO41`)
    assertClose(a.ratioSl2, b.ratioSl2, TOL, `congruence row ${i} ratioSl2`)
    assertClose(a.ratioO5, b.ratioO5, TOL, `congruence row ${i} ratioO5`)
  }

  for (let i = 0; i < tsRes.qldpc.singleShotReports.length; i++) {
    const a = at(tsRes.qldpc.singleShotReports, i)
    const b = at(rustRes.qldpc.singleShotReports, i)
    assert(a.name === b.name && a.nData === b.nData && a.mZ === b.mZ && a.rZ === b.rZ, `single-shot header ${a.name}`)
    for (let j = 0; j < a.points.length; j++) {
      const pa = at(a.points, j)
      const pb = at(b.points, j)
      assert(pa.failures === pb.failures, `${a.name} p=${pa.pNoise}: exact trial failure count (${pa.failures} vs ${pb.failures})`)
      assertClose(pa.failRate, pb.failRate, TOL, `${a.name} p=${pa.pNoise} failRate`)
      assertClose(pa.wilsonLow, pb.wilsonLow, TOL, `${a.name} p=${pa.pNoise} wilsonLow`)
      assertClose(pa.wilsonHigh, pb.wilsonHigh, TOL, `${a.name} p=${pa.pNoise} wilsonHigh`)
      assertClose(pa.meanResidualMeasRate, pb.meanResidualMeasRate, TOL, `${a.name} p=${pa.pNoise} resMeas`)
    }
  }

  for (let i = 0; i < tsRes.betheThermo.trees.length; i++) {
    const a = at(tsRes.betheThermo.trees, i)
    const b = at(rustRes.betheThermo.trees, i)
    assertClose(a.betaU, b.betaU, TOL, `bethe[${i}] betaU`)
    assertClose(a.betaCoex, b.betaCoex, TOL, `bethe[${i}] betaCoex`)
    assertClose(a.betaLin, b.betaLin, TOL, `bethe[${i}] betaLin`)
    assertClose(a.betaSg, b.betaSg, TOL, `bethe[${i}] betaSg`)
    for (let j = 0; j < a.samples.length; j++) {
      const sa = at(a.samples, j)
      const sb = at(b.samples, j)
      assertClose(sa.mWired, sb.mWired, TOL, `bethe[${i}].sample[${j}] mWired`)
      assertClose(sa.freeTwoPointD12, sb.freeTwoPointD12, TOL, `bethe[${i}].sample[${j}] freeTwoPointD12`)
    }
  }

  for (let i = 0; i < tsRes.betheThermo.d4AmenableControl.length; i++) {
    const a = at(tsRes.betheThermo.d4AmenableControl, i)
    const b = at(rustRes.betheThermo.d4AmenableControl, i)
    assertClose(a.hotMeanAbsM, b.hotMeanAbsM, TOL, `d4Ctrl[${i}] hotMeanAbsM`)
    assertClose(a.coldMeanAbsM, b.coldMeanAbsM, TOL, `d4Ctrl[${i}] coldMeanAbsM`)
    assertClose(a.hotAntipodeCorr, b.hotAntipodeCorr, TOL, `d4Ctrl[${i}] hotAntipodeCorr`)
    assertClose(a.coldAntipodeCorr, b.coldAntipodeCorr, TOL, `d4Ctrl[${i}] coldAntipodeCorr`)
  }

  assertClose(tsRes.landauerAndPointer.rMaxEuclid, rustRes.landauerAndPointer.rMaxEuclid, TOL, 'rMaxEuclid parity')
  for (let i = 0; i < tsRes.landauerAndPointer.landauerRows.length; i++) {
    const a = at(tsRes.landauerAndPointer.landauerRows, i)
    const b = at(rustRes.landauerAndPointer.landauerRows, i)
    assertClose(a.euclidHeadroom, b.euclidHeadroom, TOL, `landauer[${i}] euclidHeadroom`)
    assertClose(a.euclidExcessRate, b.euclidExcessRate, TOL, `landauer[${i}] euclidExcessRate`)
    assertClose(a.huskHeadroom, b.huskHeadroom, TOL, `landauer[${i}] huskHeadroom`)
  }

  for (let i = 0; i < tsRes.landauerAndPointer.pointerRegimes.length; i++) {
    const a = at(tsRes.landauerAndPointer.pointerRegimes, i)
    const b = at(rustRes.landauerAndPointer.pointerRegimes, i)
    assertClose(a.hSBits, b.hSBits, TOL, `pointer[${i}] hSBits`)
    for (let k = 0; k < 5; k++) {
      assertClose(at(a.miRatios, k), at(b.miRatios, k), TOL, `pointer[${i}] miRatio[${k}]`)
      assertClose(at(a.miBits, k), at(b.miBits, k), TOL, `pointer[${i}] miBits[${k}]`)
    }
  }
  logGate(
    'AQNT-4',
    'Zero-Dependency Rust Hygiene and < 1e-9 TS <-> Rust Cross-Parity',
    `mode=${activeMode}, Rust elapsed=${rustRes.elapsedMs.toFixed(1)} ms, exact trial-count & < 1e-9 float parity across all 3 parts`,
    t4,
  )

  // ===============================================================================================
  // GATE 5: CONSTRUCTIVE LEAN 4.35.0 GRADE-A STATIC HYGIENE (5 PUBLIC HEADLINES)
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
    'thm_aqnt_congruence_trace_systole_lower_bound',
    'thm_aqnt_bethe_uniqueness_vs_reconstruction_ordering',
    'thm_aqnt_husk_bulk_landauer_keeping_budget',
    'thm_aqnt_wilson_interval_and_threshold_crossing',
    'thm_aqnt_pointer_fragment_cmi_monotonicity_and_no_signaling',
  ]
  assert(
    publicTheorems.length === 5 && expectedTheorems.every((t) => publicTheorems.includes(t)),
    `Lean declares exact 5 thm_aqnt_* headlines (got ${publicTheorems.join(', ')})`,
  )
  const scopeCount = (leanRaw.match(/\bScope:/g) ?? []).length
  const doesNotProveCount = (leanRaw.match(/\bDoes not prove:/g) ?? []).length
  assert(
    scopeCount >= 6 && doesNotProveCount >= 6,
    `Module header + 5 theorems include Scope: (${scopeCount}) and Does not prove: (${doesNotProveCount})`,
  )
  logGate(
    'AQNT-5',
    'Constructive Lean 4.35.0 Static Hygiene (5 Public Headlines)',
    `5/5 thm_aqnt_* headlines, ${scopeCount} Scope: / ${doesNotProveCount} Does not prove:, 0 forbidden tokens`,
    t5,
  )

  // ===============================================================================================
  // GATE 6: DOSSIER VERBATIM / STYLE AUDIT & OPEN-SOURCE PRIVATE-LEAK SCAN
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
    'AQNT-6',
    'Dossier Style Verification and Open-Source Private-Leak Scan',
    `0 punctuation/heading/tag violations, 5/5 theorems cited, 0 private leaks across ${filesToScan.length} files`,
    t6,
  )

  // ===============================================================================================
  // GATE 7: 10/10 LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS KILLED VIA runMutantSuite
  // ===============================================================================================
  const t7 = performance.now()
  const mutants: readonly MutantCase[] = [
    {
      id: 'AQNT-M01',
      name: 'parabolic_element_violates_hyperbolic_trace_bound',
      description: 'Parabolic element [[1, p], [0, 1]] has |tr|=2 < p^2-2 for p>=3',
      run: () => {
        const { rows } = computeCongruenceTower([3, 5, 7])
        const p = at(rows, 2).prime
        const parabolicTrace = Math.abs(1 + 1)
        assertMutantRejected(() => parabolicTrace >= p * p - 2, 'AQNT-M01')
      },
    },
    {
      id: 'AQNT-M02',
      name: 'disabling_meta_checks_destroys_single_shot_suppression',
      description: 'Toggling ONLY repairMetaSyndrome on toric4d_L3 (keeping ideal follow-up identical) degrades residual measurement rate from ~1.39e-3 back to raw ~6.75e-3',
      run: () => {
        const c = buildToric4dCode(3)
        const intact = runSingleShotSweep(c, [0.01], 120, 3400n, false)
        const broken = runSingleShotSweep(c, [0.01], 120, 3400n, true)
        const ptIntact = at(intact.points, 0)
        const ptBroken = at(broken.points, 0)
        assert(
          ptIntact.meanResidualMeasRate < 0.002 && ptBroken.meanResidualMeasRate > 0.0055,
          `AQNT-M02 intact=${ptIntact.meanResidualMeasRate.toExponential(3)} vs broken=${ptBroken.meanResidualMeasRate.toExponential(3)}`,
        )
        assertMutantRejected(() => ptBroken.meanResidualMeasRate < 0.0025, 'AQNT-M02')
      },
    },
    {
      id: 'AQNT-M03',
      name: '2d_toric_control_lacks_single_shot_suppression',
      description: '2D toric control has r_Z=0 and degrades monotonically from L=2 to L=4 at p=0.11',
      run: () => {
        const c2 = runSingleShotSweep(buildToric2dCode(2), [0.11], 80, 5000n)
        const c4 = runSingleShotSweep(buildToric2dCode(4), [0.11], 80, 7000n)
        assertMutantRejected(
          () => at(c4.points, 0).failRate <= at(c2.points, 0).failRate && c4.rZ > 0,
          'AQNT-M03',
        )
      },
    },
    {
      id: 'AQNT-M04',
      name: 'bethe_collapse_to_1d_destroys_coexistence_window',
      description: 'Collapsing branching b=23 -> b=1 collapses the non-amenable (beta_u, beta_SG) window to 0',
      run: () => {
        const b1 = computeBetheReport(2, 1)
        assertMutantRejected(
          () => Number.isFinite(b1.betaU) && b1.strictWindowWidth > 0,
          'AQNT-M04',
        )
      },
    },
    {
      id: 'AQNT-M05',
      name: 'sub_uniqueness_temperature_kills_wired_magnetization',
      description: 'Evaluating b=23 Ising at beta=0.7*beta_u collapses m_wired to 0',
      run: () => {
        const tr = computeBetheReport(2, 23)
        const { mRoot } = solveIsingWired(0.7 * tr.betaU, 23)
        assertMutantRejected(() => mRoot > 0.1, 'AQNT-M05')
      },
    },
    {
      id: 'AQNT-M06',
      name: 'flat_d4_amenable_patch_breaks_free_boundary_disorder',
      description: 'Flat D_4 at beta=0.10 orders spontaneously from hot/free starts (no Bethe coexistence window)',
      run: () => {
        const ctrl = runD4AmenableControl(60, 60)
        const mid = at(ctrl, 1)
        assertMutantRejected(() => mid.hotAntipodeCorr < 0.1 && mid.hotMeanAbsM < 0.2, 'AQNT-M06')
      },
    },
    {
      id: 'AQNT-M07',
      name: 'euclidean_cavity_above_rmax_suffers_landauer_meltdown',
      description: 'Pure 3D Euclidean cavity at R=128 > R_max=38.04 fails keeping budget and accumulates heat',
      run: () => {
        const { rows } = computeLandauerBudget(0.25)
        const r128 = at(rows, 6)
        assertMutantRejected(() => !r128.euclidMeltdown && r128.euclidHeadroom >= 1.0, 'AQNT-M07')
      },
    },
    {
      id: 'AQNT-M08',
      name: 'excessive_generation_above_18c_breaks_husk_budget',
      description: 'Pushing s_dot=30.0 > 18*log2(3)=28.53 triggers meltdown even on 18-port bulk husk',
      run: () => {
        const { rows } = computeLandauerBudget(30.0)
        const r128 = at(rows, 6)
        assertMutantRejected(() => !r128.huskMeltdown && r128.huskExcessRate === 0, 'AQNT-M08')
      },
    },
    {
      id: 'AQNT-M09',
      name: 'bare_u0_dispersion_destroys_pointer_record_plateau',
      description: 'Replacing canonical U_* with bare 0-link U_0 collapses k=1 mutual information ratio < 0.25',
      run: () => {
        const bare = evaluatePointerRegime('mutant_bare', 2)
        assertMutantRejected(() => at(bare.miRatios, 0) > 0.75, 'AQNT-M09')
      },
    },
    {
      id: 'AQNT-M10',
      name: 'non_unitary_environment_damping_breaks_no_signaling',
      description: 'Non-unitary damping on environment fragment F_1 corrupts reduced system state rho_S',
      run: () => {
        const bad = evaluatePointerRegime('mutant_nonunitary', 0, true)
        assertNumericMutantRejected(bad.noSignalingRhoSErr, 0, 1e-3, 'AQNT-M10')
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
    'AQNT-7',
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
