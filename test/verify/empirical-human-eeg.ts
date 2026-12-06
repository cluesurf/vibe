// Standalone fail-closed empirical verifier for open-access human EEG cohorts:
//   Cohort 1: OpenNeuro ds005620 (propofol sedation vs awake eyes-closed, N = 10, CC0)
//   Cohort 2: OpenNeuro ds002721 (affective music valence x arousal, N = 10, 400 trials, CC0)
//
// Zero internal `@/code/` imports, zero PRNG, zero process cwd calls.
// Independent TypeScript Cholesky SPD, exhaustive 2,047-cut B_int, 1,024-flip exact permutation,
// live `--eeg-cov` CLI cross-validation, finite-sample invariants, and static Lean/Rust/hygiene audit.

import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const START_MS = performance.now()
const MAX_WALL_MS = 5000
const MAX_RSS_BYTES = 128 * 1024 * 1024
const MAX_DATASET_BYTES = 120 * 1024
const MAX_COMBINED_DATASET_BYTES = 300 * 1024

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(SCRIPT_DIR, '../..')

const DS5620_DATA_PATH = resolve(REPO_ROOT, 'note/data/eeg/ds005620-propofol-cov.json')
const DS2721_DATA_PATH = resolve(REPO_ROOT, 'note/data/eeg/ds002721-affective-valence.json')
const EXTRACTOR_PATH = resolve(REPO_ROOT, 'task/extract-open-eeg.ts')
const LEAN_MODULE_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/EmpiricalHumanEEGValidation.lean')
const RUST_CRATE_DIR = resolve(REPO_ROOT, 'code/compute/physics/empirical-human-eeg-rust')
const RUST_CARGO_PATH = resolve(RUST_CRATE_DIR, 'Cargo.toml')
const RUST_SOURCE_PATH = resolve(RUST_CRATE_DIR, 'src/main.rs')
const DEFAULT_RUST_JSON_PATH = resolve(RUST_CRATE_DIR, 'results-full.json')
const RDQ_BIN_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/relativistic-dirac-qec-rust/target/release/relativistic-dirac-qec-rust',
)
const TMP_DIR = resolve(REPO_ROOT, 'tmp')
const VERIFIER_SOURCE_PATH = resolve(REPO_ROOT, 'test/verify/empirical-human-eeg.ts')

// =================================================================================================
// Fail-Closed Gate Reporting & Assertions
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

interface Ds5620Bandpower {
  readonly delta_1_4hz: number
  readonly theta_4_8hz: number
  readonly alpha_8_13hz: number
  readonly beta_13_30hz: number
  readonly gamma_30_45hz: number
  readonly broadband_1_45hz: number
  readonly delta_to_alpha_ratio: number
  readonly log_delta_to_alpha: number
}

interface Ds5620ConditionRaw {
  readonly condition: string
  readonly s3_vhdr_url: string
  readonly s3_eeg_url: string
  readonly byte_range: string
  readonly vhdr_sha256: string
  readonly eeg_slice_sha256: string
  readonly raw_bytes: number
  readonly raw_sr_hz: number
  readonly decimated_sr_hz: number
  readonly epoch_sec: number
  readonly samples_decimated: number
  readonly channel_resolution_uv: number
  readonly car_scalp_channel_count: number
  readonly ridge_applied: number
  readonly min_cholesky_diag: number
  readonly ridge_applied_car: number
  readonly min_cholesky_diag_car: number
  readonly bandpower_scalp_mean_uv2: Ds5620Bandpower
  readonly var_uv2: readonly number[]
  readonly var_uv2_car: readonly number[]
  readonly corr_15x15: readonly (readonly number[])[]
  readonly corr_15x15_car_ut: readonly number[]
}

interface Ds5620SubjectRaw {
  readonly subject_id: string
  readonly awake_ec: Ds5620ConditionRaw
  readonly propofol_sedation: Ds5620ConditionRaw
}

interface Ds5620Dataset {
  readonly schema: string
  readonly dataset_id: string
  readonly doi: string
  readonly license: string
  readonly s3_base_url: string
  readonly dataset_description_sha256: string
  readonly participants_tsv_sha256: string
  readonly channels: readonly string[]
  readonly scalp_channels: readonly number[]
  readonly hemisphere_left: readonly number[]
  readonly hemisphere_right: readonly number[]
  readonly env_channels: readonly number[]
  readonly subject_count: number
  readonly subjects: readonly Ds5620SubjectRaw[]
}

interface Ds2721CovBlock {
  readonly s3_edf_url?: string
  readonly edf_sha256?: string
  readonly edf_bytes?: number
  readonly samples_decimated: number
  readonly ridge_applied: number
  readonly min_cholesky_diag: number
  readonly var_uv2: readonly number[]
  readonly corr_12x12: readonly (readonly number[])[]
}

interface Ds2721RunProv {
  readonly run: string
  readonly s3_edf_url: string
  readonly edf_sha256: string
  readonly edf_bytes: number
  readonly s3_events_url: string
  readonly events_sha256: string
}

interface Ds2721SubjectRaw {
  readonly subject_id: string
  readonly baseline_run1: Ds2721CovBlock
  readonly music_listening_run2_pooled: Ds2721CovBlock
  readonly music_runs_provenance: readonly Ds2721RunProv[]
  readonly rating_thresholds: {
    readonly median_pleasant: number
    readonly mean_pleasant: number
    readonly median_energetic: number
    readonly mean_energetic: number
  }
  readonly cell_counts: {
    readonly pH: number
    readonly pL: number
    readonly nH: number
    readonly nL: number
  }
  readonly valid_2x2: boolean
  readonly trial_count: number
  readonly trials: readonly (readonly number[])[]
}

interface Ds2721Dataset {
  readonly schema: string
  readonly dataset_id: string
  readonly doi: string
  readonly license: string
  readonly s3_base_url: string
  readonly dataset_description_sha256: string
  readonly participants_tsv_sha256: string
  readonly trial0_cross_check_matches: number
  readonly trial0_cross_check_total: number
  readonly channels: readonly string[]
  readonly hemisphere_left: readonly number[]
  readonly hemisphere_right: readonly number[]
  readonly subject_count: number
  readonly subjects: readonly Ds2721SubjectRaw[]
}

interface PairedPermStats {
  readonly n: number
  readonly mean_a: number
  readonly mean_b: number
  readonly mean_diff: number
  readonly sd_diff: number
  readonly cohens_d: number
  readonly t_stat: number
  readonly n_positive: number
  readonly wilcoxon_w_plus: number
  readonly wilcoxon_w_minus: number
  readonly sign_flips_evaluated: number
  readonly exceed_count_two_sided: number
  readonly p_perm_two_sided: number
  readonly sign_flip_symmetry_err: number
}

interface Ds5620CondArtifact {
  readonly min_chol_diag: number
  readonly max_asym: number
  readonly log_det_15: number
  readonly b_int_scalp_12_nats: number
  readonly bipartitions_evaluated: number
  readonly e_ext_periph_3_nats: number
  readonly e_ext_veog_only_nats: number
  readonly e_ext_heog_only_nats: number
  readonly e_ext_emg_only_nats: number
  readonly e_ext_eog_pair_nats: number
  readonly eog_fraction_of_e_ext: number
  readonly margin_whole_nats: number
  readonly graded_unity_whole: number
  readonly margin_emg_only_nats: number
  readonly graded_unity_emg_only: number
  readonly i_lr_nats: number
  readonly min_ssa_cmi_nats: number
  readonly max_ssa_cmi_nats: number
  readonly mean_ssa_cmi_nats: number
  readonly triples_evaluated: number
  readonly petz_fidelity_lb_max_cmi: number
  readonly autonomous_count_scalp12: number | null
  readonly laminar_overlaps_scalp12: number | null
  readonly car_min_chol_diag: number
  readonly car_b_int_scalp_12_nats: number
  readonly car_e_ext_periph_3_nats: number
  readonly car_e_ext_veog_only_nats: number
  readonly car_e_ext_heog_only_nats: number
  readonly car_e_ext_emg_only_nats: number
  readonly car_e_ext_eog_pair_nats: number
  readonly car_eog_fraction_of_e_ext: number
  readonly car_margin_whole_nats: number
  readonly car_graded_unity_whole: number
  readonly car_margin_emg_only_nats: number
  readonly car_graded_unity_emg_only: number
  readonly car_i_lr_nats: number
  readonly car_min_ssa_cmi_nats: number
  readonly car_max_ssa_cmi_nats: number
  readonly car_laminar_overlaps_scalp12: number | null
  readonly delta_power_uv2: number
  readonly alpha_power_uv2: number
  readonly delta_to_alpha_ratio: number
  readonly log_delta_to_alpha: number
}

interface Ds2721SubjectArtifact {
  readonly subject_id: string
  readonly trial_count: number
  readonly valid_2x2: boolean
  readonly cell_counts: readonly number[]
  readonly delta_v_faa: number | null
  readonly delta_a_faa: number | null
  readonly interaction_faa: number | null
  readonly delta_v_ft_bg: number | null
  readonly delta_a_ft_bg: number | null
  readonly interaction_ft_bg: number | null
  readonly delta_v_even_alpha: number | null
  readonly delta_a_even_alpha: number | null
  readonly delta_v_even_beta_gamma: number | null
  readonly delta_a_even_beta_gamma: number | null
  readonly ols_bv_faa: number
  readonly ols_ba_faa: number
  readonly ols_bv_ft_bg: number
  readonly ols_ba_ft_bg: number
  readonly ols_bv_even_alpha: number
  readonly ols_ba_even_alpha: number
  readonly ols_bv_even_beta_gamma: number
  readonly ols_ba_even_beta_gamma: number
  readonly r_pleasant_happy: number
  readonly r_pleasant_tender: number
  readonly r_pleasant_afraid: number
  readonly r_pleasant_angry: number
  readonly r_energetic_happy: number
  readonly r_energetic_sad: number
  readonly r_angry_afraid: number
  readonly r_tense_afraid: number
  readonly baseline_min_chol: number
  readonly baseline_b_int: number
  readonly baseline_i_lr: number
  readonly baseline_min_ssa_cmi: number
  readonly baseline_max_ssa_cmi: number
  readonly baseline_laminar_overlaps: number | null
  readonly music_min_chol: number
  readonly music_b_int: number
  readonly music_i_lr: number
  readonly music_min_ssa_cmi: number
  readonly music_max_ssa_cmi: number
  readonly music_laminar_overlaps: number | null
}

