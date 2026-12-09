// =================================================================================================
// FAIL-CLOSED MUTATED VERIFICATION SUITE: 4D LATTICE pi_4(SU(2)) WITTEN ANOMALY SPECTRAL FLOW
// AND 4D (3+1D) DYNAMICALLY GAUGED SU(2) x Spin(7) UNQUENCHED CHIRAL SMG HMC
// =================================================================================================
//
// Strictly deterministic, strict TypeScript (--strict --noUncheckedIndexedAccess), zero external
// dependencies, zero working-directory dependence (import.meta.url), fast (< 4.5 s, < 240 MB RSS),
// fail-closed, supporting full (default) and --allow-smoke modes.
//
// Gates:
//   LP4W-1: Explicit 4D D_4 pi_4(SU(2)) = Z_2 Hopf suspension g_W spectral flow, det(O_Witten) = -1,
//           odd Weyl zero crossing, SM 4-doublet cancellation, and Z_2 / Hopf-ablated / identity controls.
//   LP4W-2: 4D (3+1D) dynamically gauged SU(2) x Spin(7) unquenched SMG HMC integrity, zero sign
//           problem (Kramers det >= 0), O(1) SMG vs O(V) unbiased 4D Higgs SSB scaling, contact-free
//           m_2f(1->2) & m_4f(1->2), and explicit Fano breaking control.
//   LP4W-3: Independent TS <-> Rust cross-language parity (< 1e-9) across 28 live 4D observables.
//   LP4W-4: Zero-dependency Rust hygiene, Lean 4.35.0 static hygiene (exact 5 public thm_lp4w_*),
//           private-leak scan, and dossier punctuation & verbatim sync audit.
//   LP4W-5: 10/10 live perturbed-computation negative-control mutants killed via runMutantSuite.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  probe4DExplicitBreakFano,
  probe4DGaugeForceErr,
  probe4DReversibility,
  probe4DStaggeredPlaquetteErr,
  probe4DU2TwistSignProblem,
  probeHopfPoleAndNorm,
  probeOverlapGwBreak,
  probeRealStructureBreak,
  probeWilsonGaugeBreak,
  runParityMicroBenchmark,
  type ParityMicroBenchmark,
} from '../../code/physics/lattice-pi4-witten-and-4d-chiral-smg'
import {
  assertMutantRejected,
  assertNumericMutantRejected,
  runMutantSuite,
  type MutantCase,
} from '../../code/verify/mutant'

const START_MS = performance.now()
const MAX_WALL_MS = 4_500
const MAX_RSS_BYTES = 240 * 1024 * 1024
const ALLOW_SMOKE = process.argv.includes('--allow-smoke')

const THIS_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_PATH), '../..')
const TS_ENGINE_PATH = resolve(REPO_ROOT, 'code/physics/lattice-pi4-witten-and-4d-chiral-smg.ts')
const RUST_DIR = resolve(REPO_ROOT, 'code/compute/physics/lattice-pi4-witten-4d-smg-rust')
const RUST_CARGO = resolve(RUST_DIR, 'Cargo.toml')
const RUST_MAIN = resolve(RUST_DIR, 'src/main.rs')
const RUST_SMOKE_JSON = resolve(RUST_DIR, 'results-smoke.json')
const RUST_FULL_JSON = resolve(RUST_DIR, 'results-full.json')
const LEAN_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/LatticePi4WittenAnd4DChiralSMG.lean')
const NOTE_PATH = resolve(REPO_ROOT, 'note/lattice-pi4-witten-and-4d-chiral-smg.md')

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

interface M0ScanPoint {
  readonly m0: number
  readonly nNegAtMid: number
  readonly qTopAtMid: number
  readonly minAbsHwAtMid: number
}

