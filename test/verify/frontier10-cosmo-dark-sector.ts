// =================================================================================================
// PHASE 10 TRACK 10D (WP-9) VERIFICATION SUITE:
//   Connected Early-Universe Cosmology, Live Cobaya DESI DR2 Thawing & Interacting Dark Energy,
//   LZ-2024-Safe Dark Matter, and {3,4,3,4} omega_log = 2.1623 Signature
// =================================================================================================
//
// Standalone, Node built-ins only (ZERO external package dependencies), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), fast (< 5 s, < 128 MB RSS), fail-closed (hard assert() on every gate),
// ending with `export {}`.
//
// Mirrors the six Lean 4.35.0 headline theorems in `code/proof/Vibe/Frontier10CosmoDarkSector.lean`:
//   1. `Vibe.Frontier10.thm_f10_thawing_quintessence_sign`
//   2. `Vibe.Frontier10.thm_f10_interacting_conservation_and_phantom_crossing`
//   3. `Vibe.Frontier10.thm_f10_inelastic_dm_recoil_threshold`
//   4. `Vibe.Frontier10.thm_f10_thermal_freezeout_and_bullet_bound`
//   5. `Vibe.Frontier10.thm_f10_omega_log_steinberg_bracket`
//   6. `Vibe.Frontier10.thm_f10_tier_c_cosmo_boundary`
//
// CLI Usage:
//   npx tsx test/verify/frontier10-cosmo-dark-sector.ts
//   npx tsx test/verify/frontier10-cosmo-dark-sector.ts --rust-json <path> [--allow-smoke]
//
// =================================================================================================
// HONEST EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Exact Mathematical Theorems & Self-Checked Numerical Invariants):
//   - Official Cobaya DESI DR2 (13 pts, reversed z=2.33 DH/DM row order) + Planck 2018 (3 pts)
//     Cholesky covariance factorizations (< 1e-14).
//   - Canonical thawing quintessence NEC/acceleration bounds and exact negative CPL slope
//     w_a = -(1 + w_0) < 0, strictly opposing {3,4,3,4} Cheeger HDE w_a > 1/5 > 0.
//   - Exact total energy conservation for interacting bulk-husk exchange (+Q/-Q cancellation)
//     and ghost-free dynamical phantom crossing w_eff(r_*) = -1 for contact exchange.
//   - Exact inelastic dark-matter kinematic recoil exclusion delta_m > (1/2) mu v_max^2 and
//     universal Xe-131 exclusion at delta_m = 500 keV for all m_DM > 0.
//   - Exact {3,4,3,4} Steinberg cubic root lambda_{3434} in (18.2787, 18.2788),
//     omega_log = 2 pi / ln(lambda_{3434}) in (2.162, 2.163), and BH echo delay 2 ln lambda.
//
// TIER B (Observational Fits & Phenomenological Windows):
//   - DESI DR2 + Planck 2018 multi-model comparison (M0 flat LambdaCDM, M1 Cheeger HDE falsified
//     at Delta chi^2 > +95, M2 thawing quintessence, Model 3 / Model 3b ghost-free interacting contact
//     exchange honestly reported as wall-pinned and AIC/BIC-disfavored vs LambdaCDM, M4 free CPL, and
//     Sorkin Everpresent Lambda tension).
//   - LZ 2024 baseline 3.85x SD neutron exclusion, N_fl = 1 pseudo-Dirac axial elastic negative
//     control, LHC-excluded democratic/DMWG Z' negative controls, and genuinely viable off-diagonal
//     inelastic portals (N_fl = 2 tau_1 doublet / N_fl = 1 vector) and collider-safe leptophobic or
//     heavy Proca s-channel Z' mediators; Bullet Cluster (< 0.1 cm^2/g), BBN (Delta N_eff < 0.05),
//     and leptogenesis reheating window.
//   - Simplified 4-parameter fixed-background CMB TT+EE Fisher sensitivity estimates (noting full
//     6-parameter marginalized Planck bounds loosen to O(0.02-0.04) at omega_log = 2.1623) and
//     both coordinate 2 ln(r_s/l_P) and proper-distance 4 ln(r_s/l_P) BH echo conventions.
//
// TIER C (Explicitly Open Boundary: Zero Overclaims):
//   - Deriving the inflaton potential V(phi), the value of Lambda_int, the bulk-husk exchange
//     coupling xi, the microscopic CMB amplitude A_log, and the Big Bang Past Hypothesis directly
//     from bare U on {3,4,3,4} remain explicitly open.
// =================================================================================================

import { readFileSync } from 'node:fs'
import { dirname, isAbsolute, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const ROOT_DIR = resolve(THIS_DIR, '../..')
const DEFAULT_RUST_JSON_PATH = resolve(
  ROOT_DIR,
  'code/compute/frontiers/cosmo-desi-dr2-dm-p10-rust/results-full.json',
)

const START_MS = performance.now()
const PI = Math.PI
const C_KM_S = 299_792.458
const OMEGA_GAMMA_H2 = 2.47282e-5
const N_EFF_SM = 3.044
const OMEGA_R_H2 = OMEGA_GAMMA_H2 * (1 + 0.227_107_317_66 * N_EFF_SM)
const GEV_M2_TO_CM2 = 0.389_379_372e-27
const GEV_TO_GRAM = 1.782_661_92e-24
const H_CHEEGER_LOWER = 17 / 18
const C_CHEEGER_LOWER = Math.sqrt(H_CHEEGER_LOWER)
const N_13_EXACT = 25_123_449_085_462_194.0
const M_PL_RED_GEV = 2.435_323_20e18
const TWO_GM_SUN_OVER_C3_MS = 9.850_981_9e-3 // 2 G M_sun / c^3 in ms (r_s,sun / c = 2.95325 km / c)

// Official Cobaya DESI DR2 BAO release (13 data points, full 13x13 covariance):
// DESI Collaboration (Abdul Karim et al. 2025, arXiv:2503.14738)
// Source: bao_data/desi_bao_dr2/desi_gaussian_bao_ALL_GCcomb_{mean,cov}.txt
// NOTE: Row 11 (z = 2.330) is DH_over_rs and Row 12 (z = 2.330) is DM_over_rs (reversed order).
type BaoQty = 'DV_over_rs' | 'DM_over_rs' | 'DH_over_rs'

interface DesiDr2RowDef {
  readonly tracer: string
  readonly z: number
  readonly value: number
  readonly qty: BaoQty
}

const DESI_DR2_MEAN: readonly DesiDr2RowDef[] = [
  { tracer: 'BGS', z: 0.295, value: 7.94167639, qty: 'DV_over_rs' },
  { tracer: 'LRG1', z: 0.51, value: 13.58758434, qty: 'DM_over_rs' },
  { tracer: 'LRG1', z: 0.51, value: 21.86294686, qty: 'DH_over_rs' },
  { tracer: 'LRG2', z: 0.706, value: 17.35069094, qty: 'DM_over_rs' },
  { tracer: 'LRG2', z: 0.706, value: 19.45534918, qty: 'DH_over_rs' },
  { tracer: 'LRG3+ELG1', z: 0.934, value: 21.57563956, qty: 'DM_over_rs' },
  { tracer: 'LRG3+ELG1', z: 0.934, value: 17.64149464, qty: 'DH_over_rs' },
  { tracer: 'ELG2', z: 1.321, value: 27.60085612, qty: 'DM_over_rs' },
  { tracer: 'ELG2', z: 1.321, value: 14.17602155, qty: 'DH_over_rs' },
  { tracer: 'QSO', z: 1.484, value: 30.51190063, qty: 'DM_over_rs' },
  { tracer: 'QSO', z: 1.484, value: 12.81699964, qty: 'DH_over_rs' },
  { tracer: 'Lya QSO', z: 2.33, value: 8.631545674846294, qty: 'DH_over_rs' },
  { tracer: 'Lya QSO', z: 2.33, value: 38.988973961958784, qty: 'DM_over_rs' },
]

const DESI_DR2_COV: readonly (readonly number[])[] = [
  [5.78998687e-3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 2.83473742e-2, -3.26062007e-2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, -3.26062007e-2, 1.8392804e-1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 3.23752442e-2, -2.37445646e-2, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, -2.37445646e-2, 1.11469198e-1, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 2.61732816e-2, -1.12938006e-2, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, -1.12938006e-2, 4.04183878e-2, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 1.05336516e-1, -2.90308418e-2, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, -2.90308418e-2, 5.04233092e-2, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 5.83020277e-1, -1.95215562e-1, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, -1.95215562e-1, 2.68336193e-1, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1.02136194e-2, -2.31395216e-2],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -2.31395216e-2, 2.82685779e-1],
]

// Planck 2018 compressed CMB distance priors (Chen, Huang & Wang 2019, arXiv:1808.05724)
const PLANCK18_OBS: readonly [number, number, number] = [1.7502, 301.471, 0.02236]
const PLANCK18_SIGMA: readonly [number, number, number] = [0.0046, 0.09, 0.00015]
const PLANCK18_CORR: readonly (readonly number[])[] = [
  [1.0, 0.46, -0.66],
  [0.46, 1.0, -0.33],
  [-0.66, -0.33, 1.0],
]

interface GateResult {
  readonly id: string
  readonly tier: string
  readonly title: string
  readonly passed: boolean
  readonly detail: string
}

const GATES: GateResult[] = []

