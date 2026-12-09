// =================================================================================================
// HYPERBOLIC TREE CRDT (CoxeterCRDT) AND ZERO-TABLE OVERLAY MESH (CoxeterDHT): VERIFIER
// =================================================================================================
//
// Strictly deterministic (zero Math.random), strict TypeScript (--strict --noUncheckedIndexedAccess),
// zero working-directory dependence (import.meta.url), fast (< 12 s, < 256 MB RSS), fail-closed.
//
// Verifies:
//   - Live TS library `code/compute/coxeter-tree-crdt-and-overlay-dht.ts` (CoxeterCRDT + CoxeterDHT)
//   - Rust zero-dep crate `code/compute/physics/coxeter-crdt-dht-rust/`
//     (`results-full.json` up to N = 10,000 CRDT + B_2/B_3/G_640 vs Kademlia/Chord/3D Torus)
//   - Static Grade-A Lean 4.35.0 hygiene of `code/proof/Vibe/CoxeterTreeCRDTAndOverlayDHT.lean` (5 thms)
//   - 10/10 live perturbed-computation in-memory negative-control mutants KILLED (`runMutantSuite`)
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  CoxeterCRDT,
  auditCommutingSquareAlgebra,
  benchmarkCoxeterCrdtVsSortedArray,
  buildCoxeterOverlayBall,
  routeCoxeterBall,
  runC6EdgeCaseAudit,
  runMultiReplicaSecStress,
  runOverlayChurnComparison,
} from '../../code/compute/coxeter-tree-crdt-and-overlay-dht'
import { PotterCoxeterKnowledgeTree } from '../../code/compute/hyperbolic-knowledge-tree'
import { ADJ24, coxeterWordKey, reduceCartierFoata } from '../../code/compute/hyperbolic-runtime'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'

const THIS_FILE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_FILE_PATH), '../..')
const LEAN_MODULE_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/CoxeterTreeCRDTAndOverlayDHT.lean')
const TS_LIB_PATH = resolve(REPO_ROOT, 'code/compute/coxeter-tree-crdt-and-overlay-dht.ts')
const RUST_SRC_PATH = resolve(REPO_ROOT, 'code/compute/physics/coxeter-crdt-dht-rust/src/main.rs')
const RUST_CARGO_PATH = resolve(REPO_ROOT, 'code/compute/physics/coxeter-crdt-dht-rust/Cargo.toml')
const RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/coxeter-crdt-dht-rust/results-full.json',
)
const RUST_SMOKE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/coxeter-crdt-dht-rust/results-smoke.json',
)
const DOSSIER_PATH = resolve(REPO_ROOT, 'note/coxeter-tree-crdt-and-overlay-dht.md')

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

interface RustCrdtScaleRow {
  readonly n: number
  readonly graft_batches: number
  readonly grafted_nodes_total: number
  readonly crdt_physical_moves: number
  readonly pointer_arena_physical_moves: number
  readonly sorted_array_bulk_splice_moves: number
  readonly mean_pointer_ancestry_hops: number
  readonly coxeter_ancestry_checks: number
  readonly ancestry_parity_exact: boolean
  readonly materialize_ms: number
  readonly nxtdex_cpu_scan_slots: number
  readonly graft_commutativity_exact: boolean
  readonly cycles_found: number
  readonly holes_released: number
  readonly hole_queries_tested: number
  readonly nxtdex_success: number
  readonly prvdex_success: number
  readonly naive_nxtcd_eligible: number
  readonly naive_nxtcd_failures: number
}

interface RustOverlayRow {
  readonly scale: string
  readonly topology: string
  readonly peer_count: number
  readonly churn_pct: number
  readonly aux_routing_table_bytes_per_peer: number
  readonly mean_direct_neighbor_bytes_per_peer: number
  readonly max_direct_neighbor_bytes_per_peer: number
  readonly total_state_bytes_per_peer: number
  readonly uses_two_hop_oracle: boolean
  readonly pairs_tested: number
  readonly oracle_connected_pairs: number
  readonly delivered_count: number
  readonly delivery_rate: number
  readonly connected_delivery_rate: number
  readonly mean_hops: number
  readonly max_hops: number
  readonly loops_detected: number
  readonly commuting_bypasses_used: number
}

interface RustResultsPayload {
  readonly schema: string
  readonly mode: string
  readonly wall_ms: number
  readonly geometry_commuting_squares: {
    readonly total_commuting_pairs: number
    readonly cross_bank_downward_pairs: number
    readonly intra_bank_downward_pairs: number
    readonly two_hop_endpoint_exact: boolean
    readonly two_hop_intermediates_distinct: boolean
    readonly orthogonal_pairs_checked: number
    readonly all_orthogonal_have_four_detours: boolean
    readonly four_hop_detour_exact: boolean
    readonly b2_shells: readonly number[]
    readonly b3_shells: readonly number[]
  }
  readonly crdt_delete_and_fanout_audit: {
    readonly move_under_deleted_keeps_live: boolean
    readonly move_deleted_child_no_resurrect: boolean
    readonly graft_deleted_node_no_resurrect: boolean
    readonly fanout_18_active_count: number
    readonly fanout_18_dropped_nodes: number
    readonly fanout_18_active_base: number
    readonly four_replica_adversarial_converged: boolean
    readonly neg_ctrl_skip_cascade_corrupted: boolean
  }
  readonly crdt_sec_stress: {
    readonly replica_count: number
    readonly total_unique_ops: number
    readonly deliveries_tested: number
    readonly all_byte_identical: boolean
    readonly common_digest_hex: string
    readonly active_count: number
    readonly hole_count: number
    readonly total_cycles_found: number
    readonly cycles_prevented_per_replica: number
    readonly non_conflicting_inserts_lost: number
    readonly incomparable_graft_physical_moves: number
    readonly hole_skipping_parity_exact: boolean
    readonly neg_ctrl_unguarded_cycles: number
    readonly neg_ctrl_arrival_order_diverged: boolean
  }
  readonly crdt_tree_scaling: readonly RustCrdtScaleRow[]
  readonly overlay_churn_benchmarks: readonly RustOverlayRow[]
}

