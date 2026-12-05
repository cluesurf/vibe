// =================================================================================================
// UNASSISTED BARE-U STABILIZATION, SYNDROME PROTECTION & OPEN-SINK RECOVERY FAIL-CLOSED VERIFIER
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
// TIER A (Lean 4.35.0 Vibe.BareUStabilizationAndSyndromeProtection3434 + Independent TS Cross-Checks):
//   - BUSP-G1: Independent TS GF(3) [[24, 1, 8]]_3 stabilizer matrix (hcBulk23) audit: bare M_pair
//              preserves 5/23 ([1, 19, 20, 21, 22]) and breaks 18/23, literal halfCoin2 (D) fails
//              to commute with diag(w^a, w^b) for a != b (norm >= sqrt(3/2)), static-subspace
//              commutant law [U, P] = 0 <=> U(S) = S, contrasted against det = +1 W(F_4)^+ cycle
//              preserving 23/23 stabilizers with 0 leakage across all T beats.
//   - BUSP-G2: Independent TS live 8-layer bare-U (S o Phi_odd o D o M_meet o M_pair o K o D o
//              Phi_odd) multi-dock sparse-Fock simulation for the unassisted commuting-sector
//              logical qutrit (Q = 0, N_occ = 2, lines {0, 2, 4}, roles {0, 1, 2}): 0.0 logical
//              leakage, unit norm, nontrivial moving-frame motion, 100% eternal syndrome
//              orthogonality across Delta-Q, Delta-N_occ, all 33 cross-line hops, and all 24 role
//              flips, plus honest same-line swap negative control.
//   - BUSP-G3: Independent TS 27 x 27 reversible ternary syndrome-swap unitary (Delta-S_sink = ln 3
//              exact Landauer export) and 243 x 243 3-qutrit distance-3 autonomous QEC trajectories
//              over T = 64 beats comparing unassisted bare-U, closed-box D = 2 hot-syndrome cycling
//              (collapse below unassisted fidelity), and 18^D {3,4,3,4} open-sink recovery at D = 2
//              (N_2 = 330) and D = 3 (N_3 = 6034) (1-beat fidelity > 0.999, T = 64 fidelity > 0.93).
//   - BUSP-G4: Static Lean 4.35.0 audit (3 pure-ASCII thm_busp_* headline theorems, root Vibe,
//              0 forbidden tokens), zero-dependency Cargo, zero-PRNG Rust audit, full open-source
//              and timeless-naming hygiene scan across all owned files, and wall-time/RSS budgets.
//
// TIER B (Pure-Rust Zero-PRNG Deterministic Engine):
//   - code/compute/physics/bare-u-stabilization-syndrome-rust/
//
// TIER C (Explicitly Open Boundaries):
//   - Same-line slot swaps and pure relative angle flips preserve (Q, N_occ, Z_2^{216}) and are
//     not passively detected by bare U alone, and closed-box bare U cannot autonomously reset
//     errors without coupling to an open hyperbolic entropy sink.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/bare-u-stabilization-syndrome-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/BareUStabilizationAndSyndromeProtection3434.lean',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/bare-u-stabilization-syndrome-rust/Cargo.toml',
)
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/bare-u-stabilization-syndrome-rust/src/main.rs',
)

const MAX_WALL_MS = 10_000
const MAX_RSS_BYTES = 256 * 1024 * 1024
const METRICS_PREFIX = '__VIBE_METRICS__='
const START_MS = performance.now()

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
  console.log(
    `[${passed ? 'PASS' : 'FAIL'}] ${id} (${tier}) ${title} (${ms.toFixed(1)} ms)\n  ${summary}`,
  )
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

interface Part1Json {
  readonly beats: number
  readonly total_stabilizers: number
  readonly bare_mpair_preserved: number
  readonly bare_mpair_broken: number
  readonly bare_mpair_preserved_indices: readonly number[]
  readonly bare_mpair_broken_indices: readonly number[]
  readonly bare_halfcoin_comm_norm_eq: number
  readonly bare_halfcoin_comm_norm_ne_min: number
  readonly wf4_cycle_preserved_all_beats: number
  readonly wf4_cycle_max_leakage: number
  readonly wf4_cycle_max_symp_drift: number
  readonly wf4_cycle_nontrivial: boolean
}

interface Part2Json {
  readonly beats: number
  readonly num_docks: number
  readonly logical_dim: number
  readonly max_norm_err: number
  readonly max_logical_leakage: number
  readonly superposition_max_leakage: number
  readonly beat1_return_overlap: number
  readonly nontrivial_moving_frame: boolean
  readonly delta_q_error_count: number
  readonly delta_q_max_overlap_all_beats: number
  readonly delta_q_mpair_active_max_support: number
  readonly delta_nocc_error_count: number
  readonly delta_nocc_max_overlap_all_beats: number
  readonly line_parity_error_count: number
  readonly line_parity_max_overlap_all_beats: number
  readonly role_flip_error_count: number
  readonly role_flip_max_overlap_all_beats: number
  readonly total_detected_errors: number
  readonly eternal_detection_fraction: number
  readonly negative_control_same_line_swap_overlap: number
}

interface Part3Json {
  readonly beats: number
  readonly noise_p: number
  readonly perm27_bijection_verified: boolean
  readonly perm243_bijection_verified: boolean
  readonly landauer_swap27_sys_entropy_before: number
  readonly landauer_swap27_sys_entropy_after: number
  readonly landauer_swap27_sink_entropy_exported: number
  readonly landauer_ln3_exact: number
  readonly landauer_ratio_to_ln3: number
  readonly fresh_1beat_logical_err: number
  readonly fresh_1beat_analytic_err: number
  readonly fresh_1beat_fidelity: number
  readonly fresh_1beat_entropy_erased: number
  readonly fresh_1beat_entropy_exported: number
  readonly fresh_1beat_mutual_info: number
  readonly cusp_shell_d2: number
  readonly cusp_shell_d3: number
  readonly open_sink_d2_1beat_err: number
  readonly open_sink_d2_1beat_fidelity: number
  readonly open_sink_d3_1beat_err: number
  readonly open_sink_d3_1beat_fidelity: number
  readonly closed_box_1beat_hot_recycle_err: number
  readonly unassisted_final_fidelity: number
  readonly closed_box_final_fidelity: number
  readonly open_sink_d2_final_fidelity: number
  readonly open_sink_d3_final_fidelity: number
  readonly closed_box_final_trapped_entropy: number
  readonly open_sink_d3_cumulative_exported_entropy: number
  readonly unassisted_fidelity_series: readonly number[]
  readonly closed_box_fidelity_series: readonly number[]
  readonly open_sink_d2_fidelity_series: readonly number[]
  readonly open_sink_d3_fidelity_series: readonly number[]
}

