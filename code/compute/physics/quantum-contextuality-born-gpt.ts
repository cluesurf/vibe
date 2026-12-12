// Independent pure-TypeScript mirror for quantum-contextuality-born-gpt:
//   1. Exact 4x4 integer Peres-Mermin magic square observables, commutativity, and exhaustive
//      512-assignment noncontextual obstruction (classical <= 4 vs quantum 6)
//   2. Exact Cabello 18-ray D_4 Kochen-Specker set in Z^4 (9 primal D_4 roots + 9 dual 24-cell
//      vertices across 9 orthogonal tetrads) and Yu-Oh 13-ray qutrit (C^3) state-independent
//      contextuality (C_YO = (25/3) I_3 vs classical <= 8; triad-complete <= 4 vs 13/3)
//   3. Exact optimal Buzek-Hillery / Werner cloning fidelity ceilings (5/6 qubit, 3/4 qutrit),
//      Vibe Z[zeta_9][1/6] qutrit half-coin overlap 3/4, and multipartite L^q marginal consistency
//      uniquely selecting Born q = 2 while excluding mu_sq (q = 4, exact defects 351/4081 and 1/3)

export interface Pillar1PeresMerminPayload {
  n_observables: number
  max_involution_err: number
  max_row_commutator_err: number
  max_col_commutator_err: number
  row_product_errs: [number, number, number]
  col_product_errs: [number, number, number]
  faer_cross_check_max_err: number
  quantum_pm_eigenvalues: [number, number, number, number]
  quantum_pm_value: number
  classical_total_assignments: number
  classical_satisfying_assignments: number
  classical_max_constraints_satisfied: number
  classical_max_pm_score: number
  quantum_minus_classical_gap: number
}

export interface Cabello18RayPayload {
  n_rays: number
  n_tetrads: number
  primal_d4_root_count: number
  dual_24cell_vertex_count: number
  all_norms_in_2_4: boolean
  tetrad_orthogonality_violations: number
  all_ray_multiplicities_equal_two: boolean
  total_binary_colorings_searched: number
  valid_ks_colorings: number
  max_tetrads_satisfied: number
}

export interface YuOh13RayQutritPayload {
  n_rays: number
  n_orthogonality_edges: number
  max_reflection_involution_err: number
  max_orthogonal_commutator_err: number
  projector_sum_eigenvalues: [number, number, number]
  projector_sum_err_from_13_3: number
  c_yo_eigenvalues: [number, number, number]
  c_yo_quantum_value: number
  c_yo_err_from_25_3: number
  total_pm1_assignments_searched: number
  classical_max_c_yo: number
  classical_max_c_yo_twice_int: number
  quantum_minus_classical_gap: number
  triad_complete_classical_max: number
  triad_complete_quantum_value: number
}

export interface CloningFidelityPayload {
  dimension: number
  trials: number
  isometry_unitarity_err: number
  theoretical_optimal_fidelity: number
  mean_clone1_fidelity: number
  mean_clone2_fidelity: number
  max_err_from_optimal: number
  strictly_below_exact_cloning: boolean
}

export interface MarginalSweepPayload {
  local_group: string
  n_unitaries: number
  max_unitarity_err: number
  born_q2_max_marginal_defect: number
  mu_sq_q4_violations_count: number
  mu_sq_q4_min_marginal_defect: number
  mu_sq_q4_mean_marginal_defect: number
  mu_sq_q4_max_marginal_defect: number
}

export interface ExponentSweepRow {
  q: number
  bob_id_alice0: number
  bob_rot_alice0: number
  abs_marginal_defect: number
}

export interface TierCHonestyPayload {
  peres_mermin_state_independent_contextuality_proved: boolean
  cabello_18ray_d4_ks_obstruction_proved: boolean
  yu_oh_13ray_qutrit_contextuality_proved: boolean
  unitary_no_cloning_and_no_deleting_proved: boolean
  multipartite_born_q2_uniqueness_excludes_mu_sq: boolean
  single_shot_actualization_derived_from_contextuality_and_born_alone: boolean
  experience_first_axiom_e_derived_from_contextuality_alone: boolean
  key8_born_sampling_remains_explicit_postulate: boolean
}

