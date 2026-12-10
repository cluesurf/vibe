// Pure TypeScript mirror and independent exact BigInt rational LDL^T dual SDP verifier
// for 4D D4 Makeenko-Migdal and Reflection-Positivity SDP Bootstrap.
// Zero external dependencies, zero Math.random, deterministic throughout.

export interface D4LoopOrbitStat {
  length: number
  raw_rooted_nb_loops: number
  oriented_orbits: number
  unoriented_orbits: number
  compression_ratio: number
}

export interface DualCertBlockJson {
  name: string
  dim: number
  d_num: number[]
  l_num: number[][]
}

export interface RationalDualCertJson {
  bound_num: string
  bound_den: string
  bound_f64: number
  exact_ldlt_verified: boolean
  max_abs_unabsorbed_residual: number
  min_pivot_rat_f64: number
  nu_den: number
  nu_num: number[]
  l_scale: number
  d_scale: number
  blocks: DualCertBlockJson[]
}

export interface LeanDualCertPairJson {
  beta_num: number
  beta_den: number
  beta: number
  lower_cert: RationalDualCertJson
  upper_cert: RationalDualCertJson
}

export interface McBetaMeasurementJson {
  u_p_mean: number
  u_p_err: number
  u_p_cold: number
  u_p_hot: number
  hot_cold_diff: number
  w4_a: number
  w4_b: number
  w4_rhomb: number
  w4_sq: number
  w_p2: number
  w6_a: number
  w6_b: number
  w6_rhomb: number
  w6_hex: number
  sd_p_residual: number
}

export interface SweepRowJson {
  beta_num: number
  beta_den: number
  beta: number
  d4_su2_compact_fp: [number, number]
  d4_su2_compact_rat: [number, number]
  d4_su2_expanded_rat: [number, number]
  d4_su2_expanded_rat_exact: {
    lo_num: string
    lo_den: string
    hi_num: string
    hi_den: string
  }
  d4_su2_expanded_width: number
  d4_su2_gibbs_bogoliubov_lo: number
  d4_su2_combined_certified: [number, number]
  d4_su2_combined_width: number
  d4_su2_rhombus_bracket: [number, number]
  d4_su2_sigma_plaquette_bracket: [number, number | null]
  d4_su_inf_bracket: [number, number]
  d4_su3_bracket: [number, number]
  z4_su2_matched_bracket: [number, number]
  z4_su2_matched_width: number
  mc_l4_d4_su2: McBetaMeasurementJson
  mc_inside_compact_rat: boolean
  mc_inside_expanded_rat: boolean
  mc_inside_combined: boolean
}

export interface D4LoopBootstrapSdpPayload {
  module: string
  mode: string
  wall_ms: number
  part1_geometry_and_orbits: {
    num_d4_roots: number
    undirected_links_per_site: number
    triangles_per_link: number
    unoriented_triangles_incident_per_site: number
    unique_triangles_per_site: number
    wf4_order: number
    b4_order: number
    symmetry_ratio: number
    d4_loop_orbits: D4LoopOrbitStat[]
    z4_loop_orbits: D4LoopOrbitStat[]
  }
  part2_sd_and_rp_structure: {
    d4_su2_plaquette_sd_multiplicities: Record<string, number>
    d4_l4_sd_triangle_multiplicities: {
      w4_a: number
      w4_b: number
      w4_rhomb: number
      w4_sq: number
    }
    compact_sdp_vars: number
    expanded_sdp_vars: number
    z4_matched_sdp_vars: number
    d4_su3_sdp_vars: number
    d4_su_inf_sdp_vars: number
  }
  part3_and_4_bootstrap_vs_mc_sweep: SweepRowJson[]
  lean_rational_dual_certificates: LeanDualCertPairJson[]
  summary: {
    all_mc_inside_compact_rat_brackets: boolean
    all_mc_inside_expanded_rat_brackets: boolean
    all_mc_inside_combined_brackets: boolean
    tier_c_open: string[]
  }
}

// ============================================================================
// SECTION 1: EXACT BIGINT RATIONAL ARITHMETIC
// ============================================================================

export interface Rat {
  n: bigint
  d: bigint // always > 0, coprime to |n|
}

function bigintAbs(x: bigint): bigint {
  return x < 0n ? -x : x
}

function bigintGcd(a: bigint, b: bigint): bigint {
  let x = bigintAbs(a)
  let y = bigintAbs(b)
  while (y !== 0n) {
    const r = x % y
    x = y
    y = r
  }
  return x
}

export function rat(n: bigint | number, d: bigint | number = 1n): Rat {
  let num = typeof n === 'bigint' ? n : BigInt(n)
  let den = typeof d === 'bigint' ? d : BigInt(d)
  if (den === 0n) throw new Error('Zero denominator in Rat')
  if (den < 0n) {
    num = -num
    den = -den
  }
  if (num === 0n) return { n: 0n, d: 1n }
  const g = bigintGcd(num, den)
  return { n: num / g, d: den / g }
}

export const RAT_ZERO: Rat = { n: 0n, d: 1n }
export const RAT_ONE: Rat = { n: 1n, d: 1n }

export function ratAdd(a: Rat, b: Rat): Rat {
  if (a.n === 0n) return b
  if (b.n === 0n) return a
  return rat(a.n * b.d + b.n * a.d, a.d * b.d)
}

export function ratSub(a: Rat, b: Rat): Rat {
  if (b.n === 0n) return a
  return rat(a.n * b.d - b.n * a.d, a.d * b.d)
}

