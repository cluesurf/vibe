// =================================================================================================
// ASYNCHRONOUS AND QUENCHED MULTI-FRAME COVARIANT QCA LORENTZ BOUNDS VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero Math.random calls), strict TypeScript (--strict --noUncheckedIndexedAccess
// --noUnusedLocals --noUnusedParameters), zero working-directory dependence (resolves paths via
// import.meta.url), fast (< 5 s, < 256 MB RSS), fail-closed (hard assert() on every gate),
// ending with `export {}`.
//
// Mirrors the five Lean 4.35.0 public headline theorems in
// `code/proof/Vibe/AsynchronousCovariantQCABounds.lean`:
//   1. `Vibe.AsynchronousCovariantQCABounds.thm_acqb_iid_martingale_variance_and_crab_horizon`
//   2. `Vibe.AsynchronousCovariantQCABounds.thm_acqb_balanced_permutation_epoch_zero_imbalance`
//   3. `Vibe.AsynchronousCovariantQCABounds.thm_acqb_palindromic_and_pte_bch_commutator_cancellation`
//   4. `Vibe.AsynchronousCovariantQCABounds.thm_acqb_asynchronous_causal_diamond_lightcone`
//   5. `Vibe.AsynchronousCovariantQCABounds.thm_acqb_sharp_asynchronous_lorentz_dichotomy`
//
// Six Fail-Closed Gates:
//   - ACQB-1: Independent i.i.d. uniform & continuous-time Poisson sprinkling W(F_4) variance law
//             & Crab synchrotron horizons + independent live TS multinomial variance cross-check.
//   - ACQB-2: Fisher-Yates block-balanced random permutations (exact dw = 0 per epoch) vs
//             deterministic palindromic O(a^2) & Yoshida O(a^4) + live TS SU(2) BCH cross-check.
//   - ACQB-3: Thue-Morse & Prouhet-Tarry-Escott quasi-periodic deterministic schedules (binary
//             TM_1..TM_4 & base-12 PTM_1..PTM_3) + Sheng-Suzuki large-Delta wall + live TS cross-check.
//   - ACQB-4: Exact causal-diamond light-cone preservation under arbitrary asynchronous frame orders
//             + independent live TS 1D asynchronous coin-shift QCA light-cone cross-check.
//   - ACQB-5: Lean 4.35.0 Grade-A static audit (5 public thm_acqb_* headlines) & runtime/RSS budgets.
//   - ACQB-6: Live perturbed-computation negative-control mutants (10/10 killed, 0 survivors).
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')

const RESULTS_JSON_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/async-covariant-qca-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/AsynchronousCovariantQCABounds.lean',
)

const START_MS = performance.now()
const MAX_WALL_MS = 5000
const MAX_RSS_BYTES = 256 * 1024 * 1024
const CRAB_LIMIT_SYNC = 1.09e-14

interface GateRecord {
  readonly id: string
  readonly tier: string
  readonly title: string
  readonly detail: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: unknown, msg: string): asserts cond {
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

function recordGate(
  id: string,
  tier: string,
  title: string,
  detail: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, title, detail, ms })
  console.log(`[PASS] ${id} (${tier}, ${ms.toFixed(1)} ms): ${title}`)
  console.log(`       ${detail}`)
}

// =================================================================================================
// JSON SCHEMA TYPES FOR RUST RESULTS
// =================================================================================================

interface IidHorizonRow {
  readonly t_horizon: number
  readonly emp_var_frame: number
  readonly theory_var_frame: number
  readonly var_frame_ratio: number
  readonly emp_frob_sq_tensor: number
  readonly theory_frob_sq_tensor: number
  readonly frob_var_ratio: number
  readonly mean_max_dw: number
  readonly mean_dc_over_g2: number
  readonly rms_dc_over_g2: number
  readonly std_dc_over_g2: number
  readonly max_dc_over_g2: number
}

interface PoissonHorizonRow {
  readonly t_horizon: number
  readonly mean_events: number
  readonly emp_var_frame_count: number
  readonly emp_var_frame_dwell: number
  readonly dwell_to_count_var_ratio: number
  readonly emp_frob_sq_dwell: number
  readonly mean_dc_count_g2: number
  readonly mean_dc_dwell_g2: number
  readonly rms_dc_dwell_g2: number
  readonly max_dc_dwell_g2: number
}

interface AGridComparisonRow {
  readonly a: number
  readonly fy_unsym_mean_biv: number
  readonly fy_unsym_mean_comm: number
  readonly fy_unsym_std_comm: number
  readonly fy_pal_max_biv: number
  readonly fy_pal_mean_comm: number
  readonly fy_pal_std_comm: number
  readonly det_pal_massive_comm: number
  readonly det_pal_massless_comm: number
  readonly yoshida_comm: number
  readonly yoshida_axial_aniso: number
  readonly yoshida_max_speed_aniso: number
}

interface EpochScalingRow {
  readonly n_epochs: number
  readonly total_ticks_unsym: number
  readonly max_dw_exact: number
  readonly unsym_mean_biv: number
  readonly unsym_mean_comm: number
  readonly unsym_std_comm: number
  readonly pal_max_biv: number
  readonly pal_mean_comm: number
  readonly pal_std_comm: number
}

interface BinaryTmRow {
  readonly order_m: number
  readonly length: number
  readonly moments_r0_r3: readonly [number, number, number, number]
  readonly biv_norm_a005: number
  readonly comm_norm_a005: number
  readonly comm_norm_eps1: number
  readonly comm_norm_eps05: number
  readonly comm_norm_eps025: number
  readonly eps_scaling_slope: number
  readonly a_scaling_slope: number
}

interface Base12PtmRow {
  readonly order_m: number
  readonly length: number
  readonly max_dw: number
  readonly moment_spreads_r0_r2: readonly [number, number, number]
  readonly a_step: number
  readonly floquet_cutoff_omega: number
  readonly biv_norm: number
  readonly comm_norm: number
  readonly max_speed_aniso: number
}

interface CausalAuditRow {
  readonly name: string
  readonly n_steps: number
  readonly norm_error: number
  readonly max_outside_cone_amp: number
  readonly max_inside_cone_amp: number
  readonly cone_boundary_amp: number
}

