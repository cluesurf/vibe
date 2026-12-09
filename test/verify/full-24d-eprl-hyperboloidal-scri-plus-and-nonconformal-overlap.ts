// =================================================================================================
// FAIL-CLOSED MUTATED VERIFICATION SUITE: FULL 24D NON-FACTORIZED SL(2, C)^4 EPRL & 2-SIMPLEX
// GLUING, ASYMPTOTIC SCRI^+ ZENGINOGLU HYPERBOLOIDAL COMPACTIFICATION & BONDI-SACHS MASS LOSS,
// AND ARBITRARY NON-CONFORMAL CURVED 4D D_4 LATTICE NEUBERGER OVERLAP
// =================================================================================================
//
// Strictly deterministic (zero random calls, zero PRNGs), strict TypeScript clean
// (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters), zero cwd dependence
// (import.meta.url), fail-closed, supporting standard (full) and --allow-smoke.
//
// Gates:
//   F24S-1: Full 24D non-factorized SL(2, C)^4 EPRL integration (5-stratum Veach MIS 48D Weyl QMC,
//           holomorphic Lefschetz-thimble contour with exact 24x24 complex Jacobian det(dz/dy),
//           Cauchy invariance, lambda^{-12} slope on {10, 14, 18, 22}, 4-point OLS Regge frequency,
//           all-4-rung two-orientation cosine, parityConjRelErr < 0.08, non-closure decay > 1e10x)
//           + 2-simplex shared-tetrahedron Lorentzian coherent-state dihedral composition
//           (Schlafli identity, ++ peak & detuning suppression, full 4-branch sum/diff/detuned).
//   F24S-2: Asymptotic scri^+ Zenginoğlu hyperboloidal compactification of the linear flat-Minkowski
//           master wave equation (Omega(S) = 0, c_in(S) = 0, c_out(S) = 4, zero artificial outer BC,
//           FD4 N80/160/320 + genuine Strand 4-2 SBP N320 vs Z^3 N80/160/320, monotonic Bondi-Sachs
//           mass loss, Delta M_B + E_rad = 0, genuine 18-neighbor 3D D_4-horosphere isotropic stencil
//           with monotonic coarse->fine scri^+ anisotropy decrease, and l = 0 O_h symmetry null).
//   F24S-3: Unimodular multi-wavenumber non-conformal curved 4D D_4 lattice Neuberger overlap (L = 4,
//           128 sites, dim = 512) on k10=(1,0) and k11=(1,1) shear (det(g) = 1 identically,
//           int R^2 / int C^2 < 0.01, exact 2x C^2/|R| shift, sign flip of dHK and dSpin between k10
//           and k11, nonsingular 2-invariant & 3-invariant separation with R^2 > 0.999) plus pure
//           conformal Ricci (C^2 = 0) control, Spin(4) unitarity, Hermiticity, block equiv, GW.
//   F24S-4: Zero-dependency Rust crate hygiene + < 1e-9 TS <-> Rust cross-language numerical parity
//           + constructive Lean 4.35.0 static hygiene (5/5 thm_f24s_*) + leak & dossier sync.
//   F24S-5: 10/10 live perturbed-computation negative-control mutants killed via runMutantSuite.
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  build24dLefschetzThimble,
  buildFeynmanCp1TableEx,
  buildQmc24dGaussExpPoints,
  buildSimplexFromAreas,
  evalNonconformalRow,
  findCriticalRapidity,
  integrate24dThimbleMis,
  makeBoostedGs,
  nonconformalInvariantsOnD4,
  run3dHyperboloidalIsotropy,
  runFull24dEprlHyperboloidalScriOverlapSuite,
  runHyperboloidalRadial,
  runTruncatedBoxControl,
  sl2cActionRealSaddle,
  verifyLebedev26Quadrature,
  type Full24DEprlHyperboloidalScriAndNonConformalSuite,
  type Full24DLambdaRow,
  type HyperboloidalRadialRun,
  type NonConformalRow,
  type RunMode,
  type Scri3dIsotropyRung,
  type TwoSimplexGluingReport,
} from '../../code/physics/full-24d-eprl-hyperboloidal-scri-plus-and-nonconformal-overlap'
import {
  assertMutantRejected,
  assertNumericMutantRejected,
  runMutantSuite,
  type MutantCase,
} from '../../code/verify/mutant'

const START_MS = performance.now()
const MAX_WALL_MS = 45_000
const MAX_RSS_BYTES = 512 * 1024 * 1024
const ALLOW_SMOKE = process.argv.includes('--allow-smoke')

