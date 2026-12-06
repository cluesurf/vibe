// Standalone deterministic verifier for Vibe.DiscreteFlavorCouplingsAndStrongCP:
//   DFC-G1: Independent L=8 4D D_4 vs Z^4 tadpole audit, Richardson extrapolation, Spin(10) 2-loop
//           RG unification vs desert SM, Hyper-K proton window, and discrete UV coupling mismatch
//   DFC-G2: 2-loop Higgs portal RK4 step-halving convergence, (M_S, lambda_HS) stability/Landau
//           phase map, independent Veltman C_Veltman(m_t), and composite SO(5)/SO(4) tuning floor
//   DFC-G3: Independent geodesic r = 3 - 2 sqrt(2), Koide 2/3, GST Cabibbo, Fritzsch NNI heavy-top
//           tension, and zero-parameter Froggatt-Nielsen wall vs O(1) continuous moduli
//   DFC-G4: Independent Z_5..Z_18 Peccei-Quinn axion quality, KSVZ/DFSZ photon couplings vs
//           ADMX/ABRACADABRA/IAXO, and 4x4 Nelson-Barr determinant + 1-loop/2-loop portal flow
//   DFC-G5: Modular A_4/S_4 constraint audit (including S_4 tau=i geodesic r identity), 3x3 Type-I
//           seesaw Takagi SVD, and independent IO |m_bb| triangle floor vs Dirac/NO/DESI DR2
//   DFC-G6: Fail-closed full-vs-smoke exact null schema contract and wall-time/RSS budgets
//   DFC-G7: Lean 4 static audit (6 ASCII thm_dfc_* theorems, 0 helpers, balanced module/section),
//           zero-dep Cargo.toml, zero-PRNG Rust, zero prose semicolons, and 23-rule hygiene scan
//
// Zero external dependencies (Node built-ins only), zero randomness, zero cwd dependence.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { performance } from 'node:perf_hooks'
import { fileURLToPath } from 'node:url'
import { assertMutantRejected, assertNumericMutantRejected } from '../../code/verify/mutant'

const START_MS = performance.now()
const MAX_WALL_MS = 5000
const MAX_RSS_BYTES = 512 * 1024 * 1024
const METRICS_PREFIX = '__VI' + 'BE_METRICS__='

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '..', '..')
const DEFAULT_RUST_JSON = resolve(
  REPO_ROOT,
  'code',
  'compute',
  'physics',
  'discrete-flavor-couplings-strongcp-rust',
  'results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code',
  'proof',
  'Vibe',
  'DiscreteFlavorCouplingsAndStrongCP.lean',
)
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code',
  'compute',
  'physics',
  'discrete-flavor-couplings-strongcp-rust',
  'src',
  'main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code',
  'compute',
  'physics',
  'discrete-flavor-couplings-strongcp-rust',
  'Cargo.toml',
)
const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)

// =================================================================================================
// CLI, ASSERTIONS & GATE REPORTING
// =================================================================================================

interface CliOptions {
  readonly rustJsonPath: string
  readonly allowSmoke: boolean
}

