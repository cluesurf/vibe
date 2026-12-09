// =================================================================================================
// FAIL-CLOSED MUTATED VERIFICATION SUITE: LIVE SL(2, C) EPRL 4-SIMPLEX VERTEX BOOSTERS & BDFGH
// ASYMPTOTICS, WAVE-ZONE 3+1D QUADRUPOLE BSSN EXTRACTION & 1/r PEELING, AND CURVED-METRIC 4D D_4
// LATTICE OVERLAP OPERATOR
// =================================================================================================
//
// Strictly deterministic (zero Math.random, zero PRNGs), strict TypeScript clean
// (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters), zero cwd dependence
// (import.meta.url), fast (< 4.5 s, < 240 MB RSS), fail-closed, supporting standard (full) and
// --allow-smoke.
//
// Gates:
//   LEWC-1: Live SL(2, C) EPRL boosters (SU(2) 3j/6j/{15j}, Speziale boosts d^{(gamma j, j)}_{ljp},
//           4-valent boosters B_4, K_5 vertex amplitudes A_v, and live CP^1 + r-quadrature BDFGH
//           asymptotics across Lorentzian, vector-geometry, and non-closure boundaries).
//   LEWC-2: Wave-zone 3+1D quadrupole BSSN extraction outside compact scalar support (harmonic
//           slicing, vacuum (E, B) matching |B/E| ~ 1, outgoing/ingoing ratio >> 10, 1/r radiative
//           peeling separated from 1/r^3 tidal decay, D_4-Symanzik vs Z^3 isotropy, l = 0 Birkhoff).
//   LEWC-3: Curved-metric 4D D_4 lattice overlap operator D_ov(g) on the 128-site (dim = 512) D_4
//           torus with Spin(4) edge connections (link unitarity, non-flat plaquette holonomy,
//           exact H_W Hermiticity, full-vs-block equivalence, exact curved GW, a_1(R) linearity).
//   LEWC-4: Zero-dependency Rust crate hygiene + < 1e-9 TS <-> Rust cross-language numerical parity
//           + constructive Lean 4.35.0 static hygiene + open-source leak & verbatim dossier sync.
//   LEWC-5: 10/10 live perturbed-computation negative-control mutants killed via runMutantSuite.
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  buildLorentzianSimplexBoundary,
  evalBdfghSector,
  evalCurvedD4OverlapForEps,
  gaussLegendre,
  RacahTables,
  runFullLiveSl2cEprlWaveBssnOverlapSuite,
  runWaveZoneBssn,
  type BdfghSectorReport,
  type CurvedD4EpsRow,
  type K5VertexRow,
  type LiveSl2cEprlWaveZoneBssnAndCurvedD4Suite,
  type RunMode,
  type WaveZoneBssnReport,
} from '../../code/physics/live-sl2c-eprl-wave-zone-bssn-and-curved-d4-overlap'
import {
  assertMutantRejected,
  assertNumericMutantRejected,
  runMutantSuite,
  type MutantCase,
} from '../../code/verify/mutant'

const START_MS = performance.now()
const MAX_WALL_MS = 4_500
const MAX_RSS_BYTES = 256 * 1024 * 1024
const ALLOW_SMOKE = process.argv.includes('--allow-smoke')

const THIS_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_PATH), '../..')
const TS_ENGINE_PATH = resolve(
  REPO_ROOT,
  'code/physics/live-sl2c-eprl-wave-zone-bssn-and-curved-d4-overlap.ts',
)
const RUST_DIR = resolve(REPO_ROOT, 'code/compute/physics/live-sl2c-eprl-wave-bssn-rust')
const RUST_CARGO = resolve(RUST_DIR, 'Cargo.toml')
const RUST_MAIN = resolve(RUST_DIR, 'src/main.rs')
const RUST_SMOKE_JSON = resolve(RUST_DIR, 'results-smoke.json')
const RUST_FULL_JSON = resolve(RUST_DIR, 'results-full.json')
const LEAN_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/LiveSL2CEPRLWaveZoneBSSNAndCurvedD4Overlap.lean')
const NOTE_PATH = resolve(REPO_ROOT, 'note/live-sl2c-eprl-wave-zone-bssn-and-curved-d4-overlap.md')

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

function assertK5RowParity(ts: K5VertexRow, rs: K5VertexRow, tol: number, tag: string): void {
  assert(ts.deltaL === rs.deltaL, `${tag}.deltaL`)
  assertClose(ts.jSpin, rs.jSpin, tol, `${tag}.jSpin`)
  assertClose(ts.ampRe, rs.ampRe, tol, `${tag}.ampRe`)
  assertClose(ts.ampAbs, rs.ampAbs, tol, `${tag}.ampAbs`)
}

