// =================================================================================================
// FAIL-CLOSED VERIFIER: EXACT MASSIVE 4D JOHNSTON CAUSAL-SET PROPAGATOR (K_m & K_1/H_1^(2))
// BPHZ SCATTERING AND UNITARY j <= 3/2 (30-DIM) 2T QUANTUM LINKS WITH UNPROJECTED STRING BREAKING
// =================================================================================================
//
// Strictly deterministic (zero Math.random(), zero wall-clock timestamps, zero cwd dependence,
// bit-identical stdout across repeated runs), fail-closed assertions across smoke + full JSON
// artifacts, independent dual-method TypeScript numerical/algebraic cross-checks, Lean 4.35.0
// static hygiene verification, and 12/12 live perturbed-computation mutants killed.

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
const CRATE_DIR = resolve(
  REPO_ROOT,
  'code/compute/physics/massive-causal-propagator-higher-spin-2t-rust',
)
const SMOKE_JSON_PATH = resolve(CRATE_DIR, 'results-smoke.json')
const FULL_JSON_PATH = resolve(CRATE_DIR, 'results-full.json')
const RUST_SRC_PATH = resolve(CRATE_DIR, 'src/main.rs')
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/MassiveCausalPropagatorAndHigherSpin2TLinks.lean',
)
const NOTE_PATH = resolve(
  REPO_ROOT,
  'note/massive-causal-propagator-and-higher-spin-2t-links.md',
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
// JSON SCHEMA TYPES
// =================================================================================================

interface BesselCrossCheckRow {
  readonly label: string
  readonly z_re: number
  readonly z_im: number
  readonly series_re: number
  readonly series_im: number
  readonly quad_re: number
  readonly quad_im: number
  readonly abs_err: number
}

interface BoostAuditRow {
  readonly boost_name: string
  readonly causal_pair_diff: number
  readonly link_count_diff: number
  readonly km_b_ren_drift: number
  readonly km_t_ren_drift: number
  readonly km_s_ren_drift: number
  readonly km_sigma_mat_drift: number
  readonly cont_full_b_ren_drift: number
  readonly cont_tl_b_ren_drift: number
  readonly optical_err_boosted: number
  readonly unitarity_err_boosted: number
}

interface DensityComparisonRow {
  readonly n_events: number
  readonly ensembles: number
  readonly mean_km_vs_k0_rel_diff: number
  readonly km_mean_b_bare_re: number
  readonly km_mean_b_bare_s0_re: number
  readonly km_mean_b_ren_re: number
  readonly km_rms_b_ren_re: number
  readonly km_sem_b_ren_re: number
  readonly km_rel_rms_b_ren_re: number
  readonly km_mean_rho_eff_s: number
  readonly km_mean_t_ren_abs: number
  readonly km_mean_s_ren_minus_1: number
  readonly km_mean_sigma_mat: number
  readonly km_rel_rms_sigma_mat: number
  readonly km_max_optical_err_s: number
  readonly km_max_unitarity_err_s: number
  readonly km_max_mat_optical_err: number
  readonly km_max_mat_unitarity_err: number
  readonly km_min_wrong_sign_optical_err: number
  readonly km_min_wrong_sign_unitarity_err: number
  readonly km_min_a_bare_eig: number
  readonly km_max_solve_res: number
  readonly km_max_sj_im_w_err: number
  readonly k0_mean_b_bare_re: number
  readonly k0_mean_b_ren_re: number
  readonly k0_rel_rms_b_ren_re: number
  readonly k0_mean_rho_eff_s: number
  readonly k0_mean_t_ren_abs: number
  readonly k0_mean_s_ren_minus_1: number
  readonly k0_mean_sigma_mat: number
  readonly cont_full_mean_b_bare_re: number
  readonly cont_full_mean_b_ren_re: number
  readonly cont_full_rms_b_ren_re: number
  readonly cont_full_sem_b_ren_re: number
  readonly cont_full_rel_rms_b_ren_re: number
  readonly cont_full_mean_b_bare_im: number
  readonly cont_full_mean_t_ren_abs: number
  readonly cont_full_mean_s_ren_minus_1: number
  readonly cont_tl_mean_b_bare_re: number
  readonly cont_tl_mean_b_ren_re: number
  readonly cont_tl_rel_rms_b_ren_re: number
  readonly cont_tl_mean_b_bare_im: number
  readonly cont_sharp_full_mean_b_ren_re: number
  readonly cont_sharp_tl_mean_b_ren_re: number
}

interface FixedClockControlRow {
  readonly lattice_name: string
  readonly n_rest_sites: number
  readonly n_boosted_sites: number
  readonly b_ren_rest: number
  readonly b_ren_boosted: number
  readonly sigma_mat_rest: number
  readonly sigma_mat_boosted: number
  readonly relative_b_ren_shift: number
  readonly relative_sigma_shift: number
}

interface Part1Report {
  readonly mass_m: number
  readonly mandelstam_s: number
  readonly subtraction_s0: number
  readonly renormalized_coupling_g_r: number
  readonly c_eps_lightcone: number
  readonly lorentz_boost_eta_err: number
  readonly continuum_analytic_b_ren_re: number
  readonly continuum_analytic_b_ren_im: number
  readonly bessel_k1_quadrature_max_err: number
  readonly bessel_timelike_continuation_max_err: number
  readonly bessel_cross_checks: readonly BesselCrossCheckRow[]
  readonly free_control_t_ren_abs: number
  readonly free_control_s_minus_1_abs: number
  readonly boost_invariance_n256: readonly BoostAuditRow[]
  readonly density_comparison: readonly DensityComparisonRow[]
  readonly km_b_ren_drift_fraction: number
  readonly km_b_ren_power_slope: number
  readonly km_s_ren_drift_fraction: number
  readonly km_sigma_mat_drift_fraction: number
  readonly k0_b_ren_drift_fraction: number
  readonly k0_b_ren_power_slope: number
  readonly cont_tl_b_ren_drift_fraction: number
  readonly cont_tl_b_ren_power_slope: number
  readonly cont_sharp_full_vs_tl_max_diff: number
  readonly cont_full_vs_tl_nmax_suppression_ratio: number
  readonly km_rms_slope_b_ren: number
  readonly fixed_clock_control: FixedClockControlRow
}

interface Casimir32Row {
  readonly g_e_sq: number
  readonly g_b: number
  readonly v_half_r1: number
  readonly v_half_r2: number
  readonly v_half_r3: number
  readonly v_one_r1: number
  readonly v_one_r2: number
  readonly v_one_r3: number
  readonly v_three_half_r1: number
  readonly v_three_half_r2: number
  readonly v_three_half_r3: number
  readonly ratio_1_r1: number
  readonly err_1_r1_from_8_3: number
  readonly ratio_32_r1: number
  readonly err_32_r1_from_5: number
  readonly step_1_to_2_ratio_1: number
  readonly err_step_1_to_2_1_from_8_3: number
  readonly step_2_to_3_ratio_1: number
  readonly step_1_to_2_ratio_32: number
  readonly err_step_1_to_2_32_from_13_3: number
  readonly step_2_to_3_ratio_32: number
  readonly err_step_2_to_3_32_from_3: number
}

interface StringBreakingComparisonRow {
  readonly separation_r: number
  readonly quenched_v: number
  readonly quenched_mid_flux: number
  readonly unproj_gauss_dim: number
  readonly unproj_max_site_mult: number
  readonly unproj_gauss_err: number
  readonly unproj_v: number
  readonly unproj_mid_flux: number
  readonly unproj_matter_number: number
  readonly unproj_string_broken: boolean
  readonly reduced_dim: number
  readonly reduced_v: number
  readonly reduced_mid_flux: number
  readonly reduced_matter_number: number
  readonly reduced_string_broken: boolean
}

interface Part2Report {
  readonly group_2t_order: number
  readonly d_three_half_distinct_order: number
  readonly d_half_d_one_unitarity_err: number
  readonly d_three_half_unitarity_err: number
  readonly d_three_half_homomorphism_err: number
  readonly link_dim_30: number
  readonly link30_lr_comm_err: number
  readonly link30_w_covariance_err: number
  readonly link30_w_pseudoreality_err: number
  readonly sum_rule_30_j0: number
  readonly sum_rule_30_jhalf: number
  readonly sum_rule_30_j1_restored: number
  readonly sum_rule_30_j32_ceiling: number
  readonly sum_rule_14_j1_ceiling_control: number
  readonly local_edge_dim_480: number
  readonly local_hop_unitarity_err: number
  readonly local_hop_gauss_2t_max_err: number
  readonly local_dynamical_j32_population: number
  readonly broken_cg_asym_32_unitarity_violation: number
  readonly broken_cg_m0_w_covariance_violation: number
  readonly broken_cg_m0_gauss_2t_violation: number
  readonly single_tri_dim: number
  readonly single_tri_unitarity_err: number
  readonly single_tri_gauss_2t_err: number
  readonly single_tri_dynamical_j32_pop: number
  readonly hinge_dim: number
  readonly hinge_unitarity_err: number
  readonly hinge_gauss_2t_err: number
  readonly hinge_dynamical_j32_pop: number
  readonly hinge_comm_ub0_ub1_norm: number
  readonly hinge_comm_ub_ue_norm: number
  readonly single_plaquette_810000_dual_err: number
  readonly analytic_gb0_ratio_1_over_half: number
  readonly analytic_gb0_ratio_32_over_half: number
  readonly casimir_scaling_rows: readonly Casimir32Row[]
  readonly sb_mass_q: number
  readonly sb_g_e_sq: number
  readonly sb_g_h: number
  readonly sb_unprojected_vacuum_dim: number
  readonly sb_unprojected_vacuum_gauss_err: number
  readonly sb_comparison_rows: readonly StringBreakingComparisonRow[]
}

interface FullReport {
  readonly mode: string
  readonly parameter_disclosure: string
  readonly part1_massive_causal_propagator: Part1Report
  readonly part2_higher_spin_2t_links: Part2Report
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
const cScale = (a: Cx, s: number): Cx => ({ re: a.re * s, im: a.im * s })
const cConj = (a: Cx): Cx => ({ re: a.re, im: -a.im })
const cDiv = (a: Cx, b: Cx): Cx => {
  const d = b.re * b.re + b.im * b.im
  return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d }
}
const cNormSq = (a: Cx): number => a.re * a.re + a.im * a.im
const cNorm = (a: Cx): number => Math.hypot(a.re, a.im)
const cLn = (a: Cx): Cx => cx(Math.log(cNorm(a)), Math.atan2(a.im, a.re))
const cExp = (a: Cx): Cx => {
  const e = Math.exp(a.re)
  return cx(e * Math.cos(a.im), e * Math.sin(a.im))
}
const cSqrt = (a: Cx): Cx => {
  const r = cNorm(a)
  if (r === 0) return cx(0, 0)
  const u = Math.sqrt(0.5 * (r + Math.abs(a.re)))
  const v = a.im / (2 * u)
  if (a.re >= 0) return cx(u, v)
  return a.im >= 0 ? cx(Math.abs(v), u) : cx(Math.abs(v), -u)
}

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
  for (const row of a) for (const v of row) s += cNormSq(v)
  return Math.sqrt(s)
}

