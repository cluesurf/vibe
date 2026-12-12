// Independent TypeScript parity verifier for Hurwitz Prime-Norm Quotient Orbits,
// 25-Coloring Unification, Multiscale RG Isotropy, Conflict-Free Schedules, and 2T Codes on D_4.
// Strict deterministic arithmetic (zero Math.random, zero external runtime dependencies).

export interface UnitDiffCensusPayload {
  total_units: number
  non_identity_units: number
  norm_counts: Record<string, number>
}

export interface KerColor25CheckPayload {
  quotient_size: number
  ball1_size: number
  ball1_bijects_to_f5_sq: boolean
  all_mq5_images_have_color_zero: boolean
  all_color_zero_in_mq5_d4: boolean
  checked_lattice_box_points: number
}

export interface QuotientOrbitEntryPayload {
  label: string
  kind: string
  q: [number, number, number, number]
  norm: number
  gcd_with_6: number
  quotient_size: number
  nonzero_size: number
  orbit_count: number
  orbit_size_histogram: Record<string, number>
  all_nonzero_orbits_size_24: boolean
  expected_orbits_formula: number | null
  max_stabilizer_order: number
  is_single_transitive_orbit: boolean
}

export interface Study1Payload {
  unit_diff_census: UnitDiffCensusPayload
  ker_color25_unification: KerColor25CheckPayload
  quotients: QuotientOrbitEntryPayload[]
  all_coprime6_strictly_free: boolean
  unique_single_orbit_prime: number
  non_free_controls_have_stabilizers: boolean
}

export interface PrimeRgEntryPayload {
  p: number
  q: [number, number, number, number]
  scale_factor: number
  block_size: number
  rotation_angle_rad: number
  cos_two_theta_exact: string
  rotation_orthogonality_err: number
  voronoi_norm_sq_shell_histogram: Record<string, number>
  voronoi_boundary_tie_cosets: number
  all_strict_voronoi_shells_2t_invariant: boolean
  bz_aliasing_rms_low_k: number
  bz_aliasing_max_low_k: number
  coarse_d4_anisotropy_k025: number
  coarse_d4_anisotropy_k050: number
  coarse_d4_anisotropy_k100: number
  coarse_d4_dispersion_rel_err_k050: number
}

export interface Z4BlockingControlPayload {
  scale_l: number
  block_size: number
  bz_aliasing_rms_low_k: number
  bz_aliasing_max_low_k: number
  coarse_z4_anisotropy_k025: number
  coarse_z4_anisotropy_k050: number
  coarse_z4_anisotropy_k100: number
}

export interface Study2Payload {
  d4_prime_blocks: PrimeRgEntryPayload[]
  z4_controls: Z4BlockingControlPayload[]
  d4_beats_z4_isotropy_factor_at_k050: number
  p5_has_tightest_coarse_uv_resolution: boolean
}

export interface ScheduleCheckEntryPayload {
  p: number
  q: [number, number, number, number]
  num_colors: number
  distance1_conflict_free: boolean
  distance2_conflict_free: boolean
  distance1_collisions: number
  distance2_collisions: number
}

export interface QuotientCodeEntryPayload {
  p: number
  n_total: number
  n_nonzero: number
  free_2t_orbits: number
  cayley_2t_commutation_max_residual: number
  orbit_check_2t_invariance_max_residual: number
  cayley_gf2_rank: number
  cayley_gf3_rank: number
  cayley_plus_id_gf2_rank: number
  cayley_plus_id_gf3_rank: number
  cayley_gf2_self_orthogonal: boolean
  cayley_gf3_self_orthogonal: boolean
  orbit_css_gf2_self_orthogonal: boolean
  orbit_css_gf3_self_orthogonal: boolean
  orbit_css_n: number
  orbit_css_k: number
  orbit_css_d_exact: number
  orbit_css_rate: number
  cayley_spectral_gap_real: number
  candid_distance_verdict: string
}

export interface Study3Payload {
  schedules: ScheduleCheckEntryPayload[]
  sharp_minimum_distance2_colors: number
  p5_achieves_sharp_minimum: boolean
  quotient_codes: QuotientCodeEntryPayload[]
  all_2t_commutation_residuals_below_1e_15: boolean
  flat_quotient_codes_give_asymptotic_distance_scaling: boolean
}

