// =================================================================================================
// BULK {3,4,3,4} AUTONOMOUS QEC, THERMAL HORIZON & [[24,1,8]]_3 SYNDROME EXPORT VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero working-directory dependence (resolves paths via import.meta.url),
// fast (< 2 s, < 256 MB RSS), fail-closed (hard assert() on every gate).
//
// CLI flags:
//   --json <path>       Override default results-full.json artifact path (alias: --rust-json)
//   --rust-json <path>  Alias for --json
//   --allow-smoke       Allow smoke-mode Rust artifact during fast local verification
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Exact Mathematical Identities, Independent Algebraic Cross-Checks & Lean 4.35.0 Theorems):
//   - BHT-G1: Independent TS exact O^+(4, 1, Z[sqrt(2)]) BigInt reflection construction of real
//             {3,4,3,4} Coxeter balls B_1 (25 docks, [1, 24]) and B_2 (481 docks, [1, 24, 456],
//             96 origin C_4 cycles, [0, 360, 96, 0] back-degree histogram, 0 inconsistent steps),
//             strictly unitary 24-port W(F_4)-covariant branching Grover walks (U^H U = I) on B_1,
//             B_2, flat 4D D_4 torus L = 4 (256), flat 4D D_4 open box L = 4 (256), and 1D line,
//             plus self-consistent recycled-ancilla QEC fed from measured walk returns, verifying
//             Rust JSON to < 1e-11 and strict null encoding on skipped B_3 fields in smoke mode.
//   - BHT-G2: Independent TS exact 32x32 thermal-ancilla Stinespring QEC and Hermitian Jacobi
//             von Neumann entropy audit across all 9 qubit bath temperatures including exact
//             q_crit(p) = 1 - 1 / sqrt((1 - p)(1 + 2 p)), Landauer balance Delta S_B = -Delta S_S
//             + I(S':B') >= -Delta S_S, free bath capacity bound, and iterated T-beat survival
//             versus collapse matching Rust JSON to < 1e-11.
//   - BHT-G3: Independent TS exact 243-state GF(3) thermal-ancilla Stinespring QEC across all 9
//             qutrit temperatures including exact q_crit_maj(p) and q_crit_code(p), exact Landauer
//             capacity checks, and 729-dim closed-unitary purification audit matching Rust JSON.
//   - BHT-G4: Independent TS construction of real [[24, 1, 8]]_3 parity-check matrix hcBulk23
//             (0 isotropy violations, GF(3) rank 23, weight-8 logicals <X_L, Z_L> = 1 mod 3, exact
//             5/23 commuting vs 18/23 broken bare-U split, exhaustive 17,857 weight <= 2 syndrome
//             census with 0 logical collisions), exact binomial tail p_L24(p) <= 10626 p^4 sweep,
//             horizon-coupled 23-syndrome-qutrit channel, and 9-point thermal ancilla sweep.
//   - BHT-G5: Epistemic-scope ledger, Tier-C honesty (bare-U 18/23 broken stabilizers and Past
//             Hypothesis sub-critical bath necessity), zero NaN/Infinity/-0.0 numeric integrity,
//             and exact null accounting across full and smoke artifacts.
//   - BHT-G6: Static Lean 4.35.0 audit (module header, exact 6 pure-ASCII thm_bht_* headline
//             theorems, root namespace Vibe, all 4 Vibe.Base.* imports active, 0 forbidden tokens,
//             0 if_pos/if_neg), zero-dependency Cargo.toml, zero-PRNG Rust audit, full open-source
//             and timeless-naming hygiene scan across all 5 owned files, and wall-time/RSS budgets.
//
// TIER B (Pure-Rust Zero-PRNG Deterministic Engine):
//   - code/compute/physics/bulk3434-qec-thermal-horizon-rust/
//
// TIER C (Explicitly Open Boundary):
//   - Unmodified bare U breaks 18 of 23 global stabilizers outside its commutant, and why incoming
//     cosmological bulk modes begin below the thermal critical excitation q_crit (Past Hypothesis)
//     remains an explicit cosmological initial condition.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/bulk3434-qec-thermal-horizon-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/Bulk3434AutonomousQECAndThermalHorizon.lean')
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/bulk3434-qec-thermal-horizon-rust/Cargo.toml',
)
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/bulk3434-qec-thermal-horizon-rust/src/main.rs',
)

const MAX_WALL_MS = 5_000
const MAX_RSS_BYTES = 256 * 1024 * 1024
const METRICS_PREFIX = '__VIBE_METRICS__='
const START_MS = performance.now()
const LN2 = Math.LN2

interface GateRecord {
  readonly id: string
  readonly tier: string
  readonly title: string
  readonly passed: boolean
  readonly summary: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${msg}`)
  }
}

function assertClose(actual: number, expected: number, tol: number, label: string): void {
  assert(
    Number.isFinite(actual) && Number.isFinite(expected),
    `${label}: non-finite value (actual=${actual}, expected=${expected})`,
  )
  const diff = Math.abs(actual - expected)
  assert(
    diff <= tol,
    `${label}: |${actual} - ${expected}| = ${diff.toExponential(3)} > tol=${tol.toExponential(2)}`,
  )
}

function recordGate(
  id: string,
  tier: string,
  title: string,
  passed: boolean,
  summary: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, title, passed, summary, ms })
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${id} (${tier}) ${title} (${ms.toFixed(1)} ms)\n  ${summary}`)
}

// =================================================================================================
// CLI & ARTIFACT SCHEMA
// =================================================================================================

interface CliOptions {
  readonly rustJsonPath: string
  readonly allowSmoke: boolean
}

function parseCli(): CliOptions {
  const argv = process.argv.slice(2)
  let rustJsonPath = DEFAULT_RUST_FULL_PATH
  let allowSmoke = false
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!
    if (arg === '--allow-smoke') {
      allowSmoke = true
    } else if (arg === '--json' || arg === '--rust-json') {
      assert(i + 1 < argv.length, `${arg} requires a file path`)
      rustJsonPath = resolve(argv[i + 1]!)
      i++
    } else {
      throw new Error(`Unsupported CLI argument: ${arg}`)
    }
  }
  return { rustJsonPath, allowSmoke }
}

interface BulkWalkRow {
  readonly label: string
  readonly substrate_family: string
  readonly boundary_mode: string
  readonly radius_or_side: number
  readonly num_docks: number
  readonly num_interior_edges: number
  readonly num_boundary_ports: number
  readonly outer_shell_docks: number
  readonly outer_shell_fraction: number
  readonly steps: number
  readonly causal_boundary_echo_min_t: number
  readonly max_norm_err: number | null
  readonly t2_backscatter: number | null
  readonly peak_core_return: number | null
  readonly peak_return_t: number | null
  readonly post_backscatter_peak_t_ge_3: number | null
  readonly post_backscatter_peak_t: number | null
  readonly causal_boundary_echo_peak: number | null
  readonly causal_boundary_echo_t: number | null
  readonly time_avg_core_return: number | null
  readonly core_return_t24: number | null
}

interface RecycledQecRow {
  readonly label: string
  readonly walk_source: string
  readonly coupling_metric: string
  readonly p_noise: number
  readonly t_beats: number
  readonly eps_back: number | null
  readonly final_fidelity: number | null
  readonly final_b_int_bits: number | null
  readonly final_e_ext_bits: number | null
  readonly final_margin_bits: number | null
  readonly final_ancilla_hot_weight: number | null
  readonly survives_positive_margin: boolean | null
}

interface QubitThermalRow {
  readonly q_bath: number
  readonly beta_delta: number | null
  readonly global_10q_norm_err: number
  readonly global_10q_purity: number
  readonly p_l_code_10q_exact: number
  readonly p_l_code_formula: number
  readonly code_formula_err: number
  readonly p_l_maj_10q_exact: number
  readonly p_l_maj_formula: number
  readonly maj_formula_err: number
  readonly cools_below_bare_p: boolean
  readonly s_sys_before_nats: number
  readonly s_sys_after_nats: number
  readonly delta_s_sys_nats: number
  readonly s_bath_before_nats: number
  readonly s_bath_after_nats: number
  readonly delta_s_bath_nats: number
  readonly s_sb_before_nats: number
  readonly s_sb_after_nats: number
  readonly mutual_info_after_nats: number
  readonly landauer_balance_err: number
  readonly bath_free_capacity_nats: number
  readonly landauer_ineq_holds: boolean
  readonly iterated_final_fidelity: number
  readonly iterated_final_margin_bits: number
  readonly iterated_survives_margin: boolean
}

interface QutritThermalRow {
  readonly q_bath: number
  readonly beta_delta: number | null
  readonly p_l3_maj_exact_243: number
  readonly p_l3_maj_formula: number
  readonly maj_formula_err: number
  readonly p_l3_code_exact_243: number
  readonly p_l3_code_formula: number
  readonly code_formula_err: number
  readonly maj_cools_below_bare_p: boolean
  readonly code_cools_below_bare_p: boolean
  readonly s_sys_before_nats: number
  readonly s_sys_after_nats: number
  readonly s_bath_before_nats: number
  readonly s_bath_after_nats: number
  readonly s_sb_before_nats: number
  readonly s_sb_after_nats: number
  readonly s_sb_unitary_drift: number
  readonly mutual_info_after_nats: number
  readonly landauer_balance_err: number
  readonly delta_s_sys_nats: number
  readonly delta_s_bath_nats: number
  readonly bath_free_capacity_nats: number
  readonly landauer_ineq_holds: boolean
}

interface Qutrit729Row {
  readonly hilbert_dim: number
  readonly cold_p_noise: number
  readonly hot_p_noise: number
  readonly hot_bath_modes_mixed: number
  readonly q_cold: number
  readonly q_hot: number
  readonly cold_global_norm_err: number
  readonly cold_global_purity: number
  readonly cold_sys_purity_before: number
  readonly cold_sys_purity_after: number
  readonly hot_global_norm_err: number
  readonly hot_global_purity: number
  readonly hot_sys_purity_before: number
  readonly hot_sys_purity_after: number
  readonly cold_purifies_hot_degrades: boolean
}

interface Qutrit243MatchedPurityRow {
  readonly hilbert_dim: number
  readonly p_noise: number
  readonly bath_modes_mixed: number
  readonly q_cold: number
  readonly q_hot: number
  readonly sys_purity_before: number
  readonly cold_sys_purity_after: number
  readonly hot_sys_purity_after: number
  readonly cold_bath_purity_before: number
  readonly cold_bath_purity_after: number
  readonly hot_bath_purity_before: number
  readonly hot_bath_purity_after: number
  readonly cold_purifies_hot_degrades_at_matched_p: boolean
}

interface DockColdSweepRow {
  readonly p_phys: number
  readonly p_l24_exact: number
  readonly quartic_upper_10626_p4: number
  readonly suppression_factor_over_p: number
  readonly strictly_beats_bare_p: boolean
}

interface DockHorizonRow {
  readonly label: string
  readonly walk_source: string
  readonly coupling_metric: string
  readonly p_phys: number
  readonly t_beats: number
  readonly eps_back: number | null
  readonly p_l24_cold: number
  readonly beat_2_eff_err: number | null
  readonly steady_state_beat_100_eff_err: number | null
  readonly final_dock_fidelity: number | null
  readonly final_syndrome_activity: number | null
  readonly suppression_vs_bare_beat_2: number | null
  readonly suppression_vs_bare_beat_100: number | null
  readonly beats_bare_p_beat_2: boolean | null
  readonly beats_bare_p_beat_100: boolean | null
}

interface DockThermalRow {
  readonly q_anc_qutrit: number
  readonly p_phys: number
  readonly p_dock_thermal_1beat: number
  readonly beats_bare_p: boolean
}

interface RustArtifact {
  readonly schema_version: string
  readonly mode: 'full' | 'smoke'
  readonly threads: number
  readonly elapsed_ms: number
  readonly zero_prng: boolean
  readonly epistemic_scope: {
    readonly tier_a_lean_module: string
    readonly tier_b_rust_engine: string
    readonly tier_c_open_boundary: string
  }
  readonly part1_bulk3434_unitary_walks: {
    readonly grover_coin_24_unitarity_err: number
    readonly b1_shells: readonly number[]
    readonly b2_shells: readonly number[]
    readonly b2_origin_c4_cycles: number
    readonly b2_shell2_back_deg_hist: readonly number[]
    readonly b3_shells_exact: readonly number[]
    readonly b3_shell3_back_deg_hist: readonly number[] | null
    readonly b3_inconsistent_steps: number | null
    readonly t_walk_steps: number
    readonly t_recycled_beats: number
    readonly walks: readonly BulkWalkRow[]
    readonly recycled_qec: readonly RecycledQecRow[]
  }
  readonly part2_thermal_bath_regime_and_landauer: {
    readonly qubit_p_noise: number
    readonly qubit_q_crit_exact: number
    readonly qubit_t_iter: number
    readonly qubit_thermal_sweep: readonly QubitThermalRow[]
    readonly qutrit_p_noise: number
    readonly qutrit_q_crit_maj_exact: number
    readonly qutrit_q_crit_code_exact: number
    readonly qutrit_thermal_sweep: readonly QutritThermalRow[]
    readonly qutrit_729_closed_unitary: Qutrit729Row
    readonly qutrit_243_matched_thermal_purity: Qutrit243MatchedPurityRow
  }
  readonly part3_happy_24_1_8_dock_horizon_coupling: {
    readonly code_n: number
    readonly code_k: number
    readonly code_d: number
    readonly correctable_radius_t: number
    readonly stabilizer_count: number
    readonly isotropy_violations: number
    readonly gf3_rank: number
    readonly logical_wt8_symp_pairing: number
    readonly bare_u_commuting_stabilizers: number
    readonly bare_u_broken_stabilizers: number
    readonly unique_syndromes_w_le_2_total: number
    readonly unique_syndromes_w_le_2_logical_collisions: number
    readonly unique_syndromes_w_le_3_total: number | null
    readonly unique_syndromes_w_le_3_degenerate_stabilizer_collisions: number | null
    readonly unique_syndromes_w_le_3_logical_collisions: number | null
    readonly cold_binomial_sweep: readonly DockColdSweepRow[]
    readonly horizon_coupled_p_phys: number
    readonly horizon_coupled_t_beats: number
    readonly horizon_coupled_sweep: readonly DockHorizonRow[]
    readonly thermal_q_crit_dock_p001: number
    readonly thermal_23ancilla_sweep: readonly DockThermalRow[]
  }
  readonly tier_c_diagnostics: {
    readonly bare_u_breaks_18_of_23_stabilizers: boolean
    readonly past_hypothesis_sub_critical_bath_required: boolean
    readonly finite_dim_poincare_recurrence_applies: boolean
  }
}

function loadArtifactFailClosed(opts: CliOptions): { readonly data: RustArtifact; readonly raw: string } {
  assert(
    existsSync(opts.rustJsonPath) && statSync(opts.rustJsonPath).isFile(),
    `Missing Rust results JSON artifact at ${opts.rustJsonPath}`,
  )
  const raw = readFileSync(opts.rustJsonPath, 'utf8')
  assert(!/\bNaN\b|\bInfinity\b|-0\.0\b/.test(raw), 'Non-finite or -0.0 literal in Rust JSON')
  const parsed = JSON.parse(raw) as RustArtifact
  assert(parsed.schema_version === 'bht-v1', `Unexpected schema_version: ${parsed.schema_version}`)
  assert(parsed.mode === 'full' || parsed.mode === 'smoke', `Invalid mode: ${String(parsed.mode)}`)
  if (parsed.mode === 'smoke') {
    assert(
      opts.allowSmoke,
      'Refusing smoke-mode Rust artifact without --allow-smoke (run Rust --mode full)',
    )
  }
  return { data: parsed, raw }
}

// =================================================================================================
// PART 1 INDEPENDENT ENGINE: EXACT Z[sqrt(2)] O^+(4,1) {3,4,3,4} COXETER BALLS & 24-PORT WALKS
// =================================================================================================

interface Q2 {
  readonly a: bigint
  readonly b: bigint
}

const Q2_ZERO: Q2 = { a: 0n, b: 0n }
const Q2_ONE: Q2 = { a: 1n, b: 0n }

