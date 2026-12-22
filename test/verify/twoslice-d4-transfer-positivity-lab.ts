#!/usr/bin/env tsx
// Fail-closed, strictly deterministic verification lab for:
//   - code/compute/physics/twoslice-d4-transfer-positivity-rust/
//   - code/proof/Vibe/TwoSliceD4TransferPositivityAndRefutoFlagships.lean
//   - task/check-lean-refuto.ts (--flagships and --recent presets)
//
// Zero Math.random(), zero wall-clock timestamps on stdout (bit-identical across runs).

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'
import {
  DEFAULT_AUDIT_MODULES,
  FLAGSHIP_AUDIT_MODULES,
  RECENT_AUDIT_MODULES,
  parseLeanDeclarations,
  scanStaticVacuity,
} from '../../task/check-lean-refuto'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')

// ================================================================================================
// EXACT BIGINT RATIONAL ARITHMETIC & DUAL-METHOD LDL^T VERIFIER
// ================================================================================================

interface BigRat {
  readonly n: bigint
  readonly d: bigint
}

function gcdBig(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a
  let y = b < 0n ? -b : b
  while (y !== 0n) {
    const t = x % y
    x = y
    y = t
  }
  return x === 0n ? 1n : x
}

function rat(n: bigint, d: bigint = 1n): BigRat {
  if (d === 0n) throw new Error('BigRat zero denominator')
  const sign = d < 0n ? -1n : 1n
  const nn = n * sign
  const dd = d * sign
  const g = gcdBig(nn, dd)
  return { n: nn / g, d: dd / g }
}

function ratFromStr(num: string, den: string): BigRat {
  return rat(BigInt(num), BigInt(den))
}

const RAT_ZERO: BigRat = { n: 0n, d: 1n }
const RAT_ONE: BigRat = { n: 1n, d: 1n }

function ratAdd(a: BigRat, b: BigRat): BigRat {
  return rat(a.n * b.d + b.n * a.d, a.d * b.d)
}

function ratSub(a: BigRat, b: BigRat): BigRat {
  return rat(a.n * b.d - b.n * a.d, a.d * b.d)
}

function ratMul(a: BigRat, b: BigRat): BigRat {
  return rat(a.n * b.n, a.d * b.d)
}

function ratDiv(a: BigRat, b: BigRat): BigRat {
  if (b.n === 0n) throw new Error('BigRat division by zero')
  return rat(a.n * b.d, a.d * b.n)
}

function ratToNumber(r: BigRat): number {
  const nb = r.n === 0n ? 0 : (r.n < 0n ? -r.n : r.n).toString(2).length
  const db = r.d.toString(2).length
  const shift = Math.max(0, Math.max(nb, db) - 900)
  if (shift === 0) return Number(r.n) / Number(r.d)
  const s = BigInt(shift)
  return Number(r.n >> s) / Number(r.d >> s)
}

interface SparseRatTriple {
  readonly row: number
  readonly col: number
  readonly num: string
  readonly den: string
}

interface SparseBlockSpec {
  readonly name: string
  readonly dim: number
  readonly f0_entries: readonly SparseRatTriple[]
  readonly fi_entries: readonly [number, readonly SparseRatTriple[]][]
}

interface SparseProblemSpec {
  readonly n_vars: number
  readonly c_entries: readonly [number, string, string][]
  readonly box_lo: readonly [string, string][]
  readonly box_hi: readonly [string, string][]
  readonly eq_rows: readonly [readonly [number, string, string][], string, string][]
  readonly blocks: readonly SparseBlockSpec[]
}

interface CertBlock {
  readonly name: string
  readonly dim: number
  readonly d_num: readonly number[]
  readonly l_num: readonly (readonly number[])[]
}

interface CertJson {
  readonly bound_num: string
  readonly bound_den: string
  readonly bound_f64: number
  readonly exact_ldlt_verified: boolean
  readonly max_abs_unabsorbed_residual: number
  readonly min_pivot_rat_f64: number
  readonly nu_den: number
  readonly nu_num: readonly number[]
  readonly l_scale: number
  readonly d_scale: number
  readonly blocks: readonly CertBlock[]
}

interface Z2Row {
  readonly beta: number
  readonly even_sector_is_psd: boolean
  readonly even_sector_min_eig: number
  readonly full_vs_phys_max_diff: number
  readonly k_shift_min_eig: number
  readonly k_shift_neg_count: number
  readonly odd_sector_min_eig: number
  readonly odd_sector_rayleigh: number
  readonly t2_eigs: readonly number[]
  readonly t2_is_psd: boolean
  readonly t2_max_eig: number
  readonly t2_min_eig: number
  readonly t_inv_has_negative_eig: boolean
  readonly t_inv_min_eig: number
  readonly t_inv_neg_count: number
  readonly t_r1_is_psd: boolean
  readonly t_r1_min_eig: number
  readonly t_r1_neg_count: number
  readonly t_shift_eigs: readonly number[]
  readonly t_shift_has_negative_eig: boolean
  readonly t_shift_max_eig: number
  readonly t_shift_min_eig: number
  readonly t_shift_neg_count: number
  readonly t_shift_symmetry_err: number
}

interface Z2Witness {
  readonly beta_approx: number
  readonly matrix_int: readonly (readonly number[])[]
  readonly n_states: number
  readonly rayleigh_den: number
  readonly rayleigh_num: number
  readonly rayleigh_strictly_negative: boolean
  readonly scale_pow_denom: number
  readonly t_den: number
  readonly t_num: number
  readonly witness_vec: readonly number[]
}

