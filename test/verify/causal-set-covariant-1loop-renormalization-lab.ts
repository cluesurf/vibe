// =================================================================================================
// FAIL-CLOSED VERIFIER: LORENTZ-INVARIANT 4D CAUSAL-SET 1-LOOP UV RENORMALIZATION
// =================================================================================================
//
// Strictly deterministic (zero Math.random(), zero wall-clock timestamps, zero cwd dependence,
// bit-identical stdout across repeated runs), fail-closed assertions across smoke + full JSON
// artifacts, genuinely independent TypeScript numerical cross-checks (DLMF 10.9.2/10.9.4 integral
// Bessel quadrature, direct Feynman-parameter Gauss-Legendre bubble quadrature, textbook equal-mass
// Peskin-Schroeder closed form, and raw-array recomputation of every derived JSON statistic),
// Lean 4.35.0 static hygiene verification, and 12/12 live payload/oracle mutants exercising
// `verifyPayload` directly.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { type MutantCase, assertMutantRejected, runMutantSuite } from '../../code/verify/mutant'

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
  if (value === undefined) {
    throw new Error(`FAIL-CLOSED MISSING ELEMENT: ${label}`)
  }
  return value
}

// =================================================================================================
// JSON PAYLOAD TYPES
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
// GENUINELY INDEPENDENT TYPESCRIPT MATHEMATICAL ORACLES
// =================================================================================================
// Unlike Rust's primary power-series/Hankel Bessel and analytic antiderivative bubble routines,
// these oracles compute:
//   (1) Bessel (J_1, Y_1) directly from the DLMF 10.9.2 / 10.9.4 integral representations via GL
//   (2) General (m_1, m_2) 1-loop bubbles directly from Feynman-parameter Gauss-Legendre quadrature
//   (3) Equal-mass Peskin-Schroeder bubbles directly from the textbook closed form
//       (2 - beta ln((1 + beta)/(1 - beta)) + i pi beta) / (16 pi^2)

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

interface GlRule {
  readonly x: readonly number[]
  readonly w: readonly number[]
}

function buildGaussLegendre(n: number): GlRule {
  const xs = new Array<number>(n).fill(0)
  const ws = new Array<number>(n).fill(0)
  const m = Math.floor((n + 1) / 2)
  for (let i = 0; i < m; i += 1) {
    let z = Math.cos((PI * (i + 0.75)) / (n + 0.5))
    let dp = 0.0
    for (let it = 0; it < 40; it += 1) {
      let p0 = 1.0
      let p1 = z
      for (let k = 2; k <= n; k += 1) {
        const p2 = ((2 * k - 1) * z * p1 - (k - 1) * p0) / k
        p0 = p1
        p1 = p2
      }
      dp = (n * (z * p1 - p0)) / (z * z - 1.0)
      const step = p1 / dp
      z -= step
      if (Math.abs(step) < 1e-15) break
    }
    const w = 2.0 / ((1.0 - z * z) * dp * dp)
    xs[i] = -z
    xs[n - 1 - i] = z
    ws[i] = w
    ws[n - 1 - i] = w
  }
  return { x: xs, w: ws }
}

const GL96 = buildGaussLegendre(96)
const GL64 = buildGaussLegendre(64)

