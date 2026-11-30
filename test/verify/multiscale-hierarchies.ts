// =================================================================================================
// CONNECTED-FABRIC MULTISCALE HIERARCHIES 8-GATE FAIL-CLOSED VERIFICATION SUITE
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero randomness, zero PRNGs), strict TypeScript (--strict --noUncheckedIndexedAccess),
// resolves all paths against ROOT_DIR via import.meta.url (zero working-directory dependence),
// fast (< 1 s), fail-closed (hard assert() on all 8 gates).
//
// CLI flags:
//   --rust-json <path>  Override default results-full.json artifact path
//   --allow-smoke       Allow smoke-mode Rust artifact during fast local verification
//
// =================================================================================================

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, isAbsolute, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  ROOT_DIR,
  'code/compute/multiscale/multiscale-hierarchies-rust/results-full.json',
)

const START_MS = performance.now()

type CliOptions = {
  readonly rustJsonPath: string
  readonly allowSmoke: boolean
}

function parseCli(): CliOptions {
  const args = process.argv.slice(2)
  let rustJsonPath = DEFAULT_RUST_FULL_PATH
  let allowSmoke = false
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === '--rust-json') {
      const next = args[i + 1]
      if (!next) {
        throw new Error('--rust-json requires a path argument')
      }
      rustJsonPath = isAbsolute(next) ? next : resolve(ROOT_DIR, next)
      i++
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
    } else {
      throw new Error(`Unsupported argument: ${arg ?? ''}`)
    }
  }
  return { rustJsonPath, allowSmoke }
}

type GateRecord = {
  readonly id: string
  readonly tier: 'Tier A' | 'Tier A/B' | 'Tier B' | 'Tier C'
  readonly name: string
  readonly passed: boolean
  readonly summary: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`ASSERTION FAILED: ${msg}`)
  }
}

function assertFinite(val: unknown, label: string): number {
  assert(typeof val === 'number' && Number.isFinite(val), `${label} must be a finite number`)
  return val
}

function recordGate(
  id: string,
  tier: GateRecord['tier'],
  name: string,
  fn: () => string,
): void {
  const t0 = performance.now()
  const summary = fn()
  const ms = performance.now() - t0
  GATES.push({ id, tier, name, passed: true, summary, ms })
  console.log(`  [PASS] ${id} (${tier}) ${name} (${ms.toFixed(1)} ms) :: ${summary}`)
}

// =================================================================================================
// JSON ARTIFACT SCHEMA TYPES
// =================================================================================================

type RgTransitionRow = {
  readonly from: string
  readonly to: string
  readonly dim_from: number
  readonly dim_to: number
  readonly retraction_err: number
  readonly commutation_defect_subspace_smooth: number
  readonly commutation_defect_generic: number
  readonly commutation_defect_op_norm: number
  readonly lipschitz_downstream: number
}

type ToleranceSweepRow = {
  readonly eps_tol: number
  readonly max_err_vs_micro: number
  readonly norm_conservation_err: number
  readonly amr_refined_fraction: number
  readonly op_speedup: number
}

type ScaleCe2Row = {
  readonly scale: string
  readonly states: number
  readonly det_norm: number
  readonly spec_norm: number
  readonly cp: number
  readonly determinism_bits: number
  readonly degeneracy_bits: number
  readonly effective_info_bits: number
  readonly ei_identity_residual: number
  readonly di_autonomy_residual_bits: number
}

type Ce2DeltaRow = {
  readonly from: string
  readonly to: string
  readonly delta_det_norm: number
  readonly delta_spec_norm: number
  readonly delta_cp: number
  readonly delta_ei_bits: number
}

type Ce2TowerBlock = {
  readonly source_description: string
  readonly scales: readonly ScaleCe2Row[]
  readonly apportioning: readonly Ce2DeltaRow[]
  readonly telescopic_cp_sum: number
  readonly cp_top_minus_bottom: number
  readonly telescopic_cp_err: number
  readonly telescopic_ei_sum: number
  readonly ei_top_minus_bottom: number
  readonly telescopic_ei_err: number
  readonly positive_cp_scale_count: number
  readonly positive_ei_scale_count: number
  readonly scrambled_di_residual_bits: number
}

type BindingScalingRow = {
  readonly n_exp10: number
  readonly hyp_radius: number
  readonly hyp_diameter_2r: number
  readonly hyp_boundary_ratio: number
  readonly z3_diameter_2r: number
  readonly z4_diameter_2r: number
  readonly z3_over_hyp_ratio: number
  readonly z4_over_hyp_ratio: number
}

type PolycentricRow = {
  readonly constituents: number
  readonly monolithic_latency_beats: number
  readonly monolithic_peak_load: number
  readonly monolithic_cap_overload: number
  readonly polycentric_depth: number
  readonly polycentric_up_beats: number
  readonly polycentric_latency_beats: number
  readonly polycentric_max_load: number
  readonly latency_speedup: number
}

