// =================================================================================================
// INDEX-FREE 2^n - 2 ASCLOG, BIJECTIVE WAKEDB, AND REVERSIBLE BIJECTIVEFSM FAIL-CLOSED VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins + live local code/compute/reversible-bijective-db-and-asclog.ts, zero
// external packages), strictly deterministic (zero Math.random), strict TypeScript clean, zero cwd
// dependence (import.meta.url), fast (< 12 s, < 256 MB RSS), fail-closed (hard assert() on every
// gate), ending with `export {}`.
//
// Mirrors the five Lean 4.35.0 public headline theorems in
// `code/proof/Vibe/ReversibleBijectiveDBAndAscLog.lean`:
//   1. `Vibe.ReversibleBijectiveDBAndAscLog.thm_rbda_asclog_multiview_completeness_and_index_ratio`
//   2. `Vibe.ReversibleBijectiveDBAndAscLog.thm_rbda_datalog_monotone_fixpoint_termination`
//   3. `Vibe.ReversibleBijectiveDBAndAscLog.thm_rbda_wakedb_sum3_tx_bijection_and_arbitrary_scrub`
//   4. `Vibe.ReversibleBijectiveDBAndAscLog.thm_rbda_bijective_fsm_automatic_saga_rollback`
//   5. `Vibe.ReversibleBijectiveDBAndAscLog.thm_rbda_congruence_closure_preserves_relational_denotation`
//
// Six Fail-Closed Gates:
//   - RBDA-1: AscLog 2^n - 2 Multi-View Completeness (4-col 14/14, 6-col 62/62), 0 secondary
//             indexes vs 14/62 B-trees, exact query parity & Rust/TS cross-language parity.
//   - RBDA-2: Semi-Naive AscLog Datalog (transitive closure & 3-way triangle joins) + egglog-style
//             congruence closure & denotation soundness (Rust full + smoke + live TS hash parity).
//   - RBDA-3: WakeDB bijective SUM_3 time-travel scrubbing (10,000 tx Rust full, 1,000 tx live TS
//             & Rust smoke hash parity), outward {3,4,3,4} cusp coordinates (2 B = -2, unique),
//             O(T) wake storage vs O(T*N) snapshots, and irreversible overwrite negative control.
//   - RBDA-4: BijectiveFSM automatic mid-flight saga rollback (3,000/3,000 Rust full, 384/384 live
//             TS, 0 hand-written undo handlers, 0 leaked locks/ancilla) + overwrite control.
//   - RBDA-5: Lean 4.35.0 Grade-A static hygiene audit (exact 5-headline public theorem set)
//             and runtime/RSS budgets.
//   - RBDA-6: 10/10 live perturbed-computation in-memory mutants killed via runMutantSuite.
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  AscLogTable,
  LockedSagaCoordinator,
  SAGA_MOD,
  SCHEMA_4COL,
  SCHEMA_6COL,
  allocateOutwardCuspCoords,
  generateAscLogTuples,
  generateDatalogGraph,
  runAscEGraphBenchmark,
  runAscLogDatalogBenchmark,
  runBijectiveFsmBenchmark,
  runScaledAscEGraphBenchmark,
  runWakeDBBenchmark,
  sum3AddTrit,
  sum3SubTrit,
  twiceMinkowskiBig,
  unpackWakeSlotsToRegs,
} from '../../code/compute/reversible-bijective-db-and-asclog'
import {
  type MutantCase,
  assertMutantRejected,
  runMutantSuite,
} from '../../code/verify/mutant'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')

const RESULTS_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/reversible-bijective-db-rust/results-full.json',
)
const RESULTS_SMOKE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/reversible-bijective-db-rust/results-smoke.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/ReversibleBijectiveDBAndAscLog.lean',
)

const START_MS = performance.now()
const MAX_WALL_MS = 12000
const MAX_RSS_BYTES = 256 * 1024 * 1024

interface GateRecord {
  readonly id: string
  readonly tier: string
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

function recordGate(
  id: string,
  tier: string,
  title: string,
  detail: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, title, detail, ms })
  console.log(`[PASS] ${id} (${tier}, ${ms.toFixed(1)} ms): ${title}`)
  console.log(`       ${detail}`)
}

// =================================================================================================
// RUST JSON SCHEMA
// =================================================================================================

interface MultiViewRow {
  readonly n_cols: number
  readonly trits_per_col: number
  readonly n_tuples: number
  readonly expected_views: number
  readonly views_tested: number
  readonly views_exact: number
  readonly secondary_indexes_asclog: number
  readonly secondary_indexes_btree: number
  readonly sperner_indexes_btree: number
  readonly sperner_views_exact: number
  readonly sperner_exact_query_parity: boolean
  readonly asclog_tuple_bytes: number
  readonly asclog_packed_48bit_bytes: number
  readonly compact_col_bytes: number
  readonly compact_primary_bytes: number
  readonly btree_secondary_index_entries: number
  readonly btree_total_logical_bytes: number
  readonly sperner_secondary_index_entries: number
  readonly sperner_total_logical_bytes: number
  readonly sperner_compact_total_bytes: number
  readonly index_entry_amplification: number
  readonly sperner_index_entry_amplification: number
  readonly storage_byte_amplification: number
  readonly sperner_byte_amplification: number
  readonly sperner_compact_byte_amplification: number
  readonly sperner_compact_vs_packed48_amplification: number
  readonly asclog_total_matches: number
  readonly btree_total_matches: number
  readonly sperner_total_matches: number
  readonly exact_query_parity: boolean
  readonly mixed_cmp_range_exact: boolean
  readonly asclog_cpu_scan_total_us: number
  readonly btree_lookup_total_us: number
  readonly sperner_lookup_total_us: number
  readonly btree_index_build_ms: number
  readonly sperner_index_build_ms: number
  readonly hyperbolic_round_trip_hops_per_view: number
  readonly resorts_performed: number
}

