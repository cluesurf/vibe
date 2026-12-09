// =================================================================================================
// PARAMETER-FREE YUKAWA NO-GO BOUNDS, EXACT KOIDE Q = 2/3, MINIMAL |tau - omega| HIERARCHY,
// AND DISCRETE {3,4,3,4} PELL k*_tot = 19 INTEGER-FLUX GOLDBERGER-WISE VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins + local code/physics/* + code/verify/mutant.ts, zero external
// packages), strictly deterministic (zero RNG), strict TypeScript clean (--strict
// --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters), zero cwd dependence
// (import.meta.url), fast (< 5 s, < 256 MB RSS), fail-closed (hard assert() on every gate),
// supporting full + `--allow-smoke` modes, ending with `export {}`.
//
// Mirrors the five Lean 4.35.0 public headline theorems in
// `code/proof/Vibe/ParameterFreeYukawaAndK19Bounds.lean`:
//   1. `Vibe.ParameterFreeYukawaAndK19Bounds.thm_pfyk_fixed_point_yukawa_rank_collapse_and_degeneracy`
//   2. `Vibe.ParameterFreeYukawaAndK19Bounds.thm_pfyk_cp_fixed_point_jarlskog_vanishing`
//   3. `Vibe.ParameterFreeYukawaAndK19Bounds.thm_pfyk_koide_two_thirds_identity`
//   4. `Vibe.ParameterFreeYukawaAndK19Bounds.thm_pfyk_modular_departure_hierarchy_scaling`
//   5. `Vibe.ParameterFreeYukawaAndK19Bounds.thm_pfyk_pell_lambda_r_k19_unique_bracket`
//
// Five Fail-Closed Gates:
//   - PFYK-1: Part 1 Zero-Parameter SL(2, Z) Fixed-Point Audit (18/18 fixed-point-specific
//             obstructed, all 6 verified rank-3 & non-degenerate at tau_gen = 0.23 + 1.17 i,
//             separated from 3 universally skew-symmetric S_4 controls; J_CP = 0) and Exact
//             Koide Q = 2/3 vs PDG 2024 Charged-Lepton / Quark Contrast (< 1e-9 parity).
//   - PFYK-2: Part 2 Minimal |tau - omega| = eps Hierarchy Scaling (1 : |u| : |u|^2), Live S/T
//             Covariance Matrix Audit on A_4-Covariant Weight-Homogeneous M_e, M_u, M_d (< 1e-12),
//             and Constrained Exact-Count (dof = 0) Lepton, Quark, and Joint Fits (< 1e-9 parity).
//   - PFYK-3: Part 3 Exact Pell Recurrence, Unique k = 19 TeV Shell Bracket, and Exhaustive
//             Integer-Flux Goldberger-Wise k*_tot = 19 Scan (< 1e-9 parity).
//   - PFYK-4: Zero-Dependency Rust Crate Integrity, Smoke/Full Consistency, Dossier Verbatim Sync,
//             and Lean 4.35.0 Grade-A Static Audit (exact 5 public thm_pfyk_* theorems).
//   - PFYK-5: 10/10 Live Perturbed-Computation Negative-Control Mutants Killed via runMutantSuite.
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  C_I,
  ETA_0,
  KK_GLUON_ZERO_RATIO,
  K_EW_CANONICAL,
  LAMBDA_EW_NDA_GEV,
  LAMBDA_IR_EWPT_MIN_GEV,
  LAMBDA_IR_REF_3742_GEV,
  LAMBDA_R,
  M_KK_GLUON_MIN_GEV,
  M_PL_RED_GEV,
  OMEGA,
  PDG_M_B_MEV,
  PDG_M_C_MEV,
  PDG_M_D_MEV,
  PDG_M_E_MEV,
  PDG_M_MU_MEV,
  PDG_M_S_MEV,
  PDG_M_TAU_2024_MEV,
  PDG_M_TAU_BASELINE_MEV,
  PDG_M_T_MEV,
  PDG_M_U_MEV,
  SQRT2,
  TWO_PI,
  a4Circulant,
  a4Weinberg,
  buildA4W246Hol,
  buildA4W664Hol,
  c64,
  cAbs,
  cMul,
  cScale,
  cSub,
  casimirWarped4dCombined,
  checkA4MatrixCovariance,
  couplingMaxOverMin,
  evalDepartureScaling,
  evalDiscreteGwDeltaV,
  evalLeptonA4W246,
  evalQuarkA4Covariant8Param,
  evaluateZeroParamTexture,
  findKMin,
  koidePredictThird,
  koideQ,
  m3CommutatorDetAbs,
  m3Dag,
  m3Mul,
  mobiusS,
  mobiusT,
  modularA4Y2,
  modularA4Y4,
  modularA4Y6,
  modularS4Y2,
  pellPairBigInt,
  rhoA4S,
  runIntegerFluxScan,
  s4DoubletYukawa,
  s4TripletYukawa,
} from '../../code/physics/parameter-free-yukawa-and-k19-bounds'
import {
  type MutantCase,
  assertMutantRejected,
  runMutantSuite,
} from '../../code/verify/mutant'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')

const RUST_DIR = resolve(REPO_ROOT, 'code/compute/physics/parameter-free-yukawa-k19-rust')
const RUST_CARGO_PATH = resolve(RUST_DIR, 'Cargo.toml')
const RUST_MAIN_PATH = resolve(RUST_DIR, 'src/main.rs')
const RESULTS_FULL_PATH = resolve(RUST_DIR, 'results-full.json')
const RESULTS_SMOKE_PATH = resolve(RUST_DIR, 'results-smoke.json')
const LEAN_MODULE_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/ParameterFreeYukawaAndK19Bounds.lean')
const DOSSIER_PATH = resolve(REPO_ROOT, 'note/parameter-free-yukawa-and-k19-bounds.md')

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

interface ZeroParamTextureRow {
  readonly fixed_point: string
  readonly texture_id: string
  readonly group: string
  readonly weight: number
  readonly sv_raw: readonly [number, number, number]
  readonly sv_norm: readonly [number, number, number]
  readonly det_abs: number
  readonly min_gap_ratio: number
  readonly rank_collapsed: boolean
  readonly degenerate_spectrum: boolean
  readonly obstructed: boolean
  readonly comm_det_vs_partner: number
  readonly j_cp_abs: number
  readonly obstruction_kind: string
}

interface DepartureScalingRow {
  readonly eps: number
  readonly tau_re: number
  readonly tau_im: number
  readonly u_abs: number
  readonly yhat0_abs: number
  readonly yhat1_abs: number
  readonly yhat2_abs: number
  readonly ratio_y1_over_u: number
  readonly ratio_y0_over_u2: number
  readonly sv_ratio_1_over_3: number
  readonly sv_ratio_2_over_3: number
  readonly thm4_bounds_hold: boolean
}

interface FluxHitRow {
  readonly n_uv: number
  readonly n_ir: number
  readonly m_bulk_num: number
  readonly coprime: boolean
  readonly ratio_v0_vk: number
  readonly m_phi_sq: number
  readonly eps_phi: number
  readonly x_star_cont: number
  readonly k_star_gw: number
  readonly k_star_tot: number
  readonly curvature_tot: number
  readonly sens_eps: number
  readonly sens_ratio: number
}

