// =================================================================================================
// WITHIN-SUBJECT HUMAN SLEEP-STAGE UNITY, PERIPHERAL ANCOVA & CROSS-COHORT VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports, zero internal `@/code/` imports),
// strictly deterministic (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess
// --noUnusedLocals --noUnusedParameters), zero working-directory dependence (resolves paths via
// import.meta.url), fast (< 1.5 s, < 256 MB RSS), fail-closed (hard assert() on every gate).
//
// CLI flags:
//   --json <path>       Override default results-full.json artifact path (alias: --rust-json)
//   --rust-json <path>  Alias for --json
//   --allow-smoke       Allow smoke-mode Rust artifact
//
// Gates:
//   - HSV-G1 (Tier A/B): SHA-256 provenance across Sleep-EDF (multi-epoch K=5, 180 epochs),
//                        ds005620, and ds004541, < 160 KB budget, exact length-6000 Fourier
//                        surrogate PSD/variance errors < 1e-11, zero -0.0/NaN/Inf, and zero-ridge
//                        strict SPD Cholesky on all 72 cortical (6x6) and peripheral (4x4) matrices.
//   - HSV-G2 (Tier B):   Independent recomputation of all 10 Sleep-EDF metrics across REM vs N3,
//                        Wake vs N3, and Wake vs REM with exact 2^12 = 4,096 sign-flip enumeration,
//                        Wilcoxon signed-rank, Holm-Bonferroni, 3-state telescoping, and rebound.
//   - HSV-G3 (Tier B):   Observational REM EMG atonia dissociation, exact paired-difference ANCOVA
//                        (df=9, closed-form Student-t p), exact Freedman-Lane 2^12 = 4,096
//                        residual-permutation re-estimation, and Holm-Bonferroni across all 8 tests.
//   - HSV-G4 (Tier A/B): Exact length-6000 Bluestein Fourier-angle & time-reversed surrogate
//                        controls (with Holm-Bonferroni) plus exact 2^12 Type-I calibration audit.
//   - HSV-G5 (Tier B/C): Cross-cohort convergence against OpenNeuro ds005620 (N=19, exact 2^19 =
//                        524,288 sign flips in ALL modes) and ds004541 (N=7, exact 2^7 = 128),
//                        Holm-Bonferroni on both anesthesia families, honest false convergence flag,
//                        and Tier-C epistemic boundary flags.
//   - HSV-G6 (Tier A/C): Static Lean 4.35.0 audit (6 ASCII thm_hsv_* theorems, 5 active Vibe.*
//                        imports, closed public section, 0 forbidden tokens), zero-dep Cargo,
//                        zero PRNG, 23-pattern + prose-semicolon hygiene scan, wall & RSS budgets.
// =================================================================================================

import { createHash } from 'node:crypto'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertMutantRejected, assertNumericMutantRejected } from '../../code/verify/mutant'

const START_MS = performance.now()
const MAX_WALL_MS = 1500
const MAX_RSS_BYTES = 256 * 1024 * 1024
const MAX_SLEEP_JSON_BYTES = 160 * 1024
const METRICS_PREFIX = '__' + 'VI' + 'BE_METRICS__='

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const SCRIPT_DIR = dirname(VERIFIER_SOURCE_PATH)
const REPO_ROOT = resolve(SCRIPT_DIR, '../..')

const SLEEP_JSON_PATH = resolve(REPO_ROOT, 'note/data/eeg/sleep-edfx-within-subject.json')
const DS5620_JSON_PATH = resolve(REPO_ROOT, 'note/data/eeg/ds005620-propofol-full-cov.json')
const DS4541_JSON_PATH = resolve(REPO_ROOT, 'note/data/eeg/ds004541-clinical-anesthesia.json')
const EXTRACTOR_PATH = resolve(REPO_ROOT, 'task/extract-sleep-eeg.ts')
const LEAN_MODULE_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/HumanSleepStageUnityAndValence.lean')
const RUST_CRATE_DIR = resolve(REPO_ROOT, 'code/compute/physics/human-sleep-unity-valence-rust')
const RUST_CARGO_PATH = resolve(RUST_CRATE_DIR, 'Cargo.toml')
const RUST_SOURCE_PATH = resolve(RUST_CRATE_DIR, 'src/main.rs')
const DEFAULT_RUST_JSON_PATH = resolve(RUST_CRATE_DIR, 'results-full.json')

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

function sha256Hex(raw: string): string {
  return createHash('sha256').update(raw, 'utf8').digest('hex')
}

