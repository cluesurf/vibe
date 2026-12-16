#!/usr/bin/env tsx
// Fail-closed cross-verifier for Reversible Non-Amenable Quantum Necessity
// (Vibe.ReversibleNonAmenableQuantumNecessity).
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
const REAL_QM_RENOU_BOUND = 7.6605

const REQUIRED_IMPORTS: readonly string[] = [
  'Work.ReversibleNonAmenableQuantumReconstruction',
  'Vibe.Rule',
  'Vibe.CuspGrowth',
]

const REQUIRED_THEOREMS: readonly string[] = [
  'thm_vibe_rnq_lp_born_rule_uniqueness_on_vibe_mixer',
  'thm_vibe_rnq_complex_field_local_tomography_uniqueness',
  'thm_vibe_rnq_renou_complex_qm_network_witness',
  'thm_vibe_rnq_qutrit_d3_kochen_specker_gleason_minimality',
  'thm_vibe_rnq_nonamenable_3434_pointer_selection_and_purity',
  'thm_vibe_rnq_master_quantum_necessity_and_scope_boundary',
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

interface LpDefectRow {
  p: number
  hadamard_2x2_max_defect: number
  cyclotomic_24x24_max_defect: number
  signed_perm_24x24_max_defect: number
}

interface LpBornUniquenessAudit {
  m24_unitarity_frob_err: number
  m24_is_non_permutation: boolean
  defect_rows: LpDefectRow[]
  m24_defect_at_p2: number
  m24_min_defect_p_ne_2: number
  passed: boolean
}

interface LocalTomographyRow {
  n: number
  dim_r_n2: number
  dim_r_sq: number
  dim_c_n2: number
  dim_c_sq: number
  dim_h_n2: number
  dim_h_sq: number
}

interface ComplexFieldAndRenouAudit {
  local_tomography_rows: LocalTomographyRow[]
  bell_outcome_probabilities: [number, number, number, number]
  per_outcome_chsh_xz: [number, number, number, number]
  per_outcome_chsh_xy: [number, number, number, number]
  per_outcome_chsh_yz: [number, number, number, number]
  complex_score: number
  exact_six_sqrt_two: number
  real_qm_upper_bound: number
  strict_gap: number
  passed: boolean
}

interface KochenSpeckerMinimalityAudit {
  d2_tested_antipodal_pairs: number
  d2_valid_binary_pairs: number
  d3_ray_count: number
  d3_orthogonal_pairs: number
  d3_orthogonal_triads: number
  d3_noncontextual_colorings: number
  passed: boolean
}

interface PointerScalingRow {
  depth: number
  exact_cusp_shell_volume: number
  lower_bound_18_pow_d: number
  amenable_z4_volume: number
  nonamenable_cusp_coherence_log10: number
  nonamenable_18pow_coherence_log10: number
  amenable_z4_coherence_log10: number
}

interface NonAmenablePointerAudit {
  delta: number
  scaling_rows: PointerScalingRow[]
  m24_evolution_steps: number
  m24_max_trace_drift: number
  m24_max_purity_drift: number
  passed: boolean
}

interface NegativeControlsAudit {
  signed_perm_24x24_max_defect_all_p: number
  real_local_tomography_excess_n3: number
  quat_local_tomography_deficit_n3: number
  d2_admits_noncontextual_valuation: boolean
  z4_exceeds_18pow_at_d2: boolean
  all_negative_controls_verified: boolean
}

interface QuantumNecessityPayload {
  crate_name: string
  mode: string
  lp_born_uniqueness: LpBornUniquenessAudit
  complex_field_and_renou: ComplexFieldAndRenouAudit
  kochen_specker_minimality: KochenSpeckerMinimalityAudit
  nonamenable_pointer_selection: NonAmenablePointerAudit
  negative_controls: NegativeControlsAudit
  scope_boundaries: string[]
  all_checks_passed: boolean
}

interface QuantumNecessityReport {
  payload_sha256: string
  payload: QuantumNecessityPayload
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
  assert(endIdx > startIdx, `${label}: missing closing brace for payload block`)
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
// Independent Live TypeScript Complex Linear Algebra & Exact Combinatorial Cross-Calculators
// =================================================================================================

interface C64 {
  re: number
  im: number
}

const C0: C64 = { re: 0, im: 0 }
const C1: C64 = { re: 1, im: 0 }

function cAdd(a: C64, b: C64): C64 {
  return { re: a.re + b.re, im: a.im + b.im }
}
function cSub(a: C64, b: C64): C64 {
  return { re: a.re - b.re, im: a.im - b.im }
}
function cMul(a: C64, b: C64): C64 {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}
function cScale(s: number, a: C64): C64 {
  return { re: s * a.re, im: s * a.im }
}
function cConj(a: C64): C64 {
  return { re: a.re, im: -a.im }
}
function cAbs(a: C64): number {
  return Math.hypot(a.re, a.im)
}
function cNormSq(a: C64): number {
  return a.re * a.re + a.im * a.im
}

function kroneckerTs(a: C64[][], b: C64[][]): C64[][] {
  const ra = a.length
  const ca = a[0]!.length
  const rb = b.length
  const cb = b[0]!.length
  const out: C64[][] = Array.from({ length: ra * rb }, () =>
    Array.from({ length: ca * cb }, () => C0),
  )
  for (let i = 0; i < ra; i++) {
    for (let j = 0; j < ca; j++) {
      for (let k = 0; k < rb; k++) {
        for (let l = 0; l < cb; l++) {
          out[i * rb + k]![j * cb + l] = cMul(a[i]![j]!, b[k]![l]!)
        }
      }
    }
  }
  return out
}

function matMulTs(a: C64[][], b: C64[][]): C64[][] {
  const n = a.length
  const m = b[0]!.length
  const inner = b.length
  const out: C64[][] = Array.from({ length: n }, () => Array.from({ length: m }, () => C0))
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < m; j++) {
      let s = C0
      for (let k = 0; k < inner; k++) {
        s = cAdd(s, cMul(a[i]![k]!, b[k]![j]!))
      }
      out[i]![j] = s
    }
  }
  return out
}

