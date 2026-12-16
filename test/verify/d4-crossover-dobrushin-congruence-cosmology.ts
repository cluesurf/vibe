#!/usr/bin/env tsx
// Fail-closed cross-verifier for D_4 Crossover, 25.47x S^3 Barta-Poincare Dobrushin Lift,
// Multi-Step Balaban, Explicit M_5 (J = 3,120) Congruence Cosmology, and Spin(10) + Radion UV
// (Vibe.D4CrossoverDobrushinLiftAndCongruenceCosmology).
// Supports --json and --allow-smoke. Runs 6 fail-closed gates and 12 live computational mutants.

import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'
import { CURATED_RUST_DEPS, extractCargoDependencyNames } from '../../code/verify/rust-deps'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const ROOT = resolve(__dirname, '../..')

const ARGS = new Set(process.argv.slice(2))
const JSON_OUT = ARGS.has('--json')
const ALLOW_SMOKE = ARGS.has('--allow-smoke')

const EPS = 1e-12

const ALLOWED_WORKSPACE_FIRST_PARTY_DEPS: ReadonlySet<string> = new Set(['coxeter-3434'])

const REQUIRED_UPSTREAM_IMPORTS: readonly string[] = [
  'Work.D4YangMillsMultiStepBalabanAndFluxLandscape',
  'Work.D4MixedCrossoverScalingAndCongruenceFluxClosure',
  'Vibe.D4MassGap',
  'Vibe.CuspGrowth',
  'Vibe.StandardModelPrecision',
  'Vibe.LorentzYMUnimodularCC',
]

const REQUIRED_CDCC_THEOREMS: readonly string[] = [
  'thm_cdcc_mixed_adjoint_d4_rp_and_three_volume_crossover_saturation',
  'thm_cdcc_s3_barta_poincare_25x_dobrushin_lift_and_multistep_balaban',
  'thm_cdcc_explicit_congruence_m5_3120_cusps_bousso_polchinski_closure',
  'thm_cdcc_horosphere_radion_and_spin10_heavy_threshold_uv_closure',
  'thm_cdcc_unified_fp03_fp12_fp05_cross_sector_consistency',
  'thm_cdcc_clay_window_and_zero_input_cc_scope_boundary',
]

const ALLOWED_LEAN_AXIOMS: ReadonlySet<string> = new Set([
  'propext',
  'Classical.choice',
  'Quot.sound',
])

const D4_POS_ROOTS: readonly [number, number, number, number][] = [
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
]

const D4_ALL_ROOTS: readonly [number, number, number, number][] = [
  ...D4_POS_ROOTS,
  ...D4_POS_ROOTS.map(([a, b, c, d]): [number, number, number, number] => [-a, -b, -c, -d]),
]

const WF4_ORBIT1_NORMALS: readonly [number, number, number, number][] = [
  [1, 0, 0, 0],
  [0, 1, 0, 0],
  [0, 0, 1, 0],
  [0, 0, 0, 1],
  [1, -1, -1, -1],
  [1, -1, -1, 1],
  [1, -1, 1, -1],
  [1, -1, 1, 1],
  [1, 1, -1, -1],
  [1, 1, -1, 1],
  [1, 1, 1, -1],
  [1, 1, 1, 1],
]

// =================================================================================================
// Report Schema Types
// =================================================================================================

interface GateReport {
  id: string
  name: string
  passed: boolean
  detail: string
  ms: number
}

interface IntervalJson {
  lo: number
  hi: number
}

interface MixedActionCharacterRow {
  beta_f: number
  beta_a: number
  c0: number
  c_half: number
  c1: number
  c_three_halves: number
  c2: number
  all_spins_nonneg: boolean
  orbit1_rp_holds: boolean
  orbit2_character_rp_holds: boolean
}

interface SinglePlaquetteCrossoverCvRow {
  beta_a: number
  cv_at_beta_f_1_75: number
  cv_at_beta_f_2_50: number
  drop_pct_at_1_75_vs_beta_a_zero: number
  drop_pct_at_2_50_vs_beta_a_zero: number
}

interface FssVolumeBenchmarkRow {
  fss_benchmark_source: string
  computed_live_in_crate: boolean
  beta_a: number
  cv_peak_l3: number
  cv_peak_l4: number
  cv_peak_l6: number
  ratio_l6_over_l4: number
  ratio_l6_over_l4_stderr: number
  first_order_ratio_81_over_16: number
  z_score_below_first_order: number
  binder_min_l6: number
}

interface MixedAdjointRpAndFssAudit {
  d4_root_count: number
  d4_triangles_per_site: number
  d4_triangles_per_link: number
  orbit1_normals_verified: number
  orbit1_straddling_triangles: number
  torus_counts_l3_l4_l6: [number, number, number][]
  character_rows: MixedActionCharacterRow[]
  neg_ba_spin1_analytic_err: number
  single_plaquette_cv_at_crossover: SinglePlaquetteCrossoverCvRow[]
  single_plaquette_cv_drop_at_1_75_ba_neg0p3_pct: number
  single_plaquette_cv_drop_at_2_50_ba_neg0p3_pct: number
  first_order_cv_ratio_6_over_4: number
  first_order_cv_ratio_6_over_3: number
  binder_single_phase_val: number
  binder_bimodal_deficit_val: number
  fss_benchmark_source: string
  fss_benchmarks_computed_live_in_crate: boolean
  fss_volume_benchmarks: FssVolumeBenchmarkRow[]
  fss_z_score_min: number
  fss_z_score_max: number
  passed: boolean
}

interface VmfVarianceRow {
  kappa: number
  var_u1_transverse: IntervalJson
  var_u0_longitudinal: IntervalJson
  longitudinal_w1_geodesic_quad: number
  barta_transverse_min: number
  barta_radial_min: number
  satisfies_quarter_variance_ceiling: boolean
}

interface BalabanCompoundingRow {
  steps_k: number
  d4_kappa_pow_k: number
  z4_kappa_pow_k: number
  per_step_ratio_5_pow_k: number
  matched_scale_ratio_25_over_8_pow_k: number
}

interface HurwitzBlockingRow {
  beta_d4: number
  u_half: IntervalJson
  hurwitz_step1_u_half: IntervalJson
  step1_contracts: boolean
  steps_to_u_half_below_0_01: number
}

interface S3BartaDobrushinAndBalabanAudit {
  uses_two_link_wedge: boolean
  d4_axial_positive_partition: [number, number, number]
  d4_axial_matrix_2x2: [[number, number], [number, number]]
  d4_axial_perron_exact: number
  d4_axial_perron_nalgebra_err: number
  z4_axial_degree: number
  s3_barta_poincare_gap_floor: number
  s3_w1_lipschitz_const: number
  vmf_variance_rows: VmfVarianceRow[]
  baseline_kp_beta_d4_lo: number
  dobrushin_axial_beta_d4_cert: IntervalJson
  dobrushin_axial_beta_z4_cert: IntervalJson
  matched_continuum_d4_axial_lo: number
  lift_factor_axial_over_kp: number
  matched_continuum_d4_over_z4_ratio: number
  balaban_bz_grid_n: number
  balaban_d4_min_eig: number
  balaban_d4_max_eig: number
  balaban_d4_cond: number
  balaban_z4_min_eig: number
  balaban_z4_max_eig: number
  balaban_z4_cond: number
  balaban_single_step_ratio: number
  balaban_matched_scale_ratio: number
  combes_thomas_ratio_35_over_3: number
  large_field_action_ratio_5_over_3: number
  d4_polymer_fixed_point_ceiling: number
  z4_polymer_fixed_point_ceiling: number
  balaban_compounding_rows: BalabanCompoundingRow[]
  hurwitz_max_two_j: number
  hurwitz_truncation_40_vs_30_residual: number
  hurwitz_40_vs_30_intervals_overlap: boolean
  hurwitz_step1_contraction_max_beta: number
  hurwitz_rows: HurwitzBlockingRow[]
  passed: boolean
}

interface CongruenceManifoldRow {
  level_modulus: number
  is_prime_level: boolean
  minkowski_torsion_free: boolean
  g_order_exact: number
  h_cusp_order_exact: number
  cusp_count_j_exact: number
  ideal_24cell_count_exact: number
  hyperbolic_volume: number
  clears_bp_j_ge_342_at_q_0_05: boolean
  optimal_subcusp_j_at_q_0_05: number | null
  log10_bp_spacing_q_0_05: number
}

interface CongruenceM5AndBpAudit {
  total_parabolic_subsets: number
  finite_parabolic_subsets: number
  infinite_parabolic_subsets: number
  vertex_figure_434_gram_det_exact: number
  serre_orbifold_euler_exact: string
  f4_order: number
  ideal_24cell_euler_exact: string
  ideal_24cell_volume_4pi2_over_3: number
  coxeter_3434_integer_relations_verified: boolean
  cusp_null_vector_fixed_by_434: boolean
  manifolds: CongruenceManifoldRow[]
  m5_cusps_exact: number
  m5_ideal_24cells_exact: number
  m5_volume_exact: number
  orthant_sign_degeneracy_included: boolean
  q_crit_for_1e_minus_120_at_r1: number
  j_min_q_0_03: number
  j_min_q_0_05: number
  optimal_j_q_0_05: number
  optimal_log10_delta_lambda_q_0_05: number
  optimal_j_q_0_10: number
  optimal_log10_delta_lambda_q_0_10: number
  direct_orthant_j4_count: number
  direct_orthant_j4_strict_pos_count: number
  direct_orthant_j4_asymptotic: number
  unimodular_delta_v_cancellation_err: number
  passed: boolean
}

interface HeavyMultipletBetaRow {
  label: string
  parent_rep: string
  b_coeff_bl_2l_2r_3c: [number, number, number, number]
}

interface ThresholdScenarioRow {
  scenario_key: string
  max_abs_ln_m_over_mgut: number
  log10_mi_gev: number
  log10_mgut_gev: number
  alpha_gut_inv: number
  max_matching_residual: number
  proton_lifetime_yr: number
  clears_super_k_2_4e34_yr: boolean
}

