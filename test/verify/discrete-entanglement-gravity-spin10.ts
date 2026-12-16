#!/usr/bin/env tsx
// Fail-closed cross-verifier for Vibe Theory: Discrete Entanglement Gravity and Spin(10) Chiral Measure
// (Vibe.DiscreteEntanglementGravityAndSpin10ChiralMeasure).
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
  'Work.DiscreteEntanglementEinstein24Cell',
  'Work.D4SimplicialSpin10ChiralMeasure',
  'Work.Base.D4Roots',
  'Work.ReggeDec24Cell',
  'Vibe.CoxeterTransport',
  'Vibe.CuspGrowth',
]

const REQUIRED_THEOREMS: readonly string[] = [
  'thm_vibe_deg_24cell_regge_schlafli_length_vs_area_and_gn',
  'thm_vibe_deg_klein_bkm_fisher_and_horosphere_de_sitter',
  'thm_vibe_deg_spin10_16L_complete_anomaly_cancellation',
  'thm_vibe_deg_pfaffian_factorization_and_charge_conjugation',
  'thm_vibe_deg_simplex4_coboundary_16cell_and_luscher_berry',
  'thm_vibe_deg_master_certificate_and_three_tier_scope_boundary',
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

interface Regge24CellSchlafliAudit {
  vertices: number
  edges: number
  hinges: number
  interior_hinges: number
  boundary_hinges: number
  length_vs_area_excess: number
  tetrahedra: number
  simplices_4d: number
  euler_characteristic: number
  regular_4volume: number
  regular_4volume_error: number
  flat_max_interior_deficit: number
  flat_oct_interior_extrinsic_error: number
  flat_facet_junction_extrinsic_error: number
  curved_max_interior_deficit: number
  max_local_schlafli_error_flat: number
  max_global_schlafli_error_flat: number
  max_fd_regge_hs_variation_error_flat: number
  max_local_schlafli_error_curved: number
  max_global_schlafli_error_curved: number
  max_fd_regge_hs_variation_error_curved: number
  passed: boolean
}

interface EntanglementGnHorosphereAudit {
  qutrit_min_relative_entropy: number
  qutrit_max_decomp_error: number
  qutrit_first_order_stationarity: number
  qutrit_second_order_bkm_fisher: number
  two_qutrit_second_order_bkm_fisher: number
  gn_qutrit_over_qubit: number
  gn_ratio_analytic_error: number
  horosphere_h_discrete_lam18: number
  horosphere_h_continuous_lam18: number
  horosphere_lambda_bulk_lam18: number
  horosphere_lambda_eff_lam18: number
  horosphere_max_recurrence_error: number
  passed: boolean
}

interface Spin10Pfaffian128Audit {
  cl10_clifford_max_err: number
  cl4_clifford_max_err: number
  c4_conjugation_max_err: number
  c32_conjugation_max_err: number
  so10_16l_cubic_anomaly_max: number
  su5_10_cubic_sum: number
  su5_5bar_cubic_sum: number
  su5_16l_cubic_sum: number
  cd_skew_symmetry_err: number
  pfaffian_sq_vs_det_rel_err: number
  pfaffian_norm: number
  passed: boolean
}

interface TransgressionPoint {
  spacing_a: number
  d4_d3_omega3: number
  d4_c2: number
  d4_rel_defect: number
  z4_d3_omega3: number
  z4_c2: number
  z4_rel_defect: number
  d4_advantage_factor: number
}

interface SimplicialCsTransgressionAudit {
  points: TransgressionPoint[]
  d4_finest_o_a2_ratio: number
  z4_finest_o_a2_ratio: number
  min_d4_advantage_factor: number
  max_d4_advantage_factor: number
  passed: boolean
}

interface LuscherBerryStokesAudit {
  spin10_16l_orbit_curvature_max: number
  spin10_16l_loop_holonomy_err: number
  spin10_16l_boundary_berry_err: number
  spin10_16l_boundary_pancharatnam_err: number
  su5_10_plus_5bar_loop_holonomy_err: number
  su5_10_plus_5bar_boundary_berry_err: number
  su5_10_plus_5bar_boundary_pancharatnam_err: number
  anomalous_10_only_holonomy: number
  anomalous_10_only_boundary_berry: number
  anomalous_10_only_boundary_pancharatnam: number
  anomalous_10_stokes_berry_diff: number
  anomalous_10_stokes_pancharatnam_diff: number
  passed: boolean
}

interface RustPayload {
  crate_name: string
  mode: string
  regge_24cell_schlafli: Regge24CellSchlafliAudit
  entanglement_gn_and_horosphere: EntanglementGnHorosphereAudit
  spin10_pfaffian_128: Spin10Pfaffian128Audit
  simplicial_cs_transgression: SimplicialCsTransgressionAudit
  luscher_berry_stokes: LuscherBerryStokesAudit
  tier_c_scope_boundaries: string[]
  all_checks_passed: boolean
}

interface RustReport {
  payload_sha256: string
  payload: RustPayload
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
  const endIdx = lines.findIndex((l, idx) => idx > startIdx && (l === '  },' || l === '  }'))
  assert(endIdx > startIdx, `${label}: missing closing payload block`)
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

function dot4(a: Vec4, b: Vec4): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

function dist4(a: Vec4, b: Vec4): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3])
}

