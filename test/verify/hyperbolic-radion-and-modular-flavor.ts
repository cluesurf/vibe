// =================================================================================================
// DISCRETE {3,4,3,4} HYPERBOLIC RADION STABILIZATION & 2T / A_4 / S_4 MODULAR FLAVOR VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins + local code/physics/* + code/verify/mutant.ts, zero external
// packages), strictly deterministic (zero RNG), strict TypeScript clean (--strict
// --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters), zero cwd dependence
// (import.meta.url), fast (< 5 s, < 256 MB RSS), fail-closed (hard assert() on every gate),
// supporting full + `--allow-smoke` modes, ending with `export {}`.
//
// Mirrors the five Lean 4.35.0 public headline theorems in
// `code/proof/Vibe/HyperbolicRadionAndModularFlavor.lean`:
//   1. `Vibe.HyperbolicRadionAndModularFlavor.thm_hrmf_discrete_casimir_tridiagonal_monotone_runaway`
//   2. `Vibe.HyperbolicRadionAndModularFlavor.thm_hrmf_discrete_gw_action_and_negative_controls`
//   3. `Vibe.HyperbolicRadionAndModularFlavor.thm_hrmf_gw_stabilization_optimum_and_naturalness`
//   4. `Vibe.HyperbolicRadionAndModularFlavor.thm_hrmf_a4_fixed_point_tau_i_obstructions`
//   5. `Vibe.HyperbolicRadionAndModularFlavor.thm_hrmf_a4_fixed_point_tau_omega_and_dof_identifiability`
//
// Five Fail-Closed Gates:
//   - HRMF-1: Part 1 Discrete {3,4,3,4} Casimir + Goldberger-Wise Grid, k=19 Locus, Discretization
//             Convergence & Negative Controls (independent TS <-> Rust parity < 1e-9).
//   - HRMF-2: Part 2 Exact Dedekind eta + 2T / A_4 / S_4 Modular Covariance (weights 1, 2, 4, 6)
//             at tau = i, omega, generic & near-cusp (< 1e-12 covariance, < 1e-9 TS <-> Rust).
//   - HRMF-3: Part 2 PMNS/CKM Texture Fixed-Point Obstructions, Explicit DOF Counting, Departures,
//             and Negative Controls (scrambled triplet, over-parameterized DOF <= 0, Kähler Tier C).
//   - HRMF-4: Zero-Dependency Rust Crate Integrity, Smoke/Full Consistency & Lean 4.35.0 Grade-A
//             Static Audit (exact 5 public thm_hrmf_* headlines, 0 banned tokens, Scope/Does not prove).
//   - HRMF-5: 10/10 Live Perturbed-Computation Negative-Control Mutants Killed via runMutantSuite.
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  CASIMIR_SPECIES,
  C_I,
  ETA_0,
  K_EW_CANONICAL,
  LAMBDA_R,
  M_PL_RED_GEV,
  OMEGA,
  SQRT2,
  SQRT3,
  auditModularPoint,
  c64,
  cAdd,
  cMul,
  cNeg,
  cScale,
  casimirWarped4d,
  computeCombinedCasimir4d,
  cuspShellCounts,
  evalDiscreteGw,
  evalKahlerAmbiguityShift,
  evalL1WeinbergAt,
  evalQuarkCkmAt,
  evalSubshellFvGwBracket,
  findK19BracketForFixedEps,
  findK19BracketForFixedRatio,
  findKMin,
  gwNaturalnessSensitivities,
  gwXStarContinuous,
  mobiusS,
  mobiusT,
  modular2tY1Doublet,
  modularA4Y2,
  rhoA4S,
  rhoA4T,
  tridiagSlabLogDet,
  vec3MaxErr,
} from '../../code/physics/hyperbolic-radion-and-modular-flavor'
import {
  type MutantCase,
  assertMutantRejected,
  runMutantSuite,
} from '../../code/verify/mutant'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')

const RUST_DIR = resolve(REPO_ROOT, 'code/compute/physics/hyperbolic-radion-flavor-rust')
const RUST_CARGO_PATH = resolve(RUST_DIR, 'Cargo.toml')
const RUST_MAIN_PATH = resolve(RUST_DIR, 'src/main.rs')
const RESULTS_FULL_PATH = resolve(RUST_DIR, 'results-full.json')
const RESULTS_SMOKE_PATH = resolve(RUST_DIR, 'results-smoke.json')
const LEAN_MODULE_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/HyperbolicRadionAndModularFlavor.lean')
const DOSSIER_PATH = resolve(REPO_ROOT, 'note/hyperbolic-radion-and-modular-flavor.md')

const START_MS = performance.now()
const MAX_WALL_MS = 5_000
const MAX_RSS_BYTES = 256 * 1024 * 1024
const ALLOW_SMOKE = process.argv.includes('--allow-smoke')

