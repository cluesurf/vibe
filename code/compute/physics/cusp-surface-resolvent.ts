// Independent pure-TypeScript mirror for cusp-surface-resolvent:
//   1. Exact 24-cell facet-to-cusp incidence & turning-coin leakage bound
//   2. Exact BigInt Z[zeta_9][1/6] 3n-beat identical-pair law & Schur front ceiling
//   3. Exact Schur-complement compressed contact resolvent G_P(z) = [zI - Sigma(z)]^{-1}
//   4. Two-species generalized-eigenvalue Lorentz-cone diagnostic (C_2 v = lambda C_1 v)
//
// Zero external dependencies, zero Math.random, strict noUncheckedIndexedAccess safe.

export interface C64 {
  readonly re: number
  readonly im: number
}

const C_ZERO: C64 = { re: 0, im: 0 }
const C_ONE: C64 = { re: 1, im: 0 }

function cNew(re: number, im: number = 0): C64 {
  return { re, im }
}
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
function cAbsSq(a: C64): number {
  return a.re * a.re + a.im * a.im
}
function cAbs(a: C64): number {
  return Math.hypot(a.re, a.im)
}
function cDiv(a: C64, b: C64): C64 {
  const d = cAbsSq(b)
  return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d }
}

class CMat {
  readonly rows: number
  readonly cols: number
  readonly data: C64[]

  constructor(rows: number, cols: number, data?: C64[]) {
    this.rows = rows
    this.cols = cols
    this.data = data ? data.slice() : new Array<C64>(rows * cols).fill(C_ZERO)
  }

  static identity(n: number): CMat {
    const m = new CMat(n, n)
    for (let i = 0; i < n; i += 1) m.set(i, i, C_ONE)
    return m
  }

  static diagScalar(n: number, z: C64): CMat {
    const m = new CMat(n, n)
    for (let i = 0; i < n; i += 1) m.set(i, i, z)
    return m
  }

  get(r: number, c: number): C64 {
    return this.data[r * this.cols + c] ?? C_ZERO
  }

  set(r: number, c: number, v: C64): void {
    this.data[r * this.cols + c] = v
  }

  sliceBlock(r0: number, c0: number, nr: number, nc: number): CMat {
    const out = new CMat(nr, nc)
    for (let r = 0; r < nr; r += 1) {
      for (let c = 0; c < nc; c += 1) {
        out.set(r, c, this.get(r0 + r, c0 + c))
      }
    }
    return out
  }

  adjoint(): CMat {
    const out = new CMat(this.cols, this.rows)
    for (let r = 0; r < this.rows; r += 1) {
      for (let c = 0; c < this.cols; c += 1) {
        out.set(c, r, cConj(this.get(r, c)))
      }
    }
    return out
  }

  sub(o: CMat): CMat {
    const out = new CMat(this.rows, this.cols)
    for (let i = 0; i < this.data.length; i += 1) {
      out.data[i] = cSub(this.data[i] ?? C_ZERO, o.data[i] ?? C_ZERO)
    }
    return out
  }

  mul(o: CMat): CMat {
    const out = new CMat(this.rows, o.cols)
    for (let r = 0; r < this.rows; r += 1) {
      for (let k = 0; k < this.cols; k += 1) {
        const a = this.get(r, k)
        if (a.re === 0 && a.im === 0) continue
        for (let c = 0; c < o.cols; c += 1) {
          out.set(r, c, cAdd(out.get(r, c), cMul(a, o.get(k, c))))
        }
      }
    }
    return out
  }

  frobNorm(): number {
    let s = 0
    for (const z of this.data) s += cAbsSq(z)
    return Math.sqrt(s)
  }

  frobDiff(o: CMat): number {
    let s = 0
    for (let i = 0; i < this.data.length; i += 1) {
      s += cAbsSq(cSub(this.data[i] ?? C_ZERO, o.data[i] ?? C_ZERO))
    }
    return Math.sqrt(s)
  }
}

