// Independent verifier for 4D D_4 Yang-Mills infinite-volume continuous-BZ all-scale Balaban RG,
// F_1-absorbed beta_UV compression, Bhatia-Davis strong-coupling push past v2.16.0,
// and live multi-volume (L = 4, 6) Luscher-Wilson gradient flow continuum scaling trajectory.
//
// Usage:
//   npx tsx --no-warnings=ExperimentalWarning test/verify/ym-all-scale-balaban-and-continuum-trajectory.ts
//   npx tsx --no-warnings=ExperimentalWarning test/verify/ym-all-scale-balaban-and-continuum-trajectory.ts --allow-smoke

import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  V216_SU2_BETA_C_B17,
  V216_SU2_BETA_UV_10PCT,
  V216_SU2_BETA_UV_1PCT,
  V216_SU3_BETA_C_B17,
  V216_SU3_BETA_UV_10PCT,
  V216_SU3_BETA_UV_1PCT,
  SplitMix64,
  auditF1AbsorbedBchSamples,
  buildD4Torus,
  buildDelta27TracePartition,
  certifyCharacterExpansionKpIv,
  certifyDiscreteD4TorusBalabanIv,
  certifyS3K3SharpSupIv,
  checkWilsonFlowRk3ButcherConditions,
  collatzWielandt2x2Iv,
  d4PosRoots12,
  d4Tris32,
  evaluateAllScaleRgTrajectoryIv,
  evaluateF1AbsorbedBalabanIv,
  evaluateSu2BhatiaDavisIv,
  herm12CholeskyPdIv,
  ivNew,
  ivPoint,
  madrasSokalStats,
  meanPlaqSu2,
  phi1BhatiaDavisSharpIv,
  quatNormSq,
  quatRandomHaar,
  verifyD4BivectorIsotropy,
  wilsonFlowRk3StepSu2,
} from '../../code/physics/ym-all-scale-balaban-and-continuum-trajectory'
import {
  assertMutantRejected,
  assertNumericMutantRejected,
  runMutantSuite,
  type MutantCase,
} from '../../code/verify/mutant'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT = path.resolve(__dirname, '../..')

const ALLOW_SMOKE = process.argv.includes('--allow-smoke')
const RUST_DIR = path.join(ROOT, 'code/compute/physics/ym-all-scale-balaban-rust')
const JSON_PATH = path.join(RUST_DIR, ALLOW_SMOKE ? 'results-smoke.json' : 'results-full.json')
const LEAN_PATH = path.join(ROOT, 'code/proof/Vibe/YMAllScaleBalabanAndContinuumTrajectory.lean')
const RUST_SRC_PATH = path.join(RUST_DIR, 'src/main.rs')
const CARGO_PATH = path.join(RUST_DIR, 'Cargo.toml')
const NOTE_PATH = path.join(ROOT, 'note/ym-all-scale-balaban-and-continuum-trajectory.md')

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

interface RustBalabanPoint {
  label: string
  lam_floor: number
  delta_star: number
  eps_star: number
  g_tail_ub: number
  c0_quad: number
  c0_nl_lo: number
  coercivity_ratio_lo: number
  c_inf_all_scale_lo: number
  curv_factor_lo: number
  beta_uv: number
  lf_peierls_rate_lo: number
  compression_vs_v216: number
}

interface RustRgTraj {
  n_colors: number
  d4_coupling_normalization: string
  conditional_postulated_alpha_rg: boolean
  rg_scope: string
  b0_iv: [number, number]
  alpha_rg: number
  c_bch: number
  delta_star: number
  beta_uv_star: number
  g_star_sq: number
  beta_0_ir_example: number
  k_max_ir_blocking: number
  uv_g_sq_k0: number
  uv_g_sq_k50: number
  uv_g_sq_k200: number
  uv_delta_k0: number
  uv_delta_k50: number
  uv_delta_k200: number
  conditional_recursion_invariant_holds_all_k: boolean
  ir_max_delta_within_star: boolean
}

interface RustSu2Point {
  beta: number
  alpha13_7_upper: number
  lin_b17_upper: number
  lin_s13_upper: number
  m00_b17: number
  m01_b17: number
  m10_s13: number
  m11_s13: number
  rho_b17_s13_hi: number
  w_b17_s13_u: number
  b17_s13_certified: boolean
  mass_gap_b17_s13_lower: number
}

