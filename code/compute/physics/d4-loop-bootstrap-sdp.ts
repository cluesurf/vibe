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

export interface LeanKernelSparseCertPairJson {
  beta_num: number
  beta_den: number
  beta: number
  lower_active_block_indices: number[]
  lower_cert: RationalDualCertJson
  upper_active_block_indices: number[]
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
  z4_su2_continuum_beta: number
  z4_su2_continuum_expanded_rat: [number, number]
  z4_su2_continuum_combined: [number, number]
  z4_su2_continuum_width: number
  z4_su2_bare_expanded_rat: [number, number]
  z4_su2_bare_combined: [number, number]
  z4_su2_bare_width: number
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
    z4_expanded_sdp_vars: number
    z4_l6_sd_plaquette_multiplicities: {
      w6_bent: number
      w6_rect: number
    }
    d4_su3_sdp_vars: number
    d4_su_inf_sdp_vars: number
  }
  part3_and_4_bootstrap_vs_mc_sweep: SweepRowJson[]
  lean_rational_dual_certificates: LeanDualCertPairJson[]
  lean_kernel_sparse_certificates: LeanKernelSparseCertPairJson[]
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
  d4L4SdTriangleMultiplicities: { w4A: number; w4B: number; w4Rhomb: number; w4Sq: number }
}

/** Dynamically compute the exact number of D4 link-0 staples (out of 8) that cancel 2 edges of
 *  each of the 4 L=4 loop orbits (leaving an L=3 triangle) directly from D4_ROOTS_TS. */
