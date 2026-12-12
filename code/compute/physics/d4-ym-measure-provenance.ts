// Independent pure-TypeScript mirror for 4D D_4 Yang-Mills Measure-to-Gap Provenance,
// Z(Spin(10)) = Z_4 vs faithful Standard Model Z_6 quotient, and Xing-Bo Yuan
// (arXiv:2612.01398) D_4 transfer vs obstruction audit.
//
// Zero external dependencies, zero Math.random, strict noUncheckedIndexedAccess.

export interface BoundaryClassSpec {
  readonly class_id: number
  readonly label: string
  readonly src: 'B17' | 'S13'
  readonly dst: 'B17' | 'S13'
  readonly is_direct_hub: boolean
  readonly true_count: number
}

export interface Su2HaarQuadratureCheck {
  readonly beta: number
  readonly gl_points: number
  readonly z_haar_gl: number
  readonly z_bessel_exact: number
  readonly z_abs_diff: number
  readonly a1_haar_gl: number
  readonly a1_bessel_exact: number
  readonly a1_abs_diff: number
  readonly single_link_tv_gl: number
  readonly single_link_tv_pinsker_ub: number
  readonly haar_unit_integral_err: number
}

export interface Su3HaarQuadratureCheck {
  readonly beta: number
  readonly gl_points_per_axis: number
  readonly z_haar_gl: number
  readonly z_bars_green_exact: number
  readonly z_abs_diff: number
  readonly a1_haar_gl: number
  readonly a1_bars_green_exact: number
  readonly a1_abs_diff: number
  readonly single_link_tv_gl: number
  readonly single_link_tv_pinsker_ub: number
  readonly haar_unit_integral_err: number
}

export interface DobrushinPointProvenance {
  readonly group: string
  readonly beta: number
  readonly d0a_b17_hi: number
  readonly d0a_s13_hi: number
  readonly d00_s13_hi: number
  readonly m00_hi: number
  readonly m01_hi: number
  readonly m10_hi: number
  readonly m11_hi: number
  readonly weight_w: number
  readonly row0_weighted_hi: number
  readonly row1_weighted_hi: number
  readonly rho_hi: number
  readonly certified_contraction: boolean
  readonly mass_gap_lower_log: number
  readonly mass_gap_lower_rational: number
  readonly stability_margin_epsilon: number
  readonly det_obstruction_margin: number
  readonly universal_no_weight_contracts: boolean
}

export interface DroppedCouplingMutationResult {
  readonly class_id: number
  readonly label: string
  readonly true_count: number
  readonly mutated_count: number
  readonly soundness_predicate_passed: boolean
  readonly true_row_sum: number
  readonly mutated_row_sum: number
  readonly row_deficit: number
  readonly rejected: boolean
}

export interface Spin10CenterAudit {
  readonly spin10_center_order: number
  readonly six_divides_four: boolean
  readonly order_6_elements_in_z4: number
  readonly sm_z6_generator_order: number
  readonly weyl16_z6_trivial_count: number
  readonly color_singlet_integer_charge_count: number
  readonly quark_fractional_charge_count: number
  readonly max_charge_formula_err: number
}

export interface OrderedTraceSpectrumAudit {
  readonly representation: string
  readonly delta_k1_to_k5: readonly number[]
  readonly vanishes_through_k4: boolean
  readonly first_nonzero_degree: number | null
  readonly su2_long_root_twice_dynkin_index: number
  readonly su2_index_even: boolean
  readonly gravitational_linear_trace: number
  readonly passes_flat_torus_cubic: boolean
  readonly passes_k3_gravitational: boolean
}

export interface HjlSpectralGapPoint {
  readonly lattice: string
  readonly l: number
  readonly gauge_amp: number
  readonly max_plaq_dev: number
  readonly lambda_min_hw_sq: number
  readonly lambda_max_hw_sq: number
  readonly cond_hw_sq: number
}

export interface TrisectionAndParityAudit {
  readonly l: number
  readonly d4_cut_crossing_roots: number
  readonly d4_cut_transverse_coupled_roots: number
  readonly z4_cut_crossing_dirs: number
  readonly z4_cut_transverse_coupled_dirs: number
  readonly d4_transverse_frob_norm: number
  readonly d4_total_cut_frob_norm: number
  readonly d4_transverse_fraction: number
  readonly d4_transverse_spectral_norm: number
  readonly z4_transverse_frob_norm: number
  readonly z4_total_cut_frob_norm: number
  readonly z4_transverse_fraction: number
  readonly odd_box_l3_d4_parity_violations: number
  readonly odd_box_l5_d4_parity_violations: number
  readonly wb4_axis_reflections_violations: number
  readonly wd4_diag_plus_reflections_violations: number
  readonly wd4_diag_minus_reflections_violations: number
}