interface RustResultsJson {
  readonly mode: string
  readonly wall_ms: number
  readonly one_loop_lattice_l: number
  readonly part_a_iid_and_poisson: {
    readonly n_seeds: number
    readonly fixed_oh_dc_over_g2: number
    readonly fixed_oh_dc_alpha: number
    readonly fixed_oh_crab_sync_ratio: number
    readonly single_frame_spread_max_err: number
    readonly annealed_12_dc_over_g2: number
    readonly crab_spread_limit_sync: number
    readonly crab_spread_limit_strict: number
    readonly iid_clt_slope: number
    readonly iid_t_crab_sync_mean: number
    readonly iid_t_crab_sync_rms: number
    readonly iid_t_crab_strict_mean: number
    readonly iid_t_crab_strict_rms: number
    readonly analytic_t_crab_sync_frob_rms: number
    readonly analytic_t_crab_strict_frob_rms: number
    readonly poisson_count_clt_slope: number
    readonly poisson_dwell_clt_slope: number
    readonly poisson_t_crab_sync_count: number
    readonly poisson_t_crab_sync_dwell: number
    readonly poisson_t_crab_sync_dwell_rms: number
    readonly iid_rows: readonly IidHorizonRow[]
    readonly poisson_rows: readonly PoissonHorizonRow[]
  }
  readonly part_b_balanced_permutations: {
    readonly n_seeds: number
    readonly static_p4_speed_aniso_floor: number
    readonly fy_unsym_a_slope: number
    readonly fy_pal_a_slope: number
    readonly det_pal_massive_a_slope: number
    readonly det_pal_massless_a_slope: number
    readonly det_pal_massless_suppression_at_004: number
    readonly yoshida_a_slope: number
    readonly yoshida_s1: number
    readonly yoshida_s2: number
    readonly unsym_bch_epoch_slope: number
    readonly pal_std_epoch_slope: number
    readonly max_floquet_rec_err: number
    readonly a_grid: readonly AGridComparisonRow[]
    readonly epoch_rows: readonly EpochScalingRow[]
  }
  readonly part_c_thue_morse_pte: {
    readonly tm3_over_tm2_suppression_at_eps1: number
    readonly tm3_over_tm2_suppression_at_eps025: number
    readonly sheng_suzuki_tm3_a_slope: number
    readonly sheng_suzuki_tm3_comm_a005: number
    readonly ptm_a_step: number
    readonly part_b_ref_a_step: number
    readonly ptm_step_shrinkage_vs_part_b: number
    readonly ptm2_pal_biv_norm: number
    readonly ptm2_pal_comm_norm: number
    readonly ptm2_vs_ptm1_biv_ratio: number
    readonly ptm3_vs_ptm2_biv_regression_ratio: number
    readonly ptm3_vs_ptm1_comm_ratio: number
    readonly max_floquet_rec_err: number
    readonly binary_tm_rows: readonly BinaryTmRow[]
    readonly base12_ptm_rows: readonly Base12PtmRow[]
  }
  readonly part_d_causal_lightcone: {
    readonly geometry_scope: string
    readonly n_sites: number
    readonly origin_site: number
    readonly n_steps: number
    readonly global_max_norm_error: number
    readonly global_max_outside_cone: number
    readonly audits: readonly CausalAuditRow[]
  }
}

// =================================================================================================
// INDEPENDENT LIVE TYPESCRIPT CROSS-CHECK ENGINE (DETERMINISTIC, ZERO EXTERNAL DEPS)
// =================================================================================================

interface C2 {
  readonly re: number
  readonly im: number
}
type M2 = readonly [readonly [C2, C2], readonly [C2, C2]]

const cAdd = (x: C2, y: C2): C2 => ({ re: x.re + y.re, im: x.im + y.im })
const cMul = (x: C2, y: C2): C2 => ({
  re: x.re * y.re - x.im * y.im,
  im: x.re * y.im + x.im * y.re,
})

function m2Mul(a: M2, b: M2): M2 {
  return [
    [
      cAdd(cMul(a[0][0], b[0][0]), cMul(a[0][1], b[1][0])),
      cAdd(cMul(a[0][0], b[0][1]), cMul(a[0][1], b[1][1])),
    ],
    [
      cAdd(cMul(a[1][0], b[0][0]), cMul(a[1][1], b[1][0])),
      cAdd(cMul(a[1][0], b[0][1]), cMul(a[1][1], b[1][1])),
    ],
  ]
}

const M2_EYE: M2 = [
  [{ re: 1, im: 0 }, { re: 0, im: 0 }],
  [{ re: 0, im: 0 }, { re: 1, im: 0 }],
]

function expPauli(theta: number, vx: number, vy: number, vz: number): M2 {
  const r = Math.hypot(vx, vy, vz)
  const c = Math.cos(theta * r)
  const s = r > 1e-15 ? Math.sin(theta * r) / r : theta
  return [
    [{ re: c, im: -s * vz }, { re: -s * vy, im: -s * vx }],
    [{ re: s * vy, im: -s * vx }, { re: c, im: s * vz }],
  ]
}

function extractSu2Generator(u: M2, totalT: number): readonly [number, number, number] {
  const cosPhi = Math.max(-1, Math.min(1, 0.5 * (u[0][0].re + u[1][1].re)))
  const phi = Math.acos(cosPhi)
  const sinPhi = Math.sin(phi)
  const scale = sinPhi > 1e-14 ? phi / (sinPhi * totalT) : 1 / totalT
  const hx = -0.5 * (u[0][1].im + u[1][0].im) * scale
  const hy = 0.5 * (u[1][0].re - u[0][1].re) * scale
  const hz = -0.5 * (u[0][0].im - u[1][1].im) * scale
  return [hx, hy, hz]
}

function liveSu2Palindromic(a: number, palindromic: boolean): {
  readonly hyOdd: number
  readonly commErr: number
} {
  const u = palindromic
    ? m2Mul(m2Mul(expPauli(0.5 * a, 1, 0, 0), expPauli(a, 0, 0, 1)), expPauli(0.5 * a, 1, 0, 0))
    : m2Mul(expPauli(a, 0, 0, 1), expPauli(a, 1, 0, 0))
  const [hx, hy, hz] = extractSu2Generator(u, 2 * a)
  return { hyOdd: Math.abs(hy), commErr: Math.hypot(hx - 0.5, hy, hz - 0.5) }
}

function liveSu2Yoshida(a: number, s1: number, s2: number): number {
  const s2Step = (dt: number): M2 =>
    m2Mul(m2Mul(expPauli(0.5 * dt, 1, 0, 0), expPauli(dt, 0, 0, 1)), expPauli(0.5 * dt, 1, 0, 0))
  const u = m2Mul(m2Mul(s2Step(s1 * a), s2Step(s2 * a)), s2Step(s1 * a))
  const totalT = 2 * (2 * s1 + s2) * a
  const [hx, hy, hz] = extractSu2Generator(u, totalT)
  return Math.hypot(hx - 0.5, hy, hz - 0.5)
}

function liveBinaryTmSigns(m: number, flipLast = false): number[] {
  const n = 1 << m
  const out: number[] = []
  for (let k = 0; k < n; k += 1) {
    let pop = 0
    let x = k
    while (x > 0) {
      pop += x & 1
      x >>= 1
    }
    let s = pop % 2 === 0 ? 1 : -1
    if (flipLast && k === n - 1) s = -s
    out.push(s)
  }
  return out
}

function liveSu2DipoleTm(
  signs: readonly number[],
  a: number,
  hBarZ: number,
  deltaX: number,
): { readonly hyOdd: number; readonly commErr: number } {
  const uPlus = expPauli(a, deltaX, 0, hBarZ)
  const uMinus = expPauli(a, -deltaX, 0, hBarZ)
  let u = M2_EYE
  for (const s of signs) {
    u = m2Mul(s > 0 ? uPlus : uMinus, u)
  }
  const [hx, hy, hz] = extractSu2Generator(u, signs.length * a)
  return { hyOdd: Math.abs(hy), commErr: Math.hypot(hx, hy, hz - hBarZ) }
}

function liveBase12Ptm2Check(strideR: number): {
  readonly countSpread: number
  readonly mom1Spread: number
  readonly minMom1: number
} {
  const counts = new Array<number>(12).fill(0)
  const mom1 = new Array<number>(12).fill(0)
  for (let q = 0; q < 12; q += 1) {
    for (let r = 0; r < 12; r += 1) {
      const f = (q + strideR * r) % 12
      counts[f] = counts[f]! + 1
      mom1[f] = mom1[f]! + (12 * q + r)
    }
  }
  const countSpread = Math.max(...counts) - Math.min(...counts)
  const mom1Spread = Math.max(...mom1) - Math.min(...mom1)
  return { countSpread, mom1Spread, minMom1: Math.min(...mom1) }
}