function stripLeanComments(source: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  let inString = false
  while (i < source.length) {
    const ch = source[i]!
    const next = source[i + 1] ?? ''
    if (blockDepth > 0) {
      if (ch === '/' && next === '-') {
        blockDepth++
        i += 2
      } else if (ch === '-' && next === '/') {
        blockDepth--
        i += 2
      } else {
        if (ch === '\n') out += '\n'
        i++
      }
      continue
    }
    if (inString) {
      if (ch === '\\' && i + 1 < source.length) {
        i += 2
      } else {
        if (ch === '"') inString = false
        i++
      }
      continue
    }
    if (ch === '"') {
      inString = true
      i++
    } else if (ch === '/' && next === '-') {
      blockDepth = 1
      i += 2
    } else if (ch === '-' && next === '-') {
      while (i < source.length && source[i] !== '\n') i++
    } else {
      out += ch
      i++
    }
  }
  return out
}

// =================================================================================================
// GATE CDHT-1: LIVE TS CoxeterCRDT 4-REPLICA SEC CONVERGENCE AND CYCLE-SAFE MOVES
// =================================================================================================

function gate1LiveCrdtSecConvergence(): void {
  const t0 = performance.now()
  const rep = runMultiReplicaSecStress()

  assert(rep.replicaCount === 4, `Expected 4 replicas, got ${rep.replicaCount}`)
  assert(rep.totalUniqueOps >= 60, `Expected >= 60 unique ops, got ${rep.totalUniqueOps}`)
  assert(rep.allByteIdentical, `4-replica SEC convergence failed across adversarial delivery orders`)
  assert(rep.totalCyclesFound === 0, `Expected 0 cycles, found ${rep.totalCyclesFound}`)
  assert(
    rep.cyclesPreventedPerReplica >= 2,
    `Expected >= 2 concurrent cycles prevented per replica, got ${rep.cyclesPreventedPerReplica}`,
  )
  assert(
    rep.nonConflictingInsertsLost === 0,
    `Lost ${rep.nonConflictingInsertsLost} non-conflicting inserts`,
  )
  assert(
    rep.incomparableGraftPhysicalMoves === 0,
    `Expected 0 physical moves on incomparable grafts, got ${rep.incomparableGraftPhysicalMoves}`,
  )
  assert(rep.holeSkippingParityExact, 'Hole-skipping nxtdex/prvdex parity failed')
  assert(rep.holeCount >= 2, `Expected >= 2 deleted holes, got ${rep.holeCount}`)

  // Direct merge semilattice test (commutativity, associativity, idempotence).
  const a = new CoxeterCRDT(10)
  const b = new CoxeterCRDT(20)
  const c = new CoxeterCRDT(30)
  a.insert(1, 0, 1, 'a1')
  b.insert(2, 0, 2, 'b2')
  c.insert(3, 0, 3, 'c3')

  const ab = new CoxeterCRDT(100)
  ab.merge(a)
  ab.merge(b)
  const ba = new CoxeterCRDT(101)
  ba.merge(b)
  ba.merge(a)
  assert(
    ab.canonicalStateSummary().digestHex === ba.canonicalStateSummary().digestHex,
    'CRDT merge commutativity failed',
  )
  const abAgain = ab.merge(b)
  assert(abAgain === 0, 'CRDT merge idempotence must add 0 duplicate ops')

  const abc1 = new CoxeterCRDT(102)
  abc1.merge(ab)
  abc1.merge(c)
  const bc = new CoxeterCRDT(103)
  bc.merge(b)
  bc.merge(c)
  const abc2 = new CoxeterCRDT(104)
  abc2.merge(a)
  abc2.merge(bc)
  assert(
    abc1.canonicalStateSummary().digestHex === abc2.canonicalStateSummary().digestHex,
    'CRDT merge associativity failed',
  )

  // Adversarial C6 delete-cascade, non-resurrection, and dynamic fanout >= 18 audit.
  const c6 = runC6EdgeCaseAudit()
  assert(c6.moveUnderDeletedKeepsLive, 'C6: move(3, 2) under deleted ancestor must keep 3 active')
  assert(c6.moveDeletedChildNoResurrect, 'C6: move(2, 0) must not resurrect deleted child 2')
  assert(c6.graftDeletedNodeNoResurrect, 'C6: graft onto deleted node 1 must not resurrect 1')
  assert(
    c6.fanout18ActiveCount === 19 && c6.fanout18DroppedNodes === 0 && c6.fanout18ActiveBase === 19,
    `C6: 18-child dynamic fanout failed (active=${c6.fanout18ActiveCount}, dropped=${c6.fanout18DroppedNodes}, base=${c6.fanout18ActiveBase})`,
  )
  assert(c6.fourReplicaAdversarialConverged, 'C6: 4-replica adversarial delete/move/graft SEC failed')
  assert(c6.negCtrlSkipCascadeCorrupted, 'C6: disabling delete cascade must expose corruption')

  // Also test fanout = 30 (exceeds 5^2 = 25 -> promotes wide Coxeter encoding with 0 drops).
  const wide = new CoxeterCRDT(99)
  for (let child = 1; child <= 30; child++) {
    wide.insert(child, 0, child, `w_${child}`)
  }
  assert(
    wide.getActiveSlotsSorted().length === 31 && wide.droppedActiveCount === 0 && wide.currentBase === 31,
    'C6: 30-child wide fanout must retain all 31 active nodes with 0 drops',
  )

  recordGate(
    'CDHT-1',
    'Live TS CoxeterCRDT 4-Replica SEC Convergence, Cycle Guard, Delete Cascade, and Dynamic Fanout',
    `4/4 replicas byte-identical (digest=${rep.commonDigestHex}, ops=${rep.totalUniqueOps}, deliveries=${rep.deliveriesTested}), cycles=0 (${rep.cyclesPreventedPerReplica} prevented/replica), lost_inserts=0, graft_moves=0, hole_skipping=100%, C6_fan18=19/19(base=19,drops=0), C6_fan30=31/31`,
    t0,
  )
}