export interface TierCHonestyPayload {
  ker_25_coloring_eq_norm5_blocking_proved: boolean
  bezout_free_action_coprime6_proved: boolean
  p5_unique_single_orbit_prime_proved: boolean
  divisibility_24_divides_m2_minus_1_holds_for_composites: boolean
  divisibility_alone_forces_24cell_universe: boolean
  curved_3434_hyperbolic_blocking_lift_proved: boolean
  flat_quotient_codes_yield_asymptotic_qldpc_distance: boolean
}

export interface HurwitzPrimeOrbitPayload {
  module: string
  mode: string
  wall_ms: number
  study1_orbit_decomposition: Study1Payload
  study2_multiscale_rg: Study2Payload
  study3_schedules_and_codes: Study3Payload
  tier_c_honesty: TierCHonestyPayload
}

export type Vec4 = readonly [number, number, number, number]

interface Quat2 {
  readonly a: number
  readonly b: number
  readonly c: number
  readonly d: number
}

const QUAT2_ONE: Quat2 = { a: 2, b: 0, c: 0, d: 0 }

function modPos(a: number, m: number): number {
  return ((a % m) + m) % m
}

function divEuclid(a: number, b: number): number {
  const r = modPos(a, b)
  return (a - r) / b
}

function quat2Mul(x: Quat2, y: Quat2): Quat2 {
  const r0 = x.a * y.a - x.b * y.b - x.c * y.c - x.d * y.d
  const r1 = x.a * y.b + x.b * y.a + x.c * y.d - x.d * y.c
  const r2 = x.a * y.c - x.b * y.d + x.c * y.a + x.d * y.b
  const r3 = x.a * y.d + x.b * y.c - x.c * y.b + x.d * y.a
  return { a: r0 / 2, b: r1 / 2, c: r2 / 2, d: r3 / 2 }
}

function hurwitzNorm(q: Quat2): number {
  return (q.a * q.a + q.b * q.b + q.c * q.c + q.d * q.d) / 4
}

export function hurwitz2TUnits(dropHalfUnits = false): Quat2[] {
  const out: Quat2[] = []
  for (const s of [2, -2]) {
    out.push({ a: s, b: 0, c: 0, d: 0 })
    out.push({ a: 0, b: s, c: 0, d: 0 })
    out.push({ a: 0, b: 0, c: s, d: 0 })
    out.push({ a: 0, b: 0, c: 0, d: s })
  }
  if (!dropHalfUnits) {
    for (const sa of [-1, 1]) {
      for (const sb of [-1, 1]) {
        for (const sc of [-1, 1]) {
          for (const sd of [-1, 1]) {
            out.push({ a: sa, b: sb, c: sc, d: sd })
          }
        }
      }
    }
  }
  return out
}

export function d4Roots24Ts(): Vec4[] {
  const roots: Vec4[] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [-1, 1]) {
        for (const sj of [-1, 1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[i] = si
          v[j] = sj
          roots.push(v)
        }
      }
    }
  }
  return roots
}

export function d4PosRoots12Ts(): Vec4[] {
  const roots: Vec4[] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const sj of [-1, 1]) {
        const v: [number, number, number, number] = [0, 0, 0, 0]
        v[i] = 1
        v[j] = sj
        roots.push(v)
      }
    }
  }
  return roots
}

function leftQuatMulVec(q: Vec4, x: Vec4): Vec4 {
  const [a, b, c, d] = q
  const [x0, x1, x2, x3] = x
  return [
    a * x0 - b * x1 - c * x2 - d * x3,
    b * x0 + a * x1 - d * x2 + c * x3,
    c * x0 + d * x1 + a * x2 - b * x3,
    d * x0 - c * x1 + b * x2 + a * x3,
  ]
}

const B_D4_COLS: readonly Vec4[] = [
  [2, 0, 0, 0],
  [1, 1, 0, 0],
  [1, 0, 1, 0],
  [1, 0, 0, 1],
]

function d4ToBasis(x: Vec4): [number, number, number, number] {
  return [(x[0] - x[1] - x[2] - x[3]) / 2, x[1], x[2], x[3]]
}

function basisToD4(u: Vec4): Vec4 {
  return [2 * u[0] + u[1] + u[2] + u[3], u[1], u[2], u[3]]
}

