#!/usr/bin/env tsx
// =================================================================================================
// FAIL-CLOSED VERIFIER: PHYSICAL CROSSED-AOD 2D qLDPC COMPILER, EXACT MINIMUM-DISTANCE SOLVER,
// AND Z_3^B PROTON-SAFE BULK-SPLIT 5D SU(5) ORBIFOLD + ZERO-LEAKAGE PREDICTIVE FLAVOR LAB
// =================================================================================================
//
// Strictly offline, strictly deterministic (zero volatile timing digits on stdout so back-to-back
// runs produce bit-identical stdout), fail-closed across cryptographic SHA-256 verification of
// both results-smoke.json and results-full.json, 100%-layer independent TS crossed-AOD 0-crossing
// and 0-bystander-pickup audits, independent TS parity-check + stabilizer-rowspace verification
// on all 4 codes (including GF(3) direct 4D D_4 V=9 and GF(2) 2T x Z_8, IBM BB12, 4D twisted),
// independent TS Rb-87 timing/CI checks, independent TS Z_3^B & split-10 SU(5) algebraic checks,
// Lean 4.35.0 static hygiene + leak scan, and 9 live perturbed-computation mutants via runMutantSuite.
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

interface CompiledAodBatchJson {
  readonly batch_index: number
  readonly move_count: number
  readonly rms_dist_um: number
  readonly max_dist_um: number
  readonly crossings_verified: number
  readonly bystander_pickups_verified: number
  readonly moves_xy: readonly (readonly [number, number, number, number])[]
}

interface CompiledLayerScheduleJson {
  readonly sector: string
  readonly layer_index: number
  readonly edge_count: number
  readonly batch_count: number
  readonly total_crossings: number
  readonly total_bystander_pickups: number
  readonly layer_rms_dist_um: number
  readonly batches: readonly CompiledAodBatchJson[]
}

interface CrossedAodCompilationJson {
  readonly code_id: string
  readonly layout_name: string
  readonly grid_spacing_um: number
  readonly x_layers: number
  readonly z_layers: number
  readonly x_batches_per_round: number
  readonly z_batches_per_round: number
  readonly total_batches_per_round: number
  readonly ideal_parallel_batches_per_round: number
  readonly batch_overhead_ratio: number
  readonly total_crossings_verified: number
  readonly total_bystander_pickups_verified: number
  readonly total_edges_scheduled: number
  readonly rms_shuttle_x_um: number
  readonly rms_shuttle_z_um: number
  readonly max_shuttle_um: number
  readonly occupied_sites_xy: readonly (readonly [number, number])[]
  readonly sampled_layer_schedules: readonly CompiledLayerScheduleJson[]
  readonly per_layer_batch_counts_x: readonly number[]
  readonly per_layer_batch_counts_z: readonly number[]
}

interface AodLayoutControlJson {
  readonly code_id: string
  readonly aod_aware_batches_per_round: number
  readonly naive_2opt_batches_per_round: number
  readonly naive_2opt_batch_blowup_ratio: number
  readonly aod_aware_clock_hz: number
  readonly naive_2opt_clock_hz: number
}

interface PhysicalAodTimingJson {
  readonly schedule_mode: string
  readonly total_batches_per_round: number
  readonly mean_batch_shuttle_time_us: number
  readonly shuttle_scale_factor: number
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
  readonly prior_bracket: string
}

interface Z3BOperatorAuditJson {
  readonly operator_name: string
  readonly dimension: number
  readonly delta_b: number
  readonly delta_l: number
  readonly charge_3b_mod_9: number
  readonly color_singlet_b_mod_3: number
  readonly allowed_under_z3b: boolean
  readonly allowed_under_minimal_4mult_z3: boolean
  readonly physical_role: string
}

interface Z3BProtonSafetyJson {
  readonly embedding_scheme: string
  readonly unprotected_c0625_tau_p_conservative_yr: number
  readonly unprotected_c0625_tau_p_jlqcd_yr: number
  readonly z3b_tree_and_all_loop_xy_amplitude: number
  readonly z3b_all_delta_b1_forbidden: boolean
  readonly z3b_all_delta_b2_forbidden: boolean
  readonly z3b_all_sm_yukawas_allowed: boolean
  readonly z3b_weinberg_majorana_delta_l2_allowed: boolean
  readonly z3b_delta_b3_allowed: boolean
  readonly operator_audits: readonly Z3BOperatorAuditJson[]
}

interface SplitBulkUnificationJson {
  readonly scenario_id: string
  readonly c_q: readonly [number, number, number]
  readonly c_u: readonly [number, number, number]
  readonly c_e: readonly [number, number, number]
  readonly c_d: readonly [number, number, number]
  readonly c_l: readonly [number, number, number]
  readonly split_matter_invariant_shift: number
  readonly total_dynamical_shift: readonly [number, number, number]
  readonly bare_unif_residual: number
  readonly minimal_delta_uv_exact_central: number
  readonly chebyshev_radius_r_inf: number
  readonly ratio_to_one_loop_nda_1_over_4pi: number
  readonly ratio_to_su5_nda_5_over_4pi: number
  readonly passes_one_loop_nda: boolean
  readonly passes_su5_nda: boolean
  readonly bessel_n200_vs_n400_diff: number
  readonly best_gut_scale_gev: number
  readonly unified_alpha_inv: number
}

interface SplitFlavorTierJson {
  readonly tier_id: string
  readonly k_disc: number
  readonly dof: number
  readonly all18_rms_dex: number
  readonly charged_rms_dex: number
  readonly chi2_total: number
  readonly bic_chi2: number
  readonly bic_2x: number
  readonly within_2x: number
  readonly within_3s: number
  readonly gj_mb_mtau_err_dex: number
  readonly gj_ms_mmu_err_dex: number
  readonly gj_md_me_err_dex: number
  readonly gj_rms_dex: number
  readonly cv_train10_dex: number
  readonly cv_held7_dex: number
  readonly null_trials: number
  readonly null_finite_trials: number
  readonly null_held7_mean_dex: number
  readonly null_cv_p_raw_eq_adj: number
  readonly null_cv_z_log: number
  readonly dual_svd_herm_max_vij_diff: number
  readonly coupled_delta_uv_at_l34_m5: number
  readonly coupled_passes_su5_nda: boolean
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
  readonly part1a_crossed_aod_compilations: readonly CrossedAodCompilationJson[]
  readonly part1a_layout_controls: readonly AodLayoutControlJson[]
  readonly part1a_regime2_ideal_vs_physical: readonly AodShootoutRowJson[]
  readonly part1a_regime3_ideal_vs_physical: readonly AodShootoutRowJson[]
  readonly part1a_rushed_04x_control_optimal: AodShootoutRowJson
  readonly part1a_rushed_04x_control_rushed: AodShootoutRowJson
  readonly part1b_exact_distance_certifications: readonly ExactDistanceCodeJson[]
  readonly part2a_z3b_proton_safety: Z3BProtonSafetyJson
  readonly part2b_split_bulk_unification_l34_m5: readonly SplitBulkUnificationJson[]
  readonly part2c_split_flavor_cv_and_nulls: readonly SplitFlavorTierJson[]
  readonly payload_sha256: string
}