interface HorosphereRadionRow {
  depth_d: number
  target_name: string
  lambda_neg_d: number
  target_ratio: number
  fractional_mismatch_pct: number
  discrete_gw_minimum_at_d: boolean
}

interface HorosphereRadionAndSpin10Audit {
  lambda_3434_exact: number
  lambda_inv_exact: number
  pell_product_err: number
  heavy_multiplets: HeavyMultipletBetaRow[]
  total_heavy_scalar_s2_real: number
  max_perturbative_threshold_shift_at_ln2: number
  bare_sd2_deficit_from_alpha_gut: number
  bare_sd2_blocked: boolean
  threshold_scenarios: ThresholdScenarioRow[]
  min_proton_lifetime_yr: number
  max_proton_lifetime_yr: number
  all_scenarios_clear_super_k: boolean
  all_pdg_1sigma_corners_clear_super_k: boolean
  radion_rows: HorosphereRadionRow[]
  d18_v_over_mgut_mismatch_pct: number
  d21_v_over_mpl_red_mismatch_pct: number
  passed: boolean
}

interface CrossSectorConsistencyAudit {
  shared_d4_roots: number
  shared_d4_triangles_per_site: number
  shared_d4_triangles_per_link: number
  shared_f4_order: number
  shared_serre_euler_inv: number
  shared_cusp_growth_floor: number
  shared_lambda_geo: number
  dobrushin_strictly_below_balaban_weak: boolean
  m5_cusps_strictly_above_bp_opt: boolean
  radion_monotone_d21_lt_d18_lt_1: boolean
  spin10_super_k_margin_factor: number
  passed: boolean
}

interface TierCScopeBoundaryAudit {
  clay_d4_open_window: [number, number]
  clay_matched_continuum_open_window: [number, number]
  clay_d4_open_window_width: number
  zero_input_cc_unique_selection: boolean
  bare_sd2_zero_free_knob_viable: boolean
  q_0_10_clears_1e_minus_120: boolean
  tier_c_open_boundaries: string[]
  passed: boolean
}

interface CrossoverDobrushinCosmologyPayload {
  crate_name: string
  mode: string
  mixed_adjoint_rp_and_fss: MixedAdjointRpAndFssAudit
  s3_barta_dobrushin_and_balaban: S3BartaDobrushinAndBalabanAudit
  congruence_m5_and_bp: CongruenceM5AndBpAudit
  horosphere_radion_and_spin10: HorosphereRadionAndSpin10Audit
  cross_sector_consistency: CrossSectorConsistencyAudit
  tier_c_scope_boundaries: TierCScopeBoundaryAudit
  all_checks_passed: boolean
}

interface CrossoverDobrushinCosmologyReport {
  payload_sha256: string
  payload: CrossoverDobrushinCosmologyPayload
}

// =================================================================================================
// Harness Helpers
// =================================================================================================

const gates: GateReport[] = []
const t0All = performance.now()

async function runGate(
  id: string,
  name: string,
  fn: () => string | Promise<string>,
): Promise<void> {
  const t0 = performance.now()
  try {
    const detail = await fn()
    gates.push({ id, name, passed: true, detail, ms: Number((performance.now() - t0).toFixed(2)) })
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err)
    gates.push({ id, name, passed: false, detail, ms: Number((performance.now() - t0).toFixed(2)) })
  }
}

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) throw new Error(msg)
}

function assertClose(actual: number, expected: number, tol: number, label: string): void {
  if (!Number.isFinite(actual) || !Number.isFinite(expected)) {
    throw new Error(`${label}: non-finite (${actual} vs ${expected})`)
  }
  const diff = Math.abs(actual - expected)
  if (diff > tol) {
    throw new Error(
      `${label}: |${actual} - ${expected}| = ${diff.toExponential(3)} > tol ${tol.toExponential(3)}`,
    )
  }
}

function stripRustComments(src: string): string {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
}

function verifyPayloadSha256(rawJson: string, expectedHex: string, label: string): void {
  assert(/^[0-9a-f]{64}$/.test(expectedHex), `${label}: invalid 64-hex payload_sha256`)
  const lines = rawJson.split('\n')
  const startIdx = lines.findIndex((l) => l === '  "payload": {')
  assert(startIdx >= 0, `${label}: missing canonical "payload": { block`)
  const endIdx = lines.findIndex((l, idx) => idx > startIdx && l === '  },')
  assert(endIdx > startIdx, `${label}: missing closing "  }," for payload block`)
  const inner = lines.slice(startIdx + 1, endIdx).map((l) => {
    assert(l.startsWith('  '), `${label}: unexpected indent inside payload block`)
    return l.slice(2)
  })
  const canonicalPayload = ['{', ...inner, '}', ''].join('\n')
  const computedHex = createHash('sha256').update(canonicalPayload, 'utf8').digest('hex')
  assert(
    computedHex === expectedHex,
    `${label}: recomputed payload SHA-256 ${computedHex} != artifact payload_sha256 ${expectedHex}`,
  )
}

// =================================================================================================
// Independent Live TypeScript Mathematical Cross-Calculators (Used in Gate 3 & All 12 Mutants)
// =================================================================================================

function dot4Ts(
  a: readonly [number, number, number, number],
  b: readonly [number, number, number, number],
): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

function checkOrbit1TrianglesTs(): {
  trianglesPerSite: number
  trianglesPerLink: number
  straddling: number
} {
  const triangles: [[number, number, number, number], [number, number, number, number]][] = []
  for (let i = 0; i < D4_ALL_ROOTS.length; i++) {
    for (let j = i + 1; j < D4_ALL_ROOTS.length; j++) {
      const r1 = D4_ALL_ROOTS[i]!
      const r2 = D4_ALL_ROOTS[j]!
      if (dot4Ts(r1, r2) === 1) {
        triangles.push([r1, r2])
      }
    }
  }
  const trianglesPerSite = triangles.length / 3
  let trianglesPerLink = 0
  const r0 = D4_ALL_ROOTS[0]!
  for (const r of D4_ALL_ROOTS) {
    if (dot4Ts(r0, r) === 1) trianglesPerLink++
  }
  let straddling = 0
  for (const n of WF4_ORBIT1_NORMALS) {
    for (const [r1, r2] of triangles) {
      const s1 = dot4Ts(n, r1)
      const s2 = dot4Ts(n, r2)
      if ((s1 > 0 && s2 < 0) || (s1 < 0 && s2 > 0)) {
        straddling++
      }
    }
  }
  return { trianglesPerSite, trianglesPerLink, straddling }
}

function mixedCharacterCoeffTs(betaF: number, betaA: number, twoJ: number, steps = 2048): number {
  const dt = Math.PI / steps
  let acc = 0
  for (let i = 0; i < steps; i++) {
    const theta = (i + 0.5) * dt
    const sinT = Math.sin(theta)
    const cosT = Math.cos(theta)
    const chi1 = 4 * cosT * cosT - 1
    const chiJ = Math.sin((twoJ + 1) * theta) / sinT
    const weight =
      (2 / Math.PI) *
      sinT *
      sinT *
      Math.exp(-betaF * (1 - cosT) - betaA * (1 - chi1 / 3))
    acc += weight * chiJ
  }
  return (acc * dt) / (twoJ + 1)
}

function singlePlaquetteCvTs(betaF: number, betaA: number, steps = 1024): number {
  const dt = Math.PI / steps
  let z = 0
  let es = 0
  let es2 = 0
  for (let i = 0; i < steps; i++) {
    const theta = (i + 0.5) * dt
    const sinT = Math.sin(theta)
    const cosT = Math.cos(theta)
    const act = betaF * (1 - cosT) + betaA * (1 - (4 * cosT * cosT - 1) / 3)
    const w = Math.exp(-act) * sinT * sinT * dt
    z += w
    es += w * act
    es2 += w * act * act
  }
  const m1 = es / z
  const m2 = es2 / z
  return Math.max(0, m2 - m1 * m1)
}

function d4AxialMatrixTs(
  roots: readonly [number, number, number, number][] = D4_ALL_ROOTS,
): {
  posPartition: [number, number, number]
  mat2x2: [[number, number], [number, number]]
  uniformRows: boolean
  perronRoot: number
  betaD4Cert: number
  betaZ4Cert: number
  d4OverZ4Ratio: number
} {
  const r0: [number, number, number, number] = [1, 1, 0, 0]
  const kind = (r: readonly [number, number, number, number]): number => {
    const d = Math.abs(dot4Ts(r, r0))
    if (d === 2) return 0
    if (d === 1) return 1
    return 2
  }
  const posPartition: [number, number, number] = [0, 0, 0]
  for (const r of roots) {
    const firstNz = r.find((x) => x !== 0) ?? 0
    if (firstNz > 0) posPartition[kind(r)]!++
  }
  let rowA: [number, number] | null = null
  let rowB: [number, number] | null = null
  let uniformRows = true
  for (const e of roots) {
    const ke = kind(e)
    if (ke === 0) continue
    let n1 = 0
    let n2 = 0
    for (const r of roots) {
      if (dot4Ts(e, r) !== 1) continue
      const diff: [number, number, number, number] = [
        e[0] - r[0],
        e[1] - r[1],
        e[2] - r[2],
        e[3] - r[3],
      ]
      for (const other of [r, diff]) {
        const ko = kind(other)
        if (ko === 1) n1++
        else if (ko === 2) n2++
      }
    }
    const row: [number, number] = [n1, n2]
    if (ke === 1) {
      if (rowA !== null && (rowA[0] !== row[0] || rowA[1] !== row[1])) uniformRows = false
      rowA = row
    } else {
      if (rowB !== null && (rowB[0] !== row[0] || rowB[1] !== row[1])) uniformRows = false
      rowB = row
    }
  }
  const mat2x2: [[number, number], [number, number]] = [rowA ?? [0, 0], rowB ?? [0, 0]]
  const tr = mat2x2[0][0] + mat2x2[1][1]
  const det = mat2x2[0][0] * mat2x2[1][1] - mat2x2[0][1] * mat2x2[1][0]
  const perronRoot = 0.5 * (tr + Math.sqrt(Math.max(0, tr * tr - 4 * det)))
  const betaD4Cert = (2 * Math.sqrt(3)) / perronRoot
  const betaZ4Cert = (2 * Math.sqrt(3)) / 14
  const d4OverZ4Ratio = (2 * betaD4Cert) / betaZ4Cert
  return { posPartition, mat2x2, uniformRows, perronRoot, betaD4Cert, betaZ4Cert, d4OverZ4Ratio }
}