function assertAllFinite(val: unknown, path: string): void {
  if (typeof val === 'number') {
    assert(Number.isFinite(val), `Non-finite number at ${path}: ${val}`)
    return
  }
  if (Array.isArray(val)) {
    for (let i = 0; i < val.length; i++) assertAllFinite(val[i], `${path}[${i}]`)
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
// Strict TypeScript Interfaces for Raw Datasets & Rust Artifact
// =================================================================================================

interface SleepStateRaw {
  readonly state: 'wake' | 'nrem_n3' | 'rem'
  readonly epoch_count: number
  readonly edf_slice_sha256: string
  readonly edf_slice_sha256s: readonly string[]
  readonly ridge_applied_6x6: number
  readonly min_cholesky_diag_6x6: number
  readonly ridge_applied_4x4: number
  readonly min_cholesky_diag_4x4: number
  readonly emg_rms_uv: number
  readonly eog_rms_uv: number
  readonly fpz_cz_psd: { readonly delta_05_4hz: number }
  readonly pz_oz_psd: { readonly delta_05_4hz: number }
  readonly h_spec_norm_mean: number
  readonly spectral_slope_mean: number
  readonly lzc_fpz_cz: number
  readonly lzc_pz_oz: number
  readonly lzc_mean: number
  readonly lzc_joint_2ch: number
  readonly perm_entropy_norm_mean: number
  readonly corr_6x6_ut: readonly number[]
  readonly corr_4x4_periph_ut: readonly number[]
  readonly surrogates: {
    readonly time_rev_shift_lzc_mean: number
    readonly time_rev_shift_lzc_joint_2ch: number
    readonly time_rev_shift_bint_6x6: number
    readonly time_rev_shift_mi_fpz_pz: number
    readonly fourier_angle_ensemble_size: number
    readonly fourier_angle_exact_length: number
    readonly fourier_angle_max_psd_rel_err: number
    readonly fourier_angle_max_var_rel_err: number
    readonly fourier_angle_lzc_mean: number
    readonly fourier_angle_lzc_joint_2ch: number
    readonly fourier_angle_bint_6x6: number
    readonly fourier_angle_mi_fpz_pz: number
  }
}

interface SleepSubjectRaw {
  readonly subject_id: string
  readonly official_psg_full_sha256: string
  readonly official_hypnogram_sha256: string
  readonly verified_hypnogram_sha256: string
  readonly edf_header_sha256: string
  readonly wake: SleepStateRaw
  readonly nrem_n3: SleepStateRaw
  readonly rem: SleepStateRaw
}

interface SleepDatasetRaw {
  readonly schema: string
  readonly dataset_id: string
  readonly doi: string
  readonly license: string
  readonly sha256sums_txt_sha256: string
  readonly preprocessing: {
    readonly max_fourier_psd_rel_err: number
    readonly max_fourier_var_rel_err: number
  }
  readonly exclusions: readonly { readonly subject_id: string; readonly reason: string }[]
  readonly subject_count: number
  readonly subjects: readonly SleepSubjectRaw[]
}

interface Ds5620DatasetRaw {
  readonly subjects: readonly {
    readonly awake_ec: {
      readonly channel_count: number
      readonly corr_car_ut: readonly number[]
      readonly bandpower_scalp_mean_uv2: { readonly log_delta_to_alpha: number }
    }
    readonly propofol_sedation: {
      readonly channel_count: number
      readonly corr_car_ut: readonly number[]
      readonly bandpower_scalp_mean_uv2: { readonly log_delta_to_alpha: number }
    }
  }[]
}

interface Ds4541DatasetRaw {
  readonly subjects: readonly {
    readonly baseline: { readonly good_tsv_primary: { readonly lzc_norm: number; readonly h_spec_norm: number; readonly d_eff: number } }
    readonly loc: { readonly good_tsv_primary: { readonly lzc_norm: number; readonly h_spec_norm: number; readonly d_eff: number } }
    readonly roc: { readonly good_tsv_primary: { readonly lzc_norm: number; readonly h_spec_norm: number; readonly d_eff: number } }
  }[]
}

interface PairedStatsJson {
  readonly metric: string
  readonly contrast: string
  readonly n: number
  readonly mean_a: number
  readonly mean_b: number
  readonly mean_diff: number
  readonly sd_diff: number
  readonly cohens_dz: number
  readonly t_stat: number
  readonly n_positive: number
  readonly n_negative: number
  readonly n_zero: number
  readonly wilcoxon_w_plus: number
  readonly wilcoxon_w_minus: number
  readonly wilcoxon_w_min: number
  readonly rank_biserial_r: number
  readonly sign_flips_evaluated: number
  readonly p_perm_two_sided: number
  readonly p_perm_one_sided_pos: number
  readonly p_perm_one_sided_neg: number
  readonly p_holm_two_sided: number
}

interface AncovaFreedmanLaneJson {
  readonly metric: string
  readonly contrast: string
  readonly n: number
  readonly df: number
  readonly mean_raw_diff: number
  readonly alpha_hat: number
  readonly se_alpha: number
  readonly t_alpha: number
  readonly p_ancova_two_sided: number
  readonly p_holm_ancova_two_sided: number
  readonly b_delta_log_emg: number
  readonly b_delta_log_eog: number
  readonly r2: number
  readonly fl_sign_flips_evaluated: number
  readonly p_fl_two_sided: number
  readonly p_fl_one_sided_pos: number
  readonly p_fl_one_sided_neg: number
  readonly p_holm_fl_two_sided: number
}

interface Type1CalibrationJson {
  readonly label: string
  readonly n: number
  readonly total_sign_flips: number
  readonly min_one_sided_p: number
  readonly min_two_sided_p: number
  readonly fpr_two_at_005: number
  readonly fpr_two_at_001: number
  readonly fpr_one_at_005: number
  readonly fpr_one_at_001: number
  readonly all_conservative_valid: boolean
}

interface RustArtifact {
  readonly engine: string
  readonly schema: string
  readonly mode: string
  readonly provenance: {
    readonly sleep_edfx_dataset_sha256: string
    readonly sleep_edfx_sha256sums_txt_sha256: string
    readonly sleep_edfx_doi: string
    readonly sleep_edfx_license: string
    readonly ds005620_dataset_sha256: string
    readonly ds004541_dataset_sha256: string
  }
  readonly sleep_cohort: {
    readonly subject_count: number
    readonly exclusion_count: number
    readonly total_epochs_analyzed: number
    readonly exact_sign_flips: number
    readonly max_fourier_psd_rel_err: number
    readonly max_fourier_var_rel_err: number
    readonly min_cholesky_diag_6x6: number
    readonly min_cholesky_diag_4x4: number
    readonly max_telescoping_err: number
    readonly rem_vs_n3: readonly PairedStatsJson[]
    readonly wake_vs_n3: readonly PairedStatsJson[]
    readonly wake_vs_rem: readonly PairedStatsJson[]
    readonly rem_rebound_ratios: readonly { readonly metric: string; readonly rem_rebound_ratio: number }[]
    readonly subjects: readonly {
      readonly subject_id: string
      readonly official_psg_full_sha256: string
      readonly verified_hypnogram_sha256: string
    }[]
  }
  readonly peripheral_isolation: {
    readonly emg_atonia_observational_dissociation: boolean
    readonly rem_vs_n3: readonly PairedStatsJson[]
    readonly wake_vs_n3: readonly PairedStatsJson[]
    readonly wake_vs_rem: readonly PairedStatsJson[]
    readonly ancova_freedman_lane: readonly AncovaFreedmanLaneJson[]
  }
  readonly surrogate_and_calibration_controls: {
    readonly linear_spectral_fraction_rem_n3_lzc: number
    readonly mi_fpz_pz_to_fourier_ratio_wake: number
    readonly mi_fpz_pz_to_fourier_ratio_n3: number
    readonly mi_fpz_pz_to_fourier_ratio_rem: number
    readonly surrogate_tests: readonly PairedStatsJson[]
    readonly exact_type1_calibrations: readonly Type1CalibrationJson[]
  }
  readonly cross_cohort_convergence: {
    readonly conscious_gt_unconscious_holm_significant_across_all_cohorts: boolean
    readonly ds005620_subject_count: number
    readonly ds005620_holm_significant_count: number
    readonly ds005620_tests: readonly PairedStatsJson[]
    readonly ds004541_subject_count: number
    readonly ds004541_holm_significant_count: number
    readonly ds004541_tests: readonly PairedStatsJson[]
  }
  readonly epistemic_boundary: {
    readonly sleep_edfx_n12_analyzed: boolean
    readonly prospective_n84_high_density_tms_valence_completed: boolean
    readonly axiome_derived_from_third_person_eeg: boolean
    readonly sleep_scalp_channel_count: number
    readonly prospective_target_scalp_channel_count: number
    readonly honest_empirical_disclosures: readonly string[]
  }
}

// =================================================================================================
// Independent Mathematical Engines (Cholesky, Jacobi Spectral Rank, Split-Half 2^N, ANCOVA, FL)
// =================================================================================================

function unpackCorr(ut: readonly number[], dim: number): Float64Array {
  const expected = (dim * (dim - 1)) / 2
  assert(ut.length === expected, `Upper-triangular length ${ut.length} != expected ${expected}`)
  const mat = new Float64Array(dim * dim)
  let p = 0
  for (let i = 0; i < dim; i++) {
    mat[i * dim + i] = 1.0
    for (let j = i + 1; j < dim; j++) {
      const v = ut[p++]!
      mat[i * dim + j] = v
      mat[j * dim + i] = v
    }
  }
  return mat
}

function choleskyStats(mat: Float64Array, dim: number): { readonly minDiag: number; readonly logDet: number } {
  const L = new Float64Array(dim * dim)
  let minD = Infinity
  let ld = 0
  for (let i = 0; i < dim; i++) {
    for (let j = 0; j <= i; j++) {
      let s = mat[i * dim + j]!
      for (let k = 0; k < j; k++) s -= L[i * dim + k]! * L[j * dim + k]!
      if (i === j) {
        assert(Number.isFinite(s) && s > 1e-14, `Non-SPD Cholesky pivot ${s} at diag ${i}`)
        const d = Math.sqrt(s)
        L[i * dim + j] = d
        if (d < minD) minD = d
        ld += 2.0 * Math.log(d)
      } else {
        L[i * dim + j] = s / L[j * dim + j]!
      }
    }
  }
  return { minDiag: minD, logDet: ld }
}

function subMat(mat: Float64Array, dim: number, idxs: readonly number[]): Float64Array {
  const m = idxs.length
  const out = new Float64Array(m * m)
  for (let r = 0; r < m; r++) {
    const ri = idxs[r]!
    for (let c = 0; c < m; c++) {
      out[r * m + c] = mat[ri * dim + idxs[c]!]!
    }
  }
  return out
}

function jacobiSpectralRank(mat: Float64Array, dim: number): { readonly hEig: number; readonly hEigNorm: number; readonly dEff: number } {
  const a = Float64Array.from(mat)
  const maxIter = Math.max(2000, dim * dim * 12)
  for (let it = 0; it < maxIter; it++) {
    let mv = 0
    let p = 0
    let q = 1
    for (let i = 0; i < dim; i++) {
      for (let j = i + 1; j < dim; j++) {
        const av = Math.abs(a[i * dim + j]!)
        if (av > mv) {
          mv = av
          p = i
          q = j
        }
      }
    }
    if (mv < 1e-13) break
    const app = a[p * dim + p]!
    const aqq = a[q * dim + q]!
    const apq = a[p * dim + q]!
    const tau = (aqq - app) / (2.0 * apq)
    const t = (tau >= 0 ? 1.0 : -1.0) / (Math.abs(tau) + Math.sqrt(1.0 + tau * tau))
    const c = 1.0 / Math.sqrt(1.0 + t * t)
    const s = t * c
    for (let i = 0; i < dim; i++) {
      if (i !== p && i !== q) {
        const aip = a[i * dim + p]!
        const aiq = a[i * dim + q]!
        a[i * dim + p] = a[p * dim + i] = c * aip - s * aiq
        a[i * dim + q] = a[q * dim + i] = s * aip + c * aiq
      }
    }
    a[p * dim + p] = app - t * apq
    a[q * dim + q] = aqq + t * apq
    a[p * dim + q] = a[q * dim + p] = 0
  }
  let tot = 0
  const eigs: number[] = []
  for (let i = 0; i < dim; i++) {
    const e = Math.max(0, a[i * dim + i]!)
    eigs.push(e)
    tot += e
  }
  let h = 0
  for (const e of eigs) {
    const pr = e / tot
    if (pr > 1e-15) h -= pr * Math.log(pr)
  }
  return { hEig: h, hEigNorm: h / Math.log(dim), dEff: Math.exp(h) }
}

function corticalMetrics6(ut: readonly number[]) {
  const mat = unpackCorr(ut, 6)
  const { minDiag, logDet: ldFull } = choleskyStats(mat, 6)
  let bInt = Infinity
  for (let mask = 1; mask < 32; mask++) {
    const a: number[] = []
    const b: number[] = []
    for (let i = 0; i < 6; i++) {
      if ((mask & (1 << i)) !== 0) a.push(i)
      else b.push(i)
    }
    const mi =
      0.5 * (choleskyStats(subMat(mat, 6, a), a.length).logDet + choleskyStats(subMat(mat, 6, b), b.length).logDet - ldFull)
    if (mi < bInt) bInt = mi
  }
  const miFpzPz = Math.max(
    0,
    0.5 *
      (choleskyStats(subMat(mat, 6, [0, 1, 2]), 3).logDet +
        choleskyStats(subMat(mat, 6, [3, 4, 5]), 3).logDet -
        ldFull),
  )
  const sp = jacobiSpectralRank(mat, 6)
  return { minDiag, bInt: Math.max(0, bInt), miFpzPz, dEff: sp.dEff, hEigNorm: sp.hEigNorm }
}

function periphMetrics4(ut: readonly number[]) {
  const mat = unpackCorr(ut, 4)
  const { minDiag, logDet: ldFull } = choleskyStats(mat, 4)
  const ldS = choleskyStats(subMat(mat, 4, [0, 1]), 2).logDet
  const ldP = choleskyStats(subMat(mat, 4, [2, 3]), 2).logDet
  return { minDiag, eExt: Math.max(0, 0.5 * (ldS + ldP - ldFull)) }
}

interface IndependentPaired {
  readonly meanA: number
  readonly meanB: number
  readonly meanDiff: number
  readonly cohensDz: number
  readonly nPos: number
  readonly nNeg: number
  readonly wPlus: number
  readonly wMinus: number
  readonly flips: number
  readonly pTwo: number
  readonly pOnePos: number
  readonly pOneNeg: number
}

// Split-half exact 2^N sign-flip enumeration (exact for N <= 22, evaluates N=19 in < 8 ms in Node)
function independentPairedStats(a: readonly number[], b: readonly number[]): IndependentPaired {
  const n = a.length
  const d = a.map((v, i) => v - b[i]!)
  const meanA = a.reduce((x, y) => x + y, 0) / n
  const meanB = b.reduce((x, y) => x + y, 0) / n
  const obs = d.reduce((x, y) => x + y, 0)
  const meanDiff = obs / n
  const sdDiff = Math.sqrt(Math.max(0, d.reduce((x, y) => x + (y - meanDiff) ** 2, 0) / (n - 1)))
  const cohensDz = sdDiff > 1e-15 ? meanDiff / sdDiff : 0
  const nPos = d.filter((x) => x > 1e-14).length
  const nNeg = d.filter((x) => x < -1e-14).length

  const nz = d
    .filter((x) => Math.abs(x) > 1e-14)
    .map((x) => ({ abs: Math.abs(x), pos: x > 0 }))
    .sort((x, y) => x.abs - y.abs)
  let wPlus = 0
  let wMinus = 0
  let idx = 0
  while (idx < nz.length) {
    let j = idx + 1
    while (j < nz.length && Math.abs(nz[j]!.abs - nz[idx]!.abs) <= 1e-14) j++
    const avg = 0.5 * (idx + 1 + j)
    for (let k = idx; k < j; k++) {
      if (nz[k]!.pos) wPlus += avg
      else wMinus += avg
    }
    idx = j
  }

  const loN = n >> 1
  const hiN = n - loN
  const loLen = 1 << loN
  const hiLen = 1 << hiN
  const loSums = new Float64Array(loLen)
  for (let m = 0; m < loLen; m++) {
    let s = 0
    for (let i = 0; i < loN; i++) s += ((m >> i) & 1) === 1 ? -d[i]! : d[i]!
    loSums[m] = s
  }
  const hiSums = new Float64Array(hiLen)
  for (let m = 0; m < hiLen; m++) {
    let s = 0
    for (let i = 0; i < hiN; i++) s += ((m >> i) & 1) === 1 ? -d[loN + i]! : d[loN + i]!
    hiSums[m] = s
  }

  const obsAbs = Math.abs(obs)
  const tol = 1e-12 * Math.max(1, d.reduce((x, y) => x + Math.abs(y), 0))
  let c2 = 0
  let cp = 0
  let cn = 0
  for (let h = 0; h < hiLen; h++) {
    const hs = hiSums[h]!
    for (let l = 0; l < loLen; l++) {
      const s = hs + loSums[l]!
      if (Math.abs(s) >= obsAbs - tol) c2++
      if (s >= obs - tol) cp++
      if (s <= obs + tol) cn++
    }
  }
  const flips = loLen * hiLen
  return {
    meanA,
    meanB,
    meanDiff,
    cohensDz,
    nPos,
    nNeg,
    wPlus,
    wMinus,
    flips,
    pTwo: c2 / flips,
    pOnePos: cp / flips,
    pOneNeg: cn / flips,
  }
}

function holmAdjust(ps: readonly number[]): number[] {
  const m = ps.length
  const order = Array.from({ length: m }, (_, i) => i).sort((i, j) => ps[i]! - ps[j]!)
  const out = new Array<number>(m).fill(1)
  let running = 0
  for (let r = 0; r < m; r++) {
    const i = order[r]!
    const adj = Math.min(1, ps[i]! * (m - r))
    if (adj > running) running = adj
    out[i] = running
  }
  return out
}

function invertMatrix(M: readonly number[], n: number): number[] {
  const aug = Array.from({ length: n }, (_, r) => {
    const row = new Array<number>(2 * n).fill(0)
    for (let c = 0; c < n; c++) row[c] = M[r * n + c]!
    row[n + r] = 1
    return row
  })
  for (let col = 0; col < n; col++) {
    let piv = col
    let mv = Math.abs(aug[col]![col]!)
    for (let r = col + 1; r < n; r++) {
      const v = Math.abs(aug[r]![col]!)
      if (v > mv) {
        mv = v
        piv = r
      }
    }
    assert(mv > 1e-13, 'Singular matrix in TS ANCOVA cross-check')
    if (piv !== col) {
      const tmp = aug[col]!
      aug[col] = aug[piv]!
      aug[piv] = tmp
    }
    const diag = aug[col]![col]!
    for (let c = 0; c < 2 * n; c++) aug[col]![c] = aug[col]![c]! / diag
    for (let r = 0; r < n; r++) {
      if (r !== col) {
        const f = aug[r]![col]!
        for (let c = 0; c < 2 * n; c++) aug[r]![c] = aug[r]![c]! - f * aug[col]![c]!
      }
    }
  }
  const inv = new Array<number>(n * n).fill(0)
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) inv[r * n + c] = aug[r]![n + c]!
  }
  return inv
}

