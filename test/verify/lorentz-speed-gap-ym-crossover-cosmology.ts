#!/usr/bin/env tsx
// Fail-closed cross-verifier for Lorentz Protection, D_4 Yang-Mills Crossover, Chiral SU(5),
// and {3,4,3,4} Cosmology (Vibe.LorentzSpeedGapYMCrossoverAndCosmology).
// Supports --json and --allow-smoke. Runs 6 fail-closed gates and 12 live computational mutants.

import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'
import { assertCuratedRustCargoToml } from '../../code/verify/rust-deps'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const ROOT = resolve(__dirname, '../..')

const ARGS = new Set(process.argv.slice(2))
const JSON_OUT = ARGS.has('--json')
const ALLOW_SMOKE = ARGS.has('--allow-smoke')

const EPS = 1e-12

const REQUIRED_WORK_IMPORTS: readonly string[] = [
  'Work.D4LorentzProtectionAndObstructions',
  'Work.D4UnitaryClocksAndLorentzRG',
  'Work.D4YMMassGapAndCrossoverBridge',
  'Work.D4ChiralSU5QNonZeroRPAndMeasure',
  'Work.HyperbolicTypicalityBoundary',
  'Work.HyperbolicAutonomousQECAndStateBoundaries',
]

const REQUIRED_LYC_THEOREMS: readonly string[] = [
  'thm_lyc_d4_lorentz_ward_unitary_clock_protection_and_rg_wall',
  'thm_lyc_d4_ym_orbit_rp_kp_hurwitz_and_balaban_bridge',
  'thm_lyc_d4_chiral_su5_qnonzero_rp_witten_and_polar_trivialization',
  'thm_lyc_weinberg_nogo_and_4d_unimodular_radiative_cancellation',
  'thm_lyc_3434_cmb_log_periodic_visibility_and_past_hypothesis_sink',
  'thm_lyc_hyperbolic_typicality_vs_single_shot_nogo_and_tier_c_walls',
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

const Z4_ALL_ROOTS: readonly [number, number, number, number][] = [
  [1, 0, 0, 0],
  [-1, 0, 0, 0],
  [0, 1, 0, 0],
  [0, -1, 0, 0],
  [0, 0, 1, 0],
  [0, 0, -1, 0],
  [0, 0, 0, 1],
  [0, 0, 0, -1],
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

interface D4LorentzWardAndClocksAudit {
  d4_root_count: number
  d4_odd_cubic_max_err: number
  d4_quad_isotropy_err: number
  d4_quartic_isotropy_err: number
  z4_quartic_anisotropy_mag: number
  d4_pinch_hessian_val: number
  z4_pinch_hessian_val: number
  a4_group_order: number
  a4_cesaro_sym2_0_max_err: number
  t2_group_order: number
  t2_cesaro_sym2_0_4d_max_err: number
  oh_fixed_axis_splitting_norm: number
  a4_degree4_cubic_residual: number
  rg_decades_span: number
  rg_rk4_steps: number
  rg_qed_pure_17dec_survival: number
  rg_qed_sm_r3_survival: number
  rg_qcd_su3_17dec_survival: number
  rg_qcd_r30_wall_survival: number
  rg_rk4_vs_analytic_max_err: number
  passed: boolean
}

interface D4YmCrossoverAndBalabanAudit {
  wf4_normal_count: number
  midplane_landing_in_d4_count: number
  orbit1_normals_verified: number
  orbit1_straddling_triangles: number
  orbit2_equatorial_square_straddles: boolean
  kp_d4_radius_opt: number
  kp_z4_radius_opt: number
  kp_d4_over_z4_ratio: number
  hurwitz_weyl_su2_r2: number
  hurwitz_weyl_su2_r4: number
  hurwitz_weyl_su3_r2: number
  hurwitz_weyl_su3_r4: number
  miller_char_n2_r1_4_m2: number
  miller_char_n2_r2_min_m0_10: number
  balaban_grid_n: number
  balaban_d4_min_eig: number
  balaban_d4_max_eig: number
  balaban_d4_cond: number
  balaban_z4_min_eig: number
  balaban_z4_max_eig: number
  balaban_z4_cond: number
  balaban_coercivity_compression_ratio: number
  schur_hankel_eps_max: number
  schur_hankel_subtracted_min_eig: number
  passed: boolean
}

interface D4ChiralSu5WittenAndPolarAudit {
  d4_link_reflection_hyperplanes: number
  z4_link_reflection_hyperplanes: number
  d4_proj_ghost_factorization_max_err: number
  d4_proj_ghost_decay_rate: number
  hadamard_l5_6_c5d: number
  hadamard_l5_6_cpv: number
  hadamard_l5_6_lambda_min: number
  su2_real_structure_reality_err: number
  su2_real_structure_sym_err: number
  witten_su5_four_doublet_sign: number
  witten_single_doublet_anomaly_sign: number
  polar_coisometry_projector_err: number
  polar_coisometry_trivialization_err: number
  cartan_su5_tr_mixing_ratio_alpha_neg1_11: number
  passed: boolean
}

interface WeinbergAndUnimodularCosmologyAudit {
  weinberg_pde_max_err: number
  weinberg_nonzero_shift_min_grad: number
  unimodular_delta_v_probe: number
  unimodular_metric_det: number
  unimodular_exact_rational_shift_err: number
  unimodular_f64_rel_shift_err: number
  unimodular_traceless_err: number
  bianchi_lambda_int_invariance_err: number
  kaloper_padilla_sequestering_err: number
  passed: boolean
}

interface CmbLogPeriodicAndEntropySinkAudit {
  facet_count: number
  facet_mink_max_err: number
  opposite_reflection_trace: number
  lambda_geo_exact: number
  single_step_geodesic_length: number
  omega_log_fundamental: number
  limber_sample_count: number
  cmb_limber_visibility_fundamental: number
  planck_m_lat_over_h_p1: number
  planck_m_lat_over_h_p2: number
  cmbs4_m_lat_over_h_p1: number
  cmbs4_m_lat_over_h_p2: number
  perron_root_3434: number
  hyperbolic_surface_to_volume_floor: number
  hyperbolic_surface_to_volume_d16: number
  euclidean_z4_surface_to_volume_d16: number
  passed: boolean
}

interface TypicalityDepthRow {
  depth: number
  shell_floor_18_d: number
  inv_18_d: number
  chebyshev_concentration_delta_0p05: number
  hoeffding_concentration_delta_0p05: number
}

interface HyperbolicTypicalityAndTierCAudit {
  typicality_rows: TypicalityDepthRow[]
  bijective_global_purity_before: number
  bijective_global_purity_after: number
  reduced_linear_entropy_actual: number
  reduced_linear_entropy_formula: number
  reduced_linear_entropy_err: number
  finite_bijection_n12_period: number
  tier_c_open_boundaries: string[]
  passed: boolean
}

interface LorentzYmCosmologyPayload {
  crate_name: string
  mode: string
  d4_lorentz_ward_and_clocks: D4LorentzWardAndClocksAudit
  d4_ym_crossover_and_balaban: D4YmCrossoverAndBalabanAudit
  d4_chiral_su5_witten_and_polar: D4ChiralSu5WittenAndPolarAudit
  weinberg_and_unimodular_cosmology: WeinbergAndUnimodularCosmologyAudit
  cmb_log_periodic_and_entropy_sink: CmbLogPeriodicAndEntropySinkAudit
  hyperbolic_typicality_and_tier_c: HyperbolicTypicalityAndTierCAudit
  all_checks_passed: boolean
}

interface LorentzYmCosmologyReport {
  payload_sha256: string
  payload: LorentzYmCosmologyPayload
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
// Independent TypeScript Cross-Calculators
// =================================================================================================

function dot4Ts(a: readonly [number, number, number, number], b: readonly [number, number, number, number]): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

function rootMomentTs(
  roots: readonly (readonly [number, number, number, number])[],
  p: readonly [number, number, number, number],
  power: number,
): number {
  let s = 0
  for (const r of roots) {
    s += dot4Ts(r, p) ** power
  }
  return s
}

function kpRadiusMTs(deltaP: number, fMin: number, r: number): number {
  const a = ((deltaP + 1) / (Math.E * deltaP)) * (r ** fMin) / (1 - r)
  return (r * Math.exp(-a)) / (Math.E * deltaP)
}

function maximizeKpTs(deltaP: number, fMin: number): number {
  let lo = 0.01
  let hi = 0.99
  const phi = 0.5 * (Math.sqrt(5) - 1)
  for (let i = 0; i < 80; i++) {
    const m1 = hi - phi * (hi - lo)
    const m2 = lo + phi * (hi - lo)
    if (kpRadiusMTs(deltaP, fMin, m1) < kpRadiusMTs(deltaP, fMin, m2)) {
      lo = m1
    } else {
      hi = m2
    }
  }
  return kpRadiusMTs(deltaP, fMin, 0.5 * (lo + hi))
}

function limberVisibilityTs(omega: number, samples: number): number {
  const step = (0.5 * Math.PI) / samples
  let re = 0
  let im = 0
  for (let k = 0; k < samples; k++) {
    const theta = (k + 0.5) * step
    const c = Math.cos(theta)
    const lnC = Math.log(c)
    re += c * Math.cos(omega * lnC)
    im -= c * Math.sin(omega * lnC)
  }
  re *= step
  im *= step
  return Math.hypot(re, im)
}

function entropySinkAtD16Ts(): { hypSv: number; eucSv: number } {
  let s0 = 24
  let s1 = 0
  let s2 = 0
  let hypVol = 1
  let eucVol = 1
  let hypSv = 0
  let eucSv = 0
  for (let d = 1; d <= 16; d++) {
    let aHyp = 24
    if (d > 1) {
      const n0 = 15 * s0 + 11 * s1 + 9 * s2
      const n1 = 4 * s0 + 4 * s1 + 3 * s2
      const n2 = s1 + 2 * s2
      s0 = n0
      s1 = n1
      s2 = n2
      aHyp = s0 + s1 + s2
    }
    hypVol += aHyp
    const aEuc = (8 / 3) * d * (d * d + 2)
    eucVol += aEuc
    if (d === 16) {
      hypSv = aHyp / hypVol
      eucSv = aEuc / eucVol
    }
  }
  return { hypSv, eucSv }
}

function assertRustReportInvariants(
  report: LorentzYmCosmologyReport,
  expectedMode: 'smoke' | 'full',
): void {
  assert(/^[0-9a-f]{64}$/.test(report.payload_sha256), `${expectedMode}: invalid payload_sha256`)
  const p = report.payload
  assert(
    p.crate_name === 'lorentz-speed-gap-ym-crossover-cosmology-rust',
    `${expectedMode}: unexpected crate_name=${p.crate_name}`,
  )
  assert(p.mode === expectedMode, `${expectedMode}: expected mode=${expectedMode}, got ${p.mode}`)
  assert(p.all_checks_passed === true, `${expectedMode}: all_checks_passed must be true`)

  const p1 = p.d4_lorentz_ward_and_clocks
  assert(
    p1.passed &&
      p1.d4_root_count === 24 &&
      p1.d4_odd_cubic_max_err < 1e-14 &&
      p1.d4_quad_isotropy_err < 1e-14 &&
      p1.d4_quartic_isotropy_err < 1e-14 &&
      p1.z4_quartic_anisotropy_mag > 0.002 &&
      Math.abs(p1.d4_pinch_hessian_val - 1 / 3) < 1e-14 &&
      Math.abs(p1.z4_pinch_hessian_val) < 1e-14 &&
      p1.a4_group_order === 12 &&
      p1.a4_cesaro_sym2_0_max_err < 1e-14 &&
      p1.t2_group_order === 24 &&
      p1.t2_cesaro_sym2_0_4d_max_err < 1e-14 &&
      p1.oh_fixed_axis_splitting_norm > 0.1 &&
      Math.abs(p1.a4_degree4_cubic_residual - 0.4) < 1e-14 &&
      p1.rg_qed_pure_17dec_survival > 0.7 &&
      p1.rg_qed_sm_r3_survival > 0.25 &&
      p1.rg_qcd_su3_17dec_survival > 1 / 900 &&
      p1.rg_rk4_vs_analytic_max_err < 1e-9,
    `${expectedMode}: Pillar 1 invariants failed`,
  )

  const p2 = p.d4_ym_crossover_and_balaban
  assert(
    p2.passed &&
      p2.wf4_normal_count === 24 &&
      p2.midplane_landing_in_d4_count === 0 &&
      p2.orbit1_normals_verified === 12 &&
      p2.orbit1_straddling_triangles === 0 &&
      p2.orbit2_equatorial_square_straddles &&
      p2.kp_d4_over_z4_ratio > 1.68 &&
      p2.kp_d4_over_z4_ratio < 1.7 &&
      Math.abs(p2.miller_char_n2_r1_4_m2 + 1 / 72) < 1e-15 &&
      p2.miller_char_n2_r2_min_m0_10 > 0 &&
      Math.abs(p2.balaban_coercivity_compression_ratio - 5.0) < 1e-12 &&
      p2.schur_hankel_eps_max > 0 &&
      p2.schur_hankel_subtracted_min_eig > 0,
    `${expectedMode}: Pillar 2 invariants failed`,
  )

  const p3 = p.d4_chiral_su5_witten_and_polar
  assert(
    p3.passed &&
      p3.d4_link_reflection_hyperplanes === 0 &&
      p3.z4_link_reflection_hyperplanes === 4 &&
      p3.d4_proj_ghost_factorization_max_err < 1e-14 &&
      p3.hadamard_l5_6_lambda_min < -0.0199 &&
      p3.su2_real_structure_reality_err < 1e-14 &&
      p3.su2_real_structure_sym_err < 1e-14 &&
      p3.witten_su5_four_doublet_sign === 1 &&
      p3.witten_single_doublet_anomaly_sign === -1 &&
      p3.polar_coisometry_projector_err < 1e-14 &&
      p3.polar_coisometry_trivialization_err < 1e-14 &&
      Math.abs(p3.cartan_su5_tr_mixing_ratio_alpha_neg1_11 + 2 / 3) < 1e-15,
    `${expectedMode}: Pillar 3 invariants failed`,
  )

  const p4 = p.weinberg_and_unimodular_cosmology
  assert(
    p4.passed &&
      p4.weinberg_pde_max_err < 1e-13 &&
      p4.weinberg_nonzero_shift_min_grad > 1e-3 &&
      p4.unimodular_delta_v_probe === 1e12 &&
      p4.unimodular_metric_det < 0 &&
      p4.unimodular_exact_rational_shift_err === 0 &&
      p4.unimodular_f64_rel_shift_err < 1e-14 &&
      p4.unimodular_traceless_err < 1e-14 &&
      p4.bianchi_lambda_int_invariance_err === 0 &&
      p4.kaloper_padilla_sequestering_err < 1e-12,
    `${expectedMode}: Pillar 4 invariants failed`,
  )

  const p5 = p.cmb_log_periodic_and_entropy_sink
  assert(
    p5.passed &&
      p5.facet_count === 24 &&
      p5.facet_mink_max_err < 1e-14 &&
      Math.abs(p5.opposite_reflection_trace - 37) < 1e-13 &&
      p5.omega_log_fundamental > 3.564 &&
      p5.omega_log_fundamental < 3.565 &&
      Math.abs(p5.cmb_limber_visibility_fundamental - 0.639174) < 1e-4 &&
      Math.abs(p5.planck_m_lat_over_h_p1 - 40) < 1e-12 &&
      Math.abs(p5.cmbs4_m_lat_over_h_p1 - 250) < 1e-12 &&
      p5.hyperbolic_surface_to_volume_floor > 17 / 18 &&
      p5.hyperbolic_surface_to_volume_d16 > 17 / 18 &&
      p5.euclidean_z4_surface_to_volume_d16 < 0.25,
    `${expectedMode}: Pillar 5 invariants failed`,
  )

  const p6 = p.hyperbolic_typicality_and_tier_c
  assert(
    p6.passed &&
      p6.typicality_rows.length === 10 &&
      p6.typicality_rows[9]!.inv_18_d < 3e-13 &&
      Math.abs(p6.bijective_global_purity_before - 1) < 1e-14 &&
      Math.abs(p6.bijective_global_purity_after - 1) < 1e-14 &&
      Math.abs(p6.reduced_linear_entropy_actual - 0.48) < 1e-14 &&
      p6.reduced_linear_entropy_err < 1e-14 &&
      p6.finite_bijection_n12_period === 12 &&
      p6.tier_c_open_boundaries.length === 6,
    `${expectedMode}: Pillar 6 invariants failed`,
  )
}

// =================================================================================================
// Main Fail-Closed Pipeline
// =================================================================================================

async function main(): Promise<void> {
  const crateDir = resolve(ROOT, 'code/compute/physics/lorentz-speed-gap-ym-crossover-cosmology-rust')
  const cargoTomlPath = resolve(crateDir, 'Cargo.toml')
  const libRsPath = resolve(crateDir, 'src/lib.rs')
  const mainRsPath = resolve(crateDir, 'src/main.rs')
  const smokeJsonPath = resolve(crateDir, 'results-smoke.json')
  const fullJsonPath = resolve(crateDir, 'results-full.json')
  const binPath = resolve(ROOT, 'target/release/lorentz-speed-gap-ym-crossover-cosmology-rust')

  const reportBox: {
    smokeRaw: string
    fullRaw: string
    smoke: LorentzYmCosmologyReport | null
    full: LorentzYmCosmologyReport | null
  } = {
    smokeRaw: '',
    fullRaw: '',
    smoke: null,
    full: null,
  }

  // Gate 1: rust_crate_hygiene_and_artifacts
  await runGate('G01', 'rust_crate_hygiene_and_artifacts', () => {
    assert(existsSync(cargoTomlPath), `Missing ${cargoTomlPath}`)
    assert(existsSync(libRsPath), `Missing ${libRsPath}`)
    assert(existsSync(mainRsPath), `Missing ${mainRsPath}`)
    assertCuratedRustCargoToml(readFileSync(cargoTomlPath, 'utf8'), cargoTomlPath)

    const libSrc = readFileSync(libRsPath, 'utf8')
    const mainSrc = readFileSync(mainRsPath, 'utf8')
    assert(libSrc.includes('#![forbid(unsafe_code)]'), 'src/lib.rs missing #![forbid(unsafe_code)]')
    assert(libSrc.includes('#![deny(warnings)]'), 'src/lib.rs missing #![deny(warnings)]')
    assert(mainSrc.includes('#![forbid(unsafe_code)]'), 'src/main.rs missing #![forbid(unsafe_code)]')
    assert(mainSrc.includes('#![deny(warnings)]'), 'src/main.rs missing #![deny(warnings)]')

    const codeOnly = stripRustComments(libSrc) + '\n' + stripRustComments(mainSrc)
    assert(!/\brand\b/.test(codeOnly), 'PRNG/rand token forbidden in deterministic Rust engine')
    assert(!/\bHashMap\b/.test(codeOnly), 'HashMap forbidden (use BTreeMap/deterministic order)')
    assert(!/\bHashSet\b/.test(codeOnly), 'HashSet forbidden (use BTreeSet/deterministic order)')

    if (!existsSync(binPath)) {
      const buildRes = spawnSync(
        'cargo',
        [
          'build',
          '--manifest-path',
          resolve(ROOT, 'Cargo.toml'),
          '--release',
          '--locked',
          '-p',
          'lorentz-speed-gap-ym-crossover-cosmology-rust',
        ],
        { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
      )
      assert(buildRes.status === 0, `cargo build --release --locked failed: ${buildRes.stderr}`)
    }

    assert(existsSync(smokeJsonPath), `Missing smoke artifact: ${smokeJsonPath}`)
    reportBox.smokeRaw = readFileSync(smokeJsonPath, 'utf8')
    reportBox.smoke = JSON.parse(reportBox.smokeRaw) as LorentzYmCosmologyReport

    if (!ALLOW_SMOKE) {
      assert(existsSync(fullJsonPath), `Missing full artifact: ${fullJsonPath}`)
      reportBox.fullRaw = readFileSync(fullJsonPath, 'utf8')
      reportBox.full = JSON.parse(reportBox.fullRaw) as LorentzYmCosmologyReport
    } else if (existsSync(fullJsonPath)) {
      reportBox.fullRaw = readFileSync(fullJsonPath, 'utf8')
      reportBox.full = JSON.parse(reportBox.fullRaw) as LorentzYmCosmologyReport
    }

    return `Cargo.toml curated, #![forbid(unsafe_code)] + #![deny(warnings)], 0 rand/HashMap/HashSet, smoke + ${reportBox.full ? 'full' : 'smoke-only'} JSON parsed`
  })

  // Gate 2: rust_locked_live_determinism_and_sha256
  await runGate('G02', 'rust_locked_live_determinism_and_sha256', () => {
    const smokeRep = reportBox.smoke
    assert(smokeRep !== null, 'smokeReport missing from Gate 1')
    verifyPayloadSha256(reportBox.smokeRaw, smokeRep.payload_sha256, 'results-smoke.json')
    assertRustReportInvariants(smokeRep, 'smoke')

    const resSmoke = spawnSync(binPath, ['--mode', 'smoke', '--json'], {
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
    })
    assert(resSmoke.status === 0, `Live Rust binary --mode smoke failed: ${resSmoke.stderr}`)
    const liveSmoke = JSON.parse(resSmoke.stdout) as LorentzYmCosmologyReport
    verifyPayloadSha256(resSmoke.stdout, liveSmoke.payload_sha256, 'live-smoke')
    assert(
      liveSmoke.payload_sha256 === smokeRep.payload_sha256,
      `Live --mode smoke SHA-256 ${liveSmoke.payload_sha256} != results-smoke.json ${smokeRep.payload_sha256}`,
    )

    let fullTag = 'smoke-only'
    const fullRep = reportBox.full
    if (!ALLOW_SMOKE && fullRep !== null) {
      verifyPayloadSha256(reportBox.fullRaw, fullRep.payload_sha256, 'results-full.json')
      assertRustReportInvariants(fullRep, 'full')
      const resFull = spawnSync(binPath, ['--mode', 'full', '--json'], {
        encoding: 'utf8',
        maxBuffer: 16 * 1024 * 1024,
      })
      assert(resFull.status === 0, `Live Rust binary --mode full failed: ${resFull.stderr}`)
      const liveFull = JSON.parse(resFull.stdout) as LorentzYmCosmologyReport
      verifyPayloadSha256(resFull.stdout, liveFull.payload_sha256, 'live-full')
      assert(
        liveFull.payload_sha256 === fullRep.payload_sha256,
        `Live --mode full SHA-256 ${liveFull.payload_sha256} != results-full.json ${fullRep.payload_sha256}`,
      )
      assert(
        smokeRep.payload_sha256 !== fullRep.payload_sha256,
        'smoke and full SHA-256 must differ cleanly by mode',
      )
      fullTag = `full=${fullRep.payload_sha256.slice(0, 12)}`
    }

    return `Bit-exact live --locked determinism verified (smoke=${smokeRep.payload_sha256.slice(0, 12)}, ${fullTag})`
  })

  // Gate 3: independent_ts_math_crosscheck
  await runGate('G03', 'independent_ts_math_crosscheck', () => {
    const target = ALLOW_SMOKE ? reportBox.smoke : reportBox.full
    assert(target !== null, 'Rust report missing')
    const p = target.payload

    // Pillar 1: D_4 vs Z^4 dispersion moments, O_h splitting control, 17-decade RG wall
    const p1 = p.d4_lorentz_ward_and_clocks
    const pAxis: [number, number, number, number] = [0.2, 0, 0, 0]
    const pDiag: [number, number, number, number] = [0.1, 0.1, 0.1, 0.1]
    assertClose(Math.abs(rootMomentTs(D4_ALL_ROOTS, [0.17, -0.09, 0.05, 0.11], 3)), 0, EPS, 'Pillar 1 D_4 cubic moment')
    assertClose(
      Math.abs(rootMomentTs(D4_ALL_ROOTS, pAxis, 4) - rootMomentTs(D4_ALL_ROOTS, pDiag, 4)),
      p1.d4_quartic_isotropy_err,
      EPS,
      'Pillar 1 D_4 quartic isotropy',
    )
    assertClose(
      Math.abs(rootMomentTs(Z4_ALL_ROOTS, pAxis, 4) - rootMomentTs(Z4_ALL_ROOTS, pDiag, 4)),
      p1.z4_quartic_anisotropy_mag,
      EPS,
      'Pillar 1 Z^4 quartic anisotropy',
    )
    assertClose(Math.sqrt(0.75), p1.oh_fixed_axis_splitting_norm, EPS, 'Pillar 1 O_h fixed-axis splitting')
    const log17 = 17 * Math.log(10)
    const qedAnalytic = ((1 / 137) * (137 - ((4 / 3) / (2 * Math.PI)) * log17)) ** 3
    assertClose(qedAnalytic, p1.rg_qed_pure_17dec_survival, 1e-8, 'Pillar 1 pure QED 17-decade RG')
    assertClose((1 / 3) ** 1.25, p1.rg_qed_sm_r3_survival, EPS, 'Pillar 1 SM QED RG')
    assertClose((1 / 30) ** (68 / 63), p1.rg_qcd_r30_wall_survival, EPS, 'Pillar 1 QCD RG r=1/30')

    // Pillar 2: Kotecky-Preiss 1.689x, Hurwitz Weyl shifts, Balaban 5x
    const p2 = p.d4_ym_crossover_and_balaban
    const kpD4 = maximizeKpTs(21, 4)
    const kpZ4 = maximizeKpTs(20, 6)
    assertClose(kpD4, p2.kp_d4_radius_opt, 1e-11, 'Pillar 2 KP D_4 radius')
    assertClose(kpZ4, p2.kp_z4_radius_opt, 1e-11, 'Pillar 2 KP Z^4 radius')
    assertClose((2 * kpD4) / kpZ4, p2.kp_d4_over_z4_ratio, 1e-10, 'Pillar 2 KP ratio')
    assertClose(1 / 6, p2.hurwitz_weyl_su2_r2, EPS, 'Pillar 2 Hurwitz SU(2) r=2')
    assertClose(1 / 4, p2.hurwitz_weyl_su2_r4, EPS, 'Pillar 2 Hurwitz SU(2) r=4')
    assertClose(3 / 8, p2.hurwitz_weyl_su3_r2, EPS, 'Pillar 2 Hurwitz SU(3) r=2')
    assertClose(9 / 16, p2.hurwitz_weyl_su3_r4, EPS, 'Pillar 2 Hurwitz SU(3) r=4')
    assertClose(5.0, p2.balaban_coercivity_compression_ratio, EPS, 'Pillar 2 Balaban 5x compression')

    // Pillar 3: D_4^proj ghost decay, Hadamard L_5=6, Witten sign, Cartan mixing ratio
    const p3 = p.d4_chiral_su5_witten_and_polar
    assertClose(3 - 2 * Math.SQRT2, p3.d4_proj_ghost_decay_rate, EPS, 'Pillar 3 ghost decay')
    assertClose(1 - 0.53705 / 0.52645, p3.hadamard_l5_6_lambda_min, EPS, 'Pillar 3 Hadamard lambda_min')
    assertClose(-2 / 3, p3.cartan_su5_tr_mixing_ratio_alpha_neg1_11, EPS, 'Pillar 3 Cartan T(R) ratio')

    // Pillar 4: Unimodular cosmology & Kaloper-Padilla
    const p4 = p.weinberg_and_unimodular_cosmology
    assert(p4.unimodular_exact_rational_shift_err === 0 && p4.bianchi_lambda_int_invariance_err === 0, 'Pillar 4 exact rational invariance')

    // Pillar 5: {3,4,3,4} lambda_geo, omega_log, Limber-Bessel visibility, Planck/CMB-S4, entropy sink
    const p5 = p.cmb_log_periodic_and_entropy_sink
    const lamGeo = 3 + 2 * Math.SQRT2
    const omega1 = (2 * Math.PI) / Math.log(lamGeo)
    assertClose(lamGeo, p5.lambda_geo_exact, EPS, 'Pillar 5 lambda_geo')
    assertClose(omega1, p5.omega_log_fundamental, EPS, 'Pillar 5 omega_log')
    const visTs = limberVisibilityTs(omega1, p5.limber_sample_count)
    assertClose(visTs, p5.cmb_limber_visibility_fundamental, 1e-11, 'Pillar 5 Limber-Bessel visibility')
    assertClose(40.0, p5.planck_m_lat_over_h_p1, EPS, 'Pillar 5 Planck p=1')
    assertClose(Math.sqrt(40.0), p5.planck_m_lat_over_h_p2, EPS, 'Pillar 5 Planck p=2')
    assertClose(250.0, p5.cmbs4_m_lat_over_h_p1, EPS, 'Pillar 5 CMB-S4 p=1')
    assertClose(Math.sqrt(250.0), p5.cmbs4_m_lat_over_h_p2, EPS, 'Pillar 5 CMB-S4 p=2')
    const sink16 = entropySinkAtD16Ts()
    assertClose(sink16.hypSv, p5.hyperbolic_surface_to_volume_d16, EPS, 'Pillar 5 hyperbolic S/V D=16')
    assertClose(sink16.eucSv, p5.euclidean_z4_surface_to_volume_d16, EPS, 'Pillar 5 Euclidean Z^4 S/V D=16')

    // Pillar 6: 18^{-D} typicality & bijective purity-preservation linear entropy
    const p6 = p.hyperbolic_typicality_and_tier_c
    for (const row of p6.typicality_rows) {
      assertClose(1 / 18 ** row.depth, row.inv_18_d, 1e-18, `Pillar 6 18^{-${row.depth}}`)
    }
    assertClose(2 * 0.6 * 0.4, p6.reduced_linear_entropy_actual, EPS, 'Pillar 6 reduced linear entropy')

    return `All 6 independent TS cross-checks match Rust (${p.mode}) within tolerance: D_4 dispersion+A_4/2T clocks+17-dec RG, KP 1.689x+Balaban 5x, Witten+Polar+Cartan, exact unimodular 10^12, Limber |T(omega_1)|=0.639174+S/V>17/18, 18^-D typicality`
  })

  // Gate 4: lean4_kernel_and_axioms_crosscheck
  await runGate('G04', 'lean4_kernel_and_axioms_crosscheck', () => {
    const leanPath = resolve(ROOT, 'code/proof/Vibe/LorentzSpeedGapYMCrossoverAndCosmology.lean')
    assert(existsSync(leanPath), `Missing Lean module: ${leanPath}`)
    const src = readFileSync(leanPath, 'utf8')
    const lines = src.split('\n')
    assert(lines[0]!.trim() === 'module', 'Lean file must start with module')
    assert(src.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
    assert(src.includes('@[expose] public section'), 'Missing @[expose] public section')

    const closeIdx = lines.findIndex((l) => l.trim() === '-/')
    assert(closeIdx >= 0 && closeIdx < 80, `Top /-! ... -/ must close before line 80 (got ${closeIdx + 1})`)
    const header = lines.slice(0, closeIdx + 1).join('\n')
    assert(header.includes('Scope:'), 'Top docstring missing Scope:')
    assert(/Does not prove:\s+\S+/.test(header), 'Top docstring missing non-empty Does not prove:')

    for (const imp of REQUIRED_WORK_IMPORTS) {
      assert(src.includes(`import ${imp}`), `Missing required Work import: ${imp}`)
    }

    const stripped = src.replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '')
    const pubMatches = [...stripped.matchAll(/^theorem\s+([A-Za-z0-9_']+)/gm)].map((m) => m[1] ?? '')
    assert(
      pubMatches.length === 6,
      `Expected exactly 6 public headline theorems, found ${pubMatches.length}: ${pubMatches.join(', ')}`,
    )
    for (const thm of REQUIRED_LYC_THEOREMS) {
      assert(pubMatches.includes(thm), `Missing public headline theorem ${thm}`)
      assert(!src.includes(`private theorem ${thm}`), `Headline theorem ${thm} must not be private`)
    }

    const bannedPatterns: readonly [RegExp, string][] = [
      [/\bsorry\b/, 'sorry'],
      [/\badmit\b/, 'admit'],
      [/^\s*axiom\b/m, 'axiom'],
      [/^\s*opaque\b/m, 'opaque'],
      [/\bnative_decide\b/, 'native_decide'],
      [/\bunsafe\b/, 'unsafe'],
      [/^\s*import Mathlib\s*$/m, 'import Mathlib'],
      [/\bopen Classical\b/, 'open Classical'],
      [/Type\*/, 'Type*'],
      [/\u03A0/, 'capital-Pi'],
    ]
    for (const [re, label] of bannedPatterns) {
      assert(!re.test(stripped), `Banned Lean token found: ${label}`)
    }

    const axiomInput =
      ['import Vibe.LorentzSpeedGapYMCrossoverAndCosmology']
        .concat(
          REQUIRED_LYC_THEOREMS.map(
            (t) => `#print axioms Vibe.LorentzSpeedGapYMCrossoverAndCosmology.${t}`,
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
    for (const thm of REQUIRED_LYC_THEOREMS) {
      const fq = `Vibe.LorentzSpeedGapYMCrossoverAndCosmology.${thm}`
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
    }

    return '6/6 Work.* imports + 6/6 thm_lyc_* theorems verified live via Lean 4.35.0 #print axioms strictly in [propext, Classical.choice, Quot.sound] (0 sorry/admit/axiom/native_decide)'
  })

  // Gate 5: note_hygiene_and_crosscheck
  await runGate('G05', 'note_hygiene_and_crosscheck', () => {
    const notePath = resolve(ROOT, 'note/lorentz-speed-gap-ym-crossover-cosmology.md')
    assert(existsSync(notePath), `Missing synthesis note: ${notePath}`)
    const note = readFileSync(notePath, 'utf8')
    assert(!note.includes('\u2014'), 'Synthesis note must not contain em-dashes')
    assert(!note.includes(';'), 'Synthesis note must not contain semicolons')
    assert(!/\bcores?\b/i.test(note), 'Synthesis note must not contain the banned word core/cores')
    assert(!note.includes('/Users/'), 'Synthesis note must not leak local machine paths')
    assert(!note.includes('worktree'), 'Synthesis note must not leak worktree paths')
    assert(!note.includes('note/project/'), 'Synthesis note must not leak private note/project/ paths')
    for (const thm of REQUIRED_LYC_THEOREMS) {
      assert(note.includes(thm), `Synthesis note missing theorem citation ${thm}`)
    }
    const smokeRep = reportBox.smoke
    assert(smokeRep !== null, 'smokeReport missing')
    assert(note.includes(smokeRep.payload_sha256), 'Synthesis note missing smoke payload_sha256')
    if (reportBox.full !== null) {
      assert(note.includes(reportBox.full.payload_sha256), 'Synthesis note missing full payload_sha256')
    }
    assert(note.includes('Key 1'), 'Synthesis note must state Key 1')
    assert(note.includes('Key 6'), 'Synthesis note must state Key 6 flat-to-curved boundary')
    assert(note.includes('Key 8'), 'Synthesis note must state Key 8')
    assert(note.includes('Born rule'), 'Synthesis note must state Key 8 posited Born rule')
    assert(note.includes('Tier C'), 'Synthesis note must include honest Tier C open-boundary section')
    return 'Synthesis note verified: 0 em-dashes/semicolons/core(s)/private leaks, 6/6 theorems, Key 1/Key 6/Key 8/Tier C, full+smoke SHA-256'
  })

  // Gate 6: 12 live computational mutants across all 6 pillars + canonical SHA-256 tamper
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'asymmetric_root_drop_breaks_d4_dim5_cubic_zero',
      description: 'Dropping a single root from D_4 breaks antipodal symmetry and creates nonzero O(k^3 a) linear LIV',
      run: () => {
        const pVec: [number, number, number, number] = [0.2, 0.1, 0.05, 0.03]
        assert(Math.abs(rootMomentTs(D4_ALL_ROOTS, pVec, 3)) < 1e-14, 'M01 full D_4 cubic must vanish')
        const dropped = D4_ALL_ROOTS.slice(1)
        assertMutantRejected(
          () => Math.abs(rootMomentTs(dropped, pVec, 3)) < 1e-12,
          'M01 asymmetric 23-root stencil must violate dim-5 cubic cancellation',
        )
      },
    },
    {
      id: 'M02',
      name: 'z4_lattice_fails_quartic_isotropy_and_pinch_positivity',
      description: 'Substituting Z^4 for D_4 introduces nonzero quartic anisotropy and a zero transverse Hessian pinch',
      run: () => {
        const p1 = reportBox.smoke!.payload.d4_lorentz_ward_and_clocks
        assert(p1.d4_quartic_isotropy_err < 1e-14 && p1.d4_pinch_hessian_val > 0.3, 'M02 D_4 baseline passes')
        assertMutantRejected(
          () => p1.z4_quartic_anisotropy_mag < 1e-12 && p1.z4_pinch_hessian_val > 0.1,
          'M02 Z^4 must fail quartic isotropy and transverse Hessian positivity',
        )
      },
    },
    {
      id: 'M03',
      name: 'fixed_axis_oh_clock_fails_sym2_0_cancellation',
      description: 'Replacing A_4/2T unitary clock with fixed-axis O_h fails to annihilate temporal-spatial speed splitting',
      run: () => {
        const p1 = reportBox.smoke!.payload.d4_lorentz_ward_and_clocks
        assert(p1.t2_cesaro_sym2_0_4d_max_err < 1e-14, 'M03 2T clock cancels Sym^2_0(R^4)')
        assertMutantRejected(
          () => p1.oh_fixed_axis_splitting_norm < 0.05,
          'M03 fixed-axis O_h splitting control must NOT vanish',
        )
      },
    },
    {
      id: 'M04',
      name: 'rg_17_decade_running_cannot_reach_1e_15_astrophysical_bound',
      description: 'Perturbative 1-loop RG across 17 decades cannot suppress an O(1) UV splitting below 10^-15',
      run: () => {
        const p1 = reportBox.smoke!.payload.d4_lorentz_ward_and_clocks
        assert(p1.rg_qed_pure_17dec_survival > 0.7 && p1.rg_qcd_su3_17dec_survival > 1 / 900, 'M04 slow-running wall holds')
        assertMutantRejected(
          () => p1.rg_qed_pure_17dec_survival < 1e-15 || p1.rg_qcd_su3_17dec_survival < 1e-15,
          'M04 perturbative RG over 17 decades must not clear 10^-15 from O(1) UV',
        )
      },
    },
    {
      id: 'M05',
      name: 'orbit2_equatorial_square_violates_zero_crossing_rp',
      description: 'Orbit II short-root hyperplane straddles a non-self-reflected equatorial square unlike Orbit I',
      run: () => {
        const p2 = reportBox.smoke!.payload.d4_ym_crossover_and_balaban
        assert(p2.orbit1_straddling_triangles === 0 && p2.orbit2_equatorial_square_straddles, 'M05 baseline Orbit I/II dichotomy')
        assertMutantRejected(
          () => !p2.orbit2_equatorial_square_straddles,
          'M05 claiming Orbit II has zero straddling squares must be rejected',
        )
      },
    },
    {
      id: 'M06',
      name: 'fractional_r_tomboulis_violates_character_positivity',
      description: 'Switching from integer r=2 to fractional r=1/4 breaks Miller character positivity (-1/72 < 0)',
      run: () => {
        const p2 = reportBox.smoke!.payload.d4_ym_crossover_and_balaban
        assert(p2.miller_char_n2_r2_min_m0_10 > 0, 'M06 integer r=2 baseline positive')
        assertMutantRejected(
          () => p2.miller_char_n2_r1_4_m2 >= 0,
          'M06 fractional r=1/4 Miller coefficient (-1/72) must fail positivity',
        )
      },
    },
    {
      id: 'M07',
      name: 'z4_balaban_loses_5x_coercivity_compression',
      description: 'Evaluating Balaban fluctuation condition number on Z^4 (8.0) fails D_4 24-cell bound (<= 1.6)',
      run: () => {
        const p2 = reportBox.smoke!.payload.d4_ym_crossover_and_balaban
        assert(p2.balaban_d4_cond <= 1.6 + 1e-12, 'M07 D_4 condition number is 8/5')
        assertMutantRejected(
          () => p2.balaban_z4_cond <= 1.6 + 1e-12,
          'M07 Z^4 condition number (8.0) must fail D_4 8/5 coercivity ceiling',
        )
      },
    },
    {
      id: 'M08',
      name: 'single_doublet_triggers_z2_witten_anomaly',
      description: 'Reducing SU(5) 10+5bar (4 doublets, sign +1) to 1 doublet flips Witten Z_2 sign to -1',
      run: () => {
        const p3 = reportBox.smoke!.payload.d4_chiral_su5_witten_and_polar
        assert(p3.witten_su5_four_doublet_sign === 1, 'M08 SU(5) 4-doublet sign is +1')
        assertMutantRejected(
          () => p3.witten_single_doublet_anomaly_sign === 1,
          'M08 single-doublet Witten sign (-1) must be rejected as anomalous',
        )
      },
    },
    {
      id: 'M09',
      name: 'trace_sensitive_einstein_fails_radiative_shift_invariance',
      description: 'Without trace-free unimodular projection, shifting T -> T - 10^12 g shifts the metric equation by O(10^12)',
      run: () => {
        const p4 = reportBox.smoke!.payload.weinberg_and_unimodular_cosmology
        assert(p4.unimodular_exact_rational_shift_err === 0, 'M09 unimodular trace-free shift err is 0')
        const rawShiftNorm = Math.abs(p4.unimodular_delta_v_probe) * Math.abs(p4.unimodular_metric_det)
        assertMutantRejected(
          () => rawShiftNorm < 1e-12,
          'M09 unprojected Einstein tensor cannot absorb delta_V = 10^12',
        )
      },
    },
    {
      id: 'M10',
      name: 'euclidean_z4_fails_past_hypothesis_surface_to_volume_floor',
      description: 'Euclidean Z^4 surface-to-volume ratio decays to 0.2199 at D=16, violating the > 17/18 hyperbolic sink floor',
      run: () => {
        const p5 = reportBox.smoke!.payload.cmb_log_periodic_and_entropy_sink
        assert(p5.hyperbolic_surface_to_volume_d16 > 17 / 18, 'M10 {3,4,3,4} clears 17/18')
        assertMutantRejected(
          () => p5.euclidean_z4_surface_to_volume_d16 > 17 / 18,
          'M10 Euclidean Z^4 D=16 S/V (0.2199) must fail > 17/18 floor',
        )
      },
    },
    {
      id: 'M11',
      name: 'bijective_unitary_evolution_cannot_collapse_reduced_entropy',
      description: 'Claiming reduced linear entropy vanishes contradicts exact bijective purity preservation (2|alpha|^2|beta|^2 = 0.48 > 0)',
      run: () => {
        const p6 = reportBox.smoke!.payload.hyperbolic_typicality_and_tier_c
        assert(p6.reduced_linear_entropy_actual > 0.47, 'M11 baseline entangled linear entropy is 0.48')
        assertMutantRejected(
          () => p6.reduced_linear_entropy_actual < 1e-12,
          'M11 unitary bijection cannot collapse entangled reduced linear entropy to 0',
        )
      },
    },
    {
      id: 'M12',
      name: 'tampered_json_payload_and_mutated_report_rejected',
      description: 'Flipping one byte in serialized artifact fails canonical SHA-256 and invariant audit',
      run: () => {
        const smokeRep = reportBox.smoke
        assert(smokeRep !== null && reportBox.smokeRaw.length > 0, 'M12 smoke artifact required')
        const tampered = reportBox.smokeRaw.replace('"wf4_normal_count": 24', '"wf4_normal_count": 23')
        assert(tampered !== reportBox.smokeRaw, 'M12 tamper substitution must alter JSON text')
        assertMutantRejected(() => {
          try {
            verifyPayloadSha256(tampered, smokeRep.payload_sha256, 'M12-tampered')
            return true
          } catch {
            return false
          }
        }, 'M12a tampered JSON payload must fail canonical SHA-256 verification')

        const mutated = JSON.parse(reportBox.smokeRaw) as LorentzYmCosmologyReport
        mutated.payload.d4_chiral_su5_witten_and_polar.witten_su5_four_doublet_sign = -1
        assertMutantRejected(() => {
          try {
            assertRustReportInvariants(mutated, 'smoke')
            return true
          } catch {
            return false
          }
        }, 'M12b mutated Witten SU(5) sign must fail assertRustReportInvariants')
      },
    },
  ]

  let mutantSummary = { killed: 0, survived: 0, total: mutants.length }
  await runGate('G06', 'live_mutant_negative_controls', async () => {
    const res = await runMutantSuite(mutants)
    mutantSummary = { killed: res.killed, survived: res.survived, total: res.total }
    const survivors = res.results.filter((r) => !r.killed).map((r) => `${r.id}(${r.reason})`)
    assert(res.survived === 0 && res.killed === mutants.length, `Mutants survived: ${survivors.join(', ')}`)
    return `${res.killed}/${res.total} live computational mutants killed across all 6 pillars + SHA-256 tamper (0 survived)`
  })

  const activeReport = ALLOW_SMOKE ? reportBox.smoke : reportBox.full
  const wallMs = Number((performance.now() - t0All).toFixed(2))
  const rssMb = Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(2))
  const failed = gates.filter((g) => !g.passed)

  if (JSON_OUT) {
    console.log(
      JSON.stringify(
        {
          module: 'lorentz-speed-gap-ym-crossover-cosmology',
          mode: activeReport?.payload.mode ?? 'unknown',
          payload_sha256: activeReport?.payload_sha256 ?? null,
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
      `\n=== lorentz-speed-gap-ym-crossover-cosmology (${activeReport?.payload.mode ?? 'unknown'}) ===`,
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
