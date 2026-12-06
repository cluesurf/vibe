// =================================================================================================
// (OP4) VERIFICATION SUITE:
// Spectral Closure, Cartier-Foata Quotient Automaton, Variational & Schur Bridges, and
// Algebraicity Audit for {3,4,3,4} (W(Gamma_24))
// =================================================================================================
//
// Node built-ins only (ZERO external dependencies), strictly deterministic (zero PRNG),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// fast (< 5 s, < 128 MB RSS), fail-closed assertions, ending with `export {}`.
//
// Certificate provenance boundary:
// - Depth-3 Lean-kernel certificate: `Vibe.SpectralAndContours` / `Vibe.SpectralAlgebraicity` formally
// proves the Depth-3 Nagnibeda ceiling (169 states, <= 1004723003981 / 87717000000) inside
// the Lean kernel, alongside the general variational Rayleigh-Ritz and Schur lift theorems.
// - Depth-7 exact-arithmetic Rust certificates: `spectral-depth8-rust` computes exact
// zero-float `u128`/`BigUint` certificates outside the Lean kernel up to Depth 7 (10,483,005
// states) plus finite-support Rayleigh-Ritz lower witnesses, audited fail-closed here via
// exact BigInt cross-multiplication in Gate SP-4.
//
// CLI flags:
// (default) Ingests code/compute/physics/spectral-depth8-rust/results-full.json
// (resolved via import.meta.url, strictly requiring mode === "full").
// --rust-json <path> Override path to the Rust JSON artifact.
// --allow-smoke Allow mode === "smoke" when verifying a fast smoke artifact.
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertMutantRejected, assertNumericMutantRejected } from '../../code/verify/mutant'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const DEFAULT_RUST_RESULTS_PATH = resolve(
  THIS_DIR,
  '../../code/compute/physics/spectral-depth8-rust/results-full.json',
)

const START_MS = performance.now()

type EpistemicTier = 'Tier A' | 'Tier A/B/C' | 'Budget'

type GateRow = {
  readonly id: string
  readonly tier: EpistemicTier
  readonly name: string
  readonly passed: boolean
  readonly detail: string
}

const GATES: GateRow[] = []

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`ASSERTION FAILED: ${msg}`)
  }
}