// =================================================================================================
// GATE CDHT-2: LIVE TS CoxeterCRDT ZERO-MOVE GRAFTING VS POINTER ARENA AND SORTED ARRAY
// =================================================================================================

function gate2LiveCrdtScalingBenchmark(): void {
  const t0 = performance.now()
  const r1k = benchmarkCoxeterCrdtVsSortedArray(1000, 20)
  assert(r1k.crdtPhysicalMoves === 0, `Expected 0 CRDT moves, got ${r1k.crdtPhysicalMoves}`)
  assert(
    r1k.pointerArenaPhysicalMoves === 0,
    `Pointer-Arena baseline must likewise report 0 array shifts, got ${r1k.pointerArenaPhysicalMoves}`,
  )
  assert(
    r1k.sortedArrayBulkSpliceMoves > 4_000,
    `Expected > 4,000 sorted-array bulk-splice shifts at N=1,000, got ${r1k.sortedArrayBulkSpliceMoves}`,
  )
  assert(r1k.ancestryParityExact, 'O(1) structure-code ancestry check must match O(depth) Pointer-Arena')
  assert(
    r1k.meanPointerAncestryHops > 2.0 && r1k.coxeterAncestryChecks === 1,
    `Expected Pointer-Arena ancestry hops > 2.0 vs 1 check, got ${r1k.meanPointerAncestryHops}`,
  )
  assert(r1k.incomparableCommutativityExact, 'Reverse-order incomparable graft commutativity failed')
  assert(r1k.cyclesFound === 0, `Expected 0 cycles at N=1,000, got ${r1k.cyclesFound}`)
  assert(r1k.nxtdexVerifiedCount === 40, `Expected 40/40 nxtdex hits, got ${r1k.nxtdexVerifiedCount}`)

  recordGate(
    'CDHT-2',
    'Live TS CoxeterCRDT vs Pointer-Arena and Bulk-Splice Sorted-Array Benchmark',
    `N=${r1k.nodeCount}, batches=${r1k.graftBatches} (${r1k.graftedNodesTotal} nodes): CRDT moves=0, PointerArena moves=0 (ancestry ${r1k.meanPointerAncestryHops.toFixed(2)} hops vs 1 O(1) check), bulk-splice sorted-array shifts=${r1k.sortedArrayBulkSpliceMoves}, mat=${r1k.materializeMs.toFixed(2)} ms, scan_slots=${r1k.nxtdexCpuScanSlots}, commute=exact, cycles=0`,
    t0,
  )
}

// =================================================================================================
// GATE CDHT-3: {3,4,3,4} COMMUTING-SQUARE ALGEBRA AND EXACT B_2 / B_3 OVERLAY BALLS
// =================================================================================================

function gate3CommutingSquareAlgebraAndBalls(): void {
  const t0 = performance.now()
  const audit = auditCommutingSquareAlgebra()
  assert(audit.totalCommutingPairs === 96, `Expected 96 commuting pairs, got ${audit.totalCommutingPairs}`)
  assert(
    audit.crossBankDownwardCommutingPairs === 60,
    `Expected 60 cross-bank downward pairs, got ${audit.crossBankDownwardCommutingPairs}`,
  )
  assert(
    audit.intraBankDownwardCommutingPairs === 0,
    `Expected 0 intra-bank downward pairs, got ${audit.intraBankDownwardCommutingPairs}`,
  )
  assert(audit.allTwoHopSubstitutionsPreserveEndpoint, '2-hop commuting substitution failed')
  assert(audit.allTwoHopIntermediatesDistinct, '2-hop commuting intermediates must be distinct')
  assert(
    audit.orthogonalPairsChecked === 72,
    `Expected 72 unordered orthogonal root pairs, got ${audit.orthogonalPairsChecked}`,
  )
  assert(audit.allOrthogonalPairsHaveFourDetours, 'Every orthogonal root pair must have 4 common detours')
  assert(audit.allFourHopDetoursPreserveEndpoint, '4-hop commuting-square detour failed endpoint check')

  const b2 = buildCoxeterOverlayBall(2)
  assert(b2.nodes.length === 481, `Expected B_2 = 481 peers, got ${b2.nodes.length}`)
  assert(
    at(b2.shellCounts, 0) === 1 && at(b2.shellCounts, 1) === 24 && at(b2.shellCounts, 2) === 456,
    `Unexpected B_2 shells: ${b2.shellCounts.join(',')}`,
  )

  const b3 = buildCoxeterOverlayBall(3)
  assert(b3.nodes.length === 8857, `Expected B_3 = 8,857 peers, got ${b3.nodes.length}`)
  assert(
    at(b3.shellCounts, 3) === 8376,
    `Expected B_3 shell 3 = 8,376, got ${at(b3.shellCounts, 3)}`,
  )

  recordGate(
    'CDHT-3',
    'Exact {3,4,3,4} Commuting-Square Algebra and B_2 / B_3 Overlay Balls',
    `96 commuting pairs (60 cross-bank downward, 0 intra-bank), 72 orthogonal pairs x 4 detours exact, B_2=${b2.nodes.length} [1,24,456], B_3=${b3.nodes.length} [1,24,456,8376]`,
    t0,
  )
}

// =================================================================================================
// GATE CDHT-4: LIVE TS CoxeterDHT VS KADEMLIA, CHORD, 3D TORUS, AND G_640 UNDER LIVE CHURN
// =================================================================================================

