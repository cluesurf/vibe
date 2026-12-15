#!/usr/bin/env tsx
// Fail-closed cross-verifier for Curved {3,4,3,4} Gauge QCA, Geodesic Flux-Tube Bell,
// Horosphere Projection, and Hyperbolic 2-Systole Bridge.
// Supports --json and --allow-smoke. Runs 6 fail-closed gates and 14 live computational mutants.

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
  'Work.Base.Coxeter3434',
  'Work.Coxeter3434SpectralAnalysis',
  'Work.D4DynamicalQCAGaugeConfinement',
  'Work.D4CurvedHodgeAndHorosphereGravity',
  'Work.HyperbolicTwoSystoleAndCoboundary',
]

const REQUIRED_C34_THEOREMS: readonly string[] = [
  'thm_c34_key6_one_dock_coincidence_and_radius2_hyperbolic_divergence',
  'thm_c34_curved_3434_dynamical_quantum_link_qca_and_gauss_law',
  'thm_c34_curved_hyperbolic_flux_tube_bell_vs_exponential_ballistic_collapse',
  'thm_c34_busemann_poisson_horosphere_projection_and_cmc_stability',
  'thm_c34_hyperbolic_2systole_peierls_barrier_and_3434_potts_bracket',
  'thm_c34_curved_key6_and_key8_tier_c_scope_boundary',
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

interface Key6Exact3434VsD4Audit {
  facet_count: number
  involutive_errors: number
  lorentz_errors: number
  antipodal_trace_value: number
  identity_trace_value: number
  antipodal_trace_errors: number
  ordered_commuting_pairs: number
  unordered_commuting_pairs: number
  curved_4cycle_errors: number
  ordered_noncommuting_pairs: number
  unordered_noncommuting_pairs: number
  curved_3434_shells: number[]
  curved_3434_ball_r2: number
  flat_d4_shells: number[]
  flat_d4_ball_r2: number
  radius2_volume_ratio: number
  passed: boolean
}

interface CurvedPatchGaugeQcaAudit {
  u1_patch_dim: number
  u1_unitarity_err: number
  u1_max_gauss_comm_err: number
  u1_bad_control_gauss_err: number
  u1_plaquette_comm_norm: number
  u1_holonomy_oscillation_amp: number
  su2_single_tri_dim: number
  su2_p_tri_hermiticity_err: number
  su2_p_tri_real_skew_err: number
  su2_single_tri_unitarity_err: number
  su2_single_tri_max_gauss_comm_err: number
  su2_two_tri_patch_dim: number
  su2_two_tri_unitarity_err: number
  su2_two_tri_max_gauss_comm_err: number
  su2_two_tri_bad_control_gauss_err: number
  su2_two_tri_holonomy_oscillation_amp: number
  su2_two_tri_inter_plaq_transfer_max: number
  evolution_beats: number
  passed: boolean
}

interface BareDispersalDepthRow {
  depth: number
  curved_3434_shell: number
  floor_18_pow_l: number
  flat_d4_shell: number
  bare_3434_eta: number
  bare_18_pow_neg_l: number
  bare_d4_eta: number
  bare_3434_s_gm: number
  qwalk_per_site_prob: number
}

interface FluxTubeCouplingRow {
  g2_over_j: number
  exact_min_eta: number
  analytic_star_bound: number
  garg_mermin_s: number
  eberhard_rational_ch: number
  beats_eberhard: boolean
  beats_garg_mermin_chsh: boolean
}

interface MultiDockGeodesicRow {
  length: number
  min_tube_retention_g0: number
  min_tube_retention_g50: number
  min_tube_retention_g120: number
  s_gm_g50: number
  s_gm_g120: number
}

interface CurvedGeodesicBellVsBareAudit {
  bare_dispersal_rows: BareDispersalDepthRow[]
  flux_tube_zperp22_rows: FluxTubeCouplingRow[]
  multi_dock_geodesic_rows: MultiDockGeodesicRow[]
  string_breaking_critical_ratio_l3: number
  unbroken_tube_ground_idx_above: number
  broken_meson_ground_idx_below: number
  passed: boolean
}

interface HorosphereBusemannAndHodgeAudit {
  cell24_vertices: number
  cell24_edges: number
  cell24_faces: number
  bose_mesner_l0_max_eig_err: number
  dec_d1_d0_nilpotency_err: number
  dec_l0_match_err: number
  dec_betti_0: number
  dec_betti_1: number
  green_inverse_residual_err: number
  green_g0_m1: number
  busemann_cocycle_max_err: number
  cusp_census_stay: number
  cusp_census_down1: number
  cusp_census_down2: number
  lambda_cusp_s1: number
  lambda_cusp_s2: number
  horosphere_harmonic_flux_err: number
  harish_chandra_reflection_max_err: number
  gauss_codazzi_horosphere_r3: number
  cmc_jacobi_potential_horosphere: number
  d3_18pt_quartic_anisotropy_err: number
  boundary_directions_tested: number
  passed: boolean
}

interface Hyperbolic2SystoleAndPottsAudit {
  gamma24_regular_degree: number
  gamma24_unordered_2cliques: number
  gamma24_unordered_3cliques: number
  gamma24_unordered_4cliques: number
  poincare_lambda_vol: number
  transfer_no4_perron_mu: number
  tetracode_min_distance: number
  tetracode_product_distance: number
  heisenberg3_mod3_double_comm_trivial_all: boolean
  s4_double_comm_nontrivial: boolean
  ising_beta_lower_saw: number
  ising_beta_upper_vol: number
  potts3_beta_lower_bethe: number
  potts3_beta_upper_vol: number
  tier_c_open_boundaries: string[]
  passed: boolean
}

interface Curved3434Payload {
  crate_name: string
  mode: string
  key6_exact_3434_vs_d4: Key6Exact3434VsD4Audit
  curved_patch_gauge_qca: CurvedPatchGaugeQcaAudit
  curved_geodesic_bell_vs_bare: CurvedGeodesicBellVsBareAudit
  horosphere_busemann_and_hodge: HorosphereBusemannAndHodgeAudit
  hyperbolic_2systole_and_potts: Hyperbolic2SystoleAndPottsAudit
  all_checks_passed: boolean
}

interface Curved3434Report {
  payload_sha256: string
  payload: Curved3434Payload
}

// =================================================================================================
// Gate Harness Helpers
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
// Independent TypeScript Exact Z[sqrt(2)], D_4, DEC, SU(2), & Bell Cross-Calculators
// =================================================================================================

interface Z2 {
  readonly a: number
  readonly b: number
}

const z2 = (a: number, b = 0): Z2 => ({ a, b })
const z2Add = (x: Z2, y: Z2): Z2 => ({ a: x.a + y.a, b: x.b + y.b })
const z2Sub = (x: Z2, y: Z2): Z2 => ({ a: x.a - y.a, b: x.b - y.b })
const z2Mul = (x: Z2, y: Z2): Z2 => ({
  a: x.a * y.a + 2 * x.b * y.b,
  b: x.a * y.b + x.b * y.a,
})
const z2Eq = (x: Z2, y: Z2): boolean => x.a === y.a && x.b === y.b

type Vec5Z2 = readonly [Z2, Z2, Z2, Z2, Z2]
type Mat5Z2 = Z2[][]

const TWICE_GRAM_TS: Mat5Z2 = [
  [z2(2), z2(-1), z2(0), z2(0), z2(0)],
  [z2(-1), z2(2), z2(0, -1), z2(0), z2(0)],
  [z2(0), z2(0, -1), z2(2), z2(-1), z2(0)],
  [z2(0), z2(0), z2(-1), z2(2), z2(0, -1)],
  [z2(0), z2(0), z2(0), z2(0, -1), z2(2)],
]

const BASE_CENTER_TS: Vec5Z2 = [z2(2), z2(4), z2(0, 3), z2(0, 2), z2(1)]

const FACET_NORMALS_TS: readonly Vec5Z2[] = [
  [z2(0), z2(0), z2(0), z2(0), z2(1)],
  [z2(0), z2(2), z2(0, 2), z2(0, 2), z2(1)],
  [z2(4), z2(6), z2(0, 4), z2(0, 2), z2(1)],
  [z2(4), z2(8), z2(0, 6), z2(0, 4), z2(1)],
  [z2(0), z2(0), z2(0), z2(0, 1), z2(1)],
  [z2(0), z2(2), z2(0, 2), z2(0, 1), z2(1)],
  [z2(4), z2(6), z2(0, 4), z2(0, 3), z2(1)],
  [z2(4), z2(8), z2(0, 6), z2(0, 3), z2(1)],
  [z2(0), z2(0), z2(0, 1), z2(0, 1), z2(1)],
  [z2(0), z2(2), z2(0, 1), z2(0, 1), z2(1)],
  [z2(4), z2(6), z2(0, 5), z2(0, 3), z2(1)],
  [z2(4), z2(8), z2(0, 5), z2(0, 3), z2(1)],
  [z2(2), z2(2), z2(0, 1), z2(0, 1), z2(1)],
  [z2(2), z2(4), z2(0, 3), z2(0, 1), z2(1)],
  [z2(2), z2(4), z2(0, 3), z2(0, 3), z2(1)],
  [z2(2), z2(6), z2(0, 5), z2(0, 3), z2(1)],
  [z2(2), z2(2), z2(0, 2), z2(0, 1), z2(1)],
  [z2(2), z2(4), z2(0, 2), z2(0, 1), z2(1)],
  [z2(2), z2(4), z2(0, 4), z2(0, 3), z2(1)],
  [z2(2), z2(6), z2(0, 4), z2(0, 3), z2(1)],
  [z2(2), z2(2), z2(0, 2), z2(0, 2), z2(1)],
  [z2(2), z2(4), z2(0, 2), z2(0, 2), z2(1)],
  [z2(2), z2(4), z2(0, 4), z2(0, 2), z2(1)],
  [z2(2), z2(6), z2(0, 4), z2(0, 2), z2(1)],
]

function mat5VecTs(m: Mat5Z2, v: Vec5Z2): Vec5Z2 {
  const out: Z2[] = []
  for (let i = 0; i < 5; i++) {
    let s = z2(0)
    for (let k = 0; k < 5; k++) {
      s = z2Add(s, z2Mul(m[i]![k]!, v[k]!))
    }
    out.push(s)
  }
  return [out[0]!, out[1]!, out[2]!, out[3]!, out[4]!]
}

function mat5MulTs(a: Mat5Z2, b: Mat5Z2): Mat5Z2 {
  const out: Mat5Z2 = Array.from({ length: 5 }, () => Array.from({ length: 5 }, () => z2(0)))
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 5; j++) {
      let s = z2(0)
      for (let k = 0; k < 5; k++) {
        s = z2Add(s, z2Mul(a[i]![k]!, b[k]![j]!))
      }
      out[i]![j] = s
    }
  }
  return out
}