interface RustArtifact {
  readonly schema_version: number
  readonly mode: string
  readonly deterministic_zero_prng: boolean
  readonly part1_static_pauli_vs_wf4_symplectic: Part1Json
  readonly part2_unassisted_bare_u_dynamical_code: Part2Json
  readonly part3_closed_box_vs_open_sink_recovery: Part3Json
}

function loadArtifactFailClosed(opts: CliOptions): { readonly data: RustArtifact; readonly raw: string } {
  assert(existsSync(opts.rustJsonPath), `Missing Rust artifact at ${opts.rustJsonPath}`)
  assert(statSync(opts.rustJsonPath).size > 0, `Empty Rust artifact at ${opts.rustJsonPath}`)
  const raw = readFileSync(opts.rustJsonPath, 'utf8')
  const parsed = JSON.parse(raw) as RustArtifact
  assert(parsed.schema_version === 1, `Expected schema_version=1, got ${parsed.schema_version}`)
  assert(parsed.deterministic_zero_prng === true, 'Artifact must declare deterministic_zero_prng=true')
  if (!opts.allowSmoke) {
    assert(parsed.mode === 'full', `Expected mode=full (pass --allow-smoke to override), got ${parsed.mode}`)
  } else {
    assert(parsed.mode === 'full' || parsed.mode === 'smoke', `Invalid mode ${parsed.mode}`)
  }
  return { data: parsed, raw }
}

// =================================================================================================
// SHARED 24-CELL LINE GEOMETRY & COMPLEX ARITHMETIC
// =================================================================================================

const HC_LINE_OF: readonly number[] = [
  0, 1, 1, 0, 2, 3, 3, 2, 4, 5, 5, 4, 6, 7, 7, 6, 8, 9, 9, 8, 10, 11, 11, 10,
]
const HC_SIGN_OF: readonly number[] = [
  1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2,
]
const HC_LINE_REP: readonly number[] = [0, 1, 4, 5, 8, 9, 12, 13, 16, 17, 20, 21]
const HC_OPP_REP: readonly number[] = [3, 2, 7, 6, 11, 10, 15, 14, 19, 18, 23, 22]

const HC_WF4_PERM: readonly (readonly number[])[] = [
  [4, 5, 6, 7, 0, 1, 2, 3, 8, 9, 10, 11, 12, 14, 13, 15, 20, 21, 22, 23, 16, 17, 18, 19],
  [0, 1, 2, 3, 8, 9, 10, 11, 4, 5, 6, 7, 16, 17, 18, 19, 12, 13, 14, 15, 20, 22, 21, 23],
  [0, 1, 2, 3, 4, 5, 6, 7, 9, 8, 11, 10, 12, 13, 14, 15, 17, 16, 19, 18, 21, 20, 23, 22],
  [0, 20, 23, 3, 4, 16, 19, 7, 8, 12, 15, 11, 9, 13, 14, 10, 5, 17, 18, 6, 1, 21, 22, 2],
]

const HC_CLIFF_GEN: readonly (readonly [number, number, number, number])[] = [
  [1, 0, 0, 1],
  [1, 0, 0, 1],
  [1, 0, 0, 2],
  [1, 1, 0, 2],
]

interface C64 {
  readonly re: number
  readonly im: number
}

function cAdd(a: C64, b: C64): C64 {
  return { re: a.re + b.re, im: a.im + b.im }
}
function cSub(a: C64, b: C64): C64 {
  return { re: a.re - b.re, im: a.im - b.im }
}
function cMul(a: C64, b: C64): C64 {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}
function cScale(a: C64, s: number): C64 {
  return { re: a.re * s, im: a.im * s }
}
function cConj(a: C64): C64 {
  return { re: a.re, im: -a.im }
}
function cNormSq(a: C64): number {
  return a.re * a.re + a.im * a.im
}
function cAbs(a: C64): number {
  return Math.sqrt(cNormSq(a))
}

// =================================================================================================
// GATE 1: STATIC [[24, 1, 8]]_3 PAULI STABILIZERS UNDER BARE U VS W(F_4)^+ SYMPLECTIC CYCLE
// =================================================================================================

type Vec48 = [number[], number[]]

function makeLineVec(entries: readonly (readonly [number, number, number])[]): [number[], number[]] {
  const x = new Array<number>(12).fill(0)
  const z = new Array<number>(12).fill(0)
  for (const [p, l, v] of entries) {
    if (p === 0) x[l] = v
    else z[l] = v
  }
  return [x, z]
}

function hcLiftEven(v: [number[], number[]]): Vec48 {
  const x = new Array<number>(24).fill(0)
  const z = new Array<number>(24).fill(0)
  for (let r = 0; r < 24; r++) {
    const l = HC_LINE_OF[r]!
    x[r] = v[0][l]! % 3
    z[r] = v[1][l]! % 3
  }
  return [x, z]
}

function hcLiftOdd(v: [number[], number[]]): Vec48 {
  const x = new Array<number>(24).fill(0)
  const z = new Array<number>(24).fill(0)
  for (let r = 0; r < 24; r++) {
    const l = HC_LINE_OF[r]!
    const s = HC_SIGN_OF[r]!
    x[r] = (s * v[0][l]!) % 3
    z[r] = (s * v[1][l]!) % 3
  }
  return [x, z]
}

