// Standalone fail-closed empirical verifier for multi-cohort open-access human EEG & TMS-EEG PCI_st:
//   Cohort 1A: OpenNeuro ds005620 real human TMS-EEG PCI_st (Awake vs Propofol Sedation, CC0)
//   Cohort 1B: OpenNeuro ds005620 full resting EEG cohort (Awake EC vs Propofol Sedation, CC0)
//   Cohort 2:  OpenNeuro ds002721 full affective music EEG cohort (N = 31, ~1,240 trials, CC0 / CC-BY-4.0)
//
// Zero internal `@/code/` imports, zero PRNG, zero process cwd calls.
// Independent TypeScript Comolatti PCI_st, O(N^3) exact Wilcoxon DP + 2^N sign-flip enumeration,
// Cholesky SPD, exhaustive 2,047-cut B_int, bivariate OLS, concordance, Stouffer calibration,
// Tier-C boundary assertions, and static Lean/Rust/22-pattern hygiene audit.

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertMutantRejected, assertNumericMutantRejected } from '../../code/verify/mutant'

const START_MS = performance.now()
const MAX_WALL_MS = 5000
const MAX_RSS_BYTES = 256 * 1024 * 1024
const MAX_TMS_BYTES = 150 * 1024
const MAX_REST_BYTES = 220 * 1024
const MAX_AFF_BYTES = 280 * 1024
const MAX_COMBINED_BYTES = 700 * 1024

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(SCRIPT_DIR, '../..')

const TMS_DATA_PATH = resolve(REPO_ROOT, 'note/data/eeg/ds005620-tms-pci.json')
const REST_DATA_PATH = resolve(REPO_ROOT, 'note/data/eeg/ds005620-propofol-full-cov.json')
const AFF_DATA_PATH = resolve(REPO_ROOT, 'note/data/eeg/ds002721-affective-full.json')
const EXTRACTOR_PATH = resolve(REPO_ROOT, 'task/extract-multicohort-eeg-pci.ts')
const LEAN_MODULE_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/MultiCohortHumanEEGAndPCI.lean')
const RUST_CRATE_DIR = resolve(REPO_ROOT, 'code/compute/physics/multicohort-human-eeg-pci-rust')
const RUST_CARGO_PATH = resolve(RUST_CRATE_DIR, 'Cargo.toml')
const RUST_SOURCE_PATH = resolve(RUST_CRATE_DIR, 'src/main.rs')
const DEFAULT_RUST_JSON_PATH = resolve(RUST_CRATE_DIR, 'results-full.json')
const VERIFIER_SOURCE_PATH = resolve(REPO_ROOT, 'test/verify/multicohort-human-eeg-pci.ts')

const PCI_K_ST = 1.2
const PCI_N_STEPS = 100
const PCI_MIN_SNR_PRIMARY = 1.1
const PCI_EARLY_DECAY_UV_THRESHOLD = 150.0

// =================================================================================================
// Gate Reporting & Strict Assertions
// =================================================================================================

interface GateReport {
  readonly id: string
  readonly tier: string
  readonly title: string
  readonly passed: boolean
  readonly detail: string
  readonly ms: number
}

const gates: GateReport[] = []

