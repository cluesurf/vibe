// =================================================================================================
// MODULAR AdS-TO-dS UPLIFT AND NATIVE 2T = SL(2, 3) JOINT QUARK-LEPTON FLAVOR VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins + local code/physics/* + code/verify/mutant, zero external packages),
// strictly deterministic (zero RNG), strict TypeScript clean (--strict --noUncheckedIndexedAccess
// --noUnusedLocals --noUnusedParameters), zero cwd dependence (import.meta.url), fast (< 4.5 s,
// < 240 MB RSS), fail-closed (hard assert() on every gate), supporting full + `--allow-smoke`
// modes, ending with `export {}`.
//
// Mirrors the five Lean 4.35.0 public headline theorems in
// `code/proof/Vibe/ModularAdSDeSitterUpliftAnd2TJointFlavor.lean`:
//   1. `Vibe.ModularAdSDeSitterUpliftAnd2TJointFlavor.thm_mduf_modular_invariant_uplift_and_positivity`
//   2. `Vibe.ModularAdSDeSitterUpliftAnd2TJointFlavor.thm_mduf_ads_to_ds_uplift_and_barrier_condition`
//   3. `Vibe.ModularAdSDeSitterUpliftAnd2TJointFlavor.thm_mduf_binary_tetrahedral_2t_presentation_and_spinor_sign`
//   4. `Vibe.ModularAdSDeSitterUpliftAnd2TJointFlavor.thm_mduf_2t_tensor_decomposition_and_bilinear_covariance`
//   5. `Vibe.ModularAdSDeSitterUpliftAnd2TJointFlavor.thm_mduf_honest_joint_lepton_quark_dof_and_cp_flip`
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  C_ONE,
  SIGMA_DCP_DEG,
  SIGMA_JCP_QUARK,
  SIGMA_MC_MT,
  SIGMA_MD_MB,
  SIGMA_MS_MB,
  SIGMA_MU_MT,
  SIGMA_VUB,
  SIGMA_VUS,
  SIGMA_VCB,
  TARGET_DCP_DEG,
  TARGET_JCP_QUARK,
  TARGET_MC_MT,
  TARGET_MD_MB,
  TARGET_MS_MB,
  TARGET_MU_MT,
  TARGET_VUB,
  TARGET_VUS,
  TARGET_VCB,
  block3From2,
  buildMd2THol,
  buildMu2THol,
  cAbs,
  cAdd,
  cDiv,
  cNeg,
  cNew,
  cSub,
  eval2TForms,
  evalCfiqlAndGrad,
  evalJUpliftAndGrad,
  evalKkltVAndDerivs,
  evalLeptonSeesaw,
  evalPInvariant,
  evalPUpliftAndGrad,
  evalQuark2T,
  findKkltInflectionSigma,
  kkltHasLocalMinimum,
  matDagger,
  matDiffRel,
  matMul,
  rho2T,
  runModularUpliftAnd2TFlavorPipeline,
  solveModelAAt,
} from '../../code/physics/modular-ads-ds-uplift-and-2t-joint-flavor'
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
  part1_ads_to_ds_uplift: {
    model_a_modular_goldstino: {
      alpha_up: number
      alpha_cp_crit: number
      c_up: number
      tau_ads_re: number
      tau_ads_im: number
      v_ads: number
      tau_ds_re: number
      tau_ds_im: number
      tau_ds_abs: number
      dist_to_omega: number
      shift_from_ads: number
      v_cfiql_at_ds: number
      v_uplift_at_ds: number
      v_total_ds: number
      grad_norm_raw: number
      grad_norm_rel_to_uplift: number
      hess_eig_min: number
      hess_eig_max: number
      hess_trace: number
      hess_det: number
      v_at_omega: number
      v_at_i: number
      v_at_y3: number
      omega_hess_trace: number
      omega_hess_det: number
      sl2z_s_rel_err: number
      sl2z_t_rel_err: number
      sl2z_st_rel_err: number
      p_inv_s_rel_err: number
      p_inv_t_rel_err: number
      p1_control_tau_abs: number
      p3_control_omega_eig_min: number
      q1_control_tau_re: number
      zero_free_param_cc_tuning: boolean
    }
    model_b_kklt_finite_barrier: {
      w0: number
      big_a: number
      small_a: number
      sigma_ads: number
      v_ads: number
      c_up_ds: number
      sigma_ds: number
      v_ds: number
      v_second_deriv_ds: number
      sigma_barrier: number
      v_barrier: number
      delta_v_barrier: number
      v_asymptotic_sigma500: number
      c_up_crit: number
      runaway_ratio_crit_over_ds: number
      destabilized_above_crit: boolean
    }
  }
  part2_2t_joint_flavor: {
    frozen_tau_free_params: number
    binary_tetrahedral_2t_audit: {
      rho2_s2_plus_i_err: number
      rho2_s4_minus_i_err: number
      rho2_t3_minus_i_err: number
      rho2_st3_plus_i_err: number
      rho3_s2_minus_i_err: number
      y1_2_s_err: number
      y1_2_t_err: number
      y2_3_s_err: number
      y2_3_t_err: number
      y3_2_s_err: number
      y3_2_t_err: number
      y3_2pp_s_err: number
      y3_2pp_t_err: number
      y5_2_s_err: number
      y5_2_t_err: number
      y5_2p_s_err: number
      y5_2p_t_err: number
      y5_2pp_s_err: number
      y5_2pp_t_err: number
      max_form_cov_err: number
    }
    lepton_seesaw_at_tau_ds: {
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
      chi2_8_with_dcp: number
      chi2_8_per_dof: number
      pmns_sl2z_s_err: number
      pmns_sl2z_t_err: number
    }
    quark_2t_spinorial_at_tau_ds: {
      n_params_dimless: number
      n_params_with_mt_mb: number
      n_hidden_params: number
      n_obs_dimless: number
      n_obs_with_mt_mb: number
      dof_quark: number
      u1: number
      u2: number
      u3: number
      d1: number
      d2: number
      d3: number
      d4: number
      bare_max_min: number
      mu_mt: number
      mc_mt: number
      md_mb: number
      ms_mb: number
      v_us: number
      v_cb: number
      v_ub: number
      jcp: number
      jcp_cp_conjugate_sum_err: number
      chi2: number
      chi2_per_dof: number
      mu_s_cov_err: number
      mu_t_cov_err: number
      md_s_cov_err: number
      md_t_cov_err: number
      ckm_sl2z_s_err: number
      ckm_sl2z_t_err: number
    }
    combined_joint_flavor: {
      frozen_tau_free_params: number
      n_params_dimless: number
      n_params_with_mt_mb: number
      n_hidden_params: number
      n_obs_fitted: number
      n_obs_measured: number
      n_obs_measured_with_mt_mb: number
      n_unmeasured_predictions: number
      dof_fitted: number
      dof_measured: number
      chi2_combined_16: number
      chi2_combined_16_per_dof: number
      zero_free_param_sm_yukawas: boolean
    }
  }
}

