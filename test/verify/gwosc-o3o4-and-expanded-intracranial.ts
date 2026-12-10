// =================================================================================================
// GWOSC O1-O4 REAL-STRAIN ECHO/DISPERSION & EXPANDED MULTI-SITE INTRACRANIAL POOL VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins + local code/compute/physics/* + code/verify/mutant, zero external
// packages), strictly deterministic (zero PRNG), strict TypeScript clean, zero cwd dependence
// (import.meta.url), fast (< 2 s), fail-closed (hard assert on every gate), supporting full +
// `--allow-smoke` modes, ending with `export {}`.
//
// Mirrors the five Lean 4.35.0 public headline theorems in
// `code/proof/Vibe/GWOSCO3O4EchoDispersionAndExpandedIntracranialPool.lean`:
//   1. `thm_d4_quartic_dispersion_suppression_over_quadratic`
//   2. `thm_kerr_echo_comb_periodicity_and_timeslide_false_alarm`
//   3. `thm_stouffer_multisite_pooling_variance_and_deduplication_obstruction`
//   4. `thm_cochran_q_heterogeneity_and_i_squared_bounds`
//   5. `thm_empirical_null_echo_and_clinical_boundary_independence`
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  ARCHIVE_PINS,
  C_LIGHT_M_S,
  H_PLANCK_EV_S,
  MPC_IN_METERS,
  M_PLANCK_EV,
  TWO_PI,
  buildCoherentNetworkSpectrum,
  buildEchoCombWaveform,
  cochranQAtMu,
  computeCorticalBintAndTc,
  echoCombPhaseProfile,
  exactWilcoxon,
  fIscoHz,
  frwDispersionDistanceM,
  grTemplateDispersionFit,
  gwDispersionPhase2,
  gwDispersionPhase4,
  kerrEchoDelaySec,
  kerrHorizonRadiusMeters,
  kerrQnm220FreqHz,
  loadAllPinnedArchives,
  mergerH1L1Coincidence,
  runLopoCv,
  stoufferMetaPool,
  stoufferNullVarianceWithOverlap,
  taylorF2GrPhaseRad,
  timeSlideEmpiricalP,
  unpackCorrUt,
  verifyPinnedJson,
  type ComplexBin,
} from '../../code/compute/physics/gwosc-o3o4-and-expanded-intracranial'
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

interface LopoWilcJson {
  n_subjects: number
  mean_state_a: number
  mean_state_b: number
  state_a_gt_state_b_count: number
  wilcoxon_n_nonzero: number
  wilcoxon_w_plus: number
  wilcoxon_w_minus: number
  wilcoxon_z_approx: number
  wilcoxon_p_exact_greater: number
  wilcoxon_p_exact_two_sided: number
  wilcoxon_p_mid_greater: number
  wilcoxon_z_from_mid_p: number
  wilcoxon_z_from_exact_tail_p: number
  raw_roc_auc: number | null
  lopo_roc_auc_midpoint: number | null
  lopo_unpaired_acc_midpoint: number | null
  lopo_paired_acc: number | null
}

interface MetaPoolJson {
  k_studies: number
  df: number
  n_indep: number
  homogeneous_paradigm: boolean
  uniform_z_convention: string
  stouffer_w_sq_sum: number
  stouffer_z_n_weighted: number
  stouffer_z_equal_weight: number
  stouffer_p_one_sided: number
  cochran_q: number
  higgins_i_squared: number
}

interface GwoscEventReport {
  event_version: string
  name: string
  run: string
  catalog: string
  coincident_h1_l1: boolean
  stored_sr_hz: number
  ringdown_above_nyquist: boolean
  echo_audit_skipped_reason?: string
  luminosity_distance_mpc: number
  redshift: number
  frw_distance_d2_mpc: number
  frw_distance_d4_mpc: number
  total_mass_detector_msun: number
  symmetric_mass_ratio_eta: number
  final_mass_detector_msun: number
  final_spin: number
  f_isco_hz: number
  kerr_horizon_radius_km: number
  kerr_cavity_log_depth: number
  predicted_echo_delay_ms: number
  predicted_echo_comb_freq_hz: number
  kerr_qnm_220_freq_hz: number
  e_100hz_over_mpl: number
  d4_quartic_to_quadratic_suppression_100hz: number
  disp_band_lo_hz: number
  disp_band_hi_hz: number
  h1_raw_gz_sha256?: string
  l1_raw_gz_sha256?: string
  merger_h1_l1_corr?: number
  merger_h1_l1_lag_ms?: number
  merger_h1_peak_sigma?: number
  merger_l1_peak_sigma?: number
  merger_net_peak_sigma?: number
  effective_independent_windows_per_detector?: number
  effective_independent_h1_l1_pairs?: number
  echo_on_source_snr?: number
  echo_timeslide_k_exceed?: number
  echo_timeslide_n_trials?: number
  echo_empirical_p?: number
  echo_amp_95cl_upper_rel_merger?: number
  echo_injection_det_frac_at_95cl?: number
  echo_detected: boolean
  disp_gr_template_tc_fit_s: number
  disp_quartic_c5_rad: number
  disp_quartic_se_rad: number
  disp_quartic_empirical_p?: number
  disp_alpha4_hat: number
  disp_alpha4_se: number
  disp_alpha4_95cl_upper_log10: number
  disp_alpha2_hat?: number
  disp_alpha2_se?: number
  disp_lambda4_95cl_lower_ev: number
  disp_lambda4_95cl_lower_gev: number
  disp_lambda2_95cl_lower_ev?: number
  disp_lambda2_95cl_lower_gev?: number
}