type MultiscaleArtifact = {
  readonly engine: string
  readonly mode: 'smoke' | 'full'
  readonly deterministic_zero_prng: boolean
  readonly threads: number
  readonly runtime_ms: number
  readonly scale_tower: {
    readonly l0_substrate: {
      readonly docks: number
      readonly slots_per_dock: number
      readonly d4_vertex_degree: number
      readonly d4_edges: number
      readonly coin_alpha: number
      readonly lambda0_substep_delta: number
      readonly coxeter_stabilizer_order: number
      readonly radius2_shells: readonly number[]
      readonly radius2_origin_4_cycles: number
      readonly patch_internal_edges: number
      readonly patch_closed_4_cycles: number
      readonly inconsistent_steps: number
      readonly returns_exactly: boolean
      readonly gram_exact: boolean
      readonly steps: number
      readonly unitarity_frobenius_err: number
      readonly initial_norm: number
      readonly initial_charge: number
      readonly norm_conservation_err: number
      readonly charge_conservation_err: number
    }
    readonly l1_particles: {
      readonly tier: string
      readonly coupled_from_l0: boolean
      readonly t_hop_from_l0: number
      readonly v_bind_from_l0: number
      readonly h2_max_asymmetry: number
      readonly h3_max_asymmetry: number
      readonly doublon_spectral_gap: number
      readonly trion_spectral_gap: number
    }
    readonly l2_atoms: {
      readonly tier: string
      readonly coupled_from_l1: boolean
      readonly core_gap: number
      readonly outer_shell_gap: number
      readonly adiabatic_ratio: number
    }
    readonly l3_molecules: {
      readonly tier: string
      readonly coupled_from_l2: boolean
      readonly energy_barrier: number
      readonly metastability_ratio: number
    }
    readonly l4_cells: {
      readonly cells: number
      readonly steps: number
      readonly trits_per_cell: number
      readonly closed_bath_trits_per_cell: number
      readonly blanket_power_iters: number
      readonly markov_blanket_factorization_defect: number
      readonly conditional_mutual_info_bits: number
      readonly leak_control_eps: number
      readonly leak_control_cmi_bits: number
      readonly gate_bijective_verified: boolean
      readonly gate_states_checked: number
      readonly landauer_hardcoded_multiplier: boolean
      readonly open_sink_final_error: number
      readonly open_sink_mean_error: number
      readonly closed_box_final_error: number
      readonly closed_box_mean_error: number
      readonly closed_box_monotonic_rise: boolean
      readonly entropy_exported_total_nats: number
      readonly landauer_min_total_nats: number
      readonly landauer_export_ratio: number
      readonly open_trace_sampled: readonly number[]
      readonly closed_trace_sampled: readonly number[]
    }
    readonly l5_selves: {
      readonly selves: number
      readonly steps: number
      readonly coupled_from_l4: boolean
      readonly dynamically_derived_axes: boolean
      readonly coupled_synergy_wb_bits: number
      readonly coupled_interaction_info_bits: number
      readonly uncoupled_synergy_wb_bits: number
      readonly uncoupled_interaction_info_bits: number
      readonly retention_acf_lag1: number
      readonly retention_acf_lags: readonly number[]
      readonly tau_acf_measured: number
      readonly te_internal_bits: number
      readonly te_sensory_bits: number
      readonly agency_axes: {
        readonly alpha: number
        readonly d: number
        readonly C: number
        readonly W: number
        readonly A: number
        readonly w_Sj: number
      }
    }
    readonly l6_federations: {
      readonly depth_r: number
      readonly branching_b: number
      readonly virtual_constituents: number
      readonly max_node_degree: number
      readonly coordination_latency_beats: number
      readonly coherence_final: number
    }
    readonly rg_label_note: string
    readonly rg_transitions: readonly RgTransitionRow[]
    readonly tower_1step_smooth_defect: number
    readonly tower_1step_smooth_bound: number
    readonly tower_1step_smooth_bound_satisfied: boolean
    readonly tower_1step_generic_defect: number
    readonly tower_1step_generic_bound: number
    readonly tower_1step_generic_bound_satisfied: boolean
    readonly tower_tstep_steps: number
    readonly tower_tstep_smooth_defect: number
    readonly tower_tstep_generic_defect: number
    readonly tower_tstep_smooth_rel_defect: number
    readonly tower_tstep_generic_rel_defect: number
    readonly tower_cancellation_ratio: number
  }
  readonly multiscale_optimization: {
    readonly grid_w: number
    readonly grid_h: number
    readonly blocks: number
    readonly slots_per_block: number
    readonly macro_steps: number
    readonly substeps_per_macro: number
    readonly coin_alpha: number
    readonly theta_edge: number
    readonly lambda0_substep_delta: number
    readonly spatially_varying_hmm: boolean
    readonly zero_tol_bypass_removed: boolean
    readonly eps_tol: number
    readonly ops_micro: number
    readonly ops_multiscale: number
    readonly op_speedup: number
    readonly wall_ms_micro: number
    readonly wall_ms_multiscale: number
    readonly wall_clock_speedup: number
    readonly max_err_vs_micro: number
    readonly amr_norm_conservation_err: number
    readonly amr_refined_fraction: number
    readonly coarse_hmm_fraction: number
    readonly tolerance_sweep: readonly ToleranceSweepRow[]
    readonly zero_tol_refined_fraction: number
    readonly zero_tol_max_err: number
    readonly hashlife_discrete: {
      readonly grid_size: number
      readonly steps_advanced: number
      readonly unique_canonical_nodes: number
      readonly hashlife_cache_hits: number
      readonly ops_brute: number
      readonly ops_hashlife: number
      readonly hashlife_op_speedup: number
      readonly exact_cell_mismatches: number
    }
  }
  readonly causal_emergence: {
    readonly dynamical_chain_l3: Ce2TowerBlock
    readonly benchmark_7scale_tpm: Ce2TowerBlock
  }
  readonly hoisting_escrow: {
    readonly raw_topk_non_associativity_frob: number
    readonly single_projector_idempotent_err: number
    readonly single_projector_pcp_minus_pc_frob: number
    readonly single_projector_non_associativity_frob: number
    readonly escrow_associativity_err: number
    readonly escrow_interface_dim: number
    readonly escrow_space_cost_note: string
    readonly commuting_projector_idempotent_err: number
    readonly commuting_ops_non_commutativity_frob: number
    readonly commuting_invariant_closure_err: number
    readonly commuting_rank2_interface_dim: number
    readonly commuting_rank2_associativity_err: number
    readonly commuting_rank2_vs_full_err: number
    readonly suppression_factor: number
  }
  readonly negative_controls: {
    readonly steinberg_lambda: number
    readonly steinberg_base_shells: readonly number[]
    readonly binding_latency_scaling: readonly BindingScalingRow[]
    readonly polycentric_vs_monolithic: readonly PolycentricRow[]
    readonly packet_routing_simulation: {
      readonly agents: number
      readonly instantiated_nodes: number
      readonly tree_depth: number
      readonly max_node_degree_verified: number
      readonly monolithic_drain_beats: number
      readonly monolithic_max_queue: number
      readonly polycentric_lossless_drain_beats: number
      readonly polycentric_lossless_max_queue: number
      readonly polycentric_summary_up_beats: number
      readonly polycentric_summary_drain_beats: number
      readonly polycentric_summary_max_node_load: number
      readonly summary_checksum_expected: number
      readonly summary_checksum_actual: number
      readonly summary_checksum_err: number
    }
  }
  readonly visual_fabric: {
    readonly d4_24cell: {
      readonly vertices_2d: readonly (readonly number[])[]
      readonly roots_4d: readonly (readonly number[])[]
      readonly edges: readonly (readonly number[])[]
      readonly beats: readonly {
        readonly beat: number
        readonly amplitudes: readonly number[]
        readonly signed_charges: readonly number[]
        readonly ternary_signs: readonly number[]
      }[]
    }
    readonly connected_fabric_2d: {
      readonly grid_w: number
      readonly grid_h: number
      readonly snapshots: readonly {
        readonly beat: number
        readonly error_vs_micro: number
        readonly norm_err: number
        readonly refined_count: number
        readonly amplitudes: readonly number[]
        readonly refined_mask: readonly number[]
      }[]
    }
    readonly l4_register_traces: {
      readonly cycles: readonly number[]
      readonly open_error: readonly number[]
      readonly closed_error: readonly number[]
      readonly open_bath_entropy_nats: readonly number[]
      readonly open_landauer_min_nats: readonly number[]
    }
    readonly l5_workspace_traces: {
      readonly steps: readonly number[]
      readonly coupled_coherence: readonly number[]
      readonly coupled_workspace_psi: readonly number[]
      readonly uncoupled_workspace_psi: readonly number[]
      readonly coupled_retention: readonly number[]
      readonly coupled_synergy_bits: number
      readonly uncoupled_synergy_bits: number
    }
    readonly l6_hyperbolic_tree: {
      readonly nodes: readonly {
        readonly id: number
        readonly parent: number
        readonly depth: number
        readonly x: number
        readonly y: number
        readonly degree: number
      }[]
      readonly queue_beats: readonly {
        readonly beat: number
        readonly monolithic_queue: number
        readonly polycentric_summary_queue: number
        readonly polycentric_lossless_queue: number
      }[]
    }
  }
  readonly tier_disclosure: {
    readonly tier_a_exact: readonly string[]
    readonly tier_b_effective: readonly string[]
    readonly tier_c_quarantined: {
      readonly quarantined: boolean
      readonly proven_by_simulation: boolean
      readonly items: readonly string[]
    }
  }
}

// =================================================================================================
// INDEPENDENT TYPESCRIPT MATHEMATICAL CROSS-CHECKS
// =================================================================================================

function solveSteinbergLambdaTs(): number {
  let lo = 18.2787
  let hi = 18.2788
  for (let i = 0; i < 64; i++) {
    const mid = 0.5 * (lo + hi)
    const poly = mid * mid * mid - 21 * mid * mid + 51 * mid - 23
    if (poly < 0) lo = mid
    else hi = mid
  }
  return 0.5 * (lo + hi)
}

function steinbergShellsBigInt(maxR: number): bigint[] {
  const s: bigint[] = [1n, 24n, 456n, 8376n]
  while (s.length <= maxR) {
    const k = s.length
    s.push(21n * s[k - 1]! - 51n * s[k - 2]! + 23n * s[k - 3]!)
  }
  return s.slice(0, maxR + 1)
}

function z3VolumeBigInt(r: bigint): bigint {
  return (4n * r * r * r + 6n * r * r + 8n * r + 3n) / 3n
}

function z4VolumeBigInt(r: bigint): bigint {
  return (2n * r * r * r * r + 4n * r * r * r + 10n * r * r + 8n * r + 3n) / 3n
}

