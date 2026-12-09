// =================================================================================================
// FAIL-CLOSED MUTATED VERIFICATION SUITE: DYNAMICAL 3D/4D ENTANGLEMENT, ER = EPR BULK-CHORD
// SWAPPING, EXACT Z[zeta_9][1/6] QUTRIT TELEPORTATION, AND LOOPHOLE-FREE BELL TRANSPORT
// =================================================================================================
//
// Strictly deterministic (zero Math.random), < 12 s wall time, < 256 MB RSS.
// Runs 8 fail-closed gates covering live TS physics, exact O^+(4,1; Z) horosphere orbits,
// exact Z[zeta_9][1/6] qutrit protocols, AME(4, 3) + CKW + no-signaling, Rust JSON cross-parity,
// zero-CDN HTML playground vm.Script + hygiene audit, Lean 4.35.0 static hygiene + private leak
// audit, and 10/10 live perturbed-computation mutants killed via runMutantSuite.
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Script, createContext } from 'node:vm'
import {
  CGLMP3_MAX_ENTANGLED,
  CGLMP3_QUANTUM_MAX,
  CYC9_ONE,
  CYC9_ZERO,
  TSIRELSON_CHSH,
  auditAme43AndCkwMonogamy,
  auditBareUIsotropicDilution,
  auditExactEntanglementSwappingAndDelayedChoice,
  auditExactQutritSuperdenseCoding,
  auditExactQutritTeleportation,
  auditExhaustiveLhvCeilings,
  auditHyperbolicBulkChords,
  auditPartialTraceNoSignaling,
  buildExactQutritBellDisentangler,
  cyc9Add,
  cyc9Conj,
  cyc9Eq,
  cyc9Mul,
  eberhardJAnalytic,
  evaluateEberhardFromEvolvedState,
  lorentzForm5,
  reflect5,
  runDynamicalTransportBenchmark,
  runFullEntanglementAndErEprSuite,
  type Complex64,
  type Vec5Big,
} from '@/code/physics/dynamical-entanglement-and-er-epr'
import {
  assertMutantRejected,
  assertNumericMutantRejected,
  runMutantSuite,
  type MutantCase,
} from '@/code/verify/mutant'

const START_MS = performance.now()
const MAX_WALL_MS = 12_000
const MAX_RSS_BYTES = 256 * 1024 * 1024

const THIS_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_PATH), '../..')
const TS_ENGINE_PATH = resolve(REPO_ROOT, 'code/physics/dynamical-entanglement-and-er-epr.ts')
const RUST_DIR = resolve(REPO_ROOT, 'code/compute/physics/dynamical-entanglement-er-epr-rust')
const RUST_CARGO = resolve(RUST_DIR, 'Cargo.toml')
const RUST_MAIN = resolve(RUST_DIR, 'src/main.rs')
const RUST_SMOKE_JSON = resolve(RUST_DIR, 'results-smoke.json')
const RUST_FULL_JSON = resolve(RUST_DIR, 'results-full.json')
const PLAYGROUND_PATH = resolve(REPO_ROOT, 'view/entanglement-er-epr-playground.html')
const LEAN_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/DynamicalEntanglementAndEREPR.lean')
const NOTE_PATH = resolve(REPO_ROOT, 'note/dynamical-entanglement-and-er-epr.md')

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

function logGate(id: string, title: string, detail: string, t0: number): void {
  const ms = (performance.now() - t0).toFixed(1)
  console.log(`[PASS] ${id} (${ms} ms): ${title}`)
  console.log(`       ${detail}`)
}

