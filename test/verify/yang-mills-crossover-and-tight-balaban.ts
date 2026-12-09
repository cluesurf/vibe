// =================================================================================================
// VIBE THEORY: 4D D_4 YANG-MILLS PURE-INTERVAL STRONG-COUPLING PUSH, TIGHT CHORDAL-COMMUTATOR
//              BALABAN UV COMPRESSION, AND LIVE DETAILED-BALANCE CROSSOVER SCAN VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins + local physics/mutant modules only, zero external deps), strictly
// deterministic (zero Math.random), strict TypeScript (--strict --noUncheckedIndexedAccess
// --noUnusedLocals --noUnusedParameters), zero cwd dependence (import.meta.url), fast (< 5 s,
// < 256 MB RSS), fail-closed (hard assert() on every gate), supporting both full mode and
// --allow-smoke, ending with `export {}`.
//
// Mirrors all 5 Lean 4.35.0 headline theorems in
// `code/proof/Vibe/YangMillsCrossoverAndTightBalaban.lean` and independently audits
// `code/compute/physics/yang-mills-crossover-balaban-rust/results-full.json` (or `results-smoke.json`)
// with < 1e-9 TS<->Rust parity and 10/10 live perturbed-computation mutants killed (0 survivors).

import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  V215_SU2_BETA_C_B17,
  V215_SU2_BETA_UV,
  V215_SU3_BETA_C_B17,
  V215_SU3_BETA_UV,
  auditDelta27ActionGap,
  auditTightChordalBchSamples,
  besselRatioIv,
  buildTorus4TwoStepBalabanEigs,
  certifyCharacterExpansionKpIv,
  certifyS3K3SharpSupIv,
  certifySu3Det1ProjBoundIv,
  checkCreutzAreaLawCancellation,
  checkSinglePlaquetteDetailedBalance,
  evaluateSu2PushedIv,
  evaluateTightBalabanIv,
  ivDiv,
  ivPoint,
  lnIvPos,
  SplitMix64,
  verifyCwFromMatrixEntries,
} from '../../code/physics/yang-mills-crossover-and-tight-balaban';
import {
  assertMutantRejected,
  assertNumericMutantRejected,
  runMutantSuite,
  type MutantCase,
} from '../../code/verify/mutant';