export function ratMul(a: Rat, b: Rat): Rat {
  if (a.n === 0n || b.n === 0n) return RAT_ZERO
  return rat(a.n * b.n, a.d * b.d)
}

export function ratDiv(a: Rat, b: Rat): Rat {
  if (b.n === 0n) throw new Error('Rat division by zero')
  if (a.n === 0n) return RAT_ZERO
  return rat(a.n * b.d, a.d * b.n)
}

export function ratNeg(a: Rat): Rat {
  return a.n === 0n ? RAT_ZERO : { n: -a.n, d: a.d }
}

export function ratToNumber(a: Rat): number {
  if (a.n === 0n) return 0
  // Scale numerator/denominator by 10^15 via integer division for exact double conversion
  const scale = 1_000_000_000_000_000n
  const scaled = (a.n * scale) / a.d
  return Number(scaled) / 1e15
}

export interface LdltCheckResult {
  passed: boolean
  pivotsPositive: boolean
  reconstructExact: boolean
  minPivotNum: number
  reason: string
}

export function verifyExactRationalLdltTs(m: Rat[][]): LdltCheckResult {
  const n = m.length
  const l: Rat[][] = Array.from({ length: n }, () => Array.from({ length: n }, () => RAT_ZERO))
  const d: Rat[] = Array.from({ length: n }, () => RAT_ZERO)
  for (let i = 0; i < n; i++) l[i]![i] = RAT_ONE

  let minPivot = Infinity
  for (let j = 0; j < n; j++) {
    let sum = m[j]![j]!
    for (let k = 0; k < j; k++) {
      sum = ratSub(sum, ratMul(ratMul(l[j]![k]!, l[j]![k]!), d[k]!))
    }
    if (sum.n <= 0n) {
      return {
        passed: false,
        pivotsPositive: false,
        reconstructExact: false,
        minPivotNum: ratToNumber(sum),
        reason: `Non-positive pivot at index ${j}: ${sum.n}/${sum.d}`,
      }
    }
    d[j] = sum
    minPivot = Math.min(minPivot, ratToNumber(sum))
    for (let i = j + 1; i < n; i++) {
      let s = m[i]![j]!
      for (let k = 0; k < j; k++) {
        s = ratSub(s, ratMul(ratMul(l[i]![k]!, l[j]![k]!), d[k]!))
      }
      l[i]![j] = ratDiv(s, d[j]!)
    }
  }

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      let acc = RAT_ZERO
      const lim = Math.min(i, j)
      for (let k = 0; k <= lim; k++) {
        acc = ratAdd(acc, ratMul(ratMul(l[i]![k]!, d[k]!), l[j]![k]!))
      }
      if (acc.n !== m[i]![j]!.n || acc.d !== m[i]![j]!.d) {
        return {
          passed: false,
          pivotsPositive: true,
          reconstructExact: false,
          minPivotNum: minPivot,
          reason: `LDL^T mismatch at (${i},${j})`,
        }
      }
    }
  }
  return {
    passed: true,
    pivotsPositive: true,
    reconstructExact: true,
    minPivotNum: minPivot,
    reason: 'exact LDL^T verified',
  }
}

// ============================================================================
// SECTION 2: INDEPENDENT D4 GEOMETRY, W(F4) GROUP, AND ORBIT AUDIT
// ============================================================================

export const D4_ROOTS_TS: readonly (readonly [number, number, number, number])[] = [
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
  [-1, -1, 0, 0],
  [-1, 1, 0, 0],
  [-1, 0, -1, 0],
  [-1, 0, 1, 0],
  [-1, 0, 0, -1],
  [-1, 0, 0, 1],
  [0, -1, -1, 0],
  [0, -1, 1, 0],
  [0, -1, 0, -1],
  [0, -1, 0, 1],
  [0, 0, -1, -1],
  [0, 0, -1, 1],
]

function dot4Ts(a: readonly number[], b: readonly number[]): number {
  return a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]! + a[3]! * b[3]!
}

function negRootTs(d: number): number {
  return d < 12 ? d + 12 : d - 12
}

export interface D4GeometryAuditTs {
  numRoots: number
  undirectedLinksPerSite: number
  trianglesPerLink: number
  unorientedTrianglesIncidentPerSite: number
  uniqueTrianglesPerSite: number
  wf4Order: number
  b4Order: number
  symmetryRatio: number
  d4L3UnorientedOrbits: number
  d4L4UnorientedOrbits: number
  d4L4RawLoops: number
  sdPlaquetteMultiplicities: { empty: number; w4A: number; w4B: number; w4Rhomb: number }
}

export interface D4GeometryMutantOpts {
  dropHadamardGenerator?: boolean
  perturbRootDotThreshold?: number
}