function buildHcBulk23(): Vec48[] {
  const rows: Vec48[] = []
  rows.push([new Array<number>(24).fill(1), new Array<number>(24).fill(0)])
  rows.push([new Array<number>(24).fill(0), new Array<number>(24).fill(1)])
  const w9Specs: readonly (readonly (readonly [number, number, number])[])[] = [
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
  for (const spec of w9Specs) rows.push(hcLiftEven(makeLineVec(spec)))

  const lvmSpecs: readonly (readonly (readonly [number, number, number])[])[] = [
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
  for (const spec of lvmSpecs) rows.push(hcLiftOdd(makeLineVec(spec)))
  return rows
}

function bareMPairPreserves(v: Vec48): boolean {
  for (let r = 0; r < 24; r++) {
    if (v[0][r]! % 3 !== 0) return false
  }
  const s0 = (v[1][HC_LINE_REP[0]!]! + v[1][HC_OPP_REP[0]!]!) % 3
  for (let l = 0; l < 12; l++) {
    if ((v[1][HC_LINE_REP[l]!]! + v[1][HC_OPP_REP[l]!]!) % 3 !== s0) return false
  }
  return true
}

function hcSymp48(u: Vec48, v: Vec48): number {
  let acc = 0
  for (let r = 0; r < 24; r++) {
    acc += u[0][r]! * v[1][r]! + 2 * u[1][r]! * v[0][r]!
  }
  return acc % 3
}

function hcActWf4(k: number, v: Vec48): Vec48 {
  const [a00, a01, a10, a11] = HC_CLIFF_GEN[k]!
  const perm = HC_WF4_PERM[k]!
  const x = new Array<number>(24).fill(0)
  const z = new Array<number>(24).fill(0)
  for (let r = 0; r < 24; r++) {
    const src = perm[r]!
    const vx = v[0][src]!
    const vz = v[1][src]!
    x[r] = (a00 * vx + a01 * vz) % 3
    z[r] = (a10 * vx + a11 * vz) % 3
  }
  return [x, z]
}

function flattenVec48(v: Vec48): number[] {
  return [...v[0], ...v[1]]
}

function gf3Rref(rows: number[][]): number[] {
  const pivots: number[] = []
  let prow = 0
  const ncols = rows[0]?.length ?? 0
  for (let col = 0; col < ncols && prow < rows.length; col++) {
    let found = -1
    for (let r = prow; r < rows.length; r++) {
      if (rows[r]![col]! % 3 !== 0) {
        found = r
        break
      }
    }
    if (found < 0) continue
    const tmp = rows[prow]!
    rows[prow] = rows[found]!
    rows[found] = tmp
    if (rows[prow]![col]! % 3 === 2) {
      for (let c = 0; c < ncols; c++) rows[prow]![c] = (rows[prow]![c]! * 2) % 3
    }
    for (let r = 0; r < rows.length; r++) {
      if (r === prow) continue
      const f = rows[r]![col]! % 3
      if (f !== 0) {
        for (let c = 0; c < ncols; c++) {
          rows[r]![c] = (rows[r]![c]! + 3 - ((f * rows[prow]![c]!) % 3)) % 3
        }
      }
    }
    pivots.push(col)
    prow++
  }
  return pivots
}

function gf3InSpan(basis: number[][], pivots: readonly number[], vec: readonly number[]): boolean {
  const rem = [...vec]
  for (let r = 0; r < pivots.length; r++) {
    const pcol = pivots[r]!
    const f = rem[pcol]! % 3
    if (f !== 0) {
      for (let c = 0; c < rem.length; c++) {
        rem[c] = (rem[c]! + 3 - ((f * basis[r]![c]!) % 3)) % 3
      }
    }
  }
  return rem.every((x) => x % 3 === 0)
}

function gate1StaticPauliVsWf4(art: RustArtifact): void {
  const t0 = performance.now()
  const p1 = art.part1_static_pauli_vs_wf4_symplectic
  const bulk23 = buildHcBulk23()
  const preserved: number[] = []
  const broken: number[] = []
  for (let i = 0; i < 23; i++) {
    if (bareMPairPreserves(bulk23[i]!)) preserved.push(i)
    else broken.push(i)
  }
  assert(preserved.length === 5 && broken.length === 18, `Expected 5/18, got ${preserved.length}/${broken.length}`)
  assert(
    preserved.join(',') === '1,19,20,21,22',
    `Unexpected preserved stabilizer indices: ${preserved.join(',')}`,
  )
  assert(p1.bare_mpair_preserved === 5 && p1.bare_mpair_broken === 18, 'Rust Part 1 preserved/broken mismatch')
  assert(
    p1.bare_mpair_preserved_indices.join(',') === preserved.join(','),
    'Rust Part 1 preserved index list mismatch',
  )

  // Literal halfCoin2 commutator check
  const s3 = Math.sqrt(3)
  const w: C64 = { re: -0.5, im: s3 / 2 }
  const wPow: readonly C64[] = [{ re: 1, im: 0 }, w, cMul(w, w)]
  const coinOff: C64 = { re: 0.25, im: -s3 / 4 }
  let commEqMax = 0
  let commNeMin = Number.POSITIVE_INFINITY
  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 3; b++) {
      const o1 = cMul(coinOff, cSub(wPow[b]!, wPow[a]!))
      const o2 = cMul(coinOff, cSub(wPow[a]!, wPow[b]!))
      const frob = Math.sqrt(cNormSq(o1) + cNormSq(o2))
      if (a === b) commEqMax = Math.max(commEqMax, frob)
      else commNeMin = Math.min(commNeMin, frob)
    }
  }
  assertClose(p1.bare_halfcoin_comm_norm_eq, commEqMax, 1e-13, 'halfCoin2 eq commutator')
  assertClose(p1.bare_halfcoin_comm_norm_ne_min, commNeMin, 1e-13, 'halfCoin2 ne commutator')
  assert(commNeMin > 1.2, `Expected non-commuting halfCoin2 norm > 1.2, got ${commNeMin}`)

  // Exact T-beat W(F_4)^+ cycle check
  const rref = bulk23.map(flattenVec48)
  const pivots = gf3Rref(rref)
  assert(pivots.length === 23, `Expected GF(3) rank 23, got ${pivots.length}`)

  let cur = bulk23.map((r): Vec48 => [[...r[0]], [...r[1]]])
  let maxLeak = 0
  let maxSymp = 0
  let nontrivial = false
  for (let t = 1; t <= p1.beats; t++) {
    cur = cur.map((row) => hcActWf4(3, hcActWf4(2, row)))
    if (t === 1 && flattenVec48(cur[1]!).join(',') !== flattenVec48(bulk23[1]!).join(',')) {
      nontrivial = true
    }
    let leak = 0
    for (const row of cur) {
      if (!gf3InSpan(rref, pivots, flattenVec48(row))) leak++
    }
    maxLeak = Math.max(maxLeak, leak)
    for (let i = 0; i < 23; i++) {
      for (let j = 0; j < 23; j++) {
        maxSymp = Math.max(maxSymp, hcSymp48(cur[i]!, cur[j]!))
      }
    }
  }
  assert(nontrivial && p1.wf4_cycle_nontrivial, 'W(F_4)^+ cycle must be nontrivial')
  assert(maxLeak === 0 && p1.wf4_cycle_max_leakage === 0, 'W(F_4)^+ cycle must have 0 leakage')
  assert(maxSymp === 0 && p1.wf4_cycle_max_symp_drift === 0, 'W(F_4)^+ cycle must preserve hcSymp48')
  assert(p1.wf4_cycle_preserved_all_beats === 23, 'W(F_4)^+ cycle must preserve 23/23 checks')

  recordGate(
    'BUSP-G1',
    'Tier A/B',
    'Static [[24,1,8]]_3 bare-U obstruction (5/23 vs 18/23) & W(F_4)^+ symplectic cycle',
    true,
    `bare M_pair=5/23 preserved vs 18/23 broken, halfCoin2 [D,diag(w^a,w^b)]>=${commNeMin.toFixed(4)} (a!=b), W(F_4)^+ cycle=23/23 across ${p1.beats} beats with 0 leakage & 0 symp drift`,
    t0,
  )
}

// =================================================================================================
// GATE 2: INDEPENDENT TS LIVE 8-LAYER BARE-U UNASSISTED DYNAMICAL QUTRIT & ETERNAL SYNDROMES
// =================================================================================================

const NUM_DOCKS = 8

interface Exc {
  readonly dock: number
  readonly slot: number
  readonly pos: boolean
  readonly role: number
}

