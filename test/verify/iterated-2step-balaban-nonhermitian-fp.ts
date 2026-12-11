// Independent verifier for 4D D_4 Yang-Mills:
//   1. Non-Hermitian A_fluct != 0 Faddeev-Popov Singular-Value Floor
//   2. Exact Nonlinear 16-to-1 Block-Averaging Map Jacobian D Q_block(U)
//   3. Explicit 2-Step Iterated Balaban RG Composition (a -> 2a -> 4a)
//   4. Symanzik-Improved D_4 + 2-Connected Irreducible Cluster Strong-Coupling Push
//
// Usage:
//   tsx test/verify/iterated-2step-balaban-nonhermitian-fp.ts
//   tsx test/verify/iterated-2step-balaban-nonhermitian-fp.ts --allow-smoke

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  BASE_SU2_KP_BETA_C,
  BASE_SU2_UV_HERM_1STEP,
  BASE_SU3_KP_BETA_C,
  BASE_SU3_UV_HERM_1STEP,
  auditD4SymanzikCountsTs,
  certifyCJacBoundsIv,
  certifyCNlUbIv,
  certifyNonHermitianGribovHorizonIv,
  computeMuHaarIvTs,
  evalNonHermitianFpBoundsIv,
  evalSymanzikFp2ConnIvTs,
  evaluate2StepBalabanTs,
  verifySu2NonHermitianLinkFdTs,
  verifySu2PolarBlockMapTs,
} from '../../code/compute/physics/iterated-2step-balaban-nonhermitian-fp'
import {
  assertMutantRejected,
  runMutantSuite,
  type MutantCase,
} from '../../code/verify/mutant'
import { isCuratedRustCargoToml } from '../../code/verify/rust-deps'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT = path.resolve(__dirname, '../..')

const ALLOW_SMOKE = process.argv.includes('--allow-smoke')
const RUST_DIR = path.join(ROOT, 'code/compute/physics/iterated-2step-balaban-nonhermitian-fp-rust')
const JSON_PATH = path.join(RUST_DIR, ALLOW_SMOKE ? 'results-smoke.json' : 'results-full.json')
const SMOKE_JSON_PATH = path.join(RUST_DIR, 'results-smoke.json')
const FULL_JSON_PATH = path.join(RUST_DIR, 'results-full.json')
const RUST_MAIN_PATH = path.join(RUST_DIR, 'src/main.rs')
const RUST_IV_PATH = path.join(RUST_DIR, 'src/iv.rs')
const CARGO_PATH = path.join(RUST_DIR, 'Cargo.toml')
const TS_ENGINE_PATH = path.join(ROOT, 'code/compute/physics/iterated-2step-balaban-nonhermitian-fp.ts')
const LEAN_PATH = path.join(ROOT, 'code/proof/Vibe/Iterated2StepD4BalabanNonHermitianFPAndClusterPush.lean')

let passedChecks = 0
function check(label: string, cond: boolean, detail?: string): void {
  if (!cond) {
    throw new Error(`FAIL [${label}]${detail ? `: ${detail}` : ''}`)
  }
  passedChecks++
}

function assertClose(label: string, actual: number, expected: number, tol = 1e-8): void {
  const err = Math.abs(actual - expected)
  if (!Number.isFinite(actual) || !Number.isFinite(expected) || err > tol) {
    throw new Error(
      `PARITY FAIL [${label}]: actual=${actual} expected=${expected} |diff|=${err.toExponential(3)} > tol=${tol.toExponential(3)}`,
    )
  }
  passedChecks++
}

interface RustFpPoint {
  n_colors: number
  delta_bg: number
  delta_fluct: number
  max_fluct_norm_k: number
  non_hermiticity_rel: number
  lambda_min_herm: number
  sigma_min_live: number
  sym_part_min_eig: number
  delta_m_op_norm: number
  ostrowski_live_floor: number
  ostrowski_an_pen_ub: number
  ostrowski_an_floor: number
  fan_hoffman_an_floor: number
  det_sign: number
  log_abs_det: number
  ostrowski_live_holds: boolean
  fan_hoffman_holds: boolean
}

interface RustLiveL4Fp {
  n_colors: number
  dim_ghost: number
  delta_bg: number
  delta_fluct: number
  non_hermiticity_probe: number
  lambda_min_herm_l4: number
  sigma_min_live_l4: number
  delta_m_op_norm_l4: number
  ostrowski_live_floor_l4: number
  fan_hoffman_uniform_floor_l4: number
  ritz_res_sigma_sq: number
  bounds_verified: boolean
}