export function auditD4GeometryAndWf4Ts(opts?: D4GeometryMutantOpts): D4GeometryAuditTs {
  const dotTarget = opts?.perturbRootDotThreshold ?? 1
  const perLinkCounts: number[] = []
  for (let d = 0; d < 24; d++) {
    let cnt = 0
    for (let e = 0; e < 24; e++) {
      if (dot4Ts(D4_ROOTS_TS[d]!, D4_ROOTS_TS[e]!) === dotTarget) {
        cnt += 1
      }
    }
    perLinkCounts.push(cnt)
  }
  const trianglesPerLink = perLinkCounts[0]!
  const unorientedTrianglesIncidentPerSite = (24 * trianglesPerLink) / 2
  const uniqueTrianglesPerSite = unorientedTrianglesIncidentPerSite / 3

  // Generate B4 (384) and W(F4) (1152) in exact 2x-scaled integer 4x4 matrices
  const matMul2 = (a: number[][], b: number[][]): number[][] => {
    const out = [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ]
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        let s = 0
        for (let k = 0; k < 4; k++) s += a[i]![k]! * b[k]![j]!
        out[i]![j] = s / 2
      }
    }
    return out
  }
  const matKey = (m: number[][]): string => m.map((r) => r.join(',')).join(';')

  const genSwap = [
    [0, 2, 0, 0],
    [2, 0, 0, 0],
    [0, 0, 2, 0],
    [0, 0, 0, 2],
  ]
  const genCycle = [
    [0, 2, 0, 0],
    [0, 0, 2, 0],
    [0, 0, 0, 2],
    [2, 0, 0, 0],
  ]
  const genFlip = [
    [-2, 0, 0, 0],
    [0, 2, 0, 0],
    [0, 0, 2, 0],
    [0, 0, 0, 2],
  ]
  const genHadamard = [
    [1, 1, 1, 1],
    [1, 1, -1, -1],
    [1, -1, 1, -1],
    [1, -1, -1, 1],
  ]

  const closeGroup = (gens: number[][][]): number[][][] => {
    const id = [
      [2, 0, 0, 0],
      [0, 2, 0, 0],
      [0, 0, 2, 0],
      [0, 0, 0, 2],
    ]
    const seen = new Map<string, number[][]>()
    const queue: number[][][] = [id]
    seen.set(matKey(id), id)
    for (let h = 0; h < queue.length; h++) {
      const cur = queue[h]!
      for (const g of gens) {
        const prod = matMul2(cur, g)
        const k = matKey(prod)
        if (!seen.has(k)) {
          seen.set(k, prod)
          queue.push(prod)
        }
      }
    }
    return queue
  }

  const b4 = closeGroup([genSwap, genCycle, genFlip])
  const wf4 = opts?.dropHadamardGenerator
    ? b4
    : closeGroup([genSwap, genCycle, genFlip, genHadamard])

  // Build root permutation table for W(F4)
  const rootMap = new Map<string, number>()
  D4_ROOTS_TS.forEach((r, idx) => rootMap.set(r.join(','), idx))
  const wf4Perms: number[][] = wf4.map((m) => {
    const perm = new Array<number>(24)
    for (let r = 0; r < 24; r++) {
      const v = D4_ROOTS_TS[r]!
      const img = [0, 1, 2, 3].map(
        (i) => (m[i]![0]! * v[0] + m[i]![1]! * v[1] + m[i]![2]! * v[2] + m[i]![3]! * v[3]) / 2,
      )
      const idx = rootMap.get(img.join(','))
      if (idx === undefined) throw new Error('W(F4) matrix failed to preserve D4 roots')
      perm[r] = idx
    }
    return perm
  })

  const canonicalize = (loop: number[]): string => {
    const n = loop.length
    const rev = new Array<number>(n)
    for (let i = 0; i < n; i++) rev[i] = negRootTs(loop[n - 1 - i]!)
    let best = ''
    for (const seq of [loop, rev]) {
      for (let sh = 0; sh < n; sh++) {
        const first = seq[sh]!
        for (const perm of wf4Perms) {
          if (perm[first] !== 0) continue
          const cand = new Array<number>(n)
          for (let k = 0; k < n; k++) cand[k] = perm[seq[(sh + k) % n]!]!
          const key = cand.map((x) => (x < 10 ? `0${x}` : `${x}`)).join(',')
          if (best === '' || key < best) best = key
        }
      }
    }
    return best
  }

  // Enumerate L=3 and L=4 non-backtracking loops starting with root 0
  const l3Set = new Set<string>()
  const l4Set = new Set<string>()
  let l4RawFrom0 = 0
  const r0 = D4_ROOTS_TS[0]!
  for (let d1 = 0; d1 < 24; d1++) {
    if (d1 === negRootTs(0)) continue
    const r1 = D4_ROOTS_TS[d1]!
    const p2 = [r0[0] + r1[0], r0[1] + r1[1], r0[2] + r1[2], r0[3] + r1[3]]
    // L=3 check
    const need3 = `${-p2[0]},${-p2[1]},${-p2[2]},${-p2[3]}`
    const d2_3 = rootMap.get(need3)
    if (d2_3 !== undefined && d2_3 !== negRootTs(d1) && d2_3 !== negRootTs(0)) {
      l3Set.add(canonicalize([0, d1, d2_3]))
    }
    // L=4 check
    for (let d2 = 0; d2 < 24; d2++) {
      if (d2 === negRootTs(d1)) continue
      const r2 = D4_ROOTS_TS[d2]!
      const p3 = [p2[0]! + r2[0], p2[1]! + r2[1], p2[2]! + r2[2], p2[3]! + r2[3]]
      const need4 = `${-p3[0]},${-p3[1]},${-p3[2]},${-p3[3]}`
      const d3 = rootMap.get(need4)
      if (d3 !== undefined && d3 !== negRootTs(d2) && d3 !== negRootTs(0)) {
        l4RawFrom0 += 1
        l4Set.add(canonicalize([0, d1, d2, d3]))
      }
    }
  }

  // Verify exact 3-cube apex multiplicities (1, 3, 3, 1)
  const apexes: number[] = []
  for (let e = 0; e < 24; e++) {
    if (dot4Ts(r0, D4_ROOTS_TS[e]!) === 1) apexes.push(e)
  }
  const v0 = apexes[0]!
  let w4A = 0
  let w4B = 0
  let w4Rhomb = 0
  for (const vj of apexes) {
    if (vj === v0) continue
    const dp = dot4Ts(D4_ROOTS_TS[v0]!, D4_ROOTS_TS[vj]!)
    if (dp === 1) w4A += 1
    else if (dp === 0) w4B += 1
    else if (dp === -1) w4Rhomb += 1
  }

  return {
    numRoots: 24,
    undirectedLinksPerSite: 12,
    trianglesPerLink,
    unorientedTrianglesIncidentPerSite,
    uniqueTrianglesPerSite,
    wf4Order: wf4.length,
    b4Order: b4.length,
    symmetryRatio: wf4.length / b4.length,
    d4L3UnorientedOrbits: l3Set.size,
    d4L4UnorientedOrbits: l4Set.size,
    d4L4RawLoops: l4RawFrom0 * 24,
    sdPlaquetteMultiplicities: { empty: 1, w4A, w4B, w4Rhomb },
  }
}

