// =================================================================================================
// FAIL-CLOSED MUTATED VERIFICATION SUITE: UNQUENCHED DYNAMICAL-FERMION SU(2) x Spin(7) CHIRAL-MIRROR
// SYMMETRIC MASS GENERATION (SMG), DETERMINANT REWEIGHTING, AND GOLTERMAN-SHAMIR CONTROLS
// =================================================================================================
//
// Strictly deterministic (zero unseeded host randomness, uses fixed-seed 64-bit SplitMix64 trajectory stream
// with Box-Muller Gaussian momentum refreshment), strict TypeScript (--strict --noUncheckedIndexedAccess),
// zero working-directory dependence (import.meta.url), fast (< 5 s, < 256 MB RSS), fail-closed,
// supporting full (default) and --allow-smoke modes.
//
// Gates:
//   USMG-1: Octonion Cl(0, 7) algebra, exact Kramers determinant positivity (L = 4 and 2x2x2),
//           Parlett-Reid Pfaffian identity, U(2) + mu_chem sign-problem negative control, and
//           analytic-vs-FD HMC forces + exact symplectic leapfrog reversibility.
//   USMG-2: Unquenched vs quenched L = 4, L = 6, and 2x2x2 SMG sweeps, exact determinant-reweighting
//           vs independent HMC cross-checks, 28/28 zero Majorana bilinears, finite-size gap and
//           Luttinger-zero signatures, and both Golterman-Shamir SSB positive controls (ferromagnetic
//           kappa_rotor = 4.0 O(V) chi_28 scaling + pinned contrast, and explicit m_break = 0.6).
//   USMG-3: Zero-dependency Rust crate hygiene (#![forbid(unsafe_code)], empty [dependencies]),
//           JSON artifact freshness, and < 1e-9 TS <-> Rust cross-language parity across 27 micro-benchmark observables.
//   USMG-4: Constructive Lean 4.35.0 Grade-A static hygiene (exact 5 public headline theorems),
//           open-source private-leak scan, and dossier punctuation & verbatim sync audit.
//   USMG-5: 10/10 live perturbed-computation negative-control mutants killed via runMutantSuite
//           (0 JSON-tamper mutants, 0 survivors).
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  checkOctonionAlgebra,
  probeBilinearBreakAndLuttinger,
  probeHmcForceFdRelErr,
  probePfaffianSqRelErr,
  probeReversibilityErr,
  probeReweightingBackreactionShift,
  probeSchurVsDenseRelErr,
  runParityMicroBenchmark,
  runU2SignControl,
  type ParityMicroBenchmark,
} from '../../code/physics/unquenched-spin7-chiral-smg'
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
const TS_ENGINE_PATH = resolve(REPO_ROOT, 'code/physics/unquenched-spin7-chiral-smg.ts')
const RUST_DIR = resolve(REPO_ROOT, 'code/compute/physics/unquenched-spin7-smg-rust')
const RUST_CARGO = resolve(RUST_DIR, 'Cargo.toml')
const RUST_MAIN = resolve(RUST_DIR, 'src/main.rs')
const RUST_SMOKE_JSON = resolve(RUST_DIR, 'results-smoke.json')
const RUST_FULL_JSON = resolve(RUST_DIR, 'results-full.json')
const LEAN_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/UnquenchedSpin7ChiralSMG.lean')
const NOTE_PATH = resolve(REPO_ROOT, 'note/unquenched-spin7-chiral-smg.md')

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

interface DetSignAuditRow {
  readonly lattice: string
  readonly samples: number
  readonly minLogDetRe: number
  readonly maxImagRatio: number
  readonly minCosPhase: number
  readonly meanPhaseRe: number
  readonly meanPhaseIm: number
  readonly avgPhaseAbs: number
  readonly negativeRealCount: number
  readonly maxSchurVsDenseErr: number
  readonly maxDetMdagMRelErr: number
  readonly maxPfaffianSqRelErr: number
  readonly minPfaffianCosPhase: number
}

interface EnsembleStats {
  readonly nMeas: number
  readonly plaquette: number
  readonly plaquetteErr: number
  readonly rotorNn: number
  readonly rotorNnErr: number
  readonly rotorMag: number
  readonly chiPhi: number
  readonly chiPhiErr: number
  readonly sigmaMin: number
  readonly sigmaMinErr: number
  readonly mMirror: number
  readonly mMirrorErr: number
  readonly m2fSinglet: number
  readonly m2fSingletErr: number
  readonly m4f: number
  readonly m4fErr: number
  readonly maxAbsBilinear28: number
  readonly maxBilinearZScore: number
  readonly rmsBilinear28: number
  readonly chi28: number
  readonly chi28Err: number
  readonly tauIntChi28: number
  readonly nEffChi28: number
  readonly tauIntBilinearMax: number
  readonly tauIntBilinearMean: number
  readonly nEffBilinearMin: number
  readonly reG1Zero: number
  readonly reG1ZeroErr: number
  readonly luttingerSuppression: number
  readonly acceptRate: number
  readonly meanAbsDh: number
  readonly bilinearsMean: readonly number[]
}

interface SweepRow {
  readonly lattice: string
  readonly vol: number
  readonly beta: number
  readonly gSmg: number
  readonly deltaPlaquette: number
  readonly deltaPlaquetteErr: number
  readonly deltaRotorNn: number
  readonly deltaRotorNnErr: number
  readonly quenched: EnsembleStats
  readonly unquenched: EnsembleStats
}

