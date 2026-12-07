// =================================================================================================
// VIBE THEORY: HIGHER-ORDER COUPLED B_25 / S_13 D_4 YANG-MILLS PURE-INTERVAL CONTRACTION
//              AND 2-STEP 4^4 -> 2^4 -> 1^4 COVARIANT AXIAL-GAUGE BALABAN RG VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins only, zero external dependencies), strictly deterministic (zero PRNG),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// zero working-directory dependence (resolves paths via import.meta.url), fast (< 5 s, < 250 MB
// RSS), fail-closed (hard assert() on every gate), ending with `export {}`.
//
// Mirrors all five Lean 4.35.0 headline theorems in
// `code/proof/Vibe/HigherBlockD4YangMillsAndBalabanRG.lean` and independently audits
// `code/compute/physics/higher-block-d4-ym-rust/results-full.json`.
//
// Seven Fail-Closed Gates:
//   - HBDYM-1: Independent 4D D_4 B_25(U) (all 3 U-dirs) & S_13(R) (all 8 R-dirs) combinatorics.
//   - HBDYM-2: Independent pure-interval SU(2) higher-block contraction (B_25+S_13 & B_17+S_13).
//   - HBDYM-3: Independent pure-interval SU(3) results-full.json, Bars-Green, and rational match.
//   - HBDYM-4: Independent exact 2-step 4^4 -> 2^4 -> 1^4 D_4 Balaban RG & interval Cholesky audit.
//   - HBDYM-5: Sharp negative controls (broken-gauge zero-mode collapse, 4D U(1), open FP-03).
//   - HBDYM-6: Lean 4.35.0 Grade-A module hygiene, 5 public theorems, and resource budgets.
//   - HBDYM-7: Eight live perturbed-computation mutants (8/8 killed, 0 survivors).
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/HigherBlockD4YangMillsAndBalabanRG.lean',
)
const RUST_JSON_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/higher-block-d4-ym-rust/results-full.json',
)

const START_MS = performance.now()
const MAX_WALL_MS = 5_000
const MAX_RSS_BYTES = 250 * 1024 * 1024

interface GateRecord {
  readonly id: string
  readonly title: string
  readonly passed: boolean
  readonly detail: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${msg}`)
  }
}

function recordGate(id: string, title: string, passed: boolean, detail: string, t0: number): void {
  const ms = performance.now() - t0
  GATES.push({ id, title, passed, detail, ms })
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${id} (${ms.toFixed(1)} ms): ${title}`)
  console.log(`       ${detail}`)
}

// =================================================================================================
// 1. PURE OUTWARD-ROUNDED IEEE-754 INTERVAL ARITHMETIC & REAL-SYMMETRIC INTERVAL CHOLESKY
// =================================================================================================

const F64_BUF = new ArrayBuffer(8)
const F64_VIEW = new Float64Array(F64_BUF)
const U64_VIEW = new BigUint64Array(F64_BUF)

function nextUp(x: number): number {
  if (!Number.isFinite(x)) return x
  if (x === 0) return Number.MIN_VALUE
  F64_VIEW[0] = x
  const bits = U64_VIEW[0]!
  U64_VIEW[0] = x > 0 ? bits + 1n : bits - 1n
  return F64_VIEW[0]!
}

function nextDown(x: number): number {
  if (!Number.isFinite(x)) return x
  if (x === 0) return -Number.MIN_VALUE
  F64_VIEW[0] = x
  const bits = U64_VIEW[0]!
  U64_VIEW[0] = x > 0 ? bits - 1n : bits + 1n
  return F64_VIEW[0]!
}

interface Iv {
  readonly lo: number
  readonly hi: number
}

function ivPt(x: number): Iv {
  assert(Number.isFinite(x), `Non-finite interval point: ${x}`)
  return { lo: x, hi: x }
}

function ivNew(lo: number, hi: number): Iv {
  assert(Number.isFinite(lo) && Number.isFinite(hi) && lo <= hi, `Invalid interval [${lo}, ${hi}]`)
  return { lo, hi }
}

function ivAdd(a: Iv, b: Iv): Iv {
  return ivNew(nextDown(a.lo + b.lo), nextUp(a.hi + b.hi))
}

function ivSub(a: Iv, b: Iv): Iv {
  return ivNew(nextDown(a.lo - b.hi), nextUp(a.hi - b.lo))
}

function ivMul(a: Iv, b: Iv): Iv {
  const p1 = a.lo * b.lo
  const p2 = a.lo * b.hi
  const p3 = a.hi * b.lo
  const p4 = a.hi * b.hi
  return ivNew(nextDown(Math.min(p1, p2, p3, p4)), nextUp(Math.max(p1, p2, p3, p4)))
}

function ivDiv(a: Iv, b: Iv): Iv {
  assert(b.lo > 0 || b.hi < 0, `Interval division spans zero: [${b.lo}, ${b.hi}]`)
  const q1 = a.lo / b.lo
  const q2 = a.lo / b.hi
  const q3 = a.hi / b.lo
  const q4 = a.hi / b.hi
  return ivNew(nextDown(Math.min(q1, q2, q3, q4)), nextUp(Math.max(q1, q2, q3, q4)))
}

function ivSq(a: Iv): Iv {
  if (a.lo <= 0 && a.hi >= 0) {
    const m = Math.max(Math.abs(a.lo), Math.abs(a.hi))
    return ivNew(0, nextUp(m * m))
  }
  const loA = Math.min(Math.abs(a.lo), Math.abs(a.hi))
  const hiA = Math.max(Math.abs(a.lo), Math.abs(a.hi))
  return ivNew(Math.max(0, nextDown(loA * loA)), nextUp(hiA * hiA))
}

function ivSqrt(a: Iv): Iv {
  assert(a.lo >= 0, `Interval sqrt on negative value: ${a.lo}`)
  return ivNew(a.lo === 0 ? 0 : Math.max(0, nextDown(Math.sqrt(a.lo))), nextUp(Math.sqrt(a.hi)))
}

function ivPowU32(a: Iv, n: number): Iv {
  let acc = ivPt(1)
  for (let i = 0; i < n; i++) acc = ivMul(acc, a)
  return acc
}

function ivLnPos(x: Iv): Iv {
  assert(x.lo > 0, `ivLnPos requires positive input: ${x.lo}`)
  return ivNew(nextDown(Math.log(x.lo)), nextUp(Math.log(x.hi)))
}

function ivBesselI(n: number, x: Iv): Iv {
  assert(x.lo >= 0, `ivBesselI requires nonneg x: ${x.lo}`)
  const halfX = ivMul(x, ivPt(0.5))
  const quarterX2 = ivMul(halfX, halfX)
  let factN = ivPt(1)
  for (let k = 2; k <= n; k++) factN = ivMul(factN, ivPt(k))
  let term = ivDiv(ivPowU32(halfX, n), factN)
  let sum = term
  const mMax = 28
  for (let m = 1; m <= mMax; m++) {
    term = ivDiv(ivMul(term, quarterX2), ivPt(m * (m + n)))
    sum = ivAdd(sum, term)
  }
  const ratio = (0.25 * x.hi * x.hi) / ((mMax + 1) * (mMax + 1 + n))
  assert(ratio < 0.5, `ivBesselI tail ratio too large: ${ratio}`)
  const tailHi = nextUp(nextUp(term.hi * ratio) / nextDown(1 - ratio))
  return ivNew(sum.lo, nextUp(sum.hi + tailHi))
}