async function main(): Promise<void> {
  // ===============================================================================================
  // GATE 1: LHV CEILINGS, BARE-U 1/12 & 1/24 DILUTION WALL, AND LIVE 3D/4D DYNAMICAL TRANSPORT
  // ===============================================================================================
  const t1 = performance.now()
  const full = runFullEntanglementAndErEprSuite()

  assert(full.lhvCeilings.chshStrategiesTested === 16, '16 CHSH deterministic strategies')
  assert(full.lhvCeilings.chshMaxLhv === 2, 'CHSH classical LHV ceiling == 2')
  assert(full.lhvCeilings.cglmp3StrategiesTested === 81, '81 CGLMP_3 deterministic strategies')
  assert(full.lhvCeilings.cglmp3MaxLhv === 2, 'CGLMP_3 classical LHV ceiling == 2')

  assertClose(full.bareUDilution.chsh12, 1.700197410588515, 1e-6, 'Bare-U 1/12 CHSH')
  assertClose(full.bareUDilution.chsh24, 1.841716019313796, 1e-6, 'Bare-U 1/24 CHSH')
  assert(full.bareUDilution.eberhard12 < 0, 'Bare-U 1/12 Eberhard J < 0')
  assert(full.bareUDilution.eberhard24 < 0, 'Bare-U 1/24 Eberhard J < 0')
  assert(full.bareUDilution.cglmp3_12 < 2 && full.bareUDilution.cglmp3_24 < 2, 'Bare-U CGLMP_3 < 2')

  // Exact closed-form Eberhard POVM identity check (< 1e-12 across guided, low-eta r=0.1, and 1/24)
  for (const [eta, vis, r, expectPositive] of [
    [0.9834, 0.9954, 0.25, true],
    [0.70, 1.0, 0.10, true],
    [1 / 24, 1.0, 0.25, false],
    [0.9834, 0.25, 0.25, false],
  ] as const) {
    const z: Complex64 = { re: 0, im: 0 }
    const norm2 = 1 + r * r
    const rho: Complex64[][] = [
      [{ re: 1 / norm2, im: 0 }, z, z, { re: (vis * r) / norm2, im: 0 }],
      [z, z, z, z],
      [z, z, z, z],
      [{ re: (vis * r) / norm2, im: 0 }, z, z, { re: (r * r) / norm2, im: 0 }],
    ]
    const jPovm = evaluateEberhardFromEvolvedState(rho, eta, eta, r)
    const jAnalytic = eberhardJAnalytic(eta, vis, r)
    assertClose(jAnalytic, jPovm, 1e-12, `Exact Eberhard POVM parity eta=${eta} V=${vis} r=${r}`)
    assert(
      expectPositive ? jPovm > 0 : jPovm < 0,
      `Eberhard sign eta=${eta} V=${vis} r=${r}: got ${jPovm}`,
    )
  }

  // Live 3D {4,3,4} & 4D D_4 three-regime verification
  for (const [label, ung, gui, dep] of [
    ['3D {4,3,4}', full.transport3DUnguided, full.transport3DGuided, full.transport3DDephased],
    ['4D D_4', full.transport4DUnguided, full.transport4DGuided, full.transport4DDephased],
  ] as const) {
    assert(ung.maxNormDrift < 1e-13, `${label} unguided norm drift`)
    assert(ung.lightConeViolation === 0, `${label} unguided exact c=1 light cone`)
    assert(!ung.clearsBell && ung.chshZX < 2 && ung.eberhardJ < 0, `${label} unguided fails Bell`)

    assert(gui.maxNormDrift < 1e-13, `${label} guided norm drift`)
    assert(gui.lightConeViolation === 0, `${label} guided exact c=1 light cone`)
    assert(gui.maxAnalyzerUnitErr < 1e-14, `${label} local analyzer gates exact unitary`)
    assert(gui.arrivalEtaA > 0.90 && gui.arrivalEtaB > 0.90, `${label} guided eta > 0.90`)
    assert(gui.dynamicVisibility > 0.99 && gui.dynamicVisibility < 1.0, `${label} dynamic detuned visibility`)
    assert(gui.chshZX > 2.65 && gui.chshXY > 2.65, `${label} guided CHSH > 2.65`)
    assert(gui.eberhardJ > 0.04, `${label} guided loophole-free Eberhard J > 0`)
    assert(gui.cglmp3MaxEntangled > 2.65 && gui.cglmp3Tilted > 2.65, `${label} guided CGLMP_3 > 2.65`)
    assert(gui.clearsBell, `${label} guided clears all Bell gates`)

    assert(!dep.clearsBell && dep.chshZX < 2 && dep.chshXY < 2 && dep.eberhardJ < 0, `${label} dephased fails`)
    assert(dep.cglmp3MaxEntangled < 2 && dep.cglmp3Tilted < 2, `${label} dephased CGLMP_3 < 2`)
  }
  logGate(
    'DEER-1',
    'LHV Ceilings, Bare-U 1/12 & 1/24 Dilution Wall, and 3D/4D Dynamical Bell Transport',
    `3D guided eta=${full.transport3DGuided.arrivalEtaA.toFixed(4)} S_ZX=${full.transport3DGuided.chshZX.toFixed(4)} J=${full.transport3DGuided.eberhardJ.toFixed(4)} I3=${full.transport3DGuided.cglmp3Tilted.toFixed(4)}; 4D guided eta=${full.transport4DGuided.arrivalEtaA.toFixed(4)} S_ZX=${full.transport4DGuided.chshZX.toFixed(4)} I3=${full.transport4DGuided.cglmp3Tilted.toFixed(4)}`,
    t1,
  )

  // ===============================================================================================
  // GATE 2: EXACT O^+(4,1; Z) {3,4,3,4} ER = EPR BULK CHORD GEOMETRY & CUSP SHELLS
  // ===============================================================================================
  const t2 = performance.now()
  assert(full.bulkChords.cuspIdealFixedByMirrors, 'Parabolic horosphere mirrors fix ideal cusp')
  assert(full.bulkChords.cellStepCoshExact === 3, 'Adjacent 24-cell cosh(d_cell) == 3')
  assert(full.bulkChords.cuspLowerBoundHolds, 'Cusp shell lower bound N_D >= 18^D')
  assert(full.bulkChords.samples.length === 8, '8 bulk-chord separation samples')
  for (const s of full.bulkChords.samples) {
    assert(s.closedFormExact, `Exact closed form T^${s.k} c_0 = (8k^2, 4k, 0, 0, 8k^2+1)`)
    assert(s.hyperboloidInvariant, `Hyperboloid invariant B = -1 at k=${s.k}`)
    assert(s.exactNegInner === 8n * BigInt(s.k) * BigInt(s.k) + 1n, `-B = 8k^2 + 1 at k=${s.k}`)
  }
  const sLast = full.bulkChords.samples[full.bulkChords.samples.length - 1]!
  assert(sLast.compressionRatio > 20, `R=256 bulk chord compression > 20x (${sLast.compressionRatio})`)
  logGate(
    'DEER-2',
    'Exact O^+(4,1; Z) Horosphere Orbits and O(log R) Bulk Chord Dominance',
    `R=${sLast.huskMirrorsR} -> d_H=${sLast.exactHyperbolicChord.toFixed(4)} (${sLast.compressionRatio.toFixed(2)}x shorter), cusp shells N_D >= 18^D verified`,
    t2,
  )

  // ===============================================================================================
  // GATE 3: EXACT Z[zeta_9][1/6] QUTRIT TELEPORTATION, SUPERDENSE, SWAPPING & DELAYED CHOICE
  // ===============================================================================================
  const t3 = performance.now()
  assert(full.teleportation.allEntriesInZeta9SixthRing, 'Teleportation stays in Z[zeta_9][1/6]')
  assert(full.teleportation.bellBasisOrthonormalExact, '9 qutrit Bell states exact orthonormal')
  assert(full.teleportation.outcomesVerified === 9, 'All 9 Bell outcomes checked')
  assert(full.teleportation.allNineBranchesExactRecovery, '9/9 exact teleportation recovery (0 error)')
  assert(full.teleportation.allNineBranchProbOneNinth, 'All 9 branches exact probability 1/9')
  assert(full.teleportation.uncorrectedReducedMatrixEqualsI3Over3, 'Uncorrected Bob state == I_3/3')

  assert(full.superdense.allEntriesInZeta9SixthRing, 'Superdense coding stays in Z[zeta_9][1/6]')
  assert(full.superdense.bellDisentanglerUnitaryExact, '9x9 U_Bell exact unitary in Z[zeta_9][1/6]')
  assert(full.superdense.pairsDecodedExact === 9, '9/9 exact orthogonal qutrit superdense decoding')

  const sw = full.swappingAndDelayedChoice
  assert(sw.allEntriesInZeta9SixthRing, 'Swapping stays in Z[zeta_9][1/6]')
  assert(sw.unconditionalRhoABEqualsI9Over9Exact, 'Unconditional rho_AB == I_9/9 (separable)')
  assert(sw.unconditionalMutualInfoBits === 0, 'Unconditional I(A:B) == 0')
  assertClose(sw.unconditionalCglmp3, 0, 1e-12, 'Unconditional CGLMP_3 == 0')
  assert(sw.allNineSwapBranchesMaximallyEntangledExact, 'All 9 post-swap branches maximally entangled')
  assertClose(sw.conditionalCglmp3Min, CGLMP3_MAX_ENTANGLED, 1e-12, 'Conditional CGLMP_3 min')
  assertClose(sw.conditionalCglmp3Max, CGLMP3_MAX_ENTANGLED, 1e-12, 'Conditional CGLMP_3 max')
  assertClose(sw.conditionalQubitChsh, TSIRELSON_CHSH, 1e-12, 'Conditional qubit CHSH == 2 sqrt 2')
  assert(sw.delayedChoiceExactCyc9OrderDiffs === 0, 'Delayed-choice exact Cyc9 order diffs == 0')
  assert(sw.delayedChoiceMaxProbTableDiff < 1e-15, 'Delayed-choice 81-entry prob diff < 1e-15')
  assert(sw.delayedChoiceMarginalABMaxDrift < 1e-15, 'Delayed-choice marginal AB drift < 1e-15')
  logGate(
    'DEER-3',
    'Exact Z[zeta_9][1/6] Qutrit Teleportation, Superdense Coding, Swapping, and Delayed Choice',
    `9/9 teleportation & superdense exact, uncond rho_AB=I_9/9, cond CGLMP_3=${sw.conditionalCglmp3Min.toFixed(4)}, delayed-choice diff=${sw.delayedChoiceMaxProbTableDiff.toExponential(2)}`,
    t3,
  )

  // ===============================================================================================
  // GATE 4: AME(4, 3), CKW MONOGAMY & STRICT PARTIAL-TRACE NO-SIGNALING
  // ===============================================================================================
  const t4 = performance.now()
  const am = full.ame43AndMonogamy
  assert(am.ame43InZeta9SixthRing && am.ame43ExactUnitNorm, 'AME(4,3) unit norm in Z[zeta_9][1/6]')
  assert(am.ame43AllThreeCutsMaximallyMixedExact, 'AME(4,3) all 3 balanced 2-vs-2 cuts exact I_9/9')
  for (const hBits of am.ame43CutEntropyBits) {
    assertClose(hBits, Math.log2(9), 1e-12, 'AME(4,3) cut entropy = 2 log2 3')
  }
  assertClose(am.ckwGhZ.tau3, 1, 1e-12, 'GHZ tau_3 == 1')
  assertClose(am.ckwGhZ.tauAB, 0, 1e-12, 'GHZ tau_AB == 0')
  assertClose(am.ckwW.tauAB, 4 / 9, 1e-12, 'W tau_AB == 4/9')
  assertClose(am.ckwW.tauAC, 4 / 9, 1e-12, 'W tau_AC == 4/9')
  assertClose(am.ckwW.tauABC, 8 / 9, 1e-12, 'W tau_ABC == 8/9')
  assertClose(am.ckwW.tau3, 0, 1e-12, 'W saturates CKW tau_3 == 0')
  assertClose(am.ckwBellProd.tauAB, 1, 1e-12, 'Bell x |0> tau_AB == 1')
  assertClose(am.ckwBellProd.tauAC, 0, 1e-12, 'Bell x |0> tau_AC == 0')
  assert(am.ckwSweepAllSatisfyMonogamy && am.ckwMinSlack >= -1e-12, 'CKW 25-point sweep passes')

  const ns = full.noSignaling
  assert(ns.anglesTested === 36, '36 no-signaling analyzer angles')
  assert(ns.maxFloat64QubitBobDrift < 1e-15, `Qubit Bob drift < 1e-15 (${ns.maxFloat64QubitBobDrift})`)
  assert(ns.maxFloat64QutritBobDrift < 1e-15, `Qutrit Bob drift < 1e-15 (${ns.maxFloat64QutritBobDrift})`)
  assert(ns.exactCyc9GatesTested === 12 && ns.exactCyc9ZeroDriftAllGates, '12 exact Cyc9 gates 0 drift')
  logGate(
    'DEER-4',
    'AME(4, 3) Maximal Bipartite Entanglement, CKW Monogamy, and 36-Angle No-Signaling',
    `AME(4,3) 3/3 cuts = I_9/9 (S=${am.ame43CutEntropyBits[0].toFixed(4)} bits), CKW 25/25 pass, no-signaling max drift=${ns.maxFloat64QubitBobDrift.toExponential(2)}`,
    t4,
  )

  // ===============================================================================================
  // GATE 5: RUST ZERO-DEPENDENCY CRATE & RESULTS-SMOKE / RESULTS-FULL CROSS-PARITY
  // ===============================================================================================
  const t5 = performance.now()
  assert(existsSync(RUST_CARGO), 'Rust Cargo.toml exists')
  assert(existsSync(RUST_MAIN), 'Rust src/main.rs exists')
  assert(existsSync(RUST_SMOKE_JSON), 'Rust results-smoke.json exists')
  assert(existsSync(RUST_FULL_JSON), 'Rust results-full.json exists')

  const cargoText = readFileSync(RUST_CARGO, 'utf8')
  const depsMatch = cargoText.match(/\[dependencies\]([\s\S]*?)(?:\n\[|$)/)
  assert(depsMatch !== null && depsMatch[1]!.trim() === '', 'Rust Cargo.toml has empty [dependencies]')
  const rustSrc = readFileSync(RUST_MAIN, 'utf8')
  assert(rustSrc.includes('#![forbid(unsafe_code)]'), 'Rust forbids unsafe_code')
  assert(!/\bunsafe\s*\{/.test(rustSrc), 'Rust contains 0 unsafe blocks')

  const rustSmoke = JSON.parse(readFileSync(RUST_SMOKE_JSON, 'utf8'))
  const rustFull = JSON.parse(readFileSync(RUST_FULL_JSON, 'utf8'))
  assert(rustSmoke.mode === 'smoke' && rustFull.mode === 'full', 'Rust modes smoke & full')
  assert(rustFull.elapsedMs < 4000, `Rust full elapsed < 4000 ms (${rustFull.elapsedMs})`)

  for (const rj of [rustSmoke, rustFull]) {
    assert(rj.lhvCeilings.chshMaxLhv === 2 && rj.lhvCeilings.cglmp3MaxLhv === 2, 'Rust LHV ceilings')
    assertClose(rj.bareUDilution.chsh12, full.bareUDilution.chsh12, 1e-12, 'Rust/TS bare 1/12 CHSH')
    assertClose(rj.bareUDilution.chsh24, full.bareUDilution.chsh24, 1e-12, 'Rust/TS bare 1/24 CHSH')
    assertClose(rj.bareUDilution.eberhard24, full.bareUDilution.eberhard24, 1e-12, 'Rust/TS bare 1/24 Eberhard')
    assertClose(rj.transport3DGuided.arrivalEtaA, full.transport3DGuided.arrivalEtaA, 1e-12, 'Rust/TS 3D eta')
    assertClose(rj.transport3DGuided.chshZX, full.transport3DGuided.chshZX, 1e-12, 'Rust/TS 3D CHSH_ZX')
    assertClose(rj.transport3DGuided.eberhardJ, full.transport3DGuided.eberhardJ, 1e-12, 'Rust/TS 3D Eberhard')
    assertClose(rj.transport3DGuided.cglmp3Tilted, full.transport3DGuided.cglmp3Tilted, 1e-12, 'Rust/TS 3D CGLMP3')
    assertClose(rj.transport4DGuided.arrivalEtaA, full.transport4DGuided.arrivalEtaA, 1e-12, 'Rust/TS 4D eta')
    assertClose(rj.transport4DGuided.chshZX, full.transport4DGuided.chshZX, 1e-12, 'Rust/TS 4D CHSH_ZX')
    assertClose(rj.transport4DGuided.eberhardJ, full.transport4DGuided.eberhardJ, 1e-12, 'Rust/TS 4D Eberhard')
    assertClose(rj.transport4DGuided.cglmp3Tilted, full.transport4DGuided.cglmp3Tilted, 1e-12, 'Rust/TS 4D CGLMP3')
    assert(rj.teleportation.allNineBranchesExactRecovery === true, 'Rust teleportation 9/9')
    assert(rj.superdense.pairsDecodedExact === 9, 'Rust superdense 9/9')
    assert(rj.swappingAndDelayedChoice.delayedChoiceExactCyc9OrderDiffs === 0, 'Rust delayed choice 0 diffs')
    assertClose(rj.swappingAndDelayedChoice.conditionalCglmp3Min, CGLMP3_MAX_ENTANGLED, 1e-12, 'Rust swap CGLMP3')
    assert(rj.ame43AndMonogamy.ame43AllThreeCutsMaximallyMixedExact === true, 'Rust AME(4,3) 3/3 cuts')
    assert(rj.noSignaling.exactCyc9ZeroDriftAllGates === true, 'Rust exact Cyc9 no-signaling')
    assert(rj.noSignaling.maxFloat64QubitBobDrift < 1e-14, 'Rust f64 qubit no-signaling')
  }
  logGate(
    'DEER-5',
    'Zero-Dependency Rust Crate and Smoke/Full Cross-Parity (< 1e-12)',
    `Rust full=${rustFull.elapsedMs.toFixed(2)} ms, 0 deps, 0 unsafe, exact TS/Rust parity across 3D/4D transport & exact Cyc9`,
    t5,
  )

  // ===============================================================================================
  // GATE 6: STANDALONE ZERO-CDN BROWSER PLAYGROUND LIVE EXECUTION (vm.Script + MOCK DOM + HYGIENE)
  // ===============================================================================================
  const t6 = performance.now()
  assert(existsSync(PLAYGROUND_PATH), 'Playground HTML exists')
  const html = readFileSync(PLAYGROUND_PATH, 'utf8')
  assert(html.includes('#18181b'), 'Playground uses dark-zinc #18181b palette')
  assert(!/https?:\/\//i.test(html), 'Playground has ZERO external http(s) URLs')
  assert(!/Math\.random/.test(html), 'Playground has ZERO Math.random calls')
  assert(!/\bREGIMES\b/.test(html), 'Playground has ZERO static REGIMES lookup table')
  assert(!/'0\.000000'/.test(html) && !/"0\.000000"/.test(html), 'Playground has ZERO hardcoded 0.000000 literals')
  assert(html.includes('thetaSlider'), 'Playground has Alice polarizer angle slider')
  assert(html.includes('btnSwapTrigger'), 'Playground has live entanglement swap trigger')
  assert(html.includes('btnOrderAB') && html.includes('btnOrderCD'), 'Playground has delayed-choice order toggles')
  assert(
    html.includes('btnGuided') &&
      html.includes('btnUnguided') &&
      html.includes('btnDiluted') &&
      html.includes('btnDephased'),
    'Playground has all 4 live regime toggles (guided, unguided, diluted, dephased)',
  )

  const scriptMatches = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)]
  assert(scriptMatches.length >= 1, 'Playground contains inline <script>')

  // Build real mock DOM + mock 2D canvas context to execute the playground LIVE
  type Listener = (ev?: { target?: { value?: string } }) => void
  interface MockEl {
    id: string
    textContent: string
    className: string
    innerHTML: string
    value: string
    width: number
    height: number
    children: MockEl[]
    listeners: Record<string, Listener[]>
    addEventListener: (ev: string, fn: Listener) => void
    click: () => void
    appendChild: (child: MockEl) => MockEl
    getBoundingClientRect: () => { width: number; height: number }
    getContext: () => Record<string, unknown>
  }
  const elements = new Map<string, MockEl>()
  const makeMockCtx = (): Record<string, unknown> => ({
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    font: '',
    textAlign: 'left',
    setTransform: () => undefined,
    fillRect: () => undefined,
    beginPath: () => undefined,
    moveTo: () => undefined,
    lineTo: () => undefined,
    quadraticCurveTo: () => undefined,
    arc: () => undefined,
    stroke: () => undefined,
    fill: () => undefined,
    setLineDash: () => undefined,
    fillText: () => undefined,
  })
  const makeMockEl = (id = ''): MockEl => {
    const el: MockEl = {
      id,
      textContent: '',
      className: '',
      innerHTML: '',
      value: '45',
      width: 600,
      height: 300,
      children: [],
      listeners: {},
      addEventListener(ev: string, fn: Listener) {
        if (!this.listeners[ev]) this.listeners[ev] = []
        this.listeners[ev]!.push(fn)
      },
      click() {
        for (const fn of this.listeners['click'] ?? []) fn({})
      },
      appendChild(child: MockEl) {
        this.children.push(child)
        if (child.id) elements.set(child.id, child)
        return child
      },
      getBoundingClientRect: () => ({ width: 600, height: 300 }),
      getContext: makeMockCtx,
    }
    if (id) elements.set(id, el)
    return el
  }
  const mockDocument = {
    getElementById(id: string): MockEl {
      let el = elements.get(id)
      if (!el) el = makeMockEl(id)
      return el
    },
    createElement(_tag: string): MockEl {
      return makeMockEl('')
    },
  }
  const mockWindow = {
    devicePixelRatio: 1,
    addEventListener: () => undefined,
    requestAnimationFrame: undefined,
  }
  const vmCtx = createContext({
    document: mockDocument,
    window: mockWindow,
    Math,
    Number,
    BigInt,
    Float64Array,
    Array,
    Object,
    String,
    Boolean,
  })

  for (let i = 0; i < scriptMatches.length; i++) {
    const code = scriptMatches[i]![1]!
    const script = new Script(code, { filename: `entanglement-er-epr-playground.inline.${i}.js` })
    script.runInContext(vmCtx)
  }

  // Test ALL 4 live regime buttons: check real numbers AND exact curve-vs-card parity at theta=45 deg!
  const regimeChecks: readonly [string, boolean][] = [
    ['btnGuided', true],
    ['btnUnguided', false],
    ['btnDiluted', false],
    ['btnDephased', false],
  ]
  const regimeReports: string[] = []
  for (const [btnId, expectClears] of regimeChecks) {
    const tReg = performance.now()
    mockDocument.getElementById(btnId).click()
    const dtReg = performance.now() - tReg
    assert(dtReg < 250, `Playground live ${btnId} ran in ${dtReg.toFixed(1)} ms >= 250 ms`)
    const sCard = Number(mockDocument.getElementById('mChsh').textContent)
    const ebCard = Number(mockDocument.getElementById('mEb').textContent)
    const etaCard = Number(mockDocument.getElementById('mEta').textContent)
    const curveTxt = mockDocument.getElementById('curveReadout').textContent
    const curveMatch = curveTxt.match(/=\s*([0-9.]+)/)
    assert(curveMatch !== null, `Playground ${btnId} curveReadout has number (${curveTxt})`)
    const sCurve = Number(curveMatch[1])
    assertClose(sCurve, sCard, 1e-4, `Playground ${btnId} curve S(45 deg) == mChsh card`)
    if (expectClears) {
      assert(sCard > 2.5 && ebCard > 0.03 && etaCard > 0.9, `Playground ${btnId} clears Bell live`)
    } else {
      assert(sCard < 2.0 && ebCard < 0, `Playground ${btnId} fails Bell live (S=${sCard}, J=${ebCard})`)
    }
    assert(
      mockDocument.getElementById('bobDrift').textContent === '0.000000',
      `Playground ${btnId} live Bob drift == 0.000000`,
    )
    regimeReports.push(`${btnId}:S=${sCard.toFixed(3)}`)
  }

  // Test live 81D BigInt entanglement swapping & Wheeler delayed-choice controls
  mockDocument.getElementById('out_1_2').click()
  assert(
    mockDocument.getElementById('mSwapState').textContent === '|Psi_1,1>',
    'Playground live swap branch (1,2) -> |Psi_1,1>',
  )
  assertClose(
    Number(mockDocument.getElementById('mSwapCglmp').textContent),
    CGLMP3_MAX_ENTANGLED,
    1e-4,
    'Playground live swapped CGLMP_3',
  )
  assert(
    mockDocument.getElementById('mOrderDiff').textContent === '0.000000',
    'Playground live 81D BigInt delayed-choice diff == 0.000000',
  )
  assert(
    mockDocument.getElementById('mUncondI').textContent === '0.000000',
    'Playground live 81D BigInt unconditional I(A:B) == 0.000000',
  )
  mockDocument.getElementById('btnUncond').click()
  assert(
    mockDocument.getElementById('mSwapState').textContent === 'I_9 / 9' &&
      mockDocument.getElementById('mSwapCglmp').textContent === '0.0000',
    'Playground live unconditional view rho_AB = I_9/9, CGLMP_3 = 0',
  )
  mockDocument.getElementById('btnOrderCD').click()
  mockDocument.getElementById('btnOrderAB').click()

  logGate(
    'DEER-6',
    'Standalone Zero-CDN Playground Live vm.Script + Mock DOM Execution (0 Static Tables)',
    `4/4 live regimes verified (${regimeReports.join(', ')}), curve == mChsh exact, live 81D BigInt swap & order-diff verified`,
    t6,
  )

  // ===============================================================================================
  // GATE 7: LEAN 4.35.0 STATIC HYGIENE & OPEN-SOURCE PRIVATE LEAK AUDIT
  // ===============================================================================================
  const t7 = performance.now()
  assert(existsSync(LEAN_PATH), 'Lean proof module exists')
  const leanRaw = readFileSync(LEAN_PATH, 'utf8')
  const leanLines = leanRaw.split('\n')
  assert(leanLines[0]?.trim() === 'module', 'Lean line 1 is `module`')
  assert(leanRaw.includes('Scope:'), 'Lean docstring includes Scope:')
  assert(leanRaw.includes('Does not prove:'), 'Lean docstring includes Does not prove:')
  assert(leanRaw.includes('set_option autoImplicit false'), 'Lean sets autoImplicit false')
  assert(leanRaw.includes('@[expose] public section'), 'Lean uses @[expose] public section')

  const stripLeanComments = (src: string): string =>
    src.replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '')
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
    'thm_deer_partial_trace_no_signaling_exact',
    'thm_deer_chsh_lhv_bound_vs_tsirelson_and_dilution_wall',
    'thm_deer_exact_cyclotomic_qutrit_teleportation_and_swap',
    'thm_deer_ame43_maximal_bipartite_entanglement_and_monogamy',
    'thm_deer_hyperbolic_bulk_chord_log_vs_husk_linear',
  ]
  assert(
    publicTheorems.length === 5 &&
      expectedTheorems.every((t) => publicTheorems.includes(t)),
    `Lean declares exact 5 headline theorems (got ${publicTheorems.join(', ')})`,
  )

  // Open-source private-path / leak scan across all module artifacts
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
    PLAYGROUND_PATH,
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
  logGate(
    'DEER-7',
    'Lean 4.35.0 Grade-A Static Hygiene (5 Headlines) and Open-Source Leak Scan',
    `5/5 headline theorems, 0 sorry/axiom/lemma/native_decide, 0 private leaks across ${filesToScan.length} files`,
    t7,
  )

  // ===============================================================================================
  // GATE 8: 10/10 LIVE PERTURBED-COMPUTATION MUTANTS KILLED VIA runMutantSuite
  // ===============================================================================================
  const t8 = performance.now()
  const mutants: readonly MutantCase[] = [
    {
      id: 'M01',
      name: 'omitted-feed-forward-teleportation',
      description: 'Omitting c=1 Pauli-Weyl correction fails exact qutrit teleportation recovery',
      run: () => {
        const res = auditExactQutritTeleportation(undefined, true)
        assertMutantRejected(() => res.allNineBranchesExactRecovery, 'M01')
      },
    },
    {
      id: 'M02',
      name: 'non-unitary-alice-breaks-no-signaling',
      description: 'Non-unitary Alice operator breaks Bob partial-trace invariance in both f64 and Cyc9',
      run: () => {
        const res = auditPartialTraceNoSignaling(12, true)
        assertNumericMutantRejected(res.maxFloat64QubitBobDrift, 0, 1e-6, 'M02-f64')
        assertMutantRejected(() => res.exactCyc9ZeroDriftAllGates, 'M02-cyc9')
      },
    },
    {
      id: 'M03',
      name: 'coupled-non-unitary-swap-breaks-delayed-choice',
      description: 'Non-unitary coupled (C,D) operator breaks delayed-choice order independence',
      run: () => {
        const res = auditExactEntanglementSwappingAndDelayedChoice(true)
        assertNumericMutantRejected(res.delayedChoiceMaxProbTableDiff, 0, 1e-4, 'M03')
      },
    },
    {
      id: 'M04',
      name: 'corrupted-ame43-loses-maximal-cuts',
      description: 'Degenerate linear map (i+j, i+j) destroys AME(4,3) balanced 2-vs-2 maximal mixing',
      run: () => {
        const res = auditAme43AndCkwMonogamy(true)
        assertMutantRejected(() => res.ame43AllThreeCutsMaximallyMixedExact, 'M04')
      },
    },
    {
      id: 'M05',
      name: 'bare-u-isotropic-dilution-fails-bell',
      description: 'Unmodified 0-link bare U 1/24 dilution fails loophole-free CHSH and Eberhard',
      run: () => {
        const res = auditBareUIsotropicDilution()
        assertMutantRejected(() => res.chsh24 > 2 && res.eberhard24 > 0, 'M05')
      },
    },
    {
      id: 'M06',
      name: 'dephased-3d-channel-fails-bell',
      description: 'Dephased V=0.25 3D {4,3,4} channel drops CHSH and CGLMP_3 below 2',
      run: () => {
        const res = runDynamicalTransportBenchmark({
          lattice: '3D_434',
          regime: 'dephased_control',
          dephaseV: 0.25,
        })
        assertMutantRejected(() => res.clearsBell, 'M06')
      },
    },
    {
      id: 'M07',
      name: 'dephased-4d-channel-fails-bell',
      description: 'Dephased V=0.25 4D D_4 channel drops CHSH, Eberhard, and CGLMP_3 below bounds',
      run: () => {
        const res = runDynamicalTransportBenchmark({
          lattice: '4D_D4',
          regime: 'dephased_control',
          dephaseV: 0.25,
        })
        assertMutantRejected(() => res.clearsBell, 'M07')
      },
    },
    {
      id: 'M08',
      name: 'high-leakage-4d-waveguide-loses-bell',
      description: 'Raising transverse waveguide leakage to 0.55 rad collapses 4D eta and kills Bell',
      run: () => {
        const res = runDynamicalTransportBenchmark({
          lattice: '4D_D4',
          regime: 'guided_flux_tube',
          thetaLeak: 0.55,
        })
        assertMutantRejected(() => res.arrivalEtaA > 0.8 && res.clearsBell, 'M08')
      },
    },
    {
      id: 'M09',
      name: 'broken-parabolic-orbit-loses-closed-form',
      description: 'Single-mirror reflection F_0 alone breaks parabolic closed form (8k^2, 4k, 0, 0, 8k^2+1)',
      run: () => {
        const c0: Vec5Big = [0n, 0n, 0n, 0n, 1n]
        const n0: Vec5Big = [1n, 1n, 0n, 0n, 1n]
        const mutated = reflect5(n0, c0)
        const expected: Vec5Big = [8n, 4n, 0n, 0n, 9n]
        assertMutantRejected(
          () =>
            mutated[0] === expected[0] &&
            mutated[4] === expected[4] &&
            lorentzForm5(mutated, c0) === -9n,
          'M09',
        )
      },
    },
    {
      id: 'M10',
      name: 'corrupted-bell-disentangler-breaks-unitarity',
      description: 'Perturbing entry (0,0) of 9x9 U_Bell breaks exact Z[zeta_9][1/6] unitarity',
      run: () => {
        const uBell = buildExactQutritBellDisentangler()
        uBell[0]![0] = CYC9_ZERO
        let unitary = true
        for (let i = 0; i < 9; i++) {
          for (let j = 0; j < 9; j++) {
            let acc = CYC9_ZERO
            for (let k = 0; k < 9; k++) {
              acc = cyc9Add(acc, cyc9Mul(cyc9Conj(uBell[k]![i]!), uBell[k]![j]!))
            }
            if (!cyc9Eq(acc, i === j ? CYC9_ONE : CYC9_ZERO)) unitary = false
          }
        }
        assertMutantRejected(() => unitary, 'M10')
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
      .join('; ')})`,
  )
  logGate(
    'DEER-8',
    'Live Perturbed-Computation Negative-Control Mutant Suite',
    `${mSummary.killed}/${mSummary.total} mutants killed (0 survived)`,
    t8,
  )

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(wallMs < MAX_WALL_MS, `Wall budget exceeded: ${wallMs.toFixed(1)} ms >= ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS budget exceeded: ${(rssBytes / 1048576).toFixed(1)} MB`)
  console.log(
    `\nALL 8 GATES PASSED | checks=${checks} | mutants=${mSummary.killed}/${mSummary.total} | wall=${wallMs.toFixed(1)} ms | rss=${(rssBytes / 1048576).toFixed(1)} MB | CGLMP3_max=${CGLMP3_QUANTUM_MAX.toFixed(6)}`,
  )
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