function solveMatrixTs(a: CMat, b: CMat): CMat {
  const n = a.rows
  const rhs = b.cols
  const aug = new CMat(n, n + rhs)
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) aug.set(r, c, a.get(r, c))
    for (let c = 0; c < rhs; c += 1) aug.set(r, n + c, b.get(r, c))
  }
  for (let k = 0; k < n; k += 1) {
    let pivRow = k
    let pivNorm = cAbs(aug.get(k, k))
    for (let r = k + 1; r < n; r += 1) {
      const cand = cAbs(aug.get(r, k))
      if (cand > pivNorm) {
        pivNorm = cand
        pivRow = r
      }
    }
    if (pivRow !== k) {
      for (let c = k; c < n + rhs; c += 1) {
        const tmp = aug.get(k, c)
        aug.set(k, c, aug.get(pivRow, c))
        aug.set(pivRow, c, tmp)
      }
    }
    const piv = aug.get(k, k)
    for (let r = k + 1; r < n; r += 1) {
      const fac = cDiv(aug.get(r, k), piv)
      if (fac.re === 0 && fac.im === 0) continue
      for (let c = k + 1; c < n + rhs; c += 1) {
        aug.set(r, c, cSub(aug.get(r, c), cMul(fac, aug.get(k, c))))
      }
    }
  }
  const x = new CMat(n, rhs)
  for (let r = n - 1; r >= 0; r -= 1) {
    const piv = aug.get(r, r)
    for (let c = 0; c < rhs; c += 1) {
      let acc = aug.get(r, n + c)
      for (let j = r + 1; j < n; j += 1) {
        acc = cSub(acc, cMul(aug.get(r, j), x.get(j, c)))
      }
      x.set(r, c, cDiv(acc, piv))
    }
  }
  return x
}

// =================================================================================================
// PAYLOAD INTERFACES MATCHING RUST JSON
// =================================================================================================

export interface TurningCoinRow {
  coin_name: string
  p_return_f: number
  p_bar_stay: number
  upper_bound_half_one_plus_pf: number
  slack_bound_minus_stay: number
  min_leakage_bound: number
  actual_leakage: number
  satisfies_bound: boolean
  saturates_bound: boolean
}

export interface PairDistanceRow {
  distance_n: number
  first_beat_3n: number
  z9_num_coeffs: [number, number, number, number, number, number]
  z9_pow2_den: number
  z9_pow3_den: number
  amp_re: number
  amp_im: number
  prob_exact_z9_norm_sq: number
  prob_closed_form: number
  abs_err_z9_vs_closed_form: number
  schur_front_ceiling: number
  ratio_single_ray_to_ceiling: number
}

export interface DepthResolventSummary {
  depth_d: number
  hilbert_dim: number
  bulk_boundary_mode: string
  wrap_around_echo_step: number
  wrap_around_echo_norm: number
  unitarity_err: number
  pup_zero_err: number
  max_schur_identity_err: number
  peak_omega_k0: number
  peak_density_k0: number
  fwhm_gamma_k0: number
  integrated_peak_weight_w_p: number
  sum_rule_integral_rho: number
  max_group_velocity_vg: number
  branch_continuity_maintained: boolean
  two_beat_return_prob_cusp: number
  first_return_kernels: Array<{ step_s: number; frob_norm_ks: number }>
  neumann_s10_vs_exact_sigma_err: number
}

export interface AbsorbingBulkRow {
  regime: string
  depth_d: number
  max_schur_identity_err: number
  echo_step_d_plus_2: number
  periodic_echo_norm: number
  absorbing_echo_norm: number
  absorbing_peak_density_k0: number
  absorbing_fwhm_gamma_k0: number
  absorbing_peak_weight_w_p: number
  absorbing_max_group_velocity_vg: number
}

export interface RegimeResolventComparison {
  regime: string
  bulk_boundary_disclosure: string
  depth_summaries: DepthResolventSummary[]
  gamma_at_max_depth: number
  peak_weight_at_max_depth: number
  max_group_velocity_at_max_depth: number
  branch_continuity_at_max_depth: boolean
  dispersion_axis_x: Array<[number, number]>
}

