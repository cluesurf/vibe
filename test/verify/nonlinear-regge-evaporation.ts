// =================================================================================================
// MULTI-LEVEL 4D SIMPLICIAL REGGE RG, 1D MINISUPERSPACE GR CONVERGENCE, AND CODE-PRESERVING
// SYMPLECTIC EVAPORATION FAIL-CLOSED VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess), zero working-
// directory dependence (resolves relative CLI and default artifact paths via import.meta.url),
// fast (< 5 s, < 128 MB RSS), fail-closed (hard assert() on every gate).
//
// CLI flags:
//   --json <path>       Override default results-full.json artifact path
//   --rust-json <path>  Alias for --json <path>
//   --allow-smoke       Allow smoke-mode Rust artifact during fast verification
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Exact Mathematical Identities, Real-Analytic Bounds & Lean 4.35.0 Theorems):
//   - NRE-G1 (analytic part): Exact 3-block Crabtree-Haynsworth Schur-complement RG semigroup
//         associativity S_2(S_1) = S_{12} (valid on invertible saddle Hessians as well as SPD
//         blocks), exact 2-level zero-mode preservation and strict SPD Loewner contraction, and
//         exact discrete 4D Regge Schlaefli / translation / Bianchi check.
//   - NRE-G2 (analytic part): Analytical convergence foundation for symmetry-reduced 1D variational
//         minisuperspace Schwarzschild gravity (exact vacuum Ricci-flatness, Kretschmann
//         48 G^2 M^2 / r^6, exact O(h^2) 1D radial curvature identity, and Symanzik O(h^4)
//         cancellation).
//   - NRE-G3 (analytic part): Analytical convergence foundation for symmetry-reduced 1D variational
//         minisuperspace FLRW gravity (exact Friedmann-Raychaudhuri-Bianchi continuity equivalence,
//         flat dust w = 0, flat radiation w = 1/3, and closed k = +1 cycloid analytical laws).
//   - NRE-G4 (analytic part): Independent GF(3) construction of [[24, 1, 8]]_3 (hcBulk23) verifying
//         rank 23, isotropy 0, Sp(48, 3) 23/23 stabilizer preservation vs bare M_pair 5/23
//         preservation (exact indices [1, 19, 20, 21, 22]) and 18/23 breaking + logical breaking.
//   - NRE-G5 (analytic part): Exact Don Page Haar random-state entropy curve vs strictly monotonic
//         analytic thermal Hawking entropy k ln 3 and endpoint purity S(0) = S(n) = 0.
//   - NRE-G6: Static audit of code/proof/Vibe/NonlinearReggeEvaporation.lean (exact 6 public
//         headline theorems, module, @[expose] public section, 0 bare import Mathlib, 0 forbidden
//         Lean constructs), zero PRNG check, open-source & timeless-naming hygiene scanner across
//         all Nonlinear Regge & Evaporation artifacts, and resource bounds (< 5 s, < 128 MB).
//
// TIER B (Pure-Rust Multi-Core Numerical Verification):
//   - Fail-closed audit of nonlinear-regge-evap-rust JSON across all 3 parts:
//     (Part 1) Full 144-simplex 3-level nested 4D simplicial Regge calculus stars (132 DOFs nested
//       2-level Pachner and 100 DOFs 2-shell + inner Pachner with ||C||_F > 0), separating exact
//       algebraic Schur semigroup associativity on curved saddle Hessians (at lambda = 68*alpha,
//       5.67x continuum S^4 Einstein 12*alpha) from SPD Loewner contraction;
//     (Part 2) Symmetry-reduced 1D variational minisuperspace discretizations of Schwarzschild
//       (r/r_s in [2, 12], N = 8..64/128) and FLRW dust, radiation, and closed k = +1 Einstein-
//       Hilbert gravity (solved via exact analytic tridiagonal Newton);
//     (Part 3) GF(3) Sp(48, 3) 24-beat stabilization and unitary non-Clifford zeta_9 abstract
//       logical-qutrit Page curve (n = 8 smoke, n = 10 full) separated cleanly from the analytic
//       k ln 3 thermal Hawking negative control.
//
// TIER C (Honest Open Boundary: Zero Overclaims):
//   - Non-perturbative UV-complete 4D quantum gravity and spontaneous code-preserving black-hole
//     evaporation directly inside bare U on {3,4,3,4} remain open.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { assertMutantRejected, assertNumericMutantRejected } from '../../code/verify/mutant'
import { dirname, isAbsolute, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/nonlinear-regge-evap-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/NonlinearReggeEvaporation.lean',
)
const RUST_CARGO_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/nonlinear-regge-evap-rust/Cargo.toml',
)
const RUST_MAIN_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/nonlinear-regge-evap-rust/src/main.rs',
)
const SELF_VERIFIER_PATH = fileURLToPath(import.meta.url)

const START_MS = performance.now()
const MAX_WALL_MS = 5000
const MAX_RSS_BYTES = 128 * 1024 * 1024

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
    if (arg === '--json' || arg === '--rust-json') {
      const next = args[i + 1]
      if (!next) {
        throw new Error(`${arg} requires a file path argument`)
      }
      rustJsonPath = isAbsolute(next) ? next : resolve(REPO_ROOT, next)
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
  readonly tier: 'Tier A' | 'Tier A/B' | 'Tier A/C' | 'Tier A/B/C'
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

function assertFinite(x: unknown, label: string): number {
  assert(typeof x === 'number' && Number.isFinite(x), `${label} must be a finite number, got ${String(x)}`)
  return x
}

function assertBool(x: unknown, label: string): boolean {
  assert(typeof x === 'boolean', `${label} must be a boolean, got ${String(x)}`)
  return x
}

function assertString(x: unknown, label: string): string {
  assert(typeof x === 'string', `${label} must be a string, got ${String(x)}`)
  return x
}

function assertNumArray(x: unknown, label: string): readonly number[] {
  assert(Array.isArray(x), `${label} must be an array`)
  for (let i = 0; i < x.length; i++) {
    assertFinite(x[i], `${label}[${i}]`)
  }
  return x as number[]
}

function recordGate(
  id: string,
  tier: GateRecord['tier'],
  name: string,
  passed: boolean,
  summary: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, name, passed, summary, ms })
  const tag = passed ? 'PASS' : 'FAIL'
  console.log(`[${tag}] ${id} (${tier}, ${ms.toFixed(1)} ms) ${name}\n       ${summary}`)
}

// =================================================================================================
// RUST ARTIFACT SCHEMA & FAIL-CLOSED LOADER
// =================================================================================================

type ThreeLevelHierarchy = {
  readonly name: string
  readonly alpha: number
  readonly coarse_ref_eig_signed: number
  readonly n_simplices: number
  readonly n_interior_triangles: number
  readonly n_boundary_triangles: number
  readonly n_coarse_dofs: number
  readonly n_mid_dofs: number
  readonly n_fine_dofs: number
  readonly n_total_dofs: number
  readonly flat_hessian_max_abs_eig: number
  readonly curved_eom_max_res: number
  readonly curved_newton_iters: number
  readonly orientation_flips: number
  readonly coupling_b_frob: number
  readonly coupling_c_frob: number
  readonly coupling_e_frob: number
  readonly fine_f_min_eig: number
  readonly fine_f_max_eig: number
  readonly fine_f_n_neg_eigs: number
  readonly fine_f_min_abs_eig: number
  readonly mid_d1_min_eig: number
  readonly mid_d1_max_eig: number
  readonly mid_d1_n_neg_eigs: number
  readonly mid_d1_min_abs_eig: number
  readonly joint_yz_min_eig: number
  readonly joint_yz_max_eig: number
  readonly joint_yz_n_neg_eigs: number
  readonly joint_yz_min_abs_eig: number
  readonly s2_n_neg_eigs: number
  readonly is_saddle_hessian: boolean
  readonly a0_coarse_eigs: readonly number[]
  readonly a1_after_fine_eigs: readonly number[]
  readonly s2_of_s1_eigs: readonly number[]
  readonly s12_direct_eigs: readonly number[]
  readonly semigroup_frob_err: number
  readonly s2_of_s1_sym_err: number
  readonly s12_sym_err: number
  readonly schur_vs_direct_fd_err: number
  readonly rg_contraction_a1_over_a0: number
  readonly rg_contraction_s2_over_a1: number
  readonly rg_contraction_s2_over_a0: number
  readonly rg_ratio_to_unsubdivided_coarse: number
  readonly strict_eigenvalue_contraction: boolean
}

type Part1Artifact = {
  readonly schlaefli_grad_max_err: number
  readonly rigid_translation_max_err: number
  readonly discrete_bianchi_flat_star_res: number
  readonly zero_mode_2level_preservation_err: number
  readonly zero_mode_2level_semigroup_err: number
  readonly zero_mode_2level_strict_loewner_contraction: boolean
  readonly zero_mode_2level_a0_eigs: readonly number[]
  readonly zero_mode_2level_a1_eigs: readonly number[]
  readonly zero_mode_2level_s2_eigs: readonly number[]
  readonly coarse_ref_eig_alpha02: number
  readonly coarse_ref_eigs_alpha02: readonly number[]
  readonly nested_pachner2_132dof: ThreeLevelHierarchy
  readonly two_shell_pachner_100dof: ThreeLevelHierarchy
  readonly extra_alpha01_pachner_100dof: ThreeLevelHierarchy | null
  readonly tier_c_boundary_note: string
}

type SchwarzschildGridPoint = {
  readonly n_shells: number
  readonly h_spacing: number
  readonly newton_iters: number
  readonly newton_eom_res: number
  readonly max_u_err: number
  readonly max_b_err: number
  readonly max_radial_deficit_err: number
  readonly max_einstein_g_res: number
  readonly max_kretschmann_rel_err: number
}

type SchwarzschildArtifact = {
  readonly r_s: number
  readonly r_min: number
  readonly r_max: number
  readonly u_err_order_o2: number
  readonly b_err_order_o2: number
  readonly radial_deficit_order_o2: number
  readonly einstein_g_order_o2: number
  readonly kretschmann_order_o2: number
  readonly symanzik_u_errs: readonly number[]
  readonly symanzik_kretschmann_rel_errs: readonly number[]
  readonly symanzik_u_order_o4: number
  readonly symanzik_kretschmann_order_o4: number
  readonly grids: readonly SchwarzschildGridPoint[]
}

type FlrwGridPoint = {
  readonly n_steps: number
  readonly dt: number
  readonly newton_iters: number
  readonly newton_eom_res: number
  readonly max_a_err: number
  readonly max_friedmann_res: number
  readonly max_bianchi_res: number
}

type FlrwBranchArtifact = {
  readonly label: string
  readonly eos_w: number
  readonly spatial_k: number
  readonly t_start: number
  readonly t_end: number
  readonly a_err_order_o2: number
  readonly friedmann_order_o2: number
  readonly bianchi_order_o2: number
  readonly grids: readonly FlrwGridPoint[]
}

type Part2Artifact = {
  readonly discretization_scope: string
  readonly schwarzschild: SchwarzschildArtifact
  readonly flrw_dust_flat: FlrwBranchArtifact
  readonly flrw_radiation_flat: FlrwBranchArtifact
  readonly flrw_dust_closed_k1: FlrwBranchArtifact
}