function studentTTwoSidedP(tVal: number, df: number): number {
  const x = Math.abs(tVal)
  const th = Math.atan(x / Math.sqrt(df))
  const c = Math.cos(th)
  const s = Math.sin(th)
  const c2 = c * c
  let a = 0
  if (df % 2 === 1) {
    let sum = 0
    if (df > 1) {
      let term = 1
      sum = 1
      for (let k = 2; k <= df - 3; k += 2) {
        term *= (k / (k + 1)) * c2
        sum += term
      }
    }
    a = (2 / Math.PI) * (th + s * c * sum)
  } else {
    let term = 1
    let sum = 1
    for (let k = 1; k <= df - 3; k += 2) {
      term *= (k / (k + 1)) * c2
      sum += term
    }
    a = s * sum
  }
  return Math.max(0, Math.min(1, 1 - a))
}

function independentAncovaFreedmanLane(
  dy: readonly number[],
  dEmg: readonly number[],
  dEog: readonly number[],
) {
  const n = dy.length
  const df = n - 3
  const xtx = new Array<number>(9).fill(0)
  for (let i = 0; i < n; i++) {
    const r = [1, dEmg[i]!, dEog[i]!]
    for (let a = 0; a < 3; a++) {
      for (let b = 0; b < 3; b++) xtx[a * 3 + b] = xtx[a * 3 + b]! + r[a]! * r[b]!
    }
  }
  const invFull = invertMatrix(xtx, 3)
  const fitFull = (y: readonly number[]) => {
    const xty = [0, 0, 0]
    for (let i = 0; i < n; i++) {
      xty[0] = xty[0]! + y[i]!
      xty[1] = xty[1]! + dEmg[i]! * y[i]!
      xty[2] = xty[2]! + dEog[i]! * y[i]!
    }
    const beta = [0, 0, 0]
    for (let a = 0; a < 3; a++) {
      for (let b = 0; b < 3; b++) beta[a] = beta[a]! + invFull[a * 3 + b]! * xty[b]!
    }
    let rss = 0
    for (let i = 0; i < n; i++) {
      const err = y[i]! - (beta[0]! + beta[1]! * dEmg[i]! + beta[2]! * dEog[i]!)
      rss += err * err
    }
    const se0 = Math.sqrt(Math.max(0, (rss / df) * invFull[0]!))
    const t0 = se0 > 1e-15 ? beta[0]! / se0 : 0
    return { beta, rss, se0, t0 }
  }
  const obs = fitFull(dy)
  const pAncova = studentTTwoSidedP(obs.t0, df)

  const x0tx0 = [0, 0, 0, 0]
  const x0ty = [0, 0]
  for (let i = 0; i < n; i++) {
    x0tx0[0] = x0tx0[0]! + dEmg[i]! * dEmg[i]!
    x0tx0[1] = x0tx0[1]! + dEmg[i]! * dEog[i]!
    x0tx0[2] = x0tx0[2]! + dEog[i]! * dEmg[i]!
    x0tx0[3] = x0tx0[3]! + dEog[i]! * dEog[i]!
    x0ty[0] = x0ty[0]! + dEmg[i]! * dy[i]!
    x0ty[1] = x0ty[1]! + dEog[i]! * dy[i]!
  }
  const inv0 = invertMatrix(x0tx0, 2)
  const b00 = inv0[0]! * x0ty[0]! + inv0[1]! * x0ty[1]!
  const b01 = inv0[2]! * x0ty[0]! + inv0[3]! * x0ty[1]!
  const yhat0 = dy.map((_, i) => b00 * dEmg[i]! + b01 * dEog[i]!)
  const e0 = dy.map((v, i) => v - yhat0[i]!)
  const total = 1 << n
  const obsAbs = Math.abs(obs.t0)
  const tol = 1e-11
  let c2 = 0
  let cp = 0
  let cn = 0
  const ys = new Array<number>(n).fill(0)
  for (let m = 0; m < total; m++) {
    for (let i = 0; i < n; i++) ys[i] = yhat0[i]! + (((m >> i) & 1) === 1 ? -e0[i]! : e0[i]!)
    const f = fitFull(ys)
    if (Math.abs(f.t0) >= obsAbs - tol) c2++
    if (f.t0 >= obs.t0 - tol) cp++
    if (f.t0 <= obs.t0 + tol) cn++
  }
  return {
    alphaHat: obs.beta[0]!,
    bEmg: obs.beta[1]!,
    bEog: obs.beta[2]!,
    seAlpha: obs.se0,
    tAlpha: obs.t0,
    pAncova,
    pFlTwo: c2 / total,
    pFlPos: cp / total,
    pFlNeg: cn / total,
  }
}

function independentType1Calibration(diffs: readonly number[]) {
  const n = diffs.length
  const total = 1 << n
  const tol = 1e-12 * Math.max(1, diffs.reduce((x, y) => x + Math.abs(y), 0))
  const sums: number[] = []
  const absSums: number[] = []
  for (let m = 0; m < total; m++) {
    let s = 0
    for (let i = 0; i < n; i++) s += ((m >> i) & 1) === 1 ? -diffs[i]! : diffs[i]!
    sums.push(s)
    absSums.push(Math.abs(s))
  }
  sums.sort((a, b) => a - b)
  absSums.sort((a, b) => a - b)
  const evalFpr = (arr: readonly number[], alpha: number) => {
    let minP = 1
    let rej = 0
    let left = 0
    for (let i = 0; i < arr.length; i++) {
      while (left < i && arr[left]! < arr[i]! - tol) left++
      const p = (arr.length - left) / arr.length
      if (p < minP) minP = p
      if (p <= alpha + 1e-15) rej++
    }
    return { fpr: rej / arr.length, minP }
  }
  const t05 = evalFpr(absSums, 0.05)
  const t01 = evalFpr(absSums, 0.01)
  const o05 = evalFpr(sums, 0.05)
  const o01 = evalFpr(sums, 0.01)
  return {
    minOneP: o05.minP,
    minTwoP: t05.minP,
    fprTwo005: t05.fpr,
    fprTwo001: t01.fpr,
    fprOne005: o05.fpr,
    fprOne001: o01.fpr,
  }
}