function cMatExpi(a: CMat, alpha: number): CMat {
  const n = a.length
  let m = cMatZero(n)
  let normSq = 0
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      const v = cMul(cx(0, alpha), a[i]![j]!)
      m[i]![j] = v
      normSq += cNormSq(v)
    }
  }
  const norm = Math.sqrt(normSq)
  let sq = 0
  let scale = 1
  while (norm / scale > 0.25) {
    scale *= 2
    sq += 1
  }
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) m[i]![j] = cScale(m[i]![j]!, 1 / scale)
  }
  let acc = cMatEye(n)
  let term = cMatEye(n)
  for (let k = 1; k <= 16; k += 1) {
    term = cMatMul(term, m)
    const invK = 1 / k
    for (let i = 0; i < n; i += 1) {
      for (let j = 0; j < n; j += 1) {
        term[i]![j] = cScale(term[i]![j]!, invK)
        acc[i]![j] = cAdd(acc[i]![j]!, term[i]![j]!)
      }
    }
  }
  for (let s = 0; s < sq; s += 1) acc = cMatMul(acc, acc)
  return acc
}

function tsBesselJ1Y1(x: number): { readonly j1: number; readonly y1: number } {
  const gamma = 0.5772156649015329
  const hx = 0.5 * x
  const x2 = hx * hx
  let term = hx
  let j1 = term
  let hk = 0
  let hkp1 = 1
  let ySum = term * (hk + hkp1)
  for (let k = 1; k <= 34; k += 1) {
    term *= -x2 / (k * (k + 1))
    j1 += term
    hk = hkp1
    hkp1 += 1 / (k + 1)
    ySum += term * (hk + hkp1)
    if (Math.abs(term) * (hk + hkp1) < 1e-16) break
  }
  const y1 =
    (2 / Math.PI) * (Math.log(hx) + gamma) * j1 - 2 / (Math.PI * x) - (1 / Math.PI) * ySum
  return { j1, y1 }
}

function tsBesselK1Series(z: Cx): Cx {
  const gamma = 0.5772156649015329
  const hz = cScale(z, 0.5)
  const z2 = cMul(hz, hz)
  let term = hz
  let i1 = term
  let hk = 0
  let hkp1 = 1
  let sumH = cScale(term, hk + hkp1)
  for (let k = 1; k <= 36; k += 1) {
    term = cScale(cMul(term, z2), 1 / (k * (k + 1)))
    i1 = cAdd(i1, term)
    hk = hkp1
    hkp1 += 1 / (k + 1)
    sumH = cAdd(sumH, cScale(term, hk + hkp1))
    if (cNorm(term) * (hk + hkp1) < 1e-16) break
  }
  const logT = cAdd(cLn(hz), cx(gamma, 0))
  return cSub(cAdd(cDiv(cx(1, 0), z), cMul(logT, i1)), cScale(sumH, 0.5))
}

function tsBesselK1Quad(z: Cx): Cx {
  const tMax = Math.min(12, Math.max(4.5, Math.acosh(Math.max(2, 40 / z.re))))
  const nPts = 2048
  const h = tMax / nPts
  let acc = cx(0, 0)
  for (let k = 0; k < nPts; k += 1) {
    const t = (k + 0.5) * h
    const ct = Math.cosh(t)
    acc = cAdd(acc, cScale(cExp(cScale(z, -ct)), ct * h))
  }
  return acc
}

function tsBesselCheck(wrongContinuationSign: boolean): {
  readonly quadErr: number
  readonly contErr: number
} {
  let quadErr = 0
  for (const z of [cx(0.5, 0), cx(1.5, 0), cx(0.4, 1.1)]) {
    quadErr = Math.max(quadErr, cNorm(cSub(tsBesselK1Series(z), tsBesselK1Quad(z))))
  }
  let contErr = 0
  for (const x of [0.4, 1.5, 3.2]) {
    const k1 = tsBesselK1Series(cx(0, x))
    const { j1, y1 } = tsBesselJ1Y1(x)
    const target = wrongContinuationSign
      ? cx(-0.5 * Math.PI * j1, -0.5 * Math.PI * y1)
      : cx(-0.5 * Math.PI * j1, 0.5 * Math.PI * y1)
    contErr = Math.max(contErr, cNorm(cSub(k1, target)))
  }
  return { quadErr, contErr }
}

function tsEvalScattering(
  gR: number,
  reB: number,
  rho: number,
  wrongSign: boolean,
): { readonly tAbs: number; readonly sMinus1: number; readonly optErr: number; readonly unitErr: number } {
  const imB = wrongSign ? -rho : rho
  const t = cDiv(cx(gR, 0), cx(1 - gR * reB, -gR * imB))
  const s = cAdd(cx(1, 0), cMul(cx(0, 2 * rho), t))
  return {
    tAbs: cNorm(t),
    sMinus1: cNorm(cSub(s, cx(1, 0))),
    optErr: Math.abs(t.im - rho * cNormSq(t)),
    unitErr: Math.abs(cNormSq(s) - 1),
  }
}

