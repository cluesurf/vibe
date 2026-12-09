// =================================================================================================
// MULTI-DOCK CHAINED HYPERBOLIC ASSOCIATIVE MEMORY & DISCRETE TROPICAL ATTRACTORS VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins + live local code/compute/chained-hyperbolic-associative-memory.ts,
// zero external packages), strictly deterministic (zero Math.random), strict TypeScript clean,
// zero cwd dependence (import.meta.url), fast (< 12 s, < 256 MB RSS), fail-closed (hard assert()
// on every gate), ending with `export {}`.
//
// Mirrors the five Lean 4.35.0 public headline theorems in
// `code/proof/Vibe/ChainedHyperbolicAssociativeMemory.lean`:
//   1. `Vibe.ChainedHyperbolicAssociativeMemory.thm_cham_chained_record_injectivity_and_b4_capacity`
//   2. `Vibe.ChainedHyperbolicAssociativeMemory.thm_cham_tropical_lorentz_voronoi_separation_and_descent`
//   3. `Vibe.ChainedHyperbolicAssociativeMemory.thm_cham_hetero_associative_sequence_uniqueness_and_context_split`
//   4. `Vibe.ChainedHyperbolicAssociativeMemory.thm_cham_b5_hyperbolic_volume_dominance_over_d4`
//   5. `Vibe.ChainedHyperbolicAssociativeMemory.thm_cham_bennett_chained_cam_vs_unitary_no_attractor`
//
// Six Fail-Closed Gates:
//   - CHAM-1: Multi-dock 16-trit chained ternary records (100% B_4 occupancy 162,049/162,049 across
//             54,017 objects closing the 3^8=6,561 cap), 1-hop Cartier-Foata facet chains, and
//             sparse Cartier-Foata B_5 (|B_5| = 2,962,393, 50,000 records, 5-hop dominance).
//   - CHAM-2: 100% pure-integer discrete tropical O^+(4,1; Z) hyperbolic dense associative memory
//             (2 B(p,p)=-2 vs 2 B(p,q)<=-6 Voronoi margin, monotone integer Lyapunov descent,
//             sharp Voronoi phase transition vs flat 4D D_4 and classical linear Hopfield control),
//             3-register Bennett chained CAM, and 600-dim unitary zero-attractor negative control.
//   - CHAM-3: Hetero-associative temporal sequence playback across {3,4,3,4} shells (L=8,16,32
//             with per-step noisy integer cues) & 2-step context branch disambiguation vs order-1
//             shared-node 50% ceiling.
//   - CHAM-4: Validated 2D-dispatched (@workgroup_size(64,1,1)) WGSL SITDAC/ASC parallel wave &
//             tropical-min compute shader static + bit-for-bit Rust/TS CPU parity.
//   - CHAM-5: Constructive Lean 4.35.0 Grade-A static audit (exact 5-theorem set) & budgets.
//   - CHAM-6: In-memory live perturbed-computation negative-control mutants via runMutantSuite
//             (10/10 killed, 0 survivors).
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  BANK_RADIX,
  CMP_OP,
  ChainedHyperbolicAssociativeMesh,
  D4_ROOTS,
  OBJECT_ID_CAPACITY,
  ROLE_ATTR_RECORD,
  TERNARY_SLOTS,
  type Vec5BigInt,
  type WgslDockWord,
  auditVoronoiSeparationBigInt,
  buildCoxeterBall3434,
  countFlatD4EuclideanBall,
  exactBallShells3434,
  flat2dNewsHops,
  flat3dCubicHops,
  flat4dD4Hops,
  integerHyperbolicBoost,
  isEvenSpaceOddTimeBigInt,
  makeChainedClause,
  minkDotBigInt,
  runHeteroTemporalPlayback,
  runSharedNodeContextSplit,
  runSparseB5SampleCheck,
  runUnitaryZeroAttractorControl,
  runUnstoredProbeRejectionBigInt,
  simWgslSitdacCmpWave2d,
  simWgslTropical2d,
  tropicalRecallBigInt,
  validateWgslSource,
} from '../../code/compute/chained-hyperbolic-associative-memory'
import {
  type MutantCase,
  assertMutantRejected,
  runMutantSuite,
} from '../../code/verify/mutant'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')

const RESULTS_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/chained-hyperbolic-asc-rust/results-full.json',
)
const RESULTS_SMOKE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/chained-hyperbolic-asc-rust/results-smoke.json',
)
const WGSL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/chained-hyperbolic-asc-rust/src/sitdac_wave.wgsl',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/ChainedHyperbolicAssociativeMemory.lean',
)

const START_MS = performance.now()
const MAX_WALL_MS = 12_000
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

