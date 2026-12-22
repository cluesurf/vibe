#!/usr/bin/env tsx
// =================================================================================================
// FAIL-CLOSED VERIFIER: DUAL-AOD qLDPC SHOOTOUT VS IBM [[288, 12, 18]]_2, 2T x Z_8 F_3 DISTANCE,
// AND QUANTITATIVE RS1 Z_3^B BULK-SPLIT 5D SU(5) PHENOMENOLOGY AUDIT
// =================================================================================================
//
// Strictly offline, strictly deterministic (zero Math.random, zero wall-clock timestamps on stdout
// so back-to-back runs are bit-identical), fail-closed across cryptographic SHA-256 verification of
// results-smoke.json and results-full.json, independent TS GF(2) & GF(3) matrix and stabilizer-
// rowspace checks, 100%-layer Separated-Lane Dual-AOD 0-crossing / 0-bystander / 0-collision /
// 0-midflight-collision audits, independent Rb-87 16-pt Gauss-Legendre heating & timing cross-checks,
// independent RS1 EWPT/eps_K/LHC/NDA/LZP recomputation, Lean 4.35.0 static hygiene + leak scan,
// and 11 live perturbed-computation mutants via runMutantSuite.
// =================================================================================================

import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')

const ARGS = new Set(process.argv.slice(2))
const ALLOW_SMOKE = ARGS.has('--allow-smoke')

interface ExactDistanceSectorJson {
  readonly sector: string
  readonly bnb_lb: number
  readonly bnb_exhausted_up_to: number
  readonly bnb_nodes: number
  readonly stern2_isd_ub: number
  readonly certified_ub: number
  readonly exact_certified: boolean
  readonly witness_weight: number
  readonly witness_check_defects: number
  readonly witness_dual_nonzero: boolean
  readonly witness_support: readonly (readonly [number, number])[]
}

interface ExactDistanceCodeJson {
  readonly code_id: string
  readonly modulus: number
  readonly n_data: number
  readonly k_logical: number
  readonly d_x: ExactDistanceSectorJson
  readonly d_z: ExactDistanceSectorJson
  readonly d_min_lb: number
  readonly d_min_ub: number
  readonly d_min_exact: boolean
  readonly status_note: string
}

interface CompiledAodBatchJson {
  readonly batch_index: number
  readonly move_count: number
  readonly rms_dist_um: number
  readonly rms_dx_um: number
  readonly rms_dy_um: number
  readonly max_dist_um: number
  readonly crossings_verified: number
  readonly bystander_pickups_verified: number
  readonly moves_xy: readonly (readonly [number, number, number, number])[]
}

interface CompiledDualAodSlotJson {
  readonly slot_index: number
  readonly array0: CompiledAodBatchJson
  readonly array1: CompiledAodBatchJson | null
  readonly src_collisions_verified: number
  readonly dst_collisions_verified: number
  readonly midflight_collisions_verified: number
  readonly min_inter_aod_clearance_um: number
  readonly total_crossings_verified: number
  readonly total_bystanders_verified: number
}

interface CompiledDualLayerScheduleJson {
  readonly sector: string
  readonly layer_index: number
  readonly edge_count: number
  readonly single_aod_batches: number
  readonly dual_aod_slots: number
  readonly total_crossings: number
  readonly total_bystander_pickups: number
  readonly total_inter_aod_collisions: number
  readonly total_midflight_collisions: number
  readonly min_inter_aod_clearance_um: number
  readonly slots: readonly CompiledDualAodSlotJson[]
}

interface DualAodCompilationJson {
  readonly code_id: string
  readonly layout_name: string
  readonly modulus: number
  readonly n_data: number
  readonly k_logical: number
  readonly n_atoms_dedicated: number
  readonly girth_hx: number
  readonly girth_hz: number
  readonly grid_spacing_um: number
  readonly dual_aod_lane_offset_pitch: number
  readonly dual_aod_min_clearance_required_um: number
  readonly x_layers: number
  readonly z_layers: number
  readonly single_aod_x_batches: number
  readonly single_aod_z_batches: number
  readonly single_aod_total_batches: number
  readonly dual_aod_x_slots: number
  readonly dual_aod_z_slots: number
  readonly dual_aod_total_slots: number
  readonly dual_vs_single_slot_ratio: number
  readonly total_crossings_verified: number
  readonly total_bystander_pickups_verified: number
  readonly total_inter_aod_collisions_verified: number
  readonly total_midflight_collisions_verified: number
  readonly min_inter_aod_clearance_um: number
  readonly total_edges_scheduled: number
  readonly occupied_sites_xy: readonly (readonly [number, number])[]
  readonly layer_schedules: readonly CompiledDualLayerScheduleJson[]
}

interface DualAodNegativeControlJson {
  readonly injected_intra_crossing_detected: number
  readonly injected_bystander_pickup_detected: number
  readonly injected_inter_aod_src_collision_detected: number
  readonly injected_inter_aod_dst_collision_detected: number
  readonly injected_midflight_headon_collision_detected: number
  readonly injected_midflight_headon_min_clearance_um: number
  readonly all_negative_controls_caught: boolean
}

interface PhysicalAodTimingJson {
  readonly schedule_mode: string
  readonly sequential_slots_per_round: number
  readonly mean_slot_shuttle_time_us: number
  readonly heating_phonons_per_atom_per_round: number
  readonly p_heat_per_round: number
  readonly p_idle_per_round: number
  readonly p_transport_per_round: number
  readonly round_time_us: number
  readonly cycle_time_ms: number
  readonly physical_clock_hz: number
}

interface AodShootoutRowJson {
  readonly regime_id: string
  readonly code_id: string
  readonly modulus: number
  readonly n_data: number
  readonly n_atoms_dedicated: number
  readonly k_logical: number
  readonly k_qubit_equiv: number
  readonly rounds_per_cycle: number
  readonly shots: number
  readonly schedule_mode: string
  readonly timing: PhysicalAodTimingJson
  readonly hx_failures: number
  readonly hz_failures: number
  readonly joint_failures: number
  readonly joint_p1_per_cycle: number
  readonly joint_p1_wilson95_lo: number
  readonly joint_p1_wilson95_hi: number
  readonly joint_p1_one_sided_95_upper: number
  readonly is_zero_failure_bound: boolean
  readonly cycles_per_atom_dedicated: number
  readonly lifetime_per_atom_dedicated_s: number
}

interface Rs1MkkScanPointJson {
  readonly label: string
  readonly m_kk_tev: number
  readonly l_warp: number
  readonly m_kk_gluon_pp_tev: number
  readonly m_kk_xy_mp_tev: number
  readonly m_kk_graviton_tev: number
  readonly s_rs1_tree: number
  readonly t_bare_tree: number
  readonly t_custodial_tree: number
  readonly delta_chi2_bare_st: number
  readonly delta_chi2_custodial_tree_st: number
  readonly delta_chi2_custodial_with_1loop_dt005: number
  readonly passes_bare_st_95cl: boolean
  readonly passes_custodial_tree_st_95cl: boolean
  readonly passes_custodial_1loop_st_95cl: boolean
  readonly delta_gbl_over_gbl_bare_c7_24: number
  readonly delta_gbl_over_gbl_bare_c0: number
  readonly delta_gbl_over_gbl_custodial_plr: number
  readonly passes_zbbl_bare_c7_24: boolean
  readonly passes_zbbl_bare_c0: boolean
  readonly passes_zbbl_custodial_plr: boolean
  readonly im_c4k_anarchic_y3_tev_inv2: number
  readonly im_c4k_anarchic_y1_tev_inv2: number
  readonly im_c4k_split10_p11_anarchic_phase_tev_inv2: number
  readonly ratio_epsk_anarchic_y3_to_bound: number
  readonly ratio_epsk_anarchic_y1_to_bound: number
  readonly ratio_epsk_split10_p11_to_bound: number
  readonly passes_epsk_anarchic_y3: boolean
  readonly passes_epsk_anarchic_y1: boolean
  readonly passes_epsk_split10_p11_anarchic: boolean
  readonly required_flavor_alignment_suppression_y3: number
  readonly passes_lhc_kk_gluon_5p5_tev: boolean
  readonly passes_lhc_kk_graviton_4p8_tev: boolean
  readonly nda_5d_gauge_loop_su5: number
  readonly nda_5d_lambda_over_k_su5: number
  readonly nda_5d_n_kk_below_m5: number
  readonly lightest_z3b_exotic_mass_tev: number
  readonly passes_all_custodial_anarchic_y3_simultaneously: boolean
}

interface Rs1PhenomenologyAuditJson {
  readonly baseline_l5: number
  readonly baseline_m_kk_tev: number
  readonly baseline_k_pi_r: number
  readonly dual_method_zbbl_integral_max_rel_err: number
  readonly dual_method_r4_integral_max_rel_err: number
  readonly utfit_im_c4k_bound_tev_inv2: number
  readonly min_m_kk_bare_st_95cl_tev: number
  readonly min_m_kk_custodial_s_alone_95cl_tev: number
  readonly min_m_kk_custodial_st_tree_95cl_tev: number
  readonly min_m_kk_zbbl_bare_c0_tev: number
  readonly min_m_kk_lhc_kk_gluon_tev: number
  readonly min_m_kk_epsk_anarchic_y3_tev: number
  readonly min_m_kk_epsk_anarchic_y1_tev: number
  readonly min_m_kk_epsk_split10_p11_anarchic_tev: number
  readonly min_m_kk_simultaneous_custodial_anarchic_y3_tev: number
  readonly required_flavor_alignment_at_3p46_tev_y3: number
  readonly max_reheating_temp_if_charged_lzp_gev: number
  readonly scan_points: readonly Rs1MkkScanPointJson[]
}