function minRadiusBigInt(target: bigint, volFn: (r: bigint) => bigint): bigint {
  let hi = 1n
  while (volFn(hi) < target) hi *= 2n
  let lo = 0n
  while (lo < hi) {
    const mid = (lo + hi) / 2n
    if (volFn(mid) >= target) hi = mid
    else lo = mid + 1n
  }
  return lo
}

function polycentricTreeDepthTs(n: number): number {
  // Root has degree 24; internal nodes have 1 parent + 23 children => capacity 24 * 23^{d-1}
  if (n <= 1) return 0
  let d = 1
  let cap = 24
  while (cap < n) {
    cap *= 23
    d++
  }
  return d
}

function mat4MulTs(
  a: readonly (readonly number[])[],
  b: readonly (readonly number[])[],
): number[][] {
  const out: number[][] = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      let sum = 0
      for (let k = 0; k < 4; k++) {
        sum += a[i]![k]! * b[k]![j]!
      }
      out[i]![j] = sum
    }
  }
  return out
}

function mat4FrobDiffTs(
  a: readonly (readonly number[])[],
  b: readonly (readonly number[])[],
): number {
  let sq = 0
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      const d = a[i]![j]! - b[i]![j]!
      sq += d * d
    }
  }
  return Math.sqrt(sq)
}

function encapsulateTop2Ts(m: readonly (readonly number[])[]): number[][] {
  const out: number[][] = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  for (let i = 0; i < 4; i++) {
    const idxs = [0, 1, 2, 3].sort((u, v) => Math.abs(m[i]![v]!) - Math.abs(m[i]![u]!))
    let sum = 0
    for (let k = 0; k < 2; k++) {
      const c = idxs[k]!
      out[i]![c] = m[i]![c]!
      sum += Math.abs(m[i]![c]!)
    }
    if (sum > 1e-15) {
      for (let c = 0; c < 4; c++) out[i]![c] = out[i]![c]! / sum
    }
  }
  return out
}

function verifyCe2Tower(block: Ce2TowerBlock, label: string, expectMinScales: number): void {
  assert(
    block.scales.length >= expectMinScales,
    `${label}: expected >= ${expectMinScales} scales, got ${block.scales.length}`,
  )
  assert(
    block.apportioning.length === block.scales.length - 1,
    `${label}: apportioning length mismatch`,
  )
  for (let k = 0; k < block.scales.length; k++) {
    const row = block.scales[k]!
    assert(row.scale.startsWith('S'), `${label}: scale ${row.scale} must use honest S-scale naming`)
    assertFinite(row.det_norm, `${label}[${k}].det_norm`)
    assertFinite(row.spec_norm, `${label}[${k}].spec_norm`)
    assertFinite(row.cp, `${label}[${k}].cp`)
    assert(
      row.det_norm >= -1e-12 && row.det_norm <= 1.0 + 1e-12,
      `${label}[${k}].det_norm out of [0,1]`,
    )
    assert(
      row.spec_norm >= -1e-12 && row.spec_norm <= 1.0 + 1e-12,
      `${label}[${k}].spec_norm out of [0,1]`,
    )
    assert(
      Math.abs(row.cp - (row.det_norm + row.spec_norm)) < 1e-11,
      `${label}[${k}]: CP != Det_norm + Spec_norm`,
    )
    assert(
      Math.abs(row.effective_info_bits - (row.determinism_bits - row.degeneracy_bits)) < 1e-11,
      `${label}[${k}]: EI != Det_bits - Deg_bits`,
    )
    assert(row.ei_identity_residual < 1e-12, `${label}[${k}]: ei_identity_residual too high`)
    if (k > 0) {
      assert(row.states < block.scales[k - 1]!.states, `${label}: state counts must decrease strictly`)
    }
  }

  let cpSum = 0
  let eiSum = 0
  let posCp = 0
  for (let k = 0; k < block.apportioning.length; k++) {
    const d = block.apportioning[k]!
    const s0 = block.scales[k]!
    const s1 = block.scales[k + 1]!
    const expDd = s1.det_norm - s0.det_norm
    const expDs = s1.spec_norm - s0.spec_norm
    const expDcp = expDd + expDs
    const expDei = s1.effective_info_bits - s0.effective_info_bits
    assert(Math.abs(d.delta_det_norm - expDd) < 1e-11, `${label}: delta_det_norm mismatch at ${k}`)
    assert(Math.abs(d.delta_spec_norm - expDs) < 1e-11, `${label}: delta_spec_norm mismatch at ${k}`)
    assert(Math.abs(d.delta_cp - expDcp) < 1e-11, `${label}: delta_cp != delta_det + delta_spec at ${k}`)
    assert(Math.abs(d.delta_ei_bits - expDei) < 1e-11, `${label}: delta_ei mismatch at ${k}`)
    cpSum += d.delta_cp
    eiSum += d.delta_ei_bits
    if (d.delta_cp > 1e-6) posCp++
  }
  const topCp = block.scales[block.scales.length - 1]!.cp - block.scales[0]!.cp
  const topEi =
    block.scales[block.scales.length - 1]!.effective_info_bits -
    block.scales[0]!.effective_info_bits
  assert(Math.abs(cpSum - topCp) < 1e-12, `${label}: CE 2.0 telescopic sum mismatch`)
  assert(block.telescopic_cp_err < 1e-12, `${label}: telescopic_cp_err >= 1e-12`)
  assert(Math.abs(eiSum - topEi) < 1e-12, `${label}: CE 1.0 telescopic sum mismatch`)
  assert(block.telescopic_ei_err < 1e-12, `${label}: telescopic_ei_err >= 1e-12`)
  assert(block.positive_cp_scale_count === posCp, `${label}: positive_cp_scale_count mismatch`)
}

// =================================================================================================
// PRIVATE HYGIENE & ANTI-SHORTCUT SCANNER (Constructed Patterns Never Self-Match)
// =================================================================================================

type HygieneRule = {
  readonly name: string
  readonly pattern: RegExp
}

function buildHygieneRules(): readonly HygieneRule[] {
  return [
    { name: 'home-path', pattern: new RegExp('/(Us' + 'ers|ho' + 'me)/[A-Za-z0-9._-]+/') },
    { name: 'windows-home-path', pattern: new RegExp('\\b[A-Za-z]:\\\\{1,2}Us' + 'ers\\\\{1,2}', 'i') },
    {
      name: 'local-hostname',
      pattern: new RegExp(
        '\\b[A-Za-z0-9][A-Za-z0-9-]*-[A-Za-z0-9-]*\\.lo' +
          'cal\\b|\\b[A-Za-z0-9-]+\\.lo' +
          'cal(?=[:/\'"`]|$)',
      ),
    },
    {
      name: 'mac-hostname',
      pattern: new RegExp(
        '\\b(?:Mac' + 'Book|Mac-?mi' + 'ni|Mac-?Stu' + 'dio|iM' + 'ac)(?:-[A-Za-z0-9]+)+\\b',
        'i',
      ),
    },
    {
      name: 'tool-install-path',
      pattern: new RegExp('\\.(?:n' + 'vm|f' + 'nm|vol' + 'ta|as' + 'df)/|/opt/home' + 'brew/|/usr/local/Cel' + 'lar/'),
    },
    { name: 'private-notes', pattern: new RegExp('\\bno' + 'te/pro' + 'ject/') },
    { name: 'private-checklist-id', pattern: new RegExp('\\bvi' + 'be-[a-z]+(?:-[a-z]+)*-\\d{4}\\b') },
    { name: 'portable-computer', pattern: new RegExp('\\blap' + 'tops?\\b', 'i') },
    { name: 'build-mac-tag', pattern: new RegExp('\\bM' + '3\\b') },
    { name: 'cloud-vm-tag', pattern: new RegExp('\\bdrop' + 'lets?\\b', 'i') },
    { name: 'all-caps-brand-ban', pattern: new RegExp('\\bVI' + 'BE\\b') },
    { name: 'parent-workspace', pattern: new RegExp('\\bba' + 'se/cr' + 'ew/|\\bta' + 'sk/te' + 'rm/') },
    { name: 'worktree-path', pattern: new RegExp('\\b[A-Za-z0-9_-]+\\.work' + 'tree/') },
    { name: 'math-random-ban', pattern: new RegExp('Ma' + 'th\\.ran' + 'dom') },
    { name: 'process-cwd-ban', pattern: new RegExp('proc' + 'ess\\.cw' + 'd\\s*\\(') },
  ]
}

