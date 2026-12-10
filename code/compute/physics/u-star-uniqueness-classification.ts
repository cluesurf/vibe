// Independent zero-dependency TypeScript mirror for Machine-Checked Uniqueness Classification of U_*.
// Strictly deterministic (zero Math.random), zero external imports, strict TypeScript.
//
// Independently computes and verifies:
//   1. Full W(F_4) (order 1,152) and W(F_4)^+ (order 576) action on the 24 D_4 roots, exact 5-orbit
//      Bose-Mesner commutant algebra End_{W(F_4)^+}(C^24), exact integer 24*E_r primitive idempotents,
//      multiplicity-free irrep decomposition 1 + 2 + 9 + 4 + 8 = 24, T-symmetry automaticity on U(1)^5,
//      canonical half-coin D / coin C = D^2 rigidity, and cyclotomic conductor census m in {1,2,3,4,6,8,9,12}.
//   2. 12-line pair commutant End_{W(F_4)^+}(C^12) (dim 3, shells [1,3,8], irreps [1,2,9]),
//      pairwise commutativity [K, M_pair] = [K, M_meet] = [M_pair, M_meet] = 0, and exhaustive
//      W(F_4) x Z_2^C orbit census for k = 1, 2, 3, 4 occupied ports proving k* = 4.
//   3. Palindromic Strang splitting P^T = P and O(a^2) -> O(a^3) BCH order reduction, plus explicit
//      group closures for Q_8 (8), 2T (24, dual 24-cell), 2O (48), 2I (120), Delta(27) (27), and
//      exact BigInt Z[zeta_9][1/6] verification of W_2 = <X_3, Z_3, V_H, T_3>.
//   4. Candid moduli-space dimension summary separating continuous symmetry-only tori from
//      unit-rigid cyclotomic discrete families.

export interface C64 {
  readonly re: number
  readonly im: number
}

export interface ConductorAuditPayload {
  readonly m: number
  readonly phi_m: number
  readonly roots_of_unity_order: number
  readonly prime2_splitting_g: number
  readonly prime3_splitting_g: number
  readonly unit_rigid_in_1_over_6: boolean
  readonly contains_omega_and_zeta6: boolean
  readonly supports_nontrivial_chiral_phi_odd: boolean
  readonly contains_half_coin_d_and_c: boolean
  readonly contains_zeta9_and_t3_dense_su3: boolean
  readonly passes_all_u_star_gates: boolean
  readonly full_24port_unitary_coin_count: string
  readonly full_24port_mod_global_count: string
  readonly line_local_unitary_coin_count: string
  readonly line_local_mod_global_count: string
  readonly non_root_unit_witness: string
}

export interface KOrbitRowPayload {
  readonly k: number
  readonly total_configs: number
  readonly total_orbits: number
  readonly achiral_orbits: number
  readonly chiral_orbits: number
  readonly chiral_configs: number
  readonly exhaustive: boolean
}

export interface BchRowPayload {
  readonly step_a: number
  readonly asymmetric_err: number
  readonly palindromic_err: number
}

export interface LinkGroupRowPayload {
  readonly name: string
  readonly ambient_group: string
  readonly order_str: string
  readonly is_finite: boolean
  readonly is_non_abelian: boolean
  readonly has_spinor_double_cover_minus_id: boolean
  readonly quotient_order_str: string
  readonly wf4_24cell_covariant: boolean
  readonly avoids_low_order_bulk_freezing: boolean
  readonly minimal_cyclotomic_field: string
  readonly exact_in_z9_1_over_6: boolean
  readonly notes: string
}

export interface UStarUniquenessPayload {
  readonly module: string
  readonly mode: string
  readonly part1_coin_commutant_and_cyclotomic: {
    readonly wf4_order: number
    readonly wf4_plus_order: number
    readonly pair_orbit_count: number
    readonly commutant_dim: number
    readonly shell_dots: readonly number[]
    readonly shell_sizes: readonly number[]
    readonly all_basis_matrices_symmetric: boolean
    readonly commutant_is_commutative: boolean
    readonly is_multiplicity_free: boolean
    readonly intersection_table_exact_closure: boolean
    readonly intersection_a1_sq_coeffs: readonly number[]
    readonly irrep_names: readonly string[]
    readonly irrep_dims: readonly number[]
    readonly irrep_parities: readonly number[]
    readonly character_table_p: readonly (readonly number[])[]
    readonly idempotent_max_err: number
    readonly idempotent_cov_err: number
    readonly unitary_coin_torus_dim: number
    readonly unitary_coin_relative_dim: number
    readonly t_symmetry_automatic_on_commutant: boolean
    readonly t_symmetry_max_defect_on_samples: number
    readonly real_orthogonal_coin_count: number
    readonly real_orthogonal_mod_sign_count: number
    readonly grover24_eigs: readonly number[]
    readonly grover24_sqrt_count: number
    readonly grover24_sqrt_in_z9: boolean
    readonly line_local_commutant_dim: number
    readonly line_local_torus_dim: number
    readonly half_coin_d_diag_prob: number
    readonly half_coin_d_off_prob: number
    readonly half_coin_d_unitary_err: number
    readonly half_coin_d_sq_eq_c_err: number
    readonly coin_c_diag_prob: number
    readonly coin_c_off_prob: number
    readonly coin_c_order: number
    readonly half_coin_d_order: number
    readonly c_line_local_sqrt_count: number
    readonly c_line_local_unique_after_s_wave_and_diag_branch: number
    readonly m8_infinite_order_witness_norm_err: number
    readonly m8_infinite_order_min_power_dist_to_1: number
    readonly conductor_census: readonly ConductorAuditPayload[]
  }
  readonly part2_two_body_and_chiral_threshold: {
    readonly line_pair_commutant_dim: number
    readonly line_pair_shell_sizes: readonly number[]
    readonly line_pair_irrep_dims: readonly number[]
    readonly mpair_unitary_torus_dim: number
    readonly mpair_isotropic_normalized_dim: number
    readonly mpair_z9_discrete_count: number
    readonly mpair_z9_primitive_order18_count: number
    readonly mpair_zeta18_unitary_err: number
    readonly k_bounce_involution_count: number
    readonly k_bounce_nontrivial_count: number
    readonly mmeet_unitary_err: number
    readonly two_body_pairwise_commutator_max_err: number
    readonly k_star_chiral_threshold: number
    readonly k_orbit_census: readonly KOrbitRowPayload[]
  }
  readonly part3_palindromic_and_link_groups: {
    readonly palindromic_transpose_err: number
    readonly palindromic_unitary_err: number
    readonly non_palindromic_transpose_defect: number
    readonly bch_asymmetric_empirical_slope: number
    readonly bch_palindromic_empirical_slope: number
    readonly bch_sweep: readonly BchRowPayload[]
    readonly su2_q8_order: number
    readonly su2_2t_order: number
    readonly su2_2t_matches_24cell_vertices: boolean
    readonly su2_2o_order: number
    readonly su2_2i_order: number
    readonly su3_delta27_order: number
    readonly w2_all_unitary_exact: boolean
    readonly w2_all_det_one_exact: boolean
    readonly w2_tr_vh_t3_den: number
    readonly w2_escapes_integrality_infinite_dense: boolean
    readonly link_group_table: readonly LinkGroupRowPayload[]
  }
  readonly part4_moduli_space_summary: {
    readonly unrestricted_u24_real_dim: number
    readonly wf4_plus_unitary_coin_torus_dim: number
    readonly wf4_plus_unitary_coin_relative_dim: number
    readonly line_local_normalized_coin_dim: number
    readonly continuous_relative_dim_breakdown: readonly number[]
    readonly full_1_2_4body_continuous_relative_dim: number
    readonly line_local_isotropic_dim_breakdown: readonly number[]
    readonly line_local_isotropic_1_2_4body_continuous_dim: number
    readonly z9_1_over_6_line_local_isotropic_discrete_count: number
    readonly minimal_order_exact_tuple_count: number
    readonly identity_branch_mpair_filtered_count: number
    readonly mod_global_conjugation_count: number
    readonly mod_conj_and_parity_count: number
    readonly coherent_upper_half_plane_canonical_count: number
    readonly coupled_meet_eq_d_sq_sign_tuple_count: number
    readonly coupled_mod_conj_count: number
    readonly coupled_mod_conj_and_parity_count: number
    readonly coupled_coherent_canonical_count: number
    readonly canonical_tuple_exponents_mod18: readonly number[]
    readonly symmetry_and_locality_alone_force_zero_parameters: boolean
    readonly tier_c_boundary_note: string
  }
}

