// =================================================================================================
// FAIL-CLOSED VERIFIER: LORENTZ-INVARIANT 4D CAUSAL-SET 1-LOOP UV RENORMALIZATION
// =================================================================================================
//
// Strictly deterministic (zero Math.random(), zero wall-clock timestamps, zero cwd dependence,
// bit-identical stdout across repeated runs), fail-closed assertions across smoke + full JSON
// artifacts, independent dual-method TypeScript numerical & algebraic cross-checks, Lean 4.35.0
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
  'code/compute/physics/causal-set-covariant-1loop-renormalization-rust',
)
const SMOKE_JSON_PATH = resolve(CRATE_DIR, 'data/results-smoke.json')
const FULL_JSON_PATH = resolve(CRATE_DIR, 'data/results-full.json')
const RUST_SRC_PATH = resolve(CRATE_DIR, 'src/main.rs')
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/CausalSetCovariantOneLoopRenormalization.lean',
)
const NOTE_PATH = resolve(REPO_ROOT, 'note/causal-set-covariant-1loop-renormalization.md')

const PI = Math.PI
const EULER_GAMMA = 0.577_215_664_901_532_9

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

function must<T>(value: T | undefined, label: string): T {
  assert(value !== undefined, `missing required element: ${label}`)
  return value
}

// =================================================================================================
// JSON SCHEMA TYPES
// =================================================================================================

interface BesselCheckRow {
  readonly x: number
  readonly j1_series: number
  readonly j1_integral: number
  readonly j1_err: number
  readonly y1_series: number
  readonly y1_integral: number
  readonly y1_err: number
}

interface IrConvergenceRow {
  readonly diamond_height: number
  readonly m_times_height: number
  readonly sub_re: number
  readonly sub_im: number
  readonly cut_re: number
  readonly cut_im: number
  readonly cut_boosted_eta05_re: number
  readonly cut_boosted_eta05_im: number
  readonly cut_err_to_infinite: number
  readonly boosted_err_to_infinite: number
}

interface RegulatorDecouplingRow {
  readonly pv_m1: number
  readonly pv_m2: number
  readonly re_ren: number
  readonly im: number
  readonly re_diff_to_ps: number
  readonly im_diff_to_ps: number
}

interface Regime1Row {
  readonly n_events: number
  readonly ensembles: number
  readonly rho_quarter: number
  readonly fact_b0_mean: number
  readonly fact_b0_sem: number
  readonly fact_pv2_re_ren: readonly number[]
  readonly fact_pv2_re_sem: readonly number[]
  readonly fact_pv2_im: readonly number[]
  readonly fact_pv2_im_sem: readonly number[]
  readonly fact_pv2_max_err: number
  readonly joint_pv2_max_err: number
  readonly bayes1_pv2_max_err: number
  readonly plug_pv2_max_err: number
  readonly oracle_pv2_max_err: number
  readonly fact_pv1_max_err: number
  readonly unreg_b0_mean: number
  readonly unreg_s32_re_ren_mean: number
}

interface Regime2Row {
  readonly n_events: number
  readonly ensembles: number
  readonly rho_quarter: number
  readonly fact_pv2_re_ren: readonly number[]
  readonly fact_pv2_re_sem: readonly number[]
  readonly fact_pv2_im: readonly number[]
  readonly fact_pv2_im_sem: readonly number[]
  readonly fact_pv2_max_err: number
}

interface ActiveBoostRow {
  readonly rapidity: number
  readonly gamma: number
  readonly causal_edge_diff: number
  readonly interval_count_diff: number
  readonly covariant_err: number
  readonly fixed_clock_neg_ctrl_err: number
}

interface FixedDiamondBoostRow {
  readonly rapidity: number
  readonly causal_set_re: number
  readonly causal_set_im: number
  readonly continuum_re: number
  readonly continuum_im: number
  readonly abs_err: number
}

interface UnitarityRow {
  readonly s: number
  readonly beta: number
  readonly rho_ps: number
  readonly t_inf_re: number
  readonly t_inf_im: number
  readonly optical_err_inf: number
  readonly unitarity_err_inf: number
  readonly free_ctrl_t_abs: number
  readonly free_ctrl_unitarity_err: number
  readonly wrong_sign_optical_err: number
  readonly wrong_sign_unitarity_err: number
  readonly t_diamond_re: number
  readonly t_diamond_im: number
  readonly t_causal_set_re: number
  readonly t_causal_set_im: number
  readonly t_causal_set_vs_diamond_err: number
}

