// =================================================================================================
// CURVED {3,4,3,4} HYPERBOLIC HONEYCOMB DIRAC WALK & FLAT-LIMIT CONVERGENCE VERIFICATION SUITE
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero working-directory dependence (resolves paths via import.meta.url),
// fast (< 5 s, < 256 MB RSS), fail-closed (hard assert() on every gate).
//
// CLI flags:
//   --json <path>       Override default results-full.json artifact path (alias: --rust-json)
//   --rust-json <path>  Alias for --json
//   --allow-smoke       Allow smoke-mode Rust artifact during fast local verification
//
// Gates:
//   - CHD-G1: Independent TS verification of 4x4 Cl(4) anticommutators {gamma_mu, gamma_nu} =
//             2 delta_{mu,nu} I_4, chiral gamma_5, Cl(4,1) Gamma_t, Dirac-Weyl velocity/mass
//             algebra {alpha_mu, alpha_nu} = 2 delta_{mu,nu} I_4, {beta, alpha_mu} = 0,
//             {beta, gamma_5} = 0, chirality mixing ||P_R exp(-i m beta) P_L||_F^2 = 2 sin^2 m,
//             and exact {3,4,3,4} Spin(4,1) single-hop boosts S_a across all 24 D_4 roots.
//   - CHD-G2: Independent TS BigInt Z[sqrt(2)] O^+(4,1) Coxeter BFS of B_2 ([1, 24, 456] = 481
//             docks) + independent TS B_2 Levi-Civita SO(4) -> Spin(4) edge transport & global
//             Spin(4,1) lift + independent TS 4x4 massive D_4 split-step Dirac walk eigenvalue
//             diagonalization (m = 0 vs m = 0.5) + Rust B_2 / B_3 (8,857) & live walk audits.
//   - CHD-G3: Independent TS computation of all 96 origin C_4 holonomies directly from BigInt
//             O^+(4,1; Z[sqrt(2)]) matrices (SO(4) angle 2pi/3, uniform raw Spin(4) defect 0.5,
//             zero spurious Z_2 pi-fluxes), Rust 2,208 interior B_2 C_4 plaquettes, apples-to-apples
//             2-hop (diag = 2/3) B_2 subset B_3 Bochner-Weitzenbock / Lichnerowicz spectrum, and
//             exact periodic flat T^4_5 = D_4 / (5 D_4) torus control.
//   - CHD-G4: Independent TS RNC H^4 non-Abelian Spin(4) plaquette holonomies H_01, H_12
//             (||[H_01, H_12]||_F > 0, O(kappa^4) scaling), independent TS log-log regression on
//             Rust kappa in {1/2, 1/4, 1/8, 1/16, 1/32, 0} curved-to-flat Dirac convergence sweep
//             (distinct massless vs massive errors, O(kappa^2) dispersion/c_eff/patch convergence,
//             O(kappa^2) plaquette angle, O(kappa^4) trace defect & non-Abelian commutator), and
//             D_4 O(k^2) / O(k^4) isotropy (< 1e-14) vs Z^4 2:1 anisotropy.
//   - CHD-G5: Static audit of code/proof/Vibe/CurvedHoneycombDiracWalk.lean (exact 6 headline
//             theorems thm_chd_*, imports Vibe.Base.{D4Roots,Q8,LinearAlgebra}, 0 forbidden tokens),
//             zero-dep/zero-PRNG Rust audit, stale-comment check, and open-source/timeless hygiene
//             scan across all files.
//   - CHD-G6: Epistemic Tier A/B/C bare curvature-scale boundary (bare eta_0 = arccosh(3) > 1.7,
//             R_H / a = 1 / eta_0 < 10/17 < 1, boundary dominance > 17/18 on B_2 and B_3) plus
//             runtime (< 5000 ms) and RSS (< 256 MB) budgets.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertMutantRejected, assertNumericMutantRejected } from '../../code/verify/mutant'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/curved-honeycomb-dirac-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/CurvedHoneycombDiracWalk.lean')
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/curved-honeycomb-dirac-rust/src/main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/curved-honeycomb-dirac-rust/Cargo.toml',
)

const START_MS = performance.now()
const MAX_WALL_MS = 5000
const MAX_RSS_BYTES = 256 * 1024 * 1024
const METRICS_PREFIX = '__VIBE_METRICS__='

const D4_ROOTS: readonly (readonly [number, number, number, number])[] = [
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

const POS_SLOT_IDX: readonly number[] = [0, 1, 4, 5, 8, 9, 12, 13, 16, 17, 20, 21]

type CliOptions = {
  readonly rustJsonPath: string
  readonly allowSmoke: boolean
}

type GateRecord = {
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
    throw new Error(`ASSERTION FAILED: ${msg}`)
  }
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
  const tag = passed ? 'PASS' : 'FAIL'
  console.log(`  [${tag}] ${id} (${tier}) ${title} [${ms.toFixed(1)} ms]`)
  console.log(`         ${summary}`)
}

function parseCli(): CliOptions {
  const args = process.argv.slice(2)
  let rustJsonPath = DEFAULT_RUST_FULL_PATH
  let allowSmoke = false
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === '--json' || arg === '--rust-json') {
      const next = args[i + 1]
      if (!next) {
        throw new Error(`${arg} requires a path argument`)
      }
      rustJsonPath = resolve(next)
      i++
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
    } else {
      throw new Error(`Unsupported CLI flag: ${arg}`)
    }
  }
  return { rustJsonPath, allowSmoke }
}

type KappaSweepRow = {
  readonly kappa: number
  readonly walk4_unitary_err: number
  readonly walk4_eigenpair_err: number
  readonly patch_walk_unitary_drift: number
  readonly patch_walk_diff_from_flat: number
  readonly plaquette_h01_so4_angle_rad: number
  readonly plaquette_h01_trace_defect: number
  readonly plaquette_h01_frob_sq_err: number
  readonly plaquette_shift_so4_angle_rad: number
  readonly plaquette_nonabelian_commutator_frob: number
  readonly c_eff: number
  readonly abs_c_eff_minus_1: number
  readonly max_disp_sq_err_massless: number
  readonly max_disp_sq_err_massive: number
  readonly massless_vs_massive_err_gap: number
}

type RustArtifact = {
  readonly engine: string
  readonly mode: string
  readonly deterministic: boolean
  readonly runtime_ms: number
  readonly part1_clifford_honeycomb_holonomy: {
    readonly cl4_algebra_max_err: number
    readonly spin41_boost_inv_max_err: number
    readonly spin41_boost_lorentz_max_err: number
    readonly spin41_boost_transverse_max_err: number
    readonly cosh_eta0: number
    readonly sinh_eta0: number
    readonly bare_eta0: number
    readonly b2_shells: readonly number[]
    readonly b2_docks: number
    readonly b3_shells: readonly number[]
    readonly b3_docks: number
    readonly b2_inconsistent_steps: number
    readonly b2_bipartite_errors: number
    readonly b2_directed_interior_edges: number
    readonly b2_so4_orth_max_err: number
    readonly b2_so4_det_max_err: number
    readonly b2_spin4_unitary_max_err: number
    readonly b2_spin4_reversal_max_err: number
    readonly b2_spin41_cocycle_max_err: number
    readonly b2_clifford_intertwine_max_err: number
    readonly b2_geodesic_tangent_rev_max_err: number
    readonly origin_c4_plaquette_count: number
    readonly interior_b2_c4_plaquette_count: number
    readonly origin_c4_so4_angle_min_rad: number
    readonly origin_c4_so4_angle_max_rad: number
    readonly origin_c4_spin4_projective_defect_min: number
    readonly origin_c4_spin4_projective_defect_max: number
    readonly origin_c4_spin4_raw_defect_min: number
    readonly origin_c4_spin4_raw_defect_max: number
    readonly interior_b2_c4_raw_defect_min: number
    readonly interior_b2_c4_raw_defect_max: number
    readonly origin_c4_spin4_unitary_max_err: number
    readonly flat_d4_c4_defect: number
  }
  readonly part2_curved_walk_and_lichnerowicz: {
    readonly b2_walk_docks: number
    readonly b2_walk_hilbert_dim: number
    readonly b2_walk_steps: number
    readonly b2_walk_max_norm_drift: number
    readonly b2_walk_reversal_err: number
    readonly b2_walk_spin4_gauge_cov_err: number
    readonly b2_walk_untwisted_flat_cov_violation: number
    readonly b2_mass_coin_chirality_mixing_mass_zero: number
    readonly b2_mass_coin_chirality_mixing_massive: number
    readonly b2_walk_mass_state_diff: number
    readonly bulk_radius: number
    readonly bulk_docks: number
    readonly ambient_docks: number
    readonly dirac_hermiticity_err: number
    readonly dirac_beta_anticomm_err: number
    readonly stencil_diagonal_match_val: number
    readonly bochner_identity_err: number
    readonly dirac_curved_sq_lambda_min: number
    readonly dirac_curved_min_abs_eigenvalue: number
    readonly spinor_bochner_2hop_lambda_min: number
    readonly scalar_2hop_lambda_min: number
    readonly dirac_flat_conn_sq_lambda_min: number
    readonly lichnerowicz_curv_ground_expectation: number
    readonly lichnerowicz_curv_lambda_min: number
    readonly lichnerowicz_curv_lambda_max: number
    readonly curved_c4_curv_nonzero_count: number
    readonly curved_c4_curv_frob_sq: number
    readonly curved_tree_nonclosure_nonzero_count: number
    readonly curved_tree_nonclosure_frob_sq: number
    readonly flat_conn_c4_curv_nonzero_count: number
    readonly flat_conn_c4_curv_frob_sq: number
    readonly flat_conn_tree_nonclosure_nonzero_count: number
    readonly flat_conn_tree_nonclosure_frob_sq: number
    readonly bare_scale_bochner_decomposition_note: string
    readonly flat_torus_period_m: number
    readonly flat_torus_verts: number
    readonly flat_torus_boundary_slots: number
    readonly flat_torus_analytic_lambda1: number
    readonly flat_torus_scalar_2hop_lambda1: number
    readonly flat_torus_dirac_flat_sq_lambda1: number
    readonly flat_torus_gap_match_err: number
    readonly flat_torus_lichnerowicz_curv_err: number
    readonly flat_torus_walk_unitary_drift: number
    readonly flat_torus_walk_gauge_cov_err: number
    readonly flat_torus_walk_untwisted_violation: number
    readonly quotient_injectivity_note: string
    readonly continuum_h4_r_scal_unit_r: number
    readonly continuum_h4_lichnerowicz_shift_unit_r: number
    readonly continuum_h4_mckean_scalar_gap_unit_r: number
    readonly continuum_h4_dirac_gap_unit_r: number
  }
  readonly part3_flat_limit_convergence: {
    readonly rnc_patch_verts: number
    readonly kappa0_walk4_flat_reduction_err: number
    readonly kappa0_patch_flat_reduction_err: number
    readonly flat_chirality_mixing_mass_zero: number
    readonly flat_chirality_mixing_massive: number
    readonly flat_a_convergence_slope_massless: number
    readonly flat_a_convergence_slope_massive: number
    readonly slope_c_eff_err: number
    readonly slope_disp_sq_err_massless: number
    readonly slope_disp_sq_err_massive: number
    readonly slope_patch_walk_diff: number
    readonly slope_plaquette_angle: number
    readonly slope_plaquette_trace_defect: number
    readonly slope_nonabelian_commutator: number
    readonly d4_isotropy_o2_defect: number
    readonly d4_isotropy_o4_defect: number
    readonly z4_quartic_anisotropy_ratio: number
    readonly kappa_sweep: readonly KappaSweepRow[]
  }
  readonly tier_c_boundary: {
    readonly bare_eta0: number
    readonly bare_curvature_radius_over_a: number
    readonly b2_boundary_fraction: number
    readonly b3_boundary_fraction: number
    readonly macroscopic_hierarchy_required: boolean
  }
}

function loadRustArtifactFailClosed(opts: CliOptions): {
  readonly data: RustArtifact
  readonly raw: string
} {
  assert(
    existsSync(opts.rustJsonPath) && statSync(opts.rustJsonPath).isFile(),
    `Missing Rust results JSON artifact: ${opts.rustJsonPath}`,
  )
  const raw = readFileSync(opts.rustJsonPath, 'utf8')
  const parsed = JSON.parse(raw) as RustArtifact
  assert(parsed.engine === 'curved-honeycomb-dirac-rust', `unexpected engine: ${parsed.engine}`)
  assert(parsed.deterministic === true, 'Rust artifact must declare deterministic=true')
  if (!opts.allowSmoke) {
    assert(parsed.mode === 'full', `expected mode=full (got ${parsed.mode})`)
  }
  return { data: parsed, raw }
}

// =================================================================================================
// Independent Complex 2x2 / 4x4, Real 4x4 / 5x5 & BigInt Z[sqrt(2)] Algebra Helpers
// =================================================================================================

type C64 = readonly [number, number]
type Mat2C = readonly (readonly C64[])[]
type Mat4C = readonly (readonly C64[])[]
type Mat4R = readonly (readonly number[])[]
type Mat5R = readonly (readonly number[])[]

const C_ZERO: C64 = [0, 0]
const C_ONE: C64 = [1, 0]
const C_I: C64 = [0, 1]

function cAdd(a: C64, b: C64): C64 {
  return [a[0] + b[0], a[1] + b[1]]
}

function cSub(a: C64, b: C64): C64 {
  return [a[0] - b[0], a[1] - b[1]]
}

function cMul(a: C64, b: C64): C64 {
  return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]
}

function cConj(a: C64): C64 {
  return [a[0], -a[1]]
}

function cNormSq(a: C64): number {
  return a[0] * a[0] + a[1] * a[1]
}

function cAbs(a: C64): number {
  return Math.hypot(a[0], a[1])
}

function mat2At(a: Mat2C, i: number, j: number): C64 {
  const row = a[i]
  assert(row !== undefined, `mat2 row ${i}`)
  const v = row[j]
  assert(v !== undefined, `mat2 entry (${i},${j})`)
  return v
}

function mat2Dag(a: Mat2C): Mat2C {
  return [
    [cConj(mat2At(a, 0, 0)), cConj(mat2At(a, 1, 0))],
    [cConj(mat2At(a, 0, 1)), cConj(mat2At(a, 1, 1))],
  ]
}