interface GateRecord {
  readonly id: string
  readonly tier: string
  readonly title: string
  readonly detail: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${msg}`)
  }
}

function assertRelClose(actual: number, expected: number, tol: number, label: string): void {
  assert(
    Number.isFinite(actual) && Number.isFinite(expected),
    `${label}: non-finite actual=${actual}, expected=${expected}`,
  )
  const scale = Math.max(Math.abs(expected), Math.abs(actual), 1e-12)
  const err = Math.abs(actual - expected)
  assert(
    err <= tol * scale || err <= tol,
    `${label}: got ${actual}, expected ${expected} (absErr=${err.toExponential(3)}, tol=${tol.toExponential(3)})`,
  )
}

function assertAllFinite(val: unknown, path: string): void {
  if (typeof val === 'number') {
    assert(Number.isFinite(val), `Non-finite number at ${path}: ${String(val)}`)
    return
  }
  if (Array.isArray(val)) {
    for (let i = 0; i < val.length; i += 1) {
      assertAllFinite(val[i], `${path}[${i}]`)
    }
    return
  }
  if (val !== null && typeof val === 'object') {
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      assertAllFinite(v, `${path}.${k}`)
    }
  }
}

function recordGate(
  id: string,
  tier: string,
  title: string,
  detail: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, title, detail, ms })
  console.log(`[PASS] ${id} (${tier}, ${ms.toFixed(1)} ms): ${title}`)
  console.log(`       ${detail}`)
}

// =================================================================================================
// RUST JSON SCHEMA TYPES
// =================================================================================================

interface CasimirSpeciesRow {
  readonly name: string
  readonly spin: string
  readonly nu_eff: number
  readonly dof: number
  readonly fermion_sign: number
  readonly max_analytic_det_parity_err: number
  readonly v_raw_k1: number
  readonly v_raw_k19: number
  readonly v_raw_k30: number
  readonly density_per_shell_k1: number
  readonly density_per_shell_k19: number
  readonly density_per_shell_k30: number
  readonly v_ren_k1: number
  readonly v_ren_k19: number
  readonly v_ren_k30: number
  readonly v_warped_4d_k1: number
  readonly v_warped_4d_k19: number
  readonly v_warped_4d_k30: number
  readonly ren_strictly_monotone: boolean
  readonly warped_4d_strictly_monotone: boolean
  readonly density_strictly_monotone: boolean
  readonly has_interior_minimum: boolean
  readonly runaway_direction: string
}

interface GwGridRow {
  readonly eps_phi: number
  readonly m_phi: number
  readonly v0_over_vk: number
  readonly x_star_cont: number
  readonly k_star_gw: number
  readonly k_star_tot: number
  readonly is_interior_gw: boolean
  readonly is_interior_tot: boolean
  readonly v_gw_min: number
  readonly v_tot_min: number
  readonly curvature_gw: number
  readonly curvature_tot: number
  readonly sens_eps: number
  readonly sens_ratio: number
  readonly max_bvp_residual: number
  readonly max_closed_form_rel_err: number
  readonly lambda_ir_gev: number
}

interface GwK19LocusRow {
  readonly label: string
  readonly fixed_param: string
  readonly fixed_value: number
  readonly solved_param: string
  readonly bracket_lo: number
  readonly bracket_hi: number
  readonly midpoint: number
  readonly k_star_gw_at_mid: number
  readonly k_star_tot_at_mid: number
  readonly curvature_gw_at_mid: number
  readonly curvature_tot_at_mid: number
  readonly sens_eps_at_mid: number
  readonly sens_ratio_at_mid: number
}

interface CovPointRow {
  readonly label: string
  readonly tau_re: number
  readonly tau_im: number
  readonly eta_s_err: number
  readonly eta_t_err: number
  readonly y2_s_err: number
  readonly y2_t_err: number
  readonly y2_alg_rel_err: number
  readonly y1_2t_s_err: number
  readonly y1_2t_t_err: number
  readonly veronese_2t_to_a4_err: number
  readonly y4_3_s_err: number
  readonly y4_3_t_err: number
  readonly y6_3_1_s_err: number
  readonly y6_3_2_s_err: number
  readonly s4_2_s_err: number
  readonly s4_2_t_err: number
  readonly s4_3p_s_err: number
  readonly s4_3p_t_err: number
  readonly y1_re: number
  readonly y1_im: number
  readonly y2_re: number
  readonly y2_im: number
  readonly y3_re: number
  readonly y3_im: number
  readonly y4_1_abs: number
  readonly y6_1_abs: number
}

interface TextureAuditRow {
  readonly texture_id: string
  readonly regime: string
  readonly tau_re: number
  readonly tau_im: number
  readonly delta_tau_abs: number
  readonly q_abs: number
  readonly n_params: number
  readonly n_obs: number
  readonly n_dof: number
  readonly predictive: boolean
  readonly me_det_abs: number
  readonly me_min_over_max: number
  readonly mnu_masses_norm: readonly [number, number, number]
  readonly r_nu_21_over_31: number
  readonly commutator_he_hnu_frob: number
  readonly s12_sq: number
  readonly s23_sq: number
  readonly s13_sq: number
  readonly j_cp: number
  readonly ckm_vus: number
  readonly ckm_vcb: number
  readonly ckm_vub: number
  readonly ckm_jcp: number
  readonly structural_status: string
}

interface RustResultsJson {
  readonly mode: string
  readonly wall_ms: number
  readonly constants: {
    readonly lambda_r: number
    readonly eta_0: number
    readonly m_pl_red_gev: number
    readonly k_ew_canonical: number
    readonly lambda_ir_k19_gev: number
    readonly cusp_shell_n1: number
    readonly cusp_shell_n4: number
    readonly cusp_shell_n19: number
  }
  readonly part1_radion: {
    readonly casimir_species: readonly CasimirSpeciesRow[]
    readonly combined_casimir: {
      readonly v_warped_4d_k1: number
      readonly v_warped_4d_k19: number
      readonly v_warped_4d_k30: number
      readonly has_interior_minimum: boolean
      readonly runaway_direction: string
    }
    readonly subshell_discretization_convergence_k19: {
      readonly exact_transfer_matched: number
      readonly fv_m1_coarse: number
      readonly fv_m4: number
      readonly fv_m16: number
      readonly fv_m64: number
    }
    readonly gw_grid_summary: {
      readonly total_points: number
      readonly interior_minima_gw: number
      readonly interior_minima_tot: number
      readonly max_bvp_residual: number
      readonly max_closed_form_rel_err: number
      readonly zero_free_param_k19: boolean
      readonly candor_verdict: string
    }
    readonly gw_grid: readonly GwGridRow[]
    readonly k19_locus: readonly GwK19LocusRow[]
    readonly negative_controls: {
      readonly massless_m_phi_0_runaway: {
        readonly v_k1: number
        readonly v_k19: number
        readonly v_k30: number
        readonly strictly_decreasing: boolean
        readonly all_positive: boolean
      }
      readonly equal_boundaries_vk_eq_v0: {
        readonly massless_max_abs_v: number
        readonly massive_eps005_v_k1: number
        readonly massive_eps005_v_k19: number
        readonly massive_eps005_k_star: number
        readonly massive_eps005_has_interior_minimum: boolean
      }
      readonly pure_casimir_runaway: {
        readonly combined_has_interior_minimum: boolean
        readonly all_species_monotone: boolean
      }
    }
  }
  readonly part2_modular_flavor: {
    readonly covariance_audit: readonly CovPointRow[]
    readonly texture_audits: readonly TextureAuditRow[]
    readonly negative_controls: {
      readonly scrambled_triplet_representation: {
        readonly s_covariance_err: number
        readonly t_covariance_err: number
        readonly covariance_broken: boolean
      }
      readonly overparameterized_quark_w2_w4: {
        readonly n_params: number
        readonly n_obs: number
        readonly n_dof: number
        readonly flagged_non_predictive: boolean
      }
      readonly kahler_potential_ambiguity_tier_c: {
        readonly c_kahler_perturbation: number
        readonly delta_s12_sq: number
        readonly delta_s23_sq: number
        readonly delta_s13_sq: number
        readonly epistemic_tier: string
      }
    }
  }
}

// =================================================================================================
// GATE 1: PART 1 DISCRETE {3,4,3,4} CASIMIR + GOLDBERGER-WISE RADION STABILIZATION
// =================================================================================================

function gate1RadionStabilization(data: RustResultsJson): void {
  const t0 = performance.now()
  assertRelClose(data.constants.lambda_r, LAMBDA_R, 1e-12, 'lambda_r')
  assertRelClose(data.constants.eta_0, ETA_0, 1e-12, 'eta_0')
  assert(data.constants.k_ew_canonical === K_EW_CANONICAL, 'k_ew_canonical must be 19')
  const lamIr19 = M_PL_RED_GEV * Math.pow(LAMBDA_R, -19)
  assertRelClose(data.constants.lambda_ir_k19_gev, lamIr19, 1e-12, 'lambda_ir_k19_gev')

  const cusp = cuspShellCounts(30)
  assertRelClose(data.constants.cusp_shell_n1, cusp[1]!, 1e-12, 'cusp_shell_n1')
  assertRelClose(data.constants.cusp_shell_n4, cusp[4]!, 1e-12, 'cusp_shell_n4')
  assertRelClose(data.constants.cusp_shell_n19, cusp[19]!, 1e-12, 'cusp_shell_n19')

  // Casimir species parity + monotonicity
  const p1 = data.part1_radion
  assert(p1.casimir_species.length === 3, 'Expected 3 Casimir species')
  for (let i = 0; i < 3; i += 1) {
    const row = p1.casimir_species[i]!
    const spec = CASIMIR_SPECIES[i]!
    assert(row.name === spec.name, `Casimir species name mismatch: ${row.name}`)
    assert(row.max_analytic_det_parity_err < 1e-12, `Casimir det parity err too high`)
    assert(row.ren_strictly_monotone && row.warped_4d_strictly_monotone && row.density_strictly_monotone, `Casimir ${row.name} must be strictly monotone`)
    assert(!row.has_interior_minimum, `Casimir ${row.name} must have zero interior minimum`)

    const d1 = tridiagSlabLogDet(1, ETA_0, spec.nuEff)
    const d19 = tridiagSlabLogDet(19, ETA_0, spec.nuEff)
    const d30 = tridiagSlabLogDet(30, ETA_0, spec.nuEff)
    assertRelClose(row.v_raw_k1, 0.5 * spec.fermionSign * spec.dof * d1.logDet, 1e-11, `${row.name}.v_raw_k1`)
    assertRelClose(row.v_raw_k19, 0.5 * spec.fermionSign * spec.dof * d19.logDet, 1e-11, `${row.name}.v_raw_k19`)
    assertRelClose(row.v_raw_k30, 0.5 * spec.fermionSign * spec.dof * d30.logDet, 1e-11, `${row.name}.v_raw_k30`)
    assertRelClose(row.v_ren_k1, spec.fermionSign * spec.dof * d1.vRenUnit, 1e-11, `${row.name}.v_ren_k1`)
    assertRelClose(row.v_warped_4d_k19, casimirWarped4d(19, ETA_0, spec), 1e-11, `${row.name}.v_warped_4d_k19`)
  }
  const combined4d = computeCombinedCasimir4d(ETA_0, 30)
  assertRelClose(p1.combined_casimir.v_warped_4d_k1, combined4d[0]!, 1e-11, 'combined_casimir.k1')
  assertRelClose(p1.combined_casimir.v_warped_4d_k19, combined4d[18]!, 1e-11, 'combined_casimir.k19')
  assert(!p1.combined_casimir.has_interior_minimum, 'Combined Casimir must have zero interior minimum')

  // Sub-shell FV discretization convergence parity
  const conv = p1.subshell_discretization_convergence_k19
  assertRelClose(conv.exact_transfer_matched, evalDiscreteGw(19, ETA_0, 0.05, 5.85, 1.0).vIrBracket, 1e-11, 'fv_exact')
  assertRelClose(conv.fv_m1_coarse, evalSubshellFvGwBracket(19, ETA_0, 0.05, 5.85, 1.0, 1), 1e-10, 'fv_m1')
  assertRelClose(conv.fv_m16, evalSubshellFvGwBracket(19, ETA_0, 0.05, 5.85, 1.0, 16), 1e-10, 'fv_m16')
  assertRelClose(conv.fv_m64, evalSubshellFvGwBracket(19, ETA_0, 0.05, 5.85, 1.0, 64), 1e-10, 'fv_m64')
  assert(
    Math.abs(conv.fv_m64 - conv.exact_transfer_matched) <
      Math.abs(conv.fv_m16 - conv.exact_transfer_matched) &&
      Math.abs(conv.fv_m16 - conv.exact_transfer_matched) <
        Math.abs(conv.fv_m1_coarse - conv.exact_transfer_matched),
    'Sub-shell FV must converge monotonically to exact transfer-matched GW',
  )

  // Full GW grid independent TS <-> Rust parity
  const expectedGridCount = data.mode === 'smoke' ? 9 : 30
  assert(p1.gw_grid.length === expectedGridCount, `Expected ${expectedGridCount} GW grid rows, got ${p1.gw_grid.length}`)
  assert(p1.gw_grid_summary.zero_free_param_k19 === false, 'Candor lock: zero_free_param_k19 must be false')
  assert(p1.gw_grid_summary.max_bvp_residual < 1e-13, `Max BVP residual too high: ${p1.gw_grid_summary.max_bvp_residual}`)
  assert(p1.gw_grid_summary.max_closed_form_rel_err < 1e-12, `Max closed-form rel err too high`)

  for (const row of p1.gw_grid) {
    const vGw: number[] = []
    const vTot: number[] = []
    for (let k = 1; k <= 30; k += 1) {
      const g = evalDiscreteGw(k, ETA_0, row.eps_phi, row.v0_over_vk, 1.0).deltaVGw
      vGw.push(g)
      vTot.push(g + combined4d[k - 1]!)
    }
    const minGw = findKMin(vGw)
    const minTot = findKMin(vTot)
    assert(row.k_star_gw === minGw.kStar, `GW k* mismatch at eps=${row.eps_phi}, R=${row.v0_over_vk}`)
    assert(row.k_star_tot === minTot.kStar, `Tot k* mismatch at eps=${row.eps_phi}, R=${row.v0_over_vk}`)
    assert(row.is_interior_gw === minGw.isInterior, 'GW interior flag mismatch')
    assertRelClose(row.v_gw_min, minGw.vMin, 1e-10, `v_gw_min(${row.eps_phi},${row.v0_over_vk})`)
    assertRelClose(row.curvature_gw, minGw.curvature, 1e-9, `curv_gw(${row.eps_phi},${row.v0_over_vk})`)
    assertRelClose(row.x_star_cont, gwXStarContinuous(ETA_0, row.eps_phi, row.v0_over_vk), 1e-11, 'x_star_cont')
    const sens = gwNaturalnessSensitivities(ETA_0, row.eps_phi, row.v0_over_vk)
    assertRelClose(row.sens_eps, sens.sensEps, 1e-9, 'sens_eps')
    assertRelClose(row.sens_ratio, sens.sensRatio, 1e-11, 'sens_ratio')
    if (row.is_interior_gw) {
      assert(row.curvature_gw > 0, `Interior GW minimum must have positive curvature`)
    }
  }

  // Exact k* = 19 locus brackets parity
  assert(p1.k19_locus.length === 4, 'Expected 4 k=19 locus rows')
  const brEps = findK19BracketForFixedEps(ETA_0, 0.05)
  assertRelClose(p1.k19_locus[0]!.bracket_lo, brEps.lo, 1e-10, 'k19_locus[0].lo')
  assertRelClose(p1.k19_locus[0]!.bracket_hi, brEps.hi, 1e-10, 'k19_locus[0].hi')
  const brR5 = findK19BracketForFixedRatio(ETA_0, 5.0)
  assertRelClose(p1.k19_locus[2]!.bracket_lo, brR5.lo, 1e-10, 'k19_locus[2].lo')
  assertRelClose(p1.k19_locus[2]!.bracket_hi, brR5.hi, 1e-10, 'k19_locus[2].hi')
  for (const row of p1.k19_locus) {
    assert(row.k_star_gw_at_mid === 19 && row.k_star_tot_at_mid === 19, `Locus ${row.label} must stabilize at k*=19`)
    assert(row.curvature_gw_at_mid > 0 && row.curvature_tot_at_mid > 0, `Locus ${row.label} must have positive radion curvature`)
    assert(row.sens_eps_at_mid > 0.5 && row.sens_eps_at_mid < 2.0, `Locus ${row.label} sens_eps must be O(1)`)
    assert(row.sens_ratio_at_mid > 0.2 && row.sens_ratio_at_mid < 2.0, `Locus ${row.label} sens_ratio must be O(1)`)
  }

  // Part 1 negative controls
  const nc = p1.negative_controls
  assert(nc.massless_m_phi_0_runaway.strictly_decreasing && nc.massless_m_phi_0_runaway.all_positive, 'Massless GW must run away positively')
  assert(nc.equal_boundaries_vk_eq_v0.massless_max_abs_v < 1e-15, 'Equal boundary massless GW must vanish identically')
  assert(
    nc.equal_boundaries_vk_eq_v0.massive_eps005_k_star === 1 &&
      !nc.equal_boundaries_vk_eq_v0.massive_eps005_has_interior_minimum,
    'Equal boundary massive GW must collapse to boundary k*=1 with no interior minimum',
  )
  assert(!nc.pure_casimir_runaway.combined_has_interior_minimum && nc.pure_casimir_runaway.all_species_monotone, 'Pure Casimir negative control failed')

  recordGate(
    'HRMF-1',
    'Tier A/B',
    'Discrete {3,4,3,4} Casimir + Goldberger-Wise Bulk-Radion Stabilization & Negative Controls',
    `${p1.gw_grid.length} grid points (${p1.gw_grid_summary.interior_minima_gw} interior minima), 4/4 k*=19 locus brackets verified (eps=0.05 -> v0/vk in [${brEps.lo.toFixed(4)}, ${brEps.hi.toFixed(4)}]; v0/vk=5 -> eps in [${brR5.lo.toFixed(5)}, ${brR5.hi.toFixed(5)}]), pure Casimir & m_Phi=0 & vk=v0 controls confirmed, < 1e-9 TS<->Rust parity`,
    t0,
  )
}

// =================================================================================================
// GATE 2: PART 2 EXACT DEDEKIND ETA & 2T / A_4 / S_4 MODULAR COVARIANCE
// =================================================================================================

function gate2ModularCovariance(data: RustResultsJson): void {
  const t0 = performance.now()
  const rows = data.part2_modular_flavor.covariance_audit
  const minRows = data.mode === 'smoke' ? 3 : 6
  assert(rows.length === minRows, `Expected ${minRows} modular covariance rows, got ${rows.length}`)

  let maxCovErr = 0
  for (const row of rows) {
    const tau = c64(row.tau_re, row.tau_im)
    const live = auditModularPoint(tau)
    assert(live.etaSErr < 1e-12 && live.etaTErr < 1e-12, `${row.label}: eta covariance failed`)
    assert(live.y2SErr < 1e-12 && live.y2TErr < 1e-12, `${row.label}: A_4 Y^(2) covariance failed`)
    assert(live.y2AlgRelErr < 1e-12, `${row.label}: level-3 algebraic constraint failed`)
    assert(live.y1_2tSErr < 1e-12 && live.y1_2tTErr < 1e-12, `${row.label}: 2T Y^(1) covariance failed`)
    assert(live.veroneseErr < 1e-12, `${row.label}: 2T -> A_4 Veronese parity failed`)
    assert(live.y4_3SErr < 1e-12 && live.y4_3TErr < 1e-12, `${row.label}: A_4 Y^(4) covariance failed`)
    assert(live.y6_3_1SErr < 1e-11 && live.y6_3_2SErr < 1e-11, `${row.label}: A_4 Y^(6) covariance failed`)
    assert(live.s4_2SErr < 1e-12 && live.s4_2TErr < 1e-12, `${row.label}: S_4 Y^(2)_2 covariance failed`)
    assert(live.s4_3pSErr < 1e-12 && live.s4_3pTErr < 1e-12, `${row.label}: S_4 Y^(2)_3' covariance failed`)