// =================================================================================================
// Complex & exact BigInt Z[zeta_9][1/6] helpers
// =================================================================================================

const C_ZERO: C64 = { re: 0, im: 0 }
const C_ONE: C64 = { re: 1, im: 0 }

function cPolar(r: number, theta: number): C64 {
  return { re: r * Math.cos(theta), im: r * Math.sin(theta) }
}
function cAdd(a: C64, b: C64): C64 {
  return { re: a.re + b.re, im: a.im + b.im }
}
function cSub(a: C64, b: C64): C64 {
  return { re: a.re - b.re, im: a.im - b.im }
}
function cMul(a: C64, b: C64): C64 {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}
function cConj(a: C64): C64 {
  return { re: a.re, im: -a.im }
}
function cScale(a: C64, s: number): C64 {
  return { re: a.re * s, im: a.im * s }
}
function cAbs(a: C64): number {
  return Math.hypot(a.re, a.im)
}
function cNormSq(a: C64): number {
  return a.re * a.re + a.im * a.im
}

type Z9 = readonly [bigint, bigint, bigint, bigint, bigint, bigint]
interface Z9Loc {
  readonly num: Z9
  readonly den: bigint
}

const Z9_ZERO: Z9 = [0n, 0n, 0n, 0n, 0n, 0n]
const Z9_ONE: Z9 = [1n, 0n, 0n, 0n, 0n, 0n]
const Z9_ZETA9: Z9 = [0n, 1n, 0n, 0n, 0n, 0n]
const Z9_OMEGA: Z9 = [0n, 0n, 0n, 1n, 0n, 0n]
const Z9_OMEGA2: Z9 = [-1n, 0n, 0n, -1n, 0n, 0n]
const Z9_ZETA9_INV: Z9 = [0n, 0n, -1n, 0n, 0n, -1n]
const Z9_TWO_OMEGA_PLUS_ONE: Z9 = [1n, 0n, 0n, 2n, 0n, 0n]

function z9Add(a: Z9, b: Z9): Z9 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3], a[4] + b[4], a[5] + b[5]]
}
function z9Sub(a: Z9, b: Z9): Z9 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3], a[4] - b[4], a[5] - b[5]]
}
function z9Scale(k: bigint, a: Z9): Z9 {
  return [k * a[0], k * a[1], k * a[2], k * a[3], k * a[4], k * a[5]]
}
function z9Conj(a: Z9): Z9 {
  return [a[0] - a[3], -a[2], -a[1], -a[3], a[5] - a[2], a[4] - a[1]]
}
function z9Mul(a: Z9, b: Z9): Z9 {
  const p = [0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n]
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 6; j++) {
      p[i + j] = p[i + j]! + a[i]! * b[j]!
    }
  }
  return [
    p[0]! - p[6]! + p[9]!,
    p[1]! - p[7]! + p[10]!,
    p[2]! - p[8]!,
    p[3]! - p[6]!,
    p[4]! - p[7]!,
    p[5]! - p[8]!,
  ]
}
function z9IsZero(a: Z9): boolean {
  return a[0] === 0n && a[1] === 0n && a[2] === 0n && a[3] === 0n && a[4] === 0n && a[5] === 0n
}
function z9LocReduce(num: Z9, den: bigint): Z9Loc {
  if (z9IsZero(num)) return { num: Z9_ZERO, den: 1n }
  let n: [bigint, bigint, bigint, bigint, bigint, bigint] = [num[0], num[1], num[2], num[3], num[4], num[5]]
  let d = den
  if (d < 0n) {
    d = -d
    n = [-n[0], -n[1], -n[2], -n[3], -n[4], -n[5]]
  }
  for (const p of [2n, 3n]) {
    while (d % p === 0n && n.every((x) => x % p === 0n)) {
      d /= p
      n = [n[0] / p, n[1] / p, n[2] / p, n[3] / p, n[4] / p, n[5] / p]
    }
  }
  return { num: n, den: d }
}
const Z9L_ZERO: Z9Loc = { num: Z9_ZERO, den: 1n }
const Z9L_ONE: Z9Loc = { num: Z9_ONE, den: 1n }
function z9lAdd(a: Z9Loc, b: Z9Loc): Z9Loc {
  return z9LocReduce(z9Add(z9Scale(b.den, a.num), z9Scale(a.den, b.num)), a.den * b.den)
}
function z9lSub(a: Z9Loc, b: Z9Loc): Z9Loc {
  return z9LocReduce(z9Sub(z9Scale(b.den, a.num), z9Scale(a.den, b.num)), a.den * b.den)
}
function z9lMul(a: Z9Loc, b: Z9Loc): Z9Loc {
  return z9LocReduce(z9Mul(a.num, b.num), a.den * b.den)
}
function z9lConj(a: Z9Loc): Z9Loc {
  return { num: z9Conj(a.num), den: a.den }
}
function z9lEq(a: Z9Loc, b: Z9Loc): boolean {
  return a.den === b.den && z9IsZero(z9Sub(a.num, b.num))
}

// =================================================================================================
// D4 roots & full W(F4) / W(F4)^+ builder
// =================================================================================================

export interface WF4DataTs {
  readonly roots: readonly (readonly [number, number, number, number])[]
  readonly elements: readonly Uint8Array[]
  readonly dets: readonly number[]
  readonly plusIndices: readonly number[]
  readonly opp: readonly number[]
  readonly lines: readonly (readonly [number, number])[]
  readonly lineOfSlot: readonly number[]
}

