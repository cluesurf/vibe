// =================================================================================================
// 3D AND 4D SU(2), Q_8, SU(3), AND DELTA(27) DYNAMICAL QUANTUM-LINK QCA VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero working-directory dependence (resolves paths via import.meta.url),
// fast (< 5 s, < 256 MB RSS), fail-closed (hard assert() on every gate).
//
// CLI flags:
//   --json <path>       Override default results-full.json artifact path (alias: --rust-json)
//   --rust-json <path>  Alias for --json
//   --allow-smoke       Allow smoke-mode Rust artifact during fast local verification
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Exact Mathematical Identities, Independent Algebraic Cross-Checks & Lean 4.35.0 Theorems):
//   - G34-G1: Independent 3D cube Q_3 non-Abelian Q_8 < SU(2) lattice Bianchi identity, local
//             vertex gauge invariance across all 6 square faces, broken-face negative control,
//             4D 5-cell K_5 exact j in {0, 1/2} spin-network dimension 140 (strata 1/10/15/38)
//             and 4-valent SL(2, C) intertwiner orthonormality vs 3D cube Q_3 dimension 32.
//   - G34-G2: Independent 8-generator SU(3) Gell-Mann algebra (Hermiticity, tracelessness,
//             Tr(T^a T^b) = delta_{ab}/2, full f_{abc} closure, fundamental Casimir 4/3),
//             9x9 rishon link (L^a, R^a, P_swap), covariant meson bilinear invariance, and
//             3-quark antisymmetric baryon singlet invariance eps(g v1, g v2, g v3) = det(g) eps.
//   - G34-G3: Independent native Eisenstein Delta(27) < SU(3) construction (27 matrices, 729/729
//             closure, det=1, U^dag U = I_3, X Z = omega Z X with ||[X, Z]||_F = 3, Burnside
//             27 = 9*1^2 + 2*3^2, triangular & square plaquette invariance, broken-gauge control)
//             plus cross-check of 729-dim 2-plaquette Delta(27) QCA entanglement vs beta=0 control
//             and Abelian Z_3 subgroup comparison.
//   - G34-G4: Fail-closed cross-check of 3D K_4 Q_8 (512d), 3D Q_3 SU(2) (32d), and 4D K_5 SU(2)
//             (140d) exact glueball mass gaps, Hermiticity, O_h / S_5 face symmetry, unitarity,
//             time-reversal, Gauss-law commutation, and decoupled controls.
//   - G34-G5: Static audit of code/proof/Vibe/DynamicalGauge3D4DSU3.lean (6 pure-ASCII headline
//             theorems thm_g34_*, shared Vibe.Base & Vibe.Algebra imports, 0 forbidden tokens),
//             zero-dependency Cargo.toml, zero-PRNG Rust, and open-source / timeless hygiene scan.
//   - G34-G6: Epistemic Tier A/B/C boundary check (unbounded SU(3) Peter-Weyl Casimir C_2(p, q)
//             and Weyl dim(p, q) tower vs Delta(27) max irrep dim 3 and Q_8 max irrep dim 2) plus
//             runtime (< 5000 ms) and RSS (< 256 MB) budget enforcement.
//
// TIER B (Pure-Rust Zero-PRNG Numerical Verification):
//   - Sparse Trotter unitary QCA and full-reorthogonalized Lanczos on 3D K_4 Q_8 (512d), exact
//     Jacobi Kogut-Susskind eigendecomposition and time evolution on 3D Q_3 (32d) and 4D K_5
//     (140d), 2-plaquette Delta(27) < SU(3) QCA (729d), and 256d covariant local SU(3)
//     matter-rishon transport and Gauss checks.
//
// TIER C (Irreducible Continuum L^2(SU(3)) 4D Yang-Mills Boundary):
//   - Finite subgroups Delta(27) (max irrep dim 3) and Q_8 (max irrep dim 2), and truncated
//     j in {0, 1/2} spin networks, remain strictly distinct from full infinite-dimensional
//     continuum L^2(SU(3)) 4D Yang-Mills gauge theory.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/gauge-3d4d-su3-qca-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/DynamicalGauge3D4DSU3.lean')
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/gauge-3d4d-su3-qca-rust/src/main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/gauge-3d4d-su3-qca-rust/Cargo.toml',
)

const START_MS = performance.now()
const MAX_WALL_MS = 5000
const MAX_RSS_BYTES = 256 * 1024 * 1024
const METRICS_PREFIX = '__VIBE_METRICS__='

type CliOptions = {
  readonly rustJsonPath: string
  readonly allowSmoke: boolean
}