interface DatalogAndEGraphJson {
  readonly n_nodes: number
  readonly n_edges: number
  readonly reach_count_semi_naive: number
  readonly reach_count_naive_ref: number
  readonly triangles_semi_naive: number
  readonly triangles_naive_ref: number
  readonly semi_naive_rounds: number
  readonly naive_ref_rounds: number
  readonly asclog_datalog_sweeps_executed: number
  readonly asclog_datalog_words_scanned: number
  readonly reach_hash_semi_naive: string
  readonly reach_hash_naive_ref: string
  readonly triangle_hash_semi_naive: string
  readonly triangle_hash_naive_ref: string
  readonly exact_datalog_parity: boolean
  readonly fixpoint_idempotent: boolean
  readonly egraph_initial_nodes: number
  readonly egraph_initial_classes: number
  readonly egraph_final_canonical_nodes: number
  readonly egraph_final_classes: number
  readonly egraph_rewrite_rounds: number
  readonly egraph_total_merges: number
  readonly egraph_asclog_sweeps_executed: number
  readonly egraph_congruence_violations: number
  readonly egraph_denotation_violations: number
  readonly egraph_rebuild_idempotent: boolean
  readonly egraph_targets_proven: number
  readonly egraph_targets_total: number
  readonly egraph_scaled_initial_nodes: number
  readonly egraph_scaled_final_canonical_nodes: number
  readonly egraph_scaled_final_classes: number
  readonly egraph_scaled_asclog_sweeps_executed: number
  readonly egraph_scaled_congruence_violations: number
  readonly egraph_scaled_denotation_violations: number
  readonly egraph_scaled_rebuild_idempotent: boolean
  readonly egraph_scaled_targets_proven: number
  readonly egraph_scaled_targets_total: number
}

interface ScrubStopJson {
  readonly target_tick: number
  readonly expected_hash: string
  readonly actual_hash: string
  readonly bit_drift: number
  readonly row_drift: number
  readonly exact_match: boolean
}

interface WakeDBJson {
  readonly n_slots: number
  readonly n_transactions: number
  readonly op_counts: {
    readonly put: number
    readonly update: number
    readonly delete: number
    readonly edge_add: number
    readonly edge_remove: number
  }
  readonly cusp_max_depth: number
  readonly cusp_shell_counts: readonly number[]
  readonly all_cusp_centers_on_hyperboloid: boolean
  readonly all_cusp_centers_unique: boolean
  readonly cusp_records_verified_during_scrub: number
  readonly all_scrubs_exact: boolean
  readonly total_bit_drift: number
  readonly total_row_drift: number
  readonly wake_bytes_per_tx: number
  readonly wake_packed_48bit_bytes_per_tx: number
  readonly rust_wake_record_struct_bytes: number
  readonly total_wake_bytes: number
  readonly total_wake_packed_48bit_bytes: number
  readonly total_wake_rust_struct_bytes: number
  readonly xor_wal_bytes_per_tx: number
  readonly xor_wal_packed_bytes_per_tx: number
  readonly xor_wal_total_bytes: number
  readonly xor_wal_packed_total_bytes: number
  readonly xor_wal_all_scrubs_exact: boolean
  readonly xor_wal_total_bit_drift: number
  readonly xor_wal_commit_ms: number
  readonly xor_wal_scrub_tour_ms: number
  readonly wake_logical_vs_xor_wal_ratio: number
  readonly wake_packed_vs_xor_wal_packed_ratio: number
  readonly full_snapshot_total_bytes: number
  readonly storage_compression_vs_snapshots: number
  readonly irreversible_overwrite_collisions: number
  readonly irreversible_exact_recoverable: boolean
  readonly cusp_alloc_ms: number
  readonly tx_apply_ms: number
  readonly tx_commit_ms: number
  readonly scrub_tour_ms: number
  readonly scrub_stops: readonly ScrubStopJson[]
}

interface BijectiveFsmJson {
  readonly n_orders: number
  readonly n_steps_per_saga: number
  readonly total_rollbacks_tested: number
  readonly exact_rollbacks: number
  readonly wakedb_coupled_rollbacks_exact: number
  readonly leaked_lock_count: number
  readonly residual_ancilla_count: number
  readonly hand_written_undo_handlers: number
  readonly all_rollbacks_exact: boolean
  readonly domain_guard_rejects_underflow: boolean
  readonly step4_swap_observable: boolean
  readonly locked_interleaved_conflict_rejected: boolean
  readonly locked_interleaved_reg6_after_abort: number
  readonly locked_interleaved_exact_restored: boolean
  readonly unlocked_interleaved_reg6_corrupted: number
  readonly disjoint_overlap_conflict_rejected: boolean
  readonly disjoint_overlap_abort1_parity_ok: boolean
  readonly disjoint_overlap_commit2_releases_locks: boolean
  readonly disjoint_overlap_wake_log_entries: number
  readonly disjoint_overlap_final_regs: readonly number[]
  readonly overwrite_negative_control_distinct_inputs: number
  readonly overwrite_negative_control_collisions: number
}

interface RustResultsJson {
  readonly schema_version: string
  readonly mode: string
  readonly wall_ms: number
  readonly word_slots: number
  readonly part_a_asclog_multiview: readonly MultiViewRow[]
  readonly part_b_datalog_and_egraph: DatalogAndEGraphJson
  readonly part_c_wakedb_time_travel: WakeDBJson
  readonly part_d_bijective_fsm_sagas: BijectiveFsmJson
}

// =================================================================================================
// GATE RBDA-1: ASCLOG 2^n - 2 MULTI-VIEW COMPLETENESS & SPERNER COMPOSITE B-TREE PARITY
// =================================================================================================