    // Rust <-> TS parity on modular form values
    assertRelClose(row.y1_re, live.y2[0].re, 1e-12, `${row.label}.y1_re`)
    assertRelClose(row.y1_im, live.y2[0].im, 1e-12, `${row.label}.y1_im`)
    assertRelClose(row.y2_re, live.y2[1].re, 1e-12, `${row.label}.y2_re`)
    assertRelClose(row.y2_im, live.y2[1].im, 1e-12, `${row.label}.y2_im`)
    assertRelClose(row.y3_re, live.y2[2].re, 1e-12, `${row.label}.y3_re`)
    assertRelClose(row.y3_im, live.y2[2].im, 1e-12, `${row.label}.y3_im`)
    assertRelClose(row.y4_1_abs, live.y4_1Abs, 1e-12, `${row.label}.y4_1_abs`)
    assertRelClose(row.y6_1_abs, live.y6_1Abs, 1e-12, `${row.label}.y6_1_abs`)

    maxCovErr = Math.max(
      maxCovErr,
      row.eta_s_err,
      row.eta_t_err,
      row.y2_s_err,
      row.y2_t_err,
      row.y1_2t_s_err,
      row.y1_2t_t_err,
      row.s4_2_s_err,
      row.s4_3p_s_err,
    )
  }

  // Exact fixed-point algebraic checks: Y_6^(1)(i) == 0, Y_4^(1)(omega) == 0
  const rowI = rows.find((r) => r.label === 'fixed_tau_i')
  const rowOm = rows.find((r) => r.label === 'fixed_tau_omega')
  assert(rowI !== undefined && rowOm !== undefined, 'Missing fixed_tau_i or fixed_tau_omega')
  assert(rowI.y6_1_abs < 1e-12, `Y_1^(6)(i) must vanish: got ${rowI.y6_1_abs}`)
  assert(rowOm.y4_1_abs < 1e-12, `Y_1^(4)(omega) must vanish: got ${rowOm.y4_1_abs}`)

  recordGate(
    'HRMF-2',
    'Tier A/B',
    'Exact Dedekind eta + 2T / A_4 / S_4 Modular Covariance (Weights 1, 2, 4, 6)',
    `${rows.length} moduli audited (max S/T err=${maxCovErr.toExponential(2)} < 1e-12), 2T->A_4 Veronese exact, Y_1^(6)(i)=0 & Y_1^(4)(omega)=0 verified, < 1e-12 TS<->Rust parity`,
    t0,
  )
}