export interface QuantumContextualityBornGptPayload {
  module: string
  mode: string
  wall_ms: number
  pillar1_peres_mermin_magic_square: Pillar1PeresMerminPayload
  pillar2_cabello_18ray_and_yu_oh_qutrit: {
    cabello_18ray_d4: Cabello18RayPayload
    yu_oh_13ray_qutrit: YuOh13RayQutritPayload
  }
  pillar3_no_cloning_and_multipartite_born_gpt: {
    qubit_cloning_ceiling: CloningFidelityPayload
    qutrit_cloning_ceiling: CloningFidelityPayload
    cyclotomic_qutrit_overlap_num: number
    cyclotomic_qutrit_overlap_den: number
    cyclotomic_no_cloning_obstruction: number
    exact_mu_sq_half_coin_bob_id_num: number
    exact_mu_sq_half_coin_bob_id_den: number
    exact_mu_sq_half_coin_bob_rot_num: number
    exact_mu_sq_half_coin_bob_rot_den: number
    exact_mu_sq_half_coin_defect_num: number
    exact_mu_sq_half_coin_defect_den: number
    exact_mu_sq_hadamard_defect_num: number
    exact_mu_sq_hadamard_defect_den: number
    su2_marginal_sweep: MarginalSweepPayload
    su3_marginal_sweep: MarginalSweepPayload
    q_exponent_sweep: ExponentSweepRow[]
    q_max_defects: Record<string, number>
    tier_c_honesty: TierCHonestyPayload
  }
}

// =================================================================================================
// 1. PERES-MERMIN MAGIC SQUARE (EXACT 4x4 INTEGER MATRICES)
// =================================================================================================

type Mat4 = number[][]

function mat4Zero(): Mat4 {
  return [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]
}

function mat4Id(scale = 1): Mat4 {
  return [
    [scale, 0, 0, 0],
    [0, scale, 0, 0],
    [0, 0, scale, 0],
    [0, 0, 0, scale],
  ]
}

function mat4Mul(a: Mat4, b: Mat4): Mat4 {
  const out = mat4Zero()
  for (let i = 0; i < 4; i += 1) {
    for (let j = 0; j < 4; j += 1) {
      let s = 0
      for (let k = 0; k < 4; k += 1) {
        s += a[i]![k]! * b[k]![j]!
      }
      out[i]![j] = s
    }
  }
  return out
}

function mat4DiffFrob(a: Mat4, b: Mat4): number {
  let s = 0
  for (let i = 0; i < 4; i += 1) {
    for (let j = 0; j < 4; j += 1) {
      const d = a[i]![j]! - b[i]![j]!
      s += d * d
    }
  }
  return Math.sqrt(s)
}

function buildPmObservablesTs(opts?: {
  flipCol2Sign?: boolean
  corruptCommutingPair?: boolean
}): Mat4[][] {
  const mk = (entries: readonly [number, number, number][]): Mat4 => {
    const m = mat4Zero()
    for (const [r, c, v] of entries) m[r]![c] = v
    return m
  }
  const yySign = opts?.flipCol2Sign ? -1 : 1
  const m21Entries: [number, number, number][] = opts?.corruptCommutingPair
    ? [
        [0, 1, 1],
        [1, 0, -1],
        [2, 3, -1],
        [3, 2, -1],
      ]
    : [
        [0, 1, 1],
        [1, 0, 1],
        [2, 3, -1],
        [3, 2, -1],
      ]
  return [
    [
      mk([[0, 2, 1], [1, 3, 1], [2, 0, 1], [3, 1, 1]]),
      mk([[0, 1, 1], [1, 0, 1], [2, 3, 1], [3, 2, 1]]),
      mk([[0, 3, 1], [1, 2, 1], [2, 1, 1], [3, 0, 1]]),
    ],
    [
      mk([[0, 0, 1], [1, 1, -1], [2, 2, 1], [3, 3, -1]]),
      mk([[0, 0, 1], [1, 1, 1], [2, 2, -1], [3, 3, -1]]),
      mk([[0, 0, 1], [1, 1, -1], [2, 2, -1], [3, 3, 1]]),
    ],
    [
      mk([[0, 2, 1], [1, 3, -1], [2, 0, 1], [3, 1, -1]]),
      mk(m21Entries),
      mk([
        [0, 3, -1 * yySign],
        [1, 2, 1 * yySign],
        [2, 1, 1 * yySign],
        [3, 0, -1 * yySign],
      ]),
    ],
  ]
}