type GateRecord = {
  readonly id: string
  readonly tier: string
  readonly title: string
  readonly passed: boolean
  readonly detail: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function parseCli(): CliOptions {
  const args = process.argv.slice(2)
  let rustJsonPath = DEFAULT_RUST_FULL_PATH
  let allowSmoke = false
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === '--json' || arg === '--rust-json') {
      const next = args[i + 1]
      if (!next) {
        throw new Error(`${arg} requires a path argument`)
      }
      rustJsonPath = resolve(next)
      i++
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
    } else {
      throw new Error(`Unsupported CLI argument: ${String(arg)}`)
    }
  }
  return { rustJsonPath, allowSmoke }
}

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${msg}`)
  }
}

function assertFinite(x: unknown, label: string): number {
  assert(typeof x === 'number' && Number.isFinite(x), `Expected finite number for ${label}`)
  return x
}

function recordGate(
  id: string,
  tier: string,
  title: string,
  passed: boolean,
  detail: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, title, passed, detail, ms })
  const status = passed ? 'PASS' : 'FAIL'
  console.log(`[${status}] ${id} (${tier}, ${ms.toFixed(1)} ms): ${title} | ${detail}`)
}

// =================================================================================================
// COMPLEX MATRIX HELPERS (INDEPENDENT TS COMPUTATION)
// =================================================================================================

type C64 = { readonly re: number; readonly im: number }
type MatC = { readonly n: number; readonly data: C64[] }

const C_ZERO: C64 = { re: 0, im: 0 }
const C_ONE: C64 = { re: 1, im: 0 }
const C_I: C64 = { re: 0, im: 1 }

function c(re: number, im = 0): C64 {
  return { re, im }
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
function cNormSq(a: C64): number {
  return a.re * a.re + a.im * a.im
}
function cAbs(a: C64): number {
  return Math.sqrt(cNormSq(a))
}

function matZeros(n: number): MatC {
  return { n, data: new Array<C64>(n * n).fill(C_ZERO) }
}
function matEye(n: number): MatC {
  const m = matZeros(n)
  for (let i = 0; i < n; i++) m.data[i * n + i] = C_ONE
  return m
}
function matGet(m: MatC, r: number, col: number): C64 {
  const v = m.data[r * m.n + col]
  assert(v !== undefined, `matGet out of bounds (${r}, ${col})`)
  return v
}
function matSet(m: MatC, r: number, col: number, v: C64): void {
  m.data[r * m.n + col] = v
}
function matAdd(a: MatC, b: MatC): MatC {
  assert(a.n === b.n, 'matAdd dimension mismatch')
  const out = matZeros(a.n)
  for (let i = 0; i < a.data.length; i++) out.data[i] = cAdd(a.data[i]!, b.data[i]!)
  return out
}
function matSub(a: MatC, b: MatC): MatC {
  assert(a.n === b.n, 'matSub dimension mismatch')
  const out = matZeros(a.n)
  for (let i = 0; i < a.data.length; i++) out.data[i] = cSub(a.data[i]!, b.data[i]!)
  return out
}
function matScale(a: MatC, s: C64): MatC {
  const out = matZeros(a.n)
  for (let i = 0; i < a.data.length; i++) out.data[i] = cMul(a.data[i]!, s)
  return out
}
function matDag(a: MatC): MatC {
  const out = matZeros(a.n)
  for (let r = 0; r < a.n; r++) {
    for (let col = 0; col < a.n; col++) {
      matSet(out, col, r, cConj(matGet(a, r, col)))
    }
  }
  return out
}
function matMul(a: MatC, b: MatC): MatC {
  assert(a.n === b.n, 'matMul dimension mismatch')
  const n = a.n
  const out = matZeros(n)
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < n; k++) {
      const av = matGet(a, i, k)
      if (av.re === 0 && av.im === 0) continue
      for (let j = 0; j < n; j++) {
        const bv = matGet(b, k, j)
        if (bv.re === 0 && bv.im === 0) continue
        const idx = i * n + j
        out.data[idx] = cAdd(out.data[idx]!, cMul(av, bv))
      }
    }
  }
  return out
}
function matComm(a: MatC, b: MatC): MatC {
  return matSub(matMul(a, b), matMul(b, a))
}
function matFrob(a: MatC): number {
  let s = 0
  for (const v of a.data) s += cNormSq(v)
  return Math.sqrt(s)
}
function matTrace(a: MatC): C64 {
  let s = C_ZERO
  for (let i = 0; i < a.n; i++) s = cAdd(s, matGet(a, i, i))
  return s
}
function matDet3(m: MatC): C64 {
  assert(m.n === 3, 'matDet3 requires 3x3 matrix')
  const t0 = cMul(
    matGet(m, 0, 0),
    cSub(cMul(matGet(m, 1, 1), matGet(m, 2, 2)), cMul(matGet(m, 1, 2), matGet(m, 2, 1))),
  )
  const t1 = cMul(
    matGet(m, 0, 1),
    cSub(cMul(matGet(m, 1, 0), matGet(m, 2, 2)), cMul(matGet(m, 1, 2), matGet(m, 2, 0))),
  )
  const t2 = cMul(
    matGet(m, 0, 2),
    cSub(cMul(matGet(m, 1, 0), matGet(m, 2, 1)), cMul(matGet(m, 1, 1), matGet(m, 2, 0))),
  )
  return cAdd(cSub(t0, t1), t2)
}
function matKron(a: MatC, b: MatC): MatC {
  const n = a.n * b.n
  const out = matZeros(n)
  for (let i1 = 0; i1 < a.n; i1++) {
    for (let j1 = 0; j1 < a.n; j1++) {
      const av = matGet(a, i1, j1)
      if (av.re === 0 && av.im === 0) continue
      for (let i2 = 0; i2 < b.n; i2++) {
        for (let j2 = 0; j2 < b.n; j2++) {
          const bv = matGet(b, i2, j2)
          if (bv.re === 0 && bv.im === 0) continue
          matSet(out, i1 * b.n + i2, j1 * b.n + j2, cMul(av, bv))
        }
      }
    }
  }
  return out
}
function matVec(a: MatC, v: readonly C64[]): C64[] {
  assert(a.n === v.length, 'matVec dimension mismatch')
  const out: C64[] = []
  for (let i = 0; i < a.n; i++) {
    let s = C_ZERO
    for (let j = 0; j < a.n; j++) {
      s = cAdd(s, cMul(matGet(a, i, j), v[j]!))
    }
    out.push(s)
  }
  return out
}
function vecInner(u: readonly C64[], v: readonly C64[]): C64 {
  assert(u.length === v.length, 'vecInner length mismatch')
  let s = C_ZERO
  for (let i = 0; i < u.length; i++) s = cAdd(s, cMul(cConj(u[i]!), v[i]!))
  return s
}

// =================================================================================================
// RUST JSON ARTIFACT SCHEMA
// =================================================================================================

interface SpinNetRow {
  readonly g_sq: number
  readonly e0: number
  readonly e1: number
  readonly glueball_gap: number
  readonly mean_plaquette: number
  readonly face_symmetry_spread: number
  readonly unitarity_err: number
  readonly reversal_err: number
  readonly max_entanglement: number
  readonly decoupled_entanglement: number
}

interface SpinNetSection {
  readonly name: string
  readonly vertices: number
  readonly edges: number
  readonly faces: number
  readonly b1: number
  readonly dim_phys: number
  readonly strata_k4: readonly number[]
  readonly intertwiner_orthonorm_err: number
  readonly max_plaq_hermiticity_err: number
  readonly rows: readonly SpinNetRow[]
}

interface RustArtifact {
  readonly schema: string
  readonly mode: string
  readonly deterministic: boolean
  readonly wall_ms: number
  readonly cube_q8_bianchi: {
    readonly vertices: number
    readonly edges: number
    readonly faces: number
    readonly b1: number
    readonly euler_characteristic: number
    readonly q8_closure_pairs: number
    readonly max_unitarity_err: number
    readonly max_det_err: number
    readonly max_face_gauge_inv_err: number
    readonly max_bianchi_err: number
    readonly broken_face_control_err: number
  }
  readonly tetrahedron_k4_q8_qca: {
    readonly vertices: number
    readonly edges: number
    readonly faces: number
    readonly b1: number
    readonly hilbert_dim: number
    readonly physical_v4_sector_dim: number
    readonly max_bianchi_err: number
    readonly broken_face_control_err: number
    readonly max_vertex_gauge_inv_err: number
    readonly dt: number
    readonly n_steps: number
    readonly unitarity_err: number
    readonly reversal_err: number
    readonly max_gauss_comm_err: number
    readonly trotter_face_symmetry_spread: number
    readonly entanglement_max: number
    readonly decoupled_control_entanglement_max: number
    readonly plaq_mean_t0: number
    readonly plaq_mean_min: number
    readonly plaq_mean_max: number
    readonly gap_sweep: ReadonlyArray<{
      readonly g_sq: number
      readonly e0: number
      readonly e1: number
      readonly glueball_gap: number
      readonly e0_residual: number
      readonly e1_residual: number
      readonly mean_plaquette: number
      readonly face_symmetry_spread: number
    }>
  }
  readonly cube_q3_spin_network_qca: SpinNetSection
  readonly five_cell_k5_spin_network_qca: SpinNetSection
  readonly delta27_group: {
    readonly order: number
    readonly closure_pairs: number
    readonly max_closure_err: number
    readonly max_unitarity_err: number
    readonly max_det_err: number
    readonly xz_commutator_frob: number
    readonly xz_omega_rel_err: number
    readonly max_tri_plaq_inv_err: number
    readonly max_sq_plaq_inv_err: number
    readonly broken_gauge_trace_err: number
    readonly negative_center_trace_count: number
  }
  readonly delta27_two_plaquette_qca: {
    readonly hilbert_dim: number
    readonly gens_count: number
    readonly gens_symmetric: boolean
    readonly gens_conjugacy_closed: boolean
    readonly electric_scale_factor: number
    readonly nyquist_half_step_phase: number
    readonly beta: number
    readonly dt: number
    readonly n_steps: number
    readonly unitarity_err: number
    readonly reversal_err: number
    readonly max_hamiltonian_gauss_comm_err: number
    readonly max_unitary_gauss_comm_err: number
    readonly probe_nonsinglet_norm: number
    readonly entanglement_max: number
    readonly decoupled_control_entanglement_max: number
    readonly plaq1_min: number
    readonly plaq1_max: number
    readonly plaq2_min: number
    readonly plaq2_max: number
    readonly max_plaq_lr_asymmetry: number
    readonly z3_hilbert_dim: number
    readonly z3_commutator_norm: number
    readonly z3_entanglement_max: number
    readonly z3_negative_center_trace_count: number
    readonly su3_center_order: number
    readonly su3_center_commutator_norm: number
    readonly su3_center_negative_trace_count: number
    readonly su3_center_re_tr_over_3: number
  }
  readonly su3_gell_mann_and_rishon: {
    readonly hermiticity_err: number
    readonly trace_err: number
    readonly killing_err: number
    readonly lie_closure_err: number
    readonly casimir_err: number
    readonly casimir_value: number
    readonly lr_comm_err: number
    readonly swap_unitarity_err: number
    readonly swap_intertwine_err: number
    readonly left_casimir_err: number
    readonly right_casimir_err: number
    readonly baryon_gauss_err: number
    readonly baryon_hamiltonian_comm_err: number
    readonly baryon_su3_inv_err: number
    readonly nonsinglet_rrr_casimir: number
    readonly meson_gauss_err: number
    readonly meson_covariant_link_err: number
    readonly nonsinglet_rgbar_casimir: number
    readonly local_covariant_dim: number
    readonly local_covariant_gauss_comm_err: number
    readonly local_covariant_offdiag_frob: number
    readonly local_covariant_colored_sector_offdiag_norm: number
    readonly local_covariant_broken_gauss_comm_err: number
    readonly local_covariant_unitarity_err: number
    readonly local_covariant_reversal_err: number
    readonly local_covariant_vertex_entanglement_max: number
    readonly local_covariant_matter_link_entanglement_max: number
    readonly local_covariant_decoupled_entanglement: number
  }
  readonly tier_c_su3_boundary: {
    readonly delta27_order: number
    readonly delta27_irrep_dims: readonly number[]
    readonly delta27_max_irrep_dim: number
    readonly q8_order: number
    readonly q8_irrep_dims: readonly number[]
    readonly su3_peter_weyl_tower: ReadonlyArray<{
      readonly p: number
      readonly q: number
      readonly dim: number
      readonly block_dim: number
      readonly casimir: number
    }>
  }
}

function loadRustArtifact(opts: CliOptions): {
  readonly data: RustArtifact
  readonly raw: string
  readonly modeLabel: string
} {
  assert(
    existsSync(opts.rustJsonPath) && statSync(opts.rustJsonPath).isFile(),
    `Missing Rust results JSON at ${opts.rustJsonPath}`,
  )
  const raw = readFileSync(opts.rustJsonPath, 'utf8')
  const data = JSON.parse(raw) as RustArtifact
  assert(
    data.schema === 'vibe-gauge-3d4d-su3-qca-v1',
    `Unexpected schema: ${String(data.schema)}`,
  )
  assert(data.deterministic === true, 'Rust artifact must declare deterministic: true')
  if (!opts.allowSmoke) {
    assert(data.mode === 'full', `Expected mode="full", got "${String(data.mode)}"`)
  }
  assertFinite(data.wall_ms, 'wall_ms')
  return { data, raw, modeLabel: data.mode }
}

// =================================================================================================
// GATE G34-G1: Independent 3D Cube Q_8 Bianchi, Q_3 Dim 32, and 4D 5-Cell K_5 Dim 140
// =================================================================================================

function q8Mat(g: number): MatC {
  const m = matZeros(2)
  if (g === 0) {
    matSet(m, 0, 0, C_ONE)
    matSet(m, 1, 1, C_ONE)
  } else if (g === 1) {
    matSet(m, 0, 0, c(-1))
    matSet(m, 1, 1, c(-1))
  } else if (g === 2) {
    matSet(m, 0, 0, C_I)
    matSet(m, 1, 1, c(0, -1))
  } else if (g === 3) {
    matSet(m, 0, 0, c(0, -1))
    matSet(m, 1, 1, C_I)
  } else if (g === 4) {
    matSet(m, 0, 1, C_ONE)
    matSet(m, 1, 0, c(-1))
  } else if (g === 5) {
    matSet(m, 0, 1, c(-1))
    matSet(m, 1, 0, C_ONE)
  } else if (g === 6) {
    matSet(m, 0, 1, C_I)
    matSet(m, 1, 0, C_I)
  } else {
    matSet(m, 0, 1, c(0, -1))
    matSet(m, 1, 0, c(0, -1))
  }
  return m
}

function gate1CubeBianchiAndK5SpinNetwork(rust: RustArtifact): void {
  const t0 = performance.now()
  const mats = Array.from({ length: 8 }, (_, g) => q8Mat(g))
  const eye2 = matEye(2)

  // 1. Independent 3D Cube Q_3 Bianchi identity & local gauge invariance across all 6 faces
  const cubeEdges: readonly (readonly [number, number])[] = [
    [0, 1],
    [1, 3],
    [2, 3],
    [0, 2],
    [0, 4],
    [1, 5],
    [2, 6],
    [3, 7],
    [4, 5],
    [5, 7],
    [6, 7],
    [4, 6],
  ]
  const cubeFaces = (l: readonly MatC[]): MatC[] => [
    matMul(matMul(matMul(l[3]!, l[2]!), matDag(l[1]!)), matDag(l[0]!)),
    matMul(matMul(matMul(l[1]!, l[7]!), matDag(l[9]!)), matDag(l[5]!)),
    matMul(matMul(matMul(l[0]!, l[5]!), matDag(l[8]!)), matDag(l[4]!)),
    matMul(matMul(matMul(l[8]!, l[9]!), matDag(l[10]!)), matDag(l[11]!)),
    matMul(matMul(matMul(l[4]!, l[11]!), matDag(l[6]!)), matDag(l[3]!)),
    matMul(matMul(matMul(l[6]!, l[10]!), matDag(l[7]!)), matDag(l[2]!)),
  ]
  const cubeBased = (l: readonly MatC[]): MatC[] => {
    const f = cubeFaces(l)
    return [
      f[0]!,
      matMul(matMul(l[0]!, f[1]!), matDag(l[0]!)),
      f[2]!,
      matMul(matMul(l[4]!, f[3]!), matDag(l[4]!)),
      f[4]!,
      matMul(matMul(l[3]!, f[5]!), matDag(l[3]!)),
    ]
  }

  const linkCfg = [2, 4, 6, 3, 5, 7, 2, 4, 6, 1, 3, 5] as const
  const gaugeCfg = [2, 4, 6, 3, 5, 7, 1, 2] as const
  const l = linkCfg.map((g) => mats[g]!)
  const b = cubeBased(l)
  let prod = eye2
  for (const bf of b) prod = matMul(prod, bf)
  const bianchiErr = matFrob(matSub(prod, eye2))
  assert(bianchiErr < 1e-14, `Independent TS 3D cube Bianchi error ${bianchiErr}`)

  const baseFaces = cubeFaces(l)
  const lGauged = l.map((le, e) => {
    const [u, v] = cubeEdges[e]!
    return matMul(matMul(mats[gaugeCfg[u]!]!, le), matDag(mats[gaugeCfg[v]!]!))
  })
  const gaugedFaces = cubeFaces(lGauged)
  let maxGaugeErr = 0
  for (let fi = 0; fi < 6; fi++) {
    maxGaugeErr = Math.max(maxGaugeErr, cAbs(cSub(matTrace(gaugedFaces[fi]!), matTrace(baseFaces[fi]!))))
  }
  assert(maxGaugeErr < 1e-14, `Independent TS 3D cube face gauge error ${maxGaugeErr}`)

  // Broken-face control (e2 = +i, omit 6th face)
  const lCtrl = Array.from({ length: 12 }, (_, e) => mats[e === 2 ? 2 : 0]!)
  const bCtrl = cubeBased(lCtrl)
  let prodBroken = eye2
  for (let fi = 0; fi < 5; fi++) prodBroken = matMul(prodBroken, bCtrl[fi]!)
  const brokenErr = matFrob(matSub(prodBroken, eye2))
  assert(Math.abs(brokenErr - 2.0) < 1e-13, `Expected broken-face defect 2.0, got ${brokenErr}`)

  // Non-Abelian mis-ordering negative control (e7=+i, e8=+j, e10=+k):
  // canonical order B_0 B_1 B_2 B_3 B_4 B_5 = +I_2, while swapping B_1, B_2 yields -I_2 != +I_2
  const lNa = Array.from({ length: 12 }, (_, e) =>
    mats[e === 7 ? 2 : e === 8 ? 4 : e === 10 ? 6 : 0]!,
  )
  const bNa = cubeBased(lNa)
  let prodNaOrd = eye2
  for (const fi of [0, 1, 2, 3, 4, 5]) prodNaOrd = matMul(prodNaOrd, bNa[fi]!)
  let prodNaSwap = eye2
  for (const fi of [0, 2, 1, 3, 4, 5]) prodNaSwap = matMul(prodNaSwap, bNa[fi]!)
  assert(matFrob(matSub(prodNaOrd, eye2)) < 1e-14, 'Non-Abelian control canonical Bianchi failed')
  const misorderErr = matFrob(matSub(prodNaSwap, eye2))
  assert(
    Math.abs(misorderErr - Math.sqrt(8)) < 1e-13,
    `Expected non-Abelian mis-ordering defect 2*sqrt(2), got ${misorderErr}`,
  )

  // 2. Independent exact spin-network dimension enumeration on Q_3 (32) and K_5 (140)
  const iw = (d: number): number => (d === 0 || d === 2 ? 1 : d === 4 ? 2 : 0)
  let q3Dim = 0
  for (let mask = 0; mask < 4096; mask++) {
    const deg = [0, 0, 0, 0, 0, 0, 0, 0]
    for (let e = 0; e < 12; e++) {
      if (((mask >> e) & 1) === 1) {
        const [u, v] = cubeEdges[e]!
        deg[u]!++
        deg[v]!++
      }
    }
    let w = 1
    for (const d of deg) w *= iw(d)
    q3Dim += w
  }
  assert(q3Dim === 32, `Independent Q_3 spin-network dim must be 32, got ${q3Dim}`)

  const k5Edges: readonly (readonly [number, number])[] = [
    [0, 1],
    [0, 2],
    [0, 3],
    [0, 4],
    [1, 2],
    [1, 3],
    [1, 4],
    [2, 3],
    [2, 4],
    [3, 4],
  ]
  const k5Strata = [0, 0, 0, 0, 0, 0]
  let k5Dim = 0
  for (let mask = 0; mask < 1024; mask++) {
    const deg = [0, 0, 0, 0, 0]
    for (let e = 0; e < 10; e++) {
      if (((mask >> e) & 1) === 1) {
        const [u, v] = k5Edges[e]!
        deg[u]!++
        deg[v]!++
      }
    }
    let w = 1
    let k4 = 0
    for (const d of deg) {
      w *= iw(d)
      if (d === 4) k4++
    }
    if (w > 0) {
      k5Strata[k4]!++
      k5Dim += w
    }
  }
  assert(k5Dim === 140, `Independent K_5 spin-network dim must be 140, got ${k5Dim}`)
  assert(
    k5Strata[0] === 38 &&
      k5Strata[1] === 15 &&
      k5Strata[2] === 10 &&
      k5Strata[3] === 0 &&
      k5Strata[4] === 0 &&
      k5Strata[5] === 1,
    `Unexpected K_5 strata: ${k5Strata.join(',')}`,
  )
  assert(
    1 * 32 + 10 * 4 + 15 * 2 + 38 * 1 === 140,
    'K_5 stratum identity check failed',
  )

  // Cross-check Rust cube_q8_bianchi and spin-network dimensions
  const rc = rust.cube_q8_bianchi
  assert(rc.vertices === 8 && rc.edges === 12 && rc.faces === 6 && rc.b1 === 5, 'Rust Q_3 topology mismatch')
  assert(rc.euler_characteristic === 2 && rc.q8_closure_pairs === 64, 'Rust Q_3 chi/closure mismatch')
  assert(assertFinite(rc.max_unitarity_err, 'cube.max_unitarity_err') < 1e-14, 'Rust Q_8 unitarity err')
  assert(assertFinite(rc.max_det_err, 'cube.max_det_err') < 1e-14, 'Rust Q_8 det err')
  assert(assertFinite(rc.max_face_gauge_inv_err, 'cube.max_face_gauge_inv_err') < 1e-14, 'Rust cube gauge err')
  assert(assertFinite(rc.max_bianchi_err, 'cube.max_bianchi_err') < 1e-14, 'Rust cube Bianchi err')
  assert(assertFinite(rc.broken_face_control_err, 'cube.broken_face_control_err') > 1.5, 'Rust broken-face control too small')
  assert(rust.cube_q3_spin_network_qca.dim_phys === 32, 'Rust Q_3 dim_phys != 32')
  assert(rust.five_cell_k5_spin_network_qca.dim_phys === 140, 'Rust K_5 dim_phys != 140')

  recordGate(
    'G34-G1',
    'Tier A/B',
    '3D cube Q_8 Bianchi identity, Q_3 dim 32, and 4D 5-cell K_5 spin-network dim 140',
    true,
    `cube Bianchi=${bianchiErr.toExponential(1)} (broken=${brokenErr.toFixed(1)}), Q_3 dim=32, K_5 dim=140 (1*32+10*4+15*2+38*1)`,
    t0,
  )
}

// =================================================================================================
// GATE G34-G2: Independent 8-Generator SU(3) Gell-Mann Algebra, Rishon Link & Baryon Singlet
// =================================================================================================

function su3GellMann(a: number): MatC {
  const m = matZeros(3)
  const s3 = Math.sqrt(3)
  if (a === 0) {
    matSet(m, 0, 1, c(0.5))
    matSet(m, 1, 0, c(0.5))
  } else if (a === 1) {
    matSet(m, 0, 1, c(0, -0.5))
    matSet(m, 1, 0, c(0, 0.5))
  } else if (a === 2) {
    matSet(m, 0, 0, c(0.5))
    matSet(m, 1, 1, c(-0.5))
  } else if (a === 3) {
    matSet(m, 0, 2, c(0.5))
    matSet(m, 2, 0, c(0.5))
  } else if (a === 4) {
    matSet(m, 0, 2, c(0, -0.5))
    matSet(m, 2, 0, c(0, 0.5))
  } else if (a === 5) {
    matSet(m, 1, 2, c(0.5))
    matSet(m, 2, 1, c(0.5))
  } else if (a === 6) {
    matSet(m, 1, 2, c(0, -0.5))
    matSet(m, 2, 1, c(0, 0.5))
  } else {
    matSet(m, 0, 0, c(s3 / 6))
    matSet(m, 1, 1, c(s3 / 6))
    matSet(m, 2, 2, c(-s3 / 3))
  }
  return m
}

function su3F(a: number, b: number, d: number): number {
  const base = (x: number, y: number, z: number): number => {
    if (x === 0 && y === 1 && z === 2) return 1
    if (
      (x === 0 && y === 3 && z === 6) ||
      (x === 1 && y === 3 && z === 5) ||
      (x === 1 && y === 4 && z === 6) ||
      (x === 2 && y === 3 && z === 4)
    ) {
      return 0.5
    }
    if ((x === 0 && y === 4 && z === 5) || (x === 2 && y === 5 && z === 6)) return -0.5
    if ((x === 3 && y === 4 && z === 7) || (x === 5 && y === 6 && z === 7)) return 0.5 * Math.sqrt(3)
    return 0
  }
  if (a === b || b === d || a === d) return 0
  if (a < b) {
    if (b < d) return base(a, b, d)
    if (a < d) return -base(a, d, b)
    return base(d, a, b)
  }
  if (a < d) return -base(b, a, d)
  if (b < d) return base(b, d, a)
  return -base(d, b, a)
}

function baryonForm(v1: readonly C64[], v2: readonly C64[], v3: readonly C64[]): C64 {
  const m = matZeros(3)
  for (let i = 0; i < 3; i++) {
    matSet(m, i, 0, v1[i]!)
    matSet(m, i, 1, v2[i]!)
    matSet(m, i, 2, v3[i]!)
  }
  return matDet3(m)
}

function gate2Su3GellMannAndBaryon(rust: RustArtifact): void {
  const t0 = performance.now()
  const gens = Array.from({ length: 8 }, (_, a) => su3GellMann(a))
  const eye3 = matEye(3)
  const eye9 = matEye(9)

  let maxErr = 0
  let cas = matZeros(3)
  for (let a = 0; a < 8; a++) {
    maxErr = Math.max(maxErr, matFrob(matSub(matDag(gens[a]!), gens[a]!)))
    maxErr = Math.max(maxErr, cAbs(matTrace(gens[a]!)))
    cas = matAdd(cas, matMul(gens[a]!, gens[a]!))
    for (let b = 0; b < 8; b++) {
      const tr = matTrace(matMul(gens[a]!, gens[b]!))
      const target = a === b ? c(0.5) : C_ZERO
      maxErr = Math.max(maxErr, cAbs(cSub(tr, target)))
      let rhs = matZeros(3)
      for (let d = 0; d < 8; d++) {
        const f = su3F(a, b, d)
        if (f !== 0) rhs = matAdd(rhs, matScale(gens[d]!, c(0, f)))
      }
      maxErr = Math.max(maxErr, matFrob(matSub(matComm(gens[a]!, gens[b]!), rhs)))
    }
  }
  maxErr = Math.max(maxErr, matFrob(matSub(cas, matScale(eye3, c(4 / 3)))))

  // Independent 9x9 rishon link L^a, R^a, P_swap
  const left = gens.map((t) => matKron(t, eye3))
  const right = gens.map((t) => matKron(eye3, t))
  const swap = matZeros(9)
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) matSet(swap, 3 * j + i, 3 * i + j, C_ONE)
  }
  maxErr = Math.max(maxErr, matFrob(matSub(matMul(matDag(swap), swap), eye9)))
  for (let a = 0; a < 8; a++) {
    maxErr = Math.max(maxErr, matFrob(matSub(matMul(matMul(swap, left[a]!), matDag(swap)), right[a]!)))
    for (let b = 0; b < 8; b++) {
      maxErr = Math.max(maxErr, matFrob(matComm(left[a]!, right[b]!)))
    }
  }

  // Independent 3-quark baryon singlet eps(g v1, g v2, g v3) = det(g) eps(v1, v2, v3)
  // Construct deterministic SU(3) test matrix via rotation in (0,1) plane times rotation in (1,2) plane
  const th1 = 0.63
  const th2 = 0.41
  const u01 = matEye(3)
  matSet(u01, 0, 0, c(Math.cos(th1)))
  matSet(u01, 0, 1, c(0, Math.sin(th1)))
  matSet(u01, 1, 0, c(0, Math.sin(th1)))
  matSet(u01, 1, 1, c(Math.cos(th1)))
  const u12 = matEye(3)
  matSet(u12, 1, 1, c(Math.cos(th2)))
  matSet(u12, 1, 2, c(-Math.sin(th2)))
  matSet(u12, 2, 1, c(Math.sin(th2)))
  matSet(u12, 2, 2, c(Math.cos(th2)))
  const gSu3 = matMul(u01, u12)
  assert(matFrob(matSub(matMul(matDag(gSu3), gSu3), eye3)) < 1e-14, 'SU(3) test matrix not unitary')
  assert(cAbs(cSub(matDet3(gSu3), C_ONE)) < 1e-14, 'SU(3) test matrix det != 1')

  const v1: readonly C64[] = [c(0.7, -0.2), c(0.3, 0.5), c(-0.4, 0.1)]
  const v2: readonly C64[] = [c(-0.2, 0.6), c(0.8, -0.1), c(0.5, 0.3)]
  const v3: readonly C64[] = [c(0.4, 0.2), c(-0.5, 0.4), c(0.6, -0.7)]
  const bBase = baryonForm(v1, v2, v3)
  const bTrans = baryonForm(matVec(gSu3, v1), matVec(gSu3, v2), matVec(gSu3, v3))
  const baryonInvErr = cAbs(cSub(bTrans, bBase))
  assert(cAbs(bBase) > 0.1, 'Baryon test form should be nonzero')
  assert(baryonInvErr < 1e-14, `SU(3) baryon singlet invariance error ${baryonInvErr}`)
  maxErr = Math.max(maxErr, baryonInvErr)

  // Negative control: det(-I_3) = -1 flips baryon sign
  const negI3 = matScale(eye3, c(-1))
  const bNeg = baryonForm(matVec(negI3, v1), matVec(negI3, v2), matVec(negI3, v3))
  assert(cAbs(cAdd(bNeg, bBase)) < 1e-14, 'det=-1 control must flip baryon sign')
  assert(cAbs(cSub(bNeg, bBase)) > 0.2, 'det=-1 control must differ from invariant value')

  // Independent covariant meson bilinear invariance psi^dag U chi
  const uLink = u01
  const bilBase = vecInner(v1, matVec(uLink, v2))
  const bilTrans = vecInner(
    matVec(gSu3, v1),
    matVec(matMul(matMul(gSu3, uLink), matDag(u12)), matVec(u12, v2)),
  )
  maxErr = Math.max(maxErr, cAbs(cSub(bilTrans, bilBase)))
  assert(maxErr < 1e-13, `Independent TS SU(3) Gell-Mann/rishon/baryon err ${maxErr}`)

  // Cross-check Rust su3_gell_mann_and_rishon
  const r = rust.su3_gell_mann_and_rishon
  assert(Math.abs(assertFinite(r.casimir_value, 'casimir_value') - 4 / 3) < 1e-14, 'Rust C_2 != 4/3')
  assert(Math.abs(assertFinite(r.nonsinglet_rrr_casimir, 'nonsinglet_rrr_casimir') - 6.0) < 1e-12, 'Rust |RRR> Casimir != 6')
  assert(Math.abs(assertFinite(r.nonsinglet_rgbar_casimir, 'nonsinglet_rgbar_casimir') - 3.0) < 1e-12, 'Rust |RGbar> Casimir != 3')
  const zeroFields: readonly (keyof typeof r)[] = [
    'hermiticity_err',
    'trace_err',
    'killing_err',
    'lie_closure_err',
    'casimir_err',
    'lr_comm_err',
    'swap_unitarity_err',
    'swap_intertwine_err',
    'left_casimir_err',
    'right_casimir_err',
    'baryon_gauss_err',
    'baryon_hamiltonian_comm_err',
    'baryon_su3_inv_err',
    'meson_gauss_err',
    'meson_covariant_link_err',
    'local_covariant_gauss_comm_err',
    'local_covariant_unitarity_err',
    'local_covariant_reversal_err',
    'local_covariant_decoupled_entanglement',
  ]
  for (const f of zeroFields) {
    const val = assertFinite(r[f], `su3_gell_mann_and_rishon.${String(f)}`)
    assert(val < 1e-13, `Rust su3_gell_mann_and_rishon.${String(f)} = ${val}`)
  }
  assert(r.local_covariant_dim === 256, `Expected local_covariant_dim=256, got ${r.local_covariant_dim}`)
  assert(
    assertFinite(r.local_covariant_offdiag_frob, 'local_covariant_offdiag_frob') > 5.0,
    '256d covariant Hamiltonian must be genuinely off-diagonal',
  )
  // Single-vertex t_loc (X_u x I_v) colored-sector off-diagonal action on |0,0;R,0> (0.25*sqrt(3))
  assert(
    assertFinite(
      r.local_covariant_colored_sector_offdiag_norm,
      'local_covariant_colored_sector_offdiag_norm',
    ) > 0.4,
    '256d covariant Hamiltonian must have nonzero colored-sector off-diagonal action',
  )
  assert(
    assertFinite(r.local_covariant_broken_gauss_comm_err, 'local_covariant_broken_gauss_comm_err') > 1.0,
    'Broken-gauge bare-quark control must violate local SU(3) Gauss law',
  )
  assert(
    assertFinite(r.local_covariant_vertex_entanglement_max, 'local_covariant_vertex_entanglement_max') > 0.2,
    '256d covariant transport must generate vertex-vertex entanglement',
  )
  assert(
    assertFinite(r.local_covariant_matter_link_entanglement_max, 'local_covariant_matter_link_entanglement_max') > 0.8,
    '256d covariant transport must generate matter-link entanglement',
  )

  recordGate(
    'G34-G2',
    'Tier A/B',
    'SU(3) Gell-Mann algebra, C_2=4/3, 9x9 rishon link, 256d covariant transport & baryon singlet',
    true,
    `TS max_err=${maxErr.toExponential(2)}, 256d cov Gauss=${r.local_covariant_gauss_comm_err.toExponential(1)} offdiag=${r.local_covariant_offdiag_frob.toFixed(2)} S_uv=${r.local_covariant_vertex_entanglement_max.toFixed(3)} S_ml=${r.local_covariant_matter_link_entanglement_max.toFixed(3)} broken=${r.local_covariant_broken_gauss_comm_err.toFixed(2)}`,
    t0,
  )
}

// =================================================================================================
// GATE G34-G3: Independent Delta(27) < SU(3) Construction & 729-Dim 2-Plaquette QCA Cross-Check
// =================================================================================================

function omegaPow(k: number): C64 {
  const m = ((k % 3) + 3) % 3
  if (m === 0) return C_ONE
  if (m === 1) return c(-0.5, 0.5 * Math.sqrt(3))
  return c(-0.5, -0.5 * Math.sqrt(3))
}

function d27Mul(g: number, h: number): number {
  const a = Math.floor(g / 9)
  const b = Math.floor(g / 3) % 3
  const cc = g % 3
  const a2 = Math.floor(h / 9)
  const b2 = Math.floor(h / 3) % 3
  const cc2 = h % 3
  return 9 * ((a + a2) % 3) + 3 * ((b + b2) % 3) + ((cc + cc2 + 2 * b * a2) % 3)
}

function d27Mat(g: number): MatC {
  const a = Math.floor(g / 9)
  const b = Math.floor(g / 3) % 3
  const cc = g % 3
  const m = matZeros(3)
  for (let i = 0; i < 3; i++) {
    const j = (i + a) % 3
    matSet(m, i, j, omegaPow(cc + b * j))
  }
  return m
}

function gate3Delta27GroupAndQca(rust: RustArtifact): void {
  const t0 = performance.now()
  const mats = Array.from({ length: 27 }, (_, g) => d27Mat(g))
  const eye3 = matEye(3)

  let maxClosErr = 0
  let maxUnitErr = 0
  let maxDetErr = 0
  let negCenterCount = 0
  for (let g = 0; g < 27; g++) {
    maxUnitErr = Math.max(maxUnitErr, matFrob(matSub(matMul(matDag(mats[g]!), mats[g]!), eye3)))
    maxDetErr = Math.max(maxDetErr, cAbs(cSub(matDet3(mats[g]!), C_ONE)))
    if (matTrace(mats[g]!).re < -1.0) negCenterCount++
    for (let h = 0; h < 27; h++) {
      maxClosErr = Math.max(
        maxClosErr,
        matFrob(matSub(matMul(mats[g]!, mats[h]!), mats[d27Mul(g, h)]!)),
      )
    }
  }
  const xz = matMul(mats[9]!, mats[3]!)
  const zx = matMul(mats[3]!, mats[9]!)
  const xzCommNorm = matFrob(matSub(xz, zx))
  const xzOmegaErr = matFrob(matSub(xz, matScale(zx, omegaPow(1))))

  assert(maxClosErr < 1e-14, `Independent Delta(27) closure err ${maxClosErr}`)
  assert(maxUnitErr < 1e-14, `Independent Delta(27) unitarity err ${maxUnitErr}`)
  assert(maxDetErr < 1e-14, `Independent Delta(27) det err ${maxDetErr}`)
  assert(Math.abs(xzCommNorm - 3.0) < 1e-13, `Expected ||[X, Z]||_F = 3.0, got ${xzCommNorm}`)
  assert(xzOmegaErr < 1e-14, `Expected X Z = omega Z X, err ${xzOmegaErr}`)
  assert(negCenterCount === 2, `Expected 2 negative-trace center elements, got ${negCenterCount}`)
  assert(9 * 1 * 1 + 2 * 3 * 3 === 27, 'Burnside 9*1^2 + 2*3^2 = 27 check failed')

  // Cross-check Rust delta27_group and delta27_two_plaquette_qca
  const dg = rust.delta27_group
  assert(dg.order === 27 && dg.closure_pairs === 729, 'Rust Delta(27) order/closure mismatch')
  assert(assertFinite(dg.max_closure_err, 'dg.max_closure_err') < 1e-14, 'Rust Delta(27) closure err')
  assert(assertFinite(dg.max_unitarity_err, 'dg.max_unitarity_err') < 1e-14, 'Rust Delta(27) unit err')
  assert(assertFinite(dg.max_det_err, 'dg.max_det_err') < 1e-14, 'Rust Delta(27) det err')
  assert(Math.abs(assertFinite(dg.xz_commutator_frob, 'dg.xz_commutator_frob') - 3.0) < 1e-13, 'Rust [X,Z] norm')
  assert(assertFinite(dg.xz_omega_rel_err, 'dg.xz_omega_rel_err') < 1e-14, 'Rust XZ=wZX err')
  assert(assertFinite(dg.max_tri_plaq_inv_err, 'dg.max_tri_plaq_inv_err') < 1e-14, 'Rust tri plaq err')
  assert(assertFinite(dg.max_sq_plaq_inv_err, 'dg.max_sq_plaq_inv_err') < 1e-14, 'Rust sq plaq err')
  assert(Math.abs(assertFinite(dg.broken_gauge_trace_err, 'dg.broken_gauge_trace_err') - 3.0) < 1e-13, 'Rust broken gauge err')
  assert(dg.negative_center_trace_count === 2, 'Rust negative center count != 2')

  // Independent TS check of the 12-element symmetric conjugacy-closed Delta(27) generating set
  const d27Inv = (g: number): number => {
    const a = Math.floor(g / 9)
    const b = Math.floor(g / 3) % 3
    const cc = g % 3
    return 9 * ((3 - a) % 3) + 3 * ((3 - b) % 3) + ((3 - cc + 2 * a * b) % 3)
  }
  const d27Gens = new Set<number>([3, 4, 5, 6, 7, 8, 9, 10, 11, 18, 19, 20])
  assert(d27Gens.size === 12, 'Delta(27) conjugacy-closed generating set must have size 12')
  for (const s of d27Gens) {
    assert(d27Gens.has(d27Inv(s)), `Delta(27) generator ${s} missing inverse`)
    for (let h = 0; h < 27; h++) {
      const conj = d27Mul(d27Mul(h, s), d27Inv(h))
      assert(d27Gens.has(conj), `Delta(27) generating set not conjugacy closed at h=${h}, s=${s}`)
    }
  }

  const dq = rust.delta27_two_plaquette_qca
  assert(dq.hilbert_dim === 729, `Expected Delta(27) 2-plaquette dim=729, got ${dq.hilbert_dim}`)
  assert(
    dq.gens_count === 12 && dq.gens_symmetric && dq.gens_conjugacy_closed,
    'Rust Delta(27) generating set must be 12-element symmetric and conjugacy-closed',
  )
  assert(
    Math.abs(assertFinite(dq.electric_scale_factor, 'dq.electric_scale_factor') - 1 / 3) < 1e-14,
    'Delta(27) electric_scale_factor must be 1/3',
  )
  assert(
    assertFinite(dq.nyquist_half_step_phase, 'dq.nyquist_half_step_phase') < Math.PI / 2,
    `Delta(27) Strang half-step phase ${dq.nyquist_half_step_phase} must stay below Nyquist limit pi/2`,
  )
  assert(assertFinite(dq.unitarity_err, 'dq.unitarity_err') < 1e-13, 'Delta(27) QCA unitarity err')
  assert(assertFinite(dq.reversal_err, 'dq.reversal_err') < 1e-13, 'Delta(27) QCA reversal err')
  assert(
    assertFinite(dq.max_hamiltonian_gauss_comm_err, 'dq.max_hamiltonian_gauss_comm_err') < 1e-12,
    'Delta(27) full 729d [H, G_h] must vanish across all 27 group elements',
  )
  assert(
    assertFinite(dq.max_unitary_gauss_comm_err, 'dq.max_unitary_gauss_comm_err') < 1e-12,
    'Delta(27) Trotter [U, G_h] must vanish on non-singlet probe',
  )
  assert(
    assertFinite(dq.probe_nonsinglet_norm, 'dq.probe_nonsinglet_norm') > 0.5,
    'Delta(27) Gauss probe must be genuinely non-singlet',
  )
  assert(assertFinite(dq.entanglement_max, 'dq.entanglement_max') > 1e-4, 'Delta(27) QCA entanglement too small')
  assert(
    assertFinite(dq.decoupled_control_entanglement_max, 'dq.decoupled_control_entanglement_max') < 1e-13,
    'Delta(27) beta=0 decoupled control must have zero entanglement',
  )
  assert(dq.plaq1_max > 0.02, `Delta(27) unaliased plaq1_max must be positive (>0.02), got ${dq.plaq1_max}`)
  assert(dq.plaq1_min >= -1e-12, `Delta(27) unaliased plaq1_min must stay >= 0, got ${dq.plaq1_min}`)
  assert(dq.plaq1_max - dq.plaq1_min > 0.02, 'Delta(27) plaq1 must oscillate positively')
  assert(dq.plaq2_max - dq.plaq2_min > 0.02, 'Delta(27) plaq2 must oscillate positively')
  assert(
    assertFinite(dq.max_plaq_lr_asymmetry, 'dq.max_plaq_lr_asymmetry') < 1e-12,
    'Delta(27) 2-plaquette ladder must preserve exact left-right plaquette symmetry',
  )
  assert(
    Math.abs(dq.plaq1_min - dq.plaq2_min) < 1e-12 && Math.abs(dq.plaq1_max - dq.plaq2_max) < 1e-12,
    'Delta(27) plaq1 and plaq2 min/max must match identically',
  )
  assert(dq.z3_hilbert_dim === 9 && dq.z3_commutator_norm < 1e-14, 'Z_3 diagonal Abelian control failed')
  assert(dq.z3_negative_center_trace_count === 0, 'Diagonal Z_3=<Z> has 0 negative center trace elements')
  assert(
    dq.su3_center_order === 3 &&
      dq.su3_center_commutator_norm < 1e-14 &&
      dq.su3_center_negative_trace_count === 2 &&
      Math.abs(dq.su3_center_re_tr_over_3 - -0.5) < 1e-14,
    'Abelian SU(3) center <omega I_3> control failed',
  )
  assert(
    assertFinite(dq.z3_entanglement_max, 'dq.z3_entanglement_max') > 0,
    'Z_3 symmetric ladder entanglement must be positive',
  )

  recordGate(
    'G34-G3',
    'Tier A/B',
    'Delta(27) < SU(3) unaliased conjugacy-closed 729d QCA Gauss invariance, L-R symmetry & controls',
    true,
    `12-gen scale=1/3 phase=${dq.nyquist_half_step_phase.toFixed(2)}<pi/2, ||[H,G_h]||_F=${dq.max_hamiltonian_gauss_comm_err.toExponential(1)}, plaq=[${dq.plaq1_min.toFixed(4)},${dq.plaq1_max.toFixed(4)}], L-R asym=${dq.max_plaq_lr_asymmetry.toExponential(1)}, S_max=${dq.entanglement_max.toExponential(2)} vs beta=0 (${dq.decoupled_control_entanglement_max.toExponential(1)})`,
    t0,
  )
}

// =================================================================================================
// GATE G34-G4: 3D K_4 Q_8 (512d), 3D Q_3 (32d) & 4D K_5 (140d) Glueball Gaps, Unitarity & Controls
// =================================================================================================

function verifySpinNetSection(sec: SpinNetSection, expDim: number, expStrata0: number, minRows: number): void {
  assert(sec.dim_phys === expDim, `${sec.name}: expected dim_phys=${expDim}, got ${sec.dim_phys}`)
  assert(sec.strata_k4[0] === expStrata0, `${sec.name}: unexpected strata_k4[0]=${sec.strata_k4[0]}`)
  assert(assertFinite(sec.intertwiner_orthonorm_err, `${sec.name}.intertwiner_orthonorm_err`) < 1e-14, `${sec.name} intertwiner orthonorm err`)
  assert(assertFinite(sec.max_plaq_hermiticity_err, `${sec.name}.max_plaq_hermiticity_err`) < 1e-14, `${sec.name} plaq Hermiticity err`)
  assert(sec.rows.length >= minRows, `${sec.name}: expected >= ${minRows} rows, got ${sec.rows.length}`)

  for (const row of sec.rows) {
    assert(assertFinite(row.glueball_gap, `${sec.name}.gap`) > 0.5, `${sec.name} g^2=${row.g_sq} gap <= 0.5`)
    assert(
      Math.abs(row.e1 - row.e0 - row.glueball_gap) < 1e-12,
      `${sec.name} e1-e0 != glueball_gap`,
    )
    assert(assertFinite(row.mean_plaquette, `${sec.name}.mean_plaquette`) > 0.05, `${sec.name} mean_plaquette too small`)
    assert(assertFinite(row.face_symmetry_spread, `${sec.name}.face_symmetry_spread`) < 1e-12, `${sec.name} broken face symmetry`)
    assert(assertFinite(row.unitarity_err, `${sec.name}.unitarity_err`) < 1e-13, `${sec.name} unitarity_err >= 1e-13`)
    assert(assertFinite(row.reversal_err, `${sec.name}.reversal_err`) < 1e-13, `${sec.name} reversal_err >= 1e-13`)
    assert(assertFinite(row.max_entanglement, `${sec.name}.max_entanglement`) > 0.05, `${sec.name} entanglement too small`)
    assert(assertFinite(row.decoupled_entanglement, `${sec.name}.decoupled_entanglement`) < 1e-13, `${sec.name} decoupled control nonzero`)
  }
}

// Independent real symmetric Jacobi eigensolver for the 32x32 Q_3 SU(2) spin-network verification
function jacobiSymEigenvalues(matIn: readonly number[], n: number): number[] {
  const a = matIn.slice()
  const maxSweeps = 120
  for (let sweep = 0; sweep < maxSweeps; sweep++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const v = Math.abs(a[p * n + q]!)
        if (v > maxOff) maxOff = v
      }
    }
    if (maxOff < 1e-14) break
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const apq = a[p * n + q]!
        if (Math.abs(apq) < 1e-15) continue
        const app = a[p * n + p]!
        const aqq = a[q * n + q]!
        const tau = (aqq - app) / (2.0 * apq)
        const t = tau >= 0 ? 1.0 / (tau + Math.sqrt(1.0 + tau * tau)) : -1.0 / (-tau + Math.sqrt(1.0 + tau * tau))
        const cc = 1.0 / Math.sqrt(1.0 + t * t)
        const s = t * cc
        a[p * n + p] = app - t * apq
        a[q * n + q] = aqq + t * apq
        a[p * n + q] = 0
        a[q * n + p] = 0
        for (let r = 0; r < n; r++) {
          if (r === p || r === q) continue
          const arp = a[r * n + p]!
          const arq = a[r * n + q]!
          const nrp = cc * arp - s * arq
          const nrq = s * arp + cc * arq
          a[r * n + p] = nrp
          a[p * n + r] = nrp
          a[r * n + q] = nrq
          a[q * n + r] = nrq
        }
      }
    }
  }
  const evals: number[] = []
  for (let i = 0; i < n; i++) evals.push(a[i * n + i]!)
  evals.sort((x, y) => x - y)
  return evals
}

function independentQ3Su2SpinNetworkSpectrum(gSq: number): {
  readonly e0: number
  readonly e1: number
  readonly gap: number
  readonly maxHermErr: number
} {
  const edges: readonly (readonly [number, number])[] = [
    [0, 1],
    [1, 3],
    [2, 3],
    [0, 2],
    [0, 4],
    [1, 5],
    [2, 6],
    [3, 7],
    [4, 5],
    [5, 7],
    [6, 7],
    [4, 6],
  ]
  const faces: readonly (readonly (readonly [number, number, boolean])[])[] = [
    [
      [0, 3, true],
      [2, 2, true],
      [3, 1, false],
      [1, 0, false],
    ],
    [
      [1, 1, true],
      [3, 7, true],
      [7, 9, false],
      [5, 5, false],
    ],
    [
      [0, 0, true],
      [1, 5, true],
      [5, 8, false],
      [4, 4, false],
    ],
    [
      [4, 8, true],
      [5, 9, true],
      [7, 10, false],
      [6, 11, false],
    ],
    [
      [0, 4, true],
      [4, 11, true],
      [6, 6, false],
      [2, 3, false],
    ],
    [
      [2, 6, true],
      [6, 10, true],
      [7, 7, false],
      [3, 2, false],
    ],
  ]
  const incEdges: number[][] = Array.from({ length: 8 }, () => [])
  for (let ei = 0; ei < edges.length; ei++) {
    const [u, v] = edges[ei]!
    incEdges[u]!.push(ei)
    incEdges[v]!.push(ei)
  }
  const vLocalMask = (v: number, edgeMask: number): number => {
    let m = 0
    const inc = incEdges[v]!
    for (let slot = 0; slot < inc.length; slot++) {
      if (((edgeMask >> inc[slot]!) & 1) === 1) m |= 1 << slot
    }
    return m
  }
  const pop3 = (x: number): number => (x & 1) + ((x >> 1) & 1) + ((x >> 2) & 1)
  const pop12 = (x: number): number => {
    let c = 0
    for (let i = 0; i < 12; i++) if (((x >> i) & 1) === 1) c++
    return c
  }
  const basis: number[] = []
  const idxMap = new Map<number, number>()
  for (let mask = 0; mask < 4096; mask++) {
    let ok = true
    for (let v = 0; v < 8; v++) {
      const d = pop3(vLocalMask(v, mask))
      if (d !== 0 && d !== 2) {
        ok = false
        break
      }
    }
    if (ok) {
      idxMap.set(mask, basis.length)
      basis.push(mask)
    }
  }
  assert(basis.length === 32, `Independent Q_3 TS basis must have 32 states, got ${basis.length}`)

  const eps2 = (a: number, b: number): number => (a === 0 && b === 1 ? 1 : a === 1 && b === 0 ? -1 : 0)
  const evalIota = (vals: readonly number[]): number =>
    vals.length === 0 ? 1.0 : eps2(vals[0]!, vals[1]!) * Math.SQRT1_2

  const vertexFactor3 = (oldM: number, newM: number, sIn: number, sOut: number): number => {
    const oldSlots: number[] = []
    const newSlots: number[] = []
    const extSlots: number[] = []
    for (let s = 0; s < 3; s++) {
      if (((oldM >> s) & 1) === 1) oldSlots.push(s)
      if (((newM >> s) & 1) === 1) newSlots.push(s)
      if (s !== sIn && s !== sOut && ((oldM >> s) & 1) === 1) extSlots.push(s)
    }
    const inHalf = ((oldM >> sIn) & 1) === 1
    const outHalf = ((oldM >> sOut) & 1) === 1
    let total = 0
    const extCount = extSlots.length
    for (let eb = 0; eb < 1 << extCount; eb++) {
      const extVal = [0, 0, 0]
      for (let i = 0; i < extCount; i++) extVal[extSlots[i]!] = (eb >> i) & 1
      for (let wIn = 0; wIn < 2; wIn++) {
        for (let wOut = 0; wOut < 2; wOut++) {
          const ew = eps2(wIn, wOut)
          if (ew === 0) continue
          for (let aIn = 0; aIn < 2; aIn++) {
            const pIn = inHalf ? eps2(aIn, wIn) : aIn === wIn ? 1 : 0
            if (pIn === 0) continue
            for (let aOut = 0; aOut < 2; aOut++) {
              const pOut = outHalf ? eps2(aOut, wOut) : aOut === wOut ? 1 : 0
              if (pOut === 0) continue
              const oldV = oldSlots.map((s) => (s === sIn ? aIn : s === sOut ? aOut : extVal[s]!))
              const newV = newSlots.map((s) => (s === sIn ? aIn : s === sOut ? aOut : extVal[s]!))
              total += ew * pIn * pOut * evalIota(newV) * evalIota(oldV)
            }
          }
        }
      }
    }
    return total
  }

  const dim = 32
  const wSum = new Array<number>(dim * dim).fill(0)
  let maxHermErr = 0
  for (const face of faces) {
    const wFace = new Array<number>(dim * dim).fill(0)
    let flipMask = 0
    let fwdCount = 0
    for (const [, ei, isFwd] of face) {
      flipMask ^= 1 << ei
      if (isFwd) fwdCount++
    }
    const sign = fwdCount % 2 === 0 ? 1.0 : -1.0
    const edgeHaar = 0.25 // (1/sqrt(2))^4 for 4-edge square plaquette
    const loopVerts: Array<readonly [number, number, number]> = []
    for (let m = 0; m < 4; m++) {
      const prev = (m + 3) % 4
      const v = face[m]![0]
      const eIn = face[prev]![1]
      const eOut = face[m]![1]
      const sIn = incEdges[v]!.indexOf(eIn)
      const sOut = incEdges[v]!.indexOf(eOut)
      loopVerts.push([v, sIn, sOut])
    }
    for (let col = 0; col < dim; col++) {
      const oldMask = basis[col]!
      const newMask = oldMask ^ flipMask
      const row = idxMap.get(newMask)
      if (row === undefined) continue
      let amp = sign * edgeHaar
      for (const [v, sIn, sOut] of loopVerts) {
        amp *= vertexFactor3(vLocalMask(v, oldMask), vLocalMask(v, newMask), sIn, sOut)
        if (amp === 0) break
      }
      wFace[row * dim + col] = (wFace[row * dim + col] ?? 0) + amp
    }
    for (let i = 0; i < dim; i++) {
      for (let j = 0; j < dim; j++) {
        maxHermErr = Math.max(maxHermErr, Math.abs(wFace[i * dim + j]! - wFace[j * dim + i]!))
        wSum[i * dim + j] = wSum[i * dim + j]! + wFace[i * dim + j]!
      }
    }
  }

  const h = new Array<number>(dim * dim).fill(0)
  const beta = 1.0 / gSq
  for (let i = 0; i < dim; i++) {
    h[i * dim + i] = 0.5 * gSq * 0.75 * pop12(basis[i]!)
    for (let j = 0; j < dim; j++) {
      h[i * dim + j] = h[i * dim + j]! - beta * wSum[i * dim + j]!
    }
  }
  const evals = jacobiSymEigenvalues(h, dim)
  const e0 = evals[0]!
  const e1 = evals[1]!
  return { e0, e1, gap: e1 - e0, maxHermErr }
}

function gate4ThreeAndFourDimGlueballQca(rust: RustArtifact, allowSmoke: boolean): void {
  const t0 = performance.now()
  const k4 = rust.tetrahedron_k4_q8_qca
  assert(k4.vertices === 4 && k4.edges === 6 && k4.faces === 4 && k4.b1 === 3, 'K_4 topology mismatch')
  assert(k4.hilbert_dim === 512 && k4.physical_v4_sector_dim === 176, 'K_4 dim/sector mismatch')
  assert(assertFinite(k4.max_bianchi_err, 'k4.max_bianchi_err') < 1e-14, 'K_4 Bianchi err')
  assert(assertFinite(k4.broken_face_control_err, 'k4.broken_face_control_err') > 1.5, 'K_4 broken control')
  assert(assertFinite(k4.max_vertex_gauge_inv_err, 'k4.max_vertex_gauge_inv_err') < 1e-14, 'K_4 vertex gauge err')
  assert(assertFinite(k4.unitarity_err, 'k4.unitarity_err') < 1e-13, 'K_4 unitarity err')
  assert(assertFinite(k4.reversal_err, 'k4.reversal_err') < 1e-13, 'K_4 reversal err')
  assert(assertFinite(k4.max_gauss_comm_err, 'k4.max_gauss_comm_err') < 1e-13, 'K_4 Gauss comm err')
  assert(
    assertFinite(k4.trotter_face_symmetry_spread, 'k4.trotter_face_symmetry_spread') < 1e-12,
    'K_4 Trotter evolution must preserve exact S_4 tetrahedral face symmetry',
  )
  assert(assertFinite(k4.entanglement_max, 'k4.entanglement_max') > 0.05, 'K_4 entanglement too small')
  assert(
    assertFinite(k4.decoupled_control_entanglement_max, 'k4.decoupled_control_entanglement_max') < 1e-13,
    'K_4 decoupled control nonzero',
  )
  assert(k4.plaq_mean_max - k4.plaq_mean_min > 0.05, 'K_4 magnetic plaquette must oscillate')

  const minK4Rows = allowSmoke ? 2 : 4
  assert(k4.gap_sweep.length >= minK4Rows, `Expected >= ${minK4Rows} K_4 gap rows`)
  for (const row of k4.gap_sweep) {
    assert(assertFinite(row.glueball_gap, 'k4.gap') > 1.0, `K_4 gap <= 1.0 at g^2=${row.g_sq}`)
    assert(assertFinite(row.e0_residual, 'k4.e0_res') < 1e-11, `K_4 e0 Lanczos residual too high`)
    assert(assertFinite(row.e1_residual, 'k4.e1_res') < 1e-11, `K_4 e1 Lanczos residual too high`)
    assert(
      assertFinite(row.face_symmetry_spread, 'k4.face_symmetry_spread') < 1e-12,
      `K_4 ground state must preserve exact S_4 face symmetry at g^2=${row.g_sq}`,
    )
  }

  const minSpinRows = allowSmoke ? 2 : 5
  verifySpinNetSection(rust.cube_q3_spin_network_qca, 32, 32, minSpinRows)
  verifySpinNetSection(rust.five_cell_k5_spin_network_qca, 140, 38, minSpinRows)

  // Independent TS 32-dim Q_3 SU(2) spin-network Hamiltonian reconstruction & exact Jacobi check
  const q3TsG1 = independentQ3Su2SpinNetworkSpectrum(1.0)
  assert(q3TsG1.maxHermErr < 1e-14, `Independent TS Q_3 plaquette Hermiticity err ${q3TsG1.maxHermErr}`)
  const q3G1 = rust.cube_q3_spin_network_qca.rows.find((r) => Math.abs(r.g_sq - 1.0) < 1e-9)!
  const q3MatchG1 = Math.max(
    Math.abs(q3TsG1.e0 - q3G1.e0),
    Math.abs(q3TsG1.e1 - q3G1.e1),
    Math.abs(q3TsG1.gap - q3G1.glueball_gap),
  )
  assert(
    q3MatchG1 < 1e-10,
    `Independent TS Q_3(g^2=1) spectrum mismatch vs Rust: ${q3MatchG1.toExponential(2)}`,
  )

  // Verify strong-coupling asymptotic glueball gaps at g^2 = 4.0 in full mode + independent TS Q_3(g^2=4)
  let q3MatchG4 = 0
  if (!allowSmoke) {
    const k4Strong = k4.gap_sweep.find((r) => Math.abs(r.g_sq - 4.0) < 1e-9)
    const q3Strong = rust.cube_q3_spin_network_qca.rows.find((r) => Math.abs(r.g_sq - 4.0) < 1e-9)
    const k5Strong = rust.five_cell_k5_spin_network_qca.rows.find((r) => Math.abs(r.g_sq - 4.0) < 1e-9)
    assert(
      k4Strong !== undefined && Math.abs(k4Strong.glueball_gap - 36.0) < 0.2,
      '6-edge S_4-symmetric K_4 strong-coupling gap must approach 36.0',
    )
    assert(q3Strong !== undefined && Math.abs(q3Strong.glueball_gap - 6.0) < 0.2, 'Q_3 strong-coupling gap must approach 6')
    assert(k5Strong !== undefined && Math.abs(k5Strong.glueball_gap - 4.5) < 0.2, 'K_5 strong-coupling gap must approach 4.5')

    const q3TsG4 = independentQ3Su2SpinNetworkSpectrum(4.0)
    q3MatchG4 = Math.max(
      Math.abs(q3TsG4.e0 - q3Strong.e0),
      Math.abs(q3TsG4.e1 - q3Strong.e1),
      Math.abs(q3TsG4.gap - q3Strong.glueball_gap),
    )
    assert(
      q3MatchG4 < 1e-10,
      `Independent TS Q_3(g^2=4) spectrum mismatch vs Rust: ${q3MatchG4.toExponential(2)}`,
    )
    assert(
      Math.abs(q3TsG4.e0 - -0.0625) < 0.002 && Math.abs(q3TsG4.gap - 6.0) < 0.1,
      `Independent TS Q_3(g^2=4) perturbation check failed: e0=${q3TsG4.e0}, gap=${q3TsG4.gap}`,
    )
  }

  const k5G1 = rust.five_cell_k5_spin_network_qca.rows.find((r) => Math.abs(r.g_sq - 1.0) < 1e-9)!

  recordGate(
    'G34-G4',
    'Tier B',
    '3D K_4 (512d S_4-sym), independent TS 3D Q_3 (32d) & 4D K_5 (140d) glueball gaps & controls',
    true,
    `K_4 S_4-spread=${k4.trotter_face_symmetry_spread.toExponential(1)} Gauss=${k4.max_gauss_comm_err.toExponential(1)}, indep TS Q_3 diff=${Math.max(q3MatchG1, q3MatchG4).toExponential(1)}, K_5 gap(1)=${k5G1.glueball_gap.toFixed(4)}`,
    t0,
  )
}

// =================================================================================================
// GATE G34-G5: Static Lean 4.35.0 Audit, Zero-Dep Cargo, Zero-PRNG Rust & Hygiene Scan
// =================================================================================================

function stripLeanCommentsStringAware(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  let inLineComment = false
  let inString = false

  while (i < src.length) {
    const ch = src[i]!
    const next = src[i + 1]

    if (inString) {
      out += ch
      if (ch === '\\' && next !== undefined) {
        out += next
        i += 2
        continue
      }
      if (ch === '"') inString = false
      i++
      continue
    }
    if (inLineComment) {
      if (ch === '\n') {
        inLineComment = false
        out += '\n'
      }
      i++
      continue
    }
    if (blockDepth > 0) {
      if (ch === '/' && next === '-') {
        blockDepth++
        i += 2
        continue
      }
      if (ch === '-' && next === '/') {
        blockDepth--
        i += 2
        continue
      }
      if (ch === '\n') out += '\n'
      i++
      continue
    }
    if (ch === '"') {
      inString = true
      out += ch
      i++
      continue
    }
    if (ch === '/' && next === '-') {
      blockDepth = 1
      i += 2
      continue
    }
    if (ch === '-' && next === '-') {
      inLineComment = true
      i += 2
      continue
    }
    out += ch
    i++
  }
  return out
}

function assertCargoZeroExternalDeps(cargoRaw: string): void {
  const lines = cargoRaw.split(/\r?\n/)
  let activeDepSection: string | null = null
  for (const rawLine of lines) {
    const stripped = rawLine.replace(/#.*$/, '').trim()
    if (stripped.length === 0) continue
    const sectionMatch = /^\[([^\]]+)\]$/.exec(stripped)
    if (sectionMatch) {
      const name = sectionMatch[1]!.trim()
      if (
        name === 'dependencies' ||
        name === 'dev-dependencies' ||
        name === 'build-dependencies' ||
        name.startsWith('dependencies.') ||
        name.startsWith('dev-dependencies.') ||
        name.startsWith('build-dependencies.')
      ) {
        activeDepSection = name
      } else {
        activeDepSection = null
      }
      continue
    }
    if (activeDepSection !== null) {
      assert(
        false,
        `External dependency entry forbidden in Cargo.toml [${activeDepSection}]: ${stripped}`,
      )
    }
  }
}

function gate5LeanRustStaticAudit(rawArtifact: string, artifactPath: string): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH) && statSync(LEAN_MODULE_PATH).isFile(), `Missing Lean file: ${LEAN_MODULE_PATH}`)
  const leanRaw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const leanCode = stripLeanCommentsStringAware(leanRaw)

  assert(/\bset_option\s+autoImplicit\s+false\b/.test(leanCode), 'Missing set_option autoImplicit false')
  const requiredImports = [
    'import Vibe.Base.Q8',
    'import Vibe.Base.LinearAlgebra',
    'import Vibe.Base.MathlibBridges',
    'import Vibe.Algebra',
  ] as const
  for (const imp of requiredImports) {
    assert(leanCode.includes(imp), `Missing required Lean import: ${imp}`)
  }

  const scopeStack: string[] = []
  let hasRootVibe = false
  let hasSubNs = false
  const publicTheorems: string[] = []
  for (const rawLine of leanCode.split('\n')) {
    const line = rawLine.trim()
    const nsMatch = /^namespace\s+([A-Za-z0-9_.']+)/.exec(line)
    if (nsMatch) {
      const name = nsMatch[1]!
      if (name === 'Vibe' && scopeStack.length === 0) hasRootVibe = true
      if (name === 'DynamicalGauge3D4DSU3' && scopeStack.length === 1) hasSubNs = true
      scopeStack.push(name)
      continue
    }
    const endMatch = /^end\s+([A-Za-z0-9_.']+)/.exec(line)
    if (endMatch) {
      const name = endMatch[1]!
      const top = scopeStack.pop()
      assert(top === name, `Mismatched end ${name} (expected ${String(top)})`)
      continue
    }
    const thmMatch = /^(?:(private|public|protected)\s+)?theorem\s+([^\s:(]+)/.exec(line)
    if (thmMatch && thmMatch[1] !== 'private') {
      const thmName = thmMatch[2]!
      assert(/^[A-Za-z0-9_]+$/.test(thmName), `Non-ASCII theorem name forbidden: ${thmName}`)
      publicTheorems.push(thmName)
    }
  }
  assert(scopeStack.length === 0, `Unclosed namespaces: ${scopeStack.join(', ')}`)
  assert(hasRootVibe && hasSubNs, 'Missing namespace Vibe.DynamicalGauge3D4DSU3')

  const requiredTheorems = [
    'thm_g34_3d_cube_nonabelian_bianchi_and_gauss',
    'thm_g34_4d_five_cell_spin_network_dimension',
    'thm_g34_su3_gell_mann_algebra_and_casimir',
    'thm_g34_su3_rishon_link_and_baryon_singlet',
    'thm_g34_delta27_su3_eisenstein_plaquette_qca',
    'thm_g34_tier_c_continuum_su3_boundary',
  ] as const
  assert(
    publicTheorems.length === requiredTheorems.length,
    `Expected exactly ${requiredTheorems.length} headline theorems, found ${publicTheorems.length}: ${publicTheorems.join(', ')}`,
  )
  for (const thm of requiredTheorems) {
    assert(publicTheorems.includes(thm), `Missing required headline theorem: ${thm}`)
  }

  const forbiddenLean: readonly (readonly [string, RegExp])[] = [
    ['sorry', new RegExp('\\b' + 'sor' + 'ry\\b')],
    ['admit', new RegExp('\\b' + 'ad' + 'mit\\b')],
    ['axiom', new RegExp('^\\s*(?:private\\s+|protected\\s+)?' + 'axi' + 'om\\b', 'm')],
    ['native_decide', new RegExp('\\b' + 'native_' + 'decide\\b')],
    ['unsafe', new RegExp('\\b' + 'un' + 'safe\\b')],
    ['implemented_by', new RegExp('\\b' + 'implemented_' + 'by\\b')],
    ['open-classical', new RegExp('\\bopen\\s+' + 'Classical\\b')],
    ['bare-import-mathlib', /(?:^|\n)[ \t]*(?:public[ \t]+)?import[ \t]+Mathlib[ \t]*(?=\n|$)/],
  ]
  for (const [label, re] of forbiddenLean) {
    assert(!re.test(leanCode), `Forbidden Lean construct '${label}' in DynamicalGauge3D4DSU3.lean`)
  }

  assert(existsSync(CARGO_TOML_PATH), `Missing Cargo.toml: ${CARGO_TOML_PATH}`)
  assert(existsSync(RUST_SOURCE_PATH), `Missing Rust source: ${RUST_SOURCE_PATH}`)
  const cargoRaw = readFileSync(CARGO_TOML_PATH, 'utf8')
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')
  assertCargoZeroExternalDeps(cargoRaw)

  const forbiddenRustPrng: readonly (readonly [string, RegExp])[] = [
    ['splitmix', new RegExp('Split' + 'Mix', 'i')],
    ['xorshift', new RegExp('Xor' + 'Shift', 'i')],
    ['rand-crate', new RegExp('\\b' + 'ra' + 'nd::')],
    ['thread-rng', new RegExp('thread_' + 'rng')],
    ['next-u64', new RegExp('next_' + 'u64')],
    ['std-rng', new RegExp('\\bStd' + 'Rng\\b')],
    ['small-rng', new RegExp('\\bSmall' + 'Rng\\b')],
  ]
  for (const [label, re] of forbiddenRustPrng) {
    assert(!re.test(rustRaw), `Forbidden PRNG token (${label}) found in Rust engine`)
  }

  const hygienePatterns: readonly (readonly [string, RegExp])[] = [
    ['private-host-tag', new RegExp('\\b' + 'M' + '3' + '\\b')],
    ['private-host-mb', new RegExp('Mac' + 'Book', 'i')],
    ['private-host-mini', new RegExp('mac-' + 'mini', 'i')],
    ['private-mdns', new RegExp('\\.' + 'local\\b')],
    ['private-abs-home', new RegExp('/' + 'Users' + '/')],
    ['private-monorepo-note', new RegExp('note/' + 'project')],
    ['private-cloud-host', new RegExp('\\b' + 'drop' + 'let\\b', 'i')],
    ['private-dev-host', new RegExp('\\b' + 'lap' + 'top\\b', 'i')],
    ['private-worktree', new RegExp('\\.work' + 'tree/')],
    ['private-parent-ws', new RegExp('base/' + 'crew/')],
    ['forbidden-cwd', new RegExp('process\\.' + 'cwd')],
    ['forbidden-prng', new RegExp('Math\\.' + 'random')],
    ['timeless-vr-tag', new RegExp('\\bV' + 'R-\\d+', 'i')],
    ['timeless-fr-tag', new RegExp('front' + 'ier\\d+', 'i')],
    ['timeless-phase-tag', new RegExp('phase\\s*' + '1[12]\\b', 'i')],
    ['timeless-workpkg-tag', new RegExp('\\bW' + 'P-\\d+', 'i')],
    ['allcaps-brand', new RegExp('\\bVI' + 'BE\\b')],
    ['em-dash', new RegExp(String.fromCharCode(0x2014))],
  ]
  const scannedFiles: readonly (readonly [string, string])[] = [
    ['DynamicalGauge3D4DSU3.lean', leanRaw],
    ['gauge-3d4d-su3-qca-rust/Cargo.toml', cargoRaw],
    ['gauge-3d4d-su3-qca-rust/src/main.rs', rustRaw],
    ['test/verify/gauge-3d4d-su3-qca.ts', verifierRaw],
    [artifactPath, rawArtifact],
  ]
  for (const [fileLabel, content] of scannedFiles) {
    for (const [tokenLabel, re] of hygienePatterns) {
      assert(!re.test(content), `Hygiene violation (${tokenLabel}) detected in ${fileLabel}`)
    }
  }

  recordGate(
    'G34-G5',
    'Tier A',
    'Lean 4.35.0 static audit (6 thm_g34_* theorems), zero-dep Cargo, zero-PRNG Rust & hygiene',
    true,
    '6/6 ASCII headline theorems, 4/4 shared Vibe imports, 0 forbidden Lean tokens, 0 Cargo deps, 0 PRNG, 0 hygiene leaks across 5 files',
    t0,
  )
}

// =================================================================================================
// GATE G34-G6: Epistemic Tier A/B/C Boundary, Runtime (< 5000 ms) & RSS (< 256 MB) Budget
// =================================================================================================

function gate6TierCBoundaryAndBudgets(rust: RustArtifact): void {
  const t0 = performance.now()
  const tc = rust.tier_c_su3_boundary

  assert(tc.delta27_order === 27 && tc.delta27_max_irrep_dim === 3, 'Delta(27) Burnside metadata mismatch')
  const d27SumSq = tc.delta27_irrep_dims.reduce((acc, d) => acc + d * d, 0)
  assert(d27SumSq === 27, `Delta(27) sum of squares ${d27SumSq} != 27`)
  assert(Math.max(...tc.delta27_irrep_dims) === 3, 'Delta(27) max irrep dim must be 3')

  const q8SumSq = tc.q8_irrep_dims.reduce((acc, d) => acc + d * d, 0)
  assert(tc.q8_order === 8 && q8SumSq === 8, `Q_8 sum of squares ${q8SumSq} != 8`)

  assert(tc.su3_peter_weyl_tower.length === 8, 'Expected 8 SU(3) Peter-Weyl tower rows')
  for (const row of tc.su3_peter_weyl_tower) {
    const expDim = ((row.p + 1) * (row.q + 1) * (row.p + row.q + 2)) / 2
    const expCas = (row.p * row.p + row.q * row.q + row.p * row.q + 3 * row.p + 3 * row.q) / 3
    assert(row.dim === expDim && row.block_dim === expDim * expDim, `SU(3) Weyl dim mismatch at (${row.p},${row.q})`)
    assert(Math.abs(row.casimir - expCas) < 1e-13, `SU(3) Casimir mismatch at (${row.p},${row.q})`)
  }
  const topRow = tc.su3_peter_weyl_tower[tc.su3_peter_weyl_tower.length - 1]!
  assert(topRow.dim > tc.delta27_max_irrep_dim && topRow.casimir > 13.0, 'SU(3) tower must strictly exceed Delta(27) ceiling')

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  const rssMb = rssBytes / (1024 * 1024)
  assert(wallMs < MAX_WALL_MS, `verifier wall time ${wallMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `verifier RSS ${rssMb.toFixed(1)} MB exceeded 256 MB`)

  recordGate(
    'G34-G6',
    'Tier A/C',
    'Epistemic Tier A/B/C continuum L^2(SU(3)) boundary, wall (<5000 ms) & RSS (<256 MB) budgets',
    true,
    `Delta(27) 9*1^2+2*3^2=27 (max d=3) < SU(3) tower (d=6,8,10,15,21, C_2 up to ${topRow.casimir.toFixed(2)}), wall=${wallMs.toFixed(0)} ms, RSS=${rssMb.toFixed(1)} MB`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson, modeLabel } = loadRustArtifact(cliOpts)

gate1CubeBianchiAndK5SpinNetwork(rustArtifact)
gate2Su3GellMannAndBaryon(rustArtifact)
gate3Delta27GroupAndQca(rustArtifact)
gate4ThreeAndFourDimGlueballQca(rustArtifact, cliOpts.allowSmoke)
gate5LeanRustStaticAudit(rawRustJson, cliOpts.rustJsonPath)
gate6TierCBoundaryAndBudgets(rustArtifact)

const totalMs = performance.now() - START_MS
const mem = process.memoryUsage()
const peakRssMb = Math.max(mem.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const passedCount = GATES.filter((g) => g.passed).length
console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (gauge-3d4d-su3-qca / mode=${modeLabel}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number((mem.heapUsed / (1024 * 1024)).toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
}
console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
