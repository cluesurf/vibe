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
//   F24S-1: Full 24D non-factorized SL(2, C)^4 EPRL integration (5-stratum Veach MIS Korobov QMC,
//           holomorphic Lefschetz-thimble contour with exact 24x24 complex Jacobian det(dz/dy),
//           Cauchy invariance, lambda^{-12} slope, Regge oscillation, two-orientation cosine,
//           non-closure decay > 100x) + 2-simplex gluing (Schlafli identity, stationary-phase peak,
//           flat vs curved bulk deficit interference).
//   F24S-2: Asymptotic scri^+ Zenginoğlu hyperboloidal compactification (Omega(S) = 0, c_in(S) = 0,
//           c_out(S) = 4, zero artificial outer BC, zero back-reflection vs Dirichlet/Sommerfeld
//           box controls, monotonic Bondi-Sachs mass loss, Delta M_B + E_rad = 0 < 1e-6, 4th-order
//           D_4 convergence & 3D scri^+ isotropy vs Z^3, exact l = 0 Birkhoff null).
//   F24S-3: Arbitrary non-conformal curved 4D D_4 lattice Neuberger overlap (L = 4, 128 sites,
//           dim = 512) with pure-Weyl zero-Ricci family (|int R| < 1e-13, |lin_h| < 1e-6,
//           a_2(C^2) R^2 > 0.999, pure Spin(4) R^2 > 0.999, nonzero non-Abelian commutator) and
//           mixed Ricci + Weyl separation, exact Spin(4) unitarity, Hermiticity, block equiv, GW.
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
  buildKorobov24dGaussExpPoints,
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
  solveZeroRicciSigma,
  type Full24DEprlHyperboloidalScriAndNonConformalSuite,
  type Full24DLambdaRow,
  type HyperboloidalRadialRun,
  type NonConformalRow,
  type RunMode,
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