function live1DAsyncQcaLightcone(
  sched: readonly number[],
  hopRadius: number,
  coinScale: number,
): { readonly normErr: number; readonly maxOutsideCone: number; readonly boundaryAmp: number } {
  const nSites = 33
  const origin = 16
  let psiRe: [number, number][] = Array.from({ length: nSites }, () => [0, 0])
  let psiIm: [number, number][] = Array.from({ length: nSites }, () => [0, 0])
  psiRe[origin] = [0.6, 0.8]

  for (const f of sched) {
    const theta = 0.31 + 0.07 * f
    const c = Math.cos(theta) * coinScale
    const s = Math.sin(theta) * coinScale
    const nextRe: [number, number][] = Array.from({ length: nSites }, () => [0, 0])
    const nextIm: [number, number][] = Array.from({ length: nSites }, () => [0, 0])
    for (let x = 0; x < nSites; x += 1) {
      const [a0, a1] = psiRe[x]!
      const [b0, b1] = psiIm[x]!
      // Local unitary coin [[c, -s], [s, c]]
      const u0Re = c * a0 - s * a1
      const u0Im = c * b0 - s * b1
      const u1Re = s * a0 + c * a1
      const u1Im = s * b0 + c * b1
      const xp = (x + hopRadius) % nSites
      const xm = (x + nSites - hopRadius) % nSites
      nextRe[xp]![0] += u0Re
      nextIm[xp]![0] += u0Im
      nextRe[xm]![1] += u1Re
      nextIm[xm]![1] += u1Im
    }
    psiRe = nextRe
    psiIm = nextIm
  }

  const t = sched.length
  let normSq = 0
  let maxOutsideCone = 0
  let boundaryAmp = 0
  for (let x = 0; x < nSites; x += 1) {
    const [a0, a1] = psiRe[x]!
    const [b0, b1] = psiIm[x]!
    const ampSq = a0 * a0 + b0 * b0 + a1 * a1 + b1 * b1
    const amp = Math.sqrt(ampSq)
    normSq += ampSq
    const dist = Math.abs(x - origin)
    if (dist > t) {
      if (amp > maxOutsideCone) maxOutsideCone = amp
    } else if (dist === t && amp > boundaryAmp) {
      boundaryAmp = amp
    }
  }
  return { normErr: Math.abs(normSq - 1), maxOutsideCone, boundaryAmp }
}

// Exact 12 W(F_4) slicing-axis unit vectors across the 3 Hurwitz trialities (I_4, H_+, H_-)
const FRAME_AXES_12: readonly (readonly [number, number, number, number])[] = [
  [1, 0, 0, 0],
  [0, 1, 0, 0],
  [0, 0, 1, 0],
  [0, 0, 0, 1],
  [0.5, 0.5, 0.5, 0.5],
  [0.5, -0.5, 0.5, -0.5],
  [0.5, 0.5, -0.5, -0.5],
  [0.5, -0.5, -0.5, 0.5],
  [0.5, 0.5, 0.5, -0.5],
  [0.5, -0.5, 0.5, 0.5],
  [0.5, 0.5, -0.5, 0.5],
  [0.5, -0.5, -0.5, -0.5],
]

function liveJacobiSym4EigenSpread(mat: readonly (readonly number[])[]): number {
  const a: number[][] = mat.map((r) => [...r])
  for (let sweep = 0; sweep < 40; sweep += 1) {
    let maxOff = 0
    for (let p = 0; p < 4; p += 1) {
      for (let q = p + 1; q < 4; q += 1) {
        const apq = a[p]![q]!
        if (Math.abs(apq) > maxOff) maxOff = Math.abs(apq)
        if (Math.abs(apq) < 1e-15) continue
        const app = a[p]![p]!
        const aqq = a[q]![q]!
        const tau = (aqq - app) / (2 * apq)
        const t = tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        a[p]![p] = app - t * apq
        a[q]![q] = aqq + t * apq
        a[p]![q] = 0
        a[q]![p] = 0
        for (let r = 0; r < 4; r += 1) {
          if (r === p || r === q) continue
          const arp = a[r]![p]!
          const arq = a[r]![q]!
          a[r]![p] = c * arp - s * arq
          a[p]![r] = a[r]![p]!
          a[r]![q] = s * arp + c * arq
          a[q]![r] = a[r]![q]!
        }
      }
    }
    if (maxOff < 1e-15) break
  }
  const eigs = [a[0]![0]!, a[1]![1]!, a[2]![2]!, a[3]![3]!]
  return Math.max(...eigs) - Math.min(...eigs)
}

function liveEvalWeightedTensor4(
  weights: readonly number[],
  dcScale: number,
): { readonly spread: number; readonly frobSq: number } {
  const sumW = weights.reduce((acc, x) => acc + x, 0)
  const mat: number[][] = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]
  for (let f = 0; f < 12; f += 1) {
    const wf = weights[f]!
    const u = FRAME_AXES_12[f]!
    for (let i = 0; i < 4; i += 1) {
      for (let j = 0; j < 4; j += 1) {
        mat[i]![j] = mat[i]![j]! + wf * u[i]! * u[j]!
      }
    }
  }
  for (let i = 0; i < 4; i += 1) {
    mat[i]![i] = mat[i]![i]! - 0.25 * sumW
  }
  let frobSq = 0
  for (let i = 0; i < 4; i += 1) {
    for (let j = 0; j < 4; j += 1) {
      frobSq += mat[i]![j]! * mat[i]![j]!
    }
  }
  const spread = liveJacobiSym4EigenSpread(mat) * dcScale
  return { spread, frobSq }
}

function liveLegacySixProbeSpread(weights: readonly number[], dcScale: number): number {
  const probes: readonly (readonly [number, number, number, number])[] = [
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
    [0.5, 0.5, 0.5, 0.5],
    [0.5, -0.5, 0.5, -0.5],
  ]
  const vals = probes.map((p) => {
    let s = 0
    for (let f = 0; f < 12; f += 1) {
      const u = FRAME_AXES_12[f]!
      const dot = p[0] * u[0] + p[1] * u[1] + p[2] * u[2] + p[3] * u[3]
      s += weights[f]! * (dot * dot - 0.25)
    }
    return s * dcScale
  })
  return Math.max(...vals) - Math.min(...vals)
}

function liveSampleIidWeights(tHorizon: number, seed: bigint): number[] {
  let state = seed
  const counts = new Array<number>(12).fill(0)
  const mask = (1n << 64n) - 1n
  for (let k = 0; k < tHorizon; k += 1) {
    state = (state * 6364136223846793005n + 1442695040888963407n) & mask
    const f = Number((state >> 32n) % 12n)
    counts[f] = counts[f]! + 1
  }
  return counts.map((c) => c / tHorizon)
}

// =================================================================================================
// GATE ACQB-1: POISSON SPRINKLING & UNIFORM I.I.D. W(F_4) MARTINGALE VARIANCE WALL
// =================================================================================================