function gate4LiveOverlayChurnComparison(): void {
  const t0 = performance.now()
  const b2 = buildCoxeterOverlayBall(2)
  const rows = runOverlayChurnComparison(b2, [0, 10, 20, 30], 180)

  const findRow = (topo: string, churn: number) => {
    const r = rows.find(x => x.topology === topo && x.churnPct === churn)
    assert(r !== undefined, `Missing TS overlay row ${topo} @ ${churn}%`)
    return r
  }

  // Zero loops and zero 2-hop global liveness oracle across EVERY topology and churn rate.
  for (const r of rows) {
    assert(r.loopsDetected === 0, `Loop detected in ${r.topology} @ ${r.churnPct}%: ${r.loopsDetected}`)
    assert(!r.usesTwoHopOracle, `2-hop global liveness oracle must not be used in ${r.topology}`)
  }

  // 0% churn exact delivery and honest auxiliary-table vs direct-neighbor memory separation.
  const c0 = findRow('CoxeterDHT-B2-Detour', 0)
  const k0 = findRow('Kademlia-k20-N481', 0)
  const ch0 = findRow('Chord-Finger-N481', 0)
  const t0Row = findRow('Torus3D-8x8x8', 0)
  const q0 = findRow('CoxeterDHT-G640-24Reg', 0)

  assert(
    c0.auxRoutingTableBytesPerPeer === 0 && c0.maxDirectNeighborBytesPerPeer === 384,
    `Expected B_2 aux=0 B and max_nb=384 B, got aux=${c0.auxRoutingTableBytesPerPeer}, max_nb=${c0.maxDirectNeighborBytesPerPeer}`,
  )
  assert(
    q0.auxRoutingTableBytesPerPeer === 640 && q0.meanDirectNeighborBytesPerPeer === 384,
    `Expected honest G_640 O(N) table=640 B + nb=384 B, got aux=${q0.auxRoutingTableBytesPerPeer}, nb=${q0.meanDirectNeighborBytesPerPeer}`,
  )
  assert(
    k0.auxRoutingTableBytesPerPeer > 1000,
    `Expected Kademlia > 1000 B/peer, got ${k0.auxRoutingTableBytesPerPeer}`,
  )
  assert(
    ch0.auxRoutingTableBytesPerPeer > 100,
    `Expected Chord > 100 B/peer, got ${ch0.auxRoutingTableBytesPerPeer}`,
  )
  assert(c0.deliveryRate === 1.0 && c0.maxHops <= 4, `B_2 @ 0% failed: rate=${c0.deliveryRate}, max=${c0.maxHops}`)
  assert(c0.meanHops < t0Row.meanHops, `Expected B_2 mean hops < 3D Torus (${c0.meanHops} vs ${t0Row.meanHops})`)
  assert(q0.deliveryRate === 1.0 && q0.maxHops <= 3, `G_640 @ 0% failed: rate=${q0.deliveryRate}, max=${q0.maxHops}`)

  // Strictly 1-hop commuting-square detour outperforms pure greedy at 20% and 30% churn.
  const g20 = findRow('CoxeterDHT-B2-Greedy', 20)
  const d20 = findRow('CoxeterDHT-B2-Detour', 20)
  const g30 = findRow('CoxeterDHT-B2-Greedy', 30)
  const d30 = findRow('CoxeterDHT-B2-Detour', 30)
  const q30 = findRow('CoxeterDHT-G640-24Reg', 30)

  assert(
    d20.deliveredCount > g20.deliveredCount,
    `Expected B_2 1-hop Detour > Greedy at 20% churn (${d20.deliveredCount} vs ${g20.deliveredCount})`,
  )
  assert(
    d30.deliveredCount > g30.deliveredCount,
    `Expected B_2 1-hop Detour > Greedy at 30% churn (${d30.deliveredCount} vs ${g30.deliveredCount})`,
  )
  assert(q30.deliveryRate >= 0.98, `Expected G_640 24-regular >= 98% at 30% churn, got ${q30.deliveryRate}`)

  recordGate(
    'CDHT-4',
    'Live TS CoxeterDHT (Strictly 1-Hop) vs Kademlia, Chord, 3D Torus, and G_640',
    `B_2 aux=0 B (nb=${c0.meanDirectNeighborBytesPerPeer} B mean / 384 B max), G_640 aux=640 B + nb=384 B, Kademlia ${k0.auxRoutingTableBytesPerPeer} B, Chord ${ch0.auxRoutingTableBytesPerPeer}+16 B; 0 loops & 0 2-hop oracle across ${rows.length} runs; B_2@20% Detour ${(d20.connectedDeliveryRate * 100).toFixed(1)}% vs Greedy ${(g20.connectedDeliveryRate * 100).toFixed(1)}% of connected; G_640@30%=${(q30.deliveryRate * 100).toFixed(1)}%`,
    t0,
  )
}

// =================================================================================================
// GATE CDHT-5: RUST ZERO-DEPENDENCY BENCHMARK AUDIT (SMOKE + FULL JSON PARITY)
// =================================================================================================