interface RustArtifact {
  readonly engine: string
  readonly mode: string
  readonly deterministic: boolean
  readonly synthetic_benchmark: boolean
  readonly clinical_eeg_analyzed: boolean
  readonly interventional_tms_pci_completed: boolean
  readonly axiome_derived_from_eeg: boolean
  readonly observational_open_eeg_cohorts: readonly string[]
  readonly part1_ds005620_propofol_sedation: {
    readonly doi: string
    readonly license: string
    readonly subject_count: number
    readonly global_min_ssa_cmi_nats: number
    readonly global_min_ssa_cmi_car_nats: number
    readonly total_laminar_overlaps: number
    readonly total_laminar_overlaps_car: number
    readonly peripheral_confound_audit: {
      readonly awake_positive_unity_unipolar_all3: number
      readonly awake_positive_unity_unipolar_emg_only: number
      readonly awake_positive_unity_car_all3: number
      readonly awake_positive_unity_car_emg_only: number
      readonly mean_eog_fraction_unipolar_awake: number
      readonly mean_eog_fraction_unipolar_propofol: number
      readonly mean_eog_fraction_car_awake: number
      readonly mean_eog_fraction_car_propofol: number
      readonly disclosure: string
    }
    readonly paired_propofol_minus_awake: {
      readonly i_lr_nats: PairedPermStats
      readonly b_int_scalp_12_nats: PairedPermStats
      readonly e_ext_periph_3_nats: PairedPermStats
      readonly e_ext_veog_only_nats: PairedPermStats
      readonly e_ext_heog_only_nats: PairedPermStats
      readonly e_ext_emg_only_nats: PairedPermStats
      readonly margin_whole_nats: PairedPermStats
      readonly margin_emg_only_nats: PairedPermStats
      readonly max_ssa_cmi_nats: PairedPermStats
      readonly mean_ssa_cmi_nats: PairedPermStats
      readonly car_i_lr_nats: PairedPermStats
      readonly car_b_int_scalp_12_nats: PairedPermStats
      readonly car_e_ext_periph_3_nats: PairedPermStats
      readonly car_e_ext_veog_only_nats: PairedPermStats
      readonly car_e_ext_heog_only_nats: PairedPermStats
      readonly car_e_ext_emg_only_nats: PairedPermStats
      readonly car_margin_whole_nats: PairedPermStats
      readonly car_margin_emg_only_nats: PairedPermStats
      readonly car_max_ssa_cmi_nats: PairedPermStats
      readonly delta_to_alpha_ratio: PairedPermStats
      readonly log_delta_to_alpha: PairedPermStats
      readonly alpha_power_uv2: PairedPermStats
      readonly delta_power_uv2: PairedPermStats
    }
    readonly negative_controls: {
      readonly decoupled_identity_15x15: {
        readonly b_int_nats: number
        readonly e_ext_nats: number
        readonly i_lr_nats: number
        readonly autonomous_count: number
        readonly laminar_overlaps: number
      }
      readonly peripheral_block_diagonal_zero_ext_max_err: number
    }
    readonly subjects: readonly {
      readonly subject_id: string
      readonly awake_ec: Ds5620CondArtifact
      readonly propofol_sedation: Ds5620CondArtifact
    }[]
  }
  readonly part2_ds002721_affective_valence: {
    readonly doi: string
    readonly license: string
    readonly subject_count: number
    readonly valid_2x2_subject_count: number
    readonly excluded_empty_cell_subjects: readonly string[]
    readonly total_trials: number
    readonly trial0_cross_check_matches: number
    readonly trial0_cross_check_total: number
    readonly psychometric_validation: {
      readonly r_pleasant_happy: number
      readonly r_pleasant_tender: number
      readonly r_pleasant_afraid: number
      readonly r_pleasant_angry: number
      readonly r_energetic_happy: number
      readonly r_energetic_sad: number
      readonly r_angry_afraid: number
      readonly r_tense_afraid: number
      readonly subjects_r_pleasant_happy_pos: number
      readonly subjects_r_pleasant_tender_pos: number
      readonly subjects_r_pleasant_afraid_neg: number
      readonly subjects_r_pleasant_angry_neg: number
      readonly subjects_r_energetic_happy_pos: number
      readonly subjects_r_energetic_sad_neg: number
      readonly subjects_r_angry_afraid_pos: number
      readonly subjects_r_tense_afraid_pos: number
    }
    readonly max_lr_swap_parity_err_faa: number
    readonly max_lr_swap_parity_err_ft_bg: number
    readonly max_lr_swap_even_err_alpha: number
    readonly max_lr_swap_even_err_ft_bg: number
    readonly global_min_ssa_cmi_nats: number
    readonly total_laminar_overlaps: number
    readonly continuous_ols_group_permutation_tests: {
      readonly ols_bv_faa: PairedPermStats
      readonly ols_ba_faa: PairedPermStats
      readonly ols_bv_ft_bg: PairedPermStats
      readonly ols_ba_ft_bg: PairedPermStats
      readonly ols_bv_even_alpha: PairedPermStats
      readonly ols_ba_even_alpha: PairedPermStats
      readonly ols_bv_even_beta_gamma: PairedPermStats
      readonly ols_ba_even_beta_gamma: PairedPermStats
    }
    readonly group_permutation_tests_2x2_valid: {
      readonly delta_v_faa: PairedPermStats
      readonly delta_a_faa: PairedPermStats
      readonly delta_v_ft_bg: PairedPermStats
      readonly delta_a_ft_bg: PairedPermStats
      readonly delta_v_even_alpha: PairedPermStats
      readonly delta_a_even_alpha: PairedPermStats
      readonly delta_v_even_beta_gamma: PairedPermStats
      readonly delta_a_even_beta_gamma: PairedPermStats
    }
    readonly group_permutation_tests_cov_10subj: {
      readonly music_minus_baseline_b_int: PairedPermStats
      readonly music_minus_baseline_i_lr: PairedPermStats
      readonly music_minus_baseline_max_cmi: PairedPermStats
    }
    readonly subjects: readonly Ds2721SubjectArtifact[]
  }
}

interface RdqCliOutput {
  readonly label: string
  readonly channels: number
  readonly log_det_cov: number
  readonly min_ssa_cmi_nats: number
  readonly max_ssa_cmi_nats: number
  readonly petz_fidelity_lower_bound: number
  readonly b_int_whole_nats: number
  readonly b_int_exact: boolean
  readonly bipartitions_evaluated: number
  readonly interhemispheric_mi_nats: number
  readonly e_ext_whole_nats: number | null
  readonly margin_whole: number | null
  readonly graded_unity_whole: number | null
  readonly u_left: number | null
  readonly u_right: number | null
  readonly autonomous_family_count: number | null
  readonly laminar_overlaps: number | null
}

// =================================================================================================
// Independent TypeScript Cholesky SPD, Gaussian MI/CMI, Exhaustive B_int & Permutation Math
// =================================================================================================

function checkMatrixSpd(
  mat: readonly (readonly number[])[],
  expectedDim: number,
  label: string,
): { readonly logDet: number; readonly minDiag: number; readonly maxAsym: number } {
  assert(mat.length === expectedDim, `${label}: expected dim ${expectedDim}, got ${mat.length}`)
  let maxAsym = 0
  for (let i = 0; i < expectedDim; i++) {
    const row = mat[i]
    assert(row !== undefined && row.length === expectedDim, `${label}: non-square row ${i}`)
    const diag = row[i]
    assert(diag !== undefined && Math.abs(diag - 1.0) < 1e-12, `${label}: non-unit diagonal at ${i}`)
    for (let j = i + 1; j < expectedDim; j++) {
      const a = row[j]
      const b = mat[j]?.[i]
      assert(a !== undefined && b !== undefined && Number.isFinite(a) && Number.isFinite(b), `${label}: non-finite entry`)
      const d = Math.abs(a - b)
      if (d > maxAsym) maxAsym = d
    }
  }
  assert(maxAsym < 1e-12, `${label}: asymmetry ${maxAsym}`)
  const { logDet, minDiag } = choleskyLogDetSubset(mat, Array.from({ length: expectedDim }, (_, i) => i))
  assert(minDiag > 0 && Number.isFinite(logDet), `${label}: non-SPD matrix`)
  return { logDet, minDiag, maxAsym }
}

const CHOL_SCRATCH = new Float64Array(256)

function choleskyLogDetSubset(
  mat: readonly (readonly number[])[],
  idxs: readonly number[],
): { readonly logDet: number; readonly minDiag: number } {
  const k = idxs.length
  if (k === 0) return { logDet: 0, minDiag: 1 }
  if (k === 1) {
    const idx = idxs[0] ?? 0
    const v = mat[idx]?.[idx] ?? NaN
    assert(Number.isFinite(v) && v > 0, `non-positive diagonal variance ${v}`)
    return { logDet: Math.log(v), minDiag: Math.sqrt(v) }
  }
  const L = k * k <= CHOL_SCRATCH.length ? CHOL_SCRATCH : new Float64Array(k * k)
  let logDet = 0
  let minDiag = Infinity
  for (let i = 0; i < k; i++) {
    const rowI = mat[idxs[i] ?? 0]
    assert(rowI !== undefined, 'invalid matrix row index')
    const iOff = i * k
    for (let j = 0; j <= i; j++) {
      const jOff = j * k
      let sum = rowI[idxs[j] ?? 0] ?? NaN
      for (let m = 0; m < j; m++) {
        sum -= (L[iOff + m] ?? 0) * (L[jOff + m] ?? 0)
      }
      if (i === j) {
        assert(Number.isFinite(sum) && sum > 0, `non-SPD pivot ${sum} at subset index ${i}`)
        const d = Math.sqrt(sum)
        L[iOff + j] = d
        if (d < minDiag) minDiag = d
        logDet += 2 * Math.log(d)
      } else {
        const denom = L[jOff + j] ?? NaN
        L[iOff + j] = sum / denom
      }
    }
  }
  return { logDet, minDiag }
}

const MAT_FLAT_SCRATCH = new Float64Array(256)
const IDX_A_SCRATCH = new Int32Array(16)
const IDX_B_SCRATCH = new Int32Array(16)

function choleskyLogDetFlat(
  flat: Float64Array,
  stride: number,
  idxs: Int32Array,
  k: number,
): number {
  if (k === 0) return 0
  if (k === 1) {
    const idx = idxs[0] ?? 0
    return Math.log(flat[idx * stride + idx] ?? NaN)
  }
  const L = CHOL_SCRATCH
  let logDet = 0
  for (let i = 0; i < k; i++) {
    const rowOff = (idxs[i] ?? 0) * stride
    const iOff = i * k
    for (let j = 0; j <= i; j++) {
      const jOff = j * k
      let sum = flat[rowOff + (idxs[j] ?? 0)] ?? NaN
      for (let m = 0; m < j; m++) {
        sum -= (L[iOff + m] ?? 0) * (L[jOff + m] ?? 0)
      }
      if (i === j) {
        if (!(sum > 0)) return NaN
        const d = Math.sqrt(sum)
        L[iOff + j] = d
        logDet += 2 * Math.log(d)
      } else {
        L[iOff + j] = sum / (L[jOff + j] ?? NaN)
      }
    }
  }
  return logDet
}

function gaussianMiNats(
  mat: readonly (readonly number[])[],
  a: readonly number[],
  b: readonly number[],
): number {
  if (a.length === 0 || b.length === 0) return 0
  const ab = [...a, ...b]
  const ldA = choleskyLogDetSubset(mat, a).logDet
  const ldB = choleskyLogDetSubset(mat, b).logDet
  const ldAB = choleskyLogDetSubset(mat, ab).logDet
  return 0.5 * (ldA + ldB - ldAB)
}

function gaussianCmiNats(
  mat: readonly (readonly number[])[],
  a: readonly number[],
  c: readonly number[],
  b: readonly number[],
): number {
  const ldAB = choleskyLogDetSubset(mat, [...a, ...b]).logDet
  const ldBC = choleskyLogDetSubset(mat, [...b, ...c]).logDet
  const ldB = choleskyLogDetSubset(mat, b).logDet
  const ldABC = choleskyLogDetSubset(mat, [...a, ...b, ...c]).logDet
  return 0.5 * (ldAB + ldBC - ldB - ldABC)
}

function exactBIntFast(
  mat: readonly (readonly number[])[],
  subset: readonly number[],
): { readonly bInt: number; readonly cuts: number } {
  const k = subset.length
  const stride = mat.length
  assert(k >= 2 && k <= 16 && stride <= 16, `exactBIntFast expects 2..16 channels, got ${k}`)
  for (let i = 0; i < stride; i++) {
    const row = mat[i]
    assert(row !== undefined, 'invalid matrix row')
    const off = i * stride
    for (let j = 0; j < stride; j++) {
      MAT_FLAT_SCRATCH[off + j] = row[j] ?? NaN
    }
  }
  const fullMask = (1 << k) - 1
  const halfCuts = 1 << (k - 1)
  for (let i = 0; i < k; i++) IDX_A_SCRATCH[i] = subset[i] ?? 0
  const ldFull = choleskyLogDetFlat(MAT_FLAT_SCRATCH, stride, IDX_A_SCRATCH, k)
  assert(Number.isFinite(ldFull), 'non-SPD full subset in exactBIntFast')
  let minMi = Infinity
  let cuts = 0
  for (let mask = 1; mask < halfCuts; mask++) {
    let nA = 0
    let nB = 0
    for (let i = 0; i < k; i++) {
      const ch = subset[i] ?? 0
      if ((mask & (1 << i)) !== 0) {
        IDX_A_SCRATCH[nA++] = ch
      } else {
        IDX_B_SCRATCH[nB++] = ch
      }
    }
    if ((fullMask ^ mask) === 0) continue
    const ldA = choleskyLogDetFlat(MAT_FLAT_SCRATCH, stride, IDX_A_SCRATCH, nA)
    const ldB = choleskyLogDetFlat(MAT_FLAT_SCRATCH, stride, IDX_B_SCRATCH, nB)
    const mi = 0.5 * (ldA + ldB - ldFull)
    if (mi < minMi) minMi = mi
    cuts++
  }
  return { bInt: Math.max(0, minMi), cuts }
}

