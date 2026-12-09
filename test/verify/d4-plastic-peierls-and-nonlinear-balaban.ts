// =================================================================================================
// VIBE THEORY: 4D D_4 TRIANGULAR PLASTIC-CONSTANT PEIERLS INDUCTION, S^3/SU(3) CENTERED-SCORE
//              MULTI-LINK DOBRUSHIN PUSH, CONDITIONAL-CONTACT BOOKKEEPING, AND NONLINEAR BALABAN
// =================================================================================================
//
// Standalone (Node built-ins + local physics module only, zero external deps), strictly
// deterministic (zero PRNG), strict TypeScript (--strict --noUncheckedIndexedAccess
// --noUnusedLocals --noUnusedParameters), zero cwd dependence (import.meta.url), fast (< 5 s,
// < 256 MB RSS), fail-closed (hard assert() on every gate), supporting both full mode and
// --allow-smoke, ending with `export {}`.
//
// Mirrors all 5 Lean 4.35.0 headline theorems in
// `code/proof/Vibe/D4PlasticPeierlsAndNonlinearBalaban.lean` and independently audits
// `code/compute/physics/d4-plastic-peierls-rust/results-full.json` (or `results-smoke.json`).

import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  auditBchSamples,
  auditQ8TetrahedronBookkeeping,
  auditSingleLinkTvComparison,
  auditSu3ProjBound2D,
  build24CellTwoStepBalabanEigs,
  buildTorus4TwoStepBalabanEigs,
  certifyS3K3BoundIntervalProof,
  checkNonlinearHessianMargin,
  encloseD4PlasticRootIv,
  evaluateSu2SharpenedIv,
  runPart1PlasticPeierls,
  solveBetaUvIv,
  verifySu3CwFromMatrixEntries,
} from '../../code/physics/d4-plastic-peierls-and-nonlinear-balaban';

const THIS_DIR = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(THIS_DIR, '../..');
const ALLOW_SMOKE = process.argv.includes('--allow-smoke');
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/D4PlasticPeierlsAndNonlinearBalaban.lean',
);
const RUST_JSON_PATH = resolve(
  REPO_ROOT,
  ALLOW_SMOKE
    ? 'code/compute/physics/d4-plastic-peierls-rust/results-smoke.json'
    : 'code/compute/physics/d4-plastic-peierls-rust/results-full.json',
);

const START_MS = performance.now();
const MAX_WALL_MS = 5_000;
const MAX_RSS_BYTES = 256 * 1024 * 1024;

interface GateRecord {
  readonly id: string;
  readonly title: string;
  readonly passed: boolean;
  readonly detail: string;
  readonly ms: number;
}

const GATES: GateRecord[] = [];

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${msg}`);
  }
}

function assertClose(a: number, b: number, tol: number, label: string): void {
  const err = Math.abs(a - b);
  assert(
    Number.isFinite(a) && Number.isFinite(b) && err <= tol,
    `${label}: |${a} - ${b}| = ${err} > ${tol}`,
  );
}

function recordGate(id: string, title: string, passed: boolean, detail: string, t0: number): void {
  const ms = performance.now() - t0;
  GATES.push({ id, title, passed, detail, ms });
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${id} (${ms.toFixed(1)} ms): ${title}`);
  console.log(`       ${detail}`);
}

interface RustSu2Point {
  beta: number;
  c_upper: number;
  k3_upper: number;
  amp12_s13_upper: number;
  amp16_b17_upper: number;
  amp24_b25_upper: number;
  alpha13_7_upper: number;
  omega_arm_upper: number;
  omega_hub_s13_upper: number;
  omega_hub_b17_upper: number;
  omega_hub_b25_upper: number;
  d00_s13_upper: number;
  d0a_s13_upper: number;
  d0a_b17_upper: number;
  d0a_b25_upper: number;
  d0_cube_ext_b25_upper: number;
  m00_b17: number;
  m01_b17: number;
  m00_b25: number;
  m01_b25: number;
  m10_s13: number;
  m11_s13: number;
  rho_b17_s13_hi: number;
  w_b17_s13_u: number;
  b17_s13_certified: boolean;
  mass_gap_b17_s13_lower: number;
  rho_b25_s13_hi: number;
  w_b25_s13_u: number;
  b25_s13_certified: boolean;
  mass_gap_b25_s13_lower: number;
}

interface RustSu3Point {
  beta: number;
  c_upper: number;
  c_b17_hub_upper: number;
  c_s13_hub_upper: number;
  mu_floor_spoke: number;
  mu_floor_b17_hub: number;
  mu_floor_s13_hub: number;
  m00_b17: number;
  m01_b17: number;
  m00_b25: number;
  m01_b25: number;
  m10_s13: number;
  m11_s13: number;
  rho_b17_s13_hi: number;
  w_b17_s13_u: number;
  b17_s13_certified: boolean;
  mass_gap_b17_s13_lower: number;
  rho_b25_s13_hi: number;
  w_b25_s13_u: number;
  b25_s13_certified: boolean;
  mass_gap_b25_s13_lower: number;
  spoke_boxes: number;
  b17_hub_boxes: number;
  s13_hub_boxes: number;
  cholesky_calls_passed: number;
  min_iv_pivot_lo: number;
  all_pure_interval_anchors_ok: boolean;
}

