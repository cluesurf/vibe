/**
 * Fail-closed verification suite for Bulk-to-Husk Navigation Patterns and Physical Reality Couplers.
 *
 * Strictly deterministic (zero PRNGs or stochastic calls), < 12 s wall time, < 256 MB RSS.
 * Runs 7 fail-closed gates:
 *   1. Independent live TypeScript execution of all 5 bulk navigation algorithms and all 4 physical couplers
 *   2. Exact cross-language numerical parity against Rust results-smoke.json and results-full.json
 *   3. Standalone zero-CDN HTML playground validation (vm.Script syntax check + zero external URLs)
 *   4. Constructive Lean 4.35.0 static hygiene audit (exact 5 public headline theorems, 0 forbidden tokens)
 *   5. Open-source leak & determinism audit across all deliverables
 *   6. 10/10 live perturbed-computation negative-control mutants killed via runMutantSuite
 *   7. Wall-time (< 12 s) and RSS (< 256 MB) resource budgets
 */

import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import {
  LOG2_18,
  buildWF4Coin24,
  pellPower,
  planDiveTraverseSurface,
  runBulkWarpShadowCoupler,
  runCartierFoataAutopilot,
  runCommutingSlipstreamRouter,
  runFullNavigationSuite,
  runHolographicWedgeCoupler,
  runReversibleLookaheadSurfer,
  runSteeredVsUnguidedWalk,
  runSynchronizerAndNoSignalingAudit,
  runThermodynamicCoolingCoupler,
  runWakeRudderController,
} from '@/code/physics/bulk-husk-navigation'
import {
  assertMutantRejected,
  assertNumericMutantRejected,
  runMutantSuite,
  type MutantCase,
} from '@/code/verify/mutant'
import { assertCuratedRustCargoToml } from '@/code/verify/rust-deps'

const tStart = performance.now()
const ROOT = path.resolve(import.meta.dirname, '../..')
const TS_ENGINE = path.join(ROOT, 'code/physics/bulk-husk-navigation.ts')
const RUST_DIR = path.join(ROOT, 'code/compute/physics/bulk-husk-navigation-rust')
const RUST_CARGO = path.join(RUST_DIR, 'Cargo.toml')
const RUST_MAIN = path.join(RUST_DIR, 'src/main.rs')
const RUST_SMOKE = path.join(RUST_DIR, 'results-smoke.json')
const RUST_FULL = path.join(RUST_DIR, 'results-full.json')
const HTML_PLAYGROUND = path.join(ROOT, 'view/bulk-husk-navigation-playground.html')
const LEAN_FILE = path.join(ROOT, 'code/proof/Vibe/BulkHuskNavigation.lean')
const NOTE_FILE = path.join(ROOT, 'note/bulk-husk-navigation.md')

let checks = 0
function check(cond: boolean, msg: string): void {
  checks++
  if (!cond) {
    throw new Error(`FAIL [${checks}]: ${msg}`)
  }
}

function assertClose(a: number, b: number, tol: number, label: string): void {
  check(
    Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= tol,
    `${label}: expected ${b} +/- ${tol}, got ${a} (diff=${Math.abs(a - b)})`,
  )
}

// =================================================================================================
// GATE 1: LIVE INDEPENDENT TS EXECUTION OF ALL 5 NAVIGATION ALGORITHMS & ALL 4 PHYSICAL COUPLERS
// =================================================================================================

for (let d = 0; d <= 8; d++) {
  const pp = pellPower(d)
  check(pp.pellInvariant === 1n, `Pell invariant p_${d}^2 - 2 q_${d}^2 = 1`)
  assertClose(pp.lambdaPow * pp.warpFactor, 1.0, 1e-14, `Pell inverse warp at D=${d}`)
}

const coinAudit = buildWF4Coin24()
check(coinAudit.orthogonalityErr < 1e-14, `W(F_4) 24-port coin orthogonal (${coinAudit.orthogonalityErr})`)

const tsSmoke = runFullNavigationSuite('smoke')
const tsFull = runFullNavigationSuite('full')

// Algorithm 1: Zero-Table Cartier-Foata Geodesic Autopilot
check(tsFull.autopilot.casesChecked === 32, 'Autopilot full runs 32 geodesic pairs')
check(tsFull.autopilot.routingTableEntries === 0, 'Autopilot uses 0 routing tables')
assertClose(tsFull.autopilot.maxStretch, 1.0, 1e-14, 'Autopilot max stretch = 1.0')
assertClose(tsFull.autopilot.meanStretch, 1.0, 1e-14, 'Autopilot mean stretch = 1.0')
check(tsFull.autopilot.allExactMatches, 'Autopilot endpoints match canonically and in Vec5')
check(tsFull.autopilot.allHyperboloidExact, 'All autopilot steps lie on 2 B(v,v) = -2')