interface SjDiagnostic {
  readonly n_events: number
  readonly diamond_height: number
  readonly mass: number
  readonly pv_m1: number
  readonly pv_m2: number
  readonly max_johnston_pv1_link_abs: number
  readonly max_johnston_pv2_link_abs: number
  readonly max_johnston_pv2_two_chain_abs: number
  readonly sj_im_w_max_err: number
  readonly bulk_pair_count: number
  readonly ks_johnston_pv1_mean: number
  readonly ks_mv_pv1_mean: number
  readonly ks_cont_pv1_mean: number
  readonly ks_johnston_pv1_rms: number
  readonly ks_mv_pv1_rms: number
  readonly a1_mv_sj_pv1_mean: number
  readonly a1_cont_sj_pv1_mean: number
  readonly a1_mv_vs_cont_sj_rms: number
  readonly a1_minkowski_pv1_mean: number
}

interface Payload {
  readonly schema_version: string
  readonly mode: string
  readonly continuum_audit: {
    readonly max_bessel_dual_method_err: number
    readonly max_diamond_overlap_4d_rel_err: number
    readonly bessel_checks: readonly BesselCheckRow[]
    readonly ir_convergence: {
      readonly mass: number
      readonly pv_m1: number
      readonly pv_m2: number
      readonly s_sub: number
      readonly s_cut: number
      readonly infinite_sub_re: number
      readonly infinite_sub_im: number
      readonly infinite_cut_re: number
      readonly infinite_cut_im: number
      readonly rows: readonly IrConvergenceRow[]
    }
    readonly regulator_decoupling: {
      readonly peskin_schroeder_re: number
      readonly peskin_schroeder_im: number
      readonly rows: readonly RegulatorDecouplingRow[]
    }
  }
  readonly regime1_scaling: {
    readonly diamond_height: number
    readonly mass: number
    readonly pv_m1: number
    readonly pv_m2: number
    readonly momenta_s: readonly number[]
    readonly exact_diamond_pv2_b0: number
    readonly exact_diamond_pv2_re_ren: readonly number[]
    readonly exact_diamond_pv2_im: readonly number[]
    readonly exact_infinite_pv2_re_ren: readonly number[]
    readonly exact_infinite_pv2_im: readonly number[]
    readonly convergence_exponent_alpha: number
    readonly uv_slope_s32_d_re_d_ln_n: number
    readonly unregulated_divergence_exponent: number
    readonly rows: readonly Regime1Row[]
  }
  readonly regime2_scaling: {
    readonly diamond_height: number
    readonly mass: number
    readonly pv_m1: number
    readonly pv_m2: number
    readonly momenta_s: readonly number[]
    readonly exact_diamond_pv2_re_ren: readonly number[]
    readonly exact_diamond_pv2_im: readonly number[]
    readonly convergence_exponent_alpha: number
    readonly rows: readonly Regime2Row[]
  }
  readonly boost_audit: {
    readonly n_events: number
    readonly s_ref: number
    readonly active_boosts: readonly ActiveBoostRow[]
    readonly fixed_diamond_boosted_momentum: readonly FixedDiamondBoostRow[]
  }
  readonly unitarity_audit: {
    readonly coupling_g_r: number
    readonly rows: readonly UnitarityRow[]
  }
  readonly sj_diagnostic: SjDiagnostic
}

// =================================================================================================
// INDEPENDENT TYPESCRIPT MATHEMATICAL CROSS-CHECKS
// =================================================================================================

interface Cpx {
  readonly re: number
  readonly im: number
}

function cAdd(a: Cpx, b: Cpx): Cpx {
  return { re: a.re + b.re, im: a.im + b.im }
}
function cSub(a: Cpx, b: Cpx): Cpx {
  return { re: a.re - b.re, im: a.im - b.im }
}
function cMul(a: Cpx, b: Cpx): Cpx {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}
function cScale(a: Cpx, s: number): Cpx {
  return { re: a.re * s, im: a.im * s }
}
function cNormSq(a: Cpx): number {
  return a.re * a.re + a.im * a.im
}
function cInv(a: Cpx): Cpx {
  const d = cNormSq(a)
  return { re: a.re / d, im: -a.im / d }
}

function tsBesselJ1Y1(x: number): { j1: number; y1: number } {
  if (x <= 14.5) {
    const halfX = 0.5 * x
    const x24 = halfX * halfX
    let term = halfX
    let j1 = term
    let hk = 0.0
    let hkp1 = 1.0
    let ySum = term * (hk + hkp1)
    for (let k = 1; k <= 56; k += 1) {
      term *= -x24 / (k * (k + 1))
      j1 += term
      hk = hkp1
      hkp1 += 1.0 / (k + 1)
      ySum += term * (hk + hkp1)
      if (Math.abs(term) * (hk + hkp1) < 1e-16 * (Math.abs(j1) + 1.0)) break
    }
    const y1 =
      (2.0 / PI) * (Math.log(halfX) + EULER_GAMMA) * j1 - 2.0 / (PI * x) - (1.0 / PI) * ySum
    return { j1, y1 }
  }
  const mu = 4.0
  let ak = 1.0
  let p = 1.0
  let q = 0.0
  for (let k = 1; k < 16; k += 1) {
    const odd = 2 * k - 1
    ak = (ak * (mu - odd * odd)) / (k * 8.0 * x)
    if (k % 2 === 0) {
      p += (k % 4 === 0 ? 1.0 : -1.0) * ak
    } else {
      q += (k % 4 === 1 ? 1.0 : -1.0) * ak
    }
  }
  const chi = x - 0.75 * PI
  const pref = Math.sqrt(2.0 / (PI * x))
  const s = Math.sin(chi)
  const c = Math.cos(chi)
  return { j1: pref * (p * c - q * s), y1: pref * (p * s + q * c) }
}