// =================================================================================================
// GATE 3: PART 2 PMNS/CKM TEXTURES, PARAMETER COUNTING & NEGATIVE CONTROLS
// =================================================================================================

function gate3TexturesDofAndControls(data: RustResultsJson): void {
  const t0 = performance.now()
  const p2 = data.part2_modular_flavor
  const rows = p2.texture_audits
  assert(rows.length >= 16, `Too few texture audits: ${rows.length}`)

  // Every row must obey exact N_dof = N_obs - N_params and predictive = (N_dof > 0)
  for (const r of rows) {
    assert(r.n_dof === r.n_obs - r.n_params, `DOF arithmetic mismatch on ${r.texture_id}/${r.regime}`)
    assert(r.predictive === (r.n_dof > 0), `Predictive flag mismatch on ${r.texture_id}/${r.regime}`)
  }

  // Cross-check exact fixed points tau = i and tau = omega against live TS
  const l1I = rows.find((r) => r.texture_id === 'L1_A4_Weinberg_fixed_tau' && r.regime === 'exact_tau_i')
  const l1Om = rows.find((r) => r.texture_id === 'L1_A4_Weinberg_fixed_tau' && r.regime === 'exact_tau_omega')
  const q1Om = rows.find((r) => r.texture_id === 'Q1_A4_W2_minimal_fixed_tau' && r.regime === 'exact_tau_omega')
  const q2Ctrl = rows.find((r) => r.texture_id === 'Q2_A4_W2_W4_overparameterized_control')
  assert(l1I && l1Om && q1Om && q2Ctrl, 'Missing required texture audit rows')

  const liveL1I = evalL1WeinbergAt(C_I)
  assert(l1I.me_det_abs < 1e-14 && liveL1I.meDetAbs < 1e-14, 'tau=i must force det M_e = 0')
  assert(l1I.mnu_masses_norm[0] < 1e-13 && Math.abs(l1I.mnu_masses_norm[1] - 1) < 1e-13, 'tau=i must force (0,m,m) neutrino degeneracy')
  assertRelClose(l1I.r_nu_21_over_31, liveL1I.rNu, 1e-10, 'L1(i).r_nu')

  const liveL1Om = evalL1WeinbergAt(OMEGA)
  assert(l1Om.commutator_he_hnu_frob < 1e-13 && liveL1Om.commFrob < 1e-13, 'tau=omega must force [H_e, H_nu] = 0')
  assert(Math.abs(l1Om.mnu_masses_norm[0] - 0.5) < 1e-13 && Math.abs(l1Om.mnu_masses_norm[1] - 0.5) < 1e-13, 'tau=omega must force (1,1,2) neutrino degeneracy')
  assert(l1Om.r_nu_21_over_31 < 1e-13 && l1Om.s13_sq < 1e-13, 'tau=omega must force r_nu = 0 and s13^2 = 0')

  const liveQ1Om = evalQuarkCkmAt(OMEGA, false)
  assert(q1Om.commutator_he_hnu_frob < 1e-13 && liveQ1Om.commFrob < 1e-13, 'Q1(omega) must force [H_u, H_d] = 0')
  assert(q1Om.ckm_vus < 1e-13 && q1Om.ckm_vcb < 1e-13 && q1Om.ckm_vub < 1e-13, 'Q1(omega) must force V_CKM = I')

  // Cross-check departed point L1(omega + 0.05) and Q2 over-parameterized control
  const dirOm = c64(0.5, 0.5 * SQRT3)
  const tauOm05 = cAdd(OMEGA, cScale(dirOm, 0.05))
  const l1Om05 = rows.find((r) => r.texture_id === 'L1_A4_Weinberg_free_tau' && r.regime === 'depart_omega_0.05')
  assert(l1Om05 !== undefined, 'Missing depart_omega_0.05 L1 row')
  const liveL1Om05 = evalL1WeinbergAt(tauOm05)
  assertRelClose(l1Om05.r_nu_21_over_31, liveL1Om05.rNu, 1e-10, 'L1(om+0.05).r_nu')
  assertRelClose(l1Om05.s12_sq, liveL1Om05.mix.s12Sq, 1e-10, 'L1(om+0.05).s12_sq')
  assertRelClose(l1Om05.s13_sq, liveL1Om05.mix.s13Sq, 1e-10, 'L1(om+0.05).s13_sq')
  assert(l1Om05.r_nu_21_over_31 > 1e-2 && l1Om05.s13_sq > 1e-4, 'Departure from omega must lift r_nu and s13^2')

  const liveQ2 = evalQuarkCkmAt(tauOm05, true)
  assert(q2Ctrl.n_params === 12 && q2Ctrl.n_obs === 10 && q2Ctrl.n_dof === -2 && !q2Ctrl.predictive, 'Q2 must be flagged non-predictive (DOF = -2)')
  assertRelClose(q2Ctrl.ckm_vus, liveQ2.mix.absVus, 1e-10, 'Q2.ckm_vus')

  // Part 2 negative controls
  const nc2 = p2.negative_controls
  assert(
    nc2.scrambled_triplet_representation.covariance_broken &&
      nc2.scrambled_triplet_representation.s_covariance_err > 0.5 &&
      nc2.scrambled_triplet_representation.t_covariance_err > 0.5,
    'Scrambled triplet negative control must break both S and T covariance',
  )
  assert(
    nc2.overparameterized_quark_w2_w4.n_dof <= 0 &&
      nc2.overparameterized_quark_w2_w4.flagged_non_predictive,
    'Over-parameterized negative control must be flagged non-predictive',
  )
  const dirI = c64(0.6, 0.8)
  const liveKahler = evalKahlerAmbiguityShift(cAdd(C_I, cScale(dirI, 0.05)), 0.25)
  assertRelClose(nc2.kahler_potential_ambiguity_tier_c.delta_s12_sq, liveKahler.deltaS12Sq, 1e-10, 'kahler.ds12')
  assertRelClose(nc2.kahler_potential_ambiguity_tier_c.delta_s23_sq, liveKahler.deltaS23Sq, 1e-10, 'kahler.ds23')
  assertRelClose(nc2.kahler_potential_ambiguity_tier_c.delta_s13_sq, liveKahler.deltaS13Sq, 1e-10, 'kahler.ds13')
  assert(liveKahler.deltaS13Sq > 0.05, 'Kähler ambiguity shift at c_K=0.25 must be O(10%)')

  recordGate(
    'HRMF-3',
    'Tier A/B/C',
    'PMNS/CKM Fixed-Point Obstructions, Explicit DOF Counting & Negative Controls',
    `${rows.length} texture rows verified (tau=i det M_e=0 & (0,m,m); tau=omega [H_e,H_nu]=0, s13^2=0, V_CKM=I; Q2 DOF=-2 flagged non-predictive; Kähler c_K=0.25 delta_s13^2=${liveKahler.deltaS13Sq.toFixed(4)} Tier C open)`,
    t0,
  )
}

