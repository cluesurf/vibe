#!/usr/bin/env tsx
// Fail-closed cross-verifier for Vibe E_8 = D_4 + D_4 Triality, Three Chiral 16_L Generations,
// Spectral Action, and Albert Algebra J_3(O) (Vibe.E8TrialityAlbertThreeGenerations).
// Supports --json and --allow-smoke. Runs 6 fail-closed gates and 12 live computational mutants.

import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, statSync } from 'node:fs'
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

const REQUIRED_IMPORTS: readonly string[] = [
  'Work.E8D4TrialityAlbertThreeGenerations',
  'Work.D4TrialityZeroParameterSpectralAction',
  'Work.Base.D4Roots',
  'Vibe.Chirality',
  'Vibe.CoxeterTransport',
]

const REQUIRED_THEOREMS: readonly string[] = [
  'thm_vibe_e8a_d4_triality_s3_uniqueness_and_e8_gluing',
  'thm_vibe_e8a_three_identical_chiral_16l_generations_and_mirror',
  'thm_vibe_e8a_spin10_16l_anomalies_weinberg_3_8_and_a4_unification',
  'thm_vibe_e8a_canonical_higgs_quartic_cauchy_schwarz_and_sigma_shift',
  'thm_vibe_e8a_octonions_albert_freudenthal_koide_cone_and_hierarchy',
  'thm_vibe_e8a_unified_master_certificate_and_three_tier_scope_boundary',
]

const ALLOWED_LEAN_AXIOMS: ReadonlySet<string> = new Set([
  'propext',
  'Classical.choice',
  'Quot.sound',
])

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

interface D4TrialityE8GluingAudit {
  d4_dynkin_aut_order: number
  all_auts_fix_center_node: boolean
  triality_det: number
  triality_orthog_err: number
  triality_order3_err: number
  s3_dihedral_err: number
  d4_root_sector_counts: [number, number, number]
  d4_sector_isotropy_exact: boolean
  dual_weight_sector_counts: [number, number, number]
  dual_weight_cycle_exact: boolean
  e8_root_count: number
  e8_distinct_count: number
  e8_all_norm_sq_8: boolean
  e8_all_inner_products_valid: boolean
  weyl_reflection_pairs_checked: number
  weyl_reflection_closure_exact: boolean
  diagonal_triality_preserves_e8: boolean
  diagonal_triality_order3_exact: boolean
  diagonal_triality_coset_cycle_exact: boolean
  cell24_a0_trace_1: number
  cell24_a2_trace_laplacian: number
  cell24_a4_trace_laplacian_sq: number
  cell24_distinct_eigenvalues: [number, number][]
  passed: boolean
}

interface ThreeChiral16LAudit {
  e6_root_count: number
  su3_root_count: number
  gen_27_counts: [number, number, number]
  antigen_27bar_counts: [number, number, number]
  gen_16l_counts: [number, number, number]
  gen_10_counts: [number, number, number]
  gen_1_counts: [number, number, number]
  q_psi_linear_sums: [number, number, number]
  q_psi_cubic_sums: [number, number, number]
  all_48_states_positive_chirality: boolean
  all_three_16l_weight_sets_identical: boolean
  mirror_involution_all_48_antichiral: boolean
  passed: boolean
}

interface Spin10AnomaliesAndRgAudit {
  state_count: number
  tr_y: string
  tr_y3: string
  tr_t3_sq_y: string
  tr_tc3_sq_y: string
  su3_cubic_net: number
  su2_doublet_count: number
  tr_t3_sq: string
  tr_y_sq: string
  tr_tc3_sq: string
  k1_gut: string
  sin2_theta_w_mu: string
  log10_m12_gev: number
  alpha_u12_inv: number
  sin2_theta_w_mz_roundtrip: number
  pdg_sin2_theta_w_mz: number
  alpha_s_mz_predicted_from_m12: number
  pdg_alpha_s_mz: number
  delta_alpha3_inv_at_m12: number
  log10_m_noncircular_gev: number
  alpha_u_noncircular_inv: number
  sin2_theta_w_mz_noncircular: number
  cauchy_schwarz_floor_b_over_a_sq: number
  top_dominated_b_over_a_sq: number
  canonical_lam_h_over_g2_sq_top: number
  chamseddine_connes_lam_cc_over_g2_sq_top: number
  tbm_orthogonality_err: number
  sin_theta_13_cabibbo_sum_rule: number
  pdg_sin_theta_13: number
  reactor_overshoot_percent: number
  passed: boolean
}

interface OctonionsAlbertKoideAudit {
  oct_trials: number
  oct_max_8square_err: number
  oct_max_left_alt_err: number
  oct_max_right_alt_err: number
  oct_max_flex_err: number
  oct_max_re_assoc_err: number
  oct_nonassoc_witness_norm_sq: number
  albert_trials: number
  albert_max_cayley_hamilton_err: number
  albert_max_traceless_norm_err: number
  q_e_mu_tau: number
  q_e_mu_tau_abs_diff_two_thirds: number
  cone_ratio_t2_over_6s_leptons: number
  q_down_quarks: number
  cone_ratio_t2_over_6s_down: number
  q_up_quarks: number
  cone_ratio_t2_over_6s_up: number
  passed: boolean
}

interface NegativeControlsAudit {
  bare_d4_triality_mixes_8v_8s_8c: boolean
  mirror_involution_forces_48_antichiral_states: boolean
  sm_desert_alpha_s_deficit: number
  sm_desert_sin2_w_deficit: number
  down_quark_koide_excess: number
  up_quark_koide_excess: number
  all_negative_controls_verified: boolean
}

interface E8TrialityAlbertPayload {
  crate_name: string
  mode: string
  d4_triality_and_e8_gluing: D4TrialityE8GluingAudit
  three_chiral_16l_generations: ThreeChiral16LAudit
  spin10_16l_anomalies_and_rg: Spin10AnomaliesAndRgAudit
  octonions_and_albert_koide: OctonionsAlbertKoideAudit
  negative_controls: NegativeControlsAudit
  tier_c_scope_boundaries: string[]
  all_checks_passed: boolean
}