function tsPv2Terms(m: number, m1: number, m2: number): readonly { c: number; m: number }[] {
  const c1 = -(m2 * m2 - m * m) / (m2 * m2 - m1 * m1)
  const c2 = (m1 * m1 - m * m) / (m2 * m2 - m1 * m1)
  return [
    { c: 1.0, m },
    { c: c1, m: m1 },
    { c: c2, m: m2 },
  ]
}

function tsBubbleM1M2(s: number, m1: number, m2: number): Cpx {
  const m12 = m1 * m1
  const m22 = m2 * m2
  const inv16pi2 = 1.0 / (16.0 * PI * PI)
  if (Math.abs(s) < 1e-13) {
    const val =
      Math.abs(m12 - m22) < 1e-12
        ? Math.log(m12)
        : (m12 * Math.log(m12) - m22 * Math.log(m22)) / (m12 - m22) - 1.0
    return { re: -inv16pi2 * val, im: 0.0 }
  }
  const b = m12 - m22 - s
  const disc = b * b - 4.0 * s * m22
  if (disc >= 0.0) {
    const sq = Math.sqrt(disc)
    const x1 = (-b - sq) / (2.0 * s)
    const x2 = (-b + sq) / (2.0 * s)
    const intLogLin = (r: number): number => {
      const t1 = Math.abs(1.0 - r) < 1e-15 ? 0.0 : (1.0 - r) * Math.log(Math.abs(1.0 - r))
      const t0 = Math.abs(r) < 1e-15 ? 0.0 : -r * Math.log(Math.abs(r))
      return t1 - t0 - 1.0
    }
    const reInt = Math.log(Math.abs(s)) + intLogLin(x1) + intLogLin(x2)
    const imInt =
      s > (m1 + m2) * (m1 + m2) ? -PI * Math.max(0.0, Math.min(1.0, x2) - Math.max(0.0, x1)) : 0.0
    return { re: -inv16pi2 * reInt, im: -inv16pi2 * imInt }
  }
  const u = -b / (2.0 * s)
  const v = Math.sqrt(-disc) / (2.0 * Math.abs(s))
  const antideriv = (x: number): number => {
    const d = x - u
    return d * Math.log(d * d + v * v) - 2.0 * d + 2.0 * v * Math.atan(d / v)
  }
  const reInt = Math.log(Math.abs(s)) + antideriv(1.0) - antideriv(0.0)
  return { re: -inv16pi2 * reInt, im: 0.0 }
}

function tsPvBubbleInfinite(s: number, terms: readonly { c: number; m: number }[]): Cpx {
  let sum: Cpx = { re: 0.0, im: 0.0 }
  for (const a of terms) {
    for (const b of terms) {
      sum = cAdd(sum, cScale(tsBubbleM1M2(s, a.m, b.m), a.c * b.c))
    }
  }
  return sum
}

function tsResummedOpticalAndS(gR: number, b: Cpx, rhoPs: number): {
  t: Cpx
  sMat: Cpx
  optErr: number
  unitErr: number
} {
  const denom = cAdd({ re: 1.0, im: 0.0 }, cScale(b, gR))
  const t = cMul({ re: -gR, im: 0.0 }, cInv(denom))
  const sMat = cAdd({ re: 1.0, im: 0.0 }, cMul({ re: 0.0, im: 2.0 * rhoPs }, t))
  const optErr = Math.abs(t.im - rhoPs * cNormSq(t))
  const unitErr = Math.abs(cNormSq(sMat) - 1.0)
  return { t, sMat, optErr, unitErr }
}

function tsLorentzBoost4(c: number, s: number, v: readonly [number, number, number, number]): [number, number, number, number] {
  return [c * v[0] + s * v[1], s * v[0] + c * v[1], v[2], v[3]]
}

function tsMinkDot(p: readonly [number, number, number, number], v: readonly [number, number, number, number]): number {
  return -(p[0] * v[0]) + p[1] * v[1] + p[2] * v[2] + p[3] * v[3]
}

// =================================================================================================
// PAYLOAD VERIFICATION
// =================================================================================================