function q2Add(x: Q2, y: Q2): Q2 {
  return { a: x.a + y.a, b: x.b + y.b }
}

function q2Sub(x: Q2, y: Q2): Q2 {
  return { a: x.a - y.a, b: x.b - y.b }
}

function q2Mul(x: Q2, y: Q2): Q2 {
  return { a: x.a * y.a + 2n * x.b * y.b, b: x.a * y.b + x.b * y.a }
}

function q2Eq(x: Q2, y: Q2): boolean {
  return x.a === y.a && x.b === y.b
}

type Vec5 = readonly [Q2, Q2, Q2, Q2, Q2]
type Mat5 = readonly [Vec5, Vec5, Vec5, Vec5, Vec5]

function eye5(): Mat5 {
  const rows: Vec5[] = []
  for (let i = 0; i < 5; i++) {
    const r: Q2[] = [Q2_ZERO, Q2_ZERO, Q2_ZERO, Q2_ZERO, Q2_ZERO]
    r[i] = Q2_ONE
    rows.push(r as unknown as Vec5)
  }
  return rows as unknown as Mat5
}

function dot5(u: Vec5, v: Vec5): Q2 {
  let s = Q2_ZERO
  for (let i = 0; i < 5; i++) {
    s = q2Add(s, q2Mul(u[i]!, v[i]!))
  }
  return s
}

function matVec5(m: Mat5, v: Vec5): Vec5 {
  return [dot5(m[0], v), dot5(m[1], v), dot5(m[2], v), dot5(m[3], v), dot5(m[4], v)]
}

function matMul5(a: Mat5, b: Mat5): Mat5 {
  const out: Vec5[] = []
  for (let i = 0; i < 5; i++) {
    const row: Q2[] = []
    for (let j = 0; j < 5; j++) {
      let s = Q2_ZERO
      for (let k = 0; k < 5; k++) {
        s = q2Add(s, q2Mul(a[i]![k]!, b[k]![j]!))
      }
      row.push(s)
    }
    out.push(row as unknown as Vec5)
  }
  return out as unknown as Mat5
}

function vec5Key(v: Vec5): string {
  return `${v[0].a},${v[0].b}|${v[1].a},${v[1].b}|${v[2].a},${v[2].b}|${v[3].a},${v[3].b}|${v[4].a},${v[4].b}`
}

function mat5Eq(a: Mat5, b: Mat5): boolean {
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 5; j++) {
      if (!q2Eq(a[i]![j]!, b[i]![j]!)) return false
    }
  }
  return true
}

function buildTwiceGram(): Mat5 {
  const rows: Vec5[] = []
  for (let i = 0; i < 5; i++) {
    const r: Q2[] = []
    for (let j = 0; j < 5; j++) {
      if (i === j) {
        r.push({ a: 2n, b: 0n })
      } else if (Math.abs(i - j) === 1) {
        const mn = Math.min(i, j)
        r.push(mn % 2 === 0 ? { a: -1n, b: 0n } : { a: 0n, b: -1n })
      } else {
        r.push(Q2_ZERO)
      }
    }
    rows.push(r as unknown as Vec5)
  }
  return rows as unknown as Mat5
}

function reflect5(g: Mat5, n: Vec5): Mat5 {
  const dual = matVec5(g, n)
  const e = eye5()
  const rows: Vec5[] = []
  for (let i = 0; i < 5; i++) {
    const r: Q2[] = []
    for (let j = 0; j < 5; j++) {
      r.push(q2Sub(e[i]![j]!, q2Mul(n[i]!, dual[j]!)))
    }
    rows.push(r as unknown as Vec5)
  }
  return rows as unknown as Mat5
}

function buildD4Roots(): readonly (readonly [number, number, number, number])[] {
  const roots: [number, number, number, number][] = []
  const signs = [1, -1]
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of signs) {
        for (const sj of signs) {
          const c: [number, number, number, number] = [0, 0, 0, 0]
          c[i] = si
          c[j] = sj
          roots.push(c)
        }
      }
    }
  }
  assert(roots.length === 24, 'expected 24 D_4 roots')
  return roots
}

function buildOppositeSlot(roots: readonly (readonly [number, number, number, number])[]): readonly number[] {
  const opp: number[] = []
  for (let i = 0; i < 24; i++) {
    const ri = roots[i]!
    const j = roots.findIndex(
      (rj) => rj[0] === -ri[0] && rj[1] === -ri[1] && rj[2] === -ri[2] && rj[3] === -ri[3],
    )
    assert(j >= 0, `missing antipodal D_4 root for slot ${i}`)
    opp.push(j)
  }
  return opp
}

interface CoxeterGenerators {
  readonly roots: readonly (readonly [number, number, number, number])[]
  readonly opp: readonly number[]
  readonly baseCenter: Vec5
  readonly transports: readonly Mat5[]
}

function buildCoxeterGenerators(): CoxeterGenerators {
  const roots = buildD4Roots()
  const opp = buildOppositeSlot(roots)
  const g = buildTwiceGram()
  const e = eye5()
  const baseCenter: Vec5 = [
    { a: 2n, b: 0n },
    { a: 4n, b: 0n },
    { a: 0n, b: 3n },
    { a: 0n, b: 2n },
    { a: 1n, b: 0n },
  ]
  const cInvRows: Vec5[] = []
  for (let i = 0; i < 5; i++) {
    const r: Q2[] = []
    for (let j = 0; j < 5; j++) {
      const a = (j === 4 ? 2n * baseCenter[i]!.a : 0n) - (i === j ? 1n : 0n)
      const b = j === 4 ? 2n * baseCenter[i]!.b : 0n
      r.push({ a, b })
    }
    cInvRows.push(r as unknown as Vec5)
  }
  const centralInv = cInvRows as unknown as Mat5
  const stabGens: readonly Mat5[] = [
    reflect5(g, e[0]),
    reflect5(g, e[1]),
    reflect5(g, e[2]),
    reflect5(g, e[3]),
  ]
  const facetNormals: Vec5[] = [e[4]]
  const seen = new Set<string>([vec5Key(e[4])])
  let head = 0
  while (head < facetNormals.length) {
    const cur = facetNormals[head++]!
    for (const gen of stabGens) {
      const nxt = matVec5(gen, cur)
      const k = vec5Key(nxt)
      if (!seen.has(k)) {
        seen.add(k)
        facetNormals.push(nxt)
      }
    }
  }
  assert(facetNormals.length === 24, `expected 24 facet normals, got ${facetNormals.length}`)

  const facetDot = (a: number, b: number): number => {
    const tf = dot5(facetNormals[a]!, matVec5(g, facetNormals[b]!))
    assert(tf.b === 0n, 'facet pairing must be integer')
    return Number((tf.a + 2n) / 2n)
  }
  const orthoBasis: number[] = []
  for (let f = 0; f < 24 && orthoBasis.length < 4; f++) {
    if (orthoBasis.every((prev) => facetDot(f, prev) === 0)) {
      orthoBasis.push(f)
    }
  }
  assert(orthoBasis.length === 4, 'expected 4 orthogonal facet normals')

  const facetRoots: [number, number, number, number][] = []
  for (let f = 0; f < 24; f++) {
    const c0 = facetDot(f, orthoBasis[0]!)
    const c1 = facetDot(f, orthoBasis[1]!)
    const c2 = facetDot(f, orthoBasis[2]!)
    const c3 = facetDot(f, orthoBasis[3]!)
    facetRoots.push([(c0 + c1) / 2, (c0 - c1) / 2, (c2 + c3) / 2, (c2 - c3) / 2])
  }

  const transports: Mat5[] = []
  for (let s = 0; s < 24; s++) {
    const rt = roots[s]!
    const fIdx = facetRoots.findIndex(
      (fr) => fr[0] === rt[0] && fr[1] === rt[1] && fr[2] === rt[2] && fr[3] === rt[3],
    )
    assert(fIdx >= 0, `no facet match for root ${s}`)
    transports.push(matMul5(reflect5(g, facetNormals[fIdx]!), centralInv))
  }
  for (let s = 0; s < 24; s++) {
    assert(mat5Eq(matMul5(transports[s]!, transports[opp[s]!]!), e), `T_${s} * T_opp != I`)
  }
  return { roots, opp, baseCenter, transports }
}

interface DockGraph {
  readonly numDocks: number
  readonly neighbors: Int32Array
  readonly shellOf: Int32Array
  readonly shellCounts: readonly number[]
  readonly numInteriorEdges: number
  readonly numBoundaryPorts: number
  readonly originC4Cycles: number
  readonly outerBackDegHist: readonly [number, number, number, number]
  readonly inconsistentSteps: number
}

function buildCoxeterBall(gens: CoxeterGenerators, radius: number): DockGraph {
  const frames: Mat5[] = [eye5()]
  const parities: number[] = [1]
  const shellOfArr: number[] = [0]
  const nbRows: Int32Array[] = [new Int32Array(24).fill(-1)]
  const centerToId = new Map<string, number>([[vec5Key(gens.baseCenter), 0]])
  const queue: number[] = [0]
  let qHead = 0
  const shellCounts = new Array<number>(radius + 1).fill(0)
  shellCounts[0] = 1
  let inconsistentSteps = 0

  while (qHead < queue.length) {
    const u = queue[qHead++]!
    const ru = shellOfArr[u]!
    if (ru >= radius) continue
    const uFrame = frames[u]!
    const uPar = parities[u]!
    const uNb = nbRows[u]!
    for (let s = 0; s < 24; s++) {
      if (uNb[s]! >= 0) continue
      const nextFrame = matMul5(uFrame, gens.transports[s]!)
      const nextCenter = matVec5(nextFrame, gens.baseCenter)
      const key = vec5Key(nextCenter)
      let nextId = centerToId.get(key)
      if (nextId !== undefined) {
        if (!mat5Eq(frames[nextId]!, nextFrame) || parities[nextId] !== -uPar) {
          inconsistentSteps++
        }
      } else {
        nextId = frames.length
        centerToId.set(key, nextId)
        frames.push(nextFrame)
        parities.push(-uPar)
        shellOfArr.push(ru + 1)
        shellCounts[ru + 1] = shellCounts[ru + 1]! + 1
        nbRows.push(new Int32Array(24).fill(-1))
        if (ru + 1 < radius) queue.push(nextId)
      }
      uNb[s] = nextId
      nbRows[nextId]![gens.opp[s]!] = u
    }
  }

  const numDocks = frames.length
  const neighbors = new Int32Array(24 * numDocks)
  const shellOf = Int32Array.from(shellOfArr)
  let directedInt = 0
  let numBoundaryPorts = 0
  const hist: [number, number, number, number] = [0, 0, 0, 0]

  for (let v = 0; v < numDocks; v++) {
    let deg = 0
    const row = nbRows[v]!
    for (let s = 0; s < 24; s++) {
      const nb = row[s]!
      neighbors[v * 24 + s] = nb
      if (nb >= 0) {
        directedInt++
        deg++
      } else {
        numBoundaryPorts++
      }
    }
    if (shellOf[v] === radius) {
      assert(deg <= 3, `outer shell back-degree > 3: ${deg}`)
      hist[deg as 0 | 1 | 2 | 3]++
    } else {
      assert(deg === 24, `interior dock degree != 24: ${deg}`)
    }
  }

  let originC4Cycles = 0
  if (radius >= 2) {
    for (let v = 0; v < numDocks; v++) {
      if (shellOf[v] === 2) {
        let back = 0
        for (let s = 0; s < 24; s++) {
          const nb = neighbors[v * 24 + s]!
          if (nb >= 0 && shellOf[nb] === 1) back++
        }
        originC4Cycles += (back * (back - 1)) / 2
      }
    }
  }

  return {
    numDocks,
    neighbors,
    shellOf,
    shellCounts,
    numInteriorEdges: directedInt / 2,
    numBoundaryPorts,
    originC4Cycles,
    outerBackDegHist: hist,
    inconsistentSteps,
  }
}

function buildFlatD4Graph(
  gens: CoxeterGenerators,
  sideL: number,
  periodic: boolean,
): { readonly graph: DockGraph; readonly originId: number } {
  const shifts: [number, number, number, number][] = []
  for (const r of gens.roots) {
    const [x0, x1, x2, x3] = r
    shifts.push([(x0 + x1 + x2 + x3) / 2, (x0 - x1 - x2 - x3) / 2, -x2 - x3, -x3])
  }
  const nDocks = sideL ** 4
  const encode = (c0: number, c1: number, c2: number, c3: number): number =>
    ((c0 * sideL + c1) * sideL + c2) * sideL + c3
  const oCoord = periodic ? 0 : Math.floor(sideL / 2)
  const originId = encode(oCoord, oCoord, oCoord, oCoord)
  const neighbors = new Int32Array(24 * nDocks).fill(-1)
  let directedInt = 0
  let numBoundaryPorts = 0

  for (let c0 = 0; c0 < sideL; c0++) {
    for (let c1 = 0; c1 < sideL; c1++) {
      for (let c2 = 0; c2 < sideL; c2++) {
        for (let c3 = 0; c3 < sideL; c3++) {
          const u = encode(c0, c1, c2, c3)
          for (let s = 0; s < 24; s++) {
            const d = shifts[s]!
            const x0 = c0 + d[0]
            const x1 = c1 + d[1]
            const x2 = c2 + d[2]
            const x3 = c3 + d[3]
            if (periodic) {
              const v = encode(
                ((x0 % sideL) + sideL) % sideL,
                ((x1 % sideL) + sideL) % sideL,
                ((x2 % sideL) + sideL) % sideL,
                ((x3 % sideL) + sideL) % sideL,
              )
              neighbors[u * 24 + s] = v
              directedInt++
            } else if (
              x0 >= 0 && x0 < sideL &&
              x1 >= 0 && x1 < sideL &&
              x2 >= 0 && x2 < sideL &&
              x3 >= 0 && x3 < sideL
            ) {
              neighbors[u * 24 + s] = encode(x0, x1, x2, x3)
              directedInt++
            } else {
              numBoundaryPorts++
            }
          }
        }
      }
    }
  }
  const shellOf = new Int32Array(nDocks).fill(-1)
  const q: number[] = [originId]
  shellOf[originId] = 0
  let qHead = 0
  let maxR = 0
  while (qHead < q.length) {
    const u = q[qHead++]!
    const ru = shellOf[u]!
    if (ru > maxR) maxR = ru
    for (let s = 0; s < 24; s++) {
      const nb = neighbors[u * 24 + s]!
      if (nb >= 0 && shellOf[nb] === -1) {
        shellOf[nb] = ru + 1
        q.push(nb)
      }
    }
  }
  const shellCounts = new Array<number>(maxR + 1).fill(0)
  for (let i = 0; i < nDocks; i++) {
    const r = shellOf[i]!
    if (r >= 0) shellCounts[r] = shellCounts[r]! + 1
  }
  return {
    graph: {
      numDocks: nDocks,
      neighbors,
      shellOf,
      shellCounts,
      numInteriorEdges: directedInt / 2,
      numBoundaryPorts,
      originC4Cycles: 0,
      outerBackDegHist: [0, 0, 0, 0],
      inconsistentSteps: 0,
    },
    originId,
  }
}

function buildWf4BranchingCoin(
  roots: readonly (readonly [number, number, number, number])[],
): { readonly coin: Float64Array; readonly unitarityErr: number } {
  const coin = new Float64Array(24 * 24)
  for (let i = 0; i < 24; i++) {
    const ri = roots[i]!
    for (let j = 0; j < 24; j++) {
      const rj = roots[j]!
      const dot = ri[0] * rj[0] + ri[1] * rj[1] + ri[2] * rj[2] + ri[3] * rj[3]
      let val = 0
      if (dot === 2) val = -1 / 12
      else if (dot === 1) val = -2 / 12
      else if (dot === 0) val = 3 / 12
      else if (dot === -1) val = 2 / 12
      else if (dot === -2) val = -5 / 12
      else throw new Error(`unexpected D_4 dot product ${dot}`)
      coin[i * 24 + j] = val
    }
  }
  let errSq = 0
  for (let i = 0; i < 24; i++) {
    for (let j = 0; j < 24; j++) {
      let s = 0
      for (let k = 0; k < 24; k++) s += coin[k * 24 + i]! * coin[k * 24 + j]!
      const d = s - (i === j ? 1 : 0)
      errSq += d * d
    }
  }
  return { coin, unitarityErr: Math.sqrt(errSq) }
}

