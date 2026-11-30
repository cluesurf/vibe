// =================================================================================================
// PHASE 11 TRACK 11E (WP-2, WP-5, WP-6, F-4) VERIFICATION SUITE:
//   Dynamical Baryogenesis & Global-Q = 0 Domain Witness, Modular A_4 (tau = omega & Near-omega)
//   Type-I Seesaw NO/IO Neutrinos & 0nu-beta-beta |m_bb| Bands, D_4 Finite-Volume Pion/Cornell
//   Scaling, and Quenched SU(2)_L Spin(7) Mirror-Gap beta-Scan
// =================================================================================================
//
// Standalone, Node built-ins only (ZERO external package dependencies), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), fast (< 5 s, < 128 MB RSS), fail-closed (hard assert() on every gate),
// ending with `export {}`.
//
// Mirrors the six Lean 4.35.0 headline theorems in `code/proof/Vibe/Frontier11BaryogenesisNeutrinoSMG.lean`:
//   1. `Vibe.Frontier11.thm_f11_bn_sakharov_boltzmann_quench_positivity`
//   2. `Vibe.Frontier11.thm_f11_bn_local_domain_asymmetry_with_global_q0`
//   3. `Vibe.Frontier11.thm_f11_bn_modular_a4_seesaw_neutrino_ordering`
//   4. `Vibe.Frontier11.thm_f11_bn_neutrinoless_double_beta_mbb_bounds`
//   5. `Vibe.Frontier11.thm_f11_bn_d4_qcd_finite_volume_and_smg_gap`
//   6. `Vibe.Frontier11.thm_f11_bn_tier_c_flavor_higgs_and_smg_boundary`
//
// CLI Usage:
//   npx tsx test/verify/frontier11-baryogenesis-neutrino-smg.ts
//   npx tsx test/verify/frontier11-baryogenesis-neutrino-smg.ts --json <path> [--allow-smoke]
//   npx tsx test/verify/frontier11-baryogenesis-neutrino-smg.ts --rust-json <path> [--allow-smoke]
//
// =================================================================================================
// HONEST EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Exact Mathematical Theorems & Independent Self-Checked Invariants):
//   - Linear Boltzmann washout-source recurrence Y_{t+1} = (1 - w) Y_t + eps_CP d_neq exact
//     closed form, Sakharov triple necessity, strict positivity, and washout ceiling.
//   - Bipartite global-Q = 0 unitary evolution compatibility with arbitrary local domain asymmetry
//     Q(D_+) = +Delta > 0, Q(D_-) = -Delta < 0 and involutive domain-wall swap.
//   - Type-I seesaw complex symmetry M_nu^T = M_nu, inverse scaling M_nu(c M_R) = c^{-1} M_nu,
//     modular Gamma_3 = A_4 S/T covariance & tau = omega fixed point, NO < IO mass-sum separation.
//   - Complex triangle-inequality bounds on |m_bb|, strictly positive IO floor (> 17 meV for all
//     m_3 >= 0; > 18 meV at m_3 = 0), and exact NO Majorana cancellation at (pi, 0).
//   - Luscher finite-volume envelope B(L) = C exp(-m_pi L) / (m_pi L)^{3/2} strict monotonicity
//     and 16x16 Spin(7) Cayley-4-form spectrum {-14, 0x8, +2x7} with 28/28 zero Majorana bilinears
//     and perturbative mirror-gap window Delta_mirror(g) = 14 - c_g g^2 > 0 for g^2 < 14 / c_g.
//
// TIER B (Deterministic Multi-Core Rust Engine & Independent TS Cross-Checks):
//   - Live GL-IRK4 nonequilibrium Boltzmann leptogenesis (z in [0.1, 100]) reproducing Planck 2018
//     eta_B = 6.12e-10 (1 sigma) alongside all 3 exact Sakharov negative controls (< 1e-18) and
//     a 64-site 24-beat unitary 2-domain quench witness.
//   - Complete modular Gamma_3 = A_4 near-omega Type-I seesaw NO & IO fits against NuFIT 6.0 /
//     PDG 2026 & DESI DR2 (< 0.072 eV), plus LEGEND-1000 / nEXO 0nu-beta-beta testability bands.
//   - 4D D_4 finite-volume pion tadpole & Cornell potential scaling (L = 4, 6, 8 smoke; 4, 6, 8, 10
//     full) and deterministic quenched SU(2)_L Spin(7) mirror-gap beta-scan with live 4-component
//     chiral-block Dirac CG bilinear condensate verification.
//
// TIER C (Explicitly Open Boundary: Zero Overclaims):
//   - Deriving absolute Yukawa scale v_EW, Higgs electroweak naturalness (Delta_BG >= 1 / (2 xi)),
//     L >= 48 physical-pion N_f = 2 + 1 + 1 continuum QCD, bare-U global Delta_B != 0 sphaleron
//     conversion, and a sign-problem-free 4D continuum chiral gauge-SMG proof remain open at Tier C.
// =================================================================================================

import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const DEFAULT_RUST_JSON_PATH = resolve(
  THIS_DIR,
  '../../code/compute/frontiers/baryo-neutrino-smg-p11-rust/results-full.json',
)

const START_MS = performance.now()
const PI = Math.PI
const SQRT2 = Math.SQRT2
const SQRT3 = Math.sqrt(3)

// Synchronized CODATA 2022 + PDG 2026 physical constants (code/data/physical-constants.ts)
const CONSTANTS_REF = {
  hbar_c_mev_fm: 197.3269804,
  v_higgs_gev: 246.2196508,
  m_z_gev: 91.1878732972213,
  m_w_gev: 80.3625,
  m_h_gev: 125.130943828162,
  m_e_gev: 5.1099895069e-4,
  m_mu_gev: 0.1056583755,
  m_tau_gev: 1.77693246513409,
  m_pi0_gev: 0.134976827767685,
  m_p_gev: 0.93827208943,
  m_n_gev: 0.93956542194,
  alpha_em_inv_0: 137.035999177,
  planck_eta_b: 6.12e-10,
  planck_eta_b_err: 0.04e-10,
  desi_dr2_sum_mnu_upper_ev: 0.072,
} as const

const NUFIT_REF = {
  s12_sq: 0.307,
  s13_sq: 0.02215,
  dm2_21: 7.49e-5,
  dm2_31_no: 2.513e-3,
  dm2_32_io: 2.484e-3,
} as const

const ETA_B_PREFACTOR = (28.0 / 79.0) / (106.75 / (43.0 / 11.0))

// =================================================================================================
// SECTION 0: ASSERTION, CLI PARSING, COMPLEX / MATRIX / LINEAR ALGEBRA UTILITIES
// =================================================================================================