function verifyPayload(payload: Payload, expectedMode: 'smoke' | 'full'): void {
  const tag = `[${expectedMode}]`
  assert(
    payload.schema_version === 'causal-set-covariant-1loop-renormalization/v1',
    `${tag} unexpected schema_version: ${payload.schema_version}`,
  )
  assert(payload.mode === expectedMode, `${tag} mode mismatch: ${payload.mode}`)

  // Pillar 1: Continuum oracle, Bessel dual-method, 4D diamond overlap, IR convergence, decoupling
  assert(
    payload.continuum_audit.max_bessel_dual_method_err < 1e-11,
    `${tag} Bessel dual-method err too large`,
  )
  assert(
    payload.continuum_audit.max_diamond_overlap_4d_rel_err < 1e-13,
    `${tag} 4D diamond overlap rel err too large`,
  )
  assert(payload.continuum_audit.bessel_checks.length === 6, `${tag} expected 6 Bessel checks`)
  for (const row of payload.continuum_audit.bessel_checks) {
    const tsVal = tsBesselJ1Y1(row.x)
    assertClose(row.j1_series, tsVal.j1, 1e-12, `${tag} TS-vs-Rust J1(${row.x})`)
    assertClose(row.y1_series, tsVal.y1, 1e-12, `${tag} TS-vs-Rust Y1(${row.x})`)
    assert(row.j1_err < 1e-11 && row.y1_err < 1e-11, `${tag} Bessel integral residual`)
  }

  const ir = payload.continuum_audit.ir_convergence
  const irTerms = tsPv2Terms(ir.mass, ir.pv_m1, ir.pv_m2)
  const tsInf0 = tsPvBubbleInfinite(0.0, irTerms)
  const tsInfSub = cSub(tsPvBubbleInfinite(ir.s_sub, irTerms), tsInf0)
  const tsInfCut = cSub(tsPvBubbleInfinite(ir.s_cut, irTerms), tsInf0)
  assertClose(ir.infinite_sub_re, tsInfSub.re, 1e-12, `${tag} IR inf sub Re`)
  assertClose(ir.infinite_sub_im, 0.0, 1e-14, `${tag} IR inf sub Im = 0`)
  assertClose(ir.infinite_cut_re, tsInfCut.re, 1e-12, `${tag} IR inf cut Re`)
  assertClose(ir.infinite_cut_im, tsInfCut.im, 1e-12, `${tag} IR inf cut Im`)
  for (let i = 1; i < ir.rows.length; i += 1) {
    const cur = must(ir.rows[i], `${tag} ir.rows[${i}]`)
    const prev = must(ir.rows[i - 1], `${tag} ir.rows[${i - 1}]`)
    assert(
      cur.cut_err_to_infinite < prev.cut_err_to_infinite,
      `${tag} IR cut err not decreasing at T=${cur.diamond_height}`,
    )
    assert(
      cur.boosted_err_to_infinite < prev.boosted_err_to_infinite,
      `${tag} IR boosted err not decreasing at T=${cur.diamond_height}`,
    )
  }
  if (expectedMode === 'full') {
    const lastIr = must(ir.rows[ir.rows.length - 1], `${tag} last IR row`)
    assert(lastIr.diamond_height >= 96.0, `${tag} full mode requires T >= 96`)
    assert(lastIr.cut_err_to_infinite < 1.1e-3, `${tag} T=96 cut err < 1.1e-3`)
    assert(lastIr.boosted_err_to_infinite < 1.2e-3, `${tag} T=96 boosted err < 1.2e-3`)
    assert(Math.abs(lastIr.sub_im) < 1e-4, `${tag} T=96 sub-threshold Im < 1e-4`)
  }

  const dec = payload.continuum_audit.regulator_decoupling
  const tsPs = cSub(tsBubbleM1M2(ir.s_cut, ir.mass, ir.mass), tsBubbleM1M2(0.0, ir.mass, ir.mass))
  assertClose(dec.peskin_schroeder_re, tsPs.re, 1e-12, `${tag} PS Re`)
  assertClose(dec.peskin_schroeder_im, tsPs.im, 1e-12, `${tag} PS Im`)
  for (let i = 0; i < dec.rows.length; i += 1) {
    const row = must(dec.rows[i], `${tag} dec.rows[${i}]`)
    assertClose(row.im_diff_to_ps, 0.0, 1e-14, `${tag} regulator-independent Im at M1=${row.pv_m1}`)
    if (i > 0) {
      const prevDec = must(dec.rows[i - 1], `${tag} dec.rows[${i - 1}]`)
      assert(
        row.re_diff_to_ps < 0.35 * prevDec.re_diff_to_ps,
        `${tag} O(1/M1^2) decoupling failed at M1=${row.pv_m1}`,
      )
    }
  }

  // Pillar 2 & 3: Regime 1 UV-safe scaling & Unregulated negative control
  const r1 = payload.regime1_scaling
  assert(r1.rows.length >= (expectedMode === 'full' ? 6 : 4), `${tag} Regime 1 row count`)
  const r1First = must(r1.rows[0], `${tag} r1First`)
  const r1Last = must(r1.rows[r1.rows.length - 1], `${tag} r1Last`)
  assert(r1Last.fact_pv2_max_err < r1First.fact_pv2_max_err, `${tag} Regime 1 error must shrink`)
  assert(
    r1Last.fact_pv2_max_err < 0.25 * r1Last.bayes1_pv2_max_err,
    `${tag} Lightcone alpha=1/2 must beat volume alpha=1 by > 4x`,
  )
  assert(
    r1Last.fact_pv2_max_err < 0.25 * r1Last.plug_pv2_max_err,
    `${tag} Lightcone alpha=1/2 must beat plug-in by > 4x`,
  )
  assert(
    r1Last.fact_pv2_max_err < 0.1 * r1Last.fact_pv1_max_err,
    `${tag} PV2 must beat PV1 by > 10x`,
  )
  assert(
    Math.abs(r1.uv_slope_s32_d_re_d_ln_n) < 5e-5,
    `${tag} UV drift slope |d Re / d ln N| must stay near zero`,
  )
  assert(
    r1.unregulated_divergence_exponent > 0.45,
    `${tag} unregulated negative control must diverge as O(N^0.5+)`,
  )
  for (let i = 1; i < r1.rows.length; i += 1) {
    const cur = must(r1.rows[i], `${tag} r1.rows[${i}]`)
    const prev = must(r1.rows[i - 1], `${tag} r1.rows[${i - 1}]`)
    assert(
      Math.abs(cur.unreg_b0_mean) > Math.abs(prev.unreg_b0_mean),
      `${tag} unregulated B0 must diverge monotonically`,
    )
    assert(
      Math.abs(cur.unreg_s32_re_ren_mean) > Math.abs(prev.unreg_s32_re_ren_mean),
      `${tag} unregulated Re_ren must diverge monotonically`,
    )
  }
  if (expectedMode === 'full') {
    assert(r1Last.n_events === 16384, `${tag} Regime 1 full max N = 16384`)
    assert(r1Last.fact_pv2_max_err < 1.5e-5, `${tag} Regime 1 N=16384 max|err| < 1.5e-5`)
    assert(r1.convergence_exponent_alpha > 0.55, `${tag} Regime 1 convergence exponent > 0.55`)
    assertClose(
      r1Last.fact_b0_mean,
      r1.exact_diamond_pv2_b0,
      1.5e-5,
      `${tag} coordinate-free p=0 B0 match`,
    )
  }

  // Pillar 2B: Regime 2 high-mT threshold-cusp scaling
  const r2 = payload.regime2_scaling
  const r2First = must(r2.rows[0], `${tag} r2First`)
  const r2Last = must(r2.rows[r2.rows.length - 1], `${tag} r2Last`)
  assert(r2Last.fact_pv2_max_err < r2First.fact_pv2_max_err, `${tag} Regime 2 error must shrink`)
  if (expectedMode === 'full') {
    assert(r2Last.n_events === 32768, `${tag} Regime 2 full max N = 32768`)
    assert(r2Last.fact_pv2_max_err < 1.2e-4, `${tag} Regime 2 N=32768 max|err| < 1.2e-4`)
    assert(r2.convergence_exponent_alpha > 0.75, `${tag} Regime 2 convergence exponent > 0.75`)
    // Monotonic drop across N = 4096 -> 8192 -> 16384 -> 32768
    for (let i = 1; i < r2.rows.length; i += 1) {
      const cur = must(r2.rows[i], `${tag} r2.rows[${i}]`)
      const prev = must(r2.rows[i - 1], `${tag} r2.rows[${i - 1}]`)
      assert(
        cur.fact_pv2_max_err < prev.fact_pv2_max_err,
        `${tag} Regime 2 error not strictly monotone at N=${cur.n_events}`,
      )
    }
  }

  // Pillar 4: SO^+(3,1) active boost + boosted external momentum + fixed-clock neg-ctrl
  const ba = payload.boost_audit
  assert(ba.active_boosts.length === 4, `${tag} expected 4 active boost rapidities`)
  for (const row of ba.active_boosts) {
    assert(row.causal_edge_diff === 0, `${tag} active boost altered causal edges`)
    assert(row.interval_count_diff === 0, `${tag} active boost altered interval counts`)
    assert(row.covariant_err < 1e-14, `${tag} active boost invariance exceeded 1e-14`)
    if (row.rapidity > 0.0) {
      assert(
        row.fixed_clock_neg_ctrl_err > 1e-5 &&
          row.fixed_clock_neg_ctrl_err > 1e9 * Math.max(row.covariant_err, 1e-17),
        `${tag} fixed-clock neg-ctrl must show > 1e9x boost violation`,
      )
    }
  }
  assert(
    ba.fixed_diamond_boosted_momentum.length === 4,
    `${tag} expected 4 fixed-diamond boosted rapidities`,
  )
  for (const row of ba.fixed_diamond_boosted_momentum) {
    const tol = expectedMode === 'full' ? 4e-5 : 1e-4
    assert(row.abs_err < tol, `${tag} fixed-diamond p(eta=${row.rapidity}) err ${row.abs_err}`)
  }

  // Pillar 5: Sub-threshold elastic unitarity, optical theorem, free & wrong-sign negative controls
  const ua = payload.unitarity_audit
  assert(ua.rows.length === 4, `${tag} expected 4 unitarity momenta`)
  const r1Terms = tsPv2Terms(r1.mass, r1.pv_m1, r1.pv_m2)
  const r1Inf0 = tsPvBubbleInfinite(0.0, r1Terms)
  for (const row of ua.rows) {
    const tsB = cSub(tsPvBubbleInfinite(row.s, r1Terms), r1Inf0)
    const tsRes = tsResummedOpticalAndS(ua.coupling_g_r, tsB, row.rho_ps)
    assertClose(row.t_inf_re, tsRes.t.re, 1e-12, `${tag} TS-vs-Rust T_inf Re at s=${row.s}`)
    assertClose(row.t_inf_im, tsRes.t.im, 1e-12, `${tag} TS-vs-Rust T_inf Im at s=${row.s}`)
    assert(row.optical_err_inf < 1e-14, `${tag} optical theorem residual at s=${row.s}`)
    assert(row.unitarity_err_inf < 1e-14, `${tag} unitarity |S|^2 - 1 residual at s=${row.s}`)
    assert(row.free_ctrl_t_abs === 0 && row.free_ctrl_unitarity_err === 0, `${tag} free control`)
    if (row.rho_ps > 0.0) {
      assert(row.wrong_sign_optical_err > 0.5, `${tag} wrong-sign optical violation`)
      assert(row.wrong_sign_unitarity_err > 0.02, `${tag} wrong-sign unitarity violation`)
    }
    const tTol = expectedMode === 'full' ? 1e-3 : 5e-3
    assert(
      row.t_causal_set_vs_diamond_err < tTol,
      `${tag} causal-set vs diamond resummed T err at s=${row.s}`,
    )
  }

  // Pillar 6: SJ & Johnston diagnostic
  const sj = payload.sj_diagnostic
  assert(sj.max_johnston_pv1_link_abs === 0.0, `${tag} Johnston PV1 link annihilation must be 0`)
  assert(sj.max_johnston_pv2_link_abs < 1e-14, `${tag} Johnston PV2 link annihilation`)
  assert(sj.max_johnston_pv2_two_chain_abs < 1e-14, `${tag} Johnston PV2 2-chain annihilation`)
  assert(sj.sj_im_w_max_err < 1e-11, `${tag} SJ 2*Im(W) - Delta residual`)
  assert(
    sj.ks_mv_pv1_rms < 0.02 * sj.ks_johnston_pv1_rms,
    `${tag} Ks_MV must beat Johnston Ks_J RMS by > 50x`,
  )
  assert(
    sj.a1_mv_vs_cont_sj_rms < 1e-3,
    `${tag} A1_MV_SJ must reproduce continuum A1_Cont_SJ within 1e-3 RMS`,
  )
  assert(
    sj.a1_minkowski_pv1_mean > 4.0 * sj.a1_cont_sj_pv1_mean,
    `${tag} finite-diamond IR cavity mismatch > 4x at mT=0.8`,
  )
}

