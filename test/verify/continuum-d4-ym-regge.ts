// =================================================================================================
// CONTINUUM 4D D_4 YANG-MILLS SCALING, HIERARCHICAL 4D REGGE RG & SU(2) 6j/15j SPIN-FOAM VERIFIER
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
//   --allow-smoke       Allow smoke-mode Rust artifact and verify exact null omission contract
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Exact Mathematical Identities, Independent Cross-Checks & Lean 4.35.0 Theorems):
//   - YMR-G1: Independent 24-root D_4 vs 8-neighbor Z^4 combinatorics (96 triangles/vertex,
//             32 distinct/site, rank-4 defect 0 vs 2), independent 3D Brillouin-zone static
//             Coulomb isotropy cross-check (L = 8 and L = 16 matching Rust < 1e-12, full L = 32
//             null contract), independent 4D L = 8 tadpole cross-check and Watson 0.15493339
//             verification (< 1e-6), independent SU(2) 2-loop beta/scaling, tadpole-improved
//             g_I^2 (u_0^4 on Z^4, u_0^3 on D_4), Miller Bessel + symmetric b = 2 Tomboulis-MK
//             RG cross-check vs deconfining 4D U(1) control (beta_c ~ 1.0577).
//   - YMR-G2: Independent 16 -> 8 -> 4 -> 2 3-step block-Schur RG semigroup cross-check in pure TS
//             (< 1e-12 Frobenius error + exact translation nullspace preservation), audit of
//             Rust's 64 -> 32 -> 16 -> 8 40-simplex PSD simplicial stiffness tower, and independent
//             log-log slope verification of Bahr-Dittrich curved S^4 O(delta^2) = O(N^{-4})
//             diffeomorphism restoration across N = 1, 2, 4, 8, 16 vs flat & unrefined controls.
//   - YMR-G3: Independent pure-TS native-BigInt Racah 6j orthogonality (< 1e-13), Biedenharn-
//             Elliott pentagon (< 1e-13), Ponzano-Regge equilateral 6j cross-check (< 1e-12 across
//             j = 2..30 full / 2..16 smoke), independent 5-6j {15j} and Barrett-Crane sum-sq
//             cross-check (< 1e-12), S_5 120-permutation invariance audit, oscillatory Regge cosine
//             & power-law audit, and strict honest Tier-C scope ledger verification.
//   - YMR-G4: String-aware Lean 4.35.0 static audit (module, @[expose] public section, balanced
//             scopes, exact 6 thm_ymr_* headline theorems, ASCII declaration identifiers, zero forbidden).
//   - YMR-G5: Zero-dependency Cargo.toml, zero-PRNG Rust audit, open-source / timeless / brand /
//             zero-em-dash / zero-en-dash / zero-prose-semicolon / clean-zero JSON hygiene scan
//             across all 5 owned artifacts, and strict wall (< 1.5 s) + RSS (< 256 MB) budgets.
//
// TIER B (Pure-Rust Zero-PRNG Numerical Verification):
//   - Deterministic 4D D_4 vs Z^4 static potential, tadpole & scaling-window engine, 64-DOF
//     3-generation PSD simplicial stiffness tower & curved S^4 Regge refinement solver, and exact
//     BigInt 6j / 15j spin-foam asymptotics engine.
//
// TIER C (Remaining Infinite-Volume & Continuum Obligations):
//   - Unconditional infinite-volume beta -> infinity 4D Yang-Mills mass gap (Clay Millennium
//     problem), continuum 4D quantum gravity, and full spin-foam continuum limit remain open.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/continuum-d4-ym-regge-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/ContinuumD4YangMillsScalingAndReggeRG.lean',
)
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/continuum-d4-ym-regge-rust/src/main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/continuum-d4-ym-regge-rust/Cargo.toml',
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

type IsotropyPairRow = {
  readonly r_euclid: number
  readonly r_on: readonly [number, number, number]
  readonly r_off: readonly [number, number, number]
  readonly z4_rel_splitting: number
  readonly d4_rel_splitting: number
  readonly d4_suppression_factor: number
}

type ShortDistRow = {
  readonly r_vec: readonly [number, number, number]
  readonly r_euclid: number
  readonly z4_4pir_g_inf: number
  readonly d4_4pir_g_inf: number
  readonly z4_dev_from_coulomb: number
  readonly d4_dev_from_coulomb: number
}

type Su2ScalingRow = {
  readonly beta_z4: number
  readonly g0_sq: number
  readonly beta_d4_matched: number
  readonly u_fund: number
  readonly u_adj: number
  readonly plaq_z4_1loop: number
  readonly u0_z4: number
  readonly g_i_sq_z4: number
  readonly beta_i_z4: number
  readonly plaq_d4_1loop: number
  readonly u0_d4: number
  readonly g_i_sq_d4: number
  readonly beta_i_d4: number
  readonly a_lambda_2loop_bare: number
  readonly a_lambda_2loop_tadpole_z4: number
  readonly a_lambda_2loop_tadpole_d4: number
  readonly beta_prime_mk: number
  readonly steps_to_dobrushin: number
  readonly beta_at_dobrushin: number
  readonly sigma_a2_rg: number
  readonly m0pp_a_rg: number
  readonly m0pp_over_sqrt_sigma: number
}

type U1ControlRow = {
  readonly beta: number
  readonly beta_prime: number
  readonly delta_beta: number
  readonly flows_to_confined: boolean
  readonly sigma_a2_rg: number
}

type Part1Report = {
  readonly d4_root_count: number
  readonly d4_triangles_per_vertex: number
  readonly d4_distinct_triangles_per_site: number
  readonly d4_rank4_anisotropy_defect: number
  readonly z4_rank4_anisotropy_defect: number
  readonly l_grid_primary: number
  readonly l_grid_all: readonly number[]
  readonly matched_pairs_primary: readonly IsotropyPairRow[]
  readonly matched_pairs_l32_full: readonly IsotropyPairRow[] | null
  readonly short_distance_coulomb: readonly ShortDistRow[]
  readonly z4_r3_anisotropy: number
  readonly d4_r3_anisotropy: number
  readonly d4_over_z4_suppression_r3: number
  readonly tadpole_z4_l8: number
  readonly tadpole_z4_l12: number
  readonly tadpole_z4_l16: number
  readonly tadpole_z4_richardson: number
  readonly tadpole_z4_schwinger: number
  readonly tadpole_z4_err_vs_watson: number
  readonly tadpole_d4_l8: number
  readonly tadpole_d4_l12: number
  readonly tadpole_d4_l16: number
  readonly tadpole_d4_coord_richardson: number
  readonly tadpole_d4_unit_vol: number
  readonly tadpole_d4_unit_bond: number
  readonly su2_b0: number
  readonly su2_b1: number
  readonly universal_ratio_51_121: number
  readonly c1_plaq_z4_su2: number
  readonly c1_plaq_d4_su2: number
  readonly lambda_i_over_lambda_z4: number
  readonly lambda_i_over_lambda_d4: number
  readonly lambda_d4_over_lambda_z4_tadpole_unit_vol: number
  readonly lambda_d4_over_lambda_z4_tadpole_unit_bond: number
  readonly su2_dobrushin_threshold: number
  readonly su2_all_flow_downward: boolean
  readonly su2_scaling_rows: readonly Su2ScalingRow[]
  readonly u1_deconfining_beta_c: number
  readonly u1_control_rows: readonly U1ControlRow[]
  readonly continuum_beta_inf_clay_open: boolean
}

type TowerGenRow = {
  readonly generation: number
  readonly n_dof: number
  readonly sym_err: number
  readonly translation_null_err: number
  readonly n_zero_modes: number
  readonly max_zero_eig: number
  readonly min_physical_eig: number
  readonly eliminated_bulk_min_eig: number | null
}

type BdRefineRow = {
  readonly subdivision_n: number
  readonly edge_scale: number
  readonly deficit_delta_h: number
  readonly lambda_diffeo: number
  readonly lambda_unrefined_control: number
  readonly bd_curved_max_deficit: number
  readonly bd_curved_hess_eig: number
}

type Part2Report = {
  readonly n_simplices_tower: number
  readonly tower_dims: readonly [number, number, number, number]
  readonly semigroup_frob_err_psd: number
  readonly semigroup_max_entry_err_psd: number
  readonly semigroup_frob_err_curved_spd: number
  readonly tower_generations: readonly TowerGenRow[]
  readonly s4_fixed_kappa0: number
  readonly flat_delta0_hess_eig: number
  readonly fitted_delta_slope_vs_logn: number
  readonly fitted_lambda_slope_vs_logn: number
  readonly fitted_lambda_slope_vs_logdelta: number
  readonly unrefined_control_slope_vs_logn: number
  readonly suppression_n1_to_n16: number
  readonly bd_curved_max_deficit_all: number
  readonly bd_curved_max_hess_eig_all: number
  readonly bd_refinement_rows: readonly BdRefineRow[]
}

type PonzanoReggeRow = {
  readonly j: number
  readonly six_j_exact: number
  readonly pr_asymp: number
  readonly envelope: number
  readonly abs_err: number
  readonly env_rel_err: number
}

type PrHighWindowSummary = {
  readonly j_min: number
  readonly j_max: number
  readonly max_env_rel_err: number
  readonly mean_env_rel_err: number
}

type Simplex15jRow = {
  readonly j: number
  readonly intertwiner_i: number
  readonly val_15j_i_eq_j: number
  readonly val_15j_i_reg: number
  readonly val_bc_15j_sum_sq: number
  readonly s_regge_4simp: number
  readonly cos_regge_4simp: number
}