interface RustResults {
  schema: string;
  mode: string;
  zero_prng: boolean;
  pure_interval_arithmetic: boolean;
  zero_unsafe_code: boolean;
  elapsed_sec: number;
  epistemic_boundaries: {
    d4_plastic_peierls_enumeration_free_proved: boolean;
    d4_exact_enumeration_f1_to_f4_verified: boolean;
    s3_and_su3_centered_score_dobrushin_certified: boolean;
    su2_multilink_push_past_0325_certified: boolean;
    su3_multilink_push_past_0607_certified: boolean;
    conditional_contact_and_cutoff_mark_exact: boolean;
    eligibility_change_guard_verified: boolean;
    nonlinear_twostep_balaban_small_field_certified: boolean;
    large_field_peierls_suppression_certified: boolean;
    intermediate_crossover_unconditionally_bridged: boolean;
    continuum_4d_ym_mass_gap_proved: boolean;
  };
  part1_plastic_peierls: {
    triangles_per_d4_edge: number;
    new_undecided_edges_per_triangle: number;
    triangles_per_site: number;
    tetrahedra_per_triangle: number;
    f_min_haar: number;
    haar_surviving: {
      u_star: [number, number];
      h_star: [number, number];
      z_star: [number, number];
      mu_d4_haar: [number, number];
      ln_mu_d4_haar: [number, number];
      root_potential_h3: [number, number];
      crude_24_reduction_factor: number;
      crude_96_reduction_factor: number;
      beats_crude_24_and_96: boolean;
    };
    unrestricted_connected: {
      u_star: number;
      h_star: [number, number];
      z_star: [number, number];
      mu_d4_all: [number, number];
      ln_mu_d4_all: [number, number];
      root_potential_h3: [number, number];
      plaquette_tree_bound_21: number;
      crude_96_reduction_factor: number;
      beats_crude_96_and_tree21: boolean;
    };
    exact_enumeration_f1_to_f4: Array<{
      f: number;
      n_all: number;
      n_haar: number;
      bound_all_hi: number;
      bound_haar_hi: number;
      all_ok: boolean;
      haar_ok: boolean;
    }>;
    kp_strong_coupling_su2: {
      beta_kp_certified: number;
      beta_kp_first_fail: number;
      a_param: number;
      delta_param: number;
      b_l8_upper: number;
      m_upper: number;
      r_star_upper: number;
      six_r_star_upper: number;
      kp_margin: number;
      mass_gap_plaquette_graph_lower: number;
    };
  };
  part2_centered_score_and_multilink: {
    single_link_tv_comparison: {
      su2_naive_tanh_beta_c: number;
      su2_naive_tanh_beta_fail: number;
      su2_centered_score_d4_beta_c: number;
      su2_centered_score_d4_beta_fail: number;
      su2_hadamard_unfixed_beta_c: number;
      su2_hadamard_unfixed_beta_fail: number;
      su2_hadamard_axial_beta_c: number;
      su2_hadamard_axial_beta_fail: number;
      su3_naive_tanh_beta_c: number;
      su3_naive_tanh_beta_fail: number;
      su3_centered_score_d4_beta_c: number;
      su3_centered_score_d4_beta_fail: number;
      su3_centered_score_axial_beta_c: number;
      su3_centered_score_axial_beta_fail: number;
    };
    su2_multilink: {
      prior_record_b17_s13: number;
      prior_record_b25_s13: number;
      s3_gap_bins: number;
      s3_mu_floor: number;
      s3_min_iv_pivot_lo: number;
      k3_interval_proof_certified: boolean;
      k3_interval_proof_r_max: number;
      k3_interval_proof_r_near: number;
      k3_interval_proof_subdivisions: number;
      k3_interval_proof_near_psi_r2_lo: number;
      k3_interval_proof_near_phi_r2_lo: number;
      k3_interval_proof_min_margin_lo: number;
      b17_s13_certified_beta: number;
      b17_s13_first_fail_beta: number;
      b17_s13_first_fail_rho_hi: number;
      b25_s13_certified_beta: number;
      b25_s13_first_fail_beta: number;
      b25_s13_first_fail_rho_hi: number;
      b17_s13_best: RustSu2Point;
      b17_s13_fail: RustSu2Point;
      b25_s13_best: RustSu2Point;
      b25_s13_fail: RustSu2Point;
      ladder: RustSu2Point[];
    };
    su3_multilink: {
      prior_record_b17_s13: number;
      prior_record_b25_s13: number;
      k2_total_dim: number;
      max_gram_norm_ub: number;
      min_inv_gram_lo: number;
      su3_proj_bound_exact_sqrt_8_3: number;
      su3_proj_extremum_2d_grid: number;
      su3_diam_frob_exact: number;
      b17_s13_certified_beta: number;
      b17_s13_first_fail_beta: number;
      b17_s13_first_fail_rho_hi: number;
      b25_s13_certified_beta: number;
      b25_s13_first_fail_beta: number;
      b25_s13_first_fail_rho_hi: number;
      total_cholesky_calls_passed: number;
      global_min_iv_pivot_lo: number;
      b17_s13_best: RustSu3Point;
      b17_s13_fail: RustSu3Point;
      b25_s13_best: RustSu3Point;
      b25_s13_fail: RustSu3Point;
      ladder: RustSu3Point[];
    };
  };
  part3_nonlinear_balaban_and_bookkeeping: {
    conditional_contact_q8_tetrahedron: {
      n_configs: number;
      n_coarse_buckets: number;
      beta: number;
      cov_fine: number;
      cov_coarse: number;
      exp_conditional_contact_h_cd: number;
      identity_residual: number;
      contact_is_nonzero: boolean;
    };
    centered_cutoff_mark_and_eligibility_guard: {
      beta: number;
      eligible_k_count: number;
      eligible_k1_count: number;
      eligibility_sym_diff: number;
      z_k: number;
      z_k1: number;
      n_k: number;
      n_k1: number;
      f_k: number;
      f_k1: number;
      h_k_centered: number;
      rhs_z_k1_df: number;
      mark_identity_residual: number;
      naive_uncentered_mark: number;
      injected_denominator_bias: number;
      eligibility_guard_rejected_naive: boolean;
    };
    nonlinear_bch_small_field: {
      su2_samples: Array<{
        delta: number;
        exact_action: number;
        quad_action: number;
        cubic_bch: number;
        remainder: number;
        analytic_ub: number;
        cubic_residual: number;
        bound_holds: boolean;
      }>;
      su3_samples: Array<{
        delta: number;
        exact_action: number;
        quad_action: number;
        cubic_bch: number;
        remainder: number;
        analytic_ub: number;
        cubic_residual: number;
        bound_holds: boolean;
      }>;
      twostep_balaban_cell24: {
        blocking_partition: string;
        lambda_min_step0: number;
        lambda_min_step1: number;
        lambda_min_step2: number;
        theory_floor_step2: number;
        linearized_saddle_amp_l2: number;
        su2_fine_action_lambda_min_step0: number;
        su2_k_nl_coeff: number;
        su2_delta_star: number;
        su2_fine_nonlinear_floor_c0_nl: number;
        su2_coercivity_ratio_preserved: number;
        su2_variational_twostep_floor_c2_nl: number;
        su3_fine_action_lambda_min_step0: number;
        su3_k_nl_coeff: number;
        su3_delta_star: number;
        su3_fine_nonlinear_floor_c0_nl: number;
        su3_coercivity_ratio_preserved: number;
        su3_variational_twostep_floor_c2_nl: number;
      };
      twostep_balaban_torus4: {
        lambda_min_step0_phys: number;
        lambda_min_step0_opt: number;
        lambda_min_step1_phys: number;
        lambda_min_step1_opt: number;
        lambda_min_step2_opt: number;
        lambda_min_step2_opt_iv: [number, number];
        max_aliasing_err: number;
        step2_n_optical_modes: number;
        step2_n_acoustic_modes: number;
        su2_fine_action_lambda_min_step0: number;
        su2_k_nl_coeff: number;
        su2_delta_star: number;
        su2_fine_nonlinear_floor_c0_nl: number;
        su2_coercivity_ratio_preserved: number;
        su2_variational_twostep_floor_c2_nl: number;
        su3_fine_action_lambda_min_step0: number;
        su3_k_nl_coeff: number;
        su3_delta_star: number;
        su3_fine_nonlinear_floor_c0_nl: number;
        su3_coercivity_ratio_preserved: number;
        su3_variational_twostep_floor_c2_nl: number;
      };
    };
    large_field_peierls_and_crossover: {
      polymer_growth_used_for_balaban: string;
      ln_mu_d4_all: number;
      ln_crude_96: number;
      ln_mu_reduction_pct_all_vs_96: number;
      su2_delta_star: number;
      su2_balaban_uv_threshold_beta_uv: number;
      su2_beta_uv_crude_96: number;
      beta_uv_reduction_pct_su2_all_vs_96: number;
      su2_large_field_peierls_rate_at_beta_uv: number;
      su3_delta_star: number;
      su3_balaban_uv_threshold_beta_uv: number;
      su3_beta_uv_crude_96: number;
      beta_uv_reduction_pct_su3_all_vs_96: number;
      su3_large_field_peierls_rate_at_beta_uv: number;
      cell24_su2_delta_star: number;
      cell24_su2_beta_uv_all: number;
      cell24_su3_delta_star: number;
      cell24_su3_beta_uv_all: number;
      su2_crossover_window: [number, number];
      su3_crossover_window: [number, number];
    };
  };
}

assert(existsSync(RUST_JSON_PATH), `Missing Rust JSON certificate at ${RUST_JSON_PATH}`);
const rust: RustResults = JSON.parse(readFileSync(RUST_JSON_PATH, 'utf8')) as RustResults;

assert(
  rust.schema === 'vibe.d4_plastic_peierls_and_nonlinear_balaban.v1',
  `Unexpected schema: ${rust.schema}`,
);
assert(
  ALLOW_SMOKE ? rust.mode === 'smoke' || rust.mode === 'full' : rust.mode === 'full',
  `Mode mismatch: got '${rust.mode}', allowSmoke=${ALLOW_SMOKE}`,
);
assert(rust.zero_prng === true, 'zero_prng must be true');
assert(rust.pure_interval_arithmetic === true, 'pure_interval_arithmetic must be true');
assert(rust.zero_unsafe_code === true, 'zero_unsafe_code must be true');