async function main(): Promise<void> {
  const tStart = performance.now()
  console.log(`[MDUF] Verifying modular-ads-ds-uplift-and-2t-joint-flavor (mode=${MODE})`)

  const rustDir = resolve(REPO_ROOT, 'code', 'compute', 'physics', 'modular-ads-ds-uplift-2t-flavor-rust')
  const fullJsonPath = resolve(rustDir, 'results-full.json')
  const smokeJsonPath = resolve(rustDir, 'results-smoke.json')
  const activeJsonPath = ALLOW_SMOKE ? smokeJsonPath : fullJsonPath

  assert(existsSync(fullJsonPath), `Missing Rust results-full.json at ${fullJsonPath}`)
  assert(existsSync(smokeJsonPath), `Missing Rust results-smoke.json at ${smokeJsonPath}`)

  const rustFull = JSON.parse(readFileSync(fullJsonPath, 'utf8')) as RustResults
  const rustSmoke = JSON.parse(readFileSync(smokeJsonPath, 'utf8')) as RustResults
  const rust = JSON.parse(readFileSync(activeJsonPath, 'utf8')) as RustResults

  assert(rust.mode === MODE, `Expected JSON mode=${MODE}, got ${rust.mode}`)
  assert(rustFull.mode === 'full', `Expected results-full.json mode=full, got ${rustFull.mode}`)
  assert(rustSmoke.mode === 'smoke', `Expected results-smoke.json mode=smoke, got ${rustSmoke.mode}`)

  // Run independent TypeScript reference implementation
  const ts = runModularUpliftAnd2TFlavorPipeline(MODE === 'full')

  // --------------------------------------------------------------------------
  // GATE MDUF-1: Part 1 Model A (SL(2,Z)-Invariant Goldstino) & Model B (KKLT)
  // --------------------------------------------------------------------------
  const rA = rust.part1_ads_to_ds_uplift.model_a_modular_goldstino
  const tA = ts.modelA

  assert(rA.zero_free_param_cc_tuning === false, 'Model A must candidly declare zero_free_param_cc_tuning = false')
  assert(rA.v_ads < -1e7 && rA.v_cfiql_at_ds < -1e7, 'CFIQL bare vacuum must be deep AdS')
  assert(rA.v_uplift_at_ds > 1e7, 'Modular Goldstino uplift must be strictly positive')
  assert(rA.v_total_ds > 0 && rA.v_total_ds < 1e-5, `Uplifted vacuum must be tiny positive dS (got ${rA.v_total_ds})`)
  assert(rA.tau_ds_abs > 1.001 && rA.tau_ds_re > 0.48 && rA.tau_ds_re < 0.499, 'Uplifted tau_dS must remain strictly inside the fundamental domain')
  assert(rA.dist_to_omega > 0.005 && rA.dist_to_omega < 0.05, 'Uplifted tau_dS must remain near-omega interior')
  assert(rA.grad_norm_rel_to_uplift < 1e-12, `Model A relative gradient too large: ${rA.grad_norm_rel_to_uplift}`)
  assert(rA.hess_eig_min > 1000 && rA.hess_eig_max > rA.hess_eig_min && rA.hess_det > 0 && rA.hess_trace > 0, 'Model A Hessian at tau_dS must be strictly positive definite')
  assert(rA.v_at_omega > rA.v_total_ds + 500, 'Barrier at omega must exceed V_total(tau_dS) by > 500')
  assert(rA.v_at_i > rA.v_total_ds + 1e7, 'Barrier at i must exceed V_total(tau_dS) by > 1e7')
  assert(rA.v_at_y3 > 1e18, 'Decompactification barrier at Im(tau)=3 must be > 1e18')
  assert(rA.omega_hess_trace < 0 && rA.omega_hess_det > 0, 'omega must remain a local maximum below alpha_cp_crit')
  assert(rA.sl2z_s_rel_err < 1e-13 && rA.sl2z_t_rel_err < 1e-13 && rA.sl2z_st_rel_err < 1e-13, 'Model A total potential must be SL(2,Z)-invariant to < 1e-13')
  assert(rA.p_inv_s_rel_err < 1e-14 && rA.p_inv_t_rel_err < 1e-14, 'P(tau) must be SL(2,Z)-invariant to < 1e-14')
  assert(rA.alpha_cp_crit > 0.05 && rA.alpha_cp_crit < 0.12 && rA.alpha_up < rA.alpha_cp_crit, 'Canonical alpha_up must sit strictly below alpha_cp_crit')
  assert(Math.abs(rA.p1_control_tau_abs - 1.0) < 1e-7, 'p=1 control must collapse onto |tau|=1')
  assert(rA.p3_control_omega_eig_min > 1e6, 'p=3 control must flip omega Hessian positive')
  assert(Math.abs(rA.q1_control_tau_re - 0.5) < 1e-7, 'q=1 control must collapse onto Re(tau)=0.5')

  // TS-vs-Rust < 1e-9 parity on Model A
  assertClose(tA.cUp, rA.c_up, 1e-11, 'Model A c_up TS vs Rust')
  assertClose(tA.tauDsRe, rA.tau_ds_re, 1e-11, 'Model A tau_ds_re TS vs Rust')
  assertClose(tA.tauDsIm, rA.tau_ds_im, 1e-11, 'Model A tau_ds_im TS vs Rust')
  assertClose(tA.vCfiqlAtDs, rA.v_cfiql_at_ds, 1e-12, 'Model A v_cfiql_at_ds TS vs Rust')
  assertClose(tA.vUpliftAtDs, rA.v_uplift_at_ds, 1e-12, 'Model A v_uplift_at_ds TS vs Rust')
  assert(
    tA.vTotalDs > 0 && Math.abs(tA.vTotalDs - rA.v_total_ds) / rA.v_uplift_at_ds < 1e-14,
    `Model A v_total_ds TS vs Rust (rel to uplift): actual=${tA.vTotalDs} expected=${rA.v_total_ds}`,
  )
  assertClose(tA.hessEigMin, rA.hess_eig_min, 1e-5, 'Model A hess_eig_min TS vs Rust (finite-diff 1e4 condition floor)')
  assertClose(tA.hessEigMax, rA.hess_eig_max, 1e-9, 'Model A hess_eig_max TS vs Rust')
  assertClose(tA.vAtOmega, rA.v_at_omega, 1e-9, 'Model A v_at_omega TS vs Rust')
  assertClose(tA.vAtI, rA.v_at_i, 1e-11, 'Model A v_at_i TS vs Rust')
  assertClose(tA.vAtY3, rA.v_at_y3, 1e-11, 'Model A v_at_y3 TS vs Rust')
  assertClose(tA.alphaCpCrit, rA.alpha_cp_crit, 1e-9, 'Model A alpha_cp_crit TS vs Rust')
  assertClose(tA.p1ControlTauAbs, rA.p1_control_tau_abs, 1e-9, 'Model A p=1 control TS vs Rust')
  assertClose(tA.p3ControlOmegaEigMin, rA.p3_control_omega_eig_min, 1e-9, 'Model A p=3 control TS vs Rust')
  assertClose(tA.q1ControlTauRe, rA.q1_control_tau_re, 1e-9, 'Model A q=1 control TS vs Rust')
  assert(tA.sl2zSRelErr < 1e-13 && tA.sl2zTRelErr < 1e-13 && tA.sl2zStRelErr < 1e-13, 'TS Model A SL(2,Z) invariance')

  const rB = rust.part1_ads_to_ds_uplift.model_b_kklt_finite_barrier
  const tB = ts.modelB
  assert(rB.v_ads < 0 && rB.v_ds > 0 && rB.v_second_deriv_ds > 0, 'Model B KKLT must uplift AdS to locally stable dS')
  assert(rB.sigma_barrier > rB.sigma_ds && rB.delta_v_barrier > 1e-16, 'Model B KKLT must have positive finite barrier')
  assert(rB.v_asymptotic_sigma500 > 0 && rB.v_asymptotic_sigma500 < rB.v_barrier, 'Model B KKLT must decay toward 0+ asymptotically')
  assert(rB.c_up_crit > rB.c_up_ds && rB.runaway_ratio_crit_over_ds > 3.0 && rB.destabilized_above_crit === true, 'Model B KKLT must exhibit Kallosh-Linde critical runaway ceiling')

  assertClose(tB.sigmaAds, rB.sigma_ads, 1e-11, 'Model B sigma_ads TS vs Rust')
  assertClose(tB.cUpDs, rB.c_up_ds, 1e-11, 'Model B c_up_ds TS vs Rust')
  assertClose(tB.sigmaDs, rB.sigma_ds, 1e-11, 'Model B sigma_ds TS vs Rust')
  assertClose(tB.vDs, rB.v_ds, 1e-11, 'Model B v_ds TS vs Rust')
  assertClose(tB.sigmaBarrier, rB.sigma_barrier, 1e-11, 'Model B sigma_barrier TS vs Rust')
  assertClose(tB.deltaVBarrier, rB.delta_v_barrier, 1e-11, 'Model B delta_v_barrier TS vs Rust')
  assertClose(tB.cUpCrit, rB.c_up_crit, 1e-11, 'Model B c_up_crit TS vs Rust')
  assert(tB.destabilizedAboveCrit === true, 'TS Model B must destabilize above c_up_crit')
  const sigmaC = findKkltInflectionSigma(tB.sigmaAds, tB.sigmaBarrier)
  const bareAtC = evalKkltVAndDerivs(sigmaC, 0)
  const inflectRelErr =
    Math.abs(bareAtC.d2v + (3 * bareAtC.dv) / sigmaC) / Math.max(Math.abs(bareAtC.d2v), 1e-30)
  assert(inflectRelErr < 1e-13, `Model B KKLT inflection residual must be < 1e-13 (got ${inflectRelErr})`)
  const critAtC = evalKkltVAndDerivs(sigmaC, tB.cUpCrit)
  assert(
    Math.abs(critAtC.dv) < 1e-26 && Math.abs(critAtC.d2v) < 1e-26,
    `Model B KKLT at (sigma_c, c_up_crit) must satisfy dv=d2v=0 (got dv=${critAtC.dv}, d2v=${critAtC.d2v})`,
  )

  console.log(
    `  [PASS] MDUF-1: Part 1 Model A (tau_dS=${rA.tau_ds_re.toFixed(6)}+${rA.tau_ds_im.toFixed(6)}i, V_dS=${rA.v_total_ds.toExponential(3)}, SL(2,Z)<=${Math.max(rA.sl2z_s_rel_err, rA.sl2z_t_rel_err, rA.sl2z_st_rel_err).toExponential(2)}) + Model B KKLT (ratio=${rB.runaway_ratio_crit_over_ds.toFixed(3)}) + TS/Rust parity`,
  )

  // --------------------------------------------------------------------------
  // GATE MDUF-2: Part 2 2T Double-Cover Forms, Lepton Seesaw & 2T Spinorial Quarks
  // --------------------------------------------------------------------------
  const r2T = rust.part2_2t_joint_flavor.binary_tetrahedral_2t_audit
  const t2T = ts.cov2T
  assert(rust.part2_2t_joint_flavor.frozen_tau_free_params === 0, 'Frozen tau_dS must add 0 free modulus parameters')
  assert(
    r2T.rho2_s2_plus_i_err < 1e-14 &&
      r2T.rho2_s4_minus_i_err < 1e-14 &&
      r2T.rho2_t3_minus_i_err < 1e-14 &&
      r2T.rho2_st3_plus_i_err < 1e-14 &&
      r2T.rho3_s2_minus_i_err < 1e-14,
    '2T spinor presentation relations must hold to < 1e-14',
  )
  assert(r2T.max_form_cov_err < 1e-13 && t2T.maxFormCovErr < 1e-13, 'All 2T modular form multiplets must satisfy S/T covariance < 1e-13')

  const rLep = rust.part2_2t_joint_flavor.lepton_seesaw_at_tau_ds
  const tLep = ts.leptonFit
  assert(
    rLep.n_params === 6 &&
      rLep.n_hidden_params === 0 &&
      rLep.n_obs_fitted === 7 &&
      rLep.n_obs_measured === 8 &&
      rLep.n_unmeasured_predictions === 2 &&
      rLep.dof_fitted === 1 &&
      rLep.dof_measured === 2,
    'Lepton honest zero-hidden-parameter DOF accounting must match exactly',
  )
  assert(rLep.chi2_7_fitted < 3.5 && rLep.chi2_8_with_dcp < 4.5 && rLep.chi2_8_per_dof < 2.25, 'Lepton chi2 at tau_dS must remain tightly consistent')
  assert(
    Math.abs(rLep.delta_cp_deg_out_of_sample - TARGET_DCP_DEG) < SIGMA_DCP_DEG,
    `Lepton out-of-sample delta_CP=${rLep.delta_cp_deg_out_of_sample} must stay inside 1 sigma of NuFIT 6.0`,
  )
  assert(
    Math.abs(rLep.delta_cp_deg_out_of_sample + rLep.delta_cp_deg_cp_conjugate - 360) < 1e-9,
    'CP-conjugate lepton delta_CP must satisfy dCP+ + dCP- = 360 deg',
  )
  assert(rLep.sigma_mnu_ev_unmeasured_prediction < 0.072 && rLep.m_bb_mev_unmeasured_prediction < 28, 'Unmeasured neutrino predictions must respect DESI and KamLAND-Zen bounds')
  assert(rLep.pmns_sl2z_s_err < 1e-12 && rLep.pmns_sl2z_t_err < 1e-12, 'Lepton PMNS observables must be SL(2,Z)-invariant to < 1e-12')

  // Forward-model TS-vs-Rust parity (JSON params rounded to 12 decimals -> 1e-7 floor) + full-precision independent fit (< 1e-9)
  const tauDs = cNew(rA.tau_ds_re, rA.tau_ds_im)
  const tsLepFwd = evalLeptonSeesaw(tauDs, rLep.a1, rLep.a2, rLep.c_a, rLep.g_d, rLep.g_r, rLep.s_nu)
  assertClose(tsLepFwd.chi2_7Fitted, rLep.chi2_7_fitted, 1e-7, 'Lepton forward chi2_7 TS vs Rust')
  assertClose(tsLepFwd.deltaCpDeg, rLep.delta_cp_deg_out_of_sample, 1e-8, 'Lepton forward delta_CP TS vs Rust')
  assertClose(tsLepFwd.sigmaMnuEv, rLep.sigma_mnu_ev_unmeasured_prediction, 1e-8, 'Lepton forward Sigma m_nu TS vs Rust')
  assertClose(tsLepFwd.mBbMev, rLep.m_bb_mev_unmeasured_prediction, 1e-8, 'Lepton forward |m_bb| TS vs Rust')
  assertClose(tLep.obs.chi2_7Fitted, rLep.chi2_7_fitted, 1e-7, 'Lepton fitted chi2_7 TS vs Rust')
  assertClose(tLep.obs.chi2_8WithDcp, rLep.chi2_8_with_dcp, 1e-7, 'Lepton fitted chi2_8 TS vs Rust')
  assertClose(tLep.obs.deltaCpDeg, rLep.delta_cp_deg_out_of_sample, 1e-7, 'Lepton fitted delta_CP TS vs Rust')
  assertClose(tLep.obs.sigmaMnuEv, rLep.sigma_mnu_ev_unmeasured_prediction, 1e-7, 'Lepton fitted Sigma m_nu TS vs Rust')
  assertClose(tLep.obs.mBbMev, rLep.m_bb_mev_unmeasured_prediction, 1e-7, 'Lepton fitted |m_bb| TS vs Rust')

  const rQ = rust.part2_2t_joint_flavor.quark_2t_spinorial_at_tau_ds
  const tQ = ts.quarkFit
  assert(
    rQ.n_params_dimless === 7 &&
      rQ.n_params_with_mt_mb === 9 &&
      rQ.n_hidden_params === 0 &&
      rQ.n_obs_dimless === 8 &&
      rQ.n_obs_with_mt_mb === 10 &&
      rQ.dof_quark === 1,
    'Quark 2T honest zero-hidden-parameter DOF accounting must match exactly',
  )
  assert(rQ.chi2 < 2.0 && rQ.chi2_per_dof < 2.0, `Quark 2T chi2=${rQ.chi2} must be < 2.0 at dof=1`)
  assert(
    Math.abs(rQ.jcp - TARGET_JCP_QUARK) < SIGMA_JCP_QUARK,
    `Quark J_CP=${rQ.jcp} must sit inside 1 sigma of PDG ${TARGET_JCP_QUARK} +/- ${SIGMA_JCP_QUARK}`,
  )
  assert(
    rQ.mu_s_cov_err < 1e-13 &&
      rQ.mu_t_cov_err < 1e-13 &&
      rQ.md_s_cov_err < 1e-13 &&
      rQ.md_t_cov_err < 1e-13,
    'Quark M_u and M_d must satisfy live 2T S/T matrix covariance < 1e-13',
  )
  assert(rQ.ckm_sl2z_s_err < 1e-9 && rQ.ckm_sl2z_t_err < 1e-9, 'Physical quark CKM/mass ratios must be SL(2,Z)-invariant < 1e-9')
  assert(rQ.jcp_cp_conjugate_sum_err < 1e-12, 'CP-conjugate quark J_CP must negate cleanly')

  // Forward-model exact TS-vs-Rust parity at Rust's quark parameters
  const rQParams: [number, number, number, number, number, number, number] = [
    rQ.u1,
    rQ.u2,
    rQ.u3,
    rQ.d1,
    rQ.d2,
    rQ.d3,
    rQ.d4,
  ]
  const tsQFwd = evalQuark2T(tauDs, rQParams)
  assertClose(tsQFwd.chi2, rQ.chi2, 1e-7, 'Quark forward chi2 TS vs Rust')
  assertClose(tsQFwd.jcp, rQ.jcp, 1e-8, 'Quark forward J_CP TS vs Rust')
  assertClose(tsQFwd.vUs, rQ.v_us, 1e-8, 'Quark forward |V_us| TS vs Rust')
  assertClose(tsQFwd.vCb, rQ.v_cb, 1e-8, 'Quark forward |V_cb| TS vs Rust')
  assertClose(tsQFwd.vUb, rQ.v_ub, 1e-8, 'Quark forward |V_ub| TS vs Rust')
  assertClose(tQ.obs.chi2, rQ.chi2, 1e-6, 'Quark fitted chi2 TS vs Rust')
  assertClose(tQ.obs.jcp, rQ.jcp, 1e-7, 'Quark fitted J_CP TS vs Rust')
  assertClose(tQ.obs.vUs, rQ.v_us, 1e-7, 'Quark fitted |V_us| TS vs Rust')
  assertClose(tQ.obs.vCb, rQ.v_cb, 1e-7, 'Quark fitted |V_cb| TS vs Rust')
  assertClose(tQ.obs.vUb, rQ.v_ub, 1e-7, 'Quark fitted |V_ub| TS vs Rust')
  assert(tQ.muSCovErr < 1e-13 && tQ.muTCovErr < 1e-13 && tQ.mdSCovErr < 1e-13 && tQ.mdTCovErr < 1e-13, 'TS quark 2T S/T matrix covariance')

  const rC = rust.part2_2t_joint_flavor.combined_joint_flavor
  assert(
    rC.frozen_tau_free_params === 0 &&
      rC.n_params_dimless === 13 &&
      rC.n_params_with_mt_mb === 15 &&
      rC.n_hidden_params === 0 &&
      rC.n_obs_fitted === 15 &&
      rC.n_obs_measured === 16 &&
      rC.n_obs_measured_with_mt_mb === 18 &&
      rC.n_unmeasured_predictions === 2 &&
      rC.dof_fitted === 2 &&
      rC.dof_measured === 3 &&
      rC.zero_free_param_sm_yukawas === false,
    'Combined joint flavor honest DOF accounting and candid boundary flag must match',
  )
  assertClose(rC.chi2_combined_16, rLep.chi2_8_with_dcp + rQ.chi2, 1e-12, 'Combined chi2_16 sum consistency')
  assertClose(rC.chi2_combined_16_per_dof, rC.chi2_combined_16 / 3, 1e-12, 'Combined chi2_16 / dof')

  console.log(
    `  [PASS] MDUF-2: 2T forms (max_cov=${r2T.max_form_cov_err.toExponential(2)}), leptons (dCP=${rLep.delta_cp_deg_out_of_sample.toFixed(2)} deg, chi2_8=${rLep.chi2_8_with_dcp.toFixed(3)}), 2T quarks (J_CP=${rQ.jcp.toExponential(3)}, chi2=${rQ.chi2.toFixed(3)}), joint chi2_16/dof=${rC.chi2_combined_16_per_dof.toFixed(3)} (dof=3)`,
  )

  // --------------------------------------------------------------------------
  // GATE MDUF-3: Rust Integrity, Smoke/Full Parity, Dossier Sync & Lean Audit
  // --------------------------------------------------------------------------
  const cargoToml = readFileSync(resolve(rustDir, 'Cargo.toml'), 'utf8')
  const depsRaw = (cargoToml.split('[dependencies]')[1] ?? '').split(/\n\[/)[0] ?? ''
  const depLines = depsRaw
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('#'))
  assert(depLines.length === 0, `Rust crate must have zero external dependencies (found ${depLines.length})`)

  const rustMain = readFileSync(resolve(rustDir, 'src', 'main.rs'), 'utf8')
  assert(rustMain.includes('#![forbid(unsafe_code)]'), 'Rust main.rs must include #![forbid(unsafe_code)]')
  assert(rustMain.includes('#![deny(warnings)]'), 'Rust main.rs must include #![deny(warnings)]')
  assert(!rustMain.includes('HashMap') && !rustMain.includes('HashSet'), 'Rust main.rs must use deterministic BTreeMap/BTreeSet, never HashMap/HashSet')

  // Smoke vs full cross-parity
  assertClose(
    rustSmoke.part1_ads_to_ds_uplift.model_a_modular_goldstino.tau_ds_re,
    rustFull.part1_ads_to_ds_uplift.model_a_modular_goldstino.tau_ds_re,
    1e-12,
    'Smoke vs full tau_ds_re',
  )
  assertClose(
    rustSmoke.part2_2t_joint_flavor.lepton_seesaw_at_tau_ds.delta_cp_deg_out_of_sample,
    rustFull.part2_2t_joint_flavor.lepton_seesaw_at_tau_ds.delta_cp_deg_out_of_sample,
    1e-10,
    'Smoke vs full lepton delta_CP',
  )
  assertClose(
    rustSmoke.part2_2t_joint_flavor.quark_2t_spinorial_at_tau_ds.jcp,
    rustFull.part2_2t_joint_flavor.quark_2t_spinorial_at_tau_ds.jcp,
    1e-10,
    'Smoke vs full quark J_CP',
  )

  // Dossier verbatim sync & prose hygiene
  const dossierPath = resolve(REPO_ROOT, 'note', 'modular-ads-ds-uplift-and-2t-joint-flavor.md')
  assert(existsSync(dossierPath), 'Dossier markdown must exist')
  const dossier = readFileSync(dossierPath, 'utf8')
  const fA = rustFull.part1_ads_to_ds_uplift.model_a_modular_goldstino
  const fB = rustFull.part1_ads_to_ds_uplift.model_b_kklt_finite_barrier
  const fL = rustFull.part2_2t_joint_flavor.lepton_seesaw_at_tau_ds
  const fQ = rustFull.part2_2t_joint_flavor.quark_2t_spinorial_at_tau_ds
  const fC = rustFull.part2_2t_joint_flavor.combined_joint_flavor
  const requiredVerbatimTokens = [
    rustFull.wall_ms.toFixed(6),
    fA.tau_ds_re.toFixed(12),
    fA.tau_ds_im.toFixed(12),
    fA.c_up.toFixed(12),
    fA.alpha_cp_crit.toFixed(12),
    fA.hess_eig_min.toFixed(12),
    fA.v_at_omega.toFixed(12),
    fB.sigma_ds.toFixed(12),
    fB.c_up_crit.toExponential(12),
    fB.runaway_ratio_crit_over_ds.toFixed(12),
    fL.delta_cp_deg_out_of_sample.toFixed(12),
    fL.chi2_8_with_dcp.toFixed(12),
    fL.sigma_mnu_ev_unmeasured_prediction.toFixed(12),
    fL.m_bb_mev_unmeasured_prediction.toFixed(12),
    fQ.chi2.toFixed(12),
    fQ.v_us.toFixed(12),
    fQ.v_cb.toFixed(12),
    fQ.v_ub.toFixed(12),
    fC.chi2_combined_16.toFixed(12),
    fC.chi2_combined_16_per_dof.toFixed(12),
    'zero_free_param_sm_yukawas = false',
    'zero_free_param_cc_tuning = false',
    'thm_mduf_modular_invariant_uplift_and_positivity',
    'thm_mduf_ads_to_ds_uplift_and_barrier_condition',
    'thm_mduf_binary_tetrahedral_2t_presentation_and_spinor_sign',
    'thm_mduf_2t_tensor_decomposition_and_bilinear_covariance',
    'thm_mduf_honest_joint_lepton_quark_dof_and_cp_flip',
  ]
  for (const tok of requiredVerbatimTokens) {
    assert(dossier.includes(tok), `Dossier must contain verbatim token: ${tok}`)
  }
  const quarkTargetSyncNeedles = [
    `${TARGET_MU_MT.toExponential(2)} +/- ${(SIGMA_MU_MT * 1e5).toFixed(2)}e-5`,
    `${TARGET_MC_MT.toFixed(5)} +/- ${SIGMA_MC_MT.toFixed(5)}`,
    `${TARGET_MD_MB.toFixed(5)} +/- ${SIGMA_MD_MB.toFixed(5)}`,
    `${TARGET_MS_MB.toFixed(4)} +/- ${SIGMA_MS_MB.toFixed(4)}`,
    `${TARGET_VUS.toFixed(5)} +/- ${SIGMA_VUS.toFixed(5)}`,
    `${TARGET_VCB.toFixed(5)} +/- ${SIGMA_VCB.toFixed(5)}`,
    `${TARGET_VUB.toFixed(6)} +/- ${SIGMA_VUB.toFixed(6)}`,
    `${TARGET_JCP_QUARK.toExponential(2)} +/- ${(SIGMA_JCP_QUARK * 1e5).toFixed(2)}e-5`,
  ]
  for (const syncNeedle of quarkTargetSyncNeedles) {
    assert(dossier.includes(syncNeedle), `Dossier must contain verbatim quark PDG 2024 target syncNeedle: ${syncNeedle}`)
  }
  assert(!dossier.includes('\u2014'), 'Dossier must contain zero em-dashes')
  assert(!dossier.includes(';'), 'Dossier must contain zero semicolons in prose')
  const headingLines = dossier.split('\n').filter((line) => line.startsWith('#'))
  for (const h of headingLines) {
    assert(!h.includes(','), `Dossier heading must contain zero commas: ${h}`)
  }
  assert(
    !dossier.includes('/' + 'Users/') &&
      !dossier.includes('.worktree/') &&
      !dossier.includes(['note', 'project', ''].join('/')),
    'Dossier must contain zero private paths',
  )

  // Lean 4.35.0 static audit
  const leanPath = resolve(REPO_ROOT, 'code', 'proof', 'Vibe', 'ModularAdSDeSitterUpliftAnd2TJointFlavor.lean')
  assert(existsSync(leanPath), 'Lean proof file must exist')
  const leanSrc = readFileSync(leanPath, 'utf8')
  const leanLines = leanSrc.split('\n')
  assert(leanLines[0]?.trim() === 'module', 'Lean file line 1 must be `module`')
  const top60 = leanLines.slice(0, 60).join('\n')
  assert(top60.includes('Scope:'), 'Lean file top 60 lines must declare Scope:')
  assert(top60.includes('Does not prove:'), 'Lean file top 60 lines must declare Does not prove:')
  assert(leanSrc.includes('set_option autoImplicit false'), 'Lean file must set autoImplicit false')
  assert(!leanSrc.includes('have _ :='), 'Lean file must not hide proved obligations behind `have _ :=`')

  const publicTheorems = [...leanSrc.matchAll(/^public theorem (thm_mduf_[a-z0-9_]+)/gm)].map(
    (m) => m[1]!,
  )
  assert(publicTheorems.length === 5, `Lean file must declare exact 5 public thm_mduf_* theorems (found ${publicTheorems.length})`)

  const strippedLean = leanSrc.replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '')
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

  console.log(
    `  [PASS] MDUF-3: Rust integrity, smoke/full parity, verbatim dossier sync, and Lean 4.35.0 static audit (5 public theorems)`,
  )

  // --------------------------------------------------------------------------
  // GATE MDUF-4: 10/10 Live Perturbed-Computation Negative-Control Mutants Killed
  // --------------------------------------------------------------------------
  const omegaPlus = cNew(0.5, 0.5 * Math.sqrt(3))
  const tauTest = cNew(0.27, 1.31)
  const tauAds = cNew(rA.tau_ads_re, rA.tau_ads_im)

  const mutants: MutantCase[] = [
    {
      id: 'MDUF-M1',
      name: 'Corrupt eta power in j-threshold uplift (8 -> 6)',
      description: 'Changing eta denominator weight from 8 to 6 destroys live SL(2,Z) invariance of V_uplift',
      run: () => {
        const v0 = evalJUpliftAndGrad(tauTest, rA.c_up, rA.alpha_up, 6).v
        const vs = evalJUpliftAndGrad(cDiv(cNeg(C_ONE), tauTest), rA.c_up, rA.alpha_up, 6).v
        assertNumericMutantRejected(vs / v0, 1.0, 1e-4, 'M1 eta weight 6 breaks SL(2,Z)')
      },
    },
    {
      id: 'MDUF-M2',
      name: 'Corrupt eta power in P(tau) invariant (4 -> 2)',
      description: 'Changing P(tau) = (2 Im tau)|eta|^4 to |eta|^2 breaks live S-invariance',
      run: () => {
        const p0 = evalPInvariant(tauTest, 2)
        const ps = evalPInvariant(cDiv(cNeg(C_ONE), tauTest), 2)
        assertNumericMutantRejected(ps / p0, 1.0, 1e-4, 'M2 P(tau) eta^2 breaks S-invariance')
      },
    },
    {
      id: 'MDUF-M3',
      name: 'Supercritical j-threshold coupling (alpha_up = 0.12 > alpha_cp_crit)',
      description: 'Exceeding alpha_cp_crit collapses the uplifted minimum onto CP-conserving omega',
      run: () => {
        const superCrit = solveModelAAt(0.12, tauAds)
        const dist = cAbs(cSub(superCrit.tauDs, omegaPlus))
        assertMutantRejected(() => dist > 0.005, 'M3 supercritical alpha_up collapses onto omega')
      },
    },
    {
      id: 'MDUF-M4',
      name: 'Non-sequestered unwarped P(tau)^{-3} uplift (k_X = 0)',
      description: 'Using unwarped P(tau)^{-3} flips the omega Hessian positive definite and destroys interior CP breaking',
      run: () => {
        const pOm = evalPInvariant(omegaPlus)
        const cUpP3 = -rA.v_ads * pOm * pOm * pOm
        const h = 1e-6
        const evalTot = (t: { re: number; im: number }) => {
          const a = evalCfiqlAndGrad(t, 2, 0)
          const b = evalPUpliftAndGrad(t, cUpP3, 3.0)
          return { gx: a.gx + b.gx, gy: a.gy + b.gy }
        }
        const xp = evalTot(cNew(omegaPlus.re + h, omegaPlus.im))
        const xm = evalTot(cNew(omegaPlus.re - h, omegaPlus.im))
        const yp = evalTot(cNew(omegaPlus.re, omegaPlus.im + h))
        const ym = evalTot(cNew(omegaPlus.re, omegaPlus.im - h))
        const hxx = (xp.gx - xm.gx) / (2 * h)
        const hyy = (yp.gy - ym.gy) / (2 * h)
        const hxy = 0.5 * ((xp.gy - xm.gy) / (2 * h) + (yp.gx - ym.gx) / (2 * h))
        const tr = hxx + hyy
        const det = hxx * hyy - hxy * hxy
        const eigMin = 0.5 * (tr - Math.sqrt(Math.max(0, tr * tr - 4 * det)))
        assertMutantRejected(() => eigMin < 0, 'M4 unwarped p=3 flips omega Hessian positive')
      },
    },
    {
      id: 'MDUF-M5',
      name: 'Supercritical KKLT uplift (C_up = 1.05 * C_up_crit)',
      description: 'Exceeding the Kallosh-Linde critical uplift ceiling destroys the metastable KKLT dS minimum',
      run: () => {
        const hasMin = kkltHasLocalMinimum(rB.c_up_crit * 1.05, rB.sigma_ads)
        assertMutantRejected(() => hasMin === true, 'M5 supercritical KKLT runaway')
      },
    },
    {
      id: 'MDUF-M6',
      name: 'tau_dS -> omega fixed-point collapse in lepton sector',
      description: 'Evaluating leptons at CP-conserving omega destroys chi^2 and extinguishes leptonic J_CP',
      run: () => {
        const atOm = evalLeptonSeesaw(omegaPlus, rLep.a1, rLep.a2, rLep.c_a, rLep.g_d, rLep.g_r, rLep.s_nu)
        assertNumericMutantRejected(atOm.chi2_7Fitted, rLep.chi2_7_fitted, 50.0, 'M6 lepton omega chi2')
        assertNumericMutantRejected(Math.abs(atOm.jcp), Math.abs(rLep.jcp), 0.01, 'M6 lepton omega J_CP')
      },
    },
    {
      id: 'MDUF-M7',
      name: 'tau_dS -> omega fixed-point collapse in 2T quark sector',
      description: 'Evaluating 2T spinorial quarks at CP-conserving omega destroys quark chi^2 and CKM Jarlskog J_CP',
      run: () => {
        const atOm = evalQuark2T(omegaPlus, rQParams)
        assertNumericMutantRejected(atOm.chi2, rQ.chi2, 20.0, 'M7 quark omega chi2')
        assertNumericMutantRejected(atOm.jcp, rQ.jcp, 1e-5, 'M7 quark omega J_CP')
      },
    },
    {
      id: 'MDUF-M8',
      name: 'Wrong 2T triplet cyclic shift in M_u (shift = 0 instead of 1)',
      description: 'Replacing the 2\' x 2 triplet shift=1 by shift=0 breaks live 2T T-covariance of M_u',
      run: () => {
        const f0 = eval2TForms(tauDs)
        const ft = eval2TForms(cAdd(tauDs, C_ONE))
        const mu0 = buildMu2THol(f0, rQ.u1, rQ.u2, rQ.u3, 0)
        const mut = buildMu2THol(ft, rQ.u1, rQ.u2, rQ.u3, 0)
        const rQlTInv = matDagger(block3From2(rho2T(0)))
        const rUrTInv = matDagger(block3From2(rho2T(1)))
        const err = matDiffRel(mut, matMul(matMul(rUrTInv, mu0), rQlTInv))
        assertMutantRejected(() => err < 1e-10, 'M8 wrong M_u triplet shift breaks T-covariance')
      },
    },
    {
      id: 'MDUF-M9',
      name: 'Non-inverted rho_2(T) applied to M_d',
      description: 'Using rho_2(T) instead of rho_2(T)^dagger on M_d violates live 2T T-covariance',
      run: () => {
        const f0 = eval2TForms(tauDs)
        const ft = eval2TForms(cAdd(tauDs, C_ONE))
        const md0 = buildMd2THol(f0, rQ.d1, rQ.d2, rQ.d3, rQ.d4, 2)
        const mdt = buildMd2THol(ft, rQ.d1, rQ.d2, rQ.d3, rQ.d4, 2)
        const rQlT = block3From2(rho2T(0))
        const rDrT = block3From2(rho2T(2))
        const err = matDiffRel(mdt, matMul(matMul(rDrT, md0), rQlT))
        assertMutantRejected(() => err < 1e-10, 'M9 non-inverted rho_2(T) breaks M_d T-covariance')
      },
    },
    {
      id: 'MDUF-M10',
      name: 'CP-conjugate vacuum tau_dS^- = -conj(tau_dS^+) flips both lepton and quark CP signs',
      description: 'Reflecting tau_dS across Re(tau)=0 shifts lepton delta_CP to 360-delta_CP and negates signed quark J_CP',
      run: () => {
        const tauConj = cNew(-tauDs.re, tauDs.im)
        const lepConj = evalLeptonSeesaw(tauConj, rLep.a1, rLep.a2, rLep.c_a, rLep.g_d, rLep.g_r, rLep.s_nu)
        const qConj = evalQuark2T(tauConj, rQParams)
        assertNumericMutantRejected(lepConj.deltaCpDeg, rLep.delta_cp_deg_out_of_sample, 50.0, 'M10 lepton CP-conjugate delta_CP')
        assertNumericMutantRejected(qConj.jcpSigned, tsQFwd.jcpSigned, 2e-5, 'M10 quark CP-conjugate signed J_CP')
      },
    },
  ]

  const suite = await runMutantSuite(mutants)
  assert(
    suite.killed === 10 && suite.survived === 0,
    `MDUF-4 mutant suite failed: killed=${suite.killed}/10 survived=${suite.survived}`,
  )
  console.log(`  [PASS] MDUF-4: ${suite.killed}/${suite.total} live perturbed-computation negative-control mutants killed`)

  const elapsedMs = performance.now() - tStart
  const rssMb = process.memoryUsage().rss / (1024 * 1024)
  assert(elapsedMs < 4500, `Wall-clock budget exceeded: ${elapsedMs.toFixed(1)} ms >= 4500 ms`)
  assert(rssMb < 240, `RSS memory budget exceeded: ${rssMb.toFixed(1)} MB >= 240 MB`)
  console.log(
    `ALL GATES PASSED (${passedChecks} checks, 10/10 mutants killed, ${elapsedMs.toFixed(1)} ms wall, ${rssMb.toFixed(1)} MB RSS).`,
  )
}

await main()

export {}