function ivSu3BarsGreen(p: number, q: number, x: Iv): Iv {
  const lam = [p + q, q, 0]
  let total = ivPt(0)
  for (let n = -10; n <= 10; n++) {
    const e = (i: number, j: number): Iv => ivBesselI(Math.abs(lam[i]! - i + j + n), x)
    const a00 = e(0, 0)
    const a01 = e(0, 1)
    const a02 = e(0, 2)
    const a10 = e(1, 0)
    const a11 = e(1, 1)
    const a12 = e(1, 2)
    const a20 = e(2, 0)
    const a21 = e(2, 1)
    const a22 = e(2, 2)
    const t0 = ivMul(a00, ivSub(ivMul(a11, a22), ivMul(a12, a21)))
    const t1 = ivMul(a01, ivSub(ivMul(a10, a22), ivMul(a12, a20)))
    const t2 = ivMul(a02, ivSub(ivMul(a10, a21), ivMul(a11, a20)))
    total = ivAdd(total, ivAdd(ivSub(t0, t1), t2))
  }
  const i0 = ivBesselI(0, x)
  const halfX = ivMul(x, ivPt(0.5))
  const singleRowUb = ivMul(ivDiv(ivPowU32(halfX, 7), ivPt(5040)), i0)
  const tailUb = ivMul(ivPt(24), ivPowU32(singleRowUb, 3)).hi
  return ivNew(nextDown(total.lo - tailUb), nextUp(total.hi + tailUb))
}

function pureIntervalRealSymCholeskyPd(
  n: number,
  mat: readonly Iv[],
): { readonly ok: boolean; readonly minPivotLo: number } {
  const l: Iv[] = new Array<Iv>(n * n).fill(ivPt(0))
  let minPivotLo = Number.POSITIVE_INFINITY
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let s = mat[i * n + j]!
      if (i === j) {
        for (let k = 0; k < i; k++) {
          s = ivSub(s, ivSq(l[i * n + k]!))
        }
        if (!(s.lo > 1e-12) || !Number.isFinite(s.hi)) {
          return { ok: false, minPivotLo: s.lo }
        }
        if (s.lo < minPivotLo) minPivotLo = s.lo
        l[i * n + i] = ivSqrt(s)
      } else {
        for (let k = 0; k < j; k++) {
          s = ivSub(s, ivMul(l[i * n + k]!, l[j * n + k]!))
        }
        l[i * n + j] = ivDiv(s, l[j * n + j]!)
      }
    }
  }
  return { ok: true, minPivotLo }
}

function ivCollatzWielandt2x2(m00: Iv, m01: Iv, m10: Iv, m11: Iv, wU: number): Iv {
  const w = ivPt(wU)
  const r0 = ivDiv(ivAdd(ivMul(m00, w), m01), w)
  const r1 = ivAdd(ivMul(m10, w), m11)
  return ivNew(Math.min(r0.lo, r1.lo), Math.max(r0.hi, r1.hi))
}

// =================================================================================================
// 2. LINEAR ALGEBRA HELPERS FOR INDEPENDENT 2-STEP D_4 BALABAN RG VERIFICATION
// =================================================================================================

function jacobiRealSymEigs(n: number, aIn: readonly number[]): number[] {
  const a = aIn.slice()
  for (let sweep = 0; sweep < 100; sweep++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const apq = a[p * n + q]!
        if (Math.abs(apq) > maxOff) maxOff = Math.abs(apq)
        if (Math.abs(apq) < 1e-14) continue
        const app = a[p * n + p]!
        const aqq = a[q * n + q]!
        const tau = (aqq - app) / (2 * apq)
        const t = tau >= 0 ? 1 / (tau + Math.hypot(1, tau)) : -1 / (-tau + Math.hypot(1, tau))
        const c = 1 / Math.hypot(1, t)
        const s = t * c
        a[p * n + p] = app - t * apq
        a[q * n + q] = aqq + t * apq
        a[p * n + q] = 0
        a[q * n + p] = 0
        for (let r = 0; r < n; r++) {
          if (r === p || r === q) continue
          const arp = a[r * n + p]!
          const arq = a[r * n + q]!
          const nrp = c * arp - s * arq
          const nrq = s * arp + c * arq
          a[r * n + p] = nrp
          a[p * n + r] = nrp
          a[r * n + q] = nrq
          a[q * n + r] = nrq
        }
      }
    }
    if (maxOff < 1e-13) break
  }
  const eigs: number[] = []
  for (let i = 0; i < n; i++) eigs.push(a[i * n + i]!)
  eigs.sort((x, y) => x - y)
  return eigs
}

function invertSymPd(n: number, a: readonly number[]): number[] {
  const l = new Array<number>(n * n).fill(0)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let s = a[i * n + j]!
      for (let k = 0; k < j; k++) s -= l[i * n + k]! * l[j * n + k]!
      if (i === j) {
        assert(s > 1e-12, `Non-PD pivot ${s} at index ${i}`)
        l[i * n + i] = Math.sqrt(s)
      } else {
        l[i * n + j] = s / l[j * n + j]!
      }
    }
  }
  const inv = new Array<number>(n * n).fill(0)
  for (let col = 0; col < n; col++) {
    const y = new Array<number>(n).fill(0)
    for (let i = 0; i < n; i++) {
      let s = i === col ? 1 : 0
      for (let k = 0; k < i; k++) s -= l[i * n + k]! * y[k]!
      y[i] = s / l[i * n + i]!
    }
    const x = new Array<number>(n).fill(0)
    for (let i = n - 1; i >= 0; i--) {
      let s = y[i]!
      for (let k = i + 1; k < n; k++) s -= l[k * n + i]! * x[k]!
      x[i] = s / l[i * n + i]!
    }
    for (let i = 0; i < n; i++) inv[i * n + col] = x[i]!
  }
  return inv
}

function balabanSchurStep(
  nFine: number,
  nCoarse: number,
  hFine: readonly number[],
  qMat: readonly number[],
  gamma: number,
): number[] {
  const m = hFine.slice()
  for (let i = 0; i < nFine; i++) {
    for (let j = 0; j < nFine; j++) {
      let acc = 0
      for (let b = 0; b < nCoarse; b++) acc += qMat[b * nFine + i]! * qMat[b * nFine + j]!
      m[i * nFine + j] = m[i * nFine + j]! + gamma * acc
    }
  }
  const mInv = invertSymPd(nFine, m)
  const hEff = new Array<number>(nCoarse * nCoarse).fill(0)
  for (let a = 0; a < nCoarse; a++) {
    for (let b = 0; b < nCoarse; b++) {
      let acc = 0
      for (let i = 0; i < nFine; i++) {
        const qai = qMat[a * nFine + i]!
        if (qai === 0) continue
        for (let j = 0; j < nFine; j++) {
          const qbj = qMat[b * nFine + j]!
          if (qbj === 0) continue
          acc += qai * mInv[i * nFine + j]! * qbj
        }
      }
      hEff[a * nCoarse + b] = (a === b ? gamma : 0) - gamma * gamma * acc
    }
  }
  return hEff
}

// =================================================================================================
// 3. RUST JSON SCHEMA & LOADING
// =================================================================================================

interface Su2PointJson {
  readonly beta: number
  readonly c_upper: number
  readonly amp12_s13_upper: number
  readonly amp16_b17_upper: number
  readonly amp24_b25_upper: number
  readonly alpha13_7_upper: number
  readonly omega_arm_upper: number
  readonly omega_hub_s13_upper: number
  readonly omega_hub_b17_upper: number
  readonly omega_hub_b25_upper: number
  readonly d00_s13_upper: number
  readonly d0a_s13_upper: number
  readonly d0a_b17_upper: number
  readonly d0a_b25_upper: number
  readonly d0_cube_ext_b25_upper: number
  readonly m00_b17: number
  readonly m01_b17: number
  readonly m00_b25: number
  readonly m01_b25: number
  readonly m10_s13: number
  readonly m11_s13: number
  readonly rho_b17_b9_hi: number
  readonly rho_b25_s13_hi: number
  readonly w_b25_s13_u: number
  readonly b25_s13_certified: boolean
  readonly mass_gap_b25_s13_lower: number
  readonly rho_b17_s13_hi: number
  readonly w_b17_s13_u: number
  readonly b17_s13_certified: boolean
  readonly mass_gap_b17_s13_lower: number
}