interface Su2Row {
  readonly beta: number
  readonly odd_slab_pw_j1_t2_min_eig: number
  readonly odd_slab_pw_j1_t_shift_eigs: readonly number[]
  readonly odd_slab_pw_j1_t_shift_min_eig: number
  readonly pw_j1_t2_min_eig: number
  readonly pw_j1_t_shift_eigs: readonly number[]
  readonly pw_j1_t_shift_min_eig: number
  readonly pw_j4_t_shift_eigs: readonly number[]
  readonly pw_j4_t_shift_min_eig: number
  readonly pw_vs_quad_top3_max_diff: number
  readonly quad32_t2_max_eig: number
  readonly quad32_t2_min_eig: number
  readonly quad32_t_shift_min_eig: number
}

interface EvenChannel {
  readonly broken_shift_even_fails_psd: boolean
  readonly broken_shift_even_min_eig: number
  readonly g_0pp: readonly number[]
  readonly g_0pp_se: readonly number[]
  readonly h_even_0_2x2_eigs: readonly number[]
  readonly h_even_0_psd_within_3se: boolean
  readonly h_even_1_2x2_eigs: readonly number[]
  readonly h_even_1_psd_within_3se: boolean
  readonly m_eff_2step_0: number | null
  readonly r2_0pp: number
  readonly r2_0pp_se: number
  readonly staggered_alt_1step_h1_fails_psd: boolean
  readonly staggered_alt_1step_h1_min_eig: number
  readonly staggered_alt_even_h1_min_eig: number
  readonly staggered_alt_even_h1_stays_psd: boolean
}

interface McSummary {
  readonly hot_cold_diff: number
  readonly raw_0pp: EvenChannel
  readonly smeared_0pp: EvenChannel
  readonly u_p_mean: number
  readonly u_p_se: number
}

interface EvenSdpRow {
  readonly beta: number
  readonly beta_den: number
  readonly beta_num: number
  readonly su2_c0_hi: number
  readonly su2_direct_r2_cert: CertJson
  readonly su2_direct_r2_spec: SparseProblemSpec
  readonly su2_m_eff_2step_lower: number
  readonly su2_mc: McSummary
  readonly su2_mc_g0_inside: boolean
  readonly su2_mc_r2_inside: boolean
  readonly su2_mc_u_inside: boolean
  readonly su2_r2_den: number
  readonly su2_r2_num: number
  readonly su2_r2_upper: number
  readonly su2_u_bracket: readonly [number, number]
  readonly su2_v_0pp_floor: number
  readonly su3_c0_hi: number
  readonly su3_direct_r2_cert: CertJson
  readonly su3_direct_r2_spec: SparseProblemSpec
  readonly su3_m_eff_2step_lower: number
  readonly su3_mc: McSummary
  readonly su3_mc_g0_inside: boolean
  readonly su3_mc_r2_inside: boolean
  readonly su3_mc_u_inside: boolean
  readonly su3_r2_den: number
  readonly su3_r2_num: number
  readonly su3_r2_upper: number
  readonly su3_u_bracket: readonly [number, number]
  readonly su3_v_0pp_floor: number
}

interface ResultsPayload {
  readonly disclosure: {
    readonly deterministic_seeds: boolean
    readonly k_continuous: number
    readonly k_discrete: number
    readonly scope_boundary: string
    readonly zero_silent_clamps: boolean
  }
  readonly mode: string
  readonly module: string
  readonly part_1_transfer_spectral_audit: {
    readonly embedded_pyramid_z2: {
      readonly all_p_even_psd: boolean
      readonly all_pos_beta_neg_t_inv: boolean
      readonly all_t2_psd: boolean
      readonly all_t_r1_psd: boolean
      readonly n_phys_states: number
      readonly n_sp_edges: number
      readonly n_temp_edges: number
      readonly n_up_down_tris: readonly [number, number]
      readonly neg_beta_has_negative_t_inv: boolean
      readonly pos_beta_has_negative_t_inv: boolean
      readonly rows: readonly Z2Row[]
    }
    readonly k4_periodic_z2: {
      readonly all_four_shifts_indefinite_at_pos_t: boolean
      readonly all_k0_psd: boolean
      readonly all_pos_beta_neg_t_shift: boolean
      readonly all_t2_psd: boolean
      readonly exact_witness_neg_t: Z2Witness
      readonly exact_witness_pos_t: Z2Witness
      readonly n_full_states: number
      readonly n_phys_states: number
      readonly n_sp_edges: number
      readonly n_temp_edges: number
      readonly n_up_down_tris: readonly [number, number]
      readonly neg_beta_has_negative_t_shift: boolean
      readonly pos_beta_has_negative_t_shift: boolean
      readonly rows: readonly Z2Row[]
    }
    readonly su2_triangular_slab: {
      readonly odd_slab_all_t2_psd: boolean
      readonly odd_slab_neg_beta_indefinite: boolean
      readonly ring_all_t2_psd: boolean
      readonly rows: readonly Su2Row[]
    }
  }
  readonly part_2_paired_even_lag_sdp_and_mc: {
    readonly all_mc_broken_shift_fail: boolean
    readonly all_mc_h_even_0_psd_within_3se: boolean
    readonly all_mc_h_even_1_psd_within_3se: boolean
    readonly all_mc_inside_certified_brackets: boolean
    readonly all_mc_staggered_1step_fail_and_even_stay_psd: boolean
    readonly broken_contraction_primal_res: number
    readonly broken_contraction_sdp_infeasible: boolean
    readonly broken_heven1_primal_res: number
    readonly broken_heven1_sdp_infeasible: boolean
    readonly lattice_dims: readonly [number, number, number, number]
    readonly n_sp: number
    readonly rows: readonly EvenSdpRow[]
    readonly staggered_resolved_channel_count: number
    readonly staggered_total_channel_count: number
  }
}

let assertionCount = 0

function assert(condition: unknown, message: string): asserts condition {
  assertionCount += 1
  if (!condition) {
    throw new Error(`FAIL: ${message}`)
  }
}