export interface Z3GaussResolventAudit {
  depth_d: number
  hilbert_dim: number
  unmarked_radial_splitter_r: number
  g_conf_default: number
  g_mag_default: number
  max_gauss_commutator_err: number
  gauss_law_violations: number
  max_schur_identity_err: number
  g_conf_sweep: Array<Record<string, number>>
}

export interface TwoSpeciesCase {
  case_name: string
  c1_tensor: [[number, number, number], [number, number, number], [number, number, number]]
  c2_tensor: [[number, number, number], [number, number, number], [number, number, number]]
  generalized_eigenvalues: [number, number, number]
  spatial_isotropy_defect: number
  universal_cone_defect: number
  passes_spatial_isotropy: boolean
  passes_universal_cone: boolean
}

export interface CuspSurfaceResolventPayload {
  module: string
  mode: string
  wall_ms: number
  incidence_and_turning_coin: {
    n_facets: number
    n_cusps: number
    cusps_per_facet_min: number
    cusps_per_facet_max: number
    facets_per_cusp_min: number
    facets_per_cusp_max: number
    max_shared_distinct_facets: number
    max_shared_antipodal_facets: number
    shared_count_histogram_from_f0: Record<string, number>
    canonical_cusp_j_slots: number[]
    canonical_cusp_j_antipode_disjoint: boolean
    one_particle_max_retracted_length_over_t24: number
    turning_coin_audit: TurningCoinRow[]
    simplex_probe_count: number
    simplex_max_violation: number
  }
  exact_3n_pair_law: {
    exact_one_plus_h_identity_holds_in_z9: boolean
    q_numeric: number
    one_minus_11q: number
    per_step_single_ray_factor: number
    per_step_schur_ceiling_factor: number
    distances: PairDistanceRow[]
    n4_ceiling_below_1e_10: boolean
  }
  schur_resolvent_suite: {
    eta_broadening: number
    depths_tested: number[]
    regimes: RegimeResolventComparison[]
    absorbing_bulk_control: AbsorbingBulkRow[]
    marked_kappa_sweep: Array<Record<string, number>>
    z3_gauss_resolvent_audit: Z3GaussResolventAudit
    z3_gauss_circuit_check: {
      n_sites: number
      n_edges: number
      legal_gauss_basis_dim: number
      unitarity_err: number
      vacuum_fixed_err: number
      gauss_law_violations: number
      max_charge_hop_amplitude: number
    }
  }
  lorentz_cone_diagnostic: {
    cases: TwoSpeciesCase[]
    rescaling_tests_run: number
    max_rescaling_invariance_err: number
    live_marked_cusp_branch_pair: TwoSpeciesCase
  }
  honest_boundary_flags: {
    one_particle_cusp_lock_verified: boolean
    exact_z9_3n_pair_law_verified: boolean
    universal_turning_coin_leakage_verified: boolean
    schur_compressed_resolvent_identity_verified: boolean
    isotropic_speed_split_countermodel_verified: boolean
    narrow_surface_band_exists_in_bare_u0: boolean
    spontaneous_cusp_selection_without_mark_proved: boolean
    interacting_continuum_lorentz_cone_proved: boolean
  }
}

// =================================================================================================
// 1. INDEPENDENT TS 24-CELL INCIDENCE & TURNING-COIN AUDIT
// =================================================================================================

type Vec4 = readonly [number, number, number, number]

function buildD4RootsTs(): Vec4[] {
  const out: Vec4[] = []
  for (let i = 0; i < 4; i += 1) {
    for (let j = i + 1; j < 4; j += 1) {
      for (const si of [1, -1]) {
        for (const sj of [1, -1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[i] = si
          v[j] = sj
          out.push(v)
        }
      }
    }
  }
  return out
}

function buildDualCuspsTs(): Vec4[] {
  const out: Vec4[] = [
    [2, 0, 0, 0],
    [-2, 0, 0, 0],
    [0, 2, 0, 0],
    [0, -2, 0, 0],
    [0, 0, 2, 0],
    [0, 0, -2, 0],
    [0, 0, 0, 2],
    [0, 0, 0, -2],
  ]
  for (const s0 of [1, -1]) {
    for (const s1 of [1, -1]) {
      for (const s2 of [1, -1]) {
        for (const s3 of [1, -1]) {
          out.push([s0, s1, s2, s3])
        }
      }
    }
  }
  return out
}

function oppSlotTs(a: number): number {
  return 4 * Math.floor(a / 4) + (3 - (a % 4))
}

function dot4Ts(u: Vec4, v: Vec4): number {
  return u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3]
}