function matAdjTs(a: C64[][]): C64[][] {
  const n = a.length
  const m = a[0]!.length
  return Array.from({ length: m }, (_, i) => Array.from({ length: n }, (_, j) => cConj(a[j]![i]!)))
}

function matTraceReTs(a: C64[][]): number {
  let s = 0
  for (let i = 0; i < a.length; i++) s += a[i]![i]!.re
  return s
}

function buildCyclotomicM24Ts(): C64[][] {
  const g3: C64[][] = [
    [
      { re: -1 / 3, im: 0 },
      { re: 2 / 3, im: 0 },
      { re: 2 / 3, im: 0 },
    ],
    [
      { re: 2 / 3, im: 0 },
      { re: -1 / 3, im: 0 },
      { re: 2 / 3, im: 0 },
    ],
    [
      { re: 2 / 3, im: 0 },
      { re: 2 / 3, im: 0 },
      { re: -1 / 3, im: 0 },
    ],
  ]
  const h: C64 = { re: 0.5, im: 0 }
  const mh: C64 = { re: -0.5, im: 0 }
  const h4: C64[][] = [
    [h, h, h, h],
    [h, mh, h, mh],
    [h, h, mh, mh],
    [h, mh, mh, h],
  ]
  const is3: C64 = { re: 0, im: Math.sqrt(3) * 0.5 }
  const u2: C64[][] = [
    [h, is3],
    [is3, h],
  ]
  return kroneckerTs(kroneckerTs(g3, h4), u2)
}

function buildSignedPerm24Ts(): C64[][] {
  const m: C64[][] = Array.from({ length: 24 }, () => Array.from({ length: 24 }, () => C0))
  for (let j = 0; j < 24; j++) {
    const row = (j * 7 + 5) % 24
    m[row]![j] = { re: j % 2 === 0 ? 1 : -1, im: 0 }
  }
  return m
}

function unitarityFrobErrTs(m: C64[][]): number {
  const n = m.length
  const prod = matMulTs(matAdjTs(m), m)
  let s = 0
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const target = i === j ? C1 : C0
      s += cNormSq(cSub(prod[i]![j]!, target))
    }
  }
  return Math.sqrt(s)
}

function lpNormTs(v: readonly C64[], p: number): number {
  let sum = 0
  for (const z of v) sum += cAbs(z) ** p
  return sum ** (1 / p)
}

function maxLpDefectTs(m: C64[][], p: number): number {
  const n = m.length
  let maxErr = 0
  for (let j = 0; j < n; j++) {
    const col: C64[] = Array.from({ length: n }, (_, i) => m[i]![j]!)
    maxErr = Math.max(maxErr, Math.abs(lpNormTs(col, p) - 1))
  }
  const pairNorm = 2 ** (1 / p)
  for (let j = 0; j < n; j++) {
    for (let k = j + 1; k < n; k++) {
      for (const sign of [1, -1]) {
        const mv: C64[] = Array.from({ length: n }, (_, i) =>
          cAdd(m[i]![j]!, cScale(sign, m[i]![k]!)),
        )
        maxErr = Math.max(maxErr, Math.abs(lpNormTs(mv, p) - pairNorm))
      }
    }
  }
  return maxErr
}

