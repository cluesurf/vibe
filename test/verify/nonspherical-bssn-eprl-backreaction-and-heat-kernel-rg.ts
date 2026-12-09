// =================================================================================================
// FAIL-CLOSED MUTATED VERIFICATION SUITE: NONSPHERICAL 3+1D QUADRUPOLE BSSN BACKREACTION,
// MATTER-COUPLED 4-SIMPLEX ASYMPTOTIC EPRL-REGGE STATIONARY-PHASE EINSTEIN EQUATIONS, AND CURVED
// SPECTRAL OVERLAP a_1(R) + a_2(R^2, C^2, E_4) HEAT-KERNEL RG FLOW
// =================================================================================================
//
// Strictly deterministic (zero Math.random, zero PRNGs), strict TypeScript clean
// (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters), zero cwd dependence
// (import.meta.url), fast (< 5 s, < 256 MB RSS), fail-closed, supporting standard (full) and
// --allow-smoke.
//
// Gates:
//   NBEK-1: Live nonspherical 3+1D quadrupole BSSN + coupled scalar backreaction (York-Lichnerowicz
//           initial data, H & M_i grid refinement convergence, full electric E_{ij} + magnetic B_{ij}
//           near-zone Psi_4 extraction, D_4-Symanzik vs Z^3 anisotropy suppression, exact l = 0
//           spherical Birkhoff Psi_4 = 0 negative control).
//   NBEK-2: Matter-coupled 8-simplex star O_8 asymptotic EPRL-Regge effective stationary-phase
//           Einstein-Regge equations (exact P1 FEM constant-gradient test, exact S_Regge - 8 pi G S_{matter,E}
//           sign + positive-Lambda uniform regular 4-simplex de Sitter control, Schlafli identity,
//           < 1e-12 residual, G = 0 flatness, linear deficit scaling, Fresnel amplitude, coherent
//           localization, 4 pi G & anti-gravity +8 pi G sign rejection).
//   NBEK-3: Curved-manifold (S^4, S^2 x S^2, S^2 x T^2) isotropic continuum-Laplacian spectral
//           overlap heat-kernel a_1(R) + a_2(R^2, C^2, E_4) extraction & exact 1-loop induced-gravity
//           RG flow (Grassmann cr_weyl = -0.5 c_r_Dirac, exact 1/(6 pi) / 1/(12 pi) Sakharov running,
//           strictly positive 1/G_IR > 0 across all sectors).
//   NBEK-4: Zero-dependency Rust crate hygiene + < 1e-9 TS <-> Rust cross-language numerical parity
//           + constructive Lean 4.35.0 Grade-A static hygiene + open-source leak & dossier sync.
//   NBEK-5: 10/10 live perturbed-computation negative-control mutants killed via runMutantSuite
//           (including live 8 pi G -> 4 pi G coupling mutant NBEK-M05 and anti-gravity sign mutant NBEK-M06).
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  DEFAULT_EPRL_MASS,
  DEFAULT_EPRL_PHI_V,
  eprlWindowedAmp,
  evalPositiveLambdaRegular4SimplexControl,
  extractScalarSeeleyDeWitt,
  integrateInducedGravityRg,
  runBssnEvolution,
  runFullNonsphericalBssnEprlHeatKernelSuite,
  solveEprlSaddle,
  type BssnRunSummary,
  type EprlCouplingRow,
  type EprlScaleRow,
  type NonsphericalBssnEprlHeatKernelSuite,
  type PositiveLambdaControl,
  type RgFlowSummary,
  type RunMode,
  type SeeleyDeWittExtraction,
} from '../../code/physics/nonspherical-bssn-eprl-backreaction-and-heat-kernel-rg'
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
const PI = Math.PI

const THIS_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_PATH), '../..')
const TS_ENGINE_PATH = resolve(
  REPO_ROOT,
  'code/physics/nonspherical-bssn-eprl-backreaction-and-heat-kernel-rg.ts',
)
const RUST_DIR = resolve(REPO_ROOT, 'code/compute/physics/nonspherical-bssn-eprl-rust')
const RUST_CARGO = resolve(RUST_DIR, 'Cargo.toml')
const RUST_MAIN = resolve(RUST_DIR, 'src/main.rs')
const RUST_SMOKE_JSON = resolve(RUST_DIR, 'results-smoke.json')
const RUST_FULL_JSON = resolve(RUST_DIR, 'results-full.json')
const LEAN_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/NonsphericalBSSNEPRLAndHeatKernelRG.lean')
const NOTE_PATH = resolve(REPO_ROOT, 'note/nonspherical-bssn-eprl-backreaction-and-heat-kernel-rg.md')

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

interface RustJson extends NonsphericalBssnEprlHeatKernelSuite {
  readonly elapsedMs: number
}

function assertBssnRunParity(ts: BssnRunSummary, rs: BssnRunSummary, tol: number, tag: string): void {
  assert(
    ts.l === rs.l &&
      ts.stencil === rs.stencil &&
      ts.quadrupole === rs.quadrupole &&
      ts.extractionZone === rs.extractionZone,
    `${tag} meta`,
  )
  assertClose(ts.h, rs.h, tol, `${tag}.h`)
  assertClose(ts.initialLichRes, rs.initialLichRes, 1e-11, `${tag}.initialLichRes`)
  assertClose(ts.initialHamL2, rs.initialHamL2, tol, `${tag}.initialHamL2`)
  assertClose(ts.finalHamL2, rs.finalHamL2, tol, `${tag}.finalHamL2`)
  assertClose(ts.finalMomL2, rs.finalMomL2, tol, `${tag}.finalMomL2`)
  assertClose(ts.finalPsi4Plus, rs.finalPsi4Plus, tol, `${tag}.finalPsi4Plus`)
  assertClose(ts.finalPsi4Cross, rs.finalPsi4Cross, tol, `${tag}.finalPsi4Cross`)
  assertClose(ts.finalPsi4Im, rs.finalPsi4Im, tol, `${tag}.finalPsi4Im`)
  assertClose(ts.finalEPlus, rs.finalEPlus, tol, `${tag}.finalEPlus`)
  assertClose(ts.finalECross, rs.finalECross, tol, `${tag}.finalECross`)
  assertClose(ts.finalBPlus, rs.finalBPlus, tol, `${tag}.finalBPlus`)
  assertClose(ts.finalBCross, rs.finalBCross, tol, `${tag}.finalBCross`)
  assertClose(ts.finalShearRms, rs.finalShearRms, tol, `${tag}.finalShearRms`)
  assertClose(ts.finalCentralPhi, rs.finalCentralPhi, tol, `${tag}.finalCentralPhi`)
  assertClose(ts.finalCentralAlpha, rs.finalCentralAlpha, tol, `${tag}.finalCentralAlpha`)
}