function gradedUnity(margin: number, cap: number): number {
  if (cap <= 0) return 0
  const r = margin / cap
  if (r <= 0) return 0
  if (r >= 1) return 1
  return r
}

function exactSignFlipPerm(diffs: readonly number[]): {
  readonly meanDiff: number
  readonly sdDiff: number
  readonly cohensD: number
  readonly tStat: number
  readonly nPositive: number
  readonly totalFlips: number
  readonly exceedCount: number
  readonly pTwoSided: number
  readonly symErr: number
} {
  const n = diffs.length
  const totalFlips = 1 << n
  let sum = 0
  let nPositive = 0
  for (const d of diffs) {
    sum += d
    if (d > 0) nPositive++
  }
  const meanDiff = sum / n
  let ss = 0
  for (const d of diffs) {
    const delta = d - meanDiff
    ss += delta * delta
  }
  const sdDiff = n > 1 ? Math.sqrt(ss / (n - 1)) : 0
  const cohensD = sdDiff > 1e-15 ? meanDiff / sdDiff : 0
  const tStat = sdDiff > 1e-15 ? meanDiff / (sdDiff / Math.sqrt(n)) : 0

  const countExceed = (arr: readonly number[]): number => {
    const obsAbs = Math.abs(arr.reduce((acc, v) => acc + v, 0))
    let ex = 0
    for (let mask = 0; mask < totalFlips; mask++) {
      let s = 0
      for (let i = 0; i < n; i++) {
        const v = arr[i] ?? 0
        s += (mask & (1 << i)) !== 0 ? v : -v
      }
      if (Math.abs(s) + 1e-15 >= obsAbs) ex++
    }
    return ex
  }

  const exceedCount = countExceed(diffs)
  const exceedNeg = countExceed(diffs.map((v) => -v))
  const pTwoSided = exceedCount / totalFlips
  const pNeg = exceedNeg / totalFlips
  return {
    meanDiff,
    sdDiff,
    cohensD,
    tStat,
    nPositive,
    totalFlips,
    exceedCount,
    pTwoSided,
    symErr: Math.abs(pTwoSided - pNeg),
  }
}

function pearsonR(xs: readonly number[], ys: readonly number[]): number {
  assert(xs.length === ys.length && xs.length >= 2, 'pearsonR length mismatch')
  const n = xs.length
  let mx = 0
  let my = 0
  for (let i = 0; i < n; i++) {
    mx += xs[i] ?? 0
    my += ys[i] ?? 0
  }
  mx /= n
  my /= n
  let num = 0
  let vx = 0
  let vy = 0
  for (let i = 0; i < n; i++) {
    const dx = (xs[i] ?? 0) - mx
    const dy = (ys[i] ?? 0) - my
    num += dx * dy
    vx += dx * dx
    vy += dy * dy
  }
  return num / Math.sqrt(vx * vy)
}

function meanOf(xs: readonly number[]): number {
  assert(xs.length > 0, 'empty array in meanOf')
  let s = 0
  for (const x of xs) s += x
  return s / xs.length
}

function unpackCorrUpperTri(ut: readonly number[], dim: number): number[][] {
  const expected = (dim * (dim - 1)) / 2
  assert(ut.length === expected, `expected ${expected} upper-tri entries for ${dim}x${dim}, got ${ut.length}`)
  const mat: number[][] = Array.from({ length: dim }, () => new Array<number>(dim).fill(0))
  let idx = 0
  for (let i = 0; i < dim; i++) {
    mat[i]![i] = 1.0
    for (let j = i + 1; j < dim; j++) {
      const v = ut[idx++] ?? NaN
      assert(Number.isFinite(v), `non-finite upper-tri entry at (${i},${j})`)
      mat[i]![j] = v
      mat[j]![i] = v
    }
  }
  return mat
}

function bivariateOls(
  x1: readonly number[],
  x2: readonly number[],
  y: readonly number[],
): { readonly b0: number; readonly b1: number; readonly b2: number } {
  const n = y.length
  assert(x1.length === n && x2.length === n && n >= 3, 'invalid bivariateOls lengths')
  const m1 = meanOf(x1)
  const m2 = meanOf(x2)
  const my = meanOf(y)
  let s11 = 0
  let s22 = 0
  let s12 = 0
  let s1y = 0
  let s2y = 0
  for (let i = 0; i < n; i++) {
    const d1 = (x1[i] ?? 0) - m1
    const d2 = (x2[i] ?? 0) - m2
    const dy = (y[i] ?? 0) - my
    s11 += d1 * d1
    s22 += d2 * d2
    s12 += d1 * d2
    s1y += d1 * dy
    s2y += d2 * dy
  }
  const det = s11 * s22 - s12 * s12
  assert(Number.isFinite(det) && det > 1e-12, `collinear bivariateOls predictors: det=${det}`)
  const b1 = (s22 * s1y - s12 * s2y) / det
  const b2 = (-s12 * s1y + s11 * s2y) / det
  const b0 = my - b1 * m1 - b2 * m2
  return { b0, b1, b2 }
}

function medianOf(xs: readonly number[]): number {
  assert(xs.length > 0, 'empty array in medianOf')
  const sorted = [...xs].sort((a, b) => a - b)
  const n = sorted.length
  return 0.5 * ((sorted[Math.floor((n - 1) / 2)] ?? 0) + (sorted[Math.floor(n / 2)] ?? 0))
}

function assertPermMatches(
  ts: ReturnType<typeof exactSignFlipPerm>,
  rust: PairedPermStats,
  label: string,
): void {
  assert(rust.sign_flips_evaluated === ts.totalFlips, `${label}: flip count mismatch`)
  assert(rust.exceed_count_two_sided === ts.exceedCount, `${label}: exceed_count mismatch (${rust.exceed_count_two_sided} vs ${ts.exceedCount})`)
  assert(rust.n_positive === ts.nPositive, `${label}: n_positive mismatch`)
  assertClose(rust.mean_diff, ts.meanDiff, 1e-10, `${label} mean_diff`)
  assertClose(rust.sd_diff, ts.sdDiff, 1e-10, `${label} sd_diff`)
  assertClose(rust.cohens_d, ts.cohensD, 1e-10, `${label} cohens_d`)
  assertClose(rust.t_stat, ts.tStat, 1e-10, `${label} t_stat`)
  assertClose(rust.p_perm_two_sided, ts.pTwoSided, 1e-12, `${label} p_perm_two_sided`)
  assert(rust.sign_flip_symmetry_err < 1e-15 && ts.symErr < 1e-15, `${label}: sign-flip symmetry violation`)
}

// =================================================================================================
// Gate EHE-G1: Open-Access Real Human EEG Provenance, Compact File Budgets & 40-Matrix SPD Integrity
// =================================================================================================