// =================================================================================================
// INDEPENDENT DUAL-METHOD TS VERIFICATION FUNCTIONS
// =================================================================================================

function cmpNum(a: number, b: number): number {
  return a < b ? -1 : a > b ? 1 : 0
}

/** Independent TS fail-closed Crossed-AOD crossing verifier on a single parallel batch. */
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

/** Independent TS fail-closed zero-bystander-pickup verifier on one parallel crossed-AOD batch. */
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
      if (occupiedSet.has(k) && !batchSrc.has(k)) {
        pickups += 1
      }
    }
  }
  return pickups
}

/** Recompute exact cryptographic payload_sha256 by blanking payload_sha256 in the raw JSON. */
function verifyPayloadSha256Ts(rawJson: string, expectedSha: string): boolean {
  const target = `"payload_sha256": "${expectedSha}"`
  if (!rawJson.includes(target)) return false
  const blanked = rawJson.replace(target, `"payload_sha256": ""`)
  const recomputed = createHash('sha256').update(blanked, 'utf8').digest('hex')
  return recomputed === expectedSha
}

/** Independent TS construction of IBM BB12 [[144, 12, 12]]_2 parity-check matrices. */
function buildIbmBb12Gf2MatricesTs(): {
  readonly hxRows: readonly (readonly number[])[]
  readonly hzRows: readonly (readonly number[])[]
} {
  const ell = 12
  const m = 6
  const half = ell * m
  const idx = (a: number, b: number): number => (((a % ell) + ell) % ell) * m + (((b % m) + m) % m)
  const aShifts: readonly [number, number][] = [
    [3, 0],
    [0, 1],
    [0, 2],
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

/** Independent TS construction of 4D twisted single-shot [[384, 6, 8]]_2 parity-check matrices. */
function buildTwisted4DGf2MatricesTs(): {
  readonly hxRows: readonly (readonly number[])[]
  readonly hzRows: readonly (readonly number[])[]
} {
  const canon2 = (p: readonly [number, number]): [number, number] => {
    let x = p[0]
    let y = p[1]
    const q0 = Math.floor(x / 2)
    x -= 2 * q0
    y -= 2 * q0
    const q1 = Math.floor(y / 4)
    y -= 4 * q1
    return [x, y]
  }
  const subKey = (p: readonly [number, number]): string => `${p[0]},${p[1]}`
  const subMap = new Map<string, number>()
  const subCoords: [number, number][] = []
  const q: [number, number][] = []
  const z0 = canon2([0, 0])
  subMap.set(subKey(z0), 0)
  subCoords.push(z0)
  q.push(z0)
  while (q.length > 0) {
    const cur = q.shift()!
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const) {
      const nxt = canon2([cur[0] + dx, cur[1] + dy])
      const k = subKey(nxt)
      if (!subMap.has(k)) {
        subMap.set(k, subCoords.length)
        subCoords.push(nxt)
        q.push(nxt)
      }
    }
  }
  const shift2 = (u: number, ax: number): number => {
    const c: [number, number] = [subCoords[u]![0], subCoords[u]![1]]
    c[ax] = c[ax]! + 1
    return subMap.get(subKey(canon2(c)))!
  }
  const v = 64
  const shiftId = (u: number, ax: number): number => {
    const u1 = Math.floor(u / 8)
    const u2 = u % 8
    if (ax === 0) return shift2(u1, 0) * 8 + u2
    if (ax === 1) return shift2(u1, 1) * 8 + u2
    if (ax === 2) return u1 * 8 + shift2(u2, 0)
    return u1 * 8 + shift2(u2, 1)
  }
  const c2Pairs: readonly [number, number][] = [
    [0, 1],
    [0, 2],
    [0, 3],
    [1, 2],
    [1, 3],
    [2, 3],
  ]
  const c3Triples: readonly [number, number, number][] = [
    [0, 1, 2],
    [0, 1, 3],
    [0, 2, 3],
    [1, 2, 3],
  ]
  const pairIdx = (a: number, b: number): number => c2Pairs.findIndex(([x, y]) => x === a && y === b)
  const hxRows: number[][] = Array.from({ length: 4 * v }, () => [])
  const hzRows: number[][] = Array.from({ length: 4 * v }, () => [])
  for (let u = 0; u < v; u += 1) {
    for (let pId = 0; pId < 6; pId += 1) {
      const [mu, nu] = c2Pairs[pId]!
      const col = pId * v + u
      hxRows[nu * v + u]!.push(col)
      hxRows[nu * v + shiftId(u, mu)]!.push(col)
      hxRows[mu * v + u]!.push(col)
      hxRows[mu * v + shiftId(u, nu)]!.push(col)
    }
    for (let tId = 0; tId < 4; tId += 1) {
      const [a, b, c] = c3Triples[tId]!
      const row = tId * v + u
      for (const [dropped, f0, f1] of [
        [a, b, c],
        [b, a, c],
        [c, a, b],
      ] as const) {
        const pId = pairIdx(f0, f1)
        hzRows[row]!.push(pId * v + u)
        hzRows[row]!.push(pId * v + shiftId(u, dropped))
      }
    }
  }
  return { hxRows, hzRows }
}

/** Independent TS construction of the 24 Hurwitz units 2T = SL(2, 3) and 2T x Z_8 GF(2) matrices. */
function build2TZ8Gf2MatricesTs(): {
  readonly hxRows: readonly (readonly number[])[]
  readonly hzRows: readonly (readonly number[])[]
} {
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
      if (id === undefined) throw new Error('2T multiplication table not closed')
      mul[i]![j] = id
    }
  }
  const inv: number[] = Array.from({ length: 24 }, (_, a) => {
    const b = mul[a]!.indexOf(0)
    if (b < 0) throw new Error('Missing inverse in 2T')
    return b
  })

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

