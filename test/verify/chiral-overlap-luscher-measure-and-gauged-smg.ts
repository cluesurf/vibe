// =================================================================================================
// FAIL-CLOSED MUTATED VERIFICATION SUITE: 4D D_4 NEUBERGER OVERLAP / ATIYAH-SINGER INDEX,
// LIVE LUSCHER CHIRAL MEASURE BERRY CURVATURE, AND DYNAMICALLY GAUGED SU(2) x Spin(7) SMG HMC
// =================================================================================================
//
// Strictly deterministic, strict TypeScript (--strict --noUncheckedIndexedAccess), zero external
// dependencies, zero working-directory dependence (import.meta.url), fast (< 5 s, < 256 MB RSS),
// fail-closed, supporting full (default) and --allow-smoke modes.
//
// Gates:
//   COLG-1: 4D D_4 Neuberger overlap GW relation, gamma_5-Hermiticity, gamma_hat_5, and exact
//           integer Atiyah-Singer index on live U(1) (Q in {-1, 0, +1}) and SU(2) backgrounds.
//   COLG-2: Live Luscher Berry curvature & closed-plaquette Bargmann phase for anomaly-free 2D
//           3-4-5-0 and 4D 16-Weyl SM hypercharge vs anomalous Weyl obstructions.
//   COLG-3: Simultaneously dynamically gauged SU(2) x Spin(7) unquenched SMG HMC integrity,
//           exact Kramers det > 0, 2f/4f gapping, Madras-Sokal tau_int, Golterman-Shamir controls,
//           and < 1e-9 TS <-> Rust cross-language parity across 20 live observables.
//   COLG-4: Zero-dependency Rust hygiene, Lean 4.35.0 static hygiene (exact 5 public thm_colg_*),
//           private-leak scan, and dossier punctuation & verbatim sync audit.
//   COLG-5: 10/10 live perturbed-computation negative-control mutants killed via runMutantSuite.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  probeD4OverlapInstanton,
  probeExplicitBreakBilinears,
  probeGaugedSmgForceFdErr,
  probeGaugedSmgReversibility,
  probeLuscher2dSet,
  probeLuscher4dCocycleSet,
  probeU2TwistSignProblem,
  runParityMicroBenchmark,
  SM15_ANOM_SPECIES,
  SM16_SPECIES,
  type ParityMicroBenchmark,
} from '../../code/physics/chiral-overlap-luscher-measure-and-gauged-smg'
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
const TS_ENGINE_PATH = resolve(REPO_ROOT, 'code/physics/chiral-overlap-luscher-measure-and-gauged-smg.ts')
const RUST_DIR = resolve(REPO_ROOT, 'code/compute/physics/chiral-overlap-luscher-smg-rust')
const RUST_CARGO = resolve(RUST_DIR, 'Cargo.toml')
const RUST_MAIN = resolve(RUST_DIR, 'src/main.rs')
const RUST_SMOKE_JSON = resolve(RUST_DIR, 'results-smoke.json')
const RUST_FULL_JSON = resolve(RUST_DIR, 'results-full.json')
const LEAN_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/ChiralOverlapLuscherAndGaugedSMG.lean')
const NOTE_PATH = resolve(REPO_ROOT, 'note/chiral-overlap-luscher-measure-and-gauged-smg.md')

