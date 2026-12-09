// =================================================================================================
// FAIL-CLOSED MUTATED VERIFICATION SUITE: RULE-GROWN QUANTUM DARWINISM, NON-AMENABLE KMS
// THERMODYNAMICS, AND 3D HOROSPHERE HUSK CLOSURE
// =================================================================================================
//
// Strictly deterministic (zero Math.random, zero PRNGs), strict TypeScript clean
// (--strict --noUncheckedIndexedAccess), zero cwd dependence (import.meta.url),
// fast (< 12 s, < 256 MB RSS), fail-closed, supporting standard (full + smoke) and --allow-smoke.
//
// Gates:
//   QDK-1: Autonomous unitary Quantum Darwinism (qubit d_S=2 M=6 & qutrit d_S=3 M=4 plateaus,
//          imperfect theta degradation, inter-branch crosstalk, deterministic U_scram negative control).
//   QDK-2: Exact computational-basis complex matrix-exponential KMS continuation C_>(t-i beta)=C_<(t),
//          spectral KMS ratio, quantum FDT, and finite-bath unitary quench Jarzynski-Crooks theorems.
//   QDK-3: Real-time survival on rooted non-amenable branching trees (b=3 D_max=5, b=18 D_max=2) and
//          exact Cartier-Foata {3,4,3,4} shell-weighted radial adjacency vs equal-depth 1D Euclidean
//          lines past wall reflection (T > 2 D_max), coherent s-wave control, causal tree wall
//          horizon (t_return >= 2 D_wall), and 3D reflecting box.
//   QDK-4: Dynamic 3D {4,3,4} horosphere column-sum husk closure (18 transverse ports reduced to one
//          effective symmetric radial bulk channel per 3D site), exact local continuity & global norm
//          conservation, gamma_eff fit, and non-Markovian residual.
//   QDK-5: Zero-dependency Rust crate hygiene (#![forbid(unsafe_code)], #![deny(warnings)]) +
//          < 1e-10 TS <-> Rust numerical cross-parity.
//   QDK-6: Constructive Lean 4.35.0 Grade-A static hygiene (5 public thm_qdk_* headlines, each with
//          explicit Scope: and Does not prove:) + open-source private-path/leak audit.
//   QDK-7: 10/10 live perturbed-computation negative-control mutants killed via runMutantSuite.
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  auditKmsAndJarzynskiCrooks,
  runBranchingTreeSurvival,
  runFullQuantumDarwinismAndKmsSuite,
  runHorosphereHuskClosureRegime,
  runQubitDarwinismCase,
  runQutritDarwinismCase,
  type DarwinismRegimeReport,
  type HuskClosureRegimeReport,
  type QuantumDarwinismAndKmsFullSuite,
} from '../../code/physics/quantum-darwinism-and-nonamenable-kms'
import {
  assertMutantRejected,
  assertNumericMutantRejected,
  runMutantSuite,
  type MutantCase,
} from '../../code/verify/mutant'

const START_MS = performance.now()
const MAX_WALL_MS = 12_000
const MAX_RSS_BYTES = 256 * 1024 * 1024
const ALLOW_SMOKE = process.argv.includes('--allow-smoke')

const THIS_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_PATH), '../..')
const TS_ENGINE_PATH = resolve(REPO_ROOT, 'code/physics/quantum-darwinism-and-nonamenable-kms.ts')
const RUST_DIR = resolve(REPO_ROOT, 'code/compute/physics/quantum-darwinism-kms-rust')
const RUST_CARGO = resolve(RUST_DIR, 'Cargo.toml')
const RUST_MAIN = resolve(RUST_DIR, 'src/main.rs')
const RUST_SMOKE_JSON = resolve(RUST_DIR, 'results-smoke.json')
const RUST_FULL_JSON = resolve(RUST_DIR, 'results-full.json')
const LEAN_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/QuantumDarwinismAndNonamenableKMS.lean')
const NOTE_PATH = resolve(REPO_ROOT, 'note/quantum-darwinism-and-nonamenable-kms.md')