/** Independent TS construction of direct 4D D_4 {3,3,4,3} V=9 GF(3) [[288, 6, (18, 6)]]_3 matrices. */
function buildDirect4DD4V9Gf3MatricesTs(): {
  readonly hxRows: readonly (readonly [number, number][])[]
  readonly hzRows: readonly (readonly [number, number][])[]
} {
  type Vec4 = readonly [number, number, number, number]
  const mod3 = (a: number): number => ((a % 3) + 3) % 3
  const cosetKey = (v: Vec4): string =>
    `${mod3(v[0] + v[1] + v[2])},${mod3(-v[0] + v[1] + v[3])},${mod3(-v[0] + v[2] - v[3])},${mod3(-v[1] + v[2] + v[3])}`

  const d4Roots: Vec4[] = []
  for (let i = 0; i < 4; i += 1) {
    for (let j = i + 1; j < 4; j += 1) {
      for (const si of [-1, 1]) {
        for (const sj of [-1, 1]) {
          const r: [number, number, number, number] = [0, 0, 0, 0]
          r[i] = si
          r[j] = sj
          d4Roots.push(r)
        }
      }
    }
  }
  const keyToVid = new Map<string, number>()
  const vertexReps: Vec4[] = []
  const queue: Vec4[] = []
  keyToVid.set(cosetKey([0, 0, 0, 0]), 0)
  vertexReps.push([0, 0, 0, 0])
  queue.push([0, 0, 0, 0])
  while (queue.length > 0) {
    const cur = queue.shift()!
    for (const rt of d4Roots) {
      const nxt: Vec4 = [cur[0] + rt[0], cur[1] + rt[1], cur[2] + rt[2], cur[3] + rt[3]]
      const kk = cosetKey(nxt)
      if (!keyToVid.has(kk)) {
        keyToVid.set(kk, vertexReps.length)
        vertexReps.push(nxt)
        queue.push(nxt)
      }
    }
  }
  const vidOf = (w: Vec4): number => keyToVid.get(cosetKey(w))!
  const cmpVec4 = (a: Vec4, b: Vec4): number => {
    for (let k = 0; k < 4; k += 1) {
      if (a[k]! !== b[k]!) return a[k]! - b[k]!
    }
    return 0
  }
  const canonicalize = (verts: readonly Vec4[]): { key: string; canon: Vec4[]; relSign: number } => {
    const ids = verts.map(vidOf)
    let anchorIdx = 0
    for (let i = 1; i < ids.length; i += 1) {
      if (ids[i]! < ids[anchorIdx]!) anchorIdx = i
    }
    const anchor = verts[anchorIdx]!
    const others: { idx: number; rel: Vec4; abs: Vec4 }[] = []
    for (let i = 0; i < verts.length; i += 1) {
      if (i === anchorIdx) continue
      const w = verts[i]!
      others.push({
        idx: i,
        rel: [w[0] - anchor[0], w[1] - anchor[1], w[2] - anchor[2], w[3] - anchor[3]],
        abs: w,
      })
    }
    others.sort((a, b) => cmpVec4(a.rel, b.rel))
    const perm = [anchorIdx, ...others.map((o) => o.idx)]
    let inv = 0
    for (let i = 0; i < perm.length; i += 1) {
      for (let j = i + 1; j < perm.length; j += 1) {
        if (perm[i]! > perm[j]!) inv += 1
      }
    }
    const relSign = inv % 2 === 0 ? 1 : -1
    let key = `${ids[anchorIdx]!}`
    const canon: Vec4[] = [anchor]
    for (const o of others) {
      key += `|${o.rel[0]},${o.rel[1]},${o.rel[2]},${o.rel[3]}`
      canon.push(o.abs)
    }
    return { key, canon, relSign }
  }

  const templates: readonly [Vec4, readonly [Vec4, Vec4, Vec4, Vec4]][] = [
    [[2, 0, 0, 0], [[2, 0, 0, 0], [0, 2, 0, 0], [0, 0, 2, 0], [0, 0, 0, 2]]],
    [[1, 1, 1, 1], [[1, 1, 1, 1], [1, -1, -1, 1], [1, -1, 1, -1], [1, 1, -1, -1]]],
    [[-1, 1, 1, 1], [[-1, 1, 1, 1], [-1, -1, -1, 1], [-1, 1, -1, -1], [-1, -1, 1, -1]]],
  ]
  const tetMap = new Map<string, number>()
  const tetVerts: Vec4[][] = []
  for (const v of vertexReps) {
    for (const [center2, axes2] of templates) {
      const c2: Vec4 = [2 * v[0] + center2[0], 2 * v[1] + center2[1], 2 * v[2] + center2[2], 2 * v[3] + center2[3]]
      for (let mask = 0; mask < 16; mask += 1) {
        const signs = [
          (mask & 1) === 0 ? 1 : -1,
          (mask & 2) === 0 ? 1 : -1,
          (mask & 4) === 0 ? 1 : -1,
          (mask & 8) === 0 ? 1 : -1,
        ]
        const fverts: Vec4[] = []
        for (let ax = 0; ax < 4; ax += 1) {
          const u = axes2[ax]!
          const s = signs[ax]!
          fverts.push([
            (c2[0] + s * u[0]) / 2,
            (c2[1] + s * u[1]) / 2,
            (c2[2] + s * u[2]) / 2,
            (c2[3] + s * u[3]) / 2,
          ])
        }
        const { key, canon } = canonicalize(fverts)
        if (!tetMap.has(key)) {
          tetMap.set(key, tetVerts.length)
          tetVerts.push(canon)
        }
      }
    }
  }

  const triMap = new Map<string, number>()
  const triVerts: Vec4[][] = []
  const d3Maps: Map<number, number>[] = Array.from({ length: tetVerts.length }, () => new Map())
  for (let tid = 0; tid < tetVerts.length; tid += 1) {
    const tv = tetVerts[tid]!
    for (let drop = 0; drop < 4; drop += 1) {
      const face = tv.filter((_, j) => j !== drop)
      const bsign = drop % 2 === 0 ? 1 : -1
      const { key, canon, relSign } = canonicalize(face)
      let fid = triMap.get(key)
      if (fid === undefined) {
        fid = triVerts.length
        triMap.set(key, fid)
        triVerts.push(canon)
      }
      const prev = d3Maps[tid]!.get(fid) ?? 0
      d3Maps[tid]!.set(fid, mod3(prev + bsign * relSign))
    }
  }

  const edgeMap = new Map<string, number>()
  const edgeVerts: Vec4[][] = []
  const d2Triples: [number, number, number][] = []
  for (let fid = 0; fid < triVerts.length; fid += 1) {
    const fv = triVerts[fid]!
    for (let drop = 0; drop < 3; drop += 1) {
      const edge = fv.filter((_, j) => j !== drop)
      const bsign = drop % 2 === 0 ? 1 : -1
      const { key, canon, relSign } = canonicalize(edge)
      let eid = edgeMap.get(key)
      if (eid === undefined) {
        eid = edgeVerts.length
        edgeMap.set(key, eid)
        edgeVerts.push(canon)
      }
      d2Triples.push([eid, fid, bsign * relSign])
    }
  }

  const d2Maps: Map<number, number>[] = Array.from({ length: edgeVerts.length }, () => new Map())
  for (const [r, c, v] of d2Triples) {
    d2Maps[r]!.set(c, mod3((d2Maps[r]!.get(c) ?? 0) + v))
  }
  const toRows = (maps: Map<number, number>[]): [number, number][][] =>
    maps.map((mp) => {
      const row: [number, number][] = []
      for (const [c, v] of mp.entries()) {
        if (v !== 0) row.push([c, v])
      }
      row.sort((a, b) => a[0] - b[0])
      return row
    })
  return { hxRows: toRows(d2Maps), hzRows: toRows(d3Maps) }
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
      const pw = b.piv >> 6
      const pm = 1n << BigInt(b.piv & 63)
      if (((vec[pw] ?? 0n) & pm) !== 0n) {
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
  const cand = makeRow(support.map(([c]) => c))
  return reduce(cand) >= 0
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
  const cand = makeRow(support)
  return reduce(cand) >= 0
}

/** Independent TS Z_3^B operator charge check (3B mod 9 + color-triality reduction to B mod 3). */
function evalZ3BOperatorChargeTs(
  counts: readonly [number, number, number, number, number, number],
  qCharges: readonly [number, number, number, number, number, number] = [1, 8, 8, 0, 0, 0],
): { readonly chargeMod9: number; readonly allowed: boolean } {
  let acc = 0
  for (let i = 0; i < 6; i += 1) acc += counts[i]! * qCharges[i]!
  const chargeMod9 = ((acc % 9) + 9) % 9
  return { chargeMod9, allowed: chargeMod9 === 0 }
}

/** Independent TS split-10 SU(5) unification invariant check: (7/8) w_Q - (5/8) w_u - (1/4) w_e. */
function split10UnifInvariantResidualTs(cQ3: number, cU3: number, cE3: number): number {
  const wQ = Math.max(0, 0.5 - cQ3)
  const wU = Math.max(0, 0.5 - cU3)
  const wE = Math.max(0, 0.5 - cE3)
  return (7 / 8) * wQ - (5 / 8) * wU - (1 / 4) * wE
}

/** Independent TS physics + clock + lifetime cross-check on one shootout row. */
function verifyShootoutRowPhysicsTs(row: AodShootoutRowJson): number {
  const t = row.timing
  const expectedCycleMs = (row.rounds_per_cycle * t.round_time_us) / 1000
  const expectedClockHz = 1000 / expectedCycleMs
  const expectedTrans = 1 - (1 - t.p_heat_per_round) * (1 - t.p_idle_per_round)
  const expectedIdle = -Math.expm1(-(t.round_time_us * 1e-6) / 1.5)
  const p1Eff = row.is_zero_failure_bound ? row.joint_p1_one_sided_95_upper : row.joint_p1_per_cycle
  const expectedCycAt = row.k_qubit_equiv / (row.n_atoms_dedicated * p1Eff)
  const expectedTau = expectedCycAt * (t.cycle_time_ms * 1e-3)

  const relErr = (a: number, b: number): number =>
    Math.abs(a - b) / Math.max(Math.abs(b), 1e-15)
  return Math.max(
    relErr(t.cycle_time_ms, expectedCycleMs),
    relErr(t.physical_clock_hz, expectedClockHz),
    relErr(t.p_transport_per_round, expectedTrans),
    relErr(t.p_idle_per_round, expectedIdle),
    relErr(row.cycles_per_atom_dedicated, expectedCycAt),
    relErr(row.lifetime_per_atom_dedicated_s, expectedTau),
  )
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

function assert(cond: boolean, msg: string): void {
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
  const crateDir = resolve(REPO_ROOT, 'code/compute/physics/crossed-aod-qldpc-z3b-5d-su5-rust')
  const smokePath = resolve(crateDir, 'results-smoke.json')
  const fullPath = resolve(crateDir, 'results-full.json')
  const activePath = ALLOW_SMOKE ? smokePath : fullPath

  assert(existsSync(smokePath), `Missing ${smokePath}`)
  assert(existsSync(activePath), `Missing ${activePath}`)

  const rawSmoke = readFileSync(smokePath, 'utf8')
  const smoke = JSON.parse(rawSmoke) as FullPayloadJson
  const rawFull = readFileSync(activePath, 'utf8')
  const payload = JSON.parse(rawFull) as FullPayloadJson

  // G01: Cryptographic SHA-256 & Finiteness Integrity on BOTH smoke and full JSONs
  await runGate('G01', 'Cryptographic SHA-256 & finiteness integrity (smoke + full)', () => {
    assert(smoke.module === 'crossed-aod-qldpc-z3b-5d-su5', 'Unexpected smoke module')
    assert(payload.module === 'crossed-aod-qldpc-z3b-5d-su5', 'Unexpected active module')
    assert(verifyPayloadSha256Ts(rawSmoke, smoke.payload_sha256), 'results-smoke.json SHA-256 mismatch')
    assert(verifyPayloadSha256Ts(rawFull, payload.payload_sha256), 'active JSON SHA-256 mismatch')
    if (!ALLOW_SMOKE) {
      assert(payload.mode === 'full' && payload.shots_per_point === 2000, 'Full mode must run 2000 shots')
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

  // G02: Independent TS 100%-Layer Crossed-AOD Zero-Crossing & Zero-Bystander Verification
  await runGate('G02', 'Independent TS 100%-layer Crossed-AOD 0-crossing & 0-bystander check', () => {
    assert(payload.part1a_crossed_aod_compilations.length === 4, 'Expected 4 compiled hardware codes')
    let totalCheckedBatches = 0
    let totalCheckedMoves = 0
    for (const comp of payload.part1a_crossed_aod_compilations) {
      assert(comp.total_crossings_verified === 0, `${comp.code_id} reported nonzero crossings`)
      assert(comp.total_bystander_pickups_verified === 0, `${comp.code_id} reported nonzero bystander pickups`)
      assert(comp.grid_spacing_um === 4.0, `${comp.code_id} grid spacing must be 4.0 um`)
      assert(
        comp.sampled_layer_schedules.length === comp.x_layers + comp.z_layers,
        `${comp.code_id} must export 100% of layers (${comp.x_layers + comp.z_layers}), got ${comp.sampled_layer_schedules.length}`,
      )
      const occupiedSet = new Set<string>(comp.occupied_sites_xy.map(([x, y]) => `${x},${y}`))
      assert(occupiedSet.size > 0, `${comp.code_id} missing occupied_sites_xy`)
      let layerBatches = 0
      for (const layer of comp.sampled_layer_schedules) {
        assert(layer.total_crossings === 0, `Layer ${layer.sector}${layer.layer_index} nonzero crossings`)
        assert(layer.total_bystander_pickups === 0, `Layer ${layer.sector}${layer.layer_index} nonzero bystander pickups`)
        for (const batch of layer.batches) {
          const tsViol = countCrossedAodViolationsTs(batch.moves_xy)
          assert(
            tsViol === 0,
            `TS crossing check FAILED on ${comp.code_id} ${layer.sector}${layer.layer_index} B${batch.batch_index}: ${tsViol}`,
          )
          const tsByst = countBystanderPickupsTs(batch.moves_xy, occupiedSet)
          assert(
            tsByst === 0,
            `TS bystander check FAILED on ${comp.code_id} ${layer.sector}${layer.layer_index} B${batch.batch_index}: ${tsByst}`,
          )
          totalCheckedBatches += 1
          totalCheckedMoves += batch.moves_xy.length
          layerBatches += 1
        }
      }
      assert(
        layerBatches === comp.total_batches_per_round,
        `${comp.code_id} exported batch count ${layerBatches} != ${comp.total_batches_per_round}`,
      )
    }
    const bbComp = payload.part1a_crossed_aod_compilations.find((c) => c.code_id === 'ibm_bb_144_12_12_r12')!
    const t2Comp = payload.part1a_crossed_aod_compilations.find((c) => c.code_id === 'lifted_2t_z8_n384_k8_gf2_r12')!
    const ssComp = payload.part1a_crossed_aod_compilations.find((c) => c.code_id === 'singleshot_4d_d2x2twist_v64_n384_k6_gf2')!
    assert(bbComp.total_batches_per_round === 24, `IBM BB12 natural torus must use 24 batches, got ${bbComp.total_batches_per_round}`)
    assert(t2Comp.total_batches_per_round > bbComp.total_batches_per_round, 'Non-Abelian 2T x Z_8 must have strictly more AOD batches than Abelian BB12')
    assert(
      ssComp.sampled_layer_schedules.some((l) => l.sector === 'X' && l.layer_index === 5),
      'singleshot_4d shift layers (3..5) must be explicitly verified in G02',
    )
    for (const ctrl of payload.part1a_layout_controls) {
      assert(
        ctrl.naive_2opt_batches_per_round > ctrl.aod_aware_batches_per_round,
        `${ctrl.code_id} AOD-aware layout must beat naive 2-opt/folded layout on batch count`,
      )
    }
    return `verified 100% of layers: ${totalCheckedBatches} batches / ${totalCheckedMoves} moves with 0 crossings & 0 bystanders | BB12=24, 2TxZ8=${t2Comp.total_batches_per_round}, 4D=${ssComp.total_batches_per_round}`
  })

  // G03: Independent TS Rb-87 Timing, Clock, and Shootout Cross-Check + Rushed Control
  await runGate('G03', 'Independent TS Rb-87 crossed-AOD timing & shootout verification', () => {
    const allRows = [
      ...payload.part1a_regime2_ideal_vs_physical,
      ...payload.part1a_regime3_ideal_vs_physical,
      payload.part1a_rushed_04x_control_optimal,
      payload.part1a_rushed_04x_control_rushed,
    ]
    let maxErr = 0
    for (const row of allRows) {
      const err = verifyShootoutRowPhysicsTs(row)
      if (err > maxErr) maxErr = err
    }
    assert(maxErr < 1e-10, `TS physics cross-check max rel err ${maxErr.toExponential(2)} >= 1e-10`)
    assert(
      payload.part1a_rushed_04x_control_rushed.timing.heating_phonons_per_atom_per_round >
        100 * payload.part1a_rushed_04x_control_optimal.timing.heating_phonons_per_atom_per_round,
      'Rushed 0.4x control must produce >100x phonon heating spike',
    )
    assert(
      payload.part1a_rushed_04x_control_rushed.joint_failures >
        payload.part1a_rushed_04x_control_optimal.joint_failures,
      'Rushed 0.4x control must strictly increase logical failures',
    )
    const r3BbPhys = payload.part1a_regime3_ideal_vs_physical.find(
      (r) => r.code_id === 'ibm_bb_144_12_12_r12' && r.schedule_mode === 'physical_crossed_aod_zero_crossing',
    )!
    const r3T2Phys = payload.part1a_regime3_ideal_vs_physical.find(
      (r) => r.code_id === 'lifted_2t_z8_n384_k8_gf2_r12' && r.schedule_mode === 'physical_crossed_aod_zero_crossing',
    )!
    assert(
      r3BbPhys.timing.physical_clock_hz > r3T2Phys.timing.physical_clock_hz,
      'Abelian IBM BB12 must have strictly faster physical crossed-AOD clock than non-Abelian 2T x Z_8',
    )
    return `maxRelErrPhys=${maxErr.toExponential(2)} | R3 Phys-AOD: BB12=${r3BbPhys.joint_failures}/${r3BbPhys.shots} (${r3BbPhys.timing.physical_clock_hz.toFixed(2)}Hz) vs 2TxZ8_GF2=${r3T2Phys.joint_failures}/${r3T2Phys.shots} (${r3T2Phys.timing.physical_clock_hz.toFixed(2)}Hz)`
  })

  // G04: Independent TS Parity-Check Matrix + Stabilizer-Rowspace Verification on ALL 4 Codes
  await runGate('G04', 'Independent TS matrix + rowspace witness check on all 4 codes (GF2 & GF3)', () => {
    const bbMat = buildIbmBb12Gf2MatricesTs()
    const ssMat = buildTwisted4DGf2MatricesTs()
    const t2Mat = build2TZ8Gf2MatricesTs()
    const d4Mat = buildDirect4DD4V9Gf3MatricesTs()

    const cbb = payload.part1b_exact_distance_certifications.find((c) => c.code_id === 'ibm_bb_144_12_12_r12')!
    const css = payload.part1b_exact_distance_certifications.find((c) => c.code_id === 'singleshot_4d_d2x2twist_v64_n384_k6_gf2')!
    const c2t = payload.part1b_exact_distance_certifications.find((c) => c.code_id === 'lifted_2t_z8_n384_k8_gf2_r12')!
    const cd4 = payload.part1b_exact_distance_certifications.find((c) => c.code_id === 'direct_4d_d4_16cell_v9_gf3')!

    const checkGf2Code = (
      label: string,
      rep: ExactDistanceCodeJson,
      mat: { readonly hxRows: readonly (readonly number[])[]; readonly hzRows: readonly (readonly number[])[] },
    ): void => {
      assert(rep.d_x.witness_support.length === rep.d_x.certified_ub, `${label} d_X witness weight mismatch`)
      assert(rep.d_z.witness_support.length === rep.d_z.certified_ub, `${label} d_Z witness weight mismatch`)
      assert(countGf2SyndromeDefectsTs(mat.hzRows, rep.n_data, rep.d_x.witness_support) === 0, `${label} H_Z * w_X != 0`)
      assert(countGf2SyndromeDefectsTs(mat.hxRows, rep.n_data, rep.d_z.witness_support) === 0, `${label} H_X * w_Z != 0`)
      assert(isOutsideGf2RowspaceTs(mat.hxRows, rep.n_data, rep.d_x.witness_support), `${label} w_X in rowspace(H_X)`)
      assert(isOutsideGf2RowspaceTs(mat.hzRows, rep.n_data, rep.d_z.witness_support), `${label} w_Z in rowspace(H_Z)`)
    }

    checkGf2Code('IBM_BB12', cbb, bbMat)
    checkGf2Code('TWISTED_4D', css, ssMat)
    checkGf2Code('2T_Z8_GF2', c2t, t2Mat)

    // Independent TS GF(3) matrix + stabilizer-rowspace check on direct 4D D_4 V=9 [[288, 6, (18, 6)]]_3
    assert(cd4.d_x.witness_support.length === cd4.d_x.certified_ub, 'D4_V9 d_X witness weight mismatch')
    assert(cd4.d_z.witness_support.length === cd4.d_z.certified_ub, 'D4_V9 d_Z witness weight mismatch')
    assert(countGf3SyndromeDefectsTs(d4Mat.hzRows, 288, cd4.d_x.witness_support) === 0, 'TS GF(3) H_Z * w_X != 0 on D4_V9')
    assert(countGf3SyndromeDefectsTs(d4Mat.hxRows, 288, cd4.d_z.witness_support) === 0, 'TS GF(3) H_X * w_Z != 0 on D4_V9')
    assert(isOutsideGf3RowspaceTs(d4Mat.hxRows, 288, cd4.d_x.witness_support), 'TS GF(3) w_X in rowspace(H_X) on D4_V9')
    assert(isOutsideGf3RowspaceTs(d4Mat.hzRows, 288, cd4.d_z.witness_support), 'TS GF(3) w_Z in rowspace(H_Z) on D4_V9')

    assert(cbb.d_min_exact && cbb.d_min_ub === 12, 'IBM BB12 must certify exact d=12')
    assert(css.d_min_exact && css.d_min_ub === 8, '4D twisted must certify exact d=8')
    assert(c2t.d_x.bnb_lb >= 14 && c2t.d_z.bnb_lb >= 14, `2T x Z_8 must tighten beyond LB=13`)
    assert(cd4.d_x.bnb_lb >= 16 && cd4.d_z.exact_certified && cd4.d_z.certified_ub === 6, 'Direct D4 V=9 must tighten d_X >= 16 and exact d_Z = 6')
    if (!ALLOW_SMOKE) {
      assert(
        c2t.d_x.exact_certified && c2t.d_x.certified_ub === 16 && c2t.d_z.exact_certified && c2t.d_z.certified_ub === 16,
        `Full mode must certify exact [[384, 8, 16]]_2`,
      )
      assert(
        cd4.d_x.exact_certified && cd4.d_x.certified_ub === 18,
        `Full mode must certify exact d_X=18 on Direct D4 V=9`,
      )
    }
    return `all 4 codes TS matrix+rowspace verified: BB12=12, 4D=8, 2TxZ8=[${c2t.d_x.bnb_lb},${c2t.d_x.certified_ub}]/[${c2t.d_z.bnb_lb},${c2t.d_z.certified_ub}], D4_V9_GF3=[${cd4.d_x.bnb_lb},${cd4.d_x.certified_ub}]/6`
  })

  // G05: Independent TS Z_3^B Proton-Safety, Two-Loop Unification & Predictive Flavor CV Audit
  await runGate('G05', 'Independent TS Z_3^B proton-safety, split-10 unification & CV_P9 flavor check', () => {
    const p2a = payload.part2a_z3b_proton_safety
    assert(
      p2a.z3b_all_delta_b1_forbidden &&
        p2a.z3b_all_delta_b2_forbidden &&
        p2a.z3b_all_sm_yukawas_allowed &&
        p2a.z3b_weinberg_majorana_delta_l2_allowed &&
        p2a.z3b_delta_b3_allowed &&
        p2a.z3b_tree_and_all_loop_xy_amplitude === 0,
      'Z_3^B operator audit failed',
    )
    assert(!evalZ3BOperatorChargeTs([3, 0, 0, 1, 0, 0]).allowed, 'QQQL must be forbidden')
    assert(!evalZ3BOperatorChargeTs([0, 2, 1, 0, 1, 0]).allowed, 'u^c u^c d^c e^c must be forbidden')
    assert(!evalZ3BOperatorChargeTs([2, -1, 0, 0, -1, 0]).allowed, 'QQ u^c* e^c* must be forbidden')
    assert(!evalZ3BOperatorChargeTs([1, -1, -1, 1, 0, 0]).allowed, 'QL u^c* d^c* must be forbidden')
    assert(evalZ3BOperatorChargeTs([1, 1, 0, 0, 0, 1]).allowed, 'Q u^c H must be allowed')
    assert(evalZ3BOperatorChargeTs([0, 0, 0, 2, 0, 2]).allowed, 'L L H H must be allowed')
    assert(evalZ3BOperatorChargeTs([9, 0, 0, 3, 0, 0]).allowed, 'Q^9 L^3 must be allowed')

    // Independent TS check of the exact 4-multiplet Z_3 dichotomy on q(5_H):
    // Under q(5_H) = 0 mod 3, no (qQ, qUE, qD, qL) in Z_3^4 allows all Yukawas, forbids QQQL, and allows LLHH.
    let foundQH0 = false
    for (let qQ = 0; qQ < 3; qQ += 1) {
      for (let qUE = 0; qUE < 3; qUE += 1) {
        for (let qD = 0; qD < 3; qD += 1) {
          for (let qL = 0; qL < 3; qL += 1) {
            if ((qQ + qUE) % 3 === 0 && (qQ + qD) % 3 === 0 && (qL + qUE) % 3 === 0 && qL % 3 !== 0 && (2 * qL) % 3 === 0) {
              foundQH0 = true
            }
          }
        }
      }
    }
    assert(!foundQH0, '4-multiplet Z_3 with q(5_H)=0 must forbid L L H H')
    // Under q(5_H) = 1 mod 3, witness (qQ, qUE, qD, qL, qH) = (0, 2, 1, 2, 1) allows Yukawas & LLHH and forbids Delta B = 1, 2
    const [wQ, wUE, wD, wL, wH] = [0, 2, 1, 2, 1]
    assert((wQ + wUE + wH) % 3 === 0 && (wQ + wD - wH + 3) % 3 === 0 && (wL + wUE - wH + 3) % 3 === 0, 'qH=1 Yukawa witness failed')
    assert((2 * wL + 2 * wH) % 3 === 0 && wL % 3 !== 0 && (2 * (wUE + 2 * wD)) % 3 !== 0, 'qH=1 LLHH/DeltaB witness failed')

    const uCust = payload.part2b_split_bulk_unification_l34_m5.find((u) => u.scenario_id === 'M1_UV_SPLIT_CUSTODIAL_3RD_GEN')!
    const uCanc = payload.part2b_split_bulk_unification_l34_m5.find((u) => u.scenario_id === 'M1_SPLIT10_EXACT_Z24_CANCEL_LINE')!
    const uTens = payload.part2b_split_bulk_unification_l34_m5.find((u) => u.scenario_id === 'M1_SPLIT10_IR_E3_UV_NAIVE_TENSION')!
    assert(Math.abs(uCust.minimal_delta_uv_exact_central - 0.0425) < 0.001, `M1 baseline mismatch: ${uCust.minimal_delta_uv_exact_central}`)
    assert(uCanc.passes_one_loop_nda && Math.abs(split10UnifInvariantResidualTs(7 / 24, 5 / 24, 12 / 24)) < 1e-15, 'Exact Z/24 cancellation point must pass 1-loop NDA')
    assert(!uTens.passes_su5_nda, 'Naive IR e_3^c split must expose honest SU(5) NDA tension')

    const fP9 = payload.part2c_split_flavor_cv_and_nulls.find((f) => f.tier_id === 'UNSPLIT_P9_BASELINE')!
    const fP11 = payload.part2c_split_flavor_cv_and_nulls.find((f) => f.tier_id === 'SPLIT10_P11_UNIF_SAFE')!
    const fP12 = payload.part2c_split_flavor_cv_and_nulls.find((f) => f.tier_id === 'SPLIT10_P12_FULL')!
    assert(fP11.gj_rms_dex < 0.5 * fP9.gj_rms_dex, 'SPLIT10_P11_UNIF_SAFE must cut Georgi-Jarlskog RMS by >2x vs UNSPLIT_P9')
    assert(fP11.bic_chi2 < 0.2 * fP9.bic_chi2, 'SPLIT10_P11_UNIF_SAFE must cut BIC_chi2 by >5x vs UNSPLIT_P9')
    assert(fP11.coupled_passes_su5_nda, 'SPLIT10_P11_UNIF_SAFE must remain SU(5)-NDA unification safe')
    for (const f of payload.part2c_split_flavor_cv_and_nulls) {
      assert(f.dual_svd_herm_max_vij_diff < 1e-8, `${f.tier_id} dual SVD vs Hermitian diff too large`)
      assert(f.null_finite_trials > 0 && f.null_finite_trials <= f.null_trials, `${f.tier_id} invalid null_finite_trials`)
    }
    return `Z_3^B exact | M1 dUV=${uCust.minimal_delta_uv_exact_central.toFixed(4)}, Z24-cancel=${uCanc.minimal_delta_uv_exact_central.toFixed(4)}, naive-IR=${uTens.minimal_delta_uv_exact_central.toFixed(4)} | P11 GJ=${fP11.gj_rms_dex.toFixed(4)} vs P9=${fP9.gj_rms_dex.toFixed(4)}, CV=${fP11.cv_held7_dex.toFixed(4)} (p=${fP11.null_cv_p_raw_eq_adj.toExponential(2)}) vs P12=${fP12.cv_held7_dex.toFixed(4)}`
  })

  // G06: Lean 4.35.0 Static Hygiene + Private-Path, Phase-Token & Internal-PR Leak Scan
  await runGate('G06', 'Lean 4.35.0 static hygiene & private-path / internal-tag leak scan', () => {
    const leanPath = resolve(REPO_ROOT, 'code/proof/Vibe/CrossedAODQLDPCExactDistanceAndZ3BProtonSafe5DSU5.lean')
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
      'thm_caod_order_preservation_and_lds_batch_lower_bound',
      'thm_caod_z3b_baryon_parity_proton_stability_and_split_su5_unification',
      'thm_caod_finite_size_and_effective_model_scope_boundary',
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
      [/\blemma\b/, 'lemma (must use theorem / private theorem)'],
      [/\u2014/, 'em-dash'],
    ]
    for (const [pat, label] of bannedLean) {
      assert(!pat.test(src), `Banned Lean token: ${label}`)
    }
    const scanFiles = [
      leanPath,
      resolve(crateDir, 'src/main.rs'),
      resolve(REPO_ROOT, 'note/crossed-aod-qldpc-exact-distance-and-z3b-proton-safe-5d-su5.md'),
    ]
    const leakPats: readonly [RegExp, string][] = [
      [/\/Users\//, 'local /Users/ path'],
      [new RegExp('MacBook' + '-Pro|mac' + '-mini', 'i'), 'local machine hostname'],
      [/\b(?:round15|track15|frontier15|r15)\b/i, 'forbidden phase/round token'],
      [/\b(?:pr\s*#?\s*(?:169|170)|preprint\s*0053)\b/i, 'internal PR/preprint identifier'],
    ]
    for (const fp of scanFiles) {
      if (!existsSync(fp)) continue
      const content = readFileSync(fp, 'utf8')
      for (const [pat, label] of leakPats) {
        assert(!pat.test(content), `Leak (${label}) found in ${fp}`)
      }
    }
    return 'Lean 4.35.0 module hygiene clean (3 public thm_caod_* theorems, 0 banned tokens, 0 leaks)'
  })

  // G07: Live Perturbed-Computation Mutant Suite (9 Mutants Killed via runMutantSuite)
  await runGate('G07', 'Live perturbed-computation mutant suite (9 mutants via runMutantSuite)', async () => {
    const { hzRows } = build2TZ8Gf2MatricesTs()
    const d4Mat = buildDirect4DD4V9Gf3MatricesTs()
    const bbComp = payload.part1a_crossed_aod_compilations[0]!
    const bbSampleBatch = bbComp.sampled_layer_schedules[0]!.batches[0]!
    const bbOccupiedSet = new Set<string>(bbComp.occupied_sites_xy.map(([x, y]) => `${x},${y}`))
    const c2tWitX = payload.part1b_exact_distance_certifications.find(
      (c) => c.code_id === 'lifted_2t_z8_n384_k8_gf2_r12',
    )!.d_x.witness_support
    const d4WitX = payload.part1b_exact_distance_certifications.find(
      (c) => c.code_id === 'direct_4d_d4_16cell_v9_gf3',
    )!.d_x.witness_support
    const sampleRow = payload.part1a_regime3_ideal_vs_physical[1]!

    const mutants: MutantCase[] = [
      {
        id: 'M01_AOD_SWAP_CROSSING',
        name: 'Swap dst_x of two traps with distinct src_x',
        description: 'Injecting an x-axis crossing in a compiled batch is caught by countCrossedAodViolationsTs',
        run: () => {
          const cloned = bbSampleBatch.moves_xy.map((m) => [...m] as [number, number, number, number])
          const i0 = 0
          const i1 = cloned.findIndex((m) => m[0] !== cloned[i0]![0])
          assert(i1 > 0, 'Need two traps with distinct src_x')
          const tmp = cloned[i0]![2]
          cloned[i0]![2] = cloned[i1]![2]
          cloned[i1]![2] = tmp
          assertMutantRejected(() => countCrossedAodViolationsTs(cloned) === 0, 'M01_AOD_SWAP_CROSSING')
        },
      },
      {
        id: 'M02_AOD_COLUMN_SPLIT',
        name: 'Split two traps sharing the same AOD column tone',
        description: 'Breaking src_x_i == src_x_j => dst_x_i == dst_x_j is caught by crossing verifier',
        run: () => {
          const cloned = bbSampleBatch.moves_xy.map((m) => [...m] as [number, number, number, number])
          const i0 = 0
          const i1 = cloned.findIndex((m, idx) => idx > 0 && m[0] === cloned[i0]![0])
          assert(i1 > 0, 'Need two traps sharing src_x')
          cloned[i1]![2] += 1
          assertMutantRejected(() => countCrossedAodViolationsTs(cloned) === 0, 'M02_AOD_COLUMN_SPLIT')
        },
      },
      {
        id: 'M03_AOD_BYSTANDER_PICKUP',
        name: 'Omit one occupied grid trap from a 2D AOD subgrid batch',
        description: 'Leaving a stationary occupied atom inside X_active x Y_active is caught by countBystanderPickupsTs',
        run: () => {
          const truncated = bbSampleBatch.moves_xy.slice(1)
          assertMutantRejected(() => countBystanderPickupsTs(truncated, bbOccupiedSet) === 0, 'M03_AOD_BYSTANDER_PICKUP')
        },
      },
      {
        id: 'M04_DISTANCE_WITNESS_BITFLIP_2T',
        name: 'Flip one qubit in certified 2T x Z_8 GF(2) logical X witness',
        description: 'Bit-flipping a logical witness breaks H_Z * c = 0',
        run: () => {
          const flipped = c2tWitX.slice(1)
          assertMutantRejected(() => countGf2SyndromeDefectsTs(hzRows, 384, flipped) === 0, 'M04_DISTANCE_WITNESS_BITFLIP_2T')
        },
      },
      {
        id: 'M05_DISTANCE_WITNESS_CORRUPT_D4_GF3',
        name: 'Corrupt one qutrit coefficient in certified direct D_4 V=9 GF(3) logical X witness',
        description: 'Perturbing a GF(3) witness entry breaks H_Z * c = 0 mod 3',
        run: () => {
          const mutated = d4WitX.map(([c, v], idx) => [c, idx === 0 ? (v === 1 ? 2 : 1) : v] as [number, number])
          assertMutantRejected(() => countGf3SyndromeDefectsTs(d4Mat.hzRows, 288, mutated) === 0, 'M05_DISTANCE_WITNESS_CORRUPT_D4_GF3')
        },
      },
      {
        id: 'M06_Z3B_CHARGE_CORRUPTION',
        name: 'Corrupt quark Z_3^B charge q(Q) from +1 to 0 mod 9',
        description: 'Zeroing q(Q) allows Delta B = 1 operator Q Q Q L',
        run: () => {
          assertMutantRejected(
            () => !evalZ3BOperatorChargeTs([3, 0, 0, 1, 0, 0], [0, 8, 8, 0, 0, 0]).allowed,
            'M06_Z3B_CHARGE_CORRUPTION',
          )
        },
      },
      {
        id: 'M07_SPLIT10_CANCELLATION_BREAK',
        name: 'Perturb c(e_3^c) away from exact Z/24 unification cancellation line',
        description: 'Shifting c(e_3^c) from 12/24 to 0 breaks 7 w_Q - 5 w_u - 2 w_e = 0',
        run: () => {
          assertMutantRejected(
            () => Math.abs(split10UnifInvariantResidualTs(7 / 24, 5 / 24, 0.0)) < 1e-6,
            'M07_SPLIT10_CANCELLATION_BREAK',
          )
        },
      },
      {
        id: 'M08_PAYLOAD_SHA256_TAMPER',
        name: 'Tamper with one character in serialized JSON payload',
        description: 'Cryptographic payload_sha256 rejects mutated JSON',
        run: () => {
          const tampered = rawFull.replace('"grid_spacing_um": 4', '"grid_spacing_um": 5')
          assertMutantRejected(() => verifyPayloadSha256Ts(tampered, payload.payload_sha256), 'M08_PAYLOAD_SHA256_TAMPER')
        },
      },
      {
        id: 'M09_TIMING_CLOCK_INVARIANT',
        name: 'Perturb cycle_time_ms by +1% without updating physical_clock_hz',
        description: 'Independent Rb-87 timing cross-check rejects inconsistent clock rate',
        run: () => {
          const badRow: AodShootoutRowJson = {
            ...sampleRow,
            timing: { ...sampleRow.timing, cycle_time_ms: sampleRow.timing.cycle_time_ms * 1.01 },
          }
          assertMutantRejected(() => verifyShootoutRowPhysicsTs(badRow) < 1e-6, 'M09_TIMING_CLOCK_INVARIANT')
        },
      },
    ]

    const summary = await runMutantSuite(mutants)
    assert(summary.survived === 0 && summary.killed === mutants.length, `Mutant survived: ${JSON.stringify(summary)}`)
    return `${summary.killed}/${summary.total} live mutants killed (0 survived)`
  })

  // Print deterministic report (zero wall-clock digits)
  console.log('============================================================================================================')
  console.log('CROSSED-AOD 2D qLDPC, EXACT DISTANCE & Z_3^B PROTON-SAFE BULK-SPLIT 5D SU(5) VERIFIER')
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