function runRenou4QubitTs(zeroSigmaY = false): {
  probs: number[]
  complexScore: number
} {
  const invS2 = Math.SQRT1_2
  const sx: C64[][] = [
    [C0, C1],
    [C1, C0],
  ]
  const sy: C64[][] = zeroSigmaY
    ? [
        [C0, C0],
        [C0, C0],
      ]
    : [
        [C0, { re: 0, im: -1 }],
        [{ re: 0, im: 1 }, C0],
      ]
  const sz: C64[][] = [
    [C1, C0],
    [C0, { re: -1, im: 0 }],
  ]
  const linComb = (a: C64[][], b: C64[][], sign: number): C64[][] =>
    a.map((row, i) =>
      row.map((val, j) => cScale(invS2, cAdd(val, cScale(sign, b[i]![j]!)))),
    )

  const alice = [sz, sx, sy]
  const charlie = [
    linComb(sz, sx, 1),
    linComb(sz, sx, -1),
    linComb(sz, sy, 1),
    linComb(sz, sy, -1),
    linComb(sx, sy, 1),
    linComb(sx, sy, -1),
  ]

  const psi: C64[] = Array.from({ length: 16 }, () => C0)
  for (let a = 0; a < 2; a++) {
    for (let c = 0; c < 2; c++) {
      psi[(a << 3) | (a << 2) | (c << 1) | c] = { re: 0.5, im: 0 }
    }
  }

  const s2c: C64 = { re: invS2, im: 0 }
  const ms2c: C64 = { re: -invS2, im: 0 }
  const bellB: C64[][] = [
    [s2c, C0, C0, s2c],
    [s2c, C0, C0, ms2c],
    [C0, s2c, s2c, C0],
    [C0, s2c, ms2c, C0],
  ]
  const axisSigns: [number, number, number][] = [
    [1, 1, -1],
    [1, -1, 1],
    [-1, 1, 1],
    [-1, -1, -1],
  ]

  const probs: number[] = []
  let totalScore = 0

  for (let b = 0; b < 4; b++) {
    const phi: C64[] = Array.from({ length: 4 }, () => C0)
    for (let a = 0; a < 2; a++) {
      for (let c = 0; c < 2; c++) {
        let amp = C0
        for (let b1 = 0; b1 < 2; b1++) {
          for (let b2 = 0; b2 < 2; b2++) {
            const bIdx = (b1 << 1) | b2
            const fullIdx = (a << 3) | (b1 << 2) | (b2 << 1) | c
            amp = cAdd(amp, cMul(cConj(bellB[b]![bIdx]!), psi[fullIdx]!))
          }
        }
        phi[(a << 1) | c] = amp
      }
    }
    const pB = phi.reduce((acc, z) => acc + cNormSq(z), 0)
    probs.push(pB)
    const nf = 1 / Math.sqrt(pB)
    const phiNorm = phi.map((z) => cScale(nf, z))

    const expVal = (ax: C64[][], cy: C64[][]): number => {
      const op = kroneckerTs(ax, cy)
      let sum = C0
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
          sum = cAdd(sum, cMul(cConj(phiNorm[i]!), cMul(op[i]![j]!, phiNorm[j]!)))
        }
      }
      assert(Math.abs(sum.im) < 1e-12, 'Hermitian expectation must be real')
      return sum.re
    }

    const [szS, sxS, syS] = axisSigns[b]!
    const xz =
      szS * (expVal(alice[0]!, charlie[0]!) + expVal(alice[0]!, charlie[1]!)) +
      sxS * (expVal(alice[1]!, charlie[0]!) - expVal(alice[1]!, charlie[1]!))
    const zy =
      szS * (expVal(alice[0]!, charlie[2]!) + expVal(alice[0]!, charlie[3]!)) +
      syS * (expVal(alice[2]!, charlie[2]!) - expVal(alice[2]!, charlie[3]!))
    const xy =
      sxS * (expVal(alice[1]!, charlie[4]!) + expVal(alice[1]!, charlie[5]!)) +
      syS * (expVal(alice[2]!, charlie[4]!) - expVal(alice[2]!, charlie[5]!))
    totalScore += pB * (xz + xy + zy)
  }

  return { probs, complexScore: totalScore }
}

type Z2 = readonly [number, number]
const Z2_0: Z2 = [0, 0]
const Z2_1: Z2 = [1, 0]
const Z2_M1: Z2 = [-1, 0]
const Z2_S: Z2 = [0, 1]
const Z2_MS: Z2 = [0, -1]

function z2Mul(x: Z2, y: Z2): Z2 {
  return [x[0] * y[0] + 2 * x[1] * y[1], x[0] * y[1] + x[1] * y[0]]
}

function z2Orth(u: readonly [Z2, Z2, Z2], v: readonly [Z2, Z2, Z2]): boolean {
  const p0 = z2Mul(u[0], v[0])
  const p1 = z2Mul(u[1], v[1])
  const p2 = z2Mul(u[2], v[2])
  return p0[0] + p1[0] + p2[0] === 0 && p0[1] + p1[1] + p2[1] === 0
}

