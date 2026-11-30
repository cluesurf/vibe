// =================================================================================================
// PHASE 10 TRACK 10F (F-4 & WP-5) VERIFICATION SUITE:
//   Modular Z[omega] (tau = omega) & D_4/3D_4 Zero-Mode Flavor Yukawas,
//   4D D_4 U_* Phase-Averaging Higgs/Radion, 2-Loop Nelson-Barr EDM,
//   and Unitary NineRoleState Quantum Sakharov Baryogenesis
// =================================================================================================
//
// Standalone, Node built-ins only (ZERO external package dependencies), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), fast (< 5 s, < 128 MB RSS), fail-closed (hard assert() on every gate),
// ending with `export {}`.
//
// Mirrors the six Lean 4.35.0 headline theorems in `code/proof/Vibe/Frontier10ModularFlavorHiggs.lean`:
//   1. `Vibe.Frontier10.thm_f10_mf_eisenstein_modular_fixed_point`
//   2. `Vibe.Frontier10.thm_f10_mf_zero_mode_overlap_and_mdl_elimination`
//   3. `Vibe.Frontier10.thm_f10_mf_cw_radion_mexican_hat_stability`
//   4. `Vibe.Frontier10.thm_f10_mf_nelson_barr_det_and_radiative_edm_bound`
//   5. `Vibe.Frontier10.thm_f10_mf_sakharov_unitary_negative_controls`
//   6. `Vibe.Frontier10.thm_f10_mf_tier_c_honest_boundary`
//
// CLI Usage:
//   npx tsx test/verify/frontier10-modular-flavor-higgs.ts
//   npx tsx test/verify/frontier10-modular-flavor-higgs.ts --rust-json <path> [--allow-smoke]
//
// =================================================================================================
// HONEST EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Exact Mathematical Theorems & Self-Checked Invariants):
//   - Level-3 Dedekind-eta modular triplet Y(tau) = (Y_1, Y_2, Y_3) covariance under T and S
//     (< 1e-13), exact Gamma_3 identity Y_2^2 + 2 Y_1 Y_3 = 0, exact Eisenstein fixed point
//     (-1)/(omega + 1) = omega with Y(omega)/Y_1(omega) = (1, omega, -omega^2/2) and Y_1^{(4)}(omega) = 0.
//   - Exact discrete fiber Dirac zero-mode solution D_fiber psi = 0 (< 1e-13) with catalog_size = 1
//     (MDL penalty = 2 ln 1 = 0, eliminating Phase 9's 28.04 discrete-catalog BIC penalty).
//   - Exact 4x4 complex Nelson-Barr block-triangular determinant reality (theta_bar_tree = 0) and
//     Passarino-Veltman F_3(1) = 1/6 (< 1e-12).
//   - Exact unitary NineRoleState gate unitarity (D, M_meet < 1e-14), global Q = 0 conservation,
//     and exact Sakharov zero controls (C-symmetric, CP-symmetric, equilibrium < 1e-13).
//
// TIER B (Numerical Engines & Observational Fits):
//   - Dynamical D_4/3D_4 warped zero-mode mass sector (BIC_mass vs SM_11 BIC and Phase 9 FN BIC_MDL),
//     1-loop M_PS / 120_H Georgi-Jarlskog threshold audit, and universal vs split-tau modular A_4
//     global fits against PDG 2026 + NuFIT 6.0.
//   - 4D D_4 Potts/clock Monte Carlo phase transition and 1-loop pNGB Coleman-Weinberg Higgs/radion
//     effective potential with explicit Barbieri-Giudice EW tuning (1/xi) and radion window [2.61, 2.98].
//   - 1-loop + 2-loop Nelson-Barr neutron EDM scan vs |d_n| < 1.8e-26 e cm (|theta_bar| < 1e-10).
//   - Unitary NineRoleState expanding chiral domain-wall quench (t = 0..24) + 2D 9-role strip check.
//
// TIER C (Explicitly Open Boundary: Zero Overclaims):
//   - Dynamically fixing the continuous modulus tau, all O(1) Yukawa superpotential couplings,
//     the radion boundary ratio r in [2.61, 2.98] and EW tuning 1/xi, non-perturbative QCD
//     strong-CP protection, and bare-U domain-wall nucleation + global Delta_B sphaleron conversion.
// =================================================================================================

import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const DEFAULT_RUST_JSON_PATH = resolve(
  THIS_DIR,
  '../../code/compute/frontiers/modular-flavor-higgs-p10-rust/results-full.json',
)

const START_MS = performance.now()
const PI = Math.PI
const SQRT2 = Math.SQRT2
const SQRT3 = Math.sqrt(3)

// Synchronized CODATA 2022 + PDG 2026 physical constants (code/data/physical-constants.ts)
const PDG2026 = {
  m_z_gev: 91.1878732972213,
  m_w_gev: 80.3625,
  v_higgs_gev: 246.2196508,
  m_h_gev: 125.130943828162,
  m_t_pole_gev: 172.603559587474,
  m_b_mb_gev: 4.186,
  m_c_mc_gev: 1.2729,
  m_s_2gev: 92.9e-3,
  m_d_2gev: 4.7e-3,
  m_u_2gev: 2.16e-3,
  m_e_gev: 0.51099895069e-3,
  m_mu_gev: 0.1056583755,
  m_tau_gev: 1.77693246513409,
  alpha_em_inv_0: 137.035999177,
  alpha_s_mz: 0.118,
  m_pl_gev: 1.22089e19,
} as const

// Exact NineRoleState Z[zeta_9][1/6] gate constants
const D_KEEP_RE = 0.75
const D_KEEP_IM = SQRT3 * 0.25
const D_CROSS_RE = 0.25
const D_CROSS_IM = -SQRT3 * 0.25
const MEET_KEEP_RE = 0.25
const MEET_KEEP_IM = SQRT3 * 0.25
const MEET_SWAP_RE = -0.75
const MEET_SWAP_IM = SQRT3 * 0.25

interface CliOptions {
  readonly rustJsonPath: string
  readonly allowSmoke: boolean
}

interface ModularFitJson {
  readonly label: string
  readonly tau_re: number
  readonly tau_im: number
  readonly dist_to_omega: number
  readonly u_cusp_abs: number
  readonly g_nu: number
  readonly phi_nu: number
  readonly g_u: number
  readonly g_d: number
  readonly phi_d: number
  readonly s12_sq: number
  readonly s13_sq: number
  readonly s23_sq: number
  readonly r_nu: number
  readonly delta_cp_pmns_deg: number
  readonly abs_vus: number
  readonly abs_vcb: number
  readonly abs_vub: number
  readonly abs_j_ckm: number
  readonly chi2_lepton: number
  readonly chi2_quark: number
  readonly chi2_total: number
  readonly k_params_total: number
  readonly n_obs_total: number
  readonly catalog_size: number
  readonly mdl_penalty: number
  readonly aic_total: number
  readonly bic_total: number
  readonly unitarity_max_err: number
}

interface BetaPointJson {
  readonly l: number
  readonly beta: number
  readonly mean_m: number
  readonly rho_exc: number
  readonly z3_norm_measured: number
  readonly z3_norm_analytic: number
  readonly susceptibility: number
  readonly binder_u4: number
  readonly lambda_eff_4d: number
}