export interface D4YmMeasureProvenancePayload {
  readonly module: string
  readonly mode: string
  readonly oscillation_envelope_provenance: string
  readonly boundary_classes: readonly BoundaryClassSpec[]
  readonly b17_total_couplings: number
  readonly s13_total_couplings: number
  readonly total_boundary_couplings: number
  readonly su2_haar_quadrature: readonly Su2HaarQuadratureCheck[]
  readonly su3_haar_quadrature: readonly Su3HaarQuadratureCheck[]
  readonly dobrushin_provenance_points: readonly DobrushinPointProvenance[]
  readonly dropped_coupling_mutations_su2: readonly DroppedCouplingMutationResult[]
  readonly dropped_coupling_mutations_su3: readonly DroppedCouplingMutationResult[]
  readonly all_dropped_coupling_mutations_rejected: boolean
  readonly spin10_center_audit: Spin10CenterAudit
  readonly yuan_ordered_traces: readonly OrderedTraceSpectrumAudit[]
  readonly su2_cubed_trifundamental_factor_doublets: readonly number[]
  readonly su2_cubed_trifundamental_count: number
  readonly yuan_admissibility_limit: number
  readonly coarsened_plaq_limit: number
  readonly hjl_spectral_gap_sweep: readonly HjlSpectralGapPoint[]
  readonly free_bz_grid_n: number
  readonly free_d4_bz_min_hw_sq: number
  readonly free_d4_bz_max_hw_sq: number
  readonly free_d4_cond_hw_sq_m1: number
  readonly free_z4_bz_min_hw_sq: number
  readonly free_z4_bz_max_hw_sq: number
  readonly free_z4_cond_hw_sq_m1: number
  readonly trisection_and_parity_audit: TrisectionAndParityAudit
}

export const TRUE_D4_BOUNDARY_COUNTS: readonly [number, number, number, number, number] = [
  80, 64, 18, 2, 114,
]

export function soundBoundaryEnumerationTs(counts: readonly number[]): boolean {
  if (counts.length !== 5) return false
  for (let i = 0; i < 5; i += 1) {
    const actual = counts[i]
    const expected = TRUE_D4_BOUNDARY_COUNTS[i]
    if (actual === undefined || expected === undefined || actual < expected) {
      return false
    }
  }
  return true
}

export interface DobrushinEvaluationTs {
  readonly m00: number
  readonly m01: number
  readonly m10: number
  readonly m11: number
  readonly row0Weighted: number
  readonly row1Weighted: number
  readonly rho: number
  readonly certified: boolean
  readonly massGapLog: number
  readonly massGapRational: number
  readonly stabilityMargin: number
  readonly detObstruction: boolean
}

export function evaluateDobrushinFromIncidenceTs(
  counts: readonly number[],
  d0aB17: number,
  d0aS13: number,
  d00S13: number,
  weightW: number,
  enforceSoundness: boolean = true,
): DobrushinEvaluationTs {
  if (enforceSoundness && !soundBoundaryEnumerationTs(counts)) {
    throw new Error(`Unsound boundary coupling enumeration: [${counts.join(', ')}]`)
  }
  if (!(weightW > 0)) {
    throw new Error(`Weight w must be strictly positive, got ${weightW}`)
  }
  const c0 = counts[0] ?? 0
  const c1 = counts[1] ?? 0
  const c2 = counts[2] ?? 0
  const c3 = counts[3] ?? 0
  const c4 = counts[4] ?? 0
  const m00 = c0 * d0aB17
  const m01 = c1 * d0aB17
  const m10 = c2 * d0aS13
  const m11 = c3 * d00S13 + c4 * d0aS13
  const row0Weighted = m00 + m01 / weightW
  const row1Weighted = m10 * weightW + m11
  const rho = Math.max(row0Weighted, row1Weighted)
  const certified = rho < 1.0
  const massGapLog = certified ? -Math.log(rho) / 2.0 : 0.0
  const massGapRational = certified ? (1.0 - rho) / 2.0 : 0.0
  const stabilityMargin = certified ? (1.0 - rho) / (1.0 + Math.max(weightW, 1.0 / weightW)) : 0.0
  const detObstruction = m00 < 1.0 && m11 < 1.0 && m01 * m10 > (1.0 - m00) * (1.0 - m11)
  return {
    m00,
    m01,
    m10,
    m11,
    row0Weighted,
    row1Weighted,
    rho,
    certified,
    massGapLog,
    massGapRational,
    stabilityMargin,
    detObstruction,
  }
}