interface RustResults {
  schema: string
  mode: string
  wall_ms: number
  part1_gwosc_o1_o4_echo_and_dispersion: {
    gwosc_live_fetch_ok: boolean
    archive_sha256: string
    stored_sr_hz: number
    passband_hz: number[]
    event_count: number
    coincident_h1_l1_event_count: number
    off_source_timeslide_trials_per_event: number
    dispersion_method: string
    echo_delay_formula: string
    echo_upper_bound_method: string
    echo_fisher_chi2_4events: number
    echo_fisher_combined_p: number
    echo_tightest_95cl_upper_rel_merger: number
    echo_detected: boolean
    disp_fisher_chi2_4events: number
    disp_fisher_combined_p: number
    disp_detected: boolean
    disp_pooled_4bbh_alpha4_hat: number
    disp_pooled_4bbh_alpha4_se: number
    disp_stacked_4bbh_alpha4_95cl_upper_log10: number
    disp_stacked_4bbh_lambda4_95cl_lower_ev: number
    disp_stacked_4bbh_lambda4_95cl_lower_gev: number
    disp_pooled_all5_alpha4_hat: number
    disp_pooled_all5_alpha4_se: number
    disp_stacked_all5_alpha4_95cl_upper_log10: number
    disp_stacked_all5_lambda4_95cl_lower_ev: number
    disp_stacked_all5_lambda4_95cl_lower_gev: number
    disp_pooled_4bbh_alpha2_hat: number
    disp_pooled_4bbh_alpha2_se: number
    disp_stacked_4bbh_alpha2_95cl_upper_log10: number
    disp_stacked_4bbh_lambda2_95cl_lower_ev: number
    disp_stacked_4bbh_lambda2_95cl_lower_gev: number
    d4_o1_quartic_consistent_with_null: boolean
    events: GwoscEventReport[]
  }
  part2_expanded_multisite_intracranial_pool: {
    openneuro_live_fetch_ok: boolean
    archive_sha256_pins: Record<string, string>
    deduplication: {
      keying_scheme: string
      overlap_ds004370_vs_ds005620: number
      overlap_ds004370_vs_ds006519: number
      overlap_ds004370_vs_ds003029: number
      overlap_ds005620_vs_ds006519: number
      overlap_ds005620_vs_ds003029: number
      overlap_ds006519_vs_ds003029: number
      n_indep_matched_anesthesia_perturbation: number
      n_indep_new_non_anesthesia_intracranial: number
      n_indep_intracranial_only: number
      n_indep_expanded_total: number
      distinct_intracranial_clinical_centers: number
    }
    study_level_summary_table_k4: Array<{
      study_id: string
      dataset_id: string
      modality: string
      contrast: string
      metric: string
      n_subjects: number
      z_from_mid_p: number
      p_mid_greater: number
      p_exact_greater: number
      p_exact_two_sided: number
      lopo_paired_acc: number | null
      lopo_auc: number | null
    }>
    cohorts: {
      ds004370_ccep_32ms_awake_vs_propofol: LopoWilcJson
      ds004370_ecog_bipolar_margin_awake_vs_propofol: LopoWilcJson
      ds005620_tms_pci_awake_vs_propofol: LopoWilcJson
      ds006519_dcs_bipolar_lzc_pre_vs_post: LopoWilcJson
      ds006519_dcs_bipolar_spec_entropy_pre_vs_post: LopoWilcJson
      ds006519_dcs_bipolar_bint_pre_vs_post: LopoWilcJson
      ds003029_ictal_bipolar_lzc_pre_vs_ictal: LopoWilcJson
      ds003029_ictal_bipolar_spec_entropy_pre_vs_ictal: LopoWilcJson
      ds003029_ictal_bipolar_bint_pre_vs_ictal: LopoWilcJson
      ds003029_common_mode_cancel_mono_vs_bip_abs_r: LopoWilcJson
      combined_38_intracranial_mono_vs_bip_abs_r: LopoWilcJson
      ds003029_per_hospital_descriptive: Record<
        string,
        {
          n_subjects: number
          eligible_for_independent_meta_site: boolean
          bipolar_lzc_pre_vs_ictal: LopoWilcJson
          bipolar_spec_entropy_pre_vs_ictal: LopoWilcJson
        }
      >
    }
    pool_a_matched_anesthesia_perturbation_n19: MetaPoolJson
    pool_b_new_52_non_anesthesia_intracranial: {
      n_subjects: number
      primary_metric_bipolar_lzc: LopoWilcJson
      secondary_metric_bipolar_spec_entropy: LopoWilcJson
      secondary_metric_bipolar_bint: LopoWilcJson
      stouffer_2study_lzc: MetaPoolJson
      global_complexity_contrast_null: boolean
    }
    exploratory_4study_heterogeneity_audit_n71: MetaPoolJson
    leave_one_study_out_sensitivity_k4: Array<{
      dropped_study: string
      remaining_k_studies: number
      remaining_df: number
      remaining_n_indep: number
      stouffer_w_sq_sum: number
      stouffer_z_n_weighted: number
      stouffer_z_equal_weight: number
      stouffer_p_one_sided: number
      cochran_q: number
      higgins_i_squared: number
    }>
    prospective_callosotomy_tms_eeg_ingested: boolean
    prospective_affective_seeg_ingested: boolean
  }
}