function d4RightMulUnit(x: Vec4, u: Quat2): Vec4 {
  const p = quat2Mul({ a: 2 * x[0], b: 2 * x[1], c: 2 * x[2], d: 2 * x[3] }, u)
  return [p.a / 2, p.b / 2, p.c / 2, p.d / 2]
}

function columnHnf4x4(inputCols: readonly [number, number, number, number][]): number[][] {
  const cols: [number, number, number, number][] = inputCols.map((c) => [c[0], c[1], c[2], c[3]])
  for (let row = 0; row < 4; row++) {
    for (let guard = 0; guard < 128; guard++) {
      let bestCol = -1
      let bestAbs = Number.POSITIVE_INFINITY
      for (let j = row; j < 4; j++) {
        const col = cols[j]!
        const v = Math.abs(col[row]!)
        if (v > 0 && v < bestAbs) {
          bestAbs = v
          bestCol = j
        }
      }
      if (bestCol < 0) {
        throw new Error('Singular matrix in HNF')
      }
      if (bestCol !== row) {
        const tmp = cols[row]!
        cols[row] = cols[bestCol]!
        cols[bestCol] = tmp
      }
      const pivCol = cols[row]!
      if (pivCol[row]! < 0) {
        for (let r = 0; r < 4; r++) {
          pivCol[r] = -pivCol[r]!
        }
      }
      const pivVal = pivCol[row]!
      for (let j = row + 1; j < 4; j++) {
        const cj = cols[j]!
        if (cj[row]! !== 0) {
          const q = divEuclid(cj[row]!, pivVal)
          for (let r = 0; r < 4; r++) {
            cj[r] = cj[r]! - q * pivCol[r]!
          }
        }
      }
      let allZero = true
      for (let j = row + 1; j < 4; j++) {
        if (cols[j]![row]! !== 0) {
          allZero = false
          break
        }
      }
      if (allZero) break
    }
    const pivCol = cols[row]!
    if (pivCol[row]! < 0) {
      for (let r = 0; r < 4; r++) {
        pivCol[r] = -pivCol[r]!
      }
    }
    const pivVal = pivCol[row]!
    for (let j = 0; j < row; j++) {
      const cj = cols[j]!
      const q = divEuclid(cj[row]!, pivVal)
      for (let r = 0; r < 4; r++) {
        cj[r] = cj[r]! - q * pivCol[r]!
      }
    }
  }
  const h: number[][] = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      h[r]![c] = cols[c]![r]!
    }
  }
  return h
}

export class D4QuotientTs {
  readonly q: Vec4
  readonly norm: number
  readonly hnf: number[][]
  readonly size: number
  readonly cosets: Vec4[]
  readonly keyToIndex: Map<string, number>

  constructor(q: Vec4) {
    this.q = q
    this.norm = q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]
    const cols: [number, number, number, number][] = B_D4_COLS.map((bCol) =>
      d4ToBasis(leftQuatMulVec(q, bCol)),
    )
    this.hnf = columnHnf4x4(cols)
    const d0 = this.hnf[0]![0]!
    const d1 = this.hnf[1]![1]!
    const d2 = this.hnf[2]![2]!
    const d3 = this.hnf[3]![3]!
    this.size = d0 * d1 * d2 * d3
    this.cosets = []
    this.keyToIndex = new Map()
    for (let r0 = 0; r0 < d0; r0++) {
      for (let r1 = 0; r1 < d1; r1++) {
        for (let r2 = 0; r2 < d2; r2++) {
          for (let r3 = 0; r3 < d3; r3++) {
            const v: Vec4 = [r0, r1, r2, r3]
            const idx = this.cosets.length
            this.cosets.push(v)
            this.keyToIndex.set(`${r0},${r1},${r2},${r3}`, idx)
          }
        }
      }
    }
  }

  reduceD4(x: Vec4): [number, number, number, number] {
    const u = d4ToBasis(x)
    for (let row = 0; row < 4; row++) {
      const hRow = this.hnf[row]!
      const q = divEuclid(u[row]!, hRow[row]!)
      for (let r = row; r < 4; r++) {
        u[r] = u[r]! - q * this.hnf[r]![row]!
      }
    }
    return u
  }

  indexOfD4(x: Vec4): number {
    const u = this.reduceD4(x)
    const idx = this.keyToIndex.get(`${u[0]},${u[1]},${u[2]},${u[3]}`)
    if (idx === undefined) {
      throw new Error(`Missing coset key ${u.join(',')}`)
    }
    return idx
  }

  rightMulCoset(cosetIdx: number, u: Quat2): number {
    const x = basisToD4(this.cosets[cosetIdx]!)
    return this.indexOfD4(d4RightMulUnit(x, u))
  }
}

