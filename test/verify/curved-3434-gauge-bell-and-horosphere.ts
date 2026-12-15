#!/usr/bin/env tsx
// Fail-closed cross-verifier for Curved {3,4,3,4} Gauge QCA, Geodesic Flux-Tube Bell,
// Horosphere Projection, and Hyperbolic 2-Systole Bridge.
// Supports --json and --allow-smoke. Runs 6 fail-closed gates and 14 live computational mutants.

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
  su2_p_tri_real_frob_norm: number
  su2_p_tri_real_skew_err: number
  su2_single_tri_unitarity_err: number
  su2_single_tri_plaq_gauss_err: number
  su2_single_tri_elec_gauss_err: number
  su2_single_tri_max_gauss_comm_err: number
  su2_two_tri_patch_dim: number
  su2_two_tri_states_tested: number
  su2_two_tri_unitarity_err: number
  su2_two_tri_max_gauss_comm_err: number
  su2_two_tri_plaq_comm_norm: number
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
  qwalk_shell_avg_prob: number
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

interface HyperbolicTreeGeodesicRow {
  length: number
  min_tube_retention_g0: number
  min_tube_retention_g50: number
  min_tube_retention_g120: number
  s_gm_g50: number
  s_gm_g120: number
}

interface CurvedGeodesicBellVsBareAudit {
  e_1_2_edge_count: number
  bipartite_24reg_errors: number
  radial_hamiltonian_spectral_radius: number
  bare_dispersal_rows: BareDispersalDepthRow[]
  flux_tube_zperp22_rows: FluxTubeCouplingRow[]
  multi_dock_geodesic_rows: MultiDockGeodesicRow[]
  hyperbolic_tree_geodesic_rows: HyperbolicTreeGeodesicRow[]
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
  equidistant_r3: number
  equidistant_jacobi_q: number
  geodesic_sphere_jacobi_l1: number
  geodesic_sphere_jacobi_l2: number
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
  tetracode_product_codewords_checked: number
  tetracode_product_parity_errors: number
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

// --- Independent TS Pillar 2: SO(5) SU(2) 5x5 & 125x125 triangle + U(1) 243-dim 2-triangle hinge ---

interface C64 {
  readonly re: number
  readonly im: number
}

const c0: C64 = { re: 0, im: 0 }
const cOf = (re: number, im = 0): C64 => ({ re, im })
const cAdd = (x: C64, y: C64): C64 => ({ re: x.re + y.re, im: x.im + y.im })
const cSub = (x: C64, y: C64): C64 => ({ re: x.re - y.re, im: x.im - y.im })
const cMul = (x: C64, y: C64): C64 => ({
  re: x.re * y.re - x.im * y.im,
  im: x.re * y.im + x.im * y.re,
})
const cConj = (x: C64): C64 => ({ re: x.re, im: -x.im })
const cAbs2 = (x: C64): number => x.re * x.re + x.im * x.im

interface CMat {
  readonly n: number
  readonly re: Float64Array
  readonly im: Float64Array
}

function cmatZero(n: number): CMat {
  return { n, re: new Float64Array(n * n), im: new Float64Array(n * n) }
}

function cmatEye(n: number): CMat {
  const m = cmatZero(n)
  for (let i = 0; i < n; i++) m.re[i * n + i] = 1
  return m
}

function cmatSet(m: CMat, r: number, c: number, z: C64): void {
  m.re[r * m.n + c] = z.re
  m.im[r * m.n + c] = z.im
}

function cmatAddInPlace(dst: CMat, src: CMat): void {
  for (let k = 0; k < dst.re.length; k++) {
    dst.re[k] = dst.re[k]! + src.re[k]!
    dst.im[k] = dst.im[k]! + src.im[k]!
  }
}

function cmatMul(a: CMat, b: CMat): CMat {
  const n = a.n
  const out = cmatZero(n)
  for (let i = 0; i < n; i++) {
    const rowA = i * n
    for (let k = 0; k < n; k++) {
      const ar = a.re[rowA + k]!
      const ai = a.im[rowA + k]!
      if (ar === 0 && ai === 0) continue
      const rowB = k * n
      for (let j = 0; j < n; j++) {
        const br = b.re[rowB + j]!
        const bi = b.im[rowB + j]!
        if (br === 0 && bi === 0) continue
        const idx = rowA + j
        out.re[idx] = out.re[idx]! + (ar * br - ai * bi)
        out.im[idx] = out.im[idx]! + (ar * bi + ai * br)
      }
    }
  }
  return out
}

function cmatCommFrob(a: CMat, b: CMat): number {
  const ab = cmatMul(a, b)
  const ba = cmatMul(b, a)
  let s = 0
  for (let k = 0; k < ab.re.length; k++) {
    const dr = ab.re[k]! - ba.re[k]!
    const di = ab.im[k]! - ba.im[k]!
    s += dr * dr + di * di
  }
  return Math.sqrt(s)
}

function cmatFrob(a: CMat): number {
  let s = 0
  for (let k = 0; k < a.re.length; k++) {
    s += a.re[k]! * a.re[k]! + a.im[k]! * a.im[k]!
  }
  return Math.sqrt(s)
}

function cmatHermErr(a: CMat, skew = false): number {
  const n = a.n
  const sign = skew ? 1 : -1
  let s = 0
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const dr = a.re[i * n + j]! + sign * a.re[j * n + i]!
      const di = a.im[i * n + j]! - sign * a.im[j * n + i]!
      s += dr * dr + di * di
    }
  }
  return Math.sqrt(s)
}