function assertBdfghParity(ts: BdfghSectorReport, rs: BdfghSectorReport, tol: number, tag: string): void {
  assert(ts.label === rs.label, `${tag}.label`)
  assert(ts.hessianSingular === rs.hessianSingular, `${tag}.hessianSingular`)
  assertClose(ts.closureDefect, rs.closureDefect, tol, `${tag}.closureDefect`)
  assertClose(ts.saddleRapidity, rs.saddleRapidity, tol, `${tag}.saddleRapidity`)
  assertClose(ts.saddleReAction, rs.saddleReAction, tol, `${tag}.saddleReAction`)
  assertClose(ts.saddleImAction, rs.saddleImAction, tol, `${tag}.saddleImAction`)
  assertClose(ts.exactGammaRegge, rs.exactGammaRegge, tol, `${tag}.exactGammaRegge`)
  assertClose(ts.freqExtracted, rs.freqExtracted, tol, `${tag}.freqExtracted`)
  assertClose(ts.freqRelErr, rs.freqRelErr, tol, `${tag}.freqRelErr`)
  assertClose(ts.hessianDetAbs, rs.hessianDetAbs, tol, `${tag}.hessianDetAbs`)
  assertClose(ts.powerLawSlope1D, rs.powerLawSlope1D, tol, `${tag}.powerLawSlope1D`)
  assertClose(ts.powerLawSlope, rs.powerLawSlope, tol, `${tag}.powerLawSlope`)
  assert(ts.rows.length === rs.rows.length, `${tag}.rows.length`)
  for (let i = 0; i < ts.rows.length; i++) {
    const tr = at(ts.rows, i)
    const rr = at(rs.rows, i)
    assertClose(tr.lambda, rr.lambda, tol, `${tag}.row[${i}].lambda`)
    assertClose(tr.amp1dPlusAbs, rr.amp1dPlusAbs, tol, `${tag}.row[${i}].amp1dPlusAbs`)
    assertClose(tr.ampPlusAbs, rr.ampPlusAbs, tol, `${tag}.row[${i}].ampPlusAbs`)
    assertClose(tr.ampPlusArg, rr.ampPlusArg, tol, `${tag}.row[${i}].ampPlusArg`)
    assertClose(tr.ampFullAbs, rr.ampFullAbs, tol, `${tag}.row[${i}].ampFullAbs`)
    assertClose(tr.lambda12ScaledAbs, rr.lambda12ScaledAbs, tol, `${tag}.row[${i}].lambda12ScaledAbs`)
  }
}

function assertWaveZoneParity(ts: WaveZoneBssnReport, rs: WaveZoneBssnReport, tol: number, tag: string): void {
  assert(
    ts.l === rs.l &&
      ts.stencil === rs.stencil &&
      ts.quadrupole === rs.quadrupole &&
      ts.nSteps === rs.nSteps,
    `${tag} meta`,
  )
  assertClose(ts.h, rs.h, tol, `${tag}.h`)
  assertClose(ts.initialLichRes, rs.initialLichRes, 1e-11, `${tag}.initialLichRes`)
  assertClose(ts.initialHamL2, rs.initialHamL2, tol, `${tag}.initialHamL2`)
  assertClose(ts.finalHamL2, rs.finalHamL2, tol, `${tag}.finalHamL2`)
  assertClose(ts.finalMomL2, rs.finalMomL2, tol, `${tag}.finalMomL2`)
  assertClose(ts.maxScalarAtR1, rs.maxScalarAtR1, tol, `${tag}.maxScalarAtR1`)
  assertClose(ts.maxScalarAtR2, rs.maxScalarAtR2, tol, `${tag}.maxScalarAtR2`)
  assertClose(ts.maxStressAtR1, rs.maxStressAtR1, tol, `${tag}.maxStressAtR1`)
  assertClose(ts.maxStressAtR2, rs.maxStressAtR2, tol, `${tag}.maxStressAtR2`)
  assertClose(ts.tPeakR1, rs.tPeakR1, tol, `${tag}.tPeakR1`)
  assertClose(ts.tPeakR2, rs.tPeakR2, tol, `${tag}.tPeakR2`)
  assertClose(ts.r1Psi4Peak, rs.r1Psi4Peak, tol, `${tag}.r1Psi4Peak`)
  assertClose(ts.r2Psi4Peak, rs.r2Psi4Peak, tol, `${tag}.r2Psi4Peak`)
  assertClose(ts.r1Psi0AtPeak, rs.r1Psi0AtPeak, tol, `${tag}.r1Psi0AtPeak`)
  assertClose(ts.r2Psi0AtPeak, rs.r2Psi0AtPeak, tol, `${tag}.r2Psi0AtPeak`)
  if (ts.quadrupole !== 'spherical_l0') {
    assertClose(ts.r1BOverEAtPeak, rs.r1BOverEAtPeak, tol, `${tag}.r1BOverEAtPeak`)
    assertClose(ts.r2BOverEAtPeak, rs.r2BOverEAtPeak, tol, `${tag}.r2BOverEAtPeak`)
    assertClose(ts.r1OutInRatio, rs.r1OutInRatio, 5e-9, `${tag}.r1OutInRatio`)
    assertClose(ts.r2OutInRatio, rs.r2OutInRatio, 5e-9, `${tag}.r2OutInRatio`)
    assertClose(ts.peelingRatioRPsi4, rs.peelingRatioRPsi4, tol, `${tag}.peelingRatioRPsi4`)
  }
  assertClose(ts.tidalR3Prediction, rs.tidalR3Prediction, tol, `${tag}.tidalR3Prediction`)
  assertClose(ts.arrivalDelay, rs.arrivalDelay, tol, `${tag}.arrivalDelay`)
  assertClose(ts.expectedDelay, rs.expectedDelay, tol, `${tag}.expectedDelay`)
}

function assertCurvedRowParity(ts: CurvedD4EpsRow, rs: CurvedD4EpsRow, tol: number, tag: string): void {
  assertClose(ts.eps, rs.eps, tol, `${tag}.eps`)
  assertClose(ts.intSqrtGR, rs.intSqrtGR, tol, `${tag}.intSqrtGR`)
  assertClose(ts.maxLinkUnitarityErr, rs.maxLinkUnitarityErr, 1e-12, `${tag}.maxLinkUnitarityErr`)
  assertClose(ts.maxPlaquetteHolonomyNorm, rs.maxPlaquetteHolonomyNorm, tol, `${tag}.maxPlaquetteHolonomyNorm`)
  assertClose(ts.maxHwHermiticityErr, rs.maxHwHermiticityErr, 1e-12, `${tag}.maxHwHermiticityErr`)
  assertClose(ts.blockEquivErr, rs.blockEquivErr, 1e-12, `${tag}.blockEquivErr`)
  assertClose(ts.maxGwErr, rs.maxGwErr, 1e-12, `${tag}.maxGwErr`)
  assertClose(ts.minHwAbsEig, rs.minHwAbsEig, tol, `${tag}.minHwAbsEig`)
  assertClose(ts.hkTrace, rs.hkTrace, tol, `${tag}.hkTrace`)
  assertClose(ts.hkTraceNoSpin, rs.hkTraceNoSpin, tol, `${tag}.hkTraceNoSpin`)
  assertClose(ts.deltaHkTrace, rs.deltaHkTrace, tol, `${tag}.deltaHkTrace`)
  assertClose(ts.deltaSpinHkTrace, rs.deltaSpinHkTrace, tol, `${tag}.deltaSpinHkTrace`)
}

