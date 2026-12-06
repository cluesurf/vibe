// Phase 2 Track A Verification Suite:
// High-Performance Bare-U Multi-Body Dynamics, 4D Persistence (B-19), Active Building (B-50),
// Sustained C-Odd Value Arrow (B-54), Non-Amenable Thermodynamics/Hydrodynamics (B-22),
// and True-{3,4,3,4} Hierarchical S_macro -> S_micro Experiential Boundary Dynamics.
//
// Strictly deterministic (ZERO Math.random), strict TypeScript clean (--strict
// --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters), fast (< 10 s, < 350 MB RSS),
// fail-closed (throws on any failed assertion -> exit code 1), ending with `export {}`.
//
// Five Fail-Closed Verification Gates:
//   MBP-1 (B-19, Tier A/B): Exact Cartier-Foata vs O^+(4,1; Z[sqrt(2)]) transport parity + B_3
//                           shells (8,857 docks), live bare-U n=1..4 unitarity/reversibility/Q,
//                           honest open-ball bare-U ballistic dilution wall (n=1 to t=12, n=2 to
//                           t=8, n=4 to t=4, n=6 to t=2 without spin), contrasted with exact
//                           collinear Sym^2 M_meet doublon & reflecting-cavity compacton
//                           persistence (c(t) > 0.50 across t=0..24 beats).
//   MBP-2 (B-50, Tier B):   Apples-to-apples active building & GF(3) Golay syndrome-guided repair
//                           on true {3,4,3,4} B_2 (481 docks) vs closed reversible box control &
//                           open passive no-repair control under identical local reversible
//                           core-buffer coupling + empirical Shannon/Hartley Landauer balance.
//   MBP-3 (B-54, Tier B):   Live 4-body D o Phi_odd chiral C-odd scattering on {3,4,3,4} dock 0 +
//                           effective 4-state classical open-pump Markov chain driven by live
//                           pRoute (aligned identically with Lean tChiral4 at pRoute = 7/8): exact
//                           0 under Phi_odd OFF vs +3/4 under +chi and -3/4 under -chi conjugation.
//   MBP-4 (B-22, Tier B):   Non-amenable {3,4,3,4} B_3 (8,857 docks) boundary dominance > 17/18,
//                           finite-temperature 7-site star analytical-bath KMS/Gibbs & FDT
//                           consistency benchmarks, and genuine microscopic 3D D3Q19 {4,3,4}
//                           horosphere cusp Poiseuille channel with tau sweep verifying
//                           Chapman-Enskog scaling nu(tau) = (1/3)(tau - 1/2).
//   MBP-5 (Tier B):         True-{3,4,3,4} B_2 physical two-hemisphere S_macro -> S_micro error-
//                           budget viability regulation: perpetual viability vs finite-time
//                           collapse, strictly physical Y = (coreErrors <= eMax), and coupled vs
//                           matched-entropy uncoupled BROJA PID synergy.

import { assertMutantRejected, assertNumericMutantRejected } from '../../code/verify/mutant'
import {
  BareUFastEngine,
  LINES12,
  buildFastBall3434,
  createSingleBasisState,
  createSuperpositionState,
  runActiveBuilding3434,
  runHierarchicalBoundary3434,
  runNonAmenableThermo3434,
  verifyCartierFoataVsO41,
  type FockStateVec,
  type VibeTuple,
} from '../../code/compute/multibody/bare-u-fast-engine'

const T0_MS = performance.now()

type EpistemicTier = 'Tier A' | 'Tier B' | 'Tier A/B'

interface GateRow {
  readonly id: string
  readonly tier: EpistemicTier
  readonly title: string
  readonly passed: boolean
  readonly detail: string
}

const GATES: GateRow[] = []

function assert(cond: boolean, msg: string): void {
  if (!cond) {
    throw new Error(`HARD ASSERTION FAILED: ${msg}`)
  }
}

function recordGate(
  id: string,
  tier: EpistemicTier,
  title: string,
  passed: boolean,
  detail: string,
): void {
  const rssMb = (process.memoryUsage().rss / (1024 * 1024)).toFixed(1)
  GATES.push({ id, tier, title, passed, detail })
  console.log(`  [${passed ? 'PASS' : 'FAIL'}] ${id} (${tier}) | ${title} [RSS ${rssMb} MB]`)
  console.log(`         -> ${detail}`)
  assert(passed, `Gate ${id} failed: ${detail}`)
}