export function auditIncidenceAndTurningCoinTs(opts?: {
  flipAntipodeCusp?: boolean
  fakeOverBoundCoin?: boolean
}): {
  cuspsPerFacet: number
  maxSharedDistinct: number
  maxSharedAntipodal: number
  jSlots: number[]
  jAntipodeDisjoint: boolean
  maxRetractedLen: number
  groverStay: number
  groverBound: number
  fwd3SharedStay: number
  fwd3SharedBound: number
  boundSatisfied: boolean
} {
  const roots = buildD4RootsTs()
  const cusps = buildDualCuspsTs()
  const inc: boolean[][] = Array.from({ length: 24 }, (_, f) =>
    Array.from({ length: 24 }, (_, c) => {
      const rf = roots[f]
      const cc = cusps[c]
      return rf !== undefined && cc !== undefined ? dot4Ts(rf, cc) === 2 : false
    }),
  )
  if (opts?.flipAntipodeCusp) {
    // Mutant: inject antipode of slot 0 (slot 3) into cusp 0
    const row3 = inc[3]
    if (row3 !== undefined) row3[0] = true
  }

  const shared = (f: number, g: number): number => {
    const rf = inc[f]
    const rg = inc[g]
    if (rf === undefined || rg === undefined) return 0
    let cnt = 0
    for (let c = 0; c < 24; c += 1) {
      if (rf[c] === true && rg[c] === true) cnt += 1
    }
    return cnt
  }

  let maxDistinct = 0
  let maxAntipodal = 0
  for (let f = 0; f < 24; f += 1) {
    const sa = shared(f, oppSlotTs(f))
    if (sa > maxAntipodal) maxAntipodal = sa
    for (let g = 0; g < 24; g += 1) {
      if (f !== g) {
        const s = shared(f, g)
        if (s > maxDistinct) maxDistinct = s
      }
    }
  }

  const jSlots: number[] = []
  for (let f = 0; f < 24; f += 1) {
    if (inc[f]?.[0] === true) jSlots.push(f)
  }
  const jAntipodeDisjoint = jSlots.every((a) => inc[oppSlotTs(a)]?.[0] !== true)

  let maxRetractedLen = 0
  for (let a = 0; a < 24; a += 1) {
    for (let t = 0; t <= 24; t += 1) {
      const stack: number[] = []
      let cur = a
      for (let step = 0; step < t; step += 1) {
        if (inc[cur]?.[0] === true) {
          if (stack.length > 0 && stack[stack.length - 1] === cur) {
            stack.pop()
          } else {
            stack.push(cur)
          }
        }
        cur = oppSlotTs(cur)
      }
      if (stack.length > maxRetractedLen) maxRetractedLen = stack.length
    }
  }

  // Grover coin on f = 0
  let groverStay = 0
  for (let g = 0; g < 24; g += 1) {
    const pg = g === 0 ? 121 / 144 : 1 / 144
    groverStay += pg * (shared(0, g) / 6)
  }
  const groverBound = 0.5 * (1 + 121 / 144)

  // Forward 3-shared saturating coin
  let fwd3SharedStay = 0
  for (let g = 0; g < 24; g += 1) {
    if (g !== 0 && shared(0, g) === 3) {
      fwd3SharedStay += (1 / 8) * (shared(0, g) / 6)
    }
  }
  if (opts?.fakeOverBoundCoin) {
    fwd3SharedStay += 0.15
  }
  const fwd3SharedBound = 0.5 * (1 + 0)

  const boundSatisfied =
    groverStay <= groverBound + 1e-13 && fwd3SharedStay <= fwd3SharedBound + 1e-13

  return {
    cuspsPerFacet: shared(0, 0),
    maxSharedDistinct: maxDistinct,
    maxSharedAntipodal: maxAntipodal,
    jSlots,
    jAntipodeDisjoint,
    maxRetractedLen,
    groverStay,
    groverBound,
    fwd3SharedStay,
    fwd3SharedBound,
    boundSatisfied,
  }
}

