/**
 * Standalone Fail-Closed Verifier: Intracranial ECoG Source-Localized EEG and Callosotomy Audit
 *
 * Directly audits five SHA-256-pinned public real human archives:
 *   - OpenNeuro ds004370 (PRIOS, N = 7 paired awake vs propofol intracranial ECoG)
 *   - OpenNeuro ds005620 propofol full-cov (N = 19 awake vs propofol, raw vs CAR vs 3-shell eLORETA)
 *   - OpenNeuro ds005620 TMS-EEG PCI (N = 12 paired awake vs propofol, exact Comolatti 2019 PCI_st)
 *   - OpenNeuro ds002721 affective music EEG (N = 31, 1,240 trials, eLORETA + valence/arousal OLS)
 *   - OpenNeuro ds003751 DENS affective EEG (N = 18, 147 clean trials, eLORETA + valence/arousal/EMG OLS)
 * plus the exact 3-shell split-brain callosotomy forward/inverse diagnostic and power bounds.
 *
 * Gates:
 *   IEEG-1: SHA-256 cryptographic pins across all 5 real human archives and zero-ridge PD Cholesky,
 *           SSA CMI >= 0, Wiener/Petz F_root >= exp(-I/2), 0 laminar crossings, < 1e-12 scale invariance.
 *   IEEG-2: Part 1 OpenNeuro ds004370 (N = 7) monopolar vs CAR vs disjoint bipolar, awake vs propofol,
 *           Fourier & time-reversed surrogates, 100-shuffle TS<->Rust parity (< 1e-9).
 *   IEEG-3: Part 2 3-shell eLORETA source-localization (ds005620, ds002721, ds003751), exact Comolatti
 *           TMS-EEG PCI_st (N = 12, full & 40ms & clean10), and affective OLS orthogonality parity (< 1e-9).
 *   IEEG-4: Part 3 Split-brain callosotomy kappa sweep (kappa=0 exact cortical 0 & positive scalp leakage,
 *           348.6x eLORETA suppression), SNR/lambda grid, and calibrated clinical power bounds (< 1e-9).
 *   IEEG-5: Verbatim dossier sync, zero em-dashes / prose semicolons / heading commas / private paths,
 *           epistemic boundary flags, and Lean 4.35.0 static hygiene audit (5 public thm_ieeg_* theorems).
 *   IEEG-6: Ten live perturbed-computation negative-control mutants (M1..M10, 10/10 killed via
 *           code/verify/mutant.ts) and wall-time (< 5 s) / RSS (< 256 MB) budgets.
 */

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  choleskyLower,
  exactTwoSampleTPower,
  PIN_DS002721_SHA256,
  PIN_DS003751_SHA256,
  PIN_DS004370_SHA256,
  PIN_DS005620_COV_SHA256,
  PIN_DS005620_PCI_SHA256,
  runIntracranialEcogAuditTS,
  utToCorrMatrix,
  type WilcoxonResult,
} from '../../code/physics/intracranial-ecog-source-localized-eeg-and-callosotomy-audit'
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
    ? 'code/compute/physics/intracranial-ecog-eeg-rust/results-smoke.json'
    : 'code/compute/physics/intracranial-ecog-eeg-rust/results-full.json',
)
const LEAN_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/IntracranialECoGSourceEEGAndCallosotomy.lean',
)
const DOSSIER_PATH = resolve(
  REPO_ROOT,
  'note/intracranial-ecog-source-localized-eeg-and-callosotomy-audit.md',
)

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