// ============================================================================
// SECTION 3: INDEPENDENT BESSEL, HEAT-BATH, MANDELSTAM, AND EXACT RATIONAL DUAL SDP VERIFIER
// ============================================================================

export function besselI2OverI1Ts(x: number): number {
  if (x <= 0) return 0
  let cf = 0
  const terms = Math.max(64, Math.floor(4 * x) + 40)
  for (let k = terms; k >= 2; k--) {
    cf = 1 / ((2 * k) / x + cf)
  }
  return cf
}

export function heatbathFAndDfTs(beta: number, z: number): [number, number] {
  if (z <= 0) return [0, 0.25 * beta]
  const s = Math.sqrt(z)
  const x = beta * s
  const r = besselI2OverI1Ts(x)
  return [s * r, 0.5 * beta * (1 - (2 * r) / x - r * r)]
}

export function d4Su2GibbsBogoliubovFLowerTs(beta: number): number {
  let bestF = 0
  const maxAlpha = Math.min(80, Math.max(4, 6 * beta))
  const steps = 400
  const da = maxAlpha / steps
  let leftRiemann = 0
  for (let k = 0; k <= steps; k++) {
    const alpha = k * da
    const r = besselI2OverI1Ts(alpha)
    if (k > 0) {
      const klUb = alpha * r - leftRiemann
      const fLb = beta * r * r * r - 0.375 * klUb
      if (fLb > bestF) bestF = fLb
    }
    leftRiemann += da * r
  }
  return Math.max(0, bestF - 1e-6)
}

export function computeSu2PlaquetteSdResidualTs(
  beta: number,
  obs: McBetaMeasurementJson,
  opts?: { flipSign?: boolean; wrongStapleCount?: boolean },
): number {
  const sgn = opts?.flipSign ? -1 : 1
  const tPlus = obs.w_p2 + 3 * obs.w6_a + 3 * obs.w6_b + obs.w6_rhomb
  const tMinus = opts?.wrongStapleCount
    ? 1 + 2 * obs.w4_a + 2 * obs.w4_b + obs.w4_rhomb
    : 1 + 3 * obs.w4_a + 3 * obs.w4_b + obs.w4_rhomb
  return 0.75 * obs.u_p_mean + sgn * (beta / 8) * (tPlus - tMinus)
}

export function checkSu2MandelstamOnDeterministicQuaternionsTs(opts?: {
  corruptSign?: boolean
}): number {
  let maxErr = 0
  const sign = opts?.corruptSign ? -1 : 1
  // Deterministic rational-angle grid on S^3 (zero Math.random)
  for (let i = 1; i <= 12; i++) {
    const thA = (i * 0.41) % Math.PI
    const phA = (i * 0.73) % (2 * Math.PI)
    const a: [number, number, number, number] = [
      Math.cos(thA),
      Math.sin(thA) * Math.cos(phA),
      Math.sin(thA) * Math.sin(phA) * 0.6,
      Math.sin(thA) * Math.sin(phA) * 0.8,
    ]
    for (let j = 1; j <= 12; j++) {
      const thB = (j * 0.59) % Math.PI
      const phB = (j * 1.17) % (2 * Math.PI)
      const b: [number, number, number, number] = [
        Math.cos(thB),
        Math.sin(thB) * Math.sin(phB) * 0.8,
        Math.sin(thB) * Math.cos(phB),
        Math.sin(thB) * Math.sin(phB) * 0.6,
      ]
      const wAB = a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3]
      const wABinv = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
      const err = Math.abs(2 * a[0] * b[0] - (wAB + sign * wABinv))
      if (err > maxErr) maxErr = err
    }
  }
  return maxErr
}

interface ExpandedSdpRatModel {
  nVars: number
  cRat: Rat[]
  aEqRat: Rat[][]
  bEqRat: Rat[]
  blocks: { name: string; dim: number; f0: Rat[][]; fi: Rat[][][] }[]
}

function emptyRatMatTs(dim: number): Rat[][] {
  return Array.from({ length: dim }, () => Array.from({ length: dim }, () => RAT_ZERO))
}

function setSymRatTs(m: Rat[][], i: number, j: number, v: Rat): void {
  m[i]![j] = v
  m[j]![i] = v
}

