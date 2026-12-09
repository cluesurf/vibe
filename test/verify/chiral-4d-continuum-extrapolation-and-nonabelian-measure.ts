// =================================================================================================
// FAIL-CLOSED MUTATED VERIFICATION SUITE: 4D FIXED-COUPLING FINITE-VOLUME SCALING TOWER
// (V = 16 -> 32 -> 64 -> 128 SU(2) x Spin(7) UNQUENCHED SMG HMC/RHMC) AND 4D NON-ABELIAN
// SU(2)_L x U(1)_Y LUSCHER-NEUBERGER 2-TORUS MEASURE INTEGRABILITY + M-REFINED WITTEN CONSISTENCY
// =================================================================================================
//
// Strictly deterministic, strict TypeScript (--strict --noUncheckedIndexedAccess), zero external
// dependencies, zero working-directory dependence (import.meta.url), fast (< 4.5 s, < 240 MB RSS),
// fail-closed, supporting full (default) and --allow-smoke modes.
//
// Gates:
//   C4CM-1: 4-volume 4D (3+1D) dynamically gauged SU(2) x Spin(7) unquenched SMG HMC scaling tower
//           (V = 16 -> 32 -> 64 -> 128, h_pin = 0.0, 0 negative Kramers dets, O(1) SMG vs O(V)
//           Higgs separation > 8x at V = 128, zero bilinear condensation, 1/V gap extrapolation
//           m_4f(inf) > 0, explicit Fano breaking control).
//   C4CM-2: 4D D_4 non-Abelian SU(2)_L x U(1)_Y Luscher-Neuberger 2-torus measure integrability
//           (SM16 curvature < 1e-11, > 1e11x cancellation, exact U(1)_Y & U(1)_{B-L} global Chern
//           number = 0 / holonomy +1, broken 15w/14w/no-eR negative controls, live D_4 4^4
//           pi_4(SU(2)) Witten (-1)^4 = +1 vs (-1)^3 = -1 consistency).
//   C4CM-3: Independent TS <-> Rust cross-language parity (< 1e-9) across all 28 live 4D observables.
//   C4CM-4: Zero-dependency Rust hygiene, fresh JSON mtime audit, Lean 4.35.0 static hygiene
//           (exact 5 public thm_c4cm_*), private-leak scan, and dossier punctuation/theorem audit.
//   C4CM-5: 10/10 live perturbed-computation negative-control mutants killed via runMutantSuite.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  probe4DExplicitBreakFano,
  probe4DGaugeForceFdErr,
  probe4DLeapfrogReversibility,
  probe4DRotorForceFdErr,
  probe4DU2TwistSignProblem,
  probeCliffordYukawaInverseBreak,
  probeLuscherSm16CancellationBreak,
  probeOverlapGwBreak,
  probeQuaternionLuInverseBreak,
  probeT11BlockParityBreak,
  runParityMicroBenchmark,
  type ParityMicroBenchmark,
} from '../../code/physics/chiral-4d-continuum-extrapolation-and-nonabelian-measure'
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
const TS_ENGINE_PATH = resolve(
  REPO_ROOT,
  'code/physics/chiral-4d-continuum-extrapolation-and-nonabelian-measure.ts',
)
const RUST_DIR = resolve(REPO_ROOT, 'code/compute/physics/chiral-4d-extrap-luscher-rust')
const RUST_CARGO = resolve(RUST_DIR, 'Cargo.toml')
const RUST_MAIN = resolve(RUST_DIR, 'src/main.rs')
const RUST_SMOKE_JSON = resolve(RUST_DIR, 'results-smoke.json')
const RUST_FULL_JSON = resolve(RUST_DIR, 'results-full.json')
const LEAN_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/Chiral4DContinuumExtrapolationAndNonAbelianMeasure.lean',
)
const NOTE_PATH = resolve(
  REPO_ROOT,
  'note/chiral-4d-continuum-extrapolation-and-nonabelian-measure.md',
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

interface FitReport {
  readonly intercept: number
  readonly interceptErr: number
  readonly slope: number
  readonly slopeErr: number
  readonly chi2PerDof: number
  readonly rSquared: number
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
  readonly kramersDetsChecked: number
  readonly kramersNegDetCount: number
  readonly kramersMinPivotSq: number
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
  readonly c2fMeans: readonly number[]
  readonly c4fMeans: readonly number[]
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

interface IrrepChernReport {
  readonly name: string
  readonly chirality: number
  readonly su3Mult: number
  readonly su2Dim: number
  readonly chargeInt: number
  readonly gridN: number
  readonly minHwGap: number
  readonly singleCopyChern: number
  readonly weightedChern: number
  readonly expectedWeightedChern: number
  readonly integerQuantizationErr: number
}

interface GlobalChernTorusReport {
  readonly lattice: string
  readonly u1Group: string
  readonly maxSu2CommutatorNorm: number
  readonly t11DecompMaxEigErr: number
  readonly irreps: readonly IrrepChernReport[]
  readonly sm16TotalChern: number
  readonly sm16HolonomyRe: number
  readonly sm16HolonomyIm: number
  readonly sm15NoNurChern: number
  readonly brokenNoErChern: number
  readonly broken14wNoLlChern: number
  readonly maxIrrepQuantizationErr: number
}

interface RustResults {
  readonly mode: 'smoke' | 'full'
  readonly elapsedMs: number
  readonly part1ElapsedMs: number
  readonly part2ElapsedMs: number
  readonly determinismNote: string
  readonly fixedCouplingScopeNote: string
  readonly tierCBoundaryNote: string
  readonly part1FourDSmgExtrapolation: {
    readonly integrity4d: {
      readonly lattice: string
      readonly gaugeForceMaxRelErr: number
      readonly rotorForceMaxRelErr: number
      readonly reversibilityMaxErr: number
      readonly reversibilityDeltaH: number
      readonly schurVsDenseRelErr: number
      readonly kramersMaxImagRatio: number
      readonly v128QuatVsComplexRelErr: number
      readonly v128KramersMaxImagRatio: number
      readonly v128KramersCosPhase: number
      readonly v128ReversibilityMaxErr: number
      readonly v128ReversibilityDeltaH: number
    }
    readonly smgSymmetricScaling4d: readonly Smg4DEnsembleReport[]
    readonly higgsBrokenScaling4d: readonly Smg4DEnsembleReport[]
    readonly explicitBreakControl4d: Smg4DEnsembleReport
    readonly coldStartThermalizationParityV64: {
      readonly coldEnsemble: Smg4DEnsembleReport
      readonly plaquetteZScore: number
      readonly rotorNnZScore: number
      readonly sigmaMinZScore: number
      readonly chi28ZScore: number
      readonly maxParityZScore: number
    }
    readonly regressions: {
      readonly smgChi28InvV: FitReport
      readonly smgChi28LinearV: FitReport
      readonly higgsChi28LinearV: FitReport
      readonly smgSigmaMinInvV: FitReport
      readonly smgM4fDt12InvV: FitReport
      readonly smgM2fDt12InvV: FitReport
    }
    readonly scalingSummary: {
      readonly volumes: readonly number[]
      readonly smgChi28Ratio128To16: number
      readonly higgsChi28Ratio128To16: number
      readonly higgsToSmgChi28RatioAt128: number
      readonly maxSmgBilinearZScore: number
      readonly minSmgNEffChi28: number
      readonly totalKramersDetsChecked: number
      readonly totalKramersNegDetCount: number
      readonly m4fExtrapolatedDt12Inf: number
      readonly m4fExtrapolatedDt12InfErr: number
      readonly m2fExtrapolatedDt12Inf: number
      readonly m2fExtrapolatedDt12InfErr: number
      readonly sigmaMinExtrapolatedInf: number
      readonly sigmaMinExtrapolatedInfErr: number
    }
  }
  readonly part2NonAbelianLuscherTorus: {
    readonly localSu2SqU1yTorus: {
      readonly lattice: string
      readonly gridNs: number
      readonly gridNt: number
      readonly maxSu2CommutatorNorm: number
      readonly minHwGap: number
      readonly gwRelationMaxErr: number
      readonly projectorIdempErr: number
      readonly projectorHermErr: number
      readonly maxAbsCurvQlSingle: number
      readonly maxAbsCurvLlSingle: number
      readonly maxAbsCurvSinglets: number
      readonly maxAbsCurvSm16: number
      readonly maxAbsCurvSm15NoNur: number
      readonly maxAbsCurvBroken14wNoLl: number
      readonly curvCancellationRatio: number
      readonly maxAbsPlaqPhaseQlSingle: number
      readonly maxAbsPlaqPhaseLlSingle: number
      readonly maxAbsPlaqPhaseSm16: number
      readonly maxAbsPlaqPhaseBroken14wNoLl: number
      readonly plaqPhaseCancellationRatio: number
      readonly diffVsBargmannMaxRelErr: number
      readonly sm16GlobalHolonomyRe: number
      readonly sm16GlobalHolonomyIm: number
      readonly sm16ChernNumber: number
      readonly halfTorusHolonomySm16Re: number
      readonly halfTorusHolonomySm16Im: number
      readonly halfTorusHolonomy14wRe: number
      readonly halfTorusHolonomy14wIm: number
    }
    readonly nonAbelianSu2TwoParamTorus: {
      readonly lattice: string
      readonly maxGaugeVsLinkCommutator: number
      readonly su2OrbitGaugeCovErr: number
      readonly pureSu2SingleDoubletCurv: number
      readonly pureSu2Sm16Curv: number
      readonly ewEpsHigh: number
      readonly ewEpsLow: number
      readonly ewSu2OrbitCurvQlHigh: number
      readonly ewSu2OrbitCurvLlHigh: number
      readonly ewSu2OrbitCurvSm16High: number
      readonly ewSu2OrbitCurv14wHigh: number
      readonly ewSu2OrbitCurvSm16Low: number
      readonly ewSu2OrbitCurv14wLow: number
      readonly ewSm16ArtifactHalvingRatio: number
      readonly ew14wAnomalyHalvingRatio: number
      readonly physSu2xSu2CurvQl: number
      readonly physSu2xSu2CurvLl: number
      readonly physSu2xSu2CurvSm16Unsubtracted: number
      readonly tierCPhysicalMeasureNote: string
    }
    readonly globalChernTorusHypercharge: GlobalChernTorusReport
    readonly globalChernTorusBMinusL: GlobalChernTorusReport
    readonly combinedWittenPi4Consistency: {
      readonly lattice: string
      readonly pureSu2ScopeNote: string
      readonly mStepsCoarse: number
      readonly mStepsFine: number
      readonly minAbsHw: number
      readonly hwSpecGaugeDiff: number
      readonly realStructureMaxImagErr: number
      readonly endClosureLogDetAbs: number
      readonly minStepOverlapAbsDetCoarse: number
      readonly minStepOverlapAbsDetFine: number
      readonly singleDoubletWittenSignCoarse: number
      readonly singleDoubletWittenSign: number
      readonly broken14w3DoubletsWittenSign: number
      readonly sm16FourDoubletsWittenSign: number
      readonly sm3genTwelveDoubletsWittenSign: number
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
  assert(rs.mode === activeMode, `Expected mode=${activeMode}, got ${rs.mode}`)
  assert(
    rs.fixedCouplingScopeNote.includes('Fixed-coupling') &&
      rs.fixedCouplingScopeNote.includes('NOT a continuum'),
    'Fixed-coupling finite-volume scope note present',
  )
  assert(rs.tierCBoundaryNote.includes('Tier C'), 'Tier C boundary note present')

  // ===============================================================================================
  // GATE 1: 4-VOLUME 4D SU(2) x Spin(7) UNQUENCHED SMG HMC TOWER (V = 16 -> 32 -> 64 -> 128)
  // ===============================================================================================
  const t1 = performance.now()
  const p1 = rs.part1FourDSmgExtrapolation
  const ig = p1.integrity4d
  assert(ig.gaugeForceMaxRelErr < 1e-6, `gaugeForceMaxRelErr=${ig.gaugeForceMaxRelErr}`)
  assert(ig.rotorForceMaxRelErr < 1e-6, `rotorForceMaxRelErr=${ig.rotorForceMaxRelErr}`)
  assert(ig.reversibilityMaxErr < 1e-12, `reversibilityMaxErr=${ig.reversibilityMaxErr}`)
  assert(ig.reversibilityDeltaH < 1e-11, `reversibilityDeltaH=${ig.reversibilityDeltaH}`)
  assert(ig.schurVsDenseRelErr < 1e-12, `schurVsDenseRelErr=${ig.schurVsDenseRelErr}`)
  assert(ig.kramersMaxImagRatio < 1e-11, `kramersMaxImagRatio=${ig.kramersMaxImagRatio}`)
  assert(ig.v128QuatVsComplexRelErr < 1e-12, `v128QuatVsComplexRelErr=${ig.v128QuatVsComplexRelErr}`)
  assert(ig.v128KramersMaxImagRatio < 1e-10, `v128KramersMaxImagRatio=${ig.v128KramersMaxImagRatio}`)
  assert(ig.v128KramersCosPhase > 0.999999999, `v128KramersCosPhase=${ig.v128KramersCosPhase}`)
  assert(ig.v128ReversibilityMaxErr < 1e-10, `v128ReversibilityMaxErr=${ig.v128ReversibilityMaxErr}`)
  assert(ig.v128ReversibilityDeltaH < 1e-9, `v128ReversibilityDeltaH=${ig.v128ReversibilityDeltaH}`)

  const expectedVols = [16, 32, 64, 128]
  assert(p1.smgSymmetricScaling4d.length === 4, 'SMG scaling tower has 4 volumes')
  assert(p1.higgsBrokenScaling4d.length === 4, 'Higgs scaling tower has 4 volumes')
  for (let i = 0; i < 4; i++) {
    const s = p1.smgSymmetricScaling4d[i]!
    const h = p1.higgsBrokenScaling4d[i]!
    assert(s.vol === expectedVols[i], `SMG volume[${i}] expected ${expectedVols[i]}, got ${s.vol}`)
    assert(h.vol === expectedVols[i], `Higgs volume[${i}] expected ${expectedVols[i]}, got ${h.vol}`)
    assert(s.hPin === 0 && s.kappaRotor === 0 && s.mBreak === 0, `${s.label} unbiased SMG params`)
    assert(h.hPin === 0 && h.kappaRotor === 2.0 && h.mBreak === 0, `${h.label} unbiased Higgs params`)
    assert(s.nChains >= 4 && h.nChains >= 4, `At least 4 hot-start chains at V=${s.vol}`)
    assert(s.acceptRate > 0.65 && s.acceptRate <= 1.0, `${s.label} acceptRate=${s.acceptRate}`)
    assert(h.acceptRate > 0.65 && h.acceptRate <= 1.0, `${h.label} acceptRate=${h.acceptRate}`)
    assert(s.kramersNegDetCount === 0 && s.kramersDetsChecked >= 100, `${s.label} zero neg dets`)
    assert(h.kramersNegDetCount === 0 && h.kramersDetsChecked >= 100, `${h.label} zero neg dets`)
    assert(s.kramersMinPivotSq > 0.4 && h.kramersMinPivotSq > 0.4, `Positive Kramers pivots at V=${s.vol}`)
    assert(s.kramersMaxImagRatio < 1e-9 && h.kramersMaxImagRatio < 1e-9, `Kramers real det at V=${s.vol}`)
    assert(s.maxBilinearZScore < 2.6, `${s.label} bilinear Z=${s.maxBilinearZScore} >= 2.6`)
    assert(s.sigmaMin > 0.85, `${s.label} positive Dirac gap sigmaMin=${s.sigmaMin}`)
    assert(s.m4fDt01 > 3.5, `${s.label} positive 4-fermion gap m4fDt01=${s.m4fDt01}`)
    const lt = s.dims[3]
    const expectedLen = Math.min(lt, 3)
    assert(s.c2fMeans.length === expectedLen && s.c4fMeans.length === expectedLen, `${s.label} raw correlator lengths`)
    if (lt === 2) {
      assertClose(s.m2fDt01, Math.acosh(s.c2fMeans[0]! / s.c2fMeans[1]!), 1e-12, `${s.label} acosh m2fDt01`)
      assertClose(s.m4fDt01, Math.acosh(s.c4fMeans[0]! / s.c4fMeans[1]!), 1e-12, `${s.label} acosh m4fDt01`)
    } else {
      assert(s.m4fDt12 > 5.0, `${s.label} contact-free acosh m4fDt12=${s.m4fDt12}`)
      assert(s.m2fDt12 > 2.5, `${s.label} contact-free acosh m2fDt12=${s.m2fDt12}`)
      assertClose(s.m2fDt12, Math.acosh(s.c2fMeans[1]! / s.c2fMeans[2]!), 1e-12, `${s.label} acosh m2fDt12`)
      assertClose(s.m4fDt12, Math.acosh(s.c4fMeans[1]! / s.c4fMeans[2]!), 1e-12, `${s.label} acosh m4fDt12`)
      const r2 = s.c2fMeans[0]! / s.c2fMeans[1]!
      assertClose(
        s.m2fDt01,
        Math.acosh(0.25 * (r2 + Math.sqrt(r2 * r2 + 8.0))),
        1e-12,
        `${s.label} periodic cosh(2m)/cosh(m) m2fDt01`,
      )
    }
    if (!ALLOW_SMOKE) {
      assert(s.nEffChi28 >= 20.0, `${s.label} nEffChi28=${s.nEffChi28} < 20`)
      assert(h.nEffChi28 >= 15.0, `${h.label} nEffChi28=${h.nEffChi28} < 15`)
    }
    assert(h.rotorNn > 0.55 && s.rotorNn < 0.35, `Rotor alignment contrast at V=${s.vol}`)
  }

  const cold = p1.coldStartThermalizationParityV64
  assert(cold.coldEnsemble.vol === 64, 'Cold-start parity ensemble at V=64')
  assert(cold.coldEnsemble.kramersNegDetCount === 0, 'Cold-start zero negative Kramers dets')
  assert(
    cold.maxParityZScore < 2.6,
    `V=64 hot-vs-cold thermalization parity Z=${cold.maxParityZScore} >= 2.6`,
  )

  const ss = p1.scalingSummary
  const reg = p1.regressions
  for (const [rname, fit] of Object.entries(reg) as [string, FitReport][]) {
    assert(
      Number.isFinite(fit.rSquared) && fit.rSquared >= 0.0 && fit.rSquared <= 1.0 + 1e-9,
      `Weighted R^2_w out of [0,1] on ${rname}: ${fit.rSquared}`,
    )
  }
  assert(ss.totalKramersNegDetCount === 0, `totalKramersNegDetCount=${ss.totalKramersNegDetCount}`)
  assert(ss.totalKramersDetsChecked >= 3_000, `totalKramersDetsChecked=${ss.totalKramersDetsChecked}`)
  assert(ss.smgChi28Ratio128To16 < 2.2, `SMG chi28 ratio 128/16 = ${ss.smgChi28Ratio128To16}`)
  assert(ss.higgsChi28Ratio128To16 > 5.5, `Higgs chi28 ratio 128/16 = ${ss.higgsChi28Ratio128To16}`)
  assert(ss.higgsToSmgChi28RatioAt128 > 8.0, `Higgs/SMG separation at V=128 = ${ss.higgsToSmgChi28RatioAt128}`)
  assert(ss.maxSmgBilinearZScore < 2.6, `maxSmgBilinearZScore=${ss.maxSmgBilinearZScore}`)
  assert(reg.smgChi28LinearV.slope < 0.03, `SMG chi28 linear slope=${reg.smgChi28LinearV.slope}`)
  assert(reg.higgsChi28LinearV.slope > 0.15, `Higgs chi28 linear slope=${reg.higgsChi28LinearV.slope}`)
  assert(reg.higgsChi28LinearV.rSquared > 0.95, `Higgs chi28 linear R^2=${reg.higgsChi28LinearV.rSquared}`)
  assert(
    ss.m4fExtrapolatedDt12Inf > 5.0 &&
      ss.m4fExtrapolatedDt12Inf - 5.0 * ss.m4fExtrapolatedDt12InfErr > 3.0,
    `Extrapolated acosh m_4f(inf)=${ss.m4fExtrapolatedDt12Inf} +/- ${ss.m4fExtrapolatedDt12InfErr}`,
  )
  assert(
    ss.m2fExtrapolatedDt12Inf > 2.5 &&
      ss.m2fExtrapolatedDt12Inf - 10.0 * ss.m2fExtrapolatedDt12InfErr > 2.0,
    `Extrapolated acosh m_2f(inf)=${ss.m2fExtrapolatedDt12Inf} +/- ${ss.m2fExtrapolatedDt12InfErr}`,
  )
  assert(
    ss.sigmaMinExtrapolatedInf > 0.7 &&
      ss.sigmaMinExtrapolatedInf - 10.0 * ss.sigmaMinExtrapolatedInfErr > 0.5,
    `Extrapolated sigma_min(inf)=${ss.sigmaMinExtrapolatedInf} +/- ${ss.sigmaMinExtrapolatedInfErr}`,
  )

  const eb = p1.explicitBreakControl4d
  assert(eb.mBreak === 0.35 && eb.hPin === 0, 'Explicit Fano break control parameters')
  assert(eb.kramersNegDetCount === 0, 'Explicit break control zero neg dets')
  assert(eb.maxBilinearZScore > 25.0, `Explicit break bilinear Z=${eb.maxBilinearZScore}`)
  assert(eb.active4Min > 0.12 && eb.active4Min > 4.0 * eb.orth24Max, 'Active 4 Fano channels dominate')

  logGate(
    'C4CM-1',
    '4-Volume Fixed-Coupling 4D SU(2) x Spin(7) SMG HMC/RHMC Scaling Tower (V = 16 -> 32 -> 64 -> 128)',
    `0/${ss.totalKramersDetsChecked} neg dets | Higgs/SMG@128=${ss.higgsToSmgChi28RatioAt128.toFixed(2)}x | maxZ=${ss.maxSmgBilinearZScore.toFixed(2)} | V64 hot/cold Z=${cold.maxParityZScore.toFixed(2)} | acosh m4f(inf)=${ss.m4fExtrapolatedDt12Inf.toFixed(3)}+/-${ss.m4fExtrapolatedDt12InfErr.toFixed(3)}`,
    t1,
  )

  // ===============================================================================================
  // GATE 2: 4D NON-ABELIAN SU(2)_L x U(1)_Y LUSCHER 2-TORUS INTEGRABILITY & WITTEN CONSISTENCY
  // ===============================================================================================
  const t2 = performance.now()
  const p2 = rs.part2NonAbelianLuscherTorus
  const loc = p2.localSu2SqU1yTorus
  assert(loc.maxSu2CommutatorNorm > 0.05, `Non-Abelian SU(2)_L commutator=${loc.maxSu2CommutatorNorm}`)
  assert(loc.minHwGap > 0.5, `Local torus minHwGap=${loc.minHwGap}`)
  assert(loc.gwRelationMaxErr < 1e-12, `GW err=${loc.gwRelationMaxErr}`)
  assert(loc.projectorIdempErr < 1e-12, `Proj idemp err=${loc.projectorIdempErr}`)
  assert(loc.projectorHermErr < 1e-12, `Proj herm err=${loc.projectorHermErr}`)
  assert(loc.maxAbsCurvQlSingle > 1e-2 && loc.maxAbsCurvLlSingle > 3e-2, 'Nonzero single-irrep curvatures')
  assert(loc.maxAbsCurvSinglets < 1e-12, `Singlet curvature=${loc.maxAbsCurvSinglets}`)
  assert(loc.maxAbsCurvSm16 < 1e-11, `SM16 local Luscher curvature=${loc.maxAbsCurvSm16}`)
  assert(loc.maxAbsCurvSm15NoNur < 1e-11, `SM15 local Luscher curvature=${loc.maxAbsCurvSm15NoNur}`)
  assert(loc.maxAbsCurvBroken14wNoLl > 1e-2, `Broken 14w curvature=${loc.maxAbsCurvBroken14wNoLl}`)
  assert(loc.curvCancellationRatio > 1e11, `Curvature cancellation ratio=${loc.curvCancellationRatio}`)
  assert(loc.diffVsBargmannMaxRelErr < 1e-3, `Diff vs Bargmann err=${loc.diffVsBargmannMaxRelErr}`)
  assert(Math.abs(loc.sm16ChernNumber) < 1e-12, `Local torus SM16 Chern=${loc.sm16ChernNumber}`)
  assertClose(loc.sm16GlobalHolonomyRe, 1.0, 1e-12, 'local SM16 holonomy Re')
  assertClose(loc.sm16GlobalHolonomyIm, 0.0, 1e-12, 'local SM16 holonomy Im')

  const na = p2.nonAbelianSu2TwoParamTorus
  assert(na.maxGaugeVsLinkCommutator > 0.2, `Non-Abelian [g_SU2, U] comm=${na.maxGaugeVsLinkCommutator}`)
  assert(na.su2OrbitGaugeCovErr < 1e-13, `SU(2) gauge covariance err=${na.su2OrbitGaugeCovErr}`)
  assert(Math.abs(na.pureSu2SingleDoubletCurv) < 1e-12, `Pure SU(2)_L orbit curv=${na.pureSu2SingleDoubletCurv}`)
  assert(Math.abs(na.pureSu2Sm16Curv) < 1e-12, `Pure SU(2)_L SM16 curv=${na.pureSu2Sm16Curv}`)
  assert(Math.abs(na.ewSu2OrbitCurvQlHigh) > 1e-4, `EW SU(2)-orbit Q_L curv=${na.ewSu2OrbitCurvQlHigh}`)
  assert(Math.abs(na.ewSu2OrbitCurv14wHigh) > 1e-3, `EW SU(2)-orbit 14W curv=${na.ewSu2OrbitCurv14wHigh}`)
  assert(na.ewSm16ArtifactHalvingRatio > 6.0, `EW SM16 O(eps^3) halving=${na.ewSm16ArtifactHalvingRatio}`)
  assert(na.ew14wAnomalyHalvingRatio < 2.5, `EW 14W O(eps) halving=${na.ew14wAnomalyHalvingRatio}`)
  assert(
    Math.abs(na.physSu2xSu2CurvSm16Unsubtracted) > 1e-5,
    `Candid physical SU(2)xSU(2) unsubtracted curv=${na.physSu2xSu2CurvSm16Unsubtracted}`,
  )
  assert(na.tierCPhysicalMeasureNote.includes('Tier C'), 'Part 2A-NA Tier C note present')

  const checkGlobalChern = (
    rep: GlobalChernTorusReport,
    label: string,
    expectSm15Zero: boolean,
  ): void => {
    assert(rep.maxSu2CommutatorNorm > 0.05, `${label} non-Abelian comm=${rep.maxSu2CommutatorNorm}`)
    assert(rep.t11DecompMaxEigErr < 1e-13, `${label} T11 decomp err=${rep.t11DecompMaxEigErr}`)
    assert(rep.irreps.length === 6, `${label} has 6 SM16 irreps`)
    assert(rep.maxIrrepQuantizationErr < 1e-11, `${label} quant err=${rep.maxIrrepQuantizationErr}`)
    for (const ir of rep.irreps) {
      assert(ir.minHwGap > 0.4, `${label} ${ir.name} minHwGap=${ir.minHwGap}`)
      assertClose(ir.weightedChern, ir.expectedWeightedChern, 1e-11, `${label} ${ir.name} Chern`)
    }
    assert(Math.abs(rep.sm16TotalChern) < 1e-11, `${label} SM16 total Chern=${rep.sm16TotalChern}`)
    assertClose(rep.sm16HolonomyRe, 1.0, 1e-11, `${label} SM16 holonomy Re`)
    assertClose(rep.sm16HolonomyIm, 0.0, 1e-10, `${label} SM16 holonomy Im`)
    if (expectSm15Zero) {
      assert(Math.abs(rep.sm15NoNurChern) < 1e-11, `${label} SM15 Chern=${rep.sm15NoNurChern}`)
      assert(Math.abs(rep.brokenNoErChern) > 100.0, `${label} broken no-eR=${rep.brokenNoErChern}`)
    } else {
      assert(Math.abs(rep.sm15NoNurChern) > 20.0, `${label} SM15 B-L broken=${rep.sm15NoNurChern}`)
      assert(Math.abs(rep.brokenNoErChern) > 20.0, `${label} broken no-eR=${rep.brokenNoErChern}`)
    }
    assert(Math.abs(rep.broken14wNoLlChern) > 20.0, `${label} broken 14w=${rep.broken14wNoLlChern}`)
  }
  checkGlobalChern(p2.globalChernTorusHypercharge, 'U(1)_Y', true)
  checkGlobalChern(p2.globalChernTorusBMinusL, 'U(1)_{B-L}', false)

  const wit = p2.combinedWittenPi4Consistency
  assert(wit.pureSu2ScopeNote.includes('pure SU(2)_L'), 'Witten pure SU(2)_L scope note present')
  assert(wit.mStepsFine > wit.mStepsCoarse && wit.mStepsFine >= 10, `Witten M-refinement ${wit.mStepsCoarse}->${wit.mStepsFine}`)
  assert(wit.minAbsHw > 0.02, `Witten 4^4 D_4 minAbsHw=${wit.minAbsHw}`)
  assert(wit.hwSpecGaugeDiff < 1e-12, `Witten gauge spectrum diff=${wit.hwSpecGaugeDiff}`)
  assert(wit.realStructureMaxImagErr < 1e-14, `Witten W_8 imag err=${wit.realStructureMaxImagErr}`)
  assert(wit.endClosureLogDetAbs < 1e-11, `Witten end closure log det=${wit.endClosureLogDetAbs}`)
  assert(
    wit.minStepOverlapAbsDetFine > 0.5 && wit.minStepOverlapAbsDetFine > wit.minStepOverlapAbsDetCoarse,
    `Witten step overlap conditioning coarse=${wit.minStepOverlapAbsDetCoarse} fine=${wit.minStepOverlapAbsDetFine}`,
  )
  assertClose(wit.singleDoubletWittenSignCoarse, -1.0, 1e-12, 'coarse single doublet Witten sign')
  assertClose(wit.singleDoubletWittenSign, -1.0, 1e-12, 'fine single doublet Witten sign')
  assertClose(wit.broken14w3DoubletsWittenSign, -1.0, 1e-12, '14w 3-doublet Witten sign')
  assertClose(wit.sm16FourDoubletsWittenSign, 1.0, 1e-12, 'SM16 4-doublet Witten sign')
  assertClose(wit.sm3genTwelveDoubletsWittenSign, 1.0, 1e-12, 'SM 3-gen 12-doublet Witten sign')

  logGate(
    'C4CM-2',
    '4D D_4 Non-Abelian SU(2)_L x U(1)_Y Luscher 2-Torus Integrability & M-Refined Witten Consistency',
    `|F_L^SM16|=${loc.maxAbsCurvSm16.toExponential(2)} | SU(2)-orbit SM16 halving=${na.ewSm16ArtifactHalvingRatio.toFixed(2)}x vs 14W=${na.ew14wAnomalyHalvingRatio.toFixed(2)}x | C_Y=0, C_BL=0 | Witten M=${wit.mStepsCoarse}->${wit.mStepsFine} minOv=${wit.minStepOverlapAbsDetFine.toFixed(3)}`,
    t2,
  )

  // ===============================================================================================
  // GATE 3: INDEPENDENT TS <-> RUST CROSS-LANGUAGE PARITY (< 1e-9 ACROSS 28 LIVE 4D OBSERVABLES)
  // ===============================================================================================
  const t3 = performance.now()
  const tsP = runParityMicroBenchmark()
  const rsP = rs.parityMicroBenchmark
  assert(tsP.smg4dSeed === rsP.smg4dSeed, 'Parity seed match')
  const parityPairs: readonly [string, number, number, number][] = [
    ['smg4dPlaquette0', tsP.smg4dPlaquette0, rsP.smg4dPlaquette0, 1e-11],
    ['smg4dRotorNn0', tsP.smg4dRotorNn0, rsP.smg4dRotorNn0, 1e-11],
    ['smg4dLogDet0', tsP.smg4dLogDet0, rsP.smg4dLogDet0, 1e-10],
    ['smg4dQuatVsComplexErr', tsP.smg4dQuatVsComplexErr, rsP.smg4dQuatVsComplexErr, 1e-10],
    ['smg4dKramersImagRatio', tsP.smg4dKramersImagRatio, rsP.smg4dKramersImagRatio, 1e-9],
    ['smg4dGaugeForceNorm0', tsP.smg4dGaugeForceNorm0, rsP.smg4dGaugeForceNorm0, 1e-10],
    ['smg4dRotorForceNorm0', tsP.smg4dRotorForceNorm0, rsP.smg4dRotorForceNorm0, 1e-10],
    ['smg4dPlaquetteAfter5', tsP.smg4dPlaquetteAfter5, rsP.smg4dPlaquetteAfter5, 1e-10],
    ['smg4dRotorNnAfter5', tsP.smg4dRotorNnAfter5, rsP.smg4dRotorNnAfter5, 1e-10],
    ['smg4dLogDetAfter5', tsP.smg4dLogDetAfter5, rsP.smg4dLogDetAfter5, 1e-10],
    ['smg4dChi28After5', tsP.smg4dChi28After5, rsP.smg4dChi28After5, 1e-10],
    ['smg4dSigmaMinAfter5', tsP.smg4dSigmaMinAfter5, rsP.smg4dSigmaMinAfter5, 1e-10],
    ['smg4dC2fDt0', tsP.smg4dC2fDt0, rsP.smg4dC2fDt0, 1e-10],
    ['smg4dC2fDt1', tsP.smg4dC2fDt1, rsP.smg4dC2fDt1, 1e-10],
    ['smg4dC4fDt0', tsP.smg4dC4fDt0, rsP.smg4dC4fDt0, 1e-10],
    ['smg4dC4fDt1', tsP.smg4dC4fDt1, rsP.smg4dC4fDt1, 1e-10],
    ['smg4dReversibilityMaxErr', tsP.smg4dReversibilityMaxErr, rsP.smg4dReversibilityMaxErr, 1e-11],
    ['luscherMaxComm', tsP.luscherMaxComm, rsP.luscherMaxComm, 1e-11],
    ['luscherMinHwGap', tsP.luscherMinHwGap, rsP.luscherMinHwGap, 1e-11],
    ['luscherGwErr', tsP.luscherGwErr, rsP.luscherGwErr, 1e-10],
    ['luscherProjIdempErr', tsP.luscherProjIdempErr, rsP.luscherProjIdempErr, 1e-10],
    ['luscherCurvQl', tsP.luscherCurvQl, rsP.luscherCurvQl, 1e-9],
    ['luscherCurvLl', tsP.luscherCurvLl, rsP.luscherCurvLl, 1e-9],
    ['luscherCurvSm16', tsP.luscherCurvSm16, rsP.luscherCurvSm16, 1e-11],
    ['luscherBargPlaqQl', tsP.luscherBargPlaqQl, rsP.luscherBargPlaqQl, 1e-10],
    ['luscherBargPlaqLl', tsP.luscherBargPlaqLl, rsP.luscherBargPlaqLl, 1e-10],
    ['luscherBargPlaqSm16', tsP.luscherBargPlaqSm16, rsP.luscherBargPlaqSm16, 1e-10],
    ['t11DecompEigErr', tsP.t11DecompEigErr, rsP.t11DecompEigErr, 1e-11],
  ]
  let maxParityErr = 0
  for (const [label, tv, rv, tol] of parityPairs) {
    assertClose(tv, rv, tol, `parity.${label}`)
    maxParityErr = Math.max(maxParityErr, Math.abs(tv - rv) / Math.max(1, Math.abs(rv)))
  }
  logGate(
    'C4CM-3',
    'Independent Cross-Language TS <-> Rust Parity Across 28 Live 4D Observables',
    `${parityPairs.length}/${parityPairs.length} observables matched (maxRelErr=${maxParityErr.toExponential(2)})`,
    t3,
  )

  // ===============================================================================================
  // GATE 4: RUST HYGIENE, FRESH MTIME, LEAN 4.35.0 STATIC HYGIENE, LEAK SCAN, & DOSSIER AUDIT
  // ===============================================================================================
  const t4 = performance.now()
  const cargoTxt = readFileSync(RUST_CARGO, 'utf8')
  const depsSection = cargoTxt.split('[dependencies]')[1]?.split('[')[0]?.trim() ?? ''
  assert(depsSection.length === 0, `Cargo.toml has external dependencies: ${depsSection}`)

  const rustTxt = readFileSync(RUST_MAIN, 'utf8')
  assert(rustTxt.includes('#![forbid(unsafe_code)]'), 'Rust forbids unsafe_code')
  assert(rustTxt.includes('#![deny(warnings)]'), 'Rust denies warnings')

  const mainMtime = statSync(RUST_MAIN).mtimeMs
  assert(statSync(RUST_SMOKE_JSON).mtimeMs >= mainMtime - 1000, 'results-smoke.json newer than src/main.rs')
  assert(statSync(RUST_FULL_JSON).mtimeMs >= mainMtime - 1000, 'results-full.json newer than src/main.rs')

  const leanTxt = readFileSync(LEAN_PATH, 'utf8')
  const leanLines = leanTxt.split('\n')
  assert(leanLines[0]?.trim() === 'module', 'Lean line 1 is module')
  assert(leanTxt.includes('Scope:'), 'Lean header has Scope:')
  assert(leanTxt.includes('Does not prove:'), 'Lean header has Does not prove:')
  assert(leanTxt.includes('set_option autoImplicit false'), 'Lean sets autoImplicit false')
  const leanCode = stripLeanComments(leanTxt)
  for (const forbidden of [
    /\bsorry\b/,
    /\badmit\b/,
    /\baxiom\b/,
    /\blemma\b/,
    /\bopen\s+Classical\b/,
    /\bnative_decide\b/,
    /\bunsafe\b/,
    /\bimplemented_by\b/,
  ]) {
    assert(!forbidden.test(leanCode), `Forbidden Lean token matched: ${forbidden.source}`)
  }
  const publicTheorems = [...leanCode.matchAll(/^theorem\s+(thm_c4cm_[a-z0-9_]+)/gm)].map((m) => m[1]!)
  const expectedTheorems = [
    'thm_c4cm_sm16_all_gauge_and_mixed_gravitational_anomaly_cancellation',
    'thm_c4cm_luscher_berry_curvature_gauge_invariance_and_additivity',
    'thm_c4cm_4d_kramers_quaternion_det_positivity_and_hmc_reversibility',
    'thm_c4cm_finite_size_scaling_smg_o1_vs_higgs_ov_separation',
    'thm_c4cm_infinite_volume_continuum_chiral_measure_tier_c_honesty',
  ]
  assert(
    publicTheorems.length === 5 && expectedTheorems.every((t) => publicTheorems.includes(t)),
    `Lean declares exact 5 public thm_c4cm_* theorems (got ${publicTheorems.join(', ')})`,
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
    'C4CM-4',
    'Rust Hygiene, Fresh JSONs, Lean 4.35.0 Static Hygiene (5 Headlines), Leak Scan, and Dossier Audit',
    `0 deps, 0 unsafe, 5/5 thm_c4cm_* headlines, 0 forbidden tokens, 0 private leaks across ${filesToScan.length} files`,
    t4,
  )

  // ===============================================================================================
  // GATE 5: 10/10 LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS KILLED VIA runMutantSuite
  // ===============================================================================================
  const t5 = performance.now()
  const mutants: readonly MutantCase[] = [
    {
      id: 'C4CM-M01',
      name: 'perturbed_clifford_scale_breaks_site_yukawa_inverse',
      description: 'Rescaling the exact Clifford site-Yukawa inverse breaks A_x * A_x^{-1} = I_8',
      run: () => {
        const good = probeCliffordYukawaInverseBreak(1.0)
        assert(good < 1e-13, `Healthy Clifford inverse err=${good}`)
        const bad = probeCliffordYukawaInverseBreak(1.12)
        assertNumericMutantRejected(bad, 0.0, 1e-2, 'C4CM-M01-clifford')
      },
    },
    {
      id: 'C4CM-M02',
      name: 'reversed_quaternion_pivot_order_breaks_schur_inverse',
      description: 'Swapping non-commutative quaternion multiplication order breaks Q * Q^{-1} = I',
      run: () => {
        const good = probeQuaternionLuInverseBreak(false)
        assert(good < 1e-12, `Healthy Quat LU inv err=${good}`)
        const bad = probeQuaternionLuInverseBreak(true)
        assertNumericMutantRejected(bad, 0.0, 1e-2, 'C4CM-M02-quatlu')
      },
    },
    {
      id: 'C4CM-M03',
      name: 'u2_twist_breaks_4d_kramers_determinant_positivity',
      description: 'Adding a U(2) twist phase introduces a complex determinant sign problem on 4D links',
      run: () => {
        const good = probe4DU2TwistSignProblem(0.0)
        assert(good < 1e-11, `Healthy 4D SU(2) sin(phase)=${good}`)
        const bad = probe4DU2TwistSignProblem(0.45)
        assertNumericMutantRejected(bad, 0.0, 1e-3, 'C4CM-M03-u2twist')
      },
    },
    {
      id: 'C4CM-M04',
      name: 'negated_4d_gauge_force_fails_finite_difference_parity',
      description: 'Flipping the sign of the 4D analytic gauge force fails exact central finite-difference audit',
      run: () => {
        const good = probe4DGaugeForceFdErr(1.0)
        assert(good < 1e-6, `Healthy 4D gauge force FD err=${good}`)
        const bad = probe4DGaugeForceFdErr(-1.0)
        assertNumericMutantRejected(bad, 0.0, 1e-2, 'C4CM-M04-gforce')
      },
    },
    {
      id: 'C4CM-M05',
      name: 'negated_4d_rotor_force_fails_finite_difference_parity',
      description: 'Flipping the sign of the 4D analytic S^7 rotor force fails exact central finite-difference audit',
      run: () => {
        const good = probe4DRotorForceFdErr(1.0)
        assert(good < 1e-6, `Healthy 4D rotor force FD err=${good}`)
        const bad = probe4DRotorForceFdErr(-1.0)
        assertNumericMutantRejected(bad, 0.0, 1e-2, 'C4CM-M05-rforce')
      },
    },
    {
      id: 'C4CM-M06',
      name: 'unflipped_momentum_breaks_4d_leapfrog_reversibility',
      description: 'Omitting momentum reversal destroys 4D coupled gauge+rotor+fermion symplectic reversibility',
      run: () => {
        const good = probe4DLeapfrogReversibility(-1.0)
        assert(good < 1e-13, `Healthy 4D reversibility err=${good}`)
        const bad = probe4DLeapfrogReversibility(1.0)
        assertNumericMutantRejected(bad, 0.0, 1e-2, 'C4CM-M06-rev')
      },
    },
    {
      id: 'C4CM-M07',
      name: 'explicit_mbreak_activates_4d_fano_bilinears_vs_symmetric_zero',
      description: 'Turning on m_break = 0.5 lights up all 4 Gamma_0 Fano bilinear channels while m_break = 0 cancels them',
      run: () => {
        const sym = probe4DExplicitBreakFano(0.0)
        assert(sym.active4Min < 1e-12 && sym.orth24Max < 1e-12, `Symmetric Z_2^3 avg bil=${sym.active4Min}`)
        const brk = probe4DExplicitBreakFano(0.5)
        assert(brk.orth24Max < 1e-12, `Orthogonal 24 channels still cancel: ${brk.orth24Max}`)
        assertMutantRejected(() => brk.active4Min < 0.04, 'C4CM-M07-fano')
      },
    },
    {
      id: 'C4CM-M08',
      name: 'dropping_lepton_doublet_breaks_4d_luscher_sm16_cancellation',
      description: 'Dropping L_L (14-Weyl) destroys exact SU(2)_L^2 U(1)_Y Luscher curvature cancellation by > 10^11x',
      run: () => {
        const good = probeLuscherSm16CancellationBreak(true)
        assert(good < 1e-11, `Healthy SM16 Luscher curvature=${good}`)
        const bad = probeLuscherSm16CancellationBreak(false)
        assertNumericMutantRejected(bad, 0.0, 1e-3, 'C4CM-M08-luscher14w')
      },
    },
    {
      id: 'C4CM-M09',
      name: 'rescaled_overlap_sign_breaks_4d_ginsparg_wilson_relation',
      description: 'Rescaling sgn(H_W) by 1.12 destroys the exact 4D D_4 Ginsparg-Wilson identity',
      run: () => {
        const good = probeOverlapGwBreak(1.0)
        assert(good.gwErr < 1e-12 && good.idempErr < 1e-12, `Healthy GW=${good.gwErr}`)
        const bad = probeOverlapGwBreak(1.12)
        assertNumericMutantRejected(bad.gwErr, 0.0, 1e-2, 'C4CM-M09-gw')
      },
    },
    {
      id: 'C4CM-M10',
      name: 'perturbed_t11_sector_phase_breaks_block_spectrum_parity',
      description: 'Perturbing the T_11 = +1 sector phase destroys exact 4D D_4 block-diagonal spectrum parity',
      run: () => {
        const good = probeT11BlockParityBreak(1.0)
        assert(good < 1e-13, `Healthy T11 parity err=${good}`)
        const bad = probeT11BlockParityBreak(1.18)
        assertNumericMutantRejected(bad, 0.0, 1e-2, 'C4CM-M10-t11')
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
    'C4CM-5',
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