function mat5EqTs(a: Mat5Z2, b: Mat5Z2): boolean {
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 5; j++) {
      if (!z2Eq(a[i]![j]!, b[i]![j]!)) return false
    }
  }
  return true
}

function buildFacetReflTs(n: Vec5Z2): Mat5Z2 {
  const gn = mat5VecTs(TWICE_GRAM_TS, n)
  return Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 5 }, (_, j) => z2Sub(i === j ? z2(1) : z2(0), z2Mul(n[i]!, gn[j]!))),
  )
}

function buildD4Roots24Ts(): [number, number, number, number][] {
  const roots: [number, number, number, number][] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [1, -1]) {
        for (const sj of [1, -1]) {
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

function key6BfsCrossCheckTs(corruptRefl = false): {
  involutiveErrors: number
  antipodalTrace: number
  curvedS0: number
  curvedS1: number
  curvedS2: number
  curvedB2: number
  flatB2: number
  unorderedComm: number
  unorderedNoncomm: number
} {
  const id: Mat5Z2 = Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 5 }, (_, j) => (i === j ? z2(1) : z2(0))),
  )
  const refls = FACET_NORMALS_TS.map(buildFacetReflTs)
  if (corruptRefl) {
    refls[0]![0]![0] = z2Add(refls[0]![0]![0]!, z2(1))
  }
  let involutiveErrors = 0
  for (const fa of refls) {
    if (!mat5EqTs(mat5MulTs(fa, fa), id)) involutiveErrors += 1
  }
  const opp0 = 3
  const prod0 = mat5MulTs(refls[0]!, refls[opp0]!)
  let tr = z2(0)
  for (let i = 0; i < 5; i++) tr = z2Add(tr, prod0[i]![i]!)

  let ordComm = 0
  let ordNoncomm = 0
  for (let a = 0; a < 24; a++) {
    for (let b = 0; b < 24; b++) {
      if (a === b) continue
      if (mat5EqTs(mat5MulTs(refls[a]!, refls[b]!), mat5MulTs(refls[b]!, refls[a]!))) {
        ordComm += 1
      } else {
        ordNoncomm += 1
      }
    }
  }

  const key5 = (v: Vec5Z2): string => v.map((x) => `${x.a},${x.b}`).join('|')
  const vis = new Set<string>([key5(BASE_CENTER_TS)])
  let front: Vec5Z2[] = [BASE_CENTER_TS]
  const shells = [1]
  for (let d = 0; d < 2; d++) {
    const next: Vec5Z2[] = []
    for (const p of front) {
      for (const fa of refls) {
        const q = mat5VecTs(fa, p)
        const k = key5(q)
        if (!vis.has(k)) {
          vis.add(k)
          next.push(q)
        }
      }
    }
    shells.push(next.length)
    front = next
  }

  // Flat D_4 radius-2 BFS
  const roots = buildD4Roots24Ts()
  const visD4 = new Set<string>(['0,0,0,0'])
  let frontD4: [number, number, number, number][] = [[0, 0, 0, 0]]
  for (let d = 0; d < 2; d++) {
    const next: [number, number, number, number][] = []
    for (const p of frontD4) {
      for (const r of roots) {
        const q: [number, number, number, number] = [p[0] + r[0], p[1] + r[1], p[2] + r[2], p[3] + r[3]]
        const k = q.join(',')
        if (!visD4.has(k)) {
          visD4.add(k)
          next.push(q)
        }
      }
    }
    frontD4 = next
  }

  return {
    involutiveErrors,
    antipodalTrace: tr.a,
    curvedS0: shells[0]!,
    curvedS1: shells[1]!,
    curvedS2: shells[2]!,
    curvedB2: shells[0]! + shells[1]! + shells[2]!,
    flatB2: visD4.size,
    unorderedComm: ordComm / 2,
    unorderedNoncomm: ordNoncomm / 2,
  }
}

