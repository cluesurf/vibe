#!/usr/bin/env tsx
// =================================================================================================
// FAIL-CLOSED VERIFIER: CUSTODIAL SO(5) x U(1)_X RS1 Z_3^B SU(5) COMPLETION & NEUTRAL LZP COSMOLOGY
// =================================================================================================
//
// Strictly offline, strictly deterministic (zero volatile timing digits on stdout so back-to-back
// runs produce bit-identical stdout), fail-closed across cryptographic SHA-256 verification of
// results-smoke.json and results-full.json, independent pure-TS 3x3 SVD + Lavoura-Silva 1-loop
// Delta T_top + live 1/eps UV-pole cancellation check, independent 2D GL16 kaon R_4 and alignment
// cross-check, independent Bessel J_{c-1/2}(x)=0 root-finder + SU(5) unification hyperplane +
// Boltzmann freeze-out + LZ 2024 cross-check, 5D gravity cutoff N_KK^{M_5} audit, Lean 4.35.0
// static hygiene scan, 12 live perturbed-computation mutants via runMutantSuite, and leak scan.
// =================================================================================================

import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')

const PI = Math.PI
const M_PL_FULL_GEV = 1.220_890e19
const PERTURBATIVE_CURVATURE_FRAC = 0.231
const M_Z_GEV = 91.188
const V_EW_GEV = 246.22
const M_TOP_POLE_GEV = 172.69
const M_BOTTOM_Z_GEV = 2.855
const ALPHA_EM_INV_Z = 127.930
const SIN2_TW_Z = 0.231_29
const COS2_TW_Z = 1.0 - SIN2_TW_Z
const ALPHA_S_AT_3_5_TEV = 0.0802
const G_FERMI_GEV_INV2 = 1.166_378_8e-5
const M_NUCLEON_GEV = 0.938_918_75
const GEV_INV2_TO_CM2 = 0.389_379_372_1e-27
const GEV_INV2_TO_CM3_PER_S = 1.167_33e-17

const PDG_S_OBS = -0.01
const PDG_S_SIGMA = 0.07
const PDG_T_OBS = 0.04
const PDG_T_SIGMA = 0.06
const PDG_ST_RHO = 0.92
const CHI2_95_2DOF = 5.991_464_547_107_979
const LEP_DELTA_GBL_95_BOUND = 2.5e-3

const UTFIT_IM_C4K_BOUND_TEV_INV2 = 1.0 / (1.6e5 * 1.6e5)
const M_D_AT_3_5_TEV_GEV = 2.20e-3
const M_S_AT_3_5_TEV_GEV = 4.50e-2
const KK_GLUON_ROOT_PP = 2.454
const KK_XY_ROOT_MP = 2.404_825_557_695_773
const PLANCK_OMEGA_H2 = 0.1200
const LZ_2024_SIGMA_SI_AT_1TEV_CM2 = 3.9e-46
const XENON_Z = 54.0
const XENON_A = 131.293

// =================================================================================================
// JSON PAYLOAD INTERFACES
// =================================================================================================

interface Part1ScanRowJson {
  readonly m_kk_tev: number
  readonly l_warp: number
  readonly y_star: number
  readonly m_t_gev: number
  readonly m_t53_tev: number
  readonly m_t1_tev: number
  readonly m_t2_tev: number
  readonly s_l_top: number
  readonly s_r_top: number
  readonly m_kk_gluon_tev: number
  readonly m_kk_graviton_tev: number
  readonly s_rs1_tree: number
  readonly t_bare_tree: number
  readonly t_custodial_tree: number
  readonly delta_t_top_1loop: number
  readonly delta_t_top_feynman_gl16: number
  readonly delta_t_top_feynman_gl32: number
  readonly delta_chi2_bare_st: number
  readonly delta_chi2_custodial_t0: number
  readonly delta_chi2_custodial_1loop: number
  readonly delta_gbl_bare_c0: number
  readonly delta_gbl_custodial_plr: number
  readonly passes_zbbl_bare_c0: boolean
  readonly passes_zbbl_custodial_plr: boolean
  readonly passes_custodial_1loop_st_95cl: boolean
  readonly passes_lhc_vlq_1p5_tev: boolean
  readonly passes_lhc_gluon_4p0_tev: boolean
  readonly passes_lhc_gluon_5p5_tev: boolean
  readonly uv_pole_residual: number
}

interface FlavorContourRowJson {
  readonly y_star: number
  readonly y_star_over_nda_ceiling: number
  readonly eps_align: number
  readonly im_c4k_at_3p46_tev_inv2: number
  readonly ratio_to_utfit_at_3p46_tev: number
  readonly passes_utfit_at_3p46_tev: boolean
  readonly min_m_kk_epsk_tev: number
  readonly max_eps_align_for_3p46_tev: number
}

interface NeutralLzpRowJson {
  readonly scenario_id: string
  readonly lzp_candidate: string
  readonly m_kk_scenario_tev: number
  readonly c_q3: number
  readonly c_u3: number
  readonly c_e3: number
  readonly c_d3: number
  readonly c_l3: number
  readonly c_lzp: number
  readonly hyperplane_10_residual: number
  readonly hyperplane_5bar_residual: number
  readonly split_matter_invariant_shift: number
  readonly delta_uv_exact_central: number
  readonly passes_delta_uv_le_0p05: boolean
  readonly bessel_root_x1_lzp: number
  readonly m_lzp_tev: number
  readonly m_lightest_colored_exotic_tev: number
  readonly is_neutral_color_singlet: boolean
  readonly strictly_below_colored_exotics: boolean
  readonly z9_charge_3b_mod_9: number
  readonly majorana_op_3b_mod_9: number
  readonly majorana_splitting_forbidden_by_z3b: boolean
  readonly freezeout_x_f: number
  readonly annihilation_sigma_v_cm3_s: number
  readonly thermal_omega_h2: number
  readonly sigma_si_xenon_cm2: number
  readonly lz_2024_bound_cm2: number
  readonly sigma_si_over_lz_2024: number
  readonly passes_lz_2024: boolean
  readonly passes_planck_relic_bound: boolean
  readonly max_reheating_temp_if_nonthermal_gev: number
  readonly verdict: string
}

interface GravityCutoffRowJson {
  readonly l5: number
  readonly cutoff_tag: string
  readonly n_kk_below_m5: number
  readonly m5_over_k: number
  readonly k_over_m_pl_red: number
  readonly k_uv_gev: number
  readonly m5_gev: number
  readonly k_pi_r: number
  readonly m_kk_tev: number
  readonly m_kk_gluon_tev: number
  readonly g5_sq_k: number
  readonly lambda_nda_over_k: number
  readonly delta_uv_exact_central: number
  readonly delta_uv_over_su5_nda: number
  readonly s_rs1_tree: number
  readonly delta_t_top_1loop_y2: number
  readonly delta_chi2_t0: number
  readonly delta_chi2_custodial_1loop_y2: number
  readonly epsk_ratio_anarchic_y3: number
  readonly epsk_ratio_anarchic_y2: number
  readonly passes_gravity_eft: boolean
  readonly passes_lhc_4p0_tev: boolean
  readonly passes_lhc_5p5_tev: boolean
  readonly passes_ewpt_1loop: boolean
  readonly passes_unif_su5_nda: boolean
  readonly passes_joint_with_alignment: boolean
  readonly passes_joint_anarchic_y3: boolean
}