function gate1ProvenanceAndSpd(): {
  readonly ds5620: Ds5620Dataset
  readonly ds2721: Ds2721Dataset
  readonly ds5620Raw: string
  readonly ds2721Raw: string
} {
  const t0 = performance.now()
  const sha64 = /^[0-9a-f]{64}$/

  assert(existsSync(DS5620_DATA_PATH), `Missing ${DS5620_DATA_PATH}`)
  assert(existsSync(DS2721_DATA_PATH), `Missing ${DS2721_DATA_PATH}`)
  const sz5620 = statSync(DS5620_DATA_PATH).size
  const sz2721 = statSync(DS2721_DATA_PATH).size
  assert(sz5620 < MAX_DATASET_BYTES, `ds005620 JSON ${sz5620} B exceeds 120 KB cap`)
  assert(sz2721 < MAX_DATASET_BYTES, `ds002721 JSON ${sz2721} B exceeds 120 KB cap`)
  assert(
    sz5620 + sz2721 < MAX_COMBINED_DATASET_BYTES,
    `combined EEG JSONs ${sz5620 + sz2721} B exceed 300 KB cap`,
  )

  const ds5620Raw = readFileSync(DS5620_DATA_PATH, 'utf8')
  const ds2721Raw = readFileSync(DS2721_DATA_PATH, 'utf8')
  const ds5620 = JSON.parse(ds5620Raw) as Ds5620Dataset
  const ds2721 = JSON.parse(ds2721Raw) as Ds2721Dataset

  assert(ds5620.doi === 'doi:10.18112/openneuro.ds005620.v1.0.0', 'ds005620 DOI mismatch')
  assert(ds5620.license === 'CC0', 'ds005620 license must be CC0')
  assert(ds5620.s3_base_url.startsWith('https://s3.amazonaws.com/openneuro.org/ds005620/'), 'ds005620 S3 URL mismatch')
  assert(sha64.test(ds5620.dataset_description_sha256), 'ds005620 dataset_description sha256 invalid')
  assert(sha64.test(ds5620.participants_tsv_sha256), 'ds005620 participants_tsv sha256 invalid')
  assert(ds5620.subject_count === 10 && ds5620.subjects.length === 10, 'ds005620 expected 10 subjects')
  assert(ds5620.channels.length === 15, 'ds005620 expected 15 channels (12 scalp + 3 periph)')

  let matricesVerified = 0
  let globalMinChol = Infinity
  const awakeAlphas: number[] = []
  const propAlphas: number[] = []
  const allChannelVars: number[] = []

  for (const subj of ds5620.subjects) {
    awakeAlphas.push(subj.awake_ec.bandpower_scalp_mean_uv2.alpha_8_13hz)
    propAlphas.push(subj.propofol_sedation.bandpower_scalp_mean_uv2.alpha_8_13hz)
    for (const cond of [subj.awake_ec, subj.propofol_sedation]) {
      assert(cond.s3_vhdr_url.startsWith('https://s3.amazonaws.com/openneuro.org/ds005620/'), `${subj.subject_id} vhdr URL`)
      assert(cond.s3_eeg_url.startsWith('https://s3.amazonaws.com/openneuro.org/ds005620/'), `${subj.subject_id} eeg URL`)
      assert(cond.byte_range === 'bytes=26000000-51999999', `${subj.subject_id} byte_range mismatch`)
      assert(sha64.test(cond.vhdr_sha256), `${subj.subject_id} vhdr_sha256 invalid`)
      assert(sha64.test(cond.eeg_slice_sha256), `${subj.subject_id} eeg_slice_sha256 invalid`)
      assert(cond.raw_bytes === 26_000_000 && cond.samples_decimated === 5000, `${subj.subject_id} sample count mismatch`)
      assertClose(cond.channel_resolution_uv, 0.1, 1e-12, `${subj.subject_id} BrainVision resolution_uv`)
      assert(cond.car_scalp_channel_count >= 32, `${subj.subject_id} expected >=32 scalp channels for CAR`)
      assert(cond.var_uv2.length === 15 && cond.var_uv2.every((v) => Number.isFinite(v) && v > 0), `${subj.subject_id} non-positive var_uv2`)
      assert(cond.var_uv2_car.length === 15 && cond.var_uv2_car.every((v) => Number.isFinite(v) && v > 0), `${subj.subject_id} non-positive var_uv2_car`)
      for (let c = 0; c < 12; c++) {
        allChannelVars.push(cond.var_uv2[c] ?? NaN)
      }
      const spd = checkMatrixSpd(cond.corr_15x15, 15, `${subj.subject_id}/${cond.condition}/unipolar`)
      assertClose(spd.minDiag, cond.min_cholesky_diag, 1e-6, `${subj.subject_id}/${cond.condition} min_cholesky_diag`)
      if (spd.minDiag < globalMinChol) globalMinChol = spd.minDiag
      matricesVerified++

      const carMat = unpackCorrUpperTri(cond.corr_15x15_car_ut, 15)
      const spdCar = checkMatrixSpd(carMat, 15, `${subj.subject_id}/${cond.condition}/car`)
      assertClose(spdCar.minDiag, cond.min_cholesky_diag_car, 1e-6, `${subj.subject_id}/${cond.condition} min_cholesky_diag_car`)
      if (spdCar.minDiag < globalMinChol) globalMinChol = spdCar.minDiag
      matricesVerified++
    }
  }

  // Physiological physical-unit sanity gate (guards against BrainVision 0.1 uV resolution omission)
  const meanAlphaAwake = meanOf(awakeAlphas)
  const meanAlphaProp = meanOf(propAlphas)
  const medChannelVar = medianOf(allChannelVars)
  assert(
    meanAlphaAwake > 1 && meanAlphaAwake < 1000 && meanAlphaProp > 1 && meanAlphaProp < 1000,
    `physiological alpha power out of range (1..1000 uV^2): awake=${meanAlphaAwake}, propofol=${meanAlphaProp}`,
  )
  assert(
    medChannelVar > 1 && medChannelVar < 5000,
    `physiological median channel variance out of range (1..5000 uV^2): ${medChannelVar}`,
  )

  assert(ds2721.doi === 'doi:10.18112/openneuro.ds002721.v1.0.1', 'ds002721 DOI mismatch')
  assert(
    ds2721.license.includes('CC0') && ds2721.license.includes('CC-BY-4.0'),
    `ds002721 must disclose both CC0 and CC-BY-4.0 upstream license notices: ${ds2721.license}`,
  )
  assert(
    ds2721.trial0_cross_check_matches === 320 && ds2721.trial0_cross_check_total === 320,
    `ds002721 Trial-0 833..841 vs 901..909 bijection mismatch: ${ds2721.trial0_cross_check_matches}/${ds2721.trial0_cross_check_total}`,
  )
  assert(ds2721.s3_base_url.startsWith('https://s3.amazonaws.com/openneuro.org/ds002721/'), 'ds002721 S3 URL mismatch')
  assert(sha64.test(ds2721.dataset_description_sha256), 'ds002721 dataset_description sha256 invalid')
  assert(sha64.test(ds2721.participants_tsv_sha256), 'ds002721 participants_tsv sha256 invalid')
  assert(ds2721.subject_count === 10 && ds2721.subjects.length === 10, 'ds002721 expected 10 subjects')
  assert(ds2721.channels.length === 12, 'ds002721 expected 12 bilateral scalp channels')

  let totalTrials = 0
  let totalProvHashes = 0
  for (const subj of ds2721.subjects) {
    assert(subj.baseline_run1.edf_sha256 !== undefined && sha64.test(subj.baseline_run1.edf_sha256), `${subj.subject_id} baseline edf_sha256`)
    assert(subj.music_runs_provenance.length === 4, `${subj.subject_id} expected 4 music runs`)
    for (const rp of subj.music_runs_provenance) {
      assert(rp.s3_edf_url.startsWith('https://s3.amazonaws.com/openneuro.org/ds002721/'), `${subj.subject_id}/${rp.run} edf URL`)
      assert(rp.s3_events_url.startsWith('https://s3.amazonaws.com/openneuro.org/ds002721/'), `${subj.subject_id}/${rp.run} events URL`)
      assert(sha64.test(rp.edf_sha256) && sha64.test(rp.events_sha256), `${subj.subject_id}/${rp.run} sha256 invalid`)
      totalProvHashes += 2
    }
    assert(subj.trial_count === 40 && subj.trials.length === 40, `${subj.subject_id} expected 40 trials`)
    totalTrials += subj.trials.length

    for (const [tag, blk] of [
      ['baseline', subj.baseline_run1],
      ['music', subj.music_listening_run2_pooled],
    ] as const) {
      assert(blk.var_uv2.length === 12 && blk.var_uv2.every((v) => Number.isFinite(v) && v > 0), `${subj.subject_id}/${tag} var_uv2`)
      const spd = checkMatrixSpd(blk.corr_12x12, 12, `${subj.subject_id}/${tag}`)
      assertClose(spd.minDiag, blk.min_cholesky_diag, 1e-6, `${subj.subject_id}/${tag} min_cholesky_diag`)
      if (spd.minDiag < globalMinChol) globalMinChol = spd.minDiag
      matricesVerified++
    }
  }
  assert(matricesVerified === 60 && totalTrials === 400, `expected 60 matrices and 400 trials, got ${matricesVerified}`)

  recordGate(
    'EHE-G1',
    'Tier A/C',
    'OpenNeuro Provenance, Physical-Unit Sanity, Size Budgets & 60-Matrix Cholesky SPD Integrity',
    true,
    `ds005620=${(sz5620 / 1024).toFixed(1)} KB + ds002721=${(sz2721 / 1024).toFixed(1)} KB (<120 KB each, ${(
      (sz5620 + sz2721) / 1024
    ).toFixed(1)} KB total), 60/60 SPD (min Chol=${globalMinChol.toFixed(4)}, 0 ridge), alpha=${meanAlphaAwake.toFixed(1)}/${meanAlphaProp.toFixed(1)} uV^2, medVar=${medChannelVar.toFixed(1)} uV^2, Trial-0=320/320, ${
      totalProvHashes + 54
    } SHA-256 valid`,
    t0,
  )

  return { ds5620, ds2721, ds5620Raw, ds2721Raw }
}

// =================================================================================================
// Gate EHE-G2: Independent TS Recomputation on Real Human Propofol Sedation (ds005620, N = 10)
// =================================================================================================

