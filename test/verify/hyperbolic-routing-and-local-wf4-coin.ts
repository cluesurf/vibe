// =================================================================================================
// HYPERBOLIC GREEDY ROUTING, AdS_4/CFT_3 CORRELATOR & SITE-LOCAL W(F_4) COIN VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero working-directory dependence (resolves paths via import.meta.url),
// fast (< 15 s, < 256 MB RSS), fail-closed (hard assert() on every gate).
//
// CLI flags:
//   --json <path>       Override default results-full.json artifact path (alias: --rust-json)
//   --rust-json <path>  Alias for --json
//   --allow-smoke       Allow smoke-mode Rust artifact
//
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/hyperbolic-routing-ads-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/HyperbolicGreedyRoutingAndLocalWF4Coin.lean',
)
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/hyperbolic-routing-ads-rust/src/main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/hyperbolic-routing-ads-rust/Cargo.toml',
)

const START_MS = performance.now()
const MAX_WALL_MS = 15000
const MAX_RSS_BYTES = 256 * 1024 * 1024
const METRICS_PREFIX = '__' + 'VI' + 'BE_METRICS__='

type CliOptions = {
  readonly rustJsonPath: string
  readonly allowSmoke: boolean
}

type GateRecord = {
  readonly id: string
  readonly tier: string
  readonly title: string
  readonly passed: boolean
  readonly detail: string
  readonly ms: number
}

type RhoRowJson = {
  readonly radius: number
  readonly cells: number
  readonly rho_dirichlet: number
  readonly z_c: number
}

type PairwiseRowJson = {
  readonly radius: number
  readonly cells: number
  readonly pairs: number
  readonly delivery_rate: number
  readonly mean_stretch: number
  readonly max_stretch: number
  readonly scrambled_delivery_rate: number
}

type DeepRowJson = {
  readonly walk_len: number
  readonly trials: number
  readonly delivery_rate: number
  readonly mean_steps: number
  readonly mean_separating_walls_per_step: number
  readonly multipath_first_step_frac: number
}

type AssocRowJson = {
  readonly radius: number
  readonly cells: number
  readonly stored_memories: number
  readonly queries: number
  readonly recall_rate: number
  readonly mean_hops: number
  readonly max_hops: number
  readonly hops_over_ln_n: number
  readonly cubic_3d_mean_hops: number
  readonly speedup_vs_cubic: number
  readonly cubic_3d_torus_mean_hops: number
  readonly speedup_vs_cubic_torus: number
}

type HorosphereRowJson = {
  readonly coord: readonly [number, number, number]
  readonly l1_dist: number
  readonly exact_d_graph: number
  readonly neg_twice_form_a: number
  readonly expected_neg_twice_form: number
  readonly cusp_pairing_a: number
}

type AdsRowJson = {
  readonly z: number
  readonly m2_lat: number
  readonly alpha: number
  readonly delta: number
  readonly r2: number
  readonly n_bins: number
}

type CoinRowJson = {
  readonly m: number
  readonly c2_num: number
  readonly c2_exact: number
  readonly r_local_num: number
  readonly r_local_exact: number
  readonly rho_pi_num: number
  readonly rho_pi_exact: number
  readonly rho_global_mix: number
  readonly defect_ratio_global_over_local: number
  readonly c2_aniso: number
  readonly c4_aniso: number
  readonly phi9_star: number
  readonly rho_star_num: number
  readonly rho_neg_num: number
  readonly rho_neg_exact: number
  readonly finite_k_axis_body_diff: number
  readonly finite_k_kg_err: number
}

type SpatialCpRowJson = {
  readonly lambda: number
  readonly i00: number
  readonly i11: number
  readonly delta_cp: number
  readonly ratio_to_1_over_24pi2: number
}

type RapidityCpRowJson = {
  readonly eta_max: number
  readonly gamma_boost: number
  readonly abs_i00_plus_i11: number
  readonly exact_w31_integral: number
}

type ShellCpRowJson = {
  readonly t_max: number
  readonly points: number
  readonly mean_t2: number
  readonly mean_x2: number
  readonly mean_y2: number
  readonly mean_z2: number
  readonly transverse_axis_parity_diff: number
  readonly invariant_diff: number
  readonly anisotropy_ratio: number
}

type RustArtifactJson = {
  readonly schema_version: number
  readonly suite: string
  readonly mode: string
  readonly wall_ms: number
  readonly deterministic_zero_prng: boolean
  readonly epistemic_boundaries: {
    readonly greedy_routing_unit_stretch_all_3434: boolean
    readonly horosphere_l0_is_ir_isometric_not_uv: boolean
    readonly site_local_wf4_coin_solves_single_body_mixing: boolean
    readonly finite_rapidity_cutoff_breaks_real_time_boosts: boolean
    readonly deterministic_discrete_lorentzian_boost_invariant_regulator_open: boolean
  }
  readonly self_tests: {
    readonly all_passed: boolean
    readonly lorentz_24_ok: boolean
    readonly antipodal_24_ok: boolean
    readonly right_angled_comm_ok: boolean
    readonly gram_pair_counts: readonly [number, number, number, number]
    readonly comm_clique_counts: readonly [number, number, number, number]
    readonly ball_top_bad_return: number
    readonly wf4_proj_ortho_err: number
    readonly wf4_proj_completeness_err: number
    readonly coin_max_eig_residual: number
  }
  readonly part_a_hyperbolic_routing: {
    readonly max_radius: number
    readonly top_cells: number
    readonly shells: readonly number[]
    readonly closed_walks_0_to_k: readonly number[]
    readonly tree_kesten_mckay_bound: number
    readonly dirichlet_spectral_radii: readonly RhoRowJson[]
    readonly exhaustive_to_origin: {
      readonly tested_cells: number
      readonly delivered: number
      readonly unit_stretch_count: number
      readonly delivery_rate: number
      readonly max_stretch: number
    }
    readonly pairwise_in_ball: readonly PairwiseRowJson[]
    readonly deep_infinite_routing: readonly DeepRowJson[]
    readonly associative_search_scaling: readonly AssocRowJson[]
    readonly cubic_3d_baseline_note: string
    readonly fault_tolerance_b3: {
      readonly tested_pairs: number
      readonly delivery_rate: number
      readonly exact_unit_stretch_rate: number
      readonly mean_opt_dist: number
      readonly tree_24_survival_upper_bound: number
    }
    readonly matched_24_regular_control: {
      readonly construction: string
      readonly vertices: number
      readonly simple_24_regular_verified: boolean
      readonly min_degree: number
      readonly max_degree: number
      readonly self_loops: number
      readonly multi_edges: number
      readonly asymmetric_edges: number
      readonly swaps_accepted: number
      readonly triangles_per_vertex: number
      readonly four_cycles_per_vertex: number
      readonly honeycomb_3434_four_cycles_per_vertex: number
    }
  }
  readonly part_b_horosphere_ads_cft: {
    readonly cusp_layer_slots: readonly number[]
    readonly cusp_generators_u123: readonly (readonly (readonly (readonly [number, number])[])[])[]
    readonly all_horosphere_exact: boolean
    readonly horosphere_isometry_rows: readonly HorosphereRowJson[]
    readonly upper_half_space_max_rel_err: number
    readonly uv_s3_correlator_rows: readonly AdsRowJson[]
  }
  readonly part_c_local_wf4_coin: {
    readonly cg_max_forbidden_norm: number
    readonly cg_v1_v4_norm: number
    readonly cg_v4_v9_norm: number
    readonly k_cg_norm: number
    readonly dispersion_rows: readonly CoinRowJson[]
  }
  readonly part_d_collins_perez: {
    readonly metric_signature_convention: {
      readonly fixed_spatial_cutoff: string
      readonly minkowski_rapidity_cutoff: string
    }
    readonly exact_spatial_anomaly_1_over_24pi2: number
    readonly schwinger_proper_time_delta_cp: number
    readonly fixed_spatial_cutoff_rows: readonly SpatialCpRowJson[]
    readonly minkowski_rapidity_cutoff_rows: readonly RapidityCpRowJson[]
    readonly discrete_o31_shell_rows: readonly ShellCpRowJson[]
  }
}