function cmatKron3(a: CMat, b: CMat, c: CMat): CMat {
  const n1 = a.n
  const n2 = b.n
  const n3 = c.n
  const n = n1 * n2 * n3
  const out = cmatZero(n)
  for (let i1 = 0; i1 < n1; i1++) {
    for (let j1 = 0; j1 < n1; j1++) {
      const z1 = cOf(a.re[i1 * n1 + j1]!, a.im[i1 * n1 + j1]!)
      if (z1.re === 0 && z1.im === 0) continue
      for (let i2 = 0; i2 < n2; i2++) {
        for (let j2 = 0; j2 < n2; j2++) {
          const z2v = cOf(b.re[i2 * n2 + j2]!, b.im[i2 * n2 + j2]!)
          if (z2v.re === 0 && z2v.im === 0) continue
          const z12 = cMul(z1, z2v)
          for (let i3 = 0; i3 < n3; i3++) {
            for (let j3 = 0; j3 < n3; j3++) {
              const z3 = cOf(c.re[i3 * n3 + j3]!, c.im[i3 * n3 + j3]!)
              if (z3.re === 0 && z3.im === 0) continue
              const z123 = cMul(z12, z3)
              const r = (i1 * n2 + i2) * n3 + i3
              const col = (j1 * n2 + j2) * n3 + j3
              out.re[r * n + col] = z123.re
              out.im[r * n + col] = z123.im
            }
          }
        }
      }
    }
  }
  return out
}

function checkSo5TriangleAndU1HingeTs(opts?: {
  corruptTriOrientation?: boolean
  corruptU1Orientation?: boolean
}): {
  maxLrCommErr: number
  pTriHermErr: number
  pRealFrob: number
  pRealSkewErr: number
  pRealHermErr: number
  maxSu2TriGaussErr: number
  u1PlaqCommNorm: number
  u1MaxGaussErr: number
} {
  const L: [CMat, CMat, CMat] = [cmatZero(5), cmatZero(5), cmatZero(5)]
  const R: [CMat, CMat, CMat] = [cmatZero(5), cmatZero(5), cmatZero(5)]

  cmatSet(L[0], 1, 3, cOf(0.5))
  cmatSet(L[0], 2, 4, cOf(0.5))
  cmatSet(L[0], 3, 1, cOf(0.5))
  cmatSet(L[0], 4, 2, cOf(0.5))

  cmatSet(L[1], 1, 3, cOf(0, -0.5))
  cmatSet(L[1], 2, 4, cOf(0, -0.5))
  cmatSet(L[1], 3, 1, cOf(0, 0.5))
  cmatSet(L[1], 4, 2, cOf(0, 0.5))

  cmatSet(L[2], 1, 1, cOf(0.5))
  cmatSet(L[2], 2, 2, cOf(0.5))
  cmatSet(L[2], 3, 3, cOf(-0.5))
  cmatSet(L[2], 4, 4, cOf(-0.5))

  cmatSet(R[0], 1, 2, cOf(0.5))
  cmatSet(R[0], 2, 1, cOf(0.5))
  cmatSet(R[0], 3, 4, cOf(0.5))
  cmatSet(R[0], 4, 3, cOf(0.5))

  cmatSet(R[1], 1, 2, cOf(0, -0.5))
  cmatSet(R[1], 2, 1, cOf(0, 0.5))
  cmatSet(R[1], 3, 4, cOf(0, -0.5))
  cmatSet(R[1], 4, 3, cOf(0, 0.5))

  cmatSet(R[2], 1, 1, cOf(0.5))
  cmatSet(R[2], 2, 2, cOf(-0.5))
  cmatSet(R[2], 3, 3, cOf(0.5))
  cmatSet(R[2], 4, 4, cOf(-0.5))

  let maxLrCommErr = 0
  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 3; b++) {
      maxLrCommErr = Math.max(maxLrCommErr, cmatCommFrob(L[a]!, R[b]!))
    }
  }

  const U: [[CMat, CMat], [CMat, CMat]] = [
    [cmatZero(5), cmatZero(5)],
    [cmatZero(5), cmatZero(5)],
  ]
  cmatSet(U[0][0], 0, 2, cOf(0, 1))
  cmatSet(U[0][0], 3, 0, cOf(0, 1))
  cmatSet(U[0][1], 0, 1, cOf(0, -1))
  cmatSet(U[0][1], 4, 0, cOf(0, 1))
  cmatSet(U[1][0], 0, 4, cOf(0, 1))
  cmatSet(U[1][0], 1, 0, cOf(0, -1))
  cmatSet(U[1][1], 0, 3, cOf(0, -1))
  cmatSet(U[1][1], 2, 0, cOf(0, -1))

  const UReal: [[CMat, CMat], [CMat, CMat]] = [
    [cmatZero(5), cmatZero(5)],
    [cmatZero(5), cmatZero(5)],
  ]
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      const src = U[i]![j]!
      const dst = UReal[i]![j]!
      for (let k = 0; k < src.re.length; k++) {
        const z = cMul(cOf(src.re[k]!, src.im[k]!), cOf(0, -1))
        dst.re[k] = z.re
        dst.im[k] = z.im
      }
    }
  }

  const pTri = cmatZero(125)
  const pReal = cmatZero(125)
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      for (let k = 0; k < 2; k++) {
        cmatAddInPlace(pTri, cmatKron3(U[i]![j]!, U[j]![k]!, U[k]![i]!))
        cmatAddInPlace(pReal, cmatKron3(UReal[i]![j]!, UReal[j]![k]!, UReal[k]![i]!))
      }
    }
  }

  const id5 = cmatEye(5)
  let maxSu2TriGaussErr = 0
  for (let v = 0; v < 3; v++) {
    for (let a = 0; a < 3; a++) {
      const g = cmatZero(125)
      if (v === 0) {
        cmatAddInPlace(g, cmatKron3(L[a]!, id5, id5))
        cmatAddInPlace(g, cmatKron3(id5, id5, opts?.corruptTriOrientation ? L[a]! : R[a]!))
      } else if (v === 1) {
        cmatAddInPlace(g, cmatKron3(id5, L[a]!, id5))
        cmatAddInPlace(g, cmatKron3(R[a]!, id5, id5))
      } else {
        cmatAddInPlace(g, cmatKron3(id5, id5, L[a]!))
        cmatAddInPlace(g, cmatKron3(id5, R[a]!, id5))
      }
      maxSu2TriGaussErr = Math.max(maxSu2TriGaussErr, cmatCommFrob(pTri, g))
    }
  }

  // Exact 243-dim U(1) spin-1 2-triangle hinge action on computational basis |s0,s1,s2,s3,s4> (s in {-1,0,1})
  const decode3 = (idx: number): [number, number, number, number, number] => [
    Math.floor(idx / 81) % 3,
    Math.floor(idx / 27) % 3,
    Math.floor(idx / 9) % 3,
    Math.floor(idx / 3) % 3,
    idx % 3,
  ]
  const encode3 = (s: readonly [number, number, number, number, number]): number =>
    (((s[0] * 3 + s[1]) * 3 + s[2]) * 3 + s[3]) * 3 + s[4]
  const applyU1Plaq = (idx: number, links: readonly [number, number, number], flipThird: boolean): number[] => {
    const s = decode3(idx)
    const out: number[] = []
    for (const delta of [1, -1]) {
      const d2 = flipThird ? -delta : delta
      const ns: [number, number, number, number, number] = [s[0], s[1], s[2], s[3], s[4]]
      const a0 = ns[links[0]]! + delta
      const a1 = ns[links[1]]! + delta
      const a2 = ns[links[2]]! + d2
      if (a0 >= 0 && a0 <= 2 && a1 >= 0 && a1 <= 2 && a2 >= 0 && a2 <= 2) {
        ns[links[0]] = a0
        ns[links[1]] = a1
        ns[links[2]] = a2
        out.push(encode3(ns))
      }
    }
    return out
  }
  const u1GaussEig = (idx: number, v: number): number => {
    const s = decode3(idx)
    const e = [s[0] - 1, s[1] - 1, s[2] - 1, s[3] - 1, s[4] - 1]
    if (v === 0) return e[0]! + e[3]! - e[2]!
    if (v === 1) return e[1]! - e[0]!
    if (v === 2) return e[2]! - e[1]! - e[4]!
    return e[4]! - e[3]!
  }

  let u1PlaqCommSq = 0
  let u1MaxGaussErr = 0
  const u1GaussSq = [0, 0, 0, 0]
  for (let col = 0; col < 243; col++) {
    // [P1, P2] column entries
    const diff = new Map<number, number>()
    for (const mid of applyU1Plaq(col, [3, 4, 2], false)) {
      for (const row of applyU1Plaq(mid, [0, 1, 2], Boolean(opts?.corruptU1Orientation))) {
        diff.set(row, (diff.get(row) ?? 0) + 1)
      }
    }
    for (const mid of applyU1Plaq(col, [0, 1, 2], Boolean(opts?.corruptU1Orientation))) {
      for (const row of applyU1Plaq(mid, [3, 4, 2], false)) {
        diff.set(row, (diff.get(row) ?? 0) - 1)
      }
    }
    for (const val of diff.values()) u1PlaqCommSq += val * val

    // [P1, G_v] and [P2, G_v]
    for (let v = 0; v < 4; v++) {
      const gCol = u1GaussEig(col, v)
      for (const row of applyU1Plaq(col, [0, 1, 2], Boolean(opts?.corruptU1Orientation))) {
        const d = gCol - u1GaussEig(row, v)
        u1GaussSq[v] = u1GaussSq[v]! + d * d
      }
      for (const row of applyU1Plaq(col, [3, 4, 2], false)) {
        const d = gCol - u1GaussEig(row, v)
        u1GaussSq[v] = u1GaussSq[v]! + d * d
      }
    }
  }
  for (let v = 0; v < 4; v++) {
    u1MaxGaussErr = Math.max(u1MaxGaussErr, Math.sqrt(u1GaussSq[v]!))
  }

  return {
    maxLrCommErr,
    pTriHermErr: cmatHermErr(pTri, false),
    pRealFrob: cmatFrob(pReal),
    pRealSkewErr: cmatHermErr(pReal, true),
    pRealHermErr: cmatHermErr(pReal, false),
    maxSu2TriGaussErr,
    u1PlaqCommNorm: Math.sqrt(u1PlaqCommSq),
    u1MaxGaussErr,
  }
}

