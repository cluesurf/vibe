// Independent pure-TypeScript mirror for 4D D_4 Super-Logarithmic Balaban Existence Architecture:
//   1. Super-Logarithmic Small-Field Threshold Dominance (P(beta) = exp((log log beta)^2))
//      & Slowly Growing Odd Block-Ratio Schedule (L_m = 2m + 3, log L_m / log D_m -> 0)
//   2. Exact W(F_4)-Covariant Haar-Normalized Random-Tag Block Kernel k_beta(V, U) on D_4 (SU(2), SU(3))
//   3. Exact Live 4D D_4 Torus Tree-Gauge Determinant Count (11c + 1 -> 4 Torus Wraps, ZERO log beta / site)
//   4. D_4 Chessboard Root Decoupling, Trace-Anomaly Non-Freeness Obstruction (3 dim(g) / pi^4),
//      & Candid Tier C Mass-Gap Independence Countermodel
//
// Zero external dependencies, zero Math.random, pure outward-rounded IEEE-754 interval arithmetic.

const OUTWARD_EPS2 = 4.440892098500626e-16
const OUTWARD_TINY = 2.2250738585072014e-308

function fastUp(x: number): number {
  return x + Math.abs(x) * OUTWARD_EPS2 + OUTWARD_TINY
}

function fastDown(x: number): number {
  return x - Math.abs(x) * OUTWARD_EPS2 - OUTWARD_TINY
}

export interface Iv {
  readonly lo: number
  readonly hi: number
}

export const IV_ZERO: Iv = { lo: 0, hi: 0 }
export const IV_ONE: Iv = { lo: 1, hi: 1 }
export const IV_PI: Iv = { lo: 3.141592653589793, hi: 3.1415926535897936 }
export const IV_LN2: Iv = { lo: 0.6931471805599453, hi: 0.6931471805599454 }

export function ivNew(lo: number, hi: number): Iv {
  if (!Number.isFinite(lo) || !Number.isFinite(hi) || lo > hi) {
    throw new Error(`Invalid Iv(${lo}, ${hi})`)
  }
  return { lo, hi }
}

export function ivPoint(x: number): Iv {
  return ivNew(x, x)
}

export function ivRat(num: number, den: number): Iv {
  return ivDiv(ivPoint(num), ivPoint(den))
}

export function ivNeg(a: Iv): Iv {
  return { lo: -a.hi, hi: -a.lo }
}

export function ivAdd(a: Iv, b: Iv): Iv {
  let lo = fastDown(a.lo + b.lo)
  if (a.lo >= 0 && b.lo >= 0 && lo < 0) lo = 0
  return ivNew(lo, fastUp(a.hi + b.hi))
}

export function ivSub(a: Iv, b: Iv): Iv {
  return ivNew(fastDown(a.lo - b.hi), fastUp(a.hi - b.lo))
}

export function ivMul(a: Iv, b: Iv): Iv {
  if (a.lo >= 0 && b.lo >= 0) {
    let lo = fastDown(a.lo * b.lo)
    if (lo < 0) lo = 0
    return ivNew(lo, fastUp(a.hi * b.hi))
  }
  const p0 = a.lo * b.lo
  const p1 = a.lo * b.hi
  const p2 = a.hi * b.lo
  const p3 = a.hi * b.hi
  return ivNew(fastDown(Math.min(p0, p1, p2, p3)), fastUp(Math.max(p0, p1, p2, p3)))
}

export function ivDiv(a: Iv, b: Iv): Iv {
  if (b.lo <= 0 && b.hi >= 0) {
    throw new Error(`Interval division straddles zero: [${b.lo}, ${b.hi}]`)
  }
  const p0 = a.lo / b.lo
  const p1 = a.lo / b.hi
  const p2 = a.hi / b.lo
  const p3 = a.hi / b.hi
  let lo = fastDown(Math.min(p0, p1, p2, p3))
  if (a.lo >= 0 && b.lo > 0 && lo < 0) lo = 0
  return ivNew(lo, fastUp(Math.max(p0, p1, p2, p3)))
}

export function ivSq(a: Iv): Iv {
  if (a.lo >= 0) return ivNew(Math.max(0, fastDown(a.lo * a.lo)), fastUp(a.hi * a.hi))
  if (a.hi <= 0) return ivNew(Math.max(0, fastDown(a.hi * a.hi)), fastUp(a.lo * a.lo))
  const m = Math.max(-a.lo, a.hi)
  return ivNew(0, fastUp(m * m))
}

export function ivPow(a: Iv, e: number): Iv {
  let base = a
  let acc = IV_ONE
  let k = e
  while (k > 0) {
    if ((k & 1) === 1) acc = ivMul(acc, base)
    k >>= 1
    if (k > 0) base = ivSq(base)
  }
  return acc
}