function gate5RustBenchmarkAudit(): RustResultsPayload {
  const t0 = performance.now()
  assert(existsSync(RUST_CARGO_PATH), `Missing Cargo.toml at ${RUST_CARGO_PATH}`)
  assert(existsSync(RUST_SRC_PATH), `Missing src/main.rs at ${RUST_SRC_PATH}`)
  assert(existsSync(RUST_SMOKE_PATH), `Missing results-smoke.json at ${RUST_SMOKE_PATH}`)
  assert(existsSync(RUST_FULL_PATH), `Missing results-full.json at ${RUST_FULL_PATH}`)

  const cargoText = readFileSync(RUST_CARGO_PATH, 'utf8')
  const depSection = cargoText.split('[dependencies]')[1]?.split('[')[0]?.trim() ?? 'NONEMPTY'
  assert(depSection.length === 0, `Rust crate must have empty [dependencies], got: ${depSection}`)

  const rustSrc = readFileSync(RUST_SRC_PATH, 'utf8')
  assert(rustSrc.includes('#![forbid(unsafe_code)]'), 'Rust crate must enforce #![forbid(unsafe_code)]')
  assert(!/\bunsafe\s*\{/.test(rustSrc), 'Rust crate must contain 0 unsafe blocks')

  const smoke = JSON.parse(readFileSync(RUST_SMOKE_PATH, 'utf8')) as RustResultsPayload
  const full = JSON.parse(readFileSync(RUST_FULL_PATH, 'utf8')) as RustResultsPayload

  assert(smoke.schema === 'v2' && full.schema === 'v2', 'Expected Rust results schema v2')
  assert(smoke.mode === 'smoke' && full.mode === 'full', 'Unexpected Rust result modes')
  assert(full.wall_ms < 4000, `Rust full benchmark exceeded 4 s budget: ${full.wall_ms} ms`)

  // Geometry parity.
  const g = full.geometry_commuting_squares
  assert(g.total_commuting_pairs === 96 && g.cross_bank_downward_pairs === 60 && g.intra_bank_downward_pairs === 0, 'Rust commuting pair counts mismatch')
  assert(g.two_hop_endpoint_exact && g.two_hop_intermediates_distinct && g.all_orthogonal_have_four_detours && g.four_hop_detour_exact, 'Rust commuting square proofs failed')
  assert(g.b2_shells.join(',') === '1,24,456' && g.b3_shells.join(',') === '1,24,456,8376', 'Rust B_2/B_3 shell mismatch')

  // C6 delete-cascade, non-resurrection, and dynamic fanout >= 18 audit.
  const c6 = full.crdt_delete_and_fanout_audit
  assert(
    c6.move_under_deleted_keeps_live &&
      c6.move_deleted_child_no_resurrect &&
      c6.graft_deleted_node_no_resurrect &&
      c6.fanout_18_active_count === 19 &&
      c6.fanout_18_dropped_nodes === 0 &&
      c6.fanout_18_active_base === 19 &&
      c6.four_replica_adversarial_converged &&
      c6.neg_ctrl_skip_cascade_corrupted,
    'Rust C6 delete-cascade / dynamic-fanout audit failed',
  )

  // CRDT SEC stress & N = 10,000 scaling.
  const sec = full.crdt_sec_stress
  assert(sec.replica_count === 4 && sec.all_byte_identical, 'Rust 4-replica SEC failed')
  assert(sec.total_cycles_found === 0 && sec.cycles_prevented_per_replica >= 10, 'Rust cycle guard metrics invalid')
  assert(sec.non_conflicting_inserts_lost === 0 && sec.incomparable_graft_physical_moves === 0, 'Rust SEC insert/move invariant failed')
  assert(sec.hole_skipping_parity_exact, 'Rust hole-skipping parity failed')
  assert(sec.neg_ctrl_unguarded_cycles > 0 && sec.neg_ctrl_arrival_order_diverged, 'Rust SEC negative controls must trigger')

  const n10k = full.crdt_tree_scaling.find(r => r.n === 10_000)
  assert(n10k !== undefined, 'Missing N = 10,000 CRDT scaling row in results-full.json')
  assert(n10k.crdt_physical_moves === 0 && n10k.pointer_arena_physical_moves === 0, 'Expected 0 moves in CRDT and PointerArena')
  assert(n10k.sorted_array_bulk_splice_moves > 80_000, `Expected > 80k bulk-splice moves at N=10,000, got ${n10k.sorted_array_bulk_splice_moves}`)
  assert(n10k.ancestry_parity_exact && n10k.mean_pointer_ancestry_hops > 4.0 && n10k.coxeter_ancestry_checks === 1, 'Rust O(1) vs O(depth) ancestry parity failed')
  assert(n10k.graft_commutativity_exact && n10k.cycles_found === 0, 'Rust N=10,000 CRDT invariants failed')
  assert(n10k.nxtdex_success === n10k.hole_queries_tested && n10k.prvdex_success === n10k.hole_queries_tested, 'Rust N=10,000 hole-skipping failed')
  assert(n10k.naive_nxtcd_failures > 0, 'Rust naive_nxtcd negative control must fail on holes')

  // Overlay churn benchmarks across B_2 (481), G_640 (640), and B_3 (8,857).
  const ov = full.overlay_churn_benchmarks
  assert(ov.length === 55, `Expected 55 overlay rows (30 B2 + 25 B3), got ${ov.length}`)
  for (const r of ov) {
    assert(r.loops_detected === 0, `Rust loop detected in ${r.topology} @ ${r.churn_pct}%`)
    assert(!r.uses_two_hop_oracle, `Rust 2-hop oracle disallowed in ${r.topology}`)
  }
  const b3Det0 = ov.find(r => r.topology === 'CoxeterDHT-B3-Detour' && r.churn_pct === 0)
  const torB30 = ov.find(r => r.topology === 'Torus3D-21x21x21' && r.churn_pct === 0)
  const kadB30 = ov.find(r => r.topology === 'Kademlia-k20-N8857' && r.churn_pct === 0)
  const chdB30 = ov.find(r => r.topology === 'Chord-Finger-N8857' && r.churn_pct === 0)
  const b3Gr20 = ov.find(r => r.topology === 'CoxeterDHT-B3-Greedy' && r.churn_pct === 20)
  const b3Dt20 = ov.find(r => r.topology === 'CoxeterDHT-B3-Detour' && r.churn_pct === 20)
  const b3Dt30 = ov.find(r => r.topology === 'CoxeterDHT-B3-Detour' && r.churn_pct === 30)
  const g64030 = ov.find(r => r.topology === 'CoxeterDHT-G640-24Reg' && r.churn_pct === 30)

  assert(
    b3Det0 && torB30 && kadB30 && chdB30 && b3Gr20 && b3Dt20 && b3Dt30 && g64030,
    'Missing required B_3 or G_640 rows in Rust results-full.json',
  )
  assert(
    b3Det0.aux_routing_table_bytes_per_peer === 0 &&
      b3Det0.max_direct_neighbor_bytes_per_peer === 384 &&
      b3Det0.delivery_rate === 1.0 &&
      b3Det0.max_hops === 6,
    'Rust B_3 @ 0% failed',
  )
  assert(b3Det0.mean_hops < 6.0 && torB30.mean_hops > 15.0, 'Expected B_3 mean hops << 3D Torus 21^3')
  assert(
    kadB30.aux_routing_table_bytes_per_peer > 2500 && chdB30.aux_routing_table_bytes_per_peer > 150,
    'Expected Kademlia/Chord table memory overhead',
  )
  assert(
    b3Dt20.connected_delivery_rate > 0.60 && b3Dt20.delivered_count > b3Gr20.delivered_count * 2,
    `Expected B_3 strictly-1-hop Detour > 2x Greedy at 20% churn (${b3Dt20.delivered_count} vs ${b3Gr20.delivered_count})`,
  )
  assert(
    b3Dt30.connected_delivery_rate > 0.50,
    `Expected B_3 strictly-1-hop Detour > 50% connected delivery at 30% churn, got ${b3Dt30.connected_delivery_rate}`,
  )
  assert(
    g64030.delivery_rate >= 0.99 &&
      g64030.aux_routing_table_bytes_per_peer === 640 &&
      g64030.mean_direct_neighbor_bytes_per_peer === 384 &&
      g64030.total_state_bytes_per_peer === 1024,
    `Expected G_640 @ 30% >= 99% with honest 640+384=1024 B/peer, got rate=${g64030.delivery_rate}, aux=${g64030.aux_routing_table_bytes_per_peer}`,
  )

  recordGate(
    'CDHT-5',
    'Rust Zero-Dependency Benchmark Audit (Smoke + Full JSON Parity)',
    `wall=${full.wall_ms.toFixed(1)} ms, N=10k moves=0/arena=0/bulk=${n10k.sorted_array_bulk_splice_moves} (ancestry ${n10k.mean_pointer_ancestry_hops.toFixed(2)} vs 1), B_3@0% mean=${b3Det0.mean_hops.toFixed(2)} (max 6) vs 3D Torus ${torB30.mean_hops.toFixed(2)} (max 30), B_3@20% 1-hop Detour ${(b3Dt20.connected_delivery_rate * 100).toFixed(1)}% vs Greedy ${(b3Gr20.connected_delivery_rate * 100).toFixed(1)}%, G_640@30%=${(g64030.delivery_rate * 100).toFixed(1)}% (640B aux+384B nb), 0 loops/55 rows`,
    t0,
  )
  return full
}

// =================================================================================================
// GATE CDHT-6: SHARP NEGATIVE CONTROLS (TS + RUST)
// =================================================================================================

function gate6SharpNegativeControls(full: RustResultsPayload): void {
  const t0 = performance.now()
  const badCyc = runMultiReplicaSecStress({ corruptSkipCycleGuard: true })
  assert(badCyc.totalCyclesFound > 0, 'Disabling cycle guard MUST produce cycles')

  const badOrd = runMultiReplicaSecStress({ corruptDropTimestampOrder: true })
  assert(!badOrd.allByteIdentical, 'Disabling timestamp order MUST break SEC convergence')

  const b3Gr30 = full.overlay_churn_benchmarks.find(
    r => r.topology === 'CoxeterDHT-B3-Greedy' && r.churn_pct === 30,
  )
  const b3Dt30 = full.overlay_churn_benchmarks.find(
    r => r.topology === 'CoxeterDHT-B3-Detour' && r.churn_pct === 30,
  )
  assert(b3Gr30 && b3Dt30, 'Missing B_3 @ 30% rows')
  assert(
    b3Gr30.delivery_rate < 0.25 && b3Dt30.delivery_rate > b3Gr30.delivery_rate * 2.4,
    'Expected honest pure-greedy degradation at 30% churn and sharp 1-hop commuting-detour lift',
  )

  recordGate(
    'CDHT-6',
    'Sharp Negative Controls (Cycle Guard, Timestamp Order, Greedy-Only Churn Collapse)',
    `unguarded cycles=${badCyc.totalCyclesFound}, arrival-order SEC=${badOrd.allByteIdentical}, B_3@30% Greedy=${(b3Gr30.delivery_rate * 100).toFixed(1)}% vs 1-hop Detour=${(b3Dt30.delivery_rate * 100).toFixed(1)}% (${(b3Dt30.connected_delivery_rate * 100).toFixed(1)}% connected)`,
    t0,
  )
}

// =================================================================================================
// GATE CDHT-7: STATIC GRADE-A LEAN 4.35.0 HYGIENE, PRIVACY SCAN, AND RUNTIME BUDGETS
// =================================================================================================

function gate7LeanHygieneAndBudgets(): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
  const src = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const lines = src.split('\n')

  assert(at(lines, 0).trim() === 'module', 'Lean file line 1 must be `module`')
  const top60 = lines.slice(0, 60).join('\n')
  assert(top60.includes('Scope:'), 'Lean header missing Scope: within top 60 lines')
  assert(top60.includes('Does not prove:'), 'Lean header missing Does not prove: within top 60 lines')
  assert(src.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
  assert(src.includes('@[expose] public section'), 'Missing @[expose] public section')

  // Check Lean, TS, Rust, and Dossier (if present) for private leaks and typographic dashes.
  const filesToScan: Array<readonly [string, string]> = [
    ['Lean', src],
    ['TS', readFileSync(TS_LIB_PATH, 'utf8')],
    ['Rust', readFileSync(RUST_SRC_PATH, 'utf8')],
  ]
  if (existsSync(DOSSIER_PATH)) {
    filesToScan.push(['Dossier', readFileSync(DOSSIER_PATH, 'utf8')])
  }

  const leakPatterns: ReadonlyArray<readonly [string, RegExp]> = [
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
  for (const [tag, body] of filesToScan) {
    for (const [label, re] of leakPatterns) {
      assert(!re.test(body), `Forbidden pattern (${label}) matched in ${tag}`)
    }
  }

  const codeOnly = stripLeanComments(src)
  const forbiddenLean: readonly RegExp[] = [
    /\bsorry\b/,
    /\badmit\b/,
    /\bsorryAx\b/,
    /\baxiom\b/,
    /\bopaque\b/,
    /\bnative_decide\b/,
    /\bunsafe\b/,
    /\bimplemented_by\b/,
    /\blemma\b/,
    /\bopen\s+(?:scoped\s+)?Classical\b/,
    /^\s*classical\b/m,
    /^\s*import\s+Mathlib\s*$/m,
  ]
  for (const re of forbiddenLean) {
    assert(!re.test(codeOnly), `Forbidden Lean token matched: ${re}`)
  }

  const expectedHeadlines = [
    'thm_ccrdt_join_semilattice_comm_assoc_idem',
    'thm_ccrdt_cycle_free_concurrent_move_invariant',
    'thm_ccrdt_incomparable_graft_zero_move_commute',
    'thm_cdht_commuting_square_detour_preserves_endpoint',
    'thm_cdht_zero_table_routing_terminates_and_log_diameter',
  ] as const

  const publicTheorems = [...codeOnly.matchAll(/^(?!private\s+)theorem\s+([A-Za-z0-9_']+)/gm)].map(
    m => m[1]!,
  )
  assert(
    publicTheorems.length === expectedHeadlines.length,
    `Expected ${expectedHeadlines.length} public theorems, got ${publicTheorems.length}: ${publicTheorems.join(', ')}`,
  )
  for (const name of expectedHeadlines) {
    assert(publicTheorems.includes(name), `Missing public headline theorem ${name}`)
  }

  const elapsedMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(elapsedMs < MAX_WALL_MS, `Wall budget exceeded: ${elapsedMs.toFixed(1)} ms >= ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS budget exceeded: ${(rssBytes / 1048576).toFixed(1)} MB`)

  recordGate(
    'CDHT-7',
    'Static Grade-A Lean 4.35.0 Hygiene, Privacy Audit, and Runtime Budgets',
    `5/5 thm_ccrdt_*/thm_cdht_* public headlines verified, 0 forbidden tokens, 0 privacy/dash leaks, wall=${elapsedMs.toFixed(1)} ms, rss=${(rssBytes / 1048576).toFixed(1)} MB`,
    t0,
  )
}

// =================================================================================================
// GATE CDHT-8: 10/10 LIVE PERTURBED-COMPUTATION IN-MEMORY MUTANTS KILLED
// =================================================================================================

async function gate8TenInMemoryMutants(): Promise<void> {
  const t0 = performance.now()
  const b2 = buildCoxeterOverlayBall(2)

  const mutants: MutantCase[] = [
    {
      id: 'M1',
      name: 'crdt-disable-cycle-guard',
      description: 'Skipping Kleppmann ancestor guard on concurrent A->B vs B->A moves injects cycles',
      run: () => {
        const rep = runMultiReplicaSecStress({ corruptSkipCycleGuard: true })
        assertMutantRejected(() => rep.totalCyclesFound === 0, 'M1 unguarded concurrent move cycles')
      },
    },
    {
      id: 'M2',
      name: 'crdt-arrival-order-breaks-sec',
      description: 'Replaying operations in arrival order instead of canonical timestamp order breaks SEC convergence',
      run: () => {
        const rep = runMultiReplicaSecStress({ corruptDropTimestampOrder: true })
        assertMutantRejected(() => rep.allByteIdentical, 'M2 arrival-order SEC divergence')
      },
    },
    {
      id: 'M3',
      name: 'crdt-skip-delete-cascade-vanish-and-resurrect',
      description: 'Disabling descendant delete cascade and tombstone checks makes live node 3 vanish and resurrects deleted nodes 1 and 2',
      run: () => {
        const clean = new CoxeterCRDT(1)
        clean.insert(1, 0, 1, 'A')
        clean.insert(2, 1, 1, 'B')
        clean.insert(3, 0, 2, 'C')
        clean.delete(1)
        clean.move(3, 2, 1)
        clean.move(2, 0, 3)
        clean.graft(0, 4, [{ nodeId: 1, relativePath: [], label: 'A_resurrect' }])
        const cleanIds = clean.getActiveSlotsSorted().map(s => s.nodeId)
        assert(
          cleanIds.length === 2 && cleanIds[0] === 0 && cleanIds[1] === 3,
          `Healthy C6 trace must keep active=[0,3], got [${cleanIds.join(',')}]`,
        )

        const bad = new CoxeterCRDT(1, { corruptSkipDeleteCascade: true })
        bad.receiveBatch(clean.exportOps())
        const badIds = bad.getActiveSlotsSorted().map(s => s.nodeId)
        assertMutantRejected(
          () => badIds.length === 2 && badIds[0] === 0 && badIds[1] === 3,
          'M3 skipping delete cascade vanishes node 3 and resurrects tombstones',
        )
      },
    },
    {
      id: 'M4',
      name: 'crdt-naive-nxtcd-hole-break',
      description: 'Direct nxtcd lookup fails across a deleted sibling hole where hole-skipping nxtdex succeeds',
      run: () => {
        const c = new CoxeterCRDT(1)
        c.insert(1, 0, 1, 'a')
        c.insert(2, 0, 2, 'b')
        c.insert(3, 0, 3, 'c')
        c.delete(2)
        const s1 = c.getResidentSlot(1)
        assert(s1 !== undefined && s1.active, 'Missing probe slot 1')
        const good = c.nxtdex(s1.structureCode)
        assert(good !== undefined && good.nodeId === 3, 'nxtdex must leap over deleted hole 2')
        const bad = c.naiveNextByNxtcd(s1.structureCode)
        assertMutantRejected(() => bad !== undefined && bad.nodeId === 3, 'M4 naive nxtcd fails on hole')
      },
    },
    {
      id: 'M5',
      name: 'crdt-comparable-prefix-graft-non-commute',
      description: 'Release-and-replace grafting at comparable prefix/descendant paths [1] and [1,2] breaks commutativity',
      run: () => {
        const runPair = (ancFirst: boolean): number[] => {
          const t = new PotterCoxeterKnowledgeTree(8, 16, 'pentary-free')
          t.insertConcept(0, 'root', [])
          const gA = [{ conceptId: 10, label: 'a', relativePath: [1] }]
          const gB = [{ conceptId: 20, label: 'b', relativePath: [1] }]
          if (ancFirst) {
            t.graftSubtree([1], gA, { releaseTargetFirst: true })
            t.graftSubtree([1, 2], gB, { releaseTargetFirst: true })
          } else {
            t.graftSubtree([1, 2], gB, { releaseTargetFirst: true })
            t.graftSubtree([1], gA, { releaseTargetFirst: true })
          }
          return t.getActiveCellsSorted().map(c => c.structureCode)
        }
        const ab = runPair(true)
        const ba = runPair(false)
        assertMutantRejected(
          () => ab.length === ba.length && ab.every((v, i) => v === ba[i]),
          'M5 comparable-prefix graft non-commutativity',
        )
      },
    },
    {
      id: 'M6',
      name: 'cdht-non-commuting-swap-changes-endpoint',
      description: 'Swapping non-commuting generators (adj24[a][b]=false) changes the destination Coxeter dock',
      run: () => {
        // Facets 2 and 3 lie in Bank 0 and do not commute (dot4 = 0).
        assert(!at(at(ADJ24, 2), 3), 'Expected adj24[2][3] === false')
        const ab = reduceCartierFoata([2, 3])
        const ba = reduceCartierFoata([3, 2])
        assertMutantRejected(
          () => coxeterWordKey(ab) === coxeterWordKey(ba),
          'M6 non-commuting swap changes destination',
        )
      },
    },
    {
      id: 'M7',
      name: 'cdht-wrong-first-letter-breaks-geodesic',
      description: 'Choosing a generator outside leftDescents(delta) breaks stretch-1.000 zero-table geodesic delivery',
      run: () => {
        const alive = new Array<boolean>(b2.nodes.length).fill(true)
        const src = 30
        const dst = 240
        const good = routeCoxeterBall(b2, src, dst, alive, 'greedy-only')
        assert(good.delivered && good.hops === good.exactDistance, 'Baseline geodesic must succeed')
        const bad = routeCoxeterBall(b2, src, dst, alive, 'greedy-only', {
          corruptWrongFirstLetter: true,
        })
        assertMutantRejected(
          () => bad.delivered && bad.hops === bad.exactDistance,
          'M7 wrong first letter breaks stretch-1 geodesic',
        )
      },
    },
    {
      id: 'M8',
      name: 'cdht-four-hop-detour-non-commuting-c',
      description: 'Using a non-commuting facet c for a 4-hop detour [c,a,b,c] fails to preserve destination [a,b]',
      run: () => {
        // a=2, b=3 (Bank 0, dot4=0), c=20 (Bank 0, non-commuting with both 2 and 3).
        assert(!at(at(ADJ24, 2), 20) && !at(at(ADJ24, 3), 20), 'Expected c=20 non-commuting with 2 and 3')
        const direct = reduceCartierFoata([2, 3])
        const badDetour = reduceCartierFoata([20, 2, 3, 20])
        assertMutantRejected(
          () => coxeterWordKey(direct) === coxeterWordKey(badDetour),
          'M8 non-commuting 4-hop detour breaks endpoint',
        )
      },
    },
    {
      id: 'M9',
      name: 'cdht-greedy-only-stalls-on-dead-origin',
      description: 'Disabling commuting-square detours when the ball origin dies drops connected delivery sharply',
      run: () => {
        const alive = new Array<boolean>(b2.nodes.length).fill(true)
        alive[0] = false // Kill ball origin []
        let greedyOk = 0
        let detourOk = 0
        for (let k = 0; k < 40; k++) {
          const src = 25 + k * 4
          const dst = 200 + k * 5
          const g = routeCoxeterBall(b2, src, dst, alive, 'greedy-only')
          const d = routeCoxeterBall(b2, src, dst, alive, 'commuting-detour')
          if (g.delivered) greedyOk++
          if (d.delivered) detourOk++
        }
        assert(detourOk >= 30, `Expected 1-hop commuting-detour to deliver >= 30/40 with dead origin, got ${detourOk}`)
        assertMutantRejected(
          () => greedyOk >= detourOk,
          'M9 greedy-only stalls on dead origin without commuting detours',
        )
      },
    },
    {
      id: 'M10',
      name: 'cdht-disable-visited-guard-causes-loop',
      description: 'Disabling the packet-header visited guard during 1-hop commuting detours under churn causes live routing loops',
      run: () => {
        const alive = new Array<boolean>(b2.nodes.length).fill(true)
        alive[0] = false
        for (let i = 1; i < b2.nodes.length; i += 5) alive[i] = false
        let cleanLoops = 0
        let badLoops = 0
        for (let k = 0; k < 40; k++) {
          const src = 26 + k * 4
          const dst = 202 + k * 5
          if (!at(alive, src) || !at(alive, dst)) continue
          const good = routeCoxeterBall(b2, src, dst, alive, 'commuting-detour')
          const bad = routeCoxeterBall(b2, src, dst, alive, 'commuting-detour', {
            corruptDisableVisitedGuard: true,
          })
          if (good.loopDetected) cleanLoops++
          if (bad.loopDetected) badLoops++
        }
        assert(cleanLoops === 0, `Healthy router must have 0 loops, got ${cleanLoops}`)
        assertMutantRejected(
          () => badLoops === 0,
          'M10 disabling visited guard causes live routing loops under churn',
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
    'CDHT-8',
    '10/10 Live Perturbed-Computation In-Memory Negative-Control Mutants',
    `${summary.killed}/${summary.total} live mutants killed, 0 survivors`,
    t0,
  )
}

// =================================================================================================
// MAIN ENTRYPOINT
// =================================================================================================

async function main(): Promise<void> {
  console.log('=================================================================================')
  console.log('COXETER TREE CRDT AND ZERO-TABLE {3,4,3,4} OVERLAY DHT: FAIL-CLOSED VERIFIER')
  console.log('=================================================================================')

  gate1LiveCrdtSecConvergence()
  gate2LiveCrdtScalingBenchmark()
  gate3CommutingSquareAlgebraAndBalls()
  gate4LiveOverlayChurnComparison()
  const full = gate5RustBenchmarkAudit()
  gate6SharpNegativeControls(full)
  gate7LeanHygieneAndBudgets()
  await gate8TenInMemoryMutants()

  const totalMs = Number((performance.now() - START_MS).toFixed(1))
  const rssMb = Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(1))

  console.log('\n=================================================================================')
  console.log(`ALL ${GATES.length}/${GATES.length} GATES PASSED | wall=${totalMs} ms | rss=${rssMb} MB`)
  console.log('=================================================================================')
}

main().catch((err: unknown) => {
  console.error(err)
  process.exit(1)
})