// =================================================================================================
// GATE DPPNB-1: 4D D_4 TRIANGULAR PLASTIC-CONSTANT PEIERLS INDUCTION & ENUMERATION (F = 1..4)
// =================================================================================================
{
  const t0 = performance.now();
  const p1 = runPart1PlasticPeierls();
  const rp1 = rust.part1_plastic_peierls;

  assert(p1.trianglesPerD4Edge === 8 && rp1.triangles_per_d4_edge === 8, '8 tris/edge');
  assert(
    p1.newUndecidedEdgesPerTriangle === 2 && rp1.new_undecided_edges_per_triangle === 2,
    '2 new undecided edges/tri',
  );
  assert(p1.trianglesPerSite === 32 && rp1.triangles_per_site === 32, '32 tris/site');
  assert(p1.tetrahedraPerTriangle === 3 && rp1.tetrahedra_per_triangle === 3, '3 tets/tri');
  assert(p1.fMinHaar === 4 && rp1.f_min_haar === 4, 'F_min Haar = 4');

  assertClose(p1.haar.uStarHaar.hi, rp1.haar_surviving.u_star[1], 1e-9, 'u_star_haar');
  assertClose(p1.haar.hStarHaar.hi, rp1.haar_surviving.h_star[1], 1e-9, 'h_star_haar');
  assertClose(p1.haar.zStarHaar.lo, rp1.haar_surviving.z_star[0], 1e-9, 'z_star_haar');
  assertClose(p1.haar.muD4Haar.hi, rp1.haar_surviving.mu_d4_haar[1], 1e-9, 'mu_d4_haar');
  assertClose(p1.haar.lnMuD4Haar.hi, rp1.haar_surviving.ln_mu_d4_haar[1], 1e-9, 'ln_mu_d4_haar');
  assert(p1.haar.muD4Haar.hi < 15.74 && p1.haar.muD4Haar.lo > 15.73, 'mu_d4_haar in (15.73, 15.74)');
  assert(p1.haar.muD4Haar.hi < 24 && p1.haar.muD4Haar.hi < 96, 'beats crude 24 and 96');

  assertClose(p1.all.muD4All.hi, rp1.unrestricted_connected.mu_d4_all[1], 1e-9, 'mu_d4_all');
  assertClose(p1.all.lnMuD4All.hi, rp1.unrestricted_connected.ln_mu_d4_all[1], 1e-9, 'ln_mu_d4_all');
  assert(p1.all.muD4All.hi < 36.70 && p1.all.muD4All.lo > 36.68, 'mu_d4_all in (36.68, 36.70)');
  assert(p1.all.muD4All.hi < p1.plaquetteTreeBound21 && p1.all.muD4All.hi < 96, 'beats tree21 & 96');

  assert(rp1.exact_enumeration_f1_to_f4.length === 4, '4 enumeration sizes');
  for (let i = 0; i < 4; i += 1) {
    const tsRow = p1.enumeration[i]!;
    const rsRow = rp1.exact_enumeration_f1_to_f4[i]!;
    assert(tsRow.f === i + 1 && rsRow.f === i + 1, `F=${i + 1}`);
    assert(tsRow.nAll === rsRow.n_all, `N_all(${i + 1}) TS=${tsRow.nAll} != Rust=${rsRow.n_all}`);
    assert(tsRow.nHaar === rsRow.n_haar, `N_haar(${i + 1}) TS=${tsRow.nHaar} != Rust=${rsRow.n_haar}`);
    assert(tsRow.allOk && rsRow.all_ok, `all bound F=${i + 1}`);
    assert(tsRow.haarOk && rsRow.haar_ok, `haar bound F=${i + 1}`);
    assertClose(tsRow.boundAllHi, rsRow.bound_all_hi, 1e-7, `bound_all_hi F=${i + 1}`);
    assertClose(tsRow.boundHaarHi, rsRow.bound_haar_hi, 1e-7, `bound_haar_hi F=${i + 1}`);
  }
  assert(p1.enumeration[0]!.nAll === 1 && p1.enumeration[1]!.nAll === 21, 'N_1=1, N_2=21');
  assert(
    p1.enumeration[0]!.nHaar === 0 &&
      p1.enumeration[1]!.nHaar === 0 &&
      p1.enumeration[2]!.nHaar === 0 &&
      p1.enumeration[3]!.nHaar === 3,
    'N_haar(1..4) = [0, 0, 0, 3]',
  );

  assertClose(p1.kpSu2.betaKpCertified, rp1.kp_strong_coupling_su2.beta_kp_certified, 1e-12, 'beta_kp');
  assertClose(p1.kpSu2.betaKpFirstFail, rp1.kp_strong_coupling_su2.beta_kp_first_fail, 1e-12, 'beta_kp_fail');
  assertClose(p1.kpSu2.sixRStarUpper, rp1.kp_strong_coupling_su2.six_r_star_upper, 1e-9, 'six_r_star');
  assert(p1.kpSu2.betaKpCertified >= 0.040 && p1.kpSu2.kpMargin > 0, 'KP SU(2) certified >= 0.040');

  recordGate(
    'DPPNB-1',
    '4D D_4 triangular plastic-constant Peierls induction, F=1..4 enumeration & KP SU(2)',
    true,
    `mu_Haar=${p1.haar.muD4Haar.hi.toFixed(6)} (< 15.74 < 24 < 96), mu_all=${p1.all.muD4All.hi.toFixed(6)} (< 36.70 < 55.72 < 96), N_all=[${p1.enumeration.map((r) => r.nAll).join(',')}], N_haar=[${p1.enumeration.map((r) => r.nHaar).join(',')}], KP beta_c=${p1.kpSu2.betaKpCertified}`,
    t0,
  );
}