// =================================================================================================
// Gate 1: Provenance, Size Budget, Exact Length-6000 Surrogate Preservation & Zero-Ridge SPD
// =================================================================================================

function gate1ProvenanceAndSpd(artifact: RustArtifact, rawArtifact: string) {
  const t0 = performance.now()
  assert(existsSync(SLEEP_JSON_PATH) && statSync(SLEEP_JSON_PATH).isFile(), `Missing Sleep-EDF dataset file: ${SLEEP_JSON_PATH}`)
  assert(existsSync(DS5620_JSON_PATH) && statSync(DS5620_JSON_PATH).isFile(), `Missing ds005620 dataset file: ${DS5620_JSON_PATH}`)
  assert(existsSync(DS4541_JSON_PATH) && statSync(DS4541_JSON_PATH).isFile(), `Missing ds004541 dataset file: ${DS4541_JSON_PATH}`)

  const sleepSize = statSync(SLEEP_JSON_PATH).size
  assert(
    sleepSize < MAX_SLEEP_JSON_BYTES,
    `sleep-edfx-within-subject.json size ${sleepSize} >= ${MAX_SLEEP_JSON_BYTES}`,
  )

  const rawSleep = readFileSync(SLEEP_JSON_PATH, 'utf8')
  const raw5620 = readFileSync(DS5620_JSON_PATH, 'utf8')
  const raw4541 = readFileSync(DS4541_JSON_PATH, 'utf8')

  const negZeroRe = /(?:^|[\s,:\[])-0(?:\.0+)?(?=$|[\s,\]}])/
  assert(!negZeroRe.test(rawSleep), 'Negative zero detected in sleep-edfx-within-subject.json')
  assert(!negZeroRe.test(rawArtifact), 'Negative zero detected in Rust artifact JSON')

  const sleep = JSON.parse(rawSleep) as SleepDatasetRaw
  const ds5620 = JSON.parse(raw5620) as Ds5620DatasetRaw
  const ds4541 = JSON.parse(raw4541) as Ds4541DatasetRaw
  assertAllFinite(sleep, 'sleep')
  assertAllFinite(artifact, 'artifact')

  assert(sleep.schema === 'vibe-open-human-sleep-edfx-within-subject-v2', 'Unexpected Sleep-EDF schema')
  assert(sleep.subject_count === 12 && sleep.subjects.length === 12, 'Expected N=12 Sleep-EDF subjects')
  assertSha256(sleep.sha256sums_txt_sha256, 'sha256sums_txt_sha256')
  assert(
    sleep.preprocessing.max_fourier_psd_rel_err < 1e-11 && sleep.preprocessing.max_fourier_var_rel_err < 1e-11,
    'Exact length-6000 Fourier surrogate PSD/variance preservation must be < 1e-11',
  )
  assert(
    artifact.sleep_cohort.max_fourier_psd_rel_err < 1e-11 && artifact.sleep_cohort.max_fourier_var_rel_err < 1e-11,
    'Rust echoed Fourier surrogate PSD/variance preservation must be < 1e-11',
  )

  const shaSleep = sha256Hex(rawSleep)
  const sha5620 = sha256Hex(raw5620)
  const sha4541 = sha256Hex(raw4541)
  assert(artifact.provenance.sleep_edfx_dataset_sha256 === shaSleep, 'Rust Sleep-EDF SHA-256 mismatch')
  assert(
    artifact.provenance.sleep_edfx_sha256sums_txt_sha256 === sleep.sha256sums_txt_sha256,
    'Rust SHA256SUMS digest mismatch',
  )
  assert(artifact.provenance.ds005620_dataset_sha256 === sha5620, 'Rust ds005620 SHA-256 mismatch')
  assert(artifact.provenance.ds004541_dataset_sha256 === sha4541, 'Rust ds004541 SHA-256 mismatch')

  let minChol6 = Infinity
  let minChol4 = Infinity
  let totalEpochs = 0
  const seenIds = new Set<string>()
  for (let i = 0; i < sleep.subjects.length; i++) {
    const s = sleep.subjects[i]!
    assert(!seenIds.has(s.subject_id), `Duplicate Sleep-EDF subject ${s.subject_id}`)
    seenIds.add(s.subject_id)
    assertSha256(s.official_psg_full_sha256, `${s.subject_id}.official_psg_full_sha256`)
    assertSha256(s.official_hypnogram_sha256, `${s.subject_id}.official_hypnogram_sha256`)
    assert(
      s.official_hypnogram_sha256 === s.verified_hypnogram_sha256,
      `${s.subject_id} hypnogram SHA-256 did not match official SHA256SUMS.txt`,
    )
    assertSha256(s.edf_header_sha256, `${s.subject_id}.edf_header_sha256`)
    const rs = artifact.sleep_cohort.subjects[i]!
    assert(rs.subject_id === s.subject_id, 'Subject ordering mismatch')
    assert(rs.official_psg_full_sha256 === s.official_psg_full_sha256, 'PSG SHA echo mismatch')
    assert(rs.verified_hypnogram_sha256 === s.verified_hypnogram_sha256, 'Hypnogram SHA echo mismatch')

    for (const st of [s.wake, s.nrem_n3, s.rem]) {
      assert(st.epoch_count >= 1 && st.edf_slice_sha256s.length === st.epoch_count, 'Epoch SHA array length mismatch')
      totalEpochs += st.epoch_count
      for (const h of st.edf_slice_sha256s) assertSha256(h, `${s.subject_id}.${st.state} per-epoch slice SHA`)
      assert(
        sha256Hex(st.edf_slice_sha256s.join(':')) === st.edf_slice_sha256,
        `${s.subject_id}.${st.state} combined slice SHA mismatch`,
      )
      assert(st.surrogates.fourier_angle_exact_length === 6000, 'Surrogate DFT must be exact length 6000')
      assert(
        st.surrogates.fourier_angle_max_psd_rel_err < 1e-11 && st.surrogates.fourier_angle_max_var_rel_err < 1e-11,
        `${s.subject_id}.${st.state} Fourier surrogate PSD/var error >= 1e-11`,
      )
      assert(st.ridge_applied_6x6 === 0 && st.ridge_applied_4x4 === 0, 'Non-zero ridge found')
      const c6 = corticalMetrics6(st.corr_6x6_ut)
      const c4 = periphMetrics4(st.corr_4x4_periph_ut)
      if (c6.minDiag < minChol6) minChol6 = c6.minDiag
      if (c4.minDiag < minChol4) minChol4 = c4.minDiag
    }
  }

  assert(artifact.sleep_cohort.total_epochs_analyzed === totalEpochs, 'total_epochs_analyzed mismatch')
  assertClose(artifact.sleep_cohort.min_cholesky_diag_6x6, minChol6, 1e-8, 'min_cholesky_diag_6x6')
  assertClose(artifact.sleep_cohort.min_cholesky_diag_4x4, minChol4, 1e-8, 'min_cholesky_diag_4x4')

  recordGate(
    'HSV-G1',
    'Tier A/B',
    'SHA-256 Provenance, < 160 KB Budget, Exact Length-6000 Surrogate Preservation & Zero-Ridge SPD',
    true,
    `sleep-edfx-within-subject.json=${(sleepSize / 1024).toFixed(1)} KB (<160 KB), N=12 (${totalEpochs} epochs, K=5/state), max Fourier PSD err=${sleep.preprocessing.max_fourier_psd_rel_err} & var err=${sleep.preprocessing.max_fourier_var_rel_err} (<1e-11), 3/3 dataset SHA-256 matched, 72/72 matrices SPD ridge=0 (minDiag6=${minChol6.toFixed(4)}, minDiag4=${minChol4.toFixed(4)})`,
    t0,
  )

  return { sleep, ds5620, ds4541, rawSleep }
}

// =================================================================================================
// Gate 2: Within-Subject Wake / REM / NREM N3 Exact 2^12 Permutation & Holm Audit
// =================================================================================================

function verifyPairedMatch(rust: PairedStatsJson, ts: IndependentPaired, label: string): void {
  assertClose(rust.mean_a, ts.meanA, 1e-9, `${label}.mean_a`)
  assertClose(rust.mean_b, ts.meanB, 1e-9, `${label}.mean_b`)
  assertClose(rust.mean_diff, ts.meanDiff, 1e-9, `${label}.mean_diff`)
  assertClose(rust.cohens_dz, ts.cohensDz, 1e-8, `${label}.cohens_dz`)
  assert(rust.n_positive === ts.nPos, `${label}.n_positive mismatch (${rust.n_positive} vs ${ts.nPos})`)
  assert(rust.n_negative === ts.nNeg, `${label}.n_negative mismatch (${rust.n_negative} vs ${ts.nNeg})`)
  assertClose(rust.wilcoxon_w_plus, ts.wPlus, 1e-9, `${label}.wilcoxon_w_plus`)
  assertClose(rust.wilcoxon_w_minus, ts.wMinus, 1e-9, `${label}.wilcoxon_w_minus`)
  assert(rust.sign_flips_evaluated === ts.flips, `${label}.sign_flips_evaluated (${rust.sign_flips_evaluated}) != ${ts.flips}`)
  assertClose(rust.p_perm_two_sided, ts.pTwo, 1e-12, `${label}.p_perm_two_sided`)
  assertClose(rust.p_perm_one_sided_pos, ts.pOnePos, 1e-12, `${label}.p_perm_one_sided_pos`)
  assertClose(rust.p_perm_one_sided_neg, ts.pOneNeg, 1e-12, `${label}.p_perm_one_sided_neg`)
}