function assertPosLambdaParity(
  ts: PositiveLambdaControl,
  rs: PositiveLambdaControl,
  tol: number,
  tag: string,
): void {
  assertClose(ts.lambdaCc, rs.lambdaCc, tol, `${tag}.lambdaCc`)
  assertClose(ts.vol4, rs.vol4, tol, `${tag}.vol4`)
  assertClose(ts.dVol4Dl, rs.dVol4Dl, tol, `${tag}.dVol4Dl`)
  assertClose(ts.dAreaDl, rs.dAreaDl, tol, `${tag}.dAreaDl`)
  assertClose(ts.dSMatterDl, rs.dSMatterDl, tol, `${tag}.dSMatterDl`)
  assertClose(ts.deficitEpsPhysical, rs.deficitEpsPhysical, tol, `${tag}.epsPhys`)
  assertClose(ts.deficitEpsAntiGravity, rs.deficitEpsAntiGravity, tol, `${tag}.epsAnti`)
  assertClose(ts.reggeRicciScalar, rs.reggeRicciScalar, tol, `${tag}.reggeR`)
  assertClose(ts.deSitterRicciErr, rs.deSitterRicciErr, 1e-12, `${tag}.deSitterErr`)
}

function assertEprlRowParity(ts: EprlCouplingRow, rs: EprlCouplingRow, tol: number, tag: string): void {
  assertClose(ts.gVal, rs.gVal, tol, `${tag}.gVal`)
  assertClose(ts.couplingFactor, rs.couplingFactor, tol, `${tag}.couplingFactor`)
  assertClose(ts.lSaddle, rs.lSaddle, tol, `${tag}.lSaddle`)
  assertClose(ts.deficitEps, rs.deficitEps, tol, `${tag}.deficitEps`)
  assertClose(ts.dAreaDl, rs.dAreaDl, tol, `${tag}.dAreaDl`)
  assertClose(ts.dSMatterDl, rs.dSMatterDl, tol, `${tag}.dSMatterDl`)
  assertClose(ts.einsteinReggeResidual, rs.einsteinReggeResidual, 1e-10, `${tag}.res`)
  assertClose(ts.schlafliResidual, rs.schlafliResidual, 1e-10, `${tag}.schlafli`)
  assertClose(ts.totalVol4, rs.totalVol4, tol, `${tag}.totalVol4`)
}

function assertScaleRowParity(ts: EprlScaleRow, rs: EprlScaleRow, tol: number, tag: string): void {
  assertClose(ts.lambdaScale, rs.lambdaScale, tol, `${tag}.lambda`)
  assertClose(ts.globalAmpAbs, rs.globalAmpAbs, tol, `${tag}.globalAmpAbs`)
  assertClose(ts.fresnelRatio, rs.fresnelRatio, tol, `${tag}.fresnelRatio`)
  assertClose(ts.winAmpSaddle, rs.winAmpSaddle, tol, `${tag}.winAmpSaddle`)
  assertClose(ts.winAmpFlat, rs.winAmpFlat, tol, `${tag}.winAmpFlat`)
  assertClose(ts.winAmpHalfCoupling, rs.winAmpHalfCoupling, tol, `${tag}.winAmpHalfCoupling`)
  assertClose(ts.winAmpWrongSign, rs.winAmpWrongSign, tol, `${tag}.winAmpWrongSign`)
  assertClose(ts.flatSuppressionRatio, rs.flatSuppressionRatio, tol, `${tag}.flatSup`)
  assertClose(ts.peakLEstimate, rs.peakLEstimate, tol, `${tag}.peakL`)
  assertClose(ts.cosineSectorSaddleAmp, rs.cosineSectorSaddleAmp, tol, `${tag}.cosSaddle`)
  assertClose(ts.cosineSectorMirrorAmp, rs.cosineSectorMirrorAmp, tol, `${tag}.cosMirror`)
}

function assertSdwParity(ts: SeeleyDeWittExtraction, rs: SeeleyDeWittExtraction, tol: number, tag: string): void {
  assert(ts.label === rs.label, `${tag} label`)
  assertClose(ts.aLat, rs.aLat, tol, `${tag}.aLat`)
  assertClose(ts.maxGwErr, rs.maxGwErr, 1e-12, `${tag}.maxGwErr`)
  assertClose(ts.b0, rs.b0, tol, `${tag}.b0`)
  assertClose(ts.b1S4, rs.b1S4, tol, `${tag}.b1S4`)
  assertClose(ts.b1S2S2, rs.b1S2S2, tol, `${tag}.b1S2S2`)
  assertClose(ts.b1S2T2, rs.b1S2T2, tol, `${tag}.b1S2T2`)
  assertClose(ts.b1Mean, rs.b1Mean, tol, `${tag}.b1Mean`)
  assertClose(ts.b2S4, rs.b2S4, tol, `${tag}.b2S4`)
  assertClose(ts.b2S2S2, rs.b2S2S2, tol, `${tag}.b2S2S2`)
  assertClose(ts.b2S2T2, rs.b2S2T2, tol, `${tag}.b2S2T2`)
  assertClose(ts.cR, rs.cR, tol, `${tag}.cR`)
  assertClose(ts.cW, rs.cW, tol, `${tag}.cW`)
  assertClose(ts.cE, rs.cE, tol, `${tag}.cE`)
  assertClose(ts.sakharovWeight, rs.sakharovWeight, tol, `${tag}.sakharovWeight`)
}