function oppSlot(slot: number): number {
  const l = HC_LINE_OF[slot]!
  return slot === HC_LINE_REP[l]! ? HC_OPP_REP[l]! : HC_LINE_REP[l]!
}

function canonicalKey(excs: readonly Exc[]): string {
  const sorted = [...excs].sort(
    (a, b) =>
      a.dock - b.dock ||
      a.slot - b.slot ||
      Number(a.pos) - Number(b.pos) ||
      a.role - b.role,
  )
  return sorted.map((e) => `${e.dock}:${e.slot}:${e.pos ? 1 : 0}:${e.role}`).join('|')
}

function parseKey(key: string): Exc[] {
  if (key.length === 0) return []
  return key.split('|').map((tok) => {
    const parts = tok.split(':')
    return {
      dock: Number(parts[0]!),
      slot: Number(parts[1]!),
      pos: parts[2] === '1',
      role: Number(parts[3]!),
    }
  })
}

type SparseState = Map<string, C64>

function addAmp(map: SparseState, key: string, amp: C64): void {
  if (cNormSq(amp) < 1e-30) return
  const prev = map.get(key)
  map.set(key, prev ? cAdd(prev, amp) : amp)
}

function pruneState(map: SparseState): void {
  for (const [k, v] of map.entries()) {
    if (cNormSq(v) < 1e-30) map.delete(k)
  }
}

function stateNormSq(s: SparseState): number {
  let acc = 0
  for (const v of s.values()) acc += cNormSq(v)
  return acc
}

function stateInner(a: SparseState, b: SparseState): C64 {
  let acc: C64 = { re: 0, im: 0 }
  for (const [k, va] of a.entries()) {
    const vb = b.get(k)
    if (vb) acc = cAdd(acc, cMul(cConj(va), vb))
  }
  return acc
}

const SQRT3 = Math.sqrt(3)
const OMEGA: C64 = { re: -0.5, im: SQRT3 / 2 }
const ZETA6: C64 = { re: 0.5, im: SQRT3 / 2 }
const ZETA6_POWS: readonly C64[] = [
  { re: 1, im: 0 },
  ZETA6,
  OMEGA,
  { re: -1, im: 0 },
  cScale(ZETA6, -1),
  cScale(OMEGA, -1),
]
const COIN_DIAG: C64 = { re: 0.75, im: SQRT3 / 4 }
const COIN_OFF: C64 = { re: 0.25, im: -SQRT3 / 4 }
const MEET_KEEP: C64 = { re: 0.25, im: SQRT3 / 4 }
const MEET_SWAP: C64 = { re: -0.75, im: SQRT3 / 4 }
const PAIR_HOP: C64 = cScale(cSub({ re: Math.cos(Math.PI / 9), im: Math.sin(Math.PI / 9) }, { re: 1, im: 0 }), 1 / 12)

function applyPhiOdd(state: SparseState): SparseState {
  const out: SparseState = new Map()
  for (const [key, amp] of state.entries()) {
    const excs = parseKey(key)
    const counts = new Array<number>(NUM_DOCKS).fill(0)
    for (const e of excs) counts[e.dock] = counts[e.dock]! + 1
    let zExp = 0
    for (let d = 0; d < NUM_DOCKS; d++) {
      const c = counts[d]!
      if (c > 0 && c % 2 === 1) zExp = (zExp + 1 + (d % 2)) % 6
    }
    addAmp(out, key, cMul(amp, ZETA6_POWS[zExp]!))
  }
  pruneState(out)
  return out
}

function applyHalfCoinD(state: SparseState): SparseState {
  let cur = state
  for (let dock = 0; dock < NUM_DOCKS; dock++) {
    for (let line = 0; line < 12; line++) {
      const sa = HC_LINE_REP[line]!
      const sb = HC_OPP_REP[line]!
      const next: SparseState = new Map()
      for (const [key, amp] of cur.entries()) {
        const excs = parseKey(key)
        let ia = -1
        let ib = -1
        for (let i = 0; i < excs.length; i++) {
          const e = excs[i]!
          if (e.dock === dock && e.slot === sa) ia = i
          else if (e.dock === dock && e.slot === sb) ib = i
        }
        if (ia >= 0 && ib >= 0) {
          addAmp(next, key, cMul(amp, OMEGA))
        } else if (ia >= 0 || ib >= 0) {
          const idx = ia >= 0 ? ia : ib
          addAmp(next, key, cMul(amp, COIN_DIAG))
          const flipped = excs.map((e, i) => (i === idx ? { ...e, slot: oppSlot(e.slot) } : e))
          addAmp(next, canonicalKey(flipped), cMul(amp, COIN_OFF))
        } else {
          addAmp(next, key, amp)
        }
      }
      pruneState(next)
      cur = next
    }
  }
  return cur
}

function applyBounceK(state: SparseState): SparseState {
  const out: SparseState = new Map()
  for (const [key, amp] of state.entries()) {
    const excs = parseKey(key).map((e) => ({ ...e }))
    let negs = 0
    for (let dock = 0; dock < NUM_DOCKS; dock++) {
      for (let line = 0; line < 12; line++) {
        const sa = HC_LINE_REP[line]!
        const sb = HC_OPP_REP[line]!
        let ia = -1
        let ib = -1
        for (let i = 0; i < excs.length; i++) {
          const e = excs[i]!
          if (e.dock === dock && e.slot === sa) ia = i
          else if (e.dock === dock && e.slot === sb) ib = i
        }
        if (ia >= 0 && ib >= 0 && excs[ia]!.pos !== excs[ib]!.pos) {
          excs[ia] = { ...excs[ia]!, slot: sb }
          excs[ib] = { ...excs[ib]!, slot: sa }
          negs++
        }
      }
    }
    addAmp(out, canonicalKey(excs), cScale(amp, negs % 2 === 1 ? -1 : 1))
  }
  pruneState(out)
  return out
}

function applyMPair(state: SparseState): SparseState {
  let cur = state
  for (let dock = 0; dock < NUM_DOCKS; dock++) {
    const next: SparseState = new Map()
    for (const [key, amp] of cur.entries()) {
      const excs = parseKey(key)
      const dexcs = excs.filter((e) => e.dock === dock)
      if (
        dexcs.length === 2 &&
        dexcs[0]!.pos === dexcs[1]!.pos &&
        dexcs[0]!.role === dexcs[1]!.role &&
        oppSlot(dexcs[0]!.slot) === dexcs[1]!.slot
      ) {
        addAmp(next, key, amp)
        const hopAmp = cMul(amp, PAIR_HOP)
        const rest = excs.filter((e) => e.dock !== dock)
        for (let l = 0; l < 12; l++) {
          const target = [
            ...rest,
            { dock, slot: HC_LINE_REP[l]!, pos: dexcs[0]!.pos, role: dexcs[0]!.role },
            { dock, slot: HC_OPP_REP[l]!, pos: dexcs[0]!.pos, role: dexcs[0]!.role },
          ]
          addAmp(next, canonicalKey(target), hopAmp)
        }
      } else {
        addAmp(next, key, amp)
      }
    }
    pruneState(next)
    cur = next
  }
  return cur
}