interface WalkSummary {
  readonly causalBoundaryEchoMinT: number
  readonly maxNormErr: number
  readonly t2Backscatter: number
  readonly peakCoreReturn: number
  readonly peakReturnT: number
  readonly postBackscatterPeakTGe3: number
  readonly postBackscatterPeakT: number
  readonly causalBoundaryEchoPeak: number
  readonly causalBoundaryEchoT: number
  readonly timeAvgCoreReturn: number
  readonly coreReturnTLast: number
}

function run24PortGroverWalk(
  graph: DockGraph,
  originId: number,
  opp: readonly number[],
  coin: Float64Array,
  dispersed: boolean,
  steps: number,
  periodicSideForMinT?: number,
): WalkSummary {
  const n = graph.numDocks
  const dim = 24 * n
  let psiRe = new Float64Array(dim)
  let psiIm = new Float64Array(dim)
  let nxtRe = new Float64Array(dim)
  let nxtIm = new Float64Array(dim)
  const invS24 = Math.sqrt(1 / 24)
  for (let s = 0; s < 24; s++) psiRe[originId * 24 + s] = invS24

  const mBdy = graph.numBoundaryPorts
  const bdyCos = new Float64Array(mBdy)
  const bdySin = new Float64Array(mBdy)
  if (mBdy > 0) {
    if (!dispersed) {
      bdyCos.fill(1)
    } else {
      const mBig = BigInt(mBdy)
      const even = mBdy % 2 === 0
      const modVal = even ? 2n * mBig : mBig
      const scale = even ? Math.PI / mBdy : (2 * Math.PI) / mBdy
      for (let k = 0; k < mBdy; k++) {
        const kb = BigInt(k)
        const k2 = Number((kb * kb) % modVal)
        const phi = scale * k2
        bdyCos[k] = Math.cos(phi)
        bdySin[k] = Math.sin(phi)
      }
    }
  }

  const bdyIdx = new Int32Array(dim).fill(-1)
  let bc = 0
  let minBdyShell = Number.POSITIVE_INFINITY
  for (let v = 0; v < n; v++) {
    let hasBdy = false
    for (let s = 0; s < 24; s++) {
      const idx = v * 24 + s
      if (graph.neighbors[idx]! < 0) {
        bdyIdx[idx] = bc++
        hasBdy = true
      }
    }
    if (hasBdy && graph.shellOf[v]! < minBdyShell) minBdyShell = graph.shellOf[v]!
  }
  assert(bc === mBdy, 'boundary port count mismatch')
  const causalBoundaryEchoMinT = mBdy > 0 ? 2 * minBdyShell + 1 : (periodicSideForMinT ?? 4)

  let maxNormErr = 0
  let t2Backscatter = 0
  let peakCoreReturn = 0
  let peakReturnT = 0
  let postBackscatterPeakTGe3 = 0
  let postBackscatterPeakT = 0
  let causalBoundaryEchoPeak = 0
  let causalBoundaryEchoT = 0
  let sumCore = 0
  let coreReturnTLast = 0

  for (let t = 1; t <= steps; t++) {
    for (let v = 0; v < n; v++) {
      const base = v * 24
      for (let s = 0; s < 24; s++) {
        const cRow = s * 24
        let cr = 0
        let ci = 0
        for (let j = 0; j < 24; j++) {
          const w = coin[cRow + j]!
          cr += w * psiRe[base + j]!
          ci += w * psiIm[base + j]!
        }
        const nb = graph.neighbors[base + s]!
        if (nb >= 0) {
          const dst = nb * 24 + opp[s]!
          nxtRe[dst] = cr
          nxtIm[dst] = ci
        } else {
          const bk = bdyIdx[base + s]!
          const cp = bdyCos[bk]!
          const sp = bdySin[bk]!
          nxtRe[base + s] = cp * cr - sp * ci
          nxtIm[base + s] = sp * cr + cp * ci
        }
      }
    }
    const tr = psiRe
    psiRe = nxtRe
    nxtRe = tr
    const ti = psiIm
    psiIm = nxtIm
    nxtIm = ti

    let norm = 0
    let normComp = 0
    for (let i = 0; i < dim; i++) {
      const term = psiRe[i]! * psiRe[i]! + psiIm[i]! * psiIm[i]!
      const y = term - normComp
      const tSum = norm + y
      normComp = tSum - norm - y
      norm = tSum
    }
    const nErr = Math.abs(norm - 1)
    if (nErr > maxNormErr) maxNormErr = nErr

    let pCore = 0
    const cb = originId * 24
    for (let s = 0; s < 24; s++) pCore += psiRe[cb + s]! * psiRe[cb + s]! + psiIm[cb + s]! * psiIm[cb + s]!
    sumCore += pCore
    if (t === 2) t2Backscatter = pCore
    if (t >= 2 && pCore > peakCoreReturn) {
      peakCoreReturn = pCore
      peakReturnT = t
    }
    if (t >= 3 && pCore > postBackscatterPeakTGe3) {
      postBackscatterPeakTGe3 = pCore
      postBackscatterPeakT = t
    }
    if (t >= causalBoundaryEchoMinT && pCore > causalBoundaryEchoPeak) {
      causalBoundaryEchoPeak = pCore
      causalBoundaryEchoT = t
    }
    if (t === steps) coreReturnTLast = pCore
  }

  return {
    causalBoundaryEchoMinT,
    maxNormErr,
    t2Backscatter,
    peakCoreReturn,
    peakReturnT,
    postBackscatterPeakTGe3,
    postBackscatterPeakT,
    causalBoundaryEchoPeak,
    causalBoundaryEchoT,
    timeAvgCoreReturn: sumCore / steps,
    coreReturnTLast,
  }
}

// =================================================================================================
// PART 2 INDEPENDENT ENGINE: 32x32 QUBIT + 243-STATE QUTRIT THERMAL QEC & JACOBI ENTROPY
// =================================================================================================

function uAutoPerm5(idx: number): number {
  const b0 = (idx >> 4) & 1
  const b1 = (idx >> 3) & 1
  const b2 = (idx >> 2) & 1
  const a1 = (idx >> 1) & 1
  const a2 = idx & 1
  const s1 = a1 ^ b0 ^ b1
  const s2 = a2 ^ b1 ^ b2
  const nb0 = s1 === 1 && s2 === 0 ? b0 ^ 1 : b0
  const nb1 = s1 === 1 && s2 === 1 ? b1 ^ 1 : b1
  const nb2 = s1 === 0 && s2 === 1 ? b2 ^ 1 : b2
  return (nb0 << 4) | (nb1 << 3) | (nb2 << 2) | (s1 << 1) | s2
}

function realSymEigenvalues(n: number, mat: Float64Array): Float64Array {
  const a = Float64Array.from(mat)
  for (let sweep = 0; sweep < 100; sweep++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const apq = a[p * n + q]!
        const absApq = Math.abs(apq)
        if (absApq > maxOff) maxOff = absApq
        if (absApq < 1e-15) continue
        const app = a[p * n + p]!
        const aqq = a[q * n + q]!
        const tau = (aqq - app) / (2 * apq)
        const h = Math.hypot(1, tau)
        const t = tau >= 0 ? 1 / (tau + h) : -1 / (-tau + h)
        const c = 1 / Math.hypot(1, t)
        const s = t * c
        a[p * n + p] = app - t * apq
        a[q * n + q] = aqq + t * apq
        a[p * n + q] = 0
        a[q * n + p] = 0
        for (let k = 0; k < n; k++) {
          if (k === p || k === q) continue
          const akp = a[k * n + p]!
          const akq = a[k * n + q]!
          const nkp = c * akp - s * akq
          const nkq = s * akp + c * akq
          a[k * n + p] = nkp
          a[p * n + k] = nkp
          a[k * n + q] = nkq
          a[q * n + k] = nkq
        }
      }
    }
    if (maxOff < 1e-14) break
  }
  const ev = new Float64Array(n)
  for (let i = 0; i < n; i++) ev[i] = a[i * n + i]!
  return ev
}

interface HermMat {
  readonly n: number
  readonly re: Float64Array
  readonly im: Float64Array
}

function makeHermMat(n: number): HermMat {
  return { n, re: new Float64Array(n * n), im: new Float64Array(n * n) }
}

function vnEntropyNatsHerm(h: HermMat): number {
  const n = h.n
  let hasImag = false
  for (let i = 0; i < h.im.length; i++) {
    if (Math.abs(h.im[i]!) > 1e-16) {
      hasImag = true
      break
    }
  }
  if (!hasImag) {
    const ev = realSymEigenvalues(n, h.re)
    let s = 0
    for (let i = 0; i < n; i++) {
      const l = ev[i]!
      assert(Number.isFinite(l) && l >= -1e-10, `invalid density eigenvalue: ${l}`)
      if (l > 1e-15) s -= l * Math.log(l)
    }
    return Math.max(0, s)
  }
  const m2 = new Float64Array(4 * n * n)
  const n2 = 2 * n
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const a = h.re[i * n + j]!
      const b = h.im[i * n + j]!
      m2[i * n2 + j] = a
      m2[i * n2 + (j + n)] = -b
      m2[(i + n) * n2 + j] = b
      m2[(i + n) * n2 + (j + n)] = a
    }
  }
  const ev = realSymEigenvalues(n2, m2)
  let s = 0
  for (let i = 0; i < n2; i++) {
    const l = ev[i]!
    assert(Number.isFinite(l) && l >= -1e-10, `invalid Hermitian density eigenvalue: ${l}`)
    if (l > 1e-15) s -= l * Math.log(l)
  }
  return Math.max(0, 0.5 * s)
}

function partialTrace3QubitsHerm(rho8: HermMat, keepMask: number): HermMat {
  const kept: number[] = []
  const traced: number[] = []
  for (let q = 0; q < 3; q++) {
    const sh = 2 - q
    if (((keepMask >> q) & 1) === 1) kept.push(sh)
    else traced.push(sh)
  }
  const dKeep = 1 << kept.length
  const dTrace = 1 << traced.length
  const out = makeHermMat(dKeep)
  for (let a = 0; a < dKeep; a++) {
    let ka = 0
    for (let j = 0; j < kept.length; j++) if (((a >> (kept.length - 1 - j)) & 1) === 1) ka |= 1 << kept[j]!
    for (let b = 0; b < dKeep; b++) {
      let kb = 0
      for (let j = 0; j < kept.length; j++) if (((b >> (kept.length - 1 - j)) & 1) === 1) kb |= 1 << kept[j]!
      let accRe = 0
      let accIm = 0
      for (let t = 0; t < dTrace; t++) {
        let off = 0
        for (let j = 0; j < traced.length; j++) if (((t >> j) & 1) === 1) off |= 1 << traced[j]!
        const idx = (ka | off) * 8 + (kb | off)
        accRe += rho8.re[idx]!
        accIm += rho8.im[idx]!
      }
      out.re[a * dKeep + b] = accRe
      out.im[a * dKeep + b] = accIm
    }
  }
  return out
}

function applyBitFlip3QubitsHerm(rho8: HermMat, p: number): HermMat {
  const out = makeHermMat(8)
  for (let mask = 0; mask < 8; mask++) {
    const w = ((mask >> 2) & 1) + ((mask >> 1) & 1) + (mask & 1)
    const prob = Math.pow(p, w) * Math.pow(1 - p, 3 - w)
    for (let i = 0; i < 8; i++) {
      const ni = i ^ mask
      for (let j = 0; j < 8; j++) {
        const dst = ni * 8 + (j ^ mask)
        const src = i * 8 + j
        out.re[dst] = out.re[dst]! + prob * rho8.re[src]!
        out.im[dst] = out.im[dst]! + prob * rho8.im[src]!
      }
    }
  }
  return out
}

function applyUAutoStepHerm(
  rhoS: HermMat,
  rhoB: HermMat,
): { readonly rhoSOut: HermMat; readonly rhoBOut: HermMat; readonly rhoSBOut: HermMat } {
  const rhoSBOut = makeHermMat(32)
  for (let s1 = 0; s1 < 8; s1++) {
    for (let a1 = 0; a1 < 4; a1++) {
      const o1 = uAutoPerm5((s1 << 2) | a1)
      for (let s2 = 0; s2 < 8; s2++) {
        const sRe = rhoS.re[s1 * 8 + s2]!
        const sIm = rhoS.im[s1 * 8 + s2]!
        if (Math.abs(sRe) < 1e-18 && Math.abs(sIm) < 1e-18) continue
        for (let a2 = 0; a2 < 4; a2++) {
          const bRe = rhoB.re[a1 * 4 + a2]!
          const bIm = rhoB.im[a1 * 4 + a2]!
          if (Math.abs(bRe) < 1e-18 && Math.abs(bIm) < 1e-18) continue
          const o2 = uAutoPerm5((s2 << 2) | a2)
          const idx = o1 * 32 + o2
          rhoSBOut.re[idx] = rhoSBOut.re[idx]! + (sRe * bRe - sIm * bIm)
          rhoSBOut.im[idx] = rhoSBOut.im[idx]! + (sRe * bIm + sIm * bRe)
        }
      }
    }
  }
  const rhoSOut = makeHermMat(8)
  const rhoBOut = makeHermMat(4)
  for (let s1 = 0; s1 < 8; s1++) {
    for (let s2 = 0; s2 < 8; s2++) {
      let accRe = 0
      let accIm = 0
      for (let a = 0; a < 4; a++) {
        const idx = ((s1 << 2) | a) * 32 + ((s2 << 2) | a)
        accRe += rhoSBOut.re[idx]!
        accIm += rhoSBOut.im[idx]!
      }
      rhoSOut.re[s1 * 8 + s2] = accRe
      rhoSOut.im[s1 * 8 + s2] = accIm
    }
  }
  for (let a1 = 0; a1 < 4; a1++) {
    for (let a2 = 0; a2 < 4; a2++) {
      let accRe = 0
      let accIm = 0
      for (let s = 0; s < 8; s++) {
        const idx = ((s << 2) | a1) * 32 + ((s << 2) | a2)
        accRe += rhoSBOut.re[idx]!
        accIm += rhoSBOut.im[idx]!
      }
      rhoBOut.re[a1 * 4 + a2] = accRe
      rhoBOut.im[a1 * 4 + a2] = accIm
    }
  }
  return { rhoSOut, rhoBOut, rhoSBOut }
}

function logicalPlusIRho8(): HermMat {
  // |+i_L> = (|000> + i |111>) / sqrt(2) -> rho[0,0] = 0.5, rho[7,7] = 0.5, rho[0,7] = -0.5i, rho[7,0] = +0.5i
  const rho = makeHermMat(8)
  rho.re[0] = 0.5
  rho.re[63] = 0.5
  rho.im[7] = -0.5
  rho.im[56] = 0.5
  return rho
}

function fidelityWithPlusI(rho8: HermMat): number {
  return 0.5 * (rho8.re[0]! + rho8.re[63]! + rho8.im[56]! - rho8.im[7]!)
}

function compute3QubitMetricsHerm(rho8: HermMat): {
  readonly fidelity: number
  readonly bIntBits: number
  readonly eExtBits: number
  readonly marginBits: number
} {
  const fidelity = fidelityWithPlusI(rho8)
  const sSys = vnEntropyNatsHerm(rho8) / LN2
  const cuts: readonly [number, number][] = [[0b001, 0b110], [0b010, 0b101], [0b100, 0b011]]
  let bInt = Number.POSITIVE_INFINITY
  for (const [ma, mb] of cuts) {
    const ra = partialTrace3QubitsHerm(rho8, ma)
    const rb = partialTrace3QubitsHerm(rho8, mb)
    const mi = vnEntropyNatsHerm(ra) / LN2 + vnEntropyNatsHerm(rb) / LN2 - sSys
    if (mi < bInt) bInt = mi
  }
  const bIntBits = Math.max(0, bInt)
  const eExtBits = 2 * sSys
  return { fidelity, bIntBits, eExtBits, marginBits: bIntBits - eExtBits }
}