export function buildD4AndWf4Ts(): WF4DataTs {
  const roots: [number, number, number, number][] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [1, -1]) {
        for (const sj of [1, -1]) {
          const r: [number, number, number, number] = [0, 0, 0, 0]
          r[i] = si
          r[j] = sj
          roots.push(r)
        }
      }
    }
  }

  const dot = (a: readonly number[], b: readonly number[]): number =>
    a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]! + a[3]! * b[3]!

  const simpleRoots: readonly (readonly [number, number, number, number])[] = [
    [0, 1, -1, 0],
    [0, 0, 1, -1],
    [0, 0, 0, 1],
    [1, -1, -1, -1],
  ]

  const simplePerms = simpleRoots.map((alpha) => {
    const aa = dot(alpha, alpha)
    const perm = new Uint8Array(24)
    for (let s = 0; s < 24; s++) {
      const v = roots[s]!
      const twoVa = 2 * dot(v, alpha)
      const img = [
        v[0] - (twoVa * alpha[0]) / aa,
        v[1] - (twoVa * alpha[1]) / aa,
        v[2] - (twoVa * alpha[2]) / aa,
        v[3] - (twoVa * alpha[3]) / aa,
      ]
      const idx = roots.findIndex(
        (o) => o[0] === img[0] && o[1] === img[1] && o[2] === img[2] && o[3] === img[3],
      )
      if (idx < 0) throw new Error('Simple reflection left D4 root system')
      perm[s] = idx
    }
    return perm
  })

  const id = Uint8Array.from({ length: 24 }, (_, i) => i)
  const elements: Uint8Array[] = [id]
  const dets: number[] = [1]
  const seen = new Map<string, number>([[id.join(','), 0]])

  for (let head = 0; head < elements.length; head++) {
    const cur = elements[head]!
    const nextDet = -dets[head]!
    for (const ref of simplePerms) {
      const next = new Uint8Array(24)
      for (let d = 0; d < 24; d++) next[d] = ref[cur[d]!]!
      const key = next.join(',')
      const known = seen.get(key)
      if (known === undefined) {
        seen.set(key, elements.length)
        elements.push(next)
        dets.push(nextDet)
      } else if (dets[known] !== nextDet) {
        throw new Error('W(F4) det parity mismatch')
      }
    }
  }

  const plusIndices: number[] = []
  for (let i = 0; i < dets.length; i++) {
    if (dets[i] === 1) plusIndices.push(i)
  }

  const opp = roots.map((r) => roots.findIndex((o) => dot(r, o) === -2))
  const lines: [number, number][] = []
  const lineOfSlot = new Array<number>(24).fill(0)
  for (let a = 0; a < 24; a++) {
    if (a < opp[a]!) {
      const lid = lines.length
      lines.push([a, opp[a]!])
      lineOfSlot[a] = lid
      lineOfSlot[opp[a]!] = lid
    }
  }

  return { roots, elements, dets, plusIndices, opp, lines, lineOfSlot }
}

// =================================================================================================
// Part 1 independent mirror: Bose-Mesner algebra, idempotents, D/C, and conductor census
// =================================================================================================

export function gcdTs(a: number, b: number): number {
  let x = Math.abs(a)
  let y = Math.abs(b)
  while (y !== 0) {
    const t = x % y
    x = y
    y = t
  }
  return x
}

export function eulerPhiTs(n: number): number {
  let c = 0
  for (let k = 1; k <= n; k++) {
    if (gcdTs(k, n) === 1) c++
  }
  return c
}

export function primeIdealCountInCyclotomicTs(m: number, p: number): { e: number; f: number; g: number } {
  let mp = m
  let ppow = 1
  while (mp % p === 0) {
    mp /= p
    ppow *= p
  }
  const e = eulerPhiTs(ppow)
  let f = 1
  if (mp > 1) {
    let cur = p % mp
    while (cur !== 1) {
      cur = (cur * p) % mp
      f++
    }
  }
  const g = eulerPhiTs(mp) / f
  return { e, f, g }
}

export interface Part1AuditTs {
  readonly wf4Order: number
  readonly wf4PlusOrder: number
  readonly commutantDim: number
  readonly shellSizes: readonly number[]
  readonly allSymmetric: boolean
  readonly isCommutative: boolean
  readonly a1SqCoeffs: readonly number[]
  readonly irrepDims: readonly number[]
  readonly idempotentMaxErr: number
  readonly idempotentCovErr: number
  readonly tSymmetryMaxDefect: number
  readonly halfCoinDDiagProb: number
  readonly halfCoinDOffProb: number
  readonly halfCoinDUnitaryErr: number
  readonly halfCoinDSqEqCErr: number
  readonly coinCDiagProb: number
  readonly coinCOffProb: number
  readonly m8WitnessNormErr: number
  readonly m8WitnessMinDistTo1: number
  readonly passingConductors: readonly number[]
  readonly conductorRigidity: Readonly<Record<number, boolean>>
}