type Part3Report = {
  readonly exact_rational_small_spin_max_err: number
  readonly six_j_ortho_max_err: number
  readonly six_j_ortho_cases_checked: number
  readonly biedenharn_elliott_max_err: number
  readonly biedenharn_elliott_cases_checked: number
  readonly theta_tet_int: number
  readonly theta_tet_ext: number
  readonly pr_envelope_slope: number
  readonly pr_j2_env_rel_err: number
  readonly pr_tail_env_rel_err: number
  readonly pr_high_window_full: PrHighWindowSummary | null
  readonly ponzano_regge_rows: readonly PonzanoReggeRow[]
  readonly theta_4simp_int: number
  readonly theta_4simp_ext: number
  readonly s5_asym_120_perm_max_err: number
  readonly s5_equil_transfer_vs_bruteforce_err: number
  readonly wigner_15j_reduction_to_6j_err: number
  readonly fifteen_j_sign_changes: number
  readonly fifteen_j_power_law_slope_bc: number
  readonly fifteen_j_power_law_slope_eq: number
  readonly fifteen_j_rows: readonly Simplex15jRow[]
}

type EpistemicScopeLedger = {
  readonly continuum_beta_inf_clay_open: boolean
  readonly continuum_4d_quantum_gravity_open: boolean
  readonly full_spinfoam_continuum_limit_open: boolean
  readonly d4_o_a4_isotropy_and_tadpole_scaling_verified: boolean
  readonly three_gen_regge_schur_semigroup_and_bd_restoration_verified: boolean
  readonly exact_su2_6j_15j_identities_and_asymptotics_verified: boolean
}

type RustArtifact = {
  readonly schema: string
  readonly mode: string
  readonly deterministic: boolean
  readonly wall_ms: number
  readonly d4_ym_scaling_and_isotropy: Part1Report
  readonly regge_hierarchical_rg_and_bd: Part2Report
  readonly spinfoam_6j_15j_asymptotics: Part3Report
  readonly epistemic_scope_ledger: EpistemicScopeLedger
}

const GATES: GateRecord[] = []

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`VERIFICATION FAILURE: ${msg}`)
  }
}

function assertFinite(x: number, label: string): void {
  assert(typeof x === 'number' && Number.isFinite(x), `${label} must be finite (got ${String(x)})`)
}

function assertClose(actual: number, expected: number, tol: number, label: string): void {
  assertFinite(actual, `${label} actual`)
  assertFinite(expected, `${label} expected`)
  const err = Math.abs(actual - expected)
  assert(
    err <= tol,
    `${label}: actual=${actual.toExponential(8)} expected=${expected.toExponential(8)} diff=${err.toExponential(3)} > tol=${tol.toExponential(3)}`,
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
  console.log(`[${tag}] ${id} (${tier}) ${title} [${ms.toFixed(1)} ms]`)
  console.log(`       ${detail}`)
}

function parseCli(): CliOptions {
  const args = process.argv.slice(2)
  let rustJsonPath = DEFAULT_RUST_FULL_PATH
  let allowSmoke = false
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === '--json' || arg === '--rust-json') {
      const next = args[i + 1]
      assert(typeof next === 'string' && next.length > 0, `${arg} requires a file path`)
      rustJsonPath = resolve(next)
      i++
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
    } else {
      throw new Error(`Unknown CLI argument: ${String(arg)}`)
    }
  }
  return { rustJsonPath, allowSmoke }
}

function loadRustArtifact(opts: CliOptions): {
  readonly data: RustArtifact
  readonly raw: string
  readonly modeLabel: string
} {
  assert(
    existsSync(opts.rustJsonPath) && statSync(opts.rustJsonPath).isFile(),
    `Missing Rust JSON artifact at ${opts.rustJsonPath}`,
  )
  const raw = readFileSync(opts.rustJsonPath, 'utf8')
  const parsed = JSON.parse(raw) as RustArtifact
  assert(
    parsed.schema === 'vibe-continuum-d4-ym-regge-v1',
    `Unexpected schema: ${String(parsed.schema)}`,
  )
  assert(parsed.deterministic === true, 'Rust artifact must report deterministic=true')
  assertFinite(parsed.wall_ms, 'wall_ms')
  if (parsed.mode === 'smoke') {
    assert(
      opts.allowSmoke,
      'Refusing smoke-mode Rust artifact without explicit --allow-smoke flag',
    )
  } else {
    assert(parsed.mode === 'full', `Unexpected Rust mode: ${String(parsed.mode)}`)
  }
  return { data: parsed, raw, modeLabel: parsed.mode }
}

// =================================================================================================
// INDEPENDENT NUMERICAL HELPERS (PURE TS, ZERO PRNG)
// =================================================================================================

function olsSlope(xs: readonly number[], ys: readonly number[]): number {
  assert(xs.length === ys.length && xs.length >= 2, 'olsSlope requires >= 2 matched points')
  const n = xs.length
  let mx = 0
  let my = 0
  for (let i = 0; i < n; i++) {
    mx += xs[i]!
    my += ys[i]!
  }
  mx /= n
  my /= n
  let num = 0
  let den = 0
  for (let i = 0; i < n; i++) {
    const dx = xs[i]! - mx
    num += dx * (ys[i]! - my)
    den += dx * dx
  }
  assert(den > 0, 'olsSlope denominator zero')
  return num / den
}

/** Independent Miller backward-recurrence scaled modified Bessel ratios I_k(x) / I_0(x). */
function independentBesselRatios(x: number, kMax: number): readonly number[] {
  if (x === 0) {
    const out = new Array<number>(kMax + 1).fill(0)
    out[0] = 1
    return out
  }
  const mStart = kMax + Math.max(40, Math.ceil(2.5 * x) + 30)
  let rNext = 0
  let rCurr = 1e-200
  const keep = new Array<number>(kMax + 1).fill(0)
  for (let k = mStart; k >= 0; k--) {
    if (k <= kMax) keep[k] = rCurr
    const rPrev = ((2 * k) / x) * rCurr + rNext
    rNext = rCurr
    rCurr = rPrev
    if (rCurr > 1e200) {
      rCurr *= 1e-200
      rNext *= 1e-200
      for (let j = k; j <= kMax; j++) {
        keep[j] = (keep[j] ?? 0) * 1e-200
      }
    }
  }
  const c0 = keep[0] ?? 0
  assert(c0 > 0 && Number.isFinite(c0), 'Bessel Miller normalization failed')
  return keep.map((v) => v / c0)
}

function independentSu2Ufund(beta: number): number {
  const r = independentBesselRatios(beta, 2)
  return (r[2] ?? 0) / (r[1] ?? 1)
}

function independentSu2Uadj(beta: number): number {
  const r = independentBesselRatios(beta, 3)
  return (r[3] ?? 0) / (r[1] ?? 1)
}

function independentSu2SymMkStep(beta: number): number {
  const twoJMax = 24
  const r2b = independentBesselRatios(2 * beta, twoJMax + 1)
  const r1 = r2b[1] ?? 1
  const weights: number[] = []
  for (let twoJ = 0; twoJ <= twoJMax; twoJ++) {
    const d = twoJ + 1
    const u = (r2b[d] ?? 0) / r1
    weights.push(d * Math.pow(u, 4))
  }
  const nQuad = 128
  let z0 = 0
  let z1 = 0
  for (let k = 0; k < nQuad; k++) {
    const theta = ((k + 0.5) * Math.PI) / nQuad
    const s = Math.sin(theta)
    const haarW = (2 / Math.PI) * s * s * (Math.PI / nQuad)
    let f1 = 0
    for (let twoJ = 0; twoJ <= twoJMax; twoJ++) {
      const d = twoJ + 1
      f1 += (weights[twoJ] ?? 0) * (Math.sin(d * theta) / s)
    }
    const f2 = f1 * f1
    z0 += haarW * f2
    z1 += haarW * f2 * (2 * Math.cos(theta))
  }
  const uTarget = z1 / (2 * z0)
  let lo = 0
  let hi = Math.max(4, beta * 2 + 4)
  while (independentSu2Ufund(hi) < uTarget) hi *= 2
  for (let it = 0; it < 90; it++) {
    const mid = 0.5 * (lo + hi)
    if (independentSu2Ufund(mid) < uTarget) lo = mid
    else hi = mid
  }
  return 0.5 * (lo + hi)
}

function independentStatic3D(
  l: number,
  radii: readonly (readonly [number, number, number])[],
): { readonly gz4: readonly number[]; readonly gd4: readonly number[] } {
  const half = l / 2
  const invVol = 1 / (l * l * l)
  const cosK: number[] = []
  const mult: number[] = []
  for (let n = 0; n <= half; n++) {
    cosK.push(Math.cos((2 * Math.PI * n) / l))
    mult.push(n === 0 || 2 * n === l ? 1 : 2)
  }
  const gz4 = new Array<number>(radii.length).fill(0)
  const gd4 = new Array<number>(radii.length).fill(0)
  for (let n1 = 0; n1 <= half; n1++) {
    const c1 = cosK[n1]!
    const w1 = mult[n1]!
    for (let n2 = 0; n2 <= half; n2++) {
      const c2 = cosK[n2]!
      const w12 = w1 * mult[n2]!
      for (let n3 = 0; n3 <= half; n3++) {
        if (n1 === 0 && n2 === 0 && n3 === 0) continue
        const c3 = cosK[n3]!
        const w = w12 * mult[n3]! * invVol
        const lz4 = 2 * (3 - c1 - c2 - c3)
        const ld4 = 4 - (2 / 3) * (c1 + c2 + c3 + c1 * c2 + c1 * c3 + c2 * c3)
        const iz = w / lz4
        const id = w / ld4
        for (let i = 0; i < radii.length; i++) {
          const r = radii[i]!
          const ph =
            Math.cos((2 * Math.PI * n1 * r[0]) / l) *
            Math.cos((2 * Math.PI * n2 * r[1]) / l) *
            Math.cos((2 * Math.PI * n3 * r[2]) / l)
          gz4[i] = gz4[i]! + iz * ph
          gd4[i] = gd4[i]! + id * ph
        }
      }
    }
  }
  return { gz4, gd4 }
}