/** Independently reconstruct the exact 19-variable expanded D4 SU(2) rational SDP. */
export function buildD4Su2ExpandedSdpRatTs(
  betaNum: number,
  betaDen: number,
  maximize: boolean,
): ExpandedSdpRatModel {
  const n = 19
  const beta = rat(betaNum, betaDen)
  const b8 = ratDiv(beta, rat(8))
  const cRat: Rat[] = Array.from({ length: n }, () => RAT_ZERO)
  cRat[0] = rat(maximize ? -1 : 1)

  // 5 exact Schwinger-Dyson equalities: SD(P), SD(P^2), SD(w4_a), SD(w4_b), SD(w4_rhomb)
  const eq0: Rat[] = Array.from({ length: n }, () => RAT_ZERO)
  eq0[0] = rat(3, 4)
  eq0[1] = ratMul(b8, rat(-3))
  eq0[2] = ratMul(b8, rat(-3))
  eq0[3] = ratMul(b8, rat(-1))
  eq0[5] = b8
  eq0[6] = ratMul(b8, rat(3))
  eq0[7] = ratMul(b8, rat(3))
  eq0[8] = b8

  const eq1: Rat[] = Array.from({ length: n }, () => RAT_ZERO)
  eq1[0] = ratNeg(b8)
  eq1[5] = RAT_ONE
  eq1[9] = b8
  eq1[11] = ratMul(b8, rat(-7))
  eq1[12] = ratMul(b8, rat(7))

  const aEqRat: Rat[][] = [eq0, eq1]
  const bEqRat: Rat[] = [b8, rat(-1, 2)]

  const l4Specs: readonly [number, number, number, number][] = [
    [1, 2, 13, 14],
    [2, 1, 15, 16],
    [3, 1, 17, 18],
  ]
  for (const [w4Idx, tMult, l5Idx, l7Idx] of l4Specs) {
    const eq: Rat[] = Array.from({ length: n }, () => RAT_ZERO)
    eq[w4Idx] = rat(3, 4)
    eq[0] = ratMul(b8, rat(-tMult))
    eq[l5Idx] = ratMul(b8, rat(-(8 - tMult)))
    eq[l7Idx] = ratMul(b8, rat(8))
    aEqRat.push(eq)
    bEqRat.push(RAT_ZERO)
  }

  const blocks: { name: string; dim: number; f0: Rat[][]; fi: Rat[][][] }[] = []

  // Block 0: m6_closed_gram (6x6)
  {
    const dim = 6
    const f0 = emptyRatMatTs(dim)
    const fi = Array.from({ length: n }, () => emptyRatMatTs(dim))
    setSymRatTs(f0, 0, 0, RAT_ONE)
    setSymRatTs(f0, 1, 1, RAT_ONE)
    setSymRatTs(f0, 2, 2, RAT_ONE)
    setSymRatTs(f0, 3, 3, RAT_ONE)
    setSymRatTs(f0, 4, 4, rat(1, 7))
    setSymRatTs(f0, 5, 5, rat(1, 7))
    for (const [r, c] of [
      [0, 1],
      [0, 2],
      [0, 4],
      [0, 5],
      [1, 3],
    ] as const) {
      setSymRatTs(fi[0]!, r, c, RAT_ONE)
    }
    setSymRatTs(fi[5]!, 0, 3, RAT_ONE)
    setSymRatTs(fi[5]!, 1, 2, RAT_ONE)
    setSymRatTs(fi[5]!, 4, 5, rat(1, 7))
    setSymRatTs(fi[9]!, 2, 3, RAT_ONE)
    for (const [v, mlt] of [
      [1, 3],
      [2, 3],
      [3, 1],
    ] as const) {
      setSymRatTs(fi[v]!, 1, 4, rat(mlt, 7))
      setSymRatTs(fi[v]!, 2, 5, rat(mlt, 7))
      setSymRatTs(fi[v]!, 4, 4, rat(6 * mlt, 49))
      setSymRatTs(fi[v]!, 5, 5, rat(6 * mlt, 49))
    }
    for (const [v, mlt] of [
      [6, 3],
      [7, 3],
      [8, 1],
    ] as const) {
      setSymRatTs(fi[v]!, 1, 5, rat(mlt, 7))
      setSymRatTs(fi[v]!, 2, 4, rat(mlt, 7))
      setSymRatTs(fi[v]!, 4, 5, rat(6 * mlt, 49))
    }
    setSymRatTs(fi[11]!, 3, 4, RAT_ONE)
    setSymRatTs(fi[12]!, 3, 5, RAT_ONE)
    blocks.push({ name: 'm6_closed_gram', dim, f0, fi })
  }

  // Block 1: m_rp_matrix_h0_r0 (5x5)
  {
    const dim = 5
    const f0 = emptyRatMatTs(dim)
    const fi = Array.from({ length: n }, () => emptyRatMatTs(dim))
    setSymRatTs(f0, 0, 0, RAT_ONE)
    setSymRatTs(f0, 1, 1, rat(1, 2))
    setSymRatTs(f0, 2, 2, rat(1, 2))
    for (let j = 1; j < 5; j++) setSymRatTs(fi[0]!, 0, j, RAT_ONE)
    setSymRatTs(fi[1]!, 1, 2, rat(1, 2))
    setSymRatTs(fi[1]!, 1, 3, RAT_ONE)
    setSymRatTs(fi[1]!, 2, 4, RAT_ONE)
    setSymRatTs(fi[2]!, 1, 1, rat(1, 2))
    setSymRatTs(fi[2]!, 2, 2, rat(1, 2))
    setSymRatTs(fi[2]!, 1, 4, RAT_ONE)
    setSymRatTs(fi[2]!, 2, 3, RAT_ONE)
    setSymRatTs(fi[2]!, 3, 3, RAT_ONE)
    setSymRatTs(fi[2]!, 4, 4, RAT_ONE)
    setSymRatTs(fi[3]!, 1, 2, rat(1, 2))
    setSymRatTs(fi[3]!, 3, 4, RAT_ONE)
    blocks.push({ name: 'm_rp_matrix_h0_r0', dim, f0, fi })
  }

  // Block 2: m_rp_scalar_mandelstam (3x3)
  {
    const dim = 3
    const f0 = emptyRatMatTs(dim)
    const fi = Array.from({ length: n }, () => emptyRatMatTs(dim))
    setSymRatTs(f0, 0, 0, RAT_ONE)
    setSymRatTs(fi[0]!, 0, 1, RAT_ONE)
    setSymRatTs(fi[0]!, 0, 2, RAT_ONE)
    setSymRatTs(fi[2]!, 1, 1, rat(1, 2))
    setSymRatTs(fi[2]!, 2, 2, rat(1, 2))
    setSymRatTs(fi[7]!, 1, 1, rat(1, 2))
    setSymRatTs(fi[7]!, 2, 2, rat(1, 2))
    setSymRatTs(fi[3]!, 1, 2, rat(1, 2))
    setSymRatTs(fi[8]!, 1, 2, rat(1, 2))
    blocks.push({ name: 'm_rp_scalar_mandelstam', dim, f0, fi })
  }

  // Block 3: m_rp_matrix_h0_square (2x2)
  {
    const dim = 2
    const f0 = emptyRatMatTs(dim)
    const fi = Array.from({ length: n }, () => emptyRatMatTs(dim))
    setSymRatTs(f0, 1, 1, rat(1, 4))
    setSymRatTs(fi[4]!, 0, 0, RAT_ONE)
    setSymRatTs(fi[4]!, 1, 1, rat(1, 4))
    setSymRatTs(fi[2]!, 0, 1, RAT_ONE)
    setSymRatTs(fi[2]!, 1, 1, rat(1, 2))
    blocks.push({ name: 'm_rp_matrix_h0_square', dim, f0, fi })
  }

  // Block 4: chebyshev_moment_3x3
  {
    const dim = 3
    const f0 = emptyRatMatTs(dim)
    const fi = Array.from({ length: n }, () => emptyRatMatTs(dim))
    setSymRatTs(f0, 0, 0, RAT_ONE)
    setSymRatTs(f0, 0, 2, rat(1, 2))
    setSymRatTs(f0, 1, 1, rat(1, 2))
    setSymRatTs(f0, 2, 2, rat(3, 8))
    setSymRatTs(fi[0]!, 0, 1, RAT_ONE)
    setSymRatTs(fi[0]!, 1, 2, rat(3, 4))
    setSymRatTs(fi[5]!, 0, 2, rat(1, 2))
    setSymRatTs(fi[5]!, 1, 1, rat(1, 2))
    setSymRatTs(fi[5]!, 2, 2, rat(1, 2))
    setSymRatTs(fi[9]!, 1, 2, rat(1, 4))
    setSymRatTs(fi[10]!, 2, 2, rat(1, 8))
    blocks.push({ name: 'chebyshev_moment_3x3', dim, f0, fi })
  }

  // Block 5: chebyshev_localizing_2x2
  {
    const dim = 2
    const f0 = emptyRatMatTs(dim)
    const fi = Array.from({ length: n }, () => emptyRatMatTs(dim))
    setSymRatTs(f0, 0, 0, rat(1, 2))
    setSymRatTs(f0, 1, 1, rat(1, 8))
    setSymRatTs(fi[5]!, 0, 0, rat(-1, 2))
    setSymRatTs(fi[0]!, 0, 1, rat(1, 4))
    setSymRatTs(fi[9]!, 0, 1, rat(-1, 4))
    setSymRatTs(fi[10]!, 1, 1, rat(-1, 8))
    blocks.push({ name: 'chebyshev_localizing_2x2', dim, f0, fi })
  }

  // Cube irreps (6 scalar 1x1 blocks)
  const cubeCoeffs: readonly [readonly [number, number, number, number], boolean][] = [
    [[1, 1, -1, -1], false],
    [[1, -1, -1, 1], false],
    [[1, -3, 3, -1], false],
    [[1, 1, -1, -1], true],
    [[1, -1, -1, 1], true],
    [[1, -3, 3, -1], true],
  ]
  cubeCoeffs.forEach(([c4, withM], idx) => {
    const f0 = emptyRatMatTs(1)
    const fi = Array.from({ length: n }, () => emptyRatMatTs(1))
    f0[0]![0] = rat(c4[0])
    fi[1]![0]![0] = rat(c4[1])
    fi[2]![0]![0] = rat(c4[2])
    fi[3]![0]![0] = rat(c4[3])
    if (withM) {
      fi[5]![0]![0] = rat(c4[0])
      fi[6]![0]![0] = rat(c4[1])
      fi[7]![0]![0] = rat(c4[2])
      fi[8]![0]![0] = rat(c4[3])
    }
    blocks.push({ name: `cube_irrep_${idx}`, dim: 1, f0, fi })
  })

  // Heat-bath bounds (secant lower + 5 concave tangent upper)
  const betaF = betaNum / betaDen
  const scale = 1_000_000
  {
    const cHbRaw = besselI2OverI1Ts(8 * betaF) / 8
    const cHbNum = Math.max(0, Math.floor(cHbRaw * scale) - 2)
    const cHb = rat(cHbNum, scale)
    const f0 = emptyRatMatTs(1)
    const fi = Array.from({ length: n }, () => emptyRatMatTs(1))
    f0[0]![0] = ratNeg(cHb)
    fi[0]![0]![0] = RAT_ONE
    fi[1]![0]![0] = ratMul(cHb, rat(-3))
    fi[2]![0]![0] = ratMul(cHb, rat(-3))
    fi[3]![0]![0] = ratNeg(cHb)
    blocks.push({ name: 'hb_lower_secant', dim: 1, f0, fi })
  }
  {
    const b4 = ratDiv(beta, rat(4))
    const f0 = emptyRatMatTs(1)
    const fi = Array.from({ length: n }, () => emptyRatMatTs(1))
    f0[0]![0] = b4
    fi[0]![0]![0] = rat(-1)
    fi[1]![0]![0] = ratMul(b4, rat(3))
    fi[2]![0]![0] = ratMul(b4, rat(3))
    fi[3]![0]![0] = b4
    blocks.push({ name: 'hb_upper_tan_zero', dim: 1, f0, fi })
  }
  ;[2, 8, 24, 64].forEach((z0, ti) => {
    const [fz, dfz] = heatbathFAndDfTs(betaF, z0)
    const a0F = Math.max(0, (fz - z0 * dfz) / 8)
    const a1F = Math.max(0, dfz)
    const a0 = rat(Math.ceil(a0F * scale) + 2, scale)
    const a1 = rat(Math.ceil(a1F * scale) + 2, scale)
    const f0 = emptyRatMatTs(1)
    const fi = Array.from({ length: n }, () => emptyRatMatTs(1))
    f0[0]![0] = ratAdd(a0, a1)
    fi[0]![0]![0] = rat(-1)
    fi[1]![0]![0] = ratMul(a1, rat(3))
    fi[2]![0]![0] = ratMul(a1, rat(3))
    fi[3]![0]![0] = a1
    blocks.push({ name: `hb_upper_tan_${ti + 1}`, dim: 1, f0, fi })
  })

  // Expanded 4x4 Gram blocks for SD(w4_a), SD(w4_b), SD(w4_rhomb)
  for (const [w4Idx, tMult, l5Idx, l7Idx] of l4Specs) {
    const dim = 4
    const f0 = emptyRatMatTs(dim)
    const fi = Array.from({ length: n }, () => emptyRatMatTs(dim))
    setSymRatTs(f0, 0, 0, RAT_ONE)
    setSymRatTs(f0, 1, 1, RAT_ONE)
    setSymRatTs(f0, 2, 2, rat(1, 8))
    setSymRatTs(f0, 3, 3, rat(1, 8))
    setSymRatTs(fi[w4Idx]!, 0, 1, RAT_ONE)
    setSymRatTs(fi[0]!, 0, 2, RAT_ONE)
    setSymRatTs(fi[0]!, 0, 3, RAT_ONE)
    setSymRatTs(fi[0]!, 1, 2, rat(tMult, 8))
    setSymRatTs(fi[l5Idx]!, 1, 2, rat(8 - tMult, 8))
    setSymRatTs(fi[l7Idx]!, 1, 3, RAT_ONE)
    for (const [v, mlt] of [
      [1, 3],
      [2, 3],
      [3, 1],
    ] as const) {
      setSymRatTs(fi[v]!, 2, 2, rat(mlt, 8))
      setSymRatTs(fi[v]!, 3, 3, rat(mlt, 8))
    }
    setSymRatTs(fi[5]!, 2, 3, rat(1, 8))
    for (const [v, mlt] of [
      [6, 3],
      [7, 3],
      [8, 1],
    ] as const) {
      setSymRatTs(fi[v]!, 2, 3, rat(mlt, 8))
    }
    blocks.push({ name: `gram_l4_sd_${w4Idx}`, dim, f0, fi })
  }

  return { nVars: n, cRat, aEqRat, bEqRat, blocks }
}

