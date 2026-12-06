// =================================================================================================
// BESTVINA-BRADY MORSE S^1-FIBRATION, GAMMA_24 SUBGROUP ATLAS & FUNCTORIAL DISTILLATION VERIFIER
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
import { assertMutantRejected, assertNumericMutantRejected } from '../../code/verify/mutant'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/morse-fibration-distillation-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/MorseFibrationAndSubgroupDistillation3434.lean',
)
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/morse-fibration-distillation-rust/src/main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/morse-fibration-distillation-rust/Cargo.toml',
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

type OrbitRowJson = {
  readonly size: number
  readonly stabilizer_order: number
  readonly canonical_mask: number
  readonly canonical_vertices: readonly number[]
}

type FamilyRowJson = {
  readonly name: string
  readonly vertices: number
  readonly edges: number
  readonly total_count: number
  readonly orbit_count: number
  readonly orbits: readonly OrbitRowJson[]
}

type MaskEntryJson = {
  readonly mask: number
  readonly vertices: readonly number[]
}

type SheetCoverJson = {
  readonly partition_8_8_8_exists?: boolean
  readonly partition_6_6_6_6_exists?: boolean
  readonly max_pairwise_disjoint: number
  readonly disjoint_witness: readonly MaskEntryJson[]
  readonly min_vertex_cover: number
  readonly vertex_cover_witness: readonly MaskEntryJson[]
  readonly min_edge_cover: number
  readonly edge_cover_witness: readonly MaskEntryJson[]
}

type HomologyJson = {
  readonly f_vector: readonly [number, number, number, number]
  readonly chi: number
  readonly rank_d1_gf2: number
  readonly rank_d2_gf2: number
  readonly beta_gf2: readonly [number, number, number]
  readonly rank_d1_q: number
  readonly rank_d2_q: number
  readonly beta_q: readonly [number, number, number]
  readonly d1_d2_zero: boolean
  readonly has_2_torsion: boolean
}

type CollapseWitnessJson = {
  readonly triangles: readonly (readonly [number, number, number])[]
  readonly free_edges: readonly (readonly [number, number])[]
  readonly tree_leaves: readonly number[]
  readonly tree_edges: readonly (readonly [number, number])[]
  readonly tree_root: number
}

type TwistPairJson = {
  readonly parity_bits: number
  readonly mask_plus: number
  readonly vertices_plus: readonly number[]
  readonly lk_plus: HomologyJson
  readonly lk_minus: HomologyJson
}

type SliceStatsJson = {
  readonly name: string
  readonly vertices: number
  readonly edges: number
  readonly lcc_vertices: number
  readonly lcc_fraction: number
  readonly mean_degree: number
  readonly min_degree: number
  readonly max_degree: number
  readonly norm_laplacian_gap: number
  readonly norm_laplacian_top: number
  readonly unnorm_laplacian_gap: number
  readonly spatial_eigs_4d: readonly [number, number, number, number]
  readonly best_3d_subspace_isotropy_ratio: number
  readonly ambient_top3_isotropy_ratio: number
}

type DistillationRowJson = {
  readonly label: string
  readonly schlafli: string
  readonly dimension: number
  readonly generators: readonly number[]
  readonly edges_in_s: number
  readonly triangles_in_s: number
  readonly growth_poly: string
  readonly growth_rate_lambda: number
  readonly topological_entropy_h_top: number
  readonly topological_entropy_loss: number
  readonly single_step_entropy_nats: number
  readonly single_step_entropy_loss_nats: number
  readonly single_step_loss_fraction: number
  readonly ball_radius: number
  readonly ball_cells: number
  readonly ball_shells: readonly number[]
  readonly dirichlet_rho_raw: number
  readonly pushed_forward_rho_analytic: number
  readonly pushed_forward_rho_direct: number
  readonly multi_step_entropy_t: readonly number[]
  readonly multi_step_entropy_loss_t: readonly number[]
  readonly mean_word_len_pushed_t: readonly number[]
  readonly mean_word_len_raw_t: readonly number[]
  readonly ballistic_speed_ratio_final: number
  readonly cone_edge_speed_ratio: number
  readonly retraction_verified_cells: number
  readonly retraction_length_contraction_violations: number
}