interface FullPayloadJson {
  readonly module: string
  readonly mode: string
  readonly shots_per_point: number
  readonly parameter_disclosure: {
    readonly k_continuous: number
    readonly k_discrete: number
    readonly continuous_parameters: readonly string[]
    readonly discrete_parameters: readonly string[]
  }
  readonly part1a_distance_certifications: readonly ExactDistanceCodeJson[]
  readonly part1b_dual_aod_compilations: readonly DualAodCompilationJson[]
  readonly part1b_dual_aod_negative_controls: DualAodNegativeControlJson
  readonly part1b_regime2_single_vs_dual_aod: readonly AodShootoutRowJson[]
  readonly part1b_regime3_single_vs_dual_aod: readonly AodShootoutRowJson[]
  readonly part2_rs1_z3b_su5_phenomenology: Rs1PhenomenologyAuditJson
  readonly payload_sha256: string
}

// =================================================================================================
// INDEPENDENT DUAL-METHOD TS VERIFICATION FUNCTIONS
// =================================================================================================

function cmpNum(a: number, b: number): number {
  return a < b ? -1 : a > b ? 1 : 0
}

function verifyPayloadSha256Ts(rawJson: string, expectedSha: string): boolean {
  const target = `"payload_sha256": "${expectedSha}"`
  if (!rawJson.includes(target)) return false
  const blanked = rawJson.replace(target, `"payload_sha256": ""`)
  const recomputed = createHash('sha256').update(blanked, 'utf8').digest('hex')
  return recomputed === expectedSha
}

function countCrossedAodViolationsTs(
  moves: readonly (readonly [number, number, number, number])[],
): number {
  let violations = 0
  for (let i = 0; i < moves.length; i += 1) {
    const a = moves[i]!
    for (let j = i + 1; j < moves.length; j += 1) {
      const b = moves[j]!
      if (cmpNum(a[0], b[0]) !== cmpNum(a[2], b[2]) || cmpNum(a[1], b[1]) !== cmpNum(a[3], b[3])) {
        violations += 1
      }
    }
  }
  return violations
}

function countBystanderPickupsTs(
  moves: readonly (readonly [number, number, number, number])[],
  occupiedSet: ReadonlySet<string>,
): number {
  const xActive = new Set<number>()
  const yActive = new Set<number>()
  const batchSrc = new Set<string>()
  for (const [sx, sy] of moves) {
    xActive.add(sx)
    yActive.add(sy)
    batchSrc.add(`${sx},${sy}`)
  }
  let pickups = 0
  for (const x of xActive) {
    for (const y of yActive) {
      const k = `${x},${y}`
      if (occupiedSet.has(k) && !batchSrc.has(k)) pickups += 1
    }
  }
  return pickups
}

function countInterAodCollisionsTs(
  a: readonly (readonly [number, number, number, number])[],
  b: readonly (readonly [number, number, number, number])[],
): { readonly srcColl: number; readonly dstColl: number } {
  const srcA = new Set<string>(a.map((m) => `${m[0]},${m[1]}`))
  const dstA = new Set<string>(a.map((m) => `${m[2]},${m[3]}`))
  let srcColl = 0
  let dstColl = 0
  for (const m of b) {
    if (srcA.has(`${m[0]},${m[1]}`)) srcColl += 1
    if (dstA.has(`${m[2]},${m[3]}`)) dstColl += 1
  }
  return { srcColl, dstColl }
}

function minContinuousSegmentDistancePitchTs(
  a0: readonly [number, number],
  a1: readonly [number, number],
  b0: readonly [number, number],
  b1: readonly [number, number],
): number {
  const rx0 = a0[0] - b0[0]
  const ry0 = a0[1] - b0[1]
  const vx = a1[0] - a0[0] - (b1[0] - b0[0])
  const vy = a1[1] - a0[1] - (b1[1] - b0[1])
  const vv = vx * vx + vy * vy
  const sStar = vv > 1e-18 ? Math.max(0, Math.min(1, -(rx0 * vx + ry0 * vy) / vv)) : 0
  return Math.hypot(rx0 + sStar * vx, ry0 + sStar * vy)
}

function separatedLaneSegmentsTs(
  m: readonly [number, number, number, number],
  delta: number,
): readonly (readonly [readonly [number, number], readonly [number, number]])[] {
  const [sx, sy, dx, dy] = m
  const p0: [number, number] = [sx, sy]
  const p1: [number, number] = [sx + delta, sy + delta]
  const p2: [number, number] = [dx + delta, sy + delta]
  const p3: [number, number] = [dx + delta, dy + delta]
  const p4: [number, number] = [dx, dy]
  return [
    [p0, p1],
    [p1, p2],
    [p2, p3],
    [p3, p4],
  ]
}

function verifyMidflightDualAodClearanceTs(
  a: readonly (readonly [number, number, number, number])[],
  b: readonly (readonly [number, number, number, number])[],
  delta0: number,
  delta1: number,
  pitchUm: number,
  minClearanceUm: number,
): { readonly midColl: number; readonly minClearUm: number } {
  const minPitch = minClearanceUm / pitchUm - 1e-9
  let midColl = 0
  let minDistPitch = Number.POSITIVE_INFINITY
  for (const m0 of a) {
    const segs0 = separatedLaneSegmentsTs(m0, delta0)
    for (const m1 of b) {
      const segs1 = separatedLaneSegmentsTs(m1, delta1)
      let pairMin = Number.POSITIVE_INFINITY
      for (let seg = 0; seg < 4; seg += 1) {
        const d = minContinuousSegmentDistancePitchTs(
          segs0[seg]![0],
          segs0[seg]![1],
          segs1[seg]![0],
          segs1[seg]![1],
        )
        if (d < pairMin) pairMin = d
      }
      if (pairMin < minDistPitch) minDistPitch = pairMin
      if (pairMin < minPitch) midColl += 1
    }
  }
  return {
    midColl,
    minClearUm: Number.isFinite(minDistPitch) ? minDistPitch * pitchUm : pitchUm,
  }
}

function buildIbmBb288Gf2MatricesTs(): {
  readonly hxRows: readonly (readonly number[])[]
  readonly hzRows: readonly (readonly number[])[]
} {
  const ell = 12
  const m = 12
  const half = ell * m
  const idx = (a: number, b: number): number => (((a % ell) + ell) % ell) * m + (((b % m) + m) % m)
  const aShifts: readonly [number, number][] = [
    [3, 0],
    [0, 2],
    [0, 7],
  ]
  const bShifts: readonly [number, number][] = [
    [0, 3],
    [1, 0],
    [2, 0],
  ]
  const hxRows: number[][] = []
  const hzRows: number[][] = []
  for (let a = 0; a < ell; a += 1) {
    for (let b = 0; b < m; b += 1) {
      const rx: number[] = []
      const rz: number[] = []
      for (const [da, db] of aShifts) {
        rx.push(idx(a + da, b + db))
        rz.push(half + idx(a - da, b - db))
      }
      for (const [da, db] of bShifts) {
        rx.push(half + idx(a + da, b + db))
        rz.push(idx(a - da, b - db))
      }
      hxRows.push(rx)
      hzRows.push(rz)
    }
  }
  return { hxRows, hzRows }
}

function buildHurwitz2TTableTs(): { readonly mul: number[][]; readonly inv: number[] } {
  const doubled: [number, number, number, number][] = [
    [2, 0, 0, 0],
    [0, 2, 0, 0],
    [0, 0, 2, 0],
    [0, 0, 0, 2],
    [-2, 0, 0, 0],
    [0, -2, 0, 0],
    [0, 0, -2, 0],
    [0, 0, 0, -2],
  ]
  for (const sw of [-1, 1]) {
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        for (const sz of [-1, 1]) {
          doubled.push([sw, sx, sy, sz])
        }
      }
    }
  }
  const key = (d: readonly [number, number, number, number]): string => d.join(',')
  const lookup = new Map<string, number>()
  for (let i = 0; i < 24; i += 1) lookup.set(key(doubled[i]!), i)

  const mul: number[][] = Array.from({ length: 24 }, () => new Array<number>(24).fill(0))
  for (let i = 0; i < 24; i += 1) {
    const [w1, x1, y1, z1] = doubled[i]!
    for (let j = 0; j < 24; j += 1) {
      const [w2, x2, y2, z2] = doubled[j]!
      const pw = (w1 * w2 - x1 * x2 - y1 * y2 - z1 * z2) / 2
      const px = (w1 * x2 + x1 * w2 + y1 * z2 - z1 * y2) / 2
      const py = (w1 * y2 - x1 * z2 + y1 * w2 + z1 * x2) / 2
      const pz = (w1 * z2 + x1 * y2 - y1 * x2 + z1 * w2) / 2
      const id = lookup.get(key([pw, px, py, pz]))
      if (id === undefined) throw new Error('2T closure failed')
      mul[i]![j] = id
    }
  }
  const inv: number[] = Array.from({ length: 24 }, (_, a) => mul[a]!.indexOf(0))
  return { mul, inv }
}

function build2TZ8Gf2MatricesTs(): {
  readonly hxRows: readonly (readonly number[])[]
  readonly hzRows: readonly (readonly number[])[]
} {
  const { mul, inv } = buildHurwitz2TTableTs()
  const m = 8
  const gOrd = 24 * m
  const idx = (u: number, r: number): number => u * m + (r % m)
  const aTerms: readonly [number, number][] = [
    [0, 0],
    [8, 3],
    [10, 3],
  ]
  const bTerms: readonly [number, number][] = [
    [0, 0],
    [19, 4],
    [23, 6],
  ]
  const hxRows: number[][] = []
  const hzRows: number[][] = []
  for (let u = 0; u < 24; u += 1) {
    for (let r = 0; r < m; r += 1) {
      const rx: number[] = []
      const rz: number[] = []
      for (const [au, ar] of aTerms) {
        rx.push(idx(mul[inv[au]!]![u]!, (r + m - ar) % m))
        rz.push(gOrd + idx(mul[au]![u]!, (r + ar) % m))
      }
      for (const [bu, br] of bTerms) {
        rx.push(gOrd + idx(mul[u]![inv[bu]!]!, (r + m - br) % m))
        rz.push(idx(mul[u]![bu]!, (r + br) % m))
      }
      hxRows.push(rx)
      hzRows.push(rz)
    }
  }
  return { hxRows, hzRows }
}