function gate1AscLogMultiView(full: RustResultsJson, smoke: RustResultsJson): void {
  const t0 = performance.now()
  assert(full.schema_version === 'v2' && smoke.schema_version === 'v2', 'Expected schema_version v2')
  assert(full.word_slots === 24 && smoke.word_slots === 24, 'Expected 24-slot ternary words')
  assert(full.wall_ms < 4000, `Rust full benchmark exceeded 4 s budget: ${full.wall_ms} ms`)
  assert(full.part_a_asclog_multiview.length === 2, 'Expected 4-col and 6-col rows in full JSON')

  const r4Full = full.part_a_asclog_multiview[0]!
  const r6Full = full.part_a_asclog_multiview[1]!

  assert(r4Full.n_cols === 4 && r4Full.n_tuples === 10000, 'Expected 4-col N=10,000 in full')
  assert(
    r4Full.expected_views === 14 &&
      r4Full.views_exact === 14 &&
      r4Full.sperner_views_exact === 14 &&
      r4Full.sperner_exact_query_parity,
    '4-col must match 14/14 views on both naive and Sperner B-trees',
  )
  assert(r4Full.exact_query_parity && r4Full.mixed_cmp_range_exact, '4-col parity & range failed')
  assert(
    r4Full.secondary_indexes_asclog === 0 &&
      r4Full.secondary_indexes_btree === 14 &&
      r4Full.sperner_indexes_btree === 6,
    '4-col index counts (0 AscLog, 6 Sperner, 14 naive)',
  )
  assert(
    Math.abs(r4Full.sperner_byte_amplification - 6.0) < 1e-3 &&
      Math.abs(r4Full.sperner_compact_byte_amplification - 8.0) < 1e-3 &&
      r4Full.storage_byte_amplification > 10,
    '4-col Sperner (6.00x logical / 8.00x compact u16) and naive amplification mismatch',
  )
  assert(r4Full.resorts_performed === 0, 'AscLog must perform 0 re-sorts')

  assert(r6Full.n_cols === 6 && r6Full.n_tuples === 10000, 'Expected 6-col N=10,000 in full')
  assert(
    r6Full.expected_views === 62 &&
      r6Full.views_exact === 62 &&
      r6Full.sperner_views_exact === 62 &&
      r6Full.sperner_exact_query_parity,
    '6-col must match 62/62 views on both naive and Sperner B-trees',
  )
  assert(r6Full.exact_query_parity && r6Full.mixed_cmp_range_exact, '6-col parity & range failed')
  assert(
    r6Full.secondary_indexes_asclog === 0 &&
      r6Full.secondary_indexes_btree === 62 &&
      r6Full.sperner_indexes_btree === 20,
    '6-col index counts (0 AscLog, 20 Sperner, 62 naive)',
  )
  assert(
    Math.abs(r6Full.sperner_byte_amplification - 428 / 24) < 1e-3 &&
      Math.abs(r6Full.sperner_compact_byte_amplification - 167 / 6) < 1e-3 &&
      r6Full.storage_byte_amplification > 42,
    '6-col Sperner (17.83x logical / 27.83x compact u8) and naive amplification mismatch',
  )
  assert(r6Full.resorts_performed === 0, 'AscLog must perform 0 re-sorts')

  // Live TS cross-language parity with Rust smoke (N = 1,000, identical SplitMix64 seeds)
  const r4Smoke = smoke.part_a_asclog_multiview[0]!
  const r6Smoke = smoke.part_a_asclog_multiview[1]!

  const t4 = new AscLogTable(SCHEMA_4COL)
  for (const tup of generateAscLogTuples(SCHEMA_4COL, 1000, 0x4153_434c_4f47_0004n)) {
    t4.insertRawTupleUnchecked(tup)
  }
  const ts4 = t4.auditAllSimultaneousViews(137)
  assert(
    ts4.exactQueryParity &&
      ts4.spernerExactQueryParity &&
      ts4.viewsExactMatch === 14 &&
      ts4.spernerIndexesBTree === 6,
    'Live TS 4-col 14/14 view & Sperner 6-tree parity failed',
  )
  assert(
    ts4.ascLogQueryTotalMatches === r4Smoke.asclog_total_matches &&
      ts4.spernerQueryTotalMatches === r4Smoke.sperner_total_matches &&
      ts4.btreeTotalIndexEntryBytes === r4Smoke.btree_total_logical_bytes &&
      ts4.spernerTotalLogicalBytes === r4Smoke.sperner_total_logical_bytes &&
      ts4.spernerCompactTotalBytes === r4Smoke.sperner_compact_total_bytes,
    `Live TS vs Rust smoke 4-col mismatch: matches ${ts4.ascLogQueryTotalMatches} vs ${r4Smoke.asclog_total_matches}`,
  )

  const t6 = new AscLogTable(SCHEMA_6COL)
  for (const tup of generateAscLogTuples(SCHEMA_6COL, 1000, 0x4153_434c_4f47_0006n)) {
    t6.insertRawTupleUnchecked(tup)
  }
  const ts6 = t6.auditAllSimultaneousViews(137)
  assert(
    ts6.exactQueryParity &&
      ts6.spernerExactQueryParity &&
      ts6.viewsExactMatch === 62 &&
      ts6.spernerIndexesBTree === 20,
    'Live TS 6-col 62/62 view & Sperner 20-tree parity failed',
  )
  assert(
    ts6.ascLogQueryTotalMatches === r6Smoke.asclog_total_matches &&
      ts6.spernerQueryTotalMatches === r6Smoke.sperner_total_matches &&
      ts6.btreeTotalIndexEntryBytes === r6Smoke.btree_total_logical_bytes &&
      ts6.spernerTotalLogicalBytes === r6Smoke.sperner_total_logical_bytes &&
      ts6.spernerCompactTotalBytes === r6Smoke.sperner_compact_total_bytes,
    `Live TS vs Rust smoke 6-col mismatch: matches ${ts6.ascLogQueryTotalMatches} vs ${r6Smoke.asclog_total_matches}`,
  )

  recordGate(
    'RBDA-1',
    'Tier A',
    'AscLog 2^n - 2 Multi-View Completeness, Sperner Composite B-Tree Baseline & TS/Rust Parity',
    `Rust full N=10,000: 4-col 14/14 exact (Sperner 6 trees ${r4Full.sperner_byte_amplification.toFixed(2)}x logical / ${r4Full.sperner_compact_byte_amplification.toFixed(2)}x u16, naive 14 trees ${r4Full.storage_byte_amplification.toFixed(2)}x), 6-col 62/62 exact (Sperner 20 trees ${r6Full.sperner_byte_amplification.toFixed(2)}x logical / ${r6Full.sperner_compact_byte_amplification.toFixed(2)}x u8, naive 62 trees ${r6Full.storage_byte_amplification.toFixed(2)}x), live TS=Rust exact parity`,
    t0,
  )
}

// =================================================================================================
// GATE RBDA-2: ASCLOG-DRIVEN SEMI-NAIVE DATALOG & WORD24 EGGLOG CONGRUENCE CLOSURE (19 & 146 NODES)
// =================================================================================================

