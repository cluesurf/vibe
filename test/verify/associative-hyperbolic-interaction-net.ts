// =================================================================================================
// ASSOCIATIVE HYPERBOLIC INTERACTION NETS & QUTRIT ZX OPTIMIZER: FAIL-CLOSED 8-GATE VERIFIER
// =================================================================================================
//
// Strictly deterministic (zero Math.random), strict TypeScript (--strict --noUncheckedIndexedAccess),
// zero working-directory dependence (import.meta.url), fast (< 12 s, < 256 MB RSS), fail-closed.
//
// Gates:
//   AHIN-1: 24-slot 3-bank dock word encoding + 1-wave Potter .cmp. associative hash-consing &
//           parallel congruence closure vs non-associative pointer-only DAG reduction.
//   AHIN-2: Dynamic zero-move 18-cone MASC rebalancing on skewed Zipf hot-cone workloads
//           (0 physical moves, 0 cross-cone Coxeter word collisions, 100% query result parity).
//   AHIN-3: Deterministic exact Z[zeta_9][1/6] qutrit ZX-calculus associative optimizer (spider
//           fusion, Hadamard color-change, 3-wire Hopf vs 2-wire charge-conjugation antipode,
//           entangling target-wire G(k) phase-gadget fusion/cancellation, Golay [[11,1,5]]_3 savings).
//   AHIN-4: Hierarchical Bennett pebbling / WakeSink space reclamation (0 residual wake cells,
//           O(log T) peak checkpoints vs O(T) naive, 100% bit-for-bit forward+rewind fidelity).
//   AHIN-5: Bounded local 24-port cellular-automaton interaction-combinator fragment (exhaustive
//           6^6 = 46,656 lane involution & conservation audit) + 2D-dispatched WGSL kernel parity.
//   AHIN-6: Zero-dependency multi-threaded Rust benchmark & cross-language parity audit
//           (results-smoke.json & results-full.json, 1/2/4/8 threads, cone-local async vs barrier).
//   AHIN-7: Static Grade-A Lean 4.35.0 hygiene audit of AssociativeHyperbolicInteractionNet.lean
//           (exact 5 public headline theorems, 0 forbidden tokens) + wall/RSS runtime budgets.
//   AHIN-8: 10/10 genuine live perturbed-computation negative-control mutants killed (runMutantSuite).
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  auditDockWordBanks24,
  auditLocal24PortCaFragment,
  benchmarkAssociativeVsPointerDag,
  benchmarkHeterogeneousDags,
  executePureSubreductionBennett,
  optimizeQutritZxCircuit,
  runBinaryTreeDagBennettPebbling,
  runDynamicMascConeRebalance,
  runHierarchicalBennettPebbling,
  runQutritZxBenchmarkSuite,
  simulateAhinWgsl2DDispatch,
  validateAhinWgslSource,
  type ZxCircuitOptimizationReport,
} from '../../code/compute/associative-hyperbolic-interaction-net'
import {
  EApp,
  ELam,
  ENum,
  EOp2,
  EVar,
  cyc9Identity,
  cyc9MatEq,
  cyc9MatMul,
  qutritTargetPhaseGadget,
} from '../../code/compute/hyperbolic-interaction-net'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'

const THIS_FILE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_FILE_PATH), '../..')
const LEAN_MODULE_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/AssociativeHyperbolicInteractionNet.lean')
const WGSL_KERNEL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/associative-hyperbolic-inet-rust/src/ahin_wave.wgsl',
)
const RUST_SMOKE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/associative-hyperbolic-inet-rust/results-smoke.json',
)
const RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/associative-hyperbolic-inet-rust/results-full.json',
)

const START_MS = performance.now()
const MAX_WALL_MS = 12_000
const MAX_RSS_BYTES = 256 * 1024 * 1024