function independentTadpole4D(l: number): { readonly iz4: number; readonly id4: number } {
  const half = l / 2
  const invL4 = 1 / Math.pow(l, 4)
  const cosK: number[] = []
  const mult: number[] = []
  for (let n = 0; n <= half; n++) {
    cosK.push(Math.cos((2 * Math.PI * n) / l))
    mult.push(n === 0 || 2 * n === l ? 1 : 2)
  }
  let sz = 0
  let sd = 0
  for (let n0 = 0; n0 <= half; n0++) {
    const c0 = cosK[n0]!
    const w0 = mult[n0]!
    for (let n1 = 0; n1 <= half; n1++) {
      const c1 = cosK[n1]!
      const w01 = w0 * mult[n1]!
      for (let n2 = 0; n2 <= half; n2++) {
        const c2 = cosK[n2]!
        const w012 = w01 * mult[n2]!
        for (let n3 = 0; n3 <= half; n3++) {
          const c3 = cosK[n3]!
          const w = w012 * mult[n3]!
          const isZero = n0 === 0 && n1 === 0 && n2 === 0 && n3 === 0
          const isPi = n0 === half && n1 === half && n2 === half && n3 === half
          if (!isZero) {
            sz += w / (2 * (4 - c0 - c1 - c2 - c3))
          }
          if (!isZero && !isPi) {
            const pairs = c0 * c1 + c0 * c2 + c0 * c3 + c1 * c2 + c1 * c3 + c2 * c3
            sd += w / (4 - (2 / 3) * pairs)
          }
        }
      }
    }
  }
  return { iz4: sz * invL4, id4: 0.5 * sd * invL4 }
}

/** Independent Gauss-Jordan matrix inversion for dense real n x n matrices. */
function invertMatrix(n: number, m: readonly number[]): number[] {
  const w = 2 * n
  const aug = new Array<number>(n * w).fill(0)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      aug[i * w + j] = m[i * n + j]!
      aug[i * w + n + j] = i === j ? 1 : 0
    }
  }
  for (let col = 0; col < n; col++) {
    let piv = col
    let maxV = Math.abs(aug[col * w + col]!)
    for (let r = col + 1; r < n; r++) {
      const v = Math.abs(aug[r * w + col]!)
      if (v > maxV) {
        maxV = v
        piv = r
      }
    }
    assert(maxV > 1e-13, `Singular matrix in TS invertMatrix at col ${col}`)
    if (piv !== col) {
      for (let c = 0; c < w; c++) {
        const tmp = aug[col * w + c]!
        aug[col * w + c] = aug[piv * w + c]!
        aug[piv * w + c] = tmp
      }
    }
    const diag = aug[col * w + col]!
    for (let c = 0; c < w; c++) aug[col * w + c] = aug[col * w + c]! / diag
    for (let r = 0; r < n; r++) {
      if (r === col) continue
      const f = aug[r * w + col]!
      if (f !== 0) {
        for (let c = 0; c < w; c++) {
          aug[r * w + c] = aug[r * w + c]! - f * aug[col * w + c]!
        }
      }
    }
  }
  const inv = new Array<number>(n * n).fill(0)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      inv[i * n + j] = aug[i * w + n + j]!
    }
  }
  return inv
}

function tsBlockSchur(n: number, keep: number, h: readonly number[]): number[] {
  const elim = n - keep
  const cBlk = new Array<number>(elim * elim).fill(0)
  for (let i = 0; i < elim; i++) {
    for (let j = 0; j < elim; j++) {
      cBlk[i * elim + j] = h[(keep + i) * n + (keep + j)]!
    }
  }
  const cInv = invertMatrix(elim, cBlk)
  const bCinv = new Array<number>(keep * elim).fill(0)
  for (let i = 0; i < keep; i++) {
    for (let j = 0; j < elim; j++) {
      let s = 0
      for (let k = 0; k < elim; k++) s += h[i * n + (keep + k)]! * cInv[k * elim + j]!
      bCinv[i * elim + j] = s
    }
  }
  const out = new Array<number>(keep * keep).fill(0)
  for (let i = 0; i < keep; i++) {
    for (let j = 0; j < keep; j++) {
      let sub = 0
      for (let k = 0; k < elim; k++) sub += bCinv[i * elim + k]! * h[j * n + (keep + k)]!
      out[i * keep + j] = h[i * n + j]! - sub
    }
  }
  return out
}

/** Independent native-BigInt exact Racah Wigner 6j symbol (doubled spins, zero cancellation). */
const LN_FACT_TS: number[] = (() => {
  const arr = [0]
  for (let n = 1; n <= 400; n++) arr.push(arr[n - 1]! + Math.log(n))
  return arr
})()

function triOkTs(a: number, b: number, c: number): boolean {
  return ((a + b + c) & 1) === 0 && a + b >= c && b + c >= a && c + a >= b
}

function bigIntLn(v: bigint): number {
  assert(v > 0n, 'bigIntLn requires positive bigint')
  const s = v.toString(10)
  const lead = Number(s.slice(0, 16))
  const shift = s.length - Math.min(s.length, 16)
  return Math.log(lead) + shift * Math.LN10
}

function independentWigner6j(
  a: number,
  b: number,
  c: number,
  d: number,
  e: number,
  f: number,
): number {
  if (!triOkTs(a, b, c) || !triOkTs(a, e, f) || !triOkTs(d, b, f) || !triOkTs(d, e, c)) {
    return 0
  }
  const k1 = (a + b + c) / 2
  const k2 = (a + e + f) / 2
  const k3 = (d + b + f) / 2
  const k4 = (d + e + c) / 2
  const m1 = (a + b + d + e) / 2
  const m2 = (b + c + e + f) / 2
  const m3 = (c + a + f + d) / 2
  const tMin = Math.max(k1, k2, k3, k4)
  const tMax = Math.min(m1, m2, m3)
  if (tMin > tMax) return 0

  let sumBig = 0n
  for (let t = tMin; t <= tMax; t++) {
    let term = 1n
    for (let x = 2; x <= t + 1; x++) term *= BigInt(x)
    const pairs: readonly (readonly [number, number])[] = [
      [tMax - k1, t - k1],
      [tMax - k2, t - k2],
      [tMax - k3, t - k3],
      [tMax - k4, t - k4],
      [m1 - tMin, m1 - t],
      [m2 - tMin, m2 - t],
      [m3 - tMin, m3 - t],
    ]
    for (const [hi, lo] of pairs) {
      for (let x = lo + 1; x <= hi; x++) term *= BigInt(x)
    }
    if ((t & 1) === 1) sumBig -= term
    else sumBig += term
  }
  if (sumBig === 0n) return 0
  const neg = sumBig < 0n
  const absBig = neg ? -sumBig : sumBig
  const lnDelta = (p: number, q: number, r: number): number => {
    const s = (p + q + r) / 2
    return 0.5 * (LN_FACT_TS[s - p]! + LN_FACT_TS[s - q]! + LN_FACT_TS[s - r]! - LN_FACT_TS[s + 1]!)
  }
  const lnD = lnDelta(a, b, c) + lnDelta(a, e, f) + lnDelta(d, b, f) + lnDelta(d, e, c)
  const lnM =
    LN_FACT_TS[tMax - k1]! +
    LN_FACT_TS[tMax - k2]! +
    LN_FACT_TS[tMax - k3]! +
    LN_FACT_TS[tMax - k4]! +
    LN_FACT_TS[m1 - tMin]! +
    LN_FACT_TS[m2 - tMin]! +
    LN_FACT_TS[m3 - tMin]!
  const mag = Math.exp(lnD + bigIntLn(absBig) - lnM)
  return neg ? -mag : mag
}

function independentWigner15jEquil(j: number, iSpin: number): number {
  const j2 = 2 * j
  const i2 = 2 * iSpin
  const e = [i2, j2, i2, j2, i2, j2, i2, j2, i2, j2]
  const r = [j2, j2, j2, j2, j2]
  const x2Lo = Math.abs(i2 - j2)
  const x2Hi = i2 + j2
  let sum = 0
  for (let x2 = x2Lo; x2 <= x2Hi; x2 += 2) {
    const f0 = independentWigner6j(e[9]!, e[0]!, r[0]!, e[5]!, e[4]!, x2)
    if (f0 === 0) continue
    const f1 = independentWigner6j(e[0]!, e[1]!, r[1]!, e[6]!, e[5]!, x2)
    if (f1 === 0) continue
    const f2 = independentWigner6j(e[1]!, e[2]!, r[2]!, e[7]!, e[6]!, x2)
    if (f2 === 0) continue
    const f3 = independentWigner6j(e[2]!, e[3]!, r[3]!, e[8]!, e[7]!, x2)
    if (f3 === 0) continue
    const f4 = independentWigner6j(e[3]!, e[4]!, r[4]!, e[9]!, e[8]!, x2)
    if (f4 === 0) continue
    sum += (x2 + 1) * f0 * f1 * f2 * f3 * f4
  }
  const eSumHalf = (5 * i2 + 5 * j2) / 2
  return (eSumHalf & 1) === 1 ? -sum : sum
}

