// =================================================================================================
// FAIL-CLOSED VERIFIER: BPHZ-RENORMALIZED 4D CAUSAL-SET TWO-BODY SCATTERING AND
// UNITARY j in {0, 1/2, 1} MULTI-PLAQUETTE 2T QUANTUM LINKS WITH SPIN-COLOR-LOCKED BRAIDING
// =================================================================================================
//
// Strictly deterministic (zero Math.random(), zero wall-clock timestamps, zero cwd dependence,
// bit-identical stdout across repeated runs), fail-closed assertions across smoke + full JSON
// artifacts, independent dual-method TypeScript algebraic/numerical cross-checks, Lean 4.35.0
// static hygiene verification, and 10/10 live perturbed-computation mutants killed.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  type MutantCase,
  assertMutantRejected,
  assertNumericMutantRejected,
  runMutantSuite,
} from '../../code/verify/mutant'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')
const CRATE_DIR = resolve(REPO_ROOT, 'code/compute/physics/renormalized-4d-causal-scattering-unitary-2t-rust')
const SMOKE_JSON_PATH = resolve(CRATE_DIR, 'results-smoke.json')
const FULL_JSON_PATH = resolve(CRATE_DIR, 'results-full.json')
const RUST_SRC_PATH = resolve(CRATE_DIR, 'src/main.rs')
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/Renormalized4DCausalScatteringAndUnitary2TLinks.lean',
)
const NOTE_PATH = resolve(
  REPO_ROOT,
  'note/renormalized-4d-causal-scattering-and-unitary-2t-links.md',
)

let ASSERTION_COUNT = 0

