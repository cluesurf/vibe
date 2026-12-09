// =================================================================================================
// FAIL-CLOSED MUTATED VERIFICATION SUITE: CURVED 4D D_4 NEUBERGER OVERLAP a_1(R) HEAT-KERNEL
// EXTRACTION AND GAPPED AREA-LAW MODULAR JACOBSON LOCALITY
// =================================================================================================
//
// Strictly deterministic (zero Math.random, zero PRNGs), strict TypeScript clean
// (--strict --noUncheckedIndexedAccess), zero cwd dependence (import.meta.url),
// fast (< 5 s, < 256 MB RSS), fail-closed, supporting standard (full + smoke) and --allow-smoke.
//
// Gates:
//   CDO-1: Direct curved-background 4D D_4 Neuberger overlap a_1(R) heat-kernel & UV effective
//          action (Spin(4) unitarity, curved GW identity, conformal scalar cancellation, spinor
//          Laplacian vs -2, complete w_Weyl = w_geom + 3 * r_lich, candid SM & Spin(10) N_{0,min}).
//   CDO-2: Gapped area-law ground-state modular locality for Jacobson deltaS = Tr(K_A delta_rho)
//          (qubit 2x4 Heisenberg ladder + qutrit N=6 U_*-link lattice vs chaotic negative controls,
//          Pauli/Gell-Mann k-body Parseval weights, BW linear-ramp alignment, exact first law).
//   CDO-3: Zero-dependency Rust crate hygiene + < 1e-9 TS <-> Rust cross-language numerical parity.
//   CDO-4: Constructive Lean 4.35.0 Grade-A static hygiene (exact 5 public headline theorems) +
//          open-source private-path/leak audit + dossier punctuation & sync audit.
//   CDO-5: 10/10 live perturbed-computation negative-control mutants killed via runMutantSuite.
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  analyzeQubitChaoticControl,
  analyzeQubitLadderMass,
  analyzeQutritChaoticControl,
  measureLowModeLichnerowiczRatio,
  runCurvedD4OverlapAudit,
  runFullCurvedD4OverlapAndJacobsonSuite,
  type CurvedD4OverlapAndJacobsonSuite,
  type ModularStateReport,
  type OverlapM0Row,
  type Part1CurvedD4OverlapReport,
} from '../../code/physics/curved-d4-overlap-a1-and-area-law-jacobson'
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
const TS_ENGINE_PATH = resolve(REPO_ROOT, 'code/physics/curved-d4-overlap-a1-and-area-law-jacobson.ts')
const RUST_DIR = resolve(REPO_ROOT, 'code/compute/physics/curved-d4-overlap-a1-rust')
const RUST_CARGO = resolve(RUST_DIR, 'Cargo.toml')
const RUST_MAIN = resolve(RUST_DIR, 'src/main.rs')
const RUST_SMOKE_JSON = resolve(RUST_DIR, 'results-smoke.json')
const RUST_FULL_JSON = resolve(RUST_DIR, 'results-full.json')
const LEAN_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/CurvedD4OverlapA1AndAreaLawJacobson.lean')
const NOTE_PATH = resolve(REPO_ROOT, 'note/curved-d4-overlap-a1-and-area-law-jacobson.md')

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

interface RustJson extends CurvedD4OverlapAndJacobsonSuite {
  readonly elapsedMs: number
}