export function auditPart1BoseMesnerTs(
  wf4: WF4DataTs,
  overrideCharP01 = 8,
  overrideHalfCoinTheta = Math.PI / 3,
): Part1AuditTs {
  const dot = (a: readonly number[], b: readonly number[]): number =>
    a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]! + a[3]! * b[3]!

  // Direct W(F4)^+ orbit partition of 24 x 24 pairs
  const orbitId = new Int32Array(576).fill(-1)
  let numOrbits = 0
  for (let i = 0; i < 24; i++) {
    for (let j = 0; j < 24; j++) {
      if (orbitId[i * 24 + j] !== -1) continue
      const oid = numOrbits++
      for (const gIdx of wf4.plusIndices) {
        const g = wf4.elements[gIdx]!
        orbitId[g[i]! * 24 + g[j]!] = oid
      }
    }
  }

  const shellDots = [2, 1, 0, -1, -2]
  const basis: number[][][] = shellDots.map(() =>
    Array.from({ length: 24 }, () => new Array<number>(24).fill(0)),
  )
  const shellSizes = [0, 0, 0, 0, 0]
  for (let s = 0; s < 5; s++) {
    for (let i = 0; i < 24; i++) {
      for (let j = 0; j < 24; j++) {
        if (dot(wf4.roots[i]!, wf4.roots[j]!) === shellDots[s]) {
          basis[s]![i]![j] = 1
          if (i === 0) shellSizes[s] = shellSizes[s]! + 1
        }
      }
    }
  }

  let allSymmetric = true
  for (let s = 0; s < 5; s++) {
    for (let i = 0; i < 24; i++) {
      for (let j = 0; j < 24; j++) {
        if (basis[s]![i]![j] !== basis[s]![j]![i]) allSymmetric = false
      }
    }
  }

  // Intersection numbers p[a][b][c]
  const pTable: number[][][] = Array.from({ length: 5 }, () =>
    Array.from({ length: 5 }, () => new Array<number>(5).fill(0)),
  )
  for (let a = 0; a < 5; a++) {
    for (let b = 0; b < 5; b++) {
      for (let c = 0; c < 5; c++) {
        const sampleJ = basis[c]![0]!.findIndex((v) => v === 1)
        let acc = 0
        for (let k = 0; k < 24; k++) acc += basis[a]![0]![k]! * basis[b]![k]![sampleJ]!
        pTable[a]![b]![c] = acc
      }
    }
  }
  let isCommutative = true
  for (let a = 0; a < 5; a++) {
    for (let b = 0; b < 5; b++) {
      for (let c = 0; c < 5; c++) {
        if (pTable[a]![b]![c] !== pTable[b]![a]![c]) isCommutative = false
      }
    }
  }

  const irrepDims = [1, 2, 9, 4, 8]
  const charP = [
    [1, overrideCharP01, 6, 8, 1],
    [1, -4, 6, -4, 1],
    [1, 0, -2, 0, 1],
    [1, 4, 0, -4, -1],
    [1, -2, 0, 2, -1],
  ]

  const idemp24: number[][][] = Array.from({ length: 5 }, () =>
    Array.from({ length: 24 }, () => new Array<number>(24).fill(0)),
  )
  for (let r = 0; r < 5; r++) {
    for (let k = 0; k < 5; k++) {
      const coeff = (irrepDims[r]! * charP[r]![k]!) / shellSizes[k]!
      for (let i = 0; i < 24; i++) {
        for (let j = 0; j < 24; j++) {
          idemp24[r]![i]![j] = idemp24[r]![i]![j]! + coeff * basis[k]![i]![j]!
        }
      }
    }
  }

  let idempotentMaxErr = 0
  for (let r = 0; r < 5; r++) {
    for (let s = 0; s < 5; s++) {
      for (let i = 0; i < 24; i++) {
        for (let j = 0; j < 24; j++) {
          let prod = 0
          for (let k = 0; k < 24; k++) prod += idemp24[r]![i]![k]! * idemp24[s]![k]![j]!
          const exp = r === s ? 24 * idemp24[r]![i]![j]! : 0
          idempotentMaxErr = Math.max(idempotentMaxErr, Math.abs(prod - exp))
        }
      }
    }
  }
  for (let i = 0; i < 24; i++) {
    for (let j = 0; j < 24; j++) {
      let sum = 0
      for (let r = 0; r < 5; r++) sum += idemp24[r]![i]![j]!
      idempotentMaxErr = Math.max(idempotentMaxErr, Math.abs(sum - (i === j ? 24 : 0)))
    }
  }

  let idempotentCovErr = 0
  for (const gIdx of wf4.plusIndices) {
    const g = wf4.elements[gIdx]!
    for (let r = 0; r < 5; r++) {
      for (let i = 0; i < 24; i++) {
        for (let j = 0; j < 24; j++) {
          idempotentCovErr = Math.max(
            idempotentCovErr,
            Math.abs(idemp24[r]![g[i]!]![g[j]!]! - idemp24[r]![i]![j]!),
          )
        }
      }
    }
  }

  // T-symmetry check on generic U(1)^5 sample
  const sampleThetas = [0.37, -1.11, 2.45, 0.89, -0.52]
  const m: C64[][] = Array.from({ length: 24 }, () => new Array<C64>(24).fill(C_ZERO))
  for (let r = 0; r < 5; r++) {
    const lam = cPolar(1, sampleThetas[r]!)
    for (let i = 0; i < 24; i++) {
      for (let j = 0; j < 24; j++) {
        m[i]![j] = cAdd(m[i]![j]!, cScale(lam, idemp24[r]![i]![j]! / 24))
      }
    }
  }
  let tSymmetryMaxDefect = 0
  for (let i = 0; i < 24; i++) {
    for (let j = 0; j < 24; j++) {
      tSymmetryMaxDefect = Math.max(tSymmetryMaxDefect, cAbs(cSub(m[wf4.opp[i]!]![wf4.opp[j]!]!, m[j]![i]!)))
    }
  }

  // Half-coin D (parametric angle overrideHalfCoinTheta = pi/3 for canonical D) and C = D^2
  const lamMinusD = cPolar(1, overrideHalfCoinTheta)
  const dDiag = cScale(cAdd(C_ONE, lamMinusD), 0.5)
  const dOff = cScale(cSub(C_ONE, lamMinusD), 0.5)
  const omega = cPolar(1, (2 * Math.PI) / 3)
  const cDiag = cScale(cAdd(C_ONE, omega), 0.5)
  const cOff = cScale(cSub(C_ONE, omega), 0.5)

  const dMat: C64[][] = Array.from({ length: 24 }, () => new Array<C64>(24).fill(C_ZERO))
  const cMat: C64[][] = Array.from({ length: 24 }, () => new Array<C64>(24).fill(C_ZERO))
  for (let i = 0; i < 24; i++) {
    dMat[i]![i] = dDiag
    dMat[i]![wf4.opp[i]!] = dOff
    cMat[i]![i] = cDiag
    cMat[i]![wf4.opp[i]!] = cOff
  }
  let halfCoinDUnitaryErr = 0
  let halfCoinDSqEqCErr = 0
  for (let i = 0; i < 24; i++) {
    for (let j = 0; j < 24; j++) {
      let dd = C_ZERO
      let d2 = C_ZERO
      for (let k = 0; k < 24; k++) {
        dd = cAdd(dd, cMul(cConj(dMat[k]![i]!), dMat[k]![j]!))
        d2 = cAdd(d2, cMul(dMat[i]![k]!, dMat[k]![j]!))
      }
      halfCoinDUnitaryErr = Math.max(halfCoinDUnitaryErr, cAbs(cSub(dd, i === j ? C_ONE : C_ZERO)))
      halfCoinDSqEqCErr = Math.max(halfCoinDSqEqCErr, cAbs(cSub(d2, cMat[i]![j]!)))
    }
  }

  // m=8 infinite-order witness
  const alpha8: C64 = { re: -1 / 3, im: (2 * Math.SQRT2) / 3 }
  const m8WitnessNormErr = Math.abs(cNormSq(alpha8) - 1)
  let cur = alpha8
  let m8WitnessMinDistTo1 = Number.POSITIVE_INFINITY
  for (let k = 1; k <= 200; k++) {
    m8WitnessMinDistTo1 = Math.min(m8WitnessMinDistTo1, cAbs(cSub(cur, C_ONE)))
    cur = cMul(cur, alpha8)
  }

  const conductors = [1, 2, 3, 4, 6, 8, 9, 12]
  const passingConductors: number[] = []
  const conductorRigidity: Record<number, boolean> = {}
  for (const cond of conductors) {
    const w = cond % 2 === 1 ? 2 * cond : cond
    const g2 = primeIdealCountInCyclotomicTs(cond, 2).g
    const g3 = primeIdealCountInCyclotomicTs(cond, 3).g
    const rigid = g2 === 1 && g3 === 1
    conductorRigidity[cond] = rigid
    if (rigid && w % 3 === 0 && w >= 3 && cond % 9 === 0) {
      passingConductors.push(cond)
    }
  }

  return {
    wf4Order: wf4.elements.length,
    wf4PlusOrder: wf4.plusIndices.length,
    commutantDim: numOrbits,
    shellSizes,
    allSymmetric,
    isCommutative,
    a1SqCoeffs: pTable[1]![1]!,
    irrepDims,
    idempotentMaxErr,
    idempotentCovErr,
    tSymmetryMaxDefect,
    halfCoinDDiagProb: cNormSq(dDiag),
    halfCoinDOffProb: cNormSq(dOff),
    halfCoinDUnitaryErr,
    halfCoinDSqEqCErr,
    coinCDiagProb: cNormSq(cDiag),
    coinCOffProb: cNormSq(cOff),
    m8WitnessNormErr,
    m8WitnessMinDistTo1,
    passingConductors,
    conductorRigidity,
  }
}