export function ivSqrt(a: Iv): Iv {
  if (a.lo < 0) throw new Error(`Negative ivSqrt: [${a.lo}, ${a.hi}]`)
  return ivNew(Math.max(0, fastDown(Math.sqrt(a.lo))), fastUp(Math.sqrt(a.hi)))
}

function ivExpScalar(x: number): Iv {
  if (!Number.isFinite(x)) throw new Error(`Non-finite ivExpScalar(${x})`)
  if (x < -700) return ivNew(0, 1e-300)
  const k = Math.round(x / Math.LN2)
  const r = ivSub(ivPoint(x), ivMul(ivPoint(k), IV_LN2))
  let sum = IV_ONE
  let term = IV_ONE
  for (let n = 1; n <= 24; n += 1) {
    term = ivDiv(ivMul(term, r), ivPoint(n))
    sum = ivAdd(sum, term)
  }
  const rmax = Math.max(Math.abs(r.lo), Math.abs(r.hi))
  const rem = (rmax ** 25 / 1.55e25) * 2 + 1e-30
  const expR = ivNew(Math.max(0, fastDown(sum.lo - rem)), fastUp(sum.hi + rem))
  const scale = 2 ** k
  return ivNew(expR.lo * scale, expR.hi * scale)
}

export function ivExp(a: Iv): Iv {
  return ivNew(ivExpScalar(a.lo).lo, ivExpScalar(a.hi).hi)
}

function ivLnScalar(x: number): Iv {
  if (!Number.isFinite(x) || x <= 0) throw new Error(`Non-positive ivLnScalar(${x})`)
  let m = x
  let e = 0
  while (m >= 1.5) {
    m *= 0.5
    e += 1
  }
  while (m < 0.75) {
    m *= 2
    e -= 1
  }
  const mIv = ivPoint(m)
  const y = ivDiv(ivSub(mIv, IV_ONE), ivAdd(mIv, IV_ONE))
  const y2 = ivSq(y)
  let sum = IV_ZERO
  let yp = y
  for (let j = 0; j <= 20; j += 1) {
    sum = ivAdd(sum, ivDiv(yp, ivPoint(2 * j + 1)))
    yp = ivMul(yp, y2)
  }
  const ymax = Math.max(Math.abs(y.lo), Math.abs(y.hi))
  const rem = (2 * ymax ** 43) / (43 * (1 - ymax * ymax)) + 1e-30
  const lnM = ivNew(fastDown(2 * sum.lo - rem), fastUp(2 * sum.hi + rem))
  return ivAdd(lnM, ivMul(ivPoint(e), IV_LN2))
}

export function ivLn(a: Iv): Iv {
  if (a.lo <= 0) throw new Error(`Non-positive ivLn: [${a.lo}, ${a.hi}]`)
  return ivNew(ivLnScalar(a.lo).lo, ivLnScalar(a.hi).hi)
}

// =================================================================================================
// PAYLOAD TYPES (MATCHING RUST JSON SCHEMA)
// =================================================================================================

export interface SuperlogPointJson {
  beta: number
  u_lo: number
  u_hi: number
  p_lo: number
  p_hi: number
  p_sq_lo: number
  p_sq_hi: number
  t_lo: number
  t_hi: number
  beats_poly_k4_c100: boolean
  beats_poly_k8_c100: boolean
  beats_poly_k12_c100: boolean
  peierls_crushing_k12_c100_ub: number
}

export interface SchedulePointJson {
  n_steps: number
  l_last: number
  all_odd_ge_3: boolean
  log_d_lo: number
  log_d_hi: number
  ratio_log_l_over_log_d_hi: number
  cum_error_ratio_hi: number
  omega_j2_ub: number
  beta_su2_lo: number
  beta_su3_lo: number
}

export interface KernelRegimeJson {
  regime: string
  delta_plaq: number
  polar_weight: number
  axial_fallback_weight_each: number
  lambda_sum_err: number
  su2_haar_integral_err_max: number
  su2_wf4_cov_err_max: number
  su2_partition_preservation_err: number
  su3_unitarity_err_max: number
  su3_det_err_max: number
  su3_haar_integral_err_max: number
  su3_wf4_cov_err_max: number
}

export interface TreeGaugeTorusJson {
  label: string
  c_sites: number
  e_edges: number
  f_triangles: number
  tree_edges: number
  free_cotree_links: number
  peeled_triangle_links: number
  unwrapped_torus_holonomies: number
  peeling_triangular_verified: boolean
  f2_triangle_rank: number | null
  f2_betti_1: number | null
  su2_chessboard_root_factor_hi: number
  su3_chessboard_root_factor_hi: number
}

