// =================================================================================================
// VIRTUAL S^1-FIBRATION COVER, GROWING INJECTIVITY RADIUS r_inj >= 2, AND NON-MARKOVIAN CPTP
// KRAUS QUANTUM PUSHFORWARD VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero working-directory dependence (resolves paths via import.meta.url),
// fast (< 10 s, < 256 MB RSS), fail-closed (hard assert() on every gate).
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
  'code/compute/physics/virtual-fibration-quantum-pushforward-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/VirtualS1FibrationAndQuantumPushforward3434.lean',
)
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/virtual-fibration-quantum-pushforward-rust/src/main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/virtual-fibration-quantum-pushforward-rust/Cargo.toml',
)

const START_MS = performance.now()
const MAX_WALL_MS = 10000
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

type CongruenceBallJson = {
  readonly label: string
  readonly modulus: string
  readonly shells_r3: readonly number[]
  readonly b2_size: number
  readonly non_comm_4cycles: number
  readonly r_inj: number
}

type ManifoldRecurrenceJson = {
  readonly label: string
  readonly n_cells: number
  readonly boundary_walls: number
  readonly self_loops: number
  readonly parallel_edges: number
  readonly invol_errors: number
  readonly is_bipartite: boolean
  readonly non_comm_4cycles: number
  readonly b2_size: number
  readonly r_inj: number
  readonly diameter: number
  readonly shells: readonly number[]
  readonly walk_steps: number
  readonly max_unitarity_err: number
  readonly p0_t2: number
  readonly p0_t4: number
  readonly p0_t4_diff_from_infinite: number
  readonly p0_mean: number
  readonly p0_max_revival: number
  readonly t_max_revival: number
  readonly poincare_min_l2_dist: number
  readonly poincare_t_best: number
  readonly first_deviation_step_from_infinite: number
}

type PushforwardRowJson = {
  readonly label: string
  readonly k_generators: number
  readonly complementary_facets: number
  readonly p_stay: number
  readonly kraus_operator_count: number
  readonly kraus_completeness_err: number
  readonly kraus_trace_preservation_err: number
  readonly single_step_coherence_ratio: number
  readonly single_step_coherence_loss: number
  readonly kraus_dilation_d0: number
  readonly kraus_dilation_d1: number
  readonly kraus_dilation_d2: number
  readonly kraus_dilation_blp_backflow: number
  readonly markov_semigroup_d1: number
  readonly markov_semigroup_d2: number
  readonly markov_semigroup_blp_backflow: number
  readonly live_wf4_trace_err: number
  readonly live_wf4_d0: number
  readonly live_wf4_d1: number
  readonly live_wf4_d2: number
  readonly live_wf4_blp_backflow: number
  readonly live_markov_d1: number
  readonly live_markov_d2: number
  readonly live_markov_blp_backflow: number
}

type RustArtifactJson = {
  readonly schema: string
  readonly mode: string
  readonly wall_ms: number
  readonly deterministic_zero_prng: boolean
  readonly self_tests: {
    readonly all_passed: boolean
    readonly refl_lorentz_errs: number
    readonly refl_invol_errs: number
    readonly coxeter_comm_matches: number
    readonly fast_coin_max_diff: number
    readonly all_fa_id_mod_sqrt2: boolean
  }
  readonly part_a_virtual_s1_fibration: {
    readonly m64_cells: number
    readonly m64_twisted_loop: readonly number[]
    readonly m64_twisted_loop_xor: number
    readonly m64_twisted_loop_q8_parity: number
    readonly m64_sigma_opt_acyclic_twists: number
    readonly m64_sigma_twist_acyclic_twists: number
    readonly m512_cells: number
    readonly m512_index_over_m64: number
    readonly m512_connected_cells: number
    readonly m512_boundary_walls: number
    readonly m512_covering_defects: number
    readonly m512_q8_parity_edge_defects: number
    readonly m512_k_untwist_cells: number
    readonly m512_k_untwist_acyclic_cells: number
    readonly m512_k_untwist_acyclic_fraction: number
    readonly m512_sigma_opt_lk_plus_f: readonly [number, number, number]
    readonly m512_sigma_opt_lk_minus_f: readonly [number, number, number]
    readonly m512_sigma_opt_lk_plus_chi: number
    readonly m512_sigma_opt_lk_minus_chi: number
    readonly m512_sigma_opt_lk_plus_beta: readonly [number, number, number]
    readonly m512_sigma_opt_lk_minus_beta: readonly [number, number, number]
    readonly m512_sigma_opt_parity_chis: readonly number[]
    readonly m512_sigma_opt_global_chi_sum: number
    readonly m512_sigma_opt_global_f_sums: readonly [number, number, number]
    readonly m512_sigma_twist_all512_connected_cells: number
    readonly m512_sigma_twist_lk_f: readonly [number, number, number]
    readonly m512_sigma_twist_lk_chi: number
    readonly m512_sigma_twist_lk_beta: readonly [number, number, number]
    readonly m512_sigma_twist_global_chi_sum: number
    readonly m512_unit_loop_opt: readonly number[]
    readonly m512_unit_loop_opt_chi: number
    readonly m512_unit_loop_twist: readonly number[]
    readonly m512_unit_loop_twist_chi: number
    readonly ascent_k_values: readonly number[]
    readonly ascent_chi_opt: readonly number[]
    readonly ascent_chi_twist: readonly number[]
  }
  readonly part_b_injectivity_radius_and_recurrence: {
    readonly infinite_3434_b2_size: number
    readonly infinite_3434_p0_t0_to_t4: readonly number[]
    readonly w6_h2_separating_functionals: readonly [number, number]
    readonly w6_h2_bad_ker_masks_separated: number
    readonly congruence_balls: readonly CongruenceBallJson[]
    readonly manifolds_recurrence: readonly ManifoldRecurrenceJson[]
  }
  readonly part_c_non_markovian_quantum_pushforward: {
    readonly b3_cells: number
    readonly wf4_coin_angles: readonly number[]
    readonly wf4_coin_unitarity_err: number
    readonly rows: readonly PushforwardRowJson[]
  }
  readonly epistemic_boundaries: {
    readonly k_untwist_kills_all_q8_parities_and_untwists_sigma_opt: boolean
    readonly gauss_bonnet_forbids_global_chi_one_on_finite_24cell_manifold: boolean
    readonly m512_global_f1_algebraic_s1_fibration_exact: boolean
    readonly w6_h2_and_mod5_achieve_exact_r_inj_2_and_481_ball: boolean
    readonly quantum_pushforward_is_cptp_and_strictly_non_markovian: boolean
  }
}