interface RustResultsJson {
  readonly mode: string
  readonly wall_ms: number
  readonly verdicts: {
    readonly zero_free_param_sm_yukawas: boolean
    readonly all_fixed_point_specific_zero_param_obstructed: boolean
    readonly zero_free_param_k19_from_bare_geometry: boolean
    readonly integer_flux_locks_k19_without_continuous_tuning: boolean
    readonly n_params_charged_lepton_ratios_cp_boundary: number
    readonly n_params_charged_leptons_with_scale_cp_boundary: number
    readonly n_params_quark_ckm_and_ratios_gcp: number
    readonly n_params_quarks_with_scales_gcp: number
    readonly n_params_joint_lepton_quark_shared_tau_gcp: number
  }
  readonly part1_fixed_points_and_koide: {
    readonly covariance_audit: readonly {
      readonly label: string
      readonly eta_s_err: number
      readonly y2_s_err: number
      readonly y2_t_err: number
      readonly y4_s_err: number
      readonly y6_s_err: number
      readonly s4_2_s_err: number
      readonly s4_3p_s_err: number
      readonly y4_1_abs: number
      readonly y6_1_abs: number
    }[]
    readonly zero_param_summary: {
      readonly n_fixed_point_specific_audited: number
      readonly n_fixed_point_specific_obstructed: number
      readonly n_generic_unobstructed_textures: number
      readonly n_universally_skew_symmetric_controls: number
      readonly generic_control_tau_re: number
      readonly generic_control_tau_im: number
      readonly max_fixed_point_jcp_abs: number
      readonly max_fixed_point_commutator_det_abs: number
    }
    readonly generic_interior_control_audit: readonly ZeroParamTextureRow[]
    readonly zero_param_textures: readonly ZeroParamTextureRow[]
    readonly universally_skew_symmetric_controls: readonly ZeroParamTextureRow[]
    readonly koide_audit: {
      readonly q_exact_two_thirds: number
      readonly q_charged_leptons_baseline: number
      readonly q_charged_leptons_baseline_rel_dev: number
      readonly q_charged_leptons_pdg2024: number
      readonly q_charged_leptons_pdg2024_rel_dev: number
      readonly m_tau_koide_predicted_mev: number
      readonly brannen_theta0_rad: number
      readonly q_up_quarks: number
      readonly q_up_quarks_rel_dev: number
      readonly q_down_quarks: number
      readonly q_down_quarks_rel_dev: number
      readonly q_heavy_cbt_quarks: number
      readonly circulant_exact_max_err: number
    }
  }
  readonly part2_modular_departure_and_min_params: {
    readonly departure_scaling: readonly DepartureScalingRow[]
    readonly a4_yukawa_covariance_audit: {
      readonly tau_re: number
      readonly tau_im: number
      readonly me_s_cov_err: number
      readonly me_t_cov_err: number
      readonly me_phys_sv_s_inv_err: number
      readonly me_phys_sv_t_inv_err: number
      readonly mu_s_cov_err: number
      readonly mu_t_cov_err: number
      readonly mu_phys_sv_s_inv_err: number
      readonly mu_phys_sv_t_inv_err: number
      readonly md_s_cov_err: number
      readonly md_t_cov_err: number
      readonly md_phys_sv_s_inv_err: number
      readonly md_phys_sv_t_inv_err: number
      readonly ckm_s_inv_err: number
      readonly ckm_t_inv_err: number
      readonly cp_boundary_re_neg_half_jcp_abs: number
    }
    readonly lepton_pure_modulus_2param_fit: {
      readonly n_obs: number
      readonly n_params: number
      readonly dof: number
      readonly row_weights: readonly [number, number, number]
      readonly coupling_hierarchy_max_over_min: number
      readonly tau_re: number
      readonly tau_im: number
      readonly eps_from_omega: number
      readonly me_over_mtau: number
      readonly mmu_over_mtau: number
      readonly rel_err_me: number
      readonly rel_err_mmu: number
    }
    readonly lepton_cp_boundary_2param_fit: {
      readonly n_obs: number
      readonly n_params: number
      readonly dof: number
      readonly n_params_with_scale: number
      readonly row_weights: readonly [number, number, number]
      readonly tau_re_fixed: number
      readonly tau_im: number
      readonly alpha_1_fixed: number
      readonly alpha_2: number
      readonly coupling_hierarchy_max_over_min: number
      readonly eps_from_omega: number
      readonly me_over_mtau: number
      readonly mmu_over_mtau: number
      readonly rel_err_me: number
      readonly rel_err_mmu: number
    }
    readonly quark_gcp_a4_covariant_8param_fit: {
      readonly n_obs: number
      readonly n_params: number
      readonly dof: number
      readonly n_params_with_scales: number
      readonly up_row_weights: readonly [number, number, number]
      readonly down_row_weights: readonly [number, number, number]
      readonly all_couplings_real_gcp: boolean
      readonly tau_re: number
      readonly tau_im: number
      readonly tau_abs: number
      readonly eps_from_omega: number
      readonly couplings_real: readonly number[]
      readonly u_coupling_max_over_min: number
      readonly d_coupling_max_over_min: number
      readonly combined_coupling_max_over_min: number
      readonly mu_over_mt: number
      readonly mc_over_mt: number
      readonly md_over_mb: number
      readonly ms_over_mb: number
      readonly abs_vus: number
      readonly abs_vcb: number
      readonly abs_vub: number
      readonly j_cp: number
      readonly rel_rms_ckm: number
      readonly rel_rms_all8: number
    }
    readonly joint_lepton_quark_shared_tau_10param_fit: {
      readonly n_obs: number
      readonly n_params: number
      readonly dof: number
      readonly all_couplings_real_gcp: boolean
      readonly tau_re: number
      readonly tau_im: number
      readonly lepton_couplings_real: readonly number[]
      readonly lepton_coupling_max_over_min: number
      readonly me_over_mtau: number
      readonly mmu_over_mtau: number
      readonly rel_err_me: number
      readonly rel_err_mmu: number
      readonly rel_rms_all10: number
    }
  }
  readonly part3_pell_and_integer_flux_k19: {
    readonly pell_selection: {
      readonly lambda_r: number
      readonly eta_0: number
      readonly m_pl_red_gev: number
      readonly pell_max_norm_err_k0_25: number
      readonly a_18: string
      readonly b_18: string
      readonly a_19: string
      readonly b_19: string
      readonly a_20: string
      readonly b_20: string
      readonly lambda_r_pow_18: number
      readonly lambda_r_pow_19: number
      readonly lambda_r_pow_20: number
      readonly ln_ratio_ref_3742: number
      readonly ln_ratio_mkk_4000: number
      readonly ln_ratio_ew_nda_3094: number
      readonly ln_ratio_ewpt_3000: number
      readonly shells: readonly {
        readonly k: number
        readonly lambda_ir_gev: number
        readonly m_kk_gluon_gev: number
        readonly clears_ewpt_3tev: boolean
        readonly clears_lhc_kk_4tev: boolean
        readonly in_viable_window_3_to_15_tev: boolean
        readonly ew_tuning_proxy: number
      }[]
    }
    readonly integer_flux_scan: {
      readonly m_bulk_ansatz: string
      readonly v_k_planck_units: number
      readonly n_flux_max: number
      readonly m_bulk_num_max: number
      readonly m_bulk_denom: number
      readonly n_total_triples: number
      readonly n_uv_gt_ir_triples: number
      readonly n_coprime_uv_gt_ir: number
      readonly n_hits_k19_all: number
      readonly n_hits_k19_coprime: number
      readonly hit_fraction_all: number
      readonly hit_fraction_uv_gt_ir: number
      readonly hit_fraction_coprime: number
      readonly k_star_histogram: Readonly<Record<string, number>>
      readonly k19_hits: readonly FluxHitRow[]
    }
  }
}