function runRecycledQecTs(p: number, epsBack: number, tBeats: number): {
  readonly fidelity: number
  readonly bIntBits: number
  readonly eExtBits: number
  readonly marginBits: number
  readonly hotWeight: number
} {
  let rhoS = logicalPlusIRho8()
  const rhoVac = makeHermMat(4)
  rhoVac.re[0] = 1
  let rhoPrev: HermMat = { n: 4, re: Float64Array.from(rhoVac.re), im: Float64Array.from(rhoVac.im) }
  for (let t = 0; t < tBeats; t++) {
    const rhoNoisy = applyBitFlip3QubitsHerm(rhoS, p)
    const rhoAnc = makeHermMat(4)
    for (let i = 0; i < 16; i++) {
      rhoAnc.re[i] = (1 - epsBack) * rhoVac.re[i]! + epsBack * rhoPrev.re[i]!
      rhoAnc.im[i] = (1 - epsBack) * rhoVac.im[i]! + epsBack * rhoPrev.im[i]!
    }
    const { rhoSOut, rhoBOut } = applyUAutoStepHerm(rhoNoisy, rhoAnc)
    let trS = 0
    for (let i = 0; i < 8; i++) trS += rhoSOut.re[i * 8 + i]!
    let trB = 0
    for (let i = 0; i < 4; i++) trB += rhoBOut.re[i * 4 + i]!
    assert(Math.abs(trS - 1) < 1e-12, `rhoS trace drift at beat ${t}: ${trS}`)
    assert(Math.abs(trB - 1) < 1e-12, `rhoB trace drift at beat ${t}: ${trB}`)
    const invS = 1 / trS
    for (let i = 0; i < 64; i++) {
      rhoSOut.re[i] = rhoSOut.re[i]! * invS
      rhoSOut.im[i] = rhoSOut.im[i]! * invS
    }
    const invB = 1 / trB
    for (let i = 0; i < 16; i++) {
      rhoBOut.re[i] = rhoBOut.re[i]! * invB
      rhoBOut.im[i] = rhoBOut.im[i]! * invB
    }
    rhoS = rhoSOut
    rhoPrev = rhoBOut
  }
  const m = compute3QubitMetricsHerm(rhoS)
  return {
    fidelity: m.fidelity,
    bIntBits: m.bIntBits,
    eExtBits: m.eExtBits,
    marginBits: m.marginBits,
    hotWeight: 1 - rhoPrev.re[0]!,
  }
}

function qubitThermalCodeErrFormula(p: number, q: number): number {
  const p0 = 3 * p * p - 2 * p * p * p
  return p0 + (2 * q - q * q) * (1 - p0)
}

function qubitThermalMajErrFormula(p: number, q: number): number {
  const p0 = 3 * p * p - 2 * p * p * p
  return p0 + 2 * q * (2 - q) * p * (1 - p) * (1 - 2 * p)
}

function qubitCritQFormula(p: number): number {
  return 1 - 1 / Math.sqrt((1 - p) * (1 + 2 * p))
}

function qutritThermalMajFormula(p: number, q: number): number {
  return 2.5 * p * p - 1.5 * p * p * p + 2 * q * p * (1 - p) * (2 - 3 * p) - 0.5 * q * q * p * (2 - 3 * p) ** 2
}

function qutritThermalCodeFormula(p: number, q: number): number {
  return 1 - ((1 - p) ** 2 * (1 + 2 * p) * (1 - 2 * q) ** 2 + 2 * (1 - p) ** 3 * q * q)
}

function qutritCritQMajFormula(p: number): number {
  return (1 - p) / (2 * (1 - p) + Math.sqrt((1 - p) * (2 - p)))
}

function qutritCritQCodeFormula(p: number): number {
  const a = 4 * (1 - p) ** 2 * (1 + 2 * p) + 2 * (1 - p) ** 3
  const b = -4 * (1 - p) ** 2 * (1 + 2 * p)
  const c = (1 - p) ** 2 * (1 + 2 * p) - (1 - p)
  return (-b - Math.sqrt(b * b - 4 * a * c)) / (2 * a)
}

function qutritPerm5(t0: number, t1: number, t2: number, s1: number, s2: number): [number, number, number, number, number] {
  const s1p = (s1 + ((t0 + 3 - t1) % 3)) % 3
  const s2p = (s2 + ((t1 + 3 - t2) % 3)) % 3
  const o0 = s2p === 0 ? (t0 + 3 - s1p) % 3 : t0
  const o1 = (s1p + s2p) % 3 === 0 ? (t1 + 3 - s2p) % 3 : t1
  const o2 = s1p === 0 ? (t2 + s2p) % 3 : t2
  return [o0, o1, o2, s1p, s2p]
}

// =================================================================================================
// PART 3 INDEPENDENT ENGINE: [[24, 1, 8]]_3 hcBulk23 CODE & QUARTIC BINOMIAL TAIL
// =================================================================================================

interface Pauli24 {
  readonly x: Uint8Array
  readonly z: Uint8Array
}

function symp48Gf3(u: Pauli24, v: Pauli24): number {
  let s = 0
  for (let r = 0; r < 24; r++) {
    s = (s + u.x[r]! * v.z[r]! + 2 * u.z[r]! * v.x[r]!) % 3
  }
  return s
}

function hcLineOf(r: number): number {
  const map = [0, 1, 1, 0, 2, 3, 3, 2, 4, 5, 5, 4, 6, 7, 7, 6, 8, 9, 9, 8, 10, 11, 11, 10]
  return map[r]!
}

function hcSignOf(r: number): number {
  const pos = [1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2]
  return pos[r]!
}

function buildHcBulk23(): readonly Pauli24[] {
  const rows: Pauli24[] = []
  for (let i = 0; i < 23; i++) {
    rows.push({ x: new Uint8Array(24), z: new Uint8Array(24) })
  }
  rows[0]!.x.fill(1)
  rows[1]!.z.fill(1)

  // Rows 2..10: even-lifted W_9^(6) matching Vibe.HolographicCode.hcBulk23
  const w9Entries: readonly (readonly (readonly [number, number, number])[])[] = [
    [[0, 0, 1], [0, 1, 2], [1, 10, 2], [1, 11, 1]],
    [[0, 2, 1], [0, 3, 2], [1, 8, 2], [1, 9, 1]],
    [[0, 4, 1], [0, 5, 2], [1, 6, 2], [1, 7, 1]],
    [[0, 6, 1], [0, 7, 2], [1, 5, 2], [1, 6, 2], [1, 7, 2]],
    [[0, 8, 1], [0, 9, 2], [1, 3, 2], [1, 8, 2], [1, 9, 2]],
    [[0, 10, 1], [0, 11, 2], [1, 1, 2], [1, 10, 2], [1, 11, 2]],
    [[1, 0, 1], [1, 1, 1], [1, 10, 2], [1, 11, 2]],
    [[1, 2, 1], [1, 3, 1], [1, 8, 2], [1, 9, 2]],
    [[1, 4, 1], [1, 5, 1], [1, 6, 2], [1, 7, 2]],
  ]
  for (let idx = 0; idx < 9; idx++) {
    const lx = new Uint8Array(12)
    const lz = new Uint8Array(12)
    for (const [p, l, v] of w9Entries[idx]!) {
      if (p === 0) lx[l] = v
      else lz[l] = v
    }
    for (let r = 0; r < 24; r++) {
      const l = hcLineOf(r)
      rows[idx + 2]!.x[r] = lx[l]!
      rows[idx + 2]!.z[r] = lz[l]!
    }
  }

  // Rows 11..22: odd-lifted L_{V_-}^{(6)} matching Vibe.HolographicCode.hcBulk23
  const lvmEntries: readonly (readonly (readonly [number, number, number])[])[] = [
    [[0, 0, 1], [0, 5, 2], [0, 9, 2], [0, 10, 2], [0, 11, 1]],
    [[0, 1, 1], [0, 5, 2], [0, 9, 1]],
    [[0, 2, 1], [0, 5, 2], [0, 10, 2]],
    [[0, 3, 1], [0, 5, 2], [0, 11, 1]],
    [[0, 4, 1], [0, 5, 2], [0, 10, 2], [0, 11, 1]],
    [[0, 6, 1], [0, 9, 2], [0, 10, 2]],
    [[0, 7, 1], [0, 9, 2], [0, 11, 1]],
    [[0, 8, 1], [0, 9, 2], [0, 10, 2], [0, 11, 1]],
    [[1, 0, 1], [1, 3, 1], [1, 5, 1], [1, 7, 1], [1, 9, 1], [1, 10, 2]],
    [[1, 1, 1], [1, 3, 1], [1, 5, 1], [1, 6, 2], [1, 8, 2], [1, 10, 2]],
    [[1, 2, 1], [1, 3, 2], [1, 6, 1], [1, 7, 2], [1, 10, 1], [1, 11, 1]],
    [[1, 4, 1], [1, 5, 2], [1, 8, 1], [1, 9, 2], [1, 10, 1], [1, 11, 2]],
  ]
  for (let idx = 0; idx < 12; idx++) {
    const lx = new Uint8Array(12)
    const lz = new Uint8Array(12)
    for (const [p, l, v] of lvmEntries[idx]!) {
      if (p === 0) lx[l] = v
      else lz[l] = v
    }
    for (let r = 0; r < 24; r++) {
      const l = hcLineOf(r)
      const s = hcSignOf(r)
      rows[idx + 11]!.x[r] = (s * lx[l]!) % 3
      rows[idx + 11]!.z[r] = (s * lz[l]!) % 3
    }
  }

  return rows
}

function gf3Rank(rows: readonly Pauli24[]): number {
  const m = rows.length
  const mat: Uint8Array[] = rows.map((r) => {
    const v = new Uint8Array(48)
    for (let i = 0; i < 24; i++) {
      v[i] = r.x[i]! % 3
      v[24 + i] = r.z[i]! % 3
    }
    return v
  })
  let rank = 0
  for (let col = 0; col < 48 && rank < m; col++) {
    let piv = -1
    for (let r = rank; r < m; r++) {
      if (mat[r]![col]! !== 0) {
        piv = r
        break
      }
    }
    if (piv < 0) continue
    const tmp = mat[rank]!
    mat[rank] = mat[piv]!
    mat[piv] = tmp
    const inv = mat[rank]![col]! === 1 ? 1 : 2
    for (let c = col; c < 48; c++) mat[rank]![c] = (mat[rank]![c]! * inv) % 3
    for (let r = 0; r < m; r++) {
      if (r === rank) continue
      const f = mat[r]![col]!
      if (f === 0) continue
      for (let c = col; c < 48; c++) {
        mat[r]![c] = (mat[r]![c]! + 3 - ((f * mat[rank]![c]!) % 3)) % 3
      }
    }
    rank++
  }
  return rank
}

function dock24BinomialTail(p: number): number {
  const q = 1 - p
  let sum = 0
  let binom = 10626 // C(24, 4)
  for (let w = 4; w <= 24; w++) {
    sum += binom * p ** w * q ** (24 - w)
    binom = (binom * (24 - w)) / (w + 1)
  }
  return sum
}

// =================================================================================================
// GATE 1: REAL {3,4,3,4} COXETER BALLS & UNITARY 24-PORT GROVER WALKS VS FLAT D_4
// =================================================================================================