function verifyExactRationalLdltTs(mat: readonly (readonly BigRat[])[]): { ok: boolean; minPivot: number } {
  const n = mat.length
  const L: BigRat[][] = Array.from({ length: n }, () => Array.from({ length: n }, () => RAT_ZERO))
  const D: BigRat[] = Array.from({ length: n }, () => RAT_ZERO)
  for (let i = 0; i < n; i++) L[i]![i] = RAT_ONE
  let minPivot = Number.POSITIVE_INFINITY
  for (let j = 0; j < n; j++) {
    let s = mat[j]![j]!
    for (let k = 0; k < j; k++) {
      s = ratSub(s, ratMul(ratMul(L[j]![k]!, L[j]![k]!), D[k]!))
    }
    if (s.n <= 0n) return { ok: false, minPivot: ratToNumber(s) }
    D[j] = s
    minPivot = Math.min(minPivot, ratToNumber(s))
    for (let i = j + 1; i < n; i++) {
      let v = mat[i]![j]!
      for (let k = 0; k < j; k++) {
        v = ratSub(v, ratMul(ratMul(L[i]![k]!, L[j]![k]!), D[k]!))
      }
      L[i]![j] = ratDiv(v, D[j]!)
    }
  }
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      let acc = RAT_ZERO
      const lim = Math.min(i, j)
      for (let k = 0; k <= lim; k++) {
        acc = ratAdd(acc, ratMul(ratMul(L[i]![k]!, D[k]!), L[j]![k]!))
      }
      const target = mat[i]![j]!
      if (acc.n !== target.n || acc.d !== target.d) {
        return { ok: false, minPivot }
      }
    }
  }
  return { ok: true, minPivot }
}

function verifyDualCertificateTs(
  spec: SparseProblemSpec,
  cert: CertJson,
): { exactBound: BigRat; exactMatchesCert: boolean; minPivot: number } {
  if (spec.blocks.length !== cert.blocks.length) {
    throw new Error(`Block count mismatch: spec=${spec.blocks.length} vs cert=${cert.blocks.length}`)
  }
  const n = spec.n_vars
  const m = spec.eq_rows.length
  const nuDen = BigInt(cert.nu_den)
  const lScale = BigInt(cert.l_scale)
  const dScale = BigInt(cert.d_scale)

  const nuRat: BigRat[] = cert.nu_num.map(v => rat(BigInt(v), nuDen))
  if (nuRat.length !== m) {
    throw new Error(`nu length mismatch: ${nuRat.length} vs ${m}`)
  }

  const yAll: BigRat[][][] = []
  let minPivot = Number.POSITIVE_INFINITY
  for (let k = 0; k < cert.blocks.length; k++) {
    const blk = cert.blocks[k]!
    const dim = blk.dim
    const L: BigRat[][] = Array.from({ length: dim }, (_, i) =>
      Array.from({ length: dim }, (_, j) =>
        i === j ? RAT_ONE : j < i ? rat(BigInt(blk.l_num[i]![j]!), lScale) : RAT_ZERO,
      ),
    )
    const D: BigRat[] = blk.d_num.map(v => {
      const r = rat(BigInt(v), dScale)
      if (r.n <= 0n) throw new Error(`Non-positive rational pivot in block ${blk.name}: ${v}`)
      return r
    })
    const Y: BigRat[][] = Array.from({ length: dim }, () => Array.from({ length: dim }, () => RAT_ZERO))
    for (let i = 0; i < dim; i++) {
      for (let j = 0; j < dim; j++) {
        let acc = RAT_ZERO
        for (let p = 0; p <= Math.min(i, j); p++) {
          acc = ratAdd(acc, ratMul(ratMul(L[i]![p]!, D[p]!), L[j]![p]!))
        }
        Y[i]![j] = acc
      }
    }
    const ldlt = verifyExactRationalLdltTs(Y)
    if (!ldlt.ok) throw new Error(`TS BigInt LDL^T failed on block ${blk.name}`)
    minPivot = Math.min(minPivot, ldlt.minPivot)
    yAll.push(Y)
  }

  let bound = RAT_ZERO
  for (let r = 0; r < m; r++) {
    const [, bn, bd] = spec.eq_rows[r]!
    bound = ratAdd(bound, ratMul(ratFromStr(bn, bd), nuRat[r]!))
  }
  for (let k = 0; k < spec.blocks.length; k++) {
    const Y = yAll[k]!
    for (const e of spec.blocks[k]!.f0_entries) {
      bound = ratSub(bound, ratMul(ratFromStr(e.num, e.den), Y[e.row]![e.col]!))
    }
  }

  const cVec: BigRat[] = Array.from({ length: n }, () => RAT_ZERO)
  for (const [idx, cn, cd] of spec.c_entries) {
    cVec[idx] = ratFromStr(cn, cd)
  }

  for (let i = 0; i < n; i++) {
    let res = cVec[i]!
    for (let r = 0; r < m; r++) {
      const [terms] = spec.eq_rows[r]!
      for (const [col, an, ad] of terms) {
        if (col === i) {
          res = ratSub(res, ratMul(ratFromStr(an, ad), nuRat[r]!))
        }
      }
    }
    for (let k = 0; k < spec.blocks.length; k++) {
      const Y = yAll[k]!
      for (const [vIdx, entries] of spec.blocks[k]!.fi_entries) {
        if (vIdx === i) {
          for (const e of entries) {
            res = ratSub(res, ratMul(ratFromStr(e.num, e.den), Y[e.row]![e.col]!))
          }
        }
      }
    }
    const [loN, loD] = spec.box_lo[i]!
    const [hiN, hiD] = spec.box_hi[i]!
    const boxTerm = res.n > 0n ? ratMul(res, ratFromStr(loN, loD)) : ratMul(res, ratFromStr(hiN, hiD))
    bound = ratAdd(bound, boxTerm)
  }

  const expected = ratFromStr(cert.bound_num, cert.bound_den)
  const exactMatchesCert = bound.n === expected.n && bound.d === expected.d
  return { exactBound: bound, exactMatchesCert, minPivot }
}