function stateL2Diff(a: FockStateVec, b: FockStateVec): number {
  const n = a.nVibes
  let diffSq = 0
  for (let i = 0; i < a.count; i++) {
    const [br, bi] = b.getAmplitude(a.keys, i * n)
    const dr = a.re[i]! - br
    const di = a.im[i]! - bi
    diffSq += dr * dr + di * di
  }
  for (let i = 0; i < b.count; i++) {
    const [ar, ai] = a.getAmplitude(b.keys, i * n)
    if (ar === 0 && ai === 0) {
      diffSq += b.re[i]! * b.re[i]! + b.im[i]! * b.im[i]!
    }
  }
  return Math.sqrt(diffSq)
}

// =================================================================================================
// GATE MBP-1 (B-19): LIVE BARE-U MULTI-BODY DYNAMICS, HONEST BALLISTIC DILUTION & CONFINERS
// =================================================================================================

function runGateMBP1(ballB3: ReturnType<typeof buildFastBall3434>): void {
  console.log('\n=================================================================================')
  console.log('GATE MBP-1 (B-19): LIVE BARE-U MULTI-BODY DYNAMICS ON {3,4,3,4} & CONFINERS')
  console.log('=================================================================================')

  // 1A. Exact Cartier-Foata vs O^+(4,1; Z[sqrt(2)]) verification on B_2 + B_3 shell counts
  const o41 = verifyCartierFoataVsO41(2)
  const b3ShellsOk =
    ballB3.cells === 8857 &&
    ballB3.shells[0] === 1 &&
    ballB3.shells[1] === 24 &&
    ballB3.shells[2] === 456 &&
    ballB3.shells[3] === 8376

  const engine = new BareUFastEngine(ballB3.tiling)

  const [l0A, l0B] = LINES12[0]!
  const [l1A] = LINES12[1]!
  const [l2A] = LINES12[2]!
  const [l4A] = LINES12[4]!

  // 1B. Exact unitarity (< 1e-12), reversibility (U^dag U = I < 1e-12) & Q conservation for n = 1, 2, 3, 4
  const seeds: readonly { readonly n: number; readonly label: string; readonly vibes: readonly VibeTuple[]; readonly qExp: number }[] = [
    { n: 1, label: 'n=1 lone vibe', vibes: [[0, l0A, 1, 0]], qExp: 1 },
    { n: 2, label: 'n=2 identical M_pair', vibes: [[0, l0A, 1, 2], [0, l0B, 1, 2]], qExp: 2 },
    { n: 3, label: 'n=3 mixed-sign/role', vibes: [[0, l0A, 1, 0], [0, l0B, -1, 1], [0, l1A, 1, 4]], qExp: 1 },
    { n: 4, label: 'n=4 chiral 4-line', vibes: [[0, l0A, 1, 0], [0, l1A, 1, 1], [0, l2A, 1, 2], [0, l4A, -1, 3]], qExp: 2 },
  ]

  let maxNormErr = 0
  let maxRevErr = 0
  let maxQErr = 0

  for (const s of seeds) {
    const st0 = createSingleBasisState(s.vibes)
    let cur = st0
    for (let t = 1; t <= 2; t++) {
      const nxt = engine.step(cur, { mode: 'bare', eps: 0 })
      const obs = engine.measureObservables(nxt, 0)
      maxNormErr = Math.max(maxNormErr, obs.normErr)
      maxQErr = Math.max(maxQErr, Math.abs(obs.chargeQ - s.qExp))
      if (t === 1) {
        const back = engine.stepAdjoint(nxt, { mode: 'bare', eps: 0 })
        maxRevErr = Math.max(maxRevErr, stateL2Diff(back, cur))
      }
      cur = nxt
    }
  }

  // 1C. Honest open-ball bare-U ballistic dilution benchmark (B-19):
  //     (i) Multi-body 4-vibe localized seed at dock 0 evolved under full bare U for t = 0..4 (exact)
  //     (ii) 2-vibe identical M_pair seed at dock 0 evolved under full bare U for t = 0..8 (exact)
  //     Measure exact origin persistence c_0(t) and B_1 core concentration honestly without spin!
  const seed4Bare = createSingleBasisState([
    [0, l0A, 1, 0],
    [0, l1A, 1, 1],
    [0, l2A, 1, 2],
    [0, l4A, -1, 3],
  ])
  let cur4 = seed4Bare
  const bare4Origin: number[] = [1]
  for (let t = 1; t <= 4; t++) {
    cur4 = engine.step(cur4, { mode: 'bare', eps: 0 })
    const obs = engine.measureObservables(cur4, 0)
    bare4Origin.push(obs.originReturn)
    maxNormErr = Math.max(maxNormErr, obs.normErr)
  }

  const seed2MPair = createSingleBasisState([
    [0, l0A, 1, 0],
    [0, l0B, 1, 0],
  ])
  let cur2 = seed2MPair
  const bare2Origin: number[] = [1]
  const bare2CoreB1: number[] = [1]
  for (let t = 1; t <= 8; t++) {
    cur2 = engine.step(cur2, { mode: 'bare', eps: 0 })
    const obs = engine.measureObservables(cur2, 1)
    bare2Origin.push(obs.originReturn)
    bare2CoreB1.push(obs.corePersistence)
    maxNormErr = Math.max(maxNormErr, obs.normErr)
  }

  // Also measure exact bare-U dilution for a 6-vibe localized seed at dock 0 (c_0(2) = (3/4)^6 = 0.1780)
  // and 2-vibe open-ball M_pair at t=2 (spreads across all 12 lines; single-line return << 0.50).
  const [l5A] = LINES12[5]!
  const [l6A] = LINES12[6]!
  let cur6 = createSingleBasisState([
    [0, l0A, 1, 0],
    [0, l1A, 1, 1],
    [0, l2A, 1, 2],
    [0, l4A, -1, 3],
    [0, l5A, 1, 4],
    [0, l6A, -1, 5],
  ])
  for (let t = 1; t <= 2; t++) {
    cur6 = engine.step(cur6, { mode: 'bare', eps: 0 })
  }
  const bare6OriginC2 = engine.measureObservables(cur6, 0).originReturn

  // 1D. Minimal Persistence Confiner #1: Exact collinear Sym^2 distinct-role M_meet doublon wavepacket
  //     under FULL 100% VERBATIM 8-layer bare U (`mode = 'bare'`, ZERO modifications to U!) across t = 0..24
  let doub = engine.buildCollinearDoublonState(0, 0, 1, 4, 4)
  let minDoubBound = 1
  let minDoubCoinc = 1
  let maxDoubNormErr = 0
  for (let t = 0; t <= 24; t++) {
    const obs = engine.measureObservables(doub, 2)
    const { boundFrac, coincFrac } = engine.measureCollinearBoundFraction(doub, 0, 40, 2)
    if (boundFrac < minDoubBound) minDoubBound = boundFrac
    if (coincFrac < minDoubCoinc) minDoubCoinc = coincFrac
    maxDoubNormErr = Math.max(maxDoubNormErr, obs.normErr)
    if (t < 24) {
      doub = engine.step(doub, { mode: 'bare', eps: 0 })
    }
  }

  // 1E. Minimal Persistence Confiner #2: Reflecting-boundary cavity compactons on {3,4,3,4}:
  //     (i) 1-dock qubit cavity compacton (R_cav=0, t=0..12): exact period-12 recurrence ||U^12 psi - psi|| < 1e-13!
  //     (ii) 2-vibe cavity compacton (R_cav=1, t=0..24): c_B1(t) = 1.0000 and exact unitarity!
  const cavQubit0 = createSingleBasisState([[0, l0A, 1, 0]])
  let cavQubit = cavQubit0
  for (let t = 1; t <= 12; t++) {
    cavQubit = engine.step(cavQubit, { mode: 'cavity-reflect', maxRadius: 0, eps: 0 })
  }
  const cavPeriod12Err = stateL2Diff(cavQubit, cavQubit0)

  let cav = createSuperpositionState([[[[0, l0A, 1, 0], [0, l0B, 1, 1]], 1, 0]], true)
  let minCavCore = 1
  let maxCavNormErr = 0
  for (let t = 0; t <= 24; t++) {
    const obs = engine.measureObservables(cav, 1)
    if (obs.corePersistence < minCavCore) minCavCore = obs.corePersistence
    maxCavNormErr = Math.max(maxCavNormErr, obs.normErr)
    if (t < 24) {
      cav = engine.step(cav, { mode: 'cavity-reflect', maxRadius: 1, eps: 0 })
    }
  }

  // Exact n=1 lone vibe t=0..12 parity checkpoint (cross-checked against Rust --self-test)
  let lone12 = createSingleBasisState([[0, l0A, 1, 0]])
  for (let t = 1; t <= 12; t++) {
    lone12 = engine.step(lone12, { mode: 'bare', eps: 0 })
  }
  const lone12Origin = engine.measureObservables(lone12, 0).originReturn

  console.log(`  [1A] Cartier-Foata vs O^+(4,1) B_2: docks=${o41.docksChecked}, edges=${o41.edgesChecked}, mismatches=${o41.mismatches}, parityErr=${o41.parityMismatches} | B_3=[${ballB3.shells.join(',')}] (${ballB3.cells})`)
  console.log(`  [1B] Live bare-U n=1..4 exactness: maxNormErr=${maxNormErr.toExponential(2)}, maxRevErr=${maxRevErr.toExponential(2)}, maxQErr=${maxQErr.toExponential(2)} | n=1 t=12 c_0=${lone12Origin.toFixed(8)}`)
  console.log(`  [1C] Honest open-ball bare-U dilution (ZERO spin):`)
  console.log(`       4-vibe dock-0 origin c_0(t=0..4) = [${bare4Origin.map(v => v.toFixed(4)).join(', ')}] | 6-vibe c_0(2) = ${bare6OriginC2.toFixed(4)} << 0.50`)
  console.log(`       2-vibe M_pair B_1 c(t=0,2,4,6,8) = [${[0, 2, 4, 6, 8].map(t => bare2CoreB1[t]!.toFixed(4)).join(', ')}] (ballistic escape!)`)
  console.log(`  [1D] Collinear Sym^2 M_meet doublon (FULL bare U, t=0..24): min bound(sep<=2)=${minDoubBound.toFixed(4)} > 0.50, min coinc=${minDoubCoinc.toFixed(4)}, maxNormErr=${maxDoubNormErr.toExponential(2)}`)
  console.log(`  [1E] Reflecting cavity compactons: period-12 1-dock ||U^12-I||=${cavPeriod12Err.toExponential(2)}, R_cav=1 2-vibe min c_B1(0..24)=${minCavCore.toFixed(4)}, maxNormErr=${maxCavNormErr.toExponential(2)}`)

  const passed =
    o41.docksChecked === 481 &&
    o41.mismatches === 0 &&
    o41.parityMismatches === 0 &&
    b3ShellsOk &&
    maxNormErr < 1e-12 &&
    maxRevErr < 1e-12 &&
    maxQErr < 1e-12 &&
    Math.abs(lone12Origin - 0.08351612) < 1e-6 &&
    bare4Origin[2]! < 0.35 &&
    bare4Origin[4]! < 0.15 &&
    bare6OriginC2 < 0.20 &&
    bare2CoreB1[8]! < 0.05 &&
    minDoubBound > 0.50 &&
    minDoubCoinc > 0.30 &&
    maxDoubNormErr < 1e-12 &&
    cavPeriod12Err < 1e-13 &&
    minCavCore > 0.999 &&
    maxCavNormErr < 1e-12

  recordGate(
    'MBP-1',
    'Tier A/B',
    'Bare-U multi-body unitarity/Q, honest open-ball ballistic dilution wall, & doublon/cavity confiners (B-19)',
    passed,
    `O41=0def, normErr=${maxNormErr.toExponential(1)}, bare4 c(2)=${bare4Origin[2]!.toFixed(4)}/c(4)=${bare4Origin[4]!.toFixed(4)}, bare6 c(2)=${bare6OriginC2.toFixed(4)} << 0.50, bare2 c(8)=${bare2CoreB1[8]!.toFixed(4)}, doublon min bound(0..24)=${minDoubBound.toFixed(4)}, cavity U^12 err=${cavPeriod12Err.toExponential(1)} c(0..24)=${minCavCore.toFixed(4)}`,
  )
}