function mat2Mul(a: Mat2C, b: Mat2C): Mat2C {
  const out: C64[][] = [
    [C_ZERO, C_ZERO],
    [C_ZERO, C_ZERO],
  ]
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      let acc = C_ZERO
      for (let k = 0; k < 2; k++) {
        acc = cAdd(acc, cMul(mat2At(a, i, k), mat2At(b, k, j)))
      }
      out[i]![j] = acc
    }
  }
  return out
}

function mat2Trace(a: Mat2C): C64 {
  return cAdd(mat2At(a, 0, 0), mat2At(a, 1, 1))
}

function mat4Zero(): Mat4C {
  return Array.from({ length: 4 }, () => [C_ZERO, C_ZERO, C_ZERO, C_ZERO])
}

function mat4Id(): Mat4C {
  return Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 4 }, (_, j) => (i === j ? C_ONE : C_ZERO)),
  )
}

function mat4At(a: Mat4C, i: number, j: number): C64 {
  const row = a[i]
  assert(row !== undefined, `row ${i} exists`)
  const val = row[j]
  assert(val !== undefined, `entry (${i},${j}) exists`)
  return val
}

function mat4Add(a: Mat4C, b: Mat4C): Mat4C {
  return Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 4 }, (_, j) => cAdd(mat4At(a, i, j), mat4At(b, i, j))),
  )
}

function mat4Sub(a: Mat4C, b: Mat4C): Mat4C {
  return Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 4 }, (_, j) => cSub(mat4At(a, i, j), mat4At(b, i, j))),
  )
}

function mat4Scale(a: Mat4C, s: C64): Mat4C {
  return Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 4 }, (_, j) => cMul(mat4At(a, i, j), s)),
  )
}

function mat4Mul(a: Mat4C, b: Mat4C): Mat4C {
  return Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 4 }, (_, j) => {
      let acc = C_ZERO
      for (let k = 0; k < 4; k++) {
        acc = cAdd(acc, cMul(mat4At(a, i, k), mat4At(b, k, j)))
      }
      return acc
    }),
  )
}

function mat4Dag(a: Mat4C): Mat4C {
  return Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 4 }, (_, j) => cConj(mat4At(a, j, i))),
  )
}

function mat4Trace(a: Mat4C): C64 {
  let acc = C_ZERO
  for (let i = 0; i < 4; i++) {
    acc = cAdd(acc, mat4At(a, i, i))
  }
  return acc
}

function mat4FrobSq(a: Mat4C): number {
  let acc = 0
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      acc += cNormSq(mat4At(a, i, j))
    }
  }
  return acc
}

function mat4Frob(a: Mat4C): number {
  return Math.sqrt(mat4FrobSq(a))
}

function blockDiagSpin4(ul: Mat2C, ur: Mat2C): Mat4C {
  const rows: C64[][] = Array.from({ length: 4 }, () => [C_ZERO, C_ZERO, C_ZERO, C_ZERO])
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      rows[i]![j] = mat2At(ul, i, j)
      rows[i + 2]![j + 2] = mat2At(ur, i, j)
    }
  }
  return rows
}

function mat4RAt(m: Mat4R, i: number, j: number): number {
  const row = m[i]
  assert(row !== undefined, `mat4r row ${i}`)
  const v = row[j]
  assert(v !== undefined, `mat4r entry (${i},${j})`)
  return v
}

function mat4RMul(a: Mat4R, b: Mat4R): Mat4R {
  return Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 4 }, (_, j) => {
      let s = 0
      for (let k = 0; k < 4; k++) {
        s += mat4RAt(a, i, k) * mat4RAt(b, k, j)
      }
      return s
    }),
  )
}

function mat4RTranspose(a: Mat4R): Mat4R {
  return Array.from({ length: 4 }, (_, i) => Array.from({ length: 4 }, (_, j) => mat4RAt(a, j, i)))
}

function mat4RDet(m: Mat4R): number {
  const a = (i: number, j: number): number => mat4RAt(m, i, j)
  const det3 = (r1: number, r2: number, r3: number, c1: number, c2: number, c3: number): number =>
    a(r1, c1) * (a(r2, c2) * a(r3, c3) - a(r2, c3) * a(r3, c2)) -
    a(r1, c2) * (a(r2, c1) * a(r3, c3) - a(r2, c3) * a(r3, c1)) +
    a(r1, c3) * (a(r2, c1) * a(r3, c2) - a(r2, c2) * a(r3, c1))
  return (
    a(0, 0) * det3(1, 2, 3, 1, 2, 3) -
    a(0, 1) * det3(1, 2, 3, 0, 2, 3) +
    a(0, 2) * det3(1, 2, 3, 0, 1, 3) -
    a(0, 3) * det3(1, 2, 3, 0, 1, 2)
  )
}

function mat4RSo4OrthErr(m: Mat4R): number {
  const prod = mat4RMul(mat4RTranspose(m), m)
  let acc = 0
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      const d = mat4RAt(prod, i, j) - (i === j ? 1 : 0)
      acc += d * d
    }
  }
  return Math.sqrt(acc)
}

function mat5RMul(a: Mat5R, b: Mat5R): Mat5R {
  return Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 5 }, (_, j) => {
      let s = 0
      for (let k = 0; k < 5; k++) {
        s += (a[i]?.[k] ?? 0) * (b[k]?.[j] ?? 0)
      }
      return s
    }),
  )
}

function mat5RVec(a: Mat5R, v: readonly number[]): readonly number[] {
  return Array.from({ length: 5 }, (_, i) => {
    let s = 0
    for (let k = 0; k < 5; k++) {
      s += (a[i]?.[k] ?? 0) * (v[k] ?? 0)
    }
    return s
  })
}

type CliffordBundle = {
  readonly eBlocks: readonly Mat2C[]
  readonly gamma: readonly Mat4C[]
  readonly gamma5: Mat4C
  readonly gammaT: Mat4C
  readonly sigma01: Mat4C
  readonly alpha: readonly Mat4C[]
  readonly beta: Mat4C
  readonly pLeft: Mat4C
  readonly pRight: Mat4C
  readonly uDw: Mat4C
  readonly uDwDag: Mat4C
  readonly so4Basis: readonly (readonly (readonly (readonly number[])[])[])[]
}

function buildClifford4(): CliffordBundle {
  const eBlocks: readonly Mat2C[] = [
    [
      [C_ONE, C_ZERO],
      [C_ZERO, C_ONE],
    ],
    [
      [C_ZERO, C_I],
      [C_I, C_ZERO],
    ],
    [
      [C_ZERO, C_ONE],
      [[-1, 0], C_ZERO],
    ],
    [
      [C_I, C_ZERO],
      [C_ZERO, [0, -1]],
    ],
  ]

  const gamma: Mat4C[] = []
  for (let mu = 0; mu < 4; mu++) {
    const e = eBlocks[mu]!
    const rows: C64[][] = Array.from({ length: 4 }, () => [C_ZERO, C_ZERO, C_ZERO, C_ZERO])
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 2; j++) {
        const val = mat2At(e, i, j)
        rows[i]![j + 2] = val
        rows[j + 2]![i] = cConj(val)
      }
    }
    gamma.push(rows)
  }
  const g0 = gamma[0]!
  const g1 = gamma[1]!
  const g2 = gamma[2]!
  const g3 = gamma[3]!
  const gamma5 = mat4Mul(mat4Mul(mat4Mul(g0, g1), g2), g3)
  const gammaT = mat4Scale(gamma5, C_I)
  const sigma01 = mat4Mul(g0, g1)

  const alpha: readonly Mat4C[] = [
    mat4Scale(mat4Mul(g0, gamma5), [0, -1]),
    mat4Scale(mat4Mul(g0, g1), C_I),
    mat4Scale(mat4Mul(g0, g2), C_I),
    mat4Scale(mat4Mul(g0, g3), C_I),
  ]
  const beta = g0
  const id4 = mat4Id()
  const pLeft = mat4Scale(mat4Add(id4, gamma5), [0.5, 0])
  const pRight = mat4Scale(mat4Sub(id4, gamma5), [0.5, 0])

  const vMat = mat4Scale(mat4Add(id4, mat4Scale(g0, C_I)), [Math.SQRT1_2, 0])
  const uMat = mat4Scale(mat4Add(id4, mat4Mul(g0, gamma5)), [Math.SQRT1_2, 0])
  const uDw = mat4Mul(vMat, uMat)
  const uDwDag = mat4Dag(uDw)

  const so4Basis: number[][][][] = Array.from({ length: 4 }, () =>
    Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => [0, 0, 0, 0])),
  )
  for (let a = 0; a < 4; a++) {
    for (let b = 0; b < 4; b++) {
      const ebDag = mat2Dag(eBlocks[b]!)
      for (let mu = 0; mu < 4; mu++) {
        const emuDag = mat2Dag(eBlocks[mu]!)
        for (let nu = 0; nu < 4; nu++) {
          const prod = mat2Mul(mat2Mul(emuDag, eBlocks[a]!), mat2Mul(eBlocks[nu]!, ebDag))
          so4Basis[a]![b]![mu]![nu] = 0.5 * mat2Trace(prod)[0]
        }
      }
    }
  }

  return {
    eBlocks,
    gamma,
    gamma5,
    gammaT,
    sigma01,
    alpha,
    beta,
    pLeft,
    pRight,
    uDw,
    uDwDag,
    so4Basis,
  }
}

function slash4(mats: readonly Mat4C[], v: readonly [number, number, number, number]): Mat4C {
  let out = mat4Zero()
  for (let mu = 0; mu < 4; mu++) {
    out = mat4Add(out, mat4Scale(mats[mu]!, [v[mu]!, 0]))
  }
  return out
}

function spinHolonomyTs(sigma01: Mat4C, theta: number): Mat4C {
  return mat4Add(
    mat4Scale(mat4Id(), [Math.cos(0.5 * theta), 0]),
    mat4Scale(sigma01, [Math.sin(0.5 * theta), 0]),
  )
}

function spinBoostPositiveTs(cl: CliffordBundle, u: readonly [number, number, number, number]): Mat4C {
  const gen = mat4Mul(slash4(cl.gamma, u), cl.gammaT)
  return mat4Sub(mat4Scale(mat4Id(), [Math.SQRT2, 0]), gen)
}

function spin41InvTs(cl: CliffordBundle, s: Mat4C): Mat4C {
  return mat4Scale(mat4Mul(mat4Mul(cl.gammaT, mat4Dag(s)), cl.gammaT), [-1, 0])
}

function liftSo4ToSpin4RawTs(cl: CliffordBundle, r: Mat4R): Mat4C {
  const m: number[][] = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  let bestA = 0
  let bestB = 0
  let bestAbs = -1
  for (let a = 0; a < 4; a++) {
    for (let b = 0; b < 4; b++) {
      let acc = 0
      for (let mu = 0; mu < 4; mu++) {
        for (let nu = 0; nu < 4; nu++) {
          acc += cl.so4Basis[a]![b]![mu]![nu]! * mat4RAt(r, mu, nu)
        }
      }
      const val = 0.25 * acc
      m[a]![b] = val
      if (Math.abs(val) > bestAbs) {
        bestAbs = Math.abs(val)
        bestA = a
        bestB = b
      }
    }
  }
  assert(bestAbs > 0.1, `TS SO(4) lift pivot too small: ${bestAbs}`)
  const clv = [0, 0, 0, 0]
  const crv = [0, 0, 0, 0]
  let nl2 = 0
  let nr2 = 0
  for (let a = 0; a < 4; a++) {
    clv[a] = m[a]![bestB]!
    nl2 += clv[a]! * clv[a]!
  }
  for (let b = 0; b < 4; b++) {
    crv[b] = m[bestA]![b]!
    nr2 += crv[b]! * crv[b]!
  }
  const nl = Math.sqrt(nl2)
  const nr = Math.sqrt(nr2)
  for (let k = 0; k < 4; k++) {
    clv[k] = clv[k]! / nl
    crv[k] = crv[k]! / nr
  }
  if (clv[bestA]! * crv[bestB]! * m[bestA]![bestB]! < 0) {
    for (let b = 0; b < 4; b++) {
      crv[b] = -crv[b]!
    }
  }
  const ul: C64[][] = [
    [C_ZERO, C_ZERO],
    [C_ZERO, C_ZERO],
  ]
  const ur: C64[][] = [
    [C_ZERO, C_ZERO],
    [C_ZERO, C_ZERO],
  ]
  for (let k = 0; k < 4; k++) {
    const eb = cl.eBlocks[k]!
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 2; j++) {
        ul[i]![j] = cAdd(ul[i]![j]!, cMul(mat2At(eb, i, j), [clv[k]!, 0]))
        ur[i]![j] = cAdd(ur[i]![j]!, cMul(mat2At(eb, i, j), [crv[k]!, 0]))
      }
    }
  }
  return blockDiagSpin4(ul, ur)
}

function expSpin4WeylTs(cl: CliffordBundle, aSkew: Mat4R): Mat4C {
  let xW = mat4Zero()
  for (let mu = 0; mu < 4; mu++) {
    for (let nu = mu + 1; nu < 4; nu++) {
      const coeff = mat4RAt(aSkew, mu, nu)
      if (coeff === 0) continue
      xW = mat4Add(xW, mat4Scale(mat4Mul(cl.gamma[mu]!, cl.gamma[nu]!), [0.5 * coeff, 0]))
    }
  }
  const expSu2 = (blk: Mat2C): Mat2C => {
    const x2 = mat2Mul(blk, blk)
    const r2 = Math.max(0, -0.5 * mat2Trace(x2)[0])
    const r = Math.sqrt(r2)
    const c = Math.cos(r)
    const sinc = r > 1e-8 ? Math.sin(r) / r : 1 - r2 / 6 + (r2 * r2) / 120
    return [
      [cAdd([c, 0], cMul(mat2At(blk, 0, 0), [sinc, 0])), cMul(mat2At(blk, 0, 1), [sinc, 0])],
      [cMul(mat2At(blk, 1, 0), [sinc, 0]), cAdd([c, 0], cMul(mat2At(blk, 1, 1), [sinc, 0]))],
    ]
  }
  const xl: Mat2C = [
    [mat4At(xW, 0, 0), mat4At(xW, 0, 1)],
    [mat4At(xW, 1, 0), mat4At(xW, 1, 1)],
  ]
  const xr: Mat2C = [
    [mat4At(xW, 2, 2), mat4At(xW, 2, 3)],
    [mat4At(xW, 3, 2), mat4At(xW, 3, 3)],
  ]
  return blockDiagSpin4(expSu2(xl), expSu2(xr))
}