interface RustNlPoint {
  n_colors: number
  delta: number
  max_link_norm_k: number
  unitarity_err: number
  det1_err: number
  gauge_cov_err: number
  jac_fd_rel_err: number
  sigma_min_single: number
  sigma_max_single: number
  cond_single: number
  delta_s_jac_single: number
  nl_remainder_norm_k: number
  nl_ratio_over_delta_sq: number
  c_nl_certified_ub: number
  nl_bound_holds: boolean
}

interface RustNlSummary {
  n_colors: number
  n_active_links_single: number
  n_active_links_star12: number
  flat_sigma_single_exact: number
  flat_sigma_min_star12: number
  flat_sigma_max_star12: number
  curved_star12_delta: number
  curved_sigma_min_star12: number
  curved_sigma_max_star12: number
  curved_cond_star12: number
  c_nl_certified_ub_at_012: number
  max_jac_shift_per_delta_sq: number
  c_jac_link_ub: number
  c_jac_1loop_ub: number
  delta_jac_horizon: number
  sweep: RustNlPoint[]
}

interface RustRgStep {
  step_index: number
  scale_label: string
  beta_in: number
  g_sq_in: number
  r_in: number
  r_admissible_max: number
  c0_nl_boson_lo: number
  fp_nh_shift_hi: number
  jac_shift_hi: number
  inherited_error_hi: number
  c_eff_lo: number
  coercivity_ratio_lo: number
  kappa_lf_killing_lo: number
  peierls_rate_lo: number
  beta_out_lo: number
  g_sq_out_hi: number
  e_out_hi: number
  r_out_hi: number
  contract_closed: boolean
}

interface RustRg2 {
  n_colors: number
  delta_gribov_herm: number
  delta_gribov_nh: number
  delta_jac_horizon: number
  r_in_step2_max: number
  c_nl_coarse_factor: number
  beta_uv_1step_herm_v220: number
  beta_uv_1step_nh: number
  beta_uv_2step: number
  beta_uv_2step_first_fail: number
  delta_0_opt: number
  step1: RustRgStep
  step2: RustRgStep
  contract_r1_le_rin2: boolean
  asymptotic_freedom_g0_lt_g1_lt_g2: boolean
  zero_lnbeta_double_spending: boolean
}

interface RustClusterPoint {
  action_label: string
  n_colors: number
  c_tri: number
  c_rhom: number
  beta_c_certified: number
  beta_first_fail: number
  c_opt_weight: number
  lhs_at_c_hi: number
  rhs_at_c_lo: number
  lhs_at_fail_hi: number
  rhs_at_fail_lo: number
  mass_gap_lower_at_c: number
  ratio_vs_v220_kp: number
  negative_control_past_roc_failed: boolean
}

interface RustOutput {
  schema: string
  mode: string
  pure_interval_certifications: boolean
  zero_unsafe_code: boolean
  zero_hashmap: boolean
  zero_prng: boolean
  elapsed_sec: number
  metric_hygiene: {
    su3_frobenius_diam_sq: string
    su3_killing_diam_sq: string
    killing_norm_relation: string
    zero_lnbeta_double_spending: boolean
  }
  epistemic_boundaries: {
    nonhermitian_fluct_fp_singular_value_floor_verified: boolean
    nonlinear_16to1_block_jacobian_and_remainder_verified: boolean
    explicit_2step_a_2a_4a_contract_closure_verified: boolean
    wilson_2conn_fp_cluster_push_beats_v220_kp: boolean
    symanzik_beats_wilson_under_rigorous_l4_linf_su2: boolean
    symanzik_beats_wilson_under_rigorous_l4_linf_su3: boolean
    all_scale_k_to_infinity_nonabelian_rg_proved: boolean
    intermediate_crossover_unconditionally_bridged: boolean
    continuum_4d_ym_mass_gap_proved: boolean
  }
  part1_nonhermitian_fp: {
    c_fp_zero_iv: number
    gamma_gh: number
    k_gh: number
    delta_gribov_herm_iv: number
    delta_gribov_nh_iv: number
    link_fd_rel_err_su2: number
    link_fd_rel_err_su3: number
    block16_sweep_su2: RustFpPoint[]
    block16_sweep_su3: RustFpPoint[]
    live_l4_su2: RustLiveL4Fp
    live_l4_su3: RustLiveL4Fp
  }
  part2_nonlinear_block_jacobian: {
    su2: RustNlSummary
    su3: RustNlSummary
  }
  part3_iterated_2step_balaban_rg: {
    mu_d4_haar: [number, number]
    mu_d4_all: [number, number]
    ln_mu_d4_all: [number, number]
    su2: RustRg2
    su3: RustRg2
  }
  part4_symanzik_2conn_cluster_push: {
    dispersion_audit: {
      n_tris_per_site: number
      n_tris_per_edge: number
      n_rhombi_per_site: number
      n_rhombi_per_edge: number
      n_squares_per_site: number
      n_pillows_2tri_1rhom_per_edge: number
      tri_q2_cubic: number
      rhom_q2_cubic: number
      rhom_to_tri_continuum_ratio: number
      tri_q4_over_q2_cubic: number
      rhom_q4_over_q2_cubic: number
      tri_q4_over_q2_root: number
      rhom_q4_over_q2_root: number
      isotropy_err_q2: number
      isotropy_err_q4_tri: number
      isotropy_err_q4_rhom: number
    }
    polymer_enumeration: {
      n_e_4_total: number
      n_e_4_2conn_2reg: number
      n_e_5_total: number
      n_e_6_total: number
      n_e_6_2conn_2reg: number
      n_e_6_higher_deg: number
    }
    strong_coupling_method_comparison: {
      note: string
      v220_kp_cluster_su2: number
      v220_kp_cluster_su3: number
      v220_dobrushin_cw_uniqueness_su2: number
      v220_dobrushin_cw_uniqueness_su3: number
      mixed_symanzik_holder_norm: string
      rigorous_cluster_winner_su2: string
      rigorous_cluster_winner_su2_beta: number
      rigorous_cluster_winner_su3: string
      rigorous_cluster_winner_su3_beta: number
    }
    v220_kp_baselines: {
      su2_kp_beta_c: number
      su3_kp_beta_c: number
    }
    wilson_2conn_fp_su2: RustClusterPoint
    wilson_2conn_fp_su3: RustClusterPoint
    symanzik_best_su2: RustClusterPoint
    symanzik_best_su3: RustClusterPoint
    symanzik_sweep_su2: RustClusterPoint[]
    symanzik_sweep_su3: RustClusterPoint[]
  }
}

