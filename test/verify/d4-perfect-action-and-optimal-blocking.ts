// Independent verifier for 4D D_4 Hasenfratz-Niedermayer Perfect Action
// and Convex-Optimized Multi-Path W(F_4) Blocking Kernel:
//   1. Exact W(F_4)-Covariant 3-Weight Blocking Kernel (w_0, w_1, w_2) & 2-Step Balaban RG
//   2. Exact Classical 4D D_4 Hasenfratz-Niedermayer Fixed-Point (Perfect) Action
//   3. Non-Abelian SU(2) Classical Saddle-Point Blocking & Wick-Bubble Rotational-Isotropy Diagnostic
//   4. Lean 4.35.0 Formalization Hygiene & 10 Live Perturbed-Computation Mutants
//
// Usage:
//   tsx test/verify/d4-perfect-action-and-optimal-blocking.ts
//   tsx test/verify/d4-perfect-action-and-optimal-blocking.ts --allow-smoke

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  V221_SU2_BETA_UV_1STEP_NH,
  V221_SU2_BETA_UV_2STEP,
  V221_SU3_BETA_UV_1STEP_NH,
  V221_SU3_BETA_UV_2STEP,
  auditD4ThreeLoopCensusTs,
  certifyCFpQuadLoUbIv,
  certifyCJacWeightedIv,
  certifyCNlWeightedIv,
  certifyGribovNhHorizonWeightedIv,
  certifyJacHorizonWeightedIv,
  computeKernelMomentsIv,
  computeMuHaarIvTs,
  evalNonHermitianFpBoundsWeightedIv,
  evaluate2StepWeightedTs,
  verifyVoronoiKernelD4Ts,
  verifyWeightedSu2PolarBlockMapTs,
  type KernelRat,
} from '../../code/compute/physics/d4-perfect-action-and-optimal-blocking'
import {
  assertMutantRejected,
  runMutantSuite,
  type MutantCase,
} from '../../code/verify/mutant'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT = path.resolve(__dirname, '../..')

const ALLOW_SMOKE = process.argv.includes('--allow-smoke')
const RUST_DIR = path.join(ROOT, 'code/compute/physics/d4-perfect-action-and-optimal-blocking-rust')
const JSON_PATH = path.join(RUST_DIR, ALLOW_SMOKE ? 'results-smoke.json' : 'results-full.json')
const SMOKE_JSON_PATH = path.join(RUST_DIR, 'results-smoke.json')
const FULL_JSON_PATH = path.join(RUST_DIR, 'results-full.json')
const RUST_MAIN_PATH = path.join(RUST_DIR, 'src/main.rs')
const CARGO_PATH = path.join(RUST_DIR, 'Cargo.toml')
const TS_ENGINE_PATH = path.join(ROOT, 'code/compute/physics/d4-perfect-action-and-optimal-blocking.ts')
const LEAN_PATH = path.join(ROOT, 'code/proof/Vibe/D4PerfectActionAndOptimalBlocking.lean')
const NOTE_PATH = path.join(ROOT, 'note/d4-perfect-action-and-optimal-blocking.md')

let passedChecks = 0
function check(label: string, cond: boolean, detail?: string): void {
  if (!cond) {
    throw new Error(`FAIL [${label}]${detail ? `: ${detail}` : ''}`)
  }
  passedChecks++
}

function assertClose(label: string, actual: number, expected: number, absTol = 1e-9, relTol = 1e-12): void {
  const err = Math.abs(actual - expected)
  const limit = Math.max(absTol, relTol * Math.abs(expected))
  if (!Number.isFinite(actual) || !Number.isFinite(expected) || err > limit) {
    throw new Error(
      `PARITY FAIL [${label}]: actual=${actual} expected=${expected} |diff|=${err.toExponential(3)} > limit=${limit.toExponential(3)}`,
    )
  }
  passedChecks++
}

interface RustRg2Summary {
  n_colors: number
  beta_uv_1step_nh: number
  beta_uv_2step: number
  beta_uv_2step_first_fail: number
  delta_0_opt: number
  delta_gribov_nh: number
  delta_jac_horizon: number
  r_adm_max: number
  c_nl_at_d0: number
  c_jac_1loop_at_008: number
  step1_beta_out_lo: number
  step1_r_out_hi: number
  step1_peierls_lo: number
  step1_coercivity_ratio_lo: number
  step2_beta_out_lo: number
  step2_r_out_hi: number
  step2_peierls_lo: number
  step2_coercivity_ratio_lo: number
  reduction_vs_v221_ratio: number
  beta_uv_2step_fine_1e4: number
  beta_uv_2step_fine_1e4_first_fail: number
  delta_0_opt_fine_1e4: number
  c_nl_at_d0_fine_1e4: number
  step1_r_out_hi_fine_1e4: number
}

interface RustKernelCert {
  label: string
  p0: number
  p1: number
  p2: number
  q: number
  w0: number
  w1: number
  w2: number
  mean_l: number
  mean_l2: number
  bch_lead: number
  mean_l3: number
  l_max: number
  e_coeff: number
  parseval_w2: number
  k_block2: number
  k_gh: number
  c_alias_16_iv: number
  alias_bz_boxes: number
  alias_bz_min_piv: number
  c_fp_zero_iv: number
  fp_bz_boxes: number
  fp_g_diag_ub: number
  c_fp_quad_lo_ub: number
  direct_192_all8_certified: boolean
  direct_192_min_piv: number
  su2: RustRg2Summary
  su3: RustRg2Summary
}

interface RustLiveJac {
  n_colors: number
  flat_sigma_single: number
  max_unitarity_err: number
  max_gauge_cov_err: number
  max_jac_fd_err: number
  live_nl_ratio_at_008: number
  certified_c_nl_at_008: number
  live_jac_shift_per_delta_sq: number
  certified_c_jac_link_ub: number
  all_bounds_verified: boolean
}