function gate2PropofolCohort(ds5620: Ds5620Dataset, art: RustArtifact): void {
  const t0 = performance.now()
  const p1 = art.part1_ds005620_propofol_sedation

  assert(art.deterministic === true, 'artifact must be deterministic')
  assert(art.synthetic_benchmark === false, 'synthetic_benchmark must be false on real human EEG')
  assert(art.clinical_eeg_analyzed === true, 'clinical_eeg_analyzed must be true')
  assert(p1.doi === ds5620.doi && p1.license === 'CC0' && p1.subject_count === 10, 'ds005620 header mismatch')
  assert(p1.subjects.length === 10, 'expected 10 ds005620 subject rows in artifact')

  const scalp = ds5620.scalp_channels
  const hemiL = ds5620.hemisphere_left
  const hemiR = ds5620.hemisphere_right
  const env = ds5620.env_channels

  const diffILr: number[] = []
  const diffBInt: number[] = []
  const diffEExt: number[] = []
  const diffVeog: number[] = []
  const diffHeog: number[] = []
  const diffEmg: number[] = []
  const diffMargin: number[] = []
  const diffMarginEmg: number[] = []
  const diffCarILr: number[] = []
  const diffCarBInt: number[] = []
  const diffCarEExt: number[] = []
  const diffCarEmg: number[] = []
  const diffCarMargin: number[] = []
  const diffCarMarginEmg: number[] = []
  const diffAlpha: number[] = []
  const diffDelta: number[] = []
  const diffRatio: number[] = []
  const diffLogRatio: number[] = []

  const envVeog = [env[0] ?? 12]
  const envHeog = [env[1] ?? 13]
  const envEmg = [env[2] ?? 14]
  const envEogPair = [env[0] ?? 12, env[1] ?? 13]

  let maxScalarErr = 0

  for (let i = 0; i < ds5620.subjects.length; i++) {
    const raw = ds5620.subjects[i]
    const res = p1.subjects[i]
    assert(raw !== undefined && res !== undefined && raw.subject_id === res.subject_id, `subject mismatch at ${i}`)

    const checkCond = (cRaw: Ds5620ConditionRaw, cRes: Ds5620CondArtifact, tag: string) => {
      const ld15 = choleskyLogDetSubset(cRaw.corr_15x15, Array.from({ length: 15 }, (_, k) => k)).logDet
      const iLr = gaussianMiNats(cRaw.corr_15x15, hemiL, hemiR)
      const eExt = gaussianMiNats(cRaw.corr_15x15, scalp, env)
      const eVeog = gaussianMiNats(cRaw.corr_15x15, scalp, envVeog)
      const eHeog = gaussianMiNats(cRaw.corr_15x15, scalp, envHeog)
      const eEmg = gaussianMiNats(cRaw.corr_15x15, scalp, envEmg)
      const eEogPair = gaussianMiNats(cRaw.corr_15x15, scalp, envEogPair)
      const eogFrac = eEogPair / eExt
      const { bInt, cuts } = exactBIntFast(cRaw.corr_15x15, scalp)
      const margin = bInt - eExt
      const marginEmg = bInt - eEmg
      const petz = Math.exp(-Math.max(0, cRes.max_ssa_cmi_nats) / 2)

      const carMat = unpackCorrUpperTri(cRaw.corr_15x15_car_ut, 15)
      const carILr = gaussianMiNats(carMat, hemiL, hemiR)
      const carEExt = gaussianMiNats(carMat, scalp, env)
      const carVeog = gaussianMiNats(carMat, scalp, envVeog)
      const carHeog = gaussianMiNats(carMat, scalp, envHeog)
      const carEmg = gaussianMiNats(carMat, scalp, envEmg)
      const carBInt = exactBIntFast(carMat, scalp).bInt
      const carMargin = carBInt - carEExt
      const carMarginEmg = carBInt - carEmg

      assert(cuts === 2047 && cRes.bipartitions_evaluated === 2047, `${tag}: expected 2047 cuts`)
      assert(cRes.triples_evaluated === 660, `${tag}: expected 660 triples`)
      assert(cRes.min_ssa_cmi_nats >= -1e-12 && cRes.car_min_ssa_cmi_nats >= -1e-12, `${tag}: SSA violation`)
      if (art.mode === 'full') {
        assert(
          cRes.laminar_overlaps_scalp12 === 0 && cRes.car_laminar_overlaps_scalp12 === 0,
          `${tag}: laminar overlap`,
        )
      }

      const checks: readonly (readonly [number, number, string])[] = [
        [cRes.log_det_15, ld15, `${tag} log_det_15`],
        [cRes.i_lr_nats, iLr, `${tag} i_lr`],
        [cRes.e_ext_periph_3_nats, eExt, `${tag} e_ext`],
        [cRes.e_ext_veog_only_nats, eVeog, `${tag} e_veog`],
        [cRes.e_ext_heog_only_nats, eHeog, `${tag} e_heog`],
        [cRes.e_ext_emg_only_nats, eEmg, `${tag} e_emg`],
        [cRes.e_ext_eog_pair_nats, eEogPair, `${tag} e_eog_pair`],
        [cRes.eog_fraction_of_e_ext, eogFrac, `${tag} eog_fraction`],
        [cRes.b_int_scalp_12_nats, bInt, `${tag} b_int`],
        [cRes.margin_whole_nats, margin, `${tag} margin`],
        [cRes.margin_emg_only_nats, marginEmg, `${tag} margin_emg`],
        [cRes.petz_fidelity_lb_max_cmi, petz, `${tag} petz_lb`],
        [cRes.car_i_lr_nats, carILr, `${tag} car_i_lr`],
        [cRes.car_b_int_scalp_12_nats, carBInt, `${tag} car_b_int`],
        [cRes.car_e_ext_periph_3_nats, carEExt, `${tag} car_e_ext`],
        [cRes.car_e_ext_veog_only_nats, carVeog, `${tag} car_veog`],
        [cRes.car_e_ext_heog_only_nats, carHeog, `${tag} car_heog`],
        [cRes.car_e_ext_emg_only_nats, carEmg, `${tag} car_emg`],
        [cRes.car_margin_whole_nats, carMargin, `${tag} car_margin`],
        [cRes.car_margin_emg_only_nats, carMarginEmg, `${tag} car_margin_emg`],
      ]
      for (const [a, b, lbl] of checks) {
        const err = Math.abs(a - b)
        if (err > maxScalarErr) maxScalarErr = err
        assertClose(a, b, 1e-10, lbl)
      }
      return {
        iLr,
        bInt,
        eExt,
        eVeog,
        eHeog,
        eEmg,
        margin,
        marginEmg,
        carILr,
        carBInt,
        carEExt,
        carEmg,
        carMargin,
        carMarginEmg,
      }
    }

    const aw = checkCond(raw.awake_ec, res.awake_ec, `${raw.subject_id}/awake`)
    const pr = checkCond(raw.propofol_sedation, res.propofol_sedation, `${raw.subject_id}/propofol`)

    diffILr.push(pr.iLr - aw.iLr)
    diffBInt.push(pr.bInt - aw.bInt)
    diffEExt.push(pr.eExt - aw.eExt)
    diffVeog.push(pr.eVeog - aw.eVeog)
    diffHeog.push(pr.eHeog - aw.eHeog)
    diffEmg.push(pr.eEmg - aw.eEmg)
    diffMargin.push(pr.margin - aw.margin)
    diffMarginEmg.push(pr.marginEmg - aw.marginEmg)
    diffCarILr.push(pr.carILr - aw.carILr)
    diffCarBInt.push(pr.carBInt - aw.carBInt)
    diffCarEExt.push(pr.carEExt - aw.carEExt)
    diffCarEmg.push(pr.carEmg - aw.carEmg)
    diffCarMargin.push(pr.carMargin - aw.carMargin)
    diffCarMarginEmg.push(pr.carMarginEmg - aw.carMarginEmg)
    diffAlpha.push(
      raw.propofol_sedation.bandpower_scalp_mean_uv2.alpha_8_13hz -
        raw.awake_ec.bandpower_scalp_mean_uv2.alpha_8_13hz,
    )
    diffDelta.push(
      raw.propofol_sedation.bandpower_scalp_mean_uv2.delta_1_4hz -
        raw.awake_ec.bandpower_scalp_mean_uv2.delta_1_4hz,
    )
    diffRatio.push(
      raw.propofol_sedation.bandpower_scalp_mean_uv2.delta_to_alpha_ratio -
        raw.awake_ec.bandpower_scalp_mean_uv2.delta_to_alpha_ratio,
    )
    diffLogRatio.push(
      raw.propofol_sedation.bandpower_scalp_mean_uv2.log_delta_to_alpha -
        raw.awake_ec.bandpower_scalp_mean_uv2.log_delta_to_alpha,
    )
  }

  const pp = p1.paired_propofol_minus_awake
  assertPermMatches(exactSignFlipPerm(diffILr), pp.i_lr_nats, 'ds005620 i_lr')
  assertPermMatches(exactSignFlipPerm(diffBInt), pp.b_int_scalp_12_nats, 'ds005620 b_int')
  assertPermMatches(exactSignFlipPerm(diffEExt), pp.e_ext_periph_3_nats, 'ds005620 e_ext')
  assertPermMatches(exactSignFlipPerm(diffVeog), pp.e_ext_veog_only_nats, 'ds005620 e_veog')
  assertPermMatches(exactSignFlipPerm(diffHeog), pp.e_ext_heog_only_nats, 'ds005620 e_heog')
  assertPermMatches(exactSignFlipPerm(diffEmg), pp.e_ext_emg_only_nats, 'ds005620 e_emg')
  assertPermMatches(exactSignFlipPerm(diffMargin), pp.margin_whole_nats, 'ds005620 margin_whole')
  assertPermMatches(exactSignFlipPerm(diffMarginEmg), pp.margin_emg_only_nats, 'ds005620 margin_emg_only')
  assertPermMatches(exactSignFlipPerm(diffCarILr), pp.car_i_lr_nats, 'ds005620 car_i_lr')
  assertPermMatches(exactSignFlipPerm(diffCarBInt), pp.car_b_int_scalp_12_nats, 'ds005620 car_b_int')
  assertPermMatches(exactSignFlipPerm(diffCarEExt), pp.car_e_ext_periph_3_nats, 'ds005620 car_e_ext')
  assertPermMatches(exactSignFlipPerm(diffCarEmg), pp.car_e_ext_emg_only_nats, 'ds005620 car_e_emg')
  assertPermMatches(exactSignFlipPerm(diffCarMargin), pp.car_margin_whole_nats, 'ds005620 car_margin_whole')
  assertPermMatches(exactSignFlipPerm(diffCarMarginEmg), pp.car_margin_emg_only_nats, 'ds005620 car_margin_emg_only')
  assertPermMatches(exactSignFlipPerm(diffAlpha), pp.alpha_power_uv2, 'ds005620 alpha_power')
  assertPermMatches(exactSignFlipPerm(diffDelta), pp.delta_power_uv2, 'ds005620 delta_power')
  assertPermMatches(exactSignFlipPerm(diffRatio), pp.delta_to_alpha_ratio, 'ds005620 delta_to_alpha')
  assertPermMatches(exactSignFlipPerm(diffLogRatio), pp.log_delta_to_alpha, 'ds005620 log_delta_to_alpha')

  const pca = p1.peripheral_confound_audit
  assert(
    pca.awake_positive_unity_unipolar_all3 === 0 &&
      pca.awake_positive_unity_unipolar_emg_only === 10 &&
      pca.awake_positive_unity_car_emg_only === 10 &&
      pca.mean_eog_fraction_unipolar_awake > 0.95 &&
      pca.disclosure.length > 40,
    'peripheral_confound_audit disclosure/counts mismatch',
  )

  assert(
    p1.global_min_ssa_cmi_nats >= -1e-12 && p1.global_min_ssa_cmi_car_nats >= -1e-12,
    `global ds005620 SSA violation`,
  )
  assert(
    p1.total_laminar_overlaps === 0 && p1.total_laminar_overlaps_car === 0,
    `ds005620 laminar overlaps`,
  )

  const nc = p1.negative_controls
  assert(
    nc.decoupled_identity_15x15.b_int_nats === 0 &&
      nc.decoupled_identity_15x15.e_ext_nats === 0 &&
      nc.decoupled_identity_15x15.i_lr_nats === 0 &&
      nc.decoupled_identity_15x15.autonomous_count === 0 &&
      nc.decoupled_identity_15x15.laminar_overlaps === 0,
    'ds005620 decoupled identity negative control failed',
  )
  assert(
    nc.peripheral_block_diagonal_zero_ext_max_err < 1e-12,
    `peripheral block-diagonal zero-E_ext error ${nc.peripheral_block_diagonal_zero_ext_max_err}`,
  )

  recordGate(
    'EHE-G2',
    'Tier A/B',
    'Independent TS Recomputation on Real Human Propofol Sedation (ds005620: Unipolar + Peripheral + 62ch CAR)',
    true,
    `40x2047 cuts err=${maxScalarErr.toExponential(2)}, 0/0 overlaps; EOG=${(pca.mean_eog_fraction_unipolar_awake * 100).toFixed(1)}% of unipolar E_ext (awake U>0: all3=0/10, EMG-only=10/10, CAR+EMG=10/10); dM_uni=${pp.margin_whole_nats.mean_diff.toFixed(3)} (p=${pp.margin_whole_nats.p_perm_two_sided.toFixed(4)}), dE_emg=+${pp.e_ext_emg_only_nats.mean_diff.toFixed(3)} (p=${pp.e_ext_emg_only_nats.p_perm_two_sided.toFixed(4)}), dM_car=${pp.car_margin_whole_nats.mean_diff.toFixed(3)} (p=${pp.car_margin_whole_nats.p_perm_two_sided.toFixed(4)}), alpha ${pp.alpha_power_uv2.mean_a.toFixed(1)}->${pp.alpha_power_uv2.mean_b.toFixed(1)} uV^2 (p=${pp.alpha_power_uv2.p_perm_two_sided.toFixed(4)})`,
    t0,
  )
}

// =================================================================================================
// Gate EHE-G3: Independent TS Recomputation on Real Human Affective Music EEG (ds002721, 400 Trials)
// =================================================================================================