interface ReweightCrossCheck {
  readonly lattice: string
  readonly beta: number
  readonly gSmg: number
  readonly nQuenched: number
  readonly nHmc: number
  readonly nEff: number
  readonly nEffFrac: number
  readonly quenchedPlaquette: number
  readonly reweightedPlaquette: number
  readonly reweightedPlaquetteErr: number
  readonly hmcPlaquette: number
  readonly hmcPlaquetteErr: number
  readonly plaquetteZDiff: number
  readonly quenchedRotorNn: number
  readonly reweightedRotorNn: number
  readonly reweightedRotorNnErr: number
  readonly hmcRotorNn: number
  readonly hmcRotorNnErr: number
  readonly rotorNnZDiff: number
  readonly quenchedSigmaMin: number
  readonly reweightedSigmaMin: number
  readonly hmcSigmaMin: number
}

interface RustResults {
  readonly mode: 'smoke' | 'full'
  readonly elapsedMs: number
  readonly determinismNote: string
  readonly octonionAlgebraCheck: {
    readonly maxAntisymErr: number
    readonly maxCliffordErr: number
    readonly maxYukawaOrthErr: number
  }
  readonly determinantSignAudit: {
    readonly l4Su2Spin7: DetSignAuditRow
    readonly cluster2x2x2Su2Spin7: DetSignAuditRow
    readonly signProblemNegativeControl: DetSignAuditRow
  }
  readonly hmcIntegrityAudit: {
    readonly l4GaugeForceMaxRelErr: number
    readonly l4RotorForceMaxRelErr: number
    readonly l4ReversibilityMaxErr: number
    readonly l4ReversibilityDeltaH: number
    readonly cluster2x2x2GaugeForceMaxRelErr: number
    readonly cluster2x2x2RotorForceMaxRelErr: number
  }
  readonly parityMicroBenchmark: ParityMicroBenchmark
  readonly reweightingCrossChecks: readonly ReweightCrossCheck[]
  readonly cluster2x2x2Sweep: readonly SweepRow[]
  readonly sweepL4: readonly SweepRow[]
  readonly sweepL6: readonly SweepRow[]
  readonly goltermanShamirControls: {
    readonly ferroHiggsL4ZeroField: EnsembleStats
    readonly ferroHiggsL6ZeroField: EnsembleStats
    readonly ferroHiggsL4Pinned: EnsembleStats
    readonly ferroHiggsL6Pinned: EnsembleStats
    readonly smgL4Pinned: EnsembleStats
    readonly smgL6Pinned: EnsembleStats
    readonly explicitBreakL4: EnsembleStats
    readonly explicitBreakL6: EnsembleStats
    readonly explicitBreakL4Active4Min: number
    readonly explicitBreakL4Orth24Max: number
    readonly explicitBreakL6Active4Min: number
    readonly explicitBreakL6Orth24Max: number
  }
  readonly phaseBoundarySummary: {
    readonly refBeta: number
    readonly refGsmg: number
    readonly smgChi28VolRatioL6OverL4: number
    readonly higgsChi28VolRatioL6OverL4: number
    readonly smgChiPhiVolRatioL6OverL4: number
    readonly higgsChiPhiVolRatioL6OverL4: number
    readonly tierCBoundaryNote: string
  }
}

function findRow(rows: readonly SweepRow[], beta: number, gSmg: number, label: string): SweepRow {
  const row = rows.find((r) => Math.abs(r.beta - beta) < 1e-9 && Math.abs(r.gSmg - gSmg) < 1e-9)
  assert(row !== undefined, `Missing sweep row ${label} (beta=${beta}, g=${gSmg})`)
  return row
}