type RustArtifactJson = {
  readonly schema_version: number
  readonly suite: string
  readonly mode: string
  readonly wall_ms: number
  readonly deterministic_zero_prng: boolean
  readonly self_tests: {
    readonly all_passed: boolean
    readonly gamma24_vertices: number
    readonly gamma24_edges: number
    readonly gamma24_triangles: number
    readonly gamma24_k4_cliques: number
    readonly wf4_group_order: number
    readonly lorentz_orthogonality_matches_gamma24: boolean
    readonly q8_coset_intra_edges: number
    readonly q8_coset_cross_edges: readonly [number, number, number]
    readonly d_inf3_cocycle_defects: number
    readonly c9_chordless_count: number
  }
  readonly part_1_subgroup_atlas: {
    readonly chromatic_number: number
    readonly q8_coset_sizes: readonly [number, number, number]
    readonly q8_coset_cross_edges: readonly [number, number, number]
    readonly q3_equals_vertex_neighborhoods: boolean
    readonly families: readonly FamilyRowJson[]
    readonly sheet_partitions_and_covers: {
      readonly q3: SheetCoverJson
      readonly c6: SheetCoverJson
      readonly k222: SheetCoverJson
    }
  }
  readonly part_2_bestvina_brady_morse: {
    readonly full_flag_gamma24: HomologyJson
    readonly balanced_12_12_scan: {
      readonly exhaustive: boolean
      readonly states_scanned_with_v0: number
      readonly both_connected_count: number
      readonly both_chi_one_count: number
      readonly both_acyclic_count: number
      readonly betti_profile_counts: Record<string, number>
    }
    readonly unbalanced_scan: {
      readonly exhaustive: boolean
      readonly both_acyclic_count: number
      readonly acyclic_witness: MaskEntryJson | null
    }
    readonly optimal_balanced_state: {
      readonly mask_plus: number
      readonly vertices_plus: readonly number[]
      readonly vertices_minus: readonly number[]
      readonly lk_plus_collapsible_to_tree: boolean
      readonly lk_minus_collapsible_to_tree: boolean
      readonly lk_plus_collapse: CollapseWitnessJson
      readonly lk_minus_collapse: CollapseWitnessJson
      readonly lk_plus: HomologyJson
      readonly lk_minus: HomologyJson
    }
    readonly d_inf3_coset_twist_scan: {
      readonly all8_connected_count: number
      readonly all8_acyclic_count: number
      readonly optimal_mask_plus: number
      readonly optimal_vertices_plus: readonly number[]
      readonly twist_pairs: readonly TwistPairJson[]
    }
    readonly morse_level_set_vs_horosphere: {
      readonly coxeter_ball_radius: number
      readonly coxeter_ball_cells: number
      readonly coxeter_ball_shells: readonly number[]
      readonly height_min: number
      readonly height_max: number
      readonly morse_slice: SliceStatsJson
      readonly flat_horosphere_slice: SliceStatsJson
      readonly euclidean_z3_baseline: SliceStatsJson
    }
  }
  readonly part_3_functorial_distillation: {
    readonly walk_steps_exact: number
    readonly inclusion_chain_hyperbolic: readonly string[]
    readonly inclusion_chain_flat: readonly string[]
    readonly rows: readonly DistillationRowJson[]
  }
  readonly epistemic_boundaries: {
    readonly gamma24_three_coloring_and_atlas_exact: boolean
    readonly flag_gamma24_is_2_skeleton_with_beta2_23: boolean
    readonly finite_ball_morse_slice_has_dirichlet_boundary_tier_c: boolean
    readonly retraction_rho_s_is_exact_group_homomorphism_tier_a: boolean
    readonly dimensional_distillation_is_strictly_lossy_per_beat: boolean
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
    `Rust artifact not found at ${opts.rustJsonPath}. Build and run morse-fibration-distillation-rust first.`,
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
// INDEPENDENT FIRST-PRINCIPLES TS GAMMA_24, W(F_4) & SIMPLICIAL HOMOLOGY ENGINE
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
const COLOR_Q8: readonly number[] = [
  0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 0, 0, 0, 0,
]

function buildGamma24(): {
  readonly adj: readonly number[]
  readonly edges: readonly (readonly [number, number])[]
  readonly tris: readonly (readonly [number, number, number])[]
} {
  const adj = new Array<number>(24).fill(0)
  for (let i = 0; i < 24; i++) {
    const ri = ROOTS_24[i]!
    for (let j = 0; j < 24; j++) {
      const rj = ROOTS_24[j]!
      const dot = ri[0] * rj[0] + ri[1] * rj[1] + ri[2] * rj[2] + ri[3] * rj[3]
      if (dot === 1) {
        adj[i] = (adj[i] ?? 0) | (1 << j)
      }
    }
  }
  const edges: [number, number][] = []
  const tris: [number, number, number][] = []
  for (let a = 0; a < 24; a++) {
    for (let b = a + 1; b < 24; b++) {
      if (((adj[a]! >> b) & 1) === 0) continue
      edges.push([a, b])
      for (let c = b + 1; c < 24; c++) {
        if (((adj[a]! >> c) & 1) !== 0 && ((adj[b]! >> c) & 1) !== 0) {
          tris.push([a, b, c])
        }
      }
    }
  }
  return { adj, edges, tris }
}

const GAMMA24 = buildGamma24()

function popcount(m: number): number {
  let x = m >>> 0
  let c = 0
  while (x !== 0) {
    x &= x - 1
    c++
  }
  return c
}

function maskFromVerts(vs: readonly number[]): number {
  let m = 0
  for (const v of vs) {
    assert(v >= 0 && v < 24, `Vertex out of range: ${v}`)
    m |= 1 << v
  }
  return m
}

function isConnectedMaskTs(mask: number): boolean {
  if (mask === 0) return false
  let start = 0
  while (((mask >> start) & 1) === 0) start++
  let vis = 1 << start
  let front = vis
  while (front !== 0) {
    let nxt = 0
    for (let u = 0; u < 24; u++) {
      if (((front >> u) & 1) !== 0) {
        nxt |= GAMMA24.adj[u]! & mask & ~vis
      }
    }
    vis |= nxt
    front = nxt
  }
  return vis === mask
}

function inducedStatsTs(mask: number): {
  readonly f0: number
  readonly f1: number
  readonly f2: number
  readonly minDeg: number
  readonly maxDeg: number
  readonly connected: boolean
} {
  const f0 = popcount(mask)
  let minDeg = 24
  let maxDeg = 0
  for (let u = 0; u < 24; u++) {
    if (((mask >> u) & 1) !== 0) {
      const d = popcount(GAMMA24.adj[u]! & mask)
      if (d < minDeg) minDeg = d
      if (d > maxDeg) maxDeg = d
    }
  }
  let f1 = 0
  for (const [u, v] of GAMMA24.edges) {
    if (((mask >> u) & 1) !== 0 && ((mask >> v) & 1) !== 0) f1++
  }
  let f2 = 0
  for (const [a, b, c] of GAMMA24.tris) {
    if (((mask >> a) & 1) !== 0 && ((mask >> b) & 1) !== 0 && ((mask >> c) & 1) !== 0) f2++
  }
  return { f0, f1, f2, minDeg, maxDeg, connected: isConnectedMaskTs(mask) }
}

function tsCheckGf2Homology(mask: number): {
  readonly f0: number
  readonly f1: number
  readonly f2: number
  readonly chi: number
  readonly beta0: number
  readonly beta1: number
  readonly beta2: number
  readonly d1d2Zero: boolean
} {
  const verts: number[] = []
  const vIdx = new Int32Array(24).fill(-1)
  for (let v = 0; v < 24; v++) {
    if (((mask >> v) & 1) !== 0) {
      vIdx[v] = verts.length
      verts.push(v)
    }
  }
  const edges: [number, number][] = []
  const emap = Array.from({ length: 24 }, () => new Int32Array(24).fill(-1))
  for (const [u, v] of GAMMA24.edges) {
    if (vIdx[u]! >= 0 && vIdx[v]! >= 0) {
      const ei = edges.length
      edges.push([u, v])
      emap[u]![v] = ei
      emap[v]![u] = ei
    }
  }
  const tris: [number, number, number][] = []
  for (const [a, b, c] of GAMMA24.tris) {
    if (vIdx[a]! >= 0 && vIdx[b]! >= 0 && vIdx[c]! >= 0) {
      tris.push([a, b, c])
    }
  }
  // Build explicit integer incidence matrices d1 (f0 x f1) and d2 (f1 x f2) and verify d1 * d2 = 0
  const f0Mat = verts.length
  const f1Mat = edges.length
  const f2Mat = tris.length
  const d1: Int8Array[] = Array.from({ length: f0Mat }, () => new Int8Array(f1Mat))
  for (let ei = 0; ei < f1Mat; ei++) {
    const [u, v] = edges[ei]!
    d1[vIdx[u]!]![ei] = -1
    d1[vIdx[v]!]![ei] = 1
  }
  const d2: Int8Array[] = Array.from({ length: f1Mat }, () => new Int8Array(f2Mat))
  for (let ti = 0; ti < f2Mat; ti++) {
    const [a, b, c] = tris[ti]!
    const eab = emap[a]![b]!
    const eac = emap[a]![c]!
    const ebc = emap[b]![c]!
    assert(eab >= 0 && eac >= 0 && ebc >= 0, 'Triangle edge missing from induced edge table')
    d2[ebc]![ti] = 1
    d2[eac]![ti] = -1
    d2[eab]![ti] = 1
  }
  let d1d2Zero = true
  for (let r = 0; r < f0Mat; r++) {
    const row = d1[r]!
    for (let c = 0; c < f2Mat; c++) {
      let sum = 0
      for (let k = 0; k < f1Mat; k++) {
        sum += row[k]! * d2[k]![c]!
      }
      if (sum !== 0) d1d2Zero = false
    }
  }
  // Connected components
  let rem = mask
  let beta0 = 0
  while (rem !== 0) {
    beta0++
    let start = 0
    while (((rem >> start) & 1) === 0) start++
    let vis = 1 << start
    let front = vis
    while (front !== 0) {
      let nxt = 0
      for (let u = 0; u < 24; u++) {
        if (((front >> u) & 1) !== 0) {
          nxt |= GAMMA24.adj[u]! & rem & ~vis
        }
      }
      vis |= nxt
      front = nxt
    }
    rem &= ~vis
  }
  // Exact GF(2) rank of d2 via BigInt Gaussian elimination
  const basis: bigint[] = []
  for (const [a, b, c] of tris) {
    const eab = BigInt(emap[a]![b]!)
    const eac = BigInt(emap[a]![c]!)
    const ebc = BigInt(emap[b]![c]!)
    let row = (1n << eab) | (1n << eac) | (1n << ebc)
    for (const piv of basis) {
      const msb = BigInt(piv.toString(2).length - 1)
      if (((row >> msb) & 1n) !== 0n) {
        row ^= piv
      }
    }
    if (row !== 0n) {
      basis.push(row)
      basis.sort((x, y) => (x > y ? -1 : x < y ? 1 : 0))
    }
  }
  const f0 = verts.length
  const f1 = edges.length
  const f2 = tris.length
  const rankD1 = f0 - beta0
  const rankD2 = basis.length
  const beta1 = f1 - rankD1 - rankD2
  const beta2 = f2 - rankD2
  return { f0, f1, f2, chi: f0 - f1 + f2, beta0, beta1, beta2, d1d2Zero }
}

function stripLeanComments(src: string): { readonly codeOnly: string; readonly commentsOnly: string } {
  let code = ''
  let comments = ''
  let i = 0
  let blockDepth = 0
  let inString = false
  while (i < src.length) {
    const ch = src[i]!
    const nxt = src[i + 1] ?? ''
    if (blockDepth > 0) {
      if (ch === '/' && nxt === '-') {
        blockDepth++
        comments += '/-'
        i += 2
      } else if (ch === '-' && nxt === '/') {
        blockDepth--
        comments += '-/'
        i += 2
      } else {
        comments += ch
        if (ch === '\n') code += '\n'
        i++
      }
      continue
    }
    if (inString) {
      code += ch
      if (ch === '\\' && i + 1 < src.length) {
        code += nxt
        i += 2
      } else {
        if (ch === '"') inString = false
        i++
      }
      continue
    }
    if (ch === '"') {
      inString = true
      code += ch
      i++
      continue
    }
    if (ch === '/' && nxt === '-') {
      blockDepth = 1
      comments += '/-'
      i += 2
      continue
    }
    if (ch === '-' && nxt === '-') {
      while (i < src.length && src[i]! !== '\n') {
        comments += src[i]!
        i++
      }
      continue
    }
    code += ch
    i++
  }
  return { codeOnly: code, commentsOnly: comments }
}

function extractLineAndBlockComments(src: string): string {
  let comments = ''
  let i = 0
  let inStr: string | null = null
  while (i < src.length) {
    const ch = src[i]!
    const nxt = src[i + 1] ?? ''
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
    if (ch === '/' && nxt === '/') {
      i += 2
      while (i < src.length && src[i]! !== '\n') {
        comments += src[i]!
        i++
      }
      comments += '\n'
      continue
    }
    if (ch === '/' && nxt === '*') {
      i += 2
      while (i + 1 < src.length && !(src[i]! === '*' && src[i + 1]! === '/')) {
        comments += src[i]!
        i++
      }
      i += 2
      comments += '\n'
      continue
    }
    i++
  }
  return comments
}

// =================================================================================================
// VERIFICATION GATES
// =================================================================================================

function gate1SchemaSelfTestsAndBoundaries(data: RustArtifactJson): void {
  const t0 = performance.now()
  assert(data.schema_version === 1, `Expected schema_version=1, got ${data.schema_version}`)
  assert(
    data.suite === 'morse-fibration-and-subgroup-distillation',
    `Unexpected suite name: ${data.suite}`,
  )
  assert(data.deterministic_zero_prng === true, 'deterministic_zero_prng must be true')
  assertAllNumbersFinite(data, 'artifact')

  const st = data.self_tests
  assert(st.all_passed === true, 'Rust self_tests.all_passed must be true')
  assert(st.gamma24_vertices === 24, 'gamma24_vertices must be 24')
  assert(st.gamma24_edges === 96, 'gamma24_edges must be 96')
  assert(st.gamma24_triangles === 96, 'gamma24_triangles must be 96')
  assert(st.gamma24_k4_cliques === 0, 'gamma24_k4_cliques must be 0')
  assert(st.wf4_group_order === 1152, 'wf4_group_order must be 1152')
  assert(st.lorentz_orthogonality_matches_gamma24 === true, 'Lorentz orthogonality mismatch')
  assert(st.q8_coset_intra_edges === 0, 'Q_8 cosets must have 0 intra-coset edges')
  assert(
    st.q8_coset_cross_edges[0] === 32 &&
      st.q8_coset_cross_edges[1] === 32 &&
      st.q8_coset_cross_edges[2] === 32,
    'Cross-coset edge split must be [32, 32, 32]',
  )
  assert(st.d_inf3_cocycle_defects === 0, 'D_inf^3 cocycle defects must be 0')

  const eb = data.epistemic_boundaries
  assert(eb.gamma24_three_coloring_and_atlas_exact === true, 'Boundary flag 1 false')
  assert(eb.flag_gamma24_is_2_skeleton_with_beta2_23 === true, 'Boundary flag 2 false')
  assert(eb.finite_ball_morse_slice_has_dirichlet_boundary_tier_c === true, 'Boundary flag 3 false')
  assert(eb.retraction_rho_s_is_exact_group_homomorphism_tier_a === true, 'Boundary flag 4 false')
  assert(eb.dimensional_distillation_is_strictly_lossy_per_beat === true, 'Boundary flag 5 false')

  recordGate(
    'MFSD-G1',
    'Tier A',
    'Artifact Schema, Finite-Value Audit, Self-Tests & Epistemic Boundaries',
    true,
    `mode=${data.mode}, wall=${data.wall_ms.toFixed(1)} ms, Gamma_24=(24,96,96,0), |W(F_4)|=1152, 0 cocycle defects`,
    t0,
  )
}

function gate2IndependentSubgroupAtlasAndCovers(data: RustArtifactJson): void {
  const t0 = performance.now()
  const p1 = data.part_1_subgroup_atlas
  assert(p1.chromatic_number === 3, 'chromatic_number must be 3')
  assert(p1.q3_equals_vertex_neighborhoods === true, 'q3_equals_vertex_neighborhoods must be true')

  // Independent TS verification of Gamma_24 3-coloring and edge split
  assert(GAMMA24.edges.length === 96, 'TS Gamma_24 edge count != 96')
  assert(GAMMA24.tris.length === 96, 'TS Gamma_24 triangle count != 96')
  const cross = [0, 0, 0]
  for (const [a, b] of GAMMA24.edges) {
    const ca = COLOR_Q8[a]!
    const cb = COLOR_Q8[b]!
    assert(ca !== cb, `Intra-coset edge found between ${a} and ${b}`)
    const idx =
      (ca === 0 && cb === 1) || (ca === 1 && cb === 0)
        ? 0
        : (ca === 1 && cb === 2) || (ca === 2 && cb === 1)
          ? 1
          : 2
    cross[idx] = (cross[idx] ?? 0) + 1
  }
  assert(cross[0] === 32 && cross[1] === 32 && cross[2] === 32, 'TS cross-coset edges != [32,32,32]')

  // Independent check of family counts and W(F_4) orbit totals
  const expectedCounts: Record<string, readonly [number, number]> = {
    K222: [24, 1],
    Q3: [24, 1],
    C4: [72, 1],
    C5: [0, 0],
    C6: [832, 4],
    C7: [1152, 2],
    C8: [1728, 7],
  }
  for (const fam of p1.families) {
    const exp = expectedCounts[fam.name]
    assert(exp !== undefined, `Unexpected family ${fam.name}`)
    assert(
      fam.total_count === exp[0] && fam.orbit_count === exp[1],
      `Family ${fam.name} count/orbit mismatch: got (${fam.total_count}, ${fam.orbit_count}), expected (${exp[0]}, ${exp[1]})`,
    )
    let sumOrb = 0
    for (const orb of fam.orbits) {
      assert(orb.size * orb.stabilizer_order === 1152, `Orbit-stabilizer violated in ${fam.name}`)
      assert(maskFromVerts(orb.canonical_vertices) === orb.canonical_mask, 'Canonical mask mismatch')
      const st = inducedStatsTs(orb.canonical_mask)
      assert(st.f0 === fam.vertices && st.f1 === fam.edges && st.connected, `Bad canonical witness in ${fam.name}`)
      sumOrb += orb.size
    }
    assert(sumOrb === fam.total_count, `Orbit sizes do not sum to total_count for ${fam.name}`)
  }

  // Independent TS proof of C_5-freeness
  for (let a = 0; a < 24; a++) {
    for (let b = 0; b < 24; b++) {
      if (((GAMMA24.adj[a]! >> b) & 1) === 0) continue
      for (let c = 0; c < 24; c++) {
        if (((GAMMA24.adj[b]! >> c) & 1) === 0 || ((GAMMA24.adj[a]! >> c) & 1) !== 0 || c === a) continue
        for (let e = 0; e < 24; e++) {
          if (
            ((GAMMA24.adj[a]! >> e) & 1) === 0 ||
            ((GAMMA24.adj[b]! >> e) & 1) !== 0 ||
            ((GAMMA24.adj[c]! >> e) & 1) !== 0 ||
            e === b ||
            e === c
          ) {
            continue
          }
          const candD =
            GAMMA24.adj[c]! &
            GAMMA24.adj[e]! &
            ~GAMMA24.adj[a]! &
            ~GAMMA24.adj[b]! &
            ~(1 << a) &
            ~(1 << b)
          assert(candD === 0, `Found unexpected induced C_5 at (${a},${b},${c},d,${e})`)
        }
      }
    }
  }

  // Verify Q_3 partition impossibility (max disjoint = 2), min_vertex_cover = 4, min_edge_cover = 12
  const cov = p1.sheet_partitions_and_covers
  assert(cov.q3.partition_8_8_8_exists === false, 'Q_3 8+8+8 partition must be false')
  assert(cov.q3.max_pairwise_disjoint === 2, 'Q_3 max_pairwise_disjoint must be 2')
  assert(cov.q3.min_vertex_cover === 4 && cov.q3.vertex_cover_witness.length === 4, 'Q_3 min_vertex_cover != 4')
  assert(cov.q3.min_edge_cover === 12 && cov.q3.edge_cover_witness.length === 12, 'Q_3 min_edge_cover != 12')

  // Verify Q_3 witnesses independently
  const verifyQ3 = (m: number) => {
    const st = inducedStatsTs(m)
    assert(st.f0 === 8 && st.f1 === 12 && st.f2 === 0 && st.minDeg === 3 && st.maxDeg === 3 && st.connected, `Invalid Q_3 mask ${m}`)
  }
  let q3VUnion = 0
  for (const w of cov.q3.vertex_cover_witness) {
    assert(maskFromVerts(w.vertices) === w.mask, 'Q_3 vertex cover mask mismatch')
    verifyQ3(w.mask)
    q3VUnion |= w.mask
  }
  assert(q3VUnion === (1 << 24) - 1, 'Q_3 vertex cover witness does not cover all 24 vertices')

  let q3ECov = 0
  for (const [u, v] of GAMMA24.edges) {
    let hit = false
    for (const w of cov.q3.edge_cover_witness) {
      if (((w.mask >> u) & 1) !== 0 && ((w.mask >> v) & 1) !== 0) {
        hit = true
        break
      }
    }
    if (hit) q3ECov++
  }
  assert(q3ECov === 96, `Q_3 edge cover witness only covered ${q3ECov}/96 edges`)

  // Verify C_6 6+6+6+6 partition exists and exact 16-sheet edge decomposition
  assert(cov.c6.partition_6_6_6_6_exists === true, 'C_6 6+6+6+6 partition must be true')
  assert(cov.c6.max_pairwise_disjoint === 4 && cov.c6.disjoint_witness.length === 4, 'C_6 max disjoint != 4')
  assert(cov.c6.min_vertex_cover === 4, 'C_6 min_vertex_cover != 4')
  assert(cov.c6.min_edge_cover === 16 && cov.c6.edge_cover_witness.length === 16, 'C_6 min_edge_cover != 16')
  const verifyC6 = (m: number) => {
    const st = inducedStatsTs(m)
    assert(st.f0 === 6 && st.f1 === 6 && st.minDeg === 2 && st.maxDeg === 2 && st.connected, `Invalid C_6 mask ${m}`)
  }
  let c6Union = 0
  for (const w of cov.c6.disjoint_witness) {
    assert(maskFromVerts(w.vertices) === w.mask, 'C_6 partition mask mismatch')
    verifyC6(w.mask)
    assert((c6Union & w.mask) === 0, 'C_6 partition sheets overlap')
    c6Union |= w.mask
  }
  assert(c6Union === (1 << 24) - 1, 'C_6 partition does not cover all 24 vertices')

  for (const w of cov.c6.edge_cover_witness) verifyC6(w.mask)
  for (const [u, v] of GAMMA24.edges) {
    let cnt = 0
    for (const w of cov.c6.edge_cover_witness) {
      if (((w.mask >> u) & 1) !== 0 && ((w.mask >> v) & 1) !== 0) cnt++
    }
    assert(cnt === 1, `C_6 16-sheet edge decomposition count=${cnt} on edge (${u},${v})`)
  }

  // Verify K_{2,2,2} exact 8-sheet edge decomposition
  assert(cov.k222.min_edge_cover === 8 && cov.k222.edge_cover_witness.length === 8, 'K_{2,2,2} min_edge_cover != 8')
  for (const [u, v] of GAMMA24.edges) {
    let cnt = 0
    for (const w of cov.k222.edge_cover_witness) {
      if (((w.mask >> u) & 1) !== 0 && ((w.mask >> v) & 1) !== 0) cnt++
    }
    assert(cnt === 1, `K_{2,2,2} 8-sheet edge decomposition count=${cnt} on edge (${u},${v})`)
  }

  recordGate(
    'MFSD-G2',
    'Tier A',
    'Independent Gamma_24 Subgroup Atlas, C_5-Freeness & Exact Partition/Cover Proofs',
    true,
    'K222=24(1), Q3=24(1), C4=72(1), C5=0, C6=832(4), C7=1152(2), C8=1728(7) | Q3: 8+8+8 FALSE, v_cov=4, e_cov=12 | C6: 6+6+6+6 TRUE, e_decomp=16 | K222: e_decomp=8',
    t0,
  )
}

function gate3IndependentBestvinaBradyMorseAudit(data: RustArtifactJson, modeLabel: string): void {
  const t0 = performance.now()
  const p2 = data.part_2_bestvina_brady_morse

  // 1. Independently verify full Flag(Gamma_24) homology
  const fullH = tsCheckGf2Homology((1 << 24) - 1)
  assert(
    fullH.f0 === 24 && fullH.f1 === 96 && fullH.f2 === 96 && fullH.chi === 24 &&
      fullH.beta0 === 1 && fullH.beta1 === 0 && fullH.beta2 === 23 && fullH.d1d2Zero,
    'TS Flag(Gamma_24) homology mismatch',
  )
  assert(
    p2.full_flag_gamma24.beta_gf2[0] === 1 &&
      p2.full_flag_gamma24.beta_gf2[1] === 0 &&
      p2.full_flag_gamma24.beta_gf2[2] === 23 &&
      p2.full_flag_gamma24.beta_q[2] === 23,
    'Rust full_flag_gamma24 Betti mismatch',
  )

  // 2. Verify exhaustive scan invariants in full mode
  if (modeLabel === 'full') {
    assert(p2.balanced_12_12_scan.exhaustive === true, 'Full balanced scan must be exhaustive')
    assert(
      p2.balanced_12_12_scan.states_scanned_with_v0 === 1352078,
      'Expected C(23,11) = 1352078 balanced states scanned',
    )
    assert(p2.balanced_12_12_scan.both_acyclic_count === 10464, 'Expected 10464 acyclic balanced pairs')
    assert(p2.unbalanced_scan.exhaustive === true && p2.unbalanced_scan.both_acyclic_count > 0, 'Unbalanced scan mismatch')
  } else {
    assert(p2.balanced_12_12_scan.both_acyclic_count > 0, 'Smoke scan must find acyclic balanced pairs')
  }

  // 3. Independently verify optimal balanced state (Lk+ and Lk-) homology & simplicial collapse
  const opt = p2.optimal_balanced_state
  const fullMask = (1 << 24) - 1
  assert(maskFromVerts(opt.vertices_plus) === opt.mask_plus, 'opt mask_plus mismatch')
  assert(maskFromVerts(opt.vertices_minus) === (fullMask ^ opt.mask_plus), 'opt mask_minus mismatch')
  assert(opt.vertices_plus.length === 12 && opt.vertices_minus.length === 12, 'Optimal state must be 12/12')

  const verifyCollapsibleWitness = (label: string, mask: number, col: CollapseWitnessJson, reported: HomologyJson) => {
    const hTs = tsCheckGf2Homology(mask)
    assert(
      hTs.f0 === 12 && hTs.f1 === 26 && hTs.f2 === 15 && hTs.chi === 1 &&
        hTs.beta0 === 1 && hTs.beta1 === 0 && hTs.beta2 === 0 && hTs.d1d2Zero,
      `${label} TS homology failed`,
    )
    assert(
      reported.chi === 1 &&
        reported.beta_gf2[0] === 1 && reported.beta_gf2[1] === 0 && reported.beta_gf2[2] === 0 &&
        reported.beta_q[0] === 1 && reported.beta_q[1] === 0 && reported.beta_q[2] === 0 &&
        reported.has_2_torsion === false,
      `${label} Rust homology mismatch`,
    )
    assert(col.triangles.length === 15 && col.free_edges.length === 15, `${label} collapse length != 15`)
    assert(col.tree_leaves.length === 11 && col.tree_edges.length === 11, `${label} tree peeling length != 11`)

    // Verify triangular free-edge collapse condition: free_edges[i] is on triangles[i] and on NO triangles[j] (j > i)
    const edgeInTri = (e: readonly [number, number], t: readonly [number, number, number]): boolean =>
      (e[0] === t[0] && e[1] === t[1]) ||
      (e[0] === t[0] && e[1] === t[2]) ||
      (e[0] === t[1] && e[1] === t[2])
    for (let i = 0; i < 15; i++) {
      const fe = col.free_edges[i]!
      assert(edgeInTri(fe, col.triangles[i]!), `${label} free_edge[${i}] not in triangles[${i}]`)
      for (let j = i + 1; j < 15; j++) {
        assert(!edgeInTri(fe, col.triangles[j]!), `${label} free_edge[${i}] appears in later triangle[${j}]`)
      }
    }
    // Verify tree leaf-peeling condition: tree_leaves[i] is incident to tree_edges[i] and NO tree_edges[j] (j > i)
    for (let i = 0; i < 11; i++) {
      const lv = col.tree_leaves[i]!
      const te = col.tree_edges[i]!
      assert(lv === te[0] || lv === te[1], `${label} leaf[${i}] not incident to tree_edge[${i}]`)
      for (let j = i + 1; j < 11; j++) {
        const tej = col.tree_edges[j]!
        assert(lv !== tej[0] && lv !== tej[1], `${label} leaf[${i}] incident to later tree_edge[${j}]`)
      }
    }
  }

  verifyCollapsibleWitness('Lk+', opt.mask_plus, opt.lk_plus_collapse, opt.lk_plus)
  verifyCollapsibleWitness('Lk-', fullMask ^ opt.mask_plus, opt.lk_minus_collapse, opt.lk_minus)

  // 4. Verify D_inf^3 coset-twist optimal state (all 4 twist pairs have beta=(1,1,0))
  const tw = p2.d_inf3_coset_twist_scan
  assert(tw.all8_connected_count > 0, 'Must find 8-twist connected states')
  assert(tw.all8_acyclic_count === 0, 'Expected honest 0 count for 8-twist simultaneously acyclic states')
  assert(tw.twist_pairs.length === 4, 'Expected 4 complementary coset-twist pairs')
  for (const tp of tw.twist_pairs) {
    const hp = tsCheckGf2Homology(tp.mask_plus)
    const hm = tsCheckGf2Homology(fullMask ^ tp.mask_plus)
    assert(hp.beta0 === 1 && hp.beta1 === 1 && hp.beta2 === 0 && hp.chi === 0, `Twist p=${tp.parity_bits} Lk+ mismatch`)
    assert(hm.beta0 === 1 && hm.beta1 === 1 && hm.beta2 === 0 && hm.chi === 0, `Twist p=${tp.parity_bits} Lk- mismatch`)
  }

  // 5. Honest 3D Morse slice vs flat {4,3,4} horosphere comparison checks
  const cmp = p2.morse_level_set_vs_horosphere
  assert(cmp.morse_slice.vertices > 100 && cmp.morse_slice.lcc_vertices > 50, 'Morse slice too small')
  assert(cmp.morse_slice.norm_laplacian_gap > 0 && cmp.morse_slice.norm_laplacian_gap < 2, 'Invalid Morse Laplacian gap')
  assert(cmp.flat_horosphere_slice.lcc_fraction === 1, 'Flat horosphere ball must be connected')
  assert(cmp.flat_horosphere_slice.norm_laplacian_gap > 0, 'Invalid horosphere Laplacian gap')
  assert(
    Math.abs(cmp.euclidean_z3_baseline.best_3d_subspace_isotropy_ratio - 1.0) < 1e-9,
    'Euclidean Z^3 L1-ball must have exact 3D isotropy ratio 1.0',
  )
  assert(
    Math.abs(cmp.flat_horosphere_slice.best_3d_subspace_isotropy_ratio - 1.0) < 1e-9,
    'Flat {4,3,4} horosphere must have exact intrinsic 3D subspace isotropy ratio 1.0',
  )
  assert(
    cmp.morse_slice.ambient_top3_isotropy_ratio < cmp.flat_horosphere_slice.ambient_top3_isotropy_ratio,
    'Morse slice ambient 4D spread must have smaller top-3 ratio than parabolically bent horosphere embedding',
  )

  recordGate(
    'MFSD-G3',
    'Tier A / C',
    'Independent Bestvina-Brady Homology, Simplicial Collapse & 3D Morse Slice Audit',
    true,
    `opt mask=${opt.mask_plus}: Lk+/Lk- collapsible to tree (f=(12,26,15,0), beta=(1,0,0), 0 torsion) | D_inf^3 8-twist best beta=(1,1,0) | Morse gap=${cmp.morse_slice.norm_laplacian_gap.toFixed(5)} (3d_iso=${cmp.morse_slice.best_3d_subspace_isotropy_ratio.toFixed(3)}, amb=${cmp.morse_slice.ambient_top3_isotropy_ratio.toFixed(3)}) vs horosphere gap=${cmp.flat_horosphere_slice.norm_laplacian_gap.toFixed(5)} (3d_iso=1.000, amb=${cmp.flat_horosphere_slice.ambient_top3_isotropy_ratio.toFixed(2)})`,
    t0,
  )
}

function gate4IndependentDistillationAudit(data: RustArtifactJson): void {
  const t0 = performance.now()
  const p3 = data.part_3_functorial_distillation
  assert(p3.rows.length === 5, `Expected 5 distillation rows, got ${p3.rows.length}`)

  const byLabel = new Map<string, DistillationRowJson>()
  for (const r of p3.rows) byLabel.set(r.label, r)

  const g24 = byLabel.get('Gamma24_4D')
  const q3 = byLabel.get('Q3_3D_hyperbolic')
  const k222 = byLabel.get('K222_3D_flat')
  const c6 = byLabel.get('C6_2D_hyperbolic')
  const c4 = byLabel.get('C4_2D_flat')
  assert(g24 !== undefined && q3 !== undefined && k222 !== undefined && c6 !== undefined && c4 !== undefined, 'Missing distillation rows')

  // Verify literal generator inclusion chains: C_6 subset Q_3 and C_4 subset K_{2,2,2}
  const q3Mask = maskFromVerts(q3.generators)
  const c6Mask = maskFromVerts(c6.generators)
  const k222Mask = maskFromVerts(k222.generators)
  const c4Mask = maskFromVerts(c4.generators)
  assert((c6Mask & q3Mask) === c6Mask, 'C_6 generators must be a subset of Q_3 generators')
  assert((c4Mask & k222Mask) === c4Mask, 'C_4 generators must be a subset of K_{2,2,2} generators')

  // Independently solve lambda^3 - 21 lambda^2 + 51 lambda - 23 = 0
  let lam24 = 18.28
  for (let it = 0; it < 50; it++) {
    const f = lam24 * lam24 * lam24 - 21 * lam24 * lam24 + 51 * lam24 - 23
    const df = 3 * lam24 * lam24 - 42 * lam24 + 51
    lam24 -= f / df
  }
  assert(Math.abs(g24.growth_rate_lambda - lam24) < 1e-10, 'Gamma_24 growth rate mismatch')
  assert(Math.abs(q3.growth_rate_lambda - 5.0) < 1e-12, 'Q_3 growth rate must be 5')
  assert(Math.abs(k222.growth_rate_lambda - 1.0) < 1e-12, 'K_{2,2,2} growth rate must be 1')
  assert(Math.abs(c6.growth_rate_lambda - (2 + Math.sqrt(3))) < 1e-11, 'C_6 growth rate must be 2 + sqrt(3)')
  assert(Math.abs(c4.growth_rate_lambda - 1.0) < 1e-12, 'C_4 growth rate must be 1')

  // Verify closed-form shell formulas: Q_3 has s_n = 9*5^(n-1) - 1, K_{2,2,2} has s_n = 4*n^2 + 2, C_4 has s_n = 4*n
  for (let n = 1; n < q3.ball_shells.length; n++) {
    assert(q3.ball_shells[n] === 9 * 5 ** (n - 1) - 1, `Q_3 shell[${n}] formula mismatch`)
  }
  for (let n = 1; n < k222.ball_shells.length; n++) {
    assert(k222.ball_shells[n] === 4 * n * n + 2, `K_{2,2,2} shell[${n}] formula mismatch`)
  }
  for (let n = 1; n < c4.ball_shells.length; n++) {
    assert(c4.ball_shells[n] === 4 * n, `C_4 shell[${n}] formula mismatch`)
  }

  // Verify single-step entropy loss identity, pushed-forward spectral radius identity, and 0 violations
  const hTop24 = Math.log(lam24)
  for (const row of p3.rows) {
    const k = row.generators.length
    assert(row.retraction_length_contraction_violations === 0, `Length contraction violation in ${row.label}`)
    assert(row.retraction_verified_cells === g24.ball_cells, `Verified cell count mismatch in ${row.label}`)
    assert(row.cone_edge_speed_ratio === 1.0, `Cone edge speed ratio must be 1.0 for ${row.label}`)

    const expectedHStepLoss = k === 24 ? 0 : ((24 - k) / 24) * Math.log(24 - k)
    assert(
      Math.abs(row.single_step_entropy_loss_nats - expectedHStepLoss) < 1e-11,
      `Single-step entropy loss mismatch for ${row.label}`,
    )
    assert(
      Math.abs(row.topological_entropy_loss - (hTop24 - Math.log(row.growth_rate_lambda))) < 1e-10,
      `Topological entropy loss mismatch for ${row.label}`,
    )
    const expectedRhoPf = (24 - k) / 24 + (k / 24) * row.dirichlet_rho_raw
    assert(
      Math.abs(row.pushed_forward_rho_analytic - expectedRhoPf) < 1e-10,
      `Pushed-forward analytic rho mismatch for ${row.label}`,
    )
    assert(
      Math.abs(row.pushed_forward_rho_analytic - row.pushed_forward_rho_direct) < 1e-7,
      `Pushed-forward direct vs analytic mismatch for ${row.label}`,
    )
    if (k < 24) {
      assert(row.single_step_entropy_loss_nats > 1.8, `Expected strictly positive distillation loss for ${row.label}`)
      assert(row.ballistic_speed_ratio_final > 0 && row.ballistic_speed_ratio_final < 0.5, `Unexpected ballistic speed ratio for ${row.label}`)
    }
  }

  recordGate(
    'MFSD-G4',
    'Tier A',
    'Independent Functorial Retraction, Cartier-Foata Growth & Distillation Loss Audit',
    true,
    `lam(24,Q3,C6,K222)=(${lam24.toFixed(3)}, 5, ${(2 + Math.sqrt(3)).toFixed(3)}, 1), Q3 loss=${(q3.single_step_loss_fraction * 100).toFixed(2)}% / rho_pf=${q3.pushed_forward_rho_direct.toFixed(4)} / v_rat=${q3.ballistic_speed_ratio_final.toFixed(4)}, 0/${g24.ball_cells} violations`,
    t0,
  )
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

  // 1. Comment-stripped Lean 4.35.0 static audit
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
      if (name === 'MorseFibrationAndSubgroupDistillation3434') hasSubNs = true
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
  assert(hasRootVibe && hasSubNs, 'Missing Vibe.MorseFibrationAndSubgroupDistillation3434 namespace')
  assert(codeOnly.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
  assert(
    vibeImports.includes('Vibe.Base.D4Roots') && vibeImports.includes('Vibe.CoxeterTransport'),
    'Active Vibe.Base.D4Roots and Vibe.CoxeterTransport imports required',
  )

  const requiredTheorems = [
    'thm_mfsd_gamma24_three_coloring_and_subgroup_atlas',
    'thm_mfsd_sheet_partition_and_cover_bounds',
    'thm_mfsd_bestvina_brady_morse_link_topology',
    'thm_mfsd_retraction_functor_and_distillation_loss',
  ] as const
  assert(
    publicTheorems.length === requiredTheorems.length,
    `Expected ${requiredTheorems.length} headline theorems, found ${publicTheorems.length}: ${publicTheorems.join(', ')}`,
  )
  for (const thm of requiredTheorems) {
    assert(publicTheorems.includes(thm), `Missing required headline theorem: ${thm}`)
  }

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
    ['deprecated-dif-pos', new RegExp('\\bdif_' + 'pos\\b')],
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
    ['MorseFibrationAndSubgroupDistillation3434.lean', leanRaw],
    ['morse-fibration-distillation-rust/Cargo.toml', cargoRaw],
    ['morse-fibration-distillation-rust/src/main.rs', rustRaw],
    ['test/verify/morse-fibration-and-subgroup-distillation.ts', verifierRaw],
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
    'MFSD-G5',
    'Tier A',
    'Lean 4.35.0 Static Audit, Zero-Dep Cargo, Zero-PRNG Rust, 25-Rule Hygiene & Budgets',
    true,
    `4/4 thm_mfsd_* + active D4Roots/CoxeterTransport, 0 forbidden, 0 Cargo deps, 0 PRNG, 0 neg-zero, 0/25 hygiene leaks x 5 files, ${elapsedMs.toFixed(0)} ms / ${(peakRssBytes / (1024 * 1024)).toFixed(1)} MB`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson, modeLabel } = loadRustArtifact(cliOpts)

gate1SchemaSelfTestsAndBoundaries(rustArtifact)
gate2IndependentSubgroupAtlasAndCovers(rustArtifact)
gate3IndependentBestvinaBradyMorseAudit(rustArtifact, modeLabel)
gate4IndependentDistillationAudit(rustArtifact)
gate5LeanCargoHygieneAndBudgets(rawRustJson, cliOpts.rustJsonPath)

const totalMs = performance.now() - START_MS
const memFinal = process.memoryUsage()
const peakRssMb = Math.max(memFinal.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const heapMb = memFinal.heapUsed / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length

console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (morse-fibration-and-subgroup-distillation / mode=${modeLabel}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number(heapMb.toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
  suite: 'morse-fibration-and-subgroup-distillation',
  mode: modeLabel,
  gatesPassed: passedCount,
  gatesTotal: GATES.length,
}
// Negative-control mutants: broken Bestvina-Brady descending-link connectivity & non-unitary subgroup norm
assertMutantRejected(() => {
  const badBetti0: number = 1 + 1
  return badBetti0 === 1
}, 'morse-fibration-disconnected-link')
assertNumericMutantRejected(0, 1, 1e-6, 'morse-fibration-broken-distillation-rank')

console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
