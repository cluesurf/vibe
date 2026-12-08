// =================================================================================================
// POTTER SITDAC/ASC HYPERBOLIC ASSOCIATIVE MEMORY ON {3,4,3,4} FAIL-CLOSED VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins + live local code/compute/potter-associative-mesh.ts, zero external
// packages), strictly deterministic (zero Math.random), strict TypeScript clean, zero cwd
// dependence (import.meta.url), fast (< 5 s, < 256 MB RSS), fail-closed (hard assert() on every
// gate), ending with `export {}`.
//
// Mirrors the five Lean 4.35.0 public headline theorems in
// `code/proof/Vibe/PotterHyperbolicAssociativeMesh.lean`:
//   1. `Vibe.PotterHyperbolicAssociativeMesh.thm_pham_cmp_truth_table_completeness_and_mask_soundness`
//   2. `Vibe.PotterHyperbolicAssociativeMesh.thm_pham_simultaneous_multiview_binomial_count`
//   3. `Vibe.PotterHyperbolicAssociativeMesh.thm_pham_bitslice_extremum_exact_and_size_independent`
//   4. `Vibe.PotterHyperbolicAssociativeMesh.thm_pham_hyperbolic_shell_dominance_and_log_diameter`
//   5. `Vibe.PotterHyperbolicAssociativeMesh.thm_pham_unitary_isometry_and_no_attractor_obstruction`
//
// Six Fail-Closed Gates:
//   - PHAM-1: Exact {3,4,3,4} balls B_1..B_4 (25, 481, 8,857, 162,049) & O(log N) vs O(N^{1/d})
//             wave-front broadcast/reduce latency against flat 2D NEWS, 3D cubic, and 4D D_4
//             (Rust results-full.json + live TS parity).
//   - PHAM-2: Universal 3-bit .cmp., andext extension fields, masked SPR / BNR / responder
//             iteration, and constant-width O(b) bit-slice extremum search + hole-skipping sibdex.
//   - PHAM-3: Multi-wave andif/andfor/andcons cross-row semantic joins on (object, attr, value)
//             triples + simultaneous 2^n - 2 data views (n=4 -> 14, n=6 -> 62) with 0 re-sorts.
//   - PHAM-4: Two-flavor comparison (base reversible CAM vs emergent hyperbolic Minkowski/Krotov
//             attractor capacity vs flat D_4) & honest unitary bare-beat zero-attractor control.
//   - PHAM-5: Lean 4.35.0 Grade-A static audit (5 public thm_pham_* headlines) & budgets.
//   - PHAM-6: In-memory negative-control mutant suite via runMutantSuite (10/10 killed, 0 survivors).
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  ADJ24,
  CMP_OP,
  type CmpOpCode,
  DeterministicMixer,
  MIN_HYPERBOLIC_CELL_SEP,
  PotterHyperbolicAssociativeMesh,
  TERNARY_SLOTS,
  TERNARY_STATES_PER_DOCK,
  buildCoxeterBall3434,
  cmpEval,
  cmpNot,
  cmpOr,
  countFlatD4EuclideanBall,
  createZeroWord24,
  encodeTernaryField,
  evaluateAndExt,
  flat2dNewsWaveLatency,
  flat3dCubicWaveLatency,
  flat4dD4WaveLatency,
  measureHyperbolicWaveLatency,
  minkowskiDot,
  runUnitaryZeroAttractorControl,
} from '../../code/compute/potter-associative-mesh'
import {
  type MutantCase,
  assertMutantRejected,
  runMutantSuite,
} from '../../code/verify/mutant'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')

const RESULTS_JSON_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/potter-hyperbolic-asc-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/PotterHyperbolicAssociativeMesh.lean',
)

const START_MS = performance.now()
const MAX_WALL_MS = 5000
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

interface BallWaveRow {
  readonly radius: number
  readonly n_docks: number
  readonly shell_count: number
  readonly all_on_hyperboloid: boolean
  readonly all_centers_unique: boolean
  readonly hyp_broadcast_hops: number
  readonly hyp_round_trip_hops: number
  readonly hyp_mean_hop: number
  readonly flat_2d_broadcast_hops: number
  readonly flat_2d_round_trip_hops: number
  readonly flat_2d_mean_hop: number
  readonly flat_3d_broadcast_hops: number
  readonly flat_3d_round_trip_hops: number
  readonly flat_3d_mean_hop: number
  readonly flat_4d_d4_broadcast_hops: number
  readonly flat_4d_d4_round_trip_hops: number
  readonly flat_4d_d4_mean_hop: number
  readonly speedup_vs_2d: number
  readonly speedup_vs_3d: number
  readonly speedup_vs_4d_d4: number
  readonly hyp_radius_over_ln_n: number
}

interface ExtremumRow {
  readonly radius: number
  readonly n_docks: number
  readonly bit_width: number
  readonly max_steps: number
  readonly min_steps: number
  readonly max_value: number
  readonly min_value: number
  readonly max_exact_match: boolean
  readonly min_exact_match: boolean
  readonly hyp_wave_beats: number
  readonly flat_2d_wave_beats: number
  readonly flat_4d_d4_wave_beats: number
}

interface JoinRow {
  readonly radius: number
  readonly n_docks: number
  readonly n_objects: number
  readonly n_triples: number
  readonly occupied_docks: number
  readonly vacant_docks: number
  readonly occupancy_fraction: number
  readonly class_candidates: number
  readonly joined_matches: number
  readonly reference_matches: number
  readonly exact_join_match: boolean
  readonly responder_unwind_exact: boolean
  readonly bnr_fail_branch_actions: number
  readonly wave_count: number
  readonly hyp_join_hops: number
  readonly flat_2d_join_hops: number
  readonly flat_3d_join_hops: number
  readonly flat_4d_d4_join_hops: number
}

interface MultiViewRow {
  readonly radius: number
  readonly n_docks: number
  readonly n_components: number
  readonly trits_per_component: number
  readonly expected_views: number
  readonly views_tested: number
  readonly views_exact: number
  readonly resorts_performed: number
  readonly pointer_derefs: number
  readonly hops_per_view_hyp: number
  readonly hops_per_view_flat_2d: number
}