function build2TZ8Gf3MatricesTs(): {
  readonly hxRows: readonly (readonly [number, number][])[]
  readonly hzRows: readonly (readonly [number, number][])[]
} {
  const { mul, inv } = buildHurwitz2TTableTs()
  const m = 8
  const gOrd = 24 * m
  const idx = (u: number, r: number): number => u * m + (r % m)
  const aTerms: readonly [number, number, number][] = [
    [0, 0, 1],
    [2, 4, 1],
    [10, 3, 1],
  ]
  const bTerms: readonly [number, number, number][] = [
    [0, 0, 1],
    [9, 4, 1],
    [10, 4, 2],
  ]
  const hxRows: [number, number][][] = []
  const hzRows: [number, number][][] = []
  for (let u = 0; u < 24; u += 1) {
    for (let r = 0; r < m; r += 1) {
      const mx = new Map<number, number>()
      const mz = new Map<number, number>()
      for (const [au, ar, ac] of aTerms) {
        const cx = idx(mul[inv[au]!]![u]!, (r + m - ar) % m)
        mx.set(cx, ((mx.get(cx) ?? 0) + ac) % 3)
        const cz = gOrd + idx(mul[au]![u]!, (r + ar) % m)
        mz.set(cz, ((mz.get(cz) ?? 0) + 2 * ac) % 3)
      }
      for (const [bu, br, bc] of bTerms) {
        const cx = gOrd + idx(mul[u]![inv[bu]!]!, (r + m - br) % m)
        mx.set(cx, ((mx.get(cx) ?? 0) + bc) % 3)
        const cz = idx(mul[u]![bu]!, (r + br) % m)
        mz.set(cz, ((mz.get(cz) ?? 0) + bc) % 3)
      }
      const rx: [number, number][] = []
      for (const [c, v] of mx.entries()) if (v !== 0) rx.push([c, v])
      const rz: [number, number][] = []
      for (const [c, v] of mz.entries()) if (v !== 0) rz.push([c, v])
      rx.sort((a, b) => a[0] - b[0])
      rz.sort((a, b) => a[0] - b[0])
      hxRows.push(rx)
      hzRows.push(rz)
    }
  }
  return { hxRows, hzRows }
}

function countCssOrthogonalityDefectsGf2Ts(
  hxRows: readonly (readonly number[])[],
  hzRows: readonly (readonly number[])[],
  nCols: number,
): number {
  let defects = 0
  const rowVec = new Uint8Array(nCols)
  for (const rx of hxRows) {
    rowVec.fill(0)
    for (const c of rx) rowVec[c] = (rowVec[c] ?? 0) ^ 1
    for (const rz of hzRows) {
      let acc = 0
      for (const c of rz) acc ^= rowVec[c]!
      if (acc !== 0) defects += 1
    }
  }
  return defects
}

function countCssOrthogonalityDefectsGf3Ts(
  hxRows: readonly (readonly [number, number][])[],
  hzRows: readonly (readonly [number, number][])[],
  nCols: number,
): number {
  let defects = 0
  const rowVec = new Uint8Array(nCols)
  for (const rx of hxRows) {
    rowVec.fill(0)
    for (const [c, v] of rx) rowVec[c] = v
    for (const rz of hzRows) {
      let acc = 0
      for (const [c, v] of rz) acc += v * rowVec[c]!
      if (acc % 3 !== 0) defects += 1
    }
  }
  return defects
}

function countGf2SyndromeDefectsTs(
  rows: readonly (readonly number[])[],
  nCols: number,
  support: readonly (readonly [number, number])[],
): number {
  const vec = new Uint8Array(nCols)
  for (const [col, val] of support) {
    if (col < 0 || col >= nCols || (val & 1) === 0) return 999999
    vec[col] = 1
  }
  let defects = 0
  for (const row of rows) {
    let parity = 0
    for (const c of row) parity ^= vec[c]!
    if (parity !== 0) defects += 1
  }
  return defects
}

function gf2RankTs(rows: readonly (readonly number[])[], nCols: number): number {
  const nWords = Math.ceil(nCols / 64)
  const basis: { piv: number; row: BigUint64Array }[] = []
  for (const r of rows) {
    const vec = new BigUint64Array(nWords)
    for (const c of r) vec[c >> 6] = (vec[c >> 6] ?? 0n) ^ (1n << BigInt(c & 63))
    for (const b of basis) {
      if (((vec[b.piv >> 6] ?? 0n) & (1n << BigInt(b.piv & 63))) !== 0n) {
        for (let k = 0; k < nWords; k += 1) vec[k] = (vec[k] ?? 0n) ^ (b.row[k] ?? 0n)
      }
    }
    for (let c = 0; c < nCols; c += 1) {
      if (((vec[c >> 6] ?? 0n) & (1n << BigInt(c & 63))) !== 0n) {
        basis.push({ piv: c, row: vec })
        break
      }
    }
  }
  return basis.length
}

function isOutsideGf2RowspaceTs(
  hStabRows: readonly (readonly number[])[],
  nCols: number,
  support: readonly (readonly [number, number])[],
): boolean {
  const nWords = Math.ceil(nCols / 64)
  const makeRow = (cols: readonly number[]): BigUint64Array => {
    const w = new BigUint64Array(nWords)
    for (const c of cols) w[c >> 6] = (w[c >> 6] ?? 0n) ^ (1n << BigInt(c & 63))
    return w
  }
  const basis: { piv: number; row: BigUint64Array }[] = []
  const reduce = (vec: BigUint64Array): number => {
    for (const b of basis) {
      if (((vec[b.piv >> 6] ?? 0n) & (1n << BigInt(b.piv & 63))) !== 0n) {
        for (let k = 0; k < nWords; k += 1) vec[k] = (vec[k] ?? 0n) ^ (b.row[k] ?? 0n)
      }
    }
    for (let c = 0; c < nCols; c += 1) {
      if (((vec[c >> 6] ?? 0n) & (1n << BigInt(c & 63))) !== 0n) return c
    }
    return -1
  }
  for (const r of hStabRows) {
    const v = makeRow(r)
    const p = reduce(v)
    if (p >= 0) basis.push({ piv: p, row: v })
  }
  return reduce(makeRow(support.map(([c]) => c))) >= 0
}

function countGf3SyndromeDefectsTs(
  rows: readonly (readonly [number, number][])[],
  nCols: number,
  support: readonly (readonly [number, number])[],
): number {
  const vec = new Uint8Array(nCols)
  for (const [col, val] of support) {
    const m = ((val % 3) + 3) % 3
    if (col < 0 || col >= nCols || m === 0) return 999999
    vec[col] = m
  }
  let defects = 0
  for (const row of rows) {
    let acc = 0
    for (const [c, v] of row) acc += v * vec[c]!
    if (acc % 3 !== 0) defects += 1
  }
  return defects
}

function isOutsideGf3RowspaceTs(
  hStabRows: readonly (readonly [number, number][])[],
  nCols: number,
  support: readonly (readonly [number, number])[],
): boolean {
  const makeRow = (entries: readonly (readonly [number, number])[]): Uint8Array => {
    const v = new Uint8Array(nCols)
    for (const [c, val] of entries) v[c] = (v[c]! + ((val % 3) + 3)) % 3
    return v
  }
  const basis: { piv: number; row: Uint8Array }[] = []
  const reduce = (vec: Uint8Array): number => {
    for (const b of basis) {
      const f = vec[b.piv]!
      if (f !== 0) {
        const sub = f === 1 ? 2 : 1
        for (let k = b.piv; k < nCols; k += 1) {
          const bk = b.row[k]!
          if (bk !== 0) vec[k] = (vec[k]! + sub * bk) % 3
        }
      }
    }
    for (let c = 0; c < nCols; c += 1) {
      const vc = vec[c]!
      if (vc !== 0) {
        if (vc === 2) {
          for (let k = c; k < nCols; k += 1) vec[k] = (vec[k]! * 2) % 3
        }
        return c
      }
    }
    return -1
  }
  for (const r of hStabRows) {
    const v = makeRow(r)
    const p = reduce(v)
    if (p >= 0) basis.push({ piv: p, row: v })
  }
  return reduce(makeRow(support)) >= 0
}

const TWO_PI = 2 * Math.PI
const HBAR_J_S = 1.054571817e-34
const K_BOLTZMANN_J_K = 1.380649e-23
const M_RB87_KG = 86.909180527 * 1.6605390666e-27
const TRAP_DEPTH_KELVIN = 1.0e-3
const NOMINAL_TRAP_FREQ_HZ = 50000
const INITIAL_THERMAL_PHONONS = 0.15
const RECOIL_DEPHASING_PER_PHONON = 2.5e-4
const RYDBERG_GATE_DURATION_S = 0.5e-6
const MID_CIRCUIT_READOUT_S = 500.0e-6
const RESERVOIR_RELOAD_OVERHEAD_S = 150.0e-6

function buildGl16Ts(): { readonly nodes: readonly number[]; readonly weights: readonly number[] } {
  const n = 16
  const nodes = new Array<number>(n).fill(0)
  const weights = new Array<number>(n).fill(0)
  const m = (n + 1) >> 1
  for (let i = 0; i < m; i += 1) {
    let x = Math.cos((Math.PI * (i + 0.75)) / (n + 0.5))
    let dp = 0
    for (let it = 0; it < 40; it += 1) {
      let p0 = 1
      let p1 = x
      for (let k = 2; k <= n; k += 1) {
        const pk = ((2 * k - 1) * x * p1 - (k - 1) * p0) / k
        p0 = p1
        p1 = pk
      }
      dp = (n * (x * p1 - p0)) / (x * x - 1)
      const dx = p1 / dp
      x -= dx
      if (Math.abs(dx) < 1e-15) break
    }
    const w = 2 / ((1 - x * x) * dp * dp)
    nodes[i] = -x
    nodes[n - 1 - i] = x
    weights[i] = w
    weights[n - 1 - i] = w
  }
  return { nodes, weights }
}