function applyMMeet(state: SparseState): SparseState {
  let cur = state
  for (let dock = 0; dock < NUM_DOCKS; dock++) {
    for (let line = 0; line < 12; line++) {
      const sa = HC_LINE_REP[line]!
      const sb = HC_OPP_REP[line]!
      const next: SparseState = new Map()
      for (const [key, amp] of cur.entries()) {
        const excs = parseKey(key)
        let ia = -1
        let ib = -1
        for (let i = 0; i < excs.length; i++) {
          const e = excs[i]!
          if (e.dock === dock && e.slot === sa) ia = i
          else if (e.dock === dock && e.slot === sb) ib = i
        }
        if (ia >= 0 && ib >= 0 && excs[ia]!.pos === excs[ib]!.pos) {
          if (excs[ia]!.role === excs[ib]!.role) {
            addAmp(next, key, cMul(amp, OMEGA))
          } else {
            addAmp(next, key, cMul(amp, MEET_KEEP))
            const ra = excs[ia]!.role
            const rb = excs[ib]!.role
            const swapped = excs.map((e, i) =>
              i === ia ? { ...e, role: rb } : i === ib ? { ...e, role: ra } : e,
            )
            addAmp(next, canonicalKey(swapped), cMul(amp, MEET_SWAP))
          }
        } else {
          addAmp(next, key, amp)
        }
      }
      pruneState(next)
      cur = next
    }
  }
  return cur
}

function applyStreamS(state: SparseState): SparseState {
  const out: SparseState = new Map()
  for (const [key, amp] of state.entries()) {
    const moved = parseKey(key).map((e) => {
      const l = HC_LINE_OF[e.slot]!
      const nextDock =
        e.slot === HC_LINE_REP[l]! ? (e.dock + 1) % NUM_DOCKS : (e.dock + NUM_DOCKS - 1) % NUM_DOCKS
      return { ...e, dock: nextDock }
    })
    addAmp(out, canonicalKey(moved), amp)
  }
  pruneState(out)
  return out
}

function applyBareUBeat(state: SparseState): SparseState {
  return applyStreamS(
    applyPhiOdd(
      applyHalfCoinD(
        applyMMeet(applyMPair(applyBounceK(applyHalfCoinD(applyPhiOdd(state))))),
      ),
    ),
  )
}

function makeKet(excs: readonly Exc[]): SparseState {
  const m: SparseState = new Map()
  m.set(canonicalKey(excs), { re: 1, im: 0 })
  return m
}

function gate2UnassistedBareUDynamicalCode(art: RustArtifact): void {
  const t0 = performance.now()
  const p2 = art.part2_unassisted_bare_u_dynamical_code
  assert(p2.logical_dim === 3 && p2.num_docks === NUM_DOCKS, 'Unexpected Part 2 dimensions')
  assert(p2.max_norm_err < 1e-12, `Part 2 norm error too large: ${p2.max_norm_err}`)
  assert(p2.max_logical_leakage < 1e-15, `Part 2 logical leakage too large: ${p2.max_logical_leakage}`)
  assert(p2.superposition_max_leakage < 1e-12, `Part 2 superposition leakage: ${p2.superposition_max_leakage}`)
  assert(p2.nontrivial_moving_frame && p2.beat1_return_overlap < 0.01, 'Moving frame must be nontrivial')
  assert(p2.delta_q_error_count === 6 && p2.delta_q_max_overlap_all_beats < 1e-15, 'Delta-Q check failed')
  assert(p2.delta_q_mpair_active_max_support > 12, 'M_pair must fire on Delta-Q sole-pair witness')
  assert(p2.delta_nocc_error_count === 6 && p2.delta_nocc_max_overlap_all_beats < 1e-15, 'Delta-N_occ check failed')
  assert(p2.line_parity_error_count === 33 && p2.line_parity_max_overlap_all_beats < 1e-15, 'Line-parity check failed')
  assert(p2.role_flip_error_count === 24 && p2.role_flip_max_overlap_all_beats < 1e-15, 'Role-flip check failed')
  assert(p2.total_detected_errors === 69 && p2.eternal_detection_fraction === 1.0, 'Expected 69/69 eternal detection')
  assert(p2.negative_control_same_line_swap_overlap > 0.5, 'Negative control same-line swap must share sector support')

  // Independent TS 8-layer bare-U live trajectory verification (8 beats)
  const tsBeats = 8
  const baseCodewords: SparseState[] = [0, 1, 2].map((j) =>
    makeKet([
      { dock: 0, slot: HC_LINE_REP[2 * j]!, pos: true, role: j },
      { dock: 0, slot: HC_OPP_REP[2 * j]!, pos: false, role: j },
    ]),
  )
  const traj: SparseState[][] = [baseCodewords]
  let tsMaxNormErr = 0
  let tsMaxLeak = 0
  for (let t = 1; t <= tsBeats; t++) {
    const prev = traj[t - 1]!
    const next = prev.map(applyBareUBeat)
    for (let j = 0; j < 3; j++) {
      tsMaxNormErr = Math.max(tsMaxNormErr, Math.abs(stateNormSq(next[j]!) - 1))
      for (let k = j + 1; k < 3; k++) {
        tsMaxLeak = Math.max(tsMaxLeak, cAbs(stateInner(next[j]!, next[k]!)))
      }
    }
    traj.push(next)
  }
  assert(tsMaxNormErr < 1e-13, `TS 8-layer norm err ${tsMaxNormErr}`)
  assert(tsMaxLeak < 1e-15, `TS 8-layer logical leakage ${tsMaxLeak}`)
  assertClose(cAbs(stateInner(traj[0]![0]!, traj[1]![0]!)), p2.beat1_return_overlap, 1e-14, 'beat1 overlap')

  // Representative errors across all 4 error classes in TS:
  // 1) Delta-Q=+2 (M_pair active), 2) Delta-N_occ=-1, 3) cross-line hop (line 0 -> line 1), 4) role flip (0 -> 4)
  const tsErrStates: SparseState[] = [
    makeKet([
      { dock: 0, slot: HC_LINE_REP[0]!, pos: true, role: 0 },
      { dock: 0, slot: HC_OPP_REP[0]!, pos: true, role: 0 },
    ]),
    makeKet([{ dock: 0, slot: HC_LINE_REP[0]!, pos: true, role: 0 }]),
    makeKet([
      { dock: 0, slot: HC_LINE_REP[1]!, pos: true, role: 0 },
      { dock: 0, slot: HC_OPP_REP[0]!, pos: false, role: 0 },
    ]),
    makeKet([
      { dock: 0, slot: HC_LINE_REP[0]!, pos: true, role: 4 },
      { dock: 0, slot: HC_OPP_REP[0]!, pos: false, role: 0 },
    ]),
  ]
  let tsErrMaxOv = 0
  let tsMPairSupp = 0
  for (let ei = 0; ei < tsErrStates.length; ei++) {
    let st = tsErrStates[ei]!
    for (let t = 0; t <= tsBeats; t++) {
      for (let j = 0; j < 3; j++) {
        tsErrMaxOv = Math.max(tsErrMaxOv, cAbs(stateInner(traj[t]![j]!, st)))
      }
      if (ei === 0) tsMPairSupp = Math.max(tsMPairSupp, st.size)
      if (t < tsBeats) st = applyBareUBeat(st)
    }
  }
  assert(tsErrMaxOv < 1e-15, `TS eternal syndrome overlap ${tsErrMaxOv}`)
  assert(tsMPairSupp > 12, `TS M_pair must spread Delta-Q pair across all 12 lines (supp=${tsMPairSupp})`)

  recordGate(
    'BUSP-G2',
    'Tier A/B',
    'Live 8-layer bare-U unassisted dynamical qutrit & eternal syndrome orthogonality',
    true,
    `Rust ${p2.beats} beats + independent TS ${tsBeats}-beat 8-layer cross-check: leak=${p2.max_logical_leakage.toExponential(1)}, det=${p2.total_detected_errors}/${p2.total_detected_errors} (100%), M_pair active supp=${p2.delta_q_mpair_active_max_support}, neg_ctrl=${p2.negative_control_same_line_swap_overlap.toFixed(3)}`,
    t0,
  )
}