function gate2DatalogAndEGraph(full: RustResultsJson, smoke: RustResultsJson): void {
  const t0 = performance.now()
  const df = full.part_b_datalog_and_egraph
  const ds = smoke.part_b_datalog_and_egraph

  assert(df.exact_datalog_parity && df.fixpoint_idempotent, 'Rust full Datalog parity/idempotence failed')
  assert(
    df.asclog_datalog_sweeps_executed > 500 && df.asclog_datalog_words_scanned > 100000,
    `Expected live AscLog masked sweeps during full Datalog, got sweeps=${df.asclog_datalog_sweeps_executed}`,
  )
  assert(df.reach_count_semi_naive === df.reach_count_naive_ref && df.reach_count_semi_naive > df.n_edges, 'Rust full reach mismatch')
  assert(df.triangles_semi_naive === df.triangles_naive_ref && df.triangles_semi_naive > 0, 'Rust full triangle mismatch')
  assert(df.reach_hash_semi_naive === df.reach_hash_naive_ref, 'Rust full reach hash mismatch')
  assert(df.triangle_hash_semi_naive === df.triangle_hash_naive_ref, 'Rust full triangle hash mismatch')
  assert(
    df.egraph_asclog_sweeps_executed > 0 &&
      df.egraph_congruence_violations === 0 &&
      df.egraph_denotation_violations === 0 &&
      df.egraph_rebuild_idempotent &&
      df.egraph_targets_proven === df.egraph_targets_total &&
      df.egraph_targets_total === 7,
    'Rust full 19-node Word24 e-graph congruence/soundness failed',
  )
  assert(
    df.egraph_scaled_initial_nodes >= 128 &&
      df.egraph_scaled_asclog_sweeps_executed > 0 &&
      df.egraph_scaled_congruence_violations === 0 &&
      df.egraph_scaled_denotation_violations === 0 &&
      df.egraph_scaled_rebuild_idempotent &&
      df.egraph_scaled_targets_proven === df.egraph_scaled_targets_total &&
      df.egraph_scaled_targets_total === 48,
    'Rust full scaled 146-node Word24 e-graph failed',
  )

  // Live TS Datalog + EGraph (19-node & scaled) parity with Rust smoke
  const edgesSmoke = generateDatalogGraph(60, 150, 0x4441_5441_4c4f_0009n)
  const tsDl = runAscLogDatalogBenchmark(60, edgesSmoke)
  assert(
    tsDl.exactDatalogParity &&
      tsDl.fixpointIdempotent &&
      tsDl.asclogDatalogSweepsExecuted > 100 &&
      tsDl.asclogDatalogSweepsExecuted === ds.asclog_datalog_sweeps_executed,
    `Live TS Datalog AscLog sweep/parity mismatch: sweeps=${tsDl.asclogDatalogSweepsExecuted} vs ${ds.asclog_datalog_sweeps_executed}`,
  )
  assert(
    tsDl.reachHashSemiNaive === ds.reach_hash_semi_naive &&
      tsDl.triangleHashSemiNaive === ds.triangle_hash_semi_naive &&
      tsDl.reachCountSemiNaive === ds.reach_count_semi_naive &&
      tsDl.trianglesCountSemiNaive === ds.triangles_semi_naive,
    `Live TS vs Rust smoke Datalog hash mismatch: reach ${tsDl.reachHashSemiNaive} vs ${ds.reach_hash_semi_naive}`,
  )

  const tsEg = runAscEGraphBenchmark()
  assert(
    tsEg.asclogSweepsExecuted > 0 &&
      tsEg.congruenceViolations === 0 &&
      tsEg.denotationSoundnessViolations === 0 &&
      tsEg.rebuildFixpointIdempotent &&
      tsEg.targetEquivalencesProven === 7 &&
      tsEg.finalClasses === ds.egraph_final_classes &&
      tsEg.totalMerges === ds.egraph_total_merges,
    'Live TS vs Rust 19-node e-graph parity failed',
  )

  const tsScaledEg = runScaledAscEGraphBenchmark(8)
  assert(
    tsScaledEg.asclogSweepsExecuted > 0 &&
      tsScaledEg.initialNodes === ds.egraph_scaled_initial_nodes &&
      tsScaledEg.finalClasses === ds.egraph_scaled_final_classes &&
      tsScaledEg.congruenceViolations === 0 &&
      tsScaledEg.denotationSoundnessViolations === 0 &&
      tsScaledEg.rebuildFixpointIdempotent &&
      tsScaledEg.targetEquivalencesProven === tsScaledEg.targetEquivalencesTotal &&
      tsScaledEg.targetEquivalencesTotal === 24,
    'Live TS vs Rust smoke scaled e-graph parity failed',
  )

  recordGate(
    'RBDA-2',
    'Tier A',
    'AscLog-Driven Semi-Naive Datalog & Word24 egglog Congruence Closure (19-Node & 146-Node)',
    `Rust full (${df.n_nodes} nodes, ${df.n_edges} edges -> ${df.reach_count_semi_naive} reach, ${df.triangles_semi_naive} tri, ${df.asclog_datalog_sweeps_executed} live AscLog sweeps) & TS=Rust smoke parity (${tsDl.asclogDatalogSweepsExecuted} sweeps, hash ${tsDl.reachHashSemiNaive}); Word24 e-graph 19-node (7/7) & 146-node (48/48, 0 violations)`,
    t0,
  )
}

// =================================================================================================
// GATE RBDA-3: WAKEDB BIJECTIVE SUM_3 TIME-TRAVEL, LIVE CUSP VERIFICATION & XOR WAL BASELINE
// =================================================================================================