// =================================================================================================
// GATE 4: RUST CRATE INTEGRITY, SMOKE/FULL PARITY & LEAN 4.35.0 GRADE-A STATIC AUDIT
// =================================================================================================

function gate4CrateLeanAndSmokeParity(activeData: RustResultsJson): void {
  const t0 = performance.now()
  assertAllFinite(activeData, 'activeData')

  // Rust crate hygiene: empty [dependencies], #![forbid(unsafe_code)], #![deny(warnings)]
  assert(existsSync(RUST_CARGO_PATH), `Missing Cargo.toml: ${RUST_CARGO_PATH}`)
  const cargoText = readFileSync(RUST_CARGO_PATH, 'utf8')
  const depMatch = cargoText.match(/\[dependencies\]([\s\S]*?)(?:\n\[|$)/)
  assert(depMatch !== null && depMatch[1]!.trim() === '', 'Cargo.toml [dependencies] must be empty')
  const rustSrc = readFileSync(RUST_MAIN_PATH, 'utf8')
  assert(rustSrc.includes('#![forbid(unsafe_code)]'), 'main.rs must include #![forbid(unsafe_code)]')
  assert(rustSrc.includes('#![deny(warnings)]'), 'main.rs must include #![deny(warnings)]')

  // When running full mode, also cross-verify results-smoke.json exists and matches shared rows
  if (!ALLOW_SMOKE) {
    assert(existsSync(RESULTS_SMOKE_PATH), `Missing results-smoke.json: ${RESULTS_SMOKE_PATH}`)
    const smokeData = JSON.parse(readFileSync(RESULTS_SMOKE_PATH, 'utf8')) as RustResultsJson
    assert(smokeData.mode === 'smoke', `results-smoke.json mode mismatch: ${smokeData.mode}`)
    assertAllFinite(smokeData, 'smokeData')
    assertRelClose(
      smokeData.part1_radion.k19_locus[0]!.midpoint,
      activeData.part1_radion.k19_locus[0]!.midpoint,
      1e-12,
      'smoke_vs_full.k19_midpoint',
    )
    assertRelClose(
      smokeData.part2_modular_flavor.covariance_audit[0]!.y1_re,
      activeData.part2_modular_flavor.covariance_audit[0]!.y1_re,
      1e-12,
      'smoke_vs_full.y1_i',
    )
    // Pin verbatim dossier sync on worst-case GW relative error
    assert(existsSync(DOSSIER_PATH), `Missing dossier: ${DOSSIER_PATH}`)
    const dossierText = readFileSync(DOSSIER_PATH, 'utf8')
    const expectedGwRelStr = (activeData.part1_radion.gw_grid_summary.max_closed_form_rel_err * 1e15).toFixed(4)
    assert(
      dossierText.includes(`${expectedGwRelStr} × 10⁻¹⁵`),
      `Dossier max_closed_form_rel_err out of sync with results-full.json (expected ${expectedGwRelStr} × 10⁻¹⁵)`,
    )
    assert(!dossierText.includes('3.2727 × 10⁻¹⁵'), 'Dossier still contains stale non-maximal GW error 3.2727 × 10⁻¹⁵')
  }

  // Lean 4.35.0 Grade-A static audit
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
  const leanText = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const leanLines = leanText.split('\n')
  assert(leanLines[0]?.trim() === 'module', 'Lean module line 1 must be `module`')
  const first60 = leanLines.slice(0, 60).join('\n')
  assert(first60.includes('Scope:'), 'Lean top docstring must include `Scope:` within first 60 lines')
  assert(first60.includes('Does not prove:'), 'Lean top docstring must include `Does not prove:` within first 60 lines')
  assert(leanText.includes('set_option autoImplicit false'), 'Lean module must set autoImplicit false')
  assert(!/^\s*import\s+Mathlib\s*$/m.test(leanText), 'Lean module must not use bare `import Mathlib`')
  assert(!/\bopen\s+Classical\b/.test(leanText), 'Lean module must not use `open Classical`')

  // Strip comments before scanning for banned tokens and counting public theorems
  const stripped = leanText
    .replace(/\/-[\s\S]*?-\//g, '')
    .replace(/--[^\n]*/g, '')
  for (const banned of ['sorry', 'admit', 'axiom', 'opaque', 'native_decide', 'lemma']) {
    const re = new RegExp(`\\b${banned}\\b`)
    assert(!re.test(stripped), `Lean module contains banned token: ${banned}`)
  }

  const publicTheorems: string[] = []
  for (const line of stripped.split('\n')) {
    const m = line.match(/^theorem\s+([A-Za-z0-9_]+)/)
    if (m) publicTheorems.push(m[1]!)
  }
  const expectedTheorems = [
    'thm_hrmf_discrete_casimir_tridiagonal_monotone_runaway',
    'thm_hrmf_discrete_gw_action_and_negative_controls',
    'thm_hrmf_gw_stabilization_optimum_and_naturalness',
    'thm_hrmf_a4_fixed_point_tau_i_obstructions',
    'thm_hrmf_a4_fixed_point_tau_omega_and_dof_identifiability',
  ]
  assert(
    publicTheorems.length === 5,
    `Expected exactly 5 public theorems, found ${publicTheorems.length}: ${publicTheorems.join(', ')}`,
  )
  for (const name of expectedTheorems) {
    assert(publicTheorems.includes(name), `Missing expected Lean headline theorem: ${name}`)
  }

  const elapsed = performance.now() - START_MS
  const rss = process.memoryUsage().rss
  assert(elapsed < MAX_WALL_MS, `Wall budget exceeded: ${elapsed.toFixed(1)} ms >= ${MAX_WALL_MS} ms`)
  assert(rss < MAX_RSS_BYTES, `RSS budget exceeded: ${(rss / 1048576).toFixed(1)} MB >= 256 MB`)

  recordGate(
    'HRMF-4',
    'Tier A',
    'Zero-Dependency Rust Crate Integrity, Smoke/Full Parity & Lean 4.35.0 Grade-A Static Audit',
    `0 external deps, #![forbid(unsafe_code)], 5/5 public Lean theorems verified (0 banned tokens, Scope + Does not prove present)`,
    t0,
  )
}

// =================================================================================================
// GATE 5: 10/10 LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS
// =================================================================================================

async function gate5LiveMutants(): Promise<void> {
  const t0 = performance.now()

  const mutants: MutantCase[] = [
    {
      id: 'HRMF-M1',
      name: 'casimir_corrupt_offdiag_hopping',
      description: 'Perturb tridiagonal slab off-diagonal hopping b -> 1.1 b -> analytic Chebyshev determinant parity rejects',
      run: () => {
        assertMutantRejected(() => {
          const b = 1 / (ETA_0 * ETA_0)
          const bBad = 1.1 * b
          const d = 2 * b + 4.0
          let ell = d
          let logDetBad = Math.log(ell)
          for (let j = 1; j < 19; j += 1) {
            ell = d - (bBad * bBad) / ell
            logDetBad += Math.log(ell)
          }
          const exact = tridiagSlabLogDet(19, ETA_0, 2.0).logDet
          assert(Math.abs(logDetBad - exact) < 1e-9, `Corrupted hopping parity err=${Math.abs(logDetBad - exact)}`)
        }, 'HRMF-M1')
      },
    },
    {
      id: 'HRMF-M2',
      name: 'casimir_claimed_interior_minimum',
      description: 'Assert pure combined 1-loop Casimir stabilizes at an interior k* in [2, 29] -> strict monotonicity rejects',
      run: () => {
        assertMutantRejected(() => {
          const comb = computeCombinedCasimir4d(ETA_0, 30)
          const m = findKMin(comb)
          assert(m.isInterior, `Combined Casimir had no interior minimum (k*=${m.kStar})`)
        }, 'HRMF-M2')
      },
    },
    {
      id: 'HRMF-M3',
      name: 'gw_massless_m_phi_zero_stabilization',
      description: 'Set bulk scalar mass eps_phi = 0 (m_Phi = 0) and assert negative interior minimum -> massless positive runaway rejects',
      run: () => {
        assertMutantRejected(() => {
          const vals: number[] = []
          for (let k = 1; k <= 30; k += 1) {
            vals.push(evalDiscreteGw(k, ETA_0, 0.0, 5.85, 1.0).deltaVGw)
          }
          const m = findKMin(vals)
          assert(m.isInterior && m.vMin < 0, `Massless GW ran away monotonically (k*=${m.kStar}, vMin=${m.vMin})`)
        }, 'HRMF-M3')
      },
    },
    {
      id: 'HRMF-M4',
      name: 'gw_equal_boundary_values_vk_eq_v0',
      description: 'Set equal boundaries v0 = vk = 1.0 and assert interior hierarchy stabilization k* >= 2 -> UV-brane collapse rejects',
      run: () => {
        assertMutantRejected(() => {
          const vals: number[] = []
          for (let k = 1; k <= 30; k += 1) {
            vals.push(evalDiscreteGw(k, ETA_0, 0.05, 1.0, 1.0).deltaVGw)
          }
          const m = findKMin(vals)
          assert(m.isInterior && m.kStar >= 2, `Equal boundary values collapsed to k*=${m.kStar}`)
        }, 'HRMF-M4')
      },
    },
    {
      id: 'HRMF-M5',
      name: 'gw_corrupt_warp_factor_lambda_r',
      description: 'Perturb {3,4,3,4} warp exponent eta_0 -> 1.10 * eta_0 -> k* = 19 stabilization lock rejects',
      run: () => {
        assertMutantRejected(() => {
          const etaBad = 1.10 * ETA_0
          const vals: number[] = []
          for (let k = 1; k <= 30; k += 1) {
            vals.push(evalDiscreteGw(k, etaBad, 0.05, 5.6758, 1.0).deltaVGw)
          }
          const m = findKMin(vals)
          assert(m.kStar === 19, `Corrupted eta_0 shifted k* away from 19 to ${m.kStar}`)
        }, 'HRMF-M5')
      },
    },
    {
      id: 'HRMF-M6',
      name: 'gw_coarse_m1_finite_difference_stiffness',
      description: 'Substitute coarse M=1 finite-difference IR bracket at k=19 -> exact transfer-matched parity < 1e-2 rejects',
      run: () => {
        assertMutantRejected(() => {
          const exact = evalDiscreteGw(19, ETA_0, 0.05, 5.85, 1.0).vIrBracket
          const coarse = evalSubshellFvGwBracket(19, ETA_0, 0.05, 5.85, 1.0, 1)
          assert(Math.abs(coarse - exact) < 1e-2, `Coarse M=1 error=${Math.abs(coarse - exact)}`)
        }, 'HRMF-M6')
      },
    },
    {
      id: 'HRMF-M7',
      name: 'a4_scrambled_wrong_rep_triplet',
      description: 'Replace A_4 triplet (Y1, Y2, Y3) with scrambled wrong-sign (Y1, -Y3, Y2) -> live S & T modular covariance < 1e-12 rejects',
      run: () => {
        assertMutantRejected(() => {
          const tau = c64(0.17, 1.23)
          const y = modularA4Y2(tau)
          const yS = modularA4Y2(mobiusS(tau))
          const yT = modularA4Y2(mobiusT(tau))
          const bad = [y[0], cNeg(y[2]), y[1]] as const
          const badS = [yS[0], cNeg(yS[2]), yS[1]] as const
          const badT = [yT[0], cNeg(yT[2]), yT[1]] as const
          const tau2 = cMul(tau, tau)
          const rs = rhoA4S(bad)
          const sErr = vec3MaxErr(badS, [cMul(tau2, rs[0]), cMul(tau2, rs[1]), cMul(tau2, rs[2])])
          const tErr = vec3MaxErr(badT, rhoA4T(bad))
          assert(sErr < 1e-12 && tErr < 1e-12, `Scrambled triplet broke covariance: sErr=${sErr}, tErr=${tErr}`)
        }, 'HRMF-M7')
      },
    },
    {
      id: 'HRMF-M8',
      name: 'veronese_2t_corrupted_sign',
      description: 'Flip sign in 2T -> A_4 Veronese square Y_2 = +sqrt(2) u_1 u_2 -> exact A_4 triplet parity < 1e-12 rejects',
      run: () => {
        assertMutantRejected(() => {
          const tau = c64(0.17, 1.23)
          const u = modular2tY1Doublet(tau)
          const y = modularA4Y2(tau)
          const badV = [cMul(u[0], u[0]), cScale(cMul(u[0], u[1]), SQRT2), cNeg(cMul(u[1], u[1]))] as const
          const err = vec3MaxErr(badV, y)
          assert(err < 1e-12, `Flipped Veronese sign err=${err}`)
        }, 'HRMF-M8')
      },
    },
    {
      id: 'HRMF-M9',
      name: 'exact_fixed_points_claimed_viable_flavor',
      description: 'Claim exact fixed points tau=i or tau=omega lift any of det M_e(i), r_nu(omega), s13^2(omega), or V_us(omega) -> live SVD rejects',
      run: () => {
        assertMutantRejected(() => {
          const l1I = evalL1WeinbergAt(C_I)
          const l1Om = evalL1WeinbergAt(OMEGA)
          const q1Om = evalQuarkCkmAt(OMEGA, false)
          assert(
            l1I.meDetAbs > 1e-6 ||
              l1Om.rNu > 1e-3 ||
              l1Om.mix.s13Sq > 1e-3 ||
              q1Om.mix.absVus > 1e-3,
            `Fixed points obstructed: detMe(i)=${l1I.meDetAbs}, rNu(om)=${l1Om.rNu}, s13(om)=${l1Om.mix.s13Sq}, Vus(om)=${q1Om.mix.absVus}`,
          )
        }, 'HRMF-M9')
      },
    },
    {
      id: 'HRMF-M10',
      name: 'overparameterized_dof_and_kahler_invariance_claim',
      description: 'Claim Q2 (12 params, 10 obs) is predictive (DOF > 0) or Kähler c_K=0.25 leaves s13^2 invariant (< 1e-3) -> both DOF & Kähler checks reject',
      run: () => {
        assertMutantRejected(() => {
          const nDof = 10 - 12
          const tau = cAdd(C_I, cScale(c64(0.6, 0.8), 0.05))
          const shift = evalKahlerAmbiguityShift(tau, 0.25)
          assert(nDof > 0 || shift.deltaS13Sq < 1e-3, `Q2 DOF=${nDof} <= 0 and Kähler shift=${shift.deltaS13Sq}`)
        }, 'HRMF-M10')
      },
    },
  ]

  const summary = await runMutantSuite(mutants)
  const survivors = summary.results.filter((r) => !r.killed).map((r) => `${r.id}:${r.name} (${r.reason})`)
  assert(
    summary.killed === 10 && summary.survived === 0,
    `Expected 10/10 mutants killed, got ${summary.killed}/${summary.total} (survived=${summary.survived}): ${survivors.join(' | ')}`,
  )

  recordGate(
    'HRMF-5',
    'Tier A',
    'Live Perturbed-Computation Negative-Control Mutants (10/10 Killed via runMutantSuite)',
    `10/10 live mutants killed, 0 survivors (HRMF-M1..HRMF-M10 covering Casimir hopping & runaway, massless GW, equal-boundary GW, warp perturbation, M=1 stiffness, scrambled A_4 triplet, 2T Veronese sign flip, fixed-point obstructions, and over-parameterized DOF + Kähler shift)`,
    t0,
  )
}

// =================================================================================================
// MAIN RUNNER
// =================================================================================================

async function main(): Promise<void> {
  const activePath = ALLOW_SMOKE ? RESULTS_SMOKE_PATH : RESULTS_FULL_PATH
  assert(existsSync(activePath), `Missing Rust results JSON: ${activePath}`)
  const activeData = JSON.parse(readFileSync(activePath, 'utf8')) as RustResultsJson
  const expectedMode = ALLOW_SMOKE ? 'smoke' : 'full'
  assert(activeData.mode === expectedMode, `Expected mode=${expectedMode}, got ${activeData.mode}`)

  gate1RadionStabilization(activeData)
  gate2ModularCovariance(activeData)
  gate3TexturesDofAndControls(activeData)
  gate4CrateLeanAndSmokeParity(activeData)
  await gate5LiveMutants()

  const totalMs = performance.now() - START_MS
  const rssMb = process.memoryUsage().rss / (1024 * 1024)
  assert(totalMs < MAX_WALL_MS, `Total wall time ${totalMs.toFixed(1)} ms >= ${MAX_WALL_MS} ms`)
  assert(rssMb < 256, `Total RSS ${rssMb.toFixed(1)} MB >= 256 MB`)
  console.log('')
  console.log(
    `ALL ${GATES.length}/${GATES.length} GATES PASSED (mode=${activeData.mode}, 10/10 mutants killed, 0 survivors, ${totalMs.toFixed(1)} ms, ${rssMb.toFixed(1)} MB RSS)`,
  )
}

main().catch((err: unknown) => {
  console.error(err)
  process.exit(1)
})

export {}