interface RustDispPoint {
  direction: string
  k_norm: number
  e_continuum: number
  e_z4_bare: number
  e_d4_bare: number
  e_d4_perfect: number
  rel_err_z4_bare: number
  rel_err_d4_bare: number
  rel_err_d4_perfect: number
}

interface RustShellPoint {
  r_sq: number
  r_euclid: number
  r_in_nn_units: number
  multiplicity: number
  rho_abs_max: number
  rho_rel_to_origin: number
}

interface RustWickBubblePoint {
  action_label: string
  lattice_type: string
  m_0pp: number
  m_2pp_e: number
  m_2pp_t2: number
  ratio_2pp_over_0pp: number
  spin2_isotropy_ratio_e_over_t2: number
  spin2_splitting_abs: number
  disp_isotropy_110_over_100: number
  disp_anisotropy_abs: number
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
    weighted_wf4_kernel_strictly_beats_v221_su2_and_su3: boolean
    continuous_bz_pure_iv_zero_clamps_certified: boolean
    classical_d4_perfect_action_exact_dispersion_verified: boolean
    su2_saddle_point_gauge_invariance_verified: boolean
    free_constituent_gluon_wick_bubble_isotropy_verified: boolean
    nonperturbative_mc_glueball_spectrum_computed: boolean
    all_orders_quantum_perfect_action_constructed: boolean
    continuum_4d_ym_mass_gap_proved: boolean
  }
  part1_optimal_wf4_blocking_kernel: {
    v221_baselines: {
      su2_beta_uv_2step: number
      su3_beta_uv_2step: number
      su2_beta_uv_1step_nh: number
      su3_beta_uv_1step_nh: number
      ln_mu_d4_all_hi: number
    }
    b4_shell_ladder_boxes: number
    b4_shell_ladder_min_piv: number
    uniform_baseline: RustKernelCert
    optimal_kernel: RustKernelCert
    pareto_frontier: RustKernelCert[]
    live_l4_jacobian_su2: RustLiveJac
    live_l4_jacobian_su3: RustLiveJac
  }
  part2_d4_hasenfratz_niedermayer_perfect_action: {
    u_vor_alias_zero_err: number
    u_vor_partition_unity_err: number
    rg_fixed_point_residual_d4: number
    kappa_opt_d4: number
    kappa_opt_z4: number
    gamma_loc_d4_per_nn: number
    gamma_loc_z4_per_nn: number
    gamma_loc_d4_per_vsite: number
    gamma_loc_z4_per_vsite: number
    envelope_c_d4: number
    envelope_c_z4: number
    max_disp_err_z4_bare: number
    max_disp_err_d4_bare: number
    max_disp_err_d4_perfect: number
    dispersion_table: RustDispPoint[]
    d4_shells: RustShellPoint[]
    z4_shells: RustShellPoint[]
  }
  part3_nonabelian_saddle_and_wick_bubble_isotropy: {
    n_tris_per_site: number
    n_rhombi_per_site: number
    n_twisted6_per_site: number
    continuum_rhom_ratio: number
    continuum_tw6_ratio: number
    grad_fd_rel_err: number
    saddle_gauge_invariance_err: number
    saddle_max_grad_inf: number
    kappa_nonabelian: number
    fitted_c1_tri: number
    fitted_c2_rhom: number
    fitted_c3_tw6: number
    continuum_norm_sum: number
    wilson_fp_residual_train: number
    perfect_fit_fp_residual_train: number
    residual_improvement_ratio_train: number
    wilson_fp_residual_heldout: number
    perfect_fit_fp_residual_heldout: number
    residual_improvement_ratio_heldout: number
    wick_bubble_z4_wilson: RustWickBubblePoint
    wick_bubble_d4_wilson: RustWickBubblePoint
    wick_bubble_d4_fitted_3loop: RustWickBubblePoint
    wick_bubble_d4_exact_fp: RustWickBubblePoint
  }
}

function kernelRatOf(kc: RustKernelCert): KernelRat {
  return { p0: kc.p0, p1: kc.p1, p2: kc.p2, q: kc.q }
}