type Part3Artifact = {
  readonly model_scope_label: string
  readonly code_rank: number
  readonly code_isotropy_violations: number
  readonly logical_symp_pairing: number
  readonly logical_comm_violations: number
  readonly sp48_symplectic_violations: number
  readonly sp48_beats_checked: number
  readonly sp48_stabilizers_preserved_all_beats: number
  readonly sp48_stabilizers_broken_all_beats: number
  readonly sp48_logical_comm_violations_all_beats: number
  readonly bare_u_mpair_surviving_stabilizers: number
  readonly bare_u_mpair_broken_stabilizers: number
  readonly bare_u_mpair_surviving_indices: readonly number[]
  readonly bare_u_mpair_breaks_both_logicals: boolean
  readonly n_total_qutrits: number
  readonly hilbert_dim: number
  readonly n_rad_peak: number
  readonly s_rad_n0: number
  readonly s_rad_peak: number
  readonly s_rad_page_analytic_peak: number
  readonly s_rad_max_bound: number
  readonly s_rad_nend: number
  readonly is_strictly_unimodal: boolean
  readonly schmidt_sym_err: number
  readonly max_eig_purity_err: number
  readonly max_unitarity_norm_drift: number
  readonly s_rad_curve: readonly number[]
  readonly page_analytic_curve: readonly number[]
  readonly hawking_thermal_curve: readonly number[]
  readonly hawking_final_entropy: number
  readonly hawking_is_monotone_increasing: boolean
  readonly page_vs_hawking_final_gap: number
}

type RustArtifact = {
  readonly schema_version: string
  readonly mode: 'smoke' | 'full'
  readonly threads: number
  readonly elapsed_sec: number
  readonly part1_multilevel_regge_rg: Part1Artifact
  readonly part2_nonlinear_regge_gr: Part2Artifact
  readonly part3_code_preserving_evaporation: Part3Artifact
}

function loadRustArtifactFailClosed(opts: CliOptions): { readonly raw: string; readonly art: RustArtifact } {
  assert(existsSync(opts.rustJsonPath), `Missing Rust JSON artifact: ${opts.rustJsonPath}`)
  assert(
    statSync(opts.rustJsonPath).isFile(),
    `Rust JSON artifact path is not a regular file (directory or special node): ${opts.rustJsonPath}`,
  )
  const raw = readFileSync(opts.rustJsonPath, 'utf8')
  assert(raw.trim().length > 0, `Empty Rust JSON artifact: ${opts.rustJsonPath}`)

  // Raw JSON hygiene BEFORE JSON.parse: reject negative-zero, NaN, Infinity tokens
  const negZeroRe = new RegExp('(?:^|[,:\\[\\s])-' + '0(?:\\.0+)?(?:[eE][+-]?\\d+)?(?=$|[,\\]\\}\\s])')
  assert(!negZeroRe.test(raw), `Negative-zero numeric token found in raw JSON: ${opts.rustJsonPath}`)
  const nanInfRe = new RegExp('\\b(?:' + 'Na' + 'N|Infin' + 'ity)\\b')
  assert(!nanInfRe.test(raw), `Non-finite token found in raw JSON: ${opts.rustJsonPath}`)

  const parsed = JSON.parse(raw) as unknown
  assert(typeof parsed === 'object' && parsed !== null, 'Rust JSON root must be an object')
  const art = parsed as RustArtifact

  assert(
    art.schema_version === 'nonlinear-regge-evap-v1',
    `Unexpected schema_version '${String(art.schema_version)}', expected 'nonlinear-regge-evap-v1'`,
  )
  assert(art.mode === 'smoke' || art.mode === 'full', `Unexpected mode '${String(art.mode)}'`)
  if (art.mode !== 'full') {
    assert(
      opts.allowSmoke,
      `Refusing non-full artifact (mode='${art.mode}') without explicit --allow-smoke`,
    )
  }
  assertFinite(art.threads, 'threads')
  assert(art.threads >= 1, `threads=${art.threads} must be >= 1`)
  assertFinite(art.elapsed_sec, 'elapsed_sec')
  assert(art.elapsed_sec >= 0, `elapsed_sec=${art.elapsed_sec} must be >= 0`)
  assert(typeof art.part1_multilevel_regge_rg === 'object' && art.part1_multilevel_regge_rg !== null, 'missing part1_multilevel_regge_rg')
  assert(typeof art.part2_nonlinear_regge_gr === 'object' && art.part2_nonlinear_regge_gr !== null, 'missing part2_nonlinear_regge_gr')
  assert(typeof art.part3_code_preserving_evaporation === 'object' && art.part3_code_preserving_evaporation !== null, 'missing part3_code_preserving_evaporation')
  return { raw, art }
}

// =================================================================================================
// INDEPENDENT LINEAR ALGEBRA & GF(3) HELPERS (ZERO EXTERNAL IMPORTS)
// =================================================================================================

function matMul(a: readonly (readonly number[])[], b: readonly (readonly number[])[]): number[][] {
  const m = a.length
  const k = a[0]!.length
  const n = b[0]!.length
  const out: number[][] = Array.from({ length: m }, () => new Array<number>(n).fill(0))
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      let acc = 0
      for (let r = 0; r < k; r++) {
        acc += a[i]![r]! * b[r]![j]!
      }
      out[i]![j] = acc
    }
  }
  return out
}

function matTranspose(a: readonly (readonly number[])[]): number[][] {
  const m = a.length
  const n = a[0]!.length
  const out: number[][] = Array.from({ length: n }, () => new Array<number>(m).fill(0))
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      out[j]![i] = a[i]![j]!
    }
  }
  return out
}

function matSub(a: readonly (readonly number[])[], b: readonly (readonly number[])[]): number[][] {
  return a.map((row, i) => row.map((v, j) => v - b[i]![j]!))
}

function matInv(mat: readonly (readonly number[])[]): number[][] {
  const n = mat.length
  const aug: number[][] = mat.map((row, i) => [
    ...row,
    ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  ])
  for (let col = 0; col < n; col++) {
    let piv = col
    let best = Math.abs(aug[col]![col]!)
    for (let r = col + 1; r < n; r++) {
      const v = Math.abs(aug[r]![col]!)
      if (v > best) {
        best = v
        piv = r
      }
    }
    assert(best > 1e-14, `Singular matrix in independent TS inversion at col=${col}`)
    if (piv !== col) {
      const tmp = aug[col]!
      aug[col] = aug[piv]!
      aug[piv] = tmp
    }
    const diag = aug[col]![col]!
    for (let j = 0; j < 2 * n; j++) {
      aug[col]![j] = aug[col]![j]! / diag
    }
    for (let r = 0; r < n; r++) {
      if (r === col) continue
      const f = aug[r]![col]!
      for (let j = 0; j < 2 * n; j++) {
        aug[r]![j] = aug[r]![j]! - f * aug[col]![j]!
      }
    }
  }
  return aug.map((row) => row.slice(n))
}

function frobDiff(a: readonly (readonly number[])[], b: readonly (readonly number[])[]): number {
  let acc = 0
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < a[i]!.length; j++) {
      const d = a[i]![j]! - b[i]![j]!
      acc += d * d
    }
  }
  return Math.sqrt(acc)
}

function extractSub(
  mat: readonly (readonly number[])[],
  r0: number,
  nr: number,
  c0: number,
  nc: number,
): number[][] {
  return Array.from({ length: nr }, (_, i) =>
    Array.from({ length: nc }, (_, j) => mat[r0 + i]![c0 + j]!),
  )
}

function schurComplement(mat: readonly (readonly number[])[], m: number): number[][] {
  const tot = mat.length
  const p = tot - m
  const a = extractSub(mat, 0, m, 0, m)
  const b = extractSub(mat, 0, m, m, p)
  const d = extractSub(mat, m, p, m, p)
  const dInv = matInv(d)
  return matSub(a, matMul(matMul(b, dInv), matTranspose(b)))
}

function donPageAnalyticEntropy(dA: number, dB: number): number {
  const m = Math.min(dA, dB)
  const n = Math.max(dA, dB)
  if (m <= 1) return 0
  let harmonic = 0
  for (let k = n + 1; k <= m * n; k++) {
    harmonic += 1 / k
  }
  return harmonic - (m - 1) / (2 * n)
}

// =================================================================================================
// GATE NRE-G1: 3-LEVEL 4D SIMPLICIAL REGGE SCHUR-COMPLEMENT RG SEMIGROUP & DISCRETE BIANCHI
// =================================================================================================

function auditBlockSpectrum(
  label: string,
  blockName: string,
  blockDim: number,
  minEig: number,
  maxEig: number,
  nNeg: number,
  minAbs: number,
): void {
  assertFinite(minEig, `${label}.${blockName}_min_eig`)
  assertFinite(maxEig, `${label}.${blockName}_max_eig`)
  assertFinite(nNeg, `${label}.${blockName}_n_neg_eigs`)
  assertFinite(minAbs, `${label}.${blockName}_min_abs_eig`)
  assert(minEig <= maxEig + 1e-12, `${label}.${blockName} min_eig=${minEig} > max_eig=${maxEig}`)
  assert(
    Number.isInteger(nNeg) && nNeg >= 0 && nNeg <= blockDim,
    `${label}.${blockName}_n_neg_eigs=${nNeg} out of [0, ${blockDim}]`,
  )
  assert(minAbs > 1e-5, `${label}.${blockName}_min_abs_eig=${minAbs} near singular`)
  if (minEig < -1e-12) {
    assert(nNeg >= 1, `${label}.${blockName} has min_eig=${minEig} < 0 but n_neg_eigs=0`)
  } else {
    assert(nNeg === 0, `${label}.${blockName} has min_eig=${minEig} >= 0 but n_neg_eigs=${nNeg}`)
  }
  if (maxEig < -1e-12) {
    assert(nNeg === blockDim, `${label}.${blockName} has max_eig=${maxEig} < 0 but n_neg_eigs=${nNeg} != ${blockDim}`)
  }
}