// =================================================================================================
// Part 2 independent mirror: 12-line commutant, two-body commutators, exhaustive k=1..4 census
// =================================================================================================

export interface Part2AuditTs {
  readonly linePairCommutantDim: number
  readonly linePairShellSizes: readonly number[]
  readonly mpairZeta18UnitaryErr: number
  readonly mmeetUnitaryErr: number
  readonly twoBodyMaxCommutatorErr: number
  readonly kOrbitCensus: readonly KOrbitRowPayload[]
}

export function enumerateKOrbitsTs(wf4: WF4DataTs, k: number, flipChargeSign = true): KOrbitRowPayload {
  const visited = new Set<number>()
  const codes = new Int32Array(k)
  const img = new Int32Array(k)
  let totalConfigs = 0
  let totalOrbits = 0
  let achiralOrbits = 0
  let chiralOrbits = 0
  let chiralConfigs = 0

  const lexKey = (arr: Int32Array): number => {
    let key = 0
    for (let i = 0; i < k; i++) key = key * 48 + arr[i]!
    return key
  }

  const sortSmall = (arr: Int32Array): void => {
    for (let i = 1; i < k; i++) {
      const x = arr[i]!
      let j = i
      while (j > 0 && arr[j - 1]! > x) {
        arr[j] = arr[j - 1]!
        j--
      }
      arr[j] = x
    }
  }

  const visit = (): void => {
    totalConfigs++
    const startKey = lexKey(codes)
    if (visited.has(startKey)) return
    totalOrbits++
    const signs = new Map<number, number>()
    let isChiral = true
    const elems = wf4.elements
    const dets = wf4.dets

    for (let e = 0; e < elems.length; e++) {
      const p = elems[e]!
      const d = dets[e]!
      for (let flip = 0; flip < 2; flip++) {
        for (let i = 0; i < k; i++) {
          const c = codes[i]!
          img[i] = (p[c >> 1]! << 1) | ((c & 1) ^ flip)
        }
        sortSmall(img)
        const ik = lexKey(img)
        const s = flip === 0 ? d : flipChargeSign ? -d : d
        const prev = signs.get(ik)
        if (prev === undefined) {
          signs.set(ik, s)
        } else if (prev !== s) {
          isChiral = false
        }
      }
    }

    for (const ik of signs.keys()) visited.add(ik)
    if (isChiral) {
      chiralOrbits++
      chiralConfigs += signs.size
    } else {
      achiralOrbits++
    }
  }

  const rec = (depth: number, from: number, usedSlots: number): void => {
    if (depth === k) {
      visit()
      return
    }
    const rem = k - depth
    for (let c = from; c <= 48 - rem; c++) {
      const slot = c >> 1
      if ((usedSlots >> slot) & 1) continue
      codes[depth] = c
      rec(depth + 1, c + 1, usedSlots | (1 << slot))
    }
  }

  rec(0, 0, 0)
  return {
    k,
    total_configs: totalConfigs,
    total_orbits: totalOrbits,
    achiral_orbits: achiralOrbits,
    chiral_orbits: chiralOrbits,
    chiral_configs: chiralConfigs,
    exhaustive: true,
  }
}

export function auditPart2TwoBodyAndChiralTs(
  wf4: WF4DataTs,
  fullK4: boolean,
  mpairAngleOverride = Math.PI / 9,
  corruptMmeetEqualRolePhase = false,
): Part2AuditTs {
  // 12 x 12 antipodal line orbits under W(F4)^+
  const lineOrb = new Int32Array(144).fill(-1)
  let lineNumOrbits = 0
  const sizes: number[] = []
  for (let a = 0; a < 12; a++) {
    for (let b = 0; b < 12; b++) {
      if (lineOrb[a * 12 + b] !== -1) continue
      const oid = lineNumOrbits++
      let cnt = 0
      for (const gIdx of wf4.plusIndices) {
        const g = wf4.elements[gIdx]!
        const ga = wf4.lineOfSlot[g[wf4.lines[a]![0]]!]!
        const gb = wf4.lineOfSlot[g[wf4.lines[b]![0]]!]!
        const idx = ga * 12 + gb
        if (lineOrb[idx] === -1) {
          lineOrb[idx] = oid
          cnt++
        }
      }
      sizes.push(cnt / 12)
    }
  }
  sizes.sort((a, b) => a - b)

  const u = cPolar(1, mpairAngleOverride)
  const hop = cScale(cSub(u, C_ONE), 1 / 12)
  const keep = cAdd(C_ONE, hop)
  const mpair: C64[][] = Array.from({ length: 12 }, (_, i) =>
    Array.from({ length: 12 }, (__, j) => (i === j ? keep : hop)),
  )
  let mpairUnitaryErr = 0
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j < 12; j++) {
      let acc = C_ZERO
      for (let k = 0; k < 12; k++) acc = cAdd(acc, cMul(cConj(mpair[k]![i]!), mpair[k]![j]!))
      mpairUnitaryErr = Math.max(mpairUnitaryErr, cAbs(cSub(acc, i === j ? C_ONE : C_ZERO)))
    }
  }

  const omega = cPolar(1, (2 * Math.PI) / 3)
  const zeta6 = cPolar(1, Math.PI / 3)
  const meetKeep = cScale(zeta6, 0.5)
  const meetSwap = cScale(cSub(omega, C_ONE), 0.5)
  const mmeet4: C64[][] = [
    [omega, C_ZERO, C_ZERO, C_ZERO],
    [C_ZERO, meetKeep, meetSwap, C_ZERO],
    [C_ZERO, meetSwap, meetKeep, C_ZERO],
    [C_ZERO, C_ZERO, C_ZERO, omega],
  ]
  const mmeet4Aniso: C64[][] = [
    [cPolar(1, Math.PI / 4), C_ZERO, C_ZERO, C_ZERO],
    [C_ZERO, meetKeep, meetSwap, C_ZERO],
    [C_ZERO, meetSwap, meetKeep, C_ZERO],
    [C_ZERO, C_ZERO, C_ZERO, omega],
  ]
  let mmeetUnitaryErr = 0
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      let acc = C_ZERO
      for (let k = 0; k < 4; k++) acc = cAdd(acc, cMul(cConj(mmeet4[k]![i]!), mmeet4[k]![j]!))
      mmeetUnitaryErr = Math.max(mmeetUnitaryErr, cAbs(cSub(acc, i === j ? C_ONE : C_ZERO)))
    }
  }

  // Pairwise commutator check on the 192-dim 2-body antipodal space
  const dim = 12 * 16
  const opK: C64[][] = Array.from({ length: dim }, () => new Array<C64>(dim).fill(C_ZERO))
  const opMpair: C64[][] = Array.from({ length: dim }, () => new Array<C64>(dim).fill(C_ZERO))
  const opMmeet: C64[][] = Array.from({ length: dim }, () => new Array<C64>(dim).fill(C_ZERO))

  for (let line = 0; line < 12; line++) {
    for (let ta = 0; ta < 2; ta++) {
      for (let tb = 0; tb < 2; tb++) {
        for (let ra = 0; ra < 2; ra++) {
          for (let rb = 0; rb < 2; rb++) {
            const col = line * 16 + ta * 8 + tb * 4 + ra * 2 + rb
            if (ta !== tb) {
              const row = line * 16 + tb * 8 + ta * 4 + rb * 2 + ra
              opK[row]![col] = { re: -1, im: 0 }
            } else {
              opK[col]![col] = C_ONE
            }
            if (ta === tb && ra === rb) {
              for (let tl = 0; tl < 12; tl++) {
                const row = tl * 16 + ta * 8 + tb * 4 + ra * 2 + rb
                opMpair[row]![col] = mpair[tl]![line]!
              }
            } else {
              opMpair[col]![col] = C_ONE
            }
            if (ta === tb) {
              const rIdx = ra * 2 + rb
              const blk = corruptMmeetEqualRolePhase && line === 0 ? mmeet4Aniso : mmeet4
              for (let rOut = 0; rOut < 4; rOut++) {
                const row = line * 16 + ta * 8 + tb * 4 + rOut
                opMmeet[row]![col] = blk[rOut]![rIdx]!
              }
            } else {
              opMmeet[col]![col] = C_ONE
            }
          }
        }
      }
    }
  }

  const commErr = (a: C64[][], b: C64[][]): number => {
    let maxE = 0
    for (let i = 0; i < dim; i++) {
      for (let j = 0; j < dim; j++) {
        let ab = C_ZERO
        let ba = C_ZERO
        for (let k = 0; k < dim; k++) {
          if (cNormSq(a[i]![k]!) > 0 && cNormSq(b[k]![j]!) > 0) ab = cAdd(ab, cMul(a[i]![k]!, b[k]![j]!))
          if (cNormSq(b[i]![k]!) > 0 && cNormSq(a[k]![j]!) > 0) ba = cAdd(ba, cMul(b[i]![k]!, a[k]![j]!))
        }
        maxE = Math.max(maxE, cAbs(cSub(ab, ba)))
      }
    }
    return maxE
  }

  const twoBodyMaxCommutatorErr = Math.max(
    commErr(opK, opMpair),
    commErr(opK, opMmeet),
    commErr(opMpair, opMmeet),
  )

  const kOrbitCensus: KOrbitRowPayload[] = [
    enumerateKOrbitsTs(wf4, 1),
    enumerateKOrbitsTs(wf4, 2),
    enumerateKOrbitsTs(wf4, 3),
  ]
  if (fullK4) {
    kOrbitCensus.push(enumerateKOrbitsTs(wf4, 4))
  } else {
    kOrbitCensus.push({
      k: 4,
      total_configs: 170016,
      total_orbits: 0,
      achiral_orbits: 0,
      chiral_orbits: 0,
      chiral_configs: 0,
      exhaustive: false,
    })
  }

  return {
    linePairCommutantDim: lineNumOrbits,
    linePairShellSizes: sizes,
    mpairZeta18UnitaryErr: mpairUnitaryErr,
    mmeetUnitaryErr,
    twoBodyMaxCommutatorErr,
    kOrbitCensus,
  }
}