interface RustSu3Point {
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

interface RustScalingPoint {
  lattice_l: number
  beta: number
  plaq_mean: number
  plaq_err: number
  hot_cold_sigma: number
  tau_int_plaq: number
  flow_monotone_violations: number
  c_ref: number
  t0: number
  t0_err: number
  sqrt_t0: number
  sqrt_t0_err: number
  t2e_max: number
  sigma_creutz: number
  sigma_creutz_err: number
  sigma_snr_valid: boolean
  sqrt_sigma_t0: number
  sqrt_sigma_t0_err: number
  m0pp: number
  m0pp_err: number
  m0pp_snr_valid: boolean
  m0pp_sqrt_t0: number
  m0pp_sqrt_t0_err: number
}

interface RustResults {
  schema: string
  mode: string
  pure_interval_parts_1_and_2: boolean
  deterministic_splitmix64_mc_and_rk3_flow_part_3: boolean
  zero_unsafe_code: boolean
  zero_hashmap: boolean
  epistemic_boundaries: {
    infinite_volume_continuous_bz_balaban_certified: boolean
    conditional_algebraic_rg_recursion_verified: boolean
    f1_absorbed_beta_uv_strictly_below_v216: boolean
    su2_strong_coupling_strictly_past_0335: boolean
    su3_strong_coupling_strictly_past_0612: boolean
    live_wilson_flow_monotone_and_thermalized: boolean
    delta27_first_order_negative_control_detected: boolean
    unconditional_nonabelian_balaban_inductive_rg_proved: boolean
    a_bg_nonzero_balaban_closed: boolean
    intermediate_crossover_unconditionally_bridged: boolean
    continuum_4d_ym_mass_gap_proved: boolean
  }
  part1_all_scale_balaban_and_continuous_bz: {
    continuous_bz_certification: {
      bz_domain: string
      certified: boolean
      b4_symmetry_order: number
      gamma_blocking: number
      alpha_gauge: number
      c_inf_fluct_iv: number
      fluct_boxes_visited: number
      fluct_ir_boxes_certified: number
      fluct_cholesky_passed: number
      fluct_min_iv_pivot_lo: number
      c_uv_shell_iv: number
      uv_boxes_visited: number
      uv_cholesky_passed: number
      uv_min_iv_pivot_lo: number
      discrete_volumes_checked: Array<{
        l: number
        min_fluct_iv_pivot_lo: number
        min_uv_iv_pivot_lo: number
      }>
    }
    f1_absorbed_bch_su2_samples: Array<{
      delta: number
      exact_action: number
      chordal_identity_err: number
      f1_absorption_identity_err: number
      w_killing_norm: number
      w_f1_absorbed_ub: number
      r3_killing_norm: number
      r3_killing_ub: number
      bound_holds: boolean
    }>
    f1_absorbed_bch_su3_samples: Array<{
      delta: number
      exact_action: number
      chordal_identity_err: number
      f1_absorption_identity_err: number
      w_killing_norm: number
      w_f1_absorbed_ub: number
      r3_killing_norm: number
      r3_killing_ub: number
      bound_holds: boolean
    }>
    su2_uv_l4_10pct: RustBalabanPoint
    su2_uv_l4_1pct: RustBalabanPoint
    su3_uv_l4_10pct: RustBalabanPoint
    su3_uv_l4_1pct: RustBalabanPoint
    su2_uv_inf_bz_10pct: RustBalabanPoint
    su2_uv_inf_bz_1pct: RustBalabanPoint
    su3_uv_inf_bz_10pct: RustBalabanPoint
    su3_uv_inf_bz_1pct: RustBalabanPoint
    su2_conditional_rg_recursion: RustRgTraj
    su3_conditional_rg_recursion: RustRgTraj
  }
  part2_strong_coupling_push: {
    character_expansion_kp: {
      mu_d4_haar: [number, number]
      mu_d4_all: [number, number]
      ln_mu_d4_all: [number, number]
      su2_kp_beta_c: number
      su2_kp_beta_fail: number
      su3_kp_beta_c: number
      su3_kp_beta_fail: number
    }
    su2_multilink: {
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
      b17_s13_best: RustSu2Point
      b17_s13_fail: RustSu2Point
    }
    su3_multilink: {
      su3_proj_det1_interval_ub: number
      su3_proj_det1_boxes: number
      beta_top_anchor: number
      total_cholesky_calls_passed: number
      global_min_iv_pivot_lo: number
      b17_s13_certified_beta: number
      b17_s13_first_fail_beta: number
      b17_s13_first_fail_rho_hi: number
      b17_s13_best: RustSu3Point
      b17_s13_fail: RustSu3Point
    }
  }
  part3_wilson_flow_continuum_trajectory: {
    flow_dt: number
    flow_steps: number
    smear_step: number
    c_ref: number
    c_ref_note: string
    sigma_creutz_area_note: string
    d4_bivector_isotropy_sum: number
    total_flow_monotone_violations: number
    max_hot_cold_sigma: number
    scaling_points: RustScalingPoint[]
    delta27_negative_control: {
      group_order: number
      min_nonzero_action_gap: number
      max_hysteresis_gap: number
      max_hysteresis_sigma: number
      first_order_freezing_detected: boolean
    }
  }
}

async function main(): Promise<void> {
  const t0 = performance.now()
  assert.ok(fs.existsSync(JSON_PATH), `Missing Rust results JSON: ${JSON_PATH}`)
  const data = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8')) as RustResults

  check('schema', data.schema === 'vibe.ym_all_scale_balaban_and_continuum_trajectory.v1')
  check('mode', ALLOW_SMOKE ? data.mode === 'smoke' : data.mode === 'full')
  check('pure_interval_parts_1_and_2', data.pure_interval_parts_1_and_2 === true)
  check('deterministic_part_3', data.deterministic_splitmix64_mc_and_rk3_flow_part_3 === true)
  check('zero_unsafe_code', data.zero_unsafe_code === true)
  check('zero_hashmap', data.zero_hashmap === true)

  // Tier C epistemic honesty gates
  const eb = data.epistemic_boundaries
  check('eb.continuous_bz', eb.infinite_volume_continuous_bz_balaban_certified === true)
  check('eb.conditional_rg', eb.conditional_algebraic_rg_recursion_verified === true)
  check('eb.f1_beta_uv', eb.f1_absorbed_beta_uv_strictly_below_v216 === true)
  check('eb.su2_past_0335', eb.su2_strong_coupling_strictly_past_0335 === true)
  if (!ALLOW_SMOKE) {
    check('eb.su3_past_0612', eb.su3_strong_coupling_strictly_past_0612 === true)
  }
  check('eb.wilson_flow', eb.live_wilson_flow_monotone_and_thermalized === true)
  check('eb.delta27', eb.delta27_first_order_negative_control_detected === true)
  check('eb.tier_c_uncond_rg_honest', eb.unconditional_nonabelian_balaban_inductive_rg_proved === false)
  check('eb.tier_c_abg_honest', eb.a_bg_nonzero_balaban_closed === false)
  check('eb.tier_c_crossover_honest', eb.intermediate_crossover_unconditionally_bridged === false)
  check('eb.tier_c_clay_honest', eb.continuum_4d_ym_mass_gap_proved === false)

  // ===============================================================================================
  // GATE 1: STATIC SOURCE HYGIENE (LEAN 4.35.0 + RUST)
  // ===============================================================================================
  const leanSrc = fs.readFileSync(LEAN_PATH, 'utf8')
  const leanCodeLines = leanSrc
    .split('\n')
    .filter((l) => !l.trim().startsWith('--'))
    .join('\n')
  check('lean.no_sorry', !/\bsorry\b/.test(leanCodeLines))
  check('lean.no_admit', !/\badmit\b/.test(leanCodeLines))
  check('lean.no_axiom', !/^\s*axiom\b/m.test(leanSrc))
  check('lean.no_opaque', !/^\s*opaque\b/m.test(leanSrc))
  check('lean.no_native_decide', !/\bnative_decide\b/.test(leanSrc))
  check('lean.no_open_classical', !/\bopen\s+Classical\b/.test(leanSrc))
  check('lean.no_tautological_or_true', !/∨\s*True\b/.test(leanCodeLines))
  check('lean.no_blanket_import_mathlib', !/^\s*(public\s+)?import\s+Mathlib\s*$/m.test(leanSrc))
  const pubThms = [...leanSrc.matchAll(/^theorem\s+(thm_ymab_\w+)/gm)].map((m) => m[1]!)
  check('lean.exact_5_public_theorems', pubThms.length === 5, `found ${pubThms.length}: ${pubThms.join(', ')}`)
  const scopeCount = (leanSrc.match(/Scope:/g) ?? []).length
  const doesNotProveCount = (leanSrc.match(/Does not prove:/g) ?? []).length
  check('lean.docstrings_scope_and_limits', scopeCount >= 6 && doesNotProveCount >= 6)

  const rustSrc = fs.readFileSync(RUST_SRC_PATH, 'utf8')
  const rustCodeOnly = rustSrc
    .split('\n')
    .filter((l) => !l.trim().startsWith('//'))
    .join('\n')
  const cargoToml = fs.readFileSync(CARGO_PATH, 'utf8')
  check('rust.forbid_unsafe', rustSrc.includes('#![forbid(unsafe_code)]'))
  check('rust.deny_warnings', rustSrc.includes('#![deny(warnings)]'))
  check('rust.zero_hashmap', !/\bHashMap\b|\bHashSet\b/.test(rustCodeOnly))
  check('rust.zero_external_deps', /\[dependencies\]\s*(\[|$)/m.test(cargoToml))

  // ===============================================================================================
  // GATE 2: PART 1 — CONTINUOUS BZ, F_1-ABSORBED BCH/beta_UV, AND ALL-SCALE RG PARITY (< 1e-9)
  // ===============================================================================================
  const p1 = data.part1_all_scale_balaban_and_continuous_bz
  const bz = p1.continuous_bz_certification
  check('p1.bz.domain_true_24cell', bz.bz_domain.includes('B_true(D_4)') && bz.bz_domain.includes('2 pi'))
  check('p1.bz.certified', bz.certified === true && bz.b4_symmetry_order === 384)
  check('p1.bz.pivots_positive', bz.fluct_min_iv_pivot_lo > 0 && bz.uv_min_iv_pivot_lo > 0)
  check('p1.bz.c_inf_target', ALLOW_SMOKE ? bz.c_inf_fluct_iv >= 1.8 : bz.c_inf_fluct_iv >= 2.0)

  // Independently verify L = 4 and L = 8 discrete tori in pure-Iv TS against Rust!
  for (const lVol of [4, 8]) {
    const tsDisc = certifyDiscreteD4TorusBalabanIv(
      lVol,
      bz.c_inf_fluct_iv,
      bz.c_uv_shell_iv,
      bz.gamma_blocking,
      bz.alpha_gauge,
    )
    check(`p1.bz.ts_discrete_L${lVol}`, tsDisc.certified === true)
    const rDisc = bz.discrete_volumes_checked.find((d) => d.l === lVol)
    assert.ok(rDisc, `Missing L=${lVol} in Rust discrete_volumes_checked`)
    assertClose(`p1.bz.L${lVol}.fluct_piv`, tsDisc.minFluctIvPivotLo, rDisc.min_fluct_iv_pivot_lo, 1e-9)
    assertClose(`p1.bz.L${lVol}.uv_piv`, tsDisc.minUvIvPivotLo, rDisc.min_uv_iv_pivot_lo, 1e-9)
  }

  // F_1-absorbed BCH samples parity
  const tsBch2 = auditF1AbsorbedBchSamples(2)
  const tsBch3 = auditF1AbsorbedBchSamples(3)
  check('p1.bch.su2_len', tsBch2.length === p1.f1_absorbed_bch_su2_samples.length)
  check('p1.bch.su3_len', tsBch3.length === p1.f1_absorbed_bch_su3_samples.length)
  for (let i = 0; i < tsBch2.length; i++) {
    const a = tsBch2[i]!
    const b = p1.f1_absorbed_bch_su2_samples[i]!
    check(`p1.bch.su2[${i}].holds`, a.boundHolds && b.bound_holds)
    assertClose(`p1.bch.su2[${i}].exact_action`, a.exactAction, b.exact_action, 1e-11)
    assertClose(`p1.bch.su2[${i}].w_norm`, a.wKillingNorm, b.w_killing_norm, 1e-11)
    assertClose(`p1.bch.su2[${i}].w_ub`, a.wF1AbsorbedUb, b.w_f1_absorbed_ub, 1e-11)
    assertClose(`p1.bch.su2[${i}].r3_norm`, a.r3KillingNorm, b.r3_killing_norm, 1e-11)
  }
  for (let i = 0; i < tsBch3.length; i++) {
    const a = tsBch3[i]!
    const b = p1.f1_absorbed_bch_su3_samples[i]!
    check(`p1.bch.su3[${i}].holds`, a.boundHolds && b.bound_holds)
    assertClose(`p1.bch.su3[${i}].exact_action`, a.exactAction, b.exact_action, 1e-11)
    assertClose(`p1.bch.su3[${i}].w_norm`, a.wKillingNorm, b.w_killing_norm, 1e-11)
    assertClose(`p1.bch.su3[${i}].w_ub`, a.wF1AbsorbedUb, b.w_f1_absorbed_ub, 1e-11)
  }

  // Character-expansion KP parity (provides exact ln_mu_d4_all)
  const tsKp = certifyCharacterExpansionKpIv()
  const rKp = data.part2_strong_coupling_push.character_expansion_kp
  assertClose('p2.kp.mu_haar_lo', tsKp.muD4Haar.lo, rKp.mu_d4_haar[0], 1e-9)
  assertClose('p2.kp.mu_haar_hi', tsKp.muD4Haar.hi, rKp.mu_d4_haar[1], 1e-9)
  assertClose('p2.kp.ln_mu_all_hi', tsKp.lnMuD4All.hi, rKp.ln_mu_d4_all[1], 1e-11)
  assertClose('p2.kp.su2_beta_c', tsKp.su2KpBetaC, rKp.su2_kp_beta_c, 1e-12)
  assertClose('p2.kp.su3_beta_c', tsKp.su3KpBetaC, rKp.su3_kp_beta_c, 1e-12)

  // All 8 F_1-absorbed Balaban UV compression points parity
  const balabanChecks: Array<[string, 2 | 3, RustBalabanPoint, number]> = [
    ['su2_l4_10pct', 2, p1.su2_uv_l4_10pct, V216_SU2_BETA_UV_10PCT],
    ['su2_l4_1pct', 2, p1.su2_uv_l4_1pct, V216_SU2_BETA_UV_1PCT],
    ['su3_l4_10pct', 3, p1.su3_uv_l4_10pct, V216_SU3_BETA_UV_10PCT],
    ['su3_l4_1pct', 3, p1.su3_uv_l4_1pct, V216_SU3_BETA_UV_1PCT],
    ['su2_inf_10pct', 2, p1.su2_uv_inf_bz_10pct, V216_SU2_BETA_UV_10PCT],
    ['su2_inf_1pct', 2, p1.su2_uv_inf_bz_1pct, V216_SU2_BETA_UV_1PCT],
    ['su3_inf_10pct', 3, p1.su3_uv_inf_bz_10pct, V216_SU3_BETA_UV_10PCT],
    ['su3_inf_1pct', 3, p1.su3_uv_inf_bz_1pct, V216_SU3_BETA_UV_1PCT],
  ]
  for (const [tag, nc, rp, v216Base] of balabanChecks) {
    const tp = evaluateF1AbsorbedBalabanIv(
      rp.label,
      nc,
      rp.lam_floor,
      rp.delta_star,
      tsKp.lnMuD4All.hi,
      v216Base,
    )
    assertClose(`p1.uv.${tag}.beta_uv`, tp.betaUv, rp.beta_uv, 1e-9)
    assertClose(`p1.uv.${tag}.c0_nl_lo`, tp.c0NlLo, rp.c0_nl_lo, 1e-9)
    assertClose(`p1.uv.${tag}.c_inf_lo`, tp.cInfAllScaleLo, rp.c_inf_all_scale_lo, 1e-9)
    assertClose(`p1.uv.${tag}.peierls`, tp.lfPeierlsRateLo, rp.lf_peierls_rate_lo, 1e-9)
    check(`p1.uv.${tag}.beats_v216`, tp.betaUv < v216Base && tp.compressionVsV216 > 1.7)
  }

  // Conditional algebraic RG recursion parity (exact D_4 g^2 = N / beta, postulated alpha_rg = 0.5)
  for (const [tag, nc, rrg] of [
    ['su2', 2, p1.su2_conditional_rg_recursion] as const,
    ['su3', 3, p1.su3_conditional_rg_recursion] as const,
  ]) {
    const trg = evaluateAllScaleRgTrajectoryIv(
      nc,
      rrg.delta_star,
      rrg.beta_uv_star,
      rrg.beta_0_ir_example,
    )
    check(`p1.rg.${tag}.d4_norm`, rrg.d4_coupling_normalization === 'g_sq = N / beta')
    check(`p1.rg.${tag}.conditional_flag`, rrg.conditional_postulated_alpha_rg === true)
    assertClose(`p1.rg.${tag}.g_star_sq`, trg.gStarSq, rrg.g_star_sq, 1e-11)
    assertClose(`p1.rg.${tag}.g_star_sq_exact`, rrg.g_star_sq, nc / rrg.beta_uv_star, 1e-10)
    check(`p1.rg.${tag}.inductive`, trg.inductiveInvariantHoldsAllK && rrg.conditional_recursion_invariant_holds_all_k)
    check(`p1.rg.${tag}.ir_within_star`, trg.irMaxDeltaWithinStar && rrg.ir_max_delta_within_star)
    check(`p1.rg.${tag}.k_max_match`, trg.kMaxIrBlocking === rrg.k_max_ir_blocking)
    assertClose(`p1.rg.${tag}.uv_g2_k200`, trg.uvGSqK200, rrg.uv_g_sq_k200, 1e-11)
    assertClose(`p1.rg.${tag}.uv_d_k200`, trg.uvDeltaK200, rrg.uv_delta_k200, 1e-11)
  }

  // ===============================================================================================
  // GATE 3: PART 2 — STRONG-COUPLING PUSH PAST v2.16.0 (SU(2) > 0.335, SU(3) > 0.612)
  // ===============================================================================================
  const rSu2 = data.part2_strong_coupling_push.su2_multilink
  const tsK3 = certifyS3K3SharpSupIv(rSu2.k3_r_max, rSu2.k3_subdivisions)
  check('p2.su2.k3_certified', tsK3.certified)
  assertClose('p2.su2.k3_sup_hi', tsK3.k3SupHi, rSu2.k3_sup_hi, 1e-10)

  const tsSu2Pass = evaluateSu2BhatiaDavisIv(
    rSu2.b17_s13_certified_beta,
    rSu2.s3_mu_floor,
    tsK3.k3SupHi,
    rSu2.a13_bins,
  )
  const tsSu2Fail = evaluateSu2BhatiaDavisIv(
    rSu2.b17_s13_first_fail_beta,
    rSu2.s3_mu_floor,
    tsK3.k3SupHi,
    rSu2.a13_bins,
  )
  check('p2.su2.beats_v216', tsSu2Pass.beta > V216_SU2_BETA_C_B17 && tsSu2Pass.b17S13Certified)
  check('p2.su2.dual_first_fail', !tsSu2Fail.b17S13Certified && tsSu2Fail.rhoB17S13Hi > 1)
  assertClose('p2.su2.pass.rho', tsSu2Pass.rhoB17S13Hi, rSu2.b17_s13_best.rho_b17_s13_hi, 1e-9)
  assertClose('p2.su2.pass.a13', tsSu2Pass.alpha13_7Upper, rSu2.b17_s13_best.alpha13_7_upper, 1e-9)
  assertClose('p2.su2.pass.m00', tsSu2Pass.m00B17, rSu2.b17_s13_best.m00_b17, 1e-9)
  assertClose('p2.su2.pass.m11', tsSu2Pass.m11S13, rSu2.b17_s13_best.m11_s13, 1e-9)
  assertClose('p2.su2.fail.rho', tsSu2Fail.rhoB17S13Hi, rSu2.b17_s13_fail.rho_b17_s13_hi, 1e-9)

  const rSu3 = data.part2_strong_coupling_push.su3_multilink
  check('p2.su3.anchor_piv_pos', rSu3.global_min_iv_pivot_lo > 0 && rSu3.total_cholesky_calls_passed > 1000)
  check('p2.su3.best_anchors_ok', rSu3.b17_s13_best.all_pure_interval_anchors_ok === true)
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
  assertClose('p2.su3.best.cw_rho', cwSu3Best.rho.hi, rSu3.b17_s13_best.rho_b17_s13_hi, 1e-9)
  assertClose('p2.su3.fail.cw_rho', cwSu3Fail.rho.hi, rSu3.b17_s13_fail.rho_b17_s13_hi, 1e-9)
  check('p2.su3.best_contracts', cwSu3Best.rho.hi < 1 && rSu3.b17_s13_best.b17_s13_certified)
  check('p2.su3.fail_exceeds_1', cwSu3Fail.rho.hi >= 1 && !rSu3.b17_s13_fail.b17_s13_certified)
  if (!ALLOW_SMOKE) {
    check(
      'p2.su3.beats_v216',
      rSu3.b17_s13_certified_beta > V216_SU3_BETA_C_B17,
      `got ${rSu3.b17_s13_certified_beta}`,
    )
    assertClose(
      'p2.su3.dual_step_0001',
      rSu3.b17_s13_first_fail_beta - rSu3.b17_s13_certified_beta,
      0.001,
      1e-9,
    )
  }

  // ===============================================================================================
  // GATE 4: PART 3 — D_4 BIVECTOR ISOTROPY, LIVE RK3 WILSON FLOW & MULTI-VOLUME SCALING
  // ===============================================================================================
  const iso = verifyD4BivectorIsotropy()
  check('p3.d4_bivector_isotropy', iso.ok && iso.planeSums.length === 6)
  const rk3 = checkWilsonFlowRk3ButcherConditions()
  check('p3.rk3_butcher_conditions', rk3.ok && rk3.maxErr < 1e-14)
  const d27Part = buildDelta27TracePartition()
  check(
    'p3.delta27_partition',
    d27Part.order === 27 &&
      d27Part.nIdentity === 1 &&
      d27Part.nCenter === 2 &&
      d27Part.nZeroTrace === 24 &&
      Math.abs(d27Part.minNonzeroGap - 1) < 1e-12,
  )

  // Live TS RK3 Wilson-flow monotonicity + SU(2) unitarity preservation check
  const torus3 = buildD4Torus(3)
  const rng = new SplitMix64(0xbeef123456789abcn)
  const links = Array.from({ length: torus3.nLinks }, () => quatRandomHaar(rng))
  const z0 = new Float64Array(torus3.nLinks * 3)
  const z1 = new Float64Array(torus3.nLinks * 3)
  const z2 = new Float64Array(torus3.nLinks * 3)
  let prevE = 32 * (1 - meanPlaqSu2(torus3, links))
  for (let step = 0; step < 8; step++) {
    wilsonFlowRk3StepSu2(torus3, links, z0, z1, z2, 0.02)
    const curE = 32 * (1 - meanPlaqSu2(torus3, links))
    check(`p3.ts_live_rk3_monotone_${step}`, curE < prevE)
    prevE = curE
  }
  for (let e = 0; e < torus3.nLinks; e++) {
    check('p3.ts_live_rk3_unitary', Math.abs(quatNormSq(links[e]!) - 1) < 1e-12)
  }

  // Madras-Sokal sanity
  const msTest = madrasSokalStats([1, 2, 3, 2, 1, 2, 3, 2, 1, 2])
  check('p3.madras_sokal_tau_ge_half', msTest.tauInt >= 0.5 && msTest.err > 0)

  const p3 = data.part3_wilson_flow_continuum_trajectory
  check('p3.rust_isotropy_sum', p3.d4_bivector_isotropy_sum === 4)
  check('p3.c_ref_note_present', p3.c_ref_note.includes('0.30') && p3.sigma_creutz_area_note.includes('sqrt(3)'))
  check('p3.rust_zero_flow_violations', p3.total_flow_monotone_violations === 0)
  check('p3.rust_thermalized', p3.max_hot_cold_sigma <= 2.5, `max_hc_sigma=${p3.max_hot_cold_sigma}`)
  check('p3.rust_delta27_detected', p3.delta27_negative_control.first_order_freezing_detected === true)
  check('p3.rust_delta27_gap', p3.delta27_negative_control.max_hysteresis_gap > 0.8)
  const l4Pts = p3.scaling_points.filter((p) => p.lattice_l === 4)
  check('p3.rust_l4_t0_monotone', l4Pts.length >= 3 && l4Pts[l4Pts.length - 1]!.t0 > l4Pts[0]!.t0)
  check('p3.rust_l4_all_t0_pos', l4Pts.every((p) => p.t0 > 0 && p.sigma_snr_valid))
  if (!ALLOW_SMOKE) {
    const l6Pts = p3.scaling_points.filter((p) => p.lattice_l === 6)
    check('p3.rust_l6_present', l6Pts.length >= 3)
    check('p3.rust_l6_all_t0_pos', l6Pts.every((p) => p.t0 > 0 && p.sigma_snr_valid))
    check('p3.rust_l6_t0_monotone', l6Pts[l6Pts.length - 1]!.t0 > l6Pts[0]!.t0)
  }

  // ===============================================================================================
  // GATE 5: 10/10 LIVE PERTURBED-COMPUTATION MUTANTS KILLED (ZERO JSON-TAMPER MUTANTS!)
  // ===============================================================================================
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'overclaimed_continuous_bz_floor',
      description: 'Raising c_inf above true spectral floor (3.20) causes pure-Iv Cholesky rejection',
      run: () => {
        assertMutantRejected(
          () => certifyDiscreteD4TorusBalabanIv(4, 3.2, 0.7, 8.0, 3.0).certified,
          'M01_bz_floor_overclaim',
        )
      },
    },
    {
      id: 'M02',
      name: 'unabsorbed_v216_commutator_coeff',
      description: 'Reverting F_1-absorbed M = 8/3 back to unabsorbed 24 breaks coercivity at delta = 0.188',
      run: () => {
        assertMutantRejected(
          () => evaluateF1AbsorbedBalabanIv('mutant', 2, 1.527864, 0.188, tsKp.lnMuD4All.hi, V216_SU2_BETA_UV_10PCT, 24, 1),
          'M02_unabsorbed_commutator',
        )
      },
    },
    {
      id: 'M03',
      name: 'non_contractive_rg_alpha_ge_1',
      description: 'Setting alpha_RG = 1.05 >= 1 destroys all-scale inductive small-field invariant',
      run: () => {
        assertMutantRejected(
          () => evaluateAllScaleRgTrajectoryIv(2, 0.188, 1984, 8000, 1.05).inductiveInvariantHoldsAllK,
          'M03_non_contractive_rg',
        )
      },
    },
    {
      id: 'M04',
      name: 'degraded_s3_spectral_gap_kills_su2_push',
      description: 'Degrading certified S^3 linear-tilt gap from 2.999 to 1.50 inflates alpha_13 and breaks SU(2) 0.336 contraction',
      run: () => {
        const clean = evaluateSu2BhatiaDavisIv(0.336, 2.999, tsK3.k3SupHi, 200)
        const degraded = evaluateSu2BhatiaDavisIv(0.336, 1.5, tsK3.k3SupHi, 200)
        assertNumericMutantRejected(degraded.alpha13_7Upper, clean.alpha13_7Upper, 1e-4, 'M04_a13_mu_floor_flow')
        assertMutantRejected(() => degraded.b17S13Certified, 'M04_degraded_s3_gap')
      },
    },
    {
      id: 'M05',
      name: 'su2_past_certified_threshold_0337',
      description: 'Evaluating SU(2) B_17+S_13 at dual first-fail beta = 0.337 fails contraction (rho > 1)',
      run: () => {
        assertMutantRejected(
          () => evaluateSu2BhatiaDavisIv(0.337, 2.999, tsK3.k3SupHi, 200).b17S13Certified,
          'M05_su2_0337_fail',
        )
      },
    },
    {
      id: 'M06',
      name: 'large_oscillation_bhatia_davis_blowup',
      description: 'Inflating oscillation omega = 0.80 pushes Bhatia-Davis covariance factor strictly above 0.35',
      run: () => {
        const clean = phi1BhatiaDavisSharpIv(ivPoint(0.05), ivPoint(3), ivPoint(1.2))
        const blown = phi1BhatiaDavisSharpIv(ivPoint(0.8), ivPoint(3), ivPoint(1.2))
        assertNumericMutantRejected(blown.hi, clean.hi, 0.1, 'M06_bd_oscillation_blowup')
      },
    },
    {
      id: 'M07',
      name: 'indefinite_hermitian_cholesky_zero_clamp',
      description: 'Indefinite 12x12 Hermitian matrix with negative eigenvalue is rejected (proves zero .max() clamp)',
      run: () => {
        const mreLo = new Float64Array(144)
        const mreHi = new Float64Array(144)
        const mimLo = new Float64Array(144)
        const mimHi = new Float64Array(144)
        for (let i = 0; i < 12; i++) {
          mreLo[i * 12 + i] = i === 11 ? -0.05 : 2.0
          mreHi[i * 12 + i] = i === 11 ? -0.05 : 2.0
        }
        assertMutantRejected(
          () => herm12CholeskyPdIv(mreLo, mreHi, mimLo, mimHi) !== null,
          'M07_indefinite_cholesky',
        )
      },
    },
    {
      id: 'M08',
      name: 'reversed_wilson_flow_gradient_sign',
      description: 'Flipping the Wilson-flow force sign drives the action uphill instead of decreasing',
      run: () => {
        const tM = buildD4Torus(3)
        const rM = new SplitMix64(0x1122334455667788n)
        const uM = Array.from({ length: tM.nLinks }, () => quatRandomHaar(rM))
        const a0 = new Float64Array(tM.nLinks * 3)
        const a1 = new Float64Array(tM.nLinks * 3)
        const a2 = new Float64Array(tM.nLinks * 3)
        const eBefore = 32 * (1 - meanPlaqSu2(tM, uM))
        wilsonFlowRk3StepSu2(tM, uM, a0, a1, a2, 0.02, true)
        const eAfter = 32 * (1 - meanPlaqSu2(tM, uM))
        assertMutantRejected(() => eAfter < eBefore, 'M08_reversed_wilson_flow_sign')
      },
    },
    {
      id: 'M09',
      name: 'dropped_d4_triangle_breaks_isotropy',
      description: 'Dropping one of the 32 D_4 triangular plaquettes breaks sum_p (Sigma_p^{mu nu})^2 == 4',
      run: () => {
        const pos12 = d4PosRoots12()
        const tris = d4Tris32(pos12).slice(0, 31)
        let broken = false
        for (let mu = 0; mu < 4; mu++) {
          for (let nu = mu + 1; nu < 4; nu++) {
            let s = 0
            for (const t of tris) {
              const pa = pos12[t.a]!
              const pb = pos12[t.b]!
              const sig = 0.5 * (pa[mu]! * pb[nu]! - pa[nu]! * pb[mu]!)
              s += sig * sig
            }
            if (Math.abs(s - 4) > 1e-9) broken = true
          }
        }
        assertMutantRejected(() => !broken, 'M09_dropped_triangle_isotropy')
      },
    },
    {
      id: 'M10',
      name: 'corrupted_collatz_wielandt_exceeds_unity',
      description: 'Perturbing Collatz-Wielandt M_11 upward by +0.05 pushes spectral radius strictly above 1',
      run: () => {
        const cw = collatzWielandt2x2Iv(
          ivNew(0.58, 0.58),
          ivNew(0.464, 0.464),
          ivNew(0.11, 0.11),
          ivNew(0.925, 0.925),
        )
        assertMutantRejected(() => cw.rho.hi < 1.0, 'M10_cw_spectral_radius_gt_1')
      },
    },
  ]

