// =================================================================================================
// WEIGHT-<=6, GIRTH->=4 D_4 / 2T LIFTED-PRODUCT & 4D SINGLE-SHOT qLDPC CODES vs IBM BB12
// UNDER PHYSICAL Rb-87 OPTICAL-TWEEZER NOISE (PURE TYPESCRIPT INDEPENDENT CROSS-CHECKER & WRAPPER)
// =================================================================================================
//
// Strictly deterministic: zero Math.random(), zero Date.now(), zero volatile timing digits in
// canonical outputs. Independently rebuilds the 24-element Hurwitz binary tetrahedral group
// 2T = SL(2, 3), verifies non-Abelian 2BGA CSS orthogonality H_X H_Z^T = 0, uniform check weights
// w_X = w_Z = 6, exact Tanner girth >= 6, exact GF(2)/GF(3) ranks and k = n - rk(H_X) - rk(H_Z),
// honest per-sector Rb-87 optical-tweezer shuttle heating, and Wilson/Clopper-Pearson 95% CIs
// against the compiled multithreaded Rust engine (`d4-lifted-qldpc-bb12-rust`).
// =================================================================================================

import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  LOG2_OF_3,
  MID_CIRCUIT_READOUT_S,
  NOMINAL_T2_S,
  NOMINAL_TRAP_FREQ_HZ,
  RESERVOIR_RELOAD_OVERHEAD_S,
  RYDBERG_GATE_DURATION_S,
  buildSparseModMatrix,
  clopperPearsonInterval,
  countMatMulTransposeDefects,
  exactRankAndNullspaceMod,
  heatingErrorFromPhonons,
  minJerkHeatingArrayAveraged,
  perLogicalErrorRate,
  type SparseModMatrix,
} from './bposd-blossom-d4-qldpc-and-bayesian-gwosc-dispersion-lab'

const THIS_FILE = fileURLToPath(import.meta.url)
const THIS_DIR = dirname(THIS_FILE)
export const REPO_ROOT = resolve(THIS_DIR, '..', '..')

// =================================================================================================
// 1. JSON PAYLOAD TYPES MATCHING `d4-lifted-qldpc-bb12-rust`
// =================================================================================================

export interface PerSectorShuttleTimingJson {
  readonly rms_shuttle_dist_x_um: number
  readonly rms_shuttle_dist_z_um: number
  readonly max_shuttle_dist_x_um: number
  readonly max_shuttle_dist_z_um: number
  readonly optimal_shuttle_time_x_us: number
  readonly optimal_shuttle_time_z_us: number
  readonly shuttle_scale_factor: number
  readonly heating_phonons_x_per_round: number
  readonly heating_phonons_z_per_round: number
  readonly heating_phonons_total_per_round: number
  readonly p_heat_per_round: number
  readonly p_idle_per_round: number
  readonly p_transport_per_round: number
  readonly round_time_us: number
  readonly cycle_time_ms: number
  readonly logical_clock_hz: number
}

export interface SectorDistanceCertJson {
  readonly sector: string
  readonly bnb_lb: number
  readonly bnb_exhausted_up_to: number
  readonly bnb_nodes: number
  readonly isd_ub: number
  readonly bposd_ub: number
  readonly certified_ub: number
  readonly exact_certified: boolean
  readonly witness_defects: number
  readonly witness_dual_nonzero: boolean
}

export interface CodeDistanceCertReportJson {
  readonly code_id: string
  readonly family: string
  readonly spec_summary: string
  readonly modulus: 2 | 3
  readonly n_data: number
  readonly m_x: number
  readonly m_z: number
  readonly n_atoms_shared: number
  readonly n_atoms_dedicated: number
  readonly k_logical: number
  readonly k_qubit_equiv: number
  readonly rank_hx: number
  readonly rank_hz: number
  readonly w_x: number
  readonly w_z: number
  readonly girth_hx: number
  readonly girth_hz: number
  readonly girth_mx: number | null
  readonly girth_mz: number | null
  readonly rms_shuttle_x_um: number
  readonly rms_shuttle_z_um: number
  readonly d_x: SectorDistanceCertJson
  readonly d_z: SectorDistanceCertJson
  readonly d_min_lb: number
  readonly d_min_ub: number
  readonly d_min_exact: boolean
}