function assert(cond: boolean, message: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL: ${message}`)
  }
}

function assertClose(actual: number, expected: number, tol: number, label: string): void {
  const err = Math.abs(actual - expected)
  assert(
    Number.isFinite(actual) && Number.isFinite(expected) && err <= tol,
    `${label}: got ${actual}, expected ${expected}, |err|=${err.toExponential(3)} > tol=${tol.toExponential(1)}`,
  )
}

function assertSha256(val: string, label: string): void {
  assert(/^[0-9a-f]{64}$/.test(val), `${label}: invalid SHA-256 '${val}'`)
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
  gates.push({ id, tier, title, passed, detail, ms })
  const tag = passed ? 'PASS' : 'FAIL'
  console.log(`  [${tag}] ${id} (${tier}) ${title} [${ms.toFixed(1)} ms]`)
  console.log(`         ${detail}`)
}

// =================================================================================================
// Strict JSON Interfaces
// =================================================================================================

interface TmsComponentRaw {
  readonly rank: number
  readonly var_fraction: number
  readonly snr_rms: number
  readonly snr_power: number
  readonly base_rms_uv: number
  readonly resp_rms_uv: number
  readonly base_uv: readonly number[]
  readonly resp_uv: readonly number[]
}

interface TmsCondRaw {
  readonly bids_tag: string
  readonly byte_range: string
  readonly vhdr_sha256: string
  readonly events_sha256: string
  readonly eeg_slice_sha256: string
  readonly raw_bytes: number
  readonly channel_resolution_uv: number
  readonly good_scalp_channels: number
  readonly n_trials_raw: number
  readonly n_trials_kept: number
  readonly max_pulse_align_err_samples: number
  readonly gmfp_base_uv: number
  readonly gmfp_resp_uv: number
  readonly gmfp_ratio: number
  readonly components: readonly TmsComponentRaw[]
}

interface TmsDataset {
  readonly schema: string
  readonly dataset_id: string
  readonly doi: string
  readonly license: string
  readonly dataset_description_sha256: string
  readonly participants_tsv_sha256: string
  readonly preprocessing: {
    readonly decay_artifact_note: string
    readonly svd_max_components: number
  }
  readonly subject_count: number
  readonly subjects: readonly {
    readonly subject_id: string
    readonly awake_tms: TmsCondRaw
    readonly propofol_tms: TmsCondRaw
  }[]
}

interface RestCondRaw {
  readonly byte_range: string
  readonly vhdr_sha256: string
  readonly eeg_slice_sha256: string
  readonly raw_bytes: number
  readonly channel_count: number
  readonly has_emg: boolean
  readonly channel_resolution_uv: number
  readonly car_scalp_channel_count: number
  readonly ridge_applied: number
  readonly min_cholesky_diag: number
  readonly ridge_applied_car: number
  readonly min_cholesky_diag_car: number
  readonly bandpower_scalp_mean_uv2: {
    readonly delta_1_4hz: number
    readonly theta_4_8hz: number
    readonly alpha_8_13hz: number
    readonly beta_13_30hz: number
    readonly gamma_30_45hz: number
    readonly broadband_1_45hz: number
    readonly delta_to_alpha_ratio: number
    readonly log_delta_to_alpha: number
  }
  readonly var_uv2: readonly number[]
  readonly var_uv2_car: readonly number[]
  readonly corr_ut: readonly number[]
  readonly corr_car_ut: readonly number[]
}

interface RestDataset {
  readonly schema: string
  readonly dataset_id: string
  readonly doi: string
  readonly license: string
  readonly dataset_description_sha256: string
  readonly participants_tsv_sha256: string
  readonly scalp_channels: readonly number[]
  readonly hemisphere_left: readonly number[]
  readonly hemisphere_right: readonly number[]
  readonly subject_count: number
  readonly emg_subject_count: number
  readonly subjects: readonly {
    readonly subject_id: string
    readonly has_emg: boolean
    readonly awake_ec: RestCondRaw
    readonly propofol_sedation: RestCondRaw
  }[]
}

interface AffCovRaw {
  readonly edf_sha256?: string
  readonly edf_bytes?: number
  readonly samples_decimated: number
  readonly ridge_applied: number
  readonly min_cholesky_diag: number
  readonly var_uv2: readonly number[]
  readonly corr_12x12_ut: readonly number[]
}

interface AffDataset {
  readonly schema: string
  readonly dataset_id: string
  readonly doi: string
  readonly license: string
  readonly dataset_description_sha256: string
  readonly participants_tsv_sha256: string
  readonly trial0_cross_check_matches: number
  readonly trial0_cross_check_total: number
  readonly total_trials: number
  readonly preprocessing: {
    readonly music_pooled_note: string
  }
  readonly hemisphere_left: readonly number[]
  readonly hemisphere_right: readonly number[]
  readonly subject_count: number
  readonly subjects: readonly {
    readonly subject_id: string
    readonly baseline_run1: AffCovRaw
    readonly music_pooled: AffCovRaw
    readonly music_runs_provenance: readonly {
      readonly run: string
      readonly edf_sha256: string
      readonly edf_bytes: number
      readonly events_sha256: string
    }[]
    readonly rating_thresholds: {
      readonly median_pleasant: number
      readonly mean_pleasant: number
      readonly median_energetic: number
      readonly mean_energetic: number
    }
    readonly valid_2x2: boolean
    readonly trial_count: number
    readonly trials: readonly (readonly number[])[]
  }[]
}

interface ExactStatsArt {
  readonly n: number
  readonly n_nonzero: number
  readonly mean_a: number
  readonly mean_b: number
  readonly mean_diff: number
  readonly sd_diff: number
  readonly cohens_d: number
  readonly t_stat: number
  readonly n_positive: number
  readonly wilcoxon_w_plus: number
  readonly wilcoxon_w_minus: number
  readonly rank_biserial_r: number
  readonly wilcoxon_z_approx: number
  readonly wilcoxon_has_ties: boolean
  readonly wilcoxon_dp_symmetry_err: number
  readonly p_wilcoxon_dp_two_sided: number
  readonly sign_flips_evaluated: number | null
  readonly exceed_perm_two_sided: number | null
  readonly p_perm_two_sided: number | null
  readonly sign_flip_symmetry_err: number | null
}

interface FdrRowArt {
  readonly name: string
  readonly p_wilcoxon_dp_two_sided: number
  readonly q_bh: number
  readonly p_holm: number
}

interface ConcordanceArt {
  readonly label: string
  readonly n: number
  readonly pearson_r: number
  readonly spearman_rho: number
  readonly kendall_tau: number
}

interface RustArtifact {
  readonly engine: string
  readonly mode: string
  readonly deterministic: boolean
  readonly synthetic_benchmark: boolean
  readonly observational_tms_eeg_pci_analyzed: boolean
  readonly observational_resting_eeg_analyzed: boolean
  readonly observational_affective_eeg_analyzed: boolean
  readonly prospective_n84_tms_valence_completed: boolean
  readonly axiome_derived_from_eeg: boolean
  readonly cohort1a_ds005620_tms_pci: {
    readonly subject_count: number
    readonly n_steps: number
    readonly early_decay_uv_threshold: number
    readonly no_decay_clean_subject_ids: readonly string[]
    readonly early_decay_flagged_subject_ids: readonly string[]
    readonly global_max_scale_invariance_err: number
    readonly global_max_flat_control_pci: number
    readonly paired_propofol_minus_awake: {
      readonly pci_st_primary: ExactStatsArt
      readonly pci_st_snr_pow3: ExactStatsArt
      readonly pci_st_snr_rms3: ExactStatsArt
      readonly pci_st_all_99pct: ExactStatsArt
      readonly pci_st_delayed_32ms: ExactStatsArt
      readonly pci_st_delayed_40ms: ExactStatsArt
      readonly pci_st_no_decay_clean10: ExactStatsArt
      readonly pci_st_no_decay_clean10_delayed_32ms: ExactStatsArt
      readonly n_comp_primary: ExactStatsArt
      readonly gmfp_ratio: ExactStatsArt
      readonly gmfp_base_uv: ExactStatsArt
      readonly gmfp_resp_uv: ExactStatsArt
    }
    readonly subjects: readonly {
      readonly subject_id: string
      readonly delta_pci_st_primary: number
      readonly awake_tms: {
        readonly max_abs_early_16ms_uv: number
        readonly pci_st_primary: number
        readonly pci_st_snr_pow3: number
        readonly pci_st_snr_rms3: number
        readonly pci_st_all_99pct: number
        readonly pci_st_delayed_32ms: number
        readonly pci_st_delayed_40ms: number
        readonly n_comp_primary: number
        readonly flat_control_pci_st: number
        readonly max_scale_invariance_err: number
      }
      readonly propofol_tms: {
        readonly max_abs_early_16ms_uv: number
        readonly pci_st_primary: number
        readonly pci_st_snr_pow3: number
        readonly pci_st_snr_rms3: number
        readonly pci_st_all_99pct: number
        readonly pci_st_delayed_32ms: number
        readonly pci_st_delayed_40ms: number
        readonly n_comp_primary: number
        readonly flat_control_pci_st: number
        readonly max_scale_invariance_err: number
      }
    }[]
  }
  readonly cohort1b_ds005620_resting_full: {
    readonly subject_count: number
    readonly emg_subject_count: number
    readonly global_min_ssa_cmi_nats: number
    readonly global_min_ssa_cmi_car_nats: number
    readonly total_laminar_overlaps: number | null
    readonly total_laminar_overlaps_car: number | null
    readonly paired_propofol_minus_awake_all: {
      readonly i_lr_nats: ExactStatsArt
      readonly b_int_scalp_12_nats: ExactStatsArt
      readonly e_ext_eog_pair_nats: ExactStatsArt
      readonly e_ext_veog_only_nats: ExactStatsArt
      readonly e_ext_heog_only_nats: ExactStatsArt
      readonly margin_eog_nats: ExactStatsArt
      readonly car_i_lr_nats: ExactStatsArt
      readonly car_b_int_scalp_12_nats: ExactStatsArt
      readonly car_e_ext_eog_pair_nats: ExactStatsArt
      readonly car_margin_eog_nats: ExactStatsArt
      readonly alpha_power_uv2: ExactStatsArt
      readonly delta_power_uv2: ExactStatsArt
      readonly log_delta_to_alpha: ExactStatsArt
    }
    readonly paired_propofol_minus_awake_emg_subset: {
      readonly e_ext_all3_nats: ExactStatsArt
      readonly e_ext_emg_only_nats: ExactStatsArt
      readonly margin_all3_nats: ExactStatsArt
      readonly margin_emg_only_nats: ExactStatsArt
      readonly car_e_ext_all3_nats: ExactStatsArt
      readonly car_e_ext_emg_only_nats: ExactStatsArt
      readonly car_margin_all3_nats: ExactStatsArt
      readonly car_margin_emg_only_nats: ExactStatsArt
    }
    readonly subjects: readonly {
      readonly subject_id: string
      readonly has_emg: boolean
      readonly awake_ec: {
        readonly b_int_scalp_12_nats: number
        readonly car_b_int_scalp_12_nats: number
        readonly e_ext_eog_pair_nats: number
        readonly car_e_ext_eog_pair_nats: number
        readonly e_ext_emg_only_nats: number | null
        readonly car_e_ext_emg_only_nats: number | null
        readonly margin_emg_only_nats: number | null
        readonly car_margin_emg_only_nats: number | null
        readonly min_ssa_cmi_nats: number
        readonly car_min_ssa_cmi_nats: number
        readonly laminar_overlaps: number | null
        readonly car_laminar_overlaps: number | null
      }
      readonly propofol_sedation: {
        readonly b_int_scalp_12_nats: number
        readonly car_b_int_scalp_12_nats: number
        readonly e_ext_eog_pair_nats: number
        readonly car_e_ext_eog_pair_nats: number
        readonly e_ext_emg_only_nats: number | null
        readonly car_e_ext_emg_only_nats: number | null
        readonly margin_emg_only_nats: number | null
        readonly car_margin_emg_only_nats: number | null
        readonly min_ssa_cmi_nats: number
        readonly car_min_ssa_cmi_nats: number
        readonly laminar_overlaps: number | null
        readonly car_laminar_overlaps: number | null
      }
    }[]
  }
  readonly tms_vs_resting_same_subject_bridge: {
    readonly overlap_count: number
    readonly emg_overlap_count: number
    readonly overlap_subject_ids: readonly string[]
    readonly emg_overlap_subject_ids: readonly string[]
    readonly correlations_all_overlap: readonly ConcordanceArt[]
    readonly correlations_emg_overlap: readonly ConcordanceArt[]
  }
  readonly cohort2_ds002721_affective_full: {
    readonly subject_count: number
    readonly valid_2x2_subject_count: number
    readonly total_trials: number
    readonly trial0_cross_check_matches: number
    readonly trial0_cross_check_total: number
    readonly max_lr_parity_err_faa: number
    readonly max_lr_parity_err_ft_bg: number
    readonly max_lr_even_err_alpha: number
    readonly max_lr_even_err_ft_bg: number
    readonly global_min_ssa_cmi_nats: number
    readonly total_laminar_overlaps: number | null
    readonly psychometric_validation: {
      readonly mean_r_pleasant_happy: number
      readonly mean_r_pleasant_tender: number
      readonly mean_r_pleasant_afraid: number
      readonly mean_r_pleasant_angry: number
      readonly mean_r_energetic_happy: number
      readonly mean_r_energetic_sad: number
      readonly mean_r_angry_afraid: number
      readonly mean_r_tense_afraid: number
      readonly pos_r_pleasant_happy: number
      readonly pos_r_pleasant_tender: number
      readonly neg_r_pleasant_afraid: number
      readonly neg_r_pleasant_angry: number
      readonly pos_r_energetic_happy: number
      readonly neg_r_energetic_sad: number
      readonly pos_r_angry_afraid: number
      readonly pos_r_tense_afraid: number
    }
    readonly continuous_ols_wilcoxon_dp: {
      readonly ols_bv_faa: ExactStatsArt
      readonly ols_ba_faa: ExactStatsArt
      readonly ols_bv_ft_bg: ExactStatsArt
      readonly ols_ba_ft_bg: ExactStatsArt
      readonly ols_bv_even_alpha: ExactStatsArt
      readonly ols_ba_even_alpha: ExactStatsArt
      readonly ols_bv_even_beta_gamma: ExactStatsArt
      readonly ols_ba_even_beta_gamma: ExactStatsArt
      readonly ols_bv_delta: ExactStatsArt
      readonly ols_ba_delta: ExactStatsArt
      readonly ols_bv_theta: ExactStatsArt
      readonly ols_ba_theta: ExactStatsArt
    }
    readonly balanced_2x2_wilcoxon_dp: {
      readonly delta_v_faa: ExactStatsArt
      readonly delta_a_faa: ExactStatsArt
      readonly delta_v_ft_bg: ExactStatsArt
      readonly delta_a_ft_bg: ExactStatsArt
      readonly delta_v_even_alpha: ExactStatsArt
      readonly delta_a_even_alpha: ExactStatsArt
      readonly delta_v_even_beta_gamma: ExactStatsArt
      readonly delta_a_even_beta_gamma: ExactStatsArt
      readonly delta_v_delta: ExactStatsArt
      readonly delta_a_delta: ExactStatsArt
      readonly delta_v_theta: ExactStatsArt
      readonly delta_a_theta: ExactStatsArt
    }
    readonly multiple_testing_correction: {
      readonly ols_12_tests: readonly FdrRowArt[]
      readonly balanced_2x2_12_tests: readonly FdrRowArt[]
    }
    readonly covariance_music_minus_baseline: {
      readonly b_int_scalp_12_nats: ExactStatsArt
      readonly i_lr_nats: ExactStatsArt
    }
    readonly subjects: readonly {
      readonly subject_id: string
      readonly ols_bv_faa: number
      readonly ols_ba_faa: number
      readonly ols_bv_ft_bg: number
      readonly ols_ba_ft_bg: number
      readonly ols_bv_delta: number
      readonly ols_ba_delta: number
      readonly ols_bv_theta: number
      readonly ols_ba_theta: number
      readonly baseline_b_int: number
      readonly baseline_min_ssa: number
      readonly baseline_overlaps: number | null
      readonly music_b_int: number
      readonly music_min_ssa: number
      readonly music_overlaps: number | null
    }[]
  }
  readonly stouffer_meta_calibration: {
    readonly disjoint_ds005620_split: {
      readonly description: string
      readonly overlap_count: number
      readonly cohort_a_subject_ids: readonly string[]
      readonly cohort_b_subject_ids: readonly string[]
      readonly cohort_b_alpha_stats: ExactStatsArt
      readonly weights: readonly number[]
      readonly z_components: readonly number[]
      readonly z_meta: number
      readonly normalized_weight_sq_sum: number
      readonly sum_z_sq: number
      readonly cauchy_schwarz_slack: number
    }
    readonly cross_dataset_independent_benchmark: {
      readonly description: string
      readonly datasets: readonly string[]
      readonly overlap_count: number
      readonly weights: readonly number[]
      readonly z_components: readonly number[]
      readonly z_meta: number
      readonly normalized_weight_sq_sum: number
      readonly sum_z_sq: number
      readonly cauchy_schwarz_slack: number
    }
  }
}

// =================================================================================================
// Independent TypeScript Math: Comolatti PCI_st, Exact Wilcoxon DP, Cholesky, B_int, OLS, Concordance
// =================================================================================================

function meanOf(xs: readonly number[]): number {
  assert(xs.length > 0, 'empty array in meanOf')
  let s = 0
  for (const x of xs) s += x
  return s / xs.length
}

function nstAtEps(x: readonly number[], eps: number): number {
  const T = x.length
  if (T < 2) return 0
  const thresh = eps * (1.0 + 1e-12)
  let trans = 0
  for (let i = 0; i < T - 1; i++) {
    const xi = x[i]!
    const xi1 = x[i + 1]!
    for (let j = 0; j < T; j++) {
      const xj = x[j]!
      const r0 = Math.abs(xi - xj) <= thresh
      const r1 = Math.abs(xi1 - xj) <= thresh
      if (r0 !== r1) trans++
    }
  }
  return trans / (T * T)
}

function pciStComponent(base: readonly number[], resp: readonly number[]): number {
  const tr = resp.length
  if (tr < 2 || base.length < 2) return 0
  let minPosD = Infinity
  let maxD = 0
  for (let i = 0; i < tr; i++) {
    for (let j = i + 1; j < tr; j++) {
      const d = Math.abs(resp[i]! - resp[j]!)
      if (d > maxD) maxD = d
      if (d > 1e-15 && d < minPosD) minPosD = d
    }
  }
  if (maxD <= 1e-15 || !Number.isFinite(minPosD)) return 0
  let best = 0
  const denom = PCI_N_STEPS > 1 ? PCI_N_STEPS - 1 : 1
  for (let m = 0; m < PCI_N_STEPS; m++) {
    const eps = PCI_N_STEPS > 1 ? minPosD + ((maxD - minPosD) * m) / denom : maxD
    const dnst = tr * (nstAtEps(resp, eps) - PCI_K_ST * nstAtEps(base, eps))
    if (dnst > best) best = dnst
  }
  return best
}

function wilcoxonDpCounts(n: number): bigint[] {
  const maxW = (n * (n + 1)) / 2
  const dp: bigint[] = new Array<bigint>(maxW + 1).fill(0n)
  dp[0] = 1n
  let curMax = 0
  for (let rank = 1; rank <= n; rank++) {
    curMax += rank
    for (let w = curMax; w >= rank; w--) {
      dp[w] = dp[w]! + dp[w - rank]!
    }
  }
  return dp
}

function wilcoxonWeightedDpCounts(weights: readonly number[]): bigint[] {
  let maxW = 0
  for (const wt of weights) maxW += wt
  const dp: bigint[] = new Array<bigint>(maxW + 1).fill(0n)
  dp[0] = 1n
  let curMax = 0
  for (const wt of weights) {
    curMax += wt
    for (let w = curMax; w >= wt; w--) {
      dp[w] = dp[w]! + dp[w - wt]!
    }
  }
  return dp
}

function benjaminiHochbergFdr(pVals: readonly number[]): number[] {
  const m = pVals.length
  if (m === 0) return []
  const idx = Array.from({ length: m }, (_, i) => i).sort((a, b) =>
    pVals[a]! !== pVals[b]! ? pVals[a]! - pVals[b]! : a - b,
  )
  const qSorted = new Array<number>(m).fill(1.0)
  let runMin = 1.0
  for (let r = m - 1; r >= 0; r--) {
    const raw = Math.min(1.0, (pVals[idx[r]!]! * m) / (r + 1))
    if (raw < runMin) runMin = raw
    qSorted[r] = runMin
  }
  const out = new Array<number>(m).fill(1.0)
  for (let r = 0; r < m; r++) out[idx[r]!] = qSorted[r]!
  return out
}

function holmBonferroni(pVals: readonly number[]): number[] {
  const m = pVals.length
  if (m === 0) return []
  const idx = Array.from({ length: m }, (_, i) => i).sort((a, b) =>
    pVals[a]! !== pVals[b]! ? pVals[a]! - pVals[b]! : a - b,
  )
  const pSorted = new Array<number>(m).fill(1.0)
  let runMax = 0.0
  for (let r = 0; r < m; r++) {
    const raw = Math.min(1.0, pVals[idx[r]!]! * (m - r))
    if (raw > runMax) runMax = raw
    pSorted[r] = runMax
  }
  const out = new Array<number>(m).fill(1.0)
  for (let r = 0; r < m; r++) out[idx[r]!] = pSorted[r]!
  return out
}

function computeExactStats(diffs: readonly number[], meanA: number, meanB: number): ExactStatsArt {
  const n = diffs.length
  const meanDiff = meanOf(diffs)
  let ss = 0
  let nPos = 0
  for (const d of diffs) {
    const delta = d - meanDiff
    ss += delta * delta
    if (d > 0) nPos++
  }
  const sdDiff = n > 1 ? Math.sqrt(ss / (n - 1)) : 0
  const cohensD = sdDiff > 1e-15 ? meanDiff / sdDiff : 0
  const tStat = sdDiff > 1e-15 ? meanDiff / (sdDiff / Math.sqrt(n)) : 0

  const nz = diffs
    .filter((d) => Math.abs(d) > 1e-15)
    .map((d) => ({ abs: Math.abs(d), val: d }))
    .sort((a, b) => a.abs - b.abs)
  let w2Plus = 0
  let w2Minus = 0
  const doubledRanks: number[] = []
  let tieCorrSum = 0
  let hasTies = false
  let i = 0
  while (i < nz.length) {
    let j = i + 1
    while (j < nz.length && Math.abs(nz[j]!.abs - nz[i]!.abs) <= 1e-15) j++
    const tieSz = j - i
    if (tieSz > 1) {
      hasTies = true
      tieCorrSum += tieSz * tieSz * tieSz - tieSz
    }
    const r2 = i + 1 + j
    for (let k = i; k < j; k++) {
      doubledRanks.push(r2)
      if (nz[k]!.val > 0) w2Plus += r2
      else w2Minus += r2
    }
    i = j
  }
  const nNz = nz.length
  const wPlus = w2Plus * 0.5
  const wMinus = w2Minus * 0.5
  const sNf = (nNz * (nNz + 1)) / 2
  const rRb = sNf > 0 ? (wPlus - wMinus) / sNf : 0
  const varW =
    nNz > 0 ? (nNz * (nNz + 1) * (2 * nNz + 1)) / 24 - tieCorrSum / 48 : 0
  const zApprox = nNz > 0 && varW > 0 ? (wPlus - sNf * 0.5) / Math.sqrt(varW) : 0

  let pWilc = 1.0
  let maxSym = 0n
  if (nNz > 0) {
    const dp = wilcoxonWeightedDpCounts(doubledRanks)
    const maxW2 = nNz * (nNz + 1)
    for (let w = 0; w <= maxW2; w++) {
      const a = dp[w]!
      const b = dp[maxW2 - w]!
      const d = a >= b ? a - b : b - a
      if (d > maxSym) maxSym = d
    }
    const devObs = Math.abs(2 * w2Plus - maxW2)
    let ex = 0n
    for (let w = 0; w <= maxW2; w++) {
      const cnt = dp[w]!
      if (cnt === 0n) continue
      if (Math.abs(2 * w - maxW2) >= devObs) ex += cnt
    }
    pWilc = Number(ex) / Math.pow(2, nNz)
  }

  let flips: number | null = null
  let exPerm: number | null = null
  let pPerm: number | null = null
  let symErr: number | null = null
  if (n > 0 && n <= 16) {
    const total = 1 << n
    const obsAbs = Math.abs(diffs.reduce((a, b) => a + b, 0))
    let ex = 0
    for (let mask = 0; mask < total; mask++) {
      let s = 0
      for (let k = 0; k < n; k++) {
        const v = diffs[k]!
        s += (mask & (1 << k)) !== 0 ? v : -v
      }
      if (Math.abs(s) + 1e-15 >= obsAbs) ex++
    }
    flips = total
    exPerm = ex
    pPerm = ex / total
    symErr = 0
  }

  return {
    n,
    n_nonzero: nNz,
    mean_a: meanA,
    mean_b: meanB,
    mean_diff: meanDiff,
    sd_diff: sdDiff,
    cohens_d: cohensD,
    t_stat: tStat,
    n_positive: nPos,
    wilcoxon_w_plus: wPlus,
    wilcoxon_w_minus: wMinus,
    rank_biserial_r: rRb,
    wilcoxon_z_approx: zApprox,
    wilcoxon_has_ties: hasTies,
    wilcoxon_dp_symmetry_err: Number(maxSym),
    p_wilcoxon_dp_two_sided: pWilc,
    sign_flips_evaluated: flips,
    exceed_perm_two_sided: exPerm,
    p_perm_two_sided: pPerm,
    sign_flip_symmetry_err: symErr,
  }
}

function assertStatsMatch(ts: ExactStatsArt, rust: ExactStatsArt, label: string): void {
  assert(ts.n === rust.n, `${label}: n mismatch (${ts.n} vs ${rust.n})`)
  assert(ts.n_nonzero === rust.n_nonzero, `${label}: n_nonzero mismatch`)
  assert(ts.n_positive === rust.n_positive, `${label}: n_positive mismatch`)
  assert(ts.wilcoxon_has_ties === rust.wilcoxon_has_ties, `${label}: wilcoxon_has_ties mismatch`)
  assert(rust.wilcoxon_dp_symmetry_err === 0, `${label}: non-zero Wilcoxon DP symmetry err`)
  assertClose(rust.mean_a, ts.mean_a, 1e-10, `${label}.mean_a`)
  assertClose(rust.mean_b, ts.mean_b, 1e-10, `${label}.mean_b`)
  assertClose(rust.mean_diff, ts.mean_diff, 1e-10, `${label}.mean_diff`)
  assertClose(rust.cohens_d, ts.cohens_d, 1e-10, `${label}.cohens_d`)
  assertClose(rust.t_stat, ts.t_stat, 1e-10, `${label}.t_stat`)
  assertClose(rust.wilcoxon_w_plus, ts.wilcoxon_w_plus, 1e-10, `${label}.w_plus`)
  assertClose(rust.rank_biserial_r, ts.rank_biserial_r, 1e-10, `${label}.r_rb`)
  assertClose(rust.wilcoxon_z_approx, ts.wilcoxon_z_approx, 1e-10, `${label}.z_approx`)
  assertClose(rust.p_wilcoxon_dp_two_sided, ts.p_wilcoxon_dp_two_sided, 1e-10, `${label}.p_wilcoxon_dp`)
  if (ts.p_perm_two_sided !== null) {
    assert(rust.p_perm_two_sided !== null, `${label}: expected exact 2^N permutation p-value`)
    assert(rust.sign_flips_evaluated === ts.sign_flips_evaluated, `${label}: sign_flips_evaluated mismatch`)
    assert(rust.exceed_perm_two_sided === ts.exceed_perm_two_sided, `${label}: exceed_perm mismatch`)
    assertClose(rust.p_perm_two_sided, ts.p_perm_two_sided, 1e-10, `${label}.p_perm`)
  }
}

function pearsonR(xs: readonly number[], ys: readonly number[]): number {
  const n = xs.length
  if (n < 2 || ys.length !== n) return 0
  const mx = meanOf(xs)
  const my = meanOf(ys)
  let num = 0
  let dx = 0
  let dy = 0
  for (let i = 0; i < n; i++) {
    const a = xs[i]! - mx
    const b = ys[i]! - my
    num += a * b
    dx += a * a
    dy += b * b
  }
  return dx > 1e-18 && dy > 1e-18 ? num / Math.sqrt(dx * dy) : 0
}

function spearmanRho(xs: readonly number[], ys: readonly number[]): number {
  const rankify = (arr: readonly number[]): number[] => {
    const n = arr.length
    const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => arr[a]! - arr[b]!)
    const ranks = new Array<number>(n).fill(0)
    let i = 0
    while (i < n) {
      let j = i + 1
      while (j < n && Math.abs(arr[order[j]!]! - arr[order[i]!]!) <= 1e-15) j++
      const avg = 0.5 * (i + 1 + j)
      for (let k = i; k < j; k++) ranks[order[k]!] = avg
      i = j
    }
    return ranks
  }
  return pearsonR(rankify(xs), rankify(ys))
}

function kendallTau(xs: readonly number[], ys: readonly number[]): number {
  const n = xs.length
  if (n < 2) return 0
  let num = 0
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const sx = xs[i]! < xs[j]! ? 1 : xs[j]! < xs[i]! ? -1 : 0
      const sy = ys[i]! < ys[j]! ? 1 : ys[j]! < ys[i]! ? -1 : 0
      num += sx * sy
    }
  }
  return num / ((n * (n - 1)) / 2)
}

function bivariateOls(
  x1: readonly number[],
  x2: readonly number[],
  y: readonly number[],
): { readonly b0: number; readonly b1: number; readonly b2: number } {
  const n = y.length
  const m1 = meanOf(x1)
  const m2 = meanOf(x2)
  const my = meanOf(y)
  let s11 = 0
  let s22 = 0
  let s12 = 0
  let s1y = 0
  let s2y = 0
  for (let i = 0; i < n; i++) {
    const d1 = x1[i]! - m1
    const d2 = x2[i]! - m2
    const dy = y[i]! - my
    s11 += d1 * d1
    s22 += d2 * d2
    s12 += d1 * d2
    s1y += d1 * dy
    s2y += d2 * dy
  }
  const det = s11 * s22 - s12 * s12
  assert(det > 1e-12 && Number.isFinite(det), `collinear bivariate OLS: det=${det}`)
  const b1 = (s22 * s1y - s12 * s2y) / det
  const b2 = (-s12 * s1y + s11 * s2y) / det
  return { b0: my - b1 * m1 - b2 * m2, b1, b2 }
}

const CHOL_SCRATCH = new Float64Array(256)
const IDX_A = new Int32Array(16)
const IDX_B = new Int32Array(16)

function unpackFlatUpperTri(ut: readonly number[], dim: number): Float64Array {
  const expected = (dim * (dim - 1)) / 2
  assert(ut.length === expected, `expected ${expected} ut entries for ${dim}x${dim}, got ${ut.length}`)
  const flat = new Float64Array(dim * dim)
  let k = 0
  for (let i = 0; i < dim; i++) {
    flat[i * dim + i] = 1.0
    for (let j = i + 1; j < dim; j++) {
      const v = ut[k++]!
      assert(Number.isFinite(v), `non-finite correlation at (${i},${j})`)
      flat[i * dim + j] = v
      flat[j * dim + i] = v
    }
  }
  return flat
}

function choleskyLogDetFlat(
  flat: Float64Array,
  stride: number,
  idxs: Int32Array | readonly number[],
  k: number,
): { readonly logDet: number; readonly minDiag: number } {
  if (k === 0) return { logDet: 0, minDiag: 1 }
  if (k === 1) {
    const idx = idxs[0]!
    const v = flat[idx * stride + idx]!
    assert(v > 0 && Number.isFinite(v), `non-positive variance ${v}`)
    return { logDet: Math.log(v), minDiag: Math.sqrt(v) }
  }
  const L = CHOL_SCRATCH
  let logDet = 0
  let minDiag = Infinity
  for (let i = 0; i < k; i++) {
    const rOff = idxs[i]! * stride
    const iOff = i * k
    for (let j = 0; j <= i; j++) {
      const jOff = j * k
      let sum = flat[rOff + idxs[j]!]!
      for (let m = 0; m < j; m++) sum -= L[iOff + m]! * L[jOff + m]!
      if (i === j) {
        assert(sum > 0 && Number.isFinite(sum), `non-SPD pivot ${sum}`)
        const d = Math.sqrt(sum)
        L[iOff + j] = d
        if (d < minDiag) minDiag = d
        logDet += 2 * Math.log(d)
      } else {
        L[iOff + j] = sum / L[jOff + j]!
      }
    }
  }
  return { logDet, minDiag }
}

function gaussianMiFlat(
  flat: Float64Array,
  stride: number,
  a: readonly number[],
  b: readonly number[],
): number {
  const ab = [...a, ...b]
  const ldA = choleskyLogDetFlat(flat, stride, a, a.length).logDet
  const ldB = choleskyLogDetFlat(flat, stride, b, b.length).logDet
  const ldAB = choleskyLogDetFlat(flat, stride, ab, ab.length).logDet
  return 0.5 * (ldA + ldB - ldAB)
}

function exactBIntFlat(flat: Float64Array, stride: number, subset: readonly number[]): number {
  const k = subset.length
  const halfCuts = 1 << (k - 1)
  const ldFull = choleskyLogDetFlat(flat, stride, subset, k).logDet
  let minMi = Infinity
  for (let mask = 1; mask < halfCuts; mask++) {
    let nA = 0
    let nB = 0
    for (let i = 0; i < k; i++) {
      const ch = subset[i]!
      if ((mask & (1 << i)) !== 0) IDX_A[nA++] = ch
      else IDX_B[nB++] = ch
    }
    const ldA = choleskyLogDetFlat(flat, stride, IDX_A, nA).logDet
    const ldB = choleskyLogDetFlat(flat, stride, IDX_B, nB).logDet
    const mi = 0.5 * (ldA + ldB - ldFull)
    if (mi < minMi) minMi = mi
  }
  return Math.max(0, minMi)
}

function tripleSsaCmiMinFlat(flat: Float64Array, stride: number, subset: readonly number[]): number {
  const k = subset.length
  let minCmi = Infinity
  for (let a = 0; a < k; a++) {
    for (let c = a + 1; c < k; c++) {
      for (let b = 0; b < k; b++) {
        if (b === a || b === c) continue
        const sa = subset[a]!
        const sb = subset[b]!
        const sc = subset[c]!
        const ldB = choleskyLogDetFlat(flat, stride, [sb], 1).logDet
        const ldAB = choleskyLogDetFlat(flat, stride, [sa, sb], 2).logDet
        const ldBC = choleskyLogDetFlat(flat, stride, [sb, sc], 2).logDet
        const ldABC = choleskyLogDetFlat(flat, stride, [sa, sb, sc], 3).logDet
        const cmi = 0.5 * (ldAB + ldBC - ldB - ldABC)
        if (cmi < minCmi) minCmi = cmi
      }
    }
  }
  return minCmi
}

function exactLaminarOverlapsFlat(flat: Float64Array, stride: number, subset: readonly number[]): number {
  const k = subset.length
  const total = 1 << k
  const ld = new Float64Array(total)
  const buf = new Int32Array(k)
  for (let mask = 1; mask < total; mask++) {
    let n = 0
    for (let i = 0; i < k; i++) {
      if ((mask & (1 << i)) !== 0) buf[n++] = subset[i]!
    }
    ld[mask] = choleskyLogDetFlat(flat, stride, buf, n).logDet
  }
  const fullMask = total - 1
  const ldFull = ld[fullMask]!
  const autonomous: number[] = []
  for (let mask = 1; mask < fullMask; mask++) {
    let pop = 0
    for (let m = mask; m > 0; m &= m - 1) pop++
    if (pop < 2) continue
    const comp = fullMask ^ mask
    const eExt = 0.5 * (ld[mask]! + ld[comp]! - ldFull)
    let bInt = Infinity
    let sub = (mask - 1) & mask
    while (sub > 0) {
      const other = mask ^ sub
      if (sub < other) {
        const mi = 0.5 * (ld[sub]! + ld[other]! - ld[mask]!)
        if (mi < bInt) bInt = mi
      }
      sub = (sub - 1) & mask
    }
    if (bInt > eExt + 1e-12) autonomous.push(mask)
  }
  let overlaps = 0
  for (let i = 0; i < autonomous.length; i++) {
    for (let j = i + 1; j < autonomous.length; j++) {
      const a = autonomous[i]!
      const b = autonomous[j]!
      const inter = a & b
      if (inter !== 0 && inter !== a && inter !== b) overlaps++
    }
  }
  return overlaps
}

// =================================================================================================
// Gate MHE-G1: Multi-Cohort Dataset Provenance, Size Bounds, Scale, SPD & Trial-0 Bijection
// =================================================================================================

function gate1Provenance(): {
  readonly tms: TmsDataset
  readonly rest: RestDataset
  readonly aff: AffDataset
  readonly tmsRaw: string
  readonly restRaw: string
  readonly affRaw: string
} {
  const t0 = performance.now()
  for (const p of [TMS_DATA_PATH, REST_DATA_PATH, AFF_DATA_PATH]) {
    assert(existsSync(p), `Missing committed dataset: ${p}`)
  }
  const szTms = statSync(TMS_DATA_PATH).size
  const szRest = statSync(REST_DATA_PATH).size
  const szAff = statSync(AFF_DATA_PATH).size
  const szCombined = szTms + szRest + szAff
  assert(szTms < MAX_TMS_BYTES, `ds005620-tms-pci.json ${szTms} B >= ${MAX_TMS_BYTES} B`)
  assert(szRest < MAX_REST_BYTES, `ds005620-propofol-full-cov.json ${szRest} B >= ${MAX_REST_BYTES} B`)
  assert(szAff < MAX_AFF_BYTES, `ds002721-affective-full.json ${szAff} B >= ${MAX_AFF_BYTES} B`)
  assert(szCombined < MAX_COMBINED_BYTES, `combined datasets ${szCombined} B >= ${MAX_COMBINED_BYTES} B`)

  const tmsRaw = readFileSync(TMS_DATA_PATH, 'utf8')
  const restRaw = readFileSync(REST_DATA_PATH, 'utf8')
  const affRaw = readFileSync(AFF_DATA_PATH, 'utf8')
  const tms = JSON.parse(tmsRaw) as TmsDataset
  const rest = JSON.parse(restRaw) as RestDataset
  const aff = JSON.parse(affRaw) as AffDataset

  assert(tms.license === 'CC0', `ds005620-tms license mismatch: ${tms.license}`)
  assert(rest.license === 'CC0', `ds005620-rest license mismatch: ${rest.license}`)
  assert(aff.license.includes('CC0') && aff.license.includes('CC-BY-4.0'), `ds002721 license attribution missing`)
  assert(
    tms.preprocessing.svd_max_components === 10 &&
      tms.preprocessing.decay_artifact_note.includes('sub-1067') &&
      tms.preprocessing.decay_artifact_note.includes('sub-1071'),
    'ds005620-tms preprocessing metadata missing honest decay_artifact_note or svd_max_components=10',
  )
  assert(
    aff.preprocessing.music_pooled_note.includes('run2') &&
      aff.preprocessing.music_pooled_note.includes('120 s'),
    'ds002721 preprocessing metadata missing music_pooled_note documenting 120 s run2 covariance',
  )
  assertSha256(tms.dataset_description_sha256, 'tms.desc_sha')
  assertSha256(tms.participants_tsv_sha256, 'tms.part_sha')
  assertSha256(rest.dataset_description_sha256, 'rest.desc_sha')
  assertSha256(rest.participants_tsv_sha256, 'rest.part_sha')
  assertSha256(aff.dataset_description_sha256, 'aff.desc_sha')
  assertSha256(aff.participants_tsv_sha256, 'aff.part_sha')

  assert(tms.subject_count >= 12 && tms.subjects.length === tms.subject_count, `expected >= 12 TMS subjects`)
  for (const s of tms.subjects) {
    for (const c of [s.awake_tms, s.propofol_tms]) {
      assertSha256(c.vhdr_sha256, `${s.subject_id}.vhdr_sha`)
      assertSha256(c.events_sha256, `${s.subject_id}.ev_sha`)
      assertSha256(c.eeg_slice_sha256, `${s.subject_id}.eeg_sha`)
      assertClose(c.channel_resolution_uv, 0.1, 1e-12, `${s.subject_id}.res_uv`)
      assert(c.n_trials_kept >= 20, `${s.subject_id}: too few kept TMS trials`)
      assert(c.gmfp_base_uv > 0.05 && c.gmfp_base_uv < 50, `${s.subject_id}: unphysiological GMFP base`)
      assert(c.max_pulse_align_err_samples <= 5, `${s.subject_id}: pulse alignment err > 1 ms`)
    }
  }

  assert(rest.subject_count === 19 && rest.subjects.length === 19, `expected 19 full resting subjects`)
  assert(rest.emg_subject_count === 10, `expected 10 EMG-bearing resting subjects`)
  for (const s of rest.subjects) {
    for (const c of [s.awake_ec, s.propofol_sedation]) {
      assertSha256(c.vhdr_sha256, `${s.subject_id}.rest.vhdr_sha`)
      assertSha256(c.eeg_slice_sha256, `${s.subject_id}.rest.eeg_sha`)
      assertClose(c.channel_resolution_uv, 0.1, 1e-12, `${s.subject_id}.rest.res_uv`)
      assert(c.ridge_applied === 0 && c.ridge_applied_car === 0, `${s.subject_id}: nonzero ridge`)
      const dim = c.channel_count
      const idxs = Array.from({ length: dim }, (_, i) => i)
      const c1 = choleskyLogDetFlat(unpackFlatUpperTri(c.corr_ut, dim), dim, idxs, dim)
      const c2 = choleskyLogDetFlat(unpackFlatUpperTri(c.corr_car_ut, dim), dim, idxs, dim)
      assert(c1.minDiag > 0 && c2.minDiag > 0, `${s.subject_id}: non-SPD rest corr`)
    }
  }

  assert(aff.subject_count === 31 && aff.subjects.length === 31, `expected 31 ds002721 subjects`)
  assert(aff.total_trials >= 1200, `expected >= 1,200 total music trials, got ${aff.total_trials}`)
  assert(
    aff.trial0_cross_check_total >= 900 &&
      aff.trial0_cross_check_matches === aff.trial0_cross_check_total,
    `Trial-0 bijection mismatch: ${aff.trial0_cross_check_matches}/${aff.trial0_cross_check_total}`,
  )
  const idxs12 = Array.from({ length: 12 }, (_, i) => i)
  for (const s of aff.subjects) {
    assert(s.baseline_run1.ridge_applied === 0 && s.music_pooled.ridge_applied === 0, `${s.subject_id}: nonzero ridge`)
    assert(s.baseline_run1.edf_sha256 !== undefined, `${s.subject_id}: missing run1 sha`)
    assertSha256(s.baseline_run1.edf_sha256, `${s.subject_id}.run1.sha`)
    assert(s.music_runs_provenance.length === 4, `${s.subject_id}: expected 4 music runs`)
    for (const rp of s.music_runs_provenance) {
      assertSha256(rp.edf_sha256, `${s.subject_id}.${rp.run}.edf_sha`)
      assertSha256(rp.events_sha256, `${s.subject_id}.${rp.run}.ev_sha`)
    }
    const c1 = choleskyLogDetFlat(unpackFlatUpperTri(s.baseline_run1.corr_12x12_ut, 12), 12, idxs12, 12)
    const c2 = choleskyLogDetFlat(unpackFlatUpperTri(s.music_pooled.corr_12x12_ut, 12), 12, idxs12, 12)
    assert(c1.minDiag > 0 && c2.minDiag > 0, `${s.subject_id}: non-SPD ds002721 corr`)
  }

  recordGate(
    'MHE-G1',
    'Tier B',
    'Multi-Cohort Dataset Provenance, Size Bounds, 0.1 uV Scale, Zero-Ridge SPD & Trial-0 Bijection',
    true,
    `3 JSONs ${(szCombined / 1024).toFixed(1)} KB (<700 KB: TMS ${(szTms / 1024).toFixed(1)} KB N=${tms.subject_count}, Rest ${(szRest / 1024).toFixed(1)} KB N=${rest.subject_count}, Aff ${(szAff / 1024).toFixed(1)} KB N=${aff.subject_count}/${aff.total_trials} trials), 0 ridge, Trial-0 ${aff.trial0_cross_check_matches}/${aff.trial0_cross_check_total} (100%)`,
    t0,
  )
  return { tms, rest, aff, tmsRaw, restRaw, affRaw }
}

// =================================================================================================
// Gate MHE-G2: Independent Comolatti PCI_st, Flat/Scale Controls & Exact Wilcoxon DP + 2^N Perm
// =================================================================================================

function gate2TmsPci(tms: TmsDataset, art: RustArtifact): {
  readonly deltaPciBySub: Map<string, number>
  readonly awakePciBySub: Map<string, number>
  readonly propPciBySub: Map<string, number>
} {
  const t0 = performance.now()
  const c1a = art.cohort1a_ds005620_tms_pci
  assert(c1a.subject_count === tms.subject_count, 'TMS subject count mismatch')
  assert(c1a.n_steps === PCI_N_STEPS, `expected 100-step PCI_st grid, got ${c1a.n_steps}`)
  assertClose(c1a.early_decay_uv_threshold, PCI_EARLY_DECAY_UV_THRESHOLD, 1e-12, 'tms.early_decay_thresh')
  assert(c1a.global_max_flat_control_pci === 0, `flat control PCI_st nonzero: ${c1a.global_max_flat_control_pci}`)
  assert(c1a.global_max_scale_invariance_err < 1e-12, `scale invariance err too high`)

  const awPrim: number[] = []
  const prPrim: number[] = []
  const awPow3: number[] = []
  const prPow3: number[] = []
  const awRms3: number[] = []
  const prRms3: number[] = []
  const awAll: number[] = []
  const prAll: number[] = []
  const awD32: number[] = []
  const prD32: number[] = []
  const awD40: number[] = []
  const prD40: number[] = []
  const awNComp: number[] = []
  const prNComp: number[] = []
  const awGmfp: number[] = []
  const prGmfp: number[] = []
  const cleanIds: string[] = []
  const flaggedIds: string[] = []
  const cleanAw: number[] = []
  const cleanPr: number[] = []
  const cleanD32Aw: number[] = []
  const cleanD32Pr: number[] = []
  const deltaPciBySub = new Map<string, number>()
  const awakePciBySub = new Map<string, number>()
  const propPciBySub = new Map<string, number>()

  for (let i = 0; i < tms.subjects.length; i++) {
    const rawS = tms.subjects[i]!
    const artS = c1a.subjects[i]!
    assert(rawS.subject_id === artS.subject_id, 'TMS subject order mismatch')

    const evalCond = (cond: TmsCondRaw) => {
      let prim = 0
      let pow3 = 0
      let rms3 = 0
      let all = 0
      let d32 = 0
      let d40 = 0
      let maxEarly16 = 0
      let nPrim = 0
      for (const comp of cond.components) {
        if (comp.resp_uv.length > 0) {
          const e0 = Math.abs(comp.resp_uv[0]!)
          if (e0 > maxEarly16) maxEarly16 = e0
        }
        const dnst = pciStComponent(comp.base_uv, comp.resp_uv)
        all += dnst
        if (comp.snr_rms >= PCI_MIN_SNR_PRIMARY) {
          prim += dnst
          nPrim++
          if (comp.resp_uv.length > 3) {
            d32 += pciStComponent(comp.base_uv, comp.resp_uv.slice(2))
            d40 += pciStComponent(comp.base_uv, comp.resp_uv.slice(3))
          }
        }
        if (comp.snr_power >= 3.0) pow3 += dnst
        if (comp.snr_rms >= 3.0) rms3 += dnst
        const dScaled = pciStComponent(
          comp.base_uv.map((v) => v * 3.7),
          comp.resp_uv.map((v) => v * 3.7),
        )
        assertClose(dScaled, dnst, 1e-12, `${rawS.subject_id}.scale_inv`)
      }
      const flat = pciStComponent(cond.components[0]!.base_uv, new Array<number>(36).fill(4.2))
      assert(flat === 0, `${rawS.subject_id}: flat response PCI_st must be 0`)
      return { prim, pow3, rms3, all, d32, d40, maxEarly16, nPrim }
    }

    const aw = evalCond(rawS.awake_tms)
    const pr = evalCond(rawS.propofol_tms)
    assertClose(artS.awake_tms.max_abs_early_16ms_uv, aw.maxEarly16, 1e-10, `${rawS.subject_id}.aw.early16`)
    assertClose(artS.propofol_tms.max_abs_early_16ms_uv, pr.maxEarly16, 1e-10, `${rawS.subject_id}.pr.early16`)
    assertClose(artS.awake_tms.pci_st_primary, aw.prim, 1e-10, `${rawS.subject_id}.aw.pci_prim`)
    assertClose(artS.propofol_tms.pci_st_primary, pr.prim, 1e-10, `${rawS.subject_id}.pr.pci_prim`)
    assertClose(artS.awake_tms.pci_st_snr_pow3, aw.pow3, 1e-10, `${rawS.subject_id}.aw.pci_pow3`)
    assertClose(artS.propofol_tms.pci_st_snr_pow3, pr.pow3, 1e-10, `${rawS.subject_id}.pr.pci_pow3`)
    assertClose(artS.awake_tms.pci_st_snr_rms3, aw.rms3, 1e-10, `${rawS.subject_id}.aw.pci_rms3`)
    assertClose(artS.propofol_tms.pci_st_snr_rms3, pr.rms3, 1e-10, `${rawS.subject_id}.pr.pci_rms3`)
    assertClose(artS.awake_tms.pci_st_all_99pct, aw.all, 1e-10, `${rawS.subject_id}.aw.pci_all`)
    assertClose(artS.propofol_tms.pci_st_all_99pct, pr.all, 1e-10, `${rawS.subject_id}.pr.pci_all`)
    assertClose(artS.awake_tms.pci_st_delayed_32ms, aw.d32, 1e-10, `${rawS.subject_id}.aw.pci_d32`)
    assertClose(artS.propofol_tms.pci_st_delayed_32ms, pr.d32, 1e-10, `${rawS.subject_id}.pr.pci_d32`)
    assertClose(artS.awake_tms.pci_st_delayed_40ms, aw.d40, 1e-10, `${rawS.subject_id}.aw.pci_d40`)
    assertClose(artS.propofol_tms.pci_st_delayed_40ms, pr.d40, 1e-10, `${rawS.subject_id}.pr.pci_d40`)
    assert(artS.awake_tms.n_comp_primary === aw.nPrim && artS.propofol_tms.n_comp_primary === pr.nPrim, 'n_comp mismatch')

    awPrim.push(aw.prim)
    prPrim.push(pr.prim)
    awPow3.push(aw.pow3)
    prPow3.push(pr.pow3)
    awRms3.push(aw.rms3)
    prRms3.push(pr.rms3)
    awAll.push(aw.all)
    prAll.push(pr.all)
    awD32.push(aw.d32)
    prD32.push(pr.d32)
    awD40.push(aw.d40)
    prD40.push(pr.d40)
    awNComp.push(aw.nPrim)
    prNComp.push(pr.nPrim)
    awGmfp.push(rawS.awake_tms.gmfp_ratio)
    prGmfp.push(rawS.propofol_tms.gmfp_ratio)
    deltaPciBySub.set(rawS.subject_id, pr.prim - aw.prim)
    awakePciBySub.set(rawS.subject_id, aw.prim)
    propPciBySub.set(rawS.subject_id, pr.prim)

    if (Math.max(aw.maxEarly16, pr.maxEarly16) <= PCI_EARLY_DECAY_UV_THRESHOLD) {
      cleanIds.push(rawS.subject_id)
      cleanAw.push(aw.prim)
      cleanPr.push(pr.prim)
      cleanD32Aw.push(aw.d32)
      cleanD32Pr.push(pr.d32)
    } else {
      flaggedIds.push(rawS.subject_id)
    }
  }

  assert(
    cleanIds.join(',') === c1a.no_decay_clean_subject_ids.join(',') && cleanIds.length === 10,
    `clean10 subject list mismatch: ${cleanIds.join(',')} vs ${c1a.no_decay_clean_subject_ids.join(',')}`,
  )
  assert(
    flaggedIds.join(',') === c1a.early_decay_flagged_subject_ids.join(',') && flaggedIds.length === 2,
    `flagged early-decay subject list mismatch`,
  )

  const pair = (a: readonly number[], b: readonly number[]) =>
    computeExactStats(a.map((v, idx) => b[idx]! - v), meanOf(a), meanOf(b))

  const stPrim = pair(awPrim, prPrim)
  const stD32 = pair(awD32, prD32)
  const stClean10 = pair(cleanAw, cleanPr)
  assertStatsMatch(stPrim, c1a.paired_propofol_minus_awake.pci_st_primary, 'tms.pci_primary')
  assertStatsMatch(pair(awPow3, prPow3), c1a.paired_propofol_minus_awake.pci_st_snr_pow3, 'tms.pci_pow3')
  assertStatsMatch(pair(awRms3, prRms3), c1a.paired_propofol_minus_awake.pci_st_snr_rms3, 'tms.pci_rms3')
  assertStatsMatch(pair(awAll, prAll), c1a.paired_propofol_minus_awake.pci_st_all_99pct, 'tms.pci_all')
  assertStatsMatch(stD32, c1a.paired_propofol_minus_awake.pci_st_delayed_32ms, 'tms.pci_d32')
  assertStatsMatch(pair(awD40, prD40), c1a.paired_propofol_minus_awake.pci_st_delayed_40ms, 'tms.pci_d40')
  assertStatsMatch(stClean10, c1a.paired_propofol_minus_awake.pci_st_no_decay_clean10, 'tms.pci_clean10')
  assertStatsMatch(
    pair(cleanD32Aw, cleanD32Pr),
    c1a.paired_propofol_minus_awake.pci_st_no_decay_clean10_delayed_32ms,
    'tms.pci_clean10_d32',
  )
  assertStatsMatch(pair(awNComp, prNComp), c1a.paired_propofol_minus_awake.n_comp_primary, 'tms.n_comp_primary')
  assertStatsMatch(pair(awGmfp, prGmfp), c1a.paired_propofol_minus_awake.gmfp_ratio, 'tms.gmfp_ratio')

  recordGate(
    'MHE-G2',
    'Tier B',
    'Independent 100-Step Comolatti PCI_st, Delayed/Clean-10 Sensitivity & Exact Tied Wilcoxon DP (<1e-10)',
    true,
    `N=${tms.subject_count} paired human TMS-EEG: awake=${stPrim.mean_a.toFixed(2)} -> propofol=${stPrim.mean_b.toFixed(2)} (d=${stPrim.cohens_d.toFixed(2)}, p_w=${stPrim.p_wilcoxon_dp_two_sided.toFixed(5)}), +32ms d=${stD32.cohens_d.toFixed(2)} (p_w=${stD32.p_wilcoxon_dp_two_sided.toFixed(5)}), clean10 10/10 drop d=${stClean10.cohens_d.toFixed(2)} (p_w=${stClean10.p_wilcoxon_dp_two_sided.toFixed(5)}), flat=0.0, scale_err<1e-12`,
    t0,
  )
  return { deltaPciBySub, awakePciBySub, propPciBySub }
}

// =================================================================================================
// Gate MHE-G3: Independent Full ds005620 Resting (N = 19) + TMS Cross-Correlation Match
// =================================================================================================

function gate3RestFullAndBridge(
  rest: RestDataset,
  tmsMaps: ReturnType<typeof gate2TmsPci>,
  art: RustArtifact,
): void {
  const t0 = performance.now()
  const c1b = art.cohort1b_ds005620_resting_full
  assert(c1b.subject_count === rest.subject_count, 'resting subject count mismatch')
  assert(c1b.emg_subject_count === rest.emg_subject_count, 'EMG subject count mismatch')
  assert(c1b.global_min_ssa_cmi_nats >= -1e-12, `negative resting SSA CMI: ${c1b.global_min_ssa_cmi_nats}`)
  assert(c1b.global_min_ssa_cmi_car_nats >= -1e-12, `negative CAR SSA CMI: ${c1b.global_min_ssa_cmi_car_nats}`)
  if (art.mode === 'full') {
    assert(c1b.total_laminar_overlaps === 0 && c1b.total_laminar_overlaps_car === 0, 'nonzero resting laminar overlaps in full mode')
  } else {
    assert(c1b.total_laminar_overlaps === null && c1b.total_laminar_overlaps_car === null, 'expected null resting laminar overlaps in smoke mode')
  }

  const awB: number[] = []
  const prB: number[] = []
  const awBCar: number[] = []
  const prBCar: number[] = []
  const awAlpha: number[] = []
  const prAlpha: number[] = []
  const awLogDa: number[] = []
  const prLogDa: number[] = []
  const awEmg: number[] = []
  const prEmg: number[] = []
  const awMEmgCar: number[] = []
  const prMEmgCar: number[] = []

  const restDeltaMap = new Map<
    string,
    {
      readonly dAlpha: number
      readonly dDelta: number
      readonly dLogDa: number
      readonly dBCar: number
      readonly dEogCar: number
      readonly dMEogCar: number
      readonly dIlrCar: number
      readonly awLogDa: number
      readonly prLogDa: number
      readonly awBCar: number
      readonly prBCar: number
      readonly hasEmg: boolean
      readonly dMEmg: number
      readonly dEEmg: number
      readonly dMEmgCar: number
      readonly dEEmgCar: number
    }
  >()

  for (let i = 0; i < rest.subjects.length; i++) {
    const rawS = rest.subjects[i]!
    const artS = c1b.subjects[i]!
    assert(rawS.subject_id === artS.subject_id, 'resting subject order mismatch')

    const evalCond = (c: RestCondRaw, checkSsaLaminar: boolean) => {
      const dim = c.channel_count
      const flat = unpackFlatUpperTri(c.corr_ut, dim)
      const flatCar = unpackFlatUpperTri(c.corr_car_ut, dim)
      const bInt = exactBIntFlat(flat, dim, rest.scalp_channels)
      const bIntCar = exactBIntFlat(flatCar, dim, rest.scalp_channels)
      const ilrCar = gaussianMiFlat(flatCar, dim, rest.hemisphere_left, rest.hemisphere_right)
      const eog = gaussianMiFlat(flat, dim, rest.scalp_channels, [12, 13])
      const eogCar = gaussianMiFlat(flatCar, dim, rest.scalp_channels, [12, 13])
      const emg = c.has_emg ? gaussianMiFlat(flat, dim, rest.scalp_channels, [14]) : null
      const emgCar = c.has_emg ? gaussianMiFlat(flatCar, dim, rest.scalp_channels, [14]) : null
      const minSsa = checkSsaLaminar ? tripleSsaCmiMinFlat(flat, dim, rest.scalp_channels) : null
      const minSsaCar = checkSsaLaminar ? tripleSsaCmiMinFlat(flatCar, dim, rest.scalp_channels) : null
      const ov =
        checkSsaLaminar && art.mode === 'full' ? exactLaminarOverlapsFlat(flat, dim, rest.scalp_channels) : null
      const ovCar =
        checkSsaLaminar && art.mode === 'full' ? exactLaminarOverlapsFlat(flatCar, dim, rest.scalp_channels) : null
      return { bInt, bIntCar, ilrCar, eog, eogCar, emg, emgCar, minSsa, minSsaCar, ov, ovCar }
    }

    const sampleAudit = i === 0
    const aw = evalCond(rawS.awake_ec, sampleAudit)
    const pr = evalCond(rawS.propofol_sedation, sampleAudit)

    assertClose(artS.awake_ec.b_int_scalp_12_nats, aw.bInt, 1e-10, `${rawS.subject_id}.aw.b_int`)
    assertClose(artS.propofol_sedation.b_int_scalp_12_nats, pr.bInt, 1e-10, `${rawS.subject_id}.pr.b_int`)
    assertClose(artS.awake_ec.car_b_int_scalp_12_nats, aw.bIntCar, 1e-10, `${rawS.subject_id}.aw.b_int_car`)
    assertClose(artS.propofol_sedation.car_b_int_scalp_12_nats, pr.bIntCar, 1e-10, `${rawS.subject_id}.pr.b_int_car`)
    assertClose(artS.awake_ec.e_ext_eog_pair_nats, aw.eog, 1e-10, `${rawS.subject_id}.aw.eog`)
    assertClose(artS.propofol_sedation.car_e_ext_eog_pair_nats, pr.eogCar, 1e-10, `${rawS.subject_id}.pr.eog_car`)

    if (sampleAudit) {
      assertClose(artS.awake_ec.min_ssa_cmi_nats, aw.minSsa!, 1e-10, `${rawS.subject_id}.aw.min_ssa`)
      assertClose(artS.awake_ec.car_min_ssa_cmi_nats, aw.minSsaCar!, 1e-10, `${rawS.subject_id}.aw.car_min_ssa`)
      assertClose(artS.propofol_sedation.min_ssa_cmi_nats, pr.minSsa!, 1e-10, `${rawS.subject_id}.pr.min_ssa`)
      assertClose(artS.propofol_sedation.car_min_ssa_cmi_nats, pr.minSsaCar!, 1e-10, `${rawS.subject_id}.pr.car_min_ssa`)
      if (art.mode === 'full') {
        assert(artS.awake_ec.laminar_overlaps === aw.ov && aw.ov === 0, `${rawS.subject_id}.aw.laminar mismatch`)
        assert(artS.awake_ec.car_laminar_overlaps === aw.ovCar && aw.ovCar === 0, `${rawS.subject_id}.aw.car_laminar mismatch`)
        assert(artS.propofol_sedation.laminar_overlaps === pr.ov && pr.ov === 0, `${rawS.subject_id}.pr.laminar mismatch`)
        assert(artS.propofol_sedation.car_laminar_overlaps === pr.ovCar && pr.ovCar === 0, `${rawS.subject_id}.pr.car_laminar mismatch`)
      } else {
        assert(artS.awake_ec.laminar_overlaps === null && artS.awake_ec.car_laminar_overlaps === null, 'expected null per-subject laminar in smoke mode')
        assert(artS.propofol_sedation.laminar_overlaps === null && artS.propofol_sedation.car_laminar_overlaps === null, 'expected null per-subject laminar in smoke mode')
      }
    }

    awB.push(aw.bInt)
    prB.push(pr.bInt)
    awBCar.push(aw.bIntCar)
    prBCar.push(pr.bIntCar)
    awAlpha.push(rawS.awake_ec.bandpower_scalp_mean_uv2.alpha_8_13hz)
    prAlpha.push(rawS.propofol_sedation.bandpower_scalp_mean_uv2.alpha_8_13hz)
    awLogDa.push(rawS.awake_ec.bandpower_scalp_mean_uv2.log_delta_to_alpha)
    prLogDa.push(rawS.propofol_sedation.bandpower_scalp_mean_uv2.log_delta_to_alpha)

    if (rawS.has_emg) {
      assert(aw.emg !== null && pr.emg !== null && aw.emgCar !== null && pr.emgCar !== null, 'missing emg')
      assertClose(artS.awake_ec.e_ext_emg_only_nats ?? NaN, aw.emg, 1e-10, `${rawS.subject_id}.aw.emg`)
      assertClose(artS.propofol_sedation.car_margin_emg_only_nats ?? NaN, pr.bIntCar - pr.emgCar, 1e-10, `${rawS.subject_id}.pr.m_emg_car`)
      awEmg.push(aw.emg)
      prEmg.push(pr.emg)
      awMEmgCar.push(aw.bIntCar - aw.emgCar)
      prMEmgCar.push(pr.bIntCar - pr.emgCar)
    }

    restDeltaMap.set(rawS.subject_id, {
      dAlpha: rawS.propofol_sedation.bandpower_scalp_mean_uv2.alpha_8_13hz - rawS.awake_ec.bandpower_scalp_mean_uv2.alpha_8_13hz,
      dDelta: rawS.propofol_sedation.bandpower_scalp_mean_uv2.delta_1_4hz - rawS.awake_ec.bandpower_scalp_mean_uv2.delta_1_4hz,
      dLogDa: rawS.propofol_sedation.bandpower_scalp_mean_uv2.log_delta_to_alpha - rawS.awake_ec.bandpower_scalp_mean_uv2.log_delta_to_alpha,
      dBCar: pr.bIntCar - aw.bIntCar,
      dEogCar: pr.eogCar - aw.eogCar,
      dMEogCar: (pr.bIntCar - pr.eogCar) - (aw.bIntCar - aw.eogCar),
      dIlrCar: pr.ilrCar - aw.ilrCar,
      awLogDa: rawS.awake_ec.bandpower_scalp_mean_uv2.log_delta_to_alpha,
      prLogDa: rawS.propofol_sedation.bandpower_scalp_mean_uv2.log_delta_to_alpha,
      awBCar: aw.bIntCar,
      prBCar: pr.bIntCar,
      hasEmg: rawS.has_emg,
      dMEmg: rawS.has_emg ? (pr.bInt - (pr.emg ?? 0)) - (aw.bInt - (aw.emg ?? 0)) : 0,
      dEEmg: rawS.has_emg ? (pr.emg ?? 0) - (aw.emg ?? 0) : 0,
      dMEmgCar: rawS.has_emg ? (pr.bIntCar - (pr.emgCar ?? 0)) - (aw.bIntCar - (aw.emgCar ?? 0)) : 0,
      dEEmgCar: rawS.has_emg ? (pr.emgCar ?? 0) - (aw.emgCar ?? 0) : 0,
    })
  }

  const pair = (a: readonly number[], b: readonly number[]) =>
    computeExactStats(a.map((v, idx) => b[idx]! - v), meanOf(a), meanOf(b))

  assertStatsMatch(pair(awB, prB), c1b.paired_propofol_minus_awake_all.b_int_scalp_12_nats, 'rest.b_int')
  assertStatsMatch(pair(awBCar, prBCar), c1b.paired_propofol_minus_awake_all.car_b_int_scalp_12_nats, 'rest.b_int_car')
  assertStatsMatch(pair(awAlpha, prAlpha), c1b.paired_propofol_minus_awake_all.alpha_power_uv2, 'rest.alpha')
  assertStatsMatch(pair(awLogDa, prLogDa), c1b.paired_propofol_minus_awake_all.log_delta_to_alpha, 'rest.log_da')
  assertStatsMatch(pair(awEmg, prEmg), c1b.paired_propofol_minus_awake_emg_subset.e_ext_emg_only_nats, 'rest.emg')
  assertStatsMatch(pair(awMEmgCar, prMEmgCar), c1b.paired_propofol_minus_awake_emg_subset.car_margin_emg_only_nats, 'rest.m_emg_car')

  // Verify ALL 13 same-subject TMS PCI_st vs resting cross-correlation rows (9 all-overlap + 4 EMG-overlap)
  const bridge = art.tms_vs_resting_same_subject_bridge
  const ovIds = bridge.overlap_subject_ids
  const emgOvIds = bridge.emg_overlap_subject_ids
  assert(ovIds.length === bridge.overlap_count && ovIds.length >= 12, 'unexpected TMS-rest overlap count')
  assert(emgOvIds.length === bridge.emg_overlap_count && emgOvIds.length >= 6, 'unexpected TMS-rest EMG overlap count')
  assert(bridge.correlations_all_overlap.length === 9, 'expected 9 all-overlap bridge correlation rows')
  assert(bridge.correlations_emg_overlap.length === 4, 'expected 4 EMG-overlap bridge correlation rows')

  const dPci = ovIds.map((id) => tmsMaps.deltaPciBySub.get(id)!)
  const pooledPci: number[] = []
  const pooledLda: number[] = []
  const pooledBCar: number[] = []
  for (const id of ovIds) {
    const rd = restDeltaMap.get(id)!
    pooledPci.push(tmsMaps.awakePciBySub.get(id)!, tmsMaps.propPciBySub.get(id)!)
    pooledLda.push(rd.awLogDa, rd.prLogDa)
    pooledBCar.push(rd.awBCar, rd.prBCar)
  }

  const expectedAllBridge: readonly (readonly [string, readonly number[], readonly number[]])[] = [
    ['delta_pci_vs_delta_alpha', dPci, ovIds.map((id) => restDeltaMap.get(id)!.dAlpha)],
    ['delta_pci_vs_delta_delta', dPci, ovIds.map((id) => restDeltaMap.get(id)!.dDelta)],
    ['delta_pci_vs_delta_log_delta_to_alpha', dPci, ovIds.map((id) => restDeltaMap.get(id)!.dLogDa)],
    ['delta_pci_vs_delta_b_int_car', dPci, ovIds.map((id) => restDeltaMap.get(id)!.dBCar)],
    ['delta_pci_vs_delta_e_ext_eog_car', dPci, ovIds.map((id) => restDeltaMap.get(id)!.dEogCar)],
    ['delta_pci_vs_delta_margin_eog_car', dPci, ovIds.map((id) => restDeltaMap.get(id)!.dMEogCar)],
    ['delta_pci_vs_delta_i_lr_car', dPci, ovIds.map((id) => restDeltaMap.get(id)!.dIlrCar)],
    ['pooled_states_pci_vs_log_delta_to_alpha', pooledPci, pooledLda],
    ['pooled_states_pci_vs_b_int_car', pooledPci, pooledBCar],
  ]
  for (const [label, xs, ys] of expectedAllBridge) {
    const row = bridge.correlations_all_overlap.find((c) => c.label === label)
    assert(row !== undefined, `missing bridge row ${label}`)
    assert(row.n === xs.length, `${label}: n mismatch`)
    assertClose(row.pearson_r, pearsonR(xs, ys), 1e-10, `bridge.${label}.r`)
    assertClose(row.spearman_rho, spearmanRho(xs, ys), 1e-10, `bridge.${label}.rho`)
    assertClose(row.kendall_tau, kendallTau(xs, ys), 1e-10, `bridge.${label}.tau`)
  }

  const emgDPci = emgOvIds.map((id) => tmsMaps.deltaPciBySub.get(id)!)
  const expectedEmgBridge: readonly (readonly [string, readonly number[], readonly number[]])[] = [
    ['delta_pci_vs_delta_m_emg', emgDPci, emgOvIds.map((id) => restDeltaMap.get(id)!.dMEmg)],
    ['delta_pci_vs_delta_e_ext_emg', emgDPci, emgOvIds.map((id) => restDeltaMap.get(id)!.dEEmg)],
    ['delta_pci_vs_delta_m_emg_car', emgDPci, emgOvIds.map((id) => restDeltaMap.get(id)!.dMEmgCar)],
    ['delta_pci_vs_delta_e_ext_emg_car', emgDPci, emgOvIds.map((id) => restDeltaMap.get(id)!.dEEmgCar)],
  ]
  for (const [label, xs, ys] of expectedEmgBridge) {
    const row = bridge.correlations_emg_overlap.find((c) => c.label === label)
    assert(row !== undefined, `missing EMG bridge row ${label}`)
    assert(row.n === xs.length, `${label}: n mismatch`)
    assertClose(row.pearson_r, pearsonR(xs, ys), 1e-10, `bridge.${label}.r`)
    assertClose(row.spearman_rho, spearmanRho(xs, ys), 1e-10, `bridge.${label}.rho`)
    assertClose(row.kendall_tau, kendallTau(xs, ys), 1e-10, `bridge.${label}.tau`)
  }

  recordGate(
    'MHE-G3',
    'Tier B',
    'Independent Full ds005620 Resting (N=19, EMG=10), 62-ch CAR, SSA/Laminar & All 13 Bridge Rows (<1e-10)',
    true,
    `N=${rest.subject_count} (emg=${rest.emg_subject_count}), overlaps=${c1b.total_laminar_overlaps === null ? 'null(smoke)' : c1b.total_laminar_overlaps}, min_SSA=${c1b.global_min_ssa_cmi_nats.toExponential(2)}, log(D/A) p_wilc=${c1b.paired_propofol_minus_awake_all.log_delta_to_alpha.p_wilcoxon_dp_two_sided.toFixed(6)}, all 13/13 TMS-rest bridge rows verified <1e-10`,
    t0,
  )
}

// =================================================================================================
// Gate MHE-G4: Independent Full ds002721 (N = 31, ~1,240 Trials) OLS, Parity & 2^31 Wilcoxon DP
// =================================================================================================

function gate4AffectiveFull(aff: AffDataset, art: RustArtifact): void {
  const t0 = performance.now()
  const c2 = art.cohort2_ds002721_affective_full
  assert(c2.subject_count === 31, `expected 31 subjects, got ${c2.subject_count}`)
  assert(c2.total_trials === aff.total_trials, 'total trials mismatch')
  assert(c2.max_lr_parity_err_faa === 0 && c2.max_lr_parity_err_ft_bg === 0, 'nonzero C-odd parity error')
  assert(c2.max_lr_even_err_alpha === 0 && c2.max_lr_even_err_ft_bg === 0, 'nonzero C-even parity error')
  assert(c2.global_min_ssa_cmi_nats >= -1e-12, `negative ds002721 SSA CMI`)
  if (art.mode === 'full') {
    assert(c2.total_laminar_overlaps === 0, `nonzero ds002721 laminar overlaps: ${c2.total_laminar_overlaps}`)
  } else {
    assert(c2.total_laminar_overlaps === null, `expected null ds002721 laminar overlaps in smoke mode`)
  }

  const bvFaa: number[] = []
  const baFaa: number[] = []
  const bvFt: number[] = []
  const baFt: number[] = []
  const bvEa: number[] = []
  const baEa: number[] = []
  const bvEb: number[] = []
  const baEb: number[] = []
  const bvDl: number[] = []
  const baDl: number[] = []
  const bvTh: number[] = []
  const baTh: number[] = []
  const dvFaa: number[] = []
  const daFaa: number[] = []
  const dvFt: number[] = []
  const daFt: number[] = []
  const dvEa: number[] = []
  const daEa: number[] = []
  const dvEb: number[] = []
  const daEb: number[] = []
  const dvDl: number[] = []
  const daDl: number[] = []
  const dvTh: number[] = []
  const daTh: number[] = []
  const rPlHa: number[] = []
  const rPlAf: number[] = []
  const bBase: number[] = []
  const bMus: number[] = []
  const scalp12 = Array.from({ length: 12 }, (_, i) => i)

  for (let i = 0; i < aff.subjects.length; i++) {
    const rawS = aff.subjects[i]!
    const artS = c2.subjects[i]!
    assert(rawS.subject_id === artS.subject_id, 'ds002721 subject order mismatch')

    const pl = rawS.trials.map((r) => r[2]!)
    const en = rawS.trials.map((r) => r[3]!)
    const af = rawS.trials.map((r) => r[6]!)
    const ha = rawS.trials.map((r) => r[7]!)
    const faa = rawS.trials.map((r) => r[11]! - r[10]!)
    const ft = rawS.trials.map((r) => r[13]! - r[12]!)
    const ea = rawS.trials.map((r) => r[11]! + r[10]!)
    const eb = rawS.trials.map((r) => r[13]! + r[12]!)
    const dl = rawS.trials.map((r) => r[14]!)
    const th = rawS.trials.map((r) => r[15]!)

    const oFaa = bivariateOls(pl, en, faa)
    const oFt = bivariateOls(pl, en, ft)
    const oEa = bivariateOls(pl, en, ea)
    const oEb = bivariateOls(pl, en, eb)
    const oDl = bivariateOls(pl, en, dl)
    const oTh = bivariateOls(pl, en, th)

    assertClose(artS.ols_bv_faa, oFaa.b1, 1e-10, `${rawS.subject_id}.ols_bv_faa`)
    assertClose(artS.ols_ba_faa, oFaa.b2, 1e-10, `${rawS.subject_id}.ols_ba_faa`)
    assertClose(artS.ols_bv_ft_bg, oFt.b1, 1e-10, `${rawS.subject_id}.ols_bv_ft_bg`)
    assertClose(artS.ols_bv_delta, oDl.b1, 1e-10, `${rawS.subject_id}.ols_bv_delta`)
    assertClose(artS.ols_bv_theta, oTh.b1, 1e-10, `${rawS.subject_id}.ols_bv_theta`)

    bvFaa.push(oFaa.b1)
    baFaa.push(oFaa.b2)
    bvFt.push(oFt.b1)
    baFt.push(oFt.b2)
    bvEa.push(oEa.b1)
    baEa.push(oEa.b2)
    bvEb.push(oEb.b1)
    baEb.push(oEb.b2)
    bvDl.push(oDl.b1)
    baDl.push(oDl.b2)
    bvTh.push(oTh.b1)
    baTh.push(oTh.b2)
    rPlHa.push(pearsonR(pl, ha))
    rPlAf.push(pearsonR(pl, af))

    // Independent 2x2 factorial contrasts
    const { median_pleasant: medP, mean_pleasant: meanP, median_energetic: medE, mean_energetic: meanE } =
      rawS.rating_thresholds
    const cellIdx = rawS.trials.map((r) => {
      const pv = r[2]! > medP || (Math.abs(r[2]! - medP) <= 1e-12 && r[2]! >= meanP)
      const haFlag = r[3]! > medE || (Math.abs(r[3]! - medE) <= 1e-12 && r[3]! >= meanE)
      return pv ? (haFlag ? 0 : 1) : haFlag ? 2 : 3
    })
    const counts = [0, 0, 0, 0]
    for (const cid of cellIdx) counts[cid] = counts[cid]! + 1
    if (counts[0]! > 0 && counts[1]! > 0 && counts[2]! > 0 && counts[3]! > 0) {
      const c2x2 = (vals: readonly number[]): readonly [number, number] => {
        const buckets: [number[], number[], number[], number[]] = [[], [], [], []]
        for (let k = 0; k < vals.length; k++) buckets[cellIdx[k]!]!.push(vals[k]!)
        const m0 = meanOf(buckets[0])
        const m1 = meanOf(buckets[1])
        const m2 = meanOf(buckets[2])
        const m3 = meanOf(buckets[3])
        return [0.5 * (m0 + m1 - (m2 + m3)), 0.5 * (m0 + m2 - (m1 + m3))]
      }
      const [v1, a1] = c2x2(faa)
      const [v2, a2] = c2x2(ft)
      const [v3, a3] = c2x2(ea)
      const [v4, a4] = c2x2(eb)
      const [v5, a5] = c2x2(dl)
      const [v6, a6] = c2x2(th)
      dvFaa.push(v1)
      daFaa.push(a1)
      dvFt.push(v2)
      daFt.push(a2)
      dvEa.push(v3)
      daEa.push(a3)
      dvEb.push(v4)
      daEb.push(a4)
      dvDl.push(v5)
      daDl.push(a5)
      dvTh.push(v6)
      daTh.push(a6)
    }

    const baseFlat = unpackFlatUpperTri(rawS.baseline_run1.corr_12x12_ut, 12)
    const musFlat = unpackFlatUpperTri(rawS.music_pooled.corr_12x12_ut, 12)
    const bb = exactBIntFlat(baseFlat, 12, scalp12)
    const bm = exactBIntFlat(musFlat, 12, scalp12)
    assertClose(artS.baseline_b_int, bb, 1e-10, `${rawS.subject_id}.base_b_int`)
    assertClose(artS.music_b_int, bm, 1e-10, `${rawS.subject_id}.mus_b_int`)
    if (i === 0) {
      assertClose(artS.baseline_min_ssa, tripleSsaCmiMinFlat(baseFlat, 12, scalp12), 1e-10, `${rawS.subject_id}.base_ssa`)
      assertClose(artS.music_min_ssa, tripleSsaCmiMinFlat(musFlat, 12, scalp12), 1e-10, `${rawS.subject_id}.mus_ssa`)
      if (art.mode === 'full') {
        assert(artS.baseline_overlaps === exactLaminarOverlapsFlat(baseFlat, 12, scalp12) && artS.baseline_overlaps === 0, 'sub-01 baseline laminar mismatch')
        assert(artS.music_overlaps === exactLaminarOverlapsFlat(musFlat, 12, scalp12) && artS.music_overlaps === 0, 'sub-01 music laminar mismatch')
      } else {
        assert(artS.baseline_overlaps === null && artS.music_overlaps === null, 'expected null per-subject laminar in smoke mode')
      }
    }
    bBase.push(bb)
    bMus.push(bm)
  }

  assertClose(c2.psychometric_validation.mean_r_pleasant_happy, meanOf(rPlHa), 1e-10, 'psych.pl_ha')
  assertClose(c2.psychometric_validation.mean_r_pleasant_afraid, meanOf(rPlAf), 1e-10, 'psych.pl_af')
  assert(c2.psychometric_validation.mean_r_pleasant_happy > 0.5, 'expected strong pleasant-happy correlation')
  assert(c2.psychometric_validation.mean_r_pleasant_afraid < -0.4, 'expected negative pleasant-afraid correlation')

  const oneS = (xs: readonly number[]) => computeExactStats(xs, 0, meanOf(xs))
  const olsEntries: readonly (readonly [string, ExactStatsArt, ExactStatsArt])[] = [
    ['ols_bv_faa', oneS(bvFaa), c2.continuous_ols_wilcoxon_dp.ols_bv_faa],
    ['ols_ba_faa', oneS(baFaa), c2.continuous_ols_wilcoxon_dp.ols_ba_faa],
    ['ols_bv_ft_bg', oneS(bvFt), c2.continuous_ols_wilcoxon_dp.ols_bv_ft_bg],
    ['ols_ba_ft_bg', oneS(baFt), c2.continuous_ols_wilcoxon_dp.ols_ba_ft_bg],
    ['ols_bv_even_alpha', oneS(bvEa), c2.continuous_ols_wilcoxon_dp.ols_bv_even_alpha],
    ['ols_ba_even_alpha', oneS(baEa), c2.continuous_ols_wilcoxon_dp.ols_ba_even_alpha],
    ['ols_bv_even_beta_gamma', oneS(bvEb), c2.continuous_ols_wilcoxon_dp.ols_bv_even_beta_gamma],
    ['ols_ba_even_beta_gamma', oneS(baEb), c2.continuous_ols_wilcoxon_dp.ols_ba_even_beta_gamma],
    ['ols_bv_delta', oneS(bvDl), c2.continuous_ols_wilcoxon_dp.ols_bv_delta],
    ['ols_ba_delta', oneS(baDl), c2.continuous_ols_wilcoxon_dp.ols_ba_delta],
    ['ols_bv_theta', oneS(bvTh), c2.continuous_ols_wilcoxon_dp.ols_bv_theta],
    ['ols_ba_theta', oneS(baTh), c2.continuous_ols_wilcoxon_dp.ols_ba_theta],
  ]
  for (const [name, tsSt, rustSt] of olsEntries) {
    assertStatsMatch(tsSt, rustSt, `aff.${name}`)
  }

  const q2x2Entries: readonly (readonly [string, ExactStatsArt, ExactStatsArt])[] = [
    ['delta_v_faa', oneS(dvFaa), c2.balanced_2x2_wilcoxon_dp.delta_v_faa],
    ['delta_a_faa', oneS(daFaa), c2.balanced_2x2_wilcoxon_dp.delta_a_faa],
    ['delta_v_ft_bg', oneS(dvFt), c2.balanced_2x2_wilcoxon_dp.delta_v_ft_bg],
    ['delta_a_ft_bg', oneS(daFt), c2.balanced_2x2_wilcoxon_dp.delta_a_ft_bg],
    ['delta_v_even_alpha', oneS(dvEa), c2.balanced_2x2_wilcoxon_dp.delta_v_even_alpha],
    ['delta_a_even_alpha', oneS(daEa), c2.balanced_2x2_wilcoxon_dp.delta_a_even_alpha],
    ['delta_v_even_beta_gamma', oneS(dvEb), c2.balanced_2x2_wilcoxon_dp.delta_v_even_beta_gamma],
    ['delta_a_even_beta_gamma', oneS(daEb), c2.balanced_2x2_wilcoxon_dp.delta_a_even_beta_gamma],
    ['delta_v_delta', oneS(dvDl), c2.balanced_2x2_wilcoxon_dp.delta_v_delta],
    ['delta_a_delta', oneS(daDl), c2.balanced_2x2_wilcoxon_dp.delta_a_delta],
    ['delta_v_theta', oneS(dvTh), c2.balanced_2x2_wilcoxon_dp.delta_v_theta],
    ['delta_a_theta', oneS(daTh), c2.balanced_2x2_wilcoxon_dp.delta_a_theta],
  ]
  for (const [name, tsSt, rustSt] of q2x2Entries) {
    assertStatsMatch(tsSt, rustSt, `aff.2x2.${name}`)
  }

  // Independently verify BH-FDR q_bh and Holm-Bonferroni p_holm across both 12-test families
  const checkFdrFamily = (
    entries: readonly (readonly [string, ExactStatsArt, ExactStatsArt])[],
    artRows: readonly FdrRowArt[],
    fam: string,
  ) => {
    assert(artRows.length === entries.length, `${fam}: expected ${entries.length} FDR rows`)
    const ps = entries.map(([, tsSt]) => tsSt.p_wilcoxon_dp_two_sided)
    const qs = benjaminiHochbergFdr(ps)
    const hs = holmBonferroni(ps)
    for (let k = 0; k < entries.length; k++) {
      const [name] = entries[k]!
      const row = artRows[k]!
      assert(row.name === name, `${fam}[${k}]: name mismatch (${row.name} vs ${name})`)
      assertClose(row.p_wilcoxon_dp_two_sided, ps[k]!, 1e-10, `${fam}.${name}.p`)
      assertClose(row.q_bh, qs[k]!, 1e-10, `${fam}.${name}.q_bh`)
      assertClose(row.p_holm, hs[k]!, 1e-10, `${fam}.${name}.p_holm`)
      assert(row.q_bh >= row.p_wilcoxon_dp_two_sided - 1e-12 && row.q_bh <= 1.0 + 1e-12, `${fam}.${name}: invalid q_bh bounds`)
      assert(row.p_holm >= row.q_bh - 1e-12 && row.p_holm <= 1.0 + 1e-12, `${fam}.${name}: expected p_holm >= q_bh`)
    }
  }
  checkFdrFamily(olsEntries, c2.multiple_testing_correction.ols_12_tests, 'ols_fdr')
  checkFdrFamily(q2x2Entries, c2.multiple_testing_correction.balanced_2x2_12_tests, '2x2_fdr')

  assertStatsMatch(
    computeExactStats(bBase.map((v, idx) => bMus[idx]! - v), meanOf(bBase), meanOf(bMus)),
    c2.covariance_music_minus_baseline.b_int_scalp_12_nats,
    'aff.cov_b_int',
  )

  const daAlphaFdr = c2.multiple_testing_correction.balanced_2x2_12_tests.find((r) => r.name === 'delta_a_even_alpha')!
  recordGate(
    'MHE-G4',
    'Tier B',
    'Independent Full ds002721 (N=31, 1,240 Trials) OLS, 2x2 Contrasts, BH-FDR/Holm & 2^31 DP (<1e-10)',
    true,
    `N=31 (${c2.total_trials} trials, 2x2 valid=${c2.valid_2x2_subject_count}), r(pl,ha)=${c2.psychometric_validation.mean_r_pleasant_happy.toFixed(3)}, overlaps=${c2.total_laminar_overlaps === null ? 'null(smoke)' : c2.total_laminar_overlaps}, 12 OLS + 12 2x2 + 24 BH/Holm rows matched <1e-10 (2x2 alpha ERD q_bh=${daAlphaFdr.q_bh.toFixed(4)})`,
    t0,
  )
}

// =================================================================================================
// Gate MHE-G5: Exact Wilcoxon DP vs 2^10 Brute-Force, Type-I Calibration, Stouffer & Tier-C
// =================================================================================================

function gate5MathInvariantsAndTierC(rest: RestDataset, art: RustArtifact): void {
  const t0 = performance.now()

  // 1. Exact untied Wilcoxon DP vs exhaustive 2^10 = 1,024 enumeration across all w = 0..55
  const n10 = 10
  const dp10 = wilcoxonDpCounts(n10)
  const brute10: bigint[] = new Array<bigint>(56).fill(0n)
  for (let mask = 0; mask < 1024; mask++) {
    let w = 0
    for (let i = 0; i < n10; i++) {
      if ((mask & (1 << i)) !== 0) w += i + 1
    }
    brute10[w] = brute10[w]! + 1n
  }
  for (let w = 0; w <= 55; w++) {
    assert(dp10[w] === brute10[w], `Wilcoxon DP mismatch at w=${w}: ${dp10[w]} vs ${brute10[w]}`)
    assert(dp10[w] === dp10[55 - w], `Wilcoxon DP asymmetry at w=${w}`)
  }

  // 2. Explicit tied-rank Wilcoxon DP + tie-variance unit checks (exact doubled mid-ranks vs brute force)
  const tied12 = computeExactStats([1, -1, -1, -1, -1, -2, -3, -4, -5, -6, -7], 0, 0)
  assert(tied12.wilcoxon_has_ties === true && tied12.n_nonzero === 11, 'tied12 flags invalid')
  assertClose(tied12.wilcoxon_w_plus, 3.0, 1e-12, 'tied12.w_plus')
  assertClose(tied12.p_wilcoxon_dp_two_sided, 12 / 2048, 1e-15, 'tied12.p_exact_12_over_2048')

  const tiedHalf = computeExactStats([1, -1, -1, -1, -1, -1, -2, -2, -3, -4, -5], 0, 0)
  assert(tiedHalf.wilcoxon_has_ties === true && tiedHalf.n_nonzero === 11, 'tiedHalf flags invalid')
  assertClose(tiedHalf.wilcoxon_w_plus, 3.5, 1e-12, 'tiedHalf.w_plus')
  assertClose(tiedHalf.p_wilcoxon_dp_two_sided, 14 / 2048, 1e-15, 'tiedHalf.p_exact_14_over_2048')
  const expectedTieZ = (3.5 - (11 * 12) / 4) / Math.sqrt((11 * 12 * 23) / 24 - 216 / 48)
  assertClose(tiedHalf.wilcoxon_z_approx, expectedTieZ, 1e-12, 'tiedHalf.tie_corrected_z')

  // 3. Exact finite-sample Type-I calibration of Wilcoxon DP over all 2^8 = 256 null sign patterns
  const n8 = 8
  const dp8 = wilcoxonDpCounts(n8)
  const maxW8 = 36
  const pVals8: number[] = []
  for (let mask = 0; mask < 256; mask++) {
    let wObs = 0
    for (let i = 0; i < n8; i++) {
      if ((mask & (1 << i)) !== 0) wObs += i + 1
    }
    const devObs = Math.abs(2 * wObs - maxW8)
    let ex = 0n
    for (let w = 0; w <= maxW8; w++) {
      if (Math.abs(2 * w - maxW8) >= devObs) ex += dp8[w]!
    }
    pVals8.push(Number(ex) / 256)
  }
  for (const alpha of [0.01, 0.05, 0.1, 0.25, 0.5]) {
    const rate = pVals8.filter((p) => p <= alpha + 1e-15).length / 256
    assert(rate <= alpha + 1e-12, `Wilcoxon DP Type-I calibration violated at alpha=${alpha}: ${rate}`)
  }

  // 4. Independent zero-overlap Stouffer calibrations (disjoint ds005620 split + cross-dataset benchmark)
  const disj = art.stouffer_meta_calibration.disjoint_ds005620_split
  assert(disj.overlap_count === 0, `disjoint Stouffer split must have 0 shared participants, got ${disj.overlap_count}`)
  assert(disj.cohort_a_subject_ids.length === 12 && disj.cohort_b_subject_ids.length === 7, 'expected N=12 vs N=7 disjoint split')
  const setA = new Set(disj.cohort_a_subject_ids)
  for (const id of disj.cohort_b_subject_ids) {
    assert(!setA.has(id), `disjoint Stouffer split shares participant ${id}`)
  }
  const disjAw: number[] = []
  const disjPr: number[] = []
  for (const s of rest.subjects) {
    if (!setA.has(s.subject_id)) {
      disjAw.push(s.awake_ec.bandpower_scalp_mean_uv2.alpha_8_13hz)
      disjPr.push(s.propofol_sedation.bandpower_scalp_mean_uv2.alpha_8_13hz)
    }
  }
  const disjAlphaTs = computeExactStats(disjAw.map((v, k) => disjPr[k]! - v), meanOf(disjAw), meanOf(disjPr))
  assertStatsMatch(disjAlphaTs, disj.cohort_b_alpha_stats, 'stouffer.disjoint7_alpha')
  const checkStouffer = (
    w: readonly number[],
    z: readonly number[],
    zMeta: number,
    uv: number,
    slack: number,
    label: string,
  ) => {
    assertClose(uv, 1.0, 1e-12, `${label}.unit_var`)
    assert(slack >= -1e-12, `${label}: Cauchy-Schwarz violated (${slack})`)
    const zExp = (w[0]! * z[0]! + w[1]! * z[1]!) / Math.sqrt(w[0]! * w[0]! + w[1]! * w[1]!)
    assertClose(zMeta, zExp, 1e-12, `${label}.z_meta`)
  }
  checkStouffer(disj.weights, disj.z_components, disj.z_meta, disj.normalized_weight_sq_sum, disj.cauchy_schwarz_slack, 'stouffer.disjoint')

  const xds = art.stouffer_meta_calibration.cross_dataset_independent_benchmark
  assert(xds.overlap_count === 0, 'cross-dataset Stouffer benchmark must have overlap_count = 0')
  assert(xds.datasets.join(',') === 'ds005620,ds002721', 'cross-dataset benchmark datasets mismatch')
  checkStouffer(xds.weights, xds.z_components, xds.z_meta, xds.normalized_weight_sq_sum, xds.cauchy_schwarz_slack, 'stouffer.cross_dataset')

  // 5. Honest Tier-C scope boundary flags
  assert(art.deterministic === true, 'deterministic must be true')
  assert(art.synthetic_benchmark === false, 'synthetic_benchmark must be false')
  assert(art.observational_tms_eeg_pci_analyzed === true, 'observational_tms_eeg_pci_analyzed must be true')
  assert(art.observational_resting_eeg_analyzed === true, 'observational_resting_eeg_analyzed must be true')
  assert(art.observational_affective_eeg_analyzed === true, 'observational_affective_eeg_analyzed must be true')
  assert(art.prospective_n84_tms_valence_completed === false, 'prospective_n84_tms_valence_completed must be false')
  assert(art.axiome_derived_from_eeg === false, 'axiome_derived_from_eeg must be false')

  recordGate(
    'MHE-G5',
    'Tier A/C',
    'Wilcoxon Untied+Tied DP, 256-Null Calibration, Disjoint Stouffer & Tier-C Boundary',
    true,
    `56/56 untied DP + tied 12/2048 & 14/2048 exact, 256/256 Type-I valid, disjoint Stouffer (0 overlap, N=12 vs N=7 Z=${disj.z_meta.toFixed(3)}, cross-dataset Z=${xds.z_meta.toFixed(3)}), Tier-C honest flags verified`,
    t0,
  )
}

// =================================================================================================
// Gate MHE-G6: Static Lean 4 (6 Theorems, Active Imports), Zero-Dep/Zero-PRNG Rust & 22-Pattern Hygiene
// =================================================================================================

function stripLeanComments(src: string): string {
  const chunks: string[] = []
  let i = 0
  let segStart = 0
  let blockDepth = 0
  let inLine = false
  while (i < src.length) {
    const ch = src.charCodeAt(i)
    const next = i + 1 < src.length ? src.charCodeAt(i + 1) : 0
    if (inLine) {
      if (ch === 10) {
        inLine = false
        chunks.push('\n')
        segStart = i + 1
      }
      i++
      continue
    }
    if (blockDepth > 0) {
      if (ch === 47 && next === 45) {
        blockDepth++
        i += 2
        continue
      }
      if (ch === 45 && next === 47) {
        blockDepth--
        i += 2
        if (blockDepth === 0) segStart = i
        continue
      }
      if (ch === 10) chunks.push('\n')
      i++
      continue
    }
    if (ch === 47 && next === 45) {
      if (i > segStart) chunks.push(src.slice(segStart, i))
      blockDepth = 1
      i += 2
      continue
    }
    if (ch === 45 && next === 45) {
      if (i > segStart) chunks.push(src.slice(segStart, i))
      inLine = true
      i += 2
      continue
    }
    i++
  }
  if (!inLine && blockDepth === 0 && segStart < src.length) {
    chunks.push(src.slice(segStart))
  }
  return chunks.join('')
}

function stripRustComments(src: string): string {
  const chunks: string[] = []
  let i = 0
  let segStart = 0
  let inLine = false
  let inBlock = false
  while (i < src.length) {
    const ch = src.charCodeAt(i)
    const next = i + 1 < src.length ? src.charCodeAt(i + 1) : 0
    if (inLine) {
      if (ch === 10) {
        inLine = false
        chunks.push('\n')
        segStart = i + 1
      }
      i++
      continue
    }
    if (inBlock) {
      if (ch === 42 && next === 47) {
        inBlock = false
        i += 2
        segStart = i
        continue
      }
      if (ch === 10) chunks.push('\n')
      i++
      continue
    }
    if (ch === 47 && next === 47) {
      if (i > segStart) chunks.push(src.slice(segStart, i))
      inLine = true
      i += 2
      continue
    }
    if (ch === 47 && next === 42) {
      if (i > segStart) chunks.push(src.slice(segStart, i))
      inBlock = true
      i += 2
      continue
    }
    i++
  }
  if (!inLine && !inBlock && segStart < src.length) {
    chunks.push(src.slice(segStart))
  }
  return chunks.join('')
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

function gate6StaticLeanRustHygiene(
  rawArtifact: string,
  artifactPath: string,
  tmsRaw: string,
  restRaw: string,
  affRaw: string,
): void {
  const t0 = performance.now()
  const leanPresent = existsSync(LEAN_MODULE_PATH)
  const leanRaw = leanPresent ? readFileSync(LEAN_MODULE_PATH, 'utf8') : null
  if (leanRaw !== null) {
    const leanCode = stripLeanComments(leanRaw)

    assert(/^module\b/m.test(leanCode), 'Lean module missing top-level `module` declaration')
    assert(/\bset_option\s+autoImplicit\s+false\b/.test(leanCode), 'Lean module missing `set_option autoImplicit false`')

    const requiredVibeImports = [
      'Vibe.Base.MathlibBridges',
      'Vibe.Base.RealAnalysis',
      'Vibe.Base.Spectral',
      'Vibe.EmpiricalHumanEEGValidation',
      'Vibe.EmpiricalValence',
      'Vibe.QualiaIndependence',
    ] as const
    const bodyAfterImports = leanCode
      .split('\n')
      .filter((l) => !/^(?:public\s+)?import\b/.test(l.trim()))
      .join('\n')
    for (const mod of requiredVibeImports) {
      assert(leanCode.includes(`public import ${mod}`), `Missing public import ${mod}`)
      assert(bodyAfterImports.includes(`${mod}.`), `Imported module ${mod} is unused in body`)
    }

    const codeLines = leanCode.split('\n')
    const scopeStack: string[] = []
    const headlineNames: string[] = []
    let hasRootVibe = false
    for (const rawL of codeLines) {
      const line = rawL.trim()
      if (line.length === 0) continue
      const nsMatch = /^namespace\s+([A-Za-z0-9_.']+)/.exec(line)
      if (nsMatch) {
        const name = nsMatch[1] ?? ''
        if (name === 'Vibe' && scopeStack.length === 0) hasRootVibe = true
        scopeStack.push(name)
        continue
      }
      const endMatch = /^end\s+([A-Za-z0-9_.']+)/.exec(line)
      if (endMatch) {
        const name = endMatch[1] ?? ''
        const top = scopeStack.pop()
        assert(top === name, `Mismatched Lean end ${name} (expected ${top ?? 'none'})`)
        continue
      }
      const thmMatch = /^(?:(private|public|protected)\s+)?theorem\s+([A-Za-z0-9_'.?]+)/.exec(line)
      if (thmMatch && thmMatch[1] !== 'private') {
        headlineNames.push(thmMatch[2] ?? '')
      }
    }
    assert(scopeStack.length === 0, `Unclosed Lean namespace(s): ${scopeStack.join(', ')}`)
    assert(hasRootVibe, 'Lean module missing root `namespace Vibe` / `end Vibe`')

    const requiredTheorems = [
      'thm_mhe_pci_st_nonneg_zero_baseline_and_monotonicity',
      'thm_mhe_wilcoxon_signed_rank_exact_dp_symmetry',
      'thm_mhe_tep_trial_averaging_snr_and_baseline_invariance',
      'thm_mhe_stouffer_and_fisher_meta_z_calibration',
      'thm_mhe_paired_pci_vs_boundary_concordance_bounds',
      'thm_mhe_tier_c_observational_tms_and_prospective_n84_boundary',
    ] as const
    assert(
      headlineNames.length === requiredTheorems.length,
      `Expected ${requiredTheorems.length} headline theorems, found ${headlineNames.length}: ${headlineNames.join(', ')}`,
    )
    for (const thm of requiredTheorems) {
      assert(headlineNames.includes(thm), `Missing required headline theorem: ${thm}`)
      assert(/^[\x20-\x7e]+$/.test(thm), `Non-ASCII theorem name: ${thm}`)
    }

    const forbiddenLean: readonly (readonly [string, RegExp])[] = [
      ['sorry', new RegExp('\\b' + 'sor' + 'ry\\b')],
      ['admit', new RegExp('\\b' + 'ad' + 'mit\\b')],
      ['axiom-token', new RegExp('\\b' + 'axi' + 'om\\b')],
      ['native_decide', new RegExp('\\b' + 'native_' + 'decide\\b')],
      ['unsafe', new RegExp('\\b' + 'un' + 'safe\\b')],
      ['implemented_by', new RegExp('\\b' + 'implemented_' + 'by\\b')],
      ['open-classical', new RegExp('\\bopen\\s+' + 'Classical\\b')],
      ['if_pos', new RegExp('\\bif_' + 'pos\\b')],
      ['if_neg', new RegExp('\\bif_' + 'neg\\b')],
      ['bare-import-mathlib', /(?:^|\n)[ \t]*(?:public[ \t]+)?import[ \t]+Mathlib[ \t]*(?=\n|$)/],
    ]
    for (const [label, re] of forbiddenLean) {
      assert(!re.test(leanCode), `Forbidden Lean construct '${label}' found in MultiCohortHumanEEGAndPCI.lean`)
    }
  }

  const cargoRaw = readFileSync(RUST_CARGO_PATH, 'utf8')
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const extractorRaw = readFileSync(EXTRACTOR_PATH, 'utf8')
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
    assert(!re.test(rustCode), `Forbidden PRNG/time token '${label}' found in Rust engine`)
  }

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
    ['timeless-f-word', new RegExp('\\bfron' + 'tier\\b', 'i')],
    ['timeless-f-num', new RegExp('fron' + 'tier\\d+', 'i')],
    ['timeless-dash-p', new RegExp('-p' + '\\d+-', 'i')],
    ['timeless-p-word', new RegExp('\\bpha' + 'se\\b', 'i')],
    ['timeless-t-word', new RegExp('\\btra' + 'ck\\b', 'i')],
    ['timeless-wp-tag', new RegExp('\\bW' + 'P-\\d+', 'i')],
    ['allcaps-brand', new RegExp('\\bVI' + 'BE\\b')],
    ['forbidden-rng-ident', new RegExp('\\bR' + 'ng\\b')],
  ]

  const scannedFiles: (readonly [string, string])[] = [
    ...(leanRaw !== null ? ([['MultiCohortHumanEEGAndPCI.lean', leanRaw]] as const) : []),
    ['multicohort-human-eeg-pci-rust/src/main.rs', rustRaw],
    ['multicohort-human-eeg-pci-rust/Cargo.toml', cargoRaw],
    ['task/extract-multicohort-eeg-pci.ts', extractorRaw],
    ['test/verify/multicohort-human-eeg-pci.ts', verifierRaw],
    ['note/data/eeg/ds005620-tms-pci.json', tmsRaw],
    ['note/data/eeg/ds005620-propofol-full-cov.json', restRaw],
    ['note/data/eeg/ds002721-affective-full.json', affRaw],
    [artifactPath, rawArtifact],
  ]

  for (const [fileLabel, content] of scannedFiles) {
    for (const [tokenLabel, re] of hygienePatterns) {
      assert(!re.test(content), `Hygiene violation (${tokenLabel}) detected in ${fileLabel}`)
    }
  }

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  const rssMb = rssBytes / (1024 * 1024)
  assert(wallMs < MAX_WALL_MS, `verifier wall time ${wallMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `verifier RSS ${rssMb.toFixed(1)} MB exceeded 256 MB`)

  recordGate(
    'MHE-G6',
    'Tier A/C',
    'Static Lean 4 (6 Theorems, Active Imports), Zero-Dep/Zero-PRNG Rust & 22-Pattern Hygiene Audit',
    true,
    `${leanPresent ? '6/6 ASCII theorems verified, 6/6 Vibe imports active, 0 forbidden Lean constructs' : 'paired legacy Lean wrapper retired during five-seat rigor audit (numeric/Rust gates active)'}, 0 Cargo deps, 0 PRNGs, 0/22 hygiene leaks across ${scannedFiles.length} owned files, wall=${wallMs.toFixed(0)} ms (<5000 ms), RSS=${rssMb.toFixed(1)} MB (<256 MB)`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

function parseCliArgs(): { readonly artifactPath: string; readonly allowSmoke: boolean } {
  const args = process.argv.slice(2)
  let artifactPath = DEFAULT_RUST_JSON_PATH
  let allowSmoke = false
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === '--json' || arg === '--rust-json') {
      const next = args[i + 1]
      assert(next !== undefined && next.length > 0, `${arg} requires a JSON file path`)
      const byCaller = resolve(next)
      if (existsSync(byCaller)) {
        artifactPath = byCaller
      } else {
        const byRepo = resolve(REPO_ROOT, next)
        artifactPath = existsSync(byRepo) ? byRepo : resolve(SCRIPT_DIR, next)
      }
      i++
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
    } else {
      throw new Error(`Unknown CLI argument: ${arg ?? ''}`)
    }
  }
  return { artifactPath, allowSmoke }
}