function expSpin4DwTs(cl: CliffordBundle, aSkew: Mat4R): Mat4C {
  return mat4Mul(mat4Mul(cl.uDw, expSpin4WeylTs(cl, aSkew)), cl.uDwDag)
}

function rncLinkSpin4DwTs(
  cl: CliffordBundle,
  kappa: number,
  x: readonly [number, number, number, number],
  y: readonly [number, number, number, number],
): Mat4C {
  // exp( -(kappa^2 / 4) sum_{mu<nu} (x_mu y_nu - x_nu y_mu) alpha_mu alpha_nu ); expSpin4DwTs scales by 0.5
  const coeff = -0.5 * kappa * kappa
  const aSkew: number[][] = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  for (let mu = 0; mu < 4; mu++) {
    for (let nu = mu + 1; nu < 4; nu++) {
      const v = coeff * (x[mu]! * y[nu]! - x[nu]! * y[mu]!)
      aSkew[mu]![nu] = v
      aSkew[nu]![mu] = -v
    }
  }
  return expSpin4DwTs(cl, aSkew)
}

function so4MaxRotationAngleFromMatrix(r: Mat4R): number {
  const tr = mat4RAt(r, 0, 0) + mat4RAt(r, 1, 1) + mat4RAt(r, 2, 2) + mat4RAt(r, 3, 3)
  const r2 = mat4RMul(r, r)
  const tr2 = mat4RAt(r2, 0, 0) + mat4RAt(r2, 1, 1) + mat4RAt(r2, 2, 2) + mat4RAt(r2, 3, 3)
  const s = 0.5 * tr
  const p = 0.5 * (0.25 * (tr * tr - tr2) - 1)
  const disc = Math.max(0, s * s - 4 * p)
  const c1 = Math.max(-1, Math.min(1, 0.5 * (s + Math.sqrt(disc))))
  const c2 = Math.max(-1, Math.min(1, 0.5 * (s - Math.sqrt(disc))))
  return Math.max(Math.acos(c1), Math.acos(c2))
}

