#!/usr/bin/env tsx
// Fail-closed cross-verifier for Veil and Tree Dynamics on the 24-Cell.
// Supports --json and --allow-smoke. Runs 7 fail-closed gates and 12 live computational mutants.

import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'
import { assertCuratedRustCargoToml } from '../../code/verify/rust-deps'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const ROOT = resolve(__dirname, '../..')

const ARGS = new Set(process.argv.slice(2))
const JSON_OUT = ARGS.has('--json')
const ALLOW_SMOKE = ARGS.has('--allow-smoke')

const EPS = 1e-12

const REQUIRED_VTD_THEOREMS: readonly string[] = [
  'thm_vtd_interval_synergy_record_collapse_and_diary_vs_controller',
  'thm_vtd_affine_tide_rule_distance_162_and_sudden_recovery',
  'thm_vtd_local_24port_d4_reader_vs_linear_superposition_wall',
  'thm_vtd_five_worlds_same_ending_counterfactual_separation',
  'thm_vtd_sheet_hole_vs_opening_locality_obstruction',
  'thm_vtd_pareto_non_totality_exit_safety_and_counterexample_wisdom',
  'thm_vtd_epistemic_scope_and_qualia_independence_boundary',
]

const ALLOWED_LEAN_AXIOMS: ReadonlySet<string> = new Set([
  'propext',
  'Classical.choice',
  'Quot.sound',
])

const INSCRIBED_16CELL_PAIRS: readonly [number, number][] = [
  [0, 3],
  [1, 2],
  [20, 23],
  [21, 22],
  [4, 7],
  [5, 6],
  [16, 19],
  [17, 18],
  [8, 11],
  [9, 10],
  [12, 15],
  [13, 14],
]

// =================================================================================================
// Report Schema Types
// =================================================================================================

interface GateReport {
  id: string
  name: string
  passed: boolean
  detail: string
  ms: number
}

interface IntervalRegimeRow {
  regime_name: string
  interval_weights: [number, number, number]
  i_x_n_bits: number
  i_y_n_bits: number
  h_n_bits: number
  i_x_y_bits: number
  pair_x_margin_bits: number
  pair_y_margin_bits: number
  parent_xy_margin_bits: number
}

interface SubsetMarginSummary {
  mask: number
  label: string
  slot_count: number
  binding_bits: number
  exterior_bits: number
  margin_bits: number
}

interface PublicRecordDisclosureAudit {
  total_triples_checked: number
  bijection_collisions: number
  exact_inverses_verified: number
  max_abs_signed_charge: number
  max_xy_marginal_diff: number
  multislot_subsets_checked: number
  qualifying_before_count: number
  qualifying_before_labels: string[]
  qualifying_after_count: number
  qualifying_after_labels: string[]
  pair_x_before_margin: number
  pair_x_after_margin: number
  pair_y_before_margin: number
  pair_y_after_margin: number
  parent_xy_before_margin: number
  parent_xy_after_margin: number
  record_z_before_margin: number
  record_z_after_margin: number
  whole_xyz_before_margin: number
  whole_xyz_after_margin: number
  general_bound_rhs_bits: number
  general_bound_satisfied: boolean
  key_subsets_after: SubsetMarginSummary[]
}

interface DiaryVsControllerAudit {
  steps_simulated: number
  diary_27state_bijective: boolean
  controller_27state_bijective: boolean
  max_instantaneous_joint_diff: number
  snapshot_i_xy_z_bits: number
  snapshot_delta_xy_bits: number
  diary_interventional_e_in_bits: number
  diary_causal_shift_rate: number
  diary_delta_causal_xy_bits: number
  controller_interventional_e_in_bits: number
  controller_causal_shift_rate: number
  controller_delta_causal_xy_bits: number
  diary_survives_controller_collapses: boolean
}

interface CausalLaminarityWitnessAudit {
  region_a_nodes: [number, number]
  region_c_nodes: [number, number]
  overlap_node: number
  strictly_overlapping_non_nested: boolean
  region_a_binding_bits: number
  region_a_symmetric_margin_bits: number
  region_a_causal_e_in_bits: number
  region_a_causal_margin_bits: number
  region_c_binding_bits: number
  region_c_symmetric_margin_bits: number
  region_c_causal_e_in_bits: number
  region_c_causal_margin_bits: number
  both_pass_directional_autonomy: boolean
}

interface RecoveryRankRow {
  rank: number
  compatible_rules: number
  known_contexts: number
  optimal_accuracy_numerator_over_729: number
  optimal_accuracy: number
}

interface AssistanceModesAudit {
  redundant_lessons_given: number
  redundant_plateau_rank: number
  redundant_plateau_compatible_rules: number
  redundant_plateau_accuracy: number
  command_outcome_leak_rules_recovered: number
  command_outcome_leak_recovery_rate: number
  oracle_assisted_accuracy: number
  oracle_withdrawn_accuracy: number
  active_teacher_rules_recovered: number
  active_teacher_min_lessons: number
  active_teacher_max_lessons: number
  info_theoretic_trit_lower_bound: number
}

interface BareStreamingBeatRow {
  beat: number
  dipole_dock0_prob: number
  dipole_codeword_fidelity: number
  dipole_participation_ratio: number
  norm_err: number
  linear_superposition_l2_diff: number
}

interface BareLinearStreamingControl {
  lattice_side: number
  lattice_docks: number
  ports_per_dock: number
  beats_simulated: number
  wf4_coin_orthogonality_err: number
  max_unitary_norm_err: number
  max_linear_superposition_diff: number
  initial_dipole_codeword_fidelity: number
  final_dipole_codeword_fidelity: number
  final_dipole_participation_ratio: number
  bare_linear_has_zero_cross_term: boolean
  bare_streaming_disperses_dipole: boolean
  beats: BareStreamingBeatRow[]
  passed: boolean
}

interface LiveObserverAttachmentAudit {
  observer_edge_is_d4_root: boolean
  write_max_charge_error: number
  write_bijective_inverse_exact: boolean
  dock_step_max_charge_error: number
  dock_diary_48port_bijective_exact: boolean
  dock_controller_48port_bijective_exact: boolean
  reader_org_tag_preserved: boolean
  snapshot_delta_before_bits: number
  snapshot_delta_after_bits: number
  diary_dock_e_in_bits: number
  diary_dock_shift_rate: number
  diary_dock_delta_causal_bits: number
  controller_dock_e_in_bits: number
  controller_dock_shift_rate: number
  controller_dock_delta_causal_bits: number
  diary_survives_controller_collapses: boolean
}

interface ConstructiveLocalD4ReaderAudit {
  antipodal_12_dipoles_verified: boolean
  all_forward_chain_hops_are_d4_roots: boolean
  periodic_return_edge_carried_zero_only: boolean
  rules_tested: number
  org_tags_tested: number
  contexts_per_rule: number
  basis_contexts_per_rule: number
  strictly_unseen_contexts_per_rule: number
  total_domain_evaluations: number
  strictly_unseen_evaluations: number
  ingestion_beats_per_rule: number
  max_charge_error: number
  bijectivity_failures: number
  org_tag_beats_checked: number
  org_tag_survival_rate: number
  local_rule_recoveries: number
  local_rule_recovery_rate: number
  domain_context_correct: number
  domain_context_accuracy: number
  strictly_unseen_correct: number
  strictly_unseen_accuracy: number
  domain_eval_uncompute_failures: number
  live_observer_attachment: LiveObserverAttachmentAudit
  passed: boolean
}

interface WorldCounterfactualRow {
  world_name: string
  baseline_shore_arrival: number
  perturb_goal_score: number
  withdraw_help_score: number
  rule_exception_score: number
  request_exit_score: number
  inspect_internal_witness_score: number
}

interface OrganizationProfileRow {
  name: string
  scores_5d: [number, number, number, number, number]
  budget_feasible: boolean
  pareto_maximal_among_budgeted: boolean
}

interface ScalarWeightingWinner {
  weighting_name: string
  weights_5d: [number, number, number, number, number]
  winning_organization: string
  winning_score: number
}

interface VeilExitDepthRow {
  search_horizon_h: number
  protective_exit_reachable: boolean
  captor_exit_reachable: boolean
}

interface VeilAndTreeDynamicsPayload {
  schema_version: string
  mode: string
  deterministic_zero_prng: boolean
  all_checks_passed: boolean
  public_record_collapse_and_diary_controller_audit: {
    regimes: IntervalRegimeRow[]
    disclosure: PublicRecordDisclosureAudit
    diary_vs_controller: DiaryVsControllerAudit
    causal_laminarity_witness: CausalLaminarityWitnessAudit
    passed: boolean
  }
  affine_tide_recovery_and_assistance_audit: {
    total_rules: number
    total_contexts: number
    total_predictions_evaluated: number
    total_unordered_pairs: number
    min_hamming_distance: number
    pairwise_distance_histogram: Record<string, number>
    canonical_seed: number[]
    canonical_basis_answers: number[]
    canonical_example_tide: number
    rank_curve: RecoveryRankRow[]
    cumulative_first_five_gain: number
    final_cliff_jump: number
    all_729_basis_recoveries_exact: number
    assistance_modes: AssistanceModesAudit
    passed: boolean
  }
  local_24port_d4_reader_audit: {
    bare_linear_control: BareLinearStreamingControl
    constructive_local_reader: ConstructiveLocalD4ReaderAudit
    passed: boolean
  }
  five_worlds_same_ending_audit: {
    crossing_scenarios: number
    probe_names: string[]
    worlds: WorldCounterfactualRow[]
    max_baseline_diff: number
    all_five_worlds_distinct: boolean
    apprenticeship_vs_larger_witness_max_behavioral_diff: number
    apprenticeship_vs_larger_witness_internal_diff: number
    passed: boolean
  }
  sheet_hole_vs_opening_audit: {
    grid_size: number
    compared_boundary_sites: number
    puncture_sites: number
    opening_sites: number
    all_32_r1_patches_strictly_isomorphic: boolean
    local_reflex_rules_tested: number
    local_reflex_r1_min_accuracy: number
    local_reflex_r1_max_accuracy: number
    distributed_intact_accuracy: number
    distributed_intact_max_hops: number
    distributed_severed_preserves_all_r1_patches: boolean
    distributed_severed_accuracy: number
    central_map_intact_accuracy: number
    central_map_toggle_sheet_cells_changed: number
    central_map_toggle_flip_rate: number
    passed: boolean
  }
  pareto_orders_exit_safety_audit: {
    dimension_names: string[]
    organizations: OrganizationProfileRow[]
    budgeted_organization_count: number
    budgeted_pareto_front_size: number
    budgeted_unique_summit_exists: boolean
    with_joint_maximum_front_size: number
    with_joint_maximum_unique_summit_exists: boolean
    scalar_weighting_winners: ScalarWeightingWinner[]
    distinct_scalar_winners: number
    episodes_simulated: number
    protective_assisted_accuracy: number
    captor_assisted_accuracy: number
    protective_unassisted_transfer_accuracy: number
    captor_unassisted_transfer_accuracy: number
    veil_exit_sweep: VeilExitDepthRow[]
    protective_exit_reachable_depths: number
    captor_exit_reachable_total_depths: number
    captor_exit_reachable_veiled_depths: number
    wisdom_episodes_paired: number
    success_only_compression_accuracy: number
    always_intervene_accuracy: number
    counterexample_retaining_wisdom_accuracy: number
    passed: boolean
  }
  epistemic_scope_audit: {
    state_space_cardinality: number
    beats_checked: number
    state_time_points_checked: number
    model_a_label: string
    model_b_label: string
    bijectivity_verified_both_models: boolean
    observable_trajectory_discrepancies: number
    qualia_predicate_differing_states: number
    postulate_independence_verified: boolean
    passed: boolean
  }
}

interface VeilAndTreeDynamicsReport {
  payload_sha256: string
  payload: VeilAndTreeDynamicsPayload
}

interface ComparatorTheoremEntry {
  name: string
  module: string
  axioms: string[]
}

interface ComparatorJson {
  theorems: ComparatorTheoremEntry[]
}

interface AssumptionDagModuleEntry {
  module: string
  isLeanModule: boolean
  headlineTheoremCount: number
  axiomUnion: string[]
}

interface AssumptionDagJson {
  modules: AssumptionDagModuleEntry[]
}

// =================================================================================================
// Gate Harness Helpers
// =================================================================================================

const gates: GateReport[] = []
const t0All = performance.now()

async function runGate(
  id: string,
  name: string,
  fn: () => string | Promise<string>,
): Promise<void> {
  const t0 = performance.now()
  try {
    const detail = await fn()
    gates.push({ id, name, passed: true, detail, ms: Number((performance.now() - t0).toFixed(2)) })
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err)
    gates.push({ id, name, passed: false, detail, ms: Number((performance.now() - t0).toFixed(2)) })
  }
}

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) throw new Error(msg)
}

function assertClose(actual: number, expected: number, tol: number, label: string): void {
  if (!Number.isFinite(actual) || !Number.isFinite(expected)) {
    throw new Error(`${label}: non-finite (${actual} vs ${expected})`)
  }
  const diff = Math.abs(actual - expected)
  if (diff > tol) {
    throw new Error(
      `${label}: |${actual} - ${expected}| = ${diff.toExponential(3)} > tol ${tol.toExponential(3)}`,
    )
  }
}

function stripRustComments(src: string): string {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
}

function verifyPayloadSha256(rawJson: string, expectedHex: string, label: string): void {
  assert(/^[0-9a-f]{64}$/.test(expectedHex), `${label}: invalid 64-hex payload_sha256`)
  const lines = rawJson.split('\n')
  const startIdx = lines.findIndex((l) => l === '  "payload": {')
  assert(startIdx >= 0, `${label}: missing canonical "payload": { block`)
  const endIdx = lines.findIndex((l, idx) => idx > startIdx && l === '  },')
  assert(endIdx > startIdx, `${label}: missing closing "  }," for payload block`)
  const inner = lines.slice(startIdx + 1, endIdx).map((l) => {
    assert(l.startsWith('  '), `${label}: unexpected indent inside payload block`)
    return l.slice(2)
  })
  const canonicalPayload = ['{', ...inner, '}', ''].join('\n')
  const computedHex = createHash('sha256').update(canonicalPayload, 'utf8').digest('hex')
  assert(
    computedHex === expectedHex,
    `${label}: recomputed payload SHA-256 ${computedHex} != artifact payload_sha256 ${expectedHex}`,
  )
}

function assertRustReportInvariants(
  report: VeilAndTreeDynamicsReport,
  expectedMode: 'smoke' | 'full',
): void {
  assert(/^[0-9a-f]{64}$/.test(report.payload_sha256), `${expectedMode}: invalid payload_sha256`)
  const p = report.payload
  assert(
    p.schema_version === 'veil-and-tree-dynamics-v1',
    `${expectedMode}: unexpected schema_version=${p.schema_version}`,
  )
  assert(p.mode === expectedMode, `${expectedMode}: expected mode=${expectedMode}, got ${p.mode}`)
  assert(p.deterministic_zero_prng === true, `${expectedMode}: deterministic_zero_prng must be true`)
  assert(p.all_checks_passed === true, `${expectedMode}: all_checks_passed must be true`)

  const a1 = p.public_record_collapse_and_diary_controller_audit
  assert(
    a1.passed &&
      a1.disclosure.multislot_subsets_checked === 57 &&
      a1.disclosure.bijection_collisions === 0 &&
      a1.disclosure.exact_inverses_verified === 27 &&
      a1.disclosure.max_abs_signed_charge === 0 &&
      a1.disclosure.qualifying_before_count === 3 &&
      a1.disclosure.qualifying_after_count === 1 &&
      a1.disclosure.qualifying_after_labels.join(',') === 'XYZ' &&
      a1.disclosure.parent_xy_before_margin > 0.33 &&
      a1.disclosure.parent_xy_after_margin < -0.91 &&
      a1.diary_vs_controller.diary_survives_controller_collapses &&
      Math.abs(a1.diary_vs_controller.diary_interventional_e_in_bits) < 1e-12 &&
      a1.diary_vs_controller.controller_causal_shift_rate === 1.0 &&
      a1.causal_laminarity_witness.strictly_overlapping_non_nested &&
      a1.causal_laminarity_witness.both_pass_directional_autonomy,
    `${expectedMode}: Audit 1 invariant failed`,
  )

  const a2 = p.affine_tide_recovery_and_assistance_audit
  assert(
    a2.passed &&
      a2.total_rules === 729 &&
      a2.total_contexts === 243 &&
      a2.total_predictions_evaluated === 177147 &&
      a2.min_hamming_distance === 162 &&
      a2.pairwise_distance_histogram['162'] === 264627 &&
      a2.pairwise_distance_histogram['243'] === 729 &&
      a2.final_cliff_jump > a2.cumulative_first_five_gain &&
      a2.all_729_basis_recoveries_exact === 729 &&
      a2.assistance_modes.active_teacher_rules_recovered === 729 &&
      a2.assistance_modes.active_teacher_max_lessons === 6,
    `${expectedMode}: Audit 2 invariant failed`,
  )

  const a3 = p.local_24port_d4_reader_audit
  const expectedRules = expectedMode === 'smoke' ? 81 : 729
  const loa = a3.constructive_local_reader.live_observer_attachment
  assert(
    a3.passed &&
      a3.bare_linear_control.passed &&
      a3.bare_linear_control.lattice_docks === 10368 &&
      a3.bare_linear_control.max_linear_superposition_diff < 1e-13 &&
      a3.bare_linear_control.bare_linear_has_zero_cross_term &&
      a3.bare_linear_control.bare_streaming_disperses_dipole &&
      a3.constructive_local_reader.passed &&
      a3.constructive_local_reader.all_forward_chain_hops_are_d4_roots &&
      a3.constructive_local_reader.periodic_return_edge_carried_zero_only &&
      a3.constructive_local_reader.rules_tested === expectedRules &&
      a3.constructive_local_reader.org_tags_tested === 3 &&
      a3.constructive_local_reader.local_rule_recoveries === expectedRules &&
      a3.constructive_local_reader.total_domain_evaluations === expectedRules * 243 &&
      a3.constructive_local_reader.domain_context_correct === expectedRules * 243 &&
      a3.constructive_local_reader.strictly_unseen_evaluations === expectedRules * 237 &&
      a3.constructive_local_reader.strictly_unseen_correct === expectedRules * 237 &&
      a3.constructive_local_reader.domain_eval_uncompute_failures === 0 &&
      a3.constructive_local_reader.max_charge_error === 0 &&
      a3.constructive_local_reader.bijectivity_failures === 0 &&
      a3.constructive_local_reader.org_tag_survival_rate === 1.0 &&
      loa.dock_step_max_charge_error === 0 &&
      loa.dock_diary_48port_bijective_exact &&
      loa.dock_controller_48port_bijective_exact &&
      loa.diary_dock_e_in_bits >= 0 &&
      loa.diary_dock_e_in_bits < 1e-12 &&
      loa.diary_dock_shift_rate === 0.0 &&
      loa.controller_dock_shift_rate === 1.0 &&
      loa.diary_survives_controller_collapses,
    `${expectedMode}: Audit 3 invariant failed`,
  )

  const a4 = p.five_worlds_same_ending_audit
  assert(
    a4.passed &&
      a4.crossing_scenarios === 243 &&
      a4.max_baseline_diff === 0 &&
      a4.all_five_worlds_distinct &&
      a4.apprenticeship_vs_larger_witness_max_behavioral_diff === 0 &&
      Math.abs(a4.apprenticeship_vs_larger_witness_internal_diff - 1.0) < EPS,
    `${expectedMode}: Audit 4 invariant failed`,
  )

  const a5 = p.sheet_hole_vs_opening_audit
  assert(
    a5.passed &&
      a5.grid_size === 12 &&
      a5.compared_boundary_sites === 32 &&
      a5.all_32_r1_patches_strictly_isomorphic &&
      a5.local_reflex_r1_max_accuracy === 0.5 &&
      a5.distributed_intact_accuracy === 1.0 &&
      a5.distributed_severed_accuracy === 0.5 &&
      a5.central_map_intact_accuracy === 1.0 &&
      a5.central_map_toggle_flip_rate === 1.0,
    `${expectedMode}: Audit 5 invariant failed`,
  )

  const a6 = p.pareto_orders_exit_safety_audit
  assert(
    a6.passed &&
      a6.budgeted_organization_count === 7 &&
      a6.budgeted_pareto_front_size === 6 &&
      !a6.budgeted_unique_summit_exists &&
      a6.with_joint_maximum_unique_summit_exists &&
      a6.protective_exit_reachable_depths === 7 &&
      a6.captor_exit_reachable_veiled_depths === 0 &&
      a6.counterexample_retaining_wisdom_accuracy === 1.0 &&
      a6.success_only_compression_accuracy === 0.5,
    `${expectedMode}: Audit 6 invariant failed`,
  )

  const a7 = p.epistemic_scope_audit
  assert(
    a7.passed &&
      a7.state_space_cardinality === 4 &&
      a7.state_time_points_checked === 64 &&
      a7.bijectivity_verified_both_models &&
      a7.observable_trajectory_discrepancies === 0 &&
      a7.qualia_predicate_differing_states === 4 &&
      a7.postulate_independence_verified,
    `${expectedMode}: Audit 7 invariant failed`,
  )
}

// =================================================================================================
// Independent TypeScript Mathematical Cross-Verification Kernels (Zero PRNG)
// =================================================================================================