export interface WickPointJson {
  r: number
  ym_scaled_su3: number
  free_maxwell_a_neg8_k0_scaled: number
  free_log1_a_neg8_k1_scaled: number
  subleading_a_neg7_k3_scaled: number
}

export interface GaplessCountermodelJson {
  delta_candidate: number
  mu_below_delta: number
  mu_over_delta_sq: number
  witness_s: number
  g_at_s: number
  exp_bound_at_s: number
  exceeds_exp_bound: boolean
}

export interface D4SuperlogBalabanPayload {
  module: string
  mode: string
  wall_ms: number
  pillar1_superlog_and_schedule: {
    kappa_su2_lo: number
    kappa_su3_lo: number
    schedule_ratio_monotone_decreasing: boolean
    threshold_ladder: SuperlogPointJson[]
    odd_block_schedule: SchedulePointJson[]
  }
  pillar2_random_tag_kernel: {
    su2_z_beta_bessel_vs_gl_err: number
    su3_z_beta_at_2: number
    regimes: KernelRegimeJson[]
  }
  pillar3_d4_tree_gauge: {
    tori: TreeGaugeTorusJson[]
  }
  pillar4_chessboard_trace_anomaly_and_honesty: {
    trace_anomaly_su2_lo: number
    trace_anomaly_su2_hi: number
    trace_anomaly_su3_lo: number
    trace_anomaly_su3_hi: number
    chessboard_c65536_su2_root_hi: number
    chessboard_c65536_su3_root_hi: number
    wick_obstruction_ladder: WickPointJson[]
    gapless_countermodel: GaplessCountermodelJson[]
    tier_c_honesty: {
      uv_existence_decoupled_from_crossover: boolean
      mass_gap_proved: boolean
      infinite_volume_uniqueness_proved: boolean
      crossover_window_closed: boolean
    }
  }
}

// =================================================================================================
// 1. PILLAR 1: SUPER-LOGARITHMIC THRESHOLD & ODD BLOCK-RATIO SCHEDULE
// =================================================================================================

export function evaluateSuperlogThresholdTs(
  beta: number,
  opts?: { downgradeToPolylogPower?: number },
): SuperlogPointJson {
  const bIv = ivPoint(beta)
  const logB = ivLn(bIv)
  const u = ivLn(logB)
  const uSq = ivSq(u)
  const p =
    opts?.downgradeToPolylogPower !== undefined
      ? ivPow(logB, opts.downgradeToPolylogPower)
      : ivExp(uSq)
  const pSq =
    opts?.downgradeToPolylogPower !== undefined
      ? ivSq(p)
      : ivExp(ivMul(uSq, ivPoint(2)))
  const t = ivDiv(p, ivSqrt(bIv))
  const cEnt = ivPoint(100)
  const cPeierls = ivRat(1, 100)
  const poly4 = ivMul(cEnt, ivPow(logB, 4))
  const poly8 = ivMul(cEnt, ivPow(logB, 8))
  const poly12 = ivMul(cEnt, ivPow(logB, 12))
  const crush12 = ivMul(poly12, ivExp(ivNeg(ivMul(cPeierls, pSq))))
  return {
    beta,
    u_lo: u.lo,
    u_hi: u.hi,
    p_lo: p.lo,
    p_hi: p.hi,
    p_sq_lo: pSq.lo,
    p_sq_hi: pSq.hi,
    t_lo: t.lo,
    t_hi: t.hi,
    beats_poly_k4_c100: pSq.lo > poly4.hi,
    beats_poly_k8_c100: pSq.lo > poly8.hi,
    beats_poly_k12_c100: pSq.lo > poly12.hi,
    peierls_crushing_k12_c100_ub: crush12.hi,
  }
}