// ================================================================================================
// INDEPENDENT TYPESCRIPT BIGINT RECOMPUTATION OF THE EXACT K4 L_s = 2 D_4 Z_2 TRANSFER KERNEL
// ================================================================================================

function computeExactK4Z2KernelTs(tNum: bigint, tDen: bigint): bigint[][] {
  const aCoords: readonly [number, number, number][] = [
    [0, 0, 0],
    [0, 1, 1],
    [1, 0, 1],
    [1, 1, 0],
  ]
  const bCoords: readonly [number, number, number][] = aCoords.map(([x1, x2, x3]) => [
    (x1 + 1) % 2,
    x2,
    x3,
  ])
  const spEdges: readonly [number, number][] = [
    [0, 1],
    [0, 2],
    [0, 3],
    [1, 2],
    [1, 3],
    [2, 3],
  ]
  const tempEdges: [number, number][] = []
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      const a = aCoords[i]!
      const b = bCoords[j]!
      const hd = (a[0] ^ b[0]) + (a[1] ^ b[1]) + (a[2] ^ b[2])
      if (hd === 1) tempEdges.push([i, j])
    }
  }
  const findTemp = (ai: number, bj: number): number =>
    tempEdges.findIndex(([u, v]) => u === ai && v === bj)

  const upTris: [number, number, number][] = []
  for (let se = 0; se < 6; se++) {
    const [u, v] = spEdges[se]!
    for (let bj = 0; bj < 4; bj++) {
      const t1 = findTemp(u, bj)
      const t2 = findTemp(v, bj)
      if (t1 >= 0 && t2 >= 0) upTris.push([se, t1, t2])
    }
  }
  const dnTris: [number, number, number][] = []
  for (let se = 0; se < 6; se++) {
    const [u, v] = spEdges[se]!
    for (let ai = 0; ai < 4; ai++) {
      const t1 = findTemp(ai, u)
      const t2 = findTemp(ai, v)
      if (t1 >= 0 && t2 >= 0) dnTris.push([se, t1, t2])
    }
  }

  const spin = (cfg: number, edge: number): bigint => (((cfg >> edge) & 1) === 0 ? 1n : -1n)
  const nW = 1 << 12
  const fUp: bigint[][] = Array.from({ length: nW }, () => Array.from({ length: 8 }, () => 1n))
  const fDn: bigint[][] = Array.from({ length: nW }, () => Array.from({ length: 8 }, () => 1n))

  for (let w = 0; w < nW; w++) {
    for (let p = 0; p < 8; p++) {
      const cfg = p << 3
      let pu = 1n
      let pd = 1n
      for (let k = 0; k < 12; k++) {
        const [suE, ut1, ut2] = upTris[k]!
        pu *= tDen + tNum * spin(cfg, suE) * spin(w, ut1) * spin(w, ut2)
        const [sdE, dt1, dt2] = dnTris[k]!
        pd *= tDen + tNum * spin(cfg, sdE) * spin(w, dt1) * spin(w, dt2)
      }
      fUp[w]![p] = pu
      fDn[w]![p] = pd
    }
  }

  const mat: bigint[][] = Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => 0n))
  for (let p = 0; p < 8; p++) {
    for (let q = 0; q < 8; q++) {
      let acc = 0n
      for (let w = 0; w < nW; w++) {
        acc += fUp[w]![p]! * fDn[w]![q]!
      }
      if (acc % 4096n !== 0n) throw new Error('Exact Z2 K4 sum not divisible by 4096')
      mat[p]![q] = acc / 4096n
    }
  }
  return mat
}

// ================================================================================================
// CORE FAIL-CLOSED VALIDATOR (SHARED BY LIVE CHECK & MUTANT SUITE)
// ================================================================================================