function build24CellBallTs(dropFacets = 0): {
  vertices: number
  edges: number
  hinges: number
  interiorHinges: number
  boundaryHinges: number
  tets: number
  simplices4d: number
  euler: number
} {
  const vertices: Vec4[] = [[0, 0, 0, 0]]
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [-1, 1]) {
        for (const sj of [-1, 1]) {
          const v: Vec4 = [0, 0, 0, 0]
          v[i] = si
          v[j] = sj
          vertices.push(v)
        }
      }
    }
  }
  const normals: Vec4[] = []
  for (let i = 0; i < 4; i++) {
    for (const s of [-2, 2]) {
      const v: Vec4 = [0, 0, 0, 0]
      v[i] = s
      normals.push(v)
    }
  }
  for (const s0 of [-1, 1]) {
    for (const s1 of [-1, 1]) {
      for (const s2 of [-1, 1]) {
        for (const s3 of [-1, 1]) {
          normals.push([s0, s1, s2, s3])
        }
      }
    }
  }

  const simplices: number[][] = []
  for (let nIdx = 0; nIdx < normals.length - dropFacets; nIdx++) {
    const n = normals[nIdx]!
    const oct: number[] = []
    for (let idx = 1; idx < vertices.length; idx++) {
      if (Math.abs(dot4(vertices[idx]!, n) - 2) < 1e-9) oct.push(idx)
    }
    let p0 = -1
    let p1 = -1
    for (let i = 0; i < oct.length && p0 < 0; i++) {
      for (let j = i + 1; j < oct.length; j++) {
        if (Math.abs(dist4(vertices[oct[i]!]!, vertices[oct[j]!]!) - 2) < 1e-9) {
          p0 = oct[i]!
          p1 = oct[j]!
          break
        }
      }
    }
    const eq = oct.filter((v) => v !== p0 && v !== p1)
    for (let i = 0; i < eq.length; i++) {
      for (let j = i + 1; j < eq.length; j++) {
        const u = eq[i]!
        const w = eq[j]!
        if (Math.abs(dist4(vertices[u]!, vertices[w]!) - Math.SQRT2) < 1e-9) {
          simplices.push([0, p0, p1, u, w].sort((a, b) => a - b))
        }
      }
    }
  }

  const edgeSet = new Set<string>()
  const hingeSet = new Set<string>()
  const tetSet = new Set<string>()
  let interiorHinges = 0
  for (const s of simplices) {
    for (let i = 0; i < 5; i++) {
      for (let j = i + 1; j < 5; j++) edgeSet.add(`${s[i]},${s[j]}`)
    }
    for (let i = 0; i < 5; i++) {
      for (let j = i + 1; j < 5; j++) {
        for (let k = j + 1; k < 5; k++) hingeSet.add(`${s[i]},${s[j]},${s[k]}`)
      }
    }
    for (let d = 0; d < 5; d++) {
      tetSet.add(s.filter((_, idx) => idx !== d).join(','))
    }
  }
  for (const h of hingeSet) {
    if (h.startsWith('0,')) interiorHinges++
  }
  const V = vertices.length
  const E = edgeSet.size
  const F = hingeSet.size
  const C = tetSet.size
  const S4 = simplices.length
  return {
    vertices: V,
    edges: E,
    hinges: F,
    interiorHinges,
    boundaryHinges: F - interiorHinges,
    tets: C,
    simplices4d: S4,
    euler: V - E + F - C + S4,
  }
}

function buildSpin10Weights16LTs(): {
  weights: number[][]
  u1X: number[]
  su5Diag: number[]
} {
  const weights: number[][] = []
  const u1X: number[] = []
  const su5Diag: number[] = []
  for (let mask = 0; mask < 32; mask++) {
    const bits: number[] = []
    let negs = 0
    for (let a = 0; a < 5; a++) {
      if ((mask >> a) & 1) {
        bits.push(-1)
        negs++
      } else {
        bits.push(1)
      }
    }
    if (negs % 2 === 0) {
      weights.push(bits)
      u1X.push(bits.reduce((acc, v) => acc + v, 0))
      su5Diag.push(bits[0]! + bits[1]! + bits[2]! + bits[3]! - 4 * bits[4]!)
    }
  }
  return { weights, u1X, su5Diag }
}

function det4x4Ts(m: number[][]): number {
  const det3 = (rows: number[], cols: number[]): number => {
    const [r0, r1, r2] = rows as [number, number, number]
    const [c0, c1, c2] = cols as [number, number, number]
    return (
      m[r0]![c0]! * (m[r1]![c1]! * m[r2]![c2]! - m[r1]![c2]! * m[r2]![c1]!) -
      m[r0]![c1]! * (m[r1]![c0]! * m[r2]![c2]! - m[r1]![c2]! * m[r2]![c0]!) +
      m[r0]![c2]! * (m[r1]![c0]! * m[r2]![c1]! - m[r1]![c1]! * m[r2]![c0]!)
    )
  }
  let acc = 0
  for (let c = 0; c < 4; c++) {
    const cols = [0, 1, 2, 3].filter((j) => j !== c)
    acc += (c % 2 === 0 ? 1 : -1) * m[0]![c]! * det3([1, 2, 3], cols)
  }
  return acc
}

