// Independent verifier for 4D D_4 Yang-Mills Exact 16-to-1 Alias-Coupled 2 D_4 Coarse Blocking,
// Explicit Faddeev-Popov Ghost Operator & Determinant Inclusion, Large-Field Peierls Barrier,
// and Strict Bidirectional [beta_c, beta_UV] Window Push.
//
// Usage:
//   npx tsx --no-warnings=ExperimentalWarning test/verify/ym-16to1-coarse-block-fp-ghost-and-window-push.ts
//   npx tsx --no-warnings=ExperimentalWarning test/verify/ym-16to1-coarse-block-fp-ghost-and-window-push.ts --allow-smoke

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  IV_ZERO,
  V219_SU2_BETA_C_B17,
  V219_SU2_BETA_UV_QBOX_10PCT,
  V219_SU2_BETA_UV_QBOX_1PCT,
  V219_SU2_BETA_UV_S4_10PCT,
  V219_SU2_BETA_UV_S4_1PCT,
  V219_SU2_KP_BETA_C,
  V219_SU3_BETA_C_B17,
  V219_SU3_BETA_UV_QBOX_10PCT,
  V219_SU3_BETA_UV_QBOX_1PCT,
  V219_SU3_BETA_UV_S4_10PCT,
  V219_SU3_BETA_UV_S4_1PCT,
  V219_SU3_KP_BETA_C,
  audit16CosetPartition,
  auditSlavnovTaylorBrstFlatL4,
  auditStrangDuhamelAndPeierls,
  buildD4CubicTorus,
  certifyKpExactTetraPushIv,
  certifyL4Direct192Alias16Iv,
  certifyS3FourthAndSixthMomentsIv,
  certifyS3K3SharpSupIv,
  collatzWielandt2x2Iv,
  computeOneLoopBeta0Decomposition,
  evaluateCurvedAlias16Iv,
  evaluateFpGhostGribovFloorIv,
  evaluateFpIncludedAlias16UvIv,
  evaluateSu2SimZL6Iv,
  herm12CholeskyPdIv,
  ivPoint,
} from '../../code/physics/ym-16to1-coarse-block-fp-ghost-and-window-push'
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
const RUST_DIR = path.join(ROOT, 'code/compute/physics/ym-16to1-fp-ghost-rust')
const JSON_PATH = path.join(RUST_DIR, ALLOW_SMOKE ? 'results-smoke.json' : 'results-full.json')
const LEAN_PATH = path.join(ROOT, 'code/proof/Vibe/YM16To1CoarseBlockFPGhostAndWindowPush.lean')
const RUST_MAIN_PATH = path.join(RUST_DIR, 'src/main.rs')
const RUST_STRONG_PATH = path.join(RUST_DIR, 'src/strong_push.rs')
const RUST_SU3_IV_PATH = path.join(RUST_DIR, 'src/su3_iv.rs')
const TS_ENGINE_PATH = path.join(ROOT, 'code/physics/ym-16to1-coarse-block-fp-ghost-and-window-push.ts')
const SMOKE_JSON_PATH = path.join(RUST_DIR, 'results-smoke.json')
const FULL_JSON_PATH = path.join(RUST_DIR, 'results-full.json')
const CARGO_PATH = path.join(RUST_DIR, 'Cargo.toml')
const NOTE_PATH = path.join(ROOT, 'note/ym-16to1-coarse-block-fp-ghost-and-window-push.md')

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

interface RustCurvedAlias16 {
  n_colors: number
  delta_bg: number
  k_link_16: number
  c_16_linear: number
  c_alias_16_exact_lo: number
  c_alias_16_weyl_lo: number
  certified_positive: boolean
}

interface RustLiveL4Alias16 {
  n_colors: number
  lattice_l_fine: number
  lattice_l_coarse: number
  n_sites_fine: number
  n_sites_coarse: number
  decimation_ratio: number
  dim_hessian: number
  delta_bg_target: number
  max_link_norm_k: number
  hessian_fd_rel_err: number
  sym_rel_err: number
  proj_idempotency_err: number
  gauge_covariance_err: number
  lanczos_steps: number
  ritz_res: number
  uniform_weyl_floor_lo: number
  uniform_exact_floor_lo: number
  live_min_eig: number
  live_exceeds_weyl_floor: boolean
}

interface RustSlavnovTaylor {
  n_colors: number
  n_nonzero_modes: number
  cochain_d1_d0_norm_err: number
  max_eig_parity_err: number
  logdet_h_feyn_long: number
  logdet_m_fp: number
  single_long_ghost_diff: number
  two_unphys_brst_diff: number
  b0_gluon_loop_exact: number
  b0_ghost_loop_exact: number
  b0_para_exact: number
  b0_net_dia_exact: number
  b0_total_exact: number
}

interface RustLiveL4Fp {
  n_colors: number
  dim_ghost: number
  delta_bg_target: number
  gamma_gh: number
  certified_gribov_floor_lo: number
  live_min_eig_flat: number
  live_min_eig_curved: number
  gribov_free_verified: boolean
  logdet_flat: number
  logdet_curved: number
  delta_s_fp: number
  gauge_invariance_logdet_err: number
  tr_m0_inv_dm: number
  trace_log_lower_bound: number
  trace_log_upper_bound: number
  two_sided_trace_log_holds: boolean
  quad_lower_bound_lo: number
  quad_bound_holds: boolean
}

interface RustStrangSample {
  delta: number
  strang_two_lhs: number
  strang_two_rhs: number
  tri_sym_lhs: number
  tri_sym_rhs: number
  peierls_frob_norm: number
  peierls_action_exact: number
  peierls_frob_floor: number
  bound_holds: boolean
}