function tsRealSymJacobi(aIn: number[][]): { readonly values: number[]; readonly vectors: number[][] } {
  const n = aIn.length
  const a = aIn.map((r) => r.slice())
  const q: number[][] = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j): number => (i === j ? 1 : 0)))
  for (let sw = 0; sw < 60; sw += 1) {
    let maxOff = 0
    for (let p = 0; p < n; p += 1) {
      for (let r = p + 1; r < n; r += 1) {
        const apr = a[p]![r]!
        if (Math.abs(apr) > maxOff) maxOff = Math.abs(apr)
        if (Math.abs(apr) < 1e-16) continue
        const app = a[p]![p]!
        const arr = a[r]![r]!
        const tau = (arr - app) / (2 * apr)
        const t = tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        a[p]![p] = app - t * apr
        a[r]![r] = arr + t * apr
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

function tsCausalSetMassiveBoostCheck(wrongMassSign: boolean): {
  readonly causalDiff: number
  readonly linkDiff: number
  readonly kmBDrift: number
  readonly k1H1BDrift: number
  readonly kmVsBadDiff: number
  readonly minEigA: number
} {
  let state = 0x51a7_2026_0017n
  const nextUnit = (): number => {
    state = (state + 0x9e3779b97f4a7c15n) & 0xffffffffffffffffn
    let z = state
    z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & 0xffffffffffffffffn
    z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & 0xffffffffffffffffn
    z = z ^ (z >> 31n)
    return (Number(z >> 11n) + 0.5) / 9007199254740992.0
  }
  const n = 20
  const pts: [number, number, number, number][] = []
  while (pts.length < n) {
    const t = nextUnit() - 0.5
    const rMax = 0.5 - Math.abs(t)
    const x = nextUnit() - 0.5
    const y = nextUnit() - 0.5
    const z = nextUnit() - 0.5
    if (x * x + y * y + z * z < rMax * rMax) pts.push([t, x, y, z])
  }
  pts.sort((a, b) => a[0] - b[0])
  const lam: readonly (readonly number[])[] = [
    [2, 1, 1, 1],
    [1, 4 / 3, 1 / 3, 1 / 3],
    [1, 1 / 3, 4 / 3, 1 / 3],
    [1, 1 / 3, 1 / 3, 4 / 3],
  ]
  const applyLam = (p: readonly [number, number, number, number]): [number, number, number, number] => [
    lam[0]![0]! * p[0] + lam[0]![1]! * p[1] + lam[0]![2]! * p[2] + lam[0]![3]! * p[3],
    lam[1]![0]! * p[0] + lam[1]![1]! * p[1] + lam[1]![2]! * p[2] + lam[1]![3]! * p[3],
    lam[2]![0]! * p[0] + lam[2]![1]! * p[1] + lam[2]![2]! * p[2] + lam[2]![3]! * p[3],
    lam[3]![0]! * p[0] + lam[3]![1]! * p[1] + lam[3]![2]! * p[2] + lam[3]![3]! * p[3],
  ]
  const mDot = (a: readonly number[], b: readonly number[]): number =>
    -a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]! + a[3]! * b[3]!

  const evalSet = (
    ps: readonly [number, number, number, number][],
    pExt: readonly [number, number, number, number],
    signB: number,
  ) => {
    const cMat = Array.from({ length: n }, () => new Array<number>(n).fill(0))
    let cPairs = 0
    for (let i = 0; i < n; i += 1) {
      for (let j = 0; j < i; j += 1) {
        const dt = ps[i]![0] - ps[j]![0]
        const dx = ps[i]![1] - ps[j]![1]
        const dy = ps[i]![2] - ps[j]![2]
        const dz = ps[i]![3] - ps[j]![3]
        if (dt > 0 && dt * dt > dx * dx + dy * dy + dz * dz) {
          cMat[i]![j] = 1
          cPairs += 1
        }
      }
    }
    const lMat = Array.from({ length: n }, () => new Array<number>(n).fill(0))
    let lCnt = 0
    for (let i = 0; i < n; i += 1) {
      for (let j = 0; j < i; j += 1) {
        if (cMat[i]![j] === 0) continue
        let mid = false
        for (let k = j + 1; k < i; k += 1) {
          if (cMat[i]![k] === 1 && cMat[k]![j] === 1) {
            mid = true
            break
          }
        }
        if (!mid) {
          lMat[i]![j] = 1
          lCnt += 1
        }
      }
    }
    const rho = n / (Math.PI / 24)
    const a4 = Math.sqrt(rho / 6) / (2 * Math.PI)
    const b4 = signB * (1.5 * 1.5 * a4) / rho
    const km = Array.from({ length: n }, () => new Array<number>(n).fill(0))
    for (let j = 0; j < n; j += 1) {
      for (let i = j + 1; i < n; i += 1) {
        let rhs = lMat[i]![j] === 1 ? a4 : 0
        for (let k = j + 1; k < i; k += 1) {
          if (lMat[i]![k] === 1) rhs -= b4 * km[k]![j]!
        }
        km[i]![j] = rhs
      }
    }
    // Delta = K_m - K_m^T, S = -Delta^2 = Delta^T Delta -> A_1 = 0.5 * S^{1/2}
    const delta = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => km[i]![j]! - km[j]![i]!),
    )
    const kSym = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => 0.5 * (km[i]![j]! + km[j]![i]!)),
    )
    const sqMat = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => {
        let s = 0
        for (let k = 0; k < n; k += 1) s += delta[k]![i]! * delta[k]![j]!
        return s
      }),
    )
    const eigS = tsRealSymJacobi(sqMat)
    const a1 = Array.from({ length: n }, () => new Array<number>(n).fill(0))
    for (let k = 0; k < n; k += 1) {
      const lamK = eigS.values[k]!
      if (lamK <= 1e-18) continue
      const hSk = 0.5 * Math.sqrt(lamK)
      for (let i = 0; i < n; i += 1) {
        for (let j = 0; j < n; j += 1) {
          a1[i]![j]! += hSk * eigS.vectors[i]![k]! * eigS.vectors[j]![k]!
        }
      }
    }
    const aBare = Array.from({ length: n }, (_, i) =>
      Array.from(
        { length: n },
        (_, j) => (a1[i]![j]! * a1[i]![j]! - 0.25 * delta[i]![j]! * delta[i]![j]!) / rho,
      ),
    )
    const minEigA = Math.min(...tsRealSymJacobi(aBare).values)
    let bP = 0
    let b0 = 0
    let cfP = 0
    let cf0 = 0
    const eps2 = Math.pow(0.35 * Math.pow(rho, -0.25), 2)
    for (let i = 0; i < n; i += 1) {
      for (let j = 0; j < n; j += 1) {
        const diff: [number, number, number, number] = [
          ps[i]![0] - ps[j]![0],
          ps[i]![1] - ps[j]![1],
          ps[i]![2] - ps[j]![2],
          ps[i]![3] - ps[j]![3],
        ]
        const cd = Math.cos(mDot(pExt, diff))
        const kb = (2 / rho) * kSym[i]![j]! * a1[i]![j]!
        bP += cd * kb
        b0 += kb
        if (i > j) {
          const sig = mDot(diff, diff)
          const w = cSqrt(cx(sig, eps2))
          const gf = cDiv(cScale(tsBesselK1Series(cScale(w, 1.5)), 1.5 / (4 * Math.PI * Math.PI)), w)
          const reB = -cMul(gf, gf).im
          cfP += cd * reB
          cf0 += reB
        }
      }
    }
    return {
      cPairs,
      lCnt,
      kmBRen: (bP - b0) / n,
      k1H1BRen: (2 * (cfP - cf0)) / (n * rho),
      minEigA,
    }
  }

  const pExt: [number, number, number, number] = [Math.sqrt(12), 0, 0, 0]
  const rest = evalSet(pts, pExt, 1)
  const ptsB = pts.map(applyLam).sort((a, b) => a[0] - b[0])
  const boosted = evalSet(ptsB, applyLam(pExt), 1)
  const bad = evalSet(pts, pExt, wrongMassSign ? -1 : 1)
  return {
    causalDiff: boosted.cPairs - rest.cPairs,
    linkDiff: boosted.lCnt - rest.lCnt,
    kmBDrift: Math.abs(boosted.kmBRen - rest.kmBRen),
    k1H1BDrift: Math.abs(boosted.k1H1BRen - rest.k1H1BRen),
    kmVsBadDiff: Math.abs(bad.kmBRen - rest.kmBRen),
    minEigA: Math.min(rest.minEigA, boosted.minEigA),
  }
}