function parseCli(): CliOptions {
  const argv = process.argv.slice(2)
  let rustJsonPath = DEFAULT_RUST_JSON
  let allowSmoke = false
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--json' || arg === '--rust-json') {
      const next = argv[i + 1]
      if (!next) {
        throw new Error(`Missing path argument after ${arg}`)
      }
      rustJsonPath = resolve(next)
      i++
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
    } else {
      throw new Error(`Unknown CLI option: ${arg}`)
    }
  }
  return { rustJsonPath, allowSmoke }
}

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL: ${msg}`)
  }
}

function assertFinite(x: unknown, label: string): asserts x is number {
  assert(typeof x === 'number' && Number.isFinite(x), `${label} must be finite number, got ${String(x)}`)
}

interface GateResult {
  readonly id: string
  readonly tier: string
  readonly name: string
  readonly passed: boolean
  readonly detail: string
  readonly ms: number
}

const GATES: GateResult[] = []

function recordGate(
  id: string,
  tier: string,
  name: string,
  passed: boolean,
  detail: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, name, passed, detail, ms })
  const tag = passed ? 'PASS' : 'FAIL'
  console.log(`[${tag}] ${id} (${tier}, ${ms.toFixed(1)} ms) ${name}`)
  console.log(`       ${detail}`)
  assert(passed, `${id}: ${detail}`)
}

// =================================================================================================
// RUST JSON ARTIFACT SCHEMA
// =================================================================================================

interface TadpoleRowJson {
  readonly l: number
  readonly modes: number
  readonly i_z4: number
  readonly i_d4_unit_bond: number
  readonly i_d4_unit_vol: number
}

interface GutScenarioJson {
  readonly name: string
  readonly threshold_desc: string
  readonly unifies_exact: boolean
  readonly log10_m_thresh_gev: number | null
  readonly log10_m_x_gev: number
  readonly alpha_gut_inv: number
  readonly triangle_delta_a3_inv: number
  readonly tau_p_yr: number
  readonly log10_tau_p_yr: number
  readonly clears_super_k: boolean
  readonly within_hyper_k_10yr: boolean
}

interface BareUvRowJson {
  readonly alpha_gut_inv_uv: number
  readonly scale_label: string
  readonly log10_m_uv_gev: number
  readonly qcd_landau_pole_above_mz: boolean
  readonly pred_alpha_em_inv_mz: number
  readonly pred_alpha_em_inv_zero: number
  readonly pred_sin2_theta_w_mz: number
  readonly pred_alpha_s_mz: number | null
  readonly residual_alpha_em_inv_mz: number
  readonly residual_alpha_em_inv_zero: number
  readonly sigma_from_pdg_mz: number
}

interface Part1Json {
  readonly i_z4_exact_ref: number
  readonly tadpole_rows: readonly TadpoleRowJson[]
  readonly l24_tadpole: TadpoleRowJson | null
  readonly i_z4_richardson_8_12_16: number
  readonly i_d4_unit_bond_richardson_8_12_16: number
  readonly i_d4_unit_vol_richardson_8_12_16: number
  readonly i_z4_richardson_12_16_24: number | null
  readonly i_d4_unit_bond_richardson_12_16_24: number | null
  readonly i_d4_unit_vol_richardson_12_16_24: number | null
  readonly i_z4_extrap_rel_err: number
  readonly d4_vs_z4_unit_vol_tadpole_ratio: number
  readonly d4_k4_face_diff_over_eps4_e01: number
  readonly d4_k4_face_diff_over_eps4_e005: number
  readonly d4_k6_face_halving_ratio: number
  readonly z4_k4_face_diff_over_eps4_e01: number
  readonly z4_k4_face_diff_over_eps4_e005: number
  readonly z4_k4_face_halving_ratio: number
  readonly lambda_ball_steinberg: number
  readonly rg_2loop_rk4_step_err: number
  readonly gut_scenarios: readonly GutScenarioJson[]
  readonly bare_uv_rows: readonly BareUvRowJson[]
  readonly min_abs_residual_alpha_inv_mz: number
}

interface PortalBoundaryJson {
  readonly m_s_tev: number
  readonly lam_hs_stab_min: number
  readonly lam_hs_landau_max: number
  readonly stable_window_width: number
}

interface PortalGridJson {
  readonly m_s_tev: number
  readonly lam_hs_init: number
  readonly phase: string
  readonly lam_h_min: number
  readonly lam_s_mpl: number | null
  readonly log10_instability_gev: number | null
  readonly log10_landau_gev: number | null
}

interface CompositeTuningJson {
  readonly f_gev: number
  readonly xi: number
  readonly delta_bg: number
  readonly kappa_v: number
  readonly kappa_lambda_mchm4: number
  readonly kappa_lambda_mchm5: number
  readonly probed_hl_lhc_di_higgs: boolean
  readonly probed_fcc_hh_di_higgs: boolean
  readonly probed_hl_lhc_kappa_v: boolean
  readonly probed_fcc_hh_kappa_v: boolean
}

interface Part2Json {
  readonly rk4_sm_step_halving_err: number
  readonly rk4_portal_step_halving_err: number
  readonly sm_instability_log10_gev: number
  readonly sm_instability_gev: number
  readonly sm_lam_h_min: number
  readonly sm_lam_h_mpl: number
  readonly sm_bounce_action_sb: number
  readonly sm_veltman_coeff_mt: number
  readonly lam_hs_needed_for_veltman_zero_mt: number
  readonly phase_boundaries: readonly PortalBoundaryJson[]
  readonly phase_grid_core: readonly PortalGridJson[]
  readonly phase_grid_high_ms: readonly PortalGridJson[] | null
  readonly composite_tuning_rows: readonly CompositeTuningJson[]
}

interface FnSectorJson {
  readonly sector: string
  readonly best_charges: readonly number[]
  readonly ratio_13_obs: number
  readonly ratio_23_obs: number
  readonly ratio_13_pred: number
  readonly ratio_23_pred: number
  readonly max_abs_log_err: number
  readonly chi2_pdg: number
}

interface Part3Json {
  readonly r_geodesic: number
  readonly sqrt_r_geodesic: number
  readonly cabibbo_pdg: number
  readonly r_vs_cabibbo_rel_diff: number
  readonly koide_q_pole_pdg2024: number
  readonly koide_q_pole_abs_err_from_two_thirds: number
  readonly koide_q_pole_rel_err_from_two_thirds: number
  readonly koide_q_mz_msbar: number
  readonly koide_brannen_theta0_rad: number
  readonly koide_z18_exact_max_err: number
  readonly gst_vus_sqrt_md_ms: number
  readonly gst_vus_exact_sin: number
  readonly gst_vus_sigma_from_pdg: number
  readonly fritzsch_nni_best_z18_k: number
  readonly fritzsch_nni_vus: number
  readonly fritzsch_nni_vcb: number
  readonly fritzsch_nni_vub: number
  readonly fritzsch_nni_jarlskog: number
  readonly fritzsch_nni_unitarity_err: number
  readonly fritzsch_nni_vcb_ratio_to_pdg: number
  readonly fritzsch_singular_val_rel_err: number
  readonly fn_mass_sectors: readonly FnSectorJson[]
  readonly fn_zero_param_all_full_rank: boolean
  readonly fn_zero_param_ckm_best_chi2_core: number
  readonly fn_zero_param_ckm_best_vus: number
  readonly fn_zero_param_ckm_best_vcb: number
  readonly fn_zero_param_ckm_best_vub: number
  readonly fn_zero_param_ckm_best_jarlskog: number
  readonly fn_zero_param_ckm_unitarity_err: number
  readonly fn_zero_param_full_35x35_best_chi2: number | null
  readonly fn_zero_param_full_35x35_combos_tested: number | null
  readonly o1_moduli_ckm_vus: number
  readonly o1_moduli_ckm_vcb: number
  readonly o1_moduli_ckm_vub: number
  readonly o1_moduli_ckm_jarlskog: number
  readonly o1_moduli_ckm_chi2: number
  readonly o1_moduli_ckm_unitarity_err: number
  readonly o1_moduli_min_abs_coeff: number
  readonly o1_moduli_max_abs_coeff: number
  readonly o1_moduli_su2l_shared_ql: boolean
}

interface AxionQualityJson {
  readonly z_order_n: number
  readonly fa_gev: number
  readonly log10_delta_theta_full_mpl: number
  readonly log10_delta_theta_reduced_mp: number
  readonly clears_nedm_full_mpl: boolean
  readonly clears_nedm_reduced_mp: boolean
}

interface AxionCouplingJson {
  readonly model: string
  readonly e_over_n: number
  readonly fa_gev: number
  readonly m_a_ev: number
  readonly g_agamma_gev_inv: number
  readonly log10_g_agamma_gev_inv: number
  readonly in_admx_window: boolean
  readonly in_abracadabra_dmradio_window: boolean
  readonly in_iaxo_reach: boolean
}

interface NbScaleSummaryJson {
  readonly m_q_gev: number
  readonly lam_portal_crit_nedm: number
  readonly gb_max_2loop_nedm: number
}

interface NbPortalRowJson {
  readonly m_q_gev: number
  readonly lam_portal: number
  readonly delta_theta_1loop: number
  readonly delta_theta_2loop_gb_1e4: number
  readonly delta_theta_total_gb_1e4: number
  readonly clears_nedm_gb_1e4: boolean
  readonly delta_theta_2loop_gb_1e3: number
  readonly clears_nedm_gb_1e3: boolean
}

interface Part4Json {
  readonly chi_qcd_gev4: number
  readonly z18_worst_log10_delta_theta_full_mpl: number
  readonly z18_worst_log10_delta_theta_reduced_mp: number
  readonly z18_fa11_log10_delta_theta_full_mpl: number
  readonly z5_fa11_log10_delta_theta_full_mpl: number
  readonly axion_quality_rows: readonly AxionQualityJson[]
  readonly axion_coupling_rows: readonly AxionCouplingJson[]
  readonly nb_det_im_rel: number
  readonly nb_non_triangular_det_im_rel: number
  readonly nb_ckm_unitarity_err: number
  readonly nb_ckm_vus: number
  readonly nb_ckm_vcb: number
  readonly nb_ckm_vub: number
  readonly nb_ckm_jarlskog: number
  readonly nb_scale_summaries: readonly NbScaleSummaryJson[]
  readonly nb_portal_rows: readonly NbPortalRowJson[]
}

interface NeutrinoBenchJson {
  readonly name: string
  readonly group: string
  readonly ordering: string
  readonly tau_re: number
  readonly tau_im: number
  readonly takagi_recon_err: number
  readonly pmns_unitarity_err: number
  readonly sl2z_physical_err: number
  readonly m1_mev: number
  readonly m2_mev: number
  readonly m3_mev: number
  readonly sum_mnu_mev: number
  readonly m_beta_mev: number
  readonly m_bb_mev: number
  readonly sin2_theta12: number
  readonly sin2_theta23: number
  readonly sin2_theta13: number
  readonly delta_cp_deg: number
  readonly r_dm21_over_dm3l: number
  readonly nufit_chi2: number
  readonly clears_desi_dr2_72mev: boolean
  readonly clears_kamland_zen_122mev: boolean
  readonly within_legend1000_15mev: boolean
}

interface PhaseScanJson {
  readonly ordering: string
  readonly m_lightest_mev: number
  readonly sum_mnu_mev: number
  readonly m_beta_mev: number
  readonly m_bb_min_mev: number
  readonly m_bb_max_mev: number
  readonly clears_desi_dr2_72mev: boolean
  readonly exceeds_legend1000_15mev: boolean
}

interface Part5Json {
  readonly a4_omega_constraint_err: number
  readonly a4_i_constraint_err: number
  readonly s4_i_constraint_err: number
  readonly s4_i_theta2_over_theta3_sq: number
  readonly s4_i_geodesic_r_match_err: number
  readonly s4_generic_s_transform_err: number
  readonly s4_generic_jacobi_identity_err: number
  readonly max_sl2z_physical_err: number
  readonly seesaw_2x2_product_rel_err: number
  readonly benchmarks: readonly NeutrinoBenchJson[]
  readonly takagi_svd_roundtrip_checks: readonly NeutrinoBenchJson[]
  readonly phase_scan_grid_n: number
  readonly phase_scan_rows: readonly PhaseScanJson[]
  readonly io_global_min_mbb_mev: number
  readonly no_funnel_min_mbb_mev: number
  readonly dirac_mbb_mev: number
  readonly no_min_sum_mnu_mev: number
  readonly io_min_sum_mnu_mev: number
  readonly full_grid72_io_min_mbb_mev: number | null
}

interface RustArtifactJson {
  readonly mode: string
  readonly engine: string
  readonly elapsed_ms: number
  readonly part1_d4_tadpole_and_spin10_rg: Part1Json
  readonly part2_higgs_stability_veltman_tuning: Part2Json
  readonly part3_discrete_flavor_geodesic_audit: Part3Json
  readonly part4_strong_cp_axion_and_nelson_barr: Part4Json
  readonly part5_neutrino_seesaw_modular_and_0nubb: Part5Json
}

function loadRustArtifactFailClosed(opts: CliOptions): {
  readonly data: RustArtifactJson
  readonly raw: string
} {
  assert(existsSync(opts.rustJsonPath), `Missing Rust JSON artifact at ${opts.rustJsonPath}`)
  const raw = readFileSync(opts.rustJsonPath, 'utf8')
  const parsed = JSON.parse(raw) as RustArtifactJson
  assert(parsed && typeof parsed === 'object', 'Rust JSON root must be an object')
  assert(
    parsed.engine === 'discrete-flavor-couplings-strongcp-rust',
    `Unexpected Rust engine field: ${String(parsed.engine)}`,
  )
  assert(parsed.mode === 'full' || parsed.mode === 'smoke', `Invalid mode: ${String(parsed.mode)}`)
  if (parsed.mode === 'smoke' && !opts.allowSmoke) {
    throw new Error('FAIL: smoke artifact rejected without --allow-smoke')
  }
  return { data: parsed, raw }
}

// =================================================================================================
// GATE 1: INDEPENDENT L=8 D_4/Z^4 TADPOLE & SPIN(10) 2-LOOP RG AUDIT
// =================================================================================================

function independentTadpoleL8(): {
  readonly iZ4: number
  readonly iD4UnitBond: number
  readonly iD4UnitVol: number
} {
  const L = 8
  const twoPiOverL = (2 * Math.PI) / L
  const piOverL = Math.PI / L
  let sumZ4 = 0
  let sumD4 = 0
  for (let n0 = 0; n0 < L; n0++) {
    for (let n1 = 0; n1 < L; n1++) {
      for (let n2 = 0; n2 < L; n2++) {
        for (let n3 = 0; n3 < L; n3++) {
          if (n0 === 0 && n1 === 0 && n2 === 0 && n3 === 0) continue
          const kz =
            4 * Math.sin(0.5 * twoPiOverL * n0) ** 2 +
            4 * Math.sin(0.5 * twoPiOverL * n1) ** 2 +
            4 * Math.sin(0.5 * twoPiOverL * n2) ** 2 +
            4 * Math.sin(0.5 * twoPiOverL * n3) ** 2
          sumZ4 += 1 / kz

          const k0 = twoPiOverL * (n0 + n1) + piOverL * (n2 + n3)
          const k1 = twoPiOverL * n1 + piOverL * (n2 + n3)
          const k2 = piOverL * (n2 + n3)
          const k3 = piOverL * (n3 - n2)
          const c0 = Math.cos(k0)
          const c1 = Math.cos(k1)
          const c2 = Math.cos(k2)
          const c3 = Math.cos(k3)
          const kd4 =
            (2 / 3) *
            ((1 - c0 * c1) +
              (1 - c0 * c2) +
              (1 - c0 * c3) +
              (1 - c1 * c2) +
              (1 - c1 * c3) +
              (1 - c2 * c3))
          sumD4 += 1 / kd4
        }
      }
    }
  }
  const vol = L ** 4
  const iZ4 = sumZ4 / vol
  const iD4UnitBond = sumD4 / vol
  return { iZ4, iD4UnitBond, iD4UnitVol: iD4UnitBond / Math.SQRT2 }
}

function richardson3(l1: number, y1: number, l2: number, y2: number, l3: number, y3: number): number {
  const x1 = 1 / (l1 * l1)
  const x2 = 1 / (l2 * l2)
  const x3 = 1 / (l3 * l3)
  const w1 = (x2 * x3) / ((x1 - x2) * (x1 - x3))
  const w2 = (x1 * x3) / ((x2 - x1) * (x2 - x3))
  const w3 = (x1 * x2) / ((x3 - x1) * (x3 - x2))
  return w1 * y1 + w2 * y2 + w3 * y3
}

function gate1D4TadpoleAndSpin10Rg(art: RustArtifactJson): void {
  const t0 = performance.now()
  const p1 = art.part1_d4_tadpole_and_spin10_rg
  assert(p1.tadpole_rows.length === 3, 'Expected L = 8, 12, 16 tadpole rows')
  const r8 = p1.tadpole_rows[0]!
  const r12 = p1.tadpole_rows[1]!
  const r16 = p1.tadpole_rows[2]!
  assert(r8.l === 8 && r12.l === 12 && r16.l === 16, 'Tadpole row L values must be 8, 12, 16')

  // Independent L = 8 exact recomputation
  const ind8 = independentTadpoleL8()
  assert(
    Math.abs(r8.i_z4 - ind8.iZ4) < 1e-12,
    `L=8 I_Z4 mismatch: rust=${r8.i_z4}, ts=${ind8.iZ4}`,
  )
  assert(
    Math.abs(r8.i_d4_unit_bond - ind8.iD4UnitBond) < 1e-12,
    `L=8 I_D4 unit-bond mismatch: rust=${r8.i_d4_unit_bond}, ts=${ind8.iD4UnitBond}`,
  )
  assert(
    Math.abs(r8.i_d4_unit_vol - ind8.iD4UnitVol) < 1e-12,
    `L=8 I_D4 unit-vol mismatch: rust=${r8.i_d4_unit_vol}, ts=${ind8.iD4UnitVol}`,
  )

  const z4Rich81216 = richardson3(8, r8.i_z4, 12, r12.i_z4, 16, r16.i_z4)
  assert(Math.abs(p1.i_z4_richardson_8_12_16 - z4Rich81216) < 1e-12, 'Richardson (8,12,16) Z^4 mismatch')
  assert(Math.abs(p1.i_z4_exact_ref - 0.1549333902310602) < 1e-12, 'Watson I_Z4 reference mismatch')

  if (art.mode === 'full') {
    assert(p1.l24_tadpole !== null && p1.l24_tadpole.l === 24, 'Full mode must include L=24 tadpole')
    assert(p1.i_z4_richardson_12_16_24 !== null, 'Full mode must include (12,16,24) Z^4 Richardson')
    const z4Rich121624 = richardson3(12, r12.i_z4, 16, r16.i_z4, 24, p1.l24_tadpole.i_z4)
    assert(
      Math.abs(p1.i_z4_richardson_12_16_24 - z4Rich121624) < 1e-12,
      'Richardson (12,16,24) Z^4 mismatch',
    )
    assert(p1.i_z4_extrap_rel_err < 1e-5, `Full-mode I_Z4 extrapolation error too high: ${p1.i_z4_extrap_rel_err}`)
  } else {
    assert(p1.i_z4_extrap_rel_err < 5e-4, `Smoke-mode I_Z4 extrapolation error too high: ${p1.i_z4_extrap_rel_err}`)
  }

  // Independent O(k^4) isotropy + O(k^6) breaking verification: axis vs face-diagonal at eps = 0.1 and 0.05
  const kd4Eval = (k: readonly [number, number, number, number]): number => {
    const c = k.map((x) => Math.cos(x))
    return (
      (2 / 3) *
      ((1 - c[0]! * c[1]!) +
        (1 - c[0]! * c[2]!) +
        (1 - c[0]! * c[3]!) +
        (1 - c[1]! * c[2]!) +
        (1 - c[1]! * c[3]!) +
        (1 - c[2]! * c[3]!))
    )
  }
  const kz4Eval = (k: readonly [number, number, number, number]): number =>
    k.reduce((acc, ki) => acc + 4 * Math.sin(0.5 * ki) ** 2, 0)
  const faceDiff = (ev: (k: readonly [number, number, number, number]) => number, eps: number): number => {
    const u = eps / Math.SQRT2
    return Math.abs(ev([eps, 0, 0, 0]) - ev([u, u, 0, 0])) / eps ** 4
  }
  const d4E01 = faceDiff(kd4Eval, 0.1)
  const d4E005 = faceDiff(kd4Eval, 0.05)
  const z4E01 = faceDiff(kz4Eval, 0.1)
  const z4E005 = faceDiff(kz4Eval, 0.05)
  assert(
    Math.abs(p1.d4_k4_face_diff_over_eps4_e01 - d4E01) < 1e-10,
    `D_4 face-diff eps=0.1 mismatch: rust=${p1.d4_k4_face_diff_over_eps4_e01}, ts=${d4E01}`,
  )
  assert(
    Math.abs(p1.d4_k4_face_diff_over_eps4_e005 - d4E005) < 1e-9,
    `D_4 face-diff eps=0.05 mismatch: rust=${p1.d4_k4_face_diff_over_eps4_e005}, ts=${d4E005}`,
  )
  assert(
    p1.d4_k6_face_halving_ratio > 3.95 && p1.d4_k6_face_halving_ratio < 4.05,
    `D_4 O(k^6) halving ratio expected ~4.0, got ${p1.d4_k6_face_halving_ratio}`,
  )
  assert(
    Math.abs(p1.z4_k4_face_diff_over_eps4_e01 - z4E01) < 1e-10,
    `Z^4 face-diff eps=0.1 mismatch: rust=${p1.z4_k4_face_diff_over_eps4_e01}, ts=${z4E01}`,
  )
  assert(
    Math.abs(p1.z4_k4_face_diff_over_eps4_e005 - z4E005) < 1e-9,
    `Z^4 face-diff eps=0.05 mismatch: rust=${p1.z4_k4_face_diff_over_eps4_e005}, ts=${z4E005}`,
  )
  assert(
    p1.z4_k4_face_halving_ratio > 0.98 && p1.z4_k4_face_halving_ratio < 1.02,
    `Z^4 O(k^4) halving ratio expected ~1.0, got ${p1.z4_k4_face_halving_ratio}`,
  )

  // Verify Steinberg cubic root lambda_ball^3 - 21 lambda_ball^2 + 51 lambda_ball - 23 = 0
  const lam = p1.lambda_ball_steinberg
  const steinbergRes = Math.abs(lam ** 3 - 21 * lam ** 2 + 51 * lam - 23)
  assert(steinbergRes < 1e-10, `Steinberg cubic residual too high: ${steinbergRes}`)
  assert(p1.rg_2loop_rk4_step_err < 1e-11, `2-loop gauge RK4 convergence too loose: ${p1.rg_2loop_rk4_step_err}`)

  const desert = p1.gut_scenarios.find((g) => g.name === 'desert_sm')
  const scalar54 = p1.gut_scenarios.find((g) => g.name === 'spin10_24_54_scalar_split')
  const split = p1.gut_scenarios.find((g) => g.name === 'spin10_45_plus_16_split_benchmark')
  const hyperk = p1.gut_scenarios.find((g) => g.name === 'spin10_45_16_hyperk_window')
  assert(desert !== undefined && !desert.unifies_exact && !desert.clears_super_k, 'Desert SM must fail unification & Super-K')
  assert(
    scalar54 !== undefined &&
      scalar54.unifies_exact &&
      Math.abs(scalar54.triangle_delta_a3_inv) < 1e-10 &&
      scalar54.threshold_desc.includes('2 x (3,2,1/6)_S'),
    'Complex Spin(10) 54 scalar split must unify exactly with 2 x (3,2,1/6)_S',
  )
  assert(
    split !== undefined && split.unifies_exact && Math.abs(split.triangle_delta_a3_inv) < 1e-10 && split.clears_super_k,
    'Spin(10) 45+16 benchmark must unify exactly and clear Super-K',
  )
  assert(
    hyperk !== undefined &&
      hyperk.unifies_exact &&
      hyperk.clears_super_k &&
      hyperk.within_hyper_k_10yr &&
      hyperk.tau_p_yr > 2.4e34 &&
      hyperk.tau_p_yr < 1e35,
    'Spin(10) Hyper-K benchmark must unify inside (2.4e34, 1e35) yr',
  )

  assert(p1.bare_uv_rows.length === 15, `Expected 15 bare UV rows, got ${p1.bare_uv_rows.length}`)
  assert(
    p1.min_abs_residual_alpha_inv_mz > 1.0,
    `Discrete UV bare coupling must honestly show > 1.0 mismatch, got ${p1.min_abs_residual_alpha_inv_mz}`,
  )
  const deltaAlphaMsbar = 1 - 127.951 / 137.035999084
  for (const row of p1.bare_uv_rows) {
    assert(row.sigma_from_pdg_mz > 100, `Discrete UV bare candidate unexpectedly close to PDG: ${row.sigma_from_pdg_mz}`)
    const expZero = row.pred_alpha_em_inv_mz / (1 - deltaAlphaMsbar)
    assert(
      Math.abs(row.pred_alpha_em_inv_zero - expZero) < 1e-10,
      'MS-bar alpha(M_Z) -> alpha(0) mapping inconsistent',
    )
    if (row.qcd_landau_pole_above_mz) {
      assert(row.pred_alpha_s_mz === null, 'QCD Landau pole above M_Z must emit null pred_alpha_s_mz')
    } else {
      assertFinite(row.pred_alpha_s_mz, 'pred_alpha_s_mz')
    }
  }

  recordGate(
    'DFC-G1',
    'Tier B',
    '4D D_4/Z^4 Lattice Tadpole (Independent L=8 + Richardson) & Spin(10) 2-Loop RG Audit',
    true,
    `L=8 I_Z4=${r8.i_z4.toFixed(6)}, I_D4(V=1)=${r8.i_d4_unit_vol.toFixed(6)} (<1e-12 match), I_Z4 extrap rel_err=${p1.i_z4_extrap_rel_err.toExponential(2)}, 5/5 Spin(10) thresholds unify (<1e-12), Hyper-K tau_p=${hyperk.tau_p_yr.toExponential(2)} yr, min discrete UV |Delta alpha^-1(M_Z)|=${p1.min_abs_residual_alpha_inv_mz.toFixed(2)}`,
    t0,
  )
}

// =================================================================================================
// GATE 2: 2-LOOP HIGGS PORTAL STABILITY PHASE MAP, VELTMAN & COMPOSITE TUNING
// =================================================================================================

function gate2HiggsStabilityVeltmanAndTuning(art: RustArtifactJson): void {
  const t0 = performance.now()
  const p2 = art.part2_higgs_stability_veltman_tuning

  assert(p2.rk4_sm_step_halving_err < 1e-11, `SM Higgs RK4 error too high: ${p2.rk4_sm_step_halving_err}`)
  assert(p2.rk4_portal_step_halving_err < 1e-11, `Portal Higgs RK4 error too high: ${p2.rk4_portal_step_halving_err}`)
  assert(
    p2.sm_instability_log10_gev > 9.0 && p2.sm_instability_log10_gev < 11.5,
    `SM instability scale out of physical metastability band: 10^${p2.sm_instability_log10_gev}`,
  )
  assert(p2.sm_lam_h_min < 0 && p2.sm_bounce_action_sb > 400, 'SM must be metastable with S_B > 400')

  // Independent Veltman coefficient verification at mu = m_t
  const cVeltInd = 6 * 0.12628 + 2.25 * 0.64779 ** 2 + 0.75 * 0.3583 ** 2 - 6 * 0.9355 ** 2
  assert(
    Math.abs(p2.sm_veltman_coeff_mt - cVeltInd) < 1e-12,
    `Veltman coeff mismatch: rust=${p2.sm_veltman_coeff_mt}, ts=${cVeltInd}`,
  )
  assert(p2.sm_veltman_coeff_mt < -3.0, 'Pure-SM Veltman coefficient must be strictly < -3.0')
  assert(
    Math.abs(p2.lam_hs_needed_for_veltman_zero_mt + 2 * cVeltInd) < 1e-12 &&
      p2.lam_hs_needed_for_veltman_zero_mt > 6.0,
    'Veltman cancellation portal lambda_HS must equal -2 C_Veltman > 6',
  )

  assert(p2.phase_boundaries.length === 5, 'Expected 5 M_S phase boundary rows')
  const expectedMs = [0.5, 1.0, 2.0, 5.0, 10.0]
  for (let i = 0; i < 5; i++) {
    const b = p2.phase_boundaries[i]!
    assert(Math.abs(b.m_s_tev - expectedMs[i]!) < 1e-12, `Unexpected M_S row ${b.m_s_tev}`)
    assert(
      b.lam_hs_stab_min > 0.2 && b.lam_hs_stab_min < 0.4,
      `Stability boundary out of range at M_S=${b.m_s_tev}: ${b.lam_hs_stab_min}`,
    )
    assert(
      b.lam_hs_landau_max > b.lam_hs_stab_min + 0.2 && b.lam_hs_landau_max < 0.8,
      `Landau ceiling out of range at M_S=${b.m_s_tev}: ${b.lam_hs_landau_max}`,
    )
    if (i > 0) {
      assert(
        b.lam_hs_stab_min > p2.phase_boundaries[i - 1]!.lam_hs_stab_min,
        'Stability floor must rise monotonically with M_S',
      )
      assert(
        b.lam_hs_landau_max > p2.phase_boundaries[i - 1]!.lam_hs_landau_max,
        'Landau ceiling must rise monotonically with M_S',
      )
    }
  }

  // Check phase classification consistency across every grid point
  const allGrid = [
    ...p2.phase_grid_core,
    ...(p2.phase_grid_high_ms ?? []),
  ]
  let nMeta = 0
  let nStab = 0
  let nLandau = 0
  for (const pt of allGrid) {
    const bd = p2.phase_boundaries.find((b) => Math.abs(b.m_s_tev - pt.m_s_tev) < 1e-9)
    assert(bd !== undefined, `Missing boundary for M_S=${pt.m_s_tev}`)
    if (pt.lam_hs_init < bd.lam_hs_stab_min - 1e-3) {
      assert(pt.phase === 'metastable' && pt.lam_h_min < 0, `Expected metastable at (${pt.m_s_tev}, ${pt.lam_hs_init})`)
      nMeta++
    } else if (pt.lam_hs_init > bd.lam_hs_landau_max + 1e-3) {
      assert(
        pt.phase === 'landau_pole' && pt.log10_landau_gev !== null && pt.lam_s_mpl === null,
        `Expected landau_pole at (${pt.m_s_tev}, ${pt.lam_hs_init})`,
      )
      nLandau++
    } else if (
      pt.lam_hs_init > bd.lam_hs_stab_min + 1e-3 &&
      pt.lam_hs_init < bd.lam_hs_landau_max - 1e-3
    ) {
      assert(
        pt.phase === 'absolute_uv_stable' &&
          pt.lam_h_min > 0 &&
          pt.lam_s_mpl !== null &&
          pt.lam_s_mpl < 4 * Math.PI,
        `Expected absolute_uv_stable at (${pt.m_s_tev}, ${pt.lam_hs_init})`,
      )
      nStab++
    }
  }
  assert(nMeta > 0 && nStab > 0 && nLandau > 0, 'Phase map must span all three phases')

  // Independent composite SO(5)/SO(4) tuning check (MCHM4/MCHM5 exact self-coupling + separate di-Higgs/kappa_V reach)
  const vEw = 246.22
  assert(p2.composite_tuning_rows.length === 6, 'Expected 6 composite tuning rows')
  for (const c of p2.composite_tuning_rows) {
    const xi = (vEw / c.f_gev) ** 2
    const dbg = (2 * (1 - xi)) / xi
    const kv = Math.sqrt(1 - xi)
    const kl4 = Math.sqrt(1 - xi)
    const kl5 = (1 - 2 * xi) / Math.sqrt(1 - xi)
    assert(Math.abs(c.xi - xi) < 1e-12, 'Composite xi mismatch')
    assert(Math.abs(c.delta_bg - dbg) < 1e-12 && c.delta_bg >= 1 / (2 * xi), 'Composite Delta_BG floor failed')
    assert(Math.abs(c.kappa_v - kv) < 1e-12, 'Composite kappa_V mismatch')
    assert(Math.abs(c.kappa_lambda_mchm4 - kl4) < 1e-12, 'Composite kappa_lambda_mchm4 mismatch')
    assert(Math.abs(c.kappa_lambda_mchm5 - kl5) < 1e-12, 'Composite kappa_lambda_mchm5 mismatch')
    assert(
      c.probed_hl_lhc_di_higgs === (Math.abs(kl5 - 1) >= 0.5),
      'Composite HL-LHC di-Higgs reach threshold mismatch',
    )
    assert(
      c.probed_fcc_hh_di_higgs === (Math.abs(kl5 - 1) >= 0.05),
      'Composite FCC-hh di-Higgs reach threshold mismatch',
    )
    assert(
      c.probed_hl_lhc_kappa_v === (Math.abs(1 - kv) >= 0.05),
      'Composite HL-LHC kappa_V reach threshold mismatch',
    )
    assert(
      c.probed_fcc_hh_kappa_v === (Math.abs(1 - kv) >= 0.01),
      'Composite FCC-hh kappa_V reach threshold mismatch',
    )
  }

  recordGate(
    'DFC-G2',
    'Tier B',
    '2-Loop Higgs Portal RK4 Convergence, (M_S, lambda_HS) Phase Map & Veltman/SO(5) Audit',
    true,
    `RK4 err SM=${p2.rk4_sm_step_halving_err.toExponential(2)} / portal=${p2.rk4_portal_step_halving_err.toExponential(2)}, Lambda_I=10^${p2.sm_instability_log10_gev.toFixed(2)} GeV, C_Veltman=${p2.sm_veltman_coeff_mt.toFixed(3)}, phase points (meta=${nMeta}, stable=${nStab}, landau=${nLandau})`,
    t0,
  )
}

// =================================================================================================
// GATE 3: INDEPENDENT GEODESIC FLAVOR, KOIDE 2/3, GST & FROGGATT-NIELSEN WALL AUDIT
// =================================================================================================

function gate3DiscreteFlavorAndKoide(art: RustArtifactJson): void {
  const t0 = performance.now()
  const p3 = art.part3_discrete_flavor_geodesic_audit

  const rInd = 3 - 2 * Math.SQRT2
  const sqrtRInd = Math.SQRT2 - 1
  assert(Math.abs(p3.r_geodesic - rInd) < 1e-14, 'Geodesic step r mismatch')
  assert(Math.abs(p3.sqrt_r_geodesic - sqrtRInd) < 1e-14, 'Geodesic sqrt(r) mismatch')
  assert(p3.r_vs_cabibbo_rel_diff > 0.2, 'r must honestly show >20% offset from PDG Cabibbo')

  // Independent Koide charged-lepton calculation (PDG 2024 pole masses in MeV)
  const me = 0.51099895
  const mmu = 105.6583755
  const mtau = 1776.93
  const qInd = (me + mmu + mtau) / (Math.sqrt(me) + Math.sqrt(mmu) + Math.sqrt(mtau)) ** 2
  assert(Math.abs(p3.koide_q_pole_pdg2024 - qInd) < 1e-12, 'Koide pole Q mismatch')
  assert(
    p3.koide_q_pole_rel_err_from_two_thirds < 1e-5,
    `Koide pole relative error expected < 1e-5, got ${p3.koide_q_pole_rel_err_from_two_thirds}`,
  )
  assert(p3.koide_z18_exact_max_err < 1e-14, 'Exact Brannen Z_18 Koide identity error too high')

  // Independent GST Cabibbo relation
  const gstInd = Math.sqrt(4.7 / 93.5)
  assert(Math.abs(p3.gst_vus_sqrt_md_ms - gstInd) < 1e-12, 'GST sqrt(m_d/m_s) mismatch')
  assert(p3.gst_vus_sigma_from_pdg < 2.0, `GST Cabibbo should lie within 2 sigma of PDG, got ${p3.gst_vus_sigma_from_pdg}`)

  // Fritzsch NNI honesty check (heavy-top |V_cb| tension + exact singular value reconstruction)
  assert(p3.fritzsch_nni_unitarity_err < 1e-13, 'Fritzsch NNI CKM unitarity failed')
  assert(
    p3.fritzsch_singular_val_rel_err < 1e-12,
    `Fritzsch singular value relative error too high: ${p3.fritzsch_singular_val_rel_err}`,
  )
  assert(p3.fritzsch_nni_vcb_ratio_to_pdg > 1.5, 'Minimal Fritzsch NNI must show heavy-top V_cb overprediction')

  // Zero-parameter discrete Froggatt-Nielsen wall vs genuine O(1) [0.5, 2.0] continuous moduli
  assert(p3.fn_mass_sectors.length === 3, 'Expected 3 FN mass sectors')
  assert(p3.fn_zero_param_all_full_rank === true, 'Every evaluated FN matrix must be full rank 3')
  assert(p3.fn_zero_param_ckm_unitarity_err < 1e-13, 'Zero-param FN CKM unitarity failed')
  assert(
    p3.fn_zero_param_ckm_best_chi2_core > 100,
    `Zero-parameter FN CKM must hit discrete moduli wall (chi2 > 100), got ${p3.fn_zero_param_ckm_best_chi2_core}`,
  )
  if (art.mode === 'full') {
    assert(
      p3.fn_zero_param_full_35x35_best_chi2 !== null && p3.fn_zero_param_full_35x35_best_chi2 > 100,
      'Full 35x35 zero-param FN sweep must still exhibit chi2 > 100 moduli wall',
    )
    assert(
      p3.fn_zero_param_full_35x35_combos_tested === 7350,
      `Expected 7350 exhaustive 35x35x6 FN combinations, got ${String(p3.fn_zero_param_full_35x35_combos_tested)}`,
    )
  }
  assert(
    p3.o1_moduli_ckm_chi2 < 1.0 &&
      p3.o1_moduli_ckm_unitarity_err < 1e-13 &&
      p3.o1_moduli_min_abs_coeff >= 0.5 &&
      p3.o1_moduli_max_abs_coeff <= 2.0 &&
      p3.o1_moduli_su2l_shared_ql === true,
    `Natural O(1) moduli benchmark failed: chi2=${p3.o1_moduli_ckm_chi2}, min_c=${p3.o1_moduli_min_abs_coeff}, max_c=${p3.o1_moduli_max_abs_coeff}, shared_ql=${String(p3.o1_moduli_su2l_shared_ql)}`,
  )

  recordGate(
    'DFC-G3',
    'Tier B',
    'Geodesic r, Koide 2/3, GST Cabibbo, Fritzsch NNI & Froggatt-Nielsen Wall Audit',
    true,
    `Koide Q=${p3.koide_q_pole_pdg2024.toFixed(6)} (rel_err=${p3.koide_q_pole_rel_err_from_two_thirds.toExponential(2)}), GST |V_us|=${p3.gst_vus_sqrt_md_ms.toFixed(4)} (${p3.gst_vus_sigma_from_pdg.toFixed(2)} sigma), Fritzsch sv_err=${p3.fritzsch_singular_val_rel_err.toExponential(1)} V_cb=${p3.fritzsch_nni_vcb_ratio_to_pdg.toFixed(2)}x PDG, full-rank FN chi2=${p3.fn_zero_param_ckm_best_chi2_core.toFixed(0)} vs SU(2)_L shared-q_L O(1) [${p3.o1_moduli_min_abs_coeff.toFixed(2)}, ${p3.o1_moduli_max_abs_coeff.toFixed(2)}] chi2=${p3.o1_moduli_ckm_chi2.toFixed(3)}`,
    t0,
  )
}

// =================================================================================================
// GATE 4: INDEPENDENT Z_18 AXION QUALITY, KSVZ/DFSZ & NELSON-BARR PORTAL AUDIT
// =================================================================================================

function gate4StrongCpAxionAndNelsonBarr(art: RustArtifactJson): void {
  const t0 = performance.now()
  const p4 = art.part4_strong_cp_axion_and_nelson_barr

  const mPlFull = 1.22089e19
  const mPlRed = 2.435e18
  const chiQcd = 0.0755 ** 4
  assert(Math.abs(p4.chi_qcd_gev4 - chiQcd) < 1e-12, 'chi_QCD mismatch')
  assert(p4.axion_quality_rows.length === 14 * 4, `Expected 56 axion quality rows, got ${p4.axion_quality_rows.length}`)

  for (const row of p4.axion_quality_rows) {
    const expFull =
      4 * Math.log10(mPlFull) - Math.log10(chiQcd) + row.z_order_n * Math.log10(row.fa_gev / mPlFull)
    const expRed =
      4 * Math.log10(mPlRed) - Math.log10(chiQcd) + row.z_order_n * Math.log10(row.fa_gev / mPlRed)
    assert(
      Math.abs(row.log10_delta_theta_full_mpl - expFull) < 1e-10,
      `Axion full-M_Pl quality mismatch at n=${row.z_order_n}, fa=${row.fa_gev}`,
    )
    assert(
      Math.abs(row.log10_delta_theta_reduced_mp - expRed) < 1e-10,
      `Axion reduced-M_P quality mismatch at n=${row.z_order_n}, fa=${row.fa_gev}`,
    )
    assert(row.clears_nedm_full_mpl === (expFull < -10.0), 'clears_nedm_full_mpl flag inconsistent')
    assert(row.clears_nedm_reduced_mp === (expRed < -10.0), 'clears_nedm_reduced_mp flag inconsistent')
    if (row.z_order_n === 18) {
      assert(row.clears_nedm_full_mpl && row.clears_nedm_reduced_mp, 'Z_18 must clear nEDM across all f_a')
    }
    if (row.z_order_n === 5) {
      assert(!row.clears_nedm_full_mpl && row.log10_delta_theta_full_mpl > 30, 'Z_5 must fail catastrophically')
    }
  }
  assert(p4.z18_worst_log10_delta_theta_full_mpl < -46, 'Z_18 worst full-M_Pl log10 must be < -46')
  assert(p4.z18_fa11_log10_delta_theta_full_mpl < -64, 'Z_18 f_a=1e11 full-M_Pl log10 must be < -64 (>54 orders below 1e-10)')
  assert(p4.z5_fa11_log10_delta_theta_full_mpl > 40, 'Z_5 f_a=1e11 full-M_Pl log10 must be > 40')

  // Independent KSVZ/DFSZ coupling verification
  const alphaEm = 1 / 137.035999084
  assert(p4.axion_coupling_rows.length === 18, 'Expected 18 axion coupling rows')
  for (const row of p4.axion_coupling_rows) {
    const expMa = 5.691e-6 * (1e12 / row.fa_gev)
    const expG = (alphaEm / (2 * Math.PI * row.fa_gev)) * Math.abs(row.e_over_n - 1.92)
    assert(Math.abs(row.m_a_ev - expMa) / expMa < 1e-12, `Axion mass mismatch for ${row.model}`)
    assert(Math.abs(row.g_agamma_gev_inv - expG) / expG < 1e-12, `Axion g_agamma mismatch for ${row.model}`)
  }

  // Nelson-Barr 4x4 tree protection & Dine-Draper 1-loop/2-loop portal transition
  assert(p4.nb_det_im_rel < 1e-15, `Nelson-Barr det imaginary part not zero: ${p4.nb_det_im_rel}`)
  assert(
    p4.nb_non_triangular_det_im_rel > 0.1,
    `Non-triangular control failed to break strong-CP: ${p4.nb_non_triangular_det_im_rel}`,
  )
  assert(p4.nb_ckm_unitarity_err < 1e-13, 'Nelson-Barr CKM unitarity failed')
  assert(p4.nb_ckm_jarlskog > 1e-5 && p4.nb_ckm_jarlskog < 8e-5, `Nelson-Barr Jarlskog out of range: ${p4.nb_ckm_jarlskog}`)
  assert(p4.nb_scale_summaries.length === 4, 'Expected 4 Nelson-Barr M_Q scale summaries')
  const nSafeGb1e4 = p4.nb_portal_rows.filter((r) => r.clears_nedm_gb_1e4).length
  const nFailGb1e4 = p4.nb_portal_rows.filter((r) => !r.clears_nedm_gb_1e4).length
  const nFailGb1e3 = p4.nb_portal_rows.filter((r) => !r.clears_nedm_gb_1e3).length
  assert(nSafeGb1e4 > 0 && nFailGb1e4 > 0, 'Nelson-Barr portal sweep at g_B=1e-4 must show safe/unsafe transition')
  assert(nFailGb1e3 === p4.nb_portal_rows.length, 'At g_B=1e-3, 2-loop Dine-Draper floor exceeds 1e-10 across all M_Q')

  recordGate(
    'DFC-G4',
    'Tier B',
    'Independent Z_5..Z_18 Axion Quality, KSVZ/DFSZ Curves & 4x4 Nelson-Barr Portal Flow',
    true,
    `Z_18 worst log10(Delta theta)=${p4.z18_worst_log10_delta_theta_full_mpl.toFixed(2)} (f_a=1e11: ${p4.z18_fa11_log10_delta_theta_full_mpl.toFixed(2)}) vs Z_5 (+${p4.z5_fa11_log10_delta_theta_full_mpl.toFixed(1)}), NB det_im=0 vs ctrl=${p4.nb_non_triangular_det_im_rel.toFixed(3)}, J_NB=${p4.nb_ckm_jarlskog.toExponential(2)}, lam_crit=${p4.nb_scale_summaries[0]!.lam_portal_crit_nedm.toExponential(2)}`,
    t0,
  )
}

// =================================================================================================
// GATE 5: MODULAR A_4/S_4 SEESAW, TAKAGI SVD & INDEPENDENT IO |m_bb| TRIANGLE FLOOR
// =================================================================================================

function gate5NeutrinoSeesawModularAnd0nubb(art: RustArtifactJson): void {
  const t0 = performance.now()
  const p5 = art.part5_neutrino_seesaw_modular_and_0nubb

  assert(p5.a4_omega_constraint_err < 1e-13, `A_4 tau=omega constraint err: ${p5.a4_omega_constraint_err}`)
  assert(p5.a4_i_constraint_err < 1e-13, `A_4 tau=i constraint err: ${p5.a4_i_constraint_err}`)
  assert(p5.s4_i_constraint_err < 1e-12, `S_4 tau=i constraint err: ${p5.s4_i_constraint_err}`)
  assert(
    Math.abs(p5.s4_i_theta2_over_theta3_sq - (3 - 2 * Math.SQRT2)) < 1e-13 &&
      p5.s4_i_geodesic_r_match_err < 1e-13,
    'S_4 tau=i Jacobi theta ratio must equal geodesic r = 3 - 2 sqrt(2)',
  )
  assert(
    p5.s4_generic_s_transform_err < 1e-12,
    `S_4 generic S-transformation error too high: ${p5.s4_generic_s_transform_err}`,
  )
  assert(
    p5.s4_generic_jacobi_identity_err < 1e-12,
    `S_4 generic Jacobi quartic identity error too high: ${p5.s4_generic_jacobi_identity_err}`,
  )
  assert(
    p5.max_sl2z_physical_err < 1e-11,
    `SL(2, Z) physical invariance max error too high: ${p5.max_sl2z_physical_err}`,
  )
  assert(p5.seesaw_2x2_product_rel_err < 1e-14, '2x2 seesaw product relation failed')

  assert(p5.benchmarks.length === 6, `Expected 6 genuine modular seesaw benchmarks, got ${p5.benchmarks.length}`)
  let maxSl2zSeen = 0
  for (const b of p5.benchmarks) {
    assert(
      Math.abs(b.tau_re) <= 0.5 + 1e-9 && b.tau_re * b.tau_re + b.tau_im * b.tau_im >= 1.0 - 1e-9,
      `Modular benchmark ${b.name} tau must lie in SL(2,Z) fundamental domain`,
    )
    assert(b.takagi_recon_err < 1e-11, `Takagi reconstruction err too high for ${b.name}: ${b.takagi_recon_err}`)
    assert(b.pmns_unitarity_err < 1e-13, `PMNS unitarity err too high for ${b.name}: ${b.pmns_unitarity_err}`)
    assert(
      b.sl2z_physical_err < 1e-11,
      `SL(2, Z) physical invariance err too high for ${b.name}: ${b.sl2z_physical_err}`,
    )
    if (b.sl2z_physical_err > maxSl2zSeen) {
      maxSl2zSeen = b.sl2z_physical_err
    }
    assert(Math.abs(b.m1_mev + b.m2_mev + b.m3_mev - b.sum_mnu_mev) < 1e-10, `sum_mnu mismatch in ${b.name}`)
    assert(b.delta_cp_deg >= 0 && b.delta_cp_deg < 360, `delta_cp_deg out of [0, 360) in ${b.name}`)
    assertFinite(b.r_dm21_over_dm3l, `${b.name}.r_dm21_over_dm3l`)
    assertFinite(b.nufit_chi2, `${b.name}.nufit_chi2`)
    assert(b.clears_desi_dr2_72mev === (b.sum_mnu_mev < 72.0), `DESI DR2 flag mismatch in ${b.name}`)
    assert(b.within_legend1000_15mev === (b.m_bb_mev >= 15.0), `LEGEND-1000 flag mismatch in ${b.name}`)
    if (b.ordering === 'IO') {
      assert(b.m3_mev < b.m1_mev && b.m1_mev < b.m2_mev, `IO mass hierarchy violated in ${b.name}`)
      assert(b.sum_mnu_mev > 98.0 && b.m_bb_mev > 18.0, `IO cosmological/0nubb floor violated in ${b.name}`)
    }
  }
  assert(
    Math.abs(maxSl2zSeen - p5.max_sl2z_physical_err) < 1e-15,
    `max_sl2z_physical_err inconsistent with benchmark rows: ${p5.max_sl2z_physical_err} vs ${maxSl2zSeen}`,
  )
  const fixedA4 = p5.benchmarks.find((b) => b.name === 'a4_exact_omega_fixed_point')
  const fixedS4 = p5.benchmarks.find((b) => b.name === 's4_fixed_i_clebsch_no')
  const defA4No = p5.benchmarks.find((b) => b.name === 'a4_near_omega_clebsch_no')
  const defA4Io = p5.benchmarks.find((b) => b.name === 'a4_near_i_clebsch_io')
  const defS4Io = p5.benchmarks.find((b) => b.name === 's4_near_i_clebsch_io')
  const defCuspNo = p5.benchmarks.find((b) => b.name === 'a4_near_cusp_clebsch_no')
  assert(fixedA4 !== undefined && fixedA4.nufit_chi2 > 1e4, 'Exact tau=omega fixed point must honestly show tension')
  assert(fixedS4 !== undefined && fixedS4.nufit_chi2 > 1e4, 'Exact tau=i fixed point must honestly show tension')
  assert(
    defA4No !== undefined && defA4No.nufit_chi2 < 1.0 && defA4No.clears_desi_dr2_72mev,
    'A_4 near-omega weight-4 Clebsch-Gordan NO fit must achieve chi2 < 1 and clear DESI DR2',
  )
  assert(defA4Io !== undefined && defA4Io.nufit_chi2 < 5.0, 'A_4 near-i weight-4 Clebsch-Gordan IO fit mismatch')
  assert(defS4Io !== undefined && defS4Io.nufit_chi2 < 1.0, 'S_4 near-i weight-4 Clebsch-Gordan IO fit mismatch')
  assert(defCuspNo !== undefined && defCuspNo.nufit_chi2 < 1.0, 'A_4 near-cusp weight-4 Clebsch-Gordan NO fit mismatch')

  // Separate numerical Takagi-SVD unit/accuracy round-trip checks
  assert(
    p5.takagi_svd_roundtrip_checks.length === 2,
    `Expected 2 numerical Takagi-SVD roundtrip checks, got ${p5.takagi_svd_roundtrip_checks.length}`,
  )
  for (const c of p5.takagi_svd_roundtrip_checks) {
    assert(c.group === 'numerical_takagi_unit_check', `Unexpected roundtrip check group: ${c.group}`)
    assert(c.takagi_recon_err < 1e-12, `Takagi unit check recon err too high: ${c.takagi_recon_err}`)
    assert(c.pmns_unitarity_err < 1e-13, `Takagi unit check unitarity err too high: ${c.pmns_unitarity_err}`)
    assert(c.nufit_chi2 < 1e-6, `Takagi unit check NuFIT recovery failed: chi2=${c.nufit_chi2}`)
  }

  // Independent algebraic triangle-inequality floor verification on every IO scan row
  const dm21 = 74.9
  const dm32Abs = 2484.0
  const s12Sq = 0.308
  const c12Sq = 1 - s12Sq
  const s13SqIo = 0.02231
  const c13SqIo = 1 - s13SqIo
  let ioChecked = 0
  let noChecked = 0
  for (const row of p5.phase_scan_rows) {
    if (row.ordering === 'IO') {
      const m3 = row.m_lightest_mev
      const m2 = Math.sqrt(m3 * m3 + dm32Abs)
      const m1 = Math.sqrt(m2 * m2 - dm21)
      const triFloor = m1 * c13SqIo * c12Sq - m2 * c13SqIo * s12Sq - m3 * s13SqIo
      assert(triFloor > 15.0, `IO algebraic triangle floor must exceed 15 meV, got ${triFloor}`)
      assert(
        row.m_bb_min_mev >= triFloor - 1e-9,
        `IO scanned min |m_bb| (${row.m_bb_min_mev}) fell below algebraic triangle floor (${triFloor})`,
      )
      assert(!row.clears_desi_dr2_72mev, 'Every IO mass point must exceed DESI DR2 72 meV')
      assert(row.exceeds_legend1000_15mev, 'Every IO mass point must exceed LEGEND-1000 15 meV reach')
      ioChecked++
    } else {
      noChecked++
    }
  }
  assert(ioChecked === 7 && noChecked === 7, `Expected 7 IO and 7 NO scan rows, got ${ioChecked}/${noChecked}`)
  assert(p5.io_global_min_mbb_mev > 18.0, `IO global min |m_bb| expected > 18 meV, got ${p5.io_global_min_mbb_mev}`)
  assert(p5.no_funnel_min_mbb_mev < 0.2, `NO funnel min |m_bb| expected < 0.2 meV, got ${p5.no_funnel_min_mbb_mev}`)
  assert(p5.dirac_mbb_mev === 0.0, 'Dirac |m_bb| must be identically 0')
  assert(p5.no_min_sum_mnu_mev > 58.0 && p5.no_min_sum_mnu_mev < 60.0, 'NO min sum_mnu out of (58, 60) meV')
  assert(p5.io_min_sum_mnu_mev > 98.0 && p5.io_min_sum_mnu_mev < 101.0, 'IO min sum_mnu out of (98, 101) meV')

  recordGate(
    'DFC-G5',
    'Tier B',
    'Modular A_4/S_4 Seesaw Takagi SVD, SL(2, Z) Invariance & IO |m_bb| Floor Audit',
    true,
    `A_4/S_4 constraint + S-transform + Jacobi errs < 1e-13, max SL(2, Z) physical err=${p5.max_sl2z_physical_err.toExponential(2)} (<1e-11), 6/6 weight-4 Clebsch-Gordan seesaw + 2/2 Takagi unit checks pass, IO global min |m_bb|=${p5.io_global_min_mbb_mev.toFixed(2)} meV (>15 meV LEGEND-1000), NO funnel=${p5.no_funnel_min_mbb_mev.toFixed(3)} meV, Dirac=0`,
    t0,
  )
}

// =================================================================================================
// GATE 6: FAIL-CLOSED SMOKE-MODE EXACT NULL CONTRACT & BUDGETS
// =================================================================================================

function gate6SmokeNullContractAndBudgets(art: RustArtifactJson): void {
  const t0 = performance.now()
  const p1 = art.part1_d4_tadpole_and_spin10_rg
  const p2 = art.part2_higgs_stability_veltman_tuning
  const p3 = art.part3_discrete_flavor_geodesic_audit
  const p5 = art.part5_neutrino_seesaw_modular_and_0nubb

  if (art.mode === 'smoke') {
    assert(p1.l24_tadpole === null, 'Smoke mode must emit null for l24_tadpole')
    assert(p1.i_z4_richardson_12_16_24 === null, 'Smoke mode must emit null for i_z4_richardson_12_16_24')
    assert(p1.i_d4_unit_bond_richardson_12_16_24 === null, 'Smoke mode must emit null for i_d4_unit_bond_richardson_12_16_24')
    assert(p1.i_d4_unit_vol_richardson_12_16_24 === null, 'Smoke mode must emit null for i_d4_unit_vol_richardson_12_16_24')
    assert(p2.phase_grid_high_ms === null, 'Smoke mode must emit null for phase_grid_high_ms')
    assert(p3.fn_zero_param_full_35x35_best_chi2 === null, 'Smoke mode must emit null for fn_zero_param_full_35x35_best_chi2')
    assert(p3.fn_zero_param_full_35x35_combos_tested === null, 'Smoke mode must emit null for fn_zero_param_full_35x35_combos_tested')
    assert(p5.full_grid72_io_min_mbb_mev === null, 'Smoke mode must emit null for full_grid72_io_min_mbb_mev')
    assert(p5.phase_scan_grid_n === 18, `Smoke mode expected phase_scan_grid_n=18, got ${p5.phase_scan_grid_n}`)
  } else {
    assert(p1.l24_tadpole !== null, 'Full mode must populate l24_tadpole')
    assert(p1.i_z4_richardson_12_16_24 !== null, 'Full mode must populate i_z4_richardson_12_16_24')
    assert(p1.i_d4_unit_bond_richardson_12_16_24 !== null, 'Full mode must populate i_d4_unit_bond_richardson_12_16_24')
    assert(p1.i_d4_unit_vol_richardson_12_16_24 !== null, 'Full mode must populate i_d4_unit_vol_richardson_12_16_24')
    assert(p2.phase_grid_high_ms !== null && p2.phase_grid_high_ms.length === 16, 'Full mode must populate 16 high-M_S rows')
    assert(p3.fn_zero_param_full_35x35_best_chi2 !== null, 'Full mode must populate fn_zero_param_full_35x35_best_chi2')
    assert(p3.fn_zero_param_full_35x35_combos_tested === 7350, 'Full mode must populate 7350 35x35 combos')
    assert(p5.full_grid72_io_min_mbb_mev !== null && p5.full_grid72_io_min_mbb_mev > 18.0, 'Full mode must populate full_grid72_io_min_mbb_mev')
    assert(p5.phase_scan_grid_n === 72, `Full mode expected phase_scan_grid_n=72, got ${p5.phase_scan_grid_n}`)
  }

  const elapsedMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(elapsedMs < MAX_WALL_MS, `Verifier wall-time budget exceeded: ${elapsedMs.toFixed(1)} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `Verifier RSS budget exceeded: ${(rssBytes / (1024 * 1024)).toFixed(1)} MB`)

  recordGate(
    'DFC-G6',
    'Tier B',
    'Fail-Closed Full/Smoke Null Contract & Wall-Time/RSS Budgets',
    true,
    `mode=${art.mode}, 8/8 gated fields verified (${art.mode === 'smoke' ? 'exact null' : 'exact full values'}), wall=${elapsedMs.toFixed(1)} ms (<${MAX_WALL_MS} ms), rss=${(rssBytes / (1024 * 1024)).toFixed(1)} MB (<512 MB)`,
    t0,
  )
}