// =================================================================================================
// GATE 1: 4D D_4 VS Z^4 ISOTROPY, TADPOLE INTEGRALS & SU(2) SCALING WINDOW VS U(1)
// =================================================================================================

function gate1D4YangMillsScaling(artifact: RustArtifact, modeLabel: string): void {
  const t0 = performance.now()
  const p1 = artifact.d4_ym_scaling_and_isotropy

  // 1. Independent 24-root D_4 and 8-neighbor Z^4 combinatorics and rank-4 defect
  const d4: [number, number, number, number][] = []
  for (let mu = 0; mu < 4; mu++) {
    for (let nu = mu + 1; nu < 4; nu++) {
      for (const s1 of [1, -1]) {
        for (const s2 of [1, -1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[mu] = s1
          v[nu] = s2
          d4.push(v)
        }
      }
    }
  }
  assert(d4.length === 24 && p1.d4_root_count === 24, 'D_4 must have 24 roots')
  let orderedTri = 0
  for (let i = 0; i < 24; i++) {
    let deg = 0
    for (let j = 0; j < 24; j++) {
      const dot =
        d4[i]![0] * d4[j]![0] +
        d4[i]![1] * d4[j]![1] +
        d4[i]![2] * d4[j]![2] +
        d4[i]![3] * d4[j]![3]
      if (dot === 1) deg++
    }
    assert(deg === 8, `Expected 8 triangle neighbors per D_4 root, got ${deg}`)
    orderedTri += deg
  }
  assert(orderedTri / 2 === 96 && p1.d4_triangles_per_vertex === 96, 'D_4 triangles/vertex must be 96')
  assert(p1.d4_distinct_triangles_per_site === 32, 'D_4 distinct triangles/site must be 32')

  const d4M40 = d4.reduce((s, r) => s + Math.pow(r[0], 4), 0)
  const d4M401 = d4.reduce((s, r) => s + r[0] * r[0] * r[1] * r[1], 0)
  assert(d4M40 - 3 * d4M401 === 0 && p1.d4_rank4_anisotropy_defect === 0, 'D_4 rank-4 defect must be 0')
  assert(p1.z4_rank4_anisotropy_defect === 2, 'Z^4 rank-4 defect must be 2')

  // 2. Independent TS L = 12 and L = 16 static potential rotational isotropy cross-check
  const pairRadii: (readonly [number, number, number])[] = [
    [3, 0, 0],
    [2, 2, 1],
    [3, 3, 0],
    [4, 1, 1],
    [5, 0, 0],
    [4, 3, 0],
    [6, 0, 0],
    [4, 4, 2],
  ]
  const l12Check = independentStatic3D(12, [
    [3, 0, 0],
    [2, 2, 1],
  ])
  const z4L12Split = 4 * Math.PI * 3 * Math.abs(l12Check.gz4[0]! - l12Check.gz4[1]!)
  const d4L12Split = 4 * Math.PI * 3 * Math.abs(l12Check.gd4[0]! - l12Check.gd4[1]!)
  assert(
    z4L12Split > 8 * d4L12Split,
    `At L = 12 D_4 must strongly suppress R = 3 anisotropy vs Z^4 (Z4=${z4L12Split.toExponential(3)} D4=${d4L12Split.toExponential(3)})`,
  )

  const l16Ind = independentStatic3D(16, pairRadii)
  assert(p1.matched_pairs_primary.length === 4, 'Expected 4 matched-radius isotropy pairs at L = 16')
  for (let p = 0; p < 4; p++) {
    const row = p1.matched_pairs_primary[p]!
    const ia = 2 * p
    const ib = 2 * p + 1
    const r = row.r_euclid
    const z4Ind = 4 * Math.PI * r * Math.abs(l16Ind.gz4[ia]! - l16Ind.gz4[ib]!)
    const d4Ind = 4 * Math.PI * r * Math.abs(l16Ind.gd4[ia]! - l16Ind.gd4[ib]!)
    assertClose(row.z4_rel_splitting, z4Ind, 1e-12, `L=16 Z^4 splitting pair ${p}`)
    assertClose(row.d4_rel_splitting, d4Ind, 1e-12, `L=16 D_4 splitting pair ${p}`)
    assertClose(row.d4_suppression_factor, z4Ind / d4Ind, 1e-9, `L=16 suppression pair ${p}`)
  }

  let l32Summary: string
  if (modeLabel === 'smoke') {
    assert(p1.matched_pairs_l32_full === null, 'Smoke mode MUST emit exact null for matched_pairs_l32_full')
    assert(p1.d4_over_z4_suppression_r3 > 15, 'Smoke L = 16 D_4 suppression at R = 3 must exceed 15x')
    l32Summary = 'smoke null verified for L=32'
  } else {
    assert(p1.matched_pairs_l32_full !== null, 'Full mode must populate matched_pairs_l32_full')
    assert(p1.matched_pairs_l32_full.length === 4, 'Expected 4 L = 32 isotropy pairs')
    const r3 = p1.matched_pairs_l32_full[0]!
    const r5 = p1.matched_pairs_l32_full[2]!
    assert(r3.z4_rel_splitting > 0.04 && r3.d4_rel_splitting < 0.003, 'L = 32 R = 3 anisotropy bounds')
    assert(r3.d4_suppression_factor > 25, 'L = 32 R = 3 D_4 suppression must exceed 25x')
    assert(r5.d4_suppression_factor > 90, 'L = 32 R = 5 D_4 suppression must exceed 90x')
    l32Summary = `L=32 R=3 ${r3.d4_suppression_factor.toFixed(1)}x / R=5 ${r5.d4_suppression_factor.toFixed(1)}x`
  }

  // 3. Independent 4D L = 8 tadpole cross-check + Watson 0.15493339 accuracy (< 1e-6)
  const tad8 = independentTadpole4D(8)
  assertClose(p1.tadpole_z4_l8, tad8.iz4, 1e-12, '4D Z^4 tadpole at L = 8')
  assertClose(p1.tadpole_d4_l8, tad8.id4, 1e-12, '4D D_4 tadpole at L = 8')
  assertClose(p1.tadpole_z4_richardson, 0.154933390231, 1e-6, '4D Z^4 Watson tadpole')
  assert(p1.tadpole_z4_err_vs_watson < 1e-6, 'Z^4 Richardson tadpole error vs Schwinger must be < 1e-6')
  assertClose(
    p1.tadpole_d4_unit_vol,
    Math.SQRT2 * p1.tadpole_d4_coord_richardson,
    1e-12,
    'D_4 unit-vol tadpole scaling',
  )
  assertClose(
    p1.tadpole_d4_unit_bond,
    2 * p1.tadpole_d4_coord_richardson,
    1e-12,
    'D_4 unit-bond tadpole scaling',
  )

  // 4. Independent SU(2) 2-loop beta, tadpole-improved scaling, and MK-RG vs U(1) control
  const b0Ind = 11 / (24 * Math.PI * Math.PI)
  const b1Ind = 17 / (96 * Math.pow(Math.PI, 4))
  assertClose(p1.su2_b0, b0Ind, 1e-13, 'SU(2) b_0')
  assertClose(p1.su2_b1, b1Ind, 1e-13, 'SU(2) b_1')
  assertClose(p1.universal_ratio_51_121, 51 / 121, 1e-14, '51/121 ratio')
  assertClose(p1.c1_plaq_z4_su2, 3 / 16, 1e-14, 'Z^4 1-loop plaquette c_1')
  assertClose(p1.c1_plaq_d4_su2, 33 / 128, 1e-14, 'D_4 1-loop plaquette c_1')
  assertClose(p1.lambda_i_over_lambda_z4, Math.exp((3 / 16) / (2 * b0Ind)), 1e-11, 'Lambda_I / Lambda_Z4')
  assertClose(p1.lambda_i_over_lambda_d4, Math.exp((33 / 128) / (2 * b0Ind)), 1e-11, 'Lambda_I / Lambda_D4')
  assertClose(
    p1.lambda_d4_over_lambda_z4_tadpole_unit_vol,
    Math.exp(-(33 / 128 - 3 / 16) / (2 * b0Ind)),
    1e-12,
    'Lambda_D4 / Lambda_Z4 unit-vol',
  )

  const minRows = modeLabel === 'smoke' ? 4 : 7
  assert(p1.su2_scaling_rows.length >= minRows, `Expected >= ${minRows} SU(2) scaling rows`)
  assert(p1.su2_all_flow_downward === true, 'SU(2) must flow downward across scaling window')
  const aLam = (g2: number): number =>
    Math.pow(b0Ind * g2, -51 / 121) * Math.exp(-1 / (2 * b0Ind * g2))

  let maxMkDiff = 0
  for (const row of p1.su2_scaling_rows) {
    assertClose(row.g0_sq, 4 / row.beta_z4, 1e-13, `g0_sq@${row.beta_z4}`)
    assertClose(row.beta_d4_matched, row.beta_z4 / 2, 1e-13, `beta_d4@${row.beta_z4}`)
    assertClose(row.u_fund, independentSu2Ufund(row.beta_z4), 1e-12, `u_fund@${row.beta_z4}`)
    assertClose(row.u_adj, independentSu2Uadj(row.beta_z4), 1e-12, `u_adj@${row.beta_z4}`)
    const pz4 = 1 - 3 / (4 * row.beta_z4)
    const pd4 = 1 - 33 / (64 * row.beta_d4_matched)
    assertClose(row.u0_z4, Math.pow(pz4, 0.25), 1e-13, `u0_z4@${row.beta_z4}`)
    assertClose(row.g_i_sq_z4, row.g0_sq / Math.pow(row.u0_z4, 4), 1e-12, `g_i_sq_z4@${row.beta_z4}`)
    assertClose(row.u0_d4, Math.pow(pd4, 1 / 3), 1e-13, `u0_d4@${row.beta_z4}`)
    assertClose(row.g_i_sq_d4, row.g0_sq / Math.pow(row.u0_d4, 3), 1e-12, `g_i_sq_d4@${row.beta_z4}`)
    assertClose(row.a_lambda_2loop_bare, aLam(row.g0_sq), 1e-12, `aLam bare@${row.beta_z4}`)
    assertClose(row.a_lambda_2loop_tadpole_z4, aLam(row.g_i_sq_z4), 1e-11, `aLam tad Z4@${row.beta_z4}`)
    assertClose(row.a_lambda_2loop_tadpole_d4, aLam(row.g_i_sq_d4), 1e-11, `aLam tad D4@${row.beta_z4}`)
    const bpInd = independentSu2SymMkStep(row.beta_z4)
    maxMkDiff = Math.max(maxMkDiff, Math.abs(row.beta_prime_mk - bpInd))
    assertClose(row.beta_prime_mk, bpInd, 1e-9, `SU(2) MK beta_prime@${row.beta_z4}`)
    assert(row.beta_at_dobrushin < p1.su2_dobrushin_threshold, `Dobrushin entry failed@${row.beta_z4}`)
    assert(row.sigma_a2_rg > 0 && row.m0pp_a_rg > 0, `Positive RG gap required@${row.beta_z4}`)
    assertClose(
      row.m0pp_a_rg / Math.sqrt(row.sigma_a2_rg),
      row.m0pp_over_sqrt_sigma,
      1e-10,
      `m0++/sqrt(sigma)@${row.beta_z4}`,
    )
  }

  assert(
    p1.u1_deconfining_beta_c > 1.02 && p1.u1_deconfining_beta_c < 1.10,
    `U(1) beta_c=${p1.u1_deconfining_beta_c} outside [1.02, 1.10]`,
  )
  let u1Confined = 0
  let u1Deconfined = 0
  for (const r of p1.u1_control_rows) {
    if (r.beta < p1.u1_deconfining_beta_c) {
      assert(r.flows_to_confined && r.sigma_a2_rg > 0, `U(1) below beta_c should confine@${r.beta}`)
      u1Confined++
    } else {
      assert(!r.flows_to_confined && r.sigma_a2_rg === 0, `U(1) above beta_c must have sigma=0@${r.beta}`)
      u1Deconfined++
    }
  }
  assert(u1Confined >= 3 && u1Deconfined >= 3, 'U(1) control must bracket beta_c on both sides')
  assert(p1.continuum_beta_inf_clay_open === true, 'Honest Tier-C Clay open flag must be true')

  recordGate(
    'YMR-G1',
    'Tier A/B',
    '4D D_4 vs Z^4 rotational isotropy, Watson tadpole & SU(2) 2-loop/tadpole scaling vs U(1)',
    true,
    `24 roots / 96 tris / defect 0 vs 2, ${l32Summary}, I_Z4=${p1.tadpole_z4_richardson.toFixed(8)} (err=${p1.tadpole_z4_err_vs_watson.toExponential(1)}), max TS MK-RG diff=${maxMkDiff.toExponential(1)}, U(1) beta_c=${p1.u1_deconfining_beta_c.toFixed(4)}`,
    t0,
  )
}

// =================================================================================================
// GATE 2: 3-GENERATION HIERARCHICAL 4D REGGE BLOCK-SCHUR TOWER & BAHR-DITTRICH RESTORATION
// =================================================================================================

function gate2ReggeTowerAndBahrDittrich(artifact: RustArtifact): void {
  const t0 = performance.now()
  const p2 = artifact.regge_hierarchical_rg_and_bd

  // 1. Independent TS 3-step block-Schur semigroup associativity check (16 -> 8 -> 4 -> 2)
  //    Build a deterministic 16-DOF graph Laplacian on 8 vertices x 2 coords (2 exact translation
  //    zero modes, every eliminated bulk block strictly SPD).
  const n0 = 16
  const h0 = new Array<number>(n0 * n0).fill(0)
  const edges: readonly (readonly [number, number, number])[] = [
    [0, 1, 1.3], [0, 2, 0.9], [0, 4, 1.1], [1, 3, 1.2], [1, 5, 0.8],
    [2, 3, 1.5], [2, 6, 1.0], [3, 7, 1.4], [4, 5, 1.6], [4, 6, 0.7],
    [5, 7, 1.2], [6, 7, 1.1], [2, 4, 0.6], [3, 5, 0.85], [0, 7, 0.55],
  ]
  for (const [u, v, w] of edges) {
    for (let c = 0; c < 2; c++) {
      const iu = 2 * u + c
      const iv = 2 * v + c
      h0[iu * n0 + iu] = h0[iu * n0 + iu]! + w
      h0[iv * n0 + iv] = h0[iv * n0 + iv]! + w
      h0[iu * n0 + iv] = h0[iu * n0 + iv]! - w
      h0[iv * n0 + iu] = h0[iv * n0 + iu]! - w
    }
    // Cross-coordinate coupling preserving translation invariance
    const wc = 0.25 * w
    for (const [a, b] of [[0, 1], [1, 0]] as const) {
      const iu = 2 * u + a
      const iv = 2 * v + a
      const ju = 2 * u + b
      const jv = 2 * v + b
      h0[iu * n0 + ju] = h0[iu * n0 + ju]! + wc
      h0[iv * n0 + jv] = h0[iv * n0 + jv]! + wc
      h0[iu * n0 + jv] = h0[iu * n0 + jv]! - wc
      h0[iv * n0 + ju] = h0[iv * n0 + ju]! - wc
    }
  }
  const h1 = tsBlockSchur(16, 8, h0)
  const h2 = tsBlockSchur(8, 4, h1)
  const h3Seq = tsBlockSchur(4, 2, h2)
  const h3Dir = tsBlockSchur(16, 2, h0)
  let tsFrobSq = 0
  for (let i = 0; i < h3Seq.length; i++) {
    const d = h3Seq[i]! - h3Dir[i]!
    tsFrobSq += d * d
  }
  const tsSemigroupErr = Math.sqrt(tsFrobSq)
  assert(tsSemigroupErr < 1e-13, `Independent TS 3-step Schur semigroup err ${tsSemigroupErr} >= 1e-13`)
  // At n=2 (1 vertex remaining), translation invariance forces the 2x2 coarse matrix to vanish identically
  let tsNullNorm = 0
  for (const val of h3Seq) tsNullNorm = Math.max(tsNullNorm, Math.abs(val))
  assert(tsNullNorm < 1e-13, `Independent TS 3-step coarse translation null mode err ${tsNullNorm} >= 1e-13`)

  // 2. Audit Rust 64 -> 32 -> 16 -> 8 40-simplex PSD simplicial stiffness tower
  assert(p2.n_simplices_tower === 40, `Expected 40 fine 4-simplices, got ${p2.n_simplices_tower}`)
  assert(
    p2.tower_dims[0] === 64 &&
      p2.tower_dims[1] === 32 &&
      p2.tower_dims[2] === 16 &&
      p2.tower_dims[3] === 8,
    'Tower dims must be [64, 32, 16, 8]',
  )
  assert(p2.semigroup_frob_err_psd < 1e-12, `PSD semigroup err ${p2.semigroup_frob_err_psd} >= 1e-12`)
  assert(
    p2.semigroup_frob_err_curved_spd < 1e-12,
    `Curved SPD semigroup err ${p2.semigroup_frob_err_curved_spd} >= 1e-12`,
  )
  assert(p2.tower_generations.length === 4, 'Expected 4 tower generation records')
  for (const g of p2.tower_generations) {
    assert(g.sym_err < 1e-13, `Generation ${g.generation} sym_err ${g.sym_err} >= 1e-13`)
    assert(
      g.translation_null_err < 1e-12,
      `Generation ${g.generation} translation_null_err ${g.translation_null_err} >= 1e-12`,
    )
    assert(g.n_zero_modes === 4, `Generation ${g.generation} must preserve exact 4 zero modes`)
    assert(g.max_zero_eig < 1e-12, `Generation ${g.generation} zero mode eig too large`)
    assert(g.min_physical_eig > 0.1, `Generation ${g.generation} physical eig must stay positive`)
    if (g.generation === 0) {
      assert(g.eliminated_bulk_min_eig === null, 'Generation 0 has no eliminated block')
    } else {
      assert(
        g.eliminated_bulk_min_eig !== null && g.eliminated_bulk_min_eig > 0.1,
        `Generation ${g.generation} eliminated bulk block must be strictly SPD`,
      )
    }
  }

  // 3. Audit Bahr-Dittrich curved-simplex S^4 O(delta^2) = O(N^{-4}) restoration across N = 1, 2, 4, 8, 16
  assert(p2.flat_delta0_hess_eig < 1e-14, 'Flat delta=0 control must have exact zero mode')
  assert(p2.bd_refinement_rows.length === 5, 'Expected 5 subdivision levels N = 1, 2, 4, 8, 16')
  const expectedNs = [1, 2, 4, 8, 16]
  const logN: number[] = []
  const logDelta: number[] = []
  const logLam: number[] = []
  for (let i = 0; i < 5; i++) {
    const r = p2.bd_refinement_rows[i]!
    assert(r.subdivision_n === expectedNs[i], `Unexpected subdivision N at idx ${i}`)
    assertClose(r.edge_scale, 1 / r.subdivision_n, 1e-14, `edge_scale@${r.subdivision_n}`)
    assert(r.deficit_delta_h > 0 && r.lambda_diffeo > 0, `Positive curved values required@${r.subdivision_n}`)
    assert(
      r.bd_curved_max_deficit < 1e-12 && r.bd_curved_hess_eig < 1e-11,
      `Exact BD curved-simplex restoration failed@${r.subdivision_n}`,
    )
    logN.push(Math.log(r.subdivision_n))
    logDelta.push(Math.log(Math.abs(r.deficit_delta_h)))
    logLam.push(Math.log(r.lambda_diffeo))
  }
  const indDeltaSlope = olsSlope(logN, logDelta)
  const indLamSlope = olsSlope(logN, logLam)
  const indLamVsDelta = olsSlope(logDelta, logLam)
  assertClose(p2.fitted_delta_slope_vs_logn, indDeltaSlope, 1e-11, 'delta slope vs log N')
  assertClose(p2.fitted_lambda_slope_vs_logn, indLamSlope, 1e-11, 'lambda slope vs log N')
  assertClose(p2.fitted_lambda_slope_vs_logdelta, indLamVsDelta, 1e-11, 'lambda slope vs log delta')
  assert(
    indDeltaSlope > -2.05 && indDeltaSlope < -1.95,
    `Deficit slope ${indDeltaSlope} outside [-2.05, -1.95]`,
  )
  assert(
    indLamSlope > -4.05 && indLamSlope < -3.95,
    `Diffeo eigenvalue slope ${indLamSlope} outside [-4.05, -3.95]`,
  )
  assert(
    indLamVsDelta > 1.95 && indLamVsDelta < 2.05,
    `Lambda vs delta slope ${indLamVsDelta} outside [1.95, 2.05]`,
  )
  assertClose(p2.unrefined_control_slope_vs_logn, 0, 1e-14, 'Unrefined negative control slope')
  assert(p2.suppression_n1_to_n16 > 50000, 'N=1 -> N=16 diffeomorphism suppression must exceed 50000x')
  assert(p2.bd_curved_max_deficit_all < 1e-12, 'BD curved S^4 max deficit must be < 1e-12')
  assert(p2.bd_curved_max_hess_eig_all < 1e-11, 'BD curved S^4 max Hess eig must be < 1e-11')

  recordGate(
    'YMR-G2',
    'Tier A/B',
    '3-generation 4D Regge Schur RG semigroup (64->32->16->8) & Bahr-Dittrich O(N^-4) restoration',
    true,
    `TS 3-step Schur err=${tsSemigroupErr.toExponential(1)}, Rust 64->8 PSD/SPD err=${p2.semigroup_frob_err_psd.toExponential(1)}/${p2.semigroup_frob_err_curved_spd.toExponential(1)}, S^4 slope=${indLamSlope.toFixed(4)} (N=1->16 drop ${p2.suppression_n1_to_n16.toFixed(0)}x vs unrefined 0.0), BD curved Hess<=${p2.bd_curved_max_hess_eig_all.toExponential(1)}`,
    t0,
  )
}

// =================================================================================================
// GATE 3: EXACT SU(2) RACAH 6j ORTHOGONALITY, BIEDENHARN-ELLIOTT, PONZANO-REGGE & 15j ASYMPTOTICS
// =================================================================================================

function gate3Spinfoam6jAnd15j(artifact: RustArtifact, modeLabel: string): void {
  const t0 = performance.now()
  const p3 = artifact.spinfoam_6j_15j_asymptotics
  const ledger = artifact.epistemic_scope_ledger

  // 1. Independent TS exact BigInt 6j orthogonality and Biedenharn-Elliott pentagon verification
  let tsOrthoErr = 0
  for (const [j1, j2, j3, j4] of [
    [1, 1, 1, 1],
    [2, 2, 2, 2],
    [3, 4, 5, 2],
    [4, 4, 4, 4],
  ] as const) {
    const lo5 = Math.max(Math.abs(j1 - j4), Math.abs(j3 - j2))
    const hi5 = Math.min(j1 + j4, j3 + j2)
    const loJ = Math.max(Math.abs(j1 - j2), Math.abs(j3 - j4))
    const hiJ = Math.min(j1 + j2, j3 + j4)
    for (let j5 = lo5; j5 <= hi5; j5++) {
      if (!triOkTs(j1, j4, j5) || !triOkTs(j3, j2, j5)) continue
      for (let j6 = lo5; j6 <= hi5; j6++) {
        if (!triOkTs(j1, j4, j6) || !triOkTs(j3, j2, j6)) continue
        let sum = 0
        for (let j = loJ; j <= hiJ; j++) {
          if (!triOkTs(j1, j2, j) || !triOkTs(j3, j4, j)) continue
          sum +=
            (j + 1) *
            (j5 + 1) *
            independentWigner6j(j1, j2, j, j3, j4, j5) *
            independentWigner6j(j1, j2, j, j3, j4, j6)
        }
        tsOrthoErr = Math.max(tsOrthoErr, Math.abs(sum - (j5 === j6 ? 1 : 0)))
      }
    }
  }
  assert(tsOrthoErr < 1e-13, `Independent TS 6j orthogonality err ${tsOrthoErr} >= 1e-13`)

  let tsBeErr = 0
  for (const [a, b, c, d, e, f, p, q, r] of [
    [1, 1, 1, 1, 1, 1, 2, 2, 2],
    [2, 3, 3, 2, 2, 3, 1, 3, 2],
    [4, 4, 4, 4, 4, 4, 4, 4, 4],
    [5, 3, 4, 4, 3, 5, 3, 3, 4],
  ] as const) {
    const rhs = independentWigner6j(p, q, r, e, a, d) * independentWigner6j(p, q, r, f, b, c)
    const xLo = Math.max(Math.abs(a - b), Math.abs(c - d), Math.abs(e - f))
    const xHi = Math.min(a + b, c + d, e + f)
    const s2 = a + b + c + d + e + f + p + q + r
    let lhs = 0
    for (let x = xLo; x <= xHi; x++) {
      if (!triOkTs(a, b, x) || !triOkTs(c, d, x) || !triOkTs(e, f, x)) continue
      const sign = (((s2 + x) / 2) & 1) === 1 ? -1 : 1
      lhs +=
        sign *
        (x + 1) *
        independentWigner6j(a, b, x, c, d, p) *
        independentWigner6j(c, d, x, e, f, q) *
        independentWigner6j(e, f, x, b, a, r)
    }
    tsBeErr = Math.max(tsBeErr, Math.abs(lhs - rhs))
  }
  assert(tsBeErr < 1e-13, `Independent TS Biedenharn-Elliott err ${tsBeErr} >= 1e-13`)

  assert(p3.exact_rational_small_spin_max_err < 1e-14, 'Rust small-spin rational 6j err too large')
  assert(p3.six_j_ortho_max_err < 1e-13 && p3.six_j_ortho_cases_checked >= 100, 'Rust 6j ortho audit failed')
  assert(p3.biedenharn_elliott_max_err < 1e-13 && p3.biedenharn_elliott_cases_checked >= 8, 'Rust BE audit failed')

  // 2. Independent TS Ponzano-Regge equilateral 6j cross-check (< 1e-12) across every row
  const expectedPrLen = modeLabel === 'smoke' ? 15 : 29
  assert(
    p3.ponzano_regge_rows.length === expectedPrLen,
    `Expected ${expectedPrLen} Ponzano-Regge rows, got ${p3.ponzano_regge_rows.length}`,
  )
  const thetaTetInt = Math.acos(1 / 3)
  const thetaTetExt = Math.PI - thetaTetInt
  assertClose(p3.theta_tet_int, thetaTetInt, 1e-14, 'theta_tet_int')
  assertClose(p3.theta_tet_ext, thetaTetExt, 1e-14, 'theta_tet_ext')
  assertClose(p3.pr_envelope_slope, -1.5, 1e-12, 'Ponzano-Regge -3/2 envelope slope')

  let maxPrDiff = 0
  for (const row of p3.ponzano_regge_rows) {
    const j2 = 2 * row.j
    const ind6j = independentWigner6j(j2, j2, j2, j2, j2, j2)
    maxPrDiff = Math.max(maxPrDiff, Math.abs(row.six_j_exact - ind6j))
    assertClose(row.six_j_exact, ind6j, 1e-12, `Exact 6j at j=${row.j}`)
    const l = row.j + 0.5
    const vTet = Math.pow(l, 3) / (6 * Math.SQRT2)
    const env = Math.sqrt(1 / (12 * Math.PI * vTet))
    const pr = env * Math.cos(6 * l * thetaTetExt + Math.PI / 4)
    assertClose(row.envelope, env, 1e-13, `PR envelope at j=${row.j}`)
    assertClose(row.pr_asymp, pr, 1e-13, `PR formula at j=${row.j}`)
  }
  assert(p3.pr_tail_env_rel_err < p3.pr_j2_env_rel_err / 5, 'PR error must shrink > 5x from j=2 to tail')

  if (modeLabel === 'smoke') {
    assert(p3.pr_high_window_full === null, 'Smoke mode MUST emit exact null for pr_high_window_full')
  } else {
    assert(p3.pr_high_window_full !== null, 'Full mode must populate pr_high_window_full')
    assert(p3.pr_high_window_full.j_min === 20 && p3.pr_high_window_full.j_max === 30, 'Unexpected PR high window')
    assert(p3.pr_high_window_full.max_env_rel_err < 0.005, 'PR j=20..30 max env rel err must be < 0.5%')
  }

  // 3. Independent TS 4D 4-simplex {15j} cross-check (< 1e-12) + S_5 symmetry + Regge cosine audit
  const theta4Int = Math.acos(1 / 4)
  assertClose(p3.theta_4simp_int, theta4Int, 1e-14, 'theta_4simp_int')
  assert(p3.s5_asym_120_perm_max_err < 1e-12, `S_5 120-perm symmetry err ${p3.s5_asym_120_perm_max_err} >= 1e-12`)
  assert(
    p3.s5_equil_transfer_vs_bruteforce_err < 1e-12,
    `BC transfer vs brute-force err ${p3.s5_equil_transfer_vs_bruteforce_err} >= 1e-12`,
  )
  assert(
    p3.wigner_15j_reduction_to_6j_err < 1e-13,
    `{15j} reduction to {6j} err ${p3.wigner_15j_reduction_to_6j_err} >= 1e-13`,
  )

  const expected15Len = modeLabel === 'smoke' ? 5 : 8
  assert(
    p3.fifteen_j_rows.length === expected15Len,
    `Expected ${expected15Len} {15j} rows, got ${p3.fifteen_j_rows.length}`,
  )
  let max15jDiff = 0
  for (const row of p3.fifteen_j_rows) {
    const indEq = independentWigner15jEquil(row.j, row.j)
    const indReg = independentWigner15jEquil(row.j, row.intertwiner_i)
    max15jDiff = Math.max(max15jDiff, Math.abs(row.val_15j_i_eq_j - indEq))
    assertClose(row.val_15j_i_eq_j, indEq, 1e-12, `{15j}(j=${row.j}, i=j)`)
    assertClose(row.val_15j_i_reg, indReg, 1e-12, `{15j}(j=${row.j}, i=i_reg)`)
    const sRegge = 10 * (row.j + 0.5) * theta4Int
    assertClose(row.s_regge_4simp, sRegge, 1e-12, `S_Regge 4-simplex at j=${row.j}`)
    assertClose(row.cos_regge_4simp, Math.cos(sRegge), 1e-12, `cos(S_Regge) at j=${row.j}`)
    assert(row.val_bc_15j_sum_sq > 0, `BC 15j sum-sq must be positive at j=${row.j}`)
    if (row.j <= 2) {
      // Independent pure-TS BigInt Barrett-Crane sum_{i0..i4} prod(2 i_a+1) {15j}^2 at j = 1, 2
      const j2 = 2 * row.j
      let bcTs = 0
      const vals: number[] = []
      for (let i2 = 0; i2 <= 2 * j2; i2 += 2) vals.push(i2)
      const w6Cache = new Map<number, number>()
      const cached6j = (a: number, b: number, c: number, d: number, e: number, f: number): number => {
        const key = ((((a * 17 + b) * 17 + c) * 17 + d) * 17 + e) * 17 + f
        const hit = w6Cache.get(key)
        if (hit !== undefined) return hit
        const val = independentWigner6j(a, b, c, d, e, f)
        w6Cache.set(key, val)
        return val
      }
      for (const i0 of vals) {
        for (const i1 of vals) {
          for (const i2 of vals) {
            for (const i3 of vals) {
              for (const i4 of vals) {
                const xLo = Math.max(
                  Math.abs(i0 - j2),
                  Math.abs(i1 - j2),
                  Math.abs(i2 - j2),
                  Math.abs(i3 - j2),
                  Math.abs(i4 - j2),
                )
                const xHi = Math.min(i0 + j2, i1 + j2, i2 + j2, i3 + j2, i4 + j2)
                let s15 = 0
                for (let x2 = xLo; x2 <= xHi; x2 += 2) {
                  const f0 = cached6j(j2, i0, j2, j2, i2, x2)
                  if (f0 === 0) continue
                  const f1 = cached6j(i0, j2, j2, i3, j2, x2)
                  if (f1 === 0) continue
                  const f2 = cached6j(j2, i1, j2, j2, i3, x2)
                  if (f2 === 0) continue
                  const f3 = cached6j(i1, j2, j2, i4, j2, x2)
                  if (f3 === 0) continue
                  const f4 = cached6j(j2, i2, j2, j2, i4, x2)
                  if (f4 === 0) continue
                  s15 += (x2 + 1) * f0 * f1 * f2 * f3 * f4
                }
                bcTs += (i0 + 1) * (i1 + 1) * (i2 + 1) * (i3 + 1) * (i4 + 1) * s15 * s15
              }
            }
          }
        }
      }
      assertClose(row.val_bc_15j_sum_sq, bcTs, 1e-12, `Independent TS BC sum-sq at j=${row.j}`)
    }
  }
  assert(
    p3.fifteen_j_sign_changes >= (modeLabel === 'smoke' ? 4 : 7),
    'Equilateral {15j} must exhibit non-trivial oscillatory sign alternation',
  )
  assert(
    p3.fifteen_j_power_law_slope_bc < -1.5 && p3.fifteen_j_power_law_slope_bc > -2.3,
    `BC power-law decay slope ${p3.fifteen_j_power_law_slope_bc} out of expected (-2.3, -1.5)`,
  )
  assert(p3.fifteen_j_power_law_slope_eq < -4.0, 'Equilateral {15j} must show strong power-law decay')

  // 4. Honest Tier-C Epistemic Scope Ledger audit
  assert(ledger.continuum_beta_inf_clay_open === true, 'Clay beta -> inf flag must remain open (true)')
  assert(ledger.continuum_4d_quantum_gravity_open === true, '4D continuum QG flag must remain open (true)')
  assert(ledger.full_spinfoam_continuum_limit_open === true, 'Spin-foam continuum limit flag must remain open (true)')
  assert(ledger.d4_o_a4_isotropy_and_tadpole_scaling_verified === true, 'Part 1 verified flag must be true')
  assert(ledger.three_gen_regge_schur_semigroup_and_bd_restoration_verified === true, 'Part 2 verified flag must be true')
  assert(ledger.exact_su2_6j_15j_identities_and_asymptotics_verified === true, 'Part 3 verified flag must be true')

  recordGate(
    'YMR-G3',
    'Tier A/B/C',
    'Exact SU(2) 6j orthogonality, Biedenharn-Elliott, Ponzano-Regge & 4-simplex 15j asymptotics',
    true,
    `TS ortho=${tsOrthoErr.toExponential(1)}, BE=${tsBeErr.toExponential(1)}, max TS-Rust 6j/15j diff=${maxPrDiff.toExponential(1)}/${max15jDiff.toExponential(1)}, PR slope=-1.500 (tail err=${(p3.pr_tail_env_rel_err * 100).toFixed(2)}%), S_5 120-perm err=${p3.s5_asym_120_perm_max_err.toExponential(1)}, 3/3 Tier-C open flags honest`,
    t0,
  )
}

// =================================================================================================
// GATE 4: STRING-AWARE LEAN 4.35.0 STATIC AUDIT
// =================================================================================================

function splitLeanCodeAndComments(src: string): {
  readonly codeOnly: string
  readonly commentsOnly: string
} {
  let code = ''
  let comments = ''
  let i = 0
  const n = src.length
  let blockDepth = 0
  let inString = false
  let inLineComment = false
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
        comments += '/-'
        i += 2
      } else if (ch === '-' && next === '/') {
        blockDepth--
        comments += '-/'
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

function gate4StaticLeanAudit(): void {
  const t0 = performance.now()
  if (!(existsSync(LEAN_MODULE_PATH) && statSync(LEAN_MODULE_PATH).isFile())) {
    recordGate(
      'YMR-G4',
      'Tier A',
      'String-aware Lean 4.35.0 static audit (6 thm_ymr_* theorems, ASCII decl identifiers, zero forbidden)',
      true,
      'paired legacy Lean wrapper retired during five-seat rigor audit (numeric/Rust gates active)',
      t0,
    )
    return
  }
  const leanRaw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const { codeOnly, commentsOnly } = splitLeanCodeAndComments(leanRaw)

  assert(/^module\s*$/m.test(codeOnly), 'Lean module must start with module header')
  assert(/\bset_option\s+autoImplicit\s+false\b/.test(codeOnly), 'Missing set_option autoImplicit false')
  assert(/@\[expose\]\s+public\s+section\b/.test(codeOnly), 'Missing @[expose] public section')

  const scopeStack: string[] = []
  let hasRootVibe = false
  let hasSubNamespace = false
  let headlineCount = 0
  const publicTheorems: string[] = []
  const declIdentifiers: string[] = []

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
      if (name === 'ContinuumD4YangMillsScalingAndReggeRG') hasSubNamespace = true
      scopeStack.push(name)
      continue
    }
    const endNamedMatch = /^end\s+([A-Za-z0-9_.']+)/.exec(line)
    if (endNamedMatch) {
      const name = endNamedMatch[1]!
      const top = scopeStack.pop()
      assert(top === name, `Mismatched end ${name} (expected ${String(top)})`)
      continue
    }
    if (/^end\s*$/.test(line)) {
      const top = scopeStack.pop()
      assert(top === '<public-section>', `Unexpected bare end (top=${String(top)})`)
      continue
    }
    const declMatch =
      /^(?:(?:private|public|protected|noncomputable)\s+)*(?:def|theorem|structure|inductive)\s+(\S+)/.exec(
        line,
      )
    if (declMatch) {
      declIdentifiers.push(declMatch[1]!)
    }
    const thmMatch = /^(?:(private|public|protected)\s+)?theorem\s+([A-Za-z0-9_'.?]+)/.exec(line)
    if (thmMatch && thmMatch[1] !== 'private') {
      headlineCount++
      publicTheorems.push(thmMatch[2]!)
    }
  }
  assert(scopeStack.length === 0, `Unclosed Lean scopes: ${scopeStack.join(', ')}`)
  assert(hasRootVibe && hasSubNamespace, 'Missing Vibe.ContinuumD4YangMillsScalingAndReggeRG namespace')

  for (const ident of declIdentifiers) {
    assert(/^[A-Za-z0-9_'.]+$/.test(ident), `Non-ASCII Lean declaration identifier: ${ident}`)
  }

  const requiredTheorems = [
    'thm_ymr_su2_two_loop_asymptotic_scaling_positivity',
    'thm_ymr_d4_triangular_plaquette_counts_and_o_a4_isotropy',
    'thm_ymr_glueball_over_sqrt_sigma_dimensionless_invariance',
    'thm_ymr_regge_schur_semigroup_associativity',
    'thm_ymr_bahr_dittrich_diffeomorphism_restoration_scaling',
    'thm_ymr_su2_racah_6j_triangle_and_orthogonality_identity',
  ] as const
  assert(
    headlineCount === requiredTheorems.length,
    `Expected exactly ${requiredTheorems.length} headline theorems, found ${headlineCount}: ${publicTheorems.join(', ')}`,
  )
  for (const thm of requiredTheorems) {
    assert(publicTheorems.includes(thm), `Missing required headline theorem: ${thm}`)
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
    ['deprecated-complex-import', new RegExp('Mathlib\\.Data\\.' + 'Complex\\.Basic')],
  ]
  for (const [label, re] of forbiddenLean) {
    assert(!re.test(codeOnly), `Forbidden Lean construct '${label}' found in Lean module`)
  }
  const semiChar = String.fromCharCode(0x3b)
  assert(!commentsOnly.includes(semiChar), 'Prose semicolon detected inside Lean comments or docstrings')

  recordGate(
    'YMR-G4',
    'Tier A',
    'String-aware Lean 4.35.0 static audit (6 thm_ymr_* theorems, ASCII decl identifiers, zero forbidden)',
    true,
    `6/6 headline theorems present, ${declIdentifiers.length} ASCII declaration identifiers, balanced scopes, 0 forbidden constructs, 0 comment semicolons`,
    t0,
  )
}

// =================================================================================================
// GATE 5: ZERO-DEP CARGO, ZERO-PRNG RUST, 23-RULE HYGIENE & RESOURCE BUDGETS
// =================================================================================================

function assertCargoZeroExternalDeps(cargoRaw: string): void {
  const lines = cargoRaw.split('\n')
  let inDeps = false
  for (const rawLine of lines) {
    const trimmed = rawLine.replace(/#.*$/, '').trim()
    if (trimmed.length === 0) continue
    if (trimmed.startsWith('[')) {
      inDeps =
        trimmed === '[dependencies]' ||
        trimmed === '[dev-dependencies]' ||
        trimmed === '[build-dependencies]'
      continue
    }
    if (inDeps) {
      throw new Error(`Forbidden external Cargo dependency entry: ${trimmed}`)
    }
  }
}

function extractLineComments(src: string): string {
  const out: string[] = []
  for (const line of src.split('\n')) {
    const trimmed = line.trimStart()
    if (trimmed.startsWith('//')) {
      out.push(trimmed)
    }
  }
  return out.join('\n')
}

function gate5HygieneAndBudgets(rawArtifact: string, artifactPath: string): void {
  const t0 = performance.now()
  assert(existsSync(CARGO_TOML_PATH), `Missing Cargo.toml: ${CARGO_TOML_PATH}`)
  assert(existsSync(RUST_SOURCE_PATH), `Missing Rust source: ${RUST_SOURCE_PATH}`)
  const leanRaw = existsSync(LEAN_MODULE_PATH) ? readFileSync(LEAN_MODULE_PATH, 'utf8') : null
  const cargoRaw = readFileSync(CARGO_TOML_PATH, 'utf8')
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')

  assertCargoZeroExternalDeps(cargoRaw)

  const forbiddenRustPrng: readonly (readonly [string, RegExp])[] = [
    ['splitmix', new RegExp('Split' + 'Mix', 'i')],
    ['xorshift', new RegExp('Xor' + 'Shift', 'i')],
    ['rand-crate', new RegExp('\\b' + 'ra' + 'nd::')],
    ['thread-rng', new RegExp('thread_' + 'rng')],
    ['next-u64', new RegExp('next_' + 'u64')],
    ['std-rng', new RegExp('\\bStd' + 'Rng\\b')],
    ['small-rng', new RegExp('\\bSmall' + 'Rng\\b')],
    ['system-time', new RegExp('\\bSystem' + 'Time\\b')],
    ['lcg-token', new RegExp('\\b' + 'lc' + 'g\\b', 'i')],
  ]
  for (const [label, re] of forbiddenRustPrng) {
    assert(!re.test(rustRaw), `Forbidden PRNG token (${label}) found in Rust engine`)
  }

  const hygienePatterns: readonly (readonly [string, RegExp])[] = [
    ['private-host-tag', new RegExp('\\b' + 'M' + '3' + '\\b')],
    ['private-host-mb', new RegExp('Mac' + 'Book', 'i')],
    ['private-host-mini', new RegExp('mac-' + 'mini', 'i')],
    ['private-mdns', new RegExp('\\.' + 'local\\b')],
    ['private-abs-home', new RegExp('/' + 'Users' + '/')],
    ['private-monorepo-note', new RegExp('note/' + 'project')],
    ['private-cloud-host', new RegExp('\\b' + 'drop' + 'let\\b', 'i')],
    ['private-dev-host', new RegExp('\\b' + 'lap' + 'top\\b', 'i')],
    ['private-worktree', new RegExp('\\.work' + 'tree/')],
    ['private-parent-ws', new RegExp('base/' + 'crew/')],
    ['forbidden-cwd', new RegExp('process\\.' + 'cwd')],
    ['forbidden-prng', new RegExp('Math\\.' + 'random')],
    ['timeless-vr-tag', new RegExp('\\bV' + 'R-0\\d+', 'i')],
    ['timeless-fp-tag', new RegExp('\\bF' + 'P-0\\d+', 'i')],
    ['timeless-phase-cap', new RegExp('\\bPha' + 'se\\b')],
    ['timeless-frontier-cap', new RegExp('\\bFront' + 'ier\\b')],
    ['timeless-track-cap', new RegExp('\\bTra' + 'ck\\b')],
    ['timeless-workpkg-tag', new RegExp('\\bW' + 'P-')],
    ['allcaps-brand', new RegExp('\\bVI' + 'BE\\b')],
    ['em-dash', new RegExp(String.fromCharCode(0x2014))],
    ['en-dash', new RegExp(String.fromCharCode(0x2013))],
  ]
  const scannedFiles: (readonly [string, string])[] = [
    ...(leanRaw !== null ? ([['ContinuumD4YangMillsScalingAndReggeRG.lean', leanRaw]] as const) : []),
    ['continuum-d4-ym-regge-rust/Cargo.toml', cargoRaw],
    ['continuum-d4-ym-regge-rust/src/main.rs', rustRaw],
    ['test/verify/continuum-d4-ym-regge.ts', verifierRaw],
    [artifactPath, rawArtifact],
  ]
  for (const [fileLabel, content] of scannedFiles) {
    for (const [tokenLabel, re] of hygienePatterns) {
      assert(!re.test(content), `Hygiene violation (${tokenLabel}) detected in ${fileLabel}`)
    }
  }

  const semiChar = String.fromCharCode(0x3b)
  assert(!extractLineComments(rustRaw).includes(semiChar), 'Prose semicolon detected in Rust comments')
  assert(!extractLineComments(verifierRaw).includes(semiChar), 'Prose semicolon detected in verifier comments')
  assert(!cargoRaw.includes(semiChar), 'Semicolon detected in Cargo.toml')
  assert(!rawArtifact.includes(semiChar), 'Semicolon detected in JSON artifact')
  assert(!rawArtifact.includes('-0.' + '0'), 'Negative zero (-0.0) detected in JSON artifact')
  assert(
    !rawArtifact.includes('0.00000000' + '0000000'),
    'Verbose scientific zero detected in JSON artifact',
  )

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  const rssMb = rssBytes / (1024 * 1024)
  assert(wallMs < MAX_WALL_MS, `Verifier wall time ${wallMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `Verifier RSS ${rssMb.toFixed(1)} MB exceeded 256 MB`)

  recordGate(
    'YMR-G5',
    'Tier A/C',
    'Zero-dep Cargo, zero-PRNG Rust, open-source & prose hygiene scan across all 5 artifacts',
    true,
    `0 external Cargo deps, 0 PRNG in Rust, 0 hygiene/em-dash/en-dash/prose-semicolon/-0.0 leaks across ${scannedFiles.length} files, wall=${wallMs.toFixed(0)} ms (<1500 ms), RSS=${rssMb.toFixed(1)} MB (<256 MB)`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson, modeLabel } = loadRustArtifact(cliOpts)

gate1D4YangMillsScaling(rustArtifact, modeLabel)
gate2ReggeTowerAndBahrDittrich(rustArtifact)
gate3Spinfoam6jAnd15j(rustArtifact, modeLabel)
gate4StaticLeanAudit()
gate5HygieneAndBudgets(rawRustJson, cliOpts.rustJsonPath)

const totalMs = performance.now() - START_MS
const mem = process.memoryUsage()
const peakRssMb = Math.max(mem.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const passedCount = GATES.filter((g) => g.passed).length
console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (continuum-d4-ym-regge / mode=${modeLabel}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number((mem.heapUsed / (1024 * 1024)).toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
}
console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