export interface ShootoutRowJson {
  readonly regime_id: string
  readonly code_id: string
  readonly family: string
  readonly modulus: 2 | 3
  readonly decoder_mode: string
  readonly n_data: number
  readonly n_atoms_shared: number
  readonly n_atoms_dedicated: number
  readonly k_logical: number
  readonly k_qubit_equiv: number
  readonly w_x: number
  readonly w_z: number
  readonly girth_hx: number
  readonly girth_hz: number
  readonly single_shot: boolean
  readonly rounds_per_cycle: number
  readonly cycles_per_shot: number
  readonly shots: number
  readonly p2q_effective: number
  readonly p_meas_effective: number
  readonly p_leak_effective: number
  readonly p_loss_per_round: number
  readonly shuttle: PerSectorShuttleTimingJson
  readonly hx_failures: number
  readonly hz_failures: number
  readonly joint_failures: number
  readonly raw_undecoded_failures: number
  readonly hx_bp_converged_frac: number
  readonly hz_bp_converged_frac: number
  readonly joint_p1_per_cycle: number
  readonly joint_p1_wilson95_lo: number
  readonly joint_p1_wilson95_hi: number
  readonly joint_p1_cp95_lo: number
  readonly joint_p1_cp95_hi: number
  readonly joint_p1_one_sided_95_upper: number
  readonly joint_p1_per_round: number
  readonly is_zero_failure_bound: boolean
  readonly cycles_per_atom_shared: number
  readonly cycles_per_atom_dedicated: number
  readonly lifetime_per_atom_shared_s: number
  readonly lifetime_per_atom_dedicated_s: number
}

export interface SearchCandidateRowJson {
  readonly family: string
  readonly group_label: string
  readonly modulus: 2 | 3
  readonly n_data: number
  readonly n_atoms_dedicated: number
  readonly k_logical: number
  readonly w_x: number
  readonly w_z: number
  readonly girth_hx: number
  readonly girth_hz: number
  readonly d_isd_ub: number
  readonly kd2_over_n: number
  readonly a_terms: readonly [
    readonly [number, number, number],
    readonly [number, number, number],
    readonly [number, number, number],
  ]
  readonly b_terms: readonly [
    readonly [number, number, number],
    readonly [number, number, number],
    readonly [number, number, number],
  ]
}

export interface FullShootoutPayloadJson {
  readonly module: string
  readonly mode: string
  readonly shots_per_point: number
  readonly parameter_disclosure: {
    readonly k_continuous: number
    readonly k_discrete: number
    readonly continuous_parameters: readonly string[]
    readonly discrete_parameters: readonly string[]
  }
  readonly group_2t_verified: boolean
  readonly group_2t_order: number
  readonly group_2t_conjugacy_classes: number
  readonly search_top_2t_candidates: readonly SearchCandidateRowJson[]
  readonly distance_certifications: readonly CodeDistanceCertReportJson[]
  readonly regime1_ideal_equal_error: readonly ShootoutRowJson[]
  readonly regime2_realistic_hardware: readonly ShootoutRowJson[]
  readonly regime3_stress_with_loss: readonly ShootoutRowJson[]
  readonly paired_negative_controls: {
    readonly osd2_ablation_2t_gf2_bp_osd2: ShootoutRowJson
    readonly osd2_ablation_2t_gf2_bp_only: ShootoutRowJson
    readonly osd2_ablation_bb12_bp_osd2: ShootoutRowJson
    readonly osd2_ablation_bb12_bp_only: ShootoutRowJson
    readonly weight8_girth4_mutant_cert: CodeDistanceCertReportJson
    readonly weight8_girth4_mutant_row: ShootoutRowJson
    readonly rushed_hot_shuttle_optimal: ShootoutRowJson
    readonly rushed_hot_shuttle_04x: ShootoutRowJson
    readonly rushed_phonon_heating_ratio: number
  }
  readonly payload_sha256: string
}