export function besselISeriesTs(n: number, x: number): number {
  const half = 0.5 * x
  const halfSq = half * half
  let term = Math.pow(half, n)
  for (let k = 1; k <= n; k += 1) term /= k
  let sum = term
  for (let m = 1; m <= 64; m += 1) {
    term *= halfSq / (m * (m + n))
    sum += term
    if (Math.abs(term) < 1e-18 * Math.max(Math.abs(sum), 1.0)) break
  }
  return sum
}

// Exact SU(2) single-link Wilson action exp((beta/2) Re Tr U) = exp(beta cos(theta)):
// Z(beta) = 2 I_1(beta) / beta, a_1(beta) = I_2(beta) / I_1(beta), Pinsker TV <= sqrt(beta a_1).
export function su2ExactHaarTs(beta: number): {
  readonly z: number
  readonly a1: number
  readonly tvPinskerUb: number
} {
  const i1 = besselISeriesTs(1, beta)
  const i2 = besselISeriesTs(2, beta)
  const z = beta > 0 ? (2.0 * i1) / beta : 1.0
  const a1 = beta > 0 ? i2 / i1 : 0.0
  return { z, a1, tvPinskerUb: Math.sqrt(beta * a1) }
}

// Exact SU(3) single-link Wilson action exp((beta/3) Re Tr U):
// Bars-Green Bessel argument is beta / 3 (NOT 2 beta / 3), Pinsker TV <= sqrt(0.75 * beta * a_1).
export function su3BarsGreenExactTs(beta: number): {
  readonly z: number
  readonly a1: number
  readonly tvPinskerUb: number
} {
  const bOver3 = beta / 3.0
  const coeff = (p: number, q: number): number => {
    const shifts: readonly [number, number, number] = [p + q, q, 0]
    let tot = 0
    for (let n = -16; n <= 16; n += 1) {
      const m = (i: number, j: number): number =>
        besselISeriesTs(Math.abs((shifts[i] ?? 0) + (j - i) + n), bOver3)
      const m00 = m(0, 0)
      const m01 = m(0, 1)
      const m02 = m(0, 2)
      const m10 = m(1, 0)
      const m11 = m(1, 1)
      const m12 = m(1, 2)
      const m20 = m(2, 0)
      const m21 = m(2, 1)
      const m22 = m(2, 2)
      tot +=
        m00 * (m11 * m22 - m12 * m21) -
        m01 * (m10 * m22 - m12 * m20) +
        m02 * (m10 * m21 - m11 * m20)
    }
    return tot
  }
  const c00 = coeff(0, 0)
  const c10 = coeff(1, 0)
  const a1 = c10 / (3.0 * c00)
  return { z: c00, a1, tvPinskerUb: Math.sqrt(0.75 * beta * a1) }
}

export function auditSpin10CenterTs(): Spin10CenterAudit {
  let order6InZ4 = 0
  for (let g = 0; g < 4; g += 1) {
    let ord = 1
    while ((ord * g) % 4 !== 0) ord += 1
    if (ord === 6) order6InZ4 += 1
  }
  let genOrd = 1
  while (!(genOrd % 3 === 0 && genOrd % 2 === 0 && genOrd % 6 === 0)) genOrd += 1

  const weyl16: readonly (readonly [number, number, number, number])[] = [
    [1, 1, 1, 1],
    [1, 1, 1, 1],
    [1, 1, 1, 1],
    [1, -1, 1, 1],
    [1, -1, 1, 1],
    [1, -1, 1, 1],
    [-4, 0, 2, 0],
    [-4, 0, 2, 0],
    [-4, 0, 2, 0],
    [2, 0, 2, 0],
    [2, 0, 2, 0],
    [2, 0, 2, 0],
    [-3, 1, 0, 1],
    [-3, -1, 0, 1],
    [6, 0, 0, 0],
    [0, 0, 0, 0],
  ]
  let z6Trivial = 0
  let singletInt = 0
  let quarkFrac = 0
  let maxErr = 0
  for (const state of weyl16) {
    const sixY = state[0]
    const twoT3 = state[1]
    const tri = state[2]
    const doub = state[3]
    if ((((2 * tri + 3 * doub + sixY) % 6) + 6) % 6 === 0) z6Trivial += 1
    const sixQ = 3 * twoT3 + sixY
    const q = sixQ / 6
    const qFormula = twoT3 / 2 + sixY / 3 / 2
    maxErr = Math.max(maxErr, Math.abs(q - qFormula))
    if (tri === 0) {
      if (((sixQ % 6) + 6) % 6 === 0) singletInt += 1
    } else if (sixQ === -4 || sixQ === -2 || sixQ === 2 || sixQ === 4) {
      quarkFrac += 1
    }
  }
  return {
    spin10_center_order: 4,
    six_divides_four: 4 % 6 === 0,
    order_6_elements_in_z4: order6InZ4,
    sm_z6_generator_order: genOrd,
    weyl16_z6_trivial_count: z6Trivial,
    color_singlet_integer_charge_count: singletInt,
    quark_fractional_charge_count: quarkFrac,
    max_charge_formula_err: maxErr,
  }
}