interface RustUvPoint {
  label: string
  peierls_regime: string
  n_colors: number
  c_alias_16_floor: number
  delta_star: number
  c0_quad: number
  c0_nl_boson_lo: number
  fp_ghost_shift_at_beta_uv: number
  c0_nl_fp_included_lo: number
  coercivity_ratio_fp_included_lo: number
  kappa_lf_frob: number
  kappa_lf_killing_lo: number
  beta_uv: number
  delta_phys_at_beta_uv: number
  delta_gribov: number
  inside_gribov_horizon: boolean
  lf_peierls_rate_lo: number
  compression_vs_v219_qbox: number
  compression_vs_v219_s4: number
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

interface RustOutput {
  schema: string
  mode: string
  pure_interval_certifications: boolean
  zero_unsafe_code: boolean
  zero_hashmap: boolean
  zero_prng: boolean
  elapsed_sec: number
  epistemic_boundaries: {
    alias_coupled_16to1_2d4_bz_certified: boolean
    live_l4_to_l2_16to1_curved_lanczos_passed: boolean
    faddeev_popov_ghost_gribov_free_and_brst_verified: boolean
    fp_ghost_determinant_folded_into_beta_uv: boolean
    large_field_peierls_barrier_verified: boolean
    kp_character_expansion_strictly_past_v219: boolean
    su2_strong_coupling_strictly_past_v219_0337: boolean
    su3_strong_coupling_strictly_past_v219_0633: boolean
    single_scale_gribov_beta_uv_below_v219_qbox: boolean
    full_balaban_lnbeta_gribov_beta_uv_certified: boolean
    single_scale_gribov_not_apples_to_apples_with_v219_lnbeta: boolean
    fp_operator_is_hermitian_1loop_background_field_proxy: boolean
    nonhermitian_fluct_fp_and_block_jacobian_proved: boolean
    all_scale_nonabelian_curved_rg_iteration_proved: boolean
    intermediate_crossover_unconditionally_bridged: boolean
    continuum_4d_ym_mass_gap_proved: boolean
  }
  part1_alias16_coarse_blocking: {
    coset_partition_audit: {
      spatial_coset_count: number
      dual_coset_count: number
      all_spatial_in_d4: boolean
      all_spatial_distinct_mod_2d4: boolean
      all_dual_in_2d4_star: boolean
      all_dual_distinct_mod_d4_star: boolean
      hop_sq_sum: number
      max_tree_link_load: number
      dft_16x16_orth_err: number
      u_norm_sq_err_max: number
    }
    continuous_bz_alias16: {
      bz_domain: string
      certified: boolean
      gamma_block: number
      alpha_feyn: number
      exact_boundary_ceiling: number
      c_outer_iv: number
      c_deep_iv: number
      c_alias_16_zero_iv: number
      outer_boxes: number
      outer_min_piv: number
      deep_boxes: number
      deep_min_piv: number
      bz_boxes_visited: number
      bz_uv_fast_certified: number
      bz_schur_certified: number
      bz_min_piv: number
      direct_192_l4_all8_certified: boolean
      direct_192_l4_min_piv: number
      direct_192_l8_sample_certified: boolean
      direct_192_l8_min_piv: number
    }
    curved_alias16_su2_sweep: RustCurvedAlias16[]
    curved_alias16_su3_sweep: RustCurvedAlias16[]
    live_l4_flat_su2: RustLiveL4Alias16
    live_l4_flat_su3: RustLiveL4Alias16
    live_l4_curved_su2: RustLiveL4Alias16
    live_l4_curved_su3: RustLiveL4Alias16
  }
  part2_faddeev_popov_ghost: {
    continuous_bz_fp_ghost: {
      certified: boolean
      gamma_gh: number
      c_fp_zero_iv: number
      k_gh_constant: number
      delta_gribov_iv: number
      g_diag_ub_iv: number
      c_fp_quad_lo_ub: number
      bz_boxes_visited: number
      bz_min_margin_lo: number
      g_diag_bz_boxes: number
      g_diag_method: string
    }
    slavnov_taylor_brst_su2: RustSlavnovTaylor
    slavnov_taylor_brst_su3: RustSlavnovTaylor
    live_l4_curved_fp_su2: RustLiveL4Fp
    live_l4_curved_fp_su3: RustLiveL4Fp
  }
  part3_peierls_and_window_push: {
    strang_duhamel_peierls_su2: RustStrangSample[]
    strang_duhamel_peierls_su3: RustStrangSample[]
    su2_uv_single_scale_gribov_10pct: RustUvPoint
    su2_uv_single_scale_gribov_1pct: RustUvPoint
    su3_uv_single_scale_gribov_10pct: RustUvPoint
    su3_uv_single_scale_gribov_1pct: RustUvPoint
    su2_uv_balaban_lnbeta_gribov: RustUvPoint
    su3_uv_balaban_lnbeta_gribov: RustUvPoint
    character_expansion_kp_push: {
      mu_d4_haar: [number, number]
      mu_d4_all: [number, number]
      ln_mu_d4_all: [number, number]
      su2_kp_beta_c: number
      su2_kp_beta_fail: number
      su2_kp_a_opt: number
      su2_kp_w4_ub: [number, number]
      su2_kp_l4_at_c: [number, number]
      su2_kp_lhs_at_c: number
      su2_kp_lhs_at_fail: number
      su3_kp_beta_c: number
      su3_kp_beta_fail: number
      su3_kp_a_opt: number
      su3_kp_w4_ub: [number, number]
      su3_kp_l4_at_c: [number, number]
      su3_kp_lhs_at_c: number
      su3_kp_lhs_at_fail: number
    }
    su2_multilink_l6_push: {
      s3_m4_ub_hi: number
      s3_m6_ub_hi: number
      s3_gap_bins: number
      s3_mu_floor: number
      s3_min_iv_pivot_lo: number
      k3_sup_hi: number
      a13_bins: number
      b17_s13_certified_beta: number
      b17_s13_first_fail_beta: number
      b17_s13_first_fail_rho_hi: number
      b17_s13_best: RustSu2Ml
      b17_s13_fail: RustSu2Ml
      ladder: RustSu2Ml[]
    }
    su3_multilink_opt_push: {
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
    tightened_open_windows: Record<string, [number, number]>
  }
}

async function main(): Promise<void> {
  const t0 = performance.now()
  const raw = fs.readFileSync(JSON_PATH, 'utf8')
  const data = JSON.parse(raw) as RustOutput

  // ===============================================================================================
  // GATE 1: SCHEMA, DETERMINISM, EPISTEMIC HONESTY & STATIC LEAN/RUST HYGIENE
  // ===============================================================================================
  check('schema.exact', data.schema === 'vibe.ym_16to1_coarse_block_fp_ghost_and_window_push.v1')
  check('mode.matches_flag', data.mode === (ALLOW_SMOKE ? 'smoke' : 'full'))
  check(
    'flags.pure_iv_safe_zero_prng',
    data.pure_interval_certifications && data.zero_unsafe_code && data.zero_hashmap && data.zero_prng,
  )
  const eb = data.epistemic_boundaries
  check('tier_c.all_scale_rg_open', eb.all_scale_nonabelian_curved_rg_iteration_proved === false)
  check('tier_c.crossover_open', eb.intermediate_crossover_unconditionally_bridged === false)
  check('tier_c.clay_millennium_open', eb.continuum_4d_ym_mass_gap_proved === false)
  check('tier_a.alias16_bz', eb.alias_coupled_16to1_2d4_bz_certified === true)
  check('tier_a.live_l4_to_l2', eb.live_l4_to_l2_16to1_curved_lanczos_passed === true)
  check('tier_a.fp_ghost_gribov_brst', eb.faddeev_popov_ghost_gribov_free_and_brst_verified === true)
  check('tier_a.fp_folded_into_uv', eb.fp_ghost_determinant_folded_into_beta_uv === true)
  check('tier_a.peierls', eb.large_field_peierls_barrier_verified === true)
  check('tier_a.kp_past_v219', eb.kp_character_expansion_strictly_past_v219 === true)
  check('tier_a.single_scale_uv_below_qbox', eb.single_scale_gribov_beta_uv_below_v219_qbox === true)
  check('tier_a.balaban_lnbeta_gribov_uv', eb.full_balaban_lnbeta_gribov_beta_uv_certified === true)
  check('tier_c.single_scale_honesty', eb.single_scale_gribov_not_apples_to_apples_with_v219_lnbeta === true)
  check('tier_c.fp_1loop_proxy_honesty', eb.fp_operator_is_hermitian_1loop_background_field_proxy === true)
  check('tier_c.nonhermitian_fp_open', eb.nonhermitian_fluct_fp_and_block_jacobian_proved === false)
  if (!ALLOW_SMOKE) {
    check('tier_a.su2_past_0337', eb.su2_strong_coupling_strictly_past_v219_0337 === true)
    check('tier_a.su3_past_0633', eb.su3_strong_coupling_strictly_past_v219_0633 === true)
  }

  const rustMainSrc = fs.readFileSync(RUST_MAIN_PATH, 'utf8')
  const rustStrongSrc = fs.readFileSync(RUST_STRONG_PATH, 'utf8')
  const rustSu3IvSrc = fs.readFileSync(RUST_SU3_IV_PATH, 'utf8')
  const tsEngineSrc = fs.readFileSync(TS_ENGINE_PATH, 'utf8')
  const cargoSrc = fs.readFileSync(CARGO_PATH, 'utf8')
  const leanSrc = fs.readFileSync(LEAN_PATH, 'utf8')

  check('rust.forbid_unsafe', rustMainSrc.includes('#![forbid(unsafe_code)]'))
  check('rust.deny_warnings', rustMainSrc.includes('#![deny(warnings)]'))
  const rustCodeOnly = (rustMainSrc + '\n' + rustStrongSrc)
    .split('\n')
    .filter((l) => !l.trim().startsWith('//'))
    .join('\n')
  check('rust.no_hashmap', !/\bHashMap\b|\bHashSet\b/.test(rustCodeOnly))
  const cargoAudit = isCuratedRustCargoToml(cargoSrc)
  check('rust.curated_deps', cargoAudit.ok, `disallowed=${cargoAudit.disallowed.join(',') || 'none'}`)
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
  const thmMatches = leanSrc.match(/^theorem thm_ym16_/gm) ?? []
  check('lean.five_headline_theorems', thmMatches.length === 5, `found ${thmMatches.length}`)
  const privateRe = /\/Users\/|\.worktree\/|note\/project\/|mac-mini|MacBook/
  check(
    'hygiene.no_private_literals_code',
    !privateRe.test(leanSrc + rustMainSrc + rustStrongSrc + rustSu3IvSrc + tsEngineSrc),
  )
  check('hygiene.no_private_literals_json', !privateRe.test(raw))
  if (fs.existsSync(SMOKE_JSON_PATH)) {
    check('hygiene.no_private_literals_smoke', !privateRe.test(fs.readFileSync(SMOKE_JSON_PATH, 'utf8')))
  }
  if (fs.existsSync(FULL_JSON_PATH)) {
    check('hygiene.no_private_literals_full', !privateRe.test(fs.readFileSync(FULL_JSON_PATH, 'utf8')))
  }

  // ===============================================================================================
  // GATE 2: PART 1 — 16-TO-1 ALIAS-COUPLED 2 D_4 COARSE BLOCKING PARITY
  // ===============================================================================================
  const p1 = data.part1_alias16_coarse_blocking
  const tsCos = audit16CosetPartition()
  check(
    'p1.cosets.exact_16',
    tsCos.spatialCosetCount === 16 &&
      tsCos.dualCosetCount === 16 &&
      tsCos.allSpatialInD4 &&
      tsCos.allSpatialDistinctMod2D4 &&
      tsCos.allDualIn2D4Star &&
      tsCos.allDualDistinctModD4Star &&
      tsCos.hopSqSum === 24 &&
      tsCos.maxTreeLinkLoad === 9 &&
      tsCos.dft16x16OrthErr < 1e-14 &&
      tsCos.uNormSqErrMax < 1e-14,
  )
  check('p1.cosets.rust_match', p1.coset_partition_audit.spatial_coset_count === 16 && p1.coset_partition_audit.hop_sq_sum === 24)
  assertClose('p1.cosets.load_parity', tsCos.maxTreeLinkLoad, p1.coset_partition_audit.max_tree_link_load, 1e-12)

  const bz = p1.continuous_bz_alias16
  check('p1.bz.certified', bz.certified && bz.c_alias_16_zero_iv >= 1.15 && bz.bz_min_piv > 0 && bz.outer_min_piv > 0)
  check('p1.bz.direct_192', bz.direct_192_l4_all8_certified && bz.direct_192_l8_sample_certified && bz.direct_192_l4_min_piv > 0)
  const tsL4Direct = certifyL4Direct192Alias16Iv(bz.gamma_block, bz.alpha_feyn, bz.c_alias_16_zero_iv)
  check('p1.bz.ts_direct_192_certified', tsL4Direct.certified && tsL4Direct.minPivLo > 0)
  assertClose('p1.bz.ts_direct_192_piv', tsL4Direct.minPivLo, bz.direct_192_l4_min_piv, 1e-9)

  for (const [tag, sweep] of [
    ['su2', p1.curved_alias16_su2_sweep],
    ['su3', p1.curved_alias16_su3_sweep],
  ] as const) {
    check(`p1.curved.${tag}.nonempty`, sweep.length >= 4)
    for (const pt of sweep) {
      const tsPt = evaluateCurvedAlias16Iv(pt.n_colors, bz.c_alias_16_zero_iv, bz.gamma_block, bz.alpha_feyn, pt.delta_bg)
      assertClose(`p1.curved.${tag}.klink.${pt.delta_bg}`, tsPt.kLink16, pt.k_link_16, 1e-12)
      assertClose(`p1.curved.${tag}.c16.${pt.delta_bg}`, tsPt.c16Linear, pt.c_16_linear, 1e-9)
      assertClose(`p1.curved.${tag}.exact.${pt.delta_bg}`, tsPt.cAlias16ExactLo, pt.c_alias_16_exact_lo, 1e-9)
      assertClose(`p1.curved.${tag}.weyl.${pt.delta_bg}`, tsPt.cAlias16WeylLo, pt.c_alias_16_weyl_lo, 1e-9)
      check(`p1.curved.${tag}.pos.${pt.delta_bg}`, pt.certified_positive && tsPt.certifiedPositive)
    }
  }

  for (const [tag, live] of [
    ['flat_su2', p1.live_l4_flat_su2],
    ['flat_su3', p1.live_l4_flat_su3],
    ['curv_su2', p1.live_l4_curved_su2],
    ['curv_su3', p1.live_l4_curved_su3],
  ] as const) {
    check(
      `p1.live.${tag}.geom_16to1`,
      live.lattice_l_fine === 4 &&
        live.lattice_l_coarse === 2 &&
        live.n_sites_fine === 128 &&
        live.n_sites_coarse === 8 &&
        live.decimation_ratio === 16,
    )
    check(
      `p1.live.${tag}.precision`,
      live.ritz_res < 1e-8 &&
        live.hessian_fd_rel_err < 1e-6 &&
        live.sym_rel_err < 1e-12 &&
        live.proj_idempotency_err < 1e-13 &&
        live.gauge_covariance_err < 1e-13 &&
        live.live_exceeds_weyl_floor,
    )
  }

  // ===============================================================================================
  // GATE 3: PART 2 — FADDEEV-POPOV GHOST OPERATOR, SLAVNOV-TAYLOR BRST & 1-LOOP b_0 PARITY
  // ===============================================================================================
  const p2 = data.part2_faddeev_popov_ghost
  const fpBz = p2.continuous_bz_fp_ghost
  check(
    'p2.fp_bz.certified',
    fpBz.certified &&
      fpBz.c_fp_zero_iv >= 2.70 &&
      Math.abs(fpBz.k_gh_constant - (12 + 1.5 * fpBz.gamma_gh)) < 1e-12 &&
      fpBz.delta_gribov_iv > 0.20 &&
      fpBz.g_diag_ub_iv > 0 &&
      fpBz.g_diag_ub_iv <= 0.12 &&
      fpBz.c_fp_quad_lo_ub > 0 &&
      fpBz.g_diag_bz_boxes === fpBz.bz_boxes_visited &&
      fpBz.g_diag_method === 'pure_iv_sherman_morrison_supremum',
  )
  const tsGrib = evaluateFpGhostGribovFloorIv(fpBz.c_fp_zero_iv, fpBz.gamma_gh, p2.live_l4_curved_fp_su2.delta_bg_target)
  assertClose('p2.fp_bz.delta_gribov', tsGrib.deltaGribovLo, fpBz.delta_gribov_iv, 1e-9)
  assertClose('p2.fp_bz.curved_floor_su2', tsGrib.cFpCurvedLo, p2.live_l4_curved_fp_su2.certified_gribov_floor_lo, 1e-9)
  assertClose('p2.fp_bz.curved_floor_su3', tsGrib.cFpCurvedLo, p2.live_l4_curved_fp_su3.certified_gribov_floor_lo, 1e-9)

  const t4 = buildD4CubicTorus(4)
  check('p2.torus4.geom', t4.nSites === 128 && t4.nLinks === 1536 && t4.nTris === 4096)
  const tsSt = auditSlavnovTaylorBrstFlatL4(t4)
  check('p2.st.cochain_zero', tsSt.cochainD1D0NormErr < 1e-13 && p2.slavnov_taylor_brst_su2.cochain_d1_d0_norm_err < 1e-13)
  check('p2.st.eig_parity_1e12', tsSt.maxEigParityErr < 1e-12 && p2.slavnov_taylor_brst_su2.max_eig_parity_err < 1e-12)
  check('p2.st.logdet_cancel_1e11', tsSt.singleLongGhostDiffSu2 < 1e-11 && tsSt.twoUnphysBrstDiffSu2 < 1e-11)
  assertClose('p2.st.logdet_su2', tsSt.logdetMFpSu2, p2.slavnov_taylor_brst_su2.logdet_m_fp, 1e-9)
  assertClose('p2.st.logdet_su3', tsSt.logdetMFpSu3, p2.slavnov_taylor_brst_su3.logdet_m_fp, 1e-9)

  for (const [nC, rSt] of [
    [2, p2.slavnov_taylor_brst_su2],
    [3, p2.slavnov_taylor_brst_su3],
  ] as const) {
    const tsB0 = computeOneLoopBeta0Decomposition(nC)
    check(`p2.b0.su${nC}.matches_11_3`, tsB0.matchesUniversal11Over3)
    assertClose(`p2.b0.su${nC}.gluon`, tsB0.b0GluonLoop, rSt.b0_gluon_loop_exact, 1e-12)
    assertClose(`p2.b0.su${nC}.ghost`, tsB0.b0GhostLoop, rSt.b0_ghost_loop_exact, 1e-12)
    assertClose(`p2.b0.su${nC}.para`, tsB0.b0Para, rSt.b0_para_exact, 1e-12)
    assertClose(`p2.b0.su${nC}.dia`, tsB0.b0NetDia, rSt.b0_net_dia_exact, 1e-12)
    assertClose(`p2.b0.su${nC}.total`, tsB0.b0Total, rSt.b0_total_exact, 1e-12)
  }

  for (const [tag, dimExp, rFp] of [
    ['su2', 384, p2.live_l4_curved_fp_su2],
    ['su3', 1024, p2.live_l4_curved_fp_su3],
  ] as const) {
    check(
      `p2.live_fp.${tag}.verified`,
      rFp.dim_ghost === dimExp &&
        rFp.gribov_free_verified &&
        rFp.live_min_eig_curved >= rFp.certified_gribov_floor_lo &&
        rFp.gauge_invariance_logdet_err < 1e-11 &&
        rFp.two_sided_trace_log_holds &&
        rFp.quad_bound_holds,
    )
  }

  // ===============================================================================================
  // GATE 4: PART 3 — STRANG-DUHAMEL, PEIERLS, FP-INCLUDED beta_UV & STRONG-COUPLING PUSH PARITY
  // ===============================================================================================
  const p3 = data.part3_peierls_and_window_push
  const tsStr2 = auditStrangDuhamelAndPeierls(2)
  const tsStr3 = auditStrangDuhamelAndPeierls(3)
  for (let i = 0; i < tsStr2.length; i++) {
    assertClose(`p3.strang.su2.${i}.two_lhs`, tsStr2[i]!.strangTwoLhs, p3.strang_duhamel_peierls_su2[i]!.strang_two_lhs, 1e-12)
    assertClose(`p3.strang.su2.${i}.tri_lhs`, tsStr2[i]!.triSymLhs, p3.strang_duhamel_peierls_su2[i]!.tri_sym_lhs, 1e-12)
    assertClose(`p3.strang.su2.${i}.peierls`, tsStr2[i]!.peierlsActionExact, p3.strang_duhamel_peierls_su2[i]!.peierls_action_exact, 1e-12)
    check(`p3.strang.su2.${i}.holds`, tsStr2[i]!.boundHolds)
    assertClose(`p3.strang.su3.${i}.two_lhs`, tsStr3[i]!.strangTwoLhs, p3.strang_duhamel_peierls_su3[i]!.strang_two_lhs, 1e-12)
    assertClose(`p3.strang.su3.${i}.tri_lhs`, tsStr3[i]!.triSymLhs, p3.strang_duhamel_peierls_su3[i]!.tri_sym_lhs, 1e-12)
    assertClose(`p3.strang.su3.${i}.peierls`, tsStr3[i]!.peierlsActionExact, p3.strang_duhamel_peierls_su3[i]!.peierls_action_exact, 1e-12)
    check(`p3.strang.su3.${i}.holds`, tsStr3[i]!.boundHolds)
  }

  const rKp = p3.character_expansion_kp_push
  const tsKp = certifyKpExactTetraPushIv(ALLOW_SMOKE)
  assertClose('p3.kp.mu_haar_lo', tsKp.muD4Haar.lo, rKp.mu_d4_haar[0], 1e-9)
  assertClose('p3.kp.mu_all_hi', tsKp.muD4All.hi, rKp.mu_d4_all[1], 1e-9)
  assertClose('p3.kp.ln_mu_all_hi', tsKp.lnMuD4All.hi, rKp.ln_mu_d4_all[1], 1e-9)
  assertClose('p3.kp.su2_c', tsKp.su2KpBetaC, rKp.su2_kp_beta_c, 1e-9)
  assertClose('p3.kp.su2_fail', tsKp.su2KpBetaFail, rKp.su2_kp_beta_fail, 1e-9)
  assertClose('p3.kp.su3_c', tsKp.su3KpBetaC, rKp.su3_kp_beta_c, 1e-9)
  assertClose('p3.kp.su3_fail', tsKp.su3KpBetaFail, rKp.su3_kp_beta_fail, 1e-9)
  check('p3.kp.beats_v219', rKp.su2_kp_beta_c > V219_SU2_KP_BETA_C && rKp.su3_kp_beta_c > V219_SU3_KP_BETA_C)
  check('p3.kp.dual_fail', rKp.su2_kp_lhs_at_c < rKp.su2_kp_a_opt && rKp.su2_kp_lhs_at_fail >= rKp.su2_kp_a_opt)
  check('p3.kp.su3_dual_fail', rKp.su3_kp_lhs_at_c < rKp.su3_kp_a_opt && rKp.su3_kp_lhs_at_fail >= rKp.su3_kp_a_opt)

  const uvChecks: Array<[string, RustUvPoint, number, boolean]> = [
    ['su2_single_10', p3.su2_uv_single_scale_gribov_10pct, 0.1, false],
    ['su2_single_1', p3.su2_uv_single_scale_gribov_1pct, 0.01, false],
    ['su3_single_10', p3.su3_uv_single_scale_gribov_10pct, 0.1, false],
    ['su3_single_1', p3.su3_uv_single_scale_gribov_1pct, 0.01, false],
    ['su2_balaban_lnb', p3.su2_uv_balaban_lnbeta_gribov, 0.1, true],
    ['su3_balaban_lnb', p3.su3_uv_balaban_lnbeta_gribov, 0.1, true],
  ]
  for (const [tag, rUv, ratio, isFullLnBeta] of uvChecks) {
    const tsUv = evaluateFpIncludedAlias16UvIv(
      rUv.label,
      rUv.n_colors,
      rUv.c_alias_16_floor,
      rUv.delta_star,
      ratio,
      fpBz.c_fp_quad_lo_ub,
      fpBz.delta_gribov_iv,
      tsKp.lnMuD4All.hi,
      undefined,
      isFullLnBeta,
    )
    assertClose(`p3.uv.${tag}.c0_nl_fp`, tsUv.c0NlFpIncludedLo, rUv.c0_nl_fp_included_lo, 1e-9)
    assertClose(`p3.uv.${tag}.beta_uv`, tsUv.betaUv, rUv.beta_uv, 1e-9)
    assertClose(`p3.uv.${tag}.delta_phys`, tsUv.deltaPhysAtBetaUv, rUv.delta_phys_at_beta_uv, 1e-9)
    assertClose(`p3.uv.${tag}.lf_rate`, tsUv.lfPeierlsRateLo, rUv.lf_peierls_rate_lo, 1e-9)
    check(
      `p3.uv.${tag}.gribov_and_honest_peierls_rate`,
      rUv.inside_gribov_horizon &&
        rUv.peierls_regime === tsUv.peierlsRegime &&
        rUv.lf_peierls_rate_lo >= 1.0 &&
        rUv.lf_peierls_rate_lo < 5.0 &&
        (isFullLnBeta ? Math.abs(rUv.delta_phys_at_beta_uv - rUv.delta_star) < 1e-12 : true),
    )
  }

  const rSu2 = p3.su2_multilink_l6_push
  const tsM46 = certifyS3FourthAndSixthMomentsIv(2.0, ALLOW_SMOKE ? 2048 : 4096)
  check('p3.su2.m46_ok', tsM46.ok && tsM46.maxM4Hi < 0.126 && tsM46.maxM6Hi < 0.105)
  assertClose('p3.su2.m4_ub', tsM46.maxM4Hi, rSu2.s3_m4_ub_hi, 1e-9)
  assertClose('p3.su2.m6_ub', tsM46.maxM6Hi, rSu2.s3_m6_ub_hi, 1e-9)
  const tsK3 = certifyS3K3SharpSupIv(2.5, ALLOW_SMOKE ? 500 : 1200)
  check('p3.su2.k3_ok', tsK3.certified)
  assertClose('p3.su2.k3_sup', tsK3.k3SupHi, rSu2.k3_sup_hi, 1e-9)
  const tsSu2Best = evaluateSu2SimZL6Iv(
    rSu2.b17_s13_certified_beta,
    rSu2.s3_mu_floor,
    tsK3.k3SupHi,
    tsM46.maxM4Hi,
    tsM46.maxM6Hi,
    rSu2.a13_bins,
  )
  assertClose('p3.su2.best_rho', tsSu2Best.rhoB17S13Hi, rSu2.b17_s13_best.rho_b17_s13_hi, 1e-7)
  check('p3.su2.best_cert', tsSu2Best.b17S13Certified && rSu2.b17_s13_best.b17_s13_certified)
  const tsSu2Fail = evaluateSu2SimZL6Iv(
    rSu2.b17_s13_first_fail_beta,
    rSu2.s3_mu_floor,
    tsK3.k3SupHi,
    tsM46.maxM4Hi,
    tsM46.maxM6Hi,
    rSu2.a13_bins,
  )
  assertClose('p3.su2.fail_rho', tsSu2Fail.rhoB17S13Hi, rSu2.b17_s13_fail.rho_b17_s13_hi, 1e-7)
  check('p3.su2.dual_fail', !tsSu2Fail.b17S13Certified && rSu2.b17_s13_first_fail_rho_hi >= 1)
  if (!ALLOW_SMOKE) {
    check('p3.su2.beats_v219', rSu2.b17_s13_certified_beta > V219_SU2_BETA_C_B17)
  }

  const rSu3 = p3.su3_multilink_opt_push
  check(
    'p3.su3.pure_iv_anchors',
    rSu3.b17_s13_best.all_pure_interval_anchors_ok &&
      rSu3.b17_s13_best.b17_s13_certified &&
      !rSu3.b17_s13_fail.b17_s13_certified &&
      rSu3.b17_s13_first_fail_rho_hi >= 1 &&
      rSu3.global_min_iv_pivot_lo > 0,
  )
  // Live TS Collatz-Wielandt 2x2 pure-Iv parity on SU(3) certified and dual first-fail matrices
  const tsSu3CwBest = collatzWielandt2x2Iv(
    ivPoint(rSu3.b17_s13_best.m00_b17),
    ivPoint(rSu3.b17_s13_best.m01_b17),
    ivPoint(rSu3.b17_s13_best.m10_s13),
    ivPoint(rSu3.b17_s13_best.m11_s13),
  )
  const tsSu3CwFail = collatzWielandt2x2Iv(
    ivPoint(rSu3.b17_s13_fail.m00_b17),
    ivPoint(rSu3.b17_s13_fail.m01_b17),
    ivPoint(rSu3.b17_s13_fail.m10_s13),
    ivPoint(rSu3.b17_s13_fail.m11_s13),
  )
  assertClose('p3.su3.cw_best_rho', tsSu3CwBest.rho.hi, rSu3.b17_s13_best.rho_b17_s13_hi, 1e-7)
  assertClose('p3.su3.cw_fail_rho', tsSu3CwFail.rho.hi, rSu3.b17_s13_fail.rho_b17_s13_hi, 1e-7)
  check('p3.su3.cw_pass_and_dual_fail', tsSu3CwBest.rho.hi < 1 && tsSu3CwFail.rho.hi >= 1)
  if (!ALLOW_SMOKE) {
    check('p3.su3.beats_v219', rSu3.b17_s13_certified_beta > V219_SU3_BETA_C_B17)
  }

  for (const [key, [bLo, bHi]] of Object.entries(p3.tightened_open_windows)) {
    check(`p3.window.${key}.nonempty_tier_c`, bLo > 0 && bLo < bHi)
  }

  // ===============================================================================================
  // GATE 5: 10/10 LIVE PERTURBED-COMPUTATION MUTANTS KILLED (ZERO JSON-TAMPER MUTANTS!)
  // ===============================================================================================
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'overclaimed_192x192_alias16_floor',
      description: 'Raising c_alias_16 to 2.10 fails literal 192x192 pure-Iv Hermitian Cholesky on L=4',
      run: () => {
        assertMutantRejected(
          () => certifyL4Direct192Alias16Iv(bz.gamma_block, bz.alpha_feyn, 2.1).certified,
          'M01_overclaimed_192_floor',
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
      name: 'duplicate_dual_coset_breaks_16x16_dft',
      description: 'Replacing shift[3] with shift[0] destroys 16-coset distinctness and 16x16 DFT orthogonality',
      run: () => {
        const bad = audit16CosetPartition(3)
        assertMutantRejected(
          () => bad.allDualDistinctModD4Star && bad.dft16x16OrthErr < 1e-6,
          'M03_duplicate_dual_coset',
        )
      },
    },
    {
      id: 'M04',
      name: 'excessive_curved_abg_destroys_16to1_coercivity',
      description: 'Pushing curved background delta_bg = 0.04 drives 16-to-1 Weyl floor negative',
      run: () => {
        assertMutantRejected(
          () => evaluateCurvedAlias16Iv(2, bz.c_alias_16_zero_iv, bz.gamma_block, bz.alpha_feyn, 0.04).certifiedPositive,
          'M04_curved_16to1_too_large',
        )
      },
    },
    {
      id: 'M05',
      name: 'beyond_gribov_horizon_breaks_fp_gap',
      description: 'Pushing delta_bg = 0.35 > delta_Gribov breaks the Faddeev-Popov Gribov-free spectral floor',
      run: () => {
        assertMutantRejected(
          () => evaluateFpGhostGribovFloorIv(fpBz.c_fp_zero_iv, fpBz.gamma_gh, 0.35).gribovFree,
          'M05_beyond_gribov_horizon',
        )
      },
    },
    {
      id: 'M06',
      name: 'corrupted_d0_breaks_slavnov_taylor_brst',
      description: 'Perturbing lattice exterior derivative D_0 destroys cochain d_1 d_0 = 0 and longitudinal-ghost parity',
      run: () => {
        const bad = auditSlavnovTaylorBrstFlatL4(t4, true)
        assertMutantRejected(
          () => bad.cochainD1D0NormErr < 1e-3 && bad.maxEigParityErr < 1e-3,
          'M06_corrupted_d0_brst',
        )
      },
    },
    {
      id: 'M07',
      name: 'wrong_ghost_grassmann_sign_breaks_beta0',
      description: 'Flipping the Faddeev-Popov ghost loop sign breaks the universal 11/3 1-loop b_0 decomposition',
      run: () => {
        const bad = computeOneLoopBeta0Decomposition(3, true)
        assertMutantRejected(() => bad.matchesUniversal11Over3, 'M07_wrong_ghost_sign_b0')
      },
    },
    {
      id: 'M08',
      name: 'unabsorbed_strang_penalty_breaks_fp_uv',
      description: 'Inflating Strang-Duhamel coefficient 5/6 to 20.0 destroys small-field coercivity at delta = 0.31',
      run: () => {
        const bad = evaluateFpIncludedAlias16UvIv(
          'mutant',
          2,
          bz.c_alias_16_zero_iv,
          0.31,
          0.1,
          fpBz.c_fp_quad_lo_ub,
          fpBz.delta_gribov_iv,
          tsKp.lnMuD4All.hi,
          20.0,
        )
        assertMutantRejected(() => bad.c0NlBosonLo > 0, 'M08_unabsorbed_strang_uv')
      },
    },
    {
      id: 'M09',
      name: 'degraded_s3_gap_kills_su2_strong_push',
      description: 'Degrading S^3 linear-tilt spectral gap from 2.999 to 1.50 breaks SU(2) B_17 + S_13 contraction',
      run: () => {
        const deg = evaluateSu2SimZL6Iv(
          rSu2.b17_s13_certified_beta,
          1.5,
          tsK3.k3SupHi,
          tsM46.maxM4Hi,
          tsM46.maxM6Hi,
          rSu2.a13_bins,
        )
        assertNumericMutantRejected(deg.alpha13_7Upper, tsSu2Best.alpha13_7Upper, 1e-4, 'M09_a13_gap_flow')
        assertMutantRejected(() => deg.b17S13Certified, 'M09_degraded_s3_gap')
      },
    },
    {
      id: 'M10',
      name: 'dual_first_fail_and_collatz_wielandt_exceeds_one',
      description: 'Evaluating SU(2) at dual first-fail beta and perturbing Collatz-Wielandt M_11 upward both exceed unity',
      run: () => {
        assertMutantRejected(() => tsSu2Fail.b17S13Certified, 'M10a_su2_dual_first_fail')
        const cw = collatzWielandt2x2Iv(ivPoint(0.58), ivPoint(0.464), ivPoint(0.11), ivPoint(0.935))
        assertMutantRejected(() => cw.rho.hi < 1, 'M10b_cw_exceeds_1')
      },
    },
  ]

  const mutSummary = await runMutantSuite(mutants)
  const survivors = mutSummary.results
    .filter((r) => !r.killed)
    .map((r) => `${r.id}:${r.name}`)
    .join(',')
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
  check('note.no_private_or_internal_tags', !privateRe.test(noteSrc))
  if (!ALLOW_SMOKE) {
    check('note.sync_c_alias16', noteSrc.includes(bz.c_alias_16_zero_iv.toFixed(3)))
    check('note.sync_c_fp', noteSrc.includes(fpBz.c_fp_zero_iv.toFixed(2)))
    check('note.sync_su2_kp', noteSrc.includes(rKp.su2_kp_beta_c.toFixed(3)))
    check('note.sync_su3_kp', noteSrc.includes(rKp.su3_kp_beta_c.toFixed(3)))
    check('note.sync_su2_beta_c', noteSrc.includes(rSu2.b17_s13_certified_beta.toFixed(3)))
    check('note.sync_su3_beta_c', noteSrc.includes(rSu3.b17_s13_certified_beta.toFixed(3)))
    check('note.sync_su2_uv_single_10', noteSrc.includes(String(Math.round(p3.su2_uv_single_scale_gribov_10pct.beta_uv))))
    check('note.sync_su3_uv_single_10', noteSrc.includes(String(Math.round(p3.su3_uv_single_scale_gribov_10pct.beta_uv))))
    check(
      'note.sync_su2_uv_balaban',
      noteSrc.includes(Math.round(p3.su2_uv_balaban_lnbeta_gribov.beta_uv).toLocaleString('en-US')) ||
        noteSrc.includes(String(Math.round(p3.su2_uv_balaban_lnbeta_gribov.beta_uv))),
    )
    check(
      'note.sync_su3_uv_balaban',
      noteSrc.includes(Math.round(p3.su3_uv_balaban_lnbeta_gribov.beta_uv).toLocaleString('en-US')) ||
        noteSrc.includes(String(Math.round(p3.su3_uv_balaban_lnbeta_gribov.beta_uv))),
    )
  }

  const elapsedMs = (performance.now() - t0).toFixed(1)
  const rssMb = (process.memoryUsage().rss / (1024 * 1024)).toFixed(1)
  console.log(
    `PASS [ym-16to1-coarse-block-fp-ghost-and-window-push] mode=${data.mode} checks=${passedChecks} mutants=${mutSummary.killed}/${mutSummary.total} elapsed=${elapsedMs}ms rss=${rssMb}MB`,
  )
}

await main()

export {}