function tsLink30AndCg6Audit(
  lamM0: number,
  asym32: number,
  zeroJ32: boolean,
): {
  readonly cg6UnitErr: number
  readonly cg6HIntertwineErr: number
  readonly sumRuleJ0: number
  readonly sumRuleJhalf: number
  readonly sumRuleJ1: number
  readonly sumRuleJ32: number
  readonly expiUnitErr: number
} {
  const s2 = Math.SQRT2
  const invS2 = Math.SQRT1_2
  const s3 = Math.sqrt(3)
  const invS3 = 1 / s3
  const s23 = Math.sqrt(2 / 3)
  const s32 = Math.sqrt(3 / 2)
  const s34 = Math.sqrt(3 / 4)
  const s43 = Math.sqrt(4 / 3)

  // Exact 6x6 CG fusion block 1/2 x 1 = 1/2 + 3/2 (with optional lamM0 perturbation on |3/2,+1/2>)
  const cg6: CMat = [
    [cx(0), cx(invS3), cx(0), cx(-s23), cx(0), cx(0)],
    [cx(0), cx(0), cx(s23), cx(0), cx(-invS3), cx(0)],
    [cx(1), cx(0), cx(0), cx(0), cx(0), cx(0)],
    [cx(0), cx(lamM0 * s23), cx(0), cx(lamM0 * invS3), cx(0), cx(0)],
    [cx(0), cx(0), cx(invS3), cx(0), cx(s23), cx(0)],
    [cx(0), cx(0), cx(0), cx(0), cx(0), cx(1)],
  ]
  const cg6UnitErr = cMatFrob(cMatSub(cMatMul(cg6, cMatDag(cg6)), cMatEye(6)))

  // Tetrahedral H in D^(1/2), D^(1), D^(3/2)
  const a = cx(0.5, 0.5)
  const b = cx(0.5, 0.5)
  const h2: CMat = [
    [a, b],
    [cScale(cConj(b), -1), cConj(a)],
  ]
  const h3: CMat = [
    [cMul(a, a), cScale(cMul(a, b), s2), cMul(b, b)],
    [cScale(cMul(a, cConj(b)), -s2), cx(cNormSq(a) - cNormSq(b), 0), cScale(cMul(cConj(a), b), s2)],
    [cMul(cConj(b), cConj(b)), cScale(cMul(cConj(a), cConj(b)), -s2), cMul(cConj(a), cConj(a))],
  ]
  const ac = cConj(a)
  const bc = cConj(b)
  const na = cNormSq(a)
  const nb = cNormSq(b)
  const h4: CMat = [
    [
      cMul(a, cMul(a, a)),
      cScale(cMul(a, cMul(a, b)), s3),
      cScale(cMul(a, cMul(b, b)), s3),
      cMul(b, cMul(b, b)),
    ],
    [
      cScale(cMul(a, cMul(a, bc)), -s3),
      cScale(a, na - 2 * nb),
      cScale(b, 2 * na - nb),
      cScale(cMul(ac, cMul(b, b)), s3),
    ],
    [
      cScale(cMul(a, cMul(bc, bc)), s3),
      cScale(bc, -(2 * na - nb)),
      cScale(ac, na - 2 * nb),
      cScale(cMul(ac, cMul(ac, b)), s3),
    ],
    [
      cScale(cMul(bc, cMul(bc, bc)), -1),
      cScale(cMul(ac, cMul(bc, bc)), s3),
      cScale(cMul(ac, cMul(ac, bc)), -s3),
      cMul(ac, cMul(ac, ac)),
    ],
  ]
  const kron23 = cMatZero(6)
  for (let i = 0; i < 6; i += 1) {
    for (let j = 0; j < 6; j += 1) {
      kron23[i]![j] = cMul(h2[Math.floor(i / 3)]![Math.floor(j / 3)]!, h3[i % 3]![j % 3]!)
    }
  }
  const bd = cMatZero(6)
  for (let i = 0; i < 2; i += 1) for (let j = 0; j < 2; j += 1) bd[i]![j] = h2[i]![j]!
  for (let i = 0; i < 4; i += 1) for (let j = 0; j < 4; j += 1) bd[2 + i]![2 + j] = h4[i]![j]!
  const cg6HIntertwineErr = cMatFrob(cMatSub(cMatMul(cg6, kron23), cMatMul(bd, cg6)))

  // Exact 30x30 W^{alpha, beta}
  const eps2 = (x: number, y: number): number => (x === 0 && y === 1 ? 1 : x === 1 && y === 0 ? -1 : 0)
  const cgHH1 = (m: number, al: number, mm: number): number =>
    m === 0 && al === 0 && mm === 0
      ? 1
      : m === 1 && ((al === 0 && mm === 1) || (al === 1 && mm === 0))
        ? invS2
        : m === 2 && al === 1 && mm === 1
          ? 1
          : 0
  const cgH1H = (mp: number, al: number, m: number): number =>
    (al === 0 ? 1 : -1) * s23 * cgHH1(m, 1 - al, mp)
  const cgH13 = (q: number, al: number, m: number): number =>
    q === 0 && al === 0 && m === 0
      ? 1
      : q === 1 && al === 0 && m === 1
        ? s23
        : q === 1 && al === 1 && m === 0
          ? invS3
          : q === 2 && al === 0 && m === 2
            ? invS3
            : q === 2 && al === 1 && m === 1
              ? s23
              : q === 3 && al === 1 && m === 2
                ? 1
                : 0
  const cgH31 = (mp: number, al: number, q: number): number =>
    (al === 0 ? 1 : -1) * s34 * cgH13(q, 1 - al, mp)

  const buildW = (al: number, be: number, up32Scale: number): CMat => {
    const w = cMatZero(30)
    w[1 + 2 * al + be]![0] = cx(invS2)
    w[0]![1 + 2 * (1 - al) + (1 - be)] = cx(invS2 * eps2(al, 1 - al) * eps2(be, 1 - be))
    for (let ml = 0; ml < 2; ml += 1) {
      for (let mr = 0; mr < 2; mr += 1) {
        const col = 1 + 2 * ml + mr
        for (let bl = 0; bl < 3; bl += 1) {
          for (let br = 0; br < 3; br += 1) {
            const v = s23 * cgHH1(bl, al, ml) * cgHH1(br, be, mr)
            if (v !== 0) w[5 + 3 * bl + br]![col] = cx(v)
          }
        }
      }
    }
    for (let bl = 0; bl < 3; bl += 1) {
      for (let br = 0; br < 3; br += 1) {
        const col = 5 + 3 * bl + br
        for (let ml = 0; ml < 2; ml += 1) {
          for (let mr = 0; mr < 2; mr += 1) {
            const v = s32 * cgH1H(ml, al, bl) * cgH1H(mr, be, br)
            if (v !== 0) w[1 + 2 * ml + mr]![col] = cx(v)
          }
        }
        if (!zeroJ32) {
          for (let ql = 0; ql < 4; ql += 1) {
            for (let qr = 0; qr < 4; qr += 1) {
              const v = s34 * up32Scale * cgH13(ql, al, bl) * cgH13(qr, be, br)
              if (v !== 0) w[14 + 4 * ql + qr]![col] = cx(v)
            }
          }
        }
      }
    }
    if (!zeroJ32) {
      for (let ql = 0; ql < 4; ql += 1) {
        for (let qr = 0; qr < 4; qr += 1) {
          const col = 14 + 4 * ql + qr
          for (let bl = 0; bl < 3; bl += 1) {
            for (let br = 0; br < 3; br += 1) {
              const v = s43 * cgH31(bl, al, ql) * cgH31(br, be, qr)
              if (v !== 0) w[5 + 3 * bl + br]![col] = cx(v)
            }
          }
        }
      }
    }
    return w
  }

  const sumOp = cMatZero(30)
  for (let al = 0; al < 2; al += 1) {
    for (let be = 0; be < 2; be += 1) {
      const w = buildW(al, be, 1.0)
      const p = cMatMul(cMatDag(w), w)
      for (let r = 0; r < 30; r += 1) {
        for (let c = 0; c < 30; c += 1) sumOp[r]![c] = cAdd(sumOp[r]![c]!, p[r]![c]!)
      }
    }
  }
  const w00 = buildW(0, 0, asym32)
  const w00Dag = cMatDag(buildW(0, 0, 1.0))
  const hTest = cMatZero(30)
  for (let r = 0; r < 30; r += 1) {
    for (let c = 0; c < 30; c += 1) hTest[r]![c] = cAdd(w00[r]![c]!, w00Dag[r]![c]!)
  }
  const uTest = cMatExpi(hTest, 0.5)
  const expiUnitErr = cMatFrob(cMatSub(cMatMul(cMatDag(uTest), uTest), cMatEye(30)))

  return {
    cg6UnitErr,
    cg6HIntertwineErr,
    sumRuleJ0: sumOp[0]![0]!.re,
    sumRuleJhalf: sumOp[1]![1]!.re,
    sumRuleJ1: sumOp[5]![5]!.re,
    sumRuleJ32: sumOp[14]![14]!.re,
    expiUnitErr,
  }
}

// =================================================================================================
// RUST JSON AUDITORS (SMOKE + FULL)
// =================================================================================================