// =================================================================================================
// 2. INDEPENDENT TS BIGINT Z[zeta_9] 3n-BEAT IDENTICAL-PAIR LAW
// =================================================================================================

type Z9Big = readonly [bigint, bigint, bigint, bigint, bigint, bigint]

const Z9_ONE_TS: Z9Big = [1n, 0n, 0n, 0n, 0n, 0n]
const Z9_OMEGA_TS: Z9Big = [0n, 0n, 0n, 1n, 0n, 0n]
const Z9_ZETA18_TS: Z9Big = [0n, 0n, 0n, 0n, 0n, -1n]

function z9Add(a: Z9Big, b: Z9Big): Z9Big {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3], a[4] + b[4], a[5] + b[5]]
}
function z9Sub(a: Z9Big, b: Z9Big): Z9Big {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3], a[4] - b[4], a[5] - b[5]]
}
function z9Scale(s: bigint, a: Z9Big): Z9Big {
  return [s * a[0], s * a[1], s * a[2], s * a[3], s * a[4], s * a[5]]
}
function z9Conj(a: Z9Big): Z9Big {
  return [a[0] - a[3], -a[2], -a[1], -a[3], a[5] - a[2], a[4] - a[1]]
}
function z9Mul(a: Z9Big, b: Z9Big): Z9Big {
  const prod = new Array<bigint>(11).fill(0n)
  for (let i = 0; i < 6; i += 1) {
    const ai = a[i] ?? 0n
    for (let j = 0; j < 6; j += 1) {
      const bj = b[j] ?? 0n
      prod[i + j] = (prod[i + j] ?? 0n) + ai * bj
    }
  }
  const p = (idx: number): bigint => prod[idx] ?? 0n
  return [
    p(0) - p(6) + p(9),
    p(1) - p(7) + p(10),
    p(2) - p(8),
    p(3) - p(6),
    p(4) - p(7),
    p(5) - p(8),
  ]
}
function z9Eq(a: Z9Big, b: Z9Big): boolean {
  return (
    a[0] === b[0] &&
    a[1] === b[1] &&
    a[2] === b[2] &&
    a[3] === b[3] &&
    a[4] === b[4] &&
    a[5] === b[5]
  )
}
function z9Real(a: Z9Big): number {
  let re = 0
  for (let k = 0; k < 6; k += 1) {
    re += Number(a[k] ?? 0n) * Math.cos((2 * Math.PI * k) / 9)
  }
  return re
}