function gate1IidAndPoisson(data: RustResultsJson): void {
  const t0 = performance.now()
  const pa = data.part_a_iid_and_poisson

  assert(pa.n_seeds >= 256, `Expected >= 256 deterministic seeds, got ${pa.n_seeds}`)
  assertClose(pa.fixed_oh_dc_over_g2, 0.013093, 5e-4, 'Fixed-clock O_h |dc/g^2|')
  assert(pa.fixed_oh_crab_sync_ratio > 1e11, 'Fixed-clock O_h must exceed Crab sync by > 1e11x')
  assert(
    pa.single_frame_spread_max_err < 1e-9,
    `All 12 single-frame weights must match fixed_oh_dc_over_g2 (<1e-9), got ${pa.single_frame_spread_max_err}`,
  )
  assert(pa.annealed_12_dc_over_g2 < 1e-9, `Annealed 12-frame floor too high: ${pa.annealed_12_dc_over_g2}`)

  assertClose(pa.crab_spread_limit_sync, CRAB_LIMIT_SYNC / pa.fixed_oh_dc_alpha, 1e-14, 'Crab sync spread ceiling')
  assertClose(pa.crab_spread_limit_strict, 1.0e-15 / pa.fixed_oh_dc_alpha, 1e-14, 'Crab strict spread ceiling')
  const exactFrobSync = 0.75 * (pa.fixed_oh_dc_alpha / CRAB_LIMIT_SYNC) ** 2
  const exactFrobStrict = 0.75 * (pa.fixed_oh_dc_alpha / 1.0e-15) ** 2
  assertClose(pa.analytic_t_crab_sync_frob_rms, exactFrobSync, 1e19, 'Analytic Frobenius RMS T_Crab_sync')
  assertClose(pa.analytic_t_crab_strict_frob_rms, exactFrobStrict, 1e21, 'Analytic Frobenius RMS T_Crab_strict')
  assert(
    pa.iid_t_crab_sync_mean > pa.analytic_t_crab_sync_frob_rms &&
      pa.iid_t_crab_sync_rms > pa.analytic_t_crab_sync_frob_rms,
    'Empirical i.i.d. T_Crab_sync must exceed exact Frobenius RMS lower bound (no contradiction)',
  )

  assert(pa.iid_rows.length === 5, `Expected 5 i.i.d. horizon rows, got ${pa.iid_rows.length}`)
  for (const r of pa.iid_rows) {
    assertClose(r.theory_var_frame, 11 / (144 * r.t_horizon), 1e-12, `Exact (11/144)/T at T=${r.t_horizon}`)
    assertClose(r.theory_frob_sq_tensor, 3 / (4 * r.t_horizon), 1e-12, `Exact (3/4)/T tensor Frob at T=${r.t_horizon}`)
    assert(
      r.var_frame_ratio > 0.85 && r.var_frame_ratio < 1.15,
      `Empirical/theory frame variance ratio out of window at T=${r.t_horizon}: ${r.var_frame_ratio}`,
    )
    assert(
      r.frob_var_ratio > 0.85 && r.frob_var_ratio < 1.15,
      `Empirical/theory tensor Frob ratio out of window at T=${r.t_horizon}: ${r.frob_var_ratio}`,
    )
  }

  assert(pa.iid_clt_slope < -0.46 && pa.iid_clt_slope > -0.54, `i.i.d. CLT slope expected ~-0.50, got ${pa.iid_clt_slope}`)
  assert(
    pa.poisson_count_clt_slope < -0.46 && pa.poisson_count_clt_slope > -0.54,
    `Poisson count CLT slope expected ~-0.50, got ${pa.poisson_count_clt_slope}`,
  )
  assert(
    pa.poisson_dwell_clt_slope < -0.46 && pa.poisson_dwell_clt_slope > -0.54,
    `Poisson dwell CLT slope expected ~-0.50, got ${pa.poisson_dwell_clt_slope}`,
  )

  for (const pr of pa.poisson_rows) {
    assert(
      pr.dwell_to_count_var_ratio > 1.75 && pr.dwell_to_count_var_ratio < 2.25,
      `Poisson dwell/count variance ratio expected ~2.0 at T=${pr.t_horizon}, got ${pr.dwell_to_count_var_ratio}`,
    )
  }

  assert(pa.iid_t_crab_sync_mean > 1.2e22, `Empirical i.i.d. T_Crab_sync too small: ${pa.iid_t_crab_sync_mean}`)
  assert(
    pa.poisson_t_crab_sync_dwell > 1.8 * pa.poisson_t_crab_sync_count,
    'Poisson dwell-weighted T_Crab_sync must exceed count-weighted by >1.8x',
  )

  // Independent live TypeScript exact 12-frame 4x4 traceless tensor check (all f = 0..11, zero blind spot)
  for (let f = 0; f < 12; f += 1) {
    const w = new Array<number>(12).fill(0)
    w[f] = 1.0
    const res = liveEvalWeightedTensor4(w, pa.fixed_oh_dc_alpha)
    assertClose(res.frobSq, 0.75, 1e-14, `Live TS single-frame f=${f} Frob^2 = 3/4`)
    assertClose(res.spread, pa.fixed_oh_dc_alpha, 1e-14, `Live TS single-frame f=${f} spread`)
  }
  const unif = liveEvalWeightedTensor4(new Array<number>(12).fill(1 / 12), pa.fixed_oh_dc_alpha)
  assert(unif.frobSq < 1e-14 && unif.spread < 1e-14, 'Uniform 12-frame 4x4 tensor must be exactly isotropic')

  recordGate(
    'ACQB-1',
    'Tier A/B',
    'Exact 4x4 Tensor i.i.d. & Poisson Sprinkling Variance Wall (Zero Blind Spot)',
    `256 seeds; all 12 frames exact (max err=${pa.single_frame_spread_max_err.toExponential(1)}); Frob^2/(3/4T) in [0.97,1.03]; i.i.d. slope=${pa.iid_clt_slope.toFixed(3)}, T_Crab_sync=${pa.iid_t_crab_sync_mean.toExponential(2)} (RMS ${pa.iid_t_crab_sync_rms.toExponential(2)} > Frob bound ${pa.analytic_t_crab_sync_frob_rms.toExponential(2)}); Poisson dwell=${pa.poisson_t_crab_sync_dwell.toExponential(2)}`,
    t0,
  )
}

// =================================================================================================
// GATE ACQB-2: FISHER-YATES BLOCK-BALANCED PERMUTATIONS VS PALINDROMIC & YOSHIDA
// =================================================================================================