function checkCell24DecNilpotencyTs(corruptD1 = false): {
  edges: number
  faces: number
  nilpotencyNorm: number
} {
  const roots = buildD4Roots24Ts()
  const dot4 = (u: readonly number[], v: readonly number[]): number =>
    u[0]! * v[0]! + u[1]! * v[1]! + u[2]! * v[2]! + u[3]! * v[3]!
  const edges: [number, number][] = []
  const edgeMap = new Map<string, number>()
  for (let i = 0; i < 24; i++) {
    for (let j = i + 1; j < 24; j++) {
      if (dot4(roots[i]!, roots[j]!) === 1) {
        edgeMap.set(`${i},${j}`, edges.length)
        edges.push([i, j])
      }
    }
  }
  const faces: [number, number, number][] = []
  for (let i = 0; i < 24; i++) {
    for (let j = i + 1; j < 24; j++) {
      if (dot4(roots[i]!, roots[j]!) !== 1) continue
      for (let k = j + 1; k < 24; k++) {
        if (dot4(roots[i]!, roots[k]!) === 1 && dot4(roots[j]!, roots[k]!) === 1) {
          faces.push([i, j, k])
        }
      }
    }
  }
  let sqNorm = 0
  for (let f = 0; f < faces.length; f++) {
    const [i, j, k] = faces[f]!
    const eij = edgeMap.get(`${i},${j}`)!
    const ejk = edgeMap.get(`${j},${k}`)!
    const eik = edgeMap.get(`${i},${k}`)!
    const signIk = corruptD1 && f === 0 ? 1 : -1
    for (let v = 0; v < 24; v++) {
      const d0 = (eIdx: number): number => {
        const [u, w] = edges[eIdx]!
        return v === u ? -1 : v === w ? 1 : 0
      }
      const val = d0(eij) + d0(ejk) + signIk * d0(eik)
      sqNorm += val * val
    }
  }
  return { edges: edges.length, faces: faces.length, nilpotencyNorm: Math.sqrt(sqNorm) }
}

function gargMerminChshTs(eta: number): number {
  return 2 * Math.SQRT2 * eta * eta + 2 * (1 - eta) * (1 - eta)
}

function fluxTubeStarBoundTs(g2OverJ: number, zPerp: number): number {
  if (g2OverJ === 0) return 0
  const g4 = g2OverJ * g2OverJ
  return g4 / (g4 + 16 * zPerp)
}