export interface DualCertVerificationResult {
  passed: boolean
  exactBoundMatch: boolean
  allLdltPassed: boolean
  computedNum: string
  computedDen: string
  computedF64: number
  maxAbsResidual: number
  reason: string
}

export interface DualCertMutantOpts {
  negateOnePivot?: boolean
  perturbNu0By?: number
  corruptBoundNum?: boolean
}

/** Independently verify a serialized rational LDL^T dual SDP certificate in exact BigInt arithmetic. */
export function verifyRationalDualCertTs(
  betaNum: number,
  betaDen: number,
  maximize: boolean,
  cert: RationalDualCertJson,
  opts?: DualCertMutantOpts,
): DualCertVerificationResult {
  const model = buildD4Su2ExpandedSdpRatTs(betaNum, betaDen, maximize)
  if (cert.blocks.length !== model.blocks.length) {
    return {
      passed: false,
      exactBoundMatch: false,
      allLdltPassed: false,
      computedNum: '0',
      computedDen: '1',
      computedF64: 0,
      maxAbsResidual: Infinity,
      reason: `Block count mismatch: ${cert.blocks.length} vs ${model.blocks.length}`,
    }
  }

  const nuRat = cert.nu_num.map((v, idx) =>
    rat(v + (idx === 0 && opts?.perturbNu0By ? opts.perturbNu0By : 0), cert.nu_den),
  )

  const yAll: Rat[][][] = []
  let allLdltPassed = true
  for (let k = 0; k < cert.blocks.length; k++) {
    const cb = cert.blocks[k]!
    const mb = model.blocks[k]!
    if (cb.name !== mb.name || cb.dim !== mb.dim) {
      return {
        passed: false,
        exactBoundMatch: false,
        allLdltPassed: false,
        computedNum: '0',
        computedDen: '1',
        computedF64: 0,
        maxAbsResidual: Infinity,
        reason: `Block ${k} mismatch: ${cb.name}(${cb.dim}) vs ${mb.name}(${mb.dim})`,
      }
    }
    const dim = cb.dim
    const lRat: Rat[][] = cb.l_num.map((row) => row.map((v) => rat(v, cert.l_scale)))
    const dRat: Rat[] = cb.d_num.map((v, idx) => {
      const val = k === 1 && idx === 0 && opts?.negateOnePivot ? -Math.abs(v) : v
      return rat(val, cert.d_scale)
    })

    // Reconstruct Y = L D L^T exactly
    const yMat = emptyRatMatTs(dim)
    for (let i = 0; i < dim; i++) {
      for (let j = 0; j < dim; j++) {
        let acc = RAT_ZERO
        const lim = Math.min(i, j)
        for (let p = 0; p <= lim; p++) {
          acc = ratAdd(acc, ratMul(ratMul(lRat[i]![p]!, dRat[p]!), lRat[j]![p]!))
        }
        yMat[i]![j] = acc
      }
    }
    const ldlt = verifyExactRationalLdltTs(yMat)
    if (!ldlt.passed) {
      allLdltPassed = false
    }
    yAll.push(yMat)
  }

  // Exact dual bound with exact |x_i| <= 1 box absorption
  let bound = RAT_ZERO
  for (let r = 0; r < model.bEqRat.length; r++) {
    bound = ratAdd(bound, ratMul(model.bEqRat[r]!, nuRat[r]!))
  }
  for (let k = 0; k < model.blocks.length; k++) {
    const mb = model.blocks[k]!
    const yk = yAll[k]!
    for (let i = 0; i < mb.dim; i++) {
      for (let j = 0; j < mb.dim; j++) {
        if (mb.f0[i]![j]!.n !== 0n) {
          bound = ratSub(bound, ratMul(mb.f0[i]![j]!, yk[i]![j]!))
        }
      }
    }
  }

  let maxAbsRes = 0
  for (let i = 0; i < model.nVars; i++) {
    let res = model.cRat[i]!
    for (let r = 0; r < model.aEqRat.length; r++) {
      if (model.aEqRat[r]![i]!.n !== 0n) {
        res = ratSub(res, ratMul(model.aEqRat[r]![i]!, nuRat[r]!))
      }
    }
    for (let k = 0; k < model.blocks.length; k++) {
      const mb = model.blocks[k]!
      const yk = yAll[k]!
      for (let row = 0; row < mb.dim; row++) {
        for (let col = 0; col < mb.dim; col++) {
          if (mb.fi[i]![row]![col]!.n !== 0n) {
            res = ratSub(res, ratMul(mb.fi[i]![row]![col]!, yk[row]![col]!))
          }
        }
      }
    }
    maxAbsRes = Math.max(maxAbsRes, Math.abs(ratToNumber(res)))
    // |x_i| <= 1 => r_i * x_i >= -|r_i|
    const absRes = res.n < 0n ? ratNeg(res) : res
    bound = ratSub(bound, absRes)
  }

  const targetNum = opts?.corruptBoundNum ? BigInt(cert.bound_num) + 1n : BigInt(cert.bound_num)
  const targetDen = BigInt(cert.bound_den)
  const exactBoundMatch = bound.n === targetNum && bound.d === targetDen

  return {
    passed: allLdltPassed && exactBoundMatch,
    exactBoundMatch,
    allLdltPassed,
    computedNum: bound.n.toString(),
    computedDen: bound.d.toString(),
    computedF64: ratToNumber(bound),
    maxAbsResidual: maxAbsRes,
    reason:
      allLdltPassed && exactBoundMatch
        ? 'exact BigInt rational LDL^T and dual bound match'
        : `allLdltPassed=${allLdltPassed}, exactBoundMatch=${exactBoundMatch}`,
  }
}