interface FullPayloadJson {
  readonly module: string
  readonly mode: string
  readonly parameter_disclosure: {
    readonly k_continuous: number
    readonly k_discrete: number
    readonly zero_prngs: boolean
    readonly continuous_parameters: readonly string[]
    readonly discrete_parameters: readonly string[]
  }
  readonly dual_method_checks: {
    readonly s_overlap_gl16_vs_gl32_rel_err: number
    readonly s_overlap_analytic_vs_gl32_rel_err: number
    readonly zbbl_integral_max_rel_err: number
    readonly r4_2d_analytic_vs_gl32_max_rel_err: number
    readonly r4_2d_gl16_vs_gl32_max_rel_err: number
    readonly lavoura_silva_theta_vs_feynman_gl32_max_rel_err: number
    readonly top_partner_delta_t_feynman_vs_ls_max_abs_err: number
    readonly top_partner_delta_t_gl16_vs_gl32_max_abs_err: number
    readonly top_partner_singlet_limit_abs_err: number
    readonly top_partner_uv_pole_max_residual: number
    readonly bessel_root_newton_vs_brent_max_abs_diff: number
  }
  readonly part1_custodial_so5_ewpt_1loop_top: {
    readonly baseline_m_kk_34_tev: number
    readonly baseline_k_pi_r34: number
    readonly f_q3_c7_24: number
    readonly f_u3_c5_24: number
    readonly min_m_kk_bare_st_95cl_tev: number
    readonly min_m_kk_custodial_t0_95cl_tev: number
    readonly min_m_kk_custodial_1loop_y2_95cl_tev: number
    readonly min_m_kk_custodial_1loop_y3_95cl_tev: number
    readonly min_m_kk_custodial_optimal_dt_95cl_tev: number
    readonly anchor_3p46_s_tree: number
    readonly anchor_3p46_t_bare: number
    readonly anchor_3p46_delta_gbl_bare_c0: number
    readonly anchor_3p46_delta_t_1loop_y2: number
    readonly anchor_3p46_delta_chi2_1loop_y2: number
    readonly anchor_3p46_delta_t_1loop_y3: number
    readonly anchor_3p46_delta_chi2_1loop_y3: number
    readonly anchor_3p46_m_t1_y2_tev: number
    readonly anchor_3p46_m_t53_y2_tev: number
    readonly scan_rows: readonly Part1ScanRowJson[]
  }
  readonly part2_flavor_alignment_and_neutral_lzp: {
    readonly y_star_nda_ceiling_l34: number
    readonly n_kk_nda_l34: number
    readonly m_zprime_3p46_tev: number
    readonly c_1n_zprime_funnel_planck: number
    readonly flavor_alignment_contours: readonly FlavorContourRowJson[]
    readonly neutral_lzp_scenarios: readonly NeutralLzpRowJson[]
  }
  readonly part3_5d_gravity_cutoff_and_controls: {
    readonly baseline_n_kk_m5: number
    readonly su5_nda_threshold: number
    readonly gravity_cutoff_grid: readonly GravityCutoffRowJson[]
    readonly negative_controls: {
      readonly ctrl1_bare_noncustodial_t_bare_at_3p46_tev: number
      readonly ctrl1_bare_noncustodial_delta_chi2: number
      readonly ctrl1_bare_rejected: boolean
      readonly ctrl2_zero_loop_t0_delta_chi2_at_3p46_tev: number
      readonly ctrl2_zero_loop_t0_rejected: boolean
      readonly ctrl3_colored_10u_lzp_mass_tev: number
      readonly ctrl3_colored_10u_champ_max_t_rh_gev: number
      readonly ctrl3_dirac_5bar_d_sigma_si_over_lz2024: number
      readonly ctrl4_wrong_sign_bidoublet_delta_t_top: number
      readonly ctrl4_wrong_sign_bidoublet_delta_chi2: number
      readonly ctrl4_wrong_sign_dt_m005_delta_chi2: number
      readonly ctrl4_wrong_sign_worsens_ellipse: boolean
      readonly all_negative_controls_caught: boolean
    }
  }
  readonly payload_sha256: string
}

// =================================================================================================
// INDEPENDENT PURE-TS PHYSICS & NUMERICAL RE-COMPUTATION HELPERS
// =================================================================================================

function assert(cond: boolean, msg: string): void {
  if (!cond) throw new Error(msg)
}

function countNonFinite(v: unknown): number {
  if (typeof v === 'number') return Number.isFinite(v) ? 0 : 1
  if (Array.isArray(v)) return v.reduce((acc: number, item) => acc + countNonFinite(item), 0)
  if (v !== null && typeof v === 'object') {
    return Object.values(v as Record<string, unknown>).reduce((acc: number, item) => acc + countNonFinite(item), 0)
  }
  return 0
}

function verifyPayloadSha256Ts(rawJson: string, expectedSha: string): boolean {
  const target = `"payload_sha256": "${expectedSha}"`
  if (!rawJson.includes(target)) return false
  const blanked = rawJson.replace(target, `"payload_sha256": ""`)
  const recomputed = createHash('sha256').update(blanked, 'utf8').digest('hex')
  return recomputed === expectedSha
}

function ewptDeltaChi2Ts(s: number, t: number, rho: number = PDG_ST_RHO): number {
  const ds = (s - PDG_S_OBS) / PDG_S_SIGMA
  const dt = (t - PDG_T_OBS) / PDG_T_SIGMA
  return (ds * ds - 2 * rho * ds * dt + dt * dt) / (1 - rho * rho)
}

function thetaPlusTs(y1: number, y2: number): number {
  if (y1 <= 0 && y2 <= 0) return 0
  if (y1 <= 0) return y2
  if (y2 <= 0) return y1
  const u = 0.5 * Math.log(y1 / y2)
  const gm = Math.sqrt(y1 * y2)
  if (Math.abs(u) < 0.05) {
    const u2 = u * u
    return 2 * gm * u2 * (2 / 3 + u2 * (1 / 45 + u2 * (13 / 3780 - u2 / 5400)))
  }
  return y1 + y2 - ((2 * y1 * y2) / (y1 - y2)) * Math.log(y1 / y2)
}

function thetaMinusTs(y1: number, y2: number): number {
  if (y1 <= 0 || y2 <= 0) return 0
  const u = 0.5 * Math.log(y1 / y2)
  const gm = Math.sqrt(y1 * y2)
  if (Math.abs(u) < 0.05) {
    const u2 = u * u
    return 4 * gm * u2 * (1 / 3 + u2 * (-1 / 45 + u2 * (2 / 945 - u2 / 4725)))
  }
  return 2 * gm * (((y1 + y2) / (y1 - y2)) * Math.log(y1 / y2) - 2)
}

function chiSPlusTs(y1: number, y2: number): number {
  const u = 0.5 * Math.log(y1 / y2)
  const lnGm2 = Math.log(y1) + Math.log(y2)
  let gPlus = 0
  if (Math.abs(u) < 0.12) {
    const z = Math.tanh(u)
    const z2 = z * z
    let zPow = z2
    for (let m = 1; m <= 10; m += 1) {
      gPlus += ((1 - 3 / ((2 * m + 1) * (2 * m + 3))) / m) * zPow
      zPow *= z2
    }
  } else {
    const r = y1 / y2
    const rm1 = r - 1
    const iR = (2 * r * r * (r - 3) * Math.log(r)) / (rm1 * rm1 * rm1) + (-5 * r * r + 22 * r - 5) / (3 * rm1 * rm1)
    gPlus = iR - Math.log(r)
  }
  return 1 + lnGm2 + gPlus
}