function gate1Bulk3434WalksAndRecycledQec(art: RustArtifact): void {
  const t0 = performance.now()
  const p1 = art.part1_bulk3434_unitary_walks
  const isSmoke = art.mode === 'smoke'

  const gens = buildCoxeterGenerators()
  const { coin, unitarityErr } = buildWf4BranchingCoin(gens.roots)
  assert(unitarityErr < 1e-14, `TS coin unitarity err ${unitarityErr}`)
  assertClose(p1.grover_coin_24_unitarity_err, unitarityErr, 1e-13, 'grover_coin_24_unitarity_err')

  const b1 = buildCoxeterBall(gens, 1)
  const b2 = buildCoxeterBall(gens, 2)
  assert(b1.numDocks === 25 && b1.shellCounts[0] === 1 && b1.shellCounts[1] === 24, 'B_1 exact shells')
  assert(b1.inconsistentSteps === 0, 'B_1 inconsistent steps')
  assert(
    b2.numDocks === 481 && b2.shellCounts[0] === 1 && b2.shellCounts[1] === 24 && b2.shellCounts[2] === 456,
    'B_2 exact shells',
  )
  assert(b2.originC4Cycles === 96, `B_2 C_4 cycles: expected 96, got ${b2.originC4Cycles}`)
  assert(
    b2.outerBackDegHist[0] === 0 &&
      b2.outerBackDegHist[1] === 360 &&
      b2.outerBackDegHist[2] === 96 &&
      b2.outerBackDegHist[3] === 0,
    `B_2 back-deg hist mismatch: ${b2.outerBackDegHist.join(',')}`,
  )
  assert(b2.inconsistentSteps === 0, 'B_2 inconsistent steps')
  assert(JSON.stringify(p1.b1_shells) === '[1,24]', 'Rust b1_shells mismatch')
  assert(JSON.stringify(p1.b2_shells) === '[1,24,456]', 'Rust b2_shells mismatch')
  assert(p1.b2_origin_c4_cycles === 96, 'Rust b2_origin_c4_cycles mismatch')
  assert(JSON.stringify(p1.b2_shell2_back_deg_hist) === '[0,360,96,0]', 'Rust b2 back-deg hist mismatch')
  assert(JSON.stringify(p1.b3_shells_exact) === '[1,24,456,8376]', 'Rust b3_shells_exact mismatch')

  if (isSmoke) {
    assert(p1.b3_shell3_back_deg_hist === null, 'smoke mode must have null b3_shell3_back_deg_hist')
    assert(p1.b3_inconsistent_steps === null, 'smoke mode must have null b3_inconsistent_steps')
  } else {
    assert(
      JSON.stringify(p1.b3_shell3_back_deg_hist) === '[0,6456,1824,96]',
      `full mode b3_shell3_back_deg_hist mismatch: ${JSON.stringify(p1.b3_shell3_back_deg_hist)}`,
    )
    assert(p1.b3_inconsistent_steps === 0, 'full mode b3_inconsistent_steps must be 0')
  }

  const d4T4 = buildFlatD4Graph(gens, 4, true)
  const d4B4 = buildFlatD4Graph(gens, 4, false)
  const steps = p1.t_walk_steps
  assert(steps === 24, `expected 24 walk steps, got ${steps}`)

  const tsWalks: readonly (readonly [string, WalkSummary])[] = [
    ['bulk3434_B1_uniform_plus1', run24PortGroverWalk(b1, 0, gens.opp, coin, false, steps)],
    ['bulk3434_B1_dispersed', run24PortGroverWalk(b1, 0, gens.opp, coin, true, steps)],
    ['bulk3434_B2_uniform_plus1', run24PortGroverWalk(b2, 0, gens.opp, coin, false, steps)],
    ['bulk3434_B2_dispersed', run24PortGroverWalk(b2, 0, gens.opp, coin, true, steps)],
    ['flat_d4_torus_L4', run24PortGroverWalk(d4T4.graph, d4T4.originId, gens.opp, coin, false, steps, 4)],
    ['flat_d4_open_box_L4_uniform_plus1', run24PortGroverWalk(d4B4.graph, d4B4.originId, gens.opp, coin, false, steps)],
    ['flat_d4_open_box_L4_dispersed', run24PortGroverWalk(d4B4.graph, d4B4.originId, gens.opp, coin, true, steps)],
  ]

  const walkByLabel = new Map<string, BulkWalkRow>()
  for (const w of p1.walks) walkByLabel.set(w.label, w)

  for (const [label, tw] of tsWalks) {
    const rw = walkByLabel.get(label)
    assert(rw !== undefined, `missing walk row '${label}' in Rust JSON`)
    assert(tw.maxNormErr < 1e-12, `TS walk '${label}' norm err ${tw.maxNormErr}`)
    assert(rw.max_norm_err !== null && rw.max_norm_err < 1e-12, `Rust walk '${label}' norm err`)
    assert(
      rw.causal_boundary_echo_min_t === tw.causalBoundaryEchoMinT,
      `${label}.causal_boundary_echo_min_t mismatch (${rw.causal_boundary_echo_min_t} vs ${tw.causalBoundaryEchoMinT})`,
    )
    assert(rw.t2_backscatter !== null && rw.peak_core_return !== null && rw.peak_return_t !== null, `null fields in '${label}'`)
    assert(
      rw.post_backscatter_peak_t_ge_3 !== null &&
        rw.post_backscatter_peak_t !== null &&
        rw.causal_boundary_echo_peak !== null &&
        rw.causal_boundary_echo_t !== null,
      `null echo fields in '${label}'`,
    )
    assert(rw.time_avg_core_return !== null && rw.core_return_t24 !== null, `null avg/t24 in '${label}'`)
    assertClose(rw.t2_backscatter, tw.t2Backscatter, 1e-11, `${label}.t2_backscatter`)
    assertClose(rw.peak_core_return, tw.peakCoreReturn, 1e-11, `${label}.peak_core_return`)
    assert(rw.peak_return_t === tw.peakReturnT, `${label}.peak_return_t mismatch`)
    assertClose(rw.post_backscatter_peak_t_ge_3, tw.postBackscatterPeakTGe3, 1e-11, `${label}.post_backscatter_peak_t_ge_3`)
    assert(rw.post_backscatter_peak_t === tw.postBackscatterPeakT, `${label}.post_backscatter_peak_t mismatch`)
    assertClose(rw.causal_boundary_echo_peak, tw.causalBoundaryEchoPeak, 1e-11, `${label}.causal_boundary_echo_peak`)
    assert(rw.causal_boundary_echo_t === tw.causalBoundaryEchoT, `${label}.causal_boundary_echo_t mismatch`)
    assert(rw.causal_boundary_echo_t >= rw.causal_boundary_echo_min_t, `${label}.causal_boundary_echo_t < causal_min_t`)
    assertClose(rw.time_avg_core_return, tw.timeAvgCoreReturn, 1e-11, `${label}.time_avg_core_return`)
    assertClose(rw.core_return_t24, tw.coreReturnTLast, 1e-11, `${label}.core_return_t24`)
  }

  // Exact causal boundary-echo minimum times on Coxeter balls B_R (2*R + 1) and 1D reflective line (2*D + 1 = 17)
  const b3U = walkByLabel.get('bulk3434_B3_uniform_plus1')
  const b3D = walkByLabel.get('bulk3434_B3_dispersed')
  const b2U = walkByLabel.get('bulk3434_B2_uniform_plus1')!
  const b2D = walkByLabel.get('bulk3434_B2_dispersed')!
  const b1U = walkByLabel.get('bulk3434_B1_uniform_plus1')!
  const b1D = walkByLabel.get('bulk3434_B1_dispersed')!
  const d4T8 = walkByLabel.get('flat_d4_torus_L8')!
  const line1d = walkByLabel.get('flat_1d_reflective_line_D8')!
  assert(b3U !== undefined && b3D !== undefined, 'missing B_3 walk rows')
  assert(b1U.causal_boundary_echo_min_t === 3 && b1D.causal_boundary_echo_min_t === 3, 'B_1 causal_min_t == 3')
  assert(b2U.causal_boundary_echo_min_t === 5 && b2D.causal_boundary_echo_min_t === 5, 'B_2 causal_min_t == 5')
  assert(b3U.causal_boundary_echo_min_t === 7 && b3D.causal_boundary_echo_min_t === 7, 'B_3 causal_min_t == 7')
  assert(line1d.causal_boundary_echo_min_t === 17 && line1d.causal_boundary_echo_t === 17, '1D line causal echo at t = 17')
  assertClose(line1d.time_avg_core_return!, 2 / 24, 1e-12, '1D line time_avg_core_return == 2/24 (t=17 return + t=18 dwell)')
  assert(b2D.peak_return_t === 4, 'B_2 dispersed peak_core_return is interior C_4 cycle return at t = 4')
  assert(b2D.causal_boundary_echo_peak! < b1D.causal_boundary_echo_peak!, 'B_2 causal echo < B_1 causal echo')
  assert(b3U.num_docks === 8857 && b3U.outer_shell_docks === 8376, 'B_3 metadata mismatch')
  assert(b3U.outer_shell_fraction > 0.94, 'B_3 skin fraction must exceed 0.94')

  if (isSmoke) {
    for (const row of [b3U, b3D]) {
      assert(
        row.max_norm_err === null &&
          row.t2_backscatter === null &&
          row.peak_core_return === null &&
          row.peak_return_t === null &&
          row.post_backscatter_peak_t_ge_3 === null &&
          row.post_backscatter_peak_t === null &&
          row.causal_boundary_echo_peak === null &&
          row.causal_boundary_echo_t === null &&
          row.time_avg_core_return === null &&
          row.core_return_t24 === null,
        `${row.label} must have all 10 dynamical walk fields strictly null in smoke mode`,
      )
    }
  } else {
    assert(b3U.max_norm_err !== null && b3U.max_norm_err < 1e-12, 'B_3 uniform norm err')
    assert(b3D.max_norm_err !== null && b3D.max_norm_err < 1e-12, 'B_3 dispersed norm err')
    assert(b3U.peak_core_return !== null && b2U.peak_core_return !== null && b1U.peak_core_return !== null, 'uniform peaks')
    // Honest physics: non-tree C_4 topology breaks 1.000 tree refocusing monotonically B_3 < B_2 < B_1 < 1
    assert(
      b3U.peak_core_return < b2U.peak_core_return &&
        b2U.peak_core_return < b1U.peak_core_return &&
        b1U.peak_core_return < 1.0,
      'uniform +1 refocusing must decrease monotonically with radius below 1.000',
    )
    assert(
      b3D.peak_core_return !== null &&
        b3D.peak_return_t === 4 &&
        b2D.peak_core_return !== null &&
        d4T8.peak_core_return !== null,
      'dispersed peaks (B_3 interior C_4 at t = 4)',
    )
    assert(b3D.peak_core_return < 0.02, 'B_3 dispersed peak return must be < 0.02')
    assert(b3D.peak_core_return < d4T8.peak_core_return, 'B_3 dispersed must beat flat D_4 torus L = 8')
    assert(
      b3D.causal_boundary_echo_peak !== null &&
        b3D.causal_boundary_echo_t !== null &&
        b3D.causal_boundary_echo_t >= 7 &&
        b2D.causal_boundary_echo_peak !== null &&
        b3D.causal_boundary_echo_peak < b2D.causal_boundary_echo_peak &&
        b2D.causal_boundary_echo_peak < b1D.causal_boundary_echo_peak!,
      'causal boundary echo must decay strictly B_3 (t>=7) < B_2 (t>=5) < B_1 (t>=3)',
    )
    assert(
      b3D.time_avg_core_return !== null &&
        b2D.time_avg_core_return !== null &&
        d4T8.time_avg_core_return !== null &&
        b3D.time_avg_core_return < b2D.time_avg_core_return &&
        b2D.time_avg_core_return < d4T8.time_avg_core_return,
      'time-averaged core return must satisfy B_3_disp < B_2_disp < flat_D4_L8',
    )
  }

  // Independent TS recycled-ancilla QEC cross-check on conservative peak, causal echo & time-avg walk returns
  const qecByLabel = new Map<string, RecycledQecRow>()
  for (const r of p1.recycled_qec) qecByLabel.set(r.label, r)
  const metricValue = (src: BulkWalkRow, metric: string): number | null => {
    if (metric === 'peak_core_return') return src.peak_core_return
    if (metric === 'causal_boundary_echo_peak') return src.causal_boundary_echo_peak
    if (metric === 'time_avg_core_return') return src.time_avg_core_return
    throw new Error(`Unknown coupling_metric: ${metric}`)
  }

  const checkQecLabels = [
    'qec_flat_1d_reflective_D8',
    'qec_bulk3434_B2_uniform_plus1',
    'qec_bulk3434_B2_dispersed',
    'qec_bulk3434_B2_dispersed_causal_echo',
    'qec_bulk3434_B2_dispersed_time_avg',
    'qec_flat_d4_torus_L4',
    'qec_flat_d4_open_box_L4_uniform',
  ]
  for (const lbl of checkQecLabels) {
    const row = qecByLabel.get(lbl)
    assert(row !== undefined, `missing recycled_qec row '${lbl}'`)
    assert(row.eps_back !== null && row.final_fidelity !== null && row.final_margin_bits !== null, `null fields in '${lbl}'`)
    assert(row.final_b_int_bits !== null && row.final_e_ext_bits !== null && row.final_ancilla_hot_weight !== null, `null metrics in '${lbl}'`)
    const src = walkByLabel.get(row.walk_source)
    assert(src !== undefined, `missing walk source '${row.walk_source}'`)
    const expectedEps = metricValue(src, row.coupling_metric)
    assert(expectedEps !== null, `null metric ${row.coupling_metric} on '${row.walk_source}'`)
    assertClose(row.eps_back, expectedEps, 1e-13, `${lbl}.eps_back == walk.${row.coupling_metric}`)
    const tsRes = runRecycledQecTs(row.p_noise, row.eps_back, row.t_beats)
    assertClose(row.final_fidelity, tsRes.fidelity, 1e-11, `${lbl}.final_fidelity`)
    assertClose(row.final_b_int_bits, tsRes.bIntBits, 1e-10, `${lbl}.final_b_int_bits`)
    assertClose(row.final_e_ext_bits, tsRes.eExtBits, 1e-10, `${lbl}.final_e_ext_bits`)
    assertClose(row.final_margin_bits, tsRes.marginBits, 1e-10, `${lbl}.final_margin_bits`)
    assertClose(row.final_ancilla_hot_weight, tsRes.hotWeight, 1e-11, `${lbl}.final_ancilla_hot_weight`)
  }
  assert(qecByLabel.get('qec_bulk3434_B2_dispersed')!.survives_positive_margin === true, 'B_2 dispersed must survive')
  assert(qecByLabel.get('qec_bulk3434_B2_uniform_plus1')!.survives_positive_margin === false, 'B_2 uniform +1 must collapse')
  assert(qecByLabel.get('qec_flat_1d_reflective_D8')!.survives_positive_margin === false, '1D reflective must collapse')

  const qecB3U = qecByLabel.get('qec_bulk3434_B3_uniform_plus1')!
  const qecB3D = qecByLabel.get('qec_bulk3434_B3_dispersed')!
  const qecB3DCausal = qecByLabel.get('qec_bulk3434_B3_dispersed_causal_echo')!
  const qecB3DAvg = qecByLabel.get('qec_bulk3434_B3_dispersed_time_avg')!
  if (isSmoke) {
    for (const row of [qecB3U, qecB3D, qecB3DCausal, qecB3DAvg]) {
      assert(
        row.eps_back === null &&
          row.final_fidelity === null &&
          row.final_b_int_bits === null &&
          row.final_e_ext_bits === null &&
          row.final_margin_bits === null &&
          row.final_ancilla_hot_weight === null &&
          row.survives_positive_margin === null,
        `${row.label} must be strictly null in smoke mode`,
      )
    }
  } else {
    assert(qecB3U.survives_positive_margin === false && qecB3D.survives_positive_margin === true, 'B_3 dispersed must survive and B_3 uniform must collapse')
    assert(qecB3D.final_margin_bits !== null && qecB3D.final_margin_bits > 1.75, 'B_3 dispersed margin > +1.75 bits')
    assert(
      qecB3DCausal.final_margin_bits !== null &&
        qecB3DCausal.final_margin_bits > qecByLabel.get('qec_bulk3434_B2_dispersed_causal_echo')!.final_margin_bits!,
      'B_3 causal-echo QEC margin must strictly exceed B_2 causal-echo QEC margin',
    )
    assert(
      qecB3DAvg.final_margin_bits !== null &&
        qecB3DAvg.final_margin_bits > qecByLabel.get('qec_bulk3434_B2_dispersed_time_avg')!.final_margin_bits!,
      'B_3 time-avg QEC margin must strictly exceed B_2 time-avg QEC margin',
    )
    const tsB3C = runRecycledQecTs(qecB3DCausal.p_noise, qecB3DCausal.eps_back!, qecB3DCausal.t_beats)
    assertClose(qecB3DCausal.final_margin_bits, tsB3C.marginBits, 1e-10, 'qec_bulk3434_B3_dispersed_causal_echo.final_margin_bits')
  }

  recordGate(
    'BHT-G1',
    'Tier A/B',
    'Exact {3,4,3,4} Coxeter balls (B_1=25, B_2=481, B_3=8857), causal boundary echoes & recycled QEC',
    true,
    `TS O^+(4, 1, Z[sqrt(2)]) matched B_1=[1,24], B_2=[1,24,456] (96 C_4, 0 err), B_2_disp causal_echo(t>=5)=${b2D.causal_boundary_echo_peak!.toFixed(5)} vs B_3_disp(t>=7)=${b3D.causal_boundary_echo_peak === null ? 'null' : b3D.causal_boundary_echo_peak.toFixed(5)} vs interior C_4(t=4)=${b2D.peak_core_return!.toFixed(5)}, B_2_disp M=${qecByLabel.get('qec_bulk3434_B2_dispersed')!.final_margin_bits!.toFixed(3)} bits (mode=${art.mode})`,
    t0,
  )
}

// =================================================================================================
// GATE 2: EXACT QUBIT THERMAL BATH REGIME DIAGRAM & LANDAUER ENTROPY EXPORT
// =================================================================================================