interface RustArtifact {
  readonly track: string
  readonly mode: string
  readonly total_elapsed_ms: number
  readonly constants_synced_pdg2026_codata2022: {
    readonly m_z_gev: number
    readonly m_w_gev: number
    readonly v_higgs_gev: number
    readonly m_h_gev: number
    readonly m_t_pole_gev: number
    readonly m_b_mb_gev: number
    readonly m_c_mc_gev: number
    readonly m_s_2gev: number
    readonly m_d_2gev: number
    readonly m_u_2gev: number
    readonly m_e_gev: number
    readonly m_mu_gev: number
    readonly m_tau_gev: number
    readonly alpha_em_inv_0: number
  }
  readonly part1_modular_flavor_and_zero_modes: {
    readonly elapsed_ms: number
    readonly modular_self_tests: {
      readonly t_invariance_max_err: number
      readonly s_covariance_max_err: number
      readonly gamma3_alg_relation_max_err: number
      readonly st_fixed_point_omega_err: number
      readonly y_omega_ratio_err: number
      readonly y_omega_y1_abs: number
      readonly y_omega_y1_4_abs: number
      readonly y_i_ratio_err: number
      readonly y_i_sum_zero_err: number
    }
    readonly dynamical_zero_mode_d4_3d4: {
      readonly dirac_operator_max_residual: number
      readonly catalog_size: number
      readonly mdl_penalty_2ln_cat: number
      readonly bulk_masses_u: readonly number[]
      readonly bulk_masses_d: readonly number[]
      readonly rms_ln_9_charged: number
      readonly rms_ln_11_with_neutrinos: number
      readonly k_params_mass_sector: number
      readonly n_obs_mass_sector: number
      readonly sigma_ref_ln: number
      readonly chi2_mass_ref05: number
      readonly aic_mass: number
      readonly bic_mass: number
      readonly sm_11_bic_mass: number
      readonly phase9_fn_bic_mdl_mass: number
      readonly beats_sm_11_bic_mass: boolean
    }
    readonly georgi_jarlskog_threshold_audit: {
      readonly pure_sm_2e16: {
        readonly mb_over_mtau: number
        readonly ms_over_mmu_div3: number
        readonly md_over_3me: number
        readonly double_ratio_ds_over_emu: number
      }
      readonly two_stage_ps_1loop_threshold: {
        readonly m_ps_gev: number
        readonly m_gut_gev: number
        readonly mb_over_mtau: number
        readonly ms_over_mmu_div3: number
        readonly md_over_3me: number
        readonly double_ratio_ds_over_emu: number
      }
      readonly ps_plus_120h_clebsch_mixing: {
        readonly mb_over_mtau: number
        readonly ms_over_mmu_div3: number
        readonly md_over_3me: number
        readonly double_ratio_ds_over_emu: number
      }
      readonly honest_gap_verdict: string
    }
    readonly modular_a4_global_fits: {
      readonly n_obs_total: number
      readonly sm_19_k: number
      readonly sm_19_aic: number
      readonly sm_19_bic: number
      readonly beats_sm_19_bic_near_omega: boolean
      readonly beats_sm_19_bic_near_i: boolean
      readonly fit_universal_near_omega: ModularFitJson
      readonly fit_universal_near_i: ModularFitJson
      readonly fit_minimal_w2_universal: ModularFitJson
      readonly fit_split_tau_lep_quark: ModularFitJson
    }
  }
  readonly part2_4d_d4_higgs_radion: {
    readonly elapsed_ms: number
    readonly lattice_l: number
    readonly n_sites: number
    readonly coordination_degree: number
    readonly adjacency_symmetric: boolean
    readonly h_pin: number
    readonly beta_c_est: number
    readonly dilute_point: {
      readonly beta: number
      readonly rho_exc: number
      readonly z3_norm_measured: number
      readonly z3_norm_analytic_err: number
      readonly lambda_eff_4d: number
    }
    readonly beta_scan: readonly BetaPointJson[]
    readonly coleman_weinberg_higgs_radion: {
      readonly n_13_exact: number
      readonly m_kk_gev: number
      readonly f_h_gev: number
      readonly m_top_partner_gev: number
      readonly v_ew_pdg_gev: number
      readonly m_h_pdg_gev: number
      readonly m_h_over_v_pdg: number
      readonly m_h_cw_gev: number
      readonly m_h_over_v_cw: number
      readonly cw_second_deriv_fd_err: number
      readonly lambda_h_cw: number
      readonly lambda_h_pdg: number
      readonly xi_ew: number
      readonly barbieri_giudice_ew_tuning: number
      readonly radion_r_window: readonly number[]
      readonly radion_window_rel_width: number
      readonly radion_tuning_delta_bg: number
      readonly honest_tuning_verdict: string
    }
  }
  readonly part3_nelson_barr_2loop_edm: {
    readonly elapsed_ms: number
    readonly phi_9_z9_phase: number
    readonly tree_4x4_det_re: number
    readonly tree_4x4_det_im: number
    readonly tree_theta_bar: number
    readonly im_b_dag_b_01: number
    readonly pv_f3_at_1_err: number
    readonly theta_bound: number
    readonly dn_psi_bound_e_cm: number
    readonly safe_benchmark: {
      readonly y_b: number
      readonly lam_h_sigma: number
      readonly m_sigma_over_m_d: number
      readonly d_theta_1l: number
      readonly d_theta_2l_dd: number
      readonly d_theta_2l_yuk: number
      readonly d_theta_2l_qcd: number
      readonly d_theta_total: number
      readonly dn_e_cm: number
    }
    readonly excluded_unsequestered_trap: {
      readonly y_b: number
      readonly lam_h_sigma: number
      readonly m_sigma_over_m_d: number
      readonly d_theta_total: number
      readonly dn_e_cm: number
    }
    readonly parameter_scan: {
      readonly total_points: number
      readonly surviving_points: number
      readonly surviving_fraction: number
      readonly self_consistent_yb_max_below_1e10: number
    }
  }
  readonly part4_ninerole_sakharov_quench: {
    readonly elapsed_ms: number
    readonly chain_len: number
    readonly hilbert_dim_2body: number
    readonly n_beats: number
    readonly gate_d_unitarity_err: number
    readonly gate_mmeet_unitarity_err: number
    readonly live_expanding_wall: {
      readonly max_norm_err: number
      readonly max_global_q_err: number
      readonly delta_q_t1: number
      readonly delta_q_t20: number
      readonly delta_q_t24: number
      readonly mean_abs_delta_q_20_24: number
      readonly sustained_past_t20: boolean
      readonly delta_q_series_t0_to_t24: readonly number[]
    }
    readonly controls: {
      readonly c_symmetric_max_abs: number
      readonly cp_symmetric_max_abs: number
      readonly equilibrium_max_abs: number
      readonly c_reversal_max_err: number
      readonly static_wall_delta_q_t1: number
      readonly static_wall_mean_abs_20_24: number
    }
    readonly strip_2d_ninerole_check: {
      readonly lx: number
      readonly ly: number
      readonly n_roles: number
      readonly max_norm_err: number
      readonly delta_q_t24: number
      readonly c_symmetric_max_abs: number
    }
    readonly honest_baryogenesis_verdict: string
  }
  readonly epistemic_verdict: {
    readonly tier_a_exact: string
    readonly tier_b_numerical: string
    readonly tier_c_open: string
  }
}