// Algorithm 2: Dive-Traverse-Surface Planner & Coherent Focusing Budgeter
check(tsFull.dts.allDtsDominateLargeR, 'DTS bulk arch strictly dominates husk walk for R >= 4')
check(tsFull.dts.allFocusingBudgetsExact, 'DTS focusing budget >= D* log2(18) and dilution <= 18^(-D*)')
const dts4096 = tsFull.dts.rows[tsFull.dts.rows.length - 1]
check(dts4096 !== undefined && dts4096.huskSeparationR === 4096, 'DTS full covers R = 4096')
if (dts4096) {
  check(dts4096.dtsTotalHops === 12 && dts4096.huskWalkHops === 8192, 'R=4096: 12 bulk hops vs 8192 husk hops')
  check(dts4096.cuspShellCount === 2016114n, 'N_5 = 2,016,114 exact cusp shell')
  check(dts4096.minFocusingBitsExact > 20.9, 'R=4096 requires > 20.9 coherent focusing bits')
}
check(tsFull.dts.walkComparison.steeredTargetProb > 0.95, 'Steered geodesic waveguide reaches > 95% target prob')
check(tsFull.dts.walkComparison.unguidedTargetProb < 0.01, 'Unguided 24-port walk disperses < 1% at target')
check(tsFull.dts.walkComparison.focusingGainRatio > 1000, 'Steered waveguide achieves > 1000x focusing gain')
check(tsFull.dts.walkComparison.steeredMaxNormErr < 1e-12, 'Steered walk conserves exact L2 norm')
check(tsFull.dts.walkComparison.unguidedMaxNormErr < 1e-12, 'Unguided walk conserves exact L2 norm')

// Algorithm 3: 60-Square Commuting Slipstream Router
check(tsFull.slipstream.totalSquaresChecked === 60, 'Slipstream router audits all 60 downward commuting squares')
check(tsFull.slipstream.allCrossBank, 'All 60 commuting squares are strictly cross-bank')
check(tsFull.slipstream.allEndpointsExact, 'All 60 commuting detours hit exact endpoint')
check(tsFull.slipstream.allBlockedDocksAvoided, 'All 60 commuting detours avoid blocked intermediate dock')
check(tsFull.slipstream.allHolonomiesClosed, 'All 60 4-cycle holonomies close to identity')
check(tsFull.slipstream.maxExtraHopPenalty === 0, 'Commuting slipstream incurs 0 extra hops')
check(tsFull.slipstream.maxPhaseAccountingErr < 1e-14, 'U(1) flux phase shift accounted exactly')
check(
  tsFull.slipstream.multiObstacleTotalHopsSlipstream < tsFull.slipstream.multiObstacleTotalHopsNaiveBacktrack,
  'Multi-obstacle slipstream outperforms naive backtrack',
)

// Algorithm 4: 18-Cone Wake-Rudder & Negentropy Cooling Controller
check(tsFull.wakeRudder.totalDownwardCones === 18, 'Wake rudder partitions all 18 downward cones')
check(tsFull.wakeRudder.hotConesAvoided, 'Wake rudder strictly avoids all hot cones')
check(
  tsFull.wakeRudder.bankBalance[0] === 12 &&
    tsFull.wakeRudder.bankBalance[1] === 12 &&
    tsFull.wakeRudder.bankBalance[2] === 12,
  'Wake rudder balances 36 ticks evenly [12, 12, 12] across 3 banks',
)
check(
  tsFull.wakeRudder.activeHuskCoherence > tsFull.wakeRudder.sealedBoxHuskCoherence + 0.5,
  'Active 18-cone cooling vastly outperforms sealed reflecting box',
)
check(tsFull.wakeRudder.maxUnitarityErr < 1e-13, 'Wake rudder global matrix satisfies U^dag U = I')
check(tsFull.wakeRudder.maxNormErr < 1e-13, 'Wake rudder state conserves L2 norm')
check(tsFull.wakeRudder.globalEntropyDrift < 1e-13, 'Wake rudder conserves global entropy Delta S_global = 0')

// Algorithm 5: Reversible Bulk Lookahead & Viability Horizon Surfer
check(tsFull.lookahead.maxRewindDrift < 1e-13, 'U^k / (U^dag)^k lookahead rewind has zero drift')
check(tsFull.lookahead.surferTrappedEntries === 0, 'Viability surfer enters 0 trapped horizon cells')
check(tsFull.lookahead.greedyTrappedEntries >= 3, 'Lookahead-0 greedy negative control enters trapped horizon')
check(tsFull.lookahead.surferReachedGoal, 'Viability surfer reaches husk goal safely')

// Coupler 1 (Tier A): [[24, 1, 8]]_3 Holographic Wedge Projector
check(tsFull.couplerHolographic.epistemicTier === 'Tier A', 'Holographic coupler tagged Tier A')
check(tsFull.couplerHolographic.stabilizerRank === 23, '[[24,1,8]]_3 check matrix has exact rank 23')
check(tsFull.couplerHolographic.isotropyDefects === 0, '[[24,1,8]]_3 check matrix has 0 isotropy defects')
check(tsFull.couplerHolographic.logicalCommutationMod3 === 1, 'Logical <X_L, Z_L>_omega = 1 mod 3')
check(
  tsFull.couplerHolographic.erasure7RecoveredCount === tsFull.couplerHolographic.erasure7PatternsTested,
  '100% 7-of-24 erasure recovery certified',
)
check(tsFull.couplerHolographic.erasure8LogicalSupportBlocked, 'Sharp d=8 logical support erasure blocks recovery')