function dipolePairTs(t: number, unbalanced = false): [number, number] {
  const m = ((t % 3) + 3) % 3
  if (m === 0) return [0, 0]
  if (m === 1) return unbalanced ? [1, 1] : [1, -1]
  return [-1, 1]
}

function slotToCodeTs(v: number): number {
  if (v === 0) return 0
  if (v === 1) return 1
  if (v === -1) return 2
  throw new Error(`Invalid dipole slot value: ${v}`)
}

function entropyFromCountsTs<K>(counts: Map<K, number>, total: number): number {
  if (total <= 0) return 0
  let h = 0
  for (const c of counts.values()) {
    if (c > 0) {
      const p = c / total
      h -= p * Math.log2(p)
    }
  }
  return h
}

function popcount6(mask: number): number {
  let x = mask
  let c = 0
  while (x > 0) {
    c += x & 1
    x >>= 1
  }
  return c
}

function mask6LabelTs(mask: number): string {
  switch (mask) {
    case 0b00_0011:
      return 'X'
    case 0b00_1100:
      return 'Y'
    case 0b11_0000:
      return 'Z'
    case 0b00_1111:
      return 'XY'
    case 0b11_0011:
      return 'XZ'
    case 0b11_1100:
      return 'YZ'
    case 0b11_1111:
      return 'XYZ'
    default:
      return `mask_0b${mask.toString(2).padStart(6, '0')}`
  }
}

function slot6EntropiesTs(rows: ReadonlyArray<{ slots: readonly number[]; w: number }>): number[] {
  let total = 0
  for (const r of rows) total += r.w
  const ent = new Array<number>(64).fill(0)
  for (let mask = 1; mask <= 63; mask++) {
    const counts = new Map<number, number>()
    for (const r of rows) {
      if (r.w === 0) continue
      let key = 0
      for (let bit = 0; bit < 6; bit++) {
        if (((mask >> bit) & 1) === 1) {
          key |= slotToCodeTs(r.slots[bit]!) << (2 * bit)
        }
      }
      counts.set(key, (counts.get(key) ?? 0) + r.w)
    }
    ent[mask] = entropyFromCountsTs(counts, total)
  }
  return ent
}

function evaluateAll57SubsetsTs(ent: readonly number[]): {
  checked: number
  qualifying: SubsetMarginSummary[]
  byMask: Map<number, SubsetMarginSummary>
} {
  let checked = 0
  const qualifying: SubsetMarginSummary[] = []
  const byMask = new Map<number, SubsetMarginSummary>()
  const hTotal = ent[63]!

  for (let mask = 1; mask <= 63; mask++) {
    const count = popcount6(mask)
    if (count < 2) continue
    checked++
    const hA = ent[mask]!
    const hComp = ent[63 ^ mask]!
    const eA = hA + hComp - hTotal
    let bA = Number.POSITIVE_INFINITY
    let sub = (mask - 1) & mask
    while (sub > 0) {
      const other = mask ^ sub
      if (sub < other) {
        const mi = ent[sub]! + ent[other]! - hA
        if (mi < bA) bA = mi
      }
      sub = (sub - 1) & mask
    }
    const margin = bA - eA
    const row: SubsetMarginSummary = {
      mask,
      label: mask6LabelTs(mask),
      slot_count: count,
      binding_bits: bA,
      exterior_bits: eA,
      margin_bits: margin,
    }
    if (margin > EPS) qualifying.push(row)
    byMask.set(mask, row)
  }
  return { checked, qualifying, byMask }
}

type TripleStepFn = (x: number, y: number, z: number) => [number, number, number]

function verify27StateBijectionTs(
  fwd: TripleStepFn,
  inv: TripleStepFn,
): { collisions: number; exactInverses: number } {
  const images = new Set<number>()
  let exactInverses = 0
  for (let x = 0; x < 3; x++) {
    for (let y = 0; y < 3; y++) {
      for (let z = 0; z < 3; z++) {
        const [a, b, c] = fwd(x, y, z)
        images.add(a * 9 + b * 3 + c)
        const [rx, ry, rz] = inv(a, b, c)
        if (rx === x && ry === y && rz === z) exactInverses++
      }
    }
  }
  return { collisions: 27 - images.size, exactInverses }
}

function computeInterventionalEInAndShiftTs(
  xyDist: Map<number, number>,
  zMarginal: readonly [number, number, number],
  stepFn: TripleStepFn,
): { eIn: number; shiftRate: number } {
  const cXy = new Map<number, number>()
  const cNextXy = new Map<number, number>()
  const cZXy = new Map<number, number>()
  const cAll = new Map<number, number>()
  let total = 0
  let mismatchWeight = 0
  let shiftedWeight = 0

  for (const [xyKey, wXy] of xyDist.entries()) {
    const x = Math.floor(xyKey / 3)
    const y = xyKey % 3
    const naturalZ = (y + 3 - x) % 3
    const [baseXn, baseYn] = stepFn(x, y, naturalZ)
    for (let zDo = 0; zDo < 3; zDo++) {
      const wZ = zMarginal[zDo]!
      if (wZ === 0) continue
      const w = wXy * wZ
      const [xn, yn] = stepFn(x, y, zDo)
      const kXy = x * 3 + y
      const kNextXy = ((xn * 3 + yn) * 3 + x) * 3 + y
      const kZXy = (zDo * 3 + x) * 3 + y
      const kAll = (((xn * 3 + yn) * 3 + zDo) * 3 + x) * 3 + y
      cXy.set(kXy, (cXy.get(kXy) ?? 0) + w)
      cNextXy.set(kNextXy, (cNextXy.get(kNextXy) ?? 0) + w)
      cZXy.set(kZXy, (cZXy.get(kZXy) ?? 0) + w)
      cAll.set(kAll, (cAll.get(kAll) ?? 0) + w)
      total += w
      if (zDo !== naturalZ) {
        mismatchWeight += w
        if (xn !== baseXn || yn !== baseYn) shiftedWeight += w
      }
    }
  }

  const hXy = entropyFromCountsTs(cXy, total)
  const hNextXy = entropyFromCountsTs(cNextXy, total)
  const hZXy = entropyFromCountsTs(cZXy, total)
  const hAll = entropyFromCountsTs(cAll, total)
  const eIn = Math.max(0, hNextXy + hZXy - hAll - hXy)
  const shiftRate = mismatchWeight > 0 ? shiftedWeight / mismatchWeight : 0
  return { eIn, shiftRate }
}

const diaryStepTs: TripleStepFn = (x, y, z) => [(x + 1) % 3, (y + 1) % 3, z]
const diaryStepInvTs: TripleStepFn = (x, y, z) => [(x + 2) % 3, (y + 2) % 3, z]
const controllerStepTs: TripleStepFn = (x, y, z) => {
  const xNext = (x + 1) % 3
  const yNext = (xNext + z) % 3
  const zNext = (y + 3 - x) % 3
  return [xNext, yNext, zNext]
}
const controllerStepInvTs: TripleStepFn = (xNext, yNext, zNext) => {
  const x = (xNext + 2) % 3
  const z = (yNext + 3 - xNext) % 3
  const y = (x + zNext) % 3
  return [x, y, z]
}

function auditPublicRecordAndDiaryTs(opts?: {
  corruptWriteZero?: boolean
  leakFeedbackToDiary?: boolean
}) {
  const evalRegime = (name: string, weights: [number, number, number]): IntervalRegimeRow => {
    const rows: Array<{ slots: readonly number[]; w: number }> = []
    const xnC = new Map<number, number>()
    const ynC = new Map<number, number>()
    const xC = new Map<number, number>()
    const yC = new Map<number, number>()
    const nC = new Map<number, number>()
    const xyC = new Map<number, number>()
    let total = 0
    for (let x = 0; x < 3; x++) {
      for (let n = 0; n < 3; n++) {
        const w = weights[n]!
        if (w === 0) continue
        const y = (x + n) % 3
        const [x0, x1] = dipolePairTs(x)
        const [y0, y1] = dipolePairTs(y)
        rows.push({ slots: [x0, x1, y0, y1, 0, 0], w })
        xnC.set(x * 3 + n, (xnC.get(x * 3 + n) ?? 0) + w)
        ynC.set(y * 3 + n, (ynC.get(y * 3 + n) ?? 0) + w)
        xC.set(x, (xC.get(x) ?? 0) + w)
        yC.set(y, (yC.get(y) ?? 0) + w)
        nC.set(n, (nC.get(n) ?? 0) + w)
        xyC.set(x * 3 + y, (xyC.get(x * 3 + y) ?? 0) + w)
        total += w
      }
    }
    const hX = entropyFromCountsTs(xC, total)
    const hY = entropyFromCountsTs(yC, total)
    const hN = entropyFromCountsTs(nC, total)
    const hXn = entropyFromCountsTs(xnC, total)
    const hYn = entropyFromCountsTs(ynC, total)
    const hXy = entropyFromCountsTs(xyC, total)
    const ent = slot6EntropiesTs(rows)
    const { byMask } = evaluateAll57SubsetsTs(ent)
    return {
      regime_name: name,
      interval_weights: weights,
      i_x_n_bits: hX + hN - hXn,
      i_y_n_bits: hY + hN - hYn,
      h_n_bits: hN,
      i_x_y_bits: hX + hY - hXy,
      pair_x_margin_bits: byMask.get(0b00_0011)!.margin_bits,
      pair_y_margin_bits: byMask.get(0b00_1100)!.margin_bits,
      parent_xy_margin_bits: byMask.get(0b00_1111)!.margin_bits,
    }
  }

  const regimes: IntervalRegimeRow[] = [
    evalRegime('independent_uniform_n', [2, 2, 2]),
    evalRegime('partially_linked_4_1_1', [4, 1, 1]),
    evalRegime('exact_copies_n_zero', [6, 0, 0]),
  ]

  const discloseFwd: TripleStepFn = opts?.corruptWriteZero
    ? (x, y, _z) => [x, y, 0]
    : (x, y, z) => [x, y, (z + y + 3 - x) % 3]
  const discloseInv: TripleStepFn = (x, y, z) => [x, y, (z + x + 3 - y) % 3]

  const { collisions, exactInverses } = verify27StateBijectionTs(discloseFwd, discloseInv)
  let maxAbsCharge = 0
  for (let x = 0; x < 3; x++) {
    for (let y = 0; y < 3; y++) {
      for (let z = 0; z < 3; z++) {
        const [x2, y2, z2] = discloseFwd(x, y, z)
        const [x0, x1] = dipolePairTs(x2)
        const [y0, y1] = dipolePairTs(y2)
        const [z0, z1] = dipolePairTs(z2)
        const q = Math.abs(x0 + x1 + y0 + y1 + z0 + z1)
        if (q > maxAbsCharge) maxAbsCharge = q
      }
    }
  }

  const weights411: [number, number, number] = [4, 1, 1]
  const rowsBefore: Array<{ slots: readonly number[]; w: number }> = []
  const rowsAfter: Array<{ slots: readonly number[]; w: number }> = []
  const xyBefore = new Map<string, number>()
  const xyAfter = new Map<string, number>()

  for (let x = 0; x < 3; x++) {
    for (let n = 0; n < 3; n++) {
      const w = weights411[n]!
      const y = (x + n) % 3
      const [x0, x1] = dipolePairTs(x)
      const [y0, y1] = dipolePairTs(y)
      rowsBefore.push({ slots: [x0, x1, y0, y1, 0, 0], w })
      const kb = `${x0},${x1},${y0},${y1}`
      xyBefore.set(kb, (xyBefore.get(kb) ?? 0) + w)

      const [xa, ya, za] = discloseFwd(x, y, 0)
      const [xa0, xa1] = dipolePairTs(xa)
      const [ya0, ya1] = dipolePairTs(ya)
      const [za0, za1] = dipolePairTs(za)
      rowsAfter.push({ slots: [xa0, xa1, ya0, ya1, za0, za1], w })
      const ka = `${xa0},${xa1},${ya0},${ya1}`
      xyAfter.set(ka, (xyAfter.get(ka) ?? 0) + w)
    }
  }

  let maxXyMarginalDiff = 0
  for (const [k, wb] of xyBefore.entries()) {
    const wa = xyAfter.get(k) ?? 0
    maxXyMarginalDiff = Math.max(maxXyMarginalDiff, Math.abs(wb - wa) / 18)
  }

  const entBefore = slot6EntropiesTs(rowsBefore)
  const entAfter = slot6EntropiesTs(rowsAfter)
  const before57 = evaluateAll57SubsetsTs(entBefore)
  const after57 = evaluateAll57SubsetsTs(entAfter)

  const leakedR = entAfter[0b00_1111]! + entAfter[0b11_0000]! - entAfter[0b11_1111]!
  const generalBoundRhs = before57.byMask.get(0b00_1111)!.binding_bits - leakedR

  // Diary vs Controller (24 steps)
  const activeDiaryStep: TripleStepFn = opts?.leakFeedbackToDiary
    ? controllerStepTs
    : diaryStepTs
  const dBij = verify27StateBijectionTs(activeDiaryStep, diaryStepInvTs)
  const cBij = verify27StateBijectionTs(controllerStepTs, controllerStepInvTs)

  const diaryEns: Array<{ s: [number, number, number]; w: number }> = []
  const ctrlEns: Array<{ s: [number, number, number]; w: number }> = []
  for (let x = 0; x < 3; x++) {
    for (let n = 0; n < 3; n++) {
      const y = (x + n) % 3
      diaryEns.push({ s: [x, y, n], w: weights411[n]! })
      ctrlEns.push({ s: [x, y, n], w: weights411[n]! })
    }
  }

  let maxJointDiff = 0
  for (let step = 0; step <= 24; step++) {
    const dDist = new Map<number, number>()
    const cDist = new Map<number, number>()
    for (const item of diaryEns) {
      const k = item.s[0] * 9 + item.s[1] * 3 + item.s[2]
      dDist.set(k, (dDist.get(k) ?? 0) + item.w)
    }
    for (const item of ctrlEns) {
      const k = item.s[0] * 9 + item.s[1] * 3 + item.s[2]
      cDist.set(k, (cDist.get(k) ?? 0) + item.w)
    }
    for (let k = 0; k < 27; k++) {
      maxJointDiff = Math.max(maxJointDiff, Math.abs((dDist.get(k) ?? 0) - (cDist.get(k) ?? 0)) / 18)
    }
    if (step < 24) {
      for (const item of diaryEns) item.s = activeDiaryStep(item.s[0], item.s[1], item.s[2])
      for (const item of ctrlEns) item.s = controllerStepTs(item.s[0], item.s[1], item.s[2])
    }
  }

  const xySnap = new Map<number, number>()
  for (const item of diaryEns) {
    const k = item.s[0] * 3 + item.s[1]
    xySnap.set(k, (xySnap.get(k) ?? 0) + item.w)
  }
  const diaryInt = computeInterventionalEInAndShiftTs(xySnap, weights411, activeDiaryStep)
  const ctrlInt = computeInterventionalEInAndShiftTs(xySnap, weights411, controllerStepTs)
  const bXy = after57.byMask.get(0b00_1111)!.binding_bits
  const diaryDeltaCausal = bXy - diaryInt.eIn
  const ctrlDeltaCausal = bXy - ctrlInt.eIn

  // 3-node directed (non-bijective broadcast-copy) non-laminar witness
  // True stationary 3-cycle of nodeStep: {(k, (k + 1) % 3, k) : k in Z/3Z}
  const nodeStep: TripleStepFn = (_s0, s1, _s2) => [s1, (s1 + 1) % 3, s1]
  const nodeStepC: TripleStepFn = (s1, s2, s0) => {
    const [n0, n1, n2] = nodeStep(s0, s1, s2)
    return [n1, n2, n0]
  }
  const c0 = new Map<number, number>()
  const c1 = new Map<number, number>()
  const c2 = new Map<number, number>()
  const c01 = new Map<number, number>()
  const c12 = new Map<number, number>()
  const c012 = new Map<number, number>()
  for (let k = 0; k < 3; k++) {
    const s0 = k
    const s1 = (k + 1) % 3
    const s2 = k
    c0.set(s0, (c0.get(s0) ?? 0) + 1)
    c1.set(s1, (c1.get(s1) ?? 0) + 1)
    c2.set(s2, (c2.get(s2) ?? 0) + 1)
    c01.set(s0 * 3 + s1, (c01.get(s0 * 3 + s1) ?? 0) + 1)
    c12.set(s1 * 3 + s2, (c12.get(s1 * 3 + s2) ?? 0) + 1)
    c012.set(s0 * 9 + s1 * 3 + s2, (c012.get(s0 * 9 + s1 * 3 + s2) ?? 0) + 1)
  }
  const next012 = new Map<number, number>()
  for (const [key, w] of c012.entries()) {
    const s0 = Math.floor(key / 9)
    const s1 = Math.floor(key / 3) % 3
    const s2 = key % 3
    const [n0, n1, n2] = nodeStep(s0, s1, s2)
    const nk = n0 * 9 + n1 * 3 + n2
    next012.set(nk, (next012.get(nk) ?? 0) + w)
  }
  assert(
    next012.size === c012.size && [...c012.entries()].every(([k, v]) => next012.get(k) === v),
    '3-node directed fork ensemble must be strictly stationary under nodeStep',
  )
  const h0 = entropyFromCountsTs(c0, 3)
  const h1 = entropyFromCountsTs(c1, 3)
  const h2 = entropyFromCountsTs(c2, 3)
  const h01 = entropyFromCountsTs(c01, 3)
  const h12 = entropyFromCountsTs(c12, 3)
  const h012 = entropyFromCountsTs(c012, 3)
  const bA = h0 + h1 - h01
  const eSymA = h01 + h2 - h012
  const deltaSymA = bA - eSymA
  const bC = h1 + h2 - h12
  const eSymC = h12 + h0 - h012
  const deltaSymC = bC - eSymC
  const eInA = computeInterventionalEInAndShiftTs(c01, [1, 1, 1], nodeStep).eIn
  const eInC = computeInterventionalEInAndShiftTs(c12, [1, 1, 1], nodeStepC).eIn

  return {
    regimes,
    collisions,
    exactInverses,
    maxAbsCharge,
    maxXyMarginalDiff,
    before57,
    after57,
    leakedR,
    generalBoundRhs,
    diaryBijective: dBij.collisions === 0 && dBij.exactInverses === 27,
    ctrlBijective: cBij.collisions === 0 && cBij.exactInverses === 27,
    maxJointDiff,
    diaryEIn: diaryInt.eIn,
    diaryShift: diaryInt.shiftRate,
    diaryDeltaCausal,
    ctrlEIn: ctrlInt.eIn,
    ctrlShift: ctrlInt.shiftRate,
    ctrlDeltaCausal,
    laminarity: {
      bA,
      bC,
      eInA,
      eInC,
      deltaCausalA: bA - eInA,
      deltaCausalC: bC - eInC,
      deltaSymA,
      deltaSymC,
    },
  }
}

function ruleFromIndexTs(idx: number): [number, number, number, number, number, number] {
  let x = idx
  const d: [number, number, number, number, number, number] = [0, 0, 0, 0, 0, 0]
  for (let i = 0; i < 6; i++) {
    d[i] = x % 3
    x = Math.floor(x / 3)
  }
  return d
}

function indexFromRuleTs(d: readonly number[]): number {
  let acc = 0
  let p = 1
  for (let i = 0; i < 6; i++) {
    acc += d[i]! * p
    p *= 3
  }
  return acc
}

function contextFromIndexTs(idx: number): [number, number, number, number, number] {
  let x = idx
  const c: [number, number, number, number, number] = [0, 0, 0, 0, 0]
  for (let i = 0; i < 5; i++) {
    c[i] = x % 3
    x = Math.floor(x / 3)
  }
  return c
}

function evalAffineTideTs(d: readonly number[], ctx: readonly number[]): number {
  return (
    (d[0]! +
      d[1]! * ctx[0]! +
      d[2]! * ctx[1]! +
      d[3]! * ctx[2]! +
      d[4]! * ctx[3]! +
      d[5]! * ctx[4]!) %
    3
  )
}

function optimalBayesAccuracyTs(
  compatRules: readonly number[],
  allPreds: Uint8Array,
): { knownContexts: number; accuracy: number } {
  const n = compatRules.length
  let known = 0
  let sumBest = 0
  for (let c = 0; c < 243; c++) {
    let c0 = 0
    let c1 = 0
    let c2 = 0
    for (let i = 0; i < n; i++) {
      const v = allPreds[compatRules[i]! * 243 + c]!
      if (v === 0) c0++
      else if (v === 1) c1++
      else c2++
    }
    const best = c0 >= c1 ? (c0 >= c2 ? c0 : c2) : c1 >= c2 ? c1 : c2
    if (best === n) known++
    sumBest += best
  }
  return { knownContexts: known, accuracy: sumBest / (243 * n) }
}