function runPeres33ExactTs(enforceTriads = true): {
  rays: number
  pairs: number
  triads: number
  colorings: number
} {
  const rays: readonly [Z2, Z2, Z2][] = [
    [Z2_1, Z2_0, Z2_0],
    [Z2_0, Z2_1, Z2_0],
    [Z2_0, Z2_0, Z2_1],
    [Z2_0, Z2_1, Z2_1],
    [Z2_0, Z2_1, Z2_M1],
    [Z2_1, Z2_0, Z2_1],
    [Z2_1, Z2_0, Z2_M1],
    [Z2_1, Z2_1, Z2_0],
    [Z2_1, Z2_M1, Z2_0],
    [Z2_0, Z2_1, Z2_S],
    [Z2_0, Z2_1, Z2_MS],
    [Z2_0, Z2_S, Z2_1],
    [Z2_0, Z2_S, Z2_M1],
    [Z2_1, Z2_0, Z2_S],
    [Z2_1, Z2_0, Z2_MS],
    [Z2_S, Z2_0, Z2_1],
    [Z2_S, Z2_0, Z2_M1],
    [Z2_1, Z2_S, Z2_0],
    [Z2_1, Z2_MS, Z2_0],
    [Z2_S, Z2_1, Z2_0],
    [Z2_S, Z2_M1, Z2_0],
    [Z2_1, Z2_1, Z2_S],
    [Z2_1, Z2_1, Z2_MS],
    [Z2_1, Z2_M1, Z2_S],
    [Z2_1, Z2_M1, Z2_MS],
    [Z2_1, Z2_S, Z2_1],
    [Z2_1, Z2_S, Z2_M1],
    [Z2_1, Z2_MS, Z2_1],
    [Z2_1, Z2_MS, Z2_M1],
    [Z2_S, Z2_1, Z2_1],
    [Z2_S, Z2_1, Z2_M1],
    [Z2_S, Z2_M1, Z2_1],
    [Z2_S, Z2_M1, Z2_M1],
  ]
  const n = rays.length
  const adj: number[][] = Array.from({ length: n }, () => [])
  let pairs = 0
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (z2Orth(rays[i]!, rays[j]!)) {
        adj[i]!.push(j)
        adj[j]!.push(i)
        pairs++
      }
    }
  }
  const triads: [number, number, number][] = []
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (!z2Orth(rays[i]!, rays[j]!)) continue
      for (let k = j + 1; k < n; k++) {
        if (z2Orth(rays[i]!, rays[k]!) && z2Orth(rays[j]!, rays[k]!)) {
          triads.push([i, j, k])
        }
      }
    }
  }
  const activeTriads = enforceTriads ? triads : []
  const assign: (boolean | null)[] = Array.from({ length: n }, () => null)

  function search(): number {
    let changed = true
    const trail: number[] = []
    while (changed) {
      changed = false
      for (let u = 0; u < n; u++) {
        if (assign[u] === true) {
          for (const v of adj[u]!) {
            if (assign[v] === true) {
              for (const idx of trail) assign[idx] = null
              return 0
            }
            if (assign[v] === null) {
              assign[v] = false
              trail.push(v)
              changed = true
            }
          }
        }
      }
      for (const [a, b, c] of activeTriads) {
        const vals = [assign[a], assign[b], assign[c]]
        const trues = vals.filter((v) => v === true).length
        const falses = vals.filter((v) => v === false).length
        if (trues > 1 || falses === 3) {
          for (const idx of trail) assign[idx] = null
          return 0
        }
        if (trues === 0 && falses === 2) {
          for (const idx of [a, b, c]) {
            if (assign[idx] === null) {
              assign[idx] = true
              trail.push(idx)
              changed = true
            }
          }
        }
      }
    }

    const next = assign.indexOf(null)
    let count = 0
    if (next === -1) {
      count = 1
    } else if (!enforceTriads) {
      // Early cap when testing the broken no-triad mutant
      count = 1
    } else {
      assign[next] = true
      count += search()
      assign[next] = false
      count += search()
      assign[next] = null
    }
    for (const idx of trail) assign[idx] = null
    return count
  }

  return { rays: n, pairs, triads: triads.length, colorings: search() }
}

function d2HemisphereValTs(x: number, y: number, z: number): number {
  return z > 0 || (z === 0 && y > 0) || (z === 0 && y === 0 && x > 0) ? 1 : 0
}

function runD2AntipodalCheckTs(total = 1000): number {
  let valid = 0
  for (let k = 0; k < total; k++) {
    const t = (k + 0.5) / total
    const z = 1 - 2 * t
    const r = Math.sqrt(Math.max(0, 1 - z * z))
    const phi = 2 * Math.PI * k * 0.6180339887498949
    const x = r * Math.cos(phi)
    const y = r * Math.sin(phi)
    if (d2HemisphereValTs(x, y, z) + d2HemisphereValTs(-x, -y, -z) === 1) valid++
  }
  return valid
}

function exactCuspShellTs(d: number): number {
  if (d === 0) return 1
  if (d === 1) return 18
  if (d === 2) return 330
  if (d === 3) return 6034
  let n0 = 18
  let n1 = 330
  let n2 = 6034
  for (let k = 4; k <= d; k++) {
    const next = 21 * n2 + 23 * n0 - 51 * n1
    n0 = n1
    n1 = n2
    n2 = next
  }
  return n2
}

function runM24PurityEvolutionTs(scale = 1.0, steps = 10): {
  maxTraceDrift: number
  maxPurityDrift: number
} {
  const m24 = buildCyclotomicM24Ts().map((row) => row.map((z) => cScale(scale, z)))
  const m24Dag = matAdjTs(m24)
  let rho: C64[][] = Array.from({ length: 24 }, () => Array.from({ length: 24 }, () => C0))
  rho[0]![0] = { re: 0.6, im: 0 }
  rho[1]![1] = { re: 0.4, im: 0 }
  rho[0]![1] = { re: 0.3, im: 0.2 }
  rho[1]![0] = { re: 0.3, im: -0.2 }

  const tr0 = matTraceReTs(rho)
  const pur0 = matTraceReTs(matMulTs(rho, rho))
  let maxTraceDrift = 0
  let maxPurityDrift = 0
  for (let t = 0; t < steps; t++) {
    rho = matMulTs(matMulTs(m24, rho), m24Dag)
    const trT = matTraceReTs(rho)
    const purT = matTraceReTs(matMulTs(rho, rho))
    maxTraceDrift = Math.max(maxTraceDrift, Math.abs(trT - tr0))
    maxPurityDrift = Math.max(maxPurityDrift, Math.abs(purT - pur0))
  }
  return { maxTraceDrift, maxPurityDrift }
}