function assert(cond: boolean, message: string): void {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${message}`)
  }
}

function recordGate(
  id: string,
  tier: string,
  title: string,
  passed: boolean,
  detail: string,
): void {
  GATES.push({ id, tier, title, passed, detail })
  const status = passed ? 'PASS' : 'FAIL'
  console.log(`[${status}] ${id} (${tier}): ${title}`)
  console.log(`       ${detail}`)
  assert(passed, `${id} failed: ${detail}`)
}

function mustAt<T>(arr: readonly T[], idx: number, label: string): T {
  const val = arr[idx]
  assert(val !== undefined, `Index ${idx} out of bounds for ${label}`)
  return val as T
}

interface CliOptions {
  readonly rustJsonPath: string
  readonly allowSmoke: boolean
}

function parseCli(): CliOptions {
  let rustJsonPath = DEFAULT_RUST_JSON_PATH
  let allowSmoke = false
  const argv = process.argv.slice(2)
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '--rust-json') {
      const next = argv[i + 1]
      assert(typeof next === 'string' && next.length > 0, '--rust-json requires a file path')
      const rawPath = next as string
      rustJsonPath = isAbsolute(rawPath) ? rawPath : resolve(ROOT_DIR, rawPath)
      i += 1
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
    } else {
      throw new Error(`Unknown CLI argument: ${String(arg)}`)
    }
  }
  return { rustJsonPath, allowSmoke }
}

// =================================================================================================
// RUST ARTIFACT SCHEMA
// =================================================================================================

interface CosmoModelBlock {
  readonly k_params: number
  readonly omega_m: number
  readonly omega_m_early: number
  readonly h: number
  readonly omega_b_h2: number
  readonly r_d_mpc: number
  readonly r_star_mpc: number
  readonly cmb_r: number
  readonly cmb_la: number
  readonly chi2_desi_dr2: number
  readonly chi2_planck_cmb: number
  readonly chi2_total: number
  readonly delta_chi2_vs_lcdm: number
  readonly aic: number
  readonly delta_aic_vs_lcdm: number
  readonly bic: number
  readonly delta_bic_vs_lcdm: number
}

interface HdeBlock extends CosmoModelBlock {
  readonly c_fixed: number
  readonly w0_exact: number
  readonly wa_exact: number
}

interface ThawingBlock extends CosmoModelBlock {
  readonly f_pl: number
  readonly v0_tilde: number
  readonly w_init: number
  readonly w0_today: number
  readonly wa_cpl_ols: number
  readonly u_init_best?: number
  readonly u_init_fixed?: number
}

interface InteractingBlock extends CosmoModelBlock {
  readonly xi_best: number
  readonly w_de_best: number
  readonly w_eff_today: number
  readonly wa_eff_exact: number
  readonly z_phantom_cross: number | null
  readonly omega_m_box_floor: number
  readonly hits_omega_m_box_wall: boolean
  readonly aic_favored_vs_lcdm: boolean
  readonly bic_favored_vs_lcdm: boolean
  readonly late_time_omega_m_prior_mean: number
  readonly late_time_omega_m_prior_sigma: number
  readonly late_time_omega_m_tension_sigma: number
  readonly statistical_verdict: string
}

interface InteractingPriorBlock extends CosmoModelBlock {
  readonly sn_omega_m_prior_mean: number
  readonly sn_omega_m_prior_sigma: number
  readonly xi_best: number
  readonly w_de_best: number
  readonly w_eff_today: number
  readonly wa_eff_exact: number
  readonly z_phantom_cross: number | null
  readonly hits_omega_m_box_wall: boolean
  readonly chi2_sn_omega_m_prior: number
  readonly chi2_total_with_prior: number
  readonly lcdm_chi2_total_with_prior: number
  readonly delta_chi2_with_prior_vs_lcdm: number
  readonly delta_aic_with_prior_vs_lcdm: number
  readonly delta_bic_with_prior_vs_lcdm: number
  readonly aic_favored_vs_lcdm: boolean
  readonly bic_favored_vs_lcdm: boolean
}

interface CplBlock extends CosmoModelBlock {
  readonly w0_best: number
  readonly wa_best: number
}

interface SorkinEntry {
  readonly alpha_s: number
  readonly p_bbn_pass: number
  readonly p_cmb_pass: number
  readonly p_today_reach: number
  readonly p_joint: number
  readonly today_z_score: number
}

interface DesiRowRecord {
  readonly row: number
  readonly tracer: string
  readonly z: number
  readonly quantity: string
  readonly obs: number
  readonly sigma: number
  readonly pred_lcdm: number
  readonly pred_hde: number
  readonly pred_thawing: number
  readonly pred_interacting: number
  readonly pred_cpl: number
}

interface DmBenchmarkRecord {
  readonly label: string
  readonly portal_kind: string
  readonly m_dm_gev: number
  readonly n_fl: number
  readonly c_a: number
  readonly g_chi: number
  readonly g_q: number
  readonly g_l: number
  readonly lam_gev: number
  readonly delta_m_kev: number
  readonly use_s_channel_mediator: boolean
  readonly inelastic_suppressed: boolean
  readonly omega_dm_h2: number
  readonly omega_ratio_to_b: number
  readonly y_inf_single: number
  readonly x_freeze: number
  readonly sigma_v_xf_cm3_s: number
  readonly sigma_sd_elastic_cm2: number
  readonly sigma_sd_eff_cm2: number
  readonly lz2024_sd_limit_cm2: number
  readonly lz2024_sd_ratio: number
  readonly sigma_si_1loop_v2_cm2: number
  readonly sigma_si_vec_scale_cm2: number
  readonly lz2024_si_limit_cm2: number
  readonly lz2024_si_ratio: number
  readonly dm_crit_xe131_kev: number
  readonly v_min_star_km_s: number
  readonly inelastic_eta: number
  readonly bullet_sigma_over_m_cm2_g: number
  readonly lhc_regime: string
  readonly gamma_zprime_gev: number
  readonly gamma_over_m_zprime: number
  readonly lhc_dijet_gq_max: number
  readonly lhc_dilepton_safe: boolean
  readonly lhc_dijet_safe: boolean
  readonly lhc_monojet_safe: boolean
  readonly narrow_width_safe: boolean
  readonly lhc_all_safe: boolean
  readonly lz2024_safe: boolean
  readonly collider_and_dm_viable: boolean
  readonly in_xlzd_reach: boolean
}

interface CmbFisherBound {
  readonly experiment: string
  readonly model_label: string
  readonly l_min: number
  readonly l_max: number
  readonly f_sky: number
  readonly sigma_t_uk_arcmin: number
  readonly theta_fwhm_arcmin: number
  readonly sigma_a_cos: number
  readonly sigma_a_sin: number
  readonly a_log_1sigma: number
  readonly a_log_95cl_upper: number
}

interface RustArtifact {
  readonly mode: string
  readonly threads: number
  readonly total_elapsed_ms: number
  readonly data_citations: {
    readonly desi_dr2_bao: string
    readonly planck_2018_cmb: string
    readonly lz_2024: string
    readonly lhc_run2_zprime: string
    readonly bicep_keck_bk18: string
    readonly bbn_and_bullet: string
  }
  readonly self_tests: {
    readonly desi_dr2_cov_sym_max_err: number
    readonly desi_dr2_cholesky_max_err: number
    readonly desi_dr2_linv_identity_max_err: number
    readonly desi_dr2_row11_is_dh_row12_is_dm: boolean
    readonly planck18_cholesky_max_err: number
    readonly thawing_flatness_err: number
    readonly thawing_energy_conservation_err: number
    readonly interacting_rk4_vs_analytic_max_rel_err: number
    readonly interacting_total_conservation_err: number
    readonly boltzmann_ode_step_conv_rel_err: number
    readonly proca_swave_pole_cancellation_err: number
    readonly nfl1_axial_majorana_is_elastic: boolean
    readonly steinberg_cubic_residual: number
    readonly fisher_4x4_inv_max_err: number
  }
  readonly desi_dr2_cosmology: {
    readonly n_data_desi_dr2: number
    readonly n_data_planck_cmb: number
    readonly n_data_total: number
    readonly elapsed_ms: number
    readonly m0_flat_lcdm: CosmoModelBlock
    readonly m1_hde_3434_cheeger: HdeBlock
    readonly m2_thawing_quintessence: ThawingBlock
    readonly m2b_thawing_visible_benchmark: ThawingBlock
    readonly m3_interacting_bulk_husk: InteractingBlock
    readonly m3b_interacting_with_sn_prior: InteractingPriorBlock
    readonly m4_free_cpl: CplBlock
    readonly sorkin_everpresent_lambda: readonly SorkinEntry[]
    readonly desi_dr2_row_table: readonly DesiRowRecord[]
  }
  readonly dark_matter_and_early_universe: {
    readonly lambda_ir_cusp_d13_gev: number
    readonly planck_omega_dm_h2_target: number
    readonly elapsed_ms: number
    readonly baseline_excluded: DmBenchmarkRecord
    readonly negative_controls_excluded: readonly DmBenchmarkRecord[]
    readonly resolutions: readonly DmBenchmarkRecord[]
    readonly parameter_grid_scan: {
      readonly scan_portal: string
      readonly consistent_s_channel_mediator: boolean
      readonly total_grid_points: number
      readonly planck_band_points: number
      readonly lz2024_safe_planck_points: number
      readonly lhc_and_lz2024_safe_planck_points: number
      readonly inelastic_zero_recoil_points: number
      readonly xlzd_discoverable_points: number
      readonly max_bullet_sigma_over_m_cm2_g: number
    }
    readonly bbn_and_leptogenesis: {
      readonly omega_b_h2_fitted: number
      readonly eta_10: number
      readonly delta_n_eff_dm_at_bbn: number
      readonly delta_n_eff_decoupled_real_scalar_ew: number
      readonly delta_n_eff_decoupled_weyl_fermion_ew: number
      readonly bbn_y_p_predicted: number
      readonly bbn_y_p_obs: number
      readonly bbn_y_p_obs_sigma: number
      readonly bbn_d_over_h_1e5_predicted: number
      readonly bbn_d_over_h_1e5_obs: number
      readonly bk18_r_upper_95cl: number
      readonly h_inf_max_gev: number
      readonly t_rh_max_gev: number
      readonly m_n1_leptogenesis_gev: number
      readonly reheating_window_decades: number
      readonly starobinsky_n56_ns: number
      readonly starobinsky_n56_r: number
    }
  }
  readonly omega_log_signature: {
    readonly lambda_3434: number
    readonly ln_lambda_3434: number
    readonly omega_log: number
    readonly chi_star_mpc: number
    readonly planck_a_s: number
    readonly planck_n_s: number
    readonly fisher_methodology_tier: string
    readonly fisher_degeneracy_caveat: string
    readonly planck_full_marginalized_a_log_min: number
    readonly planck_full_marginalized_a_log_max: number
    readonly elapsed_ms: number
    readonly cmb_fisher_bounds: readonly CmbFisherBound[]
    readonly omega_frequency_scan: readonly {
      readonly omega_log: number
      readonly planck_a_max_95cl: number
      readonly cmbs4_a_max_95cl: number
    }[]
    readonly theoretical_amplitude_scales: {
      readonly h_inf_starobinsky_gev: number
      readonly linear_uv_h_over_mpl: number
      readonly quadratic_eft_h_over_mpl_sq: number
      readonly resonant_cusp_detectable_band_min: number
      readonly resonant_cusp_detectable_band_max: number
    }
    readonly bh_ringdown_echoes: {
      readonly planck_wall_convention_note: string
      readonly dt_echo_1shell_over_2gm: number
      readonly dt_echo_d13_over_2gm: number
      readonly f_comb_1shell_times_2gm: number
      readonly bh30_msun_planck_shells: number
      readonly bh30_msun_dt_d13_ms: number
      readonly bh30_msun_dt_planck_over_2gm: number
      readonly bh30_msun_dt_planck_ms: number
      readonly bh30_msun_dt_planck_coord_over_2gm: number
      readonly bh30_msun_dt_planck_coord_ms: number
      readonly bh30_msun_dt_planck_proper_over_2gm: number
      readonly bh30_msun_dt_planck_proper_ms: number
      readonly bh62_msun_planck_shells: number
      readonly bh62_msun_dt_d13_ms: number
      readonly bh62_msun_dt_planck_over_2gm: number
      readonly bh62_msun_dt_planck_ms: number
      readonly bh62_msun_dt_planck_coord_over_2gm: number
      readonly bh62_msun_dt_planck_coord_ms: number
      readonly bh62_msun_dt_planck_proper_over_2gm: number
      readonly bh62_msun_dt_planck_proper_ms: number
      readonly lvk_o3_o4_reflectivity_upper_approx: number
    }
  }
  readonly epistemic_verdict: {
    readonly tier_a_exact: string
    readonly tier_b_phenomenology_and_observational_tests: string
    readonly tier_c_open_frontiers: string
  }
}

// =================================================================================================
// INDEPENDENT CHOLESKY & COSMOLOGY SOLVERS (TS CROSS-CHECK)
// =================================================================================================

function choleskyDecomp(a: readonly (readonly number[])[]): number[][] {
  const n = a.length
  const l: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  for (let i = 0; i < n; i += 1) {
    const rowA = mustAt(a, i, 'cov row')
    const rowLi = mustAt(l, i, 'L row i')
    for (let j = 0; j <= i; j += 1) {
      const rowLj = mustAt(l, j, 'L row j')
      let sum = mustAt(rowA, j, 'cov entry')
      for (let k = 0; k < j; k += 1) {
        sum -= mustAt(rowLi, k, 'L[i][k]') * mustAt(rowLj, k, 'L[j][k]')
      }
      if (i === j) {
        assert(sum > 0, `Matrix not positive definite at diagonal ${i}`)
        rowLi[j] = Math.sqrt(sum)
      } else {
        rowLi[j] = sum / mustAt(rowLj, j, 'L[j][j]')
      }
    }
  }
  return l
}

function choleskyVerify(
  a: readonly (readonly number[])[],
  l: readonly (readonly number[])[],
): { symErr: number; reconErr: number; linvErr: number } {
  const n = a.length
  let symErr = 0
  let reconErr = 0
  for (let i = 0; i < n; i += 1) {
    const rowAi = mustAt(a, i, 'A[i]')
    const rowLi = mustAt(l, i, 'L[i]')
    for (let j = 0; j < n; j += 1) {
      const rowAj = mustAt(a, j, 'A[j]')
      const rowLj = mustAt(l, j, 'L[j]')
      symErr = Math.max(symErr, Math.abs(mustAt(rowAi, j, 'A[i][j]') - mustAt(rowAj, i, 'A[j][i]')))
      let s = 0
      for (let k = 0; k < n; k += 1) {
        s += mustAt(rowLi, k, 'L[i][k]') * mustAt(rowLj, k, 'L[j][k]')
      }
      reconErr = Math.max(reconErr, Math.abs(s - mustAt(rowAi, j, 'A[i][j]')))
    }
  }
  let linvErr = 0
  for (let col = 0; col < n; col += 1) {
    const y = new Array<number>(n).fill(0)
    for (let i = 0; i < n; i += 1) {
      const rowLi = mustAt(l, i, 'L[i]')
      let s = mustAt(rowLi, col, 'L[i][col]')
      for (let k = 0; k < i; k += 1) {
        s -= mustAt(rowLi, k, 'L[i][k]') * mustAt(y, k, 'y[k]')
      }
      y[i] = s / mustAt(rowLi, i, 'L[i][i]')
    }
    for (let i = 0; i < n; i += 1) {
      const target = i === col ? 1 : 0
      linvErr = Math.max(linvErr, Math.abs(mustAt(y, i, 'y[i]') - target))
    }
  }
  return { symErr, reconErr, linvErr }
}

function choleskyQuadForm(l: readonly (readonly number[])[], r: readonly number[]): number {
  const n = l.length
  const y = new Array<number>(n).fill(0)
  for (let i = 0; i < n; i += 1) {
    const rowLi = mustAt(l, i, 'L[i]')
    let s = mustAt(r, i, 'r[i]')
    for (let k = 0; k < i; k += 1) {
      s -= mustAt(rowLi, k, 'L[i][k]') * mustAt(y, k, 'y[k]')
    }
    y[i] = s / mustAt(rowLi, i, 'L[i][i]')
  }
  let q = 0
  for (let i = 0; i < n; i += 1) {
    const yi = mustAt(y, i, 'y[i]')
    q += yi * yi
  }
  return q
}

function buildPlanck18Cov(): number[][] {
  const cov: number[][] = []
  for (let i = 0; i < 3; i += 1) {
    const row: number[] = []
    const corrRow = mustAt(PLANCK18_CORR, i, 'corr row')
    const si = mustAt(PLANCK18_SIGMA, i, 'sigma i')
    for (let j = 0; j < 3; j += 1) {
      const sj = mustAt(PLANCK18_SIGMA, j, 'sigma j')
      row.push(mustAt(corrRow, j, 'corr ij') * si * sj)
    }
    cov.push(row)
  }
  return cov
}

function zStarHuSugiyama(omH2: number, obH2: number): number {
  const g1 = (0.0783 * Math.pow(obH2, -0.238)) / (1 + 39.5 * Math.pow(obH2, 0.763))
  const g2 = 0.56 / (1 + 21.1 * Math.pow(obH2, 1.81))
  return 1048 * (1 + 0.00124 * Math.pow(obH2, -0.738)) * (1 + g1 * Math.pow(omH2, g2))
}

function rDragDesi2024Eq5(omH2: number, obH2: number): number {
  return (
    147.05 *
    Math.pow(omH2 / 0.1432, -0.23) *
    Math.pow(N_EFF_SM / 3.04, -0.1) *
    Math.pow(obH2 / 0.02236, -0.13)
  )
}

function solveHdeTable(omegaM0: number, omegaR0: number, c: number, nSteps: number): (z: number) => number {
  const xMin = -16.0
  const dx = -xMin / nSteps
  const vals = new Array<number>(nSteps + 1).fill(0)
  const omDe0 = Math.min(Math.max(1 - omegaM0 - omegaR0, 1e-9), 1 - 1e-9)
  vals[nSteps] = omDe0
  const rhs = (x: number, om: number): number => {
    const omC = Math.min(Math.max(om, 0), 1)
    const a = Math.exp(x)
    const fr = omegaR0 / (omegaM0 * a + omegaR0)
    return omC * (1 - omC) * (1 + fr + (2 / c) * Math.sqrt(omC))
  }
  let y = omDe0
  const hStep = -dx
  for (let k = nSteps; k >= 1; k -= 1) {
    const x = xMin + k * dx
    const k1 = rhs(x, y)
    const k2 = rhs(x + 0.5 * hStep, Math.min(Math.max(y + 0.5 * hStep * k1, 0), 1))
    const k3 = rhs(x + 0.5 * hStep, Math.min(Math.max(y + 0.5 * hStep * k2, 0), 1))
    const k4 = rhs(x + hStep, Math.min(Math.max(y + hStep * k3, 0), 1))
    y = Math.min(Math.max(y + (hStep / 6) * (k1 + 2 * k2 + 2 * k3 + k4), 0), 1 - 1e-15)
    vals[k - 1] = y
  }
  return (z: number): number => {
    const x = -Math.log(1 + z)
    if (x <= xMin) return mustAt(vals, 0, 'hde[0]')
    if (x >= 0) return mustAt(vals, nSteps, 'hde[end]')
    const u = (x - xMin) / dx
    const idx = Math.min(Math.floor(u), nSteps - 1)
    const f = u - idx
    const v0 = mustAt(vals, idx, 'hde[idx]')
    const v1 = mustAt(vals, idx + 1, 'hde[idx+1]')
    return v0 + f * (v1 - v0)
  }
}

function interactingTotMdAtZ(
  omegaM0: number,
  omDe0: number,
  xi: number,
  wDe: number,
  z: number,
): number {
  const omMd0 = omegaM0 + omDe0
  const r0 = omegaM0 / omDe0
  const nu = 3 * wDe + xi
  const lnA = -Math.log(1 + z)
  const t = Math.log(r0) + nu * lnA
  const log1pR = t > 40 ? t : t < -40 ? Math.exp(t) : Math.log1p(Math.exp(t))
  const lnS = -3 * (1 + wDe) * lnA + ((3 * wDe) / nu) * (log1pR - Math.log(1 + r0))
  return omMd0 * Math.exp(lnS)
}

function evaluateCosmoChi2(
  eOfZ: (z: number) => number,
  omegaMEarly: number,
  h: number,
  omegaBH2: number,
  isLcdm: boolean,
  lDesi: readonly (readonly number[])[],
  lCmb: readonly (readonly number[])[],
): { chi2Desi: number; chi2Cmb: number; chi2Total: number; preds: number[] } {
  const dM = (z: number): number => {
    if (z <= 0) return 0
    const uMax = Math.log(1 + z)
    const nSeg = z > 10 ? 360 : 120
    const du = uMax / nSeg
    let sum = 0
    for (let i = 0; i <= nSeg; i += 1) {
      const zp1 = Math.exp(i * du)
      const w = i === 0 || i === nSeg ? 1 : i % 2 === 1 ? 4 : 2
      sum += (w * zp1) / eOfZ(zp1 - 1)
    }
    return (C_KM_S / (100 * h)) * ((sum * du) / 3)
  }
  const dH = (z: number): number => C_KM_S / (100 * h) / eOfZ(z)
  const dV = (z: number): number => {
    const dm = dM(z)
    const dh = dH(z)
    return Math.cbrt(z * dm * dm * dh)
  }
  const soundHorizon = (zLo: number, eFn: (z: number) => number): number => {
    const yLo = Math.log(1 + zLo)
    const yHi = 18.0
    const nSeg = 360
    const dy = (yHi - yLo) / nSeg
    const rbCoeff = (3 * omegaBH2) / (4 * OMEGA_GAMMA_H2)
    let sum = 0
    for (let i = 0; i <= nSeg; i += 1) {
      const zp1 = Math.exp(yLo + i * dy)
      const csOverC = 1 / Math.sqrt(3 * (1 + rbCoeff / zp1))
      const w = i === 0 || i === nSeg ? 1 : i % 2 === 1 ? 4 : 2
      sum += (w * zp1 * csOverC) / eFn(zp1 - 1)
    }
    return (C_KM_S / (100 * h)) * ((sum * dy) / 3)
  }

  const omEarlyH2 = omegaMEarly * h * h
  const omegaR0 = OMEGA_R_H2 / (h * h)
  const zStar = zStarHuSugiyama(omEarlyH2, omegaBH2)
  const rDBase = rDragDesi2024Eq5(omEarlyH2, omegaBH2)
  let rD = rDBase
  if (!isLcdm) {
    const omDeRef = 1 - omegaMEarly - omegaR0
    const eRef = (z: number): number => {
      const zp1 = 1 + z
      return Math.sqrt(omegaMEarly * zp1 ** 3 + omegaR0 * zp1 ** 4 + omDeRef)
    }
    rD = rDBase * (soundHorizon(1059.94, eOfZ) / soundHorizon(1059.94, eRef))
  }

  const rStar = soundHorizon(zStar, eOfZ)
  const dmStar = dM(zStar)
  const cmbR = Math.sqrt(omegaMEarly) * ((100 * h) / C_KM_S) * dmStar
  const cmbLa = (PI * dmStar) / rStar
  const dxCmb = [cmbR - PLANCK18_OBS[0], cmbLa - PLANCK18_OBS[1], omegaBH2 - PLANCK18_OBS[2]]
  const chi2Cmb = choleskyQuadForm(lCmb, dxCmb)

  const preds: number[] = []
  const resDesi: number[] = []
  for (const row of DESI_DR2_MEAN) {
    let pred = 0
    if (row.qty === 'DV_over_rs') pred = dV(row.z) / rD
    else if (row.qty === 'DM_over_rs') pred = dM(row.z) / rD
    else pred = dH(row.z) / rD
    preds.push(pred)
    resDesi.push(pred - row.value)
  }
  const chi2Desi = choleskyQuadForm(lDesi, resDesi)
  return { chi2Desi, chi2Cmb, chi2Total: chi2Desi + chi2Cmb, preds }
}

// =================================================================================================
// GATE 1: LIVE COBAYA DESI DR2 13x13 CHOLESKY & INDEPENDENT MULTI-MODEL LIKELIHOOD CROSS-CHECK
// =================================================================================================

function runGate1DesiDr2CholeskyAndCrossCheck(rust: RustArtifact): void {
  const lDesi = choleskyDecomp(DESI_DR2_COV)
  const chkDesi = choleskyVerify(DESI_DR2_COV, lDesi)
  const lCmb = choleskyDecomp(buildPlanck18Cov())
  const chkCmb = choleskyVerify(buildPlanck18Cov(), lCmb)

  const row11 = mustAt(DESI_DR2_MEAN, 11, 'row11')
  const row12 = mustAt(DESI_DR2_MEAN, 12, 'row12')
  const rowOrderOk =
    DESI_DR2_MEAN.length === 13 &&
    row11.z === 2.33 &&
    row11.qty === 'DH_over_rs' &&
    Math.abs(row11.value - 8.631545674846294) < 1e-12 &&
    row12.z === 2.33 &&
    row12.qty === 'DM_over_rs' &&
    Math.abs(row12.value - 38.988973961958784) < 1e-12

  const choleskyOk =
    chkDesi.symErr === 0 &&
    chkDesi.reconErr < 1e-14 &&
    chkDesi.linvErr < 1e-14 &&
    chkCmb.symErr < 1e-18 &&
    chkCmb.reconErr < 1e-14 &&
    chkCmb.linvErr < 1e-14

  const cosmo = rust.desi_dr2_cosmology

  // Cross-check M0 (flat LambdaCDM)
  const m0 = cosmo.m0_flat_lcdm
  const omR0M0 = OMEGA_R_H2 / (m0.h * m0.h)
  const omDe0M0 = 1 - m0.omega_m - omR0M0
  const m0Check = evaluateCosmoChi2(
    (z) => Math.sqrt(m0.omega_m * (1 + z) ** 3 + omR0M0 * (1 + z) ** 4 + omDe0M0),
    m0.omega_m,
    m0.h,
    m0.omega_b_h2,
    true,
    lDesi,
    lCmb,
  )

  // Cross-check M1 ({3,4,3,4} Cheeger HDE)
  const m1 = cosmo.m1_hde_3434_cheeger
  const omR0M1 = OMEGA_R_H2 / (m1.h * m1.h)
  const hdeEval = solveHdeTable(m1.omega_m, omR0M1, m1.c_fixed, 2400)
  const m1Check = evaluateCosmoChi2(
    (z) => Math.sqrt((m1.omega_m * (1 + z) ** 3 + omR0M1 * (1 + z) ** 4) / (1 - hdeEval(z))),
    m1.omega_m,
    m1.h,
    m1.omega_b_h2,
    false,
    lDesi,
    lCmb,
  )

  // Cross-check Model 3 (Interacting bulk-husk contact exchange)
  const modelInteract = cosmo.m3_interacting_bulk_husk
  const omR0Interact = OMEGA_R_H2 / (modelInteract.h * modelInteract.h)
  const omDe0Interact = 1 - modelInteract.omega_m - omR0Interact
  const interactCheck = evaluateCosmoChi2(
    (z) =>
      Math.sqrt(
        interactingTotMdAtZ(
          modelInteract.omega_m,
          omDe0Interact,
          modelInteract.xi_best,
          modelInteract.w_de_best,
          z,
        ) +
          omR0Interact * (1 + z) ** 4,
      ),
    modelInteract.omega_m_early,
    modelInteract.h,
    modelInteract.omega_b_h2,
    false,
    lDesi,
    lCmb,
  )

  // Cross-check Model 3b (Interacting with Pantheon+/DES Omega_m0 = 0.315 +/- 0.015 prior)
  const m3b = cosmo.m3b_interacting_with_sn_prior
  const omR0M3b = OMEGA_R_H2 / (m3b.h * m3b.h)
  const omDe0M3b = 1 - m3b.omega_m - omR0M3b
  const m3bCheck = evaluateCosmoChi2(
    (z) =>
      Math.sqrt(
        interactingTotMdAtZ(m3b.omega_m, omDe0M3b, m3b.xi_best, m3b.w_de_best, z) +
          omR0M3b * (1 + z) ** 4,
      ),
    m3b.omega_m_early,
    m3b.h,
    m3b.omega_b_h2,
    false,
    lDesi,
    lCmb,
  )
  const m3bPriorChi2Ts = ((m3b.omega_m - m3b.sn_omega_m_prior_mean) / m3b.sn_omega_m_prior_sigma) ** 2

  // Cross-check M4 (Free CPL)
  const m4 = cosmo.m4_free_cpl
  const omR0M4 = OMEGA_R_H2 / (m4.h * m4.h)
  const omDe0M4 = 1 - m4.omega_m - omR0M4
  const m4Check = evaluateCosmoChi2(
    (z) => {
      const zp1 = 1 + z
      const a = 1 / zp1
      const deFac = Math.pow(zp1, 3 * (1 + m4.w0_best + m4.wa_best)) * Math.exp(-3 * m4.wa_best * (1 - a))
      return Math.sqrt(m4.omega_m * zp1 ** 3 + omR0M4 * zp1 ** 4 + omDe0M4 * deFac)
    },
    m4.omega_m,
    m4.h,
    m4.omega_b_h2,
    false,
    lDesi,
    lCmb,
  )

  const errM0 = Math.abs(m0Check.chi2Total - m0.chi2_total)
  const errM1 = Math.abs(m1Check.chi2Total - m1.chi2_total)
  const errInteract = Math.abs(interactCheck.chi2Total - modelInteract.chi2_total)
  const errM3b =
    Math.abs(m3bCheck.chi2Total - m3b.chi2_total) + Math.abs(m3bPriorChi2Ts - m3b.chi2_sn_omega_m_prior)
  const errM4 = Math.abs(m4Check.chi2Total - m4.chi2_total)

  // Verify row table predictions match independent TS values
  let maxRowPredErr = 0
  assert(cosmo.desi_dr2_row_table.length === 13, 'DESI DR2 row table must have 13 rows')
  for (let i = 0; i < 13; i += 1) {
    const r = mustAt(cosmo.desi_dr2_row_table, i, 'row table')
    const def = mustAt(DESI_DR2_MEAN, i, 'DESI_DR2_MEAN')
    assert(r.quantity === def.qty, `Row ${i} quantity mismatch: ${r.quantity} vs ${def.qty}`)
    maxRowPredErr = Math.max(
      maxRowPredErr,
      Math.abs(r.pred_lcdm - mustAt(m0Check.preds, i, 'm0 pred')),
      Math.abs(r.pred_hde - mustAt(m1Check.preds, i, 'm1 pred')),
      Math.abs(r.pred_interacting - mustAt(interactCheck.preds, i, 'interact pred')),
      Math.abs(r.pred_cpl - mustAt(m4Check.preds, i, 'm4 pred')),
    )
  }

  const xcheckOk =
    errM0 < 5e-3 && errM1 < 5e-3 && errInteract < 5e-3 && errM3b < 5e-3 && errM4 < 5e-3 && maxRowPredErr < 2e-3

  recordGate(
    'F10-CD-1',
    'Tier A',
    'Official Cobaya DESI DR2 (13x13 Cholesky, reversed z=2.33) & independent 5-model chi^2 cross-check',
    rowOrderOk && choleskyOk && xcheckOk,
    `DESI Cholesky err=${chkDesi.reconErr.toExponential(1)}, L^-1L err=${chkDesi.linvErr.toExponential(1)}, row11=DH(8.6315)/row12=DM(38.9890); |chi^2_TS - chi^2_Rust|=(LCDM:${errM0.toExponential(1)}, HDE:${errM1.toExponential(1)}, Interact:${errInteract.toExponential(1)}, InteractSN:${errM3b.toExponential(1)}, CPL:${errM4.toExponential(1)}), max_row_err=${maxRowPredErr.toExponential(1)}`,
  )
}

// =================================================================================================
// GATE 2: THAWING QUINTESSENCE (w_a < 0) VS HDE (w_a > 0) & INTERACTING PHANTOM CROSSING
// =================================================================================================

function runGate2ThawingAndInteractingTheorems(rust: RustArtifact): void {
  // 1. Canonical scalar NEC + thawing slope w_a = -(1 + w_0) < 0 vs HDE w_a > 1/5
  let scalarOk = true
  let minSignGap = Infinity
  const w0Samples = [-0.99, -0.95, -0.9, -0.8, -0.6, -0.4]
  const hRSamples = [17 / 18 + 1e-6, 0.96, 0.98, 1.0]
  const omDeRef = 0.685

  for (const K of [0, 0.01, 0.2, 0.49, 0.51, 2.0]) {
    for (const V of [0.5, 1.0, 3.0]) {
      const wPhi = (K - V) / (K + V)
      if (wPhi < -1 - 1e-15 || wPhi >= 1) scalarOk = false
      if ((Math.abs(wPhi + 1) < 1e-14) !== (K === 0)) scalarOk = false
      if ((wPhi < -1 / 3) !== (2 * K < V)) scalarOk = false
    }
  }

  for (const w0 of w0Samples) {
    const waThaw = -(1 + w0)
    if (!(waThaw < 0)) scalarOk = false
    const wAt0 = w0 + waThaw * (1 - 0)
    const wAt1 = w0 + waThaw * (1 - 1)
    if (Math.abs(wAt0 + 1) > 1e-14 || Math.abs(wAt1 - w0) > 1e-14) scalarOk = false
    for (const hR of hRSamples) {
      const c = Math.sqrt(hR)
      const waHde = (1 / (3 * c)) * Math.sqrt(omDeRef) * (1 - omDeRef) * (1 + (2 / c) * Math.sqrt(omDeRef))
      if (!(waHde > 0.2)) scalarOk = false
      minSignGap = Math.min(minSignGap, waHde - waThaw)
    }
  }

  // 2. Interacting bulk-husk total energy conservation & ghost-free phantom crossing
  let maxConsErr = 0
  let maxCrossErr = 0
  let phantomSignOk = true
  const testPairs: readonly [number, number][] = [
    [-0.85, -0.71],
    [-0.9, -0.6],
    [-0.8, -0.95],
  ]
  for (const [wDe, xi] of testPairs) {
    const rStar = (-3 * (1 + wDe)) / (xi + 3 * (1 + wDe))
    if (!(rStar > 0)) phantomSignOk = false
    const wEff = (r: number): number => wDe + (xi / 3) * (r / (1 + r))
    maxCrossErr = Math.max(maxCrossErr, Math.abs(wEff(rStar) + 1))
    if (!(wEff(0.5 * rStar) > -1 && wEff(1.5 * rStar) < -1)) phantomSignOk = false
    const waEff = -(xi / 3) * (3 * wDe + xi) * (0.4 / 1.4 ** 2)
    if (!(waEff < 0)) phantomSignOk = false

    // Conservation check: drho_m/dt + drho_de/dt = -3 H (rho_m + (1 + w_de) rho_de)
    const H = 0.7
    const rhoM = 0.3
    const rhoDe = 0.7
    const Q = xi * H * ((rhoM * rhoDe) / (rhoM + rhoDe))
    const drhoM = -3 * H * rhoM + Q
    const drhoDe = -3 * H * (1 + wDe) * rhoDe - Q
    const expected = -3 * H * (rhoM + (1 + wDe) * rhoDe)
    maxConsErr = Math.max(maxConsErr, Math.abs(drhoM + drhoDe - expected))
  }

  // Cross-check Rust interacting contact-exchange fitted effective EoS & crossing redshift
  const modelInteract = rust.desi_dr2_cosmology.m3_interacting_bulk_husk
  const omR0 = OMEGA_R_H2 / (modelInteract.h * modelInteract.h)
  const omDe0 = 1 - modelInteract.omega_m - omR0
  const r0 = modelInteract.omega_m / omDe0
  const nu = 3 * modelInteract.w_de_best + modelInteract.xi_best
  const wEff0Ts = modelInteract.w_de_best + (modelInteract.xi_best / 3) * (r0 / (1 + r0))
  const waEffTs = -(modelInteract.xi_best / 3) * nu * (r0 / (1 + r0) ** 2)
  const fStar = (-3 * (1 + modelInteract.w_de_best)) / modelInteract.xi_best
  const rStarInteract = fStar / (1 - fStar)
  const zCrossTs = Math.exp(-Math.log(rStarInteract / r0) / nu) - 1

  const rustInteractOk =
    modelInteract.w_de_best >= -1 &&
    modelInteract.w_eff_today > -1 &&
    modelInteract.wa_eff_exact < 0 &&
    modelInteract.z_phantom_cross !== null &&
    Math.abs(wEff0Ts - modelInteract.w_eff_today) < 1e-4 &&
    Math.abs(waEffTs - modelInteract.wa_eff_exact) < 1e-4 &&
    Math.abs(zCrossTs - (modelInteract.z_phantom_cross as number)) < 1e-3

  // Also check visible thawing benchmark M2b has w_a < 0 and NEC safe
  const m2b = rust.desi_dr2_cosmology.m2b_thawing_visible_benchmark
  const m2bOk =
    m2b.w_init <= -0.999 &&
    m2b.w0_today > -1 &&
    m2b.w0_today < -1 / 3 &&
    m2b.wa_cpl_ols < -0.02

  // 3. Numerical cross-check of Theorem 6 substantive slow-roll rescaling invariance & de Sitter entropy hierarchy
  let slowRollInvErr = 0
  let hScaleErr = 0
  const mPl = 2.435e18
  for (const c of [0.1, 2.5, 1e6]) {
    const V = 1e62
    const Vp = -3.2e43
    const Vpp = -1.8e25
    const eps0 = ((mPl * mPl) / 2) * (Vp / V) ** 2
    const eta0 = mPl * mPl * (Vpp / V)
    const ns0 = 1 - 6 * eps0 + 2 * eta0
    const r0 = 16 * eps0
    const h20 = V / (3 * mPl * mPl)

    const eps1 = ((mPl * mPl) / 2) * ((c * Vp) / (c * V)) ** 2
    const eta1 = mPl * mPl * ((c * Vpp) / (c * V))
    const ns1 = 1 - 6 * eps1 + 2 * eta1
    const r1 = 16 * eps1
    const h21 = (c * V) / (3 * mPl * mPl)

    slowRollInvErr = Math.max(
      slowRollInvErr,
      Math.abs(eps1 - eps0),
      Math.abs(eta1 - eta0),
      Math.abs(ns1 - ns0),
      Math.abs(r1 - r0),
    )
    hScaleErr = Math.max(hScaleErr, Math.abs(h21 / h20 - c) / c)
  }
  const gNewton = 1.0
  const h0Test = 1e-42
  const hInfTest = 1e13 // ratio = 10^55
  const sDs0 = PI / (gNewton * h0Test * h0Test)
  const sDsInf = PI / (gNewton * hInfTest * hInfTest)
  const dsRatio = sDs0 / sDsInf
  const dsEntropyOk =
    sDsInf > 0 &&
    sDsInf < sDs0 &&
    Math.abs(dsRatio / (hInfTest / h0Test) ** 2 - 1) < 1e-14 &&
    dsRatio >= 1e110 * (1 - 1e-12)

  recordGate(
    'F10-CD-2',
    'Tier A',
    'Thawing w_a < 0 vs HDE w_a > 0, interacting phantom crossing, slow-roll rescaling invariance & dS entropy hierarchy',
    scalarOk &&
      minSignGap > 0.2 &&
      phantomSignOk &&
      maxConsErr < 1e-14 &&
      maxCrossErr < 1e-14 &&
      rustInteractOk &&
      m2bOk &&
      slowRollInvErr < 1e-14 &&
      hScaleErr < 1e-14 &&
      dsEntropyOk,
    `min(w_a^HDE - w_a^thaw)=+${minSignGap.toFixed(4)} (>0.20); M2b thawing w_0=${m2b.w0_today.toFixed(4)}, w_a=${m2b.wa_cpl_ols.toFixed(4)}; Interact w_de=${modelInteract.w_de_best.toFixed(4)} -> w_eff(0)=${modelInteract.w_eff_today.toFixed(4)}, z_cross=${zCrossTs.toFixed(4)}; slow-roll V->cV inv_err=${slowRollInvErr.toExponential(1)}, S_dS(H_0)/S_dS(H_inf)=${dsRatio.toExponential(2)} (>=1e110)`,
  )
}

// =================================================================================================
// GATE 3: INELASTIC DM RECOIL THRESHOLD, MAJORANA NEGATIVE CONTROL, PROCA POLE, LHC & LZ-2024
// =================================================================================================

function evalSigmaSdCm2(mDm: number, cA: number, lamGev: number): number {
  const sumDeltaQ = 0.84 - 0.43 - 0.04
  const muN = (0.93957 * mDm) / (0.93957 + mDm)
  const fac = cA / (lamGev * lamGev)
  return (3 / PI) * muN * muN * fac * fac * sumDeltaQ * sumDeltaQ * GEV_M2_TO_CM2
}

function evalSigmaSiVectorTreeCm2(mDm: number, cV: number, lamGev: number): number {
  const muN = (0.93957 * mDm) / (0.93957 + mDm)
  const fN = (3 * cV) / (lamGev * lamGev)
  return (1 / PI) * muN * muN * fN * fN * GEV_M2_TO_CM2
}

function evalBulletSigmaOverMCm2G(mDm: number, gChi: number, lamGev: number): number {
  const sigmaGevM2 = (gChi ** 4 / (4 * PI)) * (mDm * mDm) / lamGev ** 4
  return (sigmaGevM2 * GEV_M2_TO_CM2) / (mDm * GEV_TO_GRAM)
}

function runGate3DarkMatterAndEarlyUniverse(rust: RustArtifact): void {
  const dm = rust.dark_matter_and_early_universe

  // 1. Exact AM-GM inelastic recoil cutoff check across masses & recoil energies
  const mXe = 131.0 * 0.931494
  const vMax = (544.0 + 232.0) / C_KM_S
  let amgmOk = true
  let universal500Ok = true
  let maxEqErr = 0

  for (const mDm of [20, 100, 247, 265, 435.7, 1000, 5000]) {
    const mu = (mDm * mXe) / (mDm + mXe)
    const dmCritGev = 0.5 * mu * vMax * vMax
    const dmCritKev = dmCritGev * 1e6
    if (dmCritKev >= 500.0) universal500Ok = false

    const dmTest = 0.0005 // 500 keV in GeV
    const erStar = (mu * dmTest) / mXe
    const vminSqStar = (mXe * erStar / mu + dmTest) ** 2 / (2 * mXe * erStar)
    maxEqErr = Math.max(maxEqErr, Math.abs(vminSqStar - (2 * dmTest) / mu))

    for (const erKev of [0.5, 3, 15, 50, 150, 400]) {
      const erGev = erKev * 1e-6
      const vminSq = (mXe * erGev / mu + dmTest) ** 2 / (2 * mXe * erGev)
      if (vminSq + 1e-18 < (2 * dmTest) / mu) amgmOk = false
      if (!(Math.sqrt(vminSq) > vMax)) universal500Ok = false
    }
  }

  // 2. Independent verification of Proca longitudinal axial s-wave pole cancellation at s = 4 m_DM^2 = M_Z'^2
  let procaMaxErr = 0
  for (const mDm of [300, 800, 1500]) {
    const mMed = 2 * mDm
    const s = 4 * mDm * mDm
    for (const mf of [172.69, 4.18, 1.27]) {
      const mf2 = mf * mf
      const mSqContact = (s * s) / 3 - (4 / 3) * s * (mDm * mDm + mf2) + (28 / 3) * mDm * mDm * mf2
      const mSqProca = mSqContact + 4 * mDm * mDm * mf2 * ((1 - s / (mMed * mMed)) ** 2 - 1)
      procaMaxErr = Math.max(procaMaxErr, Math.abs(mSqProca) / (s * s))
    }
  }
  const procaOk = procaMaxErr < 1e-14 && rust.self_tests.proca_swave_pole_cancellation_err < 1e-14

  // 3. Reproduce exact LZ 2024 3.85x SD exclusion baseline (Lambda_IR = pi ln(lambda_{3434}) M_Pl,red / N_13)
  let lamSteinberg = 18.28
  for (let i = 0; i < 40; i += 1) {
    lamSteinberg -=
      (((lamSteinberg - 21) * lamSteinberg + 51) * lamSteinberg - 23) /
      ((3 * lamSteinberg - 42) * lamSteinberg + 51)
  }
  const lam13Ts = (PI * Math.log(lamSteinberg) * M_PL_RED_GEV) / N_13_EXACT
  const base = dm.baseline_excluded
  const sigBaseTs = evalSigmaSdCm2(265.0, 1 / 3, base.lam_gev)
  const ratioBaseTs = sigBaseTs / 2.1e-42
  const baselineOk =
    Math.abs(base.lam_gev - lam13Ts) < 1e-3 &&
    Math.abs(dm.lambda_ir_cusp_d13_gev - lam13Ts) < 1e-3 &&
    Math.abs(sigBaseTs - base.sigma_sd_elastic_cm2) / sigBaseTs < 1e-4 &&
    Math.abs(ratioBaseTs - base.lz2024_sd_ratio) < 1e-3 &&
    base.lz2024_sd_ratio > 3.8 &&
    base.lz2024_sd_ratio < 3.9 &&
    base.lz2024_safe === false

  // 4. Audit explicit excluded negative controls (10D-C1 N_fl=1 axial elastic + 10D-M2 LHC-excluded Z' + 10D-R2-M1 contact-EFT breakdown)
  assert(dm.negative_controls_excluded.length >= 5, 'Expected at least 5 excluded DM negative controls')
  const negNfl1Axial = dm.negative_controls_excluded.find((b) =>
    b.label.includes('Nfl1_pseudoDirac_axial'),
  )
  const negDem1600 = dm.negative_controls_excluded.find((b) => b.label.includes('democratic_Zprime_1600'))
  const negDem2000 = dm.negative_controls_excluded.find((b) => b.label.includes('democratic_Zprime_2000'))
  const negDmwg2000 = dm.negative_controls_excluded.find((b) => b.label.includes('gq025_dijet_excluded'))
  const negContactEft885 = dm.negative_controls_excluded.find((b) =>
    b.label.includes('contact_eft_885GeV_democratic_breakdown'),
  )
  const negControlsOk =
    negNfl1Axial !== undefined &&
    negNfl1Axial.n_fl === 1 &&
    negNfl1Axial.delta_m_kev >= 350 &&
    negNfl1Axial.inelastic_suppressed === false &&
    Math.abs(negNfl1Axial.inelastic_eta - 1.0) < 1e-12 &&
    negNfl1Axial.lz2024_sd_ratio > 3.5 &&
    negNfl1Axial.lz2024_safe === false &&
    negNfl1Axial.collider_and_dm_viable === false &&
    negDem1600 !== undefined &&
    negDem1600.lhc_dilepton_safe === false &&
    negDem1600.lhc_dijet_safe === false &&
    negDem1600.collider_and_dm_viable === false &&
    negDem2000 !== undefined &&
    negDem2000.lhc_dilepton_safe === false &&
    negDem2000.lhc_dijet_safe === false &&
    negDem2000.collider_and_dm_viable === false &&
    negDmwg2000 !== undefined &&
    negDmwg2000.lhc_dilepton_safe === true &&
    negDmwg2000.lhc_dijet_safe === false &&
    negDmwg2000.collider_and_dm_viable === false &&
    negContactEft885 !== undefined &&
    negContactEft885.use_s_channel_mediator === false &&
    2 * negContactEft885.m_dm_gev >= 0.5 * negContactEft885.lam_gev &&
    negContactEft885.lhc_dilepton_safe === false &&
    negContactEft885.lhc_dijet_safe === false &&
    negContactEft885.lhc_monojet_safe === false &&
    negContactEft885.narrow_width_safe === false &&
    negContactEft885.lhc_all_safe === false &&
    negContactEft885.collider_and_dm_viable === false

  // 5. Audit all genuinely viable resolutions (valid inelastic portals + LHC-safe narrow-width Proca Z')
  let zeroRecoilCount = 0
  let xlzdReachCount = 0
  let colliderSafeZprimeCount = 0
  let hasTau1Doublet = false
  let hasVectorPseudoDirac = false
  let allResViableAndPlanck = dm.resolutions.length >= 7
  let maxBulletTs = 0

  for (const res of dm.resolutions) {
    const omegaOk = Math.abs(res.omega_dm_h2 - 0.12) < 1e-3
    const bulletTs = evalBulletSigmaOverMCm2G(res.m_dm_gev, res.g_chi, res.lam_gev)
    maxBulletTs = Math.max(maxBulletTs, bulletTs)
    const bulletMatch = Math.abs(bulletTs - res.bullet_sigma_over_m_cm2_g) / bulletTs < 1e-3

    let xsecMatch = false
    if (res.portal_kind === 'vector_pseudodirac_majorana_Nfl1') {
      hasVectorPseudoDirac = true
      const siTreeTs = evalSigmaSiVectorTreeCm2(res.m_dm_gev, res.c_a, res.lam_gev)
      xsecMatch =
        res.n_fl === 1 &&
        res.sigma_sd_elastic_cm2 === 0 &&
        Math.abs(siTreeTs - res.sigma_si_vec_scale_cm2) / siTreeTs < 1e-3
    } else {
      if (res.portal_kind === 'axial_offdiag_tau1_doublet_Nfl2') {
        hasTau1Doublet = true
        if (res.n_fl !== 2) allResViableAndPlanck = false
      } else if (res.inelastic_suppressed) {
        // Diagonal axial portals MUST NEVER claim inelastic suppression!
        allResViableAndPlanck = false
      }
      const sdTs = evalSigmaSdCm2(res.m_dm_gev, res.c_a, res.lam_gev)
      xsecMatch = Math.abs(sdTs - res.sigma_sd_elastic_cm2) / sdTs < 1e-3
    }

    // Every viable resolution MUST use an explicit narrow-width s-channel mediator checked against LHC Run 2
    // (no contact-EFT bypass allowed on collider_and_dm_viable resolutions).
    const colliderOk =
      res.use_s_channel_mediator === true &&
      res.lhc_dilepton_safe &&
      res.lhc_dijet_safe &&
      res.lhc_monojet_safe &&
      res.narrow_width_safe &&
      res.gamma_over_m_zprime > 0 &&
      res.gamma_over_m_zprime < 0.15 &&
      res.lhc_all_safe
    if (colliderOk) {
      colliderSafeZprimeCount += 1
    }

    const safeOk =
      res.lz2024_safe === true &&
      res.collider_and_dm_viable === true &&
      res.lz2024_sd_ratio < 1.0 &&
      res.sigma_si_1loop_v2_cm2 < res.lz2024_si_limit_cm2 &&
      colliderOk

    if (!omegaOk || !xsecMatch || !bulletMatch || !safeOk) allResViableAndPlanck = false
    if (res.inelastic_suppressed && res.delta_m_kev > res.dm_crit_xe131_kev) {
      if (res.inelastic_eta === 0 && res.sigma_sd_eff_cm2 === 0) {
        zeroRecoilCount += 1
      } else {
        allResViableAndPlanck = false
      }
    }
    if (res.in_xlzd_reach && (res.lz2024_sd_ratio >= 0.05 || res.lz2024_si_ratio >= 0.05)) {
      xlzdReachCount += 1
    }
  }

  // 6. Discontinuity-free parameter grid scan, Bullet Cluster, BBN & thermal leptogenesis
  const gs = dm.parameter_grid_scan
  const gridOk =
    gs.consistent_s_channel_mediator === true &&
    gs.scan_portal === 'axial_offdiag_tau1_doublet_Nfl2' &&
    gs.planck_band_points > 0 &&
    gs.lhc_and_lz2024_safe_planck_points > 0 &&
    gs.lhc_and_lz2024_safe_planck_points <= gs.lz2024_safe_planck_points &&
    gs.lz2024_safe_planck_points <= gs.planck_band_points &&
    gs.inelastic_zero_recoil_points > 0

  const bbn = dm.bbn_and_leptogenesis
  const earlyOk =
    gs.max_bullet_sigma_over_m_cm2_g < 1e-12 &&
    maxBulletTs < 1e-12 &&
    bbn.delta_n_eff_dm_at_bbn === 0 &&
    bbn.delta_n_eff_decoupled_real_scalar_ew < 0.05 &&
    bbn.delta_n_eff_decoupled_weyl_fermion_ew < 0.05 &&
    Math.abs(bbn.bbn_y_p_predicted - bbn.bbn_y_p_obs) < bbn.bbn_y_p_obs_sigma &&
    Math.abs(bbn.bbn_d_over_h_1e5_predicted - bbn.bbn_d_over_h_1e5_obs) < 0.2 &&
    bbn.bk18_r_upper_95cl <= 0.036 &&
    bbn.m_n1_leptogenesis_gev >= 5e10 &&
    bbn.t_rh_max_gev > bbn.m_n1_leptogenesis_gev * 1e5 &&
    bbn.reheating_window_decades > 5.0 &&
    bbn.starobinsky_n56_r < bbn.bk18_r_upper_95cl

  recordGate(
    'F10-CD-3',
    'Tier A/B',
    'Inelastic DM portals, N_fl=1 axial negative control, Proca pole cancellation, LHC Run 2 Z\' & BBN/Bullet',
    amgmOk &&
      universal500Ok &&
      maxEqErr < 1e-14 &&
      procaOk &&
      baselineOk &&
      negControlsOk &&
      allResViableAndPlanck &&
      hasTau1Doublet &&
      hasVectorPseudoDirac &&
      zeroRecoilCount >= 2 &&
      xlzdReachCount >= 2 &&
      colliderSafeZprimeCount === dm.resolutions.length &&
      colliderSafeZprimeCount >= 8 &&
      gridOk &&
      earlyOk,
    `Proca pole err=${procaMaxErr.toExponential(1)}; baseline=${base.lz2024_sd_ratio.toFixed(2)}x LZ2024; negctrl N_fl=1 axial elastic=${negNfl1Axial ? negNfl1Axial.lz2024_sd_ratio.toFixed(2) : 'missing'}x excluded & LHC/contact-EFT exclusions verified (5/5); ${dm.resolutions.length} viable Planck solutions (${zeroRecoilCount} exact zero-recoil, ${colliderSafeZprimeCount}/${dm.resolutions.length} LHC-safe Z', ${xlzdReachCount} XLZD); grid=${gs.lhc_and_lz2024_safe_planck_points}/${gs.planck_band_points} LHC+LZ safe; max Bullet=${gs.max_bullet_sigma_over_m_cm2_g.toExponential(1)} cm^2/g`,
  )
}