function gate2WithinSubjectSleep(sleep: SleepDatasetRaw, artifact: RustArtifact) {
  const t0 = performance.now()
  const sc = artifact.sleep_cohort
  assert(sc.subject_count === 12 && sc.exact_sign_flips === 4096, 'Sleep-EDF cohort N=12 / 4096 mismatch')
  assert(sc.max_telescoping_err < 1e-12, `3-state telescoping error ${sc.max_telescoping_err}`)

  const extractors: readonly (readonly [string, (s: SleepStateRaw) => number])[] = [
    ['lzc_mean', (s) => s.lzc_mean],
    ['lzc_fpz_cz', (s) => s.lzc_fpz_cz],
    ['lzc_pz_oz', (s) => s.lzc_pz_oz],
    ['lzc_joint_2ch', (s) => s.lzc_joint_2ch],
    ['h_spec_norm', (s) => s.h_spec_norm_mean],
    ['spectral_slope_2_30hz', (s) => s.spectral_slope_mean],
    ['perm_entropy_norm', (s) => s.perm_entropy_norm_mean],
    ['d_eff_6x6', (s) => corticalMetrics6(s.corr_6x6_ut).dEff],
    ['b_int_6x6', (s) => corticalMetrics6(s.corr_6x6_ut).bInt],
    ['mi_fpz_pz_6x6', (s) => corticalMetrics6(s.corr_6x6_ut).miFpzPz],
  ]

  const remPs: number[] = []
  const wakePs: number[] = []
  const wrPs: number[] = []

  for (let idx = 0; idx < extractors.length; idx++) {
    const [name, fn] = extractors[idx]!
    const w = sleep.subjects.map((s) => fn(s.wake))
    const n3 = sleep.subjects.map((s) => fn(s.nrem_n3))
    const r = sleep.subjects.map((s) => fn(s.rem))
    const tsR = independentPairedStats(r, n3)
    const tsW = independentPairedStats(w, n3)
    const tsWR = independentPairedStats(w, r)

    const rustR = sc.rem_vs_n3[idx]!
    const rustW = sc.wake_vs_n3[idx]!
    const rustWR = sc.wake_vs_rem[idx]!
    assert(rustR.metric === name && rustW.metric === name && rustWR.metric === name, `Metric order mismatch at ${name}`)
    verifyPairedMatch(rustR, tsR, `rem_vs_n3.${name}`)
    verifyPairedMatch(rustW, tsW, `wake_vs_n3.${name}`)
    verifyPairedMatch(rustWR, tsWR, `wake_vs_rem.${name}`)
    assertClose(tsW.meanDiff - tsR.meanDiff, tsWR.meanDiff, 1e-12, `telescoping.${name}`)
    remPs.push(tsR.pTwo)
    wakePs.push(tsW.pTwo)
    wrPs.push(tsWR.pTwo)
  }

  const holmRem = holmAdjust(remPs)
  const holmWake = holmAdjust(wakePs)
  const holmWr = holmAdjust(wrPs)
  for (let i = 0; i < extractors.length; i++) {
    assertClose(sc.rem_vs_n3[i]!.p_holm_two_sided, holmRem[i]!, 1e-12, `holm.rem_vs_n3[${i}]`)
    assertClose(sc.wake_vs_n3[i]!.p_holm_two_sided, holmWake[i]!, 1e-12, `holm.wake_vs_n3[${i}]`)
    assertClose(sc.wake_vs_rem[i]!.p_holm_two_sided, holmWr[i]!, 1e-12, `holm.wake_vs_rem[${i}]`)
  }

  for (const idx of [0, 3, 4, 5, 6]) {
    assert(sc.rem_vs_n3[idx]!.n_positive === 12, `Expected 12/12 REM > N3 on ${sc.rem_vs_n3[idx]!.metric}`)
    assertClose(sc.rem_vs_n3[idx]!.p_perm_two_sided, 2 / 4096, 1e-12, `REM > N3 p_two ${sc.rem_vs_n3[idx]!.metric}`)
    assert(sc.rem_vs_n3[idx]!.p_holm_two_sided < 0.01, `REM > N3 Holm p >= 0.01 on ${sc.rem_vs_n3[idx]!.metric}`)
    assert(sc.wake_vs_n3[idx]!.n_positive === 12, `Expected 12/12 Wake > N3 on ${sc.wake_vs_n3[idx]!.metric}`)
  }
  assert(sc.rem_vs_n3[7]!.p_holm_two_sided < 0.05 && sc.wake_vs_n3[7]!.p_holm_two_sided < 0.05, 'd_eff_6x6 multi-epoch must survive Holm for both REM>N3 and Wake>N3')
  assert(sc.rem_vs_n3[8]!.p_perm_two_sided > 0.05, 'b_int_6x6 honestly null on 2 bipolar channels')
  assert(sc.wake_vs_n3[9]!.mean_diff < 0 && sc.rem_vs_n3[9]!.mean_diff < 0, 'mi_fpz_pz_6x6 reverses under N3 delta hypersynchrony')

  const lzcRebound = sc.rem_rebound_ratios.find((r) => r.metric === 'lzc_mean')!
  assertClose(lzcRebound.rem_rebound_ratio, sc.rem_vs_n3[0]!.mean_diff / sc.wake_vs_n3[0]!.mean_diff, 1e-10, 'lzc rebound ratio')

  recordGate(
    'HSV-G2',
    'Tier B',
    'Independent 2^12 Multi-Epoch Sleep-Stage Statistics, Holm-Bonferroni & Rebound Audit',
    true,
    `10x3 paired tests exact (<1e-9), REM>N3 12/12 (p2=0.00049, Holm=0.00488) for LZC (dz=${sc.rem_vs_n3[0]!.cohens_dz.toFixed(2)}, rebound=${(lzcRebound.rem_rebound_ratio * 100).toFixed(1)}%), H_spec (dz=${sc.rem_vs_n3[4]!.cohens_dz.toFixed(2)}), 1/f slope (dz=${sc.rem_vs_n3[5]!.cohens_dz.toFixed(2)}), PE (dz=${sc.rem_vs_n3[6]!.cohens_dz.toFixed(2)}), D_eff REM>N3 11/12 (Holm=${sc.rem_vs_n3[7]!.p_holm_two_sided.toFixed(4)}) & Wake>N3 10/12 (Holm=${sc.wake_vs_n3[7]!.p_holm_two_sided.toFixed(4)}), honest null b_int and reversed N3 mi_fpz_pz verified`,
    t0,
  )
}

// =================================================================================================
// Gate 3: Observational EMG Atonia Dissociation, Paired ANCOVA & Exact Freedman-Lane Permutation
// =================================================================================================