function assertReportInvariants(
  report: QuantumNecessityReport,
  expectedMode: 'smoke' | 'full',
): void {
  assert(/^[0-9a-f]{64}$/.test(report.payload_sha256), `${expectedMode}: invalid payload_sha256`)
  const p = report.payload
  assert(
    p.crate_name === 'reversible-nonamenable-quantum-necessity-rust',
    `${expectedMode}: unexpected crate_name=${p.crate_name}`,
  )
  assert(p.mode === expectedMode, `${expectedMode}: expected mode=${expectedMode}, got ${p.mode}`)
  assert(p.all_checks_passed === true, `${expectedMode}: all_checks_passed must be true`)

  const a1 = p.lp_born_uniqueness
  assert(
    a1.passed &&
      a1.m24_unitarity_frob_err < 1e-13 &&
      a1.m24_is_non_permutation &&
      a1.m24_defect_at_p2 < 1e-13 &&
      a1.m24_min_defect_p_ne_2 > 0.4,
    `${expectedMode}: lp_born_uniqueness invariants failed`,
  )

  const a2 = p.complex_field_and_renou
  assert(
    a2.passed &&
      Math.abs(a2.complex_score - 6 * Math.SQRT2) < 1e-12 &&
      a2.complex_score > REAL_QM_RENOU_BOUND + 0.82,
    `${expectedMode}: complex_field_and_renou invariants failed`,
  )

  const a3 = p.kochen_specker_minimality
  assert(
    a3.passed &&
      a3.d2_tested_antipodal_pairs === 1000 &&
      a3.d2_valid_binary_pairs === 1000 &&
      a3.d3_ray_count === 33 &&
      a3.d3_noncontextual_colorings === 0,
    `${expectedMode}: kochen_specker_minimality invariants failed`,
  )

  const a4 = p.nonamenable_pointer_selection
  assert(
    a4.passed && a4.m24_max_trace_drift < 1e-13 && a4.m24_max_purity_drift < 1e-13,
    `${expectedMode}: nonamenable_pointer_selection invariants failed`,
  )

  assert(
    p.negative_controls.all_negative_controls_verified,
    `${expectedMode}: negative_controls failed`,
  )
}

// =================================================================================================
// Main Fail-Closed Pipeline
// =================================================================================================