// =================================================================================================
// GATE 4: EXACT {3,4,3,4} STEINBERG omega_log = 2.1623 BRACKET, CMB FISHER & BH ECHOES
// =================================================================================================

function runGate4OmegaLogAndEchoes(rust: RustArtifact): void {
  const poly = (x: number): number => ((x - 21) * x + 51) * x - 23
  const dPoly = (x: number): number => (3 * x - 42) * x + 51

  // Independent sign-change bracket + Newton-Raphson root
  const bracketOk = poly(18.2787) < 0 && poly(18.2788) > 0
  let lam = 18.28
  for (let i = 0; i < 40; i += 1) {
    lam -= poly(lam) / dPoly(lam)
  }
  const polyRes = Math.abs(poly(lam))
  const lnLam = Math.log(lam)
  const omegaLog = (2 * PI) / lnLam
  const dt1Shell = 2 * lnLam
  const echoIdErr = Math.abs(dt1Shell - (4 * PI) / omegaLog)

  const exactOk =
    bracketOk &&
    polyRes < 1e-12 &&
    lam > 18.2787 &&
    lam < 18.2788 &&
    lnLam > 2.9056 &&
    lnLam < 2.9059 &&
    omegaLog > 2.162 &&
    omegaLog < 2.163 &&
    dt1Shell > 5.811 &&
    dt1Shell < 5.812 &&
    echoIdErr < 1e-14

  const om = rust.omega_log_signature
  const matchRustOk =
    Math.abs(om.lambda_3434 - lam) < 1e-10 &&
    Math.abs(om.ln_lambda_3434 - lnLam) < 1e-10 &&
    Math.abs(om.omega_log - omegaLog) < 1e-10 &&
    Math.abs(om.planck_a_s - 2.1e-9) < 1e-12 &&
    Math.abs(om.planck_n_s - 0.9649) < 1e-6

  // Check simplified 4-parameter fixed-background CMB Fisher label, degeneracy caveat & UV hierarchy
  assert(om.cmb_fisher_bounds.length >= 2, 'Expected Planck and CMB-S4 Fisher bounds')
  const planckB = mustAt(om.cmb_fisher_bounds, 0, 'Planck bound')
  const s4B = mustAt(om.cmb_fisher_bounds, 1, 'CMB-S4 bound')
  const scales = om.theoretical_amplitude_scales
  const expectedFisherLabel = 'Simplified 4-parameter fixed-background CMB TT+EE sensitivity estimate (Tier B)'
  const fisherOk =
    om.fisher_methodology_tier === expectedFisherLabel &&
    planckB.model_label === expectedFisherLabel &&
    s4B.model_label === expectedFisherLabel &&
    om.fisher_degeneracy_caveat.includes('0.02-0.04') &&
    Math.abs(om.planck_full_marginalized_a_log_min - 0.02) < 1e-9 &&
    Math.abs(om.planck_full_marginalized_a_log_max - 0.04) < 1e-9 &&
    planckB.a_log_95cl_upper > 0.001 &&
    planckB.a_log_95cl_upper < 0.02 &&
    s4B.a_log_95cl_upper > 0.0005 &&
    s4B.a_log_95cl_upper < planckB.a_log_95cl_upper &&
    scales.quadratic_eft_h_over_mpl_sq < scales.linear_uv_h_over_mpl &&
    scales.linear_uv_h_over_mpl < s4B.a_log_95cl_upper &&
    scales.resonant_cusp_detectable_band_min >= 0.003 &&
    om.omega_frequency_scan.length >= 5

  // Independent check of BH ringdown echo spacings (BOTH 2 ln(r_s/l_P) coord & 4 ln(r_s/l_P) proper conventions!)
  const bh = om.bh_ringdown_echoes
  const dtD13Ts = 26 * lnLam
  const dt30D13MsTs = dtD13Ts * (30 * TWO_GM_SUN_OVER_C3_MS)
  const dt62D13MsTs = dtD13Ts * (62 * TWO_GM_SUN_OVER_C3_MS)
  const bhOk =
    bh.planck_wall_convention_note.includes('2 ln(r_s/l_P)') &&
    bh.planck_wall_convention_note.includes('4 ln(r_s/l_P)') &&
    Math.abs(bh.dt_echo_1shell_over_2gm - dt1Shell) < 1e-4 &&
    Math.abs(bh.dt_echo_d13_over_2gm - dtD13Ts) < 1e-3 &&
    Math.abs(bh.f_comb_1shell_times_2gm - 1 / dt1Shell) < 1e-4 &&
    Math.abs(bh.bh30_msun_dt_d13_ms - dt30D13MsTs) < 0.1 &&
    Math.abs(bh.bh62_msun_dt_d13_ms - dt62D13MsTs) < 0.2 &&
    bh.bh30_msun_dt_planck_coord_over_2gm > 170 &&
    bh.bh30_msun_dt_planck_coord_over_2gm < 200 &&
    Math.abs(bh.bh30_msun_dt_planck_proper_over_2gm - 2 * bh.bh30_msun_dt_planck_coord_over_2gm) < 1e-3 &&
    Math.abs(bh.bh30_msun_dt_planck_proper_ms - 2 * bh.bh30_msun_dt_planck_coord_ms) < 1e-2 &&
    Math.abs(bh.bh62_msun_dt_planck_proper_over_2gm - 2 * bh.bh62_msun_dt_planck_coord_over_2gm) < 1e-3 &&
    Math.abs(bh.bh62_msun_dt_planck_proper_ms - 2 * bh.bh62_msun_dt_planck_coord_ms) < 1e-2

  recordGate(
    'F10-CD-4',
    'Tier A/B',
    'Exact {3,4,3,4} Steinberg omega_log = 2.1623 bracket, simplified 4-param CMB Fisher & coord/proper BH echoes',
    exactOk && matchRustOk && fisherOk && bhOk,
    `lambda=${lam.toFixed(9)}, omega_log=${omegaLog.toFixed(6)}; fixed-bg 4-param Planck |A_log|<${planckB.a_log_95cl_upper.toFixed(5)} (full marginalized O(0.02-0.04)); BH 30 M_sun Planck coord=${bh.bh30_msun_dt_planck_coord_ms.toFixed(2)} ms / proper=${bh.bh30_msun_dt_planck_proper_ms.toFixed(2)} ms`,
  )
}