function assertLambdaRowParity(
  ts: Full24DLambdaRow,
  rs: Full24DLambdaRow,
  tol: number,
  tag: string,
): void {
  assertClose(ts.lambda, rs.lambda, tol, `${tag}.lambda`)
  assertRelClose(ts.ampPlusRe, rs.ampPlusRe, tol, `${tag}.ampPlusRe`)
  assertRelClose(ts.ampPlusIm, rs.ampPlusIm, tol, `${tag}.ampPlusIm`)
  assertRelClose(ts.ampPlusAbs, rs.ampPlusAbs, tol, `${tag}.ampPlusAbs`)
  assertClose(ts.ampPlusArg, rs.ampPlusArg, tol, `${tag}.ampPlusArg`)
  assertRelClose(ts.ampMinusAbs, rs.ampMinusAbs, tol, `${tag}.ampMinusAbs`)
  assertRelClose(ts.ampFullRe, rs.ampFullRe, tol, `${tag}.ampFullRe`)
  assertRelClose(ts.ampFullAbs, rs.ampFullAbs, tol, `${tag}.ampFullAbs`)
  assertRelClose(ts.lambda12ScaledPlusAbs, rs.lambda12ScaledPlusAbs, tol, `${tag}.lambda12ScaledPlusAbs`)
  assertRelClose(ts.lambda12ScaledFullRe, rs.lambda12ScaledFullRe, tol, `${tag}.lambda12ScaledFullRe`)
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
  assertClose(ts.schlafliIdentityErr, rs.schlafliIdentityErr, 1e-11, `${tag}.schlafliIdentityErr`)
  assertClose(ts.extractedPeakThetaExt, rs.extractedPeakThetaExt, tol, `${tag}.extractedPeakThetaExt`)
  assertClose(ts.peakThetaRelErr, rs.peakThetaRelErr, tol, `${tag}.peakThetaRelErr`)
  assertRelClose(ts.ampFlatDeficitZero, rs.ampFlatDeficitZero, tol, `${tag}.ampFlatDeficitZero`)
  assertRelClose(ts.ampCurvedDeficit035, rs.ampCurvedDeficit035, tol, `${tag}.ampCurvedDeficit035`)
  assertRelClose(ts.ampCurvedDeficit060, rs.ampCurvedDeficit060, tol, `${tag}.ampCurvedDeficit060`)
  assertRelClose(
    ts.flatToCurvedSuppressionRatio,
    rs.flatToCurvedSuppressionRatio,
    tol,
    `${tag}.flatToCurvedSuppressionRatio`,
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

function assertNonConformalRowParity(
  ts: NonConformalRow,
  rs: NonConformalRow,
  tol: number,
  tag: string,
): void {
  assert(ts.family === rs.family, `${tag}.family`)
  assertClose(ts.epsSigma, rs.epsSigma, tol, `${tag}.epsSigma`)
  assertClose(ts.epsPhi, rs.epsPhi, tol, `${tag}.epsPhi`)
  assertClose(ts.intSqrtGR, rs.intSqrtGR, tol, `${tag}.intSqrtGR`)
  assertClose(ts.intSqrtGC2, rs.intSqrtGC2, tol, `${tag}.intSqrtGC2`)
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
  // GATE 1: FULL 24D NON-FACTORIZED SL(2, C)^4 EPRL INTEGRAL + 2-SIMPLEX GLUING
  // ===============================================================================================
  const t1 = performance.now()
  const p1 = suite.part1Full24dEprl
  assert(p1.nQmcSamples === (ALLOW_SMOKE ? 2570 : 5090), `24D QMC sample count=${p1.nQmcSamples}`)
  assert(p1.exactRapidityErr < 1e-8, `Saddle rapidity err=${p1.exactRapidityErr}`)
  assert(p1.hessianDetAbs > 1.0, `Non-degenerate 24D Hessian |det H|=${p1.hessianDetAbs}`)
  assert(p1.thimbleAvgPhase > 0.40, `Thimble average phase=${p1.thimbleAvgPhase}`)
  assert(p1.meanAbsJacobianDet > 0.1 && p1.meanAbsJacobianDet < 10, `Mean |det(dz/dy)|=${p1.meanAbsJacobianDet}`)
  assert(
    p1.cauchyContourRelDiff < (ALLOW_SMOKE ? 0.07 : 0.02),
    `Cauchy contour invariance rel diff=${p1.cauchyContourRelDiff}`,
  )
  assert(
    p1.slopeRelErrFromNeg12 < (ALLOW_SMOKE ? 0.06 : 0.03),
    `Live 24D lambda^{-12} slope=${p1.powerLawSlope24d} (relErr=${p1.slopeRelErrFromNeg12})`,
  )
  assert(
    p1.freqRelErr < 0.015,
    `Live 24D Regge frequency=${p1.freqExtracted} vs ${p1.exactGammaRegge} (relErr=${p1.freqRelErr})`,
  )
  assert(
    p1.twoOrientationCosineRelErr < (ALLOW_SMOKE ? 0.65 : 0.05),
    `Two-orientation cosine fit err=${p1.twoOrientationCosineRelErr}`,
  )
  assert(p1.lorentzianRows.length === 4, '4 Lorentzian lambda rows (4, 8, 12, 16)')
  for (let i = 1; i < p1.lorentzianRows.length; i++) {
    const prev = at(p1.lorentzianRows, i - 1)
    const cur = at(p1.lorentzianRows, i)
    assert(cur.ampPlusAbs < prev.ampPlusAbs, `Lorentzian |A_+| decays monotonically at lambda=${cur.lambda}`)
  }

  assert(p1.nonClosureDefect > 1.0, `Non-closure defect=${p1.nonClosureDefect}`)
  assert(p1.nonClosureReAction < -1.0, `Non-closure Re(S_*)=${p1.nonClosureReAction}`)
  assert(
    p1.nonClosureLambda12DecayFactor > 100,
    `Non-closure lambda^12 decay factor=${p1.nonClosureLambda12DecayFactor} must exceed 100x`,
  )

  const g2 = p1.twoSimplexGluing
  assert(g2.schlafliIdentityErr < 1e-8, `Schlafli identity err=${g2.schlafliIdentityErr}`)
  assert(
    g2.peakThetaRelErr < 0.01,
    `2-Simplex glued Regge peak=${g2.extractedPeakThetaExt} vs ${g2.exactGluedDihedralSum} (relErr=${g2.peakThetaRelErr})`,
  )
  assert(
    g2.ampFlatDeficitZero > g2.ampCurvedDeficit035 && g2.ampCurvedDeficit035 > g2.ampCurvedDeficit060,
    '2-Simplex glued amplitude decreases monotonically with non-zero bulk deficit curvature',
  )
  assert(
    g2.flatToCurvedSuppressionRatio > 2.0,
    `2-Simplex flat-to-curved suppression ratio=${g2.flatToCurvedSuppressionRatio}`,
  )

  logGate(
    'F24S-1',
    'Full 24D Non-Factorized SL(2, C)^4 EPRL Integration and 2-Simplex Gluing',
    `N=${p1.nQmcSamples}, slope=${p1.powerLawSlope24d.toFixed(4)} (${(100 * p1.slopeRelErrFromNeg12).toFixed(2)}%), freq=${p1.freqExtracted.toFixed(5)} (${(100 * p1.freqRelErr).toFixed(2)}%), cosErr=${(100 * p1.twoOrientationCosineRelErr).toFixed(2)}%, cauchy=${(100 * p1.cauchyContourRelDiff).toFixed(2)}%, NC_decay=${p1.nonClosureLambda12DecayFactor.toExponential(2)}x | 2-simplex peak=${g2.extractedPeakThetaExt.toFixed(5)} vs ${g2.exactGluedDihedralSum.toFixed(5)} (${(100 * g2.peakThetaRelErr).toFixed(3)}%), flat/curved=${g2.flatToCurvedSuppressionRatio.toFixed(3)}x`,
    t1,
  )

  // ===============================================================================================
  // GATE 2: ASYMPTOTIC SCRI^+ ZENGINOGLU HYPERBOLOIDAL COMPACTIFICATION & BONDI-SACHS MASS LOSS
  // ===============================================================================================
  const t2 = performance.now()
  const p2 = suite.part2HyperboloidalScri
  for (const run of [
    p2.d4Order4N64,
    p2.d4Order4N128,
    p2.d4Order4N256,
    p2.z3Order2N64,
    p2.z3Order2N128,
    p2.z3Order2N256,
  ]) {
    assert(run.omegaAtScri === 0, `Omega(S) === 0 (got ${run.omegaAtScri})`)
    assert(Math.abs(run.cInAtScri) < 1e-15, `c_in(S) === 0 (got ${run.cInAtScri})`)
    assert(run.cOutAtScri > 0 && Math.abs(run.cOutAtScri - 4) < 1e-14, `c_out(S) = 4 (got ${run.cOutAtScri})`)
    assert(run.mBondiFinal < run.mBondiInitial, 'Bondi mass decreases strictly')
    assert(run.deltaMBondi < 0 && run.eRadScri > 0, 'Negative Delta M_B and positive E_rad')
  }

  const d4Fine = p2.d4Order4N256
  assert(d4Fine.strictlyMonotoneDecay, 'D_4 finest grid has strictly monotone Bondi mass decay')
  assert(
    d4Fine.energyConservationRelErr < 1e-6,
    `Bondi energy conservation Delta M_B + E_rad = 0 relErr=${d4Fine.energyConservationRelErr}`,
  )
  assert(d4Fine.maxFluxLawRelErr < 1e-4, `Bondi flux law relErr=${d4Fine.maxFluxLawRelErr}`)
  assert(
    d4Fine.backReflectionEnergyRatio < 1e-12,
    `Hyperboloidal scri^+ back-reflection=${d4Fine.backReflectionEnergyRatio}`,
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
  assert(
    p2.d43dScriAnisotropy < p2.z33dScriAnisotropy && p2.d4OverZ3IsotropyGain > 1.5,
    `3D scri^+ isotropy D_4=${p2.d43dScriAnisotropy} beats Z^3=${p2.z33dScriAnisotropy} (${p2.d4OverZ3IsotropyGain.toFixed(2)}x)`,
  )
  assert(
    p2.birkhoffL0QuadrupoleNull < 1e-14,
    `Spherical l=0 Birkhoff null=${p2.birkhoffL0QuadrupoleNull}`,
  )

  logGate(
    'F24S-2',
    'Asymptotic Scri^+ Zenginoğlu Hyperboloidal Compactification and Bondi-Sachs Mass Loss',
    `Omega(S)=0, c_in(S)=0, c_out(S)=4, E_cons=${d4Fine.energyConservationRelErr.toExponential(2)}, refl=${d4Fine.backReflectionEnergyRatio.toExponential(1)} vs Dir=${p2.dirichletBoxReflectionRatio.toFixed(3)}/Som=${p2.sommerfeldBoxReflectionRatio.toExponential(2)} | ord D4=${p2.d4ConvergenceOrder.toFixed(3)} vs Z3=${p2.z3ConvergenceOrder.toFixed(3)} | 3D aniso gain=${p2.d4OverZ3IsotropyGain.toFixed(2)}x | l=0=${p2.birkhoffL0QuadrupoleNull.toExponential(2)}`,
    t2,
  )

  // ===============================================================================================
  // GATE 3: ARBITRARY NON-CONFORMAL CURVED 4D D_4 LATTICE NEUBERGER OVERLAP (C^2 > 0)
  // ===============================================================================================
  const t3 = performance.now()
  const p3 = suite.part3NonConformalOverlap
  assert(p3.l === 4 && p3.nSites === 128 && p3.hilbertDim === 512, '4D D_4 torus L=4, 128 sites, dim=512')
  assert(p3.pureWeylMaxAbsIntR < 1e-13, `Pure-Weyl max |int sqrt(g) R|=${p3.pureWeylMaxAbsIntR}`)
  assert(Math.abs(p3.pureWeylLinearHSlope) < 1e-6, `Pure-Weyl linear O(h) slope=${p3.pureWeylLinearHSlope}`)
  assert(
    p3.pureWeylA2C2Slope > 1e-3 && p3.pureWeylA2C2R2 > 0.999,
    `Pure-Weyl a_2(C^2) slope=${p3.pureWeylA2C2Slope}, R^2=${p3.pureWeylA2C2R2}`,
  )
  assert(
    p3.pureWeylSpinA2C2Slope > 5e-4 && p3.pureWeylSpinA2C2R2 > 0.999,
    `Pure-Weyl Spin(4) a_2(C^2) slope=${p3.pureWeylSpinA2C2Slope}, R^2=${p3.pureWeylSpinA2C2R2}`,
  )
  assert(
    p3.mixedJointCR > 0.01 && p3.mixedJointCW > 1e-3 && p3.mixedJointR2 > 0.999,
    `Mixed joint regression cR=${p3.mixedJointCR}, cW=${p3.mixedJointCW}, R^2=${p3.mixedJointR2}`,
  )
  assert(
    p3.mixedVsPureWeylCWRelDiff < 0.03,
    `Mixed vs pure-Weyl cW rel diff=${p3.mixedVsPureWeylCWRelDiff}`,
  )

  for (const row of [...p3.pureWeylRows, ...p3.mixedRicciWeylRows]) {
    assert(row.maxLinkUnitarityErr < 1e-14, `${row.family} link unitarity=${row.maxLinkUnitarityErr}`)
    assert(row.maxHwHermiticityErr < 1e-14, `${row.family} H_W Hermiticity=${row.maxHwHermiticityErr}`)
    assert(row.maxGwErr < 1e-13, `${row.family} curved GW=${row.maxGwErr}`)
    assert(row.minHwAbsEig > 0.35, `${row.family} H_W gap=${row.minHwAbsEig}`)
  }
  const topPw = at(p3.pureWeylRows, p3.pureWeylRows.length - 1)
  const topMix = at(p3.mixedRicciWeylRows, p3.mixedRicciWeylRows.length - 1)
  assert(topPw.intSqrtGC2 > 45, `Top pure-Weyl int sqrt(g) C^2=${topPw.intSqrtGC2}`)
  assert(topPw.maxNonAbelianCommutator > 0.03, `Pure-Weyl non-Abelian commutator=${topPw.maxNonAbelianCommutator}`)
  assert(topPw.blockEquivErr < 1e-13, `Pure-Weyl full-vs-block equiv=${topPw.blockEquivErr}`)
  assert(topMix.blockEquivErr < 1e-13, `Mixed full-vs-block equiv=${topMix.blockEquivErr}`)

  logGate(
    'F24S-3',
    'Arbitrary Non-Conformal Curved 4D D_4 Lattice Neuberger Overlap and a_2(C^2) Separation',
    `dim=${p3.hilbertDim}, max|intR|=${p3.pureWeylMaxAbsIntR.toExponential(2)}, linH=${p3.pureWeylLinearHSlope.toExponential(2)}, a2(C^2) slope=${p3.pureWeylA2C2Slope.toExponential(4)} R2=${p3.pureWeylA2C2R2.toFixed(6)}, spinR2=${p3.pureWeylSpinA2C2R2.toFixed(6)} | joint cR=${p3.mixedJointCR.toFixed(5)} cW=${p3.mixedJointCW.toFixed(5)} R2=${p3.mixedJointR2.toFixed(6)} (diff=${(100 * p3.mixedVsPureWeylCWRelDiff).toFixed(2)}%) | comm=${topPw.maxNonAbelianCommutator.toFixed(4)}, maxGW=${topPw.maxGwErr.toExponential(2)}`,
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
  assertHyperboloidalRunParity(p2.d4Order4N64, rp2.d4Order4N64, PARITY_TOL, 'p2.d4N64')
  assertHyperboloidalRunParity(p2.d4Order4N128, rp2.d4Order4N128, PARITY_TOL, 'p2.d4N128')
  assertHyperboloidalRunParity(p2.d4Order4N256, rp2.d4Order4N256, PARITY_TOL, 'p2.d4N256')
  assertHyperboloidalRunParity(p2.z3Order2N64, rp2.z3Order2N64, PARITY_TOL, 'p2.z3N64')
  assertHyperboloidalRunParity(p2.z3Order2N128, rp2.z3Order2N128, PARITY_TOL, 'p2.z3N128')
  assertHyperboloidalRunParity(p2.z3Order2N256, rp2.z3Order2N256, PARITY_TOL, 'p2.z3N256')
  assertClose(p2.d4ConvergenceOrder, rp2.d4ConvergenceOrder, PARITY_TOL, 'p2.d4Conv')
  assertClose(p2.z3ConvergenceOrder, rp2.z3ConvergenceOrder, PARITY_TOL, 'p2.z3Conv')
  assertClose(p2.dirichletBoxReflectionRatio, rp2.dirichletBoxReflectionRatio, PARITY_TOL, 'p2.dirBox')
  assertClose(p2.sommerfeldBoxReflectionRatio, rp2.sommerfeldBoxReflectionRatio, PARITY_TOL, 'p2.somBox')
  assertClose(p2.d43dScriAnisotropy, rp2.d43dScriAnisotropy, PARITY_TOL, 'p2.d4Aniso')
  assertClose(p2.z33dScriAnisotropy, rp2.z33dScriAnisotropy, PARITY_TOL, 'p2.z3Aniso')
  assertClose(p2.d4OverZ3IsotropyGain, rp2.d4OverZ3IsotropyGain, PARITY_TOL, 'p2.anisoGain')
  assertClose(p2.birkhoffL0QuadrupoleNull, rp2.birkhoffL0QuadrupoleNull, 1e-13, 'p2.birkhoff')

  const rp3 = rustPrimary.part3NonConformalOverlap
  assert(p3.l === rp3.l && p3.nSites === rp3.nSites && p3.hilbertDim === rp3.hilbertDim, 'p3 meta')
  assert(p3.pureWeylRows.length === rp3.pureWeylRows.length, 'p3.pureWeylRows.length')
  for (let i = 0; i < p3.pureWeylRows.length; i++) {
    assertNonConformalRowParity(at(p3.pureWeylRows, i), at(rp3.pureWeylRows, i), PARITY_TOL, `p3.pw[${i}]`)
  }
  assert(p3.mixedRicciWeylRows.length === rp3.mixedRicciWeylRows.length, 'p3.mixedRicciWeylRows.length')
  for (let i = 0; i < p3.mixedRicciWeylRows.length; i++) {
    assertNonConformalRowParity(
      at(p3.mixedRicciWeylRows, i),
      at(rp3.mixedRicciWeylRows, i),
      PARITY_TOL,
      `p3.mix[${i}]`,
    )
  }
  assertClose(p3.pureWeylMaxAbsIntR, rp3.pureWeylMaxAbsIntR, 1e-12, 'p3.pureWeylMaxAbsIntR')
  assertClose(p3.pureWeylLinearHSlope, rp3.pureWeylLinearHSlope, 1e-10, 'p3.pureWeylLinearHSlope')
  assertClose(p3.pureWeylA2C2Slope, rp3.pureWeylA2C2Slope, PARITY_TOL, 'p3.pureWeylA2C2Slope')
  assertClose(p3.pureWeylA2C2R2, rp3.pureWeylA2C2R2, PARITY_TOL, 'p3.pureWeylA2C2R2')
  assertClose(p3.pureWeylSpinA2C2Slope, rp3.pureWeylSpinA2C2Slope, PARITY_TOL, 'p3.pureWeylSpinA2C2Slope')
  assertClose(p3.pureWeylSpinA2C2R2, rp3.pureWeylSpinA2C2R2, PARITY_TOL, 'p3.pureWeylSpinA2C2R2')
  assertClose(p3.mixedJointCR, rp3.mixedJointCR, PARITY_TOL, 'p3.mixedJointCR')
  assertClose(p3.mixedJointCW, rp3.mixedJointCW, PARITY_TOL, 'p3.mixedJointCW')
  assertClose(p3.mixedJointR2, rp3.mixedJointR2, PARITY_TOL, 'p3.mixedJointR2')
  assertClose(p3.mixedVsPureWeylCWRelDiff, rp3.mixedVsPureWeylCWRelDiff, PARITY_TOL, 'p3.mixedVsPureWeylCWRelDiff')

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
    fp1.cauchyContourRelDiff.toFixed(6),
    fp1.twoSimplexGluing.exactGluedDihedralSum.toFixed(6),
    fp1.twoSimplexGluing.extractedPeakThetaExt.toFixed(6),
    fp1.twoSimplexGluing.flatToCurvedSuppressionRatio.toFixed(6),
    fp2.d4Order4N256.energyConservationRelErr.toExponential(6),
    fp2.d4ConvergenceOrder.toFixed(6),
    fp2.z3ConvergenceOrder.toFixed(6),
    fp2.d43dScriAnisotropy.toFixed(6),
    fp2.z33dScriAnisotropy.toFixed(6),
    fp2.birkhoffL0QuadrupoleNull.toExponential(6),
    fp3.pureWeylMaxAbsIntR.toExponential(6),
    fp3.pureWeylA2C2R2.toFixed(6),
    fp3.pureWeylSpinA2C2R2.toFixed(6),
    fp3.mixedJointCR.toFixed(6),
    fp3.mixedJointCW.toFixed(6),
    fp3.mixedJointR2.toFixed(6),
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
  const bLorM = buildSimplexFromAreas(2.75, 1.0, 0.0)
  const rLorM = findCriticalRapidity(bLorM, 0.7)
  const gsLorM = makeBoostedGs(bLorM, rLorM)
  const tblLorM = buildFeynmanCp1TableEx(bLorM, gsLorM, 0.7, 6, false)
  const thLorM = build24dLefschetzThimble(bLorM, tblLorM, gsLorM, 0.7, 8.0)
  const korM = buildKorobov24dGaussExpPoints(61, 8.0)
  const refAmp8 = integrate24dThimbleMis(
    bLorM,
    tblLorM,
    gsLorM,
    thLorM,
    0.7,
    [8.0],
    korM.gaussPts,
    korM.expPts,
    [1 / Math.sqrt(8)],
    8.0,
    1.0,
    0.04,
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
          0.7,
          [8.0],
          korM.gaussPts,
          korM.expPts,
          [1 / Math.sqrt(8)],
          8.0,
          1.0,
          0.04,
          true,
        ).amps[0]!
        const relDiff =
          Math.hypot(mutAmp.re - refAmp8.re, mutAmp.im - refAmp8.im) /
          Math.max(1e-30, Math.hypot(refAmp8.re, refAmp8.im))
        assertNumericMutantRejected(relDiff, 0, 0.05, 'sl2c_24d_drop_jacobian_det')
      },
    },
    {
      id: 'F24S-M02',
      name: 'sl2c_24d_wrong_immirzi_gamma',
      description: 'Evaluating the live 24D integral at gamma = 0.35 instead of 0.70 shifts the Regge frequency by 50%',
      run: () => {
        const rWrong = findCriticalRapidity(bLorM, 0.35)
        const gsWrong = makeBoostedGs(bLorM, rWrong)
        const tblWrong = buildFeynmanCp1TableEx(bLorM, gsWrong, 0.35, 6, false)
        const thWrong = build24dLefschetzThimble(bLorM, tblWrong, gsWrong, 0.35, 8.0)
        const ampsWrong = integrate24dThimbleMis(
          bLorM,
          tblWrong,
          gsWrong,
          thWrong,
          0.35,
          [12.0, 16.0],
          korM.gaussPts,
          korM.expPts,
          [1 / Math.sqrt(12), 1 / Math.sqrt(16)],
          8.0,
          1.0,
          0.04,
          false,
        ).amps
        let dArg = Math.atan2(ampsWrong[1]!.im, ampsWrong[1]!.re) - Math.atan2(ampsWrong[0]!.im, ampsWrong[0]!.re)
        while (dArg > Math.PI) dArg -= 2 * Math.PI
        while (dArg <= -Math.PI) dArg += 2 * Math.PI
        const freqWrong = dArg / 4
        const target = 0.7 * bLorM.exactReggeAction
        const relErr = Math.abs(freqWrong - target) / Math.abs(target)
        assertMutantRejected(() => relErr < 0.015, 'sl2c_24d_wrong_immirzi_gamma')
      },
    },
    {
      id: 'F24S-M03',
      name: 'sl2c_24d_nonclosure_tilt',
      description: 'Tilting boundary normals by 1.15 rad violates closure and drives Re(S_*) < -1.0',
      run: () => {
        const bNcM = buildSimplexFromAreas(2.75, 1.0, 1.15)
        const rNcM = findCriticalRapidity(bNcM, 0.7)
        const sNcM = sl2cActionRealSaddle(bNcM, makeBoostedGs(bNcM, rNcM), 0.7)
        assertMutantRejected(
          () => bNcM.closureDefect < 1e-12 && Math.abs(sNcM.re) < 1e-10,
          'sl2c_24d_nonclosure_tilt',
        )
      },
    },
    {
      id: 'F24S-M04',
      name: 'two_simplex_curved_deficit_destroys_peak',
      description: 'Adding curved bulk deficit eps = 0.60 rad breaks constructive 2-simplex Regge gluing peak',
      run: () => {
        const lamG = 60.0
        const korG = buildKorobov24dGaussExpPoints(61, 32.0)
        const aC = 80.0 / lamG
        const b1C = buildSimplexFromAreas(aC, 0.5, 0.0)
        const b2C = buildSimplexFromAreas(aC, 29.0 / lamG, 0.0)
        const thSum = b1C.exactBoostRapidity + b2C.exactBoostRapidity
        const prods: { re: number; im: number; j: number; w: number }[] = []
        for (let off = -2; off <= 2; off++) {
          const aB = aC + (off * 0.5) / lamG
          const s1 = buildSimplexFromAreas(aB, 0.5, 0.0)
          const s2 = buildSimplexFromAreas(aB, 29.0 / lamG, 0.0)
          const g1 = makeBoostedGs(s1, findCriticalRapidity(s1, 0.7))
          const g2 = makeBoostedGs(s2, findCriticalRapidity(s2, 0.7))
          const gr1 = buildFeynmanCp1TableEx(s1, g1, 0.7, 6, true)
          const gr2 = buildFeynmanCp1TableEx(s2, g2, 0.7, 6, true)
          const th1 = build24dLefschetzThimble(s1, gr1, g1, 0.7, lamG)
          const th2 = build24dLefschetzThimble(s2, gr2, g2, 0.7, lamG)
          const a1 = integrate24dThimbleMis(
            s1, gr1, g1, th1, 0.7, [lamG], korG.gaussPts, korG.expPts, [1 / Math.sqrt(lamG)], 32.0, 1.0, 0.02, false,
          ).amps[0]!
          const a2 = integrate24dThimbleMis(
            s2, gr2, g2, th2, 0.7, [lamG], korG.gaussPts, korG.expPts, [1 / Math.sqrt(lamG)], 32.0, 1.0, 0.02, false,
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
            const ph = 4 * 0.7 * p.j * th
            const c = Math.cos(ph)
            const s = Math.sin(ph)
            zr += (p.re * c - p.im * s) * p.w
            zi += (p.re * s + p.im * c) * p.w
          }
          return Math.hypot(zr, zi)
        }
        const zFlat = evalZ(thSum)
        const zCurved = evalZ(thSum + 0.6)
        assertMutantRejected(() => zCurved / Math.max(1e-300, zFlat) > 0.85, 'two_simplex_curved_deficit')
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
      name: 'hyperboloidal_birkhoff_quadrupole_inject',
      description: 'Injecting l = 2 quadrupole radiation into the spherical control destroys the Birkhoff null',
      run: () => {
        const bad = run3dHyperboloidalIsotropy(13, true, [0, 0, 1], false)
        assertMutantRejected(() => bad < 1e-14, 'hyperboloidal_birkhoff_quadrupole_inject')
      },
    },
    {
      id: 'F24S-M08',
      name: 'nonconformal_zero_spin4_connection',
      description: 'Zeroing Spin(4) connections destroys non-Abelian plaquette commutators and pure Spin(4) heat-kernel shift',
      run: () => {
        const es = solveZeroRicciSigma(4, 0.06)
        const row = evalNonconformalRow('mut', 4, es, 0.06, 1.0, 0.65, false, { spinScale: 0 })
        assert(row.deltaSpinHkTrace === 0, `spinScale=0 must yield deltaSpinHkTrace === 0, got ${row.deltaSpinHkTrace}`)
        assertMutantRejected(
          () => row.maxNonAbelianCommutator > 1e-3 && Math.abs(row.deltaSpinHkTrace) > 1e-3,
          'nonconformal_zero_spin4_connection',
        )
      },
    },
    {
      id: 'F24S-M09',
      name: 'nonconformal_corrupted_overlap_sign',
      description: 'Scaling sgn(H_W) by 0.85 destroys the exact curved non-conformal Ginsparg-Wilson identity',
      run: () => {
        const es = solveZeroRicciSigma(4, 0.06)
        const row = evalNonconformalRow('mut', 4, es, 0.06, 1.0, 0.65, false, { gwSgnScale: 0.85 })
        assertMutantRejected(() => row.maxGwErr < 1e-13, 'nonconformal_corrupted_overlap_sign')
      },
    },
    {
      id: 'F24S-M10',
      name: 'nonconformal_nonzero_ricci_breaks_pure_weyl',
      description: 'Perturbing epsSigma away from Ricci-flat balance destroys the pure-Weyl int sqrt(g) R = 0 condition',
      run: () => {
        const inv = nonconformalInvariantsOnD4(4, 0.08, 0.06)
        assertMutantRejected(() => Math.abs(inv.intR) < 1e-13, 'nonconformal_nonzero_ricci_breaks_pure_weyl')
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