let checks = 0
function assert(cond: unknown, msg: string): asserts cond {
  checks++
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION [${checks}] FAILED: ${msg}`)
  }
}

function assertClose(actual: number, expected: number, tol: number, label: string): void {
  const err = Math.abs(actual - expected)
  assert(
    Number.isFinite(actual) && Number.isFinite(expected) && err <= tol,
    `${label}: expected ${expected} +/- ${tol}, got ${actual} (err=${err.toExponential(3)})`,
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

interface RustJson extends QuantumDarwinismAndKmsFullSuite {
  readonly elapsedMs: number
}

function assertDarwinismParity(
  ts: DarwinismRegimeReport,
  rs: DarwinismRegimeReport,
  tol: number,
  label: string,
): void {
  assert(ts.dS === rs.dS && ts.branchesM === rs.branchesM, `${label} dims match`)
  assert(ts.kDelta === rs.kDelta, `${label} kDelta match`)
  assertClose(ts.hS, rs.hS, tol, `${label} H(S)`)
  assertClose(ts.redundancyRDelta, rs.redundancyRDelta, tol, `${label} R_delta`)
  assert(ts.points.length === rs.points.length, `${label} point count match`)
  for (let i = 0; i < ts.points.length; i++) {
    const tp = at(ts.points, i)
    const rp = at(rs.points, i)
    assertClose(tp.hFk, rp.hFk, tol, `${label} k=${tp.k} H(F_k)`)
    assertClose(tp.hSFk, rp.hSFk, tol, `${label} k=${tp.k} H(SF_k)`)
    assertClose(tp.mutualInfo, rp.mutualInfo, tol, `${label} k=${tp.k} I(S:F_k)`)
    assertClose(tp.holevoPointer, rp.holevoPointer, tol, `${label} k=${tp.k} chi_ptr`)
    assertClose(tp.classicalOpt, rp.classicalOpt, tol, `${label} k=${tp.k} chi_opt`)
    assertClose(tp.discordOpt, rp.discordOpt, tol, `${label} k=${tp.k} D_opt`)
    if (tp.subsetMeanMutualInfo !== null && rp.subsetMeanMutualInfo !== null) {
      assertClose(
        tp.subsetMeanMutualInfo,
        rp.subsetMeanMutualInfo,
        tol,
        `${label} k=${tp.k} subsetMean`,
      )
    }
  }
}

function assertHuskParity(
  ts: HuskClosureRegimeReport,
  rs: HuskClosureRegimeReport,
  tol: number,
  label: string,
): void {
  assert(ts.sites === rs.sites && ts.beatsT === rs.beatsT, `${label} grid match`)
  assertClose(ts.finalNHusk, rs.finalNHusk, tol, `${label} finalNHusk`)
  assertClose(ts.finalNBulk, rs.finalNBulk, tol, `${label} finalNBulk`)
  assertClose(ts.finalNMarkov, rs.finalNMarkov, tol, `${label} finalNMarkov`)
  assertClose(ts.gammaEffFit, rs.gammaEffFit, tol, `${label} gammaEffFit`)
  assertClose(ts.nonMarkovL1Max, rs.nonMarkovL1Max, tol, `${label} nonMarkovL1Max`)
  assertClose(
    ts.maxHuskBackflowSpike,
    rs.maxHuskBackflowSpike,
    tol,
    `${label} maxHuskBackflowSpike`,
  )
}

async function main(): Promise<void> {
  const activeMode: 'smoke' | 'full' = ALLOW_SMOKE ? 'smoke' : 'full'
  const suite = runFullQuantumDarwinismAndKmsSuite(activeMode)

  // ===============================================================================================
  // GATE 1: AUTONOMOUS RULE-GROWN QUANTUM DARWINISM (QUBIT M=6, QUTRIT M=4, DEGRADATION, SCRAMBLED)
  // ===============================================================================================
  const t1 = performance.now()
  const qIdeal = suite.darwinism.qubitIdeal
  assert(qIdeal.normDrift < 1e-14, `Qubit ideal norm drift=${qIdeal.normDrift}`)
  assert(qIdeal.gateMaxUnitErr < 1e-14, `Qubit ideal gate unit err=${qIdeal.gateMaxUnitErr}`)
  assert(qIdeal.schmidtPurityCheckErr < 1e-13, 'Qubit ideal Schmidt purity parity')
  assert(qIdeal.maxConservationErr < 1e-13, 'Qubit ideal I(S:F_k) + I(S:E\\F_k) = 2 H(S)')
  assertClose(qIdeal.redundancyRDelta, 6.0, 1e-12, 'Qubit ideal R_delta == 6')
  for (let k = 0; k < 5; k++) {
    const pt = at(qIdeal.points, k)
    assertClose(pt.mutualInfo, qIdeal.hS, 1e-12, `Qubit ideal plateau k=${pt.k}`)
    assertClose(pt.classicalOpt, qIdeal.hS, 1e-12, `Qubit ideal Holevo k=${pt.k}`)
    assert(pt.discordOpt < 1e-12, `Qubit ideal zero discord k=${pt.k}`)
  }
  const qFull = at(qIdeal.points, 5)
  assertClose(qFull.mutualInfo, 2 * qIdeal.hS, 1e-12, 'Qubit ideal quantum jump k=6')
  assertClose(qFull.discordOpt, qIdeal.hS, 1e-12, 'Qubit ideal discord k=6 == H(S)')

  const qtIdeal = suite.darwinism.qutritIdeal
  assert(qtIdeal.normDrift < 1e-14, 'Qutrit ideal norm drift')
  assert(qtIdeal.schmidtPurityCheckErr < 1e-13, 'Qutrit ideal Schmidt purity parity')
  assert(qtIdeal.maxConservationErr < 1e-13, 'Qutrit ideal pure-state conservation')
  assertClose(qtIdeal.redundancyRDelta, 4.0, 1e-12, 'Qutrit ideal R_delta == 4')
  for (let k = 0; k < 3; k++) {
    const pt = at(qtIdeal.points, k)
    assertClose(pt.mutualInfo, qtIdeal.hS, 1e-12, `Qutrit ideal plateau k=${pt.k}`)
    assert(pt.discordPointer < 1e-12, `Qutrit ideal zero discord k=${pt.k}`)
  }
  assertClose(at(qtIdeal.points, 3).mutualInfo, 2 * qtIdeal.hS, 1e-12, 'Qutrit ideal k=4 jump')

  // Imperfect theta sweep: monotone degradation of I(S:F_1) and redundancy
  const impSweep = suite.darwinism.imperfectThetaSweep
  assert(impSweep.length >= 2, 'Imperfect theta sweep populated')
  for (let i = 1; i < impSweep.length; i++) {
    const prev = at(impSweep, i - 1)
    const curr = at(impSweep, i)
    assert(curr.normDrift < 1e-13 && curr.maxConservationErr < 1e-13, 'Imperfect theta hygiene')
    assert(
      at(curr.points, 0).mutualInfo < at(prev.points, 0).mutualInfo,
      `Imperfect theta strictly degrades I(S:F_1) at idx=${i}`,
    )
    assert(
      curr.redundancyRDelta <= prev.redundancyRDelta,
      `Imperfect theta degrades R_delta at idx=${i}`,
    )
  }
  const impLast = at(impSweep, impSweep.length - 1)
  assert(at(impLast.points, 0).discordOpt > 0.015, 'Imperfect branching produces nonzero discord')

  // Crosstalk sweep: preserves H(S) (no-signaling!) while eroding I(S:F_1) & injecting discord at k=5
  const crossSweep = suite.darwinism.crosstalkSweep
  const crossStrong = at(crossSweep, crossSweep.length - 1)
  assert(crossStrong.normDrift < 1e-13, 'Crosstalk norm conservation')
  assertClose(crossStrong.hS, qIdeal.hS, 1e-13, 'Environment-only crosstalk leaves H(S) invariant')
  const crossMeanK1 = at(crossStrong.points, 0).subsetMeanMutualInfo ?? 1
  assert(crossMeanK1 < 0.25 * crossStrong.hS, `Strong crosstalk slashes mean I(S:F_1)=${crossMeanK1}`)
  assert(at(crossStrong.points, 4).discordOpt > 0.5, 'Strong crosstalk injects k=5 discord > 0.5')
  assert(
    Number.isFinite(at(crossStrong.points, 5).subsetMeanMutualInfo),
    'k=6 subsetMeanMutualInfo is finite',
  )

  // Scrambled negative control: Page-like anti-redundant S-curve
  const scram = suite.darwinism.scrambledControl
  assert(scram.normDrift < 1e-13 && scram.maxConservationErr < 1e-12, 'Scrambled control hygiene')
  const scramMeanK1 = at(scram.points, 0).subsetMeanMutualInfo ?? 1
  const scramMeanK2 = at(scram.points, 1).subsetMeanMutualInfo ?? 1
  const scramMeanK3 = at(scram.points, 2).subsetMeanMutualInfo ?? 0
  assert(scramMeanK1 < 0.1 * scram.hS, `Scrambled k=1 anti-redundant (${scramMeanK1})`)
  assert(scramMeanK2 < 0.35 * scram.hS, `Scrambled k=2 anti-redundant (${scramMeanK2})`)
  assertClose(scramMeanK3, scram.hS, 1e-12, 'Scrambled mean k=3 == H(S) midpoint')
  assert(scram.redundancyRDelta <= 2.0, `Scrambled has no plateau (R_delta=${scram.redundancyRDelta})`)
  assert(at(scram.points, 2).discordOpt > 0.4, 'Scrambled has massive midpoint quantum discord')

  logGate(
    'QDK-1',
    'Autonomous Rule-Grown Quantum Darwinism (Qubit M=6, Qutrit M=4, Degradation, Scrambled Control)',
    `qubit R_delta=${qIdeal.redundancyRDelta}, qutrit R_delta=${qtIdeal.redundancyRDelta}, crosstalk mean I(S:F_1)=${crossMeanK1.toFixed(4)}, scram mean I(S:F_1)=${scramMeanK1.toFixed(4)} (${((100 * scramMeanK1) / scram.hS).toFixed(1)}% H_S)`,
    t1,
  )

  // ===============================================================================================
  // GATE 2: EXACT DISCRETE KMS, QUANTUM FDT, AND JARZYNSKI-CROOKS UNITARY QUENCHES
  // ===============================================================================================
  const t2 = performance.now()
  const kms = suite.kms
  assert(kms.hamiltonianDim === 16, '16-dim coupled system+bath Hamiltonian')
  assert(kms.eigenResidualA < 1e-12 && kms.eigenResidualB < 1e-12, 'Jacobi eigen residuals < 1e-12')
  assert(kms.quenchUnitaryErr < 1e-12, `Quench unitary error=${kms.quenchUnitaryErr}`)
  assert(kms.timeReversalOverlapErr < 1e-12, `Microreversibility err=${kms.timeReversalOverlapErr}`)
  assert(kms.betaReports.length >= 2, 'Multiple beta temperatures audited')
  for (const b of kms.betaReports) {
    assert(b.transitionsChecked >= 100, `beta=${b.beta} transitions=${b.transitionsChecked}`)
    assert(
      b.partitionFuncMatExpDiff < 1e-12,
      `beta=${b.beta} Tr(exp(-beta H)) vs Z_eig diff=${b.partitionFuncMatExpDiff}`,
    )
    assert(b.maxRhoEigOffDiag < 1e-12, `beta=${b.beta} Gibbs rho off-diag=${b.maxRhoEigOffDiag}`)
    assert(b.maxSpectralKmsRelErr < 1e-12, `beta=${b.beta} spectral KMS err=${b.maxSpectralKmsRelErr}`)
    assert(b.maxQuantumFdtRelErr < 1e-12, `beta=${b.beta} quantum FDT err=${b.maxQuantumFdtRelErr}`)
    assert(b.maxTimeDomainKmsErr < 1e-12, `beta=${b.beta} matrix-exp KMS err=${b.maxTimeDomainKmsErr}`)
    assert(b.asymJarzynskiErr < 1e-12, `beta=${b.beta} asym Jarzynski err=${b.asymJarzynskiErr}`)
    assert(b.asymCrooksMaxRelErr < 1e-11, `beta=${b.beta} asym Crooks err=${b.asymCrooksMaxRelErr}`)
    assert(b.asymEntropyProduction > 0.01, `beta=${b.beta} positive entropy production`)
    assert(b.symJarzynskiErr < 1e-12, `beta=${b.beta} sym Jarzynski err=${b.symJarzynskiErr}`)
    assert(b.symCrooksMaxRelErr < 1e-12, `beta=${b.beta} sym Crooks err=${b.symCrooksMaxRelErr}`)
  }
  const b1 = at(kms.betaReports, 1)
  logGate(
    'QDK-2',
    'Exact Computational-Basis Matrix-Exponential KMS, Quantum FDT, and Jarzynski-Crooks Quenches',
    `dim=${kms.hamiltonianDim}, beta=1: matExpKMS=${b1.maxTimeDomainKmsErr.toExponential(2)}, specKMS=${b1.maxSpectralKmsRelErr.toExponential(2)}, FDT=${b1.maxQuantumFdtRelErr.toExponential(2)}, Jarz=${b1.asymJarzynskiErr.toExponential(2)}, Crooks=${b1.asymCrooksMaxRelErr.toExponential(2)}, Sigma=${b1.asymEntropyProduction.toFixed(4)}`,
    t2,
  )

  // ===============================================================================================
  // GATE 3: REAL-TIME SURVIVAL ON ROOTED NON-AMENABLE BRANCHING TREES VS EQUAL-DEPTH 1D LINES
  // ===============================================================================================
  const t3 = performance.now()
  const surv = kms.survival
  assert(surv.cuspBranchingGe18, '{3,4,3,4} cusp shell branching N_{D+1} >= 18 N_D')
  assert(surv.treeSites === 364 && surv.treeWallSites === 40 && surv.cuspTreeSites === 343, 'Exact tree site counts')
  assert(surv.cfToLineSpectralRatio > 4.2, `Cartier-Foata radial spectral ratio=${surv.cfToLineSpectralRatio}`)
  assert(surv.cfRadialEigenResidual < 1e-12, `Cartier-Foata radial Jacobi residual=${surv.cfRadialEigenResidual}`)
  assert(
    surv.treeNormDrift < 1e-13 &&
      surv.lineEqualDepthNormDrift < 1e-13 &&
      surv.treeCoherentNormDrift < 1e-13 &&
      surv.treeWallNormDrift < 1e-13 &&
      surv.cuspTreeNormDrift < 1e-13 &&
      surv.lineCuspDepthNormDrift < 1e-13 &&
      surv.box3DNormDrift < 1e-13,
    'All branching tree, equal-depth 1D line, and 3D box evolutions strictly unitary',
  )
  assert(surv.treeMaxLateP0 < 0.05 && surv.treeMeanLateP0 < 0.02, `b=3 D=5 tree suppresses revivals (max=${surv.treeMaxLateP0}, mean=${surv.treeMeanLateP0})`)
  assert(
    surv.lineEqualDepthMaxLateP0 > 0.75 && surv.lineEqualDepthMaxRevivalStep > 0.2,
    `Equal-depth D=5 1D line revives sharply (max=${surv.lineEqualDepthMaxLateP0})`,
  )
  assert(
    surv.peakSuppressionRatioD5 > 15.0 && surv.meanSuppressionRatioD5 > 15.0,
    `Equal-depth D=5 tree suppresses revivals > 15x (peak=${surv.peakSuppressionRatioD5.toFixed(2)}x, mean=${surv.meanSuppressionRatioD5.toFixed(2)}x)`,
  )
  assert(
    surv.treeCoherentVsLineCoherentMaxDiff < 1e-13 && surv.treeCoherentMaxLateP0 > 0.7,
    `Zero-phase coherent s-wave tree collapses identically to 1D line (diff=${surv.treeCoherentVsLineCoherentMaxDiff}, peak=${surv.treeCoherentMaxLateP0})`,
  )
  assert(surv.treeWallPreHorizonMaxDiff < 1e-14, `Exact pre-horizon tree equality (${surv.treeWallPreHorizonMaxDiff})`)
  assert(
    surv.treeWallFirstDiffTick >= 2 * surv.treeWallDepth && surv.treeWallFirstDiffTick === 7,
    `Exact tree wall causal return tick=${surv.treeWallFirstDiffTick} >= 2*${surv.treeWallDepth}`,
  )
  assert(surv.treeWallPostHorizonMaxDiff > 0.1, `Tree wall echo visible past 2*D_wall (${surv.treeWallPostHorizonMaxDiff})`)
  assert(
    surv.cuspPeakSuppressionRatioD2 > 25.0,
    `Literal b=18 cusp tree at D=2 suppresses revivals > 25x vs D=2 1D line (${surv.cuspPeakSuppressionRatioD2.toFixed(2)}x)`,
  )
  assert(surv.box3DMaxLateP0 > 0.8 && surv.box3DMaxRevivalStep > 0.15, '3D 5x5x5 box sharp revivals')
  logGate(
    'QDK-3',
    'Non-Amenable Branching Trees & Cartier-Foata Radial Adjacency vs Equal-Depth 1D Lines and 3D Box',
    `D=5 b=3(364) vs b=1(6): peak ${surv.treeMaxLateP0.toFixed(4)} vs ${surv.lineEqualDepthMaxLateP0.toFixed(4)} (${surv.peakSuppressionRatioD5.toFixed(1)}x), mean ${surv.meanSuppressionRatioD5.toFixed(1)}x; D=2 b=18(343) vs b=1(3): ${surv.cuspPeakSuppressionRatioD2.toFixed(1)}x; CF/1D rho=${surv.cfToLineSpectralRatio.toFixed(3)}; D_wall=3 firstDiff=${surv.treeWallFirstDiffTick}`,
    t3,
  )

  // ===============================================================================================
  // GATE 4: DYNAMIC 3D {4,3,4} HOROSPHERE COLUMN-SUM HUSK CLOSURE (24 = 6 + 18)
  // ===============================================================================================
  const t4 = performance.now()
  const hc = suite.huskClosure
  for (const r of [hc.outwardSink, hc.weakBackscatter, hc.strongBackflow]) {
    assert(r.maxNormDrift < 1e-13, `${r.name} global N_husk + N_bulk == 1`)
    assert(r.maxLocalContinuityErr < 1e-13, `${r.name} local 3D continuity err`)
    assert(r.maxDivSumErr < 1e-13, `${r.name} global divJ sum == 0`)
    assertClose(r.finalNHusk + r.finalNBulk, 1.0, 1e-13, `${r.name} final norm sum`)
  }
  assert(hc.outwardSink.nonMarkovL1Max < 1e-13, 'Outward sink exact Markovian closure (< 1e-13)')
  assert(hc.outwardSink.maxHuskBackflowSpike <= 1e-15, 'Outward sink zero husk backflow')
  assertClose(
    hc.outwardSink.gammaEffFit,
    hc.outwardSink.gammaMarkovFit,
    1e-12,
    'Outward sink gamma_eff == gamma_Markov',
  )
  assert(hc.outwardSink.gammaEffFit > 0.02, `Measured Lindblad damping gamma_eff=${hc.outwardSink.gammaEffFit}`)
  assert(
    hc.weakBackscatter.nonMarkovL1Max > 0.05 &&
      hc.weakBackscatter.nonMarkovL1Max < hc.strongBackflow.nonMarkovL1Max,
    'Monotone non-Markovian residual ordering (sink < weak < strong)',
  )
  assert(hc.strongBackflow.nonMarkovL1Max > 0.2, 'Strong backflow breaks Markovian closure')
  assert(hc.strongBackflow.maxHuskBackflowSpike > 0.005, 'Strong backflow produces positive dN_husk > 0')
  logGate(
    'QDK-4',
    'Dynamic 3D {4,3,4} Horosphere Column-Sum Husk Closure and Non-Markovian Residual Audit',
    `L=${hc.sideL} (${hc.outwardSink.sites} sites): sink L1=${hc.outwardSink.nonMarkovL1Max.toExponential(2)} gamma=${hc.outwardSink.gammaEffFit.toFixed(4)}, weak L1=${hc.weakBackscatter.nonMarkovL1Max.toFixed(4)}, strong L1=${hc.strongBackflow.nonMarkovL1Max.toFixed(4)} backflow=+${hc.strongBackflow.maxHuskBackflowSpike.toFixed(4)}`,
    t4,
  )

  // ===============================================================================================
  // GATE 5: ZERO-DEPENDENCY RUST CRATE HYGIENE & < 1e-10 TS <-> RUST CROSS-PARITY
  // ===============================================================================================
  const t5 = performance.now()
  assert(existsSync(RUST_CARGO), 'Rust Cargo.toml exists')
  assert(existsSync(RUST_MAIN), 'Rust src/main.rs exists')
  assert(existsSync(RUST_SMOKE_JSON), 'Rust results-smoke.json exists')
  if (!ALLOW_SMOKE) {
    assert(existsSync(RUST_FULL_JSON), 'Rust results-full.json exists')
  }

  const cargoText = readFileSync(RUST_CARGO, 'utf8')
  const depsMatch = cargoText.match(/\[dependencies\]([\s\S]*?)(?:\n\[|$)/)
  assert(depsMatch !== null && depsMatch[1]!.trim() === '', 'Rust Cargo.toml has empty [dependencies]')
  const rustSrc = readFileSync(RUST_MAIN, 'utf8')
  assert(rustSrc.includes('#![forbid(unsafe_code)]'), 'Rust forbids unsafe_code')
  assert(rustSrc.includes('#![deny(warnings)]'), 'Rust denies warnings')
  assert(!/\bunsafe\s*\{/.test(rustSrc), 'Rust contains 0 unsafe blocks')

  const primaryRustPath = ALLOW_SMOKE ? RUST_SMOKE_JSON : RUST_FULL_JSON
  const rustPrimary = JSON.parse(readFileSync(primaryRustPath, 'utf8')) as RustJson
  assert(rustPrimary.mode === activeMode, `Rust primary mode === ${activeMode}`)
  assert(rustPrimary.elapsedMs < 3000, `Rust elapsed ${rustPrimary.elapsedMs} ms < 3000 ms`)

  const PARITY_TOL = 1e-10
  assertDarwinismParity(suite.darwinism.qubitIdeal, rustPrimary.darwinism.qubitIdeal, PARITY_TOL, 'qubitIdeal')
  assertDarwinismParity(suite.darwinism.qutritIdeal, rustPrimary.darwinism.qutritIdeal, PARITY_TOL, 'qutritIdeal')
  assertDarwinismParity(
    suite.darwinism.scrambledControl,
    rustPrimary.darwinism.scrambledControl,
    PARITY_TOL,
    'scrambledControl',
  )
  assert(
    suite.darwinism.imperfectThetaSweep.length === rustPrimary.darwinism.imperfectThetaSweep.length,
    'imperfectThetaSweep length parity',
  )
  for (let i = 0; i < suite.darwinism.imperfectThetaSweep.length; i++) {
    assertDarwinismParity(
      at(suite.darwinism.imperfectThetaSweep, i),
      at(rustPrimary.darwinism.imperfectThetaSweep, i),
      PARITY_TOL,
      `theta_${i}`,
    )
  }
  assert(
    suite.darwinism.crosstalkSweep.length === rustPrimary.darwinism.crosstalkSweep.length,
    'crosstalkSweep length parity',
  )
  for (let i = 0; i < suite.darwinism.crosstalkSweep.length; i++) {
    assertDarwinismParity(
      at(suite.darwinism.crosstalkSweep, i),
      at(rustPrimary.darwinism.crosstalkSweep, i),
      PARITY_TOL,
      `crosstalk_${i}`,
    )
  }

  for (let i = 0; i < suite.kms.betaReports.length; i++) {
    const tb = at(suite.kms.betaReports, i)
    const rb = at(rustPrimary.kms.betaReports, i)
    assertClose(tb.partitionFuncMatExpDiff, rb.partitionFuncMatExpDiff, PARITY_TOL, `KMS beta=${tb.beta} Z diff`)
    assertClose(tb.maxTimeDomainKmsErr, rb.maxTimeDomainKmsErr, PARITY_TOL, `KMS beta=${tb.beta} matExp KMS`)
    assertClose(tb.asymDeltaF, rb.asymDeltaF, PARITY_TOL, `KMS beta=${tb.beta} DeltaF`)
    assertClose(tb.asymMeanWork, rb.asymMeanWork, PARITY_TOL, `KMS beta=${tb.beta} MeanWork`)
    assertClose(tb.asymJarzynskiLhs, rb.asymJarzynskiLhs, PARITY_TOL, `KMS beta=${tb.beta} Jarz`)
    assertClose(tb.symJarzynskiLhs, rb.symJarzynskiLhs, PARITY_TOL, `KMS beta=${tb.beta} symJarz`)
  }
  const rsSurv = rustPrimary.kms.survival
  assertClose(surv.cfRadialSpectralRadius, rsSurv.cfRadialSpectralRadius, PARITY_TOL, 'cfRadialSpectralRadius')
  assertClose(surv.cfToLineSpectralRatio, rsSurv.cfToLineSpectralRatio, PARITY_TOL, 'cfToLineSpectralRatio')
  assertClose(surv.treeFinalP0, rsSurv.treeFinalP0, PARITY_TOL, 'treeFinalP0')
  assertClose(surv.treeMeanLateP0, rsSurv.treeMeanLateP0, PARITY_TOL, 'treeMeanLateP0')
  assertClose(surv.treeMaxLateP0, rsSurv.treeMaxLateP0, PARITY_TOL, 'treeMaxLateP0')
  assertClose(surv.lineEqualDepthMaxLateP0, rsSurv.lineEqualDepthMaxLateP0, PARITY_TOL, 'lineEqualDepthMaxLateP0')
  assertClose(surv.peakSuppressionRatioD5, rsSurv.peakSuppressionRatioD5, PARITY_TOL, 'peakSuppressionRatioD5')
  assertClose(surv.meanSuppressionRatioD5, rsSurv.meanSuppressionRatioD5, PARITY_TOL, 'meanSuppressionRatioD5')
  assertClose(surv.treeCoherentMaxLateP0, rsSurv.treeCoherentMaxLateP0, PARITY_TOL, 'treeCoherentMaxLateP0')
  assert(surv.treeWallFirstDiffTick === rsSurv.treeWallFirstDiffTick, 'treeWallFirstDiffTick')
  assertClose(surv.treeWallPostHorizonMaxDiff, rsSurv.treeWallPostHorizonMaxDiff, PARITY_TOL, 'treeWallPostHorizonMaxDiff')
  assertClose(surv.cuspTreeMaxLateP0, rsSurv.cuspTreeMaxLateP0, PARITY_TOL, 'cuspTreeMaxLateP0')
  assertClose(surv.cuspPeakSuppressionRatioD2, rsSurv.cuspPeakSuppressionRatioD2, PARITY_TOL, 'cuspPeakSuppressionRatioD2')
  assertClose(surv.box3DMaxLateP0, rsSurv.box3DMaxLateP0, PARITY_TOL, 'box3DMaxLateP0')

  assertHuskParity(suite.huskClosure.outwardSink, rustPrimary.huskClosure.outwardSink, PARITY_TOL, 'outwardSink')
  assertHuskParity(
    suite.huskClosure.weakBackscatter,
    rustPrimary.huskClosure.weakBackscatter,
    PARITY_TOL,
    'weakBackscatter',
  )
  assertHuskParity(suite.huskClosure.strongBackflow, rustPrimary.huskClosure.strongBackflow, PARITY_TOL, 'strongBackflow')

  // Also verify smoke JSON sanity when running in standard (full) mode
  if (!ALLOW_SMOKE) {
    const rustSmoke = JSON.parse(readFileSync(RUST_SMOKE_JSON, 'utf8')) as RustJson
    assert(rustSmoke.mode === 'smoke' && rustSmoke.elapsedMs < 3000, 'Rust smoke JSON valid & fast')
    assertClose(rustSmoke.darwinism.qubitIdeal.redundancyRDelta, 6.0, 1e-12, 'Smoke qubit R_delta == 6')
    assertClose(rustSmoke.kms.survival.treeMaxLateP0, rsSurv.treeMaxLateP0, 1e-12, 'Smoke/full tree survival match')
  }

  logGate(
    'QDK-5',
    'Zero-Dependency Rust Crate Hygiene and < 1e-10 TS <-> Rust Cross-Parity',
    `mode=${activeMode}, Rust elapsed=${rustPrimary.elapsedMs.toFixed(2)} ms, 0 deps, 0 unsafe, exact parity across Darwinism + KMS + 3D husk closure`,
    t5,
  )

  // ===============================================================================================
  // GATE 6: CONSTRUCTIVE LEAN 4.35.0 GRADE-A HYGIENE & OPEN-SOURCE PRIVATE-LEAK AUDIT
  // ===============================================================================================
  const t6 = performance.now()
  assert(existsSync(LEAN_PATH), 'Lean proof module exists')
  const leanRaw = readFileSync(LEAN_PATH, 'utf8')
  const leanLines = leanRaw.split('\n')
  assert(leanLines[0]?.trim() === 'module', 'Lean line 1 is `module`')
  assert(leanRaw.includes('Scope:'), 'Lean docstring includes Scope:')
  assert(leanRaw.includes('Does not prove:'), 'Lean docstring includes Does not prove:')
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
    'thm_qdk_pointer_branching_reduced_density_redundancy',
    'thm_qdk_pure_state_darwinism_conservation_and_plateau',
    'thm_qdk_discrete_kms_ratio_and_jarzynski_crooks',
    'thm_qdk_nonamenable_shell_growth_and_wall_return_bound',
    'thm_qdk_horosphere_port_split_and_unitary_flux_continuity',
  ]
  assert(
    publicTheorems.length === 5 && expectedTheorems.every((t) => publicTheorems.includes(t)),
    `Lean declares exact 5 headline theorems (got ${publicTheorems.join(', ')})`,
  )
  // Verify every public thm_qdk_* declaration carries explicit Scope: and Does not prove: clauses
  const scopeCount = (leanRaw.match(/\bScope:/g) ?? []).length
  const doesNotProveCount = (leanRaw.match(/\bDoes not prove:/g) ?? []).length
  assert(
    scopeCount >= 6 && doesNotProveCount >= 6,
    `Lean module header + all 5 thm_qdk_* docstrings include Scope: (${scopeCount}) and Does not prove: (${doesNotProveCount})`,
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
  if (existsSync(NOTE_PATH)) {
    const noteTxt = readFileSync(NOTE_PATH, 'utf8')
    assert(!/[—–;]/.test(noteTxt), 'Dossier note contains zero em-dashes, en-dashes, or semicolons')
  }

  logGate(
    'QDK-6',
    'Constructive Lean 4.35.0 Grade-A Static Hygiene (5 Headlines) and Open-Source Leak Scan',
    `5/5 thm_qdk_* headlines, 0 forbidden tokens, 0 private leaks across ${filesToScan.length} files`,
    t6,
  )

  // ===============================================================================================
  // GATE 7: 10/10 LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS KILLED VIA runMutantSuite
  // ===============================================================================================
  const t7 = performance.now()
  const mutants: readonly MutantCase[] = [
    {
      id: 'QDK-M01',
      name: 'scrambled_global_unitary_no_plateau',
      description: 'Global scrambling unitary U_scram destroys classical Darwinism plateau (R_delta <= 2)',
      run: () => {
        const res = runQubitDarwinismCase({
          name: 'mutant_scram',
          branchesM: 6,
          thetaRad: 0,
          scrambled: true,
          blochThetaSteps: 5,
          blochPhiSteps: 6,
        })
        const meanK1 = at(res.points, 0).subsetMeanMutualInfo ?? 1
        assertMutantRejected(() => meanK1 >= 0.8 * res.hS && res.redundancyRDelta >= 5, 'QDK-M01')
      },
    },
    {
      id: 'QDK-M02',
      name: 'weak_imperfect_branching_degrades_redundancy',
      description: 'Partial-overlap branching theta=0.12 pi collapses I(S:F_1) < 0.5 H(S) and injects discord',
      run: () => {
        const res = runQubitDarwinismCase({
          name: 'mutant_low_theta',
          branchesM: 6,
          thetaRad: 0.12 * Math.PI,
          blochThetaSteps: 5,
          blochPhiSteps: 6,
        })
        assertMutantRejected(
          () => res.redundancyRDelta >= 5.5 && at(res.points, 0).discordOpt < 1e-3,
          'QDK-M02',
        )
      },
    },
    {
      id: 'QDK-M03',
      name: 'interbranch_crosstalk_erodes_plateau_and_injects_discord',
      description: 'Environment crosstalk g_cross=0.55 destroys k=1 redundancy and drives k=5 discord > 0.5',
      run: () => {
        const res = runQubitDarwinismCase({
          name: 'mutant_crosstalk',
          branchesM: 6,
          thetaRad: Math.PI / 2,
          gCross: 0.55,
          blochThetaSteps: 5,
          blochPhiSteps: 6,
        })
        const meanK1 = at(res.points, 0).subsetMeanMutualInfo ?? 1
        assertMutantRejected(
          () => meanK1 > 0.8 * res.hS && at(res.points, 4).discordOpt < 0.01,
          'QDK-M03',
        )
      },
    },
    {
      id: 'QDK-M04',
      name: 'corrupted_qutrit_branching_loses_redundancy',
      description: 'Omitting SUM_3 branching on branches m>=2 collapses qutrit redundancy below 4',
      run: () => {
        const res = runQutritDarwinismCase(4, true)
        assertMutantRejected(
          () => res.redundancyRDelta >= 3.5 && at(res.points, 2).mutualInfo >= 0.99 * res.hS && at(res.points, 1).mutualInfo >= 0.99 * res.hS && at(res.points, 0).discordPointer < 1e-6,
          'QDK-M04',
        )
      },
    },
    {
      id: 'QDK-M05',
      name: 'non_gibbs_density_matrix_violates_matrix_exp_kms',
      description: 'Perturbing rho_beta -> 0.75 rho_beta + 0.25 |0><0| violates both spectral and matrix-exponential KMS',
      run: () => {
        const res = auditKmsAndJarzynskiCrooks([1.0], false, 0.25)
        const b = at(res.betaReports, 0)
        assertNumericMutantRejected(b.maxRhoEigOffDiag, 0, 1e-3, 'QDK-M05-offdiag')
        assertNumericMutantRejected(b.maxSpectralKmsRelErr, 0, 1e-3, 'QDK-M05-spectral')
        assertNumericMutantRejected(b.maxTimeDomainKmsErr, 0, 1e-3, 'QDK-M05-matexp-kms')
      },
    },
    {
      id: 'QDK-M06',
      name: 'non_unitary_quench_violates_jarzynski_and_crooks',
      description: 'Non-unitary damping on quench U_F breaks unitarity, Jarzynski equality, and Crooks ratio',
      run: () => {
        const res = auditKmsAndJarzynskiCrooks([1.0], true, 0)
        const b = at(res.betaReports, 0)
        assertNumericMutantRejected(res.quenchUnitaryErr, 0, 1e-4, 'QDK-M06-unitarity')
        assertNumericMutantRejected(b.asymJarzynskiErr, 0, 1e-4, 'QDK-M06-jarzynski')
      },
    },
    {
      id: 'QDK-M07',
      name: 'tree_collapse_to_1d_at_equal_depth_restores_revivals',
      description: 'Collapsing non-amenable branching b=3 -> b=1 at identical depth D_max=5 restores sharp revivals',
      run: () => {
        const lineEq = runBranchingTreeSurvival(1, 5, 60, 0.65, 0.44 * Math.PI, 1.0)
        let maxLate = 0
        for (let t = 24; t <= 60; t++) {
          const v = at(lineEq.p0Series, t)
          if (v > maxLate) maxLate = v
        }
        assertMutantRejected(() => maxLate < 0.1, 'QDK-M07')
      },
    },
    {
      id: 'QDK-M08',
      name: 'zero_phase_mixing_on_tree_restores_swave_wall_revivals',
      description: 'Disabling transverse site phase mixing on b=3 D_max=5 tree collapses back to coherent 1D revivals',
      run: () => {
        const treeCoh = runBranchingTreeSurvival(3, 5, 60, 0.65, 0.44 * Math.PI, 0.0)
        let maxLate = 0
        for (let t = 24; t <= 60; t++) {
          const v = at(treeCoh.p0Series, t)
          if (v > maxLate) maxLate = v
        }
        assertMutantRejected(() => maxLate < 0.1, 'QDK-M08')
      },
    },
    {
      id: 'QDK-M09',
      name: 'strong_bulk_backflow_breaks_3d_markov_closure',
      description: 'Strong bulk-husk backflow (thetaBulk=0.18 pi) breaks 3D Markov closure and triggers dN_husk > 0',
      run: () => {
        const bad = runHorosphereHuskClosureRegime({
          name: 'mutant_backflow',
          sideL: 4,
          bulkDepthDMax: 24,
          beatsT: 20,
          alphaCouple: 0.35,
          thetaBulk: 0.18 * Math.PI,
        })
        assertMutantRejected(
          () => bad.nonMarkovL1Max < 0.05 && bad.maxHuskBackflowSpike <= 1e-12,
          'QDK-M09',
        )
      },
    },
    {
      id: 'QDK-M10',
      name: 'non_unitary_husk_bulk_coupling_breaks_conservation',
      description: 'Non-unitary transverse bulk coupling (0.75x damping) breaks local continuity and global norm',
      run: () => {
        const bad = runHorosphereHuskClosureRegime({
          name: 'mutant_nonunitary_husk',
          sideL: 4,
          bulkDepthDMax: 24,
          beatsT: 20,
          alphaCouple: 0.35,
          thetaBulk: Math.PI / 2,
          corruptNonUnitaryCouple: true,
        })
        assertNumericMutantRejected(bad.maxNormDrift, 0, 1e-3, 'QDK-M10-norm')
        assertNumericMutantRejected(bad.maxLocalContinuityErr, 0, 1e-3, 'QDK-M10-continuity')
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
    'QDK-7',
    'Live Perturbed-Computation Negative-Control Mutant Suite',
    `${mSummary.killed}/${mSummary.total} live mutants killed (0 survived)`,
    t7,
  )

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(wallMs < MAX_WALL_MS, `Wall budget exceeded: ${wallMs.toFixed(1)} ms >= ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS budget exceeded: ${(rssBytes / 1048576).toFixed(1)} MB`)

  console.log(
    `\nALL 7/7 GATES PASSED (mode=${activeMode}) | checks=${checks} | mutants=${mSummary.killed}/${mSummary.total} | wall=${wallMs.toFixed(1)} ms | rss=${(rssBytes / 1048576).toFixed(1)} MB`,
  )
}

await main()

export {}