export function evaluatePeresMerminTs(opts?: {
  flipCol2Sign?: boolean
  corruptCommutingPair?: boolean
}): {
  maxInvolutionErr: number
  maxCommutatorErr: number
  maxProductErr: number
  col2IsNegId: boolean
  classicalSatisfying: number
  classicalMaxScore: number
} {
  const obs = buildPmObservablesTs(opts)
  const id = mat4Id(1)
  const negId = mat4Id(-1)
  let maxInv = 0
  let maxComm = 0
  let maxProd = 0

  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      maxInv = Math.max(maxInv, mat4DiffFrob(mat4Mul(obs[r]![c]!, obs[r]![c]!), id))
    }
    for (let c1 = 0; c1 < 3; c1 += 1) {
      for (let c2 = c1 + 1; c2 < 3; c2 += 1) {
        maxComm = Math.max(
          maxComm,
          mat4DiffFrob(mat4Mul(obs[r]![c1]!, obs[r]![c2]!), mat4Mul(obs[r]![c2]!, obs[r]![c1]!)),
        )
      }
    }
    const rp = mat4Mul(mat4Mul(obs[r]![0]!, obs[r]![1]!), obs[r]![2]!)
    maxProd = Math.max(maxProd, mat4DiffFrob(rp, id))
  }

  let col2IsNegId = false
  for (let c = 0; c < 3; c += 1) {
    for (let r1 = 0; r1 < 3; r1 += 1) {
      for (let r2 = r1 + 1; r2 < 3; r2 += 1) {
        maxComm = Math.max(
          maxComm,
          mat4DiffFrob(mat4Mul(obs[r1]![c]!, obs[r2]![c]!), mat4Mul(obs[r2]![c]!, obs[r1]![c]!)),
        )
      }
    }
    const cp = mat4Mul(mat4Mul(obs[0]![c]!, obs[1]![c]!), obs[2]![c]!)
    const target = c === 2 ? negId : id
    if (c === 2) {
      col2IsNegId = mat4DiffFrob(cp, negId) < 1e-12
    }
    maxProd = Math.max(maxProd, mat4DiffFrob(cp, target))
  }

  // Exhaustive 2^9 = 512 classical assignment search against the actual target signs
  const col2Sign = col2IsNegId ? -1 : 1
  let classicalSatisfying = 0
  let classicalMaxScore = -99
  for (let mask = 0; mask < 512; mask += 1) {
    const v = (r: number, c: number) => (((mask >> (3 * r + c)) & 1) === 0 ? 1 : -1)
    const r0 = v(0, 0) * v(0, 1) * v(0, 2)
    const r1 = v(1, 0) * v(1, 1) * v(1, 2)
    const r2 = v(2, 0) * v(2, 1) * v(2, 2)
    const c0 = v(0, 0) * v(1, 0) * v(2, 0)
    const c1 = v(0, 1) * v(1, 1) * v(2, 1)
    const c2 = v(0, 2) * v(1, 2) * v(2, 2)
    if (r0 === 1 && r1 === 1 && r2 === 1 && c0 === 1 && c1 === 1 && c2 === col2Sign) {
      classicalSatisfying += 1
    }
    const score = r0 + r1 + r2 + c0 + c1 + col2Sign * c2
    if (score > classicalMaxScore) classicalMaxScore = score
  }

  return {
    maxInvolutionErr: maxInv,
    maxCommutatorErr: maxComm,
    maxProductErr: maxProd,
    col2IsNegId,
    classicalSatisfying,
    classicalMaxScore,
  }
}

// =================================================================================================
// 2. CABELLO 18-RAY D_4 KOCHEN-SPECKER & YU-OH 13-RAY QUTRIT (C^3)
// =================================================================================================