function minJerkHeatingAnalyticTs(distanceM: number, shuttleTimeS: number, trapFreqHz: number): number {
  if (distanceM === 0) return 0
  const omega = TWO_PI * trapFreqHz
  const phi = omega * shuttleTimeS
  let jMagSq: number
  if (phi < 1e-3) {
    jMagSq = (phi * phi) / 3600
  } else {
    const half = 0.5 * phi
    const num = (phi * phi - 12) * Math.sin(half) + 6 * phi * Math.cos(half)
    const jMag = (2 * num) / (phi * phi * phi * phi)
    jMagSq = jMag * jMag
  }
  const coeff = (60 * distanceM) / shuttleTimeS
  return (M_RB87_KG / (2 * HBAR_J_S * omega)) * coeff * coeff * jMagSq
}

function minJerkHeatingArrayAveragedTs(
  glNodes: readonly number[],
  glWeights: readonly number[],
  distanceM: number,
  shuttleTimeS: number,
  trapFreqHz: number,
): number {
  if (distanceM === 0) return 0
  let acc = 0
  for (let i = 0; i < 16; i += 1) {
    const fLocal = trapFreqHz * (1 + 0.02 * glNodes[i]!)
    acc += 0.5 * glWeights[i]! * minJerkHeatingAnalyticTs(distanceM, shuttleTimeS, fLocal)
  }
  return acc
}

function heatingErrorFromPhononsTs(deltaNBar: number, trapFreqHz: number): number {
  const nMaxBound = (K_BOLTZMANN_J_K * TRAP_DEPTH_KELVIN) / (HBAR_J_S * TWO_PI * trapFreqHz)
  const nTotal = INITIAL_THERMAL_PHONONS + deltaNBar
  const pDephase = -Math.expm1(-RECOIL_DEPHASING_PER_PHONON * deltaNBar)
  const ratio = nMaxBound / nTotal
  const pEscape = ratio > 700 ? 0 : Math.exp(-ratio)
  return 1 - (1 - pDephase) * (1 - pEscape)
}

function recomputeAodTimingTs(
  glNodes: readonly number[],
  glWeights: readonly number[],
  comp: DualAodCompilationJson,
  dualAod: boolean,
  hasLoss: boolean,
  roundsPerCycle: number,
): {
  readonly heatingPhonons: number
  readonly pHeat: number
  readonly pIdle: number
  readonly pTrans: number
  readonly roundTimeUs: number
  readonly cycleTimeMs: number
  readonly clockHz: number
} {
  const readoutTimeS = MID_CIRCUIT_READOUT_S * (comp.modulus === 3 ? 1.5 : 1.0)
  const reloadTimeS = hasLoss ? RESERVOIR_RELOAD_OVERHEAD_S : 0
  const nAncTotal = Math.max(1, comp.n_atoms_dedicated - comp.n_data)
  const pitchM = comp.grid_spacing_um * 1e-6
  const laneShiftDistM = Math.SQRT2 * comp.dual_aod_lane_offset_pitch * pitchM

  const slotsSegments: [number, number][][][] = []
  for (const layer of comp.layer_schedules) {
    for (const sl of layer.slots) {
      if (dualAod) {
        if (sl.array1) {
          const w0 = sl.array0.move_count / nAncTotal
          const w1 = sl.array1.move_count / nAncTotal
          const segs: [number, number][][] = [[
            [laneShiftDistM, w0],
            [laneShiftDistM, w1],
          ]]
          const dx0 = sl.array0.rms_dx_um * 1e-6
          const dx1 = sl.array1.rms_dx_um * 1e-6
          if (dx0 > 0 || dx1 > 0) segs.push([[dx0, w0], [dx1, w1]])
          const dy0 = sl.array0.rms_dy_um * 1e-6
          const dy1 = sl.array1.rms_dy_um * 1e-6
          if (dy0 > 0 || dy1 > 0) segs.push([[dy0, w0], [dy1, w1]])
          segs.push([[laneShiftDistM, w0], [laneShiftDistM, w1]])
          slotsSegments.push(segs)
        } else {
          slotsSegments.push([[[sl.array0.rms_dist_um * 1e-6, sl.array0.move_count / nAncTotal]]])
        }
      } else {
        slotsSegments.push([[[sl.array0.rms_dist_um * 1e-6, sl.array0.move_count / nAncTotal]]])
        if (sl.array1) {
          slotsSegments.push([[[sl.array1.rms_dist_um * 1e-6, sl.array1.move_count / nAncTotal]]])
        }
      }
    }
  }

  const invPhi = (Math.sqrt(5) - 1) / 2
  const optSegTime = (terms: readonly [number, number][]): number => {
    const obj = (tS: number): number => {
      let heat = 0
      for (const [distM, wFrac] of terms) {
        if (distM > 0) {
          const dn = minJerkHeatingArrayAveragedTs(glNodes, glWeights, distM, tS, NOMINAL_TRAP_FREQ_HZ)
          heat += wFrac * RECOIL_DEPHASING_PER_PHONON * (2 * dn)
        }
      }
      return heat + (2 * tS) / 1.5
    }
    let bestT = 120e-6
    let bestV = Number.POSITIVE_INFINITY
    for (let i = 0; i <= 48; i += 1) {
      const t = 10e-6 * Math.pow(1600 / 10, i / 48)
      const v = obj(t)
      if (v < bestV) {
        bestV = v
        bestT = t
      }
    }
    let lo = Math.max(bestT * 0.7, 8e-6)
    let hi = Math.min(bestT * 1.4, 2000e-6)
    for (let it = 0; it < 22; it += 1) {
      const c = hi - invPhi * (hi - lo)
      const d = lo + invPhi * (hi - lo)
      if (obj(c) < obj(d)) hi = d
      else lo = c
    }
    return 0.5 * (lo + hi)
  }

  let totalDn = 0
  let totalShuttleS = 0
  for (const segs of slotsSegments) {
    let slotOneWayS = 0
    for (const terms of segs) {
      const tSeg = optSegTime(terms)
      for (const [distM, wFrac] of terms) {
        if (distM > 0) {
          const dn = minJerkHeatingArrayAveragedTs(glNodes, glWeights, distM, tSeg, NOMINAL_TRAP_FREQ_HZ)
          totalDn += wFrac * (2 * dn)
        }
      }
      slotOneWayS += tSeg
    }
    totalShuttleS += 2 * slotOneWayS + RYDBERG_GATE_DURATION_S
  }

  const roundTimeS = totalShuttleS + 2 * readoutTimeS + reloadTimeS
  const pHeat = heatingErrorFromPhononsTs(totalDn, NOMINAL_TRAP_FREQ_HZ)
  const pIdle = -Math.expm1(-roundTimeS / 1.5)
  const pTrans = 1 - (1 - pHeat) * (1 - pIdle)
  const cycleTimeMs = roundsPerCycle * roundTimeS * 1e3
  return {
    heatingPhonons: totalDn,
    pHeat,
    pIdle,
    pTrans,
    roundTimeUs: roundTimeS * 1e6,
    cycleTimeMs,
    clockHz: 1000 / cycleTimeMs,
  }
}

function verifyShootoutRowPhysicsTs(
  glNodes: readonly number[],
  glWeights: readonly number[],
  comp: DualAodCompilationJson,
  row: AodShootoutRowJson,
): number {
  const t = row.timing
  const dualAod = row.schedule_mode === 'dual_crossed_aod_separated_lanes'
  const hasLoss = row.regime_id === 'regime3_stress_with_loss'
  const rec = recomputeAodTimingTs(glNodes, glWeights, comp, dualAod, hasLoss, row.rounds_per_cycle)
  const p1Eff = row.is_zero_failure_bound ? row.joint_p1_one_sided_95_upper : row.joint_p1_per_cycle
  const expectedCycAt = row.k_qubit_equiv / (row.n_atoms_dedicated * p1Eff)
  const expectedTau = expectedCycAt * (t.cycle_time_ms * 1e-3)
  const relErr = (a: number, b: number): number => Math.abs(a - b) / Math.max(Math.abs(b), 1e-15)
  return Math.max(
    relErr(t.heating_phonons_per_atom_per_round, rec.heatingPhonons),
    relErr(t.p_heat_per_round, rec.pHeat),
    relErr(t.p_idle_per_round, rec.pIdle),
    relErr(t.p_transport_per_round, rec.pTrans),
    relErr(t.round_time_us, rec.roundTimeUs),
    relErr(t.cycle_time_ms, rec.cycleTimeMs),
    relErr(t.physical_clock_hz, rec.clockHz),
    relErr(row.cycles_per_atom_dedicated, expectedCycAt),
    relErr(row.lifetime_per_atom_dedicated_s, expectedTau),
  )
}

function rs1FermionIrProfileSqTs(c: number, eps: number): number {
  const a = 1 - 2 * c
  if (Math.abs(a) < 1e-10) return -1 / Math.log(eps)
  if (a > 0) return a / (1 - Math.pow(eps, a))
  const p = -a
  const ep = Math.pow(eps, p)
  return (p * ep) / (1 - ep)
}

function rs1NonUniversalZbblIntegralTs(c: number, lWarp: number, eps: number): number {
  const fSq = rs1FermionIrProfileSqTs(c, eps)
  const p = 3 - 2 * c
  const epsP = Math.pow(eps, p)
  const intU2 = (1 - epsP) / p
  const intU2Ln = -(1 - epsP) / (p * p) - (epsP * Math.log(eps)) / p
  return fSq * (0.5 * (lWarp - 0.5) * intU2 + 0.5 * intU2Ln)
}