export function evaluateOddBlockScheduleTs(
  nSteps: number,
  opts?: { fixedBlockRatio?: number; evenBlockRatio?: boolean },
): SchedulePointJson {
  const pi2 = ivSq(IV_PI)
  const kappaSu2 = ivDiv(ivPoint(22), ivMul(ivPoint(24), pi2))
  const kappaSu3 = ivDiv(ivPoint(33), ivMul(ivPoint(24), pi2))
  const barBeta = ivPoint(50)
  const dErr = ivPoint(2)

  let logD = IV_ZERO
  let allOdd = true
  let lLast = 3
  for (let m = 0; m < nSteps; m += 1) {
    const lM =
      opts?.fixedBlockRatio !== undefined
        ? opts.fixedBlockRatio
        : opts?.evenBlockRatio
          ? 2 * m + 4
          : 2 * m + 3
    if (lM < 3 || lM % 2 === 0) allOdd = false
    lLast = lM
    logD = ivAdd(logD, ivLn(ivPoint(lM)))
  }
  const logLLast = ivLn(ivPoint(lLast))
  const ratio = ivDiv(logLLast, logD)
  const cumErrRatio = ivDiv(ivMul(ivPoint(nSteps), dErr), logD)
  const omegaJ2 = ivDiv(logLLast, ivPoint(4))
  const betaSu2 = ivAdd(barBeta, ivMul(kappaSu2, logD))
  const betaSu3 = ivAdd(barBeta, ivMul(kappaSu3, logD))
  return {
    n_steps: nSteps,
    l_last: lLast,
    all_odd_ge_3: allOdd,
    log_d_lo: logD.lo,
    log_d_hi: logD.hi,
    ratio_log_l_over_log_d_hi: ratio.hi,
    cum_error_ratio_hi: cumErrRatio.hi,
    omega_j2_ub: omegaJ2.hi,
    beta_su2_lo: betaSu2.lo,
    beta_su3_lo: betaSu3.lo,
  }
}

export function kappaGExactIvTs(cG: number): Iv {
  return ivDiv(ivPoint(11 * cG), ivMul(ivPoint(24), ivSq(IV_PI)))
}

// =================================================================================================
// 2. PILLAR 2: W(F_4)-COVARIANT HAAR-NORMALIZED RANDOM-TAG BLOCK KERNEL (SU(2) & SU(3))
// =================================================================================================

export function gaussLegendreTs(n: number): { xs: number[]; ws: number[] } {
  const xs = new Array<number>(n).fill(0)
  const ws = new Array<number>(n).fill(0)
  const m = Math.floor((n + 1) / 2)
  for (let i = 0; i < m; i += 1) {
    let z = Math.cos((Math.PI * (i + 0.75)) / (n + 0.5))
    let pp = 0
    for (let it = 0; it < 50; it += 1) {
      let p1 = 1
      let p2 = 0
      for (let j = 1; j <= n; j += 1) {
        const p3 = p2
        p2 = p1
        p1 = ((2 * j - 1) * z * p2 - (j - 1) * p3) / j
      }
      pp = (n * (z * p1 - p2)) / (z * z - 1)
      const z1 = z
      z = z1 - p1 / pp
      if (Math.abs(z - z1) < 1e-15) break
    }
    xs[i] = -z
    xs[n - 1 - i] = z
    const w = 2 / ((1 - z * z) * pp * pp)
    ws[i] = w
    ws[n - 1 - i] = w
  }
  return { xs, ws }
}

export function su2ZBetaBesselIvTs(x: number): Iv {
  const xIv = ivPoint(x)
  const halfSq = ivSq(ivDiv(xIv, ivPoint(2)))
  let sum = IV_ZERO
  let term = IV_ONE
  for (let k = 0; k <= 60; k += 1) {
    sum = ivAdd(sum, term)
    const kf = k + 1
    term = ivDiv(ivMul(term, halfSq), ivPoint(kf * (kf + 1)))
  }
  const besselRatio = ivNew(sum.lo, fastUp(sum.hi + term.hi * 2 + 1e-30))
  return ivMul(ivExp(ivNeg(xIv)), besselRatio)
}

type Quat = [number, number, number, number]

function quatMul(a: Quat, b: Quat): Quat {
  return [
    a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
    a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
    a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
    a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0],
  ]
}

function quatInv(a: Quat): Quat {
  return [a[0], -a[1], -a[2], -a[3]]
}

function quatExpSu2(axis: [number, number, number]): Quat {
  const theta = Math.hypot(axis[0], axis[1], axis[2])
  if (theta < 1e-14) return [1, axis[0], axis[1], axis[2]]
  const s = Math.sin(theta) / theta
  return [Math.cos(theta), axis[0] * s, axis[1] * s, axis[2] * s]
}

function quatNormalize(a: Quat): Quat {
  const n = Math.hypot(a[0], a[1], a[2], a[3])
  if (n < 1e-12) throw new Error('Singular zero quaternion in polar normalization')
  return [a[0] / n, a[1] / n, a[2] / n, a[3] / n]
}