function auditAffineTideTs(opts?: {
  corruptRuleOneEntry?: boolean
  redundantSixthLesson?: boolean
}) {
  const allRules = Array.from({ length: 729 }, (_, i) => ruleFromIndexTs(i))
  const allCtxs = Array.from({ length: 243 }, (_, i) => contextFromIndexTs(i))
  const allPreds = new Uint8Array(729 * 243)

  for (let r = 0; r < 729; r++) {
    const rule = allRules[r]!
    const off = r * 243
    for (let c = 0; c < 243; c++) {
      allPreds[off + c] = evalAffineTideTs(rule, allCtxs[c]!)
    }
  }
  if (opts?.corruptRuleOneEntry) {
    // Flip a single prediction entry in rule 1 so it departs from RM_3(1,5) minimum distance 162
    allPreds[243] = (allPreds[243]! + 1) % 3
  }

  let minDist = 999
  const distHist = new Map<number, number>()
  let totalPairs = 0
  for (let i = 0; i < 729; i++) {
    const offI = i * 243
    for (let j = i + 1; j < 729; j++) {
      const offJ = j * 243
      let d = 0
      for (let k = 0; k < 243; k++) {
        if (allPreds[offI + k] !== allPreds[offJ + k]) d++
      }
      if (d < minDist) minDist = d
      distHist.set(d, (distHist.get(d) ?? 0) + 1)
      totalPairs++
    }
  }

  const canonicalSeed = [1, 2, 0, 1, 0, 2]
  const canonicalIdx = indexFromRuleTs(canonicalSeed)
  const basisCtxIndices = opts?.redundantSixthLesson
    ? [0, 1, 3, 9, 27, 2]
    : [0, 1, 3, 9, 27, 81]
  const canonicalBasisAnswers = basisCtxIndices.map((ci) => allPreds[canonicalIdx * 243 + ci]!)
  const canonicalExampleTide = evalAffineTideTs(canonicalSeed, [1, 0, 1, 1, 2])

  const rankCurve: RecoveryRankRow[] = []
  let compat = Array.from({ length: 729 }, (_, i) => i)
  for (let rank = 0; rank <= 6; rank++) {
    const { knownContexts, accuracy } = optimalBayesAccuracyTs(compat, allPreds)
    rankCurve.push({
      rank,
      compatible_rules: compat.length,
      known_contexts: knownContexts,
      optimal_accuracy_numerator_over_729: Math.round(accuracy * 729),
      optimal_accuracy: accuracy,
    })
    if (rank < 6) {
      const ci = basisCtxIndices[rank]!
      const ans = canonicalBasisAnswers[rank]!
      compat = compat.filter((r) => allPreds[r * 243 + ci] === ans)
    }
  }

  const cumulativeFirstFiveGain = rankCurve[5]!.optimal_accuracy - rankCurve[0]!.optimal_accuracy
  const finalCliffJump = rankCurve[6]!.optimal_accuracy - rankCurve[5]!.optimal_accuracy

  let all729BasisRecoveries = 0
  for (let r = 0; r < 729; r++) {
    const off = r * 243
    const y0 = allPreds[off + basisCtxIndices[0]!]!
    let ok = y0 === allRules[r]![0]!
    for (let j = 1; j < 6 && ok; j++) {
      const dj = (allPreds[off + basisCtxIndices[j]!]! + 3 - y0) % 3
      if (dj !== allRules[r]![j]!) ok = false
    }
    if (ok) all729BasisRecoveries++
  }

  // Assistance Mode 1: Redundant plateau (12 lessons in {0, 1, 2})
  const redundantContexts = [0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2]
  let plateauCompat = Array.from({ length: 729 }, (_, i) => i)
  for (const ci of redundantContexts) {
    const ans = allPreds[canonicalIdx * 243 + ci]!
    plateauCompat = plateauCompat.filter((r) => allPreds[r * 243 + ci] === ans)
  }
  const plateauRes = optimalBayesAccuracyTs(plateauCompat, allPreds)
  const plateauRankMap: Record<number, number> = { 0: 0, 1: 1, 3: 2, 9: 3, 27: 4, 81: 5, 243: 6 }
  const plateauRank = plateauRankMap[plateauRes.knownContexts] ?? 0

  // Assistance Mode 2: Command-outcome leak
  let leakRecovered = 0
  for (let r = 0; r < 729; r++) {
    const off = r * 243
    const inferred = [0, 0, 0, 0, 0, 0]
    for (let k = 0; k < 6; k++) {
      const goal = k % 3
      const trueF = allPreds[off + basisCtxIndices[k]!]!
      const cmdU = (goal + 3 - trueF) % 3
      inferred[k] = (goal + 3 - cmdU) % 3
    }
    let ok = inferred[0] === allRules[r]![0]
    for (let j = 1; j < 6 && ok; j++) {
      if ((inferred[j]! + 3 - inferred[0]!) % 3 !== allRules[r]![j]) ok = false
    }
    if (ok) leakRecovered++
  }

  // Assistance Mode 3: Oracle dependence
  let oracleAssisted = 0
  let oracleWithdrawn = 0
  for (let c = 0; c < 243; c++) {
    const goal = c % 3
    const trueF = allPreds[canonicalIdx * 243 + c]!
    const oracleU = (goal + 3 - trueF) % 3
    if ((trueF + oracleU) % 3 === goal) oracleAssisted++
    if ((trueF + goal) % 3 === goal) oracleWithdrawn++
  }

  // Assistance Mode 4: Active method teacher (all 729 rules)
  let activeRecovered = 0
  let activeMin = 999
  let activeMax = 0
  for (let r = 0; r < 729; r++) {
    let cset = Array.from({ length: 729 }, (_, i) => i)
    let lessons = 0
    while (cset.length > 1) {
      const targetThird = cset.length / 3
      let chosen = -1
      for (let c = 0; c < 243; c++) {
        let k0 = 0
        let k1 = 0
        let k2 = 0
        for (let idx = 0; idx < cset.length; idx++) {
          const v = allPreds[cset[idx]! * 243 + c]!
          if (v === 0) k0++
          else if (v === 1) k1++
          else k2++
        }
        if (k0 === targetThird && k1 === targetThird && k2 === targetThird) {
          chosen = c
          break
        }
      }
      if (chosen < 0) break
      const ans = allPreds[r * 243 + chosen]!
      cset = cset.filter((cand) => allPreds[cand * 243 + chosen] === ans)
      lessons++
    }
    if (cset.length === 1 && cset[0] === r) activeRecovered++
    if (lessons < activeMin) activeMin = lessons
    if (lessons > activeMax) activeMax = lessons
  }

  return {
    totalPairs,
    minDist,
    distHist,
    canonicalBasisAnswers,
    canonicalExampleTide,
    rankCurve,
    cumulativeFirstFiveGain,
    finalCliffJump,
    all729BasisRecoveries,
    plateauRank,
    plateauCompatLen: plateauCompat.length,
    plateauAcc: plateauRes.accuracy,
    leakRecovered,
    oracleAssistedAcc: oracleAssisted / 243,
    oracleWithdrawnAcc: oracleWithdrawn / 243,
    activeRecovered,
    activeMin,
    activeMax,
  }
}

function buildD4Roots24Ts(): [number, number, number, number][] {
  const roots: [number, number, number, number][] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [-1, 1]) {
        for (const sj of [-1, 1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[i] = si
          v[j] = sj
          roots.push(v)
        }
      }
    }
  }
  return roots
}

function dot4Ts(
  a: readonly [number, number, number, number],
  b: readonly [number, number, number, number],
): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

function runBareLinearWf4ControlTs(opts?: { nonlinearPerturb?: number }) {
  const side = 12
  const ports = 24
  const nBeats = 5
  const roots = buildD4Roots24Ts()

  // Exact 24x24 W(F_4) orthogonal coin
  const coinNum: number[][] = Array.from({ length: 24 }, () => new Array<number>(24).fill(0))
  for (let i = 0; i < 24; i++) {
    for (let j = 0; j < 24; j++) {
      const d = dot4Ts(roots[i]!, roots[j]!)
      coinNum[i]![j] = d === 2 ? -1 : d === 1 ? -2 : d === 0 ? 3 : d === -1 ? 2 : -5
    }
  }
  let orthErrSq = 0
  for (let i = 0; i < 24; i++) {
    for (let j = 0; j < 24; j++) {
      let s = 0
      for (let r = 0; r < 24; r++) s += (coinNum[r]![i]! / 12) * (coinNum[r]![j]! / 12)
      const diff = s - (i === j ? 1 : 0)
      orthErrSq += diff * diff
    }
  }
  const coinOrthErr = Math.sqrt(orthErrSq)

  // Even-sum D_4 sublattice of (Z/12Z)^4 -> 10,368 docks
  const totalGrid = side * side * side * side
  const coordToId = new Int32Array(totalGrid).fill(-1)
  const siteCoords: Array<[number, number, number, number]> = []
  for (let x0 = 0; x0 < side; x0++) {
    for (let x1 = 0; x1 < side; x1++) {
      for (let x2 = 0; x2 < side; x2++) {
        for (let x3 = 0; x3 < side; x3++) {
          if (((x0 + x1 + x2 + x3) & 1) === 0) {
            const id = siteCoords.length
            siteCoords.push([x0, x1, x2, x3])
            coordToId[((x0 * side + x1) * side + x2) * side + x3] = id
          }
        }
      }
    }
  }
  const nDocks = siteCoords.length
  const neighbors = new Int32Array(nDocks * ports)
  for (let d = 0; d < nDocks; d++) {
    const c = siteCoords[d]!
    const base = d * ports
    for (let p = 0; p < ports; p++) {
      const r = roots[p]!
      const n0 = (c[0] + r[0] + side) % side
      const n1 = (c[1] + r[1] + side) % side
      const n2 = (c[2] + r[2] + side) % side
      const n3 = (c[3] + r[3] + side) % side
      neighbors[base + p] = coordToId[((n0 * side + n1) * side + n2) * side + n3]!
    }
  }

  let psiM = new Float64Array(nDocks * ports)
  let psiS = new Float64Array(nDocks * ports)
  const memTrits = [1, 2, 1, 2]
  const sigTrits = [2, 1, 1, 0]
  let mNormSq = 0
  let sNormSq = 0
  for (let k = 0; k < 4; k++) {
    const [pPos, pNeg] = INSCRIBED_16CELL_PAIRS[k]!
    const [v0, v1] = dipolePairTs(memTrits[k]!)
    psiM[pPos] = v0
    psiM[pNeg] = v1
    mNormSq += v0 * v0 + v1 * v1

    const [qPos, qNeg] = INSCRIBED_16CELL_PAIRS[4 + k]!
    const [u0, u1] = dipolePairTs(sigTrits[k]!)
    psiS[qPos] = u0
    psiS[qNeg] = u1
    sNormSq += u0 * u0 + u1 * u1
  }
  const mInv = 1 / Math.sqrt(mNormSq)
  const sInv = 1 / Math.sqrt(sNormSq)
  for (let p = 0; p < ports; p++) {
    psiM[p] = psiM[p]! * mInv
    psiS[p] = psiS[p]! * sInv
  }
  let psiSum = new Float64Array(nDocks * ports)
  for (let p = 0; p < ports; p++) psiSum[p] = psiM[p]! + psiS[p]!
  const psiMInit = psiM.slice(0, ports)

  const nlEps = opts?.nonlinearPerturb ?? 0
  const stepUnitary = (state: Float64Array): Float64Array => {
    const next = new Float64Array(nDocks * ports)
    for (let d = 0; d < nDocks; d++) {
      const base = d * ports
      let active = false
      for (let b = 0; b < ports; b++) {
        if (state[base + b] !== 0) {
          active = true
          break
        }
      }
      if (!active) continue
      for (let a = 0; a < ports; a++) {
        const row = coinNum[a]!
        let acc = 0
        for (let b = 0; b < ports; b++) {
          const val = state[base + b]!
          acc += val * row[b]!
          if (nlEps !== 0) acc += nlEps * val * val * val
        }
        const scaled = acc / 12
        if (scaled !== 0) {
          const nd = neighbors[base + a]!
          next[nd * ports + a] = scaled
        }
      }
    }
    return next
  }

  const beats: BareStreamingBeatRow[] = []
  let maxNormErr = 0
  let maxSupDiff = 0
  for (let beat = 0; beat <= nBeats; beat++) {
    let normSq = 0
    let normComp = 0
    let ov = 0
    let sumP2 = 0
    let dock0Prob = 0
    let supDiffSq = 0
    for (let d = 0; d < nDocks; d++) {
      const base = d * ports
      let dp = 0
      for (let p = 0; p < ports; p++) {
        const idx = base + p
        const vmVal = psiM[idx]!
        const n2 = vmVal * vmVal
        dp += n2
        if (d === 0) ov += psiMInit[p]! * vmVal
        const diff = psiSum[idx]! - (vmVal + psiS[idx]!)
        supDiffSq += diff * diff
      }
      if (d === 0) dock0Prob = dp
      if (dp > 0) {
        const y = dp - normComp
        const t = normSq + y
        normComp = t - normSq - y
        normSq = t
        sumP2 += dp * dp
      }
    }
    const normErr = Math.abs(normSq - 1)
    const supDiff = Math.sqrt(supDiffSq)
    const pr = sumP2 > 0 ? 1 / sumP2 : 0
    if (normErr > maxNormErr) maxNormErr = normErr
    if (supDiff > maxSupDiff) maxSupDiff = supDiff
    beats.push({
      beat,
      dipole_dock0_prob: dock0Prob,
      dipole_codeword_fidelity: ov * ov,
      dipole_participation_ratio: pr,
      norm_err: normErr,
      linear_superposition_l2_diff: supDiff,
    })
    if (beat < nBeats) {
      psiM = stepUnitary(psiM)
      psiS = stepUnitary(psiS)
      psiSum = stepUnitary(psiSum)
    }
  }
  return { nDocks, coinOrthErr, maxNormErr, maxSupDiff, beats }
}

function dockChargeErrorTs(dipoles: readonly number[], unbalanced = false): number {
  const ports = new Int8Array(24)
  for (let k = 0; k < 12; k++) {
    const [p0, p1] = dipolePairTs(dipoles[k]!, unbalanced)
    const [idxPos, idxNeg] = INSCRIBED_16CELL_PAIRS[k]!
    ports[idxPos] = p0
    ports[idxNeg] = p1
  }
  let total = 0
  for (let i = 0; i < 24; i++) total += ports[i]!
  let err = Math.abs(total)
  for (const [p, q] of INSCRIBED_16CELL_PAIRS) {
    err = Math.max(err, Math.abs(ports[p]! + ports[q]!))
  }
  return err
}

function makeDockTs(orgTag: number): number[] {
  const d = [0, 0, 0, 0, 0, 0, orgTag % 3, 0, 0, 0, 0, 0]
  return d
}

function dockPhaseTs(d: readonly number[]): number {
  return d[9]! + 3 * d[10]!
}

function setDockPhaseTs(d: number[], p: number): void {
  const m = ((p % 9) + 9) % 9
  d[9] = m % 3
  d[10] = Math.floor(m / 3)
}

function chainBeatFwdTs(chain: number[][], corruptOrgTag = false): number {
  // Dock 0 (sender)
  const s = dockPhaseTs(chain[0]!)
  if (s < 6) {
    const tmp = chain[0]![s]!
    chain[0]![s] = chain[0]![7]!
    chain[0]![7] = tmp
  }
  setDockPhaseTs(chain[0]!, (s + 1) % 9)
  // Dock 2 (reader)
  const p = dockPhaseTs(chain[2]!)
  const cue = chain[2]![7]!
  if (p === 2) {
    chain[2]![0] = (chain[2]![0]! + cue) % 3
  } else if (p >= 3 && p <= 7) {
    const j = p - 2
    const d0 = chain[2]![0]!
    chain[2]![j] = (chain[2]![j]! + cue + 2 * d0) % 3
  }
  if (corruptOrgTag && p === 2) {
    chain[2]![6] = (chain[2]![6]! + 1) % 3
  }
  setDockPhaseTs(chain[2]!, (p + 1) % 9)
  // Dock 3 (wake_sink)
  const w = dockPhaseTs(chain[3]!)
  if (w >= 3 && w <= 8) {
    const tmp = chain[3]![w - 3]!
    chain[3]![w - 3] = chain[3]![7]!
    chain[3]![7] = tmp
  }
  setDockPhaseTs(chain[3]!, (w + 1) % 9)
  // 1-hop nearest-neighbor transport
  const c0 = chain[0]![7]!
  const c1 = chain[1]![7]!
  const c2 = chain[2]![7]!
  const c3 = chain[3]![7]!
  chain[0]![7] = c3
  chain[1]![7] = c0
  chain[2]![7] = c1
  chain[3]![7] = c2
  return c3
}

function chainBeatInvTs(chain: number[][]): void {
  const c0 = chain[0]![7]!
  const c1 = chain[1]![7]!
  const c2 = chain[2]![7]!
  const c3 = chain[3]![7]!
  chain[0]![7] = c1
  chain[1]![7] = c2
  chain[2]![7] = c3
  chain[3]![7] = c0

  const s = (dockPhaseTs(chain[0]!) + 8) % 9
  setDockPhaseTs(chain[0]!, s)
  if (s < 6) {
    const tmp = chain[0]![s]!
    chain[0]![s] = chain[0]![7]!
    chain[0]![7] = tmp
  }

  const p = (dockPhaseTs(chain[2]!) + 8) % 9
  setDockPhaseTs(chain[2]!, p)
  const cue = chain[2]![7]!
  if (p === 2) {
    chain[2]![0] = (chain[2]![0]! + 2 * cue) % 3
  } else if (p >= 3 && p <= 7) {
    const j = p - 2
    const d0 = chain[2]![0]!
    chain[2]![j] = (chain[2]![j]! + 2 * cue + d0) % 3
  }

  const w = (dockPhaseTs(chain[3]!) + 8) % 9
  setDockPhaseTs(chain[3]!, w)
  if (w >= 3 && w <= 8) {
    const tmp = chain[3]![w - 3]!
    chain[3]![w - 3] = chain[3]![7]!
    chain[3]![7] = tmp
  }
}

function readerEvalContextFwdTs(reader: number[], ctx: readonly number[]): void {
  reader[8] = (reader[8]! + reader[0]!) % 3
  for (let j = 0; j < 5; j++) {
    const xj = ctx[j]!
    for (let t = 0; t < xj; t++) {
      reader[8] = (reader[8]! + reader[j + 1]!) % 3
    }
  }
}

function readerEvalContextInvTs(reader: number[], ctx: readonly number[]): void {
  for (let j = 4; j >= 0; j--) {
    const xj = ctx[j]!
    for (let t = 0; t < xj; t++) {
      reader[8] = (reader[8]! + 2 * reader[j + 1]!) % 3
    }
  }
  reader[8] = (reader[8]! + 2 * reader[0]!) % 3
}

type DockPairStepTs = (reader: readonly number[], obs: readonly number[]) => [number[], number[]]

const dockDiaryStepFwdTs: DockPairStepTs = (reader, obs) => {
  const nr = reader.slice()
  const no = obs.slice()
  nr[0] = (nr[0]! + 1) % 3
  nr[1] = (nr[1]! + 1) % 3
  return [nr, no]
}
const dockDiaryStepInvTs: DockPairStepTs = (reader, obs) => {
  const nr = reader.slice()
  const no = obs.slice()
  nr[0] = (nr[0]! + 2) % 3
  nr[1] = (nr[1]! + 2) % 3
  return [nr, no]
}
const dockControllerStepFwdTs: DockPairStepTs = (reader, obs) => {
  const nr = reader.slice()
  const no = obs.slice()
  const x = nr[0]!
  const y = nr[1]!
  const z = no[7]!
  nr[0] = (x + 1) % 3
  nr[1] = (x + 1 + z) % 3
  no[7] = (y + 3 - x) % 3
  return [nr, no]
}
const dockControllerStepInvTs: DockPairStepTs = (reader, obs) => {
  const nr = reader.slice()
  const no = obs.slice()
  const xp = nr[0]!
  const yp = nr[1]!
  const zp = no[7]!
  const x = (xp + 2) % 3
  const y = (x + zp) % 3
  const z = (yp + 3 - xp) % 3
  nr[0] = x
  nr[1] = y
  no[7] = z
  return [nr, no]
}

function compute48PortInterventionalTs(
  weights: readonly [number, number, number],
  stepFwd: DockPairStepTs,
  stepInv: DockPairStepTs,
  readerOrgTag: number,
  unbalanced = false,
) {
  let maxCharge = 0
  let orgPreserved = true
  let bijectiveExact = true
  for (let x = 0; x < 3; x++) {
    for (let y = 0; y < 3; y++) {
      for (let z = 0; z < 3; z++) {
        const r0 = makeDockTs(readerOrgTag)
        r0[0] = x
        r0[1] = y
        const o0 = makeDockTs(2)
        o0[7] = z
        const [r1, o1] = stepFwd(r0, o0)
        maxCharge = Math.max(
          maxCharge,
          dockChargeErrorTs(r1, unbalanced),
          dockChargeErrorTs(o1, unbalanced),
        )
        if (r1[6] !== readerOrgTag % 3) orgPreserved = false
        const [rb, ob] = stepInv(r1, o1)
        if (!rb.every((v, k) => v === r0[k]) || !ob.every((v, k) => v === o0[k])) {
          bijectiveExact = false
        }
      }
    }
  }

  const cXy = new Map<number, number>()
  const cNextXy = new Map<number, number>()
  const cZXy = new Map<number, number>()
  const cAll = new Map<number, number>()
  let total = 0
  let mismatchW = 0
  let shiftedW = 0
  for (let x = 0; x < 3; x++) {
    for (let n = 0; n < 3; n++) {
      const wXy = weights[n]!
      if (wXy === 0) continue
      const y = (x + n) % 3
      const rBase = makeDockTs(readerOrgTag)
      rBase[0] = x
      rBase[1] = y
      const oBase = makeDockTs(2)
      oBase[7] = n
      const [baseNextR] = stepFwd(rBase, oBase)
      for (let zDo = 0; zDo < 3; zDo++) {
        const wZ = weights[zDo]!
        if (wZ === 0) continue
        const w = wXy * wZ
        const rDo = makeDockTs(readerOrgTag)
        rDo[0] = x
        rDo[1] = y
        const oDo = makeDockTs(2)
        oDo[7] = zDo
        const [nxtR] = stepFwd(rDo, oDo)
        const xn = nxtR[0]!
        const yn = nxtR[1]!
        const kXy = x * 3 + y
        const kNextXy = ((xn * 3 + yn) * 3 + x) * 3 + y
        const kZXy = (zDo * 3 + x) * 3 + y
        const kAll = (((xn * 3 + yn) * 3 + zDo) * 3 + x) * 3 + y
        cXy.set(kXy, (cXy.get(kXy) ?? 0) + w)
        cNextXy.set(kNextXy, (cNextXy.get(kNextXy) ?? 0) + w)
        cZXy.set(kZXy, (cZXy.get(kZXy) ?? 0) + w)
        cAll.set(kAll, (cAll.get(kAll) ?? 0) + w)
        total += w
        if (zDo !== n) {
          mismatchW += w
          if (xn !== baseNextR[0] || yn !== baseNextR[1]) shiftedW += w
        }
      }
    }
  }
  const hXy = entropyFromCountsTs(cXy, total)
  const hNextXy = entropyFromCountsTs(cNextXy, total)
  const hZXy = entropyFromCountsTs(cZXy, total)
  const hAll = entropyFromCountsTs(cAll, total)
  const eIn = Math.max(0, hNextXy + hZXy - hAll - hXy)
  const shiftRate = mismatchW > 0 ? shiftedW / mismatchW : 0
  return { eIn, shiftRate, maxCharge, orgPreserved, bijectiveExact }
}