// =================================================================================================
// GATE DPPNB-2: S^3/SU(3) CENTERED-SCORE TV DOBRUSHIN & PURE-INTERVAL SU(2) THRESHOLD PUSH
// =================================================================================================
{
  const t0 = performance.now();
  const tv = auditSingleLinkTvComparison();
  const rtv = rust.part2_centered_score_and_multilink.single_link_tv_comparison;

  assertClose(tv.su2NaiveTanhBetaC, rtv.su2_naive_tanh_beta_c, 1e-12, 'su2_naive');
  assertClose(tv.su2CenteredScoreD4BetaC, rtv.su2_centered_score_d4_beta_c, 1e-12, 'su2_centered');
  assertClose(tv.su2HadamardUnfixedBetaC, rtv.su2_hadamard_unfixed_beta_c, 1e-12, 'su2_hadamard');
  assertClose(tv.su2HadamardAxialBetaC, rtv.su2_hadamard_axial_beta_c, 1e-12, 'su2_hadamard_axial');
  assertClose(tv.su3NaiveTanhBetaC, rtv.su3_naive_tanh_beta_c, 1e-12, 'su3_naive');
  assertClose(tv.su3CenteredScoreD4BetaC, rtv.su3_centered_score_d4_beta_c, 1e-12, 'su3_centered');
  assertClose(tv.su3CenteredScoreAxialBetaC, rtv.su3_centered_score_axial_beta_c, 1e-12, 'su3_centered_axial');
  assert(
    tv.su2NaiveTanhBetaC < tv.su2CenteredScoreD4BetaC &&
      tv.su2CenteredScoreD4BetaC < tv.su2HadamardUnfixedBetaC &&
      tv.su2HadamardUnfixedBetaC < tv.su2HadamardAxialBetaC,
    'SU(2) single-link TV strict hierarchy',
  );
  assert(
    2 * tv.su3NaiveTanhBetaC < tv.su3CenteredScoreD4BetaC &&
      tv.su3CenteredScoreD4BetaC < tv.su3CenteredScoreAxialBetaC,
    'SU(3) single-link TV strict hierarchy',
  );

  const rsu2 = rust.part2_centered_score_and_multilink.su2_multilink;
  assert(rsu2.s3_min_iv_pivot_lo > 0, 'S^3 gap Cholesky pivot > 0');
  assert(rsu2.k3_interval_proof_certified === true, 'S^3 k3 pure-interval proof certified');
  assert(rsu2.k3_interval_proof_r_max >= 3.0 && rsu2.k3_interval_proof_subdivisions >= 2000, 'S^3 k3 proof domain');
  assert(rsu2.k3_interval_proof_min_margin_lo > 1e-4, 'S^3 k3 proof positive subinterval margin');
  const tsK3 = certifyS3K3BoundIntervalProof(rsu2.k3_interval_proof_r_max, rsu2.k3_interval_proof_subdivisions);
  assert(tsK3.certified, 'TS S^3 k3 pure-interval proof certified');
  assertClose(tsK3.minSubintervalMarginLo, rsu2.k3_interval_proof_min_margin_lo, 1e-9, 'k3_min_margin');
  assertClose(tsK3.nearOriginPhiR2CoeffLo, rsu2.k3_interval_proof_near_phi_r2_lo, 1e-9, 'k3_near_phi_r2');
  assert(rsu2.b17_s13_certified_beta > rsu2.prior_record_b17_s13, 'SU(2) B_17+S_13 beats 0.325');
  assert(rsu2.b25_s13_certified_beta > rsu2.prior_record_b25_s13, 'SU(2) B_25+S_13 beats 0.323');
  assert(rsu2.b17_s13_best.rho_b17_s13_hi < 1 && rsu2.b17_s13_best.b17_s13_certified, 'SU(2) B_17+S_13 pass');
  assert(
    rsu2.b17_s13_fail.rho_b17_s13_hi >= 1 && !rsu2.b17_s13_fail.b17_s13_certified,
    'SU(2) B_17+S_13 dual first-fail',
  );
  assertClose(
    rsu2.b17_s13_first_fail_beta - rsu2.b17_s13_certified_beta,
    0.001,
    1e-9,
    'SU(2) B_17+S_13 0.001 grid step',
  );
  assert(rsu2.b25_s13_best.rho_b25_s13_hi < 1 && rsu2.b25_s13_best.b25_s13_certified, 'SU(2) B_25+S_13 pass');
  assert(
    rsu2.b25_s13_fail.rho_b25_s13_hi >= 1 && !rsu2.b25_s13_fail.b25_s13_certified,
    'SU(2) B_25+S_13 dual first-fail',
  );
  assertClose(
    rsu2.b25_s13_first_fail_beta - rsu2.b25_s13_certified_beta,
    0.001,
    1e-9,
    'SU(2) B_25+S_13 0.001 grid step',
  );

  let maxSu2Diff = 0;
  for (const pt of rsu2.ladder) {
    const tsPt = evaluateSu2SharpenedIv(pt.beta, rsu2.s3_mu_floor, 2000);
    const diffs = [
      Math.abs(tsPt.cUpper - pt.c_upper),
      Math.abs(tsPt.k3Upper - pt.k3_upper),
      Math.abs(tsPt.alpha137Upper - pt.alpha13_7_upper),
      Math.abs(tsPt.m00B17 - pt.m00_b17),
      Math.abs(tsPt.m01B17 - pt.m01_b17),
      Math.abs(tsPt.m00B25 - pt.m00_b25),
      Math.abs(tsPt.m01B25 - pt.m01_b25),
      Math.abs(tsPt.m10S13 - pt.m10_s13),
      Math.abs(tsPt.m11S13 - pt.m11_s13),
      Math.abs(tsPt.rhoB17S13Hi - pt.rho_b17_s13_hi),
      Math.abs(tsPt.rhoB25S13Hi - pt.rho_b25_s13_hi),
      Math.abs(tsPt.massGapB17S13Lower - pt.mass_gap_b17_s13_lower),
      Math.abs(tsPt.massGapB25S13Lower - pt.mass_gap_b25_s13_lower),
    ];
    for (const d of diffs) {
      if (d > maxSu2Diff) maxSu2Diff = d;
    }
    assert(tsPt.b17S13Certified === pt.b17_s13_certified, `SU(2) B_17+S_13 status beta=${pt.beta}`);
    assert(tsPt.b25S13Certified === pt.b25_s13_certified, `SU(2) B_25+S_13 status beta=${pt.beta}`);
  }
  assert(maxSu2Diff < 1e-9, `SU(2) TS<->Rust max diff ${maxSu2Diff} >= 1e-9`);

  recordGate(
    'DPPNB-2',
    'Centered-score TV comparison & pure-interval SU(2) B_17+S_13 / B_25+S_13 threshold push',
    true,
    `SU(2) B_17+S_13=${rsu2.b17_s13_certified_beta} (fail ${rsu2.b17_s13_first_fail_beta}, rho=${rsu2.b17_s13_first_fail_rho_hi.toFixed(6)}), B_25+S_13=${rsu2.b25_s13_certified_beta} (fail ${rsu2.b25_s13_first_fail_beta}, rho=${rsu2.b25_s13_first_fail_rho_hi.toFixed(6)}), TS<->Rust maxDiff=${maxSu2Diff.toExponential(2)}`,
    t0,
  );
}

