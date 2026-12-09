/**
 * Standalone Fail-Closed Verifier: Real Human EEG Unity-Boundary Audit
 *
 * Directly audits all 38 real human subjects (211 real covariance/correlation matrices) across
 * OpenNeuro ds005620 (N = 19 propofol sedation, raw vs CAR), OpenNeuro ds004541 (N = 7 clinical
 * surgical anesthesia, baseline/loc/roc), and PhysioNet sleep-edfx-1.0.0 (N = 12 within-subject
 * sleep, wake/nrem_n3/rem).
 *
 * Strictly deterministic (zero Math.random, zero external deps beyond Node built-ins), strict TS,
 * fast (< 5 s, < 256 MB RSS), supports full mode and --allow-smoke.
 *
 * Gates:
 *   RHEG-1: SHA-256 cryptographic dataset pins and zero-ridge strictly PD Cholesky across all 211
 *           real human matrices, plus exact < 1e-12 correlation-vs-covariance scale invariance.
 *   RHEG-2: Cohort 1 (OpenNeuro ds005620, N = 19) raw & CAR exact per-subject and group Wilcoxon +
 *           100-shuffle TS<->Rust parity (< 1e-9), plus candid volume-conduction documentation.
 *   RHEG-3: Cohort 2 (OpenNeuro ds004541, N = 7) raw, CAR, and good_tsv_primary Page's L +
 *           Wilcoxon + 100-shuffle TS<->Rust parity (< 1e-9).
 *   RHEG-4: Cohort 3 (PhysioNet sleep-edfx-1.0.0, N = 12) 6x6 cortical envelope, archived Fourier
 *           & time-reversed surrogate separation (12/12 subjects), 4x4 peripheral sign-reversal,
 *           reference lzc_mean trend, and 100-shuffle TS<->Rust parity (< 1e-9).
 *   RHEG-5: Cross-cohort structural invariants (0 laminar crossings vs > 0 without E_ext, SSA CMI,
 *           Wiener/Petz F_root >= exp(-I/2)), volume-conduction mixing table, dossier verbatim
 *           sync, and Lean 4.35.0 static hygiene audit (5 public thm_rheg_* theorems).
 *   RHEG-6: Ten live perturbed-computation negative-control mutants (M1..M10, 10/10 killed via
 *           code/verify/mutant.ts) and wall-time / RSS budgets.
 */

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  choleskyLower,
  evalVolumeConductionModel,
  pageLK3,
  PIN_DS004541_SHA256,
  PIN_DS005620_SHA256,
  PIN_SLEEP_EDFX_SHA256,
  runRealHumanEegAuditTS,
  utToCorrMatrix,
  type PageLResult,
  type WilcoxonResult,
} from '../../code/physics/real-human-eeg-unity-boundary-audit'
import {
  assertMutantRejected,
  assertNumericMutantRejected,
  runMutantSuite,
  type MutantCase,
} from '../../code/verify/mutant'

const HERE = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(HERE, '../..')
const ALLOW_SMOKE = process.argv.includes('--allow-smoke')
const T0_GLOBAL = performance.now()
const MAX_WALL_SEC = 5.0
const MAX_RSS_MB = 256.0
const PARITY_TOL = 1e-9

const RUST_JSON_PATH = resolve(
  REPO_ROOT,
  ALLOW_SMOKE
    ? 'code/compute/physics/real-human-eeg-unity-rust/results-smoke.json'
    : 'code/compute/physics/real-human-eeg-unity-rust/results-full.json',
)
const LEAN_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/RealHumanEEGUnityBoundaryAudit.lean')
const DOSSIER_PATH = resolve(REPO_ROOT, 'note/real-human-eeg-unity-boundary-audit.md')

let passes = 0
let fails = 0

function assert(cond: boolean, label: string, detail?: string): void {
  if (cond) {
    passes++
  } else {
    fails++
    console.error(`  [FAIL] ${label}${detail ? ` :: ${detail}` : ''}`)
  }
}

function assertClose(a: number, b: number, tol: number, label: string): void {
  const diff = Math.abs(a - b)
  assert(
    Number.isFinite(a) && Number.isFinite(b) && diff <= tol,
    label,
    `ts=${a}, rust=${b}, diff=${diff} > tol=${tol}`,
  )
}

function section(title: string): void {
  console.log(`\n=== ${title} ===`)
}

interface RustWilcoxon {
  readonly n_nonzero: number
  readonly w_plus: number
  readonly w_minus: number
  readonly null_mean: number
  readonly null_std: number
  readonly z_score: number
  readonly p_exact_greater: number
  readonly p_exact_less: number
  readonly p_exact_two_sided: number
}

interface RustPageL {
  readonly n_subjects: number
  readonly n_tied_subjects: number
  readonly l_stat: number
  readonly null_mean: number
  readonly null_var: number
  readonly null_std: number
  readonly z_score: number
  readonly p_exact_greater: number
  readonly p_exact_less: number
  readonly p_norm_greater: number
}

interface RustDs5620State {
  readonly min_cholesky_diag: number
  readonly min_cmi_ssa: number
  readonly b_int_12: number
  readonly e_ext_12: number
  readonly raw_margin_12: number
  readonly u_whole_12: number
  readonly i_left_right: number
  readonly wiener_cmi: number
  readonly wiener_f_root: number
  readonly petz_exp_bound: number
  readonly laminar_core_auto_count: number
  readonly laminar_core_crossings: number
  readonly laminar_core_nopen_crossings: number
  readonly corr_vs_cov_max_diff: number
}

interface RustDs5620Montage {
  readonly montage: string
  readonly mean_awake_b_int: number
  readonly mean_propofol_b_int: number
  readonly drop_count_b_int: number
  readonly mean_awake_e_ext: number
  readonly mean_propofol_e_ext: number
  readonly mean_awake_margin: number
  readonly mean_propofol_margin: number
  readonly drop_count_margin: number
  readonly mean_awake_u_whole: number
  readonly mean_propofol_u_whole: number
  readonly positive_u_awake_count: number
  readonly positive_u_propofol_count: number
  readonly mean_awake_i_lr: number
  readonly mean_propofol_i_lr: number
  readonly drop_count_i_lr: number
  readonly mean_awake_wiener_f_root: number
  readonly mean_propofol_wiener_f_root: number
  readonly wilcoxon_b_int: RustWilcoxon
  readonly wilcoxon_e_ext: RustWilcoxon
  readonly wilcoxon_margin: RustWilcoxon
  readonly wilcoxon_i_lr: RustWilcoxon
  readonly shuffles: {
    readonly n_shuffles: number
    readonly obs_group_mean_i_lr: number
    readonly shuf_mean_i_lr: number
    readonly shuf_p95_i_lr: number
    readonly p_value_i_lr_ge: number
    readonly obs_group_mean_e_ext: number
    readonly shuf_mean_e_ext: number
    readonly p_value_e_ext_le: number
    readonly obs_group_mean_margin_8ch: number
    readonly shuf_mean_margin_8ch: number
    readonly p_value_margin_8ch_ge: number
    readonly obs_meanmat_12ch_b_int: number
    readonly shuf_meanmat_12ch_b_int_mean: number
    readonly obs_meanmat_12ch_margin: number
    readonly shuf_meanmat_12ch_margin_mean: number
  }
  readonly subjects: readonly {
    readonly subject_id: string
    readonly has_emg: boolean
    readonly channel_count: number
    readonly awake: RustDs5620State
    readonly propofol: RustDs5620State
  }[]
}