export function evaluateSu2RandomTagKernelTs(opts?: {
  regime?: 'small_field' | 'transition_blend' | 'wild_large_field'
  bk?: number
  corruptZBetaScale?: number
  unnormalizedLambdaScale?: number
  breakWf4PathWeights?: boolean
  nTheta?: number
  nPhi?: number
}): {
  integralVal: number
  integralErr: number
  wf4CovErr: number
  lambdaSumErr: number
} {
  const regime = opts?.regime ?? 'wild_large_field'
  const bk = opts?.bk ?? 2.0
  const nTheta = opts?.nTheta ?? 20
  const nPhi = opts?.nPhi ?? 14

  const axes: [number, number, number][] =
    regime === 'small_field'
      ? [
          [0.02, 0.015, -0.01],
          [0.022, -0.014, 0.012],
          [0.018, 0.016, 0.011],
          [0.021, -0.012, -0.013],
        ]
      : regime === 'transition_blend'
        ? [
            [0.14, 0.09, -0.07],
            [0.11, -0.12, 0.08],
            [0.15, 0.06, 0.1],
            [0.09, -0.1, -0.11],
          ]
        : [
            [1.45, 0.62, -0.88],
            [-1.44, -0.61, 0.89],
            [0.72, -1.51, 0.94],
            [-0.71, 1.52, -0.93],
          ]

  const lamPolar = regime === 'small_field' ? 1.0 : regime === 'transition_blend' ? 0.5 : 0.0
  const lamScale = opts?.unnormalizedLambdaScale ?? 1.0
  const pathFracs = opts?.breakWf4PathWeights ? [0.55, 0.25, 0.15, 0.05] : [0.25, 0.25, 0.25, 0.25]

  const paths = axes.map(quatExpSu2)
  const targets: Quat[] = []
  const lambdas: number[] = []
  if (lamPolar > 0) {
    const sum: Quat = [0, 0, 0, 0]
    for (const p of paths) {
      for (let c = 0; c < 4; c += 1) sum[c]! += p[c]!
    }
    targets.push(quatNormalize(sum))
    lambdas.push(lamPolar * lamScale)
  }
  for (let j = 0; j < 4; j += 1) {
    targets.push(paths[j]!)
    lambdas.push((1 - lamPolar) * pathFracs[j]! * lamScale)
  }
  const lambdaSum = lambdas.reduce((a, b) => a + b, 0)
  const zIv = su2ZBetaBesselIvTs(bk)
  const zBeta = 0.5 * (zIv.lo + zIv.hi) * (opts?.corruptZBetaScale ?? 1.0)

  const { xs: xt, ws: wt } = gaussLegendreTs(nTheta)
  const { xs: xa, ws: wa } = gaussLegendreTs(nPhi)
  const db = (2 * Math.PI) / nPhi
  const norm = 1 / (2 * Math.PI * Math.PI)
  let total = 0
  for (let it = 0; it < nTheta; it += 1) {
    const t = 0.5 * Math.PI * (xt[it]! + 1)
    const st = Math.sin(t)
    const ct = Math.cos(t)
    const jt = 0.5 * Math.PI * wt[it]! * st * st
    for (let ia = 0; ia < nPhi; ia += 1) {
      const a = 0.5 * Math.PI * (xa[ia]! + 1)
      const sa = Math.sin(a)
      const ca = Math.cos(a)
      const jta = jt * (0.5 * Math.PI * wa[ia]! * sa)
      for (let ib = 0; ib < nPhi; ib += 1) {
        const b = (ib + 0.5) * db
        const v: Quat = [ct, st * ca, st * sa * Math.cos(b), st * sa * Math.sin(b)]
        let kv = 0
        for (let k = 0; k < targets.length; k += 1) {
          const lam = lambdas[k]!
          if (lam > 0) {
            const dot = quatMul(v, quatInv(targets[k]!))[0]
            kv += (lam * Math.exp(-bk * (1 - dot))) / zBeta
          }
        }
        total += jta * db * norm * kv
      }
    }
  }

  // W(F_4) permutation covariance check
  const vProbe = quatExpSu2([0.37, -0.52, 0.29])
  const evalAtPaths = (ps: Quat[]): number => {
    let acc = 0
    if (lamPolar > 0) {
      const s: Quat = [0, 0, 0, 0]
      for (const p of ps) for (let c = 0; c < 4; c += 1) s[c]! += p[c]!
      const q0 = quatNormalize(s)
      acc += (lamPolar * lamScale * Math.exp(-bk * (1 - quatMul(vProbe, quatInv(q0))[0]))) / zBeta
    }
    for (let j = 0; j < 4; j += 1) {
      const lam = (1 - lamPolar) * pathFracs[j]! * lamScale
      acc += (lam * Math.exp(-bk * (1 - quatMul(vProbe, quatInv(ps[j]!))[0]))) / zBeta
    }
    return acc
  }
  const baseVal = evalAtPaths(paths)
  const permVal = evalAtPaths([paths[1]!, paths[2]!, paths[3]!, paths[0]!])
  const wf4CovErr = Math.abs(permVal - baseVal) / Math.max(Math.abs(baseVal), 1e-15)

  return {
    integralVal: total,
    integralErr: Math.abs(total - 1),
    wf4CovErr,
    lambdaSumErr: Math.abs(lambdaSum - 1),
  }
}