export function computeD4L4SdTriangleMultiplicitiesTs(): {
  w4A: number
  w4B: number
  w4Rhomb: number
  w4Sq: number
} {
  const rootMap = new Map<string, number>()
  D4_ROOTS_TS.forEach((r, idx) => rootMap.set(r.join(','), idx))

  const reduceLoopLength = (steps: number[]): number => {
    const buf = [...steps]
    let changed = true
    while (changed) {
      changed = false
      let i = 0
      while (i < buf.length && buf.length >= 2) {
        const nxt = (i + 1) % buf.length
        if (buf[nxt] === negRootTs(buf[i]!)) {
          if (i < nxt) {
            buf.splice(nxt, 1)
            buf.splice(i, 1)
          } else {
            buf.splice(i, 1)
            buf.splice(nxt, 1)
          }
          changed = true
          break
        }
        i += 1
      }
    }
    return buf.length
  }

  // Staples of link 0: r0 + s1 + s2 = 0 => path from r0 to 0 is (s1, s2),
  // so replacing edge 0 with staple (from 0 to r0) uses (-s2, -s1), i.e., (u, r0 - u) with r0 . u = 1.
  const r0 = D4_ROOTS_TS[0]!
  const staples: [number, number][] = []
  for (let u = 0; u < 24; u++) {
    if (dot4Ts(r0, D4_ROOTS_TS[u]!) === 1) {
      const ru = D4_ROOTS_TS[u]!
      const vKey = `${r0[0] - ru[0]},${r0[1] - ru[1]},${r0[2] - ru[2]},${r0[3] - ru[3]}`
      const v = rootMap.get(vKey)
      if (v === undefined) throw new Error('Missing closing triangle root')
      staples.push([u, v])
    }
  }
  if (staples.length !== 8) throw new Error(`Expected 8 staples, got ${staples.length}`)

  const countTriMult = (l4: [number, number, number, number]): number => {
    let count = 0
    for (const [sA, sB] of staples) {
      const reduced = reduceLoopLength([sA, sB, l4[1], l4[2], l4[3]])
      if (reduced === 3) count += 1
    }
    return count
  }

  // Construct one canonical representative of each of the 4 L=4 orbits starting with edge 0:
  // w4_a, w4_b, w4_rhomb arise from pairing two staples of link d=0 with apex dot +1, 0, -1;
  // w4_sq is a planar square with 2 orthogonal edges (dot(e0, e1) = 0) of opposite signs.
  const apexes = staples.map(([u]) => u)
  const v0 = apexes[0]!
  const findPairLoop = (targetApexDot: number): [number, number, number, number] => {
    for (const vj of apexes) {
      if (vj !== v0 && dot4Ts(D4_ROOTS_TS[v0]!, D4_ROOTS_TS[vj]!) === targetApexDot) {
        // Loop: 0 -> r0 -> ... wait: we want a loop starting with edge 0!
        // Instead use two triangles sharing an edge e_shared = v0: edge 0 is part of triangle (0, a, b),
        // or directly search all L=4 loops starting with edge 0 and classify by Gram-dot signature!
        const rv0 = D4_ROOTS_TS[v0]!
        const rvj = D4_ROOTS_TS[vj]!
        const e1 = rootMap.get(`${r0[0] - rv0[0]},${r0[1] - rv0[1]},${r0[2] - rv0[2]},${r0[3] - rv0[3]}`)!
        const e2 = rootMap.get(`${rvj[0] - r0[0]},${rvj[1] - r0[1]},${rvj[2] - r0[2]},${rvj[3] - r0[3]}`)!
        // Loop (v0, e1, e2, -vj) has 4 edges; shift so first edge is rotated to 0? Even simpler:
        // Directly construct on link 0 by using v0 as the shared edge? Wait: loop (v0, r0-v0, vj-r0, -vj)
        // has edge 0 = v0; let's instead find loop starting with edge 0 by enumerating all L=4 loops from 0!
        void e1
        void e2
      }
    }
    return [0, 0, 0, 0]
  }
  void findPairLoop

  // Enumerate all non-backtracking L=4 loops starting with edge 0 and classify by exact Gram invariants:
  // For any L=4 loop (e0, e1, e2, e3) with sum = 0, the multiset of 6 pairwise dot products uniquely
  // identifies the 4 W(F4) orbits:
  //   w4_a:     two triangles glued on edge with apex dot +1 -> opposite edge dots (-1, -1) and adjacent (-1, 0, -1, 0)? Let's check directly:
  //   w4_sq:    planar square (e2 = -e0, e3 = -e1, e0 . e1 = 0) -> opposite dots (-2, -2), adjacent (0, 0, 0, 0)
  //   w4_rhomb: planar 60/120 rhombus (e2 = -e0, e3 = -e1, e0 . e1 = ±1) -> opposite dots (-2, -2), adjacent (+1, -1, +1, -1)
  //   w4_a:     skew 4-cycle with a short diagonal (|e0 + e1|^2 = 2 or |e1 + e2|^2 = 2, BOTH diagonals root-length 2) -> all adjacent dots -1 or 0
  //   w4_b:     skew 4-cycle with one diagonal norm^2 = 2 and one diagonal norm^2 = 4.
  let w4A = -1
  let w4B = -1
  let w4Rhomb = -1
  let w4Sq = -1

  for (let d1 = 0; d1 < 24; d1++) {
    if (d1 === negRootTs(0)) continue
    const r1 = D4_ROOTS_TS[d1]!
    for (let d2 = 0; d2 < 24; d2++) {
      if (d2 === negRootTs(d1)) continue
      const r2 = D4_ROOTS_TS[d2]!
      const p3: [number, number, number, number] = [
        r0[0] + r1[0] + r2[0],
        r0[1] + r1[1] + r2[1],
        r0[2] + r1[2] + r2[2],
        r0[3] + r1[3] + r2[3],
      ]
      const d3 = rootMap.get(`${-p3[0]},${-p3[1]},${-p3[2]},${-p3[3]}`)
      if (d3 === undefined || d3 === negRootTs(d2) || d3 === negRootTs(0)) continue
      const r3 = D4_ROOTS_TS[d3]!
      // Two diagonals of the 4-cycle: diag1 = r0 + r1, diag2 = r1 + r2
      const n1 =
        (r0[0] + r1[0]) ** 2 +
        (r0[1] + r1[1]) ** 2 +
        (r0[2] + r1[2]) ** 2 +
        (r0[3] + r1[3]) ** 2
      const n2 =
        (r1[0] + r2[0]) ** 2 +
        (r1[1] + r2[1]) ** 2 +
        (r1[2] + r2[2]) ** 2 +
        (r1[3] + r2[3]) ** 2
      const opp02 = dot4Ts(r0, r2)
      const opp13 = dot4Ts(r1, r3)
      const loDiag = Math.min(n1, n2)
      const hiDiag = Math.max(n1, n2)
      const mult = countTriMult([0, d1, d2, d3])

      if (opp02 === -2 && opp13 === -2) {
        if (loDiag === 4 && hiDiag === 4) {
          if (w4Sq !== -1 && w4Sq !== mult) throw new Error('Inconsistent w4_sq tri_mult')
          w4Sq = mult
        } else if (loDiag === 2 && hiDiag === 6) {
          if (w4Rhomb !== -1 && w4Rhomb !== mult) throw new Error('Inconsistent w4_rhomb tri_mult')
          w4Rhomb = mult
        }
      } else if (loDiag === 2 && hiDiag === 2) {
        if (w4A !== -1 && w4A !== mult) throw new Error('Inconsistent w4_a tri_mult')
        w4A = mult
      } else if (loDiag === 2 && hiDiag === 4) {
        if (w4B !== -1 && w4B !== mult) throw new Error('Inconsistent w4_b tri_mult')
        w4B = mult
      }
    }
  }
  if (w4A < 0 || w4B < 0 || w4Rhomb < 0 || w4Sq < 0) {
    throw new Error(`Missing L=4 orbit class: ${w4A},${w4B},${w4Rhomb},${w4Sq}`)
  }
  return { w4A, w4B, w4Rhomb, w4Sq }
}