function gate3WakeDBTimeTravel(full: RustResultsJson, smoke: RustResultsJson): void {
  const t0 = performance.now()
  // Exhaustive 9/9 SUM_3 trit cancellation check in live TS
  for (const a of [-1, 0, 1] as const) {
    for (const b of [-1, 0, 1] as const) {
      assert(sum3SubTrit(sum3AddTrit(a, b), b) === a, `SUM_3 left-cancel failed for (${a},${b})`)
      assert(sum3AddTrit(sum3SubTrit(a, b), b) === a, `SUM_3 right-cancel failed for (${a},${b})`)
    }
  }

  const wf = full.part_c_wakedb_time_travel
  const ws = smoke.part_c_wakedb_time_travel

  assert(wf.n_transactions === 10000, `Expected 10,000 WakeDB tx in full, got ${wf.n_transactions}`)
  assert(
    wf.op_counts.put > 0 &&
      wf.op_counts.update > 0 &&
      wf.op_counts.delete > 0 &&
      wf.op_counts.edge_add > 0 &&
      wf.op_counts.edge_remove > 0,
    'Expected all 5 WakeDB mutation kinds exercised',
  )
  assert(
    wf.op_counts.put +
      wf.op_counts.update +
      wf.op_counts.delete +
      wf.op_counts.edge_add +
      wf.op_counts.edge_remove ===
      10000,
    'WakeDB op counts must sum to 10,000',
  )
  assert(
    wf.cusp_shell_counts[0] === 1 &&
      wf.cusp_shell_counts[1] === 18 &&
      wf.cusp_shell_counts[2] === 330 &&
      wf.cusp_shell_counts[3] === 6034 &&
      wf.cusp_shell_counts[4] === 3618,
    `Unexpected {3,4,3,4} cusp shell counts: [${wf.cusp_shell_counts.join(', ')}]`,
  )
  assert(
    wf.all_cusp_centers_on_hyperboloid &&
      wf.all_cusp_centers_unique &&
      wf.cusp_records_verified_during_scrub > 40000,
    'WakeDB live cusp checks during scrub failed',
  )
  assert(
    wf.all_scrubs_exact && wf.total_bit_drift === 0 && wf.total_row_drift === 0,
    `WakeDB full scrub drift detected: bits=${wf.total_bit_drift}, rows=${wf.total_row_drift}`,
  )
  assert(
    wf.xor_wal_bytes_per_tx === 32 &&
      wf.xor_wal_packed_bytes_per_tx === 14 &&
      wf.xor_wal_packed_total_bytes === 10000 * 14 &&
      Math.abs(wf.wake_logical_vs_xor_wal_ratio - 36 / 32) < 1e-3 &&
      Math.abs(wf.wake_packed_vs_xor_wal_packed_ratio - 18 / 14) < 1e-3 &&
      wf.xor_wal_all_scrubs_exact &&
      wf.xor_wal_total_bit_drift === 0 &&
      wf.rust_wake_record_struct_bytes >= 96 &&
      wf.wake_packed_48bit_bytes_per_tx === 18 &&
      wf.tx_commit_ms >= wf.cusp_alloc_ms,
    'WakeDB honest struct sizing, cusp timing, or apples-to-apples packed XOR WAL baseline gate failed',
  )
  assert(wf.scrub_stops.length === 8, `Expected 8 full scrub stops, got ${wf.scrub_stops.length}`)
  for (const s of wf.scrub_stops) {
    assert(s.exact_match && s.expected_hash === s.actual_hash && s.bit_drift === 0, `Scrub stop ${s.target_tick} failed`)
  }
  assert(
    wf.irreversible_overwrite_collisions > 0 && !wf.irreversible_exact_recoverable,
    'Irreversible overwrite negative control must record real mutable-table collisions',
  )
  assert(wf.storage_compression_vs_snapshots > 100, 'Expected >100x wake delta compression vs full snapshots')

  // Live TS WakeDB benchmark (1,000 tx, 128 slots) bit-for-bit FNV-1a parity with Rust smoke!
  const tsWake = runWakeDBBenchmark(128, 1000, [413, 0, 789, 1000, 137, 0, 1000])
  assert(
    tsWake.allCuspCentersOnHyperboloid &&
      tsWake.allCuspCentersUnique &&
      tsWake.cuspRecordsVerifiedDuringScrub === ws.cusp_records_verified_during_scrub &&
      tsWake.xorWalBytesPerTx === 32 &&
      tsWake.xorWalPackedBytesPerTx === 14 &&
      tsWake.xorWalPackedTotalBytes === ws.xor_wal_packed_total_bytes &&
      Math.abs(tsWake.wakeLogicalVsXorWalRatio - 36 / 32) < 1e-6 &&
      Math.abs(tsWake.wakePackedVsXorWalPackedRatio - 18 / 14) < 1e-6 &&
      tsWake.xorWalAllScrubsExact &&
      tsWake.xorWalTotalBitDrift === 0 &&
      tsWake.irreversibleOverwriteCollisions === ws.irreversible_overwrite_collisions,
    'Live TS vs Rust smoke WakeDB cusp/XOR-WAL/shadow-overwrite parity failed',
  )
  assert(tsWake.allScrubsExact && tsWake.totalBitDrift === 0 && tsWake.totalRowDrift === 0, 'Live TS WakeDB scrub failed')
  assert(tsWake.scrubStops.length === ws.scrub_stops.length, 'TS vs Rust smoke scrub stop count mismatch')
  for (let i = 0; i < tsWake.scrubStops.length; i++) {
    const a = tsWake.scrubStops[i]!
    const b = ws.scrub_stops[i]!
    assert(
      a.targetTick === b.target_tick && a.actualHash === b.actual_hash,
      `Live TS vs Rust smoke WakeDB hash mismatch at tick ${a.targetTick}: ${a.actualHash} vs ${b.actual_hash}`,
    )
  }

  recordGate(
    'RBDA-3',
    'Tier A',
    'WakeDB Bijective SUM_3 Time-Travel, Live Cusp Verification & Binary XOR WAL Baseline',
    `Rust full T=10,000 (${wf.cusp_records_verified_during_scrub} live cusp checks, 8/8 scrubs 0 drift, commit=${wf.tx_commit_ms.toFixed(2)} ms incl ${wf.cusp_alloc_ms.toFixed(2)} ms cusp alloc, ${wf.wake_bytes_per_tx}B logical / ${wf.wake_packed_48bit_bytes_per_tx}B packed / ${wf.rust_wake_record_struct_bytes}B Rust struct vs ${wf.xor_wal_bytes_per_tx}B unpacked / ${wf.xor_wal_packed_bytes_per_tx}B packed XOR WAL [${wf.wake_logical_vs_xor_wal_ratio.toFixed(4)}x / ${wf.wake_packed_vs_xor_wal_packed_ratio.toFixed(4)}x], ${wf.irreversible_overwrite_collisions} real mutable overwrites) & TS=Rust smoke exact parity`,
    t0,
  )
}

// =================================================================================================
// GATE RBDA-4: BIJECTIVEFSM AUTOMATIC SAGA ROLLBACK, WAKEDB COUPLING & LOCKED INTERLEAVING
// =================================================================================================