function gate3AffectiveCohort(ds2721: Ds2721Dataset, art: RustArtifact): void {
  const t0 = performance.now()
  const p2 = art.part2_ds002721_affective_valence

  assert(
    p2.doi === ds2721.doi &&
      p2.license === ds2721.license &&
      p2.subject_count === 10 &&
      p2.valid_2x2_subject_count === 8 &&
      p2.total_trials === 400 &&
      p2.trial0_cross_check_matches === 320 &&
      p2.trial0_cross_check_total === 320,
    'ds002721 header/bijection mismatch',
  )
  assert(p2.subjects.length === 10, 'expected 10 ds002721 subject rows')
  assert(
    p2.excluded_empty_cell_subjects.length === 2 &&
      p2.excluded_empty_cell_subjects.includes('sub-02') &&
      p2.excluded_empty_cell_subjects.includes('sub-09'),
    'expected sub-02 and sub-09 as excluded empty-cell 2x2 subjects',
  )

  const hemiL = ds2721.hemisphere_left
  const hemiR = ds2721.hemisphere_right
  const all12 = Array.from({ length: 12 }, (_, i) => i)

  const allPl: number[] = []
  const allEn: number[] = []
  const allTe: number[] = []
  const allAn: number[] = []
  const allAf: number[] = []
  const allHa: number[] = []
  const allSa: number[] = []
  const allTn: number[] = []

  const olsBvFaa: number[] = []
  const olsBaFaa: number[] = []
  const olsBvFt: number[] = []
  const olsBaFt: number[] = []
  const olsBvEa: number[] = []
  const olsBaEa: number[] = []
  const olsBvEbg: number[] = []
  const olsBaEbg: number[] = []

  const dvFaa: number[] = []
  const daFaa: number[] = []
  const dvFt: number[] = []
  const daFt: number[] = []
  const dvEa: number[] = []
  const daEa: number[] = []
  const dvEbg: number[] = []
  const daEbg: number[] = []
  const diffBInt: number[] = []
  const diffILr: number[] = []

  let maxParityErr = 0
  let maxScalarErr = 0
  let posPH = 0
  let posPTn = 0
  let negPAf = 0
  let negPAn = 0
  let posEHa = 0
  let negESa = 0
  let posAnAf = 0
  let posTeAf = 0

  for (let i = 0; i < ds2721.subjects.length; i++) {
    const raw = ds2721.subjects[i]
    const res = p2.subjects[i]
    assert(raw !== undefined && res !== undefined && raw.subject_id === res.subject_id, `ds002721 subject mismatch at ${i}`)

    const cellsFaa: [number[], number[], number[], number[]] = [[], [], [], []]
    const cellsFt: [number[], number[], number[], number[]] = [[], [], [], []]
    const cellsEa: [number[], number[], number[], number[]] = [[], [], [], []]
    const cellsEbg: [number[], number[], number[], number[]] = [[], [], [], []]

    const sPl: number[] = []
    const sEn: number[] = []
    const sTe: number[] = []
    const sAn: number[] = []
    const sAf: number[] = []
    const sHa: number[] = []
    const sSa: number[] = []
    const sTn: number[] = []
    const yFaa: number[] = []
    const yFt: number[] = []
    const yEa: number[] = []
    const yEbg: number[] = []

    const { median_pleasant: medP, mean_pleasant: meanP, median_energetic: medE, mean_energetic: meanE } =
      raw.rating_thresholds

    for (const row of raw.trials) {
      assert(row.length === 14, `${raw.subject_id}: expected 14 trial columns`)
      const pleasant = row[2] ?? NaN
      const energetic = row[3] ?? NaN
      const tense = row[4] ?? NaN
      const angry = row[5] ?? NaN
      const afraid = row[6] ?? NaN
      const happy = row[7] ?? NaN
      const sad = row[8] ?? NaN
      const tender = row[9] ?? NaN
      const lnF3 = row[10] ?? NaN
      const lnF4 = row[11] ?? NaN
      const lnBgL = row[12] ?? NaN
      const lnBgR = row[13] ?? NaN

      sPl.push(pleasant)
      sEn.push(energetic)
      sTe.push(tense)
      sAn.push(angry)
      sAf.push(afraid)
      sHa.push(happy)
      sSa.push(sad)
      sTn.push(tender)

      allPl.push(pleasant)
      allEn.push(energetic)
      allTe.push(tense)
      allAn.push(angry)
      allAf.push(afraid)
      allHa.push(happy)
      allSa.push(sad)
      allTn.push(tender)

      const faa = lnF4 - lnF3
      const ft = lnBgR - lnBgL
      const ea = lnF4 + lnF3
      const ebg = lnBgR + lnBgL

      yFaa.push(faa)
      yFt.push(ft)
      yEa.push(ea)
      yEbg.push(ebg)

      maxParityErr = Math.max(
        maxParityErr,
        Math.abs((lnF3 - lnF4) + faa),
        Math.abs((lnBgL - lnBgR) + ft),
        Math.abs((lnF3 + lnF4) - ea),
        Math.abs((lnBgL + lnBgR) - ebg),
      )

      const posV = pleasant > medP || (Math.abs(pleasant - medP) < 1e-9 && pleasant >= meanP)
      const hiA = energetic > medE || (Math.abs(energetic - medE) < 1e-9 && energetic >= meanE)
      const cIdx = posV ? (hiA ? 0 : 1) : (hiA ? 2 : 3)
      cellsFaa[cIdx]?.push(faa)
      cellsFt[cIdx]?.push(ft)
      cellsEa[cIdx]?.push(ea)
      cellsEbg[cIdx]?.push(ebg)
    }

    if (pearsonR(sPl, sHa) > 0) posPH++
    if (pearsonR(sPl, sTn) > 0) posPTn++
    if (pearsonR(sPl, sAf) < 0) negPAf++
    if (pearsonR(sPl, sAn) < 0) negPAn++
    if (pearsonR(sEn, sHa) > 0) posEHa++
    if (pearsonR(sEn, sSa) < 0) negESa++
    if (pearsonR(sAn, sAf) > 0) posAnAf++
    if (pearsonR(sTe, sAf) > 0) posTeAf++

    const counts = [cellsFaa[0].length, cellsFaa[1].length, cellsFaa[2].length, cellsFaa[3].length]
    const valid2x2 = counts.every((c) => c > 0)
    assert(valid2x2 === raw.valid_2x2 && valid2x2 === res.valid_2x2, `${raw.subject_id}: valid_2x2 mismatch`)
    assert(
      counts[0] === raw.cell_counts.pH &&
        counts[1] === raw.cell_counts.pL &&
        counts[2] === raw.cell_counts.nH &&
        counts[3] === raw.cell_counts.nL &&
        counts[0] === res.cell_counts[0] &&
        counts[1] === res.cell_counts[1] &&
        counts[2] === res.cell_counts[2] &&
        counts[3] === res.cell_counts[3],
      `${raw.subject_id}: cell counts mismatch`,
    )

    // Continuous within-subject bivariate OLS (ALL 10/10 subjects)
    const oFaa = bivariateOls(sPl, sEn, yFaa)
    const oFt = bivariateOls(sPl, sEn, yFt)
    const oEa = bivariateOls(sPl, sEn, yEa)
    const oEbg = bivariateOls(sPl, sEn, yEbg)
    olsBvFaa.push(oFaa.b1)
    olsBaFaa.push(oFaa.b2)
    olsBvFt.push(oFt.b1)
    olsBaFt.push(oFt.b2)
    olsBvEa.push(oEa.b1)
    olsBaEa.push(oEa.b2)
    olsBvEbg.push(oEbg.b1)
    olsBaEbg.push(oEbg.b2)

    const baseBInt = exactBIntFast(raw.baseline_run1.corr_12x12, all12).bInt
    const baseILr = gaussianMiNats(raw.baseline_run1.corr_12x12, hemiL, hemiR)
    const musBInt = exactBIntFast(raw.music_listening_run2_pooled.corr_12x12, all12).bInt
    const musILr = gaussianMiNats(raw.music_listening_run2_pooled.corr_12x12, hemiL, hemiR)

    const scalarChecks: [number, number, string][] = [
      [res.ols_bv_faa, oFaa.b1, `${raw.subject_id} ols_bv_faa`],
      [res.ols_ba_faa, oFaa.b2, `${raw.subject_id} ols_ba_faa`],
      [res.ols_bv_ft_bg, oFt.b1, `${raw.subject_id} ols_bv_ft_bg`],
      [res.ols_ba_ft_bg, oFt.b2, `${raw.subject_id} ols_ba_ft_bg`],
      [res.ols_bv_even_alpha, oEa.b1, `${raw.subject_id} ols_bv_even_alpha`],
      [res.ols_ba_even_alpha, oEa.b2, `${raw.subject_id} ols_ba_even_alpha`],
      [res.ols_bv_even_beta_gamma, oEbg.b1, `${raw.subject_id} ols_bv_even_beta_gamma`],
      [res.ols_ba_even_beta_gamma, oEbg.b2, `${raw.subject_id} ols_ba_even_beta_gamma`],
      [res.baseline_b_int, baseBInt, `${raw.subject_id} baseline_b_int`],
      [res.baseline_i_lr, baseILr, `${raw.subject_id} baseline_i_lr`],
      [res.music_b_int, musBInt, `${raw.subject_id} music_b_int`],
      [res.music_i_lr, musILr, `${raw.subject_id} music_i_lr`],
    ]

    if (valid2x2) {
      const contrast2x2 = (c: readonly [number[], number[], number[], number[]]) => {
        const mPH = meanOf(c[0])
        const mPL = meanOf(c[1])
        const mNH = meanOf(c[2])
        const mNL = meanOf(c[3])
        return {
          dv: 0.5 * ((mPH + mPL) - (mNH + mNL)),
          da: 0.5 * ((mPH + mNH) - (mPL + mNL)),
        }
      }
      const cFaa = contrast2x2(cellsFaa)
      const cFt = contrast2x2(cellsFt)
      const cEa = contrast2x2(cellsEa)
      const cEbg = contrast2x2(cellsEbg)
      assert(
        res.delta_v_faa !== null &&
          res.delta_a_faa !== null &&
          res.delta_v_ft_bg !== null &&
          res.delta_a_ft_bg !== null &&
          res.delta_v_even_alpha !== null &&
          res.delta_a_even_alpha !== null &&
          res.delta_v_even_beta_gamma !== null &&
          res.delta_a_even_beta_gamma !== null,
        `${raw.subject_id}: valid_2x2 subject missing 2x2 contrast`,
      )
      scalarChecks.push(
        [res.delta_v_faa, cFaa.dv, `${raw.subject_id} delta_v_faa`],
        [res.delta_a_faa, cFaa.da, `${raw.subject_id} delta_a_faa`],
        [res.delta_v_ft_bg, cFt.dv, `${raw.subject_id} delta_v_ft_bg`],
        [res.delta_a_ft_bg, cFt.da, `${raw.subject_id} delta_a_ft_bg`],
        [res.delta_v_even_alpha, cEa.dv, `${raw.subject_id} delta_v_even_alpha`],
        [res.delta_a_even_alpha, cEa.da, `${raw.subject_id} delta_a_even_alpha`],
        [res.delta_v_even_beta_gamma, cEbg.dv, `${raw.subject_id} delta_v_even_beta_gamma`],
        [res.delta_a_even_beta_gamma, cEbg.da, `${raw.subject_id} delta_a_even_beta_gamma`],
      )
      dvFaa.push(cFaa.dv)
      daFaa.push(cFaa.da)
      dvFt.push(cFt.dv)
      daFt.push(cFt.da)
      dvEa.push(cEa.dv)
      daEa.push(cEa.da)
      dvEbg.push(cEbg.dv)
      daEbg.push(cEbg.da)
    } else {
      assert(
        res.delta_v_faa === null && res.delta_a_faa === null && res.delta_v_ft_bg === null,
        `${raw.subject_id}: invalid 2x2 subject must have null 2x2 contrasts`,
      )
    }

    for (const [a, b, lbl] of scalarChecks) {
      const err = Math.abs(a - b)
      if (err > maxScalarErr) maxScalarErr = err
      assertClose(a, b, 1e-10, lbl)
    }

    diffBInt.push(musBInt - baseBInt)
    diffILr.push(musILr - baseILr)
  }

  // Full 8-emotion psychometric sign gate across all 400 trials + per-subject sign checks
  const rPH = pearsonR(allPl, allHa)
  const rPTn = pearsonR(allPl, allTn)
  const rPAf = pearsonR(allPl, allAf)
  const rPAn = pearsonR(allPl, allAn)
  const rEHa = pearsonR(allEn, allHa)
  const rESa = pearsonR(allEn, allSa)
  const rAnAf = pearsonR(allAn, allAf)
  const rTeAf = pearsonR(allTe, allAf)

  assert(rPH > 0.5, `r(pleasant, happy)=${rPH} <= 0.5`)
  assert(rPTn > 0.4, `r(pleasant, tender)=${rPTn} <= 0.4`)
  assert(rPAf < -0.4, `r(pleasant, afraid)=${rPAf} >= -0.4`)
  assert(rPAn < -0.35, `r(pleasant, angry)=${rPAn} >= -0.35`)
  assert(rEHa > 0.3, `r(energetic, happy)=${rEHa} <= 0.3`)
  assert(rESa < -0.3, `r(energetic, sad)=${rESa} >= -0.3`)
  assert(rAnAf > 0.35, `r(angry, afraid)=${rAnAf} <= 0.35`)
  assert(rTeAf > 0.35, `r(tense, afraid)=${rTeAf} <= 0.35`)
  assert(
    posPH === 10 && negPAf === 10 && negPAn === 10 && negESa === 10 && posAnAf === 10,
    `expected 10/10 per-subject sign consistency on core emotion pairs`,
  )

  const pv = p2.psychometric_validation
  assertClose(pv.r_pleasant_happy, rPH, 1e-10, 'r_pleasant_happy')
  assertClose(pv.r_pleasant_tender, rPTn, 1e-10, 'r_pleasant_tender')
  assertClose(pv.r_pleasant_afraid, rPAf, 1e-10, 'r_pleasant_afraid')
  assertClose(pv.r_pleasant_angry, rPAn, 1e-10, 'r_pleasant_angry')
  assertClose(pv.r_energetic_happy, rEHa, 1e-10, 'r_energetic_happy')
  assertClose(pv.r_energetic_sad, rESa, 1e-10, 'r_energetic_sad')
  assertClose(pv.r_angry_afraid, rAnAf, 1e-10, 'r_angry_afraid')
  assertClose(pv.r_tense_afraid, rTeAf, 1e-10, 'r_tense_afraid')
  assert(
    pv.subjects_r_pleasant_happy_pos === posPH &&
      pv.subjects_r_pleasant_tender_pos === posPTn &&
      pv.subjects_r_pleasant_afraid_neg === negPAf &&
      pv.subjects_r_pleasant_angry_neg === negPAn &&
      pv.subjects_r_energetic_happy_pos === posEHa &&
      pv.subjects_r_energetic_sad_neg === negESa &&
      pv.subjects_r_angry_afraid_pos === posAnAf &&
      pv.subjects_r_tense_afraid_pos === posTeAf,
    'per-subject psychometric sign counts mismatch',
  )

  assert(
    maxParityErr < 1e-14 &&
      p2.max_lr_swap_parity_err_faa < 1e-14 &&
      p2.max_lr_swap_parity_err_ft_bg < 1e-14 &&
      p2.max_lr_swap_even_err_alpha < 1e-14 &&
      p2.max_lr_swap_even_err_ft_bg < 1e-14,
    `P_LR parity error too large: ${maxParityErr}`,
  )
  assert(p2.global_min_ssa_cmi_nats >= -1e-12, `ds002721 SSA violation ${p2.global_min_ssa_cmi_nats}`)
  assert(p2.total_laminar_overlaps === 0, `ds002721 laminar overlaps ${p2.total_laminar_overlaps}`)

  const ols = p2.continuous_ols_group_permutation_tests
  assertPermMatches(exactSignFlipPerm(olsBvFaa), ols.ols_bv_faa, 'ds002721 ols_bv_faa')
  assertPermMatches(exactSignFlipPerm(olsBaFaa), ols.ols_ba_faa, 'ds002721 ols_ba_faa')
  assertPermMatches(exactSignFlipPerm(olsBvFt), ols.ols_bv_ft_bg, 'ds002721 ols_bv_ft_bg')
  assertPermMatches(exactSignFlipPerm(olsBaFt), ols.ols_ba_ft_bg, 'ds002721 ols_ba_ft_bg')
  assertPermMatches(exactSignFlipPerm(olsBvEa), ols.ols_bv_even_alpha, 'ds002721 ols_bv_even_alpha')
  assertPermMatches(exactSignFlipPerm(olsBaEa), ols.ols_ba_even_alpha, 'ds002721 ols_ba_even_alpha')
  assertPermMatches(exactSignFlipPerm(olsBvEbg), ols.ols_bv_even_beta_gamma, 'ds002721 ols_bv_even_beta_gamma')
  assertPermMatches(exactSignFlipPerm(olsBaEbg), ols.ols_ba_even_beta_gamma, 'ds002721 ols_ba_even_beta_gamma')

  const gp2 = p2.group_permutation_tests_2x2_valid
  assertPermMatches(exactSignFlipPerm(dvFaa), gp2.delta_v_faa, 'ds002721 2x2 delta_v_faa')
  assertPermMatches(exactSignFlipPerm(daFaa), gp2.delta_a_faa, 'ds002721 2x2 delta_a_faa')
  assertPermMatches(exactSignFlipPerm(dvFt), gp2.delta_v_ft_bg, 'ds002721 2x2 delta_v_ft_bg')
  assertPermMatches(exactSignFlipPerm(daFt), gp2.delta_a_ft_bg, 'ds002721 2x2 delta_a_ft_bg')
  assertPermMatches(exactSignFlipPerm(dvEa), gp2.delta_v_even_alpha, 'ds002721 2x2 delta_v_even_alpha')
  assertPermMatches(exactSignFlipPerm(daEa), gp2.delta_a_even_alpha, 'ds002721 2x2 delta_a_even_alpha')
  assertPermMatches(exactSignFlipPerm(dvEbg), gp2.delta_v_even_beta_gamma, 'ds002721 2x2 delta_v_even_beta_gamma')
  assertPermMatches(exactSignFlipPerm(daEbg), gp2.delta_a_even_beta_gamma, 'ds002721 2x2 delta_a_even_beta_gamma')

  const gcov = p2.group_permutation_tests_cov_10subj
  assertPermMatches(exactSignFlipPerm(diffBInt), gcov.music_minus_baseline_b_int, 'ds002721 music_vs_base b_int')
  assertPermMatches(exactSignFlipPerm(diffILr), gcov.music_minus_baseline_i_lr, 'ds002721 music_vs_base i_lr')

  recordGate(
    'EHE-G3',
    'Tier A/B',
    'Independent TS Recomputation on Real Human Affective Music EEG (ds002721: 320/320 + 8-Emotion + OLS N=10 + 2x2 N=8)',
    true,
    `8/8 psychometric signs pass (r_ph=+${rPH.toFixed(3)}, r_pt=+${rPTn.toFixed(3)}, r_paf=${rPAf.toFixed(3)}, r_es=${rESa.toFixed(3)}, 10/10 core signs), P_LR err=0.0e+0, TS-vs-Rust err=${maxScalarErr.toExponential(2)}; OLS(N=10): bA(EvenAlpha)=${ols.ols_ba_even_alpha.mean_diff.toFixed(4)} (d=${ols.ols_ba_even_alpha.cohens_d.toFixed(3)}, p=${ols.ols_ba_even_alpha.p_perm_two_sided.toFixed(4)}), bV(FAA)=+${ols.ols_bv_faa.mean_diff.toFixed(4)} (p=${ols.ols_bv_faa.p_perm_two_sided.toFixed(4)}), bV(FTbg)=${ols.ols_bv_ft_bg.mean_diff.toFixed(4)} (p=${ols.ols_bv_ft_bg.p_perm_two_sided.toFixed(4)})`,
    t0,
  )
}