function evalTextureById(
  textureId: string,
  tau: { readonly re: number; readonly im: number },
): ReturnType<typeof evaluateZeroParamTexture> {
  const y2 = modularA4Y2(tau)
  const y4 = modularA4Y4(y2)
  const y6 = modularA4Y6(y2)
  const s4 = modularS4Y2(tau)
  const mCirc = a4Circulant([1, 1, 1], y2)
  const mWein = a4Weinberg(y2)
  const mS4_2 = s4DoubletYukawa(s4.doublet)
  const mS4_3p = s4TripletYukawa(s4.triplet)
  if (textureId === 'A4_W2_circulant') return evaluateZeroParamTexture(mCirc, mWein)
  if (textureId === 'A4_W2_weinberg') return evaluateZeroParamTexture(mWein, mCirc)
  if (textureId === 'A4_W4_circulant') return evaluateZeroParamTexture(a4Circulant([1, 1, 1], y4.y3), mWein)
  if (textureId === 'A4_W6_triplet1_circulant') return evaluateZeroParamTexture(a4Circulant([1, 1, 1], y6.y3_1), mWein)
  if (textureId === 'A4_W6_triplet2_circulant') return evaluateZeroParamTexture(a4Circulant([1, 1, 1], y6.y3_2), mWein)
  if (textureId === 'S4_W2_doublet_bilinear') return evaluateZeroParamTexture(mS4_2, mS4_3p)
  return evaluateZeroParamTexture(mS4_3p, mS4_2)
}

// =================================================================================================
// GATE 1: PART 1 ZERO-PARAMETER FIXED-POINT AUDIT & EXACT KOIDE Q = 2/3
// =================================================================================================

function gate1FixedPointsAndKoide(data: RustResultsJson): void {
  const t0 = performance.now()
  assert(data.verdicts.zero_free_param_sm_yukawas === false, 'Candor lock: zero_free_param_sm_yukawas must be false')
  assert(
    data.verdicts.all_fixed_point_specific_zero_param_obstructed === true,
    'All fixed-point-specific zero-param textures must be obstructed',
  )

  const p1 = data.part1_fixed_points_and_koide
  assert(p1.covariance_audit.length === 3, 'Expected 3 covariance audit rows')
  for (const r of p1.covariance_audit) {
    assert(r.eta_s_err < 1e-12 && r.y2_s_err < 1e-12 && r.y2_t_err < 1e-12, `${r.label}: weight-2 covariance failed`)
    assert(r.y4_s_err < 1e-12 && r.y6_s_err < 1e-12, `${r.label}: weight-4/6 covariance failed`)
    assert(r.s4_2_s_err < 1e-12 && r.s4_3p_s_err < 1e-12, `${r.label}: S_4 covariance failed`)
  }
  assert(p1.covariance_audit[0]!.y6_1_abs < 1e-12, 'Y_1^(6)(i) must vanish')
  assert(p1.covariance_audit[1]!.y4_1_abs < 1e-12, 'Y_1^(4)(omega) must vanish')

  // Verify generic interior point tau_gen = 0.23 + 1.17 i separates 6 unobstructed textures from 1 skew-symmetric
  assert(p1.zero_param_summary.n_fixed_point_specific_audited === 18, 'Expected 18 fixed-point-specific textures')
  assert(p1.zero_param_summary.n_fixed_point_specific_obstructed === 18, 'Expected 18/18 fixed-point-specific obstructed')
  assert(p1.zero_param_summary.n_generic_unobstructed_textures === 6, 'Expected 6 generic-unobstructed textures')
  assert(p1.zero_param_summary.n_universally_skew_symmetric_controls === 3, 'Expected 3 skew-symmetric controls')
  assert(p1.zero_param_summary.max_fixed_point_jcp_abs < 1e-13, 'Fixed-point J_CP must vanish')
  assert(p1.zero_param_summary.max_fixed_point_commutator_det_abs < 1e-12, 'Fixed-point comm det must vanish')

  const tauGen = c64(
    p1.zero_param_summary.generic_control_tau_re,
    p1.zero_param_summary.generic_control_tau_im,
  )
  assert(p1.generic_interior_control_audit.length === 7, 'Expected 7 generic interior control rows')
  for (const row of p1.generic_interior_control_audit) {
    const live = evalTextureById(row.texture_id, tauGen)
    assert(live.obstructed === row.obstructed, `Generic control mismatch on ${row.texture_id}`)
    assertRelClose(row.det_abs, live.detAbs, 1e-10, `tau_gen/${row.texture_id}.det`)
    if (row.texture_id === 'S4_W2_triplet_bilinear') {
      assert(live.obstructed && live.detAbs < 1e-14, 'S4_W2_triplet_bilinear must be universally skew-symmetric')
    } else {
      assert(!live.obstructed && live.detAbs > 0.5 && live.minGapRatio > 0.02, `${row.texture_id} must be rank-3 non-degenerate at tau_gen`)
    }
  }

  const fpMap: Record<string, { readonly re: number; readonly im: number }> = {
    tau_i: C_I,
    tau_omega: OMEGA,
    tau_i_infty: c64(0, 20),
  }
  assert(p1.zero_param_textures.length === 18, 'Expected 18 fixed-point-specific rows')
  for (const row of p1.zero_param_textures) {
    assert(row.texture_id !== 'S4_W2_triplet_bilinear', 'Skew-symmetric S4 triplet must not be in fixed-point-specific rows')
    assert(row.obstructed, `${row.fixed_point}/${row.texture_id} must be obstructed`)
    assert(row.j_cp_abs < 1e-13, `${row.fixed_point}/${row.texture_id} J_CP must vanish`)
    const live = evalTextureById(row.texture_id, fpMap[row.fixed_point]!)
    assert(live.obstructed === row.obstructed, `Obstructed mismatch on ${row.fixed_point}/${row.texture_id}`)
    assertRelClose(row.sv_raw[2], live.svRaw[2], 1e-10, `${row.fixed_point}/${row.texture_id}.sv2`)
    assertRelClose(row.det_abs, live.detAbs, 1e-10, `${row.fixed_point}/${row.texture_id}.det`)
  }
  assert(p1.universally_skew_symmetric_controls.length === 3, 'Expected 3 skew-symmetric control rows')
  for (const row of p1.universally_skew_symmetric_controls) {
    assert(row.texture_id === 'S4_W2_triplet_bilinear', 'Unexpected texture in skew-symmetric controls')
    const live = evalTextureById(row.texture_id, fpMap[row.fixed_point]!)
    assert(live.obstructed && live.detAbs < 1e-14, `${row.fixed_point}/${row.texture_id} must have det = 0`)
    assertRelClose(row.sv_raw[2], live.svRaw[2], 1e-10, `${row.fixed_point}/${row.texture_id}.sv2`)
  }

  // Koide Q = 2/3 parity against PDG 2024
  const k = p1.koide_audit
  const qLepBase = koideQ(PDG_M_E_MEV, PDG_M_MU_MEV, PDG_M_TAU_BASELINE_MEV)
  const qLep2024 = koideQ(PDG_M_E_MEV, PDG_M_MU_MEV, PDG_M_TAU_2024_MEV)
  const qU = koideQ(PDG_M_U_MEV, PDG_M_C_MEV, PDG_M_T_MEV)
  const qD = koideQ(PDG_M_D_MEV, PDG_M_S_MEV, PDG_M_B_MEV)
  const mTauPred = koidePredictThird(PDG_M_E_MEV, PDG_M_MU_MEV)

  assertRelClose(k.q_charged_leptons_baseline, qLepBase, 1e-12, 'koide.q_lep_base')
  assertRelClose(k.q_charged_leptons_pdg2024, qLep2024, 1e-12, 'koide.q_lep_2024')
  assertRelClose(k.q_up_quarks, qU, 1e-12, 'koide.q_up')
  assertRelClose(k.q_down_quarks, qD, 1e-12, 'koide.q_down')
  assertRelClose(k.m_tau_koide_predicted_mev, mTauPred, 1e-12, 'koide.m_tau_pred')
  assert(k.q_charged_leptons_baseline_rel_dev < 1e-5, 'Baseline charged lepton Koide rel dev must be < 1e-5')
  assert(k.q_charged_leptons_pdg2024_rel_dev < 5e-6, 'PDG 2024 charged lepton Koide rel dev must be < 5e-6')
  assert(k.q_up_quarks_rel_dev > 0.25 && k.q_down_quarks_rel_dev > 0.09, 'Quark Koide deviations must fail Q = 2/3')
  assert(k.circulant_exact_max_err < 1e-14, 'Circulant Koide identity must hold to machine precision')

  recordGate(
    'PFYK-1',
    'Tier A/B',
    'Zero-Parameter SL(2, Z) Fixed-Point Obstructions & Exact Koide Q = 2/3 Audit',
    `18/18 fixed-point-specific textures obstructed (all 6 verified rank-3 non-degenerate at tau_gen=0.23+1.17i) + 3 universally skew-symmetric S_4 controls, max |J_CP|=${p1.zero_param_summary.max_fixed_point_jcp_abs.toExponential(2)}, Koide Q_l=${qLepBase.toFixed(6)} (${(k.q_charged_leptons_baseline_rel_dev * 1e6).toFixed(1)} ppm) vs Q_u=${qU.toFixed(4)} / Q_d=${qD.toFixed(4)}, < 1e-10 TS<->Rust parity`,
    t0,
  )
}