function assertPart1Parity(
  ts: Part1CurvedD4OverlapReport,
  rs: Part1CurvedD4OverlapReport,
  tol: number,
): void {
  assert(ts.l0 === rs.l0 && ts.lPerp === rs.lPerp, 'Part1 lattice sizes match')
  assertClose(ts.eps, rs.eps, tol, 'Part1 eps')
  assertClose(ts.muSq, rs.muSq, tol, 'Part1 muSq')
  assertClose(ts.tIr, rs.tIr, tol, 'Part1 tIr')
  assertClose(ts.qHatSq, rs.qHatSq, tol, 'Part1 qHatSq')
  assertClose(ts.rBar, rs.rBar, tol, 'Part1 rBar')
  assertClose(ts.maxSpin4UnitarityErr, rs.maxSpin4UnitarityErr, tol, 'Part1 maxSpin4UnitarityErr')
  assertClose(ts.maxSo4OrthogonalityErr, rs.maxSo4OrthogonalityErr, tol, 'Part1 maxSo4OrthogonalityErr')
  assertClose(ts.maxPlaquetteHolonomyDev, rs.maxPlaquetteHolonomyDev, tol, 'Part1 plaquetteDev')
  assertClose(ts.maxGinspargWilsonErr, rs.maxGinspargWilsonErr, tol, 'Part1 maxGinspargWilsonErr')
  assertClose(ts.maxChiralLrParityErr, rs.maxChiralLrParityErr, tol, 'Part1 maxChiralLrParityErr')
  assertClose(
    ts.flatSpaceNegativeControlDiff,
    rs.flatSpaceNegativeControlDiff,
    tol,
    'Part1 flatSpaceNegativeControlDiff',
  )
  assertClose(
    ts.analyticVsMatrixParityErr,
    rs.analyticVsMatrixParityErr,
    tol,
    'Part1 analyticVsMatrixParityErr',
  )
  assertClose(
    ts.lowModeLichnerowiczRatio,
    rs.lowModeLichnerowiczRatio,
    tol,
    'Part1 lowModeLichnerowiczRatio',
  )

  assertClose(
    ts.irHeatKernelBenchmark.scalarMinimalWeight,
    rs.irHeatKernelBenchmark.scalarMinimalWeight,
    tol,
    'IR scalarMinimalWeight',
  )
  assertClose(
    ts.irHeatKernelBenchmark.scalarConformalWeight,
    rs.irHeatKernelBenchmark.scalarConformalWeight,
    tol,
    'IR scalarConformalWeight',
  )
  assertClose(
    ts.irHeatKernelBenchmark.spinorLaplacianWeight,
    rs.irHeatKernelBenchmark.spinorLaplacianWeight,
    tol,
    'IR spinorLaplacianWeight',
  )
  assertClose(
    ts.irHeatKernelBenchmark.wilsonNaiveWeight,
    rs.irHeatKernelBenchmark.wilsonNaiveWeight,
    tol,
    'IR wilsonNaiveWeight',
  )
  assertClose(
    ts.irHeatKernelBenchmark.vectorLaplacianWeight,
    rs.irHeatKernelBenchmark.vectorLaplacianWeight,
    tol,
    'IR vectorLaplacianWeight',
  )
  assertClose(
    ts.irHeatKernelBenchmark.vectorHodgeWeight,
    rs.irHeatKernelBenchmark.vectorHodgeWeight,
    tol,
    'IR vectorHodgeWeight',
  )
  assertClose(
    ts.irHeatKernelBenchmark.vectorGhostSubtractedWeight,
    rs.irHeatKernelBenchmark.vectorGhostSubtractedWeight,
    tol,
    'IR vectorGhostSubtractedWeight',
  )

  assertClose(
    ts.uvEffectiveActionBenchmark.i0Scalar,
    rs.uvEffectiveActionBenchmark.i0Scalar,
    tol,
    'UV i0Scalar',
  )
  assertClose(
    ts.uvEffectiveActionBenchmark.denomCont,
    rs.uvEffectiveActionBenchmark.denomCont,
    tol,
    'UV denomCont',
  )
  assertClose(
    ts.uvEffectiveActionBenchmark.a0Uv,
    rs.uvEffectiveActionBenchmark.a0Uv,
    tol,
    'UV a0Uv',
  )
  assertClose(
    ts.uvEffectiveActionBenchmark.uvDiscretizationSuppression,
    rs.uvEffectiveActionBenchmark.uvDiscretizationSuppression,
    tol,
    'UV uvDiscretizationSuppression',
  )
  assertClose(
    ts.uvEffectiveActionBenchmark.uvDenominatorRatio,
    rs.uvEffectiveActionBenchmark.uvDenominatorRatio,
    tol,
    'UV uvDenominatorRatio',
  )
  assertClose(
    ts.uvEffectiveActionBenchmark.scalarMinimalWeight,
    rs.uvEffectiveActionBenchmark.scalarMinimalWeight,
    tol,
    'UV scalarMinimalWeight',
  )
  assertClose(
    ts.uvEffectiveActionBenchmark.scalarConformalWeight,
    rs.uvEffectiveActionBenchmark.scalarConformalWeight,
    tol,
    'UV scalarConformalWeight',
  )
  assertClose(
    ts.uvEffectiveActionBenchmark.spinorLaplacianWeight,
    rs.uvEffectiveActionBenchmark.spinorLaplacianWeight,
    tol,
    'UV spinorLaplacianWeight',
  )
  assertClose(
    ts.uvEffectiveActionBenchmark.spinorLaplacianRatioToA0,
    rs.uvEffectiveActionBenchmark.spinorLaplacianRatioToA0,
    tol,
    'UV spinorLaplacianRatioToA0',
  )
  assertClose(
    ts.uvEffectiveActionBenchmark.wilsonNaiveWeight,
    rs.uvEffectiveActionBenchmark.wilsonNaiveWeight,
    tol,
    'UV wilsonNaiveWeight',
  )
  assertClose(
    ts.uvEffectiveActionBenchmark.vectorLaplacianWeight,
    rs.uvEffectiveActionBenchmark.vectorLaplacianWeight,
    tol,
    'UV vectorLaplacianWeight',
  )
  assertClose(
    ts.uvEffectiveActionBenchmark.vectorHodgeWeight,
    rs.uvEffectiveActionBenchmark.vectorHodgeWeight,
    tol,
    'UV vectorHodgeWeight',
  )
  assertClose(
    ts.uvEffectiveActionBenchmark.vectorGhostSubtractedWeight,
    rs.uvEffectiveActionBenchmark.vectorGhostSubtractedWeight,
    tol,
    'UV vectorGhostSubtractedWeight',
  )

  assert(ts.m0Scan.length === rs.m0Scan.length, 'Part1 m0Scan length match')
  for (let i = 0; i < ts.m0Scan.length; i++) {
    const tr = at(ts.m0Scan, i)
    const rr = at(rs.m0Scan, i)
    const tag = `m0=${tr.m0.toFixed(2)}`
    assertClose(tr.m0, rr.m0, tol, `${tag} m0`)
    assertClose(tr.wWeylIrHk, rr.wWeylIrHk, tol, `${tag} wWeylIrHk`)
    assertClose(tr.wWeylUv, rr.wWeylUv, tol, `${tag} wWeylUv`)
    assertClose(tr.wGeomUv, rr.wGeomUv, tol, `${tag} wGeomUv`)
    assertClose(tr.wGeomUvInA0, rr.wGeomUvInA0, tol, `${tag} wGeomUvInA0`)
    assertClose(tr.rLichUv, rr.rLichUv, tol, `${tag} rLichUv`)
    assertClose(tr.rLichExtUv, rr.rLichExtUv, tol, `${tag} rLichExtUv`)
    assertClose(tr.smNeff, rr.smNeff, tol, `${tag} smNeff`)
    assert(tr.smN0Min === rr.smN0Min, `${tag} smN0Min match`)
    assert(tr.smAttractive === rr.smAttractive, `${tag} smAttractive match`)
    assertClose(tr.spin10Neff220H, rr.spin10Neff220H, tol, `${tag} spin10Neff220H`)
    assertClose(tr.spin10Neff307H, rr.spin10Neff307H, tol, `${tag} spin10Neff307H`)
    assert(tr.spin10N0Min === rr.spin10N0Min, `${tag} spin10N0Min match`)
    assert(tr.spin10_220hAttractive === rr.spin10_220hAttractive, `${tag} spin10_220hAttractive match`)
    assert(tr.spin10_307hAttractive === rr.spin10_307hAttractive, `${tag} spin10_307hAttractive match`)
    assertClose(tr.smNeffLatUv, rr.smNeffLatUv, tol, `${tag} smNeffLatUv`)
    assert(tr.smN0MinLatUv === rr.smN0MinLatUv, `${tag} smN0MinLatUv match`)
    assertClose(tr.spin10Neff220HLatUv, rr.spin10Neff220HLatUv, tol, `${tag} spin10Neff220HLatUv`)
    assertClose(tr.spin10Neff307HLatUv, rr.spin10Neff307HLatUv, tol, `${tag} spin10Neff307HLatUv`)
    assert(tr.spin10N0MinLatUv === rr.spin10N0MinLatUv, `${tag} spin10N0MinLatUv match`)
    assertClose(tr.smNeffIrHk, rr.smNeffIrHk, tol * 10, `${tag} smNeffIrHk`)
    assertClose(tr.spin10Neff220HIrHk, rr.spin10Neff220HIrHk, tol * 10, `${tag} spin10Neff220HIrHk`)
    assertClose(tr.spin10Neff307HIrHk, rr.spin10Neff307HIrHk, tol * 10, `${tag} spin10Neff307HIrHk`)
  }
  assert(ts.allM0RepulsiveForSm === rs.allM0RepulsiveForSm, 'allM0RepulsiveForSm match')
  assert(
    ts.spin10_220hAttractiveM0Count === rs.spin10_220hAttractiveM0Count,
    'spin10_220hAttractiveM0Count match',
  )
  assert(
    ts.spin10_220hRepulsiveAtM0Eq1 === rs.spin10_220hRepulsiveAtM0Eq1,
    'spin10_220hRepulsiveAtM0Eq1 match',
  )
  assert(
    ts.spin10_307hAttractiveM0Count === rs.spin10_307hAttractiveM0Count,
    'spin10_307hAttractiveM0Count match',
  )
  assert(
    ts.allM0RepulsiveForBareLatUv === rs.allM0RepulsiveForBareLatUv,
    'allM0RepulsiveForBareLatUv match',
  )
}