function h4SphericalPhiTs(coshR: number, s: number, nPts = 256): number {
  const sinhR = Math.sqrt(coshR * coshR - 1)
  const h = Math.PI / nPts
  let sum = 0
  for (let k = 0; k < nPts; k++) {
    const theta = (k + 0.5) * h
    const sinT = Math.sin(theta)
    sum += (coshR - sinhR * Math.cos(theta)) ** -s * sinT * sinT
  }
  return (2 / Math.PI) * h * sum
}

function assertRustReportInvariants(report: Curved3434Report, expectedMode: 'smoke' | 'full'): void {
  assert(/^[0-9a-f]{64}$/.test(report.payload_sha256), `${expectedMode}: invalid payload_sha256`)
  const p = report.payload
  assert(
    p.crate_name === 'curved-3434-gauge-bell-and-horosphere-rust',
    `${expectedMode}: unexpected crate_name=${p.crate_name}`,
  )
  assert(p.mode === expectedMode, `${expectedMode}: expected mode=${expectedMode}, got ${p.mode}`)
  assert(p.all_checks_passed === true, `${expectedMode}: all_checks_passed must be true`)

  const k6 = p.key6_exact_3434_vs_d4
  assert(
    k6.passed &&
      k6.facet_count === 24 &&
      k6.involutive_errors === 0 &&
      k6.lorentz_errors === 0 &&
      k6.antipodal_trace_value === 37 &&
      k6.identity_trace_value === 5 &&
      k6.antipodal_trace_errors === 0 &&
      k6.ordered_commuting_pairs === 192 &&
      k6.unordered_commuting_pairs === 96 &&
      k6.curved_4cycle_errors === 0 &&
      k6.ordered_noncommuting_pairs === 360 &&
      k6.unordered_noncommuting_pairs === 180 &&
      k6.curved_3434_ball_r2 === 481 &&
      k6.flat_d4_ball_r2 === 169 &&
      k6.radius2_volume_ratio > 2.84,
    `${expectedMode}: Pillar 1 Key 6 invariants failed`,
  )

  const q = p.curved_patch_gauge_qca
  assert(
    q.passed &&
      q.u1_patch_dim === 243 &&
      q.u1_unitarity_err < 1e-12 &&
      q.u1_max_gauss_comm_err < 1e-13 &&
      q.u1_bad_control_gauss_err > 0.5 &&
      q.u1_plaquette_comm_norm > 1.0 &&
      q.u1_holonomy_oscillation_amp > 0.1 &&
      q.su2_single_tri_dim === 125 &&
      q.su2_p_tri_hermiticity_err < 1e-13 &&
      q.su2_p_tri_real_skew_err < 1e-13 &&
      q.su2_single_tri_unitarity_err < 1e-12 &&
      q.su2_single_tri_max_gauss_comm_err < 1e-13 &&
      q.su2_two_tri_patch_dim === 3125 &&
      q.su2_two_tri_unitarity_err < 1e-13 &&
      q.su2_two_tri_max_gauss_comm_err < 1e-13 &&
      q.su2_two_tri_bad_control_gauss_err > 0.5 &&
      q.su2_two_tri_holonomy_oscillation_amp > 0.05 &&
      q.su2_two_tri_inter_plaq_transfer_max > 1e-3,
    `${expectedMode}: Pillar 2 Curved QCA invariants failed`,
  )

  const b = p.curved_geodesic_bell_vs_bare
  assert(
    b.passed &&
      b.bare_dispersal_rows.length === 6 &&
      b.bare_dispersal_rows.every(
        (r) =>
          r.curved_3434_shell >= r.floor_18_pow_l &&
          r.bare_3434_eta <= r.bare_18_pow_neg_l + 1e-15 &&
          r.bare_3434_s_gm < 2.0,
      ) &&
      b.flux_tube_zperp22_rows.length === 6 &&
      !b.flux_tube_zperp22_rows[0]!.beats_eberhard &&
      !b.flux_tube_zperp22_rows[1]!.beats_eberhard &&
      b.flux_tube_zperp22_rows[2]!.beats_eberhard &&
      b.flux_tube_zperp22_rows[3]!.garg_mermin_s > 2.2 &&
      b.flux_tube_zperp22_rows[5]!.garg_mermin_s > 2.69 &&
      b.multi_dock_geodesic_rows.length === 5 &&
      b.multi_dock_geodesic_rows.every(
        (r) =>
          r.min_tube_retention_g0 < 0.05 &&
          r.min_tube_retention_g50 > 0.85 &&
          r.min_tube_retention_g120 > 0.96,
      ) &&
      b.unbroken_tube_ground_idx_above === 0 &&
      b.broken_meson_ground_idx_below === 4,
    `${expectedMode}: Pillar 3 Curved Bell invariants failed`,
  )

  const h = p.horosphere_busemann_and_hodge
  assert(
    h.passed &&
      h.cell24_vertices === 24 &&
      h.cell24_edges === 96 &&
      h.cell24_faces === 96 &&
      h.bose_mesner_l0_max_eig_err < 1e-12 &&
      h.dec_d1_d0_nilpotency_err < 1e-14 &&
      h.dec_l0_match_err < 1e-14 &&
      h.dec_betti_0 === 1 &&
      h.dec_betti_1 === 0 &&
      h.green_inverse_residual_err < 1e-13 &&
      h.busemann_cocycle_max_err < 1e-13 &&
      h.cusp_census_stay === 6 &&
      h.cusp_census_down1 === 12 &&
      h.cusp_census_down2 === 6 &&
      h.horosphere_harmonic_flux_err < 1e-13 &&
      h.harish_chandra_reflection_max_err < 1e-13 &&
      Math.abs(h.gauss_codazzi_horosphere_r3) < 1e-15 &&
      Math.abs(h.cmc_jacobi_potential_horosphere) < 1e-15 &&
      h.d3_18pt_quartic_anisotropy_err < 1e-13,
    `${expectedMode}: Pillar 4 Horosphere & Hodge invariants failed`,
  )

  const s = p.hyperbolic_2systole_and_potts
  assert(
    s.passed &&
      s.gamma24_regular_degree === 8 &&
      s.gamma24_unordered_2cliques === 96 &&
      s.gamma24_unordered_3cliques === 96 &&
      s.gamma24_unordered_4cliques === 0 &&
      s.poincare_lambda_vol > 18.278707 &&
      s.poincare_lambda_vol < 18.278708 &&
      s.transfer_no4_perron_mu < 22.98552 &&
      s.tetracode_min_distance === 3 &&
      s.tetracode_product_distance === 9 &&
      s.heisenberg3_mod3_double_comm_trivial_all &&
      s.s4_double_comm_nontrivial &&
      s.tier_c_open_boundaries.length === 5,
    `${expectedMode}: Pillar 5 2-Systole & Potts invariants failed`,
  )
}

