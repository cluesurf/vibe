// Independent verifier for 4D D_4 Yang-Mills window compression, continuous-BZ uniform-in-volume
// curved-background A_bg != 0 Balaban coercivity, exact all-orders unitary-isometry Duhamel
// F_1-absorption beta_UV compression, and live L = 4, 6, 8 Wilson-flow step-scaling.
//
// Usage:
//   npx tsx --no-warnings=ExperimentalWarning test/verify/ym-window-compression-and-curved-abg-balaban.ts
//   npx tsx --no-warnings=ExperimentalWarning test/verify/ym-window-compression-and-curved-abg-balaban.ts --allow-smoke

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  IV_ZERO,
  V217_SU2_BETA_C_B17,
  V217_SU2_BETA_UV_10PCT,
  V217_SU2_BETA_UV_1PCT,
  V217_SU2_KP_BETA_C,
  V217_SU3_BETA_C_B17,
  V217_SU3_BETA_UV_10PCT,
  V217_SU3_BETA_UV_1PCT,
  V217_SU3_KP_BETA_C,
  SplitMix64,
  auditDuhamelF1Samples,
  buildD4CubicTorus,
  certifyCharacterExpansionKpSharpIv,
  certifyDiscreteD4FeynmanBzIv,
  certifyS3FourthMomentIv,
  certifyS3K3SharpSupIv,
  collatzWielandt2x2Iv,
  computeTwoLoopStepScalingFormula,
  evaluateCurvedAbgUniformIv,
  evaluateDuhamelBalabanUvIv,
  evaluateSu2SimZL4Iv,
  expIvNonneg,
  herm12CholeskyPdIv,
  ivNew,
  ivPoint,
  meanPlaqSu2,
  phi1BhatiaDavisL4OnZIv,
  quatNormSq,
  quatRandomHaar,
  runWilsonFlowRk3ParityCheck,
  wilsonFlowRk3StepSu2,
} from '../../code/physics/ym-window-compression-and-curved-abg-balaban'
import {
  assertMutantRejected,
  assertNumericMutantRejected,
  runMutantSuite,
  type MutantCase,
} from '../../code/verify/mutant'
import { isCuratedRustCargoToml } from '../../code/verify/rust-deps'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT = path.resolve(__dirname, '../..')

const ALLOW_SMOKE = process.argv.includes('--allow-smoke')
const RUST_DIR = path.join(ROOT, 'code/compute/physics/ym-window-curved-abg-rust')
const JSON_PATH = path.join(RUST_DIR, ALLOW_SMOKE ? 'results-smoke.json' : 'results-full.json')
const LEAN_PATH = path.join(ROOT, 'code/proof/Vibe/YMWindowCompressionAndCurvedABgBalaban.lean')
const RUST_SRC_PATH = path.join(RUST_DIR, 'src/main.rs')
const RUST_SU3_IV_PATH = path.join(RUST_DIR, 'src/su3_iv.rs')
const TS_ENGINE_PATH = path.join(ROOT, 'code/physics/ym-window-compression-and-curved-abg-balaban.ts')
const SMOKE_JSON_PATH = path.join(RUST_DIR, 'results-smoke.json')
const FULL_JSON_PATH = path.join(RUST_DIR, 'results-full.json')
const CARGO_PATH = path.join(RUST_DIR, 'Cargo.toml')
const NOTE_PATH = path.join(ROOT, 'note/ym-window-compression-and-curved-abg-balaban.md')

let passedChecks = 0
function check(label: string, cond: boolean, detail?: string): void {
  if (!cond) {
    throw new Error(`FAIL [${label}]${detail ? `: ${detail}` : ''}`)
  }
  passedChecks++
}

function assertClose(label: string, actual: number, expected: number, tol = 1e-9): void {
  const err = Math.abs(actual - expected)
  if (!Number.isFinite(actual) || !Number.isFinite(expected) || err > tol) {
    throw new Error(
      `PARITY FAIL [${label}]: actual=${actual} expected=${expected} |diff|=${err.toExponential(3)} > tol=${tol.toExponential(3)}`,
    )
  }
  passedChecks++
}

interface RustSu2Ml {
  beta: number
  alpha13_7_upper: number
  m00_b17: number
  m01_b17: number
  m10_s13: number
  m11_s13: number
  rho_b17_s13_hi: number
  w_b17_s13_u: number
  b17_s13_certified: boolean
  mass_gap_b17_s13_lower: number
}

interface RustSu3Ml {
  beta: number
  c_upper: number
  c_b17_hub_upper: number
  c_s13_hub_upper: number
  m00_b17: number
  m01_b17: number
  m10_s13: number
  m11_s13: number
  rho_b17_s13_hi: number
  w_b17_s13_u: number
  b17_s13_certified: boolean
  mass_gap_b17_s13_lower: number
  all_pure_interval_anchors_ok: boolean
}

interface RustBzCert {
  bz_domain: string
  gauge_fixing: string
  ir_regulator: string
  certified: boolean
  b4_symmetry_order: number
  gamma_blocking: number
  alpha_feyn: number
  c_inf_zero_iv: number
  boxes_visited: number
  ir_boxes_certified: number
  cholesky_passed: number
  min_iv_pivot_lo: number
  discrete_volumes_checked: Array<{ l: number; min_iv_pivot_lo: number }>
}

interface RustCurvedPt {
  n_colors: number
  delta_bg: number
  eta_link_ub: number
  delta_w_ub: number
  delta_f_ub: number
  g_min_lo: number
  c_cov_linear: number
  c_inf_curved_exact_lo: number
  c_inf_curved_weyl_lo: number
  certified_positive: boolean
}

interface RustLiveL4 {
  operator_kind: string
  n_colors: number
  lattice_l: number
  n_sites: number
  n_links: number
  dim_hessian: number
  delta_bg_target: number
  max_link_norm_k: number
  max_plaq_f_norm: number
  hessian_fd_rel_err: number
  sym_rel_err: number
  lanczos_steps: number
  ritz_res: number
  uniform_floor_lo: number
  live_min_eig_est: number
  live_exceeds_uniform_floor: boolean
}

interface RustDuhamelSample {
  delta: number
  exact_action: number
  two_factor_lhs: number
  two_factor_rhs: number
  three_factor_lhs: number
  three_factor_rhs: number
  bound_holds: boolean
}