function gate2QubitThermalBathAndLandauer(art: RustArtifact): void {
  const t0 = performance.now()
  const p2 = art.part2_thermal_bath_regime_and_landauer
  const p = p2.qubit_p_noise
  const qCrit = qubitCritQFormula(p)
  assertClose(p2.qubit_q_crit_exact, qCrit, 1e-13, 'qubit_q_crit_exact')
  assertClose(qubitThermalCodeErrFormula(p, qCrit), p, 1e-14, 'p_L(p, q_crit) == p')
  assert(p2.qubit_thermal_sweep.length === 9, `expected 9 qubit temperatures, got ${p2.qubit_thermal_sweep.length}`)

  const rhoPure = logicalPlusIRho8()
  const rhoNoisy = applyBitFlip3QubitsHerm(rhoPure, p)
  const sSys0 = vnEntropyNatsHerm(rhoNoisy)

  let coldCount = 0
  let hotCount = 0
  let surviveIterCount = 0
  let collapseIterCount = 0

  for (const row of p2.qubit_thermal_sweep) {
    const q = row.q_bath
    const fCode = qubitThermalCodeErrFormula(p, q)
    const fMaj = qubitThermalMajErrFormula(p, q)
    assertClose(row.p_l_code_formula, fCode, 1e-14, `qubit(q=${q}).p_l_code_formula`)
    assertClose(row.p_l_maj_formula, fMaj, 1e-14, `qubit(q=${q}).p_l_maj_formula`)
    assert(row.code_formula_err < 1e-13, `qubit(q=${q}) code_formula_err=${row.code_formula_err}`)
    assert(row.maj_formula_err < 1e-13, `qubit(q=${q}) maj_formula_err=${row.maj_formula_err}`)
    assert(row.global_10q_norm_err < 1e-13, `qubit(q=${q}) 10q norm err`)
    assertClose(row.global_10q_purity, 1.0, 1e-13, `qubit(q=${q}).global_10q_purity`)

    // Independent exact 32x32 thermal bath Stinespring evolution + Hermitian Jacobi entropy
    const rhoB0 = makeHermMat(4)
    rhoB0.re[0] = (1 - q) * (1 - q)
    rhoB0.re[5] = (1 - q) * q
    rhoB0.re[10] = q * (1 - q)
    rhoB0.re[15] = q * q
    const sBath0 = vnEntropyNatsHerm(rhoB0)
    const { rhoSOut, rhoBOut, rhoSBOut } = applyUAutoStepHerm(rhoNoisy, rhoB0)
    const sSys1 = vnEntropyNatsHerm(rhoSOut)
    const sBath1 = vnEntropyNatsHerm(rhoBOut)
    const sSB1 = vnEntropyNatsHerm(rhoSBOut)
    const fid1 = fidelityWithPlusI(rhoSOut)
    const pCodeExact = 1 - fid1
    const mi1 = sSys1 + sBath1 - sSB1
    const dSys = sSys1 - sSys0
    const dBath = sBath1 - sBath0
    const freeCap = 2 * LN2 - sBath0

    assertClose(row.p_l_code_10q_exact, pCodeExact, 1e-12, `qubit(q=${q}).p_l_code_10q_exact`)
    assertClose(row.s_sys_before_nats, sSys0, 1e-11, `qubit(q=${q}).s_sys_before`)
    assertClose(row.s_sys_after_nats, sSys1, 1e-11, `qubit(q=${q}).s_sys_after`)
    assertClose(row.s_bath_before_nats, sBath0, 1e-11, `qubit(q=${q}).s_bath_before`)
    assertClose(row.s_bath_after_nats, sBath1, 1e-11, `qubit(q=${q}).s_bath_after`)
    assertClose(row.s_sb_before_nats, sSys0 + sBath0, 1e-11, `qubit(q=${q}).s_sb_before`)
    assertClose(row.s_sb_after_nats, sSB1, 1e-11, `qubit(q=${q}).s_sb_after`)
    assertClose(sSB1, sSys0 + sBath0, 1e-11, `qubit(q=${q}) global unitary entropy conservation`)
    assertClose(row.mutual_info_after_nats, mi1, 1e-11, `qubit(q=${q}).mutual_info`)
    assert(mi1 >= -1e-12, `qubit(q=${q}) negative mutual info ${mi1}`)
    assert(Math.abs(dBath - (-dSys + mi1)) < 1e-11, `qubit(q=${q}) Landauer balance`)
    assert(dBath >= -dSys - 1e-11, `qubit(q=${q}) Landauer inequality`)
    assert(-dSys <= freeCap + 1e-11, `qubit(q=${q}) Landauer capacity bound`)
    assert(row.landauer_ineq_holds === true, `qubit(q=${q}).landauer_ineq_holds`)
    assertClose(row.bath_free_capacity_nats, freeCap, 1e-11, `qubit(q=${q}).bath_free_capacity`)

    if (q === 0) assert(row.beta_delta === null, 'beta_delta must be null at q = 0')
    else assert(row.beta_delta !== null && Number.isFinite(row.beta_delta), `beta_delta at q=${q}`)

    if (row.cools_below_bare_p) coldCount++
    else hotCount++
    if (row.iterated_survives_margin) surviveIterCount++
    else collapseIterCount++
  }

  assert(coldCount === 3 && hotCount === 6, `expected 3 cold / 6 hot qubit rows, got ${coldCount}/${hotCount}`)
  if (art.mode === 'smoke') {
    assert(
      surviveIterCount >= 3 && collapseIterCount >= 4,
      `expected smoke iterated cooling-vs-collapse split (T=${p2.qubit_t_iter}), got ${surviveIterCount}/${collapseIterCount}`,
    )
  } else {
    assert(
      surviveIterCount === 3 && collapseIterCount === 6,
      `expected exact 3/6 full iterated cooling-vs-collapse split (T=${p2.qubit_t_iter}), got ${surviveIterCount}/${collapseIterCount}`,
    )
  }

  recordGate(
    'BHT-G2',
    'Tier A/B',
    'Exact qubit finite-temperature bath regime diagram (9 temps) & Landauer capacity bound',
    true,
    `p=${p}, q_crit=${qCrit.toFixed(6)}, 9/9 exact 32x32 & 10q unitary checks (<1e-13 err), Landauer balance & capacity bound verified across [0, 0.50], iterated QEC split=${surviveIterCount} survive / ${collapseIterCount} collapse`,
    t0,
  )
}

// =================================================================================================
// GATE 3: EXACT GF(3) QUTRIT THERMAL BATH REGIME DIAGRAM & 729-DIM CLOSED-UNITARY CHECK
// =================================================================================================

function gate3QutritThermalBathAnd729Unitary(art: RustArtifact): void {
  const t0 = performance.now()
  const p2 = art.part2_thermal_bath_regime_and_landauer
  const p = p2.qutrit_p_noise
  const qcMaj = qutritCritQMajFormula(p)
  const qcCode = qutritCritQCodeFormula(p)
  assertClose(p2.qutrit_q_crit_maj_exact, qcMaj, 1e-13, 'qutrit_q_crit_maj_exact')
  assertClose(p2.qutrit_q_crit_code_exact, qcCode, 1e-13, 'qutrit_q_crit_code_exact')
  assertClose(qutritThermalMajFormula(p, qcMaj), p, 1e-14, 'p_L3_maj(p, q_crit_maj) == p')
  assertClose(qutritThermalCodeFormula(p, qcCode), p, 1e-14, 'p_L3_code(p, q_crit_code) == p')
  assert(p2.qutrit_thermal_sweep.length === 9, 'expected 9 qutrit thermal rows')

  const dataProb = (t: number): number => (t === 0 ? 1 - p : p / 2)
  const diagEntropy = (arr: Float64Array): number => {
    let s = 0
    for (let i = 0; i < arr.length; i++) {
      const v = arr[i]!
      if (v > 1e-15) s -= v * Math.log(v)
    }
    return Math.max(0, s)
  }

  const diagPurity = (arr: Float64Array): number => {
    let acc = 0
    for (let i = 0; i < arr.length; i++) acc += arr[i]! * arr[i]!
    return acc
  }

  let tsSysInPurity = 0
  let tsColdSysOutPurity = 0
  let tsColdBathOutPurity = 0
  let tsHotSysOutPurity = 0
  let tsHotBathOutPurity = 0

  for (const row of p2.qutrit_thermal_sweep) {
    const q = row.q_bath
    const bathProb = (s: number): number => (s === 0 ? 1 - 2 * q : q)
    const sysIn = new Float64Array(27)
    const sysOut = new Float64Array(27)
    const bathIn = new Float64Array(9)
    const bathOut = new Float64Array(9)
    const jointIn = new Float64Array(243)
    const jointOut = new Float64Array(243)
    let pMajExact = 0
    let pCodeExact = 0

    for (let t0i = 0; t0i < 3; t0i++) {
      for (let t1i = 0; t1i < 3; t1i++) {
        for (let t2i = 0; t2i < 3; t2i++) {
          const dIdx = t0i * 9 + t1i * 3 + t2i
          const pd = dataProb(t0i) * dataProb(t1i) * dataProb(t2i)
          sysIn[dIdx] = pd
          for (let s1 = 0; s1 < 3; s1++) {
            for (let s2 = 0; s2 < 3; s2++) {
              const bIdx = s1 * 3 + s2
              const pb = bathProb(s1) * bathProb(s2)
              if (t0i === 0 && t1i === 0 && t2i === 0) bathIn[bIdx] = pb
              const w = pd * pb
              const [o0, o1, o2, os1, os2] = qutritPerm5(t0i, t1i, t2i, s1, s2)
              const odIdx = o0 * 9 + o1 * 3 + o2
              const obIdx = os1 * 3 + os2
              jointIn[dIdx * 9 + bIdx] = w
              jointOut[odIdx * 9 + obIdx] = w
              sysOut[odIdx] = sysOut[odIdx]! + w
              bathOut[obIdx] = bathOut[obIdx]! + w
              const maj = o1 === o2 ? o1 : o0
              if (maj !== 0) pMajExact += w
              if (!(o0 === 0 && o1 === 0 && o2 === 0)) pCodeExact += w
            }
          }
        }
      }
    }

    if (q === 0) {
      tsSysInPurity = diagPurity(sysIn)
      tsColdSysOutPurity = diagPurity(sysOut)
      tsColdBathOutPurity = diagPurity(bathOut)
    } else if (Math.abs(q - 1 / 3) < 1e-12) {
      tsHotSysOutPurity = diagPurity(sysOut)
      tsHotBathOutPurity = diagPurity(bathOut)
    }

    const sSys0 = diagEntropy(sysIn)
    const sSys1 = diagEntropy(sysOut)
    const sBath0 = diagEntropy(bathIn)
    const sBath1 = diagEntropy(bathOut)
    const sSB0 = diagEntropy(jointIn)
    const sSB1 = diagEntropy(jointOut)
    const mi1 = Math.max(0, sSys1 + sBath1 - sSB1)
    const dSys = sSys1 - sSys0
    const dBath = sBath1 - sBath0
    const freeCap = 2 * Math.log(3) - sBath0

    assertClose(pMajExact, qutritThermalMajFormula(p, q), 1e-14, `qutrit(q=${q}) TS 243 vs maj formula`)
    assertClose(pCodeExact, qutritThermalCodeFormula(p, q), 1e-14, `qutrit(q=${q}) TS 243 vs code formula`)
    assertClose(row.p_l3_maj_exact_243, pMajExact, 1e-12, `qutrit(q=${q}).p_l3_maj_exact_243`)
    assertClose(row.p_l3_code_exact_243, pCodeExact, 1e-12, `qutrit(q=${q}).p_l3_code_exact_243`)
    assert(row.maj_formula_err < 1e-13 && row.code_formula_err < 1e-13, `qutrit(q=${q}) formula err`)
    assertClose(row.s_sys_before_nats, sSys0, 1e-11, `qutrit(q=${q}).s_sys_before`)
    assertClose(row.s_sys_after_nats, sSys1, 1e-11, `qutrit(q=${q}).s_sys_after`)
    assertClose(row.s_bath_before_nats, sBath0, 1e-11, `qutrit(q=${q}).s_bath_before`)
    assertClose(row.s_bath_after_nats, sBath1, 1e-11, `qutrit(q=${q}).s_bath_after`)
    assertClose(row.s_sb_before_nats, sSB0, 1e-11, `qutrit(q=${q}).s_sb_before`)
    assertClose(row.s_sb_after_nats, sSB1, 1e-11, `qutrit(q=${q}).s_sb_after`)
    assertClose(sSB1, sSB0, 1e-12, `qutrit(q=${q}) 243-state unitary entropy conservation`)
    assert(row.s_sb_unitary_drift < 1e-12, `qutrit(q=${q}).s_sb_unitary_drift=${row.s_sb_unitary_drift}`)
    assertClose(row.mutual_info_after_nats, mi1, 1e-11, `qutrit(q=${q}).mutual_info_after`)
    assert(Math.abs(dBath - (-dSys + mi1)) < 1e-12, `qutrit(q=${q}) exact Landauer balance`)
    assert(row.landauer_balance_err < 1e-12, `qutrit(q=${q}).landauer_balance_err=${row.landauer_balance_err}`)
    assertClose(row.bath_free_capacity_nats, freeCap, 1e-11, `qutrit(q=${q}).bath_free_capacity`)
    assert(dBath >= -dSys - 1e-11, `qutrit(q=${q}) Landauer inequality`)
    assert(row.landauer_ineq_holds === true, `qutrit(q=${q}).landauer_ineq_holds`)
  }

  const q7 = p2.qutrit_729_closed_unitary
  assert(q7.hilbert_dim === 729, '729-dim Hilbert space')
  assertClose(q7.cold_p_noise, p, 1e-13, '729-dim cold_p_noise')
  assertClose(q7.hot_p_noise, 0.0, 1e-15, '729-dim hot_p_noise == 0')
  assert(q7.hot_bath_modes_mixed === 1, '729-dim hot_bath_modes_mixed == 1')
  assert(q7.cold_global_norm_err < 1e-13 && q7.hot_global_norm_err < 1e-13, '729-dim norm err')
  assertClose(q7.cold_global_purity, 1.0, 1e-13, '729-dim cold global purity')
  assertClose(q7.hot_global_purity, 1.0, 1e-13, '729-dim hot global purity')
  assertClose(q7.cold_sys_purity_before, 0.815, 1e-12, '729-dim cold sys purity before')
  assertClose(q7.cold_sys_purity_after, 1.0, 1e-12, '729-dim cold sys purity after')
  assertClose(q7.hot_sys_purity_before, 1.0, 1e-12, '729-dim hot sys purity before')
  assertClose(q7.hot_sys_purity_after, 1 / 3, 1e-12, '729-dim hot sys purity after')
  assert(q7.cold_purifies_hot_degrades === true, '729-dim cold purifies & hot degrades')

  const qm = p2.qutrit_243_matched_thermal_purity
  assert(qm.hilbert_dim === 243 && qm.bath_modes_mixed === 2, '243 matched purity dim/modes')
  assertClose(qm.p_noise, p, 1e-13, '243 matched purity p_noise')
  assertClose(qm.sys_purity_before, tsSysInPurity, 1e-12, '243 matched sys_purity_before')
  assertClose(qm.cold_sys_purity_after, tsColdSysOutPurity, 1e-12, '243 matched cold_sys_purity_after')
  assertClose(qm.hot_sys_purity_after, tsHotSysOutPurity, 1e-12, '243 matched hot_sys_purity_after')
  assertClose(qm.cold_bath_purity_before, 1.0, 1e-13, '243 matched cold_bath_purity_before')
  assertClose(qm.cold_bath_purity_after, tsColdBathOutPurity, 1e-12, '243 matched cold_bath_purity_after')
  assertClose(qm.hot_bath_purity_before, 1 / 9, 1e-12, '243 matched hot_bath_purity_before')
  assertClose(qm.hot_bath_purity_after, tsHotBathOutPurity, 1e-12, '243 matched hot_bath_purity_after')
  assert(qm.cold_sys_purity_after > qm.sys_purity_before + 0.3, '243 matched cold purifies strongly')
  assert(qm.hot_sys_purity_after < qm.sys_purity_before - 0.3, '243 matched hot degrades strongly')
  assert(qm.cold_purifies_hot_degrades_at_matched_p === true, '243 matched cold purifies & hot degrades')

  recordGate(
    'BHT-G3',
    'Tier A/B',
    'Exact GF(3) qutrit thermal bath regime, Landauer balance, 729-dim & matched 243-dim purity',
    true,
    `p=${p}, q_crit_maj=${qcMaj.toFixed(6)}, q_crit_code=${qcCode.toFixed(6)}, 9/9 exact 243-state & Landauer balance (<1e-12), matched 243-dim purity at p=0.10: cold ${qm.sys_purity_before.toFixed(4)} -> ${qm.cold_sys_purity_after.toFixed(4)} vs hot -> ${qm.hot_sys_purity_after.toFixed(4)}`,
    t0,
  )
}

// =================================================================================================
// GATE 4: REAL [[24, 1, 8]]_3 SINGLE-DOCK TERNARY HAPPY CODE & HORIZON COUPLING
// =================================================================================================

function runDockHorizonTs(pPhys: number, epsBack: number, tBeats: number): {
  readonly pCold: number
  readonly beat2Eff: number
  readonly beat100Eff: number
  readonly finalFid: number
  readonly finalQ: number
} {
  const pCold = dock24BinomialTail(pPhys)
  const qGen = 1 - (1 - pPhys) ** 24
  let fCur = 1.0
  let qPrev = 0.0
  let beat2Eff = 0.0
  let beat100Eff = 0.0
  for (let beat = 1; beat <= tBeats; beat++) {
    const qRet = epsBack * qPrev
    const pErrBeat = pCold + (1 - pCold) * qRet
    if (beat === 2) beat2Eff = pErrBeat
    if (beat === 100) beat100Eff = pErrBeat
    fCur = fCur * (1 - pErrBeat) + (1 - fCur) * (pErrBeat / 2)
    qPrev = 1 - (1 - qGen) * (1 - qRet)
  }
  return { pCold, beat2Eff, beat100Eff, finalFid: fCur, finalQ: qPrev }
}