export function su3ZBetaWeylTs(bk: number, nGl = 24): number {
  const { xs, ws } = gaussLegendreTs(nGl)
  const pre = 1 / (6 * 4 * Math.PI * Math.PI)
  let sum = 0
  for (let i = 0; i < nGl; i += 1) {
    const t1 = Math.PI * xs[i]!
    const w1 = Math.PI * ws[i]!
    for (let j = 0; j < nGl; j += 1) {
      const t2 = Math.PI * xs[j]!
      const w2 = Math.PI * ws[j]!
      const t3 = -(t1 + t2)
      const vand =
        2 * (1 - Math.cos(t1 - t2)) * 2 * (1 - Math.cos(t1 - t3)) * 2 * (1 - Math.cos(t2 - t3))
      const reTr = Math.cos(t1) + Math.cos(t2) + Math.cos(t3)
      sum += w1 * w2 * pre * vand * Math.exp(-bk * (1 - reTr / 3))
    }
  }
  return sum
}

// =================================================================================================
// 3. PILLAR 3: LIVE 4D D_4 TORUS TREE-GAUGE DETERMINANT COUNT (11c + 1 -> 4 TORUS WRAPS)
// =================================================================================================

const D4_POS_SIMPLE: readonly [number, number, number, number][] = [
  [1, 0, 0, 0],
  [0, 1, 0, 0],
  [0, 0, 1, 0],
  [0, 0, 0, 1],
  [1, 1, 0, 0],
  [0, 1, 1, 0],
  [0, 1, 0, 1],
  [1, 1, 1, 0],
  [1, 1, 0, 1],
  [0, 1, 1, 1],
  [1, 1, 1, 1],
  [1, 2, 1, 1],
]

const D4_POS_CART: readonly [number, number, number, number][] = [
  [1, 1, 0, 0],
  [1, -1, 0, 0],
  [1, 0, 1, 0],
  [1, 0, -1, 0],
  [1, 0, 0, 1],
  [1, 0, 0, -1],
  [0, 1, 1, 0],
  [0, 1, -1, 0],
  [0, 1, 0, 1],
  [0, 1, 0, -1],
  [0, 0, 1, 1],
  [0, 0, 1, -1],
]

function modEuclid(x: number, m: number): number {
  return ((x % m) + m) % m
}

function positiveRootTriples(
  roots: readonly [number, number, number, number][],
): [number, number, number][] {
  const out: [number, number, number][] = []
  for (let a = 0; a < 12; a += 1) {
    for (let b = 0; b < 12; b += 1) {
      const s0 = roots[a]![0] + roots[b]![0]
      const s1 = roots[a]![1] + roots[b]![1]
      const s2 = roots[a]![2] + roots[b]![2]
      const s3 = roots[a]![3] + roots[b]![3]
      for (let c = 0; c < 12; c += 1) {
        if (
          roots[c]![0] === s0 &&
          roots[c]![1] === s1 &&
          roots[c]![2] === s2 &&
          roots[c]![3] === s3
        ) {
          out.push([a, b, c])
        }
      }
    }
  }
  return out
}

export interface TorusGraphTs {
  label: string
  nSites: number
  edges: [number, number][]
  triangles: [number, number, number][]
}

export function buildD4SimpleBasisTorusTs(
  l: number,
  opts?: { includeNonContractibleWrapCycles?: boolean },
): TorusGraphTs {
  const c = l * l * l * l
  const idx = (a: number, b: number, d: number, e: number): number =>
    (((modEuclid(a, l) * l + modEuclid(b, l)) * l + modEuclid(d, l)) * l + modEuclid(e, l))

  const edges: [number, number][] = []
  const sitePosEdge: number[][] = Array.from({ length: c }, () => new Array<number>(12).fill(0))
  for (let a = 0; a < l; a += 1) {
    for (let b = 0; b < l; b += 1) {
      for (let d = 0; d < l; d += 1) {
        for (let e = 0; e < l; e += 1) {
          const u = idx(a, b, d, e)
          for (let ri = 0; ri < 12; ri += 1) {
            const r = D4_POS_SIMPLE[ri]!
            const v = idx(a + r[0], b + r[1], d + r[2], e + r[3])
            const eid = edges.length
            edges.push([u, v])
            sitePosEdge[u]![ri] = eid
          }
        }
      }
    }
  }

  const triples = positiveRootTriples(D4_POS_SIMPLE)
  const triangles: [number, number, number][] = []
  for (let a = 0; a < l; a += 1) {
    for (let b = 0; b < l; b += 1) {
      for (let d = 0; d < l; d += 1) {
        for (let e = 0; e < l; e += 1) {
          const u = idx(a, b, d, e)
          for (const [ra, rb, rc] of triples) {
            const eAb = sitePosEdge[u]![ra]!
            const rA = D4_POS_SIMPLE[ra]!
            const v = idx(a + rA[0], b + rA[1], d + rA[2], e + rA[3])
            const eBc = sitePosEdge[v]![rb]!
            const eAc = sitePosEdge[u]![rc]!
            triangles.push([eAb, eBc, eAc])
          }
        }
      }
    }
  }

  // Optional mutant injection: adding non-contractible wrap-around 3-cycles on L=3 destroys b_1 = 4!
  if (opts?.includeNonContractibleWrapCycles && l === 3) {
    for (let axis = 0; axis < 4; axis += 1) {
      const r = D4_POS_SIMPLE[axis]!
      const u0 = idx(0, 0, 0, 0)
      const u1 = idx(r[0], r[1], r[2], r[3])
      const u2 = idx(2 * r[0], 2 * r[1], 2 * r[2], 2 * r[3])
      triangles.push([sitePosEdge[u0]![axis]!, sitePosEdge[u1]![axis]!, sitePosEdge[u2]![axis]!])
    }
  }

  return { label: `D4_simple_L${l}_c${c}`, nSites: c, edges, triangles }
}