function evalRs1PointTs(
  mKkTev: number,
  lWarp: number,
  options: { readonly tSign?: number; readonly epsKExp?: number } = {},
): {
  readonly sTree: number
  readonly tBare: number
  readonly dChi2Bare: number
  readonly dChi2CustTree: number
  readonly deltaGbLBareC724: number
  readonly deltaGbLBareC0: number
  readonly imC4KY3: number
  readonly mGluon: number
} {
  const vTev = 246.22e-3
  const mzTev = 91.188e-3
  const cos2W = 1 - 0.23129
  const m2 = mKkTev * mKkTev
  const eps = Math.exp(-lWarp)
  const sTree = ((2 * Math.PI * vTev * vTev) / m2) * (1 - 1 / lWarp)
  const tSign = options.tSign ?? 1
  const tBare = tSign * ((Math.PI * vTev * vTev) / (2 * cos2W * m2)) * (lWarp - 1 + 1 / (2 * lWarp))
  const deltaGbLBareC724 = -((mzTev * mzTev) / m2) * rs1NonUniversalZbblIntegralTs(7 / 24, lWarp, eps)
  const deltaGbLBareC0 = -((mzTev * mzTev) / m2) * rs1NonUniversalZbblIntegralTs(0, lWarp, eps)
  const chi2 = (s: number, t: number): number => {
    const ds = (s - -0.01) / 0.07
    const dt = (t - 0.04) / 0.06
    const rho = 0.92
    return (ds * ds - 2 * rho * ds * dt + dt * dt) / (1 - rho * rho)
  }
  const gs2 = 4 * Math.PI * 0.0802
  const fProdY3 = (2 * 2.2e-3 * 4.5e-2) / (246.22 * 246.22 * 9)
  const c1 = 14 / 24
  const c2 = 15 / 24
  const r4 = (3 - c1 - c2) / ((3 - 2 * c1) * (3 - 2 * c2) * (4 - 2 * c1 - 2 * c2))
  const powDen = Math.pow(mKkTev, options.epsKExp ?? 2)
  const imC4KY3 = (gs2 / powDen) * lWarp * r4 * fProdY3 * 0.5
  return {
    sTree,
    tBare,
    dChi2Bare: chi2(sTree, tBare),
    dChi2CustTree: chi2(sTree, 0),
    deltaGbLBareC724,
    deltaGbLBareC0,
    imC4KY3,
    mGluon: 2.454 * mKkTev,
  }
}

function evalZ3BChargeTs(
  counts: readonly [number, number, number],
  qCharges: readonly [number, number, number] = [1, 8, 8],
): number {
  const s = counts[0] * qCharges[0] + counts[1] * qCharges[1] + counts[2] * qCharges[2]
  return ((s % 9) + 9) % 9
}

function checkAllFinite(value: unknown, path: string, badPaths: string[]): void {
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) badPaths.push(`${path}=${String(value)}`)
    return
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) checkAllFinite(value[i], `${path}[${i}]`, badPaths)
    return
  }
  if (value !== null && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) checkAllFinite(v, `${path}.${k}`, badPaths)
  }
}

// =================================================================================================
// MAIN FAIL-CLOSED GATE SUITE
// =================================================================================================

interface GateResult {
  readonly id: string
  readonly name: string
  readonly passed: boolean
  readonly detail: string
}

const gates: GateResult[] = []

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) throw new Error(msg)
}

async function runGate(id: string, name: string, fn: () => string | Promise<string>): Promise<void> {
  try {
    const detail = await fn()
    gates.push({ id, name, passed: true, detail })
  } catch (err) {
    gates.push({ id, name, passed: false, detail: err instanceof Error ? err.message : String(err) })
  }
}