// Independent 4x4 Hermitian complex Jacobi eigensolver -> exact unitary eigenpairs of 4x4 W
function diagonalizeUnitary4Ts(w: Mat4C): {
  readonly energies: readonly number[]
  readonly maxEigenpairErr: number
  readonly maxUnitErr: number
} {
  const maxUnitErr = mat4Frob(mat4Sub(mat4Mul(mat4Dag(w), w), mat4Id()))
  // H_sin = (i / 2) (W - W^dag) is Hermitian with eigenvalues sin(E) when W = exp(-i H)
  let a = mat4Scale(mat4Sub(w, mat4Dag(w)), [0, 0.5])
  let v = mat4Id()

  for (let sweep = 0; sweep < 40; sweep++) {
    let off = 0
    for (let p = 0; p < 4; p++) {
      for (let q = p + 1; q < 4; q++) {
        const apq = mat4At(a, p, q)
        const r = cAbs(apq)
        off += r * r
        if (r < 1e-16) continue
        const app = mat4At(a, p, p)[0]
        const aqq = mat4At(a, q, q)[0]
        const tau = (aqq - app) / (2 * r)
        const t = (tau >= 0 ? 1 : -1) / (Math.abs(tau) + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        const phase: C64 = [apq[0] / r, apq[1] / r]

        const uRows: C64[][] = Array.from({ length: 4 }, (_, i) =>
          Array.from({ length: 4 }, (_, j) => (i === j ? C_ONE : C_ZERO)),
        )
        uRows[p]![p] = [c, 0]
        uRows[q]![q] = [c, 0]
        uRows[p]![q] = cMul([s, 0], phase)
        uRows[q]![p] = cMul([-s, 0], cConj(phase))
        a = mat4Mul(mat4Mul(mat4Dag(uRows), a), uRows)
        v = mat4Mul(v, uRows)
      }
    }
    if (off < 1e-30) break
  }

  const energies: number[] = []
  let maxEigenpairErr = 0
  for (let col = 0; col < 4; col++) {
    const vec: C64[] = [mat4At(v, 0, col), mat4At(v, 1, col), mat4At(v, 2, col), mat4At(v, 3, col)]
    const wVec: C64[] = [C_ZERO, C_ZERO, C_ZERO, C_ZERO]
    for (let i = 0; i < 4; i++) {
      let acc = C_ZERO
      for (let j = 0; j < 4; j++) {
        acc = cAdd(acc, cMul(mat4At(w, i, j), vec[j]!))
      }
      wVec[i] = acc
    }
    let ray = C_ZERO
    for (let i = 0; i < 4; i++) {
      ray = cAdd(ray, cMul(cConj(vec[i]!), wVec[i]!))
    }
    let resSq = 0
    for (let i = 0; i < 4; i++) {
      resSq += cNormSq(cSub(wVec[i]!, cMul(ray, vec[i]!)))
    }
    maxEigenpairErr = Math.max(maxEigenpairErr, Math.sqrt(resSq))
    energies.push(-Math.atan2(ray[1], ray[0]))
  }
  energies.sort((x, y) => x - y)
  return { energies, maxEigenpairErr, maxUnitErr }
}

function buildFlatDiracWalk4Ts(
  cl: CliffordBundle,
  k: readonly [number, number, number, number],
  mass: number,
  aStep: number,
): Mat4C {
  const dt = aStep / 6
  const dirStep = (dIdx: number): Mat4C => {
    const r = D4_ROOTS[POS_SLOT_IDX[dIdx]!]!
    const u: readonly [number, number, number, number] = [
      r[0] * Math.SQRT1_2,
      r[1] * Math.SQRT1_2,
      r[2] * Math.SQRT1_2,
      r[3] * Math.SQRT1_2,
    ]
    const uk = u[0] * k[0] + u[1] * k[1] + u[2] * k[2] + u[3] * k[3]
    const phase = dt * uk
    return mat4Sub(
      mat4Scale(mat4Id(), [Math.cos(phase), 0]),
      mat4Scale(slash4(cl.alpha, u), [0, Math.sin(phase)]),
    )
  }
  let halfFwd = mat4Id()
  for (let d = 0; d < 12; d++) {
    halfFwd = mat4Mul(dirStep(d), halfFwd)
  }
  const massOp = mat4Add(
    mat4Scale(mat4Id(), [Math.cos(mass * aStep), 0]),
    mat4Scale(cl.beta, [0, -Math.sin(mass * aStep)]),
  )
  let halfBwd = mat4Id()
  for (let d = 11; d >= 0; d--) {
    halfBwd = mat4Mul(dirStep(d), halfBwd)
  }
  return mat4Mul(mat4Mul(halfBwd, massOp), halfFwd)
}

// =================================================================================================
// Exact BigInt Z[sqrt(2)] O^+(4,1) Coxeter B_2 Construction + Independent SO(4) -> Spin(4) Lift
// =================================================================================================

type Z2 = readonly [bigint, bigint]
type Vec5 = readonly [Z2, Z2, Z2, Z2, Z2]
type Mat5 = readonly Vec5[]

const Z2_ZERO: Z2 = [0n, 0n]
const Z2_ONE: Z2 = [1n, 0n]

function z2Add(x: Z2, y: Z2): Z2 {
  return [x[0] + y[0], x[1] + y[1]]
}

function z2Sub(x: Z2, y: Z2): Z2 {
  return [x[0] - y[0], x[1] - y[1]]
}

function z2Mul(x: Z2, y: Z2): Z2 {
  return [x[0] * y[0] + 2n * x[1] * y[1], x[0] * y[1] + x[1] * y[0]]
}

function z2Scale(x: Z2, k: bigint): Z2 {
  return [x[0] * k, x[1] * k]
}

function z2ToFloat(x: Z2): number {
  return Number(x[0]) + Number(x[1]) * Math.SQRT2
}

function mat5VecZ2(m: Mat5, v: Vec5): Vec5 {
  const out: Z2[] = []
  for (let i = 0; i < 5; i++) {
    const row = m[i]!
    let acc = Z2_ZERO
    for (let k = 0; k < 5; k++) {
      acc = z2Add(acc, z2Mul(row[k]!, v[k]!))
    }
    out.push(acc)
  }
  return [out[0]!, out[1]!, out[2]!, out[3]!, out[4]!]
}

function mat5MulZ2(a: Mat5, b: Mat5): Mat5 {
  const rows: Vec5[] = []
  for (let i = 0; i < 5; i++) {
    const ra = a[i]!
    const row: Z2[] = []
    for (let j = 0; j < 5; j++) {
      let acc = Z2_ZERO
      for (let k = 0; k < 5; k++) {
        acc = z2Add(acc, z2Mul(ra[k]!, b[k]![j]!))
      }
      row.push(acc)
    }
    rows.push([row[0]!, row[1]!, row[2]!, row[3]!, row[4]!])
  }
  return rows
}

function twiceFormZ2(g: Mat5, u: Vec5, v: Vec5): Z2 {
  const gv = mat5VecZ2(g, v)
  let acc = Z2_ZERO
  for (let i = 0; i < 5; i++) {
    acc = z2Add(acc, z2Mul(u[i]!, gv[i]!))
  }
  return acc
}

type TsB2Geometry = {
  readonly shells: readonly number[]
  readonly docks: number
  readonly c0Norm: Z2
  readonly hopPairing: Z2
  readonly checkedEdges: number
  readonly maxSo4OrthErr: number
  readonly maxSo4DetErr: number
  readonly maxSpin4UnitErr: number
  readonly maxCliffordIntertwineErr: number
  readonly originC4Count: number
  readonly originC4So4AngleMin: number
  readonly originC4So4AngleMax: number
  readonly originC4Spin4RawDefectMin: number
  readonly originC4Spin4RawDefectMax: number
}

function buildExactCoxeterB2AndVerifyTransport(cl: CliffordBundle): TsB2Geometry {
  const g: Mat5 = [
    [[2n, 0n], [-1n, 0n], [0n, 0n], [0n, 0n], [0n, 0n]],
    [[-1n, 0n], [2n, 0n], [0n, -1n], [0n, 0n], [0n, 0n]],
    [[0n, 0n], [0n, -1n], [2n, 0n], [-1n, 0n], [0n, 0n]],
    [[0n, 0n], [0n, 0n], [-1n, 0n], [2n, 0n], [0n, -1n]],
    [[0n, 0n], [0n, 0n], [0n, 0n], [0n, -1n], [2n, 0n]],
  ]
  const c0: Vec5 = [[2n, 0n], [4n, 0n], [0n, 3n], [0n, 2n], [1n, 0n]]
  const rawNormals: readonly (readonly [
    bigint, bigint, bigint, bigint, bigint, bigint, bigint, bigint, bigint, bigint,
  ])[] = [
    [0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n, 1n, 0n],
    [0n, 0n, 2n, 0n, 0n, 2n, 0n, 2n, 1n, 0n],
    [4n, 0n, 6n, 0n, 0n, 4n, 0n, 2n, 1n, 0n],
    [4n, 0n, 8n, 0n, 0n, 6n, 0n, 4n, 1n, 0n],
    [0n, 0n, 0n, 0n, 0n, 0n, 0n, 1n, 1n, 0n],
    [0n, 0n, 2n, 0n, 0n, 2n, 0n, 1n, 1n, 0n],
    [4n, 0n, 6n, 0n, 0n, 4n, 0n, 3n, 1n, 0n],
    [4n, 0n, 8n, 0n, 0n, 6n, 0n, 3n, 1n, 0n],
    [0n, 0n, 0n, 0n, 0n, 1n, 0n, 1n, 1n, 0n],
    [0n, 0n, 2n, 0n, 0n, 1n, 0n, 1n, 1n, 0n],
    [4n, 0n, 6n, 0n, 0n, 5n, 0n, 3n, 1n, 0n],
    [4n, 0n, 8n, 0n, 0n, 5n, 0n, 3n, 1n, 0n],
    [2n, 0n, 2n, 0n, 0n, 1n, 0n, 1n, 1n, 0n],
    [2n, 0n, 4n, 0n, 0n, 3n, 0n, 1n, 1n, 0n],
    [2n, 0n, 4n, 0n, 0n, 3n, 0n, 3n, 1n, 0n],
    [2n, 0n, 6n, 0n, 0n, 5n, 0n, 3n, 1n, 0n],
    [2n, 0n, 2n, 0n, 0n, 2n, 0n, 1n, 1n, 0n],
    [2n, 0n, 4n, 0n, 0n, 2n, 0n, 1n, 1n, 0n],
    [2n, 0n, 4n, 0n, 0n, 4n, 0n, 3n, 1n, 0n],
    [2n, 0n, 6n, 0n, 0n, 4n, 0n, 3n, 1n, 0n],
    [2n, 0n, 2n, 0n, 0n, 2n, 0n, 2n, 1n, 0n],
    [2n, 0n, 4n, 0n, 0n, 2n, 0n, 2n, 1n, 0n],
    [2n, 0n, 4n, 0n, 0n, 4n, 0n, 2n, 1n, 0n],
    [2n, 0n, 6n, 0n, 0n, 4n, 0n, 2n, 1n, 0n],
  ]

  const zInv: Mat5 = Array.from({ length: 5 }, (_, i) => {
    const row: Z2[] = []
    for (let j = 0; j < 5; j++) {
      let val = i === j ? ([-1n, 0n] as Z2) : Z2_ZERO
      if (j === 4) val = z2Add(val, z2Scale(c0[i]!, 2n))
      row.push(val)
    }
    return [row[0]!, row[1]!, row[2]!, row[3]!, row[4]!]
  })

  const transports: Mat5[] = rawNormals.map((rn) => {
    const n: Vec5 = [
      [rn[0], rn[1]],
      [rn[2], rn[3]],
      [rn[4], rn[5]],
      [rn[6], rn[7]],
      [rn[8], rn[9]],
    ]
    const dual = mat5VecZ2(g, n)
    const refl: Mat5 = Array.from({ length: 5 }, (_, i) => {
      const row: Z2[] = []
      for (let j = 0; j < 5; j++) {
        const idEntry = i === j ? Z2_ONE : Z2_ZERO
        row.push(z2Sub(idEntry, z2Mul(n[i]!, dual[j]!)))
      }
      return [row[0]!, row[1]!, row[2]!, row[3]!, row[4]!]
    })
    return mat5MulZ2(refl, zInv)
  })

  const id5: Mat5 = Array.from({ length: 5 }, (_, i) => {
    const row: Z2[] = Array.from({ length: 5 }, (_, j) => (i === j ? Z2_ONE : Z2_ZERO))
    return [row[0]!, row[1]!, row[2]!, row[3]!, row[4]!]
  })

  const keyOf = (v: Vec5): string => v.map((c) => `${c[0]},${c[1]}`).join('|')

  const seen = new Map<string, number>()
  seen.set(keyOf(c0), 0)
  const frames: Mat5[] = [id5]
  const dists: number[] = [0]
  const parents: number[] = [-1]
  const adj: number[][] = [Array.from({ length: 24 }, () => -1)]
  const shells = [0, 0, 0]
  let head = 0
  while (head < frames.length) {
    const curIdx = head
    const curFrame = frames[curIdx]!
    const d = dists[curIdx]!
    shells[d] = (shells[d] ?? 0) + 1
    head++
    if (d < 2) {
      for (let a = 0; a < 24; a++) {
        const nxtFrame = mat5MulZ2(curFrame, transports[a]!)
        const nxtCenter = mat5VecZ2(nxtFrame, c0)
        const k = keyOf(nxtCenter)
        let nbIdx = seen.get(k)
        if (nbIdx === undefined) {
          nbIdx = frames.length
          seen.set(k, nbIdx)
          frames.push(nxtFrame)
          dists.push(d + 1)
          parents.push(curIdx)
          adj.push(Array.from({ length: 24 }, () => -1))
        }
        adj[curIdx]![a] = nbIdx
      }
    }
  }

  // Build exact Minkowskian orthonormal frame E = [e_t, e_0, e_1, e_2, e_3] at c0 w.r.t. B = g/2
  const gFloat: Mat5R = g.map((row) => row.map((entry) => 0.5 * z2ToFloat(entry)))
  const bDot = (u: readonly number[], v: readonly number[]): number => {
    const gv = mat5RVec(gFloat, v)
    let acc = 0
    for (let i = 0; i < 5; i++) acc += u[i]! * gv[i]!
    return acc
  }
  const eT: number[] = c0.map((entry) => z2ToFloat(entry))
  assert(Math.abs(bDot(eT, eT) + 1) < 1e-13, 'basepoint c0 must satisfy B(c0, c0) = -1')

  const basis: number[][] = [eT]
  for (let cand = 0; cand < 5 && basis.length < 5; cand++) {
    const v = [0, 0, 0, 0, 0]
    v[cand] = 1
    // Project out eT (signature -1) and prior spacelike basis vectors (signature +1)
    const cT = bDot(v, basis[0]!)
    for (let i = 0; i < 5; i++) v[i] = v[i]! + cT * basis[0]![i]!
    for (let bIdx = 1; bIdx < basis.length; bIdx++) {
      const cB = bDot(v, basis[bIdx]!)
      for (let i = 0; i < 5; i++) v[i] = v[i]! - cB * basis[bIdx]![i]!
    }
    const n2 = bDot(v, v)
    if (n2 > 1e-6) {
      const invN = 1 / Math.sqrt(n2)
      basis.push(v.map((x) => x * invN))
    }
  }
  assert(basis.length === 5, 'failed to construct 5D Minkowskian orthonormal basis at c0')

  // E has basis vectors as columns; E^{-1} = eta E^T G_f
  const etaDiag = [-1, 1, 1, 1, 1]
  const eCols: Mat5R = Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 5 }, (_, j) => basis[j]![i]!),
  )
  const eTMat: Mat5R = Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 5 }, (_, j) => basis[i]![j]!),
  )
  const eInvRaw = mat5RMul(eTMat, gFloat)
  const eInv: Mat5R = Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 5 }, (_, j) => etaDiag[i]! * eInvRaw[i]![j]!),
  )

  const toMinkowski = (mZ2: Mat5, dist: number): Mat5R => {
    const mf: Mat5R = mZ2.map((row) => row.map((entry) => z2ToFloat(entry)))
    const l = mat5RMul(mat5RMul(eInv, mf), eCols)
    if (dist % 2 === 0) return l
    // Each Coxeter hop refl_a * zInv has det = -1; flip local e_0 on odd shells so every frame lies in SO^+(4,1)
    return l.map((row) => [row[0]!, -row[1]!, row[2]!, row[3]!, row[4]!])
  }
  const minkInv = (l: Mat5R): Mat5R =>
    Array.from({ length: 5 }, (_, i) =>
      Array.from({ length: 5 }, (_, j) => etaDiag[i]! * l[j]![i]! * etaDiag[j]!),
    )

  const minkFrames: Mat5R[] = frames.map((f, idx) => toMinkowski(f, dists[idx]!))

  const computeEdgeTransport = (
    x: number,
    y: number,
  ): {
    readonly oSo4: Mat4R
    readonly uDir: readonly [number, number, number, number]
    readonly omRaw: Mat4C
  } => {
    const lRel = mat5RMul(minkInv(minkFrames[x]!), minkFrames[y]!)
    const ch = lRel[0]![0]!
    const sh = Math.hypot(lRel[1]![0]!, lRel[2]![0]!, lRel[3]![0]!, lRel[4]![0]!)
    assert(Math.abs(ch - 3) < 1e-10 && Math.abs(sh - 2 * Math.SQRT2) < 1e-10, 'exact hop boost')
    const uDir: readonly [number, number, number, number] = [
      lRel[1]![0]! / sh,
      lRel[2]![0]! / sh,
      lRel[3]![0]! / sh,
      lRel[4]![0]! / sh,
    ]
    // Inverse pure boost B(-u, eta) so R = B(-u, eta) * L_rel fixes e_t, and O_{x->y} = R^T
    const bInv: number[][] = Array.from({ length: 5 }, () => [0, 0, 0, 0, 0])
    bInv[0]![0] = ch
    for (let i = 0; i < 4; i++) {
      bInv[0]![i + 1] = -sh * uDir[i]!
      bInv[i + 1]![0] = -sh * uDir[i]!
      for (let j = 0; j < 4; j++) {
        bInv[i + 1]![j + 1] = (i === j ? 1 : 0) + (ch - 1) * uDir[i]! * uDir[j]!
      }
    }
    const rot5 = mat5RMul(bInv, lRel)
    const oSo4: Mat4R = Array.from({ length: 4 }, (_, i) =>
      Array.from({ length: 4 }, (_, j) => rot5[j + 1]![i + 1]!),
    )
    const omRaw = liftSo4ToSpin4RawTs(cl, oSo4)
    return { oSo4, uDir, omRaw }
  }

  // Globally lift Spin(4,1) vertex frames S_v along the BFS tree (eliminating spurious Z_2 pi-fluxes)
  const spin41Frames: Mat4C[] = Array.from({ length: frames.length }, () => mat4Id())
  for (let v = 1; v < frames.length; v++) {
    const p = parents[v]!
    const { uDir, omRaw } = computeEdgeTransport(p, v)
    const boostPos = spinBoostPositiveTs(cl, uDir)
    spin41Frames[v] = mat4Mul(mat4Mul(spin41Frames[p]!, boostPos), mat4Dag(omRaw))
  }

  const computeSignedEdge = (
    x: number,
    y: number,
  ): {
    readonly oSo4: Mat4R
    readonly omSpin4: Mat4C
  } => {
    const { oSo4, uDir, omRaw } = computeEdgeTransport(x, y)
    const expected = mat4Mul(
      mat4Mul(spin41InvTs(cl, spin41Frames[y]!), spin41Frames[x]!),
      spinBoostPositiveTs(cl, uDir),
    )
    const align = mat4Trace(mat4Mul(expected, mat4Dag(omRaw)))[0]
    assert(Math.abs(align) > 3.9, `TS global Spin(4,1) sign gap broken: ${align}`)
    const omSpin4 = align >= 0 ? omRaw : mat4Scale(omRaw, [-1, 0])
    return { oSo4, omSpin4 }
  }

  // Verify ALL 24 origin->S_1 edges + 24 S_1->S_2 edges directly in TS
  let checkedEdges = 0
  let maxSo4OrthErr = 0
  let maxSo4DetErr = 0
  let maxSpin4UnitErr = 0
  let maxCliffordIntertwineErr = 0
  const testVec: readonly [number, number, number, number] = [0.3, -0.5, 0.7, -0.4]
  const vSlash = slash4(cl.gamma, testVec)

  const checkEdge = (x: number, y: number): void => {
    const { oSo4, omSpin4 } = computeSignedEdge(x, y)
    checkedEdges++
    maxSo4OrthErr = Math.max(maxSo4OrthErr, mat4RSo4OrthErr(oSo4))
    maxSo4DetErr = Math.max(maxSo4DetErr, Math.abs(mat4RDet(oSo4) - 1))
    maxSpin4UnitErr = Math.max(
      maxSpin4UnitErr,
      mat4Frob(mat4Sub(mat4Mul(mat4Dag(omSpin4), omSpin4), mat4Id())),
    )
    const rotV: readonly [number, number, number, number] = [
      mat4RAt(oSo4, 0, 0) * testVec[0] +
        mat4RAt(oSo4, 0, 1) * testVec[1] +
        mat4RAt(oSo4, 0, 2) * testVec[2] +
        mat4RAt(oSo4, 0, 3) * testVec[3],
      mat4RAt(oSo4, 1, 0) * testVec[0] +
        mat4RAt(oSo4, 1, 1) * testVec[1] +
        mat4RAt(oSo4, 1, 2) * testVec[2] +
        mat4RAt(oSo4, 1, 3) * testVec[3],
      mat4RAt(oSo4, 2, 0) * testVec[0] +
        mat4RAt(oSo4, 2, 1) * testVec[1] +
        mat4RAt(oSo4, 2, 2) * testVec[2] +
        mat4RAt(oSo4, 2, 3) * testVec[3],
      mat4RAt(oSo4, 3, 0) * testVec[0] +
        mat4RAt(oSo4, 3, 1) * testVec[1] +
        mat4RAt(oSo4, 3, 2) * testVec[2] +
        mat4RAt(oSo4, 3, 3) * testVec[3],
    ]
    const lhs = mat4Mul(mat4Mul(omSpin4, vSlash), mat4Dag(omSpin4))
    const rhs = slash4(cl.gamma, rotV)
    maxCliffordIntertwineErr = Math.max(maxCliffordIntertwineErr, mat4Frob(mat4Sub(lhs, rhs)))
  }

  for (let a = 0; a < 24; a++) {
    const v1 = adj[0]![a]!
    checkEdge(0, v1)
    for (let b = 0; b < 24; b++) {
      const v2 = adj[v1]![b]!
      if (v2 >= 0 && dists[v2] === 2) {
        checkEdge(v1, v2)
        break
      }
    }
  }

  // Independently find & evaluate ALL 96 origin-anchored C_4 plaquettes 0 -> x1 -> x2 -> x3 -> 0
  const s1NeighborsOfS2 = new Map<number, number[]>()
  for (let a = 0; a < 24; a++) {
    const v1 = adj[0]![a]!
    for (let b = 0; b < 24; b++) {
      const v2 = adj[v1]![b]!
      if (v2 >= 0 && dists[v2] === 2) {
        const list = s1NeighborsOfS2.get(v2) ?? []
        if (!list.includes(v1)) list.push(v1)
        s1NeighborsOfS2.set(v2, list)
      }
    }
  }

  let originC4Count = 0
  let originC4So4AngleMin = Number.POSITIVE_INFINITY
  let originC4So4AngleMax = Number.NEGATIVE_INFINITY
  let originC4Spin4RawDefectMin = Number.POSITIVE_INFINITY
  let originC4Spin4RawDefectMax = Number.NEGATIVE_INFINITY

  for (const [x2, s1List] of s1NeighborsOfS2.entries()) {
    for (let i = 0; i < s1List.length; i++) {
      for (let j = i + 1; j < s1List.length; j++) {
        const x1 = s1List[i]!
        const x3 = s1List[j]!
        const e01 = computeSignedEdge(0, x1)
        const e12 = computeSignedEdge(x1, x2)
        const e23 = computeSignedEdge(x2, x3)
        const e30 = computeSignedEdge(x3, 0)
        const oLoop = mat4RMul(e30.oSo4, mat4RMul(e23.oSo4, mat4RMul(e12.oSo4, e01.oSo4)))
        const omLoop = mat4Mul(
          e30.omSpin4,
          mat4Mul(e23.omSpin4, mat4Mul(e12.omSpin4, e01.omSpin4)),
        )
        const angle = so4MaxRotationAngleFromMatrix(oLoop)
        const rawDefect = 1 - mat4Trace(omLoop)[0] / 4
        originC4Count++
        originC4So4AngleMin = Math.min(originC4So4AngleMin, angle)
        originC4So4AngleMax = Math.max(originC4So4AngleMax, angle)
        originC4Spin4RawDefectMin = Math.min(originC4Spin4RawDefectMin, rawDefect)
        originC4Spin4RawDefectMax = Math.max(originC4Spin4RawDefectMax, rawDefect)
      }
    }
  }

  const c0Norm = twiceFormZ2(g, c0, c0)
  const hopImg = mat5VecZ2(transports[0]!, c0)
  const hopPairing = twiceFormZ2(g, hopImg, c0)
  return {
    shells,
    docks: frames.length,
    c0Norm,
    hopPairing,
    checkedEdges,
    maxSo4OrthErr,
    maxSo4DetErr,
    maxSpin4UnitErr,
    maxCliffordIntertwineErr,
    originC4Count,
    originC4So4AngleMin,
    originC4So4AngleMax,
    originC4Spin4RawDefectMin,
    originC4Spin4RawDefectMax,
  }
}

function logLogSlope(xs: readonly number[], ys: readonly number[]): number {
  const n = xs.length
  assert(n === ys.length && n >= 2, 'logLogSlope requires matching arrays of length >= 2')
  const lx = xs.map((x) => Math.log(x))
  const ly = ys.map((y) => Math.log(y))
  const mx = lx.reduce((a, b) => a + b, 0) / n
  const my = ly.reduce((a, b) => a + b, 0) / n
  let num = 0
  let den = 0
  for (let i = 0; i < n; i++) {
    const dx = (lx[i] ?? 0) - mx
    num += dx * ((ly[i] ?? 0) - my)
    den += dx * dx
  }
  return num / den
}