interface RustUvPoint {
  label: string
  n_colors: number
  lam_floor: number
  delta_star: number
  curv_f1_lo: number
  c0_quad: number
  c0_nl_lo: number
  coercivity_ratio_lo: number
  c_inf_all_scale_lo: number
  curv_factor_lo: number
  beta_uv: number
  lf_peierls_rate_lo: number
  compression_vs_v217: number
}

interface RustFlowPoint {
  lattice_l: number
  n_sites: number
  n_tris: number
  beta: number
  plaq_mean: number
  plaq_err: number
  hot_cold_sigma: number
  tau_int_plaq: number
  n_flow_meas: number
  tau_int_phi: number
  flow_monotone_violations: number
  c_ref: number
  t0: number
  t0_err: number
  sqrt_t0: number
  t2e_max: number
  t_step_scale: number
  phi_gf: number
  phi_gf_err: number
}

interface RustOutput {
  schema: string
  mode: string
  pure_interval_parts_1_and_2: boolean
  deterministic_splitmix64_mc_and_rk3_flow_part_3: boolean
  zero_unsafe_code: boolean
  zero_hashmap: boolean
  elapsed_sec: number
  epistemic_boundaries: {
    kp_character_expansion_strictly_past_v217: boolean
    su2_strong_coupling_strictly_past_0336: boolean
    su3_strong_coupling_strictly_past_0632: boolean
    curved_abg_nonzero_continuous_bz_uniform_in_volume_certified: boolean
    live_l4_curved_abg_crosscheck_passed: boolean
    duhamel_beta_uv_su2_below_1000_and_su3_below_2000: boolean
    live_l6_l8_wilson_flow_step_scaling_monotone: boolean
    all_scale_nonabelian_curved_rg_iteration_proved: boolean
    intermediate_crossover_unconditionally_bridged: boolean
    continuum_4d_ym_mass_gap_proved: boolean
  }
  v217_baselines: {
    su2_kp_beta_c: number
    su3_kp_beta_c: number
    su2_beta_c_b17: number
    su3_beta_c_b17: number
    su2_beta_uv_10pct: number
    su2_beta_uv_1pct: number
    su3_beta_uv_10pct: number
    su3_beta_uv_1pct: number
  }
  part1_strong_coupling_push: {
    character_expansion_kp: {
      mu_d4_haar: [number, number]
      mu_d4_all: [number, number]
      ln_mu_d4_all: [number, number]
      n_haar_4_exact: number
      n_haar_5_exact: number
      su2_kp_beta_c: number
      su2_kp_beta_fail: number
      su2_kp_a_opt: number
      su2_kp_l8_at_c: [number, number]
      su2_kp_u_fund_at_c: [number, number]
      su2_kp_lhs_at_c: number
      su2_kp_lhs_at_fail: number
      su2_char_barrier_beta: number
      su3_kp_beta_c: number
      su3_kp_beta_fail: number
      su3_kp_a_opt: number
      su3_kp_l8_at_c: [number, number]
      su3_kp_u_fund_at_c: [number, number]
      su3_kp_lhs_at_c: number
      su3_kp_lhs_at_fail: number
    }
    su2_multilink_simz_l4: {
      s3_m4_ub_hi: number
      s3_gap_bins: number
      s3_mu_floor: number
      s3_min_iv_pivot_lo: number
      k3_r_max: number
      k3_subdivisions: number
      k3_sup_hi: number
      a13_bins: number
      b17_s13_certified_beta: number
      b17_s13_first_fail_beta: number
      b17_s13_first_fail_rho_hi: number
      b17_s13_best: RustSu2Ml
      b17_s13_fail: RustSu2Ml
      ladder: RustSu2Ml[]
    }
    su3_multilink_simz: {
      su3_proj_det1_interval_ub: number
      su3_proj_det1_boxes: number
      beta_top_anchor: number
      mu_floor_spoke: number
      mu_floor_b17_hub: number
      mu_floor_s13_hub: number
      spoke_boxes: number
      b17_hub_boxes: number
      s13_hub_boxes: number
      total_cholesky_calls_passed: number
      global_min_iv_pivot_lo: number
      b17_s13_certified_beta: number
      b17_s13_first_fail_beta: number
      b17_s13_first_fail_rho_hi: number
      b17_s13_best: RustSu3Ml
      b17_s13_fail: RustSu3Ml
      ladder: RustSu3Ml[]
    }
  }
  part2_curved_abg_balaban_and_duhamel_uv: {
    continuous_bz_feynman_g8: RustBzCert
    continuous_bz_feynman_g16: RustBzCert
    curved_abg_uniform_su2_sweep: RustCurvedPt[]
    curved_abg_uniform_su3_sweep: RustCurvedPt[]
    live_l4_flat_su2: RustLiveL4
    live_l4_flat_su3: RustLiveL4
    live_l4_curved_abg_su2: RustLiveL4
    live_l4_curved_abg_su3: RustLiveL4
    live_l4_qbox_companion_su2_flat: RustLiveL4
    live_l4_qbox_companion_su2_curved: RustLiveL4
    duhamel_f1_su2_samples: RustDuhamelSample[]
    duhamel_f1_su3_samples: RustDuhamelSample[]
    su2_uv_bz200_10pct: RustUvPoint
    su2_uv_bz200_1pct: RustUvPoint
    su3_uv_bz200_10pct: RustUvPoint
    su3_uv_bz200_1pct: RustUvPoint
    su2_uv_feyn8_10pct: RustUvPoint
    su2_uv_feyn8_1pct: RustUvPoint
    su3_uv_feyn8_10pct: RustUvPoint
    su3_uv_feyn8_1pct: RustUvPoint
    su2_uv_feyn16_10pct: RustUvPoint
    su2_uv_feyn16_1pct: RustUvPoint
    su3_uv_feyn16_10pct: RustUvPoint
    su3_uv_feyn16_1pct: RustUvPoint
  }
  part3_wilson_flow_step_scaling: {
    torus_family: string
    flow_time_continuum_scale_factor: number
    flow_dt: number
    flow_steps: number
    c_ref: number
    c_l_step_ratio: number
    total_flow_monotone_violations: number
    max_hot_cold_sigma: number
    wilson_flow_rk3_parity_check: {
      lattice_l: number
      dt: number
      steps: number
      e_trace: number[]
      link0_after: number[]
    }
    scaling_points: RustFlowPoint[]
    two_loop_step_scaling: {
      n_colors: number
      b0_exact: number
      b1_exact: number
      beta_fine_l8: number
      phi_target_l8: number
      phi_target_l8_err: number
      beta_coarse_l4_matched: number
      beta_coarse_l4_matched_err: number
      delta_beta_live_l4_from_l8: number
      delta_beta_live_l4_from_l8_err: number
      delta_beta_1loop_d4: number
      delta_beta_2loop_d4: number
      sign_matches_asymptotic_freedom: boolean
      step_scaling_order_of_magnitude_ratio: number
    }
    compressed_open_windows: Record<string, [number, number]>
  }
}