// =================================================================================================
// 2. INDEPENDENT TYPESCRIPT 2T = SL(2, 3) GROUP ALGEBRA & 2BGA DUAL-METHOD CROSS-CHECKER
// =================================================================================================

export interface Group2TTable {
  readonly mul: readonly (readonly number[])[]
  readonly inv: readonly number[]
  readonly conjugacyClasses: number
  readonly nonAbelianPairs: number
}

export function buildHurwitz2TTableTs(): Group2TTable {
  const doubled: [number, number, number, number][] = []
  for (const s of [2, -2]) {
    doubled.push([s, 0, 0, 0], [0, s, 0, 0], [0, 0, s, 0], [0, 0, 0, s])
  }
  for (const sw of [-1, 1]) {
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        for (const sz of [-1, 1]) {
          doubled.push([sw, sx, sy, sz])
        }
      }
    }
  }
  if (doubled.length !== 24) throw new Error(`Expected 24 Hurwitz units, got ${doubled.length}`)

  const keyOf = (d: readonly [number, number, number, number]): string => d.join(',')
  const lookup = new Map<string, number>()
  for (let i = 0; i < 24; i++) lookup.set(keyOf(doubled[i]!), i)

  const mul: number[][] = Array.from({ length: 24 }, () => new Array<number>(24).fill(0))
  for (let i = 0; i < 24; i++) {
    const [w1, x1, y1, z1] = doubled[i]!
    for (let j = 0; j < 24; j++) {
      const [w2, x2, y2, z2] = doubled[j]!
      const p: [number, number, number, number] = [
        (w1 * w2 - x1 * x2 - y1 * y2 - z1 * z2) / 2,
        (w1 * x2 + x1 * w2 + y1 * z2 - z1 * y2) / 2,
        (w1 * y2 - x1 * z2 + y1 * w2 + z1 * x2) / 2,
        (w1 * z2 + x1 * y2 - y1 * x2 + z1 * w2) / 2,
      ]
      const idx = lookup.get(keyOf(p))
      if (idx === undefined) throw new Error(`2T multiplication not closed at (${i}, ${j})`)
      mul[i]![j] = idx
    }
  }

  // Verify associativity, identity, inverses, non-Abelian pairs, and 7 conjugacy classes
  const inv = new Array<number>(24).fill(0)
  let nonAbelianPairs = 0
  for (let a = 0; a < 24; a++) {
    if (mul[0]![a] !== a || mul[a]![0] !== a) throw new Error('2T identity check failed')
    let foundInv = -1
    for (let b = 0; b < 24; b++) {
      if (mul[a]![b] === 0) foundInv = b
      if (mul[a]![b] !== mul[b]![a]) nonAbelianPairs++
      for (let c = 0; c < 24; c++) {
        if (mul[mul[a]![b]!]![c] !== mul[a]![mul[b]![c]!]) {
          throw new Error(`2T associativity failed at (${a},${b},${c})`)
        }
      }
    }
    if (foundInv < 0) throw new Error(`2T inverse missing for ${a}`)
    inv[a] = foundInv
  }

  const cls = new Int32Array(24).fill(-1)
  let nCls = 0
  for (let a = 0; a < 24; a++) {
    if (cls[a] !== -1) continue
    for (let g = 0; g < 24; g++) {
      const conj = mul[mul[g]![a]!]![inv[g]!]!
      cls[conj] = nCls
    }
    nCls++
  }
  return { mul, inv, conjugacyClasses: nCls, nonAbelianPairs }
}

export interface Independent2BgaVerification {
  readonly cssDefects: number
  readonly nData: number
  readonly rankHX: number
  readonly rankHZ: number
  readonly kLogical: number
  readonly minWeightX: number
  readonly maxWeightX: number
  readonly minWeightZ: number
  readonly maxWeightZ: number
  readonly exactGirthHX: number
  readonly exactGirthHZ: number
}

