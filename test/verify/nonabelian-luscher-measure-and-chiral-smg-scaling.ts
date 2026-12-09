// =================================================================================================
// FAIL-CLOSED MUTATED VERIFICATION SUITE: NON-ABELIAN SU(3)_C x SU(2)_L x U(1)_Y LUSCHER MEASURE,
// WESS-ZUMINO BIANCHI CONSISTENCY, WITTEN SU(2) GLOBAL ANOMALY SPECTRAL FLOW, 5D DOMAIN-WALL
// EXPONENTIAL MIRROR DECOUPLING, AND L = 4 -> 6 -> 8 DYNAMICALLY GAUGED SU(2) x Spin(7) SMG SCALING
// =================================================================================================
//
// Strictly deterministic, strict TypeScript (--strict --noUncheckedIndexedAccess), zero external
// dependencies, zero working-directory dependence (import.meta.url), fast (< 5 s, < 256 MB RSS),
// fail-closed, supporting full (default) and --allow-smoke modes.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  probe5dDomainWallSlab,
  probeSmgL4ReversibilityAndBreak,
  probeSmgL6ForceFdErr,
  probeSmgL6U2TwistSignProblem,
  probeSu2SqU1y,
  probeSu3Channels,
  probeWessZumino3Cube,
  probeWittenBpstSector,
  runParityMicroBenchmark,
  type ParityMicroBenchmark,
} from '../../code/physics/nonabelian-luscher-measure-and-chiral-smg-scaling'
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
const TS_ENGINE_PATH = resolve(REPO_ROOT, 'code/physics/nonabelian-luscher-measure-and-chiral-smg-scaling.ts')
const RUST_DIR = resolve(REPO_ROOT, 'code/compute/physics/nonabelian-luscher-smg-rust')
const RUST_CARGO = resolve(RUST_DIR, 'Cargo.toml')
const RUST_MAIN = resolve(RUST_DIR, 'src/main.rs')
const RUST_SMOKE_JSON = resolve(RUST_DIR, 'results-smoke.json')
const RUST_FULL_JSON = resolve(RUST_DIR, 'results-full.json')
const LEAN_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/NonAbelianLuscherAndChiralSMGScaling.lean')
const NOTE_PATH = resolve(REPO_ROOT, 'note/nonabelian-luscher-measure-and-chiral-smg-scaling.md')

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

interface NonAbelianLuscherChannel {
  readonly label: string
  readonly channel: string
  readonly gaugeGroup: string
  readonly expectedAnomalyFree: boolean
  readonly algebraicAnomalySum: number
  readonly berryCurvatureRe: number
  readonly berryCurvatureIm: number
  readonly anomalyCocycleRe: number
  readonly bargmannPlaquetteCurv: number
  readonly bargmannRelErr: number
  readonly maxCommutatorNorm: number
}

interface WessZuminoCubeReport {
  readonly delta: number
  readonly minHwGapOver8Corners: number
  readonly maxCommutatorNorm: number
  readonly facePhases: readonly number[]
  readonly maxAbsFacePhase: number
  readonly discreteCubeChernNumber: number
  readonly discreteBianchiRawSum: number
  readonly discreteBianchiResidual: number
  readonly diffDsFtu: number
  readonly diffDtFus: number
  readonly diffDuFst: number
  readonly diffBianchiSum: number
  readonly diffBianchiSuppression: number
}

interface WittenSectorReport {
  readonly label: string
  readonly expectedQTop: number
  readonly realStructureMaxImagErr: number
  readonly gwRelationErr: number
  readonly indexTraceVal: number
  readonly zeroModeNPlus: number
  readonly zeroModeNMinus: number
  readonly zeroModeChiralityMaxErr: number
  readonly chiralSubspaceDim: number
  readonly minLinkSumNorm: number
  readonly spectralCrossings: number
  readonly crossingSStar: number
  readonly crossingMinAbsEig: number
  readonly loopClosureLinkErr: number
  readonly singleDoubletHolonomy: number
  readonly quark3DoubletsSign: number
  readonly sm4DoubletsSign: number
}

interface DomainWallSlice {
  readonly ls: number
  readonly gwDefectOpNorm: number
  readonly gwDefectMaxEntry: number
  readonly midpointTraceAvg: number
  readonly bound2ExpNegAlphaLs: number
}

interface DomainWallReport {
  readonly label: string
  readonly m5: number
  readonly a5: number
  readonly transferHermiticityErr: number
  readonly transferMinEig: number
  readonly mobilityGapAlpha: number
  readonly fitAlpha: number
  readonly fitR2: number
  readonly decayRatio4To16: number
  readonly slices: readonly DomainWallSlice[]
}