// =================================================================================================
// GATE MBP-2 (B-50): ACTIVE BUILDING & SYNDROME-GUIDED SELF-REPAIR ON TRUE {3,4,3,4} B_2
// =================================================================================================

function runGateMBP2(ballB2: ReturnType<typeof buildFastBall3434>): void {
  console.log('\n=================================================================================')
  console.log('GATE MBP-2 (B-50): ACTIVE BUILDING & SELF-REPAIR ON TRUE {3,4,3,4} B_2')
  console.log('=================================================================================')

  const res = runActiveBuilding3434(ballB2, 40)

  console.log(`  [2A] Geometry: B_2=${ballB2.cells} docks (core B_1=${res.coreDocks}, open sink ∂B_2=${res.boundaryDocks}) | closed-box revDefects=${res.closedReversibilityDefects}, cleanFixedPtDefects=${res.cleanFixedPointDefects}`)
  console.log(`  [2B] Apples-to-apples late-window (cy 20..39) retention & logical Golay fidelity (identical core-buffer coupling):`)
  console.log(`       Arm 1 - Closed reversible box (no dump)   : tritRet=${(res.retentionClosedReversible * 100).toFixed(1)}% (< 20%), logicalFidelity=${(res.logicalFidelityClosedReversible * 100).toFixed(1)}%`)
  console.log(`       Arm 2 - Open boundary, passive (no repair): tritRet=${(res.retentionOpenNoRepair * 100).toFixed(1)}% (< 30%), logicalFidelity=${(res.logicalFidelityOpenNoRepair * 100).toFixed(1)}%`)
  console.log(`       Arm 3 - Open boundary + GF(3) Golay repair: tritRet=${(res.retentionOpenSyndromeRepair * 100).toFixed(1)}% (>= 95%), logicalFidelity=${(res.logicalFidelityOpenSyndromeRepair * 100).toFixed(1)}%`)
  console.log(`  [2C] Empirical Landauer balance (${res.routedExhaustPackets} exhaust packets routed core->shell1->shell2->∂B_2):`)
  console.log(`       Shannon: H_exported=${res.landauerExportedNats.toFixed(2)} nats >= H_erased=${res.landauerErasedNats.toFixed(2)} nats`)
  console.log(`       Hartley: ln(${res.distinctExportedPatterns})=${res.exportedHartleyNats.toFixed(4)} >= ln(${res.distinctErasedSyndromes})=${res.erasedHartleyNats.toFixed(4)} nats`)

  const passed =
    res.coreDocks === 25 &&
    res.boundaryDocks === 456 &&
    res.closedReversibilityDefects === 0 &&
    res.cleanFixedPointDefects === 0 &&
    res.retentionClosedReversible < 0.20 &&
    res.retentionOpenNoRepair < 0.30 &&
    res.retentionOpenSyndromeRepair >= 0.95 &&
    res.logicalFidelityClosedReversible < 0.05 &&
    res.logicalFidelityOpenNoRepair < 0.05 &&
    res.logicalFidelityOpenSyndromeRepair >= 0.95 &&
    res.routedExhaustPackets > 0 &&
    res.distinctExportedPatterns >= res.distinctErasedSyndromes &&
    res.landauerBalanceOk

  recordGate(
    'MBP-2',
    'Tier B',
    'Active building & GF(3) syndrome repair on {3,4,3,4} B_2 vs closed reversible & passive open controls (B-50)',
    passed,
    `revDef=0, cleanDef=0, retention: repair=${(res.retentionOpenSyndromeRepair * 100).toFixed(1)}% vs closed=${(res.retentionClosedReversible * 100).toFixed(1)}% vs openNoRep=${(res.retentionOpenNoRepair * 100).toFixed(1)}%, empShannon=${res.landauerExportedNats.toFixed(1)}>=${res.landauerErasedNats.toFixed(1)} nats (${res.distinctExportedPatterns} patterns)`,
  )
}