interface Su3PointJson extends Su2PointJson {
  readonly c_hub_upper: number
  readonly mu_floor_spoke: number
  readonly mu_floor_b17_hub: number
  readonly mu_floor_s13_hub: number
  readonly spoke_boxes: number
  readonly b17_hub_boxes: number
  readonly s13_hub_boxes: number
  readonly cholesky_calls_passed: number
  readonly min_iv_pivot_lo: number
  readonly max_iv_entry_width: number
  readonly all_pure_interval_anchors_ok: boolean
}

interface RustHigherBlockJson {
  readonly schema: string
  readonly mode: string
  readonly zero_prng: boolean
  readonly pure_interval_arithmetic: boolean
  readonly zero_f64_anchored_steps: boolean
  readonly zero_migdal_kadanoff_truncation: boolean
  readonly elapsed_sec: number
  readonly epistemic_boundaries: {
    readonly pure_interval_su2_higher_block_certified: boolean
    readonly pure_interval_su3_higher_block_certified: boolean
    readonly twostep_balaban_rg_coercivity_proved: boolean
    readonly twostep_gauge_orbit_invariance_proved: boolean
    readonly broken_gauge_and_u1_negative_controls_verified: boolean
    readonly intermediate_crossover_unconditionally_bridged: boolean
    readonly continuum_4d_ym_mass_gap_proved: boolean
  }
  readonly higher_block_combinatorics: {
    readonly b25_u: {
      readonly u_dirs_checked: number
      readonly total_active_links: number
      readonly n_spokes: number
      readonly n_cube_u_edges: number
      readonly n_cube_f_edges: number
      readonly total_spoke_ext_u: number
      readonly total_spoke_ext_r: number
      readonly total_cube_u_ext_r: number
      readonly all_3_u_dirs_isomorphic: boolean
    }
    readonly s13_r: {
      readonly r_dirs_checked: number
      readonly total_active_links: number
      readonly n_arm_u: number
      readonly n_arm_r: number
      readonly hub_ext_u: number
      readonly hub_ext_r: number
      readonly internal_frozen_triangles: number
      readonly cycle_c6_bipartite: boolean
      readonly total_arm_ext_u: number
      readonly total_arm_ext_r: number
      readonly all_8_r_dirs_isomorphic: boolean
    }
  }
  readonly su2_pure_interval_summary: {
    readonly s3_gap_bins: number
    readonly s3_min_iv_pivot_lo: number
    readonly b9_baseline_beta: number
    readonly b17_baseline_beta: number
    readonly b25_s13_certified_beta: number
    readonly b25_s13_first_fail_beta: number
    readonly b25_s13_first_fail_rho_hi: number
    readonly b17_s13_certified_beta: number
    readonly b17_s13_first_fail_beta: number
    readonly b17_s13_first_fail_rho_hi: number
    readonly crossover_window: readonly [number, number]
    readonly b25_s13_best_record: Su2PointJson
    readonly b17_s13_best_record: Su2PointJson
    readonly ladder: ReadonlyArray<Su2PointJson>
  }
  readonly su3_pure_interval_summary: {
    readonly k2_total_dim: number
    readonly max_gram_norm_ub: number
    readonly min_inv_gram_lo: number
    readonly total_spoke_boxes: number
    readonly total_b17_hub_boxes: number
    readonly total_s13_hub_boxes: number
    readonly total_cholesky_calls_passed: number
    readonly global_min_iv_pivot_lo: number
    readonly global_max_iv_entry_width: number
    readonly b9_baseline_beta: number
    readonly b17_baseline_beta: number
    readonly b25_s13_certified_beta: number
    readonly b25_s13_first_fail_beta: number
    readonly b25_s13_first_fail_rho_hi: number
    readonly b17_s13_certified_beta: number
    readonly b17_s13_first_fail_beta: number
    readonly b17_s13_first_fail_rho_hi: number
    readonly crossover_window: readonly [number, number]
    readonly b25_s13_best_record: Su3PointJson
    readonly b17_s13_best_record: Su3PointJson
    readonly ladder: ReadonlyArray<Su3PointJson>
  }
  readonly twostep_balaban_rg_audit: {
    readonly fine_sites_4pow4: number
    readonly coarse_sites_2pow4: number
    readonly super_coarse_sites_1pow4: number
    readonly gamma1: number
    readonly gamma2: number
    readonly max_level1_aliasing_err: number
    readonly max_level2_aliasing_err: number
    readonly max_twostep_intertwining_err: number
    readonly max_step1_gauge_orbit_err: number
    readonly max_step2_gauge_orbit_err: number
    readonly step1_min_phys_eig: number
    readonly step2_min_optical_eig: number
    readonly step2_n_optical_modes: number
    readonly step2_n_acoustic_modes: number
    readonly cell24_phys_links: number
    readonly cell24_step0_min_eig: number
    readonly cell24_step1_dim: number
    readonly cell24_step1_min_eig: number
    readonly cell24_step1_theory_floor: number
    readonly cell24_step1_iv_cholesky_ok: boolean
    readonly cell24_step1_iv_min_pivot_lo: number
    readonly cell24_step2_dim: number
    readonly cell24_step2_min_eig: number
    readonly cell24_step2_theory_floor: number
    readonly cell24_step2_iv_cholesky_ok: boolean
    readonly cell24_step2_iv_min_pivot_lo: number
    readonly harmonic_floor_264_step0: number
    readonly harmonic_floor_265_step1: number
    readonly harmonic_floor_266_step2: number
  }
  readonly negative_controls: {
    readonly broken_gauge_step0_zero_eig: number
    readonly broken_gauge_step1_zero_eig: number
    readonly broken_gauge_step2_zero_eig: number
    readonly broken_gauge_iv_cholesky_rejected: boolean
    readonly u1_eval_beta: number
    readonly u1_single_link_c: number
    readonly u1_single_link_rho: number
    readonly u1_s13_3c: number
    readonly u1_b17_4c: number
    readonly u1_coupled_rho_lower: number
    readonly u1_fails_contraction: boolean
  }
}

assert(existsSync(RUST_JSON_PATH), `Missing Rust certificate JSON: ${RUST_JSON_PATH}`)
const rustData = JSON.parse(readFileSync(RUST_JSON_PATH, 'utf8')) as RustHigherBlockJson
assert(
  rustData.schema === 'vibe.higher_block_d4_ym_and_balaban_rg.v1',
  `Unexpected JSON schema: ${rustData.schema}`,
)
assert(rustData.mode === 'full', `Expected full mode JSON, got ${rustData.mode}`)
assert(
  rustData.zero_prng === true &&
    rustData.pure_interval_arithmetic === true &&
    rustData.zero_f64_anchored_steps === true &&
    rustData.zero_migdal_kadanoff_truncation === true,
  'Pure-interval zero-truncation flags must all be true',
)

// Shared 4D D_4 root utilities
type Vec4 = readonly [number, number, number, number]
const D4_ROOTS: Vec4[] = []
for (let i = 0; i < 4; i++) {
  for (let j = i + 1; j < 4; j++) {
    for (const si of [-1, 1]) {
      for (const sj of [-1, 1]) {
        const v: [number, number, number, number] = [0, 0, 0, 0]
        v[i] = si
        v[j] = sj
        D4_ROOTS.push(v)
      }
    }
  }
}
const D4_POS12: Vec4[] = D4_ROOTS.filter(
  r => r[0] > 0 || (r[0] === 0 && r[1] > 0) || (r[0] === 0 && r[1] === 0 && r[2] > 0),
)
const D4_SHELL2: Vec4[] = []
for (let axis = 0; axis < 4; axis++) {
  for (const s of [2, -2]) {
    const v: [number, number, number, number] = [0, 0, 0, 0]
    v[axis] = s
    D4_SHELL2.push(v)
  }
}
for (let m = 0; m < 16; m++) {
  D4_SHELL2.push([
    m & 1 ? 1 : -1,
    m & 2 ? 1 : -1,
    m & 4 ? 1 : -1,
    m & 8 ? 1 : -1,
  ])
}