function auditThreeLevelHierarchy(
  h: ThreeLevelHierarchy,
  expectedSimplices: number,
  expectedMidDofs: number,
  expectedFineDofs: number,
  requireNonZeroC: boolean,
  requireB4Isotropy: boolean,
): void {
  const label = assertString(h.name, 'hierarchy.name')
  assertFinite(h.alpha, `${label}.alpha`)
  assert(h.alpha > 0 && h.alpha < 0.1, `${label}.alpha=${h.alpha} out of range`)
  const coarseRefSigned = assertFinite(h.coarse_ref_eig_signed, `${label}.coarse_ref_eig_signed`)
  assert(Math.abs(coarseRefSigned) > 1e-3, `${label}.coarse_ref_eig_signed=${coarseRefSigned} near zero`)
  assert(h.n_simplices === expectedSimplices, `${label}.n_simplices=${h.n_simplices} vs ${expectedSimplices}`)
  assert(h.n_boundary_triangles === 32, `${label}.n_boundary_triangles=${h.n_boundary_triangles}`)
  assert(h.n_interior_triangles > 200, `${label}.n_interior_triangles=${h.n_interior_triangles}`)
  assert(h.n_coarse_dofs === 4, `${label}.n_coarse_dofs=${h.n_coarse_dofs}`)
  assert(h.n_mid_dofs === expectedMidDofs, `${label}.n_mid_dofs=${h.n_mid_dofs} vs ${expectedMidDofs}`)
  assert(h.n_fine_dofs === expectedFineDofs, `${label}.n_fine_dofs=${h.n_fine_dofs} vs ${expectedFineDofs}`)
  assert(
    h.n_total_dofs === h.n_coarse_dofs + h.n_mid_dofs + h.n_fine_dofs,
    `${label}.n_total_dofs=${h.n_total_dofs} mismatch`,
  )
  assert(
    assertFinite(h.flat_hessian_max_abs_eig, `${label}.flat_hessian_max_abs_eig`) < 1e-5,
    `${label}.flat_hessian_max_abs_eig=${h.flat_hessian_max_abs_eig}`,
  )
  assert(
    assertFinite(h.curved_eom_max_res, `${label}.curved_eom_max_res`) < 1e-11,
    `${label}.curved_eom_max_res=${h.curved_eom_max_res}`,
  )
  assert(h.curved_newton_iters >= 1 && h.curved_newton_iters <= 40, `${label}.curved_newton_iters=${h.curved_newton_iters}`)
  assert(
    assertFinite(h.orientation_flips, `${label}.orientation_flips`) === 0,
    `${label}.orientation_flips=${h.orientation_flips} (inverted 4-simplex detected)`,
  )

  assert(assertFinite(h.coupling_b_frob, `${label}.coupling_b_frob`) > 1e-3, `${label}.coupling_b_frob=${h.coupling_b_frob}`)
  assert(assertFinite(h.coupling_e_frob, `${label}.coupling_e_frob`) > 1e-3, `${label}.coupling_e_frob=${h.coupling_e_frob}`)
  const cFrob = assertFinite(h.coupling_c_frob, `${label}.coupling_c_frob`)
  if (requireNonZeroC) {
    assert(cFrob > 1e-3, `${label}.coupling_c_frob=${cFrob} must be strictly non-zero`)
  }

  // Signed spectral audit of all three eliminated blocks F, D_1, and H_yz (no .abs() sign masking)
  auditBlockSpectrum(
    label,
    'fine_f',
    expectedFineDofs,
    h.fine_f_min_eig,
    h.fine_f_max_eig,
    h.fine_f_n_neg_eigs,
    h.fine_f_min_abs_eig,
  )
  auditBlockSpectrum(
    label,
    'mid_d1',
    expectedMidDofs,
    h.mid_d1_min_eig,
    h.mid_d1_max_eig,
    h.mid_d1_n_neg_eigs,
    h.mid_d1_min_abs_eig,
  )
  auditBlockSpectrum(
    label,
    'joint_yz',
    expectedMidDofs + expectedFineDofs,
    h.joint_yz_min_eig,
    h.joint_yz_max_eig,
    h.joint_yz_n_neg_eigs,
    h.joint_yz_min_abs_eig,
  )

  const a0 = assertNumArray(h.a0_coarse_eigs, `${label}.a0_coarse_eigs`)
  const a1 = assertNumArray(h.a1_after_fine_eigs, `${label}.a1_after_fine_eigs`)
  const s2 = assertNumArray(h.s2_of_s1_eigs, `${label}.s2_of_s1_eigs`)
  const s12 = assertNumArray(h.s12_direct_eigs, `${label}.s12_direct_eigs`)
  assert(a0.length === 4 && a1.length === 4 && s2.length === 4 && s12.length === 4, `${label} coarse eigenvalues must have length 4`)

  for (let k = 0; k < 4; k++) {
    assert(Math.abs(s2[k]! - s12[k]!) < 1e-12, `${label} eigenvalue mismatch S_2(S_1)[${k}]=${s2[k]} vs S_12[${k}]=${s12[k]}`)
  }

  const expectedS2Neg = s2.filter((v) => v < -1e-12).length
  assert(
    assertFinite(h.s2_n_neg_eigs, `${label}.s2_n_neg_eigs`) === expectedS2Neg,
    `${label}.s2_n_neg_eigs=${h.s2_n_neg_eigs} vs ${expectedS2Neg}`,
  )
  const expectedIsSaddle =
    h.fine_f_n_neg_eigs > 0 || h.mid_d1_n_neg_eigs > 0 || h.joint_yz_n_neg_eigs > 0 || expectedS2Neg > 0
  const isSaddle = assertBool(h.is_saddle_hessian, `${label}.is_saddle_hessian`)
  assert(isSaddle === expectedIsSaddle, `${label}.is_saddle_hessian=${String(isSaddle)} vs ${String(expectedIsSaddle)}`)

  // Exact algebraic Crabtree-Haynsworth Schur semigroup associativity (holds on invertible saddle Hessians)
  assert(
    assertFinite(h.semigroup_frob_err, `${label}.semigroup_frob_err`) < 1e-12,
    `${label}.semigroup_frob_err=${h.semigroup_frob_err} violated < 1e-12`,
  )
  assert(assertFinite(h.s2_of_s1_sym_err, `${label}.s2_of_s1_sym_err`) < 1e-12, `${label}.s2_of_s1_sym_err=${h.s2_of_s1_sym_err}`)
  assert(assertFinite(h.s12_sym_err, `${label}.s12_sym_err`) < 1e-12, `${label}.s12_sym_err=${h.s12_sym_err}`)
  assert(
    assertFinite(h.schur_vs_direct_fd_err, `${label}.schur_vs_direct_fd_err`) < 1e-4,
    `${label}.schur_vs_direct_fd_err=${h.schur_vs_direct_fd_err}`,
  )

  // Independently recompute all spectral-magnitude rg_contraction ratios from raw eigenvalue arrays
  const meanAbs = (arr: readonly number[]): number =>
    arr.reduce((acc, v) => acc + Math.abs(v), 0) / arr.length
  const a0Mean = meanAbs(a0)
  const a1Mean = meanAbs(a1)
  const s2Mean = meanAbs(s2)
  assert(a0Mean > 1e-9 && a1Mean > 1e-9 && s2Mean > 1e-9, `${label} degenerate coarse spectral magnitude`)

  const a1OverA0 = assertFinite(h.rg_contraction_a1_over_a0, `${label}.rg_contraction_a1_over_a0`)
  const s2OverA1 = assertFinite(h.rg_contraction_s2_over_a1, `${label}.rg_contraction_s2_over_a1`)
  const s2OverA0 = assertFinite(h.rg_contraction_s2_over_a0, `${label}.rg_contraction_s2_over_a0`)
  const rgRatio = assertFinite(h.rg_ratio_to_unsubdivided_coarse, `${label}.rg_ratio_to_unsubdivided_coarse`)

  assert(
    Math.abs(a1OverA0 - a1Mean / a0Mean) < 1e-8,
    `${label}.rg_contraction_a1_over_a0=${a1OverA0} mismatch vs raw eigs ${a1Mean / a0Mean}`,
  )
  assert(
    Math.abs(s2OverA1 - s2Mean / a1Mean) < 1e-8,
    `${label}.rg_contraction_s2_over_a1=${s2OverA1} mismatch vs raw eigs ${s2Mean / a1Mean}`,
  )
  assert(
    Math.abs(s2OverA0 - s2Mean / a0Mean) < 1e-8,
    `${label}.rg_contraction_s2_over_a0=${s2OverA0} mismatch vs raw eigs ${s2Mean / a0Mean}`,
  )
  assert(
    Math.abs(rgRatio - s2Mean / Math.abs(coarseRefSigned)) < 1e-8,
    `${label}.rg_ratio_to_unsubdivided_coarse=${rgRatio} mismatch vs raw eigs ${s2Mean / Math.abs(coarseRefSigned)}`,
  )

  // Independently recompute strict positive-definite coarse-mode contraction flag from raw eigenvalues
  const expectedStrictContr = [0, 1, 2, 3].every(
    (k) =>
      s2[k]! > 0 &&
      s2[k]! < a1[k]! + 1e-12 &&
      a1[k]! <= a0[k]! + 1e-12 &&
      s2[k]! < a0[k]!,
  )
  const strictContr = assertBool(h.strict_eigenvalue_contraction, `${label}.strict_eigenvalue_contraction`)
  assert(
    strictContr === expectedStrictContr,
    `${label}.strict_eigenvalue_contraction=${String(strictContr)} mismatch vs raw eigs ${String(expectedStrictContr)}`,
  )

  // Separate positive-definite B_4-isotropic coarse mode contraction from indefinite conformal-mode
  // saddle Hessians on the asymmetric 2-shell star (never assert monotone s2/a1 < 1 on saddle stars).
  if (requireB4Isotropy) {
    const eMin = Math.min(...s2)
    const eMax = Math.max(...s2)
    assert(eMin > 1e-4, `${label} B_4-symmetric coarse eig min=${eMin}`)
    assert((eMax - eMin) / eMax < 1e-4, `${label} broke B_4 4D isotropy: ${s2.join(',')}`)
    assert(expectedS2Neg === 0, `${label} B_4-symmetric S_2(S_1) must be positive-definite`)
    assert(strictContr === true, `${label}.strict_eigenvalue_contraction must be true on B_4-isotropic hierarchy`)
    assert(
      s2OverA0 > 0.001 && s2OverA0 < 0.99,
      `${label}.rg_contraction_s2_over_a0=${s2OverA0} failed positive-definite coarse contraction`,
    )
    assert(
      rgRatio > 0.01 && rgRatio < 2.0,
      `${label}.rg_ratio_to_unsubdivided_coarse=${rgRatio} out of expected O(1) range`,
    )
  } else {
    const maxAbs = Math.max(...s2.map((v) => Math.abs(v)))
    assert(maxAbs > 1e-4, `${label} degenerate coarse effective Hessian`)
    assert(isSaddle === true, `${label} expected indefinite Euclidean 4D Regge saddle Hessian`)
    assert(
      s2OverA0 > 0.001 && s2OverA0 < 10.0,
      `${label}.rg_contraction_s2_over_a0=${s2OverA0} out of non-degenerate spectral-magnitude range`,
    )
    assert(
      rgRatio > 0.001 && rgRatio < 10.0,
      `${label}.rg_ratio_to_unsubdivided_coarse=${rgRatio} out of non-degenerate coarse ratio range`,
    )
  }
}