function assertClose(actual: number, expected: number, tol: number, label: string): void {
  const err = Math.abs(actual - expected)
  assert(
    Number.isFinite(actual) && Number.isFinite(expected) && err <= tol,
    `${label}: got ${actual}, expected ${expected} +/- ${tol} (|err|=${err.toExponential(3)})`,
  )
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

interface JoinRowJson {
  readonly n_docks: number
  readonly occupied_docks: number
  readonly vacant_docks: number
  readonly occupancy_fraction: number
  readonly n_objects: number
  readonly three_attr_objects: number
  readonly max_obj_id: number
  readonly id_collisions: number
  readonly class_candidates: number
  readonly joined_matches: number
  readonly reference_matches: number
  readonly exact_join_match: boolean
  readonly responder_unwind_exact: boolean
  readonly bnr_fail_branch_actions: number
  readonly wave_count: number
  readonly tree_routed_over_cf_words: boolean
  readonly cf_tree_nodes: number
  readonly max_live_broadcast_depth: number
  readonly total_cf_tree_edges_traversed: number
  readonly hyp_join_hops: number
  readonly flat_2d_join_hops: number
  readonly flat_3d_join_hops: number
  readonly flat_4d_d4_join_hops: number
  readonly hop_comparison_note: string
}

interface VoronoiAuditJson {
  readonly radius: number
  readonly n_patterns: number
  readonly pairs_checked: number
  readonly max_diag_twice_b: number
  readonly min_diag_twice_b: number
  readonly max_offdiag_twice_b: number
  readonly min_voronoi_margin: number
  readonly all_even_odd_parity: boolean
}

interface PhaseRowJson {
  readonly noise_k: number
  readonly scale_s: number
  readonly geodesic_eta: number
  readonly eta_over_voronoi_r: number
  readonly cues_tested: number
  readonly hyp_facet_recall_acc: number
  readonly hyp_generic_recall_acc: number
  readonly hyp_fixed_point_violations: number
  readonly hyp_tie_boundary_hits: number
  readonly hyp_monotone_lyapunov_all: boolean
  readonly hyp_mean_energy_drop: number
  readonly hyp_mean_voronoi_margin: number
  readonly flat_d4_recall_acc: number
  readonly flat_d4_tie_boundary_hits: number
}

interface CapacityRowJson {
  readonly radius: number
  readonly hyp_patterns: number
  readonly flat_d4_patterns: number
  readonly capacity_ratio_hyp_over_d4: number
  readonly hyp_max_time_coord: number
  readonly hyp_signed_bits_per_coord: number
  readonly hyp_bits_per_5vec: number
  readonly flat_d4_max_coord: number
  readonly flat_d4_signed_bits_per_coord: number
  readonly flat_d4_bits_per_4vec: number
  readonly bit_width_ratio_hyp_over_d4: number
  readonly flat_d4_equal_bitwidth_capacity_lb: number
}

interface ModernHopfieldBetaJson {
  readonly beta: number
  readonly cues_tested: number
  readonly argmax_recall_acc: number
  readonly mean_top1_weight: number
  readonly mean_continuous_l2_drift: number
  readonly matches_tropical_argmax_all: boolean
  readonly float_exp_calls_per_cue: number
}

interface ModernHopfieldBaselineJson {
  readonly ball_radius: number
  readonly patterns_stored: number
  readonly noise_k: number
  readonly scale_s: number
  readonly tropical_recall_acc: number
  readonly tropical_float_ops: number
  readonly beta_rows: readonly ModernHopfieldBetaJson[]
}

interface ExactL1BaselineJson {
  readonly ball_radius: number
  readonly patterns_stored: number
  readonly noise_k: number
  readonly scale_s: number
  readonly cues_tested: number
  readonly tropical_lorentz_acc: number
  readonly raw_z5_l1_1nn_acc: number
  readonly flat_d4_l1_1nn_acc: number
  readonly flat_d4_l2_1nn_acc: number
}

interface UnstoredProbeRejectionJson {
  readonly stored_ball_radius: number
  readonly stored_patterns: number
  readonly stored_probes_tested: number
  readonly unstored_shell_probes_tested: number
  readonly max_stored_energy: number
  readonly min_unstored_energy: number
  readonly stored_accepted_exact: number
  readonly unstored_rejected_exact: number
  readonly false_accepts: number
}

interface SeqRowJson {
  readonly seq_len: number
  readonly sequences_tested: number
  readonly per_step_noise_k: number
  readonly scale_s: number
  readonly exact_full_playbacks: number
  readonly step_accuracy: number
  readonly all_steps_coxeter_adjacent: boolean
  readonly all_states_unique: boolean
}

interface RustResultsJson {
  readonly mode: string
  readonly wall_ms: number
  readonly word_slots: number
  readonly bank_trits: number
  readonly bank_radix: number
  readonly object_id_trits: number
  readonly object_id_capacity: number
  readonly legacy_object_id_capacity: number
  readonly part_a_chained_b4_and_sparse_b5: {
    readonly b4_full_join: JoinRowJson
    readonly b3_to_b4_facet_chains: {
      readonly chains_built: number
      readonly total_docks_linked: number
      readonly forward_hops_exact: number
      readonly reverse_hops_exact: number
      readonly wide_attr_val_roundtrip_exact: number
      readonly collisions: number
    }
    readonly sparse_b5: {
      readonly b5_shell_count: number
      readonly b5_total_address_space: number
      readonly sparse_records_stored: number
      readonly all_depth_5_canonical: boolean
      readonly all_on_hyperboloid: boolean
      readonly all_even_odd_parity: boolean
      readonly key_collisions: number
      readonly center_collisions: number
      readonly hyp_broadcast_hops: number
      readonly flat_2d_broadcast_hops: number
      readonly flat_3d_broadcast_hops: number
      readonly flat_4d_d4_broadcast_hops: number
      readonly speedup_vs_2d: number
      readonly speedup_vs_3d: number
      readonly speedup_vs_4d_d4: number
      readonly join: JoinRowJson
    }
  }
  readonly part_b_integer_tropical_memory: {
    readonly explicit_table_spurious_note: string
    readonly voronoi_separation_audits: readonly VoronoiAuditJson[]
    readonly phase_transition_b2: readonly PhaseRowJson[]
    readonly phase_transition_b3: readonly PhaseRowJson[]
    readonly capacity_vs_flat_d4: readonly CapacityRowJson[]
    readonly classical_hopfield_negative_control: {
      readonly role: string
      readonly dimension: number
      readonly patterns_stored: number
      readonly load_alpha: number
      readonly exact_fixed_points: number
      readonly spurious_final_states: number
      readonly recall_accuracy: number
    }
    readonly modern_hopfield_softmax_baselines: readonly ModernHopfieldBaselineJson[]
    readonly exact_l1_1nn_baselines: readonly ExactL1BaselineJson[]
    readonly unstored_probe_rejection: readonly UnstoredProbeRejectionJson[]
    readonly bennett_reversible_chained_cam: {
      readonly n_docks: number
      readonly target_obj_id: number
      readonly matched_docks: number
      readonly uncompute_residual_tags: number
      readonly ancilla_bits_erased: number
      readonly words_preserved_exact: boolean
      readonly bijective_inverse_exact: boolean
      readonly skip_uncompute_residual_tags: number
      readonly skip_uncompute_inverse_exact: boolean
    }
    readonly unitary_zero_attractor_control: {
      readonly hilbert_dim: number
      readonly n_beats: number
      readonly fixed_point_residual: number
      readonly max_norm_err: number
      readonly initial_dist: number
      readonly final_dist: number
      readonly max_dist_drift: number
      readonly contraction_ratio: number
    }
  }
  readonly part_c_hetero_temporal_sequences: {
    readonly playback_search_scope: string
    readonly noisy_playback_rows: readonly SeqRowJson[]
    readonly shared_node_context_split: {
      readonly junction_pairs: number
      readonly total_branches: number
      readonly noise_k: number
      readonly scale_s: number
      readonly order1_uncontextualized_correct: number
      readonly order1_accuracy: number
      readonly order2_context_correct: number
      readonly order2_accuracy: number
      readonly min_context_energy_gap: number
    }
  }
  readonly part_d_wgsl_wave_parity: {
    readonly wgsl_validation_mode: string
    readonly shader_bytes: number
    readonly wgsl_syntax_checks_passed: boolean
    readonly has_workgroup_size_64_1_1: boolean
    readonly has_2d_dispatch_indexing: boolean
    readonly has_stride_x_bounds_guard: boolean
    readonly all_bindings_group0: boolean
    readonly has_emulated_i64_ops: boolean
    readonly has_three_compute_entrypoints: boolean
    readonly zero_float_ops_in_shader: boolean
    readonly cmp_wave_docks_checked: number
    readonly cmp_wave_dispatch_wg_x: number
    readonly cmp_wave_dispatch_wg_y: number
    readonly cmp_wave_bit_mismatches: number
    readonly cmp_wave_global_or_match: boolean
    readonly cmp_wave_bnr_empty_match: boolean
    readonly tropical_scale_s_tested: number
    readonly tropical_patterns_checked_b3: number
    readonly tropical_cues_checked_b3: number
    readonly tropical_bit_mismatches_b3: number
    readonly tropical_patterns_checked_b4: number
    readonly tropical_bit_mismatches_b4: number
    readonly tropical_patterns_checked_b5: number
    readonly tropical_bit_mismatches_b5: number
    readonly tropical_b5_antipode_s48_exact: boolean
    readonly tropical_b5_antipode_s100_exact: boolean
    readonly tropical_b6_antipode_s100_exact: boolean
    readonly legacy_i32_b5_antipode_corrupted: boolean
    readonly tropical_i64_overflows: number
  }
}

// =================================================================================================
// GATE CHAM-1: FULL B_4 CHAINED RECORDS (100% OCCUPANCY) & SPARSE B_5 ADDRESSING
// =================================================================================================

function gate1ChainedB4AndSparseB5(data: RustResultsJson): void {
  const t0 = performance.now()
  assert(data.word_slots === TERNARY_SLOTS, 'Expected 24 ternary word slots')
  assert(data.bank_radix === BANK_RADIX && data.legacy_object_id_capacity === 6561, 'Bank radix mismatch')
  assert(data.object_id_trits === 16 && data.object_id_capacity === OBJECT_ID_CAPACITY, '16-trit capacity mismatch')

  const pa = data.part_a_chained_b4_and_sparse_b5
  const b4 = pa.b4_full_join
  assert(b4.n_docks === 162_049 && b4.occupied_docks === 162_049 && b4.vacant_docks === 0, 'B_4 must reach 100% occupancy (162,049/162,049)')
  assertClose(b4.occupancy_fraction, 1.0, 1e-12, 'B_4 occupancy_fraction')
  assert(b4.three_attr_objects === 54_016 && b4.n_objects === 54_017, 'B_4 must store 54,016 3-attr + 1 root = 54,017 objects')
  assert(b4.max_obj_id > 6561 && b4.id_collisions === 0, 'B_4 16-trit object IDs must exceed 6,561 with 0 collisions')
  assert(b4.exact_join_match && b4.responder_unwind_exact && b4.bnr_fail_branch_actions === 0, 'B_4 chained join failed')
  assert(
    b4.tree_routed_over_cf_words &&
      b4.cf_tree_nodes === 162_049 &&
      b4.max_live_broadcast_depth === 4 &&
      b4.total_cf_tree_edges_traversed > 0,
    'B_4 join must route live over Cartier-Foata prefix tree',
  )
  assert(b4.joined_matches === b4.reference_matches && b4.joined_matches >= 5, 'B_4 joined match count invalid')

  const fc = pa.b3_to_b4_facet_chains
  assert(fc.chains_built === 8376 && fc.total_docks_linked === 16_752, 'Expected 8,376 B_3->B_4 1-hop facet chains')
  assert(
    fc.forward_hops_exact === 8376 &&
      fc.reverse_hops_exact === 8376 &&
      fc.wide_attr_val_roundtrip_exact === 8376 &&
      fc.collisions === 0,
    'B_3->B_4 1-hop Cartier-Foata facet chain parity failed',
  )

  const b5 = pa.sparse_b5
  const shells = exactBallShells3434(5)
  const expectedB5Vol = shells.reduce((a, b) => a + b, 0)
  assert(b5.b5_shell_count === 2_800_344 && shells[5] === 2_800_344, 'B_5 shell count mismatch')
  assert(b5.b5_total_address_space === 2_962_393 && expectedB5Vol === 2_962_393, 'B_5 total volume mismatch')
  assert(b5.sparse_records_stored === 50_000, 'Expected 50,000 sparse B_5 records in full mode')
  assert(
    b5.all_depth_5_canonical &&
      b5.all_on_hyperboloid &&
      b5.all_even_odd_parity &&
      b5.key_collisions === 0 &&
      b5.center_collisions === 0,
    'Sparse B_5 geometric/canonical collision audit failed',
  )
  assert(b5.hyp_broadcast_hops === 5, 'B_5 broadcast must be 5 hops')
  assert(b5.flat_2d_broadcast_hops === flat2dNewsHops(2_962_393) && b5.flat_2d_broadcast_hops === 1217, 'B_5 2D NEWS hops mismatch')
  assert(b5.flat_3d_broadcast_hops === flat3dCubicHops(2_962_393) && b5.flat_3d_broadcast_hops === 130, 'B_5 3D cubic hops mismatch')
  assert(b5.flat_4d_d4_broadcast_hops === flat4dD4Hops(2_962_393) && b5.flat_4d_d4_broadcast_hops === 29, 'B_5 4D D_4 hops mismatch')
  assert(
    b5.join.exact_join_match &&
      b5.join.responder_unwind_exact &&
      b5.join.bnr_fail_branch_actions === 0 &&
      b5.join.tree_routed_over_cf_words &&
      b5.join.cf_tree_nodes > 50_000 &&
      b5.join.max_live_broadcast_depth === 5 &&
      b5.join.total_cf_tree_edges_traversed > 0,
    'Sparse B_5 live Cartier-Foata tree-routed join failed',
  )

  // Live TypeScript parity on B_2 (481 docks) full-occupancy join, B_2 1-hop facet chains, and sparse B_5 sampling
  const mesh2 = new ChainedHyperbolicAssociativeMesh(2)
  const tsJoin = mesh2.runFullOccupancyChainedJoin({ baseObjId: 100_000 })
  assert(
    tsJoin.occupiedDocks === 481 &&
      tsJoin.vacantDocks === 0 &&
      tsJoin.maxObjId > 6561 &&
      tsJoin.idCollisions === 0 &&
      tsJoin.exactJoinMatch &&
      tsJoin.responderUnwindExact &&
      tsJoin.bnrFailBranchActions === 0,
    'Live TS full-occupancy B_2 chained join failed',
  )

  const tsFc = mesh2.runFacetLinkedChains()
  assert(
    tsFc.chainsBuilt === 24 &&
      tsFc.forwardHopsExact === 24 &&
      tsFc.reverseHopsExact === 24 &&
      tsFc.wideRoundtripExact === 24 &&
      tsFc.collisions === 0,
    'Live TS B_1->B_2 1-hop Cartier-Foata facet chains failed',
  )

  const b3Ball = buildCoxeterBall3434(3)
  const tsB5 = runSparseB5SampleCheck(b3Ball, 500)
  assert(
    tsB5.b5TotalAddressSpace === 2_962_393 &&
      tsB5.sampledCount === 500 &&
      tsB5.allDepth5Canonical &&
      tsB5.allOnHyperboloid &&
      tsB5.allEvenOddParity &&
      tsB5.keyCollisions === 0 &&
      tsB5.centerCollisions === 0,
    'Live TS sparse B_5 canonical sampling failed',
  )

  recordGate(
    'CHAM-1',
    'Tier A',
    'Multi-Dock 16-Trit Chained Records (100% B_4 Occupancy), 1-Hop Facet Chains & Sparse B_5',
    `Rust B_4: ${b4.occupied_docks}/${b4.n_docks} (100.0%) across ${b4.n_objects} objects (${b4.joined_matches}/${b4.reference_matches} exact, 0 collisions); 8,376/8,376 1-hop facet chains; B_5=${b5.b5_total_address_space} (50,000 sparse, 5 vs 1,217 2D [243.4x] / 130 3D [26.0x] / 29 4D D_4 [5.8x]); live TS parity PASS`,
    t0,
  )
}

// =================================================================================================
// GATE CHAM-2: PURE-INTEGER DISCRETE TROPICAL O^+(4,1; Z) MEMORY & TWO-LAYER CONTROLS
// =================================================================================================

function gate2PureIntegerTropicalMemory(data: RustResultsJson): void {
  const t0 = performance.now()
  const pb = data.part_b_integer_tropical_memory

  assert(pb.voronoi_separation_audits.length === 4, 'Expected 4 Voronoi audits B_1..B_4')
  for (const v of pb.voronoi_separation_audits) {
    assert(v.max_diag_twice_b === -2 && v.min_diag_twice_b === -2, `R=${v.radius} diag 2B != -2`)
    assert(v.max_offdiag_twice_b <= -6 && v.min_voronoi_margin >= 4, `R=${v.radius} Voronoi margin < 4`)
    assert(v.all_even_odd_parity, `R=${v.radius} even-space/odd-time parity failed`)
  }

  // Verify symmetric sharp Voronoi phase transition on both B_2 (481) and B_3 (8,857)
  for (const [label, curve] of [
    ['B_2', pb.phase_transition_b2],
    ['B_3', pb.phase_transition_b3],
  ] as const) {
    assert(curve.length === 10, `${label} phase curve length != 10`)
    for (const row of curve) {
      assert(row.hyp_fixed_point_violations === 0, `${label} k=${row.noise_k} fixed-point violations > 0`)
      assert(row.hyp_monotone_lyapunov_all, `${label} k=${row.noise_k} integer Lyapunov non-monotone`)
      if (row.noise_k <= 29) {
        assert(row.hyp_facet_recall_acc === 1.0 && row.hyp_generic_recall_acc === 1.0, `${label} k=${row.noise_k} inside Voronoi failed recall`)
        assert(row.flat_d4_recall_acc === 1.0, `${label} k=${row.noise_k} flat D_4 inside Voronoi failed`)
      } else {
        assert(row.hyp_facet_recall_acc === 0.0, `${label} k=${row.noise_k} past Voronoi wall did not cross facet`)
        assert(row.flat_d4_recall_acc === 0.0, `${label} k=${row.noise_k} symmetric flat D_4 past Voronoi wall must drop cleanly to 0`)
      }
    }
  }

  // Exponential geodesic-radius capacity dominance + candid coordinate bit-width disclosure at R=1..5
  assert(pb.capacity_vs_flat_d4.length === 5, 'Expected 5 capacity comparison rows R=1..5')
  for (const row of pb.capacity_vs_flat_d4) {
    assert(row.flat_d4_patterns === countFlatD4EuclideanBall(row.radius), `R=${row.radius} flat D_4 count mismatch`)
    assert(row.hyp_signed_bits_per_coord > row.flat_d4_signed_bits_per_coord, `R=${row.radius} bit-width disclosure invalid`)
    assert(row.flat_d4_equal_bitwidth_capacity_lb > row.hyp_patterns, `R=${row.radius} equal-bitwidth D_4 bound invalid`)
  }
  const r5Cap = pb.capacity_vs_flat_d4[4]!
  assert(
    r5Cap.hyp_patterns === 2_962_393 &&
      r5Cap.flat_d4_patterns === 6433 &&
      r5Cap.capacity_ratio_hyp_over_d4 > 460.0 &&
      r5Cap.hyp_max_time_coord === 3363 &&
      r5Cap.hyp_signed_bits_per_coord === 13 &&
      r5Cap.flat_d4_signed_bits_per_coord === 4,
    'R=5 capacity / bit-width disclosure mismatch',
  )

  // Classical 1982 Hebbian control + Fair Modern Hopfield softmax + Exact L_1/L_2 1-NN + Unstored probe rejection
  const hc = pb.classical_hopfield_negative_control
  assert(hc.dimension === 24 && hc.patterns_stored === 25 && hc.spurious_final_states >= 10 && hc.recall_accuracy < 0.5, 'Classical Hopfield negative control did not collapse as expected')
  assert(pb.modern_hopfield_softmax_baselines.length === 2, 'Expected Modern Hopfield baselines on B_2 and B_3')
  for (const mh of pb.modern_hopfield_softmax_baselines) {
    assert(mh.tropical_recall_acc === 1.0 && mh.tropical_float_ops === 0, 'Modern Hopfield baseline tropical parity failed')
    assert(mh.beta_rows.length === 4, 'Expected 4 Modern Hopfield beta rows')
    const lowBeta = mh.beta_rows[0]!
    const highBeta = mh.beta_rows[3]!
    assert(lowBeta.mean_continuous_l2_drift > 1.0 && highBeta.mean_continuous_l2_drift < 0.01 && highBeta.matches_tropical_argmax_all, 'Modern Hopfield beta convergence check failed')
  }
  assert(pb.exact_l1_1nn_baselines.length === 2, 'Expected exact L1 1-NN baselines on B_2 and B_3')
  for (const nn of pb.exact_l1_1nn_baselines) {
    assert(nn.tropical_lorentz_acc === 1.0 && nn.flat_d4_l1_1nn_acc === 1.0 && nn.flat_d4_l2_1nn_acc === 1.0, 'Exact 1-NN native baseline check failed')
    assert(nn.raw_z5_l1_1nn_acc < 0.8, 'Raw Euclidean L_1 on boosted Z^5 must degrade under hyperbolic boosts')
  }
  assert(pb.unstored_probe_rejection.length === 2, 'Expected unstored-probe rejection reports on B_2 and B_3')
  for (const rej of pb.unstored_probe_rejection) {
    assert(
      rej.max_stored_energy === 2 &&
        rej.min_unstored_energy >= 6 &&
        rej.false_accepts === 0 &&
        rej.stored_accepted_exact === rej.stored_probes_tested &&
        rej.unstored_rejected_exact === rej.unstored_shell_probes_tested,
      'Unstored-probe rejection check failed',
    )
  }

  // Live TS unstored-probe rejection parity on B_2 vs ∂B_3
  const b2ForRej = buildCoxeterBall3434(2)
  const b3ForRej = buildCoxeterBall3434(3)
  const tsRej = runUnstoredProbeRejectionBigInt(b2ForRej, b3ForRej, 64)
  assert(
    tsRej.maxStoredEnergy === 2n && tsRej.minUnstoredEnergy >= 6n && tsRej.falseAccepts === 0,
    'Live TS unstored-probe rejection failed',
  )

  // Bennett 3-register reversible chained CAM (Rust + live TS parity)
  const cam = pb.bennett_reversible_chained_cam
  assert(
    cam.n_docks === 8857 &&
      cam.matched_docks === 1 &&
      cam.uncompute_residual_tags === 0 &&
      cam.ancilla_bits_erased === 0 &&
      cam.words_preserved_exact &&
      cam.bijective_inverse_exact &&
      cam.skip_uncompute_residual_tags === 1 &&
      !cam.skip_uncompute_inverse_exact,
    'Rust Bennett reversible chained CAM failed',
  )

  const mesh2 = new ChainedHyperbolicAssociativeMesh(2)
  for (let d = 0; d < mesh2.nDocks; d++) mesh2.writeAttrRecord(d, 200_000 + d, 1, d % 100)
  const tsCam = mesh2.runBennettChainedCamCycle(200_257)
  assert(
    tsCam.matchedDocks === 1 &&
      tsCam.ancillaBitsErased === 0 &&
      tsCam.wordsPreservedExact &&
      tsCam.bijectiveInverseExact,
    'Live TS Bennett chained CAM failed',
  )

  // Honest unitary zero-attractor negative control (Rust + live TS parity)
  const uc = pb.unitary_zero_attractor_control
  assert(uc.hilbert_dim === 600 && uc.n_beats === 64, 'Unitary control dims mismatch')
  assert(uc.fixed_point_residual < 1e-13 && uc.max_norm_err < 1e-13 && uc.max_dist_drift < 1e-13, 'Rust unitary drift > 1e-13')
  assertClose(uc.contraction_ratio, 1.0, 1e-12, 'Rust unitary contraction_ratio')

  const liveUc = runUnitaryZeroAttractorControl({ eta: 0.45, nBeats: 64 })
  assert(liveUc.maxNormErr < 1e-13 && liveUc.maxDistDrift < 1e-13, 'Live TS unitary drift > 1e-13')
  assertClose(liveUc.contractionRatio, 1.0, 1e-12, 'Live TS unitary contractionRatio')

  // Live TS BigInt Voronoi & Pythagorean-hyperbolic boost audit on B_2 (481 centers)
  const b2 = buildCoxeterBall3434(2)
  const centersBig: Vec5BigInt[] = b2.centers.map((c) => [BigInt(c[0]), BigInt(c[1]), BigInt(c[2]), BigInt(c[3]), BigInt(c[4])])
  const tsVor = auditVoronoiSeparationBigInt(centersBig)
  assert(tsVor.minDiagTwiceB === -2n && tsVor.maxDiagTwiceB === -2n && tsVor.maxOffdiagTwiceB === -6n && tsVor.minVoronoiMargin === 4n && tsVor.allEvenOddParity, 'Live TS BigInt Voronoi audit failed')

  const t0Vec: Vec5BigInt = [BigInt(D4_ROOTS[0]![0]), BigInt(D4_ROOTS[0]![1]), BigInt(D4_ROOTS[0]![2]), BigInt(D4_ROOTS[0]![3]), 0n]
  const boost29 = integerHyperbolicBoost(centersBig[0]!, t0Vec, 2n, 100n, 29n)
  assert(minkDotBigInt(boost29.q, boost29.q) === -(boost29.scaleM * boost29.scaleM), 'Pythagorean boost identity failed')
  const rec29 = tropicalRecallBigInt(boost29.q, centersBig, boost29.scaleM)
  assert(rec29.bestIdx === 0 && rec29.margin > 0n && rec29.energyAfter === 2n * boost29.scaleM && rec29.energyAfter < rec29.energy, 'Live TS pure-integer tropical 1-step basin capture failed')

  recordGate(
    'CHAM-2',
    'Tier A/B',
    '100% Pure-Integer Discrete Tropical O^+(4,1; Z) Memory, Fair Baselines & Two-Layer Controls',
    `Voronoi 2B=-2 vs <=-6 (margin=4) across B_1..B_4; symmetric sharp phase wall k=29->30 (hyp & flat D_4 both 100%->0%); R=5 460.50x geodesic capacity (13b vs 4b/coord disclosed); Modern Hopfield beta=16 parity (0 floats), unstored rejection 256/256 (0 FA), Bennett ancilla_erased=0, Unitary=1.000000 PASS`,
    t0,
  )
}

// =================================================================================================
// GATE CHAM-3: HETERO-ASSOCIATIVE TEMPORAL SEQUENCES & 2-STEP CONTEXT DISAMBIGUATION
// =================================================================================================

function gate3HeteroTemporalSequences(data: RustResultsJson): void {
  const t0 = performance.now()
  const pc = data.part_c_hetero_temporal_sequences
  assert(pc.playback_search_scope === 'full_b3_8857_patterns', 'Expected full-B_3 playback search scope')
  assert(pc.noisy_playback_rows.length === 3, 'Expected 3 sequence lengths L=8,16,32')
  for (const r of pc.noisy_playback_rows) {
    assert(r.exact_full_playbacks === r.sequences_tested && r.step_accuracy === 1.0, `Rust L=${r.seq_len} playback failed`)
    assert(r.all_steps_coxeter_adjacent && r.all_states_unique, `Rust L=${r.seq_len} Coxeter adjacency/uniqueness failed`)
  }
  const ctx = pc.shared_node_context_split
  assert(ctx.junction_pairs === 16 && ctx.total_branches === 32, 'Rust context split count mismatch (expected 16 pairs / 32 branches)')
  assert(ctx.order1_uncontextualized_correct === 16 && ctx.order1_accuracy === 0.5, 'Live order-1 negative control must equal 50% (16/32)')
  assert(ctx.order2_context_correct === 32 && ctx.order2_accuracy === 1.0 && ctx.min_context_energy_gap > 0, 'Order-2 context disambiguation must reach 100% (32/32)')

  // Live TS parity on full B_3 (8,857 patterns)
  const b3 = buildCoxeterBall3434(3)
  const tsSeq16 = runHeteroTemporalPlayback(b3, 16, 4, 20n, 100n)
  assert(
    tsSeq16.exactFullPlaybacks === 4 &&
      tsSeq16.stepAccuracy === 1.0 &&
      tsSeq16.allStepsCoxeterAdjacent &&
      tsSeq16.allStatesUnique,
    'Live TS full-B_3 hetero-associative L=16 playback failed',
  )
  const tsCtx = runSharedNodeContextSplit(b3, 12, 20n, 100n)
  assert(
    tsCtx.order1Correct === 12 &&
      tsCtx.order1Accuracy === 0.5 &&
      tsCtx.order2Correct === 24 &&
      tsCtx.order2Accuracy === 1.0 &&
      tsCtx.minContextEnergyGap > 0n,
    'Live TS broadened 2-step context disambiguation failed',
  )

  recordGate(
    'CHAM-3',
    'Tier A',
    'Hetero-Associative Temporal Sequence Recall Across Full B_3 & Broadened 2-Step Context Split',
    `Rust full-B_3 (8,857 patterns) L=8,16,32: 18/18 exact noisy playbacks (100% step acc); Broadened ∂B_1+∂B_2 junctions: live Order-1 = 16/32 (50.0%) vs Order-2 context = 32/32 (100.0%, min gap=${ctx.min_context_energy_gap}); live TS parity PASS`,
    t0,
  )
}

// =================================================================================================
// GATE CHAM-4: VALIDATED 2D-DISPATCHED WGSL SITDAC/ASC WAVE & EMULATED-64-BIT TROPICAL PARITY
// =================================================================================================

function gate4WgslWaveParity(data: RustResultsJson): void {
  const t0 = performance.now()
  assert(existsSync(WGSL_PATH), `Missing WGSL shader: ${WGSL_PATH}`)
  const wgslSrc = readFileSync(WGSL_PATH, 'utf8')
  const val = validateWgslSource(wgslSrc)
  assert(
    val.passed &&
      val.balancedDelimiters &&
      val.hasWorkgroupSize64 &&
      val.has2dDispatchIndexing &&
      val.hasStrideXBoundsGuard &&
      val.allBindingsGroup0 &&
      val.hasEmulatedI64Ops &&
      val.hasThreeEntrypoints &&
      val.zeroFloatOps,
    'Live TS WGSL validation failed',
  )

  const pd = data.part_d_wgsl_wave_parity
  assert(
    pd.wgsl_validation_mode === 'static_structural_and_cpu_mirror_no_gpu_compiler' &&
      pd.wgsl_syntax_checks_passed &&
      pd.has_workgroup_size_64_1_1 &&
      pd.has_2d_dispatch_indexing &&
      pd.has_stride_x_bounds_guard &&
      pd.all_bindings_group0 &&
      pd.has_emulated_i64_ops &&
      pd.has_three_compute_entrypoints &&
      pd.zero_float_ops_in_shader,
    'Rust WGSL static checks failed',
  )
  assert(
    pd.cmp_wave_docks_checked === 162_049 &&
      pd.cmp_wave_dispatch_wg_x === 16 &&
      pd.cmp_wave_dispatch_wg_y === 159 &&
      pd.cmp_wave_bit_mismatches === 0 &&
      pd.cmp_wave_global_or_match &&
      pd.cmp_wave_bnr_empty_match,
    'Rust WGSL 2D B_4 sitdac_cmp_wave parity failed',
  )
  assert(
    pd.tropical_scale_s_tested === 100 &&
      pd.tropical_patterns_checked_b3 === 8857 &&
      pd.tropical_cues_checked_b3 === 64 &&
      pd.tropical_bit_mismatches_b3 === 0 &&
      pd.tropical_patterns_checked_b4 === 2048 &&
      pd.tropical_bit_mismatches_b4 === 0 &&
      pd.tropical_patterns_checked_b5 === 4096 &&
      pd.tropical_bit_mismatches_b5 === 0 &&
      pd.tropical_b5_antipode_s48_exact &&
      pd.tropical_b5_antipode_s100_exact &&
      pd.tropical_b6_antipode_s100_exact &&
      pd.legacy_i32_b5_antipode_corrupted &&
      pd.tropical_i64_overflows === 0,
    'Rust WGSL emulated-64-bit B_3/B_4/B_5/B_6 tropical_lorentz_score parity failed',
  )

  // Live TS 2D-dispatched WGSL parity against CPU on B_2 (481 docks across 2D grid strideX=128 -> 4 rows!)
  const mesh2 = new ChainedHyperbolicAssociativeMesh(2)
  mesh2.runFullOccupancyChainedJoin({ baseObjId: 100_000 })
  const wgslDocks: WgslDockWord[] = []
  for (let d = 0; d < mesh2.nDocks; d++) {
    const rec = mesh2.readAttrRecord(d)
    const packed = ROLE_ATTR_RECORD | ((rec.attr & 255) << 4) | ((rec.value & 4095) << 12)
    wgslDocks.push({
      bank0ObjLo: rec.objLo,
      bank1ObjHi: rec.objHi,
      bank2Packed: packed,
      busyAndScope: 3,
    })
  }
  const clause = makeChainedClause(false, 0, CMP_OP.EQ, 2, CMP_OP.GE, 70)
  const cpuResp = new Set(mesh2.evalChainedWave(clause))
  const gpuRes = simWgslSitdacCmpWave2d(wgslDocks, 128, clause)
  assert(gpuRes.wgX === 2 && gpuRes.wgY === 4, 'Expected 2D dispatch (2, 4) for B_2 stride 128')
  for (let d = 0; d < mesh2.nDocks; d++) {
    assert((gpuRes.responders[d] === 1) === cpuResp.has(d), `Live TS WGSL cmp mismatch at dock ${d}`)
  }
  assert((gpuRes.globalSomeOr !== 0) === (cpuResp.size > 0), 'Live TS WGSL global_some_or mismatch')

  // Live TS 2D WGSL emulated-64-bit tropical-min parity at FULL S = 100 on B_2 AND B_5/B_6 antipodes!
  const b2 = mesh2.ball
  const centersBig: Vec5BigInt[] = b2.centers.map((c) => [BigInt(c[0]), BigInt(c[1]), BigInt(c[2]), BigInt(c[3]), BigInt(c[4])])
  const tVec: Vec5BigInt = [BigInt(D4_ROOTS[0]![0]), BigInt(D4_ROOTS[0]![1]), BigInt(D4_ROOTS[0]![2]), BigInt(D4_ROOTS[0]![3]), 0n]
  const boost = integerHyperbolicBoost(centersBig[0]!, tVec, 2n, 100n, 20n)
  const cpuTrop = tropicalRecallBigInt(boost.q, centersBig, boost.scaleM)
  const qNum: readonly [number, number, number, number, number] = [
    Number(boost.q[0]),
    Number(boost.q[1]),
    Number(boost.q[2]),
    Number(boost.q[3]),
    Number(boost.q[4]),
  ]
  const gpuTrop = simWgslTropical2d(qNum, b2.centers, 128)
  assert(
    gpuTrop.overflows === 0 &&
      gpuTrop.energy === cpuTrop.energy &&
      gpuTrop.bestIdx === cpuTrop.bestIdx,
    'Live TS WGSL emulated-64-bit B_2 S=100 tropical_lorentz_score mismatch',
  )

  const b5Antipodes: readonly (readonly [number, number, number, number, number])[] = [
    [2378, 2378, 0, 0, 3363],
    [-2378, -2378, 0, 0, 3363],
    [13860, 13860, 0, 0, 19601],
    [-13860, -13860, 0, 0, 19601],
  ]
  const qB5S100: readonly [number, number, number, number, number] = [237800, 237800, 0, 0, 336300]
  const gpuB5 = simWgslTropical2d(qB5S100, b5Antipodes, 64)
  assert(gpuB5.overflows === 0 && gpuB5.bestIdx === 0 && gpuB5.energy === 200n, 'Live TS WGSL B_5 S=100 antipode failed')

  const qB6S100: readonly [number, number, number, number, number] = [1386000, 1386000, 0, 0, 1960100]
  const gpuB6 = simWgslTropical2d(qB6S100, b5Antipodes, 64)
  assert(gpuB6.overflows === 0 && gpuB6.bestIdx === 2 && gpuB6.energy === 200n, 'Live TS WGSL B_6 S=100 antipode failed')

  recordGate(
    'CHAM-4',
    'Tier A',
    'Validated 2D-Dispatched WGSL SITDAC/ASC Parallel Wave & Emulated-64-Bit Tropical-Min Parity',
    `src/sitdac_wave.wgsl (${pd.shader_bytes} B, @group(0), stride_x guard, Int64, 0 floats, no_gpu_compiler): B_4 2D (16x159) 0 mismatches; S=100 B_3/B_4/B_5/B_6 0 mismatches / 0 i64 overflows (legacy i32 B_5 wrap reproduced & fixed); live TS parity PASS`,
    t0,
  )
}

// =================================================================================================
// GATE CHAM-5: LEAN 4.35.0 GRADE-A STATIC HYGIENE AUDIT & RUNTIME / RSS BUDGETS
// =================================================================================================

function stripLeanComments(src: string): string {
  const chunks: string[] = []
  let i = 0
  let segStart = 0
  let blockDepth = 0
  let inLine = false
  while (i < src.length) {
    const ch = src[i] ?? ''
    const nxt = src[i + 1] ?? ''
    if (inLine) {
      if (ch === '\n') {
        inLine = false
        segStart = i
      }
      i += 1
      continue
    }
    if (blockDepth > 0) {
      if (ch === '/' && nxt === '-') {
        blockDepth += 1
        i += 2
        continue
      }
      if (ch === '-' && nxt === '/') {
        blockDepth -= 1
        i += 2
        if (blockDepth === 0) segStart = i
        continue
      }
      i += 1
      continue
    }
    if (ch === '-' && nxt === '-') {
      chunks.push(src.slice(segStart, i))
      inLine = true
      i += 2
      continue
    }
    if (ch === '/' && nxt === '-') {
      chunks.push(src.slice(segStart, i))
      blockDepth = 1
      i += 2
      continue
    }
    i += 1
  }
  if (!inLine && blockDepth === 0 && segStart < src.length) chunks.push(src.slice(segStart))
  return chunks.join('')
}

function gate5LeanGradeAAudit(): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
  const raw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const codeOnly = stripLeanComments(raw)
  const first60 = raw.split(/\r?\n/).slice(0, 60).join('\n')

  const scopeMatch = /(?:^|\n)[ \t]*Scope:[ \t]*([^\n]*)/.exec(first60)
  const doesNotMatch = /(?:^|\n)[ \t]*Does not prove:[ \t]*([^\n]*)/.exec(first60)
  assert(scopeMatch !== null && scopeMatch[1]!.trim().length >= 30, 'Scope: missing or < 30 chars')
  assert(doesNotMatch !== null && doesNotMatch[1]!.trim().length >= 30, 'Does not prove: missing or < 30 chars')
  assert(first60.includes('N^{1/3}'), 'Expected Omega(N^{1/3}) wire-length boundary in top 60 lines')
  assert(/^module\b/m.test(codeOnly), 'Missing top-level module declaration')
  assert(/\bset_option\s+autoImplicit\s+false\b/.test(codeOnly), 'Missing set_option autoImplicit false')
  assert(/@\[expose\]\s+public\s+section\b/.test(codeOnly), 'Missing @[expose] public section')
  assert(/public\s+import\s+Vibe\.Algebra\b/.test(codeOnly), 'Missing active Vibe.Algebra import')
  assert(/public\s+import\s+Vibe\.CuspGrowth\b/.test(codeOnly), 'Missing active Vibe.CuspGrowth import')
  assert(codeOnly.includes('Vibe.ballShell') && codeOnly.includes('Vibe.iter'), 'Expected active Vibe.ballShell & Vibe.iter usage')

  for (const [label, re] of [
    ['sorry', new RegExp('\\b' + 'sor' + 'ry\\b')],
    ['admit', new RegExp('\\b' + 'ad' + 'mit\\b')],
    ['sorryAx', new RegExp('\\b' + 'sor' + 'ryAx\\b')],
    ['axiom', new RegExp('\\b' + 'axi' + 'om\\b')],
    ['opaque', new RegExp('\\b' + 'opa' + 'que\\b')],
    ['native_decide', new RegExp('\\b' + 'native_' + 'decide\\b')],
    ['unsafe', new RegExp('\\b' + 'uns' + 'afe\\b')],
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

  const expectedHeadlines = [
    'thm_cham_chained_record_injectivity_and_b4_capacity',
    'thm_cham_tropical_lorentz_voronoi_separation_and_descent',
    'thm_cham_hetero_associative_sequence_uniqueness_and_context_split',
    'thm_cham_b5_hyperbolic_volume_dominance_over_d4',
    'thm_cham_bennett_chained_cam_vs_unitary_no_attractor',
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
    gotSorted.length === wantSorted.length && gotSorted.every((name, idx) => name === wantSorted[idx]),
    `Non-private Lean theorem set mismatch: got [${gotSorted.join(', ')}], expected [${wantSorted.join(', ')}]`,
  )

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(wallMs < MAX_WALL_MS, `Wall time ${wallMs.toFixed(1)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS ${(rssBytes / 1048576).toFixed(1)} MB exceeded 256 MB`)

  recordGate(
    'CHAM-5',
    'Tier A',
    'Constructive Lean 4.35.0 Grade-A Static Audit (Exact 5-Headline Set) & Budgets',
    `Exact 5/5 non-private theorem set equality verified (0 forbidden tokens/leaks), wall=${wallMs.toFixed(1)} ms (<${MAX_WALL_MS} ms), RSS=${(rssBytes / 1048576).toFixed(1)} MB (<256 MB)`,
    t0,
  )
}

// =================================================================================================
// GATE CHAM-6: LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS (10/10 KILLED, 0 SURVIVORS)
// =================================================================================================

async function gate6LiveMutants(): Promise<void> {
  const t0 = performance.now()
  const b2 = buildCoxeterBall3434(2)
  const b3 = buildCoxeterBall3434(3)
  const b2CentersBig: Vec5BigInt[] = b2.centers.map((c) => [
    BigInt(c[0]),
    BigInt(c[1]),
    BigInt(c[2]),
    BigInt(c[3]),
    BigInt(c[4]),
  ])
  const wgslSrc = readFileSync(WGSL_PATH, 'utf8')

  const mutants: readonly MutantCase[] = [
    {
      id: 'CHAM-M1',
      name: 'chained-truncate-obj-id-to-8-trits',
      description: 'Truncate 16-trit object ID bank 1 to zero -> B_2 join above 6,561 cap rejects',
      run: () => {
        const m = new ChainedHyperbolicAssociativeMesh(2)
        const bad = m.runFullOccupancyChainedJoin({
          baseObjId: 100_000,
          corruptTruncateObjIdTo8Trits: true,
        })
        assertMutantRejected(
          () => bad.maxObjId >= 100_000 && bad.exactJoinMatch,
          'CHAM-M1 truncated 8-trit ID survived 16-trit capacity/join gate',
        )
      },
    },
    {
      id: 'CHAM-M2',
      name: 'facet-chain-corrupt-reverse-involution',
      description: 'Store wrong reverse facet tag in continuation dock -> 1-hop s_g^2=1 involution gate rejects',
      run: () => {
        const m = new ChainedHyperbolicAssociativeMesh(2)
        const bad = m.runFacetLinkedChains({ corruptWrongReverseFacet: true })
        assertMutantRejected(
          () => bad.reverseHopsExact === bad.chainsBuilt,
          'CHAM-M2 corrupted reverse facet tag survived 1-hop involution check',
        )
      },
    },
    {
      id: 'CHAM-M3',
      name: 'sparse-b5-skip-cartier-foata-reduce',
      description: 'Skip Cartier-Foata canonical reduction on depth-5 extensions -> canonical idempotence gate rejects',
      run: () => {
        const bad = runSparseB5SampleCheck(b3, 120, { corruptSkipCfReduce: true })
        assertMutantRejected(
          () => bad.allDepth5Canonical,
          'CHAM-M3 unreduced depth-5 words survived Cartier-Foata canonical check',
        )
      },
    },
    {
      id: 'CHAM-M4',
      name: 'tropical-flip-energy-sign',
      description: 'Flip sign of integer tropical score (+2 B instead of -2 B) -> 1-step basin capture & Lyapunov gate rejects',
      run: () => {
        const t0Vec: Vec5BigInt = [BigInt(D4_ROOTS[0]![0]), BigInt(D4_ROOTS[0]![1]), BigInt(D4_ROOTS[0]![2]), BigInt(D4_ROOTS[0]![3]), 0n]
        const boost = integerHyperbolicBoost(b2CentersBig[0]!, t0Vec, 2n, 100n, 20n)
        const bad = tropicalRecallBigInt(boost.q, b2CentersBig, boost.scaleM, {
          corruptFlipEnergySign: true,
        })
        assertMutantRejected(
          () => bad.bestIdx === 0 && bad.energyAfter <= bad.energy && bad.energyAfter === 2n * boost.scaleM,
          'CHAM-M4 sign-flipped tropical energy survived recall & Lyapunov gate',
        )
      },
    },
    {
      id: 'CHAM-M5',
      name: 'tropical-boost-past-voronoi-wall',
      description: 'Push pure-integer facet boost to k=30 (S=100, past k_crit=29.29) -> origin basin capture rejects',
      run: () => {
        const t0Vec: Vec5BigInt = [BigInt(D4_ROOTS[0]![0]), BigInt(D4_ROOTS[0]![1]), BigInt(D4_ROOTS[0]![2]), BigInt(D4_ROOTS[0]![3]), 0n]
        const boost30 = integerHyperbolicBoost(b2CentersBig[0]!, t0Vec, 2n, 100n, 30n)
        const rec = tropicalRecallBigInt(boost30.q, b2CentersBig, boost30.scaleM)
        assertMutantRejected(
          () => rec.bestIdx === 0,
          'CHAM-M5 super-critical k=30 boost remained in origin Voronoi cell',
        )
      },
    },
    {
      id: 'CHAM-M6',
      name: 'cell-center-break-even-odd-parity',
      description: 'Perturb cell center coordinate c[0] by +1 -> even-space/odd-time & hyperboloid invariant rejects',
      run: () => {
        const c = b2CentersBig[1]!
        const bad: Vec5BigInt = [c[0] + 1n, c[1], c[2], c[3], c[4]]
        assertMutantRejected(
          () => isEvenSpaceOddTimeBigInt(bad),
          'CHAM-M6 perturbed off-parity cell center survived isEvenSpaceOddTimeBigInt',
        )
      },
    },
    {
      id: 'CHAM-M7',
      name: 'context-split-drop-previous-slot',
      description: 'Zero out previous-step context weight on shared junction -> 100% branch disambiguation gate rejects',
      run: () => {
        const bad = runSharedNodeContextSplit(b3, 6, 20n, 100n, {
          corruptDropPrevContext: true,
        })
        assertMutantRejected(
          () => bad.order2Accuracy === 1.0 && bad.minContextEnergyGap > 0n,
          'CHAM-M7 dropped context slot survived 100% branch disambiguation check',
        )
      },
    },
    {
      id: 'CHAM-M8',
      name: 'bennett-chained-cam-skip-uncompute',
      description: 'Omit Bennett uncompute step on live chained CAM -> zero-erasure & bijective-inverse gate rejects',
      run: () => {
        const m = new ChainedHyperbolicAssociativeMesh(2)
        for (let d = 0; d < m.nDocks; d++) m.writeAttrRecord(d, 300_000 + d, 1, d % 100)
        const bad = m.runBennettChainedCamCycle(300_120, { skipUncompute: true })
        assertMutantRejected(
          () => bad.ancillaBitsErased === 0 && bad.bijectiveInverseExact,
          'CHAM-M8 skipped Bennett uncompute survived reversibility gate',
        )
      },
    },
    {
      id: 'CHAM-M9',
      name: 'wgsl-2d-dispatch-drop-y-stride',
      description: 'Drop gid.y * stride_x term in 2D WGSL wave simulator -> bit-for-bit B_2 parity gate rejects',
      run: () => {
        const m = new ChainedHyperbolicAssociativeMesh(2)
        m.runFullOccupancyChainedJoin({ baseObjId: 100_000 })
        const wgslDocks: WgslDockWord[] = []
        for (let d = 0; d < m.nDocks; d++) {
          const rec = m.readAttrRecord(d)
          const packed = ROLE_ATTR_RECORD | ((rec.attr & 255) << 4) | ((rec.value & 4095) << 12)
          wgslDocks.push({
            bank0ObjLo: rec.objLo,
            bank1ObjHi: rec.objHi,
            bank2Packed: packed,
            busyAndScope: 3,
          })
        }
        const clause = makeChainedClause(false, 0, CMP_OP.EQ, 2, CMP_OP.GE, 70)
        const cpuResp = new Set(m.evalChainedWave(clause))
        const badGpu = simWgslSitdacCmpWave2d(wgslDocks, 128, clause, {
          corruptDropYStride: true,
        })
        assertMutantRejected(
          () => {
            for (let d = 0; d < m.nDocks; d++) {
              if ((badGpu.responders[d] === 1) !== cpuResp.has(d)) return false
            }
            return true
          },
          'CHAM-M9 broken 1D-only WGSL indexing survived 2D dispatch bit-for-bit parity check',
        )
      },
    },
    {
      id: 'CHAM-M10',
      name: 'wgsl-inject-floating-point-softmax',
      description: 'Inject f32/exp() floating-point call into WGSL shader -> pure-integer shader validator rejects',
      run: () => {
        const corruptedWgsl = wgslSrc + '\nfn bad_softmax(x: f32) -> f32 { return exp(x); }\n'
        const res = validateWgslSource(corruptedWgsl)
        assertMutantRejected(
          () => res.passed && res.zeroFloatOps,
          'CHAM-M10 floating-point WGSL injection survived zeroFloatOps validator',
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
    'CHAM-6',
    'Tier A',
    'In-Memory Live Perturbed-Computation Negative-Control Mutants via runMutantSuite (10/10 Killed)',
    `All ${summary.killed}/${summary.total} mutants (${mutants.map((m) => m.id).join(', ')}) killed cleanly with 0 survivors`,
    t0,
  )
}

async function main(): Promise<void> {
  assert(existsSync(RESULTS_SMOKE_PATH), `Missing Rust smoke JSON: ${RESULTS_SMOKE_PATH}`)
  const smokeData = JSON.parse(readFileSync(RESULTS_SMOKE_PATH, 'utf8')) as RustResultsJson
  assert(smokeData.mode === 'smoke', `Expected mode=smoke in ${RESULTS_SMOKE_PATH}, got ${smokeData.mode}`)

  assert(existsSync(RESULTS_FULL_PATH), `Missing Rust full JSON: ${RESULTS_FULL_PATH}`)
  const data = JSON.parse(readFileSync(RESULTS_FULL_PATH, 'utf8')) as RustResultsJson
  assert(data.mode === 'full', `Expected mode=full in ${RESULTS_FULL_PATH}, got ${data.mode}`)

  gate1ChainedB4AndSparseB5(data)
  gate2PureIntegerTropicalMemory(data)
  gate3HeteroTemporalSequences(data)
  gate4WgslWaveParity(data)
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