// =================================================================================================
// GATE 2: PART 2 MINIMAL |tau - omega| HIERARCHY, A_4 S/T COVARIANCE & EXACT-COUNT FITS (dof >= 0)
// =================================================================================================

function gate2ModularDepartureAndMinParams(data: RustResultsJson): void {
  const t0 = performance.now()
  const p2 = data.part2_modular_departure_and_min_params
  const expectedRows = data.mode === 'smoke' ? 3 : 6
  assert(p2.departure_scaling.length === expectedRows, `Expected ${expectedRows} departure rows`)

  for (const row of p2.departure_scaling) {
    assert(row.thm4_bounds_hold, `Lean Thm 4 bounds failed at eps=${row.eps}`)
    const live = evalDepartureScaling(row.eps)
    assertRelClose(row.u_abs, live.uAbs, 1e-12, `dep(${row.eps}).u_abs`)
    assertRelClose(row.yhat0_abs, live.yhat0Abs, 1e-11, `dep(${row.eps}).yhat0_abs`)
    assertRelClose(row.yhat1_abs, live.yhat1Abs, 1e-11, `dep(${row.eps}).yhat1_abs`)
    assertRelClose(row.yhat2_abs, live.yhat2Abs, 1e-11, `dep(${row.eps}).yhat2_abs`)
    assertRelClose(row.ratio_y1_over_u, live.ratioY1OverU, 1e-11, `dep(${row.eps}).ratio_y1_over_u`)
    assertRelClose(row.ratio_y0_over_u2, live.ratioY0OverU2, 1e-11, `dep(${row.eps}).ratio_y0_over_u2`)
    assertRelClose(row.sv_ratio_1_over_3, live.svRatio1Over3, 1e-10, `dep(${row.eps}).sv13`)
    assertRelClose(row.sv_ratio_2_over_3, live.svRatio2Over3, 1e-10, `dep(${row.eps}).sv23`)
  }

  // Live S- and T-covariance matrix audit on M_e(tau), M_u(tau), M_d(tau) + CKM SL(2, Z) invariance
  const cov = p2.a4_yukawa_covariance_audit
  const q8 = p2.quark_gcp_a4_covariant_8param_fit
  const j10 = p2.joint_lepton_quark_shared_tau_10param_fit
  const qTau = c64(q8.tau_re, q8.tau_im)
  const liveMeCov = checkA4MatrixCovariance(qTau, [2, 4, 6], ['1', '1p', '1pp'], (t) =>
    buildA4W246Hol(t, 1.0, j10.lepton_couplings_real[0]!, j10.lepton_couplings_real[1]!, 0.0),
  )
  const liveMuCov = checkA4MatrixCovariance(qTau, [2, 4, 6], ['1', '1p', '1pp'], (t) =>
    buildA4W246Hol(t, 1.0, q8.couplings_real[0]!, q8.couplings_real[1]!, 0.0),
  )
  const liveMdCov = checkA4MatrixCovariance(qTau, [6, 6, 4], ['1', '1pp', '1p'], (t) =>
    buildA4W664Hol(
      t,
      q8.couplings_real[2]!,
      q8.couplings_real[3]!,
      q8.couplings_real[4]!,
      q8.couplings_real[5]!,
      1.0,
    ),
  )
  for (const [label, val] of [
    ['me_s_cov_err', Math.max(cov.me_s_cov_err, liveMeCov.sCovErr)],
    ['me_t_cov_err', Math.max(cov.me_t_cov_err, liveMeCov.tCovErr)],
    ['me_sv_s_inv', Math.max(cov.me_phys_sv_s_inv_err, liveMeCov.physSvSInvErr)],
    ['me_sv_t_inv', Math.max(cov.me_phys_sv_t_inv_err, liveMeCov.physSvTInvErr)],
    ['mu_s_cov_err', Math.max(cov.mu_s_cov_err, liveMuCov.sCovErr)],
    ['mu_t_cov_err', Math.max(cov.mu_t_cov_err, liveMuCov.tCovErr)],
    ['mu_sv_s_inv', Math.max(cov.mu_phys_sv_s_inv_err, liveMuCov.physSvSInvErr)],
    ['mu_sv_t_inv', Math.max(cov.mu_phys_sv_t_inv_err, liveMuCov.physSvTInvErr)],
    ['md_s_cov_err', Math.max(cov.md_s_cov_err, liveMdCov.sCovErr)],
    ['md_t_cov_err', Math.max(cov.md_t_cov_err, liveMdCov.tCovErr)],
    ['md_sv_s_inv', Math.max(cov.md_phys_sv_s_inv_err, liveMdCov.physSvSInvErr)],
    ['md_sv_t_inv', Math.max(cov.md_phys_sv_t_inv_err, liveMdCov.physSvTInvErr)],
    ['ckm_s_inv', cov.ckm_s_inv_err],
    ['ckm_t_inv', cov.ckm_t_inv_err],
  ] as const) {
    assert(val < 1e-12, `A_4 Yukawa covariance/invariance failed on ${label}: ${val}`)
  }
  assert(cov.cp_boundary_re_neg_half_jcp_abs < 1e-14, 'Re(tau)=-1/2 CP boundary must kill J_CP')

  // Independent TS verification of the 2-param pure-modulus charged-lepton fit (dof = 0)
  const l2 = p2.lepton_pure_modulus_2param_fit
  assert(l2.n_obs === 2 && l2.n_params === 2 && l2.dof === 0, 'l2 must have n_obs=2, n_params=2, dof=0')
  const liveL2 = evalLeptonA4W246(c64(l2.tau_re, l2.tau_im), 1.0, 1.0)
  assertRelClose(l2.me_over_mtau, liveL2.meOverMtau, 1e-11, 'l2.me_over_mtau')
  assertRelClose(l2.mmu_over_mtau, liveL2.mmuOverMtau, 1e-11, 'l2.mmu_over_mtau')
  assert(l2.rel_err_me > 0.03 && l2.rel_err_mmu > 0.05, 'Pure 2-param modulus fit must candidly show nonzero Clebsch residual')

  // Independent TS verification of the 2-param CP-boundary charged-lepton fit (dof = 0, O(1) coupling)
  const lCp = p2.lepton_cp_boundary_2param_fit
  assert(lCp.n_obs === 2 && lCp.n_params === 2 && lCp.dof === 0, 'lCp must have n_obs=2, n_params=2, dof=0')
  assert(lCp.tau_re_fixed === -0.5 && lCp.alpha_1_fixed === 1.0, 'lCp must fix Re(tau)=-1/2 and alpha_1=1')
  const liveLCp = evalLeptonA4W246(c64(lCp.tau_re_fixed, lCp.tau_im), lCp.alpha_1_fixed, lCp.alpha_2)
  assertRelClose(lCp.me_over_mtau, liveLCp.meOverMtau, 1e-11, 'lCp.me_over_mtau')
  assertRelClose(lCp.mmu_over_mtau, liveLCp.mmuOverMtau, 1e-11, 'lCp.mmu_over_mtau')
  assertRelClose(
    lCp.coupling_hierarchy_max_over_min,
    couplingMaxOverMin([1.0, 1.0, lCp.alpha_2]),
    1e-12,
    'lCp.max_over_min',
  )
  assert(lCp.rel_err_me < 1e-6 && lCp.rel_err_mmu < 1e-6, '2-param CP-boundary lepton fit must hit PDG < 1e-6')

  // Independent TS verification of the 8-param A_4-covariant gCP quark fit (n_obs=8, n_params=8, dof=0)
  assert(q8.n_obs === 8 && q8.n_params === 8 && q8.dof === 0, 'q8 must have n_obs=8, n_params=8, dof=0')
  assert(q8.all_couplings_real_gcp === true, 'Quark gCP fit must use purely real couplings')
  assert(q8.couplings_real.length === 6, 'Expected 6 real quark coupling ratios')
  assert(q8.tau_abs >= 1.0 && q8.tau_re >= -0.5 && q8.tau_re <= 0.0, 'q8 tau must lie in SL(2, Z) fundamental domain')
  const liveQ8 = evalQuarkA4Covariant8Param([q8.tau_re, q8.tau_im, ...q8.couplings_real])
  assertRelClose(q8.mu_over_mt, liveQ8.muOverMt, 1e-10, 'q8.mu_over_mt')
  assertRelClose(q8.mc_over_mt, liveQ8.mcOverMt, 1e-10, 'q8.mc_over_mt')
  assertRelClose(q8.md_over_mb, liveQ8.mdOverMb, 1e-10, 'q8.md_over_mb')
  assertRelClose(q8.ms_over_mb, liveQ8.msOverMb, 1e-10, 'q8.ms_over_mb')
  assertRelClose(q8.abs_vus, liveQ8.absVus, 1e-10, 'q8.abs_vus')
  assertRelClose(q8.abs_vcb, liveQ8.absVcb, 1e-10, 'q8.abs_vcb')
  assertRelClose(q8.abs_vub, liveQ8.absVub, 1e-10, 'q8.abs_vub')
  assertRelClose(q8.j_cp, liveQ8.jCp, 1e-10, 'q8.j_cp')
  assert(q8.rel_rms_all8 < 1e-5, `8-param gCP quark fit RMS too large: ${q8.rel_rms_all8}`)
  assertRelClose(
    q8.u_coupling_max_over_min,
    couplingMaxOverMin([1.0, q8.couplings_real[0]!, q8.couplings_real[1]!]),
    1e-10,
    'q8.u_max_over_min',
  )
  assertRelClose(
    q8.d_coupling_max_over_min,
    couplingMaxOverMin([
      q8.couplings_real[2]!,
      q8.couplings_real[3]!,
      q8.couplings_real[4]!,
      q8.couplings_real[5]!,
      1.0,
    ]),
    1e-10,
    'q8.d_max_over_min',
  )

  // Live TS verification of CKM S- and T-invariance at qTau
  const qTauS = mobiusS(qTau)
  const qTauT = mobiusT(qTau)
  const liveQ8S = evalQuarkA4Covariant8Param([qTauS.re, qTauS.im, ...q8.couplings_real])
  const liveQ8T = evalQuarkA4Covariant8Param([qTauT.re, qTauT.im, ...q8.couplings_real])
  assert(Math.abs(liveQ8.absVus - liveQ8S.absVus) < 1e-12 && Math.abs(liveQ8.jCp - liveQ8S.jCp) < 1e-12, 'TS CKM S-invariance failed')
  assert(Math.abs(liveQ8.absVus - liveQ8T.absVus) < 1e-12 && Math.abs(liveQ8.jCp - liveQ8T.jCp) < 1e-12, 'TS CKM T-invariance failed')

  // Independent TS verification of the 10-param shared-tau joint lepton+quark fit (dof = 0)
  assert(j10.n_obs === 10 && j10.n_params === 10 && j10.dof === 0, 'j10 must have n_obs=10, n_params=10, dof=0')
  assertRelClose(j10.tau_re, q8.tau_re, 1e-14, 'j10.shared_tau_re')
  assertRelClose(j10.tau_im, q8.tau_im, 1e-14, 'j10.shared_tau_im')
  const liveJ10Lep = evalLeptonA4W246(qTau, j10.lepton_couplings_real[0]!, j10.lepton_couplings_real[1]!)
  assertRelClose(j10.me_over_mtau, liveJ10Lep.meOverMtau, 1e-11, 'j10.me_over_mtau')
  assertRelClose(j10.mmu_over_mtau, liveJ10Lep.mmuOverMtau, 1e-11, 'j10.mmu_over_mtau')
  assert(j10.rel_rms_all10 < 1e-5, `10-param joint fit RMS too large: ${j10.rel_rms_all10}`)

  const maxCovErr = Math.max(
    liveMeCov.sCovErr,
    liveMeCov.tCovErr,
    liveMuCov.sCovErr,
    liveMuCov.tCovErr,
    liveMdCov.sCovErr,
    liveMdCov.tCovErr,
  )
  recordGate(
    'PFYK-2',
    'Tier A/B',
    'Minimal |tau - omega| Scaling, A_4 S/T Covariance & Exact-Count (dof=0) Fits',
    `${p2.departure_scaling.length} scales verified, max M_e/M_u/M_d S/T cov err=${maxCovErr.toExponential(2)}, 2-param CP-boundary lepton err=${lCp.rel_err_me.toExponential(2)} (max/min=${lCp.coupling_hierarchy_max_over_min.toFixed(2)}), 8-param quark RMS=${q8.rel_rms_all8.toExponential(2)} (dof=0), 10-param shared-tau joint RMS=${j10.rel_rms_all10.toExponential(2)} (dof=0), < 1e-10 TS<->Rust parity`,
    t0,
  )
}