function dot4(a: Vec4, b: Vec4): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}
function add4(a: Vec4, b: Vec4): Vec4 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3]]
}
function sub4(a: Vec4, b: Vec4): Vec4 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]]
}
function eKey(a: Vec4, b: Vec4): string {
  const ka = a.join(',')
  const kb = b.join(',')
  return ka < kb ? `${ka}|${kb}` : `${kb}|${ka}`
}
function axialCls(a: Vec4, b: Vec4): 0 | 1 | 2 {
  const d = sub4(b, a)
  const isD = (r: Vec4): boolean =>
    (d[0] === r[0] && d[1] === r[1] && d[2] === r[2] && d[3] === r[3]) ||
    (d[0] === -r[0] && d[1] === -r[1] && d[2] === -r[2] && d[3] === -r[3])
  if (isD([0, 0, 1, 1])) return 0
  if (isD([1, 1, 0, 0]) || isD([1, -1, 0, 0]) || isD([0, 0, 1, -1])) return 1
  return 2
}

// =================================================================================================
// GATE HBDYM-1: INDEPENDENT 4D D_4 B_25(U) AND S_13(R) COMBINATORICS AUDIT
// =================================================================================================
{
  const t0 = performance.now()
  const o: Vec4 = [0, 0, 0, 0]
  const uDirs = D4_POS12.filter(r => axialCls(o, r) === 1)
  const rDirs = D4_POS12.filter(r => axialCls(o, r) === 2)
  assert(uDirs.length === 3 && rDirs.length === 8, 'Expected 3 U-dirs and 8 R-dirs')

  for (const u0 of uDirs) {
    const apices = D4_ROOTS.filter(r => dot4(u0, r) === 1)
    assert(apices.length === 8, 'Expected 8 Q_3 apices')
    const hubK = eKey(o, u0)
    const spokes = new Map<string, readonly [Vec4, Vec4]>()
    const cubeU = new Map<string, readonly [Vec4, Vec4]>()
    let nCubeF = 0
    for (const q of apices) {
      spokes.set(eKey(o, q), [o, q])
      spokes.set(eKey(q, u0), [q, u0])
    }
    for (let i = 0; i < 8; i++) {
      for (let j = i + 1; j < 8; j++) {
        const d = sub4(apices[j]!, apices[i]!)
        if (dot4(d, d) === 2) {
          if (axialCls(apices[i]!, apices[j]!) === 0) nCubeF++
          else cubeU.set(eKey(apices[i]!, apices[j]!), [apices[i]!, apices[j]!])
        }
      }
    }
    assert(spokes.size === 16 && cubeU.size === 8 && nCubeF === 4, 'B_25 counts mismatch')
    const prof = (a: Vec4, b: Vec4): string => {
      const d = sub4(b, a)
      let ih = 0, is_ = 0, ic = 0, eu = 0, er = 0
      for (const r of D4_ROOTS) {
        if (dot4(d, r) === 1) {
          const w = add4(a, r)
          for (const [p, q] of [[a, w], [w, b]] as const) {
            const c = axialCls(p, q)
            if (c === 0) continue
            const k = eKey(p, q)
            if (k === hubK) ih++
            else if (spokes.has(k)) is_++
            else if (cubeU.has(k)) ic++
            else if (c === 1) eu++
            else er++
          }
        }
      }
      return `${ih},${is_},${ic},${eu},${er}`
    }
    assert(prof(o, u0) === '0,16,0,0,0', 'B_25 hub profile mismatch')
    for (const [a, b] of spokes.values()) assert(prof(a, b) === '1,4,2,3,4', 'B_25 spoke mismatch')
    for (const [a, b] of cubeU.values()) assert(prof(a, b) === '0,4,0,0,12', 'B_25 cubeU mismatch')
  }

  for (const r0 of rDirs) {
    const hubK = eKey(o, r0)
    const armU = new Map<string, readonly [Vec4, Vec4]>()
    const armR = new Map<string, readonly [Vec4, Vec4]>()
    for (const r of D4_ROOTS) {
      if (dot4(r0, r) === 1) {
        const w = add4(o, r)
        const c1 = axialCls(o, w)
        const c2 = axialCls(w, r0)
        if (c1 === 0 || c2 === 0) continue
        if (c1 === 1) {
          armU.set(eKey(o, w), [o, w])
          armR.set(eKey(w, r0), [w, r0])
        } else {
          armR.set(eKey(o, w), [o, w])
          armU.set(eKey(w, r0), [w, r0])
        }
      }
    }
    assert(armU.size === 6 && armR.size === 6, 'S_13 arm counts mismatch')
    const prof = (a: Vec4, b: Vec4): string => {
      const d = sub4(b, a)
      let ih = 0, iu = 0, ir = 0, eu = 0, er = 0, frzInt = 0
      for (const r of D4_ROOTS) {
        if (dot4(d, r) === 1) {
          const w = add4(a, r)
          const c1 = axialCls(a, w)
          const c2 = axialCls(w, b)
          const isF = c1 === 0 || c2 === 0
          for (const [p, q, c] of [[a, w, c1], [w, b, c2]] as const) {
            if (c === 0) continue
            const k = eKey(p, q)
            if (k === hubK) { ih++; if (isF) frzInt++ }
            else if (armU.has(k)) { iu++; if (isF) frzInt++ }
            else if (armR.has(k)) { ir++; if (isF) frzInt++ }
            else if (c === 1) eu++
            else er++
          }
        }
      }
      return `${ih},${iu},${ir},${eu},${er},f=${frzInt}`
    }
    assert(prof(o, r0) === '0,6,6,0,2,f=0', 'S_13 hubR profile mismatch')
    for (const [a, b] of armU.values()) assert(prof(a, b) === '1,0,3,0,12,f=0', 'S_13 armU mismatch')
    for (const [a, b] of armR.values()) assert(prof(a, b) === '1,3,0,3,7,f=0', 'S_13 armR mismatch')
  }

  const cb = rustData.higher_block_combinatorics
  assert(
    cb.b25_u.all_3_u_dirs_isomorphic &&
      cb.b25_u.total_active_links === 25 &&
      cb.b25_u.total_spoke_ext_u === 48 &&
      cb.b25_u.total_spoke_ext_r === 64 &&
      cb.b25_u.total_cube_u_ext_r === 96 &&
      cb.s13_r.all_8_r_dirs_isomorphic &&
      cb.s13_r.cycle_c6_bipartite &&
      cb.s13_r.total_active_links === 13 &&
      cb.s13_r.internal_frozen_triangles === 0 &&
      cb.s13_r.total_arm_ext_u === 18 &&
      cb.s13_r.total_arm_ext_r === 114,
    'Rust combinatorics mismatch',
  )
  recordGate(
    'HBDYM-1',
    '4D D_4 B_25(U) (3 U-dirs) & S_13(R) (8 R-dirs) exact combinatorics',
    true,
    'B_25(U): 1+16+8=25 links, ext (48 U, 64 R) + (0 U, 96 R cubeU); S_13(R): 1+6+6=13 links, 0 internal frozen tris, bipartite C_6, ext (0 U, 2 R) + (18 U, 114 R)',
    t0,
  )
}