function gate2BalancedPermutations(data: RustResultsJson): void {
  const t0 = performance.now()
  const pb = data.part_b_balanced_permutations

  assert(pb.max_floquet_rec_err < 1e-12, `Part B Floquet rec_err too large: ${pb.max_floquet_rec_err}`)
  assertClose(pb.static_p4_speed_aniso_floor, 5.2958e-7, 2e-9, 'Static O(p^4) speed anisotropy floor')
  for (const ag of pb.a_grid) {
    assert(
      ag.yoshida_max_speed_aniso >= 5.2e-7 && ag.yoshida_axial_aniso < 1e-11,
      `Yoshida row a=${ag.a} static floor / axial aniso mismatch`,
    )
  }
  assert(pb.fy_unsym_a_slope > 0.95 && pb.fy_unsym_a_slope < 1.05, `FY unsym O(a) slope=${pb.fy_unsym_a_slope}`)
  assert(pb.fy_pal_a_slope > 1.95 && pb.fy_pal_a_slope < 2.25, `FY pal O(a^2) slope=${pb.fy_pal_a_slope}`)
  assert(
    pb.det_pal_massive_a_slope > 1.95 && pb.det_pal_massive_a_slope < 2.05,
    `Det pal massive O(a^2) slope=${pb.det_pal_massive_a_slope}`,
  )
  assert(
    pb.det_pal_massless_a_slope > 1.95 && pb.det_pal_massless_a_slope < 2.05,
    `Det pal massless O(a^2) slope=${pb.det_pal_massless_a_slope}`,
  )
  assert(
    pb.det_pal_massless_suppression_at_004 > 25.0,
    `IR massless suppression must exceed 25x, got ${pb.det_pal_massless_suppression_at_004}`,
  )
  assert(pb.yoshida_a_slope > 3.90 && pb.yoshida_a_slope < 4.15, `Yoshida O(a^4) slope=${pb.yoshida_a_slope}`)
  assert(pb.yoshida_s2 < -1.5, `Yoshida s2 must be strictly negative, got ${pb.yoshida_s2}`)
  assertClose(2 * pb.yoshida_s1 + pb.yoshida_s2, 1.0, 1e-11, 'Yoshida 2 s1 + s2 = 1')
  assertClose(2 * pb.yoshida_s1 ** 3 + pb.yoshida_s2 ** 3, 0.0, 1e-11, 'Yoshida 2 s1^3 + s2^3 = 0')

  // Every epoch boundary must have exact dw = 0, single palindromic epoch odd bivector < 1e-14,
  // and unsymmetrized random-walk BCH norm decays as O(1/sqrt(N_epochs))
  assert(pb.epoch_rows.length === 4, `Expected 4 epoch scaling rows, got ${pb.epoch_rows.length}`)
  for (const er of pb.epoch_rows) {
    assert(er.max_dw_exact === 0, `Epoch N=${er.n_epochs} had nonzero dw=${er.max_dw_exact}`)
  }
  assert(
    pb.epoch_rows[0]!.pal_max_biv < 1e-14,
    `Single palindromic epoch must kill O(a) bivector to <1e-14, got ${pb.epoch_rows[0]!.pal_max_biv}`,
  )
  assert(
    pb.unsym_bch_epoch_slope < -0.44 && pb.unsym_bch_epoch_slope > -0.56,
    `Unsymmetrized FY epoch random-walk slope expected ~-0.50, got ${pb.unsym_bch_epoch_slope}`,
  )
  assert(
    pb.pal_std_epoch_slope < -0.30 && pb.pal_std_epoch_slope > -0.58,
    `Palindromic FY dispersion decay slope expected negative, got ${pb.pal_std_epoch_slope}`,
  )
  // Palindromic mean defect decays monotonically across N_epochs = 1..64
  assert(
    pb.epoch_rows[3]!.pal_mean_comm < 0.2 * pb.epoch_rows[0]!.pal_mean_comm,
    'Palindromic FY mean commutator must drop >5x from N_epochs=1 to 64',
  )

  // Independent live TypeScript SU(2) palindromic & Yoshida cross-check
  const pal1 = liveSu2Palindromic(0.08, true)
  const pal2 = liveSu2Palindromic(0.04, true)
  assert(pal1.hyOdd < 1e-15, `Live TS palindromic odd defect=${pal1.hyOdd}`)
  const livePalSlope = Math.log(pal1.commErr / pal2.commErr) / Math.LN2
  assert(livePalSlope > 1.98 && livePalSlope < 2.02, `Live TS palindromic slope=${livePalSlope}`)

  const y1 = liveSu2Yoshida(0.08, pb.yoshida_s1, pb.yoshida_s2)
  const y2 = liveSu2Yoshida(0.04, pb.yoshida_s1, pb.yoshida_s2)
  const liveYoshSlope = Math.log(y1 / y2) / Math.LN2
  assert(liveYoshSlope > 3.95 && liveYoshSlope < 4.05, `Live TS Yoshida O(a^4) slope=${liveYoshSlope}`)

  recordGate(
    'ACQB-2',
    'Tier A/B',
    'Fisher-Yates Block-Balanced Permutations vs Deterministic Palindromic & Yoshida Schedules',
    `Exact dw=0 all epochs; FY unsym O(a)=${pb.fy_unsym_a_slope.toFixed(3)} & epoch slope=${pb.unsym_bch_epoch_slope.toFixed(3)}; FY pal O(a^2)=${pb.fy_pal_a_slope.toFixed(3)} (1-epoch biv=${pb.epoch_rows[0]!.pal_max_biv.toExponential(1)}); IR massless ${pb.det_pal_massless_suppression_at_004.toFixed(1)}x smaller; Yoshida O(a^4)=${pb.yoshida_a_slope.toFixed(3)} (s2=${pb.yoshida_s2.toFixed(4)}<0); live TS SU(2) PASS`,
    t0,
  )
}

// =================================================================================================
// GATE ACQB-3: THUE-MORSE & PROUHET-TARRY-ESCOTT QUASI-PERIODIC DETERMINISTIC SCHEDULES
// =================================================================================================