function assertModularStateParity(
  ts: ModularStateReport,
  rs: ModularStateReport,
  tol: number,
): void {
  const tag = ts.label
  assert(ts.label === rs.label, `${tag} label match`)
  assert(ts.activeRank === rs.activeRank && ts.dimA === rs.dimA, `${tag} activeRank/dimA match`)
  assertClose(ts.massM, rs.massM, tol, `${tag} massM`)
  assertClose(ts.groundEnergy, rs.groundEnergy, tol, `${tag} groundEnergy`)
  assertClose(ts.spectralGap, rs.spectralGap, tol, `${tag} spectralGap`)
  assertClose(ts.entropySA, rs.entropySA, tol, `${tag} entropySA`)
  assert(ts.areaLawEntropies.length === rs.areaLawEntropies.length, `${tag} areaLawEntropies len`)
  for (let i = 0; i < ts.areaLawEntropies.length; i++) {
    assertClose(at(ts.areaLawEntropies, i), at(rs.areaLawEntropies, i), tol, `${tag} S(|A|=${i + 1})`)
  }
  assertClose(ts.minActiveEig, rs.minActiveEig, tol, `${tag} minActiveEig`)
  assert(ts.kbodyWeights.length === rs.kbodyWeights.length, `${tag} kbodyWeights len`)
  for (let k = 0; k < ts.kbodyWeights.length; k++) {
    assertClose(at(ts.kbodyWeights, k), at(rs.kbodyWeights, k), tol * 10, `${tag} W_${k}`)
  }
  assertClose(ts.fLoc12, rs.fLoc12, tol, `${tag} fLoc12`)
  assertClose(ts.fNonloc3Plus, rs.fNonloc3Plus, tol, `${tag} fNonloc3Plus`)
  assertClose(ts.bwC0, rs.bwC0, tol, `${tag} bwC0`)
  assertClose(ts.bwSlopeAlpha, rs.bwSlopeAlpha, tol, `${tag} bwSlopeAlpha`)
  assertClose(ts.bwR2, rs.bwR2, tol, `${tag} bwR2`)
  assertClose(ts.bwCosine, rs.bwCosine, tol, `${tag} bwCosine`)
  assertClose(ts.bwRelResidual, rs.bwRelResidual, tol, `${tag} bwRelResidual`)
  assertClose(ts.firstLawDeltaS, rs.firstLawDeltaS, tol, `${tag} firstLawDeltaS`)
  assertClose(ts.firstLawTrKDrho, rs.firstLawTrKDrho, tol, `${tag} firstLawTrKDrho`)
  assertClose(ts.firstLawRelErr, rs.firstLawRelErr, tol * 10, `${tag} firstLawRelErr`)
  assertClose(ts.firstLawTrKBwDrho, rs.firstLawTrKBwDrho, tol, `${tag} firstLawTrKBwDrho`)
  assertClose(ts.firstLawBwRelDev, rs.firstLawBwRelDev, tol, `${tag} firstLawBwRelDev`)
}