interface WittenPi4SectorReport {
  readonly label: string
  readonly homotopyDescription: string
  readonly expectedPi4Class: number
  readonly mSteps: number
  readonly maxSpatialGVarFrob: number
  readonly gSouthDistFromId: number
  readonly gNorthDistFromNegId: number
  readonly wilsonActionU0: number
  readonly wilsonActionU1: number
  readonly wilsonActionGaugeDiff: number
  readonly hwSpecGaugeDiff: number
  readonly realStructureMaxImagErr: number
  readonly minLinkLinearNorm: number
  readonly minAbsHwAlongPath: number
  readonly chiralSubspaceDim: number
  readonly minStepOverlapDet: number
  readonly endClosureLogDetAbs: number
  readonly detOWitten: number
  readonly weylZeroCrossings: number
  readonly crossingSStars: readonly number[]
  readonly crossingMinAbsDovEig: number
  readonly singleDoubletSign: number
  readonly quark3DoubletsSign: number
  readonly sm4DoubletsSign: number
}

interface Smg4DEnsembleReport {
  readonly label: string
  readonly phase: string
  readonly dims: readonly [number, number, number, number]
  readonly vol: number
  readonly betaG: number
  readonly gSmg: number
  readonly kappaRotor: number
  readonly hPin: number
  readonly mBreak: number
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
  readonly m2fDt01: number
  readonly m2fDt01Err: number
  readonly m2fDt12: number
  readonly m2fDt12Err: number
  readonly m4fDt01: number
  readonly m4fDt01Err: number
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
  readonly part1Pi4Witten: {
    readonly lattice: string
    readonly m0: number
    readonly m0WindowScan: readonly M0ScanPoint[]
    readonly sectors: readonly WittenPi4SectorReport[]
  }
  readonly part2FourDSmgHmc: {
    readonly integrity4d: {
      readonly lattice: string
      readonly gaugeForceMaxRelErr: number
      readonly rotorForceMaxRelErr: number
      readonly reversibilityMaxErr: number
      readonly reversibilityDeltaH: number
      readonly schurVsDenseRelErr: number
      readonly kramersMaxImagRatio: number
    }
    readonly smgSymmetricScaling4d: readonly Smg4DEnsembleReport[]
    readonly higgsBrokenScaling4d: readonly Smg4DEnsembleReport[]
    readonly explicitBreakControl4d: Smg4DEnsembleReport
    readonly scalingSummary: {
      readonly smgChi28RatioMaxToMinVol: number
      readonly higgsChi28RatioMaxToMinVol: number
      readonly higgsToSmgChi28RatioLargestVol: number
      readonly maxSmgBilinearZScore: number
      readonly minSmgNEffChi28: number
      readonly totalKramersNegDetCount: number
    }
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
  // GATE 1: 4D D_4 EXPLICIT pi_4(SU(2)) = Z_2 LARGE GAUGE TRANSFORMATION & WITTEN SPECTRAL FLOW
  // ===============================================================================================
  const t1 = performance.now()
  const p1 = rs.part1Pi4Witten
  assert(p1.m0WindowScan.length === 9, `Expected 9 m0 window scan points, got ${p1.m0WindowScan.length}`)
  assert(
    p1.m0WindowScan.some((pt) => pt.qTopAtMid === 1),
    'm0 window scan resolves the Q_top = +1 island at s = 0.5',
  )
  const expectedSectorCount = ALLOW_SMOKE ? 4 : 5
  assert(
    p1.sectors.length === expectedSectorCount,
    `Expected ${expectedSectorCount} pi_4 sectors, got ${p1.sectors.length}`,
  )

  const byLabel = new Map(p1.sectors.map((s) => [s.label, s]))
  const primaryNontriv = byLabel.get(ALLOW_SMOKE ? 'pi4_nontrivial_hopf_m8' : 'pi4_nontrivial_hopf_m16')
  assert(primaryNontriv !== undefined, 'Primary nontrivial Hopf pi_4 sector present')

  for (const s of p1.sectors) {
    assert(s.wilsonActionGaugeDiff < 1e-13, `${s.label}: Wilson action gauge invariance`)
    assert(s.hwSpecGaugeDiff < 1e-12, `${s.label}: H_W spectrum gauge invariance`)
    assert(s.realStructureMaxImagErr < 1e-14, `${s.label}: W_8 real structure exact`)
    assert(s.minLinkLinearNorm > 0.7, `${s.label}: min_link_norm=${s.minLinkLinearNorm} > 0.7`)
    assert(s.minAbsHwAlongPath > 0.02, `${s.label}: H_W stays strictly gapped along path`)
    assert(s.chiralSubspaceDim === 512, `${s.label}: chiral subspace dim = 512`)
    assert(s.endClosureLogDetAbs < 1e-11, `${s.label}: O(512) orthogonal closure exact`)
    if (s.expectedPi4Class === 1) {
      assertClose(s.maxSpatialGVarFrob, 2 * Math.SQRT2, 1e-12, `${s.label}: max ||g(x) - g(0)||_F = 2 sqrt(2)`)
      assert(s.gSouthDistFromId < 1e-13, `${s.label}: g(south) = +I`)
      assert(s.gNorthDistFromNegId < 1e-13, `${s.label}: g(north) = -I`)
      assert(s.detOWitten === -1, `${s.label}: det(O_Witten) = -1`)
      assert(s.weylZeroCrossings % 2 === 1, `${s.label}: odd Weyl zero crossings (${s.weylZeroCrossings})`)
      assert(s.crossingMinAbsDovEig < 1e-8, `${s.label}: crossingMinAbsDovEig=${s.crossingMinAbsDovEig} < 1e-8`)
      assert(s.singleDoubletSign === -1, `${s.label}: 1 Weyl doublet flips sign`)
      assert(s.quark3DoubletsSign === -1, `${s.label}: 3 quark doublets flip sign`)
      assert(s.sm4DoubletsSign === 1, `${s.label}: 4 SM doublets cancel (-1)^4 = +1`)
    } else {
      assert(s.detOWitten === 1, `${s.label}: trivial control det(O_Witten) = +1`)
      assert(s.weylZeroCrossings % 2 === 0, `${s.label}: even Weyl zero crossings (${s.weylZeroCrossings})`)
      assert(s.singleDoubletSign === 1, `${s.label}: trivial control single doublet +1`)
    }
  }

  const dbl = byLabel.get('pi4_trivial_double_hopf_staggered')
  assert(dbl !== undefined && dbl.weylZeroCrossings === 2 && dbl.detOWitten === 1, 'Double Hopf gives 2 crossings and +1')
  assert(dbl.crossingMinAbsDovEig < 1e-5, `Double Hopf crossingMinAbsDovEig=${dbl.crossingMinAbsDovEig} < 1e-5`)
  const ablated = byLabel.get('pi4_trivial_hopf_ablated_const')
  assert(
    ablated !== undefined &&
      ablated.maxSpatialGVarFrob > 2.8 &&
      ablated.weylZeroCrossings === 0 &&
      ablated.detOWitten === 1,
    'Hopf-ablated constant-direction control gives 0 crossings and +1',
  )
  logGate(
    'LP4W-1',
    '4D D_4 Explicit pi_4(SU(2)) = Z_2 Large Gauge Transformation & Witten Spectral Flow',
    `g_W det(O)=-1, N_cross=${primaryNontriv.weylZeroCrossings}, min_link=${primaryNontriv.minLinkLinearNorm.toFixed(4)}, crossingMinEig=${primaryNontriv.crossingMinAbsDovEig.toExponential(2)}, g_double N_cross=2 (+1), g_const=0 (+1)`,
    t1,
  )

  // ===============================================================================================
  // GATE 2: LIVE 4D (3+1D) DYNAMICALLY GAUGED SU(2) x Spin(7) UNQUENCHED SMG HMC
  // ===============================================================================================
  const t2 = performance.now()
  const p2 = rs.part2FourDSmgHmc
  const integ = p2.integrity4d
  assert(integ.gaugeForceMaxRelErr < 1e-6, `4D gauge force FD err=${integ.gaugeForceMaxRelErr}`)
  assert(integ.rotorForceMaxRelErr < 1e-6, `4D rotor force FD err=${integ.rotorForceMaxRelErr}`)
  assert(integ.reversibilityMaxErr < 1e-13, `4D leapfrog reversibility err=${integ.reversibilityMaxErr}`)
  assert(integ.reversibilityDeltaH < 1e-12, `4D leapfrog |Delta H|=${integ.reversibilityDeltaH}`)
  assert(integ.schurVsDenseRelErr < 1e-12, `4D Schur vs dense err=${integ.schurVsDenseRelErr}`)
  assert(integ.kramersMaxImagRatio < 1e-11, `4D Kramers max imag ratio=${integ.kramersMaxImagRatio}`)

  const expectedVols = ALLOW_SMOKE ? 2 : 3
  assert(p2.smgSymmetricScaling4d.length === expectedVols, 'SMG 4D volume ladder length matches mode')
  assert(p2.higgsBrokenScaling4d.length === expectedVols, 'Higgs 4D volume ladder length matches mode')
  assert(p2.scalingSummary.totalKramersNegDetCount === 0, 'Zero negative Kramers determinants across all 4D ensembles')

  for (const r of p2.smgSymmetricScaling4d) {
    assert(r.hPin === 0.0 && r.kappaRotor === 0.0 && r.mBreak === 0.0, `${r.label}: unbiased symmetric SMG parameters`)
    assert(r.nChains === 4, `${r.label}: 4 independent hot-start chains`)
    assert(r.acceptRate > 0.70 && r.acceptRate <= 1.0, `${r.label}: HMC acceptance ${r.acceptRate}`)
    assert(r.kramersNegDetCount === 0 && r.kramersMaxImagRatio < 1e-10, `${r.label}: exact Kramers positivity`)
    assert(r.sigmaMin > 0.5, `${r.label}: nonzero spectral gap sigma_min=${r.sigmaMin}`)
    assert(r.m2fDt01 > 1.0 && r.m4fDt01 > 2.0, `${r.label}: positive 2f/4f mass gaps`)
    if (r.dims[3] >= 4) {
      assert(r.m2fDt12 > 1.0 && r.m4fDt12 > 2.0, `${r.label}: positive contact-free m_2f(1->2) & m_4f(1->2)`)
    }
    if (!ALLOW_SMOKE) {
      assert(r.nEffChi28 >= 20.0, `${r.label}: n_eff=${r.nEffChi28} >= 20`)
      assert(r.maxBilinearZScore <= 3.5, `${r.label}: maxBilinearZScore=${r.maxBilinearZScore} <= 3.5`)
    }
  }

  for (const r of p2.higgsBrokenScaling4d) {
    assert(r.hPin === 0.0 && r.kappaRotor >= 1.5 && r.mBreak === 0.0, `${r.label}: unbiased 4D Higgs SSB parameters`)
    assert(r.kramersNegDetCount === 0 && r.kramersMaxImagRatio < 1e-10, `${r.label}: exact Kramers positivity`)
    assert(r.rotorNn > 0.5, `${r.label}: spontaneous 4D rotor ordering rotorNn=${r.rotorNn}`)
  }

  const smgFirst = p2.smgSymmetricScaling4d[0]!
  const smgLast = p2.smgSymmetricScaling4d[p2.smgSymmetricScaling4d.length - 1]!
  const higgsFirst = p2.higgsBrokenScaling4d[0]!
  const higgsLast = p2.higgsBrokenScaling4d[p2.higgsBrokenScaling4d.length - 1]!
  const volFactor = smgLast.vol / smgFirst.vol
  assert(
    p2.scalingSummary.smgChi28RatioMaxToMinVol < 1.35,
    `4D SMG chi_28 stays O(1) across V=${smgFirst.vol}->${smgLast.vol} (ratio=${p2.scalingSummary.smgChi28RatioMaxToMinVol})`,
  )
  assert(
    p2.scalingSummary.higgsChi28RatioMaxToMinVol > 0.72 * volFactor,
    `4D Higgs chi_28 grows O(V) across V=${higgsFirst.vol}->${higgsLast.vol} (ratio=${p2.scalingSummary.higgsChi28RatioMaxToMinVol})`,
  )
  assert(
    p2.scalingSummary.higgsToSmgChi28RatioLargestVol > (ALLOW_SMOKE ? 3.5 : 5.5),
    `4D Higgs/SMG chi_28 separation at V=${smgLast.vol} is ${p2.scalingSummary.higgsToSmgChi28RatioLargestVol.toFixed(2)}x`,
  )

  const eb = p2.explicitBreakControl4d
  assert(eb.mBreak > 0 && eb.hPin === 0.0, 'Explicit break control has m_break > 0 and h_pin = 0')
  assert(eb.active4Min > 0.15 && eb.active4Min > 10.0 * eb.orth24Max, 'Explicit break lights up exact 4 Fano channels')
  logGate(
    'LP4W-2',
    '4D (3+1D) Dynamically Gauged SU(2) x Spin(7) Unquenched SMG HMC vs Unbiased 4D Higgs SSB',
    `V=${smgFirst.vol}->${smgLast.vol}: SMG chi_28=${smgFirst.chi28.toFixed(2)}->${smgLast.chi28.toFixed(2)} (O(1)), Higgs chi_28=${higgsFirst.chi28.toFixed(2)}->${higgsLast.chi28.toFixed(2)} (${p2.scalingSummary.higgsToSmgChi28RatioLargestVol.toFixed(1)}x), min_neff=${p2.scalingSummary.minSmgNEffChi28.toFixed(1)}, maxZ=${p2.scalingSummary.maxSmgBilinearZScore.toFixed(2)}, negDet=0`,
    t2,
  )

  // ===============================================================================================
  // GATE 3: INDEPENDENT TS <-> RUST CROSS-LANGUAGE PARITY (< 1e-9 ACROSS 28 LIVE 4D OBSERVABLES)
  // ===============================================================================================
  const t3 = performance.now()
  const tsP = runParityMicroBenchmark()
  const rsP = rs.parityMicroBenchmark
  const parityTol = 1e-9
  const parityPairs: readonly [string, number, number][] = [
    ['pi4MaxSpatialGVarFrob', tsP.pi4MaxSpatialGVarFrob, rsP.pi4MaxSpatialGVarFrob],
    ['pi4MinLinkLinearNorm', tsP.pi4MinLinkLinearNorm, rsP.pi4MinLinkLinearNorm],
    ['pi4WilsonActionU0', tsP.pi4WilsonActionU0, rsP.pi4WilsonActionU0],
    ['pi4WilsonActionU1', tsP.pi4WilsonActionU1, rsP.pi4WilsonActionU1],
    ['pi4WilsonActionUmid', tsP.pi4WilsonActionUmid, rsP.pi4WilsonActionUmid],
    ['pi4HwMidRayleigh', tsP.pi4HwMidRayleigh, rsP.pi4HwMidRayleigh],
    ['pi4HwMidActionNorm', tsP.pi4HwMidActionNorm, rsP.pi4HwMidActionNorm],
    ['pi4HwGaugeCommErr', tsP.pi4HwGaugeCommErr, rsP.pi4HwGaugeCommErr],
    ['d42x2x2x2HwMinAbsEig', tsP.d42x2x2x2HwMinAbsEig, rsP.d42x2x2x2HwMinAbsEig],
    ['d42x2x2x2GwRelationErr', tsP.d42x2x2x2GwRelationErr, rsP.d42x2x2x2GwRelationErr],
    ['d42x2x2x2ZWeylLogAbs', tsP.d42x2x2x2ZWeylLogAbs, rsP.d42x2x2x2ZWeylLogAbs],
    ['d42x2x2x2RealMaxImagErr', tsP.d42x2x2x2RealMaxImagErr, rsP.d42x2x2x2RealMaxImagErr],
    ['smg4dPlaquette0', tsP.smg4dPlaquette0, rsP.smg4dPlaquette0],
    ['smg4dRotorNn0', tsP.smg4dRotorNn0, rsP.smg4dRotorNn0],
    ['smg4dLogDet0', tsP.smg4dLogDet0, rsP.smg4dLogDet0],
    ['smg4dPhase0', tsP.smg4dPhase0, rsP.smg4dPhase0],
    ['smg4dGaugeForceNorm0', tsP.smg4dGaugeForceNorm0, rsP.smg4dGaugeForceNorm0],
    ['smg4dRotorForceNorm0', tsP.smg4dRotorForceNorm0, rsP.smg4dRotorForceNorm0],
    ['smg4dPlaquetteAfter5', tsP.smg4dPlaquetteAfter5, rsP.smg4dPlaquetteAfter5],
    ['smg4dRotorNnAfter5', tsP.smg4dRotorNnAfter5, rsP.smg4dRotorNnAfter5],
    ['smg4dLogDetAfter5', tsP.smg4dLogDetAfter5, rsP.smg4dLogDetAfter5],
    ['smg4dChi28After5', tsP.smg4dChi28After5, rsP.smg4dChi28After5],
    ['smg4dSigmaMinAfter5', tsP.smg4dSigmaMinAfter5, rsP.smg4dSigmaMinAfter5],
    ['smg4dC2fDt0', tsP.smg4dC2fDt0, rsP.smg4dC2fDt0],
    ['smg4dC2fDt1', tsP.smg4dC2fDt1, rsP.smg4dC2fDt1],
    ['smg4dC4fDt0', tsP.smg4dC4fDt0, rsP.smg4dC4fDt0],
    ['smg4dC4fDt1', tsP.smg4dC4fDt1, rsP.smg4dC4fDt1],
    ['smg4dReversibilityMaxErr', tsP.smg4dReversibilityMaxErr, rsP.smg4dReversibilityMaxErr],
  ]
  let worstParityErr = 0.0
  for (const [name, a, e] of parityPairs) {
    assertClose(a, e, parityTol, `TS<->Rust parity ${name}`)
    worstParityErr = Math.max(worstParityErr, Math.abs(a - e) / Math.max(1, Math.abs(e)))
  }
  logGate(
    'LP4W-3',
    'Independent TypeScript <-> Rust Cross-Language Parity',
    `${parityPairs.length}/${parityPairs.length} live 4D observables agree (worst rel err=${worstParityErr.toExponential(2)} < 1e-9)`,
    t3,
  )

  // ===============================================================================================
  // GATE 4: RUST HYGIENE, LEAN 4.35.0 STATIC HYGIENE, PRIVATE-LEAK SCAN, AND DOSSIER AUDIT
  // ===============================================================================================
  const t4 = performance.now()
  assert(existsSync(RUST_CARGO) && existsSync(RUST_MAIN), 'Rust crate files exist')
  const cargoTxt = readFileSync(RUST_CARGO, 'utf8')
  const rustTxt = readFileSync(RUST_MAIN, 'utf8')
  assert(rustTxt.includes('#![forbid(unsafe_code)]'), 'Rust forbids unsafe_code')
  assert(rustTxt.includes('#![deny(warnings)]'), 'Rust denies warnings')
  const depSection = cargoTxt.split('[dependencies]')[1]?.split('[')[0] ?? ''
  assert(depSection.trim() === '', `Cargo.toml must have zero dependencies, got: ${depSection.trim()}`)
  assert(!cargoTxt.includes('[dev-dependencies]'), 'Cargo.toml has no [dev-dependencies]')
  const rustMtime = statSync(RUST_MAIN).mtimeMs
  assert(statSync(primaryJsonPath).mtimeMs >= rustMtime - 2000, 'Primary JSON artifact is fresh vs main.rs')

  assert(existsSync(LEAN_PATH), 'Lean module exists')
  const leanRaw = readFileSync(LEAN_PATH, 'utf8')
  const leanLines = leanRaw.split('\n')
  assert(leanLines[0]?.trim() === 'module', 'Lean line 1 is module')
  const first58 = leanLines.slice(0, 58).join('\n')
  assert(first58.includes('Scope:'), 'Lean top 58 lines include Scope:')
  assert(first58.includes('Does not prove:'), 'Lean top 58 lines include Does not prove:')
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
    'thm_lp4w_hopf_suspension_norm_poles_and_equator',
    'thm_lp4w_gauge_invariance_of_hw_spectrum_and_wilson_plaquette',
    'thm_lp4w_real_structure_kato_holonomy_and_sm_witten_cancellation',
    'thm_lp4w_4d_kramers_positivity_and_staggered_plaquette_sign',
    'thm_lp4w_4d_smg_o1_vs_higgs_ov_scaling_and_fano_bilinear_protection',
  ]
  assert(
    publicTheorems.length === 5 && expectedTheorems.every((t) => publicTheorems.includes(t)),
    `Lean declares exact 5 public thm_lp4w_* theorems (got ${publicTheorems.join(', ')})`,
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
    'LP4W-4',
    'Rust Hygiene, Lean 4.35.0 Static Hygiene (5 Headlines), Leak Scan, and Dossier Audit',
    `0 deps, 0 unsafe, 5/5 thm_lp4w_* headlines, 0 forbidden tokens, 0 private leaks across ${filesToScan.length} files`,
    t4,
  )