export function auditKerColor25Ts(opts?: { colorWeight?: number }): {
  ball1UniqueColors: number
  allMq5Zero: boolean
  kerEqualsMq5: boolean
} {
  const w = opts?.colorWeight ?? 2
  const color = (x: Vec4): string => `${modPos(x[0] + w * x[1], 5)},${modPos(x[2] + w * x[3], 5)}`
  const roots = d4Roots24Ts()
  const seen = new Set<string>()
  seen.add(color([0, 0, 0, 0]))
  for (const r of roots) {
    seen.add(color(r))
  }
  const q5 = new D4QuotientTs([1, 2, 0, 0])
  let allMq5Zero = true
  let kerEqualsMq5 = true
  for (let x0 = -2; x0 <= 2; x0++) {
    for (let x1 = -2; x1 <= 2; x1++) {
      for (let x2 = -2; x2 <= 2; x2++) {
        for (let x3 = -2; x3 <= 2; x3++) {
          if (modPos(x0 + x1 + x2 + x3, 2) !== 0) continue
          const x: Vec4 = [x0, x1, x2, x3]
          const mx = leftQuatMulVec([1, 2, 0, 0], x)
          if (color(mx) !== '0,0') allMq5Zero = false
          const inMq5 = q5.indexOfD4(x) === q5.indexOfD4([0, 0, 0, 0])
          if ((color(x) === '0,0') !== inMq5) kerEqualsMq5 = false
        }
      }
    }
  }
  return { ball1UniqueColors: seen.size, allMq5Zero, kerEqualsMq5 }
}

export function auditUnitDiffCensusTs(opts?: { dropHalfUnits?: boolean }): {
  totalUnits: number
  nonIdentityCount: number
  counts: Record<number, number>
} {
  const units = hurwitz2TUnits(opts?.dropHalfUnits ?? false)
  const counts: Record<number, number> = {}
  let nonId = 0
  for (const u of units) {
    if (u.a === QUAT2_ONE.a && u.b === 0 && u.c === 0 && u.d === 0) continue
    nonId += 1
    const n = hurwitzNorm({ a: u.a - 2, b: u.b, c: u.c, d: u.d })
    counts[n] = (counts[n] ?? 0) + 1
  }
  return { totalUnits: units.length, nonIdentityCount: nonId, counts }
}

export function auditQuotientOrbitsTs(
  q: Vec4,
  opts?: { orbitDivisor?: number },
): {
  norm: number
  quotientSize: number
  orbitCount: number
  expectedOrbits: number
  allOrbits24: boolean
  maxStabilizer: number
  preservesD4ParityIff: boolean
} {
  const units = hurwitz2TUnits(false)
  const quot = new D4QuotientTs(q)
  const zeroIdx = quot.indexOfD4([0, 0, 0, 0])
  const visited = new Uint8Array(quot.size)
  visited[zeroIdx] = 1
  let orbitCount = 0
  let allOrbits24 = true
  let maxStabilizer = 1
  for (let i = 0; i < quot.size; i++) {
    if (visited[i] === 1) continue
    const orb = new Set<number>()
    let stab = 0
    for (const u of units) {
      const img = quot.rightMulCoset(i, u)
      orb.add(img)
      if (img === i) stab += 1
    }
    if (stab > maxStabilizer) maxStabilizer = stab
    if (orb.size !== 24) allOrbits24 = false
    for (const m of orb) visited[m] = 1
    orbitCount += 1
  }
  const divisor = opts?.orbitDivisor ?? 24
  const expectedOrbits = (quot.norm * quot.norm - 1) / divisor

  // Check D_4 parity iff on all 16 {0, 1}^4 corner vectors.
  let preservesD4ParityIff = true
  for (let mask = 0; mask < 16; mask++) {
    const x: Vec4 = [mask & 1, (mask >> 1) & 1, (mask >> 2) & 1, (mask >> 3) & 1]
    const y = leftQuatMulVec(q, x)
    const px = modPos(x[0] + x[1] + x[2] + x[3], 2) === 0
    const py = modPos(y[0] + y[1] + y[2] + y[3], 2) === 0
    if (px !== py) preservesD4ParityIff = false
  }

  return {
    norm: quot.norm,
    quotientSize: quot.size,
    orbitCount,
    expectedOrbits,
    allOrbits24,
    maxStabilizer,
    preservesD4ParityIff,
  }
}

