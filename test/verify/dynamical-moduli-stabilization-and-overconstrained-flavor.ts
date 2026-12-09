// =================================================================================================
// DYNAMICAL MODULI STABILIZATION, OVERCONSTRAINED FLAVOR, AND COUPLED RADION-FLUX k*_tot = 19
// VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins + local code/physics/* + code/verify/mutant.ts, zero external
// packages), strictly deterministic (zero RNG), strict TypeScript clean (--strict
// --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters), zero cwd dependence
// (import.meta.url), fast (< 5 s, < 256 MB RSS), fail-closed (hard assert() on every gate),
// supporting full + `--allow-smoke` modes, ending with `export {}`.
//
// Mirrors the five Lean 4.35.0 public headline theorems in
// `code/proof/Vibe/DynamicalModuliAndOverconstrainedFlavor.lean`:
//   1. `Vibe.DynamicalModuliAndOverconstrainedFlavor.thm_dmof_sugra_scalar_potential_sl2z_invariance`
//   2. `Vibe.DynamicalModuliAndOverconstrainedFlavor.thm_dmof_a4_bilinear_st_covariance_and_seesaw`
//   3. `Vibe.DynamicalModuliAndOverconstrainedFlavor.thm_dmof_overconstrained_dof_and_cp_conj_symmetry`
//   4. `Vibe.DynamicalModuliAndOverconstrainedFlavor.thm_dmof_coupled_radion_flux_elimination_and_stability`
//   5. `Vibe.DynamicalModuliAndOverconstrainedFlavor.thm_dmof_k19_collider_and_ewpt_bounds`
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  C_ONE,
  GAMMA_CS_BENCHMARK,
  buildMd,
  buildMe,
  buildMnu,
  buildMr,
  bulkGluonRadionCoupling,
  cAdd,
  cDiv,
  cNeg,
  cNew,
  evalA4Forms,
  evalLeptonSeesaw,
  evalQuarkObs,
  evalSugraPotentialAndGrad,
  findSugraMinimum,
  fitLeptonSeesawAtTau,
  matDagger,
  matDiffRel,
  matMul,
  rhoT,
  runDynamicalModuliAndFlavorPipeline,
  solveCoupledRadionFlux,
} from '../../code/physics/dynamical-moduli-stabilization-and-overconstrained-flavor'
import {
  assertMutantRejected,
  assertNumericMutantRejected,
  runMutantSuite,
  type MutantCase,
} from '../../code/verify/mutant'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const REPO_ROOT = resolve(__dirname, '..', '..')

const ALLOW_SMOKE = process.argv.includes('--allow-smoke')
const MODE: 'smoke' | 'full' = ALLOW_SMOKE ? 'smoke' : 'full'

let passedChecks = 0