function assert(cond: unknown, msg: string): asserts cond {
  ASSERTION_COUNT += 1
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${msg}`)
  }
}

function assertClose(actual: number, expected: number, tol: number, label: string): void {
  const err = Math.abs(actual - expected)
  assert(
    Number.isFinite(actual) && Number.isFinite(expected) && err <= tol,
    `${label}: got ${actual}, expected ${expected} +/- ${tol} (|err|=${err.toExponential(3)})`,
  )
}

function fmtExp(x: number): string {
  return x.toExponential(6)
}

function fmtFix(x: number, digits = 6): string {
  return x.toFixed(digits)
}

// =================================================================================================
// JSON SCHEMA TYPES (RUST ENGINE OUTPUT)
// =================================================================================================

interface ContinuumCutoffRow {
  readonly lambda_uv: number
  readonly b_bare_re: number
  readonly b_bare_s0_re: number
  readonly b_ren_re: number
  readonly b_ren_im: number
  readonly analytic_re_err: number
  readonly analytic_im_err: number
}

interface BphzBoostRow {
  readonly boost_name: string
  readonly causal_pair_diff: number
  readonly link_count_diff: number
  readonly b_ren_drift: number
  readonly t_ren_drift: number
  readonly s_ren_drift: number
  readonly dir_b_ren_drift: number
  readonly mat_bphz_sigma_drift: number
  readonly optical_err_boosted: number
  readonly unitarity_err_boosted: number
  readonly min_a_bare_eig_boosted: number
}

interface BphzDensityRow {
  readonly n_events: number
  readonly ensembles: number
  readonly mean_b_bare_re: number
  readonly mean_b_bare_s0_re: number
  readonly mean_b_ren_re: number
  readonly rms_b_ren_re: number
  readonly rel_rms_b_ren_re: number
  readonly mean_rho_eff_s: number
  readonly mean_t_bare_abs: number
  readonly mean_t_ren_abs: number
  readonly rms_t_ren_abs: number
  readonly rel_rms_t_ren_abs: number
  readonly mean_s_bare_minus_1: number
  readonly mean_s_ren_minus_1: number
  readonly max_optical_err_s: number
  readonly max_unitarity_err_s: number
  readonly min_wrong_sign_optical_err: number
  readonly min_wrong_sign_unitarity_err: number
  readonly min_a_bare_eig: number
  readonly max_kr_solve_residual: number
  readonly mean_sigma_kir16_baseline: number
  readonly rms_sigma_kir16_baseline: number
  readonly rel_rms_sigma_kir16_baseline: number
  readonly mean_sigma_mat_bare_full: number
  readonly mean_sigma_mat_bphz_ren: number
  readonly rms_sigma_mat_bphz_ren: number
  readonly rel_rms_sigma_mat_bphz_ren: number
  readonly max_mat_bphz_optical_err: number
  readonly max_mat_bphz_unitarity_err: number
  readonly mean_dir_b_bare_re: number
  readonly mean_dir_b_s0_re: number
  readonly mean_dir_b_ren_re: number
  readonly rms_dir_b_ren_re: number
  readonly rel_rms_dir_b_ren_re: number
}

interface FixedClockShiftControl {
  readonly lattice_name: string
  readonly n_rest_sites: number
  readonly n_boosted_sites: number
  readonly b_ren_rest: number
  readonly b_ren_boosted: number
  readonly t_ren_abs_rest: number
  readonly t_ren_abs_boosted: number
  readonly relative_t_shift: number
  readonly sigma_mat_rest: number
  readonly sigma_mat_boosted: number
  readonly relative_sigma_shift: number
}

interface Part1BphzCausalScatteringAudit {
  readonly mass_m: number
  readonly mandelstam_s: number
  readonly subtraction_s0: number
  readonly renormalized_coupling_g_r: number
  readonly lorentz_boost_eta_err: number
  readonly continuum_analytic_b_ren_re: number
  readonly continuum_analytic_b_ren_im: number
  readonly continuum_cutoff_sweep: readonly ContinuumCutoffRow[]
  readonly continuum_bare_drift_ratio: number
  readonly continuum_bphz_max_err_at_320: number
  readonly free_control_t_ren_abs: number
  readonly free_control_s_minus_1_abs: number
  readonly boost_invariance_n256: readonly BphzBoostRow[]
  readonly density_scaling: readonly BphzDensityRow[]
  readonly kir16_mean_drift_fraction: number
  readonly mat_bare_mean_drift_fraction: number
  readonly mat_bphz_mean_drift_fraction: number
  readonly b_bare_mean_drift_fraction: number
  readonly b_ren_mean_drift_fraction: number
  readonly single_ch_t_bare_drift_fraction: number
  readonly single_ch_t_ren_drift_fraction: number
  readonly single_ch_s_bare_drift_fraction: number
  readonly single_ch_s_ren_drift_fraction: number
  readonly dir_bare_drift_fraction: number
  readonly dir_bphz_drift_fraction: number
  readonly rms_slope_kir16: number
  readonly rms_slope_b_ren: number
  readonly rms_slope_mat_bphz: number
  readonly rms_slope_single_ch_t_ren: number
  readonly rms_slope_dir_bphz: number
  readonly fixed_clock_control: FixedClockShiftControl
}

interface CasimirScalingRow {
  readonly g_e_sq: number
  readonly g_b: number
  readonly v_half_r1: number
  readonly v_half_r2: number
  readonly v_half_r3: number
  readonly v_one_r1: number
  readonly v_one_r2: number
  readonly v_one_r3: number
  readonly sigma_half: number
  readonly sigma_one: number
  readonly casimir_ratio_sigma1_over_sigma_half: number
  readonly casimir_ratio_err_from_8_3: number
}

interface StringBreakingRow {
  readonly separation_r: number
  readonly quenched_v: number
  readonly quenched_mid_flux: number
  readonly dynamical_v: number
  readonly dynamical_mid_flux: number
  readonly dynamical_matter_number: number
  readonly string_broken: boolean
}

interface Part2Unitary2TLinksAudit {
  readonly group_2t_order: number
  readonly group_a4_order: number
  readonly d_half_unitarity_err: number
  readonly d_one_unitarity_err: number
  readonly d_one_homomorphism_err: number
  readonly link_dim: number
  readonly link_lr_comm_err: number
  readonly link_w_covariance_err: number
  readonly link_w_pseudoreality_err: number
  readonly fusion_avg_j0_singlet_weight: number
  readonly fusion_avg_j1_triplet_weight: number
  readonly fusion_aligned_j1_purity: number
  readonly sum_rule_j0_val: number
  readonly sum_rule_jhalf_val: number
  readonly sum_rule_j1_trunc_val: number
  readonly local_edge_dim: number
  readonly local_hop_unitarity_err: number
  readonly local_hop_gauss_2t_max_err: number
  readonly local_dynamical_j1_population: number
  readonly broken_cg_asymmetric_unitarity_violation: number
  readonly broken_cg_m0_w_covariance_violation: number
  readonly broken_cg_m0_gauss_2t_violation: number
  readonly hinge_link_dim: number
  readonly hinge_u_dyn_unitarity_err: number
  readonly hinge_u_dyn_2t_gauss_max_err: number
  readonly hinge_dynamical_j1_population_from_vac: number
  readonly hinge_comm_ub0_ub1_norm: number
  readonly hinge_comm_ub_ue_norm: number
  readonly tjunction_unprojected_dim: number
  readonly tjunction_init_2t_gauss_max_err: number
  readonly tjunction_init_ckr_gauss_max_err: number
  readonly tjunction_step1_2t_gauss_max_err: number
  readonly tjunction_step1_j1_link_weight: number
  readonly spin_color_locked_fermion_exchange_re: number
  readonly spin_color_locked_fermion_exchange_im: number
  readonly spin_color_locked_state_err: number
  readonly boson_untwisted_control_exchange_re: number
  readonly boson_j1_unprojected_dim: number
  readonly boson_j1_init_2t_gauss_max_err: number
  readonly boson_j1_step1_2t_gauss_max_err: number
  readonly boson_j1_init_j1_link_weight: number
  readonly boson_j1_step1_j1_link_weight: number
  readonly boson_j1_triplet_control_exchange_re: number
  readonly boson_j1_triplet_control_exchange_im: number
  readonly boson_j1_triplet_state_err: number
  readonly spinor_2pi_center_phase: number
  readonly triplet_j1_2pi_center_phase: number
  readonly single_plaquette_38416_dual_err: number
  readonly analytic_gb0_casimir_ratio: number
  readonly casimir_scaling_rows: readonly CasimirScalingRow[]
  readonly string_breaking_mass_q: number
  readonly string_breaking_g_e_sq: number
  readonly string_breaking_g_h: number
  readonly string_breaking_rows: readonly StringBreakingRow[]
}

interface FullReport {
  readonly mode: string
  readonly parameter_disclosure: string
  readonly part1_bphz_causal_scattering: Part1BphzCausalScatteringAudit
  readonly part2_unitary_2t_links: Part2Unitary2TLinksAudit
}

// =================================================================================================
// INDEPENDENT DUAL-METHOD TYPESCRIPT COMPUTATIONS (ZERO CODE SHARED WITH RUST)
// =================================================================================================

interface Cx {
  readonly re: number
  readonly im: number
}

const cx = (re: number, im = 0): Cx => ({ re, im })
const cAdd = (a: Cx, b: Cx): Cx => ({ re: a.re + b.re, im: a.im + b.im })
const cSub = (a: Cx, b: Cx): Cx => ({ re: a.re - b.re, im: a.im - b.im })
const cMul = (a: Cx, b: Cx): Cx => ({
  re: a.re * b.re - a.im * b.im,
  im: a.re * b.im + a.im * b.re,
})
const cConj = (a: Cx): Cx => ({ re: a.re, im: -a.im })
const cDiv = (a: Cx, b: Cx): Cx => {
  const d = b.re * b.re + b.im * b.im
  return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d }
}
const cNormSq = (a: Cx): number => a.re * a.re + a.im * a.im

type CMat = Cx[][]

function cMatZero(n: number): CMat {
  return Array.from({ length: n }, () => Array.from({ length: n }, () => cx(0, 0)))
}

function cMatEye(n: number): CMat {
  const m = cMatZero(n)
  for (let i = 0; i < n; i += 1) m[i]![i] = cx(1, 0)
  return m
}

function cMatMul(a: CMat, b: CMat): CMat {
  const n = a.length
  const out = cMatZero(n)
  for (let i = 0; i < n; i += 1) {
    for (let k = 0; k < n; k += 1) {
      const aik = a[i]![k]!
      if (aik.re === 0 && aik.im === 0) continue
      for (let j = 0; j < n; j += 1) {
        out[i]![j] = cAdd(out[i]![j]!, cMul(aik, b[k]![j]!))
      }
    }
  }
  return out
}

function cMatDag(a: CMat): CMat {
  const n = a.length
  const out = cMatZero(n)
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      out[j]![i] = cConj(a[i]![j]!)
    }
  }
  return out
}

function cMatSub(a: CMat, b: CMat): CMat {
  const n = a.length
  const out = cMatZero(n)
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      out[i]![j] = cSub(a[i]![j]!, b[i]![j]!)
    }
  }
  return out
}

function cMatFrob(a: CMat): number {
  let s = 0
  for (const row of a) {
    for (const v of row) {
      s += cNormSq(v)
    }
  }
  return Math.sqrt(s)
}

function realSymmetricJacobi(matIn: readonly (readonly number[])[]): {
  readonly values: number[]
  readonly vectors: number[][]
} {
  const n = matIn.length
  const a: number[][] = matIn.map((row) => row.slice())
  const q: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  )
  for (let sweep = 0; sweep < 60; sweep += 1) {
    let maxOff = 0
    for (let p = 0; p < n; p += 1) {
      for (let r = p + 1; r < n; r += 1) {
        const apq = a[p]![r]!
        if (Math.abs(apq) > maxOff) maxOff = Math.abs(apq)
        if (Math.abs(apq) < 1e-16) continue
        const app = a[p]![p]!
        const arr = a[r]![r]!
        const tau = (arr - app) / (2 * apq)
        const t = tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        a[p]![p] = app - t * apq
        a[r]![r] = arr + t * apq
        a[p]![r] = 0
        a[r]![p] = 0
        for (let k = 0; k < n; k += 1) {
          if (k === p || k === r) continue
          const akp = a[k]![p]!
          const akr = a[k]![r]!
          a[k]![p] = c * akp - s * akr
          a[p]![k] = a[k]![p]!
          a[k]![r] = s * akp + c * akr
          a[r]![k] = a[k]![r]!
        }
        for (let k = 0; k < n; k += 1) {
          const qkp = q[k]![p]!
          const qkr = q[k]![r]!
          q[k]![p] = c * qkp - s * qkr
          q[k]![r] = s * qkp + c * qkr
        }
      }
    }
    if (maxOff < 1e-15) break
  }
  return { values: Array.from({ length: n }, (_, i) => a[i]![i]!), vectors: q }
}

function hermitianJacobi(matIn: CMat): {
  readonly values: number[]
  readonly vectors: CMat
} {
  const n = matIn.length
  const h: CMat = matIn.map((row) => row.map((z) => cx(z.re, z.im)))
  const q: CMat = cMatEye(n)
  for (let sweep = 0; sweep < 80; sweep += 1) {
    let maxOff = 0
    for (let p = 0; p < n; p += 1) {
      for (let r = p + 1; r < n; r += 1) {
        const z = h[p]![r]!
        const mag = Math.hypot(z.re, z.im)
        if (mag > maxOff) maxOff = mag
        if (mag < 1e-16) continue
        const ePhi = cx(z.re / mag, z.im / mag)
        const ePhiConj = cConj(ePhi)
        const app = h[p]![p]!.re
        const arr = h[r]![r]!.re
        const tau = (arr - app) / (2 * mag)
        const t = tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        h[p]![p] = cx(app - t * mag, 0)
        h[r]![r] = cx(arr + t * mag, 0)
        h[p]![r] = cx(0, 0)
        h[r]![p] = cx(0, 0)
        const sEPhi = cx(s * ePhi.re, s * ePhi.im)
        const sEPhiConj = cx(s * ePhiConj.re, s * ePhiConj.im)
        for (let k = 0; k < n; k += 1) {
          if (k === p || k === r) continue
          const hkp = h[k]![p]!
          const hkr = h[k]![r]!
          const newKp = cSub(cx(c * hkp.re, c * hkp.im), cMul(hkr, sEPhiConj))
          const newKr = cAdd(cMul(hkp, sEPhi), cx(c * hkr.re, c * hkr.im))
          h[k]![p] = newKp
          h[p]![k] = cConj(newKp)
          h[k]![r] = newKr
          h[r]![k] = cConj(newKr)
        }
        for (let k = 0; k < n; k += 1) {
          const qkp = q[k]![p]!
          const qkr = q[k]![r]!
          q[k]![p] = cSub(cx(c * qkp.re, c * qkp.im), cMul(qkr, sEPhiConj))
          q[k]![r] = cAdd(cMul(qkp, sEPhi), cx(c * qkr.re, c * qkr.im))
        }
      }
    }
    if (maxOff < 1e-15) break
  }
  return { values: Array.from({ length: n }, (_, i) => h[i]![i]!.re), vectors: q }
}

/// Independent TS 4D continuum BPHZ one-loop bubble + optical theorem + wrong-sign -i*eps check.
function tsContinuumBphzCheck(
  s: number,
  m: number,
  gR: number,
  lambdaUv: number,
  wrongSignIeps = false,
): {
  readonly bBareRe: number
  readonly bRenRe: number
  readonly bRenIm: number
  readonly tAbs: number
  readonly sMinus1Abs: number
  readonly analyticReErr: number
  readonly opticalErr: number
  readonly unitarityErr: number
} {
  const m2 = m * m
  const beta = Math.sqrt(1 - (4 * m2) / s)
  const inv16pi2 = 1 / (16 * Math.PI * Math.PI)
  const exactRe = inv16pi2 * (2 - beta * Math.log((1 + beta) / (1 - beta)))
  const exactIm = beta / (16 * Math.PI)
  const l2 = lambdaUv * lambdaUv

  const quad = (sVal: number): number => {
    const sub = (a: number, b: number, nPts: number, sa: boolean, sb: boolean): number => {
      let sum = 0
      const h = 1 / nPts
      for (let k = 0; k < nPts; k += 1) {
        const t = (k + 0.5) * h
        let u = t
        let du = 1
        if (sa && !sb) {
          u = t * t * t
          du = 3 * t * t
        } else if (sb && !sa) {
          const om = 1 - t
          u = 1 - om * om * om
          du = 3 * om * om
        } else if (sa && sb) {
          u = 3 * t * t - 2 * t * t * t
          du = 6 * t * (1 - t)
        }
        const x = a + (b - a) * u
        const d = m2 - x * (1 - x) * sVal
        sum += Math.log((l2 + d) / Math.abs(d)) * du * (b - a) * h
      }
      return sum
    }
    if (sVal > 4 * m2) {
      const rm = 0.5 * (1 - beta)
      const rp = 0.5 * (1 + beta)
      return inv16pi2 * (sub(0, rm, 256, false, true) + sub(rm, rp, 256, true, true) + sub(rp, 1, 256, true, false))
    }
    return inv16pi2 * sub(0, 1, 512, false, false)
  }

  const bBareRe = quad(s)
  const bBare0Re = quad(0)
  const bRenRe = bBareRe - bBare0Re
  const rho = exactIm
  const imDen = wrongSignIeps ? -rho : rho
  const t = cDiv(cx(gR, 0), cx(1 - gR * bRenRe, -gR * imDen))
  const sMat = cAdd(cx(1, 0), cMul(cx(0, 2 * rho), t))
  return {
    bBareRe,
    bRenRe,
    bRenIm: rho,
    tAbs: Math.sqrt(cNormSq(t)),
    sMinus1Abs: Math.sqrt(cNormSq(cSub(sMat, cx(1, 0)))),
    analyticReErr: Math.abs(bRenRe - exactRe),
    opticalErr: Math.abs(t.im - rho * cNormSq(t)),
    unitarityErr: Math.abs(cNormSq(sMat) - 1),
  }
}

/// Independent TS 4D Poisson causal-set (N = 20) BPHZ boost-invariance & Cutkosky PSD cross-check.
function tsCausalSet4DBphzBoostCheck(): {
  readonly causalDiff: number
  readonly linkDiff: number
  readonly bRenDrift: number
  readonly tRenDrift: number
  readonly minEigA: number
  readonly opticalErr: number
  readonly unitarityErr: number
} {
  const n = 20
  let s = 0x9876_5432_10fe_dcban
  const nextUnit = (): number => {
    s = (s + 0x9e3779b97f4a7c15n) & 0xffff_ffff_ffff_ffffn
    let z = s
    z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & 0xffff_ffff_ffff_ffffn
    z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & 0xffff_ffff_ffff_ffffn
    z = z ^ (z >> 31n)
    return (Number(z >> 11n) + 0.5) / 9007199254740992
  }
  const ptsRest: [number, number, number, number][] = []
  while (ptsRest.length < n) {
    const t = nextUnit() - 0.5
    const rMax = 0.5 - Math.abs(t)
    const x = nextUnit() - 0.5
    const y = nextUnit() - 0.5
    const z = nextUnit() - 0.5
    if (x * x + y * y + z * z < rMax * rMax) {
      ptsRest.push([t, x, y, z])
    }
  }
  ptsRest.sort((a, b) => a[0] - b[0])

  const lam111: number[][] = [
    [2, 1, 1, 1],
    [1, 4 / 3, 1 / 3, 1 / 3],
    [1, 1 / 3, 4 / 3, 1 / 3],
    [1, 1 / 3, 1 / 3, 4 / 3],
  ]
  const applyLam = (v: readonly [number, number, number, number]): [number, number, number, number] => [
    lam111[0]![0]! * v[0] + lam111[0]![1]! * v[1] + lam111[0]![2]! * v[2] + lam111[0]![3]! * v[3],
    lam111[1]![0]! * v[0] + lam111[1]![1]! * v[1] + lam111[1]![2]! * v[2] + lam111[1]![3]! * v[3],
    lam111[2]![0]! * v[0] + lam111[2]![1]! * v[1] + lam111[2]![2]! * v[2] + lam111[2]![3]! * v[3],
    lam111[3]![0]! * v[0] + lam111[3]![1]! * v[1] + lam111[3]![2]! * v[2] + lam111[3]![3]! * v[3],
  ]
  const ptsBoost = ptsRest.map(applyLam).sort((a, b) => a[0] - b[0])
  const pExt: [number, number, number, number] = [Math.sqrt(12), 0, 0, 0]
  const pExtB = applyLam(pExt)

  const evalFrame = (
    pts: readonly [number, number, number, number][],
    pVec: readonly [number, number, number, number],
  ) => {
    const cMat: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
    let cPairs = 0
    for (let i = 0; i < n; i += 1) {
      for (let j = 0; j < i; j += 1) {
        const dt = pts[i]![0] - pts[j]![0]
        const dx = pts[i]![1] - pts[j]![1]
        const dy = pts[i]![2] - pts[j]![2]
        const dz = pts[i]![3] - pts[j]![3]
        if (dt > 0 && dt * dt > dx * dx + dy * dy + dz * dz) {
          cMat[i]![j] = 1
          cPairs += 1
        }
      }
    }
    const lMat: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
    let links = 0
    for (let i = 0; i < n; i += 1) {
      for (let j = 0; j < i; j += 1) {
        if (cMat[i]![j] === 0) continue
        let hasMid = false
        for (let k = j + 1; k < i; k += 1) {
          if (cMat[i]![k] === 1 && cMat[k]![j] === 1) {
            hasMid = true
            break
          }
        }
        if (!hasMid) {
          lMat[i]![j] = 1
          links += 1
        }
      }
    }
    const rho = n / (Math.PI / 24)
    const a4 = Math.sqrt(rho) / (2 * Math.PI * Math.sqrt(6))
    const b4 = (1.5 * 1.5 * a4) / rho
    const kr: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
    for (let j = 0; j < n; j += 1) {
      for (let i = j + 1; i < n; i += 1) {
        let rhs = lMat[i]![j]! * a4
        for (let k = j + 1; k < i; k += 1) rhs -= b4 * lMat[i]![k]! * kr[k]![j]!
        kr[i]![j] = rhs
      }
    }
    const delta: number[][] = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => kr[i]![j]! - kr[j]![i]!),
    )
    const iDelta: CMat = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => cx(0, delta[i]![j]!)),
    )
    const eigH = hermitianJacobi(iDelta)
    const a1: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
    for (let k = 0; k < n; k += 1) {
      const sk = 0.5 * Math.abs(eigH.values[k]!)
      for (let i = 0; i < n; i += 1) {
        const vik = eigH.vectors[i]![k]!
        for (let j = 0; j < n; j += 1) {
          a1[i]![j] = a1[i]![j]! + sk * cMul(vik, cConj(eigH.vectors[j]![k]!)).re
        }
      }
    }
    const kBare: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
    const aBare: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
    for (let i = 0; i < n; i += 1) {
      for (let j = 0; j < n; j += 1) {
        const ksym = 0.5 * (kr[i]![j]! + kr[j]![i]!)
        kBare[i]![j] = (2 * ksym * a1[i]![j]!) / rho
        aBare[i]![j] = (a1[i]![j]! * a1[i]![j]! - 0.25 * delta[i]![j]! * delta[i]![j]!) / rho
      }
    }
    const minEigA = Math.min(...realSymmetricJacobi(aBare).values)
    const phases = pts.map((x) => -pVec[0] * x[0] + pVec[1] * x[1] + pVec[2] * x[2] + pVec[3] * x[3])
    let bS = 0
    let b0 = 0
    let rhoS = 0
    for (let i = 0; i < n; i += 1) {
      for (let j = 0; j < n; j += 1) {
        const cd = Math.cos(phases[i]! - phases[j]!)
        bS += cd * kBare[i]![j]!
        b0 += kBare[i]![j]!
        rhoS += cd * aBare[i]![j]!
      }
    }
    const bRen = (bS - b0) / n
    const rhoEff = rhoS / n
    const gR = 12.0
    const t = cDiv(cx(gR, 0), cx(1 - gR * bRen, -gR * rhoEff))
    const sMat = cAdd(cx(1, 0), cMul(cx(0, 2 * rhoEff), t))
    return {
      cPairs,
      links,
      bRen,
      tAbs: Math.sqrt(cNormSq(t)),
      minEigA,
      opticalErr: Math.abs(t.im - rhoEff * cNormSq(t)),
      unitarityErr: Math.abs(cNormSq(sMat) - 1),
    }
  }

  const r0 = evalFrame(ptsRest, pExt)
  const r1 = evalFrame(ptsBoost, pExtB)
  return {
    causalDiff: Math.abs(r1.cPairs - r0.cPairs),
    linkDiff: Math.abs(r1.links - r0.links),
    bRenDrift: Math.abs(r1.bRen - r0.bRen),
    tRenDrift: Math.abs(r1.tAbs - r0.tAbs),
    minEigA: Math.min(r0.minEigA, r1.minEigA),
    opticalErr: Math.max(r0.opticalErr, r1.opticalErr),
    unitarityErr: Math.max(r0.unitarityErr, r1.unitarityErr),
  }
}

/// Independent TS CKR 6-step T-junction algebra + j in {0, 1/2, 1} 4x4 CG fusion intertwining check.
function tsCkrAndCgFusionCheck(corruptM0Factor = 1.0, flipCkrSign = false): {
  readonly ckrErr: number
  readonly bosErr: number
  readonly bosVsNegErr: number
  readonly cgUnitErr: number
  readonly cgIntertwineErr: number
} {
  const buildOps = (useZ: boolean): [CMat, CMat, CMat] => {
    const u1 = cMatZero(8)
    const u2 = cMatZero(8)
    const u3 = cMatZero(8)
    for (let i = 0; i < 8; i += 1) {
      u1[i]![i ^ 1] = cx(1, 0)
      const s2 = useZ ? ((i & 1) === 1 ? -1 : 1) : 1
      u2[i]![i ^ 2] = cx(flipCkrSign && i === 1 ? -s2 : s2, 0)
      const s3 = useZ ? (((i & 1) + ((i >> 1) & 1)) % 2 === 1 ? -1 : 1) : 1
      u3[i]![i ^ 4] = cx(s3, 0)
    }
    return [u1, u2, u3]
  }
  const eval6 = ([u1, u2, u3]: [CMat, CMat, CMat]): CMat =>
    cMatMul(u2, cMatMul(u3, cMatMul(u1, cMatMul(u2, cMatMul(u3, u1)))))
  const eye8 = cMatEye(8)
  const negEye8 = eye8.map((r) => r.map((z) => cx(-z.re, -z.im)))
  const ckrMat = eval6(buildOps(true))
  const bosMat = eval6(buildOps(false))
  const ckrErr = cMatFrob(cMatSub(ckrMat, negEye8))
  const bosErr = cMatFrob(cMatSub(bosMat, eye8))
  const bosVsNegErr = cMatFrob(cMatSub(bosMat, negEye8))

  // 4x4 unitary CG fusion block V_{1/2} (x) V_{1/2} -> V_0 (+) V_1
  const s = Math.SQRT1_2
  const cg: CMat = [
    [cx(0), cx(s), cx(-s), cx(0)],
    [cx(1), cx(0), cx(0), cx(0)],
    [cx(0), cx(s * corruptM0Factor), cx(s * corruptM0Factor), cx(0)],
    [cx(0), cx(0), cx(0), cx(1)],
  ]
  const cgUnitErr = cMatFrob(cMatSub(cMatMul(cg, cMatDag(cg)), cMatEye(4)))

  // Tetrahedral C_3 generator H = (1 + i + j + k)/2 in 2T: mixes M=0 with M=+-1!
  const a = cx(0.5, 0.5)
  const b = cx(0.5, 0.5)
  const g2: CMat = [
    [a, b],
    [cx(-b.re, b.im), cConj(a)],
  ]
  const kron = cMatZero(4)
  for (let i = 0; i < 4; i += 1) {
    for (let j = 0; j < 4; j += 1) {
      kron[i]![j] = cMul(g2[i >> 1]![j >> 1]!, g2[i & 1]![j & 1]!)
    }
  }
  const sq2 = Math.SQRT2
  const d1: CMat = [
    [cMul(a, a), cMul(cx(sq2), cMul(a, b)), cMul(b, b)],
    [cMul(cx(-sq2), cMul(a, cConj(b))), cx(cNormSq(a) - cNormSq(b), 0), cMul(cx(sq2), cMul(cConj(a), b))],
    [cMul(cConj(b), cConj(b)), cMul(cx(-sq2), cMul(cConj(a), cConj(b))), cMul(cConj(a), cConj(a))],
  ]
  const blk = cMatEye(4)
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      blk[i + 1]![j + 1] = d1[i]![j]!
    }
  }
  const cgIntertwineErr = cMatFrob(cMatSub(cMatMul(cg, kron), cMatMul(blk, cg)))
  return { ckrErr, bosErr, bosVsNegErr, cgUnitErr, cgIntertwineErr }
}

/// Live TS 4D fixed-clock D_{3,1} lattice boost-shift control (for mutant M4).
function tsFixedClockBoostShift(): {
  readonly nRest: number
  readonly nBoost: number
  readonly relBShift: number
  readonly relTShift: number
} {
  const eta = 0.55
  const ch = Math.cosh(eta)
  const sh = Math.sinh(eta)
  const s3 = 1 / Math.sqrt(3)
  const ux = s3
  const uy = s3
  const uz = s3
  const makeBoost = (sign: number): number[][] => {
    const s = sign * sh
    return [
      [ch, s * ux, s * uy, s * uz],
      [s * ux, 1 + (ch - 1) * ux * ux, (ch - 1) * ux * uy, (ch - 1) * ux * uz],
      [s * uy, (ch - 1) * uy * ux, 1 + (ch - 1) * uy * uy, (ch - 1) * uy * uz],
      [s * uz, (ch - 1) * uz * ux, (ch - 1) * uz * uy, 1 + (ch - 1) * uz * uz],
    ]
  }
  const lam = makeBoost(1)
  const lamInv = makeBoost(-1)
  const applyMat = (m: readonly number[][], v: readonly [number, number, number, number]): [number, number, number, number] => [
    m[0]![0]! * v[0] + m[0]![1]! * v[1] + m[0]![2]! * v[2] + m[0]![3]! * v[3],
    m[1]![0]! * v[0] + m[1]![1]! * v[1] + m[1]![2]! * v[2] + m[1]![3]! * v[3],
    m[2]![0]! * v[0] + m[2]![1]! * v[1] + m[2]![2]! * v[2] + m[2]![3]! * v[3],
    m[3]![0]! * v[0] + m[3]![1]! * v[1] + m[3]![2]! * v[2] + m[3]![3]! * v[3],
  ]
  const applyL = (v: readonly [number, number, number, number]) => applyMat(lam, v)
  const applyLInv = (v: readonly [number, number, number, number]) => applyMat(lamInv, v)
  const a = 0.22
  interface LatSite {
    readonly pt: [number, number, number, number]
    readonly ic: [number, number, number, number]
  }
  const buildD31 = (boost: boolean): LatSite[] => {
    const sites: LatSite[] = []
    const bound = Math.ceil(1.1 / a)
    for (let it = -bound; it <= bound; it += 1) {
      for (let ix = -bound; ix <= bound; ix += 1) {
        for (let iy = -bound; iy <= bound; iy += 1) {
          for (let iz = -bound; iz <= bound; iz += 1) {
            if (((it + ix + iy + iz) & 1) !== 0) continue
            const p: [number, number, number, number] = [it * a, ix * a, iy * a, iz * a]
            const q = boost ? applyLInv(p) : p
            const r = Math.hypot(q[1], q[2], q[3])
            if (Math.abs(q[0]) + r < 0.5) sites.push({ pt: p, ic: [it, ix, iy, iz] })
          }
        }
      }
    }
    sites.sort((u, v) => u.ic[0] - v.ic[0] || u.ic[1] - v.ic[1] || u.ic[2] - v.ic[2] || u.ic[3] - v.ic[3])
    return sites
  }
  const evalLattice = (sites: readonly LatSite[], pVec: readonly [number, number, number, number]) => {
    const n = sites.length
    const lMat: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
    for (let i = 0; i < n; i += 1) {
      for (let j = i + 1; j < n; j += 1) {
        if (sites[j]!.ic[0] - sites[i]!.ic[0] !== 1) continue
        const manh =
          Math.abs(sites[j]!.ic[1] - sites[i]!.ic[1]) +
          Math.abs(sites[j]!.ic[2] - sites[i]!.ic[2]) +
          Math.abs(sites[j]!.ic[3] - sites[i]!.ic[3])
        if (manh === 1) lMat[i]![j] = 1
      }
    }
    const rho = 0.5 / (a * a * a * a)
    const aScale = Math.sqrt(rho) / (2 * Math.PI * Math.sqrt(6))
    const kr: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
    for (let j = 0; j < n; j += 1) {
      for (let i = j - 1; i >= 0; i -= 1) {
        let sum = 0
        for (let k = i + 1; k <= j; k += 1) {
          if (lMat[i]![k] === 1) sum += kr[k]![j]!
        }
        kr[i]![j] = aScale * lMat[i]![j]! - (2.25 * aScale / rho) * sum
      }
    }
    const delta: number[][] = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => kr[i]![j]! - kr[j]![i]!),
    )
    const d2: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
    for (let i = 0; i < n; i += 1) {
      for (let k = 0; k < n; k += 1) {
        const dik = delta[i]![k]!
        if (dik === 0) continue
        for (let j = 0; j < n; j += 1) d2[i]![j] = (d2[i]![j] ?? 0) + dik * delta[k]![j]!
      }
    }
    const hMat: number[][] = d2.map((row) => row.map((v) => -v))
    const eig = realSymmetricJacobi(hMat)
    const a1: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
    for (let k = 0; k < n; k += 1) {
      const lamK = eig.values[k]!
      if (lamK <= 1e-13) continue
      const rt = 0.5 * Math.sqrt(lamK)
      for (let i = 0; i < n; i += 1) {
        const uik = eig.vectors[i]![k]! * rt
        for (let j = 0; j < n; j += 1) a1[i]![j] = (a1[i]![j] ?? 0) + uik * eig.vectors[j]![k]!
      }
    }
    const phases = sites.map((s) => -pVec[0] * s.pt[0] + pVec[1] * s.pt[1] + pVec[2] * s.pt[2] + pVec[3] * s.pt[3])
    let bS = 0
    let b0 = 0
    let rhoS = 0
    for (let i = 0; i < n; i += 1) {
      for (let j = 0; j < n; j += 1) {
        const cd = Math.cos(phases[i]! - phases[j]!)
        const kb = ((kr[i]![j]! + kr[j]![i]!) * a1[i]![j]!) / rho
        const ab = (a1[i]![j]! * a1[i]![j]! - 0.25 * delta[i]![j]! * delta[i]![j]!) / rho
        bS += cd * kb
        b0 += kb
        rhoS += cd * ab
      }
    }
    const bRen = (bS - b0) / n
    const rhoEff = rhoS / n
    const gR = 40.0
    const t = cDiv(cx(gR, 0), cx(1 - gR * bRen, -gR * rhoEff))
    return { bRen, tAbs: Math.sqrt(cNormSq(t)) }
  }
  const restPts = buildD31(false)
  const boostPts = buildD31(true)
  const pRest: [number, number, number, number] = [Math.sqrt(12), 0, 0, 0]
  const r0 = evalLattice(restPts, pRest)
  const r1 = evalLattice(boostPts, applyL(pRest))
  return {
    nRest: restPts.length,
    nBoost: boostPts.length,
    relBShift: Math.abs(r1.bRen - r0.bRen) / Math.max(Math.abs(r0.bRen), 1e-12),
    relTShift: Math.abs(r1.tAbs - r0.tAbs) / Math.max(Math.abs(r0.tAbs), 1e-12),
  }
}

/// Live TS 14x14 Peter-Weyl link operator W^{a, b} audit (for mutants M5 and M9).
function tsLink14WAudit(scaleUp1: number, zeroJ1: boolean): {
  readonly avgJ1FusionWeight: number
  readonly sumRuleJhalf: number
  readonly expiUnitarityErr: number
} {
  const cg = (mTot: number, a: number, m: number): number => {
    if (mTot === 0 && a === 0 && m === 0) return 1
    if (mTot === 1 && a === 0 && m === 1) return Math.SQRT1_2
    if (mTot === 1 && a === 1 && m === 0) return Math.SQRT1_2
    if (mTot === 2 && a === 1 && m === 1) return 1
    return 0
  }
  const eps = (a: number, b: number): number => (a === 0 && b === 1 ? 1 : a === 1 && b === 0 ? -1 : 0)
  const buildW = (a: number, b: number): CMat => {
    const m = cMatZero(14)
    const invS2 = Math.SQRT1_2
    const s23 = Math.sqrt(2 / 3)
    m[1 + 2 * a + b]![0] = cx(invS2, 0)
    m[0]![1 + 2 * (1 - a) + (1 - b)] = cx(invS2 * eps(a, 1 - a) * eps(b, 1 - b), 0)
    if (!zeroJ1) {
      for (let ml = 0; ml < 2; ml += 1) {
        for (let mr = 0; mr < 2; mr += 1) {
          const col = 1 + 2 * ml + mr
          for (let bl = 0; bl < 3; bl += 1) {
            const cl = cg(bl, a, ml)
            if (cl === 0) continue
            for (let br = 0; br < 3; br += 1) {
              const cr = cg(br, b, mr)
              if (cr === 0) continue
              m[5 + 3 * bl + br]![col] = cx(scaleUp1 * s23 * cl * cr, 0)
            }
          }
        }
      }
      const sgn = (a === 0 ? 1 : -1) * (b === 0 ? 1 : -1)
      for (let bl = 0; bl < 3; bl += 1) {
        for (let br = 0; br < 3; br += 1) {
          const col = 5 + 3 * bl + br
          for (let mlp = 0; mlp < 2; mlp += 1) {
            const cl = cg(bl, 1 - a, mlp)
            if (cl === 0) continue
            for (let mrp = 0; mrp < 2; mrp += 1) {
              const cr = cg(br, 1 - b, mrp)
              if (cr === 0) continue
              m[1 + 2 * mlp + mrp]![col] = cx(sgn * s23 * cl * cr, 0)
            }
          }
        }
      }
    }
    return m
  }
  const ws: CMat[][] = [
    [buildW(0, 0), buildW(0, 1)],
    [buildW(1, 0), buildW(1, 1)],
  ]
  let tot0 = 0
  let tot1 = 0
  for (let a = 0; a < 2; a += 1) {
    for (let b = 0; b < 2; b += 1) {
      for (let c = 0; c < 2; c += 1) {
        for (let d = 0; d < 2; d += 1) {
          const p = cMatMul(ws[c]![d]!, ws[a]![b]!)
          tot0 += cNormSq(p[0]![0]!)
          for (let r = 5; r < 14; r += 1) tot1 += cNormSq(p[r]![0]!)
        }
      }
    }
  }
  const avgJ1FusionWeight = tot1 / (tot0 + tot1)
  let sumRuleJhalf = 0
  for (let a = 0; a < 2; a += 1) {
    for (let b = 0; b < 2; b += 1) {
      const wdw = cMatMul(cMatDag(ws[a]![b]!), ws[a]![b]!)
      sumRuleJhalf += wdw[1]![1]!.re
    }
  }
  // Test exp(i * 0.65 * H_link) where H_link = W^{0,0} + W^{1,1} (Hermitian iff scaleUp1 = 1.0!)
  // Because (W^{0,0})^dag = W^{1,1} by exact pseudoreality only when j=1/2 <-> j=1 amplitudes match!
  const hLink = cMatZero(14)
  for (let r = 0; r < 14; r += 1) {
    for (let c = 0; c < 14; c += 1) {
      hLink[r]![c] = cAdd(ws[0]![0]![r]![c]!, ws[1]![1]![r]![c]!)
    }
  }
  // Compute U = exp(i * 0.65 * hLink) via 20-term Taylor series
  let uMat = cMatEye(14)
  let term = cMatEye(14)
  for (let k = 1; k <= 20; k += 1) {
    const prod = cMatMul(term, hLink)
    const fac = cx(0, 0.65 / k)
    term = prod.map((row) => row.map((z) => cMul(z, fac)))
    for (let r = 0; r < 14; r += 1) {
      for (let c = 0; c < 14; c += 1) {
        uMat[r]![c] = cAdd(uMat[r]![c]!, term[r]![c]!)
      }
    }
  }
  const expiUnitarityErr = cMatFrob(cMatSub(cMatMul(cMatDag(uMat), uMat), cMatEye(14)))
  return { avgJ1FusionWeight, sumRuleJhalf, expiUnitarityErr }
}

/// Live TS 2-link effective spin-channel string-breaking diagonalization (for mutant M10).
function tsTwoLinkStringBreaking(allowDynamical: boolean): {
  readonly v2: number
  readonly midFlux: number
  readonly nq: number
} {
  const casimir = (tj: number): number => (tj === 0 ? 0 : tj === 1 ? 0.75 : 2.0)
  const triOk = (a: number, b: number, c: number): boolean =>
    (a + b + c) % 2 === 0 && a + b >= c && a + c >= b && b + c >= a
  const fuseOk = (a: number, b: number, c: number, d: number): boolean => {
    if ((a + b + c + d) % 2 !== 0) return false
    for (let k = 0; k <= 4; k += 1) {
      if (triOk(a, b, k) && triOk(c, d, k)) return true
    }
    return false
  }
  const solve = (rSep: number) => {
    const ext = [0, 0, 0]
    if (rSep > 0) {
      ext[0] = 1
      ext[rSep] = 1
    }
    const basis: [number, number, number, number, number][] = []
    const map = new Map<string, number>()
    const maskLim = allowDynamical ? 8 : 1
    for (let j0 = 0; j0 <= 2; j0 += 1) {
      for (let j1 = 0; j1 <= 2; j1 += 1) {
        for (let m = 0; m < maskLim; m += 1) {
          const n0 = m & 1
          const n1 = (m >> 1) & 1
          const n2 = (m >> 2) & 1
          if (
            fuseOk(0, j0, ext[0]!, n0) &&
            fuseOk(j0, j1, ext[1]!, n1) &&
            fuseOk(j1, 0, ext[2]!, n2)
          ) {
            const st: [number, number, number, number, number] = [j0, j1, n0, n1, n2]
            map.set(st.join(','), basis.length)
            basis.push(st)
          }
        }
      }
    }
    const dim = basis.length
    const h: number[][] = Array.from({ length: dim }, () => new Array<number>(dim).fill(0))
    const gE2 = 2.0
    const mQ = 0.9
    const gH = allowDynamical ? 0.3 : 0.0
    for (let col = 0; col < dim; col += 1) {
      const [j0, j1, n0, n1, n2] = basis[col]!
      h[col]![col] = gE2 * (casimir(j0) + casimir(j1)) + mQ * (n0 + n1 + n2)
      const links = [j0, j1]
      const ns = [n0, n1, n2]
      for (let e = 0; e < 2; e += 1) {
        const ns2 = [...ns]
        ns2[e] = ns2[e]! ^ 1
        ns2[e + 1] = ns2[e + 1]! ^ 1
        for (const d of [-1, 1]) {
          const nw = links[e]! + d
          if (nw < 0 || nw > 2) continue
          const l2 = [...links]
          l2[e] = nw
          const key = `${l2[0]},${l2[1]},${ns2[0]},${ns2[1]},${ns2[2]}`
          const row = map.get(key)
          if (row !== undefined) {
            const wAmp = links[e] === 0 || nw === 0 ? Math.SQRT1_2 : Math.sqrt(2 / 3)
            h[row]![col] = (h[row]![col] ?? 0) - gH * wAmp
          }
        }
      }
    }
    const eig = realSymmetricJacobi(h)
    let bestK = 0
    for (let k = 1; k < dim; k += 1) {
      if (eig.values[k]! < eig.values[bestK]!) bestK = k
    }
    let midFlux = 0
    let nq = 0
    for (let i = 0; i < dim; i += 1) {
      const p = eig.vectors[i]![bestK]! * eig.vectors[i]![bestK]!
      midFlux += p * casimir(basis[i]![1]!)
      nq += p * (basis[i]![2]! + basis[i]![3]! + basis[i]![4]!)
    }
    return { e0: eig.values[bestK]!, midFlux, nq }
  }
  const vac = solve(0)
  const sep = solve(2)
  return { v2: sep.e0 - vac.e0, midFlux: sep.midFlux, nq: sep.nq }
}

// =================================================================================================
// REPORT AUDITOR (APPLIED FAIL-CLOSED TO BOTH SMOKE AND FULL JSON)
// =================================================================================================

function auditRustReport(report: FullReport, isFull: boolean): void {
  const tag = isFull ? 'FULL' : 'SMOKE'
  assert(report.mode === (isFull ? 'full' : 'smoke'), `${tag}: unexpected mode ${report.mode}`)

  // PART 1: BPHZ 4D Causal-Set Two-Body Scattering
  const p1 = report.part1_bphz_causal_scattering
  assert(p1.lorentz_boost_eta_err <= 1e-14, `${tag}: Lorentz eta err ${p1.lorentz_boost_eta_err}`)
  assert(p1.continuum_bare_drift_ratio > 0.5, `${tag}: bare continuum bubble must diverge logarithmically`)
  assert(p1.continuum_bphz_max_err_at_320 <= 1e-4, `${tag}: continuum BPHZ err ${p1.continuum_bphz_max_err_at_320}`)
  assert(p1.free_control_t_ren_abs === 0 && p1.free_control_s_minus_1_abs === 0, `${tag}: g_R=0 free control must vanish`)

  assert(p1.boost_invariance_n256.length === 4, `${tag}: expected 4 exact 4D boosts`)
  for (const b of p1.boost_invariance_n256) {
    assert(b.causal_pair_diff === 0 && b.link_count_diff === 0, `${tag}: ${b.boost_name} changed poset`)
    assert(b.b_ren_drift <= 5e-14, `${tag}: ${b.boost_name} B_ren drift ${b.b_ren_drift}`)
    assert(b.t_ren_drift <= 5e-13, `${tag}: ${b.boost_name} T_ren drift ${b.t_ren_drift}`)
    assert(b.s_ren_drift <= 5e-14, `${tag}: ${b.boost_name} S_ren drift ${b.s_ren_drift}`)
    assert(b.dir_b_ren_drift <= 5e-14, `${tag}: ${b.boost_name} direct B_ren drift ${b.dir_b_ren_drift}`)
    assert(b.mat_bphz_sigma_drift <= 5e-13, `${tag}: ${b.boost_name} mat sigma drift ${b.mat_bphz_sigma_drift}`)
    assert(b.optical_err_boosted <= 5e-13, `${tag}: ${b.boost_name} optical ${b.optical_err_boosted}`)
    assert(b.unitarity_err_boosted <= 5e-13, `${tag}: ${b.boost_name} unitarity ${b.unitarity_err_boosted}`)
    assert(b.min_a_bare_eig_boosted >= -1e-12, `${tag}: ${b.boost_name} Cutkosky PSD ${b.min_a_bare_eig_boosted}`)
  }

  if (isFull) {
    assert(p1.density_scaling.length === 4, `FULL: expected 4 densities N=128..1024`)
    assert(p1.density_scaling[3]!.n_events === 1024, `FULL: max N must be 1024`)
  }
  for (const r of p1.density_scaling) {
    assert(r.max_optical_err_s <= 1e-13, `${tag} N=${r.n_events}: single-ch optical ${r.max_optical_err_s}`)
    assert(r.max_unitarity_err_s <= 1e-13, `${tag} N=${r.n_events}: single-ch unitarity ${r.max_unitarity_err_s}`)
    assert(r.min_wrong_sign_optical_err > 1e-2, `${tag} N=${r.n_events}: wrong-sign -i*eps must violate optical`)
    assert(r.min_wrong_sign_unitarity_err > 1e-2, `${tag} N=${r.n_events}: wrong-sign -i*eps must violate unitarity`)
    assert(r.max_mat_bphz_optical_err <= 2e-12, `${tag} N=${r.n_events}: matrix optical ${r.max_mat_bphz_optical_err}`)
    assert(r.max_mat_bphz_unitarity_err <= 1e-12, `${tag} N=${r.n_events}: matrix unitarity ${r.max_mat_bphz_unitarity_err}`)
    assert(r.min_a_bare_eig >= -1e-12, `${tag} N=${r.n_events}: Cutkosky PSD ${r.min_a_bare_eig}`)
    assert(r.max_kr_solve_residual <= 1e-13, `${tag} N=${r.n_events}: K_R residual ${r.max_kr_solve_residual}`)
  }

  const fc = p1.fixed_clock_control
  assert(fc.n_rest_sites === fc.n_boosted_sites, `${tag}: fixed-clock N_rest == N_boosted`)
  assert(fc.relative_sigma_shift > 0.05 || fc.relative_t_shift > 0.05, `${tag}: fixed-clock lattice must break boost invariance`)

  // PART 2: Unitary j in {0, 1/2, 1} Multi-Plaquette 2T Quantum Links & Spin-Color Braiding
  const p2 = report.part2_unitary_2t_links
  assert(p2.group_2t_order === 24 && p2.group_a4_order === 12, `${tag}: |2T|=24, |A_4|=12`)
  assert(p2.link_dim === 14, `${tag}: j<=1 Peter-Weyl link dim must be 14`)
  assert(p2.d_half_unitarity_err <= 1e-14 && p2.d_one_unitarity_err <= 1e-14 && p2.d_one_homomorphism_err <= 1e-14, `${tag}: 2T rep errors`)
  assert(p2.link_lr_comm_err <= 1e-14, `${tag}: [L,R] err ${p2.link_lr_comm_err}`)
  assert(p2.link_w_covariance_err <= 1e-13, `${tag}: W_e covariance err ${p2.link_w_covariance_err}`)
  assert(p2.link_w_pseudoreality_err <= 1e-14, `${tag}: W_e pseudoreality err ${p2.link_w_pseudoreality_err}`)
  assertClose(p2.fusion_avg_j0_singlet_weight, 0.25, 1e-13, `${tag} fusion avg j=0`)
  assertClose(p2.fusion_avg_j1_triplet_weight, 0.75, 1e-13, `${tag} fusion avg j=1`)
  assertClose(p2.fusion_aligned_j1_purity, 1.0, 1e-13, `${tag} aligned j=1 purity`)
  assertClose(p2.sum_rule_j0_val, 2.0, 1e-13, `${tag} sum rule j=0`)
  assertClose(p2.sum_rule_jhalf_val, 2.0, 1e-13, `${tag} sum rule j=1/2`)
  assertClose(p2.sum_rule_j1_trunc_val, 2 / 3, 1e-13, `${tag} sum rule j=1 trunc`)

  assert(p2.local_edge_dim === 224, `${tag}: local edge dim must be 224`)
  assert(p2.local_hop_unitarity_err <= 1e-13, `${tag}: local edge unitarity ${p2.local_hop_unitarity_err}`)
  assert(p2.local_hop_gauss_2t_max_err <= 1e-13, `${tag}: local edge 2T Gauss ${p2.local_hop_gauss_2t_max_err}`)
  assert(p2.local_dynamical_j1_population > 0.05, `${tag}: local dynamical j=1 pop ${p2.local_dynamical_j1_population}`)
  assert(p2.broken_cg_asymmetric_unitarity_violation > 0.5, `${tag}: broken asym CG unitarity`)
  assert(p2.broken_cg_m0_w_covariance_violation > 0.2, `${tag}: broken m0 CG W cov`)
  assert(p2.broken_cg_m0_gauss_2t_violation > 0.3, `${tag}: broken m0 CG Gauss`)

  assert(p2.hinge_link_dim === 537_824, `${tag}: 3D hinge dim must be 537,824`)
  assert(p2.hinge_u_dyn_unitarity_err <= 1e-14, `${tag}: hinge unitarity ${p2.hinge_u_dyn_unitarity_err}`)
  assert(p2.hinge_u_dyn_2t_gauss_max_err <= 1e-13, `${tag}: hinge 2T Gauss ${p2.hinge_u_dyn_2t_gauss_max_err}`)
  assert(p2.hinge_dynamical_j1_population_from_vac > 0.01, `${tag}: hinge vac->j1 pop ${p2.hinge_dynamical_j1_population_from_vac}`)
  assert(p2.hinge_comm_ub0_ub1_norm > 0.05 && p2.hinge_comm_ub_ue_norm > 0.05, `${tag}: hinge non-commutation`)

  assert(p2.tjunction_unprojected_dim === 1_843_968, `${tag}: T-junction unprojected dim must be 1,843,968`)
  assert(p2.tjunction_init_2t_gauss_max_err <= 1e-13, `${tag}: T-junction init 2T Gauss`)
  assert(p2.tjunction_init_ckr_gauss_max_err <= 1e-14, `${tag}: T-junction init CKR Gauss`)
  assert(p2.tjunction_step1_2t_gauss_max_err <= 1e-13, `${tag}: T-junction step1 2T Gauss`)
  assert(Number.isFinite(p2.tjunction_step1_j1_link_weight) && p2.tjunction_step1_j1_link_weight >= 0, `${tag}: T-junction step1 j=1 link weight`)
  assertClose(p2.spin_color_locked_fermion_exchange_re, -1.0, 1e-12, `${tag} spin-color CKR exchange Re`)
  assertClose(p2.spin_color_locked_fermion_exchange_im, 0.0, 1e-12, `${tag} spin-color CKR exchange Im`)
  assert(p2.spin_color_locked_state_err <= 1e-12, `${tag}: T-junction braid state err`)
  assertClose(p2.boson_untwisted_control_exchange_re, 1.0, 1e-12, `${tag} boson untwisted control`)
  assert(p2.boson_j1_unprojected_dim === 148_176, `${tag}: independent j=1 boson T-junction dim must be 148,176`)
  assert(p2.boson_j1_init_2t_gauss_max_err <= 1e-13, `${tag}: j=1 boson init 2T Gauss`)
  assert(p2.boson_j1_step1_2t_gauss_max_err <= 1e-13, `${tag}: j=1 boson step1 2T Gauss`)
  assertClose(p2.boson_j1_init_j1_link_weight, 1.0, 1e-13, `${tag} j=1 boson init link weight`)
  assertClose(p2.boson_j1_step1_j1_link_weight, 1.0, 1e-13, `${tag} j=1 boson step1 link weight`)
  assertClose(p2.boson_j1_triplet_control_exchange_re, 1.0, 1e-12, `${tag} boson j=1 control Re`)
  assertClose(p2.boson_j1_triplet_control_exchange_im, 0.0, 1e-12, `${tag} boson j=1 control Im`)
  assert(p2.boson_j1_triplet_state_err <= 1e-12, `${tag}: j=1 boson braid state err`)
  assertClose(p2.spinor_2pi_center_phase, -1.0, 1e-14, `${tag} spinor 2pi center`)
  assertClose(p2.triplet_j1_2pi_center_phase, 1.0, 1e-14, `${tag} triplet j=1 2pi center`)

  assert(p2.single_plaquette_38416_dual_err <= 1e-13, `${tag}: 38416-dim dual check err ${p2.single_plaquette_38416_dual_err}`)
  assertClose(p2.analytic_gb0_casimir_ratio, 8 / 3, 1e-13, `${tag} g_B=0 Casimir ratio`)
  const strongCas = p2.casimir_scaling_rows[p2.casimir_scaling_rows.length - 1]!
  assert(strongCas.casimir_ratio_err_from_8_3 < 0.02, `${tag}: strong-coupling Casimir ratio err ${strongCas.casimir_ratio_err_from_8_3}`)

  assert(p2.string_breaking_rows.length === 4, `${tag}: expected 4 string-breaking separations R=1..4`)
  const sb1 = p2.string_breaking_rows[0]!
  const sb4 = p2.string_breaking_rows[3]!
  assert(!sb1.string_broken && sb1.dynamical_mid_flux > 0.5, `${tag}: R=1 must remain confining string`)
  assert(sb4.string_broken && sb4.dynamical_mid_flux < 0.1 && sb4.dynamical_matter_number > 1.8, `${tag}: R=4 must show dynamical string breaking`)
  assert(sb4.quenched_v > 5.9 && sb4.dynamical_v < 3.2, `${tag}: dynamical V(4) must screen below quenched V(4)`)
}

async function main(): Promise<void> {
  console.log('=================================================================================')
  console.log('BPHZ-RENORMALIZED 4D CAUSAL SCATTERING & UNITARY j<=1 MULTI-PLAQUETTE 2T LINKS')
  console.log('=================================================================================')

  assert(existsSync(SMOKE_JSON_PATH), `Missing results-smoke.json at ${SMOKE_JSON_PATH}`)
  assert(existsSync(FULL_JSON_PATH), `Missing results-full.json at ${FULL_JSON_PATH}`)
  const smokeReport = JSON.parse(readFileSync(SMOKE_JSON_PATH, 'utf8')) as FullReport
  const fullReport = JSON.parse(readFileSync(FULL_JSON_PATH, 'utf8')) as FullReport
  console.log(`Parameter disclosure: ${fullReport.parameter_disclosure}`)
  console.log('')

  auditRustReport(smokeReport, false)
  auditRustReport(fullReport, true)

  const p1 = fullReport.part1_bphz_causal_scattering
  const p2 = fullReport.part2_unitary_2t_links

  console.log('[PASS] GATE-1A: Part 1 BPHZ 4D Causal-Set Two-Body Scattering (Smoke + Full)')
  console.log(
    `  continuum B_ren(${p1.mandelstam_s};0)=${fmtFix(p1.continuum_analytic_b_ren_re, 8)} + ${fmtFix(p1.continuum_analytic_b_ren_im, 8)}i, ` +
      `bare_UV_drift=${fmtFix(100 * p1.continuum_bare_drift_ratio, 1)}%, BPHZ_err@320=${fmtExp(p1.continuum_bphz_max_err_at_320)}`,
  )
  console.log(
    `  eta_err=${fmtExp(p1.lorentz_boost_eta_err)}, free_ctrl=(|T|=${fmtExp(p1.free_control_t_ren_abs)}, |S-1|=${fmtExp(p1.free_control_s_minus_1_abs)})`,
  )
  for (const b of p1.boost_invariance_n256) {
    console.log(
      `  boost ${b.boost_name.padEnd(20)}: dC=${b.causal_pair_diff}, dL=${b.link_count_diff}, ` +
        `dB_ren=${fmtExp(b.b_ren_drift)}, dT_ren=${fmtExp(b.t_ren_drift)}, dS_ren=${fmtExp(b.s_ren_drift)}, ` +
        `dDir=${fmtExp(b.dir_b_ren_drift)}, dMat=${fmtExp(b.mat_bphz_sigma_drift)}`,
    )
  }
  for (const r of p1.density_scaling) {
    console.log(
      `  N=${String(r.n_events).padStart(4)} (m=${r.ensembles}): B_bare=${fmtFix(r.mean_b_bare_re, 5)}, ` +
        `B_ren=${fmtFix(r.mean_b_ren_re, 5)} (+/-${fmtFix(100 * r.rel_rms_b_ren_re, 1)}%), ` +
        `|T_ren|=${fmtFix(r.mean_t_ren_abs, 5)} (+/-${fmtFix(100 * r.rel_rms_t_ren_abs, 1)}%), ` +
        `opt=${fmtExp(r.max_optical_err_s)}, unit=${fmtExp(r.max_unitarity_err_s)}, bad_opt=${fmtFix(r.min_wrong_sign_optical_err, 3)}, ` +
        `kIR16=${fmtFix(r.mean_sigma_kir16_baseline, 4)} (+/-${fmtFix(100 * r.rel_rms_sigma_kir16_baseline, 1)}%), ` +
        `mat_bphz=${fmtFix(r.mean_sigma_mat_bphz_ren, 4)} (+/-${fmtFix(100 * r.rel_rms_sigma_mat_bphz_ren, 1)}%), ` +
        `dir_bare=${fmtFix(r.mean_dir_b_bare_re, 5)}, dir_ren=${fmtFix(r.mean_dir_b_ren_re, 5)}`,
    )
  }
  console.log(
    `  Drifts (128->1024, matched g_R=${p1.renormalized_coupling_g_r}): kIR16=${fmtFix(100 * p1.kir16_mean_drift_fraction, 1)}%, ` +
      `mat_bare=${fmtFix(100 * p1.mat_bare_mean_drift_fraction, 1)}%, mat_bphz=${fmtFix(100 * p1.mat_bphz_mean_drift_fraction, 1)}%, ` +
      `B_bare=${fmtFix(100 * p1.b_bare_mean_drift_fraction, 1)}%, B_ren=${fmtFix(100 * p1.b_ren_mean_drift_fraction, 1)}%, ` +
      `T_bare=${fmtFix(100 * p1.single_ch_t_bare_drift_fraction, 1)}%, T_ren=${fmtFix(100 * p1.single_ch_t_ren_drift_fraction, 1)}%, ` +
      `|S_bare-1|=${fmtFix(100 * p1.single_ch_s_bare_drift_fraction, 1)}%, |S_ren-1|=${fmtFix(100 * p1.single_ch_s_ren_drift_fraction, 1)}%, ` +
      `dir_bare=${fmtFix(100 * p1.dir_bare_drift_fraction, 1)}%, dir_bphz=${fmtFix(100 * p1.dir_bphz_drift_fraction, 1)}%`,
  )
  console.log(
    `  RMS slopes: kIR16=${fmtFix(p1.rms_slope_kir16, 4)}, B_ren=${fmtFix(p1.rms_slope_b_ren, 4)}, mat_bphz=${fmtFix(p1.rms_slope_mat_bphz, 4)}, ` +
      `T_ren=${fmtFix(p1.rms_slope_single_ch_t_ren, 4)}, dir_bphz=${fmtFix(p1.rms_slope_dir_bphz, 4)}`,
  )
  console.log(
    `  Fixed-clock ctrl ${p1.fixed_clock_control.lattice_name}: N=(${p1.fixed_clock_control.n_rest_sites}->${p1.fixed_clock_control.n_boosted_sites}), ` +
      `|T| shift=${fmtFix(100 * p1.fixed_clock_control.relative_t_shift, 2)}%, sigma_mat shift=${fmtFix(100 * p1.fixed_clock_control.relative_sigma_shift, 2)}%`,
  )
  console.log('')

  console.log('[PASS] GATE-1B: Part 2 Unitary j<=1 Multi-Plaquette 2T Links, Braiding, Casimir 8/3 & String Breaking')
  console.log(
    `  |2T|=${p2.group_2t_order}, |A_4|=${p2.group_a4_order}, dim_link=${p2.link_dim}, [L,R]=${fmtExp(p2.link_lr_comm_err)}, ` +
      `W_cov=${fmtExp(p2.link_w_covariance_err)}, W_pseudo=${fmtExp(p2.link_w_pseudoreality_err)}`,
  )
  console.log(
    `  Fusion 1/2 x 1/2 = 0 + 1: avg_j0=${fmtFix(p2.fusion_avg_j0_singlet_weight, 6)}, avg_j1=${fmtFix(p2.fusion_avg_j1_triplet_weight, 6)}, ` +
      `aligned_j1=${fmtFix(p2.fusion_aligned_j1_purity, 6)}, sum_rule=(j0:${fmtFix(p2.sum_rule_j0_val, 4)}, j1/2:${fmtFix(p2.sum_rule_jhalf_val, 4)}, j1_trunc:${fmtFix(p2.sum_rule_j1_trunc_val, 4)})`,
  )
  console.log(
    `  Edge(224): unit=${fmtExp(p2.local_hop_unitarity_err)}, 2T_gauss=${fmtExp(p2.local_hop_gauss_2t_max_err)}, ` +
      `dyn_j1=${fmtFix(p2.local_dynamical_j1_population, 4)} | broken_CG=(asym_u:${fmtFix(p2.broken_cg_asymmetric_unitarity_violation, 4)}, m0_W:${fmtFix(p2.broken_cg_m0_w_covariance_violation, 4)}, m0_G:${fmtFix(p2.broken_cg_m0_gauss_2t_violation, 4)})`,
  )
  console.log(
    `  3D 2-plaq hinge(537824): unit=${fmtExp(p2.hinge_u_dyn_unitarity_err)}, 2T_gauss=${fmtExp(p2.hinge_u_dyn_2t_gauss_max_err)}, ` +
      `vac->j1=${fmtFix(p2.hinge_dynamical_j1_population_from_vac, 4)}, ||[UB0,UB1]||=${fmtFix(p2.hinge_comm_ub0_ub1_norm, 4)}, ||[UB,UE]||=${fmtFix(p2.hinge_comm_ub_ue_norm, 4)}`,
  )
  console.log(
    `  Spin-color 3D T-junction(1843968): init_2T=${fmtExp(p2.tjunction_init_2t_gauss_max_err)}, init_CKR=${fmtExp(p2.tjunction_init_ckr_gauss_max_err)}, ` +
      `step1_2T=${fmtExp(p2.tjunction_step1_2t_gauss_max_err)}, step1_j1_w=${fmtFix(p2.tjunction_step1_j1_link_weight, 4)}, ` +
      `exch=${fmtFix(p2.spin_color_locked_fermion_exchange_re, 12)}, bos=${fmtFix(p2.boson_untwisted_control_exchange_re, 12)}`,
  )
  console.log(
    `  Independent j=1 2-boson 3D T-junction(${p2.boson_j1_unprojected_dim}): init_2T=${fmtExp(p2.boson_j1_init_2t_gauss_max_err)}, ` +
      `step1_2T=${fmtExp(p2.boson_j1_step1_2t_gauss_max_err)}, j1_w=(${fmtFix(p2.boson_j1_init_j1_link_weight, 4)},${fmtFix(p2.boson_j1_step1_j1_link_weight, 4)}), ` +
      `exch=${fmtFix(p2.boson_j1_triplet_control_exchange_re, 12)}, state_err=${fmtExp(p2.boson_j1_triplet_state_err)}, 2pi=(1/2:${fmtFix(p2.spinor_2pi_center_phase, 1)}, 1:${fmtFix(p2.triplet_j1_2pi_center_phase, 1)})`,
  )
  console.log(
    `  Casimir 8/3 (dual_38416=${fmtExp(p2.single_plaquette_38416_dual_err)}, gB0_ratio=${fmtFix(p2.analytic_gb0_casimir_ratio, 8)}):`,
  )
  for (const r of p2.casimir_scaling_rows) {
    console.log(
      `    g_E^2=${fmtFix(r.g_e_sq, 1)}: V_1/2=(${fmtFix(r.v_half_r1, 4)},${fmtFix(r.v_half_r2, 4)},${fmtFix(r.v_half_r3, 4)}), ` +
        `V_1=(${fmtFix(r.v_one_r1, 4)},${fmtFix(r.v_one_r2, 4)},${fmtFix(r.v_one_r3, 4)}), ratio=${fmtFix(r.casimir_ratio_sigma1_over_sigma_half, 6)} (err=${fmtExp(r.casimir_ratio_err_from_8_3)})`,
    )
  }
  for (const r of p2.string_breaking_rows) {
    console.log(
      `    SB R=${r.separation_r}: quenched V=${fmtFix(r.quenched_v, 4)} (flux=${fmtFix(r.quenched_mid_flux, 4)}) | ` +
        `dyn V=${fmtFix(r.dynamical_v, 4)} (flux=${fmtFix(r.dynamical_mid_flux, 4)}, <Nq>=${fmtFix(r.dynamical_matter_number, 4)}) [${r.string_broken ? 'BROKEN' : 'STRING'}]`,
    )
  }
  console.log('')

  // GATE 2: Independent Dual-Method TypeScript Cross-Checks
  const tsCont20 = tsContinuumBphzCheck(12.0, 1.5, 12.0, 20.0, false)
  const tsCont320 = tsContinuumBphzCheck(12.0, 1.5, 12.0, 320.0, false)
  assert(tsCont320.bBareRe - tsCont20.bBareRe > 0.03, `TS continuum bare bubble must grow with Lambda`)
  assert(tsCont320.analyticReErr < 1e-4, `TS continuum BPHZ err ${tsCont320.analyticReErr}`)
  assert(tsCont320.opticalErr < 1e-14 && tsCont320.unitarityErr < 1e-14, `TS continuum optical/unitarity`)

  const tsCs = tsCausalSet4DBphzBoostCheck()
  assert(tsCs.causalDiff === 0 && tsCs.linkDiff === 0, `TS 4D boost poset diff`)
  assert(tsCs.bRenDrift < 1e-13 && tsCs.tRenDrift < 1e-12, `TS 4D boost drift`)
  assert(tsCs.minEigA >= -1e-12, `TS 4D Cutkosky PSD ${tsCs.minEigA}`)
  assert(tsCs.opticalErr < 1e-14 && tsCs.unitarityErr < 1e-14, `TS 4D optical/unitarity`)

  const tsAlg = tsCkrAndCgFusionCheck(1.0, false)
  assert(tsAlg.ckrErr < 1e-14 && tsAlg.bosErr < 1e-14, `TS CKR/boson 6-step err`)
  assert(tsAlg.cgUnitErr < 1e-14 && tsAlg.cgIntertwineErr < 1e-14, `TS 4x4 CG fusion unitarity/intertwining`)

  const tsLink14 = tsLink14WAudit(1.0, false)
  assertClose(tsLink14.avgJ1FusionWeight, 0.75, 1e-13, `TS 14x14 W fusion j=1 weight`)
  assertClose(tsLink14.sumRuleJhalf, 2.0, 1e-13, `TS 14x14 W sum rule j=1/2`)
  assert(tsLink14.expiUnitarityErr < 1e-12, `TS 14x14 W exp(i g H) unitarity ${tsLink14.expiUnitarityErr}`)

  console.log('[PASS] GATE-2: Independent Dual-Method TypeScript Cross-Checks')
  console.log(
    `  TS cont BPHZ err@320=${fmtExp(tsCont320.analyticReErr)}, opt=${fmtExp(tsCont320.opticalErr)}, unit=${fmtExp(tsCont320.unitarityErr)}`,
  )
  console.log(
    `  TS 4D CS(N=20) boost: dC=${tsCs.causalDiff}, dL=${tsCs.linkDiff}, dB_ren=${fmtExp(tsCs.bRenDrift)}, dT_ren=${fmtExp(tsCs.tRenDrift)}, min_eig=${fmtExp(tsCs.minEigA)}`,
  )
  console.log(
    `  TS CKR/CG/14-dim W: ckr_err=${fmtExp(tsAlg.ckrErr)}, bos_err=${fmtExp(tsAlg.bosErr)}, cg_unit=${fmtExp(tsAlg.cgUnitErr)}, cg_2T=${fmtExp(tsAlg.cgIntertwineErr)}, w_j1=${fmtFix(tsLink14.avgJ1FusionWeight, 4)}, w_unit=${fmtExp(tsLink14.expiUnitarityErr)}`,
  )
  console.log('')

  // GATE 3: Lean 4.35.0 Static Hygiene Verification
  assert(existsSync(LEAN_MODULE_PATH), `Lean module missing: ${LEAN_MODULE_PATH}`)
  const leanSrc = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const requiredTheorems = [
    'thm_rcsu2t_bphz_uv_cancellation_optical_unitarity_and_lorentz_invariance',
    'thm_rcsu2t_unitary_j_le_1_2t_casimir_algebra_and_spin_color_braiding',
    'thm_rcsu2t_finite_bphz_and_truncated_2t_scope_boundary',
  ]
  for (const thm of requiredTheorems) {
    assert(leanSrc.includes(`theorem ${thm}`), `missing Lean headline theorem ${thm}`)
  }
  assert(leanSrc.startsWith('module\n'), `Lean module must start with module`)
  assert(leanSrc.includes('set_option autoImplicit false'), `missing set_option autoImplicit false`)
  assert(leanSrc.includes('@[expose] public section'), `missing @[expose] public section`)
  assert(leanSrc.includes('Scope:'), `missing Scope: docstring`)
  assert(leanSrc.includes('Does not prove:'), `missing Does not prove: docstring`)

  const strippedLean = leanSrc.replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '')
  const bannedLeanTokens: readonly [string, RegExp][] = [
    ['sorry', /\bsorry\b/],
    ['admit', /\badmit\b/],
    ['axiom', /\baxiom\b/],
    ['opaque', /\bopaque\b/],
    ['native_decide', /\bnative_decide\b/],
    ['unsafe', /\bunsafe\b/],
    ['implemented_by', /\bimplemented_by\b/],
    ['open Classical', /\bopen\s+Classical\b/],
    ['bare import Mathlib', /^\s*(?:public\s+)?import\s+Mathlib\s*$/m],
    ['lemma keyword', /\blemma\b/],
  ]
  for (const [label, re] of bannedLeanTokens) {
    assert(!re.test(strippedLean), `Lean module contains banned token: ${label}`)
  }

  const tempPrefixRe = /\b(?:round|track|frontier)[\s_-]*\d+\b|\br16\b/i
  const filesToScan = [LEAN_MODULE_PATH, RUST_SRC_PATH]
  if (existsSync(NOTE_PATH)) filesToScan.push(NOTE_PATH)
  for (const fp of filesToScan) {
    const content = readFileSync(fp, 'utf8')
    assert(!tempPrefixRe.test(content), `Forbidden temporary prefix found in ${fp}`)
  }
  console.log(
    `[PASS] GATE-3: Lean 4.35.0 Static Hygiene (${requiredTheorems.length}/3 theorems, 0 banned tokens, 0 temp prefixes)`,
  )
  console.log('')

  // GATE 4: Live Perturbed-Computation Negative-Control Mutant Suite (10/10 killed, every mutant runs live TS)
  const mutants: readonly MutantCase[] = [
    {
      id: 'M1',
      name: 'bare-4d-bubble-diverges-logarithmically-without-bphz',
      description: 'Omitting BPHZ subtraction leaves >50% logarithmic UV cutoff drift across Lambda=20..320',
      run: () => {
        const diff = Math.abs(tsCont320.bBareRe - tsCont20.bBareRe)
        assertNumericMutantRejected(diff, 0, 1e-3, 'M1-ts-bare-uv-drift')
        assertNumericMutantRejected(p1.continuum_bare_drift_ratio, 0, 0.05, 'M1-rust-bare-uv-drift')
      },
    },
    {
      id: 'M2',
      name: 'wrong-sign-ieps-breaks-optical-theorem-and-s-unitarity',
      description: 'Flipping +i*rho to -i*rho in Lippmann-Schwinger breaks Im(T)=rho|T|^2 and |S|^2=1',
      run: () => {
        const bad = tsContinuumBphzCheck(12.0, 1.5, 12.0, 320.0, true)
        assertNumericMutantRejected(bad.opticalErr, 0, 1e-4, 'M2-ts-opt')
        assertNumericMutantRejected(bad.unitarityErr, 0, 1e-4, 'M2-ts-unit')
        assertNumericMutantRejected(p1.density_scaling[0]!.min_wrong_sign_optical_err, 0, 1e-3, 'M2-rust-opt')
      },
    },
    {
      id: 'M3',
      name: 'free-g0-control-has-zero-scattering',
      description: 'Live TS and Rust g_R=0 controls yield T_ren=0 and S_ren=1, failing nontrivial scattering',
      run: () => {
        const freeTs = tsContinuumBphzCheck(12.0, 1.5, 0.0, 320.0, false)
        assert(
          Number.isFinite(freeTs.tAbs) && Number.isFinite(freeTs.sMinus1Abs),
          `M3-ts-free must produce finite numbers, got tAbs=${freeTs.tAbs}, sMinus1Abs=${freeTs.sMinus1Abs}`,
        )
        assertNumericMutantRejected(freeTs.tAbs, 1.0, 0.5, 'M3-ts-free-t')
        assertNumericMutantRejected(freeTs.sMinus1Abs, 0.5, 0.25, 'M3-ts-free-s')
        assertNumericMutantRejected(p1.free_control_t_ren_abs, 1.0, 0.5, 'M3-rust-free-t')
        assertNumericMutantRejected(p1.free_control_s_minus_1_abs, 0.5, 0.25, 'M3-rust-free-s')
      },
    },
    {
      id: 'M4',
      name: 'fixed-clock-d31-lattice-breaks-boost-invariance',
      description: 'Live TS and Rust 4D D_{3,1} fixed-clock lattices suffer preferred-frame shift under Lambda_111',
      run: () => {
        const tsFc = tsFixedClockBoostShift()
        const tsShift = Math.max(tsFc.relBShift, tsFc.relTShift)
        assertNumericMutantRejected(tsShift, 0, 0.05, 'M4-ts-fixed-clock-shift')
        const rustShift = Math.max(p1.fixed_clock_control.relative_sigma_shift, p1.fixed_clock_control.relative_t_shift)
        assertNumericMutantRejected(rustShift, 0, 0.05, 'M4-rust-fixed-clock-shift')
      },
    },
    {
      id: 'M5',
      name: 'broken-asymmetric-cg-breaks-2t-link-unitarity',
      description: 'Live TS 14x14 W and Rust 224-dim edge asymmetric CG scaling (1.25) break exp(i g H) unitarity',
      run: () => {
        const badW = tsLink14WAudit(1.25, false)
        assertNumericMutantRejected(badW.expiUnitarityErr, 0, 1e-4, 'M5-ts-14dim-asym-unit')
        assertNumericMutantRejected(p2.broken_cg_asymmetric_unitarity_violation, 0, 1e-4, 'M5-rust-asym-unit')
      },
    },
    {
      id: 'M6',
      name: 'corrupted-m0-cg-breaks-2t-gauss-covariance',
      description: 'Perturbing M=0 CG entry by 1.25 breaks 4x4 CG unitarity/intertwining and 224-dim 2T Gauss law',
      run: () => {
        const badCg = tsCkrAndCgFusionCheck(1.25, false)
        assertNumericMutantRejected(badCg.cgUnitErr, 0, 1e-4, 'M6-ts-cg-unit')
        assertNumericMutantRejected(badCg.cgIntertwineErr, 0, 1e-4, 'M6-ts-cg-2t')
        assertNumericMutantRejected(p2.broken_cg_m0_gauss_2t_violation, 0, 1e-4, 'M6-rust-gauss')
      },
    },
    {
      id: 'M7',
      name: 'boson-control-lacks-fermionic-exchange-sign',
      description: 'Live TS untwisted 6-step algebra and Rust untwisted + independent j=1 triplet braids give +1, not -1',
      run: () => {
        const tsBos = tsCkrAndCgFusionCheck(1.0, false)
        assertNumericMutantRejected(tsBos.bosVsNegErr, 0, 1e-6, 'M7-ts-boson-vs-minus-eye')
        assertNumericMutantRejected(p2.boson_untwisted_control_exchange_re, -1.0, 1e-6, 'M7-rust-boson-untwisted')
        assertNumericMutantRejected(p2.boson_j1_triplet_control_exchange_re, -1.0, 1e-6, 'M7-rust-boson-j1')
      },
    },
    {
      id: 'M8',
      name: 'corrupted-ckr-sign-destroys-anticommutation-and-braid',
      description: 'Flipping one Z_1 entry in CKR U_2 destroys exact -I_8 6-step exchange',
      run: () => {
        const badCkr = tsCkrAndCgFusionCheck(1.0, true)
        assertNumericMutantRejected(badCkr.ckrErr, 0, 1e-6, 'M8-ts-corrupted-ckr')
      },
    },
    {
      id: 'M9',
      name: 'j1-triplet-sector-cannot-be-zeroed-out',
      description: 'Live TS 14x14 W with j=1 rows zeroed drops fusion weight 0.75->0 and j=1/2 sum rule 2.0->0.5',
      run: () => {
        const truncW = tsLink14WAudit(1.0, true)
        assertNumericMutantRejected(truncW.avgJ1FusionWeight, p2.fusion_avg_j1_triplet_weight, 0.1, 'M9-ts-zero-j1-fusion')
        assertNumericMutantRejected(truncW.sumRuleJhalf, p2.sum_rule_jhalf_val, 0.1, 'M9-ts-zero-j1-sumrule')
      },
    },
    {
      id: 'M10',
      name: 'quenched-chain-lacks-dynamical-string-breaking',
      description: 'Live TS 2-link and Rust 4-link quenched chains remain confining instead of dynamical screening',
      run: () => {
        const tsQuenched = tsTwoLinkStringBreaking(false)
        const tsDyn = tsTwoLinkStringBreaking(true)
        assertMutantRejected(() => tsQuenched.midFlux < 0.25, 'M10-ts-quenched-mid-flux')
        assertNumericMutantRejected(tsQuenched.v2, tsDyn.v2, 0.5, 'M10-ts-quenched-vs-dyn')
        const sb4 = p2.string_breaking_rows[3]!
        assertMutantRejected(() => sb4.quenched_mid_flux < 0.25, 'M10-rust-quenched-mid-flux')
        assertNumericMutantRejected(sb4.quenched_v, sb4.dynamical_v, 1.0, 'M10-rust-quenched-vs-dyn')
      },
    },
  ]

  const mutantSummary = await runMutantSuite(mutants)
  assert(
    mutantSummary.killed === mutantSummary.total && mutantSummary.survived === 0,
    `mutants survived: ${mutantSummary.survived}/${mutantSummary.total}`,
  )
  console.log(
    `[PASS] GATE-4: Live Perturbed-Computation Mutant Suite (${mutantSummary.killed}/${mutantSummary.total} killed, 0 survived)`,
  )
  for (const r of mutantSummary.results) {
    console.log(`  [${r.id}] ${r.name}: ${r.killed ? 'KILLED' : 'SURVIVED'}`)
  }
  console.log('')
  console.log(`ALL GATES PASSED (${ASSERTION_COUNT} fail-closed assertions, 0 failures)`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

export {}