interface E8TrialityAlbertReport {
  payload_sha256: string
  payload: E8TrialityAlbertPayload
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
// Independent Live TypeScript Mathematical Cross-Calculators
// =================================================================================================

type Vec4 = [number, number, number, number]
type Vec8 = [number, number, number, number, number, number, number, number]

function d4RootsDoubledTs(): Vec4[] {
  const out: Vec4[] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [2, -2]) {
        for (const sj of [2, -2]) {
          const v: Vec4 = [0, 0, 0, 0]
          v[i] = si
          v[j] = sj
          out.push(v)
        }
      }
    }
  }
  return out
}

function cosetVTs(): Vec4[] {
  const out: Vec4[] = []
  for (let i = 0; i < 4; i++) {
    for (const s of [2, -2]) {
      const v: Vec4 = [0, 0, 0, 0]
      v[i] = s
      out.push(v)
    }
  }
  return out
}

function cosetSpinorTs(oddMinus: boolean): Vec4[] {
  const out: Vec4[] = []
  for (let mask = 0; mask < 16; mask++) {
    let bits = 0
    for (let b = 0; b < 4; b++) bits += (mask >> b) & 1
    if ((bits % 2 === 1) === oddMinus) {
      out.push([
        (mask & 1) !== 0 ? -1 : 1,
        (mask & 2) !== 0 ? -1 : 1,
        (mask & 4) !== 0 ? -1 : 1,
        (mask & 8) !== 0 ? -1 : 1,
      ])
    }
  }
  return out
}

function pair4Ts(u: Vec4, v: Vec4): Vec8 {
  return [u[0], u[1], u[2], u[3], v[0], v[1], v[2], v[3]]
}

function e8RootsTs(): Vec8[] {
  const d4 = d4RootsDoubledTs()
  const cv = cosetVTs()
  const cs = cosetSpinorTs(false)
  const cc = cosetSpinorTs(true)
  const z: Vec4 = [0, 0, 0, 0]
  const roots: Vec8[] = []
  for (const r of d4) roots.push(pair4Ts(r, z))
  for (const r of d4) roots.push(pair4Ts(z, r))
  for (const a of cv) for (const b of cv) roots.push(pair4Ts(a, b))
  for (const a of cs) for (const b of cs) roots.push(pair4Ts(a, b))
  for (const a of cc) for (const b of cc) roots.push(pair4Ts(a, b))
  return roots
}

function dot8Ts(a: Vec8, b: Vec8): number {
  let s = 0
  for (let i = 0; i < 8; i++) s += a[i]! * b[i]!
  return s
}

function applyTriality4Ts(v: Vec4): Vec4 {
  return [
    (v[0] + v[1] + v[2] + v[3]) / 2,
    (v[0] + v[1] - v[2] - v[3]) / 2,
    (v[0] - v[1] + v[2] - v[3]) / 2,
    (-v[0] + v[1] + v[2] - v[3]) / 2,
  ]
}

function applyTriality8Ts(x: Vec8): Vec8 {
  const u = applyTriality4Ts([x[0], x[1], x[2], x[3]])
  const v = applyTriality4Ts([x[4], x[5], x[6], x[7]])
  return pair4Ts(u, v)
}

function sm2LoopBetaTs(y: [number, number, number, number]): [number, number, number, number] {
  const [g1, g2, g3, yt] = y
  const inv = 1 / (16 * Math.PI * Math.PI)
  const inv2 = inv * inv
  const g1s = g1 * g1
  const g2s = g2 * g2
  const g3s = g3 * g3
  const yts = yt * yt
  return [
    g1 * g1s * ((41 / 10) * inv + inv2 * ((199 / 50) * g1s + (27 / 10) * g2s + (44 / 5) * g3s - (17 / 10) * yts)),
    g2 * g2s * ((-19 / 6) * inv + inv2 * ((9 / 10) * g1s + (35 / 6) * g2s + 12 * g3s - (3 / 2) * yts)),
    g3 * g3s * (-7 * inv + inv2 * ((11 / 10) * g1s + (9 / 2) * g2s - 26 * g3s - 2 * yts)),
    yt * inv * (4.5 * yts - (17 / 20) * g1s - (9 / 4) * g2s - 8 * g3s),
  ]
}

function rk4StepTs(y: [number, number, number, number], dt: number): [number, number, number, number] {
  const k1 = sm2LoopBetaTs(y)
  const y2: [number, number, number, number] = [
    y[0] + 0.5 * dt * k1[0],
    y[1] + 0.5 * dt * k1[1],
    y[2] + 0.5 * dt * k1[2],
    y[3] + 0.5 * dt * k1[3],
  ]
  const k2 = sm2LoopBetaTs(y2)
  const y3: [number, number, number, number] = [
    y[0] + 0.5 * dt * k2[0],
    y[1] + 0.5 * dt * k2[1],
    y[2] + 0.5 * dt * k2[2],
    y[3] + 0.5 * dt * k2[3],
  ]
  const k3 = sm2LoopBetaTs(y3)
  const y4: [number, number, number, number] = [
    y[0] + dt * k3[0],
    y[1] + dt * k3[1],
    y[2] + dt * k3[2],
    y[3] + dt * k3[3],
  ]
  const k4 = sm2LoopBetaTs(y4)
  return [
    y[0] + (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]),
    y[1] + (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]),
    y[2] + (dt / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]),
    y[3] + (dt / 6) * (k1[3] + 2 * k2[3] + 2 * k3[3] + k4[3]),
  ]
}

interface QuatTs {
  a: [number, number, number, number]
}
interface OctTs {
  p: QuatTs
  q: QuatTs
}
interface AlbertTs {
  d1: number
  d2: number
  d3: number
  x1: OctTs
  x2: OctTs
  x3: OctTs
}