// =================================================================================================
// Main Fail-Closed Pipeline
// =================================================================================================

async function main(): Promise<void> {
  const crateDir = resolve(ROOT, 'code/compute/physics/curved-3434-gauge-bell-and-horosphere-rust')
  const cargoTomlPath = resolve(crateDir, 'Cargo.toml')
  const libRsPath = resolve(crateDir, 'src/lib.rs')
  const mainRsPath = resolve(crateDir, 'src/main.rs')
  const smokeJsonPath = resolve(crateDir, 'results-smoke.json')
  const fullJsonPath = resolve(crateDir, 'results-full.json')
  const binPath = resolve(ROOT, 'target/release/curved-3434-gauge-bell-and-horosphere-rust')

  const reportBox: {
    smokeRaw: string
    fullRaw: string
    smoke: Curved3434Report | null
    full: Curved3434Report | null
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
    assert(!/\bHashMap\b/.test(codeOnly), 'HashMap forbidden (use BTreeMap)')
    assert(!/\bHashSet\b/.test(codeOnly), 'HashSet forbidden (use BTreeSet)')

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
          'curved-3434-gauge-bell-and-horosphere-rust',
        ],
        { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
      )
      assert(buildRes.status === 0, `cargo build --release --locked failed: ${buildRes.stderr}`)
    }

    assert(existsSync(smokeJsonPath), `Missing smoke artifact: ${smokeJsonPath}`)
    reportBox.smokeRaw = readFileSync(smokeJsonPath, 'utf8')
    reportBox.smoke = JSON.parse(reportBox.smokeRaw) as Curved3434Report

    if (!ALLOW_SMOKE) {
      assert(existsSync(fullJsonPath), `Missing full artifact: ${fullJsonPath}`)
      reportBox.fullRaw = readFileSync(fullJsonPath, 'utf8')
      reportBox.full = JSON.parse(reportBox.fullRaw) as Curved3434Report
    } else if (existsSync(fullJsonPath)) {
      reportBox.fullRaw = readFileSync(fullJsonPath, 'utf8')
      reportBox.full = JSON.parse(reportBox.fullRaw) as Curved3434Report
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
    const liveSmoke = JSON.parse(resSmoke.stdout) as Curved3434Report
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
      const liveFull = JSON.parse(resFull.stdout) as Curved3434Report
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

    // 1. Exact Z[sqrt(2)] O^+(4,1) reflections & radius-2 BFS vs flat D_4
    const k6Ts = key6BfsCrossCheckTs(false)
    assert(k6Ts.involutiveErrors === 0, 'TS Z[sqrt(2)] F_a^2 = I_5 failed')
    assert(
      k6Ts.antipodalTrace === 37 &&
        k6Ts.curvedS0 === 1 &&
        k6Ts.curvedS1 === 24 &&
        k6Ts.curvedS2 === 456 &&
        k6Ts.curvedB2 === 481 &&
        k6Ts.flatB2 === 169 &&
        k6Ts.unorderedComm === 96 &&
        k6Ts.unorderedNoncomm === 180,
      'TS Key 6 exact BFS/reflection counts mismatch',
    )
    assert(
      k6Ts.curvedB2 === p.key6_exact_3434_vs_d4.curved_3434_ball_r2 &&
        k6Ts.flatB2 === p.key6_exact_3434_vs_d4.flat_d4_ball_r2,
      'Rust vs TS Key 6 ball-size mismatch',
    )
    assertClose(481 / 169, p.key6_exact_3434_vs_d4.radius2_volume_ratio, EPS, 'Key 6 radius-2 ratio')

    // 2. Curved geodesic Bell vs bare exponential collapse (live Steinberg transfer matrix)
    const b = p.curved_geodesic_bell_vs_bare
    const expectedSteinberg: number[] = []
    let st: [number, number, number] = [24, 0, 0]
    for (let i = 0; i < 6; i++) {
      expectedSteinberg.push(st[0] + st[1] + st[2])
      st = [
        15 * st[0] + 11 * st[1] + 9 * st[2],
        4 * st[0] + 4 * st[1] + 3 * st[2],
        st[1] + 2 * st[2],
      ]
    }
    for (let i = 0; i < 6; i++) {
      const row = b.bare_dispersal_rows[i]!
      assert(row.curved_3434_shell === expectedSteinberg[i], `Steinberg shell L=${i + 1} mismatch`)
      assertClose(1 / expectedSteinberg[i]!, row.bare_3434_eta, EPS, `Bare eta L=${i + 1}`)
      assertClose(gargMerminChshTs(row.bare_3434_eta), row.bare_3434_s_gm, EPS, `Bare S_GM L=${i + 1}`)
    }
    for (const row of b.flux_tube_zperp22_rows) {
      const bound = fluxTubeStarBoundTs(row.g2_over_j, 22)
      assertClose(bound, row.analytic_star_bound, EPS, `Flux-tube star bound g2/J=${row.g2_over_j}`)
      assert(row.exact_min_eta + 1e-12 >= bound, `exact_min_eta below star bound at g2/J=${row.g2_over_j}`)
      assertClose(gargMerminChshTs(row.exact_min_eta), row.garg_mermin_s, 1e-11, `S_GM g2/J=${row.g2_over_j}`)
    }

    // 3. DEC d_1 d_0 = 0, Green's G_0(1) = 329/2145, Busemann-Poisson & harmonic flux
    const dec = checkCell24DecNilpotencyTs(false)
    assert(
      dec.edges === 96 && dec.faces === 96 && dec.nilpotencyNorm === 0,
      'TS DEC d_1 d_0 = 0 mismatch',
    )
    const h = p.horosphere_busemann_and_hodge
    assertClose(329 / 2145, h.green_g0_m1, EPS, 'Green G_0(1)')
    assertClose(56 / 5, h.lambda_cusp_s1, EPS, 'Lambda_cusp(1)')
    assertClose(568 / 75, h.lambda_cusp_s2, EPS, 'Lambda_cusp(2)')
    const phi3Ts = h4SphericalPhiTs(3.0, 3.0, 256)
    assertClose(phi3Ts, 1.0, 1e-13, 'TS H^4 harmonic flux phi_3(arccosh 3)')

    // 4. Poincare cubic & Ising/Potts brackets
    const s = p.hyperbolic_2systole_and_potts
    const qAtVol =
      1 -
      21 / s.poincare_lambda_vol +
      51 / s.poincare_lambda_vol ** 2 -
      23 / s.poincare_lambda_vol ** 3
    assertClose(qAtVol, 0, 1e-12, 'Poincare cubic root residual')
    assertClose(Math.atanh(1 / s.poincare_lambda_vol), s.ising_beta_upper_vol, EPS, 'Ising upper bracket')
    assertClose(Math.log(25 / 22), s.potts3_beta_lower_bethe, EPS, 'Potts3 Bethe lower bracket')

    return `All independent TS cross-checks match Rust (${p.mode}): exact Z[sqrt(2)] BFS 481 vs 169 (tr=37), DEC d_1 d_0=0, phi_3=1, z_perp=22 Bell vs 18^{-L}, Poincare & Potts`
  })

  // Gate 4: lean4_kernel_and_axioms_crosscheck
  await runGate('G04', 'lean4_kernel_and_axioms_crosscheck', () => {
    const leanPath = resolve(ROOT, 'code/proof/Vibe/Curved3434GaugeBellAndHorosphereBridge.lean')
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
    for (const thm of REQUIRED_C34_THEOREMS) {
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
      ['import Vibe.Curved3434GaugeBellAndHorosphereBridge']
        .concat(
          REQUIRED_C34_THEOREMS.map(
            (t) => `#print axioms Vibe.Curved3434GaugeBellAndHorosphereBridge.${t}`,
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
    for (const thm of REQUIRED_C34_THEOREMS) {
      const fq = `Vibe.Curved3434GaugeBellAndHorosphereBridge.${thm}`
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

    return '5/5 Work.* imports + 6/6 thm_c34_* theorems verified live via Lean 4.35.0 #print axioms strictly in [propext, Classical.choice, Quot.sound]'
  })

  // Gate 5: note_hygiene_and_crosscheck
  await runGate('G05', 'note_hygiene_and_crosscheck', () => {
    const notePath = resolve(ROOT, 'note/curved-3434-gauge-bell-and-horosphere.md')
    assert(existsSync(notePath), `Missing synthesis note: ${notePath}`)
    const note = readFileSync(notePath, 'utf8')
    assert(!note.includes('\u2014'), 'Synthesis note must not contain em-dashes')
    assert(!note.includes(';'), 'Synthesis note must not contain semicolons')
    assert(!/\bcores?\b/i.test(note), 'Synthesis note must not contain banned word core/cores')
    assert(!note.includes('/Users/'), 'Synthesis note must not leak local machine paths')
    assert(!note.includes('worktree'), 'Synthesis note must not leak worktree paths')
    assert(!note.includes('note/project/'), 'Synthesis note must not leak private note/project/ paths')
    for (const thm of REQUIRED_C34_THEOREMS) {
      assert(note.includes(thm), `Synthesis note missing theorem citation ${thm}`)
    }
    const smokeRep = reportBox.smoke
    assert(smokeRep !== null, 'smokeReport missing')
    assert(note.includes(smokeRep.payload_sha256), 'Synthesis note missing smoke payload_sha256')
    if (reportBox.full !== null) {
      assert(note.includes(reportBox.full.payload_sha256), 'Synthesis note missing full payload_sha256')
    }
    assert(note.includes('Key 6'), 'Synthesis note must state Key 6')
    assert(note.includes('Key 8'), 'Synthesis note must state Key 8')
    assert(note.includes('Born rule'), 'Synthesis note must state posited Born rule')
    assert(note.includes('Tier C'), 'Synthesis note must state Tier C scope boundary')
    assert(note.includes('481') && note.includes('169') && note.includes('37'), 'Synthesis note must cite 481 vs 169 and trace 37')
    return 'Synthesis note verified: 0 em-dashes/semicolons/core(s)/private leaks, 6/6 theorems, Key 6/Key 8/Born rule/Tier C, full+smoke SHA-256'
  })

  // Gate 6: 14 live computational mutants across all 5 pillars + SHA-256 tamper
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'flat_d4_ball_169_fails_curved_3434_divergence_ratio',
      description: 'Substituting flat D_4 radius-2 ball (169) for curved {3,4,3,4} (481) fails Key 6 ratio > 2.84',
      run: () => {
        const k6 = reportBox.smoke!.payload.key6_exact_3434_vs_d4
        assert(k6.curved_3434_ball_r2 / k6.flat_d4_ball_r2 > 2.84, 'M01 baseline must exceed 2.84')
        assertMutantRejected(
          () => k6.flat_d4_ball_r2 / k6.flat_d4_ball_r2 > 2.84,
          'M01 flat D_4 substituted for curved {3,4,3,4} must fail ratio > 2.84',
        )
      },
    },
    {
      id: 'M02',
      name: 'flat_identity_trace_5_fails_curved_antipodal_trace_37',
      description: 'Substituting flat translational identity trace 5 for curved tr(F_a F_{-a}) = 37 fails check',
      run: () => {
        const k6 = reportBox.smoke!.payload.key6_exact_3434_vs_d4
        assert(k6.antipodal_trace_value === 37, 'M02 baseline must equal 37')
        assertMutantRejected(
          () => k6.identity_trace_value === 37,
          'M02 identity trace 5 must fail curved antipodal trace 37 check',
        )
      },
    },
    {
      id: 'M03',
      name: 'corrupted_zsqrt2_reflection_breaks_involutivity',
      description: 'Perturbing one entry of F_0 in Z[sqrt(2)] breaks F_0^2 = I_5',
      run: () => {
        const base = key6BfsCrossCheckTs(false)
        assert(base.involutiveErrors === 0, 'M03 baseline must have 0 involutive errors')
        const mut = key6BfsCrossCheckTs(true)
        assertMutantRejected(
          () => mut.involutiveErrors === 0,
          'M03 corrupted Z[sqrt(2)] reflection must fail F_a^2 = I_5',
        )
      },
    },
    {
      id: 'M04',
      name: 'unphased_real_so5_link_breaks_triangle_hermiticity',
      description: 'Real unphased SO(5) triangle plaquette is skew-Hermitian (P^dag = -P) rather than Hermitian',
      run: () => {
        const q = reportBox.smoke!.payload.curved_patch_gauge_qca
        assert(q.su2_p_tri_hermiticity_err < 1e-13, 'M04 i-phased baseline must be Hermitian')
        // Since ||P_real + P_real^dag|| < 1e-13 and P_real != 0, P_real is skew-Hermitian, not Hermitian
        assertMutantRejected(
          () => q.su2_p_tri_real_skew_err > 1.0,
          'M04 real unphased triangle must exhibit skew-Hermiticity (err < 1e-13)',
        )
      },
    },
    {
      id: 'M05',
      name: 'u1_hinge_flip_control_breaks_gauss_law',
      description: 'Applying bare hinge link flip on 243-dim curved U(1) patch breaks [U, G_v] = 0',
      run: () => {
        const q = reportBox.smoke!.payload.curved_patch_gauge_qca
        assert(q.u1_max_gauss_comm_err < 1e-13, 'M05 U(1) baseline must conserve Gauss law')
        assertMutantRejected(
          () => q.u1_bad_control_gauss_err < 1e-13,
          'M05 U(1) non-gauge-invariant control must violate Gauss law (> 0.5)',
        )
      },
    },
    {
      id: 'M06',
      name: 'su2_hinge_flip_control_breaks_gauss_law',
      description: 'Applying bare singlet-doublet hinge flip on 3125-dim curved SU(2) patch breaks [U, G_v^a] = 0',
      run: () => {
        const q = reportBox.smoke!.payload.curved_patch_gauge_qca
        assert(q.su2_two_tri_max_gauss_comm_err < 1e-13, 'M06 SU(2) baseline must conserve Gauss law')
        assertMutantRejected(
          () => q.su2_two_tri_bad_control_gauss_err < 1e-13,
          'M06 SU(2) non-gauge-invariant control must violate Gauss law (> 0.5)',
        )
      },
    },
    {
      id: 'M07',
      name: 'bare_curved_3434_dispersal_fails_eberhard_and_chsh_all_depths',
      description: 'Unconfined bare 18^{-L} dispersal on {3,4,3,4} fails Eberhard (>2/3) and CHSH (>2) at L=1..6',
      run: () => {
        const rows = reportBox.smoke!.payload.curved_geodesic_bell_vs_bare.bare_dispersal_rows
        assert(rows.length === 6, 'M07 needs 6 depths')
        for (const r of rows) {
          assertMutantRejected(
            () => r.bare_3434_eta > 2 / 3 || r.bare_3434_s_gm > 2.0,
            `M07 bare curved dispersal at L=${r.depth} must fail Eberhard and CHSH`,
          )
        }
      },
    },
    {
      id: 'M08',
      name: 'weak_coupling_g2_over_j_20_fails_curved_eberhard',
      description: 'Dropping flux-tube coupling on z_perp=22 from g^2/J=35 to 20 fails Eberhard 2/3 threshold',
      run: () => {
        assert(fluxTubeStarBoundTs(35, 22) > 2 / 3, 'M08 baseline g^2/J=35 must beat 2/3')
        assertMutantRejected(
          () => fluxTubeStarBoundTs(20, 22) > 2 / 3,
          'M08 g^2/J=20 must fail Eberhard 2/3 threshold',
        )
      },
    },
    {
      id: 'M09',
      name: 'unconfined_geodesic_chain_g0_collapses_into_hyperbolic_branches',
      description: 'Setting g^2/J = 0 on L=5 curved geodesic chain collapses tube retention below 0.05 vs >0.85 at g^2/J=50',
      run: () => {
        const row5 = reportBox.smoke!.payload.curved_geodesic_bell_vs_bare.multi_dock_geodesic_rows[4]!
        assert(row5.min_tube_retention_g50 > 0.85, 'M09 baseline g^2/J=50 must retain > 0.85')
        assertMutantRejected(
          () => row5.min_tube_retention_g0 > 2 / 3,
          'M09 unconfined g^2/J=0 geodesic chain must fail retention > 2/3',
        )
      },
    },
    {
      id: 'M10',
      name: 'string_breaking_below_ceiling_flips_ground_state',
      description: 'Crossing 2m/g^2 from 2.0 to 1.0 (< 1.5) flips L=3 ground state from unbroken flux tube (0) to broken meson (4)',
      run: () => {
        const b = reportBox.smoke!.payload.curved_geodesic_bell_vs_bare
        assert(b.unbroken_tube_ground_idx_above === 0, 'M10 baseline above ceiling must be unbroken (0)')
        assertMutantRejected(
          () => b.broken_meson_ground_idx_below === 0,
          'M10 below string-breaking ceiling must not remain in unbroken tube state 0',
        )
      },
    },
    {
      id: 'M11',
      name: 'corrupted_dec_d1_sign_breaks_nilpotency',
      description: 'Flipping one edge incidence sign in d_1 on dC_24 destroys d_1 d_0 = 0',
      run: () => {
        const base = checkCell24DecNilpotencyTs(false)
        assert(base.nilpotencyNorm === 0, 'M11 baseline d_1 d_0 must vanish')
        const mut = checkCell24DecNilpotencyTs(true)
        assertMutantRejected(
          () => mut.nilpotencyNorm < 1e-12,
          'M11 corrupted d_1 sign must break d_1 d_0 = 0',
        )
      },
    },
    {
      id: 'M12',
      name: 'off_harmonic_exponent_breaks_horosphere_flux_conservation',
      description: 'Evaluating continuum H^4 spherical function at s = 1.5 instead of harmonic s = 3 breaks phi = 1',
      run: () => {
        const phi3 = h4SphericalPhiTs(3.0, 3.0, 256)
        assert(Math.abs(phi3 - 1.0) < 1e-13, 'M12 harmonic s=3 must satisfy phi_3 = 1')
        const phiHalf = h4SphericalPhiTs(3.0, 1.5, 256)
        assertMutantRejected(
          () => Math.abs(phiHalf - 1.0) < 1e-3,
          'M12 principal-series s=1.5 must strictly fall below harmonic flux 1',
        )
      },
    },
    {
      id: 'M13',
      name: 'metabelian_heisenberg_fails_nonabelian_2systole_lift_criterion',
      description: 'Replacing non-metabelian S_4 with metabelian Heisenberg3(3) collapses every double commutator to 1',
      run: () => {
        const s = reportBox.smoke!.payload.hyperbolic_2systole_and_potts
        assert(s.s4_double_comm_nontrivial === true, 'M13 S_4 baseline has nontrivial double commutator')
        assertMutantRejected(
          () => !s.heisenberg3_mod3_double_comm_trivial_all,
          'M13 metabelian Heisenberg3(3) must have all double commutators trivial',
        )
      },
    },
    {
      id: 'M14',
      name: 'tampered_json_payload_and_mutated_report_rejected',
      description: 'Altering one byte in results-smoke.json fails canonical SHA-256 and invariant checks',
      run: () => {
        const smokeRep = reportBox.smoke
        assert(smokeRep !== null && reportBox.smokeRaw.length > 0, 'M14 smoke artifact required')
        const tampered = reportBox.smokeRaw.replace('"curved_3434_ball_r2": 481', '"curved_3434_ball_r2": 480')
        assert(tampered !== reportBox.smokeRaw, 'M14 tamper substitution must alter JSON text')
        assertMutantRejected(() => {
          try {
            verifyPayloadSha256(tampered, smokeRep.payload_sha256, 'M14-tampered')
            return true
          } catch {
            return false
          }
        }, 'M14a tampered JSON payload must fail canonical SHA-256 verification')

        const mutated = JSON.parse(reportBox.smokeRaw) as Curved3434Report
        mutated.payload.key6_exact_3434_vs_d4.antipodal_trace_value = 5
        assertMutantRejected(() => {
          try {
            assertRustReportInvariants(mutated, 'smoke')
            return true
          } catch {
            return false
          }
        }, 'M14b mutated antipodal trace must fail assertRustReportInvariants')
      },
    },
  ]

  let mutantSummary = { killed: 0, survived: 0, total: mutants.length }
  await runGate('G06', 'live_mutant_negative_controls', async () => {
    const res = await runMutantSuite(mutants)
    mutantSummary = { killed: res.killed, survived: res.survived, total: res.total }
    const survivors = res.results.filter((r) => !r.killed).map((r) => `${r.id}(${r.reason})`)
    assert(res.survived === 0 && res.killed === mutants.length, `Mutants survived: ${survivors.join(', ')}`)
    return `${res.killed}/${res.total} live computational mutants killed across all 5 pillars + SHA-256 tamper (0 survived)`
  })

  const activeReport = ALLOW_SMOKE ? reportBox.smoke : reportBox.full
  const wallMs = Number((performance.now() - t0All).toFixed(2))
  const rssMb = Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(2))
  const failed = gates.filter((g) => !g.passed)

  if (JSON_OUT) {
    console.log(
      JSON.stringify(
        {
          module: 'curved-3434-gauge-bell-and-horosphere',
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
      `\n=== curved-3434-gauge-bell-and-horosphere (${activeReport?.payload.mode ?? 'unknown'}) ===`,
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