async function main(): Promise<void> {
  const t0 = performance.now()
  const raw = fs.readFileSync(JSON_PATH, 'utf8')
  const data = JSON.parse(raw) as RustOutput

  // ===============================================================================================
  // GATE 1: SCHEMA, METRIC HYGIENE, EPISTEMIC HONESTY & STATIC LEAN/RUST/TS HYGIENE
  // ===============================================================================================
  check('schema.exact', data.schema === 'vibe.iterated_2step_balaban_nonhermitian_fp_and_cluster_push.v1')
  check('mode.matches_flag', data.mode === (ALLOW_SMOKE ? 'smoke' : 'full'))
  check(
    'flags.pure_iv_safe_zero_prng',
    data.pure_interval_certifications && data.zero_unsafe_code && data.zero_hashmap && data.zero_prng,
  )
  check('runtime.under_15s', data.elapsed_sec > 0 && data.elapsed_sec <= 15.0)
  check(
    'metric.frobenius_vs_killing',
    data.metric_hygiene.su3_frobenius_diam_sq === '8*pi^2/3' &&
      data.metric_hygiene.su3_killing_diam_sq === '4*pi^2/3' &&
      data.metric_hygiene.zero_lnbeta_double_spending === true,
  )

  const eb = data.epistemic_boundaries
  check('tier_a.nonherm_fp', eb.nonhermitian_fluct_fp_singular_value_floor_verified === true)
  check('tier_a.nl_block_jac', eb.nonlinear_16to1_block_jacobian_and_remainder_verified === true)
  check('tier_a.2step_rg', eb.explicit_2step_a_2a_4a_contract_closure_verified === true)
  check('tier_a.wilson_2conn_cluster', eb.wilson_2conn_fp_cluster_push_beats_v220_kp === true)
  check(
    'tier_a.candid_symanzik_l4_linf',
    eb.symanzik_beats_wilson_under_rigorous_l4_linf_su2 === false &&
      eb.symanzik_beats_wilson_under_rigorous_l4_linf_su3 === false,
  )
  check('tier_c.all_scale_open', eb.all_scale_k_to_infinity_nonabelian_rg_proved === false)
  check('tier_c.crossover_open', eb.intermediate_crossover_unconditionally_bridged === false)
  check('tier_c.clay_millennium_open', eb.continuum_4d_ym_mass_gap_proved === false)

  const rustMainSrc = fs.readFileSync(RUST_MAIN_PATH, 'utf8')
  const rustIvSrc = fs.readFileSync(RUST_IV_PATH, 'utf8')
  const cargoSrc = fs.readFileSync(CARGO_PATH, 'utf8')
  const tsEngineSrc = fs.readFileSync(TS_ENGINE_PATH, 'utf8')
  const selfSrc = fs.readFileSync(__filename, 'utf8')
  const leanSrc = fs.readFileSync(LEAN_PATH, 'utf8')

  check('rust.forbid_unsafe', rustMainSrc.includes('#![forbid(unsafe_code)]'))
  check('rust.deny_warnings', rustMainSrc.includes('#![deny(warnings)]'))
  const rustCodeOnly = (rustMainSrc + '\n' + rustIvSrc)
    .split('\n')
    .filter((l) => !l.trim().startsWith('//'))
    .join('\n')
  check('rust.no_hashmap', !/\bHashMap\b|\bHashSet\b/.test(rustCodeOnly))
  const cargoCheck = isCuratedRustCargoToml(cargoSrc)
  check(
    'rust.curated_deps',
    cargoCheck.ok,
    cargoCheck.disallowed.length > 0 ? `disallowed: ${cargoCheck.disallowed.join(', ')}` : 'invalid edition',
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
  const thmMatches = leanSrc.match(/^theorem thm_i2s_/gm) ?? []
  check('lean.five_headline_theorems', thmMatches.length === 5, `found ${thmMatches.length}`)

  const privateRe = new RegExp(
    ['/Us' + 'ers/', '\\.work' + 'tree/', 'note/pro' + 'ject/', 'mac-mi' + 'ni', 'MacBo' + 'ok'].join('|'),
  )
  check(
    'hygiene.no_private_literals_code',
    !privateRe.test(leanSrc + rustMainSrc + rustIvSrc + tsEngineSrc + selfSrc),
  )
  check('hygiene.no_private_literals_json', !privateRe.test(raw))
  if (fs.existsSync(SMOKE_JSON_PATH)) {
    check('hygiene.no_private_literals_smoke', !privateRe.test(fs.readFileSync(SMOKE_JSON_PATH, 'utf8')))
  }
  if (fs.existsSync(FULL_JSON_PATH)) {
    check('hygiene.no_private_literals_full', !privateRe.test(fs.readFileSync(FULL_JSON_PATH, 'utf8')))
  }

  // ===============================================================================================
  // GATE 2: PART 1 — NON-HERMITIAN A_fluct != 0 FADDEEV-POPOV SINGULAR-VALUE FLOOR PARITY
  // ===============================================================================================
  const p1 = data.part1_nonhermitian_fp
  const tsHoriz = certifyNonHermitianGribovHorizonIv()
  assertClose('p1.delta_gribov_nh', tsHoriz.deltaGribovNh, p1.delta_gribov_nh_iv, 1e-12)
  assertClose('p1.delta_gribov_herm', tsHoriz.deltaGribovHerm, p1.delta_gribov_herm_iv, 1e-10)
  check('p1.nh_tighter_than_herm', p1.delta_gribov_nh_iv > 0.10 && p1.delta_gribov_nh_iv < p1.delta_gribov_herm_iv)
  check('p1.fd_err_rust', p1.link_fd_rel_err_su2 < 1e-9 && p1.link_fd_rel_err_su3 < 1e-9)
  const tsLinkFd = verifySu2NonHermitianLinkFdTs(0.012, 0.035)
  check('p1.fd_err_ts_su2', tsLinkFd < 1e-9, `tsLinkFd=${tsLinkFd}`)

  for (const [tag, sweep] of [
    ['su2', p1.block16_sweep_su2],
    ['su3', p1.block16_sweep_su3],
  ] as const) {
    check(`p1.sweep.${tag}.len`, sweep.length >= 6)
    for (const pt of sweep) {
      if (pt.delta_fluct === 0) {
        check(`p1.sweep.${tag}.herm_at_0`, pt.non_hermiticity_rel < 1e-14)
      } else {
        check(`p1.sweep.${tag}.genuinely_nonherm.${pt.delta_fluct}`, pt.non_hermiticity_rel > 1e-4)
      }
      const tsB = evalNonHermitianFpBoundsIv(pt.delta_bg, pt.delta_fluct)
      assertClose(`p1.sweep.${tag}.ost_pen.${pt.delta_fluct}`, tsB.ostrowski48PenHi, pt.ostrowski_an_pen_ub, 1e-9)
      assertClose(`p1.sweep.${tag}.ost_an.${pt.delta_fluct}`, tsB.ostrowskiAnLo, pt.ostrowski_an_floor, 1e-9)
      assertClose(`p1.sweep.${tag}.fh_an.${pt.delta_fluct}`, tsB.fanHoffmanLo, pt.fan_hoffman_an_floor, 1e-9)
      check(
        `p1.sweep.${tag}.bounds.${pt.delta_fluct}`,
        pt.det_sign === 1 &&
          pt.ostrowski_live_holds &&
          pt.fan_hoffman_holds &&
          pt.sigma_min_live >= pt.ostrowski_live_floor - 1e-11 &&
          pt.sigma_min_live >= pt.sym_part_min_eig - 1e-11 &&
          pt.sym_part_min_eig >= pt.fan_hoffman_an_floor - 1e-11,
      )
    }
  }

  for (const [tag, dimExp, l4] of [
    ['su2', 384, p1.live_l4_su2],
    ['su3', 1024, p1.live_l4_su3],
  ] as const) {
    const tsB = evalNonHermitianFpBoundsIv(l4.delta_bg, l4.delta_fluct)
    assertClose(`p1.l4.${tag}.fh_floor`, tsB.fanHoffmanLo, l4.fan_hoffman_uniform_floor_l4, 1e-9)
    check(
      `p1.l4.${tag}.verified`,
      l4.dim_ghost === dimExp &&
        l4.non_hermiticity_probe > 1e-4 &&
        l4.bounds_verified &&
        l4.sigma_min_live_l4 >= l4.ostrowski_live_floor_l4 &&
        l4.sigma_min_live_l4 >= l4.fan_hoffman_uniform_floor_l4 &&
        l4.ritz_res_sigma_sq < 1e-5,
    )
  }

  // ===============================================================================================
  // GATE 3: PART 2 — EXACT NONLINEAR 16-TO-1 BLOCK-AVERAGING MAP JACOBIAN PARITY
  // ===============================================================================================
  const p2 = data.part2_nonlinear_block_jacobian
  for (const [tag, nl] of [
    ['su2', p2.su2],
    ['su3', p2.su3],
  ] as const) {
    check(
      `p2.${tag}.star_conditioning`,
      nl.flat_sigma_single_exact > 0.5 &&
        nl.flat_sigma_min_star12 > 0.1 &&
        nl.curved_sigma_min_star12 > 0.1 &&
        nl.curved_cond_star12 < 4.0 &&
        nl.delta_jac_horizon > 0.1,
    )
    assertClose(`p2.${tag}.c_nl_012`, certifyCNlUbIv(nl.n_colors, 0.12), nl.c_nl_certified_ub_at_012, 1e-9)
    const tsJacB = certifyCJacBoundsIv(nl.n_colors, 0.08)
    assertClose(`p2.${tag}.c_jac_link_ub`, tsJacB.cJacLinkUb, nl.c_jac_link_ub, 1e-9)
    assertClose(`p2.${tag}.c_jac_1loop_ub`, tsJacB.cJac1LoopUb, nl.c_jac_1loop_ub, 1e-9)
    check(
      `p2.${tag}.live_jac_shift_below_analytical_ub`,
      nl.max_jac_shift_per_delta_sq > 0 && nl.max_jac_shift_per_delta_sq <= nl.c_jac_link_ub,
    )
    for (const pt of nl.sweep) {
      assertClose(`p2.${tag}.c_nl.${pt.delta}`, certifyCNlUbIv(nl.n_colors, pt.delta), pt.c_nl_certified_ub, 1e-9)
      check(
        `p2.${tag}.pt.${pt.delta}`,
        pt.unitarity_err < 1e-13 &&
          pt.det1_err < 1e-13 &&
          pt.gauge_cov_err < 1e-13 &&
          pt.jac_fd_rel_err < 1e-8 &&
          pt.sigma_min_single > 0.4 &&
          pt.cond_single >= 1.0 - 1e-12 &&
          pt.nl_bound_holds &&
          pt.nl_remainder_norm_k <= pt.c_nl_certified_ub * pt.max_link_norm_k * pt.max_link_norm_k,
      )
    }
  }
  const tsPolar = verifySu2PolarBlockMapTs(0.05)
  check('p2.ts_su2_polar_block_map', tsPolar.holds && tsPolar.unitarityErr < 1e-12)

  // ===============================================================================================
  // GATE 4: PART 3 — EXPLICIT 2-STEP ITERATED BALABAN RG (a -> 2a -> 4a) PARITY
  // ===============================================================================================
  const p3 = data.part3_iterated_2step_balaban_rg
  const tsMu = computeMuHaarIvTs()
  assertClose('p3.mu_haar_lo', tsMu.muHaar.lo, p3.mu_d4_haar[0], 1e-9)
  assertClose('p3.mu_all_hi', tsMu.muAll.hi, p3.mu_d4_all[1], 1e-9)
  assertClose('p3.ln_mu_all_hi', tsMu.lnMuAll.hi, p3.ln_mu_d4_all[1], 1e-9)

  for (const [tag, rg, nl, baseHerm] of [
    ['su2', p3.su2, p2.su2, BASE_SU2_UV_HERM_1STEP],
    ['su3', p3.su3, p2.su3, BASE_SU3_UV_HERM_1STEP],
  ] as const) {
    check(
      `p3.${tag}.ordering_and_contract`,
      rg.beta_uv_1step_herm_v220 === baseHerm &&
        rg.beta_uv_1step_herm_v220 < rg.beta_uv_1step_nh &&
        rg.beta_uv_1step_nh < rg.beta_uv_2step &&
        rg.beta_uv_2step_first_fail === rg.beta_uv_2step - 1 &&
        rg.contract_r1_le_rin2 &&
        rg.asymptotic_freedom_g0_lt_g1_lt_g2 &&
        rg.zero_lnbeta_double_spending &&
        rg.step1.r_in < rg.step1.r_out_hi &&
        rg.step1.r_out_hi < rg.r_in_step2_max &&
        rg.step1.beta_out_lo === rg.step2.beta_in &&
        rg.step1.r_out_hi === rg.step2.r_in &&
        rg.step1.peierls_rate_lo >= 1.0 &&
        rg.step2.peierls_rate_lo >= 1.0,
    )
    const tsRg = evaluate2StepBalabanTs(
      rg.n_colors,
      rg.beta_uv_2step,
      rg.delta_0_opt,
      rg.delta_gribov_nh,
      rg.delta_jac_horizon,
      nl.c_jac_1loop_ub,
      tsMu.lnMuAll.hi,
    )
    check(`p3.${tag}.ts_certified`, tsRg.ok && tsRg.step1 !== undefined && tsRg.step2 !== undefined)
    assertClose(`p3.${tag}.s1.beta_out`, tsRg.step1!.betaOutLo, rg.step1.beta_out_lo, 1e-8)
    assertClose(`p3.${tag}.s1.r_out`, tsRg.step1!.rOutHi, rg.step1.r_out_hi, 1e-9)
    assertClose(`p3.${tag}.s1.c_eff`, tsRg.step1!.cEffLo, rg.step1.c_eff_lo, 1e-9)
    assertClose(`p3.${tag}.s1.peierls`, tsRg.step1!.peierlsRateLo, rg.step1.peierls_rate_lo, 1e-8)
    assertClose(`p3.${tag}.s2.beta_out`, tsRg.step2!.betaOutLo, rg.step2.beta_out_lo, 1e-8)
    assertClose(`p3.${tag}.s2.c_eff`, tsRg.step2!.cEffLo, rg.step2.c_eff_lo, 1e-9)
    assertClose(`p3.${tag}.s2.peierls`, tsRg.step2!.peierlsRateLo, rg.step2.peierls_rate_lo, 1e-8)
    const tsFail = evaluate2StepBalabanTs(
      rg.n_colors,
      rg.beta_uv_2step_first_fail,
      rg.delta_0_opt,
      rg.delta_gribov_nh,
      rg.delta_jac_horizon,
      nl.c_jac_1loop_ub,
      tsMu.lnMuAll.hi,
    )
    check(`p3.${tag}.ts_first_fail`, !tsFail.ok)
  }

  // ===============================================================================================
  // GATE 5: PART 4 — SYMANZIK-IMPROVED D_4 + 2-CONNECTED CLUSTER STRONG-COUPLING PUSH PARITY
  // ===============================================================================================
  const p4 = data.part4_symanzik_2conn_cluster_push
  const tsCounts = auditD4SymanzikCountsTs()
  check(
    'p4.dispersion_and_counts',
    tsCounts.nTrisPerSite === 32 &&
      tsCounts.nRhombiPerSite === 48 &&
      tsCounts.nSquaresPerSite === 18 &&
      tsCounts.continuumRatio === 6 &&
      p4.dispersion_audit.n_tris_per_site === 32 &&
      p4.dispersion_audit.n_rhombi_per_site === 48 &&
      p4.dispersion_audit.n_squares_per_site === 18 &&
      p4.dispersion_audit.n_pillows_2tri_1rhom_per_edge === 20 &&
      Math.abs(p4.dispersion_audit.rhom_to_tri_continuum_ratio - 6.0) < 1e-8 &&
      p4.dispersion_audit.isotropy_err_q2 < 1e-8 &&
      p4.dispersion_audit.isotropy_err_q4_rhom < 1e-6 &&
      p4.dispersion_audit.isotropy_err_q4_rhom < 1e-4 * p4.dispersion_audit.isotropy_err_q4_tri,
  )
  check(
    'p4.polymer_enumeration',
    p4.polymer_enumeration.n_e_4_total === 12 &&
      p4.polymer_enumeration.n_e_4_2conn_2reg === 12 &&
      p4.polymer_enumeration.n_e_5_total === 0 &&
      p4.polymer_enumeration.n_e_6_total === 72 &&
      p4.polymer_enumeration.n_e_6_2conn_2reg === 72 &&
      p4.polymer_enumeration.n_e_6_higher_deg === 0,
  )
  check(
    'p4.method_comparison_and_honest_winner',
    p4.strong_coupling_method_comparison.v220_dobrushin_cw_uniqueness_su2 === 0.346 &&
      p4.strong_coupling_method_comparison.v220_dobrushin_cw_uniqueness_su3 === 0.635 &&
      p4.strong_coupling_method_comparison.rigorous_cluster_winner_su2 === 'wilson_d4_2conn_fp' &&
      p4.strong_coupling_method_comparison.rigorous_cluster_winner_su3 === 'wilson_d4_2conn_fp' &&
      p4.strong_coupling_method_comparison.rigorous_cluster_winner_su2_beta ===
        p4.wilson_2conn_fp_su2.beta_c_certified &&
      p4.strong_coupling_method_comparison.rigorous_cluster_winner_su3_beta ===
        p4.wilson_2conn_fp_su3.beta_c_certified,
  )
  check(
    'p4.strict_push_over_v220_kp',
    p4.wilson_2conn_fp_su2.beta_c_certified > BASE_SU2_KP_BETA_C &&
      p4.wilson_2conn_fp_su3.beta_c_certified > BASE_SU3_KP_BETA_C &&
      p4.symanzik_best_su2.beta_c_certified < p4.wilson_2conn_fp_su2.beta_c_certified &&
      p4.symanzik_best_su3.beta_c_certified < p4.wilson_2conn_fp_su3.beta_c_certified,
  )

  for (const [tag, pt] of [
    ['wilson_su2', p4.wilson_2conn_fp_su2],
    ['wilson_su3', p4.wilson_2conn_fp_su3],
    ['sym_best_su2', p4.symanzik_best_su2],
    ['sym_best_su3', p4.symanzik_best_su3],
  ] as const) {
    const tsPass = evalSymanzikFp2ConnIvTs(pt.n_colors, pt.beta_c_certified, pt.c_rhom, ALLOW_SMOKE)
    const tsFail = evalSymanzikFp2ConnIvTs(pt.n_colors, pt.beta_first_fail, pt.c_rhom, ALLOW_SMOKE)
    check(
      `p4.${tag}.pass_and_dual_fail`,
      tsPass.ok && !tsFail.ok && pt.lhs_at_c_hi < pt.rhs_at_c_lo && pt.negative_control_past_roc_failed,
    )
    assertClose(`p4.${tag}.lhs_parity`, tsPass.lhsHi, pt.lhs_at_c_hi, 1e-7)
    assertClose(`p4.${tag}.rhs_parity`, tsPass.rhsLo, pt.rhs_at_c_lo, 1e-9)
  }
  for (const pt of [...p4.symanzik_sweep_su2, ...p4.symanzik_sweep_su3]) {
    check(
      `p4.sweep.${pt.action_label}.su${pt.n_colors}`,
      Math.abs(pt.c_tri + 6 * pt.c_rhom - 1.0) < 1e-12 &&
        pt.beta_c_certified > 0 &&
        pt.beta_first_fail > pt.beta_c_certified &&
        pt.negative_control_past_roc_failed,
    )
  }

  // ===============================================================================================
  // GATE 6: 10/10 LIVE PERTURBED-COMPUTATION MUTANTS KILLED (ZERO JSON-TAMPER MUTANTS!)
  // ===============================================================================================
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'nonhermitian_fp_past_gribov_horizon',
      description: 'Pushing delta_bg = delta_fluct = 0.13 past delta_Gribov_NH (0.1108) drives Fan-Hoffman floor negative',
      run: () => {
        assertMutantRejected(
          () => evalNonHermitianFpBoundsIv(0.13, 0.13).fanHoffmanLo > 0,
          'M01_nonherm_fp_past_horizon',
        )
      },
    },
    {
      id: 'M02',
      name: 'flipped_bernoulli_sign_breaks_link_fd',
      description: 'Flipping the odd Bernoulli ad_A sign breaks link gauge-variation finite-difference parity',
      run: () => {
        assertMutantRejected(
          () => verifySu2NonHermitianLinkFdTs(0.012, 0.035, true) < 1e-4,
          'M02_flipped_bernoulli_sign',
        )
      },
    },
    {
      id: 'M03',
      name: 'unprojected_block_avg_breaks_unitarity',
      description: 'Skipping polar projection on 16-path block average violates SU(2) unitarity',
      run: () => {
        assertMutantRejected(
          () => verifySu2PolarBlockMapTs(0.05, true).holds,
          'M03_skip_polar_projection',
        )
      },
    },
    {
      id: 'M04',
      name: 'excessive_delta_exceeds_polar_radius',
      description: 'Evaluating certifyCNlUbIv(3, 0.17) past real-axis polar invertibility disk e = (593/16) r_0^2 delta^2 < 1 is rejected',
      run: () => {
        assertMutantRejected(() => certifyCNlUbIv(3, 0.17), 'M04_polar_radius_exceeded')
      },
    },
    {
      id: 'M05',
      name: 'su2_2step_rg_below_threshold',
      description: 'Evaluating 2-step SU(2) Balaban RG at beta_UV^(2) - 1 fails contract closure',
      run: () => {
        assertMutantRejected(
          () =>
            evaluate2StepBalabanTs(
              2,
              p3.su2.beta_uv_2step_first_fail,
              p3.su2.delta_0_opt,
              p3.su2.delta_gribov_nh,
              p3.su2.delta_jac_horizon,
              p2.su2.c_jac_1loop_ub,
              tsMu.lnMuAll.hi,
            ).ok,
          'M05_su2_2step_below_uv',
        )
      },
    },
    {
      id: 'M06',
      name: 'su3_2step_rg_below_threshold',
      description: 'Evaluating 2-step SU(3) Balaban RG at beta_UV^(2) - 1 fails contract closure',
      run: () => {
        assertMutantRejected(
          () =>
            evaluate2StepBalabanTs(
              3,
              p3.su3.beta_uv_2step_first_fail,
              p3.su3.delta_0_opt,
              p3.su3.delta_gribov_nh,
              p3.su3.delta_jac_horizon,
              p2.su3.c_jac_1loop_ub,
              tsMu.lnMuAll.hi,
            ).ok,
          'M06_su3_2step_below_uv',
        )
      },
    },
    {
      id: 'M07',
      name: 'inflated_nl_radius_breaks_r1_le_rin2',
      description: 'Tripling nonlinear coarse-radius inflation breaks non-circular contract r_1 <= r_in(Step 2)',
      run: () => {
        assertMutantRejected(
          () =>
            evaluate2StepBalabanTs(
              2,
              p3.su2.beta_uv_2step,
              p3.su2.delta_0_opt,
              p3.su2.delta_gribov_nh,
              p3.su2.delta_jac_horizon,
              p2.su2.c_jac_1loop_ub,
              tsMu.lnMuAll.hi,
              0.1,
              3.0,
            ).ok,
          'M07_inflated_r1_breaks_contract',
        )
      },
    },
    {
      id: 'M08',
      name: 'wilson_su2_past_radius_of_convergence',
      description: 'Evaluating Wilson 2-connected FP cluster expansion at SU(2) beta = 0.090 fails past ROC',
      run: () => {
        assertMutantRejected(
          () => evalSymanzikFp2ConnIvTs(2, 0.09, 0.0, ALLOW_SMOKE).ok,
          'M08_wilson_su2_past_roc',
        )
      },
    },
    {
      id: 'M09',
      name: 'symanzik_su3_past_radius_of_convergence',
      description: 'Evaluating Symanzik D_4 cluster expansion at SU(3) beta = 0.150 fails past ROC',
      run: () => {
        assertMutantRejected(
          () => evalSymanzikFp2ConnIvTs(3, 0.15, 0.15, ALLOW_SMOKE).ok,
          'M09_symanzik_su3_past_roc',
        )
      },
    },
    {
      id: 'M10',
      name: 'negative_crhom_fails_at_positive_symanzik_beta',
      description: 'Negative c_rhom = -0.02 (c_tri = 1.12) fails at positive-Symanzik certified SU(2) beta_c',
      run: () => {
        assertMutantRejected(
          () => evalSymanzikFp2ConnIvTs(2, p4.symanzik_best_su2.beta_c_certified, -0.02, ALLOW_SMOKE).ok,
          'M10_neg_crhom_fails_at_pos_beta',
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

  const elapsedMs = (performance.now() - t0).toFixed(1)
  console.log(
    `PASS iterated-2step-balaban-nonhermitian-fp (${data.mode}): ${passedChecks} checks passed, ${mutantSummary.killed}/${mutantSummary.total} live mutants killed in ${elapsedMs} ms`,
  )
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