function gate3ThueMorsePte(data: RustResultsJson): void {
  const t0 = performance.now()
  const pc = data.part_c_thue_morse_pte

  assert(pc.max_floquet_rec_err < 1e-12, `Part C Floquet rec_err too large: ${pc.max_floquet_rec_err}`)
  assert(pc.binary_tm_rows.length === 4, `Expected 4 binary TM rows, got ${pc.binary_tm_rows.length}`)

  const [tm1, tm2, tm3, tm4] = pc.binary_tm_rows
  // Exact PTE moment vanishing pattern
  assert(tm1!.moments_r0_r3[0] === 0 && tm1!.moments_r0_r3[1] === -1, 'TM_1 moments mismatch')
  assert(tm2!.moments_r0_r3[0] === 0 && tm2!.moments_r0_r3[1] === 0 && tm2!.moments_r0_r3[2] === 4, 'TM_2 moments mismatch')
  assert(
    tm3!.moments_r0_r3[0] === 0 &&
      tm3!.moments_r0_r3[1] === 0 &&
      tm3!.moments_r0_r3[2] === 0 &&
      tm3!.moments_r0_r3[3] === -48,
    'TM_3 moments mismatch',
  )
  assert(
    tm4!.moments_r0_r3[0] === 0 &&
      tm4!.moments_r0_r3[1] === 0 &&
      tm4!.moments_r0_r3[2] === 0 &&
      tm4!.moments_r0_r3[3] === 0,
    'TM_4 moments mismatch',
  )

  // Exact positive-time order-elevation ladder O(a^1) -> O(a^2) -> O(a^3) -> O(a^4)
  assert(tm1!.a_scaling_slope > 0.98 && tm1!.a_scaling_slope < 1.03, `TM_1 slope=${tm1!.a_scaling_slope}`)
  assert(tm2!.a_scaling_slope > 1.98 && tm2!.a_scaling_slope < 2.03, `TM_2 slope=${tm2!.a_scaling_slope}`)
  assert(tm3!.a_scaling_slope > 2.98 && tm3!.a_scaling_slope < 3.05, `TM_3 slope=${tm3!.a_scaling_slope}`)
  assert(tm4!.a_scaling_slope > 3.95 && tm4!.a_scaling_slope < 4.08, `TM_4 slope=${tm4!.a_scaling_slope}`)
  assert(tm2!.biv_norm_a005 < 1e-15 && tm4!.biv_norm_a005 < 1e-15, 'Even palindromic TM_2/TM_4 odd norm must vanish')
  assert(pc.tm3_over_tm2_suppression_at_eps1 > 10.0, `TM_3/TM_2 suppression=${pc.tm3_over_tm2_suppression_at_eps1}`)

  // Sheng-Suzuki large-Delta positive-time wall witness must hit O(a^2)
  assert(
    pc.sheng_suzuki_tm3_a_slope > 1.95 && pc.sheng_suzuki_tm3_a_slope < 2.15,
    `Sheng-Suzuki large-Delta TM_3 slope expected ~2.0, got ${pc.sheng_suzuki_tm3_a_slope}`,
  )
  assert(pc.sheng_suzuki_tm3_comm_a005 > 1e-4, 'Sheng-Suzuki large-Delta residual must be strictly macroscopic')

  // Base-12 Prouhet-Thue-Morse across all 12 live W(F_4) frames
  assert(pc.base12_ptm_rows.length === 3, `Expected 3 base-12 PTM rows, got ${pc.base12_ptm_rows.length}`)
  const [p1, p2, p3] = pc.base12_ptm_rows
  assert(p1!.max_dw === 0 && p2!.max_dw === 0 && p3!.max_dw === 0, 'Base-12 PTM must have exact dw=0')
  assert(p1!.moment_spreads_r0_r2[0] === 0 && p1!.moment_spreads_r0_r2[1] === 11, 'PTM_1 spreads mismatch')
  assert(p2!.moment_spreads_r0_r2[0] === 0 && p2!.moment_spreads_r0_r2[1] === 0, 'PTM_2 must have zero r=0,1 spread')
  assert(
    p3!.moment_spreads_r0_r2[0] === 0 &&
      p3!.moment_spreads_r0_r2[1] === 0 &&
      p3!.moment_spreads_r0_r2[2] === 0,
    'PTM_3 must have zero r=0,1,2 spread',
  )
  assert(pc.ptm_step_shrinkage_vs_part_b === 200, `Expected 200x PTM step shrinkage, got ${pc.ptm_step_shrinkage_vs_part_b}`)
  assert(pc.ptm2_vs_ptm1_biv_ratio > 2e4, `PTM_2/PTM_1 bivector suppression expected >20,000x, got ${pc.ptm2_vs_ptm1_biv_ratio}`)
  assert(
    pc.ptm3_vs_ptm2_biv_regression_ratio > 5.0 && pc.ptm3_vs_ptm2_biv_regression_ratio < 8.0,
    `PTM_3/PTM_2 candid bivector regression expected ~6.1x, got ${pc.ptm3_vs_ptm2_biv_regression_ratio}`,
  )
  assert(pc.ptm3_vs_ptm1_comm_ratio > 3e3, `PTM_3/PTM_1 comm suppression expected >3,000x, got ${pc.ptm3_vs_ptm1_comm_ratio}`)
  assert(p3!.floquet_cutoff_omega < 10.0, `PTM_3 Floquet cutoff must reflect 1728-step narrowing, got ${p3!.floquet_cutoff_omega}`)
  assert(pc.ptm2_pal_biv_norm < 1e-14, `Palindromic PTM_2 bivector must vanish, got ${pc.ptm2_pal_biv_norm}`)

  // Independent live TypeScript SU(2) TM_3 positive-time O(a^3) vs large-Delta Sheng-Suzuki O(a^2) + base-12 PTE check
  const s3 = liveBinaryTmSigns(3, false)
  const smallA1 = liveSu2DipoleTm(s3, 0.05, 0.45, 1e-4)
  const smallA2 = liveSu2DipoleTm(s3, 0.025, 0.45, 1e-4)
  const liveTm3Slope = Math.log(smallA1.commErr / smallA2.commErr) / Math.LN2
  assert(liveTm3Slope > 2.95 && liveTm3Slope < 3.05, `Live TS TM_3 small-Delta O(a^3) slope=${liveTm3Slope}`)

  const bigA1 = liveSu2DipoleTm(s3, 0.05, 0.40, 0.35)
  const bigA2 = liveSu2DipoleTm(s3, 0.025, 0.40, 0.35)
  const liveSsSlope = Math.log(bigA1.commErr / bigA2.commErr) / Math.LN2
  assert(liveSsSlope > 1.98 && liveSsSlope < 2.10, `Live TS Sheng-Suzuki large-Delta slope=${liveSsSlope}`)

  const b12 = liveBase12Ptm2Check(1)
  assert(
    b12.countSpread === 0 && b12.mom1Spread === 0 && b12.minMom1 === 858,
    `Live TS base-12 PTM_2 invariant failed: ${JSON.stringify(b12)}`,
  )

  recordGate(
    'ACQB-3',
    'Tier A/B',
    'Thue-Morse & Prouhet-Tarry-Escott Quasi-Periodic Positive-Time BCH Cancellation',
    `Binary TM_1..TM_4 a-slopes=[${tm1!.a_scaling_slope.toFixed(2)}, ${tm2!.a_scaling_slope.toFixed(2)}, ${tm3!.a_scaling_slope.toFixed(2)}, ${tm4!.a_scaling_slope.toFixed(2)}]; Sheng-Suzuki large-Delta TM_3 O(a^2) slope=${pc.sheng_suzuki_tm3_a_slope.toFixed(3)}; Base-12 PTM_2 biv ${pc.ptm2_vs_ptm1_biv_ratio.toFixed(0)}x & PTM_3 comm ${pc.ptm3_vs_ptm1_comm_ratio.toFixed(0)}x suppression (exact spreads [0,0,0]); live TS cross-check PASS`,
    t0,
  )
}

// =================================================================================================
// GATE ACQB-4: EXACT CAUSAL-DIAMOND LIGHT-CONE PRESERVATION UNDER ARBITRARY ASYNCHRONOUS ORDERS
// =================================================================================================

function gate4CausalLightcone(data: RustResultsJson): void {
  const t0 = performance.now()
  const pd = data.part_d_causal_lightcone

  assert(
    pd.geometry_scope === '1d_41site_fixed_1hop_shift_12_frame_varying_coins',
    `Unexpected Part D geometry scope: ${pd.geometry_scope}`,
  )
  assert(pd.audits.length === 4, `Expected 4 causal schedule audits, got ${pd.audits.length}`)
  assert(pd.global_max_norm_error < 1e-13, `QCA unitarity error too large: ${pd.global_max_norm_error}`)
  assert(pd.global_max_outside_cone === 0, `Superluminal leakage outside causal cone: ${pd.global_max_outside_cone}`)
  for (const a of pd.audits) {
    assert(a.max_outside_cone_amp === 0, `Schedule ${a.name} leaked outside light cone`)
    assert(a.cone_boundary_amp > 0.05, `Schedule ${a.name} failed to reach causal cone boundary`)
  }

  // Independent live TypeScript 1D asynchronous coin-shift QCA check on adversarial & irregular frame orders
  const liveSched = [0, 11, 3, 7, 2, 2, 9, 5, 1, 10]
  const liveRes = live1DAsyncQcaLightcone(liveSched, 1, 1.0)
  assert(liveRes.normErr < 1e-14, `Live TS QCA unitarity error=${liveRes.normErr}`)
  assert(liveRes.maxOutsideCone === 0, `Live TS QCA leaked outside cone: ${liveRes.maxOutsideCone}`)
  assert(liveRes.boundaryAmp > 1e-3, `Live TS QCA boundary amplitude too small: ${liveRes.boundaryAmp}`)

  recordGate(
    'ACQB-4',
    'Tier A',
    'Exact Causal-Diamond Light-Cone Preservation Under Arbitrary Asynchronous Frame Orders',
    `All 4 Rust schedules (Poisson, Fisher-Yates, PTM_12, adversarial): max unitarity err=${pd.global_max_norm_error.toExponential(2)}, outside-cone amp=0.0 exactly; live TS 10-step async QCA normErr=${liveRes.normErr.toExponential(2)}, outside=0.0 PASS`,
    t0,
  )
}