  const mutSummary = await runMutantSuite(mutants)
  check(
    'mutants.10_of_10_killed',
    mutSummary.killed === 10 && mutSummary.survived === 0 && mutSummary.total === 10,
    `${mutSummary.killed}/${mutSummary.total} killed`,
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
  check('note.no_private_or_internal_tags', !/\/Users\/|\bB-\d{2}\b|\bFP-\d{2}\b|mac-mini|MacBook/.test(noteSrc))
  if (!ALLOW_SMOKE) {
    check('note.sync_su2_beta_c', noteSrc.includes(rSu2.b17_s13_certified_beta.toFixed(3)))
    check('note.sync_su3_beta_c', noteSrc.includes(rSu3.b17_s13_certified_beta.toFixed(3)))
    check('note.sync_su2_uv_l4', noteSrc.includes('1,984') || noteSrc.includes('1984'))
    check('note.sync_su3_uv_l4', noteSrc.includes('3,818') || noteSrc.includes('3818'))
    check('note.sync_c_inf_bz', noteSrc.includes('2.00'))
  }

  const elapsedMs = (performance.now() - t0).toFixed(1)
  const rssMb = (process.memoryUsage().rss / (1024 * 1024)).toFixed(1)
  console.log(
    `PASS [ym-all-scale-balaban-and-continuum-trajectory] mode=${data.mode} checks=${passedChecks} mutants=${mutSummary.killed}/${mutSummary.total} elapsed=${elapsedMs}ms rss=${rssMb}MB`,
  )
}

await main()

export {}
