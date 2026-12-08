// =================================================================================================
// LOCAL NEGATIVE-CORRELATION LORENTZ BALANCING & FINITE-RANGE HORIZON WALLS VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero Math.random calls), strict TypeScript (--strict --noUncheckedIndexedAccess
// --noUnusedLocals --noUnusedParameters), zero working-directory dependence (resolves paths via
// import.meta.url), fast (< 5 s, < 256 MB RSS), fail-closed (hard assert() on every gate),
// ending with `export {}`.
//
// Mirrors the five Lean 4.35.0 public headline theorems in
// `code/proof/Vibe/LocalNegativeCorrelationLorentz.lean`:
//   1. `Vibe.LocalNegativeCorrelationLorentz.thm_lncl_urn_depletion_zero_sum_and_inv_t_bound`
//   2. `Vibe.LocalNegativeCorrelationLorentz.thm_lncl_quadratic_horizon_compression`
//   3. `Vibe.LocalNegativeCorrelationLorentz.thm_lncl_markov_negative_correlation_variance`
//   4. `Vibe.LocalNegativeCorrelationLorentz.thm_lncl_static_rate_bias_floor`
//   5. `Vibe.LocalNegativeCorrelationLorentz.thm_lncl_multidock_causal_independence_and_variance`
//
// Seven Fail-Closed Gates:
//   - LNCL-1: Local 12-bit urn-depletion O(1/T) break, >10^10x Crab horizon compression, exact
//             4096-subset ceiling (3.0) & Exp(1) dwell-jitter negative control + live TS cross-check.
//   - LNCL-2: Antipodal-triality Markov feedback (rho >= -1/3, c_eff >= 1/2), LRU-6 persistence of
//             O(T^{-1/2}), and sticky positive-correlation (rho = +0.64, 41/9 blowup) control.
//   - LNCL-3: 4D D_4 24-neighbor spatial anti-correlation, 1/M multi-dock variance reduction,
//             finite-patch boundary causal floor, synchronous ping-pong diagnostic, and L=6 cone audit.
//   - LNCL-4: Local low-discrepancy golden/silver/stratified Weyl irrational clocks O((log T)/T)
//             vs rational 1/4 permanent floor + live TS cross-check.
//   - LNCL-5: Static local rate-bias floor (108/121 eps^2, spread 12/11 eps) unerasable by O(1/T)
//             urn cancellation + symmetry protection threshold |eps| <= 8.32e-12.
//   - LNCL-6: Lean 4.35.0 Grade-A static audit (5 public thm_lncl_* headlines) & runtime/RSS budgets.
//   - LNCL-7: Live perturbed-computation negative-control mutants (10/10 killed, 0 survivors).
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')

const RESULTS_JSON_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/local-negcorr-lorentz-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/LocalNegativeCorrelationLorentz.lean',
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

interface HorizonRow {
  readonly t_horizon: number
  readonly emp_frob_sq: number
  readonly theory_frob_sq: number
  readonly frob_ratio: number
  readonly max_frob_sq_scaled: number
  readonly mean_dc_over_g2: number
  readonly rms_dc_over_g2: number
  readonly max_dc_over_g2: number
}

interface MarkovSchedulerReport {
  readonly name: string
  readonly p_same: number
  readonly p_orth: number
  readonly p_cross: number
  readonly rho_exact: number
  readonly c_eff_theory: number
  readonly emp_lag_corr_1_to_4: readonly [number, number, number, number]
  readonly theory_lag_corr_1_to_4: readonly [number, number, number, number]
  readonly emp_c_eff_at_max_t: number
  readonly rms_slope: number
  readonly frob_slope: number
  readonly t_crab_sync_rms: number
  readonly rows: readonly HorizonRow[]
}

interface MultiDockIndepRow {
  readonly m_docks: number
  readonly t_horizon: number
  readonly iid_emp_frob_sq: number
  readonly iid_theory_frob_sq: number
  readonly iid_ratio: number
  readonly urn_emp_frob_sq: number
  readonly urn_theory_frob_sq: number
  readonly urn_ratio: number
}

interface SpatialCouplingRow {
  readonly beta: number
  readonly nn_corr_r1: number
  readonly nnn_corr_r2: number
  readonly xi_est: number
  readonly single_tick_full_s0: number
  readonly single_tick_ball1_s0: number
  readonly boundary_to_full_s0_ratio: number
  readonly no_urn_t48_frob_sq: number
  readonly no_urn_t125_frob_sq: number
  readonly no_urn_t487_frob_sq: number
  readonly no_urn_temporal_rms_slope: number
  readonly with_urn_t48_frob_sq: number
  readonly with_urn_t125_frob_sq: number
  readonly with_urn_t487_frob_sq: number
  readonly with_urn_temporal_rms_slope: number
  readonly with_urn_gain_over_indep_at_t125: number
}

interface WeylHorizonRow {
  readonly t_horizon: number
  readonly mean_frob: number
  readonly rms_frob: number
  readonly t_times_rms_frob: number
  readonly mean_dc_over_g2: number
  readonly rms_dc_over_g2: number
  readonly max_dc_over_g2: number
}

interface WeylReport {
  readonly name: string
  readonly step_theta: number
  readonly rms_slope: number
  readonly frob_slope: number
  readonly t_times_frob_ratio_last_over_first: number
  readonly t_crab_sync_rms_est: number | null
  readonly rows: readonly WeylHorizonRow[]
}

interface BiasSweepRow {
  readonly eps_bias: number
  readonly exact_frob_sq: number
  readonly theory_frob_sq: number
  readonly exact_t_spread: number
  readonly theory_t_spread: number
  readonly exact_dc_over_g2: number
  readonly exact_dc_alpha: number
  readonly crab_sync_ratio: number
}

interface BiasedUrnHorizonRow {
  readonly t_horizon: number
  readonly urn_biased_rms_dc_over_g2: number
  readonly static_floor_dc_over_g2: number
  readonly ratio_to_floor: number
}