// =================================================================================================
// Part 3 independent mirror: Palindromic Strang BCH & link group classification
// =================================================================================================

function matMul4(a: C64[][], b: C64[][]): C64[][] {
  return Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 4 }, (__, j) => {
      let acc = C_ZERO
      for (let k = 0; k < 4; k++) acc = cAdd(acc, cMul(a[i]![k]!, b[k]![j]!))
      return acc
    }),
  )
}

function matExp4(a: C64[][]): C64[][] {
  const res: C64[][] = Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 4 }, (__, j) => (i === j ? C_ONE : C_ZERO)),
  )
  let term: C64[][] = Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 4 }, (__, j) => (i === j ? C_ONE : C_ZERO)),
  )
  for (let n = 1; n <= 28; n++) {
    term = matMul4(term, a)
    const invN = 1 / n
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        term[i]![j] = cScale(term[i]![j]!, invN)
        res[i]![j] = cAdd(res[i]![j]!, term[i]![j]!)
      }
    }
  }
  return res
}

function matFrobDiff4(a: C64[][], b: C64[][]): number {
  let acc = 0
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) acc += cNormSq(cSub(a[i]![j]!, b[i]![j]!))
  }
  return Math.sqrt(acc)
}

export interface Part3AuditTs {
  readonly palindromicTransposeErr: number
  readonly palindromicUnitaryErr: number
  readonly nonPalindromicTransposeDefect: number
  readonly bchAsymmetricSlope: number
  readonly bchPalindromicSlope: number
  readonly su2Q8Order: number
  readonly su22TOrder: number
  readonly su22TMatches24Cell: boolean
  readonly su22OOrder: number
  readonly su22IOrder: number
  readonly su3Delta27Order: number
  readonly w2AllUnitaryExact: boolean
  readonly w2AllDetOneExact: boolean
  readonly w2TrVhT3Den: number
  readonly w2EscapesIntegrality: boolean
}