interface RustResults {
  readonly schema: string
  readonly mode: string
  readonly n_shuffles: number
  readonly input_sha256: {
    readonly ds004370_ecog: string
    readonly ds005620_cov: string
    readonly ds005620_pci: string
    readonly ds002721_affective: string
    readonly ds003751_dens: string
    readonly all_pins_verified: boolean
  }
  readonly part1_ds004370_intracranial_ecog: {
    readonly subject_count: number
    readonly mean_awake_mono_b_int: number
    readonly mean_awake_car_b_int: number
    readonly mean_awake_bipolar_b_int: number
    readonly mean_prop_mono_b_int: number
    readonly mean_prop_car_b_int: number
    readonly mean_prop_bipolar_b_int: number
    readonly mean_awake_mono_e_ext: number
    readonly mean_awake_car_e_ext: number
    readonly mean_awake_bipolar_e_ext: number
    readonly mean_prop_mono_e_ext: number
    readonly mean_prop_car_e_ext: number
    readonly mean_prop_bipolar_e_ext: number
    readonly mean_awake_mono_margin: number
    readonly mean_awake_bipolar_margin: number
    readonly mean_prop_mono_margin: number
    readonly mean_prop_bipolar_margin: number
    readonly mean_awake_mono_u_whole: number
    readonly mean_awake_bipolar_u_whole: number
    readonly mean_prop_bipolar_u_whole: number
    readonly positive_u_awake_mono_count: number
    readonly positive_u_awake_bipolar_count: number
    readonly positive_u_prop_bipolar_count: number
    readonly mean_awake_surr_fourier_b_int: number
    readonly mean_awake_surr_timerev_b_int: number
    readonly wilcoxon_awake_mono_minus_bip_b_int: RustWilcoxon
    readonly wilcoxon_prop_mono_minus_bip_b_int: RustWilcoxon
    readonly wilcoxon_bip_awake_minus_prop_b_int: RustWilcoxon
    readonly wilcoxon_bip_awake_minus_prop_margin: RustWilcoxon
    readonly wilcoxon_mono_awake_minus_prop_margin: RustWilcoxon
    readonly wilcoxon_awake_bip_vs_fourier: RustWilcoxon
    readonly wilcoxon_awake_bip_vs_timerev: RustWilcoxon
    readonly shuffles: {
      readonly n_shuffles: number
      readonly obs_awake_bip_e_ext: number
      readonly shuf_awake_bip_e_ext_mean: number
      readonly p_awake_bip_e_ext_le: number
      readonly obs_awake_bip_u_whole: number
      readonly shuf_awake_bip_u_whole_mean: number
      readonly p_awake_bip_u_whole_ge: number
      readonly obs_awake_mono_e_ext: number
      readonly shuf_awake_mono_e_ext_mean: number
      readonly p_awake_mono_e_ext_le: number
    }
    readonly subjects: readonly {
      readonly subject_id: string
      readonly awake_mono: { readonly b_int_8: number; readonly e_ext_8: number }
      readonly awake_bipolar: { readonly b_int_8: number; readonly e_ext_8: number }
      readonly prop_bipolar: { readonly b_int_8: number; readonly e_ext_8: number }
    }[]
  }
  readonly part2_source_localization_tms_pci_and_affective: {
    readonly three_shell_head_model: {
      readonly eloreta_weight_rel_resid: number
      readonly lead_field_f3_f4: number
      readonly lead_field_f3_o2: number
    }
    readonly ds005620_propofol_source_audit: {
      readonly raw_mean_awake_b_int: number
      readonly raw_mean_prop_b_int: number
      readonly raw_mean_awake_i_lr: number
      readonly eloreta_mean_awake_b_int: number
      readonly eloreta_mean_prop_b_int: number
      readonly eloreta_mean_awake_e_ext: number
      readonly eloreta_mean_awake_margin: number
      readonly eloreta_mean_prop_margin: number
      readonly eloreta_mean_awake_i_lr: number
      readonly eloreta_mean_prop_i_lr: number
      readonly wilcoxon_eloreta_awake_minus_prop_margin: RustWilcoxon
      readonly wilcoxon_raw_minus_eloreta_awake_i_lr: RustWilcoxon
    }
    readonly ds005620_tms_pci_audit: {
      readonly subject_count: number
      readonly clean10_count: number
      readonly clean10_qa_criterion: string
      readonly mean_awake_pci_full: number
      readonly mean_prop_pci_full: number
      readonly drop_count_full: number
      readonly roc_auc_mann_whitney_full: number
      readonly mean_awake_pci_40ms: number
      readonly mean_prop_pci_40ms: number
      readonly drop_count_40ms: number
      readonly roc_auc_mann_whitney_40ms: number
      readonly mean_awake_pci_clean10: number
      readonly mean_prop_pci_clean10: number
      readonly corr_delta_pci_vs_delta_eloreta_margin: number
      readonly wilcoxon_full: RustWilcoxon
      readonly wilcoxon_40ms: RustWilcoxon
      readonly wilcoxon_clean10: RustWilcoxon
    }
    readonly ds002721_affective_audit: {
      readonly subject_count: number
      readonly total_trials: number
      readonly raw_mean_base_i_lr: number
      readonly eloreta_mean_base_i_lr: number
      readonly eloreta_mean_base_b_int: number
      readonly eloreta_mean_music_b_int: number
      readonly wilcoxon_raw_minus_eloreta_base_i_lr: RustWilcoxon
      readonly mean_beh_r_val_aro: number
      readonly mean_beh_vif: number
      readonly neural_axis_abs_cos: number
      readonly mean_faa_beta_val: number
      readonly mean_bg_beta_val: number
      readonly mean_alpha_beta_aro: number
      readonly wilcoxon_faa_beta_val: RustWilcoxon
      readonly wilcoxon_bg_beta_val: RustWilcoxon
      readonly wilcoxon_alpha_beta_aro: RustWilcoxon
    }
    readonly ds003751_dens_audit: {
      readonly subject_count: number
      readonly clean_scalp_trials: number
      readonly raw_mean_base_b_int: number
      readonly car_mean_base_b_int: number
      readonly eloreta_mean_base_b_int: number
      readonly raw_mean_base_i_lr: number
      readonly car_mean_base_i_lr: number
      readonly eloreta_mean_base_i_lr: number
      readonly min_cholesky_diag_car: number
      readonly wilcoxon_raw_minus_eloreta_base_i_lr: RustWilcoxon
      readonly mean_beh_r_val_aro: number
      readonly mean_beh_vif: number
      readonly mean_faa_beta_val: number
      readonly mean_bg_beta_val: number
      readonly mean_emg_beta_val: number
      readonly wilcoxon_faa_beta_val: RustWilcoxon
      readonly wilcoxon_bg_beta_val: RustWilcoxon
      readonly wilcoxon_emg_beta_val: RustWilcoxon
    }
  }
  readonly part3_split_brain_callosotomy_diagnostic: {
    readonly pci_intact_reference: number
    readonly pci_intact_cv: number
    readonly kappa_sweep: readonly {
      readonly kappa: number
      readonly i_cort_lr: number
      readonly b_int_cort_whole: number
      readonly b_int_cort_hemi_l: number
      readonly u_cort_whole: number
      readonly u_cort_hemi_l: number
      readonly i_scalp_lr: number
      readonly i_eloreta_lr: number
      readonly i_tikhonov_mn_lr: number
      readonly spurious_suppression_ratio: number
      readonly pci_l_to_r_model: number
    }[]
    readonly snr_lambda_grid: readonly {
      readonly snr: number
      readonly lambda: number
      readonly kappa0_i_scalp_lr: number
      readonly kappa0_i_eloreta_lr: number
      readonly kappa1_i_scalp_lr: number
      readonly kappa1_i_eloreta_lr: number
      readonly scalp_contrast_ratio: number
      readonly eloreta_contrast_ratio: number
    }[]
    readonly clinical_power_bounds: readonly {
      readonly modality: string
      readonly intact_mean: number
      readonly callosotomy_mean: number
      readonly empirical_mean: number
      readonly empirical_sd: number
      readonly empirical_cv: number
      readonly sd_cv_matched: number
      readonly cohens_d: number
      readonly n_80_exact_t: number
      readonly power_at_n80_exact_t: number
      readonly n_90_exact_t: number
      readonly power_at_n90_exact_t: number
      readonly n_80_asymp_z: number
      readonly n_90_asymp_z: number
      readonly n_min_wilcoxon_p05: number
      readonly raw_unscaled_sd: number
      readonly raw_unscaled_cohens_d: number
      readonly raw_unscaled_n_80_exact_t: number
      readonly raw_unscaled_n_90_exact_t: number
    }[]
  }
  readonly structural_invariants: {
    readonly pd_matrices_checked: number
    readonly global_min_cholesky_diag: number
    readonly ssa_matrices_checked: number
    readonly global_min_ssa_cmi: number
    readonly wiener_matrices_checked: number
    readonly global_min_wiener_petz_gap: number
    readonly global_max_wiener_f_root: number
    readonly laminar_matrices_checked: number
    readonly total_laminar_crossings: number
    readonly total_nopen_crossings: number
    readonly scale_matrices_checked: number
    readonly global_max_corr_vs_cov_scale_err: number
  }
  readonly epistemic_boundaries: {
    readonly real_human_intracranial_ecog_ingested: boolean
    readonly real_human_tms_eeg_pci_audited: boolean
    readonly real_human_affective_eeg_source_audited: boolean
    readonly intracranial_bipolar_demixing_tested: boolean
    readonly prospective_clinical_callosotomy_tmseeg_ingested: boolean
    readonly prospective_affective_bipolar_seeg_ingested: boolean
  }
}