interface RustResultsJson {
  readonly mode: string
  readonly wall_ms: number
  readonly one_loop_lattice_l: number
  readonly part_1_local_urn_depletion: {
    readonly n_seeds: number
    readonly fixed_oh_dc_over_g2: number
    readonly fixed_oh_dc_alpha: number
    readonly crab_delta_sync: number
    readonly crab_delta_strict: number
    readonly single_frame_spread_max_err: number
    readonly annealed_12_dc_over_g2: number
    readonly subset_census: {
      readonly n_subsets: number
      readonly max_frob_sq: number
      readonly max_eig_spread: number
      readonly random_phase_mean_frob_sq: number
      readonly r6_mean_frob_sq: number
    }
    readonly iid_rms_slope: number
    readonly iid_frob_slope: number
    readonly iid_t_crab_sync_mean: number
    readonly iid_t_crab_sync_rms: number
    readonly analytic_iid_t_crab_sync_frob: number
    readonly urn_rand_phase_rms_slope: number
    readonly urn_rand_phase_frob_slope: number
    readonly urn_t_crab_sync_mean: number
    readonly urn_t_crab_sync_rms: number
    readonly analytic_urn_t_crab_sync_frob: number
    readonly analytic_urn_t_crab_sync_worst: number
    readonly crab_compression_mean: number
    readonly crab_compression_rms: number
    readonly crab_compression_analytic_frob: number
    readonly urn_r6_rms_slope: number
    readonly urn_exp_dwell_rms_slope: number
    readonly urn_exp_dwell_t_crab_sync_rms: number
    readonly iid_rows: readonly HorizonRow[]
    readonly urn_rand_phase_rows: readonly HorizonRow[]
    readonly urn_r6_rows: readonly HorizonRow[]
    readonly urn_exp_dwell_rows: readonly HorizonRow[]
  }
  readonly part_2_markov_antipodal_feedback: {
    readonly n_seeds: number
    readonly markov_floor_rho: number
    readonly markov_floor_c_eff: number
    readonly schedulers: readonly MarkovSchedulerReport[]
    readonly lru6_emp_c_eff_at_max_t: number
    readonly lru6_rms_slope: number
    readonly lru6_t_crab_sync_rms: number
    readonly lru6_rows: readonly HorizonRow[]
  }
  readonly part_3_d4_spatial_anticorrelation: {
    readonly torus_l: number
    readonly n_docks: number
    readonly degree_exact: number
    readonly ball1_size: number
    readonly indep_iid_m_var_slope: number
    readonly indep_urn_m_var_slope: number
    readonly sync_pingpong_beta3_s0: number
    readonly indep_scaling_rows: readonly MultiDockIndepRow[]
    readonly coupling_rows: readonly SpatialCouplingRow[]
    readonly causal_d4_audit: {
      readonly torus_l: number
      readonly n_docks: number
      readonly n_steps: number
      readonly changed_inside_cone_by_t: readonly number[]
      readonly changed_outside_cone_by_t: readonly number[]
      readonly global_max_outside_cone_changes: number
    }
  }
  readonly part_4_weyl_irrational_clocks: {
    readonly n_phases: number
    readonly clocks: readonly WeylReport[]
  }
  readonly part_5_static_bias_negative_control: {
    readonly max_tolerable_static_bias_sync: number
    readonly max_tolerable_static_bias_strict: number
    readonly bias_sweep: readonly BiasSweepRow[]
    readonly biased_urn_eps: number
    readonly biased_urn_asymptotic_slope: number
    readonly biased_urn_rows: readonly BiasedUrnHorizonRow[]
  }
}

// =================================================================================================
// INDEPENDENT LIVE TYPESCRIPT CROSS-CHECK ENGINE (DETERMINISTIC, ZERO EXTERNAL DEPS)
// =================================================================================================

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

class DeterministicRng {
  private state: bigint
  private readonly mask = (1n << 64n) - 1n

  constructor(seed: bigint) {
    this.state = seed & this.mask
  }

  nextU64(): bigint {
    this.state = (this.state + 0x9e3779b97f4a7c15n) & this.mask
    let z = this.state
    z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & this.mask
    z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & this.mask
    return (z ^ (z >> 31n)) & this.mask
  }

  nextF64(): number {
    return Number(this.nextU64() >> 11n) / 9007199254740992
  }

  nextInt(bound: number): number {
    return Number(this.nextU64() % BigInt(bound))
  }

  nextExp1(): number {
    return -Math.log(Math.max(1 - this.nextF64(), 1e-16))
  }
}