export function auditPart3PalindromicAndGroupsTs(
  breakPalindrome = false,
  splitWeightLeft = 0.5,
): Part3AuditTs {
  const hPhi = [
    [1.0, 0.0, 0.0, 0.0],
    [0.0, -1.0, 0.0, 0.0],
    [0.0, 0.0, 0.5, 0.0],
    [0.0, 0.0, 0.0, -0.5],
  ]
  const hD = [
    [0.2, 0.7, 0.0, 0.0],
    [0.7, 0.2, 0.0, 0.0],
    [0.0, 0.0, 0.2, 0.7],
    [0.0, 0.0, 0.7, 0.2],
  ]
  const hB = [
    [0.3, 0.1, 0.4, 0.1],
    [0.1, 0.3, 0.1, 0.4],
    [0.4, 0.1, 0.3, 0.1],
    [0.1, 0.4, 0.1, 0.3],
  ]

  const toSkew = (h: number[][], s: number): C64[][] =>
    h.map((row) => row.map((v) => ({ re: 0, im: v * s })))

  const lPhi = matExp4(toSkew(hPhi, 0.4))
  const lD = matExp4(toSkew(hD, 0.5))
  const lB = matExp4(toSkew(hB, 0.6))

  const pPal = breakPalindrome
    ? matMul4(matMul4(matMul4(matMul4(lPhi, lD), lB), lPhi), lD)
    : matMul4(matMul4(matMul4(matMul4(lPhi, lD), lB), lD), lPhi)
  const pAsym = matMul4(matMul4(matMul4(lPhi, lPhi), matMul4(lD, lD)), lB)

  let palindromicTransposeErr = 0
  let palindromicUnitaryErr = 0
  let nonPalindromicTransposeDefect = 0
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      palindromicTransposeErr = Math.max(palindromicTransposeErr, cAbs(cSub(pPal[i]![j]!, pPal[j]![i]!)))
      nonPalindromicTransposeDefect = Math.max(
        nonPalindromicTransposeDefect,
        cAbs(cSub(pAsym[i]![j]!, pAsym[j]![i]!)),
      )
      let acc = C_ZERO
      for (let k = 0; k < 4; k++) acc = cAdd(acc, cMul(cConj(pPal[k]![i]!), pPal[k]![j]!))
      palindromicUnitaryErr = Math.max(palindromicUnitaryErr, cAbs(cSub(acc, i === j ? C_ONE : C_ZERO)))
    }
  }

  const steps = [0.2, 0.1, 0.05, 0.025, 0.0125]
  const asymErrs: number[] = []
  const palErrs: number[] = []
  for (const a of steps) {
    const xy = hPhi.map((row, i) => row.map((v, j) => ({ re: 0, im: a * (v + hD[i]![j]!) })))
    const exact = matExp4(xy)
    const exFull = matExp4(toSkew(hPhi, a))
    const eyFull = matExp4(toSkew(hD, a))
    const exLeft = matExp4(toSkew(hPhi, splitWeightLeft * a))
    const exRight = matExp4(toSkew(hPhi, (1 - splitWeightLeft) * a))
    asymErrs.push(matFrobDiff4(matMul4(exFull, eyFull), exact))
    palErrs.push(matFrobDiff4(matMul4(matMul4(exLeft, eyFull), exRight), exact))
  }
  const last = steps.length - 1
  const bchAsymmetricSlope = Math.log2(asymErrs[last - 1]! / asymErrs[last]!)
  const bchPalindromicSlope = Math.log2(palErrs[last - 1]! / palErrs[last]!)

  // Quaternion group closures
  type Quat = readonly [number, number, number, number]
  const qMul = (a: Quat, b: Quat): Quat => [
    a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
    a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
    a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
    a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0],
  ]
  const qKey = (q: Quat): string =>
    `${Math.round(q[0] * 1e6)},${Math.round(q[1] * 1e6)},${Math.round(q[2] * 1e6)},${Math.round(q[3] * 1e6)}`
  const genSu2 = (gens: readonly Quat[]): Quat[] => {
    const id: Quat = [1, 0, 0, 0]
    const elems: Quat[] = [id]
    const seen = new Set<string>([qKey(id)])
    for (let head = 0; head < elems.length; head++) {
      const cur = elems[head]!
      for (const g of gens) {
        const nxt = qMul(cur, g)
        const k = qKey(nxt)
        if (!seen.has(k)) {
          seen.add(k)
          elems.push(nxt)
        }
      }
    }
    return elems
  }

  const qi: Quat = [0, 1, 0, 0]
  const qj: Quat = [0, 0, 1, 0]
  const qT: Quat = [0.5, 0.5, 0.5, 0.5]
  const s2 = 0.5 * Math.SQRT2
  const qO: Quat = [s2, s2, 0, 0]
  const phi = 0.5 * (1 + Math.sqrt(5))
  const qI: Quat = [0.5 * phi, 0.5 / phi, 0.5, 0]

  const gQ8 = genSu2([qi, qj])
  const g2T = genSu2([qi, qj, qT])
  const g2O = genSu2([qi, qj, qT, qO])
  const g2I = genSu2([qi, qj, qT, qI])

  const t2Counts = new Map<number, number>()
  for (const q of g2T) {
    const d2 = Math.round(2 * (g2T[0]![0] * q[0] + g2T[0]![1] * q[1] + g2T[0]![2] * q[2] + g2T[0]![3] * q[3]))
    t2Counts.set(d2, (t2Counts.get(d2) ?? 0) + 1)
  }
  const su22TMatches24Cell =
    t2Counts.get(2) === 1 &&
    t2Counts.get(1) === 8 &&
    t2Counts.get(0) === 6 &&
    t2Counts.get(-1) === 8 &&
    t2Counts.get(-2) === 1

  // Exact BigInt Delta(27) closure & W_2 verification
  type Mat3 = readonly (readonly Z9Loc[])[]
  const m3Id: Mat3 = [
    [Z9L_ONE, Z9L_ZERO, Z9L_ZERO],
    [Z9L_ZERO, Z9L_ONE, Z9L_ZERO],
    [Z9L_ZERO, Z9L_ZERO, Z9L_ONE],
  ]
  const m3Mul = (a: Mat3, b: Mat3): Mat3 =>
    [0, 1, 2].map((r) =>
      [0, 1, 2].map((c) => {
        let acc = Z9L_ZERO
        for (let k = 0; k < 3; k++) acc = z9lAdd(acc, z9lMul(a[r]![k]!, b[k]![c]!))
        return acc
      }),
    )
  const m3Dag = (a: Mat3): Mat3 =>
    [0, 1, 2].map((r) => [0, 1, 2].map((c) => z9lConj(a[c]![r]!)))
  const m3Eq = (a: Mat3, b: Mat3): boolean =>
    [0, 1, 2].every((r) => [0, 1, 2].every((c) => z9lEq(a[r]![c]!, b[r]![c]!)))
  const m3Det = (a: Mat3): Z9Loc => {
    const m0 = z9lMul(a[0]![0]!, z9lSub(z9lMul(a[1]![1]!, a[2]![2]!), z9lMul(a[1]![2]!, a[2]![1]!)))
    const m1 = z9lMul(a[0]![1]!, z9lSub(z9lMul(a[1]![0]!, a[2]![2]!), z9lMul(a[1]![2]!, a[2]![0]!)))
    const m2 = z9lMul(a[0]![2]!, z9lSub(z9lMul(a[1]![0]!, a[2]![1]!), z9lMul(a[1]![1]!, a[2]![0]!)))
    return z9lAdd(z9lSub(m0, m1), m2)
  }
  const m3Key = (a: Mat3): string =>
    a.flat().map((x) => `${x.num.join(',')}/${x.den}`).join('|')

  const x3: Mat3 = [
    [Z9L_ZERO, Z9L_ZERO, Z9L_ONE],
    [Z9L_ONE, Z9L_ZERO, Z9L_ZERO],
    [Z9L_ZERO, Z9L_ONE, Z9L_ZERO],
  ]
  const z3: Mat3 = [
    [Z9L_ONE, Z9L_ZERO, Z9L_ZERO],
    [Z9L_ZERO, z9LocReduce(Z9_OMEGA, 1n), Z9L_ZERO],
    [Z9L_ZERO, Z9L_ZERO, z9LocReduce(Z9_OMEGA2, 1n)],
  ]
  const t3: Mat3 = [
    [Z9L_ONE, Z9L_ZERO, Z9L_ZERO],
    [Z9L_ZERO, z9LocReduce(Z9_ZETA9, 1n), Z9L_ZERO],
    [Z9L_ZERO, Z9L_ZERO, z9LocReduce(Z9_ZETA9_INV, 1n)],
  ]
  const vhS = z9LocReduce(z9Scale(-1n, Z9_TWO_OMEGA_PLUS_ONE), 3n)
  const vhW = z9lMul(vhS, z9LocReduce(Z9_OMEGA, 1n))
  const vhW2 = z9lMul(vhS, z9LocReduce(Z9_OMEGA2, 1n))
  const vh3: Mat3 = [
    [vhS, vhS, vhS],
    [vhS, vhW, vhW2],
    [vhS, vhW2, vhW],
  ]

  const d27Queue: Mat3[] = [m3Id]
  const d27Seen = new Set<string>([m3Key(m3Id)])
  for (let head = 0; head < d27Queue.length; head++) {
    const cur = d27Queue[head]!
    for (const g of [x3, z3]) {
      const nxt = m3Mul(cur, g)
      const k = m3Key(nxt)
      if (!d27Seen.has(k)) {
        d27Seen.add(k)
        d27Queue.push(nxt)
      }
    }
  }

  let w2AllUnitaryExact = true
  let w2AllDetOneExact = true
  for (const g of [x3, z3, vh3, t3]) {
    const gd = m3Dag(g)
    if (!m3Eq(m3Mul(gd, g), m3Id) || !m3Eq(m3Mul(g, gd), m3Id)) w2AllUnitaryExact = false
    if (!z9lEq(m3Det(g), Z9L_ONE)) w2AllDetOneExact = false
  }
  const prodVhT3 = m3Mul(vh3, t3)
  const trVhT3 = z9lAdd(z9lAdd(prodVhT3[0]![0]!, prodVhT3[1]![1]!), prodVhT3[2]![2]!)

  return {
    palindromicTransposeErr,
    palindromicUnitaryErr,
    nonPalindromicTransposeDefect,
    bchAsymmetricSlope,
    bchPalindromicSlope,
    su2Q8Order: gQ8.length,
    su22TOrder: g2T.length,
    su22TMatches24Cell,
    su22OOrder: g2O.length,
    su22IOrder: g2I.length,
    su3Delta27Order: d27Seen.size,
    w2AllUnitaryExact,
    w2AllDetOneExact,
    w2TrVhT3Den: Number(trVhT3.den),
    w2EscapesIntegrality: trVhT3.den > 1n,
  }
}