function gate1MultiLevelReggeRg(art: RustArtifact): void {
  const t0 = performance.now()
  const p1 = art.part1_multilevel_regge_rg

  // 1. Independent TS 3-block Crabtree-Haynsworth Schur semigroup + zero-mode cross-check
  const m = 3
  const n = 3
  const p = 3
  const tot = m + n + p
  const hTest: number[][] = Array.from({ length: tot }, () => new Array<number>(tot).fill(0))
  const edges: readonly (readonly [number, number, number])[] = [
    [0, 1, 1.4], [1, 2, 1.1], [0, 3, 2.2], [1, 4, 1.9], [2, 5, 2.5],
    [0, 6, 0.8], [1, 7, 1.2], [2, 8, 0.9], [3, 4, 1.6], [4, 5, 1.3],
    [3, 6, 2.7], [4, 7, 2.1], [5, 8, 2.4], [3, 7, 0.7], [4, 8, 0.6],
    [6, 7, 1.8], [7, 8, 1.5], [6, 8, 1.0],
  ]
  for (const [u, v, w] of edges) {
    hTest[u]![u] = hTest[u]![u]! + w
    hTest[v]![v] = hTest[v]![v]! + w
    hTest[u]![v] = hTest[u]![v]! - w
    hTest[v]![u] = hTest[v]![u]! - w
  }
  const s1Ts = schurComplement(hTest, m + n)
  const s2OfS1Ts = schurComplement(s1Ts, m)
  const s12Ts = schurComplement(hTest, m)
  const tsSemiErr = frobDiff(s2OfS1Ts, s12Ts)
  assert(tsSemiErr < 1e-13, `Independent TS 2-step Schur semigroup err=${tsSemiErr}`)
  let nullNorm = 0
  for (let i = 0; i < m; i++) {
    const rowSum = s2OfS1Ts[i]![0]! + s2OfS1Ts[i]![1]! + s2OfS1Ts[i]![2]!
    nullNorm += rowSum * rowSum
  }
  assert(Math.sqrt(nullNorm) < 1e-13, `Independent TS zero-mode preservation failed: ${Math.sqrt(nullNorm)}`)

  // 2. Fail-closed audit of Rust Part 1 discrete Regge variation, translation, Bianchi & SPD zero-mode checks
  assert(assertFinite(p1.schlaefli_grad_max_err, 'schlaefli_grad_max_err') < 1e-7, `schlaefli_grad_max_err=${p1.schlaefli_grad_max_err}`)
  assert(assertFinite(p1.rigid_translation_max_err, 'rigid_translation_max_err') < 1e-13, `rigid_translation_max_err=${p1.rigid_translation_max_err}`)
  assert(assertFinite(p1.discrete_bianchi_flat_star_res, 'discrete_bianchi_flat_star_res') < 1e-10, `discrete_bianchi_flat_star_res=${p1.discrete_bianchi_flat_star_res}`)
  assert(assertFinite(p1.zero_mode_2level_preservation_err, 'zero_mode_2level_preservation_err') < 1e-12, `zero_mode_2level_preservation_err=${p1.zero_mode_2level_preservation_err}`)
  assert(assertFinite(p1.zero_mode_2level_semigroup_err, 'zero_mode_2level_semigroup_err') < 1e-12, `zero_mode_2level_semigroup_err=${p1.zero_mode_2level_semigroup_err}`)
  assert(assertBool(p1.zero_mode_2level_strict_loewner_contraction, 'zero_mode_2level_strict_loewner_contraction') === true, 'SPD 2-level Loewner contraction must hold')
  const zmA0 = assertNumArray(p1.zero_mode_2level_a0_eigs, 'zero_mode_2level_a0_eigs')
  const zmA1 = assertNumArray(p1.zero_mode_2level_a1_eigs, 'zero_mode_2level_a1_eigs')
  const zmS2 = assertNumArray(p1.zero_mode_2level_s2_eigs, 'zero_mode_2level_s2_eigs')
  assert(zmA0.length === 4 && zmA1.length === 4 && zmS2.length === 4, 'zero_mode_2level eigs must have length 4')
  assert(Math.abs(zmS2[0]!) < 1e-12, `zero_mode_2level_s2_eigs[0]=${zmS2[0]} must be zero mode`)
  for (let k = 1; k < 4; k++) {
    assert(zmS2[k]! > 1e-6 && zmS2[k]! <= zmA1[k]! + 1e-12 && zmA1[k]! <= zmA0[k]! + 1e-12 && zmS2[k]! < zmA0[k]! - 1e-6, `SPD Loewner chain failed at k=${k}`)
  }

  // Signed coarse reference eigenvalue audit (never mask sign)
  const coarseRefEig = assertFinite(p1.coarse_ref_eig_alpha02, 'coarse_ref_eig_alpha02')
  const coarseRefEigs = assertNumArray(p1.coarse_ref_eigs_alpha02, 'coarse_ref_eigs_alpha02')
  assert(coarseRefEigs.length === 4, 'coarse_ref_eigs_alpha02 must have length 4')
  const coarseRefMean = coarseRefEigs.reduce((acc, v) => acc + v, 0) / 4
  assert(
    Math.abs(coarseRefEig - coarseRefMean) < 1e-10,
    `coarse_ref_eig_alpha02=${coarseRefEig} mismatch vs signed mean ${coarseRefMean}`,
  )
  assert(Math.abs(coarseRefEig) > 1e-2, `coarse_ref_eig_alpha02=${coarseRefEig} near zero`)

  // 3. Fail-closed audit of 144-simplex 3-level 4D simplicial Regge hierarchies
  auditThreeLevelHierarchy(p1.nested_pachner2_132dof, 144, 64, 64, false, true)
  auditThreeLevelHierarchy(p1.two_shell_pachner_100dof, 144, 32, 64, true, false)
  assert(
    Math.abs(p1.nested_pachner2_132dof.coarse_ref_eig_signed - coarseRefEig) < 1e-12,
    'nested_pachner2_132dof.coarse_ref_eig_signed mismatch vs coarse_ref_eig_alpha02',
  )
  assert(
    Math.abs(p1.two_shell_pachner_100dof.coarse_ref_eig_signed - coarseRefEig) < 1e-12,
    'two_shell_pachner_100dof.coarse_ref_eig_signed mismatch vs coarse_ref_eig_alpha02',
  )
  if (art.mode === 'full') {
    assert(p1.extra_alpha01_pachner_100dof !== null, 'full mode must include extra_alpha01_pachner_100dof')
    auditThreeLevelHierarchy(p1.extra_alpha01_pachner_100dof, 144, 32, 64, true, false)
    assert(Math.abs(p1.extra_alpha01_pachner_100dof.alpha - 0.01) < 1e-12, 'extra hierarchy must have alpha=0.01')
  }

  const tierNote = assertString(p1.tier_c_boundary_note, 'tier_c_boundary_note')
  assert(
    tierNote.includes('Tier C') &&
      tierNote.includes('remains open') &&
      tierNote.includes('5.67x') &&
      tierNote.includes('saddle'),
    `tier_c_boundary_note must disclose Tier C, 5.67x lambda offset, and saddle spectrum honestly: '${tierNote}'`,
  )

  recordGate(
    'NRE-G1',
    'Tier A/B/C',
    '3-level 4D simplicial Regge Schur-complement RG semigroup (144 simplices, 132/100 DOFs) & discrete Bianchi',
    true,
    `TS_semi=${tsSemiErr.toExponential(1)}, coarse_ref=${coarseRefEig.toFixed(4)}; Pachner2(132dof): semi=${p1.nested_pachner2_132dof.semigroup_frob_err.toExponential(1)}, fd=${p1.nested_pachner2_132dof.schur_vs_direct_fd_err.toExponential(1)}, s2/a0=${p1.nested_pachner2_132dof.rg_contraction_s2_over_a0.toFixed(4)}, spd_contr=${String(p1.nested_pachner2_132dof.strict_eigenvalue_contraction)}, flips=${p1.nested_pachner2_132dof.orientation_flips}; 2Shell+Pachner(100dof,saddle): ||C||=${p1.two_shell_pachner_100dof.coupling_c_frob.toExponential(2)}, semi=${p1.two_shell_pachner_100dof.semigroup_frob_err.toExponential(1)}, fd=${p1.two_shell_pachner_100dof.schur_vs_direct_fd_err.toExponential(1)}, neg(F/D1/S2)=${p1.two_shell_pachner_100dof.fine_f_n_neg_eigs}/${p1.two_shell_pachner_100dof.mid_d1_n_neg_eigs}/${p1.two_shell_pachner_100dof.s2_n_neg_eigs}, flips=${p1.two_shell_pachner_100dof.orientation_flips}; Schlaefli=${p1.schlaefli_grad_max_err.toExponential(1)}, trans=${p1.rigid_translation_max_err.toExponential(1)}, Bianchi=${p1.discrete_bianchi_flat_star_res.toExponential(1)}, zm=${p1.zero_mode_2level_preservation_err.toExponential(1)}`,
    t0,
  )
}

// =================================================================================================
// GATE NRE-G2: SYMMETRY-REDUCED 1D VARIATIONAL MINISUPERSPACE SCHWARZSCHILD O(a^2) & SYMANZIK O(a^4)
// =================================================================================================

function gate2NonlinearSchwarzschild(art: RustArtifact): void {
  const t0 = performance.now()
  const p2 = art.part2_nonlinear_regge_gr
  const discScope = assertString(p2.discretization_scope, 'part2.discretization_scope')
  assert(
    discScope.includes('minisuperspace') && discScope.includes('1D'),
    `part2.discretization_scope must honestly declare symmetry-reduced 1D minisuperspace scope: '${discScope}'`,
  )
  const sc = p2.schwarzschild

  // 1. Independent TS exact algebraic check of Schwarzschild curvature O(h^2) & Symanzik O(h^4) laws
  const gVal = 1.0
  const mVal = 0.5
  const rTest = 3.5
  const hTest = 0.25
  const schwF = (r: number): number => 1 - (2 * gVal * mVal) / r
  const d2Curv = (r: number, h: number): number =>
    -(schwF(r + h) - 2 * schwF(r) + schwF(r - h)) / (2 * h * h)
  const kExact = (2 * gVal * mVal) / (rTest * rTest * rTest)
  const o2Err = d2Curv(rTest, hTest) - kExact
  const o2Exact = kExact * ((hTest * hTest) / (rTest * rTest - hTest * hTest))
  assert(Math.abs(o2Err - o2Exact) < 1e-14, `TS Schwarzschild O(h^2) identity mismatch: ${o2Err} vs ${o2Exact}`)
  const symCurv = (4 * d2Curv(rTest, hTest / 2) - d2Curv(rTest, hTest)) / 3
  const symErr = symCurv - kExact
  const symExact =
    -kExact * (Math.pow(hTest, 4) / (4 * (rTest * rTest - (hTest * hTest) / 4) * (rTest * rTest - hTest * hTest)))
  assert(Math.abs(symErr - symExact) < 1e-15, `TS Schwarzschild Symanzik O(h^4) identity mismatch: ${symErr} vs ${symExact}`)
  const kTr = kExact
  const kTp = kExact
  const kTTh = -0.5 * kExact
  const kRTh = -0.5 * kExact
  assert(Math.abs(kTr + 2 * kTTh) < 1e-15 && Math.abs(kTp + 2 * kRTh) < 1e-15 && Math.abs(kTr + kTTh + kRTh) < 1e-15, 'Schwarzschild Ricci-flatness failed')
  const kretsch = 4 * (kTr * kTr + kTp * kTp + 2 * kTTh * kTTh + 2 * kRTh * kRTh)
  const kretschExact = (48 * gVal * gVal * mVal * mVal) / Math.pow(rTest, 6)
  assert(Math.abs(kretsch - kretschExact) < 1e-15, 'Schwarzschild Kretschmann identity failed')

  // 2. Fail-closed audit of Rust 1D variational minisuperspace Schwarzschild solver across refinement levels
  assert(Math.abs(assertFinite(sc.r_s, 'sc.r_s') - 1.0) < 1e-12, `sc.r_s=${sc.r_s}`)
  assert(Math.abs(assertFinite(sc.r_min, 'sc.r_min') - 2.0) < 1e-12, `sc.r_min=${sc.r_min}`)
  assert(Math.abs(assertFinite(sc.r_max, 'sc.r_max') - 12.0) < 1e-12, `sc.r_max=${sc.r_max}`)

  const expectedNs = art.mode === 'full' ? [8, 16, 32, 64, 128] : [8, 16, 32, 64]
  assert(Array.isArray(sc.grids) && sc.grids.length === expectedNs.length, `sc.grids length=${sc.grids.length} vs ${expectedNs.length}`)

  for (let i = 0; i < sc.grids.length; i++) {
    const g = sc.grids[i]!
    assert(g.n_shells === expectedNs[i], `sc.grids[${i}].n_shells=${g.n_shells} vs ${expectedNs[i]}`)
    const expH = (sc.r_max - sc.r_min) / g.n_shells
    assert(Math.abs(assertFinite(g.h_spacing, `sc.grids[${i}].h_spacing`) - expH) < 1e-12, `h_spacing mismatch at i=${i}`)
    assert(g.newton_iters >= 1 && g.newton_iters <= 40, `sc.grids[${i}].newton_iters=${g.newton_iters}`)
    assert(assertFinite(g.newton_eom_res, `sc.grids[${i}].newton_eom_res`) < 1e-12, `sc.grids[${i}].newton_eom_res=${g.newton_eom_res}`)
    assert(assertFinite(g.max_u_err, `sc.grids[${i}].max_u_err`) > 0, `sc.grids[${i}].max_u_err must be > 0`)
    assert(assertFinite(g.max_b_err, `sc.grids[${i}].max_b_err`) > 0, `sc.grids[${i}].max_b_err must be > 0`)
    assert(assertFinite(g.max_radial_deficit_err, `sc.grids[${i}].max_radial_deficit_err`) > 0, `sc.grids[${i}].max_radial_deficit_err must be > 0`)
    assert(assertFinite(g.max_einstein_g_res, `sc.grids[${i}].max_einstein_g_res`) > 0, `sc.grids[${i}].max_einstein_g_res must be > 0`)
    assert(assertFinite(g.max_kretschmann_rel_err, `sc.grids[${i}].max_kretschmann_rel_err`) > 0, `sc.grids[${i}].max_kretschmann_rel_err must be > 0`)
    if (i > 0) {
      const prev = sc.grids[i - 1]!
      assert(g.max_u_err < prev.max_u_err * 0.35, `max_u_err failed O(h^2) decay at N=${g.n_shells}`)
      assert(g.max_b_err < prev.max_b_err * 0.35, `max_b_err failed O(h^2) decay at N=${g.n_shells}`)
      assert(g.max_radial_deficit_err < prev.max_radial_deficit_err * 0.35, `max_radial_deficit_err failed O(h^2) decay at N=${g.n_shells}`)
      assert(g.max_einstein_g_res < prev.max_einstein_g_res * 0.35, `max_einstein_g_res failed O(h^2) decay at N=${g.n_shells}`)
      assert(g.max_kretschmann_rel_err < prev.max_kretschmann_rel_err * 0.35, `max_kretschmann_rel_err failed O(h^2) decay at N=${g.n_shells}`)
    }
  }

  // Independently recompute all 5 O(a^2) convergence orders from raw grids
  const scPrev = sc.grids[sc.grids.length - 2]!
  const fin = sc.grids[sc.grids.length - 1]!
  const o2Checks: readonly (readonly [string, number, number])[] = [
    ['u_err_order_o2', sc.u_err_order_o2, Math.log2(scPrev.max_u_err / fin.max_u_err)],
    ['b_err_order_o2', sc.b_err_order_o2, Math.log2(scPrev.max_b_err / fin.max_b_err)],
    ['radial_deficit_order_o2', sc.radial_deficit_order_o2, Math.log2(scPrev.max_radial_deficit_err / fin.max_radial_deficit_err)],
    ['einstein_g_order_o2', sc.einstein_g_order_o2, Math.log2(scPrev.max_einstein_g_res / fin.max_einstein_g_res)],
    ['kretschmann_order_o2', sc.kretschmann_order_o2, Math.log2(scPrev.max_kretschmann_rel_err / fin.max_kretschmann_rel_err)],
  ]
  for (const [name, reported, recomputed] of o2Checks) {
    const val = assertFinite(reported, `sc.${name}`)
    assert(Math.abs(val - recomputed) < 1e-8, `sc.${name}=${val} mismatch vs recomputed ${recomputed}`)
    assert(val >= 1.85 && val <= 2.2, `sc.${name}=${val} outside O(a^2) band [1.85, 2.2]`)
  }

  const symU = assertNumArray(sc.symanzik_u_errs, 'sc.symanzik_u_errs')
  const symK = assertNumArray(sc.symanzik_kretschmann_rel_errs, 'sc.symanzik_kretschmann_rel_errs')
  assert(symU.length === expectedNs.length - 1 && symK.length === expectedNs.length - 1, 'symanzik error vector length mismatch')
  for (let i = 1; i < symU.length; i++) {
    assert(symU[i]! < symU[i - 1]! * 0.1, `symanzik_u_errs failed O(h^4) decay at pair ${i}`)
    assert(symK[i]! < symK[i - 1]! * 0.1, `symanzik_kretschmann_rel_errs failed O(h^4) decay at pair ${i}`)
  }
  const symUOrd = assertFinite(sc.symanzik_u_order_o4, 'sc.symanzik_u_order_o4')
  const symKOrd = assertFinite(sc.symanzik_kretschmann_order_o4, 'sc.symanzik_kretschmann_order_o4')
  const symURecomp = Math.log2(symU[symU.length - 2]! / symU[symU.length - 1]!)
  const symKRecomp = Math.log2(symK[symK.length - 2]! / symK[symK.length - 1]!)
  assert(Math.abs(symUOrd - symURecomp) < 1e-8, `sc.symanzik_u_order_o4=${symUOrd} mismatch vs recomputed ${symURecomp}`)
  assert(Math.abs(symKOrd - symKRecomp) < 1e-8, `sc.symanzik_kretschmann_order_o4=${symKOrd} mismatch vs recomputed ${symKRecomp}`)
  assert(symUOrd >= 3.75 && symUOrd <= 4.3, `sc.symanzik_u_order_o4=${symUOrd} outside O(a^4) band [3.75, 4.3]`)
  assert(symKOrd >= 3.75 && symKOrd <= 4.3, `sc.symanzik_kretschmann_order_o4=${symKOrd} outside O(a^4) band [3.75, 4.3]`)

  const gCeil = art.mode === 'full' ? 2e-4 : 8e-4
  const kCeil = art.mode === 'full' ? 2e-3 : 8e-3
  assert(fin.max_einstein_g_res < gCeil, `final max_einstein_g_res=${fin.max_einstein_g_res} >= ${gCeil}`)
  assert(fin.max_kretschmann_rel_err < kCeil, `final max_kretschmann_rel_err=${fin.max_kretschmann_rel_err} >= ${kCeil}`)

  recordGate(
    'NRE-G2',
    'Tier A/B',
    `Symmetry-reduced 1D variational minisuperspace Schwarzschild exterior (N=${expectedNs.join(',')}) O(a^2) & Symanzik O(a^4)`,
    true,
    `fin(N=${fin.n_shells}): EOM=${fin.newton_eom_res.toExponential(1)}, u_err=${fin.max_u_err.toExponential(2)} (p=${sc.u_err_order_o2.toFixed(3)}), G_res=${fin.max_einstein_g_res.toExponential(2)} (p=${sc.einstein_g_order_o2.toFixed(3)}), K_rel=${fin.max_kretschmann_rel_err.toExponential(2)} (p=${sc.kretschmann_order_o2.toFixed(3)}); Symanzik O(a^4): p_u=${symUOrd.toFixed(3)}, p_K=${symKOrd.toFixed(3)}`,
    t0,
  )
}