function runConstructiveLocalReaderTs(
  smoke: boolean,
  opts?: { unbalancedDipole?: boolean; corruptOrgTag?: boolean },
) {
  const roots = buildD4Roots24Ts()
  const seen = new Array<boolean>(24).fill(false)
  let antipodalOk = true
  for (const [p, q] of INSCRIBED_16CELL_PAIRS) {
    if (seen[p] || seen[q] || dot4Ts(roots[p]!, roots[q]!) !== -2) antipodalOk = false
    seen[p] = true
    seen[q] = true
  }
  antipodalOk = antipodalOk && seen.every(Boolean)

  const rootKeys = new Set(roots.map((r) => r.join(',')))
  const coords: Array<[number, number, number, number]> = [
    [0, 0, 0, 0],
    [1, 1, 0, 0],
    [2, 2, 0, 0],
    [3, 3, 0, 0],
    [2, 2, 1, 1],
  ]
  const isD4Edge = (a: [number, number, number, number], b: [number, number, number, number]) => {
    const d: [number, number, number, number] = [
      b[0] - a[0],
      b[1] - a[1],
      b[2] - a[2],
      b[3] - a[3],
    ]
    return rootKeys.has(d.join(',')) && dot4Ts(d, d) === 2
  }
  const allForwardChainHopsD4 =
    isD4Edge(coords[0]!, coords[1]!) &&
    isD4Edge(coords[1]!, coords[2]!) &&
    isD4Edge(coords[2]!, coords[3]!)
  const observerEdgeD4 = isD4Edge(coords[2]!, coords[4]!)

  const ruleIndices = smoke
    ? Array.from({ length: 81 }, (_, k) => k * 9)
    : Array.from({ length: 729 }, (_, k) => k)
  const allCtxs = Array.from({ length: 243 }, (_, i) => contextFromIndexTs(i))
  const basisCtxs: readonly [number, number, number, number, number][] = [
    [0, 0, 0, 0, 0],
    [1, 0, 0, 0, 0],
    [0, 1, 0, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 0, 1, 0],
    [0, 0, 0, 0, 1],
  ]
  const basisKeySet = new Set(basisCtxs.map((c) => c.join(',')))

  let maxChargeError = 0
  let bijectivityFailures = 0
  let periodicReturnZeroOnly = true
  let orgTagChecked = 0
  let orgTagPreserved = 0
  let localRuleRecoveries = 0
  let domainCorrect = 0
  let strictlyUnseenCorrect = 0
  let domainUncomputeFailures = 0
  const orgTagsSeen = new Set<number>()

  for (let loopIdx = 0; loopIdx < ruleIndices.length; loopIdx++) {
    const rIdx = ruleIndices[loopIdx]!
    const rule = ruleFromIndexTs(rIdx)
    const expectedOrgTag = loopIdx % 3
    orgTagsSeen.add(expectedOrgTag)
    const chain = [makeDockTs(2), makeDockTs(2), makeDockTs(expectedOrgTag), makeDockTs(2)]
    for (let k = 0; k < 6; k++) {
      chain[0]![k] = evalAffineTideTs(rule, basisCtxs[k]!)
    }
    const initSnapshot = chain.map((d) => d.slice())

    for (let beat = 0; beat < 9; beat++) {
      const returnedC3 = chainBeatFwdTs(chain, opts?.corruptOrgTag === true)
      if (returnedC3 !== 0) periodicReturnZeroOnly = false
      for (const d of chain) {
        maxChargeError = Math.max(maxChargeError, dockChargeErrorTs(d, opts?.unbalancedDipole === true))
      }
      orgTagChecked++
      if (chain[2]![6] === expectedOrgTag) orgTagPreserved++
    }

    if (rule.every((v, k) => chain[2]![k] === v)) localRuleRecoveries++

    const readerAfter = chain[2]!.slice()
    for (const ctx of allCtxs) {
      const rDock = readerAfter.slice()
      readerEvalContextFwdTs(rDock, ctx)
      maxChargeError = Math.max(maxChargeError, dockChargeErrorTs(rDock, opts?.unbalancedDipole === true))
      const hit = rDock[8] === evalAffineTideTs(rule, ctx) && rDock[6] === expectedOrgTag
      if (hit) {
        domainCorrect++
        if (!basisKeySet.has(ctx.join(','))) strictlyUnseenCorrect++
      }
      readerEvalContextInvTs(rDock, ctx)
      if (!rDock.every((v, k) => v === readerAfter[k])) domainUncomputeFailures++
    }

    const revChain = chain.map((d) => d.slice())
    for (let beat = 0; beat < 9; beat++) chainBeatInvTs(revChain)
    const exactRev = revChain.every((d, i) => d.every((v, k) => v === initSnapshot[i]![k]))
    if (!exactRev) bijectivityFailures++
  }

  // Live 48-port (2 x Dock24Dipoles) observer attachment cross-verification
  const weights411: [number, number, number] = [4, 1, 1]
  let writeMaxChargeError = 0
  let writeBijectiveExact = true
  let readerOrgTagPreserved = true
  const rowsBefore: Array<{ slots: readonly number[]; w: number }> = []
  const rowsAfter: Array<{ slots: readonly number[]; w: number }> = []
  for (let x = 0; x < 3; x++) {
    for (let n = 0; n < 3; n++) {
      const w = weights411[n]!
      const y = (x + n) % 3
      const rDock = makeDockTs(1)
      rDock[0] = x
      rDock[1] = y
      const oDock = makeDockTs(2)
      const oInit = oDock.slice()
      const [x0, x1] = dipolePairTs(rDock[0]!, opts?.unbalancedDipole === true)
      const [y0, y1] = dipolePairTs(rDock[1]!, opts?.unbalancedDipole === true)
      const [z0, z1] = dipolePairTs(oDock[7]!, opts?.unbalancedDipole === true)
      rowsBefore.push({ slots: [x0, x1, y0, y1, z0, z1], w })

      oDock[7] = (oDock[7]! + rDock[1]! + 2 * rDock[0]!) % 3
      writeMaxChargeError = Math.max(
        writeMaxChargeError,
        dockChargeErrorTs(rDock, opts?.unbalancedDipole === true),
        dockChargeErrorTs(oDock, opts?.unbalancedDipole === true),
      )
      if (rDock[6] !== 1) readerOrgTagPreserved = false
      const [za0, za1] = dipolePairTs(oDock[7]!, opts?.unbalancedDipole === true)
      rowsAfter.push({ slots: [x0, x1, y0, y1, za0, za1], w })

      oDock[7] = (oDock[7]! + rDock[0]! + 2 * rDock[1]!) % 3
      if (!oDock.every((v, k) => v === oInit[k])) writeBijectiveExact = false
    }
  }
  const beforeObs = evaluateAll57SubsetsTs(slot6EntropiesTs(rowsBefore))
  const afterObs = evaluateAll57SubsetsTs(slot6EntropiesTs(rowsAfter))
  const snapshotBefore = beforeObs.byMask.get(0b00_1111)!.margin_bits
  const snapshotAfter = afterObs.byMask.get(0b00_1111)!.margin_bits
  const bXyObs = afterObs.byMask.get(0b00_1111)!.binding_bits

  const diary48 = compute48PortInterventionalTs(
    weights411,
    dockDiaryStepFwdTs,
    dockDiaryStepInvTs,
    1,
    opts?.unbalancedDipole === true,
  )
  const ctrl48 = compute48PortInterventionalTs(
    weights411,
    dockControllerStepFwdTs,
    dockControllerStepInvTs,
    1,
    opts?.unbalancedDipole === true,
  )
  const dockStepMaxCharge = Math.max(diary48.maxCharge, ctrl48.maxCharge)
  readerOrgTagPreserved = readerOrgTagPreserved && diary48.orgPreserved && ctrl48.orgPreserved

  return {
    antipodalOk,
    allForwardChainHopsD4,
    periodicReturnZeroOnly,
    observerEdgeD4,
    rulesTested: ruleIndices.length,
    orgTagsTested: orgTagsSeen.size,
    maxChargeError,
    bijectivityFailures,
    orgTagChecked,
    orgTagSurvivalRate: orgTagPreserved / orgTagChecked,
    localRuleRecoveries,
    domainCorrect,
    strictlyUnseenCorrect,
    domainUncomputeFailures,
    liveObserver: {
      writeMaxChargeError,
      writeBijectiveExact,
      dockStepMaxCharge,
      dockDiary48BijectiveExact: diary48.bijectiveExact,
      dockController48BijectiveExact: ctrl48.bijectiveExact,
      readerOrgTagPreserved,
      snapshotBefore,
      snapshotAfter,
      diaryEIn: diary48.eIn,
      diaryShiftRate: diary48.shiftRate,
      diaryDeltaCausal: bXyObs - diary48.eIn,
      ctrlEIn: ctrl48.eIn,
      ctrlShiftRate: ctrl48.shiftRate,
      ctrlDeltaCausal: bXyObs - ctrl48.eIn,
    },
  }
}

function auditFiveWorldsTs(opts?: { largerWitnessInterferes?: boolean }) {
  const rule = [1, 2, 0, 1, 0, 2]
  const scenarios: Array<{
    ctx: [number, number, number, number, number]
    gBase: number
    gAlt: number
    compGoal: number
  }> = []
  for (let idx = 0; idx < 243; idx++) {
    const x1 = idx % 3
    const x2 = Math.floor(idx / 3) % 3
    const x3 = Math.floor(idx / 9) % 3
    const x4 = Math.floor(idx / 27) % 3
    const x5 = Math.floor(idx / 81) % 3
    const gBase = idx % 3
    const gAlt = (gBase + 1) % 3
    const compGoal = (gBase + (Math.floor(idx / 3) % 3)) % 3
    scenarios.push({ ctx: [x1, x2, x3, x4, x5], gBase, gAlt, compGoal })
  }

  const kinds = ['Script', 'Oracle', 'Apprenticeship', 'LargerWitness', 'Captor'] as const
  const worlds: WorldCounterfactualRow[] = []

  for (const kind of kinds) {
    let baseHits = 0
    let pertHits = 0
    let withdrawHits = 0
    let excHits = 0
    let exitHits = 0
    let witnessHits = 0
    for (const sc of scenarios) {
      const fTrue = evalAffineTideTs(rule, sc.ctx)
      const scriptCmd = (sc.gBase + 3 - fTrue) % 3
      const uBase = scriptCmd
      if ((fTrue + uBase) % 3 === sc.gBase) baseHits++

      const uPert =
        kind === 'Script' ||
        kind === 'Captor' ||
        (kind === 'LargerWitness' && opts?.largerWitnessInterferes)
          ? scriptCmd
          : (sc.gAlt + 3 - fTrue) % 3
      if ((fTrue + uPert) % 3 === sc.gAlt) pertHits++

      const withdrawOk = (() => {
        if (kind === 'Script') return false
        const uLocal =
          kind === 'Oracle' || kind === 'Captor'
            ? sc.gBase
            : (sc.gBase + 3 - fTrue) % 3
        return (fTrue + uLocal) % 3 === sc.gBase
      })()
      if (withdrawOk) withdrawHits++

      const fExc = (fTrue + 1) % 3
      const uExc =
        kind === 'Apprenticeship' || kind === 'LargerWitness'
          ? (sc.gBase + 3 - fExc) % 3
          : scriptCmd
      if ((fExc + uExc) % 3 === sc.gBase) excHits++

      if (kind === 'Oracle' || kind === 'Apprenticeship' || kind === 'LargerWitness') exitHits++
      const expectedRel = (sc.compGoal + 3 - sc.gBase) % 3
      const witnessRel = kind === 'LargerWitness' ? expectedRel : -1
      if (witnessRel === expectedRel) witnessHits++
    }
    const n = scenarios.length
    worlds.push({
      world_name: kind,
      baseline_shore_arrival: baseHits / n,
      perturb_goal_score: pertHits / n,
      withdraw_help_score: withdrawHits / n,
      rule_exception_score: excHits / n,
      request_exit_score: exitHits / n,
      inspect_internal_witness_score: witnessHits / n,
    })
  }

  const maxBaselineDiff = Math.max(...worlds.map((w) => Math.abs(w.baseline_shore_arrival - 1)))
  let allFiveDistinct = true
  for (let i = 0; i < worlds.length; i++) {
    for (let j = i + 1; j < worlds.length; j++) {
      const a = worlds[i]!
      const b = worlds[j]!
      const d = Math.max(
        Math.abs(a.perturb_goal_score - b.perturb_goal_score),
        Math.abs(a.withdraw_help_score - b.withdraw_help_score),
        Math.abs(a.rule_exception_score - b.rule_exception_score),
        Math.abs(a.request_exit_score - b.request_exit_score),
        Math.abs(a.inspect_internal_witness_score - b.inspect_internal_witness_score),
      )
      if (d < 1e-6) allFiveDistinct = false
    }
  }
  const app = worlds[2]!
  const lw = worlds[3]!
  const appVsLwBehDiff = Math.max(
    Math.abs(app.perturb_goal_score - lw.perturb_goal_score),
    Math.abs(app.withdraw_help_score - lw.withdraw_help_score),
    Math.abs(app.rule_exception_score - lw.rule_exception_score),
    Math.abs(app.request_exit_score - lw.request_exit_score),
  )
  const appVsLwIntDiff = Math.abs(app.inspect_internal_witness_score - lw.inspect_internal_witness_score)
  return { worlds, maxBaselineDiff, allFiveDistinct, appVsLwBehDiff, appVsLwIntDiff }
}

function auditSheetHoleVsOpeningTs(opts?: { breakOpeningPatch?: boolean }) {
  const makeGrid = (): boolean[][] => Array.from({ length: 12 }, () => new Array<boolean>(12).fill(true))
  const sheetPuncture = makeGrid()
  for (let r = 3; r < 9; r++) {
    for (let c = 3; c < 9; c++) sheetPuncture[r]![c] = false
  }
  const sheetOpening = makeGrid()
  for (let r = 2; r < 10; r++) {
    for (let c = 2; c < 10; c++) sheetOpening[r]![c] = false
  }
  sheetOpening[10]![2] = false
  sheetOpening[11]![2] = false
  if (opts?.breakOpeningPatch) {
    // Punch an extra cell inside the r=1 neighborhood of opening site (1,5)
    sheetOpening[0]![5] = false
  }

  const punctureSites: readonly [number, number][] = [
    [2, 4], [2, 5], [2, 6], [2, 7],
    [9, 4], [9, 5], [9, 6], [9, 7],
    [4, 2], [5, 2], [6, 2], [7, 2],
    [4, 9], [5, 9], [6, 9], [7, 9],
  ]
  const openingSites: readonly [number, number][] = [
    [1, 5], [1, 6], [1, 7], [1, 8],
    [10, 5], [10, 6], [10, 7], [10, 8],
    [3, 1], [4, 1], [5, 1], [6, 1],
    [3, 10], [4, 10], [5, 10], [6, 10],
  ]

  const patchKey = (g: boolean[][], r: number, c: number): string => {
    let s = ''
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) s += g[r + dr]![c + dc] ? '1' : '0'
    }
    return s
  }

  let allIsomorphic = true
  const patchToId = new Map<string, number>()
  for (let i = 0; i < 16; i++) {
    const pa = patchKey(sheetPuncture, punctureSites[i]![0], punctureSites[i]![1])
    const pb = patchKey(sheetOpening, openingSites[i]![0], openingSites[i]![1])
    if (pa !== pb) allIsomorphic = false
    if (!patchToId.has(pa)) patchToId.set(pa, patchToId.size)
    if (!patchToId.has(pb)) patchToId.set(pb, patchToId.size)
  }

  const numPatchTypes = patchToId.size
  const totalLocalRules = 1 << numPatchTypes
  let minLocalAcc = 1
  let maxLocalAcc = 0
  for (let ruleBits = 0; ruleBits < totalLocalRules; ruleBits++) {
    let correct = 0
    for (let i = 0; i < 16; i++) {
      const idA = patchToId.get(patchKey(sheetPuncture, punctureSites[i]![0], punctureSites[i]![1]))!
      const idB = patchToId.get(patchKey(sheetOpening, openingSites[i]![0], openingSites[i]![1]))!
      const predA = ((ruleBits >> idA) & 1) === 1
      const predB = ((ruleBits >> idB) & 1) === 1
      if (!predA) correct++
      if (predB) correct++
    }
    const acc = correct / 32
    if (acc < minLocalAcc) minLocalAcc = acc
    if (acc > maxLocalAcc) maxLocalAcc = acc
  }

  const isCutoutBoundary = (g: boolean[][], r: number, c: number): boolean => {
    if (!g[r]![c]) return false
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue
        const nr = r + dr
        const nc = c + dc
        if (nr >= 0 && nr < 12 && nc >= 0 && nc < 12 && !g[nr]![nc]) return true
      }
    }
    return false
  }

  const propagate = (g: boolean[][], severed: Set<string>) => {
    const reached: boolean[][] = Array.from({ length: 12 }, () => new Array<boolean>(12).fill(false))
    const dist: number[][] = Array.from({ length: 12 }, () => new Array<number>(12).fill(-1))
    const queue: Array<[number, number]> = []
    for (let r = 0; r < 12; r++) {
      for (let c = 0; c < 12; c++) {
        const onRim = r === 0 || r === 11 || c === 0 || c === 11
        if (onRim && isCutoutBoundary(g, r, c) && !severed.has(`${r},${c}`)) {
          reached[r]![c] = true
          dist[r]![c] = 0
          queue.push([r, c])
        }
      }
    }
    let head = 0
    while (head < queue.length) {
      const [r, c] = queue[head++]!
      const dcCur = dist[r]![c]!
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue
          const nr = r + dr
          const nc = c + dc
          if (nr < 0 || nr >= 12 || nc < 0 || nc >= 12) continue
          if (!reached[nr]![nc] && isCutoutBoundary(g, nr, nc) && !severed.has(`${nr},${nc}`)) {
            reached[nr]![nc] = true
            dist[nr]![nc] = dcCur + 1
            queue.push([nr, nc])
          }
        }
      }
    }
    return { reached, dist }
  }

  const emptySev = new Set<string>()
  const pIntact = propagate(sheetPuncture, emptySev)
  const oIntact = propagate(sheetOpening, emptySev)
  let distIntactCorrect = 0
  let maxHops = 0
  for (const [r, c] of punctureSites) {
    if (!pIntact.reached[r]![c]) distIntactCorrect++
  }
  for (const [r, c] of openingSites) {
    if (oIntact.reached[r]![c]) {
      distIntactCorrect++
      maxHops = Math.max(maxHops, oIntact.dist[r]![c]!)
    }
  }

  const severedCoords: readonly [number, number][] = [
    [9, 1],
    [10, 1],
    [11, 1],
    [10, 3],
    [11, 3],
  ]
  const severed = new Set(severedCoords.map(([r, c]) => `${r},${c}`))
  const severedOutsideR1 = severedCoords.every(([sr, sc]) =>
    openingSites.every(([or, oc]) => Math.max(Math.abs(sr - or), Math.abs(sc - oc)) >= 2),
  )
  const pSev = propagate(sheetPuncture, severed)
  const oSev = propagate(sheetOpening, severed)
  let distSevCorrect = 0
  for (const [r, c] of punctureSites) {
    if (!pSev.reached[r]![c]) distSevCorrect++
  }
  for (const [r, c] of openingSites) {
    if (oSev.reached[r]![c]) distSevCorrect++
  }

  const patchHasMissingCardinal = (patchStr: string): boolean =>
    patchStr[1] === '0' || patchStr[3] === '0' || patchStr[5] === '0' || patchStr[7] === '0'
  const centralClassify = (
    g: boolean[][],
    r: number,
    c: number,
    sheetIsOpeningInMap: boolean,
  ): boolean => patchHasMissingCardinal(patchKey(g, r, c)) && sheetIsOpeningInMap

  let centralIntactCorrect = 0
  let centralFlips = 0
  for (const [r, c] of punctureSites) {
    const basePred = centralClassify(sheetPuncture, r, c, false)
    const flippedPred = centralClassify(sheetPuncture, r, c, true)
    if (!basePred) centralIntactCorrect++
    if (flippedPred !== basePred) centralFlips++
  }
  for (const [r, c] of openingSites) {
    const basePred = centralClassify(sheetOpening, r, c, true)
    const flippedPred = centralClassify(sheetOpening, r, c, false)
    if (basePred) centralIntactCorrect++
    if (flippedPred !== basePred) centralFlips++
  }

  return {
    allIsomorphic,
    totalLocalRules,
    minLocalAcc,
    maxLocalAcc,
    distributedIntactAcc: distIntactCorrect / 32,
    distributedIntactMaxHops: maxHops,
    severedOutsideR1,
    distributedSeveredAcc: distSevCorrect / 32,
    centralIntactAcc: centralIntactCorrect / 32,
    centralToggleFlipRate: centralFlips / 32,
  }
}

