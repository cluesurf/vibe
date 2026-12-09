// =================================================================================================
// DISCRETE FLUX CC LANDSCAPE, 2T MODULAR RIGIDITY, k*_tot = 19 LOCK, AND CLINICAL META VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins + local code/physics/* + code/verify/mutant, zero external packages),
// strictly deterministic (zero RNG), strict TypeScript clean (--strict --noUncheckedIndexedAccess
// --noUnusedLocals --noUnusedParameters), zero cwd dependence (import.meta.url), fast (< 4.5 s,
// < 240 MB RSS), fail-closed (hard assert() on every gate), supporting full + `--allow-smoke`
// modes, ending with `export {}`.
//
// Mirrors the five Lean 4.35.0 public headline theorems in
// `code/proof/Vibe/DiscreteFluxCCLandscapeModularRigidityAndClinicalMetaAudit.lean`:
//   1. `thm_fcy_bousso_polchinski_m640_flux_density_below_1e122`
//   2. `thm_fcy_2t_modular_yukawa_min_continuous_parameter_rigidity`
//   3. `thm_fcy_warp_shell_k19_unique_integer_diophantine_intersection`
//   4. `thm_fcy_stouffer_and_obrien_fleming_familywise_error_control`
//   5. `thm_fcy_cc_yukawa_k19_and_prospective_clinical_tier_c_honesty`
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  ARCHIVE_SHA256_PINS,
  B2_M640,
  J_ACTIVE_BP,
  TAU_DS_IM,
  TAU_DS_RE,
  audit2TWeight7Weight8Covariance,
  auditQuarkPairSl2zInvariance,
  auditQuarkSectorMatrixStCovariance,
  bpLog10SpacingAndVacua,
  buildWarped3434FluxSpectrum,
  cNew,
  chernoffLog10NNonnegUpperBound,
  eval2TFormsExt,
  eval3StageGroupSeq,
  evalQuarkPair,
  evaluateExactIntegerFluxWitness,
  evaluateWarpShells16To22,
  normalCdf,
  normalInvCdf,
  runLiveHumanMetaAudit,
  solveCoupledRStar,
  solveDeltaFor3StagePower,
  solveFutilityZForCp,
  solveObf3StageConstant,
  solveWarped3434FluxWitness,
  studentTCritTwoSided,
  studentTTwoSidedTail,
  verifyArchiveSha256Bytes,
  weightSectorNParams,
} from '../../code/physics/discrete-flux-cc-landscape-modular-rigidity-and-clinical-meta-audit'
import {
  assertMutantRejected,
  assertNumericMutantRejected,
  runMutantSuite,
  type MutantCase,
} from '../../code/verify/mutant'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const REPO_ROOT = resolve(__dirname, '..', '..')

const ALLOW_SMOKE = process.argv.includes('--allow-smoke')
const MODE: 'smoke' | 'full' = ALLOW_SMOKE ? 'smoke' : 'full'

let passedChecks = 0