function assert(cond: boolean, message: string): void {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${message}`)
  }
  passedChecks++
}

function assertClose(actual: number, expected: number, tol: number, label: string): void {
  const scale = Math.max(1, Math.abs(expected))
  const err = Math.abs(actual - expected) / scale
  assert(
    Number.isFinite(actual) && Number.isFinite(expected) && err <= tol,
    `${label}: actual=${actual} expected=${expected} relErr=${err.toExponential(3)} > tol=${tol.toExponential(3)}`,
  )
}

interface RustResults {
  mode: string
  wall_ms: number
  part1_dynamical_moduli: {
    canonical_exponents: [number, number]
    ads_vacuum_requires_uplift: boolean
    generic_point_sl2z_max_rel_err: number
    j_sl2z_max_rel_err: number
    j_at_tau_star_re: number
    j_at_tau_star_im: number
    canonical_vacuum: {
      m: number
      n: number
      tau_re: number
      tau_im: number
      tau_abs: number
      dist_to_omega: number
      v_min: number
      v_at_omega: number
      v_at_i: number
      grad_norm_raw: number
      grad_norm_rel: number
      hess_trace: number
      hess_det: number
      hess_eig_min: number
      hess_eig_max: number
      omega_hess_trace: number
      omega_hess_det: number
      sl2z_s_rel_err: number
      sl2z_t_rel_err: number
      sl2z_st_rel_err: number
      classification: string
    }
    control_00: {
      tau_re: number
      tau_im: number
      dist_to_omega: number
      classification: string
    }
    control_01: {
      tau_re: number
      tau_im: number
      dist_to_i: number
      classification: string
    }
    scan_table: {
      m: number
      n: number
      tau_re: number
      tau_im: number
      dist_to_omega: number
      v_min: number
      grad_norm_rel: number
      hess_det: number
      hess_trace: number
      sl2z_s_rel_err: number
      classification: string
    }[]
  }
  part2_overconstrained_flavor: {
    frozen_tau_free_params: number
    lepton_seesaw: {
      n_params: number
      n_hidden_params: number
      n_obs_fitted: number
      n_obs_measured: number
      n_unmeasured_predictions: number
      dof_fitted: number
      dof_measured: number
      a1: number
      a2: number
      c_a: number
      g_d: number
      g_r: number
      s_nu: number
      me_mtau: number
      mmu_mtau: number
      m1_ev: number
      m2_ev: number
      m3_ev: number
      dm21_ev2: number
      dm31_ev2: number
      s12_sq: number
      s13_sq: number
      s23_sq: number
      jcp: number
      delta_cp_deg_out_of_sample: number
      delta_cp_deg_cp_conjugate: number
      sigma_mnu_ev_unmeasured_prediction: number
      m_bb_mev_unmeasured_prediction: number
      chi2_7_fitted: number
      chi2_7_per_dof: number
      chi2_8_with_dcp: number
      chi2_8_per_dof: number
      chi2_5_ca0_ablation: number
      me_bare_max_min: number
      all_bare_max_min: number
      me_s_cov_err: number
      me_t_cov_err: number
      md_s_cov_err: number
      md_t_cov_err: number
      mr_s_cov_err: number
      mr_t_cov_err: number
      mnu_s_cov_err: number
      mnu_t_cov_err: number
      pmns_sl2z_s_err: number
      pmns_sl2z_t_err: number
    }
    quark_shared_tau: {
      n_params: number
      n_obs: number
      dof: number
      u1: number
      u2: number
      u3: number
      d1: number
      d2: number
      d3: number
      mu_mt: number
      mc_mt: number
      md_mb: number
      ms_mb: number
      v_us: number
      v_cb: number
      v_ub: number
      jcp: number
      chi2: number
      chi2_per_dof: number
      rel_rms: number
      bare_max_min: number
      mu_s_cov_err: number
      mu_t_cov_err: number
      md_s_cov_err: number
      md_t_cov_err: number
      ckm_sl2z_s_err: number
      ckm_sl2z_t_err: number
    }
    combined_quark_lepton: {
      n_params: number
      n_obs_fitted: number
      n_obs_measured: number
      n_unmeasured_predictions: number
      dof_fitted: number
      dof_measured: number
      zero_free_param_sm_yukawas: boolean
    }
  }
  part3_coupled_radion_flux_k19: {
    total_flux_triples_scanned: number
    distinct_coprime_triples_scanned: number
    k19_lock_count_raw: number
    k19_lock_count_distinct_coprime: number
    canonical_benchmark: {
      n_uv: number
      n_ir: number
      m_bulk_num: number
      gamma_cs: number
      eps: number
      r_star: number
      chi_star: number
      k_star_tot: number
      v_scaled_min: number
      grad_scaled_norm: number
      hess_rr: number
      hess_rc: number
      hess_cc: number
      hess_trace: number
      hess_det: number
      lambda_ir_rstar_gev: number
      lambda_phi_rstar_gev: number
      m_rad_rstar_gev: number
      m_chi_rstar_gev: number
      lambda_ir_19_gev: number
      lambda_phi_19_gev: number
      m_rad_k19_gev: number
      m_chi_k19_gev: number
      scale_ratio_rstar_to_19: number
      m_kk_gluon_gev: number
      m_kk_graviton_gev: number
      s_tree: number
      t_noncustodial: number
      t_custodial: number
      alpha_s_at_m_rad: number
      bulk_gluon_kinetic_term: number
      sm_ggh_hllhc_fb: number
      sm_ggh_fcchh_fb: number
      radion_bulk_gluon_ratio: number
      radion_ir_brane_gluon_ratio: number
      sigma_bulk_gluon_hllhc_fb: number
      sigma_bulk_gluon_fcchh_fb: number
      sigma_ir_brane_gluon_hllhc_fb: number
      sigma_ir_brane_gluon_fcchh_fb: number
      hllhc_radion_testable: boolean
      fcchh_kk_gluon_5sigma_reachable: boolean
      fcchh_kk_graviton_95cl_reachable: boolean
      zero_free_param_k19_from_bare_geometry: boolean
    }
  }
}

async function main(): Promise<void> {
  const tStart = performance.now()
  console.log(`=== Dynamical Moduli Stabilization & Overconstrained Flavor Verifier (${MODE}) ===`)

  const rustDir = resolve(REPO_ROOT, 'code', 'compute', 'physics', 'dynamical-moduli-flavor-rust')
  const rustJsonPath = resolve(rustDir, MODE === 'full' ? 'results-full.json' : 'results-smoke.json')
  const rustSmokePath = resolve(rustDir, 'results-smoke.json')
  const rustFullPath = resolve(rustDir, 'results-full.json')
  assert(existsSync(rustSmokePath), 'Rust results-smoke.json must exist')
  assert(existsSync(rustFullPath), 'Rust results-full.json must exist')

  const rust = JSON.parse(readFileSync(rustJsonPath, 'utf8')) as RustResults
  const rustSmoke = JSON.parse(readFileSync(rustSmokePath, 'utf8')) as RustResults
  const rustFull = JSON.parse(readFileSync(rustFullPath, 'utf8')) as RustResults
  assert(rust.mode === MODE, `Rust JSON mode mismatch: expected ${MODE}, got ${rust.mode}`)

  // Run independent TypeScript computation
  const ts = runDynamicalModuliAndFlavorPipeline(MODE === 'full')

  // --------------------------------------------------------------------------
  // GATE DMOF-1: Part 1 Live Dynamical SL(2, Z) Potential & Vacuum Stability
  // --------------------------------------------------------------------------
  const rP1 = rust.part1_dynamical_moduli
  const rVac = rP1.canonical_vacuum
  const tVac = ts.canonicalVacuum

  assert(rP1.generic_point_sl2z_max_rel_err < 1e-13, 'Rust generic SL(2,Z) V(tau) invariance < 1e-13')
  assert(ts.genericSl2zMaxRelErr < 1e-13, 'TS generic SL(2,Z) V(tau) invariance < 1e-13')
  assert(rP1.j_sl2z_max_rel_err < 1e-13, 'Rust Klein j(tau) SL(2,Z) invariance < 1e-13')
  assert(ts.jSl2zMaxRelErr < 1e-13, 'TS Klein j(tau) SL(2,Z) invariance < 1e-13')

  assert(rVac.m === 2 && rVac.n === 0, 'Canonical exponents must be (2, 0)')
  assert(rP1.ads_vacuum_requires_uplift === true && rVac.v_min < 0, 'AdS vacuum must disclose uplift requirement')
  assert(
    rVac.dist_to_omega > 0.005 && rVac.dist_to_omega < 0.15,
    'Dynamical tau_* must be spontaneously displaced from omega in (0.005, 0.15)',
  )
  assert(rVac.grad_norm_rel < 1e-13, 'Canonical vacuum relative gradient < 1e-13')
  assert(rVac.hess_det > 0 && rVac.hess_trace > 0 && rVac.hess_eig_min > 0, 'Canonical Hessian strictly positive-definite')
  assert(rVac.omega_hess_trace < 0 && rVac.omega_hess_det > 0, 'omega must be a local maximum (two negative Hessian eigenvalues)')
  assert(rVac.v_min < rVac.v_at_omega && rVac.v_min < rVac.v_at_i, 'Interior vacuum strictly lower than omega and i')
  assert(rVac.sl2z_s_rel_err < 1e-13 && rVac.sl2z_t_rel_err < 1e-13 && rVac.sl2z_st_rel_err < 1e-13, 'Vacuum SL(2,Z) S/T/ST invariance < 1e-13')
  assert(rVac.classification === 'interior_near_omega_cp_violating', 'Canonical vacuum must be interior CP-violating')
  assert(rP1.control_00.classification === 'imaginary_axis_cp_conserving', '(0,0) control must lie on imaginary axis')
  assert(rP1.control_01.classification === 'fixed_point_i_cp_conserving' && rP1.control_01.dist_to_i < 1e-12, '(0,1) control must sit strictly on tau = i')

  assertClose(tVac.tauRe, rVac.tau_re, 1e-9, 'TS vs Rust tau_re')
  assertClose(tVac.tauIm, rVac.tau_im, 1e-9, 'TS vs Rust tau_im')
  assertClose(tVac.distToOmega, rVac.dist_to_omega, 1e-9, 'TS vs Rust dist_to_omega')
  assertClose(tVac.vMin, rVac.v_min, 1e-9, 'TS vs Rust v_min')
  assertClose(tVac.hessTrace, rVac.hess_trace, 1e-9, 'TS vs Rust hess_trace')
  assertClose(tVac.hessDet, rVac.hess_det, 1e-5, 'TS vs Rust hess_det (kappa~8100 finite-diff)')
  assertClose(ts.control00.tauIm, rP1.control_00.tau_im, 1e-9, 'TS vs Rust (0,0) tau_im')
  assertClose(ts.control01.tauIm, rP1.control_01.tau_im, 1e-9, 'TS vs Rust (0,1) tau_im')
  console.log(`  [PASS] DMOF-1: Part 1 dynamical V(tau), SL(2,Z) < 1e-13, interior tau_* = ${rVac.tau_re.toFixed(6)} + ${rVac.tau_im.toFixed(6)} i, TS/Rust < 1e-9`)

  // --------------------------------------------------------------------------
  // GATE DMOF-2: Part 2 Honest Overconstrained Lepton/Seesaw & Quark Audit
  // --------------------------------------------------------------------------
  const rP2 = rust.part2_overconstrained_flavor
  const rLep = rP2.lepton_seesaw
  const tLep = ts.leptonFit

  assert(rP2.frozen_tau_free_params === 0, 'Frozen dynamical tau_* must contribute 0 free flavor params')
  assert(rLep.n_params === 6 && rLep.n_hidden_params === 0, 'Lepton + seesaw must count all 6 real params with 0 hidden ratios')
  assert(rLep.n_obs_fitted === 7 && rLep.dof_fitted === 1, 'Fitted observables = 7, dof_fitted = 1 > 0')
  assert(rLep.n_obs_measured === 8 && rLep.dof_measured === 2, 'Measured observables = 8, dof_measured = 2 > 0')
  assert(rLep.n_unmeasured_predictions === 2, 'Unmeasured predictions (Sigma m_nu, |m_bb|) separated from measured dof')
  assert(rLep.c_a > 0.3 && rLep.c_a < 0.8, 'Explicit fitted c_A must be O(1)')
  assert(rLep.chi2_5_ca0_ablation > 500 && tLep.chi2_5Ca0Ablation > 500, 'c_A = 0 ablation confirms c_A is an active data-carrying parameter')

  assert(rLep.me_s_cov_err < 1e-13 && rLep.me_t_cov_err < 1e-13, 'M_e live S/T covariance < 1e-13')
  assert(rLep.md_s_cov_err < 1e-13 && rLep.md_t_cov_err < 1e-13, 'M_D live S/T covariance < 1e-13')
  assert(rLep.mr_s_cov_err < 1e-13 && rLep.mr_t_cov_err < 1e-13, 'M_R live S/T covariance < 1e-13')
  assert(rLep.mnu_s_cov_err < 1e-13 && rLep.mnu_t_cov_err < 1e-13, 'M_nu seesaw live S/T covariance < 1e-13')
  assert(rLep.pmns_sl2z_s_err < 1e-12 && rLep.pmns_sl2z_t_err < 1e-12, 'PMNS live SL(2,Z) invariance < 1e-12')
  assert(tLep.meSCovErr < 1e-13 && tLep.meTCovErr < 1e-13 && tLep.mnuSCovErr < 1e-13 && tLep.mnuTCovErr < 1e-13, 'TS live S/T covariance < 1e-13')

  assert(rLep.chi2_7_fitted < 3.0, 'Overconstrained 7-obs lepton+seesaw chi2 < 3.0')
  assert(rLep.chi2_8_with_dcp < 4.0, 'Out-of-sample 8-obs (with delta_CP) chi2 < 4.0')
  assert(rLep.delta_cp_deg_out_of_sample > 200 && rLep.delta_cp_deg_out_of_sample < 270, 'Out-of-sample delta_CP in NuFIT 6.0 2-sigma band')
  assert(
    Math.abs(rLep.delta_cp_deg_out_of_sample + rLep.delta_cp_deg_cp_conjugate - 360) < 1e-9,
    'CP-conjugate vacuum flips delta_CP -> 360 - delta_CP',
  )
  assert(rLep.sigma_mnu_ev_unmeasured_prediction > 0.055 && rLep.sigma_mnu_ev_unmeasured_prediction < 0.072, 'Unmeasured prediction Sigma m_nu clears DESI < 0.072 eV')
  assert(rLep.m_bb_mev_unmeasured_prediction > 1.0 && rLep.m_bb_mev_unmeasured_prediction < 28.0, 'Unmeasured prediction |m_bb| clears KamLAND-Zen < 28 meV')

  // Exact forward-model parity at Rust parameters (< 1e-9)
  const rTau = cNew(rVac.tau_re, rVac.tau_im)
  const fwdLep = evalLeptonSeesaw(rTau, rLep.a1, rLep.a2, rLep.c_a, rLep.g_d, rLep.g_r, rLep.s_nu)
  assertClose(fwdLep.meMtau, rLep.me_mtau, 1e-9, 'Forward TS vs Rust me/mtau')
  assertClose(fwdLep.mmuMtau, rLep.mmu_mtau, 1e-9, 'Forward TS vs Rust mmu/mtau')
  assertClose(fwdLep.dm21Ev2, rLep.dm21_ev2, 1e-9, 'Forward TS vs Rust dm21')
  assertClose(fwdLep.dm31Ev2, rLep.dm31_ev2, 1e-9, 'Forward TS vs Rust dm31')
  assertClose(fwdLep.s12Sq, rLep.s12_sq, 1e-9, 'Forward TS vs Rust s12^2')
  assertClose(fwdLep.s13Sq, rLep.s13_sq, 1e-9, 'Forward TS vs Rust s13^2')
  assertClose(fwdLep.s23Sq, rLep.s23_sq, 1e-9, 'Forward TS vs Rust s23^2')
  assertClose(fwdLep.deltaCpDeg, rLep.delta_cp_deg_out_of_sample, 1e-9, 'Forward TS vs Rust delta_CP')
  assertClose(fwdLep.sigmaMnuEv, rLep.sigma_mnu_ev_unmeasured_prediction, 1e-9, 'Forward TS vs Rust Sigma m_nu')
  assertClose(fwdLep.mBbMev, rLep.m_bb_mev_unmeasured_prediction, 1e-9, 'Forward TS vs Rust |m_bb|')
  assertClose(fwdLep.chi2_7Fitted, rLep.chi2_7_fitted, 1e-9, 'Forward TS vs Rust chi2_7')
  assertClose(fwdLep.chi2_8WithDcp, rLep.chi2_8_with_dcp, 1e-9, 'Forward TS vs Rust chi2_8')

  // Independent TS vs Rust Nelder-Mead optimizer convergence parity
  assertClose(tLep.cA, rLep.c_a, 1e-6, 'Opt TS vs Rust c_A')
  assertClose(tLep.obs.chi2_7Fitted, rLep.chi2_7_fitted, 1e-7, 'Opt TS vs Rust chi2_7')
  assertClose(tLep.obs.chi2_8WithDcp, rLep.chi2_8_with_dcp, 1e-7, 'Opt TS vs Rust chi2_8')
  assertClose(tLep.obs.deltaCpDeg, rLep.delta_cp_deg_out_of_sample, 1e-6, 'Opt TS vs Rust delta_CP')
  assertClose(tLep.obs.sigmaMnuEv, rLep.sigma_mnu_ev_unmeasured_prediction, 1e-7, 'Opt TS vs Rust Sigma m_nu')
  assertClose(tLep.obs.mBbMev, rLep.m_bb_mev_unmeasured_prediction, 1e-6, 'Opt TS vs Rust |m_bb|')
  assertClose(tLep.chi2_5Ca0Ablation, rLep.chi2_5_ca0_ablation, 1e-6, 'Opt TS vs Rust c_A=0 ablation')

  const rQ = rP2.quark_shared_tau
  const tQ = ts.quarkAudit
  assert(rQ.n_params === 6 && rQ.n_obs === 8 && rQ.dof === 2, 'Shared-tau_* quark audit: 6 params, 8 obs, dof = +2')
  assert(rQ.mu_s_cov_err < 1e-13 && rQ.mu_t_cov_err < 1e-13, 'M_u live S/T covariance < 1e-13')
  assert(rQ.md_s_cov_err < 1e-13 && rQ.md_t_cov_err < 1e-13, 'M_d live S/T covariance < 1e-13')
  assert(rQ.ckm_sl2z_s_err < 1e-9 && rQ.ckm_sl2z_t_err < 1e-9, 'CKM live SL(2,Z) invariance < 1e-9')
  const fwdQ = evalQuarkObs(rTau, [rQ.u1, rQ.u2, rQ.u3, rQ.d1, rQ.d2, rQ.d3])
  assertClose(fwdQ.vUs, rQ.v_us, 1e-9, 'Forward TS vs Rust |V_us|')
  assertClose(fwdQ.vCb, rQ.v_cb, 1e-9, 'Forward TS vs Rust |V_cb|')
  assertClose(fwdQ.vUb, rQ.v_ub, 1e-9, 'Forward TS vs Rust |V_ub|')
  assertClose(fwdQ.mcMt, rQ.mc_mt, 1e-9, 'Forward TS vs Rust mc/mt')
  assert(tQ.muSCovErr < 1e-13 && tQ.mdSCovErr < 1e-13, 'TS quark live S/T covariance < 1e-13')
  assert(tQ.chi2 > 100 && Number.isFinite(tQ.chi2), 'TS shared-tau_* quark audit confirms candid residual tension')
  assert(
    rP2.combined_quark_lepton.n_params === 12 &&
      rP2.combined_quark_lepton.dof_fitted === 3 &&
      rP2.combined_quark_lepton.dof_measured === 4 &&
      rP2.combined_quark_lepton.n_unmeasured_predictions === 2,
    'Combined quark+lepton honest accounting: 12 params, dof_fitted=3, dof_measured=4, 2 unmeasured predictions separate',
  )
  assert(rP2.combined_quark_lepton.zero_free_param_sm_yukawas === false, 'Candid verdict: zero_free_param_sm_yukawas must remain false')
  console.log(`  [PASS] DMOF-2: Part 2 honest 6-param lepton+seesaw (dof_fitted=+1, dof_measured=+2, chi2_7=${rLep.chi2_7_fitted.toFixed(3)}, dCP=${rLep.delta_cp_deg_out_of_sample.toFixed(2)} deg) + shared-tau quark audit (combined dof_measured=+4), TS/Rust < 1e-9`)

  // --------------------------------------------------------------------------
  // GATE DMOF-3: Part 3 Coupled 2-Field Radion-Flux k*_tot = 19 & Collider Reach
  // --------------------------------------------------------------------------
  const rP3 = rust.part3_coupled_radion_flux_k19
  const rRad = rP3.canonical_benchmark
  const tRad = ts.radionCanonical

  assert(ts.totalFluxTriplesScanned === rP3.total_flux_triples_scanned, 'Flux triple scan count matches')
  assert(ts.distinctCoprimeTriplesScanned === rP3.distinct_coprime_triples_scanned, 'Distinct coprime scan count matches')
  assert(ts.k19LockCountRaw === rP3.k19_lock_count_raw, 'Raw k*_tot = 19 lock count matches')
  assert(
    ts.k19LockCountDistinctCoprime === rP3.k19_lock_count_distinct_coprime &&
      rP3.k19_lock_count_distinct_coprime >= 4 &&
      rP3.k19_lock_count_distinct_coprime < rP3.k19_lock_count_raw,
    'Coprime-deduplicated k*_tot = 19 lock count matches and strictly removes non-coprime duplicates',
  )
  assert(rRad.n_uv === 9 && rRad.n_ir === 4 && rRad.m_bulk_num === 2, 'Canonical coprime flux triple must be (9, 4, 2)')
  assert(rRad.k_star_tot === 19 && tRad.kStarTot === 19, 'Canonical benchmark locks k*_tot = 19')
  assert(Math.abs(rRad.r_star - 19.0) < 0.05, 'Canonical continuous minimum r_* must sit within 0.05 of discrete shell 19')
  assert(Math.abs(rRad.scale_ratio_rstar_to_19 - 1.0) < 0.05, 'Lambda_IR(r_*) / Lambda_IR(19) must agree within 5%')
  assert(rRad.grad_scaled_norm < 1e-13 && tRad.gradScaledNorm < 1e-13, '2D coupled minimum gradient < 1e-13')
  assert(rRad.hess_det > 0 && rRad.hess_trace > 0 && Math.abs(rRad.hess_rc) > 0.1, '2D coupled Hessian strictly positive-definite with nontrivial mixing')
  assert(rRad.lambda_ir_19_gev > 6935 && rRad.lambda_ir_19_gev < 6936, 'Lambda_IR(19) in (6935, 6936) GeV')
  assert(rRad.m_rad_rstar_gev > 300 && rRad.m_rad_rstar_gev < 600, 'Self-consistent radion mass m_rad(r_*) in (300, 600) GeV')
  assert(rRad.m_kk_gluon_gev > 14000 && rRad.m_kk_gluon_gev < 20000, 'KK gluon above HL-LHC and inside FCC-hh 5-sigma window')
  assert(rRad.m_kk_graviton_gev > 26570 && rRad.m_kk_graviton_gev < 28000, 'KK graviton inside FCC-hh 95% CL window')
  assert(rRad.s_tree > 0 && rRad.s_tree < 0.025, 'EWPT S_tree in (0, 0.025)')
  assert(rRad.t_custodial > 0 && rRad.t_custodial < 1e-3, 'Custodial T < 1e-3')
  assert(
    rRad.bulk_gluon_kinetic_term > 1.0 && rRad.bulk_gluon_kinetic_term < 3.5,
    'Csáki, Hubisz, and Lee (2007) bulk-gluon kinetic coupling 2 pi / (alpha_s k y_IR) active',
  )
  const heavyTopBulkCoupling = bulkGluonRadionCoupling(tRad.bulkGluonKineticTerm, 1e14)
  assert(
    Math.abs(heavyTopBulkCoupling.re - tRad.bulkGluonKineticTerm) < 1e-12 &&
      Math.abs(heavyTopBulkCoupling.im) < 1e-12,
    'Csáki, Hubisz, and Lee (2007) heavy-top decoupling: c_gg^bulk(tau_t -> inf) = 2 pi / (alpha_s k y_IR)',
  )
  assert(
    rRad.sigma_bulk_gluon_hllhc_fb > 1.0 &&
      rRad.sigma_bulk_gluon_hllhc_fb < rRad.sigma_ir_brane_gluon_hllhc_fb,
    'Bulk-gluon HL-LHC radion cross-section testable and strictly reduced below IR-brane benchmark',
  )
  assert(
    rRad.sigma_bulk_gluon_fcchh_fb > 100.0 &&
      rRad.sigma_bulk_gluon_fcchh_fb < rRad.sigma_ir_brane_gluon_fcchh_fb,
    'Bulk-gluon FCC-hh radion cross-section testable and strictly reduced below IR-brane benchmark',
  )
  assert(rRad.zero_free_param_k19_from_bare_geometry === false, 'Candid verdict: zero_free_param_k19_from_bare_geometry must remain false')

  assertClose(tRad.rStar, rRad.r_star, 1e-9, 'TS vs Rust r_*')
  assertClose(tRad.chiStar, rRad.chi_star, 1e-9, 'TS vs Rust chi_*')
  assertClose(tRad.hessDet, rRad.hess_det, 1e-9, 'TS vs Rust radion hess_det')
  assertClose(tRad.lambdaIrRstarGev, rRad.lambda_ir_rstar_gev, 1e-9, 'TS vs Rust Lambda_IR(r_*)')
  assertClose(tRad.mRadRstarGev, rRad.m_rad_rstar_gev, 1e-9, 'TS vs Rust m_rad(r_*)')
  assertClose(tRad.mChiRstarGev, rRad.m_chi_rstar_gev, 1e-9, 'TS vs Rust m_chi(r_*)')
  assertClose(tRad.lambdaIr19Gev, rRad.lambda_ir_19_gev, 1e-9, 'TS vs Rust Lambda_IR(19)')
  assertClose(tRad.mRadK19Gev, rRad.m_rad_k19_gev, 1e-9, 'TS vs Rust m_rad(k=19)')
  assertClose(tRad.mKkGluonGev, rRad.m_kk_gluon_gev, 1e-9, 'TS vs Rust m_KK_gluon')
  assertClose(tRad.mKkGravitonGev, rRad.m_kk_graviton_gev, 1e-9, 'TS vs Rust m_KK_graviton')
  assertClose(tRad.sTree, rRad.s_tree, 1e-9, 'TS vs Rust S_tree')
  assertClose(tRad.bulkGluonKineticTerm, rRad.bulk_gluon_kinetic_term, 1e-9, 'TS vs Rust bulk_gluon_kinetic_term')
  assertClose(tRad.sigmaBulkGluonHllhcFb, rRad.sigma_bulk_gluon_hllhc_fb, 1e-9, 'TS vs Rust sigma_bulk_gluon HL-LHC')
  assertClose(tRad.sigmaBulkGluonFcchhFb, rRad.sigma_bulk_gluon_fcchh_fb, 1e-9, 'TS vs Rust sigma_bulk_gluon FCC-hh')
  assertClose(tRad.sigmaIrBraneGluonHllhcFb, rRad.sigma_ir_brane_gluon_hllhc_fb, 1e-9, 'TS vs Rust sigma_ir_brane_gluon HL-LHC')
  assertClose(tRad.sigmaIrBraneGluonFcchhFb, rRad.sigma_ir_brane_gluon_fcchh_fb, 1e-9, 'TS vs Rust sigma_ir_brane_gluon FCC-hh')
  console.log(`  [PASS] DMOF-3: Part 3 coupled 2-field k*_tot=19 (triple (9,4,2), r_*=${rRad.r_star.toFixed(4)}, m_rad(r_*)=${rRad.m_rad_rstar_gev.toFixed(1)} GeV, sigma_HL bulk=${rRad.sigma_bulk_gluon_hllhc_fb.toFixed(2)} fb vs IR=${rRad.sigma_ir_brane_gluon_hllhc_fb.toFixed(2)} fb, coprime=${rP3.k19_lock_count_distinct_coprime}/${rP3.k19_lock_count_raw}), TS/Rust < 1e-9`)

  // --------------------------------------------------------------------------
  // GATE DMOF-4: Rust Integrity, Smoke/Full Parity, Dossier Sync & Lean Static Audit
  // --------------------------------------------------------------------------
  const cargoToml = readFileSync(resolve(rustDir, 'Cargo.toml'), 'utf8')
  const rustMain = readFileSync(resolve(rustDir, 'src', 'main.rs'), 'utf8')
  const depsSection = cargoToml.split('[dependencies]')[1]?.split('[profile')[0] ?? ''
  assert(depsSection.trim() === '', 'Rust Cargo.toml must have zero external dependencies')
  assert(rustMain.includes('#![forbid(unsafe_code)]'), 'Rust crate must enforce #![forbid(unsafe_code)]')
  assert(rustMain.includes('#![deny(warnings)]'), 'Rust crate must enforce #![deny(warnings)]')
  assert(!/\bHashMap\b|\bHashSet\b/.test(rustMain), 'Rust crate must use BTreeMap/BTreeSet only (zero HashMap/HashSet)')

  // Smoke vs full parity on canonical vacuum, lepton seesaw, and k=19 benchmark
  assertClose(rustSmoke.part1_dynamical_moduli.canonical_vacuum.tau_re, rustFull.part1_dynamical_moduli.canonical_vacuum.tau_re, 1e-9, 'Smoke vs full tau_re')
  assertClose(rustSmoke.part2_overconstrained_flavor.lepton_seesaw.chi2_7_fitted, rustFull.part2_overconstrained_flavor.lepton_seesaw.chi2_7_fitted, 1e-6, 'Smoke vs full chi2_7')
  assertClose(rustSmoke.part3_coupled_radion_flux_k19.canonical_benchmark.m_rad_rstar_gev, rustFull.part3_coupled_radion_flux_k19.canonical_benchmark.m_rad_rstar_gev, 1e-9, 'Smoke vs full m_rad(r_*)')

  // Dossier verbatim sync & prose hygiene audit
  const dossierPath = resolve(REPO_ROOT, 'note', 'dynamical-moduli-stabilization-and-overconstrained-flavor.md')
  assert(existsSync(dossierPath), 'Dossier markdown must exist')
  const dossier = readFileSync(dossierPath, 'utf8')
  const requiredVerbatimTokens = [
    rustFull.wall_ms.toFixed(6),
    rustFull.part1_dynamical_moduli.canonical_vacuum.tau_re.toFixed(12),
    rustFull.part1_dynamical_moduli.canonical_vacuum.tau_im.toFixed(12),
    rustFull.part2_overconstrained_flavor.lepton_seesaw.c_a.toFixed(12),
    rustFull.part2_overconstrained_flavor.lepton_seesaw.chi2_7_fitted.toFixed(12),
    rustFull.part2_overconstrained_flavor.lepton_seesaw.delta_cp_deg_out_of_sample.toFixed(12),
    rustFull.part2_overconstrained_flavor.lepton_seesaw.sigma_mnu_ev_unmeasured_prediction.toFixed(12),
    rustFull.part2_overconstrained_flavor.lepton_seesaw.m_bb_mev_unmeasured_prediction.toFixed(12),
    rustFull.part3_coupled_radion_flux_k19.canonical_benchmark.r_star.toFixed(12),
    rustFull.part3_coupled_radion_flux_k19.canonical_benchmark.m_rad_rstar_gev.toFixed(12),
    rustFull.part3_coupled_radion_flux_k19.canonical_benchmark.lambda_ir_rstar_gev.toFixed(12),
    rustFull.part3_coupled_radion_flux_k19.canonical_benchmark.lambda_ir_19_gev.toFixed(12),
    rustFull.part3_coupled_radion_flux_k19.canonical_benchmark.sigma_bulk_gluon_hllhc_fb.toFixed(12),
    rustFull.part3_coupled_radion_flux_k19.canonical_benchmark.sigma_bulk_gluon_fcchh_fb.toFixed(12),
    rustFull.part3_coupled_radion_flux_k19.canonical_benchmark.sigma_ir_brane_gluon_hllhc_fb.toFixed(12),
    rustFull.part3_coupled_radion_flux_k19.canonical_benchmark.sigma_ir_brane_gluon_fcchh_fb.toFixed(12),
    'thm_dmof_sugra_scalar_potential_sl2z_invariance',
    'thm_dmof_a4_bilinear_st_covariance_and_seesaw',
    'thm_dmof_overconstrained_dof_and_cp_conj_symmetry',
    'thm_dmof_coupled_radion_flux_elimination_and_stability',
    'thm_dmof_k19_collider_and_ewpt_bounds',
  ]
  for (const tok of requiredVerbatimTokens) {
    assert(dossier.includes(tok), `Dossier must contain verbatim token: ${tok}`)
  }
  assert(!dossier.includes('\u2014'), 'Dossier must contain zero em-dashes')
  assert(!dossier.includes(';'), 'Dossier must contain zero semicolons in prose')
  const headingLines = dossier.split('\n').filter((line) => line.startsWith('#'))
  for (const h of headingLines) {
    assert(!h.includes(','), `Dossier heading must contain zero commas: ${h}`)
  }
  assert(
    !dossier.includes('/' + 'Users/') && !dossier.includes(['note', 'project', ''].join('/')),
    'Dossier must contain zero private paths',
  )

  // Lean 4.35.0 Grade-A static audit
  const leanPath = resolve(REPO_ROOT, 'code', 'proof', 'Vibe', 'DynamicalModuliAndOverconstrainedFlavor.lean')
  assert(existsSync(leanPath), 'Lean proof file must exist')
  const leanSrc = readFileSync(leanPath, 'utf8')
  const leanLines = leanSrc.split('\n')
  assert(leanLines[0]?.trim() === 'module', 'Lean file line 1 must be `module`')
  const top60 = leanLines.slice(0, 60).join('\n')
  assert(top60.includes('Scope:'), 'Lean file top 60 lines must declare Scope:')
  assert(top60.includes('Does not prove:'), 'Lean file top 60 lines must declare Does not prove:')
  assert(leanSrc.includes('set_option autoImplicit false'), 'Lean file must set autoImplicit false')
  assert(!leanSrc.includes('have _ :='), 'Lean file must not hide proved obligations behind `have _ :=`')

  const publicTheorems = [...leanSrc.matchAll(/^public theorem (thm_dmof_[a-z0-9_]+)/gm)].map(
    (m) => m[1]!,
  )
  assert(publicTheorems.length === 5, `Lean file must declare exact 5 public thm_dmof_* theorems (found ${publicTheorems.length})`)

  const strippedLean = leanSrc
    .replace(/\/-[\s\S]*?-\//g, '')
    .replace(/--.*$/gm, '')
  const forbiddenLeanTokens = [
    /\bsorry\b/,
    /\badmit\b/,
    /\baxiom\b/,
    /\bopaque\b/,
    /\bnative_decide\b/,
    /\bunsafe\b/,
    /\bimplemented_by\b/,
    /\blemma\b/,
    /^\s*(?:public\s+)?import\s+Mathlib\s*$/m,
    /\bopen\s+Classical\b/,
  ]
  for (const re of forbiddenLeanTokens) {
    assert(!re.test(strippedLean), `Lean file must not contain forbidden token ${re}`)
  }
  console.log(`  [PASS] DMOF-4: Rust integrity, smoke/full parity, verbatim dossier sync, and Lean 4.35.0 static audit (5 public theorems)`)

  // --------------------------------------------------------------------------
  // GATE DMOF-5: 10/10 Live Perturbed-Computation Negative-Control Mutants Killed
  // --------------------------------------------------------------------------
  const tauStar = cNew(tVac.tauRe, tVac.tauIm)
  const omegaPlus = cNew(0.5, 0.5 * Math.sqrt(3))

  const mutants: MutantCase[] = [
    {
      id: 'DMOF-M1',
      name: 'Kahler weight corruption (K = -2 ln(2y) breaks SL(2,Z))',
      description: 'Changing Kahler exponent from 3 to 2 destroys live SL(2,Z) invariance of V(tau)',
      run: () => {
        const t = cNew(0.27, 1.31)
        const v0 = evalSugraPotentialAndGrad(t, 2, 0, 2).v
        const vs = evalSugraPotentialAndGrad(cDiv(cNeg(C_ONE), t), 2, 0, 2).v
        assertNumericMutantRejected(vs / Math.abs(v0), v0 / Math.abs(v0), 1e-6, 'M1 Kahler exponent')
      },
    },
    {
      id: 'DMOF-M2',
      name: 'Trivial (0, 0) superpotential control',
      description: 'Setting (m, n) = (0, 0) fails near-omega interior stabilization',
      run: () => {
        const vac00 = findSugraMinimum(0, 0, false)
        assertMutantRejected(
          () => vac00.distToOmega > 0.005 && vac00.distToOmega < 0.15 && Math.abs(vac00.tauRe) > 1e-3,
          'M2 (0,0) control',
        )
      },
    },
    {
      id: 'DMOF-M3',
      name: 'Obstructed (0, 1) fixed-point collapse',
      description: 'Setting (m, n) = (0, 1) locks strictly onto tau = i',
      run: () => {
        const vac01 = findSugraMinimum(0, 1, false)
        assertMutantRejected(
          () => vac01.classification === 'interior_near_omega_cp_violating',
          'M3 (0,1) fixed point i',
        )
      },
    },
    {
      id: 'DMOF-M4',
      name: 'tau_* -> omega fixed-point collapse mutant',
      description: 'Collapsing dynamical tau_* onto the Z_3 fixed point omega destroys the lepton/seesaw chi^2 and CP phase',
      run: () => {
        const atOmega = evalLeptonSeesaw(
          omegaPlus,
          tLep.a1,
          tLep.a2,
          tLep.cA,
          tLep.gD,
          tLep.gR,
          tLep.sNu,
        )
        assertNumericMutantRejected(atOmega.chi2_7Fitted, tLep.obs.chi2_7Fitted, 50.0, 'M4 tau_*->omega chi2')
        assertNumericMutantRejected(Math.abs(atOmega.jcp), Math.abs(tLep.obs.jcp), 0.01, 'M4 tau_*->omega J_CP')
      },
    },
    {
      id: 'DMOF-M5',
      name: 'S/T covariance mutant (wrong P_{1\'} projector in M_R)',
      description: 'Replacing P_{1\'\'} by P_{1\'} in M_R breaks live A_4 T-covariance of M_R and seesaw M_nu',
      run: () => {
        const badFit = fitLeptonSeesawAtTau(tauStar, false, true)
        assertMutantRejected(() => badFit.mrTCovErr < 1e-10 && badFit.mnuTCovErr < 1e-10, 'M5 wrong M_R projector')
      },
    },
    {
      id: 'DMOF-M6',
      name: 'S/T covariance mutant (wrong P_{1\'\'} projector in M_D)',
      description: 'Replacing P_1 by P_{1\'\'} in M_D breaks live A_4 T-covariance',
      run: () => {
        const f0 = evalA4Forms(tauStar)
        const ft = evalA4Forms(cAdd(tauStar, C_ONE))
        const rTInv = matDagger(rhoT())
        const md0 = buildMd(f0, tLep.cA, tLep.gD, true)
        const mdt = buildMd(ft, tLep.cA, tLep.gD, true)
        const err = matDiffRel(mdt, matMul(matMul(rTInv, md0), rTInv))
        assertMutantRejected(() => err < 1e-10, 'M6 wrong M_D projector')
      },
    },
    {
      id: 'DMOF-M7',
      name: 'S/T covariance mutant (non-inverted rho(T) on M_e)',
      description: 'Applying rho(T) instead of rho(T)^{-1} to M_e violates live T-covariance',
      run: () => {
        const f0 = evalA4Forms(tauStar)
        const ft = evalA4Forms(cAdd(tauStar, C_ONE))
        const me0 = buildMe(f0, tLep.a1, tLep.a2)
        const met = buildMe(ft, tLep.a1, tLep.a2)
        const rT = rhoT()
        const wrongErr = matDiffRel(met, matMul(matMul(rT, me0), rT))
        assertMutantRejected(() => wrongErr < 1e-10, 'M7 non-inverted rho(T)')
      },
    },
    {
      id: 'DMOF-M8',
      name: 'CP-conjugate vacuum delta_CP sign flip',
      description: 'Evaluating at tau_*^- = -conj(tau_*^+) flips J_CP sign and shifts delta_CP to 126.1 deg',
      run: () => {
        const conjObs = evalLeptonSeesaw(
          cNew(-tauStar.re, tauStar.im),
          tLep.a1,
          tLep.a2,
          tLep.cA,
          tLep.gD,
          tLep.gR,
          tLep.sNu,
        )
        assertNumericMutantRejected(conjObs.deltaCpDeg, tLep.obs.deltaCpDeg, 50.0, 'M8 CP-conjugate delta_CP')
        assertNumericMutantRejected(conjObs.jcp, tLep.obs.jcp, 0.02, 'M8 CP-conjugate J_CP')
      },
    },
    {
      id: 'DMOF-M9',
      name: 'Integer bulk-flux detuning (n_UV = 9 -> 6)',
      description: 'Perturbing the UV flux integer from 9 to 6 unlocks discrete shell k*_tot = 19',
      run: () => {
        const detuned = solveCoupledRadionFlux(6, 4, 2, GAMMA_CS_BENCHMARK)
        assertMutantRejected(() => detuned.kStarTot === 19, 'M9 flux detuning k*_tot != 19')
      },
    },
    {
      id: 'DMOF-M10',
      name: 'Inverted Chern-Simons brane coupling (gamma_CS = -10)',
      description: 'Flipping brane coupling destabilizes the 2D Hessian (non-positive-definite)',
      run: () => {
        const unstable = solveCoupledRadionFlux(9, 4, 2, -10.0)
        assertMutantRejected(
          () => unstable.hessDet > 0 && unstable.hessTrace > 0 && unstable.hessCc > 0,
          'M10 negative gamma_CS stability',
        )
      },
    },
  ]

  // Also ensure unused buildMr/buildMnu imports remain exercised in live check
  const fCheck = evalA4Forms(tauStar)
  assert(
    matDiffRel(buildMr(fCheck, tLep.gR, false), buildMr(fCheck, tLep.gR, true)) > 0.1,
    'M_R projector separation sanity check',
  )
  assert(
    matDiffRel(
      buildMnu(fCheck, tLep.cA, tLep.gD, tLep.gR, false),
      buildMnu(fCheck, tLep.cA, tLep.gD, tLep.gR, true),
    ) > 0.1,
    'M_nu projector separation sanity check',
  )

  const suite = await runMutantSuite(mutants)
  assert(
    suite.killed === 10 && suite.survived === 0,
    `DMOF-5 mutant suite failed: killed=${suite.killed}/10 survived=${suite.survived}`,
  )
  console.log(`  [PASS] DMOF-5: ${suite.killed}/${suite.total} live perturbed-computation negative-control mutants killed`)

  const elapsedMs = performance.now() - tStart
  const rssMb = process.memoryUsage().rss / (1024 * 1024)
  assert(elapsedMs < 5000, `Wall-clock budget exceeded: ${elapsedMs.toFixed(1)} ms >= 5000 ms`)
  assert(rssMb < 256, `RSS memory budget exceeded: ${rssMb.toFixed(1)} MB >= 256 MB`)
  console.log(
    `ALL GATES PASSED (${passedChecks} checks, 10/10 mutants killed, ${elapsedMs.toFixed(1)} ms wall, ${rssMb.toFixed(1)} MB RSS).`,
  )
}

await main()

export {}