  // ===============================================================================================
  // GATE 5: 10/10 LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS KILLED VIA runMutantSuite
  // ===============================================================================================
  const t5 = performance.now()
  const mutants: readonly MutantCase[] = [
    {
      id: 'LP4W-M01',
      name: 'corrupted_hopf_scale_breaks_su2_norm_closure',
      description: 'Perturbing the Hopf vector amplitude by 1.15 destroys unit SU(2) quaternion norm on S^4',
      run: () => {
        const good = probeHopfPoleAndNorm(0.25, 1.0)
        assert(good.normErr < 1e-14, `Healthy Hopf norm err=${good.normErr}`)
        const bad = probeHopfPoleAndNorm(0.25, 1.15)
        assertNumericMutantRejected(bad.normErr, 0.0, 1e-2, 'LP4W-M01-norm')
      },
    },
    {
      id: 'LP4W-M02',
      name: 'shifted_north_pole_breaks_g_north_eq_neg_id',
      description: 'Evaluating Hopf suspension away from y_4 = +1 fails g_W(north) = -I boundary condition',
      run: () => {
        const good = probeHopfPoleAndNorm(1.0, 1.0)
        assert(good.distFromNegId < 1e-14, `Healthy north pole dist=${good.distFromNegId}`)
        const bad = probeHopfPoleAndNorm(0.5, 1.0)
        assertNumericMutantRejected(bad.distFromNegId, 0.0, 0.1, 'LP4W-M02-pole')
      },
    },
    {
      id: 'LP4W-M03',
      name: 'corrupted_d4_link_breaks_wilson_plaquette_gauge_invariance',
      description: 'Perturbing one gauge-transformed D_4 link breaks S_W(U^{g_W}) = S_W(U)',
      run: () => {
        const good = probeWilsonGaugeBreak(0.0)
        assert(good < 1e-13, `Healthy Wilson diff=${good}`)
        const bad = probeWilsonGaugeBreak(0.4)
        assertNumericMutantRejected(bad, 0.0, 1e-2, 'LP4W-M03-wilson')
      },
    },
    {
      id: 'LP4W-M04',
      name: 'u1_link_phase_destroys_w8_real_structure',
      description: 'Injecting a U(1) phase into an SU(2) D_4 link breaks W_8 H_W W_8^dag real symmetry',
      run: () => {
        const good = probeRealStructureBreak(0.0)
        assert(good < 1e-14, `Healthy W_8 imag err=${good}`)
        const bad = probeRealStructureBreak(0.35)
        assertNumericMutantRejected(bad, 0.0, 1e-3, 'LP4W-M04-w8')
      },
    },
    {
      id: 'LP4W-M05',
      name: 'corrupted_overlap_sign_breaks_ginsparg_wilson_relation',
      description: 'Rescaling S = sgn(H_W) by 1.12 destroys the exact 4D D_4 Ginsparg-Wilson relation',
      run: () => {
        const good = probeOverlapGwBreak(0.0)
        assert(good < 1e-13, `Healthy GW err=${good}`)
        const bad = probeOverlapGwBreak(0.12)
        assertNumericMutantRejected(bad, 0.0, 1e-2, 'LP4W-M05-gw')
      },
    },
    {
      id: 'LP4W-M06',
      name: 'corrupted_4d_staggered_eta_breaks_plaquette_minus_one',
      description: 'Flipping one 4D Kogut-Susskind staggered phase destroys the universal -1 plaquette sign',
      run: () => {
        const good = probe4DStaggeredPlaquetteErr(1.0)
        assert(good === 0, `Healthy 4D staggered plaq err=${good}`)
        const bad = probe4DStaggeredPlaquetteErr(-1.0)
        assertNumericMutantRejected(bad, 0.0, 0.5, 'LP4W-M06-eta4d')
      },
    },
    {
      id: 'LP4W-M07',
      name: 'u2_twist_breaks_4d_kramers_determinant_positivity',
      description: 'Adding a U(2) twist phase on 4D gauge links introduces a complex fermion determinant sign problem',
      run: () => {
        const good = probe4DU2TwistSignProblem(0.0)
        assert(good < 1e-11, `Healthy 4D SU(2) sin(phase)=${good}`)
        const bad = probe4DU2TwistSignProblem(0.45)
        assertNumericMutantRejected(bad, 0.0, 1e-3, 'LP4W-M07-u2')
      },
    },
    {
      id: 'LP4W-M08',
      name: 'rescaled_4d_gauge_force_fails_finite_difference_parity',
      description: 'Negating the 4D analytic gauge force fails exact central finite-difference verification',
      run: () => {
        const good = probe4DGaugeForceErr(1.0)
        assert(good < 1e-6, `Healthy 4D gauge force FD err=${good}`)
        const bad = probe4DGaugeForceErr(-1.0)
        assertNumericMutantRejected(bad, 0.0, 1e-2, 'LP4W-M08-gforce')
      },
    },
    {
      id: 'LP4W-M09',
      name: 'unflipped_momentum_breaks_4d_leapfrog_reversibility',
      description: 'Omitting momentum reversal destroys 4D coupled gauge+rotor+fermion symplectic reversibility',
      run: () => {
        const good = probe4DReversibility(-1.0)
        assert(good < 1e-13, `Healthy 4D reversibility err=${good}`)
        const bad = probe4DReversibility(1.0)
        assertNumericMutantRejected(bad, 0.0, 1e-2, 'LP4W-M09-rev')
      },
    },
    {
      id: 'LP4W-M10',
      name: 'explicit_mbreak_activates_4d_fano_bilinears_vs_symmetric_zero',
      description: 'Turning on m_break = 0.5 lights up all 4 Gamma_0 Fano bilinear channels while m_break = 0 cancels them',
      run: () => {
        const sym = probe4DExplicitBreakFano(0.0)
        assert(sym.active4Min < 1e-12 && sym.orth24Max < 1e-12, `Symmetric Z_2^3 avg bil=${sym.active4Min}`)
        const brk = probe4DExplicitBreakFano(0.5)
        assert(brk.orth24Max < 1e-12, `Orthogonal 24 channels should still cancel: ${brk.orth24Max}`)
        assertMutantRejected(() => brk.active4Min < 0.04, 'LP4W-M10-fano')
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
    'LP4W-5',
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