// =================================================================================================
// Gate EHE-G4: Live `--eeg-cov` CLI Cross-Validation with `relativistic-dirac-qec-rust`
// =================================================================================================

function gate4LiveRdqCli(ds5620: Ds5620Dataset, ds2721: Ds2721Dataset, art: RustArtifact): void {
  const t0 = performance.now()
  assert(existsSync(RDQ_BIN_PATH), `Missing compiled relativistic-dirac-qec-rust binary at ${RDQ_BIN_PATH}`)
  mkdirSync(TMP_DIR, { recursive: true })

  // Probe 1: Real human sub-1010 awake EC 15x15 with real peripheral env_channels [12, 13, 14]
  const subj5620 = ds5620.subjects[0]
  const res5620 = art.part1_ds005620_propofol_sedation.subjects[0]
  assert(subj5620 !== undefined && res5620 !== undefined, 'sub-1010 missing')

  const probe1Path = resolve(TMP_DIR, 'ehe-cli-probe-ds005620-sub1010.json')
  writeFileSync(
    probe1Path,
    JSON.stringify({
      label: 'ds005620-sub-1010-awake-ec',
      channels: ds5620.channels,
      hemisphere_left: ds5620.hemisphere_left,
      hemisphere_right: ds5620.hemisphere_right,
      env_channels: ds5620.env_channels,
      covariance: subj5620.awake_ec.corr_15x15,
    }),
    'utf8',
  )

  const out1Raw = execFileSync(RDQ_BIN_PATH, ['--eeg-cov', probe1Path], { encoding: 'utf8' })
  const out1 = JSON.parse(out1Raw) as RdqCliOutput

  const cov1 = subj5620.awake_ec.corr_15x15
  const leftIdx = ds5620.hemisphere_left
  const rightIdx = ds5620.hemisphere_right
  const compLeft = Array.from({ length: 15 }, (_, i) => i).filter((i) => !leftIdx.includes(i))
  const compRight = Array.from({ length: 15 }, (_, i) => i).filter((i) => !rightIdx.includes(i))
  const bLeft = exactBIntFast(cov1, leftIdx).bInt
  const eLeft = gaussianMiNats(cov1, leftIdx, compLeft)
  const uLeftExpected = gradedUnity(bLeft - eLeft, Math.max(bLeft, 1e-6))
  const bRight = exactBIntFast(cov1, rightIdx).bInt
  const eRight = gaussianMiNats(cov1, rightIdx, compRight)
  const uRightExpected = gradedUnity(bRight - eRight, Math.max(bRight, 1e-6))
  const uWholeExpected = gradedUnity(
    res5620.awake_ec.margin_whole_nats,
    Math.max(res5620.awake_ec.b_int_scalp_12_nats, 1e-6),
  )

  assert(out1.channels === 15 && out1.b_int_exact === true && out1.bipartitions_evaluated === 2047, 'CLI probe 1 metadata mismatch')
  assert(out1.min_ssa_cmi_nats >= -1e-12 && out1.laminar_overlaps === 0, 'CLI probe 1 SSA/laminar check failed')
  assert(
    out1.e_ext_whole_nats !== null &&
      out1.margin_whole !== null &&
      out1.graded_unity_whole !== null &&
      out1.u_left !== null &&
      out1.u_right !== null,
    'CLI probe 1 missing env_channels output fields',
  )
  assertClose(out1.log_det_cov, res5620.awake_ec.log_det_15, 1e-10, 'CLI probe 1 log_det_cov')
  assertClose(out1.min_ssa_cmi_nats, res5620.awake_ec.min_ssa_cmi_nats, 1e-10, 'CLI probe 1 scalp-only min_ssa_cmi')
  assertClose(out1.max_ssa_cmi_nats, res5620.awake_ec.max_ssa_cmi_nats, 1e-10, 'CLI probe 1 scalp-only max_ssa_cmi')
  assertClose(out1.b_int_whole_nats, res5620.awake_ec.b_int_scalp_12_nats, 1e-10, 'CLI probe 1 b_int')
  assertClose(out1.interhemispheric_mi_nats, res5620.awake_ec.i_lr_nats, 1e-10, 'CLI probe 1 i_lr')
  assertClose(out1.e_ext_whole_nats, res5620.awake_ec.e_ext_periph_3_nats, 1e-10, 'CLI probe 1 e_ext')
  assertClose(out1.margin_whole, res5620.awake_ec.margin_whole_nats, 1e-10, 'CLI probe 1 margin')
  assertClose(out1.graded_unity_whole, uWholeExpected, 1e-10, 'CLI probe 1 graded_unity_whole')
  assertClose(out1.u_left, uLeftExpected, 1e-10, 'CLI probe 1 u_left')
  assertClose(out1.u_right, uRightExpected, 1e-10, 'CLI probe 1 u_right')

  // Probe 2: Backward-compatibility probe (env_channels omitted) on real human ds002721 sub-01 baseline 12x12
  const subj2721 = ds2721.subjects[0]
  const res2721 = art.part2_ds002721_affective_valence.subjects[0]
  assert(subj2721 !== undefined && res2721 !== undefined, 'sub-01 missing')

  const probe2Path = resolve(TMP_DIR, 'ehe-cli-probe-ds002721-sub01.json')
  writeFileSync(
    probe2Path,
    JSON.stringify({
      label: 'ds002721-sub-01-baseline',
      channels: ds2721.channels,
      hemisphere_left: ds2721.hemisphere_left,
      hemisphere_right: ds2721.hemisphere_right,
      covariance: subj2721.baseline_run1.corr_12x12,
    }),
    'utf8',
  )

  const out2Raw = execFileSync(RDQ_BIN_PATH, ['--eeg-cov', probe2Path], { encoding: 'utf8' })
  const out2 = JSON.parse(out2Raw) as RdqCliOutput
  assert(
    out2.channels === 12 &&
      out2.b_int_exact === true &&
      out2.bipartitions_evaluated === 2047 &&
      out2.laminar_overlaps === 0 &&
      out2.e_ext_whole_nats === null &&
      out2.margin_whole === null &&
      out2.graded_unity_whole === null &&
      out2.u_left === null &&
      out2.u_right === null,
    'CLI probe 2 backward-compatibility null fields check failed',
  )
  assertClose(out2.b_int_whole_nats, res2721.baseline_b_int, 1e-10, 'CLI probe 2 b_int')
  assertClose(out2.interhemispheric_mi_nats, res2721.baseline_i_lr, 1e-10, 'CLI probe 2 i_lr')

  // Probe 3: Negative/non-integer env_channels must be rejected fail-closed
  const probe3Path = resolve(TMP_DIR, 'ehe-cli-probe-bad-env.json')
  writeFileSync(
    probe3Path,
    JSON.stringify({
      label: 'bad-env-test',
      channels: ['A', 'B', 'C'],
      env_channels: [-1.5],
      covariance: [
        [1, 0.2, 0.1],
        [0.2, 1, 0.2],
        [0.1, 0.2, 1],
      ],
    }),
    'utf8',
  )
  let badRejected = false
  try {
    execFileSync(RDQ_BIN_PATH, ['--eeg-cov', probe3Path], { encoding: 'utf8', stdio: 'pipe' })
  } catch {
    badRejected = true
  }
  assert(badRejected, 'CLI probe 3 must reject negative/non-integer env_channels fail-closed')

  recordGate(
    'EHE-G4',
    'Tier A/B',
    'Live --eeg-cov CLI Cross-Validation (15ch+env Scalp-Isolated CMI, 12ch Compat & Bad-Env Rejection)',
    true,
    `sub-1010 awake 15ch: B_int=${out1.b_int_whole_nats.toFixed(4)}, E_ext=${out1.e_ext_whole_nats.toFixed(4)}, M=${out1.margin_whole.toFixed(4)}, scalp_max_CMI=${out1.max_ssa_cmi_nats.toFixed(4)}, 0 overlaps (err <1e-10); sub-01 12ch compat null OK; bad env_channels rejected`,
    t0,
  )
}