export function auditExactZ9Pair3nLawTs(opts?: {
  perturbElevenCoeff?: number
  perturbFrontFactor?: number
}): {
  onePlusHIdentityExact: boolean
  qNumeric: number
  probsExact: number[]
  probsClosed: number[]
  ceilings: number[]
  maxProbErr: number
  n4CeilingBelow1e10: boolean
} {
  const hop = z9Sub(Z9_ZETA18_TS, Z9_ONE_TS)
  const stay = z9Add(z9Scale(12n, Z9_ONE_TS), hop)
  // Exact identity in Z[zeta_9]: |12 + hop|^2 = 144 - coeff * |hop|^2 (with exact coeff = 11)
  const coeff = BigInt(opts?.perturbElevenCoeff ?? 11)
  const lhs = z9Mul(stay, z9Conj(stay))
  const rhs = z9Sub(z9Scale(144n, Z9_ONE_TS), z9Scale(coeff, z9Mul(hop, z9Conj(hop))))
  const onePlusHIdentityExact = z9Eq(lhs, rhs)

  const qNumeric = (4 * Math.sin(Math.PI / 18) ** 2) / 144
  const stepRay = (9 * qNumeric) / 256
  const frontFactor = opts?.perturbFrontFactor ?? 225
  const stepCeil = (frontFactor * qNumeric) / 256

  const legStay = z9Mul(z9Scale(-3n, Z9_OMEGA_TS), stay)
  const legHop = z9Mul(z9Scale(-3n, Z9_OMEGA_TS), hop)

  const probsExact: number[] = []
  const probsClosed: number[] = []
  const ceilings: number[] = []
  let cur = legStay
  let den = 192n
  let maxProbErr = 0

  for (let n = 1; n <= 4; n += 1) {
    if (n > 1) {
      cur = z9Mul(cur, legHop)
      den *= 192n
    }
    const normSq = z9Real(z9Mul(cur, z9Conj(cur))) / Number(den) ** 2
    const closed = (9 / 256) * (1 - Number(coeff) * qNumeric) * Math.pow(stepRay, n - 1)
    const ceil = (9 / 256) * Math.pow(stepCeil, n - 1)
    probsExact.push(normSq)
    probsClosed.push(closed)
    ceilings.push(ceil)
    const err = Math.abs(normSq - closed)
    if (err > maxProbErr) maxProbErr = err
  }

  return {
    onePlusHIdentityExact,
    qNumeric,
    probsExact,
    probsClosed,
    ceilings,
    maxProbErr,
    n4CeilingBelow1e10: (ceilings[3] ?? 1) < 1e-10,
  }
}

// =================================================================================================
// 3. INDEPENDENT TS SCHUR-COMPLEMENT COMPRESSED CONTACT RESOLVENT CHECK
// =================================================================================================

export function auditSchurCompressedResolventTs(opts?: {
  dropSelfEnergySigma?: boolean
  breakUnitarity?: boolean
}): {
  unitarityErr: number
  pupErr: number
  schurIdentityErr: number
  sigmaNorm: number
} {
  // Compact unitary 18x18 horosphere-plus-bulk model:
  //   P = 0..6 (6 horosphere contact lines), L = 6..12 (6 transit channels), B = 12..18 (6 bulk states)
  const n = 18
  const dimP = 6
  const dimQ = n - dimP

  const cMat = new CMat(n, n)
  // 6x6 Grover coin on P
  for (let i = 0; i < 6; i += 1) {
    for (let j = 0; j < 6; j += 1) {
      cMat.set(i, j, cNew(i === j ? -2 / 3 : 1 / 3, 0))
    }
  }
  // 2x2 unitary beam-splitter coupling L_alpha (6+alpha) to B_alpha (12+alpha) with r = 0.85
  const r = 0.85
  const t = Math.sqrt(1 - r * r)
  for (let a = 0; a < 6; a += 1) {
    const la = 6 + a
    const ba = 12 + a
    cMat.set(la, la, cNew(r, 0))
    cMat.set(la, ba, cNew(0, t))
    cMat.set(ba, la, cNew(0, t))
    cMat.set(ba, ba, cNew(r, 0))
  }

  const sMat = new CMat(n, n)
  const k = [0.35, -0.35, 0.22, -0.22, 0.41, -0.41]
  for (let a = 0; a < 6; a += 1) {
    const ph = cPolar(1, k[a] ?? 0)
    // Swap P_a <-> L_a so P S P = 0 identically!
    sMat.set(6 + a, a, ph)
    sMat.set(a, 6 + a, ph)
    sMat.set(12 + a, 12 + a, cPolar(1, 0.5 + 0.2 * a))
  }

  const u = sMat.mul(cMat)
  if (opts?.breakUnitarity) {
    u.set(0, 0, cNew(0.4, 0))
  }

  const unitarityErr = u.adjoint().mul(u).frobDiff(CMat.identity(n))
  const pupErr = u.sliceBlock(0, 0, dimP, dimP).frobNorm()

  const z = cPolar(Math.exp(0.1), 0.75)
  const puq = u.sliceBlock(0, dimP, dimP, dimQ)
  const qup = u.sliceBlock(dimP, 0, dimQ, dimP)
  const quq = u.sliceBlock(dimP, dimP, dimQ, dimQ)

  const rqQup = solveMatrixTs(CMat.diagScalar(dimQ, z).sub(quq), qup)
  const sigma = opts?.dropSelfEnergySigma ? new CMat(dimP, dimP) : puq.mul(rqQup)
  const gP = solveMatrixTs(CMat.diagScalar(dimP, z).sub(sigma), CMat.identity(dimP))

  const eP = new CMat(n, dimP)
  for (let i = 0; i < dimP; i += 1) eP.set(i, i, C_ONE)
  const fullCol = solveMatrixTs(CMat.diagScalar(n, z).sub(u), eP)
  const prp = fullCol.sliceBlock(0, 0, dimP, dimP)

  return {
    unitarityErr,
    pupErr,
    schurIdentityErr: gP.frobDiff(prp),
    sigmaNorm: sigma.frobNorm(),
  }
}