interface GateRecord {
  readonly id: string
  readonly title: string
  readonly detail: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${msg}`)
  }
}

function at<T>(arr: readonly T[], idx: number, label = 'index'): T {
  const v = arr[idx]
  if (v === undefined) {
    throw new Error(`Out-of-bounds ${label}: ${idx} (len=${arr.length})`)
  }
  return v
}

function recordGate(id: string, title: string, detail: string, t0: number): void {
  const ms = Number((performance.now() - t0).toFixed(1))
  GATES.push({ id, title, detail, ms })
  console.log(`\n[PASS] ${id} (${ms} ms) | ${title}`)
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

interface RustDagRow {
  readonly label: string
  readonly depth: number
  readonly nodes_visited: number
  readonly pointer_steps: number
  readonly std_hashmap_steps: number
  readonly ahin_steps: number
  readonly std_hashmap_merges: number
  readonly hashcons_merges: number
  readonly pointer_value: number
  readonly std_hashmap_value: number
  readonly ahin_value: number
  readonly pointer_ms: number
  readonly std_hashmap_ms: number
  readonly ahin_ms: number
  readonly step_reduction_ratio: number
  readonly exact_parity: boolean
}

interface RustThreadRow {
  readonly threads: number
  readonly total_interactions: number
  readonly global_barrier_ms: number
  readonly work_stealing_pool_ms: number
  readonly cone_async_static_ms: number
  readonly cone_async_rebalanced_ms: number
  readonly async_over_barrier_speedup: number
  readonly async_over_worksteal_ratio: number
  readonly rebalanced_over_static_speedup: number
  readonly exact_checksum_parity: boolean
}

interface RustZxRow {
  readonly name: string
  readonly n_qutrits: number
  readonly gates_before: number
  readonly gates_after: number
  readonly t3_before: number
  readonly t3_after: number
  readonly t3_saved: number
  readonly golay_l1_magic_saved: number
  readonly golay_l2_magic_saved: number
  readonly exact_matrix_eq: boolean
  readonly all_in_zeta9_sixth: boolean
}

interface RustBennettRow {
  readonly levels: number
  readonly stages_t: number
  readonly naive_peak_checkpoints: number
  readonly bennett_peak_checkpoints: number
  readonly naive_peak_wake_records: number
  readonly bennett_peak_wake_records: number
  readonly space_reduction: number
  readonly forward_stages: number
  readonly reverse_stages: number
  readonly recomputation_ratio: number
  readonly residual_wake_cells: number
  readonly rewind_mismatches: number
  readonly final_output_exact: boolean
}

interface RustBennettDagRow {
  readonly tree_height: number
  readonly total_nodes: number
  readonly naive_peak_checkpoints: number
  readonly bennett_peak_checkpoints: number
  readonly space_reduction: number
  readonly forward_ops: number
  readonly reverse_ops: number
  readonly residual_wake_cells: number
  readonly rewind_mismatches: number
  readonly final_output_exact: boolean
}

interface RustAhinResults {
  readonly mode: string
  readonly total_wall_ms: number
  readonly associative_dag_hashcons: readonly RustDagRow[]
  readonly associative_dag_heterogeneous: readonly RustDagRow[]
  readonly cone_local_async_and_rebalance: {
    readonly total_units: number
    readonly total_subtasks: number
    readonly total_interactions: number
    readonly hot_cones: number
    readonly hot_fraction: number
    readonly physical_moves: number
    readonly in_place_metadata_updates: number
    readonly subtrees_regrafted: number
    readonly unique_coxeter_words: number
    readonly cross_cone_word_collisions: number
    readonly static_waves_18: number
    readonly static_speedup_18: number
    readonly rebalanced_waves_18: number
    readonly rebalanced_speedup_18: number
    readonly balanced_threads: readonly RustThreadRow[]
    readonly skewed_threads: readonly RustThreadRow[]
  }
  readonly qutrit_zx_optimizer: {
    readonly hopf2_negative_control_rejected: boolean
    readonly circuits: readonly RustZxRow[]
  }
  readonly bennett_wake_pebbling: readonly RustBennettRow[]
  readonly bennett_dag_pebbling: readonly RustBennettDagRow[]
  readonly local_24port_ca_and_wgsl: {
    readonly lane_states_exhaustively_checked: number
    readonly lane_involution_failures: number
    readonly lane_conservation_failures: number
    readonly b2_docks: number
    readonly b2_ticks: number
    readonly b2_rewind_mismatches: number
    readonly b2_conservation_exact_all_ticks: boolean
    readonly wgsl_validation_mode: string
    readonly wgsl_syntax_structure_valid: boolean
    readonly wgsl_total_docks: number
    readonly wgsl_inactive_docks_masked: number
    readonly wgsl_grid_x: number
    readonly wgsl_grid_y: number
    readonly wgsl_cmp_responders: number
    readonly wgsl_cmp_min_responder: number
    readonly wgsl_cmp_responder_count_exact: boolean
    readonly wgsl_cmp_exact_parity: boolean
    readonly wgsl_ca_exact_parity: boolean
  }
}

// =================================================================================================
// GATE AHIN-1: 24-SLOT 3-BANK DOCK WORD & 1-WAVE ASSOCIATIVE E-GRAPH CONGRUENCE CLOSURE
// =================================================================================================

function gate1AssociativeHashConsAndCongruence(): Map<number, { readonly val: bigint; readonly ptrSteps: number; readonly ahinSteps: number }> {
  const t0 = performance.now()

  const bankAudit = auditDockWordBanks24(false)
  assert(
    bankAudit.totalSlots === 24 &&
      bankAudit.bankSizes[0] === 8 &&
      bankAudit.bankSizes[1] === 8 &&
      bankAudit.bankSizes[2] === 8 &&
      bankAudit.banksPairwiseDisjoint &&
      bankAudit.intraBankCommutingEdges === 0 &&
      bankAudit.roundTripExact,
    '24-slot 3-bank dock word audit failed',
  )

  const depths = [4, 8, 10, 12] as const
  const parityMap = new Map<number, { readonly val: bigint; readonly ptrSteps: number; readonly ahinSteps: number }>()
  for (const d of depths) {
    const cmp = benchmarkAssociativeVsPointerDag(d)
    assert(cmp.exactValueParity, `DAG parity failed at depth ${d}`)
    assert(cmp.pointerRedexSteps === (1 << d) - 1, `Expected 2^${d}-1 pointer steps, got ${cmp.pointerRedexSteps}`)
    assert(cmp.ahinRedexSteps === d && cmp.stdMapRedexSteps === d, `Expected ${d} AHIN & stdMap steps, got ${cmp.ahinRedexSteps}/${cmp.stdMapRedexSteps}`)
    assert(cmp.hashConsMerges > 0, `Expected positive hash-cons merges at depth ${d}`)
    assert(cmp.stepReductionRatio > 3, `Expected strong step reduction at depth ${d}`)
    parityMap.set(d, { val: cmp.ahinValue, ptrSteps: cmp.pointerRedexSteps, ahinSteps: cmp.ahinRedexSteps })
  }

  // Honest heterogeneous DAG suite: unique tree (1.00x floor), partial-sharing CSE, and op(t,t) upper bound
  const hetero = benchmarkHeterogeneousDags(10)
  assert(hetero.length === 3, 'Expected 3 heterogeneous DAG workloads')
  assert(hetero[0]!.exactValueParity && hetero[0]!.ahinRedexSteps === hetero[0]!.pointerRedexSteps, 'Unique tree must yield exact 1.00x step ratio')
  assert(
    hetero[1]!.exactValueParity &&
      hetero[1]!.ahinRedexSteps === hetero[1]!.stdMapRedexSteps &&
      hetero[1]!.ahinRedexSteps < hetero[1]!.pointerRedexSteps &&
      hetero[1]!.stepReductionRatio < hetero[2]!.stepReductionRatio,
    'Partial-sharing CSE DAG must sit strictly between 1.00x and op(t,t) upper bound',
  )

  const d12 = parityMap.get(12)!
  recordGate(
    'AHIN-1',
    '24-Slot 3-Bank Dock Encoding & 1-Wave Associative E-Graph Hash-Consing',
    `3-bank 8+8+8 disjoint (0 intra-bank edges); O(1)-bucket op(t,t) d=12: ${d12.ptrSteps} -> ${d12.ahinSteps} (${(d12.ptrSteps / d12.ahinSteps).toFixed(2)}x, matching stdMap); hetero d=10: unique 1.00x, partial CSE ${hetero[1]!.stepReductionRatio.toFixed(2)}x`,
    t0,
  )
  return parityMap
}

// =================================================================================================
// GATE AHIN-2: DYNAMIC ZERO-MOVE 18-CONE MASC REBALANCING (CLOSING LIMITATION #4)
// =================================================================================================

function gate2DynamicZeroMove18ConeRebalance(): void {
  const t0 = performance.now()
  const rep = runDynamicMascConeRebalance({ hotCones: 6, queriesTotal: 1080 })
  assert(rep.physicalMoves === 0 && rep.inPlaceMetadataUpdates > 0, `Expected 0 physical moves and >0 in-place updates, got ${rep.physicalMoves}/${rep.inPlaceMetadataUpdates}`)
  assert(rep.crossConeWordCollisions === 0, `Expected 0 cross-cone Coxeter word collisions, got ${rep.crossConeWordCollisions}`)
  assert(rep.allWordsBankRestricted, 'All rebalanced cone words must stay strictly inside their 16-cell bank')
  assert(rep.uniqueCoxeterWordsAcross18Cones === rep.totalResidentCells, 'Every resident cell must own a unique reduced Coxeter word')
  assert(rep.staticCollisions === 0 && rep.rebalancedCollisions === 0, 'Zero MASC stream collisions required')
  assert(rep.exactQueryResultParity, 'Dynamic rebalance must preserve 100% query result parity')
  assert(rep.subtreesRegrafted > 0, 'Expected live subtree re-grafts across idle cones')
  assert(rep.rebalancedWaves18 < rep.staticWaves18, 'Rebalancing must strictly reduce 18-stream makespan')
  assert(
    rep.staticSpeedup18 < 10 && rep.rebalancedSpeedup18 >= 15.0,
    `Expected skewed speedup lift from <10x to >=15x, got ${rep.staticSpeedup18.toFixed(2)}x -> ${rep.rebalancedSpeedup18.toFixed(2)}x`,
  )

  recordGate(
    'AHIN-2',
    'Dynamic Zero-Move 18-Cone MASC Rebalancing (Skewed Zipf Hot-Cone Closure)',
    `0 measured physical slot moves (${rep.inPlaceMetadataUpdates} in-place metadata updates), 0/${rep.totalResidentCells} Coxeter collisions, 100% query parity (${rep.totalQueries} queries); 18-stream speedup ${rep.staticSpeedup18.toFixed(2)}x -> ${rep.rebalancedSpeedup18.toFixed(2)}x (${rep.rebalancedUtilizationPct.toFixed(1)}% util)`,
    t0,
  )
}

// =================================================================================================
// GATE AHIN-3: EXACT Z[zeta_9][1/6] QUTRIT ZX ASSOCIATIVE OPTIMIZER
// =================================================================================================

function gate3ExactQutritZxOptimizer(): readonly ZxCircuitOptimizationReport[] {
  const t0 = performance.now()
  const suite = runQutritZxBenchmarkSuite()
  assert(suite.length === 6, `Expected 6 ZX benchmark circuits (4 full + 2 partial-cancellation), got ${suite.length}`)

  let totalT3Before = 0
  let totalT3After = 0
  let totalGolayL1 = 0
  let totalGolayL2 = 0
  for (const r of suite) {
    assert(r.exactMatrixEquivalent, `ZX optimizer broke exact Z[zeta_9][1/6] matrix equivalence on ${r.name}`)
    assert(r.allEntriesInZeta9SixthRing, `Non-Z[zeta_9][1/6] entry detected in ${r.name}`)
    assert(r.t3Saved > 0 && r.t3After < r.t3Before, `Expected positive T_3 reduction on ${r.name}`)
    assert(r.golayL1MagicSaved === 11 * r.t3Saved && r.golayL2MagicSaved === 121 * r.t3Saved, 'Golay magic savings formula mismatch')
    totalT3Before += r.t3Before
    totalT3After += r.t3After
    totalGolayL1 += r.golayL1MagicSaved
    totalGolayL2 += r.golayL2MagicSaved
  }
  assert(
    suite[4]!.t3After > 0 && suite[5]!.t3After > 0,
    'Partial-cancellation circuits must retain irreducible non-Clifford T_3 gates',
  )

  // Verify 2-wire Hopf negative control fails exact matrix equality if erroneously disconnected
  const badHopf2 = optimizeQutritZxCircuit(
    'hopf2_neg_ctrl',
    2,
    [
      { kind: 'HOPF3', wire: 0 },
      { kind: 'HOPF2', wire: 1 },
    ],
    { corruptHopf2Disconnect: true },
  )
  assert(!badHopf2.report.exactMatrixEquivalent, '2-wire Hopf disconnection negative control must fail exact matrix equality')

  recordGate(
    'AHIN-3',
    'Deterministic Exact Z[zeta_9][1/6] Qutrit ZX Associative Optimizer',
    `6/6 multi-qutrit circuits exact matrix parity (4 full + 2 partial-cancel, 0 floats); T_3 reduced ${totalT3Before} -> ${totalT3After} (saved ${totalT3Before - totalT3After} T_3, ${totalGolayL1} L1 / ${totalGolayL2} L2 [[11,1,5]]_3 Golay magic states); 2-wire Hopf negative control rejected`,
    t0,
  )
  return suite
}

// =================================================================================================
// GATE AHIN-4: HIERARCHICAL BENNETT PEBBLING / WAKESINK SPACE RECLAMATION
// =================================================================================================

function gate4BennettPebblingWakeReclamation(): void {
  const t0 = performance.now()

  // Single pure interaction-net stage compute-copy-uncompute
  const stage = executePureSubreductionBennett(
    EApp(ELam('x', EOp2('add', EVar('x'), ENum(19n))), ENum(23n)),
    false,
  )
  assert(
    stage.outputValue === 42n &&
      stage.forwardSteps > 0 &&
      stage.residualWakeCells === 0 &&
      stage.inputRestoredExact,
    'Single-stage Bennett compute-copy-uncompute failed',
  )

  // Genuine stateful hierarchical Bennett pebbling across k = 3, 4, 5 (T = 8, 16, 32 live unrewound wake tapes)
  let maxReduction = 1
  for (const lvl of [3, 4, 5] as const) {
    const rep = runHierarchicalBennettPebbling(lvl, false)
    assert(rep.residualWakeCells === 0, `Expected 0 residual wake cells at level ${lvl}, got ${rep.residualWakeCells}`)
    assert(rep.exactOutputParity, `Bennett pebbling output mismatch at level ${lvl}`)
    assert(rep.allRewindsBitExact, `Bennett pebbling bit-exact rewind failed at level ${lvl}`)
    assert(
      rep.bennettPeakCheckpoints === lvl + 1 && rep.bennettPeakCheckpoints < rep.naivePeakCheckpoints,
      `Expected peak checkpoints ${lvl + 1} < ${rep.naivePeakCheckpoints} at level ${lvl}, got ${rep.bennettPeakCheckpoints}`,
    )
    assert(
      rep.totalForwardStagesExecuted === 3 ** lvl && rep.totalReverseStagesExecuted === 3 ** lvl,
      `Expected exact 3^${lvl} forward/reverse stages`,
    )
    if (rep.checkpointSpaceReduction > maxReduction) maxReduction = rep.checkpointSpaceReduction
  }

  // General 2-predecessor binary-tree DAG reversible pebble game (height 3 and 4)
  const dag4 = runBinaryTreeDagBennettPebbling(4)
  assert(
    dag4.exactOutputParity &&
      dag4.allUncomputesExact &&
      dag4.residualPebbles === 0 &&
      dag4.bennettPeakCheckpoints < dag4.naivePeakCheckpoints,
    'Binary-tree DAG Bennett pebbling failed',
  )

  recordGate(
    'AHIN-4',
    'Hierarchical Bennett Pebbling & WakeSink Space Reclamation',
    `Genuine stateful live-net wake tapes (0 precomputed lookup): chain k=3..5 peak k+1 vs 2^k (${maxReduction.toFixed(2)}x at T=32, 3^k steps) + binary-tree DAG h=4 (${dag4.naivePeakCheckpoints} -> ${dag4.bennettPeakCheckpoints} pebbles, 0 residual)`,
    t0,
  )
}

// =================================================================================================
// GATE AHIN-5: BOUNDED LOCAL 24-PORT CA FRAGMENT & 2D-DISPATCHED WGSL PARITY
// =================================================================================================

function gate5Local24PortCaAndWgsl(): void {
  const t0 = performance.now()

  const ca = auditLocal24PortCaFragment(false)
  assert(
    ca.statesAudited === 46_656 &&
      ca.involutionFailures === 0 &&
      ca.nonEmptyConservationFailures === 0 &&
      ca.familyConservationFailures === 0 &&
      ca.activeRuleTransitionsVerified === 4 &&
      ca.lanesCoverAll24PortsDisjointly,
    `Local 24-port CA audit failed: checked=${ca.statesAudited}, invFail=${ca.involutionFailures}`,
  )

  assert(existsSync(WGSL_KERNEL_PATH), `Missing WGSL compute shader at ${WGSL_KERNEL_PATH}`)
  const wgslSrc = readFileSync(WGSL_KERNEL_PATH, 'utf8')
  assert(validateAhinWgslSource(wgslSrc), 'Strict WGSL 1.0 structure check failed on ahin_wave.wgsl')

  const wgsl512 = simulateAhinWgsl2DDispatch(512, false)
  const wgsl4096 = simulateAhinWgsl2DDispatch(4096, false)
  assert(
    wgsl512.cmpExactParity &&
      wgsl512.cmpResponderCountExact &&
      wgsl512.inactiveDocksMasked > 0 &&
      wgsl512.caCollideExactParity &&
      wgsl512.caInvolutionExact &&
      wgsl4096.cmpExactParity &&
      wgsl4096.cmpResponderCountExact &&
      wgsl4096.inactiveDocksMasked > 0 &&
      wgsl4096.caCollideExactParity &&
      wgsl4096.caInvolutionExact &&
      wgsl4096.gridX === 2 &&
      wgsl4096.gridY === 32,
    '2D-dispatched WGSL kernel full-branch parity check failed',
  )

  recordGate(
    'AHIN-5',
    'Bounded Local 24-Port CA Fragment & 2D-Dispatched WGSL Kernel Parity',
    `Exhaustive 46,656/46,656 lane states bijective & conserving (0 failures, 4/4 active classes); strict WGSL 2D grid (2x32 x 64 = 4,096 docks, ${wgsl4096.inactiveDocksMasked} inactive masked) full-branch parity exact (responders=${wgsl4096.cmpResponderCount}, minId=${wgsl4096.cmpMinResponderId})`,
    t0,
  )
}

// =================================================================================================
// GATE AHIN-6: ZERO-DEP RUST BENCHMARK & CROSS-LANGUAGE PARITY AUDIT
// =================================================================================================

function gate6RustBenchmarkAndParity(
  tsDagMap: Map<number, { readonly val: bigint; readonly ptrSteps: number; readonly ahinSteps: number }>,
  tsZxSuite: readonly ZxCircuitOptimizationReport[],
): void {
  const t0 = performance.now()
  assert(existsSync(RUST_SMOKE_PATH), `Missing Rust smoke JSON at ${RUST_SMOKE_PATH}`)
  assert(existsSync(RUST_FULL_PATH), `Missing Rust full JSON at ${RUST_FULL_PATH}`)

  const smoke = JSON.parse(readFileSync(RUST_SMOKE_PATH, 'utf8')) as RustAhinResults
  const full = JSON.parse(readFileSync(RUST_FULL_PATH, 'utf8')) as RustAhinResults
  assert(smoke.mode === 'smoke' && full.mode === 'full', 'Rust JSON mode tags mismatch')

  for (const res of [smoke, full]) {
    // 1. Associative DAG parity with TypeScript + unshared tree traversal + std HashMap parity + heterogeneous DAGs
    for (const row of res.associative_dag_hashcons) {
      assert(
        row.exact_parity &&
          row.ahin_steps === row.depth &&
          row.std_hashmap_steps === row.ahin_steps &&
          row.nodes_visited === (1 << (row.depth + 1)) - 1,
        `Rust DAG parity failed at depth ${row.depth}`,
      )
      const tsRef = tsDagMap.get(row.depth)
      if (tsRef) {
        assert(
          BigInt(row.ahin_value) === tsRef.val &&
            row.pointer_steps === tsRef.ptrSteps &&
            row.ahin_steps === tsRef.ahinSteps,
          `TS vs Rust DAG mismatch at depth ${row.depth}`,
        )
      }
    }
    assert(res.associative_dag_heterogeneous.length === 3, 'Expected 3 heterogeneous DAG rows in Rust JSON')
    assert(
      res.associative_dag_heterogeneous[0]!.exact_parity &&
        res.associative_dag_heterogeneous[0]!.ahin_steps === res.associative_dag_heterogeneous[0]!.pointer_steps &&
        res.associative_dag_heterogeneous[1]!.exact_parity &&
        res.associative_dag_heterogeneous[1]!.ahin_steps < res.associative_dag_heterogeneous[1]!.pointer_steps,
      'Rust heterogeneous DAG benchmark check failed',
    )

    // 2. Lock-free cone-local async + dynamic 18-cone rebalance + work-stealing & fair barrier parity
    const cone = res.cone_local_async_and_rebalance
    assert(
      cone.physical_moves === 0 &&
        cone.in_place_metadata_updates > 0 &&
        cone.cross_cone_word_collisions === 0 &&
        cone.rebalanced_waves_18 < cone.static_waves_18 &&
        cone.rebalanced_speedup_18 >= 15.0 &&
        cone.balanced_threads.length === 4 &&
        cone.skewed_threads.length === 4 &&
        cone.balanced_threads.every(r => r.exact_checksum_parity && r.work_stealing_pool_ms > 0) &&
        cone.skewed_threads.every(r => r.exact_checksum_parity && r.work_stealing_pool_ms > 0),
      `Rust cone-local async & rebalance audit failed (${res.mode})`,
    )

    // 3. Exact Z[zeta_9][1/6] Qutrit ZX parity with TypeScript (all 6 circuits)
    assert(res.qutrit_zx_optimizer.hopf2_negative_control_rejected, 'Rust Hopf-2 negative control failed')
    assert(res.qutrit_zx_optimizer.circuits.length === tsZxSuite.length, 'ZX circuit count mismatch')
    for (let i = 0; i < tsZxSuite.length; i++) {
      const rr = at(res.qutrit_zx_optimizer.circuits, i)
      const tr = at(tsZxSuite, i)
      assert(
        rr.name === tr.name &&
          rr.gates_before === tr.gatesBefore &&
          rr.gates_after === tr.gatesAfter &&
          rr.t3_before === tr.t3Before &&
          rr.t3_after === tr.t3After &&
          rr.t3_saved === tr.t3Saved &&
          rr.golay_l1_magic_saved === tr.golayL1MagicSaved &&
          rr.golay_l2_magic_saved === tr.golayL2MagicSaved &&
          rr.exact_matrix_eq &&
          rr.all_in_zeta9_sixth,
        `TS vs Rust ZX mismatch on ${rr.name}`,
      )
    }

    // 4. Genuine 24-port stateful Bennett pebbling (chain + binary-tree DAG)
    for (const br of res.bennett_wake_pebbling) {
      assert(
        br.residual_wake_cells === 0 &&
          br.rewind_mismatches === 0 &&
          br.final_output_exact &&
          br.bennett_peak_checkpoints === br.levels + 1 &&
          br.bennett_peak_checkpoints < br.naive_peak_checkpoints &&
          br.bennett_peak_wake_records < br.naive_peak_wake_records,
        `Rust Bennett pebbling failed at level ${br.levels}`,
      )
    }
    assert(res.bennett_dag_pebbling.length === 3, 'Expected 3 Rust binary-tree DAG pebbling rows')
    for (const dr of res.bennett_dag_pebbling) {
      assert(
        dr.residual_wake_cells === 0 &&
          dr.rewind_mismatches === 0 &&
          dr.final_output_exact &&
          dr.bennett_peak_checkpoints < dr.naive_peak_checkpoints,
        `Rust Bennett DAG pebbling failed at height ${dr.tree_height}`,
      )
    }

    // 5. Local 24-port CA + full-branch WGSL parity
    const cw = res.local_24port_ca_and_wgsl
    assert(
      cw.lane_states_exhaustively_checked === 46_656 &&
        cw.lane_involution_failures === 0 &&
        cw.lane_conservation_failures === 0 &&
        cw.b2_docks === 481 &&
        cw.b2_rewind_mismatches === 0 &&
        cw.b2_conservation_exact_all_ticks &&
        cw.wgsl_syntax_structure_valid &&
        cw.wgsl_inactive_docks_masked > 0 &&
        cw.wgsl_cmp_responder_count_exact &&
        cw.wgsl_cmp_exact_parity &&
        cw.wgsl_ca_exact_parity,
      `Rust 24-port CA & WGSL audit failed (${res.mode})`,
    )
  }

  const fullSkew8 = at(full.cone_local_async_and_rebalance.skewed_threads, 3)
  const fullD16 = at(full.associative_dag_hashcons, full.associative_dag_hashcons.length - 1)
  recordGate(
    'AHIN-6',
    'Zero-Dependency Multi-Threaded Rust Benchmark & Cross-Language Parity',
    `full wall=${full.total_wall_ms.toFixed(1)} ms; d=16 unshared DAG ${fullD16.step_reduction_ratio.toFixed(1)}x (matches stdHashMap, hetero CSE ${full.associative_dag_heterogeneous[1]!.step_reduction_ratio.toFixed(2)}x); 18-cone skewed ${full.cone_local_async_and_rebalance.static_speedup_18.toFixed(2)}x->${full.cone_local_async_and_rebalance.rebalanced_speedup_18.toFixed(2)}x (8T async ${fullSkew8.rebalanced_over_static_speedup.toFixed(2)}x over static, ${fullSkew8.async_over_barrier_speedup.toFixed(2)}x over barrier, ${fullSkew8.async_over_worksteal_ratio.toFixed(2)}x vs work-steal); 6/6 ZX TS=Rust exact; B_2 481 docks 0 rewind mismatches`,
    t0,
  )
}

// =================================================================================================
// GATE AHIN-7: STATIC GRADE-A LEAN 4.35.0 HYGIENE AUDIT & WALL/RSS BUDGETS
// =================================================================================================

function gate7LeanHygieneAndBudgets(): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module at ${LEAN_MODULE_PATH}`)
  const src = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const lines = src.split('\n')

  assert(lines[0]?.trim() === 'module', 'Lean file must start with `module` on line 1')
  assert(src.includes('@[expose] public section'), 'Missing `@[expose] public section`')
  assert(
    src.trimEnd().endsWith('\nend') || src.trimEnd() === 'end',
    'Missing closing `end` for `@[expose] public section`',
  )
  assert(src.includes('set_option autoImplicit false'), 'Missing `set_option autoImplicit false`')

  const head60 = lines.slice(0, 60).join('\n')
  const scopeMatch = /(?:^|\n)[ \t]*Scope:[ \t]*([^\n]+)/.exec(head60)
  const dnpMatch = /(?:^|\n)[ \t]*Does not prove:[ \t]*([^\n]+)/.exec(head60)
  assert(scopeMatch && scopeMatch[1] && scopeMatch[1].trim().length >= 20, 'Missing/short Scope: in top 60 lines')
  assert(dnpMatch && dnpMatch[1] && dnpMatch[1].trim().length >= 20, 'Missing/short Does not prove: in top 60 lines')

  const sourceForbidden: ReadonlyArray<readonly [string, RegExp]> = [
    ['em-dash', /\u2014/],
    ['en-dash', /\u2013/],
    ['home-path', /\/(Users|home)\/[A-Za-z0-9._-]+\//],
    ['private-notes', /\bnote\/project\//],
    ['worktree-path', /\b[A-Za-z0-9_-]+\.worktree\//],
    ['local-hostname', /\b[A-Za-z0-9-]+\.local\b/],
    ['mac-hostname', /\b(?:MacBook|Mac-?mini|Mac-?Studio|iMac)(?:-[A-Za-z0-9]+)+\b/i],
    ['portable-computer', /\blap[t]ops?\b/i],
    ['parent-workspace', /\bbase\/crew\/|\btask\/term\//],
  ]
  for (const [label, re] of sourceForbidden) {
    assert(!re.test(src), `Forbidden Lean source pattern (${label}) matched: ${re}`)
  }

  const codeOnly = stripLeanComments(src)
  const forbidden = [
    /\bsorry\b/,
    /\badmit\b/,
    /\bsorryAx\b/,
    /\baxiom\b/,
    /\bopaque\b/,
    /\bnative_decide\b/,
    /\bunsafe\b/,
    /\bimplemented_by\b/,
    /\blemma\b/,
    /\bMathlib\.Tactic\.Omega\b/,
    /\bopen\s+(?:scoped\s+)?Classical\b/,
    /^\s*classical\b/m,
    /^\s*import\s+Mathlib\s*$/m,
  ]
  for (const re of forbidden) {
    assert(!re.test(codeOnly), `Forbidden Lean token matched: ${re}`)
  }

  const expectedHeadlines = [
    'thm_ahin_associative_hashcons_congruence_soundness',
    'thm_ahin_dynamic_cone_rebalance_zero_collision',
    'thm_ahin_qutrit_zx_phase_gadget_optimizer_exact',
    'thm_ahin_bennett_pebbling_wake_reclamation_bijective',
    'thm_ahin_local_24port_combinator_packet_reversibility',
  ]
  const publicTheorems = [...codeOnly.matchAll(/^(?!private\s+)theorem\s+([A-Za-z0-9_']+)/gm)].map(
    m => m[1]!,
  )
  assert(
    publicTheorems.length === 5,
    `Expected exact 5 public headline theorems in AssociativeHyperbolicInteractionNet.lean, got ${publicTheorems.length}: ${publicTheorems.join(', ')}`,
  )
  for (const name of expectedHeadlines) {
    assert(publicTheorems.includes(name), `Missing expected public headline theorem ${name}`)
  }

  const elapsedMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(elapsedMs < MAX_WALL_MS, `Wall budget exceeded: ${elapsedMs.toFixed(1)} ms >= ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS budget exceeded: ${(rssBytes / 1048576).toFixed(1)} MB`)

  recordGate(
    'AHIN-7',
    'Static Grade-A Lean 4.35.0 Hygiene Audit & Runtime Wall/RSS Budgets',
    `Exact 5/5 public headlines verified, 0 forbidden tokens, wall=${elapsedMs.toFixed(1)} ms, rss=${(rssBytes / 1048576).toFixed(1)} MB`,
    t0,
  )
}

// =================================================================================================
// GATE AHIN-8: 10/10 GENUINE LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS
// =================================================================================================

async function gate8TenInMemoryMutants(): Promise<void> {
  const t0 = performance.now()

  const mutants: MutantCase[] = [
    {
      id: 'M1',
      name: 'disable-associative-hashcons-dag-blowup',
      description: 'Disabling 1-wave associative hash-consing destroys exponential step reduction on depth-8 DAG',
      run: () => {
        const bad = benchmarkAssociativeVsPointerDag(8, { corruptDisableHashCons: true })
        assertMutantRejected(
          () => bad.ahinRedexSteps === 8 && bad.hashConsMerges > 0,
          'M1 disabling hash-consing blows up step count from 8 to 255',
        )
      },
    },
    {
      id: 'M2',
      name: 'overlap-24slot-3bank-dock-slots',
      description: 'Writing Bank 1 argument fingerprint onto Bank 0 slots corrupts disjointness and round-trip decoding',
      run: () => {
        const bad = auditDockWordBanks24(true)
        assertMutantRejected(
          () => bad.banksPairwiseDisjoint && bad.roundTripExact && bad.totalSlots === 24,
          'M2 overlapping 16-cell banks breaks 24-slot dock word isolation',
        )
      },
    },
    {
      id: 'M3',
      name: 'dynamic-cone-rebalance-overlapping-stream',
      description: 'Sharing a downward cusp cone across two MASC streams triggers nonzero inter-cone routing collisions',
      run: () => {
        const bad = runDynamicMascConeRebalance({ hotCones: 6, queriesTotal: 540, corruptOverlapStream: true })
        assertMutantRejected(
          () => bad.rebalancedCollisions === 0,
          'M3 overlapping cone stream triggers inter-cone routing collisions',
        )
      },
    },
    {
      id: 'M4',
      name: 'cross-bank-cone-walk-coxeter-collision',
      description: 'Stepping outside a cone 16-cell bank creates a cross-bank commutation square word collision [2,6]=[6,2]',
      run: () => {
        const bad = runDynamicMascConeRebalance({ hotCones: 6, queriesTotal: 540, corruptCrossBankWalk: true })
        assertMutantRejected(
          () => bad.crossConeWordCollisions === 0 && bad.allWordsBankRestricted,
          'M4 cross-bank walk causes Coxeter word collision across cones',
        )
      },
    },
    {
      id: 'M5',
      name: 'zx-hopf-2wire-disconnected-claim',
      description: 'Erroneously disconnecting 2-wire qutrit Hopf instead of charge-conjugation antipode breaks Z[zeta_9][1/6] equivalence',
      run: () => {
        const bad = runQutritZxBenchmarkSuite({ corruptHopf2Disconnect: true })
        assertMutantRejected(
          () => bad.every(r => r.exactMatrixEquivalent),
          'M5 erroneous 2-wire Hopf disconnection breaks exact matrix equivalence',
        )
      },
    },
    {
      id: 'M6',
      name: 'zx-spider-phase-mod8-instead-of-mod9',
      description: 'Reducing qutrit ZX spider phases mod 8 instead of mod 9 breaks exact Z[zeta_9][1/6] matrix equivalence',
      run: () => {
        const bad = runQutritZxBenchmarkSuite({ corruptPhaseMod8: true })
        assertMutantRejected(
          () => bad.every(r => r.exactMatrixEquivalent),
          'M6 mod-8 phase reduction breaks exact Z[zeta_9][1/6] equivalence',
        )
      },
    },
    {
      id: 'M7',
      name: 'zx-phase-gadget-corrupted-g5-cancel',
      description: 'Perturbing G(6) to G(5) in G(1) G(2) G(6) = I_9 breaks exact identity cancellation',
      run: () => {
        const I9 = cyc9Identity(9)
        const g1 = qutritTargetPhaseGadget(1)
        const g2 = qutritTargetPhaseGadget(2)
        const g5 = qutritTargetPhaseGadget(5)
        const circ = cyc9MatMul(cyc9MatMul(g1, g2), g5)
        assertMutantRejected(() => cyc9MatEq(circ, I9), 'M7 corrupted phase gadget G(5) breaks I_9 cancellation')
      },
    },
    {
      id: 'M8',
      name: 'bennett-skip-uncompute-leaks-wake',
      description: 'Skipping Bennett uncomputation leaves nonzero residual wake cells and fails input graph restoration',
      run: () => {
        const bad = runHierarchicalBennettPebbling(4, true)
        assertMutantRejected(
          () => bad.residualWakeCells === 0,
          'M8 skipping Bennett uncomputation leaks residual wake cells',
        )
      },
    },
    {
      id: 'M9',
      name: 'local-24port-ca-erase-con-breaks-involution',
      description: 'Erasing CON x CON to EMPTY breaks both local bijective involution and packet conservation',
      run: () => {
        const bad = auditLocal24PortCaFragment(true)
        assertMutantRejected(
          () => bad.involutionFailures === 0 && bad.nonEmptyConservationFailures === 0,
          'M9 non-bijective CON erasure breaks involution and conservation',
        )
      },
    },
    {
      id: 'M10',
      name: 'wgsl-2d-dispatch-corrupted-stride',
      description: 'Perturbing the 2D WGSL workgroup row stride breaks bit-for-bit parity with the CPU reference',
      run: () => {
        const bad = simulateAhinWgsl2DDispatch(512, true)
        assertMutantRejected(
          () => bad.cmpExactParity && bad.caCollideExactParity,
          'M10 corrupted WGSL 2D dispatch stride breaks CPU/GPU bit-for-bit parity',
        )
      },
    },
  ]

  const summary = await runMutantSuite(mutants)
  for (const r of summary.results) {
    console.log(`  [${r.killed ? 'KILLED' : 'SURVIVED'}] ${r.id} (${r.name}, ${r.ms} ms): ${r.reason}`)
  }
  assert(
    summary.killed === 10 && summary.survived === 0,
    `Mutant suite failed: killed=${summary.killed}/${summary.total}, survived=${summary.survived}`,
  )

  recordGate(
    'AHIN-8',
    '10/10 Genuine Live Perturbed-Computation Negative-Control Mutants',
    `${summary.killed}/${summary.total} live mutants killed, 0 survivors`,
    t0,
  )
}

// =================================================================================================
// MAIN ENTRYPOINT
// =================================================================================================

async function main(): Promise<void> {
  console.log('===================================================================================')
  console.log('ASSOCIATIVE HYPERBOLIC INTERACTION NETS & QUTRIT ZX OPTIMIZER: 8-GATE VERIFIER')
  console.log('===================================================================================')

  const tsDagMap = gate1AssociativeHashConsAndCongruence()
  gate2DynamicZeroMove18ConeRebalance()
  const tsZxSuite = gate3ExactQutritZxOptimizer()
  gate4BennettPebblingWakeReclamation()
  gate5Local24PortCaAndWgsl()
  gate6RustBenchmarkAndParity(tsDagMap, tsZxSuite)
  gate7LeanHygieneAndBudgets()
  await gate8TenInMemoryMutants()

  const totalMs = Number((performance.now() - START_MS).toFixed(1))
  const rssMb = Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(1))

  console.log('\n===================================================================================')
  console.log(`ALL ${GATES.length}/${GATES.length} GATES PASSED | wall=${totalMs} ms | rss=${rssMb} MB`)
  console.log('===================================================================================')
}

main().catch((err: unknown) => {
  console.error(err)
  process.exit(1)
})