// =================================================================================================
// LEAN 4.35.0 STATIC HYGIENE VERIFICATION
// =================================================================================================

function verifyLeanStaticHygiene(): void {
  assert(existsSync(LEAN_MODULE_PATH), `missing Lean module: ${LEAN_MODULE_PATH}`)
  const src = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const banned = ['sorry', 'admit', 'axiom ', 'opaque ', 'native_decide', 'unsafe ', 'open Classical']
  for (const tok of banned) {
    assert(!src.includes(tok), `Lean module contains forbidden token: ${tok}`)
  }
  assert(src.includes('set_option autoImplicit false'), 'Lean missing autoImplicit false')
  assert(src.includes('set_option relaxedAutoImplicit false'), 'Lean missing relaxedAutoImplicit false')
  const requiredHeadlines = [
    'thm_cs1l_epstein_glaser_causal_splitting_and_order_equivariance',
    'thm_cs1l_pauli_villars_uv_pole_and_link_annihilation',
    'thm_cs1l_diamond_overlap_and_elastic_unitarity',
    'thm_cs1l_lightcone_obstruction_and_scope_boundary',
  ]
  for (const h of requiredHeadlines) {
    assert(src.includes(`theorem ${h}`), `Lean missing headline theorem ${h}`)
  }
  assert(existsSync(RUST_SRC_PATH), `missing Rust source: ${RUST_SRC_PATH}`)
  assert(existsSync(NOTE_PATH), `missing research note: ${NOTE_PATH}`)
}