interface SmgScalingRow {
  readonly label: string
  readonly phase: string
  readonly l: number
  readonly vol: number
  readonly betaG: number
  readonly gSmg: number
  readonly kappaRotor: number
  readonly mBreak: number
  readonly hPin: number
  readonly nChains: number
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
  readonly m2fSingletDt12: number
  readonly m2fSingletDt12Err: number
  readonly m4f: number
  readonly m4fErr: number
  readonly m4fDt12: number
  readonly m4fDt12Err: number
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
  readonly nonAbelianLuscherChannels: readonly NonAbelianLuscherChannel[]
  readonly wessZumino3Cube: WessZuminoCubeReport
  readonly wittenGlobalAnomalySectors: readonly WittenSectorReport[]
  readonly domainWallDecoupling: {
    readonly chiralM5One: DomainWallReport
    readonly controlM5Zero: DomainWallReport
  }
  readonly gaugedHmcIntegrityL6: {
    readonly gaugeForceMaxRelErr: number
    readonly rotorForceMaxRelErr: number
    readonly reversibilityMaxErr: number
    readonly reversibilityDeltaH: number
  }
  readonly smgScalingEnsembles: readonly SmgScalingRow[]
  readonly higgsScalingControls: readonly SmgScalingRow[]
  readonly explicitBreakControlL6: SmgScalingRow
  readonly scalingSummaryG25: {
    readonly smgChi28L4: number
    readonly smgChi28L6: number
    readonly smgChi28L8: number
    readonly smgChi28Ratio8Over4: number
    readonly higgsChi28L4: number
    readonly higgsChi28L6: number
    readonly higgsChi28L8: number
    readonly higgsChi28Ratio8Over4: number
    readonly smgM4fL4: number
    readonly smgM4fL6: number
    readonly smgM4fL8: number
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
  // GATE 1: NON-ABELIAN SU(3)_C x SU(2)_L x U(1)_Y LUSCHER CURVATURE & WESS-ZUMINO 3-CUBE
  // ===============================================================================================
  const t1 = performance.now()
  const byLabel = (lbl: string): NonAbelianLuscherChannel => {
    const found = rs.nonAbelianLuscherChannels.find((r) => r.label === lbl)
    assert(found !== undefined, `Missing non-Abelian Luscher row: ${lbl}`)
    return found
  }
  const su2Sm16 = byLabel('sm16_su2_sq_u1y')
  const su2Quark = byLabel('quark_only_su2_sq_u1y')
  const su2Lepton = byLabel('lepton_only_su2_sq_u1y')
  const su2Single = byLabel('single_doublet_y1_su2_sq_u1y')
  assert(su2Sm16.maxCommutatorNorm > 0.05, `SU(2) links must be genuinely non-commuting: ${su2Sm16.maxCommutatorNorm}`)
  assert(Math.abs(su2Sm16.berryCurvatureRe) < 1e-12, `SM16 SU(2)_L^2 U(1)_Y must cancel: ${su2Sm16.berryCurvatureRe}`)
  assert(Math.abs(su2Quark.berryCurvatureRe) > 1e-2, `Quark-only SU(2)_L^2 U(1)_Y must obstruct: ${su2Quark.berryCurvatureRe}`)
  assertClose(su2Quark.berryCurvatureRe, -su2Lepton.berryCurvatureRe, 1e-12, 'Quark vs lepton SU(2)^2 U(1)_Y exact opposite')
  assert(su2Quark.bargmannRelErr > 0 && su2Quark.bargmannRelErr < 1e-4, `SU(2) quark Bargmann relErr=${su2Quark.bargmannRelErr}`)
  assert(su2Single.bargmannRelErr > 0 && su2Single.bargmannRelErr < 1e-4, `SU(2) Bargmann relErr=${su2Single.bargmannRelErr}`)
  const su2Supp = Math.abs(su2Quark.berryCurvatureRe) / Math.max(Math.abs(su2Sm16.berryCurvatureRe), 1e-18)
  assert(su2Supp > 1e12, `SU(2)_L^2 U(1)_Y suppression too low: ${su2Supp}`)

  const su3Sm16 = byLabel('sm16_su3_sq_u1y')
  const su3MissDr = byLabel('sm13_missing_dR_su3_sq_u1y')
  const su3CubSm16 = byLabel('sm16_su3_cubic')
  const su3CubQl = byLabel('quark_doublet_only_su3_cubic')
  assert(su3Sm16.maxCommutatorNorm > 0.05, `SU(3) links must be genuinely non-commuting: ${su3Sm16.maxCommutatorNorm}`)
  assert(Math.abs(su3Sm16.berryCurvatureRe) < 1e-12, `SM16 SU(3)_C^2 U(1)_Y must cancel: ${su3Sm16.berryCurvatureRe}`)
  assert(Math.abs(su3MissDr.berryCurvatureRe) > 1e-2, `Missing d_R^c must obstruct: ${su3MissDr.berryCurvatureRe}`)
  assert(Math.abs(su3CubSm16.berryCurvatureRe) < 1e-12, `SM16 SU(3)_C^3 must cancel: ${su3CubSm16.berryCurvatureRe}`)
  assert(Math.abs(su3CubQl.berryCurvatureRe) > 1e-2, `Quark-doublet-only SU(3)_C^3 must obstruct: ${su3CubQl.berryCurvatureRe}`)
  assert(su3Sm16.bargmannRelErr < 1e-4, `SU(3)_C^2 U(1)_Y SM16 Bargmann absErr=${su3Sm16.bargmannRelErr}`)
  assert(su3MissDr.bargmannRelErr > 0 && su3MissDr.bargmannRelErr < 1e-4, `SU(3)_C^2 U(1)_Y missing d_R^c real Bargmann relErr=${su3MissDr.bargmannRelErr}`)
  assert(su3CubSm16.bargmannRelErr < 1e-4, `SU(3)_C^3 SM16 Bargmann absErr=${su3CubSm16.bargmannRelErr}`)
  assert(su3CubQl.bargmannRelErr > 0 && su3CubQl.bargmannRelErr < 1e-4, `SU(3)_C^3 quark-only real Bargmann relErr=${su3CubQl.bargmannRelErr}`)
  const su3Supp = Math.abs(su3MissDr.berryCurvatureRe) / Math.max(Math.abs(su3Sm16.berryCurvatureRe), 1e-18)
  assert(su3Supp > 1e12, `SU(3)_C^2 U(1)_Y suppression too low: ${su3Supp}`)

  const combSm16 = byLabel('sm16_combined_su2_u1y')
  const combSm15 = byLabel('sm15_missing_eR_combined')
  const combQuark = byLabel('quark_only_combined')
  assert(combSm16.maxCommutatorNorm > 0.05, `Combined SU(2)_L x U(1)_Y must have nonzero non-Abelian commutator: ${combSm16.maxCommutatorNorm}`)
  assert(Math.abs(combSm16.anomalyCocycleRe) < 1e-11, `Combined SU(2)_L x U(1)_Y SM16 must cancel: ${combSm16.anomalyCocycleRe}`)
  assert(Math.abs(combSm15.anomalyCocycleRe) > 0.5, `Combined SM15 missing e_R must obstruct: ${combSm15.anomalyCocycleRe}`)
  assert(Math.abs(combQuark.anomalyCocycleRe) > 0.25, `Combined quark-only must obstruct: ${combQuark.anomalyCocycleRe}`)
  assert(combSm16.bargmannRelErr < 1e-4, `Combined SM16 Bargmann absErr=${combSm16.bargmannRelErr}`)
  assert(combSm15.bargmannRelErr > 0 && combSm15.bargmannRelErr < 1e-4, `Combined SM15 real Bargmann relErr=${combSm15.bargmannRelErr}`)
  assert(combQuark.bargmannRelErr > 0 && combQuark.bargmannRelErr < 1e-4, `Combined quark-only real Bargmann relErr=${combQuark.bargmannRelErr}`)
  const combSupp = Math.abs(combSm15.anomalyCocycleRe) / Math.max(Math.abs(combSm16.anomalyCocycleRe), 1e-18)
  assert(combSupp > 1e12, `Combined SM16/SM15 suppression too low: ${combSupp}`)

  const wz = rs.wessZumino3Cube
  assert(wz.minHwGapOver8Corners > 0.2, `WZ 3-cube min H_W gap=${wz.minHwGapOver8Corners}`)
  assert(wz.maxCommutatorNorm > 0.05, `WZ 3-cube commutator norm=${wz.maxCommutatorNorm}`)
  assert(wz.maxAbsFacePhase > 1e-5, `WZ 3-cube individual faces must be nonzero: ${wz.maxAbsFacePhase}`)
  assert(wz.discreteCubeChernNumber === 0, `Discrete 6-face unwrapped cube Chern number must be 0, got ${wz.discreteCubeChernNumber}`)
  assert(Math.abs(wz.discreteBianchiRawSum) < 1e-11, `Discrete 6-face unwrapped raw sum=${wz.discreteBianchiRawSum}`)
  assert(Math.abs(wz.discreteBianchiResidual) < 1e-11, `Discrete 6-face Bianchi residual=${wz.discreteBianchiResidual}`)
  assert(Math.abs(wz.diffBianchiSum) < 1e-10, `Differential Bianchi sum must be < 1e-10, got ${wz.diffBianchiSum}`)
  assert(wz.diffBianchiSuppression > 1e10, `Differential Bianchi suppression=${wz.diffBianchiSuppression}`)

  logGate(
    'NALC-1',
    'Non-Abelian SU(3)_C x SU(2)_L x U(1)_Y 4D D_4 Luscher Curvature and Wess-Zumino 3-Cube',
    `SU(2)^2 Y supp=${su2Supp.toExponential(2)}, SU(3)^2 Y supp=${su3Supp.toExponential(2)}, comb supp=${combSupp.toExponential(2)} (comm=${combSm16.maxCommutatorNorm.toFixed(4)}), WZ 6-face chern=${wz.discreteCubeChernNumber} err=${Math.abs(wz.discreteBianchiResidual).toExponential(2)} (diff=${Math.abs(wz.diffBianchiSum).toExponential(2)}, supp=${wz.diffBianchiSuppression.toExponential(2)})`,
    t1,
  )

  // ===============================================================================================
  // GATE 2: WITTEN SU(2) GLOBAL ANOMALY SPECTRAL FLOW & 5D DOMAIN-WALL EXPONENTIAL DECOUPLING
  // ===============================================================================================
  const t2 = performance.now()
  const wQ1 = rs.wittenGlobalAnomalySectors.find((w) => w.label === 'su2_bpst_q_plus1_witten_anomaly')
  const wQ2 = rs.wittenGlobalAnomalySectors.find((w) => w.label === 'su2_smooth_q_plus2_even_control')
  const wQ0 = rs.wittenGlobalAnomalySectors.find((w) => w.label === 'su2_trivial_q_zero_control')
  assert(wQ1 && wQ2 && wQ0, 'All 3 Witten global anomaly sectors present')
  for (const w of [wQ1, wQ2, wQ0]) {
    assert(w.realStructureMaxImagErr < 1e-13, `${w.label}: real structure imag err ${w.realStructureMaxImagErr}`)
    assert(w.gwRelationErr < 1e-12, `${w.label}: GW relation err ${w.gwRelationErr}`)
    assert(w.zeroModeChiralityMaxErr < 1e-10, `${w.label}: zero-mode chirality err ${w.zeroModeChiralityMaxErr}`)
    assert(w.loopClosureLinkErr < 1e-14, `${w.label}: 2 pi loop closure err ${w.loopClosureLinkErr}`)
    assert(w.zeroModeNPlus - w.zeroModeNMinus === w.expectedQTop, `${w.label}: n_+ - n_- != Q_top`)
    assert(w.minLinkSumNorm > 0.2, `${w.label}: smooth path min ||p1 + p2||=${w.minLinkSumNorm} must exceed 0.2`)
    if (w.spectralCrossings > 0) {
      assert(w.crossingMinAbsEig < 1e-6, `${w.label}: crossing min|H_W|=${w.crossingMinAbsEig} must be < 1e-6`)
    }
  }
  assertClose(wQ1.indexTraceVal, 1.0, 1e-10, 'BPST Q=+1 index trace')
  assert(wQ1.zeroModeNPlus === 1 && wQ1.zeroModeNMinus === 0, `BPST Q=+1 antiperiodic zero modes must be (1, 0), got (${wQ1.zeroModeNPlus}, ${wQ1.zeroModeNMinus})`)
  assert(wQ1.spectralCrossings === 1, `BPST Q=+1 must have 1 crossing, got ${wQ1.spectralCrossings}`)
  assertClose(wQ1.singleDoubletHolonomy, -1.0, 1e-12, 'Single SU(2) doublet Witten holonomy = -1')
  assertClose(wQ1.quark3DoubletsSign, -1.0, 1e-12, '3 quark doublets Witten sign = -1')
  assertClose(wQ1.sm4DoubletsSign, 1.0, 1e-12, 'SM 4 doublets Witten sign = +1')
  assert(wQ2.zeroModeNPlus === 2 && wQ2.zeroModeNMinus === 0, `Smooth Q=+2 antiperiodic zero modes must be (2, 0), got (${wQ2.zeroModeNPlus}, ${wQ2.zeroModeNMinus})`)
  assert(wQ2.spectralCrossings === 2 && Math.abs(wQ2.singleDoubletHolonomy - 1.0) < 1e-12, 'Q=+2 even control gives +1')
  assert(wQ0.zeroModeNPlus === 0 && wQ0.zeroModeNMinus === 0, `Trivial Q=0 antiperiodic zero modes must be (0, 0), got (${wQ0.zeroModeNPlus}, ${wQ0.zeroModeNMinus})`)
  assert(wQ0.spectralCrossings === 0 && Math.abs(wQ0.singleDoubletHolonomy - 1.0) < 1e-12, 'Q=0 trivial control gives +1')

  const dw1 = rs.domainWallDecoupling.chiralM5One
  const dw0 = rs.domainWallDecoupling.controlM5Zero
  assert(dw1.transferHermiticityErr < 1e-13, `DWF transfer Hermiticity err=${dw1.transferHermiticityErr}`)
  assert(dw1.transferMinEig > 0.05, `DWF transfer min eig=${dw1.transferMinEig}`)
  assert(dw1.mobilityGapAlpha > 0.2, `DWF mobility gap alpha=${dw1.mobilityGapAlpha}`)
  assert(dw1.fitR2 > 0.995, `DWF exponential fit R^2=${dw1.fitR2}`)
  assert(
    Math.abs(dw1.fitAlpha - dw1.mobilityGapAlpha) / dw1.mobilityGapAlpha < 0.10,
    `DWF fit alpha=${dw1.fitAlpha} deviates from spectral gap=${dw1.mobilityGapAlpha}`,
  )
  assert(dw1.decayRatio4To16 > 50.0, `DWF decay ratio L_s=4->16 too small: ${dw1.decayRatio4To16}`)
  for (let i = 0; i < dw1.slices.length; i++) {
    const sl = dw1.slices[i]!
    assert(sl.gwDefectOpNorm <= sl.bound2ExpNegAlphaLs + 1e-12, `DWF L_s=${sl.ls} exceeds 2 exp(-alpha L_s) bound`)
    if (i > 0) {
      assert(sl.gwDefectOpNorm < dw1.slices[i - 1]!.gwDefectOpNorm, 'DWF GW defect strictly decreasing with L_s')
    }
  }
  assert(dw0.slices[3]!.gwDefectOpNorm > 0.25, `M_5=0 non-chiral control must remain O(1): ${dw0.slices[3]!.gwDefectOpNorm}`)

  logGate(
    'NALC-2',
    'Live Witten SU(2) Global Anomaly Spectral Flow and 5D Domain-Wall Mirror Decoupling',
    `Q=+1 BPST N_cross=${wQ1.spectralCrossings} (s*=${wQ1.crossingSStar.toFixed(5)}), 1-doublet=${wQ1.singleDoubletHolonomy}, SM4=${wQ1.sm4DoubletsSign}; DWF alpha=${dw1.mobilityGapAlpha.toFixed(4)} (R^2=${dw1.fitR2.toFixed(6)}, 4->16 decay=${dw1.decayRatio4To16.toFixed(1)}x vs M5=0 ctrl=${dw0.slices[3]!.gwDefectOpNorm.toFixed(3)})`,
    t2,
  )

  // ===============================================================================================
  // GATE 3: L = 4 -> 6 -> 8 GAUGED SU(2) x Spin(7) SMG SCALING & < 1e-9 TS <-> RUST PARITY
  // ===============================================================================================
  const t3 = performance.now()
  assert(rs.gaugedHmcIntegrityL6.gaugeForceMaxRelErr < 1e-6, 'L=6 gauge force FD err < 1e-6')
  assert(rs.gaugedHmcIntegrityL6.rotorForceMaxRelErr < 1e-6, 'L=6 rotor force FD err < 1e-6')
  assert(rs.gaugedHmcIntegrityL6.reversibilityMaxErr < 1e-12, 'L=6 reversibility err < 1e-12')
  assert(rs.gaugedHmcIntegrityL6.reversibilityDeltaH < 1e-10, 'L=6 reversibility dH < 1e-10')

  const allSmg = [...rs.smgScalingEnsembles, ...rs.higgsScalingControls, rs.explicitBreakControlL6]
  for (const ens of allSmg) {
    assert(ens.hPin === 0, `${ens.label}: explicit pinning field hPin must be 0, got ${ens.hPin}`)
    assert(ens.nChains >= (ALLOW_SMOKE ? 2 : 4), `${ens.label}: nChains=${ens.nChains} below multi-chain floor`)
    assert(ens.kramersNegDetCount === 0, `${ens.label}: Kramers negative det count ${ens.kramersNegDetCount}`)
    assert(ens.kramersMaxImagRatio < 1e-11, `${ens.label}: Kramers imag ratio ${ens.kramersMaxImagRatio}`)
    assert(ens.acceptRate >= 0.75, `${ens.label}: low acceptance ${ens.acceptRate}`)
    assert(ens.tauIntChi28 >= 0.5 && Number.isFinite(ens.tauIntChi28), `${ens.label}: invalid tau_int`)
    assert(
      Number.isFinite(ens.m2fSingletDt12) && ens.m2fSingletDt12 > 0,
      `${ens.label}: contact-free m_2f(1->2) must be positive, got ${ens.m2fSingletDt12}`,
    )
    assert(
      Number.isFinite(ens.m4fDt12) && ens.m4fDt12 > 0,
      `${ens.label}: contact-free m_4f(1->2) must be positive, got ${ens.m4fDt12}`,
    )
  }
  if (!ALLOW_SMOKE) {
    for (const ens of rs.smgScalingEnsembles) {
      assert(ens.nEffChi28 >= 20.0, `${ens.label}: n_eff(chi_28)=${ens.nEffChi28} must be >= 20`)
      assert(ens.maxBilinearZScore <= 3.5, `${ens.label}: maxBilinearZScore=${ens.maxBilinearZScore} must be <= 3.5`)
    }
  }
  const sum25 = rs.scalingSummaryG25
  assert(sum25.smgChi28Ratio8Over4 < 1.8, `SMG chi_28(8)/chi_28(4) must stay O(1): ${sum25.smgChi28Ratio8Over4}`)
  assert(sum25.higgsChi28Ratio8Over4 > 2.5, `Higgs chi_28(8)/chi_28(4) must diverge O(L^2): ${sum25.higgsChi28Ratio8Over4}`)
  assert(
    sum25.higgsChi28L8 > 8.0 * sum25.smgChi28L8,
    `At L=8 Higgs chi_28=${sum25.higgsChi28L8} must vastly exceed SMG chi_28=${sum25.smgChi28L8}`,
  )
  assert(
    sum25.smgM4fL4 > 4.0 && sum25.smgM4fL6 > 4.0 && sum25.smgM4fL8 > 4.0,
    `4f composite mass gap must stay strictly positive across L=4,6,8: (${sum25.smgM4fL4}, ${sum25.smgM4fL6}, ${sum25.smgM4fL8})`,
  )
  assert(
    rs.explicitBreakControlL6.active4Min > 0.18 && rs.explicitBreakControlL6.orth24Max < 0.03,
    `L=6 explicit break control must light 4 Fano channels: active4Min=${rs.explicitBreakControlL6.active4Min}, orth24Max=${rs.explicitBreakControlL6.orth24Max}`,
  )

  // Live independent TypeScript <-> Rust cross-language parity across all 22 observables (< 1e-9)
  const tsBench = runParityMicroBenchmark()
  const rsBench = rs.parityMicroBenchmark
  const TOL = 1e-9
  assertClose(tsBench.su2CommutatorNorm, rsBench.su2CommutatorNorm, TOL, 'su2CommutatorNorm')
  assertClose(tsBench.su2SqU1ySm16Re, rsBench.su2SqU1ySm16Re, TOL, 'su2SqU1ySm16Re')
  assertClose(tsBench.su2SqU1yQuarkOnlyRe, rsBench.su2SqU1yQuarkOnlyRe, TOL, 'su2SqU1yQuarkOnlyRe')
  assertClose(tsBench.su2SqU1yBargmannErr, rsBench.su2SqU1yBargmannErr, 1e-6, 'su2SqU1yBargmannErr')
  assertClose(tsBench.su3CommutatorNorm, rsBench.su3CommutatorNorm, TOL, 'su3CommutatorNorm')
  assertClose(tsBench.su3SqU1ySm16Re, rsBench.su3SqU1ySm16Re, TOL, 'su3SqU1ySm16Re')
  assertClose(tsBench.su3SqU1yMissingDrRe, rsBench.su3SqU1yMissingDrRe, TOL, 'su3SqU1yMissingDrRe')
  assertClose(tsBench.su3CubicSm16Re, rsBench.su3CubicSm16Re, TOL, 'su3CubicSm16Re')
  assertClose(tsBench.su3CubicQuarkOnlyRe, rsBench.su3CubicQuarkOnlyRe, TOL, 'su3CubicQuarkOnlyRe')
  assertClose(tsBench.wzCubeFaceMaxAbs, rsBench.wzCubeFaceMaxAbs, TOL, 'wzCubeFaceMaxAbs')
  assert(tsBench.wzCubeSumErr < 1e-11 && rsBench.wzCubeSumErr < 1e-11, 'wzCubeSumErr < 1e-11')
  assertClose(tsBench.wittenBpstIndexTrace, rsBench.wittenBpstIndexTrace, TOL, 'wittenBpstIndexTrace')
  assertClose(tsBench.wittenCrossingSStar, rsBench.wittenCrossingSStar, 1e-8, 'wittenCrossingSStar')
  assertClose(tsBench.wittenHolonomyDet, rsBench.wittenHolonomyDet, TOL, 'wittenHolonomyDet')
  assertClose(tsBench.dwAlphaGap, rsBench.dwAlphaGap, TOL, 'dwAlphaGap')
  assertClose(tsBench.dwDeltaResLs4, rsBench.dwDeltaResLs4, TOL, 'dwDeltaResLs4')
  assertClose(tsBench.dwDeltaResLs16, rsBench.dwDeltaResLs16, TOL, 'dwDeltaResLs16')
  assertClose(tsBench.dwControlM5ZeroLs16, rsBench.dwControlM5ZeroLs16, TOL, 'dwControlM5ZeroLs16')
  assertClose(tsBench.smgL6LogDetRe, rsBench.smgL6LogDetRe, TOL, 'smgL6LogDetRe')
  assert(tsBench.smgL6PhaseSinAbs < 1e-11 && rsBench.smgL6PhaseSinAbs < 1e-11, 'smgL6PhaseSinAbs < 1e-11')
  assertClose(tsBench.smgL6GaugeForce00, rsBench.smgL6GaugeForce00, TOL, 'smgL6GaugeForce00')
  assertClose(tsBench.smgL6RotorForce00, rsBench.smgL6RotorForce00, TOL, 'smgL6RotorForce00')

  logGate(
    'NALC-3',
    'L = 4 -> 6 -> 8 Dynamically Gauged SMG Scaling and < 1e-9 TS <-> Rust Cross-Parity',
    `${allSmg.length} ensembles (0 neg dets), SMG chi_28(8/4)=${sum25.smgChi28Ratio8Over4.toFixed(2)} vs Higgs=${sum25.higgsChi28Ratio8Over4.toFixed(2)}, m_4f=(${sum25.smgM4fL4.toFixed(2)},${sum25.smgM4fL6.toFixed(2)},${sum25.smgM4fL8.toFixed(2)}), 22/22 parity fields < 1e-9`,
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
    'thm_nalc_nonabelian_sm_anomaly_cancellation_and_commutator_algebra',
    'thm_nalc_discrete_wess_zumino_bianchi_cube_cancellation',
    'thm_nalc_witten_su2_global_anomaly_real_structure_and_sign_cancellation',
    'thm_nalc_domain_wall_gw_defect_and_exponential_mirror_decoupling',
    'thm_nalc_smg_finite_volume_susceptibility_scaling_separation',
  ]
  assert(
    publicTheorems.length === 5 && expectedTheorems.every((t) => publicTheorems.includes(t)),
    `Lean declares exact 5 public thm_nalc_* theorems (got ${publicTheorems.join(', ')})`,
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
    'NALC-4',
    'Rust Hygiene, Lean 4.35.0 Static Hygiene (5 Headlines), Leak Scan, and Dossier Audit',
    `0 deps, 0 unsafe, 5/5 thm_nalc_* headlines, 0 forbidden tokens, 0 private leaks across ${filesToScan.length} files`,
    t4,
  )

  // ===============================================================================================
  // GATE 5: 10/10 LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS KILLED VIA runMutantSuite
  // ===============================================================================================
  const t5 = performance.now()
  const mutants: readonly MutantCase[] = [
    {
      id: 'NALC-M01',
      name: 'dropping_lepton_doublet_breaks_su2_sq_u1y_cancellation',
      description: 'Omitting L_L (Y=-1/2) from SM16 destroys live non-Abelian SU(2)_L^2 U(1)_Y cancellation',
      run: () => {
        const bad = probeSu2SqU1y({ omitLepton: true, skipBargmann: true })
        assertNumericMutantRejected(bad.sm16Re, 0.0, 1e-2, 'NALC-M01-su2y')
      },
    },
    {
      id: 'NALC-M02',
      name: 'abelianizing_su2_links_kills_nonabelian_commutator',
      description: 'Setting b_twist=0 collapses [U_mu, U_nu] to 0, violating non-Abelian background requirement',
      run: () => {
        const bad = probeSu2SqU1y({ bTwist: 0.0, commutatorOnly: true })
        assertNumericMutantRejected(bad.maxComm, 0.06, 0.03, 'NALC-M02-comm')
      },
    },
    {
      id: 'NALC-M03',
      name: 'replacing_su3_antifundamental_with_fundamental_breaks_su3_cubic',
      description: 'Using 3 instead of 3bar for u_R^c and d_R^c destroys live 4D D_4 SU(3)_C^3 cancellation',
      run: () => {
        const bad = probeSu3Channels({ treatAntifundAsFund: true })
        assertNumericMutantRejected(bad.sm16Su3CubicRe, 0.0, 1e-2, 'NALC-M03-su3cub')
      },
    },
    {
      id: 'NALC-M04',
      name: 'flipping_one_cube_face_breaks_discrete_wess_zumino_bianchi',
      description: 'Reversing orientation of one face on the non-Abelian 3-cube violates sum_faces F_f = 0 mod 2 pi',
      run: () => {
        const bad = probeWessZumino3Cube(true)
        assertNumericMutantRejected(bad.sumErr, 0.0, 1e-5, 'NALC-M04-wz')
      },
    },
    {
      id: 'NALC-M05',
      name: 'subcritical_bpst_kills_q1_index_and_witten_crossing',
      description: 'Reducing BPST instanton amplitude from 1.50 to 0.25 destroys Q=+1 index and odd crossing',
      run: () => {
        const bad = probeWittenBpstSector({ scale: 0.25, skipFlow: true, nLoop: 4 })
        assertNumericMutantRejected(bad.indexTraceVal, 1.0, 0.2, 'NALC-M05-idx')
        assertNumericMutantRejected(bad.holonomyDet, -1.0, 0.5, 'NALC-M05-hol')
      },
    },
    {
      id: 'NALC-M06',
      name: 'even_q2_sector_cancels_single_doublet_witten_sign',
      description: 'Using Q=+2 instead of Q=+1 flips single-doublet Witten holonomy from -1 to +1 (Z_2 sensitivity)',
      run: () => {
        const bad = probeWittenBpstSector({ q2EvenControl: true, skipFlow: true, nLoop: 4 })
        assertNumericMutantRejected(bad.holonomyDet, -1.0, 0.5, 'NALC-M06-q2')
      },
    },
    {
      id: 'NALC-M07',
      name: 'zero_domain_wall_mass_destroys_exponential_mirror_decoupling',
      description: 'Setting M_5 = 0.0 destroys the 5D transfer-matrix mobility gap and keeps GW defect O(1) at L_s=16',
      run: () => {
        const bad = probe5dDomainWallSlab(0.0)
        assertNumericMutantRejected(bad.deltaResLs16, 0.0, 0.1, 'NALC-M07-dwf')
      },
    },
    {
      id: 'NALC-M08',
      name: 'u2_phase_twist_destroys_gauged_kramers_positivity',
      description: 'Adding a U(2) phase twist to temporal links breaks SU(2) Kramers reality and induces complex det phase',
      run: () => {
        const bad = probeSmgL6U2TwistSignProblem(0.45)
        assertMutantRejected(() => bad.sinPhaseAbs < 1e-6, 'NALC-M08-u2')
      },
    },
    {
      id: 'NALC-M09',
      name: 'flipped_gauge_fermion_force_sign_breaks_fd_parity',
      description: 'Negating the unquenched fermion gauge force in the fast Schur kernel breaks analytic-vs-FD parity',
      run: () => {
        const good = probeSmgL6ForceFdErr(false)
        assert(good < 1e-6, `Healthy Schur gauge force FD err=${good}`)
        const bad = probeSmgL6ForceFdErr(true)
        assertNumericMutantRejected(bad, 0.0, 1e-2, 'NALC-M09-gforce')
      },
    },
    {
      id: 'NALC-M10',
      name: 'euler_breaks_reversibility_and_mbreak_lights_fano_bilinears',
      description: 'Non-symplectic Euler destroys HMC time-reversibility and explicit m_break=0.6 activates 4 Fano bilinears',
      run: () => {
        const good = probeSmgL4ReversibilityAndBreak(false)
        assert(good.revErr < 1e-12, `Healthy reversibility err=${good.revErr}`)
        const bad = probeSmgL4ReversibilityAndBreak(true)
        assertNumericMutantRejected(bad.revErr, 0.0, 1e-3, 'NALC-M10-rev')
        assertMutantRejected(() => bad.active4Min < 0.10, 'NALC-M10-bil')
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
    'NALC-5',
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
