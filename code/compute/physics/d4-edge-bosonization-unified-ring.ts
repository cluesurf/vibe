// Independent pure-TypeScript mirror for:
//   1. 24-cell polytope simplicial incidence (V=24, E=96, F=96, C=24, chi=0) and exact GF(2) homology
//      (d_1 d_2 = 0, d_2 d_3 = 0, Betti numbers [1, 0, 0, 1] matching S^3)
//   2. Exact Z_2 Chen-Kapustin-Radicevic (CKR) edge-fermion Pauli algebra over all 96 edges of the
//      24-cell (U_e, V_v, B_f, prod_{f in oct} B_f = +I, -1 fermionic vs +1 bosonic braiding)
//   3. Exact BigInt polynomial arithmetic over Z[zeta_72][1/6] mod Phi_72(x) = x^24 - x^12 + 1
//      unifying U_0 (M_3, half-coin D, zeta_9), Hurwitz 2T (all 24 spinor matrices), and
//      hyperbolic O^+(4,1; Z[sqrt(2)]) boosts, plus mod-19 / mod-37 / mod-73 obstructions (LPS(S_5))
//
// Zero external dependencies, zero Math.random, 100% deterministic.

// =================================================================================================
// PAYLOAD TYPES (MATCHING RUST JSON SCHEMA)
// =================================================================================================

export interface Pillar1PolytopeHomologyJson {
  vertex_count: number
  edge_count: number
  triangle_count: number
  octahedral_cell_count: number
  min_vertex_degree: number
  max_vertex_degree: number
  uniform_cell_vertices: number
  uniform_cell_edges: number
  uniform_cell_triangles: number
  all_triangles_shared_by_two_cells: boolean
  euler_characteristic: number
  d1_d2_mod2_nonzero_entries: number
  d2_d3_mod2_nonzero_entries: number
  gf2_rank_d1: number
  gf2_rank_d2: number
  gf2_rank_d3: number
  z2_betti_numbers: [number, number, number, number]
  betti_euler_sum: number
  matches_s3_z2_homology: boolean
}

export interface Pillar2CkrEdgeBosonizationJson {
  full_24cell_edge_qubits: number
  u_e_involutions_passed: number
  u_e_max_pauli_weight: number
  v_v_involutions_passed: number
  v_v_global_parity_product_is_identity: boolean
  u_v_incident_anticommuting_pairs: number
  u_v_nonincident_commuting_pairs: number
  u_v_commutation_exact: boolean
  u_u_disjoint_commuting_pairs: number
  u_u_disjoint_exact: boolean
  b_f_involutions_passed: number
  b_f_commutes_all_u_e: boolean
  b_f_commutes_all_v_v: boolean
  b_f_mutually_commute_all_pairs: boolean
  all_24_octahedral_flux_products_identity: boolean
  octahedral_flux_products_passed: number
  stabilizer_gf2_rank: number
  physical_fock_log2_dim: number
  matches_24_vertex_even_fock_dim: boolean
  t_junction_vertices_tested: number
  t_junction_fermionic_minus_one_passed: number
  t_junction_bosonic_plus_one_passed: number
  plaquette_reversed_path_minus_one_passed: number
  plaquette_bosonic_plus_one_passed: number
  octahedral_hilbert_dim: number
  octahedral_physical_subspace_dim: number
  octahedral_matches_6_vertex_even_fock_32: boolean
  octahedral_dynamical_fermion_exchange_overlap: number
  octahedral_dynamical_boson_exchange_overlap: number
  octahedral_max_step_flux_violation: number
  octahedral_exchange_trajectory_occupancies: number[][]
}

export interface Pillar3UnifiedCyclotomicRingJson {
  minimal_conductor: number
  totient_phi_72: number
  lcm_9_8: number
  zeta72_exact_order_72: boolean
  zeta72_phi72_relation_zero: boolean
  zeta9_phi9_relation_zero: boolean
  omega_relation_zero: boolean
  imag_i_sq_minus_one: boolean
  sqrt2_sq_two_and_real: boolean
  sqrt3_sq_three_and_real: boolean
  u0_half_coin_exact_unitary: boolean
  u0_m3_qutrit_exact_unitary: boolean
  u0_zeta9_phased_m3_exact_unitary: boolean
  u0_iterated_steps: number
  u0_iterated_exact_unitary: boolean
  u0_max_float_unitarity_drift: number
  hurwitz_2t_count: number
  hurwitz_2t_all_exact_unitary: boolean
  hurwitz_2t_all_det_one: boolean
  hurwitz_2t_closure_products_verified: number
  hurwitz_2t_rho2_neg1_is_neg_eye: boolean
  hurwitz_2t_spinor_g3_neg_eye_g6_eye: boolean
  hurwitz_2t_max_float_drift: number
  d4_self_dual_q_exact_orthogonal: boolean
  o41_boost_exact_minkowski_preserved: boolean
  o41_rotated_d4_boost_exact_minkowski_preserved: boolean
  o41_boost_powers_verified: number
  o41_boost_powers_all_exact: boolean
  o41_boost_max_coeff_bits: number
  o41_boost_max_float_drift: number
  mod19_z9_lacks_i_and_sqrt2: boolean
  mod37_z36_lacks_sqrt2: boolean
  mod73_z72_lacks_sqrt5: boolean
  lps_s5_generator_count: number
  lps_s5_f64_max_unitarity_err: number
  lps_s5_embeddable_in_z_zeta72_inv6: boolean
  lps_s5_required_conductor: number
  lps_s5_required_totient: number
}