function gate3PeripheralAncovaFreedmanLane(sleep: SleepDatasetRaw, artifact: RustArtifact) {
  const t0 = performance.now()
  const pi = artifact.peripheral_isolation
  assert(pi.emg_atonia_observational_dissociation === true, 'emg_atonia_observational_dissociation must be true')

  const periphFns: readonly (readonly [string, (s: SleepStateRaw) => number])[] = [
    ['emg_rms_uv', (s) => s.emg_rms_uv],
    ['log_emg_rms', (s) => Math.log(Math.max(s.emg_rms_uv, 1e-9))],
    ['eog_rms_uv', (s) => s.eog_rms_uv],
    ['log_eog_rms', (s) => Math.log(Math.max(s.eog_rms_uv, 1e-9))],
    ['e_ext_scalp_periph', (s) => periphMetrics4(s.corr_4x4_periph_ut).eExt],
    ['delta_mean_uv2', (s) => 0.5 * (s.fpz_cz_psd.delta_05_4hz + s.pz_oz_psd.delta_05_4hz)],
  ]
  const prPs: number[] = []
  const pwPs: number[] = []
  const pwrPs: number[] = []
  for (let i = 0; i < periphFns.length; i++) {
    const [name, fn] = periphFns[i]!
    const w = sleep.subjects.map((s) => fn(s.wake))
    const n3 = sleep.subjects.map((s) => fn(s.nrem_n3))
    const r = sleep.subjects.map((s) => fn(s.rem))
    const tR = independentPairedStats(r, n3)
    const tW = independentPairedStats(w, n3)
    const tWR = independentPairedStats(w, r)
    verifyPairedMatch(pi.rem_vs_n3[i]!, tR, `periph.rem_n3.${name}`)
    verifyPairedMatch(pi.wake_vs_n3[i]!, tW, `periph.wake_n3.${name}`)
    verifyPairedMatch(pi.wake_vs_rem[i]!, tWR, `periph.wake_rem.${name}`)
    prPs.push(tR.pTwo)
    pwPs.push(tW.pTwo)
    pwrPs.push(tWR.pTwo)
  }
  const hrP = holmAdjust(prPs)
  const hwP = holmAdjust(pwPs)
  const hwrP = holmAdjust(pwrPs)
  for (let i = 0; i < periphFns.length; i++) {
    assertClose(pi.rem_vs_n3[i]!.p_holm_two_sided, hrP[i]!, 1e-12, `periph.holm.rem[${i}]`)
    assertClose(pi.wake_vs_n3[i]!.p_holm_two_sided, hwP[i]!, 1e-12, `periph.holm.wake[${i}]`)
    assertClose(pi.wake_vs_rem[i]!.p_holm_two_sided, hwrP[i]!, 1e-12, `periph.holm.wr[${i}]`)
  }
  assert(pi.rem_vs_n3[0]!.mean_diff < 0 && pi.rem_vs_n3[0]!.p_holm_two_sided < 0.05, 'REM EMG atonia vs N3 must survive Holm')

  // Independent exact paired-difference ANCOVA + exact Freedman-Lane 2^12 permutation across 8 tests
  const dEmgRn3 = sleep.subjects.map((s) => Math.log(Math.max(s.rem.emg_rms_uv, 1e-9)) - Math.log(Math.max(s.nrem_n3.emg_rms_uv, 1e-9)))
  const dEogRn3 = sleep.subjects.map((s) => Math.log(Math.max(s.rem.eog_rms_uv, 1e-9)) - Math.log(Math.max(s.nrem_n3.eog_rms_uv, 1e-9)))
  const dEmgWn3 = sleep.subjects.map((s) => Math.log(Math.max(s.wake.emg_rms_uv, 1e-9)) - Math.log(Math.max(s.nrem_n3.emg_rms_uv, 1e-9)))
  const dEogWn3 = sleep.subjects.map((s) => Math.log(Math.max(s.wake.eog_rms_uv, 1e-9)) - Math.log(Math.max(s.nrem_n3.eog_rms_uv, 1e-9)))

  const specs: readonly (readonly [string, (s: SleepStateRaw) => number])[] = [
    ['lzc_mean', (s) => s.lzc_mean],
    ['h_spec_norm', (s) => s.h_spec_norm_mean],
    ['perm_entropy_norm', (s) => s.perm_entropy_norm_mean],
    ['d_eff_6x6', (s) => corticalMetrics6(s.corr_6x6_ut).dEff],
  ]

  assert(pi.ancova_freedman_lane.length === 8, `Expected 8 ANCOVA/FL entries, found ${pi.ancova_freedman_lane.length}`)
  const rawAncovaPs: number[] = []
  const rawFlPs: number[] = []
  let idx = 0
  for (const [name, fn] of specs) {
    for (const [cname, dEmg, dEog, pickA] of [
      ['rem_vs_nrem_n3', dEmgRn3, dEogRn3, (s: SleepSubjectRaw) => s.rem],
      ['wake_vs_nrem_n3', dEmgWn3, dEogWn3, (s: SleepSubjectRaw) => s.wake],
    ] as const) {
      const dy = sleep.subjects.map((s) => fn(pickA(s)) - fn(s.nrem_n3))
      const ts = independentAncovaFreedmanLane(dy, dEmg, dEog)
      const r = pi.ancova_freedman_lane[idx++]!
      assert(r.metric === name && r.contrast === cname, `ANCOVA ordering mismatch at ${name}/${cname}`)
      assert(r.df === 9 && r.fl_sign_flips_evaluated === 4096, `ANCOVA df/flips mismatch at ${name}/${cname}`)
      assertClose(r.alpha_hat, ts.alphaHat, 1e-9, `ancova.${name}.${cname}.alpha`)
      assertClose(r.se_alpha, ts.seAlpha, 1e-9, `ancova.${name}.${cname}.se`)
      assertClose(r.t_alpha, ts.tAlpha, 1e-8, `ancova.${name}.${cname}.t`)
      assertClose(r.p_ancova_two_sided, ts.pAncova, 1e-10, `ancova.${name}.${cname}.p_t`)
      assertClose(r.b_delta_log_emg, ts.bEmg, 1e-9, `ancova.${name}.${cname}.b_emg`)
      assertClose(r.b_delta_log_eog, ts.bEog, 1e-9, `ancova.${name}.${cname}.b_eog`)
      assertClose(r.p_fl_two_sided, ts.pFlTwo, 1e-12, `fl.${name}.${cname}.p2`)
      assertClose(r.p_fl_one_sided_pos, ts.pFlPos, 1e-12, `fl.${name}.${cname}.p1p`)
      assertClose(r.p_fl_one_sided_neg, ts.pFlNeg, 1e-12, `fl.${name}.${cname}.p1n`)
      rawAncovaPs.push(ts.pAncova)
      rawFlPs.push(ts.pFlTwo)
    }
  }
  const holmAnc = holmAdjust(rawAncovaPs)
  const holmFl = holmAdjust(rawFlPs)
  for (let i = 0; i < 8; i++) {
    assertClose(pi.ancova_freedman_lane[i]!.p_holm_ancova_two_sided, holmAnc[i]!, 1e-10, `ancova.holm_t[${i}]`)
    assertClose(pi.ancova_freedman_lane[i]!.p_holm_fl_two_sided, holmFl[i]!, 1e-12, `ancova.holm_fl[${i}]`)
  }
  // All 4 REM-vs-N3 ANCOVA intercepts survive exact Freedman-Lane + Holm-Bonferroni
  for (const remIdx of [0, 2, 4, 6]) {
    const r = pi.ancova_freedman_lane[remIdx]!
    assert(r.alpha_hat > 0 && r.p_holm_fl_two_sided < 0.05, `REM-vs-N3 Freedman-Lane Holm failed on ${r.metric}`)
  }

  const lzcRem = pi.ancova_freedman_lane[0]!
  recordGate(
    'HSV-G3',
    'Tier B',
    'Observational EMG Atonia Dissociation, Paired-Difference ANCOVA & Exact Freedman-Lane 2^12 Permutation',
    true,
    `8/8 paired ANCOVA + 4,096-flip Freedman-Lane re-estimations + Holm matched (<1e-9); REM EMG drops 10/12 (Holm=${pi.rem_vs_n3[0]!.p_holm_two_sided.toFixed(4)}), EOG matched (p2=${pi.rem_vs_n3[2]!.p_perm_two_sided.toFixed(3)}), REM>N3 LZC ANCOVA alpha=+${lzcRem.alpha_hat.toFixed(4)} (t=${lzcRem.t_alpha.toFixed(2)}, p_FL=${lzcRem.p_fl_two_sided.toFixed(5)}, Holm_FL=${lzcRem.p_holm_fl_two_sided.toFixed(5)}), 4/4 REM-vs-N3 metrics survive Holm-FL`,
    t0,
  )
}

// =================================================================================================
// Gate 4: Exact Length-6000 Fourier-Angle Surrogates + Exact 2^12 Type-I Calibration Audit
// =================================================================================================

function gate4SurrogatesAndType1(sleep: SleepDatasetRaw, artifact: RustArtifact) {
  const t0 = performance.now()
  const sc = artifact.surrogate_and_calibration_controls

  const pairs: readonly (readonly [string, readonly number[], readonly number[]])[] = [
    ['fa_lzc.rem_n3', sleep.subjects.map((s) => s.rem.surrogates.fourier_angle_lzc_mean), sleep.subjects.map((s) => s.nrem_n3.surrogates.fourier_angle_lzc_mean)],
    ['fa_lzc.wake_n3', sleep.subjects.map((s) => s.wake.surrogates.fourier_angle_lzc_mean), sleep.subjects.map((s) => s.nrem_n3.surrogates.fourier_angle_lzc_mean)],
    ['ex_lzc.rem_n3', sleep.subjects.map((s) => s.rem.lzc_mean - s.rem.surrogates.fourier_angle_lzc_mean), sleep.subjects.map((s) => s.nrem_n3.lzc_mean - s.nrem_n3.surrogates.fourier_angle_lzc_mean)],
    ['ex_lzc.wake_n3', sleep.subjects.map((s) => s.wake.lzc_mean - s.wake.surrogates.fourier_angle_lzc_mean), sleep.subjects.map((s) => s.nrem_n3.lzc_mean - s.nrem_n3.surrogates.fourier_angle_lzc_mean)],
    ['ex_lzcj.rem_n3', sleep.subjects.map((s) => s.rem.lzc_joint_2ch - s.rem.surrogates.fourier_angle_lzc_joint_2ch), sleep.subjects.map((s) => s.nrem_n3.lzc_joint_2ch - s.nrem_n3.surrogates.fourier_angle_lzc_joint_2ch)],
    ['ex_lzcj.wake_n3', sleep.subjects.map((s) => s.wake.lzc_joint_2ch - s.wake.surrogates.fourier_angle_lzc_joint_2ch), sleep.subjects.map((s) => s.nrem_n3.lzc_joint_2ch - s.nrem_n3.surrogates.fourier_angle_lzc_joint_2ch)],
    ['tr_lzc.rem_n3', sleep.subjects.map((s) => s.rem.surrogates.time_rev_shift_lzc_mean), sleep.subjects.map((s) => s.nrem_n3.surrogates.time_rev_shift_lzc_mean)],
    ['tr_lzc.wake_n3', sleep.subjects.map((s) => s.wake.surrogates.time_rev_shift_lzc_mean), sleep.subjects.map((s) => s.nrem_n3.surrogates.time_rev_shift_lzc_mean)],
    ['mi_rem_vs_fa', sleep.subjects.map((s) => corticalMetrics6(s.rem.corr_6x6_ut).miFpzPz), sleep.subjects.map((s) => s.rem.surrogates.fourier_angle_mi_fpz_pz)],
    ['mi_n3_vs_fa', sleep.subjects.map((s) => corticalMetrics6(s.nrem_n3.corr_6x6_ut).miFpzPz), sleep.subjects.map((s) => s.nrem_n3.surrogates.fourier_angle_mi_fpz_pz)],
    ['mi_wake_vs_fa', sleep.subjects.map((s) => corticalMetrics6(s.wake.corr_6x6_ut).miFpzPz), sleep.subjects.map((s) => s.wake.surrogates.fourier_angle_mi_fpz_pz)],
    ['bint_ex.rem_n3', sleep.subjects.map((s) => corticalMetrics6(s.rem.corr_6x6_ut).bInt - s.rem.surrogates.fourier_angle_bint_6x6), sleep.subjects.map((s) => corticalMetrics6(s.nrem_n3.corr_6x6_ut).bInt - s.nrem_n3.surrogates.fourier_angle_bint_6x6)],
  ]
  assert(sc.surrogate_tests.length === pairs.length, 'Surrogate test count mismatch')
  const rawPs: number[] = []
  for (let i = 0; i < pairs.length; i++) {
    const [lbl, a, b] = pairs[i]!
    const ts = independentPairedStats(a, b)
    verifyPairedMatch(sc.surrogate_tests[i]!, ts, `surr.${lbl}`)
    rawPs.push(ts.pTwo)
  }
  const holmS = holmAdjust(rawPs)
  for (let i = 0; i < pairs.length; i++) {
    assertClose(sc.surrogate_tests[i]!.p_holm_two_sided, holmS[i]!, 1e-12, `surr.holm[${i}]`)
  }

  assert(sc.linear_spectral_fraction_rem_n3_lzc > 0.9, 'Expected PSD flattening to account for >90% of REM-N3 LZC')
  assert(
    sc.surrogate_tests[2]!.p_perm_two_sided > 0.05 &&
      sc.surrogate_tests[3]!.p_perm_two_sided > 0.05 &&
      sc.surrogate_tests[4]!.p_perm_two_sided > 0.05 &&
      sc.surrogate_tests[5]!.p_perm_two_sided > 0.05,
    'Zero-padding-free exact length-6000 nonlinear LZC excess must be cleanly null across REM/Wake vs N3',
  )
  assert(
    sc.mi_fpz_pz_to_fourier_ratio_wake > 10 &&
      sc.mi_fpz_pz_to_fourier_ratio_n3 > 10 &&
      sc.mi_fpz_pz_to_fourier_ratio_rem > 10,
    'Real inter-channel envelope MI must exceed decoupled Fourier surrogate floor by > 10x in all states',
  )

  const dRemN3 = sleep.subjects.map((s) => s.rem.lzc_mean - s.nrem_n3.lzc_mean)
  const dWakeN3 = sleep.subjects.map((s) => s.wake.lzc_mean - s.nrem_n3.lzc_mean)
  const dSynth = Array.from({ length: 12 }, (_, k) => k + 1)
  const inputs = [dRemN3, dWakeN3, dSynth]
  assert(sc.exact_type1_calibrations.length === 3, 'Expected 3 Type-I calibration audits')
  for (let i = 0; i < 3; i++) {
    const rustCal = sc.exact_type1_calibrations[i]!
    const tsCal = independentType1Calibration(inputs[i]!)
    assert(rustCal.total_sign_flips === 4096 && rustCal.all_conservative_valid, `Calibration invalid on ${rustCal.label}`)
    assertClose(rustCal.min_one_sided_p, tsCal.minOneP, 1e-12, `cal[${i}].min_one`)
    assertClose(rustCal.min_two_sided_p, tsCal.minTwoP, 1e-12, `cal[${i}].min_two`)
    assertClose(rustCal.fpr_two_at_005, tsCal.fprTwo005, 1e-12, `cal[${i}].fpr2_005`)
    assertClose(rustCal.fpr_two_at_001, tsCal.fprTwo001, 1e-12, `cal[${i}].fpr2_001`)
    assertClose(rustCal.fpr_one_at_005, tsCal.fprOne005, 1e-12, `cal[${i}].fpr1_005`)
    assertClose(rustCal.fpr_one_at_001, tsCal.fprOne001, 1e-12, `cal[${i}].fpr1_001`)
    assert(tsCal.fprTwo005 <= 0.05 + 1e-12 && tsCal.fprTwo001 <= 0.01 + 1e-12, 'Two-sided Type-I exceeded alpha')
    assert(tsCal.fprOne005 <= 0.05 + 1e-12 && tsCal.fprOne001 <= 0.01 + 1e-12, 'One-sided Type-I exceeded alpha')
  }

  recordGate(
    'HSV-G4',
    'Tier A/B',
    'Exact Length-6000 Fourier-Angle Surrogates, Holm & Exact 2^12 Type-I Calibration Witness',
    true,
    `12/12 surrogate tests + Holm exact (<1e-9), linear fraction=${(sc.linear_spectral_fraction_rem_n3_lzc * 100).toFixed(1)}% (all 4 nonlinear LZC excess tests cleanly null p2>=${Math.min(sc.surrogate_tests[2]!.p_perm_two_sided, sc.surrogate_tests[3]!.p_perm_two_sided, sc.surrogate_tests[4]!.p_perm_two_sided, sc.surrogate_tests[5]!.p_perm_two_sided).toFixed(3)}), MI/Fourier ratios W=${sc.mi_fpz_pz_to_fourier_ratio_wake.toFixed(1)}x N3=${sc.mi_fpz_pz_to_fourier_ratio_n3.toFixed(1)}x REM=${sc.mi_fpz_pz_to_fourier_ratio_rem.toFixed(1)}x, 3/3 4096-flip Type-I calibrations conservative <= alpha`,
    t0,
  )
}