function exactTannerGirthTs(h: SparseModMatrix): number {
  const total = h.rows + h.cols
  let best = Number.POSITIVE_INFINITY
  const dist = new Int32Array(total)
  const parent = new Int32Array(total)
  const queue = new Int32Array(total)

  for (let src = 0; src < h.rows; src++) {
    dist.fill(-1)
    parent.fill(-1)
    let head = 0
    let tail = 0
    dist[src] = 0
    queue[tail++] = src
    while (head < tail) {
      const u = queue[head++]!
      const du = dist[u]!
      if (2 * du >= best) continue
      if (u < h.rows) {
        for (const [c] of h.rowEntries[u]!) {
          const v = h.rows + c
          if (v === parent[u]) continue
          if (dist[v] === -1) {
            dist[v] = du + 1
            parent[v] = u
            queue[tail++] = v
          } else {
            const cyc = du + dist[v]! + 1
            if (cyc < best) best = cyc
          }
        }
      } else {
        const c = u - h.rows
        for (const [r] of h.colEntries[c]!) {
          if (r === parent[u]) continue
          if (dist[r] === -1) {
            dist[r] = du + 1
            parent[r] = u
            queue[tail++] = r
          } else {
            const cyc = du + dist[r]! + 1
            if (cyc < best) best = cyc
          }
        }
      }
    }
    if (best === 4) return 4
  }
  return best
}

export function independentlyVerify2TZmCandidateTs(
  g2t: Group2TTable,
  cand: SearchCandidateRowJson,
): Independent2BgaVerification {
  const m = cand.n_data / 48
  const gOrd = 24 * m
  const nData = 2 * gOrd
  const modulus = cand.modulus
  const negSign = modulus === 2 ? 1 : 2
  const idx = (u: number, r: number): number => u * m + (((r % m) + m) % m)

  const hxTriples: [number, number, number][] = []
  const hzTriples: [number, number, number][] = []
  for (let u = 0; u < 24; u++) {
    for (let r = 0; r < m; r++) {
      const row = idx(u, r)
      for (const [au, ar, ac] of cand.a_terms) {
        const colY = idx(g2t.mul[g2t.inv[au]!]![u]!, (r + m - (ar % m)) % m)
        hxTriples.push([row, colY, ac])
        const colZR = gOrd + idx(g2t.mul[au]![u]!, (r + ar) % m)
        hzTriples.push([row, colZR, (negSign * ac) % modulus])
      }
      for (const [bu, br, bc] of cand.b_terms) {
        const colY = gOrd + idx(g2t.mul[u]![g2t.inv[bu]!]!, (r + m - (br % m)) % m)
        hxTriples.push([row, colY, bc])
        const colZL = idx(g2t.mul[u]![bu]!, (r + br) % m)
        hzTriples.push([row, colZL, bc])
      }
    }
  }
  const hX = buildSparseModMatrix(gOrd, nData, modulus, hxTriples)
  const hZ = buildSparseModMatrix(gOrd, nData, modulus, hzTriples)
  const cssDefects = countMatMulTransposeDefects(hX, hZ)
  const rankHX = exactRankAndNullspaceMod(hX, false).rank
  const rankHZ = exactRankAndNullspaceMod(hZ, false).rank
  const kLogical = nData - rankHX - rankHZ

  let minWX = Number.POSITIVE_INFINITY
  let maxWX = 0
  let minWZ = Number.POSITIVE_INFINITY
  let maxWZ = 0
  for (let r = 0; r < gOrd; r++) {
    const wx = hX.rowEntries[r]!.length
    const wz = hZ.rowEntries[r]!.length
    if (wx < minWX) minWX = wx
    if (wx > maxWX) maxWX = wx
    if (wz < minWZ) minWZ = wz
    if (wz > maxWZ) maxWZ = wz
  }
  return {
    cssDefects,
    nData,
    rankHX,
    rankHZ,
    kLogical,
    minWeightX: minWX,
    maxWeightX: maxWX,
    minWeightZ: minWZ,
    maxWeightZ: maxWZ,
    exactGirthHX: exactTannerGirthTs(hX),
    exactGirthHZ: exactTannerGirthTs(hZ),
  }
}

