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
  OPT_6_6_PARAMS,
  TAU_DS_IM,
  TAU_DS_RE,
  audit2TWeight7Weight8Covariance,
  bpLog10SpacingAndVacua,
  buildWarped3434FluxSpectrum,
  cNew,
  eval2TFormsExt,
  eval3StageGroupSeq,
  evalQuarkPair,
  evaluateExactIntegerFluxWitness,
  evaluateWarpShells16To22,
  normalInvCdf,
  runLiveHumanMetaAudit,
  solveCoupledRStar,
  solveDeltaFor3StagePower,
  solveFutilityZForCp,
  solveObf3StageConstant,
  solveWarped3434FluxWitness,
  verifyArchiveSha256Bytes,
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
    j_active_channels: number
    canonical_j128_q24_log10_delta_lambda: number
    canonical_j128_q24_log10_n_vacua_ball: number
    canonical_j128_q32_unrescaled_log10_delta_lambda: number
    bp_density_grid: Array<{
      j_channels: number
      q_label: string
      q_value: number
      q_crit_stirling: number
      log10_delta_lambda_half: number
      log10_delta_lambda_unrescaled: number
      log10_n_vacua_ball: number
      clears_1e122_half: boolean
      clears_1e125_half: boolean
    }>
    track1a_unwarped_uniform_landscape: {
      distinct_charges: number
      bp_log10_delta_lambda: number
      bp_log10_n_vacua_ball: number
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
      bp_log10_delta_lambda: number
      bp_log10_n_vacua_ball: number
      precision_bits: number
      window_1e122_int_hex: string
      delta_int_hex: string
      lambda_star_planck4: number
      log10_lambda_star: number
      strictly_in_0_to_1e122_window: boolean
      max_n_star: number
      l1_norm_n_star: number
      single_quantum_flip_exits_count: number
      n_star_vector: number[]
      first4_p_hex: string[]
      last4_p_hex: string[]
      zero_free_param_cc_tuning: boolean
    }
    zero_free_param_cc_tuning: boolean
  }
  part2_modular_rigidity_and_k19_lock: {
    part2a_2t_modular_yukawa_rigidity: {
      tau_ds_re: number
      tau_ds_im: number
      weight7_weight8_max_cov_err: number
      opt_6_6_chi2: number
      opt_6_6_mu_mt: number
      opt_6_6_mc_mt: number
      opt_6_6_v_us: number
      opt_6_6_jcp: number
      opt_6_6_comm_det_abs: number
      ablation_single_op_comm_det: number
      ablation_block_diag_vcb: number
      ablation_block_diag_vub: number
      ablation_block_diag_jcp: number
      ablation_block_diag_comm_det: number
      ablation_anti_only_md_over_ms: number
      min_cont_couplings_per_2p1_sector: number
      discrete_weight_grid_16: Array<{
        k_u: number
        k_d: number
        n_params_u: number
        n_params_d: number
        n_params_total: number
        dof_quark: number
        is_overconstrained: boolean
        chi2: number
        chi2_per_dof: number
        jcp: number
        passes_overconstrained_chi2_lt_2: boolean
      }>
      overconstrained_chi2_lt_2_winners: string[]
      unique_overconstrained_winner_is_6_6: boolean
      zero_free_param_sm_yukawas: boolean
    }
    part2b_k19_diophantine_lock: {
      lambda_warp: number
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
      stratified_perm_total_configs: number
      stratified_perm_t_obs: number
      stratified_perm_p_exact: number
    }
    resting_consciousness_summary: {
      ds004370_intracranial_ecog_resting: {
        n_subjects: number
        same_patients_as_ccep: boolean
        mean_awake_bipolar_u_whole: number
        mean_prop_bipolar_u_whole: number
        wilcoxon_bipolar_margin_p_gt: number
        wilcoxon_monopolar_margin_p_gt: number
      }
      ds005620_scalp_resting_propofol: {
        n_subjects: number
        overlaps_all_12_tms_subjects: boolean
        positive_u_whole_awake_count: number
        wilcoxon_raw_margin_p_gt: number
      }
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
      expected_n_frac_under_h1: number
      expected_n_frac_under_h0: number
      exp34_affective_seeg_protocol: {
        design_cohens_d: number
        n_max_subjects: number
        stage_looks_n: number[]
        exact_power_3stage: number
        expected_n_h1: number
      }
      exp35_callosotomy_tms_protocol: {
        design_cohens_d: number
        n_max_per_arm: number
        n_max_total_two_arms: number
        stage_looks_per_arm: number[]
        exact_power_3stage: number
        expected_n_per_arm_h1: number
      }
      prospective_clinical_exp34_exp35_completed: boolean
    }
    prospective_clinical_exp34_exp35_completed: boolean
  }
  epistemic_boundaries: {
    discrete_bp_cc_window_realized: boolean
    minimal_2t_weight6_unique_overconstrained: boolean
    warp_shell_k19_diophantine_unique: boolean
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
  assert(rFull.wall_ms > 0 && rFull.wall_ms < 25000, `Full Rust wall time too high: ${rFull.wall_ms}`)

  // --------------------------------------------------------------------------
  // GATE FCY-1: Exact Bousso-Polchinski b_2(M_640)=953 & 513-bit Integer Witness
  // --------------------------------------------------------------------------
  const r1 = r.part1_bousso_polchinski_cc_landscape
  assert(r1.b2_m640 === B2_M640 && r1.j_active_channels === J_ACTIVE_BP, 'M_640 b_2=953, J=128')

  const bp128Q24 = bpLog10SpacingAndVacua(J_ACTIVE_BP, J_ACTIVE_BP * Math.log(1 / 24), 1, true)
  const bp128Q32Unrescaled = bpLog10SpacingAndVacua(
    J_ACTIVE_BP,
    J_ACTIVE_BP * Math.log(1 / 32),
    1,
    false,
  )
  assertClose(
    bp128Q24.log10DeltaLambda,
    r1.canonical_j128_q24_log10_delta_lambda,
    1e-11,
    'BP J=128 q=1/24 log10 Delta_Lambda',
  )
  assertClose(
    bp128Q24.log10NVacuaBall,
    r1.canonical_j128_q24_log10_n_vacua_ball,
    1e-11,
    'BP J=128 q=1/24 log10 N_ball',
  )
  assertClose(
    bp128Q32Unrescaled.log10DeltaLambda,
    r1.canonical_j128_q32_unrescaled_log10_delta_lambda,
    1e-11,
    'BP J=128 q=1/32 unrescaled log10 Delta_Lambda',
  )
  assert(bp128Q24.log10DeltaLambda < -140.0, 'J=128 q=1/24 must clear 10^{-140} < 10^{-125}')
  assert(bp128Q24.log10NVacuaBall > 135.0, 'J=128 q=1/24 shell vacua must exceed 10^{135} > 10^{122}')

  const bpGridRowHalf = r1.bp_density_grid.find(
    (row) => row.j_channels === 128 && row.q_label === '1/2',
  )
  assert(
    bpGridRowHalf !== undefined && !bpGridRowHalf.clears_1e122_half,
    'Candid Stirling bound: J=128 q=1/2 must NOT claim 10^{-122}',
  )
  assert(
    r1.track1a_unwarped_uniform_landscape.denef_douglas_np_hardness_applies_to_uniform_search &&
      r1.track1a_unwarped_uniform_landscape.mitm_positive_ds &&
      r1.track1a_unwarped_uniform_landscape.distinct_charges === 128,
    'Track 1A uniform MITM positive dS + Denef-Douglas NP-hardness audit',
  )

  // Bit-for-bit 513-bit BigInt verification of Track 1B exact integer flux witness
  const spectrum = buildWarped3434FluxSpectrum()
  assert(spectrum.distinctCount === J_ACTIVE_BP, 'All 128 warped charges must be distinct')
  const tsSolved = solveWarped3434FluxWitness(spectrum)
  const w1b = r1.track1b_warped_3434_exact_integer_witness
  const tsFromRustVec = evaluateExactIntegerFluxWitness(spectrum, w1b.n_star_vector)

  assert(
    tsSolved.deltaIntHex === w1b.delta_int_hex && tsFromRustVec.deltaIntHex === w1b.delta_int_hex,
    `Bit-for-bit 513-bit witness hex mismatch: ts=${tsSolved.deltaIntHex} rust=${w1b.delta_int_hex}`,
  )
  assert(
    tsSolved.window1e122IntHex === w1b.window_1e122_int_hex,
    `Exact 10^{-122} integer ceiling hex mismatch`,
  )
  assert(
    tsSolved.strictlyIn0To1e122Window &&
      w1b.strictly_in_0_to_1e122_window &&
      tsSolved.lambdaStarPlanck4 > 0 &&
      tsSolved.lambdaStarPlanck4 <= 1e-122,
    'Exact integer flux witness must land strictly inside (0, 10^{-122} M_Pl^4]',
  )
  assertClose(tsSolved.lambdaStarPlanck4, w1b.lambda_star_planck4, 1e-11, 'Lambda(n_*) parity')
  assert(
    tsSolved.maxNStar === w1b.max_n_star &&
      tsSolved.l1NormNStar === w1b.l1_norm_n_star &&
      tsSolved.singleFlipExitsCount === w1b.single_quantum_flip_exits_count &&
      tsSolved.singleFlipExitsCount >= 120,
    'Exact witness integer norms and single-quantum flip sensitivity parity',
  )
  assert(
    r1.zero_free_param_cc_tuning === false && w1b.zero_free_param_cc_tuning === false,
    'Tier C honesty: zero_free_param_cc_tuning must stay false',
  )
  console.log(
    `  [PASS] FCY-1: Bousso-Polchinski M_640 (b_2=953, Delta_Lambda=10^${bp128Q24.log10DeltaLambda.toFixed(2)}) & bit-for-bit 513-bit exact witness Lambda(n_*)=${tsSolved.lambdaStarPlanck4.toExponential(6)}`,
  )

  // --------------------------------------------------------------------------
  // GATE FCY-2: 2T Modular Yukawa Rigidity & Unique Integer k*_tot = 19 Lock
  // --------------------------------------------------------------------------
  const r2a = r.part2_modular_rigidity_and_k19_lock.part2a_2t_modular_yukawa_rigidity
  const r2b = r.part2_modular_rigidity_and_k19_lock.part2b_k19_diophantine_lock

  const tauTest = cNew(0.27, 1.31)
  const tsCovErr = audit2TWeight7Weight8Covariance(tauTest)
  assert(tsCovErr < 1e-12 && r2a.weight7_weight8_max_cov_err < 1e-12, 'Weight 7/8 2T covariance')
  assertClose(tsCovErr, r2a.weight7_weight8_max_cov_err, 1e-3, 'Weight 7/8 cov err order')

  const tauDs = cNew(TAU_DS_RE, TAU_DS_IM)
  const fDs = eval2TFormsExt(tauDs)
  const tsOpt66 = evalQuarkPair(fDs, tauDs, 6, 6, OPT_6_6_PARAMS)
  assertClose(tsOpt66.chi2, r2a.opt_6_6_chi2, 1e-8, 'opt (6,6) chi2 parity')
  assertClose(tsOpt66.muMt, r2a.opt_6_6_mu_mt, 1e-9, 'opt (6,6) mu/mt parity')
  assertClose(tsOpt66.mcMt, r2a.opt_6_6_mc_mt, 1e-9, 'opt (6,6) mc/mt parity')
  assertClose(tsOpt66.vUs, r2a.opt_6_6_v_us, 1e-9, 'opt (6,6) V_us parity')
  assertClose(tsOpt66.jcp, r2a.opt_6_6_jcp, 1e-9, 'opt (6,6) J_CP parity')
  assertClose(tsOpt66.commDetAbs, r2a.opt_6_6_comm_det_abs, 1e-7, 'opt (6,6) |det[Hu,Hd]| parity')

  // Live algebraic rigidity ablations
  const pBlockDiag = [
    OPT_6_6_PARAMS[0]! * 0.01,
    OPT_6_6_PARAMS[1]! * 0.01,
    0,
    OPT_6_6_PARAMS[3]! * 0.01,
    OPT_6_6_PARAMS[4]! * 0.01,
    OPT_6_6_PARAMS[5]! * 0.01,
    0,
  ]
  const tsBlockDiag = evalQuarkPair(fDs, tauDs, 6, 6, pBlockDiag)
  assert(
    tsBlockDiag.vCb < 1e-14 &&
      tsBlockDiag.vUb < 1e-14 &&
      tsBlockDiag.jcp < 1e-15 &&
      tsBlockDiag.commDetAbs < 1e-10,
    'Block-diagonal ablation must kill V_cb, V_ub, J_CP, and det[Hu,Hd]',
  )
  const pAntiOnly = [
    OPT_6_6_PARAMS[0]!,
    OPT_6_6_PARAMS[1]!,
    OPT_6_6_PARAMS[2]!,
    0,
    0,
    OPT_6_6_PARAMS[5]!,
    0,
  ]
  const tsAntiOnly = evalQuarkPair(fDs, tauDs, 6, 6, pAntiOnly)
  assertClose(tsAntiOnly.mdMb / tsAntiOnly.msMb, 1.0, 1e-12, 'Antisymmetric-only m_d/m_s = 1')

  // Exhaustive 16-pair discrete-weight grid verification
  assert(r2a.discrete_weight_grid_16.length === 16, 'Must scan all 16 discrete weight pairs')
  const gridWinners = r2a.discrete_weight_grid_16.filter((g) => g.passes_overconstrained_chi2_lt_2)
  assert(
    gridWinners.length === 1 &&
      gridWinners[0]!.k_u === 6 &&
      gridWinners[0]!.k_d === 6 &&
      r2a.unique_overconstrained_winner_is_6_6 &&
      r2a.min_cont_couplings_per_2p1_sector === 3,
    '(6,6) must be the unique overconstrained chi^2/dof < 2.0 winner',
  )
  assert(r2a.zero_free_param_sm_yukawas === false, 'Tier C honesty: zero_free_param_sm_yukawas=false')

  // Part 2B: Pell k*_tot = 19 unique integer intersection + GW+CS+Casimir equilibrium
  const tsShells = evaluateWarpShells16To22()
  assert(
    tsShells.viableShells.length === 1 &&
      tsShells.viableShells[0] === 19 &&
      r2b.unique_viable_shell_is_19 &&
      r2b.viable_shells_intersection.length === 1 &&
      r2b.viable_shells_intersection[0] === 19,
    'k = 19 must be the unique viable positive integer shell',
  )
  assertClose(
    tsShells.k18OverK19NaturalnessRatio,
    r2b.k18_over_k19_naturalness_ratio,
    1e-10,
    'k=18 / k=19 naturalness ratio = lambda_R^2',
  )
  assert(tsShells.k18OverK19NaturalnessRatio > 33.9, 'k=18 naturalness jump must exceed 33.9x')
  for (let i = 0; i < tsShells.shells.length; i++) {
    const tRow = tsShells.shells[i]!
    const rRow = r2b.shells_16_to_22[i]!
    assert(tRow.k === rRow.k && tRow.pellA === rRow.pell_a && tRow.pellB === rRow.pell_b, 'Pell exact parity')
    assertClose(tRow.lambdaIrGev, rRow.lambda_ir_gev, 1e-10, `k=${tRow.k} Lambda_IR`)
    assertClose(tRow.deltaBgTopLoop, rRow.delta_bg_top_loop, 1e-10, `k=${tRow.k} Delta_BG`)
    assert(tRow.passAllThreeBounds === rRow.pass_all_three_bounds, `k=${tRow.k} pass flag`)
  }
  const tsCoupled942 = solveCoupledRStar(9, 4, 2)
  assertClose(tsCoupled942.rStar, r2b.gw_casimir_9_4_2_r_star, 1e-10, 'Coupled (9,4,2) r_star')
  assert(
    tsCoupled942.kStarTot === 19 && r2b.gw_casimir_9_4_2_k_star_tot === 19,
    'Coupled (9,4,2) rounds uniquely to k*_tot = 19',
  )
  assert(
    r2b.zero_free_param_k19_from_bare_geometry === false,
    'Tier C honesty: zero_free_param_k19_from_bare_geometry=false',
  )
  console.log(
    `  [PASS] FCY-2: 2T weight-7/8 cov (${tsCovErr.toExponential(2)}), unique (6,6) winner (chi2=${tsOpt66.chi2.toFixed(4)}), unique Pell k=19 (r_*=${tsCoupled942.rStar.toFixed(6)})`,
  )

  // --------------------------------------------------------------------------
  // GATE FCY-3: Live 8-Archive SHA-256 Human Meta-Analysis & 3-Stage OBF Design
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
      tsMeta.overlapDs004370EcogCcep === 7 &&
      d3.overlap_ds004370_ecog_ccep === 7 &&
      tsMeta.overlapDs005620RestTms === 12 &&
      d3.overlap_ds005620_rest_tms === 12 &&
      tsMeta.overlapDisjointPerturb === 0 &&
      d3.overlap_disjoint_perturbation_cohorts === 0 &&
      tsMeta.nIndepPerturbationHumans === 19 &&
      d3.n_indep_perturbation_humans === 19 &&
      tsMeta.nUniqueConsciousnessHumans === 45 &&
      d3.n_unique_consciousness_humans === 45 &&
      tsMeta.nUniqueAffectiveHumans === 49 &&
      d3.n_unique_affective_humans === 49 &&
      tsMeta.nUniqueTotalHumans === 94 &&
      d3.n_unique_total_humans_all_8_archives === 94,
    'Exact deduplication counts (113 raw -> 94 unique, 45 consciousness, 49 affective, 19 disjoint perturb)',
  )

  const pm = r3.perturbation_meta_analysis
  assertClose(tsMeta.ccep32Lopo.lopoRocAucMidpoint, pm.ds004370_ccep_32ms.lopo_roc_auc_midpoint, 1e-10, 'CCEP 32ms LOPO AUC')
  assertClose(tsMeta.tmsFullLopo.lopoRocAucMidpoint, pm.ds005620_tms_pci_full.lopo_roc_auc_midpoint, 1e-10, 'TMS full LOPO AUC')
  assert(
    tsMeta.ccep32Lopo.lopoRocAucMidpoint >= 0.90 && tsMeta.tmsFullLopo.lopoRocAucMidpoint >= 0.90,
    'Both disjoint perturbation cohorts must achieve LOPO ROC AUC >= 0.90',
  )
  assertClose(tsMeta.ccep32Wilc.pExactGreater, pm.ds004370_ccep_32ms.wilcoxon_p_exact_greater, 1e-12, 'CCEP 32ms p')
  assertClose(tsMeta.tmsFullWilc.pExactGreater, pm.ds005620_tms_pci_full.wilcoxon_p_exact_greater, 1e-12, 'TMS full p')
  assertClose(tsMeta.fisherChi2Df4, pm.fisher_chi2_df4, 1e-10, 'Fisher chi2')
  assertClose(tsMeta.fisherPCombined, pm.fisher_p_combined, 1e-10, 'Fisher p')
  assertClose(tsMeta.stoufferZEqual, pm.stouffer_z_equal_weight, 1e-10, 'Stouffer Z equal')
  assertClose(tsMeta.stoufferZNWeighted, pm.stouffer_z_n_weighted, 1e-10, 'Stouffer Z N-weighted')
  assertClose(
    tsMeta.stoufferW1N * tsMeta.stoufferW1N + tsMeta.stoufferW2N * tsMeta.stoufferW2N,
    1.0,
    1e-14,
    'Stouffer w1^2 + w2^2 = 1',
  )
  assert(
    tsMeta.stratifiedPermExceed === 4 &&
      pm.stratified_perm_exceed_count === 4 &&
      tsMeta.stratifiedPermTotal === 524288 &&
      pm.stratified_perm_total_configs === 524288,
    'Exact stratified permutation count 4 / 524,288',
  )
  assertClose(tsMeta.stratifiedPermPExact, pm.stratified_perm_p_exact, 1e-12, 'Stratified perm p')
  assertClose(tsMeta.affectiveBgStoufferZ, r3.affective_meta_analysis.stouffer_bg_val_z, 1e-10, 'Affective BG Z')
  assertClose(tsMeta.affectiveFaaStoufferZ, r3.affective_meta_analysis.stouffer_faa_val_z, 1e-10, 'Affective FAA Z')
  assertClose(tsMeta.ds003751EmgPTwo, r3.affective_meta_analysis.ds003751_emg_val_p_two, 1e-12, 'EMG control p')
  assertClose(tsMeta.sleepLopoAuc, r3.resting_consciousness_summary.sleep_edfx_physiological_sleep.lopo_roc_auc_midpoint, 1e-12, 'Sleep LOPO AUC')
  assertClose(tsMeta.anesthLopoAuc, r3.resting_consciousness_summary.ds004541_clinical_anesthesia.lopo_roc_auc_midpoint, 1e-12, 'Anesth LOPO AUC')

  // Independent 3-stage O'Brien-Fleming quadrature & EXP-34 / EXP-35 design verification
  const obf64 = solveObf3StageConstant(0.05, 64)
  const obf128 = solveObf3StageConstant(0.05, 128)
  const quadErr =
    Math.abs(obf64.cObf - obf128.cObf) +
    Math.abs(obf64.alphaInc[0] - obf128.alphaInc[0]) +
    Math.abs(obf64.alphaInc[1] - obf128.alphaInc[1]) +
    Math.abs(obf64.alphaInc[2] - obf128.alphaInc[2])
  const rObf = r3.obrien_fleming_irb_design
  assert(quadErr < 1e-12 && rObf.quad_64_vs_128_max_err < 1e-12, 'OBF 64-vs-128 quadrature < 1e-12')
  assert(Math.abs(obf128.alphaSum - 0.05) < 1e-12 && rObf.fwer_abs_err < 1e-12, 'OBF FWER = 0.05')
  assertClose(obf128.cObf, rObf.c_obf_constant, 1e-10, 'C_OBF parity')
  for (let k = 0; k < 3; k++) {
    assertClose(obf128.zBounds[k]!, rObf.z_efficacy_bounds[k]!, 1e-10, `z_${k + 1} parity`)
    assertClose(obf128.alphaInc[k]!, rObf.alpha_incremental[k]!, 1e-10, `alpha_${k + 1} parity`)
  }
  const tsDelta90 = solveDeltaFor3StagePower(obf128.zBounds, 0.9, 64)
  assertClose(tsDelta90, rObf.delta_90_obf, 1e-10, 'delta_90 OBF parity')
  const tsFut1 = solveFutilityZForCp(1 / 3, obf128.zBounds[2], tsDelta90, 0.15)
  const tsFut2 = solveFutilityZForCp(2 / 3, obf128.zBounds[2], tsDelta90, 0.15)
  assertClose(tsFut1, rObf.z_futility_nonbinding[0]!, 1e-10, 'z_fut_1 parity')
  assertClose(tsFut2, rObf.z_futility_nonbinding[1]!, 1e-10, 'z_fut_2 parity')
  assert(
    rObf.exp34_affective_seeg_protocol.n_max_subjects === 27 &&
      rObf.exp34_affective_seeg_protocol.exact_power_3stage > 0.90 &&
      rObf.exp35_callosotomy_tms_protocol.n_max_per_arm === 12 &&
      rObf.exp35_callosotomy_tms_protocol.exact_power_3stage > 0.90,
    'EXP-34 (N=27) and EXP-35 (N=12/arm) exact 3-stage power > 90%',
  )
  assert(
    r3.prospective_clinical_exp34_exp35_completed === false &&
      rObf.prospective_clinical_exp34_exp35_completed === false,
    'Tier C honesty: prospective_clinical_exp34_exp35_completed=false',
  )
  console.log(
    `  [PASS] FCY-3: 8/8 SHA-256 pins verified, N_indep=19 meta (p_perm=${tsMeta.stratifiedPermPExact.toExponential(3)}, AUC=${tsMeta.ccep32Lopo.lopoRocAucMidpoint.toFixed(3)}/${tsMeta.tmsFullLopo.lopoRocAucMidpoint.toFixed(3)}), OBF C=${obf128.cObf.toFixed(6)} (quadErr=${quadErr.toExponential(2)})`,
  )

  // --------------------------------------------------------------------------
  // GATE FCY-4: Smoke/Full Parity, Candid Tier C, Verbatim Dossier & Lean Audit
  // --------------------------------------------------------------------------
  assert(
    rFull.part1_bousso_polchinski_cc_landscape.track1b_warped_3434_exact_integer_witness
      .delta_int_hex ===
      rSmoke.part1_bousso_polchinski_cc_landscape.track1b_warped_3434_exact_integer_witness
        .delta_int_hex,
    'Smoke/full parity on 513-bit exact CC witness',
  )
  assert(
    rFull.part2_modular_rigidity_and_k19_lock.part2a_2t_modular_yukawa_rigidity
      .unique_overconstrained_winner_is_6_6 ===
      rSmoke.part2_modular_rigidity_and_k19_lock.part2a_2t_modular_yukawa_rigidity
        .unique_overconstrained_winner_is_6_6 &&
      rFull.part2_modular_rigidity_and_k19_lock.part2b_k19_diophantine_lock
        .unique_viable_shell_is_19 ===
        rSmoke.part2_modular_rigidity_and_k19_lock.part2b_k19_diophantine_lock
          .unique_viable_shell_is_19,
    'Smoke/full parity on (6,6) unique winner and Pell k=19 unique shell',
  )
  assert(
    rFull.part3_clinical_meta_and_obrien_fleming.perturbation_meta_analysis
      .stratified_perm_exceed_count ===
      rSmoke.part3_clinical_meta_and_obrien_fleming.perturbation_meta_analysis
        .stratified_perm_exceed_count,
    'Smoke/full parity on human meta-analysis',
  )

  const eb = r.epistemic_boundaries
  assert(
    eb.discrete_bp_cc_window_realized === true &&
      eb.minimal_2t_weight6_unique_overconstrained === true &&
      eb.warp_shell_k19_diophantine_unique === true &&
      eb.multicohort_human_meta_and_obf_irb_ready === true &&
      eb.zero_free_param_cc_tuning === false &&
      eb.zero_free_param_sm_yukawas === false &&
      eb.zero_free_param_k19_from_bare_geometry === false &&
      eb.prospective_clinical_exp34_exp35_completed === false,
    'Exact epistemic boundary flags',
  )

  // Dossier verbatim sync & hygiene audit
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
  assert(
    !dossier.includes('/Users/') &&
      !dossier.includes('.worktree') &&
      !dossier.includes('note/project/'),
    'Dossier must contain zero local or private paths',
  )
  const requiredDossierTokens = [
    rFull.part1_bousso_polchinski_cc_landscape.track1b_warped_3434_exact_integer_witness
      .delta_int_hex,
    rFull.part1_bousso_polchinski_cc_landscape.track1b_warped_3434_exact_integer_witness
      .window_1e122_int_hex,
    '2.844232581737e-123',
    '-140.453313590652',
    '2.131214754360e-14',
    '0.904231679219',
    '33.970562748477',
    '19.015430870901',
    '7.629394531250e-6',
    '2.004035578614',
    '3.471091442335',
    'thm_fcy_bousso_polchinski_m640_flux_density_below_1e122',
    'thm_fcy_2t_modular_yukawa_min_continuous_parameter_rigidity',
    'thm_fcy_warp_shell_k19_unique_integer_diophantine_intersection',
    'thm_fcy_stouffer_and_obrien_fleming_familywise_error_control',
    'thm_fcy_cc_yukawa_k19_and_prospective_clinical_tier_c_honesty',
  ]
  for (const tok of requiredDossierTokens) {
    assert(dossier.includes(tok), `Dossier missing verbatim token: ${tok}`)
  }

  // Lean 4.35.0 static invariants audit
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
  assert(
    leanSrc.includes('set_option autoImplicit false'),
    'Lean must set `set_option autoImplicit false`',
  )
  const strippedLean = stripLeanComments(leanSrc)
  const publicTheorems = [
    ...strippedLean.matchAll(/^\s*public\s+theorem\s+([A-Za-z0-9_]+)/gm),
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
    '  [PASS] FCY-4: Smoke/full parity, candid Tier C flags, verbatim dossier audit, and Lean 4.35.0 static invariants (5 public theorems)',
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
      description:
        'Perturbing one integer flux quantum pushes Lambda(n) strictly outside (0, 10^{-122} M_Pl^4]',
      run: () => {
        const mutN = [...tsSolved.nStar]
        mutN[0] = mutN[0]! + 1
        const evalMut = evaluateExactIntegerFluxWitness(spectrum, mutN)
        assertMutantRejected(
          () => evalMut.strictlyIn0To1e122Window,
          'M1 single-quantum flip exits 10^{-122} window',
        )
      },
    },
    {
      id: 'FCY-M2',
      name: 'Uniform BP charge raised from q = 1/24 to q = 1/2 at J = 128',
      description:
        'Raising uniform flux charge to q = 1/2 hits the Stirling sphere-packing wall and fails < 10^{-122}',
      run: () => {
        const mutBp = bpLog10SpacingAndVacua(J_ACTIVE_BP, J_ACTIVE_BP * Math.log(0.5), 1, true)
        assertMutantRejected(
          () => mutBp.log10DeltaLambda < -122,
          'M2 uniform q=1/2 fails 10^{-122} spacing',
        )
      },
    },
    {
      id: 'FCY-M3',
      name: 'Corrupt weight-8 2T triplet cyclic shift',
      description:
        'Removing the Z_3 cyclic shift on Y_{3,2}^{(8)} destroys live 2T T-covariance',
      run: () => {
        const mutErr = audit2TWeight7Weight8Covariance(tauTest, true)
        assertMutantRejected(
          () => mutErr < 1e-10,
          'M3 corrupted weight-8 cyclic shift breaks T-covariance',
        )
      },
    },
    {
      id: 'FCY-M4',
      name: 'Zero off-diagonal 2T doublet columns (c_u = c_d = 0)',
      description:
        'Dropping the off-diagonal doublet columns destroys quark J_CP and det[H_u, H_d]',
      run: () => {
        const mutEval = evalQuarkPair(fDs, tauDs, 6, 6, pBlockDiag)
        assertNumericMutantRejected(mutEval.jcp, tsOpt66.jcp, 1e-5, 'M4 block-diag kills J_CP')
        assertMutantRejected(() => mutEval.commDetAbs > 1, 'M4 block-diag kills det[Hu,Hd]')
      },
    },
    {
      id: 'FCY-M5',
      name: 'Antisymmetric-only 2x2 down block (d_1 = d_2 = d_4 = 0)',
      description:
        'Keeping only the antisymmetric 2T singlet collapses m_d / m_s to exact degeneracy 1.0',
      run: () => {
        const mutEval = evalQuarkPair(fDs, tauDs, 6, 6, pAntiOnly)
        const ratio = mutEval.mdMb / mutEval.msMb
        assertNumericMutantRejected(ratio, 0.05, 0.5, 'M5 antisymmetric-only m_d/m_s = 1')
      },
    },
    {
      id: 'FCY-M6',
      name: 'Shift Pell warp shell k = 19 -> 18',
      description:
        'Stepping down to k = 18 inflates top-loop fine-tuning by lambda_R^2 = 33.97x (> 500)',
      run: () => {
        const row18 = tsShells.shells.find((s) => s.k === 18)!
        assertMutantRejected(
          () => row18.passAllThreeBounds,
          'M6 k=18 violates electroweak naturalness',
        )
      },
    },
    {
      id: 'FCY-M7',
      name: 'Shift Pell warp shell k = 19 -> 20',
      description:
        'Stepping up to k = 20 violates both PDG S, T (>= 2575.6 GeV) and LHC KK-gluon bounds',
      run: () => {
        const row20 = tsShells.shells.find((s) => s.k === 20)!
        assertMutantRejected(
          () => row20.passEwptSt || row20.passLhcKkGluon,
          'M7 k=20 violates EWPT and LHC bounds',
        )
      },
    },
    {
      id: 'FCY-M8',
      name: 'Corrupt 1 byte of live ds004370-intracranial-ccep.json buffer',
      description:
        'Mutating a single byte of an archival human EEG file triggers immediate SHA-256 rejection',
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
      description:
        'Flipping consciousness labels destroys out-of-sample LOPO ROC AUC and Stouffer Z',
      run: () => {
        const inv = runLiveHumanMetaAudit(REPO_ROOT, true)
        assertMutantRejected(
          () => inv.tmsFullLopo.lopoRocAucMidpoint >= 0.5,
          'M9 inverted TMS labels destroy LOPO AUC',
        )
        assertNumericMutantRejected(
          inv.stoufferZNWeighted,
          tsMeta.stoufferZNWeighted,
          3.0,
          'M9 inverted TMS labels collapse Stouffer Z',
        )
      },
    },
    {
      id: 'FCY-M10',
      name: 'Replace OBF bounds with naive fixed-sample z = 1.96 across all 3 looks',
      description:
        'Unadjusted repeated peeking inflates 3-stage family-wise error strictly above 0.05',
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
    `FCY-5 mutant suite failed: killed=${suite.killed}/10 survived=${suite.survived} details=${JSON.stringify(suite.results.filter((x) => !x.killed))}`,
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
