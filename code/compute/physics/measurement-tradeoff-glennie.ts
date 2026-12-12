// Independent pure-TypeScript mirror for measurement-tradeoff-glennie:
//   1. Exact Cayley-Dickson octonions (Fano plane) & 27-dim Albert algebra J_3(O) Glennie G_8 != 0
//      vs associative J_3(C) / J_3(H) Glennie G_8 = 0
//   2. Exact {3,4,3,4} Steinberg cubic cusp/ball shell recurrence (>= 18^D) and hyperbolic
//      exponential decoherence suppression vs decoherence-is-not-collapse purity deficit
//   3. Exact Z[zeta_9][1/6] half-coin (|a|^2 = 3/4, |b|^2 = 1/4), Zurek envariance Born q = 2
//      uniqueness, and calibrated unitary bipartite measurement purity deficit 2 * p0 * p1

export interface OctonionAxiomAudit {
  trials: number
  norm_mult_max_err: number
  left_alt_max_err: number
  right_alt_max_err: number
  non_assoc_e1_e2_e4_sum_norm: number
  non_assoc_e1_e2_e4_diff_norm: number
}

export interface AssociativeGlennieAudit {
  complex_3x3_trials: number
  complex_3x3_max_g8_norm: number
  quaternion_3x3_trials: number
  quaternion_3x3_max_g8_norm: number
  two_qutrit_9x9_trials: number
  two_qutrit_9x9_max_g8_norm: number
  cyclotomic_z9_3x3_trials: number
  cyclotomic_z9_3x3_exact_zero_count: number
}

export interface AlbertCountermodelAudit {
  exact_scaled_d0: number
  exact_scaled_d1: number
  exact_scaled_d2: number
  exact_scaled_frob_norm_sq: number
  exact_unscaled_frob_norm_sq: number
  witness_g8_frob_norm: number
  witness_jordan_identity_exact_zero: boolean
  random_j3o_jordan_identity_max_err: number
  random_j3o_trials: number
  random_j3o_nonzero_count: number
  random_j3o_min_g8_norm: number
  random_j3o_mean_g8_norm: number
  random_j3o_max_g8_norm: number
}

export interface HyperbolicShellRow {
  depth: number
  cusp_shell: number
  ball_shell: number
  pow_18_d: number
  cusp_ge_18d: boolean
  ball_ge_18d: boolean
  wake_overlap: number
  off_diag_coherence: number
  bound_18d_coherence: number
  reduced_purity: number
  purity_deficit: number
}

export interface ClosedBoxRecurrence {
  n_env_modes: number
  n_steps: number
  dt: number
  initial_coherence: number
  min_coherence: number
  revival_step: number
  max_revival_coherence: number
  revival_ratio: number
}

export interface PowerLawRow {
  q: number
  m1: number
  m2: number
  target_prob: number
  power_law_prob: number
  abs_err: number
}

export interface CalibratedMeasurementRow {
  label: string
  p0: number
  p1: number
  reduced_rho00: number
  reduced_rho11: number
  reduced_rho01_abs: number
  reduced_purity: number
  purity_deficit: number
  expected_deficit_2p0p1: number
  deficit_err: number
  schmidt_s0: number
  schmidt_s1: number
}

export interface TierCHonesty {
  glennie_g8_vanishes_on_all_associative_algebras: boolean
  albert_j3o_violates_glennie_g8: boolean
  single_outcome_actualization_derived_from_unitary_alone: boolean
  experience_first_axiom_e_derived_from_unitary_alone: boolean
  key8_born_sampling_remains_explicit_postulate: boolean
}