// =================================================================================================
// 3. INDEPENDENT TYPESCRIPT CROSS-CHECK OF PER-SECTOR RB-87 SHUTTLE PHYSICS & WILSON/CP STATS
// =================================================================================================

export function crossCheckRowPhysicsAndStatsTs(row: ShootoutRowJson): {
  readonly maxRelErrPhysics: number
  readonly maxAbsErrStats: number
} {
  const s = row.shuttle
  const txS = s.optimal_shuttle_time_x_us * 1e-6
  const tzS = s.optimal_shuttle_time_z_us * 1e-6
  const dnX = row.w_x * minJerkHeatingArrayAveraged(s.rms_shuttle_dist_x_um * 1e-6, txS, NOMINAL_TRAP_FREQ_HZ)
  const dnZ = row.w_z * minJerkHeatingArrayAveraged(s.rms_shuttle_dist_z_um * 1e-6, tzS, NOMINAL_TRAP_FREQ_HZ)
  const dnTot = dnX + dnZ
  const pHeat = heatingErrorFromPhonons(dnTot, NOMINAL_TRAP_FREQ_HZ)
  const qutritReadoutMult =
    row.modulus === 3 && row.regime_id !== 'regime1_ideal_equal_error' ? 1.5 : 1.0
  const readoutS = MID_CIRCUIT_READOUT_S * qutritReadoutMult
  const reloadS = row.p_loss_per_round > 0 ? RESERVOIR_RELOAD_OVERHEAD_S : 0.0
  const roundTimeS =
    row.w_x * (2.0 * txS + RYDBERG_GATE_DURATION_S) +
    row.w_z * (2.0 * tzS + RYDBERG_GATE_DURATION_S) +
    2.0 * readoutS +
    reloadS
  const pIdle = -Math.expm1(-roundTimeS / NOMINAL_T2_S)
  const pTrans = 1.0 - (1.0 - pHeat) * (1.0 - pIdle)
  const cycleMs = row.rounds_per_cycle * roundTimeS * 1e3
  const clkHz = 1000.0 / cycleMs

  const relErr = (a: number, b: number): number => Math.abs(a - b) / Math.max(1e-15, Math.abs(b))
  const maxRelErrPhysics = Math.max(
    relErr(dnTot, s.heating_phonons_total_per_round),
    relErr(pHeat, s.p_heat_per_round),
    relErr(pIdle, s.p_idle_per_round),
    relErr(pTrans, s.p_transport_per_round),
    relErr(cycleMs, s.cycle_time_ms),
    relErr(clkHz, s.logical_clock_hz),
  )

  // Cross-check Wilson 95%, Clopper-Pearson 95%, k_eq, cycles/atom, lifetime/atom
  const kEqExpected = row.modulus === 2 ? row.k_logical : row.k_logical * LOG2_OF_3
  const pRaw = row.joint_failures / row.shots
  const toP1 = (pShot: number): number => {
    const blk = 1.0 - Math.pow(1.0 - pShot, 1.0 / row.cycles_per_shot)
    return perLogicalErrorRate(blk, kEqExpected)
  }
  const cp = clopperPearsonInterval(row.joint_failures, row.shots, 0.05)
  const z = 1.959963984540054
  const z2 = z * z
  const denom = 1.0 + z2 / row.shots
  const center = (pRaw + z2 / (2.0 * row.shots)) / denom
  const half = (z / denom) * Math.sqrt((pRaw * (1.0 - pRaw)) / row.shots + z2 / (4.0 * row.shots * row.shots))
  const wLo = Math.max(0.0, center - half)
  const wHi = Math.min(1.0, center + half)

  const pEff = row.joint_failures === 0 ? toP1(cp.oneSidedUpper95) : toP1(pRaw)
  const cycDed = kEqExpected / (row.n_atoms_dedicated * pEff)
  const tauDed = cycDed * (cycleMs * 1e-3)

  const maxAbsErrStats = Math.max(
    Math.abs(toP1(pRaw) - row.joint_p1_per_cycle),
    Math.abs(toP1(wLo) - row.joint_p1_wilson95_lo),
    Math.abs(toP1(wHi) - row.joint_p1_wilson95_hi),
    Math.abs(toP1(cp.lower) - row.joint_p1_cp95_lo),
    Math.abs(toP1(cp.upper) - row.joint_p1_cp95_hi),
    relErr(cycDed, row.cycles_per_atom_dedicated),
    relErr(tauDed, row.lifetime_per_atom_dedicated_s),
  )
  return { maxRelErrPhysics, maxAbsErrStats }
}