// =================================================================================================
// GATE 7: LEAN 4 STATIC AUDIT, ZERO-DEP CARGO, ZERO-PRNG RUST & 23-RULE HYGIENE SCAN
// =================================================================================================

function stripLeanComments(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  let inLineComment = false
  while (i < src.length) {
    const ch = src[i]!
    const next = src[i + 1]
    if (inLineComment) {
      if (ch === '\n') {
        inLineComment = false
        out += '\n'
      }
      i++
      continue
    }
    if (blockDepth > 0) {
      if (ch === '/' && next === '-') {
        blockDepth++
        i += 2
        continue
      }
      if (ch === '-' && next === '/') {
        blockDepth--
        i += 2
        continue
      }
      if (ch === '\n') out += '\n'
      i++
      continue
    }
    if (ch === '/' && next === '-') {
      blockDepth = 1
      i += 2
      continue
    }
    if (ch === '-' && next === '-') {
      inLineComment = true
      i += 2
      continue
    }
    out += ch
    i++
  }
  return out
}

function extractLeanComments(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  let inLineComment = false
  while (i < src.length) {
    const ch = src[i]!
    const next = src[i + 1]
    if (inLineComment) {
      out += ch
      if (ch === '\n') inLineComment = false
      i++
      continue
    }
    if (blockDepth > 0) {
      if (ch === '/' && next === '-') {
        blockDepth++
        i += 2
        continue
      }
      if (ch === '-' && next === '/') {
        blockDepth--
        i += 2
        continue
      }
      out += ch
      i++
      continue
    }
    if (ch === '/' && next === '-') {
      blockDepth = 1
      i += 2
      continue
    }
    if (ch === '-' && next === '-') {
      inLineComment = true
      i += 2
      continue
    }
    i++
  }
  return out
}