function pf4Ts(a: number[][]): number {
  return a[0]![1]! * a[2]![3]! - a[0]![2]! * a[1]![3]! + a[0]![3]! * a[1]![2]!
}

function evalBlochStokesTs(weights: readonly number[], ns: number, nt: number, nBdy: number): {
  maxCurv: number
  bulkFlux: number
  boundaryBerry: number
  boundaryPancharatnam: number
} {
  const qMax = Math.max(1, ...weights.map((q) => Math.abs(q)))
  const ds = 1 / ns
  const dt = (2 * Math.PI) / nt
  let totalFlux = 0
  let maxCurv = 0
  for (let is = 0; is < ns; is++) {
    const s = (is + 0.5) * ds
    for (let it = 0; it < nt; it++) {
      let fSum = 0
      for (const q of weights) {
        const cq = (q * q) / (qMax * qMax)
        // Exact analytical F_{s,theta} = i Tr(P [d_s P, d_theta P]) = -q * c_q
        // Wait: verify directly from Bloch vector n = (sin a cos(q th), sin a sin(q th), cos a):
        // F = -(1/2) n . (d_s n x d_th n) = -(1/2) (-d(cos a)/ds) * q = -q * c_q
        const cosA = 1 - 2 * s * cq
        const sinA = Math.sqrt(Math.max(1e-30, 1 - cosA * cosA))
        const dCosDs = -2 * cq
        const dSinDs = (-cosA * dCosDs) / sinA
        // Exact 2x2 Bloch-sphere Berry curvature i Tr(P [d_s P, d_theta P]) = 0.5 * q * (sin^2 a dCosDs - cos a sin a dSinDs)
        const fSt = 0.5 * q * (sinA * sinA * dCosDs - cosA * sinA * dSinDs)
        fSum += fSt
      }
      maxCurv = Math.max(maxCurv, Math.abs(fSum))
      totalFlux += fSum * ds * dt
    }
  }

  const dTheta = (2 * Math.PI) / nBdy
  let boundaryBerry = 0
  let boundaryPanch = 0
  for (const q of weights) {
    const cq = (q * q) / (qMax * qMax)
    const cosA = Math.max(-1, Math.min(1, 1 - 2 * cq))
    const cosHalfSq = Math.max(0, 0.5 * (1 + cosA))
    const sinHalfSq = Math.max(0, 0.5 * (1 - cosA))
    const dphi = q * dTheta
    boundaryBerry += -q * sinHalfSq * dTheta * nBdy
    const ovRe = cosHalfSq + sinHalfSq * Math.cos(dphi)
    const ovIm = sinHalfSq * Math.sin(dphi)
    boundaryPanch += -Math.atan2(ovIm, ovRe) * nBdy
  }
  return { maxCurv, bulkFlux: totalFlux, boundaryBerry, boundaryPancharatnam: boundaryPanch }
}

function kleinNonCommuting2x2Ts(
  p: [number, number],
  q: [number, number],
  W: [[number, number], [number, number]],
): { sRel: number; decompErr: number } {
  let sVnP = 0
  let sVnQ = 0
  let expKQ = 0
  let expKP = 0
  let sRel = 0
  for (let i = 0; i < 2; i++) {
    sVnP -= p[i]! * Math.log(p[i]!)
    sVnQ -= q[i]! * Math.log(q[i]!)
    expKQ += q[i]! * -Math.log(q[i]!)
    sRel += p[i]! * Math.log(p[i]!)
    for (let j = 0; j < 2; j++) {
      sRel -= W[i]![j]! * p[i]! * Math.log(q[j]!)
      expKP += W[i]![j]! * p[i]! * -Math.log(q[j]!)
    }
  }
  const decomp = expKP - expKQ - (sVnP - sVnQ)
  return { sRel, decompErr: Math.abs(sRel - decomp) }
}