// =================================================================================================
// 4. LOAD OR EXECUTE COMPILED RUST ENGINE (FAIL-CLOSED)
// =================================================================================================

export function resolveRustArtifactPath(smoke: boolean): string {
  return resolve(
    REPO_ROOT,
    'code/compute/physics/d4-lifted-qldpc-bb12-rust',
    smoke ? 'results-smoke.json' : 'results-full.json',
  )
}

export function resolveRustBinaryPath(): string {
  return resolve(REPO_ROOT, 'target/release/d4-lifted-qldpc-bb12-rust')
}

export function verifyPayloadSha256Ts(raw: string, payload: FullShootoutPayloadJson): {
  readonly matched: boolean
  readonly recomputed: string
} {
  const expectedLine = `"payload_sha256": "${payload.payload_sha256}"`
  const stripped = raw.replace(expectedLine, '"payload_sha256": ""')
  if (stripped === raw) {
    return { matched: false, recomputed: '' }
  }
  const recomputed = createHash('sha256').update(stripped).digest('hex')
  return { matched: recomputed === payload.payload_sha256, recomputed }
}

export function independentlyVerifyIbmBb12Ts(): Independent2BgaVerification {
  const ell = 12
  const m = 6
  const half = ell * m
  const nData = 2 * half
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
  const hxTriples: [number, number, number][] = []
  const hzTriples: [number, number, number][] = []
  for (let a = 0; a < ell; a++) {
    for (let b = 0; b < m; b++) {
      const row = idx(a, b)
      for (const [da, db] of aShifts) {
        hxTriples.push([row, idx(a + da, b + db), 1])
        hzTriples.push([row, half + idx(a - da, b - db), 1])
      }
      for (const [da, db] of bShifts) {
        hxTriples.push([row, half + idx(a + da, b + db), 1])
        hzTriples.push([row, idx(a - da, b - db), 1])
      }
    }
  }
  const hX = buildSparseModMatrix(half, nData, 2, hxTriples)
  const hZ = buildSparseModMatrix(half, nData, 2, hzTriples)
  const cssDefects = countMatMulTransposeDefects(hX, hZ)
  const rankHX = exactRankAndNullspaceMod(hX, false).rank
  const rankHZ = exactRankAndNullspaceMod(hZ, false).rank
  let minWX = Number.POSITIVE_INFINITY
  let maxWX = 0
  let minWZ = Number.POSITIVE_INFINITY
  let maxWZ = 0
  for (let r = 0; r < half; r++) {
    const wx = hX.rowEntries[r]!.length
    const wz = hZ.rowEntries[r]!.length
    if (wx < minWX) minWX = wx
    if (wx > maxWX) maxWX = wx
    if (wz < minWZ) minWZ = wz
    if (wz > maxWZ) maxWZ = wz
  }
  return {
    cssDefects,
    nData,
    rankHX,
    rankHZ,
    kLogical: nData - rankHX - rankHZ,
    minWeightX: minWX,
    maxWeightX: maxWX,
    minWeightZ: minWZ,
    maxWeightZ: maxWZ,
    exactGirthHX: exactTannerGirthTs(hX),
    exactGirthHZ: exactTannerGirthTs(hZ),
  }
}