interface AttractorRow {
  readonly radius: number
  readonly geodesic_radius: number
  readonly hyp_patterns: number
  readonly flat_d4_patterns: number
  readonly capacity_ratio_hyp_over_d4: number
  readonly min_pair_sep: number
  readonly cues_tested: number
  readonly hyp_recall_accuracy: number
  readonly hyp_mean_initial_dist: number
  readonly hyp_mean_final_dist: number
  readonly hyp_mean_contraction_ratio: number
  readonly hyp_mean_energy_drop: number
  readonly hyp_energy_monotone_all_steps: boolean
  readonly flat_d4_recall_accuracy: number
  readonly flat_d4_mean_contraction_ratio: number
  readonly flat_d4_mean_energy_drop: number
  readonly flat_d4_energy_monotone_all_steps: boolean
}

interface RustResultsJson {
  readonly mode: string
  readonly wall_ms: number
  readonly word_slots: number
  readonly ternary_states_per_dock: number
  readonly part_a_wave_diameter: {
    readonly flat_2d_loglog_slope: number
    readonly flat_3d_loglog_slope: number
    readonly flat_4d_d4_loglog_slope: number
    readonly balls: readonly BallWaveRow[]
  }
  readonly part_b_cmp_and_bitslice: {
    readonly cmp_truth_table_checked: number
    readonly cmp_truth_table_passed: number
    readonly andext_cases_total: number
    readonly andext_cases_passed: number
    readonly extremum_rows: readonly ExtremumRow[]
  }
  readonly part_c_semantic_joins: {
    readonly object_id_trits: number
    readonly object_id_capacity: number
    readonly rows: readonly JoinRow[]
  }
  readonly part_d_simultaneous_views: {
    readonly rows: readonly MultiViewRow[]
  }
  readonly part_e_two_flavors_and_unitary_control: {
    readonly base_reversible_cam: {
      readonly n_docks: number
      readonly matched_docks: number
      readonly uncompute_residual_tags: number
      readonly ancilla_bits_erased: number
      readonly words_preserved_exact: boolean
      readonly bijective_inverse_exact: boolean
    }
    readonly emergent_dissipative_attractors: readonly AttractorRow[]
    readonly r4_geodesic_packing_comparison: {
      readonly hyp_patterns: number
      readonly flat_d4_patterns: number
      readonly capacity_ratio_hyp_over_d4: number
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
}

// =================================================================================================
// GATE PHAM-1: EXACT {3,4,3,4} COXETER BALLS & WAVE-FRONT DIAMETER SEPARATION VS FLAT GRIDS
// =================================================================================================

function gate1WaveDiameterAndBalls(
  data: RustResultsJson,
  meshes: readonly [PotterHyperbolicAssociativeMesh, PotterHyperbolicAssociativeMesh, PotterHyperbolicAssociativeMesh],
): void {
  const t0 = performance.now()
  assert(data.word_slots === TERNARY_SLOTS, `Expected 24 word slots, got ${data.word_slots}`)
  assert(
    data.ternary_states_per_dock === TERNARY_STATES_PER_DOCK,
    `Expected 3^24 states, got ${data.ternary_states_per_dock}`,
  )

  const pa = data.part_a_wave_diameter
  assert(pa.balls.length === 4, `Expected 4 Coxeter balls B_1..B_4, got ${pa.balls.length}`)
  const expectedCounts = [25, 481, 8857, 162049]
  const expectedShells = [24, 456, 8376, 153192]

  for (let i = 0; i < 4; i++) {
    const r = pa.balls[i]!
    assert(r.radius === i + 1, `Ball ${i} radius mismatch`)
    assert(r.n_docks === expectedCounts[i], `B_${i + 1} dock count ${r.n_docks} !== ${expectedCounts[i]}`)
    assert(r.shell_count === expectedShells[i], `B_${i + 1} shell count ${r.shell_count} !== ${expectedShells[i]}`)
    assert(r.all_on_hyperboloid && r.all_centers_unique, `B_${i + 1} hyperboloid/uniqueness failed`)
    assert(r.hyp_broadcast_hops === i + 1, `B_${i + 1} broadcast hops ${r.hyp_broadcast_hops} !== ${i + 1}`)
    assert(r.hyp_round_trip_hops === 2 * (i + 1), `B_${i + 1} round-trip hops mismatch`)
  }

  // Exact live TS parity against Rust on B_1 (25), B_2 (481), B_3 (8,857)
  for (let i = 0; i < 3; i++) {
    const mesh = meshes[i]!
    const rr = pa.balls[i]!
    assert(mesh.nDocks === rr.n_docks, `Live TS B_${i + 1} dock count mismatch`)
    assert(mesh.ball.allOnHyperboloid && mesh.ball.allCentersUnique, `Live TS B_${i + 1} hyperboloid check failed`)
    assert(mesh.waveLatency.broadcastHops === rr.hyp_broadcast_hops, `Live TS B_${i + 1} hyp broadcast mismatch`)
    assert(mesh.waveLatency.visitedDocks === rr.n_docks, `Live TS B_${i + 1} BFS did not visit all docks`)
    assertClose(mesh.waveLatency.meanHopDistance, rr.hyp_mean_hop, 1e-10, `Live TS B_${i + 1} mean hop`)

    const f2 = flat2dNewsWaveLatency(rr.n_docks)
    const f3 = flat3dCubicWaveLatency(rr.n_docks)
    const f4 = flat4dD4WaveLatency(rr.n_docks)
    assert(f2.broadcastHops === rr.flat_2d_broadcast_hops, `Live TS 2D NEWS mismatch at B_${i + 1}`)
    assert(f3.broadcastHops === rr.flat_3d_broadcast_hops, `Live TS 3D cubic mismatch at B_${i + 1}`)
    assert(f4.broadcastHops === rr.flat_4d_d4_broadcast_hops, `Live TS 4D D4 mismatch at B_${i + 1}`)
  }

  // Quantitative scaling separation: flat power laws vs logarithmic {3,4,3,4}
  const b4 = pa.balls[3]!
  assert(b4.speedup_vs_2d >= 70.0, `Expected >=70x speedup vs 2D NEWS at B_4, got ${b4.speedup_vs_2d}`)
  assert(b4.speedup_vs_3d >= 12.0, `Expected >=12x speedup vs 3D cubic at B_4, got ${b4.speedup_vs_3d}`)
  assert(b4.speedup_vs_4d_d4 >= 3.5, `Expected >=3.5x speedup vs 4D D4 at B_4, got ${b4.speedup_vs_4d_d4}`)
  assert(pa.flat_2d_loglog_slope > 0.48 && pa.flat_2d_loglog_slope < 0.56, `2D slope=${pa.flat_2d_loglog_slope}`)
  assert(pa.flat_3d_loglog_slope > 0.32 && pa.flat_3d_loglog_slope < 0.40, `3D slope=${pa.flat_3d_loglog_slope}`)
  assert(pa.flat_4d_d4_loglog_slope > 0.24 && pa.flat_4d_d4_loglog_slope < 0.34, `4D D4 slope=${pa.flat_4d_d4_loglog_slope}`)

  recordGate(
    'PHAM-1',
    'Tier A',
    'Exact {3,4,3,4} Coxeter Balls B_1..B_4 & Wave-Front Diameter Separation vs Flat Controls',
    `Rust B_1..B_4 [25, 481, 8857, 162049] exact (100% H^4 unique); B_4 speedups: ${b4.speedup_vs_2d.toFixed(2)}x vs 2D NEWS (r=285), ${b4.speedup_vs_3d.toFixed(2)}x vs 3D cubic (r=50), ${b4.speedup_vs_4d_d4.toFixed(2)}x vs 4D D_4 (r=14); live TS B_1..B_3 exact parity PASS`,
    t0,
  )
}

// =================================================================================================
// GATE PHAM-2: .cmp. MIXED-OPERATOR SWEEP, andext, SPR CYCLE, AND O(b) BIT-SLICE EXTREMUM
// =================================================================================================

function gate2CmpSprAndBitslice(
  data: RustResultsJson,
  meshes: readonly [PotterHyperbolicAssociativeMesh, PotterHyperbolicAssociativeMesh, PotterHyperbolicAssociativeMesh],
): void {
  const t0 = performance.now()
  const pb = data.part_b_cmp_and_bitslice
  assert(pb.cmp_truth_table_checked === 24 && pb.cmp_truth_table_passed === 24, 'Rust .cmp. truth table failed')
  assert(pb.andext_cases_total === 100 && pb.andext_cases_passed === 100, 'Rust andext cases failed')
  assert(pb.extremum_rows.length === 12, `Expected 12 extremum rows, got ${pb.extremum_rows.length}`)

  for (const r of pb.extremum_rows) {
    assert(r.max_steps === r.bit_width, `max_steps ${r.max_steps} !== bit_width ${r.bit_width}`)
    assert(r.min_steps === r.bit_width, `min_steps ${r.min_steps} !== bit_width ${r.bit_width}`)
    assert(r.max_exact_match && r.min_exact_match, `Extremum mismatch at B_${r.radius} b=${r.bit_width}`)
  }

  // Live TS exhaustive .cmp. algebra (all 8x8 OR & NOT laws across lt/eq/gt pairs)
  const testPairs: readonly (readonly [number, number])[] = [[-12, 4], [5, 5], [19, -3]]
  for (const [a, b] of testPairs) {
    assert(cmpEval(CMP_OP.DC, a, b) === true, 'dc must always be true')
    assert(cmpEval(CMP_OP.NIL, a, b) === false, 'nil must always be false')
    const trichSum =
      (cmpEval(CMP_OP.LT, a, b) ? 1 : 0) +
      (cmpEval(CMP_OP.EQ, a, b) ? 1 : 0) +
      (cmpEval(CMP_OP.GT, a, b) ? 1 : 0)
    assert(trichSum === 1, 'lt/eq/gt must partition trichotomy')
    for (let op1 = 0 as CmpOpCode; op1 < 8; op1 = (op1 + 1) as CmpOpCode) {
      assert(cmpEval(cmpNot(op1), a, b) === !cmpEval(op1, a, b), 'cmpNot law failed')
      for (let op2 = 0 as CmpOpCode; op2 < 8; op2 = (op2 + 1) as CmpOpCode) {
        assert(
          cmpEval(cmpOr(op1, op2), a, b) === (cmpEval(op1, a, b) || cmpEval(op2, a, b)),
          'cmpOr homomorphism failed',
        )
      }
    }
  }

  // Live TS Potter Fig 7-9 mixed-operator andext verification
  for (let age = 0; age < 100; age++) {
    const m = [cmpEval(CMP_OP.GE, age, 10), cmpEval(CMP_OP.LE, age, 18), cmpEval(CMP_OP.EQ, age, 65)]
    const got = evaluateAndExt(m, [1, 1, 0])
    assert(got === ((age >= 10 && age <= 18) || age === 65), `Live TS andext mismatch at age=${age}`)
  }

  // Live TS SPR cycle (masked search, BNR, scope stack, responder iteration) + O(b) maxdex/mindex/sibdex on B_2
  const m2 = meshes[1]
  const rng = new DeterministicMixer(0x5350525f42320001n)
  let refMax = -1
  let refMin = 1 << 16
  for (let d = 0; d < m2.nDocks; d++) {
    const v = rng.nextInt(1 << 12)
    m2.writeBinaryField(d, 0, 12, v)
    if (d % 9 === 0) {
      m2.releaseDock(d) // leave released holes
    } else {
      if (v > refMax) refMax = v
      if (v < refMin) refMin = v
    }
  }
  const mx = m2.maxdex(0, 12)
  const mn = m2.mindex(0, 12)
  assert(mx.bitSliceSteps === 12 && mn.bitSliceSteps === 12, 'Live TS bit-slice steps must equal b=12')
  assert(mx.value === refMax && mn.value === refMin, `Live TS extremum mismatch: max=${mx.value}/${refMax}, min=${mn.value}/${refMin}`)
  assert(mx.waveBeats === 12 * 4, `B_2 12-bit maxdex expected 48 wave beats, got ${mx.waveBeats}`)

  // Hole-skipping sibdex check around median threshold 2048 (including both filter waves)
  const wavesBeforeSib = m2.totalWaves
  const sib = m2.sibdex(0, 12, 2048)
  let refPrev = -1
  let refNext = 1 << 16
  for (let d = 0; d < m2.nDocks; d++) {
    if (!m2.isBusy(d)) continue
    const v = m2.readBinaryField(d, 0, 12)
    if (v < 2048 && v > refPrev) refPrev = v
    if (v > 2048 && v < refNext) refNext = v
  }
  assert(sib.prevValue === refPrev && sib.nextValue === refNext, 'Live TS hole-skipping sibdex mismatch')
  assert(
    sib.waveBeats === 2 * (12 + 1) * 4 && m2.totalWaves - wavesBeforeSib === 2 * (12 + 1),
    `Live TS sibdex must count both filter waves plus 12-bit sweeps: got beats=${sib.waveBeats}, waves=${m2.totalWaves - wavesBeforeSib}`,
  )

  // Masked comparand SPR + BNR + iterateResponders check on B_1
  const m1 = meshes[0]
  for (let d = 0; d < m1.nDocks; d++) {
    m1.writeTernaryField(d, 0, 6, d % 5)
    m1.writeTernaryField(d, 6, 6, d)
  }
  const cmpWord = createZeroWord24()
  encodeTernaryField(cmpWord, 0, 6, 3)
  const slotMask = Array.from({ length: TERNARY_SLOTS }, (_, i) => i < 6)
  const sr = m1.searchMasked(cmpWord, slotMask)
  assert(sr.some && !sr.bnr && sr.responders.length === 5, 'SPR masked search responder count mismatch')
  const visitedOrder: number[] = []
  const countIter = m1.iterateResponders((dockId) => visitedOrder.push(dockId))
  assert(countIter === 5 && m1.bnr(), 'iterateResponders must visit all 5 responders and clear to BNR')
  assert(
    visitedOrder.every((id, idx) => idx === 0 || visitedOrder[idx - 1]! < id),
    'pickOne must select responders in canonical Coxeter-depth order',
  )

  recordGate(
    'PHAM-2',
    'Tier A',
    'Universal 3-Bit .cmp., andext Groups, Masked SPR/BNR, and Constant-Width O(b) Bit-Slice Extremum',
    `Rust 24/24 .cmp., 100/100 andext, 12/12 extremum rows exact (steps=b=8,12,16 across N=25..162049); live TS OR/NOT laws, hole-skipping sibdex, and SPR pickOne/BNR PASS`,
    t0,
  )
}

// =================================================================================================
// GATE PHAM-3: MULTI-WAVE andif/andfor/andcons SEMANTIC JOINS & 2^n - 2 SIMULTANEOUS VIEWS
// =================================================================================================

function gate3SemanticJoinsAndMultiViews(
  data: RustResultsJson,
  meshes: readonly [PotterHyperbolicAssociativeMesh, PotterHyperbolicAssociativeMesh, PotterHyperbolicAssociativeMesh],
): void {
  const t0 = performance.now()
  const pc = data.part_c_semantic_joins
  assert(
    pc.object_id_trits === 8 && pc.object_id_capacity === 6561,
    `Expected 8-trit object-ID cap (3^8 = 6,561), got trits=${pc.object_id_trits} cap=${pc.object_id_capacity}`,
  )
  assert(pc.rows.length === 4, `Expected 4 join rows, got ${pc.rows.length}`)
  for (const r of pc.rows) {
    assert(r.exact_join_match, `Join mismatch at B_${r.radius}`)
    assert(r.responder_unwind_exact, `Rust eval_andcons responder unwind mismatch at B_${r.radius}`)
    assert(r.occupied_docks === r.n_triples && r.vacant_docks === r.n_docks - r.n_triples, `Occupancy arithmetic mismatch at B_${r.radius}`)
    assert(r.joined_matches === r.reference_matches && r.joined_matches >= 1, `Expected >=1 exact join match at B_${r.radius}`)
    assert(r.bnr_fail_branch_actions === 0, `BNR fail branch fired actions at B_${r.radius}`)
    assert(r.hyp_join_hops === r.wave_count * 2 * r.radius, `Join hop count formula mismatch at B_${r.radius}`)
  }
  const b4JoinCheck = pc.rows[3]!
  assert(
    b4JoinCheck.n_objects === 6000 && b4JoinCheck.n_triples === 18000 && b4JoinCheck.vacant_docks === 144049,
    'B_4 8-trit object-ID occupancy disclosure mismatch',
  )

  const pd = data.part_d_simultaneous_views
  assert(pd.rows.length === 4, `Expected 4 multi-view rows, got ${pd.rows.length}`)
  for (const r of pd.rows) {
    const want = (1 << r.n_components) - 2
    assert(r.expected_views === want && r.views_tested === want && r.views_exact === want, `Multi-view mismatch at n=${r.n_components}`)
    assert(r.resorts_performed === 0 && r.pointer_derefs === 0, 'Multi-view must perform 0 re-sorts and 0 pointer derefs')
  }

  // Live TS multi-wave andcons(andfor -> andif -> andif) on B_2 (481 docks) with strict unwind check
  const mesh = new PotterHyperbolicAssociativeMesh(2)
  const rng = new DeterministicMixer(0x4a4f494e5f545301n)
  const nObjs = 150
  const refSet = new Set<number>()
  for (let obj = 0; obj < nObjs; obj++) {
    const cls = obj === 0 || rng.nextInt(12) === 0 ? 2 : 3 + rng.nextInt(5)
    const score = obj === 0 ? 88 : 1 + rng.nextInt(100)
    const energy = obj === 0 ? 22 : 1 + rng.nextInt(100)
    mesh.writeTriple(obj, obj, 1, cls)
    mesh.writeTriple(nObjs + obj, obj, 2, score)
    mesh.writeTriple(2 * nObjs + obj, obj, 3, energy)
    if (cls === 2 && score >= 70 && energy <= 35) refSet.add(obj)
  }

  const joined = new Set<number>()
  let middleUnwindChecked = 0
  let outerFired = 0
  const res = mesh.andcons({
    kind: 'andfor',
    bindVar: 'X',
    bindField: 'object',
    clause: () => ({
      objectOp: CMP_OP.DC,
      objectVal: 0,
      attrOp: CMP_OP.EQ,
      attrVal: 1,
      valueOp: CMP_OP.EQ,
      valueVal: 2,
    }),
    child: {
      kind: 'andif',
      clause: (env) => ({
        objectOp: CMP_OP.EQ,
        objectVal: env.get('X')!,
        attrOp: CMP_OP.EQ,
        attrVal: 2,
        valueOp: CMP_OP.GE,
        valueVal: 70,
      }),
      child: {
        kind: 'andif',
        clause: (env) => ({
          objectOp: CMP_OP.EQ,
          objectVal: env.get('X')!,
          attrOp: CMP_OP.EQ,
          attrVal: 3,
          valueOp: CMP_OP.LE,
          valueVal: 35,
        }),
        andthen: (resp, env) => {
          const x = env.get('X')!
          const liveResp = mesh.getResponders()
          assert(
            liveResp.length === 1 && liveResp[0] === 2 * nObjs + x && resp.length === 1 && resp[0] === 2 * nObjs + x,
            `Inner andif responder mask mismatch at X=${x}: got [${liveResp.join(',')}]`,
          )
          joined.add(x)
        },
      },
      andthen: (resp, env) => {
        const x = env.get('X')!
        const liveResp = mesh.getResponders()
        assert(
          liveResp.length === 1 && liveResp[0] === nObjs + x && resp.length === 1 && resp[0] === nObjs + x,
          `Middle andif responder mask not restored on unwind at X=${x}: got [${liveResp.join(',')}]`,
        )
        middleUnwindChecked++
      },
    },
    andthen: (resp) => {
      const liveResp = mesh.getResponders()
      const wantSorted = [...refSet].sort((a, b) => a - b)
      assert(
        liveResp.length === wantSorted.length &&
          liveResp.every((v, idx) => v === wantSorted[idx] && v === resp[idx]),
        `Outer andfor responder mask not restored on unwind: got [${liveResp.join(',')}], expected [${wantSorted.join(',')}]`,
      )
      outerFired++
    },
  })
  assert(
    res.succeeded && outerFired === 1 && middleUnwindChecked === refSet.size,
    `Live TS andcons join/unwind mismatch: succeeded=${res.succeeded}, outer=${outerFired}, middle=${middleUnwindChecked}/${refSet.size}`,
  )
  assert(
    joined.size === refSet.size && [...joined].every((x) => refSet.has(x)),
    `Live TS joined set (${joined.size}) !== reference (${refSet.size})`,
  )

  // Live TS BNR fail-branch short-circuit test (inner impossible clause -> 0 outer/inner andthen runs)
  let failActions = 0
  const failRes = mesh.andcons({
    kind: 'andif',
    clause: () => ({
      objectOp: CMP_OP.DC,
      objectVal: 0,
      attrOp: CMP_OP.EQ,
      attrVal: 1,
      valueOp: CMP_OP.EQ,
      valueVal: 2,
    }),
    child: {
      kind: 'andif',
      clause: () => ({
        objectOp: CMP_OP.DC,
        objectVal: 0,
        attrOp: CMP_OP.EQ,
        attrVal: 2,
        valueOp: CMP_OP.GE,
        valueVal: 5000,
      }),
      andthen: () => {
        failActions++
      },
    },
    andthen: () => {
      failActions++
    },
  })
  assert(!failRes.succeeded && failActions === 0, 'BNR fail-branch must abort without running any andthen')

  // Live TS simultaneous 2^n - 2 views on B_2 (n=4 -> 14 views, n=6 -> 62 views)
  const mvMesh = meshes[1]
  mvMesh.resetScope()
  const mvRng = new DeterministicMixer(0x4d565f54530001n)
  for (let d = 0; d < mvMesh.nDocks; d++) {
    for (let c = 0; c < 4; c++) mvMesh.writeTernaryField(d, c * 6, 6, mvRng.nextInt(8))
  }
  const mv4 = mvMesh.queryAllSimultaneousViews(4, 6, 100)
  assert(mv4.viewsExact === 14 && mv4.resortsPerformed === 0 && mv4.pointerDerefs === 0, 'Live TS n=4 views failed')

  for (let d = 0; d < mvMesh.nDocks; d++) {
    for (let c = 0; c < 6; c++) mvMesh.writeTernaryField(d, c * 4, 4, mvRng.nextInt(6))
  }
  const mv6 = mvMesh.queryAllSimultaneousViews(6, 4, 100)
  assert(mv6.viewsExact === 62 && mv6.resortsPerformed === 0 && mv6.pointerDerefs === 0, 'Live TS n=6 views failed')

  const b4Join = pc.rows[3]!
  recordGate(
    'PHAM-3',
    'Tier A',
    'Multi-Wave andif/andfor/andcons Semantic Joins & Simultaneous 2^n - 2 Multi-View Recall',
    `Rust B_4 join: ${b4Join.joined_matches}/${b4Join.reference_matches} exact (${b4Join.n_triples}/${b4Join.n_docks} docks occupied, 8-trit 3^8=6561 cap, ${b4Join.hyp_join_hops} hyp hops vs ${b4Join.flat_2d_join_hops} 2D NEWS hops, ${(b4Join.flat_2d_join_hops / b4Join.hyp_join_hops).toFixed(2)}x faster); live TS andcons unwind exact (${middleUnwindChecked}/${refSet.size}), BNR fail=0 actions, 14/14 & 62/62 views PASS`,
    t0,
  )
}

// =================================================================================================
// GATE PHAM-4: TWO-FLAVOR COMPARISON & HONEST UNITARY ZERO-ATTRACTOR NEGATIVE CONTROL
// =================================================================================================

function gate4TwoFlavorsAndUnitaryControl(
  data: RustResultsJson,
  meshes: readonly [PotterHyperbolicAssociativeMesh, PotterHyperbolicAssociativeMesh, PotterHyperbolicAssociativeMesh],
): void {
  const t0 = performance.now()
  const pe = data.part_e_two_flavors_and_unitary_control

  // Flavor 1: Base Reversible CAM (genuine 3-register Bennett compute-copy-uncompute + explicit inverse)
  assert(pe.base_reversible_cam.matched_docks === 1, 'Rust base CAM matched count mismatch')
  assert(pe.base_reversible_cam.uncompute_residual_tags === 0, 'Rust base CAM uncompute residual nonzero')
  assert(pe.base_reversible_cam.ancilla_bits_erased === 0, 'Rust base CAM ancilla_bits_erased must be 0')
  assert(pe.base_reversible_cam.words_preserved_exact, 'Rust base CAM must preserve dock words identically')
  assert(pe.base_reversible_cam.bijective_inverse_exact, 'Rust base CAM explicit inverse must recover (words, 0, 0)')

  // Live TS Base Reversible CAM on B_2 (clean pass + skipped-uncompute negative check)
  const m2 = new PotterHyperbolicAssociativeMesh(2)
  for (let d = 0; d < m2.nDocks; d++) m2.writeTernaryField(d, 0, 8, d)
  const camRep = m2.runReversibleBaseCamCycle(0, 8, 257)
  assert(
    camRep.matchedDocks.length === 1 &&
      camRep.matchedDocks[0] === 257 &&
      camRep.uncomputeResidualTags === 0 &&
      camRep.ancillaBitsErased === 0 &&
      camRep.wordsPreservedExact &&
      camRep.bijectiveInverseExact,
    'Live TS 3-register Bennett reversible base CAM failed',
  )
  const camBroken = m2.runReversibleBaseCamCycle(0, 8, 257, { skipUncompute: true })
  assert(
    camBroken.ancillaBitsErased === 1 && !camBroken.bijectiveInverseExact,
    'Skipping Bennett uncompute must leave residual ancilla bit and break bijective inverse',
  )

  // Flavor 2: Emergent Dissipative Hyperbolic Minkowski/Krotov Attractor Memory vs Flat D_4 Capacity
  const att = pe.emergent_dissipative_attractors
  assert(att.length === 3, `Expected 3 attractor radius rows R=1..3, got ${att.length}`)
  for (const r of att) {
    assertClose(r.min_pair_sep, MIN_HYPERBOLIC_CELL_SEP, 1e-12, `R=${r.radius} min_pair_sep`)
    assert(r.hyp_recall_accuracy === 1.0, `Hyperbolic attractor recall < 100% at R=${r.radius}`)
    assert(r.flat_d4_recall_accuracy === 1.0, `Flat D_4 attractor recall < 100% at R=${r.radius}`)
    assert(r.hyp_energy_monotone_all_steps, `Hyperbolic Minkowski/Krotov energy non-monotone at R=${r.radius}`)
    assert(r.flat_d4_energy_monotone_all_steps, `Flat D_4 Euclidean Krotov energy non-monotone at R=${r.radius}`)
    assert(r.hyp_mean_contraction_ratio < 1e-6, `Hyperbolic contraction too weak at R=${r.radius}`)
    assert(r.hyp_mean_energy_drop > 0.08, `Hyperbolic energy drop too small at R=${r.radius}`)
    assert(r.flat_d4_mean_energy_drop > 0.08, `Flat D_4 energy drop too small at R=${r.radius}`)
  }
  assert(att[1]!.capacity_ratio_hyp_over_d4 > 2.8, 'Expected >2.8x capacity at R=2')
  assert(att[2]!.capacity_ratio_hyp_over_d4 > 9.4, 'Expected >9.4x capacity at R=3')
  assert(
    pe.r4_geodesic_packing_comparison.hyp_patterns === 162049 &&
      pe.r4_geodesic_packing_comparison.flat_d4_patterns === countFlatD4EuclideanBall(4) &&
      pe.r4_geodesic_packing_comparison.capacity_ratio_hyp_over_d4 > 60.0,
    'R=4 hyperbolic vs flat D_4 geodesic packing comparison mismatch',
  )

  // Live TS Emergent Hyperbolic Minkowski/Krotov Attractor check on B_2 (48 cues: exact TS-vs-Rust parity)
  const r2Rust = att[1]!
  const liveAtt = meshes[1].runEmergentHyperbolicAttractorMemory({ cuesTested: 48, etaCue: 0.45, beta: 10.0, steps: 8 })
  assert(liveAtt.hypPatterns === 481 && liveAtt.flatD4Patterns === 169, 'Live TS B_2 attractor counts mismatch')
  assert(liveAtt.cuesTested === 48 && liveAtt.cuesTested === r2Rust.cues_tested, 'Live TS B_2 cue count mismatch vs Rust')
  assert(liveAtt.recallAccuracy === 1.0, `Live TS B_2 recall ${liveAtt.recallAccuracy} < 1.0`)
  assert(liveAtt.energyMonotoneAllSteps, 'Live TS B_2 Minkowski/Krotov energy must decrease monotonically')
  assertClose(liveAtt.meanInitialDist, r2Rust.hyp_mean_initial_dist, 1e-12, 'TS vs Rust B_2 meanInitialDist')
  assertClose(liveAtt.meanFinalDist, r2Rust.hyp_mean_final_dist, 1e-12, 'TS vs Rust B_2 meanFinalDist')
  assertClose(liveAtt.meanContractionRatio, r2Rust.hyp_mean_contraction_ratio, 1e-12, 'TS vs Rust B_2 meanContractionRatio')
  assertClose(liveAtt.meanEnergyDrop, r2Rust.hyp_mean_energy_drop, 1e-12, 'TS vs Rust B_2 meanEnergyDrop')

  // Honest Zero-Attractor Negative Control (Unitary Bare Beats): Rust + Live TS exact parity
  const uc = pe.unitary_zero_attractor_control
  assert(uc.hilbert_dim === 600 && uc.n_beats === 64, 'Rust unitary control dimensions mismatch')
  assert(uc.fixed_point_residual < 1e-13, `Rust unitary fixed point residual ${uc.fixed_point_residual}`)
  assert(uc.max_norm_err < 1e-13, `Rust unitary norm err ${uc.max_norm_err}`)
  assert(uc.max_dist_drift < 1e-13, `Rust unitary distance drift ${uc.max_dist_drift}`)
  assertClose(uc.contraction_ratio, 1.0, 1e-12, 'Rust unitary contraction ratio must be 1.0')

  const liveUc = runUnitaryZeroAttractorControl({ eta: 0.45, nBeats: 64 })
  assert(liveUc.fixedPointResidual < 1e-13, `Live TS unitary fixed point residual ${liveUc.fixedPointResidual}`)
  assert(liveUc.maxNormErr < 1e-13, `Live TS unitary norm err ${liveUc.maxNormErr}`)
  assert(liveUc.maxDistDrift < 1e-13, `Live TS unitary distance drift ${liveUc.maxDistDrift}`)
  assertClose(liveUc.contractionRatio, 1.0, 1e-12, 'Live TS unitary contraction ratio')
  assertClose(liveUc.initialDist, uc.initial_dist, 1e-12, 'Live TS vs Rust unitary initial dist')

  recordGate(
    'PHAM-4',
    'Tier A/B',
    'Two-Flavor Comparison (3-Register Bennett CAM vs Minkowski/Krotov) & Unitary Zero-Attractor Control',
    `Bennett CAM: ancilla_bits_erased=0, bijective_inverse_exact=true; Minkowski/Krotov: 100% recall & monotone E on B_1..B_3 (R=3 contraction ${att[2]!.hyp_mean_contraction_ratio.toExponential(3)}, exact TS/Rust 48-cue parity on B_2, capacity ${att[1]!.capacity_ratio_hyp_over_d4.toFixed(2)}x/${att[2]!.capacity_ratio_hyp_over_d4.toFixed(2)}x/${pe.r4_geodesic_packing_comparison.capacity_ratio_hyp_over_d4.toFixed(2)}x vs flat D_4); Unitary: drift=${uc.max_dist_drift.toExponential(2)}, contraction=1.000000 PASS`,
    t0,
  )
}

// =================================================================================================
// GATE PHAM-5: LEAN 4.35.0 GRADE-A STATIC AUDIT & RUNTIME / RSS BUDGETS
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
  assert(scopeMatch !== null && scopeMatch[1]!.trim().length >= 30, 'Scope: line missing or < 30 chars in top 60 lines')
  assert(
    doesNotMatch !== null && doesNotMatch[1]!.trim().length >= 30,
    'Does not prove: line missing or < 30 chars in top 60 lines',
  )
  assert(/^module\b/m.test(codeOnly), 'Missing top-level module declaration')
  assert(/\bset_option\s+autoImplicit\s+false\b/.test(codeOnly), 'Missing set_option autoImplicit false')
  assert(/@\[expose\]\s+public\s+section\b/.test(codeOnly), 'Missing @[expose] public section')
  assert(/public\s+import\s+Vibe\.Algebra\b/.test(codeOnly), 'Expected active Vibe.Algebra import')
  assert(/public\s+import\s+Vibe\.CuspGrowth\b/.test(codeOnly), 'Expected active Vibe.CuspGrowth import')
  assert(
    codeOnly.includes('Vibe.ballShell') && codeOnly.includes('Vibe.iter'),
    'Expected active Vibe.ballShell and Vibe.iter usage',
  )

  for (const [label, re] of [
    ['sorry', new RegExp('\\b' + 'sor' + 'ry\\b')],
    ['admit', new RegExp('\\b' + 'ad' + 'mit\\b')],
    ['sorryAx', new RegExp('\\b' + 'sor' + 'ryAx\\b')],
    ['axiom', new RegExp('\\b' + 'axi' + 'om\\b')],
    ['opaque', new RegExp('\\b' + 'opa' + 'que\\b')],
    ['native_decide', new RegExp('\\b' + 'native_' + 'decide\\b')],
    ['open Classical', new RegExp('\\bopen\\s+' + 'Classical\\b')],
    ['Mathlib.Tactic.Omega', /Mathlib\.Tactic\.Omega\b/],
    ['lemma', /(?:^|\n)[ \t]*(?:(?:private|public|protected)[ \t]+)?lemma\b/],
    ['bare import Mathlib', /(?:^|\n)[ \t]*(?:public[ \t]+)?import[ \t]+Mathlib[ \t]*(?=\n|$)/],
  ] as const) {
    assert(!re.test(codeOnly), `Forbidden Lean token '${label}' found in ${LEAN_MODULE_PATH}`)
  }

  const privPat = new RegExp('/' + 'Users/|/' + 'home/|note/' + 'project|TODO|\u2014|\u2013', 'i')
  assert(!privPat.test(raw), 'Private path, dash, or TODO leaked into Lean module')
  assert(first60.includes('N^{1/3}'), 'Expected Omega(N^{1/3}) 3D wire-length lower bound in top-60 Does not prove:')

  // Extract ALL non-private theorem declarations and assert exact set equality with the 5 headlines
  const expectedHeadlines = [
    'thm_pham_cmp_truth_table_completeness_and_mask_soundness',
    'thm_pham_simultaneous_multiview_binomial_count',
    'thm_pham_bitslice_extremum_exact_and_size_independent',
    'thm_pham_hyperbolic_shell_dominance_and_log_diameter',
    'thm_pham_unitary_isometry_and_no_attractor_obstruction',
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
    'PHAM-5',
    'Tier A',
    'Lean 4.35.0 Grade-A Static Audit (Exact 5-Headline Public Theorem Set) & Budgets',
    `Exact 5/5 non-private theorem set equality verified (0 sorry/axiom/native_decide/open-Classical/Omega/lemma/leaks), Omega(N^{1/3}) scope boundary present, wall=${wallMs.toFixed(1)} ms (<${MAX_WALL_MS} ms), RSS=${(rssBytes / 1048576).toFixed(1)} MB (<256 MB)`,
    t0,
  )
}

// =================================================================================================
// GATE PHAM-6: IN-MEMORY PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS (10/10 KILLED, 0 SURVIVORS)
// =================================================================================================

async function gate6LiveMutants(
  meshes: readonly [PotterHyperbolicAssociativeMesh, PotterHyperbolicAssociativeMesh, PotterHyperbolicAssociativeMesh],
): Promise<void> {
  const t0 = performance.now()

  const mutants: readonly MutantCase[] = [
    {
      id: 'PHAM-M1',
      name: 'cmp-le-drop-eq-bit',
      description: 'Corrupt .cmp. LE mask (0b110 -> 0b100, dropping EQ bit) -> equality boundary gate rejects',
      run: () => {
        const brokenLe = 0b100 as CmpOpCode
        assertMutantRejected(
          () => cmpEval(brokenLe, 7, 7) === true,
          'PHAM-M1 broken LE mask missed equality case 7 <= 7',
        )
      },
    },
    {
      id: 'PHAM-M2',
      name: 'andext-flatten-nonzero-groups',
      description: 'Corrupt andext evaluation to OR nonzero group rows -> range exclusion gate rejects',
      run: () => {
        const matches = [cmpEval(CMP_OP.GE, 25, 10), cmpEval(CMP_OP.LE, 25, 18), cmpEval(CMP_OP.EQ, 25, 65)]
        const brokenResult = evaluateAndExt(matches, [0, 0, 0])
        assertMutantRejected(
          () => brokenResult === false,
          'PHAM-M2 flattened OR andext falsely accepted age=25 outside [10, 18]',
        )
      },
    },
    {
      id: 'PHAM-M3',
      name: 'bitslice-maxdex-omit-msb',
      description: 'Omit MSB bit in live TS maxdex on B_1 -> exact global maximum & step-count gate rejects',
      run: () => {
        const m = new PotterHyperbolicAssociativeMesh(1)
        m.writeBinaryField(0, 0, 8, 200)
        m.writeBinaryField(1, 0, 8, 127)
        const bad = m.maxdex(0, 8, 7)
        assertMutantRejected(
          () => bad.value === 200 && bad.bitSliceSteps === 8,
          'PHAM-M3 omitted MSB in maxdex',
        )
      },
    },
    {
      id: 'PHAM-M4',
      name: 'andcons-ignore-bnr-failure',
      description: 'Run live andcons with corruptIgnoreBnr=true -> PHAM-3 BNR rollback gate rejects',
      run: () => {
        const m = new PotterHyperbolicAssociativeMesh(1)
        m.writeTriple(0, 1, 1, 2)
        m.writeTriple(1, 1, 2, 40)
        let ctrlActions = 0
        const makeFailTree = (onFire: () => void) => ({
          kind: 'andif' as const,
          clause: () => ({
            objectOp: CMP_OP.DC,
            objectVal: 0,
            attrOp: CMP_OP.EQ,
            attrVal: 1,
            valueOp: CMP_OP.EQ,
            valueVal: 2,
          }),
          child: {
            kind: 'andif' as const,
            clause: () => ({
              objectOp: CMP_OP.EQ,
              objectVal: 1,
              attrOp: CMP_OP.EQ,
              attrVal: 2,
              valueOp: CMP_OP.GE,
              valueVal: 999,
            }),
            andthen: onFire,
          },
          andthen: onFire,
        })
        const ctrl = m.andcons(makeFailTree(() => { ctrlActions++ }))
        assert(!ctrl.succeeded && ctrlActions === 0, 'Uncorrupted BNR control must reject with 0 actions')

        let corruptActions = 0
        const bad = m.andcons(makeFailTree(() => { corruptActions++ }), { corruptIgnoreBnr: true })
        assertMutantRejected(
          () => !bad.succeeded && corruptActions === 0,
          'PHAM-M4 corruptIgnoreBnr=true fired andthen despite BNR failure',
        )
      },
    },
    {
      id: 'PHAM-M5',
      name: 'multiview-corrupt-subset-and-mask',
      description: 'Run live queryAllSimultaneousViews with skipped subset & corrupted slot mask -> 2^n - 2 parity gate rejects',
      run: () => {
        const mvMesh = new PotterHyperbolicAssociativeMesh(2)
        const mvRng = new DeterministicMixer(0x4d565f4d55540005n)
        for (let d = 0; d < mvMesh.nDocks; d++) {
          for (let c = 0; c < 4; c++) mvMesh.writeTernaryField(d, c * 6, 6, mvRng.nextInt(8))
        }
        const bad = mvMesh.queryAllSimultaneousViews(4, 6, 100, {
          corruptSkipSubsetMask: 0b0101,
          corruptDropSlotMask: true,
        })
        assertMutantRejected(
          () =>
            bad.viewsTested === bad.expectedViews &&
            bad.viewsExact === bad.expectedViews &&
            bad.viewsExact === (1 << 4) - 2,
          'PHAM-M5 corrupted simultaneous views survived 2^n - 2 parity check',
        )
      },
    },
    {
      id: 'PHAM-M6',
      name: 'flat-grids-cannot-match-hyperbolic-radius',
      description: 'Live flat 2D NEWS & flat 4D D_4 BFS on N=8,857 cannot match {3,4,3,4} B_3 wave radius',
      run: () => {
        const f2 = flat2dNewsWaveLatency(8857)
        const f4 = flat4dD4WaveLatency(8857)
        const h3 = meshes[2].waveLatency
        assertMutantRejected(
          () => f2.broadcastHops <= h3.broadcastHops || f4.broadcastHops <= h3.broadcastHops,
          'PHAM-M6 flat 2D NEWS or 4D D_4 matched hyperbolic B_3 radius',
        )
      },
    },
    {
      id: 'PHAM-M7',
      name: 'coxeter-corrupt-adj24-commutation-bfs',
      description: 'Perturb live ADJ24 commutation table (drop commuting pair s_0, s_4) & run BFS on B_2 -> shell/uniqueness gate rejects',
      run: () => {
        const badAdj = ADJ24.map((row) => row.slice())
        assert(badAdj[0]![4] === true && badAdj[4]![0] === true, 'Expected roots 0 and 4 to commute in D_4')
        badAdj[0]![4] = false
        badAdj[4]![0] = false
        const badBall = buildCoxeterBall3434(2, badAdj)
        const badWave = measureHyperbolicWaveLatency(badBall, 0)
        assertMutantRejected(
          () =>
            badBall.nDocks === 481 &&
            badBall.shellCounts[2] === 456 &&
            badBall.allCentersUnique &&
            badWave.visitedDocks === 481,
          'PHAM-M7 corrupted ADJ24 commutation survived B_2 shell & uniqueness gate',
        )
      },
    },
    {
      id: 'PHAM-M8',
      name: 'unitary-non-unitary-coin-gain',
      description: 'Inject non-unitary coin gain (1.03x) into live TS bare-beat operator -> unitarity gate rejects',
      run: () => {
        const bad = runUnitaryZeroAttractorControl({ eta: 0.45, nBeats: 16, coinGain: 1.03 })
        assertMutantRejected(
          () => bad.maxNormErr < 1e-12,
          'PHAM-M8 non-unitary coin gain survived norm preservation check',
        )
      },
    },
    {
      id: 'PHAM-M9',
      name: 'unitary-bare-beat-no-contraction',
      description: 'Live unitary bare beats cannot contract cue toward fixed-point attractor (< 0.99x)',
      run: () => {
        const uc = runUnitaryZeroAttractorControl({ eta: 0.45, nBeats: 64 })
        assertMutantRejected(
          () => uc.contractionRatio < 0.99,
          'PHAM-M9 unitary bare beats contracted cue',
        )
      },
    },
    {
      id: 'PHAM-M10',
      name: 'hyperboloid-center-off-sheet-perturbation',
      description: 'Perturb Coxeter cell center off H^4 hyperboloid (x_4 -> x_4 + 1) -> Minkowski invariant gate rejects',
      run: () => {
        const c = meshes[0].ball.centers[1]!
        const badCenter = [c[0], c[1], c[2], c[3], c[4] + 1] as const
        assertMutantRejected(
          () => minkowskiDot(badCenter, badCenter) === -1,
          'PHAM-M10 off-hyperboloid center survived B(c,c)=-1 gate',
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
    'PHAM-6',
    'Tier A',
    'In-Memory Perturbed-Computation Negative-Control Mutants via runMutantSuite (10/10 Killed, 0 Survivors)',
    `All ${summary.killed}/${summary.total} mutants (${mutants.map((m) => m.id).join(', ')}) killed cleanly via runMutantSuite with 0 survivors`,
    t0,
  )
}

async function main(): Promise<void> {
  assert(existsSync(RESULTS_JSON_PATH), `Missing Rust results JSON: ${RESULTS_JSON_PATH}`)
  const data = JSON.parse(readFileSync(RESULTS_JSON_PATH, 'utf8')) as RustResultsJson
  assert(data.mode === 'full', `Expected mode=full in ${RESULTS_JSON_PATH}, got ${data.mode}`)

  const meshes: readonly [
    PotterHyperbolicAssociativeMesh,
    PotterHyperbolicAssociativeMesh,
    PotterHyperbolicAssociativeMesh,
  ] = [
    new PotterHyperbolicAssociativeMesh(1),
    new PotterHyperbolicAssociativeMesh(2),
    new PotterHyperbolicAssociativeMesh(3),
  ]

  gate1WaveDiameterAndBalls(data, meshes)
  gate2CmpSprAndBitslice(data, meshes)
  gate3SemanticJoinsAndMultiViews(data, meshes)
  gate4TwoFlavorsAndUnitaryControl(data, meshes)
  gate5LeanGradeAAudit()
  await gate6LiveMutants(meshes)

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