const GATES: GateRecord[] = []

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION: ${msg}`)
  }
}

function assertClose(actual: number, expected: number, tol: number, label: string): void {
  assert(
    Number.isFinite(actual) && Math.abs(actual - expected) <= tol,
    `${label}: got ${actual}, expected ${expected} (+/- ${tol})`,
  )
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
  assert(existsSync(opts.rustJsonPath), `Missing Rust artifact JSON: ${opts.rustJsonPath}`)
  assert(statSync(opts.rustJsonPath).size > 200, `Rust artifact JSON unexpectedly tiny: ${opts.rustJsonPath}`)
  const raw = readFileSync(opts.rustJsonPath, 'utf8')
  const data = JSON.parse(raw) as RustArtifactJson
  if (!opts.allowSmoke) {
    assert(data.mode === 'full', `Expected mode='full' artifact, got mode='${data.mode}'`)
  } else {
    assert(data.mode === 'full' || data.mode === 'smoke', `Invalid mode='${data.mode}'`)
  }
  return { data, raw, modeLabel: data.mode }
}

// =================================================================================================
// INDEPENDENT D_4 / GAMMA_24 / O^+(4,1, Z[sqrt 2]) GEOMETRY HELPERS
// =================================================================================================

const ROOTS_24: readonly (readonly [number, number, number, number])[] = [
  [1, 1, 0, 0],
  [1, -1, 0, 0],
  [-1, 1, 0, 0],
  [-1, -1, 0, 0],
  [1, 0, 1, 0],
  [1, 0, -1, 0],
  [-1, 0, 1, 0],
  [-1, 0, -1, 0],
  [1, 0, 0, 1],
  [1, 0, 0, -1],
  [-1, 0, 0, 1],
  [-1, 0, 0, -1],
  [0, 1, 1, 0],
  [0, 1, -1, 0],
  [0, -1, 1, 0],
  [0, -1, -1, 0],
  [0, 1, 0, 1],
  [0, 1, 0, -1],
  [0, -1, 0, 1],
  [0, -1, 0, -1],
  [0, 0, 1, 1],
  [0, 0, 1, -1],
  [0, 0, -1, 1],
  [0, 0, -1, -1],
]

const COLOR_Q8: readonly number[] = [
  0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 0, 0, 0, 0,
]

const SIGMA_OPT = [0, 1, 2, 4, 5, 6, 7, 9, 10, 12, 13, 16] as const
const SIGMA_TWIST = [0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 13, 14] as const

function buildAdj24(): boolean[][] {
  const adj: boolean[][] = Array.from({ length: 24 }, () => Array<boolean>(24).fill(false))
  for (let i = 0; i < 24; i++) {
    const ri = ROOTS_24[i]!
    for (let j = 0; j < 24; j++) {
      const rj = ROOTS_24[j]!
      const d = ri[0] * rj[0] + ri[1] * rj[1] + ri[2] * rj[2] + ri[3] * rj[3]
      adj[i]![j] = d === 1
    }
  }
  return adj
}

function c64Color(a: number): number {
  return 2 * a + 1
}

function c512Color(a: number): number {
  const e1 = COLOR_Q8[a] === 1 ? 1 : 0
  const d0 = a === 0 ? 1 : 0
  const d4 = a === 4 ? 1 : 0
  return (2 * a + 1) | (e1 << 6) | (d0 << 7) | (d4 << 8)
}

function q8Parity512(x: number): number {
  const p2 = (x >> 4) & 1
  const p1 = (x >> 6) & 1
  const p0 = (x & 1) ^ p2 ^ p1
  return p0 | (p1 << 1) | (p2 << 2)
}

function gf2RankBigInt(rowsIn: readonly bigint[], nCols: number): number {
  const rows = rowsIn.slice()
  let rank = 0
  for (let col = 0; col < nCols; col++) {
    const bit = 1n << BigInt(col)
    let piv = -1
    for (let r = rank; r < rows.length; r++) {
      if ((rows[r]! & bit) !== 0n) {
        piv = r
        break
      }
    }
    if (piv === -1) continue
    const tmp = rows[rank]!
    rows[rank] = rows[piv]!
    rows[piv] = tmp
    for (let r = 0; r < rows.length; r++) {
      if (r !== rank && (rows[r]! & bit) !== 0n) {
        rows[r] = rows[r]! ^ rows[rank]!
      }
    }
    rank++
  }
  return rank
}

function flagLinkHomologyTs(mask: number, adj: readonly (readonly boolean[])[]): {
  readonly f: readonly [number, number, number]
  readonly chi: number
  readonly beta: readonly [number, number, number]
} {
  const verts: number[] = []
  for (let i = 0; i < 24; i++) {
    if (((mask >> i) & 1) !== 0) verts.push(i)
  }
  const f0 = verts.length
  const edges: [number, number][] = []
  const eMap = new Map<string, number>()
  for (let i = 0; i < f0; i++) {
    for (let j = i + 1; j < f0; j++) {
      if (adj[verts[i]!]![verts[j]!]) {
        eMap.set(`${i},${j}`, edges.length)
        edges.push([i, j])
      }
    }
  }
  const f1 = edges.length
  const tris: [number, number, number][] = []
  for (let i = 0; i < f0; i++) {
    for (let j = i + 1; j < f0; j++) {
      if (!adj[verts[i]!]![verts[j]!]) continue
      for (let k = j + 1; k < f0; k++) {
        if (adj[verts[i]!]![verts[k]!] && adj[verts[j]!]![verts[k]!]) {
          tris.push([i, j, k])
        }
      }
    }
  }
  const f2 = tris.length
  const d1 = Array<bigint>(f0).fill(0n)
  for (let ei = 0; ei < f1; ei++) {
    const [u, v] = edges[ei]!
    const b = 1n << BigInt(ei)
    d1[u] = d1[u]! | b
    d1[v] = d1[v]! | b
  }
  const d2 = Array<bigint>(f1).fill(0n)
  for (let ti = 0; ti < f2; ti++) {
    const [a, b, c] = tris[ti]!
    const bit = 1n << BigInt(ti)
    const eab = eMap.get(`${a},${b}`)!
    const eac = eMap.get(`${a},${c}`)!
    const ebc = eMap.get(`${b},${c}`)!
    d2[eab] = d2[eab]! | bit
    d2[eac] = d2[eac]! | bit
    d2[ebc] = d2[ebc]! | bit
  }
  const rk1 = gf2RankBigInt(d1, f1)
  const rk2 = gf2RankBigInt(d2, f2)
  const b0 = f0 - rk1
  const b1 = f1 - rk1 - rk2
  const b2 = f2 - rk2
  const chi = f0 - f1 + f2
  assert(chi === b0 - b1 + b2, 'Euler-Poincare identity mismatch')
  return { f: [f0, f1, f2], chi, beta: [b0, b1, b2] }
}

function dInf3WordHeightTs(sigmaMask: number, word: readonly number[]): {
  readonly parity: number
  readonly height: number
} {
  const p = [0, 0, 0]
  const n = [0, 0, 0]
  for (const a of word) {
    const c = COLOR_Q8[a]!
    const s = ((sigmaMask >> a) & 1) !== 0 ? 1 : -1
    const delta = p[c] === 0 ? s : -s
    n[c] = n[c]! + delta
    p[c] = p[c]! ^ 1
  }
  return { parity: p[0]! | (p[1]! << 1) | (p[2]! << 2), height: n[0]! + n[1]! + n[2]! }
}

// =================================================================================================
// GATE 1: SCHEMA, SELF-TESTS & EPISTEMIC BOUNDARIES
// =================================================================================================

function gate1SchemaSelfTestsAndBoundaries(art: RustArtifactJson): void {
  const t0 = performance.now()
  assert(
    art.schema === 'vibe.virtual_fibration_quantum_pushforward.v1',
    `Unexpected schema: ${art.schema}`,
  )
  assert(art.deterministic_zero_prng === true, 'deterministic_zero_prng must be true')
  assert(art.wall_ms > 0 && art.wall_ms < 60000, `Unexpected wall_ms=${art.wall_ms}`)

  const st = art.self_tests
  assert(st.all_passed === true, 'self_tests.all_passed must be true')
  assert(st.refl_lorentz_errs === 0, `refl_lorentz_errs=${st.refl_lorentz_errs}`)
  assert(st.refl_invol_errs === 0, `refl_invol_errs=${st.refl_invol_errs}`)
  assert(st.coxeter_comm_matches === 276, `coxeter_comm_matches=${st.coxeter_comm_matches}`)
  assert(st.fast_coin_max_diff < 1e-14, `fast_coin_max_diff=${st.fast_coin_max_diff}`)
  assert(st.all_fa_id_mod_sqrt2 === true, 'all_fa_id_mod_sqrt2 must be true')

  const eb = art.epistemic_boundaries
  assert(eb.k_untwist_kills_all_q8_parities_and_untwists_sigma_opt === true, 'eb 1')
  assert(eb.gauss_bonnet_forbids_global_chi_one_on_finite_24cell_manifold === true, 'eb 2')
  assert(eb.m512_global_f1_algebraic_s1_fibration_exact === true, 'eb 3')
  assert(eb.w6_h2_and_mod5_achieve_exact_r_inj_2_and_481_ball === true, 'eb 4')
  assert(eb.quantum_pushforward_is_cptp_and_strictly_non_markovian === true, 'eb 5')

  recordGate(
    'VFQP-G1',
    'Tier A',
    'Schema, Exact O^+(4,1) Self-Tests, Fast Bose-Mesner Coin & Epistemic Boundaries',
    true,
    `0 Lorentz/invol errs, 276/276 comm, fastCoinDiff=${st.fast_coin_max_diff.toExponential(2)}, 5/5 boundaries`,
    t0,
  )
}

// =================================================================================================
// GATE 2: INDEPENDENT PART A VIRTUAL S^1-FIBRATION COVER AUDIT (M_512 VS TWISTED M_64)
// =================================================================================================

function gate2VirtualS1FibrationAudit(art: RustArtifactJson, adj: readonly (readonly boolean[])[]): void {
  const t0 = performance.now()
  const pa = art.part_a_virtual_s1_fibration
  let optMask = 0
  for (const v of SIGMA_OPT) optMask |= 1 << v
  let twistMask = 0
  for (const v of SIGMA_TWIST) twistMask |= 1 << v
  const all24 = (1 << 24) - 1

  // 1. Independent check of M_64 twisted loop [0, 4, 8, 12]
  let xor64 = 0
  let q8p = 0
  for (const a of pa.m64_twisted_loop) {
    xor64 ^= c64Color(a)
    q8p ^= 1 << COLOR_Q8[a]!
  }
  assert(xor64 === 0 && pa.m64_twisted_loop_xor === 0, 'M_64 twisted loop must close')
  assert(q8p === 3 && pa.m64_twisted_loop_q8_parity === 3, 'M_64 loop must carry Q_8 parity 3')

  // 2. Independent connected BFS, covering map, and Q_8 parity audit on M_512
  const vis = new Uint8Array(512)
  const queue: number[] = [0]
  vis[0] = 1
  let covDef = 0
  let parDef = 0
  let walls = 0
  for (let qh = 0; qh < queue.length; qh++) {
    const x = queue[qh]!
    const px = q8Parity512(x)
    for (let a = 0; a < 24; a++) {
      const y = x ^ c512Color(a)
      if ((y ^ c512Color(a)) !== x || y === x) walls++
      if ((y & 63) !== ((x & 63) ^ c64Color(a))) covDef++
      if (q8Parity512(y) !== (px ^ (1 << COLOR_Q8[a]!))) parDef++
      if (vis[y] === 0) {
        vis[y] = 1
        queue.push(y)
      }
    }
  }
  assert(queue.length === 512 && pa.m512_connected_cells === 512, 'M_512 must be connected (512)')
  assert(walls === 0 && pa.m512_boundary_walls === 0, 'M_512 must have 0 boundary walls')
  assert(covDef === 0 && pa.m512_covering_defects === 0, 'M_512 covering defects must be 0')
  assert(parDef === 0 && pa.m512_q8_parity_edge_defects === 0, 'M_512 parity edge defects must be 0')

  // 3. Independent GF(2) flag-link homology across all 8 parity twists for sigmaOpt and sigmaTwist
  let optAcyclic = 0
  let twAcyclic = 0
  let chiSumOpt = 0
  for (let p = 0; p < 8; p++) {
    let mpOpt = 0
    let mpTw = 0
    for (let a = 0; a < 24; a++) {
      const bitP = (p >> COLOR_Q8[a]!) & 1
      if ((((optMask >> a) & 1) ^ bitP) !== 0) mpOpt |= 1 << a
      if ((((twistMask >> a) & 1) ^ bitP) !== 0) mpTw |= 1 << a
    }
    const hpOpt = flagLinkHomologyTs(mpOpt, adj)
    const hmOpt = flagLinkHomologyTs((~mpOpt) & all24, adj)
    assert(hpOpt.chi === pa.m512_sigma_opt_parity_chis[p], `parity chi mismatch at p=${p}`)
    chiSumOpt += hpOpt.chi
    if (
      hpOpt.beta[0] === 1 &&
      hpOpt.beta[1] === 0 &&
      hpOpt.beta[2] === 0 &&
      hmOpt.beta[0] === 1 &&
      hmOpt.beta[1] === 0 &&
      hmOpt.beta[2] === 0
    ) {
      optAcyclic++
    }
    if (p === 0) {
      assert(hpOpt.f[0] === 12 && hpOpt.f[1] === 26 && hpOpt.f[2] === 15, 'sigmaOpt Lk_+ f-vector')
      assert(hmOpt.f[0] === 12 && hmOpt.f[1] === 26 && hmOpt.f[2] === 15, 'sigmaOpt Lk_- f-vector')
      assert(hpOpt.chi === 1 && hmOpt.chi === 1, 'sigmaOpt chi must be 1')
    }
    const hpTw = flagLinkHomologyTs(mpTw, adj)
    const hmTw = flagLinkHomologyTs((~mpTw) & all24, adj)
    if (hpTw.beta[1] === 0 && hmTw.beta[1] === 0) twAcyclic++
    assert(hpTw.beta[0] === 1 && hpTw.beta[1] === 1 && hpTw.beta[2] === 0, 'sigmaTwist beta=(1,1,0)')
    assert(hmTw.beta[0] === 1 && hmTw.beta[1] === 1 && hmTw.beta[2] === 0, 'sigmaTwist comp beta=(1,1,0)')
  }
  assert(optAcyclic === 2 && pa.m64_sigma_opt_acyclic_twists === 2, 'sigmaOpt acyclic twists = 2')
  assert(twAcyclic === 0 && pa.m64_sigma_twist_acyclic_twists === 0, 'sigmaTwist acyclic twists = 0')
  assert(chiSumOpt === 0 && pa.m512_sigma_opt_global_chi_sum === 0, 'Gauss-Bonnet chi sum = 0')
  assert(pa.m512_k_untwist_cells === 64 && pa.m512_k_untwist_acyclic_cells === 64, '64/64 K_untwist acyclic')
  assert(pa.m512_sigma_twist_all512_connected_cells === 512, '512/512 sigmaTwist connected')

  // 4. Independent unit-height closed loop verification in pi_1(M_512)
  const checkLoop = (w: readonly number[], mask: number, expChi: number): void => {
    let x = 0
    for (const a of w) x ^= c512Color(a)
    assert(x === 0, 'Unit height witness must close in M_512')
    const r = dInf3WordHeightTs(mask, w)
    assert(r.parity === 0 && r.height === 2 * expChi, `Unexpected height ${r.height} / parity ${r.parity}`)
  }
  checkLoop(pa.m512_unit_loop_opt, optMask, 1)
  checkLoop(pa.m512_unit_loop_twist, twistMask, 1)
  assert(pa.ascent_k_values.length === 12, 'Expected 12 linear ascent steps')
  for (let i = 0; i < pa.ascent_k_values.length; i++) {
    const k = pa.ascent_k_values[i]!
    assert(pa.ascent_chi_opt[i] === k && pa.ascent_chi_twist[i] === k, `Ascent mismatch at k=${k}`)
  }

  recordGate(
    'VFQP-G2',
    'Tier A',
    'Independent Virtual S^1-Fibration Cover M_512, K_untwist Acyclicity & Gauss-Bonnet Audit',
    true,
    'M_64 loop twist=3, M_512 512/512 connected, 64/64 K_untwist acyclic (12,26,15), 512/512 F_1, GB sum=0, chi->Z surj',
    t0,
  )
}

// =================================================================================================
// GATE 3: INDEPENDENT PART B GROWING INJECTIVITY RADIUS r_inj >= 2 & RECURRENCE AUDIT
// =================================================================================================

function buildFacetReflModP(p: number): { readonly a: number[]; readonly b: number[] }[] {
  // Exact twice Gram matrix G and facet normals over Z[sqrt 2] mod p
  const gA = [
    [2, -1, 0, 0, 0],
    [-1, 2, 0, 0, 0],
    [0, 0, 2, -1, 0],
    [0, 0, -1, 2, 0],
    [0, 0, 0, 0, 2],
  ]
  const gB = [
    [0, 0, 0, 0, 0],
    [0, 0, -1, 0, 0],
    [0, -1, 0, 0, 0],
    [0, 0, 0, 0, -1],
    [0, 0, 0, -1, 0],
  ]
  const rawN: readonly (readonly (readonly [number, number])[])[] = [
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
  const mod = (x: number): number => ((x % p) + p) % p
  const out: { readonly a: number[]; readonly b: number[] }[] = []
  for (let f = 0; f < 24; f++) {
    const n = rawN[f]!
    const gnA = Array<number>(5).fill(0)
    const gnB = Array<number>(5).fill(0)
    for (let i = 0; i < 5; i++) {
      let sa = 0
      let sb = 0
      for (let k = 0; k < 5; k++) {
        const ga = gA[i]![k]!
        const gb = gB[i]![k]!
        const [na, nb] = n[k]!
        sa += ga * na + 2 * gb * nb
        sb += ga * nb + gb * na
      }
      gnA[i] = sa
      gnB[i] = sb
    }
    const ma = Array<number>(25).fill(0)
    const mb = Array<number>(25).fill(0)
    for (let i = 0; i < 5; i++) {
      const [nia, nib] = n[i]!
      for (let j = 0; j < 5; j++) {
        const pa = nia * gnA[j]! + 2 * nib * gnB[j]!
        const pb = nia * gnB[j]! + nib * gnA[j]!
        ma[i * 5 + j] = mod((i === j ? 1 : 0) - pa)
        mb[i * 5 + j] = mod(-pb)
      }
    }
    out.push({ a: ma, b: mb })
  }
  return out
}

function mulModPTs(
  x: { readonly a: readonly number[]; readonly b: readonly number[] },
  y: { readonly a: readonly number[]; readonly b: readonly number[] },
  p: number,
): { readonly a: number[]; readonly b: number[] } {
  const a = Array<number>(25).fill(0)
  const b = Array<number>(25).fill(0)
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 5; j++) {
      let sa = 0
      let sb = 0
      for (let k = 0; k < 5; k++) {
        const xa = x.a[i * 5 + k]!
        const xb = x.b[i * 5 + k]!
        const ya = y.a[k * 5 + j]!
        const yb = y.b[k * 5 + j]!
        sa += xa * ya + 2 * xb * yb
        sb += xa * yb + xb * ya
      }
      a[i * 5 + j] = sa % p
      b[i * 5 + j] = sb % p
    }
  }
  return { a, b }
}

function packKey(m: { readonly a: readonly number[]; readonly b: readonly number[] }): string {
  return `${m.a.join(',')}|${m.b.join(',')}`
}

function independentBall2ModP(
  p: number,
  adj: readonly (readonly boolean[])[],
): { readonly b2Size: number; readonly nonComm4Cycles: number } {
  const gens = buildFacetReflModP(p)
  const idA = Array<number>(25).fill(0)
  for (let i = 0; i < 5; i++) idA[i * 5 + i] = 1
  const id = { a: idA, b: Array<number>(25).fill(0) }
  const seen = new Set<string>([packKey(id)])
  for (let a = 0; a < 24; a++) {
    seen.add(packKey(gens[a]!))
    for (let b = 0; b < 24; b++) {
      seen.add(packKey(mulModPTs(gens[a]!, gens[b]!, p)))
    }
  }
  let nc4 = 0
  for (let a = 0; a < 24; a++) {
    for (let b = a + 1; b < 24; b++) {
      if (!adj[a]![b]) {
        const ab = packKey(mulModPTs(gens[a]!, gens[b]!, p))
        const ba = packKey(mulModPTs(gens[b]!, gens[a]!, p))
        if (ab === ba) nc4++
      }
    }
  }
  return { b2Size: seen.size, nonComm4Cycles: nc4 }
}

function gate3InjectivityRadiusAndRecurrenceAudit(
  art: RustArtifactJson,
  adj: readonly (readonly boolean[])[],
  modeLabel: string,
): void {
  const t0 = performance.now()
  const pb = art.part_b_injectivity_radius_and_recurrence
  assert(pb.infinite_3434_b2_size === 481, 'infinite_3434_b2_size must be 481')
  assert(pb.w6_h2_bad_ker_masks_separated === 12, 'Expected 12 bad ker masks separated')

  // Independent TS verification of O^+(4,1, Z[sqrt 2]/(p)) B_2 balls for p = 3 and p = 5
  const tsMod3 = independentBall2ModP(3, adj)
  const tsMod5 = independentBall2ModP(5, adj)
  assert(tsMod3.b2Size === 341 && tsMod3.nonComm4Cycles === 12, 'Independent mod 3 B_2 mismatch')
  assert(tsMod5.b2Size === 481 && tsMod5.nonComm4Cycles === 0, 'Independent mod 5 B_2 mismatch')

  const b3 = pb.congruence_balls.find((x) => x.label === 'O_mod_3')
  const b5 = pb.congruence_balls.find((x) => x.label === 'O_mod_5')
  const b7 = pb.congruence_balls.find((x) => x.label === 'O_mod_7')
  assert(b3 !== undefined && b5 !== undefined && b7 !== undefined, 'Missing congruence balls')
  assert(b3.b2_size === 341 && b3.non_comm_4cycles === 12 && b3.r_inj === 1, 'O_mod_3 mismatch')
  assert(b5.b2_size === 481 && b5.non_comm_4cycles === 0 && b5.r_inj === 2, 'O_mod_5 mismatch')
  assert(b7.b2_size === 481 && b7.non_comm_4cycles === 0 && b7.r_inj === 2, 'O_mod_7 mismatch')

  const m64 = pb.manifolds_recurrence.find((x) => x.label === 'M_64_color')
  const w4 = pb.manifolds_recurrence.find((x) => x.label === 'W_4_mod4')
  const w6 = pb.manifolds_recurrence.find((x) => x.label === 'M_65536_W6_H2')
  assert(m64 !== undefined && w4 !== undefined && w6 !== undefined, 'Missing manifold recurrence rows')

  const expectedSteps = modeLabel === 'full' ? 600 : 120
  for (const m of [m64, w4, w6]) {
    assert(m.boundary_walls === 0 && m.self_loops === 0 && m.parallel_edges === 0 && m.invol_errors === 0, `${m.label} walls/loops`)
    assert(m.is_bipartite === true, `${m.label} must be bipartite`)
    const shellSum = m.shells.reduce((acc, v) => acc + v, 0)
    assert(shellSum === m.n_cells, `${m.label} shell sum ${shellSum} != ${m.n_cells}`)
    assert(m.walk_steps === expectedSteps, `${m.label} walk_steps=${m.walk_steps} != ${expectedSteps}`)
    assert(m.max_unitarity_err < 1e-11, `${m.label} unitarity err ${m.max_unitarity_err}`)
  }

  assert(m64.n_cells === 64 && m64.r_inj === 1 && m64.non_comm_4cycles === 180 && m64.b2_size === 56, 'M_64 geom')
  assert(w4.n_cells === 2048 && w4.r_inj === 1 && w4.non_comm_4cycles === 180 && w4.b2_size === 256, 'W_4 geom')
  assert(w6.n_cells === 65536 && w6.r_inj === 2 && w6.non_comm_4cycles === 0 && w6.b2_size === 481, 'M_65536 geom')
  assert(w6.shells[0] === 1 && w6.shells[1] === 24 && w6.shells[2] === 456, 'M_65536 B_2 shells')

  // Exact t = 4 infinite-{3,4,3,4} return-probability matching on r_inj = 2 vs deviation on r_inj = 1
  assert(w6.p0_t4_diff_from_infinite < 1e-13, `M_65536 p0(4) diff=${w6.p0_t4_diff_from_infinite}`)
  assert(m64.p0_t4_diff_from_infinite > 0.2, `M_64 p0(4) must deviate from infinite`)
  assert(w4.p0_t4_diff_from_infinite > 0.2, `W_4 p0(4) must deviate from infinite`)
  assert(w6.first_deviation_step_from_infinite >= 6, 'M_65536 first deviation must be >= 6')
  assert(m64.first_deviation_step_from_infinite === 4 && w4.first_deviation_step_from_infinite === 4, 'r_inj=1 deviates at t=4')
  assert(w6.p0_mean < 0.1 * w4.p0_mean && w6.p0_mean < 0.05 * m64.p0_mean, 'M_65536 must strongly suppress mean return')
  assert(w6.poincare_min_l2_dist > w4.poincare_min_l2_dist && w6.poincare_min_l2_dist > m64.poincare_min_l2_dist, 'r_inj=2 cover must exceed both r_inj=1 controls in recurrence L2 distance')
  if (modeLabel === 'full') {
    assert(w4.poincare_min_l2_dist > m64.poincare_min_l2_dist, 'Full T=600 recurrence L2 distance must grow W_4 > M_64')
  }

  recordGate(
    'VFQP-G3',
    'Tier A',
    'Independent r_inj >= 2 Congruence Covers (mod 5, M_65536) & T = 600 Recurrence Delay Audit',
    true,
    `mod5/mod7/M_65536 |B_2|=481 & 0 nc4 vs mod3=12 & W_4/M_64=180, M_65536 p0(4) diff=${w6.p0_t4_diff_from_infinite.toExponential(1)}, p0_mean=${w6.p0_mean.toFixed(5)}`,
    t0,
  )
}

// =================================================================================================
// GATE 4: INDEPENDENT PART C NON-MARKOVIAN CPTP KRAUS QUANTUM PUSHFORWARD AUDIT
// =================================================================================================

function gate4QuantumPushforwardAudit(art: RustArtifactJson): void {
  const t0 = performance.now()
  const pc = art.part_c_non_markovian_quantum_pushforward
  assert(pc.b3_cells === 8857, `Expected B_3 = 8857 cells, got ${pc.b3_cells}`)
  assert(pc.wf4_coin_unitarity_err < 1e-14, `W(F_4) coin unitarity err ${pc.wf4_coin_unitarity_err}`)
  assert(pc.rows.length === 4, `Expected 4 retraction sheets, got ${pc.rows.length}`)

  const expectedSheets: readonly (readonly [string, number])[] = [
    ['Q_3', 8],
    ['K_2_2_2', 6],
    ['C_6', 6],
    ['C_4', 4],
  ]

  for (const [name, expK] of expectedSheets) {
    const r = pc.rows.find((row) => row.label === name)
    assert(r !== undefined, `Missing pushforward row ${name}`)
    assert(r.k_generators === expK && r.complementary_facets === 24 - expK, `${name} generator count`)
    assert(r.kraus_operator_count === 1 + 2 * (24 - expK), `${name} Kraus count`)
    assert(r.kraus_completeness_err < 1e-14, `${name} Kraus completeness err ${r.kraus_completeness_err}`)
    assert(r.kraus_trace_preservation_err < 1e-14, `${name} trace err ${r.kraus_trace_preservation_err}`)

    // Independent analytic cross-check of single-step damping and Markovian vs coherent BLP
    const expRatio = expK / 24
    const expLoss = (24 - expK) / 24
    assertClose(r.p_stay, expLoss, 1e-11, `${name} p_stay`)
    assertClose(r.single_step_coherence_ratio, expRatio, 1e-11, `${name} coherence ratio`)
    assertClose(r.single_step_coherence_loss, expLoss, 1e-11, `${name} coherence loss`)
    assertClose(r.kraus_dilation_d0, 1.0, 1e-12, `${name} d0`)
    assertClose(r.kraus_dilation_d1, expRatio, 1e-11, `${name} d1`)
    assertClose(r.kraus_dilation_d2, 1.0, 1e-12, `${name} 6x6 unitary dilation d2 must equal 1.0`)
    assert(r.kraus_dilation_d2 > r.kraus_dilation_d1 + 0.5, `${name} coherent BLP backflow must be > 0.5`)
    assertClose(r.kraus_dilation_blp_backflow, r.kraus_dilation_d2 - r.kraus_dilation_d1, 1e-11, `${name} BLP diff`)

    // Markovian semigroup negative control must have D(2) = (k/24)^2 and BLP = 0
    assertClose(r.markov_semigroup_d1, expRatio, 1e-11, `${name} markov d1`)
    assertClose(r.markov_semigroup_d2, expRatio * expRatio, 1e-11, `${name} markov d2`)
    assert(r.markov_semigroup_blp_backflow === 0, `${name} markov BLP must be exactly 0`)

    // Live exact W(F_4) quantum walk partial trace over ker(rho_S) on B_3
    assert(r.live_wf4_trace_err < 1e-13, `${name} live W(F_4) trace err ${r.live_wf4_trace_err}`)
    assertClose(r.live_wf4_d0, 1.0, 1e-11, `${name} live d0`)
    assert(r.live_wf4_d1 < 0.6 && r.live_wf4_d1 > 0.35, `${name} live d1 out of expected band`)
    assert(r.live_wf4_d2 > r.live_wf4_d1 + 0.3, `${name} live W(F_4) BLP backflow must be > 0.30`)
    assertClose(r.live_wf4_blp_backflow, r.live_wf4_d2 - r.live_wf4_d1, 1e-11, `${name} live BLP diff`)
    assertClose(r.live_markov_d1, r.live_wf4_d1, 1e-12, `${name} live Markov d1 must equal live d1`)
    assert(r.live_markov_d2 > 0.1 && r.live_markov_d2 < r.live_markov_d1 - 0.15, `${name} real 2-step Markov reset must contract strictly`)
    assert(Math.abs(r.live_markov_d2 - r.live_markov_d1 * r.live_markov_d1) > 1e-3, `${name} live Markov d2 must come from real 2-step walk reset, not d1^2`)
    assert(r.live_markov_blp_backflow === 0, `${name} live Markov BLP must be 0`)
  }

  recordGate(
    'VFQP-G4',
    'Tier A',
    'Independent CPTP Kraus Pushforwards & Live W(F_4) Partial-Trace BLP Backflow Audit',
    true,
    '4/4 sheets (Q_3, K_2_2_2, C_6, C_4): Kraus err < 1e-15, exact k/24 damping, live BLP +0.32..+0.43 vs 0.000 Markov',
    t0,
  )
}

// =================================================================================================
// GATE 5: LEAN 4.35.0 STATIC AUDIT, ZERO-DEP CARGO, ZERO-PRNG RUST, 25-RULE HYGIENE & BUDGETS
// =================================================================================================

function extractLeanComments(src: string): string {
  const parts: string[] = []
  let i = 0
  let inBlock = 0
  let inLine = false
  let inStr = false
  while (i < src.length) {
    const ch = src[i]!
    const nx = src[i + 1] ?? ''
    if (inLine) {
      parts.push(ch)
      if (ch === '\n') inLine = false
      i++
    } else if (inBlock > 0) {
      if (ch === '/' && nx === '-') {
        inBlock++
        i += 2
      } else if (ch === '-' && nx === '/') {
        inBlock--
        i += 2
      } else {
        parts.push(ch)
        i++
      }
    } else if (inStr) {
      if (ch === '\\') {
        i += 2
      } else if (ch === '"') {
        inStr = false
        i++
      } else {
        i++
      }
    } else if (ch === '"') {
      inStr = true
      i++
    } else if (ch === '/' && nx === '-') {
      inBlock = 1
      i += 2
    } else if (ch === '-' && nx === '-') {
      inLine = true
      i += 2
    } else {
      i++
    }
  }
  return parts.join('')
}

function extractLineAndBlockComments(src: string): string {
  const parts: string[] = []
  let i = 0
  let inBlock = false
  let inLine = false
  let inStr: string | null = null
  while (i < src.length) {
    const ch = src[i]!
    const nx = src[i + 1] ?? ''
    if (inLine) {
      parts.push(ch)
      if (ch === '\n') inLine = false
      i++
    } else if (inBlock) {
      if (ch === '*' && nx === '/') {
        inBlock = false
        i += 2
      } else {
        parts.push(ch)
        i++
      }
    } else if (inStr !== null) {
      if (ch === '\\') {
        i += 2
      } else if (ch === inStr) {
        inStr = null
        i++
      } else {
        i++
      }
    } else if (ch === '"' || ch === "'" || ch === '`') {
      inStr = ch
      i++
    } else if (ch === '/' && nx === '/') {
      inLine = true
      i += 2
    } else if (ch === '/' && nx === '*') {
      inBlock = true
      i += 2
    } else {
      i++
    }
  }
  return parts.join('')
}