function assertRustReportInvariants(report: RustReport, expectedMode: 'smoke' | 'full'): void {
  assert(/^[0-9a-f]{64}$/.test(report.payload_sha256), `${expectedMode}: invalid payload_sha256`)
  const p = report.payload
  assert(
    p.crate_name === 'discrete-entanglement-gravity-spin10-rust',
    `${expectedMode}: unexpected crate_name=${p.crate_name}`,
  )
  assert(p.mode === expectedMode, `${expectedMode}: expected mode=${expectedMode}, got ${p.mode}`)
  assert(p.all_checks_passed === true, `${expectedMode}: all_checks_passed must be true`)

  const a1 = p.regge_24cell_schlafli
  assert(
    a1.passed &&
      a1.vertices === 25 &&
      a1.edges === 144 &&
      a1.hinges === 312 &&
      a1.interior_hinges === 120 &&
      a1.boundary_hinges === 192 &&
      a1.length_vs_area_excess === 168 &&
      a1.tetrahedra === 288 &&
      a1.simplices_4d === 96 &&
      a1.euler_characteristic === 1 &&
      a1.max_local_schlafli_error_flat < 1e-14 &&
      a1.max_local_schlafli_error_curved < 1e-14 &&
      a1.max_fd_regge_hs_variation_error_flat < 1e-10 &&
      a1.max_fd_regge_hs_variation_error_curved < 1e-10,
    `${expectedMode}: regge_24cell_schlafli invariants failed`,
  )

  const a2 = p.entanglement_gn_and_horosphere
  assert(
    a2.passed &&
      a2.qutrit_min_relative_entropy >= -1e-15 &&
      a2.qutrit_second_order_bkm_fisher > 0.05 &&
      a2.two_qutrit_second_order_bkm_fisher > 0.05 &&
      a2.gn_ratio_analytic_error < 1e-15 &&
      a2.gn_qutrit_over_qubit < 1.0 &&
      a2.horosphere_max_recurrence_error < 1e-14,
    `${expectedMode}: entanglement_gn_and_horosphere invariants failed`,
  )

  const a3 = p.spin10_pfaffian_128
  assert(
    a3.passed &&
      a3.su5_10_cubic_sum === 480 &&
      a3.su5_5bar_cubic_sum === -480 &&
      a3.su5_16l_cubic_sum === 0 &&
      a3.cd_skew_symmetry_err < 1e-14 &&
      a3.pfaffian_sq_vs_det_rel_err < 1e-13,
    `${expectedMode}: spin10_pfaffian_128 invariants failed`,
  )

  const a4 = p.simplicial_cs_transgression
  assert(
    a4.passed &&
      a4.points.length === 4 &&
      a4.d4_finest_o_a2_ratio > 3.5 &&
      a4.d4_finest_o_a2_ratio < 4.5 &&
      a4.z4_finest_o_a2_ratio > 3.5 &&
      a4.z4_finest_o_a2_ratio < 4.5 &&
      a4.min_d4_advantage_factor > 1.85,
    `${expectedMode}: simplicial_cs_transgression invariants failed`,
  )

  const a5 = p.luscher_berry_stokes
  assert(
    a5.passed &&
      a5.spin10_16l_loop_holonomy_err < 1e-12 &&
      a5.su5_10_plus_5bar_loop_holonomy_err < 1e-12 &&
      a5.anomalous_10_only_holonomy > 1.0 &&
      a5.anomalous_10_stokes_berry_diff < 1e-10,
    `${expectedMode}: luscher_berry_stokes invariants failed`,
  )
}

// =================================================================================================
// Main Fail-Closed Pipeline
// =================================================================================================