// --- Independent TS Pillar 3: Exact Steinberg inter-shell edges, H_rad spectrum, Jacobi eigensolver ---

function symmetricJacobiEigenTs(mat: number[][]): { values: number[]; vectors: number[][] } {
  const n = mat.length
  const a = mat.map((row) => [...row])
  const v: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  )
  for (let sweep = 0; sweep < 400; sweep++) {
    let maxOff = 0
    let p = 0
    let q = 1
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const val = Math.abs(a[i]![j]!)
        if (val > maxOff) {
          maxOff = val
          p = i
          q = j
        }
      }
    }
    if (maxOff < 1e-14) break
    const app = a[p]![p]!
    const aqq = a[q]![q]!
    const apq = a[p]![q]!
    const tau = (aqq - app) / (2 * apq)
    const t = tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
    const c = 1 / Math.sqrt(1 + t * t)
    const s = t * c
    a[p]![p] = app - t * apq
    a[q]![q] = aqq + t * apq
    a[p]![q] = 0
    a[q]![p] = 0
    for (let r = 0; r < n; r++) {
      if (r === p || r === q) continue
      const arp = a[r]![p]!
      const arq = a[r]![q]!
      a[r]![p] = c * arp - s * arq
      a[p]![r] = a[r]![p]!
      a[r]![q] = s * arp + c * arq
      a[q]![r] = a[r]![q]!
    }
    for (let r = 0; r < n; r++) {
      const vrp = v[r]![p]!
      const vrq = v[r]![q]!
      v[r]![p] = c * vrp - s * vrq
      v[r]![q] = s * vrp + c * vrq
    }
  }
  return { values: a.map((row, i) => row[i]!), vectors: v }
}