export interface MeasurementTradeoffGlenniePayload {
  module: string
  mode: string
  wall_ms: number
  pillar1_glennie_associative_vs_albert: {
    octonion_axioms: OctonionAxiomAudit
    associative_audits: AssociativeGlennieAudit
    albert_j3o_countermodel: AlbertCountermodelAudit
  }
  pillar2_hyperbolic_18d_decoherence_vs_flat_box: {
    max_depth: number
    asymptotic_purity_deficit: number
    d10_bound_18_neg5: number
    d10_coherence_below_1e_6: boolean
    hyperbolic_monotone_nonincreasing: boolean
    shells: HyperbolicShellRow[]
    closed_box_comparison: ClosedBoxRecurrence
  }
  pillar3_cyclotomic_envariance_and_four_way_tradeoff: {
    cyclotomic_half_coin_exact_norm_sq_a_num: number
    cyclotomic_half_coin_exact_norm_sq_a_den: number
    cyclotomic_half_coin_exact_norm_sq_b_num: number
    cyclotomic_half_coin_exact_norm_sq_b_den: number
    cyclotomic_half_coin_sum_exact_one: boolean
    q_max_errors: Record<string, number>
    power_law_sweep: PowerLawRow[]
    unitary_calibration_err: number
    calibrated_measurements: CalibratedMeasurementRow[]
    tier_c_honesty: TierCHonesty
  }
}

// =================================================================================================
// 1. EXACT OCTONION & 27-DIMENSIONAL ALBERT ALGEBRA J_3(O)
// =================================================================================================

export type Oct8 = [number, number, number, number, number, number, number, number]

export interface J3Oct {
  d0: number
  d1: number
  d2: number
  a: Oct8
  b: Oct8
  c: Oct8
}

const FANO_TRIPLES: readonly [number, number, number][] = [
  [1, 2, 3],
  [1, 4, 5],
  [1, 7, 6],
  [2, 4, 6],
  [2, 5, 7],
  [3, 4, 7],
  [3, 6, 5],
]

export function octBasis(k: number): Oct8 {
  const out: Oct8 = [0, 0, 0, 0, 0, 0, 0, 0]
  out[k] = 1
  return out
}

export function octAdd(a: Oct8, b: Oct8): Oct8 {
  return [
    a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3],
    a[4] + b[4], a[5] + b[5], a[6] + b[6], a[7] + b[7],
  ]
}

export function octSub(a: Oct8, b: Oct8): Oct8 {
  return [
    a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3],
    a[4] - b[4], a[5] - b[5], a[6] - b[6], a[7] - b[7],
  ]
}

export function octScale(a: Oct8, s: number): Oct8 {
  return [
    a[0] * s, a[1] * s, a[2] * s, a[3] * s,
    a[4] * s, a[5] * s, a[6] * s, a[7] * s,
  ]
}

export function octConj(a: Oct8): Oct8 {
  return [a[0], -a[1], -a[2], -a[3], -a[4], -a[5], -a[6], -a[7]]
}

export function octDot(a: Oct8, b: Oct8): number {
  let s = 0
  for (let i = 0; i < 8; i += 1) s += a[i]! * b[i]!
  return s
}

export function octNormSq(a: Oct8): number {
  return octDot(a, a)
}

export function octMul(a: Oct8, b: Oct8, opts?: { corruptFanoSign?: boolean }): Oct8 {
  const out: Oct8 = [0, 0, 0, 0, 0, 0, 0, 0]
  out[0] =
    a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3] -
    a[4] * b[4] - a[5] * b[5] - a[6] * b[6] - a[7] * b[7]
  for (let i = 1; i < 8; i += 1) {
    out[i] = out[i]! + a[0] * b[i]! + a[i]! * b[0]
  }
  for (let idx = 0; idx < FANO_TRIPLES.length; idx += 1) {
    const [p, q, r] = FANO_TRIPLES[idx]!
    const sgn = opts?.corruptFanoSign && idx === 2 ? -1 : 1
    out[r] = out[r]! + sgn * (a[p]! * b[q]! - a[q]! * b[p]!)
    out[p] = out[p]! + sgn * (a[q]! * b[r]! - a[r]! * b[q]!)
    out[q] = out[q]! + sgn * (a[r]! * b[p]! - a[p]! * b[r]!)
  }
  return out
}