export function independentlyVerify4DD2x2TwistTs(modulus: 2 | 3): {
  readonly cssDefects: number
  readonly metaXDefects: number
  readonly metaZDefects: number
  readonly nData: number
  readonly rankHX: number
  readonly rankHZ: number
  readonly kLogical: number
  readonly minWeightX: number
  readonly maxWeightX: number
  readonly minWeightZ: number
  readonly maxWeightZ: number
  readonly exactGirthHX: number
  readonly exactGirthHZ: number
} {
  // Exact canonical quotient T^4 / (2 D_2 + 2 D_2) with basis columns
  // [[2,2,0,0],[2,-2,0,0],[0,0,2,2],[0,0,2,-2]] (index-2 sublattice of 2 D_4, V = 64).
  // Equivalent in each 2D plane (x0,x1) and (x2,x3) to reducing mod (2,2) and (2,-2):
  // x0 + x1 mod 4 and x0 - x1 mod 4 with same parity (8 vertices per plane => 8*8 = 64).
  const canon2 = (a: number, b: number): [number, number] => {
    const s = (((a + b) % 4) + 4) % 4
    const d = (((a - b) % 4) + 4) % 4
    return [s, d]
  }
  const verts: [number, number, number, number][] = []
  const keyToId = new Map<string, number>()
  for (let s0 = 0; s0 < 4; s0++) {
    for (let d0 = 0; d0 < 4; d0++) {
      if ((s0 + d0) % 2 !== 0) continue
      for (let s1 = 0; s1 < 4; s1++) {
        for (let d1 = 0; d1 < 4; d1++) {
          if ((s1 + d1) % 2 !== 0) continue
          const k = `${s0},${d0},${s1},${d1}`
          keyToId.set(k, verts.length)
          verts.push([s0, d0, s1, d1])
        }
      }
    }
  }
  const v = verts.length
  if (v !== 64) throw new Error(`Expected V=64 for 2D2+2D2 quotient, got ${v}`)

  const shiftId = (u: number, ax: number): number => {
    const [s0, d0, s1, d1] = verts[u]!
    let ns0 = s0
    let nd0 = d0
    let ns1 = s1
    let nd1 = d1
    if (ax === 0) {
      ns0 = (s0 + 1) % 4
      nd0 = (d0 + 1) % 4
    } else if (ax === 1) {
      ns0 = (s0 + 1) % 4
      nd0 = (d0 + 3) % 4
    } else if (ax === 2) {
      ns1 = (s1 + 1) % 4
      nd1 = (d1 + 1) % 4
    } else {
      ns1 = (s1 + 1) % 4
      nd1 = (d1 + 3) % 4
    }
    const _unused = canon2(0, 0)
    void _unused
    return keyToId.get(`${ns0},${nd0},${ns1},${nd1}`)!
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
  const pairIdx = (a: number, b: number): number =>
    c2Pairs.findIndex(([x, y]) => x === a && y === b)
  const neg1 = modulus === 2 ? 1 : 2
  const d1: [number, number, number][] = []
  const d2: [number, number, number][] = []
  const d3t: [number, number, number][] = []
  const d4t: [number, number, number][] = []

  for (let u = 0; u < v; u++) {
    for (let mu = 0; mu < 4; mu++) {
      const col = mu * v + u
      d1.push([u, col, 1])
      d1.push([shiftId(u, mu), col, neg1])
    }
    for (let pId = 0; pId < c2Pairs.length; pId++) {
      const [mu, nu] = c2Pairs[pId]!
      const col = pId * v + u
      d2.push([nu * v + u, col, 1])
      d2.push([nu * v + shiftId(u, mu), col, neg1])
      d2.push([mu * v + u, col, neg1])
      d2.push([mu * v + shiftId(u, nu), col, 1])
    }
    for (let tId = 0; tId < c3Triples.length; tId++) {
      const [a, b, c] = c3Triples[tId]!
      const row = tId * v + u
      const subs: readonly [number, number, number, number][] = [
        [a, b, c, 1],
        [b, a, c, neg1],
        [c, a, b, 1],
      ]
      for (const [dropped, f0, f1, kSign] of subs) {
        const pId = pairIdx(f0, f1)
        const s1 = (modulus - kSign) % modulus
        d3t.push([row, pId * v + u, kSign])
        d3t.push([row, pId * v + shiftId(u, dropped), s1])
      }
    }
    for (let dropPos = 0; dropPos < 4; dropPos++) {
      const kSign = dropPos % 2 === 0 ? 1 : neg1
      const rem = [0, 1, 2, 3].filter((ax) => ax !== dropPos)
      const tId = c3Triples.findIndex(([a, b, c]) => a === rem[0] && b === rem[1] && c === rem[2])
      const s1 = (modulus - kSign) % modulus
      d4t.push([u, tId * v + u, kSign])
      d4t.push([u, tId * v + shiftId(u, dropPos), s1])
    }
  }

  const mX = buildSparseModMatrix(v, 4 * v, modulus, d1)
  const hX = buildSparseModMatrix(4 * v, 6 * v, modulus, d2)
  const hZ = buildSparseModMatrix(4 * v, 6 * v, modulus, d3t)
  const mZ = buildSparseModMatrix(v, 4 * v, modulus, d4t)

  const countDirectDefects = (a: SparseModMatrix, b: SparseModMatrix): number => {
    let defects = 0
    for (let r = 0; r < a.rows; r++) {
      const acc = new Map<number, number>()
      for (const [k, av] of a.rowEntries[r]!) {
        for (const [c, bv] of b.rowEntries[k]!) {
          acc.set(c, ((acc.get(c) ?? 0) + av * bv) % modulus)
        }
      }
      for (const val of acc.values()) {
        if (val % modulus !== 0) defects++
      }
    }
    return defects
  }

  const cssDefects = countMatMulTransposeDefects(hX, hZ)
  const metaXDefects = countDirectDefects(mX, hX)
  const metaZDefects = countDirectDefects(mZ, hZ)
  const rankHX = exactRankAndNullspaceMod(hX, false).rank
  const rankHZ = exactRankAndNullspaceMod(hZ, false).rank
  let minWX = Number.POSITIVE_INFINITY
  let maxWX = 0
  let minWZ = Number.POSITIVE_INFINITY
  let maxWZ = 0
  for (let r = 0; r < 4 * v; r++) {
    const wx = hX.rowEntries[r]!.length
    const wz = hZ.rowEntries[r]!.length
    if (wx < minWX) minWX = wx
    if (wx > maxWX) maxWX = wx
    if (wz < minWZ) minWZ = wz
    if (wz > maxWZ) maxWZ = wz
  }
  return {
    cssDefects,
    metaXDefects,
    metaZDefects,
    nData: 6 * v,
    rankHX,
    rankHZ,
    kLogical: 6 * v - rankHX - rankHZ,
    minWeightX: minWX,
    maxWeightX: maxWX,
    minWeightZ: minWZ,
    maxWeightZ: maxWZ,
    exactGirthHX: exactTannerGirthTs(hX),
    exactGirthHZ: exactTannerGirthTs(hZ),
  }
}

export function loadOrRunD4LiftedQldpcShootout(options: {
  readonly smoke?: boolean
  readonly forceRunBinary?: boolean
} = {}): { readonly payload: FullShootoutPayloadJson; readonly rawSha256: string; readonly raw: string } {
  const smoke = options.smoke ?? false
  const artifactPath = resolveRustArtifactPath(smoke)
  let raw: string
  if (!options.forceRunBinary && existsSync(artifactPath)) {
    raw = readFileSync(artifactPath, 'utf8')
  } else {
    const binPath = resolveRustBinaryPath()
    if (!existsSync(binPath)) {
      throw new Error(
        `Missing compiled Rust binary at ${binPath} and missing artifact ${artifactPath}`,
      )
    }
    raw = execFileSync(binPath, ['--mode', smoke ? 'smoke' : 'full'], {
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'ignore'],
    })
  }
  const rawSha256 = createHash('sha256').update(raw).digest('hex')
  const payload = JSON.parse(raw) as FullShootoutPayloadJson
  if (payload.module !== 'd4-lifted-qldpc-bb12-shootout') {
    throw new Error(`Unexpected Rust payload module: ${payload.module}`)
  }
  return { payload, rawSha256, raw }
}