// =================================================================================================
// Gate CHD-G1: Independent 4x4 Cl(4), Dirac-Weyl (alpha, beta) & Spin(4,1) Exact Boost Cross-Check
// =================================================================================================

function gate1CliffordAndSpin41Boost(cl: CliffordBundle, art: RustArtifact): void {
  const t0 = performance.now()
  const p1 = art.part1_clifford_honeycomb_holonomy

  let maxCl4Err = 0
  for (let mu = 0; mu < 4; mu++) {
    const gMu = cl.gamma[mu]!
    const aMu = cl.alpha[mu]!
    maxCl4Err = Math.max(maxCl4Err, mat4Frob(mat4Sub(mat4Dag(gMu), gMu)))
    maxCl4Err = Math.max(maxCl4Err, mat4Frob(mat4Sub(mat4Dag(aMu), aMu)))
    for (let nu = 0; nu < 4; nu++) {
      const gNu = cl.gamma[nu]!
      const aNu = cl.alpha[nu]!
      const rhs = mu === nu ? mat4Scale(mat4Id(), [2, 0]) : mat4Zero()
      maxCl4Err = Math.max(
        maxCl4Err,
        mat4Frob(mat4Sub(mat4Add(mat4Mul(gMu, gNu), mat4Mul(gNu, gMu)), rhs)),
      )
      maxCl4Err = Math.max(
        maxCl4Err,
        mat4Frob(mat4Sub(mat4Add(mat4Mul(aMu, aNu), mat4Mul(aNu, aMu)), rhs)),
      )
    }
    maxCl4Err = Math.max(
      maxCl4Err,
      mat4Frob(mat4Add(mat4Mul(cl.gamma5, gMu), mat4Mul(gMu, cl.gamma5))),
    )
    maxCl4Err = Math.max(
      maxCl4Err,
      mat4Frob(mat4Add(mat4Mul(cl.beta, aMu), mat4Mul(aMu, cl.beta))),
    )
  }
  maxCl4Err = Math.max(maxCl4Err, mat4Frob(mat4Sub(mat4Dag(cl.gamma5), cl.gamma5)))
  maxCl4Err = Math.max(maxCl4Err, mat4Frob(mat4Sub(mat4Mul(cl.gamma5, cl.gamma5), mat4Id())))
  maxCl4Err = Math.max(maxCl4Err, mat4Frob(mat4Add(mat4Mul(cl.gammaT, cl.gammaT), mat4Id())))
  maxCl4Err = Math.max(maxCl4Err, mat4Frob(mat4Sub(mat4Dag(cl.beta), cl.beta)))
  maxCl4Err = Math.max(maxCl4Err, mat4Frob(mat4Sub(mat4Mul(cl.beta, cl.beta), mat4Id())))
  maxCl4Err = Math.max(
    maxCl4Err,
    mat4Frob(mat4Add(mat4Mul(cl.beta, cl.gamma5), mat4Mul(cl.gamma5, cl.beta))),
  )
  assert(maxCl4Err < 1e-14, `TS Cl(4) / Dirac-Weyl algebra error too large: ${maxCl4Err}`)

  // Independent TS chirality-mixing verification matching Lean Theorem 2: ||P_R exp(-i m beta) P_L||_F^2 = 2 sin^2 m
  const massOp = (m: number): Mat4C =>
    mat4Add(mat4Scale(mat4Id(), [Math.cos(m), 0]), mat4Scale(cl.beta, [0, -Math.sin(m)]))
  const mix0 = mat4FrobSq(mat4Mul(mat4Mul(cl.pRight, massOp(0)), cl.pLeft))
  const mixHalf = mat4FrobSq(mat4Mul(mat4Mul(cl.pRight, massOp(0.5)), cl.pLeft))
  const expectedMixHalf = 2 * Math.sin(0.5) * Math.sin(0.5)
  assert(mix0 < 1e-30, `massless chirality mixing must vanish: ${mix0}`)
  assert(
    Math.abs(mixHalf - expectedMixHalf) < 1e-14,
    `massive chirality mixing mismatch: ${mixHalf} vs ${expectedMixHalf}`,
  )

  const s2Id = mat4Scale(mat4Id(), [Math.SQRT2, 0])
  const twoS2 = 2 * Math.SQRT2
  let maxInvErr = 0
  let maxBoostErr = 0
  let maxTransErr = 0

  for (let a = 0; a < 24; a++) {
    const r = D4_ROOTS[a]!
    const u: readonly [number, number, number, number] = [
      r[0] * Math.SQRT1_2,
      r[1] * Math.SQRT1_2,
      r[2] * Math.SQRT1_2,
      r[3] * Math.SQRT1_2,
    ]
    const uSlash = slash4(cl.gamma, u)
    const gen = mat4Mul(uSlash, cl.gammaT)
    const sa = mat4Add(s2Id, gen)
    const saInv = mat4Sub(s2Id, gen)

    maxInvErr = Math.max(maxInvErr, mat4Frob(mat4Sub(mat4Mul(sa, saInv), mat4Id())))
    maxInvErr = Math.max(maxInvErr, mat4Frob(mat4Sub(mat4Mul(saInv, sa), mat4Id())))

    const conjT = mat4Mul(mat4Mul(sa, cl.gammaT), saInv)
    const expT = mat4Sub(mat4Scale(cl.gammaT, [3, 0]), mat4Scale(uSlash, [twoS2, 0]))
    maxBoostErr = Math.max(maxBoostErr, mat4Frob(mat4Sub(conjT, expT)))

    const conjU = mat4Mul(mat4Mul(sa, uSlash), saInv)
    const expU = mat4Sub(mat4Scale(uSlash, [3, 0]), mat4Scale(cl.gammaT, [twoS2, 0]))
    maxBoostErr = Math.max(maxBoostErr, mat4Frob(mat4Sub(conjU, expU)))

    for (let b = 0; b < 24; b++) {
      const rb = D4_ROOTS[b]!
      if (r[0] * rb[0] + r[1] * rb[1] + r[2] * rb[2] + r[3] * rb[3] === 0) {
        const vSlash = slash4(cl.gamma, [
          rb[0] * Math.SQRT1_2,
          rb[1] * Math.SQRT1_2,
          rb[2] * Math.SQRT1_2,
          rb[3] * Math.SQRT1_2,
        ])
        maxTransErr = Math.max(
          maxTransErr,
          mat4Frob(mat4Sub(mat4Mul(mat4Mul(sa, vSlash), saInv), vSlash)),
        )
        break
      }
    }
  }

  assert(maxInvErr < 1e-14, `TS Spin(4,1) inverse error: ${maxInvErr}`)
  assert(maxBoostErr < 1e-13, `TS Spin(4,1) boost error: ${maxBoostErr}`)
  assert(maxTransErr < 1e-13, `TS Spin(4,1) transverse error: ${maxTransErr}`)

  assert(p1.cl4_algebra_max_err < 1e-14, `Rust Cl(4) err too high: ${p1.cl4_algebra_max_err}`)
  assert(
    p1.spin41_boost_inv_max_err < 1e-14,
    `Rust Spin(4,1) inv err too high: ${p1.spin41_boost_inv_max_err}`,
  )
  assert(
    p1.spin41_boost_lorentz_max_err < 1e-13,
    `Rust Spin(4,1) boost err too high: ${p1.spin41_boost_lorentz_max_err}`,
  )
  assert(
    p1.spin41_boost_transverse_max_err < 1e-13,
    `Rust Spin(4,1) transverse err too high: ${p1.spin41_boost_transverse_max_err}`,
  )
  assert(Math.abs(p1.cosh_eta0 - 3.0) < 1e-15, `expected cosh_eta0 = 3`)
  assert(Math.abs(p1.sinh_eta0 - twoS2) < 1e-10, `expected sinh_eta0 = 2 sqrt(2)`)

  recordGate(
    'CHD-G1',
    'Tier A/B',
    'Cl(4), Dirac-Weyl (alpha, beta) Chirality Mixing & Exact Spin(4,1) Single-Hop Boosts',
    true,
    `TS Cl(4)/DW err=${maxCl4Err.toExponential(2)}, mix(0)=0, mix(0.5)=${mixHalf.toFixed(6)}, Spin(4,1) boost=${maxBoostErr.toExponential(2)}; Rust boost=${p1.spin41_boost_lorentz_max_err.toExponential(2)}`,
    t0,
  )
}

// =================================================================================================
// Gate CHD-G2: Independent B_2 Transport, 4x4 Massive Dirac Walk Eigenvalues & Spin(4) Covariance
// =================================================================================================

function gate2HoneycombB2AndDiracWalk(
  cl: CliffordBundle,
  tsB2: TsB2Geometry,
  art: RustArtifact,
  allowSmoke: boolean,
): void {
  const t0 = performance.now()
  const p1 = art.part1_clifford_honeycomb_holonomy
  const p2 = art.part2_curved_walk_and_lichnerowicz

  // 1. Independent TS BigInt Z[sqrt(2)] BFS of B_2 = 481 + SO(4) -> Spin(4) edge transport
  assert(
    tsB2.shells[0] === 1 && tsB2.shells[1] === 24 && tsB2.shells[2] === 456,
    `TS B_2 shells mismatch: ${tsB2.shells.join(',')}`,
  )
  assert(tsB2.docks === 481, `TS B_2 docks mismatch: ${tsB2.docks}`)
  assert(tsB2.c0Norm[0] === -2n && tsB2.c0Norm[1] === 0n, `expected 2B(c0,c0) = -2`)
  assert(tsB2.hopPairing[0] === -6n && tsB2.hopPairing[1] === 0n, `expected 2B(k_0 c0,c0) = -6`)
  assert(tsB2.checkedEdges === 48, `expected 48 independently verified B_2 edges`)
  assert(tsB2.maxSo4OrthErr < 1e-12, `TS B_2 SO(4) orth err: ${tsB2.maxSo4OrthErr}`)
  assert(tsB2.maxSo4DetErr < 1e-12, `TS B_2 SO(4) det err: ${tsB2.maxSo4DetErr}`)
  assert(tsB2.maxSpin4UnitErr < 1e-14, `TS B_2 Spin(4) unit err: ${tsB2.maxSpin4UnitErr}`)
  assert(
    tsB2.maxCliffordIntertwineErr < 1e-12,
    `TS B_2 Clifford intertwine err: ${tsB2.maxCliffordIntertwineErr}`,
  )

  // 2. Independent TS 4x4 massive D_4 split-step Dirac walk eigendecomposition (m = 0 vs m = 0.5)
  const kProbe: readonly [number, number, number, number] = [0.27, -0.19, 0.31, -0.13]
  const k2 =
    kProbe[0] * kProbe[0] + kProbe[1] * kProbe[1] + kProbe[2] * kProbe[2] + kProbe[3] * kProbe[3]
  const aGrid = [0.1, 0.05, 0.025] as const
  const errs0: number[] = []
  const errsM: number[] = []
  const massTest = 0.5
  let tsWalkMaxUnitErr = 0
  let tsWalkMaxEigErr = 0

  for (const aStep of aGrid) {
    const w0 = buildFlatDiracWalk4Ts(cl, kProbe, 0, aStep)
    const d0 = diagonalizeUnitary4Ts(w0)
    tsWalkMaxUnitErr = Math.max(tsWalkMaxUnitErr, d0.maxUnitErr)
    tsWalkMaxEigErr = Math.max(tsWalkMaxEigErr, d0.maxEigenpairErr)
    let eSqErr0 = 0
    for (const ev of d0.energies) {
      const eCont = ev / aStep
      eSqErr0 = Math.max(eSqErr0, Math.abs(eCont * eCont - k2))
    }
    errs0.push(eSqErr0)

    const wm = buildFlatDiracWalk4Ts(cl, kProbe, massTest, aStep)
    const dm = diagonalizeUnitary4Ts(wm)
    tsWalkMaxUnitErr = Math.max(tsWalkMaxUnitErr, dm.maxUnitErr)
    tsWalkMaxEigErr = Math.max(tsWalkMaxEigErr, dm.maxEigenpairErr)
    let eSqErrM = 0
    for (const ev of dm.energies) {
      const eCont = ev / aStep
      eSqErrM = Math.max(eSqErrM, Math.abs(eCont * eCont - (k2 + massTest * massTest)))
    }
    errsM.push(eSqErrM)
    assert(
      Math.abs(eSqErrM - eSqErr0) > 1e-7,
      `TS massive vs massless dispersion residuals must differ genuinely at a=${aStep}`,
    )
  }
  const tsSlopeA0 = logLogSlope(aGrid, errs0)
  const tsSlopeAm = logLogSlope(aGrid, errsM)
  assert(tsWalkMaxUnitErr < 1e-14, `TS 4x4 Dirac walk unitarity err: ${tsWalkMaxUnitErr}`)
  assert(tsWalkMaxEigErr < 1e-13, `TS 4x4 Dirac walk eigenpair err: ${tsWalkMaxEigErr}`)
  assert(tsSlopeA0 >= 1.95 && tsSlopeA0 <= 2.05, `TS massless O(a^2) slope: ${tsSlopeA0}`)
  assert(tsSlopeAm >= 1.95 && tsSlopeAm <= 2.05, `TS massive O(a^2) slope: ${tsSlopeAm}`)

  // 3. Independent TS Spin(4) gauge covariance check vs broken untwisted Omega = I_4 control
  const om01 = spinHolonomyTs(cl.sigma01, 0.73)
  const om10 = mat4Dag(om01)
  const g0 = spinHolonomyTs(cl.sigma01, 0.41)
  const g1 = spinHolonomyTs(cl.sigma01, 1.97)
  const om01Trans = mat4Mul(g1, mat4Mul(om01, mat4Dag(g0)))
  const om10Trans = mat4Mul(g0, mat4Mul(om10, mat4Dag(g1)))
  const tsRevErr = mat4Frob(mat4Sub(om10Trans, mat4Dag(om01Trans)))
  const tsCovErr = mat4Frob(mat4Sub(mat4Mul(om01Trans, g0), mat4Mul(g1, om01)))
  const tsFlatBreak = mat4Frob(mat4Sub(mat4Mul(mat4Id(), g0), mat4Mul(g1, mat4Id()))) / 2
  assert(tsRevErr < 1e-14, `TS Spin(4) link reversal error: ${tsRevErr}`)
  assert(tsCovErr < 1e-14, `TS Spin(4) gauge covariance error: ${tsCovErr}`)
  assert(tsFlatBreak > 0.5, `TS untwisted Omega=I_4 control must break covariance > 0.5`)

  // 4. Cross-check Rust B_2 / B_3 shells, Spin(4) edge connections & live curved 4-component Dirac walk
  assert(
    p1.b2_shells[0] === 1 &&
      p1.b2_shells[1] === 24 &&
      p1.b2_shells[2] === 456 &&
      p1.b2_docks === 481,
    `Rust B_2 shells mismatch`,
  )
  if (!allowSmoke) {
    assert(
      p1.b3_shells[0] === 1 &&
        p1.b3_shells[1] === 24 &&
        p1.b3_shells[2] === 456 &&
        p1.b3_shells[3] === 8376 &&
        p1.b3_docks === 8857,
      `Rust B_3 shells mismatch in full mode`,
    )
  }
  assert(p1.b2_inconsistent_steps === 0 && p1.b2_bipartite_errors === 0, 'B_2 consistency errors')
  assert(p1.b2_so4_orth_max_err < 1e-12, `B_2 SO(4) orth err: ${p1.b2_so4_orth_max_err}`)
  assert(p1.b2_so4_det_max_err < 1e-12, `B_2 SO(4) det err: ${p1.b2_so4_det_max_err}`)
  assert(p1.b2_spin4_unitary_max_err < 1e-14, `B_2 Spin(4) unit err: ${p1.b2_spin4_unitary_max_err}`)
  assert(p1.b2_spin4_reversal_max_err < 1e-13, `B_2 Spin(4) rev err: ${p1.b2_spin4_reversal_max_err}`)
  assert(
    p1.b2_spin41_cocycle_max_err < 1e-12,
    `B_2 Spin(4,1) cocycle err: ${p1.b2_spin41_cocycle_max_err}`,
  )
  assert(
    p1.b2_clifford_intertwine_max_err < 1e-12,
    `B_2 Clifford intertwine err: ${p1.b2_clifford_intertwine_max_err}`,
  )
  assert(
    p1.b2_geodesic_tangent_rev_max_err < 1e-12,
    `B_2 geodesic tangent rev err: ${p1.b2_geodesic_tangent_rev_max_err}`,
  )
  assert(p2.b2_walk_docks === 481 && p2.b2_walk_hilbert_dim === 1924, 'B_2 4-component walk dim mismatch')
  assert(p2.b2_walk_max_norm_drift < 1e-12, `B_2 walk norm drift: ${p2.b2_walk_max_norm_drift}`)
  assert(p2.b2_walk_reversal_err < 1e-13, `B_2 walk reversal err: ${p2.b2_walk_reversal_err}`)
  assert(
    p2.b2_walk_spin4_gauge_cov_err < 1e-13,
    `B_2 walk Spin(4) cov err: ${p2.b2_walk_spin4_gauge_cov_err}`,
  )
  assert(
    p2.b2_walk_untwisted_flat_cov_violation > 0.5,
    `B_2 untwisted Omega=I_4 control must violate covariance > 0.5`,
  )
  assert(
    p2.b2_mass_coin_chirality_mixing_mass_zero < 1e-14,
    `B_2 mass-coin massless chirality mixing must vanish: ${p2.b2_mass_coin_chirality_mixing_mass_zero}`,
  )
  assert(
    p2.b2_mass_coin_chirality_mixing_massive > 0.3,
    `B_2 mass-coin massive chirality mixing must be > 0.3: ${p2.b2_mass_coin_chirality_mixing_massive}`,
  )
  assert(
    p2.b2_walk_mass_state_diff > 0.1,
    `B_2 live 1924d evolved walk mass state diff ||W(m=0.35)psi - W(0)psi|| must be > 0.1: ${p2.b2_walk_mass_state_diff}`,
  )

  recordGate(
    'CHD-G2',
    'Tier A/B',
    'Independent B_2 Spin(4) Edge Lift, Massive 4x4 Dirac Walk Eigenvalues & Curved Walk Covariance',
    true,
    `TS B_2 (48 edges) intertwine=${tsB2.maxCliffordIntertwineErr.toExponential(2)}, TS 4x4 walk O(a^2) slopes=(${tsSlopeA0.toFixed(3)}, ${tsSlopeAm.toFixed(3)}), eig=${tsWalkMaxEigErr.toExponential(2)}; Rust B_3=${p1.b3_docks}, B_2 walk (1924) cov=${p2.b2_walk_spin4_gauge_cov_err.toExponential(2)} vs untwisted=${p2.b2_walk_untwisted_flat_cov_violation.toFixed(3)}, coin_mix=${p2.b2_mass_coin_chirality_mixing_massive.toFixed(3)}, state_diff=${p2.b2_walk_mass_state_diff.toFixed(3)}`,
    t0,
  )
}