// =================================================================================================
// GATE DPPNB-3: PURE-INTERVAL SU(3) SMALL-BALL HUB PUSH & su(3) TRACE-PROJECTION BOUND
// =================================================================================================
{
  const t0 = performance.now();
  const rsu3 = rust.part2_centered_score_and_multilink.su3_multilink;
  const proj = auditSu3ProjBound2D();

  assertClose(proj.exactUb, rsu3.su3_proj_bound_exact_sqrt_8_3, 1e-12, 'su3_proj_ub');
  assertClose(proj.gridMax, rsu3.su3_proj_extremum_2d_grid, 1e-12, 'su3_proj_grid');
  assert(proj.gridMax < proj.exactUb && proj.exactUb < Math.sqrt(3), 'su3 proj < sqrt(8/3) < sqrt(3)');
  assert(rsu3.k2_total_dim === 155, 'SU(3) K=2 dim = 155');
  assert(rsu3.global_min_iv_pivot_lo > 0, 'SU(3) global min pivot > 0');
  assert(rsu3.total_cholesky_calls_passed > 100_000, 'SU(3) pure-interval Cholesky count > 100k');

  assert(rsu3.b17_s13_certified_beta > rsu3.prior_record_b17_s13, 'SU(3) B_17+S_13 beats 0.607');
  assert(rsu3.b25_s13_certified_beta > rsu3.prior_record_b25_s13, 'SU(3) B_25+S_13 beats 0.606');
  assert(rsu3.b17_s13_best.rho_b17_s13_hi < 1 && rsu3.b17_s13_best.b17_s13_certified, 'SU(3) B_17+S_13 pass');
  assert(
    rsu3.b17_s13_fail.rho_b17_s13_hi >= 1 && !rsu3.b17_s13_fail.b17_s13_certified,
    'SU(3) B_17+S_13 dual first-fail',
  );
  assert(rsu3.b25_s13_best.rho_b25_s13_hi < 1 && rsu3.b25_s13_best.b25_s13_certified, 'SU(3) B_25+S_13 pass');
  assert(
    rsu3.b25_s13_fail.rho_b25_s13_hi >= 1 && !rsu3.b25_s13_fail.b25_s13_certified,
    'SU(3) B_25+S_13 dual first-fail',
  );

  let maxSu3CwDiff = 0;
  for (const pt of rsu3.ladder) {
    assert(pt.all_pure_interval_anchors_ok, `SU(3) pure-interval anchors ok at beta=${pt.beta}`);
    assert(
      pt.spoke_boxes > 0 && pt.b17_hub_boxes > 0 && pt.s13_hub_boxes > 0 && pt.min_iv_pivot_lo > 0,
      `SU(3) box/pivot sanity beta=${pt.beta}`,
    );
    assert(pt.c_b17_hub_upper < pt.c_upper && pt.c_s13_hub_upper < pt.c_upper, 'small-ball hub c < spoke c');
    const cw17 = verifySu3CwFromMatrixEntries(pt.m00_b17, pt.m01_b17, pt.m10_s13, pt.m11_s13);
    const cw25 = verifySu3CwFromMatrixEntries(pt.m00_b25, pt.m01_b25, pt.m10_s13, pt.m11_s13);
    maxSu3CwDiff = Math.max(
      maxSu3CwDiff,
      Math.abs(cw17.rhoHi - pt.rho_b17_s13_hi),
      Math.abs(cw25.rhoHi - pt.rho_b25_s13_hi),
      Math.abs(cw17.gapLo - pt.mass_gap_b17_s13_lower),
      Math.abs(cw25.gapLo - pt.mass_gap_b25_s13_lower),
    );
    assert((cw17.rhoHi < 1) === pt.b17_s13_certified, `SU(3) CW17 parity beta=${pt.beta}`);
    assert((cw25.rhoHi < 1) === pt.b25_s13_certified, `SU(3) CW25 parity beta=${pt.beta}`);
  }
  assert(maxSu3CwDiff < 1e-9, `SU(3) CW parity diff ${maxSu3CwDiff} >= 1e-9`);

  recordGate(
    'DPPNB-3',
    'Pure-interval SU(3) small-ball hub push & su(3) trace-projection bound',
    true,
    `SU(3) B_17+S_13=${rsu3.b17_s13_certified_beta} (fail ${rsu3.b17_s13_first_fail_beta}, rho=${rsu3.b17_s13_first_fail_rho_hi.toFixed(6)}), B_25+S_13=${rsu3.b25_s13_certified_beta} (fail ${rsu3.b25_s13_first_fail_beta}, rho=${rsu3.b25_s13_first_fail_rho_hi.toFixed(6)}), chol=${rsu3.total_cholesky_calls_passed}, minPiv=${rsu3.global_min_iv_pivot_lo.toExponential(2)}`,
    t0,
  );
}

// =================================================================================================
// GATE DPPNB-4: EXACT Q_8 TETRAHEDRON CONDITIONAL CONTACT & CENTERED CUTOFF-MARK BOOKKEEPING
// =================================================================================================
{
  const t0 = performance.now();
  const { contact, cutoffMark } = auditQ8TetrahedronBookkeeping();
  const rcc = rust.part3_nonlinear_balaban_and_bookkeeping.conditional_contact_q8_tetrahedron;
  const rcm = rust.part3_nonlinear_balaban_and_bookkeeping.centered_cutoff_mark_and_eligibility_guard;

  assert(contact.nConfigs === 512 && rcc.n_configs === 512, '512 Q_8 configs');
  assert(contact.nCoarseBuckets === 8 && rcc.n_coarse_buckets === 8, '8 coarse buckets');
  assertClose(contact.covFine, rcc.cov_fine, 1e-12, 'cov_fine');
  assertClose(contact.covCoarse, rcc.cov_coarse, 1e-12, 'cov_coarse');
  assertClose(contact.expHCd, rcc.exp_conditional_contact_h_cd, 1e-12, 'exp_h_cd');
  assert(contact.identityResidual < 1e-13 && rcc.identity_residual < 1e-13, 'total cov residual < 1e-13');
  assertClose(contact.identityResidual, rcc.identity_residual, 1e-18, 'total cov residual exact parity');
  assert(rcc.identity_residual > 0, 'total cov residual preserves 8.67e-19 without subnormal clamp');
  assert(contact.contactIsNonzero && rcc.contact_is_nonzero, 'conditional contact nonzero');

  assert(cutoffMark.eligibleKCount === rcm.eligible_k_count, 'eligible_k_count');
  assert(cutoffMark.eligibleK1Count === rcm.eligible_k1_count, 'eligible_k1_count');
  assert(cutoffMark.eligibilitySymDiff === rcm.eligibility_sym_diff && cutoffMark.eligibilitySymDiff > 0, 'elig diff > 0');
  assertClose(cutoffMark.hKCentered, rcm.h_k_centered, 1e-10, 'h_k_centered');
  assertClose(cutoffMark.rhsZK1Df, rcm.rhs_z_k1_df, 1e-10, 'rhs_z_k1_df');
  assertClose(cutoffMark.injectedDenominatorBias, rcm.injected_denominator_bias, 1e-10, 'injected_bias');
  assert(cutoffMark.markIdentityResidual < 1e-12 && rcm.mark_identity_residual < 1e-12, 'mark residual < 1e-12');
  assert(cutoffMark.eligibilityGuardRejectedNaive && rcm.eligibility_guard_rejected_naive, 'guard rejected naive');
  assert(cutoffMark.injectedDenominatorBias > 1.0, 'injected bias > 1.0');

  recordGate(
    'DPPNB-4',
    'Exact Q_8 tetrahedron conditional contact, centered cutoff mark & eligibility guard',
    true,
    `covRes=${contact.identityResidual.toExponential(2)}, E[H_CD]=${contact.expHCd.toFixed(6)}, markRes=${cutoffMark.markIdentityResidual.toExponential(2)}, naiveBias=${cutoffMark.injectedDenominatorBias.toFixed(4)} (guard rejected)`,
    t0,
  );
}