// =================================================================================================
// 4. INDEPENDENT TS TWO-SPECIES GENERALIZED-EIGENVALUE LORENTZ-CONE DIAGNOSTIC
// =================================================================================================

type Mat3 = [
  [number, number, number],
  [number, number, number],
  [number, number, number],
]

function mat3Mul(a: Mat3, b: Mat3): Mat3 {
  const out: Mat3 = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
  for (let r = 0; r < 3; r += 1) {
    const outR = out[r]
    const aR = a[r]
    if (outR === undefined || aR === undefined) continue
    for (let c = 0; c < 3; c += 1) {
      let s = 0
      for (let k = 0; k < 3; k += 1) {
        s += (aR[k] ?? 0) * (b[k]?.[c] ?? 0)
      }
      outR[c] = s
    }
  }
  return out
}

function mat3Transpose(a: Mat3): Mat3 {
  return [
    [a[0][0], a[1][0], a[2][0]],
    [a[0][1], a[1][1], a[2][1]],
    [a[0][2], a[1][2], a[2][2]],
  ]
}

function mat3Scale(s: number, a: Mat3): Mat3 {
  return [
    [s * a[0][0], s * a[0][1], s * a[0][2]],
    [s * a[1][0], s * a[1][1], s * a[1][2]],
    [s * a[2][0], s * a[2][1], s * a[2][2]],
  ]
}

function choleskyLower3(a: Mat3): Mat3 {
  const l: Mat3 = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
  l[0][0] = Math.sqrt(a[0][0])
  l[1][0] = a[1][0] / l[0][0]
  l[2][0] = a[2][0] / l[0][0]
  l[1][1] = Math.sqrt(a[1][1] - l[1][0] * l[1][0])
  l[2][1] = (a[2][1] - l[2][0] * l[1][0]) / l[1][1]
  l[2][2] = Math.sqrt(a[2][2] - l[2][0] * l[2][0] - l[2][1] * l[2][1])
  return l
}

function invertLowerTri3(l: Mat3): Mat3 {
  const inv00 = 1 / l[0][0]
  const inv11 = 1 / l[1][1]
  const inv22 = 1 / l[2][2]
  const inv10 = -l[1][0] * inv00 * inv11
  const inv20 = (-l[2][0] * inv00 - l[2][1] * inv10) * inv22
  const inv21 = -l[2][1] * inv11 * inv22
  return [
    [inv00, 0, 0],
    [inv10, inv11, 0],
    [inv20, inv21, inv22],
  ]
}