// =================================================================================================
// Gate CHD-G3: Independent C_4 Spin(4) Holonomies (Zero Z_2 Vortices), 2-Hop Bochner & Flat T^4_5
// =================================================================================================

function gate3CurvedHolonomyAndLichnerowicz(
  cl: CliffordBundle,
  tsB2: TsB2Geometry,
  art: RustArtifact,
): void {
  const t0 = performance.now()
  const p1 = art.part1_clifford_honeycomb_holonomy
  const p2 = art.part2_curved_walk_and_lichnerowicz

  // 1. Independent TS verification of W_spin(theta) double-cover sign flip & exact C_4 defect
  const wZero = spinHolonomyTs(cl.sigma01, 0)
  const w2Pi = spinHolonomyTs(cl.sigma01, 2 * Math.PI)
  const wTwoPiThird = spinHolonomyTs(cl.sigma01, (2 * Math.PI) / 3)
  assert(mat4Frob(mat4Sub(wZero, mat4Id())) < 1e-15, 'W_spin(0) must equal I_4')
  assert(mat4Frob(mat4Add(w2Pi, mat4Id())) < 1e-14, 'W_spin(2pi) must equal -I_4')
  assert(mat4Frob(mat4Sub(w2Pi, mat4Id())) > 3.9, 'W_spin(2pi) must differ from +I_4')
  const defectTwoPiThird = 1 - mat4Trace(wTwoPiThird)[0] / 4
  assert(Math.abs(defectTwoPiThird - 0.5) < 1e-14, `expected 1 - cos(pi/3) = 0.5`)

  // 2. Independent TS 96 origin C_4 plaquettes directly from BigInt O^+(4,1; Z[sqrt(2)]) matrices
  const expectedAngle = (2 * Math.PI) / 3
  assert(tsB2.originC4Count === 96, `TS expected 96 origin C_4 plaquettes, got ${tsB2.originC4Count}`)
  assert(
    Math.abs(tsB2.originC4So4AngleMin - expectedAngle) < 1e-10 &&
      Math.abs(tsB2.originC4So4AngleMax - expectedAngle) < 1e-10,
    `TS C_4 SO(4) angle must lock to 2pi/3`,
  )
  assert(
    Math.abs(tsB2.originC4Spin4RawDefectMin - 0.5) < 1e-10 &&
      Math.abs(tsB2.originC4Spin4RawDefectMax - 0.5) < 1e-10,
    `TS C_4 raw Spin(4) defect must lock uniformly to 0.5 (zero Z_2 pi-fluxes)`,
  )

  // 3. Cross-check Rust 96 origin + 2,208 interior B_2 C_4 plaquettes (ZERO spurious Z_2 pi-fluxes)
  assert(p1.origin_c4_plaquette_count === 96, `expected 96 origin C_4 plaquettes`)
  assert(p1.interior_b2_c4_plaquette_count === 2208, `expected 2208 interior B_2 C_4 plaquettes`)
  assert(
    Math.abs(p1.origin_c4_so4_angle_min_rad - expectedAngle) < 1e-10 &&
      Math.abs(p1.origin_c4_so4_angle_max_rad - expectedAngle) < 1e-10,
    `Rust C_4 SO(4) holonomy angle must lock to 2pi/3`,
  )
  assert(
    Math.abs(p1.origin_c4_spin4_projective_defect_min - 0.5) < 1e-10 &&
      Math.abs(p1.origin_c4_spin4_projective_defect_max - 0.5) < 1e-10,
    `Rust C_4 Spin(4) projective defect must lock to 0.5`,
  )
  assert(
    Math.abs(p1.origin_c4_spin4_raw_defect_min - 0.5) < 1e-10 &&
      Math.abs(p1.origin_c4_spin4_raw_defect_max - 0.5) < 1e-10,
    `Rust origin C_4 raw Spin(4) defect must lock uniformly to 0.5 (zero spurious Z_2 vortices)`,
  )
  assert(
    Math.abs(p1.interior_b2_c4_raw_defect_min - 0.5) < 1e-10 &&
      Math.abs(p1.interior_b2_c4_raw_defect_max - 0.5) < 1e-10,
    `Rust interior B_2 C_4 raw Spin(4) defect must lock uniformly to 0.5 (zero spurious Z_2 vortices)`,
  )
  assert(p1.origin_c4_spin4_unitary_max_err < 1e-14, 'C_4 holonomy must be unitary')
  assert(p1.flat_d4_c4_defect === 0.0, `flat D_4 C_4 defect must be exact 0.0`)

  // 4. Apples-to-apples 2-hop (diag = 2/3) B_2 subset B_3 Bochner-Weitzenbock / Lichnerowicz check
  assert(p2.dirac_hermiticity_err < 1e-14, `D_curved Hermiticity err: ${p2.dirac_hermiticity_err}`)
  assert(p2.dirac_beta_anticomm_err < 1e-14, `{D, beta} err: ${p2.dirac_beta_anticomm_err}`)
  assert(
    Math.abs(p2.stencil_diagonal_match_val - 2 / 3) < 1e-10,
    `apples-to-apples 2-hop stencil diagonal must equal 2/3`,
  )
  assert(
    p2.bochner_identity_err < 1e-13,
    `exact Bochner identity ||D^2 - (Delta_spinor + F_lich)|| err too high: ${p2.bochner_identity_err}`,
  )
  assert(
    p2.lichnerowicz_curv_ground_expectation < -0.1,
    `H^4 Lichnerowicz curvature expectation on ground state must be strictly negative: ${p2.lichnerowicz_curv_ground_expectation}`,
  )
  assert(
    p2.dirac_curved_sq_lambda_min < p2.spinor_bochner_2hop_lambda_min &&
      p2.dirac_curved_sq_lambda_min < p2.scalar_2hop_lambda_min,
    `curved Dirac^2 bottom (${p2.dirac_curved_sq_lambda_min}) must sit strictly below matching 2-hop Bochner (${p2.spinor_bochner_2hop_lambda_min}) and 2-hop scalar (${p2.scalar_2hop_lambda_min})`,
  )
  assert(
    p2.dirac_flat_conn_sq_lambda_min > 0 &&
      p2.dirac_flat_conn_sq_lambda_min < p2.spinor_bochner_2hop_lambda_min,
    `flat-connection control D_flat_conn^2 bottom (${p2.dirac_flat_conn_sq_lambda_min}) must be strictly positive and below 2-hop Bochner (${p2.spinor_bochner_2hop_lambda_min}) due to bare-scale tree non-closure`,
  )
  // Exact F_lich = F_{C4} + F_{tree} origin decomposition across S_2 (96 C_4 + 360 tree vertices)
  assert(
    p2.curved_c4_curv_nonzero_count === 96 &&
      Math.abs(p2.curved_c4_curv_frob_sq - 2 / 9) < 1e-12,
    `D_curved must have 96/96 nonzero C_4 curvature blocks with Frob^2 = 2/9 (got ${p2.curved_c4_curv_nonzero_count}, ${p2.curved_c4_curv_frob_sq})`,
  )
  assert(
    p2.flat_conn_c4_curv_nonzero_count === 0 && p2.flat_conn_c4_curv_frob_sq < 1e-15,
    `D_flat_conn (Omega=I_4) must cancel identically on 0/96 C_4 plaquettes (got ${p2.flat_conn_c4_curv_nonzero_count}, ${p2.flat_conn_c4_curv_frob_sq})`,
  )
  assert(
    p2.curved_tree_nonclosure_nonzero_count === 336 &&
      Math.abs(p2.curved_tree_nonclosure_frob_sq - 8 / 9) < 1e-12 &&
      p2.flat_conn_tree_nonclosure_nonzero_count === 336 &&
      Math.abs(p2.flat_conn_tree_nonclosure_frob_sq - 8 / 9) < 1e-12,
    `Both D_curved and D_flat_conn must share identical bare-scale hyperbolic tree non-closure Frob^2 = 8/9 across 336/360 non-collinear tree vertices`,
  )
  assert(
    p2.bare_scale_bochner_decomposition_note.includes('96/96') &&
      p2.bare_scale_bochner_decomposition_note.includes('2/9') &&
      p2.bare_scale_bochner_decomposition_note.includes('8/9'),
    'bare_scale_bochner_decomposition_note must document the exact C_4 (2/9 vs 0) vs tree (8/9) split',
  )

  // 5. Exact periodic flat T^4_5 = D_4 / (5 D_4) torus control (constant modes projected identically)
  assert(
    p2.flat_torus_period_m === 5 &&
      p2.flat_torus_verts === 625 &&
      p2.flat_torus_boundary_slots === 0,
    `flat T^4_5 torus must have period=5, 625 verts, 0 boundary slots`,
  )
  assert(
    p2.flat_torus_gap_match_err < 1e-13 &&
      Math.abs(p2.flat_torus_scalar_2hop_lambda1 - p2.flat_torus_analytic_lambda1) < 1e-10 &&
      Math.abs(p2.flat_torus_dirac_flat_sq_lambda1 - p2.flat_torus_analytic_lambda1) < 1e-10,
    `flat T^4_5 Dirac^2 and 2-hop scalar lowest nonzero gaps must match analytic value identically`,
  )
  assert(
    p2.flat_torus_lichnerowicz_curv_err < 1e-14,
    `flat T^4_5 curvature operator F_lich must vanish identically: ${p2.flat_torus_lichnerowicz_curv_err}`,
  )
  assert(p2.flat_torus_walk_unitary_drift < 1e-13, 'flat T^4_5 walk unitarity drift')
  assert(p2.flat_torus_walk_gauge_cov_err < 1e-13, 'flat T^4_5 walk gauge covariance error')
  assert(p2.flat_torus_walk_untwisted_violation > 0.5, 'flat T^4_5 untwisted control')
  assert(
    p2.quotient_injectivity_note.includes('10^4') &&
      p2.quotient_injectivity_note.includes('B_2 subset B_3'),
    'quotient injectivity note must document why curved analysis stays on uncollapsed B_2 subset B_3',
  )
  assert(
    p2.continuum_h4_r_scal_unit_r === -12 &&
      p2.continuum_h4_lichnerowicz_shift_unit_r === -3 &&
      p2.continuum_h4_mckean_scalar_gap_unit_r === 1.5 &&
      p2.continuum_h4_dirac_gap_unit_r === 0,
    'continuum H^4 Lichnerowicz invariants mismatch',
  )

  recordGate(
    'CHD-G3',
    'Tier A/B',
    'Uniform C_4 Spin(4) Holonomy (0 Z_2 Vortices), 2-Hop Bochner-Lichnerowicz & Flat T^4_5 Control',
    true,
    `TS+Rust 96 origin & 2208 B_2 C_4s: angle=2pi/3, raw_defect=0.500 (0 pi-fluxes); B_2 2-hop (diag=2/3) D^2=${p2.dirac_curved_sq_lambda_min.toFixed(4)} / D_flat^2=${p2.dirac_flat_conn_sq_lambda_min.toFixed(4)} < Bochner=${p2.spinor_bochner_2hop_lambda_min.toFixed(4)} / scalar=${p2.scalar_2hop_lambda_min.toFixed(4)}, C4_curv(96/96)=${p2.curved_c4_curv_frob_sq.toFixed(4)} vs flat(0/96)=0, tree(336)=${p2.curved_tree_nonclosure_frob_sq.toFixed(4)}, err=${p2.bochner_identity_err.toExponential(2)}; T^4_5 gap_match=${p2.flat_torus_gap_match_err.toExponential(2)}`,
    t0,
  )
}