function validateResultsPayload(payload: ResultsPayload, exactK4Pos: readonly (readonly bigint[])[]): void {
  assert(payload.module === 'twoslice-d4-transfer-positivity', `Unexpected module: ${payload.module}`)
  assert(payload.disclosure.deterministic_seeds === true, 'deterministic_seeds must be true')
  assert(payload.disclosure.zero_silent_clamps === true, 'zero_silent_clamps must be true')
  assert(payload.disclosure.k_continuous === 0 && payload.disclosure.k_discrete === 0, 'Fitted parameters must be 0')
  assert(payload.disclosure.scope_boundary.includes('Clay'), 'Scope boundary must disclose Clay continuum limit')

  // Part 1A: K4/Q3 periodic Z2 slab
  const k4 = payload.part_1_transfer_spectral_audit.k4_periodic_z2
  assert(k4.n_full_states === 64 && k4.n_phys_states === 8, 'K4 state counts mismatch')
  assert(k4.n_sp_edges === 6 && k4.n_temp_edges === 12, 'K4 edge counts mismatch')
  assert(k4.n_up_down_tris[0] === 12 && k4.n_up_down_tris[1] === 12, 'K4 triangle counts mismatch')
  assert(k4.pos_beta_has_negative_t_shift === true, 'K4 must find negative T_shift eigenvalue at beta > 0')
  assert(k4.all_pos_beta_neg_t_shift === true, 'K4 must detect negative T_shift eigenvalue at EVERY beta > 0 (including +2.0 and +4.0)')
  assert(k4.all_four_shifts_indefinite_at_pos_t === true, 'All 4 K4 spatial shifts must be indefinite at t = +1/2')
  assert(k4.neg_beta_has_negative_t_shift === true, 'K4 must find negative T_shift eigenvalue at beta < 0')
  assert(k4.all_k0_psd === true, 'K4 k=0 sector must remain PSD across all couplings')
  assert(k4.all_t2_psd === true, 'K4 paired T_2 = T^dag T must be PSD across all couplings')
  assert(k4.rows.length === 9, `Expected 9 K4 couplings, got ${k4.rows.length}`)

  for (const r of k4.rows) {
    assert(r.t2_is_psd && r.t2_min_eig >= -1e-10 * Math.abs(r.t2_max_eig), `K4 T_2 non-PSD at beta=${r.beta}`)
    assert(r.full_vs_phys_max_diff < 1e-10, `K4 64 vs 8 mismatch at beta=${r.beta}`)
    assert(r.t_shift_symmetry_err < 1e-11, `K4 symmetry error too large at beta=${r.beta}`)
    assert(r.even_sector_is_psd, `K4 k=0 sector non-PSD at beta=${r.beta}`)
    if (r.beta !== 0) {
      assert(r.t_shift_has_negative_eig && r.t_shift_neg_count > 0, `K4 must detect negative T_shift at beta=${r.beta}`)
      assert(r.odd_sector_rayleigh < 0, `K4 odd Rayleigh must be < 0 at beta=${r.beta}`)
    }
  }

  // Exact bit-for-bit TS BigInt verification of K4 integer kernel at t = +1/2
  const wp = k4.exact_witness_pos_t
  assert(wp.t_num === 1 && wp.t_den === 2 && wp.n_states === 8, 'Invalid positive-t witness header')
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 8; j++) {
      assert(
        BigInt(wp.matrix_int[i]![j]!) === exactK4Pos[i]![j]!,
        `K4 exact integer kernel mismatch at (${i},${j})`,
      )
    }
  }
  // Independent evaluation of e_3 - e_4 negative witness and e_3 + e_4 positive witness
  const vNeg = [0n, 0n, 0n, 1n, -1n, 0n, 0n, 0n]
  const vPos = [0n, 0n, 0n, 1n, 1n, 0n, 0n, 0n]
  let qNeg = 0n
  let qPos = 0n
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 8; j++) {
      const mij = BigInt(wp.matrix_int[i]![j]!)
      qNeg += vNeg[i]! * mij * vNeg[j]!
      qPos += vPos[i]! * mij * vPos[j]!
    }
  }
  assert(qNeg === -4147200n && qNeg < 0n, `Expected e_3 - e_4 quadratic form -4147200, got ${qNeg}`)
  assert(qPos === 82949508n && qPos > 0n, `Expected e_3 + e_4 quadratic form 82949508, got ${qPos}`)
  assert(wp.rayleigh_strictly_negative && wp.rayleigh_num < 0, 'Positive-t Rayleigh witness must be negative')

  // Part 1B: Embedded 5-site pyramid Z2 slab
  const pyr = payload.part_1_transfer_spectral_audit.embedded_pyramid_z2
  assert(pyr.n_phys_states === 16 && pyr.n_sp_edges === 8 && pyr.n_temp_edges === 13, 'Pyramid geometry mismatch')
  assert(pyr.pos_beta_has_negative_t_inv === true, 'Pyramid must find negative T_inv eigenvalue at beta > 0')
  assert(pyr.all_pos_beta_neg_t_inv === true, 'Pyramid must detect negative T_inv at EVERY beta > 0 (including +2.0 and +4.0)')
  assert(pyr.neg_beta_has_negative_t_inv === true, 'Pyramid must find negative T_inv eigenvalue at beta < 0')
  assert(pyr.all_p_even_psd === true, 'Pyramid P=+1 sector must stay PSD')
  assert(pyr.all_t_r1_psd === true, 'Pyramid hyperplane glide-reflection T_{R_1} = P * T_inv must be PSD')
  assert(pyr.all_t2_psd === true, 'Pyramid T_2 must stay PSD')
  for (const r of pyr.rows) {
    assert(r.t2_is_psd && r.t2_min_eig >= -1e-10 * Math.abs(r.t2_max_eig), `Pyramid T_2 non-PSD at beta=${r.beta}`)
    assert(r.t_r1_is_psd, `Pyramid T_{R_1} non-PSD at beta=${r.beta}`)
    if (r.beta !== 0) {
      assert(r.t_inv_has_negative_eig && r.t_inv_neg_count > 0, `Pyramid T_inv must detect neg eig at beta=${r.beta}`)
      assert(r.odd_sector_rayleigh < 0, `Pyramid odd Rayleigh must be < 0 at beta=${r.beta}`)
    }
  }

  // Part 1C: SU(2) triangular slabs
  const su2s = payload.part_1_transfer_spectral_audit.su2_triangular_slab
  assert(su2s.ring_all_t2_psd === true, 'SU(2) ring T_2 must be PSD')
  assert(su2s.odd_slab_neg_beta_indefinite === true, 'SU(2) odd slab must be indefinite at beta < 0')
  assert(su2s.odd_slab_all_t2_psd === true, 'SU(2) odd slab T_2 must be PSD')
  assert(su2s.rows.length === 9, `Expected 9 SU(2) couplings, got ${su2s.rows.length}`)
  for (const r of su2s.rows) {
    assert(r.pw_vs_quad_top3_max_diff < 1e-8, `SU(2) PW vs quad32 mismatch at beta=${r.beta}: ${r.pw_vs_quad_top3_max_diff}`)
    assert(r.odd_slab_pw_j1_t2_min_eig >= -1e-11, `SU(2) odd T_2 non-PSD at beta=${r.beta}`)
    if (r.beta === -1.0) {
      assert(r.odd_slab_pw_j1_t_shift_min_eig < -1e-3, 'SU(2) odd slab at beta=-1 must have negative min eig')
    }
  }

  // Part 2: Paired Even-Lag Zero-Momentum 0++ SDP & Live [8,4,4,4] MC
  const p2 = payload.part_2_paired_even_lag_sdp_and_mc
  assert(p2.n_sp === 256, `Expected n_sp = 256, got ${p2.n_sp}`)
  assert(p2.rows.length === 3, `Expected 3 anchor couplings (0.5, 1.0, 2.0), got ${p2.rows.length}`)
  assert(p2.all_mc_inside_certified_brackets === true, 'All live MC must lie inside certified brackets')
  assert(p2.all_mc_h_even_0_psd_within_3se === true, 'All live MC H_even^(0) must be PSD within 3 SE')
  assert(p2.all_mc_h_even_1_psd_within_3se === true, 'All live MC H_even^(1) must be PSD within 3 SE')
  assert(p2.all_mc_broken_shift_fail === true, 'Shifted broken correlator negative control must fail PSD')
  assert(
    p2.all_mc_staggered_1step_fail_and_even_stay_psd === true,
    'Staggered alternating control must fail 1-step H^(1) while staying PSD on H_even^(1)',
  )
  assert(p2.broken_heven1_sdp_infeasible === true, 'Broken H_even^(1) SDP control must be infeasible')
  assert(p2.broken_contraction_sdp_infeasible === true, 'Broken contraction SDP control must be infeasible')
  assert(
    p2.staggered_resolved_channel_count >= 1 && p2.staggered_total_channel_count === 12,
    `Unexpected staggered resolved channel count: ${p2.staggered_resolved_channel_count}/${p2.staggered_total_channel_count}`,
  )

  for (const row of p2.rows) {
    // SU(2) 27-var direct even-lag certificate
    assert(row.su2_r2_num < row.su2_r2_den && row.su2_r2_upper < 1.0, `SU(2) r_2 must be < 1 at beta=${row.beta}`)
    assert(row.su2_m_eff_2step_lower > 0.0, `SU(2) m_eff^(2) must be > 0 at beta=${row.beta}`)
    const su2BlockNames = new Set(row.su2_direct_r2_spec.blocks.map(b => b.name))
    assert(su2BlockNames.has('even_lag_h_even_0_3x3'), 'SU(2) SDP primal feasibility set must enforce 3x3 H_even^(0) block')
    assert(su2BlockNames.has('even_lag_h_even_1_2x2'), 'SU(2) SDP primal feasibility set must enforce 2x2 H_even^(1) block')
    const su2Check = verifyDualCertificateTs(row.su2_direct_r2_spec, row.su2_direct_r2_cert)
    assert(su2Check.exactMatchesCert, `SU(2) TS BigInt bound mismatch at beta=${row.beta}`)
    assert(su2Check.exactBound.n >= 0n, `SU(2) dual bound must be >= 0 at beta=${row.beta}`)

    // SU(3) 4-block direct even-lag certificate
    assert(row.su3_r2_num < row.su3_r2_den && row.su3_r2_upper < 1.0, `SU(3) r_2 must be < 1 at beta=${row.beta}`)
    assert(row.su3_m_eff_2step_lower > 0.0, `SU(3) m_eff^(2) must be > 0 at beta=${row.beta}`)
    const su3BlockNames = new Set(row.su3_direct_r2_spec.blocks.map(b => b.name))
    assert(su3BlockNames.has('even_lag_h_even_0_3x3'), 'SU(3) SDP primal feasibility set must enforce 3x3 H_even^(0) block')
    assert(su3BlockNames.has('even_lag_h_even_1_2x2'), 'SU(3) SDP primal feasibility set must enforce 2x2 H_even^(1) block')
    const su3Check = verifyDualCertificateTs(row.su3_direct_r2_spec, row.su3_direct_r2_cert)
    assert(su3Check.exactMatchesCert, `SU(3) TS BigInt bound mismatch at beta=${row.beta}`)
    assert(su3Check.exactBound.n >= 0n, `SU(3) dual bound must be >= 0 at beta=${row.beta}`)
  }
}