function gate4BijectiveFsmSagas(full: RustResultsJson, smoke: RustResultsJson): void {
  const t0 = performance.now()
  const ff = full.part_d_bijective_fsm_sagas
  const fs = smoke.part_d_bijective_fsm_sagas

  assert(ff.n_orders === 500 && ff.n_steps_per_saga === 6, 'Expected 500 orders x 6 steps in Rust full')
  const expectedDisjointRegs = [100, 10, 275, 45, 50, 0, 15, 0]
  assert(
    ff.total_rollbacks_tested === 3000 &&
      ff.exact_rollbacks === 3000 &&
      ff.wakedb_coupled_rollbacks_exact === 3000 &&
      ff.leaked_lock_count === 0 &&
      ff.residual_ancilla_count === 0 &&
      ff.hand_written_undo_handlers === 0 &&
      ff.domain_guard_rejects_underflow &&
      ff.step4_swap_observable &&
      ff.locked_interleaved_conflict_rejected &&
      ff.locked_interleaved_reg6_after_abort === 0 &&
      ff.locked_interleaved_exact_restored &&
      ff.unlocked_interleaved_reg6_corrupted === 724 &&
      ff.disjoint_overlap_conflict_rejected &&
      ff.disjoint_overlap_abort1_parity_ok &&
      ff.disjoint_overlap_commit2_releases_locks &&
      ff.disjoint_overlap_wake_log_entries === 6 &&
      ff.disjoint_overlap_final_regs.length === 8 &&
      ff.disjoint_overlap_final_regs.every((v, i) => v === expectedDisjointRegs[i]) &&
      ff.all_rollbacks_exact,
    'Rust full BijectiveFSM rollback / WakeDB coupling / overlapping disjoint saga gate failed',
  )
  assert(
    ff.overwrite_negative_control_distinct_inputs === 16 &&
      ff.overwrite_negative_control_collisions === 15,
    'Expected 16 distinct overwrite inputs collapsing with 15 collisions',
  )

  const tsFsm = runBijectiveFsmBenchmark(64)
  assert(
    tsFsm.allRollbacksExact &&
      tsFsm.exactRollbacks === 384 &&
      tsFsm.wakedbCoupledRollbacksExact === 384 &&
      tsFsm.exactRollbacks === fs.exact_rollbacks &&
      tsFsm.leakedLockCount === 0 &&
      tsFsm.residualAncillaCount === 0 &&
      tsFsm.handWrittenUndoHandlers === 0 &&
      tsFsm.domainGuardRejectsUnderflow &&
      tsFsm.step4SwapObservable &&
      tsFsm.lockedInterleavedConflictRejected &&
      tsFsm.lockedInterleavedReg6AfterAbort === 0 &&
      tsFsm.lockedInterleavedExactRestored &&
      tsFsm.unlockedInterleavedReg6Corrupted === 724 &&
      tsFsm.disjointOverlapConflictRejected &&
      tsFsm.disjointOverlapAbort1ParityOk &&
      tsFsm.disjointOverlapCommit2ReleasesLocks &&
      tsFsm.disjointOverlapWakeLogEntries === fs.disjoint_overlap_wake_log_entries &&
      tsFsm.disjointOverlapWakeLogEntries === 6 &&
      tsFsm.disjointOverlapFinalRegs.every((v, i) => v === fs.disjoint_overlap_final_regs[i]) &&
      tsFsm.overwriteNegativeControlDistinctInputs === 16 &&
      tsFsm.overwriteNegativeControlCollisions === 15,
    'Live TS BijectiveFSM rollback / WakeDB coupling / overlapping disjoint saga gate failed',
  )

  // Direct live LockedSagaCoordinator overlapping disjoint-register & commitSaga verification
  const ov = new LockedSagaCoordinator([100, 10, 300, 20, 50, 0, 15, 0])
  assert(ov.beginSaga(1, [0, 1]), 'Saga 1 must acquire [0, 1]')
  assert(
    ov.executeStep(1, {
      name: 'reserve_0_1',
      ops: [
        { kind: 'add_mod', reg: 0, delta: SAGA_MOD - 10 },
        { kind: 'add_mod', reg: 1, delta: 10 },
      ],
    }),
    'Saga 1 reserve step must succeed',
  )
  assert(ov.beginSaga(2, [2, 3]), 'Saga 2 must acquire disjoint [2, 3]')
  assert(
    ov.executeStep(2, {
      name: 'pay_2_3',
      ops: [
        { kind: 'add_mod', reg: 2, delta: SAGA_MOD - 25 },
        { kind: 'add_mod', reg: 3, delta: 25 },
      ],
    }),
    'Saga 2 pay step must succeed',
  )
  assert(!ov.beginSaga(3, [1, 2]), 'Saga 3 overlapping [1, 2] must be rejected')
  assert(ov.abortSaga(1), 'Aborting Saga 1 while Saga 2 is active must preserve WakeDB parity')
  assert(
    ov.regs.every((v, i) => v === expectedDisjointRegs[i]) &&
      unpackWakeSlotsToRegs(ov.wakeSlotsSnapshot()).every((v, i) => v === expectedDisjointRegs[i]) &&
      ov.wakeLogReplayMatches() &&
      ov.wakeLogLength === 6 &&
      ov.lockOwner(0) === null &&
      ov.lockOwner(1) === null &&
      ov.lockOwner(2) === 2 &&
      ov.lockOwner(3) === 2,
    'Aborting Saga 1 must restore [0, 1], preserve Saga 2 in regs & wakeSlots, append compensating deltas, and release only [0, 1]',
  )
  assert(ov.beginSaga(3, [0, 1]) && ov.commitSaga(3), 'Saga 3 must acquire and commit released [0, 1]')
  assert(
    ov.lockOwner(0) === null && ov.lockOwner(1) === null && ov.lockOwner(2) === 2 && ov.lockOwner(3) === 2,
    'Committing Saga 3 must release [0, 1] without touching Saga 2 locks [2, 3]',
  )
  assert(ov.commitSaga(2), 'Committing Saga 2 must succeed with WakeDB parity')
  assert(
    ov.allLocksReleased() &&
      ov.regs.every((v, i) => v === expectedDisjointRegs[i]) &&
      unpackWakeSlotsToRegs(ov.wakeSlotsSnapshot()).every((v, i) => v === expectedDisjointRegs[i]) &&
      ov.wakeLogReplayMatches(),
    'Committing Saga 2 must release [2, 3] and keep regs == unpack(wakeSlots) == replay(wakeLog)',
  )
  assert(ov.beginSaga(4, [2, 3]) && ov.commitSaga(4) && ov.allLocksReleased(), 'Saga 4 must cleanly acquire and release [2, 3]')

  recordGate(
    'RBDA-4',
    'Tier A',
    'BijectiveFSM Reversible Sagas, WakeDB Coupling & Locked Interleaving Isolation',
    `Rust full ${ff.exact_rollbacks}/${ff.total_rollbacks_tested} & TS ${tsFsm.exactRollbacks}/${tsFsm.totalRollbacksTested} WakeDB-coupled rollbacks (0 hand undo, domain guard + step-4 swap verified, locked interleaved reg[6]=0 vs unlocked reg[6]=724, overlapping disjoint abort1+commit2 parity & lock release verified with ${ff.disjoint_overlap_wake_log_entries} append-only log entries, 16->1 overwrite control)`,
    t0,
  )
}

// =================================================================================================
// GATE RBDA-5: LEAN 4.35.0 GRADE-A STATIC AUDIT (EXACT 5-HEADLINE PUBLIC THEOREM SET) & BUDGETS
// =================================================================================================

function stripLeanComments(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  while (i < src.length) {
    if (blockDepth > 0) {
      if (src[i] === '/' && src[i + 1] === '-') {
        blockDepth++
        i += 2
      } else if (src[i] === '-' && src[i + 1] === '/') {
        blockDepth--
        i += 2
      } else {
        if (src[i] === '\n') out += '\n'
        i++
      }
      continue
    }
    if (src[i] === '/' && src[i + 1] === '-') {
      blockDepth = 1
      i += 2
      continue
    }
    if (src[i] === '-' && src[i + 1] === '-') {
      while (i < src.length && src[i] !== '\n') i++
      continue
    }
    out += src[i]
    i++
  }
  return out
}

