// =================================================================================================
// 7-TIER MULTISCALE RENORMALIZATION, ADAPTIVE SIMULATION & HYPERBOLIC SCALING VERIFICATION SUITE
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
  readonly commutation_defect: number
  readonly lipschitz_downstream: number
}

type ScaleCeRow = {
  readonly tier: string
  readonly states: number
  readonly determinism_bits: number
  readonly degeneracy_bits: number
  readonly effective_info_bits: number
  readonly ei_identity_residual: number
  readonly di_autonomy_residual_bits: number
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
      readonly steps: number
      readonly unitarity_frobenius_err: number
      readonly norm_conservation_err: number
      readonly charge_conservation_err: number
    }
    readonly l1_particles: {
      readonly doublon_spectral_gap: number
      readonly trion_spectral_gap: number
    }
    readonly l2_atoms: {
      readonly core_gap: number
      readonly outer_shell_gap: number
      readonly adiabatic_ratio: number
    }
    readonly l3_molecules: {
      readonly energy_barrier: number
      readonly metastability_ratio: number
    }
    readonly l4_cells: {
      readonly cells: number
      readonly steps: number
      readonly markov_blanket_factorization_defect: number
      readonly conditional_mutual_info_bits: number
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
      readonly synergy_phi_bits: number
      readonly retention_trace_persistence: number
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
    readonly rg_transitions: readonly RgTransitionRow[]
    readonly tower_measured_defect: number
    readonly tower_bound_sum: number
    readonly tower_bound_satisfied: boolean
    readonly tower_cancellation_ratio: number
  }
  readonly multiscale_optimization: {
    readonly blocks: number
    readonly slots_per_block: number
    readonly macro_steps: number
    readonly substeps_per_macro: number
    readonly eps_tol: number
    readonly ops_micro: number
    readonly ops_multiscale: number
    readonly op_speedup: number
    readonly wall_ms_micro: number
    readonly wall_ms_multiscale: number
    readonly wall_clock_speedup: number
    readonly max_err_vs_micro: number
    readonly amr_refined_fraction: number
    readonly quiet_collapsed_fraction: number
    readonly hashlife_cache_hits: number
    readonly zero_tol_refined_fraction: number
    readonly zero_tol_max_err: number
  }
  readonly causal_emergence: {
    readonly scales: readonly ScaleCeRow[]
    readonly apportioning_deltas: readonly number[]
    readonly telescopic_sum: number
    readonly ei_top_minus_bottom: number
    readonly telescopic_err: number
    readonly positive_scale_count: number
    readonly emergent_complexity_bits: number
    readonly scrambled_di_residual_bits: number
  }
  readonly hoisting_escrow: {
    readonly raw_non_associativity_frob: number
    readonly escrow_associativity_err: number
    readonly commuting_projector_err: number
    readonly suppression_factor: number
  }
  readonly negative_controls: {
    readonly steinberg_lambda: number
    readonly steinberg_base_shells: readonly number[]
    readonly binding_latency_scaling: readonly BindingScalingRow[]
    readonly polycentric_vs_monolithic: readonly PolycentricRow[]
    readonly packet_routing_simulation: {
      readonly agents: number
      readonly monolithic_drain_beats: number
      readonly monolithic_max_queue: number
      readonly polycentric_drain_beats: number
      readonly polycentric_max_node_load: number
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

function ceilLogBaseTs(n: number, base: number): number {
  if (n <= 1) return 0
  let d = 0
  let cap = 1
  while (cap < n) {
    cap *= base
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

// =================================================================================================
// PRIVATE HYGIENE & CODE-DISCIPLINE SCANNER (Constructed Patterns Never Self-Match)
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
    { name: 'parent-workspace', pattern: new RegExp('\\bba' + 'se/cr' + 'ew/|\\bta' + 'sk/te' + 'rm/') },
    { name: 'worktree-path', pattern: new RegExp('\\b[A-Za-z0-9_-]+\\.work' + 'tree/') },
    { name: 'math-random-ban', pattern: new RegExp('Ma' + 'th\\.ran' + 'dom') },
    { name: 'process-cwd-ban', pattern: new RegExp('proc' + 'ess\\.cw' + 'd\\s*\\(') },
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

  assert(
    existsSync(cli.rustJsonPath),
    `Rust artifact not found at ${cli.rustJsonPath}`,
  )
  const rawJson = readFileSync(cli.rustJsonPath, 'utf8')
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

  // GATE 1: L0-L6 Scale Tower & Exact RG Commutation Bound
  recordGate('G1', 'Tier A/B', 'L0-L6 Scale Tower & Live RG Commutation Bound', () => {
    const st = data.scale_tower
    const l0 = st.l0_substrate
    assert(l0.slots_per_dock === 24, `L0 slots_per_dock must be 24, got ${l0.slots_per_dock}`)
    assert(l0.d4_vertex_degree === 8, `L0 d4_vertex_degree must be 8, got ${l0.d4_vertex_degree}`)
    assert(l0.docks >= 64, `L0 docks must be >= 64, got ${l0.docks}`)
    assert(
      assertFinite(l0.unitarity_frobenius_err, 'l0.unitarity_frobenius_err') < 1e-13,
      `L0 unitarity error ${l0.unitarity_frobenius_err} >= 1e-13`,
    )
    assert(
      assertFinite(l0.norm_conservation_err, 'l0.norm_conservation_err') < 1e-13,
      `L0 norm conservation error ${l0.norm_conservation_err} >= 1e-13`,
    )
    assert(
      assertFinite(l0.charge_conservation_err, 'l0.charge_conservation_err') < 1e-13,
      `L0 charge conservation error ${l0.charge_conservation_err} >= 1e-13`,
    )

    // L1, L2, L3 spectral & barrier hierarchy
    const g1D = assertFinite(st.l1_particles.doublon_spectral_gap, 'l1.doublon_spectral_gap')
    const g1T = assertFinite(st.l1_particles.trion_spectral_gap, 'l1.trion_spectral_gap')
    assert(g1D > 0.5 && g1T > 0.5, `L1 particle bound gaps must be > 0.5`)

    const g2Core = assertFinite(st.l2_atoms.core_gap, 'l2.core_gap')
    const g2Out = assertFinite(st.l2_atoms.outer_shell_gap, 'l2.outer_shell_gap')
    const adRatio = assertFinite(st.l2_atoms.adiabatic_ratio, 'l2.adiabatic_ratio')
    assert(g2Out > 0 && g2Out < g1D && g2Out < g2Core, 'L2 outer shell gap must satisfy 0 < Delta_2 < Delta_1, core_gap')
    assert(adRatio > 0 && adRatio < 0.5, `L2 adiabatic ratio ${adRatio} must be in (0, 0.5)`)

    const eBar = assertFinite(st.l3_molecules.energy_barrier, 'l3.energy_barrier')
    const metaRatio = assertFinite(st.l3_molecules.metastability_ratio, 'l3.metastability_ratio')
    assert(eBar > 1.0 && metaRatio > 10.0, 'L3 conformational barrier & metastability > 10 required')

    // L5 synergy, retention trace & 6 orthogonal agency axes
    const l5 = st.l5_selves
    assert(l5.selves >= (isFull ? 10 : 6), `L5 selves count too low: ${l5.selves}`)
    assert(assertFinite(l5.synergy_phi_bits, 'l5.synergy_phi_bits') > 0.4, `L5 synergy must be > 0.4 bits`)
    assert(
      assertFinite(l5.retention_trace_persistence, 'l5.retention_trace_persistence') > 0.5,
      'L5 retention trace persistence must be > 0.5',
    )
    const ax = l5.agency_axes
    const axisVals = [ax.alpha, ax.d, ax.C, ax.W, ax.A, ax.w_Sj]
    for (const v of axisVals) {
      assertFinite(v, 'l5.agency_axis')
      assert(v > 0 && v <= 1.0 + 1e-12, `L5 agency axis out of (0, 1]: ${v}`)
    }

    // L6 polycentric federation
    const l6 = st.l6_federations
    assert(l6.branching_b <= 23, `L6 branching ${l6.branching_b} exceeds 23`)
    assert(l6.max_node_degree <= 24, `L6 max_node_degree ${l6.max_node_degree} exceeds 24`)
    const minConst = isFull ? 1_000_000 : 1_000
    assert(
      l6.virtual_constituents >= minConst,
      `L6 virtual_constituents ${l6.virtual_constituents} < ${minConst}`,
    )
    assert(
      l6.coordination_latency_beats === 2 * l6.depth_r,
      'L6 coordination latency must equal 2 * depth_r',
    )

    // All 6 adjacent RG transitions + exact cumulative tower triangle bound
    assert(st.rg_transitions.length === 6, `Expected 6 RG transitions, got ${st.rg_transitions.length}`)
    let recomputedSum = 0
    let maxRet = 0
    for (const tr of st.rg_transitions) {
      const ret = assertFinite(tr.retraction_err, `${tr.from}->${tr.to}.retraction_err`)
      const eps = assertFinite(tr.commutation_defect, `${tr.from}->${tr.to}.commutation_defect`)
      const lip = assertFinite(tr.lipschitz_downstream, `${tr.from}->${tr.to}.lipschitz_downstream`)
      assert(ret < 1e-13, `Retraction error ${ret} >= 1e-13 on ${tr.from}->${tr.to}`)
      assert(eps > 0 && eps < 0.05, `Commutation defect ${eps} out of (0, 0.05) on ${tr.from}->${tr.to}`)
      assert(lip >= 1.0 - 1e-12, `Downstream Lipschitz ${lip} < 1`)
      if (ret > maxRet) maxRet = ret
      recomputedSum += lip * eps
    }
    const boundSum = assertFinite(st.tower_bound_sum, 'tower_bound_sum')
    const measured = assertFinite(st.tower_measured_defect, 'tower_measured_defect')
    assert(Math.abs(recomputedSum - boundSum) < 1e-11, 'tower_bound_sum mismatch vs sum(L_k * eps_k)')
    assert(st.tower_bound_satisfied === true, 'tower_bound_satisfied must be true')
    assert(measured <= recomputedSum + 1e-12, `Tower defect ${measured} > sum ${recomputedSum}`)

    return `L0 U-err=${l0.unitarity_frobenius_err.toExponential(2)}, max_ret=${maxRet.toExponential(2)}, tower=${measured.toExponential(3)} <= ${boundSum.toExponential(3)}, L5 Phi=${l5.synergy_phi_bits.toFixed(3)}b, L6 N=${l6.virtual_constituents}`
  })

  // GATE 2: HMM + AMR + HashLife Optimization Speedup, Accuracy & eps_tol=0 Non-Tautology
  recordGate('G2', 'Tier B', 'HMM + AMR + HashLife Optimization & Non-Tautology', () => {
    const opt = data.multiscale_optimization
    const minBlocks = isFull ? 2048 : 256
    const minSpeedup = isFull ? 500 : 50
    assert(opt.blocks >= minBlocks, `Optimization blocks ${opt.blocks} < ${minBlocks}`)
    assert(opt.slots_per_block === 24, `slots_per_block must be 24`)
    const recomputedSpeedup = opt.ops_micro / Math.max(1, opt.ops_multiscale)
    assert(
      Math.abs(recomputedSpeedup - opt.op_speedup) / Math.max(1, opt.op_speedup) < 1e-9,
      'op_speedup mismatch vs ops_micro / ops_multiscale',
    )
    assert(opt.op_speedup > minSpeedup, `op_speedup ${opt.op_speedup.toFixed(2)}x <= ${minSpeedup}x`)
    assert(opt.wall_clock_speedup > 10.0, `wall_clock_speedup ${opt.wall_clock_speedup.toFixed(2)}x <= 10x`)
    assert(opt.max_err_vs_micro < 1e-3, `max_err_vs_micro ${opt.max_err_vs_micro} >= 1e-3`)
    assert(
      opt.amr_refined_fraction > 0 && opt.amr_refined_fraction < 0.1,
      `amr_refined_fraction ${opt.amr_refined_fraction} out of (0, 0.1)`,
    )
    assert(
      opt.quiet_collapsed_fraction > 0.9,
      `quiet_collapsed_fraction ${opt.quiet_collapsed_fraction} <= 0.9`,
    )
    assert(opt.hashlife_cache_hits > 50, `hashlife_cache_hits ${opt.hashlife_cache_hits} <= 50`)
    assert(
      Math.abs(opt.zero_tol_refined_fraction - 1.0) < 1e-12,
      `eps_tol=0 must force 100% refinement, got ${opt.zero_tol_refined_fraction}`,
    )
    assert(
      opt.zero_tol_max_err < 1e-12,
      `eps_tol=0 max_err must be < 1e-12, got ${opt.zero_tol_max_err}`,
    )
    return `op_speedup=${opt.op_speedup.toFixed(2)}x, wall=${opt.wall_clock_speedup.toFixed(2)}x, max_err=${opt.max_err_vs_micro.toExponential(2)}, refined=${(opt.amr_refined_fraction * 100).toFixed(2)}%, eps=0 err=${opt.zero_tol_max_err.toExponential(1)}`
  })

  // GATE 3: Causal Emergence 2.0 Telescopic Sum & Dynamical Independence
  recordGate('G3', 'Tier A/B', 'Causal Emergence 2.0 Apportioning & Dynamical Independence', () => {
    const ce = data.causal_emergence
    assert(ce.scales.length === 7, `Expected 7 CE scales, got ${ce.scales.length}`)
    assert(ce.apportioning_deltas.length === 6, `Expected 6 apportioning deltas`)

    for (let k = 0; k < 7; k++) {
      const row = ce.scales[k]!
      assertFinite(row.determinism_bits, `ce[${k}].det`)
      assertFinite(row.degeneracy_bits, `ce[${k}].deg`)
      assertFinite(row.effective_info_bits, `ce[${k}].ei`)
      assert(
        Math.abs(row.effective_info_bits - (row.determinism_bits - row.degeneracy_bits)) < 1e-11,
        `EI != det - deg at scale ${k}`,
      )
      assert(row.ei_identity_residual < 1e-12, `ei_identity_residual too high at scale ${k}`)
      assert(
        row.di_autonomy_residual_bits >= 0 && row.di_autonomy_residual_bits < 1e-4,
        `DI autonomy residual too high at scale ${k}: ${row.di_autonomy_residual_bits}`,
      )
      if (k > 0) {
        assert(row.states < ce.scales[k - 1]!.states, `State count must decrease strictly at scale ${k}`)
      }
    }

    let teleSum = 0
    let posCount = 0
    for (let k = 0; k < 6; k++) {
      const expectedDelta =
        ce.scales[k + 1]!.effective_info_bits - ce.scales[k]!.effective_info_bits
      const gotDelta = assertFinite(ce.apportioning_deltas[k], `delta[${k}]`)
      assert(Math.abs(expectedDelta - gotDelta) < 1e-11, `Delta mismatch at step ${k}`)
      teleSum += gotDelta
      if (gotDelta > 1e-6) posCount++
    }
    const topMinusBottom =
      ce.scales[6]!.effective_info_bits - ce.scales[0]!.effective_info_bits
    assert(Math.abs(teleSum - topMinusBottom) < 1e-12, 'Telescopic sum mismatch vs EI_top - EI_bottom')
    assert(ce.telescopic_err < 1e-12, `telescopic_err ${ce.telescopic_err} >= 1e-12`)
    assert(posCount >= 5 && ce.positive_scale_count === posCount, `Expected >= 5 positive scales, got ${posCount}`)
    assert(ce.emergent_complexity_bits > 0.5, `Emergent complexity ${ce.emergent_complexity_bits} <= 0.5 bits`)
    assert(
      ce.scrambled_di_residual_bits > 0.25,
      `Scrambled negative control DI residual ${ce.scrambled_di_residual_bits} must be > 0.25 bits`,
    )

    return `EI ${ce.scales[0]!.effective_info_bits.toFixed(3)} -> ${ce.scales[6]!.effective_info_bits.toFixed(3)}b (+${topMinusBottom.toFixed(3)}b, ${posCount}/6 pos), tele_err=${ce.telescopic_err.toExponential(1)}, DI_max=${Math.max(...ce.scales.map(s => s.di_autonomy_residual_bits)).toExponential(2)} vs scrambled=${ce.scrambled_di_residual_bits.toFixed(3)}b`
  })

  // GATE 4: Encapsulated Hoisting Non-Associativity vs Escrow Restoration
  recordGate('G4', 'Tier A', 'Encapsulated Hoisting Non-Associativity & Escrow Lens', () => {
    const h = data.hoisting_escrow
    assert(h.raw_non_associativity_frob > 0.1, `raw non-associativity ${h.raw_non_associativity_frob} <= 0.1`)
    assert(h.escrow_associativity_err < 1e-14, `escrow error ${h.escrow_associativity_err} >= 1e-14`)
    assert(h.commuting_projector_err < 1e-14, `commuting projector error ${h.commuting_projector_err} >= 1e-14`)
    assert(h.suppression_factor > 1e13, `suppression_factor ${h.suppression_factor} <= 1e13`)

    // Independent TS algebraic cross-check of the 3-agent witness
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
    const escL = encapsulateTop2Ts(mat4MulTs(mat4MulTs(a, b), c))
    const escR = encapsulateTop2Ts(mat4MulTs(a, mat4MulTs(b, c)))
    const escTs = mat4FrobDiffTs(escL, escR)
    assert(Math.abs(rawTs - h.raw_non_associativity_frob) < 1e-10, 'TS/Rust hoisting witness mismatch')
    assert(escTs < 1e-14, 'TS escrow cross-check failed')

    return `raw_non_assoc=${h.raw_non_associativity_frob.toFixed(4)} (>0.1), escrow_err=${h.escrow_associativity_err.toExponential(2)} (<1e-14), suppression=${h.suppression_factor.toExponential(2)}x`
  })

  // GATE 5: Open-Sink L4 Autopoiesis vs Closed-Box Zero-Sink Failure
  recordGate('G5', 'Tier B', 'Open-Sink L4 Autopoiesis vs Closed-Box Failure', () => {
    const l4 = data.scale_tower.l4_cells
    assert(l4.cells >= (isFull ? 32 : 16), `L4 cells too low: ${l4.cells}`)
    assert(l4.markov_blanket_factorization_defect < 1e-12, 'Markov blanket factorization defect >= 1e-12')
    assert(l4.conditional_mutual_info_bits < 1e-12, 'Conditional mutual info I(I;E|S,A) >= 1e-12')
    assert(l4.entropy_exported_total_nats >= l4.landauer_min_total_nats, 'Entropy export below Delta_I * ln(3)')
    assert(l4.landauer_export_ratio >= 1.0, `landauer_export_ratio ${l4.landauer_export_ratio} < 1.0`)
    assert(l4.open_sink_final_error < 0.08 && l4.open_sink_mean_error < 0.08, 'Open-sink homeostasis failed')
    assert(l4.closed_box_monotonic_rise === true, 'Closed-box error failed to climb monotonically')
    assert(l4.closed_box_final_error > 0.5, `Closed-box final error ${l4.closed_box_final_error} <= 0.5`)
    assert(
      l4.closed_box_final_error > 5.0 * l4.open_sink_final_error,
      'Closed-box vs open-sink contrast < 5x',
    )
    assert(l4.open_trace_sampled.length >= 8 && l4.closed_trace_sampled.length >= 8, 'Missing sampled traces')
    assert(
      l4.closed_trace_sampled[l4.closed_trace_sampled.length - 1]! >
        l4.closed_trace_sampled[0]!,
      'Closed-box trace must climb',
    )
    return `MB_defect=${l4.markov_blanket_factorization_defect.toExponential(2)}, open_err=${l4.open_sink_final_error.toFixed(4)} vs closed_err=${l4.closed_box_final_error.toFixed(4)} (${(l4.closed_box_final_error / l4.open_sink_final_error).toFixed(1)}x), Landauer_ratio=${l4.landauer_export_ratio.toFixed(2)}x`
  })

  // GATE 6: Hyperbolic {3,4,3,4} Logarithmic Binding vs Euclidean Z^3 & Z^4 Blowup
  recordGate('G6', 'Tier A', 'Hyperbolic {3,4,3,4} vs Euclidean Z^3 / Z^4 Binding Latency', () => {
    const nc = data.negative_controls
    const lambdaTs = solveSteinbergLambdaTs()
    assert(Math.abs(nc.steinberg_lambda - lambdaTs) < 1e-9, 'Steinberg lambda mismatch')
    assert(nc.steinberg_lambda > 18.2787 && nc.steinberg_lambda < 18.2788, 'Steinberg lambda out of proved bracket')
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

    return `lambda=${nc.steinberg_lambda.toFixed(6)}, at N=10^24: {3,4,3,4} 2R=${last.hyp_diameter_2r} vs Z^3=${last.z3_diameter_2r} (${last.z3_over_hyp_ratio.toExponential(2)}x), Z^4=${last.z4_diameter_2r}`
  })

  // GATE 7: Polycentric 23-ary Federation vs Monolithic 24-Slot Bottleneck
  recordGate('G7', 'Tier A', 'Polycentric Federation vs Monolithic 24-Slot Hub', () => {
    const nc = data.negative_controls
    assert(nc.polycentric_vs_monolithic.length >= 6, 'Expected >= 6 federation scaling points')
    for (const row of nc.polycentric_vs_monolithic) {
      const expMono = Math.ceil(row.constituents / 24)
      const expDepth = ceilLogBaseTs(row.constituents, 23)
      const expPoly = 2 * expDepth
      assert(row.monolithic_latency_beats === expMono, `Mono latency mismatch at N=${row.constituents}`)
      assert(row.polycentric_depth === expDepth, `Poly depth mismatch at N=${row.constituents}`)
      assert(row.polycentric_latency_beats === expPoly, `Poly latency mismatch at N=${row.constituents}`)
      assert(row.polycentric_max_load <= 24, `Poly max load ${row.polycentric_max_load} > 24`)
    }
    const last = nc.polycentric_vs_monolithic[nc.polycentric_vs_monolithic.length - 1]!
    assert(last.constituents === 1_000_000, 'Final scaling row must test N = 1,000,000')
    assert(last.monolithic_latency_beats === 41_667, 'Expected 41,667 mono beats at N=1e6')
    assert(last.polycentric_latency_beats === 10, 'Expected 10 poly beats at N=1e6')
    assert(last.latency_speedup > 4000, 'Expected > 4000x latency speedup at N=1e6')

    const sim = nc.packet_routing_simulation
    assert(sim.agents >= (isFull ? 2000 : 200), `Routing simulation agents too low: ${sim.agents}`)
    assert(sim.polycentric_max_node_load <= 24, 'Simulated polycentric node load exceeded 24')
    assert(
      sim.polycentric_drain_beats < sim.monolithic_drain_beats,
      'Polycentric drain must beat monolithic drain',
    )
    assert(sim.monolithic_max_queue === sim.agents, 'Monolithic queue must absorb full agent burst')

    return `N=1e6: mono=${last.monolithic_latency_beats}b vs poly=${last.polycentric_latency_beats}b (${last.latency_speedup.toFixed(1)}x, max_load=${last.polycentric_max_load}), sim(${sim.agents}): ${sim.monolithic_drain_beats}b vs ${sim.polycentric_drain_beats}b`
  })

  // GATE 8: Epistemic Tier Disclosure & Open-Source Private-Hygiene + Zero-RNG + Zero-CWD Scan
  recordGate('G8', 'Tier C', 'Tier Disclosure & Open-Source Private-Hygiene Audit', () => {
    const td = data.tier_disclosure
    assert(td.tier_a_exact.length >= 4, 'tier_a_exact must list exact mathematical results')
    assert(td.tier_b_effective.length >= 3, 'tier_b_effective must list effective model results')
    assert(td.tier_c_quarantined.quarantined === true, 'Tier C must be explicitly quarantined')
    assert(
      td.tier_c_quarantined.proven_by_simulation === false,
      'Tier C must declare proven_by_simulation = false',
    )
    assert(td.tier_c_quarantined.items.length >= 2, 'Tier C must list quarantined hypotheses')

    const filesToScan: string[] = [
      resolve(ROOT_DIR, 'code/compute/multiscale/multiscale-hierarchies-rust/Cargo.toml'),
      resolve(ROOT_DIR, 'code/compute/multiscale/multiscale-hierarchies-rust/src/main.rs'),
      resolve(ROOT_DIR, 'test/verify/multiscale-hierarchies.ts'),
      resolve(ROOT_DIR, 'visual/multiscale-zoom.html'),
      cli.rustJsonPath,
    ]
    collectLeanMultiscaleFiles(resolve(ROOT_DIR, 'code/proof'), filesToScan)

    const rules = buildHygieneRules()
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
      }
    }

    assert(scannedCount >= 4, `Expected >= 4 files scanned for hygiene, scanned ${scannedCount}`)
    assert(hits.length === 0, `Hygiene violations detected:\n  ${hits.join('\n  ')}`)

    return `Tier A(${td.tier_a_exact.length})/B(${td.tier_b_effective.length})/C(quarantined=${td.tier_c_quarantined.quarantined}), scanned=${scannedCount} files, leaks=0`
  })

  const totalMs = performance.now() - START_MS
  console.log(
    `\nALL ${GATES.length}/${GATES.length} GATES PASSED (mode=${data.mode}, total=${totalMs.toFixed(1)} ms)`,
  )
}

main()

export {}