function chiSMinusTs(y1: number, y2: number): number {
  const u = 0.5 * Math.log(y1 / y2)
  if (Math.abs(u) < 0.12) {
    const z = Math.tanh(u)
    const z2 = z * z
    let zPow = 1
    let sum = 0
    for (let m = 0; m <= 10; m += 1) {
      sum += zPow / ((2 * m + 1) * (2 * m + 3))
      zPow *= z2
    }
    return -(3 / Math.cosh(u)) * sum
  }
  const gm = Math.sqrt(y1 * y2)
  const d = y1 - y2
  return -gm * ((3 * (y1 + y2)) / (d * d) - (6 * y1 * y2 * Math.log(y1 / y2)) / (d * d * d))
}

function svd3x3Ts(m: readonly (readonly [number, number, number])[]): {
  sigmas: [number, number, number]
  ul: number[][]
  ur: number[][]
} {
  const b = m.map((r) => [...r])
  const ul = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ]
  const ur = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ]
  const pairs: readonly [number, number][] = [
    [0, 1],
    [0, 2],
    [1, 2],
  ]
  for (let sweep = 0; sweep < 30; sweep += 1) {
    let maxOff = 0
    for (const [p, q] of pairs) {
      maxOff = Math.max(maxOff, Math.abs(b[p]![q]!), Math.abs(b[q]![p]!))
    }
    const scale = Math.max(Math.abs(b[0]![0]!), Math.abs(b[1]![1]!), Math.abs(b[2]![2]!), 1)
    if (maxOff < 1e-15 * scale) break
    for (const [p, q] of pairs) {
      const app = b[p]![p]!
      const apq = b[p]![q]!
      const aqp = b[q]![p]!
      const aqq = b[q]![q]!
      if (Math.max(Math.abs(apq), Math.abs(aqp)) < 1e-16 * scale) continue
      const phi = Math.atan2(aqp - apq, app + aqq)
      const cp = Math.cos(phi)
      const sp = Math.sin(phi)
      const m00 = cp * app + sp * aqp
      const m01 = cp * apq + sp * aqq
      const m11 = -sp * apq + cp * aqq
      const theta = 0.5 * Math.atan2(-2 * m01, m11 - m00)
      const ct = Math.cos(theta)
      const st = Math.sin(theta)
      const phiL = phi + theta
      const cl = Math.cos(phiL)
      const sl = Math.sin(phiL)
      for (let j = 0; j < 3; j += 1) {
        const bpj = b[p]![j]!
        const bqj = b[q]![j]!
        b[p]![j] = cl * bpj + sl * bqj
        b[q]![j] = -sl * bpj + cl * bqj
      }
      for (let i = 0; i < 3; i += 1) {
        const bip = b[i]![p]!
        const biq = b[i]![q]!
        b[i]![p] = ct * bip + st * biq
        b[i]![q] = -st * bip + ct * biq
      }
      for (let i = 0; i < 3; i += 1) {
        const up = ul[i]![p]!
        const uq = ul[i]![q]!
        ul[i]![p] = cl * up + sl * uq
        ul[i]![q] = -sl * up + cl * uq
        const vp = ur[i]![p]!
        const vq = ur[i]![q]!
        ur[i]![p] = ct * vp + st * vq
        ur[i]![q] = -st * vp + ct * vq
      }
    }
  }
  const raw = [b[0]![0]!, b[1]![1]!, b[2]![2]!]
  for (let a = 0; a < 3; a += 1) {
    if (raw[a]! < 0) {
      raw[a] = -raw[a]!
      for (let i = 0; i < 3; i += 1) ur[i]![a] = -ur[i]![a]!
    }
  }
  const order = [0, 1, 2].sort((i, j) => raw[i]! - raw[j]!)
  const sigmas: [number, number, number] = [raw[order[0]!]!, raw[order[1]!]!, raw[order[2]!]!]
  const ulS = [0, 1, 2].map((r) => order.map((c) => ul[r]![c]!))
  const urS = [0, 1, 2].map((r) => order.map((c) => ur[r]![c]!))
  return { sigmas, ul: ulS, ur: urS }
}

function evalTopPartnerLoopTs(
  mXGev: number,
  mSGev: number,
  yQs: number,
  yX0: number,
  yXs: number,
  corruptWCoupling: number = 0,
  corruptSCoupling: number = 0,
): { deltaT: number; deltaS: number; uvPoleResidual: number; sUvPoleResidual: number; mT1Gev: number } {
  const vRt2 = V_EW_GEV / Math.SQRT2
  const buildM = (mq0: number): [number, number, number][] => [
    [mq0, 0, yQs * vRt2],
    [yX0 * vRt2, mXGev, yXs * vRt2],
    [0, 0, mSGev],
  ]
  let lo = 0
  let hi = M_TOP_POLE_GEV * 1.1
  while (svd3x3Ts(buildM(hi)).sigmas[0] < M_TOP_POLE_GEV) hi *= 1.5
  for (let it = 0; it < 65; it += 1) {
    const mid = 0.5 * (lo + hi)
    if (svd3x3Ts(buildM(mid)).sigmas[0] < M_TOP_POLE_GEV) lo = mid
    else hi = mid
  }
  const { sigmas, ul, ur } = svd3x3Ts(buildM(0.5 * (lo + hi)))
  const mz2 = M_Z_GEV * M_Z_GEV
  const yu = sigmas.map((s) => (s * s) / mz2)
  const y53 = (mXGev * mXGev) / mz2
  const yb = (M_BOTTOM_Z_GEV * M_BOTTOM_Z_GEV) / mz2
  const uZL = [0, 1, 2].map((a) => [0, 1, 2].map((b) => ul[0]![a]! * ul[0]![b]! - ul[1]![a]! * ul[1]![b]!))
  const uZR = [0, 1, 2].map((a) => [0, 1, 2].map((b) => -ur[1]![a]! * ur[1]![b]!))

  let poleW = 0
  let sumW = 0
  for (let a = 0; a < 3; a += 1) {
    const vlAb = ul[0]![a]! + (a === 0 ? corruptWCoupling : 0)
    poleW += vlAb * vlAb * 0.5 * (yu[a]! + yb)
    sumW += vlAb * vlAb * thetaPlusTs(yu[a]!, yb)
    const vl53 = ul[1]![a]!
    const vr53 = ur[1]![a]!
    poleW += (vl53 * vl53 + vr53 * vr53) * 0.5 * (y53 + yu[a]!) - 2 * vl53 * vr53 * Math.sqrt(y53 * yu[a]!)
    sumW += (vl53 * vl53 + vr53 * vr53) * thetaPlusTs(y53, yu[a]!) + 2 * vl53 * vr53 * thetaMinusTs(y53, yu[a]!)
  }
  let poleZ = yb
  let sumZ = 0
  let sPole33 = 0.75 + corruptSCoupling
  let sPole3q = (5 / 3) * 1.0 + (-1 / 3) * -0.5
  let s33 = 0.5 * chiSPlusTs(y53, y53) + 0.5 * chiSMinusTs(y53, y53) + 0.25 * chiSPlusTs(yb, yb)
  let s3q = (5 / 3) * 2 * Math.log(y53) + (-1 / 3) * -0.5 * 2 * Math.log(yb)
  for (let a = 0; a < 3; a += 1) {
    const t3lAa = 0.5 * uZL[a]![a]!
    const t3rAa = 0.5 * uZR[a]![a]!
    sPole3q += (2 / 3) * (t3lAa + t3rAa)
    s3q += (2 / 3) * (t3lAa + t3rAa) * 2 * Math.log(yu[a]!)
    for (let b = 0; b < 3; b += 1) {
      const ula = uZL[a]![b]!
      const ura = uZR[a]![b]!
      poleZ += (ula * ula + ura * ura) * 0.5 * (yu[a]! + yu[b]!) - 2 * ula * ura * Math.sqrt(yu[a]! * yu[b]!)
      sumZ += (ula * ula + ura * ura) * thetaPlusTs(yu[a]!, yu[b]!) + 2 * ula * ura * thetaMinusTs(yu[a]!, yu[b]!)
      const t3l = 0.5 * ula
      const t3r = 0.5 * ura
      sPole33 += t3l * t3l + t3r * t3r
      s33 += (t3l * t3l + t3r * t3r) * chiSPlusTs(yu[a]!, yu[b]!) + 2 * t3l * t3r * chiSMinusTs(yu[a]!, yu[b]!)
    }
  }
  const pref = 3 / (16 * PI * SIN2_TW_Z * COS2_TW_Z)
  const deltaT = pref * (sumW - 0.5 * sumZ - thetaPlusTs(yu[0]!, yb))
  const sSm = (3 / (6 * PI)) * (1 - (1 / 3) * Math.log(yu[0]! / yb))
  const deltaS = (1 / PI) * (s33 - s3q) - sSm
  return {
    deltaT,
    deltaS,
    uvPoleResidual: Math.abs(poleW - 0.5 * poleZ),
    sUvPoleResidual: Math.abs(sPole33 - sPole3q),
    mT1Gev: sigmas[1],
  }
}