function checkRadialEdgesAndSpectralRadiusTs(useWrongHop = false): {
  shells: number[]
  edges: number[]
  bipartite24RegErrors: number
  hop12: number
  spectralRadius: number
} {
  const shells = [1, 24]
  let st: [number, number, number] = [24, 0, 0]
  for (let d = 2; d <= 8; d++) {
    st = [
      15 * st[0] + 11 * st[1] + 9 * st[2],
      4 * st[0] + 4 * st[1] + 3 * st[2],
      st[1] + 2 * st[2],
    ]
    shells.push(st[0] + st[1] + st[2])
  }
  const edges: number[] = [24]
  let bipartite24RegErrors = edges[0] === 24 * shells[0]! ? 0 : 1
  for (let d = 1; d < 8; d++) {
    const eNext = 24 * shells[d]! - edges[d - 1]!
    if (eNext <= 0 || edges[d - 1]! + eNext !== 24 * shells[d]!) bipartite24RegErrors += 1
    edges.push(eNext)
  }
  const hRad = Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => 0))
  for (let d = 0; d < 8; d++) {
    const hop = useWrongHop
      ? Math.sqrt(shells[d + 1]! / shells[d]!) / 24
      : edges[d]! / (24 * Math.sqrt(shells[d]! * shells[d + 1]!))
    hRad[d]![d + 1] = hop
    hRad[d + 1]![d] = hop
  }
  const eig = symmetricJacobiEigenTs(hRad)
  const spectralRadius = Math.max(...eig.values.map((x) => Math.abs(x)))
  return {
    shells,
    edges,
    bipartite24RegErrors,
    hop12: hRad[1]![2]!,
    spectralRadius,
  }
}

function minHyperbolicTreeRetentionTs(length: number, g2OverJ: number, steps = 150): number {
  const dim = 4 * length
  const h = Array.from({ length: dim }, () => Array.from({ length: dim }, () => 0))
  const s22 = Math.sqrt(22)
  const s18 = Math.sqrt(18)
  for (let x = 0; x < length; x++) {
    if (x + 1 < length) {
      h[x]![x + 1] = 1
      h[x + 1]![x] = 1
    }
    const d1 = length + x
    const d2 = 2 * length + x
    const d3 = 3 * length + x
    h[x]![d1] = s22
    h[d1]![x] = s22
    h[d1]![d1] = 0.5 * g2OverJ
    h[d1]![d2] = s18
    h[d2]![d1] = s18
    h[d2]![d2] = g2OverJ
    h[d2]![d3] = s18
    h[d3]![d2] = s18
    h[d3]![d3] = 1.5 * g2OverJ
  }
  const eig = symmetricJacobiEigenTs(h)
  let minRet = 1
  for (let step = 1; step <= steps; step++) {
    const t = step * 0.03
    let prob = 0
    for (let x = 0; x < length; x++) {
      let ar = 0
      let ai = 0
      for (let k = 0; k < dim; k++) {
        const w = eig.vectors[x]![k]! * eig.vectors[0]![k]!
        const ph = -eig.values[k]! * t
        ar += Math.cos(ph) * w
        ai += Math.sin(ph) * w
      }
      prob += ar * ar + ai * ai
    }
    if (prob < minRet) minRet = prob
  }
  return minRet
}

function evalStringBreakGroundTs(g2: number, m: number): number {
  const energies = [1.5 * g2, 2 * m + g2, 2 * m + 0.5 * g2, 2 * m + 0.5 * g2, 2 * m]
  let bestIdx = 0
  for (let i = 1; i < energies.length; i++) {
    if (energies[i]! < energies[bestIdx]!) bestIdx = i
  }
  return bestIdx
}

// --- Independent TS Pillar 5: Gamma_24 cliques, exhaustive 80-matrix tetracode product, Heis3 vs S_4 ---