async function main(): Promise<void> {
  const activeMode: 'smoke' | 'full' = ALLOW_SMOKE ? 'smoke' : 'full'
  const primaryJsonPath = ALLOW_SMOKE ? RUST_SMOKE_JSON : RUST_FULL_JSON
  assert(existsSync(primaryJsonPath), `Primary Rust results file missing: ${primaryJsonPath}`)
  const rs = JSON.parse(readFileSync(primaryJsonPath, 'utf8')) as RustResults
  assert(rs.mode === activeMode, `Expected JSON mode=${activeMode}, got ${rs.mode}`)

  // ===============================================================================================
  // GATE 1: OCTONION ALGEBRA, DETERMINANT POSITIVITY, PFAFFIAN, SIGN CONTROL, AND HMC INTEGRITY
  // ===============================================================================================
  const t1 = performance.now()
  const octTs = checkOctonionAlgebra(false)
  assert(octTs.maxAntisymErr < 1e-14, `TS octonion antisym err=${octTs.maxAntisymErr}`)
  assert(octTs.maxCliffordErr < 1e-14, `TS octonion Clifford err=${octTs.maxCliffordErr}`)
  assert(octTs.maxYukawaOrthErr < 1e-13, `TS S^7 Yukawa orth err=${octTs.maxYukawaOrthErr}`)

  assert(rs.octonionAlgebraCheck.maxAntisymErr < 1e-14, 'Rust octonion antisym')
  assert(rs.octonionAlgebraCheck.maxCliffordErr < 1e-14, 'Rust octonion Clifford')
  assert(rs.octonionAlgebraCheck.maxYukawaOrthErr < 1e-13, 'Rust S^7 Yukawa orth')

  for (const sym of [rs.determinantSignAudit.l4Su2Spin7, rs.determinantSignAudit.cluster2x2x2Su2Spin7]) {
    assert(sym.maxImagRatio < 1e-11, `${sym.lattice} Kramers imag ratio=${sym.maxImagRatio}`)
    assert(sym.minCosPhase > 0.999999999, `${sym.lattice} Kramers min cos phase=${sym.minCosPhase}`)
    assert(sym.negativeRealCount === 0, `${sym.lattice} negativeRealCount=${sym.negativeRealCount}`)
    assert(sym.avgPhaseAbs > 0.999999999, `${sym.lattice} avgPhaseAbs=${sym.avgPhaseAbs}`)
    assert(sym.maxSchurVsDenseErr < 1e-11, `${sym.lattice} Schur vs dense err=${sym.maxSchurVsDenseErr}`)
    assert(sym.maxDetMdagMRelErr < 1e-11, `${sym.lattice} det(M^dag M) rel err=${sym.maxDetMdagMRelErr}`)
    assert(sym.maxPfaffianSqRelErr < 1e-11, `${sym.lattice} Pf^2 vs det err=${sym.maxPfaffianSqRelErr}`)
    assert(sym.minPfaffianCosPhase > 0.999999999, `${sym.lattice} Pf_8 cos phase=${sym.minPfaffianCosPhase}`)
  }

  const neg = rs.determinantSignAudit.signProblemNegativeControl
  assert(neg.maxImagRatio > 0.5, `Sign-problem control maxImagRatio=${neg.maxImagRatio}`)
  assert(neg.negativeRealCount > 0, `Sign-problem control negativeRealCount=${neg.negativeRealCount}`)
  assert(neg.avgPhaseAbs < 0.7, `Sign-problem control avgPhaseAbs=${neg.avgPhaseAbs}`)

  const hmc = rs.hmcIntegrityAudit
  assert(hmc.l4GaugeForceMaxRelErr < 1e-6, `L4 gauge force err=${hmc.l4GaugeForceMaxRelErr}`)
  assert(hmc.l4RotorForceMaxRelErr < 1e-6, `L4 rotor force err=${hmc.l4RotorForceMaxRelErr}`)
  assert(hmc.l4ReversibilityMaxErr < 1e-11, `L4 reversibility err=${hmc.l4ReversibilityMaxErr}`)
  assert(hmc.l4ReversibilityDeltaH < 1e-10, `L4 reversibility dH=${hmc.l4ReversibilityDeltaH}`)
  assert(hmc.cluster2x2x2GaugeForceMaxRelErr < 1e-6, '2x2x2 gauge force err')
  assert(hmc.cluster2x2x2RotorForceMaxRelErr < 1e-6, '2x2x2 rotor force err')

  logGate(
    'USMG-1',
    'Octonion Cl(0, 7) Algebra, Kramers Determinant Positivity, Pfaffian, Sign Control, and HMC Integrity',
    `L=4/2x2x2 det imag<${rs.determinantSignAudit.l4Su2Spin7.maxImagRatio.toExponential(2)}, Pf^2 err<${rs.determinantSignAudit.l4Su2Spin7.maxPfaffianSqRelErr.toExponential(2)}, U(2) neg-ctrl |<e^iphi>|=${neg.avgPhaseAbs.toFixed(3)}, HMC rev=${hmc.l4ReversibilityMaxErr.toExponential(2)}`,
    t1,
  )

  // ===============================================================================================
  // GATE 2: UNQUENCHED L = 4, L = 6 & 2x2x2 SMG SWEEPS, REWEIGHTING PARITY & GOLTERMAN-SHAMIR CONTROLS
  // ===============================================================================================
  const t2 = performance.now()
  if (!ALLOW_SMOKE) {
    assert(rs.sweepL4.length === 21, `Full L=4 sweep expects 21 (beta, g) points, got ${rs.sweepL4.length}`)
    assert(rs.sweepL6.length === 21, `Full L=6 sweep expects 21 (beta, g) points, got ${rs.sweepL6.length}`)
    assert(rs.cluster2x2x2Sweep.length === 4, `Full 2x2x2 sweep expects 4 points, got ${rs.cluster2x2x2Sweep.length}`)
  } else {
    assert(rs.sweepL4.length >= 3 && rs.sweepL6.length >= 3, 'Smoke L=4/L=6 sweeps populated')
  }

  // Every HMC chain across all sweeps and controls must stay thermalized with healthy acceptance and valid tau_int
  for (const row of [...rs.sweepL4, ...rs.sweepL6, ...rs.cluster2x2x2Sweep]) {
    for (const st of [row.quenched, row.unquenched]) {
      assert(
        st.acceptRate >= 0.70 && st.meanAbsDh < 0.60,
        `HMC health failed at ${row.lattice} beta=${row.beta} g=${row.gSmg}: acc=${st.acceptRate}, dH=${st.meanAbsDh}`,
      )
      assert(
        st.tauIntChi28 >= 0.5 && st.tauIntBilinearMax >= 0.5 && st.nEffChi28 >= 1.0 && st.nEffBilinearMin >= 1.0,
        `Madras-Sokal tau_int invalid at ${row.lattice} beta=${row.beta} g=${row.gSmg}`,
      )
      // Pauli-Gursey exact SU(2) diquark-meson degeneracy: m_2f_singlet == 2 * m_mirror
      assertClose(st.m2fSinglet, 2.0 * st.mMirror, 1e-6, `${row.lattice} beta=${row.beta} g=${row.gSmg} Pauli-Gursey`)
    }
    if (Math.abs(row.gSmg) < 1e-12) {
      assert(
        row.deltaPlaquette > 0.10,
        `Massless unquenched gauge stiffening failed at ${row.lattice} beta=${row.beta}: dP=${row.deltaPlaquette}`,
      )
    }
  }
  for (const [label, ctrl] of [
    ['ferroHiggsL4ZeroField', rs.goltermanShamirControls.ferroHiggsL4ZeroField],
    ['ferroHiggsL6ZeroField', rs.goltermanShamirControls.ferroHiggsL6ZeroField],
    ['ferroHiggsL4Pinned', rs.goltermanShamirControls.ferroHiggsL4Pinned],
    ['ferroHiggsL6Pinned', rs.goltermanShamirControls.ferroHiggsL6Pinned],
    ['smgL4Pinned', rs.goltermanShamirControls.smgL4Pinned],
    ['smgL6Pinned', rs.goltermanShamirControls.smgL6Pinned],
    ['explicitBreakL4', rs.goltermanShamirControls.explicitBreakL4],
    ['explicitBreakL6', rs.goltermanShamirControls.explicitBreakL6],
  ] as const) {
    assert(
      ctrl.acceptRate >= 0.70 && ctrl.meanAbsDh < 0.60,
      `Control HMC health failed at ${label}: acc=${ctrl.acceptRate}, dH=${ctrl.meanAbsDh}`,
    )
  }

  // Reweighting cross-checks on L = 4 (g = 2.0, 2.5) and 2x2x2
  assert(rs.reweightingCrossChecks.length === 3, '3 exact determinant reweighting cross-checks present')
  for (const rw of rs.reweightingCrossChecks) {
    assert(rw.nEff > 1.5, `${rw.lattice} g=${rw.gSmg} N_eff=${rw.nEff}`)
    assert(rw.reweightedRotorNn > rw.quenchedRotorNn + 0.02, `${rw.lattice} g=${rw.gSmg} reweighting shifts rotor_nn`)
    if (rw.lattice === '4x4') {
      assert(rw.plaquetteZDiff < 3.5, `L=4 g=${rw.gSmg} plaquette reweighting vs HMC z=${rw.plaquetteZDiff}`)
      assert(rw.rotorNnZDiff < 3.5, `L=4 g=${rw.gSmg} rotorNn reweighting vs HMC z=${rw.rotorNnZDiff}`)
    }
  }

  // Massless g = 0 baseline vs deep symmetric SMG (g = 2.5) at beta = 2.0 on L = 4 and L = 6
  const l4g0 = findRow(rs.sweepL4, 2.0, 0.0, 'L4 g=0')
  const l6g0 = findRow(rs.sweepL6, 2.0, 0.0, 'L6 g=0')
  const l4smg = findRow(rs.sweepL4, 2.0, 2.5, 'L4 g=2.5')
  const l6smg = findRow(rs.sweepL6, 2.0, 2.5, 'L6 g=2.5')

  // Unquenched fermion determinant strongly backreacts on SU(2) gauge plaquettes at g = 0
  assert(l4g0.deltaPlaquette > 0.20, `L=4 g=0 unquenched plaquette shift=${l4g0.deltaPlaquette}`)
  assert(l6g0.deltaPlaquette > 0.20, `L=6 g=0 unquenched plaquette shift=${l6g0.deltaPlaquette}`)
  // Gapless finite-size Matsubara drop at g = 0 (sigma_min(L=6) < sigma_min(L=4))
  assert(
    l6g0.unquenched.sigmaMin < 0.78 * l4g0.unquenched.sigmaMin,
    `g=0 sigma_min drops L=4 (${l4g0.unquenched.sigmaMin}) -> L=6 (${l6g0.unquenched.sigmaMin})`,
  )

  // Symmetric gapped SMG phase at g = 2.5: O(1) persistent gap, 28/28 zero bilinears, Luttinger suppression, backreaction
  assert(l4smg.unquenched.sigmaMin > 1.2 && l6smg.unquenched.sigmaMin > 1.2, 'Persistent O(1) sigma_min in SMG')
  assert(
    l6smg.unquenched.sigmaMin / l4smg.unquenched.sigmaMin > 0.90,
    'SMG sigma_min persists without 1/L collapse from L=4 to L=6',
  )
  assert(l4smg.unquenched.mMirror > 1.2 && l6smg.unquenched.mMirror > 1.2, 'Persistent mirror gap m_mirror > 1.2')
  assert(l4smg.unquenched.m2fSinglet > 2.4 && l6smg.unquenched.m2fSinglet > 2.4, 'Gauge-invariant 2f singlet gap m_2f_singlet > 2.4')
  assert(l6g0.unquenched.m4f < 2.5, `Massless L=6 g=0 Wick-coherent 4f threshold stays light (${l6g0.unquenched.m4f})`)
  assert(l4smg.unquenched.m4f > 5.0 && l6smg.unquenched.m4f > 5.0, 'Phase-coherent Wick-contracted 4f quartet gap m_4f > 5.0')
  assert(l6smg.unquenched.m4f > 3.0 * l6g0.unquenched.m4f, 'SMG 4f quartet gap jumps > 3x above massless g=0 on L=6')
  assert(l4smg.deltaRotorNn > 0.03 && l6smg.deltaRotorNn > 0.03, 'Unquenched fermion loops stiffen rotors')
  assert(l4smg.unquenched.bilinearsMean.length === 28 && l6smg.unquenched.bilinearsMean.length === 28, '28 bilinears')
  assert(
    l4smg.unquenched.maxAbsBilinear28 < 0.08 && l6smg.unquenched.maxAbsBilinear28 < 0.08,
    `SMG 28 bilinears suppressed: L4=${l4smg.unquenched.maxAbsBilinear28}, L6=${l6smg.unquenched.maxAbsBilinear28}`,
  )
  if (!ALLOW_SMOKE) {
    // Full-mode autocorrelation-corrected Bonferroni consistency across all 20 SMG ensembles (g >= 2.0)
    for (const row of [...rs.sweepL4, ...rs.sweepL6, ...rs.cluster2x2x2Sweep]) {
      if (row.gSmg >= 2.0) {
        assert(
          row.unquenched.tauIntBilinearMax < 2.5,
          `SMG tau_int_bilinear_max too high at ${row.lattice} beta=${row.beta} g=${row.gSmg}: ${row.unquenched.tauIntBilinearMax}`,
        )
        const zCap = row.lattice === '6x6' ? 3.0 : 3.7
        assert(
          row.unquenched.maxBilinearZScore < zCap,
          `SMG maxBilinearZScore exceeded ${zCap} at ${row.lattice} beta=${row.beta} g=${row.gSmg}: ${row.unquenched.maxBilinearZScore}`,
        )
      }
    }
  }
  assert(
    Math.abs(l4smg.unquenched.reG1Zero) < 0.06 && Math.abs(l6smg.unquenched.reG1Zero) < 0.06,
    'Luttinger-zero |Re G_1(0)| suppressed in SMG phase',
  )
  assert(
    l6smg.unquenched.luttingerSuppression < 0.15 * l6g0.unquenched.luttingerSuppression,
    'Zero-momentum Matsubara propagator suppressed > 6x in SMG phase vs g=0',
  )

  // Golterman-Shamir Positive Control #1: Ferromagnetic rotor Higgsing kappa_rotor = 4.0 > kappa_c
  const gs = rs.goltermanShamirControls
  const pb = rs.phaseBoundarySummary
  assert(gs.ferroHiggsL4ZeroField.rotorNn > 0.60 && gs.ferroHiggsL6ZeroField.rotorNn > 0.60, 'Higgs rotors ordered')
  assert(gs.ferroHiggsL4ZeroField.rotorMag > 0.65 && gs.ferroHiggsL6ZeroField.rotorMag > 0.65, 'Higgs rotorMag O(1)')
  assert(
    pb.higgsChi28VolRatioL6OverL4 > 1.75 && pb.higgsChiPhiVolRatioL6OverL4 > 1.75,
    `Higgs O(V) volume scaling: chi28 ratio=${pb.higgsChi28VolRatioL6OverL4}, chiPhi ratio=${pb.higgsChiPhiVolRatioL6OverL4}`,
  )
  assert(
    pb.smgChi28VolRatioL6OverL4 < 1.35 && pb.smgChiPhiVolRatioL6OverL4 < 1.35,
    `SMG O(1) volume stability: chi28 ratio=${pb.smgChi28VolRatioL6OverL4}, chiPhi ratio=${pb.smgChiPhiVolRatioL6OverL4}`,
  )
  assert(
    gs.ferroHiggsL4Pinned.maxAbsBilinear28 > 3.0 * gs.smgL4Pinned.maxAbsBilinear28 &&
      gs.ferroHiggsL6Pinned.maxAbsBilinear28 > 3.0 * gs.smgL6Pinned.maxAbsBilinear28,
    'Pinned h=0.05 condensate jumps > 3x in Golterman-Shamir Higgs phase vs symmetric SMG',
  )

  // Golterman-Shamir Positive Control #2: Explicit Majorana mass m_break = 0.6 (4 active Gamma_1 channels vs 24 orth)
  assert(gs.explicitBreakL4Active4Min > 0.20 && gs.explicitBreakL6Active4Min > 0.20, 'Explicit m_break lights up all 4 Gamma_1 channels')
  assert(gs.explicitBreakL4Orth24Max < 0.04 && gs.explicitBreakL6Orth24Max < 0.04, 'Orthogonal 24 channels remain near zero')
  assert(pb.tierCBoundaryNote.includes('L -> infinity'), 'Explicit Tier C boundary documented')

  logGate(
    'USMG-2',
    'Unquenched L = 4, L = 6 & 2x2x2 SMG Sweeps, Reweighting Parity, and Golterman-Shamir Controls',
    `L=4/6 g=2.5 sigma_min=${l4smg.unquenched.sigmaMin.toFixed(3)}/${l6smg.unquenched.sigmaMin.toFixed(3)}, chi28 L6/L4 SMG=${pb.smgChi28VolRatioL6OverL4.toFixed(2)} vs Higgs=${pb.higgsChi28VolRatioL6OverL4.toFixed(2)}, m_break 4-ch min=${gs.explicitBreakL6Active4Min.toFixed(3)}`,
    t2,
  )

  // ===============================================================================================
  // GATE 3: ZERO-DEPENDENCY RUST CRATE HYGIENE, FRESHNESS & < 1e-9 TS <-> RUST CROSS-PARITY
  // ===============================================================================================
  const t3 = performance.now()
  assert(existsSync(RUST_CARGO) && existsSync(RUST_MAIN), 'Rust Cargo.toml and src/main.rs exist')
  const cargoToml = readFileSync(RUST_CARGO, 'utf8')
  const depsMatch = cargoToml.match(/\[dependencies\]([\s\S]*?)(\n\[|$)/)
  assert(depsMatch !== null, 'Cargo.toml contains [dependencies]')
  const depsBody = depsMatch[1]!
    .split('\n')
    .map((l) => l.replace(/#.*$/, '').trim())
    .filter((l) => l.length > 0)
  assert(depsBody.length === 0, `Zero-dependency Rust crate required, found: ${depsBody.join(', ')}`)

  const rustMainSrc = readFileSync(RUST_MAIN, 'utf8')
  assert(rustMainSrc.includes('#![forbid(unsafe_code)]'), 'Rust crate forbids unsafe_code')
  assert(rustMainSrc.includes('#![deny(warnings)]'), 'Rust crate denies warnings')
  assert(!/\bunsafe\s*\{/.test(rustMainSrc), 'Rust crate contains zero unsafe blocks')

  const mainMtime = statSync(RUST_MAIN).mtimeMs
  assert(statSync(primaryJsonPath).mtimeMs >= mainMtime, 'Primary Rust JSON is strictly fresher than src/main.rs')
  if (!ALLOW_SMOKE) {
    assert(existsSync(RUST_SMOKE_JSON), 'results-smoke.json exists alongside results-full.json')
    assert(statSync(RUST_SMOKE_JSON).mtimeMs >= mainMtime, 'results-smoke.json is fresher than src/main.rs')
  }

  // Independent live TypeScript execution of the exact parity micro-benchmark
  const tsBench = runParityMicroBenchmark()
  const rsBench = rs.parityMicroBenchmark
  const PARITY_TOL = 1e-9
  assert(tsBench.l4Seed === rsBench.l4Seed, 'Parity seed matches')
  assertClose(tsBench.l4Beta, rsBench.l4Beta, PARITY_TOL, 'l4Beta')
  assertClose(tsBench.l4Gsmg, rsBench.l4Gsmg, PARITY_TOL, 'l4Gsmg')
  assertClose(tsBench.l4LogDet, rsBench.l4LogDet, PARITY_TOL, 'l4LogDet')
  assertClose(tsBench.l4DetPhaseSin, rsBench.l4DetPhaseSin, 1e-11, 'l4DetPhaseSin')
  assertClose(tsBench.l4Plaquette, rsBench.l4Plaquette, PARITY_TOL, 'l4Plaquette')
  assertClose(tsBench.l4RotorNn, rsBench.l4RotorNn, PARITY_TOL, 'l4RotorNn')
  assertClose(tsBench.l4SigmaMin, rsBench.l4SigmaMin, PARITY_TOL, 'l4SigmaMin')
  assertClose(tsBench.l4GaugeForceNorm, rsBench.l4GaugeForceNorm, PARITY_TOL, 'l4GaugeForceNorm')
  assertClose(tsBench.l4RotorForceNorm, rsBench.l4RotorForceNorm, PARITY_TOL, 'l4RotorForceNorm')
  assertClose(tsBench.l4AfterStepPlaquette, rsBench.l4AfterStepPlaquette, PARITY_TOL, 'l4AfterStepPlaquette')
  assertClose(tsBench.l4AfterStepRotorNn, rsBench.l4AfterStepRotorNn, PARITY_TOL, 'l4AfterStepRotorNn')
  assertClose(tsBench.l4AfterStepDeltaH, rsBench.l4AfterStepDeltaH, PARITY_TOL, 'l4AfterStepDeltaH')
  assertClose(tsBench.l4ReversibilityErr, rsBench.l4ReversibilityErr, 1e-11, 'l4ReversibilityErr')
  assertClose(tsBench.l4MaxBilinear, rsBench.l4MaxBilinear, PARITY_TOL, 'l4MaxBilinear')
  assertClose(tsBench.l4Chi28, rsBench.l4Chi28, PARITY_TOL, 'l4Chi28')
  assertClose(tsBench.l4ReG1Zero, rsBench.l4ReG1Zero, PARITY_TOL, 'l4ReG1Zero')
  assertClose(tsBench.l4LuttingerSuppression, rsBench.l4LuttingerSuppression, PARITY_TOL, 'l4LuttingerSuppression')
  assertClose(tsBench.l4C2fSingletDt1, rsBench.l4C2fSingletDt1, PARITY_TOL, 'l4C2fSingletDt1')
  assertClose(tsBench.l4C4fDt1, rsBench.l4C4fDt1, PARITY_TOL, 'l4C4fDt1')
  assertClose(tsBench.l4PfaffianSqErr, rsBench.l4PfaffianSqErr, 1e-11, 'l4PfaffianSqErr')
  assertClose(tsBench.u2NegControlAvgPhaseAbs, rsBench.u2NegControlAvgPhaseAbs, PARITY_TOL, 'u2NegControlAvgPhaseAbs')
  assertClose(tsBench.reweightNeff, rsBench.reweightNeff, PARITY_TOL, 'reweightNeff')
  assertClose(tsBench.reweightPlaquette, rsBench.reweightPlaquette, PARITY_TOL, 'reweightPlaquette')
  assertClose(tsBench.reweightRotorNn, rsBench.reweightRotorNn, PARITY_TOL, 'reweightRotorNn')
  assertClose(tsBench.gsExplicitBreakActive4Min, rsBench.gsExplicitBreakActive4Min, PARITY_TOL, 'gsExplicitBreakActive4Min')
  assertClose(tsBench.gsExplicitBreakOrth24Max, rsBench.gsExplicitBreakOrth24Max, 1e-11, 'gsExplicitBreakOrth24Max')

  logGate(
    'USMG-3',
    'Zero-Dependency Rust Crate Hygiene, Freshness, and < 1e-9 TS <-> Rust Cross-Parity',
    `mode=${activeMode}, Rust elapsed=${rs.elapsedMs.toFixed(1)} ms, 0 deps, 0 unsafe, exact < 1e-9 parity across all 27 micro-benchmark observables`,
    t3,
  )

  // ===============================================================================================
  // GATE 4: CONSTRUCTIVE LEAN 4.35.0 GRADE-A HYGIENE, PRIVATE LEAK SCAN & DOSSIER AUDIT
  // ===============================================================================================
  const t4 = performance.now()
  assert(existsSync(LEAN_PATH), 'Lean proof module exists')
  const leanRaw = readFileSync(LEAN_PATH, 'utf8')
  const leanLines = leanRaw.split('\n')
  assert(leanLines[0]?.trim() === 'module', 'Lean line 1 is `module`')
  const first60 = leanLines.slice(0, 60).join('\n')
  assert(first60.includes('Scope:'), 'Lean docstring includes Scope: in first 60 lines')
  assert(first60.includes('Does not prove:'), 'Lean docstring includes Does not prove: in first 60 lines')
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
    'thm_usmg_kramers_determinant_nonneg_and_paired_positivity',
    'thm_usmg_spin7_28_bilinear_symmetry_cancellation',
    'thm_usmg_unquenched_reweighting_and_covariance_backreaction',
    'thm_usmg_symplectic_leapfrog_reversibility_and_volume_preservation',
    'thm_usmg_luttinger_zero_and_two_pole_gap',
  ]
  assert(
    publicTheorems.length === 5 && expectedTheorems.every((t) => publicTheorems.includes(t)),
    `Lean declares exact 5 public theorems (got ${publicTheorems.join(', ')})`,
  )

  const privateRules: readonly RegExp[] = [
    /\/(Users|home)\/[A-Za-z0-9._-]+\//,
    /\b[A-Za-z0-9][A-Za-z0-9-]*-[A-Za-z0-9-]*\.local\b/,
    /\bnote\/project\//,
    /\bbase\/crew\//,
    /\btask\/term\//,
    /\b[A-Za-z0-9_-]+\.worktree\//,
    /\blap[t]ops?\b/i,
  ]
  const filesToScan = [TS_ENGINE_PATH, RUST_CARGO, RUST_MAIN, LEAN_PATH, THIS_PATH, NOTE_PATH]
  assert(existsSync(NOTE_PATH), 'Dossier note exists')
  for (const fp of filesToScan) {
    const txt = readFileSync(fp, 'utf8')
    for (const rule of privateRules) {
      assert(!rule.test(txt), `Private leak rule ${rule.source} matched in ${fp}`)
    }
  }

  const tsEngineTxt = readFileSync(TS_ENGINE_PATH, 'utf8')
  const thisTxt = readFileSync(THIS_PATH, 'utf8')
  const mathRandRe = new RegExp('\\bMath' + '\\.' + 'random\\b')
  assert(!mathRandRe.test(tsEngineTxt), 'TS engine has zero unseeded host randomness')
  assert(!mathRandRe.test(thisTxt), 'Verifier has zero unseeded host randomness')

  const noteTxt = readFileSync(NOTE_PATH, 'utf8')
  assert(!/[—–;]/.test(noteTxt), 'Dossier note contains zero em-dashes, en-dashes, or semicolons')
  assert(!/\b(FP-\d+|IMP-\d+)\b/.test(noteTxt), 'Dossier note contains zero internal tracking IDs (FP-*, IMP-*)')
  for (const thm of expectedTheorems) {
    assert(noteTxt.includes(thm), `Dossier references theorem ${thm}`)
  }

  logGate(
    'USMG-4',
    'Constructive Lean 4.35.0 Grade-A Static Hygiene (5 Headlines), Leak Scan, and Dossier Audit',
    `5/5 headline theorems, 0 forbidden tokens, 0 private leaks across ${filesToScan.length} files`,
    t4,
  )

  // ===============================================================================================
  // GATE 5: 10/10 LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS KILLED VIA runMutantSuite
  // ===============================================================================================
  const t5 = performance.now()
  const mutants: readonly MutantCase[] = [
    {
      id: 'USMG-M01',
      name: 'corrupted_octonion_sign_breaks_clifford_and_yukawa_orth',
      description: 'Flipping one entry sign in Gamma_6 destroys Cl(0, 7) anticommutation and S^7 Yukawa orthogonality',
      run: () => {
        const bad = checkOctonionAlgebra(true)
        assertNumericMutantRejected(bad.maxCliffordErr, 0.0, 1e-3, 'USMG-M01-cliff')
        assertNumericMutantRejected(bad.maxYukawaOrthErr, 0.0, 1e-3, 'USMG-M01-orth')
      },
    },
    {
      id: 'USMG-M02',
      name: 'u2_phase_twist_breaks_kramers_determinant_positivity',
      description: 'Breaking SU(2) pseudo-reality via U(2) twist and complex chemical potential produces severe sign problem',
      run: () => {
        const bad = runU2SignControl(16, 0.45, 0.55, 0x51a70002n)
        assertMutantRejected(
          () => bad.maxImagRatio < 1e-6 && bad.negativeRealCount === 0 && bad.avgPhaseAbs > 0.99,
          'USMG-M02',
        )
      },
    },
    {
      id: 'USMG-M03',
      name: 'flipped_schur_sign_breaks_dense_determinant_parity',
      description: 'Flipping -K_oe D_ee^{-1} K_eo to +K_oe D_ee^{-1} K_eo in Schur complement diverges from exact dense LU',
      run: () => {
        const good = probeSchurVsDenseRelErr(false)
        assert(good < 1e-11, `Healthy Schur err=${good}`)
        const bad = probeSchurVsDenseRelErr(true)
        assertNumericMutantRejected(bad, 0.0, 1e-2, 'USMG-M03')
      },
    },
    {
      id: 'USMG-M04',
      name: 'asymmetric_perturbation_breaks_pfaffian_squared_identity',
      description: 'Breaking skew-symmetry A^T = -A destroys the exact Pf(A)^2 = det(A) identity',
      run: () => {
        const good = probePfaffianSqRelErr(false)
        assert(good < 1e-11, `Healthy Pfaffian err=${good}`)
        const bad = probePfaffianSqRelErr(true)
        assertNumericMutantRejected(bad, 0.0, 1e-2, 'USMG-M04')
      },
    },
    {
      id: 'USMG-M05',
      name: 'wrong_fermion_gauge_force_sign_fails_fd_check',
      description: 'Flipping unquenched fermion gauge force sign breaks analytic-vs-finite-difference force parity',
      run: () => {
        const good = probeHmcForceFdRelErr({})
        assert(good.gaugeRelErr < 1e-6, `Healthy gauge force err=${good.gaugeRelErr}`)
        const bad = probeHmcForceFdRelErr({ flipGaugeForceSign: true })
        assertNumericMutantRejected(bad.gaugeRelErr, 0.0, 1e-2, 'USMG-M05')
      },
    },
    {
      id: 'USMG-M06',
      name: 'wrong_fermion_rotor_force_sign_fails_fd_check',
      description: 'Flipping unquenched fermion rotor force sign breaks analytic-vs-finite-difference rotor force parity',
      run: () => {
        const good = probeHmcForceFdRelErr({})
        assert(good.rotorRelErr < 1e-6, `Healthy rotor force err=${good.rotorRelErr}`)
        const bad = probeHmcForceFdRelErr({ flipRotorForceSign: true })
        assertNumericMutantRejected(bad.rotorRelErr, 0.0, 1e-2, 'USMG-M06')
      },
    },
    {
      id: 'USMG-M07',
      name: 'asymmetric_euler_step_destroys_symplectic_reversibility',
      description: 'Replacing Velocity-Verlet with non-reversible Euler destroys exact forward-backward reversibility',
      run: () => {
        const good = probeReversibilityErr(false)
        assert(good < 1e-11, `Healthy reversibility err=${good}`)
        const bad = probeReversibilityErr(true)
        assertNumericMutantRejected(bad, 0.0, 1e-3, 'USMG-M07')
      },
    },
    {
      id: 'USMG-M08',
      name: 'quenched_constant_weight_kills_reweighting_backreaction',
      description: 'Setting determinant weights w_i = 1 eliminates unquenched fermion-loop rotor stiffness backreaction',
      run: () => {
        const goodShift = probeReweightingBackreactionShift(false)
        assert(goodShift > 0.05, `Healthy reweighting backreaction shift=${goodShift}`)
        const badShift = probeReweightingBackreactionShift(true)
        assertMutantRejected(() => badShift > 0.02, 'USMG-M08')
      },
    },
    {
      id: 'USMG-M09',
      name: 'explicit_majorana_mass_triggers_spin7_bilinear_detector',
      description: 'Turning on m_break = 0.6 breaks Spin(7) and activates the 4 Gamma_1 Fano bilinear channels above 0.25',
      run: () => {
        const bad = probeBilinearBreakAndLuttinger({ mBreak: 0.6 })
        assertMutantRejected(() => bad.active4Min < 0.05 && bad.maxBilinear < 0.08, 'USMG-M09')
      },
    },
    {
      id: 'USMG-M10',
      name: 'scalar_higgs_alignment_destroys_luttinger_zero_signature',
      description: 'Aligning scalar bilinear field phi_0 = 1 drives |Re G_1(0)| >> 0, violating the Luttinger-zero signature',
      run: () => {
        const bad = probeBilinearBreakAndLuttinger({ higgsScalarAligned: true })
        assertNumericMutantRejected(bad.absReG1Zero, 0.0, 0.10, 'USMG-M10')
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
    'USMG-5',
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