function auditRustReport(rep: FullReport, isFull: boolean): void {
  const tag = isFull ? 'full' : 'smoke'
  assert(rep.mode === tag, `Expected mode=${tag}, got ${rep.mode}`)
  assert(rep.parameter_disclosure.includes('k_continuous'), `${tag}: missing parameter disclosure`)

  const p1 = rep.part1_massive_causal_propagator
  assertClose(p1.mass_m, 1.5, 1e-12, `${tag}: mass_m`)
  assertClose(p1.mandelstam_s, 12.0, 1e-12, `${tag}: mandelstam_s`)
  assertClose(p1.subtraction_s0, 0.0, 1e-12, `${tag}: subtraction_s0`)
  assertClose(p1.renormalized_coupling_g_r, 40.0, 1e-12, `${tag}: g_R`)
  assert(p1.lorentz_boost_eta_err < 1e-14, `${tag}: eta err ${p1.lorentz_boost_eta_err}`)
  assert(p1.bessel_k1_quadrature_max_err < 1e-12, `${tag}: K_1 quad err ${p1.bessel_k1_quadrature_max_err}`)
  assert(
    p1.bessel_timelike_continuation_max_err < 1e-13,
    `${tag}: timelike cont err ${p1.bessel_timelike_continuation_max_err}`,
  )
  assert(p1.bessel_cross_checks.length === 7, `${tag}: expected 7 Bessel cross-checks (incl. z=12 asymptotic)`)
  for (const r of p1.bessel_cross_checks) {
    assert(r.abs_err < 1e-12, `${tag}: Bessel check ${r.label} err ${r.abs_err}`)
  }
  assert(
    p1.bessel_cross_checks.some((r) => Math.hypot(r.z_re, r.z_im) > 10.5),
    `${tag}: must exercise |z| > 10.5 asymptotic branch`,
  )
  assertClose(p1.free_control_t_ren_abs, 0.0, 1e-15, `${tag}: free control T`)
  assertClose(p1.free_control_s_minus_1_abs, 0.0, 1e-15, `${tag}: free control S-1`)

  assert(p1.boost_invariance_n256.length === 4, `${tag}: expected 4 boosts`)
  for (const b of p1.boost_invariance_n256) {
    assert(b.causal_pair_diff === 0 && b.link_count_diff === 0, `${tag}: boost ${b.boost_name} poset diff`)
    assert(b.km_b_ren_drift < 1e-13, `${tag}: boost ${b.boost_name} km_b_ren_drift ${b.km_b_ren_drift}`)
    assert(b.km_t_ren_drift < 1e-12, `${tag}: boost ${b.boost_name} km_t_ren_drift ${b.km_t_ren_drift}`)
    assert(b.km_s_ren_drift < 1e-13, `${tag}: boost ${b.boost_name} km_s_ren_drift ${b.km_s_ren_drift}`)
    assert(b.km_sigma_mat_drift < 1e-11, `${tag}: boost ${b.boost_name} sigma_mat drift ${b.km_sigma_mat_drift}`)
    assert(b.cont_full_b_ren_drift < 1e-13, `${tag}: boost ${b.boost_name} cont_full drift`)
    assert(b.cont_tl_b_ren_drift < 1e-13, `${tag}: boost ${b.boost_name} cont_tl drift`)
    assert(b.optical_err_boosted < 1e-12 && b.unitarity_err_boosted < 1e-12, `${tag}: boosted opt/unit`)
  }

  const expectedDensities = isFull ? [128, 256, 512, 1024] : [128, 256]
  assert(
    p1.density_comparison.length === expectedDensities.length,
    `${tag}: expected ${expectedDensities.length} densities`,
  )
  for (let i = 0; i < expectedDensities.length; i += 1) {
    const d = p1.density_comparison[i]!
    assert(d.n_events === expectedDensities[i], `${tag}: N mismatch at ${i}`)
    if (isFull) assert(d.ensembles >= 8, `${tag}: N=${d.n_events} needs >= 8 ensembles`)
    assert(d.mean_km_vs_k0_rel_diff > 1e-3, `${tag}: K_m must differ nontrivially from K_0`)
    assert(d.km_max_solve_res < 1e-13, `${tag}: K_m solve residual ${d.km_max_solve_res}`)
    assert(d.km_max_sj_im_w_err < 1e-11, `${tag}: SJ 2 Im(W)-Delta err ${d.km_max_sj_im_w_err}`)
    assert(d.km_min_a_bare_eig >= -1e-11, `${tag}: Cutkosky PSD ${d.km_min_a_bare_eig}`)
    assert(d.km_max_optical_err_s < 1e-12, `${tag}: single-ch optical ${d.km_max_optical_err_s}`)
    assert(d.km_max_unitarity_err_s < 1e-14, `${tag}: single-ch unitarity ${d.km_max_unitarity_err_s}`)
    assert(d.km_max_mat_optical_err < 5e-12, `${tag}: mat optical ${d.km_max_mat_optical_err}`)
    assert(d.km_max_mat_unitarity_err < 5e-12, `${tag}: mat unitarity ${d.km_max_mat_unitarity_err}`)
    assert(d.km_min_wrong_sign_optical_err > 5.0, `${tag}: wrong-sign opt ${d.km_min_wrong_sign_optical_err}`)
    assert(d.km_min_wrong_sign_unitarity_err > 0.05, `${tag}: wrong-sign unit`)
    assert(d.cont_tl_mean_b_ren_re > 0.005, `${tag}: timelike-only B_ren positive`)
  }
  assert(
    p1.cont_sharp_full_vs_tl_max_diff < 1e-15,
    `${tag}: strictly spacelike K_1(mr) must contribute 0 to Re B (sharp_full == sharp_tl, got ${p1.cont_sharp_full_vs_tl_max_diff})`,
  )
  assert(
    p1.cont_full_vs_tl_nmax_suppression_ratio < 0.05,
    `${tag}: two-sided lightcone collar must cancel one-sided chop artifact (ratio=${p1.cont_full_vs_tl_nmax_suppression_ratio})`,
  )
  if (isFull) {
    assert(p1.km_b_ren_power_slope > 0.7, `full: candid K_m N-growth slope ${p1.km_b_ren_power_slope}`)
    assert(
      p1.cont_tl_b_ren_power_slope > 0.4,
      `full: one-sided lightcone-collar chop divergence ${p1.cont_tl_b_ren_power_slope}`,
    )
    assert(p1.km_rms_slope_b_ren < -0.5, `full: K_m rel SD must decay with N`)
  }
  assert(
    p1.fixed_clock_control.relative_sigma_shift > 0.30 && p1.fixed_clock_control.relative_b_ren_shift > 0.50,
    `${tag}: fixed-clock D31 must break boost invariance`,
  )

  const p2 = rep.part2_higher_spin_2t_links
  assert(p2.group_2t_order === 24 && p2.d_three_half_distinct_order === 24, `${tag}: |2T| = 24`)
  assert(p2.d_half_d_one_unitarity_err < 1e-14, `${tag}: D^(1/2,1) unitarity`)
  assert(p2.d_three_half_unitarity_err < 1e-14, `${tag}: D^(3/2) unitarity`)
  assert(p2.d_three_half_homomorphism_err < 1e-14, `${tag}: D^(3/2) homomorphism`)
  assert(p2.link_dim_30 === 30, `${tag}: link_dim_30 = 30`)
  assert(p2.link30_lr_comm_err < 1e-14, `${tag}: [L, R] = 0`)
  assert(p2.link30_w_covariance_err <= 1e-15, `${tag}: W30 2T covariance ${p2.link30_w_covariance_err}`)
  assert(p2.link30_w_pseudoreality_err <= 1e-15, `${tag}: W30 pseudoreality`)
  assertClose(p2.sum_rule_30_j0, 2.0, 1e-13, `${tag}: sum_rule_30_j0`)
  assertClose(p2.sum_rule_30_jhalf, 2.0, 1e-13, `${tag}: sum_rule_30_jhalf`)
  assertClose(p2.sum_rule_30_j1_restored, 2.0, 1e-13, `${tag}: sum_rule_30_j1_restored`)
  assertClose(p2.sum_rule_30_j32_ceiling, 0.75, 1e-13, `${tag}: sum_rule_30_j32_ceiling`)
  assertClose(p2.sum_rule_14_j1_ceiling_control, 2 / 3, 1e-13, `${tag}: sum_rule_14_j1_ceiling_control`)

  assert(p2.local_edge_dim_480 === 480, `${tag}: edge dim 480`)
  assert(p2.local_hop_unitarity_err < 1e-12, `${tag}: edge unitarity`)
  assert(p2.local_hop_gauss_2t_max_err < 1e-12, `${tag}: edge 2T Gauss`)
  assert(p2.local_dynamical_j32_population > 0.2, `${tag}: edge dyn j=3/2 pop`)
  assert(p2.broken_cg_asym_32_unitarity_violation > 1.0, `${tag}: broken asym CG`)
  assert(p2.broken_cg_m0_w_covariance_violation > 0.4, `${tag}: broken m0 W cov`)
  assert(p2.broken_cg_m0_gauss_2t_violation > 1.0, `${tag}: broken m0 Gauss`)

  assert(p2.single_tri_dim === 27000 && p2.hinge_dim === 24300000, `${tag}: plaquette/hinge dims`)
  assert(p2.single_tri_unitarity_err < 1e-13 && p2.single_tri_gauss_2t_err < 1e-14, `${tag}: tri unit/gauss`)
  assert(p2.single_tri_dynamical_j32_pop > 0.005, `${tag}: tri dyn j=3/2 pop`)
  assert(p2.hinge_unitarity_err < 1e-13 && p2.hinge_gauss_2t_err < 1e-14, `${tag}: hinge unit/gauss`)
  assert(p2.hinge_dynamical_j32_pop > 0.01, `${tag}: hinge dyn j=3/2 pop`)
  assert(p2.hinge_comm_ub0_ub1_norm > 0.1 && p2.hinge_comm_ub_ue_norm > 0.5, `${tag}: hinge non-commutation`)

  assert(p2.single_plaquette_810000_dual_err < 1e-13, `${tag}: 810k dual err`)
  assertClose(p2.analytic_gb0_ratio_1_over_half, 8 / 3, 1e-13, `${tag}: g_B=0 ratio 8/3`)
  assertClose(p2.analytic_gb0_ratio_32_over_half, 5.0, 1e-13, `${tag}: g_B=0 ratio 5`)
  const lastCas = p2.casimir_scaling_rows[p2.casimir_scaling_rows.length - 1]!
  assert(lastCas.err_1_r1_from_8_3 < 5e-4, `${tag}: R=1 Casimir 8/3 err ${lastCas.err_1_r1_from_8_3}`)
  assert(lastCas.err_32_r1_from_5 < 1.5e-3, `${tag}: R=1 Casimir 5 err ${lastCas.err_32_r1_from_5}`)
  assert(
    lastCas.err_step_1_to_2_1_from_8_3 < 5e-4,
    `${tag}: R=1->2 j=1 Casimir 8/3 err ${lastCas.err_step_1_to_2_1_from_8_3}`,
  )
  assert(
    lastCas.err_step_1_to_2_32_from_13_3 < 5e-3,
    `${tag}: R=1->2 j=3/2 two-rail split 13/3 err ${lastCas.err_step_1_to_2_32_from_13_3}`,
  )
  if (isFull) {
    assert(p2.casimir_scaling_rows.length === 4, `full: 4 Casimir couplings`)
    assert(
      Math.abs(lastCas.step_2_to_3_ratio_1 - 8 / 3) < 3e-2,
      `full: R=2->3 j=1 glue-lump onset ratio ${lastCas.step_2_to_3_ratio_1}`,
    )
    assert(
      lastCas.err_step_2_to_3_32_from_3 < 1e-2,
      `full: R=2->3 j=3/2 pure-gauge gluon screening step ratio 3 err ${lastCas.err_step_2_to_3_32_from_3}`,
    )
  }

  assert(p2.sb_unprojected_vacuum_dim >= 15 && p2.sb_unprojected_vacuum_gauss_err < 1e-13, `${tag}: sb vac`)
  assert(p2.sb_comparison_rows.length === 3, `${tag}: 3 separations R=1..3`)
  const sb1 = p2.sb_comparison_rows[0]!
  const sb2 = p2.sb_comparison_rows[1]!
  const sb3 = p2.sb_comparison_rows[2]!
  assert(sb1.unproj_max_site_mult >= 3 && sb2.unproj_max_site_mult >= 2, `${tag}: preserves 4-valent mult`)
  assert(
    sb1.unproj_gauss_err < 1e-13 && sb2.unproj_gauss_err < 1e-13 && sb3.unproj_gauss_err < 1e-13,
    `${tag}: unproj 2T Gauss err`,
  )
  assert(!sb1.unproj_string_broken && !sb1.reduced_string_broken, `${tag}: R=1 confining in both`)
  assert(!sb2.unproj_string_broken && sb2.reduced_string_broken, `${tag}: R=2 staggered baryon selection rule`)
  assert(sb3.unproj_string_broken && sb3.reduced_string_broken, `${tag}: R=3 broken in both`)
  assert(sb3.unproj_mid_flux < 0.02 && sb3.unproj_matter_number > 1.9, `${tag}: R=3 unproj screening`)
}