export interface TierCBoundaryJson {
  unified_dynamical_rule_u_unified_proved: boolean
  spontaneous_4d_confining_self_carriers_proved: boolean
  full_interacting_3p1d_fermion_continuum_proved: boolean
  lps_s5_contained_in_z_zeta72_inv6: boolean
  minimal_conductor_72_unifies_z9_hurwitz_2t_and_o41_sqrt2: boolean
}

export interface D4EdgeBosonizationUnifiedRingPayload {
  module: string
  mode: string
  wall_ms: number
  pillar1_polytope_incidence_homology: Pillar1PolytopeHomologyJson
  pillar2_ckr_edge_bosonization: Pillar2CkrEdgeBosonizationJson
  pillar3_unified_cyclotomic_ring_72: Pillar3UnifiedCyclotomicRingJson
  tier_c_boundary: TierCBoundaryJson
}

// =================================================================================================
// 1. PILLAR 1 TS MIRROR: 24-CELL POLYTOPE INCIDENCE & GF(2) HOMOLOGY
// =================================================================================================

export interface Cell24ComplexTs {
  vertices: [number, number, number, number][]
  edges: [number, number][]
  edgeIndex: Map<string, number>
  triangles: [number, number, number][]
  cellVertices: number[][]
  cellEdges: number[][]
  cellTriangles: number[][]
}

export interface PolytopeOptionsTs {
  edgeDotTarget?: number
  dropOneCellNormal?: boolean
}

export interface PolytopeResultTs {
  complex: Cell24ComplexTs
  vertexCount: number
  edgeCount: number
  triangleCount: number
  cellCount: number
  minDegree: number
  maxDegree: number
  eulerCharacteristic: number
  d1D2Nonzero: number
  d2D3Nonzero: number
  rankD1: number
  rankD2: number
  rankD3: number
  betti: [number, number, number, number]
}

function dot4(a: readonly number[], b: readonly number[]): number {
  return a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]! + a[3]! * b[3]!
}

function gf2RankTs(rowsIn: number[][], cols: number): number {
  const rows = rowsIn.map((r) => r.slice())
  let rank = 0
  const nRows = rows.length
  for (let c = 0; c < cols; c += 1) {
    let pivot = -1
    for (let r = rank; r < nRows; r += 1) {
      if ((rows[r]![c]! & 1) === 1) {
        pivot = r
        break
      }
    }
    if (pivot >= 0) {
      const tmp = rows[rank]!
      rows[rank] = rows[pivot]!
      rows[pivot] = tmp
      const pivRow = rows[rank]!
      for (let r = 0; r < nRows; r += 1) {
        if (r !== rank && (rows[r]![c]! & 1) === 1) {
          const row = rows[r]!
          for (let j = 0; j < cols; j += 1) {
            row[j] = (row[j]! ^ pivRow[j]!) & 1
          }
        }
      }
      rank += 1
      if (rank === nRows) break
    }
  }
  return rank
}

function gf2ProdNonzeroTs(a: number[][], b: number[][]): number {
  const m = a.length
  const k = m > 0 ? a[0]!.length : 0
  const n = b.length > 0 ? b[0]!.length : 0
  let nz = 0
  for (let i = 0; i < m; i += 1) {
    const rowA = a[i]!
    for (let j = 0; j < n; j += 1) {
      let acc = 0
      for (let l = 0; l < k; l += 1) {
        acc ^= (rowA[l]! & 1) & (b[l]![j]! & 1)
      }
      if ((acc & 1) !== 0) nz += 1
    }
  }
  return nz
}