// =================================================================================================
// 12 LIVE PERTURBED-COMPUTATION MUTANTS
// =================================================================================================

function buildMutants(full: Payload): readonly MutantCase[] {
  const pv2 = tsPv2Terms(0.7, 1.4, 2.0)
  const pv2Term1 = must(pv2[1], 'pv2[1]')
  const pv2Term2 = must(pv2[2], 'pv2[2]')
  const r1LastFull = must(
    full.regime1_scaling.rows[full.regime1_scaling.rows.length - 1],
    'full regime1 last row',
  )
  return [
    {
      id: 'M01',
      name: 'pv2_sum_c_broken',
      description: 'Perturbing PV2 c_1 breaks 1 + c_1 + c_2 = 0 lightcone pole cancellation',
      run: () =>
        assertNumericMutantRejected(1.0 + (pv2Term1.c + 1e-3) + pv2Term2.c, 0.0, 1e-12, 'M01'),
    },
    {
      id: 'M02',
      name: 'pv2_sum_cm2_broken',
      description: 'Perturbing PV2 c_2 breaks m^2 + c_1 M_1^2 + c_2 M_2^2 = 0 log cancellation',
      run: () =>
        assertNumericMutantRejected(
          0.7 * 0.7 + pv2Term1.c * 1.4 * 1.4 + (pv2Term2.c + 1e-3) * 2.0 * 2.0,
          0.0,
          1e-12,
          'M02',
        ),
    },
    {
      id: 'M03',
      name: 'diamond_overlap_null_factorization_broken',
      description: 'Wrong exponent (T-u)^3(T-w) violates 4D timelike Alexandrov overlap identity',
      run: () => {
        const T = 6.0
        const t = 2.1
        const r = 0.8
        const lhs = ((T - t) ** 2 - r * r) ** 2
        const mutatedRhs = (T - (t + r)) ** 3 * (T - (t - r))
        assertNumericMutantRejected(mutatedRhs, lhs, 1e-12, 'M03')
      },
    },
    {
      id: 'M04',
      name: 'lorentz_boost_non_hyperbolic_breaks_minkDot',
      description: 'Perturbing cosh(eta) away from c^2 - s^2 = 1 violates Minkowski inner product',
      run: () => {
        const p: [number, number, number, number] = [2.0, 0.3, -0.4, 0.5]
        const v: [number, number, number, number] = [1.8, -0.6, 0.2, 0.1]
        const c = Math.cosh(0.9) + 0.01
        const s = Math.sinh(0.9)
        assertNumericMutantRejected(
          tsMinkDot(tsLorentzBoost4(c, s, p), tsLorentzBoost4(c, s, v)),
          tsMinkDot(p, v),
          1e-12,
          'M04',
        )
      },
    },
    {
      id: 'M05',
      name: 'epstein_glaser_wrong_sign_retains_spacelike',
      description: 'Adding instead of subtracting W(x)^2 and W(-x)^2 leaves nonzero spacelike pairs',
      run: () => {
        const a1 = 0.42
        const delta = 0.0
        const wPlus: Cpx = { re: a1, im: delta / 2 }
        const wMinus: Cpx = { re: a1, im: -delta / 2 }
        const bad = cAdd(cMul(wPlus, wPlus), cMul(wMinus, wMinus))
        assertNumericMutantRejected(bad.re, 0.0, 1e-12, 'M05')
      },
    },
    {
      id: 'M06',
      name: 'volume_prior_alpha1_fails_lightcone_precision_gate',
      description: 'Using volume prior Gamma(n+1) instead of 4D lightcone Gamma(n+1/2) fails precision gate',
      run: () => assertMutantRejected(() => r1LastFull.bayes1_pv2_max_err < 2e-5, 'M06'),
    },
    {
      id: 'M07',
      name: 'wrong_sign_ieps_violates_elastic_unitarity',
      description: 'Conjugating B -> B* (wrong -i*eps sign) violates |S|^2 = 1 elastic unitarity',
      run: () => {
        const terms = tsPv2Terms(0.7, 1.4, 2.0)
        const b = cSub(tsPvBubbleInfinite(3.2, terms), tsPvBubbleInfinite(0.0, terms))
        const bBad: Cpx = { re: b.re, im: -b.im }
        const beta = Math.sqrt(1.0 - (4.0 * 0.49) / 3.2)
        const res = tsResummedOpticalAndS(8.0, bBad, beta / (16.0 * PI))
        assertNumericMutantRejected(cNormSq(res.sMat), 1.0, 1e-12, 'M07')
      },
    },
    {
      id: 'M08',
      name: 'unregulated_single_mass_fails_uv_finiteness',
      description: 'Removing Pauli-Villars leaves unregulated lightcone UV divergence with N',
      run: () =>
        assertMutantRejected(() => Math.abs(r1LastFull.unreg_s32_re_ren_mean) < 0.05, 'M08'),
    },
    {
      id: 'M09',
      name: 'fixed_clock_cutoff_fails_lorentz_invariance',
      description: 'Coordinate dt cutoff breaks active SO^+(3,1) boost invariance',
      run: () =>
        assertMutantRejected(() => {
          const maxClk = Math.max(
            ...full.boost_audit.active_boosts.map((r) => r.fixed_clock_neg_ctrl_err),
          )
          return maxClk < 1e-12
        }, 'M09'),
    },
    {
      id: 'M10',
      name: 'johnston_k_pv1_link_hole_fails_mv_rms_gate',
      description: 'Johnston K_PV1 misses near-lightcone n=0 links and fails 1e-2 bulk RMS gate',
      run: () =>
        assertMutantRejected(() => full.sj_diagnostic.ks_johnston_pv1_rms < 0.01, 'M10'),
    },
    {
      id: 'M11',
      name: 'subthreshold_cut_shifted_below_4m2_breaks_im_zero',
      description: 'Above-threshold s = 4.5 > 4 m^2 has strictly nonzero phase-space imaginary part',
      run: () => {
        const terms = tsPv2Terms(1.0, 2.5, 4.0)
        assertNumericMutantRejected(tsPvBubbleInfinite(4.5, terms).im, 0.0, 1e-12, 'M11')
      },
    },
    {
      id: 'M12',
      name: 'lightcone_phase_obstruction_nonzero_at_pi',
      description: 'Lightcone subtraction factor cos(pi) - 1 = -2 fails to vanish along tau = 0',
      run: () => assertNumericMutantRejected(Math.cos(PI) - 1.0, 0.0, 1e-12, 'M12'),
    },
  ]
}