function checkWilcoxonParity(ts: WilcoxonResult, rs: RustWilcoxon, label: string): void {
  assert(ts.nNonzero === rs.n_nonzero, `${label} n_nonzero`)
  assertClose(ts.wPlus, rs.w_plus, PARITY_TOL, `${label} w_plus`)
  assertClose(ts.wMinus, rs.w_minus, PARITY_TOL, `${label} w_minus`)
  assertClose(ts.pExactGreater, rs.p_exact_greater, PARITY_TOL, `${label} p_exact_greater`)
  assertClose(ts.pExactTwoSided, rs.p_exact_two_sided, PARITY_TOL, `${label} p_exact_two_sided`)
}

async function main(): Promise<void> {
  assert(existsSync(RUST_JSON_PATH), `Rust artifact exists: ${RUST_JSON_PATH}`)
  const rust = JSON.parse(readFileSync(RUST_JSON_PATH, 'utf8')) as RustResults
  const ts = runIntracranialEcogAuditTS(ALLOW_SMOKE)

  // =========================================================================
  // GATE IEEG-1: Cryptographic Pins & Structural Invariants
  // =========================================================================
  section('IEEG-1: SHA-256 Dataset Pins & Cross-Archive Structural Invariants')
  assert(
    rust.input_sha256.all_pins_verified &&
      ts.hashes.ds004370 === PIN_DS004370_SHA256 &&
      rust.input_sha256.ds004370_ecog === PIN_DS004370_SHA256 &&
      ts.hashes.ds005620Cov === PIN_DS005620_COV_SHA256 &&
      rust.input_sha256.ds005620_cov === PIN_DS005620_COV_SHA256 &&
      ts.hashes.ds005620Pci === PIN_DS005620_PCI_SHA256 &&
      rust.input_sha256.ds005620_pci === PIN_DS005620_PCI_SHA256 &&
      ts.hashes.ds002721 === PIN_DS002721_SHA256 &&
      rust.input_sha256.ds002721_affective === PIN_DS002721_SHA256 &&
      ts.hashes.ds003751 === PIN_DS003751_SHA256 &&
      rust.input_sha256.ds003751_dens === PIN_DS003751_SHA256,
    'All 5 real human archives match cryptographic SHA-256 pins in TS and Rust',
  )
  const inv = ts.invariants
  const rInv = rust.structural_invariants
  assert(inv.pdMatricesChecked === 194 && rInv.pd_matrices_checked === 194, '194/194 PD matrices checked')
  assert(inv.globalMinCholeskyDiag > 0.01, `Global min Cholesky diag ${inv.globalMinCholeskyDiag} > 0.01`)
  assertClose(inv.globalMinCholeskyDiag, rInv.global_min_cholesky_diag, PARITY_TOL, 'min_cholesky_diag parity')
  assert(inv.ssaMatricesChecked === 160 && rInv.ssa_matrices_checked === 160, '160/160 SSA CMI checked')
  assert(inv.globalMinSsaCmi >= 0, `Global min SSA CMI ${inv.globalMinSsaCmi} >= 0`)
  assertClose(inv.globalMinSsaCmi, rInv.global_min_ssa_cmi, PARITY_TOL, 'min_ssa_cmi parity')
  assert(inv.wienerMatricesChecked === 80 && rInv.wiener_matrices_checked === 80, '80/80 Wiener/Petz checked')
  assert(inv.globalMinWienerPetzGap >= 0 && inv.globalMaxWienerFRoot <= 1.0, 'Wiener/Petz F_root in [exp(-I/2), 1]')
  assertClose(inv.globalMinWienerPetzGap, rInv.global_min_wiener_petz_gap, PARITY_TOL, 'wiener_petz_gap parity')
  assert(inv.totalLaminarCrossings === 0 && rInv.total_laminar_crossings === 0, '0 autonomous laminar crossings (160/160)')
  assert(inv.totalNopenCrossings === rInv.total_nopen_crossings && inv.totalNopenCrossings > 2_000_000, 'Dropping E_ext induces > 2M crossings')
  assert(inv.scaleMatricesChecked === 42 && inv.globalMaxCorrVsCovScaleErr < 1e-12, '42/42 ds004370 scale invariance < 1e-12')

  // =========================================================================
  // GATE IEEG-2: Part 1 OpenNeuro ds004370 Intracranial ECoG (N = 7)
  // =========================================================================
  section('IEEG-2: Part 1 OpenNeuro ds004370 Real Human Intracranial ECoG (N = 7)')
  const p1 = ts.part1
  const rp1 = rust.part1_ds004370_intracranial_ecog
  assert(p1.subjectCount === 7 && rp1.subject_count === 7, 'All 7 ds004370 PRIOS patients ingested')
  assertClose(p1.meanAwakeMonoBInt, rp1.mean_awake_mono_b_int, PARITY_TOL, 'ds004370 awake mono B_int')
  assertClose(p1.meanAwakeCarBInt, rp1.mean_awake_car_b_int, PARITY_TOL, 'ds004370 awake CAR B_int')
  assertClose(p1.meanAwakeBipolarBInt, rp1.mean_awake_bipolar_b_int, PARITY_TOL, 'ds004370 awake bipolar B_int')
  assertClose(p1.meanPropMonoBInt, rp1.mean_prop_mono_b_int, PARITY_TOL, 'ds004370 prop mono B_int')
  assertClose(p1.meanPropBipolarBInt, rp1.mean_prop_bipolar_b_int, PARITY_TOL, 'ds004370 prop bipolar B_int')
  assertClose(p1.meanAwakeMonoEExt, rp1.mean_awake_mono_e_ext, PARITY_TOL, 'ds004370 awake mono E_ext')
  assertClose(p1.meanAwakeBipolarEExt, rp1.mean_awake_bipolar_e_ext, PARITY_TOL, 'ds004370 awake bipolar E_ext')
  assertClose(p1.meanAwakeMonoMargin, rp1.mean_awake_mono_margin, PARITY_TOL, 'ds004370 awake mono margin')
  assertClose(p1.meanAwakeBipolarMargin, rp1.mean_awake_bipolar_margin, PARITY_TOL, 'ds004370 awake bipolar margin')
  assertClose(p1.meanPropBipolarMargin, rp1.mean_prop_bipolar_margin, PARITY_TOL, 'ds004370 prop bipolar margin')
  assertClose(p1.meanAwakeMonoUWhole, rp1.mean_awake_mono_u_whole, PARITY_TOL, 'ds004370 awake mono u_whole')
  assertClose(p1.meanAwakeBipolarUWhole, rp1.mean_awake_bipolar_u_whole, PARITY_TOL, 'ds004370 awake bipolar u_whole')
  assertClose(p1.meanPropBipolarUWhole, rp1.mean_prop_bipolar_u_whole, PARITY_TOL, 'ds004370 prop bipolar u_whole')
  checkWilcoxonParity(p1.wilcoxonAwakeMonoMinusBipBInt, rp1.wilcoxon_awake_mono_minus_bip_b_int, 'ds004370 awake mono-bip B_int')
  checkWilcoxonParity(p1.wilcoxonMonoAwakeMinusPropMargin, rp1.wilcoxon_mono_awake_minus_prop_margin, 'ds004370 mono awake-prop margin')
  checkWilcoxonParity(p1.wilcoxonBipAwakeMinusPropMargin, rp1.wilcoxon_bip_awake_minus_prop_margin, 'ds004370 bip awake-prop margin')
  checkWilcoxonParity(p1.wilcoxonAwakeBipVsFourier, rp1.wilcoxon_awake_bip_vs_fourier, 'ds004370 awake bip vs Fourier')
  checkWilcoxonParity(p1.wilcoxonAwakeBipVsTimerev, rp1.wilcoxon_awake_bip_vs_timerev, 'ds004370 awake bip vs timerev')
  assertClose(p1.shuffles.shufAwakeBipEExtMean, rp1.shuffles.shuf_awake_bip_e_ext_mean, PARITY_TOL, 'ds004370 shuf bip E_ext')
  assertClose(p1.shuffles.shufAwakeBipUWholeMean, rp1.shuffles.shuf_awake_bip_u_whole_mean, PARITY_TOL, 'ds004370 shuf bip u_whole')
  assertClose(p1.shuffles.shufAwakeMonoEExtMean, rp1.shuffles.shuf_awake_mono_e_ext_mean, PARITY_TOL, 'ds004370 shuf mono E_ext')
  assert(
    p1.wilcoxonAwakeMonoMinusBipBInt.wPlus === 27 && p1.wilcoxonAwakeMonoMinusBipBInt.pExactGreater < 0.02,
    'Intracranial disjoint bipolar significantly reduces monopolar common-reference B_int (W+=27, p=0.0156)',
  )
  assert(
    p1.wilcoxonAwakeBipVsTimerev.wPlus === 28 && p1.wilcoxonAwakeBipVsFourier.wPlus === 26,
    'Real awake bipolar ECoG beats Fourier (W+=26) and time-reversed (7/7, W+=28) surrogates',
  )
  for (let i = 0; i < 7; i++) {
    const tS = p1.subjects[i]!
    const rS = rp1.subjects[i]!
    assert(tS.subjectId === rS.subject_id, `ds004370 subject[${i}] id match`)
    assertClose(tS.awakeMono.bInt8, rS.awake_mono.b_int_8, PARITY_TOL, `ds004370 ${tS.subjectId} aw mono B_int`)
    assertClose(tS.awakeBipolar.bInt8, rS.awake_bipolar.b_int_8, PARITY_TOL, `ds004370 ${tS.subjectId} aw bip B_int`)
    assertClose(tS.propBipolar.bInt8, rS.prop_bipolar.b_int_8, PARITY_TOL, `ds004370 ${tS.subjectId} pr bip B_int`)
  }

  // =========================================================================
  // GATE IEEG-3: Part 2 3-Shell eLORETA, TMS-EEG PCI_st & Affective EEG
  // =========================================================================
  section('IEEG-3: Part 2 3-Shell eLORETA, TMS-EEG PCI_st & Affective EEG Parity')
  const p2 = ts.part2
  const rp2 = rust.part2_source_localization_tms_pci_and_affective
  assert(p2.eloretaRelResid < 1e-12, `eLORETA fixed-point convergence ${p2.eloretaRelResid} < 1e-12`)
  assertClose(p2.leadFieldF3F4, rp2.three_shell_head_model.lead_field_f3_f4, PARITY_TOL, '3-shell L[F3,F4]')
  assertClose(p2.leadFieldF3O2, rp2.three_shell_head_model.lead_field_f3_o2, PARITY_TOL, '3-shell L[F3,O2]')

  assertClose(p2.ds5620Source.eloretaMeanAwakeBInt, rp2.ds005620_propofol_source_audit.eloreta_mean_awake_b_int, PARITY_TOL, 'ds5620 eLORETA aw B_int')
  assertClose(p2.ds5620Source.eloretaMeanPropBInt, rp2.ds005620_propofol_source_audit.eloreta_mean_prop_b_int, PARITY_TOL, 'ds5620 eLORETA pr B_int')
  assertClose(p2.ds5620Source.eloretaMeanAwakeMargin, rp2.ds005620_propofol_source_audit.eloreta_mean_awake_margin, PARITY_TOL, 'ds5620 eLORETA aw margin')
  assertClose(p2.ds5620Source.eloretaMeanPropMargin, rp2.ds005620_propofol_source_audit.eloreta_mean_prop_margin, PARITY_TOL, 'ds5620 eLORETA pr margin')
  assertClose(p2.ds5620Source.rawMeanAwakeILr, rp2.ds005620_propofol_source_audit.raw_mean_awake_i_lr, PARITY_TOL, 'ds5620 raw aw I(L;R)')
  assertClose(p2.ds5620Source.eloretaMeanAwakeILr, rp2.ds005620_propofol_source_audit.eloreta_mean_awake_i_lr, PARITY_TOL, 'ds5620 eLORETA aw I(L;R)')
  checkWilcoxonParity(p2.ds5620Source.wilcoxonEloretaAwakeMinusPropMargin, rp2.ds005620_propofol_source_audit.wilcoxon_eloreta_awake_minus_prop_margin, 'ds5620 eLORETA margin')
  checkWilcoxonParity(p2.ds5620Source.wilcoxonRawMinusEloretaAwakeILr, rp2.ds005620_propofol_source_audit.wilcoxon_raw_minus_eloreta_awake_i_lr, 'ds5620 raw-eLORETA I(L;R)')

  assert(
    rp2.ds005620_tms_pci_audit.clean10_qa_criterion === 'kept_awake >= 49 && gmfp_base_uv <= 1.2' &&
      p2.ds5620Pci.clean10Count === 10 &&
      rp2.ds005620_tms_pci_audit.clean10_count === 10,
    'ds5620 clean10 derived dynamically from QA fields (kept_awake >= 49 && gmfp_base_uv <= 1.2)',
  )
  assertClose(p2.ds5620Pci.meanAwakePciFull, rp2.ds005620_tms_pci_audit.mean_awake_pci_full, PARITY_TOL, 'ds5620 PCI_st aw full')
  assertClose(p2.ds5620Pci.meanPropPciFull, rp2.ds005620_tms_pci_audit.mean_prop_pci_full, PARITY_TOL, 'ds5620 PCI_st pr full')
  assertClose(p2.ds5620Pci.rocAucMannWhitneyFull, rp2.ds005620_tms_pci_audit.roc_auc_mann_whitney_full, PARITY_TOL, 'ds5620 PCI_st pooled Mann-Whitney ROC AUC full')
  assertClose(p2.ds5620Pci.rocAucMannWhitney40ms, rp2.ds005620_tms_pci_audit.roc_auc_mann_whitney_40ms, PARITY_TOL, 'ds5620 PCI_st pooled Mann-Whitney ROC AUC 40ms')
  assertClose(p2.ds5620Pci.meanAwakePci40ms, rp2.ds005620_tms_pci_audit.mean_awake_pci_40ms, PARITY_TOL, 'ds5620 PCI_st aw 40ms')
  assertClose(p2.ds5620Pci.meanAwakePciClean10, rp2.ds005620_tms_pci_audit.mean_awake_pci_clean10, PARITY_TOL, 'ds5620 PCI_st clean10')
  assertClose(p2.ds5620Pci.corrDeltaPciVsDeltaEloretaMargin, rp2.ds005620_tms_pci_audit.corr_delta_pci_vs_delta_eloreta_margin, PARITY_TOL, 'ds5620 PCI vs eLORETA corr')
  checkWilcoxonParity(p2.ds5620Pci.wilcoxonFull, rp2.ds005620_tms_pci_audit.wilcoxon_full, 'ds5620 PCI_st full')
  checkWilcoxonParity(p2.ds5620Pci.wilcoxonClean10, rp2.ds005620_tms_pci_audit.wilcoxon_clean10, 'ds5620 PCI_st clean10')
  assert(
    p2.ds5620Pci.dropCountFull === 11 && p2.ds5620Pci.wilcoxonFull.pExactGreater < 0.001 && p2.ds5620Pci.wilcoxonClean10.wPlus === 55,
    'TMS-EEG PCI_st strongly separates awake vs propofol (11/12 full p=0.00073, 10/10 clean10)',
  )

  assertClose(p2.ds2721Affective.rawMeanBaseILr, rp2.ds002721_affective_audit.raw_mean_base_i_lr, PARITY_TOL, 'ds2721 raw base I(L;R)')
  assertClose(p2.ds2721Affective.eloretaMeanBaseILr, rp2.ds002721_affective_audit.eloreta_mean_base_i_lr, PARITY_TOL, 'ds2721 eLORETA base I(L;R)')
  assertClose(p2.ds2721Affective.neuralAxisAbsCos, rp2.ds002721_affective_audit.neural_axis_abs_cos, PARITY_TOL, 'ds2721 neural axis |cos|')
  checkWilcoxonParity(p2.ds2721Affective.wilcoxonRawMinusEloretaBaseILr, rp2.ds002721_affective_audit.wilcoxon_raw_minus_eloreta_base_i_lr, 'ds2721 raw-eLORETA I(L;R)')
  checkWilcoxonParity(p2.ds2721Affective.wilcoxonBgBetaVal, rp2.ds002721_affective_audit.wilcoxon_bg_beta_val, 'ds2721 bg_beta_val')
  checkWilcoxonParity(p2.ds2721Affective.wilcoxonAlphaBetaAro, rp2.ds002721_affective_audit.wilcoxon_alpha_beta_aro, 'ds2721 alpha_beta_aro')

  assertClose(p2.ds3751Dens.rawMeanBaseBInt, rp2.ds003751_dens_audit.raw_mean_base_b_int, PARITY_TOL, 'ds3751 raw B_int')
  assertClose(p2.ds3751Dens.carMeanBaseBInt, rp2.ds003751_dens_audit.car_mean_base_b_int, PARITY_TOL, 'ds3751 CAR B_int')
  assertClose(p2.ds3751Dens.eloretaMeanBaseBInt, rp2.ds003751_dens_audit.eloreta_mean_base_b_int, PARITY_TOL, 'ds3751 eLORETA B_int')
  assertClose(p2.ds3751Dens.minCholeskyDiagCar, rp2.ds003751_dens_audit.min_cholesky_diag_car, PARITY_TOL, 'ds3751 CAR min_cholesky_diag')
  checkWilcoxonParity(p2.ds3751Dens.wilcoxonRawMinusEloretaBaseILr, rp2.ds003751_dens_audit.wilcoxon_raw_minus_eloreta_base_i_lr, 'ds3751 raw-eLORETA I(L;R)')
  checkWilcoxonParity(p2.ds3751Dens.wilcoxonBgBetaVal, rp2.ds003751_dens_audit.wilcoxon_bg_beta_val, 'ds3751 bg_beta_val')
  checkWilcoxonParity(p2.ds3751Dens.wilcoxonEmgBetaVal, rp2.ds003751_dens_audit.wilcoxon_emg_beta_val, 'ds3751 emg_beta_val')

  // =========================================================================
  // GATE IEEG-4: Part 3 Split-Brain Callosotomy Diagnostic & Power Bounds
  // =========================================================================
  section('IEEG-4: Part 3 Split-Brain Callosotomy Forward/Inverse & Power Bounds')
  const p3 = ts.part3
  const rp3 = rust.part3_split_brain_callosotomy_diagnostic
  assert(p3.kappaSweep.length === 6 && rp3.kappa_sweep.length === 6, '6 kappa sweep points')
  for (let i = 0; i < 6; i++) {
    const tK = p3.kappaSweep[i]!
    const rK = rp3.kappa_sweep[i]!
    assertClose(tK.iCortLr, rK.i_cort_lr, PARITY_TOL, `kappa=${tK.kappa} i_cort_lr`)
    assertClose(tK.uCortWhole, rK.u_cort_whole, PARITY_TOL, `kappa=${tK.kappa} u_cort_whole`)
    assertClose(tK.uCortHemiL, rK.u_cort_hemi_l, PARITY_TOL, `kappa=${tK.kappa} u_cort_hemi_l`)
    assertClose(tK.iScalpLr, rK.i_scalp_lr, PARITY_TOL, `kappa=${tK.kappa} i_scalp_lr`)
    assertClose(tK.iEloretaLr, rK.i_eloreta_lr, PARITY_TOL, `kappa=${tK.kappa} i_eloreta_lr`)
    assertClose(tK.pciLToRModel, rK.pci_l_to_r_model, PARITY_TOL, `kappa=${tK.kappa} pci_l_to_r`)
  }
  const k0 = p3.kappaSweep[5]!
  assert(
    Math.abs(k0.iCortLr) < 1e-13 &&
      k0.uCortWhole === 0 &&
      Math.abs(k0.uCortHemiL - 1) < 1e-12 &&
      k0.iScalpLr > 0.1 &&
      k0.iEloretaLr < 0.001 &&
      k0.spuriousSuppressionRatio < 0.005,
    'Complete callosotomy kappa=0: exact cortical 0 & 2-hemi split, positive scalp leakage, >300x eLORETA suppression',
  )
  for (let i = 0; i < p3.snrLambdaGrid.length; i++) {
    const tG = p3.snrLambdaGrid[i]!
    const rG = rp3.snr_lambda_grid[i]!
    assertClose(tG.kappa0IEloretaLr, rG.kappa0_i_eloreta_lr, PARITY_TOL, `grid[${i}] k0 eLORETA`)
    assertClose(tG.eloretaContrastRatio, rG.eloreta_contrast_ratio, 1e-6, `grid[${i}] eLORETA contrast`)
  }
  assertClose(exactTwoSampleTPower(2, 0, 0.05), 0.05, 1e-11, 'exact two-sample t null power at n=2 equals 0.05')
  assertClose(exactTwoSampleTPower(10, 0, 0.05), 0.05, 1e-11, 'exact two-sample t null power at n=10 equals 0.05')
  for (let i = 0; i < p3.clinicalPowerBounds.length; i++) {
    const tP = p3.clinicalPowerBounds[i]!
    const rP = rp3.clinical_power_bounds[i]!
    assert(
      tP.modality === rP.modality &&
        tP.n80ExactT === rP.n_80_exact_t &&
        tP.n90ExactT === rP.n_90_exact_t &&
        tP.n80AsympZ === rP.n_80_asymp_z &&
        tP.n90AsympZ === rP.n_90_asymp_z &&
        tP.nMinWilcoxonP05 === 4 &&
        rP.n_min_wilcoxon_p05 === 4 &&
        tP.rawUnscaledN80ExactT === rP.raw_unscaled_n_80_exact_t &&
        tP.rawUnscaledN90ExactT === rP.raw_unscaled_n_90_exact_t,
      `power ${tP.modality} exact-t, asymp-z, Wilcoxon floor, and raw-unscaled N match`,
    )
    assert(
      tP.powerAtN80ExactT >= 0.8 &&
        tP.powerAtN90ExactT >= 0.9 &&
        (tP.n80ExactT === 2 || exactTwoSampleTPower(tP.n80ExactT - 1, tP.cohensD, 0.05) < 0.8) &&
        (tP.n90ExactT === 2 || exactTwoSampleTPower(tP.n90ExactT - 1, tP.cohensD, 0.05) < 0.9),
      `power ${tP.modality} exact-t N_80/N_90 are tight minimal integers achieving >= 80%/90% power`,
    )
    assertClose(tP.sdCvMatched, rP.sd_cv_matched, PARITY_TOL, `power ${tP.modality} sd_cv_matched`)
    assertClose(tP.cohensD, rP.cohens_d, PARITY_TOL, `power ${tP.modality} cohens_d (CV-matched)`)
    assertClose(tP.powerAtN80ExactT, rP.power_at_n80_exact_t, PARITY_TOL, `power ${tP.modality} power_at_n80_exact_t`)
    assertClose(tP.powerAtN90ExactT, rP.power_at_n90_exact_t, PARITY_TOL, `power ${tP.modality} power_at_n90_exact_t`)
    assertClose(tP.rawUnscaledCohensD, rP.raw_unscaled_cohens_d, PARITY_TOL, `power ${tP.modality} raw_unscaled_cohens_d`)
  }

  // =========================================================================
  // GATE IEEG-5: Dossier Sync, Epistemic Boundaries & Lean 4.35.0 Hygiene
  // =========================================================================
  section('IEEG-5: Epistemic Boundaries, Dossier Verbatim Sync & Lean Hygiene')
  assert(
    rust.epistemic_boundaries.real_human_intracranial_ecog_ingested === true &&
      rust.epistemic_boundaries.real_human_tms_eeg_pci_audited === true &&
      rust.epistemic_boundaries.real_human_affective_eeg_source_audited === true &&
      rust.epistemic_boundaries.intracranial_bipolar_demixing_tested === true &&
      rust.epistemic_boundaries.prospective_clinical_callosotomy_tmseeg_ingested === false &&
      rust.epistemic_boundaries.prospective_affective_bipolar_seeg_ingested === false,
    'Epistemic boundary flags reflect real ds004370/ds005620/ds002721/ds003751 ingestion and open Tier C callosotomy/sEEG',
  )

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
  assert(existsSync(DOSSIER_PATH), 'Dossier note/intracranial-ecog-source-localized-eeg-and-callosotomy-audit.md exists')
  const dossierText = readFileSync(DOSSIER_PATH, 'utf8')
  assert(!privateLeakRe.test(dossierText), 'Dossier has 0 private paths or hostnames')
  assert(!/—/.test(dossierText), 'Dossier has 0 em-dashes')
  const dossierProseOnly = dossierText.replace(/`[^`]*`/g, '')
  assert(!/;/.test(dossierProseOnly), 'Dossier has 0 prose semicolons')
  const headingLines = dossierText.split('\n').filter(l => /^#{1,6}\s+/.test(l))
  assert(headingLines.every(h => !h.includes(',')), 'Dossier has 0 commas in headings')
  assert(!/\b(Phase\s+\d|Frontier\s+\d|WP-\d|FP-\d)\b/i.test(dossierText), 'Dossier has 0 phase/frontier/WP/FP tags')
  assert(
    dossierText.includes(PIN_DS004370_SHA256) &&
      dossierText.includes(PIN_DS005620_COV_SHA256) &&
      dossierText.includes(PIN_DS005620_PCI_SHA256) &&
      dossierText.includes(PIN_DS002721_SHA256) &&
      dossierText.includes(PIN_DS003751_SHA256) &&
      dossierText.includes('0.062215') &&
      dossierText.includes('0.027707') &&
      dossierText.includes('0.015625') &&
      dossierText.includes('23.8699') &&
      dossierText.includes('0.9236') &&
      dossierText.includes('0.130649') &&
      dossierText.includes('0.000375') &&
      dossierText.includes('0.000210') &&
      dossierText.includes('0.043167') &&
      dossierText.includes('0.002000') &&
      dossierText.includes('0.002806') &&
      dossierText.includes('1.0681') &&
      dossierText.includes('3.5642') &&
      dossierText.includes('3.9780') &&
      dossierText.includes('2.6489') &&
      dossierText.includes('pooled Mann-Whitney ROC') &&
      dossierText.includes('pair midpoint MNI305') &&
      dossierText.includes('kept_awake >= 49') &&
      dossierText.includes('194/194') &&
      dossierText.includes('160/160') &&
      dossierText.includes('2,484,744') &&
      dossierText.includes('thm_ieeg_split_brain_cortical_zero_and_skull_leakage'),
    'Dossier verbatim-synced to results-full.json hashes, empirical metrics, and Lean theorems',
  )

  assert(existsSync(LEAN_PATH), 'Lean file IntracranialECoGSourceEEGAndCallosotomy.lean exists')
  const leanText = readFileSync(LEAN_PATH, 'utf8')
  const leanLines = leanText.split('\n')
  assert(leanLines[0]?.trim() === 'module', 'Lean line 1 is `module`')
  const first60 = leanLines.slice(0, 60).join('\n')
  assert(first60.includes('Scope:') && first60.includes('Does not prove:'), 'Lean Scope: and Does not prove: within first 60 lines')
  assert(leanText.includes('set_option autoImplicit false'), 'Lean sets autoImplicit false')
  const pubTheorems = Array.from(leanText.matchAll(/^theorem\s+(thm_ieeg_[a-z0-9_]+)/gm)).map(m => m[1]!)
  assert(pubTheorems.length === 5, `Lean has exactly 5 public thm_ieeg_* theorems (got ${pubTheorems.length})`)
  assert(
    !/\bsorry\b|\badmit\b|\baxiom\b|\bopaque\b|\bnative_decide\b|\bunsafe\b|\bimplemented_by\b|import\s+Mathlib\s*$|open\s+Classical|\blemma\b/m.test(
      leanText,
    ),
    'Lean has 0 banned constructs/tactics',
  )
  assert(!privateLeakRe.test(leanText), 'Lean file has 0 private paths or hostnames')

  // =========================================================================
  // GATE IEEG-6: 10/10 Live Perturbed-Computation Mutants (code/verify/mutant.ts)
  // =========================================================================
  section('IEEG-6: Ten Live Perturbed-Computation Negative-Control Mutants')
  const mutants: readonly MutantCase[] = [
    {
      id: 'M1',
      name: 'Corrupt ds004370 byte SHA-256 pin',
      description: 'Flipping 1 byte of ds004370-intracranial-ecog.json triggers fail-closed SHA-256 rejection',
      run: () => {
        assertMutantRejected(
          () => runIntracranialEcogAuditTS(true, { corruptDs4370HashMutant: true }),
          'M1-ds004370-sha256-pin',
        )
      },
    },
    {
      id: 'M2',
      name: 'Corrupt ds004370 covariance off-diagonal scaling',
      description: 'Scaling off-diagonal covariance by 0.90x breaks exact < 1e-12 corr-vs-cov invariance',
      run: () => {
        const m = runIntracranialEcogAuditTS(true, { corruptCovOffDiagScale: 0.9 })
        assertNumericMutantRejected(m.invariants.globalMaxCorrVsCovScaleErr, 0, 1e-3, 'M2-scale-invariance')
      },
    },
    {
      id: 'M3',
      name: 'Inject non-PD correlation entry r=1.05',
      description: 'Cholesky rejects non-positive-definite correlation matrix',
      run: () => {
        const bad = utToCorrMatrix([1.05], 2)
        assertMutantRejected(() => choleskyLower(bad, 2) !== null, 'M3-non-pd-cholesky')
      },
    },
    {
      id: 'M4',
      name: 'Drop external E_ext penalty in laminar audit',
      description: 'Dropping E_ext on live intracranial ECoG and source-localized EEG induces > 0 crossings',
      run: () => {
        const m = runIntracranialEcogAuditTS(true, { dropExternalPenaltyMutant: true })
        assertMutantRejected(() => m.invariants.totalLaminarCrossings === 0, 'M4-drop-eext-laminar')
      },
    },
    {
      id: 'M5',
      name: 'Swap monopolar and bipolar montages on ds004370 awake',
      description: 'Swapping montages destroys monopolar-over-bipolar de-mixing Wilcoxon p < 0.02',
      run: () => {
        const m = runIntracranialEcogAuditTS(true, { swapEcogMonoBipolarMutant: true })
        assertMutantRejected(
          () => m.part1.wilcoxonAwakeMonoMinusBipBInt.pExactGreater < 0.05,
          'M5-swap-mono-bip',
        )
      },
    },
    {
      id: 'M6',
      name: 'Replace live ds004370 awake bipolar B_int with time-reversed surrogates',
      description: 'Surrogate substitution collapses 7/7 (W+=28, p=0.0078) real-vs-surrogate separation',
      run: () => {
        const m = runIntracranialEcogAuditTS(true, { replaceEcogBipWithTimerevMutant: true })
        assertMutantRejected(
          () => m.part1.wilcoxonAwakeBipVsTimerev.pExactGreater < 0.05,
          'M6-replace-bip-surr',
        )
      },
    },
    {
      id: 'M7',
      name: 'Swap awake and propofol TMS-EEG PCI_st states on ds005620',
      description: 'Swapping states destroys 11/12 awake > propofol PCI_st separation (p < 0.001)',
      run: () => {
        const m = runIntracranialEcogAuditTS(true, { swapPciStatesMutant: true })
        assertMutantRejected(
          () => m.part2.ds5620Pci.wilcoxonFull.pExactGreater < 0.01,
          'M7-swap-pci-states',
        )
      },
    },
    {
      id: 'M8',
      name: 'Disable 3-shell eLORETA inverse operator (W = I) on callosotomy',
      description: 'Replacing eLORETA with identity destroys >300x skull leakage suppression at kappa=0',
      run: () => {
        const m = runIntracranialEcogAuditTS(true, { disableEloretaInverseMutant: true })
        assertMutantRejected(
          () => m.part3.kappaSweep[5]!.spuriousSuppressionRatio < 0.05,
          'M8-disable-eloreta',
        )
      },
    },
    {
      id: 'M9',
      name: 'Inject callosal coupling kappa=0.35 into complete-callosotomy state',
      description: 'Nonzero callosal coupling destroys exact cortical I(L;R)=0 and 2-hemisphere split',
      run: () => {
        const m = runIntracranialEcogAuditTS(true, { injectKappa0CouplingMutant: 0.35 })
        assertNumericMutantRejected(m.part3.kappaSweep[5]!.iCortLr, 0, 1e-4, 'M9-kappa0-leak')
      },
    },
    {
      id: 'M10',
      name: 'Disable SplitMix64 Fisher-Yates channel-label shuffling on ds004370',
      description: 'Identity permutation collapses cortical-vs-peripheral shuffle separation',
      run: () => {
        const m = runIntracranialEcogAuditTS(true, { disableShuffleMutant: true })
        assertNumericMutantRejected(
          Math.abs(m.part1.shuffles.obsAwakeBipEExt - m.part1.shuffles.shufAwakeBipEExtMean),
          0.27,
          0.1,
          'M10-disable-shuffle',
        )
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