// =================================================================================================
// MAIN RUNNER
// =================================================================================================

async function main(): Promise<void> {
  console.log('=================================================================================')
  console.log('MASSIVE 4D JOHNSTON PROPAGATOR & UNITARY j<=3/2 (30-DIM) 2T QUANTUM LINKS')
  console.log('=================================================================================')

  assert(existsSync(SMOKE_JSON_PATH), `Missing ${SMOKE_JSON_PATH}`)
  assert(existsSync(FULL_JSON_PATH), `Missing ${FULL_JSON_PATH}`)
  const smokeReport = JSON.parse(readFileSync(SMOKE_JSON_PATH, 'utf8')) as FullReport
  const fullReport = JSON.parse(readFileSync(FULL_JSON_PATH, 'utf8')) as FullReport
  console.log(`Parameter disclosure: ${fullReport.parameter_disclosure}`)
  console.log('')

  auditRustReport(smokeReport, false)
  auditRustReport(fullReport, true)

  const p1 = fullReport.part1_massive_causal_propagator
  const p2 = fullReport.part2_higher_spin_2t_links

  console.log('[PASS] GATE-1A: Part 1 Massive 4D Johnston K_m, K_1/H_1^(2), and K_0 Baseline (Smoke + Full)')
  console.log(
    `  K_1 quad_err=${fmtExp(p1.bessel_k1_quadrature_max_err)}, timelike_cont_err=${fmtExp(p1.bessel_timelike_continuation_max_err)}, eta_err=${fmtExp(p1.lorentz_boost_eta_err)}, free=(|T|=${fmtExp(p1.free_control_t_ren_abs)}, |S-1|=${fmtExp(p1.free_control_s_minus_1_abs)})`,
  )
  for (const b of p1.boost_invariance_n256) {
    console.log(
      `  boost ${b.boost_name.padEnd(20)}: dC=${b.causal_pair_diff}, dL=${b.link_count_diff}, dKm=${fmtExp(b.km_b_ren_drift)}, dT=${fmtExp(b.km_t_ren_drift)}, dS=${fmtExp(b.km_s_ren_drift)}, dMat=${fmtExp(b.km_sigma_mat_drift)}, dK1H1=${fmtExp(b.cont_full_b_ren_drift)}`,
    )
  }
  for (const d of p1.density_comparison) {
    console.log(
      `  N=${String(d.n_events).padStart(4)} (m=${d.ensembles}): K_m B_ren=${fmtFix(d.km_mean_b_ren_re, 5)} (SD ${fmtFix(100 * d.km_rel_rms_b_ren_re, 1)}%, SEM ${fmtFix(d.km_sem_b_ren_re, 5)}), K_0=${fmtFix(d.k0_mean_b_ren_re, 5)}, 2-sided collar=${fmtFix(d.cont_full_mean_b_ren_re, 5)} (SEM ${fmtFix(d.cont_full_sem_b_ren_re, 5)}), 1-sided chop=${fmtFix(d.cont_tl_mean_b_ren_re, 5)}, opt=${fmtExp(d.km_max_optical_err_s)}, mat_opt=${fmtExp(d.km_max_mat_optical_err)}, bad_opt=${fmtFix(d.km_min_wrong_sign_optical_err, 2)}`,
    )
  }
  console.log(
    `  Scaling (128->1024): K_m=${fmtFix(100 * p1.km_b_ren_drift_fraction, 1)}% (slope ${fmtFix(p1.km_b_ren_power_slope, 3)}, sd_slope ${fmtFix(p1.km_rms_slope_b_ren, 3)}), K_0=${fmtFix(100 * p1.k0_b_ren_drift_fraction, 1)}% (slope ${fmtFix(p1.k0_b_ren_power_slope, 3)}), 1-sided chop=${fmtFix(100 * p1.cont_tl_b_ren_drift_fraction, 1)}% (slope ${fmtFix(p1.cont_tl_b_ren_power_slope, 3)}), sharp_full_vs_tl=${fmtExp(p1.cont_sharp_full_vs_tl_max_diff)}, 2-sided/1-sided@Nmax=${fmtFix(p1.cont_full_vs_tl_nmax_suppression_ratio, 4)}`,
  )
  console.log(
    `  Fixed-clock ctrl ${p1.fixed_clock_control.lattice_name}: N=(${p1.fixed_clock_control.n_rest_sites}->${p1.fixed_clock_control.n_boosted_sites}), B_ren shift=${fmtFix(100 * p1.fixed_clock_control.relative_b_ren_shift, 2)}%, sigma_mat shift=${fmtFix(100 * p1.fixed_clock_control.relative_sigma_shift, 2)}%`,
  )
  console.log('')

  console.log('[PASS] GATE-1B: Part 2 Unitary j<=3/2 (30-Dim) 2T Quantum Links, Casimir 8/3 & 5, and Unprojected ED')
  console.log(
    `  |2T|=${p2.group_2t_order}, |D^(3/2)(2T)|=${p2.d_three_half_distinct_order}, dim_link=${p2.link_dim_30}, [L,R]=${fmtExp(p2.link30_lr_comm_err)}, W_cov=${fmtExp(p2.link30_w_covariance_err)}, W_pseudo=${fmtExp(p2.link30_w_pseudoreality_err)}`,
  )
  console.log(
    `  Sum rule (30-dim): j0=${fmtFix(p2.sum_rule_30_j0, 4)}, j1/2=${fmtFix(p2.sum_rule_30_jhalf, 4)}, j1=${fmtFix(p2.sum_rule_30_j1_restored, 4)} (RESTORED from j<=1 ${fmtFix(p2.sum_rule_14_j1_ceiling_control, 4)}), j3/2=${fmtFix(p2.sum_rule_30_j32_ceiling, 4)}`,
  )
  console.log(
    `  Edge(480): unit=${fmtExp(p2.local_hop_unitarity_err)}, 2T=${fmtExp(p2.local_hop_gauss_2t_max_err)}, dyn_j3/2=${fmtFix(p2.local_dynamical_j32_population, 4)} | broken_CG=(asym:${fmtFix(p2.broken_cg_asym_32_unitarity_violation, 4)}, m0_W:${fmtFix(p2.broken_cg_m0_w_covariance_violation, 4)}, m0_G:${fmtFix(p2.broken_cg_m0_gauss_2t_violation, 4)})`,
  )
  console.log(
    `  Tri(27000): unit=${fmtExp(p2.single_tri_unitarity_err)}, 2T=${fmtExp(p2.single_tri_gauss_2t_err)}, j3/2=${fmtFix(p2.single_tri_dynamical_j32_pop, 5)} | Hinge(24300000): unit=${fmtExp(p2.hinge_unitarity_err)}, 2T=${fmtExp(p2.hinge_gauss_2t_err)}, j3/2=${fmtFix(p2.hinge_dynamical_j32_pop, 5)}, ||[UB0,UB1]||=${fmtFix(p2.hinge_comm_ub0_ub1_norm, 4)}, ||[UB,UE]||=${fmtFix(p2.hinge_comm_ub_ue_norm, 4)}`,
  )
  console.log(
    `  Casimir (dual_810k=${fmtExp(p2.single_plaquette_810000_dual_err)}, gB0=(${fmtFix(p2.analytic_gb0_ratio_1_over_half, 6)}, ${fmtFix(p2.analytic_gb0_ratio_32_over_half, 6)})):`,
  )
  for (const r of p2.casimir_scaling_rows) {
    console.log(
      `    g_E^2=${fmtFix(r.g_e_sq, 1)}: R=1 (1/1/2=${fmtFix(r.ratio_1_r1, 6)} err=${fmtExp(r.err_1_r1_from_8_3)}, 3/2/1/2=${fmtFix(r.ratio_32_r1, 6)} err=${fmtExp(r.err_32_r1_from_5)}) | step1->2 (1:${fmtFix(r.step_1_to_2_ratio_1, 6)}, 3/2:${fmtFix(r.step_1_to_2_ratio_32, 6)} err_13/3=${fmtExp(r.err_step_1_to_2_32_from_13_3)}) | step2->3 (1:${fmtFix(r.step_2_to_3_ratio_1, 6)}, 3/2:${fmtFix(r.step_2_to_3_ratio_32, 6)} err_3=${fmtExp(r.err_step_2_to_3_32_from_3)})`,
    )
  }
  for (const r of p2.sb_comparison_rows) {
    console.log(
      `    SB R=${r.separation_r}: quenched V=${fmtFix(r.quenched_v, 4)} | unproj(dim=${r.unproj_gauss_dim},mult=${r.unproj_max_site_mult},2T=${fmtExp(r.unproj_gauss_err)}) V=${fmtFix(r.unproj_v, 4)} flux=${fmtFix(r.unproj_mid_flux, 4)} <Nq>=${fmtFix(r.unproj_matter_number, 3)} [${r.unproj_string_broken ? 'BROKEN' : 'STRING'}] | reduced(dim=${r.reduced_dim}) V=${fmtFix(r.reduced_v, 4)} flux=${fmtFix(r.reduced_mid_flux, 4)} <Nq>=${fmtFix(r.reduced_matter_number, 3)} [${r.reduced_string_broken ? 'BROKEN' : 'STRING'}]`,
    )
  }
  console.log('')

  // GATE 2: Independent Dual-Method TypeScript Cross-Checks
  const tsBes = tsBesselCheck(false)
  assert(tsBes.quadErr < 1e-12 && tsBes.contErr < 1e-13, `TS Bessel check err`)
  const tsCs = tsCausalSetMassiveBoostCheck(false)
  assert(tsCs.causalDiff === 0 && tsCs.linkDiff === 0, `TS 4D boost poset diff`)
  assert(tsCs.kmBDrift < 1e-13 && tsCs.k1H1BDrift < 1e-13, `TS 4D boost drift`)
  assert(tsCs.minEigA >= -1e-12, `TS Cutkosky PSD ${tsCs.minEigA}`)
  const ts30 = tsLink30AndCg6Audit(1.0, 1.0, false)
  assert(ts30.cg6UnitErr < 1e-14 && ts30.cg6HIntertwineErr < 1e-14, `TS CG6 unit/2T`)
  assertClose(ts30.sumRuleJ0, 2.0, 1e-13, `TS sumRule j0`)
  assertClose(ts30.sumRuleJhalf, 2.0, 1e-13, `TS sumRule j1/2`)
  assertClose(ts30.sumRuleJ1, 2.0, 1e-13, `TS sumRule j1 restored`)
  assertClose(ts30.sumRuleJ32, 0.75, 1e-13, `TS sumRule j3/2 ceiling`)
  assert(ts30.expiUnitErr < 1e-12, `TS 30-dim expi unitarity`)

  console.log('[PASS] GATE-2: Independent Dual-Method TypeScript Cross-Checks')
  console.log(
    `  TS Bessel: quad_err=${fmtExp(tsBes.quadErr)}, cont_err=${fmtExp(tsBes.contErr)} | TS 4D CS(N=20): dC=${tsCs.causalDiff}, dL=${tsCs.linkDiff}, dKm=${fmtExp(tsCs.kmBDrift)}, dK1H1=${fmtExp(tsCs.k1H1BDrift)}, min_eig=${fmtExp(tsCs.minEigA)}`,
  )
  console.log(
    `  TS 30-dim & CG6: cg6_u=${fmtExp(ts30.cg6UnitErr)}, cg6_2T=${fmtExp(ts30.cg6HIntertwineErr)}, sum=(${fmtFix(ts30.sumRuleJ0, 4)},${fmtFix(ts30.sumRuleJhalf, 4)},${fmtFix(ts30.sumRuleJ1, 4)},${fmtFix(ts30.sumRuleJ32, 4)}), expi_u=${fmtExp(ts30.expiUnitErr)}`,
  )
  console.log('')

  // GATE 3: Lean 4.35.0 Static Hygiene
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module ${LEAN_MODULE_PATH}`)
  const leanSrc = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const requiredTheorems = [
    'thm_mcph_massive_johnston_order_invariance_bphz_and_optical_unitarity',
    'thm_mcph_thirty_dim_j_le_3_2_peter_weyl_sum_rule_and_casimir_ratios',
    'thm_mcph_finite_causal_set_and_truncated_j_scope_boundary',
  ]
  for (const thm of requiredTheorems) {
    assert(leanSrc.includes(`theorem ${thm}`), `missing Lean theorem ${thm}`)
  }
  const first60 = leanSrc.split('\n').slice(0, 60).join('\n')
  assert(leanSrc.startsWith('module\n'), `Lean module must start with module`)
  assert(first60.includes('Scope:'), `Scope: docstring must appear within first 60 lines`)
  assert(first60.includes('Does not prove:'), `Does not prove: docstring must appear within first 60 lines`)
  assert(leanSrc.includes('set_option autoImplicit false'), `missing set_option autoImplicit false`)
  assert(leanSrc.includes('@[expose] public section'), `missing @[expose] public section`)

  const strippedLean = leanSrc.replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '')
  const bannedTokens: readonly [string, RegExp][] = [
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
  for (const [label, re] of bannedTokens) {
    assert(!re.test(strippedLean), `Lean module contains banned token: ${label}`)
  }

  const tempPrefixRe = /\b(?:round|track|frontier)[\s_-]*\d+\b|\br17\b/i
  const filesToScan = [LEAN_MODULE_PATH, RUST_SRC_PATH]
  if (existsSync(NOTE_PATH)) {
    const noteSrc = readFileSync(NOTE_PATH, 'utf8')
    filesToScan.push(NOTE_PATH)
    assert(!noteSrc.includes('/Users/'), `Forbidden local absolute /Users/ path in ${NOTE_PATH}`)
    const citedTheorems = Array.from(new Set(noteSrc.match(/\bthm_mcph_[A-Za-z0-9_]+\b/g) ?? []))
    assert(citedTheorems.length >= 3, `Note must cite all 3 Lean thm_mcph_* headline theorems`)
    for (const thm of citedTheorems) {
      assert(
        leanSrc.includes(`theorem ${thm}`),
        `Note cites non-existent Lean theorem ${thm} (code-vs-prose mismatch)`,
      )
    }
  }
  for (const fp of filesToScan) {
    assert(!tempPrefixRe.test(readFileSync(fp, 'utf8')), `Forbidden temp prefix in ${fp}`)
  }
  console.log(
    `[PASS] GATE-3: Lean 4.35.0 Static Hygiene (${requiredTheorems.length}/3 theorems, 0 banned tokens, 0 temp prefixes, 0 note-vs-Lean mismatches, 0 local paths)`,
  )
  console.log('')

  // GATE 4: Live Perturbed-Computation Negative-Control Mutant Suite (12/12 killed)
  const mutants: readonly MutantCase[] = [
    {
      id: 'M1',
      name: 'wrong-sign-ieps-breaks-optical-and-unitarity',
      description: 'Flipping +i*rho to -i*rho violates optical theorem and S-matrix unitarity',
      run: () => {
        const bad = tsEvalScattering(40.0, -0.0005, 0.008, true)
        assertNumericMutantRejected(bad.optErr, 0, 1e-4, 'M1-ts-opt')
        assertNumericMutantRejected(bad.unitErr, 0, 1e-4, 'M1-ts-unit')
        assertNumericMutantRejected(p1.density_comparison[0]!.km_min_wrong_sign_optical_err, 0, 1e-3, 'M1-rust-opt')
      },
    },
    {
      id: 'M2',
      name: 'free-g0-control-has-zero-scattering',
      description: 'Setting g_R=0 gives T=0 and S=1',
      run: () => {
        const free = tsEvalScattering(0.0, -0.0005, 0.008, false)
        assertNumericMutantRejected(free.tAbs, 1.0, 0.5, 'M2-ts-free-t')
        assertNumericMutantRejected(p1.free_control_t_ren_abs, 1.0, 0.5, 'M2-rust-free-t')
      },
    },
    {
      id: 'M3',
      name: 'fixed-clock-d31-breaks-boost-invariance',
      description: 'Fixed-clock 4D D_{3,1} lattice suffers >40% preferred-frame shift under Lambda_111',
      run: () => {
        assertNumericMutantRejected(p1.fixed_clock_control.relative_sigma_shift, 0, 0.05, 'M3-rust-sigma')
        assertNumericMutantRejected(p1.fixed_clock_control.relative_b_ren_shift, 0, 0.05, 'M3-rust-bren')
      },
    },
    {
      id: 'M4',
      name: 'one-sided-lightcone-collar-chop-diverges',
      description: 'Chopping the +i eps^2 lightcone collar to sigma < 0 creates an uncompensated N^{+1/2} boundary artifact (+197.9%)',
      run: () => {
        assertNumericMutantRejected(p1.cont_tl_b_ren_power_slope, 0.0, 0.2, 'M4-tl-slope')
        assertNumericMutantRejected(p1.cont_tl_b_ren_drift_fraction, 0.0, 0.5, 'M4-tl-drift')
      },
    },
    {
      id: 'M5',
      name: 'j-le-1-truncation-drops-j1-sum-rule-to-2-3',
      description: 'Dropping j=3/2 drops the j=1 Peter-Weyl sum rule from 2.0 to 2/3',
      run: () => {
        const trunc = tsLink30AndCg6Audit(1.0, 1.0, true)
        assertNumericMutantRejected(trunc.sumRuleJ1, 2.0, 0.1, 'M5-ts-j1-sumrule')
        assertNumericMutantRejected(p2.sum_rule_14_j1_ceiling_control, 2.0, 0.1, 'M5-rust-j1-sumrule')
      },
    },
    {
      id: 'M6',
      name: 'broken-asymmetric-3-2-cg-breaks-unitarity',
      description: 'Asymmetric 1.25x scaling of 1->3/2 breaks exp(i g H) unitarity in TS 30-dim and Rust 480-dim',
      run: () => {
        const bad = tsLink30AndCg6Audit(1.0, 1.25, false)
        assertNumericMutantRejected(bad.expiUnitErr, 0, 1e-4, 'M6-ts-asym-unit')
        assertNumericMutantRejected(p2.broken_cg_asym_32_unitarity_violation, 0, 1e-4, 'M6-rust-asym-unit')
      },
    },
    {
      id: 'M7',
      name: 'corrupted-m0-cg-breaks-cg6-and-2t-gauss-law',
      description: 'Perturbing CG row by 1.25x breaks 6x6 CG unitarity, 2T H-intertwining, and 480-dim Gauss law',
      run: () => {
        const bad = tsLink30AndCg6Audit(1.25, 1.0, false)
        assertNumericMutantRejected(bad.cg6UnitErr, 0, 1e-4, 'M7-ts-cg6-unit')
        assertNumericMutantRejected(bad.cg6HIntertwineErr, 0, 1e-4, 'M7-ts-cg6-2t')
        assertNumericMutantRejected(p2.broken_cg_m0_gauss_2t_violation, 0, 1e-4, 'M7-rust-gauss')
      },
    },
    {
      id: 'M8',
      name: 'zeroing-j3-2-sector-collapses-sum-rule-ceiling',
      description: 'Zeroing j=3/2 rows in 30-dim W collapses j=3/2 sum rule from 0.75 to 0.0',
      run: () => {
        const z = tsLink30AndCg6Audit(1.0, 1.0, true)
        assertNumericMutantRejected(z.sumRuleJ32, 0.75, 0.1, 'M8-ts-j32-zero')
      },
    },
    {
      id: 'M9',
      name: 'wrong-sign-timelike-hankel-continuation-fails',
      description: 'Flipping sign of Y_1 in K_1(ix) = -(pi/2)(J_1 - i Y_1) breaks analytic continuation',
      run: () => {
        const bad = tsBesselCheck(true)
        assertNumericMutantRejected(bad.contErr, 0, 1e-3, 'M9-ts-hankel-sign')
      },
    },
    {
      id: 'M10',
      name: 'wrong-mass-sign-in-johnston-resolvent-shifts-bubble',
      description: 'Flipping +m^2/rho to -m^2/rho in (I + (m^2/rho) K_0) K_m = K_0 shifts massive B_ren',
      run: () => {
        const bad = tsCausalSetMassiveBoostCheck(true)
        assertNumericMutantRejected(bad.kmVsBadDiff, 0, 1e-7, 'M10-ts-resolvent-sign')
      },
    },
    {
      id: 'M11',
      name: 'quenched-3link-chain-lacks-string-breaking-at-r3',
      description: 'Quenched 3-link chain remains confining (V=4.5, flux=0.75) vs unprojected dynamical breaking',
      run: () => {
        const sb3 = p2.sb_comparison_rows[2]!
        assertMutantRejected(() => sb3.quenched_mid_flux < 0.25, 'M11-quenched-flux')
        assertNumericMutantRejected(sb3.quenched_v, sb3.unproj_v, 1.0, 'M11-quenched-v')
      },
    },
    {
      id: 'M12',
      name: 'reduced-chain-violates-staggered-baryon-selection-at-r2',
      description: 'Reduced effective chain spuriously breaks at even-even R=2 where unprojected staggered ED stays confining',
      run: () => {
        const sb2 = p2.sb_comparison_rows[1]!
        assertMutantRejected(() => sb2.reduced_mid_flux > 0.5, 'M12-reduced-r2-flux')
        assertNumericMutantRejected(sb2.reduced_matter_number, sb2.unproj_matter_number, 1.0, 'M12-reduced-vs-unproj-nq')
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