function gate4Happy2418DockAndHorizonCoupling(art: RustArtifact): void {
  const t0 = performance.now()
  const p3 = art.part3_happy_24_1_8_dock_horizon_coupling
  const isSmoke = art.mode === 'smoke'

  assert(
    p3.code_n === 24 && p3.code_k === 1 && p3.code_d === 8 && p3.correctable_radius_t === 3 && p3.stabilizer_count === 23,
    '[[24, 1, 8]]_3 code parameter mismatch',
  )

  const rows = buildHcBulk23()
  let isoViol = 0
  for (let i = 0; i < 23; i++) {
    for (let j = 0; j < 23; j++) {
      if (symp48Gf3(rows[i]!, rows[j]!) !== 0) isoViol++
    }
  }
  assert(isoViol === 0 && p3.isotropy_violations === 0, `hcBulk23 isotropy violations: ${isoViol}`)
  const rank = gf3Rank(rows)
  assert(rank === 23 && p3.gf3_rank === 23, `hcBulk23 rank=${rank}`)

  const xl: Pauli24 = { x: new Uint8Array(24), z: new Uint8Array(24) }
  for (const r of [0, 1, 21, 23]) xl.x[r] = 2
  for (const r of [4, 5, 17, 19]) xl.x[r] = 1
  const zl: Pauli24 = { x: new Uint8Array(24), z: new Uint8Array(24) }
  for (const r of [0, 1, 2, 3]) zl.z[r] = 2
  for (const r of [4, 5, 6, 7]) zl.z[r] = 1
  for (let i = 0; i < 23; i++) {
    assert(symp48Gf3(rows[i]!, xl) === 0, `hcXLWt8 failed to commute with stabilizer ${i}`)
    assert(symp48Gf3(rows[i]!, zl) === 0, `hcZLWt8 failed to commute with stabilizer ${i}`)
  }
  const pairXZ = symp48Gf3(xl, zl)
  assert(pairXZ === 1 && p3.logical_wt8_symp_pairing === 1, `logical pairing ${pairXZ} != 1`)

  // Independent bare-U M_pair stabilizer commutant audit: exact 5/23 commuting vs 18/23 broken
  let bareComm = 0
  for (let i = 0; i < 23; i++) {
    const row = rows[i]!
    let pureZ = true
    for (let r = 0; r < 24; r++) if (row.x[r]! !== 0) pureZ = false
    if (!pureZ) continue
    const lineSums = new Uint8Array(12)
    for (let r = 0; r < 24; r++) {
      const l = hcLineOf(r)
      lineSums[l] = (lineSums[l]! + row.z[r]!) % 3
    }
    let constant = true
    for (let l = 1; l < 12; l++) if (lineSums[l]! !== lineSums[0]!) constant = false
    if (constant) bareComm++
  }
  assert(bareComm === 5 && p3.bare_u_commuting_stabilizers === 5, `bare_u_commuting=${bareComm}`)
  assert(23 - bareComm === 18 && p3.bare_u_broken_stabilizers === 18, 'bare_u_broken != 18')

  // Independent exhaustive weight <= 2 syndrome census (1 + 192 + 17,664 = 17,857)
  const paulis: readonly (readonly [number, number])[] = [
    [1, 0], [2, 0], [0, 1], [0, 2], [1, 1], [1, 2], [2, 1], [2, 2],
  ]
  const tbl: Uint8Array[][] = []
  for (let r = 0; r < 24; r++) {
    const site: Uint8Array[] = []
    for (const [ex, ez] of paulis) {
      const v = new Uint8Array(25)
      for (let i = 0; i < 23; i++) {
        v[i] = (rows[i]!.x[r]! * ez + 2 * rows[i]!.z[r]! * ex) % 3
      }
      v[23] = (xl.x[r]! * ez + 2 * xl.z[r]! * ex) % 3
      v[24] = (zl.x[r]! * ez + 2 * zl.z[r]! * ex) % 3
      site.push(v)
    }
    tbl.push(site)
  }
  const packBig = (v: Uint8Array): bigint => {
    let acc = 0n
    for (let k = 0; k < 23; k++) acc = acc * 3n + BigInt(v[k]!)
    const lp = BigInt(v[23]! * 3 + v[24]!)
    return (acc << 4n) | lp
  }
  const syndMap = new Map<bigint, bigint>()
  let w2Total = 0
  let w2LogicalCollisions = 0
  const insertSynd = (packed: bigint): void => {
    w2Total++
    const synd = packed >> 4n
    const prev = syndMap.get(synd)
    if (prev !== undefined && prev !== packed) w2LogicalCollisions++
    else syndMap.set(synd, packed)
  }
  insertSynd(0n)
  for (let r0 = 0; r0 < 24; r0++) {
    for (let p0 = 0; p0 < 8; p0++) insertSynd(packBig(tbl[r0]![p0]!))
  }
  const tmp25 = new Uint8Array(25)
  for (let r0 = 0; r0 < 24; r0++) {
    for (let r1 = r0 + 1; r1 < 24; r1++) {
      for (let p0 = 0; p0 < 8; p0++) {
        const a0 = tbl[r0]![p0]!
        for (let p1 = 0; p1 < 8; p1++) {
          const a1 = tbl[r1]![p1]!
          for (let k = 0; k < 25; k++) {
            const d = a0[k]! + a1[k]!
            tmp25[k] = d >= 3 ? d - 3 : d
          }
          insertSynd(packBig(tmp25))
        }
      }
    }
  }
  assert(w2Total === 17_857 && p3.unique_syndromes_w_le_2_total === 17_857, `w<=2 count=${w2Total}`)
  assert(w2LogicalCollisions === 0 && p3.unique_syndromes_w_le_2_logical_collisions === 0, 'w<=2 logical collisions')

  if (isSmoke) {
    assert(
      p3.unique_syndromes_w_le_3_total === null &&
        p3.unique_syndromes_w_le_3_degenerate_stabilizer_collisions === null &&
        p3.unique_syndromes_w_le_3_logical_collisions === null,
      'smoke mode must encode skipped w<=3 syndrome census as null',
    )
  } else {
    assert(p3.unique_syndromes_w_le_3_total === 1_054_145, 'w<=3 total count mismatch')
    assert(
      p3.unique_syndromes_w_le_3_degenerate_stabilizer_collisions === 1_040,
      'w<=3 degenerate d_pure=6 count mismatch',
    )
    assert(p3.unique_syndromes_w_le_3_logical_collisions === 0, 'w<=3 logical collisions must be 0')
  }

  // Exact cold binomial tail sweep
  assert(p3.cold_binomial_sweep.length === 5, 'expected 5 cold binomial sweep points')
  for (const row of p3.cold_binomial_sweep) {
    const exactTail = dock24BinomialTail(row.p_phys)
    const ub = 10626 * row.p_phys ** 4
    assertClose(row.p_l24_exact, exactTail, 1e-13, `dock24_cold(p=${row.p_phys}).p_l24_exact`)
    assertClose(row.quartic_upper_10626_p4, ub, 1e-13, `dock24_cold(p=${row.p_phys}).quartic_upper`)
    assert(exactTail <= ub + 1e-16, `binomial tail exceeded 10626 p^4 at p=${row.p_phys}`)
    assertClose(row.suppression_factor_over_p, row.p_phys / exactTail, 1e-8, `dock24_cold(p=${row.p_phys}).supp`)
    assert(row.strictly_beats_bare_p === true, `dock24_cold must beat bare p at p=${row.p_phys}`)
  }

  // Horizon-coupled 23-syndrome-block sweep (both beat-2 and steady-state beat-100 effective errors)
  const walkByLabel = new Map<string, BulkWalkRow>()
  for (const w of art.part1_bulk3434_unitary_walks.walks) walkByLabel.set(w.label, w)
  const dockByLabel = new Map<string, DockHorizonRow>()
  for (const r of p3.horizon_coupled_sweep) dockByLabel.set(r.label, r)

  const dockWalkMetric = (src: BulkWalkRow, metric: string): number | null => {
    if (metric === 'peak_core_return') return src.peak_core_return
    if (metric === 'causal_boundary_echo_peak') return src.causal_boundary_echo_peak
    if (metric === 'time_avg_core_return') return src.time_avg_core_return
    throw new Error(`Unknown dock coupling_metric: ${metric}`)
  }

  for (const r of p3.horizon_coupled_sweep) {
    const isB3 = r.walk_source.includes('_B3_')
    if (isSmoke && isB3) {
      assert(
        r.eps_back === null &&
          r.beat_2_eff_err === null &&
          r.steady_state_beat_100_eff_err === null &&
          r.final_dock_fidelity === null &&
          r.final_syndrome_activity === null &&
          r.suppression_vs_bare_beat_2 === null &&
          r.suppression_vs_bare_beat_100 === null &&
          r.beats_bare_p_beat_2 === null &&
          r.beats_bare_p_beat_100 === null,
        `smoke mode ${r.label} must have all dynamical fields strictly null`,
      )
      continue
    }
    assert(
      r.eps_back !== null &&
        r.beat_2_eff_err !== null &&
        r.steady_state_beat_100_eff_err !== null &&
        r.final_dock_fidelity !== null &&
        r.final_syndrome_activity !== null &&
        r.suppression_vs_bare_beat_2 !== null &&
        r.suppression_vs_bare_beat_100 !== null,
      `${r.label} unexpected null`,
    )
    if (r.walk_source !== 'ideal_cold_sink_eps0') {
      const src = walkByLabel.get(r.walk_source)
      assert(src !== undefined, `missing walk source ${r.walk_source}`)
      const expectedEps = dockWalkMetric(src, r.coupling_metric)
      assert(expectedEps !== null, `null metric ${r.coupling_metric} on ${r.walk_source}`)
      assertClose(r.eps_back, expectedEps, 1e-13, `${r.label}.eps_back`)
    }
    const tsDock = runDockHorizonTs(r.p_phys, r.eps_back, r.t_beats)
    assertClose(r.p_l24_cold, tsDock.pCold, 1e-13, `${r.label}.p_l24_cold`)
    assertClose(r.beat_2_eff_err, tsDock.beat2Eff, 1e-13, `${r.label}.beat_2_eff_err`)
    assertClose(r.steady_state_beat_100_eff_err, tsDock.beat100Eff, 1e-13, `${r.label}.steady_state_beat_100_eff_err`)
    assertClose(r.suppression_vs_bare_beat_2, r.p_phys / tsDock.beat2Eff, 1e-8, `${r.label}.suppression_vs_bare_beat_2`)
    assertClose(r.suppression_vs_bare_beat_100, r.p_phys / tsDock.beat100Eff, 1e-8, `${r.label}.suppression_vs_bare_beat_100`)
    assertClose(r.final_dock_fidelity, tsDock.finalFid, 1e-11, `${r.label}.final_dock_fidelity`)
    assertClose(r.final_syndrome_activity, tsDock.finalQ, 1e-11, `${r.label}.final_syndrome_activity`)
  }
  assert(dockByLabel.get('dock24_bulk3434_B2_dispersed')!.beats_bare_p_beat_2 === true, 'dock24 B_2 dispersed must beat bare p at beat 2')
  assert(dockByLabel.get('dock24_bulk3434_B2_dispersed')!.beats_bare_p_beat_100 === true, 'dock24 B_2 dispersed must beat bare p at beat 100')
  assert(dockByLabel.get('dock24_bulk3434_B2_uniform_plus1')!.beats_bare_p_beat_2 === false, 'dock24 B_2 uniform +1 must fail')
  assert(dockByLabel.get('dock24_flat_d4_torus_L4')!.beats_bare_p_beat_2 === false, 'dock24 flat D_4 torus L=4 must fail')
  assert(dockByLabel.get('dock24_flat_d4_open_box_L4_uniform')!.beats_bare_p_beat_2 === false, 'dock24 flat D_4 box L=4 must fail')
  assert(dockByLabel.get('dock24_flat_1d_reflective_D8')!.beats_bare_p_beat_2 === false, 'dock24 1D reflective must fail')

  if (!isSmoke) {
    const b2C = dockByLabel.get('dock24_bulk3434_B2_dispersed_causal_echo')!
    const b3C = dockByLabel.get('dock24_bulk3434_B3_dispersed_causal_echo')!
    const b2A = dockByLabel.get('dock24_bulk3434_B2_dispersed_time_avg')!
    const b3A = dockByLabel.get('dock24_bulk3434_B3_dispersed_time_avg')!
    assert(
      b3C.steady_state_beat_100_eff_err! < b2C.steady_state_beat_100_eff_err! &&
        b3C.final_dock_fidelity! > b2C.final_dock_fidelity!,
      'dock24 B_3 causal-echo must strictly outperform B_2 causal-echo at beat 100',
    )
    assert(
      b3A.steady_state_beat_100_eff_err! < b2A.steady_state_beat_100_eff_err! &&
        b3A.final_dock_fidelity! > b2A.final_dock_fidelity!,
      'dock24 B_3 time-avg must strictly outperform B_2 time-avg at beat 100',
    )
  }

  // Conservative independent per-qutrit thermal 23-ancilla sweep (matches Lean bhtDockThermalErr)
  const pCold001 = dock24BinomialTail(0.01)
  const qCritDock = 0.5 * (1 - Math.pow((1 - 0.01) / (1 - pCold001), 1 / 23))
  assertClose(p3.thermal_q_crit_dock_p001, qCritDock, 1e-12, 'thermal_q_crit_dock_p001')
  assert(p3.thermal_23ancilla_sweep.length === 9, 'expected 9 thermal 23-ancilla rows')
  for (const row of p3.thermal_23ancilla_sweep) {
    const pEff = 1 - (1 - pCold001) * (1 - 2 * row.q_anc_qutrit) ** 23
    assertClose(row.p_dock_thermal_1beat, pEff, 1e-12, `dock_thermal(q=${row.q_anc_qutrit})`)
  }

  recordGate(
    'BHT-G4',
    'Tier A/B',
    'Real [[24, 1, 8]]_3 dock hcBulk23 audit, quartic O(p^4) suppression & {3,4,3,4} horizon coupling',
    true,
    `hcBulk23 rank=23, 0 isotropy viol, bare-U=5/23 vs 18/23, p=0.01 cold=110.45x (p=0.001: 95627x), B_2_disp beat-100=3.51x (F=${dockByLabel.get('dock24_bulk3434_B2_dispersed')!.final_dock_fidelity!.toFixed(4)}), B_2/B_3 causal-echo F=${dockByLabel.get('dock24_bulk3434_B2_dispersed_causal_echo')!.final_dock_fidelity!.toFixed(4)} -> ${dockByLabel.get('dock24_bulk3434_B3_dispersed_causal_echo')!.final_dock_fidelity === null ? 'null' : dockByLabel.get('dock24_bulk3434_B3_dispersed_causal_echo')!.final_dock_fidelity!.toFixed(4)}`,
    t0,
  )
}

// =================================================================================================
// GATE 5: EPISTEMIC SCOPE LEDGER, TIER-C HONESTY & NUMERIC / NULL INTEGRITY
// =================================================================================================

function collectNullPaths(val: unknown, prefix: string, out: string[]): void {
  if (val === null) {
    out.push(prefix)
    return
  }
  if (typeof val === 'number') {
    assert(Number.isFinite(val), `Non-finite numeric value at ${prefix}: ${val}`)
    return
  }
  if (Array.isArray(val)) {
    for (let i = 0; i < val.length; i++) collectNullPaths(val[i], `${prefix}[${i}]`, out)
    return
  }
  if (typeof val === 'object') {
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      collectNullPaths(v, prefix.length > 0 ? `${prefix}.${k}` : k, out)
    }
  }
}