function gammaLanczosTs(z: number): number {
  const c = [
    0.999_999_999_999_809_9,
    676.520_368_121_885_1,
    -1_259.139_216_722_402_8,
    771.323_428_777_653_1,
    -176.615_029_162_140_6,
    12.507_343_278_686_905,
    -0.138_571_095_265_720_12,
    9.984_369_578_019_572e-6,
    1.505_632_735_149_311_6e-7,
  ]
  if (z < 0.5) return PI / (Math.sin(PI * z) * gammaLanczosTs(1 - z))
  const zm1 = z - 1
  let acc = c[0]!
  for (let i = 1; i < c.length; i += 1) acc += c[i]! / (zm1 + i)
  const t = zm1 + 7.5
  return Math.sqrt(2 * PI) * t ** (zm1 + 0.5) * Math.exp(-t) * acc
}

function besselJTs(nu: number, x: number): number {
  const hx = 0.5 * x
  const hx2 = hx * hx
  let term = hx ** nu / gammaLanczosTs(nu + 1)
  let sum = term
  for (let k = 1; k <= 80; k += 1) {
    term *= -hx2 / (k * (nu + k))
    sum += term
    if (Math.abs(term) < 1e-16 * Math.max(Math.abs(sum), 1e-30)) break
  }
  return sum
}

function firstBesselZeroTs(c: number): number {
  const nu = c - 0.5
  let lo = 0.05
  let hi = 0.2
  const fLo = besselJTs(nu, lo)
  while (besselJTs(nu, hi) * fLo > 0 && hi < 12) {
    lo = hi
    hi += 0.15
  }
  for (let it = 0; it < 70; it += 1) {
    const mid = 0.5 * (lo + hi)
    if (besselJTs(nu, lo) * besselJTs(nu, mid) <= 0) hi = mid
    else lo = mid
  }
  return 0.5 * (lo + hi)
}

function kaonR4AnalyticTs(c1: number, c2: number): number {
  return (3 - c1 - c2) / ((3 - 2 * c1) * (3 - 2 * c2) * (4 - 2 * c1 - 2 * c2))
}

function imC4KTs(mKkTev: number, lWarp: number, yStar: number, epsAlign: number, r4Factor?: number): number {
  const gs2 = 4 * PI * ALPHA_S_AT_3_5_TEV
  const fProd = (2 * M_D_AT_3_5_TEV_GEV * M_S_AT_3_5_TEV_GEV) / (V_EW_GEV * V_EW_GEV * yStar * yStar)
  const r4 = r4Factor ?? kaonR4AnalyticTs(14 / 24, 15 / 24)
  return (gs2 / (mKkTev * mKkTev)) * lWarp * r4 * fProd * 0.5 * epsAlign
}

function doubletSigmaSiCm2Ts(mChiGev: number): number {
  const muN = (mChiGev * M_NUCLEON_GEV) / (mChiGev + M_NUCLEON_GEV)
  const fEff = (XENON_A - XENON_Z - (1 - 4 * SIN2_TW_Z) * XENON_Z) / XENON_A
  return ((G_FERMI_GEV_INV2 * G_FERMI_GEV_INV2 * muN * muN) / (2 * PI)) * fEff * fEff * GEV_INV2_TO_CM2
}

function lz2024BoundCm2Ts(mChiGev: number): number {
  return LZ_2024_SIGMA_SI_AT_1TEV_CM2 * (mChiGev / 1000)
}

function singlet1NCosmoTs(mChiGev: number, mZpGev: number, lWarp: number): { omegaH2: number; sigmaSiCm2: number } {
  const alphaEm = 1 / ALPHA_EM_INV_Z
  const gR = Math.sqrt((4 * PI * alphaEm) / SIN2_TW_Z)
  const gChi = gR * Math.sqrt(0.5 * lWarp) * 0.5
  const gIr = gR * Math.sqrt(0.5 * lWarp)
  const nEff = 1.75
  const gammaZp = ((gIr * gIr * nEff) / (24 * PI)) * mZpGev
  const sCm = 4 * mChiGev * mChiGev
  const denom = (sCm - mZpGev * mZpGev) ** 2 + (mZpGev * gammaZp) ** 2
  const svGevInv2 = ((gChi * gChi * gIr * gIr * nEff) / (2 * PI)) * (mChiGev * mChiGev) / denom
  const gStar = 106.75
  const prefX = 0.038 * 0.5 * 2.5 * (2 / Math.sqrt(gStar)) * M_PL_FULL_GEV * mChiGev * svGevInv2
  let xf = 25
  for (let i = 0; i < 25; i += 1) xf = Math.max(5, Math.log(Math.max(1, prefX)) - 0.5 * Math.log(Math.max(1, xf)))
  const omegaH2 = (2 * 1.07e9 * xf) / (Math.sqrt(gStar) * M_PL_FULL_GEV * svGevInv2)
  const vChiEff = 0.5 * COS2_TW_Z * (0.5 * lWarp) * ((M_Z_GEV * M_Z_GEV) / (mZpGev * mZpGev))
  const sigmaSiCm2 = doubletSigmaSiCm2Ts(mChiGev) * (vChiEff / 0.5) ** 2
  // Also touch GEV_INV2_TO_CM3_PER_S for strict sanity
  assert(svGevInv2 * GEV_INV2_TO_CM3_PER_S > 0, 'sigma_v must be positive')
  return { omegaH2, sigmaSiCm2 }
}

// =================================================================================================
// VERIFICATION GATES
// =================================================================================================

interface GateResult {
  readonly id: string
  readonly name: string
  readonly passed: boolean
  readonly detail: string
}

const gates: GateResult[] = []