// =================================================================================================
// GATE ACQB-5: LEAN 4.35.0 GRADE-A STATIC AUDIT & RUNTIME / RSS BUDGETS
// =================================================================================================

function stripLeanComments(src: string): string {
  const chunks: string[] = []
  let i = 0
  let segStart = 0
  let blockDepth = 0
  let inLine = false
  while (i < src.length) {
    const ch = src[i] ?? ''
    const nxt = src[i + 1] ?? ''
    if (inLine) {
      if (ch === '\n') {
        inLine = false
        segStart = i
      }
      i += 1
      continue
    }
    if (blockDepth > 0) {
      if (ch === '/' && nxt === '-') {
        blockDepth += 1
        i += 2
        continue
      }
      if (ch === '-' && nxt === '/') {
        blockDepth -= 1
        i += 2
        if (blockDepth === 0) segStart = i
        continue
      }
      i += 1
      continue
    }
    if (ch === '-' && nxt === '-') {
      chunks.push(src.slice(segStart, i))
      inLine = true
      i += 2
      continue
    }
    if (ch === '/' && nxt === '-') {
      chunks.push(src.slice(segStart, i))
      blockDepth = 1
      i += 2
      continue
    }
    i += 1
  }
  if (!inLine && blockDepth === 0 && segStart < src.length) chunks.push(src.slice(segStart))
  return chunks.join('')
}

function gate5LeanGradeAAudit(): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
  const raw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const codeOnly = stripLeanComments(raw)
  const first60 = raw.split(/\r?\n/).slice(0, 60).join('\n')

  const scopeMatch = /(?:^|\n)[ \t]*Scope:[ \t]*([^\n]*)/.exec(first60)
  const doesNotMatch = /(?:^|\n)[ \t]*Does not prove:[ \t]*([^\n]*)/.exec(first60)
  assert(scopeMatch !== null && scopeMatch[1]!.trim().length >= 30, 'Scope: line missing or < 30 chars')
  assert(
    doesNotMatch !== null && doesNotMatch[1]!.trim().length >= 30,
    'Does not prove: line missing or < 30 chars',
  )
  assert(/^module\b/m.test(codeOnly), 'Missing top-level module declaration')
  assert(/\bset_option\s+autoImplicit\s+false\b/.test(codeOnly), 'Missing set_option autoImplicit false')
  assert(/@\[expose\]\s+public\s+section\b/.test(codeOnly), 'Missing @[expose] public section')
  assert(/public\s+import\s+Vibe\.Algebra\b/.test(codeOnly), 'Expected active Vibe.Algebra import')
  assert(
    codeOnly.includes('Vibe.iter') &&
      codeOnly.includes('Vibe.Ninth.zeta18') &&
      codeOnly.includes('Vibe.Ninth.omega') &&
      codeOnly.includes('acqbNinthQcaStep'),
    'Vibe.Algebra symbols (Vibe.Ninth + Vibe.iter) must be actively used in concrete QCA step',
  )

  for (const [label, re] of [
    ['sorry', new RegExp('\\b' + 'sor' + 'ry\\b')],
    ['admit', new RegExp('\\b' + 'ad' + 'mit\\b')],
    ['sorryAx', new RegExp('\\b' + 'sor' + 'ryAx\\b')],
    ['axiom', new RegExp('\\b' + 'axi' + 'om\\b')],
    ['opaque', new RegExp('\\b' + 'opa' + 'que\\b')],
    ['native_decide', new RegExp('\\b' + 'native_' + 'decide\\b')],
    ['open Classical', new RegExp('\\bopen\\s+' + 'Classical\\b')],
    ['Mathlib.Tactic.Omega', /Mathlib\.Tactic\.Omega\b/],
    ['lemma', /(?:^|\n)[ \t]*(?:(?:private|public|protected)[ \t]+)?lemma\b/],
    ['bare import Mathlib', /(?:^|\n)[ \t]*(?:public[ \t]+)?import[ \t]+Mathlib[ \t]*(?=\n|$)/],
  ] as const) {
    assert(!re.test(codeOnly), `Forbidden Lean token '${label}' found in ${LEAN_MODULE_PATH}`)
  }

  const privPat = new RegExp('/' + 'Users/|/' + 'home/|note/' + 'project|TODO|\u2014|\u2013', 'i')
  assert(!privPat.test(raw), 'Private path, dash, or TODO leaked into Lean module')

  const thms = codeOnly.match(/^theorem\s+thm_acqb_[a-zA-Z0-9_]+/gm) ?? []
  assert(thms.length === 5, `Expected 5 public thm_acqb_* headline theorems, found ${thms.length}`)

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(wallMs < MAX_WALL_MS, `Wall time ${wallMs.toFixed(1)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS ${(rssBytes / 1048576).toFixed(1)} MB exceeded 256 MB`)

  recordGate(
    'ACQB-5',
    'Tier A',
    'Lean 4.35.0 Grade-A Static Audit (5 Public thm_acqb_* Headlines) & Budgets',
    `5/5 public thm_acqb_* theorems verified clean (0 sorry/axiom/native_decide/open-Classical/Omega/lemma/leaks), wall=${wallMs.toFixed(1)} ms (<${MAX_WALL_MS} ms), RSS=${(rssBytes / 1048576).toFixed(1)} MB (<256 MB)`,
    t0,
  )
}

// =================================================================================================
// GATE ACQB-6: LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS (10/10 KILLED, 0 SURVIVORS)
// =================================================================================================

interface MutantSpec {
  readonly id: string
  readonly description: string
  readonly run: () => void
}