export function buildD4CartesianPeriodTorusTs(period: number): TorusGraphTs {
  const coordToId = new Int32Array(period ** 4).fill(-1)
  const idToCoord: [number, number, number, number][] = []
  for (let a = 0; a < period; a += 1) {
    for (let b = 0; b < period; b += 1) {
      for (let d = 0; d < period; d += 1) {
        for (let e = 0; e < period; e += 1) {
          if ((a + b + d + e) % 2 === 0) {
            const flat = (((a * period + b) * period + d) * period + e)
            coordToId[flat] = idToCoord.length
            idToCoord.push([a, b, d, e])
          }
        }
      }
    }
  }
  const c = idToCoord.length
  const idx = (a: number, b: number, d: number, e: number): number =>
    coordToId[
      (((modEuclid(a, period) * period + modEuclid(b, period)) * period + modEuclid(d, period)) *
        period +
        modEuclid(e, period))
    ]!

  const edges: [number, number][] = []
  const sitePosEdge: number[][] = Array.from({ length: c }, () => new Array<number>(12).fill(0))
  for (let u = 0; u < c; u += 1) {
    const [a, b, d, e] = idToCoord[u]!
    for (let ri = 0; ri < 12; ri += 1) {
      const r = D4_POS_CART[ri]!
      const v = idx(a + r[0], b + r[1], d + r[2], e + r[3])
      const eid = edges.length
      edges.push([u, v])
      sitePosEdge[u]![ri] = eid
    }
  }

  const triples = positiveRootTriples(D4_POS_CART)
  const triangles: [number, number, number][] = []
  for (let u = 0; u < c; u += 1) {
    const [a, b, d, e] = idToCoord[u]!
    for (const [ra, rb, rc] of triples) {
      const eAb = sitePosEdge[u]![ra]!
      const rA = D4_POS_CART[ra]!
      const v = idx(a + rA[0], b + rA[1], d + rA[2], e + rA[3])
      const eBc = sitePosEdge[v]![rb]!
      const eAc = sitePosEdge[u]![rc]!
      triangles.push([eAb, eBc, eAc])
    }
  }

  return { label: `D4_cartesian_P${period}_c${c}`, nSites: c, edges, triangles }
}