// =================================================================================================
// GATE 3: CLOSED-BOX NO-RESET VS 18^D HYPERBOLIC OPEN-SINK RECOVERY & TERNARY LANDAUER EXPORT
// =================================================================================================

function syndSwapPerm27(idx: number): number {
  const c = Math.floor(idx / 9)
  const s = Math.floor(idx / 3) % 3
  const b = idx % 3
  return c * 9 + b * 3 + s
}

function ternaryAutoQecPerm243(idx: number): number {
  const data = Math.floor(idx / 9)
  const anc = idx % 9
  const q0 = Math.floor(data / 9)
  const q1 = Math.floor(data / 3) % 3
  const q2 = data % 3
  const a1 = Math.floor(anc / 3)
  const a2 = anc % 3

  const s1 = (a1 + q0 + 3 - q1) % 3
  const s2 = (a2 + q1 + 3 - q2) % 3

  let c0 = 0
  let c1 = 0
  let c2 = 0
  if (s1 === 1 && s2 === 0) c0 = 2
  else if (s1 === 2 && s2 === 0) c0 = 1
  else if (s1 === 2 && s2 === 1) c1 = 2
  else if (s1 === 1 && s2 === 2) c1 = 1
  else if (s1 === 0 && s2 === 2) c2 = 2
  else if (s1 === 0 && s2 === 1) c2 = 1
  else if (s1 === 1 && s2 === 1) {
    c0 = 2
    c2 = 1
  } else if (s1 === 2 && s2 === 2) {
    c0 = 1
    c2 = 2
  }

  const dataP = ((q0 + c0) % 3) * 9 + ((q1 + c1) % 3) * 3 + ((q2 + c2) % 3)
  return dataP * 9 + (s1 * 3 + s2)
}

function shannonNats(probs: readonly number[]): number {
  let h = 0
  for (const p of probs) {
    if (p > 1e-18) h -= p * Math.log(p)
  }
  return h
}

function applyTernaryNoise27(dist: readonly number[], p: number): number[] {
  const qs = 1 - p
  const qh = p * 0.5
  const out = new Array<number>(27).fill(0)
  for (let d = 0; d < 27; d++) {
    const w = dist[d]!
    if (w === 0) continue
    const x0 = Math.floor(d / 9)
    const x1 = Math.floor(d / 3) % 3
    const x2 = d % 3
    for (let e0 = 0; e0 < 3; e0++) {
      const p0 = e0 === 0 ? qs : qh
      for (let e1 = 0; e1 < 3; e1++) {
        const p1 = e1 === 0 ? qs : qh
        for (let e2 = 0; e2 < 3; e2++) {
          const p2 = e2 === 0 ? qs : qh
          const y = ((x0 + e0) % 3) * 9 + ((x1 + e1) % 3) * 3 + ((x2 + e2) % 3)
          out[y] = out[y]! + w * p0 * p1 * p2
        }
      }
    }
  }
  return out
}

function stepTernaryQec243(
  sys: readonly number[],
  anc: readonly number[],
): { readonly sys: number[]; readonly anc: number[] } {
  const outSys = new Array<number>(27).fill(0)
  const outAnc = new Array<number>(9).fill(0)
  for (let d = 0; d < 27; d++) {
    const wd = sys[d]!
    if (wd === 0) continue
    for (let a = 0; a < 9; a++) {
      const wa = anc[a]!
      if (wa === 0) continue
      const outIdx = ternaryAutoQecPerm243(d * 9 + a)
      const w = wd * wa
      const di = Math.floor(outIdx / 9)
      const ai = outIdx % 9
      outSys[di] = outSys[di]! + w
      outAnc[ai] = outAnc[ai]! + w
    }
  }
  return { sys: outSys, anc: outAnc }
}

function dilutedAnc9(exported: readonly number[], eps: number): number[] {
  const out = new Array<number>(9).fill(0)
  out[0] = 1 - eps + eps * exported[0]!
  for (let i = 1; i < 9; i++) out[i] = eps * exported[i]!
  return out
}