interface RustDs4541State {
  readonly min_cholesky_diag: number
  readonly min_cmi_ssa: number
  readonly b_int_12: number
  readonly i_left_right: number
  readonly cmi_lr_given_mid: number
  readonly wiener_f_root: number
  readonly petz_exp_bound: number
  readonly laminar_core_auto_count: number
  readonly laminar_core_crossings: number
  readonly laminar_core_nopen_crossings: number
}

interface RustDs4541Montage {
  readonly montage: string
  readonly mean_baseline_b_int: number
  readonly mean_loc_b_int: number
  readonly mean_roc_b_int: number
  readonly loc_lt_baseline_b_int_count: number
  readonly mean_baseline_i_lr: number
  readonly mean_loc_i_lr: number
  readonly mean_roc_i_lr: number
  readonly mean_baseline_cmi_lr_mid: number
  readonly mean_loc_cmi_lr_mid: number
  readonly mean_roc_cmi_lr_mid: number
  readonly page_b_int: RustPageL
  readonly wilcoxon_b_int_base_minus_loc: RustWilcoxon
  readonly page_i_lr: RustPageL
  readonly page_cmi_lr_mid: RustPageL
  readonly shuffles: {
    readonly n_shuffles: number
    readonly obs_group_mean_i_lr: number
    readonly shuf_mean_i_lr: number
    readonly shuf_p95_i_lr: number
    readonly p_value_i_lr_ge: number
    readonly obs_group_mean_b_int_8ch: number
    readonly shuf_mean_b_int_8ch: number
    readonly obs_meanmat_i_lr: number
    readonly shuf_meanmat_i_lr_mean: number
    readonly shuf_meanmat_i_lr_std: number
    readonly obs_meanmat_core8_b_int: number
    readonly shuf_meanmat_core8_b_int_mean: number
    readonly shuf_meanmat_core8_b_int_std: number
    readonly obs_meanmat_core8_e_ext: number
    readonly shuf_meanmat_core8_e_ext_mean: number
    readonly obs_meanmat_core8_margin: number
    readonly shuf_meanmat_core8_margin_mean: number
    readonly shuf_meanmat_core8_margin_std: number
  }
  readonly subjects: readonly {
    readonly subject_id: string
    readonly baseline: RustDs4541State
    readonly loc: RustDs4541State
    readonly roc: RustDs4541State
  }[]
}

interface RustSleepState {
  readonly min_cholesky_diag_6x6: number
  readonly min_cmi_ssa_6x6: number
  readonly b_int_6x6: number
  readonly i_fpz_pz_6x6: number
  readonly wiener_cmi_6x6: number
  readonly wiener_f_root_6x6: number
  readonly petz_exp_bound_6x6: number
  readonly laminar_6x6_auto_count: number
  readonly laminar_6x6_crossings: number
  readonly laminar_6x6_nopen_crossings: number
  readonly surr_fourier_bint_6x6: number
  readonly surr_time_rev_bint_6x6: number
  readonly min_cholesky_diag_4x4: number
  readonly b_int_4x4: number
  readonly e_ext_4x4: number
  readonly raw_margin_4x4: number
  readonly u_whole_4x4: number
  readonly wiener_cmi_4x4: number
  readonly wiener_f_root_4x4: number
  readonly petz_exp_bound_4x4: number
  readonly lzc_mean: number
}

interface RustResultsJson {
  readonly schema: string
  readonly mode: string
  readonly n_shuffles: number
  readonly input_sha256: {
    readonly ds005620: string
    readonly ds004541: string
    readonly sleep_edfx: string
    readonly all_pins_verified: boolean
  }
  readonly cohort1_ds005620: {
    readonly dataset_id: string
    readonly subject_count: number
    readonly emg_subject_count: number
    readonly raw: RustDs5620Montage
    readonly car: RustDs5620Montage
  }
  readonly cohort2_ds004541: {
    readonly dataset_id: string
    readonly subject_count: number
    readonly raw: RustDs4541Montage
    readonly car: RustDs4541Montage
    readonly good_tsv_primary: {
      readonly page_i_lr: RustPageL
      readonly page_h_eig_norm: RustPageL
      readonly page_lzc_norm: RustPageL
      readonly wilcoxon_h_eig_base_minus_loc: RustWilcoxon
      readonly wilcoxon_lzc_base_minus_loc: RustWilcoxon
      readonly subjects: readonly {
        readonly subject_id: string
        readonly channel_count: number
        readonly baseline_i_lr: number
        readonly loc_i_lr: number
        readonly roc_i_lr: number
        readonly baseline_h_eig_norm: number
        readonly loc_h_eig_norm: number
        readonly roc_h_eig_norm: number
        readonly baseline_lzc_norm: number
        readonly loc_lzc_norm: number
        readonly roc_lzc_norm: number
      }[]
    }
  }
  readonly cohort3_sleep_edfx: {
    readonly dataset_id: string
    readonly subject_count: number
    readonly mean_6x6_b_int_wake: number
    readonly mean_6x6_b_int_nrem: number
    readonly mean_6x6_b_int_rem: number
    readonly mean_6x6_surr_fourier_wake: number
    readonly mean_6x6_surr_time_rev_wake: number
    readonly mean_6x6_surr_fourier_nrem: number
    readonly mean_6x6_surr_fourier_rem: number
    readonly page_6x6_b_int: RustPageL
    readonly wilcoxon_6x6_b_int_wake_minus_nrem: RustWilcoxon
    readonly wilcoxon_6x6_wake_vs_fourier: RustWilcoxon
    readonly wilcoxon_6x6_wake_vs_time_rev: RustWilcoxon
    readonly wilcoxon_6x6_nrem_vs_fourier: RustWilcoxon
    readonly wilcoxon_6x6_rem_vs_fourier: RustWilcoxon
    readonly page_6x6_i_fpz_pz: RustPageL
    readonly mean_4x4_b_int_wake: number
    readonly mean_4x4_b_int_nrem: number
    readonly mean_4x4_b_int_rem: number
    readonly mean_4x4_e_ext_wake: number
    readonly mean_4x4_e_ext_nrem: number
    readonly mean_4x4_e_ext_rem: number
    readonly mean_4x4_margin_wake: number
    readonly mean_4x4_margin_nrem: number
    readonly mean_4x4_margin_rem: number
    readonly mean_4x4_u_whole_wake: number
    readonly mean_4x4_u_whole_nrem: number
    readonly mean_4x4_u_whole_rem: number
    readonly page_4x4_b_int: RustPageL
    readonly page_4x4_margin: RustPageL
    readonly page_4x4_u_whole: RustPageL
    readonly wilcoxon_4x4_u_whole_wake_minus_nrem: RustWilcoxon
    readonly mean_lzc_wake: number
    readonly mean_lzc_nrem: number
    readonly mean_lzc_rem: number
    readonly page_lzc_mean: RustPageL
    readonly shuffles: {
      readonly n_shuffles: number
      readonly obs_wake_6x6_i_fpz_pz: number
      readonly shuf_wake_6x6_i_fpz_pz_mean: number
      readonly shuf_wake_6x6_i_fpz_pz_p95: number
      readonly p_value_6x6_i_fpz_pz_ge: number
      readonly obs_wake_4x4_u_whole: number
      readonly shuf_wake_4x4_u_whole_mean: number
      readonly obs_nrem_4x4_u_whole: number
      readonly shuf_nrem_4x4_u_whole_mean: number
      readonly p_value_nrem_4x4_u_whole_ge: number
    }
    readonly subjects: readonly {
      readonly subject_id: string
      readonly wake: RustSleepState
      readonly nrem_n3: RustSleepState
      readonly rem: RustSleepState
    }[]
  }
  readonly volume_conduction_model: readonly {
    readonly alpha: number
    readonly rho: number
    readonly one_minus_rho_sq: number
    readonly analytic_ratio_sq: number
    readonly mi_nats: number
  }[]
  readonly structural_invariants: {
    readonly total_real_human_subjects: number
    readonly total_real_matrices_audited: number
    readonly cholesky_pd_matrices_checked: number
    readonly wiener_petz_matrices_checked: number
    readonly ssa_cmi_matrices_checked: number
    readonly laminar_matrices_checked: number
    readonly corr_vs_cov_matrices_checked: number
    readonly global_min_cholesky_diag: number
    readonly global_min_cmi_ssa: number
    readonly global_min_wiener_petz_gap: number
    readonly global_max_wiener_f_root: number
    readonly total_laminar_crossings: number
    readonly total_nopen_crossings: number
    readonly max_corr_vs_cov_scale_err: number
  }
  readonly epistemic_boundaries: {
    readonly real_human_eeg_ingested: boolean
    readonly volume_conduction_scalp_confound_demonstrated: boolean
    readonly prospective_intracranial_ecog_ds004370_ingested: boolean
    readonly prospective_affective_seeg_exp34_ingested: boolean
    readonly prospective_clinical_callosotomy_tmseeg_exp35_ingested: boolean
  }
}