export function analyzeD4TorusTreeGaugeTs(
  g: TorusGraphTs,
  opts?: { naivePerSiteLogBeta?: boolean },
): TreeGaugeTorusJson {
  const c = g.nSites
  const eCnt = g.edges.length
  const fCnt = g.triangles.length

  const adj: [number, number][][] = Array.from({ length: c }, () => [])
  for (let eid = 0; eid < eCnt; eid += 1) {
    const [u, v] = g.edges[eid]!
    adj[u]!.push([v, eid])
    adj[v]!.push([u, eid])
  }

  const visited = new Uint8Array(c)
  const inTree = new Uint8Array(eCnt)
  const queue: number[] = [0]
  visited[0] = 1
  let head = 0
  let treeEdges = 0
  while (head < queue.length) {
    const u = queue[head++]!
    for (const [v, eid] of adj[u]!) {
      if (!visited[v]) {
        visited[v] = 1
        inTree[eid] = 1
        treeEdges += 1
        queue.push(v)
      }
    }
  }

  const edgeToTris: number[][] = Array.from({ length: eCnt }, () => [])
  for (let tid = 0; tid < fCnt; tid += 1) {
    for (const eid of g.triangles[tid]!) edgeToTris[eid]!.push(tid)
  }

  const known = new Uint8Array(eCnt)
  const triKnown = new Uint8Array(fCnt)
  const ready: number[] = []
  let rHead = 0

  const markKnown = (eid: number): void => {
    if (known[eid]) return
    known[eid] = 1
    for (const tid of edgeToTris[eid]!) {
      triKnown[tid]! += 1
      if (triKnown[tid] === 2) ready.push(tid)
    }
  }

  for (let eid = 0; eid < eCnt; eid += 1) {
    if (inTree[eid]) markKnown(eid)
  }

  const peeled: [number, number][] = []
  const wraps: number[] = []
  let nextScan = 0
  while (true) {
    while (rHead < ready.length) {
      const tid = ready[rHead++]!
      if (triKnown[tid] !== 2) continue
      const tri = g.triangles[tid]!
      let unknown = -1
      for (const eid of tri) {
        if (!known[eid]) {
          unknown = eid
          break
        }
      }
      if (unknown >= 0) {
        peeled.push([unknown, tid])
        markKnown(unknown)
      }
    }
    while (nextScan < eCnt && known[nextScan]) nextScan += 1
    if (nextScan >= eCnt) break
    wraps.push(nextScan)
    markKnown(nextScan)
  }

  // Independent triangularity check
  const chk = new Uint8Array(inTree)
  for (const w of wraps) chk[w] = 1
  let triangularOk = true
  for (const [eid, tid] of peeled) {
    if (chk[eid]) {
      triangularOk = false
      break
    }
    let found = false
    for (const te of g.triangles[tid]!) {
      if (te === eid) found = true
      else if (!chk[te]) triangularOk = false
    }
    if (!found) triangularOk = false
    chk[eid] = 1
  }
  for (let eid = 0; eid < eCnt; eid += 1) {
    if (!chk[eid]) triangularOk = false
  }

  const logBarBeta = ivLn(ivPoint(50))
  const su2Root = opts?.naivePerSiteLogBeta
    ? ivExp(ivMul(logBarBeta, ivPoint(6)))
    : ivExp(ivDiv(ivMul(logBarBeta, ivPoint(6)), ivPoint(c)))
  const su3Root = opts?.naivePerSiteLogBeta
    ? ivExp(ivMul(logBarBeta, ivPoint(16)))
    : ivExp(ivDiv(ivMul(logBarBeta, ivPoint(16)), ivPoint(c)))

  return {
    label: g.label,
    c_sites: c,
    e_edges: eCnt,
    f_triangles: fCnt,
    tree_edges: treeEdges,
    free_cotree_links: eCnt - treeEdges,
    peeled_triangle_links: peeled.length,
    unwrapped_torus_holonomies: wraps.length,
    peeling_triangular_verified: triangularOk,
    f2_triangle_rank: null,
    f2_betti_1: null,
    su2_chessboard_root_factor_hi: su2Root.hi,
    su3_chessboard_root_factor_hi: su3Root.hi,
  }
}

// =================================================================================================
// 4. PILLAR 4: TRACE ANOMALY NON-FREENESS & TIER C GAPLESS COUNTERMODEL
// =================================================================================================

export function evaluateTraceAnomalyIvTs(dimG: number): Iv {
  return ivDiv(ivPoint(3 * dimG), ivPow(IV_PI, 4))
}

export function evaluateWickScaledTs(a: number, k: number, r: number, coeff = 1.0): number {
  const logInvR = Math.log(1 / r)
  return coeff * Math.pow(r, a + 8) * Math.pow(logInvR, k + 2)
}

export function evaluateGaplessCountermodelTs(
  delta: number,
  cPrefactor = 10.0,
  opts?: { addArtificialGap?: number },
): GaplessCountermodelJson {
  const gap = opts?.addArtificialGap ?? 0
  const mu = gap >= delta ? 0 : 1 - (1 + (delta - gap)) * Math.exp(-(delta - gap))
  const muRatio = mu / (delta * delta)
  let s = 20 / delta
  const gFn = (x: number): number => Math.exp(-gap * x) / ((x + 1) * (x + 1))
  if (gap < delta) {
    while (gFn(s) <= cPrefactor * Math.exp(-delta * s) && s < 1e9) {
      s *= 1.5
    }
  }
  const gS = gFn(s)
  const expB = cPrefactor * Math.exp(-delta * s)
  return {
    delta_candidate: delta,
    mu_below_delta: mu,
    mu_over_delta_sq: muRatio,
    witness_s: s,
    g_at_s: gS,
    exp_bound_at_s: expB,
    exceeds_exp_bound: gS > expB,
  }
}