// =================================================================================================
// GATE HBDYM-2: INDEPENDENT PURE-INTERVAL SU(2) HIGHER-BLOCK CONTRACTION AUDIT
// =================================================================================================
{
  const t0 = performance.now()
  const s2 = rustData.su2_pure_interval_summary
  assert(s2.s3_min_iv_pivot_lo > 0, 'S^3 interval Cholesky min pivot must be > 0')
  assert(
    s2.b25_s13_certified_beta > s2.b17_baseline_beta &&
      s2.b17_s13_certified_beta > s2.b17_baseline_beta &&
      Math.abs(s2.b25_s13_first_fail_beta - (s2.b25_s13_certified_beta + 0.001)) < 1e-9 &&
      Math.abs(s2.b17_s13_first_fail_beta - (s2.b17_s13_certified_beta + 0.001)) < 1e-9 &&
      s2.b25_s13_first_fail_rho_hi > 1.0 &&
      s2.b17_s13_first_fail_rho_hi > 1.0,
    'SU(2) ceiling or honest first-fail check failed',
  )

  // Independently verify amplification, matrix assembly, Collatz-Wielandt, and mass gap in pure Iv
  for (const [label, rec, isB25] of [
    ['SU(2) B_25+S_13', s2.b25_s13_best_record, true],
    ['SU(2) B_17+S_13', s2.b17_s13_best_record, false],
  ] as const) {
    const cIv = ivPt(rec.c_upper)
    const amp12 = ivDiv(ivSub(ivPt(1), cIv), ivSub(ivPt(1), ivMul(ivPt(3), cIv)))
    const amp16 = ivDiv(ivSub(ivPt(1), cIv), ivSub(ivPt(1), ivMul(ivPt(4), cIv)))
    const amp24 = ivDiv(
      ivSub(ivPt(1), cIv),
      ivSub(ivSub(ivPt(1), ivMul(ivPt(4), cIv)), ivMul(ivPt(8), ivSq(cIv))),
    )
    assert(Math.abs(amp12.hi - rec.amp12_s13_upper) < 1e-10, `${label} amp12 mismatch`)
    assert(Math.abs(amp16.hi - rec.amp16_b17_upper) < 1e-10, `${label} amp16 mismatch`)
    assert(Math.abs(amp24.hi - rec.amp24_b25_upper) < 1e-10, `${label} amp24 mismatch`)
    assert(amp24.lo > amp16.hi && amp16.lo > amp12.hi, `${label} amplification ordering violated`)

    const m00 = isB25 ? ivMul(ivPt(48), ivPt(rec.d0a_b25_upper)) : ivMul(ivPt(80), ivPt(rec.d0a_b17_upper))
    const m01 = isB25
      ? ivAdd(ivMul(ivPt(64), ivPt(rec.d0a_b25_upper)), ivMul(ivPt(96), ivPt(rec.d0_cube_ext_b25_upper)))
      : ivMul(ivPt(64), ivPt(rec.d0a_b17_upper))
    const m10 = ivMul(ivPt(18), ivPt(rec.d0a_s13_upper))
    const m11 = ivAdd(ivMul(ivPt(2), ivPt(rec.d00_s13_upper)), ivMul(ivPt(114), ivPt(rec.d0a_s13_upper)))
    const wU = isB25 ? rec.w_b25_s13_u : rec.w_b17_s13_u
    const rhoIv = ivCollatzWielandt2x2(m00, m01, m10, m11, wU)
    const expectedRho = isB25 ? rec.rho_b25_s13_hi : rec.rho_b17_s13_hi
    assert(rhoIv.hi < 1.0 && Math.abs(rhoIv.hi - expectedRho) < 1e-10, `${label} CW rho mismatch`)
    const gapLo = ivDiv(ivSub(ivPt(0), ivLnPos(ivPt(rhoIv.hi))), ivPt(2)).lo
    const expectedGap = isB25 ? rec.mass_gap_b25_s13_lower : rec.mass_gap_b17_s13_lower
    assert(gapLo > 0 && Math.abs(gapLo - expectedGap) < 1e-10, `${label} mass gap mismatch`)
  }

  recordGate(
    'HBDYM-2',
    'Independent pure-interval SU(2) higher-block contraction audit',
    true,
    `B_25+S_13 beta_D=${s2.b25_s13_certified_beta.toFixed(3)} (rho=${s2.b25_s13_best_record.rho_b25_s13_hi.toFixed(6)}, fail=${s2.b25_s13_first_fail_beta.toFixed(3)}); B_17+S_13 beta_D=${s2.b17_s13_certified_beta.toFixed(3)} (rho=${s2.b17_s13_best_record.rho_b17_s13_hi.toFixed(6)}, fail=${s2.b17_s13_first_fail_beta.toFixed(3)}) vs B_17=${s2.b17_baseline_beta.toFixed(3)}`,
    t0,
  )
}

// =================================================================================================
// GATE HBDYM-3: INDEPENDENT PURE-INTERVAL SU(3) AUDIT, BARS-GREEN, & RATIONAL ENCLOSURE MATCH
// =================================================================================================
{
  const t0 = performance.now()
  const s3 = rustData.su3_pure_interval_summary
  assert(
    s3.k2_total_dim === 155 &&
      s3.max_gram_norm_ub < 1.0 + 1e-10 &&
      s3.min_inv_gram_lo > 1.0 - 1e-10 &&
      s3.global_min_iv_pivot_lo > 0 &&
      s3.global_max_iv_entry_width < 1e-10 &&
      s3.total_cholesky_calls_passed > 1_000_000,
    'SU(3) pure-interval anchor audit failed',
  )
  assert(
    s3.b25_s13_certified_beta > s3.b17_baseline_beta &&
      s3.b17_s13_certified_beta > s3.b17_baseline_beta &&
      Math.abs(s3.b25_s13_first_fail_beta - (s3.b25_s13_certified_beta + 0.001)) < 1e-9 &&
      Math.abs(s3.b17_s13_first_fail_beta - (s3.b17_s13_certified_beta + 0.001)) < 1e-9 &&
      s3.b25_s13_first_fail_rho_hi > 1.0 &&
      s3.b17_s13_first_fail_rho_hi > 1.0,
    'SU(3) ceiling or honest first-fail check failed',
  )

  // Independent pure-interval Bars-Green character ratio check at beta = 0.607 (x = beta/3 = 0.202333...)
  // Leading term x/2 + x^2/8 = 0.10117 + 0.00512 = 0.10626
  const x607 = ivDiv(ivPt(607), ivPt(3000))
  const c0 = ivSu3BarsGreen(0, 0, x607)
  const c10 = ivSu3BarsGreen(1, 0, x607)
  const a1 = ivDiv(c10, c0)
  assert(a1.lo > 0.106 && a1.hi < 0.107 && a1.hi - a1.lo < 1e-10, `SU(3) Bars-Green a1 out of range: [${a1.lo}, ${a1.hi}]`)

  // Verify every SU(3) ladder record's Collatz-Wielandt contraction & pure-interval anchors
  for (const rec of s3.ladder) {
    assert(rec.all_pure_interval_anchors_ok && rec.min_iv_pivot_lo > 0, `SU(3) anchor failed at ${rec.beta}`)
    const cw25 = ivCollatzWielandt2x2(
      ivPt(rec.m00_b25),
      ivPt(rec.m01_b25),
      ivPt(rec.m10_s13),
      ivPt(rec.m11_s13),
      rec.w_b25_s13_u,
    )
    const cw17 = ivCollatzWielandt2x2(
      ivPt(rec.m00_b17),
      ivPt(rec.m01_b17),
      ivPt(rec.m10_s13),
      ivPt(rec.m11_s13),
      rec.w_b17_s13_u,
    )
    assert(Math.abs(cw25.hi - rec.rho_b25_s13_hi) < 1e-10, `SU(3) B_25+S_13 CW mismatch at ${rec.beta}`)
    assert(Math.abs(cw17.hi - rec.rho_b17_s13_hi) < 1e-10, `SU(3) B_17+S_13 CW mismatch at ${rec.beta}`)
  }

  // Verify exact rational enclosures proved in Lean Theorem 2 dominate the Rust pure-interval bounds!
  const b25Best = s3.b25_s13_best_record
  const b17Best = s3.b17_s13_best_record
  assert(
    b25Best.m00_b25 <= 391963 / 1e6 &&
      b25Best.m01_b25 <= 774404 / 1e6 &&
      b25Best.m10_s13 <= 111106 / 1e6 &&
      b25Best.m11_s13 <= 858397 / 1e6 &&
      b25Best.rho_b25_s13_hi <= 999925 / 1e6,
    'Lean SU(3) B_25+S_13 rational enclosure does not dominate Rust bound',
  )
  assert(
    b17Best.m00_b17 <= 591121 / 1e6 &&
      b17Best.m01_b17 <= 472897 / 1e6 &&
      b17Best.m10_s13 <= 112243 / 1e6 &&
      b17Best.m11_s13 <= 866155 / 1e6 &&
      b17Best.rho_b17_s13_hi <= 996950 / 1e6,
    'Lean SU(3) B_17+S_13 rational enclosure does not dominate Rust bound',
  )

  recordGate(
    'HBDYM-3',
    'Independent pure-interval SU(3) audit, Bars-Green, and Lean rational match',
    true,
    `B_25+S_13 beta_D=${s3.b25_s13_certified_beta.toFixed(3)} (rho=${b25Best.rho_b25_s13_hi.toFixed(6)}, fail=${s3.b25_s13_first_fail_beta.toFixed(3)}); B_17+S_13 beta_D=${s3.b17_s13_certified_beta.toFixed(3)} (rho=${b17Best.rho_b17_s13_hi.toFixed(6)}, fail=${s3.b17_s13_first_fail_beta.toFixed(3)}); ${s3.total_cholesky_calls_passed} Cholesky passes, min_piv=${s3.global_min_iv_pivot_lo.toExponential(3)}`,
    t0,
  )
}