function verifyRefutoPresetsAndLeanModule(): void {
  assert(DEFAULT_AUDIT_MODULES.length === 4, `Expected 4 DEFAULT_AUDIT_MODULES, got ${DEFAULT_AUDIT_MODULES.length}`)
  assert(FLAGSHIP_AUDIT_MODULES.length === 7, `Expected 7 FLAGSHIP_AUDIT_MODULES, got ${FLAGSHIP_AUDIT_MODULES.length}`)
  assert(RECENT_AUDIT_MODULES.length === 4, `Expected 4 RECENT_AUDIT_MODULES, got ${RECENT_AUDIT_MODULES.length}`)

  for (const modName of [...FLAGSHIP_AUDIT_MODULES, ...RECENT_AUDIT_MODULES]) {
    const p = resolve(REPO_ROOT, `code/proof/Vibe/${modName}.lean`)
    assert(existsSync(p), `Preset Lean module missing: ${modName}`)
  }

  const newLeanPath = resolve(REPO_ROOT, 'code/proof/Vibe/TwoSliceD4TransferPositivityAndRefutoFlagships.lean')
  assert(existsSync(newLeanPath), 'TwoSliceD4TransferPositivityAndRefutoFlagships.lean must exist')
  const src = readFileSync(newLeanPath, 'utf8')
  const { defs, theorems } = parseLeanDeclarations(src)
  const headlines = theorems.filter(t => !t.isPrivate && t.name.startsWith('thm_'))
  const findings = scanStaticVacuity('TwoSliceD4TransferPositivityAndRefutoFlagships', src, defs, theorems)
  const errs = findings.filter(f => f.severity === 'error')
  const advs = findings.filter(f => f.severity === 'advisory')

  assert(headlines.length === 3, `Expected 3 public headlines in new Lean module, got ${headlines.length}`)
  assert(errs.length === 0, `Unexpected static error in new Lean module: ${errs[0]?.detail ?? ''}`)
  assert(advs.length === 0, `Unexpected static advisory in new Lean module: ${advs[0]?.detail ?? ''}`)
  assert(src.includes('169647777') && src.includes('-4147200') && src.includes('82949508'), 'Lean module must embed exact K4 witness values')
}