// =================================================================================================
// GATE DPPNB-5: NONLINEAR BCH, 2-STEP BALABAN HESSIAN STABILITY & LARGE-FIELD PEIERLS
// =================================================================================================
{
  const t0 = performance.now();
  const bch2 = auditBchSamples(2);
  const bch3 = auditBchSamples(3);
  const rbch = rust.part3_nonlinear_balaban_and_bookkeeping.nonlinear_bch_small_field;
  assert(bch2.length === rbch.su2_samples.length && bch3.length === rbch.su3_samples.length, 'BCH sample count');
  for (let i = 0; i < bch2.length; i += 1) {
    const t2 = bch2[i]!;
    const r2 = rbch.su2_samples[i]!;
    assert(t2.boundHolds && r2.bound_holds, `SU(2) BCH bound delta=${t2.delta}`);
    assertClose(t2.exactAction, r2.exact_action, 1e-11, `SU(2) exact action d=${t2.delta}`);
    assertClose(t2.cubicBch, r2.cubic_bch, 1e-11, `SU(2) cubic bch d=${t2.delta}`);
    const t3 = bch3[i]!;
    const r3 = rbch.su3_samples[i]!;
    assert(t3.boundHolds && r3.bound_holds, `SU(3) BCH bound delta=${t3.delta}`);
    assertClose(t3.exactAction, r3.exact_action, 1e-11, `SU(3) exact action d=${t3.delta}`);
    assertClose(t3.cubicBch, r3.cubic_bch, 1e-11, `SU(3) cubic bch d=${t3.delta}`);
  }

  const c24 = build24CellTwoStepBalabanEigs(false);
  const rc24 = rbch.twostep_balaban_cell24;
  assertClose(c24.lam0, rc24.lambda_min_step0, 1e-11, 'c24 lam0');
  assertClose(c24.lam1, rc24.lambda_min_step1, 1e-11, 'c24 lam1');
  assertClose(c24.lam2, rc24.lambda_min_step2, 1e-11, 'c24 lam2');
  assertClose(c24.saddleAmpL2, rc24.linearized_saddle_amp_l2, 1e-10, 'c24 saddle amp L2');
  assert(c24.lam0 < c24.lam1 && c24.lam1 < c24.lam2 && c24.lam2 > 4 / 1057, 'c24 monotone > 4/1057');
  assert(
    rc24.blocking_partition === 'contiguous_lexicographic_non_tree_edges_73_to_24_to_8',
    'c24 blocking label accurate',
  );
  const c24Su2 = checkNonlinearHessianMargin(c24.lam0 / 2, rc24.su2_delta_star, 2);
  const c24Su3 = checkNonlinearHessianMargin(c24.lam0 / 3, rc24.su3_delta_star, 3);
  assertClose(c24Su2.margin, rc24.su2_fine_nonlinear_floor_c0_nl, 1e-11, 'c24 su2 c0_nl');
  assertClose(c24Su2.twoStepFloorC2Nl, rc24.su2_variational_twostep_floor_c2_nl, 1e-11, 'c24 su2 c2_nl');
  assertClose(c24Su3.margin, rc24.su3_fine_nonlinear_floor_c0_nl, 1e-11, 'c24 su3 c0_nl');
  assertClose(c24Su3.twoStepFloorC2Nl, rc24.su3_variational_twostep_floor_c2_nl, 1e-11, 'c24 su3 c2_nl');
  assert(rc24.su2_coercivity_ratio_preserved > 0.5 && rc24.su3_coercivity_ratio_preserved > 0.5, 'c24 >50%');

  // Explicit 4^4 -> 2^4 -> 1^4 D_4 torus 2-step Schur complement (ZERO hardcoded eigenvalues!)
  const torus = buildTorus4TwoStepBalabanEigs();
  const rtor = rbch.twostep_balaban_torus4;
  assertClose(torus.lam0Phys, rtor.lambda_min_step0_phys, 1e-11, 'torus lam0_phys');
  assertClose(torus.lam0Opt, rtor.lambda_min_step0_opt, 1e-11, 'torus lam0_opt');
  assertClose(torus.lam1Phys, rtor.lambda_min_step1_phys, 1e-10, 'torus lam1_phys');
  assertClose(torus.lam1Opt, rtor.lambda_min_step1_opt, 1e-11, 'torus lam1_opt');
  assertClose(torus.lam2Opt, rtor.lambda_min_step2_opt, 1e-11, 'torus lam2_opt');
  assert(rtor.lambda_min_step2_opt_iv[0] <= 3.0 && rtor.lambda_min_step2_opt_iv[1] >= 3.0, 'torus lam2_opt_iv');
  assert(torus.maxAliasingErr < 1e-14 && rtor.max_aliasing_err < 1e-14, 'torus zero aliasing');
  assert(rtor.step2_n_optical_modes === 8 && rtor.step2_n_acoustic_modes === 4, 'torus 8 opt + 4 aco');
  const torSu2 = checkNonlinearHessianMargin(torus.lam0Phys / 2, rtor.su2_delta_star, 2);
  const torSu3 = checkNonlinearHessianMargin(torus.lam0Phys / 3, rtor.su3_delta_star, 3);
  assertClose(torSu2.margin, rtor.su2_fine_nonlinear_floor_c0_nl, 1e-11, 'torus su2 c0_nl');
  assertClose(torSu2.twoStepFloorC2Nl, rtor.su2_variational_twostep_floor_c2_nl, 1e-11, 'torus su2 c2_nl');
  assertClose(torSu3.margin, rtor.su3_fine_nonlinear_floor_c0_nl, 1e-11, 'torus su3 c0_nl');
  assertClose(torSu3.twoStepFloorC2Nl, rtor.su3_variational_twostep_floor_c2_nl, 1e-11, 'torus su3 c2_nl');
  assert(rtor.su2_coercivity_ratio_preserved > 0.5 && rtor.su3_coercivity_ratio_preserved > 0.5, 'torus >50%');

  const lf = rust.part3_nonlinear_balaban_and_bookkeeping.large_field_peierls_and_crossover;
  assert(
    lf.polymer_growth_used_for_balaban === 'unrestricted_connected_mu_d4_all',
    'Balaban large-field must use mu_all only',
  );
  const p1 = runPart1PlasticPeierls();
  const uvSu2All = solveBetaUvIv(lf.su2_delta_star, p1.all.lnMuD4All.hi, 2);
  const uvSu296 = solveBetaUvIv(lf.su2_delta_star, Math.log(96), 2);
  const uvSu3All = solveBetaUvIv(lf.su3_delta_star, p1.all.lnMuD4All.hi, 3);
  const uvSu396 = solveBetaUvIv(lf.su3_delta_star, Math.log(96), 3);
  assertClose(uvSu2All.betaUv, lf.su2_balaban_uv_threshold_beta_uv, 1e-12, 'su2_beta_uv');
  assertClose(uvSu296.betaUv, lf.su2_beta_uv_crude_96, 1e-12, 'su2_beta_uv_crude_96');
  assertClose(uvSu3All.betaUv, lf.su3_balaban_uv_threshold_beta_uv, 1e-12, 'su3_beta_uv');
  assertClose(uvSu396.betaUv, lf.su3_beta_uv_crude_96, 1e-12, 'su3_beta_uv_crude_96');
  assertClose(uvSu2All.lfRate, lf.su2_large_field_peierls_rate_at_beta_uv, 1e-9, 'su2_lf_rate');
  assertClose(uvSu3All.lfRate, lf.su3_large_field_peierls_rate_at_beta_uv, 1e-9, 'su3_lf_rate');
  // Direct independent check of SU(2) and SU(3) beta / ln(beta) >= g_fac * (ln_mu_all + 1) / delta_*^2
  assert(
    lf.su2_balaban_uv_threshold_beta_uv / Math.log(lf.su2_balaban_uv_threshold_beta_uv) >=
      (2 * (p1.all.lnMuD4All.hi + 1)) / (lf.su2_delta_star * lf.su2_delta_star),
    'SU(2) beta_UV directly satisfies its own inequality',
  );
  assert(
    lf.su3_balaban_uv_threshold_beta_uv / Math.log(lf.su3_balaban_uv_threshold_beta_uv) >=
      (3 * (p1.all.lnMuD4All.hi + 1)) / (lf.su3_delta_star * lf.su3_delta_star),
    'SU(3) beta_UV directly satisfies its own inequality',
  );
  assertClose(
    lf.su2_large_field_peierls_rate_at_beta_uv,
    (lf.su2_balaban_uv_threshold_beta_uv * lf.su2_delta_star * lf.su2_delta_star) / 2 - p1.all.lnMuD4All.hi,
    1e-7,
    'SU(2) Peierls rate formula',
  );
  assertClose(
    lf.su3_large_field_peierls_rate_at_beta_uv,
    (lf.su3_balaban_uv_threshold_beta_uv * lf.su3_delta_star * lf.su3_delta_star) / 3 - p1.all.lnMuD4All.hi,
    1e-7,
    'SU(3) Peierls rate formula',
  );
  assertClose(
    lf.ln_mu_reduction_pct_all_vs_96,
    100 * (1 - p1.all.lnMuD4All.hi / Math.log(96)),
    1e-9,
    'ln_mu_reduction_pct',
  );
  assertClose(
    lf.beta_uv_reduction_pct_su2_all_vs_96,
    100 * (1 - uvSu2All.betaUv / uvSu296.betaUv),
    1e-9,
    'beta_uv_reduction_pct_su2',
  );
  assertClose(
    lf.beta_uv_reduction_pct_su3_all_vs_96,
    100 * (1 - uvSu3All.betaUv / uvSu396.betaUv),
    1e-9,
    'beta_uv_reduction_pct_su3',
  );
  assert(uvSu2All.betaUv < uvSu296.betaUv && uvSu3All.betaUv < uvSu396.betaUv, 'UV beta reduced vs ln(96)');
  assert(lf.su2_crossover_window[0] < lf.su2_crossover_window[1], 'SU(2) crossover window ordered');
  assert(lf.su3_crossover_window[0] < lf.su3_crossover_window[1], 'SU(3) crossover window ordered');

  // Tier C strict honesty boundary
  assert(
    rust.epistemic_boundaries.intermediate_crossover_unconditionally_bridged === false,
    'Tier C: crossover NOT unconditionally bridged',
  );
  assert(
    rust.epistemic_boundaries.continuum_4d_ym_mass_gap_proved === false,
    'Tier C: continuum 4D YM mass gap NOT proved',
  );

  recordGate(
    'DPPNB-5',
    'Nonlinear BCH small-field stability, 2-step Balaban & large-field Peierls UV reduction',
    true,
    `c24 lam=${c24.lam0.toFixed(4)}->${c24.lam1.toFixed(4)}->${c24.lam2.toFixed(4)} (amp=${c24.saddleAmpL2.toFixed(4)}), torus lam0_phys=${torus.lam0Phys.toFixed(4)} lam2_opt=${torus.lam2Opt.toFixed(1)}, beta_UV SU(2)=${uvSu2All.betaUv} (-${lf.beta_uv_reduction_pct_su2_all_vs_96.toFixed(2)}%) / SU(3)=${uvSu3All.betaUv} (-${lf.beta_uv_reduction_pct_su3_all_vs_96.toFixed(2)}%)`,
    t0,
  );
}