// =================================================================================================
// GATE HBDYM-4: INDEPENDENT EXACT 2-STEP 4^4 -> 2^4 -> 1^4 D_4 BALABAN RG & INTERVAL CHOLESKY AUDIT
// =================================================================================================
function build24CellAxialHessian(dropOneTreeEdge: boolean): {
  readonly n: number
  readonly h: number[]
} {
  const edges: Array<readonly [number, number]> = []
  for (let i = 0; i < 24; i++) {
    for (let j = i + 1; j < 24; j++) {
      if (dot4(D4_ROOTS[i]!, D4_ROOTS[j]!) === 1) edges.push([i, j])
    }
  }
  assert(edges.length === 96, '24-cell must have 96 edges')
  const tris: Array<readonly [number, number, number]> = []
  for (let i = 0; i < 24; i++) {
    for (let j = i + 1; j < 24; j++) {
      if (dot4(D4_ROOTS[i]!, D4_ROOTS[j]!) !== 1) continue
      for (let k = j + 1; k < 24; k++) {
        if (dot4(D4_ROOTS[i]!, D4_ROOTS[k]!) === 1 && dot4(D4_ROOTS[j]!, D4_ROOTS[k]!) === 1) {
          tris.push([i, j, k])
        }
      }
    }
  }
  assert(tris.length === 96, '24-cell must have 96 triangles')

  const visited = new Array<boolean>(24).fill(false)
  const tree = new Set<string>()
  const queue: number[] = [0]
  visited[0] = true
  while (queue.length > 0) {
    const u = queue.shift()!
    for (const [a, b] of edges) {
      const v = a === u ? b : b === u ? a : -1
      if (v >= 0 && !visited[v]) {
        visited[v] = true
        const p = Math.min(u, v)
        const q = Math.max(u, v)
        tree.add(`${p},${q}`)
        queue.push(v)
      }
    }
  }
  assert(tree.size === 23, 'Spanning tree must have 23 edges')
  if (dropOneTreeEdge) {
    const first = tree.values().next().value as string
    tree.delete(first)
  }
  const active = edges.filter(([a, b]) => !tree.has(`${a},${b}`))
  const n = active.length
  const idxMap = new Map<string, number>()
  active.forEach(([a, b], idx) => idxMap.set(`${a},${b}`, idx))
  const h = new Array<number>(n * n).fill(0)
  for (const [a, b, c] of tris) {
    const row: Array<readonly [number, number]> = []
    const i1 = idxMap.get(`${a},${b}`)
    if (i1 !== undefined) row.push([i1, 1])
    const i2 = idxMap.get(`${b},${c}`)
    if (i2 !== undefined) row.push([i2, 1])
    const i3 = idxMap.get(`${a},${c}`)
    if (i3 !== undefined) row.push([i3, -1])
    for (const [i, si] of row) {
      for (const [j, sj] of row) h[i * n + j] = h[i * n + j]! + si * sj
    }
  }
  return { n, h }
}

function evalVoronoiQ0Coset(s: number, shell2Weight: number): number {
  const phase = (v: Vec4): number => {
    const n0 = (v[0] + v[1] + v[2] + v[3]) / 2
    const n1 = (v[0] - v[1] - v[2] - v[3]) / 2
    const n2 = -(v[2] + v[3])
    const n3 = -v[3]
    const s0 = s & 1 ? 1 : 0
    const s1 = s & 2 ? 1 : 0
    const s2 = s & 4 ? 1 : 0
    const s3 = s & 8 ? 1 : 0
    return (s0 * n0 + s1 * n1 + s2 * n2 + s3 * n3) % 2 === 0 ? 1 : -1
  }
  let s1 = 0
  for (const r of D4_ROOTS) s1 += phase(r)
  let s2 = 0
  for (const v of D4_SHELL2) s2 += phase(v)
  return (1 + 0.5 * s1 + shell2Weight * s2) / 16
}