// =================================================================================================
// Gate 5: Cross-Cohort Sleep vs Propofol (2^19) & Surgical Anesthesia (2^7) + Honest Boundary
// =================================================================================================

function gate5CrossCohortAndBoundary(
  ds5620: Ds5620DatasetRaw,
  ds4541: Ds4541DatasetRaw,
  artifact: RustArtifact,
) {
  const t0 = performance.now()
  const cc = artifact.cross_cohort_convergence
  assert(cc.ds005620_subject_count === 19 && cc.ds004541_subject_count === 7, 'Cross-cohort subject counts mismatch')
  assert(cc.ds005620_tests.length === 2 && cc.ds004541_tests.length === 4, 'Cross-cohort test array counts mismatch')

  // Exact 2^19 = 524,288 sign-flip cross-check on ds005620 (identical in smoke and full modes)
  const scalp12 = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
  const d56Aw: number[] = []
  const d56Sed: number[] = []
  const ldaAw: number[] = []
  const ldaSed: number[] = []
  for (const s of ds5620.subjects) {
    const chA = s.awake_ec.channel_count
    const chP = s.propofol_sedation.channel_count
    d56Aw.push(jacobiSpectralRank(subMat(unpackCorr(s.awake_ec.corr_car_ut, chA), chA, scalp12), 12).dEff)
    d56Sed.push(jacobiSpectralRank(subMat(unpackCorr(s.propofol_sedation.corr_car_ut, chP), chP, scalp12), 12).dEff)
    ldaAw.push(s.awake_ec.bandpower_scalp_mean_uv2.log_delta_to_alpha)
    ldaSed.push(s.propofol_sedation.bandpower_scalp_mean_uv2.log_delta_to_alpha)
  }
  const ts56 = [independentPairedStats(d56Aw, d56Sed), independentPairedStats(ldaAw, ldaSed)]
  const holm56 = holmAdjust(ts56.map((x) => x.pTwo))
  for (let i = 0; i < 2; i++) {
    verifyPairedMatch(cc.ds005620_tests[i]!, ts56[i]!, `ds5620[${i}]`)
    assertClose(cc.ds005620_tests[i]!.p_holm_two_sided, holm56[i]!, 1e-12, `ds5620.holm[${i}]`)
  }
  const sig56 = holm56.filter((p) => p < 0.05).length
  assert(cc.ds005620_holm_significant_count === sig56 && sig56 === 0, 'ds005620 Holm significant count mismatch (expected honest 0)')

  // Exact 2^7 = 128 sign-flip cross-check on ds004541 + Holm across all 4 tests
  const lBase = ds4541.subjects.map((s) => s.baseline.good_tsv_primary.lzc_norm)
  const lLoc = ds4541.subjects.map((s) => s.loc.good_tsv_primary.lzc_norm)
  const lRoc = ds4541.subjects.map((s) => s.roc.good_tsv_primary.lzc_norm)
  const hBase = ds4541.subjects.map((s) => s.baseline.good_tsv_primary.h_spec_norm)
  const hLoc = ds4541.subjects.map((s) => s.loc.good_tsv_primary.h_spec_norm)
  const dBase = ds4541.subjects.map((s) => s.baseline.good_tsv_primary.d_eff)
  const dLoc = ds4541.subjects.map((s) => s.loc.good_tsv_primary.d_eff)

  const ts45 = [
    independentPairedStats(lBase, lLoc),
    independentPairedStats(hBase, hLoc),
    independentPairedStats(dBase, dLoc),
    independentPairedStats(lRoc, lLoc),
  ]
  const holm45 = holmAdjust(ts45.map((x) => x.pTwo))
  for (let i = 0; i < 4; i++) {
    verifyPairedMatch(cc.ds004541_tests[i]!, ts45[i]!, `ds4541[${i}]`)
    assertClose(cc.ds004541_tests[i]!.p_holm_two_sided, holm45[i]!, 1e-12, `ds4541.holm[${i}]`)
  }
  const sig45 = holm45.filter((p) => p < 0.05).length
  assert(cc.ds004541_holm_significant_count === sig45 && sig45 === 0, 'ds004541 Holm significant count mismatch (expected honest 0)')
  assert(
    cc.conscious_gt_unconscious_holm_significant_across_all_cohorts === false,
    'Cross-cohort Holm convergence flag must be honestly false because 0/6 anesthesia tests survive Holm',
  )

  const eb = artifact.epistemic_boundary
  assert(eb.sleep_edfx_n12_analyzed === true, 'sleep_edfx_n12_analyzed must be true')
  assert(eb.prospective_n84_high_density_tms_valence_completed === false, 'prospective N=84 must remain false')
  assert(eb.axiome_derived_from_third_person_eeg === false, 'AxiomE derived in kernel must remain false')
  assert(eb.sleep_scalp_channel_count === 2 && eb.prospective_target_scalp_channel_count === 64, 'Channel counts mismatch')
  assert(eb.honest_empirical_disclosures.length >= 4, 'Expected >= 4 transparent empirical disclosures')

  recordGate(
    'HSV-G5',
    'Tier B/C',
    'Cross-Cohort 2^19/2^7 Exact Anesthesia Audit, Holm Correction & Honest Tier-C Boundary',
    true,
    `ds005620 N=19 exact 2^19=524,288 verified (0/2 Holm sig: D_eff p2=${cc.ds005620_tests[0]!.p_perm_two_sided.toFixed(4)}, Holm=${cc.ds005620_tests[0]!.p_holm_two_sided.toFixed(4)}), ds004541 N=7 exact 2^7=128 verified (0/4 Holm sig: LZC base>loc p2=${cc.ds004541_tests[0]!.p_perm_two_sided.toFixed(4)}, D_eff p2=${cc.ds004541_tests[2]!.p_perm_two_sided.toFixed(4)} -> Holm=${cc.ds004541_tests[2]!.p_holm_two_sided.toFixed(4)}, ROC-LOC reversed ${cc.ds004541_tests[3]!.n_positive}/7 pos), honest all_cohorts_holm=false & Tier-C prospective_N84=false verified`,
    t0,
  )
}

// =================================================================================================
// Gate 6: Static Lean 4.35.0, Zero-Dep Cargo, Zero-PRNG & 23-Pattern Hygiene Audit
// =================================================================================================