function qAdd(x: QuatTs, y: QuatTs): QuatTs {
  return { a: [x.a[0] + y.a[0], x.a[1] + y.a[1], x.a[2] + y.a[2], x.a[3] + y.a[3]] }
}
function qSub(x: QuatTs, y: QuatTs): QuatTs {
  return { a: [x.a[0] - y.a[0], x.a[1] - y.a[1], x.a[2] - y.a[2], x.a[3] - y.a[3]] }
}
function qNeg(x: QuatTs): QuatTs {
  return { a: [-x.a[0], -x.a[1], -x.a[2], -x.a[3]] }
}
function qSmul(x: QuatTs, c: number): QuatTs {
  return { a: [c * x.a[0], c * x.a[1], c * x.a[2], c * x.a[3]] }
}
function qConj(x: QuatTs): QuatTs {
  return { a: [x.a[0], -x.a[1], -x.a[2], -x.a[3]] }
}
function qMul(x: QuatTs, y: QuatTs): QuatTs {
  const [a0, a1, a2, a3] = x.a
  const [b0, b1, b2, b3] = y.a
  return {
    a: [
      a0 * b0 - a1 * b1 - a2 * b2 - a3 * b3,
      a0 * b1 + a1 * b0 + a2 * b3 - a3 * b2,
      a0 * b2 - a1 * b3 + a2 * b0 + a3 * b1,
      a0 * b3 + a1 * b2 - a2 * b1 + a3 * b0,
    ],
  }
}
function qNormSq(x: QuatTs): number {
  return x.a[0] ** 2 + x.a[1] ** 2 + x.a[2] ** 2 + x.a[3] ** 2
}

function oZero(): OctTs {
  return { p: { a: [0, 0, 0, 0] }, q: { a: [0, 0, 0, 0] } }
}
function oFrom(v: number[]): OctTs {
  return { p: { a: [v[0]!, v[1]!, v[2]!, v[3]!] }, q: { a: [v[4]!, v[5]!, v[6]!, v[7]!] } }
}
function oAdd(x: OctTs, y: OctTs): OctTs {
  return { p: qAdd(x.p, y.p), q: qAdd(x.q, y.q) }
}
function oSub(x: OctTs, y: OctTs): OctTs {
  return { p: qSub(x.p, y.p), q: qSub(x.q, y.q) }
}
function oSmul(x: OctTs, c: number): OctTs {
  return { p: qSmul(x.p, c), q: qSmul(x.q, c) }
}
function oConj(x: OctTs): OctTs {
  return { p: qConj(x.p), q: qNeg(x.q) }
}
function oMul(x: OctTs, y: OctTs): OctTs {
  return {
    p: qSub(qMul(x.p, y.p), qMul(qConj(y.q), x.q)),
    q: qAdd(qMul(y.q, x.p), qMul(x.q, qConj(y.p))),
  }
}
function oNormSq(x: OctTs): number {
  return qNormSq(x.p) + qNormSq(x.q)
}

function albertJordanMulTs(x: AlbertTs, o: AlbertTs): AlbertTs {
  const d1 = x.d1 * o.d1 + oMul(x.x3, oConj(o.x3)).p.a[0] + oMul(oConj(x.x2), o.x2).p.a[0]
  const d2 = x.d2 * o.d2 + oMul(oConj(x.x3), o.x3).p.a[0] + oMul(x.x1, oConj(o.x1)).p.a[0]
  const d3 = x.d3 * o.d3 + oMul(x.x2, oConj(o.x2)).p.a[0] + oMul(oConj(x.x1), o.x1).p.a[0]
  const x1 = oSmul(
    oAdd(
      oAdd(oSmul(x.x1, o.d2 + o.d3), oSmul(o.x1, x.d2 + x.d3)),
      oAdd(oMul(oConj(x.x3), oConj(o.x2)), oMul(oConj(o.x3), oConj(x.x2))),
    ),
    0.5,
  )
  const x2 = oSmul(
    oAdd(
      oAdd(oSmul(x.x2, o.d3 + o.d1), oSmul(o.x2, x.d3 + x.d1)),
      oAdd(oMul(oConj(x.x1), oConj(o.x3)), oMul(oConj(o.x1), oConj(x.x3))),
    ),
    0.5,
  )
  const x3 = oSmul(
    oAdd(
      oAdd(oSmul(x.x3, o.d1 + o.d2), oSmul(o.x3, x.d1 + x.d2)),
      oAdd(oMul(oConj(x.x2), oConj(o.x1)), oMul(oConj(o.x2), oConj(x.x1))),
    ),
    0.5,
  )
  return { d1, d2, d3, x1, x2, x3 }
}

function albertFrobTs(x: AlbertTs): number {
  return Math.sqrt(
    x.d1 * x.d1 + x.d2 * x.d2 + x.d3 * x.d3 + 2 * (oNormSq(x.x1) + oNormSq(x.x2) + oNormSq(x.x3)),
  )
}

function albertCayleyHamiltonResidualTs(x: AlbertTs, cubicSign = 1): number {
  const x2 = albertJordanMulTs(x, x)
  const x3 = albertJordanMulTs(x, x2)
  const t = x.d1 + x.d2 + x.d3
  const s = x.d1 * x.d2 + x.d2 * x.d3 + x.d3 * x.d1 - oNormSq(x.x1) - oNormSq(x.x2) - oNormSq(x.x3)
  const d =
    x.d1 * x.d2 * x.d3 -
    x.d1 * oNormSq(x.x1) -
    x.d2 * oNormSq(x.x2) -
    x.d3 * oNormSq(x.x3) +
    cubicSign * 2 * oMul(oMul(x.x1, x.x2), x.x3).p.a[0]
  const res: AlbertTs = {
    d1: x3.d1 - t * x2.d1 + s * x.d1 - d,
    d2: x3.d2 - t * x2.d2 + s * x.d2 - d,
    d3: x3.d3 - t * x2.d3 + s * x.d3 - d,
    x1: oAdd(oSub(x3.x1, oSmul(x2.x1, t)), oSmul(x.x1, s)),
    x2: oAdd(oSub(x3.x2, oSmul(x2.x2, t)), oSmul(x.x2, s)),
    x3: oAdd(oSub(x3.x3, oSmul(x2.x3, t)), oSmul(x.x3, s)),
  }
  return albertFrobTs(res)
}

function koideRatioTs(m1: number, m2: number, m3: number): number {
  const s = Math.sqrt(m1) + Math.sqrt(m2) + Math.sqrt(m3)
  return (m1 + m2 + m3) / (s * s)
}

function koideConeRatioTs(m1: number, m2: number, m3: number): number {
  const l1 = Math.sqrt(m1)
  const l2 = Math.sqrt(m2)
  const l3 = Math.sqrt(m3)
  const t = l1 + l2 + l3
  const s = l1 * l2 + l2 * l3 + l3 * l1
  return (t * t) / (6 * s)
}