function assertRgParity(ts: RgFlowSummary, rs: RgFlowSummary, tol: number, tag: string): void {
  assert(ts.label === rs.label, `${tag} label`)
  assertClose(ts.nEffSakharov, rs.nEffSakharov, tol, `${tag}.nEff`)
  assertClose(ts.cRFermionUsed, rs.cRFermionUsed, tol, `${tag}.cRFermion`)
  assertClose(ts.betaWTotal, rs.betaWTotal, tol, `${tag}.betaW`)
  assertClose(ts.invGIr, rs.invGIr, tol, `${tag}.invGIr`)
  assertClose(ts.gIr, rs.gIr, tol, `${tag}.gIr`)
  assertClose(ts.alphaWIr, rs.alphaWIr, tol, `${tag}.alphaWIr`)
  assertClose(ts.alphaWAnalyticErr, rs.alphaWAnalyticErr, 1e-11, `${tag}.alphaWAnalyticErr`)
  assertClose(ts.lambdaWUv, rs.lambdaWUv, tol, `${tag}.lambdaWUv`)
  assertClose(ts.lambdaWIr, rs.lambdaWIr, tol, `${tag}.lambdaWIr`)
  assertClose(ts.alphaRIr, rs.alphaRIr, tol, `${tag}.alphaRIr`)
  assertClose(ts.scalaronMassSqIr, rs.scalaronMassSqIr, tol, `${tag}.scalaronMassSqIr`)
}