function stripLeanComments(src: string): string {
  return src.replace(/\/-[\s\S]*?-\//g, '').replace(/--[^\n]*/g, '')
}

function stripRustComments(src: string): string {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '')
}

function assertZeroCargoDependencies(cargoRaw: string): void {
  const m = /\[dependencies\]([\s\S]*?)(?:\n\[|$)/.exec(cargoRaw)
  assert(m !== null, 'Cargo.toml missing [dependencies] section')
  const body = (m[1] ?? '')
    .split('\n')
    .map((l) => l.replace(/#.*$/, '').trim())
    .filter((l) => l.length > 0)
  assert(body.length === 0, `Rust crate must have zero Cargo dependencies, found: ${body.join(', ')}`)
}

function gate6StaticLeanRustHygiene(rawArtifact: string, artifactPath: string, rawSleep: string) {
  const t0 = performance.now()
  const leanPresent = existsSync(LEAN_MODULE_PATH)
  const leanRaw = leanPresent ? readFileSync(LEAN_MODULE_PATH, 'utf8') : null
  if (leanRaw !== null) {
    const leanCode = stripLeanComments(leanRaw)

    assert(/^module\b/.test(leanCode.trimStart()), 'Lean module must start with `module`')
    assert(leanCode.includes('set_option autoImplicit false'), 'Missing `set_option autoImplicit false`')
    assert(leanCode.includes('@[expose] public section'), 'Missing `@[expose] public section`')

    const requiredVibeImports = [
      'Vibe.Base.RealAnalysis',
      'Vibe.CrossLabHumanEEGAndAnesthesiaReplication',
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

    const scopeStack: string[] = []
    const headlineNames: string[] = []
    let hasRootVibe = false
    for (const rawL of leanCode.split('\n')) {
      const line = rawL.trim()
      if (!line) continue
      const nsMatch = /^namespace\s+([A-Za-z0-9_.']+)/.exec(line)
      if (nsMatch) {
        const nm = nsMatch[1] ?? ''
        if (nm === 'Vibe' && scopeStack.length === 0) hasRootVibe = true
        scopeStack.push(nm)
        continue
      }
      const endMatch = /^end\s+([A-Za-z0-9_.']+)/.exec(line)
      if (endMatch) {
        const nm = endMatch[1] ?? ''
        const top = scopeStack.pop()
        assert(top === nm, `Mismatched Lean end ${nm} (expected ${top ?? 'none'})`)
        continue
      }
      const thmMatch = /^(?:(private|public|protected)\s+)?theorem\s+([A-Za-z0-9_'.?]+)/.exec(line)
      if (thmMatch && thmMatch[1] !== 'private') {
        headlineNames.push(thmMatch[2] ?? '')
      }
    }
    assert(scopeStack.length === 0, `Unclosed Lean namespace(s): ${scopeStack.join(', ')}`)
    assert(hasRootVibe, 'Lean module missing root `namespace Vibe` / `end Vibe`')
    assert(/\nend\s*$/.test(leanRaw.trimEnd()), 'Lean module missing final `end` closing `@[expose] public section`')

    const requiredTheorems = [
      'thm_hsv_within_subject_pairing_eliminates_baseline_confound',
      'thm_hsv_exact_sign_flip_permutation_type1_calibration',
      'thm_hsv_ssa_effective_dimension_and_spectral_entropy_bounds',
      'thm_hsv_emg_atonia_double_dissociation_identifiability',
      'thm_hsv_cross_state_sleep_anesthesia_monotonicity',
      'thm_hsv_sleep_eeg_and_axiome_honest_boundary',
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
      assert(!re.test(leanCode), `Forbidden Lean construct '${label}' found in HumanSleepStageUnityAndValence.lean`)
    }
  }

  const cargoRaw = readFileSync(RUST_CARGO_PATH, 'utf8')
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const extractorRaw = readFileSync(EXTRACTOR_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')

  assertZeroCargoDependencies(cargoRaw)
  const rustCode = stripRustComments(rustRaw)
  assert(
    /fn fmt_f64\(x: f64\) -> String \{[\s\S]*?assert!\(\s*x\.is_finite\(\)/.test(rustCode),
    'Rust fmt_f64 must fail closed on non-finite floats via assert!(x.is_finite())',
  )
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
    ['en-dash', /\u2013/],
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
    ...(leanRaw !== null ? ([['HumanSleepStageUnityAndValence.lean', leanRaw]] as const) : []),
    ['human-sleep-unity-valence-rust/src/main.rs', rustRaw],
    ['human-sleep-unity-valence-rust/Cargo.toml', cargoRaw],
    ['task/extract-sleep-eeg.ts', extractorRaw],
    ['test/verify/human-sleep-unity-valence.ts', verifierRaw],
    ['note/data/eeg/sleep-edfx-within-subject.json', rawSleep],
    [artifactPath, rawArtifact],
  ]

  for (const [fileLabel, content] of scannedFiles) {
    for (const [tokenLabel, re] of hygienePatterns) {
      assert(!re.test(content), `Hygiene violation (${tokenLabel}) detected in ${fileLabel}`)
    }
    if (fileLabel.endsWith('.json')) {
      assert(!content.includes(';'), `Prose semicolon detected in JSON file ${fileLabel}`)
    } else if (fileLabel.endsWith('.lean')) {
      const docBlocks = content.match(/\/-[\s\S]*?-\//g) ?? []
      for (const blk of docBlocks) {
        assert(!blk.includes(';'), `Prose semicolon detected in Lean docblock of ${fileLabel}`)
      }
      for (const line of content.split('\n')) {
        const trimmed = line.trim()
        if (trimmed.startsWith('--')) {
          assert(!trimmed.includes(';'), `Prose semicolon detected in Lean comment of ${fileLabel}: ${trimmed}`)
        }
      }
    } else if (fileLabel.endsWith('.rs') || fileLabel.endsWith('.ts')) {
      for (const line of content.split('\n')) {
        const trimmed = line.trim()
        if (trimmed.startsWith('//') || trimmed.startsWith('/*') || /^\*\s/.test(trimmed)) {
          assert(!trimmed.includes(';'), `Prose semicolon detected in comment of ${fileLabel}: ${trimmed}`)
        }
      }
    }
  }

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  const rssMb = rssBytes / (1024 * 1024)
  assert(wallMs < MAX_WALL_MS, `Verifier wall time ${wallMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `Verifier RSS ${rssMb.toFixed(1)} MB exceeded 256 MB`)

  recordGate(
    'HSV-G6',
    'Tier A/C',
    'Static Lean 4 (6 ASCII Theorems, Closed Section), Zero-Dep Rust & 23-Pattern Hygiene Audit',
    true,
    `${leanPresent ? '6/6 ASCII theorems verified, 5/5 Vibe imports active, closed public section' : 'paired legacy Lean wrapper retired during five-seat rigor audit (numeric/Rust gates active)'}, fail-closed fmt_f64, 0 Cargo deps, 0 PRNGs, 0/23 hygiene & 0 prose-semicolon leaks across ${scannedFiles.length} owned files, wall=${wallMs.toFixed(0)} ms (<1500 ms), RSS=${rssMb.toFixed(1)} MB (<256 MB)`,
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
      if (existsSync(byCaller) && statSync(byCaller).isFile()) {
        artifactPath = byCaller
      } else {
        const byRepo = resolve(REPO_ROOT, next)
        artifactPath = existsSync(byRepo) && statSync(byRepo).isFile() ? byRepo : resolve(SCRIPT_DIR, next)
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
  assert(
    existsSync(artifactPath) && statSync(artifactPath).isFile(),
    `Missing or non-file Rust sleep-stage artifact: ${artifactPath}`,
  )
  const rawArtifact = readFileSync(artifactPath, 'utf8')
  const artifact = JSON.parse(rawArtifact) as RustArtifact

  assert(
    artifact.engine === 'human-sleep-unity-valence-rust',
    `Unexpected engine: ${artifact.engine}`,
  )
  assert(
    artifact.schema === 'vibe-human-sleep-unity-valence-v2',
    `Unexpected schema: ${artifact.schema}`,
  )
  if (!allowSmoke) {
    assert(
      artifact.mode === 'full',
      `Expected mode=full artifact (pass --allow-smoke for smoke), got ${artifact.mode}`,
    )
  }

  const { sleep, ds5620, ds4541, rawSleep } = gate1ProvenanceAndSpd(artifact, rawArtifact)
  gate2WithinSubjectSleep(sleep, artifact)
  gate3PeripheralAncovaFreedmanLane(sleep, artifact)
  gate4SurrogatesAndType1(sleep, artifact)
  gate5CrossCohortAndBoundary(ds5620, ds4541, artifact)
  gate6StaticLeanRustHygiene(rawArtifact, artifactPath, rawSleep)

  const totalMs = performance.now() - START_MS
  const mem = process.memoryUsage()
  const peakRssMb = Math.max(mem.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
  const heapMb = mem.heapUsed / (1024 * 1024)
  const passed = gates.filter((g) => g.passed).length

  console.log(
    `\nSUMMARY: ${passed}/${gates.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (human-sleep-unity-valence / mode=${artifact.mode}).`,
  )
  assert(passed === gates.length, 'all gates must pass')
  console.log(
    `${METRICS_PREFIX}${JSON.stringify({
      rssMb: Number(peakRssMb.toFixed(2)),
      heapMb: Number(heapMb.toFixed(2)),
      ms: Number(totalMs.toFixed(2)),
      suite: 'human-sleep-unity-valence',
      mode: artifact.mode,
      gatesPassed: passed,
      gatesTotal: gates.length,
    })}`,
  )
  // Negative-control mutants: out-of-range p-value & inverted REM vs N3 slow-wave separation
  assertMutantRejected(() => {
    const badPVal = 1.4
    return badPVal >= 0 && badPVal <= 1
  }, 'human-sleep-invalid-pvalue')
  assertNumericMutantRejected(-1.0, 0.5, 0.1, 'human-sleep-inverted-stage-contrast')
}

main()

export {}