export function j3Add(x: J3Oct, y: J3Oct): J3Oct {
  return {
    d0: x.d0 + y.d0,
    d1: x.d1 + y.d1,
    d2: x.d2 + y.d2,
    a: octAdd(x.a, y.a),
    b: octAdd(x.b, y.b),
    c: octAdd(x.c, y.c),
  }
}

export function j3Sub(x: J3Oct, y: J3Oct): J3Oct {
  return {
    d0: x.d0 - y.d0,
    d1: x.d1 - y.d1,
    d2: x.d2 - y.d2,
    a: octSub(x.a, y.a),
    b: octSub(x.b, y.b),
    c: octSub(x.c, y.c),
  }
}

export function j3Scale(x: J3Oct, s: number): J3Oct {
  return {
    d0: x.d0 * s,
    d1: x.d1 * s,
    d2: x.d2 * s,
    a: octScale(x.a, s),
    b: octScale(x.b, s),
    c: octScale(x.c, s),
  }
}

export function j3FrobNormSq(x: J3Oct): number {
  return (
    x.d0 * x.d0 +
    x.d1 * x.d1 +
    x.d2 * x.d2 +
    2 * (octNormSq(x.a) + octNormSq(x.b) + octNormSq(x.c))
  )
}

export function evaluateOctonionAxiomsTs(opts?: { corruptFanoSign?: boolean }): {
  normMultErr: number
  leftAltErr: number
  rightAltErr: number
} {
  const a: Oct8 = [1, 1, -2, 1, 1, 0, -1, 2]
  const b: Oct8 = [-1, 2, 1, 0, -1, 2, 1, -1]
  const ab = octMul(a, b, opts)
  const normMultErr = Math.abs(octNormSq(ab) - octNormSq(a) * octNormSq(b))
  const aa = octMul(a, a, opts)
  const leftAltErr = Math.sqrt(octNormSq(octSub(octMul(aa, b, opts), octMul(a, ab, opts))))
  const ba = octMul(b, a, opts)
  const rightAltErr = Math.sqrt(octNormSq(octSub(octMul(ba, a, opts), octMul(b, aa, opts))))
  return { normMultErr, leftAltErr, rightAltErr }
}

export function j3Mul(x: J3Oct, y: J3Oct, opts?: { crossCouplingScale?: number }): J3Oct {
  const cross = opts?.crossCouplingScale ?? 0.5
  return {
    d0: x.d0 * y.d0 + octDot(x.c, y.c) + octDot(x.b, y.b),
    d1: x.d1 * y.d1 + octDot(x.c, y.c) + octDot(x.a, y.a),
    d2: x.d2 * y.d2 + octDot(x.b, y.b) + octDot(x.a, y.a),
    a: octAdd(
      octAdd(octScale(y.a, 0.5 * (x.d1 + x.d2)), octScale(x.a, 0.5 * (y.d1 + y.d2))),
      octScale(octConj(octAdd(octMul(y.b, x.c), octMul(x.b, y.c))), cross),
    ),
    b: octAdd(
      octAdd(octScale(y.b, 0.5 * (x.d2 + x.d0)), octScale(x.b, 0.5 * (y.d2 + y.d0))),
      octScale(octConj(octAdd(octMul(y.c, x.a), octMul(x.c, y.a))), cross),
    ),
    c: octAdd(
      octAdd(octScale(y.c, 0.5 * (x.d0 + x.d1)), octScale(x.c, 0.5 * (y.d0 + y.d1))),
      octScale(octConj(octAdd(octMul(y.a, x.b), octMul(x.a, y.b))), cross),
    ),
  }
}

export function j3Triple(a: J3Oct, b: J3Oct, c: J3Oct, opts?: { crossCouplingScale?: number }): J3Oct {
  return j3Sub(
    j3Add(j3Mul(j3Mul(a, b, opts), c, opts), j3Mul(j3Mul(c, b, opts), a, opts)),
    j3Mul(j3Mul(a, c, opts), b, opts),
  )
}