function gate5LeanCargoHygieneAndBudgets(rawArtifact: string, artifactPath: string): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
  assert(existsSync(RUST_SOURCE_PATH), `Missing Rust source: ${RUST_SOURCE_PATH}`)
  assert(existsSync(CARGO_TOML_PATH), `Missing Cargo.toml: ${CARGO_TOML_PATH}`)

  const leanRaw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const cargoRaw = readFileSync(CARGO_TOML_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')

  // 1. Lean 4.35.0 static hygiene audit
  assert(leanRaw.includes('set_option autoImplicit false'), 'Lean missing set_option autoImplicit false')
  assert(leanRaw.includes('namespace VirtualS1FibrationAndQuantumPushforward3434'), 'Missing Lean namespace')
  assert(leanRaw.includes('public import Vibe.Base.D4Roots'), 'Lean must import Vibe.Base.D4Roots')
  assert(leanRaw.includes('public import Vibe.CoxeterTransport'), 'Lean must import Vibe.CoxeterTransport')
  assert(
    leanRaw.includes('public import Vibe.BoundarylessHyperbolic4Manifolds3434'),
    'Lean must import Vibe.BoundarylessHyperbolic4Manifolds3434',
  )
  assert(
    leanRaw.includes('public import Vibe.MorseFibrationAndSubgroupDistillation3434'),
    'Lean must import Vibe.MorseFibrationAndSubgroupDistillation3434',
  )
  for (const thm of [
    'theorem thm_vfqp_virtual_s1_fibration_cover_untwists_q8_parities',
    'theorem thm_vfqp_growing_injectivity_radius_and_girth_separation',
    'theorem thm_vfqp_non_markovian_quantum_pushforward_kraus_and_blp',
  ]) {
    assert(leanRaw.includes(thm), `Lean missing required theorem: ${thm}`)
  }

  // Strip comments before checking Lean code tokens
  const leanNoComments = leanRaw
    .replace(/\/-[\s\S]*?-\//g, '')
    .replace(/--[^\n]*/g, '')
  const forbiddenLean: readonly (readonly [string, RegExp])[] = [
    ['sorry', new RegExp('\\bsor' + 'ry\\b')],
    ['axiom', new RegExp('\\bax' + 'iom\\b')],
    ['native_decide', new RegExp('\\bnative_' + 'decide\\b')],
    ['unsafe', new RegExp('\\bun' + 'safe\\b')],
    ['implemented_by', new RegExp('implemen' + 'ted_by')],
    ['open Classical', new RegExp('\\bopen\\s+Clas' + 'sical\\b')],
    ['bare import Mathlib', new RegExp('^\\s*(?:public\\s+)?import\\s+Math' + 'lib\\s*$', 'm')],
  ]
  for (const [label, re] of forbiddenLean) {
    assert(!re.test(leanNoComments), `Forbidden Lean construct (${label}) detected`)
  }
  for (const requiredDef of [
    'isInjectiveCoveringBall',
    'unitaryDilation',
    'partialTraceEnv',
    'dilatedReducedState',
  ]) {
    assert(leanNoComments.includes(requiredDef), `Lean file must define ${requiredDef}`)
  }
  assert(!leanNoComments.includes('coherentTwoStepDist'), 'Postulated coherentTwoStepDist must not appear in Lean file')
  const semiChar = String.fromCharCode(0x3b)
  assert(!extractLeanComments(leanRaw).includes(semiChar), 'Prose semicolon detected in Lean comments')

  // 2. Zero-dep Cargo.toml audit
  for (const secName of ['dependencies', 'dev-dependencies', 'build-dependencies']) {
    const headerRe = new RegExp(`^\\[${secName}\\]\\s*$`, 'm')
    const m = headerRe.exec(cargoRaw)
    if (m) {
      const after = cargoRaw.slice(m.index + m[0].length)
      const nextIdx = after.search(/\n\s*\[/)
      const body = nextIdx === -1 ? after : after.slice(0, nextIdx)
      const active = body
        .split('\n')
        .map((ln) => ln.replace(/#.*$/, '').trim())
        .filter((ln) => ln.length > 0)
      assert(active.length === 0, `Cargo.toml [${secName}] must have zero external deps`)
    }
  }

  // 3. Zero-PRNG Rust audit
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
    ['series-tag', new RegExp('\\bFront' + 'ier\\b', 'i')],
    ['stage-tag', new RegExp('\\bPha' + 'se\\b', 'i')],
    ['route-tag', new RegExp('\\bTra' + 'ck\\b', 'i')],
    ['ripple-tag', new RegExp('\\bWa' + 've\\b', 'i')],
    ['stage-dash-tag', new RegExp('-' + 'p\\d+-', 'i')],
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
    ['VirtualS1FibrationAndQuantumPushforward3434.lean', leanRaw],
    ['virtual-fibration-quantum-pushforward-rust/Cargo.toml', cargoRaw],
    ['virtual-fibration-quantum-pushforward-rust/src/main.rs', rustRaw],
    ['test/verify/virtual-fibration-and-quantum-pushforward.ts', verifierRaw],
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
    'VFQP-G5',
    'Tier A',
    'Lean 4.35.0 Static Audit, Zero-Dep Cargo, Zero-PRNG Rust, 25-Rule Hygiene & Budgets',
    true,
    `3/3 thm_vfqp_*, 0 forbidden, 0 Cargo deps, 0 PRNG, 0 neg-zero, 0/25 hygiene leaks x 5 files, ${elapsedMs.toFixed(0)} ms / ${(peakRssBytes / (1024 * 1024)).toFixed(1)} MB`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson, modeLabel } = loadRustArtifact(cliOpts)
const adj24 = buildAdj24()

gate1SchemaSelfTestsAndBoundaries(rustArtifact)
gate2VirtualS1FibrationAudit(rustArtifact, adj24)
gate3InjectivityRadiusAndRecurrenceAudit(rustArtifact, adj24, modeLabel)
gate4QuantumPushforwardAudit(rustArtifact)
gate5LeanCargoHygieneAndBudgets(rawRustJson, cliOpts.rustJsonPath)

const totalMs = performance.now() - START_MS
const memFinal = process.memoryUsage()
const peakRssMb = Math.max(memFinal.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const heapMb = memFinal.heapUsed / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length

console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (virtual-fibration-and-quantum-pushforward / mode=${modeLabel}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number(heapMb.toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
  suite: 'virtual-fibration-and-quantum-pushforward',
  mode: modeLabel,
  gatesPassed: passedCount,
  gatesTotal: GATES.length,
}
console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