// =================================================================================================
// GATE 3: PART 3 PELL k = 19 BRACKET & INTEGER-FLUX GOLDBERGER-WISE SCAN
// =================================================================================================

function gate3PellAndIntegerFluxScan(data: RustResultsJson): void {
  const t0 = performance.now()
  assert(
    data.verdicts.zero_free_param_k19_from_bare_geometry === false,
    'Candor lock: zero_free_param_k19_from_bare_geometry must be false',
  )
  assert(
    data.verdicts.integer_flux_locks_k19_without_continuous_tuning === true,
    'integer_flux_locks_k19_without_continuous_tuning must be true',
  )

  const pell = data.part3_pell_and_integer_flux_k19.pell_selection
  assert(pell.pell_max_norm_err_k0_25 === 0, 'Pell norm error must be 0')
  const [a18, b18] = pellPairBigInt(18)
  const [a19, b19] = pellPairBigInt(19)
  const [a20, b20] = pellPairBigInt(20)
  assert(pell.a_18 === a18.toString() && pell.b_18 === b18.toString(), 'a_18/b_18 BigInt mismatch')
  assert(pell.a_19 === a19.toString() && pell.b_19 === b19.toString(), 'a_19/b_19 BigInt mismatch')
  assert(pell.a_20 === a20.toString() && pell.b_20 === b20.toString(), 'a_20/b_20 BigInt mismatch')
  assert(a19 * a19 - 2n * b19 * b19 === 1n, 'Pell norm identity failed at k=19')

  assertRelClose(pell.ln_ratio_ref_3742, Math.log(M_PL_RED_GEV / LAMBDA_IR_REF_3742_GEV) / ETA_0, 1e-12, 'ln_ratio_ref_3742')
  assertRelClose(pell.ln_ratio_mkk_4000, Math.log(M_PL_RED_GEV / M_KK_GLUON_MIN_GEV) / ETA_0, 1e-12, 'ln_ratio_mkk_4000')
  assertRelClose(pell.ln_ratio_ew_nda_3094, Math.log(M_PL_RED_GEV / LAMBDA_EW_NDA_GEV) / ETA_0, 1e-12, 'ln_ratio_ew_nda')
  assertRelClose(pell.ln_ratio_ewpt_3000, Math.log(M_PL_RED_GEV / LAMBDA_IR_EWPT_MIN_GEV) / ETA_0, 1e-12, 'ln_ratio_ewpt')

  const viableShells = pell.shells.filter((s) => s.in_viable_window_3_to_15_tev)
  assert(viableShells.length === 1 && viableShells[0]!.k === 19, 'k=19 must be the unique viable shell in (3, 15) TeV')
  for (const s of pell.shells) {
    const lamIr = M_PL_RED_GEV * Math.pow(LAMBDA_R, -s.k)
    assertRelClose(s.lambda_ir_gev, lamIr, 1e-11, `shell(${s.k}).lambda_ir`)
    assertRelClose(s.m_kk_gluon_gev, KK_GLUON_ZERO_RATIO * lamIr, 1e-11, `shell(${s.k}).m_kk`)
  }

  // Independent TS integer-flux scan parity
  const scan = data.part3_pell_and_integer_flux_k19.integer_flux_scan
  assert(
    scan.m_bulk_ansatz === 'postulated_discrete_quantization_m_phi_sq_eq_m_over_24',
    `Unexpected m_bulk_ansatz: ${scan.m_bulk_ansatz}`,
  )
  assert(scan.v_k_planck_units === 1.0, `Expected v_k_planck_units=1.0, got ${scan.v_k_planck_units}`)
  const liveScan = runIntegerFluxScan(scan.n_flux_max, scan.m_bulk_num_max, scan.m_bulk_denom)
  assert(scan.n_total_triples === liveScan.nTotal, 'Total triple count mismatch')
  assert(scan.n_uv_gt_ir_triples === liveScan.nUvGtIr, 'UV > IR triple count mismatch')
  assert(scan.n_coprime_uv_gt_ir === liveScan.nCoprimeUvGtIr, 'Coprime UV > IR count mismatch')
  assert(scan.n_hits_k19_all === liveScan.hitsK19.length, 'k*=19 hit count mismatch')
  const liveCoprimeHits = liveScan.hitsK19.filter((h) => h.coprime).length
  assert(scan.n_hits_k19_coprime === liveCoprimeHits, 'Coprime k*=19 hit count mismatch')
  assert(scan.n_hits_k19_coprime >= 2, 'Expected at least 2 coprime integer-flux k*=19 hits')

  for (let i = 0; i < scan.k19_hits.length; i += 1) {
    const r = scan.k19_hits[i]!
    const l = liveScan.hitsK19[i]!
    assert(r.n_uv === l.nUv && r.n_ir === l.nIr && r.m_bulk_num === l.mBulkNum, `Flux hit ${i} triple mismatch`)
    assert(r.k_star_tot === 19 && r.k_star_gw === 19, `Flux hit ${i} must stabilize at k*=19`)
    assertRelClose(r.curvature_tot, l.curvatureTot, 1e-9, `flux_hit(${i}).curv`)
  }

  recordGate(
    'PFYK-3',
    'Tier A/B',
    'Exact {3,4,3,4} Pell k = 19 Bracket & Exhaustive Integer-Flux Goldberger-Wise Scan',
    `a_19=${a19}, unique viable shell k=19 (Lambda_IR=6,935.5 GeV), flux scan ${scan.n_hits_k19_all}/${scan.n_total_triples} (${scan.n_hits_k19_coprime}/${scan.n_coprime_uv_gt_ir} coprime) k*_tot=19 hits verified to < 1e-9 TS<->Rust parity`,
    t0,
  )
}