export function su5OrderedTraceDeltaTs(x: readonly number[], k: number): number {
  let trR = 0
  let trRbar = 0
  for (let i = 0; i < 5; i += 1) {
    const xi = x[i] ?? 0
    for (let j = i + 1; j < 5; j += 1) {
      const w = xi + (x[j] ?? 0)
      trR += Math.pow(w, k)
      trRbar += Math.pow(-w, k)
    }
    trR += Math.pow(-xi, k)
    trRbar += Math.pow(xi, k)
  }
  return trR - trRbar
}

export function u1BlindSpotAuditTs(charges: readonly number[]): {
  readonly sumCubic: number
  readonly sumLinear: number
  readonly passesFlatTorus: boolean
  readonly passesK3: boolean
} {
  let sumCubic = 0
  let sumLinear = 0
  for (const q of charges) {
    sumCubic += q * q * q
    sumLinear += q
  }
  return {
    sumCubic,
    sumLinear,
    passesFlatTorus: sumCubic === 0,
    passesK3: sumLinear === 0,
  }
}

export function d4Roots24Ts(): readonly (readonly [number, number, number, number])[] {
  const roots: [number, number, number, number][] = []
  for (let i = 0; i < 4; i += 1) {
    for (let j = i + 1; j < 4; j += 1) {
      for (const si of [-1, 1] as const) {
        for (const sj of [-1, 1] as const) {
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

export function auditD4TrisectionAndParityTs(): {
  readonly d4CutCrossing: number
  readonly d4CutTransverse: number
  readonly oddBoxL3Violations: number
  readonly wb4AxisViolations: number
  readonly wd4DiagPlusViolations: number
  readonly wd4DiagMinusViolations: number
} {
  const roots = d4Roots24Ts()
  const isEven = (v: readonly [number, number, number, number]): boolean =>
    (((v[0] + v[1] + v[2] + v[3]) % 2) + 2) % 2 === 0
  let d4CutCrossing = 0
  let d4CutTransverse = 0
  let oddBoxL3Violations = 0
  let wb4AxisViolations = 0
  let wd4DiagPlusViolations = 0
  let wd4DiagMinusViolations = 0
  for (const r of roots) {
    if (r[0] !== 0) {
      d4CutCrossing += 1
      if (r[1] !== 0 || r[2] !== 0 || r[3] !== 0) d4CutTransverse += 1
    }
    if (!isEven([3 - r[0], r[1], r[2], r[3]])) oddBoxL3Violations += 1
    for (let mu = 0; mu < 4; mu += 1) {
      const v: [number, number, number, number] = [r[0], r[1], r[2], r[3]]
      v[mu] = -(v[mu] ?? 0)
      if (!isEven(v)) wb4AxisViolations += 1
    }
    for (let mu = 0; mu < 4; mu += 1) {
      for (let nu = mu + 1; nu < 4; nu += 1) {
        const vp: [number, number, number, number] = [r[0], r[1], r[2], r[3]]
        const tmp = vp[mu] ?? 0
        vp[mu] = vp[nu] ?? 0
        vp[nu] = tmp
        if (!isEven(vp)) wd4DiagPlusViolations += 1
        const vm: [number, number, number, number] = [r[0], r[1], r[2], r[3]]
        vm[mu] = -(r[nu] ?? 0)
        vm[nu] = -(r[mu] ?? 0)
        if (!isEven(vm)) wd4DiagMinusViolations += 1
      }
    }
  }
  return {
    d4CutCrossing,
    d4CutTransverse,
    oddBoxL3Violations,
    wb4AxisViolations,
    wd4DiagPlusViolations,
    wd4DiagMinusViolations,
  }
}