const CABELLO_RAYS_TS: readonly [number, number, number, number][] = [
  [0, 0, 0, 2],
  [0, 0, 2, 0],
  [0, 2, 0, 0],
  [1, 1, 0, 0],
  [1, -1, 0, 0],
  [1, 0, 1, 0],
  [1, 0, -1, 0],
  [1, 0, 0, 1],
  [1, 0, 0, -1],
  [0, 0, 1, 1],
  [0, 1, 0, -1],
  [0, 1, -1, 0],
  [1, -1, 1, -1],
  [1, -1, -1, 1],
  [1, 1, 1, 1],
  [1, 1, -1, 1],
  [1, 1, 1, -1],
  [-1, 1, 1, 1],
]

const CABELLO_TETRADS_TS: readonly [number, number, number, number][] = [
  [0, 1, 3, 4],
  [0, 2, 5, 6],
  [12, 13, 3, 9],
  [12, 14, 6, 10],
  [1, 2, 7, 8],
  [13, 14, 8, 11],
  [15, 16, 4, 9],
  [15, 17, 5, 10],
  [16, 17, 7, 11],
]

export function evaluateCabello18RayTs(opts?: {
  dropLastTetrad?: boolean
  corruptRayCoord?: boolean
}): {
  allNormsIn24: boolean
  orthViolations: number
  allMultTwo: boolean
  validKsColorings: number
  maxTetradsSatisfied: number
} {
  const rays = CABELLO_RAYS_TS.map((r, idx) =>
    opts?.corruptRayCoord && idx === 3 ? ([1, 2, 0, 0] as [number, number, number, number]) : r,
  )
  const tetrads = opts?.dropLastTetrad ? CABELLO_TETRADS_TS.slice(0, 8) : CABELLO_TETRADS_TS
  const dot = (a: readonly number[], b: readonly number[]) =>
    a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]! + a[3]! * b[3]!

  const allNormsIn24 = rays.every((r) => {
    const n2 = dot(r, r)
    return n2 === 2 || n2 === 4
  })

  let orthViolations = 0
  const mult = new Array<number>(18).fill(0)
  for (const tet of tetrads) {
    for (const idx of tet) mult[idx] = mult[idx]! + 1
    for (let i = 0; i < 4; i += 1) {
      for (let j = i + 1; j < 4; j += 1) {
        if (dot(rays[tet[i]!]!, rays[tet[j]!]!) !== 0) orthViolations += 1
      }
    }
  }
  const allMultTwo = mult.every((m) => m === 2)

  let validKsColorings = 0
  let maxTetradsSatisfied = 0
  const total = 1 << 18
  for (let mask = 0; mask < total; mask += 1) {
    let sat = 0
    for (const tet of tetrads) {
      const s =
        ((mask >> tet[0]!) & 1) +
        ((mask >> tet[1]!) & 1) +
        ((mask >> tet[2]!) & 1) +
        ((mask >> tet[3]!) & 1)
      if (s === 1) sat += 1
    }
    if (sat === tetrads.length) validKsColorings += 1
    if (sat > maxTetradsSatisfied) maxTetradsSatisfied = sat
  }

  return {
    allNormsIn24,
    orthViolations,
    allMultTwo,
    validKsColorings,
    maxTetradsSatisfied,
  }
}

const YU_OH_RAYS_TS: readonly [number, number, number][] = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
  [0, 1, 1],
  [0, 1, -1],
  [1, 0, 1],
  [1, 0, -1],
  [1, 1, 0],
  [1, -1, 0],
  [1, 1, 1],
  [-1, 1, 1],
  [1, -1, 1],
  [1, 1, -1],
]