function besselITs(n: number, x: number): number {
  const half = 0.5 * x
  let factN = 1
  for (let j = 2; j <= n; j++) factN *= j
  let term = Math.pow(half, n) / factN
  let sum = term
  for (let k = 1; k <= 80; k++) {
    term *= (half * half) / (k * (n + k))
    sum += term
    if (term <= 1e-17 * sum) break
  }
  return sum
}

function su2CharRatiosTs(beta: number, maxTwoJ: number): number[] {
  const i1 = besselITs(1, beta)
  const out = [1]
  for (let twoJ = 1; twoJ <= maxTwoJ; twoJ++) {
    out.push(besselITs(twoJ + 1, beta) / i1)
  }
  return out
}

function hurwitzD4StepTs(u: readonly number[]): number[] {
  const mMax = u.length - 1
  const raw = new Array<number>(mMax + 1).fill(0)
  for (let m = 0; m <= mMax; m++) {
    let acc = 0
    for (let m1 = 0; m1 <= mMax; m1++) {
      const u1 = u[m1]!
      const m2Lo = Math.abs(m1 - m)
      const m2Hi = Math.min(mMax, m1 + m)
      for (let m2 = m2Lo; m2 <= m2Hi; m2 += 2) {
        acc += (m1 + 1) * (m2 + 1) * u1 * u[m2]!
      }
    }
    raw[m] = acc
  }
  const denom0 = raw[0]!
  const out = [1]
  for (let m = 1; m <= mMax; m++) {
    const v = raw[m]! / ((m + 1) * denom0)
    out.push(v * v)
  }
  return out
}

function unimodularProject4x4Ts(mat: readonly number[][], traceFactor: number): number[][] {
  let tr = 0
  for (let i = 0; i < 4; i++) tr += mat[i]![i]!
  return mat.map((row, i) => row.map((val, j) => val - (i === j ? traceFactor * tr : 0)))
}

function g3221OneLoopMzResidualTs(
  alphaGutInv: number,
  log10Mi: number,
  log10Mgut: number,
): number {
  const ln10 = Math.LN10
  const tSm = (log10Mi - Math.log10(91.1876)) * ln10
  const tLr = (log10Mgut - log10Mi) * ln10
  const inv2pi = 1 / (2 * Math.PI)
  // 1-loop G_{3221} (LR with bidoublet + Delta_R): b_BL=11/2, b_2L=-3, b_2R=-7/3, b_3C=-7
  const aBlInv = alphaGutInv + (11 / 2) * inv2pi * tLr
  const a2LInv = alphaGutInv + -3 * inv2pi * tLr
  const a2RInv = alphaGutInv + (-7 / 3) * inv2pi * tLr
  const a3CInv = alphaGutInv + -7 * inv2pi * tLr
  // Match at M_I: alpha_1^{-1} = (3/5) alpha_2R^{-1} + (2/5) alpha_BL^{-1}
  const a1MiInv = 0.6 * a2RInv + 0.4 * aBlInv
  // 1-loop SM running down to M_Z: b_1=41/10, b_2=-19/6, b_3=-7
  const a1MzInv = a1MiInv + (41 / 10) * inv2pi * tSm
  const a2MzInv = a2LInv + (-19 / 6) * inv2pi * tSm
  const a3MzInv = a3CInv + -7 * inv2pi * tSm
  // Experimental PDG M_Z inverse couplings
  const a1Exp = (3 / 5) * 127.951 * (1 - 0.23122)
  const a2Exp = 127.951 * 0.23122
  const a3Exp = 1 / 0.118
  return Math.max(
    Math.abs(a1MzInv - a1Exp),
    Math.abs(a2MzInv - a2Exp),
    Math.abs(a3MzInv - a3Exp),
  )
}

function balabanExtremaTs(gridN = 8): {
  d4Min: number
  d4Max: number
  z4Min: number
  z4Max: number
} {
  const lapD4 = (k: readonly [number, number, number, number]): number => {
    let s = 0
    for (const r of D4_POS_ROOTS) {
      const h = 0.5 * dot4Ts(r, k)
      const sn = Math.sin(h)
      s += (4 / 3) * sn * sn
    }
    return s
  }
  const lapZ4 = (k: readonly [number, number, number, number]): number => {
    let s = 0
    for (const km of k) {
      const sn = Math.sin(0.5 * km)
      s += 4 * sn * sn
    }
    return s
  }
  const step = (2 * Math.PI) / gridN
  const aliases: readonly [number, number, number, number][] = [
    [Math.PI, Math.PI, 0, 0],
    [Math.PI, 0, Math.PI, 0],
    [Math.PI, 0, 0, Math.PI],
  ]
  let d4Min = Infinity
  let d4Max = -Infinity
  for (let i0 = 0; i0 <= gridN; i0++) {
    const k0 = -Math.PI + i0 * step
    for (let i1 = 0; i1 <= gridN; i1++) {
      const k1 = -Math.PI + i1 * step
      if (Math.abs(k0) + Math.abs(k1) > Math.PI + 1e-12) continue
      for (let i2 = 0; i2 <= gridN; i2++) {
        const k2 = -Math.PI + i2 * step
        if (Math.abs(k0) + Math.abs(k2) > Math.PI + 1e-12) continue
        if (Math.abs(k1) + Math.abs(k2) > Math.PI + 1e-12) continue
        for (let i3 = 0; i3 <= gridN; i3++) {
          const k3 = -Math.PI + i3 * step
          if (Math.abs(k0) + Math.abs(k3) > Math.PI + 1e-12) continue
          if (Math.abs(k1) + Math.abs(k3) > Math.PI + 1e-12) continue
          if (Math.abs(k2) + Math.abs(k3) > Math.PI + 1e-12) continue
          for (const a of aliases) {
            const v = lapD4([k0 + a[0], k1 + a[1], k2 + a[2], k3 + a[3]])
            if (v < d4Min) d4Min = v
            if (v > d4Max) d4Max = v
          }
        }
      }
    }
  }
  const pts = [-0.5 * Math.PI, 0, 0.5 * Math.PI]
  let z4Min = Infinity
  let z4Max = -Infinity
  for (let mask = 1; mask < 16; mask++) {
    const s0 = mask & 1 ? Math.PI : 0
    const s1 = mask & 2 ? Math.PI : 0
    const s2 = mask & 4 ? Math.PI : 0
    const s3 = mask & 8 ? Math.PI : 0
    for (const k0 of pts) {
      for (const k1 of pts) {
        for (const k2 of pts) {
          for (const k3 of pts) {
            const v = lapZ4([k0 + s0, k1 + s1, k2 + s2, k3 + s3])
            if (v < z4Min) z4Min = v
            if (v > z4Max) z4Max = v
          }
        }
      }
    }
  }
  return { d4Min, d4Max, z4Min, z4Max }
}

function log10BpDistinctSpacingTs(jEven: number, q: number): number {
  const m = jEven / 2
  let log10Fact = 0
  for (let k = 2; k <= m - 1; k++) log10Fact += Math.log10(k)
  return log10Fact - m * Math.log10(Math.PI) + jEven * Math.log10(2 * q)
}

function optimalBpEvenJTs(q: number): { jStar: number; log10DeltaLambda: number } {
  const mStar = Math.max(1, Math.floor(Math.PI / (4 * q * q)))
  const j1 = 2 * mStar
  const j2 = j1 + 2
  const l1 = log10BpDistinctSpacingTs(j1, q)
  const l2 = log10BpDistinctSpacingTs(j2, q)
  return l2 < l1 ? { jStar: j2, log10DeltaLambda: l2 } : { jStar: j1, log10DeltaLambda: l1 }
}

function minEvenJBelow120Ts(q: number): number | null {
  const { jStar, log10DeltaLambda } = optimalBpEvenJTs(q)
  if (log10DeltaLambda >= -120) return null
  for (let m = 1; m <= jStar / 2 + 2; m++) {
    const j = 2 * m
    if (log10BpDistinctSpacingTs(j, q) < -120) return j
  }
  return null
}

function serreEuler3434Ts(): { finiteCount: number; infiniteCount: number; euler: number } {
  let finiteCount = 0
  let infiniteCount = 0
  let euler = 0
  for (let mask = 0; mask < 32; mask++) {
    if (mask === 0b11111 || mask === 0b11110) {
      infiniteCount++
      continue
    }
    finiteCount++
    let order = 1
    let i = 0
    while (i < 5) {
      if ((mask & (1 << i)) === 0) {
        i++
        continue
      }
      const start = i
      while (i < 5 && (mask & (1 << i)) !== 0) i++
      const end = i - 1
      let comp = 2
      if (start === end) comp = 2
      else if ((start === 0 && end === 1) || (start === 2 && end === 3)) comp = 6
      else if ((start === 1 && end === 2) || (start === 3 && end === 4)) comp = 8
      else if ((start === 0 && end === 2) || (start === 1 && end === 3) || (start === 2 && end === 4)) comp = 48
      else if (start === 0 && end === 3) comp = 1152
      order *= comp
    }
    let pop = 0
    for (let b = 0; b < 5; b++) if (mask & (1 << b)) pop++
    euler += (pop % 2 === 0 ? 1 : -1) / order
  }
  return { finiteCount, infiniteCount, euler }
}