function gate5LeanGradeAAudit(): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
  const raw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const lines = raw.split('\n')
  const first60 = lines.slice(0, 60).join('\n')
  const codeOnly = stripLeanComments(raw)

  assert(lines[0]?.trim() === 'module', 'Lean 4.35.0 module must start with `module` on line 1')
  assert(first60.includes('Scope:'), 'Missing Scope: docstring in top 60 lines')
  assert(first60.includes('Does not prove:'), 'Missing Does not prove: docstring in top 60 lines')
  assert(/set_option\s+autoImplicit\s+false\b/.test(codeOnly), 'Missing set_option autoImplicit false')
  assert(/@\[expose\]\s+public\s+section\b/.test(codeOnly), 'Missing @[expose] public section')
  assert(
    /public\s+import\s+Vibe\.PotterHyperbolicAssociativeMesh\b/.test(codeOnly),
    'Expected active Vibe.PotterHyperbolicAssociativeMesh import',
  )
  assert(
    /public\s+import\s+Vibe\.CuspGrowth\b/.test(codeOnly),
    'Expected active Vibe.CuspGrowth import',
  )
  assert(
    codeOnly.includes('thm_pham_simultaneous_multiview_binomial_count') &&
      codeOnly.includes('Vibe.thm_unconditional_cusp_shell_exp'),
    'Expected active bridges to PotterHyperbolicAssociativeMesh and CuspGrowth theorems',
  )

  for (const [label, re] of [
    ['sorry', new RegExp('\\b' + 'sor' + 'ry\\b')],
    ['admit', new RegExp('\\b' + 'ad' + 'mit\\b')],
    ['sorryAx', new RegExp('\\b' + 'sor' + 'ryAx\\b')],
    ['axiom', new RegExp('\\b' + 'axi' + 'om\\b')],
    ['opaque', new RegExp('\\b' + 'opa' + 'que\\b')],
    ['native_decide', new RegExp('\\b' + 'native_' + 'decide\\b')],
    ['unsafe', new RegExp('\\b' + 'un' + 'safe\\b')],
    ['implemented_by', new RegExp('\\b' + 'implemented_' + 'by\\b')],
    ['open Classical', new RegExp('\\bopen\\s+' + 'Classical\\b')],
    ['Mathlib.Tactic.Omega', /Mathlib\.Tactic\.Omega\b/],
    ['lemma', /(?:^|\n)[ \t]*(?:(?:private|public|protected)[ \t]+)?lemma\b/],
    ['bare import Mathlib', /(?:^|\n)[ \t]*(?:public[ \t]+)?import[ \t]+Mathlib[ \t]*(?=\n|$)/],
  ] as const) {
    assert(!re.test(codeOnly), `Forbidden Lean token '${label}' found in ${LEAN_MODULE_PATH}`)
  }

  const privPat = new RegExp('/' + 'Users/|/' + 'home/|note/' + 'project|TODO|\u2014|\u2013', 'i')
  assert(!privPat.test(raw), 'Private path, dash, or TODO leaked into Lean module')

  // Extract ALL non-private theorem declarations and assert exact set equality with the 5 headlines
  const expectedHeadlines = [
    'thm_rbda_asclog_multiview_completeness_and_index_ratio',
    'thm_rbda_datalog_monotone_fixpoint_termination',
    'thm_rbda_wakedb_sum3_tx_bijection_and_arbitrary_scrub',
    'thm_rbda_bijective_fsm_automatic_saga_rollback',
    'thm_rbda_congruence_closure_preserves_relational_denotation',
  ]
  const nonPrivateTheorems: string[] = []
  const thmRe =
    /^[ \t]*(?:@\[[^\]]*\][ \t]+)*(?:(private|public|protected)[ \t]+)?theorem[ \t]+([A-Za-z_][A-Za-z0-9_']*)/gm
  let thmMatch: RegExpExecArray | null
  while ((thmMatch = thmRe.exec(codeOnly)) !== null) {
    if (thmMatch[1] !== 'private') {
      nonPrivateTheorems.push(thmMatch[2]!)
    }
  }
  const gotSorted = [...nonPrivateTheorems].sort()
  const wantSorted = [...expectedHeadlines].sort()
  assert(
    gotSorted.length === wantSorted.length &&
      gotSorted.every((name, idx) => name === wantSorted[idx]),
    `Non-private Lean theorem set mismatch: got [${gotSorted.join(', ')}], expected [${wantSorted.join(', ')}]`,
  )

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(wallMs < MAX_WALL_MS, `Wall time ${wallMs.toFixed(1)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS ${(rssBytes / 1048576).toFixed(1)} MB exceeded 256 MB`)

  recordGate(
    'RBDA-5',
    'Tier A',
    'Lean 4.35.0 Grade-A Static Audit (Exact 5-Headline Public Theorem Set) & Budgets',
    `Exact 5/5 non-private theorem set equality verified (0 sorry/axiom/native_decide/open-Classical/unsafe/lemma/leaks), active Potter & CuspGrowth bridges verified, wall=${wallMs.toFixed(1)} ms (<${MAX_WALL_MS} ms), RSS=${(rssBytes / 1048576).toFixed(1)} MB (<256 MB)`,
    t0,
  )
}

// =================================================================================================
// GATE RBDA-6: 10/10 LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS VIA runMutantSuite
// =================================================================================================

async function gate6LiveMutants(): Promise<void> {
  const t0 = performance.now()

  const mutants: readonly MutantCase[] = [
    {
      id: 'RBDA-M1',
      name: 'asclog-4col-skip-view-mask',
      description: 'Skip view mask 0b0101 in live 4-col auditAllSimultaneousViews -> 14/14 view gate rejects',
      run: () => {
        const tbl = new AscLogTable(SCHEMA_4COL)
        for (const tup of generateAscLogTuples(SCHEMA_4COL, 200, 0x1111n)) {
          tbl.insertRawTupleUnchecked(tup)
        }
        const bad = tbl.auditAllSimultaneousViews(17, { corruptSkipMask: 0b0101 })
        assertMutantRejected(
          () => bad.exactQueryParity && bad.viewsExactMatch === 14,
          'RBDA-M1 skipped 4-col view mask survived 14/14 gate',
        )
      },
    },
    {
      id: 'RBDA-M2',
      name: 'asclog-6col-drop-key-col',
      description: 'Drop highest active key column in live 6-col .cmp. sweep -> 62/62 parity gate rejects',
      run: () => {
        const tbl = new AscLogTable(SCHEMA_6COL)
        for (const tup of generateAscLogTuples(SCHEMA_6COL, 250, 0x2222n)) {
          tbl.insertRawTupleUnchecked(tup)
        }
        const bad = tbl.auditAllSimultaneousViews(19, { corruptDropLastKeyCol: true })
        assertMutantRejected(
          () => bad.exactQueryParity && bad.viewsExactMatch === 62,
          'RBDA-M2 dropped key column survived 62/62 parity gate',
        )
      },
    },
    {
      id: 'RBDA-M3',
      name: 'datalog-early-stop-before-fixpoint',
      description: 'Stop live semi-naive Datalog after 1 round -> fixpoint & naive parity gate rejects',
      run: () => {
        const edges = generateDatalogGraph(36, 90, 0x3333n)
        const bad = runAscLogDatalogBenchmark(36, edges, { corruptEarlyStopRounds: 1 })
        assertMutantRejected(
          () => bad.exactDatalogParity && bad.fixpointIdempotent,
          'RBDA-M3 premature Datalog stop survived fixpoint parity gate',
        )
      },
    },
    {
      id: 'RBDA-M4',
      name: 'egraph-skip-congruence-merge',
      description: 'Disable congruence closure inside live AscEGraph.rebuild -> congruence/target gate rejects',
      run: () => {
        const bad = runAscEGraphBenchmark({ corruptSkipCongruence: true })
        assertMutantRejected(
          () =>
            bad.congruenceViolations === 0 &&
            bad.targetEquivalencesProven === bad.targetEquivalencesTotal,
          'RBDA-M4 skipped congruence merge survived e-graph gate',
        )
      },
    },
    {
      id: 'RBDA-M5',
      name: 'egraph-unsound-const-merge',
      description: 'Inject unsound merge union(0, 1) into live AscEGraph -> denotation soundness gate rejects',
      run: () => {
        const bad = runAscEGraphBenchmark({ corruptUnsoundMerge: true })
        assertMutantRejected(
          () => bad.denotationSoundnessViolations === 0,
          'RBDA-M5 unsound union(0, 1) survived denotation soundness gate',
        )
      },
    },
    {
      id: 'RBDA-M6',
      name: 'wakedb-corrupt-sum3-delta',
      description: 'Perturb 1 trit of recorded SUM_3 WakeRecord delta on tick 10 -> arbitrary scrub gate rejects',
      run: () => {
        const bad = runWakeDBBenchmark(32, 80, [40, 0, 80], { corruptDeltaAtTick: 10 })
        assertMutantRejected(
          () => bad.allScrubsExact && bad.totalBitDrift === 0,
          'RBDA-M6 corrupted SUM_3 delta survived 0-drift scrub gate',
        )
      },
    },
    {
      id: 'RBDA-M7',
      name: 'wakedb-skip-rewind-step',
      description: 'Omit SUM_3 subtraction inside live WakeDB.rewindTo -> rewind restoration gate rejects',
      run: () => {
        const bad = runWakeDBBenchmark(32, 60, [20, 0, 60], { corruptSkipRewindStep: true })
        assertMutantRejected(
          () => bad.allScrubsExact && bad.totalRowDrift === 0,
          'RBDA-M7 skipped rewind subtraction survived restoration gate',
        )
      },
    },
    {
      id: 'RBDA-M8',
      name: 'wakedb-cusp-off-hyperboloid',
      description: 'Perturb outward {3,4,3,4} cusp center off H^4 sheet (x_4 -> x_4 + 1) -> 2B=-2 gate rejects',
      run: () => {
        const alloc = allocateOutwardCuspCoords(20)
        const c = alloc.coords[10]!.center
        const badCenter = [c[0], c[1], c[2], c[3], c[4] + 1n] as const
        assertMutantRejected(
          () => twiceMinkowskiBig(badCenter, badCenter) === -2n,
          'RBDA-M8 off-hyperboloid cusp coordinate survived 2 B = -2 gate',
        )
      },
    },
    {
      id: 'RBDA-M9',
      name: 'fsm-omit-last-inverse-op',
      description: 'Omit final micro-op inverse inside live BijectiveFSM rollback -> exact rollback gate rejects',
      run: () => {
        const bad = runBijectiveFsmBenchmark(8, { corruptOmitLastInverseOp: true })
        assertMutantRejected(
          () => bad.allRollbacksExact && bad.leakedLockCount === 0,
          'RBDA-M9 omitted inverse micro-op survived rollback gate',
        )
      },
    },
    {
      id: 'RBDA-M10',
      name: 'fsm-overwrite-instead-of-invert',
      description: 'Replace algebraic inverse with destructive escrow overwrite -> rollback & ancilla gate rejects',
      run: () => {
        const bad = runBijectiveFsmBenchmark(8, { corruptOverwriteInsteadOfInvert: true })
        assertMutantRejected(
          () => bad.allRollbacksExact && bad.residualAncillaCount === 0,
          'RBDA-M10 destructive overwrite survived rollback & ancilla gate',
        )
      },
    },
  ]

  const summary = await runMutantSuite(mutants)
  for (const r of summary.results) {
    console.log(`  [${r.killed ? 'KILLED' : 'SURVIVED'}] ${r.id} (${r.name}, ${r.ms} ms): ${r.reason}`)
  }
  assert(
    summary.killed === mutants.length && summary.killed === 10 && summary.survived === 0,
    `Mutant suite failed: killed=${summary.killed}/${summary.total}, survived=${summary.survived}`,
  )

  recordGate(
    'RBDA-6',
    'Tier A',
    'In-Memory Perturbed-Computation Negative-Control Mutants via runMutantSuite (10/10 Killed, 0 Survivors)',
    `All ${summary.killed}/${summary.total} mutants (${mutants.map((m) => m.id).join(', ')}) killed cleanly via runMutantSuite with 0 survivors`,
    t0,
  )
}

async function main(): Promise<void> {
  assert(existsSync(RESULTS_FULL_PATH), `Missing Rust full JSON: ${RESULTS_FULL_PATH}`)
  assert(existsSync(RESULTS_SMOKE_PATH), `Missing Rust smoke JSON: ${RESULTS_SMOKE_PATH}`)
  const full = JSON.parse(readFileSync(RESULTS_FULL_PATH, 'utf8')) as RustResultsJson
  const smoke = JSON.parse(readFileSync(RESULTS_SMOKE_PATH, 'utf8')) as RustResultsJson
  assert(full.mode === 'full', `Expected mode=full in ${RESULTS_FULL_PATH}, got ${full.mode}`)
  assert(smoke.mode === 'smoke', `Expected mode=smoke in ${RESULTS_SMOKE_PATH}, got ${smoke.mode}`)

  gate1AscLogMultiView(full, smoke)
  gate2DatalogAndEGraph(full, smoke)
  gate3WakeDBTimeTravel(full, smoke)
  gate4BijectiveFsmSagas(full, smoke)
  gate5LeanGradeAAudit()
  await gate6LiveMutants()

  const totalMs = performance.now() - START_MS
  const rssMb = process.memoryUsage().rss / (1024 * 1024)
  console.log(
    `\nALL ${GATES.length}/${GATES.length} GATES PASSED (10/10 mutants killed, 0 survivors) in ${totalMs.toFixed(1)} ms (RSS ${rssMb.toFixed(1)} MB).`,
  )
}

main().catch((err: unknown) => {
  console.error(err)
  process.exit(1)
})

export {}