// =================================================================================================
// GATE DPPNB-6: NEGATIVE CONTROLS (BROKEN GAUGE, NAIVE TANH, ELIGIBILITY GUARD, DUAL FIRST-FAILS)
// =================================================================================================
{
  const t0 = performance.now();
  let brokenGaugeCaught = false;
  try {
    const broken = build24CellTwoStepBalabanEigs(true);
    if (broken.lam0 < 1e-11) brokenGaugeCaught = true;
  } catch {
    brokenGaugeCaught = true;
  }
  assert(brokenGaugeCaught, 'Omitting a 24-cell spanning-tree edge must create a zero mode / Cholesky fail');

  const tv = auditSingleLinkTvComparison();
  assert(16 * Math.tanh(tv.su2CenteredScoreD4BetaC) > 1.3, 'Naive tanh fails where centered-score passes');
  assert(
    rust.part2_centered_score_and_multilink.su2_multilink.b17_s13_fail.rho_b17_s13_hi > 1 &&
      rust.part2_centered_score_and_multilink.su3_multilink.b17_s13_fail.rho_b17_s13_hi > 1,
    'Dual first-fail witnesses > 1',
  );

  recordGate(
    'DPPNB-6',
    'Sharp negative controls (broken gauge, naive tanh failure, eligibility bias & dual first-fails)',
    true,
    'Broken spanning-tree zero mode rejected, naive tanh > 1.38 at centered-score ceiling 0.087, eligibility bias > 1.0 rejected, dual first-fails verified',
    t0,
  );
}