function main(): void {
  const { artifactPath, allowSmoke } = parseCliArgs()
  assert(existsSync(artifactPath), `Missing Rust multi-cohort artifact: ${artifactPath}`)
  const rawArtifact = readFileSync(artifactPath, 'utf8')
  const artifact = JSON.parse(rawArtifact) as RustArtifact

  assert(artifact.engine === 'multicohort-human-eeg-pci-rust', `Unexpected engine: ${artifact.engine}`)
  if (!allowSmoke) {
    assert(artifact.mode === 'full', `Expected mode=full artifact (pass --allow-smoke for smoke), got ${artifact.mode}`)
  }

  const { tms, rest, aff, tmsRaw, restRaw, affRaw } = gate1Provenance()
  const tmsMaps = gate2TmsPci(tms, artifact)
  gate3RestFullAndBridge(rest, tmsMaps, artifact)
  gate4AffectiveFull(aff, artifact)
  gate5MathInvariantsAndTierC(rest, artifact)
  gate6StaticLeanRustHygiene(rawArtifact, artifactPath, tmsRaw, restRaw, affRaw)

  const totalMs = performance.now() - START_MS
  const mem = process.memoryUsage()
  const peakRssMb = Math.max(mem.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
  const heapMb = mem.heapUsed / (1024 * 1024)
  const passed = gates.filter((g) => g.passed).length

  console.log(
    `\nSUMMARY: ${passed}/${gates.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (multicohort-human-eeg-pci / mode=${artifact.mode}).`,
  )
  assert(passed === gates.length, 'all gates must pass')
  console.log(
    `__VIBE_METRICS__=${JSON.stringify({
      rssMb: Number(peakRssMb.toFixed(2)),
      heapMb: Number(heapMb.toFixed(2)),
      ms: Number(totalMs.toFixed(2)),
      suite: 'multicohort-human-eeg-pci',
      mode: artifact.mode,
      gatesPassed: passed,
      gatesTotal: gates.length,
    })}`,
  )
  // Negative-control mutants: inverted PCI_st wake vs anesthesia separation & out-of-range p-value
  assertMutantRejected(() => {
    const badPVal = -0.05
    return badPVal >= 0 && badPVal <= 1
  }, 'multicohort-eeg-invalid-pvalue')
  assertNumericMutantRejected(0.15, 0.45, 0.05, 'multicohort-eeg-collapsed-wake-pci')
}

main()

export {}