async function runLiveMutants(
  basePayload: ResultsPayload,
  exactK4Pos: readonly (readonly bigint[])[],
): Promise<number> {
  const clone = (): ResultsPayload => JSON.parse(JSON.stringify(basePayload)) as ResultsPayload

  const mutants: MutantCase[] = [
    {
      id: 'TD1',
      name: 'M1_k4_kernel_diag_shift_breaks_neg_witness',
      description: 'Perturbing K4 kernel M[3][3] destroys negative witness and exact TS BigInt match',
      run: () =>
        assertMutantRejected(() => {
          const p = clone()
          ;(p.part_1_transfer_spectral_audit.k4_periodic_z2.exact_witness_pos_t.matrix_int[3] as number[])[3]! += 2_100_000
          validateResultsPayload(p, exactK4Pos)
        }, 'K4 M[3][3] perturbation'),
    },
    {
      id: 'TD2',
      name: 'M2_k4_kernel_offdiag_single_ulp_tamper',
      description: 'Single-integer tamper (-1) on K4 kernel M[3][4] rejected by bit-exact TS BigInt recomputation',
      run: () =>
        assertMutantRejected(() => {
          const p = clone()
          ;(p.part_1_transfer_spectral_audit.k4_periodic_z2.exact_witness_pos_t.matrix_int[3] as number[])[4]! -= 1
          validateResultsPayload(p, exactK4Pos)
        }, 'K4 M[3][4] single-integer tamper'),
    },
    {
      id: 'TD3',
      name: 'M3_t2_min_eig_negative_violation',
      description: 'Negative T_2 = T^dag T eigenvalue rejected',
      run: () =>
        assertMutantRejected(() => {
          const p = clone()
          ;(p.part_1_transfer_spectral_audit.k4_periodic_z2.rows[5] as { t2_min_eig: number }).t2_min_eig = -1e-3
          validateResultsPayload(p, exactK4Pos)
        }, 'negative T_2 eigenvalue'),
    },
    {
      id: 'TD4',
      name: 'M4_k4_pos_beta_neg_flag_flipped',
      description: 'Hiding positive-beta single-step T_shift negativity rejected',
      run: () =>
        assertMutantRejected(() => {
          const p = clone()
          ;(p.part_1_transfer_spectral_audit.k4_periodic_z2 as { pos_beta_has_negative_t_shift: boolean }).pos_beta_has_negative_t_shift = false
          validateResultsPayload(p, exactK4Pos)
        }, 'hidden positive-beta negativity'),
    },
    {
      id: 'TD5',
      name: 'M5_pyramid_pos_beta_neg_flag_flipped',
      description: 'Hiding embedded pyramid T_inv negativity at beta > 0 rejected',
      run: () =>
        assertMutantRejected(() => {
          const p = clone()
          ;(p.part_1_transfer_spectral_audit.embedded_pyramid_z2 as { pos_beta_has_negative_t_inv: boolean }).pos_beta_has_negative_t_inv = false
          validateResultsPayload(p, exactK4Pos)
        }, 'hidden pyramid negativity'),
    },
    {
      id: 'TD6',
      name: 'M6_su2_odd_slab_neg_beta_sign_flipped',
      description: 'Flipping SU(2) odd-slab beta=-1 minimum eigenvalue to positive rejected',
      run: () =>
        assertMutantRejected(() => {
          const p = clone()
          ;(p.part_1_transfer_spectral_audit.su2_triangular_slab.rows[1] as { odd_slab_pw_j1_t_shift_min_eig: number }).odd_slab_pw_j1_t_shift_min_eig = 0.05
          validateResultsPayload(p, exactK4Pos)
        }, 'SU(2) odd slab sign flip'),
    },
    {
      id: 'TD7',
      name: 'M7_su2_pw_vs_quad_disagreement',
      description: 'Breaking Peter-Weyl vs 32-node Gauss-Legendre cross-check tolerance rejected',
      run: () =>
        assertMutantRejected(() => {
          const p = clone()
          ;(p.part_1_transfer_spectral_audit.su2_triangular_slab.rows[5] as { pw_vs_quad_top3_max_diff: number }).pw_vs_quad_top3_max_diff = 1e-3
          validateResultsPayload(p, exactK4Pos)
        }, 'SU(2) dual-method disagreement'),
    },
    {
      id: 'TD8',
      name: 'M8_su2_ldlt_zero_pivot_tamper',
      description: 'Setting a dual LDL^T pivot d_num[0] = 0 in SU(2) certificate rejected by TS BigInt LDL^T',
      run: () =>
        assertMutantRejected(() => {
          const p = clone()
          ;(p.part_2_paired_even_lag_sdp_and_mc.rows[0]!.su2_direct_r2_cert.blocks[0]!.d_num as number[])[0] = 0
          validateResultsPayload(p, exactK4Pos)
        }, 'zero LDL^T pivot'),
    },
    {
      id: 'TD9',
      name: 'M9_su2_dual_bound_num_tamper',
      description: 'Tampering bound_num by +1 in SU(2) dual certificate rejected by exact BigInt check',
      run: () =>
        assertMutantRejected(() => {
          const p = clone()
          const c = p.part_2_paired_even_lag_sdp_and_mc.rows[0]!.su2_direct_r2_cert as { bound_num: string }
          c.bound_num = (BigInt(c.bound_num) + 1n).toString()
          validateResultsPayload(p, exactK4Pos)
        }, 'SU(2) dual bound tamper'),
    },
    {
      id: 'TD10',
      name: 'M10_su3_dual_l_factor_tamper',
      description: 'Perturbing L factor entry in SU(3) 4-block LDL^T certificate rejected',
      run: () =>
        assertMutantRejected(() => {
          const p = clone()
          const blk = p.part_2_paired_even_lag_sdp_and_mc.rows[1]!.su3_direct_r2_cert.blocks[3]!
          ;(blk.l_num[1] as number[])[0]! += 500
          validateResultsPayload(p, exactK4Pos)
        }, 'SU(3) L factor tamper'),
    },
    {
      id: 'TD11',
      name: 'M11_drop_h_even_1_block_from_sdp',
      description: 'Omitting shifted 2x2 H_even^(1) block from SU(2) SDP spec rejected',
      run: () =>
        assertMutantRejected(() => {
          const p = clone()
          const row = p.part_2_paired_even_lag_sdp_and_mc.rows[0]!
          const spec = row.su2_direct_r2_spec as unknown as { blocks: SparseBlockSpec[] }
          const cert = row.su2_direct_r2_cert as unknown as { blocks: CertBlock[] }
          const idx = spec.blocks.findIndex(b => b.name === 'even_lag_h_even_1_2x2')
          spec.blocks.splice(idx, 1)
          cert.blocks.splice(idx, 1)
          validateResultsPayload(p, exactK4Pos)
        }, 'omitted H_even^(1) block'),
    },
    {
      id: 'TD12',
      name: 'M12_trivial_r2_equals_one_rejected',
      description: 'Claiming trivial r_2 = 1 (zero decay gap) rejected',
      run: () =>
        assertMutantRejected(() => {
          const p = clone()
          const row = p.part_2_paired_even_lag_sdp_and_mc.rows[2] as { su2_r2_num: number; su2_r2_den: number; su2_r2_upper: number }
          row.su2_r2_num = row.su2_r2_den
          row.su2_r2_upper = 1.0
          validateResultsPayload(p, exactK4Pos)
        }, 'trivial r_2 = 1'),
    },
    {
      id: 'TD13',
      name: 'M13_broken_heven1_sdp_control_bypassed',
      description: 'Bypassing broken H_even^(1) infeasible SDP negative control rejected',
      run: () =>
        assertMutantRejected(() => {
          const p = clone()
          ;(p.part_2_paired_even_lag_sdp_and_mc as { broken_heven1_sdp_infeasible: boolean }).broken_heven1_sdp_infeasible = false
          validateResultsPayload(p, exactK4Pos)
        }, 'broken H_even^(1) SDP control'),
    },
    {
      id: 'TD14',
      name: 'M14_broken_mc_shift_control_bypassed',
      description: 'Bypassing shifted broken live-MC negative control rejected',
      run: () =>
        assertMutantRejected(() => {
          const p = clone()
          ;(p.part_2_paired_even_lag_sdp_and_mc as { all_mc_broken_shift_fail: boolean }).all_mc_broken_shift_fail = false
          validateResultsPayload(p, exactK4Pos)
        }, 'broken MC shift control'),
    },
  ]

  const summary = await runMutantSuite(mutants)
  assert(summary.survived === 0 && summary.killed === mutants.length, 'All live mutants must be killed')
  return summary.killed
}