async function main(): Promise<void> {
  const t0 = performance.now()
  const raw = fs.readFileSync(JSON_PATH, 'utf8')
  const data = JSON.parse(raw) as RustOutput

  // ===============================================================================================
  // GATE 1: SCHEMA, DETERMINISM, EPISTEMIC HONESTY & STATIC LEAN/RUST HYGIENE
  // ===============================================================================================
  check('schema.exact', data.schema === 'vibe.ym_window_compression_and_curved_abg_balaban.v1')
  check('mode.matches_flag', data.mode === (ALLOW_SMOKE ? 'smoke' : 'full'))
  check('flags.pure_iv_and_safe', data.pure_interval_parts_1_and_2 && data.zero_unsafe_code && data.zero_hashmap)
  check('tier_c.curved_rg_iteration_open', data.epistemic_boundaries.all_scale_nonabelian_curved_rg_iteration_proved === false)
  check('tier_c.crossover_open', data.epistemic_boundaries.intermediate_crossover_unconditionally_bridged === false)
  check('tier_c.clay_millennium_open', data.epistemic_boundaries.continuum_4d_ym_mass_gap_proved === false)
  check('tier_a.kp_past_v217', data.epistemic_boundaries.kp_character_expansion_strictly_past_v217 === true)
  check('tier_a.su2_past_0336', data.epistemic_boundaries.su2_strong_coupling_strictly_past_0336 === true)
  if (!ALLOW_SMOKE) {
    check('tier_a.su3_past_0632', data.epistemic_boundaries.su3_strong_coupling_strictly_past_0632 === true)
  }
  check('tier_a.curved_bz_certified', data.epistemic_boundaries.curved_abg_nonzero_continuous_bz_uniform_in_volume_certified === true)
  check('tier_a.live_l4_passed', data.epistemic_boundaries.live_l4_curved_abg_crosscheck_passed === true)
  check('tier_a.duhamel_uv_compressed', data.epistemic_boundaries.duhamel_beta_uv_su2_below_1000_and_su3_below_2000 === true)
  check('tier_b.wilson_flow_monotone', data.epistemic_boundaries.live_l6_l8_wilson_flow_step_scaling_monotone === true)

  const rustSrc = fs.readFileSync(RUST_SRC_PATH, 'utf8')
  const rustSu3IvSrc = fs.readFileSync(RUST_SU3_IV_PATH, 'utf8')
  const tsEngineSrc = fs.readFileSync(TS_ENGINE_PATH, 'utf8')
  const cargoSrc = fs.readFileSync(CARGO_PATH, 'utf8')
  const leanSrc = fs.readFileSync(LEAN_PATH, 'utf8')
  check('rust.forbid_unsafe', rustSrc.includes('#![forbid(unsafe_code)]'))
  check('rust.deny_warnings', rustSrc.includes('#![deny(warnings)]'))
  const rustCodeOnly = rustSrc
    .split('\n')
    .filter((l) => !l.trim().startsWith('//'))
    .join('\n')
  check('rust.no_hashmap', !/\bHashMap\b|\bHashSet\b/.test(rustCodeOnly))
  const curatedCargo = isCuratedRustCargoToml(cargoSrc)
  check(
    'rust.curated_deps',
    curatedCargo.ok,
    curatedCargo.disallowed.length > 0
      ? `disallowed=${curatedCargo.disallowed.join(',')}`
      : `editionOk=${curatedCargo.editionOk}`,
  )
  check('lean.module_line1', leanSrc.startsWith('module\n'))
  check(
    'lean.no_sorry_axiom_lemma_unsafe',
    !/\bsorry\b|\badmit\b|\baxiom\b|\bopaque\b|\bnative_decide\b|\bopen Classical\b|\blemma\b|\bunsafe\b|\bimplemented_by\b/.test(
      leanSrc,
    ),
  )
  check('lean.no_blanket_mathlib', !/^\s*(public\s+)?import Mathlib\s*$/m.test(leanSrc))
  const leanLines = leanSrc.split('\n')
  const docCloseIdx = leanLines.findIndex((l) => l.trim() === '-/')
  check('lean.doc_close_under_58', docCloseIdx > 0 && docCloseIdx + 1 < 58, `doc closes at line ${docCloseIdx + 1}`)
  check('lean.has_scope_and_does_not_prove', leanSrc.includes('Scope:') && leanSrc.includes('Does not prove:'))
  const thmMatches = leanSrc.match(/^theorem thm_ymwc_/gm) ?? []
  check('lean.five_headline_theorems', thmMatches.length === 5, `found ${thmMatches.length}`)
  const privateRe = /\/Users\/|\.worktree\/|note\/project\/|mac-mini|MacBook/
  check('hygiene.no_private_literals_code', !privateRe.test(leanSrc + rustSrc + rustSu3IvSrc + tsEngineSrc))
  check('hygiene.no_private_literals_json', !privateRe.test(raw))
  if (fs.existsSync(SMOKE_JSON_PATH)) {
    check('hygiene.no_private_literals_smoke', !privateRe.test(fs.readFileSync(SMOKE_JSON_PATH, 'utf8')))
  }
  if (fs.existsSync(FULL_JSON_PATH)) {
    check('hygiene.no_private_literals_full', !privateRe.test(fs.readFileSync(FULL_JSON_PATH, 'utf8')))
  }

  // ===============================================================================================
  // GATE 2: PART 1 — CHARACTER-EXPANSION KP + S^3 4TH MOMENT + SIMULTANEOUS-Z SU(2)/SU(3) PARITY
  // ===============================================================================================
  const rKp = data.part1_strong_coupling_push.character_expansion_kp
  const tsKp = certifyCharacterExpansionKpSharpIv(ALLOW_SMOKE)
  assertClose('p1.kp.mu_haar_lo', tsKp.muD4Haar.lo, rKp.mu_d4_haar[0], 1e-9)
  assertClose('p1.kp.mu_haar_hi', tsKp.muD4Haar.hi, rKp.mu_d4_haar[1], 1e-9)
  assertClose('p1.kp.mu_all_lo', tsKp.muD4All.lo, rKp.mu_d4_all[0], 1e-9)
  assertClose('p1.kp.ln_mu_all_hi', tsKp.lnMuD4All.hi, rKp.ln_mu_d4_all[1], 1e-9)
  check('p1.kp.n_haar_exact', rKp.n_haar_4_exact === 3 && rKp.n_haar_5_exact === 0)
  assertClose('p1.kp.su2_c', tsKp.su2KpBetaC, rKp.su2_kp_beta_c, 1e-9)
  assertClose('p1.kp.su2_fail', tsKp.su2KpBetaFail, rKp.su2_kp_beta_fail, 1e-9)
  assertClose('p1.kp.su3_c', tsKp.su3KpBetaC, rKp.su3_kp_beta_c, 1e-9)
  assertClose('p1.kp.su3_fail', tsKp.su3KpBetaFail, rKp.su3_kp_beta_fail, 1e-9)
  assertClose('p1.kp.su2_lhs_c', tsKp.su2KpLhsAtC, rKp.su2_kp_lhs_at_c, 1e-9)
  assertClose('p1.kp.su3_lhs_c', tsKp.su3KpLhsAtC, rKp.su3_kp_lhs_at_c, 1e-9)
  assertClose('p1.kp.barrier', tsKp.su2CharBarrierBeta, rKp.su2_char_barrier_beta, 1e-9)
  check('p1.kp.beats_v217', rKp.su2_kp_beta_c > V217_SU2_KP_BETA_C && rKp.su3_kp_beta_c > V217_SU3_KP_BETA_C)
  check('p1.kp.dual_fail_gt_a', rKp.su2_kp_lhs_at_c < rKp.su2_kp_a_opt && rKp.su2_kp_lhs_at_fail >= rKp.su2_kp_a_opt)
  check('p1.kp.su3_dual_fail_gt_a', rKp.su3_kp_lhs_at_c < rKp.su3_kp_a_opt && rKp.su3_kp_lhs_at_fail >= rKp.su3_kp_a_opt)

  const rSu2 = data.part1_strong_coupling_push.su2_multilink_simz_l4
  const tsM4 = certifyS3FourthMomentIv(2.0, ALLOW_SMOKE ? 2048 : 4096)
  check('p1.su2.m4_ok', tsM4.ok && tsM4.maxM4Hi < 0.126)
  assertClose('p1.su2.m4_ub', tsM4.maxM4Hi, rSu2.s3_m4_ub_hi, 1e-9)
  const tsK3 = certifyS3K3SharpSupIv(rSu2.k3_r_max, rSu2.k3_subdivisions)
  check('p1.su2.k3_ok', tsK3.certified)
  assertClose('p1.su2.k3_sup', tsK3.k3SupHi, rSu2.k3_sup_hi, 1e-9)
  const tsSu2Pass = evaluateSu2SimZL4Iv(
    rSu2.b17_s13_certified_beta,
    rSu2.s3_mu_floor,
    tsK3.k3SupHi,
    tsM4.maxM4Hi,
    rSu2.a13_bins,
  )
  const tsSu2Fail = evaluateSu2SimZL4Iv(
    rSu2.b17_s13_first_fail_beta,
    rSu2.s3_mu_floor,
    tsK3.k3SupHi,
    tsM4.maxM4Hi,
    rSu2.a13_bins,
  )
  check('p1.su2.beats_0336', rSu2.b17_s13_certified_beta > V217_SU2_BETA_C_B17)
  check('p1.su2.pass_contracts', tsSu2Pass.b17S13Certified && tsSu2Pass.rhoB17S13Hi < 1)
  check('p1.su2.fail_exceeds_1', !tsSu2Fail.b17S13Certified && tsSu2Fail.rhoB17S13Hi >= 1)
  assertClose('p1.su2.pass.rho', tsSu2Pass.rhoB17S13Hi, rSu2.b17_s13_best.rho_b17_s13_hi, 1e-9)
  assertClose('p1.su2.pass.a13', tsSu2Pass.alpha13_7Upper, rSu2.b17_s13_best.alpha13_7_upper, 1e-9)
  assertClose('p1.su2.pass.m00', tsSu2Pass.m00B17, rSu2.b17_s13_best.m00_b17, 1e-9)
  assertClose('p1.su2.pass.m11', tsSu2Pass.m11S13, rSu2.b17_s13_best.m11_s13, 1e-9)
  assertClose('p1.su2.fail.rho', tsSu2Fail.rhoB17S13Hi, rSu2.b17_s13_fail.rho_b17_s13_hi, 1e-9)

  const rSu3 = data.part1_strong_coupling_push.su3_multilink_simz
  check('p1.su3.anchor_piv_pos', rSu3.global_min_iv_pivot_lo > 0 && rSu3.total_cholesky_calls_passed > 1000)
  check('p1.su3.best_anchors_ok', rSu3.b17_s13_best.all_pure_interval_anchors_ok)
  const cwSu3Best = collatzWielandt2x2Iv(
    ivPoint(rSu3.b17_s13_best.m00_b17),
    ivPoint(rSu3.b17_s13_best.m01_b17),
    ivPoint(rSu3.b17_s13_best.m10_s13),
    ivPoint(rSu3.b17_s13_best.m11_s13),
  )
  const cwSu3Fail = collatzWielandt2x2Iv(
    ivPoint(rSu3.b17_s13_fail.m00_b17),
    ivPoint(rSu3.b17_s13_fail.m01_b17),
    ivPoint(rSu3.b17_s13_fail.m10_s13),
    ivPoint(rSu3.b17_s13_fail.m11_s13),
  )
  assertClose('p1.su3.best.cw_rho', cwSu3Best.rho.hi, rSu3.b17_s13_best.rho_b17_s13_hi, 1e-9)
  assertClose('p1.su3.fail.cw_rho', cwSu3Fail.rho.hi, rSu3.b17_s13_fail.rho_b17_s13_hi, 1e-9)
  check('p1.su3.best_contracts', cwSu3Best.rho.hi < 1 && rSu3.b17_s13_best.b17_s13_certified)
  check('p1.su3.fail_exceeds_1', cwSu3Fail.rho.hi >= 1 && !rSu3.b17_s13_fail.b17_s13_certified)
  if (!ALLOW_SMOKE) {
    check('p1.su3.beats_0632', rSu3.b17_s13_certified_beta > V217_SU3_BETA_C_B17)
    assertClose('p1.su3.dual_step', rSu3.b17_s13_first_fail_beta - rSu3.b17_s13_certified_beta, 0.001, 1e-9)
  }

  // ===============================================================================================
  // GATE 3: PART 2 — CONTINUOUS-BZ LOCAL FEYNMAN, CURVED A_bg != 0, DUHAMEL F_1-ABSORPTION PARITY
  // ===============================================================================================
  const p2 = data.part2_curved_abg_balaban_and_duhamel_uv
  for (const [tag, bz] of [
    ['g8', p2.continuous_bz_feynman_g8],
    ['g16', p2.continuous_bz_feynman_g16],
  ] as const) {
    check(`p2.bz.${tag}.certified`, bz.certified && bz.min_iv_pivot_lo > 0 && bz.b4_symmetry_order === 384)
    check(`p2.bz.${tag}.gauge_local`, bz.gauge_fixing === 'local_feynman_d0_d0star')
    check(`p2.bz.${tag}.ir_regulator`, bz.ir_regulator === 'local_covariant_2step_heat_kernel_s4')
    for (const lCheck of [4, 8]) {
      const tsDisc = certifyDiscreteD4FeynmanBzIv(lCheck, bz.gamma_blocking, bz.alpha_feyn, bz.c_inf_zero_iv)
      const rDisc = bz.discrete_volumes_checked.find((d) => d.l === lCheck)
      check(`p2.bz.${tag}.disc_l${lCheck}_ok`, tsDisc.certified && rDisc !== undefined)
      assertClose(`p2.bz.${tag}.disc_l${lCheck}_piv`, tsDisc.minIvPivotLo, rDisc!.min_iv_pivot_lo, 1e-9)
    }
  }

  for (const rPt of p2.curved_abg_uniform_su2_sweep) {
    const tsPt = evaluateCurvedAbgUniformIv(
      2,
      p2.continuous_bz_feynman_g8.c_inf_zero_iv,
      p2.continuous_bz_feynman_g8.gamma_blocking,
      p2.continuous_bz_feynman_g8.alpha_feyn,
      rPt.delta_bg,
    )
    if (rPt.delta_bg === 0) {
      check('p2.curved.su2.d0_exact_zero', rPt.eta_link_ub === 0 && rPt.delta_w_ub === 0 && rPt.delta_f_ub === 0)
    }
    assertClose(`p2.curved.su2.d${rPt.delta_bg}.exact`, tsPt.cInfCurvedExactLo, rPt.c_inf_curved_exact_lo, 1e-9)
    assertClose(`p2.curved.su2.d${rPt.delta_bg}.weyl`, tsPt.cInfCurvedWeylLo, rPt.c_inf_curved_weyl_lo, 1e-9)
    assertClose(`p2.curved.su2.d${rPt.delta_bg}.ccov`, tsPt.cCovLinear, rPt.c_cov_linear, 1e-9)
    check(`p2.curved.su2.d${rPt.delta_bg}.weyl_le_exact`, tsPt.cInfCurvedWeylLo <= tsPt.cInfCurvedExactLo + 1e-12)
  }
  for (const rPt of p2.curved_abg_uniform_su3_sweep) {
    const tsPt = evaluateCurvedAbgUniformIv(
      3,
      p2.continuous_bz_feynman_g8.c_inf_zero_iv,
      p2.continuous_bz_feynman_g8.gamma_blocking,
      p2.continuous_bz_feynman_g8.alpha_feyn,
      rPt.delta_bg,
    )
    if (rPt.delta_bg === 0) {
      check('p2.curved.su3.d0_exact_zero', rPt.eta_link_ub === 0 && rPt.delta_w_ub === 0 && rPt.delta_f_ub === 0)
    }
    assertClose(`p2.curved.su3.d${rPt.delta_bg}.exact`, tsPt.cInfCurvedExactLo, rPt.c_inf_curved_exact_lo, 1e-9)
    assertClose(`p2.curved.su3.d${rPt.delta_bg}.weyl`, tsPt.cInfCurvedWeylLo, rPt.c_inf_curved_weyl_lo, 1e-9)
  }
  for (const [tag, x, expDim] of [
    ['flat_su2', p2.live_l4_flat_su2, 4608],
    ['flat_su3', p2.live_l4_flat_su3, 12288],
    ['curved_su2', p2.live_l4_curved_abg_su2, 4608],
    ['curved_su3', p2.live_l4_curved_abg_su3, 12288],
  ] as const) {
    check(
      `p2.live_l4.${tag}`,
      x.operator_kind === 'unified_local_covariant_s4_feynman' &&
        x.live_exceeds_uniform_floor &&
        x.hessian_fd_rel_err < 1e-7 &&
        x.sym_rel_err < 1e-12 &&
        x.ritz_res < 1e-6 &&
        x.dim_hessian === expDim,
    )
  }
  assertClose('p2.live_l4.flat_su2_exact_bz', p2.live_l4_flat_su2.live_min_eig_est, 2.74856717, 1e-6)
  assertClose('p2.live_l4.flat_su3_exact_bz', p2.live_l4_flat_su3.live_min_eig_est, 2.74856717, 1e-6)
  check(
    'p2.live_l4.qbox_flat_companion',
    p2.live_l4_qbox_companion_su2_flat.operator_kind === 'companion_qbox_8site_coarse_block' &&
      p2.live_l4_qbox_companion_su2_flat.ritz_res < 1e-6 &&
      p2.live_l4_qbox_companion_su2_flat.live_min_eig_est > 2.0,
  )
  check(
    'p2.live_l4.qbox_curved_companion',
    p2.live_l4_qbox_companion_su2_curved.operator_kind === 'companion_qbox_8site_coarse_block' &&
      p2.live_l4_qbox_companion_su2_curved.ritz_res < 1e-6 &&
      p2.live_l4_qbox_companion_su2_curved.live_min_eig_est > 2.0,
  )

  const tsDuh2 = auditDuhamelF1Samples(2)
  const tsDuh3 = auditDuhamelF1Samples(3)
  for (let i = 0; i < tsDuh2.length; i++) {
    assertClose(`p2.duhamel.su2.${i}.lhs2`, tsDuh2[i]!.twoFactorLhs, p2.duhamel_f1_su2_samples[i]!.two_factor_lhs, 1e-12)
    assertClose(`p2.duhamel.su2.${i}.rhs2`, tsDuh2[i]!.twoFactorRhs, p2.duhamel_f1_su2_samples[i]!.two_factor_rhs, 1e-12)
    assertClose(`p2.duhamel.su2.${i}.lhs3`, tsDuh2[i]!.threeFactorLhs, p2.duhamel_f1_su2_samples[i]!.three_factor_lhs, 1e-12)
    assertClose(`p2.duhamel.su2.${i}.rhs3`, tsDuh2[i]!.threeFactorRhs, p2.duhamel_f1_su2_samples[i]!.three_factor_rhs, 1e-12)
    check(`p2.duhamel.su2.${i}.holds`, tsDuh2[i]!.boundHolds)
    assertClose(`p2.duhamel.su3.${i}.lhs2`, tsDuh3[i]!.twoFactorLhs, p2.duhamel_f1_su3_samples[i]!.two_factor_lhs, 1e-12)
    assertClose(`p2.duhamel.su3.${i}.rhs2`, tsDuh3[i]!.twoFactorRhs, p2.duhamel_f1_su3_samples[i]!.two_factor_rhs, 1e-12)
    assertClose(`p2.duhamel.su3.${i}.lhs3`, tsDuh3[i]!.threeFactorLhs, p2.duhamel_f1_su3_samples[i]!.three_factor_lhs, 1e-12)
    assertClose(`p2.duhamel.su3.${i}.rhs3`, tsDuh3[i]!.threeFactorRhs, p2.duhamel_f1_su3_samples[i]!.three_factor_rhs, 1e-12)
    check(`p2.duhamel.su3.${i}.holds`, tsDuh3[i]!.boundHolds)
  }

  const uvChecks: Array<[string, RustUvPoint, number, number]> = [
    ['su2_bz200_10', p2.su2_uv_bz200_10pct, 8, V217_SU2_BETA_UV_10PCT],
    ['su2_bz200_1', p2.su2_uv_bz200_1pct, 8, V217_SU2_BETA_UV_1PCT],
    ['su3_bz200_10', p2.su3_uv_bz200_10pct, 8, V217_SU3_BETA_UV_10PCT],
    ['su3_bz200_1', p2.su3_uv_bz200_1pct, 8, V217_SU3_BETA_UV_1PCT],
    ['su2_feyn8_10', p2.su2_uv_feyn8_10pct, 8, V217_SU2_BETA_UV_10PCT],
    ['su2_feyn8_1', p2.su2_uv_feyn8_1pct, 8, V217_SU2_BETA_UV_1PCT],
    ['su3_feyn8_10', p2.su3_uv_feyn8_10pct, 8, V217_SU3_BETA_UV_10PCT],
    ['su3_feyn8_1', p2.su3_uv_feyn8_1pct, 8, V217_SU3_BETA_UV_1PCT],
    ['su2_feyn16_10', p2.su2_uv_feyn16_10pct, 16, V217_SU2_BETA_UV_10PCT],
    ['su2_feyn16_1', p2.su2_uv_feyn16_1pct, 16, V217_SU2_BETA_UV_1PCT],
    ['su3_feyn16_10', p2.su3_uv_feyn16_10pct, 16, V217_SU3_BETA_UV_10PCT],
    ['su3_feyn16_1', p2.su3_uv_feyn16_1pct, 16, V217_SU3_BETA_UV_1PCT],
  ]
  for (const [tag, rUv, gam, base] of uvChecks) {
    const tsUv = evaluateDuhamelBalabanUvIv(rUv.label, rUv.n_colors, rUv.lam_floor, rUv.delta_star, gam, tsKp.lnMuD4All.hi, base)
    assertClose(`p2.uv.${tag}.c0_nl`, tsUv.c0NlLo, rUv.c0_nl_lo, 1e-9)
    assertClose(`p2.uv.${tag}.beta_uv`, tsUv.betaUv, rUv.beta_uv, 1e-9)
    assertClose(`p2.uv.${tag}.lf_rate`, tsUv.lfPeierlsRateLo, rUv.lf_peierls_rate_lo, 1e-9)
    check(`p2.uv.${tag}.beats_v217`, rUv.beta_uv < base && rUv.compression_vs_v217 > 2.5)
  }
  check('p2.uv.su2_under_1000', p2.su2_uv_feyn8_10pct.beta_uv < 1000 && p2.su2_uv_feyn16_10pct.beta_uv < 1000)
  check('p2.uv.su3_under_2000', p2.su3_uv_feyn8_10pct.beta_uv < 2000 && p2.su3_uv_feyn16_10pct.beta_uv < 2000)

  // ===============================================================================================
  // GATE 4: PART 3 — LIVE CUBIC-PARITY D_4 / (L Z)^4 WILSON-FLOW & 2-LOOP STEP-SCALING
  // ===============================================================================================
  const t4 = buildD4CubicTorus(4)
  check('p3.ts_torus4_geom', t4.nSites === 128 && t4.nLinks === 1536 && t4.nTris === 4096)
  const rng = new SplitMix64(0xbeef123456789abcn)
  const links = Array.from({ length: t4.nLinks }, () => quatRandomHaar(rng))
  const z0 = new Float64Array(t4.nLinks * 3)
  const z1 = new Float64Array(t4.nLinks * 3)
  const z2 = new Float64Array(t4.nLinks * 3)
  let prevE = 32 * (1 - meanPlaqSu2(t4, links))
  for (let step = 0; step < 5; step++) {
    wilsonFlowRk3StepSu2(t4, links, z0, z1, z2, 0.02)
    const curE = 32 * (1 - meanPlaqSu2(t4, links))
    check(`p3.ts_rk3_monotone_${step}`, curE < prevE)
    prevE = curE
  }
  for (let e = 0; e < t4.nLinks; e++) {
    check('p3.ts_rk3_unitary', Math.abs(quatNormSq(links[e]!) - 1) < 1e-12)
  }

  const p3 = data.part3_wilson_flow_step_scaling
  assertClose('p3.flow_time_scale_2_3', p3.flow_time_continuum_scale_factor, 2 / 3, 1e-12)
  const rRk3 = p3.wilson_flow_rk3_parity_check
  const tsRk3 = runWilsonFlowRk3ParityCheck(t4, rRk3.dt, rRk3.steps)
  check('p3.rk3_parity_len', tsRk3.eTrace.length === rRk3.e_trace.length && rRk3.link0_after.length === 4)
  for (let s = 0; s < tsRk3.eTrace.length; s++) {
    assertClose(`p3.rk3_parity.e_${s}`, tsRk3.eTrace[s]!, rRk3.e_trace[s]!, 1e-12)
  }
  for (let c = 0; c < 4; c++) {
    assertClose(`p3.rk3_parity.link0_${c}`, tsRk3.link0After[c]!, rRk3.link0_after[c]!, 1e-12)
  }
  check('p3.rust_zero_violations', p3.total_flow_monotone_violations === 0)
  check('p3.rust_thermalized', p3.max_hot_cold_sigma <= 3.0, `max_hc_sigma=${p3.max_hot_cold_sigma}`)
  for (const pt of p3.scaling_points) {
    check(
      `p3.autocorr_L${pt.lattice_l}_b${pt.beta}`,
      pt.tau_int_phi >= 0.5 && pt.phi_gf_err > 0 && pt.t0_err > 0 && pt.n_flow_meas >= 8,
    )
  }
  const l4Pts = p3.scaling_points.filter((p) => p.lattice_l === 4)
  const l6Pts = p3.scaling_points.filter((p) => p.lattice_l === 6)
  const l8Pts = p3.scaling_points.filter((p) => p.lattice_l === 8)
  check('p3.l4_l6_l8_present', l4Pts.length >= 3 && l6Pts.length >= 2 && l8Pts.length >= 2)
  check('p3.l6_geom', l6Pts.every((p) => p.n_sites === 648 && p.n_tris === 20736 && p.t0 > 0))
  check('p3.l8_geom', l8Pts.every((p) => p.n_sites === 2048 && p.n_tris === 65536 && p.t0 > 0))
  check('p3.l4_t0_monotone', l4Pts[l4Pts.length - 1]!.t0 > l4Pts[0]!.t0)
  check('p3.l8_t0_monotone', l8Pts[l8Pts.length - 1]!.t0 > l8Pts[0]!.t0)

  const ss = p3.two_loop_step_scaling
  check(
    'p3.ss.err_propagated',
    ss.phi_target_l8_err > 0 && ss.beta_coarse_l4_matched_err > 0 && ss.delta_beta_live_l4_from_l8_err > 0,
  )
  const tsSs = computeTwoLoopStepScalingFormula(ss.n_colors, ss.beta_fine_l8)
  assertClose('p3.ss.b0', tsSs.b0Exact, ss.b0_exact, 1e-9)
  assertClose('p3.ss.b1', tsSs.b1Exact, ss.b1_exact, 1e-9)
  assertClose('p3.ss.d1loop', tsSs.deltaBeta1LoopD4, ss.delta_beta_1loop_d4, 1e-9)
  assertClose('p3.ss.d2loop', tsSs.deltaBeta2LoopD4, ss.delta_beta_2loop_d4, 1e-9)
  check('p3.ss.af_sign', ss.sign_matches_asymptotic_freedom && ss.delta_beta_live_l4_from_l8 < 0 && ss.delta_beta_2loop_d4 < 0)

  // ===============================================================================================
  // GATE 5: 10/10 LIVE PERTURBED-COMPUTATION MUTANTS KILLED (ZERO JSON-TAMPER MUTANTS!)
  // ===============================================================================================
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'overclaimed_feynman_bz_floor',
      description: 'Raising c_inf to 3.60 at gamma=8, alpha=1 fails pure-Iv discrete L=4 Feynman Cholesky',
      run: () => {
        assertMutantRejected(
          () => certifyDiscreteD4FeynmanBzIv(4, 8.0, 1.0, 3.60).certified,
          'M01_feynman_bz_overclaim',
        )
      },
    },
    {
      id: 'M02',
      name: 'indefinite_hermitian_cholesky_zero_clamp',
      description: 'Indefinite 12x12 Hermitian matrix is rejected by herm12CholeskyPdIv (zero .max() clamp)',
      run: () => {
        const mre = new Array(144).fill(IV_ZERO)
        const mim = new Array(144).fill(IV_ZERO)
        for (let i = 0; i < 12; i++) mre[i * 12 + i] = ivPoint(i === 11 ? -0.05 : 2.0)
        assertMutantRejected(() => herm12CholeskyPdIv(mre, mim) !== null, 'M02_indefinite_cholesky')
      },
    },
    {
      id: 'M03',
      name: 'excessive_curved_abg_destroys_coercivity',
      description: 'Pushing curved background field delta_bg = 0.08 drives uniform A_bg floor negative',
      run: () => {
        assertMutantRejected(
          () => evaluateCurvedAbgUniformIv(2, 2.55, 8.0, 1.0, 0.08).certifiedPositive,
          'M03_curved_abg_too_large',
        )
      },
    },
    {
      id: 'M04',
      name: 'unabsorbed_commutator_breaks_duhamel_uv',
      description: 'Reverting Duhamel F_1-absorbed commutator coefficient 8/3 to 24 destroys coercivity at delta = 0.312',
      run: () => {
        assertMutantRejected(
          () =>
            evaluateDuhamelBalabanUvIv(
              'mutant',
              2,
              2.55,
              0.312,
              8.0,
              tsKp.lnMuD4All.hi,
              V217_SU2_BETA_UV_10PCT,
              24,
            ).c0NlLo > 0,
          'M04_unabsorbed_commutator',
        )
      },
    },
    {
      id: 'M05',
      name: 'degraded_s3_gap_kills_su2_0337',
      description: 'Degrading S^3 linear-tilt spectral gap from 2.999 to 1.50 breaks SU(2) beta = 0.337 contraction',
      run: () => {
        const clean = evaluateSu2SimZL4Iv(0.337, 2.999, tsK3.k3SupHi, tsM4.maxM4Hi, 80)
        const deg = evaluateSu2SimZL4Iv(0.337, 1.5, tsK3.k3SupHi, tsM4.maxM4Hi, 80)
        assertNumericMutantRejected(deg.alpha13_7Upper, clean.alpha13_7Upper, 1e-4, 'M05_a13_gap_flow')
        assertMutantRejected(() => deg.b17S13Certified, 'M05_degraded_s3_gap')
      },
    },
    {
      id: 'M06',
      name: 'su2_dual_first_fail_0338',
      description: 'Evaluating SU(2) Simultaneous-Z L^4 at dual first-fail beta = 0.338 exceeds unity',
      run: () => {
        assertMutantRejected(
          () => evaluateSu2SimZL4Iv(0.338, 2.999, tsK3.k3SupHi, tsM4.maxM4Hi, 80).b17S13Certified,
          'M06_su2_0338_fail',
        )
      },
    },
    {
      id: 'M07',
      name: 'large_oscillation_optimal_shift_bd_blowup',
      description: 'Inflating oscillation M = exp(0.80) pushes optimal-shift L^4 Bhatia-Davis strictly above 0.32',
      run: () => {
        const mSmall = expIvNonneg(ivPoint(0.05))
        const mBig = expIvNonneg(ivPoint(0.80))
        const gL4 = ivPoint(0.5947)
        const clean = phi1BhatiaDavisL4OnZIv(mSmall, ivNew(1.02, 1.03), ivPoint(2.999), ivPoint(1.1), gL4)
        const blown = phi1BhatiaDavisL4OnZIv(mBig, ivNew(1.50, 1.55), ivPoint(2.999), ivPoint(1.1), gL4)
        assertNumericMutantRejected(blown, clean, 0.05, 'M07_bd_oscillation_blowup')
      },
    },
    {
      id: 'M08',
      name: 'corrupted_collatz_wielandt_exceeds_unity',
      description: 'Perturbing Collatz-Wielandt M_11 upward by +0.06 pushes spectral radius strictly above 1',
      run: () => {
        const cw = collatzWielandt2x2Iv(
          ivPoint(0.58),
          ivPoint(0.464),
          ivPoint(0.11),
          ivPoint(0.935),
        )
        assertMutantRejected(() => cw.rho.hi < 1, 'M08_cw_exceeds_1')
      },
    },
    {
      id: 'M09',
      name: 'reversed_wilson_flow_gradient_sign',
      description: 'Flipping Wilson-flow RK3 force sign drives SU(2) action uphill on D4CubicTorus(4)',
      run: () => {
        const rM = new SplitMix64(0x1122334455667788n)
        const uM = Array.from({ length: t4.nLinks }, () => quatRandomHaar(rM))
        const a0 = new Float64Array(t4.nLinks * 3)
        const a1 = new Float64Array(t4.nLinks * 3)
        const a2 = new Float64Array(t4.nLinks * 3)
        const eBefore = 32 * (1 - meanPlaqSu2(t4, uM))
        wilsonFlowRk3StepSu2(t4, uM, a0, a1, a2, 0.02, true)
        const eAfter = 32 * (1 - meanPlaqSu2(t4, uM))
        assertMutantRejected(() => eAfter < eBefore, 'M09_reversed_rk3_sign')
      },
    },
    {
      id: 'M10',
      name: 'wrong_sign_asymptotic_freedom_beta_fn',
      description: 'Flipping the beta-function sign (afSign = -1, IR-free QED sign) reverses 2-loop step-scaling shift to positive',
      run: () => {
        const bad = computeTwoLoopStepScalingFormula(2, 1.85, -1)
        assertMutantRejected(() => bad.deltaBeta2LoopD4 < 0, 'M10_wrong_af_sign')
      },
    },
  ]

  const mutSummary = await runMutantSuite(mutants)
  const survivors = mutSummary.results.filter((r) => !r.killed).map((r) => `${r.id}:${r.name}`).join(',')
  check(
    'mutants.10_of_10_killed',
    mutSummary.killed === 10 && mutSummary.survived === 0 && mutSummary.total === 10,
    `${mutSummary.killed}/${mutSummary.total} killed (survivors: ${survivors})`,
  )

  // ===============================================================================================
  // GATE 6: VERBATIM DOSSIER SYNC & HYGIENE GATE
  // ===============================================================================================
  const noteSrc = fs.readFileSync(NOTE_PATH, 'utf8')
  check('note.no_em_dash', !noteSrc.includes('\u2014'))
  const noteProseLines = noteSrc
    .split('\n')
    .filter((l) => !l.trim().startsWith('|') && !l.trim().startsWith('```') && !l.trim().startsWith('#'))
  check('note.no_semicolon_in_prose', noteProseLines.every((l) => !l.includes(';')))
  const noteHeadings = noteSrc.split('\n').filter((l) => /^#{1,6}\s+/.test(l))
  check('note.no_commas_in_headings', noteHeadings.every((h) => !h.includes(',')))
  check('note.no_private_or_internal_tags', !/\/Users\/|\.worktree\/|note\/project\/|mac-mini|MacBook/.test(noteSrc))
  if (!ALLOW_SMOKE) {
    check('note.sync_su2_beta_c', noteSrc.includes(rSu2.b17_s13_certified_beta.toFixed(3)))
    check('note.sync_su3_beta_c', noteSrc.includes(rSu3.b17_s13_certified_beta.toFixed(3)))
    check('note.sync_su2_kp', noteSrc.includes(rKp.su2_kp_beta_c.toFixed(3)))
    check('note.sync_su3_kp', noteSrc.includes(rKp.su3_kp_beta_c.toFixed(3)))
    check('note.sync_su2_uv_feyn8', noteSrc.includes(String(Math.round(p2.su2_uv_feyn8_10pct.beta_uv))))
    check('note.sync_su3_uv_feyn16', noteSrc.includes(String(Math.round(p2.su3_uv_feyn16_10pct.beta_uv))))
  }

  const elapsedMs = (performance.now() - t0).toFixed(1)
  const rssMb = (process.memoryUsage().rss / (1024 * 1024)).toFixed(1)
  console.log(
    `PASS [ym-window-compression-and-curved-abg-balaban] mode=${data.mode} checks=${passedChecks} mutants=${mutSummary.killed}/${mutSummary.total} elapsed=${elapsedMs}ms rss=${rssMb}MB`,
  )
}

await main()

export {}