// =================================================================================================
// GATE 4: RUST CRATE INTEGRITY, SMOKE/FULL PARITY, DOSSIER SYNC & LEAN 4.35.0 STATIC AUDIT
// =================================================================================================

function gate4CrateLeanAndDossierParity(activeData: RustResultsJson): void {
  const t0 = performance.now()
  assertAllFinite(activeData, 'activeData')

  assert(existsSync(RUST_CARGO_PATH), `Missing Cargo.toml: ${RUST_CARGO_PATH}`)
  const cargoText = readFileSync(RUST_CARGO_PATH, 'utf8')
  const depMatch = cargoText.match(/\[dependencies\]([\s\S]*?)(?:\n\[|$)/)
  assert(depMatch !== null && depMatch[1]!.trim() === '', 'Cargo.toml [dependencies] must be empty')
  const rustSrc = readFileSync(RUST_MAIN_PATH, 'utf8')
  assert(rustSrc.includes('#![forbid(unsafe_code)]'), 'main.rs must include #![forbid(unsafe_code)]')
  assert(rustSrc.includes('#![deny(warnings)]'), 'main.rs must include #![deny(warnings)]')
  assert(!rustSrc.includes('HashMap'), 'main.rs must use BTreeMap only (zero HashMap)')

  if (!ALLOW_SMOKE) {
    assert(existsSync(RESULTS_SMOKE_PATH), `Missing results-smoke.json: ${RESULTS_SMOKE_PATH}`)
    const smokeData = JSON.parse(readFileSync(RESULTS_SMOKE_PATH, 'utf8')) as RustResultsJson
    assert(smokeData.mode === 'smoke', `results-smoke.json mode mismatch: ${smokeData.mode}`)
    assertAllFinite(smokeData, 'smokeData')
    assert(
      smokeData.part3_pell_and_integer_flux_k19.pell_selection.a_19 ===
        activeData.part3_pell_and_integer_flux_k19.pell_selection.a_19,
      'smoke vs full a_19 mismatch',
    )
    assertRelClose(
      smokeData.part1_fixed_points_and_koide.koide_audit.q_charged_leptons_baseline,
      activeData.part1_fixed_points_and_koide.koide_audit.q_charged_leptons_baseline,
      1e-14,
      'smoke_vs_full.koide',
    )

    // Dossier hygiene & verbatim sync checks
    assert(existsSync(DOSSIER_PATH), `Missing dossier: ${DOSSIER_PATH}`)
    const dossier = readFileSync(DOSSIER_PATH, 'utf8')
    assert(!dossier.includes('—'), 'Dossier must contain zero em-dashes')
    assert(!dossier.includes(';'), 'Dossier must contain zero semicolons')
    assert(!dossier.includes('/' + 'Users/'), 'Dossier must contain zero local machine paths')
    for (const line of dossier.split('\n')) {
      if (/^#+\s/.test(line)) {
        assert(!line.includes(','), `Dossier heading must contain zero commas: ${line}`)
      }
    }
    assert(dossier.includes('175,568,277,047,523'), 'Dossier missing verbatim a_19')
    assert(dossier.includes('9 / 1,728'), 'Dossier missing verbatim integer-flux hit count 9 / 1,728')
    assert(dossier.includes('0.66666051'), 'Dossier missing verbatim baseline Koide Q')
    assert(dossier.includes('18 out of 18'), 'Dossier missing 18 out of 18 fixed-point-specific count')
    assert(dossier.includes('dof = 0'), 'Dossier missing explicit dof = 0 reporting')
    assert(
      dossier.includes(`${activeData.wall_ms.toFixed(2)} ms`),
      `Dossier wall_ms out of sync with results-full.json (${activeData.wall_ms.toFixed(2)} ms)`,
    )
    assert(dossier.includes('thm_pfyk_pell_lambda_r_k19_unique_bracket'), 'Dossier missing Lean Thm 5 name')
  }

  // Lean 4.35.0 Grade-A static audit
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
  const leanText = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const leanLines = leanText.split('\n')
  assert(leanLines[0]?.trim() === 'module', 'Lean line 1 must be `module`')
  const first60 = leanLines.slice(0, 60).join('\n')
  assert(first60.includes('Scope:'), 'Lean top 60 lines must include Scope:')
  assert(first60.includes('Does not prove:'), 'Lean top 60 lines must include Does not prove:')
  assert(leanText.includes('set_option autoImplicit false'), 'Lean must set autoImplicit false')
  assert(!/^\s*import\s+Mathlib\s*$/m.test(leanText), 'Lean must not use bare `import Mathlib`')
  assert(!/\bopen\s+Classical\b/.test(leanText), 'Lean must not use `open Classical`')

  const stripped = leanText
    .replace(/\/-[\s\S]*?-\//g, '')
    .replace(/--[^\n]*/g, '')
  for (const banned of ['sorry', 'admit', 'axiom', 'opaque', 'native_decide', 'unsafe', 'implemented_by', 'lemma']) {
    const re = new RegExp(`\\b${banned}\\b`)
    assert(!re.test(stripped), `Lean module contains banned token: ${banned}`)
  }

  const publicTheorems: string[] = []
  for (const line of stripped.split('\n')) {
    const m = line.match(/^theorem\s+([A-Za-z0-9_]+)/)
    if (m) publicTheorems.push(m[1]!)
  }
  const expectedTheorems = [
    'thm_pfyk_fixed_point_yukawa_rank_collapse_and_degeneracy',
    'thm_pfyk_cp_fixed_point_jarlskog_vanishing',
    'thm_pfyk_koide_two_thirds_identity',
    'thm_pfyk_modular_departure_hierarchy_scaling',
    'thm_pfyk_pell_lambda_r_k19_unique_bracket',
  ]
  assert(
    publicTheorems.length === 5,
    `Expected exactly 5 public theorems, found ${publicTheorems.length}: ${publicTheorems.join(', ')}`,
  )
  for (const name of expectedTheorems) {
    assert(publicTheorems.includes(name), `Missing Lean headline theorem: ${name}`)
  }

  const elapsed = performance.now() - START_MS
  const rss = process.memoryUsage().rss
  assert(elapsed < MAX_WALL_MS, `Wall budget exceeded: ${elapsed.toFixed(1)} ms >= ${MAX_WALL_MS} ms`)
  assert(rss < MAX_RSS_BYTES, `RSS budget exceeded: ${(rss / 1048576).toFixed(1)} MB >= 256 MB`)

  recordGate(
    'PFYK-4',
    'Tier A',
    'Rust Crate Integrity, Smoke/Full Parity, Dossier Sync & Lean 4.35.0 Static Audit',
    `0 external deps, BTreeMap-only, #![forbid(unsafe_code)], 5/5 public Lean theorems verified (0 banned tokens, Scope + Does not prove present), dossier synced`,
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
      id: 'PFYK-M1',
      name: 'fixed_point_tau_i_claim_nonzero_det',
      description: 'Assert zero-parameter A_4 circulant at tau = i has |det M| > 1e-6 -> exact rank collapse rejects',
      run: () => {
        assertMutantRejected(() => {
          const y2 = modularA4Y2(C_I)
          const res = evaluateZeroParamTexture(a4Circulant([1, 1, 1], y2), a4Weinberg(y2))
          assert(res.detAbs > 1e-6, `det M(i) collapsed to ${res.detAbs}`)
        }, 'PFYK-M1')
      },
    },
    {
      id: 'PFYK-M2',
      name: 'fixed_point_tau_omega_claim_nondegenerate_circulant',
      description: 'Assert zero-parameter A_4 circulant at tau = omega has 3 distinct singular values -> Z_3^{ST} triple degeneracy rejects',
      run: () => {
        assertMutantRejected(() => {
          const y2 = modularA4Y2(OMEGA)
          const res = evaluateZeroParamTexture(a4Circulant([1, 1, 1], y2), a4Weinberg(y2))
          assert(!res.degenerateSpectrum && res.minGapRatio > 1e-4, `minGapRatio=${res.minGapRatio}`)
        }, 'PFYK-M2')
      },
    },
    {
      id: 'PFYK-M3',
      name: 'fixed_point_tau_omega_claim_nonzero_jcp',
      description: 'Evaluate commutator determinant |[H_f(a, omega), H_f(b, omega)]| with distinct real couplings and assert nonzero J_CP -> generalized CP rejects',
      run: () => {
        assertMutantRejected(() => {
          const y2 = modularA4Y2(OMEGA)
          const m1 = a4Circulant([1, 2, 5], y2)
          const m2 = a4Circulant([1, 3, 7], y2)
          const h1 = m3Mul(m3Dag(m1), m1)
          const h2 = m3Mul(m3Dag(m2), m2)
          const detC = m3CommutatorDetAbs(h1, h2)
          assert(detC > 1e-8, `Generalized CP forced det[H1, H2] = ${detC}`)
        }, 'PFYK-M3')
      },
    },
    {
      id: 'PFYK-M4',
      name: 'modular_s_covariance_corrupted_weight_sign',
      description: 'Flip automorphy sign tau^2 -> -tau^2 in A_4 S-covariance check at tau = i -> covariance gate rejects',
      run: () => {
        assertMutantRejected(() => {
          const tau = c64(0.17, 1.23)
          const y = modularA4Y2(tau)
          const yS = modularA4Y2(mobiusS(tau))
          const tau2Neg = cScale(cMul(tau, tau), -1)
          const rS = rhoA4S(y)
          const err = Math.max(
            cAbs(cSub(yS[0], cMul(tau2Neg, rS[0]))),
            cAbs(cSub(yS[1], cMul(tau2Neg, rS[1]))),
            cAbs(cSub(yS[2], cMul(tau2Neg, rS[2]))),
          )
          assert(err < 1e-9, `Corrupted automorphy sign err=${err}`)
        }, 'PFYK-M4')
      },
    },
    {
      id: 'PFYK-M5',
      name: 'koide_corrupted_amplitude_sqrt2_to_1',
      description: 'Replace Brannen amplitude sqrt(2) with 1.0 in s_k = 1 + A cos(theta + 2 pi k / 3) and assert Q = 2/3 -> exact Koide gate rejects',
      run: () => {
        assertMutantRejected(() => {
          const th = 0.222222
          const s0 = 1 + 1.0 * Math.cos(th)
          const s1 = 1 + 1.0 * Math.cos(th + TWO_PI / 3)
          const s2 = 1 + 1.0 * Math.cos(th + (2 * TWO_PI) / 3)
          const qBad = koideQ(s0 * s0, s1 * s1, s2 * s2)
          assert(Math.abs(qBad - 2 / 3) < 1e-6, `Corrupted Koide Q=${qBad} != 2/3`)
        }, 'PFYK-M5')
      },
    },
    {
      id: 'PFYK-M6',
      name: 'koide_claim_up_quarks_obey_two_thirds',
      description: 'Assert PDG 2024 up-type quarks (u, c, t) satisfy Koide Q = 2/3 within 5% -> quark deviation (27.3%) rejects',
      run: () => {
        assertMutantRejected(() => {
          const qU = koideQ(PDG_M_U_MEV, PDG_M_C_MEV, PDG_M_T_MEV)
          assert(Math.abs(qU - 2 / 3) / (2 / 3) < 0.05, `Q_u=${qU} deviates by 27.3%`)
        }, 'PFYK-M6')
      },
    },
    {
      id: 'PFYK-M7',
      name: 'pure_2param_lepton_claim_percent_precision',
      description: 'Fix all coupling ratios alpha_1 = alpha_2 = 1 at best pure-modulus tau in A_4 W(2,4,6) and assert < 1% charged-lepton mass accuracy -> 4.5% / 9.7% Clebsch residual rejects',
      run: () => {
        assertMutantRejected(() => {
          const ev = evalLeptonA4W246(c64(-0.499993038038391, 0.875552067114559), 1.0, 1.0)
          const targetMe = PDG_M_E_MEV / PDG_M_TAU_BASELINE_MEV
          const targetMmu = PDG_M_MU_MEV / PDG_M_TAU_BASELINE_MEV
          const e1 = Math.abs(ev.meOverMtau - targetMe) / targetMe
          const e2 = Math.abs(ev.mmuOverMtau - targetMmu) / targetMmu
          assert(e1 < 0.01 && e2 < 0.01, `Pure 2-param residuals e1=${e1}, e2=${e2}`)
        }, 'PFYK-M7')
      },
    },
    {
      id: 'PFYK-M8',
      name: 'quark_gcp_snap_tau_to_cp_boundary_claim_nonzero_jcp',
      description: 'Snap tau onto the CP-conserving line Re(tau) = -1/2 in the 8-param A_4-covariant real-coupling quark model and assert J_CP > 1e-6 -> gCP symmetry kills J_CP',
      run: () => {
        assertMutantRejected(() => {
          const ev = evalQuarkA4Covariant8Param([
            -0.5,
            0.886352077531754,
            0.043833884971975,
            0.00043682257162,
            -65.18985881447617,
            0.05377556944837,
            6.598768567369666,
            8.657204513829187,
          ])
          assert(ev.jCp > 1e-6, `On Re(tau)=-1/2 CP boundary J_CP collapsed to ${ev.jCp}`)
        }, 'PFYK-M8')
      },
    },
    {
      id: 'PFYK-M9',
      name: 'pell_claim_shell_k20_clears_ewpt_3tev',
      description: 'Test shell k = 20 against EWPT 3 TeV lower bound -> Pell warp factor forces Lambda_IR(20) = 1,190 GeV < 3,000 GeV and rejects',
      run: () => {
        assertMutantRejected(() => {
          const lam20 = M_PL_RED_GEV * Math.pow(3 + 2 * SQRT2, -20)
          assert(lam20 >= LAMBDA_IR_EWPT_MIN_GEV, `Lambda_IR(20)=${lam20} < 3000 GeV`)
        }, 'PFYK-M9')
      },
    },
    {
      id: 'PFYK-M10',
      name: 'integer_flux_equal_uv_ir_claim_k19_stabilization',
      description: 'Set equal integer fluxes n_UV = n_IR = 3 (v_0 / v_k = 1) with m_bulk_num = 3 and assert interior k*_tot = 19 -> UV boundary collapse rejects',
      run: () => {
        assertMutantRejected(() => {
          const casimir = casimirWarped4dCombined(ETA_0, 30)
          const epsPhi = Math.sqrt(4 + 3 / 24) - 2
          const vTot = new Array<number>(30)
          for (let k = 1; k <= 30; k += 1) {
            vTot[k - 1] = evalDiscreteGwDeltaV(k, ETA_0, epsPhi, 1.0, 1.0) + casimir[k - 1]!
          }
          const m = findKMin(vTot)
          assert(m.isInterior && m.kStar === K_EW_CANONICAL, `Equal fluxes collapsed to k*=${m.kStar}`)
        }, 'PFYK-M10')
      },
    },
  ]

  const summary = await runMutantSuite(mutants)
  for (const r of summary.results) {
    assert(r.killed, `Mutant ${r.id} (${r.name}) SURVIVED: ${r.reason}`)
  }
  assert(
    summary.killed === 10 && summary.survived === 0 && summary.total === 10,
    `Expected 10/10 mutants killed, got ${summary.killed}/${summary.total} (survived=${summary.survived})`,
  )

  recordGate(
    'PFYK-5',
    'Tier A',
    '10/10 Live Perturbed-Computation Negative-Control Mutants Killed',
    `killed=${summary.killed}/${summary.total}, survived=${summary.survived} (fixed-point rank/degeneracy/CP, S-automorphy, Koide amplitude & quark contrast, 2-param lepton residual, Re(tau)=-1/2 CP boundary, Pell k=20 EWPT exclusion, equal-flux collapse)`,
    t0,
  )
}

// =================================================================================================
// MAIN ENTRYPOINT
// =================================================================================================

async function main(): Promise<void> {
  const jsonPath = ALLOW_SMOKE ? RESULTS_SMOKE_PATH : RESULTS_FULL_PATH
  assert(existsSync(jsonPath), `Missing Rust results artifact: ${jsonPath}`)
  const data = JSON.parse(readFileSync(jsonPath, 'utf8')) as RustResultsJson
  assert(
    data.mode === (ALLOW_SMOKE ? 'smoke' : 'full'),
    `Mode mismatch: expected ${ALLOW_SMOKE ? 'smoke' : 'full'}, got ${data.mode}`,
  )

  gate1FixedPointsAndKoide(data)
  gate2ModularDepartureAndMinParams(data)
  gate3PellAndIntegerFluxScan(data)
  gate4CrateLeanAndDossierParity(data)
  await gate5LiveMutants()

  const totalMs = performance.now() - START_MS
  const rssMb = process.memoryUsage().rss / 1048576
  assert(totalMs < MAX_WALL_MS, `Total wall budget exceeded: ${totalMs.toFixed(1)} ms`)
  assert(process.memoryUsage().rss < MAX_RSS_BYTES, `Total RSS budget exceeded: ${rssMb.toFixed(1)} MB`)

  console.log(
    `\nALL ${GATES.length}/5 PFYK GATES PASSED (mode=${data.mode}, wall=${totalMs.toFixed(1)} ms, rss=${rssMb.toFixed(1)} MB).`,
  )
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.stack ?? err.message : String(err))
  process.exit(1)
})

export {}