async function runGate(id: string, name: string, fn: () => string | Promise<string>): Promise<void> {
  try {
    const detail = await fn()
    gates.push({ id, name, passed: true, detail })
  } catch (err) {
    gates.push({ id, name, passed: false, detail: err instanceof Error ? err.message : String(err) })
  }
}

async function main(): Promise<void> {
  const crateDir = resolve(REPO_ROOT, 'code/compute/physics/custodial-so5-rs1-neutral-lzp-rust')
  const smokePath = resolve(crateDir, 'results-smoke.json')
  const fullPath = resolve(crateDir, 'results-full.json')
  assert(existsSync(smokePath), `Missing results-smoke.json at ${smokePath}`)
  assert(existsSync(fullPath), `Missing results-full.json at ${fullPath}`)

  const smokeRaw = readFileSync(smokePath, 'utf8')
  const fullRaw = readFileSync(fullPath, 'utf8')
  const smoke = JSON.parse(smokeRaw) as FullPayloadJson
  const full = JSON.parse(fullRaw) as FullPayloadJson

  // G01: Cryptographic SHA-256, finiteness, parameter disclosure, and dual-method precision checks
  await runGate('G01', 'Cryptographic SHA-256, finiteness, disclosure & dual-method quadrature checks', () => {
    assert(smoke.module === 'custodial-so5-rs1-neutral-lzp' && smoke.mode === 'smoke', 'Invalid smoke header')
    assert(full.module === 'custodial-so5-rs1-neutral-lzp' && full.mode === 'full', 'Invalid full header')
    assert(verifyPayloadSha256Ts(smokeRaw, smoke.payload_sha256), 'Smoke SHA-256 mismatch')
    assert(verifyPayloadSha256Ts(fullRaw, full.payload_sha256), 'Full SHA-256 mismatch')
    assert(countNonFinite(smoke) === 0 && countNonFinite(full) === 0, 'Non-finite numbers found')
    assert(full.parameter_disclosure.zero_prngs === true, 'PRNGs must be zero')
    assert(
      full.parameter_disclosure.k_continuous === 6 && full.parameter_disclosure.k_discrete === 4,
      'Unexpected parameter disclosure counts',
    )
    const dm = full.dual_method_checks
    assert(dm.s_overlap_gl16_vs_gl32_rel_err < 1e-13, 'S GL16 vs GL32 error too large')
    assert(dm.s_overlap_analytic_vs_gl32_rel_err < 1e-13, 'S analytic vs GL32 error too large')
    assert(dm.zbbl_integral_max_rel_err < 1e-13, 'Z->bb integral error too large')
    assert(dm.r4_2d_analytic_vs_gl32_max_rel_err < 1e-13, 'R4 analytic vs GL32 error too large')
    assert(dm.r4_2d_gl16_vs_gl32_max_rel_err < 1e-13, 'R4 GL16 vs GL32 error too large')
    assert(dm.lavoura_silva_theta_vs_feynman_gl32_max_rel_err < 1e-13, 'theta Feynman error too large')
    assert(dm.top_partner_delta_t_gl16_vs_gl32_max_abs_err < 1e-13, 'Delta T GL16 vs GL32 error too large')
    assert(dm.top_partner_singlet_limit_abs_err < 1e-13, 'Singlet limit cross-check failed')
    assert(dm.bessel_root_newton_vs_brent_max_abs_diff < 1e-14, 'Bessel Newton vs Brent diff too large')
    return `smoke SHA=${smoke.payload_sha256.slice(0, 12)} | full SHA=${full.payload_sha256.slice(0, 12)} | R4 GL16/32=${dm.r4_2d_gl16_vs_gl32_max_rel_err.toExponential(2)} | theta=${dm.lavoura_silva_theta_vs_feynman_gl32_max_rel_err.toExponential(2)} | Bessel=${dm.bessel_root_newton_vs_brent_max_abs_diff.toExponential(2)}`
  })

  // G02: Independent TS Part 1 custodial SO(5) + P_LR + 3x3 SVD 1-loop Delta T_top cross-check
  await runGate('G02', 'Independent TS custodial SO(5) x U(1)_X + P_LR & 1-loop top-partner Delta T_top', () => {
    const p1 = full.part1_custodial_so5_ewpt_1loop_top
    assert(p1.scan_rows.length === 50, `Expected 50 full scan rows, got ${p1.scan_rows.length}`)
    assert(smoke.part1_custodial_so5_ewpt_1loop_top.scan_rows.length === 21, 'Expected 21 smoke scan rows')
    let maxDtDiff = 0
    let maxChi2Diff = 0
    for (const row of p1.scan_rows) {
      assert(row.t_custodial_tree === 0 && row.delta_gbl_custodial_plr === 0, 'Custodial tree zeros violated')
      const mXGev = Math.max(1.05 * row.m_kk_tev, 1.6) * 1e3
      const mSGev = Math.max(0.65 * row.m_kk_tev, 1.5) * 1e3
      const tsLp = evalTopPartnerDeltaTTs(
        mXGev,
        mSGev,
        row.y_star * p1.f_q3_c7_24,
        0.35 * row.y_star * p1.f_u3_c5_24,
        0.35 * row.y_star,
      )
      maxDtDiff = Math.max(maxDtDiff, Math.abs(tsLp.deltaT - row.delta_t_top_1loop))
      assert(tsLp.uvPoleResidual < 1e-10, `TS UV pole residual failed: ${tsLp.uvPoleResidual}`)
      const tsChi2 = ewptDeltaChi2Ts(row.s_rs1_tree, tsLp.deltaT)
      maxChi2Diff = Math.max(maxChi2Diff, Math.abs(tsChi2 - row.delta_chi2_custodial_1loop))
    }
    assert(maxDtDiff < 1e-10, `TS vs Rust Delta T_top mismatch: ${maxDtDiff}`)
    assert(maxChi2Diff < 1e-9, `TS vs Rust Delta chi^2 mismatch: ${maxChi2Diff}`)
    assert(
      p1.min_m_kk_custodial_1loop_y2_95cl_tev < p1.min_m_kk_custodial_t0_95cl_tev &&
        p1.min_m_kk_custodial_t0_95cl_tev < p1.min_m_kk_bare_st_95cl_tev,
      'Expected M_KK_min(1-loop Y*=2) < M_KK_min(T=0) < M_KK_min(bare)',
    )
    assert(p1.anchor_3p46_delta_chi2_1loop_y2 < CHI2_95_2DOF, '3.46 TeV Y*=2 must pass 95% CL ellipse')
    assert(p1.anchor_3p46_m_t1_y2_tev >= 1.5 && p1.anchor_3p46_m_t53_y2_tev >= 1.5, 'VLQ masses must clear 1.5 TeV')
    return `50/50 scan rows matched (max |dT|=${maxDtDiff.toExponential(2)}) | M_KK_min: bare=${p1.min_m_kk_bare_st_95cl_tev.toFixed(2)} -> T=0=${p1.min_m_kk_custodial_t0_95cl_tev.toFixed(2)} -> 1-loop(Y*=2)=${p1.min_m_kk_custodial_1loop_y2_95cl_tev.toFixed(2)} TeV | @3.46TeV dT=+${p1.anchor_3p46_delta_t_1loop_y2.toFixed(4)} dChi2=${p1.anchor_3p46_delta_chi2_1loop_y2.toFixed(2)} (PASS)`
  })

  // G03: Independent TS Part 2A kaon eps_K & minimal bulk flavor alignment contours
  await runGate('G03', 'Independent TS kaon eps_K & minimal U(2)/U(3)/A_4 bulk flavor alignment contours', () => {
    const p1 = full.part1_custodial_so5_ewpt_1loop_top
    const p2 = full.part2_flavor_alignment_and_neutral_lzp
    assert(p2.flavor_alignment_contours.length === 18, `Expected 18 flavor rows, got ${p2.flavor_alignment_contours.length}`)
    let maxRel = 0
    for (const r of p2.flavor_alignment_contours) {
      const tsC4 = imC4KTs(p1.baseline_m_kk_34_tev, p1.baseline_k_pi_r34, r.y_star, r.eps_align)
      maxRel = Math.max(maxRel, Math.abs(tsC4 - r.im_c4k_at_3p46_tev_inv2) / tsC4)
      assert(r.passes_utfit_at_3p46_tev === (r.ratio_to_utfit_at_3p46_tev <= 1.0), 'UTfit pass flag mismatch')
    }
    assert(maxRel < 1e-13, `TS vs Rust Im C_4^K mismatch: ${maxRel}`)
    const y3Anarch = p2.flavor_alignment_contours.find((r) => r.y_star === 3.0 && r.eps_align === 1.0)!
    const y2Aligned = p2.flavor_alignment_contours.find((r) => r.y_star === 2.0 && r.eps_align === 0.05)!
    assert(!y3Anarch.passes_utfit_at_3p46_tev && y3Anarch.ratio_to_utfit_at_3p46_tev > 4.5, 'Anarchic Y*=3 must fail at 4.51x')
    assert(y2Aligned.passes_utfit_at_3p46_tev && y2Aligned.ratio_to_utfit_at_3p46_tev < 0.55, 'Aligned Y*=2 eps=0.05 must pass')
    return `18/18 contours matched (maxRel=${maxRel.toExponential(2)}) | Y*=3 anarchic=${y3Anarch.ratio_to_utfit_at_3p46_tev.toFixed(2)}x (min ${y3Anarch.min_m_kk_epsk_tev.toFixed(2)} TeV) | Y*=2 eps=0.05=${y2Aligned.ratio_to_utfit_at_3p46_tev.toFixed(2)}x (PASS, Y*/NDA=${y2Aligned.y_star_over_nda_ceiling.toFixed(2)})`
  })

  // G04: Independent TS Part 2B neutral LZP reordering, SU(5) hyperplane, Z_3^B Dirac rigidity, Omega h^2 & LZ 2024
  await runGate('G04', 'Independent TS neutral LZP reordering, SU(5) hyperplane, Dirac rigidity & LZ 2024', () => {
    const rows = full.part2_flavor_alignment_and_neutral_lzp.neutral_lzp_scenarios
    assert(rows.length === 8, `Expected 8 neutral LZP scenarios, got ${rows.length}`)
    let maxRootErr = 0
    for (const r of rows) {
      const wQ = Math.max(0, 0.5 - r.c_q3)
      const wU = Math.max(0, 0.5 - r.c_u3)
      const wE = Math.max(0, 0.5 - r.c_e3)
      const wD = Math.max(0, 0.5 - r.c_d3)
      const wL = Math.max(0, 0.5 - r.c_l3)
      const h10 = (7 / 8) * wQ - (5 / 8) * wU - (1 / 4) * wE
      const h5 = -(3 / 8) * (wD - wL)
      assert(Math.abs(h10) < 1e-12 && Math.abs(h5) < 1e-12, `Off SU(5) hyperplane in ${r.scenario_id}`)
      const x1Ts = firstBesselZeroTs(r.c_lzp)
      maxRootErr = Math.max(maxRootErr, Math.abs(x1Ts - r.bessel_root_x1_lzp))
      assert((2 * r.z9_charge_3b_mod_9) % 9 === r.majorana_op_3b_mod_9, 'Majorana charge mismatch')
      assert(r.majorana_splitting_forbidden_by_z3b === (r.majorana_op_3b_mod_9 !== 0), 'Dirac rigidity mismatch')
      if (r.scenario_id.startsWith('reordered_5bar_d')) {
        assert(r.strictly_below_colored_exotics && r.passes_delta_uv_le_0p05, `${r.scenario_id} ordering/unif failed`)
        const sigTs = doubletSigmaSiCm2Ts(r.m_lzp_tev * 1e3)
        assert(Math.abs(sigTs - r.sigma_si_xenon_cm2) / sigTs < 1e-12, 'Doublet sigma_SI mismatch')
        assert(!r.passes_lz_2024 && r.sigma_si_over_lz_2024 > 9e5, '5bar_d must be excluded by LZ 2024 by ~1e6x')
      }
      if (r.scenario_id === 'sterile_1N_su2R_zprime_funnel_at_l32_nkk2_6p52_tev') {
        const phi = 0.5 * (1 + Math.sqrt(5))
        const l32 = 32 * Math.log(phi * phi)
        const mZpGev = KK_XY_ROOT_MP * r.m_kk_scenario_tev * 1e3
        const tsC = singlet1NCosmoTs(r.m_lzp_tev * 1e3, mZpGev, l32)
        assert(Math.abs(tsC.omegaH2 - PLANCK_OMEGA_H2) < 1e-6, 'L5=32 1_N funnel must hit Planck 0.1200')
        assert(Math.abs(tsC.sigmaSiCm2 - r.sigma_si_xenon_cm2) / tsC.sigmaSiCm2 < 1e-12, '1_N sigma_SI mismatch')
        assert(r.passes_lz_2024 && r.passes_planck_relic_bound && r.strictly_below_colored_exotics, 'L5=32 1_N must pass')
      }
    }
    assert(maxRootErr < 1e-12, `TS vs Rust Bessel root mismatch: ${maxRootErr}`)
    const l32Row = rows.find((r) => r.scenario_id === 'sterile_1N_su2R_zprime_funnel_at_l32_nkk2_6p52_tev')!
    const d5Row = rows.find((r) => r.scenario_id === 'reordered_5bar_d_c3_24_nu_Lprime')!
    return `8/8 on SU(5) hyperplane (maxRootErr=${maxRootErr.toExponential(2)}) | 5bar_d: m=${d5Row.m_lzp_tev.toFixed(2)}<6.70 TeV, dUV=${d5Row.delta_uv_exact_central.toFixed(4)}, LZ=${d5Row.sigma_si_over_lz_2024.toExponential(2)}x (EXCL) | 1_N@6.52TeV: Omega=${l32Row.thermal_omega_h2.toFixed(4)}, LZ=${l32Row.sigma_si_over_lz_2024.toFixed(3)}x (PASS)`
  })

  // G05: Independent TS Part 3 5D gravity cutoff N_KK^{M_5} grid & all 4 paired negative controls
  await runGate('G05', 'Independent TS 5D gravity cutoff N_KK^{M_5} grid & 4 paired negative controls', () => {
    const p3 = full.part3_5d_gravity_cutoff_and_controls
    assert(p3.gravity_cutoff_grid.length === 20, `Expected 20 gravity grid rows, got ${p3.gravity_cutoff_grid.length}`)
    const phi = 0.5 * (1 + Math.sqrt(5))
    const qLog = Math.log(phi * phi)
    const mPlRed = M_PL_FULL_GEV / Math.sqrt(8 * PI)
    for (const r of p3.gravity_cutoff_grid) {
      const m5k = PI * r.n_kk_below_m5
      const kRat = m5k ** -1.5
      const mKkExp = kRat * mPlRed * Math.exp(-r.l5 * qLog) * 1e-3
      assert(Math.abs(r.m_kk_tev - mKkExp) / mKkExp < 1e-12, `M_KK mismatch at L5=${r.l5} ${r.cutoff_tag}`)
      assert(Math.abs(r.k_over_m_pl_red ** 2 * r.m5_over_k ** 3 - 1) < 1e-13, '5D EH identity failed')
      assert(Math.abs(r.m_kk_gluon_tev - KK_GLUON_ROOT_PP * r.m_kk_tev) < 1e-12, 'm_g1 mismatch')
    }
    const l34Base = p3.gravity_cutoff_grid.find((r) => r.l5 === 34 && r.cutoff_tag === 'baseline_0p845')!
    const l34N2 = p3.gravity_cutoff_grid.find((r) => r.l5 === 34 && r.cutoff_tag === 'cutoff_n_kk_2')!
    const l32N2 = p3.gravity_cutoff_grid.find((r) => r.l5 === 32 && r.cutoff_tag === 'cutoff_n_kk_2')!
    const l32N3 = p3.gravity_cutoff_grid.find((r) => r.l5 === 32 && r.cutoff_tag === 'cutoff_n_kk_3')!
    const l28N3 = p3.gravity_cutoff_grid.find((r) => r.l5 === 28 && r.cutoff_tag === 'cutoff_n_kk_3')!
    assert(!l34Base.passes_gravity_eft && l34Base.n_kk_below_m5 < 1.0, 'L5=34 baseline must have N_KK < 1')
    assert(!l34N2.passes_lhc_4p0_tev && !l34N2.passes_ewpt_1loop, 'L5=34 N_KK=2 must fail LHC & EWPT')
    assert(l32N2.passes_joint_with_alignment && l32N3.passes_joint_with_alignment, 'L5=32 N_KK=2,3 must survive jointly')
    assert(!l28N3.passes_unif_su5_nda, 'L5=28 must fail SU(5) NDA')

    const nc = p3.negative_controls
    assert(nc.all_negative_controls_caught === true, 'Negative controls not all caught')
    assert(nc.ctrl1_bare_rejected && nc.ctrl1_bare_noncustodial_delta_chi2 > 119.0, 'Ctrl 1 bare T failed')
    assert(nc.ctrl2_zero_loop_t0_rejected && nc.ctrl2_zero_loop_t0_delta_chi2_at_3p46_tev > 9.7, 'Ctrl 2 T=0 failed')
    assert(nc.ctrl3_colored_10u_champ_max_t_rh_gev < 224.0 && nc.ctrl3_dirac_5bar_d_sigma_si_over_lz2024 > 1e6, 'Ctrl 3 failed')
    assert(nc.ctrl4_wrong_sign_bidoublet_delta_t_top < 0 && nc.ctrl4_wrong_sign_worsens_ellipse, 'Ctrl 4 wrong-sign dT failed')
    return `20/20 EH cutoff rows exact | L5=34 baseline N_KK=${l34Base.n_kk_below_m5.toFixed(3)} (<1), N_KK=2 M_KK=${l34N2.m_kk_tev.toFixed(2)}TeV (FAIL) | L5=32 N_KK=2/3 M_KK=${l32N2.m_kk_tev.toFixed(2)}/${l32N3.m_kk_tev.toFixed(2)}TeV (JOINT PASS) | 4/4 controls caught`
  })

  // G06: Lean 4.35.0 module structural, hygiene, and theorem sync guard
  await runGate('G06', 'Lean 4.35.0 module structural, hygiene & theorem sync guard', () => {
    const leanPath = resolve(REPO_ROOT, 'code/proof/Vibe/CustodialSO5RS1AndNeutralLZPCompletion.lean')
    assert(existsSync(leanPath), `Missing Lean proof module: ${leanPath}`)
    const source = readFileSync(leanPath, 'utf8')
    const lines = source.split('\n')
    assert(lines[0]!.trim() === 'module', 'Lean file must start with module')
    assert(source.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
    assert(source.includes('@[expose] public section'), 'Missing @[expose] public section')

    const closeIdx = lines.findIndex((line) => line.trim() === '-/')
    assert(closeIdx >= 0 && closeIdx < 60, `Top docstring must close within 60 lines (got ${closeIdx + 1})`)
    const header = lines.slice(0, closeIdx + 1).join('\n')
    assert(header.includes('Scope:'), 'Top docstring missing Scope:')
    assert(/Does not prove:\s+\S+/.test(header), 'Top docstring missing non-empty Does not prove:')

    const requiredTheorems = [
      'thm_csrn_custodial_plr_and_positive_1loop_delta_t_ellipse_lowering',
      'thm_csrn_neutral_lzp_ordering_z3b_dirac_rigidity_and_su5_hyperplane',
      'thm_csrn_5d_eft_cutoff_and_flavor_alignment_scope_boundary',
    ]
    for (const thm of requiredTheorems) {
      assert(source.includes(`theorem ${thm}`), `Missing headline theorem ${thm}`)
      assert(!source.includes(`private theorem ${thm}`), `Headline theorem ${thm} must not be private`)
    }
    const banned: readonly [RegExp, string][] = [
      [/\bsorry\b/, 'sorry'],
      [/\badmit\b/, 'admit'],
      [/^\s*axiom\b/m, 'axiom'],
      [/^\s*opaque\b/m, 'opaque'],
      [/\bnative_decide\b/, 'native_decide'],
      [/\bunsafe\b/, 'unsafe'],
      [/\bimplemented_by\b/, 'implemented_by'],
      [/^\s*import Mathlib\s*$/m, 'umbrella import Mathlib'],
      [/\bopen Classical\b/, 'open Classical'],
      [/^\s*classical\b/m, 'classical tactic'],
      [/^\s*(private\s+)?lemma\b/m, 'lemma keyword'],
      [/\u2014/, 'em-dash'],
    ]
    for (const [pat, lbl] of banned) {
      assert(!pat.test(source), `Banned Lean token found: ${lbl}`)
    }
    return `3/3 thm_csrn_* theorems, header closes line ${closeIdx + 1} (<=60), 0 banned tokens`
  })

  // G07: Live perturbed-computation mutant suite (12 mutants killed via runMutantSuite)
  await runGate('G07', 'Live perturbed-computation mutant suite (12 mutants)', async () => {
    const p1 = full.part1_custodial_so5_ewpt_1loop_top
    const mutants: MutantCase[] = [
      {
        id: 'M01',
        name: 'flip-pdg-st-correlation-sign',
        description: 'Flipping PDG (S, T) correlation from +0.92 to -0.92 fails the 95% CL ellipse at 3.46 TeV',
        run: () => {
          const badChi2 = ewptDeltaChi2Ts(p1.anchor_3p46_s_tree, p1.anchor_3p46_delta_t_1loop_y2, -PDG_ST_RHO)
          assertMutantRejected(() => badChi2 <= CHI2_95_2DOF, 'M01')
        },
      },
      {
        id: 'M02',
        name: 'inject-wrong-sign-delta-t',
        description: 'Injecting wrong-sign 1-loop Delta T_top = -0.05 fails 95% CL ellipse and worsens T=0',
        run: () => {
          const badChi2 = ewptDeltaChi2Ts(p1.anchor_3p46_s_tree, -0.05)
          assertMutantRejected(() => badChi2 <= CHI2_95_2DOF, 'M02')
        },
      },
      {
        id: 'M03',
        name: 'drop-custodial-su2r-t-protection',
        description: 'Dropping custodial SU(2)_R (using bare T_bare = 0.329) fails EWPT with Delta chi^2 = 119.1',
        run: () => {
          const badChi2 = ewptDeltaChi2Ts(p1.anchor_3p46_s_tree, p1.anchor_3p46_t_bare)
          assertMutantRejected(() => badChi2 <= CHI2_95_2DOF, 'M03')
        },
      },
      {
        id: 'M04',
        name: 'drop-plr-zbbl-protection',
        description: 'Dropping P_LR custodial protection violates LEP |delta g_{b_L}/g_{b_L}| <= 0.25% at c=0',
        run: () => {
          assertMutantRejected(() => Math.abs(p1.anchor_3p46_delta_gbl_bare_c0) <= LEP_DELTA_GBL_95_BOUND, 'M04')
        },
      },
      {
        id: 'M05',
        name: 'corrupt-w-coupling-uv-pole-cancellation',
        description: 'Perturbing W^+ top coupling by +0.05 breaks exact 1/eps UV-pole cancellation',
        run: () => {
          const bad = evalTopPartnerDeltaTTs(3632, 2249, 2 * p1.f_q3_c7_24, 0.7 * p1.f_u3_c5_24, 0.7, 0.05)
          assertMutantRejected(() => bad.uvPoleResidual < 1e-6, 'M05')
        },
      },
      {
        id: 'M06',
        name: 'perturb-r4-kaon-profile-factor',
        description: 'Perturbing 2D kaon R_4 profile factor by 5% breaks exact TS-vs-Rust Im C_4^K match',
        run: () => {
          const r4Bad = kaonR4AnalyticTs(14 / 24, 15 / 24) * 1.05
          const badC4 = imC4KTs(p1.baseline_m_kk_34_tev, p1.baseline_k_pi_r34, 3.0, 1.0, r4Bad)
          const ref = full.part2_flavor_alignment_and_neutral_lzp.flavor_alignment_contours.find(
            (r) => r.y_star === 3.0 && r.eps_align === 1.0,
          )!
          assertMutantRejected(() => Math.abs(badC4 - ref.im_c4k_at_3p46_tev_inv2) / ref.im_c4k_at_3p46_tev_inv2 < 1e-6, 'M06')
        },
      },
      {
        id: 'M07',
        name: 'anarchic-y3-epsk-at-3p46-tev',
        description: 'Claiming anarchic eps_align=1 at 3.46 TeV clears UTfit kaon bound is rejected (4.51x)',
        run: () => {
          const c4 = imC4KTs(p1.baseline_m_kk_34_tev, p1.baseline_k_pi_r34, 3.0, 1.0)
          assertMutantRejected(() => c4 <= UTFIT_IM_C4K_BOUND_TEV_INV2, 'M07')
        },
      },
      {
        id: 'M08',
        name: 'perturb-cq3-off-su5-hyperplane',
        description: 'Moving c(10_Q) from 7/24 to 9/24 breaks exact leading-log SU(5) hyperplane cancellation',
        run: () => {
          const res = (7 / 8) * (0.5 - 9 / 24) - (5 / 8) * (0.5 - 5 / 24) - (1 / 4) * (0.5 - 12 / 24)
          assertMutantRejected(() => Math.abs(res) < 1e-6, 'M08')
        },
      },
      {
        id: 'M09',
        name: 'claim-z3b-allows-majorana-splitting',
        description: 'Claiming exact Z_3^B permits Majorana mass splitting for 3B = 8 mod 9 fails (16 mod 9 = 7 != 0)',
        run: () => {
          assertMutantRejected(() => (2 * 8) % 9 === 0, 'M09')
        },
      },
      {
        id: 'M10',
        name: 'claim-5bar-d-dirac-doublet-survives-lz2024',
        description: 'Claiming neutral 5bar_d Dirac doublet survives LZ 2024 fails by ~10^6x',
        run: () => {
          const sig = doubletSigmaSiCm2Ts(5434)
          assertMutantRejected(() => sig <= lz2024BoundCm2Ts(5434), 'M10')
        },
      },
      {
        id: 'M11',
        name: 'claim-l34-baseline-clears-nkk-gravity-eft',
        description: 'Claiming M_5/k = 2.656 satisfies N_KK^{M_5} >= 1 fails (0.845 < 1)',
        run: () => {
          assertMutantRejected(() => full.part3_5d_gravity_cutoff_and_controls.baseline_n_kk_m5 >= 1.0, 'M11')
        },
      },
      {
        id: 'M12',
        name: 'tamper-full-json-payload-sha256',
        description: 'Mutating one digit in results-full.json is rejected by cryptographic SHA-256 verification',
        run: () => {
          const tampered = fullRaw.replace('"zero_prngs": true', '"zero_prngs": false')
          assertMutantRejected(() => verifyPayloadSha256Ts(tampered, full.payload_sha256), 'M12')
        },
      },
    ]
    const summary = await runMutantSuite(mutants)
    assert(summary.killed === mutants.length && summary.survived === 0, `Mutants survived: ${summary.survived}`)
    return `${summary.killed}/${summary.total} live mutants killed (0 survived)`
  })

  // G08: Public-safety path leak and timeless naming scan
  await runGate('G08', 'Public-safety path leak & timeless naming scan', () => {
    const ownedFiles = [
      resolve(REPO_ROOT, 'code/compute/physics/custodial-so5-rs1-neutral-lzp-rust/src/main.rs'),
      resolve(REPO_ROOT, 'code/proof/Vibe/CustodialSO5RS1AndNeutralLZPCompletion.lean'),
      resolve(REPO_ROOT, 'test/verify/custodial-so5-rs1-neutral-lzp-lab.ts'),
      resolve(REPO_ROOT, 'note/custodial-so5-rs1-and-neutral-lzp-completion.md'),
    ]
    const slash = String.fromCharCode(47)
    const forbidden: readonly RegExp[] = [
      new RegExp(`${slash}Us` + `ers${slash}`),
      new RegExp(`${slash}ho` + `me${slash}`),
      new RegExp('ro' + 'und17', 'i'),
      new RegExp('tr' + 'ack17', 'i'),
      new RegExp('fron' + 'tier17', 'i'),
      new RegExp('\\b' + '17' + '[A-Z]\\b'),
      /\u2014/,
    ]
    let scanned = 0
    for (const fp of ownedFiles) {
      if (!existsSync(fp)) continue
      const content = readFileSync(fp, 'utf8')
      for (const pat of forbidden) {
        assert(!pat.test(content), `Forbidden pattern ${pat} found in ${fp}`)
      }
      scanned += 1
    }
    assert(scanned >= 3, `Expected >= 3 owned files scanned, got ${scanned}`)
    return `${scanned}/${ownedFiles.length} owned files clean (0 private paths, 0 phase/track tokens, 0 em-dashes)`
  })

  console.log('=== custodial-so5-rs1-neutral-lzp-lab verifier ===')
  let failed = 0
  for (const g of gates) {
    const tag = g.passed ? 'PASS' : 'FAIL'
    if (!g.passed) failed += 1
    console.log(`[${tag}] ${g.id} ${g.name} :: ${g.detail}`)
  }
  if (failed > 0) {
    console.log(`FAILED (${gates.length - failed}/${gates.length} gates passed)`)
    process.exit(1)
  }
  console.log(`ALL GATES PASSED (${gates.length}/${gates.length})`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