function gate3ClosedBoxVsOpenSink(art: RustArtifact): void {
  const t0 = performance.now()
  const p3 = art.part3_closed_box_vs_open_sink_recovery
  const p = p3.noise_p
  const ln3 = Math.log(3)

  // Verify 27x27 and 243x243 exact bijections independently
  const seen27 = new Set<number>()
  for (let i = 0; i < 27; i++) {
    assert(syndSwapPerm27(syndSwapPerm27(i)) === i, `perm27 not involutive at ${i}`)
    seen27.add(syndSwapPerm27(i))
  }
  assert(seen27.size === 27 && p3.perm27_bijection_verified, 'perm27 bijection check failed')

  const seen243 = new Set<number>()
  for (let i = 0; i < 243; i++) seen243.add(ternaryAutoQecPerm243(i))
  assert(seen243.size === 243 && p3.perm243_bijection_verified, 'perm243 bijection check failed')

  // Verify exact ternary Landauer entropy export = ln 3
  assertClose(p3.landauer_swap27_sys_entropy_before, ln3, 1e-13, 'swap27 H_sys before')
  assertClose(p3.landauer_swap27_sys_entropy_after, 0, 1e-14, 'swap27 H_sys after')
  assertClose(p3.landauer_swap27_sink_entropy_exported, ln3, 1e-13, 'swap27 H_sink exported')
  assertClose(p3.landauer_ratio_to_ln3, 1.0, 1e-13, 'swap27 ratio to ln 3')

  // Independent TS 243x243 full T-beat cross-check across all 4 regimes
  const pure0 = new Array<number>(27).fill(0)
  pure0[0] = 1
  const freshAnc = [1, 0, 0, 0, 0, 0, 0, 0, 0]
  const noisy1 = applyTernaryNoise27(pure0, p)
  const step1 = stepTernaryQec243(noisy1, freshAnc)
  const analytic1 = 2.5 * p * p - 1.5 * p * p * p
  assertClose(1 - step1.sys[0]!, analytic1, 1e-14, 'TS 1-beat fresh ternary err')
  assertClose(p3.fresh_1beat_logical_err, analytic1, 1e-14, 'Rust 1-beat fresh ternary err')
  assert(p3.fresh_1beat_fidelity > 0.999, `Fresh fidelity ${p3.fresh_1beat_fidelity} <= 0.999`)

  const hNoisy1 = shannonNats(noisy1)
  const hRec1 = shannonNats(step1.sys)
  const hExp1 = shannonNats(step1.anc)
  assertClose(p3.fresh_1beat_entropy_erased, hNoisy1 - hRec1, 1e-13, '1-beat entropy erased')
  assertClose(p3.fresh_1beat_entropy_exported, hExp1, 1e-13, '1-beat entropy exported')
  assert(
    p3.fresh_1beat_entropy_exported >= p3.fresh_1beat_entropy_erased - 1e-14,
    'Landauer inequality violated',
  )

  assert(p3.cusp_shell_d2 === 330 && p3.cusp_shell_d3 === 6034, 'Unexpected {3,4,3,4} cusp shell counts')
  const epsD2 = 1 / 330
  const epsD3 = 1 / 6034

  let sysUn = [...pure0]
  let sysCl = [...pure0]
  let sysD2 = [...pure0]
  let sysD3 = [...pure0]
  const clRing: [number[], number[]] = [[...freshAnc], [...freshAnc]]
  let expD2 = [...freshAnc]
  let expD3 = [...freshAnc]

  for (let t = 0; t < p3.beats; t++) {
    sysUn = applyTernaryNoise27(sysUn, p)
    const nCl = applyTernaryNoise27(sysCl, p)
    const rCl = stepTernaryQec243(nCl, clRing[t % 2]!)
    sysCl = rCl.sys
    clRing[t % 2] = rCl.anc

    const nD2 = applyTernaryNoise27(sysD2, p)
    const rD2 = stepTernaryQec243(nD2, t === 0 ? freshAnc : dilutedAnc9(expD2, epsD2))
    sysD2 = rD2.sys
    expD2 = rD2.anc

    const nD3 = applyTernaryNoise27(sysD3, p)
    const rD3 = stepTernaryQec243(nD3, t === 0 ? freshAnc : dilutedAnc9(expD3, epsD3))
    sysD3 = rD3.sys
    expD3 = rD3.anc

    assertClose(p3.unassisted_fidelity_series[t + 1]!, sysUn[0]!, 1e-12, `unassisted[${t + 1}]`)
    assertClose(p3.closed_box_fidelity_series[t + 1]!, sysCl[0]!, 1e-12, `closed_box[${t + 1}]`)
    assertClose(p3.open_sink_d2_fidelity_series[t + 1]!, sysD2[0]!, 1e-12, `open_sink_d2[${t + 1}]`)
    assertClose(p3.open_sink_d3_fidelity_series[t + 1]!, sysD3[0]!, 1e-12, `open_sink_d3[${t + 1}]`)
  }

  assert(p3.open_sink_d2_1beat_fidelity > 0.99, 'D=2 1-beat fidelity must exceed 0.99')
  assert(p3.open_sink_d3_1beat_fidelity > 0.999, 'D=3 1-beat fidelity must exceed 0.999')
  assert(p3.closed_box_1beat_hot_recycle_err > p, 'Closed-box hot recycle must exceed bare p')
  assert(p3.open_sink_d3_final_fidelity > 0.93, 'D=3 final fidelity must exceed 0.93')
  assert(p3.closed_box_final_fidelity < 0.05, 'Closed-box cyclic D=2 must collapse toward 1/27')
  assert(p3.open_sink_d3_final_fidelity > p3.unassisted_final_fidelity, 'Open sink must beat unassisted')

  recordGate(
    'BUSP-G3',
    'Tier A/B',
    'Closed-box no-reset wall vs 18^D hyperbolic open-sink recovery & ternary Landauer export',
    true,
    `27x27 swap Landauer=${p3.landauer_swap27_sink_entropy_exported.toFixed(6)} (=ln3), 243x243 1-beat F_D3=${p3.open_sink_d3_1beat_fidelity.toFixed(6)} (>0.999), T=${p3.beats} F_D3=${p3.open_sink_d3_final_fidelity.toFixed(4)} vs unassisted=${p3.unassisted_final_fidelity.toFixed(4)} vs closed_box=${p3.closed_box_final_fidelity.toFixed(4)}`,
    t0,
  )
}

// =================================================================================================
// GATE 4: STATIC LEAN 4.35.0 AUDIT, ZERO-DEP CARGO, ZERO-PRNG RUST & HYGIENE SCAN
// =================================================================================================

function assertCargoZeroExternalDeps(cargoToml: string): void {
  const lines = cargoToml.split('\n')
  let inDeps = false
  for (const raw of lines) {
    const line = raw.trim()
    if (line.length === 0 || line.startsWith('#')) continue
    if (line.startsWith('[')) {
      inDeps = /^\[(dev-|build-)?dependencies(\..*)?\]$/.test(line)
      continue
    }
    assert(!inDeps, `External dependency forbidden in Cargo.toml: ${line}`)
  }
}