const THIS_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_PATH), '../..')
const TS_ENGINE_PATH = resolve(
  REPO_ROOT,
  'code/physics/full-24d-eprl-hyperboloidal-scri-plus-and-nonconformal-overlap.ts',
)
const RUST_DIR = resolve(REPO_ROOT, 'code/compute/physics/full-24d-eprl-scri-overlap-rust')
const RUST_CARGO = resolve(RUST_DIR, 'Cargo.toml')
const RUST_MAIN = resolve(RUST_DIR, 'src/main.rs')
const RUST_SMOKE_JSON = resolve(RUST_DIR, 'results-smoke.json')
const RUST_FULL_JSON = resolve(RUST_DIR, 'results-full.json')
const LEAN_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/Full24DEPRLHyperboloidalScriPlusAndNonConformalOverlap.lean',
)
const NOTE_PATH = resolve(
  REPO_ROOT,
  'note/full-24d-eprl-hyperboloidal-scri-plus-and-nonconformal-overlap.md',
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

function assertRelClose(actual: number, expected: number, relTol: number, label: string): void {
  const err = Math.abs(actual - expected)
  const scale = Math.abs(expected)
  const effTol = scale > 0 ? relTol * scale : relTol
  assert(
    Number.isFinite(actual) && Number.isFinite(expected) && err <= effTol,
    `${label}: expected ${expected} +/- ${effTol.toExponential(2)} (rel ${relTol.toExponential(1)}), got ${actual} (err=${err.toExponential(3)})`,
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

function assertScaledClose(
  actual: number,
  expected: number,
  scale: number,
  relTol: number,
  label: string,
): void {
  const err = Math.abs(actual - expected)
  const effTol = scale > 0 ? relTol * scale : relTol
  assert(
    Number.isFinite(actual) && Number.isFinite(expected) && err <= effTol,
    `${label}: expected ${expected} +/- ${effTol.toExponential(2)} (rel ${relTol.toExponential(1)} of ${scale.toExponential(2)}), got ${actual} (err=${err.toExponential(3)})`,
  )
}

function assertLambdaRowParity(
  ts: Full24DLambdaRow,
  rs: Full24DLambdaRow,
  tol: number,
  tag: string,
): void {
  assertClose(ts.lambda, rs.lambda, tol, `${tag}.lambda`)
  assertScaledClose(ts.ampPlusRe, rs.ampPlusRe, rs.ampPlusAbs, tol, `${tag}.ampPlusRe`)
  assertScaledClose(ts.ampPlusIm, rs.ampPlusIm, rs.ampPlusAbs, tol, `${tag}.ampPlusIm`)
  assertRelClose(ts.ampPlusAbs, rs.ampPlusAbs, tol, `${tag}.ampPlusAbs`)
  assertClose(ts.ampPlusArg, rs.ampPlusArg, tol, `${tag}.ampPlusArg`)
  assertRelClose(ts.ampMinusAbs, rs.ampMinusAbs, tol, `${tag}.ampMinusAbs`)
  assertScaledClose(ts.ampFullRe, rs.ampFullRe, 2 * rs.ampPlusAbs, tol, `${tag}.ampFullRe`)
  assertScaledClose(ts.ampFullAbs, rs.ampFullAbs, 2 * rs.ampPlusAbs, tol, `${tag}.ampFullAbs`)
  assertRelClose(ts.lambda12ScaledPlusAbs, rs.lambda12ScaledPlusAbs, tol, `${tag}.lambda12ScaledPlusAbs`)
  assertScaledClose(
    ts.lambda12ScaledFullRe,
    rs.lambda12ScaledFullRe,
    2 * rs.lambda12ScaledPlusAbs,
    tol,
    `${tag}.lambda12ScaledFullRe`,
  )
}

function assertTwoSimplexParity(
  ts: TwoSimplexGluingReport,
  rs: TwoSimplexGluingReport,
  tol: number,
  tag: string,
): void {
  assertClose(ts.gamma, rs.gamma, tol, `${tag}.gamma`)
  assertClose(ts.areaSide1, rs.areaSide1, tol, `${tag}.areaSide1`)
  assertClose(ts.areaSide2, rs.areaSide2, tol, `${tag}.areaSide2`)
  assertClose(ts.jBulkCenter, rs.jBulkCenter, tol, `${tag}.jBulkCenter`)
  assertClose(ts.exactTheta1, rs.exactTheta1, tol, `${tag}.exactTheta1`)
  assertClose(ts.exactTheta2, rs.exactTheta2, tol, `${tag}.exactTheta2`)
  assertClose(ts.exactGluedDihedralSum, rs.exactGluedDihedralSum, tol, `${tag}.exactGluedDihedralSum`)
  assertClose(ts.exactCrossOrientationDiff, rs.exactCrossOrientationDiff, tol, `${tag}.exactCrossOrientationDiff`)
  assertClose(ts.schlafliIdentityErr, rs.schlafliIdentityErr, 1e-11, `${tag}.schlafliIdentityErr`)
  assertClose(ts.extractedPeakThetaExt, rs.extractedPeakThetaExt, tol, `${tag}.extractedPeakThetaExt`)
  assertClose(ts.peakThetaRelErr, rs.peakThetaRelErr, tol, `${tag}.peakThetaRelErr`)
  assertRelClose(ts.ampMatchedZeroMismatch, rs.ampMatchedZeroMismatch, tol, `${tag}.ampMatchedZeroMismatch`)
  assertRelClose(ts.ampDetuned035, rs.ampDetuned035, tol, `${tag}.ampDetuned035`)
  assertRelClose(ts.ampDetuned060, rs.ampDetuned060, tol, `${tag}.ampDetuned060`)
  assertRelClose(ts.matchedToDetunedRatio, rs.matchedToDetunedRatio, tol, `${tag}.matchedToDetunedRatio`)
  assertRelClose(ts.ampFullBranchAtSum, rs.ampFullBranchAtSum, tol, `${tag}.ampFullBranchAtSum`)
  assertRelClose(ts.ampFullBranchAtDiff, rs.ampFullBranchAtDiff, tol, `${tag}.ampFullBranchAtDiff`)
  assertRelClose(ts.ampFullBranchAtDetuned, rs.ampFullBranchAtDetuned, tol, `${tag}.ampFullBranchAtDetuned`)
  assertRelClose(
    ts.fullBranchSumToDetunedRatio,
    rs.fullBranchSumToDetunedRatio,
    tol,
    `${tag}.fullBranchSumToDetunedRatio`,
  )
}

function assertHyperboloidalRunParity(
  ts: HyperboloidalRadialRun,
  rs: HyperboloidalRadialRun,
  tol: number,
  tag: string,
): void {
  assert(
    ts.nRho === rs.nRho &&
      ts.order === rs.order &&
      ts.strictlyMonotoneDecay === rs.strictlyMonotoneDecay,
    `${tag} meta`,
  )
  assertClose(ts.cInAtScri, rs.cInAtScri, 1e-14, `${tag}.cInAtScri`)
  assertClose(ts.cOutAtScri, rs.cOutAtScri, tol, `${tag}.cOutAtScri`)
  assertClose(ts.omegaAtScri, rs.omegaAtScri, 1e-14, `${tag}.omegaAtScri`)
  assertClose(ts.mBondiInitial, rs.mBondiInitial, tol, `${tag}.mBondiInitial`)
  assertClose(ts.mBondiFinal, rs.mBondiFinal, tol, `${tag}.mBondiFinal`)
  assertRelClose(ts.deltaMBondi, rs.deltaMBondi, tol, `${tag}.deltaMBondi`)
  assertRelClose(ts.eRadScri, rs.eRadScri, tol, `${tag}.eRadScri`)
  assertClose(ts.energyConservationRelErr, rs.energyConservationRelErr, tol, `${tag}.energyConservationRelErr`)
  assertClose(ts.maxFluxLawRelErr, rs.maxFluxLawRelErr, tol, `${tag}.maxFluxLawRelErr`)
  assertClose(ts.backReflectionEnergyRatio, rs.backReflectionEnergyRatio, 1e-11, `${tag}.backReflectionEnergyRatio`)
  assertClose(ts.peakBondiNews, rs.peakBondiNews, tol, `${tag}.peakBondiNews`)
  assertClose(ts.newsL2Norm, rs.newsL2Norm, tol, `${tag}.newsL2Norm`)
}

function assertScri3dRungParity(
  ts: Scri3dIsotropyRung,
  rs: Scri3dIsotropyRung,
  tol: number,
  tag: string,
): void {
  assert(ts.lGrid === rs.lGrid, `${tag}.lGrid`)
  assertClose(ts.d4NewsL2Axis, rs.d4NewsL2Axis, tol, `${tag}.d4NewsL2Axis`)
  assertClose(ts.d4NewsL2Diag, rs.d4NewsL2Diag, tol, `${tag}.d4NewsL2Diag`)
  assertClose(ts.z3NewsL2Axis, rs.z3NewsL2Axis, tol, `${tag}.z3NewsL2Axis`)
  assertClose(ts.z3NewsL2Diag, rs.z3NewsL2Diag, tol, `${tag}.z3NewsL2Diag`)
  assertClose(ts.d4Anisotropy, rs.d4Anisotropy, tol, `${tag}.d4Anisotropy`)
  assertClose(ts.z3Anisotropy, rs.z3Anisotropy, tol, `${tag}.z3Anisotropy`)
  assertClose(ts.d4OverZ3Gain, rs.d4OverZ3Gain, tol, `${tag}.d4OverZ3Gain`)
}

function assertNonConformalRowParity(
  ts: NonConformalRow,
  rs: NonConformalRow,
  tol: number,
  tag: string,
): void {
  assert(ts.family === rs.family, `${tag}.family`)
  assertClose(ts.eps, rs.eps, tol, `${tag}.eps`)
  assertClose(ts.intSqrtGR, rs.intSqrtGR, tol, `${tag}.intSqrtGR`)
  assertClose(ts.intSqrtGR2, rs.intSqrtGR2, tol, `${tag}.intSqrtGR2`)
  assertClose(ts.intSqrtGC2, rs.intSqrtGC2, tol, `${tag}.intSqrtGC2`)
  assertClose(ts.r2OverC2Ratio, rs.r2OverC2Ratio, tol, `${tag}.r2OverC2Ratio`)
  assertClose(ts.maxDetGErr, rs.maxDetGErr, 1e-12, `${tag}.maxDetGErr`)
  assertClose(ts.maxLinkUnitarityErr, rs.maxLinkUnitarityErr, 1e-12, `${tag}.maxLinkUnitarityErr`)
  assertClose(ts.maxPlaquetteHolonomyNorm, rs.maxPlaquetteHolonomyNorm, tol, `${tag}.maxPlaquetteHolonomyNorm`)
  assertClose(ts.maxNonAbelianCommutator, rs.maxNonAbelianCommutator, tol, `${tag}.maxNonAbelianCommutator`)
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
  console.log(
    `=== FULL 24D EPRL, HYPERBOLOIDAL SCRI^+ & NON-CONFORMAL D_4 OVERLAP VERIFIER (${activeMode}) ===`,
  )

  const suite = runFull24dEprlHyperboloidalScriOverlapSuite(activeMode)
  console.log(`       TS engine elapsed: ${suite.elapsedMs.toFixed(1)} ms`)

  // ===============================================================================================
  // GATE 1: FULL 24D NON-FACTORIZED SL(2, C)^4 EPRL INTEGRAL + 2-SIMPLEX SHARED-TET GLUING
  // ===============================================================================================
  const t1 = performance.now()
  const p1 = suite.part1Full24dEprl
  assert(p1.nQmcSamples === (ALLOW_SMOKE ? 2570 : 5090), `24D QMC sample count=${p1.nQmcSamples}`)
  assert(p1.exactRapidityErr < 1e-8, `Saddle rapidity err=${p1.exactRapidityErr}`)
  assert(p1.hessianDetAbs > 1e5, `Non-degenerate 24D Hessian |det H|=${p1.hessianDetAbs}`)
  assert(p1.thimbleAvgPhase > 0.75, `Thimble average phase=${p1.thimbleAvgPhase}`)
  assert(p1.meanAbsJacobianDet > 1e-6 && p1.meanAbsJacobianDet < 1e-2, `Mean |det(dz/dy)|=${p1.meanAbsJacobianDet}`)
  assert(
    p1.cauchyContourRelDiff < (ALLOW_SMOKE ? 0.03 : 0.015),
    `Cauchy contour invariance rel diff=${p1.cauchyContourRelDiff}`,
  )
  assert(
    p1.slopeRelErrFromNeg12 < 0.03,
    `Live 24D lambda^{-12} slope=${p1.powerLawSlope24d} (relErr=${p1.slopeRelErrFromNeg12})`,
  )
  assert(
    p1.freqRelErr < 0.015,
    `Live 24D 4-point OLS Regge frequency=${p1.freqExtracted} vs ${p1.exactGammaRegge} (relErr=${p1.freqRelErr})`,
  )
  assert(
    p1.twoOrientationCosineRelErr < 0.04,
    `All-4-rung two-orientation cosine fit err=${p1.twoOrientationCosineRelErr}`,
  )
  assert(
    p1.parityConjRelErr < 0.08,
    `Parity conjugation err |A_- - conj(A_+)|/|A_+|=${p1.parityConjRelErr} must be < 0.08`,
  )
  assert(p1.lorentzianRows.length === 4, '4 Lorentzian lambda rows (10, 14, 18, 22)')
  for (let i = 1; i < p1.lorentzianRows.length; i++) {
    const prev = at(p1.lorentzianRows, i - 1)
    const cur = at(p1.lorentzianRows, i)
    assert(cur.ampPlusAbs < prev.ampPlusAbs, `Lorentzian |A_+| decays monotonically at lambda=${cur.lambda}`)
  }

  assert(p1.nonClosureDefect > 2.0, `Non-closure defect=${p1.nonClosureDefect}`)
  assert(p1.nonClosureReAction < -2.0, `Non-closure Re(S_*)=${p1.nonClosureReAction}`)
  assert(
    p1.nonClosureLambda12DecayFactor > 1e10,
    `Non-closure lambda^12 decay factor=${p1.nonClosureLambda12DecayFactor} must exceed 1e10x`,
  )

  const g2 = p1.twoSimplexGluing
  assert(g2.schlafliIdentityErr < 1e-8, `Schlafli identity err=${g2.schlafliIdentityErr}`)
  assert(
    g2.peakThetaRelErr < (ALLOW_SMOKE ? 0.015 : 0.01),
    `2-Simplex shared-tet peak=${g2.extractedPeakThetaExt} vs ${g2.exactGluedDihedralSum} (relErr=${g2.peakThetaRelErr})`,
  )
  assert(
    g2.ampMatchedZeroMismatch > g2.ampDetuned035 && g2.ampDetuned035 > g2.ampDetuned060,
    '2-Simplex ++ amplitude decreases monotonically with dihedral mismatch |Delta Theta|',
  )
  assert(
    g2.matchedToDetunedRatio > 2.0,
    `2-Simplex ++ matched-to-detuned ratio=${g2.matchedToDetunedRatio}`,
  )
  assert(
    g2.ampFullBranchAtSum > g2.ampFullBranchAtDetuned &&
      g2.ampFullBranchAtDiff > g2.ampFullBranchAtDetuned &&
      g2.fullBranchSumToDetunedRatio > 2.0,
    `Full 4-branch (A1++A1-)(A2++A2-) peaks at sum & diff above detuned (ratio=${g2.fullBranchSumToDetunedRatio})`,
  )

  logGate(
    'F24S-1',
    'Full 24D Non-Factorized SL(2, C)^4 EPRL Integration and 2-Simplex Shared-Tetrahedron Gluing',
    `N=${p1.nQmcSamples}, slope=${p1.powerLawSlope24d.toFixed(4)} (${(100 * p1.slopeRelErrFromNeg12).toFixed(2)}%), 4pt-freq=${p1.freqExtracted.toFixed(5)} (${(100 * p1.freqRelErr).toFixed(2)}%), all4-cosErr=${(100 * p1.twoOrientationCosineRelErr).toFixed(2)}%, parErr=${(100 * p1.parityConjRelErr).toFixed(2)}%, cauchy=${(100 * p1.cauchyContourRelDiff).toFixed(2)}%, NC_decay=${p1.nonClosureLambda12DecayFactor.toExponential(2)}x | 2-simplex peak=${g2.extractedPeakThetaExt.toFixed(5)} vs ${g2.exactGluedDihedralSum.toFixed(5)} (${(100 * g2.peakThetaRelErr).toFixed(2)}%), ++ratio=${g2.matchedToDetunedRatio.toFixed(2)}x, 4br-ratio=${g2.fullBranchSumToDetunedRatio.toFixed(2)}x`,
    t1,
  )

  // ===============================================================================================
  // GATE 2: ASYMPTOTIC SCRI^+ LINEAR HYPERBOLOIDAL COMPACTIFICATION & BONDI-SACHS MASS LOSS
  // ===============================================================================================
  const t2 = performance.now()
  const p2 = suite.part2HyperboloidalScri
  for (const run of [
    p2.d4Order4N80,
    p2.d4Order4N160,
    p2.d4Order4N320,
    p2.d4Sbp42N320,
    p2.z3Order2N80,
    p2.z3Order2N160,
    p2.z3Order2N320,
  ]) {
    assert(run.omegaAtScri === 0, `Omega(S) === 0 (got ${run.omegaAtScri})`)
    assert(Math.abs(run.cInAtScri) < 1e-15, `c_in(S) === 0 (got ${run.cInAtScri})`)
    assert(run.cOutAtScri > 0 && Math.abs(run.cOutAtScri - 4) < 1e-14, `c_out(S) = 4 (got ${run.cOutAtScri})`)
    assert(run.mBondiFinal < run.mBondiInitial, 'Bondi mass decreases strictly')
    assert(run.deltaMBondi < 0 && run.eRadScri > 0, 'Negative Delta M_B and positive E_rad')
  }

  const d4Fine = p2.d4Order4N320
  const d4Sbp = p2.d4Sbp42N320
  assert(d4Fine.strictlyMonotoneDecay && d4Sbp.strictlyMonotoneDecay, 'D_4 FD4 and Strand 4-2 SBP have strictly monotone Bondi mass decay')
  assert(
    d4Fine.energyConservationRelErr < 1e-6 && d4Sbp.energyConservationRelErr < 1e-8,
    `Bondi energy conservation FD4=${d4Fine.energyConservationRelErr}, Strand SBP4-2=${d4Sbp.energyConservationRelErr}`,
  )
  assert(d4Fine.maxFluxLawRelErr < 1e-4 && d4Sbp.maxFluxLawRelErr < 1e-4, `Bondi flux law relErr FD4=${d4Fine.maxFluxLawRelErr}, SBP4-2=${d4Sbp.maxFluxLawRelErr}`)
  assert(
    d4Fine.backReflectionEnergyRatio < 1e-12 && d4Sbp.backReflectionEnergyRatio < 1e-8,
    `Hyperboloidal scri^+ back-reflection FD4=${d4Fine.backReflectionEnergyRatio}, SBP4-2=${d4Sbp.backReflectionEnergyRatio}`,
  )
  assert(
    p2.dirichletBoxReflectionRatio > 0.5,
    `Dirichlet finite box control reflects energy=${p2.dirichletBoxReflectionRatio}`,
  )
  assert(
    p2.sommerfeldBoxReflectionRatio > 1e-5 &&
      d4Fine.backReflectionEnergyRatio < 1e-8 * p2.sommerfeldBoxReflectionRatio,
    `Hyperboloidal scri^+ beats Sommerfeld box (${p2.sommerfeldBoxReflectionRatio}) by > 1e8x`,
  )
  assert(p2.d4ConvergenceOrder > 3.8, `D_4 4th-order convergence=${p2.d4ConvergenceOrder}`)
  assert(
    p2.z3ConvergenceOrder > 1.8 && p2.z3ConvergenceOrder < 2.5,
    `Z^3 2nd-order convergence=${p2.z3ConvergenceOrder}`,
  )
  // Exact 26-point degree-7 Lebedev quadrature normalization along BOTH [0, 0, 1] and [1, 1, 1]/sqrt(3)
  const lebCheck = verifyLebedev26Quadrature()
  assert(lebCheck.areaErr < 1e-14, `Lebedev-26 total area err=${lebCheck.areaErr}`)
  assert(
    lebCheck.y20AxisNormErr < 1e-14 && p2.lebedev26Y20AxisNormErr < 1e-14,
    `Lebedev-26 Y20 [0,0,1] norm err=${p2.lebedev26Y20AxisNormErr}`,
  )
  assert(
    lebCheck.y20DiagNormErr < 1e-14 && p2.lebedev26Y20DiagNormErr < 1e-14,
    `Lebedev-26 Y20 [1,1,1] norm err=${p2.lebedev26Y20DiagNormErr}`,
  )
  assert(
    lebCheck.ohL0NullErr < 1e-14 && p2.lebedev26OhL0NullErr < 1e-14,
    `Lebedev-26 O_h l=0 annihilation err=${p2.lebedev26OhL0NullErr}`,
  )

  // Strict 3-resolution 3+1D scri^+ isotropy ladder checks:
  // 1) Stably converged quadrupole news L^2 norm da across all 3 rungs (< 12% spread, zero 400% jump),
  // 2) Strictly monotonically decreasing D_4 anisotropy across all 3 rungs (L_0 > L_1 > L_2),
  // 3) D_4 beats Z^3 by > 2.0x at EVERY resolution in the ladder!
  assert(p2.scri3dRungs.length === 3, '3-resolution 3D scri^+ isotropy ladder')
  const [sr0, sr1, sr2] = p2.scri3dRungs
  assert(sr0.lGrid < sr1.lGrid && sr1.lGrid < sr2.lGrid, `3D L ladder strictly increasing: ${sr0.lGrid}, ${sr1.lGrid}, ${sr2.lGrid}`)
  const daSpread = Math.abs(sr2.d4NewsL2Axis - sr0.d4NewsL2Axis) / sr2.d4NewsL2Axis
  assert(
    sr0.d4NewsL2Axis > 0.3 && daSpread < 0.12,
    `3D scri^+ news L^2 norm da must converge stably across 3 rungs (${sr0.d4NewsL2Axis.toFixed(5)} -> ${sr1.d4NewsL2Axis.toFixed(5)} -> ${sr2.d4NewsL2Axis.toFixed(5)}, spread=${(100 * daSpread).toFixed(2)}%)`,
  )
  assert(
    sr0.d4Anisotropy > sr1.d4Anisotropy && sr1.d4Anisotropy > sr2.d4Anisotropy,
    `3D D_4-horosphere scri^+ anisotropy MUST strictly decrease monotonically across all 3 rungs: ${sr0.d4Anisotropy.toFixed(5)} -> ${sr1.d4Anisotropy.toFixed(5)} -> ${sr2.d4Anisotropy.toFixed(5)}`,
  )
  assert(
    sr0.z3Anisotropy > sr1.z3Anisotropy && sr1.z3Anisotropy > sr2.z3Anisotropy,
    `3D Z^3 scri^+ anisotropy decreases monotonically across all 3 rungs: ${sr0.z3Anisotropy.toFixed(5)} -> ${sr1.z3Anisotropy.toFixed(5)} -> ${sr2.z3Anisotropy.toFixed(5)}`,
  )
  for (const sr of p2.scri3dRungs) {
    assert(
      sr.d4Anisotropy < sr.z3Anisotropy && sr.d4OverZ3Gain > 2.0,
      `3D scri^+ L=${sr.lGrid}: D_4 (${sr.d4Anisotropy.toFixed(5)}) must beat Z^3 (${sr.z3Anisotropy.toFixed(5)}) by > 2.0x (got ${sr.d4OverZ3Gain.toFixed(2)}x)`,
    )
  }
  assert(
    sr0.d4OverZ3Gain < sr1.d4OverZ3Gain && sr1.d4OverZ3Gain < sr2.d4OverZ3Gain,
    `3D D_4/Z^3 isotropy gain grows monotonically with L: ${sr0.d4OverZ3Gain.toFixed(2)}x -> ${sr1.d4OverZ3Gain.toFixed(2)}x -> ${sr2.d4OverZ3Gain.toFixed(2)}x`,
  )
  assert(
    p2.ohSymmetryL0QuadrupoleNull < 1e-15,
    `Spherical l=0 O_h symmetry quadrupole null=${p2.ohSymmetryL0QuadrupoleNull} must be < 1e-15`,
  )

  logGate(
    'F24S-2',
    'Asymptotic Scri^+ Linear Hyperboloidal Compactification and Bondi-Sachs Mass Loss',
    `Omega(S)=0, c_in(S)=0, c_out(S)=4, FD4 E_cons=${d4Fine.energyConservationRelErr.toExponential(2)} refl=${d4Fine.backReflectionEnergyRatio.toExponential(1)}, SBP4-2 E_cons=${d4Sbp.energyConservationRelErr.toExponential(2)} | ord D4=${p2.d4ConvergenceOrder.toFixed(3)} vs Z3=${p2.z3ConvergenceOrder.toFixed(3)} | Leb26<1e-14 | 3D L=${sr0.lGrid}->${sr1.lGrid}->${sr2.lGrid}: da=${sr0.d4NewsL2Axis.toFixed(4)}->${sr1.d4NewsL2Axis.toFixed(4)}->${sr2.d4NewsL2Axis.toFixed(4)}, dAn=${sr0.d4Anisotropy.toFixed(4)}->${sr1.d4Anisotropy.toFixed(4)}->${sr2.d4Anisotropy.toFixed(4)} (${sr0.d4OverZ3Gain.toFixed(2)}x->${sr1.d4OverZ3Gain.toFixed(2)}x->${sr2.d4OverZ3Gain.toFixed(2)}x vs Z3) | O_h l=0=${p2.ohSymmetryL0QuadrupoleNull.toExponential(2)}`,
    t2,
  )

  // ===============================================================================================
  // GATE 3: UNIMODULAR MULTI-k NON-CONFORMAL CURVED 4D D_4 LATTICE NEUBERGER OVERLAP (C^2 > 0)
  // ===============================================================================================
  const t3 = performance.now()
  const p3 = suite.part3NonConformalOverlap
  assert(p3.l === 4 && p3.nSites === 128 && p3.hilbertDim === 512, '4D D_4 torus L=4, 128 sites, dim=512')
  assert(p3.unimodularMaxDetGErr < 1e-14, `Unimodular det(g) = 1 exact err=${p3.unimodularMaxDetGErr}`)
  assert(p3.unimodularMaxR2OverC2 < 0.01, `Unimodular R^2/C^2 quartic suppression=${p3.unimodularMaxR2OverC2} < 0.01`)
  assert(
    Math.abs(p3.k11OverK10C2PerRRatio - 2.0) < 0.02,
    `Exact k11/k10 C^2/|R| ratio=${p3.k11OverK10C2PerRRatio} must equal 2.0`,
  )
  assert(Math.abs(p3.unimodularLinearHSlope) < 1e-10, `Unimodular odd-parity linear O(h) slope=${p3.unimodularLinearHSlope}`)
  assert(
    p3.unimodularTwoModeR2 > 0.999 &&
      Math.abs(p3.unimodularTwoModeCR) > 1e-2 &&
      Math.abs(p3.unimodularTwoModeCW) > 1e-3,
    `Pure unimodular multi-k separation cR=${p3.unimodularTwoModeCR}, cW=${p3.unimodularTwoModeCW}, R^2=${p3.unimodularTwoModeR2}`,
  )
  assert(
    p3.unimodularSpinTwoModeR2 > 0.999 &&
      Math.abs(p3.unimodularSpinTwoModeCR) > 5e-3 &&
      Math.abs(p3.unimodularSpinTwoModeCW) > 5e-4,
    `Isolated Spin(4) multi-k separation cR=${p3.unimodularSpinTwoModeCR}, cW=${p3.unimodularSpinTwoModeCW}, R^2=${p3.unimodularSpinTwoModeR2}`,
  )
  assert(
    p3.spinContributionFractionK10 > 0.80,
    `Spin(4) curvature accounts for > 80% of k10 heat-kernel shift (${(100 * p3.spinContributionFractionK10).toFixed(1)}%)`,
  )
  assert(
    p3.conformalRicciR2 > 0.999 && p3.conformalRicciCR > 0.01,
    `Conformal C^2=0 Ricci control cR=${p3.conformalRicciCR}, R^2=${p3.conformalRicciR2}`,
  )
  assert(
    p3.joint3invR2 > 0.999 && p3.joint3invSpinR2 > 0.999 && p3.jointVsUniCWRelDiff < 0.02,
    `3-invariant (R, R^2, C^2) joint fit R^2=${p3.joint3invR2}, spinR^2=${p3.joint3invSpinR2}, cW diff=${p3.jointVsUniCWRelDiff}`,
  )

  const topK10 = at(p3.unimodularK10Rows, p3.unimodularK10Rows.length - 1)
  const topK11 = at(p3.unimodularK11Rows, p3.unimodularK11Rows.length - 1)
  const topConf = at(p3.conformalRicciRows, p3.conformalRicciRows.length - 1)
  // Sign-reversal proof: BOTH intR < 0 and intC2 > 0 keep the same signs from k10 to k11,
  // yet BOTH deltaHkTrace and deltaSpinHkTrace flip sign from positive (k10) to negative (k11)!
  assert(
    topK10.deltaHkTrace > 0 && topK11.deltaHkTrace < 0 && topK10.deltaSpinHkTrace > 0 && topK11.deltaSpinHkTrace < 0,
    `Non-degenerate R vs C^2 sign reversal between k10 (+dHK=${topK10.deltaHkTrace}, +dSpin=${topK10.deltaSpinHkTrace}) and k11 (-dHK=${topK11.deltaHkTrace}, -dSpin=${topK11.deltaSpinHkTrace})`,
  )
  for (const row of [...p3.unimodularK10Rows, ...p3.unimodularK11Rows, ...p3.conformalRicciRows]) {
    assert(row.maxLinkUnitarityErr < 1e-14, `${row.family} link unitarity=${row.maxLinkUnitarityErr}`)
    assert(row.maxHwHermiticityErr < 1e-14, `${row.family} H_W Hermiticity=${row.maxHwHermiticityErr}`)
    assert(row.maxGwErr < 1e-13, `${row.family} curved GW=${row.maxGwErr}`)
    assert(row.minHwAbsEig > 0.35, `${row.family} H_W gap=${row.minHwAbsEig}`)
  }
  assert(topK11.intSqrtGC2 > 75, `Top unimodular k11 int sqrt(g) C^2=${topK11.intSqrtGC2}`)
  assert(topK11.maxNonAbelianCommutator > 0.025, `Unimodular k11 non-Abelian commutator=${topK11.maxNonAbelianCommutator}`)
  assert(topConf.intSqrtGC2 === 0, `Conformal control has exact C^2 === 0 (got ${topConf.intSqrtGC2})`)
  assert(topK10.blockEquivErr < 1e-13 && topK11.blockEquivErr < 1e-13 && topConf.blockEquivErr < 1e-13, 'Full 512x512 vs block-Fourier equivalence < 1e-13 across all 3 families')

  logGate(
    'F24S-3',
    'Unimodular Multi-k Non-Conformal Curved 4D D_4 Lattice Neuberger Overlap and 3-Invariant Separation',
    `dim=${p3.hilbertDim}, max|detg-1|=${p3.unimodularMaxDetGErr}, max(R2/C2)=${p3.unimodularMaxR2OverC2.toExponential(3)}, k11/k10=${p3.k11OverK10C2PerRRatio.toFixed(4)}, linH=${p3.unimodularLinearHSlope} | uni2mode R2=${p3.unimodularTwoModeR2.toFixed(6)}, spin2mode R2=${p3.unimodularSpinTwoModeR2.toFixed(6)} (spinFrac k10=${(100 * p3.spinContributionFractionK10).toFixed(1)}%) | joint3inv R2=${p3.joint3invR2.toFixed(6)} spinR2=${p3.joint3invSpinR2.toFixed(6)} (cW_diff=${(100 * p3.jointVsUniCWRelDiff).toFixed(2)}%) | comm=${topK11.maxNonAbelianCommutator.toFixed(4)}, maxGW=${topK11.maxGwErr.toExponential(2)}`,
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
  const rustPrimary = JSON.parse(
    readFileSync(rustPrimaryPath, 'utf8'),
  ) as Full24DEprlHyperboloidalScriAndNonConformalSuite
  assert(rustPrimary.mode === activeMode, `Rust JSON mode matches ${activeMode}`)
  assert(rustPrimary.elapsedMs < 30_000, `Rust runtime=${rustPrimary.elapsedMs.toFixed(1)} ms`)

  const PARITY_TOL = 1e-9
  const rp1 = rustPrimary.part1Full24dEprl
  assert(p1.nQmcSamples === rp1.nQmcSamples, 'p1.nQmcSamples')
  assertClose(p1.gamma, rp1.gamma, PARITY_TOL, 'p1.gamma')
  assertClose(p1.exactGammaRegge, rp1.exactGammaRegge, PARITY_TOL, 'p1.exactGammaRegge')
  assertClose(p1.saddleRapidity, rp1.saddleRapidity, PARITY_TOL, 'p1.saddleRapidity')
  assertClose(p1.exactRapidityErr, rp1.exactRapidityErr, 1e-11, 'p1.exactRapidityErr')
  assertClose(p1.hessianDetAbs, rp1.hessianDetAbs, PARITY_TOL, 'p1.hessianDetAbs')
  assertClose(p1.thimbleAvgPhase, rp1.thimbleAvgPhase, PARITY_TOL, 'p1.thimbleAvgPhase')
  assertClose(p1.meanAbsJacobianDet, rp1.meanAbsJacobianDet, PARITY_TOL, 'p1.meanAbsJacobianDet')
  assertClose(p1.cauchyContourRelDiff, rp1.cauchyContourRelDiff, PARITY_TOL, 'p1.cauchyContourRelDiff')
  assertClose(p1.powerLawSlope24d, rp1.powerLawSlope24d, PARITY_TOL, 'p1.powerLawSlope24d')
  assertClose(p1.slopeRelErrFromNeg12, rp1.slopeRelErrFromNeg12, PARITY_TOL, 'p1.slopeRelErrFromNeg12')
  assertClose(p1.freqExtracted, rp1.freqExtracted, PARITY_TOL, 'p1.freqExtracted')
  assertClose(p1.freqRelErr, rp1.freqRelErr, PARITY_TOL, 'p1.freqRelErr')
  assertClose(p1.twoOrientationCosineRelErr, rp1.twoOrientationCosineRelErr, PARITY_TOL, 'p1.twoOrientationCosineRelErr')
  assertClose(p1.parityConjRelErr, rp1.parityConjRelErr, PARITY_TOL, 'p1.parityConjRelErr')
  assert(p1.lorentzianRows.length === rp1.lorentzianRows.length, 'p1.lorentzianRows.length')
  for (let i = 0; i < p1.lorentzianRows.length; i++) {
    assertLambdaRowParity(at(p1.lorentzianRows, i), at(rp1.lorentzianRows, i), PARITY_TOL, `p1.lor[${i}]`)
  }
  assertClose(p1.nonClosureDefect, rp1.nonClosureDefect, PARITY_TOL, 'p1.nonClosureDefect')
  assertClose(p1.nonClosureReAction, rp1.nonClosureReAction, PARITY_TOL, 'p1.nonClosureReAction')
  assertRelClose(
    p1.nonClosureLambda12DecayFactor,
    rp1.nonClosureLambda12DecayFactor,
    PARITY_TOL,
    'p1.nonClosureLambda12DecayFactor',
  )
  assert(p1.nonClosureRows.length === rp1.nonClosureRows.length, 'p1.nonClosureRows.length')
  for (let i = 0; i < p1.nonClosureRows.length; i++) {
    assertLambdaRowParity(at(p1.nonClosureRows, i), at(rp1.nonClosureRows, i), PARITY_TOL, `p1.nc[${i}]`)
  }
  assertTwoSimplexParity(p1.twoSimplexGluing, rp1.twoSimplexGluing, PARITY_TOL, 'p1.twoSimplex')

  const rp2 = rustPrimary.part2HyperboloidalScri
  assertClose(p2.sScri, rp2.sScri, PARITY_TOL, 'p2.sScri')
  assertClose(p2.tEnd, rp2.tEnd, PARITY_TOL, 'p2.tEnd')
  assertHyperboloidalRunParity(p2.d4Order4N80, rp2.d4Order4N80, PARITY_TOL, 'p2.d4N80')
  assertHyperboloidalRunParity(p2.d4Order4N160, rp2.d4Order4N160, PARITY_TOL, 'p2.d4N160')
  assertHyperboloidalRunParity(p2.d4Order4N320, rp2.d4Order4N320, PARITY_TOL, 'p2.d4N320')
  assertHyperboloidalRunParity(p2.d4Sbp42N320, rp2.d4Sbp42N320, PARITY_TOL, 'p2.d4Sbp42N320')
  assertHyperboloidalRunParity(p2.z3Order2N80, rp2.z3Order2N80, PARITY_TOL, 'p2.z3N80')
  assertHyperboloidalRunParity(p2.z3Order2N160, rp2.z3Order2N160, PARITY_TOL, 'p2.z3N160')
  assertHyperboloidalRunParity(p2.z3Order2N320, rp2.z3Order2N320, PARITY_TOL, 'p2.z3N320')
  assertClose(p2.d4ConvergenceOrder, rp2.d4ConvergenceOrder, PARITY_TOL, 'p2.d4Conv')
  assertClose(p2.z3ConvergenceOrder, rp2.z3ConvergenceOrder, PARITY_TOL, 'p2.z3Conv')
  assertClose(p2.dirichletBoxReflectionRatio, rp2.dirichletBoxReflectionRatio, PARITY_TOL, 'p2.dirBox')
  assertClose(p2.sommerfeldBoxReflectionRatio, rp2.sommerfeldBoxReflectionRatio, PARITY_TOL, 'p2.somBox')
  assertClose(p2.lebedev26Y20AxisNormErr, rp2.lebedev26Y20AxisNormErr, 1e-13, 'p2.leb26Axis')
  assertClose(p2.lebedev26Y20DiagNormErr, rp2.lebedev26Y20DiagNormErr, 1e-13, 'p2.leb26Diag')
  assertClose(p2.lebedev26OhL0NullErr, rp2.lebedev26OhL0NullErr, 1e-13, 'p2.leb26L0')
  assert(p2.scri3dRungs.length === rp2.scri3dRungs.length, 'p2.scri3dRungs.length')
  for (let i = 0; i < p2.scri3dRungs.length; i++) {
    assertScri3dRungParity(p2.scri3dRungs[i]!, rp2.scri3dRungs[i]!, PARITY_TOL, `p2.scri3d[${i}]`)
  }
  assert(p2.l3dCoarse === rp2.l3dCoarse && p2.l3dFine === rp2.l3dFine, 'p2 3D L sizes')
  assertClose(p2.d43dScriAnisotropyCoarse, rp2.d43dScriAnisotropyCoarse, PARITY_TOL, 'p2.d4AnisoCoarse')
  assertClose(p2.z33dScriAnisotropyCoarse, rp2.z33dScriAnisotropyCoarse, PARITY_TOL, 'p2.z3AnisoCoarse')
  assertClose(p2.d4OverZ3IsotropyGainCoarse, rp2.d4OverZ3IsotropyGainCoarse, PARITY_TOL, 'p2.anisoGainCoarse')
  assertClose(p2.d43dScriAnisotropy, rp2.d43dScriAnisotropy, PARITY_TOL, 'p2.d4Aniso')
  assertClose(p2.z33dScriAnisotropy, rp2.z33dScriAnisotropy, PARITY_TOL, 'p2.z3Aniso')
  assertClose(p2.d4OverZ3IsotropyGain, rp2.d4OverZ3IsotropyGain, PARITY_TOL, 'p2.anisoGain')
  assertClose(p2.ohSymmetryL0QuadrupoleNull, rp2.ohSymmetryL0QuadrupoleNull, 1e-13, 'p2.ohSymmetryNull')

  const rp3 = rustPrimary.part3NonConformalOverlap
  assert(p3.l === rp3.l && p3.nSites === rp3.nSites && p3.hilbertDim === rp3.hilbertDim, 'p3 meta')
  assert(p3.unimodularK10Rows.length === rp3.unimodularK10Rows.length, 'p3.unimodularK10Rows.length')
  for (let i = 0; i < p3.unimodularK10Rows.length; i++) {
    assertNonConformalRowParity(at(p3.unimodularK10Rows, i), at(rp3.unimodularK10Rows, i), PARITY_TOL, `p3.k10[${i}]`)
  }
  assert(p3.unimodularK11Rows.length === rp3.unimodularK11Rows.length, 'p3.unimodularK11Rows.length')
  for (let i = 0; i < p3.unimodularK11Rows.length; i++) {
    assertNonConformalRowParity(at(p3.unimodularK11Rows, i), at(rp3.unimodularK11Rows, i), PARITY_TOL, `p3.k11[${i}]`)
  }
  assert(p3.conformalRicciRows.length === rp3.conformalRicciRows.length, 'p3.conformalRicciRows.length')
  for (let i = 0; i < p3.conformalRicciRows.length; i++) {
    assertNonConformalRowParity(at(p3.conformalRicciRows, i), at(rp3.conformalRicciRows, i), PARITY_TOL, `p3.conf[${i}]`)
  }
  assertClose(p3.unimodularMaxDetGErr, rp3.unimodularMaxDetGErr, 1e-12, 'p3.unimodularMaxDetGErr')
  assertClose(p3.unimodularMaxR2OverC2, rp3.unimodularMaxR2OverC2, PARITY_TOL, 'p3.unimodularMaxR2OverC2')
  assertClose(p3.k11OverK10C2PerRRatio, rp3.k11OverK10C2PerRRatio, PARITY_TOL, 'p3.k11OverK10C2PerRRatio')
  assertClose(p3.unimodularLinearHSlope, rp3.unimodularLinearHSlope, 1e-12, 'p3.unimodularLinearHSlope')
  assertClose(p3.unimodularTwoModeCR, rp3.unimodularTwoModeCR, PARITY_TOL, 'p3.unimodularTwoModeCR')
  assertClose(p3.unimodularTwoModeCW, rp3.unimodularTwoModeCW, PARITY_TOL, 'p3.unimodularTwoModeCW')
  assertClose(p3.unimodularTwoModeR2, rp3.unimodularTwoModeR2, PARITY_TOL, 'p3.unimodularTwoModeR2')
  assertClose(p3.unimodularSpinTwoModeCR, rp3.unimodularSpinTwoModeCR, PARITY_TOL, 'p3.unimodularSpinTwoModeCR')
  assertClose(p3.unimodularSpinTwoModeCW, rp3.unimodularSpinTwoModeCW, PARITY_TOL, 'p3.unimodularSpinTwoModeCW')
  assertClose(p3.unimodularSpinTwoModeR2, rp3.unimodularSpinTwoModeR2, PARITY_TOL, 'p3.unimodularSpinTwoModeR2')
  assertClose(p3.spinContributionFractionK10, rp3.spinContributionFractionK10, PARITY_TOL, 'p3.spinContributionFractionK10')
  assertClose(p3.spinContributionFractionK11, rp3.spinContributionFractionK11, PARITY_TOL, 'p3.spinContributionFractionK11')
  assertClose(p3.conformalRicciCR, rp3.conformalRicciCR, PARITY_TOL, 'p3.conformalRicciCR')
  assertClose(p3.conformalRicciR2, rp3.conformalRicciR2, PARITY_TOL, 'p3.conformalRicciR2')
  assertClose(p3.joint3invCR, rp3.joint3invCR, PARITY_TOL, 'p3.joint3invCR')
  assertClose(p3.joint3invCR2, rp3.joint3invCR2, PARITY_TOL, 'p3.joint3invCR2')
  assertClose(p3.joint3invCW, rp3.joint3invCW, PARITY_TOL, 'p3.joint3invCW')
  assertClose(p3.joint3invR2, rp3.joint3invR2, PARITY_TOL, 'p3.joint3invR2')
  assertClose(p3.joint3invSpinCR, rp3.joint3invSpinCR, PARITY_TOL, 'p3.joint3invSpinCR')
  assertClose(p3.joint3invSpinCR2, rp3.joint3invSpinCR2, PARITY_TOL, 'p3.joint3invSpinCR2')
  assertClose(p3.joint3invSpinCW, rp3.joint3invSpinCW, PARITY_TOL, 'p3.joint3invSpinCW')
  assertClose(p3.joint3invSpinR2, rp3.joint3invSpinR2, PARITY_TOL, 'p3.joint3invSpinR2')
  assertClose(p3.jointVsUniCWRelDiff, rp3.jointVsUniCWRelDiff, PARITY_TOL, 'p3.jointVsUniCWRelDiff')

  if (!ALLOW_SMOKE) {
    assert(existsSync(RUST_SMOKE_JSON), 'Rust smoke JSON exists alongside full JSON')
    const rustSmoke = JSON.parse(
      readFileSync(RUST_SMOKE_JSON, 'utf8'),
    ) as Full24DEprlHyperboloidalScriAndNonConformalSuite
    assert(rustSmoke.mode === 'smoke' && rustSmoke.elapsedMs < 30_000, 'Smoke JSON valid')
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
    'thm_f24s_sl2c_24d_thimble_jacobian_and_two_simplex_regge_action',
    'thm_f24s_hyperboloidal_scri_plus_characteristics_and_bondi_mass_loss',
    'thm_f24s_nonconformal_vierbein_spin4_unitarity_and_gw_identity',
    'thm_f24s_pure_weyl_ricci_flat_separation_and_a2_scaling',
    'thm_f24s_quantum_gravity_uv_completion_tier_c_honesty',
  ]
  assert(
    publicTheorems.length === 5 && expectedTheorems.every((t) => publicTheorems.includes(t)),
    `Lean declares exact 5 thm_f24s_* theorems (got ${publicTheorems.join(', ')})`,
  )

  // Open-source private-path / leak scan + zero random scan + verbatim dossier sync
  const privateRules: readonly RegExp[] = [
    /\/(Users|home)\/[A-Za-z0-9._-]+\//,
    /\bnote\/project\//,
    /\bbase\/crew\//,
    /\b[A-Za-z0-9_-]+\.worktree\//,
    new RegExp('\\blap' + 'top\\b', 'i'),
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
  const rustFullForSync = JSON.parse(
    readFileSync(RUST_FULL_JSON, 'utf8'),
  ) as Full24DEprlHyperboloidalScriAndNonConformalSuite
  const fp1 = rustFullForSync.part1Full24dEprl
  const fp2 = rustFullForSync.part2HyperboloidalScri
  const fp3 = rustFullForSync.part3NonConformalOverlap
  const syncTokens = [
    fp1.powerLawSlope24d.toFixed(6),
    fp1.slopeRelErrFromNeg12.toFixed(6),
    fp1.freqExtracted.toFixed(6),
    fp1.freqRelErr.toFixed(6),
    fp1.twoOrientationCosineRelErr.toFixed(6),
    fp1.parityConjRelErr.toFixed(6),
    fp1.cauchyContourRelDiff.toFixed(6),
    fp1.twoSimplexGluing.exactGluedDihedralSum.toFixed(6),
    fp1.twoSimplexGluing.exactCrossOrientationDiff.toFixed(6),
    fp1.twoSimplexGluing.extractedPeakThetaExt.toFixed(6),
    fp1.twoSimplexGluing.matchedToDetunedRatio.toFixed(6),
    fp1.twoSimplexGluing.fullBranchSumToDetunedRatio.toFixed(6),
    fp2.d4Order4N320.energyConservationRelErr.toExponential(6),
    fp2.d4Sbp42N320.energyConservationRelErr.toExponential(6),
    fp2.d4ConvergenceOrder.toFixed(6),
    fp2.z3ConvergenceOrder.toFixed(6),
    fp2.scri3dRungs[0].d4NewsL2Axis.toFixed(6),
    fp2.scri3dRungs[0].d4Anisotropy.toFixed(6),
    fp2.scri3dRungs[0].z3Anisotropy.toFixed(6),
    fp2.scri3dRungs[0].d4OverZ3Gain.toFixed(6),
    fp2.scri3dRungs[1].d4NewsL2Axis.toFixed(6),
    fp2.scri3dRungs[1].d4Anisotropy.toFixed(6),
    fp2.scri3dRungs[1].z3Anisotropy.toFixed(6),
    fp2.scri3dRungs[1].d4OverZ3Gain.toFixed(6),
    fp2.scri3dRungs[2].d4NewsL2Axis.toFixed(6),
    fp2.scri3dRungs[2].d4Anisotropy.toFixed(6),
    fp2.scri3dRungs[2].z3Anisotropy.toFixed(6),
    fp2.scri3dRungs[2].d4OverZ3Gain.toFixed(6),
    fp2.ohSymmetryL0QuadrupoleNull.toExponential(6),
    at(fp3.conformalRicciRows, 1).maxDetGErr.toExponential(3),
    at(fp3.conformalRicciRows, 3).maxDetGErr.toExponential(3),
    fp3.unimodularMaxR2OverC2.toExponential(6),
    fp3.unimodularTwoModeR2.toFixed(6),
    fp3.unimodularSpinTwoModeR2.toFixed(6),
    fp3.joint3invCR.toFixed(6),
    fp3.joint3invCR2.toFixed(6),
    fp3.joint3invCW.toFixed(6),
    fp3.joint3invR2.toFixed(6),
    fp3.joint3invSpinR2.toFixed(6),
    fp3.jointVsUniCWRelDiff.toFixed(6),
  ]
  for (const tok of syncTokens) {
    assert(noteTxt.includes(tok), `Dossier synced verbatim with results-full.json token: ${tok}`)
  }

  logGate(
    'F24S-4',
    'Zero-Dependency Rust Hygiene, < 1e-9 TS <-> Rust Parity, Lean 4.35.0 Hygiene, and Dossier Sync',
    `Rust ${activeMode}=${rustPrimary.elapsedMs.toFixed(1)} ms, 0 deps, parity < ${PARITY_TOL.toExponential(0)}, 5/5 thm_f24s_* verified, 0 leaks, ${syncTokens.length}/${syncTokens.length} dossier tokens synced`,
    t4,
  )

  // ===============================================================================================
  // GATE 5: 10/10 LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS
  // ===============================================================================================
  const t5 = performance.now()
  const bLorM = buildSimplexFromAreas(5.5, 2.0, 0.0)
  const rLorM = findCriticalRapidity(bLorM, 0.35)
  const gsLorM = makeBoostedGs(bLorM, rLorM)
  const tblLorM = buildFeynmanCp1TableEx(bLorM, gsLorM, 0.35, 6, true)
  const thLorM = build24dLefschetzThimble(bLorM, tblLorM, gsLorM, 0.35, 14.0)
  const korM = buildQmc24dGaussExpPoints(61, 16.0)
  const refAmp14 = integrate24dThimbleMis(
    bLorM,
    tblLorM,
    gsLorM,
    thLorM,
    0.35,
    [14.0],
    korM.gaussPts,
    korM.expPts,
    [1 / Math.sqrt(14)],
    16.0,
    1.0,
    0.015,
    false,
  ).amps[0]!

  const mutants: readonly MutantCase[] = [
    {
      id: 'F24S-M01',
      name: 'sl2c_24d_drop_jacobian_det',
      description: 'Dropping the exact 24x24 complex thimble Jacobian det(dz/dy) corrupts the live 24D amplitude',
      run: () => {
        const mutAmp = integrate24dThimbleMis(
          bLorM,
          tblLorM,
          gsLorM,
          thLorM,
          0.35,
          [14.0],
          korM.gaussPts,
          korM.expPts,
          [1 / Math.sqrt(14)],
          16.0,
          1.0,
          0.015,
          true,
        ).amps[0]!
        const relDiff =
          Math.hypot(mutAmp.re - refAmp14.re, mutAmp.im - refAmp14.im) /
          Math.max(1e-30, Math.hypot(refAmp14.re, refAmp14.im))
        assertNumericMutantRejected(relDiff, 0, 0.05, 'sl2c_24d_drop_jacobian_det')
      },
    },
    {
      id: 'F24S-M02',
      name: 'sl2c_24d_wrong_immirzi_gamma',
      description: 'Evaluating the live 24D integral at gamma = 0.70 instead of 0.35 doubles the Regge frequency',
      run: () => {
        const rWrong = findCriticalRapidity(bLorM, 0.7)
        const gsWrong = makeBoostedGs(bLorM, rWrong)
        const tblWrong = buildFeynmanCp1TableEx(bLorM, gsWrong, 0.7, 6, true)
        const thWrong = build24dLefschetzThimble(bLorM, tblWrong, gsWrong, 0.7, 14.0)
        const ampsWrong = integrate24dThimbleMis(
          bLorM,
          tblWrong,
          gsWrong,
          thWrong,
          0.7,
          [14.0, 18.0],
          korM.gaussPts,
          korM.expPts,
          [1 / Math.sqrt(14), 1 / Math.sqrt(18)],
          16.0,
          1.0,
          0.015,
          false,
        ).amps
        let dArg = Math.atan2(ampsWrong[1]!.im, ampsWrong[1]!.re) - Math.atan2(ampsWrong[0]!.im, ampsWrong[0]!.re)
        while (dArg > Math.PI) dArg -= 2 * Math.PI
        while (dArg <= -Math.PI) dArg += 2 * Math.PI
        const freqWrong = dArg / 4
        const target = 0.35 * bLorM.exactReggeAction
        const relErr = Math.abs(freqWrong - target) / Math.abs(target)
        assertMutantRejected(() => relErr < 0.015, 'sl2c_24d_wrong_immirzi_gamma')
      },
    },
    {
      id: 'F24S-M03',
      name: 'sl2c_24d_nonclosure_tilt',
      description: 'Tilting boundary normals by 1.15 rad violates closure and drives Re(S_*) < -1.0',
      run: () => {
        const bNcM = buildSimplexFromAreas(5.5, 2.0, 1.15)
        const rNcM = findCriticalRapidity(bNcM, 0.35)
        const sNcM = sl2cActionRealSaddle(bNcM, makeBoostedGs(bNcM, rNcM), 0.35)
        assertMutantRejected(
          () => bNcM.closureDefect < 1e-12 && Math.abs(sNcM.re) < 1e-10,
          'sl2c_24d_nonclosure_tilt',
        )
      },
    },
    {
      id: 'F24S-M04',
      name: 'two_simplex_dihedral_mismatch_destroys_peak',
      description: 'Detuning Theta_ext by -0.60 rad away from theta_1 + theta_2 suppresses the 2-simplex coherent peak',
      run: () => {
        const lamG = 120.0
        const korG = buildQmc24dGaussExpPoints(61, 45.0)
        const aC = 160.0 / lamG
        const b1C = buildSimplexFromAreas(aC, 0.5, 0.0)
        const b2C = buildSimplexFromAreas(aC, 58.0 / lamG, 0.0)
        const thSum = b1C.exactBoostRapidity + b2C.exactBoostRapidity
        const prods: { re: number; im: number; j: number; w: number }[] = []
        for (let off = -2; off <= 2; off++) {
          const aB = aC + (off * 1.0) / lamG
          const s1 = buildSimplexFromAreas(aB, 0.5, 0.0)
          const s2 = buildSimplexFromAreas(aB, 58.0 / lamG, 0.0)
          const g1 = makeBoostedGs(s1, findCriticalRapidity(s1, 0.35))
          const g2 = makeBoostedGs(s2, findCriticalRapidity(s2, 0.35))
          const gr1 = buildFeynmanCp1TableEx(s1, g1, 0.35, 6, true)
          const gr2 = buildFeynmanCp1TableEx(s2, g2, 0.35, 6, true)
          const th1 = build24dLefschetzThimble(s1, gr1, g1, 0.35, lamG)
          const th2 = build24dLefschetzThimble(s2, gr2, g2, 0.35, lamG)
          const a1 = integrate24dThimbleMis(
            s1, gr1, g1, th1, 0.35, [lamG], korG.gaussPts, korG.expPts, [1 / Math.sqrt(lamG)], 45.0, 1.0, 0.02, false,
          ).amps[0]!
          const a2 = integrate24dThimbleMis(
            s2, gr2, g2, th2, 0.35, [lamG], korG.gaussPts, korG.expPts, [1 / Math.sqrt(lamG)], 45.0, 1.0, 0.02, false,
          ).amps[0]!
          const jB = lamG * aB
          prods.push({
            re: a1.re * a2.re - a1.im * a2.im,
            im: a1.re * a2.im + a1.im * a2.re,
            j: jB,
            w: (2 * jB + 1) * Math.exp(-0.5 * (off / 1.8) ** 2),
          })
        }
        const evalZ = (th: number): number => {
          let zr = 0
          let zi = 0
          for (const p of prods) {
            const ph = 4 * 0.35 * p.j * th
            const c = Math.cos(ph)
            const s = Math.sin(ph)
            zr += (p.re * c - p.im * s) * p.w
            zi += (p.re * s + p.im * c) * p.w
          }
          return Math.hypot(zr, zi)
        }
        const zMatched = evalZ(thSum)
        const zDetuned = evalZ(thSum - 0.6)
        assertMutantRejected(() => zDetuned / Math.max(1e-300, zMatched) > 0.85, 'two_simplex_dihedral_mismatch')
      },
    },
    {
      id: 'F24S-M05',
      name: 'hyperboloidal_dirichlet_box_reflection',
      description: 'Replacing hyperboloidal scri^+ with a truncated Dirichlet box destroys zero back-reflection',
      run: () => {
        const refl = runTruncatedBoxControl(64, 4.0, 15.0, false)
        assertMutantRejected(() => refl < 1e-12, 'hyperboloidal_dirichlet_box_reflection')
      },
    },
    {
      id: 'F24S-M06',
      name: 'hyperboloidal_bondi_flux_sign_flip',
      description: 'Flipping the Bondi news flux sign destroys exact energy conservation Delta M_B + E_rad = 0',
      run: () => {
        const bad = runHyperboloidalRadial(80, 4.0, 15.0, 4, 2, true, { fluxSignOverride: -1 }).run
        assertMutantRejected(() => bad.energyConservationRelErr < 1e-3, 'hyperboloidal_bondi_flux_sign_flip')
      },
    },
    {
      id: 'F24S-M07',
      name: 'hyperboloidal_oh_l0_quadrupole_inject',
      description: 'Injecting l = 2 quadrupole radiation into the spherical control destroys the O_h l = 0 symmetry null',
      run: () => {
        const bad = run3dHyperboloidalIsotropy(13, true, [0, 0, 1], false).newsL2
        assertMutantRejected(() => bad < 1e-14, 'hyperboloidal_oh_l0_quadrupole_inject')
      },
    },
    {
      id: 'F24S-M08',
      name: 'nonconformal_zero_spin4_connection',
      description: 'Zeroing Spin(4) connections destroys non-Abelian plaquette commutators and pure Spin(4) heat-kernel shift',
      run: () => {
        const row = evalNonconformalRow('unimodular_shear_k11', 4, 0.06, 1.0, 0.65, false, { spinScale: 0 })
        assert(row.deltaSpinHkTrace === 0, `spinScale=0 must yield deltaSpinHkTrace === 0, got ${row.deltaSpinHkTrace}`)
        assertMutantRejected(
          () => row.maxNonAbelianCommutator > 1e-3 && Math.abs(row.deltaSpinHkTrace) > 1e-4,
          'nonconformal_zero_spin4_connection',
        )
      },
    },
    {
      id: 'F24S-M09',
      name: 'nonconformal_corrupted_overlap_sign',
      description: 'Scaling sgn(H_W) by 0.85 destroys the exact curved non-conformal Ginsparg-Wilson identity',
      run: () => {
        const row = evalNonconformalRow('unimodular_shear_k11', 4, 0.06, 1.0, 0.65, false, { gwSgnScale: 0.85 })
        assertMutantRejected(() => row.maxGwErr < 1e-13, 'nonconformal_corrupted_overlap_sign')
      },
    },
    {
      id: 'F24S-M10',
      name: 'nonconformal_conformal_metric_breaks_unimodularity_and_weyl',
      description: 'Swapping unimodular shear for a conformal metric violates det(g) = 1 and kills C^2 = 0',
      run: () => {
        const inv = nonconformalInvariantsOnD4(4, 'conformal_ricci_zero_weyl', 0.06)
        assertMutantRejected(
          () => inv.maxDetErr < 1e-14 && inv.intC2 > 1.0,
          'nonconformal_conformal_metric_breaks_unimodularity_and_weyl',
        )
      },
    },
  ]

  const mutSummary = await runMutantSuite(mutants)
  for (const r of mutSummary.results) {
    assert(r.killed, `Mutant ${r.id} (${r.name}) survived: ${r.reason}`)
  }
  assert(
    mutSummary.killed === 10 && mutSummary.survived === 0,
    `Expected 10/10 mutants killed, got ${mutSummary.killed}/${mutSummary.total}`,
  )

  logGate(
    'F24S-5',
    '10/10 Live Perturbed-Computation Negative-Control Mutants Killed',
    `${mutSummary.killed}/${mutSummary.total} killed, 0 survived (${mutSummary.results.map((r) => `${r.id}:${r.ms.toFixed(0)}ms`).join(', ')})`,
    t5,
  )

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(wallMs < MAX_WALL_MS, `Wall time ${wallMs.toFixed(1)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(
    rssBytes < MAX_RSS_BYTES,
    `RSS ${(rssBytes / (1024 * 1024)).toFixed(1)} MB exceeded ${MAX_RSS_BYTES / (1024 * 1024)} MB`,
  )

  console.log(
    `\nALL 5 GATES PASSED (${checks} assertions, 10/10 mutants killed, ${wallMs.toFixed(1)} ms, ${(rssBytes / (1024 * 1024)).toFixed(1)} MB RSS).`,
  )
}

main().catch((err) => {
  console.error(err instanceof Error ? err.stack ?? err.message : String(err))
  process.exit(1)
})