async function main(): Promise<void> {
  const activeMode: 'smoke' | 'full' = ALLOW_SMOKE ? 'smoke' : 'full'
  const suite = runFullCurvedD4OverlapAndJacobsonSuite(activeMode)

  // ===============================================================================================
  // GATE 1: DIRECT CURVED-BACKGROUND 4D D_4 NEUBERGER OVERLAP a_1(R) HEAT-KERNEL & UV ACTION
  // ===============================================================================================
  const t1 = performance.now()
  const p1 = suite.part1CurvedD4Overlap
  assert(p1.l0 === (ALLOW_SMOKE ? 6 : 8) && p1.lPerp === (ALLOW_SMOKE ? 6 : 8), 'Part1 grid size')
  assert(p1.qHatSq > 0 && p1.rBar < 0, 'Unimodular curved background has negative average Ricci scalar')
  assert(p1.maxSpin4UnitarityErr < 1e-13, `Spin(4) unitarity err=${p1.maxSpin4UnitarityErr}`)
  assert(p1.maxSo4OrthogonalityErr < 1e-13, `SO(4) orthogonality err=${p1.maxSo4OrthogonalityErr}`)
  assert(p1.maxPlaquetteHolonomyDev > 1e-3, `Non-trivial Spin(4) plaquette curvature=${p1.maxPlaquetteHolonomyDev}`)
  assert(p1.maxGinspargWilsonErr < 1e-12, `Curved Ginsparg-Wilson err=${p1.maxGinspargWilsonErr}`)
  assert(p1.maxChiralLrParityErr < 1e-12, `Curved chiral L/R parity err=${p1.maxChiralLrParityErr}`)
  assert(p1.flatSpaceNegativeControlDiff < 1e-12, `Flat-space control diff=${p1.flatSpaceNegativeControlDiff}`)
  assert(p1.analyticVsMatrixParityErr < 1e-12, `Analytic vs matrix parity err=${p1.analyticVsMatrixParityErr}`)
  assert(
    p1.lowModeLichnerowiczRatio > 0.90 && p1.lowModeLichnerowiczRatio < 1.05,
    `Low-mode Lichnerowicz ratio=${p1.lowModeLichnerowiczRatio}`,
  )

  // IR heat-kernel benchmarks (calibrated against continuum a_1(R))
  assertClose(p1.irHeatKernelBenchmark.scalarMinimalWeight, 1.0, 1e-12, 'IR scalarMinimalWeight == 1')
  const confTol = ALLOW_SMOKE ? 0.12 : 0.02
  assert(
    Math.abs(p1.irHeatKernelBenchmark.scalarConformalWeight) < confTol,
    `IR conformal scalar cancellation |w_conf|=${Math.abs(p1.irHeatKernelBenchmark.scalarConformalWeight)} < ${confTol}`,
  )
  assert(
    p1.irHeatKernelBenchmark.spinorLaplacianWeight > -2.25 &&
      p1.irHeatKernelBenchmark.spinorLaplacianWeight < -1.90,
    `IR spinor Laplacian weight=${p1.irHeatKernelBenchmark.spinorLaplacianWeight}`,
  )
  assert(
    p1.irHeatKernelBenchmark.vectorLaplacianWeight > 3.8 &&
      p1.irHeatKernelBenchmark.vectorLaplacianWeight < 4.9,
    `IR vector Laplacian weight=${p1.irHeatKernelBenchmark.vectorLaplacianWeight}`,
  )
  assert(
    p1.irHeatKernelBenchmark.vectorGhostSubtractedWeight > -4.3 &&
      p1.irHeatKernelBenchmark.vectorGhostSubtractedWeight < -3.0,
    `IR ghost-subtracted Hodge vector weight=${p1.irHeatKernelBenchmark.vectorGhostSubtractedWeight}`,
  )

  // Consistently `-I_0 / 6`-normalized UV effective-action benchmarks (ZERO unit mixing)
  const uv = p1.uvEffectiveActionBenchmark
  assertClose(uv.denomCont, -uv.i0Scalar / 6, 1e-12, 'UV denomCont == -I_0/6')
  assertClose(uv.uvDiscretizationSuppression, uv.a0Uv / uv.denomCont, 1e-12, 'UV suppression == a0Uv/denomCont')
  assertClose(uv.uvDenominatorRatio, uv.denomCont / uv.a0Uv, 1e-12, 'UV ratio == denomCont/a0Uv')
  assertClose(uv.scalarMinimalWeight, uv.uvDiscretizationSuppression, 1e-12, 'UV scalarMinimalWeight in -I_0/6 units')
  assert(
    Math.abs(uv.scalarMinimalWeight - uv.scalarConformalWeight - 1.0) < 5e-4,
    `UV conformal shift w_min - w_conf = ${(uv.scalarMinimalWeight - uv.scalarConformalWeight).toFixed(6)} near 1.0`,
  )
  assert(
    Math.abs(uv.spinorLaplacianRatioToA0 - -2.0) < (ALLOW_SMOKE ? 0.06 : 0.02),
    `UV spinor Laplacian ratio to a0Uv = ${uv.spinorLaplacianRatioToA0} near -2.0`,
  )
  assertClose(
    uv.spinorLaplacianWeight * uv.uvDenominatorRatio,
    uv.spinorLaplacianRatioToA0,
    1e-12,
    'UV spinorLaplacian consistent -I_0/6 vs a0Uv units',
  )
  assert(
    uv.vectorLaplacianWeight > 0.9 && uv.vectorLaplacianWeight < 1.3,
    `UV vector Laplacian weight in -I_0/6 units=${uv.vectorLaplacianWeight}`,
  )
  assert(
    uv.vectorGhostSubtractedWeight > -6.0 && uv.vectorGhostSubtractedWeight < -5.0,
    `UV ghost-subtracted Hodge vector weight in -I_0/6 units=${uv.vectorGhostSubtractedWeight}`,
  )

  // Exact m_0 scan decomposition & candid Sakharov sign analysis (zero unit-mixing)
  assert(p1.m0Scan.length === 6, 'Six m0 values scanned')
  let prevWWeyl = 0
  for (let i = 0; i < p1.m0Scan.length; i++) {
    const row: OverlapM0Row = at(p1.m0Scan, i)
    assertClose(row.wWeylUv, row.wGeomUv + 3 * row.rLichUv, 1e-12, `m0=${row.m0} w_Weyl = w_geom + 3 r_lich`)
    assertClose(
      row.wGeomUvInA0,
      row.wGeomUv * uv.uvDenominatorRatio,
      1e-12,
      `m0=${row.m0} consistent unit scaling wGeomUvInA0 == wGeomUv * ratio`,
    )
    assert(row.wGeomUv > 0.3 && row.wGeomUv < 1.0, `m0=${row.m0} consistent wGeomUv > 0 (${row.wGeomUv})`)
    assertClose(row.smNeff, 4 + 45 * row.wWeylUv - 48, 1e-10, `m0=${row.m0} smNeff`)
    assert(row.smN0Min === Math.ceil(48 - 45 * row.wWeylUv), `m0=${row.m0} smN0Min`)
    assert(row.smAttractive === (row.smNeff > 0) && !row.smAttractive, `m0=${row.m0} SM repulsive`)
    assertClose(row.spin10Neff220H, 220 + 48 * row.wWeylUv - 180, 1e-10, `m0=${row.m0} spin10Neff220H`)
    assertClose(row.spin10Neff307H, 307 + 48 * row.wWeylUv - 180, 1e-10, `m0=${row.m0} spin10Neff307H`)
    assert(row.spin10N0Min === Math.ceil(180 - 48 * row.wWeylUv), `m0=${row.m0} spin10N0Min`)
    assertClose(
      row.spin10Neff220HLatUv,
      220 * uv.scalarMinimalWeight + 48 * row.wWeylUv + 45 * uv.vectorGhostSubtractedWeight,
      1e-10,
      `m0=${row.m0} bare lattice-UV 220_H`,
    )
    assertClose(
      row.spin10Neff307HLatUv,
      307 * uv.scalarMinimalWeight + 48 * row.wWeylUv + 45 * uv.vectorGhostSubtractedWeight,
      1e-10,
      `m0=${row.m0} bare lattice-UV 307_H`,
    )
    if (i > 0) {
      assert(row.wWeylUv < prevWWeyl, `wWeylUv runs monotonically more negative at m0=${row.m0}`)
    }
    prevWWeyl = row.wWeylUv
  }
  assert(p1.allM0RepulsiveForSm, 'SM repulsive across all m0')
  assert(p1.spin10_220hAttractiveM0Count === 3, 'Spin(10) 220_H attractive at m0 <= 0.75 under -I_0/6 normalization')
  assert(p1.spin10_220hRepulsiveAtM0Eq1, 'Spin(10) 220_H repulsive at m0 = 1.0 under -I_0/6 normalization')
  assert(p1.spin10_307hAttractiveM0Count === 6, 'Spin(10) 307_H attractive across all m0 <= 1.50 under -I_0/6 normalization')
  assert(p1.allM0RepulsiveForBareLatUv, 'All models repulsive under bare unrenormalized curved-D4 lattice UV')
  const rowM1 = at(p1.m0Scan, 3)
  logGate(
    'CDO-1',
    'Direct Curved 4D D_4 Neuberger Overlap a_1(R) Extraction (Consistent -I_0/6 & Hodge Vector)',
    `GW=${p1.maxGinspargWilsonErr.toExponential(2)}, conf_IR=${p1.irHeatKernelBenchmark.scalarConformalWeight.toFixed(4)}, w_vec_IR=${p1.irHeatKernelBenchmark.vectorGhostSubtractedWeight.toFixed(4)}, a0/denom=${uv.uvDiscretizationSuppression.toFixed(4)}, w_vec_UV=${uv.vectorGhostSubtractedWeight.toFixed(4)}, m0=1: w_Weyl=${rowM1.wWeylUv.toFixed(4)} (w_geom=${rowM1.wGeomUv.toFixed(4)}, 3*r_lich=${(3 * rowM1.rLichUv).toFixed(4)}), 220H=${rowM1.spin10Neff220H.toFixed(2)}, 307H=${rowM1.spin10Neff307H.toFixed(2)}`,
    t1,
  )

  // ===============================================================================================
  // GATE 2: GAPPED AREA-LAW MODULAR LOCALITY FOR JACOBSON deltaS = Tr(K_A delta_rho)
  // ===============================================================================================
  const t2 = performance.now()
  const p2 = suite.part2AreaLawModular

  // Qubit 2x4 ladder
  const ql = p2.qubitLadder
  assert(ql.nSites === 8 && ql.dimTotal === 256 && ql.sizeA === 4 && ql.dimA === 16 && ql.basisCount === 256, 'Qubit dims')
  assert(ql.gappedSweep.length === 4, 'Qubit 4 masses')
  for (const st of ql.gappedSweep) {
    assert(st.spectralGap > 1.5, `${st.label} gapped (${st.spectralGap})`)
    assert(st.lanczosResidual < 1e-12, `${st.label} Lanczos residual=${st.lanczosResidual}`)
    assert(st.traceErr < 1e-14, `${st.label} Tr(rho_A)=1 err=${st.traceErr}`)
    assert(st.activeRank === 16 && st.minActiveEig > 1e-7, `${st.label} full active rank 16/16`)
    assert(st.parsevalErr < 1e-11, `${st.label} Pauli Parseval err=${st.parsevalErr}`)
    assert(st.fLoc12 > 0.98 && st.fNonloc3Plus < 0.02, `${st.label} local 1+2 body fLoc=${st.fLoc12}`)
    assert(st.bwR2 > 0.95 && st.bwCosine > 0.97 && st.bwSlopeAlpha > 0, `${st.label} BW R2=${st.bwR2}`)
    assert(st.firstLawRelErr < 1e-4, `${st.label} first-law relErr=${st.firstLawRelErr}`)
    assert(
      at(st.areaLawEntropies, 3) < at(st.areaLawEntropies, 2),
      `${st.label} area-law non-volume scaling S(4) < S(3)`,
    )
  }
  const qc = ql.chaoticControl
  assert(qc.activeRank === 16 && qc.parsevalErr < 1e-12, 'Qubit chaotic Parseval clean')
  assert(qc.fLoc12 < 0.25 && qc.fNonloc3Plus > 0.75, `Qubit chaotic nonlocal dominance fLoc=${qc.fLoc12}`)
  assert(qc.bwR2 < 0.05 && qc.entropySA > 2.0, `Qubit chaotic volume-law control bwR2=${qc.bwR2}`)
  assert(
    at(qc.areaLawEntropies, 3) > at(qc.areaLawEntropies, 2) &&
      at(qc.areaLawEntropies, 2) > at(qc.areaLawEntropies, 1),
    'Qubit chaotic volume-law entropy grows monotonically with |A|',
  )

  // Qutrit U_*-link N=6 lattice
  const qt = p2.qutritLattice
  assert(qt.nSites === 6 && qt.dimTotal === 729 && qt.sizeA === 3 && qt.dimA === 27 && qt.basisCount === 729, 'Qutrit dims')
  assert(qt.gappedSweep.length === 4, 'Qutrit 4 masses')
  for (const st of qt.gappedSweep) {
    assert(st.spectralGap > 0.15, `${st.label} gapped (${st.spectralGap})`)
    assert(st.lanczosResidual < 1e-12, `${st.label} Lanczos residual=${st.lanczosResidual}`)
    assert(st.traceErr < 1e-14, `${st.label} Tr(rho_A)=1 err=${st.traceErr}`)
    assert(st.activeRank === 27 && st.minActiveEig > p2.eigFloor, `${st.label} full active rank 27/27`)
    assert(st.parsevalErr < 1e-10, `${st.label} Gell-Mann Parseval err=${st.parsevalErr}`)
    assert(st.fLoc12 > 0.88 && st.fNonloc3Plus < 0.12, `${st.label} local 1+2 body fLoc=${st.fLoc12}`)
    assert(st.bwR2 > 0.45 && st.bwCosine > 0.65 && st.bwSlopeAlpha > 0, `${st.label} BW R2=${st.bwR2}`)
    assert(st.firstLawRelErr < 1e-4, `${st.label} first-law relErr=${st.firstLawRelErr}`)
  }
  const qtc = qt.chaoticControl
  assert(qtc.activeRank === 27 && qtc.parsevalErr < 1e-11, 'Qutrit chaotic Parseval clean')
  assert(qtc.fLoc12 < 0.40 && qtc.fNonloc3Plus > 0.60, `Qutrit chaotic nonlocal dominance fLoc=${qtc.fLoc12}`)
  assert(qtc.bwR2 < 0.01 && qtc.entropySA > 2.5, `Qutrit chaotic volume-law control bwR2=${qtc.bwR2}`)

  const qMaxErr = Math.max(...ql.gappedSweep.map((s) => s.firstLawRelErr))
  const tMaxErr = Math.max(...qt.gappedSweep.map((s) => s.firstLawRelErr))
  logGate(
    'CDO-2',
    'Gapped Area-Law Modular Locality, BW Ramp, and Exact First-Law Jacobson Identity',
    `Qubit f_loc=${at(ql.gappedSweep, 1).fLoc12.toFixed(4)} (chaos ${qc.fLoc12.toFixed(4)}), BW_R2=${at(ql.gappedSweep, 1).bwR2.toFixed(4)}, max_dS=${qMaxErr.toExponential(2)} | Qutrit f_loc=${at(qt.gappedSweep, 1).fLoc12.toFixed(4)} (chaos ${qtc.fLoc12.toFixed(4)}), max_dS=${tMaxErr.toExponential(2)}`,
    t2,
  )

  // ===============================================================================================
  // GATE 3: ZERO-DEPENDENCY RUST CRATE HYGIENE & < 1e-9 TS <-> RUST CROSS-PARITY
  // ===============================================================================================
  const t3 = performance.now()
  assert(existsSync(RUST_CARGO) && existsSync(RUST_MAIN), 'Rust crate Cargo.toml and src/main.rs exist')
  const cargoToml = readFileSync(RUST_CARGO, 'utf8')
  const depsMatch = cargoToml.match(/\[dependencies\]([\s\S]*?)(\n\[|$)/)
  assert(depsMatch !== null, 'Cargo.toml has [dependencies] section')
  const depsBody = depsMatch[1]!
    .split('\n')
    .map((l) => l.replace(/#.*$/, '').trim())
    .filter((l) => l.length > 0)
  assert(depsBody.length === 0, `Zero-dependency Rust crate required, found: ${depsBody.join(', ')}`)

  const rustMainSrc = readFileSync(RUST_MAIN, 'utf8')
  assert(rustMainSrc.includes('#![forbid(unsafe_code)]'), 'Rust crate forbids unsafe_code')
  assert(rustMainSrc.includes('#![deny(warnings)]'), 'Rust crate denies warnings')
  assert(!/\bunsafe\s*\{/.test(rustMainSrc), 'Rust crate has zero unsafe blocks')

  const rustPrimaryPath = ALLOW_SMOKE ? RUST_SMOKE_JSON : RUST_FULL_JSON
  assert(existsSync(rustPrimaryPath), `Rust JSON exists: ${rustPrimaryPath}`)
  const rustPrimary = JSON.parse(readFileSync(rustPrimaryPath, 'utf8')) as RustJson
  assert(rustPrimary.mode === activeMode, `Rust JSON mode matches ${activeMode}`)
  assert(rustPrimary.elapsedMs < (ALLOW_SMOKE ? 1_000 : 3_000), `Rust runtime=${rustPrimary.elapsedMs.toFixed(1)} ms`)

  const PARITY_TOL = 1e-9
  assertPart1Parity(suite.part1CurvedD4Overlap, rustPrimary.part1CurvedD4Overlap, PARITY_TOL)
  assertClose(suite.part2AreaLawModular.eigFloor, rustPrimary.part2AreaLawModular.eigFloor, 1e-18, 'eigFloor')
  assertClose(suite.part2AreaLawModular.epsPert, rustPrimary.part2AreaLawModular.epsPert, 1e-18, 'epsPert')
  for (let i = 0; i < ql.gappedSweep.length; i++) {
    assertModularStateParity(
      at(ql.gappedSweep, i),
      at(rustPrimary.part2AreaLawModular.qubitLadder.gappedSweep, i),
      PARITY_TOL,
    )
  }
  assertModularStateParity(ql.chaoticControl, rustPrimary.part2AreaLawModular.qubitLadder.chaoticControl, PARITY_TOL)
  for (let i = 0; i < qt.gappedSweep.length; i++) {
    assertModularStateParity(
      at(qt.gappedSweep, i),
      at(rustPrimary.part2AreaLawModular.qutritLattice.gappedSweep, i),
      PARITY_TOL,
    )
  }
  assertModularStateParity(qt.chaoticControl, rustPrimary.part2AreaLawModular.qutritLattice.chaoticControl, PARITY_TOL)

  if (!ALLOW_SMOKE) {
    assert(existsSync(RUST_SMOKE_JSON), 'Rust smoke JSON exists alongside full JSON')
    const rustSmoke = JSON.parse(readFileSync(RUST_SMOKE_JSON, 'utf8')) as RustJson
    assert(rustSmoke.mode === 'smoke' && rustSmoke.elapsedMs < 1_000, `Smoke JSON valid (${rustSmoke.elapsedMs.toFixed(1)} ms)`)
    assert(rustSmoke.part1CurvedD4Overlap.maxGinspargWilsonErr < 1e-12, 'Smoke GW identity valid')
    assert(rustSmoke.part1CurvedD4Overlap.allM0RepulsiveForSm, 'Smoke SM repulsive')
  }

  logGate(
    'CDO-3',
    'Zero-Dependency Rust Crate Hygiene and < 1e-9 TS <-> Rust Cross-Language Parity',
    `mode=${activeMode}, Rust elapsed=${rustPrimary.elapsedMs.toFixed(1)} ms, 0 deps, 0 unsafe, exact < 1e-9 parity across Part 1 & Part 2`,
    t3,
  )

  // ===============================================================================================
  // GATE 4: CONSTRUCTIVE LEAN 4.35.0 GRADE-A HYGIENE & OPEN-SOURCE LEAK AUDIT
  // ===============================================================================================
  const t4 = performance.now()
  assert(existsSync(LEAN_PATH), 'Lean proof module exists')
  const leanRaw = readFileSync(LEAN_PATH, 'utf8')
  const leanLines = leanRaw.split('\n')
  assert(leanLines[0]?.trim() === 'module', 'Lean line 1 is `module`')
  const first60 = leanLines.slice(0, 60).join('\n')
  assert(first60.includes('Scope:'), 'Lean docstring includes Scope: within first 60 lines')
  assert(first60.includes('Does not prove:'), 'Lean docstring includes Does not prove: within first 60 lines')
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
    'thm_curved_overlap_ginsparg_wilson_and_chiral_decomposition',
    'thm_seeley_dewitt_sakharov_weyl_weight_and_scalar_threshold',
    'thm_d4_curved_metric_stencil_isotropy_and_moment_projection',
    'thm_klein_relative_entropy_nonneg_and_modular_first_law',
    'thm_orthogonal_kbody_parseval_and_bw_projection_optimality',
  ]
  assert(
    publicTheorems.length === 5 && expectedTheorems.every((t) => publicTheorems.includes(t)),
    `Lean declares exact 5 headline theorems (got ${publicTheorems.join(', ')})`,
  )
  assert(
    leanCode.includes('M : Fin d → Fin d → ℝ') &&
      leanCode.includes('hMCol') &&
      leanCode.includes('hMRow'),
    'Lean Theorem 4 proves non-commutative quantum Klein inequality via doubly stochastic overlap M_{ab}',
  )

  // Open-source private-path / leak scan + zero Math.random scan
  const privateRules: readonly RegExp[] = [
    /\/(Users|home)\/[A-Za-z0-9._-]+\//,
    /\bnote\/project\//,
    /\bbase\/crew\//,
    /\b[A-Za-z0-9_-]+\.worktree\//,
    /\blaptop\b/i,
  ]
  const filesToScan = [
    TS_ENGINE_PATH,
    RUST_CARGO,
    RUST_MAIN,
    LEAN_PATH,
    THIS_PATH,
    ...(existsSync(NOTE_PATH) ? [NOTE_PATH] : []),
  ]
  for (const fp of filesToScan) {
    const txt = readFileSync(fp, 'utf8')
    for (const rule of privateRules) {
      assert(!rule.test(txt), `Private leak rule ${rule.source} hit in ${fp}`)
    }
  }
  const tsEngineTxt = readFileSync(TS_ENGINE_PATH, 'utf8')
  assert(!/\bMath\.random\b/.test(tsEngineTxt), 'TS engine has zero Math.random calls')
  assert(existsSync(NOTE_PATH), 'Dossier note exists')
  const noteTxt = readFileSync(NOTE_PATH, 'utf8')
  assert(!/[—–;]/.test(noteTxt), 'Dossier note contains zero em-dashes, en-dashes, or semicolons')

  logGate(
    'CDO-4',
    'Constructive Lean 4.35.0 Grade-A Static Hygiene (5 Headlines) and Open-Source Leak Scan',
    `5/5 headline theorems, 0 forbidden tokens, 0 private leaks across ${filesToScan.length} files`,
    t4,
  )

  // ===============================================================================================
  // GATE 5: 10/10 LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS KILLED VIA runMutantSuite
  // ===============================================================================================
  const t5 = performance.now()
  const mutants: readonly MutantCase[] = [
    {
      id: 'CDO-M01',
      name: 'conformal_scalar_wrong_xi_fails_cancellation',
      description: 'Setting conformal scalar coupling xi = 0.0 instead of 1/6 destroys IR heat-kernel cancellation (w_conf = 1.0)',
      run: () => {
        const bad = runCurvedD4OverlapAudit('smoke', { xiConformal: 0.0 })
        assertNumericMutantRejected(bad.irHeatKernelBenchmark.scalarConformalWeight, 0.0, 0.25, 'CDO-M01')
      },
    },
    {
      id: 'CDO-M02',
      name: 'zero_spin4_connection_kills_lichnerowicz_and_holonomy',
      description: 'Setting Spin(4) connection scale = 0.0 collapses plaquette holonomy and low-mode Lichnerowicz shift to 0',
      run: () => {
        const bad = runCurvedD4OverlapAudit('smoke', { spinConnectionScale: 0.0 })
        assertMutantRejected(
          () => bad.maxPlaquetteHolonomyDev > 1e-3 && bad.lowModeLichnerowiczRatio > 0.85,
          'CDO-M02',
        )
      },
    },
    {
      id: 'CDO-M03',
      name: 'doubled_spin4_connection_breaks_lichnerowicz_ratio',
      description: 'Doubling Spin(4) spin connection scale = 2.0 quadruples the low-mode Lichnerowicz shift away from +R/4',
      run: () => {
        const badRatio = measureLowModeLichnerowiczRatio(2.0)
        assertNumericMutantRejected(badRatio, 1.0, 0.25, 'CDO-M03')
      },
    },
    {
      id: 'CDO-M04',
      name: 'corrupted_overlap_sign_violates_ginsparg_wilson',
      description: 'Perturbing overlap sign eigenvalues off +/-1 violates the curved Ginsparg-Wilson identity (> 0.1)',
      run: () => {
        const bad = runCurvedD4OverlapAudit('smoke', { corruptOverlapSign: true })
        assertNumericMutantRejected(bad.maxGinspargWilsonErr, 0.0, 1e-3, 'CDO-M04')
      },
    },
    {
      id: 'CDO-M05',
      name: 'uv_denominator_unit_mixing_bug_rejected',
      description:
        'Dividing aoUv by suppressed a0Uv while subtracting 3*rLichUv normalized by -I_0/6 breaks unit scaling (wGeomUv*ratio == wGeomUvInA0) and flips wGeomUv and Spin(10) signs',
      run: () => {
        const bad = runCurvedD4OverlapAudit('smoke', { injectUnitMixingBug: true })
        const r1 = at(bad.m0Scan, 3)
        const ratio = bad.uvEffectiveActionBenchmark.uvDenominatorRatio
        assertMutantRejected(
          () =>
            Math.abs(r1.wGeomUv * ratio - r1.wGeomUvInA0) < 1e-6 &&
            r1.wGeomUv > 0 &&
            r1.spin10_307hAttractive,
          'CDO-M05',
        )
      },
    },
    {
      id: 'CDO-M06',
      name: 'truncated_modular_rank_violates_jacobson_first_law',
      description: 'Raising modular eigenvalue floor to 0.25 truncates active rank and breaks exact first-law deltaS = Tr(K_A delta_rho)',
      run: () => {
        const bad = analyzeQubitLadderMass(1.0, { eigFloor: 0.25, epsPert: 1e-4 })
        assertMutantRejected(
          () => bad.activeRank === 16 && bad.firstLawRelErr < 1e-3,
          'CDO-M06',
        )
      },
    },
    {
      id: 'CDO-M07',
      name: 'qubit_chaotic_state_destroys_modular_locality',
      description: 'Deterministic scrambled qubit state breaks modular locality (f_loc < 0.25, BW R^2 < 0.05)',
      run: () => {
        const bad = analyzeQubitChaoticControl(1e-12)
        assertMutantRejected(() => bad.fLoc12 > 0.80 && bad.bwR2 > 0.50, 'CDO-M07')
      },
    },
    {
      id: 'CDO-M08',
      name: 'qutrit_chaotic_state_destroys_gellmann_locality',
      description: 'Deterministic scrambled qutrit state breaks Gell-Mann modular locality (f_loc < 0.40, BW R^2 < 0.01)',
      run: () => {
        const bad = analyzeQutritChaoticControl(1e-12)
        assertMutantRejected(() => bad.fLoc12 > 0.80 && bad.bwR2 > 0.25, 'CDO-M08')
      },
    },
    {
      id: 'CDO-M09',
      name: 'inverted_bw_ramp_destroys_linear_alignment',
      description: 'Inverting the spatial Bisognano-Wichmann distance ramp degrades qubit BW linear alignment sharply',
      run: () => {
        const bad = analyzeQubitLadderMass(1.0, { eigFloor: 1e-12, epsPert: 1e-4, invertedBwRamp: true })
        assertMutantRejected(() => bad.bwR2 > 0.85, 'CDO-M09')
      },
    },
    {
      id: 'CDO-M10',
      name: 'flipped_first_law_sign_violates_jacobson_identity',
      description: 'Flipping the modular sign K_A -> -K_A breaks exact first-law deltaS = Tr(K_A delta_rho) (relErr ~ 2.0)',
      run: () => {
        const bad = analyzeQubitLadderMass(1.0, { eigFloor: 1e-12, epsPert: 1e-4, firstLawSignFlip: true })
        assertNumericMutantRejected(bad.firstLawRelErr, 0.0, 1e-2, 'CDO-M10')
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
    'CDO-5',
    'Live Perturbed-Computation Negative-Control Mutant Suite',
    `${mSummary.killed}/${mSummary.total} live mutants killed (0 survived)`,
    t5,
  )

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(wallMs < MAX_WALL_MS, `Wall budget exceeded: ${wallMs.toFixed(1)} ms >= ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS budget exceeded: ${(rssBytes / 1048576).toFixed(1)} MB`)

  console.log(
    `\nALL 5/5 GATES PASSED (mode=${activeMode}) | checks=${checks} | mutants=${mSummary.killed}/${mSummary.total} | wall=${wallMs.toFixed(1)} ms | rss=${(rssBytes / 1048576).toFixed(1)} MB`,
  )
}

await main()

export {}