function checkWilcoxonParity(tsW: WilcoxonResult, rsW: RustWilcoxon, label: string): void {
  assert(tsW.nNonzero === rsW.n_nonzero, `${label} n_nonzero parity`)
  assertClose(tsW.wPlus, rsW.w_plus, PARITY_TOL, `${label} w_plus parity`)
  assertClose(tsW.wMinus, rsW.w_minus, PARITY_TOL, `${label} w_minus parity`)
  assertClose(tsW.zScore, rsW.z_score, PARITY_TOL, `${label} z_score parity`)
  assertClose(tsW.pExactGreater, rsW.p_exact_greater, PARITY_TOL, `${label} p_exact_greater parity`)
  assertClose(tsW.pExactLess, rsW.p_exact_less, PARITY_TOL, `${label} p_exact_less parity`)
  assertClose(tsW.pExactTwoSided, rsW.p_exact_two_sided, PARITY_TOL, `${label} p_exact_two_sided parity`)
}

function checkPageParity(tsP: PageLResult, rsP: RustPageL, label: string): void {
  assert(tsP.nSubjects === rsP.n_subjects, `${label} n_subjects parity`)
  assert(tsP.nTiedSubjects === rsP.n_tied_subjects, `${label} n_tied_subjects parity`)
  assertClose(tsP.lStat, rsP.l_stat, PARITY_TOL, `${label} l_stat parity`)
  assertClose(tsP.nullMean, rsP.null_mean, PARITY_TOL, `${label} null_mean parity`)
  assertClose(tsP.nullVar, rsP.null_var, PARITY_TOL, `${label} null_var parity`)
  assertClose(tsP.nullStd, rsP.null_std, PARITY_TOL, `${label} null_std parity`)
  assertClose(tsP.zScore, rsP.z_score, PARITY_TOL, `${label} z_score parity`)
  assertClose(tsP.pExactGreater, rsP.p_exact_greater, PARITY_TOL, `${label} p_exact_greater parity`)
  assertClose(tsP.pExactLess, rsP.p_exact_less, PARITY_TOL, `${label} p_exact_less parity`)
}