export function evaluateYuOhQutritTs(opts?: { dropBodyDiagonalRays?: boolean }): {
  nRays: number
  nEdges: number
  quantumCyoTraceDiv3: number
  classicalMaxCyo: number
  quantumExceedsClassical: boolean
  triadCompleteClassicalMax: number
} {
  const rays = opts?.dropBodyDiagonalRays ? YU_OH_RAYS_TS.slice(0, 9) : YU_OH_RAYS_TS
  const n = rays.length
  const dot = (a: readonly number[], b: readonly number[]) =>
    a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!

  const edges: [number, number][] = []
  for (let i = 0; i < n; i += 1) {
    for (let j = i + 1; j < n; j += 1) {
      if (dot(rays[i]!, rays[j]!) === 0) edges.push([i, j])
    }
  }

  // Exact trace of C_YO / 3: Tr(A_i) = 1, Tr(A_i A_j) = -1 for orthogonal i ~ j
  const traceCyo = n * 1.0 - 0.5 * edges.length * -1.0
  const quantumCyoTraceDiv3 = traceCyo / 3.0

  // Exhaustive classical search over 2^n assignments
  let maxTwice = -1_000_000
  let triadMax = 0
  const total = 1 << n
  for (let mask = 0; mask < total; mask += 1) {
    let lin = 0
    for (let i = 0; i < n; i += 1) {
      lin += ((mask >> i) & 1) === 0 ? 1 : -1
    }
    let eSum = 0
    let indep = true
    for (const [i, j] of edges) {
      const bi = (mask >> i) & 1
      const bj = (mask >> j) & 1
      eSum += (bi === 0 ? 1 : -1) * (bj === 0 ? 1 : -1)
      if (bi + bj > 1) indep = false
    }
    const twice = 2 * lin - eSum
    if (twice > maxTwice) maxTwice = twice
    if (
      n >= 9 &&
      indep &&
      ((mask >> 0) & 1) + ((mask >> 1) & 1) + ((mask >> 2) & 1) === 1 &&
      ((mask >> 0) & 1) + ((mask >> 3) & 1) + ((mask >> 4) & 1) === 1 &&
      ((mask >> 1) & 1) + ((mask >> 5) & 1) + ((mask >> 6) & 1) === 1 &&
      ((mask >> 2) & 1) + ((mask >> 7) & 1) + ((mask >> 8) & 1) === 1
    ) {
      let pop = 0
      for (let i = 0; i < n; i += 1) pop += (mask >> i) & 1
      if (pop > triadMax) triadMax = pop
    }
  }

  const classicalMaxCyo = maxTwice / 2.0
  return {
    nRays: n,
    nEdges: edges.length,
    quantumCyoTraceDiv3,
    classicalMaxCyo,
    quantumExceedsClassical: quantumCyoTraceDiv3 > classicalMaxCyo + 1e-9,
    triadCompleteClassicalMax: triadMax,
  }
}

// =================================================================================================
// 3. NO-CLONING FIDELITY CEILING & MULTIPARTITE BORN GPT EXCLUSION OF mu_sq
// =================================================================================================

export function evaluateCloningCeilingTs(
  d: number,
  opts?: { orthogonalPairOnly?: boolean; claimExactCloning?: boolean },
): {
  optimalFidelity: number
  reportedFidelity: number
  overlap: number
  noCloningObstruction: number
} {
  const optimalFidelity = (d + 3) / (2 * (d + 1))
  const reportedFidelity = opts?.claimExactCloning ? 1.0 : optimalFidelity
  const overlap = opts?.orthogonalPairOnly ? 0.0 : 0.75
  const noCloningObstruction = Math.abs(overlap - overlap * overlap)
  return {
    optimalFidelity,
    reportedFidelity,
    overlap,
    noCloningObstruction,
  }
}

export function evaluateMultipartiteLqMarginalTs(q: number): {
  bobIdAlice0: number
  bobRotAlice0: number
  absDefect: number
  hadamardZAlice0: number
  hadamardXAlice0: number
  hadamardDefect: number
} {
  const a = Math.sqrt(3) / 2
  const b = 0.5
  const wa = a ** q
  const wb = b ** q
  const bobIdAlice0 = (wa * (wa + wb)) / (wa * (wa + wb) + wb)
  const bobRotAlice0 = wa / (wa + wb * (wa + wb))

  const wHalf = 0.5 ** q
  const wInvS2 = (1 / Math.sqrt(2)) ** q
  const hadamardZAlice0 = (2 * wHalf) / (2 * wHalf + wInvS2)
  const hadamardXAlice0 = wInvS2 / (wInvS2 + 2 * wHalf)

  return {
    bobIdAlice0,
    bobRotAlice0,
    absDefect: Math.abs(bobRotAlice0 - bobIdAlice0),
    hadamardZAlice0,
    hadamardXAlice0,
    hadamardDefect: Math.abs(hadamardXAlice0 - hadamardZAlice0),
  }
}