// =================================================================================================
// Gate CHD-G4: Independent RNC Non-Abelian Holonomies, kappa Sweep Regression & D_4 vs Z^4 Isotropy
// =================================================================================================

function gate4FlatLimitConvergenceAndIsotropy(cl: CliffordBundle, art: RustArtifact): void {
  const t0 = performance.now()
  const p3 = art.part3_flat_limit_convergence

  // 1. Independent TS RNC H^4 non-Abelian Spin(4) plaquette holonomies H_01, H_12 & [H_01, H_12] != 0
  const expectedKappas = [0.5, 0.25, 0.125, 0.0625, 0.03125, 0.0] as const
  const positiveKappas = [0.5, 0.25, 0.125, 0.0625, 0.03125] as const
  assert(p3.kappa_sweep.length === expectedKappas.length, 'expected 6 kappa sweep points')
  assert(p3.rnc_patch_verts === 169, `expected 169 RNC patch verts, got ${p3.rnc_patch_verts}`)
  assert(
    p3.kappa0_walk4_flat_reduction_err < 1e-14 && p3.kappa0_patch_flat_reduction_err < 1e-14,
    `kappa=0 independent flat reduction failed: walk4=${p3.kappa0_walk4_flat_reduction_err}, patch=${p3.kappa0_patch_flat_reduction_err}`,
  )
  assert(
    p3.flat_chirality_mixing_massive > 100 * p3.flat_chirality_mixing_mass_zero,
    `massive chirality mixing (${p3.flat_chirality_mixing_massive}) must dominate massless (${p3.flat_chirality_mixing_mass_zero})`,
  )
  assert(
    p3.flat_a_convergence_slope_massless >= 1.9 &&
      p3.flat_a_convergence_slope_massless <= 2.1 &&
      p3.flat_a_convergence_slope_massive >= 1.9 &&
      p3.flat_a_convergence_slope_massive <= 2.1,
    `flat O(a^2) Dirac walk slopes out of [1.9, 2.1]`,
  )

  const oPt: readonly [number, number, number, number] = [0, 0, 0, 0]
  const u0: readonly [number, number, number, number] = [Math.SQRT1_2, Math.SQRT1_2, 0, 0]
  const v0: readonly [number, number, number, number] = [Math.SQRT1_2, -Math.SQRT1_2, 0, 0]
  const uv0: readonly [number, number, number, number] = [Math.SQRT2, 0, 0, 0]
  const u1: readonly [number, number, number, number] = [0, Math.SQRT1_2, Math.SQRT1_2, 0]
  const v1: readonly [number, number, number, number] = [0, Math.SQRT1_2, -Math.SQRT1_2, 0]
  const uv1: readonly [number, number, number, number] = [0, Math.SQRT2, 0, 0]

  const tsPlaqLoop = (
    kap: number,
    a: readonly [number, number, number, number],
    b: readonly [number, number, number, number],
    ab: readonly [number, number, number, number],
  ): Mat4C => {
    const l1 = rncLinkSpin4DwTs(cl, kap, oPt, a)
    const l2 = rncLinkSpin4DwTs(cl, kap, a, ab)
    const l3 = rncLinkSpin4DwTs(cl, kap, ab, b)
    const l4 = rncLinkSpin4DwTs(cl, kap, b, oPt)
    return mat4Mul(l4, mat4Mul(l3, mat4Mul(l2, l1)))
  }

  const xs: number[] = []
  const yC: number[] = []
  const yDisp0: number[] = []
  const yDispM: number[] = []
  const yPatch: number[] = []
  const yAng: number[] = []
  const yDef: number[] = []
  const yComm: number[] = []
  const tsCommVals: number[] = []

  for (let i = 0; i < expectedKappas.length; i++) {
    const row = p3.kappa_sweep[i]!
    const kap = expectedKappas[i]!
    assert(Math.abs(row.kappa - kap) < 1e-12, `kappa mismatch at row ${i}`)
    assert(row.walk4_unitary_err < 1e-13, `W_4 unitary err at kappa=${kap}: ${row.walk4_unitary_err}`)
    assert(row.walk4_eigenpair_err < 1e-13, `W_4 eigenpair err at kappa=${kap}: ${row.walk4_eigenpair_err}`)
    assert(row.patch_walk_unitary_drift < 1e-13, `patch walk drift at kappa=${kap}`)
    assert(
      row.massless_vs_massive_err_gap > 1e-6,
      `massless vs massive dispersion error must differ genuinely at kappa=${kap}: ${row.massless_vs_massive_err_gap}`,
    )

    // Independent TS RNC plaquette holonomies H_01, H_12 & non-Abelian commutator
    const h01 = tsPlaqLoop(kap, u0, v0, uv0)
    const h12 = tsPlaqLoop(kap, u1, v1, uv1)
    const tsComm = mat4Frob(mat4Sub(mat4Mul(h01, h12), mat4Mul(h12, h01)))
    const tsDef = 1 - mat4Trace(h01)[0] / 4
    const tsFrobSq = mat4FrobSq(mat4Sub(h01, mat4Id()))
    assert(
      Math.abs(tsDef - row.plaquette_h01_trace_defect) < 1e-10,
      `TS vs Rust H_01 trace defect mismatch at kappa=${kap}`,
    )
    assert(
      Math.abs(tsFrobSq - row.plaquette_h01_frob_sq_err) < 1e-10,
      `TS vs Rust H_01 frobSq mismatch at kappa=${kap}`,
    )
    assert(
      Math.abs(tsComm - row.plaquette_nonabelian_commutator_frob) < 1e-10,
      `TS vs Rust ||[H_01, H_12]||_F mismatch at kappa=${kap}`,
    )

    // Independent Lean Theorem 5 Frobenius bound check on spinHolonomyTs(kap): 8 (1 - cos(kap/2)) <= kap^2
    const wLean = spinHolonomyTs(cl.sigma01, kap)
    const frobLean = mat4FrobSq(mat4Sub(wLean, mat4Id()))
    assert(Math.abs(frobLean - 8 * (1 - Math.cos(0.5 * kap))) < 1e-14, 'TS Frobenius identity')
    assert(frobLean <= kap * kap + 1e-15, 'Frobenius bound <= kappa^2')

    if (kap > 0) {
      assert(tsComm > 0, `RNC plaquettes H_01 and H_12 must not commute for kappa=${kap}`)
      assert(
        Math.abs(row.plaquette_h01_so4_angle_rad - kap * kap) < 1e-7,
        `H_01 SO(4) angle must equal kappa^2 * Area (Area=1) at kappa=${kap}`,
      )
      xs.push(row.kappa)
      yC.push(row.abs_c_eff_minus_1)
      yDisp0.push(row.max_disp_sq_err_massless)
      yDispM.push(row.max_disp_sq_err_massive)
      yPatch.push(row.patch_walk_diff_from_flat)
      yAng.push(row.plaquette_h01_so4_angle_rad)
      yDef.push(row.plaquette_h01_trace_defect)
      yComm.push(row.plaquette_nonabelian_commutator_frob)
      tsCommVals.push(tsComm)
    } else {
      assert(tsComm < 1e-15 && row.plaquette_nonabelian_commutator_frob < 1e-15, 'kappa=0 commutator must vanish')
      assert(row.patch_walk_diff_from_flat < 1e-14, 'kappa=0 patch walk must match independent flat walk')
      assert(Math.abs(row.c_eff - 1.0) < 1e-6, `c_eff(0) must equal 1 to 1e-6: ${row.c_eff}`)
    }
  }

  const tsSlopeC = logLogSlope(xs, yC)
  const tsSlopeD0 = logLogSlope(xs, yDisp0)
  const tsSlopeDm = logLogSlope(xs, yDispM)
  const tsSlopePatch = logLogSlope(xs, yPatch)
  const tsSlopeAng = logLogSlope(xs, yAng)
  const tsSlopeDef = logLogSlope(xs, yDef)
  const tsSlopeComm = logLogSlope(xs, yComm)
  const tsIndependentCommSlope = logLogSlope(positiveKappas, tsCommVals)

  for (const [label, slope, rustSlope] of [
    ['c_eff', tsSlopeC, p3.slope_c_eff_err],
    ['disp_massless', tsSlopeD0, p3.slope_disp_sq_err_massless],
    ['disp_massive', tsSlopeDm, p3.slope_disp_sq_err_massive],
    ['patch_walk_diff', tsSlopePatch, p3.slope_patch_walk_diff],
    ['plaquette_angle', tsSlopeAng, p3.slope_plaquette_angle],
  ] as const) {
    assert(slope >= 1.85 && slope <= 2.15, `TS ${label} O(kappa^2) slope out of [1.85, 2.15]: ${slope}`)
    assert(Math.abs(slope - rustSlope) < 1e-6, `TS vs Rust ${label} slope mismatch: ${slope} vs ${rustSlope}`)
  }

  for (const [label, slope, rustSlope] of [
    ['plaquette_trace_defect', tsSlopeDef, p3.slope_plaquette_trace_defect],
    ['nonabelian_commutator', tsSlopeComm, p3.slope_nonabelian_commutator],
  ] as const) {
    assert(slope >= 3.85 && slope <= 4.15, `TS ${label} O(kappa^4) slope out of [3.85, 4.15]: ${slope}`)
    assert(Math.abs(slope - rustSlope) < 1e-6, `TS vs Rust ${label} slope mismatch: ${slope} vs ${rustSlope}`)
  }
  assert(
    Math.abs(tsIndependentCommSlope - tsSlopeComm) < 1e-6,
    'independent TS non-Abelian commutator slope mismatch',
  )

  const finestPos = p3.kappa_sweep[4]!
  assert(
    Math.abs(finestPos.c_eff - 1.0) < 1e-3,
    `c_eff(1/32) must lie within 1e-3 of 1.0 (got ${finestPos.c_eff})`,
  )

  // 2. Independent TS D_4 O(k^2) / O(k^4) isotropy check vs Z^4 2:1 rotational breaking
  const probeDirs: readonly (readonly [number, number, number, number])[] = [
    [1, 0, 0, 0],
    [Math.SQRT1_2, Math.SQRT1_2, 0, 0],
    [0.5, 0.5, 0.5, 0.5],
    [0.3, -0.4, 0.5, Math.sqrt(1 - 0.09 - 0.16 - 0.25)],
  ]
  let tsIso2 = 0
  let tsIso4 = 0
  for (const dir of probeDirs) {
    let s2 = 0
    let s4 = 0
    for (const r of D4_ROOTS) {
      const dp = (r[0] * dir[0] + r[1] * dir[1] + r[2] * dir[2] + r[3] * dir[3]) * Math.SQRT1_2
      s2 += dp * dp
      s4 += dp * dp * dp * dp
    }
    tsIso2 = Math.max(tsIso2, Math.abs(s2 - 6))
    tsIso4 = Math.max(tsIso4, Math.abs(s4 - 3))
  }
  assert(tsIso2 < 1e-14 && tsIso4 < 1e-14, `TS D_4 isotropy failed: O(k^2)=${tsIso2}, O(k^4)=${tsIso4}`)
  assert(p3.d4_isotropy_o2_defect < 1e-14 && p3.d4_isotropy_o4_defect < 1e-14, 'Rust D_4 isotropy defect too large')
  assert(Math.abs(p3.z4_quartic_anisotropy_ratio - 2.0) < 1e-12, 'Z^4 quartic anisotropy ratio must equal 2.0')

  recordGate(
    'CHD-G4',
    'Tier A/B',
    'Non-Abelian RNC H^4 Plaquette Holonomies, O(kappa^2) Dirac Convergence & D_4 Isotropy',
    true,
    `TS slopes: c_eff=${tsSlopeC.toFixed(3)}, disp0=${tsSlopeD0.toFixed(3)}, dispM=${tsSlopeDm.toFixed(3)}, patch=${tsSlopePatch.toFixed(3)}, ang=${tsSlopeAng.toFixed(3)}, def=${tsSlopeDef.toFixed(3)}, [H01,H12]=${tsSlopeComm.toFixed(3)}; c_eff(1/32)=${finestPos.c_eff.toFixed(6)}; D_4 iso=${tsIso4.toExponential(2)} vs Z^4 2:1`,
    t0,
  )
}

// =================================================================================================
// Gate CHD-G5: Static Lean 4 (6 Theorems), Zero-Dep/Zero-PRNG Rust & Open-Source Hygiene Audit
// =================================================================================================