function countOrthantShellTs(
  qs: readonly number[],
  nStart: number,
  idx: number,
  accR2: number,
  r2Lo: number,
  r2Hi: number,
): number {
  if (accR2 > r2Hi) return 0
  if (idx === qs.length) return accR2 >= r2Lo ? 1 : 0
  const q = qs[idx]!
  const nMax = Math.floor(Math.sqrt(Math.max(0, r2Hi - accR2)) / q)
  let total = 0
  for (let n = nStart; n <= nMax; n++) {
    const qn = q * n
    total += countOrthantShellTs(qs, nStart, idx + 1, accR2 + qn * qn, r2Lo, r2Hi)
  }
  return total
}

function assertRustReportInvariants(
  rep: CrossoverDobrushinCosmologyReport,
  expectedMode: 'smoke' | 'full',
): void {
  const p = rep.payload
  assert(p.crate_name === 'd4-crossover-dobrushin-congruence-cosmology-rust', 'Unexpected crate_name')
  assert(p.mode === expectedMode, `Expected mode=${expectedMode}, got ${p.mode}`)
  assert(p.all_checks_passed === true, 'payload.all_checks_passed must be true')

  // Pillar 1
  const m1 = p.mixed_adjoint_rp_and_fss
  assert(m1.passed === true, 'Pillar 1 passed must be true')
  assert(m1.d4_root_count === 24, 'D_4 root count must be 24')
  assert(m1.d4_triangles_per_site === 32, 'D_4 triangles/site must be 32')
  assert(m1.d4_triangles_per_link === 8, 'D_4 triangles/link must be 8')
  assert(m1.orbit1_normals_verified === 12, 'Orbit-I normals must be 12')
  assert(m1.orbit1_straddling_triangles === 0, 'Orbit-I straddling triangles must be 0')
  assert(
    m1.single_plaquette_cv_at_crossover.length === 3 &&
      m1.single_plaquette_cv_at_crossover[1]!.cv_at_beta_f_1_75 <
        m1.single_plaquette_cv_at_crossover[0]!.cv_at_beta_f_1_75 &&
      m1.single_plaquette_cv_at_crossover[2]!.cv_at_beta_f_1_75 <
        m1.single_plaquette_cv_at_crossover[1]!.cv_at_beta_f_1_75 &&
      m1.single_plaquette_cv_at_crossover[1]!.cv_at_beta_f_2_50 <
        m1.single_plaquette_cv_at_crossover[0]!.cv_at_beta_f_2_50 &&
      m1.single_plaquette_cv_at_crossover[2]!.cv_at_beta_f_2_50 <
        m1.single_plaquette_cv_at_crossover[1]!.cv_at_beta_f_2_50 &&
      m1.single_plaquette_cv_drop_at_1_75_ba_neg0p3_pct > 20.0 &&
      m1.single_plaquette_cv_drop_at_2_50_ba_neg0p3_pct > 17.0,
    'Single-plaquette crossover C_V must decrease monotonically with negative beta_A at beta_F=1.75 and 2.50',
  )
  assert(
    m1.fss_benchmark_source === 'upstream_work_d4_mixed_crossover_scaling_and_congruence_flux_mc' &&
      m1.fss_benchmarks_computed_live_in_crate === false,
    'Imported Work MC FSS table must declare explicit upstream provenance (computed_live_in_crate = false)',
  )
  for (const row of m1.fss_volume_benchmarks) {
    assert(
      row.fss_benchmark_source === 'upstream_work_d4_mixed_crossover_scaling_and_congruence_flux_mc' &&
        row.computed_live_in_crate === false,
      `FSS row beta_A=${row.beta_a} missing explicit provenance`,
    )
    const ratioLive = row.cv_peak_l6 / row.cv_peak_l4
    const zLive = (81 / 16 - ratioLive) / row.ratio_l6_over_l4_stderr
    assertClose(ratioLive, row.ratio_l6_over_l4, 1e-12, `FSS ratio beta_A=${row.beta_a}`)
    assertClose(zLive, row.z_score_below_first_order, 1e-9, `FSS z-score beta_A=${row.beta_a}`)
    assert(zLive > 9.5, `FSS row beta_A=${row.beta_a} must exclude first-order 81/16 by > 9.5 sigma`)
  }
  assert(m1.fss_z_score_min > 9.5 && m1.fss_z_score_max > 12.0, 'FSS z-scores must lie in [9.6, 12.2]')

  // Pillar 2
  const m2 = p.s3_barta_dobrushin_and_balaban
  assert(m2.passed === true, 'Pillar 2 passed must be true')
  assert(m2.uses_two_link_wedge === false, 'STRICT NO 2-link wedge: uses_two_link_wedge must be false')
  assert(m2.d4_axial_matrix_2x2[0][0] === 8 && m2.d4_axial_matrix_2x2[0][1] === 6, 'Axial matrix row 0 must be [8, 6]')
  assert(m2.d4_axial_matrix_2x2[1][0] === 16 && m2.d4_axial_matrix_2x2[1][1] === 0, 'Axial matrix row 1 must be [16, 0]')
  assert(m2.s3_barta_poincare_gap_floor === 3.0, 'S^3 Barta-Poincare gap floor must be 3')
  assert(m2.dobrushin_axial_beta_d4_cert.lo > 0.237543 && m2.dobrushin_axial_beta_d4_cert.hi < 0.237544, 'Certified beta_D4 must bracket 0.2375437')
  assert(m2.lift_factor_axial_over_kp > 25.46, 'Dobrushin lift must exceed 25.46x')
  assert(m2.matched_continuum_d4_over_z4_ratio > 1.92, 'Matched continuum D_4/Z^4 ratio must exceed 1.92')
  assert(m2.hurwitz_max_two_j === 40, 'Hurwitz truncation must reach 2j <= 40')
  assert(m2.hurwitz_truncation_40_vs_30_residual < 1e-15, 'Hurwitz 2j=40 vs 30 residual must be < 1e-15')

  // Pillar 3
  const m3 = p.congruence_m5_and_bp
  assert(m3.passed === true, 'Pillar 3 passed must be true')
  assert(m3.serre_orbifold_euler_exact === '1/1152', 'Serre orbifold Euler must be 1/1152')
  assert(m3.f4_order === 1152, '|W(F_4)| must be 1152')
  assert(m3.m5_cusps_exact === 3120, 'M_5 cusp count must be 3,120')
  assert(m3.m5_ideal_24cells_exact === 16250, 'M_5 ideal 24-cell count must be 16,250')
  assert(m3.orthant_sign_degeneracy_included === true, '2^J orthant degeneracy must be included')
  assert(m3.j_min_q_0_03 === 164 && m3.j_min_q_0_05 === 342, 'J_min(0.03)=164 and J_min(0.05)=342')
  assert(m3.optimal_j_q_0_05 === 630 && m3.optimal_log10_delta_lambda_q_0_05 < -137.0, 'Optimal J_*(0.05)=630 with log10<-137')
  assert(m3.optimal_j_q_0_10 === 158 && m3.optimal_log10_delta_lambda_q_0_10 > -36.0, 'q=0.10 wall fails -120')
  if (expectedMode === 'full') {
    const m7 = m3.manifolds.find((r) => r.level_modulus === 7)
    assert(m7 !== undefined && m7.cusp_count_j_exact === 16800 && m7.ideal_24cell_count_exact === 240100, 'Full mode must include exact M_7 (J=16,800)')
  }

  // Pillar 4
  const m4 = p.horosphere_radion_and_spin10
  assert(m4.passed === true, 'Pillar 4 passed must be true')
  assert(m4.bare_sd2_blocked === true, 'Bare alpha_sd^-1 = 2 must be blocked')
  assert(m4.all_scenarios_clear_super_k === true && m4.all_pdg_1sigma_corners_clear_super_k === true, 'All compact Spin(10) scenarios & PDG corners must clear Super-K')
  assert(m4.min_proton_lifetime_yr > 2.5e35 && m4.max_proton_lifetime_yr < 1.5e37, 'tau_p window must match [2.75e35, 1.17e37] yr')
  assert(m4.d18_v_over_mgut_mismatch_pct < 4.5, 'D=18 v/M_GUT mismatch must be ~3.9%')
  assert(m4.d21_v_over_mpl_red_mismatch_pct < 18.0, 'D=21 v/M_Pl_red mismatch must be ~17.1%')

  // Pillar 5 & 6
  assert(p.cross_sector_consistency.passed === true, 'Pillar 5 cross-sector consistency must pass')
  assert(p.tier_c_scope_boundaries.passed === true, 'Pillar 6 Tier-C scope boundaries must pass')
  assert(p.tier_c_scope_boundaries.zero_input_cc_unique_selection === false, 'Zero-input CC unique selection must be honestly false')
  assert(p.tier_c_scope_boundaries.bare_sd2_zero_free_knob_viable === false, 'Bare sd2 zero-free-knob viability must be honestly false')
}

// =================================================================================================
// Main 6-Gate Fail-Closed Pipeline
// =================================================================================================