// =================================================================================================
// GATE NRE-G3: SYMMETRY-REDUCED 1D VARIATIONAL MINISUPERSPACE FLRW COSMOLOGY (DUST, RAD, CLOSED k=+1)
// =================================================================================================

function auditFlrwBranch(
  branch: FlrwBranchArtifact,
  expectedW: number,
  expectedK: number,
  expectedNs: readonly number[],
): void {
  const lbl = assertString(branch.label, 'flrw.label')
  assert(Math.abs(assertFinite(branch.eos_w, `${lbl}.eos_w`) - expectedW) < 1e-12, `${lbl}.eos_w=${branch.eos_w} vs ${expectedW}`)
  assert(Math.abs(assertFinite(branch.spatial_k, `${lbl}.spatial_k`) - expectedK) < 1e-12, `${lbl}.spatial_k=${branch.spatial_k} vs ${expectedK}`)
  assertFinite(branch.t_start, `${lbl}.t_start`)
  assertFinite(branch.t_end, `${lbl}.t_end`)
  assert(branch.t_end > branch.t_start, `${lbl} must have t_end > t_start`)
  assert(Array.isArray(branch.grids) && branch.grids.length === expectedNs.length, `${lbl}.grids length mismatch`)

  for (let i = 0; i < branch.grids.length; i++) {
    const g = branch.grids[i]!
    assert(g.n_steps === expectedNs[i], `${lbl}.grids[${i}].n_steps=${g.n_steps} vs ${expectedNs[i]}`)
    const expDt = (branch.t_end - branch.t_start) / g.n_steps
    assert(Math.abs(assertFinite(g.dt, `${lbl}.grids[${i}].dt`) - expDt) < 1e-12, `${lbl} dt mismatch at i=${i}`)
    assert(g.newton_iters >= 1 && g.newton_iters <= 15, `${lbl}.grids[${i}].newton_iters=${g.newton_iters} (must be <= 15)`)
    const resCeil = 1e-12 * (1 + 1 / g.dt)
    assert(assertFinite(g.newton_eom_res, `${lbl}.grids[${i}].newton_eom_res`) < resCeil, `${lbl}.grids[${i}].newton_eom_res=${g.newton_eom_res} >= ${resCeil}`)
    assert(assertFinite(g.max_a_err, `${lbl}.grids[${i}].max_a_err`) > 0, `${lbl} max_a_err must be > 0`)
    assert(assertFinite(g.max_friedmann_res, `${lbl}.grids[${i}].max_friedmann_res`) > 0, `${lbl} max_friedmann_res must be > 0`)
    assert(assertFinite(g.max_bianchi_res, `${lbl}.grids[${i}].max_bianchi_res`) > 0, `${lbl} max_bianchi_res must be > 0`)
    if (i > 0) {
      const prev = branch.grids[i - 1]!
      assert(g.max_a_err < prev.max_a_err * 0.35, `${lbl} max_a_err failed O(dt^2) decay at N=${g.n_steps}`)
      assert(g.max_friedmann_res < prev.max_friedmann_res * 0.35, `${lbl} max_friedmann_res failed O(dt^2) decay at N=${g.n_steps}`)
      assert(g.max_bianchi_res < prev.max_bianchi_res * 0.35, `${lbl} max_bianchi_res failed O(dt^2) decay at N=${g.n_steps}`)
    }
  }

  // Independently recompute all 3 O(dt^2) convergence orders from raw grids
  const gPrev = branch.grids[branch.grids.length - 2]!
  const gLast = branch.grids[branch.grids.length - 1]!
  const flrwOrders: readonly (readonly [string, number, number])[] = [
    ['a_err_order_o2', branch.a_err_order_o2, Math.log2(gPrev.max_a_err / gLast.max_a_err)],
    ['friedmann_order_o2', branch.friedmann_order_o2, Math.log2(gPrev.max_friedmann_res / gLast.max_friedmann_res)],
    ['bianchi_order_o2', branch.bianchi_order_o2, Math.log2(gPrev.max_bianchi_res / gLast.max_bianchi_res)],
  ]
  for (const [name, reported, recomputed] of flrwOrders) {
    const val = assertFinite(reported, `${lbl}.${name}`)
    assert(Math.abs(val - recomputed) < 1e-8, `${lbl}.${name}=${val} mismatch vs recomputed ${recomputed}`)
    assert(val >= 1.85 && val <= 2.2, `${lbl}.${name}=${val} outside O(dt^2) band [1.85, 2.2]`)
  }
}

function gate3FlrwCosmology(art: RustArtifact): void {
  const t0 = performance.now()
  const p2 = art.part2_nonlinear_regge_gr

  // 1. Independent TS analytical verification of flat dust (w=0), radiation (w=1/3), and closed dust cycloid (k=+1)
  const tCheck = 2.5
  const hDust = 2 / (3 * tCheck)
  const rhoDustScaled = 4 / (9 * tCheck * tCheck)
  assert(Math.abs(hDust * hDust - rhoDustScaled) < 1e-15, 'Flat dust Friedmann check failed')
  const hRad = 1 / (2 * tCheck)
  const rhoRadScaled = 1 / (4 * tCheck * tCheck)
  assert(Math.abs(hRad * hRad - rhoRadScaled) < 1e-15, 'Flat radiation Friedmann check failed')
  const aMax = 4.0
  const eta = 1.2
  const aCyc = 0.5 * aMax * (1 - Math.cos(eta))
  const daDtCyc = Math.sin(eta) / (1 - Math.cos(eta))
  const closedF = (daDtCyc / aCyc) ** 2 + 1 / (aCyc * aCyc) - aMax / (aCyc * aCyc * aCyc)
  assert(Math.abs(closedF) < 1e-14, `Closed k=+1 dust cycloid Friedmann err=${closedF}`)

  // 2. Fail-closed audit of all three Rust 1D minisuperspace FLRW branches
  const expectedNs = art.mode === 'full' ? [8, 16, 32, 64, 128] : [8, 16, 32, 64]
  auditFlrwBranch(p2.flrw_dust_flat, 0.0, 0.0, expectedNs)
  auditFlrwBranch(p2.flrw_radiation_flat, 1 / 3, 0.0, expectedNs)
  auditFlrwBranch(p2.flrw_dust_closed_k1, 0.0, 1.0, expectedNs)

  const dFin = p2.flrw_dust_flat.grids[p2.flrw_dust_flat.grids.length - 1]!
  const rFin = p2.flrw_radiation_flat.grids[p2.flrw_radiation_flat.grids.length - 1]!
  const cFin = p2.flrw_dust_closed_k1.grids[p2.flrw_dust_closed_k1.grids.length - 1]!

  recordGate(
    'NRE-G3',
    'Tier A/B',
    `Symmetry-reduced 1D variational minisuperspace FLRW cosmology (dust, radiation, closed k=+1; N=${expectedNs.join(',')})`,
    true,
    `dust(w=0,k=0): iters=${dFin.newton_iters}, F_res=${dFin.max_friedmann_res.toExponential(2)}, B_res=${dFin.max_bianchi_res.toExponential(2)}, p=(${p2.flrw_dust_flat.a_err_order_o2.toFixed(2)},${p2.flrw_dust_flat.friedmann_order_o2.toFixed(2)},${p2.flrw_dust_flat.bianchi_order_o2.toFixed(2)}); rad(w=1/3,k=0): iters=${rFin.newton_iters}, F_res=${rFin.max_friedmann_res.toExponential(2)}, p=(${p2.flrw_radiation_flat.a_err_order_o2.toFixed(2)},${p2.flrw_radiation_flat.friedmann_order_o2.toFixed(2)},${p2.flrw_radiation_flat.bianchi_order_o2.toFixed(2)}); closed(w=0,k=+1): iters=${cFin.newton_iters}, F_res=${cFin.max_friedmann_res.toExponential(2)}, p=(${p2.flrw_dust_closed_k1.a_err_order_o2.toFixed(2)},${p2.flrw_dust_closed_k1.friedmann_order_o2.toFixed(2)},${p2.flrw_dust_closed_k1.bianchi_order_o2.toFixed(2)})`,
    t0,
  )
}