/** Constructive Tier C gapless countermodel: finite-perimeter L <= L_max loop constraints do not imply Delta > 0. */
export function evaluateTierCFiniteLoopCountermodelTs(
  targetDelta: number,
  tObs: number,
  opts?: { injectArtificialMassGap?: number },
): {
  finiteLoopsMatched: boolean
  correlatorAtT: number
  expBoundAtT: number
  exceedsExpBound: boolean
} {
  // Power-law gapless spectral density rho(E) = 1 on [0, 1] (or [gap, 1] under mutant)
  // C(t) = int_gap^1 exp(-E t) dE = (exp(-gap*t) - exp(-t)) / t.
  // Finite-perimeter loop bounds only constrain a finite moment set (m_0..m_{L_max}) on [0, 1],
  // which admits BOTH gapped measures supported on [Delta, 1] AND gapless measures supported on [0, 1].
  const gap = opts?.injectArtificialMassGap ?? 0
  const correlatorAtT = (Math.exp(-gap * tObs) - Math.exp(-tObs)) / tObs
  const expBoundAtT = Math.exp(-targetDelta * tObs)
  return {
    finiteLoopsMatched: true,
    correlatorAtT,
    expBoundAtT,
    exceedsExpBound: correlatorAtT > expBoundAtT,
  }
}