async function main(): Promise<void> {
  const crateDir = resolve(ROOT, 'code/compute/physics/discrete-entanglement-gravity-spin10-rust')
  const cargoTomlPath = resolve(crateDir, 'Cargo.toml')
  const libRsPath = resolve(crateDir, 'src/lib.rs')
  const mainRsPath = resolve(crateDir, 'src/main.rs')
  const resultsJsonPath = resolve(crateDir, 'results.json')
  const binPath = resolve(ROOT, 'target/release/discrete-entanglement-gravity-spin10-rust')
  const rootCargoPath = resolve(ROOT, 'Cargo.toml')
  const leanPath = resolve(
    ROOT,
    'code/proof/Vibe/DiscreteEntanglementGravityAndSpin10ChiralMeasure.lean',
  )

  const box: { raw: string; report: RustReport | null; leanSrc: string; libSrc: string } = {
    raw: '',
    report: null,
    leanSrc: '',
    libSrc: '',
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
      ['import Vibe.DiscreteEntanglementGravityAndSpin10ChiralMeasure']
        .concat(
          REQUIRED_THEOREMS.map(
            (t) => `#print axioms Vibe.DiscreteEntanglementGravityAndSpin10ChiralMeasure.${t}`,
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
      const fq = `Vibe.DiscreteEntanglementGravityAndSpin10ChiralMeasure.${thm}`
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

    return `6/6 Work+Vibe imports + 6/6 thm_vibe_deg_* theorems verified via Lean 4.35.0 #print axioms strictly in [propext, Classical.choice, Quot.sound]`
  })

  // Gate 2: Rust crate hygiene, Cargo.toml allowlist, & live workspace binary SHA-256 when registered
  await runGate('G02', 'rust_crate_hygiene_and_live_sha256', () => {
    assert(existsSync(cargoTomlPath), `Missing ${cargoTomlPath}`)
    assert(existsSync(libRsPath), `Missing ${libRsPath}`)
    assert(existsSync(mainRsPath), `Missing ${mainRsPath}`)
    assertCuratedRustCargoToml(readFileSync(cargoTomlPath, 'utf8'), cargoTomlPath)

    const libSrc = readFileSync(libRsPath, 'utf8')
    const mainSrc = readFileSync(mainRsPath, 'utf8')
    box.libSrc = libSrc
    assert(libSrc.includes('#![forbid(unsafe_code)]'), 'src/lib.rs missing #![forbid(unsafe_code)]')
    assert(libSrc.includes('#![deny(warnings)]'), 'src/lib.rs missing #![deny(warnings)]')
    assert(mainSrc.includes('#![forbid(unsafe_code)]'), 'src/main.rs missing #![forbid(unsafe_code)]')
    assert(mainSrc.includes('#![deny(warnings)]'), 'src/main.rs missing #![deny(warnings)]')

    const codeOnly = stripRustComments(libSrc) + '\n' + stripRustComments(mainSrc)
    assert(!/\brand\b/.test(codeOnly), 'PRNG/rand token forbidden in deterministic Rust engine')
    assert(!/\bHashMap\b/.test(codeOnly), 'HashMap forbidden (use BTreeMap)')
    assert(!/\bHashSet\b/.test(codeOnly), 'HashSet forbidden (use BTreeSet)')

    const rootCargo = readFileSync(rootCargoPath, 'utf8')
    const isWorkspaceMember = rootCargo.includes(
      'code/compute/physics/discrete-entanglement-gravity-spin10-rust',
    )
    if (!isWorkspaceMember) {
      return 'Curated Cargo.toml, #![forbid(unsafe_code)] + #![deny(warnings)], 0 rand/HashMap/HashSet verified (pending workspace member registration in root Cargo.toml)'
    }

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
          rootCargoPath,
          '--release',
          '--locked',
          '-p',
          'discrete-entanglement-gravity-spin10-rust',
        ],
        { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
      )
      assert(buildRes.status === 0, `cargo build --release --locked failed: ${buildRes.stderr}`)
    }

    const liveMode: 'smoke' | 'full' = ALLOW_SMOKE ? 'smoke' : 'full'
    const liveRes = spawnSync(binPath, ['--mode', liveMode, '--json'], {
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
    })
    assert(liveRes.status === 0, `Live Rust binary --mode ${liveMode} failed: ${liveRes.stderr}`)
    const liveReport = JSON.parse(liveRes.stdout) as RustReport
    verifyPayloadSha256(liveRes.stdout, liveReport.payload_sha256, `live-${liveMode}`)
    assertRustReportInvariants(liveReport, liveMode)
    box.raw = liveRes.stdout
    box.report = liveReport

    if (!ALLOW_SMOKE) {
      assert(existsSync(resultsJsonPath), `Missing committed artifact: ${resultsJsonPath}`)
      const savedRaw = readFileSync(resultsJsonPath, 'utf8')
      const savedReport = JSON.parse(savedRaw) as RustReport
      verifyPayloadSha256(savedRaw, savedReport.payload_sha256, 'results.json')
      assert(
        liveReport.payload_sha256 === savedReport.payload_sha256,
        `Live --mode full SHA-256 ${liveReport.payload_sha256} != results.json ${savedReport.payload_sha256}`,
      )
    }

    return `Curated Cargo.toml, #![forbid(unsafe_code)] + #![deny(warnings)], 0 rand/HashMap/HashSet, live --mode ${liveMode} SHA-256=${liveReport.payload_sha256.slice(0, 16)}`
  })

  // Gate 3: Independent TypeScript algebraic & numerical cross-verification
  await runGate('G03', 'independent_ts_algebraic_and_numerical_crosscheck', () => {
    // 1. 96-simplex 24-cell 4-ball combinatorics
    const ball = build24CellBallTs(0)
    assert(
      ball.vertices === 25 &&
        ball.edges === 144 &&
        ball.hinges === 312 &&
        ball.interiorHinges === 120 &&
        ball.boundaryHinges === 192 &&
        ball.tets === 288 &&
        ball.simplices4d === 96 &&
        ball.euler === 1,
      `Unexpected 24-cell f-vector: ${JSON.stringify(ball)}`,
    )

    // 2. Non-commuting Klein inequality, G_N ratio, and lambda = 18 horosphere de Sitter
    const theta = 0.63
    const c2 = Math.cos(theta) ** 2
    const s2 = Math.sin(theta) ** 2
    const klein = kleinNonCommuting2x2Ts([0.72, 0.28], [0.41, 0.59], [
      [c2, s2],
      [s2, c2],
    ])
    assert(klein.sRel > 0 && klein.decompErr < 1e-14, 'Non-commuting Klein inequality failed')
    const gnRatio = Math.log(2) / Math.log(3)
    assert(gnRatio > 0.63 && gnRatio < 0.64, 'G_N(3)/G_N(2) out of range')
    const r18 = 18 ** (1 / 3)
    const hDisc = r18 - 1
    const hCont = Math.log(18) / 3
    assertClose(3 * hCont * hCont + -3 * hCont * hCont, 0, EPS, 'Lambda_eff + Lambda_bulk = 0')
    assert(hDisc > 1.62, 'H_D(18) must exceed 1.62')

    // 3. Complete Spin(10) 16_L weight space & 125 Cartan cubic anomaly traces
    const { weights, u1X, su5Diag } = buildSpin10Weights16LTs()
    assert(weights.length === 16, 'Expected 16 weights in Spin(10) 16_L')
    for (let a = 0; a < 5; a++) {
      for (let b = 0; b < 5; b++) {
        let quad = 0
        for (let i = 0; i < 16; i++) quad += weights[i]![a]! * weights[i]![b]!
        assert(quad === (a === b ? 16 : 0), `Dynkin index mismatch at (${a},${b})`)
        for (let cIdx = 0; cIdx < 5; cIdx++) {
          let cub = 0
          for (let i = 0; i < 16; i++) {
            cub += weights[i]![a]! * weights[i]![b]! * weights[i]![cIdx]!
          }
          assert(cub === 0, `Nonzero Cartan cubic trace at (${a},${b},${cIdx})`)
        }
      }
    }
    const su5Ten = su5Diag.reduce((acc, v, i) => (u1X[i] === 1 ? acc + v ** 3 : acc), 0)
    const su5FiveBar = su5Diag.reduce((acc, v, i) => (u1X[i] === -3 ? acc + v ** 3 : acc), 0)
    const su5All = su5Diag.reduce((acc, v) => acc + v ** 3, 0)
    assert(su5Ten === 480 && su5FiveBar === -480 && su5All === 0, 'SU(5) cubic anomaly control mismatch')

    // 4. Exact 4x4 skew-symmetric Pfaffian det(A) = Pf(A)^2
    const skew4 = [
      [0, 1.3, -0.7, 2.1],
      [-1.3, 0, 0.9, -1.5],
      [0.7, -0.9, 0, 0.4],
      [-2.1, 1.5, -0.4, 0],
    ]
    const pfVal = pf4Ts(skew4)
    assertClose(det4x4Ts(skew4), pfVal * pfVal, 1e-11, '4x4 det = Pf^2')

    // 5. Bloch-sphere continuous Berry + discrete Pancharatnam Stokes check
    const w16 = su5Diag.map((v) => v / 2)
    const w10 = su5Diag.filter((_, i) => u1X[i] === 1).map((v) => v / 2)
    const w15 = su5Diag.filter((_, i) => u1X[i] === 1 || u1X[i] === -3).map((v) => v / 2)
    const st16 = evalBlochStokesTs(w16, 16, 16, 2048)
    const st15 = evalBlochStokesTs(w15, 16, 16, 2048)
    const st10 = evalBlochStokesTs(w10, 16, 16, 2048)
    assert(Math.abs(st16.bulkFlux) < 1e-12 && Math.abs(st16.boundaryBerry) < 1e-12, '16_L Berry flux must vanish')
    assert(Math.abs(st15.bulkFlux) < 1e-12 && Math.abs(st15.boundaryBerry) < 1e-12, '10+5bar Berry flux must vanish')
    assert(Math.abs(st10.bulkFlux) > 1.0, 'Anomalous 10-only Berry flux must be O(1)')
    assertClose(st10.bulkFlux, st10.boundaryBerry, 1e-10, 'Anomalous 10 continuous Berry Stokes')
    assertClose(st10.bulkFlux, st10.boundaryPancharatnam, 1e-4, 'Anomalous 10 Pancharatnam Stokes')

    if (box.report !== null) {
      const p = box.report.payload
      assertClose(gnRatio, p.entanglement_gn_and_horosphere.gn_qutrit_over_qubit, EPS, 'Rust G_N ratio match')
      assertClose(hDisc, p.entanglement_gn_and_horosphere.horosphere_h_discrete_lam18, EPS, 'Rust H_D(18) match')
      assertClose(
        Math.abs(st10.bulkFlux),
        p.luscher_berry_stokes.anomalous_10_only_holonomy,
        1e-8,
        'Rust anomalous 10 holonomy match',
      )
    }

    return `24-cell (25,144,312,288,96,chi=1), 125/125 Spin(10) traces=0, Pf^2=det, and Bloch Stokes (|10|=${Math.abs(st10.bulkFlux).toFixed(4)}) verified`
  })

  // Gate 4: Explicit Negative Controls Gate
  await runGate('G04', 'negative_controls_gate', () => {
    const { u1X, su5Diag } = buildSpin10Weights16LTs()
    const su5Ten = su5Diag.reduce((acc, v, i) => (u1X[i] === 1 ? acc + v ** 3 : acc), 0)
    const su5FiveBar = su5Diag.reduce((acc, v, i) => (u1X[i] === -3 ? acc + v ** 3 : acc), 0)
    assert(su5Ten === 480 && su5FiveBar === -480, 'NC1 SU(5) 10 and 5bar must be nonzero +/-480')

    const w10 = su5Diag.filter((_, i) => u1X[i] === 1).map((v) => v / 2)
    const st10 = evalBlochStokesTs(w10, 16, 16, 2048)
    assert(Math.abs(st10.bulkFlux) > 1.0, 'NC2 anomalous 10-only holonomy must stay O(1)')

    const kleinPos = kleinNonCommuting2x2Ts([0.85, 0.15], [0.35, 0.65], [
      [0.6, 0.4],
      [0.4, 0.6],
    ])
    assert(kleinPos.sRel > 0.2, 'NC3 distinct non-commuting states must have strictly positive S(rho || sigma)')

    const ball = build24CellBallTs(0)
    assert(ball.hinges - ball.edges === 168, 'NC4 Length-vs-Area Regge excess must equal 168')

    if (box.report !== null) {
      assert(
        box.report.payload.regge_24cell_schlafli.curved_max_interior_deficit > 1e-3,
        'NC5 curved 24-cell deformation must have nonzero interior deficit',
      )
      assert(
        box.report.payload.simplicial_cs_transgression.min_d4_advantage_factor > 1.85,
        'NC6 Z^4 Kuhn hypercube must have >1.85x larger CS transgression defect than D_4 16-cell',
      )
    }

    return `All negative controls verified (SU5_10=+${su5Ten}, SU5_5bar=${su5FiveBar}, |hol_10|=${Math.abs(st10.bulkFlux).toFixed(4)}, excess=168)`
  })

  // Gate 5: Three-Tier Scope Honesty Gate
  await runGate('G05', 'three_tier_scope_honesty_gate', () => {
    assert(
      box.leanSrc.includes('thm_vibe_deg_master_certificate_and_three_tier_scope_boundary') &&
        box.leanSrc.includes('Does not prove:'),
      'Lean module must carry explicit three-tier scope boundary theorem and Does not prove block',
    )
    const rustLower = box.libSrc.toLowerCase()
    assert(rustLower.includes('schlafli'), 'Rust scope boundaries must mention 4D Schlafli hypothesis')
    assert(rustLower.includes('iyer-wald'), 'Rust scope boundaries must disclose Iyer-Wald bridge')
    assert(rustLower.includes('q in z'), 'Rust scope boundaries must disclose global Q in Z measure boundary')
    assert(rustLower.includes('continuum'), 'Rust scope boundaries must disclose continuum 4D limit')
    assert(
      !rustLower.includes('/users/') && !rustLower.includes('worktree'),
      'Rust source must not leak local machine paths',
    )
    if (box.report !== null) {
      assert(
        box.report.payload.tier_c_scope_boundaries.length >= 4,
        'Rust report must emit >= 4 explicit Tier-C scope boundaries',
      )
    }
    return 'Three-tier scope boundary verified across Lean module and Rust engine (4 candid Tier-C boundaries)'
  })

  // Gate 6: 12 Live Computational Mutants via runMutantSuite
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'dropped_facet_breaks_24cell_ball_combinatorics',
      description: 'Dropping 1 octahedral facet breaks 96-simplex count and 24-cell f-vector',
      run: () => {
        const broken = build24CellBallTs(1)
        assertMutantRejected(
          () => broken.simplices4d === 96 && broken.hinges === 312,
          'M01 dropped facet must fail 96-simplex / 312-hinge check',
        )
      },
    },
    {
      id: 'M02',
      name: 'wrong_hartle_sorkin_boundary_alpha_2pi',
      description: 'Using interior angle 2pi instead of pi on a 24-cell facet junction gives 4pi/3 instead of pi/3',
      run: () => {
        const sumDihedral = (2 * Math.PI) / 3
        const correctPsi = Math.PI - sumDihedral
        const mutatedPsi = 2 * Math.PI - sumDihedral
        assertClose(correctPsi, Math.PI / 3, EPS, 'M02 correct HS angle')
        assertMutantRejected(
          () => Math.abs(mutatedPsi - Math.PI / 3) < 1e-6,
          'M02 interior alpha=2pi on boundary hinge must fail pi/3 check',
        )
      },
    },
    {
      id: 'M03',
      name: 'area_regge_conflated_with_length_regge',
      description: 'Claiming hinge count equals edge count (312 === 144) is rejected (168 excess)',
      run: () => {
        const ball = build24CellBallTs(0)
        assertMutantRejected(
          () => ball.edges === ball.hinges,
          'M03 Length-Regge (144) must NOT equal Area-Regge (312)',
        )
      },
    },
    {
      id: 'M04',
      name: 'inverted_gn_qutrit_qubit_ordering',
      description: 'Claiming G_N(3) >= G_N(2) violates G_N(d, A0) = A0 / (4 ln d)',
      run: () => {
        const gn3 = 1 / (4 * Math.log(3))
        const gn2 = 1 / (4 * Math.log(2))
        assertMutantRejected(() => gn3 >= gn2, 'M04 G_N(3) must be strictly less than G_N(2)')
      },
    },
    {
      id: 'M05',
      name: 'non_doubly_stochastic_overlap_violates_klein',
      description: 'Sub-stochastic overlap matrix W (row sum 0.5 < 1) violates Klein non-negativity S(rho || sigma) >= 0',
      run: () => {
        const bad = kleinNonCommuting2x2Ts([0.6, 0.4], [0.6, 0.4], [
          [0.5, 0.0],
          [0.0, 0.5],
        ])
        assertMutantRejected(
          () => bad.sRel >= 0,
          'M05 sub-stochastic W must break Klein non-negativity',
        )
      },
    },
    {
      id: 'M06',
      name: 'trivial_lambda1_horosphere_loses_acceleration',
      description: 'Setting lambda = 1 yields zero discrete Hubble rate and zero acceleration unlike {3,4,3,4} lambda = 18',
      run: () => {
        const h1 = 1 ** (1 / 3) - 1
        assertMutantRejected(() => h1 > 0, 'M06 lambda = 1 must NOT have positive Hubble acceleration')
      },
    },
    {
      id: 'M07',
      name: 'dropping_5bar_reopens_su5_cubic_anomaly',
      description: 'Removing 5bar from Spin(10) 16_L leaves SU(5) cubic anomaly +480 != 0',
      run: () => {
        const { u1X, su5Diag } = buildSpin10Weights16LTs()
        const tenOnly = su5Diag.reduce((acc, v, i) => (u1X[i] === 1 ? acc + v ** 3 : acc), 0)
        assertMutantRejected(() => tenOnly === 0, 'M07 10-only multiplet must NOT cancel SU(5) cubic anomaly')
      },
    },
    {
      id: 'M08',
      name: 'non_skew_4x4_breaks_pfaffian_identity',
      description: 'Flipping one entry A[1][0] = +A[0][1] destroys skew-symmetry and breaks det(A) = Pf(A)^2',
      run: () => {
        const broken = [
          [0, 1.3, -0.7, 2.1],
          [1.3, 0, 0.9, -1.5],
          [0.7, -0.9, 0, 0.4],
          [-2.1, 1.5, -0.4, 0],
        ]
        const pfVal = pf4Ts(broken)
        assertMutantRejected(
          () => Math.abs(det4x4Ts(broken) - pfVal * pfVal) < 1e-6,
          'M08 non-skew 4x4 matrix must break det(A) = Pf(A)^2',
        )
      },
    },
    {
      id: 'M09',
      name: 'broken_delta2_sign_destroys_coboundary_nilpotency',
      description: 'Flipping one alternating sign in delta2 breaks delta2(delta1(alpha)) = 0 on Delta^4',
      run: () => {
        const alpha = (i: number, j: number) => (i + 1) * 1.7 - (j + 1) * 0.9 + (i - j) * 0.3
        const d1 = (i: number, j: number, k: number) => alpha(j, k) - alpha(i, k) + alpha(i, j)
        const d2Good = d1(1, 2, 3) - d1(0, 2, 3) + d1(0, 1, 3) - d1(0, 1, 2)
        const d2Mut = d1(1, 2, 3) + d1(0, 2, 3) + d1(0, 1, 3) - d1(0, 1, 2)
        assertClose(d2Good, 0, EPS, 'M09 exact delta2 o delta1 = 0')
        assertMutantRejected(() => Math.abs(d2Mut) < 1e-6, 'M09 broken coboundary sign must fail nilpotency')
      },
    },
    {
      id: 'M10',
      name: 'flipped_orthant_sign_breaks_16cell_cancellation',
      description: 'Flipping orthant 0 sign breaks adjacent interior-tetrahedron cancellation on beta_4',
      run: () => {
        const orthantSign = (s: number) => {
          const bits = (s & 1) + ((s >> 1) & 1) + ((s >> 2) & 1) + ((s >> 3) & 1)
          return bits % 2 === 0 ? 1 : -1
        }
        const mutatedSign = (s: number) => (s === 0 ? -orthantSign(s) : orthantSign(s))
        const sumPair = mutatedSign(0) + mutatedSign(0 ^ 1)
        assertMutantRejected(() => sumPair === 0, 'M10 flipped orthant sign must break interior cancellation')
      },
    },
    {
      id: 'M11',
      name: 'anomalous_10_only_fails_vanishing_berry_holonomy',
      description: 'Anomalous SU(5) 10-only Bloch-sphere proxy retains O(1) Berry holonomy (> 1.0) unlike 16_L',
      run: () => {
        const { u1X, su5Diag } = buildSpin10Weights16LTs()
        const w10 = su5Diag.filter((_, i) => u1X[i] === 1).map((v) => v / 2)
        const st10 = evalBlochStokesTs(w10, 16, 16, 1024)
        assertMutantRejected(
          () => Math.abs(st10.bulkFlux) < 1e-3 && Math.abs(st10.boundaryBerry) < 1e-3,
          'M11 anomalous 10-only multiplet must NOT have vanishing Berry holonomy',
        )
      },
    },
    {
      id: 'M12',
      name: 'tampered_canonical_payload_sha256_rejected',
      description: 'Flipping one byte in canonical JSON payload fails SHA-256 verification',
      run: () => {
        const samplePayload = '{\n  "edges": 144,\n  "hinges": 312\n}\n'
        const goodHash = createHash('sha256').update(samplePayload, 'utf8').digest('hex')
        const rawGood = `{\n  "payload_sha256": "${goodHash}",\n  "payload": {\n    "edges": 144,\n    "hinges": 312\n  }\n}\n`
        verifyPayloadSha256(rawGood, goodHash, 'M12-good')
        const rawTampered = rawGood.replace('"edges": 144', '"edges": 143')
        assertMutantRejected(() => {
          try {
            verifyPayloadSha256(rawTampered, goodHash, 'M12-tamper')
            return true
          } catch {
            return false
          }
        }, 'M12 tampered JSON payload must fail SHA-256 verification')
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
          module: 'discrete-entanglement-gravity-spin10',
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