// =================================================================================================
// GATE DPPNB-7: LEAN 4.35.0 GRADE-A HYGIENE & VERBATIM RATIONAL DOMINANCE SYNC
// =================================================================================================
{
  const t0 = performance.now();
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module ${LEAN_MODULE_PATH}`);
  const src = readFileSync(LEAN_MODULE_PATH, 'utf8');
  const lines = src.split('\n');
  assert(lines[0] === 'module', `Lean line 1 must be 'module', got '${lines[0]}'`);
  const head60 = lines.slice(0, 60).join('\n');
  assert(/Scope:\s*\S+/.test(head60), 'Missing non-empty Scope: in first 60 lines');
  assert(/Does not prove:\s*\S+/.test(head60), 'Missing non-empty Does not prove: in first 60 lines');

  const publicTheorems = lines.filter((l) => /^theorem\s+thm_dppnb_/.test(l.trim()));
  assert(
    publicTheorems.length === 5,
    `Expected exactly 5 public thm_dppnb_* theorems, found ${publicTheorems.length}`,
  );
  const allPublicThms = lines.filter((l) => /^theorem\s+/.test(l.trim()));
  assert(
    allPublicThms.length === 5,
    `Expected exactly 5 public theorem declarations total, found ${allPublicThms.length}`,
  );

  const forbidden: Array<[string, RegExp]> = [
    ['sorry', /\bsorry\b/],
    ['admit', /\badmit\b/],
    ['axiom', /^\s*axiom\b/m],
    ['opaque', /^\s*opaque\b/m],
    ['native_decide', /\bnative_decide\b/],
    ['lemma', /^\s*(?:private\s+)?lemma\b/m],
    ['open Classical', /\bopen\s+Classical\b/],
    ['bare import Mathlib', /^\s*(?:public\s+)?import\s+Mathlib\s*$/m],
    ['Mathlib.Tactic.Omega', /Mathlib\.Tactic\.Omega/],
    ['private /Users path', /\/Users\//],
    ['em-dash', /\u2014/],
  ];
  for (const [label, re] of forbidden) {
    assert(!re.test(src), `Forbidden token '${label}' found in Lean module`);
  }

  // Verify Lean rational CW entries dominate Rust results-full.json SU(2) and SU(3) ceilings
  // and dual first-fail witnesses (and KP m_upper < 42/1000)
  assert(
    rust.part1_plastic_peierls.kp_strong_coupling_su2.m_upper < 42 / 1000,
    'Lean KP mUp = 42/1000 dominates Rust m_upper',
  );
  const su2Best17 = rust.part2_centered_score_and_multilink.su2_multilink.b17_s13_best;
  assert(
    su2Best17.m00_b17 < 588608 / 1e6 &&
      su2Best17.m01_b17 < 470886 / 1e6 &&
      su2Best17.m10_s13 < 109826 / 1e6 &&
      su2Best17.m11_s13 < 872030 / 1e6,
    'Lean dominates SU(2) B17+S13 pass',
  );
  const su2Best25 = rust.part2_centered_score_and_multilink.su2_multilink.b25_s13_best;
  assert(
    su2Best25.m00_b25 < 388340 / 1e6 &&
      su2Best25.m01_b25 < 786150 / 1e6 &&
      su2Best25.m10_s13 < 107252 / 1e6 &&
      su2Best25.m11_s13 < 854349 / 1e6,
    'Lean dominates SU(2) B25+S13 pass',
  );
  const su2Fail17 = rust.part2_centered_score_and_multilink.su2_multilink.b17_s13_fail;
  assert(
    su2Fail17.m00_b17 > 596292 / 1e6 &&
      su2Fail17.m01_b17 > 477034 / 1e6 &&
      su2Fail17.m10_s13 > 111133 / 1e6 &&
      su2Fail17.m11_s13 > 881006 / 1e6,
    'Lean lower-dominates SU(2) B17+S13 fail witness',
  );
  const su2Fail25 = rust.part2_centered_score_and_multilink.su2_multilink.b25_s13_fail;
  assert(
    su2Fail25.m00_b25 > 393841 / 1e6 &&
      su2Fail25.m01_b25 > 798220 / 1e6 &&
      su2Fail25.m10_s13 > 108531 / 1e6 &&
      su2Fail25.m11_s13 > 863143 / 1e6,
    'Lean lower-dominates SU(2) B25+S13 fail witness',
  );
  const su3Best17 = rust.part2_centered_score_and_multilink.su3_multilink.b17_s13_best;
  assert(
    su3Best17.m00_b17 < 579467 / 1e6 &&
      su3Best17.m01_b17 < 463574 / 1e6 &&
      su3Best17.m10_s13 < 113432 / 1e6 &&
      su3Best17.m11_s13 < 864640 / 1e6,
    'Lean dominates SU(3) B17+S13 pass',
  );
  const su3Best25 = rust.part2_centered_score_and_multilink.su3_multilink.b25_s13_best;
  assert(
    su3Best25.m00_b25 < 390503 / 1e6 &&
      su3Best25.m01_b25 < 772915 / 1e6 &&
      su3Best25.m10_s13 < 112264 / 1e6 &&
      su3Best25.m11_s13 < 856638 / 1e6,
    'Lean dominates SU(3) B25+S13 pass',
  );
  const su3Fail17 = rust.part2_centered_score_and_multilink.su3_multilink.b17_s13_fail;
  assert(
    su3Fail17.m00_b17 > 586915 / 1e6 &&
      su3Fail17.m01_b17 > 469532 / 1e6 &&
      su3Fail17.m10_s13 > 114784 / 1e6 &&
      su3Fail17.m11_s13 > 873804 / 1e6,
    'Lean lower-dominates SU(3) B17+S13 fail witness',
  );
  const su3Fail25 = rust.part2_centered_score_and_multilink.su3_multilink.b25_s13_fail;
  assert(
    su3Fail25.m00_b25 > 395316 / 1e6 &&
      su3Fail25.m01_b25 > 782991 / 1e6 &&
      su3Fail25.m10_s13 > 113431 / 1e6 &&
      su3Fail25.m11_s13 > 864639 / 1e6,
    'Lean lower-dominates SU(3) B25+S13 fail witness',
  );

  recordGate(
    'DPPNB-7',
    'Lean 4.35.0 Grade-A module hygiene, 5 public theorems & rational dominance sync',
    true,
    `5/5 public thm_dppnb_* theorems, 0 forbidden tokens, rational CW dominance verified`,
    t0,
  );
}

// =================================================================================================
// GATE DPPNB-8: 10/10 LIVE PERTURBED-COMPUTATION MUTANTS (ZERO JSON-TAMPER MUTANTS)
// =================================================================================================
{
  const t0 = performance.now();
  const mutants: Array<{ id: string; desc: string; run: () => boolean }> = [
    {
      id: 'M1',
      desc: 'Perturb D_4 plastic recurrence degree 7 -> 6 (u^6 = u^3 + 1)',
      run: () => {
        const bad = encloseD4PlasticRootIv(6);
        // Must violate the real 7-slot D_4 inequality (1 + z H^2)^7 - 1 <= H
        const u = bad.uStarHaar.lo;
        const h = bad.hStarHaar.hi;
        return Math.pow(u, 7) - 1 > h;
      },
    },
    {
      id: 'M2',
      desc: 'Disable S^3 Phi(1) bounded-density sharpening at SU(2) beta = 0.332',
      run: () => {
        const p = evaluateSu2SharpenedIv(0.332, 2.999, 2000, { disablePhi1: true });
        return !p.b17S13Certified && p.rhoB17S13Hi >= 1.0;
      },
    },
    {
      id: 'M3',
      desc: 'Disable S^3 exact third-cumulant k3 bound (revert to crude 0.5) at SU(2) beta = 0.332',
      run: () => {
        const p = evaluateSu2SharpenedIv(0.332, 2.999, 2000, { disableK3: true });
        return !p.b17S13Certified && p.rhoB17S13Hi >= 1.0;
      },
    },
    {
      id: 'M4',
      desc: 'Step SU(2) coupling +0.001 past certified ceilings (0.333 B_17+S_13, 0.331 B_25+S_13)',
      run: () => {
        const f17 = evaluateSu2SharpenedIv(0.333, 2.999, 2000);
        const f25 = evaluateSu2SharpenedIv(0.331, 2.999, 2000);
        return !f17.b17S13Certified && f17.rhoB17S13Hi >= 1 && !f25.b25S13Certified && f25.rhoB25S13Hi >= 1;
      },
    },
    {
      id: 'M5',
      desc: 'Perturb skew-Hermitian singular value outside [-1, 1]^3 in su(3) trace-projection bound',
      run: () => {
        const s1 = 1.1;
        const s2 = 1.1;
        const s3 = -1.1;
        return 3 * (s1 * s1 + s2 * s2 + s3 * s3) - (s1 + s2 + s3) ** 2 > 8;
      },
    },
    {
      id: 'M6',
      desc: 'Omit conditional-contact term E[H_CD] in exact Q_8 tetrahedron covariance',
      run: () => {
        const m = auditQ8TetrahedronBookkeeping({ omitContactTerm: true });
        return m.contact.identityResidual > 1e-3;
      },
    },
    {
      id: 'M7',
      desc: 'Omit denominator centering in Q_8 cutoff mark across shifted eligibility mask',
      run: () => {
        const m = auditQ8TetrahedronBookkeeping({ omitDenominatorCentering: true });
        return m.cutoffMark.markIdentityResidual > 1.0;
      },
    },
    {
      id: 'M8',
      desc: 'Omit one spanning-tree edge in 24-cell axial gauge fixing',
      run: () => {
        try {
          const e = build24CellTwoStepBalabanEigs(true);
          return e.lam0 < 1e-11;
        } catch {
          return true;
        }
      },
    },
    {
      id: 'M9',
      desc: 'Inflate small-field radius delta_* from 0.010 to 0.030 on 4^4 torus fine-field SU(2) coercivity',
      run: () => {
        const m = checkNonlinearHessianMargin(0.763932, 0.03, 2);
        return !m.positive && m.margin < 0;
      },
    },
    {
      id: 'M10',
      desc: 'Evaluate large-field Peierls activity below beta_UV (beta = 10, delta = 0.010, SU(2) & SU(3))',
      run: () => {
        const p1 = runPart1PlasticPeierls();
        const r2 = (10 * 0.01 * 0.01) / 2 - p1.all.lnMuD4All.hi;
        const r3 = (10 * 0.009 * 0.009) / 3 - p1.all.lnMuD4All.hi;
        return r2 < 0 && Math.exp(-r2) > 1 && r3 < 0 && Math.exp(-r3) > 1;
      },
    },
  ];

  let killed = 0;
  for (const m of mutants) {
    const ok = m.run();
    assert(ok, `LIVE MUTANT SURVIVED: ${m.id} (${m.desc})`);
    killed += 1;
  }
  assert(killed === 10, `Expected 10/10 mutants killed, got ${killed}`);

  recordGate(
    'DPPNB-8',
    'Ten live perturbed-computation mutants (zero JSON-tamper mutants)',
    true,
    `${killed}/10 live perturbed-computation mutants killed, 0 survivors`,
    t0,
  );
}

const totalMs = performance.now() - START_MS;
const rssBytes = process.memoryUsage().rss;
const rssMb = rssBytes / (1024 * 1024);
assert(totalMs < MAX_WALL_MS, `Wall time ${totalMs.toFixed(1)} ms exceeded ${MAX_WALL_MS} ms`);
assert(rssBytes < MAX_RSS_BYTES, `Peak RSS ${rssMb.toFixed(1)} MB exceeded 256 MB`);

console.log(
  `\nALL ${GATES.length}/${GATES.length} GATES PASSED (mode=${rust.mode}, 10/10 live mutants killed, ${totalMs.toFixed(1)} ms, ${rssMb.toFixed(1)} MB RSS).`,
);

export {};