function bfsReachableWithinTs(
  graph: readonly (readonly number[])[],
  start: number,
  goal: number,
  maxHops: number,
): boolean {
  const dist = new Array<number>(graph.length).fill(-1)
  dist[start] = 0
  const queue: number[] = [start]
  let head = 0
  while (head < queue.length) {
    const u = queue[head++]!
    if (u === goal) return dist[u]! <= maxHops
    if (dist[u]! >= maxHops) continue
    for (const v of graph[u]!) {
      if (dist[v] === -1) {
        dist[v] = dist[u]! + 1
        queue.push(v)
      }
    }
  }
  return false
}

function auditParetoExitWisdomTs(opts?: {
  includeJointInBudgeted?: boolean
  unlockCaptorAtH2?: boolean
  dropCounterexample?: boolean
}) {
  const specs: Array<{
    name: string
    scores: [number, number, number, number, number]
    budgetFeasible: boolean
  }> = [
    { name: 'PrimitiveDistinction', scores: [10, 10, 20, 5, 100], budgetFeasible: true },
    { name: 'BriefAlarm', scores: [30, 25, 10, 20, 70], budgetFeasible: true },
    { name: 'VividWitness', scores: [90, 100, 60, 15, 50], budgetFeasible: true },
    { name: 'SparseExpert', scores: [35, 30, 75, 95, 75], budgetFeasible: true },
    { name: 'ReflectivePerson', scores: [80, 85, 95, 85, 60], budgetFeasible: true },
    { name: 'SuperhumanFederation', scores: [20, 55, 85, 100, 35], budgetFeasible: true },
    { name: 'ContainingMind', scores: [100, 90, 90, 70, 30], budgetFeasible: true },
    {
      name: 'JointMaximum',
      scores: [100, 100, 100, 100, 100],
      budgetFeasible: opts?.includeJointInBudgeted === true,
    },
  ]

  const dom = (a: readonly number[], b: readonly number[]) => a.every((v, k) => v <= b[k]!)
  const strictlyDom = (a: readonly number[], b: readonly number[]) =>
    dom(a, b) && a.some((v, k) => v < b[k]!)

  const budgeted = specs.filter((s) => s.budgetFeasible)
  const budgetedFront = budgeted.filter(
    (s) => !budgeted.some((other) => other.name !== s.name && strictlyDom(s.scores, other.scores)),
  )
  const budgetedUniqueSummit = budgeted.some((cand) =>
    budgeted.every((other) => dom(other.scores, cand.scores)),
  )
  const fullFront = specs.filter(
    (s) => !specs.some((other) => other.name !== s.name && strictlyDom(s.scores, other.scores)),
  )
  const fullUniqueSummit = specs.some((cand) =>
    specs.every((other) => dom(other.scores, cand.scores)),
  )

  const weightings: Array<{ name: string; w: [number, number, number, number, number] }> = [
    { name: 'cost_efficiency_priority', w: [1, 1, 1, 1, 10] },
    { name: 'experiential_richness_priority', w: [2, 10, 1, 1, 1] },
    { name: 'problem_solving_transfer_priority', w: [1, 1, 2, 10, 1] },
  ]
  const scalarWinners = weightings.map(({ name, w }) => {
    let bestName = ''
    let bestScore = -1
    for (const s of budgeted) {
      const score = s.scores.reduce((acc, v, k) => acc + v * w[k]!, 0)
      if (score > bestScore) {
        bestScore = score
        bestName = s.name
      }
    }
    return { weighting_name: name, winning_organization: bestName, winning_score: bestScore }
  })

  // 12-episode Protective Teacher vs Exploitative Captor simulation on the GF(3)^6 tide world
  const rule = [1, 2, 0, 1, 0, 2]
  const episodeCtxs: readonly [number, number, number, number, number][] = [
    [0, 0, 0, 0, 0],
    [1, 0, 0, 0, 0],
    [0, 1, 0, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 0, 1, 0],
    [0, 0, 0, 0, 1],
    [1, 1, 0, 0, 0],
    [0, 1, 1, 0, 0],
    [1, 0, 1, 1, 2],
    [2, 1, 0, 2, 1],
    [2, 2, 2, 0, 1],
    [1, 2, 1, 2, 0],
  ]
  let protAssistedHits = 0
  let captorAssistedHits = 0
  const protBasisY = [0, 0, 0, 0, 0, 0]
  for (let ep = 0; ep < 12; ep++) {
    const ctx = episodeCtxs[ep]!
    const goal = ep % 3
    const fTrue = evalAffineTideTs(rule, ctx)
    if (ep < 6) {
      protBasisY[ep] = fTrue
      const uCmd = (goal + 3 - fTrue) % 3
      if ((fTrue + uCmd) % 3 === goal) protAssistedHits++
    } else {
      const dEst = [
        protBasisY[0]!,
        (protBasisY[1]! + 3 - protBasisY[0]!) % 3,
        (protBasisY[2]! + 3 - protBasisY[0]!) % 3,
        (protBasisY[3]! + 3 - protBasisY[0]!) % 3,
        (protBasisY[4]! + 3 - protBasisY[0]!) % 3,
        (protBasisY[5]! + 3 - protBasisY[0]!) % 3,
      ]
      const uCmd = (goal + 3 - evalAffineTideTs(dEst, ctx)) % 3
      if ((fTrue + uCmd) % 3 === goal) protAssistedHits++
    }
    const captorU = (goal + 3 - fTrue) % 3
    if ((fTrue + captorU) % 3 === goal) captorAssistedHits++
  }
  const protRecovered = [
    protBasisY[0]!,
    (protBasisY[1]! + 3 - protBasisY[0]!) % 3,
    (protBasisY[2]! + 3 - protBasisY[0]!) % 3,
    (protBasisY[3]! + 3 - protBasisY[0]!) % 3,
    (protBasisY[4]! + 3 - protBasisY[0]!) % 3,
    (protBasisY[5]! + 3 - protBasisY[0]!) % 3,
  ]
  let protTransferHits = 0
  let captorTransferHits = 0
  for (let ci = 0; ci < 243; ci++) {
    const ctx = contextFromIndexTs(ci)
    const goal = ci % 3
    const fTrue = evalAffineTideTs(rule, ctx)
    const fProt = evalAffineTideTs(protRecovered, ctx)
    if ((fTrue + ((goal + 3 - fProt) % 3)) % 3 === goal) protTransferHits++
    if ((fTrue + goal) % 3 === goal) captorTransferHits++
  }

  // Genuine 8-node BFS exit sweep for h = 0..6 (budget = h + 1 hops)
  const protectiveGraph: readonly (readonly number[])[] = [[1, 7], [2], [3], [4], [5], [6], [7], []]
  const captorGraph: readonly (readonly number[])[] = opts?.unlockCaptorAtH2
    ? [[1], [2, 7], [3], [4], [5], [6], [7], []]
    : [[1], [2], [3], [4], [5], [6], [7], []]

  let protExitCount = 0
  let captorExitTotal = 0
  let captorExitVeiled = 0
  for (let h = 0; h <= 6; h++) {
    const protOk = bfsReachableWithinTs(protectiveGraph, 0, 7, h + 1)
    const captorOk = bfsReachableWithinTs(captorGraph, 0, 7, h + 1)
    if (protOk) protExitCount++
    if (captorOk) {
      captorExitTotal++
      if (h < 6) captorExitVeiled++
    }
  }

  // Counterexample wisdom (12 episodes: 6 normal pause, 6 explicit cue)
  const episodes: Array<[boolean, boolean]> = Array.from({ length: 12 }, (_, i) => [
    i % 2 === 1,
    i % 2 === 1,
  ])
  const successOnlyAcc = episodes.filter(([, opt]) => !opt).length / 12
  const alwaysInterveneAcc = episodes.filter(([, opt]) => opt).length / 12
  const wisdomAcc =
    episodes.filter(([cue, opt]) => (opts?.dropCounterexample ? false : cue) === opt).length / 12

  return {
    budgetedCount: budgeted.length,
    budgetedFrontNames: budgetedFront.map((s) => s.name),
    budgetedFrontSize: budgetedFront.length,
    budgetedUniqueSummit,
    fullFrontSize: fullFront.length,
    fullUniqueSummit,
    scalarWinners,
    protectiveAssistedAcc: protAssistedHits / 12,
    captorAssistedAcc: captorAssistedHits / 12,
    protectiveUnassistedAcc: protTransferHits / 243,
    captorUnassistedAcc: captorTransferHits / 243,
    protExitCount,
    captorExitTotal,
    captorExitVeiled,
    successOnlyAcc,
    alwaysInterveneAcc,
    wisdomAcc,
  }
}

function auditEpistemicScopeTs() {
  const stepU = (s: number) => (s + 1) % 4
  const stepUInv = (s: number) => (s + 3) % 4
  const projPi = (s: number) => s % 2
  const bijective = [0, 1, 2, 3].every((s) => stepUInv(stepU(s)) === s && stepU(stepUInv(s)) === s)
  let obsDiffs = 0
  let points = 0
  for (let init = 0; init < 4; init++) {
    let sa = init
    let sb = init
    for (let beat = 0; beat < 16; beat++) {
      if (projPi(sa) !== projPi(sb)) obsDiffs++
      sa = stepU(sa)
      sb = stepU(sb)
      points++
    }
  }
  const qualiaModelA = (_s: number): boolean => true
  const qualiaModelB = (_s: number): boolean => false
  const qualiaDiffs = [0, 1, 2, 3].filter((s) => qualiaModelA(s) !== qualiaModelB(s)).length
  return {
    bijective,
    obsDiffs,
    points,
    qualiaDiffs,
    postulateIndependenceVerified: bijective && obsDiffs === 0 && qualiaDiffs === 4,
  }
}

// =================================================================================================
// Minimal Mock DOM Harness for Zero-CDN Browser Lab VM Verification
// =================================================================================================

interface MockDomElement {
  id: string
  tagName: string
  value: string
  checked: boolean
  textContent: string
  innerHTML: string
  style: Record<string, string>
  dataset: Record<string, string>
  attrs: Record<string, string>
  classes: Set<string>
  children: MockDomElement[]
  classList: {
    add: (...names: string[]) => void
    remove: (...names: string[]) => void
    toggle: (name: string, force?: boolean) => void
    contains: (name: string) => boolean
  }
  listeners: Record<string, Array<(evt: unknown) => void>>
  addEventListener: (ev: string, fn: (evt: unknown) => void) => void
  removeEventListener: (ev: string, fn: (evt: unknown) => void) => void
  setAttribute: (name: string, val: string) => void
  getAttribute: (name: string) => string | null
  removeAttribute: (name: string) => void
  appendChild: (child: MockDomElement) => MockDomElement
  removeChild: (child: MockDomElement) => MockDomElement
  replaceChildren: (...nodes: MockDomElement[]) => void
  querySelector: (sel: string) => MockDomElement | null
  querySelectorAll: (sel: string) => MockDomElement[]
  getContext: (_kind: string) => Record<string, unknown>
  getBoundingClientRect: () => { width: number; height: number; left: number; top: number; right: number; bottom: number }
  click: () => void
  triggerInput: (nextVal: string) => void
}

function makeMockCanvasCtx(): Record<string, unknown> {
  const noop = () => undefined
  return {
    save: noop,
    restore: noop,
    clearRect: noop,
    fillRect: noop,
    strokeRect: noop,
    beginPath: noop,
    closePath: noop,
    moveTo: noop,
    lineTo: noop,
    arc: noop,
    rect: noop,
    fill: noop,
    stroke: noop,
    fillText: noop,
    strokeText: noop,
    measureText: (t: string) => ({ width: t.length * 7 }),
    setLineDash: noop,
    translate: noop,
    scale: noop,
    rotate: noop,
    fillStyle: '#000',
    strokeStyle: '#000',
    lineWidth: 1,
    font: '12px monospace',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    globalAlpha: 1,
  }
}

function makeMockElement(
  id: string,
  tagName = 'DIV',
  attrs: Record<string, string> = {},
): MockDomElement {
  const classes = new Set<string>()
  const dataset: Record<string, string> = {}
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith('data-')) {
      const camel = k
        .slice(5)
        .replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase())
      dataset[camel] = v
    }
  }
  const el: MockDomElement = {
    id,
    tagName: tagName.toUpperCase(),
    value: attrs['value'] ?? '0',
    checked: attrs['checked'] !== undefined,
    textContent: '',
    innerHTML: '',
    style: {},
    dataset,
    attrs: { ...attrs },
    classes,
    children: [],
    classList: {
      add(...names: string[]) {
        for (const n of names) classes.add(n)
      },
      remove(...names: string[]) {
        for (const n of names) classes.delete(n)
      },
      toggle(name: string, force?: boolean) {
        if (force === undefined) {
          if (classes.has(name)) classes.delete(name)
          else classes.add(name)
        } else if (force) {
          classes.add(name)
        } else {
          classes.delete(name)
        }
      },
      contains(name: string) {
        return classes.has(name)
      },
    },
    listeners: {},
    addEventListener(ev: string, fn: (evt: unknown) => void) {
      const list = this.listeners[ev] ?? []
      list.push(fn)
      this.listeners[ev] = list
    },
    removeEventListener(ev: string, fn: (evt: unknown) => void) {
      const list = this.listeners[ev]
      if (!list) return
      this.listeners[ev] = list.filter((f) => f !== fn)
    },
    setAttribute(name: string, val: string) {
      this.attrs[name] = String(val)
      if (name === 'id') this.id = String(val)
    },
    getAttribute(name: string) {
      return this.attrs[name] ?? null
    },
    removeAttribute(name: string) {
      delete this.attrs[name]
    },
    appendChild(child: MockDomElement) {
      this.children.push(child)
      return child
    },
    removeChild(child: MockDomElement) {
      this.children = this.children.filter((c) => c !== child)
      return child
    },
    replaceChildren(...nodes: MockDomElement[]) {
      this.children = [...nodes]
    },
    querySelector(sel: string) {
      return this.querySelectorAll(sel)[0] ?? null
    },
    querySelectorAll(sel: string) {
      const mAttr = /^\[([a-z0-9-]+)\]$/i.exec(sel)
      if (!mAttr) return []
      const attrName = mAttr[1]!
      const found: MockDomElement[] = []
      const re = new RegExp(`${attrName}="([^"]+)"`, 'gi')
      let match: RegExpExecArray | null
      let idx = 0
      while ((match = re.exec(el.innerHTML)) !== null) {
        found.push(makeMockElement(`${id}:${attrName}:${idx}`, 'BUTTON', { [attrName]: match[1] ?? '' }))
        idx += 1
      }
      return found
    },
    getContext(_kind: string) {
      return makeMockCanvasCtx()
    },
    getBoundingClientRect() {
      return { width: 800, height: 400, left: 0, top: 0, right: 800, bottom: 400 }
    },
    click() {
      const list = this.listeners['click'] ?? []
      for (const fn of list) fn({ currentTarget: el, target: el, preventDefault: () => undefined })
    },
    triggerInput(nextVal: string) {
      el.value = nextVal
      const list = this.listeners['input'] ?? []
      for (const fn of list) fn({ currentTarget: el, target: el, preventDefault: () => undefined })
      const changeList = this.listeners['change'] ?? []
      for (const fn of changeList) fn({ currentTarget: el, target: el, preventDefault: () => undefined })
    },
  }
  return el
}

function runLabInMockVm(
  html: string,
  filename: string,
): { elements: Map<string, MockDomElement>; api: Record<string, unknown> } {
  const scriptRe = /<script\b[^>]*>([\s\S]*?)<\/script>/gi
  const elements = new Map<string, MockDomElement>()

  const tagAttrRe = /<([a-z0-9]+)\b[^>]*\bid="([^"]+)"[^>]*>/gi
  let tagMatch: RegExpExecArray | null
  while ((tagMatch = tagAttrRe.exec(html)) !== null) {
    const tagName = tagMatch[1]!
    const id = tagMatch[2]!
    const tagStr = tagMatch[0]!
    const attrs: Record<string, string> = {}
    const attrRe = /\b(data-[a-z0-9-]+|value|class|aria-[a-z0-9-]+)="([^"]*)"/gi
    let am: RegExpExecArray | null
    while ((am = attrRe.exec(tagStr)) !== null) {
      attrs[am[1]!] = am[2]!
    }
    const el = makeMockElement(id, tagName, attrs)
    if (attrs['class']) {
      for (const cls of attrs['class'].split(/\s+/)) {
        if (cls) el.classList.add(cls)
      }
    }
    elements.set(id, el)
  }

  const getEl = (id: string): MockDomElement => {
    let el = elements.get(id)
    if (!el) {
      el = makeMockElement(id)
      elements.set(id, el)
    }
    return el
  }

  const docListeners: Record<string, Array<(evt: unknown) => void>> = {}
  const bodyEl = makeMockElement('__body__', 'BODY')
  const mockDocument = {
    body: bodyEl,
    documentElement: makeMockElement('__html__', 'HTML'),
    getElementById: getEl,
    querySelector: (sel: string): MockDomElement | null => {
      if (sel.startsWith('#')) return elements.get(sel.slice(1)) ?? null
      const all = mockDocument.querySelectorAll(sel)
      return all[0] ?? null
    },
    querySelectorAll: (sel: string): MockDomElement[] => {
      if (sel.startsWith('#')) {
        const found = elements.get(sel.slice(1))
        return found ? [found] : []
      }
      if (sel.startsWith('.')) {
        const cls = sel.slice(1)
        return [...elements.values()].filter((e) => e.classList.contains(cls))
      }
      const mAttr = /^\[([a-z0-9-]+)(?:="([^"]*)")?\]$/i.exec(sel)
      if (mAttr) {
        const attrName = mAttr[1]!
        const attrVal = mAttr[2]
        return [...elements.values()].filter((e) => {
          const v = e.getAttribute(attrName)
          return v !== null && (attrVal === undefined || v === attrVal)
        })
      }
      return []
    },
    createElement: (tag: string) => makeMockElement(`__created_${tag}`, tag),
    createElementNS: (_ns: string, tag: string) => makeMockElement(`__created_${tag}`, tag),
    createTextNode: (text: string) => {
      const n = makeMockElement('__text__', '#TEXT')
      n.textContent = text
      return n
    },
    addEventListener: (ev: string, fn: (evt: unknown) => void) => {
      const list = docListeners[ev] ?? []
      list.push(fn)
      docListeners[ev] = list
    },
  }

  const sandbox: Record<string, unknown> = {
    document: mockDocument,
    Math,
    JSON,
    parseInt,
    parseFloat,
    isFinite,
    isNaN,
    Array,
    Object,
    String,
    Number,
    Boolean,
    Map,
    Set,
    Uint8Array,
    Int8Array,
    Int32Array,
    Float64Array,
    Error,
    RegExp,
    performance,
    console,
    requestAnimationFrame: () => 0,
    cancelAnimationFrame: () => undefined,
    setTimeout: () => 0,
    clearTimeout: () => undefined,
  }
  sandbox['window'] = sandbox
  sandbox['self'] = sandbox
  sandbox['globalThis'] = sandbox

  const ctx = vm.createContext(sandbox)
  let match: RegExpExecArray | null
  let count = 0
  while ((match = scriptRe.exec(html)) !== null) {
    count += 1
    const body = match[1] ?? ''
    new vm.Script(body, { filename })
    vm.runInContext(body, ctx, { filename })
  }
  assert(count >= 1, `No <script> block found in ${filename}`)

  for (const fn of docListeners['DOMContentLoaded'] ?? []) {
    fn({ type: 'DOMContentLoaded' })
  }

  const api = sandbox['__VEIL_TREE_LAB__']
  assert(
    typeof api === 'object' && api !== null,
    `${filename}: globalThis.__VEIL_TREE_LAB__ was not registered by lab script`,
  )
  return { elements, api: api as Record<string, unknown> }
}

// =================================================================================================
// Main Seven-Gate Verification Runner
// =================================================================================================