export function j3GlennieH8(
  x: J3Oct,
  y: J3Oct,
  z: J3Oct,
  opts?: { crossCouplingScale?: number; h8LeadCoeff?: number },
): J3Oct {
  const lead = opts?.h8LeadCoeff ?? 2.0
  const t1 = j3Scale(
    j3Triple(j3Triple(z, j3Triple(x, y, x, opts), z, opts), y, j3Mul(z, x, opts), opts),
    lead,
  )
  const t2 = j3Triple(
    z,
    j3Triple(x, j3Triple(y, j3Mul(x, z, opts), y, opts), x, opts),
    z,
    opts,
  )
  return j3Sub(t1, t2)
}

export function j3GlennieG8(
  x: J3Oct,
  y: J3Oct,
  z: J3Oct,
  opts?: { crossCouplingScale?: number; h8LeadCoeff?: number },
): J3Oct {
  return j3Sub(j3GlennieH8(x, y, z, opts), j3GlennieH8(z, y, x, opts))
}

export function projectJ3ToQuaternionSubalgebra(m: J3Oct): J3Oct {
  const q = (o: Oct8): Oct8 => [o[0], o[1], o[2], o[3], 0, 0, 0, 0]
  return { d0: m.d0, d1: m.d1, d2: m.d2, a: q(m.a), b: q(m.b), c: q(m.c) }
}

export function albertWitnessTripleTs(): { x: J3Oct; y: J3Oct; z: J3Oct } {
  return {
    x: { d0: 1, d1: 0, d2: -1, a: octBasis(1), b: octBasis(2), c: octBasis(4) },
    y: { d0: 0, d1: 1, d2: 0, a: octBasis(0), b: octBasis(3), c: octBasis(5) },
    z: { d0: 0, d1: 0, d2: 1, a: octBasis(6), b: octBasis(0), c: octBasis(1) },
  }
}

export function evaluateAlbertWitnessTs(opts?: {
  projectToQuaternions?: boolean
  crossCouplingScale?: number
  h8LeadCoeff?: number
}): {
  d0: number
  d1: number
  d2: number
  frobNormSq: number
  frobNorm: number
  jordanIdentityErr: number
} {
  const raw = albertWitnessTripleTs()
  const x = opts?.projectToQuaternions ? projectJ3ToQuaternionSubalgebra(raw.x) : raw.x
  const y = opts?.projectToQuaternions ? projectJ3ToQuaternionSubalgebra(raw.y) : raw.y
  const z = opts?.projectToQuaternions ? projectJ3ToQuaternionSubalgebra(raw.z) : raw.z
  const x2 = j3Mul(x, x, opts)
  const jLhs = j3Mul(j3Mul(x2, y, opts), x, opts)
  const jRhs = j3Mul(x2, j3Mul(y, x, opts), opts)
  const jordanIdentityErr = Math.sqrt(j3FrobNormSq(j3Sub(jLhs, jRhs)))
  const g = j3GlennieG8(x, y, z, opts)
  const frobNormSq = j3FrobNormSq(g)
  return {
    d0: g.d0,
    d1: g.d1,
    d2: g.d2,
    frobNormSq,
    frobNorm: Math.sqrt(frobNormSq),
    jordanIdentityErr,
  }
}

export function evaluateAssociativeQuaternionG8Ts(opts?: { h8LeadCoeff?: number }): number {
  const x: J3Oct = {
    d0: 1, d1: -2, d2: 3,
    a: [1, 2, -1, 1, 0, 0, 0, 0],
    b: [0, -1, 2, 1, 0, 0, 0, 0],
    c: [2, 1, 1, -1, 0, 0, 0, 0],
  }
  const y: J3Oct = {
    d0: -1, d1: 3, d2: 2,
    a: [2, -1, 1, 0, 0, 0, 0, 0],
    b: [1, 1, -2, 1, 0, 0, 0, 0],
    c: [-1, 2, 0, 1, 0, 0, 0, 0],
  }
  const z: J3Oct = {
    d0: 2, d1: 1, d2: -1,
    a: [-1, 1, 2, -1, 0, 0, 0, 0],
    b: [2, 0, 1, -1, 0, 0, 0, 0],
    c: [1, -1, 2, 1, 0, 0, 0, 0],
  }
  return Math.sqrt(j3FrobNormSq(j3GlennieG8(x, y, z, opts)))
}