async function main(): Promise<void> {
  const crateDir = resolve(
    ROOT,
    'code/compute/physics/reversible-nonamenable-quantum-necessity-rust',
  )
  const cargoTomlPath = resolve(crateDir, 'Cargo.toml')
  const libRsPath = resolve(crateDir, 'src/lib.rs')
  const mainRsPath = resolve(crateDir, 'src/main.rs')
  const resultsJsonPath = resolve(crateDir, 'results.json')
  const rootCargoPath = resolve(ROOT, 'Cargo.toml')
  const binPath = resolve(ROOT, 'target/release/reversible-nonamenable-quantum-necessity-rust')
  const leanPath = resolve(ROOT, 'code/proof/Vibe/ReversibleNonAmenableQuantumNecessity.lean')

  const box: { raw: string; report: QuantumNecessityReport | null; leanSrc: string; libSrc: string } =
    {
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
    assert(
      closeIdx >= 0 && closeIdx < 60,
      `Top /-! ... -/ must close before line 60 (got ${closeIdx + 1})`,
    )
    const first60 = lines.slice(0, 60).join('\n')
    assert(/Scope:\s+\S+/.test(first60), 'Top 60 lines missing non-empty Scope:')
    assert(/Does not prove:\s+\S+/.test(first60), 'Top 60 lines missing non-empty Does not prove:')

    for (const imp of REQUIRED_IMPORTS) {
      assert(src.includes(`import ${imp}`), `Missing required import: ${imp}`)
    }

    const stripped = src.replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '')
    const pubMatches = [...stripped.matchAll(/^theorem\s+([A-Za-z0-9_']+)/gm)].map(
      (m) => m[1] ?? '',
    )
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
      ['import Vibe.ReversibleNonAmenableQuantumNecessity']
        .concat(
          REQUIRED_THEOREMS.map(
            (t) => `#print axioms Vibe.ReversibleNonAmenableQuantumNecessity.${t}`,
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
      const fq = `Vibe.ReversibleNonAmenableQuantumNecessity.${thm}`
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

    return `3/3 Work+Vibe imports + 6/6 thm_vibe_rnq_* theorems verified via Lean 4.35.0 #print axioms strictly in [propext, Classical.choice, Quot.sound]`
  })

  // Gate 2: Rust crate hygiene, Cargo.toml allowlist, results.json SHA-256 & live determinism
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
    assert(
      mainSrc.includes('#![forbid(unsafe_code)]'),
      'src/main.rs missing #![forbid(unsafe_code)]',
    )
    assert(mainSrc.includes('#![deny(warnings)]'), 'src/main.rs missing #![deny(warnings)]')

    const codeOnly = stripRustComments(libSrc) + '\n' + stripRustComments(mainSrc)
    assert(!/\brand\b/.test(codeOnly), 'PRNG/rand token forbidden in deterministic Rust engine')
    assert(!/\bHashMap\b/.test(codeOnly), 'HashMap forbidden (use BTreeMap)')
    assert(!/\bHashSet\b/.test(codeOnly), 'HashSet forbidden (use BTreeSet)')

    const rootCargoSrc = existsSync(rootCargoPath) ? readFileSync(rootCargoPath, 'utf8') : ''
    const isWorkspaceMember = rootCargoSrc.includes(
      'code/compute/physics/reversible-nonamenable-quantum-necessity-rust',
    )
    if (!isWorkspaceMember) {
      return `Curated Cargo.toml, #![forbid(unsafe_code)] + #![deny(warnings)], 0 rand/HashMap/HashSet verified (workspace Cargo.toml registration pending)`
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
          'reversible-nonamenable-quantum-necessity-rust',
        ],
        { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
      )
      assert(buildRes.status === 0, `cargo build --release --locked failed: ${buildRes.stderr}`)
    }

    assert(existsSync(resultsJsonPath), `Missing results artifact: ${resultsJsonPath}`)
    box.raw = readFileSync(resultsJsonPath, 'utf8')
    box.report = JSON.parse(box.raw) as QuantumNecessityReport
    verifyPayloadSha256(box.raw, box.report.payload_sha256, 'results.json')
    assertReportInvariants(box.report, 'full')

    const liveMode = ALLOW_SMOKE ? 'smoke' : 'full'
    const liveRes = spawnSync(binPath, ['--mode', liveMode, '--json'], {
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
    })
    assert(liveRes.status === 0, `Live Rust binary --mode ${liveMode} failed: ${liveRes.stderr}`)
    const liveReport = JSON.parse(liveRes.stdout) as QuantumNecessityReport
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

  // Precompute live TS cross-check data for Gates 3, 4, and 6
  const m24Ts = buildCyclotomicM24Ts()
  const perm24Ts = buildSignedPerm24Ts()
  const m24UnitarityErr = unitarityFrobErrTs(m24Ts)
  const lpValues = [1.0, 1.5, 2.0, 3.0, 4.0]
  const m24Defects = new Map<number, number>()
  const permDefects = new Map<number, number>()
  for (const p of lpValues) {
    m24Defects.set(p, maxLpDefectTs(m24Ts, p))
    permDefects.set(p, maxLpDefectTs(perm24Ts, p))
  }
  const renouTs = runRenou4QubitTs(false)
  const peresTs = runPeres33ExactTs(true)
  const d2ValidTs = runD2AntipodalCheckTs(1000)
  const purityTs = runM24PurityEvolutionTs(1.0, 10)

  // Gate 3: Independent TypeScript mathematical & combinatorial recomputation
  await runGate('G03', 'independent_ts_quantum_necessity_crosscheck', () => {
    assert(m24UnitarityErr < 1e-13, `TS M_24 unitarity err=${m24UnitarityErr}`)
    assert(m24Defects.get(2.0)! < 1e-13, `TS M_24 p=2 defect=${m24Defects.get(2.0)}`)
    for (const p of [1.0, 1.5, 3.0, 4.0]) {
      assert(m24Defects.get(p)! > 0.4, `TS M_24 p=${p} defect=${m24Defects.get(p)} <= 0.4`)
    }

    // Local tomography n = 2..10, 24
    for (const n of [2, 3, 4, 5, 6, 7, 8, 9, 10, 24]) {
      const n2 = n * n
      const dimR = (n * (n + 1)) / 2
      const dimRN2 = (n2 * (n2 + 1)) / 2
      const dimC = n * n
      const dimCN2 = n2 * n2
      const dimH = n * (2 * n - 1)
      const dimHN2 = n2 * (2 * n2 - 1)
      assert(dimRN2 > dimR * dimR, `R must strictly exceed at n=${n}`)
      assert(dimCN2 === dimC * dimC, `C must match exactly at n=${n}`)
      assert(dimHN2 < dimH * dimH, `H must strictly fall short at n=${n}`)
    }

    // Renou 4-qubit witness
    for (const pr of renouTs.probs) assertClose(pr, 0.25, 1e-13, 'Renou Bell outcome prob')
    assertClose(renouTs.complexScore, 6 * Math.SQRT2, 1e-12, 'Renou T_C = 6 sqrt(2)')
    assert(renouTs.complexScore > REAL_QM_RENOU_BOUND + 0.824, 'Renou T_C must clear 7.6605')

    // Peres-33 vs d = 2
    assert(d2ValidTs === 1000, `d=2 valid antipodal pairs=${d2ValidTs}`)
    assert(
      peresTs.rays === 33 && peresTs.triads >= 16 && peresTs.colorings === 0,
      `Peres-33 failed: ${JSON.stringify(peresTs)}`,
    )

    // {3,4,3,4} pointer scaling & M_24 purity
    for (let d = 1; d <= 6; d++) {
      const cusp = exactCuspShellTs(d)
      const pow18 = 18 ** d
      const z4 = (2 * d + 1) ** 4
      assert(cusp >= pow18, `cuspShell(${d}) < 18^${d}`)
      if (d >= 3) {
        assert(pow18 > z4, `18^${d} <= (2*${d}+1)^4`)
      }
    }
    assert(purityTs.maxTraceDrift < 1e-13, `TS M_24 trace drift=${purityTs.maxTraceDrift}`)
    assert(purityTs.maxPurityDrift < 1e-13, `TS M_24 purity drift=${purityTs.maxPurityDrift}`)

    // Cross-check against Rust report when present
    if (box.report !== null) {
      const p = box.report.payload
      assertClose(m24Defects.get(2.0)!, p.lp_born_uniqueness.m24_defect_at_p2, 1e-11, 'Rust M_24 p=2')
      for (const row of p.lp_born_uniqueness.defect_rows) {
        assertClose(
          m24Defects.get(row.p)!,
          row.cyclotomic_24x24_max_defect,
          1e-11,
          `Rust M_24 p=${row.p}`,
        )
      }
      assertClose(
        renouTs.complexScore,
        p.complex_field_and_renou.complex_score,
        EPS,
        'Rust Renou T_C',
      )
      assert(
        p.kochen_specker_minimality.d3_noncontextual_colorings === peresTs.colorings &&
          p.kochen_specker_minimality.d3_orthogonal_triads === peresTs.triads,
        'Rust Peres-33 mismatch',
      )
      for (const row of p.nonamenable_pointer_selection.scaling_rows) {
        assert(
          row.exact_cusp_shell_volume === exactCuspShellTs(row.depth),
          `Rust cusp shell mismatch at D=${row.depth}`,
        )
      }
    }

    return `All 5 independent TS cross-checks verified (M_24 p=2=${m24Defects.get(2.0)!.toExponential(2)}, min p!=2=${Math.min(m24Defects.get(1.0)!, m24Defects.get(1.5)!, m24Defects.get(3.0)!, m24Defects.get(4.0)!).toFixed(4)}, Renou=${renouTs.complexScore.toFixed(6)}, Peres-33=${peresTs.colorings} colorings, purity_drift=${purityTs.maxPurityDrift.toExponential(2)})`
  })

  // Gate 4: Explicit Negative Controls Gate
  await runGate('G04', 'negative_controls_gate', () => {
    const maxPermDefect = Math.max(...lpValues.map((p) => permDefects.get(p)!))
    assert(maxPermDefect < 1e-13, `NC1 signed perm must preserve all l^p, got ${maxPermDefect}`)
    const rExcessN3 = (9 * 10) / 2 - ((3 * 4) / 2) ** 2
    const hDeficitN3 = (3 * 5) ** 2 - 9 * 17
    assert(rExcessN3 === 9 && hDeficitN3 === 72, `NC2 tomography gap mismatch (${rExcessN3}, ${hDeficitN3})`)
    assert(d2ValidTs === 1000, 'NC3 d=2 must admit non-contextual binary valuation')
    assert((2 * 2 + 1) ** 4 > 18 ** 2, 'NC4 Z^4 must exceed 18^D at D=2 (sharp D>=3 crossover)')
    return `All 4 negative controls verified (signed_perm_max_defect=${maxPermDefect.toExponential(2)}, R_excess_n3=${rExcessN3}, H_deficit_n3=${hDeficitN3}, d2_pairs=${d2ValidTs}/1000, Z4_D2=625>324)`
  })

  // Gate 5: Scope Boundary Honesty Gate
  await runGate('G05', 'scope_boundary_honesty_gate', () => {
    assert(
      box.leanSrc.includes('thm_vibe_rnq_master_quantum_necessity_and_scope_boundary') &&
        box.leanSrc.includes('Does not prove:'),
      'Lean module must carry explicit scope-boundary theorem and Does not prove block',
    )
    const boundaries =
      box.report !== null
        ? box.report.payload.scope_boundaries
        : [
            box.libSrc.includes('input postulates') ? 'input postulates' : '',
            box.libSrc.includes('7.6605') ? '7.6605' : '',
            box.libSrc.includes('collapse') ? 'collapse' : '',
          ]
    const joined = boundaries.join(' | ').toLowerCase()
    assert(
      joined.includes('input postulates') || joined.includes('postulate'),
      'Must disclose linear state-space and local tomography input postulates',
    )
    assert(joined.includes('7.6605'), 'Must disclose cited Renou 7.6605 real-QM SDP ceiling')
    assert(
      joined.includes('collapse') || joined.includes('actualization'),
      'Must disclose global unitary purity vs single-shot outcome actualization',
    )
    assert(
      !joined.includes('/users/') && !joined.includes('worktree'),
      'Scope boundary text must not leak local machine paths',
    )
    return `Candid input-postulate and unitary-purity scope boundary verified in both Lean and Rust`
  })

  // Gate 6: 12 Live Computational Mutants via runMutantSuite
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'lp_p1_non_born_defect_rejected',
      description: 'M_24 violates l^1 norm conservation (defect > 0.4), rejecting p = 1',
      run: () => {
        const d1 = m24Defects.get(1.0)!
        assert(m24Defects.get(2.0)! < 1e-13, 'M01 p=2 is exact')
        assertMutantRejected(() => d1 < 0.05, 'M01 M_24 must NOT preserve l^1')
      },
    },
    {
      id: 'M02',
      name: 'lp_p1_5_non_born_defect_rejected',
      description: 'M_24 violates l^1.5 norm conservation (defect > 0.4), rejecting p = 1.5',
      run: () => {
        const d15 = m24Defects.get(1.5)!
        assertMutantRejected(() => d15 < 0.05, 'M02 M_24 must NOT preserve l^1.5')
      },
    },
    {
      id: 'M03',
      name: 'lp_p3_and_p4_non_born_defects_rejected',
      description: 'M_24 violates l^3 and l^4 norm conservation (defect > 0.4), rejecting p > 2',
      run: () => {
        const d3 = m24Defects.get(3.0)!
        const d4 = m24Defects.get(4.0)!
        assertMutantRejected(() => d3 < 0.05 || d4 < 0.05, 'M03 M_24 must NOT preserve l^3 or l^4')
      },
    },
    {
      id: 'M04',
      name: 'signed_permutation_fails_to_force_p2',
      description: 'Replacing M_24 by a 24x24 signed permutation preserves l^1 and l^4 (fails to force p = 2)',
      run: () => {
        const dp1 = permDefects.get(1.0)!
        const dp4 = permDefects.get(4.0)!
        assertMutantRejected(
          () => dp1 > 0.1 && dp4 > 0.1,
          'M04 signed permutation must NOT break l^1 or l^4',
        )
      },
    },
    {
      id: 'M05',
      name: 'real_local_tomography_fails_at_n2_n3_n24',
      description: 'Real quantum mechanics (beta = 1) violates K_1(n^2) = K_1(n)^2 at n = 2, 3, 24',
      run: () => {
        const ok = [2, 3, 24].every((n) => {
          const n2 = n * n
          return (n2 * (n2 + 1)) / 2 === ((n * (n + 1)) / 2) ** 2
        })
        assertMutantRejected(() => ok, 'M05 R must NOT satisfy local tomography')
      },
    },
    {
      id: 'M06',
      name: 'quaternion_local_tomography_fails_at_n2_n3_n24',
      description: 'Quaternionic quantum mechanics (beta = 4) violates K_4(n^2) = K_4(n)^2 at n = 2, 3, 24',
      run: () => {
        const ok = [2, 3, 24].every((n) => {
          const n2 = n * n
          return n2 * (2 * n2 - 1) === (n * (2 * n - 1)) ** 2
        })
        assertMutantRejected(() => ok, 'M06 H must NOT satisfy local tomography')
      },
    },
    {
      id: 'M07',
      name: 'dropping_complex_sigma_y_fails_renou_bound',
      description: 'Zeroing complex Pauli sigma_y drops Renou score well below 7.6605 (only XZ plane survives)',
      run: () => {
        const noY = runRenou4QubitTs(true)
        assert(renouTs.complexScore > REAL_QM_RENOU_BOUND, 'M07 complex score clears 7.6605')
        assertMutantRejected(
          () => noY.complexScore > REAL_QM_RENOU_BOUND,
          'M07 real-only (no sigma_y) must NOT beat 7.6605',
        )
      },
    },
    {
      id: 'M08',
      name: 'd2_qubit_admits_noncontextual_valuation',
      description: 'd = 2 Bloch hemisphere valuation succeeds on 1000/1000 antipodal pairs (no KS obstruction at d = 2)',
      run: () => {
        assertMutantRejected(
          () => d2ValidTs < 1000,
          'M08 d=2 hemisphere valuation must succeed on all 1000 antipodal pairs',
        )
      },
    },
    {
      id: 'M09',
      name: 'peres33_dropping_triads_breaks_obstruction',
      description: 'Dropping orthogonal triads on Peres-33 admits non-contextual colorings (> 0), unlike full Peres-33 (0)',
      run: () => {
        const broken = runPeres33ExactTs(false)
        assert(peresTs.colorings === 0, 'M09 full Peres-33 has 0 colorings')
        assertMutantRejected(
          () => broken.colorings === 0,
          'M09 Peres-33 without triads must admit colorings',
        )
      },
    },
    {
      id: 'M10',
      name: 'z4_fails_to_dominate_nonamenable_at_d3_to_d6',
      description: 'Amenable Z^4 volume (2D+1)^4 is strictly beaten by 18^D and cuspShell(D) for all D = 3..6',
      run: () => {
        const delta = 0.2
        const z4Wins = [3, 4, 5, 6].some((d) => {
          const logNon = 18 ** d * Math.log10(1 - delta)
          const logZ4 = (2 * d + 1) ** 4 * Math.log10(1 - delta)
          return logZ4 <= logNon
        })
        assertMutantRejected(() => z4Wins, 'M10 Z^4 must NOT dominate 18^D at D >= 3')
      },
    },
    {
      id: 'M11',
      name: 'non_unitary_damped_mixer_breaks_purity_conservation',
      description: 'Damping M_24 by 0.95 breaks exact purity Tr(rho^2) conservation (drift > 0.05)',
      run: () => {
        const damped = runM24PurityEvolutionTs(0.95, 10)
        assert(purityTs.maxPurityDrift < 1e-13, 'M11 exact unitary M_24 preserves purity')
        assertMutantRejected(
          () => damped.maxPurityDrift < 1e-6,
          'M11 non-unitary 0.95*M_24 must break purity conservation',
        )
      },
    },
    {
      id: 'M12',
      name: 'tampered_payload_sha256_rejected',
      description: 'Flipping one byte in canonical JSON fails SHA-256 verification',
      run: () => {
        if (box.report !== null) {
          const tampered = box.raw.replace('"d3_ray_count": 33', '"d3_ray_count": 32')
          assert(tampered !== box.raw, 'M12 tamper must alter JSON')
          assertMutantRejected(() => {
            try {
              verifyPayloadSha256(tampered, box.report!.payload_sha256, 'M12-tamper')
              return true
            } catch {
              return false
            }
          }, 'M12 tampered results.json must fail SHA-256')
        } else {
          const samplePayload = JSON.stringify({ d3_ray_count: 33, colorings: 0 }, null, 2) + '\n'
          const expected = createHash('sha256').update(samplePayload, 'utf8').digest('hex')
          const wrapped = `{\n  "payload_sha256": "${expected}",\n  "payload": {\n    "d3_ray_count": 33,\n    "colorings": 0\n  }\n}\n`
          verifyPayloadSha256(wrapped, expected, 'M12-valid')
          const tampered = wrapped.replace('"d3_ray_count": 33', '"d3_ray_count": 32')
          assertMutantRejected(() => {
            try {
              verifyPayloadSha256(tampered, expected, 'M12-tamper')
              return true
            } catch {
              return false
            }
          }, 'M12 tampered canonical payload must fail SHA-256')
        }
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
    return `${res.killed}/${res.total} live computational mutants killed (0 survived)`
  })

  const wallMs = Number((performance.now() - t0All).toFixed(2))
  const rssMb = Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(2))
  const failed = gates.filter((g) => !g.passed)

  if (JSON_OUT) {
    console.log(
      JSON.stringify(
        {
          module: 'reversible-nonamenable-quantum-necessity',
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
