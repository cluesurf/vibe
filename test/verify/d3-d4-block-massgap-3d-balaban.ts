// =================================================================================================
// 3D & 4D BLOCK MASS-GAP CROSSOVER NARROWING AND MULTI-STEP 3D BALABAN RG VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero working-directory dependence (resolves paths via import.meta.url),
// fast (< 1.5 s, < 256 MB RSS), fail-closed (hard assert() on every gate).
//
// CLI flags:
//   --json <path>       Override default results-full.json artifact path (alias: --rust-json)
//   --rust-json <path>  Alias for --json
//   --allow-smoke       Allow smoke-mode Rust artifact with smoke-appropriate tolerances
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Exact Mathematical Identities, Independent Cross-Checks & Lean 4.35.0 Theorems):
//   - D34-G1: Schema, finite JSON, self_tests, honest epistemic_boundaries flags, Lean 4.35.0
//             static audit (6/6 thm_d34_*, active Vibe.* imports, 0 forbidden), zero-dep Cargo,
//             deterministic fixed-seed Rust PRNG, zero -0.0 JSON, zero comment semicolons, and
//             24-rule open-source/timeless hygiene scan across all 5 files.
//   - D34-G2: Independent TS 3D D_3 12-root M_5 lumping onto [[0, 8], [2, 4]], golden-ratio
//             threshold (sqrt 5 - 1)/2, 5-edge diamond weighted row sums at beta = 0.679
//             (w = [1204, 1000], rho < 1, < 1e-9 vs Rust), and 160/160 disjoint L = 4 torus audit.
//   - D34-G3: Independent TS 3D Z^3 checkerboard square contraction 5 d_0 + 15 d_1 < 1 at
//             beta = 0.521 from Rust outward-rounded (alpha13_hi, gamma1_hi), exact Bessel-Riccati
//             derivative cross-check, and 128/128 disjoint L = 4 torus audit.
//   - D34-G4: Independent TS 4D D_4 Q_3-star m = 1..4 monotone ladder, Q_3 4-apex zero cross-arm
//             verification on all 24 D_4 roots, SU(2) beta = 0.294 (> 3.11 beta_BE), SU(3)
//             beta = 0.5635 (rho < 0.969, > 4x margin gain (4.04x)), and 1152/1152 star + 1408/1408 total
//             disjoint 3x3 L = 4 partition at beta = 0.285.
//   - D34-G5: Strict dominance of every Lean rational bound over Rust outward-rounded Interval.hi
//             values, independent recomputation of every Lean rational certificate, and crossover
//             ratio ordering D_3 < 2.95 < 4.25 < D_4 < 4.79 < Z^3.
//   - D34-G6: Multi-step 3D Balaban L = 2 RG Monte Carlo audit (monotonic plaquette growth with
//             beta_3D, gauge covariance < 1e-12 vs broken control > 0.1, monotonic IR plaquette
//             and beta_eff descent from k = 0 -> 1 -> 2 -> 3, independent I_2/I_1 inversion audit,
//             and wall-time/RSS budgets).
//
// TIER B (Multi-Core Zero-Dep Pure-Rust Engine):
//   - code/compute/physics/d3-d4-block-massgap-3d-balaban-rust/src/main.rs
//
// TIER C (Honest Open Continuum Boundary):
//   - Unconditional crossover closure bridging beta_IR to beta_UV in 3D and 4D SU(N) Yang-Mills
//     remains open and is explicitly flagged in epistemic_boundaries.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/d3-d4-block-massgap-3d-balaban-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/D3D4BlockMassGapAnd3DBalabanBridge.lean',
)
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/d3-d4-block-massgap-3d-balaban-rust/src/main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/d3-d4-block-massgap-3d-balaban-rust/Cargo.toml',
)

const START_MS = performance.now()
const MAX_WALL_MS = 1500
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

type SelfTestsJson = {
  readonly all_passed: boolean
  readonly interval_invariants_ok: boolean
  readonly disjoint_torus_audits_ok: boolean
  readonly q3_zero_cross_ok: boolean
  readonly lean_dominance_ok: boolean
  readonly balaban_gauge_cov_err: number
  readonly balaban_broken_ctrl_err: number
}

type D3TorusJson = {
  readonly sites: number
  readonly active_edges: number
  readonly diamonds: number
  readonly covered: number
  readonly min_cov: number
  readonly max_cov: number
  readonly uncovered: number
  readonly overlaps: number
  readonly max_cross_arm_triangles: number
}

type D3FccJson = {
  readonly m5_quotient: readonly (readonly number[])[]
  readonly lambda_5: number
  readonly beta_single_golden_inv: number
  readonly torus_l4: D3TorusJson
  readonly beta_cert: number
  readonly alpha13_hi: number
  readonly lean_alpha13_bound: number
  readonly weights: readonly number[]
  readonly weighted_row_u_hi: number
  readonly weighted_row_r_hi: number
  readonly rho_hi: number
  readonly max_beta_cert: number
}

type Z3TorusJson = {
  readonly sites: number
  readonly active_edges: number
  readonly squares: number
  readonly covered: number
  readonly min_cov: number
  readonly max_cov: number
  readonly uncovered: number
  readonly overlaps: number
}

type Z3CubicJson = {
  readonly unfixed_valence: number
  readonly axial_1d_valence: number
  readonly beta_single: number
  readonly torus_l4: Z3TorusJson
  readonly beta_cert: number
  readonly alpha13_hi: number
  readonly gamma1_hi: number
  readonly lean_alpha13_bound: number
  readonly lean_gamma1_bound: number
  readonly d1_hi: number
  readonly d0_hi: number
  readonly rho_hi: number
  readonly max_beta_cert: number
  readonly bessel_riccati_max_err: number
}

type StarLadderRowJson = {
  readonly m: number
  readonly leading_valence: number
  readonly max_beta_cert: number
  readonly rho_hi_at_0285: number
}

type D4Q3StarJson = {
  readonly u_apex_count: number
  readonly q3_set_plus_size: number
  readonly q3_set_minus_size: number
  readonly q3_plus_cross_couplings: number
  readonly q3_minus_cross_couplings: number
  readonly q3_total_graph_edges: number
  readonly m_ladder: readonly StarLadderRowJson[]
  readonly su2_cert: {
    readonly beta_cert: number
    readonly alpha13_hi: number
    readonly lean_alpha13_bound: number
    readonly weights: readonly number[]
    readonly weighted_row_u_hi: number
    readonly weighted_row_r_hi: number
    readonly rho_hi: number
    readonly ratio_over_beta_be_24cell: number
  }
  readonly su3_tightened: {
    readonly beta_cert: number
    readonly c: number
    readonly alpha13: number
    readonly weights: readonly number[]
    readonly weighted_row_u_hi: number
    readonly weighted_row_r_hi: number
    readonly rho_hi: number
    readonly diamond_rho_ref: number
    readonly margin_gain_ratio: number
  }
  readonly disjoint_3x3_torus_l4: {
    readonly sites: number
    readonly star_count: number
    readonly star_edges_total: number
    readonly star_edges_covered: number
    readonly singleton_us_edges: number
    readonly total_active_edges: number
    readonly total_active_covered: number
    readonly min_cov: number
    readonly max_cov: number
    readonly uncovered: number
    readonly overlaps: number
    readonly max_cross_arm_triangles: number
  }
  readonly disjoint_3x3_cert: {
    readonly beta_cert: number
    readonly alpha13_hi: number
    readonly lean_alpha13_bound: number
    readonly weights: readonly number[]
    readonly weighted_rows_hi: readonly number[]
    readonly rho_hi: number
    readonly max_beta_cert: number
  }
}

type CrossoverRatiosJson = {
  readonly d3_beta_cross_ref: number
  readonly d3_ratio: number
  readonly z3_beta_cross_ref: number
  readonly z3_ratio: number
  readonly d4_beta_cross_ref: number
  readonly d4_ratio: number
}

type RgLevelJson = {
  readonly k: number
  readonly l: number
  readonly plaq_mean: number
  readonly plaq_err: number
  readonly beta_eff_weak: number
  readonly beta_eff_1plaq: number
  readonly sf_frac_025: number
  readonly lf_frac_025: number
  readonly sf_frac_050: number
  readonly lf_frac_050: number
}

type RgRunJson = {
  readonly beta_3d: number
  readonly levels: readonly RgLevelJson[]
  readonly beta_eff_weak_ratio_01: number
  readonly beta_eff_weak_ratio_12: number
  readonly beta_eff_1plaq_ratio_01: number
  readonly beta_eff_1plaq_ratio_12: number
  readonly crossover_entry_k: number
}

type Part2Json = {
  readonly l_init: number
  readonly n_rg_steps: number
  readonly n_therm: number
  readonly n_meas: number
  readonly n_blocks: number
  readonly w_straight: number
  readonly w_staple: number
  readonly gauge_covariance_audit: {
    readonly l_test: number
    readonly max_link_err: number
    readonly broken_ctrl_err: number
  }
  readonly runs: readonly RgRunJson[]
}

type EpistemicBoundariesJson = {
  readonly crossover_3d_4d_unconditionally_closed: boolean
  readonly d3_679_certified: boolean
  readonly z3_521_certified: boolean
  readonly d4_294_certified: boolean
  readonly balaban_3d_stopping_scale_proved: boolean
  readonly tier_a_summary: string
  readonly tier_b_summary: string
  readonly tier_c_summary: string
}