async function main(): Promise<void> {
  assert(existsSync(RUST_JSON_PATH), `Rust artifact exists (${ALLOW_SMOKE ? 'smoke' : 'full'})`)
  const rust = JSON.parse(readFileSync(RUST_JSON_PATH, 'utf8')) as RustResultsJson
  const ts = runRealHumanEegAuditTS(ALLOW_SMOKE)

  // =========================================================================
  // GATE RHEG-1: Cryptographic Pins & Global Structural Validity
  // =========================================================================
  section('RHEG-1: SHA-256 Pins, PD Cholesky, and Scale Invariance')
  assert(rust.schema === 'vibe-real-human-eeg-unity-boundary-audit-v1', 'Rust JSON schema matches')
  assert(rust.mode === (ALLOW_SMOKE ? 'smoke' : 'full'), `Rust mode matches (${rust.mode})`)
  assert(rust.n_shuffles === (ALLOW_SMOKE ? 20 : 100), `Shuffle count matches (${rust.n_shuffles})`)
  assert(
    ts.shaDs005620 === PIN_DS005620_SHA256 && rust.input_sha256.ds005620 === PIN_DS005620_SHA256,
    'ds005620 SHA-256 pin matches in TS and Rust',
  )
  assert(
    ts.shaDs004541 === PIN_DS004541_SHA256 && rust.input_sha256.ds004541 === PIN_DS004541_SHA256,
    'ds004541 SHA-256 pin matches in TS and Rust',
  )
  assert(
    ts.shaSleepEdfx === PIN_SLEEP_EDFX_SHA256 &&
      rust.input_sha256.sleep_edfx === PIN_SLEEP_EDFX_SHA256,
    'sleep-edfx SHA-256 pin matches in TS and Rust',
  )
  assert(ts.allPinsVerified && rust.input_sha256.all_pins_verified, 'All dataset pins verified')
  assert(
    ts.choleskyPdMatricesChecked === 211 &&
      rust.structural_invariants.cholesky_pd_matrices_checked === 211 &&
      ts.wienerPetzMatricesChecked === 190 &&
      rust.structural_invariants.wiener_petz_matrices_checked === 190 &&
      ts.ssaCmiMatricesChecked === 154 &&
      rust.structural_invariants.ssa_cmi_matrices_checked === 154 &&
      ts.laminarMatricesChecked === 154 &&
      rust.structural_invariants.laminar_matrices_checked === 154 &&
      ts.corrVsCovMatricesChecked === 76 &&
      rust.structural_invariants.corr_vs_cov_matrices_checked === 76,
    'Exact per-invariant matrix denominators match in TS and Rust (211 Cholesky, 190 Wiener/Petz, 154 SSA/laminar, 76 corr-vs-cov)',
  )
  assert(
    ts.globalMinCholeskyDiag > 0.01,
    `All 211/211 matrices satisfy zero-ridge Cholesky min diag > 0.01 (${ts.globalMinCholeskyDiag.toFixed(6)})`,
  )
  assert(
    ts.globalMinCmiSsa >= 0,
    `All 154/154 >= 6-ch fixed-montage matrices satisfy SSA CMI >= 0 (${ts.globalMinCmiSsa.toExponential(3)})`,
  )
  assert(
    ts.globalMinWienerPetzGap >= 0 && ts.globalMaxWienerFRoot <= 1 + 1e-12,
    `All 190/190 fixed-montage matrices satisfy exp(-I/2) <= F_root <= 1 (min gap=${ts.globalMinWienerPetzGap.toExponential(3)})`,
  )
  assert(
    ts.maxCorrVsCovScaleErr > 0 &&
      ts.maxCorrVsCovScaleErr < 1e-12 &&
      rust.structural_invariants.max_corr_vs_cov_scale_err > 0,
    `All 76/76 ds005620 matrices preserve nonzero corr-vs-cov MI scale err < 1e-12 (${ts.maxCorrVsCovScaleErr.toExponential(3)})`,
  )
  assertClose(
    ts.maxCorrVsCovScaleErr,
    rust.structural_invariants.max_corr_vs_cov_scale_err,
    1e-14,
    'max_corr_vs_cov_scale_err scientific-notation JSON parity',
  )

  // =========================================================================
  // GATE RHEG-2: Cohort 1 OpenNeuro ds005620 (N = 19, Raw vs CAR)
  // =========================================================================
  section('RHEG-2: Cohort 1 OpenNeuro ds005620 (N = 19, Raw & CAR Parity)')
  assert(ts.ds005620Raw.subjects.length === 19 && rust.cohort1_ds005620.subject_count === 19, 'ds005620 has 19 subjects')
  for (const [label, tsM, rsM] of [
    ['ds005620_raw', ts.ds005620Raw, rust.cohort1_ds005620.raw],
    ['ds005620_car', ts.ds005620Car, rust.cohort1_ds005620.car],
  ] as const) {
    assertClose(tsM.meanAwakeBInt, rsM.mean_awake_b_int, PARITY_TOL, `${label} mean_awake_b_int`)
    assertClose(tsM.meanPropofolBInt, rsM.mean_propofol_b_int, PARITY_TOL, `${label} mean_propofol_b_int`)
    assertClose(tsM.meanAwakeEExt, rsM.mean_awake_e_ext, PARITY_TOL, `${label} mean_awake_e_ext`)
    assertClose(tsM.meanPropofolEExt, rsM.mean_propofol_e_ext, PARITY_TOL, `${label} mean_propofol_e_ext`)
    assertClose(tsM.meanAwakeMargin, rsM.mean_awake_margin, PARITY_TOL, `${label} mean_awake_margin`)
    assertClose(tsM.meanPropofolMargin, rsM.mean_propofol_margin, PARITY_TOL, `${label} mean_propofol_margin`)
    assertClose(tsM.meanAwakeUWhole, rsM.mean_awake_u_whole, PARITY_TOL, `${label} mean_awake_u_whole`)
    assertClose(tsM.meanPropofolUWhole, rsM.mean_propofol_u_whole, PARITY_TOL, `${label} mean_propofol_u_whole`)
    assertClose(tsM.meanAwakeILr, rsM.mean_awake_i_lr, PARITY_TOL, `${label} mean_awake_i_lr`)
    assertClose(tsM.meanPropofolILr, rsM.mean_propofol_i_lr, PARITY_TOL, `${label} mean_propofol_i_lr`)
    assert(tsM.dropCountMargin === rsM.drop_count_margin, `${label} drop_count_margin`)
    checkWilcoxonParity(tsM.wilcoxonBInt, rsM.wilcoxon_b_int, `${label} wilcoxon_b_int`)
    checkWilcoxonParity(tsM.wilcoxonEExt, rsM.wilcoxon_e_ext, `${label} wilcoxon_e_ext`)
    checkWilcoxonParity(tsM.wilcoxonMargin, rsM.wilcoxon_margin, `${label} wilcoxon_margin`)
    checkWilcoxonParity(tsM.wilcoxonILr, rsM.wilcoxon_i_lr, `${label} wilcoxon_i_lr`)
    assertClose(tsM.shuffles.shufMeanILr, rsM.shuffles.shuf_mean_i_lr, PARITY_TOL, `${label} shuf_mean_i_lr`)
    assertClose(tsM.shuffles.shufMeanEExt, rsM.shuffles.shuf_mean_e_ext, PARITY_TOL, `${label} shuf_mean_e_ext`)
    assertClose(tsM.shuffles.shufMeanMargin8ch, rsM.shuffles.shuf_mean_margin_8ch, PARITY_TOL, `${label} shuf_mean_margin_8ch`)
    assertClose(tsM.shuffles.shufMeanmat12chBIntMean, rsM.shuffles.shuf_meanmat_12ch_b_int_mean, PARITY_TOL, `${label} shuf_meanmat_12ch_b_int`)

    // Per-subject exact parity across all 19 subjects
    for (let i = 0; i < 19; i++) {
      const tSub = tsM.subjects[i]!
      const rSub = rsM.subjects[i]!
      assert(tSub.subjectId === rSub.subject_id, `${label} subject[${i}] id match`)
      assertClose(tSub.awake.bInt12, rSub.awake.b_int_12, PARITY_TOL, `${label} ${tSub.subjectId} awake b_int`)
      assertClose(tSub.awake.eExt12, rSub.awake.e_ext_12, PARITY_TOL, `${label} ${tSub.subjectId} awake e_ext`)
      assertClose(tSub.awake.wienerFRoot, rSub.awake.wiener_f_root, PARITY_TOL, `${label} ${tSub.subjectId} awake f_root`)
      assertClose(tSub.propofol.bInt12, rSub.propofol.b_int_12, PARITY_TOL, `${label} ${tSub.subjectId} propofol b_int`)
      assertClose(tSub.propofol.eExt12, rSub.propofol.e_ext_12, PARITY_TOL, `${label} ${tSub.subjectId} propofol e_ext`)
      assertClose(tSub.propofol.wienerFRoot, rSub.propofol.wiener_f_root, PARITY_TOL, `${label} ${tSub.subjectId} propofol f_root`)
    }
  }
  assert(
    ts.ds005620Raw.dropCountMargin === 18 && ts.ds005620Raw.wilcoxonMargin.pExactGreater < 1e-4,
    'ds005620 raw margin drops in 18/19 subjects (p < 1e-4)',
  )
  assert(
    ts.ds005620Car.dropCountMargin === 14 && ts.ds005620Car.wilcoxonMargin.pExactGreater < 0.01,
    'ds005620 CAR margin drops in 14/19 subjects (p < 0.01)',
  )
  assert(
    ts.ds005620Car.meanAwakeBInt < ts.ds005620Raw.meanAwakeBInt &&
      ts.ds005620Car.meanAwakeEExt < ts.ds005620Raw.meanAwakeEExt,
    '62-ch CAR reduces both awake B_int and E_ext relative to raw scalp montage',
  )

  // =========================================================================
  // GATE RHEG-3: Cohort 2 OpenNeuro ds004541 (N = 7, Clinical Anesthesia)
  // =========================================================================
  section('RHEG-3: Cohort 2 OpenNeuro ds004541 (N = 7, Baseline / LOC / ROC Parity)')
  assert(ts.ds004541Raw.subjects.length === 7 && rust.cohort2_ds004541.subject_count === 7, 'ds004541 has 7 subjects')
  for (const [label, tsM, rsM] of [
    ['ds004541_raw', ts.ds004541Raw, rust.cohort2_ds004541.raw],
    ['ds004541_car', ts.ds004541Car, rust.cohort2_ds004541.car],
  ] as const) {
    assertClose(tsM.meanBaselineBInt, rsM.mean_baseline_b_int, PARITY_TOL, `${label} mean_baseline_b_int`)
    assertClose(tsM.meanLocBInt, rsM.mean_loc_b_int, PARITY_TOL, `${label} mean_loc_b_int`)
    assertClose(tsM.meanRocBInt, rsM.mean_roc_b_int, PARITY_TOL, `${label} mean_roc_b_int`)
    checkPageParity(tsM.pageBInt, rsM.page_b_int, `${label} page_b_int`)
    checkWilcoxonParity(tsM.wilcoxonBIntBaseMinusLoc, rsM.wilcoxon_b_int_base_minus_loc, `${label} wilcoxon_b_int`)
    checkPageParity(tsM.pageILr, rsM.page_i_lr, `${label} page_i_lr`)
    checkPageParity(tsM.pageCmiLrMid, rsM.page_cmi_lr_mid, `${label} page_cmi_lr_mid`)
    assertClose(tsM.shuffles.shufMeanILr, rsM.shuffles.shuf_mean_i_lr, PARITY_TOL, `${label} shuf_mean_i_lr`)
    assertClose(tsM.shuffles.shufMeanBInt8ch, rsM.shuffles.shuf_mean_b_int_8ch, PARITY_TOL, `${label} shuf_mean_b_int_8ch`)
    assertClose(tsM.shuffles.obsMeanmatILr, rsM.shuffles.obs_meanmat_i_lr, PARITY_TOL, `${label} obs_meanmat_i_lr`)
    assertClose(tsM.shuffles.shufMeanmatILrMean, rsM.shuffles.shuf_meanmat_i_lr_mean, PARITY_TOL, `${label} shuf_meanmat_i_lr_mean`)
    assertClose(tsM.shuffles.shufMeanmatILrStd, rsM.shuffles.shuf_meanmat_i_lr_std, PARITY_TOL, `${label} shuf_meanmat_i_lr_std`)
    assertClose(tsM.shuffles.obsMeanmatCore8BInt, rsM.shuffles.obs_meanmat_core8_b_int, PARITY_TOL, `${label} obs_meanmat_core8_b_int`)
    assertClose(tsM.shuffles.shufMeanmatCore8BIntMean, rsM.shuffles.shuf_meanmat_core8_b_int_mean, PARITY_TOL, `${label} shuf_meanmat_core8_b_int_mean`)
    assertClose(tsM.shuffles.shufMeanmatCore8BIntStd, rsM.shuffles.shuf_meanmat_core8_b_int_std, PARITY_TOL, `${label} shuf_meanmat_core8_b_int_std`)
    assertClose(tsM.shuffles.obsMeanmatCore8EExt, rsM.shuffles.obs_meanmat_core8_e_ext, PARITY_TOL, `${label} obs_meanmat_core8_e_ext`)
    assertClose(tsM.shuffles.shufMeanmatCore8EExtMean, rsM.shuffles.shuf_meanmat_core8_e_ext_mean, PARITY_TOL, `${label} shuf_meanmat_core8_e_ext_mean`)
    assertClose(tsM.shuffles.obsMeanmatCore8Margin, rsM.shuffles.obs_meanmat_core8_margin, PARITY_TOL, `${label} obs_meanmat_core8_margin`)
    assertClose(tsM.shuffles.shufMeanmatCore8MarginMean, rsM.shuffles.shuf_meanmat_core8_margin_mean, PARITY_TOL, `${label} shuf_meanmat_core8_margin_mean`)
    assertClose(tsM.shuffles.shufMeanmatCore8MarginStd, rsM.shuffles.shuf_meanmat_core8_margin_std, PARITY_TOL, `${label} shuf_meanmat_core8_margin_std`)
    assert(
      Math.abs(tsM.shuffles.obsMeanmatILr - tsM.shuffles.shufMeanmatILrMean) > 1e-3 &&
        tsM.shuffles.shufMeanmatILrStd > 1e-3 &&
        Math.abs(tsM.shuffles.obsMeanmatCore8BInt - tsM.shuffles.shufMeanmatCore8BIntMean) > 1e-4 &&
        tsM.shuffles.shufMeanmatCore8BIntStd > 1e-4 &&
        Math.abs(tsM.shuffles.obsMeanmatCore8Margin - tsM.shuffles.shufMeanmatCore8MarginMean) > 1e-3 &&
        tsM.shuffles.shufMeanmatCore8MarginStd > 1e-3,
      `${label} mean_mat_12 anatomical subset shuffles are non-vacuous (obs != shuf, positive shuffle std)`,
    )
    for (let i = 0; i < 7; i++) {
      const tSub = tsM.subjects[i]!
      const rSub = rsM.subjects[i]!
      assertClose(tSub.baseline.bInt12, rSub.baseline.b_int_12, PARITY_TOL, `${label} ${tSub.subjectId} base b_int`)
      assertClose(tSub.loc.bInt12, rSub.loc.b_int_12, PARITY_TOL, `${label} ${tSub.subjectId} loc b_int`)
      assertClose(tSub.roc.bInt12, rSub.roc.b_int_12, PARITY_TOL, `${label} ${tSub.subjectId} roc b_int`)
      assertClose(tSub.baseline.wienerFRoot, rSub.baseline.wiener_f_root, PARITY_TOL, `${label} ${tSub.subjectId} base f_root`)
    }
  }
  checkPageParity(
    ts.ds004541GoodTsv.pageHEigNorm,
    rust.cohort2_ds004541.good_tsv_primary.page_h_eig_norm,
    'ds004541_good_tsv page_h_eig_norm',
  )
  checkPageParity(
    ts.ds004541GoodTsv.pageLzcNorm,
    rust.cohort2_ds004541.good_tsv_primary.page_lzc_norm,
    'ds004541_good_tsv page_lzc_norm',
  )
  assert(
    ts.ds004541GoodTsv.pageHEigNorm.pExactGreater < 0.05,
    `ds004541 good_tsv h_eig_norm detects loc < roc < base (p=${ts.ds004541GoodTsv.pageHEigNorm.pExactGreater.toFixed(4)})`,
  )

  // =========================================================================
  // GATE RHEG-4: Cohort 3 PhysioNet sleep-edfx-1.0.0 (N = 12)
  // =========================================================================
  section('RHEG-4: Cohort 3 PhysioNet sleep-edfx-1.0.0 (N = 12, Surrogates & Shuffles Parity)')
  const tsSl = ts.sleepEdfx
  const rsSl = rust.cohort3_sleep_edfx
  assert(tsSl.subjects.length === 12 && rsSl.subject_count === 12, 'sleep-edfx has 12 subjects')
  assertClose(tsSl.mean6x6BIntWake, rsSl.mean_6x6_b_int_wake, PARITY_TOL, 'sleep 6x6 b_int wake')
  assertClose(tsSl.mean6x6BIntNrem, rsSl.mean_6x6_b_int_nrem, PARITY_TOL, 'sleep 6x6 b_int nrem')
  assertClose(tsSl.mean6x6BIntRem, rsSl.mean_6x6_b_int_rem, PARITY_TOL, 'sleep 6x6 b_int rem')
  assertClose(tsSl.mean4x4UWholeWake, rsSl.mean_4x4_u_whole_wake, PARITY_TOL, 'sleep 4x4 u_whole wake')
  assertClose(tsSl.mean4x4UWholeNrem, rsSl.mean_4x4_u_whole_nrem, PARITY_TOL, 'sleep 4x4 u_whole nrem')
  assertClose(tsSl.mean4x4UWholeRem, rsSl.mean_4x4_u_whole_rem, PARITY_TOL, 'sleep 4x4 u_whole rem')
  checkPageParity(tsSl.page6x6BInt, rsSl.page_6x6_b_int, 'sleep page_6x6_b_int')
  checkWilcoxonParity(tsSl.wilcoxon6x6WakeVsFourier, rsSl.wilcoxon_6x6_wake_vs_fourier, 'sleep wake vs fourier')
  checkWilcoxonParity(tsSl.wilcoxon6x6WakeVsTimeRev, rsSl.wilcoxon_6x6_wake_vs_time_rev, 'sleep wake vs time_rev')
  checkWilcoxonParity(tsSl.wilcoxon6x6NremVsFourier, rsSl.wilcoxon_6x6_nrem_vs_fourier, 'sleep nrem vs fourier')
  checkWilcoxonParity(tsSl.wilcoxon6x6RemVsFourier, rsSl.wilcoxon_6x6_rem_vs_fourier, 'sleep rem vs fourier')
  checkPageParity(tsSl.page4x4UWhole, rsSl.page_4x4_u_whole, 'sleep page_4x4_u_whole')
  assert(
    tsSl.page4x4UWhole.nTiedSubjects === 4 &&
      tsSl.page4x4UWhole.lStat === 126 &&
      tsSl.page4x4UWhole.nullVar === 22 &&
      Math.abs(tsSl.page4x4UWhole.nullStd - Math.sqrt(22)) < 1e-12 &&
      Math.abs(tsSl.page4x4UWhole.zScore - -18 / Math.sqrt(22)) < 1e-12 &&
      Math.abs(tsSl.page4x4UWhole.pExactLess - 1.9338635497637556e-5) < 1e-10,
    `sleep-edfx 4x4 u_whole exact half-integer tie-conditional Page's L (4/12 tied, Var=22, z=${tsSl.page4x4UWhole.zScore.toFixed(6)}, p_lt=${tsSl.page4x4UWhole.pExactLess.toExponential(5)})`,
  )
  {
    // Direct brute-force 6^4 enumeration verification of half-integer tie-conditional Page's L DP
    const bfRows: readonly (readonly [number, number, number])[] = [
      [3, 2, 1],
      [0, 0, 1],
      [5, 2, 2],
      [4, 4, 4],
    ]
    const dpRes = pageLK3(bfRows)
    const mr = [
      [3, 2, 1],
      [1.5, 1.5, 3],
      [3, 1.5, 1.5],
      [2, 2, 2],
    ] as const
    const perms = [
      [0, 1, 2],
      [0, 2, 1],
      [1, 0, 2],
      [1, 2, 0],
      [2, 0, 1],
      [2, 1, 0],
    ] as const
    const obsL = mr.reduce((acc, r) => acc + r[0] + 2 * r[1] + 3 * r[2], 0)
    let tot = 0
    let ge = 0
    let le = 0
    let s1 = 0
    let s2 = 0
    for (const p0 of perms) {
      const l0 = mr[0][p0[0]!]! + 2 * mr[0][p0[1]!]! + 3 * mr[0][p0[2]!]!
      for (const p1 of perms) {
        const l1 = mr[1][p1[0]!]! + 2 * mr[1][p1[1]!]! + 3 * mr[1][p1[2]!]!
        for (const p2 of perms) {
          const l2 = mr[2][p2[0]!]! + 2 * mr[2][p2[1]!]! + 3 * mr[2][p2[2]!]!
          for (const p3 of perms) {
            const l3 = mr[3][p3[0]!]! + 2 * mr[3][p3[1]!]! + 3 * mr[3][p3[2]!]!
            const l = l0 + l1 + l2 + l3
            tot++
            s1 += l
            s2 += l * l
            if (l >= obsL - 1e-12) ge++
            if (l <= obsL + 1e-12) le++
          }
        }
      }
    }
    const bfMean = s1 / tot
    const bfVar = s2 / tot - bfMean * bfMean
    assert(
      dpRes.nTiedSubjects === 3 &&
        Math.abs(dpRes.lStat - obsL) < 1e-14 &&
        Math.abs(dpRes.nullMean - bfMean) < 1e-12 &&
        Math.abs(dpRes.nullVar - bfVar) < 1e-12 &&
        Math.abs(dpRes.pExactGreater - ge / tot) < 1e-14 &&
        Math.abs(dpRes.pExactLess - le / tot) < 1e-14,
      'TS half-integer tie-conditional Page L DP matches exact 6^4 brute-force enumeration',
    )
  }
  checkPageParity(tsSl.pageLzcMean, rsSl.page_lzc_mean, 'sleep page_lzc_mean')
  assertClose(tsSl.shuffles.shufWake6x6IFpzPzMean, rsSl.shuffles.shuf_wake_6x6_i_fpz_pz_mean, PARITY_TOL, 'sleep shuf 6x6 i_fpz_pz')
  assertClose(tsSl.shuffles.shufNrem4x4UWholeMean, rsSl.shuffles.shuf_nrem_4x4_u_whole_mean, PARITY_TOL, 'sleep shuf nrem 4x4 u_whole')

  for (let i = 0; i < 12; i++) {
    const tSub = tsSl.subjects[i]!
    const rSub = rsSl.subjects[i]!
    assert(tSub.subjectId === rSub.subject_id, `sleep subject[${i}] id match`)
    assertClose(tSub.wake.bInt6x6, rSub.wake.b_int_6x6, PARITY_TOL, `sleep ${tSub.subjectId} wake 6x6 b_int`)
    assertClose(tSub.nremN3.bInt6x6, rSub.nrem_n3.b_int_6x6, PARITY_TOL, `sleep ${tSub.subjectId} nrem 6x6 b_int`)
    assertClose(tSub.rem.bInt6x6, rSub.rem.b_int_6x6, PARITY_TOL, `sleep ${tSub.subjectId} rem 6x6 b_int`)
    assertClose(tSub.nremN3.uWhole4x4, rSub.nrem_n3.u_whole_4x4, PARITY_TOL, `sleep ${tSub.subjectId} nrem 4x4 u_whole`)
  }
  assert(
    tsSl.wilcoxon6x6WakeVsFourier.wPlus === 78 &&
      tsSl.wilcoxon6x6WakeVsTimeRev.wPlus === 78 &&
      tsSl.wilcoxon6x6NremVsFourier.wPlus === 78 &&
      tsSl.wilcoxon6x6RemVsFourier.wPlus === 78,
    '12/12 real sleep-edfx subjects beat archived Fourier and time-reversed surrogates in every state',
  )
  assert(
    tsSl.pageLzcMean.lStat === 167 && tsSl.pageLzcMean.pExactGreater < 1e-6,
    `sleep-edfx lzc_mean confirms nrem < rem < wake (L=167, p=${tsSl.pageLzcMean.pExactGreater.toExponential(2)})`,
  )

  // =========================================================================
  // GATE RHEG-5: Structural Invariants, Volume Conduction, Dossier & Lean Hygiene
  // =========================================================================
  section('RHEG-5: Structural Invariants, Volume Conduction, Dossier Sync & Lean Hygiene')
  assert(
    ts.totalLaminarCrossings === 0 && rust.structural_invariants.total_laminar_crossings === 0,
    '0 autonomous laminar crossings across all 154/154 >= 6-ch fixed-montage real human matrices',
  )
  assert(
    ts.totalNopenCrossings === rust.structural_invariants.total_nopen_crossings &&
      ts.totalNopenCrossings > 1_000_000,
    `Dropping E_ext creates ${ts.totalNopenCrossings} crossing overlaps across real human EEG`,
  )
  for (let i = 0; i < ts.volumeConduction.length; i++) {
    const tv = ts.volumeConduction[i]!
    const rv = rust.volume_conduction_model[i]!
    assertClose(tv.oneMinusRhoSq, tv.analyticRatioSq, 1e-14, `Volume conduction identity alpha=${tv.alpha}`)
    assertClose(tv.miNats, rv.mi_nats, PARITY_TOL, `Volume conduction MI parity alpha=${tv.alpha}`)
  }
  assert(
    rust.epistemic_boundaries.real_human_eeg_ingested === true &&
      rust.epistemic_boundaries.volume_conduction_scalp_confound_demonstrated === true &&
      rust.epistemic_boundaries.prospective_intracranial_ecog_ds004370_ingested === false &&
      rust.epistemic_boundaries.prospective_affective_seeg_exp34_ingested === false &&
      rust.epistemic_boundaries.prospective_clinical_callosotomy_tmseeg_exp35_ingested === false,
    'Epistemic boundary flags match real ingestion vs prospective clinical boundaries',
  )

  // Dossier checks
  const privateLeakRe = new RegExp(
    [
      '/' + 'Users/',
      ['MacBook', 'Pro'].join('-'),
      ['mac', 'mini'].join('-'),
      ['note', 'project', ''].join('/'),
      'worktree',
    ]
      .map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .join('|'),
    'i',
  )
  assert(existsSync(DOSSIER_PATH), 'Dossier note/real-human-eeg-unity-boundary-audit.md exists')
  const dossierText = readFileSync(DOSSIER_PATH, 'utf8')
  assert(!privateLeakRe.test(dossierText), 'Dossier has 0 private paths or hostnames')
  assert(!/—/.test(dossierText), 'Dossier has 0 em-dashes')
  const dossierProseOnly = dossierText.replace(/`[^`]*`/g, '')
  assert(!/;/.test(dossierProseOnly), 'Dossier has 0 prose semicolons')
  const headingLines = dossierText.split('\n').filter(l => /^#{1,6}\s+/.test(l))
  assert(
    headingLines.every(h => !h.includes(',')),
    'Dossier has 0 commas in headings',
  )
  assert(
    !/\b(Phase\s+\d|Frontier\s+\d|WP-\d|FP-\d)\b/i.test(dossierText),
    'Dossier has 0 phase/frontier/WP/FP tags',
  )
  assert(
    dossierText.includes(PIN_DS005620_SHA256) &&
      dossierText.includes(PIN_DS004541_SHA256) &&
      dossierText.includes(PIN_SLEEP_EDFX_SHA256) &&
      dossierText.includes('0.864473') &&
      dossierText.includes('0.526712') &&
      dossierText.includes('1,739,565') &&
      dossierText.includes('0.694676') &&
      dossierText.includes('-3.8376') &&
      dossierText.includes('0.000019') &&
      dossierText.includes('211/211') &&
      dossierText.includes('190/190') &&
      dossierText.includes('154/154') &&
      dossierText.includes('76/76') &&
      dossierText.includes('thm_rheg_volume_conduction_mixing_inflation'),
    'Dossier verbatim-synced to results-full.json hashes, metrics, exact denominators, and Lean theorems',
  )

  // Lean hygiene audit
  assert(existsSync(LEAN_PATH), 'Lean file RealHumanEEGUnityBoundaryAudit.lean exists')
  const leanText = readFileSync(LEAN_PATH, 'utf8')
  const leanLines = leanText.split('\n')
  assert(leanLines[0]?.trim() === 'module', 'Lean line 1 is `module`')
  const first60 = leanLines.slice(0, 60).join('\n')
  assert(
    first60.includes('Scope:') && first60.includes('Does not prove:'),
    'Lean Scope: and Does not prove: within first 60 lines',
  )
  assert(leanText.includes('set_option autoImplicit false'), 'Lean sets autoImplicit false')
  const pubTheorems = Array.from(leanText.matchAll(/^theorem\s+(thm_rheg_[a-z0-9_]+)/gm)).map(
    m => m[1]!,
  )
  assert(pubTheorems.length === 5, `Lean has exactly 5 public thm_rheg_* theorems (got ${pubTheorems.length})`)
  assert(
    !/\bsorry\b|\badmit\b|\baxiom\b|\bopaque\b|\bnative_decide\b|\bunsafe\b|\bimplemented_by\b|import\s+Mathlib\s*$|open\s+Classical|\blemma\b/m.test(
      leanText,
    ),
    'Lean has 0 banned constructs/tactics',
  )
  assert(!privateLeakRe.test(leanText), 'Lean file has 0 private paths or hostnames')

  // =========================================================================
  // GATE RHEG-6: 10/10 Live Perturbed-Computation Mutants (code/verify/mutant.ts)
  // =========================================================================
  section('RHEG-6: Ten Live Perturbed-Computation Negative-Control Mutants')
  const mutants: readonly MutantCase[] = [
    {
      id: 'M1',
      name: 'Corrupt ds005620 byte SHA-256 pin',
      description: 'Altering 1 byte of ds005620 rejects SHA-256 pin check',
      run: () => {
        assertMutantRejected(
          () => runRealHumanEegAuditTS(true, { corruptDs5620HashMutant: true }),
          'M1-sha256-pin',
        )
      },
    },
    {
      id: 'M2',
      name: 'Corrupt covariance off-diagonal scaling',
      description: 'Perturbing off-diagonal scale by 0.90x breaks corr-vs-cov invariance',
      run: () => {
        const m = runRealHumanEegAuditTS(true, { corruptCovOffDiagScale: 0.9 })
        assertNumericMutantRejected(m.maxCorrVsCovScaleErr, 0, 1e-3, 'M2-scale-invariance')
      },
    },
    {
      id: 'M3',
      name: 'Inject non-PD correlation entry r=1.05',
      description: 'Cholesky rejects non-positive-definite correlation matrix',
      run: () => {
        const bad = utToCorrMatrix([1.05], 2)
        assertMutantRejected(() => {
          const c = choleskyLower(bad, 2)
          if (c === null) return false
          return true
        }, 'M3-non-pd-cholesky')
      },
    },
    {
      id: 'M4',
      name: 'Drop external E_ext boundary penalty in laminar audit',
      description: 'Dropping E_ext on live human EEG induces > 0 crossing overlaps',
      run: () => {
        const m = runRealHumanEegAuditTS(true, { dropExternalPenaltyMutant: true })
        assertMutantRejected(() => m.totalLaminarCrossings === 0, 'M4-laminar-drop-eext')
      },
    },
    {
      id: 'M5',
      name: 'Swap awake and propofol labels on ds005620',
      description: 'Swapping states fails 18/19 raw margin drop and Wilcoxon p < 1e-4',
      run: () => {
        const m = runRealHumanEegAuditTS(true, { swapDs5620StatesMutant: true })
        assertMutantRejected(
          () => m.ds005620Raw.dropCountMargin === 18 && m.ds005620Raw.wilcoxonMargin.pExactGreater < 1e-4,
          'M5-swap-ds5620-states',
        )
      },
    },
    {
      id: 'M6',
      name: 'Corrupt Wiener/Petz root fidelity to exp(-I)',
      description: 'Corrupted fidelity violates F_root >= exp(-I/2) lower bound on real human EEG',
      run: () => {
        const m = runRealHumanEegAuditTS(true, { corruptWienerFidelityMutant: true })
        assertMutantRejected(() => m.globalMinWienerPetzGap >= -1e-12, 'M6-wiener-petz-bound')
      },
    },
    {
      id: 'M7',
      name: 'Reverse Page L state ordering on sleep-edfx lzc_mean',
      description: 'Reversing state order fails Page L nrem < rem < wake significance',
      run: () => {
        const m = runRealHumanEegAuditTS(true, { reverseSleepLzcOrderMutant: true })
        assertMutantRejected(
          () => m.sleepEdfx.pageLzcMean.pExactGreater < 0.01,
          'M7-reverse-sleep-page-l',
        )
      },
    },
    {
      id: 'M8',
      name: 'Replace live sleep-edfx 6x6 B_int with Fourier surrogates',
      description: 'Surrogate substitution collapses live-vs-Fourier Wilcoxon separation',
      run: () => {
        const m = runRealHumanEegAuditTS(true, { replaceSleepRealWithFourierMutant: true })
        assertMutantRejected(
          () => m.sleepEdfx.wilcoxon6x6WakeVsFourier.pExactGreater < 0.01,
          'M8-sleep-fourier-sub',
        )
      },
    },
    {
      id: 'M9',
      name: 'Disable Fisher-Yates channel-label shuffling',
      description: 'Identity permutation collapses shuffle separation on ds005620 and sleep-edfx',
      run: () => {
        const m = runRealHumanEegAuditTS(true, { disableShuffleMutant: true })
        assertNumericMutantRejected(
          Math.abs(m.sleepEdfx.shuffles.obsNrem4x4UWhole - m.sleepEdfx.shuffles.shufNrem4x4UWholeMean),
          0.581142,
          0.1,
          'M9-disable-shuffle',
        )
      },
    },
    {
      id: 'M10',
      name: 'Invert sign in scalp volume-conduction mixing determinant',
      description: 'Using 1 + rho^2 violates analytic determinant identity and positive MI inflation',
      run: () => {
        const rows = evalVolumeConductionModel({ invertSignMutant: true })
        const r = rows[3]!
        assertNumericMutantRejected(r.oneMinusRhoSq, r.analyticRatioSq, 1e-6, 'M10-vol-cond-sign')
      },
    },
  ]

  const mutantSummary = await runMutantSuite(mutants)
  for (const r of mutantSummary.results) {
    assert(r.killed, `Mutant ${r.id} KILLED (${r.name})`, r.reason)
  }
  assert(
    mutantSummary.killed === 10 && mutantSummary.survived === 0,
    `All 10/10 live perturbed-computation mutants killed (got ${mutantSummary.killed}/${mutantSummary.total})`,
  )

  const wallSec = (performance.now() - T0_GLOBAL) / 1000
  const rssMb = process.memoryUsage().rss / (1024 * 1024)
  assert(wallSec <= MAX_WALL_SEC, `Wall time ${wallSec.toFixed(3)}s <= ${MAX_WALL_SEC}s`)
  assert(rssMb <= MAX_RSS_MB, `Peak RSS ${rssMb.toFixed(1)} MB <= ${MAX_RSS_MB} MB`)

  console.log(
    `\nSUMMARY: ${passes} passed, ${fails} failed | mutants=${mutantSummary.killed}/${mutantSummary.total} | wall=${wallSec.toFixed(3)}s | rss=${rssMb.toFixed(1)}MB | mode=${ALLOW_SMOKE ? 'smoke' : 'full'}`,
  )
  if (fails > 0) {
    process.exitCode = 1
  }
}

void main()

export {}