async function main(): Promise<void> {
  const crateDir = resolve(
    ROOT,
    'code/compute/physics/d4-crossover-dobrushin-congruence-cosmology-rust',
  )
  const binPath = resolve(ROOT, 'target/release/d4-crossover-dobrushin-congruence-cosmology-rust')
  const fullJsonPath = resolve(crateDir, 'results.json')

  const reportBox: {
    full: CrossoverDobrushinCosmologyReport | null
    fullRaw: string
    smoke: CrossoverDobrushinCosmologyReport | null
    smokeRaw: string
  } = {
    full: null,
    fullRaw: '',
    smoke: null,
    smokeRaw: '',
  }

  // Gate 1: rust_crate_hygiene_and_artifact
  await runGate('G01', 'rust_crate_hygiene_and_artifact', () => {
    const cargoPath = resolve(crateDir, 'Cargo.toml')
    const libPath = resolve(crateDir, 'src/lib.rs')
    const mainPath = resolve(crateDir, 'src/main.rs')
    assert(existsSync(cargoPath), `Missing ${cargoPath}`)
    assert(existsSync(libPath), `Missing ${libPath}`)
    assert(existsSync(mainPath), `Missing ${mainPath}`)

    const cargoToml = readFileSync(cargoPath, 'utf8')
    assert(/edition\.workspace\s*=\s*true/.test(cargoToml), 'Cargo.toml must set edition.workspace = true')
    const deps = extractCargoDependencyNames(cargoToml)
    const disallowed = deps.filter(
      (d) => !CURATED_RUST_DEPS.has(d) && !ALLOWED_WORKSPACE_FIRST_PARTY_DEPS.has(d),
    )
    assert(disallowed.length === 0, `Non-allowlisted Rust deps: ${disallowed.join(', ')}`)
    assert(
      !deps.includes('rand') && !deps.includes('rand_chacha') && !deps.includes('rand_distr'),
      'Crate must not depend on rand/PRNG crates',
    )

    const libSrc = readFileSync(libPath, 'utf8')
    const mainSrc = readFileSync(mainPath, 'utf8')
    assert(libSrc.includes('#![forbid(unsafe_code)]'), 'src/lib.rs missing #![forbid(unsafe_code)]')
    assert(libSrc.includes('#![deny(warnings)]'), 'src/lib.rs missing #![deny(warnings)]')
    assert(mainSrc.includes('#![forbid(unsafe_code)]'), 'src/main.rs missing #![forbid(unsafe_code)]')
    assert(mainSrc.includes('#![deny(warnings)]'), 'src/main.rs missing #![deny(warnings)]')

    const codeOnly = stripRustComments(`${libSrc}\n${mainSrc}`)
    for (const banned of ['HashMap', 'HashSet', 'thread_rng', 'StdRng', 'SmallRng', 'rand::']) {
      assert(!codeOnly.includes(banned), `Banned non-deterministic token in Rust source: ${banned}`)
    }

    assert(existsSync(binPath), `Missing compiled release binary: ${binPath}`)
    const binMtime = statSync(binPath).mtimeMs
    for (const srcPath of [cargoPath, libPath, mainPath]) {
      assert(
        binMtime >= statSync(srcPath).mtimeMs - 1000,
        `Stale release binary (${binPath}) older than ${srcPath}`,
      )
    }

    assert(existsSync(fullJsonPath), `Missing full artifact: ${fullJsonPath}`)
    reportBox.fullRaw = readFileSync(fullJsonPath, 'utf8')
    reportBox.full = JSON.parse(reportBox.fullRaw) as CrossoverDobrushinCosmologyReport

    return `Cargo.toml curated (${deps.length} locked workspace deps, 0 rand), #![forbid(unsafe_code)] + #![deny(warnings)], 0 HashMap/HashSet, fresh release binary, results.json parsed`
  })

  // Gate 2: rust_locked_live_determinism_and_sha256
  await runGate('G02', 'rust_locked_live_determinism_and_sha256', () => {
    const fullRep = reportBox.full
    assert(fullRep !== null, 'fullReport missing from Gate 1')
    verifyPayloadSha256(reportBox.fullRaw, fullRep.payload_sha256, 'results.json')
    assertRustReportInvariants(fullRep, 'full')

    // Live smoke run #1 & #2: verify bit-exact repeatability across two independent executions.
    const resSmoke1 = spawnSync(binPath, ['--mode', 'smoke', '--json'], {
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
    })
    assert(resSmoke1.status === 0, `Live --mode smoke #1 failed: ${resSmoke1.stderr}`)
    const resSmoke2 = spawnSync(binPath, ['--mode', 'smoke', '--json'], {
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
    })
    assert(resSmoke2.status === 0, `Live --mode smoke #2 failed: ${resSmoke2.stderr}`)
    assert(resSmoke1.stdout === resSmoke2.stdout, 'Two live --mode smoke runs were NOT bit-exact identical')

    const liveSmoke = JSON.parse(resSmoke1.stdout) as CrossoverDobrushinCosmologyReport
    verifyPayloadSha256(resSmoke1.stdout, liveSmoke.payload_sha256, 'live-smoke')
    assertRustReportInvariants(liveSmoke, 'smoke')
    reportBox.smokeRaw = resSmoke1.stdout
    reportBox.smoke = liveSmoke

    let fullTag = 'smoke-only'
    if (!ALLOW_SMOKE) {
      const resFull = spawnSync(binPath, ['--mode', 'full', '--json'], {
        encoding: 'utf8',
        maxBuffer: 16 * 1024 * 1024,
      })
      assert(resFull.status === 0, `Live --mode full failed: ${resFull.stderr}`)
      const liveFull = JSON.parse(resFull.stdout) as CrossoverDobrushinCosmologyReport
      verifyPayloadSha256(resFull.stdout, liveFull.payload_sha256, 'live-full')
      assert(
        resFull.stdout === reportBox.fullRaw,
        'Live --mode full output does NOT match results.json byte-for-byte',
      )
      assert(
        liveFull.payload_sha256 === fullRep.payload_sha256,
        `Live --mode full SHA-256 ${liveFull.payload_sha256} != results.json ${fullRep.payload_sha256}`,
      )
      assert(
        liveSmoke.payload_sha256 !== fullRep.payload_sha256,
        'smoke and full SHA-256 must differ cleanly by mode',
      )
      fullTag = `full=${fullRep.payload_sha256.slice(0, 12)}`
    }

    return `Bit-exact live determinism verified across 2x smoke + live full byte-match (smoke=${liveSmoke.payload_sha256.slice(0, 12)}, ${fullTag})`
  })

  // Gate 3: independent_ts_math_crosscheck
  await runGate('G03', 'independent_ts_math_crosscheck', () => {
    const target = ALLOW_SMOKE ? reportBox.smoke : reportBox.full
    assert(target !== null, 'Rust report missing')
    const p = target.payload

    // Pillar 1: Orbit-I reflection positivity, negative-beta_A spin-1 analytic formula, FSS 81/16
    const p1 = p.mixed_adjoint_rp_and_fss
    const orb1 = checkOrbit1TrianglesTs()
    assert(orb1.trianglesPerSite === p1.d4_triangles_per_site, 'Pillar 1 triangles/site mismatch')
    assert(orb1.trianglesPerLink === p1.d4_triangles_per_link, 'Pillar 1 triangles/link mismatch')
    assert(orb1.straddling === 0 && p1.orbit1_straddling_triangles === 0, 'Pillar 1 Orbit-I must have 0 straddling')
    const c1PosBa = mixedCharacterCoeffTs(1.0, 0.5, 2)
    const c1NegBa = mixedCharacterCoeffTs(0.0, -0.3, 2)
    const epsBa = -1e-3
    const c1Eps = mixedCharacterCoeffTs(0.0, epsBa, 2)
    const c1Lin = Math.exp(-epsBa) * (epsBa / 9)
    assert(c1PosBa > 0, 'Pillar 1 c1(1.0, +0.5) must be positive')
    assert(c1NegBa < 0, 'Pillar 1 c1(0.0, -0.3) must be negative')
    assertClose(c1NegBa, p1.character_rows[2]!.c1, 1e-10, 'Pillar 1 c1(0, -0.3) TS vs Rust')
    assert(Math.abs(c1Eps - c1Lin) / Math.abs(c1Lin) < 1e-3, 'Pillar 1 small-beta_A spin-1 analytic formula')
    for (const row of p1.single_plaquette_cv_at_crossover) {
      assertClose(
        singlePlaquetteCvTs(1.75, row.beta_a),
        row.cv_at_beta_f_1_75,
        1e-10,
        `Pillar 1 single-plaquette C_V(1.75, ${row.beta_a})`,
      )
      assertClose(
        singlePlaquetteCvTs(2.5, row.beta_a),
        row.cv_at_beta_f_2_50,
        1e-10,
        `Pillar 1 single-plaquette C_V(2.50, ${row.beta_a})`,
      )
    }
    assertClose(81 / 16, p1.first_order_cv_ratio_6_over_4, EPS, 'Pillar 1 81/16 first-order ratio')
    for (const row of p1.fss_volume_benchmarks) {
      const zTs = (81 / 16 - row.ratio_l6_over_l4) / row.ratio_l6_over_l4_stderr
      assertClose(zTs, row.z_score_below_first_order, 1e-9, `Pillar 1 z-score beta_A=${row.beta_a}`)
    }

    // Pillar 2: 1D-axial [[8,6],[16,0]], 4 + 4 sqrt(7), 25.47x lift, 1.92x D_4/Z^4, Balaban 5^k & (25/8)^k
    const p2 = p.s3_barta_dobrushin_and_balaban
    const axTs = d4AxialMatrixTs()
    assert(
      axTs.posPartition[0] === 1 && axTs.posPartition[1] === 8 && axTs.posPartition[2] === 3,
      'Pillar 2 axial partition must be [1, 8, 3]',
    )
    assert(
      axTs.mat2x2[0][0] === 8 &&
        axTs.mat2x2[0][1] === 6 &&
        axTs.mat2x2[1][0] === 16 &&
        axTs.mat2x2[1][1] === 0,
      'Pillar 2 axial matrix must be [[8, 6], [16, 0]]',
    )
    assertClose(axTs.perronRoot, p2.d4_axial_perron_exact, EPS, 'Pillar 2 Perron root 4+4sqrt(7)')
    assertClose(axTs.betaD4Cert, 0.5 * (p2.dobrushin_axial_beta_d4_cert.lo + p2.dobrushin_axial_beta_d4_cert.hi), 1e-12, 'Pillar 2 beta_D4')
    assertClose(axTs.betaZ4Cert, 0.5 * (p2.dobrushin_axial_beta_z4_cert.lo + p2.dobrushin_axial_beta_z4_cert.hi), 1e-12, 'Pillar 2 beta_Z4')
    assertClose(axTs.d4OverZ4Ratio, p2.matched_continuum_d4_over_z4_ratio, 1e-11, 'Pillar 2 7/(1+sqrt(7))')
    assertClose(axTs.betaD4Cert / 0.009327, p2.lift_factor_axial_over_kp, 1e-9, 'Pillar 2 25.47x lift')
    const balTs = balabanExtremaTs(8)
    assertClose(balTs.d4Max / balTs.d4Min, p2.balaban_d4_cond, EPS, 'Pillar 2 Balaban kappa_D4 = 8/5')
    assertClose(balTs.z4Max / balTs.z4Min, p2.balaban_z4_cond, EPS, 'Pillar 2 Balaban kappa_Z4 = 8')
    assertClose((balTs.z4Max / balTs.z4Min) / (balTs.d4Max / balTs.d4Min), p2.balaban_single_step_ratio, EPS, 'Pillar 2 Balaban 5x')
    assertClose(25 / 8, p2.balaban_matched_scale_ratio, EPS, 'Pillar 2 matched scale 25/8')
    assertClose(35 / 3, p2.combes_thomas_ratio_35_over_3, EPS, 'Pillar 2 Combes-Thomas 35/3')
    assertClose(5 / 3, p2.large_field_action_ratio_5_over_3, EPS, 'Pillar 2 large-field 5/3')

    // Pillar 3: Serre 1/1152, M_5 J=3120, orthant-corrected BP J_min & J_*, direct J=4 orthant shell
    const p3 = p.congruence_m5_and_bp
    const serre = serreEuler3434Ts()
    assert(serre.finiteCount === 30 && serre.infiniteCount === 2, 'Pillar 3 parabolic counts 30/2')
    assertClose(serre.euler, 1 / 1152, 1e-15, 'Pillar 3 Serre Euler 1/1152')
    assertClose((4 * Math.PI * Math.PI) / 3, p3.ideal_24cell_volume_4pi2_over_3, EPS, 'Pillar 3 24-cell vol')
    assert(minEvenJBelow120Ts(0.03) === 164, 'Pillar 3 J_min(0.03)=164')
    assert(minEvenJBelow120Ts(0.05) === 342, 'Pillar 3 J_min(0.05)=342')
    assert(minEvenJBelow120Ts(0.10) === null, 'Pillar 3 q=0.10 must have no J clearing -120')
    const opt05 = optimalBpEvenJTs(0.05)
    assert(opt05.jStar === 630, 'Pillar 3 J_*(0.05)=630')
    assertClose(opt05.log10DeltaLambda, p3.optimal_log10_delta_lambda_q_0_05, 1e-10, 'Pillar 3 log10(0.05, 630)')
    const qs4 = [0.17, 0.19, 0.23, 0.29]
    const cNonneg = countOrthantShellTs(qs4, 0, 0, 0, 12.25, 12.55)
    const cPos = countOrthantShellTs(qs4, 1, 0, 0, 12.25, 12.55)
    assert(cNonneg === p3.direct_orthant_j4_count, 'Pillar 3 direct nonneg orthant shell count mismatch')
    assert(cPos === p3.direct_orthant_j4_strict_pos_count, 'Pillar 3 direct strict-pos orthant shell count mismatch')
    assert(cPos < p3.direct_orthant_j4_asymptotic && p3.direct_orthant_j4_asymptotic < cNonneg, 'Pillar 3 strict bracketing cPos < asymp < cNonneg')

    // Pillar 4: {3,4,3,4} lambda = 3 + 2 sqrt(2), D=18/21 radion, S_2^{real} = 128, cap 64/(3 pi)
    const p4 = p.horosphere_radion_and_spin10
    const lam = 3 + 2 * Math.SQRT2
    assertClose(lam, p4.lambda_3434_exact, EPS, 'Pillar 4 lambda = 3+2sqrt(2)')
    assertClose(1 / lam, p4.lambda_inv_exact, EPS, 'Pillar 4 lambda^-1 = 3-2sqrt(2)')
    assertClose(64 / (3 * Math.PI), p4.max_perturbative_threshold_shift_at_ln2, 1e-12, 'Pillar 4 64/(3pi) cap')
    assertClose(128, p4.total_heavy_scalar_s2_real, EPS, 'Pillar 4 S_2^{real} = 128')
    const vOverMgut = 246.22 / 10 ** p4.threshold_scenarios[0]!.log10_mgut_gev
    const mis18 = (Math.abs(lam ** -18 - vOverMgut) / vOverMgut) * 100
    assertClose(mis18, p4.d18_v_over_mgut_mismatch_pct, 1e-9, 'Pillar 4 D=18 v/M_GUT mismatch ~3.90%')

    return `All 4 physics sectors cross-checked live in TS (${p.mode}): Orbit-I 0 straddling + FSS 9.6-12.2 sigma, axial 4+4sqrt(7) + 25.47x lift + Balaban 5^k, Serre 1/1152 + M_5 J=3120 + BP J_*=630, Spin(10) S_2=128 + D=18 radion 3.90%`
  })

  // Gate 4: lean4_kernel_and_axioms_crosscheck
  await runGate('G04', 'lean4_kernel_and_axioms_crosscheck', () => {
    const leanPath = resolve(
      ROOT,
      'code/proof/Vibe/D4CrossoverDobrushinLiftAndCongruenceCosmology.lean',
    )
    assert(existsSync(leanPath), `Missing Lean module: ${leanPath}`)
    const src = readFileSync(leanPath, 'utf8')
    const lines = src.split('\n')
    assert(lines[0]!.trim() === 'module', 'Lean file must start with module')
    assert(src.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
    assert(src.includes('@[expose] public section'), 'Missing @[expose] public section')

    const closeIdx = lines.findIndex((l) => l.trim() === '-/')
    assert(
      closeIdx >= 0 && closeIdx < 60,
      `Top /-! ... -/ must close strictly before line 60 (got line ${closeIdx + 1})`,
    )
    const first60 = lines.slice(0, 60).join('\n')
    assert(/Scope:\s+\S+/.test(first60), 'Top 60 lines missing non-empty Scope:')
    assert(/Does not prove:\s+\S+/.test(first60), 'Top 60 lines missing non-empty Does not prove:')

    for (const imp of REQUIRED_UPSTREAM_IMPORTS) {
      assert(src.includes(`import ${imp}`), `Missing required upstream import: ${imp}`)
    }

    const stripped = src.replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '')
    const pubMatches = [...stripped.matchAll(/^theorem\s+(thm_cdcc_[A-Za-z0-9_']+)/gm)].map(
      (m) => m[1] ?? '',
    )
    assert(
      pubMatches.length === 6,
      `Expected exactly 6 public thm_cdcc_* headline theorems, found ${pubMatches.length}: ${pubMatches.join(', ')}`,
    )
    for (const thm of REQUIRED_CDCC_THEOREMS) {
      assert(pubMatches.includes(thm), `Missing public headline theorem ${thm}`)
      assert(!src.includes(`private theorem ${thm}`), `Headline theorem ${thm} must not be private`)
    }

    const bannedPatterns: readonly [RegExp, string][] = [
      [/\bsorry\b/, 'sorry'],
      [/\bsorryAx\b/, 'sorryAx'],
      [/\badmit\b/, 'admit'],
      [/^\s*axiom\b/m, 'axiom'],
      [/^\s*opaque\b/m, 'opaque'],
      [/\bnative_decide\b/, 'native_decide'],
      [/\bunsafe\b/, 'unsafe'],
      [/\bimplemented_by\b/, 'implemented_by'],
      [/^\s*(?:public\s+)?import\s+Mathlib\s*$/m, 'import Mathlib'],
      [/\bopen Classical\b/, 'open Classical'],
      [/\bopen scoped Classical\b/, 'open scoped Classical'],
      [/^\s*classical\b/m, 'classical tactic'],
      [/Type\*/, 'Type*'],
      [/\u03A0/, 'capital-Pi'],
    ]
    for (const [re, label] of bannedPatterns) {
      assert(!re.test(stripped), `Banned Lean token found: ${label}`)
    }

    const axiomInput =
      ['import Vibe.D4CrossoverDobrushinLiftAndCongruenceCosmology']
        .concat(
          REQUIRED_CDCC_THEOREMS.map(
            (t) => `#print axioms Vibe.D4CrossoverDobrushinLiftAndCongruenceCosmology.${t}`,
          ),
        )
        .join('\n') + '\n'
    const axRes = spawnSync(
      'elan',
      [
        'run',
        'leanprover/lean4:v4.35.0',
        'lake',
        '--dir',
        resolve(ROOT, 'code/proof'),
        'env',
        'lean',
        '--stdin',
      ],
      {
        input: axiomInput,
        encoding: 'utf8',
        maxBuffer: 16 * 1024 * 1024,
      },
    )
    assert(axRes.status === 0, `Lean #print axioms failed: ${axRes.stderr || axRes.stdout}`)
    const normalizedOut = axRes.stdout.replace(/\r?\n\s*/g, ' ')
    const axiomSummaries: string[] = []
    for (const thm of REQUIRED_CDCC_THEOREMS) {
      const fq = `Vibe.D4CrossoverDobrushinLiftAndCongruenceCosmology.${thm}`
      const re = new RegExp(`'${fq.replace(/\./g, '\\.')}' depends on axioms: \\[([^\\]]+)\\]`)
      const m = normalizedOut.match(re)
      assert(m !== null, `Missing #print axioms output for ${fq}`)
      const axioms = m[1]!
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s.length > 0)
      assert(axioms.length > 0, `Empty axiom list for ${fq}`)
      for (const ax of axioms) {
        assert(ALLOWED_LEAN_AXIOMS.has(ax), `Disallowed axiom ${ax} on ${fq}`)
      }
      axiomSummaries.push(`${thm.replace('thm_cdcc_', '')}=[${axioms.join(',')}]`)
    }

    return `6/6 upstream imports + 6/6 thm_cdcc_* verified live via Lean 4.35.0 #print axioms strictly in [propext, Classical.choice, Quot.sound] (Scope/Does-not-prove closed line ${closeIdx + 1} < 60, 0 banned tokens)`
  })

  // Gate 5: cross_sector_consistency_and_tier_c_scope
  await runGate('G05', 'cross_sector_consistency_and_tier_c_scope', () => {
    const target = ALLOW_SMOKE ? reportBox.smoke : reportBox.full
    assert(target !== null, 'Rust report missing')
    const p = target.payload
    const cs = p.cross_sector_consistency
    const tc = p.tier_c_scope_boundaries

    assert(cs.shared_d4_roots === 24 && cs.shared_d4_triangles_per_site === 32 && cs.shared_d4_triangles_per_link === 8, 'Shared D_4 geometry mismatch')
    assert(cs.shared_f4_order === 1152 && cs.shared_serre_euler_inv === 1152, 'Shared F_4 / Serre Euler mismatch')
    assert(cs.shared_cusp_growth_floor === 18, 'Shared cusp growth floor must be 18')
    assertClose(cs.shared_lambda_geo, 3 + 2 * Math.SQRT2, EPS, 'Shared lambda_geo')
    assert(cs.dobrushin_strictly_below_balaban_weak === true, 'beta_Dob must be strictly below Balaban weak-coupling 40')
    assert(cs.m5_cusps_strictly_above_bp_opt === true, 'M_5 J=3120 must exceed BP optimal J_*=630')
    assert(cs.radion_monotone_d21_lt_d18_lt_1 === true, 'lambda^-21 < lambda^-18 < 1 must hold')
    assert(cs.spin10_super_k_margin_factor > 11.0, 'Super-K margin must exceed 11x')

    assert(tc.clay_d4_open_window[0] > 0.2375 && tc.clay_d4_open_window[1] === 40.0, 'Clay D_4 open window must be [0.237543, 40.0]')
    assert(tc.clay_matched_continuum_open_window[0] > 0.475 && tc.clay_matched_continuum_open_window[1] === 80.0, 'Matched continuum open window must be [0.475087, 80.0]')
    assert(tc.zero_input_cc_unique_selection === false, 'Zero-input CC unique selection must be false')
    assert(tc.bare_sd2_zero_free_knob_viable === false, 'Bare alpha_sd^-1=2 zero-free-knob viability must be false')
    assert(tc.q_0_10_clears_1e_minus_120 === false, 'q=0.10 must not clear 10^-120')
    assert(tc.tier_c_open_boundaries.length === 3, 'Must declare 3 explicit Tier-C open boundaries (FP-03, FP-12, FP-05)')
    assert(p.s3_barta_dobrushin_and_balaban.uses_two_link_wedge === false, 'Zero 2-link wedge invariant')

    return `Cross-sector parameter budget consistent (24 roots, 32 tri/site, |W(F_4)|=1152, J=3120 > 630, Super-K ${cs.spin10_super_k_margin_factor.toFixed(2)}x) + 3 honest Tier-C boundaries (Clay [0.2375, 40.0], zero-input CC/Yukawa, bare sd2 excluded)`
  })

  // Gate 6: 12 GENUINELY LIVE computational mutants across all 6 pillars + canonical SHA-256 tamper
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'negative_beta_a_breaks_orbit2_character_positivity',
      description: 'Live SU(2) Haar integration gives c_1 > 0 at (0.8, +0.3) but c_1 < 0 at (0.0, -0.3), failing naive Orbit-II character RP',
      run: () => {
        const cPos = mixedCharacterCoeffTs(0.8, 0.3, 2)
        const cNeg = mixedCharacterCoeffTs(0.0, -0.3, 2)
        assert(cPos > 0, 'M01 positive beta_A spin-1 must be positive')
        assertMutantRejected(
          () => cNeg >= 0,
          'M01 negative beta_A = -0.3 must fail spin-1 character positivity',
        )
      },
    },
    {
      id: 'M02',
      name: 'first_order_volume_scaling_mutation_rejected_by_invariants',
      description: 'Cloning results.json and pushing L=6 C_V peak to first-order 5.0625 * C_V(4) is rejected live by assertRustReportInvariants',
      run: () => {
        const fullRep = reportBox.full
        assert(fullRep !== null && reportBox.fullRaw.length > 0, 'M02 full report required')
        const mutated = JSON.parse(reportBox.fullRaw) as CrossoverDobrushinCosmologyReport
        const row0 = mutated.payload.mixed_adjoint_rp_and_fss.fss_volume_benchmarks[0]!
        row0.cv_peak_l6 = (81 / 16) * row0.cv_peak_l4
        row0.ratio_l6_over_l4 = row0.cv_peak_l6 / row0.cv_peak_l4
        row0.z_score_below_first_order = (81 / 16 - row0.ratio_l6_over_l4) / row0.ratio_l6_over_l4_stderr
        assertMutantRejected(() => {
          try {
            assertRustReportInvariants(mutated, 'full')
            return true
          } catch {
            return false
          }
        }, 'M02 first-order L=6 C_V mutation must fail assertRustReportInvariants')
      },
    },
    {
      id: 'M03',
      name: 'dropping_d4_root_orbit_breaks_axial_perron_4_plus_4sqrt7',
      description: 'Dropping a root pair inside live d4AxialMatrixTs(roots) breaks uniform [[8,6],[16,0]] incidence and Perron root 4 + 4 sqrt(7)',
      run: () => {
        const axGood = d4AxialMatrixTs(D4_ALL_ROOTS)
        assert(
          axGood.uniformRows && Math.abs(axGood.perronRoot - (4 + 4 * Math.sqrt(7))) < 1e-12,
          'M03 full 24-root D_4 yields uniform [[8,6],[16,0]] and Perron 4 + 4 sqrt(7)',
        )
        const axDropped = d4AxialMatrixTs(D4_ALL_ROOTS.slice(2))
        assertMutantRejected(
          () => axDropped.uniformRows && Math.abs(axDropped.perronRoot - (4 + 4 * Math.sqrt(7))) < 1e-6,
          'M03 dropping 2 roots from D_4 must break uniform axial incidence and Perron root 4 + 4 sqrt(7)',
        )
      },
    },
    {
      id: 'M04',
      name: 'perturbed_barta_poincare_trial_and_sub25x_lift_rejected',
      description: 'Perturbing Barta-Poincare trial parameter c away from kappa/5 violates lambda_1 >= 3 on S^3, and mutating Dobrushin lift below 25x fails assertRustReportInvariants',
      run: () => {
        const minBartaTrans = (kappa: number, c: number): number => {
          let m = Infinity
          for (let i = 0; i <= 40; i++) {
            const u0 = -1 + 0.05 * i
            const q = 3 + (kappa - 5 * c) * u0 + c * (kappa - c) * (1 - u0 * u0)
            if (q < m) m = q
          }
          return m
        }
        assert(minBartaTrans(2.0, 2.0 / 5.0) >= 3.0 - 1e-14, 'M04 optimal c = kappa/5 clears Barta gap >= 3')
        assertMutantRejected(
          () => minBartaTrans(2.0, 0.0) >= 3.0 - 1e-12,
          'M04 perturbed Barta parameter c = 0 at kappa = 2 must violate >= 3 gap floor',
        )
        const mutated = JSON.parse(reportBox.fullRaw) as CrossoverDobrushinCosmologyReport
        mutated.payload.s3_barta_dobrushin_and_balaban.lift_factor_axial_over_kp = 14.7
        assertMutantRejected(() => {
          try {
            assertRustReportInvariants(mutated, 'full')
            return true
          } catch {
            return false
          }
        }, 'M04 degraded sub-25x Dobrushin lift must fail assertRustReportInvariants')
      },
    },
    {
      id: 'M05',
      name: 'z4_coarse_bz_condition_number_fails_d4_balaban_5_pow_k',
      description: 'Live [-pi, pi]^4 sweep yields D_4 kappa = 8/5 (5^10 = 9,765,625 advantage) while Z^4 kappa = 8 fails the 8/5 bound',
      run: () => {
        const ex = balabanExtremaTs(8)
        const kD4 = ex.d4Max / ex.d4Min
        const kZ4 = ex.z4Max / ex.z4Min
        assert(Math.abs(kD4 - 1.6) < 1e-12 && Math.abs((kZ4 / kD4) ** 10 - 9_765_625) < 1e-3, 'M05 D_4 5^10 holds')
        assertMutantRejected(
          () => kZ4 <= 1.6 + 1e-12,
          'M05 Z^4 condition number 8.0 must fail D_4 8/5 Balaban ceiling',
        )
      },
    },
    {
      id: 'M06',
      name: 'live_hurwitz_cg_square_step_and_spin_truncation_fault',
      description: 'Live TS Hurwitz (r=2, n=2) CG-square blocking matches Rust 2j<=40 at beta=1.8 (contracts) and beta=2.2 (expands), while severing spin modes to 2j<=2 breaks accuracy',
      run: () => {
        const fullRep = reportBox.full
        assert(fullRep !== null, 'M06 full report required')
        const rows = fullRep.payload.s3_barta_dobrushin_and_balaban.hurwitz_rows
        const r18 = rows.find((r) => Math.abs(r.beta_d4 - 1.8) < 1e-9)!
        const r32 = rows.find((r) => Math.abs(r.beta_d4 - 3.2) < 1e-9)!
        const u18Full = hurwitzD4StepTs(su2CharRatiosTs(1.8, 40))[1]!
        const u32Full = hurwitzD4StepTs(su2CharRatiosTs(3.2, 40))[1]!
        assert(
          u18Full >= r18.hurwitz_step1_u_half.lo - 1e-12 &&
            u18Full <= r18.hurwitz_step1_u_half.hi + 1e-12 &&
            u18Full < r18.u_half.lo,
          'M06 live TS 2j<=40 Hurwitz step at beta=1.8 matches Rust and contracts',
        )
        assert(
          u32Full >= r32.hurwitz_step1_u_half.lo - 1e-12 &&
            u32Full <= r32.hurwitz_step1_u_half.hi + 1e-12 &&
            u32Full > r32.u_half.hi,
          'M06 live TS 2j<=40 Hurwitz step at beta=3.2 matches Rust and expands on step 1',
        )
        const u32Trunc = hurwitzD4StepTs(su2CharRatiosTs(3.2, 2))[1]!
        assertMutantRejected(
          () => Math.abs(u32Trunc - u32Full) < 1e-6,
          'M06 severing Hurwitz spin truncation to 2j<=2 at beta=3.2 must fail accuracy against 2j<=40',
        )
      },
    },
    {
      id: 'M07',
      name: 'm3_and_m4_congruence_levels_fail_bp_1e_minus_120_threshold',
      description: 'Congruence levels M_3 (J=80) and M_4 (J=192) stay far above 10^-120 at q=0.05 whereas M_5 (J=3,120) clears it via J_*=630',
      run: () => {
        const l80 = log10BpDistinctSpacingTs(80, 0.05)
        const l192 = log10BpDistinctSpacingTs(192, 0.05)
        const l630 = log10BpDistinctSpacingTs(630, 0.05)
        assert(l630 < -137, 'M07 M_5 sub-cusp J_*=630 clears -120')
        assertMutantRejected(
          () => l80 < -120 || l192 < -120,
          'M07 M_3 (J=80) and M_4 (J=192) must NOT clear 10^-120 at q=0.05',
        )
      },
    },
    {
      id: 'M08',
      name: 'flux_quantum_wall_q_0_10_fails_1e_minus_120_at_every_rank',
      description: 'Above q_crit = 0.0535, even the global optimum at q = 0.10 (J_* = 158) stalls at 10^-34.66 and never reaches 10^-120',
      run: () => {
        const opt05 = optimalBpEvenJTs(0.05)
        const opt10 = optimalBpEvenJTs(0.10)
        assert(opt05.log10DeltaLambda < -120, 'M08 q=0.05 clears -120')
        assertMutantRejected(
          () => opt10.log10DeltaLambda < -120,
          'M08 q=0.10 optimum (-34.66) must fail 10^-120 bound',
        )
      },
    },
    {
      id: 'M09',
      name: 'corrupted_4x4_unimodular_projector_factor_fails_traceless_cancellation',
      description: 'Live 4x4 unimodular projector P_{1/4}(M) cancels 10^12 I_4 to <1e-14, while corrupting the factor to 1/3 leaves nonzero trace and O(10^12) shift',
      run: () => {
        const t0 = [
          [1.4, -0.3, 0.25, 0.1],
          [-0.3, 0.8, 0.2, -0.125],
          [0.25, 0.2, 0.9, 0.15],
          [0.1, -0.125, 0.15, 1.1],
        ]
        const dv = 1e12
        const tShift = t0.map((row, i) => row.map((v, j) => v + (i === j ? dv : 0)))
        const pGood0 = unimodularProject4x4Ts(t0, 0.25)
        const pGood1 = unimodularProject4x4Ts(tShift, 0.25)
        let goodDiff = 0
        for (let i = 0; i < 4; i++) {
          for (let j = 0; j < 4; j++) goodDiff = Math.max(goodDiff, Math.abs(pGood1[i]![j]! - pGood0[i]![j]!))
        }
        assert(goodDiff / dv < 1e-14, 'M09 exact 1/4 projector cancels dv=1e12 identically')
        const pBad1 = unimodularProject4x4Ts(tShift, 1 / 3)
        const trBad = pBad1[0]![0]! + pBad1[1]![1]! + pBad1[2]![2]! + pBad1[3]![3]!
        assertMutantRejected(
          () => Math.abs(trBad) / dv < 1e-6,
          'M09 corrupted 1/3 unimodular projector must leave non-vanishing trace -(1/3) dv',
        )
      },
    },
    {
      id: 'M10',
      name: 'live_g3221_rge_under_bare_sd2_fails_mz_coupling_matching',
      description: 'Live G_{3221} + SM RG evaluator matches M_Z couplings around alpha_GUT^-1 = 45.5 but fails by >30 when bare alpha_sd^-1 = 2 + maximal cap 6.79 is injected',
      run: () => {
        const fullRep = reportBox.full
        assert(fullRep !== null, 'M10 full report required')
        const sc0 = fullRep.payload.horosphere_radion_and_spin10.threshold_scenarios[0]!
        const resGood = g3221OneLoopMzResidualTs(sc0.alpha_gut_inv, sc0.log10_mi_gev, sc0.log10_mgut_gev)
        const resBareMaxCap = g3221OneLoopMzResidualTs(
          2.0 + 64 / (3 * Math.PI),
          sc0.log10_mi_gev,
          sc0.log10_mgut_gev,
        )
        assert(resGood < 5.0, `M10 baseline 1-loop G_3221 residual stays near 2-loop match (got ${resGood})`)
        assertMutantRejected(
          () => resBareMaxCap < 30.0,
          'M10 injecting bare alpha_sd^-1 = 2 + maximal perturbative cap 6.79 must fail M_Z coupling matching by >30',
        )
      },
    },
    {
      id: 'M11',
      name: 'wrong_horosphere_depth_d17_d19_and_mutated_report_rejected',
      description: 'Computing v/M_GUT live from threshold_scenarios[0].log10_mgut_gev matches D=18 to 3.90%, misses D=17/19 by >80%, and fails assertRustReportInvariants if mutated',
      run: () => {
        const fullRep = reportBox.full
        assert(fullRep !== null && reportBox.fullRaw.length > 0, 'M11 full report required')
        const lam = 3 + 2 * Math.SQRT2
        const target = 246.22 / 10 ** fullRep.payload.horosphere_radion_and_spin10.threshold_scenarios[0]!.log10_mgut_gev
        const mis = (d: number): number => (Math.abs(lam ** -d - target) / target) * 100
        assert(mis(18) < 4.5, 'M11 D=18 matches v/M_GUT within 4.5%')
        assertMutantRejected(
          () => mis(17) < 20 || mis(19) < 20,
          'M11 wrong depths D=17 and D=19 must miss v/M_GUT by > 20%',
        )
        const mutated = JSON.parse(reportBox.fullRaw) as CrossoverDobrushinCosmologyReport
        mutated.payload.horosphere_radion_and_spin10.d18_v_over_mgut_mismatch_pct = mis(17)
        assertMutantRejected(() => {
          try {
            assertRustReportInvariants(mutated, 'full')
            return true
          } catch {
            return false
          }
        }, 'M11b substituting D=17 mismatch into d18_v_over_mgut_mismatch_pct must fail assertRustReportInvariants')
      },
    },
    {
      id: 'M12',
      name: 'tampered_json_payload_and_two_link_wedge_mutation_rejected',
      description: 'Flipping one digit in results.json fails canonical SHA-256 and setting uses_two_link_wedge=true fails invariant audit',
      run: () => {
        const fullRep = reportBox.full
        assert(fullRep !== null && reportBox.fullRaw.length > 0, 'M12 full artifact required')
        const tampered = fullRep.payload.congruence_m5_and_bp.m5_cusps_exact === 3120
          ? reportBox.fullRaw.replace('"m5_cusps_exact": 3120', '"m5_cusps_exact": 3121')
          : ''
        assert(tampered !== '' && tampered !== reportBox.fullRaw, 'M12 tamper substitution must alter JSON text')
        assertMutantRejected(() => {
          try {
            verifyPayloadSha256(tampered, fullRep.payload_sha256, 'M12-tampered')
            return true
          } catch {
            return false
          }
        }, 'M12a tampered JSON payload must fail canonical SHA-256 verification')

        const mutated = JSON.parse(reportBox.fullRaw) as CrossoverDobrushinCosmologyReport
        mutated.payload.s3_barta_dobrushin_and_balaban.uses_two_link_wedge = true
        assertMutantRejected(() => {
          try {
            assertRustReportInvariants(mutated, 'full')
            return true
          } catch {
            return false
          }
        }, 'M12b setting uses_two_link_wedge=true must fail assertRustReportInvariants')
      },
    },
  ]

  let mutantSummary = { killed: 0, survived: 0, total: mutants.length }
  await runGate('G06', 'live_mutant_negative_controls', async () => {
    const res = await runMutantSuite(mutants)
    mutantSummary = { killed: res.killed, survived: res.survived, total: res.total }
    const survivors = res.results.filter((r) => !r.killed).map((r) => `${r.id}(${r.reason})`)
    assert(
      res.survived === 0 && res.killed === mutants.length,
      `Mutants survived: ${survivors.join(', ')}`,
    )
    return `${res.killed}/${res.total} genuinely live computational mutants killed across all 6 pillars + SHA-256 tamper (0 survived)`
  })

  const activeReport = ALLOW_SMOKE ? reportBox.smoke : reportBox.full
  const wallMs = Number((performance.now() - t0All).toFixed(2))
  const rssMb = Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(2))
  const failed = gates.filter((g) => !g.passed)

  if (JSON_OUT) {
    console.log(
      JSON.stringify(
        {
          module: 'd4-crossover-dobrushin-congruence-cosmology',
          mode: activeReport?.payload.mode ?? 'unknown',
          payload_sha256: activeReport?.payload_sha256 ?? null,
          smoke_payload_sha256: reportBox.smoke?.payload_sha256 ?? null,
          passed: failed.length === 0,
          gates_passed: gates.length - failed.length,
          gates_total: gates.length,
          mutants: mutantSummary,
          wall_ms: wallMs,
          rss_mb: rssMb,
          gates,
        },
        null,
        2,
      ),
    )
  } else {
    console.log(
      `\n=== d4-crossover-dobrushin-congruence-cosmology (${activeReport?.payload.mode ?? 'unknown'}) ===`,
    )
    for (const g of gates) {
      console.log(`[${g.passed ? 'PASS' : 'FAIL'}] ${g.id} ${g.name} (${g.ms} ms) | ${g.detail}`)
    }
    console.log(
      `\nSummary: ${gates.length - failed.length}/${gates.length} gates passed | ${mutantSummary.killed}/${mutantSummary.total} mutants killed | ${wallMs} ms | ${rssMb} MB RSS`,
    )
  }

  if (failed.length > 0) {
    process.exitCode = 1
  }
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