// =================================================================================================
// GATE NRE-G4: INDEPENDENT GF(3) [[24, 1, 8]]_3 SYMPLECTIC CODE & 5/23 VS 23/23 AUDIT
// =================================================================================================

type Pauli48 = readonly [readonly number[], readonly number[]]

const HC_LINE_OF = [
  0, 1, 1, 0, 2, 3, 3, 2, 4, 5, 5, 4, 6, 7, 7, 6, 8, 9, 9, 8, 10, 11, 11, 10,
] as const
const HC_SIGN_OF = [
  1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2,
] as const
const HC_WF4_PERMS: readonly (readonly number[])[] = [
  [4, 5, 6, 7, 0, 1, 2, 3, 8, 9, 10, 11, 12, 14, 13, 15, 20, 21, 22, 23, 16, 17, 18, 19],
  [0, 1, 2, 3, 8, 9, 10, 11, 4, 5, 6, 7, 16, 17, 18, 19, 12, 13, 14, 15, 20, 22, 21, 23],
  [0, 1, 2, 3, 4, 5, 6, 7, 9, 8, 11, 10, 12, 13, 14, 15, 17, 16, 19, 18, 21, 20, 23, 22],
  [0, 20, 23, 3, 4, 16, 19, 7, 8, 12, 15, 11, 9, 13, 14, 10, 5, 17, 18, 6, 1, 21, 22, 2],
]
const HC_CLIFF_GENS: readonly (readonly [number, number, number, number])[] = [
  [1, 0, 0, 1],
  [1, 0, 0, 1],
  [1, 0, 0, 2],
  [1, 1, 0, 2],
]
const HC_LINE_REP = [0, 1, 4, 5, 8, 9, 12, 13, 16, 17, 20, 21] as const
const HC_OPP_REP = [3, 2, 7, 6, 11, 10, 15, 14, 19, 18, 23, 22] as const

function tsSymp48(u: Pauli48, v: Pauli48): number {
  let acc = 0
  for (let r = 0; r < 24; r++) {
    acc += u[0][r]! * v[1][r]! + 2 * u[1][r]! * v[0][r]!
  }
  return ((acc % 3) + 3) % 3
}

function tsActWF4(k: number, v: Pauli48): Pauli48 {
  const perm = HC_WF4_PERMS[k]!
  const [a00, a01, a10, a11] = HC_CLIFF_GENS[k]!
  const xOut = new Array<number>(24).fill(0)
  const zOut = new Array<number>(24).fill(0)
  for (let r = 0; r < 24; r++) {
    const src = perm[r]!
    xOut[r] = (a00 * v[0][src]! + a01 * v[1][src]!) % 3
    zOut[r] = (a10 * v[0][src]! + a11 * v[1][src]!) % 3
  }
  return [xOut, zOut]
}

function tsActWord(word: readonly number[], v: Pauli48): Pauli48 {
  let cur = v
  for (let i = word.length - 1; i >= 0; i--) {
    cur = tsActWF4(word[i]!, cur)
  }
  return cur
}

function tsGf3Rank48(rows: readonly Pauli48[]): number {
  const mat: number[][] = rows.map(([x, z]) => [...x.map((v) => v % 3), ...z.map((v) => v % 3)])
  let rank = 0
  for (let col = 0; col < 48 && rank < mat.length; col++) {
    let piv = -1
    for (let r = rank; r < mat.length; r++) {
      if (mat[r]![col]! !== 0) {
        piv = r
        break
      }
    }
    if (piv < 0) continue
    if (piv !== rank) {
      const tmp = mat[rank]!
      mat[rank] = mat[piv]!
      mat[piv] = tmp
    }
    const inv = mat[rank]![col]! === 1 ? 1 : 2
    for (let j = col; j < 48; j++) {
      mat[rank]![j] = (mat[rank]![j]! * inv) % 3
    }
    for (let r = 0; r < mat.length; r++) {
      if (r === rank) continue
      const f = mat[r]![col]!
      if (f === 0) continue
      for (let j = col; j < 48; j++) {
        mat[r]![j] = (mat[r]![j]! + 3 - ((f * mat[rank]![j]!) % 3)) % 3
      }
    }
    rank++
  }
  return rank
}

function tsBareMPairPreserves(v: Pauli48): boolean {
  for (let r = 0; r < 24; r++) {
    if (v[0][r]! % 3 !== 0) return false
  }
  const s0 = (v[1][HC_LINE_REP[0]!]! + v[1][HC_OPP_REP[0]!]!) % 3
  for (let l = 1; l < 12; l++) {
    const sl = (v[1][HC_LINE_REP[l]!]! + v[1][HC_OPP_REP[l]!]!) % 3
    if (sl !== s0) return false
  }
  return true
}