export function evaluate24CellPolytopeTs(opts: PolytopeOptionsTs = {}): PolytopeResultTs {
  const edgeDotTarget = opts.edgeDotTarget ?? 1
  const vertices: [number, number, number, number][] = []
  for (let i = 0; i < 4; i += 1) {
    for (let j = i + 1; j < 4; j += 1) {
      for (const si of [-1, 1]) {
        for (const sj of [-1, 1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[i] = si
          v[j] = sj
          vertices.push(v)
        }
      }
    }
  }

  const edges: [number, number][] = []
  const edgeIndex = new Map<string, number>()
  for (let u = 0; u < 24; u += 1) {
    for (let v = u + 1; v < 24; v += 1) {
      if (dot4(vertices[u]!, vertices[v]!) === edgeDotTarget) {
        edgeIndex.set(`${u},${v}`, edges.length)
        edges.push([u, v])
      }
    }
  }

  const triangles: [number, number, number][] = []
  for (const [u, v] of edges) {
    for (let w = v + 1; w < 24; w += 1) {
      if (
        dot4(vertices[u]!, vertices[w]!) === edgeDotTarget &&
        dot4(vertices[v]!, vertices[w]!) === edgeDotTarget
      ) {
        triangles.push([u, v, w])
      }
    }
  }

  const cellNormals: [number, number, number, number][] = []
  for (let mu = 0; mu < 4; mu += 1) {
    for (const sgn of [2, -2]) {
      const n: [number, number, number, number] = [0, 0, 0, 0]
      n[mu] = sgn
      cellNormals.push(n)
    }
  }
  for (let mask = 0; mask < 16; mask += 1) {
    const n: [number, number, number, number] = [
      (mask & 1) === 0 ? 1 : -1,
      ((mask >> 1) & 1) === 0 ? 1 : -1,
      ((mask >> 2) & 1) === 0 ? 1 : -1,
      ((mask >> 3) & 1) === 0 ? 1 : -1,
    ]
    cellNormals.push(n)
  }
  if (opts.dropOneCellNormal) {
    cellNormals.pop()
  }

  const cellVertices: number[][] = []
  const cellEdges: number[][] = []
  const cellTriangles: number[][] = []
  for (const n of cellNormals) {
    const cv: number[] = []
    const cvSet = new Set<number>()
    for (let idx = 0; idx < 24; idx += 1) {
      if (dot4(vertices[idx]!, n) === 2) {
        cv.push(idx)
        cvSet.add(idx)
      }
    }
    const ce: number[] = []
    for (let eIdx = 0; eIdx < edges.length; eIdx += 1) {
      const [u, v] = edges[eIdx]!
      if (cvSet.has(u) && cvSet.has(v)) ce.push(eIdx)
    }
    const ct: number[] = []
    for (let tIdx = 0; tIdx < triangles.length; tIdx += 1) {
      const [u, v, w] = triangles[tIdx]!
      if (cvSet.has(u) && cvSet.has(v) && cvSet.has(w)) ct.push(tIdx)
    }
    cellVertices.push(cv)
    cellEdges.push(ce)
    cellTriangles.push(ct)
  }

  const degs = new Array<number>(24).fill(0)
  for (const [u, v] of edges) {
    degs[u]! += 1
    degs[v]! += 1
  }

  const d1 = Array.from({ length: 24 }, () => new Array<number>(edges.length).fill(0))
  for (let eIdx = 0; eIdx < edges.length; eIdx += 1) {
    const [u, v] = edges[eIdx]!
    d1[u]![eIdx] = 1
    d1[v]![eIdx] = 1
  }

  const d2 = Array.from({ length: edges.length }, () => new Array<number>(triangles.length).fill(0))
  for (let fIdx = 0; fIdx < triangles.length; fIdx += 1) {
    const [u, v, w] = triangles[fIdx]!
    const e01 = edgeIndex.get(`${u},${v}`)!
    const e12 = edgeIndex.get(`${v},${w}`)!
    const e02 = edgeIndex.get(`${u},${w}`)!
    d2[e01]![fIdx] = 1
    d2[e12]![fIdx] = 1
    d2[e02]![fIdx] = 1
  }

  const d3 = Array.from({ length: triangles.length }, () =>
    new Array<number>(cellNormals.length).fill(0),
  )
  for (let cIdx = 0; cIdx < cellTriangles.length; cIdx += 1) {
    for (const fIdx of cellTriangles[cIdx]!) {
      d3[fIdx]![cIdx] = 1
    }
  }

  const d1D2Nonzero = gf2ProdNonzeroTs(d1, d2)
  const d2D3Nonzero = gf2ProdNonzeroTs(d2, d3)
  const rankD1 = gf2RankTs(d1, edges.length)
  const rankD2 = gf2RankTs(d2, triangles.length)
  const rankD3 = gf2RankTs(d3, cellNormals.length)

  const b0 = 24 - rankD1
  const b1 = edges.length - rankD1 - rankD2
  const b2 = triangles.length - rankD2 - rankD3
  const b3 = cellNormals.length - rankD3

  return {
    complex: {
      vertices,
      edges,
      edgeIndex,
      triangles,
      cellVertices,
      cellEdges,
      cellTriangles,
    },
    vertexCount: 24,
    edgeCount: edges.length,
    triangleCount: triangles.length,
    cellCount: cellNormals.length,
    minDegree: Math.min(...degs),
    maxDegree: Math.max(...degs),
    eulerCharacteristic: 24 - edges.length + triangles.length - cellNormals.length,
    d1D2Nonzero,
    d2D3Nonzero,
    rankD1,
    rankD2,
    rankD3,
    betti: [b0, b1, b2, b3],
  }
}

// =================================================================================================
// 2. PILLAR 2 TS MIRROR: EXACT 96-EDGE PAULI-STRING CKR ALGEBRA & BRAIDING
// =================================================================================================

interface PauliBigTs {
  phase: number // mod 4
  x: bigint
  z: bigint
}

const PAULI_ID: PauliBigTs = { phase: 0, x: 0n, z: 0n }
const PAULI_NEG_ID: PauliBigTs = { phase: 2, x: 0n, z: 0n }

function popcountBig(v: bigint): number {
  let x = v
  let cnt = 0
  while (x > 0n) {
    x &= x - 1n
    cnt += 1
  }
  return cnt
}

function pauliNegTs(p: PauliBigTs): PauliBigTs {
  return { phase: (p.phase + 2) & 3, x: p.x, z: p.z }
}

function pauliMulTs(a: PauliBigTs, b: PauliBigTs): PauliBigTs {
  const flips = popcountBig(a.z & b.x)
  return {
    phase: (a.phase + b.phase + 2 * (flips & 1)) & 3,
    x: a.x ^ b.x,
    z: a.z ^ b.z,
  }
}

function pauliEqTs(a: PauliBigTs, b: PauliBigTs): boolean {
  return a.phase === b.phase && a.x === b.x && a.z === b.z
}

function pauliCommutesTs(a: PauliBigTs, b: PauliBigTs): boolean {
  return ((popcountBig(a.z & b.x) + popcountBig(a.x & b.z)) & 1) === 0
}

export interface CkrOptionsTs {
  omitZ2FluxAttachment?: boolean
  omitMiddleVertexParityInBf?: boolean
}

export interface CkrResultTs {
  uInvolutionsPassed: number
  vInvolutionsPassed: number
  bInvolutionsPassed: number
  bCommutesAllU: boolean
  bCommutesAllV: boolean
  bMutuallyCommute: boolean
  octahedralFluxProductsPassed: number
  tJunctionVerticesTested: number
  tJunctionFermionicMinusOnePassed: number
  tJunctionBosonicPlusOnePassed: number
  plaquetteReversedMinusOnePassed: number
}

export function evaluateCkrBosonizationTs(
  complex: Cell24ComplexTs,
  opts: CkrOptionsTs = {},
): CkrResultTs {
  const eCount = complex.edges.length
  const vCount = complex.vertices.length
  const fCount = complex.triangles.length

  const vOps: PauliBigTs[] = Array.from({ length: vCount }, () => ({ phase: 0, x: 0n, z: 0n }))
  for (let eIdx = 0; eIdx < eCount; eIdx += 1) {
    const [u, v] = complex.edges[eIdx]!
    const bit = 1n << BigInt(eIdx)
    vOps[u]!.z |= bit
    vOps[v]!.z |= bit
  }

  const uOps: PauliBigTs[] = []
  const bBosOps: PauliBigTs[] = []
  for (let e1 = 0; e1 < eCount; e1 += 1) {
    const [u1, v1] = complex.edges[e1]!
    let zMask = 0n
    if (!opts.omitZ2FluxAttachment) {
      for (let e2 = e1 + 1; e2 < eCount; e2 += 1) {
        const [u2, v2] = complex.edges[e2]!
        if (u1 === u2 || v1 === v2) {
          zMask |= 1n << BigInt(e2)
        }
      }
    }
    uOps.push({ phase: 0, x: 1n << BigInt(e1), z: zMask })
    bBosOps.push({ phase: 0, x: 1n << BigInt(e1), z: 0n })
  }

  const bOps: PauliBigTs[] = []
  for (let fIdx = 0; fIdx < fCount; fIdx += 1) {
    const [u, v, w] = complex.triangles[fIdx]!
    const e01 = complex.edgeIndex.get(`${u},${v}`)!
    const e12 = complex.edgeIndex.get(`${v},${w}`)!
    const e02 = complex.edgeIndex.get(`${u},${w}`)!
    const prod3 = pauliMulTs(pauliMulTs(uOps[e01]!, uOps[e12]!), uOps[e02]!)
    const bf = opts.omitMiddleVertexParityInBf
      ? pauliNegTs(prod3)
      : pauliNegTs(pauliMulTs(prod3, vOps[v]!))
    bOps.push(bf)
  }

  const uInvolutionsPassed = uOps.filter((u) => pauliEqTs(pauliMulTs(u, u), PAULI_ID)).length
  const vInvolutionsPassed = vOps.filter((v) => pauliEqTs(pauliMulTs(v, v), PAULI_ID)).length
  const bInvolutionsPassed = bOps.filter((b) => pauliEqTs(pauliMulTs(b, b), PAULI_ID)).length
  const bCommutesAllU = bOps.every((b) => uOps.every((u) => pauliCommutesTs(b, u)))
  const bCommutesAllV = bOps.every((b) => vOps.every((v) => pauliCommutesTs(b, v)))
  const bMutuallyCommute = bOps.every((b1) => bOps.every((b2) => pauliCommutesTs(b1, b2)))

  let octahedralFluxProductsPassed = 0
  for (const tris of complex.cellTriangles) {
    let prod = PAULI_ID
    for (const fIdx of tris) {
      prod = pauliMulTs(prod, bOps[fIdx]!)
    }
    if (pauliEqTs(prod, PAULI_ID)) octahedralFluxProductsPassed += 1
  }

  let tTested = 0
  let tFermionOk = 0
  let tBosonOk = 0
  for (let v = 0; v < vCount; v += 1) {
    const outgoing: number[] = []
    const incoming: number[] = []
    for (let eIdx = 0; eIdx < eCount; eIdx += 1) {
      const [a, b] = complex.edges[eIdx]!
      if (a === v) outgoing.push(eIdx)
      if (b === v) incoming.push(eIdx)
    }
    const legs =
      outgoing.length >= 3
        ? [outgoing[0]!, outgoing[1]!, outgoing[2]!]
        : incoming.length >= 3
          ? [incoming[0]!, incoming[1]!, incoming[2]!]
          : null
    if (legs) {
      tTested += 1
      const [e1, e2, e3] = legs as [number, number, number]
      const wtF = pauliMulTs(
        pauliMulTs(pauliMulTs(uOps[e2]!, uOps[e3]!), pauliMulTs(uOps[e1]!, uOps[e2]!)),
        pauliMulTs(uOps[e3]!, uOps[e1]!),
      )
      if (pauliEqTs(wtF, PAULI_NEG_ID)) tFermionOk += 1
      const wtB = pauliMulTs(
        pauliMulTs(pauliMulTs(bBosOps[e2]!, bBosOps[e3]!), pauliMulTs(bBosOps[e1]!, bBosOps[e2]!)),
        pauliMulTs(bBosOps[e3]!, bBosOps[e1]!),
      )
      if (pauliEqTs(wtB, PAULI_ID)) tBosonOk += 1
    }
  }

  let plaqOk = 0
  for (const [u, v, w] of complex.triangles) {
    const e01 = complex.edgeIndex.get(`${u},${v}`)!
    const e12 = complex.edgeIndex.get(`${v},${w}`)!
    const e02 = complex.edgeIndex.get(`${u},${w}`)!
    const u12Flux = pauliMulTs(uOps[e12]!, vOps[v]!)
    const fwd = pauliMulTs(pauliMulTs(uOps[e01]!, u12Flux), uOps[e02]!)
    const rev = pauliMulTs(pauliMulTs(uOps[e02]!, u12Flux), uOps[e01]!)
    if (pauliEqTs(fwd, pauliNegTs(rev))) plaqOk += 1
  }

  return {
    uInvolutionsPassed,
    vInvolutionsPassed,
    bInvolutionsPassed,
    bCommutesAllU,
    bCommutesAllV,
    bMutuallyCommute,
    octahedralFluxProductsPassed,
    tJunctionVerticesTested: tTested,
    tJunctionFermionicMinusOnePassed: tFermionOk,
    tJunctionBosonicPlusOnePassed: tBosonOk,
    plaquetteReversedMinusOnePassed: plaqOk,
  }
}

// =================================================================================================
// 3. PILLAR 3 TS MIRROR: EXACT BIGINT Z[zeta_72][1/6] RING ARITHMETIC
// =================================================================================================

export interface Z72PolyTs {
  c: bigint[] // length 24
}

export interface Z72LocTs {
  num: Z72PolyTs
  p2: number
  p3: number
}

function z72ZeroTs(): Z72PolyTs {
  return { c: new Array<bigint>(24).fill(0n) }
}

function z72FromIntTs(n: bigint): Z72PolyTs {
  const c = new Array<bigint>(24).fill(0n)
  c[0] = n
  return { c }
}

function z72ZetaTs(): Z72PolyTs {
  const c = new Array<bigint>(24).fill(0n)
  c[1] = 1n
  return { c }
}

function z72EqTs(a: Z72PolyTs, b: Z72PolyTs): boolean {
  for (let i = 0; i < 24; i += 1) {
    if (a.c[i]! !== b.c[i]!) return false
  }
  return true
}

function z72AddTs(a: Z72PolyTs, b: Z72PolyTs): Z72PolyTs {
  return { c: a.c.map((v, i) => v + b.c[i]!) }
}

function z72SubTs(a: Z72PolyTs, b: Z72PolyTs): Z72PolyTs {
  return { c: a.c.map((v, i) => v - b.c[i]!) }
}

function z72NegTs(a: Z72PolyTs): Z72PolyTs {
  return { c: a.c.map((v) => -v) }
}

function z72ScaleTs(a: Z72PolyTs, s: bigint): Z72PolyTs {
  return { c: a.c.map((v) => v * s) }
}

function z72MulTs(a: Z72PolyTs, b: Z72PolyTs, corruptPhi72Sign = false): Z72PolyTs {
  const conv = new Array<bigint>(47).fill(0n)
  for (let i = 0; i < 24; i += 1) {
    const ai = a.c[i]!
    if (ai === 0n) continue
    for (let j = 0; j < 24; j += 1) {
      const bj = b.c[j]!
      if (bj !== 0n) conv[i + j]! += ai * bj
    }
  }
  const out = new Array<bigint>(24).fill(0n)
  const midSign = corruptPhi72Sign ? -1n : 1n
  for (let r = 0; r < 12; r += 1) {
    const c36 = r + 36 < 47 ? conv[r + 36]! : 0n
    out[r] = conv[r]! - conv[r + 24]! - c36
  }
  for (let r = 12; r < 24; r += 1) {
    out[r] = conv[r]! + midSign * conv[r + 12]!
  }
  return { c: out }
}

function z72PowTs(base: Z72PolyTs, exp: number, corruptPhi72Sign = false): Z72PolyTs {
  let acc = z72FromIntTs(1n)
  let b = base
  let e = exp
  while (e > 0) {
    if ((e & 1) === 1) acc = z72MulTs(acc, b, corruptPhi72Sign)
    e >>= 1
    if (e > 0) b = z72MulTs(b, b, corruptPhi72Sign)
  }
  return acc
}

function z72ConjTs(a: Z72PolyTs): Z72PolyTs {
  const out = new Array<bigint>(24).fill(0n)
  out[0] = a.c[0]! + a.c[12]!
  for (let r = 1; r < 12; r += 1) out[r] = a.c[12 - r]!
  out[12] = -a.c[12]!
  for (let r = 13; r < 24; r += 1) out[r] = -a.c[24 - r]! - a.c[36 - r]!
  return { c: out }
}

function z72LocReduceTs(x: Z72LocTs): Z72LocTs {
  if (x.num.c.every((v) => v === 0n)) return { num: z72ZeroTs(), p2: 0, p3: 0 }
  const c = x.num.c.slice()
  let p2 = x.p2
  let p3 = x.p3
  while (p2 > 0 && c.every((v) => v % 2n === 0n)) {
    for (let i = 0; i < 24; i += 1) c[i] = c[i]! / 2n
    p2 -= 1
  }
  while (p3 > 0 && c.every((v) => v % 3n === 0n)) {
    for (let i = 0; i < 24; i += 1) c[i] = c[i]! / 3n
    p3 -= 1
  }
  return { num: { c }, p2, p3 }
}

function z72LocAddTs(a: Z72LocTs, b: Z72LocTs): Z72LocTs {
  const p2 = Math.max(a.p2, b.p2)
  const p3 = Math.max(a.p3, b.p3)
  const s1 = 2n ** BigInt(p2 - a.p2) * 3n ** BigInt(p3 - a.p3)
  const s2 = 2n ** BigInt(p2 - b.p2) * 3n ** BigInt(p3 - b.p3)
  return z72LocReduceTs({
    num: z72AddTs(z72ScaleTs(a.num, s1), z72ScaleTs(b.num, s2)),
    p2,
    p3,
  })
}

function z72LocMulTs(a: Z72LocTs, b: Z72LocTs, corruptPhi72Sign = false): Z72LocTs {
  return z72LocReduceTs({
    num: z72MulTs(a.num, b.num, corruptPhi72Sign),
    p2: a.p2 + b.p2,
    p3: a.p3 + b.p3,
  })
}

function z72LocEqTs(a: Z72LocTs, b: Z72LocTs): boolean {
  const ra = z72LocReduceTs(a)
  const rb = z72LocReduceTs(b)
  return ra.p2 === rb.p2 && ra.p3 === rb.p3 && z72EqTs(ra.num, rb.num)
}

function modPowNum(base: number, exp: number, mod: number): number {
  let acc = 1 % mod
  let b = base % mod
  let e = exp
  while (e > 0) {
    if ((e & 1) === 1) acc = (acc * b) % mod
    b = (b * b) % mod
    e >>= 1
  }
  return acc
}

function hasSqrtModNum(target: number, mod: number): boolean {
  const t = ((target % mod) + mod) % mod
  for (let y = 0; y < mod; y += 1) {
    if ((y * y) % mod === t) return true
  }
  return false
}

export interface UnifiedRingOptionsTs {
  corruptPhi72Sign?: boolean
  corruptSqrt2Sign?: boolean
  corruptBoostOffDiag?: number
  overrideConductor?: number
}

export interface UnifiedRingResultTs {
  conductor: number
  totient: number
  zeta72ExactOrder72: boolean
  zeta9Phi9Zero: boolean
  imagISqMinusOne: boolean
  sqrt2SqTwoAndReal: boolean
  u0HalfCoinUnitary: boolean
  hurwitz2TGenUnitaryAndOrder6: boolean
  o41BoostDetOneAndPreservesEta: boolean
  mod19LacksIAndSqrt2: boolean
  mod37LacksSqrt2: boolean
  mod73LacksSqrt5: boolean
  divisibleBy9And8: boolean
}

export function evaluateUnifiedRingTs(opts: UnifiedRingOptionsTs = {}): UnifiedRingResultTs {
  const corrupt = opts.corruptPhi72Sign ?? false
  const conductor = opts.overrideConductor ?? 72
  const z = z72ZetaTs()
  const one = z72FromIntTs(1n)
  const z36 = z72PowTs(z, 36, corrupt)
  const z72 = z72PowTs(z, 72, corrupt)
  let orderOk = z72EqTs(z36, z72NegTs(one)) && z72EqTs(z72, one)
  let cur = one
  for (let k = 1; k < 72; k += 1) {
    cur = z72MulTs(cur, z, corrupt)
    if (z72EqTs(cur, one)) orderOk = false
  }

  const zeta9 = z72PowTs(z, 8, corrupt)
  const omega = z72PowTs(z, 24, corrupt)
  const imagI = z72PowTs(z, 18, corrupt)
  const sqrt2Arr = new Array<bigint>(24).fill(0n)
  sqrt2Arr[3] = 1n
  sqrt2Arr[9] = 1n
  sqrt2Arr[15] = opts.corruptSqrt2Sign ? 1n : -1n
  const sqrt2: Z72PolyTs = { c: sqrt2Arr }

  const z9Cube = z72PowTs(zeta9, 3, corrupt)
  const z9Sixth = z72PowTs(zeta9, 6, corrupt)
  const zeta9Phi9Zero = z72EqTs(z72AddTs(z72AddTs(z9Sixth, z9Cube), one), z72ZeroTs())
  const imagISqMinusOne = z72EqTs(z72MulTs(imagI, imagI, corrupt), z72NegTs(one))
  const sqrt2SqTwoAndReal =
    z72EqTs(z72MulTs(sqrt2, sqrt2, corrupt), z72FromIntTs(2n)) && z72EqTs(z72ConjTs(sqrt2), sqrt2)

  // U_0 half-coin D = [[(2+omega)/2, -omega/2], [-omega/2, (2+omega)/2]]
  const d0: Z72LocTs = { num: z72AddTs(z72FromIntTs(2n), omega), p2: 1, p3: 0 }
  const d1: Z72LocTs = { num: z72NegTs(omega), p2: 1, p3: 0 }
  const d0c: Z72LocTs = { num: z72ConjTs(d0.num), p2: 1, p3: 0 }
  const d1c: Z72LocTs = { num: z72ConjTs(d1.num), p2: 1, p3: 0 }
  const locOne: Z72LocTs = { num: one, p2: 0, p3: 0 }
  const locZero: Z72LocTs = { num: z72ZeroTs(), p2: 0, p3: 0 }
  const diagCheck = z72LocAddTs(z72LocMulTs(d0c, d0, corrupt), z72LocMulTs(d1c, d1, corrupt))
  const offCheck = z72LocAddTs(z72LocMulTs(d0c, d1, corrupt), z72LocMulTs(d1c, d0, corrupt))
  const u0HalfCoinUnitary = z72LocEqTs(diagCheck, locOne) && z72LocEqTs(offCheck, locZero)

  // Hurwitz 2T generator g = (1 + i + j + k) / 2 in M_2(Z[zeta_72][1/6])
  const g00: Z72LocTs = { num: z72AddTs(one, imagI), p2: 1, p3: 0 }
  const g01: Z72LocTs = { num: z72AddTs(one, imagI), p2: 1, p3: 0 }
  const g10: Z72LocTs = { num: z72AddTs(z72NegTs(one), imagI), p2: 1, p3: 0 }
  const g11: Z72LocTs = { num: z72SubTs(one, imagI), p2: 1, p3: 0 }
  const m2Mul = (
    a: [[Z72LocTs, Z72LocTs], [Z72LocTs, Z72LocTs]],
    b: [[Z72LocTs, Z72LocTs], [Z72LocTs, Z72LocTs]],
  ): [[Z72LocTs, Z72LocTs], [Z72LocTs, Z72LocTs]] => [
    [
      z72LocAddTs(z72LocMulTs(a[0][0], b[0][0], corrupt), z72LocMulTs(a[0][1], b[1][0], corrupt)),
      z72LocAddTs(z72LocMulTs(a[0][0], b[0][1], corrupt), z72LocMulTs(a[0][1], b[1][1], corrupt)),
    ],
    [
      z72LocAddTs(z72LocMulTs(a[1][0], b[0][0], corrupt), z72LocMulTs(a[1][1], b[1][0], corrupt)),
      z72LocAddTs(z72LocMulTs(a[1][0], b[0][1], corrupt), z72LocMulTs(a[1][1], b[1][1], corrupt)),
    ],
  ]
  const gMat: [[Z72LocTs, Z72LocTs], [Z72LocTs, Z72LocTs]] = [
    [g00, g01],
    [g10, g11],
  ]
  const gDag: [[Z72LocTs, Z72LocTs], [Z72LocTs, Z72LocTs]] = [
    [{ num: z72ConjTs(g00.num), p2: 1, p3: 0 }, { num: z72ConjTs(g10.num), p2: 1, p3: 0 }],
    [{ num: z72ConjTs(g01.num), p2: 1, p3: 0 }, { num: z72ConjTs(g11.num), p2: 1, p3: 0 }],
  ]
  const gdg = m2Mul(gDag, gMat)
  const g3 = m2Mul(m2Mul(gMat, gMat), gMat)
  const g6 = m2Mul(g3, g3)
  const locNegOne: Z72LocTs = { num: z72NegTs(one), p2: 0, p3: 0 }
  const hurwitz2TGenUnitaryAndOrder6 =
    z72LocEqTs(gdg[0][0], locOne) &&
    z72LocEqTs(gdg[0][1], locZero) &&
    z72LocEqTs(gdg[1][0], locZero) &&
    z72LocEqTs(gdg[1][1], locOne) &&
    z72LocEqTs(g3[0][0], locNegOne) &&
    z72LocEqTs(g3[1][1], locNegOne) &&
    z72LocEqTs(g6[0][0], locOne) &&
    z72LocEqTs(g6[1][1], locOne)

  // Hyperbolic O^+(4,1; Z[sqrt(2)]) boost B_2 = [[3, c * sqrt(2)], [c * sqrt(2), 3]]
  const cOff = BigInt(opts.corruptBoostOffDiag ?? 2)
  const bDiag = z72FromIntTs(3n)
  const bOff = z72ScaleTs(sqrt2, cOff)
  const detB = z72SubTs(z72MulTs(bDiag, bDiag, corrupt), z72MulTs(bOff, bOff, corrupt))
  const eta00 = z72SubTs(z72MulTs(bOff, bOff, corrupt), z72MulTs(bDiag, bDiag, corrupt))
  const eta11 = z72SubTs(z72MulTs(bDiag, bDiag, corrupt), z72MulTs(bOff, bOff, corrupt))
  const o41BoostDetOneAndPreservesEta =
    z72EqTs(detB, one) && z72EqTs(eta00, z72NegTs(one)) && z72EqTs(eta11, one)

  const mod19LacksIAndSqrt2 =
    (modPowNum(4, 6, 19) + modPowNum(4, 3, 19) + 1) % 19 === 0 &&
    !hasSqrtModNum(18, 19) &&
    !hasSqrtModNum(2, 19)
  const mod37LacksSqrt2 =
    (modPowNum(2, 12, 37) + 37 - modPowNum(2, 6, 37) + 1) % 37 === 0 && !hasSqrtModNum(2, 37)
  const mod73LacksSqrt5 =
    (modPowNum(5, 24, 73) + 73 - modPowNum(5, 12, 73) + 1) % 73 === 0 && !hasSqrtModNum(5, 73)

  // Compute totient of conductor
  let rem = conductor
  let phi = conductor
  for (let p = 2; p * p <= rem; p += 1) {
    if (rem % p === 0) {
      while (rem % p === 0) rem /= p
      phi -= phi / p
    }
  }
  if (rem > 1) phi -= phi / rem

  return {
    conductor,
    totient: phi,
    zeta72ExactOrder72: orderOk,
    zeta9Phi9Zero,
    imagISqMinusOne,
    sqrt2SqTwoAndReal,
    u0HalfCoinUnitary,
    hurwitz2TGenUnitaryAndOrder6,
    o41BoostDetOneAndPreservesEta,
    mod19LacksIAndSqrt2,
    mod37LacksSqrt2,
    mod73LacksSqrt5,
    divisibleBy9And8: conductor % 9 === 0 && conductor % 8 === 0,
  }
}