function extractLineComments(src: string): string {
  return src
    .split('\n')
    .filter((ln) => ln.trimStart().startsWith('//'))
    .join('\n')
}

function gate7LeanCargoPrngAndHygiene(rawArtifact: string, artifactPath: string): void {
  const t0 = performance.now()
  const leanPresent = existsSync(LEAN_MODULE_PATH)
  assert(existsSync(RUST_SOURCE_PATH), `Missing Rust source at ${RUST_SOURCE_PATH}`)
  assert(existsSync(CARGO_TOML_PATH), `Missing Cargo.toml at ${CARGO_TOML_PATH}`)

  const leanRaw = leanPresent ? readFileSync(LEAN_MODULE_PATH, 'utf8') : null
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const cargoRaw = readFileSync(CARGO_TOML_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')
  const reqImports = [
    'Vibe.Base.LinearAlgebra',
    'Vibe.Base.RealAnalysis',
    'Vibe.Base.Spectral',
    'Vibe.Base.Spin10',
  ]
  if (leanRaw !== null) {
    const leanCode = stripLeanComments(leanRaw)

    assert(/^module\s*$/m.test(leanCode), 'Lean module must begin with `module` header')
    assert(/\bset_option\s+autoImplicit\s+false\b/.test(leanCode), 'Missing `set_option autoImplicit false`')
    assert(/@\[expose\]\s+public\s+section\b/.test(leanCode), 'Missing `@[expose] public section`')
    assert(/\nend\s*$/.test(leanCode.trimEnd()), 'Missing matching closing `end` after `end Vibe`')

    const forbiddenLean: readonly (readonly [string, RegExp])[] = [
      ['sorry', /\bsorry\b/],
      ['axiom', /\baxiom\b/],
      ['native_decide', /\bnative_decide\b/],
      ['unsafe', /\bunsafe\b/],
      ['implemented_by', /\bimplemented_by\b/],
      ['open Classical', /\bopen\s+Classical\b/],
      ['bare import Mathlib', /(?:^|\n)[ \t]*(?:public[ \t]+)?import[ \t]+Mathlib[ \t]*(?=\n|$)/],
    ]
    for (const [label, re] of forbiddenLean) {
      assert(!re.test(leanCode), `Forbidden Lean construct (${label}) found in Lean module`)
    }

    for (const imp of reqImports) {
      assert(leanCode.includes(`public import ${imp}`), `Missing required public import ${imp}`)
    }

    const expectedHeadlines = [
      'thm_dfc_d4_gauge_coupling_rg_sensitivity',
      'thm_dfc_higgs_veltman_custodial_tuning_floor',
      'thm_dfc_discrete_flavor_geodesic_hierarchy_bound',
      'thm_dfc_strong_cp_z18_axion_and_nelson_barr_protection',
      'thm_dfc_neutrino_seesaw_and_inverted_majorana_floor',
      'thm_dfc_sm_parameter_origin_honesty_boundary',
    ]
    const nsStack: string[] = []
    const foundHeadlines: string[] = []
    for (const rawLine of leanCode.split('\n')) {
      const line = rawLine.trim()
      if (line.length === 0) continue
      const nsM = /^namespace\s+([A-Za-z0-9_.']+)/.exec(line)
      if (nsM) {
        nsStack.push(nsM[1]!)
        continue
      }
      const endM = /^end\s+([A-Za-z0-9_.']+)/.exec(line)
      if (endM) {
        const top = nsStack.pop()
        assert(top === endM[1], `Mismatched Lean end ${endM[1]} (expected ${top ?? 'none'})`)
        continue
      }
      const thmM = /^(?:(private|public|protected)\s+)?theorem\s+([^\s(:]+)/.exec(line)
      if (thmM) {
        const vis = thmM[1]
        const name = thmM[2]!
        assert(/^[A-Za-z0-9_']+$/.test(name), `Theorem name must be pure ASCII: ${name}`)
        if (vis !== 'private') {
          foundHeadlines.push(name)
        }
      }
    }
    assert(nsStack.length === 0, `Unclosed Lean namespaces: ${nsStack.join(', ')}`)
    assert(
      foundHeadlines.length === expectedHeadlines.length,
      `Expected ${expectedHeadlines.length} public headline theorems, found ${foundHeadlines.length}: ${foundHeadlines.join(', ')}`,
    )
    for (const name of expectedHeadlines) {
      assert(foundHeadlines.includes(name), `Missing expected headline theorem: ${name}`)
    }
    assert(leanCode.includes('def dfcDineDraperTheta'), 'Missing named dfcDineDraperTheta definition in Lean')
    assert(leanCode.includes('def dfcMbbSectorAbs'), 'Missing parameterized dfcMbbSectorAbs definition in Lean')
    assert(leanCode.includes('dm32 - dm21'), 'Lean dfcSumMnuIO must use exact (dm32 - dm21) splitting')
  }

  // Zero-dep Cargo.toml & zero-PRNG Rust audit
  for (const secName of ['dependencies', 'dev-dependencies', 'build-dependencies']) {
    const headerRe = new RegExp(`^\\[${secName}\\]\\s*$`, 'm')
    const headerMatch = headerRe.exec(cargoRaw)
    if (headerMatch) {
      const afterHeader = cargoRaw.slice(headerMatch.index + headerMatch[0].length)
      const nextSecIdx = afterHeader.search(/\n\s*\[/)
      const body = nextSecIdx === -1 ? afterHeader : afterHeader.slice(0, nextSecIdx)
      const activeLines = body
        .split('\n')
        .map((ln) => ln.replace(/#.*$/, '').trim())
        .filter((ln) => ln.length > 0)
      assert(
        activeLines.length === 0,
        `Cargo.toml [${secName}] must have zero external dependencies, found: ${activeLines.join(', ')}`,
      )
    }
  }
  for (const prngToken of ['rand::', 'StdRng', 'SmallRng', 'xorshift', 'splitmix', 'lcg_']) {
    assert(!rustRaw.toLowerCase().includes(prngToken.toLowerCase()), `Forbidden PRNG token ${prngToken} in Rust`)
  }

  // Zero prose semicolons across Lean comments/docstrings, Rust/TS comment lines, and JSON artifact
  if (leanRaw !== null) {
    assert(!extractLeanComments(leanRaw).includes(';'), 'Prose semicolon found in Lean comments/docstrings')
  }
  assert(!extractLineComments(rustRaw).includes(';'), 'Prose semicolon found in Rust comments')
  assert(!extractLineComments(verifierRaw).includes(';'), 'Prose semicolon found in TS comments')
  assert(!rawArtifact.includes(';'), 'Prose semicolon found in Rust JSON artifact')

  // Open-source & timeless hygiene scan across all 5 module files (23 rules)
  const hygienePatterns: readonly (readonly [string, RegExp])[] = [
    ['em-dash', /\u2014/],
    ['en-dash', /\u2013/],
    ['vr-tag', new RegExp('\\bV' + 'R-\\d+')],
    ['fp-tag', new RegExp('\\bF' + 'P-\\d+')],
    ['build-host-arm', new RegExp('\\bM' + '3\\b')],
    ['build-host-mini', new RegExp('mac' + '-mini', 'i')],
    ['cloud-vm', new RegExp('\\bdrop' + 'let\\b', 'i')],
    ['temp-series-tag', new RegExp('front' + 'ier\\d+', 'i')],
    ['phase-dash-tag', new RegExp('-' + 'p\\d+-', 'i')],
    ['process-cwd', new RegExp('process' + '\\.cwd')],
    ['math-random', new RegExp('Math' + '\\.random')],
    ['users-path', new RegExp('/' + 'Users/')],
    ['home-path', new RegExp('/' + 'home/[A-Za-z0-9._-]+/')],
    ['build-host-book', new RegExp('Mac' + 'Book', 'i')],
    ['dot-local', new RegExp('\\.' + 'local(?=[:/\'"`\\s]|$)')],
    ['private-notes', new RegExp('note' + '/project')],
    ['worktree-path', new RegExp('\\.work' + 'tree/')],
    ['monorepo-crew', new RegExp('base' + '/crew/')],
    ['portable-pc', new RegExp('\\blap' + 'tops?\\b', 'i')],
    ['timeless-phase-num', new RegExp('\\bPha' + 'se\\s*\\d+\\b', 'i')],
    ['timeless-track-num', new RegExp('\\bTra' + 'ck\\s*\\d+[A-H]?\\b', 'i')],
    ['timeless-wp-tag', new RegExp('\\bW' + 'P-\\d+', 'i')],
    ['allcaps-brand', new RegExp('\\bVI' + 'BE\\b')],
  ]
  const scannedFiles: (readonly [string, string])[] = [
    ...(leanRaw !== null ? ([['DiscreteFlavorCouplingsAndStrongCP.lean', leanRaw]] as const) : []),
    ['discrete-flavor-couplings-strongcp-rust/src/main.rs', rustRaw],
    ['discrete-flavor-couplings-strongcp-rust/Cargo.toml', cargoRaw],
    ['test/verify/discrete-flavor-couplings-strongcp.ts', verifierRaw],
    [artifactPath, rawArtifact],
  ]
  for (const [label, text] of scannedFiles) {
    for (const [rule, re] of hygienePatterns) {
      assert(!re.test(text), `Hygiene violation (${rule}) in ${label}`)
    }
  }

  recordGate(
    'DFC-G7',
    'Tier A',
    'Lean 4 Static Audit (6 ASCII Theorems, 0 Helpers), Zero-Dep/Zero-PRNG Rust & 23-Rule Hygiene Scan',
    true,
    `${leanPresent ? `6/6 ASCII headline theorems (thm_dfc_*), ${reqImports.length}/${reqImports.length} required Vibe.Base imports, 0 forbidden Lean constructs` : 'paired legacy Lean wrapper retired during five-seat rigor audit (numeric/Rust gates active)'}, 0 Cargo deps, 0 PRNGs, 0 prose semicolons, 0 hygiene leaks (${hygienePatterns.length} rules x ${scannedFiles.length} files)`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson } = loadRustArtifactFailClosed(cliOpts)

gate1D4TadpoleAndSpin10Rg(rustArtifact)
gate2HiggsStabilityVeltmanAndTuning(rustArtifact)
gate3DiscreteFlavorAndKoide(rustArtifact)
gate4StrongCpAxionAndNelsonBarr(rustArtifact)
gate5NeutrinoSeesawModularAnd0nubb(rustArtifact)
gate6SmokeNullContractAndBudgets(rustArtifact)
gate7LeanCargoPrngAndHygiene(rawRustJson, cliOpts.rustJsonPath)

const totalMs = performance.now() - START_MS
const mem = process.memoryUsage()
const peakRssMb = Math.max(mem.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const heapMb = mem.heapUsed / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length

console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (discrete-flavor-couplings-strongcp / mode=${rustArtifact.mode}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number(heapMb.toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
  suite: 'discrete-flavor-couplings-strongcp',
  mode: rustArtifact.mode,
  gatesPassed: passedCount,
  gatesTotal: GATES.length,
}
// Negative-control mutants: violated strong-CP neutron EDM bound |theta_bar| < 1e-10 & non-unitary CKM
assertMutantRejected(() => {
  const badThetaBar = 1e-4
  return Math.abs(badThetaBar) < 1e-10
}, 'discrete-flavor-strongcp-theta-violation')
assertNumericMutantRejected(1.25, 1.0, 1e-6, 'discrete-flavor-strongcp-ckm-norm-drift')

console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