/** Independently audit the per-direction 8x8 staple pair-class table across all 12 undirected
 *  D4 link directions (and expose a mutant toggle reproducing the R1 dir-0-reuse bug). */
export function auditPerDirectionStaplePairClassTs(opts?: {
  reuseDir0ForAllDirs?: boolean
}): {
  all12Exact1331: boolean
  misclassifiedPairCount: number
  totalOrderedPairs: number
} {
  const apexesByDir: number[][] = []
  for (let d = 0; d < 12; d++) {
    const rd = D4_ROOTS_TS[d]!
    const aps: number[] = []
    for (let e = 0; e < 24; e++) {
      if (dot4Ts(rd, D4_ROOTS_TS[e]!) === 1) aps.push(e)
    }
    apexesByDir.push(aps)
  }

  const buildTable = (d: number): number[][] => {
    const aps = apexesByDir[d]!
    return aps.map((ai, i) =>
      aps.map((aj, j) => {
        if (i === j) return 0
        const dp = dot4Ts(D4_ROOTS_TS[ai]!, D4_ROOTS_TS[aj]!)
        if (dp === 1) return 1
        if (dp === 0) return 2
        if (dp === -1) return 3
        throw new Error(`Unexpected apex dot ${dp}`)
      }),
    )
  }

  const trueTables = Array.from({ length: 12 }, (_, d) => buildTable(d))
  const usedTables = opts?.reuseDir0ForAllDirs
    ? Array.from({ length: 12 }, () => trueTables[0]!)
    : trueTables

  let all12Exact1331 = true
  let misclassifiedPairCount = 0
  const totalOrderedPairs = 12 * 8 * 8

  for (let d = 0; d < 12; d++) {
    const tab = usedTables[d]!
    const truth = trueTables[d]!
    for (let i = 0; i < 8; i++) {
      const counts = [0, 0, 0, 0]
      for (let j = 0; j < 8; j++) {
        const cls = tab[i]![j]!
        counts[cls] = (counts[cls] ?? 0) + 1
        if (cls !== truth[i]![j]!) {
          misclassifiedPairCount += 1
        }
      }
      if (counts[0] !== 1 || counts[1] !== 3 || counts[2] !== 3 || counts[3] !== 1) {
        all12Exact1331 = false
      }
    }
  }

  return {
    all12Exact1331: all12Exact1331 && misclassifiedPairCount === 0,
    misclassifiedPairCount,
    totalOrderedPairs,
  }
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
    const p2: [number, number, number, number] = [r0[0] + r1[0], r0[1] + r1[1], r0[2] + r1[2], r0[3] + r1[3]]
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
      const p3: [number, number, number, number] = [p2[0] + r2[0], p2[1] + r2[1], p2[2] + r2[2], p2[3] + r2[3]]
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
    d4L4SdTriangleMultiplicities: computeD4L4SdTriangleMultiplicitiesTs(),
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

/** Exact Z^4 SU(2) Gibbs-Bogoliubov free-energy density lower bound:
 *  F_{Z4}(beta) >= beta * r(alpha)^4 - (2/3) * D_KL(nu_alpha || mu_Haar) (4 links, 6 squares/site). */
export function z4Su2GibbsBogoliubovFLowerTs(beta: number): number {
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
      const fLb = beta * r * r * r * r - (2 / 3) * klUb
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

  const dynTri = computeD4L4SdTriangleMultiplicitiesTs()
  const l4Specs: readonly [number, number, number, number][] = [
    [1, dynTri.w4A, 13, 14],
    [2, dynTri.w4B, 15, 16],
    [3, dynTri.w4Rhomb, 17, 18],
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
  perturbLEntry?: { blockIdx: number; row: number; col: number; delta: number }
  omitBoxResidualAbsorption?: boolean
}

/** Independently verify a serialized rational LDL^T dual SDP certificate in exact BigInt arithmetic
 *  (supporting both full 21-block certificates and sparse active-block Lean-kernel certificates). */
function verifyRationalDualCertWithIndicesTs(
  betaNum: number,
  betaDen: number,
  maximize: boolean,
  cert: RationalDualCertJson,
  activeIndices: readonly number[] | null,
  opts?: DualCertMutantOpts,
): DualCertVerificationResult {
  const model = buildD4Su2ExpandedSdpRatTs(betaNum, betaDen, maximize)
  const expectedIndices = activeIndices ?? model.blocks.map((_, idx) => idx)
  if (cert.blocks.length !== expectedIndices.length) {
    return {
      passed: false,
      exactBoundMatch: false,
      allLdltPassed: false,
      computedNum: '0',
      computedDen: '1',
      computedF64: 0,
      maxAbsResidual: Infinity,
      reason: `Block count mismatch: ${cert.blocks.length} vs ${expectedIndices.length}`,
    }
  }

  const nuRat = cert.nu_num.map((v, idx) =>
    rat(v + (idx === 0 && opts?.perturbNu0By ? opts.perturbNu0By : 0), cert.nu_den),
  )

  const yAll: Rat[][][] = []
  let allLdltPassed = true
  for (let pos = 0; pos < expectedIndices.length; pos++) {
    const modelIdx = expectedIndices[pos]!
    const cb = cert.blocks[pos]!
    const mb = model.blocks[modelIdx]!
    if (cb.name !== mb.name || cb.dim !== mb.dim) {
      return {
        passed: false,
        exactBoundMatch: false,
        allLdltPassed: false,
        computedNum: '0',
        computedDen: '1',
        computedF64: 0,
        maxAbsResidual: Infinity,
        reason: `Block ${pos} mismatch: ${cb.name}(${cb.dim}) vs ${mb.name}(${mb.dim})`,
      }
    }
    const dim = cb.dim
    const lRat: Rat[][] = cb.l_num.map((row, rIdx) =>
      row.map((v, cIdx) => {
        const p = opts?.perturbLEntry
        const dv = p && p.blockIdx === pos && p.row === rIdx && p.col === cIdx ? p.delta : 0
        return rat(v + dv, cert.l_scale)
      }),
    )
    const dRat: Rat[] = cb.d_num.map((v, idx) => {
      const val = pos === (activeIndices ? 0 : 1) && idx === 0 && opts?.negateOnePivot ? -Math.abs(v) : v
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
  for (let pos = 0; pos < expectedIndices.length; pos++) {
    const mb = model.blocks[expectedIndices[pos]!]!
    const yk = yAll[pos]!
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
    for (let pos = 0; pos < expectedIndices.length; pos++) {
      const mb = model.blocks[expectedIndices[pos]!]!
      const yk = yAll[pos]!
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
    if (!opts?.omitBoxResidualAbsorption) {
      const absRes = res.n < 0n ? ratNeg(res) : res
      bound = ratSub(bound, absRes)
    }
  }

  const targetNum = BigInt(cert.bound_num)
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

export function verifyRationalDualCertTs(
  betaNum: number,
  betaDen: number,
  maximize: boolean,
  cert: RationalDualCertJson,
  opts?: DualCertMutantOpts,
): DualCertVerificationResult {
  return verifyRationalDualCertWithIndicesTs(betaNum, betaDen, maximize, cert, null, opts)
}

export function verifySparseRationalDualCertTs(
  betaNum: number,
  betaDen: number,
  maximize: boolean,
  cert: RationalDualCertJson,
  activeIndices: readonly number[],
  opts?: DualCertMutantOpts,
): DualCertVerificationResult {
  return verifyRationalDualCertWithIndicesTs(betaNum, betaDen, maximize, cert, activeIndices, opts)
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