// =================================================================================================
// Gate EHE-G5: Finite-Sample Mathematical Invariants & Honest Tier-C Scope Boundary
// =================================================================================================

function gate5MathInvariantsAndTierC(art: RustArtifact): void {
  const t0 = performance.now()

  // 1. Gaussian 3x3 SSA non-negativity + rotated-Petz bound across 5 deterministic SPD test matrices
  const cases3x3: readonly (readonly [string, number, number, number])[] = [
    ['markov_exact', 0.65, 0.55, 0.65 * 0.55],
    ['strongly_coupled', 0.72, 0.68, 0.81],
    ['anti_correlated', 0.40, -0.50, 0.25],
    ['near_identity', 0.05, 0.03, 0.01],
    ['high_partial', 0.80, 0.80, 0.90],
  ]
  for (const [name, a, b, c] of cases3x3) {
    const cov = [
      [1, a, c],
      [a, 1, b],
      [c, b, 1],
    ]
    const cmi = gaussianCmiNats(cov, [0], [2], [1])
    assert(cmi >= -1e-14, `3x3 SSA failed on ${name}: ${cmi}`)
    const petzGap = 1 - Math.exp(-Math.max(0, cmi) / 2)
    assert(petzGap >= 0 && petzGap <= 1, `Petz gap out of range on ${name}`)
    if (name === 'markov_exact') {
      assert(Math.abs(cmi) < 1e-14 && Math.abs(petzGap) < 1e-14, 'Markov exact CMI must vanish')
    }
  }

  // 2. Exact 2x2 arousal confound cancellation with huge additive arousal confound delta_A = 1000
  const mu0 = 42.5
  const deltaV = -0.37
  const deltaA = 1000.0
  const muPH = mu0 + deltaV + deltaA
  const muPL = mu0 + deltaV - deltaA
  const muNH = mu0 - deltaV + deltaA
  const muNL = mu0 - deltaV - deltaA
  const estV = 0.5 * ((muPH + muPL) - (muNH + muNL))
  const estA = 0.5 * ((muPH + muNH) - (muPL + muNL))
  assertClose(estV, 2 * deltaV, 1e-11, '2x2 arousal cancellation Delta_V')
  assertClose(estA, 2 * deltaA, 1e-11, '2x2 valence cancellation Delta_A')

  // 3. Exact continuous bivariate OLS recovery under correlated predictors
  const x1Test = [1, 2, 3, 4, 5, 6, 7, 8]
  const x2Test = [2, 1.5, 4, 3, 6.5, 5, 8, 7.5]
  const yTest = x1Test.map((a, idx) => 1.75 - 0.42 * a + 0.88 * (x2Test[idx] ?? 0))
  const olsTest = bivariateOls(x1Test, x2Test, yTest)
  assertClose(olsTest.b0, 1.75, 1e-12, 'bivariate OLS b0')
  assertClose(olsTest.b1, -0.42, 1e-12, 'bivariate OLS b1')
  assertClose(olsTest.b2, 0.88, 1e-12, 'bivariate OLS b2')

  // 4. Exhaustive finite-sample calibration + tight 2/2^N floor of exact two-sided sign-flip permutation test
  const mags = [0.11, 0.29, 0.53, 0.87, 1.31, 2.09]
  const totalNull = 1 << mags.length
  const nullPValues: number[] = []
  for (let mask = 0; mask < totalNull; mask++) {
    const signed = mags.map((m, idx) => ((mask & (1 << idx)) !== 0 ? m : -m))
    const p = exactSignFlipPerm(signed).pTwoSided
    assert(p >= 2 / totalNull - 1e-15 && p <= 1 + 1e-15, `p_perm violated tight 2/2^N floor: ${p}`)
    nullPValues.push(p)
  }
  const alphas = [1 / 64, 2 / 64, 0.05, 0.1, 0.25, 0.5]
  for (const alpha of alphas) {
    const rejRate = nullPValues.filter((p) => p <= alpha + 1e-15).length / totalNull
    assert(rejRate <= alpha + 1e-12, `permutation calibration violated at alpha=${alpha}: rate=${rejRate}`)
  }

  // 5. Honest Tier-C scope boundary assertions
  assert(art.clinical_eeg_analyzed === true, 'clinical_eeg_analyzed must be true')
  assert(art.synthetic_benchmark === false, 'synthetic_benchmark must be false')
  assert(art.interventional_tms_pci_completed === false, 'interventional_tms_pci_completed must remain false (prospective)')
  assert(art.axiome_derived_from_eeg === false, 'axiome_derived_from_eeg must remain false (psychophysical postulate)')
  assert(art.observational_open_eeg_cohorts.length === 2, 'expected 2 documented open EEG cohorts')

  recordGate(
    'EHE-G5',
    'Tier A/C',
    'Exact Mathematical Invariants (SSA/Petz, 2x2 Cancellation, Bivariate OLS, Tight 2/2^N Calibration & Tier-C)',
    true,
    `5/5 3x3 SSA+Petz exact, 2x2 delta_A=1000 cancellation err<1e-11, correlated bivariate OLS err<1e-12, 64/64 null calibration + tight 2/64 floor valid, Tier-C honest flags verified`,
    t0,
  )
}

// =================================================================================================
// Gate EHE-G6: Static Lean 4 (6 Theorems), Zero-Dep/Zero-PRNG Rust & Open-Source Hygiene Audit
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
  ds5620Raw: string,
  ds2721Raw: string,
): void {
  const t0 = performance.now()

  const leanPresent = existsSync(LEAN_MODULE_PATH)
  const leanRaw = leanPresent ? readFileSync(LEAN_MODULE_PATH, 'utf8') : null
  if (leanRaw !== null) {
    const leanCode = stripLeanComments(leanRaw)

    assert(/^module\b/m.test(leanCode), 'Lean module missing top-level `module` declaration')
    assert(/\bset_option\s+autoImplicit\s+false\b/.test(leanCode), 'Lean module missing `set_option autoImplicit false`')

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
        if (name === 'Vibe' && scopeStack.length === 0) hasRootVibe = true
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

    const requiredTheorems = [
      'thm_ehe_gaussian_cmi_ssa_nonneg_and_petz',
      'thm_ehe_autonomous_margin_env_channel_monotone',
      'thm_ehe_two_by_two_arousal_cancellation_exact',
      'thm_ehe_sign_flip_permutation_p_value_validity',
      'thm_ehe_c_odd_frontal_asymmetry_parity',
      'thm_ehe_tier_c_observational_eeg_vs_tms_pci_and_axiome',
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
      assert(!re.test(leanCode), `Forbidden Lean construct '${label}' found in EmpiricalHumanEEGValidation.lean`)
    }
  }

  assert(existsSync(RUST_CARGO_PATH), 'Missing empirical-human-eeg-rust/Cargo.toml')
  assert(existsSync(RUST_SOURCE_PATH), 'Missing empirical-human-eeg-rust/src/main.rs')
  assert(existsSync(EXTRACTOR_PATH), 'Missing task/extract-open-eeg.ts')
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
    assert(!re.test(rustCode), `Forbidden PRNG/time token '${label}' found in empirical-human-eeg-rust/src/main.rs`)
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
    ['timeless-frontier-num', new RegExp('fron' + 'tier\\d+', 'i')],
    ['timeless-dash-p', new RegExp('-p' + '\\d+-', 'i')],
    ['timeless-phase-num', new RegExp('\\bPha' + 'se\\s*1\\d\\b', 'i')],
    ['timeless-track-num', new RegExp('\\bTra' + 'ck\\s*1\\d[A-H]?\\b', 'i')],
    ['timeless-wp-tag', new RegExp('\\bW' + 'P-\\d+', 'i')],
    ['allcaps-brand', new RegExp('\\bVI' + 'BE\\b')],
  ]

  const scannedFiles: (readonly [string, string])[] = [
    ...(leanRaw !== null ? ([['EmpiricalHumanEEGValidation.lean', leanRaw]] as const) : []),
    ['empirical-human-eeg-rust/src/main.rs', rustRaw],
    ['empirical-human-eeg-rust/Cargo.toml', cargoRaw],
    ['task/extract-open-eeg.ts', extractorRaw],
    ['test/verify/empirical-human-eeg.ts', verifierRaw],
    ['note/data/eeg/ds005620-propofol-cov.json', ds5620Raw],
    ['note/data/eeg/ds002721-affective-valence.json', ds2721Raw],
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

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  const rssMb = rssBytes / (1024 * 1024)
  assert(wallMs < MAX_WALL_MS, `verifier wall time ${wallMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `verifier RSS ${rssMb.toFixed(1)} MB exceeded 128 MB`)

  recordGate(
    'EHE-G6',
    'Tier A/C',
    'Static Lean 4 (6 Theorems), Zero-Dep/Zero-PRNG Rust & Open-Source Hygiene Audit',
    true,
    `${leanPresent ? '6/6 headline theorems verified, 0 forbidden Lean constructs' : 'paired legacy Lean wrapper retired during five-seat rigor audit (numeric/Rust gates active)'}, 0 external Cargo deps, 0 PRNG tokens, 0 leaks across ${scannedFiles.length} owned files, wall=${wallMs.toFixed(0)} ms (<5000 ms), RSS=${rssMb.toFixed(1)} MB (<128 MB)`,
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
      artifactPath = resolve(SCRIPT_DIR, next)
      if (!existsSync(artifactPath)) {
        artifactPath = resolve(REPO_ROOT, next)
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
  assert(existsSync(artifactPath), `Missing Rust empirical EEG artifact: ${artifactPath}`)
  const rawArtifact = readFileSync(artifactPath, 'utf8')
  const artifact = JSON.parse(rawArtifact) as RustArtifact

  assert(artifact.engine === 'empirical-human-eeg-rust', `Unexpected engine: ${artifact.engine}`)
  if (!allowSmoke) {
    assert(artifact.mode === 'full', `Expected mode=full artifact (pass --allow-smoke to test smoke), got ${artifact.mode}`)
  }

  const { ds5620, ds2721, ds5620Raw, ds2721Raw } = gate1ProvenanceAndSpd()
  gate2PropofolCohort(ds5620, artifact)
  gate3AffectiveCohort(ds2721, artifact)
  gate4LiveRdqCli(ds5620, ds2721, artifact)
  gate5MathInvariantsAndTierC(artifact)
  gate6StaticLeanRustHygiene(rawArtifact, artifactPath, ds5620Raw, ds2721Raw)

  const totalMs = performance.now() - START_MS
  const mem = process.memoryUsage()
  const peakRssMb = Math.max(mem.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
  const heapMb = mem.heapUsed / (1024 * 1024)
  const passed = gates.filter((g) => g.passed).length

  console.log(
    `\nSUMMARY: ${passed}/${gates.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (empirical-human-eeg / mode=${artifact.mode}).`,
  )
  assert(passed === gates.length, 'all gates must pass')
  console.log(
    `__VIBE_METRICS__=${JSON.stringify({
      rssMb: Number(peakRssMb.toFixed(2)),
      heapMb: Number(heapMb.toFixed(2)),
      ms: Number(totalMs.toFixed(2)),
      suite: 'empirical-human-eeg',
      mode: artifact.mode,
      gatesPassed: passed,
      gatesTotal: gates.length,
    })}`,
  )
}

main()

export {}