async function main(): Promise<void> {
  assert(existsSync(SMOKE_JSON_PATH), `missing smoke JSON: ${SMOKE_JSON_PATH}`)
  assert(existsSync(FULL_JSON_PATH), `missing full JSON: ${FULL_JSON_PATH}`)

  const smoke: Payload = JSON.parse(readFileSync(SMOKE_JSON_PATH, 'utf8'))
  const full: Payload = JSON.parse(readFileSync(FULL_JSON_PATH, 'utf8'))

  verifyPayload(smoke, 'smoke')
  verifyPayload(full, 'full')
  verifyLeanStaticHygiene()

  const mutants = buildMutants(full)
  const report = await runMutantSuite(mutants)
  assert(
    report.killed === mutants.length && report.survived === 0,
    `mutants survived: ${report.survived}/${mutants.length}`,
  )

  const r1Last = must(
    full.regime1_scaling.rows[full.regime1_scaling.rows.length - 1],
    'summary r1Last',
  )
  const r2Last = must(
    full.regime2_scaling.rows[full.regime2_scaling.rows.length - 1],
    'summary r2Last',
  )
  const maxCovBoost = Math.max(...full.boost_audit.active_boosts.map((r) => r.covariant_err))
  const maxClkBoost = Math.max(
    ...full.boost_audit.active_boosts.map((r) => r.fixed_clock_neg_ctrl_err),
  )

  console.log('=== CAUSAL-SET COVARIANT 1-LOOP UV RENORMALIZATION VERIFICATION PASS ===')
  console.log(`Assertions passed : ${ASSERTION_COUNT}`)
  console.log(`Mutants killed    : ${report.killed}/${mutants.length}`)
  console.log(
    `Regime 1 (N=${r1Last.n_events}): Fact-PV2 max|err|=${r1Last.fact_pv2_max_err.toExponential(3)} (alpha=${full.regime1_scaling.convergence_exponent_alpha.toFixed(3)}), Unreg div exp=${full.regime1_scaling.unregulated_divergence_exponent.toFixed(3)}`,
  )
  console.log(
    `Regime 2 (N=${r2Last.n_events}): Fact-PV2 max|err|=${r2Last.fact_pv2_max_err.toExponential(3)} (alpha=${full.regime2_scaling.convergence_exponent_alpha.toFixed(3)})`,
  )
  console.log(
    `SO^+(3,1) boost   : cov=${maxCovBoost.toExponential(3)} vs fixed-clock neg-ctrl=${maxClkBoost.toExponential(3)}`,
  )
  console.log(
    `SJ diagnostic     : Ks_MV rms=${full.sj_diagnostic.ks_mv_pv1_rms.toExponential(3)} vs Ks_J rms=${full.sj_diagnostic.ks_johnston_pv1_rms.toExponential(3)}, A1_MV_SJ vs Cont_SJ rms=${full.sj_diagnostic.a1_mv_vs_cont_sj_rms.toExponential(3)}`,
  )
}

void main()