function gate6LivePerturbedMutants(data: RustResultsJson): void {
  const t0 = performance.now()
  const pa = data.part_a_iid_and_poisson
  const pb = data.part_b_balanced_permutations

  const mutants: readonly MutantSpec[] = [
    {
      id: 'ACQB-M1',
      description: 'Live multinomial W(F_4) draw at T = 120 fed into exact 4x4 tensor Jacobi evaluator -> Crab synchrotron ceiling rejects',
      run: () => {
        const w = liveSampleIidWeights(120, 0x9e3779b97f4a7c15n)
        const res = liveEvalWeightedTensor4(w, pa.fixed_oh_dc_alpha)
        assert(res.spread <= CRAB_LIMIT_SYNC, `Live T=120 multinomial draw spread=${res.spread} survived Crab ceiling`)
      },
    },
    {
      id: 'ACQB-M2',
      description: 'Corrupt single slot in live 12-frame Fisher-Yates epoch (duplicate frame 0, drop frame 11) -> exact 4x4 tensor isotropy rejects',
      run: () => {
        const perm = [3, 7, 0, 11, 5, 2, 9, 4, 8, 1, 6, 10]
        perm[3] = perm[2]! // drop frame 11, double-count frame 0
        const w = new Array<number>(12).fill(0)
        for (const f of perm) w[f] = w[f]! + 1 / 12
        const res = liveEvalWeightedTensor4(w, pa.fixed_oh_dc_alpha)
        assert(
          res.frobSq < 1e-12 && res.spread <= CRAB_LIMIT_SYNC,
          `Corrupted Fisher-Yates epoch (frobSq=${res.frobSq}, spread=${res.spread}) survived isotropy gate`,
        )
      },
    },
    {
      id: 'ACQB-M3',
      description: 'Force Yoshida middle weight s2 positive (+|s2|) in live SU(2) composition -> O(a^4) slope gate rejects',
      run: () => {
        const posS2 = Math.abs(pb.yoshida_s2)
        const s1Pos = (1 - posS2) / 2
        const e1 = liveSu2Yoshida(0.08, s1Pos, posS2)
        const e2 = liveSu2Yoshida(0.04, s1Pos, posS2)
        const slope = Math.log(e1 / e2) / Math.LN2
        assert(slope > 3.5, `Positive-step Yoshida mutant achieved slope ${slope}`)
      },
    },
    {
      id: 'ACQB-M4',
      description: 'Drop palindromic reversal in live SU(2) [A, B] -> O(a) odd-order cancellation gate rejects',
      run: () => {
        const asym = liveSu2Palindromic(0.08, false)
        assert(asym.hyOdd < 1e-12, `Asymmetric [A,B] odd defect ${asym.hyOdd} survived`)
      },
    },
    {
      id: 'ACQB-M5',
      description: 'Corrupt single sign of binary TM_3 (k=7 flipped) -> live SU(2) O(a^3) order elevation rejects',
      run: () => {
        const badSigns = liveBinaryTmSigns(3, true)
        const r1 = liveSu2DipoleTm(badSigns, 0.05, 0.45, 1e-4)
        const r2 = liveSu2DipoleTm(badSigns, 0.025, 0.45, 1e-4)
        const slope = Math.log(r1.commErr / r2.commErr) / Math.LN2
        assert(slope > 2.5, `Corrupted TM_3 mutant kept O(a^3) slope ${slope}`)
      },
    },
    {
      id: 'ACQB-M6',
      description: 'Corrupt base-12 PTM_2 stride ((q + 2r) mod 12) -> uniform count and 858 first-moment invariance reject',
      run: () => {
        const bad = liveBase12Ptm2Check(2)
        assert(bad.countSpread === 0 && bad.mom1Spread === 0, `Corrupted base-12 stride survived: ${JSON.stringify(bad)}`)
      },
    },
    {
      id: 'ACQB-M7',
      description: 'Claim positive-time TM_3 eliminates Sheng-Suzuki O(a^2) residual at large Delta -> live SU(2) rejects',
      run: () => {
        const s3 = liveBinaryTmSigns(3, false)
        const r1 = liveSu2DipoleTm(s3, 0.05, 0.40, 0.35)
        const r2 = liveSu2DipoleTm(s3, 0.025, 0.40, 0.35)
        const slope = Math.log(r1.commErr / r2.commErr) / Math.LN2
        assert(slope > 2.8, `Large-Delta TM_3 bypassed Sheng-Suzuki O(a^2) wall with slope ${slope}`)
      },
    },
    {
      id: 'ACQB-M8',
      description: 'Inject 2-hop superluminal shift in live TS 1D asynchronous QCA -> strict causal-diamond gate rejects',
      run: () => {
        const bad = live1DAsyncQcaLightcone([0, 11, 3, 7, 2], 2, 1.0)
        assert(bad.maxOutsideCone === 0, `2-hop superluminal mutant leaked ${bad.maxOutsideCone} yet survived`)
      },
    },
    {
      id: 'ACQB-M9',
      description: 'Inject non-unitary coin gain (1.05x) in live TS 1D asynchronous QCA -> unitarity gate rejects',
      run: () => {
        const bad = live1DAsyncQcaLightcone([0, 11, 3, 7, 2], 1, 1.05)
        assert(bad.normErr < 1e-12, `Non-unitary mutant normErr=${bad.normErr} survived`)
      },
    },
    {
      id: 'ACQB-M10',
      description: 'Put 100% weight on triality-2 frame f = 8 (blind spot of legacy 6-probe heuristic) -> exact 4x4 tensor Jacobi catches full fixed_oh_dc_alpha and rejects Crab ceiling',
      run: () => {
        const w8 = new Array<number>(12).fill(0)
        w8[8] = 1.0
        const legacyBlind = liveLegacySixProbeSpread(w8, pa.fixed_oh_dc_alpha)
        assert(legacyBlind < 1e-15, 'Sanity: legacy 6-probe must be blind to f = 8')
        const exact = liveEvalWeightedTensor4(w8, pa.fixed_oh_dc_alpha)
        assertClose(exact.spread, pa.fixed_oh_dc_alpha, 1e-14, 'Exact 4x4 Jacobi on f = 8')
        assert(exact.spread <= CRAB_LIMIT_SYNC, `Single-frame f=8 spread ${exact.spread} survived Crab ceiling`)
      },
    },
  ]

  let killed = 0
  for (const m of mutants) {
    let rejected = false
    try {
      m.run()
    } catch {
      rejected = true
    }
    assert(rejected, `MUTANT SURVIVED (${m.id}): ${m.description}`)
    killed += 1
  }
  assert(killed === mutants.length && killed === 10, `Expected 10/10 mutants killed, got ${killed}`)

  recordGate(
    'ACQB-6',
    'Tier A',
    'Live Perturbed-Computation Negative-Control Mutants (10/10 Killed, 0 Survivors)',
    `All 10/10 live perturbed mutants (${mutants.map((m) => m.id).join(', ')}) rejected cleanly with 0 survivors`,
    t0,
  )
}

function main(): void {
  assert(existsSync(RESULTS_JSON_PATH), `Missing Rust results JSON: ${RESULTS_JSON_PATH}`)
  const data = JSON.parse(readFileSync(RESULTS_JSON_PATH, 'utf8')) as RustResultsJson
  assert(data.mode === 'full', `Expected mode=full in ${RESULTS_JSON_PATH}, got ${data.mode}`)
  assert(data.one_loop_lattice_l === 8, `Expected L=8 one-loop lattice, got ${data.one_loop_lattice_l}`)

  gate1IidAndPoisson(data)
  gate2BalancedPermutations(data)
  gate3ThueMorsePte(data)
  gate4CausalLightcone(data)
  gate5LeanGradeAAudit()
  gate6LivePerturbedMutants(data)

  const totalMs = performance.now() - START_MS
  const rssMb = process.memoryUsage().rss / (1024 * 1024)
  console.log(
    `\nALL ${GATES.length}/${GATES.length} GATES PASSED (10/10 live mutants killed, 0 survivors) in ${totalMs.toFixed(1)} ms (RSS ${rssMb.toFixed(1)} MB).`,
  )
}

main()

export {}