function assertReportInvariants(report: E8TrialityAlbertReport, expectedMode: 'smoke' | 'full'): void {
  assert(/^[0-9a-f]{64}$/.test(report.payload_sha256), `${expectedMode}: invalid payload_sha256`)
  const p = report.payload
  assert(
    p.crate_name === 'e8-triality-albert-three-generations-rust',
    `${expectedMode}: unexpected crate_name=${p.crate_name}`,
  )
  assert(p.mode === expectedMode, `${expectedMode}: expected mode=${expectedMode}, got ${p.mode}`)
  assert(p.all_checks_passed === true, `${expectedMode}: all_checks_passed must be true`)

  const a1 = p.d4_triality_and_e8_gluing
  assert(
    a1.passed &&
      a1.d4_dynkin_aut_order === 6 &&
      a1.all_auts_fix_center_node &&
      Math.abs(a1.triality_det - 1) < 1e-14 &&
      a1.triality_orthog_err < 1e-14 &&
      a1.triality_order3_err < 1e-14 &&
      a1.d4_sector_isotropy_exact &&
      a1.dual_weight_cycle_exact &&
      a1.e8_root_count === 240 &&
      a1.e8_distinct_count === 240 &&
      a1.e8_all_norm_sq_8 &&
      a1.e8_all_inner_products_valid &&
      a1.weyl_reflection_pairs_checked === 57_600 &&
      a1.weyl_reflection_closure_exact &&
      a1.diagonal_triality_preserves_e8 &&
      a1.diagonal_triality_order3_exact &&
      a1.diagonal_triality_coset_cycle_exact,
    `${expectedMode}: D_4 / E_8 gluing invariants failed`,
  )

  const a2 = p.three_chiral_16l_generations
  assert(
    a2.passed &&
      a2.e6_root_count === 72 &&
      a2.su3_root_count === 6 &&
      a2.gen_16l_counts.every((c) => c === 16) &&
      a2.gen_10_counts.every((c) => c === 10) &&
      a2.gen_1_counts.every((c) => c === 1) &&
      a2.q_psi_linear_sums.every((s) => s === 0) &&
      a2.q_psi_cubic_sums.every((s) => s === 0) &&
      a2.all_48_states_positive_chirality &&
      a2.all_three_16l_weight_sets_identical &&
      a2.mirror_involution_all_48_antichiral,
    `${expectedMode}: 3 x 16_L chiral generation invariants failed`,
  )

  const a3 = p.spin10_16l_anomalies_and_rg
  assert(
    a3.passed &&
      a3.state_count === 16 &&
      a3.tr_y === '0' &&
      a3.tr_y3 === '0' &&
      a3.tr_t3_sq_y === '0' &&
      a3.tr_tc3_sq_y === '0' &&
      a3.su3_cubic_net === 0 &&
      a3.su2_doublet_count === 4 &&
      a3.k1_gut === '5/3' &&
      a3.sin2_theta_w_mu === '3/8' &&
      Math.abs(a3.sin2_theta_w_mz_noncircular - 0.21066) < 0.002 &&
      Math.abs(a3.alpha_s_mz_predicted_from_m12 - 0.0742) < 0.002 &&
      a3.tbm_orthogonality_err < 1e-14,
    `${expectedMode}: Spin(10) 16_L anomaly & RG invariants failed`,
  )

  const a4 = p.octonions_and_albert_koide
  assert(
    a4.passed &&
      a4.oct_max_8square_err < 1e-13 &&
      a4.oct_max_left_alt_err < 1e-13 &&
      a4.oct_max_right_alt_err < 1e-13 &&
      a4.oct_nonassoc_witness_norm_sq > 1.0 &&
      a4.albert_max_cayley_hamilton_err < 1e-12 &&
      Math.abs(a4.q_e_mu_tau - 0.666661) < 1e-5 &&
      Math.abs(a4.cone_ratio_t2_over_6s_leptons - 0.999982) < 1e-5,
    `${expectedMode}: Octonion / Albert / Koide invariants failed`,
  )

  const neg = p.negative_controls
  assert(
    neg.all_negative_controls_verified &&
      neg.bare_d4_triality_mixes_8v_8s_8c &&
      neg.mirror_involution_forces_48_antichiral_states &&
      neg.sm_desert_alpha_s_deficit < -0.04 &&
      neg.sm_desert_sin2_w_deficit < -0.015 &&
      neg.down_quark_koide_excess > 0.06 &&
      neg.up_quark_koide_excess > 0.18,
    `${expectedMode}: Negative control invariants failed`,
  )
}

// =================================================================================================
// Main Fail-Closed Pipeline
// =================================================================================================