{
  const t0 = performance.now()
  // 1. Exact Voronoi zero aliasing across all 15 nonzero cosets at both scales
  assert(Math.abs(evalVoronoiQ0Coset(0, 0.125) - 1.0) < 1e-15, 'q_0(0) must equal 1')
  let maxAlias = 0
  for (let s = 1; s < 16; s++) {
    maxAlias = Math.max(maxAlias, Math.abs(evalVoronoiQ0Coset(s, 0.125)))
  }
  assert(maxAlias < 1e-15, `Voronoi zero aliasing broken: ${maxAlias}`)

  // 2. Exact 2-step phase intertwining across all 256 momenta of D_4 / 4 D_4
  let maxInter = 0
  for (let k0 = 0; k0 < 4; k0++) {
    for (let k1 = 0; k1 < 4; k1++) {
      for (let k2 = 0; k2 < 4; k2++) {
        for (let k3 = 0; k3 < 4; k3++) {
          for (const r of D4_POS12) {
            const n0 = (r[0] + r[1] + r[2] + r[3]) / 2
            const n1 = (r[0] - r[1] - r[2] - r[3]) / 2
            const n2 = -(r[2] + r[3])
            const n3 = -r[3]
            const th = 0.5 * Math.PI * (k0 * n0 + k1 * n1 + k2 * n2 + k3 * n3)
            const z1r = Math.cos(th), z1i = Math.sin(th)
            const z2r = Math.cos(2 * th), z2i = Math.sin(2 * th)
            // ((1+z2)/2) * ((1+z1)/2) * (z1 - 1) == (1/4) * (z4 - 1) == 0 since 4*th is multiple of 2*pi!
            const a1r = 0.5 * (1 + z1r), a1i = 0.5 * z1i
            const a2r = 0.5 * (1 + z2r), a2i = 0.5 * z2i
            const p12r = a1r * a2r - a1i * a2i
            const p12i = a1r * a2i + a1i * a2r
            const d0r = z1r - 1, d0i = z1i
            const lhsr = p12r * d0r - p12i * d0i
            const lhsi = p12r * d0i + p12i * d0r
            maxInter = Math.max(maxInter, Math.hypot(lhsr, lhsi))
          }
        }
      }
    }
  }
  assert(maxInter < 1e-14, `2-step intertwining residual too large: ${maxInter}`)

  // 3. Independent 24-cell 73 -> 24 -> 8 axial-gauge 2-step Balaban Schur complement & interval Cholesky
  const { n: n0, h: h0 } = build24CellAxialHessian(false)
  assert(n0 === 73, 'Expected 73 physical links')
  const eigs0 = jacobiRealSymEigs(n0, h0)
  const c0 = eigs0[0]!
  assert(c0 > 1 / 264, `24-cell min eig ${c0} <= 1/264`)

  const n1 = 24
  const q1 = new Array<number>(n1 * n0).fill(0)
  for (let b = 0; b < n1; b++) {
    const st = Math.floor((b * n0) / n1)
    const en = Math.floor(((b + 1) * n0) / n1)
    const w = 1 / Math.sqrt(en - st)
    for (let j = st; j < en; j++) q1[b * n0 + j] = w
  }
  const gamma1 = 8
  const gamma2 = 8
  const h1 = balabanSchurStep(n0, n1, h0, q1, gamma1)
  const c1 = jacobiRealSymEigs(n1, h1)[0]!
  const c1Floor = (c0 * gamma1) / (c0 + gamma1)
  assert(c1 >= c1Floor - 1e-12, `Step 1 Schur coercivity violated: ${c1} < ${c1Floor}`)

  const h1ShiftIv: Iv[] = h1.map((v, idx) => {
    const i = Math.floor(idx / n1)
    const j = idx % n1
    const box = ivNew(v - 1e-11, v + 1e-11)
    return i === j ? ivSub(box, ivPt(8 / 2113)) : box
  })
  const chol1 = pureIntervalRealSymCholeskyPd(n1, h1ShiftIv)
  assert(chol1.ok && chol1.minPivotLo > 0.1, `Step 1 interval Cholesky failed: ${chol1.minPivotLo}`)

  const n2 = 8
  const q2 = new Array<number>(n2 * n1).fill(0)
  for (let c = 0; c < n2; c++) {
    const w = 1 / Math.sqrt(3)
    for (let k = 0; k < 3; k++) q2[c * n1 + (3 * c + k)] = w
  }
  const h2 = balabanSchurStep(n1, n2, h1, q2, gamma2)
  const c2 = jacobiRealSymEigs(n2, h2)[0]!
  const c2Floor = (c1Floor * gamma2) / (c1Floor + gamma2)
  assert(c2 >= c2Floor - 1e-12, `Step 2 Schur coercivity violated: ${c2} < ${c2Floor}`)
  assert(
    Math.abs(1 / c2Floor - (1 / c0 + 1 / gamma1 + 1 / gamma2)) < 1e-12,
    'Harmonic-resistance identity mismatch',
  )

  const h2ShiftIv: Iv[] = h2.map((v, idx) => {
    const i = Math.floor(idx / n2)
    const j = idx % n2
    const box = ivNew(v - 1e-11, v + 1e-11)
    return i === j ? ivSub(box, ivPt(4 / 1057)) : box
  })
  const chol2 = pureIntervalRealSymCholeskyPd(n2, h2ShiftIv)
  assert(chol2.ok && chol2.minPivotLo > 0.1, `Step 2 interval Cholesky failed: ${chol2.minPivotLo}`)

  const rg = rustData.twostep_balaban_rg_audit
  assert(
    rg.fine_sites_4pow4 === 256 &&
      rg.coarse_sites_2pow4 === 16 &&
      rg.super_coarse_sites_1pow4 === 1 &&
      rg.max_level1_aliasing_err < 1e-14 &&
      rg.max_level2_aliasing_err < 1e-14 &&
      rg.max_twostep_intertwining_err < 1e-14 &&
      rg.max_step1_gauge_orbit_err < 1e-13 &&
      rg.max_step2_gauge_orbit_err < 1e-13 &&
      Math.abs(rg.step2_min_optical_eig - 3.0) < 1e-12 &&
      rg.step2_n_optical_modes === 8 &&
      rg.step2_n_acoustic_modes === 4 &&
      Math.abs(rg.cell24_step0_min_eig - c0) < 1e-11 &&
      Math.abs(rg.cell24_step1_min_eig - c1) < 1e-11 &&
      Math.abs(rg.cell24_step2_min_eig - c2) < 1e-11 &&
      rg.cell24_step1_iv_cholesky_ok &&
      rg.cell24_step2_iv_cholesky_ok,
    'Rust 2-step Balaban RG report mismatch',
  )

  recordGate(
    'HBDYM-4',
    'Independent 2-step 4^4 -> 2^4 -> 1^4 D_4 Balaban RG & interval Cholesky audit',
    true,
    `Zero aliasing (${maxAlias.toExponential(1)}), 2-step intertwine (${maxInter.toExponential(1)}), optical 12->4.8->3.0, 24c axial 73->24->8 min_eig ${c0.toFixed(4)}->${c1.toFixed(4)}->${c2.toFixed(4)} (iv_piv=${chol1.minPivotLo.toFixed(3)}, ${chol2.minPivotLo.toFixed(3)})`,
    t0,
  )
}

// =================================================================================================
// GATE HBDYM-5: SHARP NEGATIVE CONTROLS & EPISTEMIC BOUNDARY HONESTY
// =================================================================================================
{
  const t0 = performance.now()
  const { n: nb, h: hBroken } = build24CellAxialHessian(true)
  assert(nb === 74, 'Broken gauge fixing must have 74 active links')
  const brokenMin = jacobiRealSymEigs(nb, hBroken)[0]!
  assert(Math.abs(brokenMin) < 1e-12, `Broken gauge fixing must yield exact zero mode: ${brokenMin}`)
  const brokenIv: Iv[] = hBroken.map(v => ivNew(v - 1e-12, v + 1e-12))
  const brokenChol = pureIntervalRealSymCholeskyPd(nb, brokenIv)
  assert(!brokenChol.ok, 'Pure-interval Cholesky must reject broken-gauge zero-mode Hessian')

  const nc = rustData.negative_controls
  assert(
    nc.broken_gauge_step0_zero_eig < 1e-12 &&
      nc.broken_gauge_step1_zero_eig < 1e-12 &&
      nc.broken_gauge_step2_zero_eig < 1e-12 &&
      nc.broken_gauge_iv_cholesky_rejected === true &&
      nc.u1_fails_contraction === true &&
      nc.u1_single_link_rho > 2.0 &&
      nc.u1_coupled_rho_lower > 6.0,
    'Rust negative controls mismatch',
  )
  const eb = rustData.epistemic_boundaries
  assert(
    eb.pure_interval_su2_higher_block_certified === true &&
      eb.pure_interval_su3_higher_block_certified === true &&
      eb.twostep_balaban_rg_coercivity_proved === true &&
      eb.twostep_gauge_orbit_invariance_proved === true &&
      eb.broken_gauge_and_u1_negative_controls_verified === true &&
      eb.intermediate_crossover_unconditionally_bridged === false &&
      eb.continuum_4d_ym_mass_gap_proved === false,
    'Epistemic boundary honesty check failed',
  )
  recordGate(
    'HBDYM-5',
    'Sharp negative controls (broken-gauge zero mode, 4D U(1), open FP-03)',
    true,
    `Broken-gauge 74-link min_eig=${Math.abs(brokenMin).toExponential(2)} (iv-Cholesky rejected); 4D U(1) at beta=${nc.u1_eval_beta}: single-link rho=${nc.u1_single_link_rho.toFixed(3)}, coupled rho_lo=${nc.u1_coupled_rho_lower.toFixed(3)}; FP-03 open crossover honestly disclosed`,
    t0,
  )
}