// Coupler 2 (Tier A/B): Thermodynamic Wake-Sink Cooling & Husk Work Coupler
check(tsFull.couplerCooling.epistemicTier === 'Tier A/B', 'Cooling coupler tagged Tier A/B')
check(
  tsFull.couplerCooling.finalCoherenceOpen > tsFull.couplerCooling.finalCoherenceSealed + 0.5,
  'Open 18-cone bath sustains high husk coherence vs sealed box collapse',
)
check(tsFull.couplerCooling.workAdvantageRatio > 3.0, 'Open bath delivers > 3x cumulative extractable work')
check(tsFull.couplerCooling.maxUnitarityErr < 1e-13, 'Cooling coupler global evolution unitary')
check(tsFull.couplerCooling.maxGlobalEntropyDrift < 1e-13, 'Cooling coupler Delta S_global = 0')

// Coupler 3 (Tier B induced / Tier C open): Moving Bulk Warp & Regge Gravitational Shadow
check(
  tsFull.couplerWarpShadow.continuumEinsteinBackreactionStatus === 'Tier C (open)',
  'Warp coupler explicitly marks continuum Einstein backreaction Tier C (open)',
)
check(tsFull.couplerWarpShadow.neutralBulkChargeEM === 0, 'Neutral bulk excitation has q_EM = 0')
check(tsFull.couplerWarpShadow.strictlyMonotonePotentialInDepth, 'Warp potential strictly monotone in D')
check(tsFull.couplerWarpShadow.strictlyMonotoneRedshiftInDepth, 'Gravitational redshift strictly monotone in D')
check(tsFull.couplerWarpShadow.strictlyMonotoneReggeDeficitInDepth, 'Regge deficit strictly monotone in D')
check(tsFull.couplerWarpShadow.strictlyMonotoneDeflectionInDepth, 'RK4 ray deflection strictly monotone in D')
check(tsFull.couplerWarpShadow.maxLensingParityErr < 5e-3, 'RK4 lensing matches weak-field formula (< 5e-3 at D=0)')
const warpD1 = tsFull.couplerWarpShadow.depthSweep[2]
check(warpD1 !== undefined && warpD1.lensingParityErr < 1e-4, 'RK4 lensing matches Born formula < 1e-4 at D=1')

// Coupler 4 (Tier A): Phase Synchronizer & Strict No-Signaling Auditor
check(tsFull.couplerNoSignaling.epistemicTier === 'Tier A', 'No-signaling auditor tagged Tier A')
check(tsFull.couplerNoSignaling.zeroFtlSignalingCertified, 'Zero-FTL no-signaling audit certified')
check(tsFull.couplerNoSignaling.liebRobinsonOutsideCommutatorNorm < 1e-14, 'Lieb-Robinson outside commutator = 0')
check(tsFull.couplerNoSignaling.liebRobinsonInsideCommutatorNorm > 1.0, 'Lieb-Robinson inside commutator non-trivial')
check(tsFull.couplerNoSignaling.maxPartialTraceDrift < 1e-14, 'Linear-unitary partial-trace drift < 1e-14')
assertClose(
  tsFull.couplerNoSignaling.nonlinearCheatTraceDistance,
  0.5,
  1e-12,
  'Gisin-Polchinski nonlinear cheat trace distance = 0.5',
)

// =================================================================================================
// GATE 2: EXACT CROSS-LANGUAGE PARITY WITH ZERO-DEPENDENCY RUST RESULTS (SMOKE & FULL)
// =================================================================================================

check(fs.existsSync(RUST_CARGO) && fs.existsSync(RUST_MAIN), 'Rust crate Cargo.toml and src/main.rs exist')
check(fs.existsSync(RUST_SMOKE) && fs.existsSync(RUST_FULL), 'Rust results-smoke.json and results-full.json exist')