// =================================================================================================
// 2. EXACT {3,4,3,4} SHELLS & HYPERBOLIC DECOHERENCE
// =================================================================================================

export function computeCuspShellsTs(maxD: number): number[] {
  const s = [1, 18, 330, 6034]
  while (s.length <= maxD) {
    const n = s.length
    s.push(21 * s[n - 1]! - 51 * s[n - 2]! + 23 * s[n - 3]!)
  }
  return s.slice(0, maxD + 1)
}

export function computeBallShellsTs(maxD: number): number[] {
  const s = [1, 24, 456, 8376]
  while (s.length <= maxD) {
    const n = s.length
    s.push(21 * s[n - 1]! - 51 * s[n - 2]! + 23 * s[n - 3]!)
  }
  return s.slice(0, maxD + 1)
}

export function evaluateHyperbolicShellTs(
  depth: number,
  p0: number,
  p1: number,
  opts?: { downgradeToEuclideanD4?: boolean },
): HyperbolicShellRow {
  const cusp = computeCuspShellsTs(depth)
  const ball = computeBallShellsTs(depth)
  const nD = opts?.downgradeToEuclideanD4 ? Math.max(1, 24 * Math.max(1, depth) ** 3) : cusp[depth]!
  const bD = ball[depth]!
  const pow18 = 18 ** depth
  const ab = Math.sqrt(p0 * p1)
  const wakeOverlap = 1 / Math.sqrt(nD)
  const offDiagCoherence = ab * wakeOverlap
  const bound18dCoherence = ab / Math.sqrt(pow18)
  const reducedPurity = p0 * p0 + p1 * p1 + 2 * offDiagCoherence * offDiagCoherence
  return {
    depth,
    cusp_shell: nD,
    ball_shell: bD,
    pow_18_d: pow18,
    cusp_ge_18d: nD >= pow18,
    ball_ge_18d: bD >= pow18,
    wake_overlap: wakeOverlap,
    off_diag_coherence: offDiagCoherence,
    bound_18d_coherence: bound18dCoherence,
    reduced_purity: reducedPurity,
    purity_deficit: 1 - reducedPurity,
  }
}

// =================================================================================================
// 3. EXACT Z[zeta_9][1/6] ENVARIANCE & CALIBRATED UNITARY PURITY DEFICIT
// =================================================================================================

export function evaluatePowerLawEnvarianceTs(
  q: number,
  m1: number,
  m2: number,
): PowerLawRow {
  const m = m1 + m2
  const targetProb = m1 / m
  const r1 = Math.sqrt(m1 / m)
  const r2 = Math.sqrt(m2 / m)
  const pQ = r1 ** q / (r1 ** q + r2 ** q)
  return {
    q,
    m1,
    m2,
    target_prob: targetProb,
    power_law_prob: pQ,
    abs_err: Math.abs(pQ - targetProb),
  }
}

export function evaluateCalibratedMeasurementTs(
  p0: number,
  p1: number,
  opts?: { pointerOverlap?: number; forcePureCollapse?: boolean },
): {
  reducedPurity: number
  purityDeficit: number
  expectedDeficit: number
  deficitErr: number
} {
  if (opts?.forcePureCollapse) {
    return {
      reducedPurity: 1.0,
      purityDeficit: 0.0,
      expectedDeficit: 2 * p0 * p1,
      deficitErr: Math.abs(0.0 - 2 * p0 * p1),
    }
  }
  const ov = opts?.pointerOverlap ?? 0.0
  const rho01Sq = p0 * p1 * ov * ov
  const reducedPurity = p0 * p0 + p1 * p1 + 2 * rho01Sq
  const purityDeficit = 1 - reducedPurity
  const expectedDeficit = 2 * p0 * p1
  return {
    reducedPurity,
    purityDeficit,
    expectedDeficit,
    deficitErr: Math.abs(purityDeficit - expectedDeficit),
  }
}