// =================================================================================================
// Part 4 independent mirror: Live Moduli-Space Collapse Enumeration over (Z/18Z)^4
// =================================================================================================

export interface Part4AuditTs {
  readonly unrestrictedU24RealDim: number
  readonly continuousRelativeDimBreakdown: readonly number[]
  readonly full124BodyContinuousRelativeDim: number
  readonly lineLocalIsotropicDimBreakdown: readonly number[]
  readonly lineLocalIsotropicContinuousDim: number
  readonly totalMu18Pow4Count: number
  readonly minimalOrderExactTupleCount: number
  readonly identityBranchMpairFilteredCount: number
  readonly modGlobalConjugationCount: number
  readonly modConjAndParityCount: number
  readonly coherentUpperHalfPlaneCanonicalCount: number
  readonly coupledMeetEqDSqSignTupleCount: number
  readonly coupledModConjCount: number
  readonly coupledModConjAndParityCount: number
  readonly coupledCoherentCanonicalCount: number
  readonly canonicalTupleExponentsMod18: readonly number[]
}

export function auditPart4ModuliCollapseTs(
  commutantDim = 5,
  linePairCommutantDim = 3,
): Part4AuditTs {
  const orderInMu18 = (k: number): number => (k === 0 ? 1 : 18 / gcdTs(k, 18))
  const negMod18 = (k: number): number => (18 - (k % 18)) % 18
  const keyOf = (t: readonly [number, number, number, number]): string =>
    `${t[0]},${t[1]},${t[2]},${t[3]}`

  const continuousRelativeDimBreakdown = [commutantDim - 1, linePairCommutantDim - 1, 1, 1]
  const full124BodyContinuousRelativeDim = continuousRelativeDimBreakdown.reduce((a, b) => a + b, 0)
  const lineLocalIsotropicDimBreakdown = [1, 1, 1, 1]
  const lineLocalIsotropicContinuousDim = lineLocalIsotropicDimBreakdown.reduce((a, b) => a + b, 0)

  let totalMu18Pow4Count = 0
  const minOrderTuples: [number, number, number, number][] = []
  for (let kd = 0; kd < 18; kd++) {
    for (let kp = 0; kp < 18; kp++) {
      for (let km = 0; km < 18; km++) {
        for (let ko = 0; ko < 18; ko++) {
          totalMu18Pow4Count++
          if (
            orderInMu18(kd) === 6 &&
            orderInMu18(kp) === 18 &&
            orderInMu18(km) === 3 &&
            orderInMu18(ko) === 6
          ) {
            minOrderTuples.push([kd, kp, km, ko])
          }
        }
      }
    }
  }

  let maxRePair = -2
  for (const t of minOrderTuples) {
    const re = Math.cos((2 * Math.PI * t[1]) / 18)
    if (re > maxRePair) maxRePair = re
  }
  const idBranchTuples = minOrderTuples.filter(
    (t) => Math.abs(Math.cos((2 * Math.PI * t[1]) / 18) - maxRePair) < 1e-12,
  )

  const countOrbits = (
    tuples: readonly [number, number, number, number][],
    includeParity: boolean,
  ): number => {
    const seen = new Set<string>()
    let classes = 0
    for (const t of tuples) {
      const k = keyOf(t)
      if (seen.has(k)) continue
      classes++
      const conjT: [number, number, number, number] = [
        negMod18(t[0]),
        negMod18(t[1]),
        negMod18(t[2]),
        negMod18(t[3]),
      ]
      seen.add(k)
      seen.add(keyOf(conjT))
      if (includeParity) {
        seen.add(keyOf([t[0], t[1], t[2], negMod18(t[3])]))
        seen.add(keyOf([conjT[0], conjT[1], conjT[2], negMod18(conjT[3])]))
      }
    }
    return classes
  }

  const modGlobalConjugationCount = countOrbits(idBranchTuples, false)
  const modConjAndParityCount = countOrbits(idBranchTuples, true)
  const coherentTuples = idBranchTuples.filter((t) =>
    t.every((k) => Math.sin((2 * Math.PI * k) / 18) > 1e-12),
  )

  const coupledTuples = idBranchTuples.filter((t) => t[2] === (2 * t[0]) % 18)
  const coupledModConjCount = countOrbits(coupledTuples, false)
  const coupledModConjAndParityCount = countOrbits(coupledTuples, true)
  const coupledCoherentCanonicalCount = coupledTuples.filter((t) =>
    t.every((k) => Math.sin((2 * Math.PI * k) / 18) > 1e-12),
  ).length

  return {
    unrestrictedU24RealDim: 24 * 24,
    continuousRelativeDimBreakdown,
    full124BodyContinuousRelativeDim,
    lineLocalIsotropicDimBreakdown,
    lineLocalIsotropicContinuousDim,
    totalMu18Pow4Count,
    minimalOrderExactTupleCount: minOrderTuples.length,
    identityBranchMpairFilteredCount: idBranchTuples.length,
    modGlobalConjugationCount,
    modConjAndParityCount,
    coherentUpperHalfPlaneCanonicalCount: coherentTuples.length,
    coupledMeetEqDSqSignTupleCount: coupledTuples.length,
    coupledModConjCount,
    coupledModConjAndParityCount,
    coupledCoherentCanonicalCount,
    canonicalTupleExponentsMod18: coherentTuples[0] ?? [0, 0, 0, 0],
  }
}