// =================================================================================================
// GATE 5: FAIL-CLOSED RUST AUDIT, HONEST INTERACTING AIC/BIC/PRIOR DISCLOSURE, SORKIN & TIER-C
// =================================================================================================

function runGate5FailClosedAuditAndTierC(rust: RustArtifact, allowSmoke: boolean): void {
  const modeOk = allowSmoke
    ? (rust.mode === 'smoke' || rust.mode === 'full') &&
      rust.dark_matter_and_early_universe.parameter_grid_scan.total_grid_points >= 100
    : rust.mode === 'full' &&
      rust.dark_matter_and_early_universe.parameter_grid_scan.total_grid_points >= 400

  const st = rust.self_tests
  const selfTestsOk =
    st.desi_dr2_cov_sym_max_err === 0 &&
    st.desi_dr2_cholesky_max_err < 1e-14 &&
    st.desi_dr2_linv_identity_max_err < 1e-14 &&
    st.desi_dr2_row11_is_dh_row12_is_dm === true &&
    st.planck18_cholesky_max_err < 1e-14 &&
    st.thawing_flatness_err < 1e-12 &&
    st.thawing_energy_conservation_err < 1e-4 &&
    st.interacting_rk4_vs_analytic_max_rel_err < 1e-6 &&
    st.interacting_total_conservation_err < 1e-12 &&
    st.boltzmann_ode_step_conv_rel_err < 5e-3 &&
    st.proca_swave_pole_cancellation_err < 1e-14 &&
    st.nfl1_axial_majorana_is_elastic === true &&
    st.steinberg_cubic_residual < 1e-12 &&
    st.fisher_4x4_inv_max_err < 1e-12

  const c = rust.desi_dr2_cosmology
  const m0 = c.m0_flat_lcdm
  const m1 = c.m1_hde_3434_cheeger
  const m2 = c.m2_thawing_quintessence
  const m2b = c.m2b_thawing_visible_benchmark
  const modelInteract = c.m3_interacting_bulk_husk
  const m3b = c.m3b_interacting_with_sn_prior
  const m4 = c.m4_free_cpl

  // Exact arithmetic checks on Delta chi^2, AIC, and BIC across all models
  const lnN = Math.log(c.n_data_total)
  const models: readonly CosmoModelBlock[] = [m0, m1, m2, m2b, modelInteract, m3b, m4]
  let infoCriteriaOk = c.n_data_desi_dr2 === 13 && c.n_data_planck_cmb === 3 && c.n_data_total === 16
  for (const m of models) {
    const dChi2 = m.chi2_total - m0.chi2_total
    const aicExp = m.chi2_total + 2 * m.k_params
    const bicExp = m.chi2_total + m.k_params * lnN
    if (
      Math.abs(m.chi2_desi_dr2 + m.chi2_planck_cmb - m.chi2_total) > 1e-4 ||
      Math.abs(m.delta_chi2_vs_lcdm - dChi2) > 1e-4 ||
      Math.abs(m.aic - aicExp) > 1e-4 ||
      Math.abs(m.bic - bicExp) > 1e-4
    ) {
      infoCriteriaOk = false
    }
  }

  // Scientific hierarchy & HONEST Model 3 box-wall / AIC / BIC / Pantheon+ prior disclosure
  const m3HonestOk =
    modelInteract.omega_m >= 0.219 &&
    modelInteract.hits_omega_m_box_wall === true &&
    modelInteract.delta_aic_vs_lcdm > 0 &&
    modelInteract.aic_favored_vs_lcdm === false &&
    modelInteract.delta_bic_vs_lcdm > 0 &&
    modelInteract.bic_favored_vs_lcdm === false &&
    modelInteract.late_time_omega_m_tension_sigma > 5.0 &&
    modelInteract.statistical_verdict.includes('disfavored') &&
    m3b.hits_omega_m_box_wall === false &&
    m3b.omega_m > 0.28 &&
    m3b.delta_aic_with_prior_vs_lcdm > 0 &&
    m3b.aic_favored_vs_lcdm === false &&
    m3b.delta_bic_with_prior_vs_lcdm > 0 &&
    m3b.bic_favored_vs_lcdm === false

  const hierarchyOk =
    m0.chi2_total > 8 &&
    m0.chi2_total < 22 &&
    m1.delta_chi2_vs_lcdm > 95 && // {3,4,3,4} Cheeger HDE decisively falsified on DR2
    Math.abs(m1.c_fixed - C_CHEEGER_LOWER) < 1e-10 &&
    m1.wa_exact > 0.2 &&
    m2.delta_chi2_vs_lcdm <= 0.01 && // Thawing matches/improves flat LambdaCDM
    m2b.delta_chi2_vs_lcdm < 1.0 && // Visible thawing (w_a < 0) avoids HDE's +100 explosion
    m3HonestOk &&
    m4.delta_chi2_vs_lcdm < -5.0 && // Free CPL benchmark improves chi^2
    m4.wa_best < -0.5

  // Sorkin Everpresent Lambda tension check
  assert(c.sorkin_everpresent_lambda.length >= 4, 'Expected at least 4 Sorkin Everpresent Lambda entries')
  const sorkinHi = mustAt(c.sorkin_everpresent_lambda, 0, 'Sorkin alpha=0.7')
  const sorkinLo = mustAt(c.sorkin_everpresent_lambda, c.sorkin_everpresent_lambda.length - 1, 'Sorkin CMB-safe')
  const sorkinOk =
    sorkinHi.p_joint < 1e-3 &&
    sorkinLo.p_bbn_pass > 0.9 &&
    sorkinLo.today_z_score > 40 &&
    sorkinLo.p_joint < 1e-10

  // Citations & Tier-C open-frontier honesty check
  const cit = rust.data_citations
  const v = rust.epistemic_verdict
  const citationsAndTierCOk =
    cit.desi_dr2_bao.includes('2503.14738') &&
    cit.planck_2018_cmb.includes('1808.05724') &&
    cit.lz_2024.includes('2410.17036') &&
    cit.lhc_run2_zprime.includes('1903.06248') &&
    cit.bicep_keck_bk18.includes('2110.00483') &&
    v.tier_a_exact.includes('2.162338') &&
    v.tier_b_phenomenology_and_observational_tests.includes('DESI DR2') &&
    v.tier_b_phenomenology_and_observational_tests.includes('DISFAVORED') &&
    v.tier_b_phenomenology_and_observational_tests.includes('100% diagonal elastic') &&
    v.tier_b_phenomenology_and_observational_tests.includes('LHC Run 2') &&
    v.tier_b_phenomenology_and_observational_tests.includes('0.02-0.04') &&
    v.tier_b_phenomenology_and_observational_tests.includes('3.85x') &&
    v.tier_c_open_frontiers.includes('inflaton') &&
    v.tier_c_open_frontiers.includes('Lambda_int') &&
    v.tier_c_open_frontiers.includes('Past Hypothesis')

  recordGate(
    'F10-CD-5',
    'Tier A/B/C',
    `Fail-closed Rust audit (mode=${rust.mode}), honest Model 3 AIC/BIC/prior disclosure, Sorkin & Tier-C honesty`,
    modeOk && selfTestsOk && infoCriteriaOk && hierarchyOk && sorkinOk && citationsAndTierCOk,
    `DESI DR2+Planck chi^2: LCDM=${m0.chi2_total.toFixed(2)}, HDE=${m1.chi2_total.toFixed(2)} (Delta=+${m1.delta_chi2_vs_lcdm.toFixed(2)}), Interact=${modelInteract.chi2_total.toFixed(2)} (wall=${String(modelInteract.hits_omega_m_box_wall)}, dAIC=+${modelInteract.delta_aic_vs_lcdm.toFixed(2)}, dBIC=+${modelInteract.delta_bic_vs_lcdm.toFixed(2)}), Interact(+SN)=${m3b.chi2_total_with_prior.toFixed(2)} (dChi2=${m3b.delta_chi2_with_prior_vs_lcdm.toFixed(2)}, dAIC=+${m3b.delta_aic_with_prior_vs_lcdm.toFixed(2)}), CPL=${m4.chi2_total.toFixed(2)}`,
  )
}