async function main(): Promise<void> {
  const smokePath = resolve(REPO_ROOT, 'code/compute/physics/twoslice-d4-transfer-positivity-rust/results-smoke.json')
  const fullPath = resolve(REPO_ROOT, 'code/compute/physics/twoslice-d4-transfer-positivity-rust/results-full.json')
  assert(existsSync(smokePath), 'results-smoke.json must exist')
  assert(existsSync(fullPath), 'results-full.json must exist')

  const smoke = JSON.parse(readFileSync(smokePath, 'utf8')) as ResultsPayload
  const full = JSON.parse(readFileSync(fullPath, 'utf8')) as ResultsPayload
  assert(smoke.mode === 'smoke', `Expected smoke mode, got ${smoke.mode}`)
  assert(full.mode === 'full', `Expected full mode, got ${full.mode}`)

  const exactK4Pos = computeExactK4Z2KernelTs(1n, 2n)
  validateResultsPayload(smoke, exactK4Pos)
  validateResultsPayload(full, exactK4Pos)
  verifyRefutoPresetsAndLeanModule()

  const mutantsKilled = await runLiveMutants(full, exactK4Pos)

  console.log('========================================================================')
  console.log('TWO-SLICE D4 TRANSFER POSITIVITY & EVEN-LAG 0++ SDP LAB: PASS')
  console.log('========================================================================')
  console.log('k4_exact_bigint_kernel_ts_vs_rust: 64/64 entries bit-identical (e_3-e_4 = -4147200 < 0, e_3+e_4 = +82949508 > 0)')
  console.log('part_1_spectral_audit: K4/Q3 T_shift & 5-site pyramid T_inv indefinite at ALL beta != 0 (including +2.0, +4.0); pyramid T_{R_1}=P*T_inv PSD; T_2=T^dag T PSD across all 9 betas')
  console.log(`part_2_even_lag_sdp_certs: 6/6 BigInt LDL^T dual certs (SU(2) + SU(3), beta in {0.5, 1.0, 2.0}) verified bit-identically with 3x3 H_even^(0) & 2x2 H_even^(1) enforced in primal (staggered resolved: ${full.part_2_paired_even_lag_sdp_and_mc.staggered_resolved_channel_count}/${full.part_2_paired_even_lag_sdp_and_mc.staggered_total_channel_count})`)
  console.log(`refuto_presets_verified: default=${DEFAULT_AUDIT_MODULES.length}, flagships=${FLAGSHIP_AUDIT_MODULES.length}, recent=${RECENT_AUDIT_MODULES.length}, new_lean_static_errors=0`)
  console.log(`mutants_killed: ${mutantsKilled}/${mutantsKilled}`)
  console.log(`assertions_passed: ${assertionCount}`)
}

main().catch(err => {
  console.error(err instanceof Error ? err.message : String(err))
  process.exit(1)
})