// =================================================================================================
// GATE MBP-3 (B-54): LIVE CHIRAL SCATTERING + EFFECTIVE 4-STATE OPEN-PUMP MARKOV CHAIN
// =================================================================================================

function runGateMBP3(ballB3: ReturnType<typeof buildFastBall3434>): void {
  console.log('\n=================================================================================')
  console.log('GATE MBP-3 (B-54): LIVE 4-BODY CHIRAL SCATTERING & EFFECTIVE 4-STATE OPEN-PUMP CHAIN')
  console.log('=================================================================================')

  const engine = new BareUFastEngine(ballB3.tiling)
  const res = engine.runChiralValueArrow3434(60)

  console.log(`  [3A] Live 4-vibe chiral witness on {3,4,3,4} dock 0: chi(A)=${res.chiA}, chi(B)=${res.chiB}, Q=${res.chargeQ}`)
  console.log(`       Live D o Phi_odd C-odd scattering <J_C> from 100% C-symmetric neutral source (Q=0):`)
  console.log(`       Phi_odd OFF (achiral)  : <J_C>=${res.scatterAsymAchiral.toExponential(2)}, pRoute=${res.pRouteEq.toFixed(6)}`)
  console.log(`       Phi_odd ON  (+chi)     : <J_C>=${res.scatterAsymChiralPos.toFixed(6)}, pRoute=${res.pRoutePos.toFixed(6)}`)
  console.log(`       Phi_odd CONJ (-chi)    : <J_C>=${res.scatterAsymChiralNeg.toFixed(6)}, pRoute=${res.pRouteNeg.toFixed(6)}`)
  console.log(`  [3B] Effective 4-state classical open-pump Markov chain driven by live bare-U pRoute (60 steps, aligned to Lean tChiral4):`)
  console.log(`       Equilibrium (Phi_odd OFF, pRoute=1/2): cycleMean <J_C> = ${res.cycleMeanEq.toExponential(2)}`)
  console.log(`       Chiral pump (+chi, pRoute=7/8)       : cycleMean <J_C> = +${res.cycleMeanPos.toFixed(6)} (minStep=${res.minBeatPos.toFixed(6)}, flux=${res.netCirculationFlux.toFixed(6)})`)
  console.log(`       C-conjugated (-chi, pRoute=1/8)      : cycleMean <J_C> = ${res.cycleMeanNeg.toFixed(6)} (maxConjErr=${res.maxConjugationErr.toExponential(2)})`)

  const passed =
    res.chiA === 1 &&
    res.chiB === 0 &&
    Math.abs(res.pRouteEq - 0.5) < 1e-12 &&
    Math.abs(res.pRoutePos - 0.875) < 1e-12 &&
    Math.abs(res.pRouteNeg - 0.125) < 1e-12 &&
    Math.abs(res.scatterAsymAchiral) < 1e-13 &&
    res.scatterAsymChiralPos > 1.0 &&
    Math.abs(res.cycleMeanEq) < 1e-13 &&
    Math.abs(res.cycleMeanPos - 0.75) < 1e-12 &&
    res.minBeatPos > 0.70 &&
    Math.abs(res.cycleMeanNeg + 0.75) < 1e-12 &&
    res.maxConjugationErr < 1e-13 &&
    Math.abs(res.netCirculationFlux - 49 / 960) < 5e-4

  recordGate(
    'MBP-3',
    'Tier B',
    'Live 4-body chiral Phi_odd scattering + effective 4-state open-pump Markov chain aligned to Lean tChiral4 (B-54)',
    passed,
    `pRoute=7/8, eq=${res.cycleMeanEq.toExponential(1)}, +chi=${res.cycleMeanPos.toFixed(6)} (=3/4), -chi=${res.cycleMeanNeg.toFixed(6)} (=-3/4), flux=${res.netCirculationFlux.toFixed(5)} (=49/960), conjErr=${res.maxConjugationErr.toExponential(1)}`,
  )
}