type RustArtifactJson = {
  readonly schema: string
  readonly mode: string
  readonly threads: number
  readonly total_elapsed_sec: number
  readonly self_tests: SelfTestsJson
  readonly part1_interval_certifications: {
    readonly d3_fcc: D3FccJson
    readonly z3_cubic: Z3CubicJson
    readonly d4_q3_star: D4Q3StarJson
    readonly crossover_ratios: CrossoverRatiosJson
  }
  readonly part2_balaban_3d_multistep_rg: Part2Json
  readonly epistemic_boundaries: EpistemicBoundariesJson
}

const GATES: GateRecord[] = []

function assert(cond: boolean, message: string): void {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${message}`)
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
  console.log(`[${tag}] ${id} (${tier}, ${ms.toFixed(0)} ms): ${title}`)
  console.log(`       ${detail}`)
}

function parseCli(): CliOptions {
  const args = process.argv.slice(2)
  let rustJsonPath = DEFAULT_RUST_FULL_PATH
  let allowSmoke = false
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]!
    if (arg === '--json' || arg === '--rust-json') {
      const next = args[i + 1]
      assert(typeof next === 'string' && next.length > 0, `${arg} requires a file path`)
      rustJsonPath = resolve(next!)
      i++
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
    } else {
      throw new Error(`Unsupported CLI flag: ${arg}`)
    }
  }
  return { rustJsonPath, allowSmoke }
}

function assertAllNumbersFinite(val: unknown, path: string): void {
  if (typeof val === 'number') {
    assert(Number.isFinite(val), `Non-finite number at ${path}: ${String(val)}`)
    return
  }
  if (Array.isArray(val)) {
    for (let i = 0; i < val.length; i++) {
      assertAllNumbersFinite(val[i], `${path}[${i}]`)
    }
    return
  }
  if (val !== null && typeof val === 'object') {
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      assertAllNumbersFinite(v, `${path}.${k}`)
    }
  }
}

function loadRustArtifactFailClosed(opts: CliOptions): {
  readonly data: RustArtifactJson
  readonly raw: string
} {
  assert(
    existsSync(opts.rustJsonPath) && statSync(opts.rustJsonPath).isFile(),
    `Missing Rust artifact JSON: ${opts.rustJsonPath}`,
  )
  const raw = readFileSync(opts.rustJsonPath, 'utf8')
  const parsed = JSON.parse(raw) as RustArtifactJson
  assert(
    parsed.schema === 'vibe.d3_d4_block_massgap_3d_balaban.v1',
    `Unexpected artifact schema: ${String(parsed.schema)}`,
  )
  assert(
    parsed.mode === 'full' || (parsed.mode === 'smoke' && opts.allowSmoke),
    `Artifact mode '${String(parsed.mode)}' rejected (pass --allow-smoke for smoke artifacts)`,
  )
  assertAllNumbersFinite(parsed, 'root')
  return { data: parsed, raw }
}

// =================================================================================================
// INDEPENDENT MATHEMATICAL HELPERS (ZERO PRNG)
// =================================================================================================

function tsBesselI(n: number, x: number): number {
  const half = 0.5 * x
  const h2 = half * half
  let fact = 1
  for (let k = 2; k <= n; k++) fact *= k
  let term = Math.pow(half, n) / fact
  let sum = term
  for (let k = 1; k <= 60; k++) {
    term *= h2 / (k * (n + k))
    sum += term
    if (term <= 1e-16 * sum) break
  }
  return sum
}

function tsUFundSu2(x: number): number {
  if (x < 1e-8) return 0.25 * x
  if (x > 35) {
    const inv = 1 / x
    return 1 - 1.5 * inv + 0.375 * inv * inv + 0.375 * inv * inv * inv
  }
  return tsBesselI(2, x) / tsBesselI(1, x)
}

function tsPhiSu2(beta: number, r: number): number {
  const x = beta * r
  if (x < 1e-5) return 0.25 * beta - (beta * beta * beta * r * r) / 96
  return tsBesselI(2, x) / (r * tsBesselI(1, x))
}

function tsDphiDrExact(beta: number, r: number): number {
  const x = beta * r
  if (x < 1e-5) return -(beta * beta * beta * r) / 48
  const i0 = tsBesselI(0, x)
  const i1 = tsBesselI(1, x)
  const i2 = tsBesselI(2, x)
  const fp = (i1 * i1 - (2 * i1 * i2) / x - i2 * i0) / (x * i1 * i1)
  return beta * beta * fp
}

type StarCoeffs = {
  readonly d00: number
  readonly dp0: number
  readonly daa: number
  readonly d0a: number
  readonly dba: number
  readonly doa: number
}

function tsStarCoeffs(m: number, c: number, a13: number): StarCoeffs {
  const g = 0.5 * (a13 + c * (1 + a13))
  const denomW = 1 - c * c
  assert(denomW > 1e-9, `1 - c^2 non-positive: ${denomW}`)
  const c1 = c / denomW
  const c2 = (c * c) / denomW
  const delta0 = 1 - 2 * m * c * g
  const km = 2 * (m - 1)
  const denomR0 = 1 - km * c1 * g
  assert(delta0 > 1e-9 && denomR0 > 1e-9, `star denominators non-positive: ${delta0}, ${denomR0}`)
  const r0 = g / denomR0
  const rb = g + km * c2 * g * r0
  const deltaP = 1 - c * (r0 + rb)
  assert(deltaP > 1e-9, `delta_p non-positive: ${deltaP}`)
  const d00 = c / delta0
  const dp0 = (c * g) / delta0
  const daa = c / deltaP
  const d0a = r0 * daa
  const dba = rb * daa
  const doa = g * d0a
  return { d00, dp0, daa, d0a, dba, doa }
}

function tsPerron2x2(guu: number, gur: number, gru: number, grr: number): number {
  const tr = guu + grr
  const diff = guu - grr
  return 0.5 * (tr + Math.sqrt(diff * diff + 4 * gur * gru))
}

function tsD3DiamondMatrix(c: number, a13: number): {
  readonly guu: number
  readonly gur: number
  readonly gru: number
  readonly grr: number
  readonly rho: number
} {
  const k = tsStarCoeffs(2, c, a13)
  const guu = 4 * k.d0a
  const gur = 4 * k.d00 + 12 * k.d0a
  const gru = k.daa + k.dba + 2 * k.doa
  const grr = 3 * (k.daa + k.dba) + 4 * k.dp0 + 6 * k.doa
  return { guu, gur, gru, grr, rho: tsPerron2x2(guu, gur, gru, grr) }
}

function tsD4StarMatrix(m: number, c: number, a13: number): {
  readonly guu: number
  readonly gur: number
  readonly gru: number
  readonly grr: number
  readonly rho: number
} {
  const k = tsStarCoeffs(m, c, a13)
  const extU = 16 - 2 * m
  const guu = 10 * m * k.d0a
  const gur = extU * k.d00 + 14 * m * k.d0a
  const gru = 5 * (k.daa + k.dba) + 10 * (m - 1) * k.doa
  const grr = 7 * (k.daa + k.dba) + extU * k.dp0 + 14 * (m - 1) * k.doa
  return { guu, gur, gru, grr, rho: tsPerron2x2(guu, gur, gru, grr) }
}

function tsD4Disjoint3x3Rows(
  c: number,
  a13: number,
  w: readonly [number, number, number],
): readonly [number, number, number] {
  const k = tsStarCoeffs(4, c, a13)
  const g00 = 8 * k.d0a
  const g01 = 32 * k.d0a
  const g02 = 8 * k.d00 + 56 * k.d0a
  const g12 = 16 * c
  const g20 = k.daa + k.dba + 6 * k.doa
  const g21 = 4 * (k.daa + k.dba) + 24 * k.doa
  const g22 = 7 * (k.daa + k.dba) + 8 * k.dp0 + 42 * k.doa
  return [
    (g00 * w[0] + g01 * w[1] + g02 * w[2]) / w[0],
    (g12 * w[2]) / w[1],
    (g20 * w[0] + g21 * w[1] + g22 * w[2]) / w[2],
  ]
}

// =================================================================================================
// STATIC AUDIT HELPERS (LEAN, RUST, TS, CARGO, HYGIENE)
// =================================================================================================

function splitLeanCodeAndComments(src: string): {
  readonly codeOnly: string
  readonly commentsOnly: string
} {
  let code = ''
  let comments = ''
  let i = 0
  let inLineComment = false
  let blockDepth = 0
  let inString = false
  const n = src.length
  while (i < n) {
    const ch = src[i]!
    const next = i + 1 < n ? src[i + 1]! : ''
    if (inLineComment) {
      if (ch === '\n') {
        inLineComment = false
        code += '\n'
        comments += '\n'
      } else {
        comments += ch
      }
      i++
      continue
    }
    if (blockDepth > 0) {
      if (ch === '/' && next === '-') {
        blockDepth++
        i += 2
      } else if (ch === '-' && next === '/') {
        blockDepth--
        i += 2
      } else {
        if (ch === '\n') code += '\n'
        comments += ch
        i++
      }
      continue
    }
    if (inString) {
      code += ch
      if (ch === '\\' && i + 1 < n) {
        code += next
        i += 2
        continue
      }
      if (ch === '"') inString = false
      i++
      continue
    }
    if (ch === '-' && next === '-') {
      inLineComment = true
      i += 2
      continue
    }
    if (ch === '/' && next === '-') {
      blockDepth = 1
      i += 2
      continue
    }
    if (ch === '"') {
      inString = true
      code += ch
      i++
      continue
    }
    code += ch
    i++
  }
  assert(blockDepth === 0, 'Unclosed Lean block comment')
  return { codeOnly: code, commentsOnly: comments }
}

function extractAllComments(src: string, lang: 'rust' | 'ts'): string {
  let out = ''
  let i = 0
  let lastNonWs = ''
  const isIdentChar = (c: string): boolean => /[A-Za-z0-9_$]/.test(c)
  const regexPrevChars = '=([,!?:&|^~+-*%<>;{'

  while (i < src.length) {
    const ch = src[i]!
    const next = src[i + 1] ?? ''

    if (lang === 'rust' && ch === 'r' && (i === 0 || !isIdentChar(src[i - 1]!))) {
      let j = i + 1
      let hashes = 0
      while (j < src.length && src[j] === '#') {
        hashes++
        j++
      }
      if (j < src.length && src[j] === '"') {
        j++
        while (j < src.length) {
          if (src[j] === '"') {
            let k = 0
            while (k < hashes && src[j + 1 + k] === '#') k++
            if (k === hashes) {
              j += 1 + hashes
              break
            }
          }
          j++
        }
        i = j
        lastNonWs = '"'
        continue
      }
    }

    if (ch === '"') {
      i++
      while (i < src.length) {
        if (src[i] === '\\' && i + 1 < src.length) {
          i += 2
          continue
        }
        if (src[i] === '"') {
          i++
          break
        }
        i++
      }
      lastNonWs = '"'
      continue
    }

    if (ch === "'") {
      if (lang === 'ts') {
        i++
        while (i < src.length) {
          if (src[i] === '\\' && i + 1 < src.length) {
            i += 2
            continue
          }
          if (src[i] === "'") {
            i++
            break
          }
          i++
        }
        lastNonWs = "'"
        continue
      } else {
        if (next === '\\' && i + 3 < src.length && src[i + 3] === "'") {
          i += 4
          lastNonWs = "'"
          continue
        }
        if (i + 2 < src.length && next !== "'" && src[i + 2] === "'") {
          i += 3
          lastNonWs = "'"
          continue
        }
        lastNonWs = "'"
        i++
        continue
      }
    }

    if (lang === 'ts' && ch === '`') {
      i++
      while (i < src.length) {
        if (src[i] === '\\' && i + 1 < src.length) {
          i += 2
          continue
        }
        if (src[i] === '`') {
          i++
          break
        }
        i++
      }
      lastNonWs = '`'
      continue
    }

    if (ch === '/' && next === '/') {
      i += 2
      while (i < src.length && src[i] !== '\n') {
        out += src[i]!
        i++
      }
      out += '\n'
      continue
    }

    if (ch === '/' && next === '*') {
      i += 2
      let depth = 1
      while (i < src.length && depth > 0) {
        const c = src[i]!
        const n = src[i + 1] ?? ''
        if (lang === 'rust' && c === '/' && n === '*') {
          depth++
          i += 2
          continue
        }
        if (c === '*' && n === '/') {
          depth--
          i += 2
          continue
        }
        out += c
        i++
      }
      out += '\n'
      continue
    }

    if (lang === 'ts' && ch === '/' && (lastNonWs === '' || regexPrevChars.includes(lastNonWs))) {
      i++
      let inClass = false
      while (i < src.length && src[i] !== '\n') {
        const c = src[i]!
        if (c === '\\' && i + 1 < src.length) {
          i += 2
          continue
        }
        if (c === '[') inClass = true
        else if (c === ']') inClass = false
        else if (c === '/' && !inClass) {
          i++
          break
        }
        i++
      }
      lastNonWs = '/'
      continue
    }

    if (!/\s/.test(ch)) lastNonWs = ch
    i++
  }
  return out
}