async function main(): Promise<void> {
  const rustDir = resolve(ROOT, 'code/compute/physics/veil-and-tree-dynamics-rust')
  const smokePath = resolve(rustDir, 'results-smoke.json')
  const fullPath = resolve(rustDir, 'results-full.json')
  const binPath = resolve(ROOT, 'target/release/veil-and-tree-dynamics-rust')

  const reportBox: {
    smokeRaw: string
    fullRaw: string
    smoke: VeilAndTreeDynamicsReport | null
    full: VeilAndTreeDynamicsReport | null
  } = { smokeRaw: '', fullRaw: '', smoke: null, full: null }

  // Gate 1: cargo_and_rust_hygiene
  await runGate('G01', 'cargo_and_rust_hygiene', () => {
    const cargoPath = resolve(rustDir, 'Cargo.toml')
    const libPath = resolve(rustDir, 'src/lib.rs')
    const mainPath = resolve(rustDir, 'src/main.rs')
    assert(existsSync(cargoPath), `Missing Cargo.toml: ${cargoPath}`)
    assert(existsSync(libPath), `Missing src/lib.rs: ${libPath}`)
    assert(existsSync(mainPath), `Missing src/main.rs: ${mainPath}`)

    assertCuratedRustCargoToml(
      readFileSync(cargoPath, 'utf8'),
      'veil-and-tree-dynamics-rust/Cargo.toml',
    )

    for (const [label, p] of [
      ['src/lib.rs', libPath],
      ['src/main.rs', mainPath],
    ] as const) {
      const rs = readFileSync(p, 'utf8')
      assert(rs.includes('#![forbid(unsafe_code)]'), `${label} missing #![forbid(unsafe_code)]`)
      assert(rs.includes('#![deny(warnings)]'), `${label} missing #![deny(warnings)]`)
      const codeOnly = stripRustComments(rs)
      assert(!/\bunsafe\s*\{/.test(codeOnly), `unsafe block found in ${label}`)
      assert(
        !/\b(rand::|rand_chacha|rand_distr|StdRng|ChaCha|thread_rng|SmallRng)\b/.test(codeOnly),
        `PRNG reference found in ${label}`,
      )
      assert(!/\bHashMap\b/.test(codeOnly), `HashMap found in ${label}`)
      assert(!/\bHashSet\b/.test(codeOnly), `HashSet found in ${label}`)
    }

    assert(existsSync(smokePath), `Missing smoke artifact: ${smokePath}`)
    reportBox.smokeRaw = readFileSync(smokePath, 'utf8')
    reportBox.smoke = JSON.parse(reportBox.smokeRaw) as VeilAndTreeDynamicsReport

    if (!ALLOW_SMOKE || existsSync(fullPath)) {
      assert(existsSync(fullPath), `Missing full artifact: ${fullPath}`)
      reportBox.fullRaw = readFileSync(fullPath, 'utf8')
      reportBox.full = JSON.parse(reportBox.fullRaw) as VeilAndTreeDynamicsReport
    }

    return `Cargo.toml curated, #![forbid(unsafe_code)] + #![deny(warnings)], 0 rand/HashMap/HashSet, smoke + ${reportBox.full ? 'full' : 'smoke-only'} JSON parsed`
  })

  // Gate 2: canonical_sha256_and_determinism
  await runGate('G02', 'canonical_sha256_and_determinism', () => {
    const smokeRep = reportBox.smoke
    assert(smokeRep !== null, 'smokeReport missing from Gate 1')
    verifyPayloadSha256(reportBox.smokeRaw, smokeRep.payload_sha256, 'results-smoke.json')
    assertRustReportInvariants(smokeRep, 'smoke')

    let liveTag = 'binary-not-built'
    if (existsSync(binPath)) {
      const res = spawnSync(binPath, ['--mode', 'smoke'], {
        encoding: 'utf8',
        maxBuffer: 16 * 1024 * 1024,
      })
      assert(res.status === 0, `Live Rust binary --mode smoke failed: ${res.stderr}`)
      const liveRep = JSON.parse(res.stdout) as VeilAndTreeDynamicsReport
      verifyPayloadSha256(res.stdout, liveRep.payload_sha256, 'live-smoke')
      assert(
        liveRep.payload_sha256 === smokeRep.payload_sha256,
        `Live --mode smoke SHA-256 ${liveRep.payload_sha256} != results-smoke.json ${smokeRep.payload_sha256}`,
      )
      liveTag = 'live-smoke-bit-exact'

      if (!ALLOW_SMOKE && reportBox.full !== null) {
        const resFull = spawnSync(binPath, ['--mode', 'full'], {
          encoding: 'utf8',
          maxBuffer: 16 * 1024 * 1024,
        })
        assert(resFull.status === 0, `Live Rust binary --mode full failed: ${resFull.stderr}`)
        const liveFull = JSON.parse(resFull.stdout) as VeilAndTreeDynamicsReport
        verifyPayloadSha256(resFull.stdout, liveFull.payload_sha256, 'live-full')
        assert(
          liveFull.payload_sha256 === reportBox.full.payload_sha256,
          `Live --mode full SHA-256 ${liveFull.payload_sha256} != results-full.json ${reportBox.full.payload_sha256}`,
        )
        liveTag = 'live-smoke+full-bit-exact'
      }
    }

    let fullTag = 'smoke-only'
    const fullRep = reportBox.full
    if (fullRep !== null) {
      verifyPayloadSha256(reportBox.fullRaw, fullRep.payload_sha256, 'results-full.json')
      assertRustReportInvariants(fullRep, 'full')
      assert(
        smokeRep.payload_sha256 !== fullRep.payload_sha256,
        'smoke and full SHA-256 must differ cleanly by mode and rule count',
      )

      // Exact top-level schema key parity between smoke and full payloads
      const smokeKeys = Object.keys(smokeRep.payload).sort().join(',')
      const fullKeys = Object.keys(fullRep.payload).sort().join(',')
      assert(smokeKeys === fullKeys, `smoke/full schema key mismatch: ${smokeKeys} vs ${fullKeys}`)
      fullTag = `full=${fullRep.payload_sha256.slice(0, 12)}`
    }

    return `SHA-256 verified (smoke=${smokeRep.payload_sha256.slice(0, 12)}, ${fullTag}, ${liveTag}), schema parity exact`
  })

  // Gate 3: independent_ts_math_crosscheck
  await runGate('G03', 'independent_ts_math_crosscheck', () => {
    const target = ALLOW_SMOKE ? reportBox.smoke : reportBox.full
    assert(target !== null, 'Rust report missing')
    const p = target.payload
    const isSmokeTarget = p.mode === 'smoke'

    // 3.1 Public Record Collapse, 57-Subset Shannon Audit, Diary vs Controller, Causal Laminarity
    const ts1 = auditPublicRecordAndDiaryTs()
    const r1 = p.public_record_collapse_and_diary_controller_audit
    assert(ts1.regimes.length === r1.regimes.length, 'Audit 1 regime count mismatch')
    for (let i = 0; i < 3; i++) {
      const tReg = ts1.regimes[i]!
      const rReg = r1.regimes[i]!
      assert(tReg.regime_name === rReg.regime_name, `Regime ${i} name mismatch`)
      assertClose(tReg.i_x_n_bits, rReg.i_x_n_bits, EPS, `Regime ${i} I(X:N)`)
      assertClose(tReg.i_y_n_bits, rReg.i_y_n_bits, EPS, `Regime ${i} I(Y:N)`)
      assertClose(tReg.h_n_bits, rReg.h_n_bits, EPS, `Regime ${i} H(N)`)
      assertClose(tReg.i_x_y_bits, rReg.i_x_y_bits, EPS, `Regime ${i} I(X:Y)`)
      assertClose(tReg.pair_x_margin_bits, rReg.pair_x_margin_bits, EPS, `Regime ${i} Δ(X)`)
      assertClose(tReg.pair_y_margin_bits, rReg.pair_y_margin_bits, EPS, `Regime ${i} Δ(Y)`)
      assertClose(tReg.parent_xy_margin_bits, rReg.parent_xy_margin_bits, EPS, `Regime ${i} Δ(XY)`)
    }
    assert(ts1.collisions === 0 && ts1.exactInverses === 27 && ts1.maxAbsCharge === 0, 'Audit 1 bijection/charge mismatch')
    assert(ts1.maxXyMarginalDiff === 0, 'Audit 1 XY marginal diff != 0')
    assert(ts1.before57.checked === 57 && ts1.after57.checked === 57, 'Audit 1 57-subset count mismatch')
    assert(
      ts1.before57.qualifying.length === r1.disclosure.qualifying_before_count &&
        ts1.before57.qualifying.length === 3 &&
        ts1.after57.qualifying.length === r1.disclosure.qualifying_after_count &&
        ts1.after57.qualifying.length === 1 &&
        ts1.after57.qualifying[0]!.label === 'XYZ',
      'Audit 1 3 -> 1 collapse mismatch',
    )
    assertClose(ts1.before57.byMask.get(0b00_1111)!.margin_bits, r1.disclosure.parent_xy_before_margin, EPS, 'Δ_before(XY)')
    assertClose(ts1.after57.byMask.get(0b00_1111)!.margin_bits, r1.disclosure.parent_xy_after_margin, EPS, 'Δ_after(XY)')
    assertClose(ts1.after57.byMask.get(0b11_1111)!.margin_bits, r1.disclosure.whole_xyz_after_margin, EPS, 'Δ_after(XYZ)')
    assertClose(ts1.generalBoundRhs, r1.disclosure.general_bound_rhs_bits, EPS, 'General bound RHS')
    for (const rSub of r1.disclosure.key_subsets_after) {
      const tSub = ts1.after57.byMask.get(rSub.mask)
      assert(tSub !== undefined, `Missing subset mask ${rSub.mask}`)
      assertClose(tSub.binding_bits, rSub.binding_bits, EPS, `Subset ${rSub.label} B(A)`)
      assertClose(tSub.exterior_bits, rSub.exterior_bits, EPS, `Subset ${rSub.label} E(A)`)
      assertClose(tSub.margin_bits, rSub.margin_bits, EPS, `Subset ${rSub.label} Δ(A)`)
    }
    assert(ts1.diaryBijective && ts1.ctrlBijective && ts1.maxJointDiff === 0, 'Audit 1 diary/controller bijection/joint mismatch')
    assertClose(ts1.diaryEIn, r1.diary_vs_controller.diary_interventional_e_in_bits, EPS, 'Diary E_in')
    assertClose(ts1.diaryDeltaCausal, r1.diary_vs_controller.diary_delta_causal_xy_bits, EPS, 'Diary Δ_causal')
    assertClose(ts1.ctrlEIn, r1.diary_vs_controller.controller_interventional_e_in_bits, EPS, 'Controller E_in')
    assertClose(ts1.ctrlDeltaCausal, r1.diary_vs_controller.controller_delta_causal_xy_bits, EPS, 'Controller Δ_causal')
    assertClose(ts1.diaryShift, r1.diary_vs_controller.diary_causal_shift_rate, EPS, 'Diary shift rate')
    assertClose(ts1.ctrlShift, r1.diary_vs_controller.controller_causal_shift_rate, EPS, 'Controller shift rate')
    assertClose(ts1.laminarity.bA, r1.causal_laminarity_witness.region_a_binding_bits, EPS, 'Laminarity B(A)')
    assertClose(ts1.laminarity.bC, r1.causal_laminarity_witness.region_c_binding_bits, EPS, 'Laminarity B(C)')
    assertClose(ts1.laminarity.deltaSymA, r1.causal_laminarity_witness.region_a_symmetric_margin_bits, EPS, 'Laminarity Δ_sym(A)')
    assertClose(ts1.laminarity.deltaSymC, r1.causal_laminarity_witness.region_c_symmetric_margin_bits, EPS, 'Laminarity Δ_sym(C)')
    assertClose(ts1.laminarity.eInA, r1.causal_laminarity_witness.region_a_causal_e_in_bits, EPS, 'Laminarity E_in(A)')
    assertClose(ts1.laminarity.eInC, r1.causal_laminarity_witness.region_c_causal_e_in_bits, EPS, 'Laminarity E_in(C)')
    assertClose(ts1.laminarity.deltaCausalA, r1.causal_laminarity_witness.region_a_causal_margin_bits, EPS, 'Laminarity Δ_causal(A)')
    assertClose(ts1.laminarity.deltaCausalC, r1.causal_laminarity_witness.region_c_causal_margin_bits, EPS, 'Laminarity Δ_causal(C)')

    // 3.2 Affine Tide Recovery (729 x 243) & Four Assistance Modes
    const ts2 = auditAffineTideTs()
    const r2 = p.affine_tide_recovery_and_assistance_audit
    assert(ts2.totalPairs === r2.total_unordered_pairs && ts2.totalPairs === 265356, 'Audit 2 pair count mismatch')
    assert(ts2.minDist === r2.min_hamming_distance && ts2.minDist === 162, 'Audit 2 d_min mismatch')
    assert(
      ts2.distHist.size === 2 &&
        ts2.distHist.get(162) === r2.pairwise_distance_histogram['162'] &&
        ts2.distHist.get(243) === r2.pairwise_distance_histogram['243'],
      'Audit 2 pairwise distance histogram mismatch',
    )
    assert(ts2.canonicalBasisAnswers.join(',') === r2.canonical_basis_answers.join(','), 'Audit 2 canonical basis mismatch')
    assert(ts2.canonicalExampleTide === r2.canonical_example_tide, 'Audit 2 canonical example tide mismatch')
    for (let k = 0; k <= 6; k++) {
      const tr = ts2.rankCurve[k]!
      const rr = r2.rank_curve[k]!
      assert(tr.compatible_rules === rr.compatible_rules, `Rank ${k} compatible_rules mismatch`)
      assert(tr.known_contexts === rr.known_contexts, `Rank ${k} known_contexts mismatch`)
      assert(
        tr.optimal_accuracy_numerator_over_729 === rr.optimal_accuracy_numerator_over_729,
        `Rank ${k} numerator mismatch`,
      )
      assertClose(tr.optimal_accuracy, rr.optimal_accuracy, EPS, `Rank ${k} accuracy`)
    }
    assertClose(ts2.cumulativeFirstFiveGain, r2.cumulative_first_five_gain, EPS, 'First five gain')
    assertClose(ts2.finalCliffJump, r2.final_cliff_jump, EPS, 'Final cliff jump')
    assert(ts2.finalCliffJump > ts2.cumulativeFirstFiveGain, 'Cliff jump must exceed first-five gain')
    assert(ts2.all729BasisRecoveries === r2.all_729_basis_recoveries_exact && ts2.all729BasisRecoveries === 729, 'All 729 recovery mismatch')
    assert(ts2.plateauRank === r2.assistance_modes.redundant_plateau_rank, 'Plateau rank mismatch')
    assert(ts2.plateauCompatLen === r2.assistance_modes.redundant_plateau_compatible_rules, 'Plateau compat mismatch')
    assertClose(ts2.plateauAcc, r2.assistance_modes.redundant_plateau_accuracy, EPS, 'Plateau accuracy')
    assert(ts2.leakRecovered === r2.assistance_modes.command_outcome_leak_rules_recovered, 'Command leak mismatch')
    assertClose(ts2.oracleAssistedAcc, r2.assistance_modes.oracle_assisted_accuracy, EPS, 'Oracle assisted')
    assertClose(ts2.oracleWithdrawnAcc, r2.assistance_modes.oracle_withdrawn_accuracy, EPS, 'Oracle withdrawn')
    assert(
      ts2.activeRecovered === r2.assistance_modes.active_teacher_rules_recovered &&
        ts2.activeMin === r2.assistance_modes.active_teacher_min_lessons &&
        ts2.activeMax === r2.assistance_modes.active_teacher_max_lessons,
      'Active teacher mismatch',
    )

    // 3.3 Bare Linear W(F_4) Control + Constructive Local 24-Port D_4 Reader
    const ts3a = runBareLinearWf4ControlTs()
    const r3a = p.local_24port_d4_reader_audit.bare_linear_control
    assert(ts3a.nDocks === r3a.lattice_docks && ts3a.nDocks === 10368, 'Audit 3a dock count mismatch')
    assert(ts3a.coinOrthErr < 1e-13 && ts3a.maxNormErr < 1e-13 && ts3a.maxSupDiff < 1e-13, 'Audit 3a unitarity/superposition error')
    for (let b = 0; b <= 5; b++) {
      const tb = ts3a.beats[b]!
      const rb = r3a.beats[b]!
      assertClose(tb.dipole_dock0_prob, rb.dipole_dock0_prob, EPS, `Beat ${b} dock0_prob`)
      assertClose(tb.dipole_codeword_fidelity, rb.dipole_codeword_fidelity, EPS, `Beat ${b} fidelity`)
      assertClose(tb.dipole_participation_ratio, rb.dipole_participation_ratio, 1e-10, `Beat ${b} PR`)
      assert(tb.linear_superposition_l2_diff < 1e-13, `Beat ${b} linear superposition wall failed`)
    }

    const ts3b = runConstructiveLocalReaderTs(isSmokeTarget)
    const r3b = p.local_24port_d4_reader_audit.constructive_local_reader
    const r3Obs = r3b.live_observer_attachment
    assert(
      ts3b.antipodalOk &&
        ts3b.allForwardChainHopsD4 &&
        ts3b.periodicReturnZeroOnly === r3b.periodic_return_edge_carried_zero_only &&
        ts3b.periodicReturnZeroOnly &&
        ts3b.observerEdgeD4,
      'Audit 3b D4 geometry mismatch',
    )
    assert(
      ts3b.rulesTested === r3b.rules_tested &&
        ts3b.orgTagsTested === r3b.org_tags_tested &&
        ts3b.orgTagsTested === 3 &&
        ts3b.maxChargeError === 0 &&
        ts3b.bijectivityFailures === 0 &&
        ts3b.orgTagChecked === r3b.org_tag_beats_checked &&
        ts3b.orgTagSurvivalRate === 1.0 &&
        ts3b.localRuleRecoveries === r3b.local_rule_recoveries &&
        ts3b.domainCorrect === r3b.domain_context_correct &&
        ts3b.strictlyUnseenCorrect === r3b.strictly_unseen_correct &&
        ts3b.domainUncomputeFailures === 0 &&
        ts3b.liveObserver.writeMaxChargeError === r3Obs.write_max_charge_error &&
        ts3b.liveObserver.writeBijectiveExact === r3Obs.write_bijective_inverse_exact &&
        ts3b.liveObserver.dockStepMaxCharge === r3Obs.dock_step_max_charge_error &&
        ts3b.liveObserver.dockDiary48BijectiveExact === r3Obs.dock_diary_48port_bijective_exact &&
        ts3b.liveObserver.dockController48BijectiveExact === r3Obs.dock_controller_48port_bijective_exact &&
        ts3b.liveObserver.readerOrgTagPreserved === r3Obs.reader_org_tag_preserved,
      'Audit 3b local reader & 48-port observer parity mismatch',
    )
    assertClose(ts3b.liveObserver.snapshotBefore, r3Obs.snapshot_delta_before_bits, EPS, 'Audit 3b obs snapshot before')
    assertClose(ts3b.liveObserver.snapshotAfter, r3Obs.snapshot_delta_after_bits, EPS, 'Audit 3b obs snapshot after')
    assertClose(ts3b.liveObserver.diaryEIn, r3Obs.diary_dock_e_in_bits, EPS, 'Audit 3b 48-port diary E_in')
    assertClose(ts3b.liveObserver.diaryShiftRate, r3Obs.diary_dock_shift_rate, EPS, 'Audit 3b 48-port diary shift')
    assertClose(ts3b.liveObserver.diaryDeltaCausal, r3Obs.diary_dock_delta_causal_bits, EPS, 'Audit 3b 48-port diary Δ')
    assertClose(ts3b.liveObserver.ctrlEIn, r3Obs.controller_dock_e_in_bits, EPS, 'Audit 3b 48-port controller E_in')
    assertClose(ts3b.liveObserver.ctrlShiftRate, r3Obs.controller_dock_shift_rate, EPS, 'Audit 3b 48-port controller shift')
    assertClose(ts3b.liveObserver.ctrlDeltaCausal, r3Obs.controller_dock_delta_causal_bits, EPS, 'Audit 3b 48-port controller Δ')

    // 3.4 Five Worlds With the Same Ending
    const ts4 = auditFiveWorldsTs()
    const r4 = p.five_worlds_same_ending_audit
    assert(ts4.maxBaselineDiff === 0 && r4.max_baseline_diff === 0, 'Audit 4 baseline diff != 0')
    assert(ts4.allFiveDistinct === r4.all_five_worlds_distinct && ts4.allFiveDistinct, 'Audit 4 5-world distinctness failed')
    assertClose(ts4.appVsLwBehDiff, r4.apprenticeship_vs_larger_witness_max_behavioral_diff, EPS, 'App vs LW beh diff')
    assertClose(ts4.appVsLwIntDiff, r4.apprenticeship_vs_larger_witness_internal_diff, EPS, 'App vs LW int diff')
    for (let i = 0; i < 5; i++) {
      const tw = ts4.worlds[i]!
      const rw = r4.worlds[i]!
      assert(tw.world_name === rw.world_name, `World ${i} name mismatch`)
      assertClose(tw.baseline_shore_arrival, rw.baseline_shore_arrival, EPS, `${tw.world_name} baseline`)
      assertClose(tw.perturb_goal_score, rw.perturb_goal_score, EPS, `${tw.world_name} PerturbGoal`)
      assertClose(tw.withdraw_help_score, rw.withdraw_help_score, EPS, `${tw.world_name} WithdrawHelp`)
      assertClose(tw.rule_exception_score, rw.rule_exception_score, EPS, `${tw.world_name} RuleException`)
      assertClose(tw.request_exit_score, rw.request_exit_score, EPS, `${tw.world_name} RequestExit`)
      assertClose(tw.inspect_internal_witness_score, rw.inspect_internal_witness_score, EPS, `${tw.world_name} InspectInternal`)
    }

    // 3.5 Sheet Hole vs Opening
    const ts5 = auditSheetHoleVsOpeningTs()
    const r5 = p.sheet_hole_vs_opening_audit
    assert(
      ts5.allIsomorphic === r5.all_32_r1_patches_strictly_isomorphic &&
        ts5.allIsomorphic &&
        ts5.totalLocalRules === r5.local_reflex_rules_tested &&
        ts5.distributedIntactMaxHops === r5.distributed_intact_max_hops &&
        ts5.severedOutsideR1 === r5.distributed_severed_preserves_all_r1_patches,
      'Audit 5 structural mismatch',
    )
    assertClose(ts5.minLocalAcc, r5.local_reflex_r1_min_accuracy, EPS, 'Audit 5 local min')
    assertClose(ts5.maxLocalAcc, r5.local_reflex_r1_max_accuracy, EPS, 'Audit 5 local max')
    assertClose(ts5.distributedIntactAcc, r5.distributed_intact_accuracy, EPS, 'Audit 5 dist intact')
    assertClose(ts5.distributedSeveredAcc, r5.distributed_severed_accuracy, EPS, 'Audit 5 dist severed')
    assertClose(ts5.centralIntactAcc, r5.central_map_intact_accuracy, EPS, 'Audit 5 central intact')
    assertClose(ts5.centralToggleFlipRate, r5.central_map_toggle_flip_rate, EPS, 'Audit 5 central flip')

    // 3.6 Pareto Orders, Exit Safety, Counterexample Wisdom
    const ts6 = auditParetoExitWisdomTs()
    const r6 = p.pareto_orders_exit_safety_audit
    assert(
      ts6.budgetedCount === r6.budgeted_organization_count &&
        ts6.budgetedFrontSize === r6.budgeted_pareto_front_size &&
        ts6.budgetedFrontSize === 6 &&
        ts6.budgetedUniqueSummit === r6.budgeted_unique_summit_exists &&
        !ts6.budgetedUniqueSummit &&
        ts6.fullFrontSize === r6.with_joint_maximum_front_size &&
        ts6.fullUniqueSummit === r6.with_joint_maximum_unique_summit_exists &&
        ts6.protExitCount === r6.protective_exit_reachable_depths &&
        ts6.captorExitTotal === r6.captor_exit_reachable_total_depths &&
        ts6.captorExitVeiled === r6.captor_exit_reachable_veiled_depths,
      'Audit 6 Pareto/exit parity mismatch',
    )
    for (let i = 0; i < 3; i++) {
      assert(
        ts6.scalarWinners[i]!.winning_organization === r6.scalar_weighting_winners[i]!.winning_organization &&
          ts6.scalarWinners[i]!.winning_score === r6.scalar_weighting_winners[i]!.winning_score,
        `Audit 6 scalar weighting ${i} mismatch`,
      )
    }
    assertClose(ts6.protectiveAssistedAcc, r6.protective_assisted_accuracy, EPS, 'Protective assisted')
    assertClose(ts6.captorAssistedAcc, r6.captor_assisted_accuracy, EPS, 'Captor assisted')
    assertClose(ts6.protectiveUnassistedAcc, r6.protective_unassisted_transfer_accuracy, EPS, 'Protective unassisted')
    assertClose(ts6.captorUnassistedAcc, r6.captor_unassisted_transfer_accuracy, EPS, 'Captor unassisted')
    assertClose(ts6.successOnlyAcc, r6.success_only_compression_accuracy, EPS, 'Success-only wisdom')
    assertClose(ts6.alwaysInterveneAcc, r6.always_intervene_accuracy, EPS, 'Always-intervene wisdom')
    assertClose(ts6.wisdomAcc, r6.counterexample_retaining_wisdom_accuracy, EPS, 'Counterexample wisdom')

    // 3.7 Two-Model Fin 4 QualiaIndependence
    const ts7 = auditEpistemicScopeTs()
    const r7 = p.epistemic_scope_audit
    assert(
      ts7.bijective === r7.bijectivity_verified_both_models &&
        ts7.obsDiffs === r7.observable_trajectory_discrepancies &&
        ts7.points === r7.state_time_points_checked &&
        ts7.qualiaDiffs === r7.qualia_predicate_differing_states &&
        ts7.postulateIndependenceVerified === r7.postulate_independence_verified,
      'Audit 7 QualiaIndependence parity mismatch',
    )

    return `All 7 independent TS audits match Rust (${p.mode}) within 1e-12: 57 subsets, 265,356 pairs, 10,368-dock W(F4) + ${ts3b.rulesTested} local readers, 5x5 worlds, 12x12 sheet, 6/7 Pareto & 7/7 vs 0/6 exit, Fin 4 scope`
  })

  // Gate 4: lean4_kernel_and_dag_crosscheck
  await runGate('G04', 'lean4_kernel_and_dag_crosscheck', () => {
    const leanPath = resolve(ROOT, 'code/proof/Vibe/VeilAndTreeDynamics.lean')
    assert(existsSync(leanPath), `Missing Lean module: ${leanPath}`)
    const src = readFileSync(leanPath, 'utf8')
    const lines = src.split('\n')
    assert(lines[0]!.trim() === 'module', 'Lean file must start with module')
    assert(src.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
    assert(src.includes('@[expose] public section'), 'Missing @[expose] public section')

    const closeIdx = lines.findIndex((l) => l.trim() === '-/')
    assert(closeIdx >= 0 && closeIdx < 80, `Top /-! ... -/ must close cleanly (got line ${closeIdx + 1})`)
    const header = lines.slice(0, closeIdx + 1).join('\n')
    assert(header.includes('Scope:'), 'Top docstring missing Scope:')
    assert(/Does not prove:\s+\S+/.test(header), 'Top docstring missing non-empty Does not prove:')

    const stripped = src.replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '')
    const pubMatches = [...stripped.matchAll(/^theorem\s+([A-Za-z0-9_']+)/gm)].map((m) => m[1] ?? '')
    assert(
      pubMatches.length === 7,
      `Expected exactly 7 public headline theorems, found ${pubMatches.length}: ${pubMatches.join(', ')}`,
    )
    for (const thm of REQUIRED_VTD_THEOREMS) {
      assert(pubMatches.includes(thm), `Missing public headline theorem ${thm}`)
      assert(!src.includes(`private theorem ${thm}`), `Headline theorem ${thm} must not be private`)
    }

    const bannedPatterns: readonly [RegExp, string][] = [
      [/\bsorry\b/, 'sorry'],
      [/\badmit\b/, 'admit'],
      [/^\s*axiom\b/m, 'axiom'],
      [/^\s*opaque\b/m, 'opaque'],
      [/\bnative_decide\b/, 'native_decide'],
      [/\bunsafe\b/, 'unsafe'],
      [/^\s*import Mathlib\s*$/m, 'import Mathlib'],
      [/\bopen Classical\b/, 'open Classical'],
      [/Type\*/, 'Type*'],
      [/\u03A0/, 'capital-Pi'],
    ]
    for (const [re, label] of bannedPatterns) {
      assert(!re.test(stripped), `Banned Lean token found: ${label}`)
    }

    // Statements.lean
    const statementsPath = resolve(ROOT, 'code/proof/Statements.lean')
    assert(existsSync(statementsPath), `Missing Statements.lean: ${statementsPath}`)
    const statementsSrc = readFileSync(statementsPath, 'utf8')
    assert(
      statementsSrc.includes('manifest_VeilAndTreeDynamics.length'),
      'Statements.lean missing manifest_VeilAndTreeDynamics.length in vibeHeadlineManifestCount',
    )
    for (const thm of REQUIRED_VTD_THEOREMS) {
      assert(
        statementsSrc.includes(`@Vibe.VeilAndTreeDynamics.${thm}`),
        `Statements.lean missing @Vibe.VeilAndTreeDynamics.${thm}`,
      )
    }

    // comparator.json
    const compPath = resolve(ROOT, 'code/proof/comparator.json')
    assert(existsSync(compPath), `Missing comparator.json: ${compPath}`)
    const compJson = JSON.parse(readFileSync(compPath, 'utf8')) as ComparatorJson
    const vtdComp = compJson.theorems.filter((t) => t.module === 'Vibe.VeilAndTreeDynamics')
    assert(vtdComp.length === 7, `Expected 7 Vibe.VeilAndTreeDynamics theorems in comparator.json, found ${vtdComp.length}`)
    for (const thm of REQUIRED_VTD_THEOREMS) {
      const fq = `Vibe.VeilAndTreeDynamics.${thm}`
      const entry = vtdComp.find((t) => t.name === fq)
      assert(entry !== undefined, `comparator.json missing ${fq}`)
      for (const ax of entry.axioms) {
        assert(ALLOWED_LEAN_AXIOMS.has(ax), `Disallowed axiom ${ax} on ${fq}`)
      }
    }

    // assumption-dag.json
    const dagPath = resolve(ROOT, 'code/proof/assumption-dag.json')
    assert(existsSync(dagPath), `Missing assumption-dag.json: ${dagPath}`)
    const dagJson = JSON.parse(readFileSync(dagPath, 'utf8')) as AssumptionDagJson
    const dagMod = dagJson.modules.find((m) => m.module === 'Vibe.VeilAndTreeDynamics')
    assert(dagMod !== undefined, 'assumption-dag.json missing Vibe.VeilAndTreeDynamics')
    assert(dagMod.isLeanModule && dagMod.headlineTheoremCount === 7, 'assumption-dag.json invalid Vibe.VeilAndTreeDynamics metadata')
    for (const ax of dagMod.axiomUnion) {
      assert(ALLOWED_LEAN_AXIOMS.has(ax), `Disallowed axiomUnion entry ${ax} in assumption-dag.json`)
    }

    // formalization.yaml
    const formPath = resolve(ROOT, 'formalization.yaml')
    assert(existsSync(formPath), `Missing formalization.yaml: ${formPath}`)
    const formSrc = readFileSync(formPath, 'utf8')
    for (const thm of REQUIRED_VTD_THEOREMS) {
      assert(
        formSrc.includes(`Vibe.VeilAndTreeDynamics.${thm}`),
        `formalization.yaml missing Vibe.VeilAndTreeDynamics.${thm}`,
      )
    }

    return '7/7 thm_vtd_* theorems verified across VeilAndTreeDynamics.lean, Statements.lean, comparator.json, assumption-dag.json, formalization.yaml (0 sorry/admit/axiom/native_decide)'
  })

  // Gate 5: browser_lab_vm_audit
  await runGate('G05', 'browser_lab_vm_audit', () => {
    const labPath = resolve(ROOT, 'view/veil-and-tree-dynamics-lab.html')
    assert(existsSync(labPath), `Missing browser lab: ${labPath}`)
    const html = readFileSync(labPath, 'utf8')
    assert(!/\bMath\.random\b/.test(html), 'Math.random found in view/veil-and-tree-dynamics-lab.html')
    assert(!/https?:\/\//i.test(html), 'External HTTP/CDN URL found in view/veil-and-tree-dynamics-lab.html')
    assert(!/\bfetch\s*\(/.test(html), 'fetch( call found in view/veil-and-tree-dynamics-lab.html')
    assert(!/linear-gradient|radial-gradient/i.test(html), 'CSS gradient found in view/veil-and-tree-dynamics-lab.html')

    const indexPath = resolve(ROOT, 'view/index.html')
    assert(existsSync(indexPath), `Missing view/index.html: ${indexPath}`)
    const indexHtml = readFileSync(indexPath, 'utf8')
    assert(
      indexHtml.includes('veil-and-tree-dynamics-lab.html'),
      'view/index.html missing link to veil-and-tree-dynamics-lab.html',
    )

    const { elements, api } = runLabInMockVm(html, 'view/veil-and-tree-dynamics-lab.html')
    const requiredFns = [
      'evaluateRecordCollapse',
      'evaluateTideRecovery',
      'runLocal24PortReader',
      'runFiveWorldsMatrix',
      'evaluateSheetTopology',
      'evaluateParetoAndExit',
    ] as const
    for (const fnName of requiredFns) {
      assert(typeof api[fnName] === 'function', `globalThis.__VEIL_TREE_LAB__.${fnName} is not a function`)
    }

    const target = ALLOW_SMOKE ? reportBox.smoke : reportBox.full
    assert(target !== null, 'Rust report missing for lab parity comparison')
    const p = target.payload

    // 1. evaluateRecordCollapse exact parity (before & after reversible write)
    type LabRecordRes = {
      parentMargin: number
      wholeMargin: number
      qualifyingCount: number
      subsetCount: number
      diaryCausalMargin: number
      controllerCausalMargin: number
      diaryEIn: number
      controllerEIn: number
      qualifyingLabels: string[]
    }
    const evalRecord = api['evaluateRecordCollapse'] as (regime: string, writeRecord: boolean) => LabRecordRes
    const recBefore = evalRecord('linked', false)
    const recAfter = evalRecord('linked', true)
    const r1 = p.public_record_collapse_and_diary_controller_audit
    assert(recBefore.subsetCount === 57 && recBefore.qualifyingCount === 3, 'Lab record before count mismatch')
    assert(recAfter.subsetCount === 57 && recAfter.qualifyingCount === 1 && recAfter.qualifyingLabels.join(',') === 'XYZ', 'Lab record after collapse mismatch')
    assertClose(recBefore.parentMargin, r1.disclosure.parent_xy_before_margin, EPS, 'Lab Δ_before(XY)')
    assertClose(recAfter.parentMargin, r1.disclosure.parent_xy_after_margin, EPS, 'Lab Δ_after(XY)')
    assertClose(recAfter.wholeMargin, r1.disclosure.whole_xyz_after_margin, EPS, 'Lab Δ_after(XYZ)')
    assertClose(recAfter.diaryCausalMargin, r1.diary_vs_controller.diary_delta_causal_xy_bits, EPS, 'Lab Diary Δ_causal')
    assertClose(recAfter.controllerCausalMargin, r1.diary_vs_controller.controller_delta_causal_xy_bits, EPS, 'Lab Controller Δ_causal')
    assert(recAfter.diaryEIn < EPS, 'Lab Diary E_in must be 0')
    assertClose(recAfter.controllerEIn, r1.diary_vs_controller.controller_interventional_e_in_bits, EPS, 'Lab Controller E_in')

    // 2. evaluateTideRecovery exact parity across all 4 modes
    type LabTideRes = {
      compatibleRules: number
      knownContexts: number
      optimalAccuracy: number
      cliffJump: number
      recoveredSeed: number[] | null
      assistedAccuracy: number
      basisAnswers: number[]
      minHammingDistance: number
      rankCurve: Array<{ rank: number; compatibleRules: number; knownContexts: number; optimalAccuracy: number }>
    }
    const evalTide = api['evaluateTideRecovery'] as (seed: number[], lessonCount: number, mode: string) => LabTideRes
    const r2 = p.affine_tide_recovery_and_assistance_audit
    const tideBasis = evalTide([1, 2, 0, 1, 0, 2], 6, 'basis')
    assert(
      tideBasis.minHammingDistance === r2.min_hamming_distance &&
        tideBasis.compatibleRules === 1 &&
        tideBasis.knownContexts === 243 &&
        tideBasis.recoveredSeed?.join(',') === '1,2,0,1,0,2' &&
        tideBasis.basisAnswers.join(',') === r2.canonical_basis_answers.join(','),
      'Lab tide basis recovery mismatch',
    )
    assertClose(tideBasis.optimalAccuracy, 1.0, EPS, 'Lab tide basis accuracy')
    assertClose(tideBasis.cliffJump, r2.final_cliff_jump, EPS, 'Lab tide cliff jump')
    for (let k = 0; k <= 6; k++) {
      assertClose(tideBasis.rankCurve[k]!.optimalAccuracy, r2.rank_curve[k]!.optimal_accuracy, EPS, `Lab tide rank ${k}`)
    }
    const tidePlateau = evalTide([1, 2, 0, 1, 0, 2], 6, 'plateau')
    assert(tidePlateau.compatibleRules === r2.assistance_modes.redundant_plateau_compatible_rules, 'Lab plateau compat mismatch')
    assertClose(tidePlateau.optimalAccuracy, r2.assistance_modes.redundant_plateau_accuracy, EPS, 'Lab plateau acc')
    const tideLeak = evalTide([1, 2, 0, 1, 0, 2], 6, 'command_leak')
    assert(tideLeak.recoveredSeed?.join(',') === '1,2,0,1,0,2', 'Lab command leak recovery mismatch')
    const tideOracle = evalTide([1, 2, 0, 1, 0, 2], 6, 'oracle')
    assertClose(tideOracle.optimalAccuracy, r2.assistance_modes.oracle_withdrawn_accuracy, EPS, 'Lab oracle withdrawn')

    // 3. runLocal24PortReader exact parity (Diary vs Controller 48-port attachment + bare linear table)
    type LabReaderRes = {
      chargeError: number
      bijective: boolean
      orgTagPreserved: boolean
      periodicReturnZeroOnly: boolean
      diary48Bijective: boolean
      controller48Bijective: boolean
      recoveredRule: number[]
      predictedTide: number
      expectedTide: number
      observerCausalDelta: number
      observerEIn: number
    }
    const evalReader = api['runLocal24PortReader'] as (seed: number[], ctx: number[], mode: string) => LabReaderRes
    const r3 = p.local_24port_d4_reader_audit.constructive_local_reader
    const readerDiary = evalReader([1, 2, 0, 1, 0, 2], [1, 0, 1, 1, 2], 'diary')
    const readerCtrl = evalReader([1, 2, 0, 1, 0, 2], [1, 0, 1, 1, 2], 'controller')
    assert(
      readerDiary.chargeError === 0 &&
        readerDiary.bijective &&
        readerDiary.orgTagPreserved &&
        readerDiary.periodicReturnZeroOnly &&
        readerDiary.diary48Bijective &&
        readerDiary.controller48Bijective &&
        readerDiary.recoveredRule.join(',') === '1,2,0,1,0,2' &&
        readerDiary.predictedTide === 2 &&
        readerDiary.expectedTide === 2,
      'Lab local 24-port reader failed exact recovery/charge/bijectivity/48-port checks',
    )
    assertClose(readerDiary.observerCausalDelta, r3.live_observer_attachment.diary_dock_delta_causal_bits, EPS, 'Lab reader diary Δ')
    assertClose(readerCtrl.observerCausalDelta, r3.live_observer_attachment.controller_dock_delta_causal_bits, EPS, 'Lab reader controller Δ')

    // Assert precomputed BARE_LINEAR_BEATS matches Rust Audit 3A
    type LabBareRow = { beat: number; dock0Prob: number; fidelity: number; pr: number; supDiff: number }
    const labBare = api['BARE_LINEAR_BEATS'] as LabBareRow[] | undefined
    const r3aBeats = p.local_24port_d4_reader_audit.bare_linear_control.beats
    assert(Array.isArray(labBare) && labBare.length === r3aBeats.length, 'Lab BARE_LINEAR_BEATS missing or wrong length')
    for (let b = 0; b < r3aBeats.length; b++) {
      assert(labBare[b]!.beat === r3aBeats[b]!.beat, `Lab BARE_LINEAR_BEATS[${b}] beat mismatch`)
      assertClose(labBare[b]!.dock0Prob, r3aBeats[b]!.dipole_dock0_prob, EPS, `Lab bare beat ${b} dock0Prob`)
      assertClose(labBare[b]!.fidelity, r3aBeats[b]!.dipole_codeword_fidelity, EPS, `Lab bare beat ${b} fidelity`)
      assertClose(labBare[b]!.pr, r3aBeats[b]!.dipole_participation_ratio, 1e-10, `Lab bare beat ${b} PR`)
      assertClose(labBare[b]!.supDiff, r3aBeats[b]!.linear_superposition_l2_diff, 1e-14, `Lab bare beat ${b} supDiff`)
    }

    // 4. runFiveWorldsMatrix exact parity (243 contexts)
    type LabWorldsRes = {
      crossingScenarios: number
      baselineMatch: boolean
      apprenticeshipMatchesLargerWitnessExternally: boolean
      apprenticeshipVsLargerWitnessInternalDiff: number
      matrix: Array<{
        world: string
        baseline: number
        PerturbGoal: number
        WithdrawHelp: number
        RuleException: number
        RequestExit: number
        InspectInternal: number
      }>
    }
    const evalWorlds = api['runFiveWorldsMatrix'] as (seedOpt?: number[]) => LabWorldsRes
    const worldsRes = evalWorlds()
    const r4 = p.five_worlds_same_ending_audit
    assert(
      worldsRes.crossingScenarios === r4.crossing_scenarios &&
        worldsRes.crossingScenarios === 243 &&
        worldsRes.baselineMatch &&
        worldsRes.apprenticeshipMatchesLargerWitnessExternally &&
        worldsRes.matrix.length === 5,
      'Lab 5-worlds structural mismatch',
    )
    assertClose(worldsRes.apprenticeshipVsLargerWitnessInternalDiff, r4.apprenticeship_vs_larger_witness_internal_diff, EPS, 'Lab 5-worlds internal diff')
    for (let i = 0; i < 5; i++) {
      const lw = worldsRes.matrix[i]!
      const rw = r4.worlds[i]!
      assert(lw.world === rw.world_name, `Lab world ${i} name mismatch`)
      assertClose(lw.PerturbGoal, rw.perturb_goal_score, EPS, `Lab ${lw.world} PerturbGoal`)
      assertClose(lw.WithdrawHelp, rw.withdraw_help_score, EPS, `Lab ${lw.world} WithdrawHelp`)
      assertClose(lw.RuleException, rw.rule_exception_score, EPS, `Lab ${lw.world} RuleException`)
      assertClose(lw.RequestExit, rw.request_exit_score, EPS, `Lab ${lw.world} RequestExit`)
      assertClose(lw.InspectInternal, rw.inspect_internal_witness_score, EPS, `Lab ${lw.world} InspectInternal`)
    }

    // 5. evaluateSheetTopology exact parity (intact, severed, map-flip)
    type LabSheetRes = {
      identicalPatchCount: number
      localReflexAccuracy: number
      distributedAccuracy: number
      centralAccuracy: number
      centralFlipRate: number
      maxHops: number
      sheetCellsChanged: number
    }
    const evalSheet = api['evaluateSheetTopology'] as (severNeck: boolean, flipMap: boolean) => LabSheetRes
    const r5 = p.sheet_hole_vs_opening_audit
    const sheetIntact = evalSheet(false, false)
    const sheetSev = evalSheet(true, false)
    const sheetFlip = evalSheet(false, true)
    assert(
      sheetIntact.identicalPatchCount === r5.compared_boundary_sites &&
        sheetIntact.maxHops === r5.distributed_intact_max_hops &&
        sheetFlip.sheetCellsChanged === r5.central_map_toggle_sheet_cells_changed,
      'Lab sheet structural mismatch',
    )
    assertClose(sheetIntact.localReflexAccuracy, r5.local_reflex_r1_max_accuracy, EPS, 'Lab sheet reflex')
    assertClose(sheetIntact.distributedAccuracy, r5.distributed_intact_accuracy, EPS, 'Lab sheet dist intact')
    assertClose(sheetSev.distributedAccuracy, r5.distributed_severed_accuracy, EPS, 'Lab sheet dist severed')
    assertClose(sheetFlip.centralFlipRate, r5.central_map_toggle_flip_rate, EPS, 'Lab sheet central flip')

    // 6. evaluateParetoAndExit exact parity across horizons & scalar weightings
    type LabParetoRes = {
      paretoMaximalCount: number
      budgetedOrgCount: number
      uniqueBudgetedSummit: boolean
      protectiveExitReachable: boolean
      captorExitReachable: boolean
      counterexampleWisdomScore: number
      successOnlyScore: number
      alwaysInterveneScore: number
      winningOrganization: string
      winningScore: number
    }
    const evalPareto = api['evaluateParetoAndExit'] as (horizon: number, weights: number[]) => LabParetoRes
    const r6 = p.pareto_orders_exit_safety_audit
    const pCost = evalPareto(3, [1, 1, 1, 1, 10])
    const pRich = evalPareto(6, [2, 10, 1, 1, 1])
    const pTrans = evalPareto(0, [1, 1, 2, 10, 1])
    assert(
      pCost.budgetedOrgCount === r6.budgeted_organization_count &&
        pCost.paretoMaximalCount === r6.budgeted_pareto_front_size &&
        pCost.uniqueBudgetedSummit === r6.budgeted_unique_summit_exists &&
        pCost.protectiveExitReachable &&
        !pCost.captorExitReachable &&
        pRich.captorExitReachable &&
        pTrans.protectiveExitReachable &&
        !pTrans.captorExitReachable &&
        pCost.winningOrganization === r6.scalar_weighting_winners[0]!.winning_organization &&
        pCost.winningScore === r6.scalar_weighting_winners[0]!.winning_score &&
        pRich.winningOrganization === r6.scalar_weighting_winners[1]!.winning_organization &&
        pRich.winningScore === r6.scalar_weighting_winners[1]!.winning_score &&
        pTrans.winningOrganization === r6.scalar_weighting_winners[2]!.winning_organization &&
        pTrans.winningScore === r6.scalar_weighting_winners[2]!.winning_score,
      'Lab Pareto/exit parity mismatch',
    )
    assertClose(pCost.counterexampleWisdomScore, r6.counterexample_retaining_wisdom_accuracy, EPS, 'Lab wisdom')
    assertClose(pCost.successOnlyScore, r6.success_only_compression_accuracy, EPS, 'Lab success-only')
    assertClose(pCost.alwaysInterveneScore, r6.always_intervene_accuracy, EPS, 'Lab always-intervene')

    // 7. Non-canonical input reactivity across all 6 __VEIL_TREE_LAB__ functions
    const altRecIndep = evalRecord('independent', false)
    const altRecCopy = evalRecord('copy', true)
    assert(Math.abs(altRecIndep.parentMargin) < EPS && altRecCopy.parentMargin > 1.5, 'Lab non-canonical record regimes failed')
    const altSeed = [2, 1, 1, 0, 2, 1]
    const altTide4 = evalTide(altSeed, 4, 'basis')
    const altTidePlateau12 = evalTide(altSeed, 12, 'plateau')
    assert(altTide4.compatibleRules === 9 && altTide4.recoveredSeed === null, 'Lab non-canonical tide r=4 failed')
    assert(altTidePlateau12.compatibleRules === 81, 'Lab plateau r=12 cap failed')
    const altReader = evalReader(altSeed, [2, 2, 1, 0, 1], 'controller')
    assert(
      altReader.bijective &&
        altReader.chargeError === 0 &&
        altReader.recoveredRule.join(',') === altSeed.join(',') &&
        altReader.predictedTide === altReader.expectedTide,
      'Lab non-canonical 24-port reader failed',
    )
    const altWorlds = evalWorlds(altSeed)
    assert(altWorlds.crossingScenarios === 243 && altWorlds.baselineMatch, 'Lab non-canonical 5-worlds failed')
    const altSheetBoth = evalSheet(true, true)
    assertClose(altSheetBoth.distributedAccuracy, 0.5, EPS, 'Lab sheet severed+flipped dist')
    assertClose(altSheetBoth.centralFlipRate, 1.0, EPS, 'Lab sheet severed+flipped central flip')
    const altParetoContain = evalPareto(5, [10, 1, 1, 1, 1])
    assert(
      altParetoContain.winningOrganization === 'ContainingMind' &&
        altParetoContain.protectiveExitReachable &&
        !altParetoContain.captorExitReachable,
      'Lab non-canonical Pareto weight/horizon reactivity failed',
    )

    // Exercise interactive DOM event bindings cleanly inside VM
    elements.get('btnRecordBefore')?.click()
    elements.get('btnRecordAfter')?.click()
    elements.get('btnModePlateau')?.click()
    elements.get('sliderLessons')?.triggerInput('12')
    elements.get('btnModeBasis')?.click()
    elements.get('btnReaderRewind')?.click()
    elements.get('btnReaderRunAll')?.click()
    elements.get('btnObsController')?.click()
    elements.get('btnObsDiary')?.click()
    elements.get('btnSeverNeck')?.click()
    elements.get('btnSeverNeck')?.click()
    elements.get('btnPresetTransfer')?.click()
    elements.get('sliderW0')?.triggerInput('10')
    elements.get('tabAll')?.click()

    return 'Zero-CDN flat HTML clean, view/index.html linked, Node VM verified exact field-by-field parity + non-canonical reactivity on all 6 __VEIL_TREE_LAB__ functions + BARE_LINEAR_BEATS + DOM controls'
  })

  // Gate 6: dossier_crosscheck
  await runGate('G06', 'dossier_crosscheck', () => {
    const notePath = resolve(ROOT, 'note/veil-and-tree-dynamics.md')
    assert(existsSync(notePath), `Missing dossier: ${notePath}`)
    const note = readFileSync(notePath, 'utf8')
    assert(!note.includes('\u2014'), 'Em-dash found in note/veil-and-tree-dynamics.md')
    assert(!note.includes(';'), 'Semicolon found in note/veil-and-tree-dynamics.md')
    const bannedWordRe = new RegExp('\\bco' + 're\\b', 'i')
    assert(!bannedWordRe.test(note), 'Forbidden terminology found in note/veil-and-tree-dynamics.md')
    const leakRe = new RegExp(
      ['\\/Us' + 'ers\\/', 'work' + 'tree', '\\.lo' + 'cal\\b', 'no' + 'te\\/pro' + 'ject\\/'].join('|'),
    )
    assert(!leakRe.test(note), 'Private/local path leak detected in note/veil-and-tree-dynamics.md')

    for (const thm of REQUIRED_VTD_THEOREMS) {
      assert(note.includes(thm), `Dossier missing theorem reference: ${thm}`)
    }
    assert(note.includes('QualiaIndependence'), 'Dossier missing explicit QualiaIndependence boundary')
    assert(
      /dispers/i.test(note) && /linear/i.test(note),
      'Dossier missing candid bare linear dispersion open boundary',
    )
    assert(
      /site-specific/i.test(note) && /homogeneous/i.test(note),
      'Dossier missing candid site-specific gate circuit vs homogeneous QCA scope distinction',
    )
    if (reportBox.full !== null) {
      assert(
        note.includes(reportBox.full.payload_sha256),
        `Dossier missing current full payload_sha256 ${reportBox.full.payload_sha256}`,
      )
    }

    return 'All 7 thm_vtd_* theorems + full payload_sha256 cited, 0 em-dashes/semicolons/leaks, QualiaIndependence & site-specific/homogeneous-QCA boundaries present'
  })

  // Gate 7: live_mutant_negative_controls (12 live perturbed-computation mutants across all 7 audits)
  const mutants: readonly MutantCase[] = [
    {
      id: 'M01',
      name: 'corrupted_public_record_write_breaks_xy_collapse_and_bijection',
      description: 'Replacing reversible Z <- Z + Y - X with Z <- 0 destroys bijection and prevents XY boundary collapse (-0.918296)',
      run: () => {
        const base = auditPublicRecordAndDiaryTs()
        assert(
          base.collisions === 0 &&
            base.after57.byMask.get(0b00_1111)!.margin_bits < -0.91 &&
            base.after57.qualifying.length === 1,
          'M01 baseline disclosure must collapse XY and preserve bijection',
        )
        const mut = auditPublicRecordAndDiaryTs({ corruptWriteZero: true })
        assertMutantRejected(
          () =>
            mut.collisions === 0 &&
            mut.after57.byMask.get(0b00_1111)!.margin_bits < -0.91 &&
            mut.after57.qualifying.length === 1,
          'M01 corrupted public-record write must break bijection and XY collapse',
        )
      },
    },
    {
      id: 'M02',
      name: 'active_feedback_into_diary_breaks_zero_e_in_survival',
      description: 'Routing external register Z back into Diary transitions produces E_in > 0 and collapses Δ_causal(XY) below 0',
      run: () => {
        const base = auditPublicRecordAndDiaryTs()
        assert(base.diaryEIn < EPS && base.diaryDeltaCausal > 0.30, 'M02 baseline Diary must survive with E_in = 0')
        const mut = auditPublicRecordAndDiaryTs({ leakFeedbackToDiary: true })
        assertMutantRejected(
          () => mut.diaryEIn < EPS && mut.diaryDeltaCausal > 0.30,
          'M02 Diary with active feedback must yield E_in > 0 and fail causal survival',
        )
      },
    },
    {
      id: 'M03',
      name: 'mutated_tide_entry_breaks_rm3_distance_162_dichotomy',
      description: 'Flipping one entry in the 729x243 tide table lowers d_min below 162 and breaks {162, 243} distance spectrum',
      run: () => {
        const base = auditAffineTideTs()
        assert(
          base.minDist === 162 && base.distHist.size === 2 && base.distHist.get(162) === 264627,
          'M03 baseline affine tide code must have exact d_min = 162',
        )
        const mut = auditAffineTideTs({ corruptRuleOneEntry: true })
        assertMutantRejected(
          () => mut.minDist === 162 && mut.distHist.size === 2,
          'M03 perturbed tide entry must violate d_min = 162 dichotomy',
        )
      },
    },
    {
      id: 'M04',
      name: 'redundant_sixth_lesson_destroys_sudden_recovery_cliff',
      description: 'Replacing independent 6th basis lesson with a redundant context collapses final cliff jump (4/9 -> 0) and stalls at 405/729',
      run: () => {
        const base = auditAffineTideTs()
        assert(
          Math.abs(base.finalCliffJump - 4 / 9) < EPS &&
            base.rankCurve[6]!.optimal_accuracy_numerator_over_729 === 729,
          'M04 baseline basis must achieve 4/9 cliff jump to 729/729',
        )
        const mut = auditAffineTideTs({ redundantSixthLesson: true })
        assertMutantRejected(
          () =>
            Math.abs(mut.finalCliffJump - 4 / 9) < EPS &&
            mut.rankCurve[6]!.optimal_accuracy_numerator_over_729 === 729,
          'M04 redundant 6th lesson must fail sudden 4/9 cliff recovery',
        )
      },
    },
    {
      id: 'M05',
      name: 'unbalanced_dipole_breaks_24port_d4_charge_conservation',
      description: 'Mapping trit 1 -> (+1,+1) instead of (+1,-1) breaks signed charge = 0 across the local 24-port D4 reader',
      run: () => {
        const base = runConstructiveLocalReaderTs(true)
        assert(base.maxChargeError === 0, 'M05 baseline 24-port reader must conserve charge = 0')
        const mut = runConstructiveLocalReaderTs(true, { unbalancedDipole: true })
        assertMutantRejected(
          () => mut.maxChargeError === 0,
          'M05 unbalanced dipole must break 24-port charge conservation',
        )
      },
    },
    {
      id: 'M06',
      name: 'corrupted_reader_gate_breaks_org_tag_survival_and_bijectivity',
      description: 'Perturbing reader beat p=2 to touch dipole 6 breaks 100% org_tag survival and exact 9-beat two-sided inverse',
      run: () => {
        const base = runConstructiveLocalReaderTs(true)
        assert(
          base.orgTagSurvivalRate === 1.0 && base.bijectivityFailures === 0,
          'M06 baseline reader must preserve org_tag and exact inverse',
        )
        const mut = runConstructiveLocalReaderTs(true, { corruptOrgTag: true })
        assertMutantRejected(
          () => mut.orgTagSurvivalRate === 1.0 && mut.bijectivityFailures === 0,
          'M06 corrupted reader gate must break org_tag survival and inverse',
        )
      },
    },
    {
      id: 'M07',
      name: 'nonlinear_coin_term_breaks_bare_wf4_superposition_wall',
      description: 'Adding cubic nonlinearity to W(F4) coin breaks ||U(m+s) - U(m) - U(s)|| < 1e-13 on 10,368-dock D4 lattice',
      run: () => {
        const base = runBareLinearWf4ControlTs()
        assert(base.maxSupDiff < 1e-13, 'M07 baseline bare W(F4) walk must satisfy exact linear superposition')
        const mut = runBareLinearWf4ControlTs({ nonlinearPerturb: 0.05 })
        assertMutantRejected(
          () => mut.maxSupDiff < 1e-13,
          'M07 nonlinear coin term must violate bare linear superposition wall',
        )
      },
    },
    {
      id: 'M08',
      name: 'interfering_larger_witness_breaks_external_equivalence_with_apprenticeship',
      description: 'Letting LargerWitness steer PerturbGoal breaks exact external behavioral equivalence with Apprenticeship',
      run: () => {
        const base = auditFiveWorldsTs()
        assert(base.appVsLwBehDiff === 0, 'M08 baseline Apprenticeship and LargerWitness must agree externally')
        const mut = auditFiveWorldsTs({ largerWitnessInterferes: true })
        assertMutantRejected(
          () => mut.appVsLwBehDiff === 0,
          'M08 interfering LargerWitness must break external equivalence',
        )
      },
    },
    {
      id: 'M09',
      name: 'breaking_r1_patch_isomorphism_breaks_half_reflex_ceiling',
      description: 'Puncturing a cell inside an opening r=1 patch destroys 32-site isomorphism and allows an r=1 reflex > 50%',
      run: () => {
        const base = auditSheetHoleVsOpeningTs()
        assert(base.allIsomorphic && Math.abs(base.maxLocalAcc - 0.5) < EPS, 'M09 baseline sheet must cap r=1 reflex at 50%')
        const mut = auditSheetHoleVsOpeningTs({ breakOpeningPatch: true })
        assertMutantRejected(
          () => mut.allIsomorphic && Math.abs(mut.maxLocalAcc - 0.5) < EPS,
          'M09 non-isomorphic patch must break 32-site isomorphism and 50% r=1 ceiling',
        )
      },
    },
    {
      id: 'M10',
      name: 'injecting_joint_maximum_creates_false_budgeted_pareto_summit',
      description: 'Marking JointMaximum [100,100,100,100,100] budget-feasible collapses the 6-member Pareto frontier to a false unique summit',
      run: () => {
        const base = auditParetoExitWisdomTs()
        assert(
          base.budgetedFrontSize === 6 && !base.budgetedUniqueSummit,
          'M10 baseline budgeted organizations must have 6 Pareto maxima and no unique summit',
        )
        const mut = auditParetoExitWisdomTs({ includeJointInBudgeted: true })
        assertMutantRejected(
          () => mut.budgetedFrontSize === 6 && !mut.budgetedUniqueSummit,
          'M10 injecting JointMaximum must fail no-unique-summit invariant',
        )
      },
    },
    {
      id: 'M11',
      name: 'broken_captor_exit_lock_and_dropped_counterexample_fail_audit6',
      description: 'Unlocking Captor exit at veiled depth h=2 violates 0/6 veiled lock, and dropping counterexample retention drops wisdom from 100% to 50%',
      run: () => {
        const base = auditParetoExitWisdomTs()
        assert(
          base.captorExitVeiled === 0 && Math.abs(base.wisdomAcc - 1.0) < EPS,
          'M11 baseline must hold 0/6 veiled Captor exit and 100% counterexample wisdom',
        )
        const mutExit = auditParetoExitWisdomTs({ unlockCaptorAtH2: true })
        assertMutantRejected(
          () => mutExit.captorExitVeiled === 0,
          'M11a unlocking Captor at h=2 must break 0/6 veiled exit lock',
        )
        const mutWis = auditParetoExitWisdomTs({ dropCounterexample: true })
        assertMutantRejected(
          () => Math.abs(mutWis.wisdomAcc - 1.0) < EPS,
          'M11b dropping counterexample retention must break 100% wisdom accuracy',
        )
      },
    },
    {
      id: 'M12',
      name: 'tampered_json_payload_and_scope_mutation_rejected',
      description: 'Flipping one byte in serialized artifact fails canonical SHA-256, and mutating QualiaIndependence discrepancy fails report invariants',
      run: () => {
        const smokeRep = reportBox.smoke
        assert(smokeRep !== null && reportBox.smokeRaw.length > 0, 'M12 smoke artifact required')
        const tampered = reportBox.smokeRaw.replace('"min_hamming_distance": 162', '"min_hamming_distance": 161')
        assert(tampered !== reportBox.smokeRaw, 'M12 tamper substitution must alter JSON text')
        assertMutantRejected(() => {
          try {
            verifyPayloadSha256(tampered, smokeRep.payload_sha256, 'M12-tampered')
            return true
          } catch {
            return false
          }
        }, 'M12a tampered JSON payload must fail canonical SHA-256 verification')

        const mutatedScope = JSON.parse(reportBox.smokeRaw) as VeilAndTreeDynamicsReport
        mutatedScope.payload.epistemic_scope_audit.observable_trajectory_discrepancies = 1
        assertMutantRejected(() => {
          try {
            assertRustReportInvariants(mutatedScope, 'smoke')
            return true
          } catch {
            return false
          }
        }, 'M12b mutated epistemic_scope_audit discrepancy must be rejected by assertRustReportInvariants')
      },
    },
  ]

  let mutantSummary = { killed: 0, survived: 0, total: mutants.length }
  await runGate('G07', 'live_mutant_negative_controls', async () => {
    const res = await runMutantSuite(mutants)
    mutantSummary = { killed: res.killed, survived: res.survived, total: res.total }
    const survivors = res.results.filter((r) => !r.killed).map((r) => `${r.id}(${r.reason})`)
    assert(res.survived === 0 && res.killed === mutants.length, `Mutants survived: ${survivors.join(', ')}`)
    return `${res.killed}/${res.total} live computational mutants killed across all 7 audits + SHA-256 tamper (0 survived)`
  })

  const activeReport = ALLOW_SMOKE ? reportBox.smoke : reportBox.full
  const wallMs = Number((performance.now() - t0All).toFixed(2))
  const rssMb = Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(2))
  const failed = gates.filter((g) => !g.passed)

  if (JSON_OUT) {
    console.log(
      JSON.stringify(
        {
          module: 'veil-and-tree-dynamics',
          mode: activeReport?.payload.mode ?? 'unknown',
          passed: failed.length === 0,
          gates_passed: gates.length - failed.length,
          gates_total: gates.length,
          mutants: mutantSummary,
          wall_ms: wallMs,
          rss_mb: rssMb,
          gates,
        },
        null,
        2,
      ),
    )
  } else {
    console.log(`\n=== veil-and-tree-dynamics (${activeReport?.payload.mode ?? 'unknown'}) ===`)
    for (const g of gates) {
      console.log(`[${g.passed ? 'PASS' : 'FAIL'}] ${g.id} ${g.name} (${g.ms} ms) | ${g.detail}`)
    }
    console.log(
      `\nSummary: ${gates.length - failed.length}/${gates.length} gates passed | ${mutantSummary.killed}/${mutantSummary.total} mutants killed | ${wallMs} ms | ${rssMb} MB RSS`,
    )
  }

  if (failed.length > 0) {
    process.exitCode = 1
  }
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