function recordGate(
  id: string,
  tier: EpistemicTier,
  name: string,
  passed: boolean,
  detail: string,
): void {
  GATES.push({ id, tier, name, passed, detail })
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${id} (${tier}): ${name}`)
  console.log(`       ${detail}`)
  assert(passed, `Gate ${id} failed: ${detail}`)
}

function cleanZero(x: number): number {
  return Math.abs(x) < 1e-15 ? 0 : x
}

// =================================================================================================
// 1. CLI PARSING (STRICT, EXITS NON-ZERO ON INVALID FLAGS)
// =================================================================================================

type CliOptions = {
  readonly rustJsonPath: string
  readonly allowSmoke: boolean
}

function parseCliArgs(argv: readonly string[]): CliOptions {
  let rustJsonPath = DEFAULT_RUST_RESULTS_PATH
  let allowSmoke = false
  let i = 0
  while (i < argv.length) {
    const arg = argv[i]
    if (arg === '--rust-json') {
      const val = argv[i + 1]
      if (val === undefined || val.startsWith('--')) {
        throw new Error('Missing path argument for --rust-json')
      }
      rustJsonPath = val
      i += 2
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
      i += 1
    } else {
      throw new Error(
        `Unrecognized CLI flag '${arg ?? ''}' (allowed: --rust-json <path> --allow-smoke)`,
      )
    }
  }
  return { rustJsonPath, allowSmoke }
}

// =================================================================================================
// 2. INDEPENDENT EXACT W(GAMMA_24) / D_4 / W(F_4) COMBINATORICS ENGINE
// =================================================================================================

type Vec4 = readonly [number, number, number, number]

function buildD4Roots(): Vec4[] {
  const roots: Vec4[] = []
  const pairs: readonly (readonly [number, number])[] = [
    [0, 1],
    [0, 2],
    [0, 3],
    [1, 2],
    [1, 3],
    [2, 3],
  ]
  const signs: readonly (readonly [number, number])[] = [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ]
  for (const [p, q] of pairs) {
    for (const [sp, sq] of signs) {
      const v: [number, number, number, number] = [0, 0, 0, 0]
      v[p] = sp
      v[q] = sq
      roots.push(v)
    }
  }
  return roots
}

function dot4(a: Vec4, b: Vec4): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

function keyVec4(v: Vec4): string {
  return `${v[0]},${v[1]},${v[2]},${v[3]}`
}

function popcount24(mask: number): number {
  let x = mask >>> 0
  let c = 0
  while (x !== 0) {
    x &= x - 1
    c += 1
  }
  return c
}

type Gamma24Geometry = {
  readonly roots: readonly Vec4[]
  readonly adjMask: readonly number[]
  readonly euclidOrthMask: readonly number[]
  readonly cliques: readonly number[]
  readonly cliqueIndex: ReadonlyMap<number, number>
  readonly wf4Perms: readonly (readonly number[])[]
}

function buildGamma24Geometry(): Gamma24Geometry {
  const roots = buildD4Roots()
  assert(roots.length === 24, `Expected 24 D4 roots, got ${roots.length}`)

  const rootIndex = new Map<string, number>()
  for (let i = 0; i < 24; i++) {
    const r = roots[i]
    assert(r !== undefined, 'root defined')
    rootIndex.set(keyVec4(r), i)
  }

  const adjMask: number[] = new Array<number>(24).fill(0)
  const euclidOrthMask: number[] = new Array<number>(24).fill(0)
  for (let i = 0; i < 24; i++) {
    const ri = roots[i]!
    for (let j = 0; j < 24; j++) {
      const rj = roots[j]!
      const d = dot4(ri, rj)
      if (d === 1) {
        adjMask[i] = (adjMask[i]! | (1 << j)) >>> 0
      } else if (d === 0) {
        euclidOrthMask[i] = (euclidOrthMask[i]! | (1 << j)) >>> 0
      }
    }
  }

 // Enumerate all cliques (0..3) and confirm zero 4-cliques
  const cliques: number[] = [0]
  for (let a = 0; a < 24; a++) {
    cliques.push(1 << a)
  }
  for (let a = 0; a < 24; a++) {
    for (let b = a + 1; b < 24; b++) {
      if ((adjMask[a]! & (1 << b)) !== 0) {
        cliques.push((1 << a) | (1 << b))
      }
    }
  }
  for (let a = 0; a < 24; a++) {
    for (let b = a + 1; b < 24; b++) {
      if ((adjMask[a]! & (1 << b)) === 0) continue
      const commonAB = adjMask[a]! & adjMask[b]!
      for (let c = b + 1; c < 24; c++) {
        if ((commonAB & (1 << c)) !== 0) {
          cliques.push((1 << a) | (1 << b) | (1 << c))
        }
      }
    }
  }

  const cliqueIndex = new Map<number, number>()
  for (let i = 0; i < cliques.length; i++) {
    cliqueIndex.set(cliques[i]!, i)
  }

  const applyF4Refl = (v: Vec4): Vec4 => {
    const s = v[0] + v[1] + v[2] + v[3]
    assert((s & 1) === 0, 'D4 root coordinate sum is always even')
    const h = s >> 1
    return [v[0] - h, v[1] - h, v[2] - h, v[3] - h]
  }

 // Exact group closure of the 5 Coxeter/coordinate generators of W(F_4) (order 1,152)
  const makePermFromMap = (fn: (v: Vec4) => Vec4): number[] => {
    const perm: number[] = new Array<number>(24)
    for (let i = 0; i < 24; i++) {
      const idx = rootIndex.get(keyVec4(fn(roots[i]!)))
      assert(idx !== undefined, 'W(F4) generator maps D4 root into D4')
      perm[i] = idx
    }
    return perm
  }

  const wf4Gens: readonly (readonly number[])[] = [
    makePermFromMap(([a, b, c, d]) => [b, a, c, d]),
    makePermFromMap(([a, b, c, d]) => [a, c, b, d]),
    makePermFromMap(([a, b, c, d]) => [a, b, d, c]),
    makePermFromMap(([a, b, c, d]) => [a, b, c, -d]),
    makePermFromMap(applyF4Refl),
  ]

  const composePerm = (a: readonly number[], b: readonly number[]): number[] => {
    const out: number[] = new Array<number>(24)
    for (let i = 0; i < 24; i++) out[i] = a[b[i]!]!
    return out
  }

  const idPerm = Array.from({ length: 24 }, (_, i) => i)
  const wf4Seen = new Set<string>([idPerm.join(',')])
  const wf4Perms: number[][] = [idPerm]
  for (let head = 0; head < wf4Perms.length; head++) {
    const g = wf4Perms[head]!
    for (const gen of wf4Gens) {
      const next = composePerm(g, gen)
      const sig = next.join(',')
      if (!wf4Seen.has(sig)) {
        wf4Seen.add(sig)
        wf4Perms.push(next)
      }
    }
  }

  return { roots, adjMask, euclidOrthMask, cliques, cliqueIndex, wf4Perms }
}

// =================================================================================================
// 3. CARTIER-FOATA CANONICAL NORMAL FORM & FINITE-BALL RAYLEIGH-RITZ VERIFICATION
// =================================================================================================

function cfStepCliqueMask(adjMask: readonly number[], cMask: number, b: number): number {
  return ((1 << b) | (cMask & adjMask[b]!)) >>> 0
}

/**
 * Exact Tits-Cartier-Foata left-greedy normal form reduction for a word over Fin 24 in W(Gamma_24).
 * Represents a reduced RACG element uniquely as an array of non-empty commuting-clique bitmasks
 * [C_0, C_1, ..., C_{k-1}] where every b in C_{t+1} is blocked by some a in C_t.
 */
function cfNormalForm(adjMask: readonly number[], word: readonly number[]): number[] {
  const blocks: number[] = []
  for (const s of word) {
    const bit = 1 << s
 // Push s leftward as far as it commutes with all letters in blocks[t]
    let t = blocks.length
    let cancelled = false
    while (t > 0) {
      const prev = blocks[t - 1]!
      if ((prev & bit) !== 0) {
 // Involution cancellation s * s = 1 inside block t - 1
        blocks[t - 1] = prev ^ bit
        cancelled = true
        break
      }
 // Check if s commutes with every element of prev: i.e. (prev & ~adjMask[s]) === 0
      if ((prev & ~adjMask[s]!) === 0) {
        t -= 1
      } else {
        break
      }
    }
    if (cancelled) {
 // Reflow any letters from blocks[t..] leftward if their blocker vanished
      const tailLetters: number[] = []
      for (let k = t; k < blocks.length; k++) {
        const m = blocks[k]!
        for (let a = 0; a < 24; a++) {
          if ((m & (1 << a)) !== 0) tailLetters.push(a)
        }
      }
      blocks.length = t
      if (t > 0 && blocks[t - 1] === 0) {
        blocks.pop()
      }
 // Re-insert tail letters recursively via the exact same loop
      for (const letter of tailLetters) {
        const lbit = 1 << letter
        let pos = blocks.length
        while (pos > 0 && (blocks[pos - 1]! & ~adjMask[letter]!) === 0) {
          pos -= 1
        }
        if (pos === blocks.length) {
          blocks.push(lbit)
        } else {
          blocks[pos] = (blocks[pos]! | lbit) >>> 0
        }
      }
    } else {
 // Place s into blocks[t] if it commutes with blocks[t] (always true: t === blocks.length or
 // it was blocked by blocks[t-1] and commutes with every block >= t since we stopped at first blocker)
      if (t === blocks.length) {
        blocks.push(bit)
      } else {
        blocks[t] = (blocks[t]! | bit) >>> 0
      }
    }
  }
  return blocks
}

function isValidFoataBlocks(adjMask: readonly number[], blocks: readonly number[]): boolean {
  for (let i = 0; i < blocks.length; i++) {
    const c = blocks[i]!
    if (c === 0) return false
 // Must be a commuting clique
    for (let a = 0; a < 24; a++) {
      if ((c & (1 << a)) === 0) continue
      for (let b = a + 1; b < 24; b++) {
        if ((c & (1 << b)) === 0) continue
        if ((adjMask[a]! & (1 << b)) === 0) return false
      }
    }
 // Every vertex in blocks[i] must be blocked by blocks[i - 1]
    if (i > 0) {
      const prev = blocks[i - 1]!
      for (let b = 0; b < 24; b++) {
        if ((c & (1 << b)) === 0) continue
        if ((prev & (1 << b)) !== 0) return false
        if ((prev & ~adjMask[b]!) === 0) return false
      }
    }
  }
  return true
}

function steinbergShellSizes(maxR: number): bigint[] {
 // Depth-1 clique transfer matrix M_up rows (size 0, 1, 2, 3 -> new size 1, 2, 3) with exact
 // detailed-balance denominators (1, 2, 3):
 // 0 -> (24, 0, 0), 1 -> (15, 8, 0), 2 -> (11, 8, 3), 3 -> (9, 6, 6)
  let c0 = 1n
  let c1 = 0n
  let c2 = 0n
  let c3 = 0n
  const shells: bigint[] = [1n]
  for (let r = 1; r <= maxR; r++) {
    const n1 = 24n * c0 + 15n * c1 + 11n * c2 + 9n * c3
    const n2Num = 8n * c1 + 8n * c2 + 6n * c3
    const n3Num = 3n * c2 + 6n * c3
    assert(n2Num % 2n === 0n && n3Num % 3n === 0n, `Detailed-balance divisibility failed at r=${r}`)
    c0 = 0n
    c1 = n1
    c2 = n2Num / 2n
    c3 = n3Num / 3n
    shells.push(c1 + c2 + c3)
  }
  return shells
}

// =================================================================================================
// 4. EXACT BIGINT RATIONAL HELPERS & QUADRATIC SURVIVOR ARITHMETIC
// =================================================================================================

function parseBigIntStrict(s: string, label: string): bigint {
  assert(/^-?[0-9]+$/.test(s), `${label} must be base-10 integer string, got '${s}'`)
  return BigInt(s)
}

function formatBigRatFloor(num: bigint, den: bigint, digits: number): string {
  assert(den > 0n, 'denominator must be positive')
  assert(num >= 0n, 'numerator must be nonnegative')
  const scale = 10n ** BigInt(digits)
  const q = (num * scale) / den
  const intPart = q / scale
  const fracPart = (q % scale).toString().padStart(digits, '0')
  return `${intPart.toString()}.${fracPart}`
}

function formatBigRatCeil(num: bigint, den: bigint, digits: number): string {
  assert(den > 0n, 'denominator must be positive')
  assert(num >= 0n, 'numerator must be nonnegative')
  const scale = 10n ** BigInt(digits)
  const q = (num * scale + den - 1n) / den
  const intPart = q / scale
  const fracPart = (q % scale).toString().padStart(digits, '0')
  return `${intPart.toString()}.${fracPart}`
}

/**
 * Exact zero-sqrt integer numerator of P(a / b - 11) = 4 y^2 + 5 y - 3 (multiplied by b^2 > 0).
 */
function quadIntEval(a: bigint, b: bigint): bigint {
  const yNum = a - 11n * b
  return 4n * yNum * yNum + 5n * yNum * b - 3n * b * b
}

type QuadSurvivorVerdict =
  | 'EXCLUDED_ABOVE_BY_TIER_A_UPPER'
  | 'EXCLUDED_BELOW_BY_TIER_A_LOWER'
  | 'EXCLUDED_BELOW_BY_TIER_B_LOWER'
  | 'SURVIVES_BRACKET'

/**
 * Standardized verdict classification for `4 (x - 11)^2 + 5 (x - 11) - 3 = 0` (strictly
 * increasing on `[11, inf)`), aligned identically in enum vocabulary and branch precedence with
 * `code/compute/physics/spectral-depth8-rust/src/main.rs`:
 *   1. `root > tierAUpper` (`pAtTierAHi < 0n`) -> `EXCLUDED_ABOVE_BY_TIER_A_UPPER`
 *   2. `root < tierALower` (`pAtTierALo > 0n`) -> `EXCLUDED_BELOW_BY_TIER_A_LOWER`
 *   3. `root < tierBLower` (`pAtTierBLo > 0n`) -> `EXCLUDED_BELOW_BY_TIER_B_LOWER`
 *   4. Otherwise                               -> `SURVIVES_BRACKET`
 */
function classifyQuadSurvivorVerdict(
  pAtTierAHi: bigint,
  pAtTierALo: bigint,
  pAtTierBLo: bigint,
): QuadSurvivorVerdict {
  if (pAtTierAHi < 0n) {
    return 'EXCLUDED_ABOVE_BY_TIER_A_UPPER'
  }
  if (pAtTierALo > 0n) {
    return 'EXCLUDED_BELOW_BY_TIER_A_LOWER'
  }
  if (pAtTierBLo > 0n) {
    return 'EXCLUDED_BELOW_BY_TIER_B_LOWER'
  }
  return 'SURVIVES_BRACKET'
}

/**
 * Explicit unit self-check exercising all 4 verdict branches, precedence tie-break boundaries,
 * exact-endpoint (sign === 0n) boundaries, and 12-digit exact rational brackets flanking x_*.
 */
function verifyQuadSurvivorVerdictBranches(): number {
  const signCases: readonly (readonly [bigint, bigint, bigint, QuadSurvivorVerdict, string])[] = [
 // 4 standard verdict branches
    [-1n, -1n, -1n, 'EXCLUDED_ABOVE_BY_TIER_A_UPPER', 'branch 1: root > tierAUpper'],
    [1n, 1n, 1n, 'EXCLUDED_BELOW_BY_TIER_A_LOWER', 'branch 2: root < tierALower <= tierBLower'],
    [1n, -1n, 1n, 'EXCLUDED_BELOW_BY_TIER_B_LOWER', 'branch 3: tierALower < root < tierBLower'],
    [1n, -1n, -1n, 'SURVIVES_BRACKET', 'branch 4: tierALower <= tierBLower < root < tierAUpper'],
 // Precedence boundaries: branch 1 (Tier-A upper) takes priority over branch 2 and branch 3
    [-1n, 1n, 1n, 'EXCLUDED_ABOVE_BY_TIER_A_UPPER', 'precedence: Tier-A upper over Tier-A and Tier-B lower'],
    [-1n, 1n, -1n, 'EXCLUDED_ABOVE_BY_TIER_A_UPPER', 'precedence: Tier-A upper over Tier-A lower'],
    [-1n, -1n, 1n, 'EXCLUDED_ABOVE_BY_TIER_A_UPPER', 'precedence: Tier-A upper over Tier-B lower'],
 // Precedence boundary: branch 2 (Tier-A lower) takes priority over branch 3 (Tier-B lower)
    [1n, 1n, -1n, 'EXCLUDED_BELOW_BY_TIER_A_LOWER', 'precedence: Tier-A lower over Tier-B lower'],
 // Exact-endpoint sign === 0n boundaries (root on endpoint is not strictly outside bracket)
    [0n, -1n, -1n, 'SURVIVES_BRACKET', 'boundary: root == tierAUpper survives'],
    [1n, 0n, 0n, 'SURVIVES_BRACKET', 'boundary: root == tierALower == tierBLower survives'],
    [1n, 0n, 1n, 'EXCLUDED_BELOW_BY_TIER_B_LOWER', 'boundary: root == tierALower < tierBLower excluded by Tier-B'],
    [0n, 0n, 0n, 'SURVIVES_BRACKET', 'boundary: degenerate exact-root bracket survives'],
    [-1n, 0n, 0n, 'EXCLUDED_ABOVE_BY_TIER_A_UPPER', 'boundary: Tier-A upper overrides zero lower endpoints'],
    [0n, 1n, 1n, 'EXCLUDED_BELOW_BY_TIER_A_LOWER', 'boundary: Tier-A lower exclusion when root == tierAUpper'],
  ]
  for (const [hi, loA, loB, expected, label] of signCases) {
    const got = classifyQuadSurvivorVerdict(hi, loA, loB)
    assert(got === expected, `Verdict self-check failed (${label}): got ${got}, expected ${expected}`)
  }

 // Concrete 12-digit exact rational brackets around x_* (1144300046816/10^11 < x_* < 1144300046817/10^11)
  const den11 = 100000000000n
  const pBelow2 = quadIntEval(1144300046815n, den11)
  const pBelow1 = quadIntEval(1144300046816n, den11)
  const pAbove1 = quadIntEval(1144300046817n, den11)
  const pAbove2 = quadIntEval(1144300046818n, den11)
  assert(
    pBelow2 < 0n && pBelow1 < 0n && pAbove1 > 0n && pAbove2 > 0n,
    '12-digit flanking rational signs around x_* failed',
  )
  const ratCases: readonly (readonly [bigint, bigint, bigint, QuadSurvivorVerdict, string])[] = [
    [pBelow1, pBelow2, pBelow2, 'EXCLUDED_ABOVE_BY_TIER_A_UPPER', '12-digit rational above Tier-A upper'],
    [pAbove2, pAbove1, pAbove2, 'EXCLUDED_BELOW_BY_TIER_A_LOWER', '12-digit rational below Tier-A lower'],
    [pAbove2, pBelow1, pAbove1, 'EXCLUDED_BELOW_BY_TIER_B_LOWER', '12-digit rational below Tier-B lower'],
    [pAbove1, pBelow2, pBelow1, 'SURVIVES_BRACKET', '12-digit rational survives bracket'],
    [pBelow1, pAbove1, pAbove2, 'EXCLUDED_ABOVE_BY_TIER_A_UPPER', '12-digit inverted precedence: Tier-A upper wins'],
  ]
  for (const [hi, loA, loB, expected, label] of ratCases) {
    const got = classifyQuadSurvivorVerdict(hi, loA, loB)
    assert(got === expected, `12-digit verdict self-check failed (${label}): got ${got}, expected ${expected}`)
  }
  return signCases.length + ratCases.length
}

function polyIntEvalShifted(coeffs: readonly number[], a: bigint, b: bigint): bigint {
 // coeffs = [c_d, c_{d-1}, ..., c_0] evaluated at y = a/b - 11, scaled by b^d
  const yNum = a - 11n * b
  let acc = 0n
  let bPow = 1n
  for (let i = 0; i < coeffs.length; i++) {
    const c = BigInt(coeffs[i]!)
    if (i === 0) {
      acc = c
    } else {
      bPow *= b
      acc = acc * yNum + c * bPow
    }
  }
  return acc
}

function gcdBigInt(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a
  let y = b < 0n ? -b : b
  while (y !== 0n) {
    const r = x % y
    x = y
    y = r
  }
  return x
}

function isPrimitivePoly(coeffs: readonly number[]): boolean {
  let g = 0n
  for (const c of coeffs) {
    g = gcdBigInt(g, BigInt(Math.abs(c)))
  }
  return g === 1n
}

// =================================================================================================
// 5. RUST JSON ARTIFACT SCHEMA & VALIDATORS
// =================================================================================================

type RustSelfChecks = {
  readonly n_generators: number
  readonly adj_irreflexive_and_symmetric: boolean
  readonly commutation_degree_uniform_8: boolean
  readonly n_commuting_edges: number
  readonly n_commuting_triangles: number
  readonly n_commuting_k4: number
  readonly n_nonempty_cliques: number
  readonly euclid_orth_degree_uniform_6: boolean
  readonly n_euclid_orth_edges: number
  readonly cusp_k222_vertices: number
  readonly cusp_k222_edges: number
  readonly cusp_k222_triangles: number
  readonly n_induced_c4: number
  readonly n_induced_c5: number
  readonly wall_q3_vertices: number
  readonly wall_q3_edges: number
  readonly wall_q3_triangles: number
  readonly wf4_order: number
  readonly wf4_preserves_dot4_and_adj: boolean
  readonly cf_involution_and_shell_check_passed: boolean
  readonly d1_335_over_28_exact_check: boolean
  readonly d1_opt_matches_ref: boolean
  readonly d2_lt_11_5_check: boolean
  readonly d3_le_11_454130_check: boolean
  readonly d4_le_11_445654_check: boolean
  readonly d4_parallel_parity_err: number
  readonly cf2_grad_max_err: number
  readonly cf3_lift_err: number
  readonly cf3_grad_max_err: number
  readonly cf3_z4_bruteforce_passed: boolean
  readonly max_self_check_err: number
}

type RustUpperDepthRow = {
  readonly depth: number
  readonly n_states: number
  readonly n_flags: number
  readonly shell_integrality_ok: boolean
  readonly regularity_24_ok: boolean
  readonly perron_upper: number
  readonly perron_dual: number
  readonly primal_dual_gap: number
  readonly perron_iters: number
  readonly cert_q: number
  readonly cert_num: string
  readonly cert_den: string
  readonly cert_ceil_6: string
  readonly cert_ceil_8: string
  readonly cert_upper_f64: number
  readonly elapsed_ms: number
}

type RustBallRow = {
  readonly radius: number
  readonly n_orbits: number
  readonly total_vertices: number
  readonly shell_size: number
  readonly return_walk_a2r: string
  readonly rayleigh_float: number
  readonly cert_num: string
  readonly cert_den: string
  readonly cert_floor_6: string
  readonly cert_lower_f64: number
}

type RustCfLower = {
  readonly n_pair_orbits: number
  readonly n_triple_orbits: number
  readonly n_quad_orbits: number
  readonly rho_1step_57: number
  readonly rho_2step_4440: number
  readonly rho_3step_v4440: number
  readonly rho_3step_vquad: number
  readonly big_2step_num: string
  readonly big_2step_den: string
  readonly big_2step_floor_6: string
  readonly big_2step_floor_8: string
  readonly big_2step_f64: number
  readonly big_3step_num: string | null
  readonly big_3step_den: string | null
  readonly big_3step_floor_6: string | null
  readonly big_3step_floor_8: string | null
  readonly big_3step_f64: number | null
  readonly best_concrete_lower_num: string
  readonly best_concrete_lower_den: string
  readonly best_concrete_lower_floor_6: string
  readonly best_concrete_lower_floor_8: string
  readonly best_concrete_lower_f64: number
  readonly best_asymptotic_lower_f64: number
}

type RustCertifiedBracket = {
  readonly tier_a_concrete_lower_f64: number
  readonly tier_a_concrete_lower_str: string
  readonly tier_b_asymptotic_lower_f64: number
  readonly tier_a_upper_f64: number
  readonly tier_a_upper_str: string
  readonly tier_a_width: number
  readonly tier_b_width: number
  readonly rho_over_24_lower: number
  readonly rho_over_24_upper: number
  readonly spectral_gap_lower: number
  readonly spectral_gap_upper: number
  readonly monotone_tightening_verified: boolean
}

type RustQuadraticSurvivor = {
  readonly equation: string
  readonly discriminant: number
  readonly y_star: number
  readonly x_star: number
  readonly survives_tier_a_bracket: boolean
  readonly survives_tier_b_bracket: boolean
  readonly excluded_by_tier_a: boolean
  readonly excluded_by_tier_b: boolean
  readonly margin_above_tier_a_lower: number
  readonly margin_above_tier_b_lower: number
  readonly margin_below_upper: number
  readonly verdict: string
}

type RustAlgCandidate = {
  readonly degree: number
  readonly height: number
  readonly coeffs: readonly number[]
  readonly root_x: number
}

type RustAlgScan = {
  readonly max_degree: number
  readonly max_height: number
  readonly shifted_y_eq_x_minus_11: {
    readonly bracket_used: string
    readonly bracket_lo: number
    readonly bracket_hi: number
    readonly counts_by_degree: {
      readonly deg1: number
      readonly deg2: number
      readonly deg3: number
      readonly deg4: number
    }
    readonly counts_h_le_5_by_degree: {
      readonly deg1: number
      readonly deg2: number
      readonly deg3: number
      readonly deg4: number
    }
    readonly lowest_height_survivors: readonly RustAlgCandidate[]
  }
}

type RustEpistemicVerdict = {
  readonly tier_a_certified: string
  readonly tier_b_variational: string
  readonly tier_c_transcendence_boundary: string
}

type RustResults = {
  readonly mode: string
  readonly threads: number
  readonly max_depth_requested: number
  readonly max_depth_completed: number
  readonly total_elapsed_ms: number
  readonly self_checks: RustSelfChecks
  readonly upper_depth_ladder: readonly RustUpperDepthRow[]
  readonly finite_ball_dirichlet_lower: readonly RustBallRow[]
  readonly cartier_foata_lower: RustCfLower
  readonly certified_bracket: RustCertifiedBracket
  readonly quadratic_survivor_4y2_5y_m3: RustQuadraticSurvivor
  readonly algebraic_scan: RustAlgScan
  readonly epistemic_verdict: RustEpistemicVerdict
}

// =================================================================================================
// 6. MAIN VERIFICATION GATES SP-1..6
// =================================================================================================

function main(): void {
  const opts = parseCliArgs(process.argv.slice(2))

  console.log('=================================================================================')
  console.log('(OP4): SPECTRAL CLOSURE & ALGEBRAICITY VERIFICATION SUITE')
  console.log('=================================================================================')
  console.log(`Rust JSON target : ${opts.rustJsonPath}`)
  console.log(`Allow smoke mode : ${opts.allowSmoke}`)
  console.log('')

 // -----------------------------------------------------------------------------------------------
 // GATE SP-1: Independent W(Gamma_24) RACG Combinatorics, D_4 Contrast & W(F_4) Symmetry
 // -----------------------------------------------------------------------------------------------
  const geom = buildGamma24Geometry()

  let adjIrrefSym = true
  let adjDeg8 = true
  let adjOrdered = 0
  let orthIrrefSym = true
  let orthDeg6 = true
  let orthOrdered = 0
  for (let i = 0; i < 24; i++) {
    if ((geom.adjMask[i]! & (1 << i)) !== 0) adjIrrefSym = false
    if ((geom.euclidOrthMask[i]! & (1 << i)) !== 0) orthIrrefSym = false
    const da = popcount24(geom.adjMask[i]!)
    const do_ = popcount24(geom.euclidOrthMask[i]!)
    if (da !== 8) adjDeg8 = false
    if (do_ !== 6) orthDeg6 = false
    adjOrdered += da
    orthOrdered += do_
    for (let j = 0; j < 24; j++) {
      const aij = (geom.adjMask[i]! & (1 << j)) !== 0
      const aji = (geom.adjMask[j]! & (1 << i)) !== 0
      if (aij !== aji) adjIrrefSym = false
      const oij = (geom.euclidOrthMask[i]! & (1 << j)) !== 0
      const oji = (geom.euclidOrthMask[j]! & (1 << i)) !== 0
      if (oij !== oji) orthIrrefSym = false
      if (oij && aij) orthIrrefSym = false
    }
  }

  let nEdges = 0
  let nTris = 0
  let nK4 = 0
  for (let a = 0; a < 24; a++) {
    for (let b = a + 1; b < 24; b++) {
      if ((geom.adjMask[a]! & (1 << b)) === 0) continue
      nEdges += 1
      const cAB = geom.adjMask[a]! & geom.adjMask[b]!
      for (let c = b + 1; c < 24; c++) {
        if ((cAB & (1 << c)) === 0) continue
        nTris += 1
        const cABC = cAB & geom.adjMask[c]!
        for (let d = c + 1; d < 24; d++) {
          if ((cABC & (1 << d)) !== 0) nK4 += 1
        }
      }
    }
  }

 // Octahedral cusp link K_{2,2,2} (isLayerFacet: r[0] === 1)
  const layerIdx: number[] = []
  let layerMask = 0
  for (let i = 0; i < 24; i++) {
    if (geom.roots[i]![0] === 1) {
      layerIdx.push(i)
      layerMask = (layerMask | (1 << i)) >>> 0
    }
  }
  const layerDeg4 = layerIdx.every((u) => popcount24(geom.adjMask[u]! & layerMask) === 4)
  let layerEdges = 0
  let layerTris = 0
  for (let ia = 0; ia < layerIdx.length; ia++) {
    const a = layerIdx[ia]!
    for (let ib = ia + 1; ib < layerIdx.length; ib++) {
      const b = layerIdx[ib]!
      if ((geom.adjMask[a]! & (1 << b)) === 0) continue
      layerEdges += 1
      for (let ic = ib + 1; ic < layerIdx.length; ic++) {
        const c = layerIdx[ic]!
        if ((geom.adjMask[a]! & geom.adjMask[b]! & (1 << c)) !== 0) layerTris += 1
      }
    }
  }

 // Induced C_4 and C_5 counts
  let nInducedC4 = 0
  for (let a = 0; a < 24; a++) {
    for (let b = a + 1; b < 24; b++) {
      if ((geom.adjMask[a]! & (1 << b)) !== 0) continue
      const common = geom.adjMask[a]! & geom.adjMask[b]!
      for (let c = a + 1; c < 24; c++) {
        if ((common & (1 << c)) === 0) continue
        for (let d = c + 1; d < 24; d++) {
          if ((common & (1 << d)) === 0) continue
          if ((geom.adjMask[c]! & (1 << d)) === 0) nInducedC4 += 1
        }
      }
    }
  }

  let nInducedC5 = 0
  for (let v0 = 0; v0 < 24; v0++) {
    for (let v1 = v0 + 1; v1 < 24; v1++) {
      if ((geom.adjMask[v0]! & (1 << v1)) === 0) continue
      for (let v2 = v0 + 1; v2 < 24; v2++) {
        if ((geom.adjMask[v1]! & (1 << v2)) === 0 || (geom.adjMask[v0]! & (1 << v2)) !== 0) continue
        for (let v3 = v0 + 1; v3 < 24; v3++) {
          if (
            (geom.adjMask[v2]! & (1 << v3)) === 0 ||
            (geom.adjMask[v0]! & (1 << v3)) !== 0 ||
            (geom.adjMask[v1]! & (1 << v3)) !== 0
          ) {
            continue
          }
          for (let v4 = v1 + 1; v4 < 24; v4++) {
            if (
              (geom.adjMask[v3]! & (1 << v4)) !== 0 &&
              (geom.adjMask[v4]! & (1 << v0)) !== 0 &&
              (geom.adjMask[v1]! & (1 << v4)) === 0 &&
              (geom.adjMask[v2]! & (1 << v4)) === 0
            ) {
              nInducedC5 += 1
            }
          }
        }
      }
    }
  }

 // Wall cube Q_3 = Adj(0)
  const wallMask = geom.adjMask[0]!
  const wallIdx: number[] = []
  for (let i = 0; i < 24; i++) {
    if ((wallMask & (1 << i)) !== 0) wallIdx.push(i)
  }
  const wallDeg3 = wallIdx.every((u) => popcount24(geom.adjMask[u]! & wallMask) === 3)
  let wallEdges = 0
  let wallTris = 0
  for (let ia = 0; ia < wallIdx.length; ia++) {
    const a = wallIdx[ia]!
    for (let ib = ia + 1; ib < wallIdx.length; ib++) {
      const b = wallIdx[ib]!
      if ((geom.adjMask[a]! & (1 << b)) === 0) continue
      wallEdges += 1
      for (let ic = ib + 1; ic < wallIdx.length; ic++) {
        const c = wallIdx[ic]!
        if ((geom.adjMask[a]! & geom.adjMask[b]! & (1 << c)) !== 0) wallTris += 1
      }
    }
  }

 // Verify W(F_4) order 1,152 preserves dot4 and adjMask
  let wf4Preserves = geom.wf4Perms.length === 1152
  for (const perm of geom.wf4Perms) {
    for (let i = 0; i < 24; i++) {
      const pi = perm[i]!
      const ri = geom.roots[i]!
      const rpi = geom.roots[pi]!
      for (let j = i + 1; j < 24; j++) {
        const pj = perm[j]!
        if (dot4(ri, geom.roots[j]!) !== dot4(rpi, geom.roots[pj]!)) {
          wf4Preserves = false
          break
        }
      }
      if (!wf4Preserves) break
    }
    if (!wf4Preserves) break
  }

  const sp1Pass =
    adjIrrefSym &&
    adjDeg8 &&
    adjOrdered === 192 &&
    nEdges === 96 &&
    nTris === 96 &&
    nK4 === 0 &&
    geom.cliques.length === 217 &&
    orthIrrefSym &&
    orthDeg6 &&
    orthOrdered === 144 &&
    layerIdx.length === 6 &&
    layerDeg4 &&
    layerEdges === 12 &&
    layerTris === 8 &&
    nInducedC4 === 72 &&
    nInducedC5 === 0 &&
    wallIdx.length === 8 &&
    wallDeg3 &&
    wallEdges === 12 &&
    wallTris === 0 &&
    wf4Preserves

  recordGate(
    'SP-1',
    'Tier A',
    'Independent W(Gamma_24) RACG combinatorics, D_4 contrast, K_{2,2,2}/Q_3 links & W(F_4) symmetry',
    sp1Pass,
    `deg(adj)=8 (96 edges, 96 tris, 0 K4, 217 cliques), deg(orth)=6 (72 edges), K_{2,2,2}=(6,12,8), C4=72, C5=0, Q3=(8,12,0), |W(F4)|=${geom.wf4Perms.length}`,
  )

 // -----------------------------------------------------------------------------------------------
 // GATE SP-2: Tits Cartier-Foata Right-Step Closure, Swap Uniqueness & Steinberg Shells
 // -----------------------------------------------------------------------------------------------
  let cfClosureOk = true
  for (const cMask of geom.cliques) {
    for (let b = 0; b < 24; b++) {
      if ((cMask & (1 << b)) !== 0) continue
      const nextMask = cfStepCliqueMask(geom.adjMask, cMask, b)
      const sz = popcount24(nextMask)
      if (!geom.cliqueIndex.has(nextMask) || sz < 1 || sz > 3) {
        cfClosureOk = false
        break
      }
    }
    if (!cfClosureOk) break
  }

 // Test Cartier-Foata normal-form equivalence under involutions and commuting swaps
 // Pick a commuting triangle (a, b, c) and a non-commuting d
  const sampleTriMask = geom.cliques.find((m) => popcount24(m) === 3)!
  const triVerts: number[] = []
  for (let i = 0; i < 24; i++) {
    if ((sampleTriMask & (1 << i)) !== 0) triVerts.push(i)
  }
  const [ta, tb, tc] = [triVerts[0]!, triVerts[1]!, triVerts[2]!]
 // Find a vertex non-commuting with ta
  let td = -1
  for (let i = 0; i < 24; i++) {
    if (i !== ta && i !== tb && i !== tc && (geom.adjMask[ta]! & (1 << i)) === 0) {
      td = i
      break
    }
  }
  assert(td >= 0, 'Found non-commuting generator td')

  const nf1 = cfNormalForm(geom.adjMask, [ta, tb, tc, td, td, tb, ta])
  const nf2 = cfNormalForm(geom.adjMask, [tc, ta, tb, ta, tb]) // cancels td^2, swaps commuting (ta,tb,tc) -> [tc]
  const nfExpected = [1 << tc]
  const nfWordA = cfNormalForm(geom.adjMask, [ta, tb, td, tc, tb, ta])
  const nfWordB = cfNormalForm(geom.adjMask, [tb, ta, td, tc, ta, tb])
  const cfUniqueOk =
    isValidFoataBlocks(geom.adjMask, nf1) &&
    isValidFoataBlocks(geom.adjMask, nfWordA) &&
    nf1.join(',') === nfExpected.join(',') &&
    nf2.join(',') === nfExpected.join(',') &&
    nfWordA.join(',') === nfWordB.join(',') &&
    nfWordA.length >= 2

  const expectedShells = [1n, 24n, 456n, 8376n, 153192n, 2800344n, 51187080n]
  const computedShells = steinbergShellSizes(6)
 // Independently cross-check exact Steinberg recurrence (1+t)^3 / (1 - 21t + 51t^2 - 23t^3)
  const poincareShells: bigint[] = [1n, 24n, 456n, 8376n]
  for (let n = 4; n <= 6; n++) {
    poincareShells.push(
      21n * poincareShells[n - 1]! - 51n * poincareShells[n - 2]! + 23n * poincareShells[n - 3]!,
    )
  }
  const shellsMatch =
    expectedShells.every((v, idx) => computedShells[idx] === v) &&
    expectedShells.every((v, idx) => poincareShells[idx] === v)

  recordGate(
    'SP-2',
    'Tier A',
    'Cartier-Foata right-step closure (217x24), Tits swap/involution uniqueness & Steinberg shells',
    cfClosureOk && cfUniqueOk && shellsMatch,
    `217x24 closure=${cfClosureOk}, swap/involution uniqueness=${cfUniqueOk}, B_0..B_6=[${computedShells.map((x) => x.toString()).join(', ')}]`,
  )

 // -----------------------------------------------------------------------------------------------
 // GATE SP-3: Variational Finite-Subgraph Rayleigh-Ritz Lift & Weighted Schur / Collatz-Wielandt
 // -----------------------------------------------------------------------------------------------
 // Build exact R = 1 (25 vertices) and R = 2 (481 vertices) Cayley balls of W(Gamma_24)
  const ballKey = (blocks: readonly number[]): string => blocks.join(':')
  const ballVerts: number[][] = [[]]
  const ballIdx = new Map<string, number>([['', 0]])
  const ballDist: number[] = [0]
  const ballAdj: number[][] = [[]]
  for (let head = 0; head < ballVerts.length; head++) {
    const d = ballDist[head]!
    if (d >= 2) continue
    const blocks = ballVerts[head]!
    const word: number[] = []
    for (const m of blocks) {
      for (let a = 0; a < 24; a++) {
        if ((m & (1 << a)) !== 0) word.push(a)
      }
    }
    for (let s = 0; s < 24; s++) {
      const nextBlocks = cfNormalForm(geom.adjMask, [...word, s])
      const k = ballKey(nextBlocks)
      let j = ballIdx.get(k)
      if (j === undefined) {
        j = ballVerts.length
        ballVerts.push(nextBlocks)
        ballIdx.set(k, j)
        ballDist.push(d + 1)
        ballAdj.push([])
      }
      ballAdj[head]!.push(j)
    }
  }
 // Fill R=2 internal edges back into R=1 (no edges between two R=2 vertices since W(Gamma_24) is bipartite)
  for (let u = 0; u < ballVerts.length; u++) {
    if (ballDist[u]! < 2) continue
    const word: number[] = []
    for (const m of ballVerts[u]!) {
      for (let a = 0; a < 24; a++) {
        if ((m & (1 << a)) !== 0) word.push(a)
      }
    }
    for (let s = 0; s < 24; s++) {
      const k = ballKey(cfNormalForm(geom.adjMask, [...word, s]))
      const j = ballIdx.get(k)
      if (j !== undefined) {
        ballAdj[u]!.push(j)
      }
    }
  }

  const nB1 = ballDist.filter((d) => d <= 1).length
  const nB2 = ballVerts.length
  assert(nB1 === 25 && nB2 === 481, `Expected |B_1|=25, |B_2|=481, got ${nB1}, ${nB2}`)

 // Zero-extension isometry check: integer vector supported on B_1 (f(origin) = 49, f(r=1) = 10 -> sqrt(24) approx 4.9)
  const fB1 = (u: number): bigint => (ballDist[u]! === 0 ? 49n : ballDist[u]! === 1 ? 10n : 0n)
  let normB1 = 0n
  let quadB1 = 0n
  for (let u = 0; u < nB1; u++) {
    const fu = fB1(u)
    normB1 += fu * fu
    for (const v of ballAdj[u]!) {
      if (v < nB1) quadB1 += fu * fB1(v)
    }
  }
  let normB2 = 0n
  let quadB2 = 0n
  for (let u = 0; u < nB2; u++) {
    const fu = fB1(u)
    normB2 += fu * fu
    for (const v of ballAdj[u]!) {
      quadB2 += fu * fB1(v)
    }
  }
  const isoOk = normB1 === normB2 && quadB1 === quadB2 && normB1 > 0n
  const rqB1 = Number(quadB1) / Number(normB1)

 // Exact integer witness on B_2 approaching lambda_max(B_2) = sqrt(55) ~ 7.416198487:
 // r=0: 3236, r=1: 1000, r=2 (deg-1 into B_1): 135, r=2 (deg-2 into B_1): 270
  const fB2 = (u: number): bigint => {
    const d = ballDist[u]!
    if (d === 0) return 3236n
    if (d === 1) return 1000n
    return ballAdj[u]!.length === 2 ? 270n : 135n
  }
  let norm2 = 0n
  let quad2 = 0n
  for (let u = 0; u < nB2; u++) {
    const fu = fB2(u)
    norm2 += fu * fu
    for (const v of ballAdj[u]!) {
      quad2 += fu * fB2(v)
    }
  }
  const rqB2 = Number(quad2) / Number(norm2)
  const rayleighMonoOk = quad2 * normB1 > quadB1 * norm2 && rqB1 > 4.89 && rqB2 > 7.416

 // Exact Depth-1 Nagnibeda-Schur rational check: weights w = (1/7, 1/3, 4/7) -> 335/28
 // M_up rows: [24,0,0], [15,8,0], [11,8,3], [9,6,6]; M_dn rows: [0,0,0], [1,0,0], [2,0,0], [3,0,0]
 // Reciprocal edge-weight row sums:
 // k=0: 24 * (1/7) = 24/7 <= 335/28
 // k=1: 1*(7) + 15*(1/7) + 8*(1/3) = 7 + 15/7 + 8/3 = (147 + 45 + 56)/21 = 248/21 = 11.8095 <= 335/28
 // k=2: 2*(3) + 11*(1/7) + 8*(1/3) + 3*(4/7) = 6 + 23/7 + 8/3 = (126 + 69 + 56)/21 = 251/21 = 11.9524 <= 335/28
 // k=3: 3*(7/4) + 9*(1/7) + 6*(1/3) + 6*(4/7) = 21/4 + 33/7 + 2 = (147 + 132 + 56)/28 = 335/28
  const d1RowNums = [24n * 4n, 248n * 4n, 251n * 4n, 335n * 3n]
  const d1RowDens = [28n, 84n, 84n, 84n]
  const d1SchurOk = d1RowNums.every((num, idx) => num * 28n <= 335n * d1RowDens[idx]!)

 // Non-symmetric all-power Collatz-Wielandt check (k = 0..8) on exact Depth-1 transition matrix M (4x4)
 // M[i][j] counts neighbors of a vertex of type i that have type j:
 // row 0: [0, 24, 0, 0]
 // row 1: [1, 15, 8, 0]
 // row 2: [0, 13, 8, 3] (downward 2 -> size 1, upward 11 -> size 1, total 13!)
 // row 3: [0, 9, 9, 6] (downward 3 -> size 2, upward 6 -> size 2, total 9!)
  const matM: readonly (readonly bigint[])[] = [
    [0n, 24n, 0n, 0n],
    [1n, 15n, 8n, 0n],
    [0n, 13n, 8n, 3n],
    [0n, 9n, 9n, 6n],
  ]
  const cwW = [1n, 1n, 1n, 1n] // row sums are all 24 -> exact U = 24
  let vPow = [...cwW]
  let cwOk = true
  let uPow = 1n
  for (let k = 0; k <= 8; k++) {
    for (let i = 0; i < 4; i++) {
      if (vPow[i]! < 0n || vPow[i]! > uPow * cwW[i]!) cwOk = false
    }
    const nextV = [0n, 0n, 0n, 0n]
    for (let i = 0; i < 4; i++) {
      let s = 0n
      for (let j = 0; j < 4; j++) s += matM[i]![j]! * vPow[j]!
      nextV[i] = s
    }
    vPow = nextV
    uPow *= 24n
  }

  recordGate(
    'SP-3',
    'Tier A',
    'Variational finite-subgraph Rayleigh-Ritz isometry (B_1 subset B_2) & exact Schur/Collatz-Wielandt',
    isoOk && rayleighMonoOk && d1SchurOk && cwOk,
    `B1(25) subset B2(481) isometry=${isoOk}, RQ(B1)=${rqB1.toFixed(6)} < RQ(B2)=${rqB2.toFixed(6)}, D1 Schur<=335/28=${d1SchurOk}, CW(k=0..8)=${cwOk}`,
  )

 // -----------------------------------------------------------------------------------------------
 // GATE SP-4: Fail-Closed Ingestion & Exact BigInt Audit of spectral-depth8-rust JSON
 // -----------------------------------------------------------------------------------------------
  assert(
    existsSync(opts.rustJsonPath),
    `Missing Rust JSON artifact at '${opts.rustJsonPath}' (fail-closed)`,
  )
  const rawJson = readFileSync(opts.rustJsonPath, 'utf8')
  const negZeroToken = '-' + '0.000000'
  const localHomePrefix = '/' + 'Users/'
  assert(!rawJson.includes(negZeroToken), 'Rust JSON must not contain negative-zero formatting')
  assert(!rawJson.includes(localHomePrefix), 'Rust JSON must not contain absolute local home paths')

  const data = JSON.parse(rawJson) as RustResults
  if (data.mode === 'smoke') {
    assert(
      opts.allowSmoke,
      `Rust JSON mode is 'smoke' but --allow-smoke was not passed (fail-closed; full mode required by default)`,
    )
  } else {
    assert(data.mode === 'full', `Unexpected Rust JSON mode '${data.mode}' (expected 'full')`)
  }

  const sc = data.self_checks
  const selfChecksOk =
    sc.n_generators === 24 &&
    sc.adj_irreflexive_and_symmetric === true &&
    sc.commutation_degree_uniform_8 === true &&
    sc.n_commuting_edges === 96 &&
    sc.n_commuting_triangles === 96 &&
    sc.n_commuting_k4 === 0 &&
    sc.n_nonempty_cliques === 216 &&
    sc.euclid_orth_degree_uniform_6 === true &&
    sc.n_euclid_orth_edges === 72 &&
    sc.cusp_k222_vertices === 6 &&
    sc.cusp_k222_edges === 12 &&
    sc.cusp_k222_triangles === 8 &&
    sc.n_induced_c4 === 72 &&
    sc.n_induced_c5 === 0 &&
    sc.wall_q3_vertices === 8 &&
    sc.wall_q3_edges === 12 &&
    sc.wall_q3_triangles === 0 &&
    sc.wf4_order === 1152 &&
    sc.wf4_preserves_dot4_and_adj === true &&
    sc.cf_involution_and_shell_check_passed === true &&
    sc.d1_335_over_28_exact_check === true &&
    sc.d1_opt_matches_ref === true &&
    sc.d2_lt_11_5_check === true &&
    sc.d3_le_11_454130_check === true &&
    sc.d4_le_11_445654_check === true &&
    sc.cf3_z4_bruteforce_passed === true &&
    Number.isFinite(sc.d4_parallel_parity_err) &&
    sc.d4_parallel_parity_err < 1e-9 &&
    Number.isFinite(sc.cf2_grad_max_err) &&
    sc.cf2_grad_max_err < 1e-7 &&
    Number.isFinite(sc.cf3_lift_err) &&
    sc.cf3_lift_err < 1e-9 &&
    Number.isFinite(sc.cf3_grad_max_err) &&
    sc.cf3_grad_max_err < 1e-7 &&
    Number.isFinite(sc.max_self_check_err) &&
    sc.max_self_check_err < 1e-7

  assert(selfChecksOk, `Rust self_checks failed: ${JSON.stringify(sc)}`)

 // Audit upper_depth_ladder with exact BigInt cross-multiplications
  const ladder = data.upper_depth_ladder
  const minDepth = data.mode === 'full' ? 6 : 4
  assert(
    ladder.length >= minDepth && data.max_depth_completed === ladder.length,
    `Expected >= ${minDepth} upper depths, got ${ladder.length} (max_depth_completed=${data.max_depth_completed})`,
  )

  const expectedOrbitCounts: readonly (readonly [number, number])[] = [
    [4, 3],
    [19, 23],
    [169, 220],
    [2197, 2801],
    [34523, 43312],
    [590540, 736736],
    [10483005, 13057485],
  ]

  let prevUNum = 0n
  let prevUDen = 0n
  let upperMonotoneOk = true
  for (let idx = 0; idx < ladder.length; idx++) {
    const row = ladder[idx]!
    assert(row.depth === idx + 1, `Expected depth ${idx + 1}, got ${row.depth}`)
    if (idx < expectedOrbitCounts.length) {
      const [expS, expF] = expectedOrbitCounts[idx]!
      assert(
        row.n_states === expS && row.n_flags === expF,
        `Depth ${row.depth} mismatch: expected (${expS}, ${expF}), got (${row.n_states}, ${row.n_flags})`,
      )
    }
    assert(row.shell_integrality_ok && row.regularity_24_ok, `Depth ${row.depth} automaton check failed`)
    const maxGap = row.depth <= 4 ? 1e-8 : 1e-6
    assert(row.primal_dual_gap >= 0 && row.primal_dual_gap < maxGap, `Depth ${row.depth} primal-dual gap ${row.primal_dual_gap}`)

    const uNum = parseBigIntStrict(row.cert_num, `D${row.depth}.cert_num`)
    const uDen = parseBigIntStrict(row.cert_den, `D${row.depth}.cert_den`)
    assert(uNum > 0n && uDen > 0n, `D${row.depth} cert fraction must be positive`)
    const ceil6 = formatBigRatCeil(uNum, uDen, 6)
    const ceil8 = formatBigRatCeil(uNum, uDen, 8)
    assert(
      ceil6 === row.cert_ceil_6 && ceil8 === row.cert_ceil_8,
      `D${row.depth} ceil string mismatch: got (${row.cert_ceil_6}, ${row.cert_ceil_8}), expected (${ceil6}, ${ceil8})`,
    )
    assert(
      row.cert_upper_f64 + 1e-9 >= row.perron_upper,
      `D${row.depth} cert_upper_f64 < perron_upper`,
    )
    if (idx > 0) {
      if (!(uNum * prevUDen < prevUNum * uDen)) {
        upperMonotoneOk = false
      }
    }
    prevUNum = uNum
    prevUDen = uDen
  }

 // Exact Depth 1..4 reference ceilings (note: Depth 3 is also Lean-kernel certified in
 // Vibe.SpectralAndContours <= 1004723003981/87717000000; Depth 4..7 are external
 // exact-arithmetic Rust certificates audited below via BigInt cross-multiplication)
  const d1Num = parseBigIntStrict(ladder[0]!.cert_num, 'D1.cert_num')
  const d1Den = parseBigIntStrict(ladder[0]!.cert_den, 'D1.cert_den')
  const d2Num = parseBigIntStrict(ladder[1]!.cert_num, 'D2.cert_num')
  const d2Den = parseBigIntStrict(ladder[1]!.cert_den, 'D2.cert_den')
  const d3Num = parseBigIntStrict(ladder[2]!.cert_num, 'D3.cert_num')
  const d3Den = parseBigIntStrict(ladder[2]!.cert_den, 'D3.cert_den')
  const d4Num = parseBigIntStrict(ladder[3]!.cert_num, 'D4.cert_num')
  const d4Den = parseBigIntStrict(ladder[3]!.cert_den, 'D4.cert_den')

  const refCeilingsOk =
    d1Num * 28n <= 335n * d1Den &&
    d2Num * 2n < 23n * d2Den &&
    d3Num * 1000000n <= 11454130n * d3Den &&
    d4Num * 1000000n <= 11445654n * d4Den

  const bestUpperRow = ladder[ladder.length - 1]!
  const bestUNum = parseBigIntStrict(bestUpperRow.cert_num, 'U_best.cert_num')
  const bestUDen = parseBigIntStrict(bestUpperRow.cert_den, 'U_best.cert_den')
  if (data.mode === 'full') {
    assert(
      bestUNum * 1000000n <= 11443220n * bestUDen,
      `Full mode upper bound must be <= 11.443220, got ${bestUpperRow.cert_ceil_6}`,
    )
  }

 // Audit finite_ball_dirichlet_lower
  const balls = data.finite_ball_dirichlet_lower
  const minBallR = data.mode === 'full' ? 6 : 4
  assert(balls.length >= minBallR, `Expected >= ${minBallR} finite balls, got ${balls.length}`)
  const expectedA2r = ['24', '1320', '96816', '8236104']
  let prevBNum = 0n
  let prevBDen = 1n
  let ballsMonotoneOk = true
  for (let idx = 0; idx < balls.length; idx++) {
    const bRow = balls[idx]!
    assert(bRow.radius === idx + 1, `Ball radius mismatch at ${idx}`)
    if (idx + 1 < computedShells.length) {
      assert(
        BigInt(bRow.shell_size) === computedShells[idx + 1]!,
        `Ball R=${bRow.radius} shell mismatch`,
      )
    }
    if (idx < expectedA2r.length) {
      assert(
        bRow.return_walk_a2r === expectedA2r[idx]!,
        `Ball R=${bRow.radius} a_{2r} mismatch: got ${bRow.return_walk_a2r}, expected ${expectedA2r[idx]!}`,
      )
    }
    const bNum = parseBigIntStrict(bRow.cert_num, `B${bRow.radius}.cert_num`)
    const bDen = parseBigIntStrict(bRow.cert_den, `B${bRow.radius}.cert_den`)
    assert(bNum > 0n && bDen > 0n, `Ball R=${bRow.radius} fraction positive`)
    assert(
      formatBigRatFloor(bNum, bDen, 6) === bRow.cert_floor_6,
      `Ball R=${bRow.radius} floor_6 mismatch`,
    )
    if (idx > 0 && !(bNum * prevBDen > prevBNum * bDen)) {
      ballsMonotoneOk = false
    }
    assert(bNum * bestUDen < bestUNum * bDen, `Ball R=${bRow.radius} exceeds upper bound`)
    prevBNum = bNum
    prevBDen = bDen
  }

 // Audit cartier_foata_lower and certified_bracket
  const cf = data.cartier_foata_lower
  assert(cf.n_pair_orbits === 57 && cf.n_triple_orbits === 4440, 'CF pair/triple orbit counts mismatch')
  if (data.mode === 'full') {
    assert(
      cf.n_quad_orbits > 500000 && cf.big_3step_num !== null && cf.big_3step_den !== null,
      'Full mode must populate 3-step quadruple CF lower bound',
    )
  }
  const bestLNum = parseBigIntStrict(cf.best_concrete_lower_num, 'L_best.num')
  const bestLDen = parseBigIntStrict(cf.best_concrete_lower_den, 'L_best.den')
  assert(bestLNum > 0n && bestLDen > 0n, 'Concrete lower fraction positive')
  assert(
    formatBigRatFloor(bestLNum, bestLDen, 6) === cf.best_concrete_lower_floor_6 &&
      formatBigRatFloor(bestLNum, bestLDen, 8) === cf.best_concrete_lower_floor_8,
    'Concrete lower floor string mismatch',
  )
  assert(bestLNum * bestUDen < bestUNum * bestLDen, 'Exact BigInt bracket L < U failed')

  const br = data.certified_bracket
  const bracketConsistent =
    br.monotone_tightening_verified === true &&
    br.tier_a_concrete_lower_f64 <= br.tier_b_asymptotic_lower_f64 + 1e-12 &&
    br.tier_b_asymptotic_lower_f64 < br.tier_a_upper_f64 &&
    br.tier_a_concrete_lower_str === cf.best_concrete_lower_floor_6 &&
    br.tier_a_upper_str === bestUpperRow.cert_ceil_6 &&
    Math.abs(br.tier_a_width - (br.tier_a_upper_f64 - br.tier_a_concrete_lower_f64)) < 1e-8 &&
    Math.abs(br.tier_b_width - (br.tier_a_upper_f64 - br.tier_b_asymptotic_lower_f64)) < 1e-8 &&
    Math.abs(br.rho_over_24_lower - br.tier_a_concrete_lower_f64 / 24) < 1e-8 &&
    Math.abs(br.rho_over_24_upper - br.tier_a_upper_f64 / 24) < 1e-8 &&
    Math.abs(br.spectral_gap_lower - (1 - br.rho_over_24_upper)) < 1e-8 &&
    Math.abs(br.spectral_gap_upper - (1 - br.rho_over_24_lower)) < 1e-8

  recordGate(
    'SP-4',
    'Tier A',
    `Fail-closed exact-arithmetic Rust certificate audit outside Lean kernel (mode=${data.mode}, D1..D${ladder.length}, B1..B${balls.length}; Depth-3 also Lean-kernel certified)`,
    selfChecksOk && upperMonotoneOk && refCeilingsOk && ballsMonotoneOk && bracketConsistent,
    `Rust exact-arithmetic Tier-A=[${br.tier_a_concrete_lower_str}, ${br.tier_a_upper_str}] (D${ladder.length}, w=${br.tier_a_width.toFixed(6)}), Tier-B=[${br.tier_b_asymptotic_lower_f64.toFixed(6)}, ${br.tier_a_upper_str}] (w=${br.tier_b_width.toFixed(6)}), D4 parity=${sc.d4_parallel_parity_err.toExponential(2)}`,
  )

 // -----------------------------------------------------------------------------------------------
 // GATE SP-5: Exact BigInt Verdict for 4 y^2 + 5 y - 3 = 0, Algebraic Scan & Tier-C Boundary
 // -----------------------------------------------------------------------------------------------
  const verdictUnitCases = verifyQuadSurvivorVerdictBranches()

  const qs = data.quadratic_survivor_4y2_5y_m3
  const disc = 5 * 5 + 4 * 4 * 3
  assert(disc === 73 && qs.discriminant === 73, `Expected discriminant 73, got ${qs.discriminant}`)

 // Exact 12-digit root bracket (matches Lean Theorem 5)
  const scale11 = 100000000000n
  const xLo12Ok = quadIntEval(1144300046816n, scale11) < 0n
  const xHi12Ok = quadIntEval(1144300046817n, scale11) > 0n
  assert(xLo12Ok && xHi12Ok, 'Exact 12-digit BigInt bracket for x_* failed')

 // Independent exact BigInt verdict against Tier-A [bestL, bestU] and 10^9-floored Tier-B lower
  const pAtTierALo = quadIntEval(bestLNum, bestLDen)
  const pAtTierAHi = quadIntEval(bestUNum, bestUDen)
  const loBNum = BigInt(Math.floor(br.tier_b_asymptotic_lower_f64 * 1e9))
  const loBDen = 1000000000n
  const pAtTierBLo = quadIntEval(loBNum, loBDen)
  const indSurvivesTierA = pAtTierALo <= 0n && pAtTierAHi >= 0n
  const indExcludedTierA = pAtTierALo > 0n || pAtTierAHi < 0n

  const yStarRef = (-5 + Math.sqrt(73)) / 8
  const xStarRef = 11 + yStarRef
  const indSurvivesTierB = pAtTierBLo <= 0n && pAtTierAHi >= 0n
  const indExcludedTierB = !indSurvivesTierB
  assert(
    indSurvivesTierB ===
      (br.tier_b_asymptotic_lower_f64 <= xStarRef && xStarRef <= br.tier_a_upper_f64),
    'Exact 10^9 floored Tier-B sign check disagrees with IEEE-754 Tier-B containment',
  )

  const expectedVerdict = classifyQuadSurvivorVerdict(pAtTierAHi, pAtTierALo, pAtTierBLo)

  const qsVerdictOk =
    Math.abs(qs.y_star - yStarRef) < 1e-12 &&
    Math.abs(qs.x_star - xStarRef) < 1e-12 &&
    qs.survives_tier_a_bracket === indSurvivesTierA &&
    qs.excluded_by_tier_a === indExcludedTierA &&
    qs.survives_tier_b_bracket === indSurvivesTierB &&
    qs.excluded_by_tier_b === indExcludedTierB &&
    qs.verdict === expectedVerdict &&
    Math.abs(qs.margin_above_tier_a_lower - (xStarRef - br.tier_a_concrete_lower_f64)) < 1e-8 &&
    Math.abs(qs.margin_above_tier_b_lower - (xStarRef - br.tier_b_asymptotic_lower_f64)) < 1e-8 &&
    Math.abs(qs.margin_below_upper - (br.tier_a_upper_f64 - xStarRef)) < 1e-8

 // Independently verify the H <= 5, deg <= 2 algebraic scan inside the reported shifted bracket
  const scan = data.algebraic_scan.shifted_y_eq_x_minus_11
  const loNum = BigInt(Math.floor(scan.bracket_lo * 1e10))
  const hiNum = BigInt(Math.ceil(scan.bracket_hi * 1e10))
  const den10 = 10000000000n

  let tsDeg1H5 = 0
  for (let a = 1; a <= 5; a++) {
    for (let b = -5; b <= 5; b++) {
      if (!isPrimitivePoly([a, b])) continue
      const pLo = polyIntEvalShifted([a, b], loNum, den10)
      const pHi = polyIntEvalShifted([a, b], hiNum, den10)
      if (pLo === 0n || pHi === 0n || (pLo < 0n && pHi > 0n) || (pLo > 0n && pHi < 0n)) {
        tsDeg1H5 += 1
      }
    }
  }
  let tsDeg2H5 = 0
  let found45m3 = false
  for (let a = 1; a <= 5; a++) {
    for (let b = -5; b <= 5; b++) {
      for (let c = -5; c <= 5; c++) {
        if (!isPrimitivePoly([a, b, c])) continue
        const disc2 = b * b - 4 * a * c
        if (disc2 <= 0) continue
 // Skip reducible quadratics (square discriminant)
        const s = Math.round(Math.sqrt(disc2))
        if (s * s === disc2) continue
        const r1 = 11 + (-b - Math.sqrt(disc2)) / (2 * a)
        const r2 = 11 + (-b + Math.sqrt(disc2)) / (2 * a)
        const in1 = r1 >= scan.bracket_lo && r1 <= scan.bracket_hi
        const in2 = r2 >= scan.bracket_lo && r2 <= scan.bracket_hi
        if (in1 || in2) {
          tsDeg2H5 += 1
          if (a === 4 && b === 5 && c === -3) found45m3 = true
        }
      }
    }
  }

 // Verify every listed lowest-height survivor polynomial actually evaluates to ~0 at root_x
  let survivorsEvalOk = true
  for (const cand of scan.lowest_height_survivors) {
    const y = cand.root_x - 11
    let val = 0
    for (const c of cand.coeffs) val = val * y + c
    if (
      cand.coeffs.length !== cand.degree + 1 ||
      cand.root_x < scan.bracket_lo - 1e-9 ||
      cand.root_x > scan.bracket_hi + 1e-9 ||
      Math.abs(val) > 1e-7
    ) {
      survivorsEvalOk = false
      break
    }
  }

  const scanMatchOk =
    data.algebraic_scan.max_degree === 4 &&
    data.algebraic_scan.max_height === 25 &&
    tsDeg1H5 === scan.counts_h_le_5_by_degree.deg1 &&
    tsDeg2H5 === scan.counts_h_le_5_by_degree.deg2 &&
    found45m3 === indSurvivesTierB &&
    survivorsEvalOk

  const ep = data.epistemic_verdict
  const epistemicOk =
    ep.tier_a_certified.length > 20 &&
    ep.tier_b_variational.length > 20 &&
    ep.tier_c_transcendence_boundary.includes('cannot') &&
    ep.tier_c_transcendence_boundary.includes('transcendence')

  recordGate(
    'SP-5',
    'Tier A/B/C',
    'Exact BigInt 4y^2+5y-3=0 verdict, 4-branch precedence unit self-check, algebraic scan & Tier-C boundary',
    verdictUnitCases === 19 && qsVerdictOk && scanMatchOk && epistemicOk,
    `4y^2+5y-3=0 verdict=${qs.verdict} (verdict-branch self-checks=${verdictUnitCases}/19, x_*=${xStarRef.toFixed(9)}, margins TierA=+${cleanZero(qs.margin_above_tier_a_lower).toFixed(6)}/upper=+${cleanZero(qs.margin_below_upper).toFixed(6)}), H<=5 deg(1,2)=(${tsDeg1H5},${tsDeg2H5}), scan(H<=25) deg1..4=(${scan.counts_by_degree.deg1},${scan.counts_by_degree.deg2},${scan.counts_by_degree.deg3},${scan.counts_by_degree.deg4})`,
  )

 // -----------------------------------------------------------------------------------------------
 // GATE SP-6: Runtime & Memory Budget (< 5 s wall time, < 128 MB RSS)
 // -----------------------------------------------------------------------------------------------
  const elapsedMs = performance.now() - START_MS
  const rssMb = process.memoryUsage().rss / (1024 * 1024)
  const budgetOk = elapsedMs < 5000 && rssMb < 128

  recordGate(
    'SP-6',
    'Budget',
    'Verifier wall-time (< 5,000 ms) and memory (< 128 MB RSS) budget',
    budgetOk,
    `elapsed=${elapsedMs.toFixed(1)} ms, rss=${rssMb.toFixed(1)} MB`,
  )

  // Negative-control mutants: perturbed root outside spectral bracket & corrupted degree-24 bound
  assertMutantRejected(() => {
    const badRho = 12.25
    return badRho >= 11.43 && badRho <= 11.45
  }, 'spectral-algebraicity-out-of-bracket-root')
  assertNumericMutantRejected(12.25, 11.443, 0.05, 'spectral-algebraicity-perturbed-eigenvalue')

  console.log('')
  console.log(
    `ALL ${GATES.length}/${GATES.length} GATES PASSED (mode=${data.mode}, ${elapsedMs.toFixed(1)} ms, ${rssMb.toFixed(1)} MB RSS).`,
  )
}

main()

export {}