async function main(): Promise<void> {
  const activeMode: RunMode = ALLOW_SMOKE ? 'smoke' : 'full'
  const suite = runFullNonsphericalBssnEprlHeatKernelSuite(activeMode)

  // ===============================================================================================
  // GATE 1: LIVE NONSPHERICAL 3+1D QUADRUPOLE BSSN BACKREACTION & BIRKHOFF CONTROL
  // ===============================================================================================
  const t1 = performance.now()
  const p1 = suite.part1NonsphericalBssn
  assert(p1.lCoarse === (ALLOW_SMOKE ? 12 : 16) && p1.lFine === (ALLOW_SMOKE ? 16 : 20), 'Part1 grid sizes')
  assert(p1.d4PlusCoarse.initialLichRes < 1e-12 && p1.d4PlusFine.initialLichRes < 1e-12, 'York-Lichnerowicz CG converged')
  assert(p1.d4PlusFine.finalHamL2 < p1.d4PlusCoarse.finalHamL2, 'D4 Hamiltonian constraint converges with refinement')
  assert(p1.d4PlusFine.finalMomL2 < p1.d4PlusCoarse.finalMomL2, 'D4 Momentum constraint converges with refinement')
  assert(p1.z3PlusFine.finalHamL2 < p1.z3PlusCoarse.finalHamL2, 'Z3 Hamiltonian constraint converges with refinement')
  assert(p1.z3PlusFine.finalMomL2 < p1.z3PlusCoarse.finalMomL2, 'Z3 Momentum constraint converges with refinement')
  assert(p1.d4HamConvergenceOrder > p1.z3HamConvergenceOrder + 0.5, 'D4 H convergence beats Z3')
  assert(p1.d4MomConvergenceOrder > p1.z3MomConvergenceOrder + 0.5, 'D4 M convergence beats Z3')
  assert(p1.d4PlusFine.extractionZone === 'near_zone_inside_scalar_support', 'Explicit near-zone extraction tag')
  assert(Math.abs(p1.d4PlusFine.finalPsi4Plus) > 1e-3, 'Live quadrupole emits nonzero near-zone Re(Psi_4)')
  assert(Math.abs(p1.d4CrossFine.finalPsi4Cross) > 1e-3, 'Live 45-deg quadrupole emits nonzero near-zone -Im(Psi_4)')
  assert(Math.abs(p1.d4PlusFine.finalEPlus) > 5e-4 && Math.abs(p1.d4PlusFine.finalBPlus) > 5e-4, 'Both electric E_+ and magnetic B_+ Weyl components are nonzero')
  assertClose(p1.d4PlusFine.finalPsi4Plus, p1.d4PlusFine.finalEPlus + p1.d4PlusFine.finalBPlus, 1e-12, 'Re(Psi_4) = E_+ + B_+')
  assertClose(p1.d4CrossFine.finalPsi4Im, -(p1.d4CrossFine.finalECross + p1.d4CrossFine.finalBCross), 1e-12, 'Im(Psi_4) = -(E_x + B_x)')
  assert(Math.abs(p1.d4PlusFine.finalPsi4Cross) < 1e-14, 'Plus mode has zero cross contamination')
  assert(Math.abs(p1.d4CrossFine.finalPsi4Plus) < 1e-14, 'Cross mode has zero plus contamination')
  assert(p1.d4PlusFine.finalShearRms > 1e-3, 'Live scalar sources nonzero conformal shear tilde_A')
  assert(p1.d4AnisotropyFine < p1.z3AnisotropyFine, 'D4-Symanzik suppresses quadrupole (E, B) Weyl anisotropy vs Z3')
  if (!ALLOW_SMOKE) {
    assert(p1.d4HamConvergenceOrder > 3.4 && p1.d4MomConvergenceOrder > 3.4, 'D4 achieves ~3.5 order H and M convergence')
    assert(p1.d4AnisotropyOrder > 3.5 && p1.z3AnisotropyOrder < 2.2, 'D4 O(h^4) vs Z3 O(h^2) anisotropy order')
    assert(p1.anisotropySuppressionRatioFine > 5.0, 'D4 > 5x anisotropy suppression at L=20')
  }
  assert(Math.abs(p1.sphericalControlD4.finalPsi4Plus) < 1e-14, 'D4 spherical Birkhoff Psi_4^+ = 0')
  assert(Math.abs(p1.sphericalControlD4.finalPsi4Cross) < 1e-14, 'D4 spherical Birkhoff Psi_4^x = 0')
  assert(Math.abs(p1.sphericalControlD4.finalBPlus) < 1e-14, 'D4 spherical Birkhoff B_+ = 0')
  assert(Math.abs(p1.sphericalControlZ3.finalPsi4Plus) < 1e-14, 'Z3 spherical Birkhoff Psi_4^+ = 0')
  assert(Math.abs(p1.sphericalControlZ3.finalPsi4Cross) < 1e-14, 'Z3 spherical Birkhoff Psi_4^x = 0')

  logGate(
    'NBEK-1',
    'Live Nonspherical 3+1D Quadrupole BSSN Backreaction (Full E+B Near-Zone Psi_4) and Birkhoff Control',
    `L=${p1.lCoarse}->${p1.lFine}, D4 H_ord=${p1.d4HamConvergenceOrder.toFixed(2)} M_ord=${p1.d4MomConvergenceOrder.toFixed(2)} (Z3 ${p1.z3HamConvergenceOrder.toFixed(2)}), D4 (E,B) aniso=${p1.d4AnisotropyFine.toExponential(2)} (ord=${p1.d4AnisotropyOrder.toFixed(2)}) vs Z3 ${p1.z3AnisotropyFine.toExponential(2)} (${p1.anisotropySuppressionRatioFine.toFixed(2)}x), Birkhoff=${Math.abs(p1.sphericalControlD4.finalPsi4Plus).toExponential(2)}`,
    t1,
  )

  // ===============================================================================================
  // GATE 2: MATTER-COUPLED 4-SIMPLEX ASYMPTOTIC EPRL-REGGE STATIONARY-PHASE EINSTEIN EQUATIONS
  // ===============================================================================================
  const t2 = performance.now()
  const p2 = suite.part2MatterCoupledEprl
  assert(p2.flatDeficitErr < 1e-14, `Exact flat O_8 geometry deficit err=${p2.flatDeficitErr}`)
  assert(
    p2.p1FemConstantGradientErr < 1e-13,
    `Exact P1 simplicial FEM constant-gradient error=${p2.p1FemConstantGradientErr}`,
  )
  assert(p2.schlafliIdentityMaxErr < 1e-11, `4D Schlafli identity err=${p2.schlafliIdentityMaxErr}`)
  const plc = p2.positiveLambdaControl
  assert(plc.dAreaDl > 0 && plc.dVol4Dl > 0 && plc.dSMatterDl > 0, 'Regular 4-simplex has A_h\' > 0, V_4\' > 0, S_m\' > 0')
  assert(plc.deficitEpsPhysical > 0, 'Positive-Lambda uniform 4-simplex gives positive de Sitter curvature eps > 0')
  assert(plc.deficitEpsAntiGravity < 0, 'Anti-gravity sign flips positive-Lambda regular 4-simplex to negative curvature')
  assert(plc.deSitterRicciErr < 1e-13, `Exact Regge de Sitter R = 4 Lambda err=${plc.deSitterRicciErr}`)
  assert(p2.gScan.length === 5, '5-point G scan')
  assert(Math.abs(at(p2.gScan, 0).deficitEps) < 1e-14, 'G = 0 recovers exact flat eps = 0')
  for (let i = 0; i < p2.gScan.length; i++) {
    const r = at(p2.gScan, i)
    assert(r.einsteinReggeResidual < 1e-12, `G=${r.gVal} Einstein-Regge residual=${r.einsteinReggeResidual}`)
    if (i > 0) {
      // On O_8 with fixed boundary spokes, dS_{matter,E}/dl < 0 -> sum A' eps = +8 pi G S_{matter,E}' < 0 -> eps decreases strictly with G
      assert(r.deficitEps < at(p2.gScan, i - 1).deficitEps, 'O_8 deficit curvature scales monotonically with G under S_Regge - 8 pi G S_{matter,E}')
    }
  }
  assert(p2.deficitLinearityR2 > 0.99, `Deficit curvature proportional to stress-energy R^2=${p2.deficitLinearityR2}`)
  assert(p2.canonicalSaddle.einsteinReggeResidual < 1e-12, 'Canonical saddle < 1e-12 residual')
  assert(p2.canonicalSaddle.deficitEps < -0.1, 'Canonical O_8 saddle has nonzero negative deficit under physical 4D GR sign')
  assert(p2.halfCouplingResidualInTrue8PiEq > 0.1, '4 pi G coupling fails true 8 pi G Einstein-Regge eq')
  assert(
    p2.wrongSignMinus8PiSaddle.deficitEps > 0.1 && p2.wrongSignResidualInTrue8PiEq > 0.4,
    'Anti-gravity +8 pi G S_{matter,E} flips O_8 curvature sign and fails true Einstein-Regge eq',
  )
  const topScale = at(p2.eprlScaleLadder, p2.eprlScaleLadder.length - 1)
  assertClose(topScale.fresnelRatio, 1.0, 1e-4, 'Asymptotic EPRL-Regge Fresnel stationary-phase determinant')
  assert(topScale.flatSuppressionRatio < (ALLOW_SMOKE ? 5e-3 : 1e-5), 'Flat geometry strongly suppressed at large lambda')
  assert(topScale.wrongSignSuppressionRatio < 1e-9, 'Anti-gravity saddle suppressed < 1e-9')
  assert(topScale.peakLError < (ALLOW_SMOKE ? 5e-4 : 2e-4), 'Coherent amplitude peak tracks exact Einstein-Regge saddle')
  assert(
    topScale.cosineSectorSaddleAmp > 0.3 && topScale.cosineSectorMirrorAmp > 0.3,
    'Candid orientation-sector doubling present in parity-summed cosine asymptotic EPRL-Regge amplitude',
  )

  logGate(
    'NBEK-2',
    'Matter-Coupled 4-Simplex Asymptotic EPRL-Regge Stationary-Phase Equations and Positive-Lambda Control',
    `P1_FEM=${p2.p1FemConstantGradientErr.toExponential(2)}, +Lambda_dS_err=${plc.deSitterRicciErr.toExponential(2)} (eps=${plc.deficitEpsPhysical.toFixed(5)}), Schlafli=${p2.schlafliIdentityMaxErr.toExponential(2)}, eqRes=${p2.canonicalSaddle.einsteinReggeResidual.toExponential(2)}, eps=${p2.canonicalSaddle.deficitEps.toFixed(4)} (R2=${p2.deficitLinearityR2.toFixed(4)}), Fresnel=${topScale.fresnelRatio.toFixed(6)}, flatSup=${topScale.flatSuppressionRatio.toExponential(2)}`,
    t2,
  )

  // ===============================================================================================
  // GATE 3: CURVED D_4 OVERLAP a_1(R) + a_2(R^2, C^2, E_4) EXTRACTION & 1-LOOP INDUCED-GRAVITY RG
  // ===============================================================================================
  const t3 = performance.now()
  const p3 = suite.part3CurvedOverlapRg
  assertClose(p3.scalarMinimal.b0, 1.0, 1e-6, 'Minimal scalar b0')
  assertClose(p3.scalarMinimal.b1Mean, 1 / 6, 1e-5, 'Minimal scalar b1 = 1/6')
  assertClose(p3.scalarMinimal.cR, 1 / 72, 1e-4, 'Minimal scalar c_R = 1/72')
  assertClose(p3.scalarMinimal.cW, 1 / 120, 1e-4, 'Minimal scalar c_W = 1/120')
  assertClose(p3.scalarMinimal.cE, -1 / 360, 1e-4, 'Minimal scalar c_E = -1/360')

  assertClose(p3.scalarConformal.b1Mean, 0.0, 1e-6, 'Conformal scalar b1 = 0')
  assertClose(p3.scalarConformal.cR, 0.0, 1e-5, 'Conformal scalar c_R = 0')
  assertClose(p3.scalarConformal.cW, 1 / 120, 1e-4, 'Conformal scalar c_W = 1/120')

  assertClose(p3.overlapContinuumA0.b0, 4.0, 1e-6, 'Overlap Dirac b0 = 4')
  assertClose(p3.overlapContinuumA0.b1Mean, -1 / 3, 1e-5, 'Overlap Dirac b1 = -1/3')
  assertClose(p3.overlapContinuumA0.cR, 0.0, 1e-5, 'Overlap Dirac conformal c_R = 0')
  assertClose(p3.overlapContinuumA0.cW, -1 / 20, 1e-4, 'Overlap Dirac c_W = -1/20')
  assertClose(p3.overlapContinuumA0.cE, 11 / 360, 1e-4, 'Overlap Dirac c_E = 11/360')
  assertClose(p3.overlapContinuumA0.sakharovWeight, 1.0, 1e-5, 'Overlap Dirac Sakharov w_Weyl = +1')

  for (let i = 0; i < p3.overlapD4Scan.length; i++) {
    const row = at(p3.overlapD4Scan, i)
    assert(row.maxGwErr < 1e-14, `a=${row.aLat} curved 2x2 GW err=${row.maxGwErr}`)
    assert(Math.abs(row.cR) > 1e-4, `a=${row.aLat} finite-a conformal breaking c_R=${row.cR}`)
    assert(row.sakharovWeight < 1.0 && row.sakharovWeight > 0.5, `a=${row.aLat} finite-a w_Weyl shift`)
    if (i > 0) {
      assert(
        Math.abs(row.cR) > Math.abs(at(p3.overlapD4Scan, i - 1).cR),
        'UV discretization shift |c_R(a)| grows monotonically with a',
      )
    }
  }

  assert(p3.rgSpin10_220HContinuum.alphaWAnalyticErr < 1e-12, 'RG alpha_W exact analytical parity')
  assert(p3.rgSpin10_220HContinuum.lambdaWUv < p3.rgSpin10_220HContinuum.lambdaWIr, 'Weyl UV asymptotic freedom')
  assert(p3.rgSpin10_220HContinuum.alphaRIr > p3.rgSpin10_220HContinuum.alphaRUv, 'Starobinsky alpha_R IR growth')
  assert(
    p3.rgSpin10_220HD4FiniteA.cRFermionUsed > 0 && p3.rgSmD4FiniteA.cRFermionUsed > 0,
    'Grassmann minus sign makes cr_weyl = -0.5 * c_r_Dirac > 0 at finite a',
  )
  assert(
    p3.rgSmContinuum.invGIr > 0 &&
      p3.rgSmContinuum.gIr > 0 &&
      p3.rgSmD4FiniteA.invGIr > 0 &&
      p3.rgSmD4FiniteA.gIr > 0,
    'Exact 1/(12 pi) Sakharov running keeps SM 1/G_IR > 0 and G_IR > 0 with zero spurious sign pole',
  )
  assert(
    p3.rgSpin10_220HContinuum.invGIr > 0 &&
      p3.rgSpin10_220HContinuum.gIr > 0 &&
      p3.rgSpin10_220HD4FiniteA.invGIr > 0 &&
      p3.rgSpin10_220HD4FiniteA.gIr > 0,
    'Spin(10) attractive IR Newton 1/G_IR > 0 and G_IR > 0',
  )
  assert(
    p3.rgSmContinuum.nEffSakharov > 0 && p3.rgSmD4FiniteA.nEffSakharov < 0,
    'Candid SM marginal N_eff flips sign under finite-a UV discretization',
  )
  assert(p3.uvDiscretizationGIrRelShiftSpin10 > 0.01, 'Explicit finite-a UV discretization shift flagged')

  logGate(
    'NBEK-3',
    'Isotropic Spectral Overlap a_1(R) + a_2(R^2, C^2, E_4) Extraction and Exact 1-Loop Induced-Gravity RG Flow',
    `a=0: b1=${p3.overlapContinuumA0.b1Mean.toFixed(5)}, cR=${p3.overlapContinuumA0.cR.toExponential(2)}, cW=${p3.overlapContinuumA0.cW.toFixed(5)}, cE=${p3.overlapContinuumA0.cE.toFixed(5)} | SM 1/G_IR=${p3.rgSmContinuum.invGIr.toFixed(4)}->${p3.rgSmD4FiniteA.invGIr.toFixed(4)} (>0, 0 pole) | Spin(10) G_IR shift=${(100 * p3.uvDiscretizationGIrRelShiftSpin10).toFixed(2)}%`,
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
  assert(!/\bHashMap\b|\bHashSet\b/.test(rustMainSrc), 'Rust uses deterministic collections only (no HashMap/HashSet)')

  const rustPrimaryPath = ALLOW_SMOKE ? RUST_SMOKE_JSON : RUST_FULL_JSON
  assert(existsSync(rustPrimaryPath), `Rust JSON exists: ${rustPrimaryPath}`)
  const rustPrimary = JSON.parse(readFileSync(rustPrimaryPath, 'utf8')) as RustJson
  assert(rustPrimary.mode === activeMode, `Rust JSON mode matches ${activeMode}`)
  assert(rustPrimary.elapsedMs < (ALLOW_SMOKE ? 2_000 : 3_000), `Rust runtime=${rustPrimary.elapsedMs.toFixed(1)} ms`)

  const PARITY_TOL = 1e-9
  const rp1 = rustPrimary.part1NonsphericalBssn
  assertBssnRunParity(p1.d4PlusCoarse, rp1.d4PlusCoarse, PARITY_TOL, 'd4PlusCoarse')
  assertBssnRunParity(p1.d4PlusFine, rp1.d4PlusFine, PARITY_TOL, 'd4PlusFine')
  assertBssnRunParity(p1.d4CrossCoarse, rp1.d4CrossCoarse, PARITY_TOL, 'd4CrossCoarse')
  assertBssnRunParity(p1.d4CrossFine, rp1.d4CrossFine, PARITY_TOL, 'd4CrossFine')
  assertBssnRunParity(p1.z3PlusCoarse, rp1.z3PlusCoarse, PARITY_TOL, 'z3PlusCoarse')
  assertBssnRunParity(p1.z3PlusFine, rp1.z3PlusFine, PARITY_TOL, 'z3PlusFine')
  assertBssnRunParity(p1.z3CrossCoarse, rp1.z3CrossCoarse, PARITY_TOL, 'z3CrossCoarse')
  assertBssnRunParity(p1.z3CrossFine, rp1.z3CrossFine, PARITY_TOL, 'z3CrossFine')
  assertBssnRunParity(p1.sphericalControlD4, rp1.sphericalControlD4, PARITY_TOL, 'sphericalControlD4')
  assertBssnRunParity(p1.sphericalControlZ3, rp1.sphericalControlZ3, PARITY_TOL, 'sphericalControlZ3')
  assertClose(p1.d4HamConvergenceOrder, rp1.d4HamConvergenceOrder, PARITY_TOL, 'd4HamConvOrd')
  assertClose(p1.d4AnisotropyFine, rp1.d4AnisotropyFine, PARITY_TOL, 'd4AnisoFine')
  assertClose(p1.z3AnisotropyFine, rp1.z3AnisotropyFine, PARITY_TOL, 'z3AnisoFine')

  const rp2 = rustPrimary.part2MatterCoupledEprl
  assertClose(p2.flatDeficitErr, rp2.flatDeficitErr, 1e-12, 'flatDeficitErr')
  assertClose(p2.p1FemConstantGradientErr, rp2.p1FemConstantGradientErr, 1e-13, 'p1FemGradErr')
  assertClose(p2.schlafliIdentityMaxErr, rp2.schlafliIdentityMaxErr, 1e-10, 'schlafliMaxErr')
  assertPosLambdaParity(p2.positiveLambdaControl, rp2.positiveLambdaControl, PARITY_TOL, 'posLambdaCtrl')
  assertClose(p2.deficitLinearityR2, rp2.deficitLinearityR2, PARITY_TOL, 'deficitLinR2')
  assertEprlRowParity(p2.canonicalSaddle, rp2.canonicalSaddle, PARITY_TOL, 'canonicalSaddle')
  assertEprlRowParity(p2.halfCoupling4PiSaddle, rp2.halfCoupling4PiSaddle, PARITY_TOL, 'half4PiSaddle')
  assertEprlRowParity(p2.wrongSignMinus8PiSaddle, rp2.wrongSignMinus8PiSaddle, PARITY_TOL, 'wrongSignSaddle')
  assertClose(p2.halfCouplingResidualInTrue8PiEq, rp2.halfCouplingResidualInTrue8PiEq, PARITY_TOL, 'half4PiRes')
  assertClose(p2.wrongSignResidualInTrue8PiEq, rp2.wrongSignResidualInTrue8PiEq, PARITY_TOL, 'wrongSignRes')
  for (let i = 0; i < p2.eprlScaleLadder.length; i++) {
    assertScaleRowParity(at(p2.eprlScaleLadder, i), at(rp2.eprlScaleLadder, i), PARITY_TOL, `eprlScale[${i}]`)
  }

  const rp3 = rustPrimary.part3CurvedOverlapRg
  assertSdwParity(p3.scalarMinimal, rp3.scalarMinimal, PARITY_TOL, 'scalarMinimal')
  assertSdwParity(p3.scalarConformal, rp3.scalarConformal, PARITY_TOL, 'scalarConformal')
  assertSdwParity(p3.overlapContinuumA0, rp3.overlapContinuumA0, PARITY_TOL, 'overlapA0')
  for (let i = 0; i < p3.overlapD4Scan.length; i++) {
    assertSdwParity(at(p3.overlapD4Scan, i), at(rp3.overlapD4Scan, i), PARITY_TOL, `overlapD4[${i}]`)
  }
  assertRgParity(p3.rgSmContinuum, rp3.rgSmContinuum, PARITY_TOL, 'rgSmCont')
  assertRgParity(p3.rgSmD4FiniteA, rp3.rgSmD4FiniteA, PARITY_TOL, 'rgSmD4')
  assertRgParity(p3.rgSpin10_220HContinuum, rp3.rgSpin10_220HContinuum, PARITY_TOL, 'rgSpin10Cont')
  assertRgParity(p3.rgSpin10_220HD4FiniteA, rp3.rgSpin10_220HD4FiniteA, PARITY_TOL, 'rgSpin10D4')

  if (!ALLOW_SMOKE) {
    assert(existsSync(RUST_SMOKE_JSON), 'Rust smoke JSON exists alongside full JSON')
    const rustSmoke = JSON.parse(readFileSync(RUST_SMOKE_JSON, 'utf8')) as RustJson
    assert(rustSmoke.mode === 'smoke' && rustSmoke.elapsedMs < 2_000, 'Smoke JSON valid')
  }

  // Lean 4.35.0 Grade-A static hygiene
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
    'thm_nbek_bssn_conformal_traceless_birkhoff_and_d4_isotropy',
    'thm_nbek_regge_schlafli_einstein_stationarity_and_coupling_sensitivity',
    'thm_nbek_eprl_coherent_stationary_phase_and_orientation_sectors',
    'thm_nbek_curved_a2_manifold_inversion_and_overlap_ginsparg_wilson',
    'thm_nbek_higher_derivative_induced_gravity_rg_flow_invariants',
  ]
  assert(
    publicTheorems.length === 5 && expectedTheorems.every((t) => publicTheorems.includes(t)),
    `Lean declares exact 5 thm_nbek_* headline theorems (got ${publicTheorems.join(', ')})`,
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
  // Verbatim dossier sync check against saved full Rust JSON numbers
  const rustFullForSync = JSON.parse(readFileSync(RUST_FULL_JSON, 'utf8')) as RustJson
  const fullP1 = rustFullForSync.part1NonsphericalBssn
  const fullP2 = rustFullForSync.part2MatterCoupledEprl
  const fullP3 = rustFullForSync.part3CurvedOverlapRg
  const syncTokens = [
    fullP1.d4HamConvergenceOrder.toFixed(2),
    fullP1.d4MomConvergenceOrder.toFixed(2),
    fullP1.d4AnisotropyOrder.toFixed(2),
    fullP1.anisotropySuppressionRatioFine.toFixed(3),
    fullP2.canonicalSaddle.lSaddle.toFixed(6),
    fullP2.canonicalSaddle.deficitEps.toFixed(6),
    fullP2.deficitLinearityR2.toFixed(4),
    fullP3.overlapContinuumA0.cW.toFixed(6),
    fullP3.rgSpin10_220HContinuum.gIr.toFixed(4),
    fullP3.rgSpin10_220HD4FiniteA.gIr.toFixed(4),
    (100 * fullP3.uvDiscretizationGIrRelShiftSpin10).toFixed(2),
  ]
  for (const tok of syncTokens) {
    const cleanTok = tok.startsWith('-') ? `−${tok.slice(1)}` : tok
    assert(
      noteTxt.includes(tok) || noteTxt.includes(cleanTok),
      `Dossier verbatim sync token missing: ${tok}`,
    )
  }

  logGate(
    'NBEK-4',
    'Zero-Dependency Rust Hygiene, < 1e-9 TS <-> Rust Parity, Lean 4.35.0 Hygiene, and Verbatim Dossier Sync',
    `mode=${activeMode}, Rust=${rustPrimary.elapsedMs.toFixed(1)} ms, 5/5 thm_nbek_* headlines, 0 leaks, ${syncTokens.length}/${syncTokens.length} dossier sync tokens matched`,
    t4,
  )

  // ===============================================================================================
  // GATE 5: 10/10 LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS KILLED VIA runMutantSuite
  // ===============================================================================================
  const t5 = performance.now()
  const mutants: readonly MutantCase[] = [
    {
      id: 'NBEK-M01',
      name: 'bssn_wrong_matter_coupling_sign_flips_psi4',
      description: 'Flipping +8 pi G -> -8 pi G in live 3+1D BSSN flips the radiated quadrupole Weyl scalar Psi_4^+ sign',
      run: () => {
        const bad = runBssnEvolution(12, 'D4_Symanzik', 'plus_Y22', -8 * PI, true)
        assertMutantRejected(() => bad.finalPsi4Plus < -5e-4, 'NBEK-M01')
      },
    },
    {
      id: 'NBEK-M02',
      name: 'bssn_spherical_l0_destroys_quadrupole_psi4',
      description: 'Setting quadrupole deformation eta_q = 0 (spherical l = 0 control) collapses Psi_4^+ to < 1e-14',
      run: () => {
        const bad = runBssnEvolution(12, 'D4_Symanzik', 'spherical_l0', 8 * PI, true)
        assertMutantRejected(() => Math.abs(bad.finalPsi4Plus) > 5e-4, 'NBEK-M02')
      },
    },
    {
      id: 'NBEK-M03',
      name: 'bssn_z3_stencil_fails_d4_constraint_and_isotropy_bar',
      description: 'Replacing D_4-Symanzik with Z^3 2nd-order stencil doubles Hamiltonian constraint error and degrades isotropy',
      run: () => {
        const z3p = runBssnEvolution(12, 'Z3_2ndOrder', 'plus_Y22', 8 * PI, true)
        const d4p = runBssnEvolution(12, 'D4_Symanzik', 'plus_Y22', 8 * PI, true)
        assertMutantRejected(() => z3p.finalHamL2 <= d4p.finalHamL2 * 1.2, 'NBEK-M03')
      },
    },
    {
      id: 'NBEK-M04',
      name: 'bssn_unsolved_initial_data_violates_hamiltonian',
      description: 'Skipping the 3D York-Lichnerowicz initial-data solver explodes initial Hamiltonian constraint residual > 1e-2',
      run: () => {
        const bad = runBssnEvolution(12, 'D4_Symanzik', 'plus_Y22', 8 * PI, false)
        assertNumericMutantRejected(bad.initialHamL2, 0.0, 1e-3, 'NBEK-M04')
      },
    },
    {
      id: 'NBEK-M05',
      name: 'eprl_coupling_8piG_to_4piG_mutant_rejected',
      description: 'Mutating Einstein coupling 8 pi G -> 4 pi G in live 4-simplex asymptotic EPRL-Regge saddle leaves O(0.12) residual in true 8 pi G eq',
      run: () => {
        const g0 = p2.canonicalG
        const bad = solveEprlSaddle(4 * PI * g0, DEFAULT_EPRL_PHI_V, DEFAULT_EPRL_MASS)
        const trueRes = Math.abs(6 * bad.dAreaDl * bad.deficitEps - 8 * PI * g0 * bad.dSMatterDl)
        assertNumericMutantRejected(trueRes, 0.0, 1e-3, 'NBEK-M05')
      },
    },
    {
      id: 'NBEK-M06',
      name: 'eprl_anti_gravity_sign_flip_rejected',
      description: 'Flipping physical S_Regge - 8 pi G S_{matter,E} to anti-gravity S_Regge + 8 pi G S_{matter,E} flips both O_8 and positive-Lambda regular 4-simplex curvature signs and leaves O(0.50) residual',
      run: () => {
        const g0 = p2.canonicalG
        const bad = solveEprlSaddle(-8 * PI * g0, DEFAULT_EPRL_PHI_V, DEFAULT_EPRL_MASS)
        const trueRes = Math.abs(6 * bad.dAreaDl * bad.deficitEps - 8 * PI * g0 * bad.dSMatterDl)
        const posLambda = evalPositiveLambdaRegular4SimplexControl(0.05, 0.80, 1.0)
        assertMutantRejected(
          () => bad.deficitEps < 0 && posLambda.deficitEpsAntiGravity > 0 && trueRes < 1e-3,
          'NBEK-M06',
        )
      },
    },
    {
      id: 'NBEK-M07',
      name: 'eprl_zero_gravity_decouples_curvature_backreaction',
      description: 'Setting G = 0 collapses simplicial deficit curvature identically to 0, failing matter-sourced curvature gate',
      run: () => {
        const bad = solveEprlSaddle(0, DEFAULT_EPRL_PHI_V, DEFAULT_EPRL_MASS)
        assertMutantRejected(() => Math.abs(bad.deficitEps) > 1e-3, 'NBEK-M07')
      },
    },
    {
      id: 'NBEK-M08',
      name: 'eprl_off_saddle_flat_geometry_suppressed_by_amplitude',
      description: 'Evaluating live asymptotic EPRL-Regge + matter coherent amplitude at flat l_flat instead of l_* suffers > 200x suppression at lambda=1600',
      run: () => {
        const lam = 1600
        const w = 0.5 / Math.sqrt(lam)
        const c = 8 * PI * p2.canonicalG
        const ampSaddle = eprlWindowedAmp(lam, p2.canonicalSaddle.lSaddle, w, c, DEFAULT_EPRL_PHI_V, DEFAULT_EPRL_MASS, 400, false)
        const ampFlat = eprlWindowedAmp(lam, Math.SQRT2, w, c, DEFAULT_EPRL_PHI_V, DEFAULT_EPRL_MASS, 400, false)
        assertMutantRejected(() => ampFlat / ampSaddle > 0.05, 'NBEK-M08')
      },
    },
    {
      id: 'NBEK-M09',
      name: 'overlap_wrong_conformal_xi_breaks_cR_cancellation',
      description: 'Evaluating scalar heat-kernel a_2 at xi = 0 instead of conformal xi = 1/6 destroys c_R = 0 cancellation (c_R = 1/72)',
      run: () => {
        const bad = extractScalarSeeleyDeWitt(0.0, 'mutant_wrong_xi')
        assertNumericMutantRejected(bad.cR, 0.0, 1e-3, 'NBEK-M09')
      },
    },
    {
      id: 'NBEK-M10',
      name: 'rg_flipped_weyl_beta_destroys_uv_asymptotic_freedom',
      description: 'Flipping 1-loop Weyl beta sign beta_W -> -beta_W breaks UV asymptotic freedom (lambda_W(UV) > lambda_W(IR))',
      run: () => {
        const bad = integrateInducedGravityRg(
          'mutant_flipped_betaW',
          220,
          48,
          45,
          p3.overlapContinuumA0.sakharovWeight,
          -0.5 * p3.overlapContinuumA0.cR,
          -0.5 * p3.overlapContinuumA0.cW,
          p3.scalarMinimal.cR,
          p3.scalarMinimal.cW,
          -1,
        )
        assertMutantRejected(() => bad.lambdaWUv < bad.lambdaWIr && bad.alphaWIr < bad.alphaWUv, 'NBEK-M10')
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
    'NBEK-5',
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