let checks = 0
function assert(cond: unknown, msg: string): asserts cond {
  checks++
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION [${checks}] FAILED: ${msg}`)
  }
}

function assertClose(actual: number, expected: number, tol: number, label: string): void {
  const err = Math.abs(actual - expected)
  const effTol = tol * Math.max(1, Math.abs(expected))
  assert(
    Number.isFinite(actual) && Number.isFinite(expected) && err <= effTol,
    `${label}: expected ${expected} +/- ${effTol.toExponential(2)}, got ${actual} (err=${err.toExponential(3)})`,
  )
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

interface OverlapAuditRow {
  readonly label: string
  readonly group: string
  readonly dims: readonly number[]
  readonly nSites: number
  readonly matrixDim: number
  readonly expectedQTop: number
  readonly hwHermiticityErr: number
  readonly minAbsHwEig: number
  readonly signSqErr: number
  readonly g5HermiticityErr: number
  readonly gwRelationErr: number
  readonly gammaHat5SqErr: number
  readonly modifiedChiralErr: number
  readonly indexTraceVal: number
  readonly indexInteger: number
  readonly zeroModeCount: number
  readonly zeroModeNPlus: number
  readonly zeroModeNMinus: number
  readonly zeroModeChiralityMaxErr: number
  readonly zeroModeMaxNorm: number
  readonly firstNonzeroSv: number
}

interface LuscherSetResult {
  readonly label: string
  readonly dimension: number
  readonly chargesSummary: string
  readonly expectedAnomalyFree: boolean
  readonly algebraicAnomalySum: number
  readonly berryCurvatureRe: number
  readonly berryCurvatureIm: number
  readonly anomalyCocycleRe: number
  readonly bargmannPlaquetteCurv: number
  readonly bargmannRelErr: number
}

interface SmgEnsembleReport {
  readonly label: string
  readonly lattice: string
  readonly betaG: number
  readonly gSmg: number
  readonly kappaRotor: number
  readonly mBreak: number
  readonly dynamical: boolean
  readonly nMeas: number
  readonly acceptRate: number
  readonly meanAbsDh: number
  readonly kramersNegDetCount: number
  readonly kramersMaxImagRatio: number
  readonly plaquette: number
  readonly plaquetteErr: number
  readonly rotorNn: number
  readonly rotorNnErr: number
  readonly sigmaMin: number
  readonly sigmaMinErr: number
  readonly m2fSinglet: number
  readonly m2fSingletErr: number
  readonly m4f: number
  readonly m4fErr: number
  readonly maxAbsBilinear28: number
  readonly maxBilinearZScore: number
  readonly chi28: number
  readonly chi28Err: number
  readonly tauIntChi28: number
  readonly tauIntBmax: number
  readonly nEffChi28: number
  readonly active4Min: number
  readonly orth24Max: number
}

interface RustResults {
  readonly mode: 'smoke' | 'full'
  readonly elapsedMs: number
  readonly determinismNote: string
  readonly tierCBoundaryNote: string
  readonly overlapInstantonAudits: readonly OverlapAuditRow[]
  readonly luscherBerry2d: readonly LuscherSetResult[]
  readonly luscherBerry4d: readonly LuscherSetResult[]
  readonly gaugedHmcIntegrity: {
    readonly gaugeForceMaxRelErr: number
    readonly rotorForceMaxRelErr: number
    readonly reversibilityMaxErr: number
    readonly reversibilityDeltaH: number
    readonly schurVsDenseRelErr: number
  }
  readonly gaugedSmg4x4Quenched: readonly SmgEnsembleReport[]
  readonly gaugedSmg4x4Unquenched: readonly SmgEnsembleReport[]
  readonly gaugedSmg2x2x2Unquenched: readonly SmgEnsembleReport[]
  readonly goltermanShamirControls: {
    readonly higgsBrokenPhase: SmgEnsembleReport
    readonly explicitBreakPhase: SmgEnsembleReport
  }
  readonly parityMicroBenchmark: ParityMicroBenchmark
}

async function main(): Promise<void> {
  const activeMode: 'smoke' | 'full' = ALLOW_SMOKE ? 'smoke' : 'full'
  const primaryJsonPath = ALLOW_SMOKE ? RUST_SMOKE_JSON : RUST_FULL_JSON
  assert(existsSync(primaryJsonPath), `Primary Rust results file missing: ${primaryJsonPath}`)
  assert(existsSync(RUST_SMOKE_JSON), 'results-smoke.json exists')
  assert(existsSync(RUST_FULL_JSON), 'results-full.json exists')
  const rs = JSON.parse(readFileSync(primaryJsonPath, 'utf8')) as RustResults
  assert(rs.mode === activeMode, `Expected JSON mode=${activeMode}, got ${rs.mode}`)

  // ===============================================================================================
  // GATE 1: 4D D_4 NEUBERGER OVERLAP & ATIYAH-SINGER INDEX ON LIVE INSTANTON BACKGROUNDS
  // ===============================================================================================
  const t1 = performance.now()
  const expectedMinCount = ALLOW_SMOKE ? 4 : 7
  assert(
    rs.overlapInstantonAudits.length >= expectedMinCount,
    `Expected >= ${expectedMinCount} overlap audits, got ${rs.overlapInstantonAudits.length}`,
  )
  let maxGwErr = 0
  let maxG5HErr = 0
  let maxGh5SqErr = 0
  let maxModChiralErr = 0
  const expectedZeroModes: Record<string, readonly [number, number]> = {
    d4_u1_q_plus1: [1, 0],
    d4_u1_q_minus1: [0, 1],
    d4_u1_q_zero: [2, 2],
    d4_u1_q_plus1_perturbed: [1, 0],
    d4_su2_q_plus2_gauged: [2, 0],
    d4_su2_q_minus2_gauged: [0, 2],
    d4_su2_q_zero_gauged: [0, 0],
  }
  let maxZeroModeChirErr = 0
  for (const row of rs.overlapInstantonAudits) {
    assert(row.hwHermiticityErr < 1e-13, `${row.label}: H_W Hermiticity err ${row.hwHermiticityErr}`)
    assert(row.minAbsHwEig > 0.1, `${row.label}: H_W spectral gap too small ${row.minAbsHwEig}`)
    assert(row.signSqErr < 1e-12, `${row.label}: S^2=I err ${row.signSqErr}`)
    assert(row.g5HermiticityErr < 1e-12, `${row.label}: gamma_5-Hermiticity err ${row.g5HermiticityErr}`)
    assert(row.gwRelationErr < 1e-12, `${row.label}: GW err ${row.gwRelationErr}`)
    assert(row.gammaHat5SqErr < 1e-12, `${row.label}: gamma_hat_5^2=I err ${row.gammaHat5SqErr}`)
    assert(row.modifiedChiralErr < 1e-12, `${row.label}: D_ov gamma_hat_5 + gamma_5 D_ov err ${row.modifiedChiralErr}`)
    assert(
      Math.abs(row.indexTraceVal - row.expectedQTop) < 1e-11,
      `${row.label}: indexTraceVal=${row.indexTraceVal} != Q_top=${row.expectedQTop}`,
    )
    assert(row.indexInteger === row.expectedQTop, `${row.label}: indexInteger mismatch`)
    assert(
      row.zeroModeChiralityMaxErr < 1e-10,
      `${row.label}: zero-mode chirality eigenvalue err ${row.zeroModeChiralityMaxErr} >= 1e-10`,
    )
    assert(
      row.zeroModeNPlus + row.zeroModeNMinus === row.zeroModeCount,
      `${row.label}: n_+ + n_- = ${row.zeroModeNPlus + row.zeroModeNMinus} != zeroModeCount=${row.zeroModeCount}`,
    )
    assert(
      row.zeroModeNPlus - row.zeroModeNMinus === row.expectedQTop,
      `${row.label}: zero mode n_+ - n_- = ${row.zeroModeNPlus - row.zeroModeNMinus} != ${row.expectedQTop}`,
    )
    const expPair = expectedZeroModes[row.label]
    if (expPair !== undefined) {
      assert(
        row.zeroModeNPlus === expPair[0] && row.zeroModeNMinus === expPair[1],
        `${row.label}: expected (n_+, n_-) = (${expPair[0]}, ${expPair[1]}), got (${row.zeroModeNPlus}, ${row.zeroModeNMinus})`,
      )
      assert(
        row.zeroModeCount === expPair[0] + expPair[1],
        `${row.label}: expected zeroModeCount=${expPair[0] + expPair[1]}, got ${row.zeroModeCount}`,
      )
    }
    maxGwErr = Math.max(maxGwErr, row.gwRelationErr)
    maxG5HErr = Math.max(maxG5HErr, row.g5HermiticityErr)
    maxGh5SqErr = Math.max(maxGh5SqErr, row.gammaHat5SqErr)
    maxModChiralErr = Math.max(maxModChiralErr, row.modifiedChiralErr)
    maxZeroModeChirErr = Math.max(maxZeroModeChirErr, row.zeroModeChiralityMaxErr)
  }
  const tsQZero = probeD4OverlapInstanton({ m01: 0, m23: 0 })
  assert(
    tsQZero.zeroModeCount === 4 && tsQZero.zeroModeNPlus === 2 && tsQZero.zeroModeNMinus === 2,
    `TS d4_u1_q_zero expected (2, 2) across 4 zero modes, got (${tsQZero.zeroModeNPlus}, ${tsQZero.zeroModeNMinus}) / ${tsQZero.zeroModeCount}`,
  )
  assert(
    tsQZero.zeroModeChiralityMaxErr < 1e-10,
    `TS d4_u1_q_zero chirality err ${tsQZero.zeroModeChiralityMaxErr} >= 1e-10`,
  )
  logGate(
    'COLG-1',
    'Live 4D D_4 Neuberger Overlap GW Algebra and Exact Integer Atiyah-Singer Index',
    `${rs.overlapInstantonAudits.length} backgrounds (U(1) Q in {-1,0,+1}${ALLOW_SMOKE ? '' : ' + SU(2) Q in {-2,0,+2}'}, d4_u1_q_zero=(2,2)), max GW err=${maxGwErr.toExponential(2)}, g5H=${maxG5HErr.toExponential(2)}, gh5^2=${maxGh5SqErr.toExponential(2)}, chirErr=${maxZeroModeChirErr.toExponential(2)}`,
    t1,
  )

  // ===============================================================================================
  // GATE 2: LIVE LUSCHER CHIRAL FERMION MEASURE BERRY CURVATURE & ANOMALY CANCELLATION
  // ===============================================================================================
  const t2 = performance.now()
  const l2_3450 = rs.luscherBerry2d.find((r) => r.label === '2d_3450_anomaly_free')
  const l2_w1 = rs.luscherBerry2d.find((r) => r.label === '2d_single_weyl_anomalous')
  const l2_3440 = rs.luscherBerry2d.find((r) => r.label === '2d_3440_anomalous')
  const l2_vec = rs.luscherBerry2d.find((r) => r.label === '2d_vector_dirac_pair')
  assert(l2_3450 && l2_w1 && l2_3440 && l2_vec, 'All 4 2D Luscher sets present')
  assert(Math.abs(l2_3450.berryCurvatureRe) < 1e-11, `2D 3-4-5-0 must cancel: ${l2_3450.berryCurvatureRe}`)
  assert(Math.abs(l2_vec.berryCurvatureRe) < 1e-12, `2D vector pair must cancel: ${l2_vec.berryCurvatureRe}`)
  assert(Math.abs(l2_w1.berryCurvatureRe) > 1.0, `2D single Weyl must be nonzero: ${l2_w1.berryCurvatureRe}`)
  assert(Math.abs(l2_3440.berryCurvatureRe) > 10.0, `2D 3-4-4-0 must be nonzero: ${l2_3440.berryCurvatureRe}`)
  assert(l2_w1.bargmannRelErr < 1e-5, `2D Bargmann plaquette mismatch: ${l2_w1.bargmannRelErr}`)

  const l4_sm16 = rs.luscherBerry4d.find((r) => r.label === '4d_sm16_anomaly_free')
  const l4_sm15 = rs.luscherBerry4d.find((r) => r.label === '4d_sm15_anomalous_missing_eR')
  const l4_w1 = rs.luscherBerry4d.find((r) => r.label === '4d_single_weyl_anomalous')
  const l4_vec = rs.luscherBerry4d.find((r) => r.label === '4d_vector_dirac_pair')
  assert(l4_sm16 && l4_sm15 && l4_w1 && l4_vec, 'All 4 4D Luscher sets present')
  assert(Math.abs(l4_sm16.anomalyCocycleRe) < 1e-12, `4D SM16 cocycle must cancel: ${l4_sm16.anomalyCocycleRe}`)
  assert(Math.abs(l4_sm15.anomalyCocycleRe) > 0.5, `4D SM15 anomalous cocycle must be nonzero: ${l4_sm15.anomalyCocycleRe}`)
  assert(Math.abs(l4_w1.anomalyCocycleRe) > 0.5, `4D single Weyl cocycle must be nonzero: ${l4_w1.anomalyCocycleRe}`)
  assert(Math.abs(l4_vec.berryCurvatureRe) < 1e-13, `4D vector Dirac must cancel non-perturbatively: ${l4_vec.berryCurvatureRe}`)
  assert(l4_sm15.bargmannRelErr < 1e-5, `4D SM15 Bargmann plaquette mismatch: ${l4_sm15.bargmannRelErr}`)
  const smSuppressionRatio = Math.abs(l4_sm15.anomalyCocycleRe) / Math.max(Math.abs(l4_sm16.anomalyCocycleRe), 1e-18)
  assert(smSuppressionRatio > 1e11, `4D SM16/SM15 suppression ratio too low: ${smSuppressionRatio}`)
  logGate(
    'COLG-2',
    'Live 2D and 4D D_4 Luscher Berry Curvature Anomaly Cancellation vs Obstruction',
    `2D 3-4-5-0=${l2_3450.berryCurvatureRe.toExponential(2)} vs Weyl=${l2_w1.berryCurvatureRe.toFixed(4)}; 4D SM16=${l4_sm16.anomalyCocycleRe.toExponential(2)} vs SM15=${l4_sm15.anomalyCocycleRe.toFixed(4)} (ratio=${smSuppressionRatio.toExponential(2)}, Bargmann relErr=${l4_sm15.bargmannRelErr.toExponential(2)})`,
    t2,
  )

  // ===============================================================================================
  // GATE 3: DYNAMICALLY GAUGED SU(2) x Spin(7) SMG HMC & < 1e-9 TS <-> RUST CROSS-PARITY
  // ===============================================================================================
  const t3 = performance.now()
  assert(rs.gaugedHmcIntegrity.gaugeForceMaxRelErr < 1e-6, 'Analytic gauge force FD err < 1e-6')
  assert(rs.gaugedHmcIntegrity.rotorForceMaxRelErr < 1e-6, 'Analytic rotor force FD err < 1e-6')
  assert(rs.gaugedHmcIntegrity.reversibilityMaxErr < 1e-12, 'Symplectic reversibility err < 1e-12')
  assert(rs.gaugedHmcIntegrity.reversibilityDeltaH < 1e-10, 'Symplectic reversibility dH < 1e-10')
  assert(rs.gaugedHmcIntegrity.schurVsDenseRelErr < 1e-12, 'Schur vs dense LU err < 1e-12')

  const allEnsembles: readonly SmgEnsembleReport[] = [
    ...rs.gaugedSmg4x4Quenched,
    ...rs.gaugedSmg4x4Unquenched,
    ...rs.gaugedSmg2x2x2Unquenched,
    rs.goltermanShamirControls.higgsBrokenPhase,
    rs.goltermanShamirControls.explicitBreakPhase,
  ]
  for (const ens of allEnsembles) {
    assert(ens.kramersNegDetCount === 0, `${ens.label}: Kramers negative determinant count ${ens.kramersNegDetCount}`)
    assert(ens.kramersMaxImagRatio < 1e-11, `${ens.label}: Kramers imag ratio ${ens.kramersMaxImagRatio}`)
    assert(ens.acceptRate >= 0.75, `${ens.label}: low HMC acceptRate ${ens.acceptRate}`)
    assert(ens.tauIntChi28 >= 0.5 && Number.isFinite(ens.tauIntChi28), `${ens.label}: invalid tau_int`)
  }

  const u0 = rs.gaugedSmg4x4Unquenched.find((r) => Math.abs(r.gSmg - 0.0) < 1e-9)
  const q0 = rs.gaugedSmg4x4Quenched.find((r) => Math.abs(r.gSmg - 0.0) < 1e-9)
  const u25 = rs.gaugedSmg4x4Unquenched.find((r) => Math.abs(r.gSmg - 2.5) < 1e-9)
  const u30 = rs.gaugedSmg4x4Unquenched.find((r) => Math.abs(r.gSmg - 3.0) < 1e-9)
  assert(u0 && q0 && u25 && u30, '4x4 gauged SMG sweep rows present')
  assert(u0.plaquette - q0.plaquette > 0.15, `Dynamical fermion gauge stiffening absent: ${u0.plaquette} vs ${q0.plaquette}`)
  assert(u30.m2fSinglet > 4.0 * u0.m2fSinglet, `2f singlet mass gap did not open: ${u30.m2fSinglet} vs ${u0.m2fSinglet}`)
  assert(u30.m4f > 6.0 * u0.m4f, `4f quartet mass gap did not open: ${u30.m4f} vs ${u0.m4f}`)
  assert(u30.chi28 < 1.2, `SMG chi_28 at g=3.0 too large: ${u30.chi28}`)
  assert(
    rs.goltermanShamirControls.higgsBrokenPhase.chi28 > 2.5 * u25.chi28,
    `Golterman-Shamir Higgs chi_28=${rs.goltermanShamirControls.higgsBrokenPhase.chi28} must exceed SMG chi_28=${u25.chi28}`,
  )
  assert(
    rs.goltermanShamirControls.explicitBreakPhase.active4Min > 0.18 &&
      rs.goltermanShamirControls.explicitBreakPhase.orth24Max < 0.03,
    'Explicit m_break=0.6 must activate the 4 Gamma_1 Fano channels cleanly',
  )

  // Live independent TS <-> Rust parity across all 20 micro-benchmark observables
  const tsBench = runParityMicroBenchmark()
  const rsBench = rs.parityMicroBenchmark
  const PARITY_TOL = 1e-9
  assertClose(tsBench.d4QPlus1Index, rsBench.d4QPlus1Index, PARITY_TOL, 'd4QPlus1Index')
  assert(tsBench.d4QPlus1GwErr < 1e-12 && rsBench.d4QPlus1GwErr < 1e-12, 'd4QPlus1GwErr < 1e-12')
  assertClose(tsBench.d4QPlus1MinHwEig, rsBench.d4QPlus1MinHwEig, PARITY_TOL, 'd4QPlus1MinHwEig')
  assertClose(tsBench.d4QMinus1Index, rsBench.d4QMinus1Index, PARITY_TOL, 'd4QMinus1Index')
  assertClose(tsBench.d4QZeroIndex, rsBench.d4QZeroIndex, PARITY_TOL, 'd4QZeroIndex')
  assertClose(tsBench.luscher2dWeyl1Re, rsBench.luscher2dWeyl1Re, PARITY_TOL, 'luscher2dWeyl1Re')
  assertClose(tsBench.luscher2d3450Re, rsBench.luscher2d3450Re, PARITY_TOL, 'luscher2d3450Re')
  assertClose(tsBench.luscher4dWeyl1Cocycle, rsBench.luscher4dWeyl1Cocycle, PARITY_TOL, 'luscher4dWeyl1Cocycle')
  assertClose(tsBench.luscher4dSm16Cocycle, rsBench.luscher4dSm16Cocycle, PARITY_TOL, 'luscher4dSm16Cocycle')
  assertClose(tsBench.luscher4dSm15AnomCocycle, rsBench.luscher4dSm15AnomCocycle, PARITY_TOL, 'luscher4dSm15AnomCocycle')
  assertClose(tsBench.smgLogDetRe, rsBench.smgLogDetRe, PARITY_TOL, 'smgLogDetRe')
  assert(tsBench.smgPhaseSinAbs < 1e-11 && rsBench.smgPhaseSinAbs < 1e-11, 'smgPhaseSinAbs < 1e-11')
  assertClose(tsBench.smgPlaquette0, rsBench.smgPlaquette0, PARITY_TOL, 'smgPlaquette0')
  assertClose(tsBench.smgGaugeForce00, rsBench.smgGaugeForce00, PARITY_TOL, 'smgGaugeForce00')
  assertClose(tsBench.smgRotorForce00, rsBench.smgRotorForce00, PARITY_TOL, 'smgRotorForce00')
  assertClose(tsBench.smgPostStepPlaquette, rsBench.smgPostStepPlaquette, PARITY_TOL, 'smgPostStepPlaquette')
  assertClose(tsBench.smgPostStepLogDet, rsBench.smgPostStepLogDet, PARITY_TOL, 'smgPostStepLogDet')
  assertClose(tsBench.smgSigmaMin, rsBench.smgSigmaMin, PARITY_TOL, 'smgSigmaMin')
  assertClose(tsBench.smgC2fDt1, rsBench.smgC2fDt1, PARITY_TOL, 'smgC2fDt1')
  assertClose(tsBench.smgC4fDt1, rsBench.smgC4fDt1, PARITY_TOL, 'smgC4fDt1')

  logGate(
    'COLG-3',
    'Simultaneously Dynamically Gauged SU(2) x Spin(7) SMG HMC and < 1e-9 TS <-> Rust Parity',
    `${allEnsembles.length} ensembles (0 neg dets), g=3.0 m_2f=${u30.m2fSinglet.toFixed(3)}, m_4f=${u30.m4f.toFixed(3)}, chi_28=${u30.chi28.toFixed(3)} vs Higgs=${rs.goltermanShamirControls.higgsBrokenPhase.chi28.toFixed(3)}, 20/20 parity fields < 1e-9`,
    t3,
  )

  // ===============================================================================================
  // GATE 4: RUST HYGIENE, LEAN 4.35.0 STATIC HYGIENE, PRIVATE LEAK SCAN & DOSSIER AUDIT
  // ===============================================================================================
  const t4 = performance.now()
  const cargoTxt = readFileSync(RUST_CARGO, 'utf8')
  const rustTxt = readFileSync(RUST_MAIN, 'utf8')
  assert(rustTxt.includes('#![forbid(unsafe_code)]'), 'Rust forbids unsafe_code')
  assert(rustTxt.includes('#![deny(warnings)]'), 'Rust denies warnings')
  assert(!/\bHashMap\b|\bHashSet\b/.test(rustTxt), 'Rust uses BTreeMap only (no HashMap/HashSet)')
  const depsMatch = cargoTxt.match(/\[dependencies\]([\s\S]*?)(\n\[|$)/)
  assert(depsMatch !== null && depsMatch[1]!.trim() === '', 'Cargo.toml has empty [dependencies]')
  assert(!cargoTxt.includes('[dev-dependencies]'), 'Cargo.toml has no [dev-dependencies]')
  const rustMtime = statSync(RUST_MAIN).mtimeMs
  assert(statSync(primaryJsonPath).mtimeMs >= rustMtime - 2000, 'Primary JSON artifact is fresh vs main.rs')

  assert(existsSync(LEAN_PATH), 'Lean module exists')
  const leanRaw = readFileSync(LEAN_PATH, 'utf8')
  const leanLines = leanRaw.split('\n')
  assert(leanLines[0]?.trim() === 'module', 'Lean line 1 is module')
  const first60 = leanLines.slice(0, 60).join('\n')
  assert(first60.includes('Scope:'), 'Lean top 60 lines include Scope:')
  assert(first60.includes('Does not prove:'), 'Lean top 60 lines include Does not prove:')
  assert(leanRaw.includes('set_option autoImplicit false'), 'Lean sets autoImplicit false')
  assert(leanRaw.includes('@[expose] public section'), 'Lean uses @[expose] public section')

  const leanCode = stripLeanComments(leanRaw)
  for (const banned of [
    /\bsorry\b/,
    /\badmit\b/,
    /\baxiom\b/,
    /\bopaque\b/,
    /\bnative_decide\b/,
    /\bunsafe\b/,
    /\bimplemented_by\b/,
    /\bopen\s+Classical\b/,
    /^import\s+Mathlib\s*$/m,
    /^\s*(?:private\s+|protected\s+)?lemma\s+/m,
  ]) {
    assert(!banned.test(leanCode), `Lean hygiene bans ${banned.source}`)
  }

  const publicTheorems = [...leanCode.matchAll(/^theorem\s+([A-Za-z0-9_']+)/gm)].map((m) => m[1]!)
  const expectedTheorems = [
    'thm_colg_overlap_ginsparg_wilson_and_luscher_chiral_algebra',
    'thm_colg_atiyah_singer_index_trace_and_mode_pairing',
    'thm_colg_luscher_berry_curvature_antisymmetry_reality_and_anomaly_cancellation',
    'thm_colg_gauged_su2_kramers_positivity_and_wilson_plaquette_invariance',
    'thm_colg_gauged_symplectic_hmc_reversibility_and_smg_bilinear_protection',
  ]
  assert(
    publicTheorems.length === 5 && expectedTheorems.every((t) => publicTheorems.includes(t)),
    `Lean declares exact 5 public thm_colg_* theorems (got ${publicTheorems.join(', ')})`,
  )

  const privateRules: readonly RegExp[] = [
    /\/(Users|home)\/[A-Za-z0-9._-]+\//,
    /\b[A-Za-z0-9][A-Za-z0-9-]*-[A-Za-z0-9-]*\.local\b/,
    /\bnote\/project\//,
    /\bbase\/crew\//,
    /\btask\/term\//,
    /\b[A-Za-z0-9_-]+\.worktree\//,
  ]
  const filesToScan = [TS_ENGINE_PATH, RUST_CARGO, RUST_MAIN, LEAN_PATH, THIS_PATH, NOTE_PATH]
  assert(existsSync(NOTE_PATH), 'Dossier note exists')
  for (const fp of filesToScan) {
    const txt = readFileSync(fp, 'utf8')
    for (const rule of privateRules) {
      assert(!rule.test(txt), `Private leak rule ${rule.source} matched in ${fp}`)
    }
  }

  const tsTxt = readFileSync(TS_ENGINE_PATH, 'utf8')
  const thisTxt = readFileSync(THIS_PATH, 'utf8')
  const mathRandRe = new RegExp('\\bMath' + '\\.' + 'random\\b')
  assert(!mathRandRe.test(tsTxt) && !mathRandRe.test(thisTxt), 'Zero unseeded host randomness')

  const noteTxt = readFileSync(NOTE_PATH, 'utf8')
  assert(!/[—–;]/.test(noteTxt), 'Dossier contains zero em-dashes, en-dashes, or semicolons')
  assert(!/[—–]/.test(rustTxt), 'Rust source contains zero em-dashes or en-dashes')
  assert(!/[—–]/.test(tsTxt), 'TypeScript engine contains zero em-dashes or en-dashes')
  assert(!noteTxt.includes('O(eps^5)'), 'Dossier uses O(q^5 eps^3) rather than O(eps^5)')
  assert(noteTxt.includes('O(q^5 eps^3)'), 'Dossier documents O(q^5 eps^3) finite-field scaling')
  assert(!/\b(FP-\d+|IMP-\d+|WP-\d+)\b/.test(noteTxt), 'Dossier contains zero internal tracking IDs')
  for (const line of noteTxt.split('\n')) {
    if (line.startsWith('#')) {
      assert(!line.includes(','), `Dossier heading contains comma: ${line}`)
    }
  }
  for (const thm of expectedTheorems) {
    assert(noteTxt.includes(thm), `Dossier references Lean theorem ${thm}`)
  }
  logGate(
    'COLG-4',
    'Rust Hygiene, Lean 4.35.0 Static Hygiene (5 Headlines), Leak Scan, and Dossier Audit',
    `0 deps, 0 unsafe, 5/5 thm_colg_* headlines, 0 forbidden tokens, 0 private leaks across ${filesToScan.length} files`,
    t4,
  )

  // ===============================================================================================
  // GATE 5: 10/10 LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS KILLED VIA runMutantSuite
  // ===============================================================================================
  const t5 = performance.now()
  const mutants: readonly MutantCase[] = [
    {
      id: 'COLG-M01',
      name: 'corrupted_sign_eigenvalue_breaks_gw_and_gamma_hat5',
      description: 'Perturbing one eigenvalue of sgn(H_W) from 1 to 0.85 destroys the GW relation and gamma_hat_5^2 = I',
      run: () => {
        const bad = probeD4OverlapInstanton({ m01: 1, m23: -1, corruptSignEig: true })
        assertNumericMutantRejected(bad.gwRelationErr, 0.0, 1e-3, 'COLG-M01-gw')
        assertNumericMutantRejected(bad.gammaHat5SqErr, 0.0, 1e-3, 'COLG-M01-gh5')
      },
    },
    {
      id: 'COLG-M02',
      name: 'positive_mass_kills_4d_d4_instanton_index',
      description: 'Replacing supercritical overlap mass m0 = +1 with subcritical m0 = -1 collapses the Q = +1 index to 0',
      run: () => {
        const bad = probeD4OverlapInstanton({ m01: 1, m23: -1, m0: -1.0, resolveZeroModes: false })
        assertNumericMutantRejected(bad.indexTraceVal, 1.0, 0.1, 'COLG-M02-idx')
      },
    },
    {
      id: 'COLG-M03',
      name: 'corrupted_backward_hopping_breaks_hw_hermiticity',
      description: 'Flipping backward Dirac hopping sign on D_4 destroys exact H_W Hermiticity (and therefore gamma_5-Hermiticity of D_W)',
      run: () => {
        const good = probeD4OverlapInstanton({ m01: 1, m23: -1, resolveZeroModes: false })
        assert(good.hwHermiticityErr < 1e-14, `Healthy H_W Hermiticity err=${good.hwHermiticityErr}`)
        const bad = probeD4OverlapInstanton({ m01: 1, m23: -1, corruptBackwardSign: true })
        assertNumericMutantRejected(bad.hwHermiticityErr, 0.0, 1e-2, 'COLG-M03-hwh')
      },
    },
    {
      id: 'COLG-M04',
      name: 'anomalous_2d_3440_destroys_luscher_cancellation',
      description: 'Perturbing 2D 3-4-5-0 to anomalous 3-4-4-0 (3^2 + 4^2 - 4^2 = 9) produces massive Berry curvature obstruction',
      run: () => {
        const bad = probeLuscher2dSet([[1, 3], [1, 4], [-1, 4], [-1, 0]], 4)
        assertNumericMutantRejected(bad.berryRe, 0.0, 1.0, 'COLG-M04-2d')
      },
    },
    {
      id: 'COLG-M05',
      name: 'omitting_eR_from_4d_sm16_triggers_luscher_obstruction',
      description: 'Dropping e_R^+ (Y = +1) from the 16-Weyl SM set breaks 4D D_4 Luscher anomaly cocycle cancellation',
      run: () => {
        const bad = probeLuscher4dCocycleSet(SM15_ANOM_SPECIES)
        const good = probeLuscher4dCocycleSet(SM16_SPECIES)
        assert(Math.abs(good) < 1e-11, `Healthy SM16 cocycle=${good}`)
        assertNumericMutantRejected(bad, 0.0, 0.1, 'COLG-M05-4d')
      },
    },
    {
      id: 'COLG-M06',
      name: 'reversed_bargmann_loop_flips_berry_curvature_sign',
      description: 'Reversing the closed-plaquette Bargmann loop orientation negates the extracted Berry curvature',
      run: () => {
        const bad = probeLuscher2dSet([[1, 1]], 4, true)
        assertNumericMutantRejected(bad.bargmannCurv, bad.berryRe, 0.5, 'COLG-M06-barg')
      },
    },
    {
      id: 'COLG-M07',
      name: 'u2_phase_twist_destroys_gauged_kramers_det_positivity',
      description: 'Adding a U(2) phase twist to temporal gauge links breaks SU(2) pseudo-reality and introduces complex det phase',
      run: () => {
        const bad = probeU2TwistSignProblem(0.45)
        assertMutantRejected(() => bad.maxSinPhase < 1e-6 && bad.minCosPhase > 0.99, 'COLG-M07-u2')
      },
    },
    {
      id: 'COLG-M08',
      name: 'flipped_gauge_fermion_force_sign_fails_fd_parity',
      description: 'Flipping the sign of the unquenched fermion gauge force breaks analytic-vs-FD force parity',
      run: () => {
        const good = probeGaugedSmgForceFdErr({})
        assert(good.gaugeRelErr < 1e-6, `Healthy gauge force FD err=${good.gaugeRelErr}`)
        const bad = probeGaugedSmgForceFdErr({ flipGaugeFermion: true })
        assertNumericMutantRejected(bad.gaugeRelErr, 0.0, 1e-2, 'COLG-M08-gforce')
      },
    },
    {
      id: 'COLG-M09',
      name: 'flipped_rotor_fermion_force_sign_fails_fd_parity',
      description: 'Flipping the sign of the unquenched fermion rotor force breaks analytic-vs-FD rotor force parity',
      run: () => {
        const good = probeGaugedSmgForceFdErr({})
        assert(good.rotorRelErr < 1e-6, `Healthy rotor force FD err=${good.rotorRelErr}`)
        const bad = probeGaugedSmgForceFdErr({ flipRotorFermion: true })
        assertNumericMutantRejected(bad.rotorRelErr, 0.0, 1e-2, 'COLG-M09-rforce')
      },
    },
    {
      id: 'COLG-M10',
      name: 'euler_breaks_reversibility_and_mbreak_lights_fano_bilinears',
      description: 'Non-symplectic Euler destroys HMC reversibility and explicit m_break=0.6 activates all 4 Gamma_1 Fano bilinears',
      run: () => {
        const goodRev = probeGaugedSmgReversibility(false)
        assert(goodRev < 1e-12, `Healthy reversibility err=${goodRev}`)
        const badRev = probeGaugedSmgReversibility(true)
        assertNumericMutantRejected(badRev, 0.0, 1e-3, 'COLG-M10-rev')
        const badBil = probeExplicitBreakBilinears(0.6)
        assertMutantRejected(() => badBil.active4Min < 0.10, 'COLG-M10-bil')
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
    'COLG-5',
    'Live Perturbed-Computation Negative-Control Mutant Suite',
    `${mSummary.killed}/${mSummary.total} live mutants killed (0 survived)`,
    t5,
  )

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(wallMs < MAX_WALL_MS, `Wall budget exceeded: ${wallMs.toFixed(1)} ms >= ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS budget exceeded: ${(rssBytes / 1_048_576).toFixed(1)} MB`)

  console.log(
    `\nALL 5/5 GATES PASSED (mode=${activeMode}) | checks=${checks} | mutants=${mSummary.killed}/${mSummary.total} | wall=${wallMs.toFixed(1)} ms | rss=${(rssBytes / 1_048_576).toFixed(1)} MB`,
  )
}

await main()

export {}