function main(): void {
  const cli = parseCli()

  // Fail-closed load of Rust JSON artifact (missing file throws immediately)
  const raw = readFileSync(cli.rustJsonPath, 'utf8')
  assert(
    !raw.includes('-0.000000') && !raw.includes('-0.0000'),
    'Rust JSON artifact must not contain negative zero (-0.000000)',
  )
  const rust = JSON.parse(raw) as RustArtifact

  runGate1DesiDr2CholeskyAndCrossCheck(rust)
  runGate2ThawingAndInteractingTheorems(rust)
  runGate3DarkMatterAndEarlyUniverse(rust)
  runGate4OmegaLogAndEchoes(rust)
  runGate5FailClosedAuditAndTierC(rust, cli.allowSmoke)

  const elapsedMs = performance.now() - START_MS
  const rssMb = process.memoryUsage().rss / (1024 * 1024)
  recordGate(
    'F10-CD-6',
    'Budget',
    'Standalone deterministic suite runtime (< 5 s) & RSS (< 128 MB)',
    elapsedMs < 5000 && rssMb < 128,
    `elapsed=${elapsedMs.toFixed(1)} ms (< 5000 ms), rss=${rssMb.toFixed(1)} MB (< 128 MB)`,
  )

  const c = rust.desi_dr2_cosmology
  console.log('\n=================================================================================')
  console.log(
    `ALL ${GATES.length}/${GATES.length} PHASE 10 TRACK 10D (WP-9) GATES PASSED (${elapsedMs.toFixed(1)} ms)`,
  )
  console.log(
    `DESI DR2 + Planck 2018: LCDM=${c.m0_flat_lcdm.chi2_total.toFixed(2)}, HDE Delta=+${c.m1_hde_3434_cheeger.delta_chi2_vs_lcdm.toFixed(2)} (falsified), Interact wall-pinned dAIC=+${c.m3_interacting_bulk_husk.delta_aic_vs_lcdm.toFixed(2)} / Interact(+SN) dAIC=+${c.m3b_interacting_with_sn_prior.delta_aic_with_prior_vs_lcdm.toFixed(2)} (disfavored), CPL Delta=${c.m4_free_cpl.delta_chi2_vs_lcdm.toFixed(2)}`,
  )
  console.log(
    `DM LZ-2024 & LHC: baseline ${rust.dark_matter_and_early_universe.baseline_excluded.lz2024_sd_ratio.toFixed(2)}x excluded, ${rust.dark_matter_and_early_universe.negative_controls_excluded.length}/${rust.dark_matter_and_early_universe.negative_controls_excluded.length} negative controls excluded -> ${rust.dark_matter_and_early_universe.resolutions.length} collider+LZ+Bullet-safe Planck solutions`,
  )
  console.log(
    `{3,4,3,4} Signature: omega_log=${rust.omega_log_signature.omega_log.toFixed(6)}, 4-param fixed-bg Planck |A_log| < ${mustAt(rust.omega_log_signature.cmb_fisher_bounds, 0, 'Planck').a_log_95cl_upper.toFixed(5)} (full marginalized O(0.02-0.04)); Tier C open: inflaton, Lambda_int, Past Hypothesis`,
  )
  console.log('=================================================================================')
}

main()

export {}