function symEigenvalues3(m: Mat3): [number, number, number] {
  const a = [
    m[0][0],
    m[0][1],
    m[0][2],
    m[1][0],
    m[1][1],
    m[1][2],
    m[2][0],
    m[2][1],
    m[2][2],
  ]
  for (let sweep = 0; sweep < 30; sweep += 1) {
    let maxOff = 0
    for (const [p, q] of [
      [0, 1],
      [0, 2],
      [1, 2],
    ] as const) {
      const apq = a[p * 3 + q] ?? 0
      if (Math.abs(apq) > maxOff) maxOff = Math.abs(apq)
      if (Math.abs(apq) < 1e-15) continue
      const app = a[p * 3 + p] ?? 0
      const aqq = a[q * 3 + q] ?? 0
      const tau = (aqq - app) / (2 * apq)
      const t =
        tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
      const cs = 1 / Math.sqrt(1 + t * t)
      const sn = t * cs
      for (let k = 0; k < 3; k += 1) {
        if (k === p || k === q) continue
        const akp = a[k * 3 + p] ?? 0
        const akq = a[k * 3 + q] ?? 0
        const np = cs * akp - sn * akq
        const nq = sn * akp + cs * akq
        a[k * 3 + p] = np
        a[p * 3 + k] = np
        a[k * 3 + q] = nq
        a[q * 3 + k] = nq
      }
      a[p * 3 + p] = app - t * apq
      a[q * 3 + q] = aqq + t * apq
      a[p * 3 + q] = 0
      a[q * 3 + p] = 0
    }
    if (maxOff < 1e-14) break
  }
  const ev = [a[0] ?? 0, a[4] ?? 0, a[8] ?? 0].sort((x, y) => x - y)
  return [ev[0] ?? 0, ev[1] ?? 0, ev[2] ?? 0]
}

export function generalizedEigenvalues3Ts(c1: Mat3, c2: Mat3): [number, number, number] {
  const l = choleskyLower3(c1)
  const lInv = invertLowerTri3(l)
  const m = mat3Mul(mat3Mul(lInv, c2), mat3Transpose(lInv))
  return symEigenvalues3(m)
}

export function auditTwoSpeciesLorentzConeTs(opts?: {
  ignoreSpeedSplit?: boolean
  breakRescalingInvariance?: boolean
}): {
  ctrlAEigenvalues: [number, number, number]
  ctrlAIsotropic: boolean
  ctrlAUniversal: boolean
  ctrlBIsotropic: boolean
  matchedUniversal: boolean
  maxRescalingErr: number
} {
  const c1A: Mat3 = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ]
  const c2A: Mat3 = opts?.ignoreSpeedSplit
    ? [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
      ]
    : [
        [0.49, 0, 0],
        [0, 0.49, 0],
        [0, 0, 0.49],
      ]
  const evA = generalizedEigenvalues3Ts(c1A, c2A)
  const ctrlAIsotropic = Math.abs(evA[2] - evA[0]) < 1e-12
  const ctrlAUniversal = evA.every((v) => Math.abs(v - 1) < 1e-6)

  const c2B: Mat3 = [
    [1.0, 0.03, 0],
    [0.03, 0.85, 0],
    [0, 0, 0.64],
  ]
  const evB = generalizedEigenvalues3Ts(c1A, c2B)
  const ctrlBIsotropic = Math.abs(evB[2] - evB[0]) < 1e-6

  const cMatch: Mat3 = [
    [0.5, 0, 0],
    [0, 0.5, 0],
    [0, 0, 0.5],
  ]
  const evM = generalizedEigenvalues3Ts(cMatch, cMatch)
  const matchedUniversal = evM.every((v) => Math.abs(v - 1) < 1e-12)

  // Rescaling test C_s' = alpha^2 S^T C_s S
  const s: Mat3 = [
    [1.5, 0.4, -0.2],
    [0.0, 0.8, 0.3],
    [0.1, -0.2, 2.1],
  ]
  const alpha1 = 1.73
  const alpha2 = opts?.breakRescalingInvariance ? 1.95 : alpha1
  const c1P = mat3Scale(alpha1 * alpha1, mat3Mul(mat3Mul(mat3Transpose(s), c1A), s))
  const c2P = mat3Scale(alpha2 * alpha2, mat3Mul(mat3Mul(mat3Transpose(s), c2B), s))
  const evBp = generalizedEigenvalues3Ts(c1P, c2P)
  const maxRescalingErr = Math.max(
    Math.abs(evBp[0] - evB[0]),
    Math.abs(evBp[1] - evB[1]),
    Math.abs(evBp[2] - evB[2]),
  )

  return {
    ctrlAEigenvalues: evA,
    ctrlAIsotropic,
    ctrlAUniversal,
    ctrlBIsotropic,
    matchedUniversal,
    maxRescalingErr,
  }
}