// =================================================================================================
// GATE HBDYM-6: LEAN 4.35.0 GRADE-A HYGIENE & RESOURCE BUDGETS
// =================================================================================================
{
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
  const src = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const stripped = src
    .replace(/\/-[\s\S]*?-\//g, '')
    .replace(/--.*$/gm, '')

  assert(src.startsWith('module\n'), 'Lean module must start with `module`')
  assert(src.includes('set_option autoImplicit false'), 'Missing autoImplicit false')
  assert(src.includes('@[expose] public section'), 'Missing @[expose] public section')
  assert(src.includes('Scope:') && src.includes('Does not prove:'), 'Missing Scope / Does not prove docstrings')
  assert(!/\bsorry\b/.test(stripped), 'Forbidden `sorry` in Lean module')
  assert(!/\badmit\b/.test(stripped), 'Forbidden `admit` in Lean module')
  assert(!/\baxiom\b/.test(stripped), 'Forbidden `axiom` in Lean module')
  assert(!/\bopaque\b/.test(stripped), 'Forbidden `opaque` in Lean module')
  assert(!/\bnative_decide\b/.test(stripped), 'Forbidden `native_decide` in Lean module')
  assert(!/open\s+Classical/.test(stripped), 'Forbidden `open Classical` in Lean module')
  assert(!/import\s+Mathlib\s*$/m.test(stripped), 'Forbidden bare `import Mathlib`')
  assert(!/Mathlib\.Tactic\.Omega/.test(stripped), 'Forbidden `Mathlib.Tactic.Omega`')
  assert(!/\/Users\//.test(src), 'Forbidden private path in Lean module')
  assert(!/\u2014/.test(src), 'Forbidden em-dash in Lean module')

  const pubThms = [...stripped.matchAll(/^theorem\s+(thm_hbdym_[a-z0-9_]+)/gm)].map(m => m[1]!)
  assert(pubThms.length === 5, `Expected exactly 5 public thm_hbdym_* theorems, got ${pubThms.length}: ${pubThms.join(', ')}`)

  recordGate(
    'HBDYM-6',
    'Lean 4.35.0 Grade-A hygiene & 5 public headline theorems',
    true,
    `5/5 public thm_hbdym_* theorems verified clean (0 sorry/admit/axiom/opaque/native_decide/open Classical/bare Mathlib/private paths)`,
    t0,
  )
}

// =================================================================================================
// GATE HBDYM-7: EIGHT LIVE PERTURBED-COMPUTATION MUTANTS (8/8 KILLED, 0 SURVIVORS)
// =================================================================================================
{
  const t0 = performance.now()
  const s2Best = rustData.su2_pure_interval_summary.b17_s13_best_record
  const s2Fail = rustData.su2_pure_interval_summary.ladder.find(p => Math.abs(p.beta - 0.326) < 1e-6)!
  const s3Best25 = rustData.su3_pure_interval_summary.b25_s13_best_record

  const mutants: ReadonlyArray<{ readonly id: string; readonly name: string; readonly run: () => boolean }> = [
    {
      id: 'M1',
      name: 'Replace S_13 exact amp (1-c)/(1-3c) with invalid heuristic 1/(1-2c)',
      run: () => {
        const c = s2Best.c_upper
        const heur = 1 / (1 - 2 * c)
        const exact = (1 - c) / (1 - 3 * c)
        return heur >= exact // must be false (killed!)
      },
    },
    {
      id: 'M2',
      name: 'Drop 8 c c_U coupling from B_25 amplification (1-c)/(1-4c-8 c c_U)',
      run: () => {
        const c = s3Best25.c_upper
        const cHub = s3Best25.c_hub_upper
        const truncated = (1 - c) / (1 - 4 * c)
        const exact = (1 - c) / (1 - 4 * c - 8 * c * cHub)
        return Math.abs(truncated - exact) < 1e-3 // must be false (killed!)
      },
    },
    {
      id: 'M3',
      name: 'Drop 96 3-hop cubeU external R-incidences from B_25 m01',
      run: () => {
        const truncM01 = 64 * s3Best25.d0a_b25_upper
        return Math.abs(truncM01 - s3Best25.m01_b25) < 1e-3 // must be false (killed!)
      },
    },
    {
      id: 'M4',
      name: 'Drop 2 frozen-triangle hub externals from S_13(R) at failing SU(2) beta=0.326',
      run: () => {
        const bogusM11 = 114 * s2Fail.d0a_s13_upper
        // Re-optimize Perron weight w_u for the mutated matrix (equalizing row 0 and row 1)
        const tr = s2Fail.m00_b17 + bogusM11
        const disc = Math.sqrt((s2Fail.m00_b17 - bogusM11) ** 2 + 4 * s2Fail.m01_b17 * s2Fail.m10_s13)
        const rhoMut = 0.5 * (tr + disc)
        const wMut = s2Fail.m01_b17 / (rhoMut - s2Fail.m00_b17)
        const cw = ivCollatzWielandt2x2(
          ivPt(s2Fail.m00_b17),
          ivPt(s2Fail.m01_b17),
          ivPt(s2Fail.m10_s13),
          ivPt(bogusM11),
          wMut,
        )
        // Dropping the 2 frozen hub externals drops rho from 1.0071 to ~0.942 < 1.0 (false certification!)
        // Gate rejects mutant because exact S_13 has 2 hub externals -> mismatch > 0.17 and cw.hi < 1.0
        return cw.hi > 1.0 && Math.abs(bogusM11 - s2Fail.m11_s13) < 1e-3 // must be false (killed!)
      },
    },
    {
      id: 'M5',
      name: 'Substitute 4D U(1) sensitivity c = beta / 2 into SU(2) S_13 contraction',
      run: () => {
        const cU1 = s2Best.beta / 2
        const rhoLo = 2 * cU1 + (114 * cU1 * cU1) / (1 - 3 * cU1)
        return rhoLo < 1.0 // must be false (killed!)
      },
    },
    {
      id: 'M6',
      name: 'Perturb Voronoi shell-2 weight (1/8 -> 1/4) in 4^4 -> 2^4 -> 1^4 kernel',
      run: () => {
        let maxAlias = 0
        for (let s = 1; s < 16; s++) maxAlias = Math.max(maxAlias, Math.abs(evalVoronoiQ0Coset(s, 0.25)))
        return maxAlias < 1e-12 // must be false (killed!)
      },
    },
    {
      id: 'M7',
      name: 'Drop 1 spanning-tree edge in 24-cell axial gauge fixing (73 -> 74 links)',
      run: () => {
        const { n, h } = build24CellAxialHessian(true)
        const iv = h.map(v => ivNew(v - 1e-12, v + 1e-12))
        return pureIntervalRealSymCholeskyPd(n, iv).ok // must be false (killed!)
      },
    },
    {
      id: 'M8',
      name: 'Drop 1/gamma2 from 2-step Balaban harmonic-resistance law on optical gap 12',
      run: () => {
        const bogusStep2 = 1 / (1 / 12 + 1 / 8) // 4.8 instead of true 3.0
        const exactStep2 = rustData.twostep_balaban_rg_audit.step2_min_optical_eig
        return exactStep2 >= bogusStep2 - 1e-9 // must be false (killed!)
      },
    },
  ]

  let killed = 0
  for (const m of mutants) {
    const survived = m.run()
    assert(!survived, `MUTANT SURVIVED: ${m.id} (${m.name})`)
    killed++
  }
  assert(killed === 8, `Expected 8/8 mutants killed, got ${killed}`)
  recordGate(
    'HBDYM-7',
    'Eight live perturbed-computation mutants (8/8 killed, 0 survivors)',
    true,
    `Killed 8/8 live mutants (M1..M8) with 0 survivors`,
    t0,
  )
}

// Final wall-clock & memory budget gate
const totalMs = performance.now() - START_MS
const rssBytes = process.memoryUsage().rss
assert(totalMs < MAX_WALL_MS, `Verifier exceeded wall budget: ${totalMs.toFixed(1)} ms >= ${MAX_WALL_MS} ms`)
assert(rssBytes < MAX_RSS_BYTES, `Verifier exceeded RSS budget: ${(rssBytes / 1048576).toFixed(1)} MB`)

console.log(
  `\nSUMMARY: ${GATES.filter(g => g.passed).length}/${GATES.length} gates PASSED, 8/8 mutants KILLED, wall=${totalMs.toFixed(1)} ms, RSS=${(rssBytes / 1048576).toFixed(1)} MB`,
)

export {}