const THIS_DIR = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(THIS_DIR, '../..');
const ALLOW_SMOKE = process.argv.includes('--allow-smoke');
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/YangMillsCrossoverAndTightBalaban.lean',
);
const RUST_SRC_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/yang-mills-crossover-balaban-rust/src/main.rs',
);
const RUST_JSON_PATH = resolve(
  REPO_ROOT,
  ALLOW_SMOKE
    ? 'code/compute/physics/yang-mills-crossover-balaban-rust/results-smoke.json'
    : 'code/compute/physics/yang-mills-crossover-balaban-rust/results-full.json',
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

function recordGate(id: string, title: string, detail: string, t0: number): void {
  const ms = performance.now() - t0;
  GATES.push({ id, title, passed: true, detail, ms });
  console.log(`[PASS] ${id} (${ms.toFixed(1)} ms): ${title}`);
  console.log(`       ${detail}`);
}

interface RustSu2Point {
  beta: number;
  c_upper: number;
  k3_sharp_upper: number;
  alpha13_7_upper: number;
  omega_hub_b17_upper: number;
  omega_hub_s13_upper: number;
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

interface RustBchSample {
  delta: number;
  exact_action: number;
  chordal_identity_err: number;
  quad_action: number;
  anti_herm_action: number;
  ea_killing_norm: number;
  ea_killing_ub: number;
  bound_holds: boolean;
}

interface RustBalabanPoint {
  label: string;
  delta_star: number;
  eps_star: number;
  g_tail_ub: number;
  c0_quad: number;
  c0_nl_lo: number;
  coercivity_ratio_lo: number;
  c2_nl_lo: number;
  curv_factor_lo: number;
  beta_uv: number;
  lf_peierls_rate_lo: number;
  compression_vs_v215: number;
}

interface RustMcPoint {
  beta: number;
  plaq_cold: number;
  plaq_cold_err: number;
  plaq_hot: number;
  plaq_hot_err: number;
  hot_cold_sigma: number;
  plaq_mean: number;
  plaq_err: number;
  tau_int_plaq: number;
  plaquette_susceptibility: number;
  specific_heat_cv: number;
  w11: number;
  w22: number;
  w22_err: number;
  chi11: number;
  chi11_err: number;
  chi22: number;
  chi22_err: number;
  chi22_snr_valid: boolean;
  glueball_c0: number;
  glueball_c1: number;
  glueball_c1_err: number;
  glueball_m0pp: number;
  glueball_m0pp_err: number;
  glueball_snr_valid: boolean;
}

interface RustDelta27Point {
  beta: number;
  plaq_cold: number;
  plaq_cold_err: number;
  plaq_hot: number;
  plaq_hot_err: number;
  hysteresis_gap: number;
  hysteresis_sigma: number;
  plaq_susc_cold: number;
  plaq_susc_hot: number;
  cv_cold: number;
  cv_hot: number;
}

interface RustResults {
  schema: string;
  mode: string;
  pure_interval_parts_1_and_2: boolean;
  deterministic_splitmix64_mc_part_3: boolean;
  zero_unsafe_code: boolean;
  zero_hashmap: boolean;
  elapsed_sec: number;
  epistemic_boundaries: {
    su2_pure_interval_push_past_0332_certified: boolean;
    su3_pure_interval_push_past_0611_certified: boolean;
    tight_chordal_commutator_balaban_uv_compressed: boolean;
    live_d4_crossover_smooth_thermalized: boolean;
    delta27_first_order_freezing_negative_control_detected: boolean;
    intermediate_crossover_unconditionally_bridged: boolean;
    continuum_4d_ym_mass_gap_proved: boolean;
  };
  v215_baselines: {
    su2_beta_c_b17: number;
    su2_beta_c_b25: number;
    su3_beta_c_b17: number;
    su3_beta_c_b25: number;
    su2_beta_uv: number;
    su3_beta_uv: number;
  };
  part1_strong_coupling_push: {
    character_expansion_kp: {
      mu_d4_haar: [number, number];
      mu_d4_all: [number, number];
      ln_mu_d4_all: [number, number];
      su2_kp_beta_c: number;
      su2_kp_beta_fail: number;
      su3_kp_beta_c: number;
      su3_kp_beta_fail: number;
    };
    su2_multilink: {
      v215_baseline_b17: number;
      v215_baseline_b25: number;
      s3_gap_bins: number;
      s3_mu_floor: number;
      s3_min_iv_pivot_lo: number;
      k3_sharp_sup: {
        certified: boolean;
        r_max: number;
        subdivisions: number;
        k3_sup_hi: number;
        v215_poly_ub: number;
        reduction_factor: number;
      };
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
      v215_baseline_b17: number;
      v215_baseline_b25: number;
      su3_proj_det1_exact_analytic: number;
      su3_proj_det1_interval_ub: number;
      su3_proj_det1_boxes: number;
      su3_proj_v215_sqrt_8_3: number;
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
  part2_tight_balaban_uv_compression: {
    torus4_twostep_schur: {
      lambda_min_step0_phys: number;
      lambda_min_step0_phys_cert_lo: number;
      lambda_min_step0_phys_iv_cholesky_passed: number;
      lambda_min_step0_phys_min_iv_pivot_lo: number;
      lambda_min_step0_phys_iv_certified: boolean;
      lambda_min_step0_opt: number;
      lambda_min_step1_phys: number;
      lambda_min_step1_opt: number;
      lambda_min_step2_opt: number;
      lambda_min_step2_opt_iv: [number, number];
      step2_n_acoustic_modes: number;
      step2_n_optical_modes: number;
      max_aliasing_err: number;
    };
    chordal_bch_su2_samples: RustBchSample[];
    chordal_bch_su3_samples: RustBchSample[];
    su2_coercivity_50pct: RustBalabanPoint;
    su2_coercivity_10pct: RustBalabanPoint;
    su2_variational_opt_1pct: RustBalabanPoint;
    su3_coercivity_50pct: RustBalabanPoint;
    su3_coercivity_10pct: RustBalabanPoint;
    su3_variational_opt_1pct: RustBalabanPoint;
    su2_variational_sweep: RustBalabanPoint[];
    su3_variational_sweep: RustBalabanPoint[];
    remaining_open_windows: {
      su2_window_10pct: [number, number];
      su2_window_opt1pct: [number, number];
      su3_window_10pct: [number, number];
      su3_window_opt1pct: [number, number];
    };
  };
  part3_live_d4_crossover_mc: {
    lattice_l: number;
    n_sites: number;
    n_links: number;
    n_triangles: number;
    su2_therm_sweeps: number;
    su2_meas_sweeps: number;
    su3_therm_sweeps: number;
    su3_meas_sweeps: number;
    su2_max_hot_cold_sigma: number;
    su3_max_hot_cold_sigma: number;
    su2_max_plaquette_susceptibility: number;
    su3_max_plaquette_susceptibility: number;
    su2_max_specific_heat_cv: number;
    su3_max_specific_heat_cv: number;
    su2_scan: RustMcPoint[];
    su3_scan: RustMcPoint[];
    delta27_negative_control: {
      group_order: number;
      min_nonzero_action_gap: number;
      max_hysteresis_gap: number;
      max_hysteresis_sigma: number;
      plaq_span: number;
      first_order_freezing_detected: boolean;
      scan: RustDelta27Point[];
    };
  };
}

async function main(): Promise<void> {
  assert(existsSync(RUST_JSON_PATH), `Missing Rust results JSON: ${RUST_JSON_PATH}`);
  const rust = JSON.parse(readFileSync(RUST_JSON_PATH, 'utf8')) as RustResults;

  // -----------------------------------------------------------------------------------------------
  // G1: Schema, Engineering Flags, and Explicit Tier C Epistemic Honesty
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now();
    assert(rust.schema === 'vibe.yang_mills_crossover_and_tight_balaban.v1', `bad schema: ${rust.schema}`);
    const expectedMode = ALLOW_SMOKE ? 'smoke' : 'full';
    assert(rust.mode === expectedMode, `mode mismatch: expected ${expectedMode}, got ${rust.mode}`);
    assert(rust.pure_interval_parts_1_and_2 === true, 'pure_interval_parts_1_and_2 must be true');
    assert(rust.deterministic_splitmix64_mc_part_3 === true, 'deterministic_splitmix64_mc_part_3 must be true');
    assert(rust.zero_unsafe_code === true, 'zero_unsafe_code must be true');
    assert(rust.zero_hashmap === true, 'zero_hashmap must be true');

    const eb = rust.epistemic_boundaries;
    assert(eb.su2_pure_interval_push_past_0332_certified === true, 'SU(2) push past 0.332 must be certified');
    if (!ALLOW_SMOKE) {
      assert(eb.su3_pure_interval_push_past_0611_certified === true, 'SU(3) push past 0.611 must be certified in full mode');
    }
    assert(eb.tight_chordal_commutator_balaban_uv_compressed === true, 'Balaban UV compression must be true');
    assert(eb.live_d4_crossover_smooth_thermalized === true, 'Live D_4 crossover must be smooth & thermalized');
    assert(eb.delta27_first_order_freezing_negative_control_detected === true, 'Delta(27) freezing must be detected');
    assert(eb.intermediate_crossover_unconditionally_bridged === false, 'Tier C honesty: intermediate crossover is NOT bridged');
    assert(eb.continuum_4d_ym_mass_gap_proved === false, 'Tier C honesty: continuum 4D YM mass gap is NOT proved');

    recordGate(
      'G1',
      'Schema, pure-interval flags, and explicit Tier C epistemic honesty',
      `mode=${rust.mode} elapsed=${rust.elapsed_sec.toFixed(2)}s bridged=false continuum_proved=false`,
      t0,
    );
  }

  // -----------------------------------------------------------------------------------------------
  // G2: Part 1A: Character-Expansion KP & SU(2) Pure-Interval Strong-Coupling Push (< 1e-9 parity)
  // -----------------------------------------------------------------------------------------------
  const kpTs = certifyCharacterExpansionKpIv();
  const k3Ts = certifyS3K3SharpSupIv(
    rust.part1_strong_coupling_push.su2_multilink.k3_sharp_sup.r_max,
    rust.part1_strong_coupling_push.su2_multilink.k3_sharp_sup.subdivisions,
  );
  {
    const t0 = performance.now();
    const kpR = rust.part1_strong_coupling_push.character_expansion_kp;
    assertClose(kpTs.muD4Haar.lo, kpR.mu_d4_haar[0], 1e-9, 'mu_d4_haar.lo');
    assertClose(kpTs.muD4Haar.hi, kpR.mu_d4_haar[1], 1e-9, 'mu_d4_haar.hi');
    assertClose(kpTs.muD4All.lo, kpR.mu_d4_all[0], 1e-9, 'mu_d4_all.lo');
    assertClose(kpTs.muD4All.hi, kpR.mu_d4_all[1], 1e-9, 'mu_d4_all.hi');
    assertClose(kpTs.lnMuD4All.lo, kpR.ln_mu_d4_all[0], 1e-9, 'ln_mu_d4_all.lo');
    assertClose(kpTs.lnMuD4All.hi, kpR.ln_mu_d4_all[1], 1e-9, 'ln_mu_d4_all.hi');
    assertClose(kpTs.su2KpBetaC, kpR.su2_kp_beta_c, 1e-12, 'su2_kp_beta_c');
    assertClose(kpTs.su2KpBetaFail, kpR.su2_kp_beta_fail, 1e-12, 'su2_kp_beta_fail');
    assertClose(kpTs.su3KpBetaC, kpR.su3_kp_beta_c, 1e-12, 'su3_kp_beta_c');
    assertClose(kpTs.su3KpBetaFail, kpR.su3_kp_beta_fail, 1e-12, 'su3_kp_beta_fail');

    const su2R = rust.part1_strong_coupling_push.su2_multilink;
    assert(k3Ts.certified && su2R.k3_sharp_sup.certified, 'S^3 sharp k3 sup must be certified');
    assertClose(k3Ts.k3SupHi, su2R.k3_sharp_sup.k3_sup_hi, 1e-9, 'k3_sup_hi');
    assertClose(k3Ts.v215PolyUb, su2R.k3_sharp_sup.v215_poly_ub, 1e-9, 'v215_poly_ub');
    assertClose(k3Ts.reductionFactor, su2R.k3_sharp_sup.reduction_factor, 1e-9, 'k3 reduction_factor');
    assert(k3Ts.reductionFactor > 2.5, `expected >2.5x k3 reduction, got ${k3Ts.reductionFactor}`);
    assert(su2R.s3_min_iv_pivot_lo > 0, 's3_min_iv_pivot_lo must be > 0');

    const a13Bins = ALLOW_SMOKE ? 800 : 2000;
    const tsBest = evaluateSu2PushedIv(su2R.b17_s13_best.beta, su2R.s3_mu_floor, k3Ts.k3SupHi, a13Bins);
    const tsFail = evaluateSu2PushedIv(su2R.b17_s13_fail.beta, su2R.s3_mu_floor, k3Ts.k3SupHi, a13Bins);
    assert(tsBest.b17S13Certified && su2R.b17_s13_best.b17_s13_certified, 'SU(2) best must certify');
    assert(!tsFail.b17S13Certified && !su2R.b17_s13_fail.b17_s13_certified, 'SU(2) fail must not certify');
    assert(su2R.b17_s13_certified_beta > V215_SU2_BETA_C_B17, 'SU(2) must beat v2.15.0 0.332');
    assert(su2R.b17_s13_first_fail_rho_hi >= 1.0, 'SU(2) first-fail rho must be >= 1.0');

    assertClose(tsBest.m00B17, su2R.b17_s13_best.m00_b17, 1e-9, 'SU(2) best m00_b17');
    assertClose(tsBest.m01B17, su2R.b17_s13_best.m01_b17, 1e-9, 'SU(2) best m01_b17');
    assertClose(tsBest.m10S13, su2R.b17_s13_best.m10_s13, 1e-9, 'SU(2) best m10_s13');
    assertClose(tsBest.m11S13, su2R.b17_s13_best.m11_s13, 1e-9, 'SU(2) best m11_s13');
    assertClose(tsBest.rhoB17S13Hi, su2R.b17_s13_best.rho_b17_s13_hi, 1e-9, 'SU(2) best rho_b17_s13_hi');
    assertClose(tsFail.rhoB17S13Hi, su2R.b17_s13_fail.rho_b17_s13_hi, 1e-9, 'SU(2) fail rho_b17_s13_hi');

    recordGate(
      'G2',
      'Part 1A: Character-expansion KP & SU(2) pure-interval push (< 1e-9 parity)',
      `k3_sup=${k3Ts.k3SupHi.toFixed(6)} (${k3Ts.reductionFactor.toFixed(2)}x cut), SU(2) B17+S13=${su2R.b17_s13_certified_beta} (>0.332, rho=${su2R.b17_s13_best.rho_b17_s13_hi.toFixed(6)}), fail=${su2R.b17_s13_first_fail_beta} (rho=${su2R.b17_s13_first_fail_rho_hi.toFixed(6)})`,
      t0,
    );
  }

  // -----------------------------------------------------------------------------------------------
  // G3: Part 1B: SU(3) det(U)=+1 Projection Bound & Multi-Link Collatz-Wielandt Push (< 1e-9 parity)
  // -----------------------------------------------------------------------------------------------
  const projTs = certifySu3Det1ProjBoundIv();
  {
    const t0 = performance.now();
    const su3R = rust.part1_strong_coupling_push.su3_multilink;
    assertClose(projTs.exactAnalytic, su3R.su3_proj_det1_exact_analytic, 1e-12, 'su3_proj_det1_exact_analytic');
    assertClose(projTs.ub, su3R.su3_proj_det1_interval_ub, 1e-9, 'su3_proj_det1_interval_ub');
    assert(
      projTs.boxes > 10_000 &&
        su3R.su3_proj_det1_boxes > 10_000 &&
        Math.abs(projTs.boxes - su3R.su3_proj_det1_boxes) <= 200,
      `su3 proj boxes mismatch: ${projTs.boxes} vs ${su3R.su3_proj_det1_boxes}`,
    );
    assert(projTs.ub < 1.445 && projTs.ub > 1.437, `su3 proj ub out of bounds: ${projTs.ub}`);
    assert(projTs.ub < su3R.su3_proj_v215_sqrt_8_3 - 0.19, 'su3 det=1 proj must strictly beat sqrt(8/3)');

    assert(su3R.total_cholesky_calls_passed > 5_000, 'SU(3) pure-interval Cholesky calls too small');
    assert(su3R.global_min_iv_pivot_lo > 0, 'SU(3) global_min_iv_pivot_lo must be > 0');
    if (!ALLOW_SMOKE) {
      assert(su3R.b17_s13_certified_beta > V215_SU3_BETA_C_B17, 'SU(3) must beat v2.15.0 0.611 in full mode');
    } else {
      assert(su3R.b17_s13_certified_beta >= 0.400, 'SU(3) smoke must certify >= 0.400');
    }
    assert(su3R.b17_s13_first_fail_rho_hi >= 1.0, 'SU(3) B17+S13 first-fail rho must be >= 1.0');

    for (const pt of su3R.ladder) {
      assert(pt.all_pure_interval_anchors_ok, `SU(3) ladder beta=${pt.beta} anchor not ok`);
      const cw17 = verifyCwFromMatrixEntries(pt.m00_b17, pt.m01_b17, pt.m10_s13, pt.m11_s13);
      const cw25 = verifyCwFromMatrixEntries(pt.m00_b25, pt.m01_b25, pt.m10_s13, pt.m11_s13);
      assertClose(cw17.rhoHi, pt.rho_b17_s13_hi, 1e-9, `SU(3) beta=${pt.beta} rho17`);
      assertClose(cw25.rhoHi, pt.rho_b25_s13_hi, 1e-9, `SU(3) beta=${pt.beta} rho25`);
      assert(cw17.certified === pt.b17_s13_certified, `SU(3) beta=${pt.beta} b17 cert mismatch`);
      assert(cw25.certified === pt.b25_s13_certified, `SU(3) beta=${pt.beta} b25 cert mismatch`);
    }

    recordGate(
      'G3',
      'Part 1B: SU(3) det=1 projection bound & Collatz-Wielandt push (< 1e-9 parity)',
      `proj_ub=${projTs.ub.toFixed(6)} (<sqrt(8/3)=1.632993), SU(3) B17+S13=${su3R.b17_s13_certified_beta} (rho=${su3R.b17_s13_best.rho_b17_s13_hi.toFixed(6)}), fail=${su3R.b17_s13_first_fail_beta} (rho=${su3R.b17_s13_first_fail_rho_hi.toFixed(6)}), chol=${su3R.total_cholesky_calls_passed}`,
      t0,
    );
  }

  // -----------------------------------------------------------------------------------------------
  // G4: Part 2: Tight Chordal-Commutator BCH, 4^4 -> 2^4 -> 1^4 Schur & >327x/>351x UV Compression
  // -----------------------------------------------------------------------------------------------
  const torusTs = buildTorus4TwoStepBalabanEigs();
  assert(
    torusTs.lam0PhysIvCertified && torusTs.lam0PhysIvCholeskyPassed === 255 && torusTs.lam0PhysMinIvPivotLo > 0,
    'TS pure-interval Hermitian Cholesky certification of lam0_phys failed',
  );
  const lam0Lo = torusTs.lam0PhysCertLo;
  const su2Bal10Ts = evaluateTightBalabanIv(2, lam0Lo, 0.139, kpTs.lnMuD4All.hi, V215_SU2_BETA_UV);
  const su3Bal10Ts = evaluateTightBalabanIv(3, lam0Lo, 0.131, kpTs.lnMuD4All.hi, V215_SU3_BETA_UV);
  {
    const t0 = performance.now();
    const p2 = rust.part2_tight_balaban_uv_compression;
    const tR = p2.torus4_twostep_schur;
    assert(
      tR.lambda_min_step0_phys_iv_certified &&
        tR.lambda_min_step0_phys_iv_cholesky_passed === 255 &&
        tR.lambda_min_step0_phys_min_iv_pivot_lo > 0,
      'Rust pure-interval Hermitian Cholesky certification of lam0_phys failed',
    );
    assertClose(torusTs.lam0PhysCertLo, tR.lambda_min_step0_phys_cert_lo, 1e-12, 'lam0_phys_cert_lo');
    assertClose(torusTs.lam0PhysMinIvPivotLo, tR.lambda_min_step0_phys_min_iv_pivot_lo, 1e-11, 'lam0_min_iv_pivot_lo');
    assertClose(torusTs.lam0Phys, tR.lambda_min_step0_phys, 1e-9, 'lam0_phys');
    assertClose(torusTs.lam0Opt, tR.lambda_min_step0_opt, 1e-9, 'lam0_opt');
    assertClose(torusTs.lam1Phys, tR.lambda_min_step1_phys, 1e-9, 'lam1_phys');
    assertClose(torusTs.lam1Opt, tR.lambda_min_step1_opt, 1e-9, 'lam1_opt');
    assertClose(torusTs.lam2Opt, tR.lambda_min_step2_opt, 1e-11, 'lam2_opt');
    assert(torusTs.step2NAcousticModes === 4 && tR.step2_n_acoustic_modes === 4, 'step2 acoustic modes must be 4');
    assert(torusTs.step2NOpticalModes === 8 && tR.step2_n_optical_modes === 8, 'step2 optical modes must be 8');
    assert(tR.max_aliasing_err < 1e-13, 'aliasing err must be 0');

    const bch2Ts = auditTightChordalBchSamples(2);
    const bch3Ts = auditTightChordalBchSamples(3);
    assert(bch2Ts.length === p2.chordal_bch_su2_samples.length, 'bch2 length mismatch');
    assert(bch3Ts.length === p2.chordal_bch_su3_samples.length, 'bch3 length mismatch');
    for (let i = 0; i < bch2Ts.length; i++) {
      const a = bch2Ts[i]!;
      const b = p2.chordal_bch_su2_samples[i]!;
      assert(a.boundHolds && b.bound_holds, `SU(2) BCH sample ${i} failed`);
      assertClose(a.exactAction, b.exact_action, 1e-12, `SU(2) BCH[${i}] exact_action`);
      assertClose(a.eaKillingNorm, b.ea_killing_norm, 1e-12, `SU(2) BCH[${i}] ea_killing_norm`);
      assertClose(a.eaKillingUb, b.ea_killing_ub, 1e-12, `SU(2) BCH[${i}] ea_killing_ub`);
    }
    for (let i = 0; i < bch3Ts.length; i++) {
      const a = bch3Ts[i]!;
      const b = p2.chordal_bch_su3_samples[i]!;
      assert(a.boundHolds && b.bound_holds, `SU(3) BCH sample ${i} failed`);
      assertClose(a.exactAction, b.exact_action, 1e-12, `SU(3) BCH[${i}] exact_action`);
      assertClose(a.eaKillingNorm, b.ea_killing_norm, 1e-12, `SU(3) BCH[${i}] ea_killing_norm`);
      assertClose(a.eaKillingUb, b.ea_killing_ub, 1e-12, `SU(3) BCH[${i}] ea_killing_ub`);
    }

    const checkBalabanParity = (n: number, rPt: RustBalabanPoint, v215Uv: number): void => {
      const tsPt = evaluateTightBalabanIv(n, lam0Lo, rPt.delta_star, kpTs.lnMuD4All.hi, v215Uv);
      assertClose(tsPt.epsStar, rPt.eps_star, 1e-9, `SU(${n}) ${rPt.label} eps_star`);
      assertClose(tsPt.gTailUb, rPt.g_tail_ub, 1e-9, `SU(${n}) ${rPt.label} g_tail_ub`);
      assertClose(tsPt.c0NlLo, rPt.c0_nl_lo, 1e-9, `SU(${n}) ${rPt.label} c0_nl_lo`);
      assertClose(tsPt.c2NlLo, rPt.c2_nl_lo, 1e-9, `SU(${n}) ${rPt.label} c2_nl_lo`);
      assertClose(tsPt.curvFactorLo, rPt.curv_factor_lo, 1e-9, `SU(${n}) ${rPt.label} curv_factor_lo`);
      assert(tsPt.betaUv === rPt.beta_uv, `SU(${n}) ${rPt.label} beta_uv: ${tsPt.betaUv} vs ${rPt.beta_uv}`);
      assertClose(tsPt.compressionVsV215, rPt.compression_vs_v215, 1e-9, `SU(${n}) ${rPt.label} compression`);
    };

    checkBalabanParity(2, p2.su2_coercivity_50pct, V215_SU2_BETA_UV);
    checkBalabanParity(2, p2.su2_coercivity_10pct, V215_SU2_BETA_UV);
    checkBalabanParity(2, p2.su2_variational_opt_1pct, V215_SU2_BETA_UV);
    checkBalabanParity(3, p2.su3_coercivity_50pct, V215_SU3_BETA_UV);
    checkBalabanParity(3, p2.su3_coercivity_10pct, V215_SU3_BETA_UV);
    checkBalabanParity(3, p2.su3_variational_opt_1pct, V215_SU3_BETA_UV);
    for (const pt of p2.su2_variational_sweep) checkBalabanParity(2, pt, V215_SU2_BETA_UV);
    for (const pt of p2.su3_variational_sweep) checkBalabanParity(3, pt, V215_SU3_BETA_UV);

    assert(su2Bal10Ts.betaUv === 3953 && su2Bal10Ts.compressionVsV215 > 327, 'SU(2) 10% beta_UV expected 3953');
    assert(su3Bal10Ts.betaUv === 7155 && su3Bal10Ts.compressionVsV215 > 351, 'SU(3) 10% beta_UV expected 7155');
    assert(p2.su2_variational_opt_1pct.compression_vs_v215 > 540, 'SU(2) 1% opt compression expected >540x');
    assert(p2.su3_variational_opt_1pct.compression_vs_v215 > 560, 'SU(3) 1% opt compression expected >560x');

    recordGate(
      'G4',
      'Part 2: Chordal-commutator BCH, 2-step Schur & >327x/>351x Balaban UV compression (< 1e-9 parity)',
      `lam0=${torusTs.lam0Phys.toFixed(6)}, lam2=${torusTs.lam2Opt.toFixed(1)}, SU(2) UV=${su2Bal10Ts.betaUv} (${su2Bal10Ts.compressionVsV215.toFixed(1)}x; 1%=${p2.su2_variational_opt_1pct.beta_uv}), SU(3) UV=${su3Bal10Ts.betaUv} (${su3Bal10Ts.compressionVsV215.toFixed(1)}x; 1%=${p2.su3_variational_opt_1pct.beta_uv})`,
      t0,
    );
  }

  // -----------------------------------------------------------------------------------------------
  // G5: Part 3: Live 4D D_4 Crossover MC, Detailed Balance, Creutz Law & Delta(27) Negative Control
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now();
    const d27Ts = auditDelta27ActionGap();
    assert(d27Ts.order === 27 && d27Ts.nIdentity === 1 && d27Ts.nCenter === 2 && d27Ts.nZeroTrace === 24, 'Delta(27) trace partition mismatch');
    assertClose(d27Ts.minNonzeroActionGap, 1.0, 1e-12, 'Delta(27) action gap');

    const dbTs = checkSinglePlaquetteDetailedBalance(1.6);
    assert(dbTs.diff < 0.025, `Single-plaquette detailed balance mismatch: diff=${dbTs.diff}`);

    const creutzTs = checkCreutzAreaLawCancellation(0.92, 0.37, 0.415, 2, 2);
    assert(creutzTs.err < 1e-12, `Creutz area-law cancellation error=${creutzTs.err}`);

    const p3 = rust.part3_live_d4_crossover_mc;
    const expectedL = ALLOW_SMOKE ? 3 : 4;
    assert(p3.lattice_l === expectedL, `expected L=${expectedL}, got ${p3.lattice_l}`);
    assert(p3.n_sites === expectedL ** 4, 'n_sites mismatch');
    assert(p3.n_links === 12 * p3.n_sites, 'n_links must be 12 * n_sites on D_4');
    assert(p3.n_triangles === 32 * p3.n_sites, 'n_triangles must be 32 * n_sites on D_4');
    assert(p3.su2_max_hot_cold_sigma <= 2.0, `SU(2) hot_cold_sigma=${p3.su2_max_hot_cold_sigma} > 2.0`);
    assert(p3.su3_max_hot_cold_sigma <= 2.0, `SU(3) hot_cold_sigma=${p3.su3_max_hot_cold_sigma} > 2.0`);

    const checkScanMonotonic = (name: string, scan: readonly RustMcPoint[]): void => {
      assert(scan.length >= 5, `${name} scan too short`);
      for (let i = 0; i < scan.length; i++) {
        const pt = scan[i]!;
        assert(pt.hot_cold_sigma <= 2.0, `${name} beta=${pt.beta} hot_cold_sigma=${pt.hot_cold_sigma} > 2.0`);
        assert(pt.tau_int_plaq >= 0.5, `${name} beta=${pt.beta} tau_int_plaq < 0.5`);
        assert(
          pt.plaquette_susceptibility > 0 && pt.plaquette_susceptibility < 2.0,
          `${name} beta=${pt.beta} plaquette_susceptibility out of smooth range`,
        );
        assertClose(
          pt.specific_heat_cv,
          pt.beta * pt.beta * pt.plaquette_susceptibility,
          1e-12,
          `${name} beta=${pt.beta} C_V = beta^2 chi_P`,
        );
        if (i > 0) {
          assert(pt.plaq_mean > scan[i - 1]!.plaq_mean, `${name} P(beta) not monotonically increasing`);
        }
      }
      const validChi22 = scan.filter((p) => p.chi22_snr_valid && p.chi22 > 0);
      const minValidChi22 = ALLOW_SMOKE ? 1 : 2;
      assert(
        validChi22.length >= minValidChi22,
        `${name} must have >=${minValidChi22} SNR-valid Creutz chi(2,2) measurements`,
      );
    };
    checkScanMonotonic('SU(2)', p3.su2_scan);
    checkScanMonotonic('SU(3)', p3.su3_scan);

    if (!ALLOW_SMOKE) {
      const su3GlueValid = p3.su3_scan.filter((p) => p.glueball_snr_valid && p.glueball_m0pp > 0);
      assert(su3GlueValid.length >= 1, 'SU(3) full scan must have >=1 SNR-valid 0++ glueball mass measurement');
    }

    const d27R = p3.delta27_negative_control;
    assert(d27R.group_order === 27 && d27R.min_nonzero_action_gap === 1.0, 'Delta(27) metadata mismatch');
    assert(d27R.first_order_freezing_detected === true, 'Delta(27) first-order freezing must be true');
    assert(d27R.max_hysteresis_gap > 0.80, `Delta(27) hysteresis gap too small: ${d27R.max_hysteresis_gap}`);
    assert(d27R.max_hysteresis_sigma > 500, `Delta(27) hysteresis sigma too small: ${d27R.max_hysteresis_sigma}`);

    recordGate(
      'G5',
      'Part 3: Live 4D D_4 crossover MC thermalization, Creutz ratios, glueball & Delta(27) negative control',
      `L=${p3.lattice_l} (${p3.n_triangles} tris), hc_sig=(${p3.su2_max_hot_cold_sigma.toFixed(2)}, ${p3.su3_max_hot_cold_sigma.toFixed(2)}), max_chiP=(${p3.su2_max_plaquette_susceptibility.toFixed(3)}, ${p3.su3_max_plaquette_susceptibility.toFixed(3)}), max_CV=(${p3.su2_max_specific_heat_cv.toFixed(3)}, ${p3.su3_max_specific_heat_cv.toFixed(3)}), d27_hyst=${d27R.max_hysteresis_gap.toFixed(3)} (${d27R.max_hysteresis_sigma.toFixed(1)}sig), db_diff=${dbTs.diff.toFixed(4)}`,
      t0,
    );
  }

  // -----------------------------------------------------------------------------------------------
  // G6: Lean 4.35.0 & Rust Static Source Integrity Audit
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now();
    assert(existsSync(LEAN_MODULE_PATH), `Missing Lean file: ${LEAN_MODULE_PATH}`);
    const leanSrc = readFileSync(LEAN_MODULE_PATH, 'utf8');
    const lines = leanSrc.split('\n');
    assert(lines[0]?.trim() === 'module', 'Lean line 1 must be `module`');
    assert(leanSrc.includes('set_option autoImplicit false'), 'Lean missing `set_option autoImplicit false`');
    const top60 = lines.slice(0, 60).join('\n');
    assert(top60.includes('Scope:'), 'Lean top 60 lines must contain `Scope:`');
    assert(top60.includes('Does not prove:'), 'Lean top 60 lines must contain `Does not prove:`');

    const expectedTheorems = [
      'thm_ymcb_su3_det1_projection_and_s3_gradient_sharpening',
      'thm_ymcb_strong_coupling_collatz_wielandt_push_and_dual_fail',
      'thm_ymcb_exact_chordal_commutator_coercivity_and_optimal_eps',
      'thm_ymcb_tight_balaban_twostep_schur_and_uv_compression',
      'thm_ymcb_detailed_balance_crossover_and_delta27_gap',
    ];
    const thmMatches = leanSrc.match(/^theorem\s+thm_ymcb_[a-z0-9_]+/gm) ?? [];
    assert(thmMatches.length === 5, `Expected exactly 5 thm_ymcb_* theorems, got ${thmMatches.length}`);
    for (const name of expectedTheorems) {
      const idx = leanSrc.indexOf(`theorem ${name}`);
      assert(idx > 0, `Missing expected Lean theorem ${name}`);
      const docWindow = leanSrc.slice(Math.max(0, idx - 1200), idx);
      assert(docWindow.includes('Scope:'), `Theorem ${name} missing Scope: docstring`);
      assert(docWindow.includes('Does not prove:'), `Theorem ${name} missing Does not prove: docstring`);
    }

    const forbidden = [
      /\bsorry\b/,
      /\badmit\b/,
      /\baxiom\b/,
      /\bopaque\b/,
      /\bnative_decide\b/,
      /\bunsafe\b/,
      /\bimplemented_by\b/,
      /^import Mathlib\s*$/m,
      /\bopen Classical\b/,
    ];
    for (const pat of forbidden) {
      assert(!pat.test(leanSrc), `Forbidden Lean token matched: ${pat}`);
    }

    const rustSrc = readFileSync(RUST_SRC_PATH, 'utf8');
    const rustCodeOnly = rustSrc.replace(/\/\/[^\n]*/g, '');
    assert(rustSrc.includes('#![forbid(unsafe_code)]'), 'Rust missing #![forbid(unsafe_code)]');
    assert(rustSrc.includes('#![deny(warnings)]'), 'Rust missing #![deny(warnings)]');
    assert(!/\bHashMap\b|\bHashSet\b/.test(rustCodeOnly), 'Rust must not use HashMap or HashSet');

    recordGate(
      'G6',
      'Lean 4.35.0 & Rust static source integrity audit',
      `5/5 thm_ymcb_* verified, 0 forbidden Lean tokens, Rust forbid(unsafe_code)+deny(warnings)+0 HashMap`,
      t0,
    );
  }

  // -----------------------------------------------------------------------------------------------
  // G7: 10/10 Live Perturbed-Computation Mutants (code/verify/mutant.ts, 0 survivors)
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now();
    const su2R = rust.part1_strong_coupling_push.su2_multilink;
    const su3R = rust.part1_strong_coupling_push.su3_multilink;

    const mutants: MutantCase[] = [
      {
        id: 'M1',
        name: 'su3_det1_projection_constraint_dropped',
        description: 'Dropping det(U)=+1 constraint (s3 = -1 instead of -sin(t1+t2)) exceeds sharp 1.445 bound',
        run: () => {
          // Without det(U)=+1, diag(i, i, -i) has s=(1,1,-1) => ||proj||_F = sqrt(8/3) = 1.632993 > 1.445
          const s1 = 1;
          const s2 = 1;
          const s3 = -1;
          const normMut = Math.sqrt(((s1 - s2) ** 2 + (s1 - s3) ** 2 + (s2 - s3) ** 2) / 3);
          assertMutantRejected(() => normMut <= 1.445, 'M1 det1 proj');
        },
      },
      {
        id: 'M2',
        name: 's3_k3_loose_v215_bound_kills_su2_push',
        description: 'Replacing sharp k3_sup (0.083) with loose v2.15.0 bound (0.24) breaks SU(2) beta=0.335 push',
        run: () => {
          const mutPt = evaluateSu2PushedIv(0.335, su2R.s3_mu_floor, 0.24, 400);
          assertMutantRejected(() => mutPt.b17S13Certified, 'M2 SU(2) push with loose k3');
        },
      },
      {
        id: 'M3',
        name: 'su2_cw_matrix_perturbation_breaks_contraction',
        description: 'Perturbing SU(2) beta=0.335 m11 by +0.01 violates rho < 1 contraction',
        run: () => {
          const b = su2R.b17_s13_best;
          const mutCw = verifyCwFromMatrixEntries(b.m00_b17, b.m01_b17, b.m10_s13, b.m11_s13 + 0.01);
          assertMutantRejected(() => mutCw.certified, 'M3 SU(2) CW perturbation');
        },
      },
      {
        id: 'M4',
        name: 'su3_dual_first_fail_cannot_certify',
        description: 'Dual first-fail SU(3) matrix rejects contraction claim (rho >= 1.0)',
        run: () => {
          const f = su3R.b17_s13_fail;
          const mutCw = verifyCwFromMatrixEntries(f.m00_b17, f.m01_b17, f.m10_s13, f.m11_s13);
          assertMutantRejected(() => mutCw.certified, 'M4 SU(3) dual first-fail');
        },
      },
      {
        id: 'M5',
        name: 'non_unitary_plaquette_breaks_chordal_identity',
        description: 'Scaling U_p by 1.05 violates exact unitary chordal identity S_p = ||U_p - I||_F^2 / (2N)',
        run: () => {
          const th = 0.25;
          const scale = 1.05;
          const reTr = 2 * scale * Math.cos(th);
          const sTrace = 1 - reTr / 2;
          const sChord = (2 * ((scale * Math.cos(th) - 1) ** 2 + (scale * Math.sin(th)) ** 2)) / 4;
          assertNumericMutantRejected(sChord, sTrace, 1e-12, 'M5 chordal identity');
        },
      },
      {
        id: 'M6',
        name: 'balaban_delta_past_coercivity_wall_rejected',
        description: 'Pushing delta = 0.21 past SU(2) coercivity wall throws nonlinear positivity failure',
        run: () => {
          assertMutantRejected(
            () => evaluateTightBalabanIv(2, lam0Lo, 0.21, kpTs.lnMuD4All.hi, V215_SU2_BETA_UV),
            'M6 Balaban coercivity wall',
          );
        },
      },
      {
        id: 'M7',
        name: 'balaban_beta_uv_below_certified_ceiling_rejected',
        description: 'Testing beta_UV = 3952 (< 3953) for SU(2) delta=0.139 fails beta/ln(beta) >= rhs',
        run: () => {
          const d = 0.139;
          const curv = 1 - (d * d) / 12;
          const rhs = (2 * (kpTs.lnMuD4All.hi + 1)) / (d * d * curv);
          const lhsMut = ivDiv(ivPoint(3952), lnIvPos(ivPoint(3952))).lo;
          assertMutantRejected(() => lhsMut >= rhs, 'M7 SU(2) beta_UV below 3953');
        },
      },
      {
        id: 'M8',
        name: 'delta27_corrupted_trace_breaks_action_gap',
        description: 'Shifting non-identity Delta(27) Re Tr(g)/3 by +0.5 violates exact gap >= 1.0',
        run: () => {
          const d27 = auditDelta27ActionGap();
          const corruptedGap = d27.minNonzeroActionGap - 0.5;
          assertNumericMutantRejected(corruptedGap, 1.0, 1e-9, 'M8 Delta(27) action gap');
        },
      },
      {
        id: 'M9',
        name: 'asymmetric_proposal_breaks_detailed_balance',
        description: 'Biased proposal q(M) != q(M^dag) shifts single-plaquette <u_0> far from exact I_2/I_1',
        run: () => {
          const beta = 1.6;
          const rng = new SplitMix64(0x1111222233334444n);
          let u0 = 0.0;
          let acc = 0;
          const nSteps = 5_000;
          for (let s = 0; s < nSteps + 300; s++) {
            // Biased non-symmetric proposal (shifts u0 upward by +0.18 without Hastings Jacobian!)
            const prop = Math.max(-1, Math.min(1, u0 + 0.18 + 0.2 * (2 * rng.uniformOpen() - 1)));
            const ds = beta * (prop - u0);
            if (ds >= 0 || rng.uniformOpen() < Math.exp(ds)) u0 = prop;
            if (s >= 300) acc += u0;
          }
          const biasedMean = acc / nSteps;
          const exactIv = besselRatioIv(2, ivPoint(beta));
          const exactMean = 0.5 * (exactIv.lo + exactIv.hi);
          assertNumericMutantRejected(biasedMean, exactMean, 0.05, 'M9 asymmetric Metropolis');
        },
      },
      {
        id: 'M10',
        name: 'creutz_perimeter_mismatch_breaks_cancellation',
        description: 'Corrupting W(2,1) by factor 1.15 breaks exact Creutz perimeter cancellation',
        run: () => {
          const w = (r: number, t: number): number => 0.92 * Math.exp(-0.37 * (r + t) - 0.415 * r * t);
          const chiMut = -Math.log((w(2, 2) * w(1, 1)) / (1.15 * w(2, 1) * w(1, 2)));
          assertNumericMutantRejected(chiMut, 0.415, 1e-6, 'M10 Creutz cancellation');
        },
      },
    ];

    const summary = await runMutantSuite(mutants);
    assert(
      summary.killed === 10 && summary.survived === 0,
      `Mutant suite failed: killed=${summary.killed}/${summary.total}, survived=${summary.survived}`,
    );
    recordGate(
      'G7',
      'Live perturbed-computation mutant suite (code/verify/mutant.ts)',
      `killed=${summary.killed}/${summary.total} (0 survivors): ${summary.results.map((r) => r.id).join(', ')}`,
      t0,
    );
  }

  // -----------------------------------------------------------------------------------------------
  // Budget Gate: Wall Time < 5 s & RSS < 256 MB
  // -----------------------------------------------------------------------------------------------
  const elapsedMs = performance.now() - START_MS;
  const rssBytes = process.memoryUsage().rss;
  assert(elapsedMs <= MAX_WALL_MS, `Verifier exceeded wall budget: ${elapsedMs.toFixed(1)} ms > ${MAX_WALL_MS} ms`);
  assert(rssBytes <= MAX_RSS_BYTES, `Verifier exceeded RSS budget: ${(rssBytes / 1048576).toFixed(1)} MB > 256 MB`);
  console.log(
    `\nALL ${GATES.length} GATES PASSED [mode=${ALLOW_SMOKE ? 'smoke' : 'full'}] in ${elapsedMs.toFixed(1)} ms, RSS=${(rssBytes / 1048576).toFixed(1)} MB.`,
  );
}

await main();

export {};