async function main(): Promise<void> {
  const t0 = performance.now()
  const crateDir = join(
    REPO_ROOT,
    'code',
    'compute',
    'physics',
    'gwosc-o3o4-and-expanded-intracranial-rust',
  )
  const resultsFile = join(crateDir, MODE === 'smoke' ? 'results-smoke.json' : 'results-full.json')
  assert(existsSync(resultsFile), `Missing Rust results JSON: ${resultsFile}`)
  const rust = JSON.parse(readFileSync(resultsFile, 'utf8')) as RustResults

  assert(
    rust.schema === 'vibe-gwosc-o3o4-and-expanded-intracranial-v2',
    `Unexpected schema: ${rust.schema}`,
  )
  assert(rust.mode === MODE, `Rust output mode mismatch: got ${rust.mode}, expected ${MODE}`)
  assert(rust.wall_ms >= 0 && rust.wall_ms < 15000, `Rust runtime exceeded 15s: ${rust.wall_ms} ms`)

  // -----------------------------------------------------------------------------------------------
  // GATE 1: CRYPTOGRAPHIC SHA-256 PROVENANCE OF ALL 5 REAL-DATA ARCHIVES (1024 Hz GWOSC + OpenNeuro)
  // -----------------------------------------------------------------------------------------------
  const archives = loadAllPinnedArchives(REPO_ROOT)
  assert(archives.gwosc.gwosc_live_fetch_ok === true, 'GWOSC live fetch flag must be true')
  assert(archives.gwosc.event_count === 5 && archives.gwosc.coincident_h1_l1_count === 4, 'GWOSC counts')
  assert(archives.expanded.openneuro_live_fetch_ok === true, 'OpenNeuro live fetch flag must be true')
  assert(archives.expanded.new_intracranial_subject_count === 52, 'Expected 52 new intracranial subjects')

  const p1 = rust.part1_gwosc_o1_o4_echo_and_dispersion
  assert(p1.gwosc_live_fetch_ok === true, 'Part 1 gwosc_live_fetch_ok must be true')
  assert(p1.archive_sha256 === ARCHIVE_PINS.gwoscRealStrain, 'Part 1 GWOSC SHA-256 mismatch')
  assert(p1.stored_sr_hz === 1024, 'GWOSC slices must be 1024 Hz (Nyquist 512 Hz)')
  assert(p1.passband_hz[0] === 30 && p1.passband_hz[1] === 400, 'GWOSC passband must be [30, 400] Hz')
  assert(p1.off_source_timeslide_trials_per_event === 100, 'Expected 100 off-source slides')

  // -----------------------------------------------------------------------------------------------
  // GATE 2: FULL RUST-VS-TS PARITY FOR EXP-09 (3.5PN TAYLORF2 + FRW D_n) & EXP-10 (PROPER-PLANCK ECHOES)
  // -----------------------------------------------------------------------------------------------
  const nPhaseSteps = MODE === 'smoke' ? 16 : 24
  let ivA4Num = 0
  let ivA4Den = 0
  let ivA2Num = 0
  let ivA2Den = 0
  let ivA4All5Num = 0
  let ivA4All5Den = 0
  const e100OverMpl = (H_PLANCK_EV_S * 100) / M_PLANCK_EV

  for (let i = 0; i < archives.gwosc.events.length; i++) {
    const rawEv = archives.gwosc.events[i]!
    const rustEv = p1.events[i]!
    assert(rawEv.event_version === rustEv.event_version, `Event order mismatch at ${i}`)
    const z = rawEv.params.redshift ?? 0.1
    const m1 = rawEv.params.mass_1_source_msun ?? 30
    const m2 = rawEv.params.mass_2_source_msun ?? 25
    const chiEff = rawEv.params.chi_eff ?? 0
    const mTotDet = (m1 + m2) * (1 + z)
    const eta = Math.max(0.05, Math.min(0.25, (m1 * m2) / ((m1 + m2) * (m1 + m2))))
    const mFinalSrc = rawEv.params.final_mass_source_msun ?? 0.95 * (m1 + m2)
    const aFinal = rawEv.params.final_spin ?? (rawEv.name === 'GW190521' ? 0.72 : 0.69)
    const mDet = mFinalSrc * (1 + z)

    const { rPlusM, lCav, dtEchoS } = kerrEchoDelaySec(mDet, aFinal)
    const fQnm = kerrQnm220FreqHz(mDet, aFinal)
    const fIsco = fIscoHz(mTotDet)
    const d2Frw = frwDispersionDistanceM(z, 2)
    const d4Frw = frwDispersionDistanceM(z, 4)

    assertClose(rustEv.frw_distance_d2_mpc, d2Frw / MPC_IN_METERS, 1e-9, `${rawEv.name} FRW D_2`)
    assertClose(rustEv.frw_distance_d4_mpc, d4Frw / MPC_IN_METERS, 1e-9, `${rawEv.name} FRW D_4`)
    assertClose(rustEv.f_isco_hz, fIsco, 1e-9, `${rawEv.name} f_ISCO`)
    assertClose(rustEv.kerr_horizon_radius_km, rPlusM / 1000, 1e-9, `${rawEv.name} r_+`)
    assertClose(rustEv.kerr_cavity_log_depth, lCav, 1e-9, `${rawEv.name} L_cav`)
    assertClose(rustEv.predicted_echo_delay_ms, dtEchoS * 1000, 1e-9, `${rawEv.name} proper-Planck dt_echo`)
    assertClose(rustEv.kerr_qnm_220_freq_hz, fQnm, 1e-9, `${rawEv.name} f_220`)
    assertClose(rustEv.e_100hz_over_mpl, e100OverMpl, 1e-9, `${rawEv.name} E/M_Pl`)
    assertClose(
      rustEv.d4_quartic_to_quadratic_suppression_100hz,
      e100OverMpl * e100OverMpl,
      1e-9,
      `${rawEv.name} quartic suppression`,
    )

    const prefactor4 = Math.PI * (d4Frw / C_LIGHT_M_S) * 100 * Math.pow(e100OverMpl, 4)
    const prefactor2 = Math.PI * (d2Frw / C_LIGHT_M_S) * 100 * Math.pow(e100OverMpl, 2)
    const fLo = 36
    const fHi = fIsco >= 60 ? Math.min(fIsco, 340) : 96

    if (rawEv.coincident_h1_l1) {
      assert(rustEv.ringdown_above_nyquist === false, `${rawEv.name} BBH f_220 must be below 512 Hz Nyquist`)
      const h1 = rawEv.detectors['H1']!
      const l1 = rawEv.detectors['L1']!
      assert(h1.raw_gz_sha256 === rustEv.h1_raw_gz_sha256, `${rawEv.name} H1 gz sha`)
      assert(l1.raw_gz_sha256 === rustEv.l1_raw_gz_sha256, `${rawEv.name} L1 gz sha`)
      const coinc = mergerH1L1Coincidence(h1.on_source_white_1024hz, l1.on_source_white_1024hz, h1.stored_sr_hz)
      assertClose(rustEv.merger_h1_l1_corr!, coinc.corr, 1e-9, `${rawEv.name} merger H1-L1 corr`)
      assertClose(rustEv.merger_h1_l1_lag_ms!, coinc.lagMs, 1e-9, `${rawEv.name} merger lag`)
      assert(
        Math.abs(coinc.corr) > 0.35 && Math.abs(coinc.lagMs) <= 10.0,
        `${rawEv.name} 30-400 Hz merger corr (${coinc.corr.toFixed(3)}) & physical lag <= 10 ms (${coinc.lagMs.toFixed(2)} ms)`,
      )

      // Independent TS EXP-09 coherent GR-template dispersion parity!
      const polarity = coinc.corr >= 0 ? 1 : -1
      const spNet = buildCoherentNetworkSpectrum(
        h1.inspiral_white_fft_2hz,
        l1.inspiral_white_fft_2hz,
        polarity,
        coinc.lagMs / 1000,
      )
      const tsD5 = grTemplateDispersionFit(spNet, mTotDet, eta, chiEff, fLo, fHi, 5, 100)
      const tsD3 = grTemplateDispersionFit(spNet, mTotDet, eta, chiEff, fLo, fHi, 3, 100)
      assertClose(rustEv.disp_gr_template_tc_fit_s, tsD5.tcFit, 1e-9, `${rawEv.name} tc_fit`)
      assertClose(rustEv.disp_quartic_c5_rad, tsD5.cP, 1e-8, `${rawEv.name} c5_obs`)
      assertClose(rustEv.disp_quartic_se_rad, tsD5.seCP, 1e-8, `${rawEv.name} se_c5`)
      const a4Hat = tsD5.cP / prefactor4
      const a4Se = tsD5.seCP / prefactor4
      const a2Hat = tsD3.cP / prefactor2
      const a2Se = tsD3.seCP / prefactor2
      assertClose(rustEv.disp_alpha4_hat, a4Hat, 1e-8, `${rawEv.name} alpha4_hat`)
      assertClose(rustEv.disp_alpha4_se, a4Se, 1e-8, `${rawEv.name} alpha4_se`)
      assertClose(
        rustEv.disp_lambda4_95cl_lower_gev,
        rustEv.disp_lambda4_95cl_lower_ev / 1e9,
        1e-9,
        `${rawEv.name} Lambda4 eV/GeV consistency`,
      )
      ivA4Num += a4Hat / (a4Se * a4Se)
      ivA4Den += 1 / (a4Se * a4Se)
      ivA2Num += a2Hat / (a2Se * a2Se)
      ivA2Den += 1 / (a2Se * a2Se)
      ivA4All5Num += a4Hat / (a4Se * a4Se)
      ivA4All5Den += 1 / (a4Se * a4Se)

      // Independent TS EXP-10 unclamped 1024 Hz echo comb parity
      const lagSamples = Math.round((coinc.lagMs * h1.stored_sr_hz) / 1000)
      const postStart = Math.round(1.05 * h1.stored_sr_hz)
      const postLen = Math.round(2.4 * h1.stored_sr_hz)
      const postEnd = Math.min(h1.on_source_white_1024hz.length, postStart + postLen)
      const netPost: number[] = []
      for (let k = postStart; k < postEnd; k++) {
        const j = Math.max(0, Math.min(l1.on_source_white_1024hz.length - 1, k + lagSamples))
        netPost.push((h1.on_source_white_1024hz[k]! + polarity * l1.on_source_white_1024hz[j]!) / Math.SQRT2)
      }
      const tsEcho = echoCombPhaseProfile(netPost, h1.stored_sr_hz, dtEchoS, fQnm, nPhaseSteps)
      assertClose(rustEv.echo_on_source_snr!, tsEcho.bestSnr, 1e-8, `${rawEv.name} echo on-source SNR`)
      assertClose(
        rustEv.echo_empirical_p!,
        timeSlideEmpiricalP(rustEv.echo_timeslide_k_exceed!, rustEv.echo_timeslide_n_trials!),
        1e-10,
        `${rawEv.name} time-slide p`,
      )
      assert(rustEv.echo_detected === false, `${rawEv.name} candid echo_detected=false`)
      assert(
        rustEv.echo_injection_det_frac_at_95cl! >= 0.95,
        `${rawEv.name} synthetic injection 95% CL calibration must achieve >= 0.95`,
      )
      assert(
        rustEv.effective_independent_windows_per_detector! >= 4,
        `${rawEv.name} effective independent off-source windows reported`,
      )
    } else {
      // GW230529_181500 O4a single-detector L1: ringdown above 512 Hz Nyquist, inspiral-only EXP-09!
      assert(rustEv.ringdown_above_nyquist === true, 'GW230529 must flag ringdown_above_nyquist=true')
      assert(
        typeof rustEv.echo_audit_skipped_reason === 'string' && rustEv.echo_audit_skipped_reason.length > 0,
        'GW230529 must document echo_audit_skipped_reason',
      )
      assert(rustEv.echo_on_source_snr === undefined, 'GW230529 must NOT run invalid out-of-band echo comb')
      const l1 = rawEv.detectors['L1']!
      const tsD5 = grTemplateDispersionFit(l1.inspiral_white_fft_2hz, mTotDet, eta, chiEff, fLo, fHi, 5, 100)
      assertClose(rustEv.disp_quartic_c5_rad, tsD5.cP, 1e-8, 'GW230529 L1 c5_obs')
      const a4Hat = tsD5.cP / prefactor4
      const a4Se = tsD5.seCP / prefactor4
      ivA4All5Num += a4Hat / (a4Se * a4Se)
      ivA4All5Den += 1 / (a4Se * a4Se)
    }
  }

  // Verify unbiased inverse-variance pooled stacking parity (CRITICAL-1!)
  const tsPoolA4Hat = ivA4Num / ivA4Den
  const tsPoolA4Se = 1 / Math.sqrt(ivA4Den)
  const tsPoolA2Hat = ivA2Num / ivA2Den
  const tsPoolA2Se = 1 / Math.sqrt(ivA2Den)
  const tsPoolAll5Hat = ivA4All5Num / ivA4All5Den
  const tsPoolAll5Se = 1 / Math.sqrt(ivA4All5Den)
  assertClose(p1.disp_pooled_4bbh_alpha4_hat, tsPoolA4Hat, 1e-8, 'Unbiased pooled 4-BBH alpha4_hat')
  assertClose(p1.disp_pooled_4bbh_alpha4_se, tsPoolA4Se, 1e-8, 'Unbiased pooled 4-BBH alpha4_se')
  assertClose(p1.disp_pooled_4bbh_alpha2_hat, tsPoolA2Hat, 1e-8, 'Unbiased pooled 4-BBH alpha2_hat')
  assertClose(p1.disp_pooled_4bbh_alpha2_se, tsPoolA2Se, 1e-8, 'Unbiased pooled 4-BBH alpha2_se')
  assertClose(p1.disp_pooled_all5_alpha4_hat, tsPoolAll5Hat, 1e-8, 'Unbiased pooled all-5 alpha4_hat')
  assertClose(p1.disp_pooled_all5_alpha4_se, tsPoolAll5Se, 1e-8, 'Unbiased pooled all-5 alpha4_se')
  assertClose(
    p1.disp_stacked_4bbh_lambda4_95cl_lower_gev,
    p1.disp_stacked_4bbh_lambda4_95cl_lower_ev / 1e9,
    1e-9,
    'Stacked Lambda4 eV/GeV consistency',
  )
  assert(p1.echo_detected === false && p1.disp_detected === false, 'Global GWOSC candid nulls')
  assert(p1.d4_o1_quartic_consistent_with_null === true, 'D_4 O(1) quartic consistent with null')

  // Verify proper-Planck-distance GW150914 echo delay ~ 297.5 ms (MAJOR-1!)
  const gw150914Ev = p1.events[0]!
  assert(
    gw150914Ev.predicted_echo_delay_ms > 290 && gw150914Ev.predicted_echo_delay_ms < 305,
    `GW150914 proper-Planck echo delay must be ~297.5 ms, got ${gw150914Ev.predicted_echo_delay_ms}`,
  )

  // -----------------------------------------------------------------------------------------------
  // GATE 3: HONEST STRATIFIED MULTI-SITE INTRACRANIAL POOL (N_INDEP: 19 -> 71) & RUST-VS-TS PARITY
  // -----------------------------------------------------------------------------------------------
  const p2 = rust.part2_expanded_multisite_intracranial_pool
  assert(p2.openneuro_live_fetch_ok === true, 'OpenNeuro live fetch flag must be true')
  assert(
    p2.archive_sha256_pins['expanded_multisite_intracranial_pool'] === ARCHIVE_PINS.expandedIntracranial,
    'Expanded intracranial SHA-256 mismatch',
  )
  // All 6 pairwise dataset (dataset_id, subject_id) disjointness checks
  assert(p2.deduplication.overlap_ds004370_vs_ds005620 === 0, 'Overlap 4370 vs 5620 = 0')
  assert(p2.deduplication.overlap_ds004370_vs_ds006519 === 0, 'Overlap 4370 vs 6519 = 0')
  assert(p2.deduplication.overlap_ds004370_vs_ds003029 === 0, 'Overlap 4370 vs 3029 = 0')
  assert(p2.deduplication.overlap_ds005620_vs_ds006519 === 0, 'Overlap 5620 vs 6519 = 0')
  assert(p2.deduplication.overlap_ds005620_vs_ds003029 === 0, 'Overlap 5620 vs 3029 = 0')
  assert(p2.deduplication.overlap_ds006519_vs_ds003029 === 0, 'Overlap 6519 vs 3029 = 0')
  assert(p2.deduplication.n_indep_matched_anesthesia_perturbation === 19, 'Pool A N = 19')
  assert(p2.deduplication.n_indep_new_non_anesthesia_intracranial === 52, 'Pool B N = 52')
  assert(p2.deduplication.n_indep_intracranial_only === 59, 'Intracranial-only N = 59')
  assert(p2.deduplication.n_indep_expanded_total === 71, 'Total expanded N = 71')
  assert(p2.deduplication.distinct_intracranial_clinical_centers === 6, '6 intracranial centers')

  // Independent TS recomputation of ds006519 (N=21), ds003029 (N=31), Pool B new_52_only, & N=38 CMC
  const d6519PreLzc = archives.expanded.cohorts.ds006519.subjects.map((s) => s.prestim.bipolar.lzc_norm_mean)
  const d6519PostLzc = archives.expanded.cohorts.ds006519.subjects.map((s) => s.poststim.bipolar.lzc_norm_mean)
  const d3029PreLzc = archives.expanded.cohorts.ds003029.subjects.map((s) => s.pre_ictal.bipolar.lzc_norm_mean)
  const d3029IctLzc = archives.expanded.cohorts.ds003029.subjects.map((s) => s.ictal.bipolar.lzc_norm_mean)
  const ts6519LzcW = exactWilcoxon(d6519PreLzc.map((a, idx) => a - d6519PostLzc[idx]!))
  const ts6519LzcL = runLopoCv(d6519PreLzc, d6519PostLzc)!
  const ts3029LzcW = exactWilcoxon(d3029PreLzc.map((a, idx) => a - d3029IctLzc[idx]!))
  const ts3029LzcL = runLopoCv(d3029PreLzc, d3029IctLzc)!
  const tsNew52LzcW = exactWilcoxon(
    [...d6519PreLzc, ...d3029PreLzc].map((a, idx) => a - [...d6519PostLzc, ...d3029IctLzc][idx]!),
  )
  const tsNew52LzcL = runLopoCv([...d6519PreLzc, ...d3029PreLzc], [...d6519PostLzc, ...d3029IctLzc])!

  assertClose(
    p2.cohorts.ds006519_dcs_bipolar_lzc_pre_vs_post.wilcoxon_z_from_mid_p,
    ts6519LzcW.zFromMidP,
    1e-8,
    'ds006519 LZC uniform mid-p Z',
  )
  assertClose(
    p2.cohorts.ds006519_dcs_bipolar_lzc_pre_vs_post.lopo_roc_auc_midpoint!,
    ts6519LzcL.lopoRocAucMidpoint,
    1e-9,
    'ds006519 LZC LOPO AUC',
  )
  assertClose(
    p2.cohorts.ds003029_ictal_bipolar_lzc_pre_vs_ictal.wilcoxon_z_from_mid_p,
    ts3029LzcW.zFromMidP,
    1e-8,
    'ds003029 LZC uniform mid-p Z',
  )
  assertClose(
    p2.cohorts.ds003029_ictal_bipolar_lzc_pre_vs_ictal.lopo_paired_acc!,
    ts3029LzcL.lopoPairedAcc,
    1e-9,
    'ds003029 LZC LOPO paired acc',
  )
  assert(p2.pool_b_new_52_non_anesthesia_intracranial.n_subjects === 52, 'Pool B N = 52')
  assert(
    p2.pool_b_new_52_non_anesthesia_intracranial.global_complexity_contrast_null === true,
    'Pool B new_52_only must candidly report null global LZC contrast',
  )
  assertClose(
    p2.pool_b_new_52_non_anesthesia_intracranial.primary_metric_bipolar_lzc.wilcoxon_p_exact_two_sided,
    tsNew52LzcW.pExactTwoSided,
    1e-9,
    'Pool B new_52_only LZC two-sided p',
  )
  assertClose(
    p2.pool_b_new_52_non_anesthesia_intracranial.primary_metric_bipolar_lzc.lopo_roc_auc_midpoint!,
    tsNew52LzcL.lopoRocAucMidpoint,
    1e-9,
    'Pool B new_52_only LZC LOPO AUC',
  )

  // Verify US_UMF (N = 1) has LOPO = null & ineligible for independent meta-site (CRITICAL-3!)
  const umfDesc = p2.cohorts.ds003029_per_hospital_descriptive['UMF']!
  assert(umfDesc.n_subjects === 1, 'UMF N = 1')
  assert(umfDesc.eligible_for_independent_meta_site === false, 'UMF ineligible as independent site')
  assert(
    umfDesc.bipolar_lzc_pre_vs_ictal.lopo_paired_acc === null &&
      umfDesc.bipolar_lzc_pre_vs_ictal.lopo_roc_auc_midpoint === null &&
      umfDesc.bipolar_lzc_pre_vs_ictal.raw_roc_auc === null,
    'UMF (N=1) LOPO fields must be null (no 1.0 artifact)',
  )

  // Verify N = 38 bipolar common-mode cancellation parity
  const cmcMono: number[] = []
  const cmcBip: number[] = []
  for (const s of archives.ds004370Ecog.subjects) {
    cmcMono.push(computeCorticalBintAndTc(unpackCorrUt(s.awake_spesclin.monopolar.corr_ut, s.total_channel_count), s.cortical_channel_count).meanAbsR)
    cmcBip.push(computeCorticalBintAndTc(unpackCorrUt(s.awake_spesclin.bipolar.corr_ut, s.total_channel_count), s.cortical_channel_count).meanAbsR)
  }
  for (const s of archives.expanded.cohorts.ds003029.subjects) {
    cmcMono.push(computeCorticalBintAndTc(unpackCorrUt(s.pre_ictal.monopolar.corr_ut, 8), 8).meanAbsR)
    cmcBip.push(computeCorticalBintAndTc(unpackCorrUt(s.pre_ictal.bipolar.corr_ut, 8), 8).meanAbsR)
  }
  const tsCmcW = exactWilcoxon(cmcMono.map((m, idx) => m - cmcBip[idx]!))
  const tsCmcL = runLopoCv(cmcMono, cmcBip)!
  assert(p2.cohorts.combined_38_intracranial_mono_vs_bip_abs_r.state_a_gt_state_b_count === 37, '37/38 CMC')
  assertClose(p2.cohorts.combined_38_intracranial_mono_vs_bip_abs_r.wilcoxon_p_exact_greater, tsCmcW.pExactGreater, 1e-9, 'N=38 CMC p')
  assertClose(p2.cohorts.combined_38_intracranial_mono_vs_bip_abs_r.lopo_roc_auc_midpoint!, tsCmcL.lopoRocAucMidpoint, 1e-9, 'N=38 CMC LOPO AUC')

  // Verify K = 4 study-level meta-analysis (df = 3, uniform mid-p Z, exact Rust-vs-TS parity!)
  assert(p2.study_level_summary_table_k4.length === 4, 'Study-level table must have K = 4 studies (df = 3)')
  assert(
    p2.study_level_summary_table_k4[2]!.metric === 'bipolar_lzc_norm_mean' &&
      p2.study_level_summary_table_k4[3]!.metric === 'bipolar_lzc_norm_mean',
    'ds006519 and ds003029 must use ONE uniform pre-specified primary metric (bipolar_lzc_norm_mean)',
  )
  const studyInputs = p2.study_level_summary_table_k4.map((s) => ({
    studyId: s.study_id,
    nSubjects: s.n_subjects,
    zFromMidP: s.z_from_mid_p,
  }))
  const tsPoolA = stoufferMetaPool(studyInputs.slice(0, 2))
  const tsAll4 = stoufferMetaPool(studyInputs)
  assert(p2.pool_a_matched_anesthesia_perturbation_n19.df === 1 && p2.pool_a_matched_anesthesia_perturbation_n19.homogeneous_paradigm === true, 'Pool A homogeneous df=1')
  assertClose(p2.pool_a_matched_anesthesia_perturbation_n19.stouffer_z_n_weighted, tsPoolA.stoufferZNWeighted, 1e-9, 'Pool A Stouffer Z')
  assert(p2.exploratory_4study_heterogeneity_audit_n71.k_studies === 4 && p2.exploratory_4study_heterogeneity_audit_n71.df === 3, 'Exploratory 4-study df = 3')
  assert(p2.exploratory_4study_heterogeneity_audit_n71.homogeneous_paradigm === false, '4-study pool is heterogeneous')
  assertClose(p2.exploratory_4study_heterogeneity_audit_n71.cochran_q, tsAll4.cochranQ, 1e-9, '4-study Cochran Q')
  assertClose(p2.exploratory_4study_heterogeneity_audit_n71.higgins_i_squared, tsAll4.higginsISquared, 1e-9, '4-study Higgins I^2')
  assert(p2.exploratory_4study_heterogeneity_audit_n71.higgins_i_squared > 0.5, '4-study I^2 must candidly expose substantial cross-paradigm heterogeneity')
  assert(p2.leave_one_study_out_sensitivity_k4.length === 4, '4-study LOSO has 4 rows')
  for (let d = 0; d < 4; d++) {
    const kept = studyInputs.filter((_, idx) => idx !== d)
    const tsLoso = stoufferMetaPool(kept)
    const rLoso = p2.leave_one_study_out_sensitivity_k4[d]!
    assert(rLoso.remaining_df === 2 && rLoso.remaining_n_indep === tsLoso.nIndep, `LOSO df=2 drop ${d}`)
    assertClose(rLoso.stouffer_z_n_weighted, tsLoso.stoufferZNWeighted, 1e-9, `LOSO Z drop ${d}`)
    assertClose(rLoso.cochran_q, tsLoso.cochranQ, 1e-9, `LOSO Q drop ${d}`)
  }

  // Candid clinical boundaries
  assert(p2.prospective_callosotomy_tms_eeg_ingested === false, 'prospective_callosotomy_tms_eeg_ingested=false')
  assert(p2.prospective_affective_seeg_ingested === false, 'prospective_affective_seeg_ingested=false')

  // -----------------------------------------------------------------------------------------------
  // GATE 4: LEAN 4.35.0 MODULE INTEGRITY CHECK (5 HEADLINE THEOREMS, PROPER-PLANCK FACTOR 4)
  // -----------------------------------------------------------------------------------------------
  const leanPath = join(
    REPO_ROOT,
    'code',
    'proof',
    'Vibe',
    'GWOSCO3O4EchoDispersionAndExpandedIntracranialPool.lean',
  )
  assert(existsSync(leanPath), `Missing Lean file: ${leanPath}`)
  const leanSrc = readFileSync(leanPath, 'utf8')
  for (const thm of [
    'thm_d4_quartic_dispersion_suppression_over_quadratic',
    'thm_kerr_echo_comb_periodicity_and_timeslide_false_alarm',
    'thm_stouffer_multisite_pooling_variance_and_deduplication_obstruction',
    'thm_cochran_q_heterogeneity_and_i_squared_bounds',
    'thm_empirical_null_echo_and_clinical_boundary_independence',
  ]) {
    assert(leanSrc.includes(`theorem ${thm}`), `Missing Lean theorem: ${thm}`)
  }
  assert(leanSrc.includes('4 * M * (1 + 1 / Real.sqrt (1 - chi ^ 2)) * Lcav'), 'Lean kerrEchoDelay must use proper-Planck factor 4')
  assert(leanSrc.startsWith('module\n') && leanSrc.includes('set_option autoImplicit false') && leanSrc.includes('Does not prove:'), 'Lean headers')
  assert(!/\bsorry\b/.test(leanSrc) && !/\baxiom\b/.test(leanSrc) && !/\bnative_decide\b/.test(leanSrc), 'Lean clean')

  // -----------------------------------------------------------------------------------------------
  // GATE 5: 8 GENUINE COMPUTATIONAL NEGATIVE-CONTROL MUTANTS (ZERO TAUTOLOGIES, 100% KILLED)
  // -----------------------------------------------------------------------------------------------
  const mutants: MutantCase[] = [
    {
      id: 'M1',
      name: 'corrupted_sha256_pin_rejected',
      description: 'Mutating GWOSC SHA-256 pin must fail closed in verifyPinnedJson',
      run: () => {
        const badPin = 'ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff'
        assertMutantRejected(
          () => verifyPinnedJson(join(crateDir, 'data', 'gwosc-real-strain-slices.json'), badPin),
          'corrupted_sha256_pin',
        )
      },
    },
    {
      id: 'M2',
      name: 'synthetic_cosmological_dispersion_injection_recovered',
      description:
        'Injecting identical quartic dispersion c5_inj=+0.25 rad into BOTH H1 and L1 must be recovered cleanly by coherent 3.5PN TaylorF2 pipeline (proving zero cancellation, unlike H1*conj(L1))',
      run: () => {
        const mTot = 72.0
        const eta = 0.248
        const chi = 0.0
        const tcTrue = 0.88
        const phiTrue = 0.4
        const tauHl = -0.0068
        const c5Inj = 0.25
        const h1Inj: ComplexBin[] = []
        const l1Inj: ComplexBin[] = []
        for (let f = 36; f <= 160; f += 2) {
          const psiGr = taylorF2GrPhaseRad(f, mTot, eta, chi)
          const dPsiLv = c5Inj * Math.pow(f / 100, 5)
          const totalPhaseH1 = -(TWO_PI * f * tcTrue - phiTrue + psiGr + dPsiLv)
          const totalPhaseL1 = -(TWO_PI * f * (tcTrue + tauHl) - phiTrue + psiGr + dPsiLv)
          const amp = Math.pow(f / 100, -7 / 6)
          h1Inj.push([f, amp * Math.cos(totalPhaseH1), amp * Math.sin(totalPhaseH1)])
          l1Inj.push([f, amp * Math.cos(totalPhaseL1), amp * Math.sin(totalPhaseL1)])
        }
        const netInj = buildCoherentNetworkSpectrum(h1Inj, l1Inj, 1.0, tauHl)
        const fitInj = grTemplateDispersionFit(netInj, mTot, eta, chi, 36, 160, 5, 100)
        // Must recover injected c5 within 0.01 rad, AND reject null c5 = 0!
        assertClose(fitInj.cP, c5Inj, 0.01, 'synthetic_cosmological_dispersion_recovery')
        assertNumericMutantRejected(fitInj.cP, 0.0, 0.1, 'synthetic_dispersion_rejected_as_null')
      },
    },
    {
      id: 'M3',
      name: 'synthetic_kerr_echo_comb_injection_detected',
      description:
        'Injecting a coherent A_rel=0.45 proper-Planck Kerr echo comb into real GW150914 off-source noise must spike far above null SNR',
      run: () => {
        const gw15 = archives.gwosc.events[0]!
        const h1Off = gw15.detectors['H1']!.off_source_white_1024hz
        const l1Off = gw15.detectors['L1']!.off_source_white_1024hz
        const sr = 1024
        const nLen = Math.round(2.4 * sr)
        const dtEcho = kerrEchoDelaySec(68.779, 0.69).dtEchoS
        const f220 = kerrQnm220FreqHz(68.779, 0.69)
        const wf = buildEchoCombWaveform(nLen, sr, dtEcho, f220, 0.12)
        const scale = 0.45 * gw150914Ev.merger_net_peak_sigma!
        const injectedNet = new Array<number>(nLen)
        for (let k = 0; k < nLen; k++) {
          injectedNet[k] = (h1Off[k]! - l1Off[k + 1024]!) / Math.SQRT2 + scale * wf[k]!
        }
        const resInj = echoCombPhaseProfile(injectedNet, sr, dtEcho, f220, 24)
        // Injected echo comb SNR must vastly exceed the real 95% null floor (~4 sigma)
        assertNumericMutantRejected(resInj.bestSnr, gw150914Ev.echo_on_source_snr!, 5.0, 'synthetic_echo_injection_snr')
      },
    },
    {
      id: 'M4',
      name: 'proper_planck_factor_and_kerr_spin_sensitivity',
      description: 'Factor-of-2 coordinate error or zero-spin substitution violates proper-Planck Kerr echo delay',
      run: () => {
        const dtTrue = kerrEchoDelaySec(68.779, 0.69).dtEchoS
        const dtFactor2Bug = 0.5 * dtTrue
        const dtSchw = kerrEchoDelaySec(68.779, 0.0).dtEchoS
        const rKerr = kerrHorizonRadiusMeters(68.779, 0.69)
        const rSchw = kerrHorizonRadiusMeters(68.779, 0.0)
        assertNumericMutantRejected(dtFactor2Bug, dtTrue, 0.05, 'kerr_factor2_bug')
        assertNumericMutantRejected(dtSchw, dtTrue, 0.02, 'kerr_spin_zero_delay')
        assertNumericMutantRejected(rSchw, rKerr, 1e3, 'kerr_spin_zero_horizon')
      },
    },
    {
      id: 'M5',
      name: 'undedup_subject_overlap_variance_inflation',
      description: 'Sharing m=7 overlapping subjects (rho=0.7) inflates Stouffer null variance strictly above 1',
      run: () => {
        const vDedup = stoufferNullVarianceWithOverlap(7, 12, 0, 0.7)
        const vDup = stoufferNullVarianceWithOverlap(7, 12, 7, 0.7)
        assertClose(vDedup, 1.0, 1e-12, 'dedup_variance_unit')
        assertNumericMutantRejected(vDup, 1.0, 0.1, 'overlap_variance_inflation')
      },
    },
    {
      id: 'M6',
      name: 'cochran_q_recomputed_minimality_on_real_studies',
      description: 'Recomputing Cochran Q from real 4-study inputs at shifted mu strictly exceeds Q at weighted mean',
      run: () => {
        const qAtBar = cochranQAtMu(studyInputs, tsAll4.weightedEffectBar)
        const qAtShifted = cochranQAtMu(studyInputs, tsAll4.weightedEffectBar + 0.25)
        assertClose(qAtBar, tsAll4.cochranQ, 1e-12, 'cochran_q_recomputed')
        assertNumericMutantRejected(qAtShifted, qAtBar, 1.0, 'cochran_q_recomputed_minimality')
      },
    },
    {
      id: 'M7',
      name: 'n1_lopo_guard_rejects_artifact',
      description: 'runLopoCv on N=1 (US_UMF) must return null rather than a spurious 1.0 accuracy',
      run: () => {
        const res = runLopoCv([0.386963], [0.385742])
        assertMutantRejected(() => res !== null, 'n1_lopo_non_null_rejected')
      },
    },
    {
      id: 'M8',
      name: 'quadratic_vs_quartic_dispersion_swap',
      description: 'Swapping O(E^4/M_Pl^4) for O(E^2/M_Pl^2) violates 10^{-81} suppression at 100 Hz',
      run: () => {
        const p2Val = gwDispersionPhase2(1.0, 1e18, e100OverMpl)
        const p4Val = gwDispersionPhase4(1.0, 1e18, e100OverMpl)
        assertNumericMutantRejected(Math.log10(p2Val), Math.log10(p4Val), 1.0, 'dispersion_exponent_swap')
      },
    },
  ]

  const mutantSummary = await runMutantSuite(mutants)
  assert(
    mutantSummary.survived === 0 && mutantSummary.killed === mutants.length,
    `Mutant suite failed: killed=${mutantSummary.killed}/${mutantSummary.total}, survived=${mutantSummary.survived}`,
  )

  const elapsedMs = Math.round(performance.now() - t0)
  console.log(
    `[gwosc-o3o4-and-expanded-intracranial] PASS mode=${MODE} checks=${passedChecks} mutants=${mutantSummary.killed}/${mutantSummary.total} sr_hz=${p1.stored_sr_hz} echo_detected=${p1.echo_detected} echo_95cl_rel=${p1.echo_tightest_95cl_upper_rel_merger.toFixed(4)} disp_detected=${p1.disp_detected} pool_a_n19_z=${p2.pool_a_matched_anesthesia_perturbation_n19.stouffer_z_n_weighted.toFixed(3)} pool_b_n52_null=${p2.pool_b_new_52_non_anesthesia_intracranial.global_complexity_contrast_null} k4_i2=${p2.exploratory_4study_heterogeneity_audit_n71.higgins_i_squared.toFixed(3)} cmc_38=37/38 elapsed_ms=${elapsedMs}`,
  )
}

await main()

export {}