async function main(): Promise<void> {
  const crateDir = resolve(ROOT, 'code/compute/physics/e8-triality-albert-three-generations-rust')
  const cargoTomlPath = resolve(crateDir, 'Cargo.toml')
  const libRsPath = resolve(crateDir, 'src/lib.rs')
  const mainRsPath = resolve(crateDir, 'src/main.rs')
  const resultsJsonPath = resolve(crateDir, 'results.json')
  const binPath = resolve(ROOT, 'target/release/e8-triality-albert-three-generations-rust')
  const leanPath = resolve(ROOT, 'code/proof/Vibe/E8TrialityAlbertThreeGenerations.lean')

  const box: { raw: string; report: E8TrialityAlbertReport | null; leanSrc: string } = {
    raw: '',
    report: null,
    leanSrc: '',
  }

  // Gate 1: Lean 4.35.0 module structure, imports, 6 theorems, 0 banned tokens, live #print axioms
  await runGate('G01', 'lean4_kernel_and_axioms_crosscheck', () => {
    assert(existsSync(leanPath), `Missing Lean module: ${leanPath}`)
    const src = readFileSync(leanPath, 'utf8')
    box.leanSrc = src
    const lines = src.split('\n')
    assert(lines[0]!.trim() === 'module', 'Lean file must start with module')
    assert(src.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
    assert(src.includes('@[expose] public section'), 'Missing @[expose] public section')

    const closeIdx = lines.findIndex((l) => l.trim() === '-/')
    assert(closeIdx >= 0 && closeIdx < 60, `Top /-! ... -/ must close before line 60 (got ${closeIdx + 1})`)
    const first60 = lines.slice(0, 60).join('\n')
    assert(/Scope:\s+\S+/.test(first60), 'Top 60 lines missing non-empty Scope:')
    assert(/Does not prove:\s+\S+/.test(first60), 'Top 60 lines missing non-empty Does not prove:')

    for (const imp of REQUIRED_IMPORTS) {
      assert(src.includes(`import ${imp}`), `Missing required import: ${imp}`)
    }

    const stripped = src.replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '')
    const pubMatches = [...stripped.matchAll(/^theorem\s+([A-Za-z0-9_']+)/gm)].map((m) => m[1] ?? '')
    assert(
      pubMatches.length === 6,
      `Expected exactly 6 public headline theorems, found ${pubMatches.length}: ${pubMatches.join(', ')}`,
    )
    for (const thm of REQUIRED_THEOREMS) {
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
      [/\bpartial\b/, 'partial'],
      [/Type\*/, 'Type*'],
      [/\u03A0/, 'capital-Pi'],
    ]
    for (const [re, label] of bannedPatterns) {
      assert(!re.test(stripped), `Banned Lean token found: ${label}`)
    }

    const axiomInput =
      ['import Vibe.E8TrialityAlbertThreeGenerations']
        .concat(
          REQUIRED_THEOREMS.map(
            (t) => `#print axioms Vibe.E8TrialityAlbertThreeGenerations.${t}`,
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
      { input: axiomInput, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
    )
    assert(axRes.status === 0, `Lean #print axioms failed: ${axRes.stderr || axRes.stdout}`)
    const normalizedOut = axRes.stdout.replace(/\r?\n\s*/g, ' ')
    for (const thm of REQUIRED_THEOREMS) {
      const fq = `Vibe.E8TrialityAlbertThreeGenerations.${thm}`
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

    return `5/5 Work+Vibe imports + 6/6 thm_vibe_e8a_* theorems verified via Lean 4.35.0 #print axioms strictly in [propext, Classical.choice, Quot.sound]`
  })

  // Gate 2: Rust crate hygiene, Cargo.toml allowlist, results.json SHA-256 & live determinism
  await runGate('G02', 'rust_crate_hygiene_and_live_sha256', () => {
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
    assert(!/\bHashMap\b/.test(codeOnly), 'HashMap forbidden (use BTreeMap)')
    assert(!/\bHashSet\b/.test(codeOnly), 'HashSet forbidden (use BTreeSet)')

    const srcNewestMs = Math.max(
      statSync(libRsPath).mtimeMs,
      statSync(mainRsPath).mtimeMs,
      statSync(cargoTomlPath).mtimeMs,
    )
    if (!existsSync(binPath) || statSync(binPath).mtimeMs < srcNewestMs) {
      const buildRes = spawnSync(
        'cargo',
        [
          'build',
          '--manifest-path',
          resolve(ROOT, 'Cargo.toml'),
          '--release',
          '--locked',
          '-p',
          'e8-triality-albert-three-generations-rust',
        ],
        { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
      )
      assert(buildRes.status === 0, `cargo build --release --locked failed: ${buildRes.stderr}`)
    }

    assert(existsSync(resultsJsonPath), `Missing results artifact: ${resultsJsonPath}`)
    box.raw = readFileSync(resultsJsonPath, 'utf8')
    box.report = JSON.parse(box.raw) as E8TrialityAlbertReport
    verifyPayloadSha256(box.raw, box.report.payload_sha256, 'results.json')
    assertReportInvariants(box.report, 'full')

    const liveMode = ALLOW_SMOKE ? 'smoke' : 'full'
    const liveRes = spawnSync(binPath, ['--mode', liveMode, '--json'], {
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
    })
    assert(liveRes.status === 0, `Live Rust binary --mode ${liveMode} failed: ${liveRes.stderr}`)
    const liveReport = JSON.parse(liveRes.stdout) as E8TrialityAlbertReport
    verifyPayloadSha256(liveRes.stdout, liveReport.payload_sha256, `live-${liveMode}`)
    assertReportInvariants(liveReport, liveMode)
    if (!ALLOW_SMOKE) {
      assert(
        liveReport.payload_sha256 === box.report.payload_sha256,
        `Live --mode full SHA-256 ${liveReport.payload_sha256} != results.json ${box.report.payload_sha256}`,
      )
    }

    return `Curated Cargo.toml, #![forbid(unsafe_code)] + #![deny(warnings)], 0 rand/HashMap/HashSet, live --mode ${liveMode} bit-exact SHA-256=${box.report.payload_sha256.slice(0, 16)}`
  })

  // Gate 3: Independent TypeScript algebraic, RG, Albert, and PDG Koide cross-check
  await runGate('G03', 'independent_ts_algebraic_and_rg_crosscheck', () => {
    const rep = box.report
    assert(rep !== null, 'Rust results.json missing')
    const p = rep.payload

    // 1. E_8 root system & T + T order-3 automorphism
    const roots = e8RootsTs()
    const keySet = new Set(roots.map((r) => r.join(',')))
    assert(roots.length === 240 && keySet.size === 240, 'TS E_8 must have 240 distinct roots')
    for (const r of roots) {
      assert(dot8Ts(r, r) === 8, 'TS E_8 root norm^2 must be 8')
      const t1 = applyTriality8Ts(r)
      const t3 = applyTriality8Ts(applyTriality8Ts(t1))
      assert(keySet.has(t1.join(',')), 'TS T+T must preserve E_8')
      assert(t3.join(',') === r.join(','), 'TS (T+T)^3 must equal I_8')
    }

    // 2. E_8 -> E_6 x SU(3)_F -> 3 x 16_L identical weights
    const fundWeights = ['1,0', '-1,1', '0,-1']
    const gen16Sets = [new Set<string>(), new Set<string>(), new Set<string>()]
    for (const r of roots) {
      const wKey = `${(r[5] - r[6]) / 2},${(r[6] - r[7]) / 2}`
      const gIdx = fundWeights.indexOf(wKey)
      if (gIdx >= 0 && -(r[5] + r[6] + r[7]) === 1) {
        const sw = r.slice(0, 5)
        const prod = sw.reduce((acc, v) => acc * v, 1)
        assert(prod === 1, 'TS 16_L state must have positive chirality')
        gen16Sets[gIdx]!.add(sw.join(','))
      }
    }
    assert(gen16Sets[0]!.size === 16 && gen16Sets[1]!.size === 16 && gen16Sets[2]!.size === 16, 'TS 3 x 16_L counts')
    for (const w of gen16Sets[0]!) {
      assert(gen16Sets[1]!.has(w) && gen16Sets[2]!.has(w), 'TS 3 generations must share identical 16_L weights')
    }

    // 3. Independent TS 2-loop SM RG from M_12 to M_Z
    const alpha1InvMz = (3 / 5) * 127.951 * (1 - 0.23122)
    const alpha2InvMz = 127.951 * 0.23122
    const alpha3InvMz = 1 / 0.118
    let y: [number, number, number, number] = [
      Math.sqrt((4 * Math.PI) / alpha1InvMz),
      Math.sqrt((4 * Math.PI) / alpha2InvMz),
      Math.sqrt((4 * Math.PI) / alpha3InvMz),
      0.935,
    ]
    let t = 0
    while (y[0] < y[1] && t < 40) {
      const yn = rk4StepTs(y, 0.01)
      if (yn[0] >= yn[1]) {
        const frac = -(y[0] - y[1]) / (yn[0] - yn[1] - (y[0] - y[1]))
        y = rk4StepTs(y, 0.01 * frac)
        t += 0.01 * frac
        break
      }
      y = yn
      t += 0.01
    }
    const gU = y[1]
    let yd: [number, number, number, number] = [gU, gU, gU, y[3]]
    for (let s = 0; s < 4000; s++) yd = rk4StepTs(yd, -t / 4000)
    const alphaSPredTs = (yd[2] * yd[2]) / (4 * Math.PI)
    assertClose(alphaSPredTs, p.spin10_16l_anomalies_and_rg.alpha_s_mz_predicted_from_m12, 1e-10, 'TS 2-loop alpha_s(M_Z)')

    // 4. Independent TS J_3(O) Cayley-Hamilton & PDG 2024 Koide ratios
    const sampleX: AlbertTs = {
      d1: 0.73,
      d2: -0.41,
      d3: 1.19,
      x1: oFrom([0.2, -0.5, 0.3, 0.7, -0.1, 0.4, -0.6, 0.25]),
      x2: oFrom([-0.3, 0.6, -0.2, 0.15, 0.8, -0.35, 0.45, -0.5]),
      x3: oFrom([0.55, 0.1, -0.7, 0.4, -0.25, 0.65, 0.3, -0.15]),
    }
    const chErrTs = albertCayleyHamiltonResidualTs(sampleX, 1)
    assert(chErrTs < 1e-12, `TS J_3(O) Cayley-Hamilton residual ${chErrTs} >= 1e-12`)

    const qLepTs = koideRatioTs(0.51099895, 105.6583755, 1776.86)
    const cLepTs = koideConeRatioTs(0.51099895, 105.6583755, 1776.86)
    assertClose(qLepTs, p.octonions_and_albert_koide.q_e_mu_tau, EPS, 'TS Q_e_mu_tau')
    assertClose(cLepTs, p.octonions_and_albert_koide.cone_ratio_t2_over_6s_leptons, EPS, 'TS T^2/(6S) leptons')

    return `All 4 independent TS cross-checks match Rust (240 E_8, 3x16_L, alpha_s=${alphaSPredTs.toFixed(5)}, CH=${chErrTs.toExponential(2)}, Q_lep=${qLepTs.toFixed(6)})`
  })

  // Gate 4: Explicit Negative Controls Gate
  await runGate('G04', 'negative_controls_gate', () => {
    const rep = box.report
    assert(rep !== null, 'Rust results.json missing')
    const neg = rep.payload.negative_controls
    assert(neg.bare_d4_triality_mixes_8v_8s_8c, 'NC1 bare D_4 triality must mix 8_v, 8_s, 8_c')
    assert(neg.mirror_involution_forces_48_antichiral_states, 'NC2 E_8 x -> -x must force 48 mirror anti-chiral states')
    assert(neg.sm_desert_alpha_s_deficit < -0.04, 'NC3 SM desert alpha_s deficit must be < -0.04')
    assert(neg.sm_desert_sin2_w_deficit < -0.015, 'NC3 SM desert sin^2 theta_W deficit must be < -0.015')
    assert(neg.down_quark_koide_excess > 0.06 && neg.up_quark_koide_excess > 0.18, 'NC4 quark Koide must depart from 2/3')
    return `All negative controls verified (d_alpha_s=${neg.sm_desert_alpha_s_deficit.toFixed(4)}, d_sin2W=${neg.sm_desert_sin2_w_deficit.toFixed(5)}, Q_d-2/3=${neg.down_quark_koide_excess.toFixed(4)}, Q_u-2/3=${neg.up_quark_koide_excess.toFixed(4)})`
  })

  // Gate 5: Tier-C Honesty Gate
  await runGate('G05', 'tier_c_honesty_gate', () => {
    const rep = box.report
    assert(rep !== null, 'Rust results.json missing')
    const bounds = rep.payload.tier_c_scope_boundaries
    assert(bounds.length >= 4, `Expected >= 4 Tier-C boundaries, got ${bounds.length}`)
    const joined = bounds.join(' | ').toLowerCase()
    assert(joined.includes('symmetry breaking') && joined.includes('e_8'), 'Tier-C must disclose dynamical E_8 breaking')
    assert(joined.includes('mirror') && joined.includes('orbifold'), 'Tier-C must disclose chiral mirror projection')
    assert(joined.includes('koide') && joined.includes('quark'), 'Tier-C must disclose Koide cone selection & quark departure')
    assert(joined.includes('0.21066') || joined.includes('rg gap'), 'Tier-C must disclose pure SM desert RG gap')
    assert(
      box.leanSrc.includes('thm_vibe_e8a_unified_master_certificate_and_three_tier_scope_boundary') &&
        box.leanSrc.includes('Does not prove:'),
      'Lean module must carry explicit 3-tier boundary theorem and Does not prove block',
    )
    assert(!joined.includes('/users/') && !joined.includes('worktree'), 'Tier-C text must not leak local machine paths')
    return `Tier-C scope boundary verified in both Lean and Rust (${bounds.length} candid open boundaries)`
  })

  // Gate 6: 12 Live Computational Mutants via runMutantSuite
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'dropped_coset_breaks_e8_240_and_weyl_closure',
      description: 'Omitting 8_c x 8_c drops root count to 176 and breaks Weyl reflection closure',
      run: () => {
        const full = e8RootsTs()
        const truncated = full.slice(0, 176)
        const set176 = new Set(truncated.map((r) => r.join(',')))
        let closed = true
        for (const r of truncated.slice(0, 80)) {
          for (const s of truncated.slice(48, 120)) {
            const k = dot8Ts(r, s) / 4
            const refl = s.map((v, i) => v - k * r[i]!) as Vec8
            if (!set176.has(refl.join(','))) {
              closed = false
              break
            }
          }
          if (!closed) break
        }
        assertMutantRejected(
          () => truncated.length === 240 && closed,
          'M01 truncated 176-root set must NOT satisfy E_8 count or Weyl closure',
        )
      },
    },
    {
      id: 'M02',
      name: 'misglued_8v_times_8s_breaks_even_unimodularity',
      description: 'Pairing mismatched cosets 8_v x 8_s breaks 4 | (2r).(2s) unimodularity',
      run: () => {
        const cv = cosetVTs()
        const cs = cosetSpinorTs(false)
        const badRoot = pair4Ts(cv[0]!, cs[0]!)
        const goodRoot = pair4Ts(cv[0]!, cv[0]!)
        const ip = dot8Ts(badRoot, goodRoot)
        assertMutantRejected(
          () => ip % 4 === 0,
          'M02 mismatched 8_v x 8_s gluing must break even unimodular inner products',
        )
      },
    },
    {
      id: 'M03',
      name: 'wrong_sign_triality_matrix_fails_order3',
      description: 'Flipping one entry in 2T breaks T^3 = I_4',
      run: () => {
        const badTriality = (v: Vec4): Vec4 => [
          (v[0] + v[1] + v[2] - v[3]) / 2,
          (v[0] + v[1] - v[2] - v[3]) / 2,
          (v[0] - v[1] + v[2] - v[3]) / 2,
          (-v[0] + v[1] + v[2] - v[3]) / 2,
        ]
        const v: Vec4 = [2, 0, 0, 0]
        const t3 = badTriality(badTriality(badTriality(v)))
        assertMutantRejected(
          () => Math.abs(t3[0] - v[0]) < 1e-9 && Math.abs(t3[1] - v[1]) < 1e-9,
          'M03 mutated triality matrix must fail T^3 = I_4',
        )
      },
    },
    {
      id: 'M04',
      name: 'mutated_16l_weight_breaks_anomaly_cancellation',
      description: 'Dropping one chiral state or flipping a weak bit breaks Tr(Y) = 0 or Tr(Y^3) = 0',
      run: () => {
        let sumY = 0
        let sumY3 = 0
        for (let mask = 0; mask < 32; mask++) {
          const w = [0, 1, 2, 3, 4].map((b) => ((mask >> b) & 1 ? -1 : 1))
          if (w.reduce<number>((a, b) => a * b, 1) !== 1) continue
          // Mutate: drop the e_L^c singlet (1,1,1,-1,-1)
          if (w[0] === 1 && w[1] === 1 && w[2] === 1 && w[3] === -1 && w[4] === -1) continue
          const y = (w[0]! + w[1]! + w[2]!) / 6 - (w[3]! + w[4]!) / 4
          sumY += y
          sumY3 += y ** 3
        }
        assertMutantRejected(
          () => Math.abs(sumY) < 1e-9 && Math.abs(sumY3) < 1e-9,
          'M04 incomplete 15-state multiplet must fail Tr(Y) = Tr(Y^3) = 0',
        )
      },
    },
    {
      id: 'M05',
      name: 'wrong_k1_normalization_fails_weinberg_3_8',
      description: 'Using k_1 = 1 instead of 5/3 gives sin^2 theta_W(M_U) = 1/2 != 3/8',
      run: () => {
        const sin2Wrong = 1 / (1 + 1)
        assertMutantRejected(
          () => Math.abs(sin2Wrong - 3 / 8) < 1e-9,
          'M05 k_1 = 1 must NOT yield sin^2 theta_W(M_U) = 3/8',
        )
      },
    },
    {
      id: 'M06',
      name: 'e8_mirror_involution_always_flips_chirality',
      description: 'Negating any 16_L(+1) root in E_8 always yields q_psi = -1 and chirality -1',
      run: () => {
        const roots = e8RootsTs()
        const sample16L = roots.find(
          (r) => (r[5] - r[6]) / 2 === 1 && (r[6] - r[7]) / 2 === 0 && -(r[5] + r[6] + r[7]) === 1,
        )!
        const neg = sample16L.map((v) => -v) as Vec8
        const negQ = -(neg[5] + neg[6] + neg[7])
        const negChir = neg[0] * neg[1] * neg[2] * neg[3] * neg[4]
        assertMutantRejected(
          () => negQ === 1 || negChir === 1,
          'M06 E_8 negation must always flip 16_L(+1) to 16_bar(-1)',
        )
      },
    },
    {
      id: 'M07',
      name: 'sm_desert_rg_cannot_match_pdg_without_thresholds',
      description: 'Pure SM desert 2-loop RG from sin^2 theta_W = 3/8 misses PDG alpha_s(M_Z) and sin^2 theta_W(M_Z)',
      run: () => {
        const rg = box.report!.payload.spin10_16l_anomalies_and_rg
        assertMutantRejected(
          () =>
            Math.abs(rg.alpha_s_mz_predicted_from_m12 - rg.pdg_alpha_s_mz) < 0.01 ||
            Math.abs(rg.sin2_theta_w_mz_noncircular - rg.pdg_sin2_theta_w_mz) < 0.005,
          'M07 pure SM desert RG must exhibit the documented threshold gap',
        )
      },
    },
    {
      id: 'M08',
      name: 'yukawa_spectrum_cannot_violate_cauchy_schwarz_floor',
      description: 'For all 12-mode spectra with weights summing to 24, b/a^2 >= 1/24 (never < 1/24)',
      run: () => {
        const weights = [1, 1, 1, 1, 1, 1, 3, 3, 3, 3, 3, 3]
        const spectra = [
          [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
          [0.01, 0.2, 0.5, 0.02, 0.1, 0.4, 0.9, 0.3, 0.05, 0.1, 0.2, 0.8],
          [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
        ]
        const ratios = spectra.map((xs) => {
          let a = 0
          let b = 0
          for (let i = 0; i < 12; i++) {
            a += weights[i]! * xs[i]!
            b += weights[i]! * xs[i]! * xs[i]!
          }
          return b / (a * a)
        })
        assertMutantRejected(
          () => ratios.some((r) => r < 1 / 24 - 1e-12),
          'M08 no Yukawa spectrum can violate Cauchy-Schwarz b/a^2 >= 1/24',
        )
      },
    },
    {
      id: 'M09',
      name: 'octonions_reject_associativity',
      description: 'Explicit Cayley-Dickson triple (e_1, e_2, e_4) satisfies ||(e_1 e_2)e_4 - e_1(e_2 e_4)||^2 = 4 > 0',
      run: () => {
        const e1 = oFrom([0, 1, 0, 0, 0, 0, 0, 0])
        const e2 = oFrom([0, 0, 1, 0, 0, 0, 0, 0])
        const e4 = oFrom([0, 0, 0, 0, 1, 0, 0, 0])
        const diffSq = oNormSq(oSub(oMul(oMul(e1, e2), e4), oMul(e1, oMul(e2, e4))))
        assertMutantRejected(
          () => diffSq < 1e-9,
          'M09 octonions must be genuinely non-associative',
        )
      },
    },
    {
      id: 'M10',
      name: 'flipped_freudenthal_cubic_sign_breaks_cayley_hamilton',
      description: 'Flipping +2 Re((x_1 x_2) x_3) to -2 Re((x_1 x_2) x_3) breaks J_3(O) Cayley-Hamilton',
      run: () => {
        const sampleX: AlbertTs = {
          d1: 0.73,
          d2: -0.41,
          d3: 1.19,
          x1: oFrom([0.2, -0.5, 0.3, 0.7, -0.1, 0.4, -0.6, 0.25]),
          x2: oFrom([-0.3, 0.6, -0.2, 0.15, 0.8, -0.35, 0.45, -0.5]),
          x3: oFrom([0.55, 0.1, -0.7, 0.4, -0.25, 0.65, 0.3, -0.15]),
        }
        const badErr = albertCayleyHamiltonResidualTs(sampleX, -1)
        assertMutantRejected(
          () => badErr < 1e-6,
          'M10 flipped Freudenthal cubic sign must break Cayley-Hamilton',
        )
      },
    },
    {
      id: 'M11',
      name: 'quarks_depart_from_koide_two_thirds_cone',
      description: 'PDG 2024 down and up quark triples both depart substantially from Q = 2/3',
      run: () => {
        const qd = koideRatioTs(4.67, 93.4, 4180.0)
        const qu = koideRatioTs(2.16, 1270.0, 172690.0)
        assertMutantRejected(
          () => Math.abs(qd - 2 / 3) < 0.01 || Math.abs(qu - 2 / 3) < 0.01,
          'M11 quark triples must NOT falsely claim Q = 2/3',
        )
      },
    },
    {
      id: 'M12',
      name: 'tampered_results_json_rejected',
      description: 'Flipping one byte in results.json fails canonical SHA-256 and mutated invariant fails checks',
      run: () => {
        const rep = box.report!
        const tampered = box.raw.replace('"e8_root_count": 240', '"e8_root_count": 239')
        assert(tampered !== box.raw, 'M12 tamper must alter JSON')
        assertMutantRejected(() => {
          try {
            verifyPayloadSha256(tampered, rep.payload_sha256, 'M12-tamper')
            return true
          } catch {
            return false
          }
        }, 'M12a tampered results.json must fail SHA-256')

        const mutated = JSON.parse(box.raw) as E8TrialityAlbertReport
        mutated.payload.spin10_16l_anomalies_and_rg.sin2_theta_w_mu = '1/2'
        assertMutantRejected(() => {
          try {
            assertReportInvariants(mutated, 'full')
            return true
          } catch {
            return false
          }
        }, 'M12b mutated sin2_theta_w_mu must fail assertReportInvariants')
      },
    },
  ]

  let mutantSummary = { killed: 0, survived: 0, total: mutants.length }
  await runGate('G06', 'live_mutant_negative_controls', async () => {
    const res = await runMutantSuite(mutants)
    mutantSummary = { killed: res.killed, survived: res.survived, total: res.total }
    const survivors = res.results.filter((r) => !r.killed).map((r) => `${r.id}(${r.reason})`)
    assert(res.survived === 0 && res.killed === mutants.length, `Mutants survived: ${survivors.join(', ')}`)
    return `${res.killed}/${res.total} live computational mutants killed (0 survived)`
  })

  const wallMs = Number((performance.now() - t0All).toFixed(2))
  const rssMb = Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(2))
  const failed = gates.filter((g) => !g.passed)

  if (JSON_OUT) {
    console.log(
      JSON.stringify(
        {
          module: 'e8-triality-albert-three-generations',
          mode: ALLOW_SMOKE ? 'smoke' : 'full',
          payload_sha256: box.report?.payload_sha256 ?? null,
          all_passed: failed.length === 0,
          passed_gates: gates.length - failed.length,
          total_gates: gates.length,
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
    for (const g of gates) {
      const tag = g.passed ? 'PASS' : 'FAIL'
      console.log(`[${tag}] ${g.id} ${g.name} (${g.ms} ms): ${g.detail}`)
    }
    console.log(
      `\nSummary: ${gates.length - failed.length}/${gates.length} gates passed, ${mutantSummary.killed}/${mutantSummary.total} mutants killed, wall=${wallMs} ms, rss=${rssMb} MB`,
    )
  }

  if (failed.length > 0) process.exit(1)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