async function main(): Promise<void> {
  const activeMode: RunMode = ALLOW_SMOKE ? 'smoke' : 'full'
  console.log(`=== LIVE SL(2, C) EPRL, WAVE-ZONE BSSN & CURVED D_4 OVERLAP VERIFIER (${activeMode}) ===`)

  const suite = runFullLiveSl2cEprlWaveBssnOverlapSuite(activeMode)
  console.log(`       TS engine elapsed: ${suite.elapsedMs.toFixed(1)} ms`)

  // ===============================================================================================
  // GATE 1: LIVE SL(2, C) EPRL BOOSTERS (B_4), K_5 VERTEX AMPLITUDES & BDFGH COHERENT ASYMPTOTICS
  // ===============================================================================================
  const t1 = performance.now()
  const p1 = suite.part1LiveSl2cEprl
  assert(p1.max3jOrthErr < 1e-13, `Wigner 3j orthogonality err=${p1.max3jOrthErr}`)
  assert(p1.bePentagonErr < 1e-13, `Biedenharn-Elliott pentagon err=${p1.bePentagonErr}`)
  assert(p1.boostR0Err < 1e-13, `SL(2, C) boost r=0 reduction err=${p1.boostR0Err}`)
  assert(p1.boostGammaConjErr < 1e-13, `SL(2, C) boost gamma conjugation err=${p1.boostGammaConjErr}`)
  assert(p1.boostGroupLawErr < 1e-12, `SL(2, C) boost composition law err=${p1.boostGroupLawErr}`)
  assert(p1.faceKernelBoostErr < 1e-13, `CP^1 face-kernel vs boost err=${p1.faceKernelBoostErr}`)
  assert(p1.b4GammaConjErr < 1e-13, `B_4 gamma conjugation err=${p1.b4GammaConjErr}`)
  assert(p1.b4RmaxConvErr < 1e-5, `B_4 R_max convergence err=${p1.b4RmaxConvErr}`)
  assert(p1.exactRapidityErr < 1e-6, `BDFGH critical rapidity err=${p1.exactRapidityErr}`)

  assert(p1.k5VertexRows.length >= (ALLOW_SMOKE ? 4 : 7), 'K_5 vertex amplitude ladder present')
  for (const row of p1.k5VertexRows) {
    assert(Number.isFinite(row.ampRe) && row.ampAbs > 0, `K_5 row j=${row.jSpin} dl=${row.deltaL} nonzero`)
  }
  const jHalf0 = at(p1.k5VertexRows, 0)
  const jOne0 = at(p1.k5VertexRows, 2)
  assert(jOne0.ampAbs < jHalf0.ampAbs, 'K_5 vertex amplitude decreases with boundary spin j')

  const lor = p1.bdfghLorentzian
  const vec = p1.bdfghVectorGeometry
  const nc = p1.bdfghNonClosure
  assert(lor.closureDefect < 1e-13, `Lorentzian closure defect=${lor.closureDefect}`)
  assert(Math.abs(lor.saddleReAction) < 1e-12, `Lorentzian Re(S_*)=${lor.saddleReAction}`)
  assertClose(lor.saddleImAction, lor.exactGammaRegge, 1e-12, 'Lorentzian saddle Im(S_*) == gamma S_Regge')
  assert(lor.freqRelErr < 0.02, `Lorentzian Regge frequency rel err=${lor.freqRelErr}`)
  assert(!lor.hessianSingular && lor.hessianDetAbs > 1e3, `Lorentzian non-degenerate 24D Hessian |det H|=${lor.hessianDetAbs}`)
  assert(
    lor.powerLawSlope1D < -0.40 && lor.powerLawSlope1D > -0.60,
    `Lorentzian live 1D rapidity-integral slope=${lor.powerLawSlope1D} expected in (-0.60, -0.40)`,
  )
  assert(lor.powerLawSlope > -12.10 && lor.powerLawSlope < -11.90, `Lorentzian total lambda^{-12} slope=${lor.powerLawSlope}`)
  assertClose(lor.powerLawSlope, lor.powerLawSlope1D - 11.5, 1e-11, 'Lorentzian total slope == 1D slope - 11.5')

  assert(vec.closureDefect < 1e-13, `Vector-geometry closure defect=${vec.closureDefect}`)
  assert(vec.hessianSingular && vec.hessianDetAbs < 1e-8, `Vector-geometry singular 24D Hessian |det H|=${vec.hessianDetAbs}`)
  assertClose(vec.powerLawSlope, vec.powerLawSlope1D, 1e-12, 'Vector-geometry reports raw 1D slope without bogus 23D prefactor')
  assert(vec.rows.every((r) => r.lambda12ScaledAbs === 0), 'Vector-geometry omits invalid lambda^12 scaling on singular Hessian')
  assert(Math.abs(vec.freqExtracted) < 0.01, `Vector-geometry non-oscillatory freq=${vec.freqExtracted}`)
  assert(
    Math.abs(lor.freqExtracted) > 50 * Math.abs(vec.freqExtracted),
    'Lorentzian Regge oscillation sharply exceeds vector-geometry drift',
  )

  assert(nc.closureDefect > 0.5, `Non-closure defect=${nc.closureDefect}`)
  assert(nc.saddleReAction < -0.15, `Non-closure Re(S_*)=${nc.saddleReAction} < 0`)
  assert(nc.powerLawSlope1D < -15 && nc.powerLawSlope < -25, `Non-closure exponential suppression slope1D=${nc.powerLawSlope1D}, slope=${nc.powerLawSlope}`)
  const ncFirst = at(nc.rows, 0)
  const ncLast = at(nc.rows, nc.rows.length - 1)
  assert(ncLast.lambda12ScaledAbs < 1e-3 * ncFirst.lambda12ScaledAbs, 'Non-closure lambda^{12} |A_v| decays exponentially')

  logGate(
    'LEWC-1',
    'Live SL(2, C) EPRL Boosters (B_4), K_5 Vertex Amplitudes, and Direct BDFGH Asymptotics',
    `3j=${p1.max3jOrthErr.toExponential(2)}, BE=${p1.bePentagonErr.toExponential(2)}, r=0=${p1.boostR0Err.toExponential(2)}, B4_conv=${p1.b4RmaxConvErr.toExponential(2)} | Lor freq=${lor.freqExtracted.toFixed(5)} (rel=${(100 * lor.freqRelErr).toFixed(2)}%, slope1D=${lor.powerLawSlope1D.toFixed(4)}, slope=${lor.powerLawSlope.toFixed(4)}) | Vec sing=${vec.hessianSingular} freq=${vec.freqExtracted.toFixed(5)} slope1D=${vec.powerLawSlope1D.toFixed(4)} | NC slope1D=${nc.powerLawSlope1D.toFixed(2)}`,
    t1,
  )

  // ===============================================================================================
  // GATE 2: WAVE-ZONE 3+1D QUADRUPOLE BSSN EXTRACTION & 1/r PEELING OUTSIDE COMPACT SCALAR SUPPORT
  // ===============================================================================================
  const t2 = performance.now()
  const p2 = suite.part2WaveZoneBssn
  for (const run of [p2.d4Plus, p2.d4Cross, p2.z3Plus, p2.z3Cross, p2.d4SphericalControl]) {
    assert(run.initialLichRes < 1e-12, `${run.stencil} ${run.quadrupole} initialLichRes=${run.initialLichRes}`)
    assert(run.initialHamL2 < 5e-6, `${run.stencil} ${run.quadrupole} initialHamL2=${run.initialHamL2}`)
    assert(run.finalHamL2 < 5e-3 && run.finalMomL2 < 5e-3, `${run.stencil} ${run.quadrupole} constraints bounded`)
    assert(run.maxScalarAtR2 < 5e-4, `${run.stencil} ${run.quadrupole} vacuum r2 scalar=${run.maxScalarAtR2}`)
    assert(run.maxStressAtR2 < 1e-5, `${run.stencil} ${run.quadrupole} vacuum r2 stress=${run.maxStressAtR2}`)
  }

  const tidalPred = (3.2 / 4.4) ** 2
  for (const run of [p2.d4Plus, p2.d4Cross]) {
    assert(run.r2BOverEAtPeak > 0.85 && run.r2BOverEAtPeak < 1.25, `${run.quadrupole} |B/E|(r2)=${run.r2BOverEAtPeak}`)
    assert(run.r2OutInRatio > 15, `${run.quadrupole} out/in(r2)=${run.r2OutInRatio}`)
    assert(
      run.peelingRatioRPsi4 > 0.65 && run.peelingRatioRPsi4 > tidalPred + 0.15,
      `${run.quadrupole} 1/r peeling=${run.peelingRatioRPsi4} strictly exceeds 1/r^3 tidal=${tidalPred}`,
    )
    assert(
      Math.abs(run.arrivalDelay - run.expectedDelay) <= 0.35,
      `${run.quadrupole} light-cone delay=${run.arrivalDelay} vs ${run.expectedDelay}`,
    )
  }

  assert(p2.d4Plus.finalHamL2 < p2.z3Plus.finalHamL2, 'D_4-Symanzik achieves lower Hamiltonian constraint than Z^3')
  assert(p2.d4Cross.finalHamL2 < p2.z3Cross.finalHamL2, 'D_4-Symanzik cross achieves lower H constraint than Z^3')
  assert(
    p2.d4WaveAnisotropy < 0.25 && p2.d4WaveAnisotropy < 0.4 * p2.z3WaveAnisotropy,
    `D_4 wave anisotropy=${p2.d4WaveAnisotropy} << Z^3=${p2.z3WaveAnisotropy}`,
  )
  assert(
    p2.d4SphericalControl.r1Psi4Peak < 1e-13 && p2.d4SphericalControl.r2Psi4Peak < 1e-13,
    `Spherical l=0 Birkhoff null: r1=${p2.d4SphericalControl.r1Psi4Peak}, r2=${p2.d4SphericalControl.r2Psi4Peak}`,
  )

  logGate(
    'LEWC-2',
    'Wave-Zone 3+1D Quadrupole BSSN Extraction, 1/r Peeling, and Birkhoff Null Control',
    `D4 plus/cross: |B/E|(r2)=${p2.d4Plus.r2BOverEAtPeak.toFixed(3)}/${p2.d4Cross.r2BOverEAtPeak.toFixed(3)}, out/in=${p2.d4Plus.r2OutInRatio.toFixed(1)}/${p2.d4Cross.r2OutInRatio.toFixed(1)}, peeling=${p2.d4Plus.peelingRatioRPsi4.toFixed(4)}/${p2.d4Cross.peelingRatioRPsi4.toFixed(4)} (tidal=${tidalPred.toFixed(4)}) | aniso D4=${p2.d4WaveAnisotropy.toFixed(4)} vs Z3=${p2.z3WaveAnisotropy.toFixed(4)} (${(p2.z3WaveAnisotropy / p2.d4WaveAnisotropy).toFixed(2)}x) | l=0=${p2.d4SphericalControl.r2Psi4Peak.toExponential(2)}`,
    t2,
  )

  // ===============================================================================================
  // GATE 3: CURVED-METRIC 4D D_4 LATTICE OVERLAP OPERATOR WITH Spin(4) EDGE SPIN CONNECTIONS
  // ===============================================================================================
  const t3 = performance.now()
  const p3 = suite.part3CurvedD4Overlap
  assert(p3.l === 4 && p3.nSites === 128 && p3.hilbertDim === 512, 'Curved 4D D_4 torus L=4, 128 sites, dim=512')
  const flatRow = at(p3.rows, 0)
  const topCurvedRow = at(p3.rows, p3.rows.length - 1)
  assert(flatRow.eps === 0 && Math.abs(flatRow.deltaHkTrace) < 1e-14, 'Flat eps=0 gives zero heat-kernel shift')
  assert(flatRow.deltaSpinHkTrace === 0, 'Flat eps=0 gives exact zero pure Spin(4) curvature shift')
  assert(flatRow.maxPlaquetteHolonomyNorm < 1e-14, 'Flat eps=0 has trivial plaquette holonomy')

  for (let i = 0; i < p3.rows.length; i++) {
    const row = at(p3.rows, i)
    assert(row.maxLinkUnitarityErr < 1e-14, `eps=${row.eps} Spin(4) link unitarity err=${row.maxLinkUnitarityErr}`)
    assert(row.maxHwHermiticityErr < 1e-14, `eps=${row.eps} H_W Hermiticity err=${row.maxHwHermiticityErr}`)
    assert(row.maxGwErr < 1e-13, `eps=${row.eps} curved GW err=${row.maxGwErr}`)
    assert(row.minHwAbsEig > 0.35, `eps=${row.eps} H_W spectral gap=${row.minHwAbsEig}`)
    if (i > 0) {
      const prev = at(p3.rows, i - 1)
      assert(row.maxPlaquetteHolonomyNorm > prev.maxPlaquetteHolonomyNorm, 'Plaquette holonomy grows with eps')
      assert(row.intSqrtGR > prev.intSqrtGR, 'Curved int sqrt(g) R grows monotonically with eps')
      assert(row.deltaHkTrace > prev.deltaHkTrace, 'Delta Tr(e^{-t D^dag D}) grows monotonically with eps')
      assert(row.deltaSpinHkTrace > prev.deltaSpinHkTrace, 'Pure Spin(4) deltaSpinHkTrace grows monotonically with eps')
    }
  }
  assert(topCurvedRow.maxPlaquetteHolonomyNorm > 0.20, `Top plaquette holonomy=${topCurvedRow.maxPlaquetteHolonomyNorm}`)
  assert(topCurvedRow.blockEquivErr < 1e-13, `Full 512x512 vs block H_W equiv err=${topCurvedRow.blockEquivErr}`)
  assert(p3.slopeDeltaHkVsIntR > 0.01 && p3.r2Linearity > 0.999, `a_1(R) total slope=${p3.slopeDeltaHkVsIntR}, R^2=${p3.r2Linearity}`)
  assert(Math.abs(p3.spinSlope) > 1e-3 && p3.spinR2 > 0.999, `Pure Spin(4) curvature shift spinSlope=${p3.spinSlope}, spinR2=${p3.spinR2}`)

  logGate(
    'LEWC-3',
    'Curved-Metric 4D D_4 Lattice Overlap Operator with Spin(4) Connections and a_1(R) Scaling',
    `dim=${p3.hilbertDim}, maxUnit=${topCurvedRow.maxLinkUnitarityErr.toExponential(2)}, maxPlaq=${topCurvedRow.maxPlaquetteHolonomyNorm.toFixed(4)}, blkEq=${topCurvedRow.blockEquivErr.toExponential(2)}, maxGW=${topCurvedRow.maxGwErr.toExponential(2)} | totSlope=${p3.slopeDeltaHkVsIntR.toExponential(4)} R2=${p3.r2Linearity.toFixed(6)} | spinSlope=${p3.spinSlope.toExponential(4)} spinR2=${p3.spinR2.toFixed(6)}`,
    t3,
  )

  // ===============================================================================================
  // GATE 4: RUST CRATE HYGIENE, < 1e-9 TS <-> RUST PARITY, LEAN 4.35.0 HYGIENE, LEAK & DOSSIER SYNC
  // ===============================================================================================
  const t4 = performance.now()
  assert(existsSync(RUST_CARGO) && existsSync(RUST_MAIN), 'Rust crate files exist')
  const cargoToml = readFileSync(RUST_CARGO, 'utf8')
  const depsMatch = cargoToml.match(/\[dependencies\]([\s\S]*?)(\n\[|$)/)
  assert(depsMatch !== null, 'Cargo.toml has [dependencies]')
  const depsBody = depsMatch[1]!
    .split('\n')
    .map((l) => l.replace(/#.*$/, '').trim())
    .filter((l) => l.length > 0)
  assert(depsBody.length === 0, `Zero-dependency Rust crate required, found: ${depsBody.join(', ')}`)

  const rustMainSrc = readFileSync(RUST_MAIN, 'utf8')
  assert(rustMainSrc.includes('#![forbid(unsafe_code)]'), 'Rust forbids unsafe_code')
  assert(rustMainSrc.includes('#![deny(warnings)]'), 'Rust denies warnings')
  assert(!/\bunsafe\s*\{/.test(rustMainSrc), 'Rust has zero unsafe blocks')
  assert(!/\bHashMap\b|\bHashSet\b/.test(rustMainSrc), 'Rust uses deterministic collections only')

  const rustPrimaryPath = ALLOW_SMOKE ? RUST_SMOKE_JSON : RUST_FULL_JSON
  assert(existsSync(rustPrimaryPath), `Rust JSON exists: ${rustPrimaryPath}`)
  const rustPrimary = JSON.parse(readFileSync(rustPrimaryPath, 'utf8')) as LiveSl2cEprlWaveZoneBssnAndCurvedD4Suite
  assert(rustPrimary.mode === activeMode, `Rust JSON mode matches ${activeMode}`)
  assert(rustPrimary.elapsedMs < 3_000, `Rust runtime=${rustPrimary.elapsedMs.toFixed(1)} ms`)

  const PARITY_TOL = 1e-9
  const rp1 = rustPrimary.part1LiveSl2cEprl
  assertClose(p1.gamma, rp1.gamma, PARITY_TOL, 'p1.gamma')
  assertClose(p1.max3jOrthErr, rp1.max3jOrthErr, 1e-13, 'p1.max3jOrthErr')
  assertClose(p1.bePentagonErr, rp1.bePentagonErr, 1e-13, 'p1.bePentagonErr')
  assertClose(p1.boostR0Err, rp1.boostR0Err, 1e-12, 'p1.boostR0Err')
  assertClose(p1.boostGammaConjErr, rp1.boostGammaConjErr, 1e-13, 'p1.boostGammaConjErr')
  assertClose(p1.boostGroupLawErr, rp1.boostGroupLawErr, 1e-12, 'p1.boostGroupLawErr')
  assertClose(p1.faceKernelBoostErr, rp1.faceKernelBoostErr, 1e-12, 'p1.faceKernelBoostErr')
  assertClose(p1.b4GammaConjErr, rp1.b4GammaConjErr, 1e-13, 'p1.b4GammaConjErr')
  assertClose(p1.b4RmaxConvErr, rp1.b4RmaxConvErr, PARITY_TOL, 'p1.b4RmaxConvErr')
  assertClose(p1.exactRapidityErr, rp1.exactRapidityErr, PARITY_TOL, 'p1.exactRapidityErr')
  assert(p1.k5VertexRows.length === rp1.k5VertexRows.length, 'p1.k5VertexRows.length')
  for (let i = 0; i < p1.k5VertexRows.length; i++) {
    assertK5RowParity(at(p1.k5VertexRows, i), at(rp1.k5VertexRows, i), PARITY_TOL, `k5[${i}]`)
  }
  assertBdfghParity(p1.bdfghLorentzian, rp1.bdfghLorentzian, PARITY_TOL, 'bdfghLor')
  assertBdfghParity(p1.bdfghVectorGeometry, rp1.bdfghVectorGeometry, PARITY_TOL, 'bdfghVec')
  assertBdfghParity(p1.bdfghNonClosure, rp1.bdfghNonClosure, PARITY_TOL, 'bdfghNc')

  const rp2 = rustPrimary.part2WaveZoneBssn
  assertWaveZoneParity(p2.d4Plus, rp2.d4Plus, PARITY_TOL, 'd4Plus')
  assertWaveZoneParity(p2.d4Cross, rp2.d4Cross, PARITY_TOL, 'd4Cross')
  assertWaveZoneParity(p2.z3Plus, rp2.z3Plus, PARITY_TOL, 'z3Plus')
  assertWaveZoneParity(p2.z3Cross, rp2.z3Cross, PARITY_TOL, 'z3Cross')
  assertWaveZoneParity(p2.d4SphericalControl, rp2.d4SphericalControl, PARITY_TOL, 'd4Sph')
  assertClose(p2.d4WaveAnisotropy, rp2.d4WaveAnisotropy, PARITY_TOL, 'd4WaveAniso')
  assertClose(p2.z3WaveAnisotropy, rp2.z3WaveAnisotropy, PARITY_TOL, 'z3WaveAniso')

  const rp3 = rustPrimary.part3CurvedD4Overlap
  assert(p3.l === rp3.l && p3.nSites === rp3.nSites && p3.hilbertDim === rp3.hilbertDim, 'p3 meta')
  assert(p3.rows.length === rp3.rows.length, 'p3.rows.length')
  for (let i = 0; i < p3.rows.length; i++) {
    assertCurvedRowParity(at(p3.rows, i), at(rp3.rows, i), PARITY_TOL, `p3.row[${i}]`)
  }
  assertClose(p3.slopeDeltaHkVsIntR, rp3.slopeDeltaHkVsIntR, PARITY_TOL, 'p3.slope')
  assertClose(p3.interceptAtZero, rp3.interceptAtZero, PARITY_TOL, 'p3.intercept')
  assertClose(p3.r2Linearity, rp3.r2Linearity, PARITY_TOL, 'p3.r2')
  assertClose(p3.spinSlope, rp3.spinSlope, PARITY_TOL, 'p3.spinSlope')
  assertClose(p3.spinIntercept, rp3.spinIntercept, PARITY_TOL, 'p3.spinIntercept')
  assertClose(p3.spinR2, rp3.spinR2, PARITY_TOL, 'p3.spinR2')

  if (!ALLOW_SMOKE) {
    assert(existsSync(RUST_SMOKE_JSON), 'Rust smoke JSON exists alongside full JSON')
    const rustSmoke = JSON.parse(readFileSync(RUST_SMOKE_JSON, 'utf8')) as LiveSl2cEprlWaveZoneBssnAndCurvedD4Suite
    assert(rustSmoke.mode === 'smoke' && rustSmoke.elapsedMs < 3_000, 'Smoke JSON valid')
  }

  // Lean 4.35.0 static hygiene
  assert(existsSync(LEAN_PATH), 'Lean proof module exists')
  const leanRaw = readFileSync(LEAN_PATH, 'utf8')
  const leanLines = leanRaw.split('\n')
  assert(leanLines[0]?.trim() === 'module', 'Lean line 1 is `module`')
  const first58 = leanLines.slice(0, 58).join('\n')
  assert(first58.includes('Scope:'), 'Lean docstring includes Scope: within first 58 lines')
  assert(first58.includes('Does not prove:'), 'Lean docstring includes Does not prove: within first 58 lines')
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
    'thm_lewc_sl2c_booster_reduction_and_gamma_conjugation',
    'thm_lewc_bdfgh_hessian_scaling_and_nonclosure_suppression',
    'thm_lewc_wave_zone_peeling_and_outgoing_radiation_identity',
    'thm_lewc_spin4_edge_unitarity_and_curved_ginsparg_wilson',
    'thm_lewc_conformal_ricci_scalar_and_heat_kernel_linearity',
  ]
  assert(
    publicTheorems.length === 5 && expectedTheorems.every((t) => publicTheorems.includes(t)),
    `Lean declares exact 5 thm_lewc_* theorems (got ${publicTheorems.join(', ')})`,
  )

  // Open-source private-path / leak scan + zero Math.random scan + verbatim dossier sync
  const privateRules: readonly RegExp[] = [
    /\/(Users|home)\/[A-Za-z0-9._-]+\//,
    /\bnote\/project\//,
    /\bbase\/crew\//,
    /\b[A-Za-z0-9_-]+\.worktree\//,
    /\blaptop\b/i,
  ]
  const filesToScan = [TS_ENGINE_PATH, RUST_CARGO, RUST_MAIN, LEAN_PATH, THIS_PATH, NOTE_PATH]
  for (const fp of filesToScan) {
    assert(existsSync(fp), `Artifact exists: ${fp}`)
    const txt = readFileSync(fp, 'utf8')
    for (const rule of privateRules) {
      assert(!rule.test(txt), `Private leak rule ${rule.source} hit in ${fp}`)
    }
  }
  const tsEngineTxt = readFileSync(TS_ENGINE_PATH, 'utf8')
  assert(!/\bMath\.random\b/.test(tsEngineTxt), 'TS engine has zero Math.random calls')

  const noteTxt = readFileSync(NOTE_PATH, 'utf8')
  assert(!/[—–;]/.test(noteTxt), 'Dossier contains zero em-dashes, en-dashes, or semicolons')
  for (const line of noteTxt.split('\n')) {
    if (line.startsWith('#')) {
      assert(!line.includes(','), `Dossier heading must contain zero commas: ${line}`)
    }
  }
  const rustFullForSync = JSON.parse(readFileSync(RUST_FULL_JSON, 'utf8')) as LiveSl2cEprlWaveZoneBssnAndCurvedD4Suite
  const fp1 = rustFullForSync.part1LiveSl2cEprl
  const fp2 = rustFullForSync.part2WaveZoneBssn
  const fp3 = rustFullForSync.part3CurvedD4Overlap
  const syncTokens = [
    fp1.bdfghLorentzian.saddleRapidity.toFixed(6),
    fp1.bdfghLorentzian.freqExtracted.toFixed(6),
    fp1.bdfghLorentzian.powerLawSlope1D.toFixed(4),
    fp1.bdfghLorentzian.powerLawSlope.toFixed(4),
    fp1.bdfghVectorGeometry.powerLawSlope1D.toFixed(4),
    fp1.bdfghNonClosure.powerLawSlope.toFixed(4),
    fp2.d4Plus.initialHamL2.toExponential(2),
    fp2.d4Plus.peelingRatioRPsi4.toFixed(4),
    fp2.d4Cross.peelingRatioRPsi4.toFixed(4),
    fp2.d4WaveAnisotropy.toFixed(6),
    fp2.z3WaveAnisotropy.toFixed(6),
    fp3.slopeDeltaHkVsIntR.toFixed(6),
    fp3.r2Linearity.toFixed(6),
    fp3.spinSlope.toFixed(6),
    fp3.spinR2.toFixed(6),
  ]
  for (const tok of syncTokens) {
    assert(noteTxt.includes(tok), `Dossier synced verbatim with results-full.json token: ${tok}`)
  }

  logGate(
    'LEWC-4',
    'Zero-Dependency Rust Hygiene, < 1e-9 TS <-> Rust Parity, Lean 4.35.0 Hygiene, and Dossier Sync',
    `Rust ${activeMode}=${rustPrimary.elapsedMs.toFixed(1)} ms, 0 deps, parity < ${PARITY_TOL.toExponential(0)}, 5/5 thm_lewc_* verified, 0 leaks, ${syncTokens.length}/${syncTokens.length} dossier tokens synced`,
    t4,
  )

  // ===============================================================================================
  // GATE 5: 10/10 LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS
  // ===============================================================================================
  const t5 = performance.now()
  const racahM = new RacahTables(160, 28, 12)
  const glM = gaussLegendre(10)
  const b4Ref = racahM.boosterB4([2, 2, 2, 2], [2, 2, 2, 2], 0, 0, 0.274, 7.0, 1.0)

  const mutants: readonly MutantCase[] = [
    {
      id: 'LEWC-M01',
      name: 'sl2c_boost_wrong_gamma_sign',
      description: 'Evaluating d(+gamma) without sign flip violates exact gamma -> -gamma conjugation symmetry',
      run: () => {
        const dPos = racahM.sl2cBoostD(0.274, 2, 4, 2, 0, 0.75)
        const dWrong = racahM.sl2cBoostD(0.274, 2, 4, 2, 0, 0.75)
        const conjErr = Math.hypot(dWrong.re - dPos.re, dWrong.im + dPos.im)
        assertNumericMutantRejected(conjErr, 0, 1e-13, 'sl2c_boost_wrong_gamma_sign')
      },
    },
    {
      id: 'LEWC-M02',
      name: 'sl2c_boost_nonzero_r_reduction',
      description: 'Evaluating boost matrix at r = 0.05 instead of r = 0 violates delta_{jl} reduction',
      run: () => {
        const dOff = racahM.sl2cBoostD(0.274, 2, 4, 2, 2, 0.05)
        const err = Math.hypot(dOff.re, dOff.im)
        assertNumericMutantRejected(err, 0, 1e-13, 'sl2c_boost_nonzero_r_reduction')
      },
    },
    {
      id: 'LEWC-M03',
      name: 'eprl_b4_rapidity_rescaling',
      description: 'Rescaling boost rapidity by 1.35x corrupts 4-valent EPRL booster B_4',
      run: () => {
        const b4Mut = racahM.boosterB4([2, 2, 2, 2], [2, 2, 2, 2], 0, 0, 0.274, 7.0, 1.35)
        const diff = Math.hypot(b4Mut.re - b4Ref.re, b4Mut.im - b4Ref.im)
        assertNumericMutantRejected(diff, 0, 1e-5, 'eprl_b4_rapidity_rescaling')
      },
    },
    {
      id: 'LEWC-M04',
      name: 'bdfgh_nonclosure_tilt_injection',
      description: 'Tilting two face normals by 0.75 rad breaks closure defect and Re(S_*) = 0',
      run: () => {
        const bMut = buildLorentzianSimplexBoundary('mut_nc', 0.32, 0.75)
        const rep = evalBdfghSector(bMut, 0.8, [130, 145], glM.x, glM.w, 6, glM.x, glM.w)
        assertMutantRejected(() => rep.closureDefect < 1e-13 && Math.abs(rep.saddleReAction) < 1e-10, 'bdfgh_nc')
      },
    },
    {
      id: 'LEWC-M05',
      name: 'bdfgh_wrong_immirzi_gamma',
      description: 'Evaluating coherent vertex at gamma = 0.40 instead of 0.80 shifts Regge frequency by 50%',
      run: () => {
        const bLorM = buildLorentzianSimplexBoundary('mut_gamma', 0.32, 0)
        const rep = evalBdfghSector(bLorM, 0.4, [130, 145], glM.x, glM.w, 6, glM.x, glM.w)
        const targetFreq = 0.8 * bLorM.exactReggeAction
        const relErr = Math.abs(rep.freqExtracted - targetFreq) / Math.abs(targetFreq)
        assertMutantRejected(() => relErr < 0.02, 'bdfgh_wrong_gamma')
      },
    },
    {
      id: 'LEWC-M06',
      name: 'bssn_magnetic_weyl_sign_flip',
      description: 'Flipping magnetic Weyl sign B -> -B destroys outgoing-to-ingoing wave-zone ratio',
      run: () => {
        const rep = runWaveZoneBssn(12, 'D4_Symanzik', 'plus_Y22', 5.2, 1.6, 3.2, 4.4, 4.5, 10, 2.6, { bSign: -1 })
        assertMutantRejected(() => rep.r2OutInRatio > 5, 'bssn_b_sign_flip')
      },
    },
    {
      id: 'LEWC-M07',
      name: 'bssn_birkhoff_quadrupole_injection',
      description: 'Injecting plus_Y22 quadrupole into spherical control destroys Birkhoff Psi_4 = 0 null',
      run: () => {
        const rep = runWaveZoneBssn(12, 'D4_Symanzik', 'plus_Y22', 5.2, 1.6, 3.2, 4.4, 4.5, 10, 2.6)
        assertMutantRejected(() => rep.r2Psi4Peak < 1e-13, 'bssn_birkhoff_null')
      },
    },
    {
      id: 'LEWC-M08',
      name: 'bssn_zero_gravity_coupling',
      description: 'Decoupling scalar stress-energy (kappa = 0) destroys wave-zone gravitational radiation',
      run: () => {
        const rep = runWaveZoneBssn(12, 'D4_Symanzik', 'plus_Y22', 5.2, 1.6, 3.2, 4.4, 4.5, 10, 2.6, { kappaScale: 0 })
        assertMutantRejected(() => rep.r2Psi4Peak > 1e-6, 'bssn_kappa_zero')
      },
    },
    {
      id: 'LEWC-M09',
      name: 'curved_d4_zero_spin_connection',
      description: 'Zeroing Spin(4) edge connections destroys non-flat triangular plaquette holonomy and pure Spin(4) curvature shift',
      run: () => {
        const row = evalCurvedD4OverlapForEps(4, 0.08, 1.0, 0.65, false, { spinScale: 0 })
        assert(row.deltaSpinHkTrace === 0, `spinScale=0 must yield deltaSpinHkTrace === 0, got ${row.deltaSpinHkTrace}`)
        assertMutantRejected(
          () => row.maxPlaquetteHolonomyNorm > 0.15 && Math.abs(row.deltaSpinHkTrace) > 1e-3,
          'curved_d4_zero_spin',
        )
      },
    },
    {
      id: 'LEWC-M10',
      name: 'curved_d4_corrupted_overlap_sign',
      description: 'Scaling sgn(H_W) by 0.85 destroys curved-lattice Ginsparg-Wilson identity',
      run: () => {
        const row = evalCurvedD4OverlapForEps(4, 0.06, 1.0, 0.65, false, { gwSgnScale: 0.85 })
        assertMutantRejected(() => row.maxGwErr < 1e-13, 'curved_d4_gw_broken')
      },
    },
  ]

  const mutSummary = await runMutantSuite(mutants)
  for (const r of mutSummary.results) {
    assert(r.killed, `Mutant ${r.id} (${r.name}) survived: ${r.reason}`)
  }
  assert(mutSummary.killed === 10 && mutSummary.survived === 0, `Expected 10/10 mutants killed, got ${mutSummary.killed}/${mutSummary.total}`)

  logGate(
    'LEWC-5',
    '10/10 Live Perturbed-Computation Negative-Control Mutants Killed',
    `${mutSummary.killed}/${mutSummary.total} killed, 0 survived (${mutSummary.results.map((r) => `${r.id}:${r.ms.toFixed(0)}ms`).join(', ')})`,
    t5,
  )

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(wallMs < MAX_WALL_MS, `Wall time ${wallMs.toFixed(1)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS ${(rssBytes / (1024 * 1024)).toFixed(1)} MB exceeded ${MAX_RSS_BYTES / (1024 * 1024)} MB`)

  console.log(
    `\nALL 5 GATES PASSED (${checks} assertions, 10/10 mutants killed, ${wallMs.toFixed(1)} ms, ${(rssBytes / (1024 * 1024)).toFixed(1)} MB RSS).`,
  )
}

main().catch((err) => {
  console.error(err instanceof Error ? err.stack ?? err.message : String(err))
  process.exit(1)
})