function checkGamma24TetracodeAndGroupsTs(corruptTetra = false): {
  regularDegree: number
  c2: number
  c3: number
  c4: number
  tetraMinDist: number
  productCodewordsChecked: number
  productParityErrors: number
  productMinDist: number
  heis3DoubleCommAllTrivial: boolean
  s4DoubleCommNontrivial: boolean
} {
  const roots = buildD4Roots24Ts()
  const dot4 = (u: readonly number[], v: readonly number[]): number =>
    u[0]! * v[0]! + u[1]! * v[1]! + u[2]! * v[2]! + u[3]! * v[3]!
  const degs = new Array<number>(24).fill(0)
  let c2 = 0
  let c3 = 0
  let c4 = 0
  for (let a = 0; a < 24; a++) {
    for (let b = 0; b < 24; b++) {
      if (dot4(roots[a]!, roots[b]!) === 1) degs[a] = degs[a]! + 1
    }
    for (let b = a + 1; b < 24; b++) {
      if (dot4(roots[a]!, roots[b]!) !== 1) continue
      c2 += 1
      for (let c = b + 1; c < 24; c++) {
        if (dot4(roots[a]!, roots[c]!) === 1 && dot4(roots[b]!, roots[c]!) === 1) {
          c3 += 1
          for (let d = c + 1; d < 24; d++) {
            if (
              dot4(roots[a]!, roots[d]!) === 1 &&
              dot4(roots[b]!, roots[d]!) === 1 &&
              dot4(roots[c]!, roots[d]!) === 1
            ) {
              c4 += 1
            }
          }
        }
      }
    }
  }
  const regularDegree = degs.every((d) => d === 8) ? 8 : 0

  const hTetra: readonly [readonly [number, number, number, number], readonly [number, number, number, number]] =
    corruptTetra
      ? [
          [1, 1, 1, 0],
          [1, 1, 0, 1],
        ]
      : [
          [1, 1, 1, 0],
          [1, 2, 0, 1],
        ]
  const kerVecs: [number, number, number, number][] = []
  let tetraMinDist = 99
  for (let mask = 1; mask < 81; mask++) {
    const u: [number, number, number, number] = [
      mask % 3,
      Math.floor(mask / 3) % 3,
      Math.floor(mask / 9) % 3,
      Math.floor(mask / 27) % 3,
    ]
    const s0 = (hTetra[0][0] * u[0] + hTetra[0][1] * u[1] + hTetra[0][2] * u[2] + hTetra[0][3] * u[3]) % 3
    const s1 = (hTetra[1][0] * u[0] + hTetra[1][1] * u[1] + hTetra[1][2] * u[2] + hTetra[1][3] * u[3]) % 3
    if (s0 === 0 && s1 === 0) {
      kerVecs.push(u)
      const wt = u.filter((x) => x !== 0).length
      if (wt < tetraMinDist) tetraMinDist = wt
    }
  }
  const basis: readonly [readonly [number, number, number, number], readonly [number, number, number, number]] =
    corruptTetra
      ? [
          [1, 0, 2, 2],
          [0, 1, 2, 2],
        ]
      : [
          [1, 0, 2, 2],
          [0, 1, 2, 1],
        ]
  let productCodewordsChecked = 0
  let productParityErrors = 0
  let productMinDist = 99
  for (let mask = 1; mask < 81; mask++) {
    const c = [
      [mask % 3, Math.floor(mask / 3) % 3],
      [Math.floor(mask / 9) % 3, Math.floor(mask / 27) % 3],
    ]
    const m: number[][] = Array.from({ length: 4 }, () => [0, 0, 0, 0])
    let wt = 0
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        let val = 0
        for (let a = 0; a < 2; a++) {
          for (let b = 0; b < 2; b++) {
            val = (val + c[a]![b]! * basis[a]![i]! * basis[b]![j]!) % 3
          }
        }
        m[i]![j] = val
        if (val !== 0) wt += 1
      }
    }
    productCodewordsChecked += 1
    let ok = true
    for (let r = 0; r < 2; r++) {
      for (let col = 0; col < 4; col++) {
        let hm = 0
        let mht = 0
        for (let k = 0; k < 4; k++) {
          hm = (hm + hTetra[r]![k]! * m[k]![col]!) % 3
          mht = (mht + m[col]![k]! * hTetra[r]![k]!) % 3
        }
        if (hm !== 0 || mht !== 0) ok = false
      }
    }
    if (!ok) productParityErrors += 1
    if (wt < productMinDist) productMinDist = wt
  }

  // Heisenberg3(3) exhaustive double commutator check
  const hMul = (a: readonly [number, number, number], b: readonly [number, number, number]): [number, number, number] => [
    (a[0] + b[0]) % 3,
    (a[1] + b[1]) % 3,
    (a[2] + b[2] + a[0] * b[1]) % 3,
  ]
  const hInv = (a: readonly [number, number, number]): [number, number, number] => [
    (3 - a[0]) % 3,
    (3 - a[1]) % 3,
    (3 - a[2] + a[0] * a[1]) % 3,
  ]
  const hComm = (a: readonly [number, number, number], b: readonly [number, number, number]): [number, number, number] =>
    hMul(hMul(hMul(a, b), hInv(a)), hInv(b))
  const commSet = new Map<string, [number, number, number]>()
  for (let x0 = 0; x0 < 3; x0++) {
    for (let y0 = 0; y0 < 3; y0++) {
      for (let z0 = 0; z0 < 3; z0++) {
        for (let x1 = 0; x1 < 3; x1++) {
          for (let y1 = 0; y1 < 3; y1++) {
            for (let z1 = 0; z1 < 3; z1++) {
              const cm = hComm([x0, y0, z0], [x1, y1, z1])
              commSet.set(cm.join(','), cm)
            }
          }
        }
      }
    }
  }
  let heis3DoubleCommAllTrivial = true
  for (const u of commSet.values()) {
    for (const w of commSet.values()) {
      const dc = hComm(u, w)
      if (dc[0] !== 0 || dc[1] !== 0 || dc[2] !== 0) heis3DoubleCommAllTrivial = false
    }
  }

  // S_4 non-metabelian double commutator witness
  const pMul = (p: readonly [number, number, number, number], q: readonly [number, number, number, number]): [number, number, number, number] => [
    p[q[0]]!,
    p[q[1]]!,
    p[q[2]]!,
    p[q[3]]!,
  ]
  const pInv = (p: readonly [number, number, number, number]): [number, number, number, number] => {
    const inv: [number, number, number, number] = [0, 0, 0, 0]
    for (let i = 0; i < 4; i++) inv[p[i]!] = i
    return inv
  }
  const pComm = (a: readonly [number, number, number, number], b: readonly [number, number, number, number]): [number, number, number, number] =>
    pMul(pMul(pMul(a, b), pInv(a)), pInv(b))
  const s4Dc = pComm(pComm([1, 0, 2, 3], [0, 2, 1, 3]), pComm([0, 2, 1, 3], [0, 1, 3, 2]))
  const s4DoubleCommNontrivial = s4Dc.join(',') === '3,2,1,0'

  void kerVecs
  void c0
  void cAdd
  void cSub
  void cConj
  void cAbs2

  return {
    regularDegree,
    c2,
    c3,
    c4,
    tetraMinDist,
    productCodewordsChecked,
    productParityErrors,
    productMinDist,
    heis3DoubleCommAllTrivial,
    s4DoubleCommNontrivial,
  }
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
      q.su2_p_tri_real_frob_norm > 1.0 &&
      q.su2_p_tri_real_skew_err < 1e-13 &&
      q.su2_single_tri_unitarity_err < 1e-12 &&
      q.su2_single_tri_plaq_gauss_err < 1e-13 &&
      q.su2_single_tri_elec_gauss_err < 1e-13 &&
      q.su2_single_tri_max_gauss_comm_err < 1e-13 &&
      q.su2_two_tri_patch_dim === 3125 &&
      q.su2_two_tri_states_tested === 32 &&
      q.su2_two_tri_unitarity_err < 1e-13 &&
      q.su2_two_tri_max_gauss_comm_err < 1e-13 &&
      q.su2_two_tri_plaq_comm_norm > 0.5 &&
      q.su2_two_tri_bad_control_gauss_err > 0.5 &&
      q.su2_two_tri_holonomy_oscillation_amp > 0.05 &&
      q.su2_two_tri_inter_plaq_transfer_max > 1e-3,
    `${expectedMode}: Pillar 2 Curved QCA invariants failed`,
  )

  const b = p.curved_geodesic_bell_vs_bare
  assert(
    b.passed &&
      b.e_1_2_edge_count === 552 &&
      b.bipartite_24reg_errors === 0 &&
      b.radial_hamiltonian_spectral_radius > 0.399 &&
      b.radial_hamiltonian_spectral_radius < 1.0 &&
      b.bare_dispersal_rows.length === 6 &&
      b.bare_dispersal_rows.every(
        (r) =>
          r.curved_3434_shell >= r.floor_18_pow_l &&
          r.bare_3434_eta <= r.bare_18_pow_neg_l + 1e-15 &&
          r.bare_3434_s_gm < 2.0 &&
          r.qwalk_shell_avg_prob <= r.bare_3434_eta + 1e-15,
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
      b.hyperbolic_tree_geodesic_rows.length === 5 &&
      b.hyperbolic_tree_geodesic_rows.every(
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
      h.equidistant_r3 < -1.0 &&
      h.equidistant_jacobi_q < -0.5 &&
      Math.abs(h.geodesic_sphere_jacobi_l1) < 1e-15 &&
      h.geodesic_sphere_jacobi_l2 > 3.0 &&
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
      s.tetracode_product_codewords_checked === 80 &&
      s.tetracode_product_parity_errors === 0 &&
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

    const maxSrcMtime = Math.max(
      statSync(cargoTomlPath).mtimeMs,
      statSync(libRsPath).mtimeMs,
      statSync(mainRsPath).mtimeMs,
    )
    const needsRebuild = !existsSync(binPath) || statSync(binPath).mtimeMs < maxSrcMtime
    if (needsRebuild) {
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

    // 2. Independent TS Pillar 2: SO(5) SU(2) 5x5 & 125x125 triangle + U(1) 243-dim 2-triangle hinge
    const q = p.curved_patch_gauge_qca
    const qcaTs = checkSo5TriangleAndU1HingeTs()
    assert(qcaTs.maxLrCommErr < 1e-14, 'TS SO(5) [L^a, R^b] = 0 failed')
    assert(qcaTs.pTriHermErr < 1e-13, 'TS SO(5) i-phased P_tri = P_tri^dag failed')
    assert(qcaTs.pRealSkewErr < 1e-13, 'TS SO(5) unphased P_real = -P_real^dag failed')
    assert(qcaTs.pRealFrob > 1.0 && qcaTs.pRealHermErr > 1.0, 'TS SO(5) ||P_real||_F must exceed 1.0')
    assertClose(qcaTs.pRealFrob, q.su2_p_tri_real_frob_norm, 1e-12, 'SO(5) ||P_real||_F')
    assert(qcaTs.maxSu2TriGaussErr < 1e-13, 'TS SO(5) 125x125 [P_tri, G_v^a] = 0 failed')
    assertClose(qcaTs.u1PlaqCommNorm, q.u1_plaquette_comm_norm, 1e-12, 'U(1) ||[P_1, P_2]||_F')
    assert(qcaTs.u1MaxGaussErr < 1e-13, 'TS U(1) 243-dim [P_k, G_v] = 0 failed')

    // 3. Curved geodesic Bell vs bare exponential collapse (exact E(d,d+1), H_rad spectrum, tree proxy)
    const b = p.curved_geodesic_bell_vs_bare
    const radTs = checkRadialEdgesAndSpectralRadiusTs(false)
    assert(radTs.bipartite24RegErrors === 0 && radTs.edges[1] === 552, 'TS exact E(1,2) = 552 mismatch')
    assert(radTs.edges[1] === b.e_1_2_edge_count, 'Rust vs TS E(1,2) mismatch')
    assertClose(
      radTs.spectralRadius,
      b.radial_hamiltonian_spectral_radius,
      1e-11,
      'Radial H_rad spectral radius',
    )
    assert(radTs.spectralRadius < 1.0, 'TS radial H_rad spectral radius must be < 1')
    for (let i = 0; i < 6; i++) {
      const row = b.bare_dispersal_rows[i]!
      assert(row.curved_3434_shell === radTs.shells[i + 1], `Steinberg shell L=${i + 1} mismatch`)
      assertClose(1 / radTs.shells[i + 1]!, row.bare_3434_eta, EPS, `Bare eta L=${i + 1}`)
      assertClose(gargMerminChshTs(row.bare_3434_eta), row.bare_3434_s_gm, EPS, `Bare S_GM L=${i + 1}`)
    }
    for (const row of b.flux_tube_zperp22_rows) {
      const bound = fluxTubeStarBoundTs(row.g2_over_j, 22)
      assertClose(bound, row.analytic_star_bound, EPS, `Flux-tube star bound g2/J=${row.g2_over_j}`)
      assert(row.exact_min_eta + 1e-12 >= bound, `exact_min_eta below star bound at g2/J=${row.g2_over_j}`)
      assertClose(gargMerminChshTs(row.exact_min_eta), row.garg_mermin_s, 1e-11, `S_GM g2/J=${row.g2_over_j}`)
    }
    const treeL2G0Ts = minHyperbolicTreeRetentionTs(2, 0.0, 150)
    const treeL2G50Ts = minHyperbolicTreeRetentionTs(2, 50.0, 150)
    assert(treeL2G0Ts < 0.05 && treeL2G50Ts > 0.85, 'TS depth-3 hyperbolic tree retention failed')
    assert(
      evalStringBreakGroundTs(2.0, 2.0) === b.unbroken_tube_ground_idx_above &&
        evalStringBreakGroundTs(2.0, 1.0) === b.broken_meson_ground_idx_below,
      'TS string-breaking ground state mismatch',
    )

    // 4. DEC d_1 d_0 = 0, Green's G_0(1) = 329/2145, Busemann-Poisson, harmonic flux & CMC trichotomy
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
    assertClose(-1.5, h.equidistant_r3, EPS, 'Equidistant R^(3) at kappa=-0.5, L=2')
    assertClose(-0.75, h.equidistant_jacobi_q, EPS, 'Equidistant q_J at kappa=-0.5, L=2')
    assertClose(0.0, h.geodesic_sphere_jacobi_l1, EPS, 'Geodesic sphere l=1 zero mode')
    assertClose(3.75, h.geodesic_sphere_jacobi_l2, EPS, 'Geodesic sphere l=2 positive eigenvalue')

    // 5. Gamma_24 cliques, exhaustive 80-codeword tetracode product, Heis3 vs S_4, Poincare & Potts
    const s = p.hyperbolic_2systole_and_potts
    const p5Ts = checkGamma24TetracodeAndGroupsTs(false)
    assert(
      p5Ts.regularDegree === s.gamma24_regular_degree &&
        p5Ts.c2 === s.gamma24_unordered_2cliques &&
        p5Ts.c3 === s.gamma24_unordered_3cliques &&
        p5Ts.c4 === s.gamma24_unordered_4cliques &&
        p5Ts.tetraMinDist === s.tetracode_min_distance &&
        p5Ts.productCodewordsChecked === 80 &&
        p5Ts.productParityErrors === 0 &&
        p5Ts.productMinDist === s.tetracode_product_distance &&
        p5Ts.heis3DoubleCommAllTrivial === s.heisenberg3_mod3_double_comm_trivial_all &&
        p5Ts.s4DoubleCommNontrivial === s.s4_double_comm_nontrivial,
      'TS Pillar 5 Gamma_24 / 80-codeword tetracode / Heis3 vs S_4 mismatch',
    )
    const qAtVol =
      1 -
      21 / s.poincare_lambda_vol +
      51 / s.poincare_lambda_vol ** 2 -
      23 / s.poincare_lambda_vol ** 3
    assertClose(qAtVol, 0, 1e-12, 'Poincare cubic root residual')
    assertClose(Math.atanh(1 / s.poincare_lambda_vol), s.ising_beta_upper_vol, EPS, 'Ising upper bracket')
    assertClose(Math.log(25 / 22), s.potts3_beta_lower_bethe, EPS, 'Potts3 Bethe lower bracket')

    return `All 5 pillars independently cross-checked in TS (${p.mode}): Z[sqrt(2)] BFS 481 vs 169, SO(5) 125x125 + U(1) 243-dim QCA, E(1,2)=552 + rho(H_rad)=${radTs.spectralRadius.toFixed(4)} + depth-3 tree, DEC/CMC trichotomy, Gamma_24 + 80-codeword tetracode + Heis3 vs S_4`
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
    assert(closeIdx >= 0 && closeIdx < 60, `Top /-! ... -/ must close strictly within lines 1..60 (got ${closeIdx + 1})`)
    const header = lines.slice(0, closeIdx + 1).join('\n')
    assert(header.includes('Scope:'), 'Top docstring missing Scope: within first 60 lines')
    assert(/Does not prove:\s+\S+/.test(header), 'Top docstring missing non-empty Does not prove: within first 60 lines')

    for (const imp of REQUIRED_WORK_IMPORTS) {
      assert(src.includes(`import ${imp}`), `Missing required Work import: ${imp}`)
    }

    const stripped = src.replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '')
    const pubMatches = [...stripped.matchAll(/^(?:theorem|lemma)\s+([A-Za-z0-9_']+)/gm)].map((m) => m[1] ?? '')
    assert(
      pubMatches.length === 6,
      `Expected exactly 6 public headline theorems/lemmas, found ${pubMatches.length}: ${pubMatches.join(', ')}`,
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
      [/\bopen\s+(?:scoped\s+)?Classical\b/, 'open [scoped] Classical'],
      [/\bclassical\b/, 'classical tactic'],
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

  // Gate 6: 14 genuine live computational mutants across all 5 pillars + SHA-256 tamper
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'live_flat_d4_bfs_fails_curved_3434_ball_divergence_ratio',
      description: 'Live TS exact BFS of curved {3,4,3,4} (481) vs flat D_4 (169) rejects substituting flat D_4 for curved {3,4,3,4}',
      run: () => {
        const live = key6BfsCrossCheckTs(false)
        assert(live.curvedB2 === 481 && live.flatB2 === 169, 'M01 live TS BFS baseline mismatch')
        assert(live.curvedB2 / live.flatB2 > 2.84, 'M01 live curved/flat ratio must exceed 2.84')
        // Mutant: replace the 24 hyperbolic reflections by flat D_4 root translations in radius-2 BFS
        const roots = buildD4Roots24Ts()
        const vis = new Set<string>(['0,0,0,0'])
        let front: [number, number, number, number][] = [[0, 0, 0, 0]]
        for (let step = 0; step < 2; step++) {
          const next: [number, number, number, number][] = []
          for (const p of front) {
            for (const r of roots) {
              const q: [number, number, number, number] = [p[0] + r[0], p[1] + r[1], p[2] + r[2], p[3] + r[3]]
              const k = q.join(',')
              if (!vis.has(k)) {
                vis.add(k)
                next.push(q)
              }
            }
          }
          front = next
        }
        assertMutantRejected(
          () => vis.size / live.flatB2 > 2.84,
          'M01 live flat D_4 BFS substituted for curved {3,4,3,4} must fail ratio > 2.84',
        )
      },
    },
    {
      id: 'M02',
      name: 'live_zsqrt2_self_product_fails_antipodal_trace_37',
      description: 'Live TS Z[sqrt(2)] matrix multiplication of F_0 F_3 (tr = 37) vs F_0 F_0 (tr = 5) rejects identity trace',
      run: () => {
        const f0 = buildFacetReflTs(FACET_NORMALS_TS[0]!)
        const f3 = buildFacetReflTs(FACET_NORMALS_TS[3]!)
        const anti = mat5MulTs(f0, f3)
        let trAnti = z2(0)
        for (let i = 0; i < 5; i++) trAnti = z2Add(trAnti, anti[i]![i]!)
        assert(trAnti.a === 37 && trAnti.b === 0, 'M02 live tr(F_0 F_3) must equal 37')

        // Mutant: multiply F_0 by itself (flat translational cancellation analog) instead of antipodal F_3
        const selfProd = mat5MulTs(f0, f0)
        let trSelf = z2(0)
        for (let i = 0; i < 5; i++) trSelf = z2Add(trSelf, selfProd[i]![i]!)
        assertMutantRejected(
          () => trSelf.a === 37 && trSelf.b === 0,
          'M02 live F_0^2 trace (5) must fail curved antipodal trace 37 check',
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
      name: 'live_unphased_real_so5_link_breaks_triangle_hermiticity',
      description: 'Live TS 125x125 SO(5) triangle plaquette P_tri is Hermitian while unphased P_real breaks Hermiticity (||P_real - P_real^dag||_F = 16 > 1)',
      run: () => {
        const live = checkSo5TriangleAndU1HingeTs()
        assert(live.pTriHermErr < 1e-13, 'M04 live i-phased P_tri must be Hermitian')
        assert(live.pRealFrob > 1.0 && live.pRealSkewErr < 1e-13, 'M04 live P_real must be nonzero skew-Hermitian')
        assertMutantRejected(
          () => live.pRealHermErr < 1e-12,
          'M04 live unphased real P_real must fail Hermiticity check (||P_real - P_real^dag||_F > 1)',
        )
      },
    },
    {
      id: 'M05',
      name: 'live_u1_reversed_hinge_orientation_breaks_gauss_law',
      description: 'Live TS 243-dim U(1) spin-1 2-triangle hinge with reversed link-2 orientation violates [P_1, G_v] = 0',
      run: () => {
        const base = checkSo5TriangleAndU1HingeTs({ corruptU1Orientation: false })
        assert(base.u1MaxGaussErr < 1e-13, 'M05 live U(1) baseline must conserve Gauss law')
        const mut = checkSo5TriangleAndU1HingeTs({ corruptU1Orientation: true })
        assertMutantRejected(
          () => mut.u1MaxGaussErr < 1e-12,
          'M05 live U(1) reversed hinge-link orientation must violate [P_1, G_v] = 0',
        )
      },
    },
    {
      id: 'M06',
      name: 'live_su2_swapped_vertex_generator_breaks_gauss_law',
      description: 'Live TS 125x125 SO(5) SU(2) triangle with swapped incoming link-2 R^a -> L^a violates [P_tri, G_v^a] = 0',
      run: () => {
        const base = checkSo5TriangleAndU1HingeTs({ corruptTriOrientation: false })
        assert(base.maxSu2TriGaussErr < 1e-13, 'M06 live SU(2) triangle baseline must conserve Gauss law')
        const mut = checkSo5TriangleAndU1HingeTs({ corruptTriOrientation: true })
        assertMutantRejected(
          () => mut.maxSu2TriGaussErr < 1e-12,
          'M06 live SU(2) swapped link orientation must violate [P_tri, G_v^a] = 0',
        )
      },
    },
    {
      id: 'M07',
      name: 'live_wrong_radial_hop_and_bare_dispersal_rejected',
      description: 'Live TS Steinberg recurrence rejects naive sqrt(|S_{d+1}|/|S_d|)/24 radial hopping (>10% error at E(1,2)=552) and bare 1/|S_L| dispersal fails Bell at L=1..6',
      run: () => {
        const exact = checkRadialEdgesAndSpectralRadiusTs(false)
        const wrong = checkRadialEdgesAndSpectralRadiusTs(true)
        assert(exact.edges[1] === 552 && exact.bipartite24RegErrors === 0, 'M07 exact E(1,2)=552 required')
        assertMutantRejected(
          () => Math.abs(wrong.hop12 - exact.hop12) / exact.hop12 < 0.05,
          'M07 naive radial hop without exact E(1,2)=552 must deviate by > 5% from exact symmetric hop',
        )
        for (let l = 1; l <= 6; l++) {
          const etaBare = 1 / exact.shells[l]!
          const sGm = gargMerminChshTs(etaBare)
          assertMutantRejected(
            () => etaBare > 2 / 3 || sGm > 2.0,
            `M07 live bare curved dispersal 1/|S_${l}| must fail Eberhard and CHSH`,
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
      name: 'live_unconfined_hyperbolic_tree_g0_collapses',
      description: 'Live TS Jacobi eigensolver time-evolution of 4L-dim depth-3 hyperbolic doorway tree collapses at g^2/J=0 vs >0.85 retention at g^2/J=50',
      run: () => {
        const ret50 = minHyperbolicTreeRetentionTs(2, 50.0, 150)
        assert(ret50 > 0.85, 'M09 live g^2/J=50 depth-3 hyperbolic tree must retain > 0.85')
        const ret0 = minHyperbolicTreeRetentionTs(2, 0.0, 150)
        assertMutantRejected(
          () => ret0 > 2 / 3,
          'M09 live unconfined g^2/J=0 depth-3 hyperbolic tree must collapse below 2/3',
        )
      },
    },
    {
      id: 'M10',
      name: 'live_string_breaking_below_ceiling_flips_ground_state',
      description: 'Live TS L=3 5-state diagonal energy ordering flips ground state from 0 (unbroken) at 2m/g^2=2.0 to 4 (broken meson) at 2m/g^2=1.0',
      run: () => {
        const gAbove = evalStringBreakGroundTs(2.0, 2.0)
        assert(gAbove === 0, 'M10 live above-ceiling ground state must be 0')
        const gBelow = evalStringBreakGroundTs(2.0, 1.0)
        assertMutantRejected(
          () => gBelow === 0,
          'M10 live below-ceiling ground state must flip from 0 to broken meson 4',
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
      name: 'live_heisenberg3_collapse_and_corrupted_tetracode_distance',
      description: 'Live TS exhaustive double-commutator computation proves Heisenberg3(3) collapses while S_4 survives, and corrupting H_tetra drops product distance below 9',
      run: () => {
        const base = checkGamma24TetracodeAndGroupsTs(false)
        assert(
          base.s4DoubleCommNontrivial && base.productMinDist === 9 && base.productCodewordsChecked === 80,
          'M13 live S_4 + 80-codeword tetracode baseline failed',
        )
        assertMutantRejected(
          () => !base.heis3DoubleCommAllTrivial,
          'M13 live exhaustive Heisenberg3(3) double commutator must collapse to trivial',
        )
        const mut = checkGamma24TetracodeAndGroupsTs(true)
        assertMutantRejected(
          () => mut.productMinDist >= 9,
          'M13 live corrupted parity-check matrix must drop 80-codeword product distance below 9',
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