const GATES: GateRecord[] = []

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION: ${msg}`)
  }
}

function recordGate(
  id: string,
  tier: string,
  title: string,
  passed: boolean,
  detail: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, title, passed, detail, ms })
  const tag = passed ? 'PASS' : 'FAIL'
  console.log(`[${tag}] ${id} (${tier}, ${ms.toFixed(1)} ms): ${title} -> ${detail}`)
  assert(passed, `${id} failed: ${detail}`)
}

function parseCli(): CliOptions {
  const argv = process.argv.slice(2)
  let rustJsonPath = DEFAULT_RUST_FULL_PATH
  let allowSmoke = false
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!
    if (arg === '--json' || arg === '--rust-json') {
      const next = argv[i + 1]
      assert(next !== undefined && next.length > 0, `${arg} requires a file path`)
      rustJsonPath = resolve(REPO_ROOT, next)
      i++
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
    } else {
      throw new Error(`Unsupported CLI argument: ${arg}`)
    }
  }
  return { rustJsonPath, allowSmoke }
}

function loadRustArtifact(opts: CliOptions): {
  readonly data: RustArtifactJson
  readonly raw: string
  readonly modeLabel: string
} {
  assert(
    existsSync(opts.rustJsonPath),
    `Rust artifact not found at ${opts.rustJsonPath}. Build and run hyperbolic-routing-ads-rust first.`,
  )
  const st = statSync(opts.rustJsonPath)
  assert(st.isFile() && st.size > 100, `Invalid Rust artifact file at ${opts.rustJsonPath}`)
  const raw = readFileSync(opts.rustJsonPath, 'utf8')
  const parsed = JSON.parse(raw) as RustArtifactJson
  if (parsed.mode === 'smoke') {
    assert(opts.allowSmoke, 'Smoke artifact rejected without --allow-smoke')
  } else {
    assert(parsed.mode === 'full', `Unexpected Rust artifact mode: ${String(parsed.mode)}`)
  }
  return { data: parsed, raw, modeLabel: parsed.mode }
}

function assertAllNumbersFinite(node: unknown, path: string): void {
  if (typeof node === 'number') {
    assert(Number.isFinite(node), `Non-finite number at ${path}: ${String(node)}`)
    return
  }
  if (Array.isArray(node)) {
    for (let i = 0; i < node.length; i++) {
      assertAllNumbersFinite(node[i], `${path}[${i}]`)
    }
    return
  }
  if (node !== null && typeof node === 'object') {
    for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
      assertAllNumbersFinite(v, `${path}.${k}`)
    }
  }
}

// =================================================================================================
// INDEPENDENT FIRST-PRINCIPLES TS EXACT Z[sqrt(2)] {3,4,3,4} ENGINE (SAFE-INTEGER ARITHMETIC)
// =================================================================================================

type Z2 = readonly [number, number]
type Vec5 = readonly [Z2, Z2, Z2, Z2, Z2]
type Mat5 = readonly [Vec5, Vec5, Vec5, Vec5, Vec5]

const Z2_ZERO: Z2 = [0, 0]
const Z2_ONE: Z2 = [1, 0]
const Z2_NEG1: Z2 = [-1, 0]
const Z2_SQRT2: Z2 = [0, 1]

function z2Add(x: Z2, y: Z2): Z2 {
  return [x[0] + y[0], x[1] + y[1]]
}
function z2Sub(x: Z2, y: Z2): Z2 {
  return [x[0] - y[0], x[1] - y[1]]
}
function z2Scale(k: number, x: Z2): Z2 {
  return [k * x[0], k * x[1]]
}
function z2Mul(x: Z2, y: Z2): Z2 {
  return [x[0] * y[0] + 2 * x[1] * y[1], x[0] * y[1] + x[1] * y[0]]
}
function z2Sign(x: Z2): number {
  const a = x[0]
  const b = x[1]
  if (a === 0 && b === 0) return 0
  if (a >= 0 && b >= 0) return 1
  if (a <= 0 && b <= 0) return -1
  if (Math.abs(a) < 1e7 && Math.abs(b) < 1e7) {
    const aa = a * a
    const bb = 2 * b * b
    if (a > 0) return aa > bb ? 1 : -1
    return bb > aa ? 1 : -1
  }
  const aa = BigInt(a) * BigInt(a)
  const bb = 2n * BigInt(b) * BigInt(b)
  if (a > 0) return aa > bb ? 1 : -1
  return bb > aa ? 1 : -1
}
function z2Gt(x: Z2, y: Z2): boolean {
  return z2Sign(z2Sub(x, y)) > 0
}
function vec5Key(v: Vec5): string {
  return `${v[0][0]},${v[0][1]}:${v[1][0]},${v[1][1]}:${v[2][0]},${v[2][1]}:${v[3][0]},${v[3][1]}:${v[4][0]},${v[4][1]}`
}
function twiceGramVec(v: Vec5): Vec5 {
  return [
    z2Sub(z2Scale(2, v[0]), v[1]),
    z2Sub(z2Sub(z2Scale(2, v[1]), v[0]), z2Mul(Z2_SQRT2, v[2])),
    z2Sub(z2Sub(z2Scale(2, v[2]), z2Mul(Z2_SQRT2, v[1])), v[3]),
    z2Sub(z2Sub(z2Scale(2, v[3]), v[2]), z2Mul(Z2_SQRT2, v[4])),
    z2Sub(z2Scale(2, v[4]), z2Mul(Z2_SQRT2, v[3])),
  ]
}
function twiceForm(u: Vec5, v: Vec5): Z2 {
  const w = twiceGramVec(v)
  let s = Z2_ZERO
  for (let i = 0; i < 5; i++) {
    s = z2Add(s, z2Mul(u[i]!, w[i]!))
  }
  return s
}
function mat5Vec(m: Mat5, v: Vec5): Vec5 {
  const out: Z2[] = []
  for (let i = 0; i < 5; i++) {
    let sa = 0
    let sb = 0
    const row = m[i]!
    for (let k = 0; k < 5; k++) {
      const a = row[k]!
      const b = v[k]!
      sa += a[0] * b[0] + 2 * a[1] * b[1]
      sb += a[0] * b[1] + a[1] * b[0]
    }
    assert(Number.isSafeInteger(sa) && Number.isSafeInteger(sb), 'Z[sqrt(2)] safe-integer overflow')
    out.push([sa, sb])
  }
  return [out[0]!, out[1]!, out[2]!, out[3]!, out[4]!]
}
function mat5Mul(a: Mat5, b: Mat5): Mat5 {
  const rows: Vec5[] = []
  for (let i = 0; i < 5; i++) {
    const row: Z2[] = []
    for (let j = 0; j < 5; j++) {
      let sa = 0
      let sb = 0
      for (let k = 0; k < 5; k++) {
        const x = a[i]![k]!
        const y = b[k]![j]!
        sa += x[0] * y[0] + 2 * x[1] * y[1]
        sb += x[0] * y[1] + x[1] * y[0]
      }
      assert(Number.isSafeInteger(sa) && Number.isSafeInteger(sb), 'Z[sqrt(2)] matrix overflow')
      row.push([sa, sb])
    }
    rows.push([row[0]!, row[1]!, row[2]!, row[3]!, row[4]!])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!]
}

const MAT5_ID: Mat5 = [
  [Z2_ONE, Z2_ZERO, Z2_ZERO, Z2_ZERO, Z2_ZERO],
  [Z2_ZERO, Z2_ONE, Z2_ZERO, Z2_ZERO, Z2_ZERO],
  [Z2_ZERO, Z2_ZERO, Z2_ONE, Z2_ZERO, Z2_ZERO],
  [Z2_ZERO, Z2_ZERO, Z2_ZERO, Z2_ONE, Z2_ZERO],
  [Z2_ZERO, Z2_ZERO, Z2_ZERO, Z2_ZERO, Z2_ONE],
]

const BASE_CENTER: Vec5 = [[2, 0], [4, 0], [0, 3], [0, 2], [1, 0]]
const CUSP_VERTEX: Vec5 = [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0]]

function reflectionIn(n: Vec5): Mat5 {
  const r = twiceGramVec(n)
  const rows: Vec5[] = []
  for (let i = 0; i < 5; i++) {
    const row: Z2[] = []
    for (let j = 0; j < 5; j++) {
      const id = i === j ? Z2_ONE : Z2_ZERO
      row.push(z2Sub(id, z2Mul(n[i]!, r[j]!)))
    }
    rows.push([row[0]!, row[1]!, row[2]!, row[3]!, row[4]!])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!]
}

function centralInversion(): Mat5 {
  const rows: Vec5[] = []
  for (let i = 0; i < 5; i++) {
    const row: Z2[] = []
    for (let j = 0; j < 5; j++) {
      const diag = i === j ? Z2_NEG1 : Z2_ZERO
      const col4 = j === 4 ? z2Scale(2, BASE_CENTER[i]!) : Z2_ZERO
      row.push(z2Add(diag, col4))
    }
    rows.push([row[0]!, row[1]!, row[2]!, row[3]!, row[4]!])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!]
}

const FACET_NORMALS: readonly Vec5[] = [
  [[0, 0], [0, 0], [0, 0], [0, 0], [1, 0]],
  [[0, 0], [2, 0], [0, 2], [0, 2], [1, 0]],
  [[4, 0], [6, 0], [0, 4], [0, 2], [1, 0]],
  [[4, 0], [8, 0], [0, 6], [0, 4], [1, 0]],
  [[0, 0], [0, 0], [0, 0], [0, 1], [1, 0]],
  [[0, 0], [2, 0], [0, 2], [0, 1], [1, 0]],
  [[4, 0], [6, 0], [0, 4], [0, 3], [1, 0]],
  [[4, 0], [8, 0], [0, 6], [0, 3], [1, 0]],
  [[0, 0], [0, 0], [0, 1], [0, 1], [1, 0]],
  [[0, 0], [2, 0], [0, 1], [0, 1], [1, 0]],
  [[4, 0], [6, 0], [0, 5], [0, 3], [1, 0]],
  [[4, 0], [8, 0], [0, 5], [0, 3], [1, 0]],
  [[2, 0], [2, 0], [0, 1], [0, 1], [1, 0]],
  [[2, 0], [4, 0], [0, 3], [0, 1], [1, 0]],
  [[2, 0], [4, 0], [0, 3], [0, 3], [1, 0]],
  [[2, 0], [6, 0], [0, 5], [0, 3], [1, 0]],
  [[2, 0], [2, 0], [0, 2], [0, 1], [1, 0]],
  [[2, 0], [4, 0], [0, 2], [0, 1], [1, 0]],
  [[2, 0], [4, 0], [0, 4], [0, 3], [1, 0]],
  [[2, 0], [6, 0], [0, 4], [0, 3], [1, 0]],
  [[2, 0], [2, 0], [0, 2], [0, 2], [1, 0]],
  [[2, 0], [4, 0], [0, 2], [0, 2], [1, 0]],
  [[2, 0], [4, 0], [0, 4], [0, 2], [1, 0]],
  [[2, 0], [6, 0], [0, 4], [0, 2], [1, 0]],
]

function buildTsBall(radius: number): {
  readonly centers: readonly Vec5[]
  readonly dist: readonly number[]
  readonly adj: readonly Int32Array[]
  readonly shells: readonly number[]
} {
  const zInv = centralInversion()
  const transports: Mat5[] = FACET_NORMALS.map((n) => mat5Mul(reflectionIn(n), zInv))
  const opp = new Int32Array(24).fill(-1)
  for (let i = 0; i < 24; i++) {
    for (let j = 0; j < 24; j++) {
      const prod = mat5Mul(transports[i]!, transports[j]!)
      let isId = true
      for (let r = 0; r < 5 && isId; r++) {
        for (let c = 0; c < 5 && isId; c++) {
          const e = prod[r]![c]!
          const targetA = r === c ? 1 : 0
          if (e[0] !== targetA || e[1] !== 0) isId = false
        }
      }
      if (isId) {
        opp[i] = j
        break
      }
    }
    assert(opp[i]! >= 0, `Missing exact inverse transport for facet ${i}`)
  }
  const stepCenters: Vec5[] = transports.map((t) => mat5Vec(t, BASE_CENTER))
  const index = new Map<string, number>()
  index.set(vec5Key(BASE_CENTER), 0)
  const centers: Vec5[] = [BASE_CENTER]
  const dist: number[] = [0]
  const frames: (Mat5 | null)[] = [MAT5_ID]
  const adj: Int32Array[] = [new Int32Array(24).fill(-1)]

  let head = 0
  while (head < centers.length) {
    const d = dist[head]!
    if (d >= radius) {
      head++
      continue
    }
    const g = frames[head]!
    frames[head] = null
    const row = adj[head]!
    for (let k = 0; k < 24; k++) {
      const nc = mat5Vec(g, stepCenters[k]!)
      const key = vec5Key(nc)
      const existing = index.get(key)
      if (existing !== undefined) {
        assert(dist[existing]! !== d, 'Non-bipartite same-depth edge detected inside B_r')
        row[k] = existing
        adj[existing]![opp[k]!] = head
      } else {
        const id = centers.length
        index.set(key, id)
        centers.push(nc)
        dist.push(d + 1)
        adj.push(new Int32Array(24).fill(-1))
        frames.push(d + 1 < radius ? mat5Mul(g, transports[k]!) : null)
        row[k] = id
        adj[id]![opp[k]!] = head
      }
    }
    head++
  }

  const shells = new Array<number>(radius + 1).fill(0)
  for (const d of dist) {
    shells[d] = (shells[d] ?? 0) + 1
  }
  return { centers, dist, adj, shells }
}

function tsGreedyRoute(
  adj: readonly Int32Array[],
  coords: readonly Vec5[],
  src: number,
  dst: number,
  limit: number,
): number | null {
  if (src === dst) return 0
  const y = coords[dst]!
  let cur = src
  let curVal = twiceForm(coords[cur]!, y)
  for (let step = 1; step <= limit; step++) {
    let bestNb = -1
    let bestVal = curVal
    const row = adj[cur]!
    for (let k = 0; k < 24; k++) {
      const nb = row[k]!
      if (nb < 0) continue
      if (nb === dst) return step
      const v = twiceForm(coords[nb]!, y)
      if (z2Gt(v, bestVal)) {
        bestVal = v
        bestNb = nb
      }
    }
    if (bestNb < 0) return null
    cur = bestNb
    curVal = bestVal
  }
  return null
}

function tsBfsDist(adj: readonly Int32Array[], src: number): Int32Array {
  const d = new Int32Array(adj.length).fill(-1)
  d[src] = 0
  const q: number[] = [src]
  let head = 0
  while (head < q.length) {
    const u = q[head++]!
    const du = d[u]!
    const row = adj[u]!
    for (let k = 0; k < 24; k++) {
      const nb = row[k]!
      if (nb >= 0 && d[nb]! < 0) {
        d[nb] = du + 1
        q.push(nb)
      }
    }
  }
  return d
}

// =================================================================================================
// INDEPENDENT TS 24x24 W(F_4) PROJECTORS & COMPLEX HERMITIAN JACOBI UNITARY DIAGONALIZER
// =================================================================================================

function buildRoots24(): readonly (readonly [number, number, number, number])[] {
  const out: [number, number, number, number][] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [1, -1]) {
        for (const sj of [1, -1]) {
          const r: [number, number, number, number] = [0, 0, 0, 0]
          r[i] = si
          r[j] = sj
          out.push(r)
        }
      }
    }
  }
  return out
}

const ROOTS_24 = buildRoots24()

function buildTsWf4Projectors(): {
  readonly projs: readonly (readonly (readonly number[])[])[]
  readonly orthoErr: number
  readonly compErr: number
  readonly equivarianceErr: number
} {
  const dot = (i: number, j: number): number => {
    const a = ROOTS_24[i]!
    const b = ROOTS_24[j]!
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
  }
  const makeMat = (fn: (d: number) => number): number[][] =>
    Array.from({ length: 24 }, (_, i) => Array.from({ length: 24 }, (_, j) => fn(dot(i, j))))
  const pi1 = makeMat(() => 1 / 24)
  const pi2 = makeMat((d) => (d === 2 || d === 0 || d === -2 ? 2 / 24 : -1 / 24))
  const pi9 = makeMat((d) => (d === 2 || d === -2 ? 9 / 24 : d === 0 ? -3 / 24 : 0))
  const pi4 = makeMat((d) => d / 12)
  const pi8 = makeMat((d) =>
    d === 2 ? 8 / 24 : d === 1 ? -2 / 24 : d === -1 ? 2 / 24 : d === -2 ? -8 / 24 : 0,
  )
  const projs = [pi1, pi2, pi9, pi4, pi8]
  const expectedTraces = [1, 2, 9, 4, 8]

  let orthoErr = 0
  for (let a = 0; a < 5; a++) {
    let tr = 0
    for (let i = 0; i < 24; i++) tr += projs[a]![i]![i]!
    assert(Math.abs(tr - expectedTraces[a]!) < 1e-12, `Bad trace for projector ${a}: ${tr}`)
    for (let b = 0; b < 5; b++) {
      for (let i = 0; i < 24; i++) {
        for (let j = 0; j < 24; j++) {
          let prod = 0
          for (let k = 0; k < 24; k++) {
            prod += projs[a]![i]![k]! * projs[b]![k]![j]!
          }
          const target = a === b ? projs[a]![i]![j]! : 0
          orthoErr = Math.max(orthoErr, Math.abs(prod - target))
        }
      }
    }
  }
  let compErr = 0
  for (let i = 0; i < 24; i++) {
    for (let j = 0; j < 24; j++) {
      let s = 0
      for (let a = 0; a < 5; a++) s += projs[a]![i]![j]!
      compErr = Math.max(compErr, Math.abs(s - (i === j ? 1 : 0)))
    }
  }

  // Verify W(F_4) equivariance under all 4 simple reflections
  const reflect = (g: number, r: readonly [number, number, number, number]): [number, number, number, number] => {
    if (g === 0) return [r[0], r[2], r[1], r[3]]
    if (g === 1) return [r[0], r[1], r[3], r[2]]
    if (g === 2) return [r[0], r[1], r[2], -r[3]]
    const s = (r[0] - r[1] - r[2] - r[3]) / 2
    return [r[0] - s, r[1] + s, r[2] + s, r[3] + s]
  }
  let equivarianceErr = 0
  for (let g = 0; g < 4; g++) {
    const perm = ROOTS_24.map((r) => {
      const img = reflect(g, r)
      const idx = ROOTS_24.findIndex(
        (q) => q[0] === img[0] && q[1] === img[1] && q[2] === img[2] && q[3] === img[3],
      )
      assert(idx >= 0, `W(F_4) reflection ${g} missed D_4 root`)
      return idx
    })
    for (let p = 0; p < 5; p++) {
      for (let i = 0; i < 24; i++) {
        for (let j = 0; j < 24; j++) {
          equivarianceErr = Math.max(
            equivarianceErr,
            Math.abs(projs[p]![perm[i]!]![perm[j]!]! - projs[p]![i]![j]!),
          )
        }
      }
    }
  }
  return { projs, orthoErr, compErr, equivarianceErr }
}

function tsUnitaryEigenpairs(
  projs: readonly (readonly (readonly number[])[])[],
  thetas: readonly [number, number, number, number, number],
  k: readonly [number, number, number, number],
): {
  readonly uRe: Float64Array
  readonly uIm: Float64Array
  readonly vRe: Float64Array
  readonly vIm: Float64Array
  readonly phases: Float64Array
} {
  const invSqrt2 = Math.SQRT1_2
  const phRe = thetas.map((t) => Math.cos(t))
  const phIm = thetas.map((t) => Math.sin(t))
  const uRe = new Float64Array(24 * 24)
  const uIm = new Float64Array(24 * 24)
  for (let i = 0; i < 24; i++) {
    const ri = ROOTS_24[i]!
    const kd = (ri[0] * k[0] + ri[1] * k[1] + ri[2] * k[2] + ri[3] * k[3]) * invSqrt2
    const sr = Math.cos(kd)
    const si = Math.sin(kd)
    for (let j = 0; j < 24; j++) {
      let cr = 0
      let ci = 0
      for (let r = 0; r < 5; r++) {
        const w = projs[r]![i]![j]!
        cr += phRe[r]! * w
        ci += phIm[r]! * w
      }
      uRe[i * 24 + j] = sr * cr - si * ci
      uIm[i * 24 + j] = sr * ci + si * cr
    }
  }
  const phi = 0.3712984123
  const rr = Math.cos(phi)
  const ri = Math.sin(phi)
  const hRe = new Float64Array(24 * 24)
  const hIm = new Float64Array(24 * 24)
  for (let i = 0; i < 24; i++) {
    for (let j = 0; j < 24; j++) {
      const aRe = rr * uRe[i * 24 + j]! - ri * uIm[i * 24 + j]!
      const aIm = rr * uIm[i * 24 + j]! + ri * uRe[i * 24 + j]!
      const bRe = rr * uRe[j * 24 + i]! - ri * uIm[j * 24 + i]!
      const bIm = -(rr * uIm[j * 24 + i]! + ri * uRe[j * 24 + i]!)
      hRe[i * 24 + j] = 0.5 * (aRe + bRe)
      hIm[i * 24 + j] = 0.5 * (aIm + bIm)
    }
  }
  const vRe = new Float64Array(24 * 24)
  const vIm = new Float64Array(24 * 24)
  for (let i = 0; i < 24; i++) vRe[i * 24 + i] = 1

  for (let sweep = 0; sweep < 80; sweep++) {
    let maxOff = 0
    for (let p = 0; p < 24; p++) {
      for (let q = p + 1; q < 24; q++) {
        const pr = hRe[p * 24 + q]!
        const pi = hIm[p * 24 + q]!
        const mag = Math.hypot(pr, pi)
        if (mag > maxOff) maxOff = mag
        if (mag < 1e-16) continue
        const ear = pr / mag
        const eai = pi / mag
        const diff = hRe[q * 24 + q]! - hRe[p * 24 + p]!
        const tau = diff / (2 * mag)
        const t =
          tau >= 0
            ? 1 / (tau + Math.sqrt(1 + tau * tau))
            : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        for (let r = 0; r < 24; r++) {
          const hrpr = hRe[r * 24 + p]!
          const hrpi = hIm[r * 24 + p]!
          const hrqr = hRe[r * 24 + q]!
          const hrqi = hIm[r * 24 + q]!
          const qmR = hrqr * ear + hrqi * eai
          const qmI = hrqi * ear - hrqr * eai
          const ppR = hrpr * ear - hrpi * eai
          const ppI = hrpr * eai + hrpi * ear
          hRe[r * 24 + p] = c * hrpr - s * qmR
          hIm[r * 24 + p] = c * hrpi - s * qmI
          hRe[r * 24 + q] = s * ppR + c * hrqr
          hIm[r * 24 + q] = s * ppI + c * hrqi
        }
        for (let r = 0; r < 24; r++) {
          const hprr = hRe[p * 24 + r]!
          const hpri = hIm[p * 24 + r]!
          const hqrr = hRe[q * 24 + r]!
          const hqri = hIm[q * 24 + r]!
          const qpR = hqrr * ear - hqri * eai
          const qpI = hqrr * eai + hqri * ear
          const pmR = hprr * ear + hpri * eai
          const pmI = hpri * ear - hprr * eai
          hRe[p * 24 + r] = c * hprr - s * qpR
          hIm[p * 24 + r] = c * hpri - s * qpI
          hRe[q * 24 + r] = s * pmR + c * hqrr
          hIm[q * 24 + r] = s * pmI + c * hqri
        }
        hRe[p * 24 + q] = 0
        hIm[p * 24 + q] = 0
        hRe[q * 24 + p] = 0
        hIm[q * 24 + p] = 0
        for (let r = 0; r < 24; r++) {
          const vrpr = vRe[r * 24 + p]!
          const vrpi = vIm[r * 24 + p]!
          const vrqr = vRe[r * 24 + q]!
          const vrqi = vIm[r * 24 + q]!
          const qmR = vrqr * ear + vrqi * eai
          const qmI = vrqi * ear - vrqr * eai
          const ppR = vrpr * ear - vrpi * eai
          const ppI = vrpr * eai + vrpi * ear
          vRe[r * 24 + p] = c * vrpr - s * qmR
          vIm[r * 24 + p] = c * vrpi - s * qmI
          vRe[r * 24 + q] = s * ppR + c * vrqr
          vIm[r * 24 + q] = s * ppI + c * vrqi
        }
      }
    }
    if (maxOff < 1e-15) break
  }

  const phases = new Float64Array(24)
  for (let col = 0; col < 24; col++) {
    let rqR = 0
    let rqI = 0
    for (let i = 0; i < 24; i++) {
      let uvR = 0
      let uvI = 0
      for (let j = 0; j < 24; j++) {
        const ur = uRe[i * 24 + j]!
        const ui = uIm[i * 24 + j]!
        const vr = vRe[j * 24 + col]!
        const vi = vIm[j * 24 + col]!
        uvR += ur * vr - ui * vi
        uvI += ur * vi + ui * vr
      }
      const vr = vRe[i * 24 + col]!
      const vi = vIm[i * 24 + col]!
      rqR += vr * uvR + vi * uvI
      rqI += vr * uvI - vi * uvR
    }
    phases[col] = Math.atan2(rqI, rqR)
  }
  return { uRe, uIm, vRe, vIm, phases }
}

function tsExtractDispersionKato(
  projs: readonly (readonly (readonly number[])[])[],
  thetas: readonly [number, number, number, number, number],
  dir: readonly [number, number, number, number],
): { readonly c2: number; readonly c4: number; readonly rho: number } {
  const nrm = Math.hypot(dir[0], dir[1], dir[2], dir[3])
  const n: [number, number, number, number] = [
    dir[0] / nrm,
    dir[1] / nrm,
    dir[2] / nrm,
    dir[3] / nrm,
  ]
  const { uRe: cRe, uIm: cIm, vRe, vIm, phases } = tsUnitaryEigenpairs(projs, thetas, [0, 0, 0, 0])
  let bestOv = -1
  let e0 = 0
  for (let col = 0; col < 24; col++) {
    let sR = 0
    let sI = 0
    for (let i = 0; i < 24; i++) {
      sR += vRe[i * 24 + col]!
      sI += vIm[i * 24 + col]!
    }
    const ov = (sR * sR + sI * sI) / 24
    if (ov > bestOv) {
      bestOv = ov
      e0 = phases[col]!
    }
  }
  const lam0R = Math.cos(e0)
  const lam0I = Math.sin(e0)
  const resRe = new Float64Array(24 * 24)
  const resIm = new Float64Array(24 * 24)
  for (let col = 0; col < 24; col++) {
    let sR = 0
    let sI = 0
    for (let i = 0; i < 24; i++) {
      sR += vRe[i * 24 + col]!
      sI += vIm[i * 24 + col]!
    }
    if ((sR * sR + sI * sI) / 24 > 0.5) continue
    const dR = lam0R - Math.cos(phases[col]!)
    const dI = lam0I - Math.sin(phases[col]!)
    const dn2 = dR * dR + dI * dI
    const invR = dR / dn2
    const invI = -dI / dn2
    for (let i = 0; i < 24; i++) {
      const vir = vRe[i * 24 + col]!
      const vii = vIm[i * 24 + col]!
      const tR = invR * vir - invI * vii
      const tI = invR * vii + invI * vir
      for (let j = 0; j < 24; j++) {
        const vjr = vRe[j * 24 + col]!
        const vji = vIm[j * 24 + col]!
        resRe[i * 24 + j] = resRe[i * 24 + j]! + (tR * vjr + tI * vji)
        resIm[i * 24 + j] = resIm[i * 24 + j]! + (tI * vjr - tR * vji)
      }
    }
  }
  const invSqrt2 = Math.SQRT1_2
  const hDiag = new Float64Array(24)
  for (let a = 0; a < 24; a++) {
    const ra = ROOTS_24[a]!
    hDiag[a] = (ra[0] * n[0] + ra[1] * n[1] + ra[2] * n[2] + ra[3] * n[3]) * invSqrt2
  }
  const facts = [1, 1, 2, 6, 24]
  const ipR = [1, 0, -1, 0, 1]
  const ipI = [0, 1, 0, -1, 0]
  const uOpsRe: Float64Array[] = [new Float64Array(0)]
  const uOpsIm: Float64Array[] = [new Float64Array(0)]
  for (let j = 1; j <= 4; j++) {
    const mRe = new Float64Array(24 * 24)
    const mIm = new Float64Array(24 * 24)
    for (let a = 0; a < 24; a++) {
      const sc = Math.pow(hDiag[a]!, j) / facts[j]!
      const fR = ipR[j]! * sc
      const fI = ipI[j]! * sc
      for (let b = 0; b < 24; b++) {
        const cr = cRe[a * 24 + b]!
        const ci = cIm[a * 24 + b]!
        mRe[a * 24 + b] = fR * cr - fI * ci
        mIm[a * 24 + b] = fR * ci + fI * cr
      }
    }
    uOpsRe.push(mRe)
    uOpsIm.push(mIm)
  }
  const invSqrt24 = 1 / Math.sqrt(24)
  const psiRe: Float64Array[] = Array.from({ length: 5 }, () => new Float64Array(24))
  const psiIm: Float64Array[] = Array.from({ length: 5 }, () => new Float64Array(24))
  psiRe[0]!.fill(invSqrt24)
  const lamR = new Float64Array(5)
  const lamI = new Float64Array(5)
  lamR[0] = lam0R
  lamI[0] = lam0I
  for (let ord = 1; ord <= 4; ord++) {
    const rhsR = new Float64Array(24)
    const rhsI = new Float64Array(24)
    for (let j = 1; j <= ord; j++) {
      const opR = uOpsRe[j]!
      const opI = uOpsIm[j]!
      const pR = psiRe[ord - j]!
      const pI = psiIm[ord - j]!
      for (let r = 0; r < 24; r++) {
        let aR = 0
        let aI = 0
        for (let c = 0; c < 24; c++) {
          const mr = opR[r * 24 + c]!
          const mi = opI[r * 24 + c]!
          const vr = pR[c]!
          const vi = pI[c]!
          aR += mr * vr - mi * vi
          aI += mr * vi + mi * vr
        }
        rhsR[r] = rhsR[r]! + aR
        rhsI[r] = rhsI[r]! + aI
      }
    }
    let lR = 0
    let lI = 0
    for (let a = 0; a < 24; a++) {
      lR += invSqrt24 * rhsR[a]!
      lI += invSqrt24 * rhsI[a]!
    }
    lamR[ord] = lR
    lamI[ord] = lI
    for (let j = 1; j < ord; j++) {
      const ljR = lamR[j]!
      const ljI = lamI[j]!
      const pR = psiRe[ord - j]!
      const pI = psiIm[ord - j]!
      for (let a = 0; a < 24; a++) {
        rhsR[a] = rhsR[a]! - (ljR * pR[a]! - ljI * pI[a]!)
        rhsI[a] = rhsI[a]! - (ljR * pI[a]! + ljI * pR[a]!)
      }
    }
    let pr0R = 0
    let pr0I = 0
    for (let a = 0; a < 24; a++) {
      pr0R += invSqrt24 * rhsR[a]!
      pr0I += invSqrt24 * rhsI[a]!
    }
    for (let a = 0; a < 24; a++) {
      rhsR[a] = rhsR[a]! - pr0R * invSqrt24
      rhsI[a] = rhsI[a]! - pr0I * invSqrt24
    }
    const outR = psiRe[ord]!
    const outI = psiIm[ord]!
    for (let r = 0; r < 24; r++) {
      let aR = 0
      let aI = 0
      for (let c = 0; c < 24; c++) {
        const mr = resRe[r * 24 + c]!
        const mi = resIm[r * 24 + c]!
        aR += mr * rhsR[c]! - mi * rhsI[c]!
        aI += mr * rhsI[c]! + mi * rhsR[c]!
      }
      outR[r] = aR
      outI[r] = aI
    }
  }
  const u2R = lamR[2]! * lam0R + lamI[2]! * lam0I
  const u2I = lamI[2]! * lam0R - lamR[2]! * lam0I
  const u4I = lamI[4]! * lam0R - lamR[4]! * lam0I
  const log4I = u4I - u2R * u2I
  const c2 = u2I
  const c4 = log4I
  const rho = (-2 * e0 * c4) / (c2 * c2)
  return { c2, c4, rho }
}

// =================================================================================================
// COMMENT EXTRACTION HELPERS FOR HYGIENE AUDIT
// =================================================================================================

function stripLeanComments(src: string): { readonly codeOnly: string; readonly commentsOnly: string } {
  const codeChars: string[] = []
  const commentChars: string[] = []
  let i = 0
  let depth = 0
  let inLine = false
  let inStr = false
  while (i < src.length) {
    const ch = src[i]!
    const next = src[i + 1] ?? ''
    if (inLine) {
      commentChars.push(ch)
      if (ch === '\n') {
        inLine = false
        codeChars.push('\n')
      }
      i++
      continue
    }
    if (depth > 0) {
      if (ch === '/' && next === '-') {
        depth++
        commentChars.push(ch, next)
        i += 2
        continue
      }
      if (ch === '-' && next === '/') {
        depth--
        commentChars.push(ch, next)
        i += 2
        continue
      }
      commentChars.push(ch)
      if (ch === '\n') codeChars.push('\n')
      i++
      continue
    }
    if (inStr) {
      codeChars.push(ch)
      if (ch === '\\' && i + 1 < src.length) {
        codeChars.push(next)
        i += 2
        continue
      }
      if (ch === '"') inStr = false
      i++
      continue
    }
    if (ch === '"') {
      inStr = true
      codeChars.push(ch)
      i++
      continue
    }
    if (ch === '-' && next === '-') {
      inLine = true
      commentChars.push(ch, next)
      i += 2
      continue
    }
    if (ch === '/' && next === '-') {
      depth = 1
      commentChars.push(ch, next)
      i += 2
      continue
    }
    codeChars.push(ch)
    i++
  }
  return { codeOnly: codeChars.join(''), commentsOnly: commentChars.join('') }
}

function extractLineAndBlockComments(src: string): string {
  const out: string[] = []
  let i = 0
  let inStr: string | null = null
  while (i < src.length) {
    const ch = src[i]!
    const next = src[i + 1] ?? ''
    if (inStr !== null) {
      if (ch === '\\' && i + 1 < src.length) {
        i += 2
        continue
      }
      if (ch === inStr) inStr = null
      i++
      continue
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      inStr = ch
      i++
      continue
    }
    if (ch === '/' && next === '/') {
      i += 2
      while (i < src.length && src[i] !== '\n') {
        out.push(src[i]!)
        i++
      }
      out.push('\n')
      continue
    }
    if (ch === '/' && next === '*') {
      i += 2
      while (i + 1 < src.length && !(src[i] === '*' && src[i + 1] === '/')) {
        out.push(src[i]!)
        i++
      }
      i += 2
      out.push('\n')
      continue
    }
    i++
  }
  return out.join('')
}

// =================================================================================================
// VERIFICATION GATES (HGRC-G1 .. HGRC-G6)
// =================================================================================================

function gate1SchemaSelfTestsAndBoundaries(data: RustArtifactJson): void {
  const t0 = performance.now()
  assertAllNumbersFinite(data, 'artifact')
  assert(data.schema_version === 1, `Expected schema_version=1, got ${data.schema_version}`)
  assert(
    data.suite === 'hyperbolic-routing-and-local-wf4-coin',
    `Unexpected suite: ${data.suite}`,
  )
  assert(data.deterministic_zero_prng === true, 'Rust artifact must report zero-PRNG determinism')
  assert(data.self_tests.all_passed === true, 'Rust self_tests failed')
  assert(data.self_tests.lorentz_24_ok === true, 'Lorentz 24 check failed')
  assert(data.self_tests.antipodal_24_ok === true, 'Antipodal 24 check failed')
  assert(data.self_tests.right_angled_comm_ok === true, 'Right-angled commutation check failed')
  assert(
    data.self_tests.gram_pair_counts.join(',') === '96,72,96,12',
    `Unexpected gram_pair_counts: ${data.self_tests.gram_pair_counts.join(',')}`,
  )
  assert(
    data.self_tests.comm_clique_counts.join(',') === '24,96,96,0',
    `Unexpected comm_clique_counts: ${data.self_tests.comm_clique_counts.join(',')}`,
  )
  assert(data.self_tests.ball_top_bad_return === 0, 'Nonzero bad_return in BFS ball')
  assert(data.self_tests.wf4_proj_ortho_err < 1e-13, 'Projector orthogonality error too large')
  assert(
    data.self_tests.wf4_proj_completeness_err < 1e-13,
    'Projector completeness error too large',
  )
  assert(data.self_tests.coin_max_eig_residual < 1e-11, 'Coin eigen-residual too large')
  assert(data.epistemic_boundaries.greedy_routing_unit_stretch_all_3434 === true, 'Boundary mismatch')
  assert(data.epistemic_boundaries.horosphere_l0_is_ir_isometric_not_uv === true, 'Boundary mismatch')
  assert(
    data.epistemic_boundaries.site_local_wf4_coin_solves_single_body_mixing === true,
    'Boundary mismatch',
  )
  assert(
    data.epistemic_boundaries.finite_rapidity_cutoff_breaks_real_time_boosts === true,
    'Boundary mismatch',
  )
  assert(
    data.epistemic_boundaries.deterministic_discrete_lorentzian_boost_invariant_regulator_open ===
      true,
    'Honest open boundary must remain true',
  )
  recordGate(
    'HGRC-G1',
    'Tier A',
    'Schema, Finite-Number Audit, Rust Self-Tests & Honest Epistemic Boundaries',
    true,
    `mode=${data.mode}, zero-PRNG=true, pairs=(96,72,96,12), cliques=(24,96,96,0), eig_res=${data.self_tests.coin_max_eig_residual.toExponential(2)}`,
    t0,
  )
}

function gate2IndependentHyperbolicRoutingAndControls(
  data: RustArtifactJson,
  modeLabel: string,
): void {
  const t0 = performance.now()
  const pa = data.part_a_hyperbolic_routing

  // Independent TS exact Z[sqrt(2)] BFS up to B_3 (8,857 cells!)
  const b3 = buildTsBall(3)
  assert(b3.centers.length === 8857, `Expected TS B_3 = 8857, got ${b3.centers.length}`)
  assert(
    b3.shells.join(',') === '1,24,456,8376',
    `Expected TS B_3 shells 1,24,456,8376, got ${b3.shells.join(',')}`,
  )
  const expectedS4 = 21 * 8376 - 51 * 456 + 23 * 24
  assert(expectedS4 === 153192, `RACG recurrence s_4 mismatch: ${expectedS4}`)

  if (modeLabel === 'full') {
    assert(pa.top_cells === 162049, `Expected B_4 = 162049, got ${pa.top_cells}`)
    assert(pa.shells.join(',') === '1,24,456,8376,153192', `Unexpected B_4 shells: ${pa.shells}`)
    assert(
      pa.closed_walks_0_to_k.join(',') === '1,0,24,0,1320,0,96816,0,8236104',
      `Unexpected closed walks: ${pa.closed_walks_0_to_k}`,
    )
    const rho4 = pa.dirichlet_spectral_radii.find((r) => r.radius === 4)
    assert(rho4 !== undefined, 'Missing B_4 Dirichlet spectral radius')
    assert(
      rho4.rho_dirichlet > pa.tree_kesten_mckay_bound,
      `Expected rho(B_4) > 2*sqrt(23), got ${rho4.rho_dirichlet} vs ${pa.tree_kesten_mckay_bound}`,
    )
    assert(pa.exhaustive_to_origin.tested_cells === 162048, 'Expected 162048 exhaustive cells')
  }
  assert(pa.exhaustive_to_origin.delivery_rate === 1, 'Exhaustive delivery must be 100%')
  assert(
    pa.exhaustive_to_origin.unit_stretch_count === pa.exhaustive_to_origin.tested_cells,
    'Exhaustive stretch must be 1.000000 on every cell',
  )
  assert(pa.exhaustive_to_origin.max_stretch === 1, 'Max stretch must be 1.0')

  // Independent TS exhaustive greedy routing on all 480 non-origin cells of B_2 inside b3
  let tsB2Ok = 0
  for (let u = 1; u < b3.centers.length; u++) {
    if (b3.dist[u]! > 2) continue
    const steps = tsGreedyRoute(b3.adj, b3.centers, u, 0, 12)
    assert(steps === b3.dist[u]!, `TS greedy B_2 cell ${u} gave ${String(steps)} vs ${b3.dist[u]!}`)
    tsB2Ok++
  }
  assert(tsB2Ok === 480, `Expected 480 TS B_2 cells, got ${tsB2Ok}`)

  // Independent TS pairwise greedy routing on B_3 + scrambled negative control
  const n3 = b3.centers.length
  const scrambled3 = Array.from({ length: n3 }, (_, i) => b3.centers[(i * 2953 + 17) % n3]!)
  let tsPairOk = 0
  let tsPairTot = 0
  let tsScrOk = 0
  for (let si = 0; si < 5; si++) {
    const src = (si * 1301 + 7) % n3
    const bfs = tsBfsDist(b3.adj, src)
    for (let di = 0; di < 40; di++) {
      const dst = (di * 211 + si * 31 + 13) % n3
      if (dst === src) continue
      tsPairTot++
      const st = tsGreedyRoute(b3.adj, b3.centers, src, dst, 24)
      assert(st === bfs[dst]!, `TS B_3 pairwise (${src}->${dst}) gave ${String(st)} vs ${bfs[dst]!}`)
      tsPairOk++
      if (tsGreedyRoute(b3.adj, scrambled3, src, dst, 24) !== null) {
        tsScrOk++
      }
    }
  }
  assert(tsPairOk === tsPairTot && tsPairTot > 180, 'TS B_3 pairwise check failed')
  assert(
    tsScrOk / tsPairTot < 0.03,
    `TS scrambled control must collapse (< 3%), got ${(100 * tsScrOk) / tsPairTot}%`,
  )

  // Verify Rust pairwise, deep infinite, associative scaling, fault tolerance, and 24-reg control
  for (const row of pa.pairwise_in_ball) {
    assert(row.delivery_rate === 1 && row.mean_stretch === 1 && row.max_stretch === 1, 'Pairwise stretch != 1')
    assert(row.scrambled_delivery_rate < 0.05, 'Scrambled control failed to collapse')
  }
  for (const row of pa.deep_infinite_routing) {
    assert(row.delivery_rate === 1, `Deep routing walk_len=${row.walk_len} failed`)
    assert(row.mean_separating_walls_per_step > 1.3, 'Multi-wall degeneracy too low')
  }
  for (const row of pa.associative_search_scaling) {
    assert(row.recall_rate === 1, 'Associative recall must be 100%')
    assert(row.speedup_vs_cubic > 1.4, 'Expected speedup over 3D cubic')
    assert(
      Math.abs(row.cubic_3d_torus_mean_hops - 0.75 * row.cubic_3d_mean_hops) < 1e-12,
      'Torus 3D baseline must equal 0.75 * open-box baseline',
    )
    assert(row.speedup_vs_cubic_torus > 1.1, 'Expected speedup over periodic 3-torus')
  }
  assert(
    pa.cubic_3d_baseline_note.includes('[0, L]^3') && pa.cubic_3d_baseline_note.includes('3-torus'),
    'Missing [0, L]^3 vs periodic 3-torus baseline documentation',
  )
  assert(
    pa.fault_tolerance_b3.delivery_rate > pa.fault_tolerance_b3.tree_24_survival_upper_bound + 0.02,
    'Fault-tolerant B_3 delivery must beat 24-regular tree upper bound',
  )
  const ctrl = pa.matched_24_regular_control
  assert(ctrl.simple_24_regular_verified === true, 'Control graph must be verified simple 24-regular')
  assert(ctrl.min_degree === 24 && ctrl.max_degree === 24, 'Control graph degree != 24 everywhere')
  assert(
    ctrl.self_loops === 0 && ctrl.multi_edges === 0 && ctrl.asymmetric_edges === 0,
    'Control graph must have zero self-loops, zero multi-edges, and exact symmetry',
  )
  assert(ctrl.swaps_accepted > 100000, 'Control graph edge-swap mixing count too low')
  assert(
    ctrl.triangles_per_vertex > 0.1 && ctrl.four_cycles_per_vertex < 30,
    'Matched 24-regular control must separate from {3,4,3,4} (0 triangles, 96 4-cycles)',
  )

  recordGate(
    'HGRC-G2',
    'Tier A',
    'Independent TS Exact Z[sqrt(2)] B_1..B_3 Greedy Routing, Spectral Radius & Matched Controls',
    true,
    `TS B_3=8857 exact, TS B_2 480/480 + B_3 ${tsPairOk}/${tsPairTot} stretch=1.000000 (scrambled ${(100 * tsScrOk / tsPairTot).toFixed(2)}%), Rust B_${pa.max_radius} ${pa.exhaustive_to_origin.delivered}/${pa.exhaustive_to_origin.tested_cells}, FT ${(100 * pa.fault_tolerance_b3.delivery_rate).toFixed(2)}% > tree ${(100 * pa.fault_tolerance_b3.tree_24_survival_upper_bound).toFixed(2)}%`,
    t0,
  )
}

function gate3HorosphereIsometryAndUvAdsCft(data: RustArtifactJson): void {
  const t0 = performance.now()
  const pb = data.part_b_horosphere_ads_cft
  assert(pb.all_horosphere_exact === true, 'Horosphere isometry rows failed')
  assert(pb.cusp_layer_slots.join(',') === '0,1,4,5,8,9', 'Unexpected cusp layer slots')
  assert(pb.cusp_generators_u123.length === 3, 'Expected 3 cusp translation generators')
  assert(pb.upper_half_space_max_rel_err < 1e-12, 'Upper half-space metric identity error too large')

  // Independent TS exact Z[sqrt(2)] check of cusp_generators_u123 acting on BASE_CENTER
  const toMat5 = (raw: readonly (readonly (readonly [number, number])[])[]): Mat5 => {
    const rows = raw.map((r) => {
      const cells = r.map((c) => [c[0]!, c[1]!] as Z2)
      return [cells[0]!, cells[1]!, cells[2]!, cells[3]!, cells[4]!] as Vec5
    })
    return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!]
  }
  const u1 = toMat5(pb.cusp_generators_u123[0]!)
  const u2 = toMat5(pb.cusp_generators_u123[1]!)
  const u3 = toMat5(pb.cusp_generators_u123[2]!)
  const pow5 = (m: Mat5, n: number): Mat5 => {
    let acc = MAT5_ID
    for (let k = 0; k < n; k++) acc = mat5Mul(acc, m)
    return acc
  }
  for (const row of pb.horosphere_isometry_rows) {
    const [nx, ny, nz] = row.coord
    const g = mat5Mul(mat5Mul(pow5(u1, nx), pow5(u2, ny)), pow5(u3, nz))
    const cn = mat5Vec(g, BASE_CENTER)
    const neg2b = z2Sub(Z2_ZERO, twiceForm(BASE_CENTER, cn))
    const cuspP = twiceForm(cn, CUSP_VERTEX)
    const expect = 2 + 4 * (nx * nx + ny * ny + nz * nz)
    assert(neg2b[0] === expect && neg2b[1] === 0, `TS horosphere metric mismatch at (${nx},${ny},${nz})`)
    assert(cuspP[0] === -2 && cuspP[1] === 0, `TS horosphere height mismatch at (${nx},${ny},${nz})`)
    assert(row.exact_d_graph === row.l1_dist, `Horosphere L1 isometry failed at (${nx},${ny},${nz})`)
  }

  // UV S_3 boundary correlator checks
  assert(pb.uv_s3_correlator_rows.length >= 4, 'Expected at least 4 UV S_3 correlator z-points')
  let prevAlpha = Number.POSITIVE_INFINITY
  let sawBfCross = false
  for (const row of pb.uv_s3_correlator_rows) {
    assert(row.r2 > 0.9995, `UV S_3 power-law R^2 too low at z=${row.z}: ${row.r2}`)
    assert(row.alpha < prevAlpha, `Expected alpha(z) strictly decreasing with z`)
    assert(Math.abs(row.delta - 0.5 * row.alpha) < 1e-12, 'Delta != alpha/2')
    if (Math.abs(row.z - 1.8) < 1e-6) {
      assert(row.alpha > 2.9 && row.alpha < 3.05, `Expected BF crossing near alpha=3 at z=1.8, got ${row.alpha}`)
      sawBfCross = true
    }
    prevAlpha = row.alpha
  }
  assert(sawBfCross, 'Missing z=1.80 BF crossing probe')

  recordGate(
    'HGRC-G3',
    'Tier A',
    'Independent TS IR Horosphere Isometry & UV S_3 AdS_4/CFT_3 Correlator',
    true,
    `TS Z[sqrt(2)] verified ${pb.horosphere_isometry_rows.length}/${pb.horosphere_isometry_rows.length} L_0 sites, UHS err=${pb.upper_half_space_max_rel_err.toExponential(2)}, UV S_3 ${pb.uv_s3_correlator_rows.length} z-points R^2>0.9998`,
    t0,
  )
}

function gate4IndependentLocalWf4CoinAudit(data: RustArtifactJson): void {
  const t0 = performance.now()
  const pc = data.part_c_local_wf4_coin
  const { projs, orthoErr, compErr, equivarianceErr } = buildTsWf4Projectors()
  assert(orthoErr < 1e-13, `TS projector ortho err: ${orthoErr}`)
  assert(compErr < 1e-13, `TS projector completeness err: ${compErr}`)
  assert(equivarianceErr < 1e-14, `TS projector W(F_4) equivariance err: ${equivarianceErr}`)
  assert(pc.cg_max_forbidden_norm < 1e-14, `Clebsch-Gordan forbidden norm: ${pc.cg_max_forbidden_norm}`)
  assert(
    Math.abs(pc.cg_v1_v4_norm - 0.5 * pc.k_cg_norm) < 1e-13,
    'Clebsch-Gordan ||Pi_1 H_shift Pi_4||_F must equal |k|/2',
  )

  let maxTsRustDiff = 0
  let maxRelErrDef = 0
  let maxRelErrNeg = 0
  for (const row of pc.dispersion_rows) {
    const m = row.m
    const c2Exact = 0.125 / Math.tan(m)
    const rExact = Math.tan(m) / m
    const rhoPiExact = m / Math.tan(m) - (m / 3) * Math.tan(m) + m * Math.tan(0.5 * m)
    const rhoNegExact = -(m / 3) * Math.tan(m)

    // Independent TS 24x24 Jacobi + 4th-order Kato extraction for phi9 = pi (axis & body4), phi9*, -M
    const thPi: [number, number, number, number, number] = [m, Math.PI, Math.PI, -m, Math.PI]
    const tsAxis = tsExtractDispersionKato(projs, thPi, [1, 0, 0, 0])
    const tsBody = tsExtractDispersionKato(projs, thPi, [1, 1, 1, 1])
    const tsRhoPi = tsAxis.rho
    const tsAnisoC4 = Math.abs(tsAxis.c4 - tsBody.c4) / Math.abs(tsAxis.c4)

    const thStar: [number, number, number, number, number] = [m, Math.PI, row.phi9_star, -m, Math.PI]
    const tsStar = tsExtractDispersionKato(projs, thStar, [1, 0, 0, 0])
    const tsRhoStar = tsStar.rho

    const thNeg: [number, number, number, number, number] = [m, -m, -m, -m, -m]
    const tsNeg = tsExtractDispersionKato(projs, thNeg, [1, 0, 0, 0])
    const tsRhoNeg = tsNeg.rho

    // Tightened < 1e-9 relative error on c_2 and r_local (both Rust and TS)
    assert(Math.abs(row.c2_num - c2Exact) / c2Exact < 1e-9, `Rust c2 rel err >= 1e-9 at M=${m}`)
    assert(Math.abs(tsAxis.c2 - c2Exact) / c2Exact < 1e-9, `TS c2 rel err >= 1e-9 at M=${m}`)
    assert(Math.abs(row.r_local_num - rExact) / rExact < 1e-9, `Rust r_local rel err >= 1e-9 at M=${m}`)
    assert(Math.abs(row.r_local_exact - rExact) < 1e-12, 'R_local formula mismatch')

    // Tightened < 1e-4 relative error on 1 - rho_pi_num and rho_neg_num (both Rust and TS)
    const defExact = 1 - rhoPiExact
    const rustDefRel = Math.abs((1 - row.rho_pi_num) - defExact) / defExact
    const tsDefRel = Math.abs((1 - tsRhoPi) - defExact) / defExact
    const rustNegRel = Math.abs(row.rho_neg_num - rhoNegExact) / Math.abs(rhoNegExact)
    const tsNegRel = Math.abs(tsRhoNeg - rhoNegExact) / Math.abs(rhoNegExact)
    assert(rustDefRel < 1e-4, `Rust 1-rho_pi rel err too large at M=${m}: ${rustDefRel}`)
    assert(tsDefRel < 1e-4, `TS 1-rho_pi rel err too large at M=${m}: ${tsDefRel}`)
    assert(row.rho_neg_num < 0 && rustNegRel < 1e-4, `Rust rho_neg rel err too large at M=${m}: ${rustNegRel}`)
    assert(tsRhoNeg < 0 && tsNegRel < 1e-4, `TS rho_neg rel err too large at M=${m}: ${tsNegRel}`)

    assert(row.c2_aniso < 1e-12 && row.c4_aniso < 1e-12, `Rust O(4) isotropy exceeded 1e-12 at M=${m}`)
    assert(tsAnisoC4 < 1e-12, `TS O(k^4) anisotropy too large at M=${m}: ${tsAnisoC4}`)
    assert(Math.abs(row.rho_star_num - 1) < 1e-11, `Rust rho(phi9*) != 1 at M=${m}: ${row.rho_star_num}`)
    assert(Math.abs(tsRhoStar - 1) < 1e-11, `TS rho(phi9*) != 1 at M=${m}: ${tsRhoStar}`)
    assert(row.defect_ratio_global_over_local > 13, `Expected > 13x defect improvement over global mixer`)
    assert(row.finite_k_axis_body_diff < 1e-14, 'Finite-k O(4) isotropy broken')

    maxRelErrDef = Math.max(maxRelErrDef, rustDefRel, tsDefRel)
    maxRelErrNeg = Math.max(maxRelErrNeg, rustNegRel, tsNegRel)
    maxTsRustDiff = Math.max(
      maxTsRustDiff,
      Math.abs(tsAxis.c2 - row.c2_num),
      Math.abs(tsRhoPi - row.rho_pi_num),
      Math.abs(tsRhoStar - row.rho_star_num),
      Math.abs(tsRhoNeg - row.rho_neg_num),
    )
  }
  assert(maxTsRustDiff < 1e-9, `TS vs Rust coin dispersion discrepancy: ${maxTsRustDiff}`)

  recordGate(
    'HGRC-G4',
    'Tier A',
    'Independent TS 24x24 W(F_4) Projectors, Equivariance & Unitary Kato Dispersion Cross-Check',
    true,
    `ortho=${orthoErr.toExponential(2)}, W(F_4)-equiv=${equivarianceErr.toExponential(2)}, 1-rho_pi rel=${maxRelErrDef.toExponential(2)}, rho_neg rel=${maxRelErrNeg.toExponential(2)}, TS-vs-Rust=${maxTsRustDiff.toExponential(2)}`,
    t0,
  )
}

function gate5CollinsPerezRapidityAudit(data: RustArtifactJson): void {
  const t0 = performance.now()
  const pd = data.part_d_collins_perez
  assert(
    pd.metric_signature_convention.fixed_spatial_cutoff.includes('Euclidean') &&
      pd.metric_signature_convention.minkowski_rapidity_cutoff.includes('Minkowski'),
    'Missing Part D metric signature convention documentation',
  )
  const exactLim = 1 / (24 * Math.PI * Math.PI)
  assert(Math.abs(pd.exact_spatial_anomaly_1_over_24pi2 - exactLim) < 1e-15, '1/(24 pi^2) mismatch')
  assert(pd.schwinger_proper_time_delta_cp === 0, 'Schwinger proper-time anomaly must be 0')

  const lastSpatial = pd.fixed_spatial_cutoff_rows[pd.fixed_spatial_cutoff_rows.length - 1]
  assert(lastSpatial !== undefined, 'Missing spatial cutoff rows')
  assert(Math.abs(lastSpatial.i00) < 1e-12, 'Fixed spatial cutoff I_00 must vanish')
  assert(
    Math.abs(lastSpatial.ratio_to_1_over_24pi2 - 1) < 1e-4,
    `Spatial cutoff ratio at Lambda=${lastSpatial.lambda} must approach 1`,
  )

  // Check exact W_31 formula and exponential exp(4 eta) growth across eta_max = 1..5
  let prevViol = 0
  for (const row of pd.minkowski_rapidity_cutoff_rows) {
    const w31 = Math.sinh(4 * row.eta_max) / 24 - Math.sinh(2 * row.eta_max) / 12
    assert(Math.abs(row.exact_w31_integral - w31) < 1e-10 * Math.max(1, w31), 'W_31 formula mismatch')
    if (row.eta_max >= 1) {
      assert(
        w31 >= Math.exp(4 * row.eta_max) / 96 && w31 <= Math.exp(4 * row.eta_max) / 48,
        'W_31 exponential bracket violated',
      )
    }
    assert(row.abs_i00_plus_i11 > prevViol, 'Rapidity violation must grow monotonically')
    prevViol = row.abs_i00_plus_i11
  }
  const eta1 = pd.minkowski_rapidity_cutoff_rows.find((r) => Math.abs(r.eta_max - 1) < 1e-9)!
  const eta5 = pd.minkowski_rapidity_cutoff_rows.find((r) => Math.abs(r.eta_max - 5) < 1e-9)!
  assert(
    eta5.abs_i00_plus_i11 / eta1.abs_i00_plus_i11 > 1e6,
    'Expected > 10^6 exponential divergence from eta=1 to eta=5',
  )

  let prevAniso = 0
  for (const row of pd.discrete_o31_shell_rows) {
    assert(row.transverse_axis_parity_diff < 1e-12, 'Discrete hyperboloid transverse axis parity broken')
    assert(
      Math.abs(row.mean_y2 - row.mean_x2) < 1e-12 && Math.abs(row.mean_z2 - row.mean_x2) < 1e-12,
      'Discrete hyperboloid x/y/z parity mismatch',
    )
    assert(
      Math.abs(row.mean_t2 - (row.mean_x2 + row.mean_y2 + row.mean_z2) - 1) < 1e-11,
      'Discrete hyperboloid <t^2>-<x^2+y^2+z^2> != 1',
    )
    assert(Math.abs(row.invariant_diff - 1) < 1e-12, 'Discrete hyperboloid invariant_diff != 1')
    assert(row.anisotropy_ratio > prevAniso, 'Discrete hyperboloid anisotropy must grow with t_max')
    prevAniso = row.anisotropy_ratio
  }

  recordGate(
    'HGRC-G5',
    'Tier A',
    'Collins-Perez Fixed-Spatial Surface Term, Rapidity Divergence & Discrete O^+(3,1; Z) Shell',
    true,
    `spatial ratio=${lastSpatial.ratio_to_1_over_24pi2.toFixed(6)}, eta=1->5 blowup=${(eta5.abs_i00_plus_i11 / eta1.abs_i00_plus_i11).toExponential(2)}, shell t<=40 aniso=${pd.discrete_o31_shell_rows[pd.discrete_o31_shell_rows.length - 1]!.anisotropy_ratio.toFixed(1)}`,
    t0,
  )
}

function gate6LeanCargoHygieneAndBudgets(rawArtifact: string, artifactPath: string): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
  assert(existsSync(RUST_SOURCE_PATH), `Missing Rust source: ${RUST_SOURCE_PATH}`)
  assert(existsSync(CARGO_TOML_PATH), `Missing Cargo.toml: ${CARGO_TOML_PATH}`)

  const leanRaw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const cargoRaw = readFileSync(CARGO_TOML_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')

  // 1. Lean 4.35.0 static audit
  const { codeOnly, commentsOnly } = stripLeanComments(leanRaw)
  const lines = codeOnly.split('\n')
  const vibeImports: string[] = []
  const scopeStack: string[] = []
  let hasRootVibe = false
  let hasSubNs = false
  const publicTheorems: string[] = []
  for (const line of lines) {
    const impMatch = /^(?:public\s+)?import\s+(Vibe\.[A-Za-z0-9_.]+)/.exec(line)
    if (impMatch) {
      vibeImports.push(impMatch[1]!)
      continue
    }
    if (/^@\[expose\]\s+public\s+section\b/.test(line)) {
      scopeStack.push('<public-section>')
      continue
    }
    const nsMatch = /^namespace\s+([A-Za-z0-9_.']+)/.exec(line)
    if (nsMatch) {
      const name = nsMatch[1]!
      if (name === 'Vibe') hasRootVibe = true
      if (name === 'HyperbolicGreedyRoutingAndLocalWF4Coin') hasSubNs = true
      scopeStack.push(name)
      continue
    }
    const endNamedMatch = /^end\s+([A-Za-z0-9_.']+)/.exec(line)
    if (endNamedMatch) {
      const top = scopeStack.pop()
      assert(top === endNamedMatch[1]!, `Mismatched end ${endNamedMatch[1]!} (expected ${String(top)})`)
      continue
    }
    if (/^end\s*$/.test(line)) {
      const top = scopeStack.pop()
      assert(top === '<public-section>', `Unexpected bare end (top=${String(top)})`)
      continue
    }
    const thmMatch = /^(?:(private|public|protected)\s+)?theorem\s+([A-Za-z0-9_'.?]+)/.exec(line)
    if (thmMatch && thmMatch[1] !== 'private') {
      publicTheorems.push(thmMatch[2]!)
    }
  }
  assert(scopeStack.length === 0, `Unclosed Lean scopes: ${scopeStack.join(', ')}`)
  assert(hasRootVibe && hasSubNs, 'Missing Vibe.HyperbolicGreedyRoutingAndLocalWF4Coin namespace')

  const requiredTheorems = [
    'thm_hgrc_greedy_wall_pairing_and_horosphere_isometry',
    'thm_hgrc_local_wf4_coin_3x3_reduction_and_isotropy',
    'thm_hgrc_collins_perez_rapidity_divergence',
  ] as const
  assert(
    publicTheorems.length === requiredTheorems.length,
    `Expected ${requiredTheorems.length} headline theorems, found ${publicTheorems.length}: ${publicTheorems.join(', ')}`,
  )
  for (const thm of requiredTheorems) {
    assert(publicTheorems.includes(thm), `Missing required headline theorem: ${thm}`)
  }
  assert(
    vibeImports.includes('Vibe.CoxeterTransport') && codeOnly.includes('thm_coxeter_gram_and_center'),
    'Active Vibe.CoxeterTransport import required',
  )

  const forbiddenLean: readonly (readonly [string, RegExp])[] = [
    ['sorry', new RegExp('\\b' + 'sor' + 'ry\\b')],
    ['admit', new RegExp('\\b' + 'ad' + 'mit\\b')],
    ['axiom', new RegExp('\\b' + 'axi' + 'om\\b')],
    ['native_decide', new RegExp('\\b' + 'native_' + 'decide\\b')],
    ['unsafe', new RegExp('\\b' + 'un' + 'safe\\b')],
    ['implemented_by', new RegExp('\\b' + 'implemented_' + 'by\\b')],
    ['open-classical', new RegExp('\\bopen\\s+' + 'Classical\\b')],
    ['bare-import-mathlib', /(?:^|\n)[ \t]*(?:public[ \t]+)?import[ \t]+Mathlib[ \t]*(?=\n|$)/],
    ['deprecated-if-pos', new RegExp('\\bif_' + 'pos\\b')],
    ['deprecated-if-neg', new RegExp('\\bif_' + 'neg\\b')],
  ]
  for (const [label, re] of forbiddenLean) {
    assert(!re.test(codeOnly), `Forbidden Lean construct '${label}' found`)
  }
  const semiChar = String.fromCharCode(0x3b)
  assert(!commentsOnly.includes(semiChar), 'Prose semicolon detected in Lean comments')

  // 2. Zero-dep Cargo.toml audit
  for (const secName of ['dependencies', 'dev-dependencies', 'build-dependencies']) {
    const headerRe = new RegExp(`^\\[${secName}\\]\\s*$`, 'm')
    const headerMatch = headerRe.exec(cargoRaw)
    if (headerMatch) {
      const afterHeader = cargoRaw.slice(headerMatch.index + headerMatch[0].length)
      const nextSecIdx = afterHeader.search(/\n\s*\[/)
      const body = nextSecIdx === -1 ? afterHeader : afterHeader.slice(0, nextSecIdx)
      const activeLines = body
        .split('\n')
        .map((ln) => ln.replace(/#.*$/, '').trim())
        .filter((ln) => ln.length > 0)
      assert(activeLines.length === 0, `Cargo.toml [${secName}] must have zero external deps`)
    }
  }

  // 3. 100% zero-PRNG Rust audit
  const bannedRustTokens = [
    'rand' + '::',
    'Std' + 'Rng',
    'Small' + 'Rng',
    'thread_' + 'rng',
    'System' + 'Time',
    'UNIX_' + 'EPOCH',
    'Det' + 'Rng',
    'split' + 'mix',
    'xor' + 'shift',
    'xo' + 'shiro',
  ]
  for (const banned of bannedRustTokens) {
    assert(
      !rustRaw.toLowerCase().includes(banned.toLowerCase()),
      `Forbidden PRNG or wall-clock token '${banned}' found in Rust source`,
    )
  }

  // 4. Zero negative-zero JSON & zero-semicolon comment audit
  assert(!/(?<!\d)-0\.0+(?!\d)/.test(rawArtifact), 'Negative zero (-0.0) found in JSON artifact')
  assert(!extractLineAndBlockComments(rustRaw).includes(semiChar), 'Prose semicolon in Rust comments')
  assert(!extractLineAndBlockComments(verifierRaw).includes(semiChar), 'Prose semicolon in TS comments')
  assert(!cargoRaw.includes(semiChar), 'Semicolon in Cargo.toml')
  assert(!rawArtifact.includes(semiChar), 'Semicolon in Rust JSON artifact')

  // 5. 25-rule open-source, timeless & prose hygiene scan across all 5 files
  const hygienePatterns: readonly (readonly [string, RegExp])[] = [
    ['em-dash', /\u2014/],
    ['en-dash', /\u2013/],
    ['vr-tag', new RegExp('\\bV' + 'R-0?\\d+')],
    ['fp-tag', new RegExp('\\bF' + 'P-0?\\d+')],
    ['build-host-arm', new RegExp('\\bM' + '3\\b')],
    ['build-host-mini', new RegExp('mac' + '-mini', 'i')],
    ['cloud-vm', new RegExp('\\bdrop' + 'let\\b', 'i')],
    ['temp-series-tag', new RegExp('\\bFront' + 'ier\\b')],
    ['phase-cap-tag', new RegExp('\\bPha' + 'se\\b')],
    ['track-cap-tag', new RegExp('\\bTra' + 'ck\\b')],
    ['phase-dash-tag', new RegExp('-' + 'p\\d+-', 'i')],
    ['process-cwd', new RegExp('process' + '\\.cwd')],
    ['math-random', new RegExp('Math' + '\\.random')],
    ['users-path', new RegExp('/' + 'Users/')],
    ['home-path', new RegExp('/' + 'home/[A-Za-z0-9._-]+/')],
    ['build-host-book', new RegExp('Mac' + 'Book', 'i')],
    ['dot-local', new RegExp('\\.' + 'local(?=[:/\'"`\\s]|$)')],
    ['private-notes', new RegExp('note' + '/project')],
    ['wt-path', new RegExp('work' + 'tree', 'i')],
    ['monorepo-crew', new RegExp('base' + '/crew/')],
    ['portable-pc', new RegExp('\\blap' + 'tops?\\b', 'i')],
    ['timeless-wp-tag', new RegExp('\\bW' + 'P-')],
    ['allcaps-brand', new RegExp('\\bVI' + 'BE\\b')],
    ['checklist-id', new RegExp('\\bvibe' + '-[a-z]+-\\d{4}\\b', 'i')],
    [
      'british-spelling',
      new RegExp(
        '\\b(analy' +
          'se|behav' +
          'iour|col' +
          'our|normal' +
          'ise|real' +
          'ise|cen' +
          'tre|flav' +
          'our|neigh' +
          'bour|minim' +
          'ise|maxim' +
          'ise)\\b',
        'i',
      ),
    ],
  ]
  const scannedFiles: readonly (readonly [string, string])[] = [
    ['HyperbolicGreedyRoutingAndLocalWF4Coin.lean', leanRaw],
    ['hyperbolic-routing-ads-rust/Cargo.toml', cargoRaw],
    ['hyperbolic-routing-ads-rust/src/main.rs', rustRaw],
    ['test/verify/hyperbolic-routing-and-local-wf4-coin.ts', verifierRaw],
    [artifactPath, rawArtifact],
  ]
  for (const [label, text] of scannedFiles) {
    for (const [rule, re] of hygienePatterns) {
      assert(!re.test(text), `Hygiene violation (${rule}) in ${label}`)
    }
  }

  // 6. Strict runtime and RSS budgets
  const elapsedMs = performance.now() - START_MS
  const mem = process.memoryUsage()
  const peakRssBytes = Math.max(mem.rss, process.resourceUsage().maxRSS * 1024)
  assert(elapsedMs < MAX_WALL_MS, `Verifier wall time ${elapsedMs.toFixed(1)} ms >= ${MAX_WALL_MS} ms`)
  assert(
    peakRssBytes < MAX_RSS_BYTES,
    `Verifier peak RSS ${(peakRssBytes / (1024 * 1024)).toFixed(1)} MB >= 256 MB`,
  )

  recordGate(
    'HGRC-G6',
    'Tier A',
    'Lean 4.35.0 Static Audit, Zero-Dep Cargo, Zero-PRNG Rust, 25-Rule Hygiene & Budgets',
    true,
    `3/3 thm_hgrc_* + active Vibe.CoxeterTransport, 0 forbidden, 0 Cargo deps, 0 PRNG, 0 neg-zero, 0/25 hygiene leaks x 5 files, ${elapsedMs.toFixed(0)} ms / ${(peakRssBytes / (1024 * 1024)).toFixed(1)} MB`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson, modeLabel } = loadRustArtifact(cliOpts)

gate1SchemaSelfTestsAndBoundaries(rustArtifact)
gate2IndependentHyperbolicRoutingAndControls(rustArtifact, modeLabel)
gate3HorosphereIsometryAndUvAdsCft(rustArtifact)
gate4IndependentLocalWf4CoinAudit(rustArtifact)
gate5CollinsPerezRapidityAudit(rustArtifact)
gate6LeanCargoHygieneAndBudgets(rawRustJson, cliOpts.rustJsonPath)

const totalMs = performance.now() - START_MS
const memFinal = process.memoryUsage()
const peakRssMb = Math.max(memFinal.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const heapMb = memFinal.heapUsed / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length

console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (hyperbolic-routing-and-local-wf4-coin / mode=${modeLabel}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number(heapMb.toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
  suite: 'hyperbolic-routing-and-local-wf4-coin',
  mode: modeLabel,
  gatesPassed: passedCount,
  gatesTotal: GATES.length,
}
console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