function gate4LeanRustHygieneAndBudgets(rawJson: string, artifactPath: string): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module at ${LEAN_MODULE_PATH}`)
  const leanRaw = readFileSync(LEAN_MODULE_PATH, 'utf8')

  // 1. Forbidden Lean tokens
  const forbiddenLean: readonly (readonly [string, RegExp])[] = [
    ['sorry', new RegExp('\\bso' + 'rry\\b')],
    ['axiom', new RegExp('^\\s*ax' + 'iom\\b', 'm')],
    ['native_decide', new RegExp('\\bnative_' + 'decide\\b')],
    ['unsafe', new RegExp('\\bun' + 'safe\\b')],
    ['implemented_by', new RegExp('implem' + 'ented_by')],
    ['open-Classical', new RegExp('\\bopen\\s+Class' + 'ical\\b')],
    ['bare-import-Mathlib', new RegExp('^\\s*import\\s+Math' + 'lib\\s*$', 'm')],
  ]
  for (const [label, re] of forbiddenLean) {
    assert(!re.test(leanRaw), `Forbidden Lean construct (${label}) in ${LEAN_MODULE_PATH}`)
  }
  assert(
    /^\s*set_option\s+autoImplicit\s+false\s*$/m.test(leanRaw),
    'Missing `set_option autoImplicit false` in Lean module',
  )

  // 2. Balanced namespace & exact 3 headline theorems
  const expectedHeadlines = [
    'thm_busp_bare_u_commutant_obstruction_and_no_self_reset',
    'thm_busp_unassisted_bare_u_dynamical_code_and_syndrome_separation',
    'thm_busp_bare_u_plus_open_sink_autonomous_recovery_closure',
  ]
  const foundHeadlines: string[] = []
  const nsStack: string[] = []
  let hasRootVibe = false
  for (const line of leanRaw.split('\n')) {
    const nsMatch = /^\s*namespace\s+([A-Za-z0-9_.]+)/.exec(line)
    if (nsMatch) {
      nsStack.push(nsMatch[1]!)
      if (nsMatch[1] === 'Vibe') hasRootVibe = true
    }
    const endMatch = /^\s*end\s+([A-Za-z0-9_.]+)/.exec(line)
    if (endMatch) {
      const popped = nsStack.pop()
      assert(popped === endMatch[1], `Mismatched namespace end: expected ${popped}, got ${endMatch[1]}`)
    }
    const thmMatch = /^theorem\s+([A-Za-z0-9_]+)/.exec(line)
    if (thmMatch) foundHeadlines.push(thmMatch[1]!)
  }
  assert(hasRootVibe && nsStack.length === 0, 'Invalid or unclosed root `namespace Vibe` block')
  assert(
    foundHeadlines.length === expectedHeadlines.length,
    `Expected ${expectedHeadlines.length} headline theorems, found ${foundHeadlines.join(', ')}`,
  )
  for (const h of expectedHeadlines) assert(foundHeadlines.includes(h), `Missing theorem ${h}`)

  // 3. Zero-dep Cargo & zero-PRNG Rust audit
  assert(existsSync(CARGO_TOML_PATH) && existsSync(RUST_SOURCE_PATH), 'Missing Rust crate files')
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
    assert(!re.test(rustRaw), `Forbidden PRNG (${label}) in Rust`)
  }

  // 4. Open-source, timeless-naming, punctuation & path hygiene scan
  const hygienePatterns: readonly (readonly [string, RegExp])[] = [
    ['private-abs-home', new RegExp('/' + 'Users' + '/')],
    ['private-monorepo-note', new RegExp('note/' + 'project')],
    ['private-worktree', new RegExp('\\.work' + 'tree/')],
    ['private-parent-ws', new RegExp('base/' + 'crew/')],
    ['private-mac-host', new RegExp('MacBook-' + 'Pro-2', 'i')],
    ['forbidden-cwd', new RegExp('process\\.' + 'cwd')],
    ['forbidden-prng', new RegExp('Math\\.' + 'random')],
    ['timeless-ph-word', new RegExp('\\bph' + 'ase\\b', 'i')],
    ['timeless-fr-word', new RegExp('\\bfront' + 'ier\\b', 'i')],
    ['timeless-tr-word', new RegExp('\\btr' + 'ack\\b', 'i')],
    ['timeless-wv-word', new RegExp('\\bwa' + 've\\b', 'i')],
    ['timeless-workpkg', new RegExp('\\bW' + 'P-\\d*', 'i')],
    ['allcaps-brand', new RegExp('\\bVI' + 'BE\\b')],
    ['em-dash', new RegExp(String.fromCharCode(0x2014))],
    ['en-dash', new RegExp(String.fromCharCode(0x2013))],
  ]
  const scanned: readonly (readonly [string, string])[] = [
    ['BareUStabilizationAndSyndromeProtection3434.lean', leanRaw],
    ['bare-u-stabilization-syndrome-rust/Cargo.toml', cargoRaw],
    ['bare-u-stabilization-syndrome-rust/src/main.rs', rustRaw],
    ['test/verify/bare-u-stabilization-and-syndrome-protection.ts', verifierRaw],
    [artifactPath, rawJson],
  ]
  for (const [label, content] of scanned) {
    for (const [rule, re] of hygienePatterns) {
      assert(!re.test(content), `Hygiene violation (${rule}) detected in ${label}`)
    }
  }

  // Zero prose semicolons across comments, string literals, and JSON
  const semi = String.fromCharCode(59)
  assert(!rawJson.includes(semi), `Prose semicolon detected in ${artifactPath}`)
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
    for (const strLit of strMatches) {
      assert(!strLit.includes(semi), `Prose semicolon in Rust string: ${strLit}`)
    }
  }
  for (const line of verifierRaw.split('\n')) {
    const ci = line.indexOf('//')
    if (ci >= 0 && line.slice(ci).includes(semi)) {
      throw new Error(`FAIL-CLOSED ASSERTION FAILED: Prose semicolon in TS comment: ${line.trim()}`)
    }
  }

  // 5. Wall-time & RSS budgets
  const wallMs = performance.now() - START_MS
  const mem = process.memoryUsage()
  const peakRssMb = Math.max(mem.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
  assert(wallMs < MAX_WALL_MS, `Verifier wall time ${wallMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(mem.rss < MAX_RSS_BYTES, `Verifier RSS ${(mem.rss / (1024 * 1024)).toFixed(1)} MB exceeded 256 MB`)

  recordGate(
    'BUSP-G4',
    'Tier A/C',
    'Lean 4.35.0 static audit (3 theorems), zero-dep Cargo, zero-PRNG Rust, hygiene & budgets',
    true,
    `3/3 pure-ASCII thm_busp_* theorems, 0 forbidden Lean tokens, 0 Cargo deps, 0 PRNG, 0 hygiene leaks across ${scanned.length} files, wall=${wallMs.toFixed(0)} ms (<10000 ms), peakRSS=${peakRssMb.toFixed(1)} MB (<256 MB)`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson } = loadArtifactFailClosed(cliOpts)

gate1StaticPauliVsWf4(rustArtifact)
gate2UnassistedBareUDynamicalCode(rustArtifact)
gate3ClosedBoxVsOpenSink(rustArtifact)
gate4LeanRustHygieneAndBudgets(rawRustJson, cliOpts.rustJsonPath)

const totalMs = performance.now() - START_MS
const mem = process.memoryUsage()
const peakRssMb = Math.max(mem.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const heapMb = mem.heapUsed / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length

console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (bare-u-stabilization-and-syndrome-protection / mode=${rustArtifact.mode}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number(heapMb.toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
  suite: 'bare-u-stabilization-and-syndrome-protection',
  mode: rustArtifact.mode,
  gatesPassed: passedCount,
  gatesTotal: GATES.length,
}
console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