function buildAntiShortcutRustRules(): readonly HygieneRule[] {
  return [
    { name: 'zero-tol-bypass-ban', pattern: new RegExp('if\\s+eps_tol\\s*==\\s*0\\.0') },
    { name: 'charge-copy-ban', pattern: new RegExp('let\\s+charge_err\\s*=\\s*max_norm_err') },
    { name: 'hardcoded-landauer-ban', pattern: new RegExp('sink_headroom_factor\\s*=\\s*1\\.18') },
    { name: 'all-caps-brand-ban', pattern: new RegExp('\\bVI' + 'BE\\b') },
  ]
}

function collectLeanMultiscaleFiles(dir: string, acc: string[]): void {
  if (!existsSync(dir)) return
  const entries = readdirSync(dir, { withFileTypes: true })
  for (const entry of entries) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) {
      collectLeanMultiscaleFiles(full, acc)
    } else if (entry.isFile() && entry.name.endsWith('.lean') && /multiscale/i.test(entry.name)) {
      acc.push(full)
    }
  }
}

// =================================================================================================
// MAIN FAIL-CLOSED 8-GATE EXECUTION
// =================================================================================================

function main(): void {
  const cli = parseCli()
  console.log('=== MULTISCALE HIERARCHIES 8-GATE FAIL-CLOSED VERIFIER ===')
  console.log(`Artifact: ${cli.rustJsonPath}`)
  console.log(`Allow smoke: ${cli.allowSmoke}`)

  assert(existsSync(cli.rustJsonPath), `Rust artifact not found at ${cli.rustJsonPath}`)
  const rawJson = readFileSync(cli.rustJsonPath, 'utf8')
  const badFloatMatch = /-0\.0+(?![0-9])|\bNaN\b|\bInfinity\b/.exec(rawJson)
  assert(
    badFloatMatch === null,
    `Raw JSON contains forbidden float token '${badFloatMatch?.[0] ?? ''}' at offset ${badFloatMatch?.index ?? -1}`,
  )
  const data = JSON.parse(rawJson) as MultiscaleArtifact

  assert(data.engine === 'multiscale-hierarchies-rust', `Unexpected engine: ${String(data.engine)}`)
  assert(data.mode === 'full' || data.mode === 'smoke', `Invalid mode: ${String(data.mode)}`)
  if (data.mode !== 'full' && !cli.allowSmoke) {
    throw new Error(
      `FAIL-CLOSED REJECTION: artifact mode is '${data.mode}', expected 'full' (pass --allow-smoke only for local smoke verification)`,
    )
  }
  assert(data.deterministic_zero_prng === true, 'deterministic_zero_prng must be true')
  assertFinite(data.runtime_ms, 'runtime_ms')
  const isFull = data.mode === 'full'

  // GATE 1: Exact {3,4,3,4} Coxeter Patch, Independent Charge Q, Honest RG0..RG6, Coupled L1..L3, L5, L6
  recordGate('G1', 'Tier A/B', 'Exact {3,4,3,4} Coxeter Patch, Charge Q, RG0..RG6 & Coupled Tiers', () => {
    const st = data.scale_tower
    const l0 = st.l0_substrate
    assert(l0.slots_per_dock === 24, `L0 slots_per_dock must be 24, got ${l0.slots_per_dock}`)
    assert(l0.d4_vertex_degree === 8, `L0 d4_vertex_degree must be 8, got ${l0.d4_vertex_degree}`)
    assert(l0.d4_edges === 96, `L0 d4_edges must be 96, got ${l0.d4_edges}`)
    assert(l0.docks >= 64, `L0 docks must be >= 64, got ${l0.docks}`)
    assert(Math.abs(l0.coin_alpha - 0.17) < 1e-12, `coin_alpha must be 0.17, got ${l0.coin_alpha}`)
    assert(
      assertFinite(l0.lambda0_substep_delta, 'l0.lambda0_substep_delta') > 0.5,
      `lambda0 must not freeze over substeps: |lambda0^4 - 1| = ${l0.lambda0_substep_delta}`,
    )
    assert(
      l0.coxeter_stabilizer_order === 1152,
      `W(F4) stabilizer must have order 1152, got ${l0.coxeter_stabilizer_order}`,
    )
    assert(
      l0.radius2_shells.length === 3 &&
        l0.radius2_shells[0] === 1 &&
        l0.radius2_shells[1] === 24 &&
        l0.radius2_shells[2] === 456,
      `Exact {3,4,3,4} radius-2 shells must be [1, 24, 456]`,
    )
    assert(l0.radius2_origin_4_cycles === 96, `Expected 96 origin 4-cycles, got ${l0.radius2_origin_4_cycles}`)
    assert(l0.patch_closed_4_cycles >= 10, `64-dock Coxeter patch must have >= 10 closed 4-cycles`)
    assert(l0.inconsistent_steps === 0, `Coxeter transport inconsistent_steps must be 0`)
    assert(l0.returns_exactly === true && l0.gram_exact === true, 'Coxeter exact return & Gram required')

    assert(assertFinite(l0.unitarity_frobenius_err, 'l0.unitarity_err') < 1e-13, 'L0 unitarity err >= 1e-13')
    assert(Math.abs(l0.initial_norm - 1.0) < 1e-12, 'L0 initial_norm must be 1.0')
    assert(
      Math.abs(l0.initial_charge - l0.initial_norm) > 0.5,
      `Signed charge Q (${l0.initial_charge}) must be genuinely distinct from norm N (${l0.initial_norm})`,
    )
    assert(assertFinite(l0.norm_conservation_err, 'l0.norm_err') < 1e-12, 'L0 norm err >= 1e-12')
    assert(assertFinite(l0.charge_conservation_err, 'l0.charge_err') < 1e-12, 'L0 charge err >= 1e-12')

    // Coupled Tier B L1 -> L2 -> L3 + exact symmetric L1 Hamiltonians
    const l1 = st.l1_particles
    assert(l1.coupled_from_l0 === true, 'L1 must be coupled from L0')
    assert(assertFinite(l1.h2_max_asymmetry, 'l1.h2_max_asymmetry') < 1e-14, 'L1 H2 not symmetric before diag')
    assert(assertFinite(l1.h3_max_asymmetry, 'l1.h3_max_asymmetry') < 1e-14, 'L1 H3 not symmetric before diag')
    assert(l1.doublon_spectral_gap > 0.5 && l1.trion_spectral_gap > 0.5, 'L1 bound gaps must exceed 0.5')

    const l2 = st.l2_atoms
    assert(l2.coupled_from_l1 === true, 'L2 must be coupled from L1')
    assert(l2.outer_shell_gap > 0 && l2.outer_shell_gap < l2.core_gap, 'L2 shell < core required')
    assert(l2.adiabatic_ratio > 0 && l2.adiabatic_ratio < 0.5, 'L2 adiabatic ratio out of (0, 0.5)')

    const l3 = st.l3_molecules
    assert(l3.coupled_from_l2 === true, 'L3 must be coupled from L2')
    assert(l3.energy_barrier > 1.0 && l3.metastability_ratio > 10.0, 'L3 barrier & metastability > 10 required')

    // L5 coupled from L4 + uncoupled negative control + mean-centered ACF + dynamic 6 axes
    const l5 = st.l5_selves
    assert(l5.selves >= (isFull ? 10 : 6), `L5 selves count too low: ${l5.selves}`)
    assert(l5.coupled_from_l4 === true && l5.dynamically_derived_axes === true, 'L5 must couple from L4 dynamically')
    assert(
      assertFinite(l5.coupled_synergy_wb_bits, 'l5.coupled_synergy_wb_bits') > 0.25,
      `L5 coupled WB synergy ${l5.coupled_synergy_wb_bits} <= 0.25 bits`,
    )
    assert(
      assertFinite(l5.coupled_interaction_info_bits, 'l5.coupled_ii') > 0.2,
      `L5 coupled interaction info ${l5.coupled_interaction_info_bits} <= 0.20 bits`,
    )
    assert(
      assertFinite(l5.uncoupled_synergy_wb_bits, 'l5.uncoupled_synergy_wb_bits') < 0.02,
      `L5 uncoupled negative control synergy ${l5.uncoupled_synergy_wb_bits} >= 0.02 bits`,
    )
    assert(
      assertFinite(l5.retention_acf_lag1, 'l5.retention_acf_lag1') > 0.5,
      `L5 mean-centered lag-1 ACF ${l5.retention_acf_lag1} <= 0.5`,
    )
    assert(l5.retention_acf_lags.length >= 6, 'Expected >= 6 centered ACF lags')
    assert(l5.te_internal_bits > 0 && l5.te_sensory_bits > 0, 'L5 transfer entropies must be positive')
    const ax = l5.agency_axes
    for (const v of [ax.alpha, ax.d, ax.C, ax.W, ax.A, ax.w_Sj]) {
      assertFinite(v, 'l5.agency_axis')
      assert(v > 0 && v <= 1.0 + 1e-12, `L5 agency axis out of (0, 1]: ${v}`)
    }

    // L6 polycentric federation
    const l6 = st.l6_federations
    assert(l6.branching_b <= 23 && l6.max_node_degree <= 24, 'L6 degree cap 24 exceeded')
    const minConst = isFull ? 1_000_000 : 1_000
    assert(l6.virtual_constituents >= minConst, `L6 constituents ${l6.virtual_constituents} < ${minConst}`)
    assert(l6.coordination_latency_beats === 2 * l6.depth_r, 'L6 latency must equal 2 * depth_r')

    // Honest RG0..RG6 spatial block-renormalization transitions + 1-step & T=10 multi-step checks
    assert(st.rg_transitions.length === 6, `Expected 6 RG transitions, got ${st.rg_transitions.length}`)
    let sumSmooth = 0
    let sumGeneric = 0
    let maxRet = 0
    for (const tr of st.rg_transitions) {
      assert(
        tr.from.startsWith('RG') && tr.to.startsWith('RG'),
        `RG transition must be honestly labeled RG*, got ${tr.from} -> ${tr.to}`,
      )
      const ret = assertFinite(tr.retraction_err, `${tr.from}.ret`)
      const epsS = assertFinite(tr.commutation_defect_subspace_smooth, `${tr.from}.smooth`)
      const epsG = assertFinite(tr.commutation_defect_generic, `${tr.from}.generic`)
      const opN = assertFinite(tr.commutation_defect_op_norm, `${tr.from}.op_norm`)
      const lip = assertFinite(tr.lipschitz_downstream, `${tr.from}.lip`)
      assert(ret < 1e-13, `Retraction error ${ret} >= 1e-13 on ${tr.from}`)
      assert(epsS > 0 && epsS <= opN + 1e-9, `Smooth defect ${epsS} exceeded op_norm ${opN}`)
      assert(epsG > 0 && epsG <= opN + 1e-9, `Generic defect ${epsG} exceeded op_norm ${opN}`)
      if (ret > maxRet) maxRet = ret
      sumSmooth += lip * epsS
      sumGeneric += lip * epsG
    }
    assert(Math.abs(sumSmooth - st.tower_1step_smooth_bound) < 1e-11, 'tower_1step_smooth_bound mismatch')
    assert(st.tower_1step_smooth_bound_satisfied === true, '1-step smooth bound failed')
    assert(st.tower_1step_smooth_defect <= sumSmooth + 1e-12, '1-step smooth defect > bound')
    assert(Math.abs(sumGeneric - st.tower_1step_generic_bound) < 1e-11, 'tower_1step_generic_bound mismatch')
    assert(st.tower_1step_generic_bound_satisfied === true, '1-step generic bound failed')
    assert(st.tower_1step_generic_defect <= sumGeneric + 1e-12, '1-step generic defect > bound')
    assert(st.tower_tstep_steps === 10, `Expected T=10 multi-step RG check, got ${st.tower_tstep_steps}`)
    assert(
      st.tower_tstep_generic_rel_defect > st.tower_tstep_smooth_rel_defect,
      'Generic non-smooth relative T-step defect must exceed smooth relative defect',
    )

    return `Coxeter 4-cyc=${l0.patch_closed_4_cycles} (R2=96), Q_err=${l0.charge_conservation_err.toExponential(1)}, max_ret=${maxRet.toExponential(1)}, L5 Phi=${l5.coupled_synergy_wb_bits.toFixed(3)}b vs ctrl=${l5.uncoupled_synergy_wb_bits.toFixed(3)}b`
  })

  // GATE 2: Connected-Fabric 2D Non-Stationary HMM + Conservative AMR + Tolerance Sweep + Discrete HashLife
  recordGate('G2', 'Tier A/B', 'Non-Stationary 2D HMM + Conservative AMR + Sweep + Discrete HashLife', () => {
    const opt = data.multiscale_optimization
    const minBlocks = isFull ? 2048 : 256
    const minOpSpeedup = isFull ? 30 : 8
    const minWallSpeedup = isFull ? 10 : 4
    assert(opt.blocks >= minBlocks, `Optimization blocks ${opt.blocks} < ${minBlocks}`)
    assert(opt.slots_per_block === 24, `slots_per_block must be 24`)
    assert(Math.abs(opt.coin_alpha - 0.17) < 1e-12, `coin_alpha must be 0.17`)
    assert(Math.abs(opt.theta_edge - 0.08) < 1e-12, `theta_edge must be 0.08`)
    assert(opt.lambda0_substep_delta > 0.5, 'Background coin phase must genuinely evolve over substeps')
    assert(opt.spatially_varying_hmm === true, 'HMM must integrate spatially varying coarse field')
    assert(opt.zero_tol_bypass_removed === true, 'eps_tol=0 bypass must be removed')

    const recomputedSpeedup = opt.ops_micro / Math.max(1, opt.ops_multiscale)
    assert(
      Math.abs(recomputedSpeedup - opt.op_speedup) / Math.max(1, opt.op_speedup) < 1e-9,
      'op_speedup mismatch',
    )
    assert(opt.op_speedup > minOpSpeedup, `op_speedup ${opt.op_speedup.toFixed(2)}x <= ${minOpSpeedup}x`)
    assert(
      opt.wall_clock_speedup > minWallSpeedup,
      `wall_clock_speedup ${opt.wall_clock_speedup.toFixed(2)}x <= ${minWallSpeedup}x`,
    )
    assert(opt.max_err_vs_micro < 1e-3, `max_err_vs_micro ${opt.max_err_vs_micro} >= 1e-3`)
    assert(
      assertFinite(opt.amr_norm_conservation_err, 'amr_norm_conservation_err') < 1e-6,
      `Conservative AMR seam norm error ${opt.amr_norm_conservation_err} >= 1e-6`,
    )
    assert(
      opt.amr_refined_fraction > 0 && opt.amr_refined_fraction < 0.25,
      `amr_refined_fraction ${opt.amr_refined_fraction} out of (0, 0.25)`,
    )
    assert(opt.coarse_hmm_fraction > 0.75, `coarse_hmm_fraction ${opt.coarse_hmm_fraction} <= 0.75`)

    // 6-point monotone dynamic tolerance convergence sweep
    assert(opt.tolerance_sweep.length === 6, `Expected 6 tolerance sweep points`)
    for (let i = 0; i < opt.tolerance_sweep.length; i++) {
      const row = opt.tolerance_sweep[i]!
      assert(row.norm_conservation_err < 1e-6, `Sweep[${i}] norm err ${row.norm_conservation_err} >= 1e-6`)
      if (i > 0) {
        const prev = opt.tolerance_sweep[i - 1]!
        assert(row.eps_tol < prev.eps_tol, `Sweep eps_tol must strictly decrease at ${i}`)
        assert(
          row.max_err_vs_micro <= prev.max_err_vs_micro + 1e-12,
          `Sweep error failed monotone convergence at ${i}: ${row.max_err_vs_micro} > ${prev.max_err_vs_micro}`,
        )
        assert(
          row.amr_refined_fraction >= prev.amr_refined_fraction - 1e-12,
          `Sweep refined fraction must grow as eps_tol shrinks`,
        )
      }
    }
    const firstSw = opt.tolerance_sweep[0]!
    const lastSw = opt.tolerance_sweep[opt.tolerance_sweep.length - 1]!
    assert(lastSw.eps_tol === 0.0, 'Final tolerance sweep point must be eps_tol = 0.0')
    assert(firstSw.max_err_vs_micro > 10.0 * lastSw.max_err_vs_micro + 1e-4, 'Sweep must show real error drop')
    assert(Math.abs(opt.zero_tol_refined_fraction - 1.0) < 1e-12, 'eps_tol=0 must dynamically refine 100%')
    assert(opt.zero_tol_max_err < 1e-12, `eps_tol=0 max_err ${opt.zero_tol_max_err} >= 1e-12`)

    // Real Gosper discrete balanced-ternary quadtree HashLife
    const hl = opt.hashlife_discrete
    assert(hl.exact_cell_mismatches === 0, `Discrete HashLife had ${hl.exact_cell_mismatches} cell mismatches`)
    assert(hl.hashlife_cache_hits > 50, `Discrete HashLife cache hits ${hl.hashlife_cache_hits} <= 50`)
    assert(hl.hashlife_op_speedup > 4.0, `Discrete HashLife op speedup ${hl.hashlife_op_speedup} <= 4x`)

    return `op=${opt.op_speedup.toFixed(1)}x, wall=${opt.wall_clock_speedup.toFixed(1)}x, norm_err=${opt.amr_norm_conservation_err.toExponential(1)}, sweep ${firstSw.max_err_vs_micro.toExponential(1)}->${lastSw.max_err_vs_micro.toExponential(1)}, HL_hits=${hl.hashlife_cache_hits} (0 err)`
  })

  // GATE 3: True Hoel-Jansma (2025) CE 2.0 on Actual L3 Dynamical Chain + 7-Scale Benchmark & DI
  recordGate('G3', 'Tier A/B', 'True Hoel-Jansma CE 2.0 (L3 Chain + 7-Scale) & Barnett-Seth DI', () => {
    const ce = data.causal_emergence
    const l3Ce = ce.dynamical_chain_l3
    const b7Ce = ce.benchmark_7scale_tpm

    verifyCe2Tower(l3Ce, 'dynamical_chain_l3', 4)
    assert(
      l3Ce.cp_top_minus_bottom > 0.3,
      `Actual L3 dynamical chain CE 2.0 Delta_CP (${l3Ce.cp_top_minus_bottom}) must exceed 0.30`,
    )
    assert(l3Ce.positive_cp_scale_count === 3, 'All 3 coarse-graining steps of L3 chain must gain CP')
    assert(
      l3Ce.scrambled_di_residual_bits > 0.15,
      `L3 basin-straddling scrambled DI ${l3Ce.scrambled_di_residual_bits} <= 0.15 bits`,
    )

    verifyCe2Tower(b7Ce, 'benchmark_7scale_tpm', 7)
    assert(b7Ce.positive_cp_scale_count >= 5, `Expected >= 5 positive CE 2.0 scales, got ${b7Ce.positive_cp_scale_count}`)
    assert(b7Ce.cp_top_minus_bottom > 0.5, `7-scale Delta_CP ${b7Ce.cp_top_minus_bottom} <= 0.5`)
    assert(b7Ce.ei_top_minus_bottom > 0.5, `7-scale Delta_EI ${b7Ce.ei_top_minus_bottom} <= 0.5 bits`)
    for (const s of b7Ce.scales) {
      assert(s.di_autonomy_residual_bits < 1e-4, `7-scale DI residual too high: ${s.di_autonomy_residual_bits}`)
    }
    assert(
      b7Ce.scrambled_di_residual_bits > 0.25,
      `7-scale scrambled DI ${b7Ce.scrambled_di_residual_bits} <= 0.25 bits`,
    )

    return `L3 chain dCP=+${l3Ce.cp_top_minus_bottom.toFixed(3)} (scr_DI=${l3Ce.scrambled_di_residual_bits.toFixed(3)}b), 7-scale dCP=+${b7Ce.cp_top_minus_bottom.toFixed(3)} (${b7Ce.positive_cp_scale_count}/6 pos), tele_err=${b7Ce.telescopic_cp_err.toExponential(1)}`
  })

  // GATE 4: Single-Projector Non-Associativity + Free-Monoid Escrow + Rank-2 Commuting-Projector Closure
  recordGate('G4', 'Tier A', 'Single-Projector Non-Associativity, Escrow & Rank-2 Commuting Closure', () => {
    const h = data.hoisting_escrow
    assert(h.raw_topk_non_associativity_frob > 0.1, `top-k non-assoc ${h.raw_topk_non_associativity_frob} <= 0.1`)
    assert(h.single_projector_idempotent_err < 1e-15, 'Single projector P not idempotent')
    assert(h.single_projector_pcp_minus_pc_frob > 0.1, 'Expected ||P C P - P C||_F > 0.1')
    assert(
      h.single_projector_non_associativity_frob > 0.1,
      `Single projector P non-assoc ${h.single_projector_non_associativity_frob} <= 0.1`,
    )
    assert(h.escrow_associativity_err < 1e-14, `Escrow error ${h.escrow_associativity_err} >= 1e-14`)
    assert(h.escrow_interface_dim === 16, 'Escrow must explicitly disclose O(D^2)=16 interface dim')
    assert(h.escrow_space_cost_note.length > 20, 'Escrow space-cost disclosure missing')

    assert(h.commuting_projector_idempotent_err < 1e-14, 'Commuting projector P_inv not idempotent')
    assert(h.commuting_ops_non_commutativity_frob > 0.05, 'Commuting-subspace ops must themselves be non-commuting')
    assert(h.commuting_invariant_closure_err < 1e-14, 'Invariant subspace closure P_inv M = M P_inv failed')
    assert(h.commuting_rank2_interface_dim === 4, 'Bounded rank-2 interface dim must be 4 (2x2)')
    assert(h.commuting_rank2_associativity_err < 1e-14, 'Rank-2 commuting-projector associativity failed')
    assert(h.commuting_rank2_vs_full_err < 1e-14, 'Rank-2 compressed product must match full restricted product')
    assert(h.suppression_factor > 1e13, `suppression_factor ${h.suppression_factor} <= 1e13`)

    // Independent TS algebraic cross-check of BOTH top-2 nonlinear witness AND single linear projector P witness
    const a = [
      [0.52, 0.30, 0.14, 0.04],
      [0.10, 0.45, 0.35, 0.10],
      [0.06, 0.18, 0.46, 0.30],
      [0.28, 0.12, 0.20, 0.40],
    ]
    const b = [
      [0.22, 0.48, 0.08, 0.22],
      [0.36, 0.14, 0.40, 0.10],
      [0.12, 0.34, 0.18, 0.36],
      [0.05, 0.25, 0.50, 0.20],
    ]
    const c = [
      [0.15, 0.10, 0.55, 0.20],
      [0.42, 0.28, 0.12, 0.18],
      [0.30, 0.08, 0.22, 0.40],
      [0.18, 0.44, 0.28, 0.10],
    ]
    const rawL = encapsulateTop2Ts(mat4MulTs(encapsulateTop2Ts(mat4MulTs(a, b)), c))
    const rawR = encapsulateTop2Ts(mat4MulTs(a, encapsulateTop2Ts(mat4MulTs(b, c))))
    const rawTs = mat4FrobDiffTs(rawL, rawR)
    assert(Math.abs(rawTs - h.raw_topk_non_associativity_frob) < 1e-10, 'TS/Rust top-k witness mismatch')

    const pSingle = [
      [1, 0, 0, 0],
      [0, 1, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ]
    const aLin = [
      [0.10, 0.05, 0.55, 0.30],
      [0.05, 0.10, 0.30, 0.55],
      [0.45, 0.35, 0.10, 0.10],
      [0.35, 0.45, 0.10, 0.10],
    ]
    const bLin = [
      [0.10, 0.10, 0.50, 0.30],
      [0.10, 0.10, 0.30, 0.50],
      [0.60, 0.30, 0.05, 0.05],
      [0.30, 0.60, 0.05, 0.05],
    ]
    const cLin = [
      [0.50, 0.15, 0.25, 0.10],
      [0.15, 0.50, 0.10, 0.25],
      [0.35, 0.25, 0.25, 0.15],
      [0.25, 0.35, 0.15, 0.25],
    ]
    const projH = (x: number[][], y: number[][]) => mat4MulTs(mat4MulTs(pSingle, mat4MulTs(x, y)), pSingle)
    const pTs = mat4FrobDiffTs(projH(projH(aLin, bLin), cLin), projH(aLin, projH(bLin, cLin)))
    assert(Math.abs(pTs - h.single_projector_non_associativity_frob) < 1e-10, 'TS/Rust single-P witness mismatch')

    return `top-k=${h.raw_topk_non_associativity_frob.toFixed(3)}, single-P=${h.single_projector_non_associativity_frob.toFixed(3)}, escrow(d=16)=${h.escrow_associativity_err.toExponential(1)}, rank2(d=4)=${h.commuting_rank2_associativity_err.toExponential(1)}`
  })

  // GATE 5: Reversible Ternary-Register L4 Markov Blanket + Leak Control + Open-Sink vs Closed-Box
  recordGate('G5', 'Tier B', 'Reversible Ternary L4 Markov Blanket, Leak Control & Open vs Closed', () => {
    const l4 = data.scale_tower.l4_cells
    assert(l4.cells >= (isFull ? 48 : 24), `L4 cells too low: ${l4.cells}`)
    assert(l4.blanket_power_iters >= 10, 'Markov blanket must converge via empirical power iteration')
    assert(l4.markov_blanket_factorization_defect < 1e-10, 'Markov blanket defect >= 1e-10')
    assert(l4.conditional_mutual_info_bits < 1e-10, 'Markov blanket I(I;E|S,A) >= 1e-10')
    assert(Math.abs(l4.leak_control_eps - 0.15) < 1e-12, 'Leak negative control eps must be 0.15')
    assert(
      assertFinite(l4.leak_control_cmi_bits, 'l4.leak_control_cmi_bits') > 0.05,
      `Direct I<->E leak control must break blanket (> 0.05 bits), got ${l4.leak_control_cmi_bits}`,
    )

    assert(l4.gate_bijective_verified === true && l4.gate_states_checked === 2187, '7-trit gate bijection unverified')
    assert(l4.landauer_hardcoded_multiplier === false, 'Landauer export ratio must never be hardcoded')
    assert(l4.entropy_exported_total_nats >= l4.landauer_min_total_nats, 'Entropy export below Delta_I * ln(3)')
    assert(l4.landauer_export_ratio >= 1.0, `Organic Landauer ratio ${l4.landauer_export_ratio} < 1.0`)
    assert(l4.open_sink_final_error < 0.12 && l4.open_sink_mean_error < 0.12, 'Open-sink homeostasis failed')
    assert(l4.closed_box_monotonic_rise === true, 'Closed-box error failed monotonic saturation')
    assert(l4.closed_box_final_error > 0.5, `Closed-box final error ${l4.closed_box_final_error} <= 0.5`)
    assert(l4.closed_box_final_error > 5.0 * l4.open_sink_final_error, 'Closed vs open contrast < 5x')
    assert(l4.open_trace_sampled.length >= 8 && l4.closed_trace_sampled.length >= 8, 'Missing sampled traces')

    return `MB_CMI=${l4.conditional_mutual_info_bits.toExponential(1)} vs leak=${l4.leak_control_cmi_bits.toFixed(3)}b, open=${l4.open_sink_final_error.toFixed(3)} vs closed=${l4.closed_box_final_error.toFixed(3)} (${(l4.closed_box_final_error / l4.open_sink_final_error).toFixed(1)}x), organic Landauer=${l4.landauer_export_ratio.toFixed(2)}x`
  })

  // GATE 6: Hyperbolic {3,4,3,4} Logarithmic Binding vs Euclidean Z^3 & Z^4 Blowup
  recordGate('G6', 'Tier A', 'Hyperbolic {3,4,3,4} vs Euclidean Z^3 / Z^4 Binding Latency', () => {
    const nc = data.negative_controls
    const lambdaTs = solveSteinbergLambdaTs()
    assert(Math.abs(nc.steinberg_lambda - lambdaTs) < 1e-9, 'Steinberg lambda mismatch')
    assert(nc.steinberg_lambda > 18.2787 && nc.steinberg_lambda < 18.2788, 'Steinberg lambda out of bracket')
    const shellsTs = steinbergShellsBigInt(25)
    for (let i = 0; i < 4; i++) {
      assert(BigInt(nc.steinberg_base_shells[i]!) === shellsTs[i]!, `Steinberg base shell ${i} mismatch`)
    }

    const expectedExps = [2, 4, 6, 9, 12, 18, 24]
    assert(nc.binding_latency_scaling.length === expectedExps.length, 'Expected 7 binding scaling points')
    for (let idx = 0; idx < expectedExps.length; idx++) {
      const row = nc.binding_latency_scaling[idx]!
      const exp = expectedExps[idx]!
      assert(row.n_exp10 === exp, `Expected n_exp10=${exp}, got ${row.n_exp10}`)
      const targetN = 10n ** BigInt(exp)
      let vol = 0n
      let rHyp = 0
      for (let r = 0; r < shellsTs.length; r++) {
        vol += shellsTs[r]!
        if (vol >= targetN) {
          rHyp = r
          break
        }
      }
      const rZ3 = minRadiusBigInt(targetN, z3VolumeBigInt)
      const rZ4 = minRadiusBigInt(targetN, z4VolumeBigInt)
      assert(row.hyp_radius === rHyp, `hyp_radius mismatch at 10^${exp}`)
      assert(row.hyp_diameter_2r === 2 * rHyp, `hyp_diameter_2r mismatch at 10^${exp}`)
      assert(BigInt(row.z3_diameter_2r) === 2n * rZ3, `z3_diameter_2r mismatch at 10^${exp}`)
      assert(BigInt(row.z4_diameter_2r) === 2n * rZ4, `z4_diameter_2r mismatch at 10^${exp}`)
    }

    const last = nc.binding_latency_scaling[nc.binding_latency_scaling.length - 1]!
    assert(last.hyp_diameter_2r <= 40, `At 10^24, hyperbolic 2R=${last.hyp_diameter_2r} > 40`)
    assert(last.z3_diameter_2r > 1e8, `At 10^24, Z^3 2R=${last.z3_diameter_2r} <= 1e8`)
    assert(last.z4_diameter_2r > 1e6, `At 10^24, Z^4 2R=${last.z4_diameter_2r} <= 1e6`)
    assert(last.hyp_boundary_ratio > 0.94, `Boundary ratio ${last.hyp_boundary_ratio} <= 0.94`)

    return `lambda=${nc.steinberg_lambda.toFixed(6)}, at N=10^24: {3,4,3,4} 2R=${last.hyp_diameter_2r} vs Z^3=${last.z3_diameter_2r} (${last.z3_over_hyp_ratio.toExponential(2)}x)`
  })

  // GATE 7: Root-Degree-24 / Fanout-23 Scaling + Instantiated Per-Node Packet Queue Simulator
  recordGate('G7', 'Tier A', 'Instantiated Per-Node Queue Routing (Lossless Ceiling vs b:1 Summary)', () => {
    const nc = data.negative_controls
    assert(nc.polycentric_vs_monolithic.length >= 6, 'Expected >= 6 federation scaling points')
    for (const row of nc.polycentric_vs_monolithic) {
      const expMono = Math.ceil(row.constituents / 24)
      const expDepth = polycentricTreeDepthTs(row.constituents)
      const expPoly = 2 * expDepth
      assert(row.monolithic_latency_beats === expMono, `Mono latency mismatch at N=${row.constituents}`)
      assert(row.polycentric_depth === expDepth, `Poly depth mismatch at N=${row.constituents}`)
      assert(row.polycentric_up_beats === expDepth, `Poly up_beats mismatch at N=${row.constituents}`)
      assert(row.polycentric_latency_beats === expPoly, `Poly latency mismatch at N=${row.constituents}`)
      assert(row.polycentric_max_load <= 24, `Poly max load ${row.polycentric_max_load} > 24`)
    }
    const first = nc.polycentric_vs_monolithic[0]!
    assert(
      first.constituents === 24 && first.polycentric_depth === 1 && first.polycentric_up_beats === 1,
      'N=24 must fit directly on root degree 24 in depth=1 (1 up-beat)',
    )
    const last = nc.polycentric_vs_monolithic[nc.polycentric_vs_monolithic.length - 1]!
    assert(last.constituents === 1_000_000, 'Final scaling row must test N = 1,000,000')
    assert(last.monolithic_latency_beats === 41_667, 'Expected 41,667 mono beats at N=1e6')
    assert(last.polycentric_latency_beats === 10, 'Expected 10 poly beats at N=1e6')
    assert(last.latency_speedup > 4000, 'Expected > 4000x latency speedup at N=1e6')

    const sim = nc.packet_routing_simulation
    assert(sim.agents >= (isFull ? 2000 : 200), `Routing simulation agents too low: ${sim.agents}`)
    assert(sim.instantiated_nodes > sim.agents, 'Tree nodes must be explicitly instantiated (> agents)')
    assert(sim.max_node_degree_verified <= 24, `Instantiated tree degree ${sim.max_node_degree_verified} > 24`)
    assert(sim.monolithic_max_queue === sim.agents, 'Monolithic queue must absorb full agent burst')
    assert(
      sim.polycentric_lossless_drain_beats >= sim.monolithic_drain_beats,
      `Lossless micro forwarding (${sim.polycentric_lossless_drain_beats}) cannot violate max-flow ceiling (${sim.monolithic_drain_beats})`,
    )
    assert(
      sim.polycentric_summary_drain_beats < sim.monolithic_drain_beats,
      `b:1 summary aggregation (${sim.polycentric_summary_drain_beats}) must beat monolithic (${sim.monolithic_drain_beats})`,
    )
    assert(sim.polycentric_summary_max_node_load <= 24, 'Summary max node load exceeded 24')
    assert(sim.summary_checksum_err === 0, `Tree aggregation checksum error ${sim.summary_checksum_err} != 0`)

    return `N=24->d=1, N=1e6->${last.latency_speedup.toFixed(1)}x; sim(${sim.agents} leaves, ${sim.instantiated_nodes} nodes): mono=${sim.monolithic_drain_beats}b, lossless=${sim.polycentric_lossless_drain_beats}b (>=ceil), summary=${sim.polycentric_summary_drain_beats}b (err=0)`
  })

  // GATE 8: Visual Fabric Export, Tier Disclosure, Anti-Shortcut Audit & Expanded Hygiene Scan
  recordGate('G8', 'Tier C', 'Visual Fabric, Tier Disclosure, Anti-Shortcut & Hygiene Audit', () => {
    // Verify real visual_fabric trajectory bundle
    const vf = data.visual_fabric
    assert(vf.d4_24cell.vertices_2d.length === 24, 'visual_fabric.d4_24cell must have 24 vertices')
    assert(vf.d4_24cell.edges.length === 96, 'visual_fabric.d4_24cell must have 96 edges')
    assert(vf.d4_24cell.beats.length === 16, `Expected 16 L0 beats in visual_fabric, got ${vf.d4_24cell.beats.length}`)
    assert(
      vf.connected_fabric_2d.snapshots.length === 16,
      `Expected 16 2D fabric snapshots, got ${vf.connected_fabric_2d.snapshots.length}`,
    )
    assert(vf.l4_register_traces.open_error.length === 16, 'Expected 16 L4 visual trace points')
    assert(vf.l5_workspace_traces.coupled_coherence.length === 16, 'Expected 16 L5 visual trace points')
    assert(vf.l6_hyperbolic_tree.nodes.length >= 25, 'Expected >= 25 hyperbolic tree nodes in visual_fabric')
    assert(vf.l6_hyperbolic_tree.queue_beats.length >= 8, 'Expected >= 8 queue beat traces in visual_fabric')

    const td = data.tier_disclosure
    assert(td.tier_a_exact.length >= 5, 'tier_a_exact must list exact mathematical results')
    assert(td.tier_b_effective.length >= 4, 'tier_b_effective must list effective model results')
    assert(td.tier_c_quarantined.quarantined === true, 'Tier C must be explicitly quarantined')
    assert(td.tier_c_quarantined.proven_by_simulation === false, 'Tier C must declare proven_by_simulation = false')
    assert(td.tier_c_quarantined.items.length >= 2, 'Tier C must list quarantined hypotheses')

    const rustMainPath = resolve(
      ROOT_DIR,
      'code/compute/multiscale/multiscale-hierarchies-rust/src/main.rs',
    )
    const filesToScan: string[] = [
      resolve(ROOT_DIR, 'code/compute/multiscale/multiscale-hierarchies-rust/Cargo.toml'),
      rustMainPath,
      resolve(ROOT_DIR, 'test/verify/multiscale-hierarchies.ts'),
      resolve(ROOT_DIR, 'view/multiscale-zoom.html'),
      resolve(ROOT_DIR, 'code/proof/Vibe.lean'),
      resolve(ROOT_DIR, 'code/proof/Statements.lean'),
      cli.rustJsonPath,
    ]
    collectLeanMultiscaleFiles(resolve(ROOT_DIR, 'code/proof'), filesToScan)

    const rules = buildHygieneRules()
    const antiShortcutRules = buildAntiShortcutRustRules()
    const hits: string[] = []
    let scannedCount = 0

    for (const fullPath of filesToScan) {
      if (!existsSync(fullPath)) continue
      if (!statSync(fullPath).isFile()) continue
      scannedCount++
      const text = readFileSync(fullPath, 'utf8')
      const lines = text.split('\n')
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i] ?? ''
        for (const rule of rules) {
          if (rule.pattern.test(line)) {
            hits.push(`${fullPath}:${i + 1}: ${rule.name}`)
          }
        }
        if (fullPath === rustMainPath) {
          for (const rule of antiShortcutRules) {
            if (rule.pattern.test(line)) {
              hits.push(`${fullPath}:${i + 1}: ${rule.name}`)
            }
          }
        }
      }
    }

    assert(scannedCount >= 6, `Expected >= 6 files scanned for hygiene (incl. Vibe.lean & Statements.lean), got ${scannedCount}`)
    assert(hits.length === 0, `Hygiene/anti-shortcut violations detected:\n  ${hits.join('\n  ')}`)

    return `visual_fabric OK (24v/96e/16snaps), Tier A(${td.tier_a_exact.length})/B(${td.tier_b_effective.length})/C(quarantined), scanned=${scannedCount} files (incl. Vibe.lean+Statements.lean), leaks=0`
  })

  const totalMs = performance.now() - START_MS
  console.log(
    `\nALL ${GATES.length}/${GATES.length} GATES PASSED (mode=${data.mode}, total=${totalMs.toFixed(1)} ms)`,
  )
}

main()

export {}