function verifyKernelParity(tag: string, kc: RustKernelCert, lnMuHi: number, isSmoke: boolean): void {
  const k = kernelRatOf(kc)
  check(`${tag}.normalized`, kc.p0 + 12 * kc.p1 + 3 * kc.p2 === kc.q && kc.q > 0)
  check(`${tag}.nonnegative`, kc.p0 >= 0 && kc.p1 >= 0 && kc.p2 >= 0)
  const m = computeKernelMomentsIv(k)
  assertClose(`${tag}.w0`, kc.p0 / kc.q, kc.w0, 1e-12)
  assertClose(`${tag}.w1`, kc.p1 / kc.q, kc.w1, 1e-12)
  assertClose(`${tag}.w2`, kc.p2 / kc.q, kc.w2, 1e-12)
  assertClose(`${tag}.mean_l`, 0.5 * (m.meanL.lo + m.meanL.hi), kc.mean_l, 1e-11)
  assertClose(`${tag}.mean_l2`, 0.5 * (m.meanL2.lo + m.meanL2.hi), kc.mean_l2, 1e-11)
  assertClose(`${tag}.bch_lead`, 0.5 * (m.bchLead.lo + m.bchLead.hi), kc.bch_lead, 1e-11)
  assertClose(`${tag}.mean_l3`, 0.5 * (m.meanL3.lo + m.meanL3.hi), kc.mean_l3, 1e-11)
  check(`${tag}.l_max`, m.lMax === kc.l_max)
  assertClose(`${tag}.e_coeff`, 0.5 * (m.eCoeff.lo + m.eCoeff.hi), kc.e_coeff, 1e-11)
  assertClose(`${tag}.parseval_w2`, 0.5 * (m.parsevalW2.lo + m.parsevalW2.hi), kc.parseval_w2, 1e-11)
  assertClose(`${tag}.k_block2`, 0.5 * (m.kBlock2.lo + m.kBlock2.hi), kc.k_block2, 1e-11)
  assertClose(`${tag}.k_gh`, 0.5 * (m.kGh.lo + m.kGh.hi), kc.k_gh, 1e-11)

  // Verify exact proven linear-in-(w_1, w_2) cross-term C_FP^lo(w) formula
  const tsCFpQuad = certifyCFpQuadLoUbIv(k, kc.fp_g_diag_ub, kc.c_fp_zero_iv)
  assertClose(`${tag}.c_fp_quad_lo_ub`, tsCFpQuad, kc.c_fp_quad_lo_ub, 1e-10)

  check(
    `${tag}.bz_pure_iv_certified`,
    kc.c_alias_16_iv > 0 &&
      kc.alias_bz_boxes > 100 &&
      kc.alias_bz_min_piv > 0 &&
      kc.c_fp_zero_iv > 0 &&
      kc.fp_bz_boxes > 100,
  )
  // Direct 192x192 Cholesky across all 8 coarse Bloch sectors MUST be literally certified in full mode,
  // and honestly reported as false / 0.0 when skipped in smoke mode.
  if (isSmoke) {
    check(`${tag}.direct_192_honest_smoke`, kc.direct_192_all8_certified === false && kc.direct_192_min_piv === 0)
  } else {
    check(`${tag}.direct_192_certified_full`, kc.direct_192_all8_certified === true && kc.direct_192_min_piv > 0)
  }

  const tsGribovNh = certifyGribovNhHorizonWeightedIv(kc.c_fp_zero_iv, m.kGh)
  for (const [gTag, rg] of [
    ['su2', kc.su2],
    ['su3', kc.su3],
  ] as const) {
    assertClose(`${tag}.${gTag}.delta_gribov_nh`, tsGribovNh, rg.delta_gribov_nh, 1e-12)
    const tsJacHoriz = certifyJacHorizonWeightedIv(rg.n_colors, k)
    assertClose(`${tag}.${gTag}.delta_jac_horizon`, tsJacHoriz, rg.delta_jac_horizon, 1e-12)
    assertClose(`${tag}.${gTag}.r_adm_max`, Math.min(tsGribovNh, tsJacHoriz), rg.r_adm_max, 1e-12)

    const tsCNl = certifyCNlWeightedIv(rg.n_colors, rg.delta_0_opt, k)
    check(`${tag}.${gTag}.c_nl_exists`, tsCNl !== null)
    assertClose(`${tag}.${gTag}.c_nl_at_d0`, tsCNl!, rg.c_nl_at_d0, 1e-9)

    const tsCNlFine = certifyCNlWeightedIv(rg.n_colors, rg.delta_0_opt_fine_1e4, k)
    check(`${tag}.${gTag}.c_nl_fine_exists`, tsCNlFine !== null)
    assertClose(`${tag}.${gTag}.c_nl_at_d0_fine`, tsCNlFine!, rg.c_nl_at_d0_fine_1e4, 1e-9)

    const tsJac008 = certifyCJacWeightedIv(rg.n_colors, 0.08, k)
    check(`${tag}.${gTag}.c_jac_exists`, tsJac008 !== null)
    assertClose(`${tag}.${gTag}.c_jac_1loop_008`, tsJac008!.c1Loop, rg.c_jac_1loop_at_008, 1e-9)

    check(
      `${tag}.${gTag}.ordering`,
      rg.beta_uv_1step_nh > 0 &&
        rg.beta_uv_1step_nh < rg.beta_uv_2step &&
        rg.beta_uv_2step_first_fail === rg.beta_uv_2step - 1 &&
        rg.beta_uv_2step_fine_1e4 <= rg.beta_uv_2step &&
        rg.beta_uv_2step_fine_1e4_first_fail === rg.beta_uv_2step_fine_1e4 - 1 &&
        rg.step1_r_out_hi < rg.r_adm_max &&
        rg.step1_r_out_hi_fine_1e4 < rg.r_adm_max &&
        rg.step1_peierls_lo >= 1.0 &&
        rg.step2_peierls_lo >= 1.0,
    )

    // 10^-3 v2.21.0-matched grid pass & dual fail
    const tsPass = evaluate2StepWeightedTs(
      rg.n_colors,
      k,
      kc.c_alias_16_iv,
      kc.c_fp_zero_iv,
      kc.c_fp_quad_lo_ub,
      rg.beta_uv_2step,
      rg.delta_0_opt,
      rg.delta_gribov_nh,
      rg.delta_jac_horizon,
      rg.c_jac_1loop_at_008,
      lnMuHi,
    )
    check(`${tag}.${gTag}.ts_2step_pass`, tsPass.ok)
    assertClose(`${tag}.${gTag}.s1_beta_out`, tsPass.step1BetaOutLo!, rg.step1_beta_out_lo, 1e-9, 1e-12)
    assertClose(`${tag}.${gTag}.s1_r_out`, tsPass.step1ROutHi!, rg.step1_r_out_hi, 1e-9, 1e-12)
    assertClose(`${tag}.${gTag}.s1_peierls`, tsPass.step1PeierlsLo!, rg.step1_peierls_lo, 1e-9, 1e-12)
    assertClose(`${tag}.${gTag}.s2_beta_out`, tsPass.step2BetaOutLo!, rg.step2_beta_out_lo, 1e-9, 1e-12)
    assertClose(`${tag}.${gTag}.s2_r_out`, tsPass.step2ROutHi!, rg.step2_r_out_hi, 1e-9, 1e-12)
    assertClose(`${tag}.${gTag}.s2_peierls`, tsPass.step2PeierlsLo!, rg.step2_peierls_lo, 1e-9, 1e-12)

    const tsFail = evaluate2StepWeightedTs(
      rg.n_colors,
      k,
      kc.c_alias_16_iv,
      kc.c_fp_zero_iv,
      kc.c_fp_quad_lo_ub,
      rg.beta_uv_2step_first_fail,
      rg.delta_0_opt,
      rg.delta_gribov_nh,
      rg.delta_jac_horizon,
      rg.c_jac_1loop_at_008,
      lnMuHi,
    )
    check(`${tag}.${gTag}.ts_2step_first_fail`, !tsFail.ok)

    // Refined 10^-4 grid pass & dual fail
    const tsPassFine = evaluate2StepWeightedTs(
      rg.n_colors,
      k,
      kc.c_alias_16_iv,
      kc.c_fp_zero_iv,
      kc.c_fp_quad_lo_ub,
      rg.beta_uv_2step_fine_1e4,
      rg.delta_0_opt_fine_1e4,
      rg.delta_gribov_nh,
      rg.delta_jac_horizon,
      rg.c_jac_1loop_at_008,
      lnMuHi,
    )
    check(`${tag}.${gTag}.ts_2step_fine_pass`, tsPassFine.ok)
    assertClose(`${tag}.${gTag}.s1_r_out_fine`, tsPassFine.step1ROutHi!, rg.step1_r_out_hi_fine_1e4, 1e-9, 1e-12)

    const tsFailFine = evaluate2StepWeightedTs(
      rg.n_colors,
      k,
      kc.c_alias_16_iv,
      kc.c_fp_zero_iv,
      kc.c_fp_quad_lo_ub,
      rg.beta_uv_2step_fine_1e4_first_fail,
      rg.delta_0_opt_fine_1e4,
      rg.delta_gribov_nh,
      rg.delta_jac_horizon,
      rg.c_jac_1loop_at_008,
      lnMuHi,
    )
    check(`${tag}.${gTag}.ts_2step_fine_first_fail`, !tsFailFine.ok)
  }
}