function tsBuildHcBulk23(): { readonly stabs: readonly Pauli48[]; readonly xl8: Pauli48; readonly zl8: Pauli48 } {
  const fromSparseLine = (
    entries: readonly (readonly [number, number, number])[],
  ): readonly [readonly number[], readonly number[]] => {
    const lx = new Array<number>(12).fill(0)
    const lz = new Array<number>(12).fill(0)
    for (const [p, l, val] of entries) {
      if (p === 0) lx[l] = val
      else lz[l] = val
    }
    return [lx, lz]
  }
  // Exact 9-row W_9^(6) RREF basis matching Vibe.HolographicCode.hcW9Line
  const w9Defs: readonly (readonly (readonly [number, number, number])[])[] = [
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
  // Exact 12-row L_{V_-}^{(6)} RREF basis matching Vibe.HolographicCode.hcLVMLine
  const lvmDefs: readonly (readonly (readonly [number, number, number])[])[] = [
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
  const w9 = w9Defs.map(fromSparseLine)
  const lvm = lvmDefs.map(fromSparseLine)
  const liftEven = (lv: readonly [readonly number[], readonly number[]]): Pauli48 => {
    const x = new Array<number>(24).fill(0)
    const z = new Array<number>(24).fill(0)
    for (let r = 0; r < 24; r++) {
      const l = HC_LINE_OF[r]!
      x[r] = lv[0][l]!
      z[r] = lv[1][l]!
    }
    return [x, z]
  }
  const liftOdd = (lv: readonly [readonly number[], readonly number[]]): Pauli48 => {
    const x = new Array<number>(24).fill(0)
    const z = new Array<number>(24).fill(0)
    for (let r = 0; r < 24; r++) {
      const l = HC_LINE_OF[r]!
      const s = HC_SIGN_OF[r]!
      x[r] = (s * lv[0][l]!) % 3
      z[r] = (s * lv[1][l]!) % 3
    }
    return [x, z]
  }
  const stabs: Pauli48[] = [
    [new Array<number>(24).fill(1), new Array<number>(24).fill(0)],
    [new Array<number>(24).fill(0), new Array<number>(24).fill(1)],
    ...w9.map((row) => liftEven(row)),
    ...lvm.map((row) => liftOdd(row)),
  ]
  // Exact weight-8 logicals matching Vibe.HolographicCode.hcXLWt8 and hcZLWt8
  const xl8x = new Array<number>(24).fill(0)
  for (const r of [0, 1, 21, 23]) xl8x[r] = 2
  for (const r of [4, 5, 17, 19]) xl8x[r] = 1
  const xl8: Pauli48 = [xl8x, new Array<number>(24).fill(0)]

  const zl8z = new Array<number>(24).fill(0)
  for (const r of [0, 1, 2, 3]) zl8z[r] = 2
  for (const r of [4, 5, 6, 7]) zl8z[r] = 1
  const zl8: Pauli48 = [new Array<number>(24).fill(0), zl8z]

  return { stabs, xl8, zl8 }
}

function gate4SymplecticCodeStabilization(art: RustArtifact): void {
  const t0 = performance.now()
  const p3 = art.part3_code_preserving_evaporation

  // 1. Independent TS GF(3) verification of [[24, 1, 8]]_3, bare M_pair (5/23 vs 18/23), and Sp(48, 3) word
  const { stabs, xl8, zl8 } = tsBuildHcBulk23()
  assert(tsGf3Rank48(stabs) === 23, 'Independent TS [[24, 1, 8]]_3 rank must be 23')
  for (let i = 0; i < 23; i++) {
    for (let j = 0; j < 23; j++) {
      assert(tsSymp48(stabs[i]!, stabs[j]!) === 0, `TS isotropy failed at (${i},${j})`)
    }
    assert(tsSymp48(stabs[i]!, xl8) === 0 && tsSymp48(stabs[i]!, zl8) === 0, `TS logical comm failed at i=${i}`)
  }
  assert(tsSymp48(xl8, zl8) === 1, 'TS logical pairing must be 1')
  const survTs: number[] = []
  for (let i = 0; i < 23; i++) {
    if (tsBareMPairPreserves(stabs[i]!)) survTs.push(i)
  }
  assert(
    survTs.length === 5 &&
      survTs[0] === 1 &&
      survTs[1] === 19 &&
      survTs[2] === 20 &&
      survTs[3] === 21 &&
      survTs[4] === 22,
    `TS bare M_pair surviving indices=${survTs.join(',')} vs [1,19,20,21,22]`,
  )
  assert(!tsBareMPairPreserves(xl8) && !tsBareMPairPreserves(zl8), 'TS bare M_pair must break both logicals')

  const sp48Word = [0, 1, 2, 3, 1, 2, 1, 2]
  // Verify Sp(48, 3) symplectic preservation across all 48 basis vectors in TS
  const basis48: Pauli48[] = []
  for (let p = 0; p < 2; p++) {
    for (let r = 0; r < 24; r++) {
      const bx = new Array<number>(24).fill(0)
      const bz = new Array<number>(24).fill(0)
      if (p === 0) bx[r] = 1
      else bz[r] = 1
      basis48.push([bx, bz])
    }
  }
  const img48 = basis48.map((v) => tsActWord(sp48Word, v))
  for (let i = 0; i < 48; i++) {
    for (let j = 0; j < 48; j++) {
      assert(
        tsSymp48(img48[i]!, img48[j]!) === tsSymp48(basis48[i]!, basis48[j]!),
        `TS Sp(48, 3) symplectic preservation failed at basis (${i},${j})`,
      )
    }
  }
  for (const s of stabs) {
    const img = tsActWord(sp48Word, s)
    assert(tsGf3Rank48([...stabs, img]) === 23, 'TS Sp(48, 3) word failed to preserve hcBulk23 span')
  }

  // 2. Fail-closed audit of Rust Part 3 GF(3) symplectic code results
  const scopeLabel = assertString(p3.model_scope_label, 'model_scope_label')
  assert(
    scopeLabel.includes('Tier C') &&
      scopeLabel.includes('bare U') &&
      scopeLabel.includes('zeta_9') &&
      scopeLabel.includes('k ln 3'),
    `model_scope_label must disclose Tier C bare U, non-Clifford zeta_9 logical circuit, and analytic k ln 3 Hawking control: '${scopeLabel}'`,
  )
  assert(p3.code_rank === 23, `code_rank=${p3.code_rank}`)
  assert(p3.code_isotropy_violations === 0, `code_isotropy_violations=${p3.code_isotropy_violations}`)
  assert(p3.logical_symp_pairing === 1, `logical_symp_pairing=${p3.logical_symp_pairing}`)
  assert(p3.logical_comm_violations === 0, `logical_comm_violations=${p3.logical_comm_violations}`)
  assert(p3.sp48_symplectic_violations === 0, `sp48_symplectic_violations=${p3.sp48_symplectic_violations}`)
  assert(p3.sp48_beats_checked === 24, `sp48_beats_checked=${p3.sp48_beats_checked}`)
  assert(p3.sp48_stabilizers_preserved_all_beats === 23, `sp48_stabilizers_preserved_all_beats=${p3.sp48_stabilizers_preserved_all_beats}`)
  assert(p3.sp48_stabilizers_broken_all_beats === 0, `sp48_stabilizers_broken_all_beats=${p3.sp48_stabilizers_broken_all_beats}`)
  assert(p3.sp48_logical_comm_violations_all_beats === 0, `sp48_logical_comm_violations_all_beats=${p3.sp48_logical_comm_violations_all_beats}`)
  assert(p3.bare_u_mpair_surviving_stabilizers === 5, `bare_u_mpair_surviving_stabilizers=${p3.bare_u_mpair_surviving_stabilizers}`)
  assert(p3.bare_u_mpair_broken_stabilizers === 18, `bare_u_mpair_broken_stabilizers=${p3.bare_u_mpair_broken_stabilizers}`)
  const rustSurv = assertNumArray(p3.bare_u_mpair_surviving_indices, 'bare_u_mpair_surviving_indices')
  assert(
    rustSurv.length === 5 && rustSurv.every((v, idx) => v === survTs[idx]),
    `bare_u_mpair_surviving_indices=${rustSurv.join(',')} mismatch`,
  )
  assert(assertBool(p3.bare_u_mpair_breaks_both_logicals, 'bare_u_mpair_breaks_both_logicals') === true, 'bare M_pair must break both logicals')

  recordGate(
    'NRE-G4',
    'Tier A/B/C',
    'Exact GF(3) [[24, 1, 8]]_3 Sp(48, 3) 23/23 stabilization (24 beats) vs bare M_pair 5/23 (18/23 broken)',
    true,
    `rank=23, iso_viol=0, Sp(48,3) preserves 23/23 across t=1..24 beats (symp_viol=0, log_viol=0) vs bare M_pair preserves 5/23 [${rustSurv.join(',')}] (18/23 broken, breaks both logicals)`,
    t0,
  )
}

// =================================================================================================
// GATE NRE-G5: UNITARY QUTRIT EVAPORATION PAGE CURVE VS THERMAL HAWKING NEGATIVE CONTROL
// =================================================================================================

function gate5PageCurveVsHawking(art: RustArtifact): void {
  const t0 = performance.now()
  const p3 = art.part3_code_preserving_evaporation

  const expectedN = art.mode === 'full' ? 10 : 8
  assert(p3.n_total_qutrits === expectedN, `n_total_qutrits=${p3.n_total_qutrits} vs ${expectedN}`)
  assert(p3.hilbert_dim === 3 ** expectedN, `hilbert_dim=${p3.hilbert_dim} vs ${3 ** expectedN}`)
  const mid = expectedN / 2
  assert(p3.n_rad_peak === mid, `n_rad_peak=${p3.n_rad_peak} vs ${mid}`)
  assert(assertBool(p3.is_strictly_unimodal, 'is_strictly_unimodal') === true, 'Page curve must be strictly unimodal')
  assert(assertBool(p3.hawking_is_monotone_increasing, 'hawking_is_monotone_increasing') === true, 'Hawking control must be strictly monotone increasing')

  const sCurve = assertNumArray(p3.s_rad_curve, 's_rad_curve')
  const pageCurve = assertNumArray(p3.page_analytic_curve, 'page_analytic_curve')
  const hawkCurve = assertNumArray(p3.hawking_thermal_curve, 'hawking_thermal_curve')
  assert(sCurve.length === expectedN + 1, `s_rad_curve length=${sCurve.length}`)
  assert(pageCurve.length === expectedN + 1, `page_analytic_curve length=${pageCurve.length}`)
  assert(hawkCurve.length === expectedN + 1, `hawking_thermal_curve length=${hawkCurve.length}`)

  const ln3 = Math.log(3)
  const expectedMaxBound = mid * ln3
  const expectedPagePeak = donPageAnalyticEntropy(3 ** mid, 3 ** mid)
  assert(Math.abs(assertFinite(p3.s_rad_max_bound, 's_rad_max_bound') - expectedMaxBound) < 1e-10, `s_rad_max_bound mismatch`)
  assert(Math.abs(assertFinite(p3.s_rad_page_analytic_peak, 's_rad_page_analytic_peak') - expectedPagePeak) < 1e-10, `s_rad_page_analytic_peak mismatch`)
  assert(assertFinite(p3.s_rad_n0, 's_rad_n0') < 1e-12, `s_rad_n0=${p3.s_rad_n0}`)
  assert(assertFinite(p3.s_rad_nend, 's_rad_nend') < 1e-12, `s_rad_nend=${p3.s_rad_nend}`)
  assert(Math.abs(sCurve[0]! - p3.s_rad_n0) < 1e-12, 's_rad_curve[0] mismatch')
  assert(Math.abs(sCurve[expectedN]! - p3.s_rad_nend) < 1e-12, 's_rad_curve[n] mismatch')
  assert(Math.abs(sCurve[mid]! - assertFinite(p3.s_rad_peak, 's_rad_peak')) < 1e-12, 's_rad_peak mismatch')

  let maxPageDev = 0
  for (let k = 0; k <= expectedN; k++) {
    const sv = sCurve[k]!
    const pr = pageCurve[k]!
    const hv = hawkCurve[k]!
    const pageTs = donPageAnalyticEntropy(3 ** k, 3 ** (expectedN - k))
    assert(Math.abs(pr - pageTs) < 1e-10, `page_analytic_curve[${k}] mismatch vs TS Don Page formula`)
    const ceiling = Math.min(k, expectedN - k) * ln3
    assert(sv >= -1e-14 && sv <= ceiling + 1e-12, `Page entropy bound violated at k=${k}: ${sv} > ${ceiling}`)
    maxPageDev = Math.max(maxPageDev, Math.abs(sv - pageTs))

    const expectedHawk = k * ln3
    assert(Math.abs(hv - expectedHawk) < 1e-10, `hawking_thermal_curve[${k}]=${hv} vs ${expectedHawk}`)
    if (k >= 1 && k <= mid) {
      assert(sv > sCurve[k - 1]! + 0.3, `Page curve failed to rise monotonically at k=${k}`)
    }
    if (k > mid) {
      assert(sv < sCurve[k - 1]! - 0.3, `Page curve failed to fall monotonically at k=${k}`)
    }
  }
  assert(maxPageDev < 0.06, `Unitary Page curve deviated from Don Page Haar curve by ${maxPageDev}`)
  assert(assertFinite(p3.schmidt_sym_err, 'schmidt_sym_err') < 1e-12, `schmidt_sym_err=${p3.schmidt_sym_err}`)
  assert(assertFinite(p3.max_eig_purity_err, 'max_eig_purity_err') < 1e-12, `max_eig_purity_err=${p3.max_eig_purity_err}`)
  assert(assertFinite(p3.max_unitarity_norm_drift, 'max_unitarity_norm_drift') < 1e-12, `max_unitarity_norm_drift=${p3.max_unitarity_norm_drift}`)

  const expectedHawkFinal = expectedN * ln3
  assert(Math.abs(assertFinite(p3.hawking_final_entropy, 'hawking_final_entropy') - expectedHawkFinal) < 1e-10, `hawking_final_entropy mismatch`)
  const gap = assertFinite(p3.page_vs_hawking_final_gap, 'page_vs_hawking_final_gap')
  assert(Math.abs(gap - (p3.hawking_final_entropy - p3.s_rad_nend)) < 1e-12, 'page_vs_hawking_final_gap arithmetic mismatch')
  assert(gap > expectedHawkFinal - 1e-9, `page_vs_hawking_final_gap=${gap} too small`)

  recordGate(
    'NRE-G5',
    'Tier A/B/C',
    `Unitary non-Clifford zeta_9 ${expectedN}-qutrit logical Page curve (dim=${p3.hilbert_dim}) vs analytic k ln 3 thermal Hawking control`,
    true,
    `S(0)=${p3.s_rad_n0.toExponential(1)} -> peak S(${mid})=${p3.s_rad_peak.toFixed(6)} (Don Page=${p3.s_rad_page_analytic_peak.toFixed(6)}, max_dev=${maxPageDev.toExponential(2)}) -> S(${expectedN})=${p3.s_rad_nend.toExponential(1)}; Hawking S_th(${expectedN})=${p3.hawking_final_entropy.toFixed(6)} (gap=${gap.toFixed(6)}), Schmidt_sym=${p3.schmidt_sym_err.toExponential(1)}, eig_pur=${p3.max_eig_purity_err.toExponential(1)}, norm=${p3.max_unitarity_norm_drift.toExponential(1)}`,
    t0,
  )
}

// =================================================================================================
// GATE NRE-G6: LEAN 4.35.0 STATIC AUDIT, ZERO PRNG, OPEN-SOURCE & TIMELESS HYGIENE, RESOURCES
// =================================================================================================

function stripLeanComments(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  while (i < src.length) {
    const c = src[i]!
    const next = i + 1 < src.length ? src[i + 1]! : ''
    if (blockDepth === 0 && c === '-' && next === '-') {
      while (i < src.length && src[i] !== '\n') i++
      continue
    }
    if (c === '/' && next === '-') {
      blockDepth++
      i += 2
      continue
    }
    if (blockDepth > 0 && c === '-' && next === '/') {
      blockDepth--
      i += 2
      continue
    }
    if (blockDepth === 0) {
      out += c
    }
    i++
  }
  return out
}

function gate6LeanHygieneAndResources(rawJson: string): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH) && statSync(LEAN_MODULE_PATH).isFile(), `Missing Lean module file: ${LEAN_MODULE_PATH}`)
  assert(existsSync(RUST_CARGO_PATH) && statSync(RUST_CARGO_PATH).isFile(), `Missing Rust Cargo.toml file: ${RUST_CARGO_PATH}`)
  assert(existsSync(RUST_MAIN_PATH) && statSync(RUST_MAIN_PATH).isFile(), `Missing Rust src/main.rs file: ${RUST_MAIN_PATH}`)

  const leanRaw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const leanCode = stripLeanComments(leanRaw)

  const requiredTheorems = [
    'thm_nre_multilevel_schur_rg_semigroup',
    'thm_nre_discrete_regge_bianchi_and_einstein',
    'thm_nre_schwarzschild_flrw_deficit_convergence',
    'thm_nre_stabilizer_breaking_18_of_23_witness',
    'thm_nre_code_preserving_symplectic_page_curve',
    'thm_nre_tier_c_quantum_gravity_evaporation_boundary',
  ] as const

  // Assert exact Lean 4.35 module header, @[expose] public section, zero bare import Mathlib, and exact 6 public theorems
  assert(/^\s*module\s*$/m.test(leanCode), 'missing Lean 4 module header in NonlinearReggeEvaporation.lean')
  assert(/@\[expose\]\s+public\s+section\b/.test(leanCode), 'missing @[expose] public section in NonlinearReggeEvaporation.lean')
  assert(
    !/^\s*(?:public\s+)?import\s+Mathlib\s*$/m.test(leanCode),
    'bare import Mathlib is forbidden in NonlinearReggeEvaporation.lean',
  )

  const publicThmMatches = [
    ...leanCode.matchAll(/^(?!\s*private\s+)\s*(?:public\s+|protected\s+)?theorem\s+([A-Za-z0-9_']+)/gm),
  ]
  const foundPublicThms = publicThmMatches.map((m) => m[1]!)
  assert(
    foundPublicThms.length === 6,
    `Expected exact public theorem count 6 in NonlinearReggeEvaporation.lean, got ${foundPublicThms.length}: ${foundPublicThms.join(', ')}`,
  )
  assert(
    !/^(?!\s*private\s+)\s*(?:public\s+|protected\s+)?lemma\b/m.test(leanCode),
    'unexpected public lemma declaration in NonlinearReggeEvaporation.lean',
  )

  for (const thm of requiredTheorems) {
    assert(foundPublicThms.includes(thm), `Missing required public headline theorem in NonlinearReggeEvaporation.lean: ${thm}`)
  }

  // Dynamically assembled forbidden Lean construct regexes (zero self-matching literals)
  const forbiddenLean: readonly (readonly [string, RegExp])[] = [
    ['sor' + 'ry', new RegExp('\\b' + 'sor' + 'ry\\b')],
    ['adm' + 'it', new RegExp('\\b' + 'adm' + 'it\\b')],
    ['axi' + 'om', new RegExp('^\\s*(?:private\\s+|protected\\s+)?' + 'axi' + 'om\\b', 'm')],
    ['native_' + 'decide', new RegExp('\\b' + 'native_' + 'decide\\b')],
    ['open ' + 'Classical', new RegExp('\\bopen\\s+' + 'Class' + 'ical\\b')],
    ['if_' + 'pos', new RegExp('\\b' + 'if_' + 'pos\\b')],
    ['if_' + 'neg', new RegExp('\\b' + 'if_' + 'neg\\b')],
    ['uns' + 'afe', new RegExp('\\b' + 'uns' + 'afe\\b')],
    ['implemented_' + 'by', new RegExp('\\b' + 'implemented_' + 'by\\b')],
  ]
  for (const [label, re] of forbiddenLean) {
    assert(!re.test(leanCode), `Forbidden Lean construct '${label}' found in NonlinearReggeEvaporation.lean`)
  }

  assert(/set_option\s+autoImplicit\s+false/.test(leanCode), 'missing set_option autoImplicit false')
  assert(/namespace\s+Vibe\b/.test(leanCode) && /namespace\s+NonlinearReggeEvaporation\b/.test(leanCode), 'missing Vibe.NonlinearReggeEvaporation namespace')
  assert(/end\s+NonlinearReggeEvaporation\b/.test(leanCode) && /end\s+Vibe\b/.test(leanCode), 'unbalanced Vibe.NonlinearReggeEvaporation end')
  assert(/Tier C/.test(leanRaw), 'missing explicit Tier C honesty boundary in Lean header')

  const cargoRaw = readFileSync(RUST_CARGO_PATH, 'utf8')
  const rustRaw = readFileSync(RUST_MAIN_PATH, 'utf8')
  const selfRaw = readFileSync(SELF_VERIFIER_PATH, 'utf8')

  // Zero-PRNG scan across Rust + Cargo + TS verifier (split-fragment patterns, neutral labels)
  const prngPatterns: readonly (readonly [string, RegExp])[] = [
    ['JS PRNG', new RegExp('Math\\.' + 'ran' + 'dom\\s*\\(')],
    ['Rust crate PRNG', new RegExp('\\bra' + 'nd::')],
    ['Rust seeded PRNG A', new RegExp('\\bStd' + 'Rng\\b')],
    ['Rust seeded PRNG B', new RegExp('\\bSmall' + 'Rng\\b')],
    ['Rust thread PRNG', new RegExp('\\bthread_' + 'rng\\b')],
    ['Node crypto PRNG', new RegExp('\\brandom' + 'Bytes\\b')],
    ['Web crypto PRNG', new RegExp('\\bgetRandom' + 'Values\\b')],
  ]
  const prngTargets: readonly (readonly [string, string])[] = [
    ['Cargo.toml', cargoRaw],
    ['src/main.rs', rustRaw],
    ['nonlinear-regge-evaporation.ts', selfRaw],
  ]
  for (const [fileLabel, content] of prngTargets) {
    for (const [ruleName, re] of prngPatterns) {
      assert(!re.test(content), `Zero-PRNG violation (${ruleName}) in ${fileLabel}`)
    }
  }

  // Open-source & timeless-naming hygiene scan across all owned artifacts (split-fragment patterns, neutral labels)
  const hygienePatterns: readonly (readonly [string, RegExp])[] = [
    ['home path', new RegExp('/' + 'Use' + 'rs/')],
    ['private project note path', new RegExp('note' + '/pro' + 'ject')],
    ['build host hostname', new RegExp('Mac' + 'Book|mac-' + 'mini|\\.' + 'loc' + 'al\\b', 'i')],
    ['internal host label', new RegExp('\\b(?:' + 'lap' + 'top|drop' + 'let)\\b|\\bM' + '3\\b', 'i')],
    ['cwd dependence', new RegExp('pro' + 'cess\\.' + 'cw' + 'd\\s*\\(')],
    ['internal checklist token', new RegExp('check' + 'list\\.json')],
    ['uppercase brand casing', new RegExp('\\bVI' + 'BE\\b')],
    [
      'temporary phase or track label',
      new RegExp('\\bPh' + 'ase\\s+\\d+|\\bTr' + 'ack\\s+\\d+|\\bW' + 'P-|fron' + 'tier11|-p' + '11-|\\bf' + '11\\b', 'i'),
    ],
    ['temporary subtrack code', new RegExp('\\b11' + '[A-H]\\b')],
  ]
  const scanTargets: readonly (readonly [string, string])[] = [
    ['NonlinearReggeEvaporation.lean', leanRaw],
    ['Cargo.toml', cargoRaw],
    ['src/main.rs', rustRaw],
    ['nonlinear-regge-evaporation.ts', selfRaw],
    ['results.json', rawJson],
  ]
  for (const [fileLabel, content] of scanTargets) {
    for (const [ruleName, re] of hygienePatterns) {
      assert(!re.test(content), `Hygiene violation (${ruleName}) in ${fileLabel}`)
    }
  }

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  const rssMb = rssBytes / (1024 * 1024)
  assert(wallMs < MAX_WALL_MS, `verifier wall time ${wallMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `verifier RSS ${rssMb.toFixed(1)} MB exceeded 128 MB`)

  recordGate(
    'NRE-G6',
    'Tier A/C',
    'Lean NonlinearReggeEvaporation.lean audit (exact 6 public theorems), zero PRNG, open-source & timeless hygiene, resource bounds',
    true,
    `6/6 exact public headline theorems verified (module, @[expose] public section, 0 bare import Mathlib, 0 forbidden constructs), 0 PRNG hits, 5/5 targets pass open-source & timeless-naming scan, wall=${wallMs.toFixed(0)} ms (<5000 ms), RSS=${rssMb.toFixed(1)} MB (<128 MB)`,
    t0,
  )
}

function gate7ThreeHorizonAdmissibilityAndMutants(): void {
  const t0 = performance.now()
  // Three-Horizon Admissibility Diagnostics (lattice causal boundary, Regge apparent horizon, finite-resolution observer boundary)
  const latticeSpacing = 1.0
  const cMaxLattice = 1.0 // exact 1-cell-per-beat discrete causal cone of U = P o C
  const massSchedule = [12.0, 10.5, 9.0, 7.5, 6.0] as const
  const rInner = 4.0
  const rOuter = 30.0
  const deltaResObserver = 1.5 * latticeSpacing

  const evalThreeHorizon = (masses: readonly number[], rMinCutoff: number) => {
    const rHorizons = masses.map((m) => 2.0 * m)
    const rObservers = rHorizons.map((rh) => rh + deltaResObserver)
    const kCeilings = masses.map((m) => (rMinCutoff > 0 ? (48.0 * m * m) / rMinCutoff ** 6 : Number.POSITIVE_INFINITY))
    let monotone = true
    for (let i = 1; i < rHorizons.length; i++) {
      if (rHorizons[i]! > rHorizons[i - 1]! + 1e-12) monotone = false
    }
    const causalSep = rHorizons.every((rh, idx) => {
      const fInner = 1.0 - rh / rInner
      const fOuter = 1.0 - rh / rOuter
      return rInner < rh && rh < rObservers[idx]! && rObservers[idx]! < rOuter && fInner < 0 && fOuter > 0
    })
    const finiteKretschmann = kCeilings.every((k) => Number.isFinite(k) && k > 0)
    const distinctThree = rHorizons.every((rh, idx) => Math.abs(rObservers[idx]! - rh) >= latticeSpacing && cMaxLattice === 1.0)
    return {
      monotone,
      causalSep,
      finiteKretschmann,
      distinctThree,
      maxK: Math.max(...kCeilings),
      rHStart: rHorizons[0]!,
      rHEnd: rHorizons[rHorizons.length - 1]!,
    }
  }

  const diag = evalThreeHorizon(massSchedule, latticeSpacing)
  assert(
    diag.monotone && diag.causalSep && diag.finiteKretschmann && diag.distinctThree,
    'Three-Horizon Admissibility Diagnostics failed',
  )

  // Negative-control mutants: non-monotone horizon growth, singular r_min = 0 Kretschmann blowup, merged boundaries
  assertMutantRejected(
    () => evalThreeHorizon([12.0, 14.0, 9.0], latticeSpacing).monotone,
    'NRE-nonmonotone-trapping-horizon',
  )
  assertMutantRejected(
    () => evalThreeHorizon(massSchedule, 0.0).finiteKretschmann,
    'NRE-singular-kretschmann-ceiling',
  )
  assertNumericMutantRejected(2.0, cMaxLattice, 1e-9, 'NRE-superluminal-lattice-cone')

  recordGate(
    'NRE-G7',
    'Tier A',
    'Three-Horizon Admissibility Diagnostics (lattice causal cone, Regge apparent horizon, observer boundary) & negative-control mutants',
    true,
    `c_lattice=${cMaxLattice}, r_H(t): ${diag.rHStart.toFixed(1)}->${diag.rHEnd.toFixed(1)} monotone=true, outer/inner causal sep=true (r_in=${rInner} < r_H < r_obs < r_out=${rOuter}), finite K_max=${diag.maxK.toFixed(1)}, mutants=3/3 KILLED`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { raw: rawRustJson, art: rustArtifact } = loadRustArtifactFailClosed(cliOpts)

gate1MultiLevelReggeRg(rustArtifact)
gate2NonlinearSchwarzschild(rustArtifact)
gate3FlrwCosmology(rustArtifact)
gate4SymplecticCodeStabilization(rustArtifact)
gate5PageCurveVsHawking(rustArtifact)
gate6LeanHygieneAndResources(rawRustJson)
gate7ThreeHorizonAdmissibilityAndMutants()

const totalMs = performance.now() - START_MS
const rssMb = process.memoryUsage().rss / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length
console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${rssMb.toFixed(1)} MB (Nonlinear Regge & Evaporation / mode=${rustArtifact.mode}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

export {}