/** Independent Bessel (J_1, Y_1) oracle via DLMF 10.9.2 & 10.9.4 integral quadrature. */
function tsBesselJ1Y1Integral(x: number): { j1: number; y1: number } {
  // J_1(x) = (1/pi) \int_0^pi cos(theta - x sin(theta)) dtheta
  // Y_1(x) = (1/pi) \int_0^pi sin(x sin(theta) - theta) dtheta
  //          - (2/pi) \int_0^\infty sinh(t) exp(-x sinh(t)) dt
  let j1Acc = 0.0
  let y1Osc = 0.0
  const halfPi = 0.5 * PI
  for (let i = 0; i < GL96.x.length; i += 1) {
    const xi = must(GL96.x[i], `GL96.x[${i}]`)
    const wi = must(GL96.w[i], `GL96.w[${i}]`)
    const theta = halfPi * (xi + 1.0)
    const arg = x * Math.sin(theta) - theta
    j1Acc += wi * Math.cos(arg)
    y1Osc += wi * Math.sin(arg)
  }
  const j1 = (halfPi / PI) * j1Acc
  const tMax = Math.asinh(42.0 / Math.max(x, 1e-6))
  const halfT = 0.5 * tMax
  let y1Exp = 0.0
  for (let i = 0; i < GL96.x.length; i += 1) {
    const xi = must(GL96.x[i], `GL96.x[${i}]`)
    const wi = must(GL96.w[i], `GL96.w[${i}]`)
    const t = halfT * (xi + 1.0)
    const sh = Math.sinh(t)
    const ex = Math.exp(-x * sh)
    y1Exp += wi * 2.0 * sh * ex
  }
  const y1 = (halfPi / PI) * y1Osc - (halfT / PI) * y1Exp
  return { j1, y1 }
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

/** Integrate \int_a^b ln|D(x)| dx on a sub-interval with optional singular endpoint at a or b
 *  via quadratic endpoint clustering u^2 (eliminating integrable log singularities to ~1e-13). */
function integrateLogAbsSub(
  a: number,
  b: number,
  evalD: (x: number) => number,
  singAt: 'none' | 'left' | 'right' | 'both',
): number {
  if (b <= a) return 0.0
  if (singAt === 'both') {
    const mid = 0.5 * (a + b)
    return (
      integrateLogAbsSub(a, mid, evalD, 'left') + integrateLogAbsSub(mid, b, evalD, 'right')
    )
  }
  const len = b - a
  let acc = 0.0
  for (let i = 0; i < GL64.x.length; i += 1) {
    const xi = must(GL64.x[i], `GL64.x[${i}]`)
    const wi = must(GL64.w[i], `GL64.w[${i}]`)
    const u = 0.5 * (xi + 1.0)
    const du = 0.5 * wi
    let x: number
    let dx: number
    if (singAt === 'left') {
      x = a + len * u * u * u
      dx = len * 3.0 * u * u * du
    } else if (singAt === 'right') {
      x = b - len * u * u * u
      dx = len * 3.0 * u * u * du
    } else {
      x = a + len * u
      dx = len * du
    }
    const val = Math.abs(evalD(x))
    if (val > 0.0) {
      acc += dx * Math.log(val)
    }
  }
  return acc
}

/** Independent Feynman-parameter Gauss-Legendre quadrature for the 1-loop (m_1, m_2) bubble:
 *  B(s; m_1, m_2) = -(1 / (16 pi^2)) \int_0^1 dx ln(x m_1^2 + (1-x) m_2^2 - x(1-x) s - i 0). */
function tsBubbleFeynmanQuad(s: number, m1: number, m2: number): Cpx {
  const m12 = m1 * m1
  const m22 = m2 * m2
  const inv16pi2 = 1.0 / (16.0 * PI * PI)
  const evalD = (x: number): number => x * m12 + (1.0 - x) * m22 - x * (1.0 - x) * s

  if (s > (m1 + m2) * (m1 + m2)) {
    const b = m12 - m22 - s
    const disc = Math.max(0.0, b * b - 4.0 * s * m22)
    const sq = Math.sqrt(disc)
    const x1 = (-b - sq) / (2.0 * s)
    const x2 = (-b + sq) / (2.0 * s)
    const r1 = Math.max(0.0, Math.min(1.0, x1))
    const r2 = Math.max(0.0, Math.min(1.0, x2))
    const reInt =
      integrateLogAbsSub(0.0, r1, evalD, 'right') +
      integrateLogAbsSub(r1, r2, evalD, 'both') +
      integrateLogAbsSub(r2, 1.0, evalD, 'left')
    const imInt = -PI * Math.max(0.0, r2 - r1)
    return { re: -inv16pi2 * reInt, im: -inv16pi2 * imInt }
  }
  const reInt = integrateLogAbsSub(0.0, 1.0, evalD, 'none')
  return { re: -inv16pi2 * reInt, im: 0.0 }
}

/** Textbook equal-mass Peskin-Schroeder subtracted 1-loop scalar bubble B_F(s) - B_F(0)
 *  above the 2-particle threshold s > 4 m^2:
 *    Re = (2 - beta ln((1 + beta) / (1 - beta))) / (16 pi^2),  Im = +beta / (16 pi). */
function tsEqualMassPeskinSchroederAboveCut(s: number, m: number): Cpx {
  const beta = Math.sqrt(1.0 - (4.0 * m * m) / s)
  const re = (2.0 - beta * Math.log((1.0 + beta) / (1.0 - beta))) / (16.0 * PI * PI)
  const im = beta / (16.0 * PI)
  return { re, im }
}

function tsPvBubbleInfinite(s: number, terms: readonly { c: number; m: number }[]): Cpx {
  let sum: Cpx = { re: 0.0, im: 0.0 }
  for (const a of terms) {
    for (const b of terms) {
      sum = cAdd(sum, cScale(tsBubbleFeynmanQuad(s, a.m, b.m), a.c * b.c))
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

function tsOlsSlope(xs: readonly number[], ys: readonly number[]): number {
  assert(xs.length === ys.length && xs.length >= 2, 'OLS requires >= 2 paired points')
  const n = xs.length
  let mx = 0.0
  let my = 0.0
  for (let i = 0; i < n; i += 1) {
    mx += must(xs[i], `ols.x[${i}]`)
    my += must(ys[i], `ols.y[${i}]`)
  }
  mx /= n
  my /= n
  let num = 0.0
  let den = 0.0
  for (let i = 0; i < n; i += 1) {
    const dx = must(xs[i], `ols.x[${i}]`) - mx
    const dy = must(ys[i], `ols.y[${i}]`) - my
    num += dx * dy
    den += dx * dx
  }
  assert(den > 0.0, 'OLS zero variance in x')
  return num / den
}

// =================================================================================================
// PAYLOAD VERIFICATION (EXERCISED DIRECTLY BY LIVE MUTANTS)
// =================================================================================================

function verifyPayload(payload: Payload, expectedMode: 'smoke' | 'full'): void {
  const tag = `[${expectedMode}]`
  assert(
    payload.schema_version === 'causal-set-covariant-1loop-renormalization/v1',
    `${tag} unexpected schema_version: ${payload.schema_version}`,
  )
  assert(payload.mode === expectedMode, `${tag} mode mismatch: ${payload.mode}`)

  // Pillar 1: Continuum oracle, independent DLMF integral Bessel, diamond overlap, IR, decoupling
  assert(
    payload.continuum_audit.max_bessel_dual_method_err < 1e-11,
    `${tag} Bessel dual-method err too large`,
  )
  assert(
    payload.continuum_audit.max_diamond_overlap_4d_rel_err < 1e-13,
    `${tag} 4D diamond overlap rel err too large`,
  )
  assert(payload.continuum_audit.bessel_checks.length === 6, `${tag} expected 6 Bessel checks`)
  let recomputedMaxBessel = 0.0
  for (const row of payload.continuum_audit.bessel_checks) {
    const tsVal = tsBesselJ1Y1Integral(row.x)
    assertClose(row.j1_series, tsVal.j1, 1e-11, `${tag} independent DLMF-integral J1(${row.x})`)
    assertClose(row.y1_series, tsVal.y1, 1e-11, `${tag} independent DLMF-integral Y1(${row.x})`)
    assertClose(row.j1_err, Math.abs(row.j1_series - row.j1_integral), 1e-15, `${tag} j1_err parity`)
    assertClose(row.y1_err, Math.abs(row.y1_series - row.y1_integral), 1e-15, `${tag} y1_err parity`)
    assert(row.j1_err < 1e-11 && row.y1_err < 1e-11, `${tag} Bessel integral residual`)
    recomputedMaxBessel = Math.max(recomputedMaxBessel, row.j1_err, row.y1_err)
  }
  assertClose(
    payload.continuum_audit.max_bessel_dual_method_err,
    recomputedMaxBessel,
    1e-15,
    `${tag} max_bessel_dual_method_err recomputation`,
  )

  const ir = payload.continuum_audit.ir_convergence
  const irTerms = tsPv2Terms(ir.mass, ir.pv_m1, ir.pv_m2)
  const tsInf0 = tsPvBubbleInfinite(0.0, irTerms)
  const tsInfSub = cSub(tsPvBubbleInfinite(ir.s_sub, irTerms), tsInf0)
  const tsInfCut = cSub(tsPvBubbleInfinite(ir.s_cut, irTerms), tsInf0)
  assertClose(ir.infinite_sub_re, tsInfSub.re, 1e-11, `${tag} Feynman-quad IR inf sub Re`)
  assertClose(ir.infinite_sub_im, 0.0, 1e-14, `${tag} IR inf sub Im = 0`)
  assertClose(ir.infinite_cut_re, tsInfCut.re, 1e-11, `${tag} Feynman-quad IR inf cut Re`)
  assertClose(ir.infinite_cut_im, tsInfCut.im, 1e-12, `${tag} Feynman-quad IR inf cut Im`)
  for (let i = 0; i < ir.rows.length; i += 1) {
    const cur = must(ir.rows[i], `${tag} ir.rows[${i}]`)
    const restErr = Math.hypot(cur.cut_re - ir.infinite_cut_re, cur.cut_im - ir.infinite_cut_im)
    const boostErr = Math.hypot(
      cur.cut_boosted_eta05_re - ir.infinite_cut_re,
      cur.cut_boosted_eta05_im - ir.infinite_cut_im,
    )
    assertClose(cur.cut_err_to_infinite, restErr, 1e-14, `${tag} IR cut_err recomputation`)
    assertClose(cur.boosted_err_to_infinite, boostErr, 1e-14, `${tag} IR boost_err recomputation`)
    if (i > 0) {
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
  }
  if (expectedMode === 'full') {
    const lastIr = must(ir.rows[ir.rows.length - 1], `${tag} last IR row`)
    assert(lastIr.diamond_height >= 96.0, `${tag} full mode requires T >= 96`)
    assert(lastIr.cut_err_to_infinite < 1.1e-3, `${tag} T=96 cut err < 1.1e-3`)
    assert(lastIr.boosted_err_to_infinite < 1.2e-3, `${tag} T=96 boosted err < 1.2e-3`)
    assert(Math.abs(lastIr.sub_im) < 1e-4, `${tag} T=96 sub-threshold Im < 1e-4`)
  }

  // Textbook equal-mass Peskin-Schroeder closed form vs Feynman-parameter quadrature vs Rust
  const dec = payload.continuum_audit.regulator_decoupling
  const tsPsClosed = tsEqualMassPeskinSchroederAboveCut(ir.s_cut, ir.mass)
  const tsPsQuad = cSub(
    tsBubbleFeynmanQuad(ir.s_cut, ir.mass, ir.mass),
    tsBubbleFeynmanQuad(0.0, ir.mass, ir.mass),
  )
  assertClose(tsPsClosed.re, tsPsQuad.re, 1e-11, `${tag} TS closed-form vs Feynman-quad PS Re`)
  assertClose(tsPsClosed.im, tsPsQuad.im, 1e-14, `${tag} TS closed-form vs Feynman-quad PS Im`)
  assertClose(dec.peskin_schroeder_re, tsPsClosed.re, 1e-12, `${tag} PS closed-form Re`)
  assertClose(dec.peskin_schroeder_im, tsPsClosed.im, 1e-12, `${tag} PS closed-form Im`)
  for (let i = 0; i < dec.rows.length; i += 1) {
    const row = must(dec.rows[i], `${tag} dec.rows[${i}]`)
    assertClose(
      row.re_diff_to_ps,
      Math.abs(row.re_ren - dec.peskin_schroeder_re),
      1e-14,
      `${tag} re_diff_to_ps recomputation`,
    )
    assertClose(
      row.im_diff_to_ps,
      Math.abs(row.im - dec.peskin_schroeder_im),
      1e-14,
      `${tag} im_diff_to_ps recomputation`,
    )
    assertClose(row.im_diff_to_ps, 0.0, 1e-14, `${tag} regulator-independent Im at M1=${row.pv_m1}`)
    if (i > 0) {
      const prevDec = must(dec.rows[i - 1], `${tag} dec.rows[${i - 1}]`)
      assert(
        row.re_diff_to_ps < 0.35 * prevDec.re_diff_to_ps,
        `${tag} O(1/M1^2) decoupling failed at M1=${row.pv_m1}`,
      )
    }
  }

  // Pillar 2 & 3: Regime 1 UV-safe scaling, raw-array OLS recomputation & unregulated control
  const r1 = payload.regime1_scaling
  assert(r1.rows.length >= (expectedMode === 'full' ? 6 : 4), `${tag} Regime 1 row count`)
  for (const row of r1.rows) {
    let maxErr = 0.0
    for (let k = 0; k < r1.momenta_s.length; k += 1) {
      const dr =
        must(row.fact_pv2_re_ren[k], `r1.re[${k}]`) -
        must(r1.exact_diamond_pv2_re_ren[k], `r1.ex_re[${k}]`)
      const di =
        must(row.fact_pv2_im[k], `r1.im[${k}]`) - must(r1.exact_diamond_pv2_im[k], `r1.ex_im[${k}]`)
      maxErr = Math.max(maxErr, Math.hypot(dr, di))
    }
    assertClose(row.fact_pv2_max_err, maxErr, 1e-14, `${tag} r1 fact_pv2_max_err N=${row.n_events}`)
  }
  const r1LnN = r1.rows.map((r) => Math.log(r.n_events))
  const r1AlphaRecomp = -tsOlsSlope(
    r1LnN,
    r1.rows.map((r) => Math.log(Math.max(r.fact_pv2_max_err, 1e-12))),
  )
  const r1UvRecomp = tsOlsSlope(
    r1LnN,
    r1.rows.map((r) => must(r.fact_pv2_re_ren[2], 'r1 s=3.2 re')),
  )
  const r1UnregRecomp = tsOlsSlope(
    r1LnN,
    r1.rows.map((r) => Math.log(Math.max(Math.abs(r.unreg_s32_re_ren_mean), 1e-12))),
  )
  assertClose(r1.convergence_exponent_alpha, r1AlphaRecomp, 1e-12, `${tag} r1 alpha OLS parity`)
  assertClose(r1.uv_slope_s32_d_re_d_ln_n, r1UvRecomp, 1e-12, `${tag} r1 UV slope OLS parity`)
  assertClose(
    r1.unregulated_divergence_exponent,
    r1UnregRecomp,
    1e-12,
    `${tag} r1 unreg div exp OLS parity`,
  )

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

  // Pillar 2B: Regime 2 high-mT threshold-cusp scaling + raw-array OLS recomputation
  const r2 = payload.regime2_scaling
  for (const row of r2.rows) {
    let maxErr = 0.0
    for (let k = 0; k < r2.momenta_s.length; k += 1) {
      const dr =
        must(row.fact_pv2_re_ren[k], `r2.re[${k}]`) -
        must(r2.exact_diamond_pv2_re_ren[k], `r2.ex_re[${k}]`)
      const di =
        must(row.fact_pv2_im[k], `r2.im[${k}]`) - must(r2.exact_diamond_pv2_im[k], `r2.ex_im[${k}]`)
      maxErr = Math.max(maxErr, Math.hypot(dr, di))
    }
    assertClose(row.fact_pv2_max_err, maxErr, 1e-14, `${tag} r2 fact_pv2_max_err N=${row.n_events}`)
  }
  const r2AlphaRecomp = -tsOlsSlope(
    r2.rows.map((r) => Math.log(r.n_events)),
    r2.rows.map((r) => Math.log(Math.max(r.fact_pv2_max_err, 1e-12))),
  )
  assertClose(r2.convergence_exponent_alpha, r2AlphaRecomp, 1e-12, `${tag} r2 alpha OLS parity`)

  const r2First = must(r2.rows[0], `${tag} r2First`)
  const r2Last = must(r2.rows[r2.rows.length - 1], `${tag} r2Last`)
  assert(r2Last.fact_pv2_max_err < r2First.fact_pv2_max_err, `${tag} Regime 2 error must shrink`)
  if (expectedMode === 'full') {
    assert(r2Last.n_events === 32768, `${tag} Regime 2 full max N = 32768`)
    for (let i = 1; i < r2.rows.length; i += 1) {
      const cur = must(r2.rows[i], `${tag} r2.rows[${i}]`)
      const prev = must(r2.rows[i - 1], `${tag} r2.rows[${i - 1}]`)
      assert(
        cur.fact_pv2_max_err < prev.fact_pv2_max_err,
        `${tag} Regime 2 error not strictly monotone at N=${cur.n_events}`,
      )
    }
    assert(r2Last.fact_pv2_max_err < 1.2e-4, `${tag} Regime 2 N=32768 max|err| < 1.2e-4`)
    assert(r2.convergence_exponent_alpha > 0.75, `${tag} Regime 2 convergence exponent > 0.75`)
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
    const absErr = Math.hypot(
      row.causal_set_re - row.continuum_re,
      row.causal_set_im - row.continuum_im,
    )
    assertClose(row.abs_err, absErr, 1e-14, `${tag} fixed-diamond abs_err recomputation`)
    const tol = expectedMode === 'full' ? 4e-5 : 1e-4
    assert(row.abs_err < tol, `${tag} fixed-diamond p(eta=${row.rapidity}) err ${row.abs_err}`)
  }

  // Pillar 5: Elastic-window unitarity, optical theorem, free & wrong-sign negative controls
  const ua = payload.unitarity_audit
  assert(ua.rows.length === 4, `${tag} expected 4 unitarity momenta`)
  const r1Terms = tsPv2Terms(r1.mass, r1.pv_m1, r1.pv_m2)
  const r1Inf0 = tsPvBubbleInfinite(0.0, r1Terms)
  for (let idx = 0; idx < ua.rows.length; idx += 1) {
    const row = must(ua.rows[idx], `${tag} ua.rows[${idx}]`)
    const expectedRho =
      row.s > 4.0 * r1.mass * r1.mass
        ? Math.sqrt(1.0 - (4.0 * r1.mass * r1.mass) / row.s) / (16.0 * Math.PI)
        : 0.0
    assertClose(row.rho_ps, expectedRho, 1e-14, `${tag} independent rho_ps at s=${row.s}`)
    const tsB = cSub(tsPvBubbleInfinite(row.s, r1Terms), r1Inf0)
    const tsRes = tsResummedOpticalAndS(ua.coupling_g_r, tsB, expectedRho)
    assertClose(row.t_inf_re, tsRes.t.re, 1e-10, `${tag} Feynman-quad T_inf Re at s=${row.s}`)
    assertClose(row.t_inf_im, tsRes.t.im, 1e-10, `${tag} Feynman-quad T_inf Im at s=${row.s}`)
    assert(tsRes.optErr < 1e-14, `${tag} independent TS optical theorem at s=${row.s}`)
    assert(tsRes.unitErr < 1e-14, `${tag} independent TS |S|^2 - 1 at s=${row.s}`)
    assert(row.optical_err_inf < 1e-14, `${tag} optical theorem residual at s=${row.s}`)
    assert(row.unitarity_err_inf < 1e-14, `${tag} unitarity |S|^2 - 1 residual at s=${row.s}`)
    assert(row.free_ctrl_t_abs === 0 && row.free_ctrl_unitarity_err === 0, `${tag} free control`)
    const diaRes = tsResummedOpticalAndS(
      ua.coupling_g_r,
      {
        re: must(r1.exact_diamond_pv2_re_ren[idx], `${tag} r1.ex_re[${idx}]`),
        im: must(r1.exact_diamond_pv2_im[idx], `${tag} r1.ex_im[${idx}]`),
      },
      expectedRho,
    )
    const csRes = tsResummedOpticalAndS(
      ua.coupling_g_r,
      {
        re: must(r1Last.fact_pv2_re_ren[idx], `${tag} r1Last.re[${idx}]`),
        im: must(r1Last.fact_pv2_im[idx], `${tag} r1Last.im[${idx}]`),
      },
      expectedRho,
    )
    assertClose(row.t_diamond_re, diaRes.t.re, 1e-12, `${tag} T_dia Re parity at s=${row.s}`)
    assertClose(row.t_diamond_im, diaRes.t.im, 1e-12, `${tag} T_dia Im parity at s=${row.s}`)
    assertClose(row.t_causal_set_re, csRes.t.re, 1e-12, `${tag} T_cs Re parity at s=${row.s}`)
    assertClose(row.t_causal_set_im, csRes.t.im, 1e-12, `${tag} T_cs Im parity at s=${row.s}`)
    const tDiff = Math.hypot(
      row.t_causal_set_re - row.t_diamond_re,
      row.t_causal_set_im - row.t_diamond_im,
    )
    assertClose(
      row.t_causal_set_vs_diamond_err,
      tDiff,
      1e-14,
      `${tag} t_causal_set_vs_diamond_err recomputation`,
    )
    if (expectedRho > 0.0) {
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
  assert(sj.sj_im_w_max_err < 1e-11, `${tag} SJ 2*Im(W) + Delta residual`)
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
// 12 LIVE PERTURBED-PAYLOAD MUTANTS EXERCISING `verifyPayload` DIRECTLY
// =================================================================================================

function clonePayload(p: Payload): Record<string, unknown> {
  return JSON.parse(JSON.stringify(p)) as Record<string, unknown>
}

function runPayloadMutant(
  full: Payload,
  mutate: (draft: Payload) => void,
  id: string,
  expectedMsgFragment?: string,
): void {
  const draft = clonePayload(full) as unknown as Payload
  mutate(draft)
  const savedCount = ASSERTION_COUNT
  let wrongGateMsg: string | null = null
  try {
    assertMutantRejected(() => {
      try {
        verifyPayload(draft, 'full')
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err)
        if (expectedMsgFragment && !msg.includes(expectedMsgFragment)) {
          wrongGateMsg = `MUTANT ${id} HIT WRONG GATE (expected "${expectedMsgFragment}"): ${msg}`
        }
        throw err
      }
      return true
    }, id)
  } finally {
    ASSERTION_COUNT = savedCount
  }
  if (wrongGateMsg !== null) {
    throw new Error(wrongGateMsg)
  }
}

function buildMutants(full: Payload): readonly MutantCase[] {
  return [
    {
      id: 'M01',
      name: 'bessel_integral_oracle_mismatch',
      description: 'Corrupting Bessel J_1 series output is caught by independent DLMF integral oracle',
      run: () =>
        runPayloadMutant(
          full,
          (d) => {
            ;(d.continuum_audit.bessel_checks[2] as { j1_series: number }).j1_series += 1e-6
          },
          'M01',
          'DLMF-integral J1',
        ),
    },
    {
      id: 'M02',
      name: 'ir_convergence_non_monotone',
      description: 'Stalling T=96 continuum IR error is caught by verifyPayload IR monotonicity gate',
      run: () =>
        runPayloadMutant(
          full,
          (d) => {
            const last = d.continuum_audit.ir_convergence.rows[
              d.continuum_audit.ir_convergence.rows.length - 1
            ] as { cut_im: number; cut_err_to_infinite: number }
            last.cut_im = 0.0
            last.cut_err_to_infinite = Math.hypot(
              d.continuum_audit.ir_convergence.rows[
                d.continuum_audit.ir_convergence.rows.length - 1
              ]!.cut_re - d.continuum_audit.ir_convergence.infinite_cut_re,
              0.0 - d.continuum_audit.ir_convergence.infinite_cut_im,
            )
          },
          'M02',
          'IR cut err not decreasing',
        ),
    },
    {
      id: 'M03',
      name: 'regulator_im_cut_contamination',
      description: 'Shifting Im B at M_1=4 violates exact regulator-independence of physical cut',
      run: () =>
        runPayloadMutant(
          full,
          (d) => {
            const row = d.continuum_audit.regulator_decoupling.rows[1] as {
              im: number
              im_diff_to_ps: number
            }
            row.im += 1e-5
            row.im_diff_to_ps = Math.abs(
              row.im - d.continuum_audit.regulator_decoupling.peskin_schroeder_im,
            )
          },
          'M03',
          'regulator-independent Im',
        ),
    },
    {
      id: 'M04',
      name: 'ps_closed_form_oracle_mismatch',
      description: 'Corrupting Peskin-Schroeder Re is caught by independent textbook + Feynman-quad oracle',
      run: () =>
        runPayloadMutant(
          full,
          (d) => {
            ;(d.continuum_audit.regulator_decoupling as { peskin_schroeder_re: number }).peskin_schroeder_re +=
              1e-5
          },
          'M04',
          'PS closed-form Re',
        ),
    },
    {
      id: 'M05',
      name: 'volume_prior_replaces_lightcone_alpha_half',
      description: 'Degrading Fact-PV2 raw amplitude to volume-prior level hits verifyPayload lightcone gate',
      run: () =>
        runPayloadMutant(
          full,
          (d) => {
            const last = must(
              d.regime1_scaling.rows[d.regime1_scaling.rows.length - 1],
              'M05 last row',
            ) as unknown as {
              fact_pv2_re_ren: number[]
              fact_pv2_im: number[]
              fact_pv2_max_err: number
              bayes1_pv2_max_err: number
            }
            const exRe0 = must(d.regime1_scaling.exact_diamond_pv2_re_ren[0], 'M05 ex0')
            const exIm0 = must(d.regime1_scaling.exact_diamond_pv2_im[0], 'M05 exIm0')
            const degraded = 0.5 * last.bayes1_pv2_max_err
            last.fact_pv2_re_ren[0] = exRe0 + degraded
            last.fact_pv2_im[0] = exIm0
            last.fact_pv2_max_err = degraded
            const lnN = d.regime1_scaling.rows.map((r) => Math.log(r.n_events))
            ;(d.regime1_scaling as { convergence_exponent_alpha: number }).convergence_exponent_alpha =
              -tsOlsSlope(
                lnN,
                d.regime1_scaling.rows.map((r) => Math.log(Math.max(r.fact_pv2_max_err, 1e-12))),
              )
          },
          'M05',
          'beat volume alpha=1',
        ),
    },
    {
      id: 'M06',
      name: 'forged_ols_convergence_exponent',
      description: 'Inflating convergence_exponent_alpha without changing rows is caught by OLS recomputation',
      run: () =>
        runPayloadMutant(
          full,
          (d) => {
            ;(d.regime1_scaling as { convergence_exponent_alpha: number }).convergence_exponent_alpha =
              0.999
          },
          'M06',
          'alpha OLS parity',
        ),
    },
    {
      id: 'M07',
      name: 'unregulated_control_masked_flat',
      description: 'Suppressing unregulated divergence across raw + OLS fields hits negative-control gate',
      run: () =>
        runPayloadMutant(
          full,
          (d) => {
            const last = must(
              d.regime1_scaling.rows[d.regime1_scaling.rows.length - 1],
              'M07 last row',
            ) as unknown as {
              unreg_s32_re_ren_mean: number
            }
            last.unreg_s32_re_ren_mean = 0.01
            const lnN = d.regime1_scaling.rows.map((r) => Math.log(r.n_events))
            ;(
              d.regime1_scaling as { unregulated_divergence_exponent: number }
            ).unregulated_divergence_exponent = tsOlsSlope(
              lnN,
              d.regime1_scaling.rows.map((r) =>
                Math.log(Math.max(Math.abs(r.unreg_s32_re_ren_mean), 1e-12)),
              ),
            )
          },
          'M07',
          'unregulated negative control',
        ),
    },
    {
      id: 'M08',
      name: 'regime2_non_monotone_threshold_scaling',
      description: 'Breaking Regime 2 monotone error drop across raw + OLS fields hits monotonicity gate',
      run: () =>
        runPayloadMutant(
          full,
          (d) => {
            const last = must(
              d.regime2_scaling.rows[d.regime2_scaling.rows.length - 1],
              'M08 last row',
            ) as unknown as {
              fact_pv2_re_ren: number[]
              fact_pv2_im: number[]
              fact_pv2_max_err: number
            }
            const exRe0 = must(d.regime2_scaling.exact_diamond_pv2_re_ren[0], 'M08 ex0')
            const exIm0 = must(d.regime2_scaling.exact_diamond_pv2_im[0], 'M08 exIm0')
            last.fact_pv2_re_ren[0] = exRe0 + 3.0e-4
            last.fact_pv2_im[0] = exIm0
            last.fact_pv2_max_err = 3.0e-4
            ;(
              d.regime2_scaling as { convergence_exponent_alpha: number }
            ).convergence_exponent_alpha = -tsOlsSlope(
              d.regime2_scaling.rows.map((r) => Math.log(r.n_events)),
              d.regime2_scaling.rows.map((r) => Math.log(Math.max(r.fact_pv2_max_err, 1e-12))),
            )
          },
          'M08',
          'not strictly monotone',
        ),
    },
    {
      id: 'M09',
      name: 'active_boost_covariance_broken',
      description: 'Injecting 1e-8 boost discrepancy at eta=1.5 fails verifyPayload covariance gate',
      run: () =>
        runPayloadMutant(
          full,
          (d) => {
            ;(d.boost_audit.active_boosts[3] as { covariant_err: number }).covariant_err = 1e-8
          },
          'M09',
          'active boost invariance',
        ),
    },
    {
      id: 'M10',
      name: 'wrong_sign_ieps_flipped_into_t_inf',
      description: 'Conjugating Im(T_inf) (wrong -i*eps sign) is caught by independent Feynman-quad unitarity oracle',
      run: () =>
        runPayloadMutant(
          full,
          (d) => {
            const row = d.unitarity_audit.rows[2] as { t_inf_im: number }
            row.t_inf_im = -row.t_inf_im
          },
          'M10',
          'Feynman-quad T_inf Im',
        ),
    },
    {
      id: 'M11',
      name: 'free_theory_control_nonzero',
      description: 'Corrupting g_R=0 free control fails verifyPayload free-theory boundary gate',
      run: () =>
        runPayloadMutant(
          full,
          (d) => {
            ;(d.unitarity_audit.rows[1] as { free_ctrl_t_abs: number }).free_ctrl_t_abs = 1e-9
          },
          'M11',
          'free control',
        ),
    },
    {
      id: 'M12',
      name: 'johnston_link_annihilation_or_sj_cavity_broken',
      description: 'Nonzero Johnston PV1 link residue fails verifyPayload Johnston/SJ diagnostic gate',
      run: () =>
        runPayloadMutant(
          full,
          (d) => {
            ;(d.sj_diagnostic as { max_johnston_pv1_link_abs: number }).max_johnston_pv1_link_abs =
              1e-6
          },
          'M12',
          'Johnston PV1 link annihilation',
        ),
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