const cargoText = fs.readFileSync(RUST_CARGO, 'utf8')
const rustMainText = fs.readFileSync(RUST_MAIN, 'utf8')
assertCuratedRustCargoToml(cargoText, RUST_CARGO)
check(rustMainText.includes('#![forbid(unsafe_code)]'), 'Rust crate forbids unsafe code')
check(!/\bunsafe\s*\{/.test(rustMainText), 'Rust crate has 0 unsafe blocks')

interface RustJson {
  readonly mode: string
  readonly elapsedMs: number
  readonly autopilot: {
    readonly casesChecked: number
    readonly maxStretch: number
    readonly meanStretch: number
    readonly allExactMatches: boolean
    readonly allHyperboloidExact: boolean
    readonly routingTableEntries: number
  }
  readonly dts: {
    readonly rows: ReadonlyArray<{
      readonly huskSeparationR: number
      readonly huskWalkHops: number
      readonly optimalDiveDepth: number
      readonly dtsTotalHops: number
      readonly cuspShellCount: number
      readonly minFocusingBitsExact: number
      readonly unguidedGeometricDilution: number
    }>
    readonly walkComparison: {
      readonly steeredTargetProb: number
      readonly unguidedTargetProb: number
      readonly focusingGainRatio: number
    }
  }
  readonly slipstream: {
    readonly totalSquaresChecked: number
    readonly allCrossBank: boolean
    readonly allEndpointsExact: boolean
    readonly allHolonomiesClosed: boolean
    readonly maxExtraHopPenalty: number
  }
  readonly wakeRudder: {
    readonly ticks: number
    readonly hotConesAvoided: boolean
    readonly bankBalance: readonly [number, number, number]
    readonly activeHuskCoherence: number
    readonly sealedBoxHuskCoherence: number
    readonly globalEntropyDrift: number
  }
  readonly lookahead: {
    readonly maxRewindDrift: number
    readonly surferTrappedEntries: number
    readonly greedyTrappedEntries: number
    readonly surferReachedGoal: boolean
  }
  readonly couplerHolographic: {
    readonly stabilizerRank: number
    readonly isotropyDefects: number
    readonly logicalCommutationMod3: number
    readonly erasure7PatternsTested: number
    readonly erasure7RecoveredCount: number
    readonly erasure8LogicalSupportBlocked: boolean
  }
  readonly couplerCooling: {
    readonly finalCoherenceOpen: number
    readonly finalCoherenceSealed: number
    readonly cumulativeWorkOpen: number
    readonly cumulativeWorkSealed: number
    readonly workAdvantageRatio: number
    readonly maxGlobalEntropyDrift: number
  }
  readonly couplerWarpShadow: {
    readonly strictlyMonotoneAll: boolean
    readonly maxLensingParityErr: number
    readonly depthSweep: ReadonlyArray<{
      readonly bulkDepthD: number
      readonly centralRedshiftZgrav: number
      readonly reggeCentralDeficitRad: number
      readonly rk4DeflectionRad: number
    }>
  }
  readonly couplerNoSignaling: {
    readonly liebRobinsonOutsideCommutatorNorm: number
    readonly liebRobinsonInsideCommutatorNorm: number
    readonly maxPartialTraceDrift: number
    readonly zeroFtlSignalingCertified: boolean
  }
}

function checkRustParity(rustJson: RustJson, tsSuite: ReturnType<typeof runFullNavigationSuite>, tag: string): void {
  check(rustJson.mode === tag, `Rust ${tag} mode tag matches`)
  check(rustJson.elapsedMs < 4000, `Rust ${tag} runtime < 4 s (got ${rustJson.elapsedMs} ms)`)
  check(rustJson.autopilot.casesChecked === tsSuite.autopilot.casesChecked, `Rust/TS ${tag} autopilot cases match`)
  assertClose(rustJson.autopilot.maxStretch, tsSuite.autopilot.maxStretch, 1e-10, `Rust/TS ${tag} stretch`)
  check(rustJson.dts.rows.length === tsSuite.dts.rows.length, `Rust/TS ${tag} DTS row count match`)
  for (let i = 0; i < rustJson.dts.rows.length; i++) {
    const rr = rustJson.dts.rows[i]!
    const tr = tsSuite.dts.rows[i]!
    check(rr.huskSeparationR === tr.huskSeparationR && rr.dtsTotalHops === tr.dtsTotalHops, `Rust/TS ${tag} DTS R=${tr.huskSeparationR} hops`)
    check(BigInt(rr.cuspShellCount) === tr.cuspShellCount, `Rust/TS ${tag} cusp shell R=${tr.huskSeparationR}`)
    assertClose(rr.minFocusingBitsExact, tr.minFocusingBitsExact, 1e-9, `Rust/TS ${tag} focusing bits R=${tr.huskSeparationR}`)
  }
  assertClose(
    rustJson.dts.walkComparison.steeredTargetProb,
    tsSuite.dts.walkComparison.steeredTargetProb,
    1e-9,
    `Rust/TS ${tag} steered walk target prob`,
  )
  assertClose(
    rustJson.dts.walkComparison.unguidedTargetProb,
    tsSuite.dts.walkComparison.unguidedTargetProb,
    1e-11,
    `Rust/TS ${tag} unguided walk target prob`,
  )
  check(rustJson.slipstream.totalSquaresChecked === 60 && rustJson.slipstream.allEndpointsExact, `Rust ${tag} 60 slipstream squares exact`)
  assertClose(
    rustJson.wakeRudder.activeHuskCoherence,
    tsSuite.wakeRudder.activeHuskCoherence,
    1e-9,
    `Rust/TS ${tag} wake rudder active coherence`,
  )
  assertClose(
    rustJson.wakeRudder.sealedBoxHuskCoherence,
    tsSuite.wakeRudder.sealedBoxHuskCoherence,
    1e-9,
    `Rust/TS ${tag} wake rudder sealed coherence`,
  )
  check(
    rustJson.lookahead.surferTrappedEntries === tsSuite.lookahead.surferTrappedEntries &&
      rustJson.lookahead.greedyTrappedEntries === tsSuite.lookahead.greedyTrappedEntries,
    `Rust/TS ${tag} lookahead surfer parity`,
  )
  check(
    rustJson.couplerHolographic.erasure7RecoveredCount === tsSuite.couplerHolographic.erasure7RecoveredCount &&
      rustJson.couplerHolographic.erasure8LogicalSupportBlocked,
    `Rust/TS ${tag} [[24,1,8]]_3 erasure parity`,
  )
  assertClose(
    rustJson.couplerCooling.workAdvantageRatio,
    tsSuite.couplerCooling.workAdvantageRatio,
    1e-9,
    `Rust/TS ${tag} cooling work advantage`,
  )
  check(rustJson.couplerWarpShadow.strictlyMonotoneAll, `Rust ${tag} warp shadow monotone`)
  for (let i = 0; i < rustJson.couplerWarpShadow.depthSweep.length; i++) {
    const rs = rustJson.couplerWarpShadow.depthSweep[i]!
    const ts = tsSuite.couplerWarpShadow.depthSweep[i]!
    assertClose(rs.rk4DeflectionRad, ts.rk4DeflectionRad, 1e-9, `Rust/TS ${tag} RK4 deflection D=${ts.bulkDepthD}`)
    assertClose(rs.reggeCentralDeficitRad, ts.reggeCentralDeficitRad, 1e-9, `Rust/TS ${tag} Regge deficit D=${ts.bulkDepthD}`)
  }
  assertClose(
    rustJson.couplerNoSignaling.liebRobinsonInsideCommutatorNorm,
    tsSuite.couplerNoSignaling.liebRobinsonInsideCommutatorNorm,
    1e-9,
    `Rust/TS ${tag} Lieb-Robinson inside norm`,
  )
  check(
    rustJson.couplerNoSignaling.liebRobinsonOutsideCommutatorNorm < 1e-14 &&
      rustJson.couplerNoSignaling.maxPartialTraceDrift < 1e-14 &&
      rustJson.couplerNoSignaling.zeroFtlSignalingCertified,
    `Rust ${tag} no-signaling certified`,
  )
}

const rustSmokeJson = JSON.parse(fs.readFileSync(RUST_SMOKE, 'utf8')) as RustJson
const rustFullJson = JSON.parse(fs.readFileSync(RUST_FULL, 'utf8')) as RustJson
checkRustParity(rustSmokeJson, tsSmoke, 'smoke')
checkRustParity(rustFullJson, tsFull, 'full')

// =================================================================================================
// GATE 3: STANDALONE ZERO-CDN BROWSER PLAYGROUND VALIDATION
// =================================================================================================

check(fs.existsSync(HTML_PLAYGROUND), 'HTML playground file exists')
const htmlText = fs.readFileSync(HTML_PLAYGROUND, 'utf8')
check(htmlText.includes('#18181b'), 'Playground uses dark-zinc #18181b background')
check(!/https?:\/\//i.test(htmlText), 'Playground contains zero external HTTP/HTTPS URLs or CDNs')
check(!/\bMath\.random\b/.test(htmlText), 'Playground contains zero Math.random calls')
const scriptMatch = htmlText.match(/<script>([\s\S]*?)<\/script>/)
check(scriptMatch !== null && scriptMatch[1] !== undefined, 'Playground contains inline <script> block')
if (scriptMatch && scriptMatch[1]) {
  // Compile via vm.Script AND execute live in a mock DOM to verify live audit metrics and Warp drag readouts!
  new vm.Script(scriptMatch[1], { filename: 'bulk-husk-navigation-playground.js' })
  check(true, 'Playground <script> compiles cleanly via Node vm.Script')

  interface MockEl {
    id: string
    textContent: string
    innerHTML: string
    className: string
    value: string
    width: number
    height: number
    attrs: Record<string, string>
    style: Record<string, string>
    listeners: Record<string, ((ev: unknown) => void)[]>
    classList: {
      add: (c: string) => void
      remove: (c: string) => void
      toggle: (c: string, f?: boolean) => void
    }
    addEventListener: (ev: string, fn: (e: unknown) => void) => void
    dispatch: (ev: string, payload?: Record<string, unknown>) => void
    getAttribute: (k: string) => string
    getBoundingClientRect: () => { left: number; top: number; width: number; height: number }
    parentElement: { getBoundingClientRect: () => { left: number; top: number; width: number; height: number } }
    getContext: () => Record<string, unknown>
    appendChild: () => void
  }
  const makeEl = (id: string, attrs: Record<string, string> = {}): MockEl => {
    const el: MockEl = {
      id,
      textContent: '',
      innerHTML: '',
      className: '',
      value: id === 'sliderR' ? '12' : id === 'sliderDepth' ? '1.0' : '0',
      width: 900,
      height: 540,
      attrs,
      style: {},
      listeners: {},
      classList: { add: () => {}, remove: () => {}, toggle: () => {} },
      addEventListener(ev: string, fn: (e: unknown) => void) {
        const list = this.listeners[ev] ?? []
        list.push(fn)
        this.listeners[ev] = list
      },
      dispatch(ev: string, payload: Record<string, unknown> = {}) {
        const list = this.listeners[ev] ?? []
        for (const fn of list) {
          fn({ currentTarget: el, target: el, ...payload })
        }
      },
      getAttribute(k: string) {
        return this.attrs[k] ?? ''
      },
      getBoundingClientRect() {
        return { left: 0, top: 0, width: 900, height: 540 }
      },
      parentElement: {
        getBoundingClientRect() {
          return { left: 0, top: 0, width: 900, height: 540 }
        },
      },
      getContext() {
        return {
          fillStyle: '',
          strokeStyle: '',
          lineWidth: 1,
          font: '',
          save: () => {},
          restore: () => {},
          scale: () => {},
          fillRect: () => {},
          strokeRect: () => {},
          beginPath: () => {},
          moveTo: () => {},
          lineTo: () => {},
          bezierCurveTo: () => {},
          arc: () => {},
          ellipse: () => {},
          stroke: () => {},
          fill: () => {},
          fillText: () => {},
          setLineDash: () => {},
        }
      },
      appendChild: () => {},
    }
    return el
  }
  const elements = new Map<string, MockEl>()
  const getEl = (id: string): MockEl => {
    let el = elements.get(id)
    if (!el) {
      el = makeEl(id)
      elements.set(id, el)
    }
    return el
  }
  const tabBtns = ['dts', 'wake', 'warp', 'surfer'].map(mode => makeEl(`tab_${mode}`, { 'data-mode': mode }))
  const winListeners: Record<string, ((e: unknown) => void)[]> = {}
  const sandbox = {
    window: {
      devicePixelRatio: 1,
      addEventListener: (ev: string, fn: (e: unknown) => void) => {
        const list = winListeners[ev] ?? []
        list.push(fn)
        winListeners[ev] = list
      },
      requestAnimationFrame: () => 1,
    },
    document: {
      getElementById: getEl,
      createElement: () => makeEl('dyn'),
      querySelectorAll: (sel: string) => (sel === '.tab-btn' ? tabBtns : []),
    },
    Math,
    Array,
    Float64Array,
    Int8Array,
    Number,
    String,
    Object,
    Map,
    Set,
    parseInt,
    parseFloat,
    console,
  }
  vm.runInContext(scriptMatch[1], vm.createContext(sandbox), {
    filename: 'bulk-husk-navigation-playground.js',
  })

  const mDeltaS = elements.get('mDeltaS')?.textContent ?? ''
  const mLiebRob = elements.get('mLiebRob')?.textContent ?? ''
  const mPartialTrace = elements.get('mPartialTrace')?.textContent ?? ''
  const mErasures = elements.get('mErasures')?.textContent ?? ''
  check(
    /^[0-9]\.[0-9]{2}e[+-][0-9]+$/.test(mDeltaS),
    `Playground live mDeltaS formatted from real unitary collision model (got ${mDeltaS})`,
  )
  check(
    mLiebRob.startsWith('0.00e+0') && mLiebRob.includes('in:'),
    `Playground live Lieb-Robinson commutator computed (got ${mLiebRob})`,
  )
  check(
    /^[0-9]\.[0-9]{2}e-(1[4-9]|2[0-9]|00)$/.test(mPartialTrace) || mPartialTrace === '0.00e+0',
    `Playground live qutrit partial-trace no-signaling norm < 1e-13 (got ${mPartialTrace})`,
  )
  check(
    mErasures === '7/24 OK, d=8 block',
    `Playground live GF(3) [[24,1,8]]_3 erasure recovery passed (got ${mErasures})`,
  )

  // Switch to Warp mode and verify pointer drag updates redshift and deflection live
  tabBtns[2]!.dispatch('click')
  const redshiftBefore = elements.get('mRedshift')?.textContent ?? ''
  const deflectBefore = elements.get('mDeflect')?.textContent ?? ''
  const canvasEl = elements.get('mainCanvas')!
  canvasEl.dispatch('pointerdown', { clientX: 600, clientY: 160 })
  canvasEl.dispatch('pointermove', { clientX: 680, clientY: 110 })
  const redshiftAfter = elements.get('mRedshift')?.textContent ?? ''
  const deflectAfter = elements.get('mDeflect')?.textContent ?? ''
  check(
    redshiftAfter !== '' && deflectAfter !== '' && (redshiftAfter !== redshiftBefore || deflectAfter !== deflectBefore),
    `Playground Warp drag updates live readouts (redshift: ${redshiftBefore} -> ${redshiftAfter}, deflect: ${deflectBefore} -> ${deflectAfter})`,
  )
}

// =================================================================================================
// GATE 4: CONSTRUCTIVE LEAN 4.35.0 STATIC HYGIENE AUDIT
// =================================================================================================

check(fs.existsSync(LEAN_FILE), 'Lean proof module exists')
const leanText = fs.readFileSync(LEAN_FILE, 'utf8')
const leanLines = leanText.split('\n')
check(leanLines[0]?.trim() === 'module', 'Lean file starts with `module` on line 1')
check(leanText.includes('Scope:') && leanText.includes('Does not prove:'), 'Lean docstring has Scope and Does not prove')
check(leanText.includes('set_option autoImplicit false'), 'Lean file sets autoImplicit false')
check(leanText.includes('@[expose] public section'), 'Lean file uses @[expose] public section')

const strippedLean = leanText
  .replace(/\/-[\s\S]*?-\//g, '')
  .replace(/--[^\n]*/g, '')

const forbiddenLeanTokens: ReadonlyArray<readonly [string, RegExp]> = [
  ['sorry', /\bsorry\b/],
  ['admit', /\badmit\b/],
  ['axiom', /^\s*axiom\b/m],
  ['opaque', /^\s*opaque\b/m],
  ['native_decide', /\bnative_decide\b/],
  ['unsafe', /\bunsafe\b/],
  ['implemented_by', /\bimplemented_by\b/],
  ['open Classical', /\bopen\s+Classical\b/],
  ['bare import Mathlib', /^\s*(?:public\s+)?import\s+Mathlib\s*$/m],
  ['lemma declaration', /^\s*(?:private\s+)?lemma\b/m],
]
for (const [label, rx] of forbiddenLeanTokens) {
  check(!rx.test(strippedLean), `Lean hygiene: zero ${label}`)
}

const publicTheorems = [...strippedLean.matchAll(/^theorem\s+([A-Za-z0-9_']+)/gm)].map(m => m[1]!)
const expectedTheorems = [
  'thm_bhn_dive_traverse_surface_shortcut_and_focusing_cost',
  'thm_bhn_commuting_square_slipstream_exact_bypass',
  'thm_bhn_reversible_bulk_lookahead_and_wake_rudder_bijection',
  'thm_bhn_bulk_depth_warp_shadow_monotone',
  'thm_bhn_strict_one_hop_locality_and_partial_trace_no_signaling',
]
check(
  publicTheorems.length === 5 && expectedTheorems.every(t => publicTheorems.includes(t)),
  `Lean module exposes exact 5 headline theorems (found ${publicTheorems.length}: ${publicTheorems.join(', ')})`,
)

// =================================================================================================
// GATE 5: OPEN-SOURCE LEAK & DETERMINISM HYGIENE ACROSS ALL DELIVERABLES
// =================================================================================================

check(fs.existsSync(NOTE_FILE), 'Technical dossier exists')
const noteText = fs.readFileSync(NOTE_FILE, 'utf8')
check(!noteText.includes('\u2014'), 'Technical dossier contains zero em-dashes')
for (const line of noteText.split('\n')) {
  if (/^#{1,6}\s+/.test(line)) {
    check(!line.includes(','), `Technical dossier heading has zero commas: ${line}`)
  }
}

const privatePatterns: readonly RegExp[] = [
  /\/(Users|home)\/[A-Za-z0-9._-]+\//,
  /\bnote\/proje[c]t\//,
  /\b[A-Za-z0-9_-]+\.work[t]ree\//,
  /\bbase\/cre[w]\//,
  /\blap[t]ops?\b/i,
  /\bMac[B]ook\b/i,
]
const auditFiles: ReadonlyArray<readonly [string, string]> = [
  ['TS engine', TS_ENGINE],
  ['Rust Cargo.toml', RUST_CARGO],
  ['Rust main.rs', RUST_MAIN],
  ['Rust results-smoke.json', RUST_SMOKE],
  ['Rust results-full.json', RUST_FULL],
  ['HTML playground', HTML_PLAYGROUND],
  ['Lean module', LEAN_FILE],
  ['Technical dossier', NOTE_FILE],
]
for (const [label, filePath] of auditFiles) {
  const txt = fs.readFileSync(filePath, 'utf8')
  for (const rx of privatePatterns) {
    check(!rx.test(txt), `${label} passes open-source leak hygiene (${rx})`)
  }
  if (filePath.endsWith('.ts') || filePath.endsWith('.html')) {
    check(!/\bMath\.ran[d]om\b/.test(txt), `${label} is strictly deterministic (zero random)`)
  }
}

// =================================================================================================
// GATE 6: 10/10 LIVE PERTURBED-COMPUTATION MUTANTS KILLED VIA runMutantSuite
// =================================================================================================

const mutants: MutantCase[] = [
  {
    id: 'M01',
    name: 'autopilot_extra_detour_breaks_unit_stretch',
    description: 'Injecting a redundant roundtrip step breaks Cartier-Foata stretch === 1.0',
    run: () => {
      const bad = runCartierFoataAutopilot([0, 1], [2, 21, 20], 'mutated_detour', true)
      assertNumericMutantRejected(bad.stretch, 1.0, 1e-6, 'Mutated autopilot stretch')
    },
  },
  {
    id: 'M02',
    name: 'dts_zeroed_focusing_budget_rejected',
    description: 'Dropping the D* log2(18) coherent focusing budget violates the cusp-shell entropy bound',
    run: () => {
      const bad = planDiveTraverseSurface(1024, { corruptIgnoreFocusingCost: true })
      assertMutantRejected(
        () => bad.minFocusingBitsLower >= bad.optimalDiveDepth * LOG2_18 - 1e-9,
        'Zeroed DTS focusing budget',
      )
    },
  },
  {
    id: 'M03',
    name: 'perturbed_wf4_coin_breaks_481_dock_unitarity',
    description: 'Perturbing one entry of the W(F_4) 24-port coin by +0.08 breaks live walk norm conservation',
    run: () => {
      const bad = runSteeredVsUnguidedWalk(6, 0.08)
      assertMutantRejected(
        () => bad.unguidedMaxNormErr < 1e-6,
        'Perturbed W(F_4) coin on 481-dock walk',
      )
    },
  },
  {
    id: 'M04',
    name: 'same_bank_noncommuting_pair_rejected_by_slipstream',
    description: 'Substituting same-bank pair (2, 3) breaks commuting slipstream endpoint and holonomy invariance',
    run: () => {
      const bad = runCommutingSlipstreamRouter([0], Math.PI / 9, true)
      assertMutantRejected(
        () => bad.allCrossBank && bad.allEndpointsExact && bad.allHolonomiesClosed && bad.maxExtraHopPenalty === 0,
        'Same-bank non-commuting slipstream mutant',
      )
    },
  },
  {
    id: 'M05',
    name: 'nonunitary_damping_breaks_wake_rudder_conservation',
    description: 'Non-unitary 0.85x damping breaks U^dag U = I and Delta S_global = 0 in the 18-cone Wake Rudder',
    run: () => {
      const bad = runWakeRudderController(24, [0, 1, 6, 7, 12], true)
      assertMutantRejected(
        () => bad.maxUnitarityErr < 1e-6 && bad.globalEntropyDrift < 1e-6,
        'Non-unitary damped Wake Rudder',
      )
    },
  },
  {
    id: 'M06',
    name: 'corrupted_rewind_phase_breaks_lookahead_zero_drift',
    description: 'Perturbing (U^dag)^k phase by +0.15 rad destroys exact zero-drift lookahead rewind',
    run: () => {
      const bad = runReversibleLookaheadSurfer(8, 3, 0.15)
      assertNumericMutantRejected(bad.maxRewindDrift, 0.0, 1e-6, 'Corrupted lookahead rewind drift')
    },
  },
  {
    id: 'M07',
    name: 'flipped_stabilizer_entry_breaks_24_1_8_erasure_code',
    description: 'Flipping one entry in [[24,1,8]]_3 check row 2 breaks symplectic isotropy and erasure recovery',
    run: () => {
      const bad = runHolographicWedgeCoupler(16, true)
      assertMutantRejected(
        () => bad.isotropyDefects === 0 && bad.erasure7RecoveredCount === bad.erasure7PatternsTested,
        'Corrupted [[24,1,8]]_3 check matrix',
      )
    },
  },
  {
    id: 'M08',
    name: 'frozen_bath_coupling_destroys_cooling_advantage',
    description: 'Setting cold-cone coupling theta = 0 collapses open husk coherence below the cooling threshold',
    run: () => {
      const bad = runThermodynamicCoolingCoupler(32, true)
      assertMutantRejected(
        () => bad.finalCoherenceOpen > 0.5 && bad.workAdvantageRatio > 1.5,
        'Frozen bath coupling cooling control',
      )
    },
  },
  {
    id: 'M09',
    name: 'flipped_lensing_sign_breaks_attractive_rk4_parity',
    description: 'Flipping optical potential sign makes null rays bend repulsively and fails analytic parity',
    run: () => {
      const bad = runBulkWarpShadowCoupler(0.04, 0.6, 2.0, true)
      assertMutantRejected(
        () => bad.maxLensingParityErr < 1e-2 && bad.strictlyMonotoneDeflectionInDepth,
        'Repulsive sign-flipped RK4 lensing mutant',
      )
    },
  },
  {
    id: 'M10',
    name: 'nonlocal_swap_and_nonunitary_ub_caught_by_no_signaling_auditor',
    description: 'Injecting a nonlocal 0<->3 swap or non-unitary U_B fails Lieb-Robinson and partial-trace gates',
    run: () => {
      const badLr = runSynchronizerAndNoSignalingAudit(64, { corruptNonlocalSwap: true })
      const badPt = runSynchronizerAndNoSignalingAudit(64, { corruptNonUnitaryUB: true })
      assertMutantRejected(() => badLr.zeroFtlSignalingCertified, 'Nonlocal FTL swap gate')
      assertMutantRejected(() => badPt.zeroFtlSignalingCertified, 'Non-unitary local bulk map')
    },
  },
]

const mutantReport = await runMutantSuite(mutants)
const survivors = mutantReport.results.filter(r => !r.killed)
check(
  mutantReport.killed === 10 && mutantReport.survived === 0,
  `Mutant suite killed ${mutantReport.killed}/${mutantReport.total}; survived: ${JSON.stringify(survivors)}`,
)

// =================================================================================================
// GATE 7: WALL TIME & RSS BUDGET
// =================================================================================================

const wallSec = (performance.now() - tStart) / 1000
const rssMb = process.memoryUsage().rss / (1024 * 1024)
check(wallSec < 12.0, `Verifier wall time < 12 s (got ${wallSec.toFixed(2)}s)`)
check(rssMb < 256.0, `Verifier RSS < 256 MB (got ${rssMb.toFixed(1)} MB)`)

console.log(
  `PASS: bulk-husk-navigation (${checks} assertions, ${mutantReport.killed}/${mutantReport.total} mutants killed, ${wallSec.toFixed(2)}s, ${rssMb.toFixed(1)} MB RSS)`,
)

export {}