function assert(cond: boolean, message: string): void {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${message}`)
  }
  passedChecks++
}

function assertClose(actual: number, expected: number, tol: number, label: string): void {
  const scale = Math.max(1, Math.abs(expected))
  const err = Math.abs(actual - expected) / scale
  assert(
    Number.isFinite(actual) && Number.isFinite(expected) && err <= tol,
    `${label}: actual=${actual} expected=${expected} relErr=${err.toExponential(3)} > tol=${tol.toExponential(3)}`,
  )
}

interface LopoJson {
  n_subjects: number
  mean_awake: number
  mean_unconscious: number
  awake_gt_unconscious_count: number
  wilcoxon_n_nonzero: number
  wilcoxon_w_plus: number
  wilcoxon_w_minus: number
  wilcoxon_z_approx: number
  wilcoxon_p_exact_greater: number
  wilcoxon_p_exact_two_sided: number
  raw_roc_auc: number
  lopo_roc_auc_midpoint: number
  lopo_unpaired_acc_midpoint: number
  lopo_unpaired_acc_youden: number
  lopo_paired_acc: number
}

interface RustResults {
  schema: string
  mode: string
  wall_ms: number
  part1_bousso_polchinski_cc_landscape: {
    b2_m640: number
    canonical_j_distinct_benchmark: number
    witness_j_active_channels: number
    canonical_j256_q24_log10_delta_lambda_signed: number
    canonical_j256_q24_log10_n_vacua_ball_signed: number
    canonical_j256_q24_log10_delta_lambda_distinct: number
    canonical_j256_q24_log10_delta_lambda_distinct_unrescaled: number
    canonical_j256_q24_log10_n_vacua_ball_distinct: number
    canonical_j256_q24_chernoff_log10_n_nonneg_upper_bound: number
    canonical_j128_q48_log10_delta_lambda_distinct: number
    canonical_j128_q48_log10_n_vacua_ball_distinct: number
    contrast_j128_q24_log10_delta_lambda_signed: number
    contrast_j128_q24_log10_delta_lambda_distinct: number
    contrast_j128_q24_log10_n_vacua_ball_distinct: number
    contrast_j128_q24_chernoff_log10_n_nonneg_upper_bound: number
    contrast_j128_q24_clears_1e122_distinct: boolean
    bp_density_grid: Array<{
      j_channels: number
      q_label: string
      q_value: number
      q_crit_stirling_signed: number
      q_crit_stirling_distinct: number
      log10_delta_lambda_signed_half: number
      log10_delta_lambda_signed_unrescaled: number
      log10_n_vacua_ball_signed: number
      log10_delta_lambda_distinct_half: number
      log10_delta_lambda_distinct_unrescaled: number
      log10_n_vacua_ball_distinct: number
      chernoff_log10_n_nonneg_upper_bound: number
      clears_1e122_distinct_half: boolean
      clears_1e125_distinct_half: boolean
    }>
    track1a_unwarped_uniform_landscape: {
      distinct_charges: number
      bp_log10_delta_lambda_signed: number
      bp_log10_delta_lambda_distinct: number
      bp_log10_n_vacua_ball_distinct: number
      mitm_list_width: number
      mitm_positive_ds: boolean
      mitm_log10_abs_lambda: number
      mitm_delta_int_hex: string
      mitm_max_n: number
      denef_douglas_np_hardness_applies_to_uniform_search: boolean
    }
    track1b_warped_3434_exact_integer_witness: {
      distinct_charges: number
      max_shell_depth: number
      min_warped_charge_log10: number
      min_warped_weight_log10: number
      precision_bits: number
      supplied_target_offset_planck4: number
      window_1e122_int_hex: string
      delta_int_hex: string
      lambda_star_planck4: number
      log10_lambda_star: number
      strictly_in_0_to_1e122_window: boolean
      max_n_star: number
      l1_norm_n_star: number
      single_quantum_flip_exits_count: number
      n_star_vector: number[]
      target_offset_is_supplied_not_predicted: boolean
      tractability_is_geometric_mixed_radix_not_uniform_np_solution: boolean
      assumes_hidden_throat_warped_cycles_beyond_k19: boolean
      zero_free_param_cc_tuning: boolean
    }
    zero_free_param_cc_tuning: boolean
  }
  part2_modular_rigidity_and_k19_lock: {
    part2a_2t_modular_yukawa_rigidity: {
      tau_ds_re: number
      tau_ds_im: number
      weight7_weight8_max_cov_err: number
      sector_matrix_st_max_cov_err: number
      winners_max_sl2z_dchi2: number
      winners_max_sl2z_djcp: number
      all_overconstrained_max_sl2z_rel_dchi2: number
      all_overconstrained_max_sl2z_dobs: number
      unbiased_identical_search_all_13_overconstrained: boolean
      opt_4_8_chi2: number
      opt_4_8_mu_mt: number
      opt_4_8_mc_mt: number
      opt_4_8_v_us: number
      opt_4_8_jcp: number
      opt_4_8_comm_det_abs: number
      opt_4_8_max_abs_coupling: number
      opt_4_8_sl2z_max_dchi2: number
      opt_4_8_sl2z_max_djcp: number
      opt_4_8_best_params: number[]
      opt_6_6_chi2: number
      opt_6_6_mu_mt: number
      opt_6_6_mc_mt: number
      opt_6_6_v_us: number
      opt_6_6_jcp: number
      opt_6_6_comm_det_abs: number
      opt_6_6_max_abs_coupling: number
      opt_6_6_sl2z_max_dchi2: number
      opt_6_6_sl2z_max_djcp: number
      opt_6_6_best_params: number[]
      opt_8_4_chi2: number
      opt_8_4_mu_mt: number
      opt_8_4_mc_mt: number
      opt_8_4_v_us: number
      opt_8_4_jcp: number
      opt_8_4_comm_det_abs: number
      opt_8_4_max_abs_coupling: number
      opt_8_4_sl2z_max_dchi2: number
      opt_8_4_sl2z_max_djcp: number
      opt_8_4_best_params: number[]
      ablation_single_op_comm_det: number
      ablation_block_diag_vcb: number
      ablation_block_diag_vub: number
      ablation_block_diag_jcp: number
      ablation_block_diag_comm_det: number
      ablation_anti_only_md_over_ms: number
      algebraic_min_dimless_couplings_combined_ud: number
      empirical_pdg_min_dimless_couplings_combined_ud: number
      discrete_weight_grid_16: Array<{
        k_u: number
        k_d: number
        n_params_u: number
        n_params_d: number
        n_params_total: number
        dof_quark: number
        is_overconstrained: boolean
        unoptimized_underconstrained: boolean
        chi2: number | null
        chi2_per_dof: number | null
        jcp: number | null
        max_abs_coupling: number | null
        sl2z_max_dchi2: number | null
        sl2z_max_djcp: number | null
        sl2z_max_dobs: number | null
        passes_overconstrained_chi2_lt_2: boolean
      }>
      overconstrained_chi2_lt_2_winners: string[]
      overconstrained_max_weight_le_6_winners: string[]
      unique_overconstrained_winner_at_max_weight_le_6_is_6_6: boolean
      zero_free_param_sm_yukawas: boolean
    }
    part2b_k19_diophantine_lock: {
      lambda_warp: number
      uv_anchor_m_pl_red_gev: number
      unreduced_m_pl_gev: number
      unreduced_m_pl_k19_lambda_ir_gev: number
      unreduced_m_pl_k20_lambda_ir_gev: number
      unreduced_m_pl_viable_shells_intersection: number[]
      hard_experimentally_excluded_shells_16_to_22: number[]
      naturalness_disfavored_not_excluded_shells_16_to_22: number[]
      shells_16_to_22: Array<{
        k: number
        pell_a: string
        pell_b: string
        lambda_ir_gev: number
        m_kk_gluon_gev: number
        s_tree: number
        delta_bg_top_loop: number
        pass_ewpt_st: boolean
        pass_lhc_kk_gluon: boolean
        pass_naturalness_15tev_bg500: boolean
        pass_all_three_bounds: boolean
      }>
      viable_shells_intersection: number[]
      unique_viable_shell_is_19: boolean
      k18_over_k19_naturalness_ratio: number
      gw_casimir_9_4_2_r_star: number
      gw_casimir_9_4_2_k_star_tot: number
      gw_casimir_9_4_2_abs_diff_19: number
      coprime_triples_scanned: number
      coprime_k19_lock_count: number
      zero_free_param_k19_from_bare_geometry: boolean
    }
  }
  part3_clinical_meta_and_obrien_fleming: {
    archive_sha256_pins: Record<string, string | boolean>
    subject_deduplication: {
      raw_archive_subject_records: number
      overlap_ds004370_ecog_ccep: number
      overlap_ds005620_rest_tms: number
      overlap_disjoint_perturbation_cohorts: number
      n_indep_perturbation_humans: number
      n_unique_consciousness_humans: number
      n_unique_affective_humans: number
      n_unique_total_humans_all_8_archives: number
    }
    perturbation_meta_analysis: {
      ds004370_ccep_16ms: LopoJson
      ds004370_ccep_32ms: LopoJson
      ds005620_tms_pci_full: LopoJson
      ds005620_tms_pci_40ms: LopoJson
      ds005620_tms_pci_clean10: LopoJson
      n_indep_disjoint_humans: number
      fisher_chi2_df4: number
      fisher_p_combined: number
      stouffer_z_equal_weight: number
      stouffer_p_equal_weight: number
      stouffer_w1_n: number
      stouffer_w2_n: number
      stouffer_weights_sq_sum: number
      stouffer_z_n_weighted: number
      stouffer_p_n_weighted: number
      stratified_perm_exceed_count: number
      stratified_perm_two_sided_count: number
      stratified_perm_total_configs: number
      stratified_perm_t_obs: number
      stratified_perm_p_exact_one_sided_greater: number
      stratified_perm_p_exact_two_sided: number
    }
    resting_consciousness_summary: {
      ds004541_clinical_anesthesia: {
        n_subjects: number
        wilcoxon_base_gt_loc_p: number
        wilcoxon_roc_gt_loc_p: number
        lopo_roc_auc_midpoint: number
      }
      sleep_edfx_physiological_sleep: {
        n_subjects: number
        wilcoxon_wake_gt_nrem_p: number
        lopo_roc_auc_midpoint: number
      }
    }
    affective_meta_analysis: {
      ds002721_n_subjects: number
      ds002721_total_trials: number
      ds003751_n_subjects: number
      ds003751_clean_scalp_trials: number
      ds003751_emg_val_p_two: number
      n_indep_affective_humans: number
      stouffer_bg_val_z: number
      stouffer_bg_val_p_gt: number
      stouffer_faa_val_z: number
      stouffer_faa_val_p_gt: number
    }
    obrien_fleming_irb_design: {
      obf_theory_regime: string
      k_stages: number
      info_fractions: number[]
      target_fwer_two_sided: number
      c_obf_constant: number
      z_efficacy_bounds: number[]
      alpha_incremental: number[]
      alpha_sum_exact: number
      fwer_abs_err: number
      quad_64_vs_128_max_err: number
      inflation_factor_power_80: number
      inflation_factor_power_90: number
      delta_90_obf: number
      futility_cp_threshold: number
      z_futility_nonbinding: number[]
      fwer_with_binding_futility: number
      power_90_with_futility: number
      expected_n_frac_under_h1_at_delta90: number
      expected_n_frac_under_h0: number
      exp34_affective_seeg_protocol: {
        design_cohens_d: number
        n_max_subjects: number
        delta_actual: number
        stage_looks_n: number[]
        exact_power_3stage_efficacy_only: number
        expected_n_h1_efficacy_only: number
        exact_power_3stage_with_futility: number
        expected_n_h1_with_futility: number
        wilcoxon_stage1_min_p_two_sided: number
        wilcoxon_stage2_min_p_two_sided: number
        stage1_exact_wilcoxon_rejection_achievable: boolean
        student_t_final_obf_power_at_n27: number
        student_t_n_max_for_90pct_power: number
      }
      exp35_callosotomy_tms_protocol: {
        design_cohens_d: number
        n_max_per_arm: number
        n_max_total_two_arms: number
        delta_actual: number
        stage_looks_per_arm: number[]
        exact_power_3stage_efficacy_only: number
        expected_n_per_arm_h1_efficacy_only: number
        exact_power_3stage_with_futility: number
        expected_n_per_arm_h1_with_futility: number
        wilcoxon_stage1_min_p_two_sided: number
        wilcoxon_stage2_min_p_two_sided: number
        stage1_exact_wilcoxon_rejection_achievable: boolean
        student_t_final_obf_power_at_n12_per_arm: number
      }
      prospective_clinical_exp34_exp35_completed: boolean
    }
    prospective_clinical_exp34_exp35_completed: boolean
  }
  epistemic_boundaries: {
    discrete_bp_cc_window_realized: boolean
    minimal_max_weight_6_2t_unique_overconstrained: boolean
    warp_shell_k19_diophantine_unique_under_m_pl_red: boolean
    multicohort_human_meta_and_obf_irb_ready: boolean
    zero_free_param_cc_tuning: boolean
    zero_free_param_sm_yukawas: boolean
    zero_free_param_k19_from_bare_geometry: boolean
    prospective_clinical_exp34_exp35_completed: boolean
  }
}

function stripLeanComments(src: string): string {
  const noBlock = src.replace(/\/-[\s\S]*?-\//g, '')
  return noBlock.replace(/--.*$/gm, '')
}

async function main(): Promise<void> {
  const tStart = performance.now()
  console.log(
    `[discrete-flux-cc-landscape-modular-rigidity-and-clinical-meta-audit] mode=${MODE}`,
  )

  const rustDir = join(REPO_ROOT, 'code', 'compute', 'physics', 'flux-cc-yukawa-clinical-rust')
  const fullPath = join(rustDir, 'results-full.json')
  const smokePath = join(rustDir, 'results-smoke.json')
  const activePath = MODE === 'smoke' ? smokePath : fullPath

  assert(existsSync(fullPath), `Missing full Rust JSON: ${fullPath}`)
  assert(existsSync(smokePath), `Missing smoke Rust JSON: ${smokePath}`)

  const r = JSON.parse(readFileSync(activePath, 'utf8')) as RustResults
  const rFull = JSON.parse(readFileSync(fullPath, 'utf8')) as RustResults
  const rSmoke = JSON.parse(readFileSync(smokePath, 'utf8')) as RustResults

  assert(r.schema === 'vibe-flux-cc-yukawa-k19-clinical-meta-v1', `Unexpected schema: ${r.schema}`)
  assert(r.mode === MODE, `Expected mode=${MODE}, got ${r.mode}`)
  assert(rFull.wall_ms > 0 && rFull.wall_ms < 20000, `Full Rust wall time too high: ${rFull.wall_ms}`)

  // --------------------------------------------------------------------------
  // GATE FCY-1: Exact 2^J-Quotiented Bousso-Polchinski & 513-Bit Integer Witness
  // --------------------------------------------------------------------------
  const r1 = r.part1_bousso_polchinski_cc_landscape
  assert(
    r1.b2_m640 === B2_M640 &&
      r1.canonical_j_distinct_benchmark === 256 &&
      r1.witness_j_active_channels === J_ACTIVE_BP,
    'M_640 b_2=953, canonical distinct J=256, witness J=128',
  )

  const bp256Q24 = bpLog10SpacingAndVacua(256, 256 * Math.log(1 / 24), 1, true)
  const bp256Q24Unresc = bpLog10SpacingAndVacua(256, 256 * Math.log(1 / 24), 1, false)
  const bp128Q48 = bpLog10SpacingAndVacua(128, 128 * Math.log(1 / 48), 1, true)
  const bp128Q24 = bpLog10SpacingAndVacua(128, 128 * Math.log(1 / 24), 1, true)
  const chernoff128Q24 = chernoffLog10NNonnegUpperBound(128, 1 / 24, 1)
  const chernoff256Q24 = chernoffLog10NNonnegUpperBound(256, 1 / 24, 1)
  const bpJ2Unresc = bpLog10SpacingAndVacua(2, 0, 1, false)

  assertClose(Math.pow(10, bpJ2Unresc.log10DeltaLambdaSigned), 1 / Math.PI, 1e-12, 'Exact J=2 unrescaled = 1/pi')
  assertClose(bp256Q24.log10DeltaLambdaDistinct, r1.canonical_j256_q24_log10_delta_lambda_distinct, 1e-11, 'BP J=256 q=1/24 distinct Delta')
  assertClose(bp256Q24Unresc.log10DeltaLambdaDistinct, r1.canonical_j256_q24_log10_delta_lambda_distinct_unrescaled, 1e-11, 'BP J=256 q=1/24 unrescaled distinct Delta')
  assertClose(bp256Q24.log10NVacuaBallDistinct, r1.canonical_j256_q24_log10_n_vacua_ball_distinct, 1e-11, 'BP J=256 q=1/24 distinct N_ball')
  assertClose(chernoff256Q24, r1.canonical_j256_q24_chernoff_log10_n_nonneg_upper_bound, 1e-10, 'Chernoff J=256 q=1/24 UB')
  assertClose(bp128Q48.log10DeltaLambdaDistinct, r1.canonical_j128_q48_log10_delta_lambda_distinct, 1e-11, 'BP J=128 q=1/48 distinct Delta')
  assertClose(bp128Q24.log10DeltaLambdaDistinct, r1.contrast_j128_q24_log10_delta_lambda_distinct, 1e-11, 'Contrast J=128 q=1/24 distinct Delta')
  assertClose(chernoff128Q24, r1.contrast_j128_q24_chernoff_log10_n_nonneg_upper_bound, 1e-10, 'Chernoff J=128 q=1/24 UB')

  assert(bp256Q24.log10DeltaLambdaDistinct < -164.0, 'J=256 q=1/24 must clear 10^{-164} AFTER 2^256 quotient')
  assert(bp256Q24.log10NVacuaBallDistinct > 162.0, 'J=256 q=1/24 distinct vacua > 10^{162}')
  assert(
    bp128Q24.log10DeltaLambdaDistinct > -102.5 &&
      chernoff128Q24 < 109.0 &&
      r1.contrast_j128_q24_clears_1e122_distinct === false,
    'Candid contrast: J=128 q=1/24 MUST fail 10^{-122} once 2^{128} sign degeneracy is removed',
  )

  const spectrum = buildWarped3434FluxSpectrum()
  assert(spectrum.distinctCount === J_ACTIVE_BP, 'All 128 warped charges must be distinct')
  const tsSolved = solveWarped3434FluxWitness(spectrum)
  const w1b = r1.track1b_warped_3434_exact_integer_witness
  const tsFromRustVec = evaluateExactIntegerFluxWitness(spectrum, w1b.n_star_vector)
  assert(
    tsSolved.deltaIntHex === w1b.delta_int_hex && tsFromRustVec.deltaIntHex === w1b.delta_int_hex,
    'Bit-for-bit 513-bit witness hex parity',
  )
  assert(
    tsSolved.window1e122IntHex === w1b.window_1e122_int_hex &&
      tsSolved.strictlyIn0To1e122Window &&
      w1b.strictly_in_0_to_1e122_window,
    'Exact integer witness lands strictly inside (0, 10^{-122} M_Pl^4]',
  )
  assertClose(tsSolved.lambdaStarPlanck4, w1b.lambda_star_planck4, 1e-11, 'Lambda(n_*) parity')
  assert(
    w1b.target_offset_is_supplied_not_predicted &&
      w1b.tractability_is_geometric_mixed_radix_not_uniform_np_solution &&
      w1b.assumes_hidden_throat_warped_cycles_beyond_k19 &&
      r1.zero_free_param_cc_tuning === false,
    'Track 1B candid disclosure flags and zero_free_param_cc_tuning = false',
  )
  console.log(
    `  [PASS] FCY-1: 2^J-quotiented BP (J=256 q=1/24 Delta_distinct=10^${bp256Q24.log10DeltaLambdaDistinct.toFixed(2)}, J=128 q=1/24 Chernoff UB=10^${chernoff128Q24.toFixed(2)}<10^122) & 513-bit witness Lambda=${tsSolved.lambdaStarPlanck4.toExponential(6)}`,
  )

  // --------------------------------------------------------------------------
  // GATE FCY-2: Covariant 2T Yukawa Rigidity ((4,8), (6,6), (8,4)) & Pell k=19 Lock
  // --------------------------------------------------------------------------
  const r2a = r.part2_modular_rigidity_and_k19_lock.part2a_2t_modular_yukawa_rigidity
  const r2b = r.part2_modular_rigidity_and_k19_lock.part2b_k19_diophantine_lock

  const tauTest = cNew(0.27, 1.31)
  const tsCovErr = audit2TWeight7Weight8Covariance(tauTest)
  const tsSectorMatCovErr = auditQuarkSectorMatrixStCovariance(tauTest)
  assert(tsCovErr < 1e-12 && r2a.weight7_weight8_max_cov_err < 1e-12, 'Weight 7/8 2T multiplet covariance')
  assert(
    tsSectorMatCovErr < 1e-12 && r2a.sector_matrix_st_max_cov_err < 1e-12,
    'All 8 (k, is_up) quark sector matrix-level S and T covariance < 1e-12',
  )
  assert(weightSectorNParams(4, true) === 2, 'k_u = 4 includes legal 2T-covariant Y1\'^(4) giving n_u(4) = 2')

  const tauDs = cNew(TAU_DS_RE, TAU_DS_IM)
  const fDs = eval2TFormsExt(tauDs)

  // Verify exact n_u, n_d, and dof across all 16 grid rows (including all 4 k_u = 4 rows!)
  for (const g of r2a.discrete_weight_grid_16) {
    const expNu = weightSectorNParams(g.k_u, true)
    const expNd = weightSectorNParams(g.k_d, false)
    assert(
      g.n_params_u === expNu &&
        g.n_params_d === expNd &&
        g.n_params_total === expNu + expNd &&
        g.dof_quark === 8 - (expNu + expNd),
      `Exact 2T operator count and dof on (${g.k_u},${g.k_d})`,
    )
  }

  // Independently re-evaluate ALL THREE dof=1 pairs (4,8), (6,6), and (8,4) in TS + live SL(2, Z) invariance!
  assert(r2a.unbiased_identical_search_all_13_overconstrained === true, 'Unbiased 13-pair search flag')
  const tsOpt48 = evalQuarkPair(fDs, tauDs, 4, 8, r2a.opt_4_8_best_params)
  const tsOpt66 = evalQuarkPair(fDs, tauDs, 6, 6, r2a.opt_6_6_best_params)
  const tsOpt84 = evalQuarkPair(fDs, tauDs, 8, 4, r2a.opt_8_4_best_params)
  assertClose(tsOpt48.chi2, r2a.opt_4_8_chi2, 1e-7, 'Unbiased covariant (4,8) chi2 parity')
  assertClose(tsOpt48.jcp, r2a.opt_4_8_jcp, 1e-9, 'Unbiased covariant (4,8) J_CP parity')
  assertClose(tsOpt66.chi2, r2a.opt_6_6_chi2, 1e-7, 'Unbiased covariant (6,6) chi2 parity')
  assertClose(tsOpt66.jcp, r2a.opt_6_6_jcp, 1e-9, 'Unbiased covariant (6,6) J_CP parity')
  assertClose(tsOpt84.chi2, r2a.opt_8_4_chi2, 1e-7, 'Unbiased covariant (8,4) chi2 parity')
  assertClose(tsOpt84.jcp, r2a.opt_8_4_jcp, 1e-9, 'Unbiased covariant (8,4) J_CP parity')
  assert(tsOpt48.chi2 < 2.0 && tsOpt66.chi2 < 2.0, 'Both covariant (4,8) and (6,6) pass chi^2/dof < 2.0')
  assert(tsOpt84.chi2 > 1000.0, 'True SL(2,Z)-covariant (8,4) with Y1\'^(8) fails J_CP (chi^2 > 1000)')

  // Live physical SL(2, Z) invariance (tau -> tau + 1 and tau -> -1/tau) on EVERY winner & (8,4)
  const sl2z48 = auditQuarkPairSl2zInvariance(tauDs, 4, 8, r2a.opt_4_8_best_params)
  const sl2z66 = auditQuarkPairSl2zInvariance(tauDs, 6, 6, r2a.opt_6_6_best_params)
  const sl2z84 = auditQuarkPairSl2zInvariance(tauDs, 8, 4, r2a.opt_8_4_best_params)
  assert(
    sl2z48.maxDchi2 < 1e-9 &&
      sl2z48.maxDjcp < 1e-12 &&
      r2a.opt_4_8_sl2z_max_dchi2 < 1e-9 &&
      r2a.opt_4_8_sl2z_max_djcp < 1e-12 &&
      sl2z66.maxDchi2 < 1e-9 &&
      sl2z66.maxDjcp < 1e-12 &&
      r2a.opt_6_6_sl2z_max_dchi2 < 1e-9 &&
      r2a.opt_6_6_sl2z_max_djcp < 1e-12 &&
      r2a.winners_max_sl2z_dchi2 < 1e-9 &&
      r2a.winners_max_sl2z_djcp < 1e-12 &&
      sl2z84.maxRelDchi2 < 1e-10 &&
      sl2z84.maxDobs < 1e-12,
    'Physical SL(2, Z) invariance (|Delta chi^2| < 1e-9, |Delta J_CP| < 1e-12) on every winning pair and covariant (8,4)',
  )

  // Verify null emission on all 3 underconstrained dof <= 0 pairs & exact covariant winner sets
  const underRows = r2a.discrete_weight_grid_16.filter((g) => g.dof_quark <= 0)
  assert(
    underRows.length === 3 &&
      underRows.every(
        (g) =>
          g.unoptimized_underconstrained &&
          g.chi2 === null &&
          g.chi2_per_dof === null &&
          g.jcp === null &&
          g.sl2z_max_dchi2 === null &&
          !g.passes_overconstrained_chi2_lt_2,
      ),
    'All 3 dof <= 0 pairs must emit null (not 0.0) for chi2/dof',
  )
  assert(
    r2a.overconstrained_chi2_lt_2_winners.length === 2 &&
      r2a.overconstrained_chi2_lt_2_winners.includes('(4,8)') &&
      r2a.overconstrained_chi2_lt_2_winners.includes('(6,6)') &&
      !r2a.overconstrained_chi2_lt_2_winners.includes('(8,4)') &&
      r2a.overconstrained_max_weight_le_6_winners.length === 1 &&
      r2a.overconstrained_max_weight_le_6_winners[0] === '(6,6)' &&
      r2a.unique_overconstrained_winner_at_max_weight_le_6_is_6_6 &&
      r2a.algebraic_min_dimless_couplings_combined_ud === 3 &&
      r2a.empirical_pdg_min_dimless_couplings_combined_ud === 7 &&
      r2a.zero_free_param_sm_yukawas === false,
    'Exact covariant winner sets ((4,8) & (6,6); unique (6,6) at max weight <= 6) and algebraic(3)/PDG(7) separation',
  )

  // Live algebraic ablations (scale-independent light-generation block-diagonal regime)
  const pBlockDiag = [1e-4, -1.3e-4, 0, 9e-5, -1.1e-4, 7e-5, 0]
  const tsBlockDiag = evalQuarkPair(fDs, tauDs, 6, 6, pBlockDiag)
  assert(
    tsBlockDiag.vCb < 1e-14 &&
      tsBlockDiag.vUb < 1e-14 &&
      tsBlockDiag.jcp < 1e-15 &&
      tsBlockDiag.commDetAbs < 1e-10 &&
      r2a.ablation_block_diag_vcb === 0 &&
      r2a.ablation_block_diag_vub === 0 &&
      r2a.ablation_block_diag_jcp === 0,
    'Block-diagonal ablation kills V_cb, V_ub, J_CP, and det[Hu,Hd]',
  )
  const pAntiOnly = [
    r2a.opt_6_6_best_params[0]!,
    r2a.opt_6_6_best_params[1]!,
    r2a.opt_6_6_best_params[2]!,
    0,
    0,
    0.005,
    0,
  ]
  const tsAntiOnly = evalQuarkPair(fDs, tauDs, 6, 6, pAntiOnly)
  assertClose(tsAntiOnly.mdMb / tsAntiOnly.msMb, 1.0, 1e-12, 'Antisymmetric-only m_d/m_s = 1')

  // Part 2B: Pell k=19 under M_Pl_red + unreduced M_Pl shift to k=20 + hard exclusion vs naturalness
  const tsShells = evaluateWarpShells16To22()
  assert(
    tsShells.viableShells.length === 1 &&
      tsShells.viableShells[0] === 19 &&
      tsShells.unreducedMPlViableShells.length === 1 &&
      tsShells.unreducedMPlViableShells[0] === 20 &&
      r2b.unique_viable_shell_is_19 &&
      r2b.unreduced_m_pl_viable_shells_intersection.length === 1 &&
      r2b.unreduced_m_pl_viable_shells_intersection[0] === 20 &&
      r2b.hard_experimentally_excluded_shells_16_to_22.join(',') === '20,21,22' &&
      r2b.naturalness_disfavored_not_excluded_shells_16_to_22.join(',') === '16,17,18',
    'Unique k=19 under M_Pl_red, UV-anchor shift to k=20 under M_Pl, and hard exclusion vs naturalness separation',
  )
  assertClose(tsShells.unreducedMPlK20LambdaIrGev, r2b.unreduced_m_pl_k20_lambda_ir_gev, 1e-10, 'Unreduced M_Pl k=20 Lambda_IR')
  assertClose(tsShells.k18OverK19NaturalnessRatio, r2b.k18_over_k19_naturalness_ratio, 1e-10, 'k=18/k=19 ratio = lambda_R^2')
  const tsCoupled942 = solveCoupledRStar(9, 4, 2)
  assertClose(tsCoupled942.rStar, r2b.gw_casimir_9_4_2_r_star, 1e-10, 'Coupled (9,4,2) r_star')
  assert(r2b.zero_free_param_k19_from_bare_geometry === false, 'zero_free_param_k19_from_bare_geometry = false')
  console.log(
    `  [PASS] FCY-2: Covariant 2T sector S/T err=${tsSectorMatCovErr.toExponential(2)}, winners (4,8) chi2=${tsOpt48.chi2.toFixed(4)} & (6,6) chi2=${tsOpt66.chi2.toFixed(4)} (covariant (8,4)=${tsOpt84.chi2.toFixed(1)}, SL(2,Z) dchi2=${Math.max(sl2z48.maxDchi2, sl2z66.maxDchi2).toExponential(2)}), Pell k=19 under M_Pl_red`,
  )

  // --------------------------------------------------------------------------
  // GATE FCY-3: Live 8-Archive SHA-256 Human Meta & Protocol-Specific OBF Design
  // --------------------------------------------------------------------------
  const r3 = r.part3_clinical_meta_and_obrien_fleming
  const tsMeta = runLiveHumanMetaAudit(REPO_ROOT)

  assert(r3.archive_sha256_pins['all_8_pins_verified'] === true, 'All 8 Rust SHA-256 pins verified')
  for (const spec of ARCHIVE_SHA256_PINS) {
    assert(
      tsMeta.verifiedSha256[spec.key] === spec.expectedSha256 &&
        r3.archive_sha256_pins[spec.key] === spec.expectedSha256,
      `SHA-256 pin parity on ${spec.filename}`,
    )
  }

  const d3 = r3.subject_deduplication
  assert(
    tsMeta.rawArchiveSubjectRecords === 113 &&
      d3.raw_archive_subject_records === 113 &&
      tsMeta.nIndepPerturbationHumans === 19 &&
      d3.n_indep_perturbation_humans === 19 &&
      tsMeta.overlapDisjointPerturb === 0 &&
      tsMeta.nUniqueTotalHumans === 94 &&
      d3.n_unique_total_humans_all_8_archives === 94,
    'Exact deduplication (113 raw -> 94 unique, 19 disjoint perturb, 0 overlap)',
  )

  const pm = r3.perturbation_meta_analysis
  assertClose(tsMeta.ccep32Lopo.lopoRocAucMidpoint, pm.ds004370_ccep_32ms.lopo_roc_auc_midpoint, 1e-10, 'CCEP 32ms LOPO AUC')
  assertClose(tsMeta.tmsFullLopo.lopoRocAucMidpoint, pm.ds005620_tms_pci_full.lopo_roc_auc_midpoint, 1e-10, 'TMS full LOPO AUC')
  assertClose(tsMeta.tms40Lopo.lopoRocAucMidpoint, pm.ds005620_tms_pci_40ms.lopo_roc_auc_midpoint, 1e-10, 'TMS 40ms LOPO AUC')
  assertClose(tsMeta.fisherChi2Df4, pm.fisher_chi2_df4, 1e-10, 'Fisher chi2')
  assertClose(tsMeta.stoufferZNWeighted, pm.stouffer_z_n_weighted, 1e-10, 'Stouffer Z N-weighted')
  assert(
    tsMeta.stratifiedPermExceed === 4 &&
      pm.stratified_perm_exceed_count === 4 &&
      tsMeta.stratifiedPermTwoSidedCount === 8 &&
      pm.stratified_perm_two_sided_count === 8 &&
      tsMeta.stratifiedPermTotal === 524288,
    'Exact midrank stratified permutation counts: 4/524288 one-sided, 8/524288 two-sided',
  )
  assertClose(tsMeta.stratifiedPermPExactOneSidedGreater, pm.stratified_perm_p_exact_one_sided_greater, 1e-12, 'Stratified perm one-sided p')
  assertClose(tsMeta.stratifiedPermPExactTwoSided, pm.stratified_perm_p_exact_two_sided, 1e-12, 'Stratified perm two-sided p')
  assertClose(tsMeta.affectiveBgStoufferZ, r3.affective_meta_analysis.stouffer_bg_val_z, 1e-10, 'Affective BG Z')
  assertClose(tsMeta.ds003751EmgPTwo, r3.affective_meta_analysis.ds003751_emg_val_p_two, 1e-12, 'EMG control p')

  // Independent OBF + protocol-specific EXP-34 & EXP-35 drift + Student-t & Wilcoxon Stage-1 floor
  const obf64 = solveObf3StageConstant(0.05, 64)
  const obf128 = solveObf3StageConstant(0.05, 128)
  const rObf = r3.obrien_fleming_irb_design
  assert(rObf.obf_theory_regime === 'asymptotic_known_variance_gaussian_z_design', 'Explicit Gaussian z-design label')
  assertClose(obf128.cObf, rObf.c_obf_constant, 1e-10, 'C_OBF parity')
  assert(Math.abs(obf128.alphaSum - 0.05) < 1e-12 && Math.abs(obf64.cObf - obf128.cObf) < 1e-12, 'OBF FWER & quadrature')
  const tsDelta90 = solveDeltaFor3StagePower(obf128.zBounds, 0.9, 64)
  const tsFut1 = solveFutilityZForCp(1 / 3, obf128.zBounds[2], tsDelta90, 0.15)
  const tsFut2 = solveFutilityZForCp(2 / 3, obf128.zBounds[2], tsDelta90, 0.15)

  // Protocol-specific EXP-34 drift check (delta_34 = 0.65 * sqrt(27))
  const e34 = rObf.exp34_affective_seeg_protocol
  const d34 = 0.65 * Math.sqrt(27)
  const p34Eff = eval3StageGroupSeq(obf128.zBounds, null, d34, 64)
  const en34Eff = 27 * ((1 / 3) * p34Eff.pEff1 + (2 / 3) * p34Eff.pEff2 + (1 - p34Eff.pEff1 - p34Eff.pEff2))
  const p34Fut = eval3StageGroupSeq(obf128.zBounds, [tsFut1, tsFut2], d34, 64)
  const en34Fut =
    27 *
    ((1 / 3) * (p34Fut.pEff1 + p34Fut.pFut1) +
      (2 / 3) * (p34Fut.pEff2 + p34Fut.pFut2) +
      (1 - p34Fut.pEff1 - p34Fut.pFut1 - p34Fut.pEff2 - p34Fut.pFut2))
  assertClose(d34, e34.delta_actual, 1e-10, 'EXP-34 delta_actual')
  assertClose(en34Eff, e34.expected_n_h1_efficacy_only, 1e-9, 'EXP-34 protocol-specific E[N] eff-only')
  assertClose(en34Fut, e34.expected_n_h1_with_futility, 1e-9, 'EXP-34 protocol-specific E[N] with-futility')
  assertClose(2 / 512, e34.wilcoxon_stage1_min_p_two_sided, 1e-12, 'EXP-34 Stage-1 Wilcoxon floor 2/2^9')
  assert(e34.stage1_exact_wilcoxon_rejection_achievable === false, 'EXP-34 Stage-1 Wilcoxon impossible')
  const tCrit34 = studentTCritTwoSided(2 * (1 - normalCdf(obf128.zBounds[2])), 26)
  const tsT34Pow = studentTTwoSidedTail(tCrit34, 26, d34)
  assertClose(tsT34Pow, e34.student_t_final_obf_power_at_n27, 1e-9, 'EXP-34 Student-t power at N=27')
  assert(e34.student_t_n_max_for_90pct_power === 30, 'EXP-34 Student-t 90% N_max = 30')

  // Protocol-specific EXP-35 drift check (delta_35 = 1.50 * sqrt(6))
  const e35 = rObf.exp35_callosotomy_tms_protocol
  const d35 = 1.5 * Math.sqrt(6)
  const p35Eff = eval3StageGroupSeq(obf128.zBounds, null, d35, 64)
  const en35Eff = 12 * ((1 / 3) * p35Eff.pEff1 + (2 / 3) * p35Eff.pEff2 + (1 - p35Eff.pEff1 - p35Eff.pEff2))
  const p35Fut = eval3StageGroupSeq(obf128.zBounds, [tsFut1, tsFut2], d35, 64)
  const en35Fut =
    12 *
    ((1 / 3) * (p35Fut.pEff1 + p35Fut.pFut1) +
      (2 / 3) * (p35Fut.pEff2 + p35Fut.pFut2) +
      (1 - p35Fut.pEff1 - p35Fut.pFut1 - p35Fut.pEff2 - p35Fut.pFut2))
  assertClose(d35, e35.delta_actual, 1e-10, 'EXP-35 delta_actual')
  assertClose(en35Eff, e35.expected_n_per_arm_h1_efficacy_only, 1e-9, 'EXP-35 protocol-specific E[N/arm] eff-only')
  assertClose(en35Fut, e35.expected_n_per_arm_h1_with_futility, 1e-9, 'EXP-35 protocol-specific E[N/arm] with-futility')
  assertClose(2 / 70, e35.wilcoxon_stage1_min_p_two_sided, 1e-12, 'EXP-35 Stage-1 Wilcoxon floor 2/C(8,4)')
  assert(e35.stage1_exact_wilcoxon_rejection_achievable === false, 'EXP-35 Stage-1 Wilcoxon impossible')
  assert(r3.prospective_clinical_exp34_exp35_completed === false, 'prospective_clinical_exp34_exp35_completed = false')
  console.log(
    `  [PASS] FCY-3: 8/8 SHA-256 verified, N_indep=19 (p_one=${tsMeta.stratifiedPermPExactOneSidedGreater.toExponential(3)}, p_two=${tsMeta.stratifiedPermPExactTwoSided.toExponential(3)}), protocol-specific E[N] EXP-34=${en34Fut.toFixed(2)} & EXP-35=${en35Fut.toFixed(2)}/arm`,
  )

  // --------------------------------------------------------------------------
  // GATE FCY-4: Smoke/Full Parity, Candid Tier C, Verbatim Dossier & Lean Audit
  // --------------------------------------------------------------------------
  assert(
    rFull.part1_bousso_polchinski_cc_landscape.track1b_warped_3434_exact_integer_witness.delta_int_hex ===
      rSmoke.part1_bousso_polchinski_cc_landscape.track1b_warped_3434_exact_integer_witness.delta_int_hex &&
      rFull.part2_modular_rigidity_and_k19_lock.part2a_2t_modular_yukawa_rigidity.overconstrained_chi2_lt_2_winners.join(',') ===
        rSmoke.part2_modular_rigidity_and_k19_lock.part2a_2t_modular_yukawa_rigidity.overconstrained_chi2_lt_2_winners.join(',') &&
      rFull.part3_clinical_meta_and_obrien_fleming.perturbation_meta_analysis.stratified_perm_two_sided_count ===
        rSmoke.part3_clinical_meta_and_obrien_fleming.perturbation_meta_analysis.stratified_perm_two_sided_count,
    'Smoke/full parity across Parts 1, 2, and 3',
  )

  const eb = r.epistemic_boundaries
  assert(
    eb.discrete_bp_cc_window_realized === true &&
      eb.minimal_max_weight_6_2t_unique_overconstrained === true &&
      eb.warp_shell_k19_diophantine_unique_under_m_pl_red === true &&
      eb.multicohort_human_meta_and_obf_irb_ready === true &&
      eb.zero_free_param_cc_tuning === false &&
      eb.zero_free_param_sm_yukawas === false &&
      eb.zero_free_param_k19_from_bare_geometry === false &&
      eb.prospective_clinical_exp34_exp35_completed === false,
    'Exact candid epistemic boundary flags',
  )

  const dossierPath = join(
    REPO_ROOT,
    'note',
    'discrete-flux-cc-landscape-modular-rigidity-and-clinical-meta-audit.md',
  )
  assert(existsSync(dossierPath), `Missing dossier: ${dossierPath}`)
  const dossier = readFileSync(dossierPath, 'utf8')
  assert(!dossier.includes('\u2014'), 'Dossier must contain zero em-dashes')
  assert(!dossier.includes(';'), 'Dossier must contain zero semicolons')
  for (const line of dossier.split('\n')) {
    if (/^#+\s/.test(line)) {
      assert(!line.includes(','), `Dossier heading must not contain commas: ${line}`)
    }
  }
  const forbiddenPathPrefix = ['/', 'Users', '/'].join('')
  const forbiddenNotesPrefix = ['note', 'project', ''].join('/')
  assert(
    !dossier.includes(forbiddenPathPrefix) && !dossier.includes('.worktree') && !dossier.includes(forbiddenNotesPrefix),
    'Dossier must contain zero local or private paths',
  )
  const requiredTokens = [
    '-164.958472014137',
    '-101.921474145663',
    '12.997433613155',
    '108.169555948743',
    '0x3c2a92bdbfc28e7c4627aa8cde1',
    'all 9 weight-7 and weight-8 multiplets (18 live',
    '1.784542896900e-14',
    '0.024753978800',
    '0.036211336024',
    '1200.201544210975',
    '3.453862196245e-12',
    '1.929953419300e-11',
    'N/A (dof <= 0, unoptimized)',
    '5965.531213323145',
    '1.525878906250e-5',
    '20.762502597468',
    '8.795732919706',
    '0.028571428571',
    '0.003906250000',
    'thm_fcy_bousso_polchinski_m640_flux_density_below_1e122',
    'thm_fcy_2t_modular_yukawa_min_continuous_parameter_rigidity',
    'thm_fcy_warp_shell_k19_unique_integer_diophantine_intersection',
    'thm_fcy_stouffer_and_obrien_fleming_familywise_error_control',
    'thm_fcy_cc_yukawa_k19_and_prospective_clinical_tier_c_honesty',
  ]
  for (const tok of requiredTokens) {
    assert(dossier.includes(tok), `Dossier missing verbatim token: ${tok}`)
  }

  // Lean 4.35.0 static invariants audit (`@[expose] public section` + exact 5 public theorems)
  const leanPath = join(
    REPO_ROOT,
    'code',
    'proof',
    'Vibe',
    'DiscreteFluxCCLandscapeModularRigidityAndClinicalMetaAudit.lean',
  )
  assert(existsSync(leanPath), `Missing Lean file: ${leanPath}`)
  const leanSrc = readFileSync(leanPath, 'utf8')
  const leanLines = leanSrc.split('\n')
  assert(leanLines[0]?.trim() === 'module', 'Lean line 1 must be `module`')
  const leanHeader60 = leanLines.slice(0, 60).join('\n')
  assert(leanHeader60.includes('Scope:'), 'Lean top 60 lines must include `Scope:`')
  assert(leanHeader60.includes('Does not prove:'), 'Lean top 60 lines must include `Does not prove:`')
  assert(leanSrc.includes('set_option autoImplicit false'), 'Lean must set autoImplicit false')
  assert(leanSrc.includes('@[expose] public section'), 'Lean must include `@[expose] public section`')

  const strippedLean = stripLeanComments(leanSrc)
  const publicTheorems = [
    ...strippedLean.matchAll(/^(?!\s*private\b)\s*(?:public\s+)?theorem\s+([A-Za-z0-9_]+)/gm),
  ].map((m) => m[1]!)
  const expectedTheorems = [
    'thm_fcy_bousso_polchinski_m640_flux_density_below_1e122',
    'thm_fcy_2t_modular_yukawa_min_continuous_parameter_rigidity',
    'thm_fcy_warp_shell_k19_unique_integer_diophantine_intersection',
    'thm_fcy_stouffer_and_obrien_fleming_familywise_error_control',
    'thm_fcy_cc_yukawa_k19_and_prospective_clinical_tier_c_honesty',
  ]
  assert(
    publicTheorems.length === 5 &&
      expectedTheorems.every((name, idx) => publicTheorems[idx] === name),
    `Expected exact 5 public theorems, found: ${publicTheorems.join(', ')}`,
  )
  const forbiddenLean = [
    /\bsorry\b/,
    /\badmit\b/,
    /^\s*axiom\b/m,
    /\bopaque\b/,
    /\bnative_decide\b/,
    /\bunsafe\b/,
    /\bimplemented_by\b/,
    /^\s*(?:public\s+|private\s+)?lemma\b/m,
    /^\s*(?:public\s+)?import\s+Mathlib\s*$/m,
    /\bopen\s+Classical\b/,
    /\bhave\s+_\s*:=/,
  ]
  for (const re of forbiddenLean) {
    assert(!re.test(strippedLean), `Lean file must not contain forbidden token ${re}`)
  }
  console.log(
    '  [PASS] FCY-4: Smoke/full parity, candid Tier C flags, verbatim dossier audit, and Lean 4.35.0 static invariants (@[expose] public section, 5 public theorems)',
  )

  // --------------------------------------------------------------------------
  // GATE FCY-5: 10/10 Live Perturbed-Computation Negative-Control Mutants Killed
  // --------------------------------------------------------------------------
  const eegDir = join(REPO_ROOT, 'note', 'data', 'eeg')
  const ccepPin = ARCHIVE_SHA256_PINS.find((p) => p.key === 'ds004370_intracranial_ccep')!

  const mutants: MutantCase[] = [
    {
      id: 'FCY-M1',
      name: 'Single integer flux quantum flip n_*[0] -> n_*[0] + 1',
      description: 'Perturbing one integer flux quantum pushes Lambda(n) strictly outside (0, 10^{-122} M_Pl^4]',
      run: () => {
        const mutN = [...tsSolved.nStar]
        mutN[0] = mutN[0]! + 1
        const evalMut = evaluateExactIntegerFluxWitness(spectrum, mutN)
        assertMutantRejected(() => evalMut.strictlyIn0To1e122Window, 'M1 single-quantum flip exits window')
      },
    },
    {
      id: 'FCY-M2',
      name: 'Drop channels from J = 256 to J = 128 at q = 1/24 after 2^J sign quotient',
      description: 'Modding out 2^{128} sign degeneracy makes J = 128, q = 1/24 fail < 10^{-122} distinct spacing',
      run: () => {
        const mutBp = bpLog10SpacingAndVacua(128, 128 * Math.log(1 / 24), 1, true)
        assertMutantRejected(
          () => mutBp.log10DeltaLambdaDistinct < -122,
          'M2 J=128 q=1/24 distinct spacing fails 10^{-122}',
        )
      },
    },
    {
      id: 'FCY-M3',
      name: 'Corrupt weight-8 2T triplet cyclic shift and inject illegal y8_1pp into M_u(k_u=8)',
      description: 'Corrupting Y_{3,2}^{(8)} or replacing legal Y_1\'^(8) with illegal Y_1\'\'^(8) breaks live 2T S/T matrix covariance and physical SL(2,Z) invariance',
      run: () => {
        const mutMultErr = audit2TWeight7Weight8Covariance(tauTest, true)
        const mutMatErr = auditQuarkSectorMatrixStCovariance(tauTest, true)
        const mutSl2z = auditQuarkPairSl2zInvariance(tauDs, 8, 4, r2a.opt_8_4_best_params, true)
        assertMutantRejected(() => mutMultErr < 1e-10, 'M3a corrupted weight-8 cyclic shift breaks T-covariance')
        assertMutantRejected(() => mutMatErr < 1e-10, 'M3b illegal y8_1pp in M_u(8) breaks matrix-level T-covariance')
        assertMutantRejected(() => mutSl2z.maxDchi2 < 1e-4, 'M3c illegal y8_1pp breaks physical SL(2,Z) chi^2 invariance')
      },
    },
    {
      id: 'FCY-M4',
      name: 'Zero off-diagonal 2T doublet columns (c_u = c_d = 0)',
      description: 'Dropping off-diagonal doublet columns destroys quark J_CP and det[H_u, H_d]',
      run: () => {
        const mutEval = evalQuarkPair(fDs, tauDs, 6, 6, pBlockDiag)
        assertNumericMutantRejected(mutEval.jcp, tsOpt66.jcp, 1e-5, 'M4 block-diag kills J_CP')
        assertMutantRejected(() => mutEval.commDetAbs > 1, 'M4 block-diag kills det[Hu,Hd]')
      },
    },
    {
      id: 'FCY-M5',
      name: 'Antisymmetric-only 2x2 down block (d_1 = d_2 = d_4 = 0)',
      description: 'Keeping only the antisymmetric 2T singlet collapses m_d / m_s to exact degeneracy 1.0',
      run: () => {
        const mutEval = evalQuarkPair(fDs, tauDs, 6, 6, pAntiOnly)
        assertNumericMutantRejected(mutEval.mdMb / mutEval.msMb, 0.05, 0.5, 'M5 antisymmetric-only m_d/m_s = 1')
      },
    },
    {
      id: 'FCY-M6',
      name: 'Shift Pell warp shell k = 19 -> 18 under M_Pl_red',
      description: 'Stepping down to k = 18 inflates top-loop fine-tuning by lambda_R^2 = 33.97x (> 500)',
      run: () => {
        const row18 = tsShells.shells.find((s) => s.k === 18)!
        assertMutantRejected(() => row18.passAllThreeBounds, 'M6 k=18 violates naturalness')
      },
    },
    {
      id: 'FCY-M7',
      name: 'Shift Pell warp shell k = 19 -> 20 under M_Pl_red',
      description: 'Stepping up to k = 20 hits hard experimental exclusions (PDG S, T and LHC KK-gluon)',
      run: () => {
        const row20 = tsShells.shells.find((s) => s.k === 20)!
        assertMutantRejected(() => row20.passEwptSt || row20.passLhcKkGluon, 'M7 k=20 hard excluded')
      },
    },
    {
      id: 'FCY-M8',
      name: 'Corrupt 1 byte of live ds004370-intracranial-ccep.json buffer',
      description: 'Mutating a single byte of an archival human EEG file triggers immediate SHA-256 rejection',
      run: () => {
        const raw = Buffer.from(readFileSync(join(eegDir, ccepPin.filename)))
        raw[0] = raw[0]! ^ 0x01
        assertMutantRejected(
          () => verifyArchiveSha256Bytes(raw, ccepPin.expectedSha256, ccepPin.filename),
          'M8 1-byte corruption caught by SHA-256 pin',
        )
      },
    },
    {
      id: 'FCY-M9',
      name: 'Invert awake vs propofol labels on ds005620 TMS-EEG cohort',
      description: 'Flipping consciousness labels destroys out-of-sample LOPO ROC AUC and Stouffer Z',
      run: () => {
        const inv = runLiveHumanMetaAudit(REPO_ROOT, true)
        assertMutantRejected(() => inv.tmsFullLopo.lopoRocAucMidpoint >= 0.5, 'M9 inverted TMS labels destroy AUC')
        assertNumericMutantRejected(inv.stoufferZNWeighted, tsMeta.stoufferZNWeighted, 3.0, 'M9 inverted TMS Z')
      },
    },
    {
      id: 'FCY-M10',
      name: 'Replace OBF bounds with naive fixed-sample z = 1.96 across all 3 looks',
      description: 'Unadjusted repeated peeking inflates 3-stage family-wise error strictly above 0.05',
      run: () => {
        const zFixed = normalInvCdf(0.975)
        const naive = eval3StageGroupSeq([zFixed, zFixed, zFixed], null, 0, 64)
        const naiveFwer = naive.pEff1 + naive.pEff2 + naive.pEff3
        assertMutantRejected(
          () => naiveFwer <= 0.0505,
          `M10 naive z=1.96 inflates 3-stage FWER to ${naiveFwer.toFixed(4)} > 0.05`,
        )
      },
    },
  ]

  const suite = await runMutantSuite(mutants)
  assert(
    suite.killed === 10 && suite.survived === 0,
    `FCY-5 mutant suite failed: killed=${suite.killed}/10 survived=${suite.survived}`,
  )
  console.log(
    `  [PASS] FCY-5: ${suite.killed}/${suite.total} live perturbed-computation negative-control mutants killed`,
  )

  const elapsedMs = performance.now() - tStart
  const rssMb = process.memoryUsage().rss / (1024 * 1024)
  assert(elapsedMs < 4500, `Wall-clock budget exceeded: ${elapsedMs.toFixed(1)} ms >= 4500 ms`)
  assert(rssMb < 240, `RSS memory budget exceeded: ${rssMb.toFixed(1)} MB >= 240 MB`)
  console.log(
    `ALL GATES PASSED (${passedChecks} checks, 10/10 mutants killed, ${elapsedMs.toFixed(1)} ms wall, ${rssMb.toFixed(1)} MB RSS).`,
  )
}

await main()

export {}