function assert(cond: boolean, msg: string): void {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION: ${msg}`)
  }
}

function mustAt<T>(arr: readonly T[], idx: number, label: string): T {
  const v = arr[idx]
  if (v === undefined) {
    throw new Error(`FAIL-CLOSED INDEX ERROR: ${label}[${idx}] out of bounds (len=${arr.length})`)
  }
  return v
}

interface CliOptions {
  readonly rustJsonPath: string
  readonly allowSmoke: boolean
}

function parseCli(): CliOptions {
  const args = process.argv.slice(2)
  let rustJsonPath = DEFAULT_RUST_JSON_PATH
  let allowSmoke = false
  let i = 0
  while (i < args.length) {
    const arg = mustAt(args, i, 'argv')
    if (arg === '--json' || arg === '--rust-json') {
      assert(i + 1 < args.length, `${arg} requires a path`)
      rustJsonPath = resolve(mustAt(args, i + 1, 'argv'))
      i += 2
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
      i += 1
    } else {
      throw new Error(
        `Unknown CLI flag '${arg}'; expected [--json <path> | --rust-json <path>] [--allow-smoke]`,
      )
    }
  }
  return { rustJsonPath, allowSmoke }
}

interface GateRecord {
  readonly id: string
  readonly tier: string
  readonly title: string
  readonly passed: boolean
  readonly summary: string
}

const GATES: GateRecord[] = []

function recordGate(
  id: string,
  tier: string,
  title: string,
  passed: boolean,
  summary: string,
): void {
  const tag = passed ? 'PASS' : 'FAIL'
  console.log(`[${tag}] ${id} (${tier}): ${title}`)
  console.log(`       ${summary}`)
  GATES.push({ id, tier, title, passed, summary })
  assert(passed, `${id} failed: ${summary}`)
}

interface C64 {
  readonly re: number
  readonly im: number
}

const C0: C64 = { re: 0, im: 0 }
const C1: C64 = { re: 1, im: 0 }
const OMEGA: C64 = { re: -0.5, im: 0.5 * SQRT3 }
const OMEGA2: C64 = { re: -0.5, im: -0.5 * SQRT3 }

function cNew(re: number, im: number): C64 {
  return { re, im }
}
function cPolar(r: number, th: number): C64 {
  return { re: r * Math.cos(th), im: r * Math.sin(th) }
}
function cAdd(a: C64, b: C64): C64 {
  return { re: a.re + b.re, im: a.im + b.im }
}
function cSub(a: C64, b: C64): C64 {
  return { re: a.re - b.re, im: a.im - b.im }
}
function cNeg(a: C64): C64 {
  return { re: -a.re, im: -a.im }
}
function cScale(a: C64, s: number): C64 {
  return { re: a.re * s, im: a.im * s }
}
function cMul(a: C64, b: C64): C64 {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}
function cDiv(a: C64, b: C64): C64 {
  const d = b.re * b.re + b.im * b.im
  assert(d > 1e-36, 'Complex division by zero')
  return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d }
}
function cExp(a: C64): C64 {
  const er = Math.exp(a.re)
  return { re: er * Math.cos(a.im), im: er * Math.sin(a.im) }
}
function cAbs(a: C64): number {
  return Math.hypot(a.re, a.im)
}

type Mat3C = readonly [
  readonly [C64, C64, C64],
  readonly [C64, C64, C64],
  readonly [C64, C64, C64],
]

function mat3Mul(a: Mat3C, b: Mat3C): Mat3C {
  const rows: [C64, C64, C64][] = []
  for (let i = 0; i < 3; i += 1) {
    const ai = mustAt(a, i, 'mat3A')
    const row: C64[] = []
    for (let j = 0; j < 3; j += 1) {
      let s = C0
      for (let k = 0; k < 3; k += 1) {
        s = cAdd(s, cMul(mustAt(ai, k, 'ai'), mustAt(mustAt(b, k, 'mat3B'), j, 'bk')))
      }
      row.push(s)
    }
    rows.push([mustAt(row, 0, 'r'), mustAt(row, 1, 'r'), mustAt(row, 2, 'r')])
  }
  return [mustAt(rows, 0, 'm'), mustAt(rows, 1, 'm'), mustAt(rows, 2, 'm')]
}

function mat3Transpose(a: Mat3C): Mat3C {
  const get = (r: number, c: number): C64 => mustAt(mustAt(a, r, 'mt'), c, 'mt')
  return [
    [get(0, 0), get(1, 0), get(2, 0)],
    [get(0, 1), get(1, 1), get(2, 1)],
    [get(0, 2), get(1, 2), get(2, 2)],
  ]
}

function mat3Neg(a: Mat3C): Mat3C {
  const get = (r: number, c: number): C64 => cNeg(mustAt(mustAt(a, r, 'mn'), c, 'mn'))
  return [
    [get(0, 0), get(0, 1), get(0, 2)],
    [get(1, 0), get(1, 1), get(1, 2)],
    [get(2, 0), get(2, 1), get(2, 2)],
  ]
}

function mat3Scale(a: Mat3C, s: C64): Mat3C {
  const get = (r: number, c: number): C64 => cMul(mustAt(mustAt(a, r, 'ms'), c, 'ms'), s)
  return [
    [get(0, 0), get(0, 1), get(0, 2)],
    [get(1, 0), get(1, 1), get(1, 2)],
    [get(2, 0), get(2, 1), get(2, 2)],
  ]
}

function mat3MaxDiff(a: Mat3C, b: Mat3C): number {
  let err = 0
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      const d = cAbs(
        cSub(
          mustAt(mustAt(a, i, 'mdA'), j, 'mdA'),
          mustAt(mustAt(b, i, 'mdB'), j, 'mdB'),
        ),
      )
      if (d > err) err = d
    }
  }
  return err
}

function mat3Inv(a: Mat3C): Mat3C {
  const g = (r: number, c: number): C64 => mustAt(mustAt(a, r, 'mi'), c, 'mi')
  const c00 = cSub(cMul(g(1, 1), g(2, 2)), cMul(g(1, 2), g(2, 1)))
  const c01 = cSub(cMul(g(1, 2), g(2, 0)), cMul(g(1, 0), g(2, 2)))
  const c02 = cSub(cMul(g(1, 0), g(2, 1)), cMul(g(1, 1), g(2, 0)))
  const det = cAdd(cAdd(cMul(g(0, 0), c00), cMul(g(0, 1), c01)), cMul(g(0, 2), c02))
  assert(cAbs(det) > 1e-18, 'Singular 3x3 matrix in TS seesaw check')
  const c10 = cSub(cMul(g(0, 2), g(2, 1)), cMul(g(0, 1), g(2, 2)))
  const c11 = cSub(cMul(g(0, 0), g(2, 2)), cMul(g(0, 2), g(2, 0)))
  const c12 = cSub(cMul(g(0, 1), g(2, 0)), cMul(g(0, 0), g(2, 1)))
  const c20 = cSub(cMul(g(0, 1), g(1, 2)), cMul(g(0, 2), g(1, 1)))
  const c21 = cSub(cMul(g(0, 2), g(1, 0)), cMul(g(0, 0), g(1, 2)))
  const c22 = cSub(cMul(g(0, 0), g(1, 1)), cMul(g(0, 1), g(1, 0)))
  return [
    [cDiv(c00, det), cDiv(c10, det), cDiv(c20, det)],
    [cDiv(c01, det), cDiv(c11, det), cDiv(c21, det)],
    [cDiv(c02, det), cDiv(c12, det), cDiv(c22, det)],
  ]
}

function solveRealLinTs(n: number, aIn: readonly number[], bIn: readonly number[]): number[] {
  const m = [...aIn]
  const rhs = [...bIn]
  for (let k = 0; k < n; k += 1) {
    let piv = k
    let best = Math.abs(mustAt(m, k * n + k, 'linM'))
    for (let i = k + 1; i < n; i += 1) {
      const v = Math.abs(mustAt(m, i * n + k, 'linM'))
      if (v > best) {
        best = v
        piv = i
      }
    }
    if (piv !== k) {
      for (let j = k; j < n; j += 1) {
        const tmp = mustAt(m, k * n + j, 'linSwap')
        m[k * n + j] = mustAt(m, piv * n + j, 'linSwap')
        m[piv * n + j] = tmp
      }
      const rtmp = mustAt(rhs, k, 'rhsSwap')
      rhs[k] = mustAt(rhs, piv, 'rhsSwap')
      rhs[piv] = rtmp
    }
    const diag = mustAt(m, k * n + k, 'linDiag')
    assert(Math.abs(diag) > 1e-18, 'Singular real linear system in TS verifier')
    for (let i = k + 1; i < n; i += 1) {
      const f = mustAt(m, i * n + k, 'linElim') / diag
      for (let j = k + 1; j < n; j += 1) {
        m[i * n + j] = mustAt(m, i * n + j, 'linElim') - f * mustAt(m, k * n + j, 'linElim')
      }
      rhs[i] = mustAt(rhs, i, 'rhsElim') - f * mustAt(rhs, k, 'rhsElim')
    }
  }
  const x = new Array<number>(n).fill(0)
  for (let i = n - 1; i >= 0; i -= 1) {
    let s = mustAt(rhs, i, 'rhsBack')
    for (let j = i + 1; j < n; j += 1) {
      s -= mustAt(m, i * n + j, 'mBack') * mustAt(x, j, 'xBack')
    }
    x[i] = s / mustAt(m, i * n + i, 'mDiagBack')
  }
  return x
}

// =================================================================================================
// SECTION 1: RUST ARTIFACT TYPED SCHEMA
// =================================================================================================

interface KScanRowJson {
  readonly k_washout: number
  readonly kappa_f: number
  readonly eta_b_unit_eps: number
}

interface NeutrinoFitJson {
  readonly ordering: string
  readonly tau_re: number
  readonly tau_im: number
  readonly in_fundamental_domain: boolean
  readonly dist_to_omega: number
  readonly g_nu: number
  readonly phi_nu: number
  readonly g_d: number
  readonly phi_d: number
  readonly s12_sq: number
  readonly s23_sq: number
  readonly s13_sq: number
  readonly dm2_21_ev2: number
  readonly dm2_atm_ev2: number
  readonly r_nu: number
  readonly delta_cp_deg: number
  readonly m1_ev: number
  readonly m2_ev: number
  readonly m3_ev: number
  readonly sum_m_nu_ev: number
  readonly desi_dr2_safe: boolean
  readonly desi_dr2_tension_ev?: number
  readonly io_floor_m3_zero_ev?: number
  readonly m_bb_model_ev: number
  readonly m_bb_tri_min_ev: number
  readonly m_bb_tri_max_ev: number
  readonly chi2_nufit: number
  readonly unitarity_max_err: number
}

interface D4FvRowJson {
  readonly l: number
  readonly vol_4d: number
  readonly n_links_4d: number
  readonly n_tris_4d: number
  readonly coordination_degree: number
  readonly m_pi_l_param: number
  readonly m_pi_fv: number
  readonly delta_m_pi_fv: number
  readonly luscher_bound: number
  readonly within_luscher_bound: boolean
  readonly n_cornell_shells: number
  readonly cornell_v0: number
  readonly cornell_sigma_eff: number
  readonly cornell_c_l_eff: number
  readonly cornell_r0_over_a: number
  readonly cornell_fit_rms: number
}

interface SmgBetaRowJson {
  readonly beta: number
  readonly g_sq: number
  readonly plaq_mean: number
  readonly delta_mirror_16: number
  readonly delta_mirror_analytic: number
  readonly delta_mirror_err: number
  readonly m_mirror_prop: number
  readonly pbp_smg_point_exact: number
  readonly max_bilinear_condensate_28: number
  readonly cg_iters: number
  readonly cg_rel_res: number
}

interface RustArtifact {
  readonly track: string
  readonly mode: string
  readonly deterministic_zero_prng: boolean
  readonly threads_used: number
  readonly total_elapsed_ms: number
  readonly constants_synced_pdg2026_codata2022: {
    readonly hbar_c_mev_fm: number
    readonly v_higgs_gev: number
    readonly m_z_gev: number
    readonly m_w_gev: number
    readonly m_h_gev: number
    readonly m_e_gev: number
    readonly m_mu_gev: number
    readonly m_tau_gev: number
    readonly m_pi0_gev: number
    readonly m_p_gev: number
    readonly m_n_gev: number
    readonly alpha_em_inv_0: number
    readonly planck_eta_b: number
    readonly planck_eta_b_err: number
    readonly desi_dr2_sum_mnu_upper_ev: number
  }
  readonly part1_boltzmann_baryogenesis_and_domain_witness: {
    readonly elapsed_ms: number
    readonly z_min: number
    readonly z_max: number
    readonly ode_steps: number
    readonly bessel_recurrence_max_err: number
    readonly irk4_step_convergence_rel_err: number
    readonly bdp_k10_kappa_f: number
    readonly discrete_boltzmann_check: {
      readonly w: number
      readonly eps_cp: number
      readonly d_neq: number
      readonly k_steps: number
      readonly y_k_numeric: number
      readonly y_k_closed_form: number
      readonly washout_ceiling: number
      readonly closed_form_err: number
      readonly strictly_below_ceiling: boolean
      readonly strictly_monotone: boolean
    }
    readonly channel_1a_one_flavor: {
      readonly m1_gev: number
      readonly phi_z9_rad: number
      readonly r_modulus: number
      readonly k1_washout: number
      readonly eps_cp: number
      readonly kappa_f: number
      readonly eta_b_thermal_init: number
      readonly eta_b_zero_init: number
      readonly ic_rel_diff: number
      readonly planck_sigma_pull: number
    }
    readonly channel_1b_two_flavor_pure_pmns: {
      readonly m1_gev: number
      readonly delta_cp_deg: number
      readonly theta_b_rad: number
      readonly k1_washout: number
      readonly eps_tot_abs: number
      readonly eps_tau: number
      readonly eps_2: number
      readonly eta_b_thermal_init: number
      readonly eta_b_zero_init: number
      readonly ic_rel_diff: number
      readonly planck_sigma_pull: number
    }
    readonly sakharov_negative_controls: {
      readonly ctrl_eps_cp_zero_eta_b: number
      readonly ctrl_equilibrium_dneq_zero_eta_b: number
      readonly ctrl_b_conserving_eta_b: number
      readonly ctrl_light_m1_1e7_eta_b: number
      readonly max_abs_three_controls: number
    }
    readonly washout_curve_k_scan: readonly KScanRowJson[]
    readonly global_q0_unitary_two_domain_witness: {
      readonly exact_4state_delta_target: number
      readonly exact_4state_unitarity_err: number
      readonly exact_4state_qtot_comm_err: number
      readonly exact_4state_q_plus_init: number
      readonly exact_4state_q_plus_after_u: number
      readonly exact_4state_q_minus_after_u: number
      readonly exact_4state_q_sum_after_u: number
      readonly exact_4state_q_plus_after_swap: number
      readonly chain_sites: number
      readonly chain_beats: number
      readonly chain_phi_wall_rad: number
      readonly chain_max_norm_err: number
      readonly chain_max_global_q_err: number
      readonly chain_q_plus_t0: number
      readonly chain_q_plus_t1: number
      readonly chain_q_plus_final: number
      readonly chain_q_minus_final: number
      readonly chain_min_q_plus_t1_to_t24: number
      readonly chain_c_sym_control_max_abs: number
    }
  }
  readonly part2_modular_a4_neutrinos_and_mbb: {
    readonly elapsed_ms: number
    readonly modular_self_tests: {
      readonly t_invariance_max_err: number
      readonly s_covariance_max_err: number
      readonly gamma3_alg_relation_max_err: number
      readonly st_fixed_point_omega_err: number
      readonly y_omega_ratio_err: number
      readonly y_omega_y1_abs: number
      readonly y_omega_y1_4_abs: number
      readonly seesaw_symmetry_max_err: number
      readonly seesaw_inverse_scaling_err: number
    }
    readonly tau_exact_omega_benchmark: {
      readonly tau_re: number
      readonly tau_im: number
      readonly g_nu: number
      readonly phi_nu: number
      readonly s12_sq: number
      readonly s23_sq: number
      readonly s13_sq: number
      readonly r_nu: number
      readonly seesaw_sym_err: number
    }
    readonly normal_ordering_fit: NeutrinoFitJson
    readonly inverted_ordering_fit: NeutrinoFitJson
    readonly ordering_and_0nubb_summary: {
      readonly sum_mnu_no_min_theoretical_ev: number
      readonly sum_mnu_io_min_theoretical_ev: number
      readonly strict_sum_separation_holds: boolean
      readonly no_desi_dr2_safe: boolean
      readonly io_desi_dr2_tension: boolean
      readonly io_mbb_floor_m3_zero_ev: number
      readonly io_mbb_floor_all_m3_ev: number
      readonly no_mbb_cancellation_witness_ev: number
      readonly kamland_zen_upper_band_ev: readonly [number, number]
      readonly legend_1000_reach_band_ev: readonly [number, number]
      readonly nexo_reach_band_ev: readonly [number, number]
      readonly io_fully_testable_by_legend1000_nexo: boolean
    }
  }
  readonly part3_d4_qcd_scaling_and_spin7_smg: {
    readonly elapsed_ms: number
    readonly d4_finite_volume_scaling: {
      readonly a_m_pi_inf: number
      readonly a_f_pi: number
      readonly sigma_a2_bare: number
      readonly c_luscher_exact: number
      readonly l_ref_inf: number
      readonly luscher_envelope_c: number
      readonly rows: readonly D4FvRowJson[]
      readonly delta_m_pi_strictly_decreasing: boolean
      readonly phys_pion_l48_obstruction_m_pi_l_at_max_l: number
    }
    readonly spin7_smg_quenched_su2_scan: {
      readonly lattice_l: number
      readonly vol_4d: number
      readonly cayley_eigs_sorted: readonly number[]
      readonly cayley_delta0: number
      readonly cayley_zero_bilinear_count: number
      readonly cayley_max_bilinear_condensate: number
      readonly cayley_max_bilinear_trace: number
      readonly su2_invariance_samples: number
      readonly su2_invariance_max_ham_err: number
      readonly su2_invariance_max_gs_err: number
      readonly c_g_coupling_coeff: number
      readonly g_sq_critical: number
      readonly gauge_cov_err: number
      readonly bare_mass_positive_control_m: number
      readonly bare_mass_positive_control_pbp: number
      readonly beta_rows: readonly SmgBetaRowJson[]
      readonly all_gaps_positive: boolean
      readonly all_condensates_vanish: boolean
    }
  }
  readonly epistemic_verdict: {
    readonly tier_a_exact: string
    readonly tier_b_numerical: string
    readonly tier_c_open: string
  }
}

// =================================================================================================
// GATE 1 (F11-BN-1): BOLTZMANN LEPTOGENESIS, ALL 3 SAKHAROV CONTROLS & GLOBAL-Q = 0 DOMAIN WITNESS
// =================================================================================================

function scaledBessel012Ts(z: number): readonly [number, number, number] {
  const tMax = Math.acosh(1.0 + 44.0 / z)
  const nPts = Math.max(72, Math.ceil(tMax / 0.085))
  const h = tMax / nPts
  let s0 = 0.5
  let s1 = 0.5
  let s2 = 0.5
  for (let i = 1; i <= nPts; i += 1) {
    const t = i * h
    const ct = Math.cosh(t)
    const ex = z * (ct - 1.0)
    if (ex > 46.0) break
    const w = Math.exp(-ex)
    s0 += w
    s1 += w * ct
    s2 += w * (2.0 * ct * ct - 1.0)
  }
  return [h * s0, h * s1, h * s2]
}

function integrate1FlavorBoltzmannTs(
  kWash: number,
  epsCp: number,
  thermalInit: boolean,
  nSteps: number,
): { readonly kappaF: number; readonly etaB: number } {
  const zMin = 0.1
  const zMax = 100.0
  const logRatio = Math.log(zMax / zMin)
  const glC1 = 0.5 - SQRT3 / 6.0
  const glC2 = 0.5 + SQRT3 / 6.0
  const glA11 = 0.25
  const glA12 = 0.25 - SQRT3 / 6.0
  const glA21 = 0.25 + SQRT3 / 6.0
  const glA22 = 0.25

  const rates = (z: number) => {
    const [, ek1, ek2] = scaledBessel012Ts(z)
    const ez = Math.exp(-z)
    return {
      nEq: 0.375 * z * z * ez * ek2,
      decay: kWash * z * (ek1 / ek2),
      wId: 0.25 * kWash * z * z * z * ez * ek1,
    }
  }

  let nN = thermalInit ? rates(zMin).nEq : 0.0
  let nBl = 0.0
  for (let st = 0; st < nSteps; st += 1) {
    const zA = zMin * Math.exp((logRatio * st) / nSteps)
    const zB = zMin * Math.exp((logRatio * (st + 1)) / nSteps)
    const h = zB - zA
    const r1 = rates(zA + glC1 * h)
    const r2 = rates(zA + glC2 * h)

    const kN = solveRealLinTs(
      2,
      [1 + h * r1.decay * glA11, h * r1.decay * glA12, h * r2.decay * glA21, 1 + h * r2.decay * glA22],
      [-r1.decay * (nN - r1.nEq), -r2.decay * (nN - r2.nEq)],
    )
    const kN0 = mustAt(kN, 0, 'kN')
    const kN1 = mustAt(kN, 1, 'kN')

    const kB = solveRealLinTs(
      2,
      [1 + h * r1.wId * glA11, h * r1.wId * glA12, h * r2.wId * glA21, 1 + h * r2.wId * glA22],
      [epsCp * kN0 - r1.wId * nBl, epsCp * kN1 - r2.wId * nBl],
    )
    nN += 0.5 * h * (kN0 + kN1)
    nBl += 0.5 * h * (mustAt(kB, 0, 'kB') + mustAt(kB, 1, 'kB'))
  }
  const kappaF = Math.abs(epsCp) > 1e-30 ? -nBl / (0.75 * epsCp) : 0.0
  return { kappaF, etaB: ETA_B_PREFACTOR * nBl }
}

function runGate1BaryogenesisAndDomain(rust: RustArtifact, allowSmoke: boolean): void {
  const p1 = rust.part1_boltzmann_baryogenesis_and_domain_witness

  // 1) Independent TS Bessel recurrence & GL-IRK4 BDP K = 10 cross-check
  let tsBesselErr = 0
  for (const z of [0.1, 0.5, 2.0, 10.0, 100.0]) {
    const [k0, k1, k2] = scaledBessel012Ts(z)
    const err = Math.abs(k2 - k0 - (2.0 / z) * k1) / k2
    if (err > tsBesselErr) tsBesselErr = err
  }
  const tsBdp10 = integrate1FlavorBoltzmannTs(10.0, -1e-6, true, 400)
  const bdpRelErr = Math.abs(tsBdp10.kappaF - p1.bdp_k10_kappa_f) / Math.abs(p1.bdp_k10_kappa_f)

  // 2) Independent TS discrete k-step linear Boltzmann recurrence check (mirrors Lean Thm 1)
  const dc = p1.discrete_boltzmann_check
  let yDiscTs = 0
  let discMonoTs = true
  for (let t = 0; t < dc.k_steps; t += 1) {
    const nxt = (1.0 - dc.w) * yDiscTs + dc.eps_cp * dc.d_neq
    if (!(nxt > yDiscTs)) discMonoTs = false
    yDiscTs = nxt
  }
  const ceilTs = (dc.eps_cp * dc.d_neq) / dc.w
  const closedTs = ceilTs * (1.0 - Math.pow(1.0 - dc.w, dc.k_steps))
  const discOk =
    dc.w > 0 &&
    dc.w < 1 &&
    dc.eps_cp > 0 &&
    dc.d_neq > 0 &&
    dc.k_steps >= 10 &&
    discMonoTs &&
    dc.strictly_monotone === true &&
    dc.strictly_below_ceiling === true &&
    yDiscTs > 0 &&
    yDiscTs < ceilTs &&
    Math.abs(yDiscTs - dc.y_k_numeric) < 1e-14 &&
    Math.abs(closedTs - dc.y_k_closed_form) < 1e-14 &&
    Math.abs(ceilTs - dc.washout_ceiling) < 1e-14 &&
    dc.closed_form_err < 1e-14

  // 3) Independent TS GL-IRK4 verification of Channel 1A Planck eta_B reproduction
  const ch1a = p1.channel_1a_one_flavor
  const tsCh1a = integrate1FlavorBoltzmannTs(ch1a.k1_washout, ch1a.eps_cp, true, 400)
  const ch1aTsRelErr =
    Math.abs(tsCh1a.etaB - ch1a.eta_b_thermal_init) / Math.abs(ch1a.eta_b_thermal_init)
  const ch1aOk =
    ch1a.k1_washout > 10.0 &&
    ch1a.planck_sigma_pull < 1.0 &&
    ch1a.ic_rel_diff < 1e-3 &&
    ch1aTsRelErr < 1e-4 &&
    Math.abs(ch1a.eta_b_thermal_init - CONSTANTS_REF.planck_eta_b) < CONSTANTS_REF.planck_eta_b_err

  // 4) Channel 1B 2-flavor pure-PMNS leptogenesis
  const ch1b = p1.channel_1b_two_flavor_pure_pmns
  const ch1bOk =
    ch1b.m1_gev > 1e10 &&
    ch1b.m1_gev < 1e12 &&
    ch1b.k1_washout > 20.0 &&
    ch1b.eps_tot_abs < 1e-18 &&
    Math.abs(ch1b.eps_tau + ch1b.eps_2) < 1e-18 &&
    ch1b.planck_sigma_pull < 1.0 &&
    ch1b.ic_rel_diff < 1e-3 &&
    Math.abs(ch1b.eta_b_thermal_init - CONSTANTS_REF.planck_eta_b) < CONSTANTS_REF.planck_eta_b_err

  // 5) All 3 exact Sakharov negative controls + light M_1 Davidson-Ibarra control
  const ctrl = p1.sakharov_negative_controls
  const controlsOk =
    Math.abs(ctrl.ctrl_eps_cp_zero_eta_b) < 1e-18 &&
    Math.abs(ctrl.ctrl_equilibrium_dneq_zero_eta_b) < 1e-18 &&
    Math.abs(ctrl.ctrl_b_conserving_eta_b) < 1e-18 &&
    ctrl.max_abs_three_controls < 1e-18 &&
    Math.abs(ctrl.ctrl_light_m1_1e7_eta_b) < 0.01 * CONSTANTS_REF.planck_eta_b

  // 6) Washout K-scan monotonicity in strong washout (K >= 2)
  const minKRows = allowSmoke ? 5 : 10
  let kScanOk = p1.washout_curve_k_scan.length >= minKRows
  for (let i = 1; i < p1.washout_curve_k_scan.length; i += 1) {
    const prev = mustAt(p1.washout_curve_k_scan, i - 1, 'kScan')
    const cur = mustAt(p1.washout_curve_k_scan, i, 'kScan')
    if (!(cur.k_washout > prev.k_washout && cur.kappa_f > 0)) {
      kScanOk = false
    }
    if (prev.k_washout >= 2.0 && !(cur.kappa_f < prev.kappa_f)) {
      kScanOk = false
    }
  }

  // 7) Independent TS 4-state global-Q = 0 unitary wall-rotation + wall-swap witness (mirrors Lean Thm 2)
  const dw = p1.global_q0_unitary_two_domain_witness
  const deltaT = dw.exact_4state_delta_target
  const uAux = Math.sqrt(1.0 - deltaT * deltaT)
  const aRot = Math.sqrt(0.5 * (1.0 + uAux))
  const bRot = Math.sqrt(0.5 * (1.0 - uAux))
  const tsQPlusAfterU = 2.0 * aRot * bRot
  const domainOk =
    deltaT > 0 &&
    deltaT <= 1.0 &&
    Math.abs(aRot * aRot + bRot * bRot - 1.0) < 1e-14 &&
    dw.exact_4state_unitarity_err < 1e-13 &&
    dw.exact_4state_qtot_comm_err < 1e-13 &&
    Math.abs(dw.exact_4state_q_plus_init) < 1e-13 &&
    Math.abs(dw.exact_4state_q_plus_after_u - tsQPlusAfterU) < 1e-12 &&
    Math.abs(dw.exact_4state_q_minus_after_u + tsQPlusAfterU) < 1e-12 &&
    Math.abs(dw.exact_4state_q_sum_after_u) < 1e-13 &&
    Math.abs(dw.exact_4state_q_plus_after_swap + tsQPlusAfterU) < 1e-12 &&
    dw.chain_sites === 64 &&
    dw.chain_beats === 24 &&
    dw.chain_max_norm_err < 1e-12 &&
    dw.chain_max_global_q_err < 1e-12 &&
    Math.abs(dw.chain_q_plus_t0) < 1e-13 &&
    dw.chain_q_plus_t1 > 0.5 &&
    dw.chain_min_q_plus_t1_to_t24 > 0.0 &&
    Math.abs(dw.chain_q_plus_final + dw.chain_q_minus_final) < 1e-12 &&
    dw.chain_c_sym_control_max_abs < 1e-13

  const numericsOk =
    p1.z_min === 0.1 &&
    p1.z_max === 100.0 &&
    p1.ode_steps >= (allowSmoke ? 400 : 1600) &&
    tsBesselErr < 1e-13 &&
    p1.bessel_recurrence_max_err < 1e-13 &&
    p1.irk4_step_convergence_rel_err < 1e-5 &&
    bdpRelErr < 1e-4 &&
    p1.bdp_k10_kappa_f > 0.025 &&
    p1.bdp_k10_kappa_f < 0.035

  recordGate(
    'F11-BN-1',
    'Tier A/B',
    'GL-IRK4 Boltzmann leptogenesis (Planck 1 sigma), 3 Sakharov negative controls & global-Q=0 domain witness',
    numericsOk && discOk && ch1aOk && ch1bOk && controlsOk && kScanOk && domainOk,
    `1A(etaB=${ch1a.eta_b_thermal_init.toExponential(3)}, pull=${ch1a.planck_sigma_pull.toFixed(3)}s, tsRel=${ch1aTsRelErr.toExponential(1)}), 1B(etaB=${ch1b.eta_b_thermal_init.toExponential(3)}, |eps_tot|=${ch1b.eps_tot_abs.toExponential(1)}), 3-controls max=${ctrl.max_abs_three_controls.toExponential(1)}, Q=0 domain(4st=${dw.exact_4state_q_plus_after_u.toFixed(3)}, 64-site minQ+=${dw.chain_min_q_plus_t1_to_t24.toFixed(3)})`,
  )
}

// =================================================================================================
// GATE 2 (F11-BN-2): MODULAR GAMMA_3 = A_4 SEESAW, NO vs IO FITS & DESI DR2 COSMOLOGY
// =================================================================================================

function etaLogDerivTs(tau: C64): C64 {
  const q = cExp(cNew(-2.0 * PI * tau.im, 2.0 * PI * tau.re))
  let qn = q
  let sum = C0
  for (let n = 1; n <= 160; n += 1) {
    sum = cAdd(sum, cDiv(cScale(qn, n), cSub(C1, qn)))
    if (cAbs(qn) < 1e-17) break
    qn = cMul(qn, q)
  }
  const e2 = cSub(C1, cScale(sum, 24.0))
  return cMul(cNew(0, PI / 12.0), e2)
}

function modularA4Y2Ts(tau: C64): readonly [C64, C64, C64] {
  const t3 = cScale(tau, 1.0 / 3.0)
  const l0 = etaLogDerivTs(t3)
  const l1 = etaLogDerivTs(cAdd(t3, cNew(1.0 / 3.0, 0)))
  const l2 = etaLogDerivTs(cAdd(t3, cNew(2.0 / 3.0, 0)))
  const l3 = etaLogDerivTs(cScale(tau, 3.0))
  const y1 = cMul(cNew(0, 1.0 / (2.0 * PI)), cSub(cAdd(cAdd(l0, l1), l2), cScale(l3, 27.0)))
  const y2 = cMul(cNew(0, -1.0 / PI), cAdd(cAdd(l0, cMul(OMEGA2, l1)), cMul(OMEGA, l2)))
  const y3 = cMul(cNew(0, -1.0 / PI), cAdd(cAdd(l0, cMul(OMEGA, l1)), cMul(OMEGA2, l2)))
  return [y1, y2, y3]
}

function inSl2zFundDomainTs(re: number, im: number): boolean {
  return Math.abs(re) <= 0.5 + 1e-8 && re * re + im * im >= 1.0 - 1e-8 && im > 0
}

function runGate2ModularA4Neutrinos(rust: RustArtifact): void {
  const p2 = rust.part2_modular_a4_neutrinos_and_mbb

  // 1) Independent TS Gamma_3 = A_4 S/T covariance, tau = omega fixed point & Type-I seesaw check
  const tauChk = cNew(-0.34, 1.04)
  const y = modularA4Y2Ts(tauChk)
  const yT = modularA4Y2Ts(cAdd(tauChk, C1))
  const rhoTY: readonly [C64, C64, C64] = [y[0], cMul(OMEGA, y[1]), cMul(OMEGA2, y[2])]
  let tsTErr = 0
  for (let k = 0; k < 3; k += 1) {
    tsTErr = Math.max(tsTErr, cAbs(cSub(mustAt(yT, k, 'yT'), mustAt(rhoTY, k, 'rhoTY'))))
  }
  const yS = modularA4Y2Ts(cDiv(cNew(-1, 0), tauChk))
  const tau2 = cMul(tauChk, tauChk)
  const rhoSY: readonly [C64, C64, C64] = [
    cScale(cAdd(cAdd(cNeg(y[0]), cScale(y[1], 2)), cScale(y[2], 2)), 1 / 3),
    cScale(cAdd(cSub(cScale(y[0], 2), y[1]), cScale(y[2], 2)), 1 / 3),
    cScale(cSub(cAdd(cScale(y[0], 2), cScale(y[1], 2)), y[2]), 1 / 3),
  ]
  let tsSErr = 0
  for (let k = 0; k < 3; k += 1) {
    tsSErr = Math.max(
      tsSErr,
      cAbs(cSub(mustAt(yS, k, 'yS'), cMul(tau2, mustAt(rhoSY, k, 'rhoSY')))),
    )
  }
  const tsAlgErr = cAbs(cAdd(cMul(y[1], y[1]), cScale(cMul(y[0], y[2]), 2.0)))

  const yOm = modularA4Y2Ts(OMEGA)
  const expOm: readonly [C64, C64, C64] = [C1, OMEGA, cScale(OMEGA2, -0.5)]
  let tsOmErr = 0
  for (let k = 0; k < 3; k += 1) {
    tsOmErr = Math.max(tsOmErr, cAbs(cSub(cDiv(mustAt(yOm, k, 'yOm'), yOm[0]), mustAt(expOm, k, 'expOm'))))
  }

  // Independent Type-I seesaw symmetry M_nu^T = M_nu & c^{-1} inverse scaling check
  const gC = cPolar(0.85, 1.6)
  const gdC = cPolar(0.35, 2.2)
  const mR: Mat3C = [
    [cAdd(cScale(y[0], 2), gC), cNeg(y[2]), cNeg(y[1])],
    [cNeg(y[2]), cScale(y[1], 2), cAdd(cNeg(y[0]), gC)],
    [cNeg(y[1]), cAdd(cNeg(y[0]), gC), cScale(y[2], 2)],
  ]
  const mD: Mat3C = [
    [C1, cMul(gdC, y[2]), cMul(gdC, cNeg(y[1]))],
    [cMul(gdC, cNeg(y[2])), C0, cAdd(C1, cMul(gdC, y[0]))],
    [cMul(gdC, y[1]), cAdd(C1, cMul(gdC, cNeg(y[0]))), C0],
  ]
  const mNu = mat3Neg(mat3Mul(mat3Transpose(mD), mat3Mul(mat3Inv(mR), mD)))
  const tsSeesawSymErr = mat3MaxDiff(mat3Transpose(mNu), mNu)
  const cScal = cNew(3.7, -1.2)
  const mNuScal = mat3Neg(mat3Mul(mat3Transpose(mD), mat3Mul(mat3Inv(mat3Scale(mR, cScal)), mD)))
  const tsSeesawScaleErr = mat3MaxDiff(mNuScal, mat3Scale(mNu, cDiv(C1, cScal)))

  const mst = p2.modular_self_tests
  const selfTestsOk =
    tsTErr < 1e-12 &&
    tsSErr < 1e-12 &&
    tsAlgErr < 1e-12 &&
    tsOmErr < 1e-12 &&
    tsSeesawSymErr < 1e-13 &&
    tsSeesawScaleErr < 1e-13 &&
    mst.t_invariance_max_err < 1e-12 &&
    mst.s_covariance_max_err < 1e-12 &&
    mst.gamma3_alg_relation_max_err < 1e-12 &&
    mst.st_fixed_point_omega_err < 1e-14 &&
    mst.y_omega_ratio_err < 1e-12 &&
    mst.y_omega_y1_abs > 0.9 &&
    mst.y_omega_y1_4_abs < 1e-12 &&
    mst.seesaw_symmetry_max_err < 1e-13 &&
    mst.seesaw_inverse_scaling_err < 1e-13

  const omBench = p2.tau_exact_omega_benchmark
  const omBenchOk =
    Math.abs(omBench.tau_re + 0.5) < 1e-12 &&
    Math.abs(omBench.tau_im - 0.5 * SQRT3) < 1e-8 &&
    omBench.seesaw_sym_err < 1e-13 &&
    omBench.s12_sq >= 0 &&
    omBench.s12_sq <= 1 &&
    omBench.s23_sq >= 0 &&
    omBench.s23_sq <= 1 &&
    omBench.s13_sq >= 0 &&
    omBench.s13_sq <= 1

  // 2) Normal Ordering & Inverted Ordering fits + DESI DR2 cosmological comparison
  const noFit = p2.normal_ordering_fit
  const ioFit = p2.inverted_ordering_fit
  const sumNoMinTs = Math.sqrt(NUFIT_REF.dm2_21) + Math.sqrt(NUFIT_REF.dm2_31_no)
  const sumIoMinTs =
    Math.sqrt(NUFIT_REF.dm2_32_io - NUFIT_REF.dm2_21) + Math.sqrt(NUFIT_REF.dm2_32_io)

  const noOk =
    noFit.ordering === 'NO' &&
    noFit.in_fundamental_domain === true &&
    inSl2zFundDomainTs(noFit.tau_re, noFit.tau_im) &&
    noFit.unitarity_max_err < 1e-12 &&
    noFit.m1_ev >= 0 &&
    noFit.m1_ev < noFit.m2_ev &&
    noFit.m2_ev < noFit.m3_ev &&
    Math.abs(noFit.m2_ev * noFit.m2_ev - noFit.m1_ev * noFit.m1_ev - noFit.dm2_21_ev2) < 1e-8 &&
    Math.abs(noFit.m3_ev * noFit.m3_ev - noFit.m1_ev * noFit.m1_ev - NUFIT_REF.dm2_31_no) < 1e-7 &&
    Math.abs(noFit.m1_ev + noFit.m2_ev + noFit.m3_ev - noFit.sum_m_nu_ev) < 1e-8 &&
    noFit.sum_m_nu_ev >= sumNoMinTs - 1e-4 &&
    noFit.desi_dr2_safe === (noFit.sum_m_nu_ev < CONSTANTS_REF.desi_dr2_sum_mnu_upper_ev) &&
    noFit.chi2_nufit < 80.0

  const ioOk =
    ioFit.ordering === 'IO' &&
    ioFit.in_fundamental_domain === true &&
    inSl2zFundDomainTs(ioFit.tau_re, ioFit.tau_im) &&
    ioFit.unitarity_max_err < 1e-12 &&
    ioFit.m3_ev >= 0 &&
    ioFit.m3_ev < ioFit.m1_ev &&
    ioFit.m1_ev < ioFit.m2_ev &&
    Math.abs(ioFit.m2_ev * ioFit.m2_ev - ioFit.m1_ev * ioFit.m1_ev - ioFit.dm2_21_ev2) < 1e-8 &&
    Math.abs(ioFit.m2_ev * ioFit.m2_ev - ioFit.m3_ev * ioFit.m3_ev - NUFIT_REF.dm2_32_io) < 1e-7 &&
    Math.abs(ioFit.m1_ev + ioFit.m2_ev + ioFit.m3_ev - ioFit.sum_m_nu_ev) < 1e-8 &&
    ioFit.sum_m_nu_ev > 0.098 &&
    ioFit.desi_dr2_safe === false &&
    typeof ioFit.desi_dr2_tension_ev === 'number' &&
    ioFit.desi_dr2_tension_ev > 0.026 &&
    ioFit.chi2_nufit < 120.0

  const sumInfo = p2.ordering_and_0nubb_summary
  const sepOk =
    Math.abs(sumInfo.sum_mnu_no_min_theoretical_ev - sumNoMinTs) < 1e-8 &&
    Math.abs(sumInfo.sum_mnu_io_min_theoretical_ev - sumIoMinTs) < 1e-8 &&
    sumNoMinTs > 0.058 &&
    sumNoMinTs < 0.060 &&
    sumNoMinTs < CONSTANTS_REF.desi_dr2_sum_mnu_upper_ev &&
    sumIoMinTs > 0.098 &&
    sumInfo.strict_sum_separation_holds === true &&
    sumInfo.no_desi_dr2_safe === true &&
    sumInfo.io_desi_dr2_tension === true &&
    noFit.sum_m_nu_ev < ioFit.sum_m_nu_ev

  recordGate(
    'F11-BN-2',
    'Tier A/B',
    'Modular Gamma_3 = A_4 (tau = omega & near-omega) Type-I seesaw NO/IO fits & DESI DR2 separation',
    selfTestsOk && omBenchOk && noOk && ioOk && sepOk,
    `A4(S=${tsSErr.toExponential(1)}, T=${tsTErr.toExponential(1)}, sym=${tsSeesawSymErr.toExponential(1)}), NO(sum=${noFit.sum_m_nu_ev.toFixed(4)} eV, chi2=${noFit.chi2_nufit.toFixed(2)}, delta=${noFit.delta_cp_deg.toFixed(1)} deg), IO(sum=${ioFit.sum_m_nu_ev.toFixed(4)} eV > 0.098 > DESI 0.072, chi2=${ioFit.chi2_nufit.toFixed(2)})`,
  )
}

// =================================================================================================
// GATE 3 (F11-BN-3): NEUTRINOLESS DOUBLE-BETA DECAY |m_bb| TRIANGLE BOUNDS & IO DISCOVERY FLOOR
// =================================================================================================

function mbbTriangleBoundsTs(
  s12Sq: number,
  s13Sq: number,
  m1: number,
  m2: number,
  m3: number,
): readonly [number, number] {
  const c12Sq = Math.max(0, 1.0 - s12Sq)
  const c13Sq = Math.max(0, 1.0 - s13Sq)
  const a1 = c12Sq * c13Sq * m1
  const a2 = s12Sq * c13Sq * m2
  const a3 = s13Sq * m3
  const hi = a1 + a2 + a3
  const lo = Math.max(0, a1 - a2 - a3, a2 - a1 - a3, a3 - a1 - a2)
  return [lo, hi]
}

function runGate3MbbBoundsAndReach(rust: RustArtifact): void {
  const p2 = rust.part2_modular_a4_neutrinos_and_mbb
  const noFit = p2.normal_ordering_fit
  const ioFit = p2.inverted_ordering_fit
  const sumInfo = p2.ordering_and_0nubb_summary

  // 1) Independent TS triangle-inequality cross-check on both NO & IO model fits
  const [noLoTs, noHiTs] = mbbTriangleBoundsTs(
    noFit.s12_sq,
    noFit.s13_sq,
    noFit.m1_ev,
    noFit.m2_ev,
    noFit.m3_ev,
  )
  const [ioLoTs, ioHiTs] = mbbTriangleBoundsTs(
    ioFit.s12_sq,
    ioFit.s13_sq,
    ioFit.m1_ev,
    ioFit.m2_ev,
    ioFit.m3_ev,
  )

  const fitsTriOk =
    Math.abs(noFit.m_bb_tri_min_ev - noLoTs) < 1e-8 &&
    Math.abs(noFit.m_bb_tri_max_ev - noHiTs) < 1e-8 &&
    noFit.m_bb_model_ev >= noLoTs - 1e-8 &&
    noFit.m_bb_model_ev <= noHiTs + 1e-8 &&
    Math.abs(ioFit.m_bb_tri_min_ev - ioLoTs) < 1e-8 &&
    Math.abs(ioFit.m_bb_tri_max_ev - ioHiTs) < 1e-8 &&
    ioFit.m_bb_model_ev >= ioLoTs - 1e-8 &&
    ioFit.m_bb_model_ev <= ioHiTs + 1e-8 &&
    ioFit.m_bb_model_ev > 0.014

  // 2) Independent TS IO floor over m_3 = 0 and all m_3 in [0, 0.25 eV]
  const m1Io0 = Math.sqrt(NUFIT_REF.dm2_32_io - NUFIT_REF.dm2_21)
  const m2Io0 = Math.sqrt(NUFIT_REF.dm2_32_io)
  const [ioFloor0Ts] = mbbTriangleBoundsTs(NUFIT_REF.s12_sq, NUFIT_REF.s13_sq, m1Io0, m2Io0, 0)
  let ioFloorAllTs = ioFloor0Ts
  for (let k = 0; k <= 500; k += 1) {
    const m3 = (0.25 * k) / 500
    const m1 = Math.sqrt(m3 * m3 + NUFIT_REF.dm2_32_io - NUFIT_REF.dm2_21)
    const m2 = Math.sqrt(m3 * m3 + NUFIT_REF.dm2_32_io)
    const [lo] = mbbTriangleBoundsTs(NUFIT_REF.s12_sq, NUFIT_REF.s13_sq, m1, m2, m3)
    if (lo < ioFloorAllTs) ioFloorAllTs = lo
  }

  // 3) Independent TS NO cancellation witness at (alpha, beta) = (pi, 0)
  const c12Sq = 1.0 - NUFIT_REF.s12_sq
  const c13Sq = 1.0 - NUFIT_REF.s13_sq
  const fCancel = (m1: number): number => {
    const m2 = Math.sqrt(m1 * m1 + NUFIT_REF.dm2_21)
    const m3 = Math.sqrt(m1 * m1 + NUFIT_REF.dm2_31_no)
    return c12Sq * c13Sq * m1 + NUFIT_REF.s13_sq * m3 - NUFIT_REF.s12_sq * c13Sq * m2
  }
  let loM1 = 0.0
  let hiM1 = 0.01
  for (let it = 0; it < 60; it += 1) {
    const mid = 0.5 * (loM1 + hiM1)
    if (fCancel(mid) * fCancel(loM1) <= 0) hiM1 = mid
    else loM1 = mid
  }
  const m1C = 0.5 * (loM1 + hiM1)
  const m2C = Math.sqrt(m1C * m1C + NUFIT_REF.dm2_21)
  const m3C = Math.sqrt(m1C * m1C + NUFIT_REF.dm2_31_no)
  const tsNoCancelMbb = cAbs(
    cAdd(
      cAdd(cNew(c12Sq * c13Sq * m1C, 0), cPolar(NUFIT_REF.s12_sq * c13Sq * m2C, PI)),
      cPolar(NUFIT_REF.s13_sq * m3C, 0),
    ),
  )

  const bandsOk =
    Math.abs(sumInfo.io_mbb_floor_m3_zero_ev - ioFloor0Ts) < 1e-8 &&
    Math.abs(sumInfo.io_mbb_floor_all_m3_ev - ioFloorAllTs) < 1e-8 &&
    ioFloor0Ts > 0.018 &&
    ioFloorAllTs > 0.017 &&
    tsNoCancelMbb < 1e-12 &&
    sumInfo.no_mbb_cancellation_witness_ev < 1e-12 &&
    sumInfo.legend_1000_reach_band_ev[0] < ioFloorAllTs &&
    sumInfo.nexo_reach_band_ev[0] < ioFloorAllTs &&
    sumInfo.kamland_zen_upper_band_ev[0] > ioFloorAllTs &&
    sumInfo.io_fully_testable_by_legend1000_nexo === true

  recordGate(
    'F11-BN-3',
    'Tier A/B',
    'Neutrinoless double-beta |m_bb| triangle bounds, IO > 17 meV floor & LEGEND-1000 / nEXO reach',
    fitsTriOk && bandsOk,
    `NO m_bb=${(noFit.m_bb_model_ev * 1e3).toFixed(2)} meV in [${(noLoTs * 1e3).toFixed(2)}, ${(noHiTs * 1e3).toFixed(2)}], IO m_bb=${(ioFit.m_bb_model_ev * 1e3).toFixed(2)} meV, IO floors(m3=0: ${(ioFloor0Ts * 1e3).toFixed(2)} meV, all m3: ${(ioFloorAllTs * 1e3).toFixed(2)} meV), NO cancel=${tsNoCancelMbb.toExponential(1)} eV`,
  )
}

// =================================================================================================
// GATE 4 (F11-BN-4): D_4 FINITE-VOLUME PION TADPOLE / LUSCHER BOUND & CORNELL SCALING
// =================================================================================================

function fccKhatSqTs(px: number, py: number, pz: number): number {
  return (
    0.5 *
    (1 -
      Math.cos(px + py) +
      (1 - Math.cos(px - py)) +
      (1 - Math.cos(px + pz)) +
      (1 - Math.cos(px - pz)) +
      (1 - Math.cos(py + pz)) +
      (1 - Math.cos(py - pz)))
  )
}

function fccPionTadpoleTs(l: number, mPi: number): number {
  const m2 = mPi * mPi
  const step = (2.0 * PI) / l
  let acc = 0.0
  for (let nx = 0; nx < l; nx += 1) {
    const px = nx * step
    for (let ny = 0; ny < l; ny += 1) {
      const py = ny * step
      for (let nz = 0; nz < l; nz += 1) {
        const pz = nz * step
        acc += 0.5 / Math.sqrt(fccKhatSqTs(px, py, pz) + m2)
      }
    }
  }
  return acc / (2.0 * l * l * l)
}

function fccCoulombGreenTs(l: number, rv: readonly [number, number, number]): number {
  const step = (2.0 * PI) / l
  let acc = 0.0
  for (let nx = 0; nx < l; nx += 1) {
    const px = nx * step
    for (let ny = 0; ny < l; ny += 1) {
      const py = ny * step
      for (let nz = 0; nz < l; nz += 1) {
        const pz = nz * step
        const k2 = fccKhatSqTs(px, py, pz)
        if (k2 < 1e-12) continue
        const pr = px * rv[0] + py * rv[1] + pz * rv[2]
        acc += Math.cos(pr) / k2
      }
    }
  }
  return acc / (2.0 * l * l * l)
}

function runGate4D4FiniteVolumeAndCornell(rust: RustArtifact, allowSmoke: boolean): void {
  const fv = rust.part3_d4_qcd_scaling_and_spin7_smg.d4_finite_volume_scaling
  const expectedLs: readonly number[] = allowSmoke && rust.mode === 'smoke' ? [4, 6, 8] : [4, 6, 8, 10]
  assert(
    fv.rows.length === expectedLs.length,
    `Expected ${expectedLs.length} D_4 FV rows, got ${fv.rows.length}`,
  )

  const cContTs =
    (3.0 * Math.pow(fv.a_m_pi_inf, 3)) /
    (8.0 * SQRT2 * Math.pow(PI, 1.5) * fv.a_f_pi * fv.a_f_pi)
  const cEnvTs = 2.5 * cContTs
  const envOk =
    Math.abs(fv.luscher_envelope_c - cEnvTs) < 1e-8 &&
    Math.abs(fv.c_luscher_exact - PI / 12.0) < 1e-10

  // Independent TS check of pion tadpole differences between finite L values (avoids large L_ref loop)
  const tsI3: number[] = []
  let rowsOk = true
  for (let idx = 0; idx < expectedLs.length; idx += 1) {
    const row = mustAt(fv.rows, idx, 'fv.rows')
    const lExp = mustAt(expectedLs, idx, 'expectedLs')
    const volExp = (lExp * lExp * lExp * lExp) / 2
    const xExp = fv.a_m_pi_inf * lExp
    const boundExp = fv.luscher_envelope_c * Math.exp(-xExp) / (xExp * Math.sqrt(xExp))
    tsI3.push(fccPionTadpoleTs(lExp, fv.a_m_pi_inf))
    const ok =
      row.l === lExp &&
      row.vol_4d === volExp &&
      row.n_links_4d === 12 * volExp &&
      row.n_tris_4d === 32 * volExp &&
      row.coordination_degree === 24 &&
      Math.abs(row.m_pi_l_param - xExp) < 1e-10 &&
      Math.abs(row.m_pi_fv - (fv.a_m_pi_inf + row.delta_m_pi_fv)) < 1e-9 &&
      row.delta_m_pi_fv > 0 &&
      Math.abs(row.luscher_bound - boundExp) < 1e-9 &&
      row.within_luscher_bound === true &&
      row.delta_m_pi_fv <= boundExp &&
      row.n_cornell_shells >= 4 &&
      row.cornell_sigma_eff > 0.05 &&
      row.cornell_sigma_eff < 0.12 &&
      row.cornell_c_l_eff > 0.15 &&
      row.cornell_c_l_eff < 0.45 &&
      row.cornell_r0_over_a > 3.0 &&
      row.cornell_r0_over_a < 6.0 &&
      row.cornell_fit_rms < 0.05
    rowsOk = rowsOk && ok
  }

  // Exact pairwise difference check: delta_m_pi(L_a) - delta_m_pi(L_b) === (m_pi / (4 F_pi^2)) * (I3(L_a) - I3(L_b))
  let pairwiseTadpoleErr = 0
  let strictlyDecTs = true
  for (let i = 1; i < fv.rows.length; i += 1) {
    const r0 = mustAt(fv.rows, i - 1, 'fvRow0')
    const r1 = mustAt(fv.rows, i, 'fvRow1')
    if (!(r1.delta_m_pi_fv < r0.delta_m_pi_fv && r1.luscher_bound < r0.luscher_bound)) {
      strictlyDecTs = false
    }
    const tsDiff =
      (fv.a_m_pi_inf * (mustAt(tsI3, i - 1, 'tsI3') - mustAt(tsI3, i, 'tsI3'))) /
      (4.0 * fv.a_f_pi * fv.a_f_pi)
    const rustDiff = r0.delta_m_pi_fv - r1.delta_m_pi_fv
    pairwiseTadpoleErr = Math.max(pairwiseTadpoleErr, Math.abs(tsDiff - rustDiff))
  }

  // Independent TS Cornell fit cross-check at the largest L row
  const lastRow = mustAt(fv.rows, fv.rows.length - 1, 'fvLast')
  const allShells: readonly (readonly [number, number, number])[] = [
    [1, 1, 0],
    [2, 0, 0],
    [2, 1, 1],
    [2, 2, 0],
    [3, 1, 0],
    [2, 2, 2],
    [3, 2, 1],
    [4, 0, 0],
  ]
  const halfI = Math.floor(lastRow.l / 2)
  const shells = allShells.filter((v) => v[0] <= halfI && v[1] <= halfI && v[2] <= halfI)
  const ata = new Array<number>(9).fill(0)
  const atb = new Array<number>(3).fill(0)
  for (const rv of shells) {
    const rLen = Math.hypot(rv[0], rv[1], rv[2])
    const gFcc = fccCoulombGreenTs(lastRow.l, rv)
    const vR = 0.65 + fv.sigma_a2_bare * rLen - 4.0 * PI * fv.c_luscher_exact * gFcc
    const phi: readonly [number, number, number] = [1.0, rLen, -1.0 / rLen]
    for (let i = 0; i < 3; i += 1) {
      atb[i] = mustAt(atb, i, 'atb') + mustAt(phi, i, 'phi') * vR
      for (let j = 0; j < 3; j += 1) {
        ata[i * 3 + j] =
          mustAt(ata, i * 3 + j, 'ata') + mustAt(phi, i, 'phi') * mustAt(phi, j, 'phi')
      }
    }
  }
  const tsFit = solveRealLinTs(3, ata, atb)
  const cornellErr = Math.max(
    Math.abs(mustAt(tsFit, 1, 'tsFit') - lastRow.cornell_sigma_eff),
    Math.abs(mustAt(tsFit, 2, 'tsFit') - lastRow.cornell_c_l_eff),
  )

  const maxL = lastRow.l
  const physObsTs = ((138.0 * 0.12) / CONSTANTS_REF.hbar_c_mev_fm) * maxL
  const obsOk =
    Math.abs(fv.phys_pion_l48_obstruction_m_pi_l_at_max_l - physObsTs) < 1e-6 &&
    fv.phys_pion_l48_obstruction_m_pi_l_at_max_l < 0.9 &&
    fv.delta_m_pi_strictly_decreasing === true

  recordGate(
    'F11-BN-4',
    'Tier A/B',
    `D_4 finite-volume pion tadpole/Luscher scaling (L=${expectedLs.join(',')}) & Cornell potential`,
    envOk && rowsOk && strictlyDecTs && pairwiseTadpoleErr < 1e-8 && cornellErr < 1e-8 && obsOk,
    `maxL=${maxL}(vol=${lastRow.vol_4d}, dm_pi=${lastRow.delta_m_pi_fv.toExponential(2)} <= ${lastRow.luscher_bound.toExponential(2)}, tadDiffErr=${pairwiseTadpoleErr.toExponential(1)}), Cornell(sigma=${lastRow.cornell_sigma_eff.toFixed(4)}, c_L=${lastRow.cornell_c_l_eff.toFixed(4)}, r0/a=${lastRow.cornell_r0_over_a.toFixed(3)}, err=${cornellErr.toExponential(1)}), phys_mPiL(${maxL})=${fv.phys_pion_l48_obstruction_m_pi_l_at_max_l.toFixed(3)} < 0.9 < 4`,
  )
}

// =================================================================================================
// GATE 5 (F11-BN-5): SPIN(7) CAYLEY-4-FORM & QUENCHED SU(2)_L MIRROR-GAP BETA-SCAN
// =================================================================================================

function popCount(n: number): number {
  let x = n
  let c = 0
  while (x > 0) {
    c += x & 1
    x >>>= 1
  }
  return c
}

interface Pauli4Ts {
  readonly xMask: number
  readonly zMask: number
  readonly iPow: number
}

function mulPauli4Ts(a: Pauli4Ts, b: Pauli4Ts): Pauli4Ts {
  const flips = popCount(a.zMask & b.xMask)
  return {
    xMask: a.xMask ^ b.xMask,
    zMask: a.zMask ^ b.zMask,
    iPow: (a.iPow + b.iPow + 2 * (flips & 1)) & 3,
  }
}

function majoranaPauli4Ts(idx: number): Pauli4Ts {
  const q = idx >>> 1
  if ((idx & 1) === 0) {
    return { xMask: 1 << q, zMask: (1 << q) - 1, iPow: 0 }
  }
  return { xMask: 1 << q, zMask: (1 << (q + 1)) - 1, iPow: 1 }
}

function prodMajoranas4Ts(indices: readonly number[]): Pauli4Ts {
  let cur: Pauli4Ts = { xMask: 0, zMask: 0, iPow: 0 }
  for (const idx of indices) {
    cur = mulPauli4Ts(cur, majoranaPauli4Ts(idx))
  }
  return cur
}

function lcSignTs(xs: readonly number[]): number {
  let inv = 0
  for (let i = 0; i < xs.length; i += 1) {
    for (let j = i + 1; j < xs.length; j += 1) {
      if (mustAt(xs, i, 'lc') > mustAt(xs, j, 'lc')) inv += 1
    }
  }
  return (inv & 1) === 0 ? 1 : -1
}

function verifyCayleySmg16Ts(): {
  readonly trH: number
  readonly trH2: number
  readonly gsEigenErr: number
  readonly zeroBilinears: number
  readonly maxBilinearErr: number
} {
  const fano: readonly (readonly [number, number, number])[] = [
    [1, 2, 3],
    [1, 4, 5],
    [1, 7, 6],
    [2, 4, 6],
    [2, 5, 7],
    [3, 4, 7],
    [3, 6, 5],
  ]
  const phases: readonly C64[] = [
    cNew(1, 0),
    cNew(0, 1),
    cNew(-1, 0),
    cNew(0, -1),
  ]
  const hRe = new Float64Array(256)
  const addTerm = (quad: readonly number[], coeff: number): void => {
    const p = prodMajoranas4Ts(quad)
    const ph = mustAt(phases, p.iPow & 3, 'ph')
    assert(Math.abs(ph.im) < 1e-14, 'Cayley term must be real')
    const cr = coeff * ph.re
    for (let col = 0; col < 16; col += 1) {
      const sg = (popCount(col & p.zMask) & 1) === 0 ? 1 : -1
      const row = col ^ p.xMask
      hRe[row * 16 + col] = (hRe[row * 16 + col] ?? 0) + sg * cr
    }
  }
  for (const [i, j, k] of fano) {
    const rawA = [0, i, j, k]
    const sortedA = [...rawA].sort((a, b) => a - b)
    addTerm(sortedA, -lcSignTs(rawA))
    const comp = [0, 1, 2, 3, 4, 5, 6, 7].filter((x) => !rawA.includes(x))
    addTerm(comp, -lcSignTs([...rawA, ...comp]))
  }

  let trH = 0
  let trH2 = 0
  for (let r = 0; r < 16; r += 1) {
    trH += hRe[r * 16 + r] ?? 0
    for (let c = 0; c < 16; c += 1) {
      trH2 += (hRe[r * 16 + c] ?? 0) * (hRe[c * 16 + r] ?? 0)
    }
  }

  // Exact ground state |Omega_SMG> = (|0110> - |1001>) / sqrt(2)
  const gs = new Float64Array(16)
  gs[6] = 1 / SQRT2
  gs[9] = -1 / SQRT2
  let gsEigenErr = 0
  for (let r = 0; r < 16; r += 1) {
    let acc = 0
    for (let c = 0; c < 16; c += 1) {
      acc += (hRe[r * 16 + c] ?? 0) * (gs[c] ?? 0)
    }
    gsEigenErr = Math.max(gsEigenErr, Math.abs(acc + 14.0 * (gs[r] ?? 0)))
  }

  let zeroBilinears = 0
  let maxBilinearErr = 0
  for (let a = 0; a < 8; a += 1) {
    for (let b = a + 1; b < 8; b += 1) {
      const p = prodMajoranas4Ts([a, b])
      const ph = mustAt(phases, (p.iPow + 1) & 3, 'bph')
      let cond = C0
      let tr = C0
      for (let col = 0; col < 16; col += 1) {
        const sg = (popCount(col & p.zMask) & 1) === 0 ? 1 : -1
        const row = col ^ p.xMask
        const op = cScale(ph, sg)
        cond = cAdd(cond, cScale(op, (gs[row] ?? 0) * (gs[col] ?? 0)))
        tr = cAdd(tr, cScale(op, hRe[col * 16 + row] ?? 0))
      }
      const err = Math.max(cAbs(cond), cAbs(tr))
      if (err < 1e-12) zeroBilinears += 1
      if (err > maxBilinearErr) maxBilinearErr = err
    }
  }

  return { trH, trH2, gsEigenErr, zeroBilinears, maxBilinearErr }
}

function runGate5Spin7SmgScan(rust: RustArtifact, allowSmoke: boolean): void {
  const smg = rust.part3_d4_qcd_scaling_and_spin7_smg.spin7_smg_quenched_su2_scan

  // 1) Independent TS 16x16 Cayley-4-form spectrum & 28/28 zero bilinear audit
  const tsCayley = verifyCayleySmg16Ts()
  const expectedEigs = [-14, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 2, 2, 2, 2, 2]
  let eigMaxErr = 0
  assert(smg.cayley_eigs_sorted.length === 16, 'Expected 16 Cayley eigenvalues')
  for (let i = 0; i < 16; i += 1) {
    eigMaxErr = Math.max(
      eigMaxErr,
      Math.abs(mustAt(smg.cayley_eigs_sorted, i, 'eigs') - mustAt(expectedEigs, i, 'expEigs')),
    )
  }

  const minL = allowSmoke && rust.mode === 'smoke' ? 4 : 6
  const minBetas = allowSmoke && rust.mode === 'smoke' ? 5 : 7
  const expectedVol = (smg.lattice_l * smg.lattice_l * smg.lattice_l * smg.lattice_l) / 2

  const headerOk =
    tsCayley.trH === 0 &&
    Math.abs(tsCayley.trH2 - 224.0) < 1e-12 &&
    tsCayley.gsEigenErr < 1e-13 &&
    tsCayley.zeroBilinears === 28 &&
    tsCayley.maxBilinearErr < 1e-12 &&
    eigMaxErr < 1e-11 &&
    Math.abs(smg.cayley_delta0 - 14.0) < 1e-11 &&
    smg.cayley_zero_bilinear_count === 28 &&
    smg.cayley_max_bilinear_condensate < 1e-12 &&
    smg.cayley_max_bilinear_trace < 1e-12 &&
    smg.su2_invariance_samples >= 24 &&
    smg.su2_invariance_max_ham_err < 1e-12 &&
    smg.su2_invariance_max_gs_err < 1e-12 &&
    smg.gauge_cov_err < 1e-12 &&
    smg.lattice_l >= minL &&
    smg.vol_4d === expectedVol &&
    Math.abs(smg.g_sq_critical - 14.0 / smg.c_g_coupling_coeff) < 1e-10 &&
    smg.bare_mass_positive_control_m === 0.25 &&
    smg.bare_mass_positive_control_pbp > 0.05 &&
    smg.beta_rows.length >= minBetas &&
    smg.all_gaps_positive === true &&
    smg.all_condensates_vanish === true

  let rowsOk = true
  let minGap16 = Number.POSITIVE_INFINITY
  let minPropMass = Number.POSITIVE_INFINITY
  let maxSmgPbp = 0
  for (let i = 0; i < smg.beta_rows.length; i += 1) {
    const r = mustAt(smg.beta_rows, i, 'beta_rows')
    const gSqExp = 4.0 / r.beta
    const dAnalyticExp = 14.0 - smg.c_g_coupling_coeff * gSqExp
    const ok =
      r.beta > 0 &&
      Math.abs(r.g_sq - gSqExp) < 1e-9 &&
      r.g_sq < smg.g_sq_critical &&
      r.plaq_mean > 0 &&
      r.plaq_mean <= 1.0 + 1e-9 &&
      r.delta_mirror_16 > 0 &&
      Math.abs(r.delta_mirror_analytic - dAnalyticExp) < 1e-9 &&
      r.delta_mirror_err < 1e-11 &&
      r.m_mirror_prop > 0 &&
      Math.abs(r.pbp_smg_point_exact) < 1e-12 &&
      r.max_bilinear_condensate_28 < 1e-12 &&
      r.cg_iters > 0 &&
      r.cg_rel_res < 1e-10
    rowsOk = rowsOk && ok
    if (r.delta_mirror_16 < minGap16) minGap16 = r.delta_mirror_16
    if (r.m_mirror_prop < minPropMass) minPropMass = r.m_mirror_prop
    if (Math.abs(r.pbp_smg_point_exact) > maxSmgPbp) maxSmgPbp = Math.abs(r.pbp_smg_point_exact)
    if (i > 0) {
      const prev = mustAt(smg.beta_rows, i - 1, 'beta_rows_prev')
      if (!(r.beta > prev.beta && r.delta_mirror_16 > prev.delta_mirror_16)) {
        rowsOk = false
      }
    }
  }

  recordGate(
    'F11-BN-5',
    'Tier A/B',
    `Spin(7) Cayley-4-form (28/28 zero bilinears) & quenched SU(2)_L mirror-gap beta-scan (L=${smg.lattice_l})`,
    headerOk && rowsOk,
    `Cayley(Delta0=${smg.cayley_delta0.toFixed(3)}, 28/28=0, SU2_err=${smg.su2_invariance_max_ham_err.toExponential(1)}), gauge_cov=${smg.gauge_cov_err.toExponential(1)}, beta_rows=${smg.beta_rows.length}(minGap16=${minGap16.toFixed(3)}, minPropM=${minPropMass.toFixed(3)}, max|pbp_SMG|=${maxSmgPbp.toExponential(1)} vs bare_ctrl=${smg.bare_mass_positive_control_pbp.toFixed(4)})`,
  )
}

// =================================================================================================
// GATE 6 (F11-BN-6): FAIL-CLOSED MODE, ZERO/NAN HYGIENE, PDG SYNC, LEAN 6-THEOREM & PRIVACY AUDIT
// =================================================================================================

function stripLeanComments(src: string): string {
  let out = ''
  let i = 0
  let depth = 0
  while (i < src.length) {
    const ch = src[i]
    const nxt = src[i + 1]
    if (depth === 0 && ch === '-' && nxt === '-') {
      while (i < src.length && src[i] !== '\n') i += 1
      continue
    }
    if (ch === '/' && nxt === '-') {
      depth += 1
      i += 2
      continue
    }
    if (depth > 0 && ch === '-' && nxt === '/') {
      depth -= 1
      i += 2
      continue
    }
    if (depth === 0 && ch !== undefined) {
      out += ch
    }
    i += 1
  }
  return out
}

function runGate6FailClosedAuditAndBudget(
  rust: RustArtifact,
  rawJson: string,
  allowSmoke: boolean,
): void {
  const modeOk = rust.mode === 'full' || (allowSmoke && rust.mode === 'smoke')
  const trackOk =
    rust.track === 'phase11_track_11e_baryogenesis_neutrino_smg' &&
    rust.deterministic_zero_prng === true &&
    rust.threads_used >= 1

  // Raw JSON hygiene: reject -0.0 / -0.000... and NaN / Infinity
  const noNegZero = !/-0\.0+(?:[eE][+-]?\d+)?(?=[,\s\]\}])/.test(rawJson)
  const noNonFinite = !/(?<=[:,\[\s])(?:NaN|-?Infinity)(?=[,\s\]\}])/.test(rawJson)
  const jsonHygieneOk = noNegZero && noNonFinite

  // Synchronized CODATA 2022 + PDG 2026 constants check
  const c = rust.constants_synced_pdg2026_codata2022
  const relErr = (a: number, b: number): number => Math.abs(a - b) / Math.abs(b)
  const constSyncOk =
    relErr(c.hbar_c_mev_fm, CONSTANTS_REF.hbar_c_mev_fm) < 1e-8 &&
    relErr(c.v_higgs_gev, CONSTANTS_REF.v_higgs_gev) < 1e-8 &&
    relErr(c.m_z_gev, CONSTANTS_REF.m_z_gev) < 1e-8 &&
    relErr(c.m_w_gev, CONSTANTS_REF.m_w_gev) < 1e-8 &&
    relErr(c.m_h_gev, CONSTANTS_REF.m_h_gev) < 1e-8 &&
    relErr(c.m_e_gev, CONSTANTS_REF.m_e_gev) < 1e-6 &&
    relErr(c.m_mu_gev, CONSTANTS_REF.m_mu_gev) < 1e-8 &&
    relErr(c.m_tau_gev, CONSTANTS_REF.m_tau_gev) < 1e-8 &&
    relErr(c.m_pi0_gev, CONSTANTS_REF.m_pi0_gev) < 1e-8 &&
    relErr(c.m_p_gev, CONSTANTS_REF.m_p_gev) < 1e-8 &&
    relErr(c.m_n_gev, CONSTANTS_REF.m_n_gev) < 1e-8 &&
    relErr(c.alpha_em_inv_0, CONSTANTS_REF.alpha_em_inv_0) < 1e-8 &&
    relErr(c.planck_eta_b, CONSTANTS_REF.planck_eta_b) < 1e-8 &&
    relErr(c.planck_eta_b_err, CONSTANTS_REF.planck_eta_b_err) < 1e-8 &&
    relErr(c.desi_dr2_sum_mnu_upper_ev, CONSTANTS_REF.desi_dr2_sum_mnu_upper_ev) < 1e-8

  // Honest Tier-C disclosure check
  const v = rust.epistemic_verdict
  const tierCOk =
    v.tier_a_exact.includes('Lean 4.35.0') &&
    v.tier_b_numerical.includes('PDG 2026') &&
    v.tier_c_open.includes('v_EW') &&
    v.tier_c_open.includes('L >= 48') &&
    v.tier_c_open.includes('sign-problem-free')

  // Static Lean 4.35.0 hygiene audit on Frontier11BaryogenesisNeutrinoSMG.lean
  const leanPath = resolve(THIS_DIR, '../../code/proof/Vibe/Frontier11BaryogenesisNeutrinoSMG.lean')
  const rustSrcPath = resolve(
    THIS_DIR,
    '../../code/compute/frontiers/baryo-neutrino-smg-p11-rust/src/main.rs',
  )
  const tsSelfPath = fileURLToPath(import.meta.url)

  const leanRaw = readFileSync(leanPath, 'utf8')
  const leanCode = stripLeanComments(leanRaw)
  const rustRaw = readFileSync(rustSrcPath, 'utf8')
  const tsRaw = readFileSync(tsSelfPath, 'utf8')

  const requiredHeadlines: readonly string[] = [
    'thm_f11_bn_sakharov_boltzmann_quench_positivity',
    'thm_f11_bn_local_domain_asymmetry_with_global_q0',
    'thm_f11_bn_modular_a4_seesaw_neutrino_ordering',
    'thm_f11_bn_neutrinoless_double_beta_mbb_bounds',
    'thm_f11_bn_d4_qcd_finite_volume_and_smg_gap',
    'thm_f11_bn_tier_c_flavor_higgs_and_smg_boundary',
  ]
  const allHeadlinesPresent = requiredHeadlines.every((name) =>
    new RegExp(`\\btheorem\\s+${name}\\b`).test(leanCode),
  )
  const forbiddenLeanPatterns: readonly RegExp[] = [
    new RegExp(`\\b${['sor', 'ry'].join('')}\\b`),
    new RegExp(`\\b${['axi', 'om'].join('')}\\b`),
    new RegExp(`\\b${['native_', 'decide'].join('')}\\b`),
    new RegExp(`\\b${['open\\s+', 'Classical'].join('')}\\b`),
    new RegExp(`\\b${['un', 'safe'].join('')}\\b`),
    new RegExp(`\\b${['implemented_', 'by'].join('')}\\b`),
    new RegExp(`\\b${['if_', 'pos'].join('')}\\b`),
    new RegExp(`\\b${['if_', 'neg'].join('')}\\b`),
  ]
  const leanClean = forbiddenLeanPatterns.every((pat) => !pat.test(leanCode))
  const leanHygieneOk = allHeadlinesPresent && leanClean

  // Open-source private-token & zero-PRNG hygiene audit across Lean, Rust, TS, and JSON
  const bannedPrivacyPatterns: readonly RegExp[] = [
    new RegExp(`\\b${['M', '3'].join('')}\\b`),
    new RegExp(['Mac', 'Book'].join(''), 'i'),
    new RegExp(['mac-', 'mini'].join(''), 'i'),
    new RegExp(`\\${['.', 'local'].join('')}\\b`, 'i'),
    new RegExp(['/', 'Users', '/'].join('')),
    new RegExp(['note/', 'project'].join('')),
    new RegExp(`\\b${['drop', 'let'].join('')}\\b`, 'i'),
    new RegExp(`\\b${['lap', 'top'].join('')}\\b`, 'i'),
  ]
  const bannedPrngPatterns: readonly RegExp[] = [
    new RegExp(`\\b${['xor', 'shift'].join('')}`, 'i'),
    new RegExp(`\\b${['split', 'mix'].join('')}`, 'i'),
    new RegExp(['rand', '::'].join('')),
    new RegExp(`\\b${['Std', 'Rng'].join('')}\\b`),
    new RegExp(`\\b${['Small', 'Rng'].join('')}\\b`),
  ]
  const tsNoCwd = !tsRaw.includes(['process.', 'cwd('].join(''))
  const tsNoRandom = !tsRaw.includes(['Math.', 'random'].join(''))
  const rustZeroPrngCode = bannedPrngPatterns.every((pat) => !pat.test(rustRaw))

  const allTrackTexts: readonly string[] = [leanRaw, rustRaw, tsRaw, rawJson]
  let privateLeakCount = 0
  for (const txt of allTrackTexts) {
    for (const pat of bannedPrivacyPatterns) {
      if (pat.test(txt)) {
        privateLeakCount += 1
      }
    }
  }
  const openSourceHygieneOk =
    privateLeakCount === 0 && tsNoCwd && tsNoRandom && rustZeroPrngCode

  const elapsedMs = performance.now() - START_MS
  const rssMb = process.memoryUsage().rss / (1024 * 1024)
  const budgetOk = elapsedMs < 5000 && rssMb < 128

  recordGate(
    'F11-BN-6',
    'Budget/Audit',
    `Fail-closed mode (${rust.mode}), JSON/PDG2026 sync, Lean 6-theorem & open-source/zero-PRNG audit`,
    modeOk &&
      trackOk &&
      jsonHygieneOk &&
      constSyncOk &&
      tierCOk &&
      leanHygieneOk &&
      openSourceHygieneOk &&
      budgetOk,
    `mode=${rust.mode}, jsonClean=${jsonHygieneOk}, pdg2026=${constSyncOk}, lean6=${allHeadlinesPresent}(clean=${leanClean}), privateLeaks=${privateLeakCount}, zeroPrng=${rustZeroPrngCode}, tierC=${tierCOk}, elapsed=${elapsedMs.toFixed(1)} ms (< 5000 ms), rss=${rssMb.toFixed(1)} MB (< 128 MB)`,
  )
}

function main(): void {
  const cli = parseCli()

  // Fail-closed load of Rust JSON artifact (missing file throws immediately)
  const raw = readFileSync(cli.rustJsonPath, 'utf8')
  const rust = JSON.parse(raw) as RustArtifact

  runGate1BaryogenesisAndDomain(rust, cli.allowSmoke)
  runGate2ModularA4Neutrinos(rust)
  runGate3MbbBoundsAndReach(rust)
  runGate4D4FiniteVolumeAndCornell(rust, cli.allowSmoke)
  runGate5Spin7SmgScan(rust, cli.allowSmoke)
  runGate6FailClosedAuditAndBudget(rust, raw, cli.allowSmoke)

  const elapsedMs = performance.now() - START_MS
  const p1 = rust.part1_boltzmann_baryogenesis_and_domain_witness
  const p2 = rust.part2_modular_a4_neutrinos_and_mbb
  const fv = rust.part3_d4_qcd_scaling_and_spin7_smg.d4_finite_volume_scaling
  const smg = rust.part3_d4_qcd_scaling_and_spin7_smg.spin7_smg_quenched_su2_scan

  console.log('\n=================================================================================')
  console.log(
    `ALL ${GATES.length}/${GATES.length} PHASE 11 TRACK 11E (WP-2, WP-5, WP-6, F-4) GATES PASSED (${elapsedMs.toFixed(1)} ms)`,
  )
  console.log(
    `Part 1 Baryogenesis: 1A eta_B=${p1.channel_1a_one_flavor.eta_b_thermal_init.toExponential(3)} (${p1.channel_1a_one_flavor.planck_sigma_pull.toFixed(3)}s), 1B eta_B=${p1.channel_1b_two_flavor_pure_pmns.eta_b_thermal_init.toExponential(3)}, 3-controls max=${p1.sakharov_negative_controls.max_abs_three_controls.toExponential(1)}, Q=0 64-site minQ+=${p1.global_q0_unitary_two_domain_witness.chain_min_q_plus_t1_to_t24.toFixed(3)}`,
  )
  console.log(
    `Part 2 Modular A_4 Neutrinos: NO sum=${p2.normal_ordering_fit.sum_m_nu_ev.toFixed(4)} eV (m_bb=${(p2.normal_ordering_fit.m_bb_model_ev * 1e3).toFixed(2)} meV), IO sum=${p2.inverted_ordering_fit.sum_m_nu_ev.toFixed(4)} eV (> DESI 0.072 eV, floor m_bb=${(p2.ordering_and_0nubb_summary.io_mbb_floor_all_m3_ev * 1e3).toFixed(2)} meV)`,
  )
  console.log(
    `Part 3 D_4 Scaling & Spin(7) SMG: FV L=${fv.rows.map((r) => r.l).join(',')} (strictly_dec=${fv.delta_m_pi_strictly_decreasing}), SMG L=${smg.lattice_l} (${smg.beta_rows.length} betas, Delta0=${smg.cayley_delta0.toFixed(1)}, 28/28=0, all_gaps_pos=${smg.all_gaps_positive}, all_pbp_zero=${smg.all_condensates_vanish})`,
  )
  console.log('=================================================================================')
}

main()

export {}