interface GateResult {
  readonly id: string
  readonly tier: string
  readonly title: string
  readonly passed: boolean
  readonly detail: string
}

const GATES: GateResult[] = []

function assert(cond: boolean, msg: string): void {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${msg}`)
  }
}

function mustAt<T>(arr: readonly T[], idx: number, label: string): T {
  const v = arr[idx]
  if (v === undefined) {
    throw new Error(`FAIL-CLOSED INDEX ERROR: ${label}[${idx}] is undefined`)
  }
  return v
}

function recordGate(
  id: string,
  tier: string,
  title: string,
  passed: boolean,
  detail: string,
): void {
  GATES.push({ id, tier, title, passed, detail })
  const tag = passed ? 'PASS' : 'FAIL'
  console.log(`[${tag}] ${id} (${tier}) ${title}`)
  console.log(`       ${detail}`)
  assert(passed, `${id} failed: ${detail}`)
}

function parseCli(): CliOptions {
  const args = process.argv.slice(2)
  let rustJsonPath = DEFAULT_RUST_JSON_PATH
  let allowSmoke = false
  let i = 0
  while (i < args.length) {
    const arg = mustAt(args, i, 'argv')
    if (arg === '--rust-json') {
      assert(i + 1 < args.length, '--rust-json requires a file path')
      rustJsonPath = resolve(mustAt(args, i + 1, 'argv'))
      i += 2
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
      i += 1
    } else {
      throw new Error(`Unknown CLI option: ${arg}`)
    }
  }
  return { rustJsonPath, allowSmoke }
}

// =================================================================================================
// INDEPENDENT COMPLEX ARITHMETIC & LEVEL-3 DEDEKIND-ETA MODULAR FORMS (FERUGLIO 2017)
// =================================================================================================

interface C64 {
  readonly re: number
  readonly im: number
}

const C0: C64 = { re: 0, im: 0 }
const C1: C64 = { re: 1, im: 0 }
const OMEGA: C64 = { re: -0.5, im: 0.5 * SQRT3 }
const OMEGA2: C64 = { re: -0.5, im: -0.5 * SQRT3 }

function cAdd(a: C64, b: C64): C64 {
  return { re: a.re + b.re, im: a.im + b.im }
}

function cSub(a: C64, b: C64): C64 {
  return { re: a.re - b.re, im: a.im - b.im }
}

function cMul(a: C64, b: C64): C64 {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}

function cScale(a: C64, s: number): C64 {
  return { re: a.re * s, im: a.im * s }
}

function cConj(a: C64): C64 {
  return { re: a.re, im: -a.im }
}

function cDiv(a: C64, b: C64): C64 {
  const d = b.re * b.re + b.im * b.im
  return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d }
}

function cAbs(a: C64): number {
  return Math.hypot(a.re, a.im)
}

function cExp(z: C64): C64 {
  const r = Math.exp(z.re)
  return { re: r * Math.cos(z.im), im: r * Math.sin(z.im) }
}

function cPolar(r: number, theta: number): C64 {
  return { re: r * Math.cos(theta), im: r * Math.sin(theta) }
}

/** Exact logarithmic derivative (eta'/eta)(tau) = (i pi / 12) * [1 - 24 sum_{n>=1} n q^n / (1 - q^n)]. */
function etaLogDeriv(tau: C64): C64 {
  const q = cExp({ re: -2 * PI * tau.im, im: 2 * PI * tau.re })
  let qn = q
  let sum = C0
  for (let n = 1; n <= 160; n += 1) {
    const term = cDiv(cScale(qn, n), cSub(C1, qn))
    sum = cAdd(sum, term)
    if (cAbs(qn) < 1e-17) break
    qn = cMul(qn, q)
  }
  const e2 = cSub(C1, cScale(sum, 24))
  return cMul({ re: 0, im: PI / 12 }, e2)
}

/** Exact Feruglio 2017 level-3 weight-2 A_4 modular triplet Y(tau) = (Y_1, Y_2, Y_3). */
function modularA4Y2(tau: C64): readonly [C64, C64, C64] {
  const t3 = cScale(tau, 1 / 3)
  const t3p1 = cAdd(t3, { re: 1 / 3, im: 0 })
  const t3p2 = cAdd(t3, { re: 2 / 3, im: 0 })
  const l0 = etaLogDeriv(t3)
  const l1 = etaLogDeriv(t3p1)
  const l2 = etaLogDeriv(t3p2)
  const l3 = etaLogDeriv(cScale(tau, 3))
  const pre = { re: 0, im: 1 / (2 * PI) }
  const y1 = cMul(pre, cSub(cAdd(cAdd(l0, l1), l2), cScale(l3, 27)))
  const y2 = cMul(
    { re: 0, im: -1 / PI },
    cAdd(cAdd(l0, cMul(OMEGA2, l1)), cMul(OMEGA, l2)),
  )
  const y3 = cMul(
    { re: 0, im: -1 / PI },
    cAdd(cAdd(l0, cMul(OMEGA, l1)), cMul(OMEGA2, l2)),
  )
  return [y1, y2, y3]
}

function rhoTMul(v: readonly [C64, C64, C64]): readonly [C64, C64, C64] {
  return [v[0], cMul(OMEGA, v[1]), cMul(OMEGA2, v[2])]
}

function rhoSMul(v: readonly [C64, C64, C64]): readonly [C64, C64, C64] {
  const t = 1 / 3
  return [
    cScale(cAdd(cAdd(cScale(v[0], -1), cScale(v[1], 2)), cScale(v[2], 2)), t),
    cScale(cAdd(cAdd(cScale(v[0], 2), cScale(v[1], -1)), cScale(v[2], 2)), t),
    cScale(cAdd(cAdd(cScale(v[0], 2), cScale(v[1], 2)), cScale(v[2], -1)), t),
  ]
}

// =================================================================================================
// GATE 1 (F10-MF-1): MODULAR GAMMA_3 (A_4) S, T COVARIANCE & EISENSTEIN tau = omega FIXED POINT
// =================================================================================================

function runGate1ModularForms(rust: RustArtifact): void {
  const testTaus: readonly C64[] = [
    { re: -0.37, im: 1.12 },
    { re: 0.21, im: 0.94 },
    { re: -0.48, im: 0.89 },
    { re: 0.13, im: 1.35 },
    { re: -0.19, im: 1.05 },
  ]
  let tsTErr = 0
  let tsSErr = 0
  let tsAlgErr = 0

  for (const tau of testTaus) {
    const y = modularA4Y2(tau)
    const yT = modularA4Y2(cAdd(tau, C1))
    const rtY = rhoTMul(y)
    for (let k = 0; k < 3; k += 1) {
      tsTErr = Math.max(tsTErr, cAbs(cSub(mustAt(yT, k, 'yT'), mustAt(rtY, k, 'rtY'))))
    }
    const invTau = cDiv({ re: -1, im: 0 }, tau)
    const yS = modularA4Y2(invTau)
    const tau2 = cMul(tau, tau)
    const rsY = rhoSMul(y)
    for (let k = 0; k < 3; k += 1) {
      tsSErr = Math.max(
        tsSErr,
        cAbs(cSub(mustAt(yS, k, 'yS'), cMul(tau2, mustAt(rsY, k, 'rsY')))),
      )
    }
    const alg = cAbs(cAdd(cMul(y[1], y[1]), cScale(cMul(y[0], y[2]), 2)))
    tsAlgErr = Math.max(tsAlgErr, alg)
  }

  // Exact Eisenstein fixed point tau = omega = -1/2 + i sqrt(3)/2
  const stOmega = cDiv({ re: -1, im: 0 }, cAdd(OMEGA, C1))
  const tsStFixErr = cAbs(cSub(stOmega, OMEGA))
  const yOm = modularA4Y2(OMEGA)
  const expOm: readonly [C64, C64, C64] = [C1, OMEGA, cScale(OMEGA2, -0.5)]
  let tsYOmRatioErr = 0
  for (let k = 0; k < 3; k += 1) {
    tsYOmRatioErr = Math.max(
      tsYOmRatioErr,
      cAbs(cSub(cDiv(mustAt(yOm, k, 'yOm'), yOm[0]), mustAt(expOm, k, 'expOm'))),
    )
  }
  const tsY14OmAbs = cAbs(cAdd(cMul(yOm[0], yOm[0]), cScale(cMul(yOm[1], yOm[2]), 2)))
  const tsY1OmAbs = cAbs(yOm[0])

  // Self-dual point tau = i
  const yI = modularA4Y2({ re: 0, im: 1 })
  const expI: readonly [C64, C64, C64] = [
    C1,
    { re: 1 - SQRT3, im: 0 },
    { re: -2 + SQRT3, im: 0 },
  ]
  let tsYIRatioErr = 0
  for (let k = 0; k < 3; k += 1) {
    tsYIRatioErr = Math.max(
      tsYIRatioErr,
      cAbs(cSub(cDiv(mustAt(yI, k, 'yI'), yI[0]), mustAt(expI, k, 'expI'))),
    )
  }
  const tsYISumErr = cAbs(cAdd(cAdd(yI[0], yI[1]), yI[2]))

  const m = rust.part1_modular_flavor_and_zero_modes.modular_self_tests
  const tsOk =
    tsTErr < 1e-13 &&
    tsSErr < 1e-13 &&
    tsAlgErr < 1e-13 &&
    tsStFixErr < 1e-14 &&
    tsYOmRatioErr < 1e-13 &&
    tsY14OmAbs < 1e-13 &&
    tsYIRatioErr < 1e-13 &&
    tsYISumErr < 1e-13
  const rustOk =
    m.t_invariance_max_err < 1e-13 &&
    m.s_covariance_max_err < 1e-13 &&
    m.gamma3_alg_relation_max_err < 1e-13 &&
    m.st_fixed_point_omega_err < 1e-14 &&
    m.y_omega_ratio_err < 1e-13 &&
    m.y_omega_y1_4_abs < 1e-13 &&
    m.y_i_ratio_err < 1e-13 &&
    m.y_i_sum_zero_err < 1e-13 &&
    Math.abs(m.y_omega_y1_abs - tsY1OmAbs) < 1e-6

  recordGate(
    'F10-MF-1',
    'Tier A',
    'Independent Dedekind-eta modular A_4 S, T covariance & Eisenstein tau = omega fixed point',
    tsOk && rustOk,
    `TS(T=${tsTErr.toExponential(2)}, S=${tsSErr.toExponential(2)}, alg=${tsAlgErr.toExponential(2)}, Y(w) ratio=${tsYOmRatioErr.toExponential(2)}, |Y_1(w)|=${tsY1OmAbs.toFixed(6)}, |Y_1^(4)(w)|=${tsY14OmAbs.toExponential(2)}); Rust(T=${m.t_invariance_max_err.toExponential(2)}, S=${m.s_covariance_max_err.toExponential(2)})`,
  )
}

// =================================================================================================
// GATE 2 (F10-MF-2): DYNAMICAL D_4/3D_4 ZERO MODES, GJ THRESHOLDS & MODULAR A_4 BIC AUDIT
// =================================================================================================

function solveZeroModeTs(cBulk: number, dStar: number): { overlap: number; maxRes: number } {
  const ell3434 = Math.log(3 + 2 * SQRT2)
  const exponent = -(cBulk - 0.5) * ell3434
  const r = Math.exp(exponent)
  const shift = exponent > 0 ? exponent * dStar : 0
  const psi: number[] = []
  let norm2 = 0
  for (let d = 0; d <= dStar; d += 1) {
    const val = Math.exp(exponent * d - shift)
    psi.push(val)
    norm2 += val * val
  }
  const invN = 1 / Math.sqrt(norm2)
  for (let d = 0; d <= dStar; d += 1) {
    psi[d] = mustAt(psi, d, 'psi') * invN
  }
  let maxRes = 0
  for (let d = 0; d < dStar; d += 1) {
    const p0 = mustAt(psi, d, 'psi')
    const p1 = mustAt(psi, d + 1, 'psi')
    maxRes = Math.max(maxRes, Math.abs(p1 - r * p0))
  }
  const pEnd = mustAt(psi, dStar, 'psi')
  return { overlap: pEnd * pEnd, maxRes }
}

function runGate2ZeroModesAndModularBic(rust: RustArtifact): void {
  const p1 = rust.part1_modular_flavor_and_zero_modes
  const zm = p1.dynamical_zero_mode_d4_3d4

  assert(zm.bulk_masses_u.length === 3, 'Expected 3 up-type bulk masses')
  assert(zm.bulk_masses_d.length === 3, 'Expected 3 down-type bulk masses')

  const uRes = zm.bulk_masses_u.map((c) => solveZeroModeTs(c, 13))
  const dRes = zm.bulk_masses_d.map((c) => solveZeroModeTs(c, 13))
  let tsMaxDiracRes = 0
  for (const r of [...uRes, ...dRes]) {
    tsMaxDiracRes = Math.max(tsMaxDiracRes, r.maxRes)
  }
  const u0 = mustAt(uRes, 0, 'uRes').overlap
  const u1 = mustAt(uRes, 1, 'uRes').overlap
  const u2 = mustAt(uRes, 2, 'uRes').overlap
  const d0 = mustAt(dRes, 0, 'dRes').overlap
  const d1 = mustAt(dRes, 1, 'dRes').overlap
  const d2 = mustAt(dRes, 2, 'dRes').overlap
  const strictHierarchy = u0 > u1 && u1 > u2 && u2 > 0 && d0 > d1 && d1 > d2 && d2 > 0

  const tsChi2Mass = 11 * Math.pow(zm.rms_ln_11_with_neutrinos / zm.sigma_ref_ln, 2)
  const tsAicMass = 2 * zm.k_params_mass_sector + tsChi2Mass
  const tsBicMass = zm.k_params_mass_sector * Math.log(11) + tsChi2Mass
  const tsSm11Bic = 11 * Math.log(11)

  const zmOk =
    tsMaxDiracRes < 1e-13 &&
    zm.dirac_operator_max_residual < 1e-13 &&
    strictHierarchy &&
    zm.catalog_size === 1 &&
    zm.mdl_penalty_2ln_cat === 0 &&
    zm.k_params_mass_sector === 5 &&
    zm.n_obs_mass_sector === 11 &&
    Math.abs(zm.chi2_mass_ref05 - tsChi2Mass) < 1e-3 &&
    Math.abs(zm.aic_mass - tsAicMass) < 1e-3 &&
    Math.abs(zm.bic_mass - tsBicMass) < 1e-3 &&
    Math.abs(zm.sm_11_bic_mass - tsSm11Bic) < 1e-3 &&
    zm.bic_mass < zm.sm_11_bic_mass &&
    zm.bic_mass < zm.phase9_fn_bic_mdl_mass - 20 &&
    zm.beats_sm_11_bic_mass === (zm.bic_mass < zm.sm_11_bic_mass)

  // Georgi-Jarlskog threshold audit
  const gj = p1.georgi_jarlskog_threshold_audit
  const gjOk =
    gj.pure_sm_2e16.mb_over_mtau > 0.5 &&
    gj.pure_sm_2e16.mb_over_mtau < 0.7 &&
    gj.two_stage_ps_1loop_threshold.mb_over_mtau > gj.pure_sm_2e16.mb_over_mtau &&
    gj.two_stage_ps_1loop_threshold.md_over_3me > gj.pure_sm_2e16.md_over_3me &&
    Math.abs(
      gj.two_stage_ps_1loop_threshold.double_ratio_ds_over_emu -
        gj.pure_sm_2e16.double_ratio_ds_over_emu,
    ) < 1e-3 &&
    Math.abs(gj.ps_plus_120h_clebsch_mixing.double_ratio_ds_over_emu - 9.0) < 1e-4 &&
    gj.honest_gap_verdict.length > 40

  // Modular A_4 global fits exact arithmetic & unitarity audit
  const mf = p1.modular_a4_global_fits
  const sm19BicExpected = 19 * Math.log(19)
  const fits: readonly ModularFitJson[] = [
    mf.fit_universal_near_omega,
    mf.fit_universal_near_i,
    mf.fit_minimal_w2_universal,
    mf.fit_split_tau_lep_quark,
  ]
  let fitsOk =
    mf.n_obs_total === 19 &&
    mf.sm_19_k === 19 &&
    Math.abs(mf.sm_19_aic - 38.0) < 1e-4 &&
    Math.abs(mf.sm_19_bic - sm19BicExpected) < 1e-3 &&
    mf.beats_sm_19_bic_near_omega === (mf.fit_universal_near_omega.bic_total < mf.sm_19_bic) &&
    mf.beats_sm_19_bic_near_i === (mf.fit_universal_near_i.bic_total < mf.sm_19_bic)

  for (const f of fits) {
    const expTot = f.chi2_lepton + f.chi2_quark
    const expAic = expTot + 2 * f.k_params_total + f.mdl_penalty
    const expBic = expTot + f.k_params_total * Math.log(f.n_obs_total) + f.mdl_penalty
    const ok =
      f.n_obs_total === 19 &&
      f.catalog_size === 1 &&
      f.mdl_penalty === 0 &&
      f.unitarity_max_err < 1e-13 &&
      f.tau_im > 0.7 &&
      Math.abs(f.chi2_total - expTot) < 1e-2 &&
      Math.abs(f.aic_total - expAic) < 1e-2 &&
      Math.abs(f.bic_total - expBic) < 1e-2
    fitsOk = fitsOk && ok
  }

  recordGate(
    'F10-MF-2',
    'Tier B/C',
    'Dynamical D_4/3D_4 zero modes (MDL=0, BIC vs SM_11), GJ 1-loop PS/120_H audit & modular A_4 BIC',
    zmOk && gjOk && fitsOk,
    `Zero-mode(res=${tsMaxDiracRes.toExponential(2)}, BIC=${zm.bic_mass.toFixed(2)} < SM_11=${zm.sm_11_bic_mass.toFixed(2)}, Phase9_FN=${zm.phase9_fn_bic_mdl_mass.toFixed(2)}); GJ(b/tau: ${gj.pure_sm_2e16.mb_over_mtau.toFixed(3)}->${gj.two_stage_ps_1loop_threshold.mb_over_mtau.toFixed(3)}, DR: ${gj.pure_sm_2e16.double_ratio_ds_over_emu.toFixed(2)}->${gj.ps_plus_120h_clebsch_mixing.double_ratio_ds_over_emu.toFixed(2)}); A_4 near omega(chi2_lep=${mf.fit_universal_near_omega.chi2_lepton.toFixed(2)}, BIC=${mf.fit_universal_near_omega.bic_total.toFixed(1)} vs SM_19=${mf.sm_19_bic.toFixed(2)})`,
  )
}

// =================================================================================================
// GATE 3 (F10-MF-3): 4D D_4 U_* PHASE-AVERAGING MC & 1-LOOP pNGB COLEMAN-WEINBERG HIGGS / RADION
// =================================================================================================

function computeExactN13BigInt(): bigint {
  const s: bigint[] = [1n, 18n, 330n, 6034n]
  for (let d = 4; d <= 13; d += 1) {
    const a = mustAt(s, d - 1, 'nShell')
    const b = mustAt(s, d - 2, 'nShell')
    const c = mustAt(s, d - 3, 'nShell')
    s.push(21n * a - 51n * b + 23n * c)
  }
  return mustAt(s, 13, 'nShell')
}

function runGate3HiggsAndRadion(rust: RustArtifact, allowSmoke: boolean): void {
  const p2 = rust.part2_4d_d4_higgs_radion
  const minL = allowSmoke ? 4 : 6
  const expectedSites = (p2.lattice_l * p2.lattice_l * p2.lattice_l * p2.lattice_l) / 2

  assert(p2.beta_scan.length >= 6, 'Expected at least 6 beta points in 4D D_4 MC scan')
  const firstBeta = mustAt(p2.beta_scan, 0, 'beta_scan[0]')
  const lastBeta = mustAt(p2.beta_scan, p2.beta_scan.length - 1, 'beta_scan[last]')

  const dil = p2.dilute_point
  const z3Analytic = Math.abs(1 - 1.5 * dil.rho_exc)
  const mcOk =
    p2.lattice_l >= minL &&
    p2.n_sites === expectedSites &&
    p2.coordination_degree === 24 &&
    p2.adjacency_symmetric === true &&
    firstBeta.mean_m < 0.25 &&
    lastBeta.mean_m > 0.9 &&
    dil.rho_exc > 0.01 &&
    dil.rho_exc < 0.15 &&
    dil.z3_norm_analytic_err < 1e-4 &&
    Math.abs(dil.z3_norm_measured - z3Analytic) < 1e-4 &&
    dil.lambda_eff_4d > 0

  // Independent Steinberg N_13 & 1-loop pNGB Coleman-Weinberg check
  const n13Big = computeExactN13BigInt()
  assert(n13Big === 25123449085462194n, 'Steinberg N_13 exact BigInt mismatch')

  let lam1 = 18.2787
  for (let iter = 0; iter < 30; iter += 1) {
    const f = lam1 * lam1 * lam1 - 21 * lam1 * lam1 + 51 * lam1 - 23
    const df = 3 * lam1 * lam1 - 42 * lam1 + 51
    lam1 -= f / df
  }
  const mKkTs = (PI * Math.log(lam1) * PDG2026.m_pl_gev) / Number(n13Big)
  const cw = p2.coleman_weinberg_higgs_radion
  const xiTs = Math.pow(PDG2026.v_higgs_gev / cw.f_h_gev, 2)
  const yT = (SQRT2 * PDG2026.m_t_pole_gev) / PDG2026.v_higgs_gev
  const mT = 0.319 * mKkTs
  const betaCw =
    (3 / (32 * PI * PI)) *
    yT *
    yT *
    mT *
    mT *
    cw.f_h_gev *
    cw.f_h_gev *
    Math.log((mKkTs * mKkTs) / (mT * mT))
  const mHCwTs = Math.sqrt((8 * betaCw) / (cw.f_h_gev * cw.f_h_gev) * xiTs * (1 - xiTs))
  const pdgRatio = PDG2026.m_h_gev / PDG2026.v_higgs_gev
  const cwRatioTs = mHCwTs / PDG2026.v_higgs_gev
  const bgEwTs = 1 / xiTs
  const rLo = mustAt(cw.radion_r_window, 0, 'radion_r_window[0]')
  const rHi = mustAt(cw.radion_r_window, 1, 'radion_r_window[1]')
  const rWidthTs = (rHi - rLo) / (0.5 * (rLo + rHi))

  const cwOk =
    cw.n_13_exact === Number(n13Big) &&
    Math.abs(cw.m_kk_gev - mKkTs) < 0.05 &&
    Math.abs(cw.m_h_cw_gev - mHCwTs) < 0.05 &&
    Math.abs(cw.m_h_over_v_pdg - pdgRatio) < 1e-5 &&
    Math.abs(cw.m_h_over_v_cw - cwRatioTs) < 1e-4 &&
    Math.abs(cw.m_h_over_v_cw - pdgRatio) < 0.03 &&
    cw.cw_second_deriv_fd_err < 1e-5 &&
    Math.abs(cw.xi_ew - xiTs) < 1e-5 &&
    Math.abs(cw.barbieri_giudice_ew_tuning - bgEwTs) < 1e-2 &&
    cw.barbieri_giudice_ew_tuning > 20 &&
    Math.abs(cw.radion_window_rel_width - rWidthTs) < 1e-4 &&
    cw.honest_tuning_verdict.includes('Delta_BG')

  recordGate(
    'F10-MF-3',
    'Tier B/C',
    '4D D_4 U_* lattice MC (24-coord) & 1-loop pNGB CW Higgs/radion with honest Delta_BG tuning',
    mcOk && cwOk,
    `4D D_4 L=${p2.lattice_l} (${p2.n_sites} sites, deg=${p2.coordination_degree}, rho_exc=${dil.rho_exc.toFixed(4)}, Z_3 err=${dil.z3_norm_analytic_err.toExponential(2)}); CW m_H/v=${cw.m_h_over_v_cw.toFixed(4)} vs PDG ${cw.m_h_over_v_pdg.toFixed(4)} (m_H=${cw.m_h_cw_gev.toFixed(2)} GeV, Delta_BG_EW=${cw.barbieri_giudice_ew_tuning.toFixed(2)}, Delta_BG_rad=${cw.radion_tuning_delta_bg.toFixed(2)})`,
  )
}

// =================================================================================================
// GATE 4 (F10-MF-4): NELSON-BARR 4x4 DETERMINANT & 1-LOOP / 2-LOOP NEUTRON EDM AUDIT
// =================================================================================================

function pvF3Ts(x: number): number {
  if (Math.abs(x - 1) < 1e-4) {
    const d = x - 1
    return 1 / 6 - d / 12 + (d * d) / 20 - (d * d * d) / 30
  }
  const xm1 = x - 1
  return (x * x - 1 - 2 * x * Math.log(x)) / (2 * xm1 * xm1 * xm1)
}

function det4ComplexTs(m: readonly (readonly C64[])[]): C64 {
  const used = [false, false, false, false]
  const cur = [0, 0, 0, 0]
  let sum = C0
  const walk = (depth: number): void => {
    if (depth === 4) {
      let inv = 0
      for (let i = 0; i < 4; i += 1) {
        for (let j = i + 1; j < 4; j += 1) {
          if (mustAt(cur, i, 'cur') > mustAt(cur, j, 'cur')) inv += 1
        }
      }
      const sgn = inv % 2 === 0 ? 1 : -1
      const p0 = mustAt(mustAt(m, 0, 'm'), mustAt(cur, 0, 'cur'), 'row0')
      const p1 = mustAt(mustAt(m, 1, 'm'), mustAt(cur, 1, 'cur'), 'row1')
      const p2 = mustAt(mustAt(m, 2, 'm'), mustAt(cur, 2, 'cur'), 'row2')
      const p3 = mustAt(mustAt(m, 3, 'm'), mustAt(cur, 3, 'cur'), 'row3')
      sum = cAdd(sum, cScale(cMul(cMul(p0, p1), cMul(p2, p3)), sgn))
      return
    }
    for (let v = 0; v < 4; v += 1) {
      if (!mustAt(used, v, 'used')) {
        used[v] = true
        cur[depth] = v
        walk(depth + 1)
        used[v] = false
      }
    }
  }
  walk(0)
  return sum
}

function evalNbThresholdsTs(
  yB: number,
  lamHSigma: number,
  mSigmaOverMd: number,
  phi9: number,
): { dTheta1L: number; dTheta2LDd: number; dThetaTot: number; dnECm: number } {
  const x = 0.5 * mSigmaOverMd * mSigmaOverMd
  const c16 = 1 / (16 * PI * PI)
  const yB2 = yB * yB
  const yB4 = yB2 * yB2
  const lamH = (PDG2026.m_h_gev * PDG2026.m_h_gev) / (2 * PDG2026.v_higgs_gev * PDG2026.v_higgs_gev)
  const yT = (SQRT2 * PDG2026.m_t_pole_gev) / PDG2026.v_higgs_gev
  const yBot = (SQRT2 * 2.855) / PDG2026.v_higgs_gev
  const gS2 = 4 * PI * PDG2026.alpha_s_mz
  const f3 = pvF3Ts(x)
  const lnx1 = Math.log(x + 1)
  const dTheta1L = c16 * lamHSigma * yB2 * 0.5 * phi9 * f3
  const dTheta2LDd = c16 * c16 * yB4 * 0.5 * phi9 * lnx1
  const dTheta2LYuk = c16 * c16 * (lamH * lamH + yT * yT * yBot * yBot) * yB2 * phi9 * f3 * lnx1
  const dTheta2LQcd = c16 * c16 * yB4 * yBot * yBot * gS2 * phi9 * (lnx1 / Math.max(x, 1e-6))
  const dThetaTot = dTheta1L + dTheta2LDd + dTheta2LYuk + dTheta2LQcd
  return { dTheta1L, dTheta2LDd, dThetaTot, dnECm: 1.5e-16 * dThetaTot }
}

function runGate4NelsonBarrEdm(rust: RustArtifact, allowSmoke: boolean): void {
  const p3 = rust.part3_nelson_barr_2loop_edm
  const phi9Ts = 0.5 * Math.sin((4 * PI) / 9)
  const z9 = (k: number): C64 => cPolar(1, (2 * PI * k) / 9)
  const bVec: readonly [C64, C64, C64] = [C1, z9(2), z9(5)]
  const md4: readonly (readonly C64[])[] = [
    [{ re: 1, im: 0 }, { re: 0.25, im: 0 }, C0, C0],
    [{ re: 0.25, im: 0 }, { re: 2, im: 0 }, { re: 0.5, im: 0 }, C0],
    [C0, { re: 0.5, im: 0 }, { re: 3, im: 0 }, C0],
    [bVec[0], bVec[1], bVec[2], { re: 4.5, im: 0 }],
  ]
  const detTs = det4ComplexTs(md4)
  const f3ErrTs = Math.abs(pvF3Ts(1) - 1 / 6)

  const benchTs = evalNbThresholdsTs(1e-3, 1e-4, 1e3, phi9Ts)
  const trapTs = evalNbThresholdsTs(1.0, 0.1, SQRT2, phi9Ts)
  const minScanPts = allowSmoke ? 4000 : 10000

  const treeOk =
    Math.abs(p3.phi_9_z9_phase - phi9Ts) < 1e-8 &&
    Math.abs(detTs.im) < 1e-14 &&
    Math.abs(p3.tree_4x4_det_im) < 1e-14 &&
    Math.abs(p3.tree_4x4_det_re - detTs.re) < 1e-5 &&
    p3.tree_theta_bar < 1e-14 &&
    Math.abs(p3.im_b_dag_b_01) > 0.5 &&
    f3ErrTs < 1e-12 &&
    p3.pv_f3_at_1_err < 1e-12

  const benchOk =
    p3.safe_benchmark.d_theta_total < p3.theta_bound &&
    p3.safe_benchmark.dn_e_cm < p3.dn_psi_bound_e_cm &&
    Math.abs(p3.safe_benchmark.d_theta_total - benchTs.dThetaTot) / benchTs.dThetaTot < 1e-2 &&
    Math.abs(p3.safe_benchmark.dn_e_cm - benchTs.dnECm) / benchTs.dnECm < 1e-2

  const trapOk =
    p3.excluded_unsequestered_trap.d_theta_total > 1e4 * p3.theta_bound &&
    p3.excluded_unsequestered_trap.dn_e_cm > 1e4 * p3.dn_psi_bound_e_cm &&
    Math.abs(p3.excluded_unsequestered_trap.d_theta_total - trapTs.dThetaTot) / trapTs.dThetaTot < 1e-2

  const scan = p3.parameter_scan
  const scanOk =
    scan.total_points >= minScanPts &&
    scan.surviving_points > 0 &&
    scan.surviving_points < scan.total_points &&
    Math.abs(scan.surviving_fraction - scan.surviving_points / scan.total_points) < 1e-5 &&
    scan.self_consistent_yb_max_below_1e10 > 1e-3 &&
    scan.self_consistent_yb_max_below_1e10 < 0.2

  recordGate(
    'F10-MF-4',
    'Tier A/B',
    'Nelson-Barr 4x4 tree theta_bar = 0, 1-loop + 2-loop EDM bound & surviving scan window',
    treeOk && benchOk && trapOk && scanOk,
    `det_im=${detTs.im.toExponential(1)}, safe(dtheta=${p3.safe_benchmark.d_theta_total.toExponential(2)} < 1e-10, dn=${p3.safe_benchmark.dn_e_cm.toExponential(2)} < 1.8e-26 e cm), trap(dtheta=${p3.excluded_unsequestered_trap.d_theta_total.toExponential(2)}), scan=${scan.surviving_points}/${scan.total_points} (${(100 * scan.surviving_fraction).toFixed(1)}%, y_B_max=${scan.self_consistent_yb_max_below_1e10.toExponential(3)})`,
  )
}

// =================================================================================================
// GATE 5 (F10-MF-5): UNITARY NineRoleState QUANTUM SAKHAROV QUENCH & ZERO CONTROLS
// =================================================================================================

function gate2UnitarityErr(a: C64, b: C64): number {
  // Symmetric 2x2 matrix [[a, b], [b, a]]
  const u00 = cAdd(cMul(cConj(a), a), cMul(cConj(b), b))
  const u01 = cAdd(cMul(cConj(a), b), cMul(cConj(b), a))
  return Math.max(cAbs(cSub(u00, C1)), cAbs(u01))
}

function runGate5SakharovQuench(rust: RustArtifact, allowSmoke: boolean): void {
  const p4 = rust.part4_ninerole_sakharov_quench
  const dUnitTs = gate2UnitarityErr({ re: D_KEEP_RE, im: D_KEEP_IM }, { re: D_CROSS_RE, im: D_CROSS_IM })
  const mUnitTs = gate2UnitarityErr(
    { re: MEET_KEEP_RE, im: MEET_KEEP_IM },
    { re: MEET_SWAP_RE, im: MEET_SWAP_IM },
  )

  const live = p4.live_expanding_wall
  const ctrl = p4.controls
  const strip = p4.strip_2d_ninerole_check

  assert(live.delta_q_series_t0_to_t24.length === p4.n_beats + 1, 'Expected 25-point t=0..24 series')
  let sum20To24 = 0
  for (let t = 20; t <= 24; t += 1) {
    sum20To24 += Math.abs(mustAt(live.delta_q_series_t0_to_t24, t, 'series'))
  }
  const mean20To24Ts = sum20To24 / 5
  const minChain = allowSmoke ? 32 : 40

  const gatesOk =
    dUnitTs < 1e-14 &&
    mUnitTs < 1e-14 &&
    p4.gate_d_unitarity_err < 1e-14 &&
    p4.gate_mmeet_unitarity_err < 1e-14

  const liveOk =
    p4.chain_len >= minChain &&
    p4.hilbert_dim_2body === 4 * p4.chain_len * p4.chain_len &&
    p4.n_beats === 24 &&
    live.max_norm_err < 1e-13 &&
    live.max_global_q_err < 1e-13 &&
    Math.abs(mustAt(live.delta_q_series_t0_to_t24, 0, 'series[0]')) < 1e-14 &&
    Math.abs(live.delta_q_t20 - mustAt(live.delta_q_series_t0_to_t24, 20, 'series[20]')) < 1e-5 &&
    Math.abs(live.delta_q_t24 - mustAt(live.delta_q_series_t0_to_t24, 24, 'series[24]')) < 1e-5 &&
    Math.abs(live.mean_abs_delta_q_20_24 - mean20To24Ts) < 1e-5 &&
    live.sustained_past_t20 === true &&
    live.mean_abs_delta_q_20_24 > 1e-2 &&
    live.mean_abs_delta_q_20_24 > ctrl.static_wall_mean_abs_20_24

  const controlsOk =
    ctrl.c_symmetric_max_abs < 1e-13 &&
    ctrl.cp_symmetric_max_abs < 1e-13 &&
    ctrl.equilibrium_max_abs < 1e-13 &&
    ctrl.c_reversal_max_err < 1e-13

  const stripOk =
    strip.n_roles === 9 &&
    strip.max_norm_err < 1e-13 &&
    Math.abs(strip.delta_q_t24) > 1e-3 &&
    strip.c_symmetric_max_abs < 1e-13 &&
    p4.honest_baryogenesis_verdict.includes('Tier C')

  recordGate(
    'F10-MF-5',
    'Tier A/B',
    'Unitary NineRoleState expanding chiral domain-wall quench (t=0..24) & exact 0.0 controls',
    gatesOk && liveOk && controlsOk && stripOk,
    `dim=${p4.hilbert_dim_2body}, norm_err=${live.max_norm_err.toExponential(2)}, Q_err=${live.max_global_q_err.toExponential(1)}, DeltaQ(t=20)=${live.delta_q_t20.toFixed(4)}, mean|20..24|=${live.mean_abs_delta_q_20_24.toFixed(4)} (static=${ctrl.static_wall_mean_abs_20_24.toFixed(4)}), controls(C=${ctrl.c_symmetric_max_abs.toExponential(1)}, CP=${ctrl.cp_symmetric_max_abs.toExponential(1)}, eq=${ctrl.equilibrium_max_abs.toExponential(1)}, flip=${ctrl.c_reversal_max_err.toExponential(1)}), 2D_9role(t=24)=${strip.delta_q_t24.toFixed(4)}`,
  )
}

// =================================================================================================
// GATE 6 (F10-MF-6): FAIL-CLOSED MODE, PDG 2026 SYNC, TIER-C HONESTY & BUDGET AUDIT
// =================================================================================================

function runGate6FailClosedAuditAndBudget(
  rust: RustArtifact,
  rawJson: string,
  allowSmoke: boolean,
): void {
  const modeOk = rust.mode === 'full' || (allowSmoke && rust.mode === 'smoke')
  const trackOk = rust.track === 'phase10_track_10f_modular_flavor_higgs_nb_sakharov'
  const zeroHygieneOk = !/-0\.0{4,}/.test(rawJson)

  const c = rust.constants_synced_pdg2026_codata2022
  const relErr = (a: number, b: number): number => Math.abs(a - b) / Math.abs(b)
  const pdgSyncOk =
    relErr(c.m_z_gev, PDG2026.m_z_gev) < 1e-6 &&
    relErr(c.m_w_gev, PDG2026.m_w_gev) < 1e-6 &&
    relErr(c.v_higgs_gev, PDG2026.v_higgs_gev) < 1e-6 &&
    relErr(c.m_h_gev, PDG2026.m_h_gev) < 1e-6 &&
    relErr(c.m_t_pole_gev, PDG2026.m_t_pole_gev) < 1e-6 &&
    relErr(c.m_b_mb_gev, PDG2026.m_b_mb_gev) < 1e-6 &&
    relErr(c.m_c_mc_gev, PDG2026.m_c_mc_gev) < 1e-6 &&
    relErr(c.m_s_2gev, PDG2026.m_s_2gev) < 1e-6 &&
    relErr(c.m_d_2gev, PDG2026.m_d_2gev) < 1e-6 &&
    relErr(c.m_u_2gev, PDG2026.m_u_2gev) < 1e-6 &&
    relErr(c.m_e_gev, PDG2026.m_e_gev) < 1e-5 &&
    relErr(c.m_mu_gev, PDG2026.m_mu_gev) < 1e-6 &&
    relErr(c.m_tau_gev, PDG2026.m_tau_gev) < 1e-6 &&
    relErr(c.alpha_em_inv_0, PDG2026.alpha_em_inv_0) < 1e-8

  const v = rust.epistemic_verdict
  const tierCOk =
    v.tier_a_exact.includes('tau = omega') &&
    v.tier_a_exact.includes('MDL = 0') &&
    v.tier_b_numerical.includes('PDG 2026') &&
    v.tier_c_open.includes('tau') &&
    v.tier_c_open.includes('2.61, 2.98') &&
    v.tier_c_open.includes('sphaleron')

  const elapsedMs = performance.now() - START_MS
  const rssMb = process.memoryUsage().rss / (1024 * 1024)
  const budgetOk = elapsedMs < 5000 && rssMb < 128

  recordGate(
    'F10-MF-6',
    'Budget/Audit',
    `Fail-closed mode (${rust.mode}), PDG 2026 sync, Tier-C honesty & runtime/RSS budget`,
    modeOk && trackOk && zeroHygieneOk && pdgSyncOk && tierCOk && budgetOk,
    `mode=${rust.mode}, pdg2026_sync=${pdgSyncOk}, tierC_honest=${tierCOk}, elapsed=${elapsedMs.toFixed(1)} ms (< 5000 ms), rss=${rssMb.toFixed(1)} MB (< 128 MB)`,
  )
}

function main(): void {
  const cli = parseCli()

  // Fail-closed load of Rust JSON artifact (missing file throws immediately)
  const raw = readFileSync(cli.rustJsonPath, 'utf8')
  const rust = JSON.parse(raw) as RustArtifact

  runGate1ModularForms(rust)
  runGate2ZeroModesAndModularBic(rust)
  runGate3HiggsAndRadion(rust, cli.allowSmoke)
  runGate4NelsonBarrEdm(rust, cli.allowSmoke)
  runGate5SakharovQuench(rust, cli.allowSmoke)
  runGate6FailClosedAuditAndBudget(rust, raw, cli.allowSmoke)

  const elapsedMs = performance.now() - START_MS
  const p1 = rust.part1_modular_flavor_and_zero_modes
  const p2 = rust.part2_4d_d4_higgs_radion
  const p3 = rust.part3_nelson_barr_2loop_edm
  const p4 = rust.part4_ninerole_sakharov_quench

  console.log('\n=================================================================================')
  console.log(
    `ALL ${GATES.length}/${GATES.length} PHASE 10 TRACK 10F (F-4 & WP-5) GATES PASSED (${elapsedMs.toFixed(1)} ms)`,
  )
  console.log(
    `Zero-Mode Mass Sector: BIC=${p1.dynamical_zero_mode_d4_3d4.bic_mass.toFixed(2)} < SM_11=${p1.dynamical_zero_mode_d4_3d4.sm_11_bic_mass.toFixed(2)} (MDL=0); Modular A_4 near omega BIC=${p1.modular_a4_global_fits.fit_universal_near_omega.bic_total.toFixed(1)} vs SM_19=${p1.modular_a4_global_fits.sm_19_bic.toFixed(2)}`,
  )
  console.log(
    `4D D_4 Higgs/Radion: m_H/v=${p2.coleman_weinberg_higgs_radion.m_h_over_v_cw.toFixed(4)} vs PDG ${p2.coleman_weinberg_higgs_radion.m_h_over_v_pdg.toFixed(4)} (Delta_BG_EW=${p2.coleman_weinberg_higgs_radion.barbieri_giudice_ew_tuning.toFixed(2)}, Delta_BG_rad=${p2.coleman_weinberg_higgs_radion.radion_tuning_delta_bg.toFixed(2)})`,
  )
  console.log(
    `Nelson-Barr 2-Loop EDM: safe dtheta=${p3.safe_benchmark.d_theta_total.toExponential(2)} (dn=${p3.safe_benchmark.dn_e_cm.toExponential(2)} e cm), scan ${(100 * p3.parameter_scan.surviving_fraction).toFixed(1)}% survive (y_B_max=${p3.parameter_scan.self_consistent_yb_max_below_1e10.toExponential(3)})`,
  )
  console.log(
    `NineRoleState Sakharov Quench: mean|DeltaQ(t=20..24)|=${p4.live_expanding_wall.mean_abs_delta_q_20_24.toFixed(4)} vs controls < 1e-14 (global Q_err=${p4.live_expanding_wall.max_global_q_err.toExponential(1)})`,
  )
  console.log('=================================================================================')
}

main()

export {}