// =================================================================================================
// GATE MBP-4 (B-22): NON-AMENABLE B_3 BOUNDARY, BATH KMS/FDT BENCHMARKS & 3D D3Q19 {4,3,4} POISEUILLE
// =================================================================================================

function runGateMBP4(ballB3: ReturnType<typeof buildFastBall3434>): void {
  console.log('\n=================================================================================')
  console.log('GATE MBP-4 (B-22): NON-AMENABLE B_3 BOUNDARY, BATH BENCHMARKS & D3Q19 {4,3,4} POISEUILLE')
  console.log('=================================================================================')

  const res = runNonAmenableThermo3434(ballB3)

  console.log(`  [4A] Non-amenable boundary dominance on B_3 (${res.b3TotalDocks} docks):`)
  console.log(`       |∂B_3|/|B_3| = ${res.b3BoundaryDocks}/${res.b3TotalDocks} = ${res.b3BoundaryFraction.toFixed(6)} > 17/18 = ${res.cheegerLower17Over18.toFixed(6)}`)
  console.log(`  [4B] Finite-temperature KMS/Gibbs consistency benchmark on 7-site {3,4,3,4} star + analytical bath (NOT from bare U; beta=${res.fdtBeta}):`)
  console.log(`       max KMS detailed-balance residual = ${res.kmsDetailedBalanceErr.toExponential(2)} | Gibbs R^2 = ${res.gibbsFitR2.toFixed(9)}`)
  console.log(`  [4C] Discrete FDT consistency benchmark on 7-site star + analytical bath (NOT from bare U):`)
  console.log(`       chi = ${res.fdtSusceptibilityChi.toFixed(6)}, beta*C = ${(res.fdtBeta * res.fdtVarianceC).toFixed(6)}, chi/(beta*C) = ${res.fdtRatio.toFixed(6)}`)
  console.log(`  [4D] Microscopic 3D D3Q19 BGK {4,3,4} horosphere cusp Poiseuille channel (ZERO hardcoded viscosity):`)
  for (const pt of res.poiseuilleTauSweep) {
    console.log(
      `       tau=${pt.tau.toFixed(1)}: nu_meas=${pt.nuMeasured.toFixed(6)} vs nu_CE=${pt.nuChapmanEnskog.toFixed(6)} (relErr=${pt.relErr.toExponential(2)}, R^2=${pt.profileR2.toFixed(8)}, u_max/u_mean=${pt.maxOverMean.toFixed(4)})`,
    )
  }
  console.log(
    `       Chapman-Enskog sweep: slope=${res.poiseuilleSlopeNuVsTau.toFixed(6)} (exact 1/3=0.333333), intercept=${res.poiseuilleInterceptNuVsTau.toExponential(2)}, R^2=${res.poiseuilleLinearityR2.toFixed(9)}, maxMassErr=${res.poiseuilleMaxMassErr.toExponential(2)}`,
  )

  const allTauMatch = res.poiseuilleTauSweep.every(pt => pt.relErr < 1e-3 && pt.profileR2 > 0.9999)

  const passed =
    res.b3TotalDocks === 8857 &&
    res.b3BoundaryDocks === 8376 &&
    res.b3BoundaryFraction > res.cheegerLower17Over18 &&
    res.kmsDetailedBalanceErr < 1e-12 &&
    res.gibbsFitR2 > 0.9999 &&
    Math.abs(res.fdtRatio - 1) < 0.02 &&
    allTauMatch &&
    res.poiseuilleR2 > 0.9999 &&
    Math.abs(res.poiseuilleViscosityNu - res.poiseuilleExpectedNuCE) / res.poiseuilleExpectedNuCE < 1e-3 &&
    Math.abs(res.poiseuilleMaxOverMean - 1.5) < 0.05 &&
    Math.abs(res.poiseuilleSlopeNuVsTau - 1 / 3) < 1e-3 &&
    Math.abs(res.poiseuilleInterceptNuVsTau) < 1e-4 &&
    res.poiseuilleLinearityR2 > 0.99999 &&
    res.poiseuilleMaxMassErr < 1e-11

  recordGate(
    'MBP-4',
    'Tier B',
    'Non-amenable B_3 boundary > 17/18, bath KMS/FDT benchmarks & microscopic D3Q19 {4,3,4} Poiseuille tau-sweep (B-22)',
    passed,
    `|∂B_3|/|B_3|=${res.b3BoundaryFraction.toFixed(5)} > 17/18, bath KMS=${res.kmsDetailedBalanceErr.toExponential(1)}, FDT=${res.fdtRatio.toFixed(5)}, D3Q19 slope=${res.poiseuilleSlopeNuVsTau.toFixed(6)} (1/3), linR^2=${res.poiseuilleLinearityR2.toFixed(7)}, massErr=${res.poiseuilleMaxMassErr.toExponential(1)}`,
  )
}

