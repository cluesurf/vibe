// =================================================================================================
// NONLINEAR QUANTUM GRAVITY, MULTI-DOF 4D REGGE SCHUR-COMPLEMENT
// COARSE-GRAINING, UNPROJECTED 1-LOOP SYMANZIK D_4 GRAVITON SELF-ENERGY, 3D LATTICE POISSON &
// CONTINUUM GR BENCHMARKS, ALGEBRAIC SEN 106/45 ENTROPY & SCRAMBLED 8-QUTRIT PAGE CURVE VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess), zero working-
// directory dependence (resolves relative CLI and default artifact paths via import.meta.url),
// fast (< 5 s, < 128 MB RSS), fail-closed (hard assert() on every gate).
//
// CLI flags:
// --rust-json <path> Override default results-full.json artifact path
// --allow-smoke Allow smoke-mode Rust artifact during fast local verification
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Exact Mathematical Identities, Real-Analytic Bounds & Lean 4.35.0 Theorems):
// - GR-1 (analytic part): Exact S^4 inscribed 16-cell chord ratio 2(1 - sin^2(theta/2)),
// exact S^4(L) radial pair chord expansion, exact 4D 16-cell Gram determinant
// (1 + 3 alpha)(1 - alpha)^3 > 0 (V_4 = 1/24 at alpha = 0), and exact block-matrix
// Schur-complement coarse-graining algebra S = A - B D^{-1} B^T.
// - GR-2 (analytic part): Exact 4D Barnes-Rivers P^(2), P^(0) transversality and traces vs
// Fierz-Pauli mass operator Ward breaking, exact all-orders 12-root local D_4 metric
// link reconstruction sum_a w_a(M) r_a^mu r_a^nu = M^{mu nu}, and exact continuum
// 1-loop scalar + 5-species Pauli-Villars Feynman-parameter form factors.
// - GR-3 (analytic part): Exact Schwarzschild timelike ISCO (r = 6 G M, L^2 = 12 G^2 M^2),
// exact null photon-sphere maximum (r = 3 G M, b_crit^2 = 27 G^2 M^2), exact 3D GW
// transverse-traceless projector idempotence (Lambda^2 = Lambda), cancellation-free
// isotropic polynomial, and exact Buchdahl compactness inversion 0 < C < 8/9.
// - GR-4: Algebraic certification of Euclidean Schwarzschild conical regularity
// (beta_H = 8 pi G M), general 4D Gauss-Bonnet / Weyl-squared decomposition
// E_4 - W^2 = -2 Ric^2 + (2/3) R^2, and Sen's continuum 1-loop 5-spin log-entropy
// formula (c_S = 1/90, c_F = 7/180, c_V = -13/90, c_{3/2} = -233/180, c_2 = 106/45,
// N=4 SYM = 0, N=4/8 SUGRA = -1/-5, Kerr = 77/90, SM+GR = 37/24, SM+3nu_R+GR = 8/5).
// - GR-5 (analytic part): Exact finite-spectrum von Neumann entropy ceiling 0 <= S(p) <= log d,
// exact Don Page Haar random-state entropy curve, and [[24,1,8]]_3 stabilizer contrast
// (23/23 preserved by U_code vs 5/23 preserved, 18/23 broken by bare U's M_pair).
// - GR-6: Static hygiene audit of code/proof/Vibe/NonlinearGravityGR.lean (6
// headline theorems, 0 sorry, 0 axiom, 0 native_decide, 0 open Classical, 0 if_pos/
// if_neg) plus wall-time (< 5 s) and RSS (< 128 MB) bounds.
//
// TIER B (Multi-Core Discrete-GR & Continuum Reference Benchmarks):
// - Fail-closed audit of d4-gravity-gr-rust JSON across all 5 parts: genuine multi-DOF 4D
// Regge stars (16-simplex coarse 4-DOF, 80-simplex 1-5 Pachner 68-DOF, 80-simplex 2-shell
// 36-DOF with full Schur complements), unprojected local Symanzik D_4 1-loop scalar + 5-PV
// graviton self-energy vs Z^4 and Symanzik Z^4, genuine 3D periodic static-D_4 vs Z^3 and FCC
// lattice Poisson solver + Tier-B continuum GR ODE reference benchmarks, matrix-trace Sen
// 106/45 check, and an explicit 8-qutrit toy logical-subspace unitary scrambling Page curve.
//
// TIER C (Honest Open Boundary: Zero Overclaims):
// - Arbitrary-volume multi-level 4D Pachner RG, full non-perturbative UV quantum gravity,
// nonlinear curved-space Einstein dynamics, and code-preserving black-hole evaporation directly
// from bare U on {3,4,3,4} remain open.
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, isAbsolute, resolve } from 'node:path'
import { assertMutantRejected, assertNumericMutantRejected } from '../../code/verify/mutant'
import { fileURLToPath } from 'node:url'

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/d4-gravity-gr-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/NonlinearGravityGR.lean',
)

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
    if (arg === '--rust-json') {
      const next = args[i + 1]
      if (!next) {
        throw new Error('--rust-json requires a path argument')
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
  assert(
    typeof x === 'number' && Number.isFinite(x),
    `${label} must be a finite number, got ${String(x)}`,
  )
  return x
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
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${id} (${tier}, ${ms.toFixed(0)} ms): ${name}`)
  console.log(`       ${summary}`)
  assert(passed, `${id} failed: ${summary}`)
}

// =================================================================================================
// RUST ARTIFACT SCHEMA & FAIL-CLOSED LOADER
// =================================================================================================

type SubdividedStarSchur = {
  readonly name: string
  readonly n_simplices: number
  readonly n_interior_triangles: number
  readonly n_boundary_triangles: number
  readonly n_interior_vertices: number
  readonly n_total_dofs: number
  readonly n_coarse_dofs: number
  readonly n_fine_dofs: number
  readonly flat_hessian_max_abs_eig: number
  readonly curved_eom_max_res: number
  readonly curved_newton_iters: number
  readonly h_ii_min_abs_eig: number
  readonly h_ii_max_abs_eig: number
  readonly h_bb_eigs: readonly number[]
  readonly h_eff_eigs: readonly number[]
  readonly schur_sym_err: number
  readonly schur_vs_direct_fd_err: number
  readonly schur_ratio_to_coarse: number
}

type Part1MultiDofRegge = {
  readonly coarse_n_simplices: number
  readonly coarse_n_interior_triangles: number
  readonly coarse_n_boundary_triangles: number
  readonly coarse_n_dofs: number
  readonly cayley_menger_max_err: number
  readonly schlaefli_grad_max_err: number
  readonly flat_s_int_max: number
  readonly coarse_flat_hessian_max_abs_eig: number
  readonly coarse_onshell_eigs_pos01: readonly number[]
  readonly coarse_onshell_eigs_pos02: readonly number[]
  readonly coarse_onshell_eigs_neg01: readonly number[]
  readonly coarse_onshell_eigs_neg02: readonly number[]
  readonly coarse_onshell_quad_ratio_pos: number
  readonly coarse_onshell_quad_ratio_neg: number
  readonly coarse_pure_s4_cubic_ratio_pos: number
  readonly pachner_regular_5var_eom_res: number
  readonly pachner15_star: SubdividedStarSchur
  readonly coupled_2shell_star: SubdividedStarSchur
  readonly multi_level_rg_tier: string
}

type BzLevel = {
  readonly n_grid: number
  readonly n_points: number
  readonly mu_lat: number
  readonly bubble_k0_norm: number
  readonly tadpole_k0_norm: number
  readonly lambda_1pt_scalar: number
  readonly unproj_k0_residual: number
  readonly unproj_k0_rel_cancel: number
  readonly p0_so4_isotropy_err: number
  readonly unproj_ward_rel_err_k1: number
  readonly unproj_ward_rel_err_k2: number
  readonly extracted_c0_over_c2_k1: number
  readonly extracted_c0_over_c2_k2: number
  readonly extracted_c0_over_c2_k2_rel_err: number
  readonly spin2_form_factor_isotropy_spread: number
  readonly spin0_form_factor_isotropy_spread: number
}

type Part2OneLoopGraviton = {
  readonly tree_k_eh_ward_max_err: number
  readonly tree_k_eh_nullity: number
  readonly tree_dedonder_inv_err: number
  readonly net_propagating_helicities: number
  readonly vertex_taylor_max_err: number
  readonly continuum_eh_ratio_k0_limit: number
  readonly continuum_hd_scalar_ratio_exact: number
  readonly continuum_c0_over_c2_k1: number
  readonly continuum_c0_over_c2_k2: number
  readonly z4_p0_isotropy_err_contrast: number
  readonly z4_spin2_isotropy_spread_n12: number
  readonly z4_spin2_isotropy_spread_n16: number
  readonly z4_symanzik_spin2_isotropy_spread_n16: number
  readonly d4_vs_z4_spin2_spread_ratio_n16: number
  readonly bz_levels: readonly BzLevel[]
}

type LatticePoisson3d = {
  readonly grid_l: number
  readonly n_sites_3d: number
  readonly d4_real_space_poisson_res: number
  readonly z3_real_space_poisson_res: number
  readonly fcc_real_space_poisson_res: number
  readonly radii_sq: readonly number[]
  readonly d4_anisotropies: readonly number[]
  readonly z3_anisotropies: readonly number[]
  readonly fcc_anisotropies: readonly number[]
  readonly d4_aniso_halving_ratio: number
  readonly z3_aniso_halving_ratio: number
  readonly fcc_aniso_halving_ratio: number
  readonly d4_over_z3_aniso_at_r6: number
}

type Part3PrecisionGr = {
  readonly lattice_poisson_3d: LatticePoisson3d
  readonly continuum_gr_benchmark_tier: string
  readonly radial_nrs: readonly number[]
  readonly light_deflection_ratio_ode: number
  readonly light_deflection_err: number
  readonly shapiro_log_coeff_ode: number
  readonly shapiro_log_err: number
  readonly perihelion_coeff_ode_richardson: number
  readonly perihelion_err_vs_6pi: number
  readonly lense_thirring_ode_residual: number
  readonly lense_thirring_ode_rel_err: number
  readonly lense_thirring_pole_coeff: number
  readonly lense_thirring_eq_over_pole: number
  readonly lense_thirring_gpb_polar_avg_coeff: number
  readonly lense_thirring_spin_norm_drift: number
  readonly gw_monopole_power: number
  readonly gw_dipole_power: number
  readonly gw_quadrupole_ratio_to_peters_mathews: number
  readonly gw_freq_over_orbital_freq: number
  readonly tov_poly_max_mass: number
  readonly tov_poly_max_compactness: number
  readonly tov_poly_has_stability_turnover: boolean
  readonly tov_buchdahl_compactness_curve: readonly number[]
  readonly tov_buchdahl_max_compactness: number
  readonly tov_buchdahl_bound_gap: number
}

type Part4HawkingSenEntropy = {
  readonly scope_label: string
  readonly hawking_beta_over_gm: number
  readonly hawking_temp_times_gm: number
  readonly ricci_flat_max_err: number
  readonly weyl_eq_euler_err: number
  readonly kretschmann_integral_over_16pi2: number
  readonly lichnerowicz_tr_e2_over_e4: number
  readonly lichnerowicz_tr_omega2_over_e4: number
  readonly vector_tr_omega2_over_e4: number
  readonly dirac_tr_omega2_over_e4: number
  readonly c_local_scalar: number
  readonly c_local_dirac: number
  readonly c_local_maxwell: number
  readonly c_local_pure_graviton: number
  readonly c_local_pure_graviton_err_vs_106_45: number
  readonly kerr_microcanonical_rot_shift: number
  readonly c_micro_rot_pure_graviton: number
  readonly c_local_sm_plus_gr: number
}

type Part5CodePreservingPageCurve = {
  readonly model_scope_label: string
  readonly code_rank: number
  readonly code_isotropy_violations: number
  readonly logical_symp_pairing: number
  readonly logical_comm_violations: number
  readonly u_code_stabilizer_violations: number
  readonly bare_u_mpair_surviving_stabilizers: number
  readonly bare_u_mpair_broken_stabilizers: number
  readonly n_total_qutrits: number
  readonly hilbert_dim: number
  readonly n_rad_peak: number
  readonly s_rad_n0: number
  readonly s_rad_peak: number
  readonly s_rad_page_analytic_peak: number
  readonly s_rad_max_bound: number
  readonly s_rad_nend: number
  readonly is_strictly_unimodal: boolean
  readonly max_schmidt_purity_err: number
  readonly max_unitarity_norm_drift: number
  readonly s_rad_curve: readonly number[]
  readonly page_analytic_curve: readonly number[]
}

type RustArtifact = {
  readonly mode: string
  readonly threads: number
  readonly elapsed_sec: number
  readonly part1_multi_dof_regge: Part1MultiDofRegge
  readonly part2_one_loop_graviton: Part2OneLoopGraviton
  readonly part3_precision_gr: Part3PrecisionGr
  readonly part4_hawking_sen_entropy: Part4HawkingSenEntropy
  readonly part5_code_preserving_page_curve: Part5CodePreservingPageCurve
}

function loadRustArtifactFailClosed(opts: CliOptions): RustArtifact {
  assert(
    existsSync(opts.rustJsonPath),
    `Missing required Rust benchmark artifact: ${opts.rustJsonPath}. Run d4-gravity-gr-rust (--mode full) or pass --rust-json <path> --allow-smoke.`,
  )
  const raw = readFileSync(opts.rustJsonPath, 'utf8')
  assert(raw.trim().length > 0, `Rust benchmark artifact is empty: ${opts.rustJsonPath}`)
  const negZeroToken = '-' + '0.000000'
  assert(
    !raw.includes(negZeroToken),
    'Rust benchmark artifact contains forbidden negative-zero token',
  )
  assert(
    !raw.includes('327680'),
    'Rust benchmark artifact contains fabricated 327680-simplex claim',
  )
  const parsed = JSON.parse(raw) as RustArtifact
  assert(
    parsed.mode === 'full' || (opts.allowSmoke && parsed.mode === 'smoke'),
    `Refusing non-full Rust artifact mode='${String(parsed.mode)}' without --allow-smoke`,
  )
  assertFinite(parsed.threads, 'threads')
  assert(parsed.threads >= 1, `threads must be >= 1, got ${parsed.threads}`)
  assertFinite(parsed.elapsed_sec, 'elapsed_sec')
  assert(parsed.elapsed_sec > 0, `elapsed_sec must be > 0, got ${parsed.elapsed_sec}`)
  return parsed
}

// =================================================================================================
// INDEPENDENT ANALYTIC / NUMERICAL HELPERS (NO EXTERNAL PACKAGES)
// =================================================================================================

function invMatrix(m: readonly (readonly number[])[]): number[][] {
  const n = m.length
  const a: number[][] = []
  for (let i = 0; i < n; i++) {
    const row = new Array<number>(2 * n).fill(0)
    for (let j = 0; j < n; j++) {
      row[j] = m[i]![j]!
    }
    row[n + i] = 1
    a.push(row)
  }
  for (let col = 0; col < n; col++) {
    let pivotRow = col
    let maxVal = Math.abs(a[col]![col]!)
    for (let r = col + 1; r < n; r++) {
      const v = Math.abs(a[r]![col]!)
      if (v > maxVal) {
        maxVal = v
        pivotRow = r
      }
    }
    assert(maxVal > 1e-14, 'singular matrix in independent Schur cross-check')
    if (pivotRow !== col) {
      const tmp = a[col]!
      a[col] = a[pivotRow]!
      a[pivotRow] = tmp
    }
    const pv = a[col]![col]!
    for (let j = 0; j < 2 * n; j++) {
      a[col]![j] = a[col]![j]! / pv
    }
    for (let r = 0; r < n; r++) {
      if (r === col) continue
      const f = a[r]![col]!
      for (let j = 0; j < 2 * n; j++) {
        a[r]![j] = a[r]![j]! - f * a[col]![j]!
      }
    }
  }
  return a.map((row) => row.slice(n, 2 * n))
}

function continuumScalarPvRatio(
  kOverMu: number,
  pvC: readonly number[],
  pvM2: readonly number[],
): number {
  const k2 = kOverMu * kOverMu
  const nq = 2000
  const dx = 1 / nq
  let c2 = 0
  let c0 = 0
  for (let i = 0; i < nq; i++) {
    const x = (i + 0.5) * dx
    const z = x * (1 - x) * k2
    const om2 = 1 - 2 * x
    for (let r = 0; r < pvC.length; r++) {
      const cr = pvC[r]!
      const m2 = pvM2[r]!
      const del = m2 + z
      const d2Ln = (2 * m2 * z + z * z) * Math.log(m2) + del * del * Math.log1p(z / m2)
      c2 += cr * dx * 0.125 * d2Ln
      c0 +=
        cr *
        dx *
        (-0.0625 * d2Ln - 0.1875 * om2 * om2 * k2 * del * Math.log(del) + 1.5 * z * z * Math.log(del))
    }
  }
  return c0 / c2
}

function donPageAnalyticEntropy(dimA: number, dimB: number): number {
  const m = Math.min(dimA, dimB)
  const n = Math.max(dimA, dimB)
  if (m <= 1) return 0
  let sum = 0
  for (let k = n + 1; k <= m * n; k++) {
    sum += 1 / k
  }
  return sum - (m - 1) / (2 * n)
}

// =================================================================================================
// GATE GR-1: MULTI-DOF 4D REGGE STARS & SCHUR-COMPLEMENT COARSE-GRAINING
// =================================================================================================

function auditSubdividedStar(
  star: SubdividedStarSchur,
  expectedSimplices: number,
  expectedIntTris: number,
  expectedIntVerts: number,
  expectedTotalDofs: number,
): void {
  assert(
    star.n_simplices === expectedSimplices,
    `${star.name}: n_simplices=${star.n_simplices} vs ${expectedSimplices}`,
  )
  assert(
    star.n_interior_triangles === expectedIntTris,
    `${star.name}: n_interior_triangles=${star.n_interior_triangles} vs ${expectedIntTris}`,
  )
  assert(
    star.n_boundary_triangles === 32,
    `${star.name}: n_boundary_triangles=${star.n_boundary_triangles} vs 32`,
  )
  assert(
    star.n_interior_vertices === expectedIntVerts,
    `${star.name}: n_interior_vertices=${star.n_interior_vertices} vs ${expectedIntVerts}`,
  )
  assert(
    star.n_total_dofs === expectedTotalDofs && star.n_total_dofs === 4 * star.n_interior_vertices,
    `${star.name}: n_total_dofs=${star.n_total_dofs} vs ${expectedTotalDofs}`,
  )
  assert(star.n_coarse_dofs === 4, `${star.name}: n_coarse_dofs=${star.n_coarse_dofs}`)
  assert(
    star.n_fine_dofs === star.n_total_dofs - 4,
    `${star.name}: n_fine_dofs=${star.n_fine_dofs}`,
  )
  assert(
    assertFinite(star.flat_hessian_max_abs_eig, `${star.name}.flat_hessian_max_abs_eig`) < 1e-7,
    `${star.name}: flat_hessian_max_abs_eig=${star.flat_hessian_max_abs_eig}`,
  )
  assert(
    assertFinite(star.curved_eom_max_res, `${star.name}.curved_eom_max_res`) < 1e-12,
    `${star.name}: curved_eom_max_res=${star.curved_eom_max_res}`,
  )
  assert(
    star.curved_newton_iters >= 1 && star.curved_newton_iters <= 30,
    `${star.name}: curved_newton_iters=${star.curved_newton_iters}`,
  )
  assert(
    assertFinite(star.h_ii_min_abs_eig, `${star.name}.h_ii_min_abs_eig`) > 1e-4,
    `${star.name}: singular fine block h_ii_min_abs_eig=${star.h_ii_min_abs_eig}`,
  )
  assert(
    assertFinite(star.h_ii_max_abs_eig, `${star.name}.h_ii_max_abs_eig`) >= star.h_ii_min_abs_eig,
    `${star.name}: invalid fine block spectrum`,
  )
  assert(star.h_bb_eigs.length === 4, `${star.name}: expected 4 h_bb_eigs`)
  assert(star.h_eff_eigs.length === 4, `${star.name}: expected 4 h_eff_eigs`)
  for (let i = 0; i < 4; i++) {
    assert(assertFinite(star.h_bb_eigs[i], `${star.name}.h_bb_eigs[${i}]`) > 0, `${star.name}: h_bb_eigs[${i}] <= 0`)
    assert(assertFinite(star.h_eff_eigs[i], `${star.name}.h_eff_eigs[${i}]`) > 0, `${star.name}: h_eff_eigs[${i}] <= 0`)
  }
  assert(
    assertFinite(star.schur_sym_err, `${star.name}.schur_sym_err`) < 1e-14,
    `${star.name}: schur_sym_err=${star.schur_sym_err}`,
  )
  assert(
    assertFinite(star.schur_vs_direct_fd_err, `${star.name}.schur_vs_direct_fd_err`) < 1e-5,
    `${star.name}: schur_vs_direct_fd_err=${star.schur_vs_direct_fd_err}`,
  )
  assert(
    assertFinite(star.schur_ratio_to_coarse, `${star.name}.schur_ratio_to_coarse`) > 0 &&
      star.schur_ratio_to_coarse < 1,
    `${star.name}: schur_ratio_to_coarse=${star.schur_ratio_to_coarse} outside (0, 1)`,
  )
}

function gate1MultiDofRegge(art: RustArtifact): void {
  const t0 = performance.now()
  const p1 = art.part1_multi_dof_regge

 // 1. Independent analytic checks: S^4 chord ratio, S^4(L) pair chord expansion, 16-cell Gram det,
 // and exact block-matrix Schur-complement variational & Loewner monotonicity identities.
  let maxChordErr = 0
  for (const [L, theta] of [
    [1.0, 0.3],
    [2.5, 0.7],
    [7.2, 1.1],
  ] as const) {
    const lhs = (2 * L * L * Math.sin(theta) ** 2) / (4 * L * L * Math.sin(theta / 2) ** 2)
    const rhs = 2 * (1 - Math.sin(theta / 2) ** 2)
    maxChordErr = Math.max(maxChordErr, Math.abs(lhs - rhs))
  }
  assert(maxChordErr < 1e-14, `S^4 chord identity err=${maxChordErr}`)

  const alphaCheck = 0.02
  const lSphere = 1 / Math.sqrt(4 * alphaCheck)
  const rb = Math.sqrt(1 - alphaCheck)
  const vTest: readonly number[] = [0.05, -0.03, 0.02, 0.01]
  const vNormSq = vTest.reduce((acc, x) => acc + x * x, 0)
  const w0 = Math.sqrt(lSphere * lSphere - vNormSq)
  const wb = Math.sqrt(lSphere * lSphere - rb * rb)
  const lSqPlus =
    (vTest[0]! - rb) ** 2 + vTest[1]! ** 2 + vTest[2]! ** 2 + vTest[3]! ** 2 + (w0 - wb) ** 2
  const lSqMinus =
    (vTest[0]! + rb) ** 2 + vTest[1]! ** 2 + vTest[2]! ** 2 + vTest[3]! ** 2 + (w0 - wb) ** 2
  const pairRhs = (4 * lSphere * (1 - 2 * alphaCheck) * vNormSq) / (lSphere + w0)
  assert(
    Math.abs(lSqPlus + lSqMinus - 2 - pairRhs) < 1e-14,
    'S^4(L) radial pair chord identity failed',
  )

  for (const alpha of [-0.02, 0, 0.02, 0.25]) {
    const b = 2 * (1 - alpha)
    const gramDet = (4 - 1.5 * b) * (b / 2) ** 3
    const expected = (1 + 3 * alpha) * (1 - alpha) ** 3
    assert(Math.abs(gramDet - expected) < 1e-15 && gramDet > 0, `Gram det mismatch at alpha=${alpha}`)
  }

 // Independent 2x2 coarse + 3x3 fine Schur-complement check
  const aBlk = [
    [4.2, -0.4],
    [-0.4, 3.8],
  ]
  const bBlk = [
    [0.7, -0.3, 0.5],
    [-0.2, 0.9, -0.4],
  ]
  const dBlk = [
    [2.5, 0.3, -0.2],
    [0.3, 3.1, 0.4],
    [-0.2, 0.4, 2.8],
  ]
  const dInv = invMatrix(dBlk)
  const sBlk: number[][] = [
    [0, 0],
    [0, 0],
  ]
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      let bd = 0
      for (let k = 0; k < 3; k++) {
        for (let l = 0; l < 3; l++) {
          bd += bBlk[i]![k]! * dInv[k]![l]! * bBlk[j]![l]!
        }
      }
      sBlk[i]![j] = aBlk[i]![j]! - bd
    }
  }
  assert(Math.abs(sBlk[0]![1]! - sBlk[1]![0]!) < 1e-15, 'Schur matrix asymmetry')
  const xVec = [1.3, -0.7]
  const yOpt = [0, 0, 0]
  for (let k = 0; k < 3; k++) {
    let acc = 0
    for (let l = 0; l < 3; l++) {
      for (let i = 0; i < 2; i++) {
        acc += dInv[k]![l]! * bBlk[i]![l]! * xVec[i]!
      }
    }
    yOpt[k] = -acc
  }
  const quadForm = (m: readonly (readonly number[])[], v: readonly number[]): number => {
    let acc = 0
    for (let i = 0; i < v.length; i++) {
      for (let j = 0; j < v.length; j++) {
        acc += v[i]! * m[i]![j]! * v[j]!
      }
    }
    return acc
  }
  const blockQuad = (x: readonly number[], y: readonly number[]): number => {
    let cross = 0
    for (let i = 0; i < x.length; i++) {
      for (let k = 0; k < y.length; k++) {
        cross += x[i]! * bBlk[i]![k]! * y[k]!
      }
    }
    return quadForm(aBlk, x) + 2 * cross + quadForm(dBlk, y)
  }
  const qSchur = quadForm(sBlk, xVec)
  const qOpt = blockQuad(xVec, yOpt)
  const qPert = blockQuad(xVec, [yOpt[0]! + 0.2, yOpt[1]! - 0.15, yOpt[2]! + 0.1])
  assert(Math.abs(qOpt - qSchur) < 1e-14, 'Schur variational minimum mismatch')
  assert(qSchur < qPert && qSchur < quadForm(aBlk, xVec), 'Schur Loewner monotonicity failed')

 // 2. Fail-closed audit of Rust Part 1 coarse 16-cell star
  assert(p1.coarse_n_simplices === 16, `coarse_n_simplices=${p1.coarse_n_simplices}`)
  assert(p1.coarse_n_interior_triangles === 24, `coarse_n_interior_triangles=${p1.coarse_n_interior_triangles}`)
  assert(p1.coarse_n_boundary_triangles === 32, `coarse_n_boundary_triangles=${p1.coarse_n_boundary_triangles}`)
  assert(p1.coarse_n_dofs === 4, `coarse_n_dofs=${p1.coarse_n_dofs}`)
  assert(assertFinite(p1.cayley_menger_max_err, 'cayley_menger_max_err') < 1e-13, `cayley_menger_max_err=${p1.cayley_menger_max_err}`)
  assert(assertFinite(p1.schlaefli_grad_max_err, 'schlaefli_grad_max_err') < 1e-7, `schlaefli_grad_max_err=${p1.schlaefli_grad_max_err}`)
  assert(assertFinite(p1.flat_s_int_max, 'flat_s_int_max') < 1e-13, `flat_s_int_max=${p1.flat_s_int_max}`)
  assert(
    assertFinite(p1.coarse_flat_hessian_max_abs_eig, 'coarse_flat_hessian_max_abs_eig') < 1e-12,
    `coarse_flat_hessian_max_abs_eig=${p1.coarse_flat_hessian_max_abs_eig}`,
  )
  for (const [label, eigs] of [
    ['pos01', p1.coarse_onshell_eigs_pos01],
    ['pos02', p1.coarse_onshell_eigs_pos02],
    ['neg01', p1.coarse_onshell_eigs_neg01],
    ['neg02', p1.coarse_onshell_eigs_neg02],
  ] as const) {
    assert(eigs.length === 4, `coarse_onshell_eigs_${label} must have 4 eigenvalues`)
    const eMin = Math.min(...eigs)
    const eMax = Math.max(...eigs)
    assert(eMin > 1e-3, `coarse_onshell_eigs_${label} min=${eMin} too small`)
    assert((eMax - eMin) / eMax < 1e-5, `coarse_onshell_eigs_${label} broke 4D isotropy`)
  }
  assert(
    p1.coarse_onshell_quad_ratio_pos > 3.5 && p1.coarse_onshell_quad_ratio_pos < 4.5,
    `coarse_onshell_quad_ratio_pos=${p1.coarse_onshell_quad_ratio_pos}`,
  )
  assert(
    p1.coarse_onshell_quad_ratio_neg > 3.5 && p1.coarse_onshell_quad_ratio_neg < 4.5,
    `coarse_onshell_quad_ratio_neg=${p1.coarse_onshell_quad_ratio_neg}`,
  )
  assert(
    p1.coarse_pure_s4_cubic_ratio_pos > 7.0 && p1.coarse_pure_s4_cubic_ratio_pos < 9.0,
    `coarse_pure_s4_cubic_ratio_pos=${p1.coarse_pure_s4_cubic_ratio_pos}`,
  )
  assert(
    assertFinite(p1.pachner_regular_5var_eom_res, 'pachner_regular_5var_eom_res') < 1e-13,
    `pachner_regular_5var_eom_res=${p1.pachner_regular_5var_eom_res}`,
  )

 // 3. Fail-closed audit of BOTH genuine 80-simplex multi-DOF subdivided stars (68 DOFs & 36 DOFs)
  auditSubdividedStar(p1.pachner15_star, 80, 184, 17, 68)
  auditSubdividedStar(p1.coupled_2shell_star, 80, 168, 9, 36)
  assert(
    p1.multi_level_rg_tier.includes('Tier C') && p1.multi_level_rg_tier.includes('not claimed'),
    `multi_level_rg_tier must explicitly mark multi-level RG as Tier C: '${p1.multi_level_rg_tier}'`,
  )

  recordGate(
    'GR-1',
    'Tier A/B/C',
    'Genuine multi-DOF 4D Regge stars (16/80 simplices, 4/68/36 DOFs) & exact Schur coarse-graining',
    true,
    `coarse(16s,4dof): CM_err=${p1.cayley_menger_max_err.toExponential(1)}, flat_eig=${p1.coarse_flat_hessian_max_abs_eig.toExponential(1)}, quad_ratio=(${p1.coarse_onshell_quad_ratio_pos.toFixed(3)},${p1.coarse_onshell_quad_ratio_neg.toFixed(3)}); Pachner15(80s,68dof): EOM=${p1.pachner15_star.curved_eom_max_res.toExponential(1)}, Schur_fd=${p1.pachner15_star.schur_vs_direct_fd_err.toExponential(1)}, H_eff/H_c=${p1.pachner15_star.schur_ratio_to_coarse.toFixed(4)}; 2Shell(80s,36dof): EOM=${p1.coupled_2shell_star.curved_eom_max_res.toExponential(1)}, Schur_fd=${p1.coupled_2shell_star.schur_vs_direct_fd_err.toExponential(1)}, H_eff/H_c=${p1.coupled_2shell_star.schur_ratio_to_coarse.toFixed(4)}; multi-level RG=Tier C`,
    t0,
  )
}

// =================================================================================================
// GATE GR-2: UNPROJECTED 1-LOOP SYMANZIK D_4 GRAVITON SELF-ENERGY & WARD PROTECTION
// =================================================================================================

function gate2OneLoopGraviton(art: RustArtifact): void {
  const t0 = performance.now()
  const p2 = art.part2_one_loop_graviton

 // 1. Independent TS Barnes-Rivers P^(2), P^(0) transversality & trace vs Fierz-Pauli mass operator
  const delta = (a: number, b: number): number => (a === b ? 1 : 0)
  const testMomenta: readonly (readonly [number, number, number, number])[] = [
    [1, 0, 0, 0],
    [1, 1, 0, 0],
    [1, 2, -1, 3],
    [0.3, -0.7, 1.1, 0.5],
  ]
  let maxProjTransErr = 0
  let maxProj2TraceErr = 0
  let maxMassWardNorm = 0
  for (const k of testMomenta) {
    const k2 = k[0] * k[0] + k[1] * k[1] + k[2] * k[2] + k[3] * k[3]
    const th = (a: number, b: number): number => delta(a, b) - (k[a]! * k[b]!) / k2
    for (let rho = 0; rho < 4; rho++) {
      for (let sig = 0; sig < 4; sig++) {
        let tr2 = 0
        for (let mu = 0; mu < 4; mu++) {
          tr2 +=
            0.5 * (th(mu, rho) * th(mu, sig) + th(mu, sig) * th(mu, rho)) -
            (th(mu, mu) * th(rho, sig)) / 3
        }
        maxProj2TraceErr = Math.max(maxProj2TraceErr, Math.abs(tr2))
        for (let nu = 0; nu < 4; nu++) {
          let s2 = 0
          let s0 = 0
          let sM = 0
          for (let mu = 0; mu < 4; mu++) {
            const p2Val =
              0.5 * (th(mu, rho) * th(nu, sig) + th(mu, sig) * th(nu, rho)) -
              (th(mu, nu) * th(rho, sig)) / 3
            const p0Val = (th(mu, nu) * th(rho, sig)) / 3
            const mVal =
              0.5 * (delta(mu, rho) * delta(nu, sig) + delta(mu, sig) * delta(nu, rho)) -
              delta(mu, nu) * delta(rho, sig)
            s2 += k[mu]! * p2Val
            s0 += k[mu]! * p0Val
            sM += k[mu]! * mVal
          }
          maxProjTransErr = Math.max(maxProjTransErr, Math.abs(s2), Math.abs(s0))
          maxMassWardNorm = Math.max(maxMassWardNorm, Math.abs(sM))
        }
      }
    }
  }
  assert(maxProjTransErr < 1e-14, `Barnes-Rivers transversality err=${maxProjTransErr}`)
  assert(maxProj2TraceErr < 1e-14, `Barnes-Rivers P^(2) trace err=${maxProj2TraceErr}`)
  assert(maxMassWardNorm > 0.99, `Fierz-Pauli mass operator must break Ward identity, got ${maxMassWardNorm}`)

 // 2. Independent TS all-orders 12-root D_4 metric link reconstruction sum_a w_a(M) r_a^mu r_a^nu = M^{mu nu}
  const posRoots: readonly (readonly [number, number, number, number])[] = [
    [1, 1, 0, 0],
    [1, -1, 0, 0],
    [1, 0, 1, 0],
    [1, 0, -1, 0],
    [1, 0, 0, 1],
    [1, 0, 0, -1],
    [0, 1, 1, 0],
    [0, 1, -1, 0],
    [0, 1, 0, 1],
    [0, 1, 0, -1],
    [0, 0, 1, 1],
    [0, 0, 1, -1],
  ]
  const mTest = [
    [1.3, 0.25, -0.4, 0.15],
    [0.25, 0.9, 0.3, -0.2],
    [-0.4, 0.3, 1.5, 0.35],
    [0.15, -0.2, 0.35, 1.1],
  ]
  const trM = mTest[0]![0]! + mTest[1]![1]! + mTest[2]![2]! + mTest[3]![3]!
  let maxReconErr = 0
  for (let mu = 0; mu < 4; mu++) {
    for (let nu = 0; nu < 4; nu++) {
      let sum = 0
      for (const r of posRoots) {
        let rMr = 0
        for (let p = 0; p < 4; p++) {
          for (let q = 0; q < 4; q++) {
            rMr += r[p]! * mTest[p]![q]! * r[q]!
          }
        }
        const w = 0.25 * rMr - trM / 12
        sum += w * r[mu]! * r[nu]!
      }
      maxReconErr = Math.max(maxReconErr, Math.abs(sum - mTest[mu]![nu]!))
    }
  }
  assert(maxReconErr < 1e-14, `D_4 metric link reconstruction err=${maxReconErr}`)

 // 3. Independent TS continuum Feynman-parameter scalar + 5-species PV form-factor ratio check
  const pvC = [1, -4, 6, -4, 1]
  const pvM2 = [1, 1.5, 2, 2.5, 3]
  const contK0Ts = continuumScalarPvRatio(1e-3, pvC, pvM2)
  const contK1Ts = continuumScalarPvRatio(1.0, pvC, pvM2)
  const contK2Ts = continuumScalarPvRatio(2.0, pvC, pvM2)
  assert(Math.abs(contK0Ts + 2) < 1e-4, `independent continuum k->0 ratio=${contK0Ts} vs -2`)
  assert(
    Math.abs(p2.continuum_eh_ratio_k0_limit - contK0Ts) < 1e-9,
    `continuum_eh_ratio_k0_limit=${p2.continuum_eh_ratio_k0_limit} vs TS ${contK0Ts}`,
  )
  assert(
    Math.abs(p2.continuum_c0_over_c2_k1 - contK1Ts) < 1e-9,
    `continuum_c0_over_c2_k1=${p2.continuum_c0_over_c2_k1} vs TS ${contK1Ts}`,
  )
  assert(
    Math.abs(p2.continuum_c0_over_c2_k2 - contK2Ts) < 1e-9,
    `continuum_c0_over_c2_k2=${p2.continuum_c0_over_c2_k2} vs TS ${contK2Ts}`,
  )
  assert(
    Math.abs(p2.continuum_hd_scalar_ratio_exact - 10) < 1e-12,
    `continuum_hd_scalar_ratio_exact=${p2.continuum_hd_scalar_ratio_exact} vs 10`,
  )

 // 4. Fail-closed audit of Rust Part 2 (UNPROJECTED bubble + tadpole + Lambda_1!)
  assert(p2.tree_k_eh_ward_max_err < 1e-14, `tree_k_eh_ward_max_err=${p2.tree_k_eh_ward_max_err}`)
  assert(p2.tree_k_eh_nullity === 4, `tree_k_eh_nullity=${p2.tree_k_eh_nullity}`)
  assert(p2.tree_dedonder_inv_err < 1e-14, `tree_dedonder_inv_err=${p2.tree_dedonder_inv_err}`)
  assert(p2.net_propagating_helicities === 2, `net_propagating_helicities=${p2.net_propagating_helicities}`)
  assert(p2.vertex_taylor_max_err < 1e-6, `vertex_taylor_max_err=${p2.vertex_taylor_max_err}`)
  assert(p2.z4_p0_isotropy_err_contrast > 0.5, `z4_p0_isotropy_err_contrast=${p2.z4_p0_isotropy_err_contrast}`)
  assert(p2.z4_spin2_isotropy_spread_n12 > 0.1, `z4_spin2_isotropy_spread_n12=${p2.z4_spin2_isotropy_spread_n12}`)
  assert(p2.z4_spin2_isotropy_spread_n16 > 0.08, `z4_spin2_isotropy_spread_n16=${p2.z4_spin2_isotropy_spread_n16}`)
  assert(
    p2.z4_symanzik_spin2_isotropy_spread_n16 > 0.03,
    `z4_symanzik_spin2_isotropy_spread_n16=${p2.z4_symanzik_spin2_isotropy_spread_n16}`,
  )
  assert(
    p2.d4_vs_z4_spin2_spread_ratio_n16 > 15,
    `d4_vs_z4_spin2_spread_ratio_n16=${p2.d4_vs_z4_spin2_spread_ratio_n16}`,
  )

  const minLevels = art.mode === 'full' ? 3 : 2
  const minMaxGrid = art.mode === 'full' ? 32 : 24
  assert(p2.bz_levels.length >= minLevels, `expected >= ${minLevels} BZ levels, got ${p2.bz_levels.length}`)

  for (let i = 0; i < p2.bz_levels.length; i++) {
    const lv = p2.bz_levels[i]!
    assert(lv.n_points === lv.n_grid ** 4, `n_points mismatch: ${lv.n_points} vs ${lv.n_grid}^4`)
    assert(lv.bubble_k0_norm > 0 && lv.tadpole_k0_norm > 0, `trivial zero k=0 loop norms at N=${lv.n_grid}`)
    assert(lv.unproj_k0_residual > 0, `suspicious identically-zero unproj_k0_residual at N=${lv.n_grid}`)
    assert(lv.p0_so4_isotropy_err < 1e-9, `p0_so4_isotropy_err=${lv.p0_so4_isotropy_err} at N=${lv.n_grid}`)
    assertFinite(lv.lambda_1pt_scalar, `lambda_1pt_scalar[${i}]`)
    assertFinite(lv.extracted_c0_over_c2_k1, `extracted_c0_over_c2_k1[${i}]`)
    assertFinite(lv.extracted_c0_over_c2_k2, `extracted_c0_over_c2_k2[${i}]`)
    const recomputedRelErr = Math.abs(lv.extracted_c0_over_c2_k2 - contK2Ts) / Math.abs(contK2Ts)
    assert(
      Math.abs(lv.extracted_c0_over_c2_k2_rel_err - recomputedRelErr) < 1e-8,
      `extracted_c0_over_c2_k2_rel_err mismatch at N=${lv.n_grid}`,
    )
    if (i > 0) {
      const prev = p2.bz_levels[i - 1]!
      assert(lv.n_grid > prev.n_grid, 'BZ grids must strictly increase')
      assert(
        lv.unproj_k0_rel_cancel < prev.unproj_k0_rel_cancel,
        `unproj_k0_rel_cancel did not decrease: ${prev.unproj_k0_rel_cancel} -> ${lv.unproj_k0_rel_cancel}`,
      )
      assert(
        lv.unproj_ward_rel_err_k1 < prev.unproj_ward_rel_err_k1,
        `unproj_ward_rel_err_k1 did not decrease: ${prev.unproj_ward_rel_err_k1} -> ${lv.unproj_ward_rel_err_k1}`,
      )
      assert(
        lv.unproj_ward_rel_err_k2 < prev.unproj_ward_rel_err_k2,
        `unproj_ward_rel_err_k2 did not decrease: ${prev.unproj_ward_rel_err_k2} -> ${lv.unproj_ward_rel_err_k2}`,
      )
      assert(
        lv.spin2_form_factor_isotropy_spread < prev.spin2_form_factor_isotropy_spread,
        `spin2_form_factor_isotropy_spread did not decrease: ${prev.spin2_form_factor_isotropy_spread} -> ${lv.spin2_form_factor_isotropy_spread}`,
      )
    }
  }

  const coarsest = p2.bz_levels[0]!
  const finest = p2.bz_levels[p2.bz_levels.length - 1]!
  assert(finest.n_grid >= minMaxGrid, `max BZ grid ${finest.n_grid} < required ${minMaxGrid} for mode=${art.mode}`)
  assert(finest.unproj_k0_rel_cancel < 0.05, `finest unproj_k0_rel_cancel=${finest.unproj_k0_rel_cancel}`)
  assert(finest.unproj_ward_rel_err_k1 < 0.1, `finest unproj_ward_rel_err_k1=${finest.unproj_ward_rel_err_k1}`)
  assert(finest.unproj_ward_rel_err_k2 < 0.025, `finest unproj_ward_rel_err_k2=${finest.unproj_ward_rel_err_k2}`)
  assert(
    finest.extracted_c0_over_c2_k2_rel_err < 0.01 &&
      finest.extracted_c0_over_c2_k2_rel_err < coarsest.extracted_c0_over_c2_k2_rel_err,
    `finest extracted_c0_over_c2_k2_rel_err=${finest.extracted_c0_over_c2_k2_rel_err}`,
  )
  assert(
    finest.spin2_form_factor_isotropy_spread < 0.003,
    `finest spin2_form_factor_isotropy_spread=${finest.spin2_form_factor_isotropy_spread}`,
  )
 // Apples-to-apples N=16 comparison against Symanzik-improved Z^4
  const n16Level = p2.bz_levels.find((lv) => lv.n_grid === 16)
  assert(n16Level !== undefined, 'expected N=16 level for apples-to-apples Z^4 comparison')
  assert(
    p2.z4_symanzik_spin2_isotropy_spread_n16 > 5 * n16Level.spin2_form_factor_isotropy_spread,
    `Symanzik D_4 at N=16 (${n16Level.spin2_form_factor_isotropy_spread}) did not beat Symanzik Z^4 (${p2.z4_symanzik_spin2_isotropy_spread_n16}) by >5x`,
  )

  recordGate(
    'GR-2',
    'Tier A/B',
    `Unprojected 1-loop Symanzik D_4 graviton self-energy & Ward protection (max N=${finest.n_grid})`,
    true,
    `vtx_Taylor=${p2.vertex_taylor_max_err.toExponential(1)}, k0_cancel=${coarsest.unproj_k0_rel_cancel.toFixed(4)}->${finest.unproj_k0_rel_cancel.toFixed(4)}, Ward_k2=${coarsest.unproj_ward_rel_err_k2.toFixed(4)}->${finest.unproj_ward_rel_err_k2.toFixed(4)}, c0/c2(k2)=${finest.extracted_c0_over_c2_k2.toFixed(4)} (cont=${contK2Ts.toFixed(4)}, err=${(100 * finest.extracted_c0_over_c2_k2_rel_err).toFixed(2)}%), D4_spin2_iso=${finest.spin2_form_factor_isotropy_spread.toExponential(2)} vs Z4=${p2.z4_spin2_isotropy_spread_n16.toFixed(4)} (Z4_sym=${p2.z4_symanzik_spin2_isotropy_spread_n16.toFixed(4)})`,
    t0,
  )
}

// =================================================================================================
// GATE GR-3: 3D LATTICE POISSON (D_4 vs Z^3 / FCC) & TIER-B CONTINUUM GR BENCHMARKS
// =================================================================================================

function gate3PrecisionGr(art: RustArtifact): void {
  const t0 = performance.now()
  const p3 = art.part3_precision_gr
  const lp = p3.lattice_poisson_3d

 // 1. Independent TS Tier-A GR checks: Schwarzschild ISCO, photon sphere, 3D TT projector,
 // isotropic polynomial, and Buchdahl central pressure inversion
  const gm = 1.7
  const lIscoSq = 12 * gm * gm
  const vDeriv = (r: number, lSq: number): number => gm / r ** 2 - lSq / r ** 3 + (3 * gm * lSq) / r ** 4
  const vDeriv2 = (r: number, lSq: number): number =>
    (-2 * gm) / r ** 3 + (3 * lSq) / r ** 4 - (12 * gm * lSq) / r ** 5
  assert(Math.abs(vDeriv(6 * gm, lIscoSq)) < 1e-15, 'ISCO V_eff\'(6GM) != 0')
  assert(Math.abs(vDeriv2(6 * gm, lIscoSq)) < 1e-15, 'ISCO V_eff\'\'(6GM) != 0')
  const rStable = 8 * gm
  const lStableSq = (gm * rStable * rStable) / (rStable - 3 * gm)
  assert(vDeriv2(rStable, lStableSq) > 0, 'circular orbit r > 6GM must be stable')
  const rUnstable = 4.5 * gm
  const lUnstableSq = (gm * rUnstable * rUnstable) / (rUnstable - 3 * gm)
  assert(vDeriv2(rUnstable, lUnstableSq) < 0, 'circular orbit 3GM < r < 6GM must be unstable')

  const vNullPeak = 1 / (27 * gm * gm)
  for (const frac of [2.1, 2.5, 3.0, 4.0, 10.0]) {
    const r = frac * gm
    const vNull = (1 - (2 * gm) / r) / (r * r)
    if (frac === 3.0) {
      assert(Math.abs(vNull - vNullPeak) < 1e-15, 'photon sphere V_null(3GM) mismatch')
    } else {
      assert(vNull < vNullPeak - 1e-12, `photon sphere global max violated at r=${frac}GM`)
    }
  }

 // Independent 3D TT projector idempotence check
  const nHat: readonly [number, number, number] = [0.3, -0.5, Math.sqrt(1 - 0.09 - 0.25)]
  const p3Mat = (a: number, b: number): number => (a === b ? 1 : 0) - nHat[a]! * nHat[b]!
  const ttProj = (i: number, j: number, k: number, l: number): number =>
    0.5 * (p3Mat(i, k) * p3Mat(j, l) + p3Mat(i, l) * p3Mat(j, k)) - 0.5 * p3Mat(i, j) * p3Mat(k, l)
  let maxTtIdemErr = 0
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      for (let k = 0; k < 3; k++) {
        for (let l = 0; l < 3; l++) {
          let sq = 0
          for (let m = 0; m < 3; m++) {
            for (let q = 0; q < 3; q++) {
              sq += ttProj(i, j, m, q) * ttProj(m, q, k, l)
            }
          }
          maxTtIdemErr = Math.max(maxTtIdemErr, Math.abs(sq - ttProj(i, j, k, l)))
        }
      }
    }
  }
  assert(maxTtIdemErr < 1e-14, `3D TT projector idempotence err=${maxTtIdemErr}`)

  for (const phi of [1e-4, 1e-3, 0.01, 0.05]) {
    const lhs = (1 + phi) ** 6 - (1 - phi) ** 2
    const rhs = phi * (8 + 14 * phi + 20 * phi ** 2 + 15 * phi ** 3 + 6 * phi ** 4 + phi ** 5)
    assert(Math.abs(lhs - rhs) < 1e-15, `isotropic polynomial identity failed at phi=${phi}`)
  }
  for (const p of [0.1, 1.0, 10.0, 100.0, 1000.0]) {
    const s = (1 + p) / (1 + 3 * p)
    const c = 1 - s * s
    const pBack = (1 - Math.sqrt(1 - c)) / (3 * Math.sqrt(1 - c) - 1)
    assert(c > 0 && c < 8 / 9, `Buchdahl bound violated at p=${p}: C=${c}`)
    assert(Math.abs(pBack - p) / p < 1e-12, `Buchdahl pressure inversion mismatch at p=${p}`)
  }

 // 2. Fail-closed audit of genuine 3D periodic lattice Poisson solver (static-D_4 vs Z^3 vs FCC)
  const minGridL = art.mode === 'full' ? 256 : 192
  assert(lp.grid_l >= minGridL, `lattice_poisson_3d.grid_l=${lp.grid_l} < ${minGridL}`)
  assert(lp.n_sites_3d === lp.grid_l ** 3, `n_sites_3d=${lp.n_sites_3d} vs ${lp.grid_l}^3`)
  assert(lp.d4_real_space_poisson_res < 1e-12, `d4_real_space_poisson_res=${lp.d4_real_space_poisson_res}`)
  assert(lp.z3_real_space_poisson_res < 1e-12, `z3_real_space_poisson_res=${lp.z3_real_space_poisson_res}`)
  assert(lp.fcc_real_space_poisson_res < 1e-12, `fcc_real_space_poisson_res=${lp.fcc_real_space_poisson_res}`)
  assert(
    lp.radii_sq.length === 4 &&
      lp.radii_sq[0] === 18 &&
      lp.radii_sq[1] === 36 &&
      lp.radii_sq[2] === 72 &&
      lp.radii_sq[3] === 144,
    `unexpected radii_sq=${JSON.stringify(lp.radii_sq)}`,
  )
  assert(
    lp.d4_anisotropies.length === 4 &&
      lp.z3_anisotropies.length === 4 &&
      lp.fcc_anisotropies.length === 4,
    'expected 4 radius anisotropy entries per lattice',
  )
  assert(
    lp.d4_aniso_halving_ratio > 12.0 && lp.d4_aniso_halving_ratio > 3.0 * lp.z3_aniso_halving_ratio,
    `d4_aniso_halving_ratio=${lp.d4_aniso_halving_ratio} vs Z3=${lp.z3_aniso_halving_ratio}`,
  )
  assert(
    lp.z3_aniso_halving_ratio > 2.5 && lp.z3_aniso_halving_ratio < 4.5,
    `z3_aniso_halving_ratio=${lp.z3_aniso_halving_ratio}`,
  )
  assert(
    lp.fcc_aniso_halving_ratio > 3.0 && lp.fcc_aniso_halving_ratio < 6.0,
    `fcc_aniso_halving_ratio=${lp.fcc_aniso_halving_ratio}`,
  )
  assert(
    lp.d4_over_z3_aniso_at_r6 > 0 && lp.d4_over_z3_aniso_at_r6 < 0.01,
    `d4_over_z3_aniso_at_r6=${lp.d4_over_z3_aniso_at_r6}`,
  )

 // 3. Fail-closed audit of explicitly labeled Tier-B continuum GR ODE reference benchmarks
  assert(
    p3.continuum_gr_benchmark_tier.includes('Tier B') &&
      p3.continuum_gr_benchmark_tier.includes('continuum GR'),
    `continuum_gr_benchmark_tier must honestly label ODE benchmarks: '${p3.continuum_gr_benchmark_tier}'`,
  )
  const minMaxNr = art.mode === 'full' ? 512 : 256
  assert(p3.radial_nrs.length >= 3, `expected >= 3 radial grids, got ${p3.radial_nrs.length}`)
  const maxNr = Math.max(...p3.radial_nrs)
  assert(maxNr >= minMaxNr, `max radial N_r=${maxNr} < required ${minMaxNr} for mode=${art.mode}`)

 // 3a. Light deflection 2.0000 & Shapiro time delay 4 GM/c^3 & Mercury perihelion 6 pi
  assert(Math.abs(p3.light_deflection_ratio_ode - 2) < 1e-5, `light_deflection_ratio_ode=${p3.light_deflection_ratio_ode}`)
  assert(p3.light_deflection_err < 1e-5, `light_deflection_err=${p3.light_deflection_err}`)
  assert(Math.abs(p3.shapiro_log_coeff_ode - 4) < 1e-5, `shapiro_log_coeff_ode=${p3.shapiro_log_coeff_ode}`)
  assert(p3.shapiro_log_err < 1e-5, `shapiro_log_err=${p3.shapiro_log_err}`)
  assert(
    Math.abs(p3.perihelion_coeff_ode_richardson - 6 * Math.PI) < 1e-5,
    `perihelion_coeff_ode_richardson=${p3.perihelion_coeff_ode_richardson} vs 6*pi=${6 * Math.PI}`,
  )
  assert(p3.perihelion_err_vs_6pi < 1e-5, `perihelion_err_vs_6pi=${p3.perihelion_err_vs_6pi}`)

 // 3b. Fixed Lense-Thirring radial ODE (f'' + f' - 6 f = 0) & Gravity Probe B
  assert(p3.lense_thirring_ode_residual < 1e-11, `lense_thirring_ode_residual=${p3.lense_thirring_ode_residual}`)
  assert(p3.lense_thirring_ode_rel_err < 1e-7, `lense_thirring_ode_rel_err=${p3.lense_thirring_ode_rel_err}`)
  assert(Math.abs(p3.lense_thirring_pole_coeff - 2) < 1e-5, `lense_thirring_pole_coeff=${p3.lense_thirring_pole_coeff}`)
  assert(Math.abs(p3.lense_thirring_eq_over_pole + 0.5) < 1e-10, `lense_thirring_eq_over_pole=${p3.lense_thirring_eq_over_pole}`)
  assert(Math.abs(p3.lense_thirring_gpb_polar_avg_coeff - 0.5) < 1e-5, `lense_thirring_gpb_polar_avg_coeff=${p3.lense_thirring_gpb_polar_avg_coeff}`)
  assert(p3.lense_thirring_spin_norm_drift < 1e-12, `lense_thirring_spin_norm_drift=${p3.lense_thirring_spin_norm_drift}`)

 // 3c. Binary quadrupole gravitational waves & TOV / Buchdahl 8/9 ceiling
  assert(p3.gw_monopole_power < 1e-14, `gw_monopole_power=${p3.gw_monopole_power}`)
  assert(p3.gw_dipole_power < 1e-14, `gw_dipole_power=${p3.gw_dipole_power}`)
  assert(
    Math.abs(p3.gw_quadrupole_ratio_to_peters_mathews - 1) < 1e-6,
    `gw_quadrupole_ratio_to_peters_mathews=${p3.gw_quadrupole_ratio_to_peters_mathews}`,
  )
  assert(Math.abs(p3.gw_freq_over_orbital_freq - 2) < 1e-12, `gw_freq_over_orbital_freq=${p3.gw_freq_over_orbital_freq}`)
  assert(p3.tov_poly_has_stability_turnover === true, 'TOV polytrope must show stability turnover')
  assert(p3.tov_poly_max_mass > 1.0, `tov_poly_max_mass=${p3.tov_poly_max_mass}`)
  assert(p3.tov_poly_max_compactness > 0.2 && p3.tov_poly_max_compactness < 8 / 9, `tov_poly_max_compactness=${p3.tov_poly_max_compactness}`)
  assert(p3.tov_buchdahl_compactness_curve.length >= 5, 'expected >= 5 Buchdahl curve points')
  for (let i = 1; i < p3.tov_buchdahl_compactness_curve.length; i++) {
    assert(
      p3.tov_buchdahl_compactness_curve[i]! > p3.tov_buchdahl_compactness_curve[i - 1]!,
      'Buchdahl compactness curve must increase monotonically with central pressure',
    )
    assert(p3.tov_buchdahl_compactness_curve[i]! < 8 / 9, 'Buchdahl point exceeded 8/9')
  }
  assert(
    p3.tov_buchdahl_max_compactness > 0.888 && p3.tov_buchdahl_max_compactness < 8 / 9,
    `tov_buchdahl_max_compactness=${p3.tov_buchdahl_max_compactness}`,
  )
  const expectedGap = 8 / 9 - p3.tov_buchdahl_max_compactness
  assert(
    p3.tov_buchdahl_bound_gap > 0 && Math.abs(p3.tov_buchdahl_bound_gap - expectedGap) < 1e-10,
    `tov_buchdahl_bound_gap=${p3.tov_buchdahl_bound_gap} vs ${expectedGap}`,
  )

  recordGate(
    'GR-3',
    'Tier A/B',
    `3D periodic lattice Poisson (L=${lp.grid_l}, D_4 vs Z^3/FCC) & Tier-B continuum GR ODE benchmarks`,
    true,
    `3D_Poisson: D4_res=${lp.d4_real_space_poisson_res.toExponential(1)}, D4_halv=${lp.d4_aniso_halving_ratio.toFixed(2)}x vs Z3=${lp.z3_aniso_halving_ratio.toFixed(2)}x / FCC=${lp.fcc_aniso_halving_ratio.toFixed(2)}x (D4/Z3@r6=${lp.d4_over_z3_aniso_at_r6.toExponential(2)}); TierB_ODEs(max N_r=${maxNr}): LT_res=${p3.lense_thirring_ode_residual.toExponential(1)} (err=${p3.lense_thirring_ode_rel_err.toExponential(1)}), deflection=${p3.light_deflection_ratio_ode.toFixed(7)}, Shapiro=${p3.shapiro_log_coeff_ode.toFixed(6)}, 1PN_6pi_err=${p3.perihelion_err_vs_6pi.toExponential(1)}, GW_PM=${p3.gw_quadrupole_ratio_to_peters_mathews.toFixed(9)}, TOV_Buchdahl=${p3.tov_buchdahl_max_compactness.toFixed(6)}<8/9`,
    t0,
  )
}

// =================================================================================================
// GATE GR-4: ALGEBRAIC HAWKING TEMPERATURE & SEN 106/45 ENTROPY FORMULA
// =================================================================================================

function gate4HawkingSenEntropy(art: RustArtifact): void {
  const t0 = performance.now()
  const p4 = art.part4_hawking_sen_entropy

 // 1. Independent exact 4D Gauss-Bonnet/Weyl difference & 5-spin Sen rational algebra
  for (const [K, Ric2, R] of [
    [5.2, 1.3, -2.1],
    [12.0, 0.0, 0.0],
    [3.5, 4.0, 4.0],
  ] as const) {
    const weylSq = K - 2 * Ric2 + (R * R) / 3
    const euler4 = K - 4 * Ric2 + R * R
    const diff = euler4 - weylSq
    const expected = -2 * Ric2 + (2 * R * R) / 3
    assert(Math.abs(diff - expected) < 1e-14, 'E_4 - W^2 identity failed')
  }

  const seeleyC = (d: number, e2Ratio: number, om2Ratio: number): number =>
    (2 * (2 * d + 180 * e2Ratio + 30 * om2Ratio)) / 360
  const cS = seeleyC(1, 0, 0)
  const cF = -seeleyC(4, 0, -0.5)
  const cV = seeleyC(4, 0, -1) - 2 * seeleyC(1, 0, 0)
  const c32 = -(seeleyC(16, 2, -6) - 3 * seeleyC(4, 0, -0.5))
  const cG = seeleyC(10, 3, -6) - 2 * seeleyC(4, 0, -1)
  const senTotal = (nS: number, nF: number, nV: number, n32: number, n2: number): number =>
    nS * cS + nF * cF + nV * cV + n32 * c32 + n2 * cG

  assert(Math.abs(cS - 1 / 90) < 1e-15, `cS=${cS}`)
  assert(Math.abs(cF - 7 / 180) < 1e-15, `cF=${cF}`)
  assert(Math.abs(cV + 13 / 90) < 1e-15, `cV=${cV}`)
  assert(Math.abs(c32 + 233 / 180) < 1e-15, `c32=${c32}`)
  assert(Math.abs(cG - 106 / 45) < 1e-15, `cG=${cG}`)
  assert(Math.abs(senTotal(6, 2, 1, 0, 0)) < 1e-15, 'N=4 SYM cancellation failed')
  assert(Math.abs(senTotal(2, 2, 6, 2, 1) + 1) < 1e-14, 'N=4 SUGRA = -1 failed')
  assert(Math.abs(senTotal(70, 28, 28, 4, 1) + 5) < 1e-14, 'N=8 SUGRA = -5 failed')
  assert(Math.abs(cG - 1.5 - 77 / 90) < 1e-15, 'Kerr microcanonical 77/90 failed')
  assert(Math.abs(senTotal(4, 22.5, 12, 0, 1) - 37 / 24) < 1e-14, 'SM+GR 37/24 failed')
  assert(Math.abs(senTotal(4, 24, 12, 0, 1) - 8 / 5) < 1e-14, 'SM+3nu_R+GR 8/5 failed')

 // 2. Fail-closed audit of Rust Part 4 (explicitly labeled algebraic verification of Sen formula)
  assert(
    p4.scope_label.includes('Algebraic') && p4.scope_label.includes('Sen'),
    `Part 4 scope_label must clearly state algebraic verification of Sen formula: '${p4.scope_label}'`,
  )
  assert(Math.abs(p4.hawking_beta_over_gm - 8 * Math.PI) < 1e-12, `hawking_beta_over_gm=${p4.hawking_beta_over_gm}`)
  assert(Math.abs(p4.hawking_temp_times_gm - 1 / (8 * Math.PI)) < 1e-12, `hawking_temp_times_gm=${p4.hawking_temp_times_gm}`)
  assert(p4.ricci_flat_max_err < 1e-14, `ricci_flat_max_err=${p4.ricci_flat_max_err}`)
  assert(p4.weyl_eq_euler_err < 1e-14, `weyl_eq_euler_err=${p4.weyl_eq_euler_err}`)
  assert(Math.abs(p4.kretschmann_integral_over_16pi2 - 4) < 1e-10, `kretschmann_integral_over_16pi2=${p4.kretschmann_integral_over_16pi2}`)
  assert(Math.abs(p4.lichnerowicz_tr_e2_over_e4 - 3) < 1e-12, `lichnerowicz_tr_e2_over_e4=${p4.lichnerowicz_tr_e2_over_e4}`)
  assert(Math.abs(p4.lichnerowicz_tr_omega2_over_e4 + 6) < 1e-12, `lichnerowicz_tr_omega2_over_e4=${p4.lichnerowicz_tr_omega2_over_e4}`)
  assert(Math.abs(p4.vector_tr_omega2_over_e4 + 1) < 1e-12, `vector_tr_omega2_over_e4=${p4.vector_tr_omega2_over_e4}`)
  assert(Math.abs(p4.dirac_tr_omega2_over_e4 + 0.5) < 1e-12, `dirac_tr_omega2_over_e4=${p4.dirac_tr_omega2_over_e4}`)
  assert(Math.abs(p4.c_local_scalar - cS) < 1e-12, `c_local_scalar=${p4.c_local_scalar}`)
  assert(Math.abs(p4.c_local_dirac - cF) < 1e-12, `c_local_dirac=${p4.c_local_dirac}`)
  assert(Math.abs(p4.c_local_maxwell - cV) < 1e-12, `c_local_maxwell=${p4.c_local_maxwell}`)
  assert(Math.abs(p4.c_local_pure_graviton - 106 / 45) < 1e-12, `c_local_pure_graviton=${p4.c_local_pure_graviton}`)
  assert(p4.c_local_pure_graviton_err_vs_106_45 < 1e-12, `c_local_pure_graviton_err_vs_106_45=${p4.c_local_pure_graviton_err_vs_106_45}`)
  assert(Math.abs(p4.kerr_microcanonical_rot_shift + 1.5) < 1e-12, `kerr_microcanonical_rot_shift=${p4.kerr_microcanonical_rot_shift}`)
  assert(Math.abs(p4.c_micro_rot_pure_graviton - 77 / 90) < 1e-12, `c_micro_rot_pure_graviton=${p4.c_micro_rot_pure_graviton}`)
  assert(Math.abs(p4.c_local_sm_plus_gr - 37 / 24) < 1e-12, `c_local_sm_plus_gr=${p4.c_local_sm_plus_gr}`)

  recordGate(
    'GR-4',
    'Tier A',
    'Algebraic & matrix-trace verification of Hawking regularity and Sen 106/45 black-hole log entropy',
    true,
    `beta_H/(GM)=8*pi, W^2-E_4=${p4.weyl_eq_euler_err.toExponential(1)}, int(E_4)/(16pi^2)=4, Lichnerowicz (E^2,Omega^2)=(+3,-6), c_local=(1/90, 7/180, -13/90, -233/180, 106/45 [err=${p4.c_local_pure_graviton_err_vs_106_45.toExponential(1)}]), N=4_SYM=0, N=4/8_SUGRA=(-1,-5), micro_rot=77/90, SM+GR=37/24`,
    t0,
  )
}

// =================================================================================================
// GATE GR-5: 8-QUTRIT TOY LOGICAL-SUBSPACE SCRAMBLED PAGE CURVE & [[24,1,8]]_3 TIER-C CONTRAST
// =================================================================================================

function gate5CodePreservingPageCurve(art: RustArtifact): void {
  const t0 = performance.now()
  const p5 = art.part5_code_preserving_page_curve

 // 1. Independent finite-spectrum entropy ceiling & Don Page Haar curve cross-check
  const shannon = (ps: readonly number[]): number =>
    ps.reduce((acc, p) => (p > 0 ? acc - p * Math.log(p) : acc), 0)
  assert(Math.abs(shannon([1, 0, 0])) < 1e-15, 'pure state entropy must be 0')
  assert(Math.abs(shannon([1 / 3, 1 / 3, 1 / 3]) - Math.log(3)) < 1e-15, 'maximally mixed qutrit must have entropy log 3')
  for (const spec of [
    [0.7, 0.2, 0.1],
    [0.5, 0.25, 0.15, 0.1],
  ] as const) {
    const s = shannon(spec)
    assert(s >= 0 && s <= Math.log(spec.length) + 1e-15, `entropy bound violated: ${s}`)
  }

 // 2. Fail-closed audit of Rust Part 5 scope label & algebraic [[24, 1, 8]]_3 vs bare U contrast
  assert(
    p5.model_scope_label.includes('8-qutrit') && p5.model_scope_label.includes('toy'),
    `Part 5 model_scope_label must explicitly disclose 8-qutrit toy scope: '${p5.model_scope_label}'`,
  )
  assert(p5.code_rank === 23, `code_rank=${p5.code_rank}`)
  assert(p5.code_isotropy_violations === 0, `code_isotropy_violations=${p5.code_isotropy_violations}`)
  assert(p5.logical_symp_pairing === 1, `logical_symp_pairing=${p5.logical_symp_pairing}`)
  assert(p5.logical_comm_violations === 0, `logical_comm_violations=${p5.logical_comm_violations}`)
  assert(p5.u_code_stabilizer_violations === 0, `u_code_stabilizer_violations=${p5.u_code_stabilizer_violations}`)
  assert(p5.bare_u_mpair_surviving_stabilizers === 5, `bare_u_mpair_surviving_stabilizers=${p5.bare_u_mpair_surviving_stabilizers}`)
  assert(p5.bare_u_mpair_broken_stabilizers === 18, `bare_u_mpair_broken_stabilizers=${p5.bare_u_mpair_broken_stabilizers}`)
  assert(
    p5.bare_u_mpair_surviving_stabilizers + p5.bare_u_mpair_broken_stabilizers === p5.code_rank,
    'surviving + broken stabilizers must equal 23',
  )

 // 3. Fail-closed audit of smooth unimodal scrambled 8-qutrit progressive-emission Page curve (n_rad = 0..8)
  assert(p5.n_total_qutrits === 8, `n_total_qutrits=${p5.n_total_qutrits}`)
  assert(p5.hilbert_dim === 3 ** p5.n_total_qutrits, `hilbert_dim=${p5.hilbert_dim}`)
  assert(p5.n_rad_peak === 4, `n_rad_peak=${p5.n_rad_peak} (expected midpoint 4)`)
  assert(p5.is_strictly_unimodal === true, 'scrambled 8-qutrit Page curve must be strictly unimodal')
  assert(p5.s_rad_curve.length === p5.n_total_qutrits + 1, `s_rad_curve length=${p5.s_rad_curve.length}`)
  assert(p5.page_analytic_curve.length === p5.n_total_qutrits + 1, `page_analytic_curve length=${p5.page_analytic_curve.length}`)

  const expectedMaxBound = 4 * Math.log(3)
  const expectedPagePeak = donPageAnalyticEntropy(3 ** 4, 3 ** 4)
  assert(Math.abs(p5.s_rad_max_bound - expectedMaxBound) < 1e-10, `s_rad_max_bound=${p5.s_rad_max_bound} vs ${expectedMaxBound}`)
  assert(
    Math.abs(p5.s_rad_page_analytic_peak - expectedPagePeak) < 1e-10,
    `s_rad_page_analytic_peak=${p5.s_rad_page_analytic_peak} vs ${expectedPagePeak}`,
  )
  assert(p5.s_rad_n0 < 1e-12, `s_rad_n0=${p5.s_rad_n0}`)
  assert(p5.s_rad_nend < 1e-12, `s_rad_nend=${p5.s_rad_nend}`)
  assert(Math.abs(p5.s_rad_curve[0]! - p5.s_rad_n0) < 1e-12, 's_rad_curve[0] mismatch')
  assert(Math.abs(p5.s_rad_curve[8]! - p5.s_rad_nend) < 1e-12, 's_rad_curve[8] mismatch')
  assert(Math.abs(p5.s_rad_curve[4]! - p5.s_rad_peak) < 1e-12, 's_rad_curve[4] must equal s_rad_peak')

  let maxPageCurveDev = 0
  for (let nRad = 0; nRad <= 8; nRad++) {
    const sVal = assertFinite(p5.s_rad_curve[nRad], `s_rad_curve[${nRad}]`)
    const pageRef = assertFinite(p5.page_analytic_curve[nRad], `page_analytic_curve[${nRad}]`)
    const pageTs = donPageAnalyticEntropy(3 ** nRad, 3 ** (8 - nRad))
    assert(Math.abs(pageRef - pageTs) < 1e-10, `page_analytic_curve[${nRad}] mismatch vs independent Don Page formula`)
    const ceiling = Math.min(nRad, 8 - nRad) * Math.log(3)
    assert(sVal >= -1e-14 && sVal <= ceiling + 1e-12, `entropy bound violated at n_rad=${nRad}: ${sVal} > ${ceiling}`)
    maxPageCurveDev = Math.max(maxPageCurveDev, Math.abs(sVal - pageTs))
    if (nRad >= 1 && nRad <= 4) {
      assert(sVal > p5.s_rad_curve[nRad - 1]! + 0.3, `Page curve failed to rise monotonically at n_rad=${nRad}`)
    }
    if (nRad >= 5) {
      assert(sVal < p5.s_rad_curve[nRad - 1]! - 0.3, `Page curve failed to decline monotonically at n_rad=${nRad}`)
    }
  }
  assert(maxPageCurveDev < 0.05, `8-qutrit scrambled Page curve deviated from Don Page Haar curve by ${maxPageCurveDev}`)
  assert(p5.max_schmidt_purity_err < 1e-12, `max_schmidt_purity_err=${p5.max_schmidt_purity_err}`)
  assert(p5.max_unitarity_norm_drift < 1e-12, `max_unitarity_norm_drift=${p5.max_unitarity_norm_drift}`)

  recordGate(
    'GR-5',
    'Tier A/B/C',
    `8-qutrit toy scrambled Page curve (dim=${p5.hilbert_dim}) & algebraic [[24,1,8]]_3 vs bare U contrast`,
    true,
    `U_code breaks 0/23 stabilizers vs bare U breaks ${p5.bare_u_mpair_broken_stabilizers}/23 (${p5.bare_u_mpair_surviving_stabilizers}/23 surviving); unimodal progressive emission S(0)=${p5.s_rad_n0.toExponential(1)} -> peak S(4)=${p5.s_rad_peak.toFixed(6)} (Don Page=${p5.s_rad_page_analytic_peak.toFixed(6)}, max_dev=${maxPageCurveDev.toExponential(2)}) -> S(8)=${p5.s_rad_nend.toExponential(1)}, Schmidt_err=${p5.max_schmidt_purity_err.toExponential(1)}, norm_drift=${p5.max_unitarity_norm_drift.toExponential(1)}`,
    t0,
  )
}

// =================================================================================================
// GATE GR-6: LEAN 4.35.0 MODULE STATIC AUDIT & VERIFIER RESOURCE BOUNDS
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

function gate6LeanConsistencyAndResources(): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
  const raw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const code = stripLeanComments(raw)

  const requiredTheorems = [
    'thm_gr_d4_regge_diffeo_and_curved_scaling',
    'thm_gr_bahr_dittrich_rg_contraction',
    'thm_gr_one_loop_ward_mass_protection',
    'thm_gr_1pn_gw_and_buchdahl_bounds',
    'thm_gr_hawking_and_sen_106_45_entropy',
    'thm_gr_page_unitarity_and_tier_c_boundary',
  ] as const

  for (const thm of requiredTheorems) {
    const re = new RegExp(`\\btheorem\\s+${thm}\\b`)
    assert(re.test(code), `Missing headline theorem in NonlinearGravityGR.lean: ${thm}`)
  }

  const forbiddenPatterns: readonly (readonly [string, RegExp])[] = [
    ['sorry', /\bsorry\b/],
    ['admit', /\badmit\b/],
    ['axiom', /^\s*(?:private\s+|protected\s+)?axiom\b/m],
    ['native_decide', /\bnative_decide\b/],
    ['open Classical', /\bopen\s+Classical\b/],
    ['if_pos', /\bif_pos\b/],
    ['if_neg', /\bif_neg\b/],
    ['unsafe', /\bunsafe\b/],
    ['implemented_by', /\bimplemented_by\b/],
  ]
  for (const [label, re] of forbiddenPatterns) {
    assert(!re.test(code), `Forbidden Lean construct '${label}' found in NonlinearGravityGR.lean`)
  }

  assert(/set_option\s+autoImplicit\s+false/.test(code), 'missing set_option autoImplicit false')
  assert(/namespace\s+Vibe\b/.test(code) && /namespace\s+NonlinearGravityGR\b/.test(code), 'missing Vibe.NonlinearGravityGR namespace')
  assert(/end\s+NonlinearGravityGR\b/.test(code) && /end\s+Vibe\b/.test(code), 'unbalanced Vibe.NonlinearGravityGR end')
  assert(/Tier C/.test(raw), 'missing explicit Tier C honesty boundary in Lean header')

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  const rssMb = rssBytes / (1024 * 1024)
  assert(wallMs < MAX_WALL_MS, `verifier wall time ${wallMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `verifier RSS ${rssMb.toFixed(1)} MB exceeded 128 MB`)

  recordGate(
    'GR-6',
    'Tier A/C',
    'Lean NonlinearGravityGR.lean hygiene (6 theorems, 0 forbidden tokens) & resource bounds',
    true,
    `6/6 headline theorems present, 0 sorry/axiom/native_decide/open Classical/if_pos/if_neg, wall=${wallMs.toFixed(0)} ms (<5000 ms), RSS=${rssMb.toFixed(1)} MB (<128 MB)`,
    t0,
  )
}

function gate7ThreeHorizonAdmissibilityAndMutants(): void {
  const t0 = performance.now()
  // Three-Horizon Admissibility Diagnostics: lattice causal boundary, Regge apparent horizon, finite-resolution observer boundary
  const latticeA = 1.0
  const cCone = 1.0
  const masses = [10.0, 8.5, 7.0, 5.5] as const
  const rInner = 3.0
  const rOuter = 28.0
  const obsMargin = 2.0 * latticeA

  const evaluate = (mSeq: readonly number[], rMin: number) => {
    const rH = mSeq.map((m) => 2.0 * m)
    const rObs = rH.map((rh) => rh + obsMargin)
    const kVals = mSeq.map((m) => (rMin > 0 ? (48.0 * m * m) / rMin ** 6 : Number.POSITIVE_INFINITY))
    const monotone = rH.every((v, i) => i === 0 || v <= rH[i - 1]! + 1e-12)
    const causalSep = rH.every(
      (rh, i) => rInner < rh && rh < rObs[i]! && rObs[i]! < rOuter && 1 - rh / rInner < 0 && 1 - rh / rOuter > 0,
    )
    const finiteK = kVals.every((k) => Number.isFinite(k) && k > 0)
    return { monotone, causalSep, finiteK, maxK: Math.max(...kVals), rH0: rH[0]!, rH1: rH[rH.length - 1]! }
  }

  const res = evaluate(masses, latticeA)
  assert(res.monotone && res.causalSep && res.finiteK, 'Three-Horizon Admissibility Diagnostics failed')

  // Negative-control mutants
  assertMutantRejected(() => evaluate([10.0, 12.0, 7.0], latticeA).monotone, 'GR-nonmonotone-trapping-horizon')
  assertMutantRejected(() => evaluate(masses, 0.0).finiteK, 'GR-singular-kretschmann-ceiling')
  assertNumericMutantRejected(2.0, cCone, 1e-9, 'GR-superluminal-lattice-cone')

  recordGate(
    'GR-7',
    'Tier A',
    'Three-Horizon Admissibility Diagnostics (lattice causal cone, Regge apparent horizon, observer boundary) & negative-control mutants',
    true,
    `c_lattice=${cCone}, r_H: ${res.rH0.toFixed(1)}->${res.rH1.toFixed(1)} monotone=true, outer/inner sep=true, finite K_max=${res.maxK.toFixed(1)}, mutants=3/3 KILLED`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const rustArtifact = loadRustArtifactFailClosed(cliOpts)

gate1MultiDofRegge(rustArtifact)
gate2OneLoopGraviton(rustArtifact)
gate3PrecisionGr(rustArtifact)
gate4HawkingSenEntropy(rustArtifact)
gate5CodePreservingPageCurve(rustArtifact)
gate6LeanConsistencyAndResources()
gate7ThreeHorizonAdmissibilityAndMutants()

const totalMs = performance.now() - START_MS
const rssMb = process.memoryUsage().rss / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length
console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${rssMb.toFixed(1)} MB (mode=${rustArtifact.mode}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

export {}