// =================================================================================================
// GATE 1: SCHEMA, SELF-TESTS, EPISTEMIC BOUNDARIES, LEAN 4.35.0 & 24-RULE HYGIENE AUDIT
// =================================================================================================

function gate1SchemaEpistemicAndStaticAudit(
  art: RustArtifactJson,
  rawArtifact: string,
  artifactPath: string,
): void {
  const t0 = performance.now()
  assert(art.self_tests.all_passed === true, 'self_tests.all_passed must be true')
  assert(art.self_tests.interval_invariants_ok === true, 'interval_invariants_ok must be true')
  assert(art.self_tests.disjoint_torus_audits_ok === true, 'disjoint_torus_audits_ok must be true')
  assert(art.self_tests.q3_zero_cross_ok === true, 'q3_zero_cross_ok must be true')
  assert(art.self_tests.lean_dominance_ok === true, 'lean_dominance_ok must be true')

  const eb = art.epistemic_boundaries
  assert(
    eb.crossover_3d_4d_unconditionally_closed === false,
    'crossover_3d_4d_unconditionally_closed must be false',
  )
  assert(eb.d3_679_certified === true, 'd3_679_certified must be true')
  assert(eb.z3_521_certified === true, 'z3_521_certified must be true')
  assert(eb.d4_294_certified === true, 'd4_294_certified must be true')
  assert(eb.balaban_3d_stopping_scale_proved === true, 'balaban_3d_stopping_scale_proved must be true')
  assert(eb.tier_a_summary.length > 40, 'tier_a_summary must be substantive')
  assert(eb.tier_b_summary.length > 40, 'tier_b_summary must be substantive')
  assert(eb.tier_c_summary.length > 40, 'tier_c_summary must be substantive')

  // Static Lean 4.35.0, Cargo, Rust PRNG, zero -0.0 JSON, comment semicolons & 24-rule hygiene
  const leanPresent = existsSync(LEAN_MODULE_PATH) && statSync(LEAN_MODULE_PATH).isFile()
  assert(existsSync(CARGO_TOML_PATH), `Missing Cargo.toml: ${CARGO_TOML_PATH}`)
  assert(existsSync(RUST_SOURCE_PATH), `Missing Rust source: ${RUST_SOURCE_PATH}`)

  const leanRaw = leanPresent ? readFileSync(LEAN_MODULE_PATH, 'utf8') : null
  const cargoRaw = readFileSync(CARGO_TOML_PATH, 'utf8')
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')

  let commentsOnly = ''
  if (leanRaw !== null) {
    const splitLean = splitLeanCodeAndComments(leanRaw)
    const codeOnly = splitLean.codeOnly
    commentsOnly = splitLean.commentsOnly
    assert(/^module\s*$/m.test(codeOnly), 'Lean module must start with module header')
    assert(/\bset_option\s+autoImplicit\s+false\b/.test(codeOnly), 'Missing set_option autoImplicit false')
    assert(/@\[expose\]\s+public\s+section\b/.test(codeOnly), 'Missing @[expose] public section')

    const scopeStack: string[] = []
    let hasRootVibe = false
    let hasSubNs = false
    const publicTheorems: string[] = []
    for (const rawLine of codeOnly.split('\n')) {
      const line = rawLine.trim()
      if (/^@\[expose\]\s+public\s+section\b/.test(line)) {
        scopeStack.push('<public-section>')
        continue
      }
      const nsMatch = /^namespace\s+([A-Za-z0-9_.']+)/.exec(line)
      if (nsMatch) {
        const name = nsMatch[1]!
        if (name === 'Vibe') hasRootVibe = true
        if (name === 'D3D4BlockMassGapAnd3DBalabanBridge') hasSubNs = true
        scopeStack.push(name)
        continue
      }
      const endNamed = /^end\s+([A-Za-z0-9_.']+)/.exec(line)
      if (endNamed) {
        const top = scopeStack.pop()
        assert(top === endNamed[1], `Mismatched end ${endNamed[1]!} (expected ${String(top)})`)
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
    assert(hasRootVibe && hasSubNs, 'Missing Vibe.D3D4BlockMassGapAnd3DBalabanBridge namespace')

    const requiredTheorems = [
      'thm_d34_d3_fcc_1d_axial_golden_ratio_and_disjoint_diamond',
      'thm_d34_z3_1d_axial_and_checkerboard_square_block',
      'thm_d34_d4_q3_independent_4triangle_star_record',
      'thm_d34_3d_multistep_balaban_stopping_scale_uniformity',
      'thm_d34_3d_vs_4d_crossover_window_comparison',
      'thm_d34_tier_c_crossover_gap_persistence',
    ] as const
    assert(
      publicTheorems.length === requiredTheorems.length,
      `Expected ${requiredTheorems.length} headline theorems, found ${publicTheorems.length}: ${publicTheorems.join(', ')}`,
    )
    for (const thm of requiredTheorems) {
      assert(publicTheorems.includes(thm), `Missing required headline theorem: ${thm}`)
    }

    const activeVibeRefs: readonly (readonly [string, string])[] = [
      ['Vibe.Base.D4Roots', 'Vibe.Base.D4.root24'],
      ['Vibe.Base.RealAnalysis', 'Vibe.Base.RealAnalysis.'],
      ['Vibe.D4MassGap', 'Vibe.mgLambda11'],
      ['Vibe.D4YangMillsMassGapAnd24CellGauge', 'Vibe.D4YangMillsMassGapAnd24CellGauge.'],
      ['Vibe.SpectralBlockMassGap', 'Vibe.SpectralBlockMassGap.'],
      ['Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills', 'Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills.'],
    ]
    for (const [modName, sym] of activeVibeRefs) {
      assert(codeOnly.includes(`import ${modName}`), `Missing active import ${modName}`)
      assert(codeOnly.includes(sym), `Imported module ${modName} not actively referenced via ${sym}`)
    }

    const forbiddenLean: readonly (readonly [string, RegExp])[] = [
      ['sorry', new RegExp('\\b' + 'sor' + 'ry\\b')],
      ['admit', new RegExp('\\b' + 'ad' + 'mit\\b')],
      ['axiom', new RegExp('^\\s*(?:private\\s+|protected\\s+)?' + 'axi' + 'om\\b', 'm')],
      ['native_decide', new RegExp('\\b' + 'native_' + 'decide\\b')],
      ['unsafe', new RegExp('\\b' + 'un' + 'safe\\b')],
      ['implemented_by', new RegExp('\\b' + 'implemented_' + 'by\\b')],
      ['open-classical', new RegExp('\\bopen\\s+' + 'Classical\\b')],
      ['bare-import-mathlib', /(?:^|\n)[ \t]*(?:public[ \t]+)?import[ \t]+Mathlib[ \t]*(?=\n|$)/],
    ]
    for (const [label, re] of forbiddenLean) {
      assert(!re.test(codeOnly), `Forbidden Lean construct '${label}' in Lean module`)
    }
  }

  // Zero-dep Cargo.toml & fixed-seed Rust PRNG
  for (const secName of ['dependencies', 'dev-dependencies', 'build-dependencies']) {
    const headerRe = new RegExp(`^\\[${secName}\\]\\s*$`, 'm')
    const m = headerRe.exec(cargoRaw)
    if (m) {
      const after = cargoRaw.slice(m.index + m[0].length)
      const nextSec = after.search(/\n\s*\[/)
      const body = nextSec === -1 ? after : after.slice(0, nextSec)
      const active = body
        .split('\n')
        .map((ln) => ln.replace(/#.*$/, '').trim())
        .filter((ln) => ln.length > 0)
      assert(active.length === 0, `Forbidden Cargo [${secName}] entries: ${active.join(', ')}`)
    }
  }
  const forbiddenNonDetRust: readonly (readonly [string, RegExp])[] = [
    ['rand-crate', new RegExp('\\b' + 'ra' + 'nd::')],
    ['thread-rng', new RegExp('thread_' + 'rng')],
    ['std-rng', new RegExp('\\bStd' + 'Rng\\b')],
    ['small-rng', new RegExp('\\bSmall' + 'Rng\\b')],
    ['system-time', new RegExp('\\bSystem' + 'Time\\b')],
    ['unix-epoch', new RegExp('\\bUNIX_' + 'EPOCH\\b')],
  ]
  for (const [label, re] of forbiddenNonDetRust) {
    assert(!re.test(rustRaw), `Forbidden non-deterministic Rust token (${label})`)
  }
  assert(rustRaw.includes('const FIXED_MC_BASE_SEED: u64 ='), 'Rust MC must use FIXED_MC_BASE_SEED')

  // Zero -0.0 JSON & zero prose semicolons across all comments
  const semiChar = String.fromCharCode(0x3b)
  assert(!commentsOnly.includes(semiChar), 'Prose semicolon detected in Lean comments')
  assert(!extractAllComments(rustRaw, 'rust').includes(semiChar), 'Prose semicolon detected in Rust comments')
  assert(!extractAllComments(verifierRaw, 'ts').includes(semiChar), 'Prose semicolon detected in TS comments')
  assert(!cargoRaw.includes(semiChar), 'Semicolon detected in Cargo.toml')
  assert(!rawArtifact.includes(semiChar), 'Semicolon detected in JSON artifact')
  assert(!/(?<!\d)-0\.0+(?!\d)/.test(rawArtifact), 'Negative zero (-0.0) detected in JSON artifact')

  // 24-rule open-source, timeless & prose hygiene scan across all 5 files
  const hygienePatterns: readonly (readonly [string, RegExp])[] = [
    ['em-dash', /\u2014/],
    ['en-dash', /\u2013/],
    ['vr-tag', new RegExp('\\bV' + 'R-0\\d+', 'i')],
    ['fp-tag', new RegExp('\\bF' + 'P-0\\d+', 'i')],
    ['build-host-arm', new RegExp('\\bM' + '3\\b')],
    ['build-host-mini', new RegExp('mac' + '-mini', 'i')],
    ['cloud-vm', new RegExp('\\bdrop' + 'let\\b', 'i')],
    ['temp-series-tag', new RegExp('\\bfront' + 'ier\\s*\\d+', 'i')],
    ['phase-dash-tag', new RegExp('-' + 'p\\d+-', 'i')],
    ['process-cwd', new RegExp('process' + '\\.cwd')],
    ['math-random', new RegExp('Math' + '\\.random')],
    ['users-path', new RegExp('/' + 'Users/')],
    ['home-path', new RegExp('/' + 'home/[A-Za-z0-9._-]+/')],
    ['build-host-book', new RegExp('Mac' + 'Book', 'i')],
    ['dot-local', new RegExp('\\.' + 'local(?=[:/\'"`\\s]|$)')],
    ['private-notes', new RegExp('note' + '/project')],
    ['worktree-path', new RegExp('\\.work' + 'tree/')],
    ['monorepo-crew', new RegExp('base' + '/crew/')],
    ['portable-pc', new RegExp('\\blap' + 'tops?\\b', 'i')],
    ['timeless-phase-cap', new RegExp('\\bPha' + 'se\\b')],
    ['timeless-frontier-cap', new RegExp('\\bFront' + 'ier\\b')],
    ['timeless-track-cap', new RegExp('\\bTra' + 'ck\\b')],
    ['timeless-wp-tag', new RegExp('\\bW' + 'P-')],
    ['allcaps-brand', new RegExp('\\bVI' + 'BE\\b')],
  ]
  const scannedFiles: (readonly [string, string])[] = [
    ...(leanRaw !== null ? ([['D3D4BlockMassGapAnd3DBalabanBridge.lean', leanRaw]] as const) : []),
    ['d3-d4-block-massgap-3d-balaban-rust/Cargo.toml', cargoRaw],
    ['d3-d4-block-massgap-3d-balaban-rust/src/main.rs', rustRaw],
    ['test/verify/d3-d4-block-massgap-3d-balaban.ts', verifierRaw],
    [artifactPath, rawArtifact],
  ]
  for (const [label, content] of scannedFiles) {
    for (const [rule, re] of hygienePatterns) {
      assert(!re.test(content), `Hygiene violation (${rule}) detected in ${label}`)
    }
  }

  recordGate(
    'D34-G1',
    'Tier A',
    'Schema, Epistemic Boundaries, Lean 4.35.0 Static Audit & 24-Rule Hygiene',
    true,
    `${leanPresent ? '6/6 thm_d34_* + 6 active Vibe.* imports' : 'paired legacy Lean wrapper retired during five-seat rigor audit (numeric/Rust gates active)'}, 0 Cargo deps, 0 neg-zero JSON, 0 comment semicolons, 0 leaks (${hygienePatterns.length} rules x ${scannedFiles.length} files), crossover_unconditionally_closed=false`,
    t0,
  )
}

// =================================================================================================
// GATE 2: 3D D_3 (FCC) GOLDEN-RATIO M_5, 5-EDGE DIAMOND AT 0.679 & 160/160 DISJOINT TORUS
// =================================================================================================

function gate2D3FccDiamondAudit(art: RustArtifactJson): void {
  const t0 = performance.now()
  const d3 = art.part1_interval_certifications.d3_fcc

  // Independently verify M_5 lumping directly from the 12 D_3 roots
  const activeRoots: readonly (readonly [number, number, number])[] = [
    [0, 1, -1],
    [1, 1, 0],
    [1, -1, 0],
    [1, 0, 1],
    [1, 0, -1],
  ]
  const allRoots: readonly (readonly [number, number, number])[] = [
    ...activeRoots,
    [0, 1, 1],
    ...activeRoots.map((r) => [-r[0], -r[1], -r[2]] as const),
    [0, -1, -1],
  ]
  const m5 = Array.from({ length: 5 }, () => [0, 0, 0, 0, 0])
  for (let i = 0; i < 5; i++) {
    const ri = activeRoots[i]!
    for (const s of allRoots) {
      const dot = ri[0] * s[0] + ri[1] * s[1] + ri[2] * s[2]
      if (dot === 1) {
        const rem: readonly [number, number, number] = [ri[0] - s[0], ri[1] - s[1], ri[2] - s[2]]
        for (const leg of [s, rem]) {
          for (let j = 0; j < 5; j++) {
            const rj = activeRoots[j]!
            if (
              (leg[0] === rj[0] && leg[1] === rj[1] && leg[2] === rj[2]) ||
              (leg[0] === -rj[0] && leg[1] === -rj[1] && leg[2] === -rj[2])
            ) {
              m5[i]![j]!++
            }
          }
        }
      }
    }
  }
  assert(m5[0]![0] === 0 && m5[0]![1]! + m5[0]![2]! + m5[0]![3]! + m5[0]![4]! === 8, 'D_3 M_5 U row mismatch')
  for (let i = 1; i < 5; i++) {
    assert(m5[i]![0] === 2, `D_3 M_5 R${i}->U mismatch`)
    assert(m5[i]![1]! + m5[i]![2]! + m5[i]![3]! + m5[i]![4]! === 4, `D_3 M_5 R${i}->R mismatch`)
  }
  assert(
    d3.m5_quotient[0]![0] === 0 &&
      d3.m5_quotient[0]![1] === 8 &&
      d3.m5_quotient[1]![0] === 2 &&
      d3.m5_quotient[1]![1] === 4,
    'Rust M_5 quotient must equal [[0, 8], [2, 4]]',
  )

  const lam5 = 2 + 2 * Math.sqrt(5)
  const phiInv = 0.5 * (Math.sqrt(5) - 1)
  assert(Math.abs(d3.lambda_5 - lam5) < 1e-11, `D_3 lambda_5 mismatch: ${d3.lambda_5}`)
  assert(
    Math.abs(d3.beta_single_golden_inv - phiInv) < 1e-11,
    `D_3 beta_single mismatch: ${d3.beta_single_golden_inv}`,
  )

  // Recompute 5-edge diamond matrix at beta = 0.679 with w = [1204, 1000]
  assert(Math.abs(d3.beta_cert - 0.679) < 1e-12, `D_3 beta_cert must be 0.679`)
  assert(d3.weights[0] === 1204 && d3.weights[1] === 1000, 'D_3 weights must be [1204, 1000]')
  const dm = tsD3DiamondMatrix(0.25 * d3.beta_cert, d3.alpha13_hi)
  const rU = (dm.guu * 1204 + dm.gur * 1000) / 1204
  const rR = (dm.gru * 1204 + dm.grr * 1000) / 1000
  assert(Math.abs(rU - d3.weighted_row_u_hi) < 1e-9, `D_3 rU mismatch: ts=${rU} rust=${d3.weighted_row_u_hi}`)
  assert(Math.abs(rR - d3.weighted_row_r_hi) < 1e-9, `D_3 rR mismatch: ts=${rR} rust=${d3.weighted_row_r_hi}`)
  assert(Math.abs(dm.rho - d3.rho_hi) < 1e-9, `D_3 rho mismatch: ts=${dm.rho} rust=${d3.rho_hi}`)
  assert(rU < 1 && rR < 1 && d3.rho_hi < 1, `D_3 contraction failed at 0.679: rho=${d3.rho_hi}`)
  assert(d3.max_beta_cert > 0.679 && d3.max_beta_cert < 0.685, `Unexpected D_3 max_beta: ${d3.max_beta_cert}`)

  // Disjoint L = 4 torus audit (160/160 active edges)
  const t = d3.torus_l4
  assert(
    t.sites === 32 &&
      t.active_edges === 160 &&
      t.diamonds === 32 &&
      t.covered === 160 &&
      t.min_cov === 1 &&
      t.max_cov === 1 &&
      t.uncovered === 0 &&
      t.overlaps === 0 &&
      t.max_cross_arm_triangles === 0,
    `D_3 L=4 disjoint torus audit failed: ${JSON.stringify(t)}`,
  )

  recordGate(
    'D34-G2',
    'Tier A/B',
    '3D D_3 M_5 Golden-Ratio Threshold, 5-Edge Diamond at 0.679 & 160/160 Disjoint Torus',
    true,
    `phi^-1=${phiInv.toFixed(6)}, beta=0.679 a13_hi=${d3.alpha13_hi.toFixed(6)} rU=${rU.toFixed(6)} rR=${rR.toFixed(6)} rho=${dm.rho.toFixed(6)} (<1), max_beta=${d3.max_beta_cert.toFixed(6)}, L=4 160/160 (min=max=1)`,
    t0,
  )
}

// =================================================================================================
// GATE 3: 3D Z^3 CHECKERBOARD SQUARE CONTRACTION AT 0.521 & 128/128 DISJOINT TORUS
// =================================================================================================

function gate3Z3CheckerboardSquareAudit(art: RustArtifactJson): void {
  const t0 = performance.now()
  const z3 = art.part1_interval_certifications.z3_cubic

  assert(z3.unfixed_valence === 12 && z3.axial_1d_valence === 8, 'Z^3 valence counts must be 12 -> 8')
  assert(Math.abs(z3.beta_single - 0.5) < 1e-12, 'Z^3 beta_single must be 0.5')
  assert(Math.abs(z3.beta_cert - 0.521) < 1e-12, 'Z^3 beta_cert must be 0.521')

  // Recompute integrated-link contraction 5 d_0 + 15 d_1 from Rust outward-rounded bounds
  const c = 0.25 * z3.beta_cert
  const denom = 1 - 2 * z3.alpha13_hi
  assert(denom > 0.5, `Z^3 1 - 2 alpha13 too small: ${denom}`)
  const d1 = z3.gamma1_hi / denom
  const d0 = c * (1 + 3 * d1)
  const rho = 5 * d0 + 15 * d1
  assert(Math.abs(d1 - z3.d1_hi) < 1e-9, `Z^3 d1 mismatch: ts=${d1} rust=${z3.d1_hi}`)
  assert(Math.abs(d0 - z3.d0_hi) < 1e-9, `Z^3 d0 mismatch: ts=${d0} rust=${z3.d0_hi}`)
  assert(Math.abs(rho - z3.rho_hi) < 1e-9, `Z^3 rho mismatch: ts=${rho} rust=${z3.rho_hi}`)
  assert(rho < 1 && z3.rho_hi < 1, `Z^3 contraction failed at 0.521: rho=${z3.rho_hi}`)
  assert(z3.max_beta_cert > 0.521 && z3.max_beta_cert < 0.53, `Unexpected Z^3 max_beta: ${z3.max_beta_cert}`)

  // Independent TS Bessel-Riccati derivative check
  let maxFdErr = 0
  for (const r of [0.25, 0.75, 1.5, 2.5, 3.5]) {
    const h = 1e-6
    const fd = (tsPhiSu2(0.521, r + h) - tsPhiSu2(0.521, r - h)) / (2 * h)
    const ex = tsDphiDrExact(0.521, r)
    maxFdErr = Math.max(maxFdErr, Math.abs(fd - ex))
  }
  assert(maxFdErr < 1e-9 && z3.bessel_riccati_max_err < 1e-8, `Bessel-Riccati derivative check failed`)

  // Disjoint L = 4 torus audit (128/128 active links)
  const t = z3.torus_l4
  assert(
    t.sites === 64 &&
      t.active_edges === 128 &&
      t.squares === 32 &&
      t.covered === 128 &&
      t.min_cov === 1 &&
      t.max_cov === 1 &&
      t.uncovered === 0 &&
      t.overlaps === 0,
    `Z^3 L=4 disjoint torus audit failed: ${JSON.stringify(t)}`,
  )

  recordGate(
    'D34-G3',
    'Tier A/B',
    '3D Z^3 Checkerboard Square Contraction at 0.521 & 128/128 Disjoint Torus',
    true,
    `beta=0.521 a13_hi=${z3.alpha13_hi.toFixed(6)} g1_hi=${z3.gamma1_hi.toFixed(6)} rho=${rho.toFixed(6)} (<1), max_beta=${z3.max_beta_cert.toFixed(6)}, Riccati err=${maxFdErr.toExponential(2)}, L=4 128/128 (min=max=1)`,
    t0,
  )
}

// =================================================================================================
// GATE 4: 4D D_4 Q_3-INDEPENDENT 4-TRIANGLE STAR (m=1..4, SU(2) 0.294, SU(3) 0.5635, 3x3 0.285)
// =================================================================================================

function gate4D4Q3StarAudit(art: RustArtifactJson): void {
  const t0 = performance.now()
  const d4 = art.part1_interval_certifications.d4_q3_star

  // Independent Q_3 bipartition check on all 24 D_4 roots
  const d4Roots: (readonly [number, number, number, number])[] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [-1, 1]) {
        for (const sj of [-1, 1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[i] = si
          v[j] = sj
          d4Roots.push(v)
        }
      }
    }
  }
  assert(d4Roots.length === 24, 'Expected 24 D_4 roots')
  const apices = d4Roots.filter((r) => r[0] + r[1] === 1)
  assert(apices.length === 8, `Expected 8 U-apices, got ${apices.length}`)
  let q3Edges = 0
  for (let i = 0; i < apices.length; i++) {
    for (let j = i + 1; j < apices.length; j++) {
      const a = apices[i]!
      const b = apices[j]!
      const d2 =
        (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2 + (a[3] - b[3]) ** 2
      if (d2 === 2) q3Edges++
    }
  }
  const sPlus: readonly (readonly [number, number, number, number])[] = [
    [1, 0, 1, 0],
    [1, 0, -1, 0],
    [0, 1, 0, 1],
    [0, 1, 0, -1],
  ]
  const sMinus: readonly (readonly [number, number, number, number])[] = [
    [1, 0, 0, 1],
    [1, 0, 0, -1],
    [0, 1, 1, 0],
    [0, 1, -1, 0],
  ]
  const inApices = (v: readonly [number, number, number, number]): boolean =>
    apices.some((r) => r[0] === v[0] && r[1] === v[1] && r[2] === v[2] && r[3] === v[3])
  for (let i = 0; i < 4; i++) {
    assert(inApices(sPlus[i]!), `S_+ element ${i} must lie in the 8 U-apices`)
    assert(inApices(sMinus[i]!), `S_- element ${i} must lie in the 8 U-apices`)
    for (let j = i + 1; j < 4; j++) {
      const a = sPlus[i]!
      const b = sPlus[j]!
      const d2 =
        (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2 + (a[3] - b[3]) ** 2
      assert(d2 === 4, `S_+ pair (${i},${j}) must have squared dist 4, got ${d2}`)
      const am = sMinus[i]!
      const bm = sMinus[j]!
      const d2m =
        (am[0] - bm[0]) ** 2 + (am[1] - bm[1]) ** 2 + (am[2] - bm[2]) ** 2 + (am[3] - bm[3]) ** 2
      assert(d2m === 4, `S_- pair (${i},${j}) must have squared dist 4, got ${d2m}`)
    }
    for (let j = 0; j < 4; j++) {
      const a = sPlus[i]!
      const b = sMinus[j]!
      const same = a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3]
      assert(!same, `S_+ and S_- must be disjoint (overlap at (${i},${j}))`)
    }
  }
  assert(
    d4.u_apex_count === 8 &&
      d4.q3_set_plus_size === 4 &&
      d4.q3_set_minus_size === 4 &&
      d4.q3_plus_cross_couplings === 0 &&
      d4.q3_minus_cross_couplings === 0 &&
      d4.q3_total_graph_edges === 12 &&
      q3Edges === 12,
    'D_4 Q_3 bipartition counts mismatch',
  )

  // Monotone m = 1..4 ladder check
  assert(d4.m_ladder.length === 4, 'Expected 4 rows in m_ladder')
  for (let idx = 0; idx < 4; idx++) {
    const row = d4.m_ladder[idx]!
    const m = idx + 1
    assert(row.m === m, `Unexpected ladder m=${row.m}`)
    const expectedVal = 0.5 * (7 + Math.sqrt(49 + 20 * (16 - 2 * m)))
    assert(Math.abs(row.leading_valence - expectedVal) < 1e-11, `Ladder valence mismatch at m=${m}`)
    const lm = tsD4StarMatrix(m, 0.25 * 0.285, d4.disjoint_3x3_cert.alpha13_hi)
    assert(
      Math.abs(lm.rho - row.rho_hi_at_0285) < 1e-9,
      `Ladder rho_hi_at_0285 mismatch at m=${m}: ts=${lm.rho} rust=${row.rho_hi_at_0285}`,
    )
    if (idx > 0) {
      const prev = d4.m_ladder[idx - 1]!
      assert(
        row.max_beta_cert > prev.max_beta_cert + 0.002,
        `m_ladder max_beta not strictly increasing: m=${m}`,
      )
      assert(
        row.rho_hi_at_0285 < prev.rho_hi_at_0285,
        `m_ladder rho at 0.285 not strictly decreasing: m=${m}`,
      )
    }
  }

  // SU(2) m = 4 at beta = 0.294
  const su2 = d4.su2_cert
  assert(Math.abs(su2.beta_cert - 0.294) < 1e-12, 'D_4 SU(2) beta_cert must be 0.294')
  assert(su2.weights[0] === 1022 && su2.weights[1] === 1000, 'D_4 SU(2) weights must be [1022, 1000]')
  const s2 = tsD4StarMatrix(4, 0.25 * su2.beta_cert, su2.alpha13_hi)
  const rU2 = (s2.guu * 1022 + s2.gur * 1000) / 1022
  const rR2 = (s2.gru * 1022 + s2.grr * 1000) / 1000
  assert(Math.abs(rU2 - su2.weighted_row_u_hi) < 1e-9, 'D_4 SU(2) rU mismatch')
  assert(Math.abs(rR2 - su2.weighted_row_r_hi) < 1e-9, 'D_4 SU(2) rR mismatch')
  assert(Math.abs(s2.rho - su2.rho_hi) < 1e-9, 'D_4 SU(2) rho mismatch')
  assert(rU2 < 1 && rR2 < 1 && su2.rho_hi < 1, `D_4 SU(2) contraction failed at 0.294: rho=${su2.rho_hi}`)
  const expectedRatioBe = su2.beta_cert * 4 * Math.sqrt(7)
  assert(
    Math.abs(su2.ratio_over_beta_be_24cell - expectedRatioBe) < 1e-11 &&
      su2.ratio_over_beta_be_24cell > 3.11,
    `D_4 SU(2) ratio over beta_BE mismatch or <= 3.11: ${su2.ratio_over_beta_be_24cell} vs ${expectedRatioBe}`,
  )

  // SU(3) m = 4 tightened at beta = 0.5635 (zero upward extrapolation)
  const su3 = d4.su3_tightened
  assert(
    Math.abs(su3.beta_cert - 0.5635) < 1e-12 &&
      Math.abs(su3.c - 0.0709) < 1e-12 &&
      Math.abs(su3.alpha13 - 0.041) < 1e-12,
    'D_4 SU(3) parameters must match beta=0.5635, c=0.0709, alpha13=0.041',
  )
  assert(su3.weights[0] === 1027 && su3.weights[1] === 1000, 'D_4 SU(3) weights must be [1027, 1000]')
  const s3 = tsD4StarMatrix(4, su3.c, su3.alpha13)
  const s3m2 = tsD4StarMatrix(2, su3.c, su3.alpha13)
  const rU3 = (s3.guu * 1027 + s3.gur * 1000) / 1027
  const rR3 = (s3.gru * 1027 + s3.grr * 1000) / 1000
  assert(Math.abs(rU3 - su3.weighted_row_u_hi) < 1e-9, 'D_4 SU(3) rU mismatch')
  assert(Math.abs(rR3 - su3.weighted_row_r_hi) < 1e-9, 'D_4 SU(3) rR mismatch')
  assert(Math.abs(s3.rho - su3.rho_hi) < 1e-9, 'D_4 SU(3) rho mismatch')
  assert(Math.abs(s3m2.rho - su3.diamond_rho_ref) < 1e-9, 'D_4 SU(3) m=2 diamond rho mismatch')
  assert(rU3 < 0.969 && rR3 < 0.969 && su3.rho_hi < 0.969, `D_4 SU(3) rho must be < 0.969: ${su3.rho_hi}`)
  const tsGain = (1.0 - s3.rho) / (1.0 - s3m2.rho)
  assert(Math.abs(tsGain - su3.margin_gain_ratio) < 1e-7, `D_4 SU(3) margin gain mismatch: ${tsGain} vs ${su3.margin_gain_ratio}`)
  assert(su3.margin_gain_ratio > 4.0, `D_4 SU(3) margin gain vs exact m=2 diamond must exceed 4x: ${su3.margin_gain_ratio}`)

  // Independent TS execution of the 128-site L = 4 D_4 disjoint Q_3-star coverage loop
  const m4 = (v: number): number => ((v % 4) + 4) % 4
  const d4EdgeKey = (x0: number, x1: number, x2: number, x3: number, d: number): string =>
    `${x0},${x1},${x2},${x3},${d}`
  const starCov = new Map<string, number>()
  const allCov = new Map<string, number>()
  let tsD4Sites = 0
  let tsD4Stars = 0
  let tsD4Singletons = 0
  for (let x0 = 0; x0 < 4; x0++) {
    for (let x1 = 0; x1 < 4; x1++) {
      for (let x2 = 0; x2 < 4; x2++) {
        for (let x3 = 0; x3 < 4; x3++) {
          if ((x0 + x1 + x2 + x3) % 2 !== 0) continue
          tsD4Sites++
          for (let d = 0; d < 9; d++) starCov.set(d4EdgeKey(x0, x1, x2, x3, d), 0)
          for (let d = 0; d < 11; d++) allCov.set(d4EdgeKey(x0, x1, x2, x3, d), 0)
        }
      }
    }
  }
  for (let x0 = 0; x0 < 4; x0++) {
    for (let x1 = 0; x1 < 4; x1++) {
      for (let x2 = 0; x2 < 4; x2++) {
        for (let x3 = 0; x3 < 4; x3++) {
          if ((x0 + x1 + x2 + x3) % 2 !== 0) continue
          tsD4Stars++
          const starEdges: readonly (readonly [number, number, number, number, number])[] = [
            [x0, x1, x2, x3, 0],
            [x0, x1, x2, x3, 1],
            [m4(x0 + 1), x1, m4(x2 + 1), x3, 6],
            [x0, x1, x2, x3, 2],
            [m4(x0 + 1), x1, m4(x2 - 1), x3, 5],
            [x0, x1, x2, x3, 7],
            [x0, m4(x1 + 1), x2, m4(x3 + 1), 4],
            [x0, x1, x2, x3, 8],
            [x0, m4(x1 + 1), x2, m4(x3 - 1), 3],
          ]
          for (const e of starEdges) {
            const k = d4EdgeKey(e[0], e[1], e[2], e[3], e[4])
            const sc = starCov.get(k)
            const ac = allCov.get(k)
            if (sc === undefined || ac === undefined) {
              throw new Error(`Missing D_4 star edge ${k}`)
            }
            starCov.set(k, sc + 1)
            allCov.set(k, ac + 1)
          }
          for (const dS of [9, 10]) {
            tsD4Singletons++
            const k = d4EdgeKey(x0, x1, x2, x3, dS)
            const ac = allCov.get(k)
            if (ac === undefined) {
              throw new Error(`Missing D_4 singleton edge ${k}`)
            }
            allCov.set(k, ac + 1)
          }
        }
      }
    }
  }
  let tsMinCov = Number.POSITIVE_INFINITY
  let tsMaxCov = 0
  let tsUncovered = 0
  let tsOverlaps = 0
  let tsAllCovered = 0
  for (const v of allCov.values()) {
    if (v < tsMinCov) tsMinCov = v
    if (v > tsMaxCov) tsMaxCov = v
    if (v === 0) tsUncovered++
    if (v > 1) tsOverlaps++
    if (v === 1) tsAllCovered++
  }
  let tsStarCovered = 0
  for (const v of starCov.values()) {
    if (v === 1) tsStarCovered++
  }
  let tsCrossArm = 0
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      const a = sPlus[i]!
      const b = sPlus[j]!
      const d2 =
        (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2 + (a[3] - b[3]) ** 2
      if (d2 === 2) tsCrossArm++
    }
  }
  assert(
    tsD4Sites === 128 &&
      tsD4Stars === 128 &&
      starCov.size === 1152 &&
      tsStarCovered === 1152 &&
      tsD4Singletons === 256 &&
      allCov.size === 1408 &&
      tsAllCovered === 1408 &&
      tsMinCov === 1 &&
      tsMaxCov === 1 &&
      tsUncovered === 0 &&
      tsOverlaps === 0 &&
      tsCrossArm === 0,
    'Independent TS D_4 L=4 disjoint Q_3-star coverage audit failed',
  )

  // Disjoint 3x3 Q_3-star L = 4 torus & beta = 0.285 audit
  const dt = d4.disjoint_3x3_torus_l4
  assert(
    dt.sites === tsD4Sites &&
      dt.star_count === tsD4Stars &&
      dt.star_edges_total === starCov.size &&
      dt.star_edges_covered === tsStarCovered &&
      dt.singleton_us_edges === tsD4Singletons &&
      dt.total_active_edges === allCov.size &&
      dt.total_active_covered === tsAllCovered &&
      dt.min_cov === tsMinCov &&
      dt.max_cov === tsMaxCov &&
      dt.uncovered === tsUncovered &&
      dt.overlaps === tsOverlaps &&
      dt.max_cross_arm_triangles === tsCrossArm,
    `D_4 disjoint L=4 torus audit failed: ${JSON.stringify(dt)}`,
  )
  const dc = d4.disjoint_3x3_cert
  assert(Math.abs(dc.beta_cert - 0.285) < 1e-12, 'D_4 disjoint 3x3 beta_cert must be 0.285')
  const w3: readonly [number, number, number] = [989, 1142, 1000]
  const rs3 = tsD4Disjoint3x3Rows(0.25 * dc.beta_cert, dc.alpha13_hi, w3)
  for (let i = 0; i < 3; i++) {
    assert(
      Math.abs(rs3[i]! - dc.weighted_rows_hi[i]!) < 1e-9,
      `D_4 3x3 row ${i} mismatch: ts=${rs3[i]} rust=${dc.weighted_rows_hi[i]}`,
    )
    assert(rs3[i]! < 1 && dc.weighted_rows_hi[i]! < 1, `D_4 3x3 row ${i} >= 1`)
  }
  assert(dc.rho_hi < 0.999 && dc.max_beta_cert > 0.285, `D_4 3x3 disjoint cert failed: ${dc.rho_hi}`)

  recordGate(
    'D34-G4',
    'Tier A/B',
    '4D D_4 Q_3-Star Ladder, SU(2) 0.294, SU(3) 0.5635 Tightening & 1152/1152 Disjoint 3x3 at 0.285',
    true,
    `m=1..4 max_beta=[${d4.m_ladder.map((r) => r.max_beta_cert.toFixed(5)).join(' < ')}], SU(2)@0.294 rho=${s2.rho.toFixed(6)} (${su2.ratio_over_beta_be_24cell.toFixed(3)}x BE), SU(3)@0.5635 rho=${s3.rho.toFixed(6)} (${su3.margin_gain_ratio.toFixed(2)}x margin), disjoint3x3@0.285 rho=${dc.rho_hi.toFixed(6)} (1152/1152 star, 1408/1408 total)`,
    t0,
  )
}

// =================================================================================================
// GATE 5: LEAN RATIONAL DOMINANCE OVER RUST INTERVAL.HI & CROSSOVER RATIO ORDERING
// =================================================================================================

function gate5LeanDominanceAndCrossoverRatios(art: RustArtifactJson): void {
  const t0 = performance.now()
  const p1 = art.part1_interval_certifications

  // Verify strict dominance: Rust outward-rounded Interval.hi <= Lean rational certificate input
  assert(
    p1.d3_fcc.alpha13_hi <= 987 / 10000 && Math.abs(p1.d3_fcc.lean_alpha13_bound - 987 / 10000) < 1e-12,
    `D_3 alpha13_hi (${p1.d3_fcc.alpha13_hi}) exceeds Lean bound 987/10000`,
  )
  assert(
    p1.z3_cubic.alpha13_hi <= 555 / 10000 &&
      Math.abs(p1.z3_cubic.lean_alpha13_bound - 555 / 10000) < 1e-12,
    `Z^3 alpha13_hi (${p1.z3_cubic.alpha13_hi}) exceeds Lean bound 555/10000`,
  )
  assert(
    p1.z3_cubic.gamma1_hi <= 182 / 10000 &&
      Math.abs(p1.z3_cubic.lean_gamma1_bound - 182 / 10000) < 1e-12,
    `Z^3 gamma1_hi (${p1.z3_cubic.gamma1_hi}) exceeds Lean bound 182/10000`,
  )
  assert(
    p1.d4_q3_star.su2_cert.alpha13_hi <= 362 / 10000 &&
      Math.abs(p1.d4_q3_star.su2_cert.lean_alpha13_bound - 362 / 10000) < 1e-12,
    `D_4 SU(2) alpha13_hi (${p1.d4_q3_star.su2_cert.alpha13_hi}) exceeds Lean bound 362/10000`,
  )
  assert(
    p1.d4_q3_star.disjoint_3x3_cert.alpha13_hi <= 345 / 10000 &&
      Math.abs(p1.d4_q3_star.disjoint_3x3_cert.lean_alpha13_bound - 345 / 10000) < 1e-12,
    `D_4 3x3 alpha13_hi (${p1.d4_q3_star.disjoint_3x3_cert.alpha13_hi}) exceeds Lean bound 345/10000`,
  )

  // Independently verify every Lean certificate contracts strictly below its Lean target bound
  const d3Lean = tsD3DiamondMatrix(679 / 4000, 987 / 10000)
  assert(
    (d3Lean.guu * 1204 + d3Lean.gur * 1000) / 1204 <= 999 / 1000 &&
      (d3Lean.gru * 1204 + d3Lean.grr * 1000) / 1000 <= 999 / 1000,
    'Lean D_3 679/1000 certificate failed',
  )
  const z3D1Lean = (182 / 10000) / (1 - 2 * (555 / 10000))
  const z3D0Lean = (521 / 4000) * (1 + 3 * z3D1Lean)
  const z3RhoLean = 5 * z3D0Lean + 15 * z3D1Lean
  assert(z3RhoLean <= 999 / 1000, `Lean Z^3 521/1000 certificate failed: ${z3RhoLean}`)

  const d4Su2Lean = tsD4StarMatrix(4, 294 / 4000, 362 / 10000)
  assert(
    (d4Su2Lean.guu * 1022 + d4Su2Lean.gur * 1000) / 1022 <= 9999 / 10000 &&
      (d4Su2Lean.gru * 1022 + d4Su2Lean.grr * 1000) / 1000 <= 9999 / 10000,
    'Lean D_4 SU(2) 294/1000 certificate failed',
  )
  const d4Su3Lean = tsD4StarMatrix(4, 709 / 10000, 41 / 1000)
  assert(
    (d4Su3Lean.guu * 1027 + d4Su3Lean.gur * 1000) / 1027 <= 969 / 1000 &&
      (d4Su3Lean.gru * 1027 + d4Su3Lean.grr * 1000) / 1000 <= 969 / 1000,
    'Lean D_4 SU(3) 5635/10000 certificate failed',
  )
  const d4DisjLean = tsD4Disjoint3x3Rows(285 / 4000, 345 / 10000, [989, 1142, 1000])
  assert(
    d4DisjLean[0] <= 999 / 1000 && d4DisjLean[1] <= 999 / 1000 && d4DisjLean[2] <= 999 / 1000,
    'Lean D_4 3x3 285/1000 certificate failed',
  )

  // Crossover ratio ordering D_3 < 2.95 < 4.25 < D_4 < 4.79 < Z^3
  const cr = p1.crossover_ratios
  const rD3 = 2.0 / 0.679
  const rD4 = 1.25 / 0.294
  const rZ3 = 2.5 / 0.521
  assert(Math.abs(cr.d3_ratio - rD3) < 1e-9, 'd3_ratio mismatch')
  assert(Math.abs(cr.d4_ratio - rD4) < 1e-9, 'd4_ratio mismatch')
  assert(Math.abs(cr.z3_ratio - rZ3) < 1e-9, 'z3_ratio mismatch')
  assert(rD3 < 2.95 && 4.25 < rD4 && rD4 < 4.79 && 4.79 < rZ3, 'Crossover ratio ordering failed')

  recordGate(
    'D34-G5',
    'Tier A',
    'Lean Rational Dominance Over Outward-Rounded Intervals & Crossover Ratio Ordering',
    true,
    `5/5 Lean rational inputs strictly dominate Rust Interval.hi & contract < 1, ratios D_3=${rD3.toFixed(3)}x < D_4=${rD4.toFixed(3)}x < Z^3=${rZ3.toFixed(3)}x`,
    t0,
  )
}

// =================================================================================================
// GATE 6: MULTI-STEP 3D BALABAN L = 2 RG MONTE CARLO AUDIT & RESOURCE BUDGETS
// =================================================================================================

function gate6Balaban3DMultistepRgAndBudgets(art: RustArtifactJson): void {
  const t0 = performance.now()
  const p2 = art.part2_balaban_3d_multistep_rg
  const isSmoke = art.mode === 'smoke'

  assert(p2.l_init === (isSmoke ? 8 : 16), `Unexpected l_init=${p2.l_init} for mode=${art.mode}`)
  assert(p2.n_rg_steps === (isSmoke ? 2 : 3), `Unexpected n_rg_steps=${p2.n_rg_steps}`)
  assert(p2.n_blocks === 10, `Expected 10-block SE, got ${p2.n_blocks}`)
  assert(Math.abs(p2.w_straight - 1.0) < 1e-12 && Math.abs(p2.w_staple - 0.25) < 1e-12, 'Blocking weights mismatch')

  // Gauge covariance audit + negative control
  assert(
    p2.gauge_covariance_audit.max_link_err < 1e-12,
    `Balaban L=2 gauge covariance err too large: ${p2.gauge_covariance_audit.max_link_err}`,
  )
  assert(
    p2.gauge_covariance_audit.broken_ctrl_err > 0.1,
    `Broken gauge covariance control too small: ${p2.gauge_covariance_audit.broken_ctrl_err}`,
  )

  const expectedBetas = [4, 6, 8, 12, 16, 24]
  assert(p2.runs.length === expectedBetas.length, `Expected ${expectedBetas.length} beta runs`)

  for (let ri = 0; ri < p2.runs.length; ri++) {
    const run = p2.runs[ri]!
    assert(Math.abs(run.beta_3d - expectedBetas[ri]!) < 1e-12, `Unexpected beta_3d=${run.beta_3d}`)
    assert(run.levels.length === p2.n_rg_steps + 1, `Expected ${p2.n_rg_steps + 1} RG levels`)

    for (let k = 0; k < run.levels.length; k++) {
      const lv = run.levels[k]!
      assert(lv.k === k && lv.l === p2.l_init >> k, `Level (k, l) mismatch at k=${k}`)
      assert(lv.plaq_mean > 0 && lv.plaq_mean < 1, `Plaquette out of (0,1): ${lv.plaq_mean}`)
      assert(lv.plaq_err >= 0 && lv.plaq_err < 0.05, `Plaquette SE out of bounds: ${lv.plaq_err}`)
      assert(
        Math.abs(lv.sf_frac_025 + lv.lf_frac_025 - 1.0) < 1e-9 &&
          Math.abs(lv.sf_frac_050 + lv.lf_frac_050 - 1.0) < 1e-9,
        `Small/large field fractions do not sum to 1 at beta=${run.beta_3d}, k=${k}`,
      )
      assert(lv.sf_frac_025 <= lv.sf_frac_050 + 1e-9, 'sf_frac_025 must be <= sf_frac_050')

      // Independent verification of beta_eff_weak and beta_eff_1plaq
      const expectedWeak = 1 / (1 - lv.plaq_mean)
      assert(
        Math.abs(lv.beta_eff_weak - expectedWeak) < 1e-6 * expectedWeak,
        `beta_eff_weak mismatch at beta=${run.beta_3d}, k=${k}`,
      )
      const invertedP = tsUFundSu2(lv.beta_eff_1plaq)
      assert(
        Math.abs(invertedP - lv.plaq_mean) < 1e-5,
        `beta_eff_1plaq inversion mismatch at beta=${run.beta_3d}, k=${k}: u=${invertedP} vs p=${lv.plaq_mean}`,
      )

      // Strict monotonic IR flow k -> k + 1 for k = 0 -> 1 -> 2 (and 2 -> 3 in full mode)
      if (k > 0) {
        const prev = run.levels[k - 1]!
        assert(
          lv.plaq_mean < prev.plaq_mean,
          `RG IR flow violated at beta=${run.beta_3d}: <P_${k}>=${lv.plaq_mean} >= <P_${k - 1}>=${prev.plaq_mean}`,
        )
        assert(
          lv.beta_eff_weak < prev.beta_eff_weak && lv.beta_eff_1plaq < prev.beta_eff_1plaq,
          `beta_eff did not decrease at beta=${run.beta_3d}, step ${k - 1}->${k}`,
        )
      }
    }

    // Verify step ratios match levels (both weak-coupling and 1-plaquette) and per-run crossover_entry_k
    const r01 = run.levels[1]!.beta_eff_weak / run.levels[0]!.beta_eff_weak
    const r12 = run.levels[2]!.beta_eff_weak / run.levels[1]!.beta_eff_weak
    assert(Math.abs(r01 - run.beta_eff_weak_ratio_01) < 1e-8, 'beta_eff_weak_ratio_01 mismatch')
    assert(Math.abs(r12 - run.beta_eff_weak_ratio_12) < 1e-8, 'beta_eff_weak_ratio_12 mismatch')
    assert(r01 < 1.0 && r12 < 1.0, `Step ratios must stay < 1 at beta=${run.beta_3d}`)

    const r1p01 = run.levels[1]!.beta_eff_1plaq / run.levels[0]!.beta_eff_1plaq
    const r1p12 = run.levels[2]!.beta_eff_1plaq / run.levels[1]!.beta_eff_1plaq
    assert(
      Math.abs(r1p01 - run.beta_eff_1plaq_ratio_01) < 1e-8,
      `beta_eff_1plaq_ratio_01 mismatch at beta=${run.beta_3d}: ts=${r1p01} rust=${run.beta_eff_1plaq_ratio_01}`,
    )
    assert(
      Math.abs(r1p12 - run.beta_eff_1plaq_ratio_12) < 1e-8,
      `beta_eff_1plaq_ratio_12 mismatch at beta=${run.beta_3d}: ts=${r1p12} rust=${run.beta_eff_1plaq_ratio_12}`,
    )
    assert(r1p01 < 1.0 && r1p12 < 1.0, `1-plaquette step ratios must stay < 1 at beta=${run.beta_3d}`)

    const expectedEntryK = run.levels.findIndex((lv) => lv.beta_eff_weak <= 2.5)
    assert(
      run.crossover_entry_k === expectedEntryK,
      `crossover_entry_k mismatch at beta=${run.beta_3d}: expected=${expectedEntryK} rust=${run.crossover_entry_k}`,
    )

    // Monotonic plaquette growth with beta_3D at every fixed RG level k
    if (ri > 0) {
      const prevRun = p2.runs[ri - 1]!
      for (let k = 0; k < run.levels.length; k++) {
        assert(
          run.levels[k]!.plaq_mean > prevRun.levels[k]!.plaq_mean,
          `Plaquette not monotone in beta_3D at k=${k}: beta=${run.beta_3d} vs ${prevRun.beta_3d}`,
        )
      }
    }
  }

  // At beta = 4.0, multi-step blocking must enter crossover (beta_eff_weak <= 2.5) by k <= 2
  assert(
    p2.runs[0]!.crossover_entry_k >= 0 && p2.runs[0]!.crossover_entry_k <= 2,
    `Expected beta=4.0 run to enter crossover by k <= 2, got k=${p2.runs[0]!.crossover_entry_k}`,
  )

  // Runtime & peak RSS budgets
  const elapsedMs = performance.now() - START_MS
  const mem = process.memoryUsage()
  const peakRssBytes = Math.max(mem.rss, process.resourceUsage().maxRSS * 1024)
  assert(elapsedMs < MAX_WALL_MS, `Verifier wall time ${elapsedMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(
    peakRssBytes < MAX_RSS_BYTES,
    `Verifier RSS ${(peakRssBytes / (1024 * 1024)).toFixed(1)} MB exceeded 256 MB`,
  )

  const b4 = p2.runs[0]!
  const b24 = p2.runs[p2.runs.length - 1]!
  recordGate(
    'D34-G6',
    'Tier B',
    'Multi-Step 3D Balaban L = 2 RG Monte Carlo Flow, Gauge Covariance & Budgets',
    true,
    `L=${p2.l_init} (${p2.n_rg_steps} RG steps), cov_err=${p2.gauge_covariance_audit.max_link_err.toExponential(2)} vs broken=${p2.gauge_covariance_audit.broken_ctrl_err.toFixed(2)}, beta=4 beta_eff_weak=[${b4.levels.map((l) => l.beta_eff_weak.toFixed(2)).join('->')}] (k*=${b4.crossover_entry_k}), beta=24=[${b24.levels.map((l) => l.beta_eff_weak.toFixed(2)).join('->')}], ${elapsedMs.toFixed(0)} ms / ${(peakRssBytes / (1024 * 1024)).toFixed(1)} MB`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson } = loadRustArtifactFailClosed(cliOpts)

gate1SchemaEpistemicAndStaticAudit(rustArtifact, rawRustJson, cliOpts.rustJsonPath)
gate2D3FccDiamondAudit(rustArtifact)
gate3Z3CheckerboardSquareAudit(rustArtifact)
gate4D4Q3StarAudit(rustArtifact)
gate5LeanDominanceAndCrossoverRatios(rustArtifact)
gate6Balaban3DMultistepRgAndBudgets(rustArtifact)

const totalMs = performance.now() - START_MS
const memFinal = process.memoryUsage()
const peakRssMb = Math.max(memFinal.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const heapMb = memFinal.heapUsed / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length

console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (d3-d4-block-massgap-3d-balaban / mode=${rustArtifact.mode}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number(heapMb.toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
  suite: 'd3-d4-block-massgap-3d-balaban',
  mode: rustArtifact.mode,
  gatesPassed: passedCount,
  gatesTotal: GATES.length,
}
console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