export function auditDistance2ScheduleTs(q: Vec4): {
  numColors: number
  d1Collisions: number
  d2Collisions: number
  conflictFreeD2: boolean
} {
  const roots = d4Roots24Ts()
  const quot = new D4QuotientTs(q)
  const zeroIdx = quot.indexOfD4([0, 0, 0, 0])
  let d1 = 0
  for (const r of roots) {
    if (quot.indexOfD4(r) === zeroIdx) d1 += 1
  }
  let d2 = 0
  for (const a of roots) {
    for (const b of roots) {
      const s: Vec4 = [a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3]]
      if (s[0] === 0 && s[1] === 0 && s[2] === 0 && s[3] === 0) continue
      if (quot.indexOfD4(s) === zeroIdx) d2 += 1
    }
  }
  return {
    numColors: quot.size,
    d1Collisions: d1,
    d2Collisions: d2,
    conflictFreeD2: d1 === 0 && d2 === 0,
  }
}

export function auditCoarseDispersionIsotropyTs(
  q: Vec4,
  opts?: { useZ4Stencil?: boolean },
): {
  d4AnisotropyK050: number
  z4AnisotropyK050: number
  improvementFactor: number
} {
  const s2 = 1 / Math.SQRT2
  const s3 = 1 / Math.sqrt(3)
  const s5 = 1 / Math.sqrt(5)
  const s6 = 1 / Math.sqrt(6)
  const s14 = 1 / Math.sqrt(14)
  const dirs: Vec4[] = [
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [s2, s2, 0, 0],
    [s2, -s2, 0, 0],
    [s3, s3, s3, 0],
    [0.5, 0.5, 0.5, 0.5],
    [0.5, 0.5, 0.5, -0.5],
    [2 * s5, s5, 0, 0],
    [2 * s6, s6, s6, 0],
    [3 * s14, 2 * s14, s14, 0],
  ]
  const p = q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]
  const scale = Math.sqrt(p)
  const posRoots = d4PosRoots12Ts()

  const evalD4 = (k: Vec4): number => {
    if (opts?.useZ4Stencil) {
      let s = 0
      for (let mu = 0; mu < 4; mu++) {
        s += 2 * (1 - Math.cos(scale * k[mu]!))
      }
      return s / p
    }
    let s = 0
    for (const r of posRoots) {
      const rr = leftQuatMulVec(q, r)
      const dot = rr[0] * k[0] + rr[1] * k[1] + rr[2] * k[2] + rr[3] * k[3]
      s += 1 - Math.cos(dot)
    }
    return s / (3 * p)
  }

  const evalZ4 = (k: Vec4): number => {
    let s = 0
    for (let mu = 0; mu < 4; mu++) {
      s += 2 * (1 - Math.cos(2 * k[mu]!))
    }
    return s / 4
  }

  const rotDirs: Vec4[] = dirs.map((d) => {
    const r = leftQuatMulVec(q, d)
    return [r[0] / scale, r[1] / scale, r[2] / scale, r[3] / scale]
  })

  const spread = (fn: (k: Vec4) => number, kMag: number, probeDirs: readonly Vec4[]): number => {
    const vals = probeDirs.map((d) => fn([d[0] * kMag, d[1] * kMag, d[2] * kMag, d[3] * kMag]))
    const mn = Math.min(...vals)
    const mx = Math.max(...vals)
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length
    return (mx - mn) / mean
  }

  const d4Aniso = spread(evalD4, 0.5 / scale, opts?.useZ4Stencil ? dirs : rotDirs)
  const z4Aniso = spread(evalZ4, 0.5 / 2, dirs)
  return {
    d4AnisotropyK050: d4Aniso,
    z4AnisotropyK050: z4Aniso,
    improvementFactor: z4Aniso / Math.max(d4Aniso, 1e-18),
  }
}