async function main(): Promise<void> {
  const t0 = performance.now()
  const raw = fs.readFileSync(JSON_PATH, 'utf8')
  const data = JSON.parse(raw) as RustOutput

  // ===============================================================================================
  // GATE 1: SCHEMA, EPISTEMIC HONESTY & STATIC RUST / TS / LEAN / PRIVACY / EM-DASH HYGIENE
  // ===============================================================================================
  check('schema.exact', data.schema === 'vibe.d4_perfect_action_and_optimal_blocking.v1')
  check('mode.matches_flag', data.mode === (ALLOW_SMOKE ? 'smoke' : 'full'))
  check(
    'flags.pure_iv_safe_zero_prng',
    data.pure_interval_certifications && data.zero_unsafe_code && data.zero_hashmap && data.zero_prng,
  )
  check('runtime.positive', data.elapsed_sec > 0 && Number.isFinite(data.elapsed_sec))

  const eb = data.epistemic_boundaries
  check('tier_a.beats_v221', eb.weighted_wf4_kernel_strictly_beats_v221_su2_and_su3 === true)
  check('tier_a.continuous_bz_iv', eb.continuous_bz_pure_iv_zero_clamps_certified === true)
  check('tier_a.perfect_action_disp', eb.classical_d4_perfect_action_exact_dispersion_verified === true)
  check('tier_a.saddle_gauge_inv', eb.su2_saddle_point_gauge_invariance_verified === true)
  check('tier_a.wick_bubble_isotropy', eb.free_constituent_gluon_wick_bubble_isotropy_verified === true)
  check('tier_c.no_mc_glueball', eb.nonperturbative_mc_glueball_spectrum_computed === false)
  check('tier_c.quantum_perfect_open', eb.all_orders_quantum_perfect_action_constructed === false)
  check('tier_c.clay_millennium_open', eb.continuum_4d_ym_mass_gap_proved === false)

  const rustMainSrc = fs.readFileSync(RUST_MAIN_PATH, 'utf8')
  const cargoSrc = fs.readFileSync(CARGO_PATH, 'utf8')
  const tsEngineSrc = fs.readFileSync(TS_ENGINE_PATH, 'utf8')
  const selfSrc = fs.readFileSync(__filename, 'utf8')
  const leanSrc = fs.readFileSync(LEAN_PATH, 'utf8')

  check('rust.forbid_unsafe', rustMainSrc.includes('#![forbid(unsafe_code)]'))
  check('rust.deny_warnings', rustMainSrc.includes('#![deny(warnings)]'))
  const rustCodeOnly = rustMainSrc
    .split('\n')
    .filter((l) => !l.trim().startsWith('//'))
    .join('\n')
  check('rust.no_hashmap', !/\bHashMap\b|\bHashSet\b/.test(rustCodeOnly))
  const curatedDepsAllowlist = new Set([
    'base',
    'serde',
    'serde_json',
    'nalgebra',
    'faer',
    'num-complex',
    'num-bigint',
    'num-rational',
    'num-traits',
    'half',
    'rand',
    'rand_chacha',
    'rayon',
    'clap',
    'sha2',
  ])
  const depsSectionMatch = cargoSrc.match(/\[dependencies\]([\s\S]*?)(?:\n\[|$)/)
  const declaredDeps = (depsSectionMatch?.[1] ?? '')
    .split('\n')
    .map((line) => line.replace(/#.*/, '').trim())
    .filter((line) => line.length > 0 && line.includes('='))
    .map((line) => line.split('=')[0]!.trim().split('.')[0]!.trim())
  const disallowedDeps = declaredDeps.filter((dep) => !curatedDepsAllowlist.has(dep))
  check(
    'rust.curated_standard_deps',
    declaredDeps.length > 0 && disallowedDeps.length === 0,
    disallowedDeps.length > 0 ? `disallowed deps: ${disallowedDeps.join(', ')}` : undefined,
  )
  const randomRe = new RegExp('Math\\.' + 'random')
  check('ts.zero_prng_calls', !randomRe.test(tsEngineSrc) && !randomRe.test(selfSrc))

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
  const thmMatches = leanSrc.match(/^theorem thm_dpab_/gm) ?? []
  check('lean.five_headline_theorems', thmMatches.length === 5, `found ${thmMatches.length}`)

  const privateRe = new RegExp(
    ['/Us' + 'ers/', '\\.work' + 'tree/', 'note/pro' + 'ject/', 'mac-mi' + 'ni', 'MacBo' + 'ok'].join('|'),
  )
  check('hygiene.no_private_literals_code', !privateRe.test(leanSrc + rustMainSrc + tsEngineSrc + selfSrc))
  check('hygiene.no_private_literals_json', !privateRe.test(raw))
  const emDash = String.fromCharCode(0x2014)
  check(
    'hygiene.no_em_dashes_code',
    !rustMainSrc.includes(emDash) && !tsEngineSrc.includes(emDash) && !leanSrc.includes(emDash) && !selfSrc.includes(emDash),
  )
  if (fs.existsSync(SMOKE_JSON_PATH)) {
    check('hygiene.no_private_literals_smoke', !privateRe.test(fs.readFileSync(SMOKE_JSON_PATH, 'utf8')))
  }
  if (fs.existsSync(FULL_JSON_PATH)) {
    check('hygiene.no_private_literals_full', !privateRe.test(fs.readFileSync(FULL_JSON_PATH, 'utf8')))
  }
  if (fs.existsSync(NOTE_PATH)) {
    const noteSrc = fs.readFileSync(NOTE_PATH, 'utf8')
    check('hygiene.no_private_literals_note', !privateRe.test(noteSrc))
    check('hygiene.no_em_dashes_note', !noteSrc.includes(emDash))
  }

  // ===============================================================================================
  // GATE 2: PART 1 - EXACT W(F_4) 3-WEIGHT KERNEL MOMENTS, PURE-IV BZ & 2-STEP BALABAN RG PARITY
  // ===============================================================================================
  const p1 = data.part1_optimal_wf4_blocking_kernel
  const tsMu = computeMuHaarIvTs()
  check(
    'p1.v221_baselines',
    p1.v221_baselines.su2_beta_uv_2step === V221_SU2_BETA_UV_2STEP &&
      p1.v221_baselines.su3_beta_uv_2step === V221_SU3_BETA_UV_2STEP &&
      p1.v221_baselines.su2_beta_uv_1step_nh === V221_SU2_BETA_UV_1STEP_NH &&
      p1.v221_baselines.su3_beta_uv_1step_nh === V221_SU3_BETA_UV_1STEP_NH,
  )
  assertClose('p1.ln_mu_d4_all_hi', tsMu.lnMuAll.hi, p1.v221_baselines.ln_mu_d4_all_hi, 1e-11)
  check('p1.b4_ladder', p1.b4_shell_ladder_boxes > 100000 && p1.b4_shell_ladder_min_piv > 0)

  const uni = p1.uniform_baseline
  const opt = p1.optimal_kernel
  const uniMoments = computeKernelMomentsIv(kernelRatOf(uni))
  assertClose('p1.uniform_tree_load_cross_is_3', 0.5 * (uniMoments.treeLoadCross16.lo + uniMoments.treeLoadCross16.hi), 3.0, 1e-12)
  check(
    'p1.uniform_reproduces_v221_exact',
    uni.p0 === 1 &&
      uni.p1 === 1 &&
      uni.p2 === 1 &&
      uni.q === 16 &&
      uni.su2.beta_uv_1step_nh === V221_SU2_BETA_UV_1STEP_NH &&
      uni.su3.beta_uv_1step_nh === V221_SU3_BETA_UV_1STEP_NH &&
      uni.su2.beta_uv_2step === V221_SU2_BETA_UV_2STEP &&
      uni.su3.beta_uv_2step === V221_SU3_BETA_UV_2STEP,
  )
  check(
    'p1.optimal_strictly_beats_v221_both_grids',
    opt.label === 'balanced_8_1_0_over_20' &&
      opt.p0 === 8 &&
      opt.p1 === 1 &&
      opt.p2 === 0 &&
      opt.q === 20 &&
      opt.su2.beta_uv_2step < 20000 &&
      opt.su3.beta_uv_2step < 34000 &&
      opt.su2.beta_uv_2step_fine_1e4 < 19000 &&
      opt.su3.beta_uv_2step_fine_1e4 < 32500 &&
      opt.su2.beta_uv_2step_fine_1e4 < uni.su2.beta_uv_2step_fine_1e4 &&
      opt.su3.beta_uv_2step_fine_1e4 < uni.su3.beta_uv_2step_fine_1e4 &&
      opt.su2.reduction_vs_v221_ratio > 1.40 &&
      opt.su3.reduction_vs_v221_ratio > 1.42 &&
      opt.su2.delta_jac_horizon > uni.su2.delta_jac_horizon &&
      opt.su3.delta_jac_horizon > uni.su3.delta_jac_horizon &&
      opt.e_coeff < uni.e_coeff,
  )
  check(
    'p1.frontier_labels_clean',
    p1.pareto_frontier.some((k) => k.label === 'integer_moment_12_1_0_over_24') &&
      !p1.pareto_frontier.some((k) => k.label === 'optimal_wf4_kernel'),
  )

  verifyKernelParity('p1.uniform', uni, tsMu.lnMuAll.hi, ALLOW_SMOKE)
  verifyKernelParity('p1.optimal', opt, tsMu.lnMuAll.hi, ALLOW_SMOKE)
  check('p1.pareto_len', p1.pareto_frontier.length >= 5)
  for (const kc of p1.pareto_frontier) {
    verifyKernelParity(`p1.pareto.${kc.label}`, kc, tsMu.lnMuAll.hi, ALLOW_SMOKE)
  }

  for (const [tag, jac] of [
    ['su2', p1.live_l4_jacobian_su2],
    ['su3', p1.live_l4_jacobian_su3],
  ] as const) {
    const kOpt = kernelRatOf(opt)
    const tsCNl008 = certifyCNlWeightedIv(jac.n_colors, 0.08, kOpt)
    const tsCJac008 = certifyCJacWeightedIv(jac.n_colors, 0.08, kOpt)
    check(`p1.live_jac.${tag}.ts_exists`, tsCNl008 !== null && tsCJac008 !== null)
    assertClose(`p1.live_jac.${tag}.c_nl_008`, tsCNl008!, jac.certified_c_nl_at_008, 1e-9)
    assertClose(`p1.live_jac.${tag}.c_jac_link`, tsCJac008!.cLink, jac.certified_c_jac_link_ub, 1e-9)
    check(
      `p1.live_jac.${tag}.verified`,
      jac.all_bounds_verified &&
        jac.flat_sigma_single > 0.5 &&
        jac.max_unitarity_err < 1e-13 &&
        jac.max_gauge_cov_err < 1e-13 &&
        jac.max_jac_fd_err < 1e-9 &&
        jac.live_nl_ratio_at_008 <= jac.certified_c_nl_at_008 &&
        jac.live_jac_shift_per_delta_sq <= jac.certified_c_jac_link_ub,
    )
  }
  const tsPolarOpt = verifyWeightedSu2PolarBlockMapTs(0.06, kernelRatOf(opt))
  const tsPolarUni = verifyWeightedSu2PolarBlockMapTs(0.06, kernelRatOf(uni))
  check('p1.ts_su2_polar_opt_and_uni', tsPolarOpt.holds && tsPolarUni.holds && tsPolarOpt.cNlUb < tsPolarUni.cNlUb)

  // ===============================================================================================
  // GATE 3: PART 2 - EXACT 4D D_4 HASENFRATZ-NIEDERMAYER PERFECT ACTION PARITY
  // ===============================================================================================
  const p2 = data.part2_d4_hasenfratz_niedermayer_perfect_action
  const tsVor = verifyVoronoiKernelD4Ts()
  check(
    'p2.voronoi_double_zeros_and_unity',
    tsVor.u0Err < 1e-14 &&
      tsVor.maxAliasZeroErr < 1e-14 &&
      tsVor.partitionUnityErr < 1e-14 &&
      p2.u_vor_alias_zero_err < 1e-14 &&
      p2.u_vor_partition_unity_err < 1e-14,
  )
  check('p2.rg_fixed_point_residual', p2.rg_fixed_point_residual_d4 > 0 && p2.rg_fixed_point_residual_d4 < 1e-5)
  check(
    'p2.dispersion_hierarchy',
    p2.max_disp_err_d4_perfect < 1e-5 &&
      p2.max_disp_err_d4_perfect * 1000 < p2.max_disp_err_d4_bare &&
      p2.max_disp_err_d4_bare * 5 < p2.max_disp_err_z4_bare &&
      p2.dispersion_table.length >= 12,
  )
  for (const dp of p2.dispersion_table) {
    check(
      `p2.disp.${dp.direction}.${dp.k_norm}`,
      dp.rel_err_d4_perfect < 1e-5 &&
        dp.rel_err_d4_perfect < dp.rel_err_d4_bare &&
        dp.rel_err_d4_bare < dp.rel_err_z4_bare,
    )
  }
  check(
    'p2.locality_both_scalings',
    p2.envelope_c_d4 === 1.0 &&
      p2.envelope_c_z4 === 1.0 &&
      p2.gamma_loc_d4_per_nn > 3.5 &&
      p2.gamma_loc_z4_per_nn > 2.9 &&
      p2.gamma_loc_d4_per_nn > p2.gamma_loc_z4_per_nn + 0.4 &&
      p2.gamma_loc_d4_per_vsite > 2.9 &&
      p2.gamma_loc_z4_per_vsite === p2.gamma_loc_z4_per_nn,
  )
  assertClose(
    'p2.vsite_scaling_exact',
    p2.gamma_loc_d4_per_nn * Math.pow(2, -0.25),
    p2.gamma_loc_d4_per_vsite,
    1e-11,
  )
  check('p2.d4_shells_len', p2.d4_shells.length >= 8 && p2.z4_shells.length >= 8)
  for (const sh of p2.d4_shells) {
    if (sh.r_sq > 0) {
      const env = p2.envelope_c_d4 * Math.exp(-p2.gamma_loc_d4_per_nn * sh.r_in_nn_units)
      check(
        `p2.d4_shell_env.r2_${sh.r_sq}`,
        sh.rho_rel_to_origin <= env + 1e-12,
        `rel=${sh.rho_rel_to_origin} > env=${env}`,
      )
    }
  }
  for (const sh of p2.z4_shells) {
    if (sh.r_sq > 0) {
      const env = p2.envelope_c_z4 * Math.exp(-p2.gamma_loc_z4_per_nn * sh.r_in_nn_units)
      check(
        `p2.z4_shell_env.r2_${sh.r_sq}`,
        sh.rho_rel_to_origin <= env + 1e-12,
        `rel=${sh.rho_rel_to_origin} > env=${env}`,
      )
    }
  }

  // ===============================================================================================
  // GATE 4: PART 3 - NON-ABELIAN SU(2) SADDLE-POINT & WICK-BUBBLE ROTATIONAL-ISOTROPY DIAGNOSTIC
  // ===============================================================================================
  const p3 = data.part3_nonabelian_saddle_and_wick_bubble_isotropy
  const tsCensus = auditD4ThreeLoopCensusTs()
  check(
    'p3.three_loop_census_exact',
    tsCensus.nTris === 32 &&
      tsCensus.nRhombi === 48 &&
      tsCensus.nTwisted6 === 48 &&
      p3.n_tris_per_site === 32 &&
      p3.n_rhombi_per_site === 48 &&
      p3.n_twisted6_per_site === 48 &&
      Math.abs(p3.continuum_rhom_ratio - 6.0) < 1e-8 &&
      Math.abs(p3.continuum_tw6_ratio - 24.0) < 1e-8,
  )
  check(
    'p3.saddle_point_train_and_heldout',
    p3.grad_fd_rel_err < 1e-8 &&
      p3.saddle_gauge_invariance_err < 1e-12 &&
      p3.saddle_max_grad_inf < 1e-3 &&
      Math.abs(p3.fitted_c1_tri + 6 * p3.fitted_c2_rhom + 24 * p3.fitted_c3_tw6 - 1.0) < 1e-12 &&
      Math.abs(p3.continuum_norm_sum - 1.0) < 1e-12 &&
      p3.perfect_fit_fp_residual_train < p3.wilson_fp_residual_train &&
      p3.perfect_fit_fp_residual_heldout < p3.wilson_fp_residual_heldout &&
      p3.residual_improvement_ratio_train > (ALLOW_SMOKE ? 10.0 : 50.0) &&
      p3.residual_improvement_ratio_heldout > (ALLOW_SMOKE ? 10.0 : 40.0),
  )

  const wbZ4 = p3.wick_bubble_z4_wilson
  const wbD4W = p3.wick_bubble_d4_wilson
  const wbD43 = p3.wick_bubble_d4_fitted_3loop
  const wbD4P = p3.wick_bubble_d4_exact_fp
  check(
    'p3.wick_bubble_four_actions_honest',
    wbZ4.m_0pp > 0 &&
      wbD4W.m_0pp > 0 &&
      wbD43.m_0pp > 0 &&
      wbD4P.m_0pp > 0 &&
      // Confirm fitted 3-loop c* was genuinely evaluated (distinct from both Wilson and exact G_FP)
      Math.abs(wbD43.m_2pp_e - wbD4P.m_2pp_e) > 1e-2 &&
      Math.abs(wbD43.m_2pp_e - wbD4W.m_2pp_e) > 1e-2 &&
      // Fitted 3-loop beats cubic Z^4 on spin-2 splitting
      wbD43.spin2_splitting_abs < wbZ4.spin2_splitting_abs &&
      // Exact infinite-range G_FP beats bare D_4 Wilson beats cubic Z^4 Wilson
      wbD4P.spin2_splitting_abs < wbD4W.spin2_splitting_abs &&
      wbD4W.spin2_splitting_abs < wbZ4.spin2_splitting_abs &&
      wbD4P.spin2_splitting_abs * 500 < wbZ4.spin2_splitting_abs &&
      wbD4P.disp_anisotropy_abs < wbD4W.disp_anisotropy_abs &&
      wbD4W.disp_anisotropy_abs < wbZ4.disp_anisotropy_abs &&
      wbD4P.disp_anisotropy_abs * 500 < wbZ4.disp_anisotropy_abs,
  )

  // ===============================================================================================
  // GATE 5: 10/10 LIVE PERTURBED-COMPUTATION MUTANTS KILLED (ZERO JSON-TAMPER MUTANTS!)
  // ===============================================================================================
  const kOpt = kernelRatOf(opt)
  const kUni = kernelRatOf(uni)
  const mOpt = computeKernelMomentsIv(kOpt)
  const lnMuHi = tsMu.lnMuAll.hi

  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'unnormalized_wf4_kernel_rejected',
      description: 'Supplying unnormalized W(F_4) weights (p0+12*p1+3*p2 != q) is rejected by computeKernelMomentsIv',
      run: () => {
        assertMutantRejected(
          () => computeKernelMomentsIv({ p0: 8, p1: 2, p2: 0, q: 20 }),
          'M01_unnormalized_wf4_kernel',
        )
      },
    },
    {
      id: 'M02',
      name: 'nonhermitian_fp_past_optimal_gribov_horizon',
      description: 'Pushing delta = 0.12 past delta_Gribov_NH(w_*) = 0.1069 drives Fan-Hoffman floor negative',
      run: () => {
        assertMutantRejected(
          () => evalNonHermitianFpBoundsWeightedIv(opt.c_fp_zero_iv, mOpt.kGh, 0.12, 0.12).fhLo > 0,
          'M02_fp_past_optimal_horizon',
        )
      },
    },
    {
      id: 'M03',
      name: 'excessive_delta_exceeds_weighted_polar_disk',
      description: 'Evaluating certifyCNlWeightedIv(3, 0.25, w_*) past real-axis polar invertibility disk returns null',
      run: () => {
        assertMutantRejected(
          () => certifyCNlWeightedIv(3, 0.25, kOpt) !== null,
          'M03_weighted_polar_disk_exceeded',
        )
      },
    },
    {
      id: 'M04',
      name: 'skipping_polar_projection_breaks_su2_unitarity',
      description: 'Skipping polar projection on the optimal weighted SU(2) block map violates unitarity',
      run: () => {
        assertMutantRejected(
          () => verifyWeightedSu2PolarBlockMapTs(0.06, kOpt, true).holds,
          'M04_skip_polar_projection',
        )
      },
    },
    {
      id: 'M05',
      name: 'su2_optimal_2step_below_fine_threshold',
      description: 'Evaluating optimal kernel SU(2) 2-step RG at beta_UV^(2, 1e-4) - 1 (18,758) fails contract closure',
      run: () => {
        assertMutantRejected(
          () =>
            evaluate2StepWeightedTs(
              2,
              kOpt,
              opt.c_alias_16_iv,
              opt.c_fp_zero_iv,
              opt.c_fp_quad_lo_ub,
              opt.su2.beta_uv_2step_fine_1e4_first_fail,
              opt.su2.delta_0_opt_fine_1e4,
              opt.su2.delta_gribov_nh,
              opt.su2.delta_jac_horizon,
              opt.su2.c_jac_1loop_at_008,
              lnMuHi,
            ).ok,
          'M05_su2_optimal_below_threshold',
        )
      },
    },
    {
      id: 'M06',
      name: 'su3_optimal_2step_below_fine_threshold',
      description: 'Evaluating optimal kernel SU(3) 2-step RG at beta_UV^(2, 1e-4) - 1 (32,020) fails contract closure',
      run: () => {
        assertMutantRejected(
          () =>
            evaluate2StepWeightedTs(
              3,
              kOpt,
              opt.c_alias_16_iv,
              opt.c_fp_zero_iv,
              opt.c_fp_quad_lo_ub,
              opt.su3.beta_uv_2step_fine_1e4_first_fail,
              opt.su3.delta_0_opt_fine_1e4,
              opt.su3.delta_gribov_nh,
              opt.su3.delta_jac_horizon,
              opt.su3.c_jac_1loop_at_008,
              lnMuHi,
            ).ok,
          'M06_su3_optimal_below_threshold',
        )
      },
    },
    {
      id: 'M07',
      name: 'inflated_c_nl_breaks_optimal_r1_contract',
      description: 'Inflating C_nl by 2.5x at SU(2) beta = 19,063 breaks r_1 < r_adm_max contract closure',
      run: () => {
        assertMutantRejected(
          () =>
            evaluate2StepWeightedTs(
              2,
              kOpt,
              opt.c_alias_16_iv,
              opt.c_fp_zero_iv,
              opt.c_fp_quad_lo_ub,
              opt.su2.beta_uv_2step,
              opt.su2.delta_0_opt,
              opt.su2.delta_gribov_nh,
              opt.su2.delta_jac_horizon,
              opt.su2.c_jac_1loop_at_008,
              lnMuHi,
              2.5,
            ).ok,
          'M07_inflated_c_nl_breaks_contract',
        )
      },
    },
    {
      id: 'M08',
      name: 'uniform_v221_fails_at_optimal_su2_threshold',
      description: 'Evaluating uniform v2.21.0 kernel at optimal SU(2) threshold fails, proving strict gain',
      run: () => {
        assertMutantRejected(
          () =>
            evaluate2StepWeightedTs(
              2,
              kUni,
              uni.c_alias_16_iv,
              uni.c_fp_zero_iv,
              uni.c_fp_quad_lo_ub,
              opt.su2.beta_uv_2step,
              uni.su2.delta_0_opt,
              uni.su2.delta_gribov_nh,
              uni.su2.delta_jac_horizon,
              uni.su2.c_jac_1loop_at_008,
              lnMuHi,
            ).ok,
          'M08_uniform_fails_at_optimal_su2',
        )
      },
    },
    {
      id: 'M09',
      name: 'uniform_v221_fails_at_optimal_su3_threshold',
      description: 'Evaluating uniform v2.21.0 kernel at optimal SU(3) threshold fails, proving strict gain',
      run: () => {
        assertMutantRejected(
          () =>
            evaluate2StepWeightedTs(
              3,
              kUni,
              uni.c_alias_16_iv,
              uni.c_fp_zero_iv,
              uni.c_fp_quad_lo_ub,
              opt.su3.beta_uv_2step,
              uni.su3.delta_0_opt,
              uni.su3.delta_gribov_nh,
              uni.su3.delta_jac_horizon,
              uni.su3.c_jac_1loop_at_008,
              lnMuHi,
            ).ok,
          'M09_uniform_fails_at_optimal_su3',
        )
      },
    },
    {
      id: 'M10',
      name: 'corrupted_voronoi_shell4_breaks_alias_zeros',
      description: 'Perturbing the shell-4 weight in u_Vor(p) from 1/4 to 0.35 breaks exact alias zeros',
      run: () => {
        assertMutantRejected(
          () => verifyVoronoiKernelD4Ts(true).maxAliasZeroErr < 1e-2,
          'M10_corrupted_voronoi_shell4',
        )
      },
    },
  ]

  const mutantSummary = await runMutantSuite(mutants)
  const survivedList = mutantSummary.results
    .filter((r) => !r.killed)
    .map((r) => `${r.id}:${r.name}(${r.reason})`)
    .join('; ')
  check(
    'mutants.all_killed',
    mutantSummary.killed === mutants.length && mutantSummary.survived === 0,
    `killed=${mutantSummary.killed}/${mutantSummary.total}${survivedList ? ` survived=[${survivedList}]` : ''}`,
  )

  const rssMb = process.memoryUsage().rss / (1024 * 1024)
  const elapsedMs = performance.now() - t0
  check('budget.rss_under_350mb', rssMb < 350, `rss=${rssMb.toFixed(1)} MB`)
  check('budget.runtime_under_10s', elapsedMs < 10000, `elapsed=${elapsedMs.toFixed(1)} ms`)

  console.log(
    `PASS d4-perfect-action-and-optimal-blocking (${data.mode}): ${passedChecks} checks passed, ${mutantSummary.killed}/${mutantSummary.total} live mutants killed in ${elapsedMs.toFixed(1)} ms (RSS ${rssMb.toFixed(1)} MB)`,
  )
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