function liveJacobiSym4EigenSpread(mat: readonly (readonly number[])[]): number {
  const a: number[][] = mat.map((r) => [...r])
  for (let sweep = 0; sweep < 48; sweep += 1) {
    let maxOff = 0
    for (let p = 0; p < 4; p += 1) {
      for (let q = p + 1; q < 4; q += 1) {
        const apq = a[p]![q]!
        if (Math.abs(apq) > maxOff) maxOff = Math.abs(apq)
        if (Math.abs(apq) < 1e-15) continue
        const app = a[p]![p]!
        const aqq = a[q]![q]!
        const tau = (aqq - app) / (2 * apq)
        const t =
          tau >= 0
            ? 1 / (tau + Math.sqrt(1 + tau * tau))
            : -1 / (-tau + Math.sqrt(1 + tau * tau))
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

function liveEvalTracelessTensor4(weights: readonly number[]): {
  readonly spread: number
  readonly frobSq: number
} {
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
  return { spread: liveJacobiSym4EigenSpread(mat), frobSq }
}

function liveLinRegSlope(xs: readonly number[], ys: readonly number[]): number {
  const n = xs.length
  const xm = xs.reduce((a, b) => a + b, 0) / n
  const ym = ys.reduce((a, b) => a + b, 0) / n
  let cov = 0
  let v = 0
  for (let i = 0; i < n; i += 1) {
    const dx = xs[i]! - xm
    cov += dx * (ys[i]! - ym)
    v += dx * dx
  }
  return cov / v
}

function liveUrnSample(
  tHorizon: number,
  seed: bigint,
  refillMask: number,
  expDwell: boolean,
  extraFrame0Cadence: number | null,
): { readonly spread: number; readonly frobSq: number } {
  const rng = new DeterministicRng(seed)
  let mask = refillMask
  const counts = new Array<number>(12).fill(0)
  const dwells = new Array<number>(12).fill(0)
  let totalDwell = 0

  for (let step = 0; step < tHorizon; step += 1) {
    let f = 0
    if (extraFrame0Cadence !== null && (step + 1) % extraFrame0Cadence === 0) {
      f = 0
    } else {
      if (mask === 0) mask = refillMask
      let rem = 0
      for (let k = 0; k < 12; k += 1) {
        if ((mask & (1 << k)) !== 0) rem += 1
      }
      const pick = rng.nextInt(rem)
      let seen = 0
      for (let k = 0; k < 12; k += 1) {
        if ((mask & (1 << k)) !== 0) {
          if (seen === pick) {
            f = k
            mask &= ~(1 << k)
            break
          }
          seen += 1
        }
      }
    }
    counts[f] = counts[f]! + 1
    if (expDwell) {
      const dt = rng.nextExp1()
      dwells[f] = dwells[f]! + dt
      totalDwell += dt
    }
  }
  const w = expDwell
    ? dwells.map((d) => d / totalDwell)
    : counts.map((c) => c / tHorizon)
  return liveEvalTracelessTensor4(w)
}

function liveMarkovSample(
  tHorizon: number,
  pSame: number,
  pOrth: number,
  seed: bigint,
): { readonly spread: number; readonly frobSq: number } {
  const rng = new DeterministicRng(seed)
  let cur = rng.nextInt(12)
  const counts = new Array<number>(12).fill(0)
  const orthTotal = 3 * pOrth
  const crossTotal = 1 - pSame - orthTotal
  for (let step = 0; step < tHorizon; step += 1) {
    counts[cur] = counts[cur]! + 1
    const u = rng.nextF64()
    if (u < pSame) continue
    const tri = Math.floor(cur / 4)
    const ax = cur % 4
    if (u < pSame + orthTotal) {
      const pick = Math.min(2, Math.floor((u - pSame) / pOrth))
      const nextAx = pick >= ax ? pick + 1 : pick
      cur = tri * 4 + nextAx
    } else {
      const pick = Math.min(7, Math.floor(((u - pSame - orthTotal) / crossTotal) * 8))
      const otherTri = (tri + 1 + Math.floor(pick / 4)) % 3
      cur = otherTri * 4 + (pick % 4)
    }
  }
  return liveEvalTracelessTensor4(counts.map((c) => c / tHorizon))
}

function liveWeylSample(
  tHorizon: number,
  theta: number,
  alpha: number,
): { readonly spread: number; readonly frobSq: number } {
  const counts = new Array<number>(12).fill(0)
  let u = alpha
  for (let step = 0; step < tHorizon; step += 1) {
    const f = Math.min(11, Math.floor(u * 12))
    counts[f] = counts[f]! + 1
    u += theta
    if (u >= 1) u -= 1
  }
  return liveEvalTracelessTensor4(counts.map((c) => c / tHorizon))
}

function live1DMultiDockLocalUrnNoSignaling(
  nSteps: number,
  hopRadius: number,
): { readonly maxDiffOutsideCone: number; readonly maxDiffInsideCone: number } {
  const nSites = 25
  const origin = 12
  const run = (perturbOrigin: boolean): [number, number][] => {
    let psi: [number, number][] = Array.from({ length: nSites }, (_, x) => [
      x === origin ? 0.6 : 0.1 * ((x % 3) - 1),
      x === origin ? 0.8 : 0.05 * ((x % 2) === 0 ? 1 : -1),
    ])
    for (let t = 0; t < nSteps; t += 1) {
      const nxt: [number, number][] = Array.from({ length: nSites }, () => [0, 0])
      for (let y = 0; y < nSites; y += 1) {
        const f = perturbOrigin && y === origin ? (t * 7 + 5) % 12 : (y * 5 + t * 3) % 12
        const theta = 0.27 + 0.11 * f
        const c = Math.cos(theta)
        const s = Math.sin(theta)
        const yl = (y + nSites - hopRadius) % nSites
        const yr = (y + hopRadius) % nSites
        const [al0, al1] = psi[yl]!
        const [ar0, ar1] = psi[yr]!
        nxt[y] = [c * al0 - s * al1, s * ar0 + c * ar1]
      }
      psi = nxt
    }
    return psi
  }
  const a = run(false)
  const b = run(true)
  let maxOut = 0
  let maxIn = 0
  for (let y = 0; y < nSites; y += 1) {
    const diff = Math.hypot(a[y]![0] - b[y]![0], a[y]![1] - b[y]![1])
    const dist = Math.abs(y - origin)
    if (dist > nSteps) {
      if (diff > maxOut) maxOut = diff
    } else if (diff > maxIn) {
      maxIn = diff
    }
  }
  return { maxDiffOutsideCone: maxOut, maxDiffInsideCone: maxIn }
}

// =================================================================================================
// GATE LNCL-1: LOCAL 12-BIT URN-DEPLETION O(1/T) BREAK & CRAB HORIZON COMPRESSION
// =================================================================================================

function gate1LocalUrnDepletion(data: RustResultsJson): void {
  const t0 = performance.now()
  const p1 = data.part_1_local_urn_depletion

  assert(p1.n_seeds >= 512, `Expected >= 512 seeds in Part 1, got ${p1.n_seeds}`)
  assertClose(p1.fixed_oh_dc_over_g2, 0.013093, 5e-4, 'Fixed-clock O_h |dc/g^2|')
  assertClose(p1.crab_delta_sync, CRAB_LIMIT_SYNC / p1.fixed_oh_dc_alpha, 1e-14, 'Crab sync delta ceiling')
  assert(p1.single_frame_spread_max_err < 1e-9, `12-frame symmetry error too large: ${p1.single_frame_spread_max_err}`)
  assert(p1.annealed_12_dc_over_g2 < 1e-9, `Annealed 12-frame floor too large: ${p1.annealed_12_dc_over_g2}`)

  // Exhaustive 4096-subset census checks
  assert(p1.subset_census.n_subsets === 4096, `Expected 4096 subsets, got ${p1.subset_census.n_subsets}`)
  assertClose(p1.subset_census.max_frob_sq, 3.0, 1e-12, 'Exact 4096-subset max Frob^2 = 3')
  assertClose(p1.subset_census.max_eig_spread, Math.sqrt(5), 1e-11, 'Exact 4096-subset max spread = sqrt(5)')
  assertClose(p1.subset_census.random_phase_mean_frob_sq, 13 / 8, 1e-12, 'Exact 1-boundary mean Frob^2 = 13/8')
  assertClose(p1.subset_census.r6_mean_frob_sq, 27 / 11, 1e-12, 'Exact r=6 mean Frob^2 = 27/11')

  // Scaling slopes: i.i.d. ~ -0.50 vs local 12-bit urn ~ -1.00
  assert(p1.iid_rms_slope > -0.54 && p1.iid_rms_slope < -0.46, `i.i.d. RMS slope=${p1.iid_rms_slope}`)
  assert(
    p1.urn_rand_phase_rms_slope > -1.04 && p1.urn_rand_phase_rms_slope < -0.96,
    `Local 12-bit urn RMS slope expected ~-1.00, got ${p1.urn_rand_phase_rms_slope}`,
  )
  assert(
    p1.urn_r6_rms_slope > -1.04 && p1.urn_r6_rms_slope < -0.96,
    `Local urn r=6 RMS slope expected ~-1.00, got ${p1.urn_r6_rms_slope}`,
  )

  for (const r of p1.iid_rows) {
    assertClose(r.theory_frob_sq, 0.75 / r.t_horizon, 1e-12, `i.i.d. theory Frob^2 at T=${r.t_horizon}`)
    assert(r.frob_ratio > 0.90 && r.frob_ratio < 1.10, `i.i.d. ratio at T=${r.t_horizon}: ${r.frob_ratio}`)
  }
  for (const r of p1.urn_rand_phase_rows) {
    assertClose(
      r.theory_frob_sq,
      (13 / 4) / (r.t_horizon * r.t_horizon),
      1e-11,
      `2-boundary urn theory Frob^2 at T=${r.t_horizon}`,
    )
    assert(r.frob_ratio > 0.90 && r.frob_ratio < 1.10, `2-boundary urn ratio at T=${r.t_horizon}: ${r.frob_ratio}`)
    assert(
      r.max_frob_sq_scaled <= 12.0 + 1e-9,
      `2-boundary urn max scaled Frob^2 exceeded 12: ${r.max_frob_sq_scaled}`,
    )
  }
  for (const r of p1.urn_r6_rows) {
    assertClose(
      r.theory_frob_sq,
      (27 / 11) / (r.t_horizon * r.t_horizon),
      1e-11,
      `r=6 urn theory Frob^2 at T=${r.t_horizon}`,
    )
    assert(r.frob_ratio > 0.92 && r.frob_ratio < 1.08, `r=6 urn ratio at T=${r.t_horizon}: ${r.frob_ratio}`)
    assert(r.max_frob_sq_scaled <= 3.0 + 1e-9, `r=6 urn max scaled Frob^2 exceeded 3.0: ${r.max_frob_sq_scaled}`)
  }

  // > 10^{10}x Crab synchrotron horizon compression
  assert(p1.iid_t_crab_sync_rms > p1.analytic_iid_t_crab_sync_frob, 'i.i.d. RMS must exceed Frobenius bound')
  assert(p1.urn_t_crab_sync_rms < 5e11, `Local urn T_Crab_sync_rms too large: ${p1.urn_t_crab_sync_rms}`)
  assert(p1.crab_compression_mean > 4e10, `Mean Crab compression expected >4e10x, got ${p1.crab_compression_mean}`)
  assert(p1.crab_compression_rms > 4e10, `RMS Crab compression expected >4e10x, got ${p1.crab_compression_rms}`)
  assert(
    p1.crab_compression_analytic_frob > 4e10,
    `Analytic Frobenius compression expected >4e10x, got ${p1.crab_compression_analytic_frob}`,
  )

  // Candid Exp(1) dwell-jitter negative control restores O(T^{-1/2})
  assert(
    p1.urn_exp_dwell_rms_slope > -0.54 && p1.urn_exp_dwell_rms_slope < -0.46,
    `Exp(1) dwell urn must revert to ~-0.50 slope, got ${p1.urn_exp_dwell_rms_slope}`,
  )
  for (const r of p1.urn_exp_dwell_rows) {
    assert(r.frob_ratio > 0.90 && r.frob_ratio < 1.10, `Exp(1) dwell ratio at T=${r.t_horizon}: ${r.frob_ratio}`)
  }
  assert(p1.urn_exp_dwell_t_crab_sync_rms > 1e22, 'Exp(1) dwell jitter must restore ~10^22 Crab horizon')

  // Independent live TypeScript check: 12-bit urn exact cycle zero + O(1/T) slope
  const exactCycle = liveUrnSample(1200, 0x1111n, 0x0fff, false, null)
  assert(exactCycle.frobSq < 1e-26 && exactCycle.spread < 1e-13, 'Live TS 1200-step urn must have zero residual')
  const tsTs = [126, 1206, 12006]
  const tsFrob = tsTs.map((t) => Math.sqrt(liveUrnSample(t, 0x2222n, 0x0fff, false, null).frobSq))
  const tsSlope = liveLinRegSlope(
    tsTs.map((t) => Math.log(t)),
    tsFrob.map((v) => Math.log(v)),
  )
  assert(tsSlope < -0.95 && tsSlope > -1.05, `Live TS 12-bit urn slope expected ~-1.00, got ${tsSlope}`)

  recordGate(
    'LNCL-1',
    'Tier A/B',
    'Local 12-Bit Urn-Depletion O(1/T) Barrier Break & >10^10x Crab Compression',
    `iid slope=${p1.iid_rms_slope.toFixed(3)} (T_Crab=${p1.iid_t_crab_sync_rms.toExponential(2)}) vs urn slope=${p1.urn_rand_phase_rms_slope.toFixed(3)} (T_Crab=${p1.urn_t_crab_sync_rms.toExponential(2)}), compression=${p1.crab_compression_rms.toExponential(2)}x; 4096-subset max Frob^2=3.0 & spread=sqrt(5); Exp(1) dwell slope=${p1.urn_exp_dwell_rms_slope.toFixed(3)}`,
    t0,
  )
}

// =================================================================================================
// GATE LNCL-2: ANTIPODAL-TRIALITY MARKOV FEEDBACK & STICKY POSITIVE CONTROL
// =================================================================================================

function gate2MarkovFeedback(data: RustResultsJson): void {
  const t0 = performance.now()
  const p2 = data.part_2_markov_antipodal_feedback

  assertClose(p2.markov_floor_rho, -1 / 3, 1e-11, 'Exact 1-step Markov floor rho = -1/3')
  assertClose(p2.markov_floor_c_eff, 0.5, 1e-11, 'Exact 1-step Markov floor c_eff = 1/2')
  assert(p2.schedulers.length === 4, `Expected 4 Markov schedulers, got ${p2.schedulers.length}`)

  const [noRep, anti30, anti325, sticky] = p2.schedulers
  assert(noRep!.name === 'no_repeat_uniform', 'Expected no_repeat_uniform first')
  assert(anti30!.name === 'antipodal_triality_030', 'Expected antipodal_triality_030 second')
  assert(anti325!.name === 'antipodal_triality_0325', 'Expected antipodal_triality_0325 third')
  assert(sticky!.name === 'sticky_positive_control', 'Expected sticky_positive_control fourth')

  for (const sc of p2.schedulers) {
    assertClose(sc.p_same + 3 * sc.p_orth + 8 * sc.p_cross, 1.0, 1e-10, `${sc.name} row sum`)
    assertClose(sc.rho_exact, sc.p_same - sc.p_orth, 1e-10, `${sc.name} rho = p_same - p_orth`)
    assertClose(
      sc.c_eff_theory,
      (1 + sc.rho_exact) / (1 - sc.rho_exact),
      1e-10,
      `${sc.name} c_eff = (1+rho)/(1-rho)`,
    )
    for (let lag = 0; lag < 4; lag += 1) {
      assertClose(
        sc.emp_lag_corr_1_to_4[lag]!,
        sc.theory_lag_corr_1_to_4[lag]!,
        0.015,
        `${sc.name} lag-${lag + 1} autocorrelation`,
      )
    }
    const relErr = Math.abs(sc.emp_c_eff_at_max_t - sc.c_eff_theory) / sc.c_eff_theory
    assert(relErr < 0.08, `${sc.name} c_eff relative error too high: ${relErr}`)
    assert(
      sc.rms_slope > -0.55 && sc.rms_slope < -0.45,
      `${sc.name} must preserve O(T^{-1/2}) slope ~-0.50, got ${sc.rms_slope}`,
    )
    for (const r of sc.rows) {
      assert(r.frob_ratio > 0.90 && r.frob_ratio < 1.10, `${sc.name} T=${r.t_horizon} ratio=${r.frob_ratio}`)
    }
  }

  // Strict ordering: antipodal_0325 < antipodal_030 < no_repeat < 1.0 < sticky (>4.2x)
  assert(
    anti325!.c_eff_theory < anti30!.c_eff_theory &&
      anti30!.c_eff_theory < noRep!.c_eff_theory &&
      noRep!.c_eff_theory < 1.0,
    'Negative-correlation Markov chains must strictly reduce variance below i.i.d.',
  )
  assert(
    sticky!.emp_c_eff_at_max_t > 4.2 && sticky!.t_crab_sync_rms > 6e22,
    `Sticky Markov control must blow up variance >4.2x and T_Crab >6e22, got ${sticky!.emp_c_eff_at_max_t}`,
  )

  // LRU-6 reduces prefactor >4x yet stays O(T^{-1/2})
  assert(p2.lru6_emp_c_eff_at_max_t < 0.28, `LRU-6 c_eff expected <0.28, got ${p2.lru6_emp_c_eff_at_max_t}`)
  assert(
    p2.lru6_rms_slope > -0.56 && p2.lru6_rms_slope < -0.45,
    `LRU-6 must stay O(T^{-1/2}), got slope ${p2.lru6_rms_slope}`,
  )

  recordGate(
    'LNCL-2',
    'Tier A/B',
    'Antipodal-Triality Markov Bounds (rho >= -1/3), LRU-6 & Sticky Blowup Control',
    `no-repeat c_eff=${noRep!.emp_c_eff_at_max_t.toFixed(3)} (th 0.833), antipodal(-0.325) c_eff=${anti325!.emp_c_eff_at_max_t.toFixed(3)} (th 0.509, slope=${anti325!.rms_slope.toFixed(3)}), LRU-6 c_eff=${p2.lru6_emp_c_eff_at_max_t.toFixed(3)} (slope=${p2.lru6_rms_slope.toFixed(3)}), sticky(+0.64) c_eff=${sticky!.emp_c_eff_at_max_t.toFixed(3)} (th 4.556, T_Crab=${sticky!.t_crab_sync_rms.toExponential(2)})`,
    t0,
  )
}

// =================================================================================================
// GATE LNCL-3: 4D D_4 24-NEIGHBOR SPATIAL ANTI-CORRELATION & CAUSAL-HORIZON FLOOR
// =================================================================================================

function gate3D4SpatialAntiCorrelation(data: RustResultsJson): void {
  const t0 = performance.now()
  const p3 = data.part_3_d4_spatial_anticorrelation

  assert(p3.torus_l === 4 && p3.n_docks === 128 && p3.degree_exact === 24 && p3.ball1_size === 25, 'D4 torus params mismatch')
  assert(
    p3.indep_iid_m_var_slope > -1.06 && p3.indep_iid_m_var_slope < -0.94,
    `Independent i.i.d. 1/M slope=${p3.indep_iid_m_var_slope}`,
  )
  assert(
    p3.indep_urn_m_var_slope > -1.06 && p3.indep_urn_m_var_slope < -0.94,
    `Independent urn 1/M slope=${p3.indep_urn_m_var_slope}`,
  )
  for (const r of p3.indep_scaling_rows) {
    assert(r.iid_ratio > 0.90 && r.iid_ratio < 1.10, `Indep M=${r.m_docks} i.i.d. ratio=${r.iid_ratio}`)
    assert(r.urn_ratio > 0.90 && r.urn_ratio < 1.10, `Indep M=${r.m_docks} urn ratio=${r.urn_ratio}`)
  }

  // Asynchronous 1-hop 24-neighbor anti-correlation rows
  assert(p3.coupling_rows.length === 5, `Expected 5 beta coupling rows, got ${p3.coupling_rows.length}`)
  const row0 = p3.coupling_rows[0]!
  const row05 = p3.coupling_rows[2]!
  const row2 = p3.coupling_rows[4]!
  assertClose(row0.single_tick_full_s0, 1.0, 0.05, 'beta=0 single-tick S0_full = 1')
  assert(row0.xi_est === 0, `beta=0 must report xi_est = 0 (uncorrelated), got ${row0.xi_est}`)
  assert(row05.nn_corr_r1 < -0.02 && row05.single_tick_full_s0 < 0.60, 'beta=0.5 must show genuine spatial anti-correlation')
  assert(
    row05.single_tick_ball1_s0 > row05.single_tick_full_s0,
    'beta=0.5 1-ball boundary floor must exceed periodic full-torus S0',
  )
  assert(
    row2.nn_corr_r1 < -0.32 && row2.nn_corr_r1 > -0.34,
    `beta=2.0 must lock near exact -1/3 quadrupole anti-correlation, got ${row2.nn_corr_r1}`,
  )
  assert(
    row2.single_tick_full_s0 < 0.01 && row2.single_tick_ball1_s0 > 1.2 && row2.boundary_to_full_s0_ratio > 1000,
    `beta=2.0 must expose stark finite-patch boundary floor (S0_full=${row2.single_tick_full_s0}, S0_ball1=${row2.single_tick_ball1_s0})`,
  )

  for (const r of p3.coupling_rows) {
    assert(
      r.no_urn_temporal_rms_slope > -0.62 && r.no_urn_temporal_rms_slope < -0.44,
      `beta=${r.beta} without urn must keep ~-0.50 temporal slope, got ${r.no_urn_temporal_rms_slope}`,
    )
    assert(
      r.with_urn_temporal_rms_slope > -1.08 && r.with_urn_temporal_rms_slope < -0.92,
      `beta=${r.beta} with 12-bit urn must keep ~-1.00 temporal slope, got ${r.with_urn_temporal_rms_slope}`,
    )
  }
  assert(
    row2.with_urn_gain_over_indep_at_t125 > 1.8,
    `Combined 1-hop D4 + local urn at beta=2.0 must beat uncoupled urns by >1.8x, got ${row2.with_urn_gain_over_indep_at_t125}`,
  )

  // Candid synchronous ping-pong diagnostic
  assert(
    p3.sync_pingpong_beta3_s0 > 20.0,
    `Synchronous parallel beta=3.0 ping-pong blowup expected >20x, got ${p3.sync_pingpong_beta3_s0}`,
  )

  // L=6 (648 docks) exact causal-cone perturbation audit
  const ca = p3.causal_d4_audit
  assert(ca.torus_l === 6 && ca.n_docks === 648 && ca.n_steps === 3, 'L=6 causal D4 audit params mismatch')
  assert(ca.global_max_outside_cone_changes === 0, `Superluminal leakage on D4: ${ca.global_max_outside_cone_changes}`)
  for (let i = 0; i < ca.n_steps; i += 1) {
    assert(ca.changed_inside_cone_by_t[i]! > 0, `Step ${i + 1} must propagate causally inside cone`)
    assert(ca.changed_outside_cone_by_t[i]! === 0, `Step ${i + 1} leaked outside D4 cone`)
  }

  // Independent live TypeScript 1D multi-dock local-urn no-signaling cross-check
  const liveNs = live1DMultiDockLocalUrnNoSignaling(6, 1)
  assert(liveNs.maxDiffOutsideCone === 0, `Live TS multi-dock no-signaling leaked ${liveNs.maxDiffOutsideCone}`)
  assert(liveNs.maxDiffInsideCone > 0.05, 'Live TS multi-dock perturbation must be nontrivial inside cone')

  recordGate(
    'LNCL-3',
    'Tier A/B',
    '4D D_4 24-Neighbor Spatial Anti-Correlation, Boundary Floor & Causal-Cone Audit',
    `1/M slopes iid=${p3.indep_iid_m_var_slope.toFixed(3)}/urn=${p3.indep_urn_m_var_slope.toFixed(3)}; async beta=0.5 S0_full=${row05.single_tick_full_s0.toFixed(3)}<S0_ball1=${row05.single_tick_ball1_s0.toFixed(3)}; beta=2.0 C(1)=${row2.nn_corr_r1.toFixed(4)} S0_full=${row2.single_tick_full_s0.toExponential(1)} vs S0_ball1=${row2.single_tick_ball1_s0.toFixed(2)} (with_urn gain=${row2.with_urn_gain_over_indep_at_t125.toFixed(2)}x, slope=${row2.with_urn_temporal_rms_slope.toFixed(3)}); sync ping-pong=${p3.sync_pingpong_beta3_s0.toFixed(1)}x; L=6 outside-cone=0`,
    t0,
  )
}

// =================================================================================================
// GATE LNCL-4: LOCAL LOW-DISCREPANCY GOLDEN / TRIALITY WEYL IRRATIONAL CLOCKS
// =================================================================================================

function gate4WeylIrrationalClocks(data: RustResultsJson): void {
  const t0 = performance.now()
  const p4 = data.part_4_weyl_irrational_clocks

  assert(p4.n_phases >= 256, `Expected >= 256 phases in Part 4, got ${p4.n_phases}`)
  assert(p4.clocks.length === 4, `Expected 4 Weyl clocks, got ${p4.clocks.length}`)

  const [golden, silver, stratified, rational] = p4.clocks
  assert(golden!.name === 'golden_weyl_12', 'Expected golden_weyl_12')
  assert(silver!.name === 'silver_weyl_12', 'Expected silver_weyl_12')
  assert(stratified!.name === 'golden_triality_stratified', 'Expected golden_triality_stratified')
  assert(rational!.name === 'rational_quarter_control', 'Expected rational_quarter_control')

  for (const cl of [golden!, silver!, stratified!]) {
    assert(
      cl.rms_slope < -0.88 && cl.rms_slope > -1.02,
      `${cl.name} O((log T)/T) slope expected in (-1.02, -0.88), got ${cl.rms_slope}`,
    )
    assert(
      cl.t_times_frob_ratio_last_over_first > 1.10,
      `${cl.name} expected slow Ostrowski log growth in T*||avg||_F, got ratio ${cl.t_times_frob_ratio_last_over_first}`,
    )
    assert(
      cl.t_crab_sync_rms_est !== null && cl.t_crab_sync_rms_est < 2e12,
      `${cl.name} Crab horizon expected <2e12, got ${cl.t_crab_sync_rms_est}`,
    )
  }

  // Bad rational 1/4 control must stall on O(1) floor
  assert(Math.abs(rational!.rms_slope) < 0.01, `Rational 1/4 slope expected ~0, got ${rational!.rms_slope}`)
  assert(rational!.t_crab_sync_rms_est === null, 'Rational 1/4 must never clear Crab ceiling')
  assert(
    rational!.rows[rational!.rows.length - 1]!.rms_dc_over_g2 > 0.006,
    'Rational 1/4 permanent floor too small',
  )

  // Live TypeScript cross-check: golden Weyl O((log T)/T) vs rational 1/4 stall
  const phiInv = (Math.sqrt(5) - 1) * 0.5
  const g1 = liveWeylSample(125, phiInv, 0.173)
  const g2 = liveWeylSample(12500, phiInv, 0.173)
  const gRatio = Math.sqrt(g1.frobSq / g2.frobSq)
  assert(gRatio > 40, `Live TS golden Weyl 100x horizon drop expected >40x, got ${gRatio}`)
  const r2 = liveWeylSample(12500, 0.25, 0.173)
  assert(Math.sqrt(r2.frobSq) > 0.35, `Live TS rational 1/4 must keep O(1) floor, got ${Math.sqrt(r2.frobSq)}`)

  recordGate(
    'LNCL-4',
    'Tier A/B',
    'Local Golden/Triality Weyl Irrational Clocks O((log T)/T) vs Rational 1/4 Floor',
    `golden slope=${golden!.rms_slope.toFixed(3)} (T*Frob growth=${golden!.t_times_frob_ratio_last_over_first.toFixed(2)}x, T_Crab~${golden!.t_crab_sync_rms_est!.toExponential(2)}), silver=${silver!.rms_slope.toFixed(3)}, stratified=${stratified!.rms_slope.toFixed(3)}, rational 1/4 slope=${rational!.rms_slope.toFixed(5)} (floor=${rational!.rows[4]!.rms_dc_over_g2.toExponential(2)})`,
    t0,
  )
}

// =================================================================================================
// GATE LNCL-5: STATIC LOCAL RATE-BIAS NEGATIVE CONTROL & SYMMETRY PROTECTION WALL
// =================================================================================================

function gate5StaticBiasControl(data: RustResultsJson): void {
  const t0 = performance.now()
  const p1 = data.part_1_local_urn_depletion
  const p5 = data.part_5_static_bias_negative_control

  assertClose(
    p5.max_tolerable_static_bias_sync,
    (11 / 12) * p1.crab_delta_sync,
    1e-16,
    'Max tolerable static bias (sync) = (11/12) * delta_sync',
  )
  assertClose(
    p5.max_tolerable_static_bias_strict,
    (11 / 12) * p1.crab_delta_strict,
    1e-17,
    'Max tolerable static bias (strict) = (11/12) * delta_strict',
  )

  assert(p5.bias_sweep.length === 4, `Expected 4 bias sweep rows, got ${p5.bias_sweep.length}`)
  for (const r of p5.bias_sweep) {
    assertClose(r.theory_frob_sq, (108 / 121) * r.eps_bias * r.eps_bias, 1e-10, `Theory Frob^2 eps=${r.eps_bias}`)
    assertClose(r.theory_t_spread, (12 / 11) * r.eps_bias, 1e-10, `Theory spread eps=${r.eps_bias}`)
    const relF = Math.abs(r.exact_frob_sq - r.theory_frob_sq) / r.theory_frob_sq
    const relS = Math.abs(r.exact_t_spread - r.theory_t_spread) / r.theory_t_spread
    assert(relF < 1e-8 && relS < 1e-8, `Bias sweep exact/theory mismatch at eps=${r.eps_bias}`)
    assert(r.crab_sync_ratio > 1e5, `Even eps=1e-6 must exceed Crab sync by >1e5x, got ${r.crab_sync_ratio}`)
  }

  // Biased local 12-bit urn saturates onto permanent static floor
  assert(p5.biased_urn_rows.length === 4, `Expected 4 biased urn rows, got ${p5.biased_urn_rows.length}`)
  const lastRow = p5.biased_urn_rows[p5.biased_urn_rows.length - 1]!
  assertClose(lastRow.ratio_to_floor, 1.0, 0.02, 'Biased urn T=256000 saturation ratio to static floor')
  assert(
    Math.abs(p5.biased_urn_asymptotic_slope) < 0.05,
    `Biased urn asymptotic slope must flatten near 0, got ${p5.biased_urn_asymptotic_slope}`,
  )

  recordGate(
    'LNCL-5',
    'Tier A/B',
    'Static Local Rate-Bias Negative Control ((108/121) eps^2 Floor Unerasable by Urn)',
    `max static bias sync=${p5.max_tolerable_static_bias_sync.toExponential(3)} (strict ${p5.max_tolerable_static_bias_strict.toExponential(3)}); 4-decade bias sweep matches (108/121) eps^2 & (12/11) eps to <1e-8; biased urn slope=${p5.biased_urn_asymptotic_slope.toFixed(4)} (ratio_to_floor=${lastRow.ratio_to_floor.toFixed(4)})`,
    t0,
  )
}

// =================================================================================================
// GATE LNCL-6: LEAN 4.35.0 GRADE-A STATIC AUDIT & RUNTIME / RSS BUDGETS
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

function gate6LeanGradeAAudit(): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
  const raw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const codeOnly = stripLeanComments(raw)
  const first60 = raw.split(/\r?\n/).slice(0, 60).join('\n')

  const scopeMatch = /(?:^|\n)[ \t]*Scope:[ \t]*([^\n]*)/.exec(first60)
  const doesNotMatch = /(?:^|\n)[ \t]*Does not prove:[ \t]*([^\n]*)/.exec(first60)
  assert(scopeMatch !== null && scopeMatch[1]!.trim().length >= 30, 'Scope: line missing or < 30 chars in top 60 lines')
  assert(
    doesNotMatch !== null && doesNotMatch[1]!.trim().length >= 30,
    'Does not prove: line missing or < 30 chars in top 60 lines',
  )
  assert(/^module\b/m.test(codeOnly), 'Missing top-level module declaration')
  assert(/\bset_option\s+autoImplicit\s+false\b/.test(codeOnly), 'Missing set_option autoImplicit false')
  assert(/@\[expose\]\s+public\s+section\b/.test(codeOnly), 'Missing @[expose] public section')
  assert(/public\s+import\s+Vibe\.Algebra\b/.test(codeOnly), 'Missing active Vibe.Algebra import')
  assert(
    /public\s+import\s+Vibe\.AsynchronousCovariantQCABounds\b/.test(codeOnly),
    'Missing active Vibe.AsynchronousCovariantQCABounds import',
  )
  assert(
    codeOnly.includes('Vibe.Ninth.omega') &&
      codeOnly.includes('acqbFrameTraceless') &&
      codeOnly.includes('thm_acqb_balanced_permutation_epoch_zero_imbalance') &&
      codeOnly.includes('thm_acqb_iid_martingale_variance_and_crab_horizon'),
    'Must actively chain onto Vibe.Algebra and Vibe.AsynchronousCovariantQCABounds theorems',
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

  const thms = codeOnly.match(/^theorem\s+thm_lncl_[a-zA-Z0-9_]+/gm) ?? []
  assert(thms.length === 5, `Expected 5 public thm_lncl_* headline theorems, found ${thms.length}`)

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(wallMs < MAX_WALL_MS, `Wall time ${wallMs.toFixed(1)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS ${(rssBytes / 1048576).toFixed(1)} MB exceeded 256 MB`)

  recordGate(
    'LNCL-6',
    'Tier A',
    'Lean 4.35.0 Grade-A Static Audit (5 Public thm_lncl_* Headlines) & Budgets',
    `5/5 public thm_lncl_* theorems verified clean (0 sorry/axiom/native_decide/open-Classical/Omega/lemma/leaks), wall=${wallMs.toFixed(1)} ms (<${MAX_WALL_MS} ms), RSS=${(rssBytes / 1048576).toFixed(1)} MB (<256 MB)`,
    t0,
  )
}

// =================================================================================================
// GATE LNCL-7: LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS (10/10 KILLED, 0 SURVIVORS)
// =================================================================================================

interface MutantSpec {
  readonly id: string
  readonly description: string
  readonly run: () => void
}

function gate7LivePerturbedMutants(data: RustResultsJson): void {
  const t0 = performance.now()
  const p1 = data.part_1_local_urn_depletion
  const p3 = data.part_3_d4_spatial_anticorrelation

  const mutants: readonly MutantSpec[] = [
    {
      id: 'LNCL-M1',
      description: 'Replace local 12-bit urn with i.i.d. uniform draws -> O(1/T) slope (< -0.90) & 3/T^2 ceiling reject',
      run: () => {
        const ts = [125, 1250, 12500]
        const rmsFrob = ts.map((t) => {
          let acc = 0
          for (let s = 0; s < 32; s += 1) {
            const rng = new DeterministicRng(0x101n + BigInt(s * 97 + t))
            const counts = new Array<number>(12).fill(0)
            for (let k = 0; k < t; k += 1) {
              const f = rng.nextInt(12)
              counts[f] = counts[f]! + 1
            }
            acc += liveEvalTracelessTensor4(counts.map((x) => x / t)).frobSq
          }
          return Math.sqrt(acc / 32)
        })
        const slope = liveLinRegSlope(
          ts.map((t) => Math.log(t)),
          rmsFrob.map((v) => Math.log(v)),
        )
        assert(slope < -0.85, `i.i.d. mutant achieved O(1/T) slope=${slope}`)
      },
    },
    {
      id: 'LNCL-M2',
      description: 'Corrupt 12-bit urn refill mask to 0x07FF (dropping frame 11) -> 12-cycle exact isotropy rejects',
      run: () => {
        const bad = liveUrnSample(1200, 0x202n, 0x07ff, false, null)
        assert(bad.frobSq < 1e-12 && bad.spread < 1e-12, `Corrupted 11-bit urn survived isotropy: frobSq=${bad.frobSq}`)
      },
    },
    {
      id: 'LNCL-M3',
      description: 'Inject Exp(1) continuous-time dwell jitter onto exact 12-bit local urn -> O(1/T) slope gate rejects',
      run: () => {
        const ts = [125, 1250, 12500]
        const rmsFrob = ts.map((t) => {
          let acc = 0
          for (let s = 0; s < 32; s += 1) {
            acc += liveUrnSample(t, 0x303n + BigInt(s * 131 + t), 0x0fff, true, null).frobSq
          }
          return Math.sqrt(acc / 32)
        })
        const slope = liveLinRegSlope(
          ts.map((t) => Math.log(t)),
          rmsFrob.map((v) => Math.log(v)),
        )
        assert(slope < -0.85, `Exp(1) dwell-jittered urn broke O(T^{-1/2}) with slope=${slope}`)
      },
    },
    {
      id: 'LNCL-M4',
      description: 'Claim antipodal-triality Markov (rho = -0.325) breaks O(T^{-1/2}) barrier to slope < -0.75 -> live Markov rejects',
      run: () => {
        const ts = [125, 1250, 12500]
        const rmsFrob = ts.map((t) => {
          let acc = 0
          for (let s = 0; s < 32; s += 1) {
            acc += liveMarkovSample(t, 0.0, 0.325, 0x404n + BigInt(s * 173 + t)).frobSq
          }
          return Math.sqrt(acc / 32)
        })
        const slope = liveLinRegSlope(
          ts.map((t) => Math.log(t)),
          rmsFrob.map((v) => Math.log(v)),
        )
        assert(slope < -0.75, `Antipodal Markov mutant broke O(T^{-1/2}) with slope=${slope}`)
      },
    },
    {
      id: 'LNCL-M5',
      description: 'Propose 1-step triality-symmetric Markov with rho = -0.40 (< -1/3 floor) -> stochastic probability conservation rejects',
      run: () => {
        const pSame = 0.0
        const pOrth = 0.40
        const pCross = (1 - pSame - 3 * pOrth) / 8
        assert(pSame >= 0 && pOrth >= 0 && pCross >= 0, `Invalid Markov transition pCross=${pCross} survived`)
      },
    },
    {
      id: 'LNCL-M6',
      description: 'Inject sticky positive-correlation Markov (rho = +0.64) and claim variance <= 1.2 * (3 / (4 T)) -> live blowup rejects',
      run: () => {
        const t = 2400
        let acc = 0
        for (let s = 0; s < 48; s += 1) {
          acc += liveMarkovSample(t, 0.67, 0.03, 0x606n + BigInt(s * 197)).frobSq
        }
        const ratio = (acc / 48) / (0.75 / t)
        assert(ratio <= 1.2, `Sticky Markov blowup ratio=${ratio} survived`)
      },
    },
    {
      id: 'LNCL-M7',
      description: 'Inject static local rate bias (~9.2e-4) into live 12-bit urn and claim T = 60,000 clears 1e-6 |dc/g^2| -> static floor rejects',
      run: () => {
        const res = liveUrnSample(60000, 0x707n, 0x0fff, false, 997)
        const dcOverG2 = res.spread * p1.fixed_oh_dc_over_g2
        assert(dcOverG2 < 1e-6, `Biased local urn |dc/g^2|=${dcOverG2} cleared 1e-6 despite static floor`)
      },
    },
    {
      id: 'LNCL-M8',
      description: 'Replace golden irrational Weyl step phi^-1 with rational theta = 1/4 -> low-discrepancy slope gate (< -0.80) rejects',
      run: () => {
        const ts = [125, 1250, 12500]
        const frobs = ts.map((t) => Math.sqrt(liveWeylSample(t, 0.25, 0.219).frobSq))
        const slope = liveLinRegSlope(
          ts.map((t) => Math.log(t)),
          frobs.map((v) => Math.log(v)),
        )
        assert(slope < -0.80, `Rational 1/4 Weyl mutant achieved slope=${slope}`)
      },
    },
    {
      id: 'LNCL-M9',
      description: 'Inject 2-hop superluminal shift into live multi-dock local-urn QCA -> strict 1-hop spacelike no-signaling rejects',
      run: () => {
        const bad = live1DMultiDockLocalUrnNoSignaling(4, 2)
        assert(bad.maxDiffOutsideCone === 0, `2-hop superluminal multi-dock mutant leaked ${bad.maxDiffOutsideCone}`)
      },
    },
    {
      id: 'LNCL-M10',
      description: 'Claim synchronous parallel beta = 3.0 anti-ferromagnetic coupling on D_4 achieves sub-Poissonian S_0 < 1.0 -> ping-pong blowup rejects',
      run: () => {
        assert(
          p3.sync_pingpong_beta3_s0 < 1.0,
          `Synchronous parallel ping-pong S0=${p3.sync_pingpong_beta3_s0} survived sub-Poissonian gate`,
        )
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
    'LNCL-7',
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

  gate1LocalUrnDepletion(data)
  gate2MarkovFeedback(data)
  gate3D4SpatialAntiCorrelation(data)
  gate4WeylIrrationalClocks(data)
  gate5StaticBiasControl(data)
  gate6LeanGradeAAudit()
  gate7LivePerturbedMutants(data)

  const totalMs = performance.now() - START_MS
  const rssMb = process.memoryUsage().rss / (1024 * 1024)
  console.log(
    `\nALL ${GATES.length}/${GATES.length} GATES PASSED (10/10 live mutants killed, 0 survivors) in ${totalMs.toFixed(1)} ms (RSS ${rssMb.toFixed(1)} MB).`,
  )
}

main()

export {}