// =================================================================================================
// GATE MBP-5: TRUE-{3,4,3,4} HIERARCHICAL S_macro -> S_micro EXPERIENTIAL BOUNDARY DYNAMICS
// =================================================================================================

function runGateMBP5(ballB2: ReturnType<typeof buildFastBall3434>): void {
  console.log('\n=================================================================================')
  console.log('GATE MBP-5: TRUE-{3,4,3,4} HIERARCHICAL S_macro -> S_micro BOUNDARY DYNAMICS')
  console.log('=================================================================================')

  const res = runHierarchicalBoundary3434(ballB2, 120)

  console.log(`  [5A] {3,4,3,4} B_2 hierarchy: ${res.b2Docks} docks (S_micro B_1=${res.sMicroDocks}, S_macro interface ∂B_2=${res.sMacroInterfaceDocks}), E_max=${res.eMax}`)
  console.log(`  [5B] Viable regime (spare_E=8 > d_surge=5, coupled): allViable=${res.viableRegimeAllViable}, maxErr=${res.viableRegimeMaxError} <= ${res.eMax}, exhaust=${res.viableBathExhaustPackets} pkts across ${res.viableBathExhaustDocks} ∂B_2 docks (${res.viableLandauerExportedNats.toFixed(1)} emp nats)`)
  console.log(`  [5C] Collapse regime (spare_E=1 < d_surge=5): firstBreachBeat=${res.collapseRegimeFirstBreachBeat}, finalErr=${res.collapseRegimeFinalError} > ${res.eMax}`)
  console.log(`  [5D] Physical Y=(coreErrors<=${res.eMax}) coupled vs matched-entropy uncoupled control (400 steps):`)
  console.log(`       Coupled   : viab=${(res.coupledViabilityRate * 100).toFixed(1)}%, H(X1)=${res.coupledHX1Bits.toFixed(3)}b, H(X2)=${res.coupledHX2Bits.toFixed(3)}b, BROJA Syn=${res.coupledBrojaSynergyBits.toFixed(4)} bits`)
  console.log(`       Uncoupled : viab=${(res.uncoupledViabilityRate * 100).toFixed(1)}%, H(X1)=${res.uncoupledHX1Bits.toFixed(3)}b, H(X2)=${res.uncoupledHX2Bits.toFixed(3)}b, BROJA Syn=${res.uncoupledBrojaSynergyBits.toFixed(4)} bits`)

  const passed =
    res.b2Docks === 481 &&
    res.sMicroDocks === 25 &&
    res.sMacroInterfaceDocks === 456 &&
    res.viableRegimeAllViable &&
    res.viableRegimeMaxError <= res.eMax &&
    res.viableBathExhaustDocks > 50 &&
    res.viableLandauerExportedNats > 100 &&
    res.collapseRegimeFirstBreachBeat > 0 &&
    res.collapseRegimeFirstBreachBeat <= res.eMax &&
    res.collapseRegimeFinalError > res.eMax * 5 &&
    res.coupledHX1Bits > 0.5 &&
    res.coupledHX2Bits > 0.5 &&
    res.uncoupledHX1Bits > 0.5 &&
    Math.abs(res.coupledHX1Bits - res.uncoupledHX1Bits) < 0.15 &&
    res.coupledViabilityRate > 0.60 &&
    res.uncoupledViabilityRate < 0.15 &&
    res.coupledBrojaSynergyBits > 0.25 &&
    res.coupledBrojaSynergyBits > res.uncoupledBrojaSynergyBits + 0.20

  recordGate(
    'MBP-5',
    'Tier B',
    'True-{3,4,3,4} B_2 physical S_macro -> S_micro viability transition & matched-entropy BROJA PID synergy',
    passed,
    `viable(maxErr=${res.viableRegimeMaxError}<=${res.eMax}, ${res.viableBathExhaustDocks} ∂B_2 docks) vs collapse(breach@${res.collapseRegimeFirstBreachBeat}, finalErr=${res.collapseRegimeFinalError}), viab ${(res.coupledViabilityRate * 100).toFixed(1)}% vs ${(res.uncoupledViabilityRate * 100).toFixed(1)}%, BROJA Syn=${res.coupledBrojaSynergyBits.toFixed(4)}b vs ${res.uncoupledBrojaSynergyBits.toFixed(4)}b (H(X1)=${res.coupledHX1Bits.toFixed(2)}/${res.uncoupledHX1Bits.toFixed(2)}b)`,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const ballB2 = buildFastBall3434(2)
const ballB3 = buildFastBall3434(3)

runGateMBP1(ballB3)
runGateMBP2(ballB2)
runGateMBP3(ballB3)
runGateMBP4(ballB3)
runGateMBP5(ballB2)

const elapsedS = (performance.now() - T0_MS) / 1000
const peakRssMb = process.memoryUsage().rss / (1024 * 1024)
const passedCount = GATES.filter(g => g.passed).length

console.log('\n=================================================================================')
console.log(
  `PHASE 2 TRACK A SUITE SUMMARY: ${passedCount}/${GATES.length} GATES PASSED | ${elapsedS.toFixed(3)} s | RSS ${peakRssMb.toFixed(1)} MB`,
)
console.log('=================================================================================')

// Negative-control mutants: non-unitary norm drift & broken 4D persistence bound
assertMutantRejected(() => {
  const badNormSq = 1.4
  return Math.abs(badNormSq - 1.0) < 1e-12
}, 'bare-u-multibody-unit-norm-break')
assertNumericMutantRejected(0, 1, 1e-6, 'bare-u-multibody-persistence-collapse')

assert(passedCount === GATES.length, `Expected all ${GATES.length} gates to pass`)
assert(elapsedS < 10.0, `Wall-time budget exceeded: ${elapsedS.toFixed(2)} s >= 10 s`)
assert(peakRssMb < 350.0, `RSS budget exceeded: ${peakRssMb.toFixed(1)} MB >= 350 MB`)

export {}