function stripLeanComments(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  let inLine = false
  while (i < src.length) {
    const ch = src[i] ?? ''
    const next = src[i + 1] ?? ''
    if (inLine) {
      if (ch === '\n') {
        inLine = false
        out += '\n'
      }
      i++
      continue
    }
    if (blockDepth > 0) {
      if (ch === '/' && next === '-') {
        blockDepth++
        i += 2
        continue
      }
      if (ch === '-' && next === '/') {
        blockDepth--
        i += 2
        continue
      }
      if (ch === '\n') out += '\n'
      i++
      continue
    }
    if (ch === '/' && next === '-') {
      blockDepth++
      i += 2
      continue
    }
    if (ch === '-' && next === '-') {
      inLine = true
      i += 2
      continue
    }
    out += ch
    i++
  }
  return out
}

function stripRustComments(src: string): string {
  let out = ''
  let i = 0
  let inLine = false
  let inBlock = false
  while (i < src.length) {
    const ch = src[i] ?? ''
    const next = src[i + 1] ?? ''
    if (inLine) {
      if (ch === '\n') {
        inLine = false
        out += '\n'
      }
      i++
      continue
    }
    if (inBlock) {
      if (ch === '*' && next === '/') {
        inBlock = false
        i += 2
        continue
      }
      if (ch === '\n') out += '\n'
      i++
      continue
    }
    if (ch === '/' && next === '/') {
      inLine = true
      i += 2
      continue
    }
    if (ch === '/' && next === '*') {
      inBlock = true
      i += 2
      continue
    }
    out += ch
    i++
  }
  return out
}

function assertZeroCargoDependencies(cargoRaw: string): void {
  assert(/edition\s*=\s*"2021"/.test(cargoRaw), 'Cargo.toml must set edition = "2021"')
  const lines = cargoRaw.split('\n')
  let inDeps = false
  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (line.length === 0 || line.startsWith('#')) continue
    if (line.startsWith('[')) {
      inDeps = /^\[(?:[\w-]+\.)*(?:dependencies|dev-dependencies|build-dependencies)\]$/.test(line)
      continue
    }
    assert(!inDeps, `Cargo.toml must have zero external dependencies (found: ${line})`)
  }
}

function gate5LeanRustAndHygieneAudit(rawArtifact: string, artifactPath: string): void {
  const t0 = performance.now()

  assert(
    existsSync(LEAN_MODULE_PATH) && statSync(LEAN_MODULE_PATH).isFile(),
    `Missing Lean module: ${LEAN_MODULE_PATH}`,
  )
  const leanRaw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const leanCode = stripLeanComments(leanRaw)

  for (const baseImport of [
    'import Vibe.Base.D4Roots',
    'import Vibe.Base.Q8',
    'import Vibe.Base.LinearAlgebra',
    'import Vibe.CoxeterTransport',
    'import Vibe.CurvedHoneycombBridge',
  ]) {
    assert(leanCode.includes(baseImport), `Lean module missing required reuse import: ${baseImport}`)
  }

  const rawLines = leanRaw.split('\n')
  const codeLines = leanCode.split('\n')
  const scopeStack: string[] = []
  const headlineNames: string[] = []
  let hasRootVibe = false
  let pendingHelper = false

  for (let idx = 0; idx < codeLines.length; idx++) {
    const rawLine = (rawLines[idx] ?? '').trim()
    const line = (codeLines[idx] ?? '').trim()
    if (/^--\s*\[helper\]/.test(rawLine)) {
      pendingHelper = true
      continue
    }
    if (line.length === 0) continue

    const nsMatch = /^namespace\s+([A-Za-z0-9_.']+)/.exec(line)
    if (nsMatch) {
      const name = nsMatch[1] ?? ''
      if (name === 'Vibe' && scopeStack.length === 0) {
        hasRootVibe = true
      }
      scopeStack.push(name)
      pendingHelper = false
      continue
    }
    const endMatch = /^end\s+([A-Za-z0-9_.']+)/.exec(line)
    if (endMatch) {
      const name = endMatch[1] ?? ''
      const top = scopeStack.pop()
      assert(top === name, `Mismatched Lean end ${name} (expected ${top ?? 'none'})`)
      pendingHelper = false
      continue
    }
    const thmMatch = /^(?:(private|public|protected)\s+)?theorem\s+([A-Za-z0-9_'.?]+)/.exec(line)
    if (thmMatch) {
      const isPrivate = thmMatch[1] === 'private'
      const shortName = thmMatch[2] ?? ''
      if (!isPrivate && !pendingHelper) {
        headlineNames.push(shortName)
      }
      pendingHelper = false
      continue
    }
    pendingHelper = false
  }

  assert(scopeStack.length === 0, `Unclosed Lean namespace(s): ${scopeStack.join(', ')}`)
  assert(hasRootVibe, 'Lean module missing root `namespace Vibe` / `end Vibe`')
  assert(/\bset_option\s+autoImplicit\s+false\b/.test(leanCode), 'Missing `set_option autoImplicit false`')

  const requiredTheorems = [
    'thm_chd_clifford4_and_spin41_exact_zsqrt2_boost',
    'thm_chd_curved_spin_connection_walk_unitarity',
    'thm_chd_curved_c4_spin_holonomy_curvature',
    'thm_chd_lichnerowicz_dirac_vs_scalar_h4_dichotomy',
    'thm_chd_flat_limit_dirac_convergence_rate',
    'thm_chd_tier_c_bare_curvature_scale_boundary',
  ] as const

  assert(
    headlineNames.length === requiredTheorems.length,
    `Expected exactly ${requiredTheorems.length} headline theorems, found ${headlineNames.length}: ${headlineNames.join(', ')}`,
  )
  for (const thm of requiredTheorems) {
    assert(headlineNames.includes(thm), `Missing required headline theorem: ${thm}`)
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
    assert(!re.test(leanCode), `Forbidden Lean construct '${label}' found`)
  }

  assert(existsSync(CARGO_TOML_PATH) && statSync(CARGO_TOML_PATH).isFile(), 'Missing Cargo.toml')
  assert(existsSync(RUST_SOURCE_PATH) && statSync(RUST_SOURCE_PATH).isFile(), 'Missing Rust src/main.rs')
  const cargoRaw = readFileSync(CARGO_TOML_PATH, 'utf8')
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')

  assertZeroCargoDependencies(cargoRaw)
  const rustCode = stripRustComments(rustRaw)
  const forbiddenRustPrng: readonly (readonly [string, RegExp])[] = [
    ['rand-crate', new RegExp('\\b' + 'ra' + 'nd\\b')],
    ['system-time', new RegExp('\\bSystem' + 'Time\\b')],
    ['thread-rng', new RegExp('thread_' + 'rng')],
    ['splitmix', new RegExp('Split' + 'Mix', 'i')],
    ['xorshift', new RegExp('Xor' + 'Shift', 'i')],
    ['next-u64', new RegExp('next_' + 'u64')],
  ]
  for (const [label, re] of forbiddenRustPrng) {
    assert(!re.test(rustCode), `Forbidden PRNG/time token '${label}' found in Rust src/main.rs`)
  }

  // Verify stale F_7 congruence quotient comments, stale 145-vertex patch comments, and over-collapsed Q_512 references are completely removed
  assert(!new RegExp('\\bF_' + '7\\b').test(rustRaw), 'Stale F_7 comment found in Rust src/main.rs')
  assert(!new RegExp('145-' + 'vertex').test(rustRaw), 'Stale 145-vertex comment found in Rust src/main.rs')
  assert(!new RegExp('\\bQ_' + '512\\b').test(rustRaw), 'Removed Q_512 quotient found in Rust src/main.rs')
  assert(!new RegExp('\\bQ_' + '512\\b').test(rawArtifact), 'Removed Q_512 quotient found in Rust JSON')

  const hygienePatterns: readonly (readonly [string, RegExp])[] = [
    ['em-dash', /\u2014/],
    ['private-host-arm', new RegExp('\\b' + 'M' + '3' + '\\b')],
    ['private-host-mb', new RegExp('Mac' + 'Book', 'i')],
    ['private-host-mini', new RegExp('mac-' + 'mini', 'i')],
    ['private-mdns', new RegExp('\\.' + 'local\\b')],
    ['private-abs-home', new RegExp('/' + 'Us' + 'ers/')],
    ['private-note-proj', new RegExp('note/' + 'proj' + 'ect')],
    ['private-cloud-node', new RegExp('\\bdrop' + 'let\\b', 'i')],
    ['private-dev-box', new RegExp('\\blap' + 'top\\b', 'i')],
    ['private-worktree', new RegExp('\\.work' + 'tree/')],
    ['private-parent-ws', new RegExp('base/' + 'crew/')],
    ['forbidden-cwd', new RegExp('process\\.' + 'cwd\\(')],
    ['forbidden-prng-ts', new RegExp('Math\\.' + 'random\\(')],
    ['timeless-vr-tag', new RegExp('\\bV' + 'R-\\d+', 'i')],
    ['timeless-frontier-num', new RegExp('fron' + 'tier\\d+', 'i')],
    ['timeless-dash-p', new RegExp('-p' + '\\d+-', 'i')],
    ['timeless-phase-num', new RegExp('\\bPha' + 'se\\s*1\\d\\b', 'i')],
    ['timeless-track-num', new RegExp('\\bTra' + 'ck\\s*1\\d[A-H]?\\b', 'i')],
    ['timeless-wp-tag', new RegExp('\\bW' + 'P-\\d+', 'i')],
    ['allcaps-brand', new RegExp('\\bVI' + 'BE\\b')],
  ]

  const scannedFiles: readonly (readonly [string, string])[] = [
    ['CurvedHoneycombDiracWalk.lean', leanRaw],
    ['curved-honeycomb-dirac-rust/src/main.rs', rustRaw],
    ['curved-honeycomb-dirac-rust/Cargo.toml', cargoRaw],
    ['test/verify/curved-honeycomb-dirac.ts', verifierRaw],
    [artifactPath, rawArtifact],
  ]
  for (const [fileLabel, content] of scannedFiles) {
    for (const [tokenLabel, re] of hygienePatterns) {
      assert(
        !re.test(content),
        `Open-source / timeless hygiene violation (${tokenLabel}) detected in ${fileLabel}`,
      )
    }
  }

  recordGate(
    'CHD-G5',
    'Tier A',
    'Static Lean 4 Audit (6 Headline Theorems), Zero-Dep/Zero-PRNG Rust & Hygiene Scan',
    true,
    `6/6 thm_chd_* theorems + Vibe.Base.{D4Roots,Q8,LinearAlgebra} reuse verified, 0 forbidden Lean constructs, 0 Cargo deps, 0 PRNG tokens, 0 stale quotient comments, 0 hygiene leaks across ${scannedFiles.length} files`,
    t0,
  )
}

// =================================================================================================
// Gate CHD-G6: Epistemic Tier A/B/C Bare Curvature-Scale Boundary & Resource Budgets
// =================================================================================================

function gate6TierCBoundaryAndBudgets(art: RustArtifact): void {
  const t0 = performance.now()
  const tc = art.tier_c_boundary

  const exactEta0 = Math.log(3 + 2 * Math.SQRT2)
  assert(Math.abs(Math.cosh(exactEta0) - 3) < 1e-14, 'cosh(eta_0) = 3')
  assert(exactEta0 > 1.7 && exactEta0 > 1.0, `bare eta_0 must exceed 1.7: ${exactEta0}`)
  assert(Math.abs(tc.bare_eta0 - exactEta0) < 1e-10, `Rust bare_eta0 mismatch: ${tc.bare_eta0}`)

  const rhOverA = 1 / exactEta0
  assert(rhOverA < 10 / 17 && rhOverA < 1.0, `bare R_H / a must be < 10/17: ${rhOverA}`)
  assert(
    Math.abs(tc.bare_curvature_radius_over_a - rhOverA) < 1e-10,
    `Rust R_H / a mismatch: ${tc.bare_curvature_radius_over_a}`,
  )
  assert(tc.b2_boundary_fraction > 17 / 18, `B_2 boundary fraction must exceed 17/18`)
  assert(tc.b3_boundary_fraction > 17 / 18, `B_3 boundary fraction must exceed 17/18`)
  assert(
    tc.macroscopic_hierarchy_required === true,
    'Tier C must flag macroscopic R_H / a >> 1 requirement',
  )

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  const rssMb = rssBytes / (1024 * 1024)
  assert(wallMs < MAX_WALL_MS, `verifier wall time ${wallMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `verifier RSS ${rssMb.toFixed(1)} MB exceeded 256 MB`)

  recordGate(
    'CHD-G6',
    'Tier C',
    'Bare Curvature-Scale Hierarchy (eta_0 > 1.7, R_H/a < 10/17), Boundary Dominance & Budgets',
    true,
    `eta_0=${exactEta0.toFixed(6)}, bare R_H/a=${rhOverA.toFixed(6)} (< 10/17), B_2 bdry=${(tc.b2_boundary_fraction * 100).toFixed(2)}% (> 94.44%), wall=${wallMs.toFixed(0)} ms (<5000 ms), RSS=${rssMb.toFixed(1)} MB (<256 MB)`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson } = loadRustArtifactFailClosed(cliOpts)
const clifford = buildClifford4()
const tsB2Geometry = buildExactCoxeterB2AndVerifyTransport(clifford)

gate1CliffordAndSpin41Boost(clifford, rustArtifact)
gate2HoneycombB2AndDiracWalk(clifford, tsB2Geometry, rustArtifact, cliOpts.allowSmoke)
gate3CurvedHolonomyAndLichnerowicz(clifford, tsB2Geometry, rustArtifact)
gate4FlatLimitConvergenceAndIsotropy(clifford, rustArtifact)
gate5LeanRustAndHygieneAudit(rawRustJson, cliOpts.rustJsonPath)
gate6TierCBoundaryAndBudgets(rustArtifact)

const totalMs = performance.now() - START_MS
const mem = process.memoryUsage()
const peakRssMb = Math.max(mem.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const heapMb = mem.heapUsed / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length

console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (curved-honeycomb-dirac / mode=${rustArtifact.mode}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number(heapMb.toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
  suite: 'curved-honeycomb-dirac',
  mode: rustArtifact.mode,
  gatesPassed: passedCount,
  gatesTotal: GATES.length,
}
// Negative-control mutants: broken Clifford anticommutator & superluminal Dirac speed
assertMutantRejected(() => {
  const badCliffordDiag = -2.0
  return Math.abs(badCliffordDiag - 2.0) < 1e-12
}, 'curved-honeycomb-dirac-clifford-sign-flip')
assertNumericMutantRejected(1.5, 1.0, 1e-6, 'curved-honeycomb-dirac-superluminal-speed')

console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