function gate5EpistemicScopeAndNumericIntegrity(art: RustArtifact, rawJson: string): void {
  const t0 = performance.now()
  assert(art.zero_prng === true, 'zero_prng must be true')
  assert(art.elapsed_ms > 0 && art.elapsed_ms < 10_000, `unexpected Rust elapsed_ms=${art.elapsed_ms}`)
  assert(
    art.epistemic_scope.tier_a_lean_module === 'code/proof/Vibe/Bulk3434AutonomousQECAndThermalHorizon.lean',
    'tier_a_lean_module path mismatch',
  )
  assert(
    art.epistemic_scope.tier_b_rust_engine === 'code/compute/physics/bulk3434-qec-thermal-horizon-rust/src/main.rs',
    'tier_b_rust_engine path mismatch',
  )
  assert(
    art.epistemic_scope.tier_c_open_boundary.includes('18/23') &&
      art.epistemic_scope.tier_c_open_boundary.includes('Past Hypothesis'),
    'tier_c_open_boundary must state both bare-U 18/23 and Past Hypothesis boundaries',
  )
  assert(
    art.tier_c_diagnostics.bare_u_breaks_18_of_23_stabilizers === true &&
      art.tier_c_diagnostics.past_hypothesis_sub_critical_bath_required === true &&
      art.tier_c_diagnostics.finite_dim_poincare_recurrence_applies === true,
    'tier_c_diagnostics flags must all be true',
  )
  assert(!/\bNaN\b|\bInfinity\b|-0\.0\b/.test(rawJson), 'raw JSON contains NaN / Infinity / -0.0')
  assert(!rawJson.includes('0.000000000000000'), 'raw JSON contains unsnapped 0.000000000000000 residual')

  const nullPaths: string[] = []
  collectNullPaths(art, '', nullPaths)
  if (art.mode === 'full') {
    // Only beta_delta at q = 0 (T = 0 -> beta = +infinity) is legitimately null in full mode (2 rows)
    assert(
      nullPaths.length === 2 &&
        nullPaths.every((p) => p.endsWith('[0].beta_delta')),
      `unexpected null paths in full mode: ${nullPaths.join(', ')}`,
    )
  } else {
    // Smoke mode must contain explicit nulls for B_3 metadata/walks/recycled_qec/dock + w<=3 + q=0 beta_delta
    assert(nullPaths.length > 40, `smoke mode should encode all skipped B_3 & w<=3 fields as null, found ${nullPaths.length}`)
    assert(
      nullPaths.some((p) => p.includes('b3_shell3_back_deg_hist')) &&
        nullPaths.some((p) => p.includes('unique_syndromes_w_le_3_total')),
      'smoke mode missing expected B_3 or w<=3 null markers',
    )
  }

  recordGate(
    'BHT-G5',
    'Tier A/C',
    'Epistemic scope ledger, Tier-C honesty & strict numeric/null integrity',
    true,
    `mode=${art.mode}, zero_prng=true, Rust elapsed=${art.elapsed_ms.toFixed(1)} ms, 0 NaN/Infinity/-0.0, exact null paths=${nullPaths.length}`,
    t0,
  )
}

// =================================================================================================
// GATE 6: STATIC LEAN 4.35.0 AUDIT, ZERO-DEP CARGO, ZERO-PRNG RUST, HYGIENE & BUDGETS
// =================================================================================================

function assertCargoZeroExternalDeps(cargoRaw: string): void {
  const lines = cargoRaw.split('\n')
  let inDeps = false
  for (const rawLine of lines) {
    const line = rawLine.replace(/#.*$/, '').trim()
    if (line.length === 0) continue
    if (line.startsWith('[')) {
      inDeps = /^\[(?:dev-|build-)?dependencies(?:\.[^\]]+)?\]$/i.test(line)
      continue
    }
    if (inDeps) {
      throw new Error(`FAIL-CLOSED ASSERTION FAILED: External Cargo dependency forbidden: ${line}`)
    }
  }
}

function stripLeanComments(src: string): string {
  let out = ''
  let i = 0
  let depth = 0
  while (i < src.length) {
    const ch = src[i]!
    const nxt = src[i + 1] ?? ''
    if (depth === 0 && ch === '-' && nxt === '-') {
      while (i < src.length && src[i] !== '\n') i++
      continue
    }
    if (ch === '/' && nxt === '-') {
      depth++
      i += 2
      continue
    }
    if (depth > 0 && ch === '-' && nxt === '/') {
      depth--
      i += 2
      continue
    }
    if (depth === 0) out += ch
    else if (ch === '\n') out += '\n'
    i++
  }
  return out
}

function gate6LeanRustHygieneAndBudgets(rawArtifact: string, artifactPath: string): void {
  const t0 = performance.now()

  // 1. Static Lean 4.35.0 audit
  assert(existsSync(LEAN_MODULE_PATH) && statSync(LEAN_MODULE_PATH).isFile(), `Missing ${LEAN_MODULE_PATH}`)
  const leanRaw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const leanCode = stripLeanComments(leanRaw)

  assert(/^module\s*\r?\n/.test(leanRaw), 'Bulk3434AutonomousQECAndThermalHorizon.lean must begin with `module`')
  assert(/set_option\s+autoImplicit\s+false/.test(leanCode), 'Missing `set_option autoImplicit false`')
  assert(/@\[expose\]\s+public\s+section/.test(leanCode), 'Missing `@[expose] public section`')

  const requiredBaseImports: readonly (readonly [string, RegExp])[] = [
    ['Vibe.Base.LinearAlgebra', /\bVibe\.Base\.LA\./],
    ['Vibe.Base.MathlibBridges', /\bVibe\.Base\.MathlibBridges\./],
    ['Vibe.Base.RealAnalysis', /\bVibe\.Base\.RealAnalysis\./],
    ['Vibe.Base.Spectral', /\bVibe\.Base\.Spectral\./],
  ]
  for (const [modName, usageRe] of requiredBaseImports) {
    assert(
      new RegExp(`public\\s+import\\s+${modName.replace(/\./g, '\\.')}`).test(leanCode),
      `Missing active public import ${modName}`,
    )
    assert(usageRe.test(leanCode), `Imported ${modName} must be actively referenced in proofs`)
  }
  for (const dom of ['Vibe.CuspGrowth', 'Vibe.DynamicalHorizonEntropySink', 'Vibe.HolographicCodeExt', 'Vibe.DynamicalHolography']) {
    assert(
      new RegExp(`public\\s+import\\s+${dom.replace(/\./g, '\\.')}`).test(leanCode),
      `Missing domain public import ${dom}`,
    )
  }

  const forbiddenLean: readonly (readonly [string, RegExp])[] = [
    ['sor' + 'ry', new RegExp('\\b' + 'sor' + 'ry\\b')],
    ['ad' + 'mit', new RegExp('\\b' + 'ad' + 'mit\\b')],
    ['ax' + 'iom', new RegExp('\\b' + 'ax' + 'iom\\b')],
    ['native_' + 'decide', new RegExp('\\b' + 'native_' + 'decide\\b')],
    ['un' + 'safe', new RegExp('\\b' + 'un' + 'safe\\b')],
    ['implemented_' + 'by', new RegExp('\\b' + 'implemented_' + 'by\\b')],
    ['open ' + 'Classical', new RegExp('\\bopen\\s+' + 'Classical\\b')],
    ['if_' + 'pos', new RegExp('\\b' + 'if_' + 'pos\\b')],
    ['if_' + 'neg', new RegExp('\\b' + 'if_' + 'neg\\b')],
    ['bare import Mathlib', /(?:^|\n)[ \t]*(?:public[ \t]+)?import[ \t]+Mathlib[ \t]*(?=\n|$)/],
  ]
  for (const [label, re] of forbiddenLean) {
    assert(!re.test(leanCode), `Forbidden Lean construct '${label}' found`)
  }

  const expectedHeadlines = [
    'thm_bht_3434_coxeter_shell_growth_and_boundary_skin_dominance',
    'thm_bht_qubit_thermal_bath_critical_temperature_threshold',
    'thm_bht_qutrit_gf3_thermal_bath_critical_threshold',
    'thm_bht_landauer_unitary_entropy_export_capacity_bound',
    'thm_bht_happy_24_1_8_dock_quartic_error_suppression',
    'thm_bht_tier_c_bare_u_stabilizer_and_past_hypothesis_boundary',
  ] as const

  const nsStack: string[] = []
  let hasRootVibe = false
  const foundHeadlines: string[] = []
  for (const rawLine of leanCode.split('\n')) {
    const line = rawLine.trim()
    if (line.length === 0) continue
    const nsM = /^namespace\s+([A-Za-z0-9_.']+)/.exec(line)
    if (nsM) {
      if (nsM[1] === 'Vibe' && nsStack.length === 0) hasRootVibe = true
      nsStack.push(nsM[1]!)
      continue
    }
    const endM = /^end\s+([A-Za-z0-9_.']+)/.exec(line)
    if (endM) {
      const top = nsStack.pop()
      assert(top === endM[1], `Mismatched Lean end ${endM[1]} (expected ${top ?? 'none'})`)
      continue
    }
    const defM = /^(?:(?:private|public|protected|noncomputable)\s+)*def\s+([^\s(:{]+)/.exec(line)
    if (defM) {
      assert(/^[A-Za-z0-9_']+$/.test(defM[1]!), `Lean def name must be pure ASCII: ${defM[1]}`)
    }
    const thmM = /^(?:(private|public|protected)\s+)?theorem\s+([^\s(:{]+)/.exec(line)
    if (thmM) {
      const vis = thmM[1]
      const name = thmM[2]!
      assert(/^[A-Za-z0-9_']+$/.test(name), `Lean theorem name must be pure ASCII: ${name}`)
      if (vis !== 'private') foundHeadlines.push(name)
    }
  }
  assert(hasRootVibe, 'Missing root `namespace Vibe` block')
  assert(nsStack.length === 0, `Unclosed Lean namespaces: ${nsStack.join(', ')}`)
  assert(
    foundHeadlines.length === expectedHeadlines.length,
    `Expected ${expectedHeadlines.length} public headline theorems, found ${foundHeadlines.length}: ${foundHeadlines.join(', ')}`,
  )
  for (const name of expectedHeadlines) {
    assert(foundHeadlines.includes(name), `Missing expected headline theorem: ${name}`)
  }

  // 2. Zero-dep Cargo.toml & zero-PRNG Rust audit
  assert(existsSync(CARGO_TOML_PATH) && statSync(CARGO_TOML_PATH).isFile(), `Missing ${CARGO_TOML_PATH}`)
  assert(existsSync(RUST_SOURCE_PATH) && statSync(RUST_SOURCE_PATH).isFile(), `Missing ${RUST_SOURCE_PATH}`)
  const cargoRaw = readFileSync(CARGO_TOML_PATH, 'utf8')
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')

  assertCargoZeroExternalDeps(cargoRaw)
  const forbiddenPrng: readonly (readonly [string, RegExp])[] = [
    ['splitmix', new RegExp('Split' + 'Mix', 'i')],
    ['xorshift', new RegExp('Xor' + 'Shift', 'i')],
    ['rand-crate', new RegExp('\\b' + 'ra' + 'nd::')],
    ['thread-rng', new RegExp('thread_' + 'rng')],
    ['next-u64', new RegExp('next_' + 'u64')],
    ['std-rng', new RegExp('\\bStd' + 'Rng\\b')],
    ['small-rng', new RegExp('\\bSmall' + 'Rng\\b')],
  ]
  for (const [label, re] of forbiddenPrng) {
    assert(!re.test(rustRaw), `Forbidden PRNG token (${label}) found in Rust source`)
  }

  // 3. Full open-source, timeless-naming, zero-em-dash & brand-case hygiene scan
  const hygienePatterns: readonly (readonly [string, RegExp])[] = [
    ['private-vr-tag', new RegExp('\\bV' + 'R-\\d+\\b', 'i')],
    ['private-host-tag', new RegExp('\\b' + 'M' + '3' + '\\b')],
    ['private-host-mb', new RegExp('Mac' + 'Book', 'i')],
    ['private-host-mini', new RegExp('mac-' + 'mini', 'i')],
    ['private-mdns', new RegExp('[A-Za-z0-9-]\\.' + 'local\\b')],
    ['private-abs-home', new RegExp('/' + 'Users' + '/')],
    ['private-monorepo-note', new RegExp('note/' + 'project')],
    ['private-drop-word', new RegExp('\\b' + 'drop' + 'let\\b', 'i')],
    ['private-checklist-id', new RegExp('\\bvibe-[a-z]+(?:-[a-z]+)*-\\d{4}\\b')],
    ['private-dev-host', new RegExp('\\b' + 'lap' + 'top\\b', 'i')],
    ['private-worktree', new RegExp('\\.work' + 'tree/')],
    ['private-parent-ws', new RegExp('base/' + 'crew/')],
    ['forbidden-cwd', new RegExp('process\\.' + 'cwd')],
    ['forbidden-prng', new RegExp('Math\\.' + 'random')],
    ['timeless-ph-word', new RegExp('\\bph' + 'ase\\b', 'i')],
    ['timeless-fr-word', new RegExp('\\bfront' + 'ier\\b', 'i')],
    ['timeless-tr-word', new RegExp('\\btr' + 'ack\\b', 'i')],
    ['timeless-workpkg', new RegExp('\\bW' + 'P-\\d*', 'i')],
    ['allcaps-brand', new RegExp('\\bVI' + 'BE\\b')],
    ['em-dash', new RegExp(String.fromCharCode(0x2014))],
  ]
  const scannedFiles: readonly (readonly [string, string])[] = [
    ['Bulk3434AutonomousQECAndThermalHorizon.lean', leanRaw],
    ['bulk3434-qec-thermal-horizon-rust/src/main.rs', rustRaw],
    ['bulk3434-qec-thermal-horizon-rust/Cargo.toml', cargoRaw],
    ['test/verify/bulk3434-qec-thermal-horizon.ts', verifierRaw],
    [artifactPath, rawArtifact],
  ]
  for (const [label, content] of scannedFiles) {
    for (const [rule, re] of hygienePatterns) {
      assert(!re.test(content), `Hygiene violation (${rule}) detected in ${label}`)
    }
  }

  // Zero prose semicolons across Lean comments/docstrings, Rust comments/strings, TS comments, and JSON
  const semi = String.fromCharCode(59)
  assert(!rawArtifact.includes(semi), `Prose semicolon detected in ${artifactPath}`)
  let inLeanBlock = false
  for (const line of leanRaw.split('\n')) {
    if (line.includes('/-')) inLeanBlock = true
    if ((inLeanBlock || line.trimStart().startsWith('--')) && line.includes(semi)) {
      throw new Error(`FAIL-CLOSED ASSERTION FAILED: Prose semicolon in Lean comment: ${line.trim()}`)
    }
    if (line.includes('-/')) inLeanBlock = false
  }
  for (const line of rustRaw.split('\n')) {
    const ci = line.indexOf('//')
    if (ci >= 0 && line.slice(ci).includes(semi)) {
      throw new Error(`FAIL-CLOSED ASSERTION FAILED: Prose semicolon in Rust comment: ${line.trim()}`)
    }
    const strMatches = line.match(/"([^"\\]|\\.)*"/g) ?? []
    for (const s of strMatches) {
      assert(!s.includes(semi), `Prose semicolon in Rust string literal: ${s}`)
    }
  }
  for (const line of verifierRaw.split('\n')) {
    const ci = line.indexOf('//')
    if (ci >= 0 && line.slice(ci).includes(semi)) {
      throw new Error(`FAIL-CLOSED ASSERTION FAILED: Prose semicolon in TS comment: ${line.trim()}`)
    }
  }

  // 4. Runtime & memory budgets
  const wallMs = performance.now() - START_MS
  const mem = process.memoryUsage()
  const peakRssMb = Math.max(mem.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
  assert(wallMs < MAX_WALL_MS, `Verifier wall time ${wallMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(mem.rss < MAX_RSS_BYTES, `Verifier RSS ${(mem.rss / (1024 * 1024)).toFixed(1)} MB exceeded 256 MB`)

  recordGate(
    'BHT-G6',
    'Tier A/C',
    'Static Lean 4.35.0 audit (6 theorems), zero-dep Cargo, zero-PRNG Rust, hygiene & budgets',
    true,
    `6/6 pure-ASCII headline theorems (thm_bht_*), 4/4 Vibe.Base imports active, 0 forbidden Lean tokens, 0 if_pos/if_neg, 0 Cargo deps, 0 PRNG, 0 hygiene leaks across ${scannedFiles.length} artifacts, wall=${wallMs.toFixed(0)} ms (<5000 ms), peakRSS=${peakRssMb.toFixed(1)} MB (<256 MB)`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson } = loadArtifactFailClosed(cliOpts)

gate1Bulk3434WalksAndRecycledQec(rustArtifact)
gate2QubitThermalBathAndLandauer(rustArtifact)
gate3QutritThermalBathAnd729Unitary(rustArtifact)
gate4Happy2418DockAndHorizonCoupling(rustArtifact)
gate5EpistemicScopeAndNumericIntegrity(rustArtifact, rawRustJson)
gate6LeanRustHygieneAndBudgets(rawRustJson, cliOpts.rustJsonPath)

const totalMs = performance.now() - START_MS
const mem = process.memoryUsage()
const peakRssMb = Math.max(mem.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const heapMb = mem.heapUsed / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length

console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (bulk3434-qec-thermal-horizon / mode=${rustArtifact.mode}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number(heapMb.toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
  suite: 'bulk3434-qec-thermal-horizon',
  mode: rustArtifact.mode,
  gatesPassed: passedCount,
  gatesTotal: GATES.length,
}
console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