async function main(): Promise<void> {
  const crateDir = resolve(REPO_ROOT, 'code/compute/physics/dual-aod-bb288-f3-distance-rs1-z3b-su5-rust')
  const smokePath = resolve(crateDir, 'results-smoke.json')
  const fullPath = resolve(crateDir, 'results-full.json')
  const activePath = ALLOW_SMOKE ? smokePath : fullPath

  assert(existsSync(smokePath), `Missing ${smokePath}`)
  assert(existsSync(activePath), `Missing ${activePath}`)

  const rawSmoke = readFileSync(smokePath, 'utf8')
  const smoke = JSON.parse(rawSmoke) as FullPayloadJson
  const rawFull = readFileSync(activePath, 'utf8')
  const payload = JSON.parse(rawFull) as FullPayloadJson

  // G01: Cryptographic SHA-256 & Finiteness Integrity
  await runGate('G01', 'Cryptographic SHA-256 & finiteness integrity (smoke + full)', () => {
    assert(smoke.module === 'dual-aod-bb288-f3-distance-rs1-z3b-su5', 'Unexpected smoke module')
    assert(payload.module === 'dual-aod-bb288-f3-distance-rs1-z3b-su5', 'Unexpected active module')
    assert(verifyPayloadSha256Ts(rawSmoke, smoke.payload_sha256), 'results-smoke.json SHA-256 mismatch')
    assert(verifyPayloadSha256Ts(rawFull, payload.payload_sha256), 'active JSON SHA-256 mismatch')
    if (!ALLOW_SMOKE) {
      assert(payload.mode === 'full' && payload.shots_per_point >= 300, 'Full mode must run >= 300 shots')
    }
    const bad: string[] = []
    checkAllFinite(smoke, 'smoke', bad)
    checkAllFinite(payload, 'full', bad)
    assert(bad.length === 0, `Non-finite fields: ${bad.join(', ')}`)
    assert(
      payload.parameter_disclosure.k_continuous > 0 && payload.parameter_disclosure.k_discrete > 0,
      'Missing parameter disclosure',
    )
    return `smoke SHA=${smoke.payload_sha256.slice(0, 12)} | active(${payload.mode}) SHA=${payload.payload_sha256.slice(0, 12)} | 0 non-finite`
  })

  // G02: Independent TS Matrix, CSS Orthogonality & Stabilizer-Rowspace Distance Witness Check
  await runGate('G02', 'Independent TS GF(2)/GF(3) matrix, CSS & logical witness check (BB288, 2TxZ8 F_3/F_2)', () => {
    const bb288Mat = buildIbmBb288Gf2MatricesTs()
    const f3Mat = build2TZ8Gf3MatricesTs()
    const f2Mat = build2TZ8Gf2MatricesTs()

    assert(countCssOrthogonalityDefectsGf2Ts(bb288Mat.hxRows, bb288Mat.hzRows, 288) === 0, 'BB288 H_X H_Z^T != 0')
    assert(288 - gf2RankTs(bb288Mat.hxRows, 288) - gf2RankTs(bb288Mat.hzRows, 288) === 12, 'BB288 k != 12')
    assert(countCssOrthogonalityDefectsGf3Ts(f3Mat.hxRows, f3Mat.hzRows, 384) === 0, '2TxZ8 F_3 H_X H_Z^T != 0 mod 3')
    assert(countCssOrthogonalityDefectsGf2Ts(f2Mat.hxRows, f2Mat.hzRows, 384) === 0, '2TxZ8 F_2 H_X H_Z^T != 0')

    const dF3 = payload.part1a_distance_certifications.find((c) => c.code_id === 'lifted_2t_z8_n384_k8_gf3_r12')!
    const dBb288 = payload.part1a_distance_certifications.find((c) => c.code_id === 'ibm_bb_288_12_18_r12')!
    const dF2 = payload.part1a_distance_certifications.find((c) => c.code_id === 'lifted_2t_z8_n384_k8_gf2_r12')!

    // Verify 2T x Z_8 F_3 witnesses
    assert(dF3.d_x.witness_support.length === dF3.d_x.certified_ub, '2TxZ8 F_3 d_X witness weight mismatch')
    assert(dF3.d_z.witness_support.length === dF3.d_z.certified_ub, '2TxZ8 F_3 d_Z witness weight mismatch')
    assert(countGf3SyndromeDefectsTs(f3Mat.hzRows, 384, dF3.d_x.witness_support) === 0, '2TxZ8 F_3 H_Z w_X != 0')
    assert(countGf3SyndromeDefectsTs(f3Mat.hxRows, 384, dF3.d_z.witness_support) === 0, '2TxZ8 F_3 H_X w_Z != 0')
    assert(isOutsideGf3RowspaceTs(f3Mat.hxRows, 384, dF3.d_x.witness_support), '2TxZ8 F_3 w_X in rowspace(H_X)')
    assert(isOutsideGf3RowspaceTs(f3Mat.hzRows, 384, dF3.d_z.witness_support), '2TxZ8 F_3 w_Z in rowspace(H_Z)')
    assert(dF3.d_x.bnb_lb <= dF3.d_x.certified_ub && dF3.d_z.bnb_lb <= dF3.d_z.certified_ub, 'Invalid F_3 distance bracket')

    // Verify IBM BB288 witnesses
    assert(dBb288.d_x.witness_support.length === dBb288.d_x.certified_ub, 'BB288 d_X witness weight mismatch')
    assert(dBb288.d_z.witness_support.length === dBb288.d_z.certified_ub, 'BB288 d_Z witness weight mismatch')
    assert(countGf2SyndromeDefectsTs(bb288Mat.hzRows, 288, dBb288.d_x.witness_support) === 0, 'BB288 H_Z w_X != 0')
    assert(countGf2SyndromeDefectsTs(bb288Mat.hxRows, 288, dBb288.d_z.witness_support) === 0, 'BB288 H_X w_Z != 0')
    assert(isOutsideGf2RowspaceTs(bb288Mat.hxRows, 288, dBb288.d_x.witness_support), 'BB288 w_X in rowspace(H_X)')
    assert(isOutsideGf2RowspaceTs(bb288Mat.hzRows, 288, dBb288.d_z.witness_support), 'BB288 w_Z in rowspace(H_Z)')
    assert(dBb288.d_x.certified_ub === 18 && dBb288.d_z.certified_ub === 18, `BB288 must find weight-18 logicals, got ${dBb288.d_x.certified_ub}/${dBb288.d_z.certified_ub}`)

    // Verify 2T x Z_8 F_2 witnesses
    assert(countGf2SyndromeDefectsTs(f2Mat.hzRows, 384, dF2.d_x.witness_support) === 0, '2TxZ8 F_2 H_Z w_X != 0')
    assert(countGf2SyndromeDefectsTs(f2Mat.hxRows, 384, dF2.d_z.witness_support) === 0, '2TxZ8 F_2 H_X w_Z != 0')
    assert(isOutsideGf2RowspaceTs(f2Mat.hxRows, 384, dF2.d_x.witness_support), '2TxZ8 F_2 w_X in rowspace(H_X)')
    assert(isOutsideGf2RowspaceTs(f2Mat.hzRows, 384, dF2.d_z.witness_support), '2TxZ8 F_2 w_Z in rowspace(H_Z)')
    if (!ALLOW_SMOKE) {
      assert(dF2.d_x.certified_ub === 16 && dF2.d_z.certified_ub === 16, '2TxZ8 F_2 must certify weight-16 logicals')
    }

    return `2TxZ8_F3 d_X=[${dF3.d_x.bnb_lb},${dF3.d_x.certified_ub}] d_Z=[${dF3.d_z.bnb_lb},${dF3.d_z.certified_ub}] (exact=${dF3.d_min_exact}) | BB288 d=[${dBb288.d_min_lb},${dBb288.d_min_ub}] | 2TxZ8_F2 d=[${dF2.d_min_lb},${dF2.d_min_ub}]`
  })

  // G03: Independent TS 100%-Layer Separated-Lane Dual-AOD Zero-Crossing, Zero-Bystander, Zero-Midflight-Collision & Edge-Coverage Audit
  await runGate('G03', 'Independent TS 100%-layer Separated-Lane Dual-AOD clearance & edge-coverage check', () => {
    assert(payload.part1b_dual_aod_compilations.length === 5, 'Expected 5 compiled Dual-AOD codes')
    const bb288Mat = buildIbmBb288Gf2MatricesTs()
    const f2Mat = build2TZ8Gf2MatricesTs()
    const f3Mat = build2TZ8Gf3MatricesTs()
    const expectedEdgesByCode = new Map<string, number>([
      ['ibm_bb_144_12_12_r12', 864],
      ['ibm_bb_288_12_18_r12', bb288Mat.hxRows.reduce((a, r) => a + r.length, 0) + bb288Mat.hzRows.reduce((a, r) => a + r.length, 0)],
      ['lifted_2t_z8_n384_k8_gf2_r12', f2Mat.hxRows.reduce((a, r) => a + r.length, 0) + f2Mat.hzRows.reduce((a, r) => a + r.length, 0)],
      ['lifted_2t_z8_n384_k8_gf3_r12', f3Mat.hxRows.reduce((a, r) => a + r.length, 0) + f3Mat.hzRows.reduce((a, r) => a + r.length, 0)],
      ['singleshot_4d_d2x2twist_v64_n384_k6_gf2', 3072],
    ])
    let totalSlots = 0
    let totalMoves = 0
    let globalMinClearUm = Number.POSITIVE_INFINITY
    for (const comp of payload.part1b_dual_aod_compilations) {
      assert(comp.total_crossings_verified === 0, `${comp.code_id} nonzero crossings`)
      assert(comp.total_bystander_pickups_verified === 0, `${comp.code_id} nonzero bystanders`)
      assert(comp.total_inter_aod_collisions_verified === 0, `${comp.code_id} nonzero inter-AOD endpoint collisions`)
      assert(comp.total_midflight_collisions_verified === 0, `${comp.code_id} nonzero mid-flight collisions`)
      assert(
        comp.min_inter_aod_clearance_um + 1e-9 >= comp.dual_aod_min_clearance_required_um,
        `${comp.code_id} min clearance ${comp.min_inter_aod_clearance_um} < ${comp.dual_aod_min_clearance_required_um}`,
      )
      assert(comp.layer_schedules.length === comp.x_layers + comp.z_layers, `${comp.code_id} missing exported layers`)
      const occ = new Set<string>(comp.occupied_sites_xy.map(([x, y]) => `${x},${y}`))
      let codeSlots = 0
      let codeMoves = 0
      for (const layer of comp.layer_schedules) {
        assert(layer.dual_aod_slots === Math.ceil(layer.single_aod_batches / 2), `${comp.code_id} slot count != ceil(B/2)`)
        let layerMoves = 0
        for (const slot of layer.slots) {
          assert(countCrossedAodViolationsTs(slot.array0.moves_xy) === 0, `${comp.code_id} array0 crossing`)
          assert(countBystanderPickupsTs(slot.array0.moves_xy, occ) === 0, `${comp.code_id} array0 bystander`)
          totalMoves += slot.array0.moves_xy.length
          codeMoves += slot.array0.moves_xy.length
          layerMoves += slot.array0.moves_xy.length
          if (slot.array1) {
            assert(countCrossedAodViolationsTs(slot.array1.moves_xy) === 0, `${comp.code_id} array1 crossing`)
            assert(countBystanderPickupsTs(slot.array1.moves_xy, occ) === 0, `${comp.code_id} array1 bystander`)
            const { srcColl, dstColl } = countInterAodCollisionsTs(slot.array0.moves_xy, slot.array1.moves_xy)
            assert(srcColl === 0 && dstColl === 0, `${comp.code_id} inter-AOD endpoint collision src=${srcColl} dst=${dstColl}`)
            const { midColl, minClearUm } = verifyMidflightDualAodClearanceTs(
              slot.array0.moves_xy,
              slot.array1.moves_xy,
              comp.dual_aod_lane_offset_pitch,
              -comp.dual_aod_lane_offset_pitch,
              comp.grid_spacing_um,
              comp.dual_aod_min_clearance_required_um,
            )
            assert(midColl === 0, `${comp.code_id} mid-flight collision count=${midColl}`)
            assert(minClearUm + 1e-9 >= comp.dual_aod_min_clearance_required_um, `${comp.code_id} TS minClearUm=${minClearUm}`)
            assert(
              Math.abs(minClearUm - slot.min_inter_aod_clearance_um) < 1e-9,
              `${comp.code_id} TS vs Rust clearance mismatch: ${minClearUm} vs ${slot.min_inter_aod_clearance_um}`,
            )
            if (minClearUm < globalMinClearUm) globalMinClearUm = minClearUm
            totalMoves += slot.array1.moves_xy.length
            codeMoves += slot.array1.moves_xy.length
            layerMoves += slot.array1.moves_xy.length
          }
          totalSlots += 1
          codeSlots += 1
        }
        assert(layerMoves === layer.edge_count, `${comp.code_id} layer move count ${layerMoves} != ${layer.edge_count}`)
      }
      assert(codeSlots === comp.dual_aod_total_slots, `${comp.code_id} slot count mismatch`)
      assert(codeMoves === comp.total_edges_scheduled, `${comp.code_id} total scheduled move count ${codeMoves} != ${comp.total_edges_scheduled}`)
      const expEdges = expectedEdgesByCode.get(comp.code_id)!
      assert(codeMoves === expEdges, `${comp.code_id} parity-check edge coverage ${codeMoves} != ${expEdges}`)
    }
    const bb288Comp = payload.part1b_dual_aod_compilations.find((c) => c.code_id === 'ibm_bb_288_12_18_r12')!
    const t2Comp = payload.part1b_dual_aod_compilations.find((c) => c.code_id === 'lifted_2t_z8_n384_k8_gf2_r12')!
    assert(bb288Comp.single_aod_total_batches === 24 && bb288Comp.dual_aod_total_slots === 12, 'BB288 must map 24->12')
    assert(bb288Comp.girth_hx === 6 && bb288Comp.girth_hz === 6, 'BB288 girth must be 6')
    const neg = payload.part1b_dual_aod_negative_controls
    assert(neg.all_negative_controls_caught, 'Negative controls must all trigger')
    assert(neg.injected_midflight_headon_collision_detected > 0 && neg.injected_midflight_headon_min_clearance_um < 1e-9, 'Mid-flight head-on negative control failed')
    return `100% layers verified: ${totalSlots} Dual-AOD slots / ${totalMoves} moves (0 crossings, 0 bystanders, 0 endpoint/midflight collisions, minClear=${globalMinClearUm.toFixed(2)}um) | BB288 24->12, 2TxZ8_GF2 ${t2Comp.single_aod_total_batches}->${t2Comp.dual_aod_total_slots}`
  })

  // G04: Independent TS Rb-87 16-pt GL Heating, Timing & Single-vs-Dual AOD Shootout Cross-Check
  await runGate('G04', 'Independent TS Rb-87 16-pt GL heating, timing & Single-vs-Dual AOD shootout cross-check', () => {
    const { nodes: glNodes, weights: glWeights } = buildGl16Ts()
    const compById = new Map<string, DualAodCompilationJson>(
      payload.part1b_dual_aod_compilations.map((c) => [c.code_id, c]),
    )
    const allRows = [
      ...payload.part1b_regime2_single_vs_dual_aod,
      ...payload.part1b_regime3_single_vs_dual_aod,
    ]
    assert(allRows.length === 20, `Expected 20 shootout rows, got ${allRows.length}`)
    let maxErr = 0
    for (const row of allRows) {
      const comp = compById.get(row.code_id)!
      const err = verifyShootoutRowPhysicsTs(glNodes, glWeights, comp, row)
      if (err > maxErr) maxErr = err
    }
    assert(maxErr < 1e-10, `TS heating/timing cross-check max rel err ${maxErr.toExponential(2)} >= 1e-10`)

    // Verify Separated-Lane Dual-AOD strictly reduces slot count while honestly paying full 4-segment overhead (zero free detours)
    for (const codeId of [
      'ibm_bb_144_12_12_r12',
      'ibm_bb_288_12_18_r12',
      'lifted_2t_z8_n384_k8_gf2_r12',
      'lifted_2t_z8_n384_k8_gf3_r12',
      'singleshot_4d_d2x2twist_v64_n384_k6_gf2',
    ]) {
      const sRow = payload.part1b_regime3_single_vs_dual_aod.find(
        (r) => r.code_id === codeId && r.schedule_mode === 'single_crossed_aod_zero_crossing',
      )!
      const dRow = payload.part1b_regime3_single_vs_dual_aod.find(
        (r) => r.code_id === codeId && r.schedule_mode === 'dual_crossed_aod_separated_lanes',
      )!
      assert(dRow.timing.sequential_slots_per_round < sRow.timing.sequential_slots_per_round, `${codeId} Dual-AOD must cut slots`)
      assert(dRow.timing.round_time_us > sRow.timing.round_time_us, `${codeId} 4-seg stop-and-go Dual-AOD must honestly charge corner overhead`)
    }
    const r3Bb288S = payload.part1b_regime3_single_vs_dual_aod.find(
      (r) => r.code_id === 'ibm_bb_288_12_18_r12' && r.schedule_mode === 'single_crossed_aod_zero_crossing',
    )!
    const r3Bb288D = payload.part1b_regime3_single_vs_dual_aod.find(
      (r) => r.code_id === 'ibm_bb_288_12_18_r12' && r.schedule_mode === 'dual_crossed_aod_separated_lanes',
    )!
    const r3T2S = payload.part1b_regime3_single_vs_dual_aod.find(
      (r) => r.code_id === 'lifted_2t_z8_n384_k8_gf2_r12' && r.schedule_mode === 'single_crossed_aod_zero_crossing',
    )!
    const r3T2D = payload.part1b_regime3_single_vs_dual_aod.find(
      (r) => r.code_id === 'lifted_2t_z8_n384_k8_gf2_r12' && r.schedule_mode === 'dual_crossed_aod_separated_lanes',
    )!
    return `maxRelErr=${maxErr.toExponential(2)} | R3 Single/Dual: BB288=${r3Bb288S.joint_failures}/${r3Bb288S.shots}(${r3Bb288S.timing.physical_clock_hz.toFixed(2)}Hz)/${r3Bb288D.joint_failures}/${r3Bb288D.shots}(${r3Bb288D.timing.physical_clock_hz.toFixed(2)}Hz) vs 2TxZ8_GF2=${r3T2S.joint_failures}/${r3T2S.shots}(${r3T2S.timing.physical_clock_hz.toFixed(2)}Hz)/${r3T2D.joint_failures}/${r3T2D.shots}(${r3T2D.timing.physical_clock_hz.toFixed(2)}Hz)`
  })

  // G05: Independent TS Quantitative RS1 Z_3^B SU(5) Phenomenology Cross-Check
  await runGate('G05', 'Independent TS RS1 EWPT (S/T/ZbL), kaon eps_K, LHC, NDA & Z_3^B LZP check', () => {
    const p2 = payload.part2_rs1_z3b_su5_phenomenology
    assert(p2.dual_method_zbbl_integral_max_rel_err < 1e-11, 'Z->bb analytic vs GL16 error too high')
    assert(p2.dual_method_r4_integral_max_rel_err < 1e-11, 'R_4 analytic vs 2D GL16 error too high')
    assert(p2.scan_points.length === 8, 'Expected 8 M_KK scan points')
    assert(p2.min_m_kk_bare_st_95cl_tev > 5.8 && p2.min_m_kk_bare_st_95cl_tev < 5.9, 'min_m_kk_bare_st_95cl_tev out of range')

    let maxErr = 0
    const relErr = (a: number, b: number): number => Math.abs(a - b) / Math.max(Math.abs(b), 1e-15)
    for (const pt of p2.scan_points) {
      const ts = evalRs1PointTs(pt.m_kk_tev, pt.l_warp)
      maxErr = Math.max(
        maxErr,
        relErr(pt.s_rs1_tree, ts.sTree),
        relErr(pt.t_bare_tree, ts.tBare),
        relErr(pt.delta_chi2_bare_st, ts.dChi2Bare),
        relErr(pt.delta_chi2_custodial_tree_st, ts.dChi2CustTree),
        relErr(pt.delta_gbl_over_gbl_bare_c7_24, ts.deltaGbLBareC724),
        relErr(pt.delta_gbl_over_gbl_bare_c0, ts.deltaGbLBareC0),
        relErr(pt.im_c4k_anarchic_y3_tev_inv2, ts.imC4KY3),
        relErr(pt.m_kk_gluon_pp_tev, ts.mGluon),
      )
      assert(pt.delta_gbl_over_gbl_bare_c7_24 < 0 && pt.delta_gbl_over_gbl_bare_c0 < 0, 'Bare delta g_bL must be negative')
      assert(pt.t_custodial_tree === 0 && pt.delta_gbl_over_gbl_custodial_plr === 0, 'Custodial tree zeros failed')
    }
    assert(maxErr < 1e-10, `RS1 TS cross-check max rel err ${maxErr.toExponential(2)} >= 1e-10`)

    // Candid baseline checks at M_KK = 3.46 TeV
    const base = p2.scan_points[0]!
    assert(!base.passes_bare_st_95cl, 'Bare non-custodial RS1 must fail PDG EWPT at 3.46 TeV')
    assert(base.passes_custodial_1loop_st_95cl, 'Custodial + small 1-loop Delta T must pass EWPT at 3.46 TeV')
    assert(!base.passes_epsk_anarchic_y3, 'Minimal anarchic Y*=3 kaon eps_K must fail at 3.46 TeV')
    assert(base.passes_lhc_kk_gluon_5p5_tev, 'LHC KK-gluon (8.49 TeV) must pass 5.5 TeV floor at 3.46 TeV')

    // Independent TS Z_3^B color-triality LZP stability exhaustion
    for (let nq = -6; nq <= 6; nq += 1) {
      for (let nu = -6; nu <= 6; nu += 1) {
        for (let nd = -6; nd <= 6; nd += 1) {
          if ((((nq - nu - nd) % 3) + 3) % 3 === 0) {
            const q9 = evalZ3BChargeTs([nq, nu, nd])
            assert(q9 !== 1 && q9 !== 8, 'Color-singlet SM state cannot carry 3B = +-1 mod 9')
          }
        }
      }
    }
    return `maxRelErr=${maxErr.toExponential(2)} | @3.46TeV: S=${base.s_rs1_tree.toFixed(4)} T_bare=${base.t_bare_tree.toFixed(3)} (FAIL) | dg_bL(c=0)=${base.delta_gbl_over_gbl_bare_c0.toExponential(2)} | epsK(Y=3)=${base.ratio_epsk_anarchic_y3_to_bound.toFixed(2)}x (min M_KK=${p2.min_m_kk_epsk_anarchic_y3_tev.toFixed(2)}TeV) | m_g1=${base.m_kk_gluon_pp_tev.toFixed(2)}TeV (PASS)`
  })

  // G06: Lean 4.35.0 Static Hygiene & Leak Scan
  await runGate('G06', 'Lean 4.35.0 static hygiene & private-path / phase-token leak scan', () => {
    const leanPath = resolve(REPO_ROOT, 'code/proof/Vibe/DualAODBb288F3DistanceAndRS1Z3BSU5Phenomenology.lean')
    assert(existsSync(leanPath), `Missing Lean module ${leanPath}`)
    const src = readFileSync(leanPath, 'utf8')
    const lines = src.split('\n')
    assert(lines[0]?.trim() === 'module', 'Lean must start with module')
    assert(src.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
    assert(src.includes('@[expose] public section'), 'Missing @[expose] public section')
    const closeIdx = lines.findIndex((l) => l.trim() === '-/')
    assert(closeIdx >= 0 && closeIdx < 60, `Top docstring must close within 60 lines (line ${closeIdx + 1})`)
    const header = lines.slice(0, closeIdx + 1).join('\n')
    assert(header.includes('Scope:') && /Does not prove:\s+\S+/.test(header), 'Missing Scope: or Does not prove:')
    for (const thm of [
      'thm_dabfp_bb288_commutation_f3_css_and_dual_aod_schedule',
      'thm_dabfp_rs1_custodial_ewpt_kaon_fcnc_and_z3b_lzp_stability',
      'thm_dabfp_hardware_and_rs1_phenomenology_scope_boundary',
    ]) {
      assert(src.includes(`theorem ${thm}`), `Missing public headline theorem ${thm}`)
      assert(!src.includes(`private theorem ${thm}`), `Headline theorem ${thm} must be public`)
    }
    const bannedLean: readonly [RegExp, string][] = [
      [/\bsorry\b/, 'sorry'],
      [/\badmit\b/, 'admit'],
      [/^\s*axiom\b/m, 'axiom'],
      [/^\s*opaque\b/m, 'opaque'],
      [/\bnative_decide\b/, 'native_decide'],
      [/\bunsafe\b/, 'unsafe'],
      [/\bimplemented_by\b/, 'implemented_by'],
      [/^\s*import Mathlib\s*$/m, 'umbrella import Mathlib'],
      [/\bopen Classical\b/, 'open Classical'],
      [/^\s*classical\b/m, 'classical'],
      [/Type\*/, 'Type*'],
      [/\blemma\b/, 'lemma'],
      [/\u2014/, 'em-dash'],
    ]
    for (const [pat, label] of bannedLean) {
      assert(!pat.test(src), `Banned Lean token: ${label}`)
    }
    const scanFiles = [
      leanPath,
      resolve(crateDir, 'src/main.rs'),
      resolve(REPO_ROOT, 'note/dual-aod-bb288-f3-distance-and-rs1-z3b-su5-phenomenology.md'),
    ]
    const leakPats: readonly [RegExp, string][] = [
      [new RegExp('/' + 'Users/'), 'local user path'],
      [new RegExp('MacBook' + '-Pro|mac' + '-mini', 'i'), 'local machine hostname'],
      [new RegExp('\\b(?:' + 'round16|track16|frontier16|r16' + ')\\b', 'i'), 'forbidden phase/round token'],
    ]
    for (const fp of scanFiles) {
      if (!existsSync(fp)) continue
      const content = readFileSync(fp, 'utf8')
      for (const [pat, label] of leakPats) {
        assert(!pat.test(content), `Leak (${label}) found in ${fp}`)
      }
    }
    return 'Lean 4.35.0 module hygiene clean (3 public thm_dabfp_* theorems, 0 banned tokens, 0 leaks)'
  })

  // G07: Live Perturbed-Computation Mutant Suite (11 Live Mutants Killed)
  await runGate('G07', 'Live perturbed-computation mutant suite (11 mutants via runMutantSuite)', async () => {
    const bb288Mat = buildIbmBb288Gf2MatricesTs()
    const f3Mat = build2TZ8Gf3MatricesTs()
    const bb288Comp = payload.part1b_dual_aod_compilations.find((c) => c.code_id === 'ibm_bb_288_12_18_r12')!
    const bb288Occ = new Set<string>(bb288Comp.occupied_sites_xy.map(([x, y]) => `${x},${y}`))
    const slot0 = bb288Comp.layer_schedules[0]!.slots[0]!
    const f3WitX = payload.part1a_distance_certifications.find(
      (c) => c.code_id === 'lifted_2t_z8_n384_k8_gf3_r12',
    )!.d_x.witness_support
    const bb288WitX = payload.part1a_distance_certifications.find(
      (c) => c.code_id === 'ibm_bb_288_12_18_r12',
    )!.d_x.witness_support
    const baseRs1 = payload.part2_rs1_z3b_su5_phenomenology.scan_points[0]!

    const mutants: MutantCase[] = [
      {
        id: 'M01_BB288_WITNESS_BITFLIP',
        name: 'Drop one qubit from IBM [[288,12,18]]_2 logical X witness',
        description: 'Dropping a qubit from a verified weight-18 logical codeword breaks H_Z w = 0',
        run: () => {
          assertMutantRejected(
            () => countGf2SyndromeDefectsTs(bb288Mat.hzRows, 288, bb288WitX.slice(1)) === 0,
            'M01_BB288_WITNESS_BITFLIP',
          )
        },
      },
      {
        id: 'M02_2TZ8_F3_WITNESS_TRIT_FLIP',
        name: 'Corrupt one trit coefficient in 2T x Z_8 F_3 logical X witness',
        description: 'Flipping 1<->2 in a GF(3) logical codeword breaks H_Z w = 0 mod 3',
        run: () => {
          const mut = f3WitX.map(([c, v], idx) => [c, idx === 0 ? (v === 1 ? 2 : 1) : v] as [number, number])
          assertMutantRejected(
            () => countGf3SyndromeDefectsTs(f3Mat.hzRows, 384, mut) === 0,
            'M02_2TZ8_F3_WITNESS_TRIT_FLIP',
          )
        },
      },
      {
        id: 'M03_2TZ8_F3_STABILIZER_REJECTED',
        name: 'Feed an H_X stabilizer row as a candidate logical X codeword over F_3',
        description: 'Trivial stabilizer row is rejected by independent GF(3) rowspace check',
        run: () => {
          assertMutantRejected(
            () => isOutsideGf3RowspaceTs(f3Mat.hxRows, 384, f3Mat.hxRows[0]!),
            'M03_2TZ8_F3_STABILIZER_REJECTED',
          )
        },
      },
      {
        id: 'M04_DUAL_AOD_INTRA_CROSSING',
        name: 'Swap dst_x of two traps with distinct src_x in array0',
        description: 'Intra-AOD x-crossing is rejected by countCrossedAodViolationsTs',
        run: () => {
          const cl = slot0.array0.moves_xy.map((m) => [...m] as [number, number, number, number])
          const i1 = cl.findIndex((m) => m[0] !== cl[0]![0])
          assert(i1 > 0, 'Need distinct src_x traps')
          const tmp = cl[0]![2]
          cl[0]![2] = cl[i1]![2]
          cl[i1]![2] = tmp
          assertMutantRejected(() => countCrossedAodViolationsTs(cl) === 0, 'M04_DUAL_AOD_INTRA_CROSSING')
        },
      },
      {
        id: 'M05_DUAL_AOD_BYSTANDER_PICKUP',
        name: 'Drop one occupied trap from a rectangular Dual-AOD batch',
        description: 'Leaving an occupied trap inside X_active x Y_active is caught by bystander check',
        run: () => {
          assertMutantRejected(
            () => countBystanderPickupsTs(slot0.array0.moves_xy.slice(1), bb288Occ) === 0,
            'M05_DUAL_AOD_BYSTANDER_PICKUP',
          )
        },
      },
      {
        id: 'M06_DUAL_AOD_INTER_DST_COLLISION',
        name: 'Assign array1 trap 0 to same destination data atom as array0 trap 0',
        description: 'Inter-AOD destination collision is caught by countInterAodCollisionsTs',
        run: () => {
          assert(slot0.array1 !== null, 'Expected 2-array slot on BB288')
          const a1 = slot0.array1.moves_xy.map((m) => [...m] as [number, number, number, number])
          a1[0]![2] = slot0.array0.moves_xy[0]![2]
          a1[0]![3] = slot0.array0.moves_xy[0]![3]
          assertMutantRejected(
            () => countInterAodCollisionsTs(slot0.array0.moves_xy, a1).dstColl === 0,
            'M06_DUAL_AOD_INTER_DST_COLLISION',
          )
        },
      },
      {
        id: 'M07_RS1_BARE_T_SIGN_FLIP',
        name: 'Flip sign of tree-level bare RS1 T parameter',
        description: 'Sign-flipped T_bare fails independent RS1 EWPT cross-check',
        run: () => {
          const bad = evalRs1PointTs(baseRs1.m_kk_tev, baseRs1.l_warp, { tSign: -1 })
          assertMutantRejected(
            () => Math.abs(bad.tBare - baseRs1.t_bare_tree) < 1e-6,
            'M07_RS1_BARE_T_SIGN_FLIP',
          )
        },
      },
      {
        id: 'M08_RS1_EPSK_SCALING_MUTANT',
        name: 'Replace 1/M_KK^2 scaling with 1/M_KK in kaon Im C_4^K',
        description: 'Wrong scaling exponent fails independent RS1 kaon FCNC cross-check',
        run: () => {
          const bad = evalRs1PointTs(baseRs1.m_kk_tev, baseRs1.l_warp, { epsKExp: 1 })
          const rel = Math.abs(bad.imC4KY3 - baseRs1.im_c4k_anarchic_y3_tev_inv2) / baseRs1.im_c4k_anarchic_y3_tev_inv2
          assertMutantRejected(() => rel < 1e-4, 'M08_RS1_EPSK_SCALING_MUTANT')
        },
      },
      {
        id: 'M09_Z3B_CHARGE_CORRUPTION',
        name: 'Zero quark charge q(Q) in Z_3^B baryon parity',
        description: 'Zeroing q(Q) erroneously permits Delta B = 1 operator Q Q Q L',
        run: () => {
          assertMutantRejected(() => evalZ3BChargeTs([3, 0, 0], [0, 8, 8]) !== 0, 'M09_Z3B_CHARGE_CORRUPTION')
        },
      },
      {
        id: 'M10_PAYLOAD_SHA256_TAMPER',
        name: 'Tamper one field in serialized JSON payload',
        description: 'Cryptographic SHA-256 verification catches altered JSON',
        run: () => {
          const tampered = rawFull.replace('"grid_spacing_um": 4', '"grid_spacing_um": 5')
          assertMutantRejected(() => verifyPayloadSha256Ts(tampered, payload.payload_sha256), 'M10_PAYLOAD_SHA256_TAMPER')
        },
      },
      {
        id: 'M11_DUAL_AOD_MIDFLIGHT_HEADON',
        name: 'Run disjoint-endpoint head-on swap (0,0)->(2,0) vs (2,0)->(0,0) with zero lane separation',
        description: 'Continuous-time mid-flight clearance verifier catches exact s=0.5 atom collision',
        run: () => {
          assertMutantRejected(
            () =>
              verifyMidflightDualAodClearanceTs([[0, 0, 2, 0]], [[2, 0, 0, 0]], 0, 0, 4.0, 2.0).midColl === 0,
            'M11_DUAL_AOD_MIDFLIGHT_HEADON',
          )
        },
      },
    ]

    const summary = await runMutantSuite(mutants)
    assert(summary.survived === 0 && summary.killed === mutants.length, `Mutant survived: ${JSON.stringify(summary)}`)
    return `${summary.killed}/${summary.total} live mutants killed (0 survived)`
  })

  console.log('============================================================================================================')
  console.log('DUAL-AOD qLDPC VS IBM [[288,12,18]]_2, 2T x Z_8 F_3 DISTANCE & RS1 Z_3^B SU(5) PHENOMENOLOGY VERIFIER')
  console.log('============================================================================================================')
  let failed = 0
  for (const g of gates) {
    const tag = g.passed ? 'PASS' : 'FAIL'
    if (!g.passed) failed += 1
    console.log(`[${tag}] ${g.id} ${g.name} :: ${g.detail}`)
  }
  console.log('============================================================================================================')
  if (failed > 0) {
    console.log(`FAILED (${failed}/${gates.length} gates failed)`)
    process.exit(1)
  }
  console.log(`ALL GATES PASSED (${gates.length}/${gates.length})`)
}

main()
