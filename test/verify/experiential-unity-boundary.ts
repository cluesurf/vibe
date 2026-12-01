// =================================================================================================
// EXPERIENTIAL UNITY & QUANTUM BOUNDARY VERIFICATION SUITE
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero working-directory dependence (resolves paths via import.meta.url),
// fast (< 5 s, < 128 MB RSS), fail-closed (hard assert() on every gate).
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
// TIER A (Exact Mathematical Identities, Independent Algebraic Cross-Checks & Lean 4 Theorems):
//   - EUB-G1: Exact Quantum Laminarity from Strong Subadditivity (SSA):
//             E_ext(A) + E_ext(B) - (I(X:Y) + I(Y:Z)) = 2 I(X:Z|Y) + I(XY:W|Z) + I(YZ:W|X) >= 0,
//             implying zero proper overlaps among autonomous subsystems (B_int > E_ext), audited
//             independently in TypeScript via exact complex Hermitian Jacobi eigensolver and
//             exhaustively cross-checked against Rust benchmark_1_laminarity.
//   - EUB-G2: Petz Quantum Markov Blanket & Fawzi-Renner / JRSWW universal rotated recovery bound
//             F_root(rho_IBE, (id_I x R_rot)(rho_IB)) >= exp(-I_nats / 2) = 2^{-I_bits / 2} and
//             data processing I(I:E|B) <= E_ext(I), independently computed on complex 3-qubit
//             Markov, non-Markov I-E Bell, and non-commuting states and cross-checked against
//             benchmark_2_petz_qmb.
//   - EUB-G3: Branch-resolved unity & Quantum Darwinism necessity: exact block-diagonal entropy
//             additivity S(rho_A) = H(p) + p S(rho_A^0) + (1-p) S(rho_A^1) and unconditioned
//             washout at p = 0.5 vs positive weighted branch margin.
//   - EUB-G4: Capacity-normalized graded unity U_unity = clamp((B_int - E_ext) / norm, 0, 1),
//             monotonic anesthesia decay, and exact three-regime split-brain phase diagram
//             (unified / nested / split) with positive fission margin gain (bits) and unity gain.
//   - EUB-G5: Exact {3,4,3,4} Steinberg cusp shells D = 0..6 (1, 18, 330, 6034, 110298, 2016114,
//             36851978), boundary fraction > 17/18 (D >= 1), uniform ratio bound < 1/13 (D >= 2),
//             3D {4,3,4} horosphere O(1) surface-to-cut ratio = 6, and [[24,1,8]]_3 QEC zero
//             leakage for weight <= 7 vs weight-8 logical witness.
//   - EUB-G6: Exact unitary Frobenius commutator escape identity
//             Tr([U,P]^H [U,P]) = 2 Tr(P U (I-P) U^H), T-beat subadditive drift bound (T = 1..10),
//             M_meet DFS / M_pair s = 0 code-space identity vs 18/23 M_pair global stabilizer
//             breaking (plus D/S under full bare U) & dispersion.
//   - EUB-G7: Static Lean 4 hygiene audit (8 headline theorems, zero forbidden constructs),
//             zero-dependency & zero-PRNG Rust audit, timeless/open-source leak scan, and budgets.
//
// TIER B (Pure-Rust Deterministic Numerical Benchmarks):
//   - Full parameter sweeps in code/compute/physics/experiential-unity-boundary-rust/.
//
// TIER C (Honest Irreducible Boundaries):
//   - Phenomenal polarity (Axiom E / Hard Problem independence), autonomous dynamical QEC under
//     bare homogeneous U without engineered active correction, and biological neural validation.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/experiential-unity-boundary-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/ExperientialUnityBoundary.lean')
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/experiential-unity-boundary-rust/src/main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/experiential-unity-boundary-rust/Cargo.toml',
)
const NOTE_DOC_PATH = resolve(REPO_ROOT, 'note/experiential-unity-boundary.md')

const START_MS = performance.now()
const MAX_WALL_MS = 5000
const MAX_RSS_BYTES = 128 * 1024 * 1024
const METRICS_PREFIX = '__VIBE_METRICS__='

type CliOptions = {
  readonly rustJsonPath: string
  readonly allowSmoke: boolean
}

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
  assert(
    typeof x === 'number' && Number.isFinite(x),
    `${label} must be a finite number, got ${String(x)}`,
  )
  return x
}

function assertBool(x: unknown, label: string): boolean {
  assert(typeof x === 'boolean', `${label} must be boolean, got ${String(x)}`)
  return x
}

function assertNear(actual: number, expected: number, tol: number, label: string): void {
  const err = Math.abs(actual - expected)
  assert(err <= tol, `${label}: expected ${expected} +/- ${tol}, got ${actual} (err=${err})`)
}

type GateRecord = {
  readonly id: string
  readonly tier: 'Tier A/B' | 'Tier A/C'
  readonly name: string
  readonly passed: boolean
  readonly summary: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function recordGate(
  id: string,
  tier: GateRecord['tier'],
  name: string,
  passed: boolean,
  summary: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, name, passed, summary, ms })
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${id} (${tier}, ${ms.toFixed(1)} ms): ${name}`)
  console.log(`       ${summary}`)
  assert(passed, `${id} failed: ${summary}`)
}

// =================================================================================================
// INDEPENDENT COMPLEX LINEAR ALGEBRA, HERMITIAN JACOBI EIGENSOLVER & QUANTUM INFORMATION ENGINE
// =================================================================================================

type C2 = readonly [number, number]

function cAdd(a: C2, b: C2): C2 {
  return [a[0] + b[0], a[1] + b[1]]
}

function cSub(a: C2, b: C2): C2 {
  return [a[0] - b[0], a[1] - b[1]]
}

function cMul(a: C2, b: C2): C2 {
  return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]
}

function cConj(a: C2): C2 {
  return [a[0], -a[1]]
}

function cScale(a: C2, s: number): C2 {
  return [a[0] * s, a[1] * s]
}

function cAbs2(a: C2): number {
  return a[0] * a[0] + a[1] * a[1]
}

function cMatZero(n: number): C2[] {
  const out: C2[] = new Array(n * n)
  for (let i = 0; i < n * n; i++) out[i] = [0, 0]
  return out
}

function cMatIdentity(n: number): C2[] {
  const out = cMatZero(n)
  for (let i = 0; i < n; i++) out[i * n + i] = [1, 0]
  return out
}

function cMatMul(n: number, a: readonly C2[], b: readonly C2[]): C2[] {
  const out: C2[] = new Array(n * n)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      let re = 0
      let im = 0
      for (let k = 0; k < n; k++) {
        const av = a[i * n + k]!
        const bv = b[k * n + j]!
        re += av[0] * bv[0] - av[1] * bv[1]
        im += av[0] * bv[1] + av[1] * bv[0]
      }
      out[i * n + j] = [re, im]
    }
  }
  return out
}

function cMatSub(n: number, a: readonly C2[], b: readonly C2[]): C2[] {
  const out: C2[] = new Array(n * n)
  for (let i = 0; i < n * n; i++) {
    out[i] = cSub(a[i]!, b[i]!)
  }
  return out
}

function cMatDag(n: number, a: readonly C2[]): C2[] {
  const out: C2[] = new Array(n * n)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      out[i * n + j] = cConj(a[j * n + i]!)
    }
  }
  return out
}

function cMatTrace(n: number, a: readonly C2[]): C2 {
  let re = 0
  let im = 0
  for (let i = 0; i < n; i++) {
    const d = a[i * n + i]!
    re += d[0]
    im += d[1]
  }
  return [re, im]
}

function cMatFrobSq(n: number, a: readonly C2[]): number {
  let s = 0
  for (let i = 0; i < n * n; i++) {
    s += cAbs2(a[i]!)
  }
  return s
}

function cMatSymHerm(n: number, a: readonly C2[]): C2[] {
  const out: C2[] = new Array(n * n)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const x = a[i * n + j]!
      const y = cConj(a[j * n + i]!)
      out[i * n + j] = [0.5 * (x[0] + y[0]), 0.5 * (x[1] + y[1])]
    }
  }
  return out
}

function outerProductPure(psi: readonly C2[]): C2[] {
  const n = psi.length
  const out: C2[] = new Array(n * n)
  for (let i = 0; i < n; i++) {
    const vi = psi[i]!
    for (let j = 0; j < n; j++) {
      out[i * n + j] = cMul(vi, cConj(psi[j]!))
    }
  }
  return out
}

type HermEigenResult = {
  readonly values: readonly number[]
  readonly vectors: readonly C2[]
}

/**
 * Exact complex Hermitian Jacobi eigensolver: H = V * diag(values) * V^H.
 * Uses unitary Givens rotations U = diag(1, e^{-i phi}) * R(c, s) on each pivot (p, q).
 */
function hermitianEigen(n: number, mat: readonly C2[]): HermEigenResult {
  const a: C2[] = mat.slice()
  const v: C2[] = cMatIdentity(n)

  for (let i = 0; i < n; i++) {
    assert(
      Math.abs(a[i * n + i]![1]) < 1e-11,
      `hermitianEigen: non-real diagonal at (${i},${i}): im=${a[i * n + i]![1]}`,
    )
    a[i * n + i] = [a[i * n + i]![0], 0]
  }

  for (let sweep = 0; sweep < 100; sweep++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const z = a[p * n + q]!
        const r = Math.hypot(z[0], z[1])
        if (r > maxOff) maxOff = r
        if (r < 1e-15) continue

        // e^{-i phi} = conj(z) / r so that diag(1, e^{i phi}) * [[a, z], [z*, b]] * diag(1, e^{-i phi}) = [[a, r], [r, b]]
        const eMinusPhi: C2 = [z[0] / r, -z[1] / r]
        const app = a[p * n + p]![0]
        const aqq = a[q * n + q]![0]
        const tau = (aqq - app) / (2 * r)
        const t =
          tau >= 0
            ? 1 / (tau + Math.sqrt(1 + tau * tau))
            : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c

        a[p * n + p] = [app - t * r, 0]
        a[q * n + q] = [aqq + t * r, 0]
        a[p * n + q] = [0, 0]
        a[q * n + p] = [0, 0]

        for (let k = 0; k < n; k++) {
          if (k === p || k === q) continue
          const akp = a[k * n + p]!
          const akqRot = cMul(eMinusPhi, a[k * n + q]!)
          const nkp: C2 = [c * akp[0] - s * akqRot[0], c * akp[1] - s * akqRot[1]]
          const nkq: C2 = [s * akp[0] + c * akqRot[0], s * akp[1] + c * akqRot[1]]
          a[k * n + p] = nkp
          a[p * n + k] = cConj(nkp)
          a[k * n + q] = nkq
          a[q * n + k] = cConj(nkq)
        }

        for (let k = 0; k < n; k++) {
          const vkp = v[k * n + p]!
          const vkqRot = cMul(eMinusPhi, v[k * n + q]!)
          v[k * n + p] = [c * vkp[0] - s * vkqRot[0], c * vkp[1] - s * vkqRot[1]]
          v[k * n + q] = [s * vkp[0] + c * vkqRot[0], s * vkp[1] + c * vkqRot[1]]
        }
      }
    }
    if (maxOff < 1e-14) break
  }

  const values: number[] = new Array(n)
  for (let i = 0; i < n; i++) values[i] = a[i * n + i]![0]
  return { values, vectors: v }
}

function hermitianApplyComplexFromEigs(
  n: number,
  eig: HermEigenResult,
  fn: (lam: number) => C2,
): C2[] {
  const { values, vectors } = eig
  const out = cMatZero(n)
  for (let k = 0; k < n; k++) {
    const fk = fn(values[k]!)
    if (fk[0] === 0 && fk[1] === 0) continue
    for (let i = 0; i < n; i++) {
      const vik = cMul(vectors[i * n + k]!, fk)
      for (let j = 0; j < n; j++) {
        const vjkConj = cConj(vectors[j * n + k]!)
        const prod = cMul(vik, vjkConj)
        const cur = out[i * n + j]!
        out[i * n + j] = [cur[0] + prod[0], cur[1] + prod[1]]
      }
    }
  }
  return out
}

function hermitianApplyFunc(
  n: number,
  mat: readonly C2[],
  fn: (lam: number) => number,
): C2[] {
  const eig = hermitianEigen(n, mat)
  return hermitianApplyComplexFromEigs(n, eig, (lam) => [fn(lam), 0])
}

function vnEntropyBitsFromEigs(eigs: readonly number[]): number {
  let s = 0
  for (const lam of eigs) {
    assert(lam >= -1e-11, `density matrix has negative eigenvalue: ${lam}`)
    if (lam > 1e-15) {
      s -= lam * Math.log2(lam)
    }
  }
  return Math.max(0, s)
}

function vnEntropyBits(n: number, rho: readonly C2[]): number {
  if (n === 1) return 0
  const { values } = hermitianEigen(n, rho)
  return vnEntropyBitsFromEigs(values)
}

function partialTraceQubits(nQubits: number, rho: readonly C2[], keepMask: number): C2[] {
  const kept: number[] = []
  const traced: number[] = []
  for (let q = 0; q < nQubits; q++) {
    if (((keepMask >> q) & 1) === 1) kept.push(q)
    else traced.push(q)
  }
  const dFull = 1 << nQubits
  const dKeep = 1 << kept.length
  const dTrace = 1 << traced.length
  const out = cMatZero(dKeep)

  const traceOffsets: number[] = new Array(dTrace)
  for (let t = 0; t < dTrace; t++) {
    let off = 0
    for (let j = 0; j < traced.length; j++) {
      if (((t >> j) & 1) === 1) off |= 1 << traced[j]!
    }
    traceOffsets[t] = off
  }
  const keepOffsets: number[] = new Array(dKeep)
  for (let k = 0; k < dKeep; k++) {
    let off = 0
    for (let j = 0; j < kept.length; j++) {
      if (((k >> j) & 1) === 1) off |= 1 << kept[j]!
    }
    keepOffsets[k] = off
  }

  for (let a = 0; a < dKeep; a++) {
    const ka = keepOffsets[a]!
    for (let b = 0; b < dKeep; b++) {
      const kb = keepOffsets[b]!
      let re = 0
      let im = 0
      for (let t = 0; t < dTrace; t++) {
        const off = traceOffsets[t]!
        const z = rho[(ka | off) * dFull + (kb | off)]!
        re += z[0]
        im += z[1]
      }
      out[a * dKeep + b] = [re, im]
    }
  }
  return out
}

/**
 * Exact Uhlmann root fidelity F_root(rho, sigma) = Tr sqrt(sqrt(rho) sigma sqrt(rho)).
 * Asserts raw <= 1 + 1e-12 before clamping floating-point roundoff to [0, 1].
 */
function uhlmannFidelityRoot(n: number, rho: readonly C2[], sigma: readonly C2[]): number {
  const sqrtRho = hermitianApplyFunc(n, rho, (lam) => (lam > 1e-15 ? Math.sqrt(lam) : 0))
  const mid = cMatSymHerm(n, cMatMul(n, cMatMul(n, sqrtRho, sigma), sqrtRho))
  const { values } = hermitianEigen(n, mid)
  let trSqrt = 0
  for (const lam of values) {
    assert(lam >= -1e-10, `fidelity sandwich eigenvalue negative: ${lam}`)
    if (lam > 1e-15) trSqrt += Math.sqrt(lam)
  }
  assert(trSqrt <= 1 + 1e-12, `root fidelity exceeded 1 + 1e-12: ${trSqrt}`)
  return Math.max(0, Math.min(1, trSqrt))
}

function binaryEntropyBits(p: number): number {
  if (p <= 0 || p >= 1) return 0
  return -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p))
}

function popcount(mask: number): number {
  let x = mask
  let c = 0
  while (x > 0) {
    c += x & 1
    x >>= 1
  }
  return c
}

/**
 * Capacity-normalized graded unity U_unity(A) = clamp((B_int(A) - E_ext(A)) / norm, 0, 1),
 * matching Lean gradedUnity and Rust Benchmark 4 (norm = 2.0 bits per single-qubit cut).
 */
function gradedUnity(bInt: number, eExt: number, norm = 2.0): number {
  assert(norm > 0, `gradedUnity norm must be > 0, got ${norm}`)
  return Math.max(0, Math.min(1, (bInt - eExt) / norm))
}

// =================================================================================================
// STRICT ARTIFACT SCHEMA & FAIL-CLOSED LOADER
// =================================================================================================

type LaminarityCase = {
  readonly name?: string
  readonly is_laminar: boolean
  readonly autonomous_subsets?: readonly (readonly number[])[]
  readonly proper_overlaps?: number
  readonly max_ssa_residual?: number
  readonly max_ssa_identity_residual?: number
  readonly negative_control_b_int_only_overlaps?: number
}

type Benchmark1Laminarity = {
  readonly cases: readonly LaminarityCase[]
  readonly total_proper_overlaps: number
  readonly global_max_ssa_residual: number
}

type PetzSweepPoint = {
  readonly eps: number
  readonly qcmi_bits: number
  readonly e_ext_bits: number
  readonly petz_fidelity: number
  readonly rotated_petz_fidelity: number
  readonly fawzi_renner_rhs: number
  readonly fawzi_renner_margin: number
  readonly bare_petz_margin?: number
  readonly rotated_trace_err: number
  readonly data_processing_ok: boolean
}

type NonMarkovControl = {
  readonly qcmi_bits: number
  readonly petz_fidelity: number
  readonly rotated_petz_fidelity: number
  readonly fawzi_renner_rhs: number
  readonly rotated_trace_err?: number
  readonly bound_holds?: boolean
  readonly recovery_fails_as_expected: boolean
}

type NonCommutingControl = {
  readonly qcmi_bits: number
  readonly petz_fidelity: number
  readonly rotated_petz_fidelity: number
  readonly fawzi_renner_rhs: number
  readonly map_diff_frob: number
  readonly rotated_trace_err: number
  readonly bound_holds: boolean
}

type Benchmark2PetzQmb = {
  readonly sweep: readonly PetzSweepPoint[]
  readonly non_markov_control: NonMarkovControl
  readonly non_commuting_control: NonCommutingControl
}

type BranchSweepPoint = {
  readonly p: number
  readonly shannon_h_bits: number
  readonly entropy_additivity_err: number
  readonly unconditioned_margin: number
  readonly weighted_branch_margin: number
  readonly washout_occurred: boolean
}

type Benchmark3BranchDarwinism = {
  readonly branch_0_margin: number
  readonly branch_1_margin: number
  readonly sweep: readonly BranchSweepPoint[]
}

type AnesthesiaPoint = {
  readonly p_noise: number
  readonly b_int: number
  readonly e_ext: number
  readonly u_unity: number
}

type SplitBrainPoint = {
  readonly g_c: number
  readonly m_macro: number
  readonly m_micro_left: number
  readonly m_micro_right: number
  readonly u_macro: number
  readonly u_micro_left: number
  readonly regime: string
}

type Benchmark4GradedSplitBrain = {
  readonly anesthesia_sweep: readonly AnesthesiaPoint[]
  readonly anesthesia_monotone_nonincreasing: boolean
  readonly split_brain_sweep: readonly SplitBrainPoint[]
  readonly regimes_observed: readonly string[]
  readonly fission_micro_gain: number
  readonly fission_unity_gain: number
}

type CuspShellRow = {
  readonly d?: number
  readonly depth?: number
  readonly n_d?: number
  readonly shell_size?: number
  readonly shell_count?: number
  readonly count?: number
  readonly ball_size?: number
  readonly boundary_fraction: number
  readonly uniform_ratio_bound: number
}

type HorosphereCubeRow = {
  readonly side?: number
  readonly l?: number
  readonly L?: number
  readonly side_length?: number
  readonly volume?: number
  readonly surface?: number
  readonly bisection_cut?: number
  readonly surface_to_cut_ratio: number
  readonly surface_to_volume: number
}

type Code2418ErasureChecks = {
  readonly checked_wt7_samples: number
  readonly wt7_zero_leakage_count: number
  readonly wt8_nonzero_leakage_witness_found: boolean
}

type Benchmark5HyperbolicQec = {
  readonly cusp_shells: readonly CuspShellRow[]
  readonly horosphere_cubes: readonly HorosphereCubeRow[]
  readonly code_24_1_8_erasure_checks: Code2418ErasureChecks
}

type DriftSweepPoint = {
  readonly t: number
  readonly actual_frob_norm: number
  readonly linear_bound: number
  readonly bound_holds: boolean
}

type DispersionPoint = {
  readonly t: number
  readonly cohesion: number
}

type Benchmark6BareUPersistence = {
  readonly commutant_identity_max_err: number
  readonly t_beat_drift_sweep: readonly DriftSweepPoint[]
  readonly m_meet_dfs_escape_rate: number
  readonly m_pair_code_escape_rate: number
  readonly m_pair_syndrome_broken_of_23: number
  readonly bare_u_passive_dispersion_cohesion: readonly DispersionPoint[]
  readonly passive_dispersion_decays: boolean
}

type RustArtifact = {
  readonly mode: string
  readonly threads?: number
  readonly elapsed_sec?: number
  readonly elapsed_ms?: number
  readonly zero_prng?: boolean
  readonly benchmark_1_laminarity: Benchmark1Laminarity
  readonly benchmark_2_petz_qmb: Benchmark2PetzQmb
  readonly benchmark_3_branch_darwinism: Benchmark3BranchDarwinism
  readonly benchmark_4_graded_split_brain: Benchmark4GradedSplitBrain
  readonly benchmark_6_bare_u_persistence: Benchmark6BareUPersistence
  readonly [key: string]: unknown
}

type LoadedArtifact = {
  readonly data: RustArtifact
  readonly raw: string
}

function loadRustArtifactFailClosed(opts: CliOptions): LoadedArtifact {
  assert(
    existsSync(opts.rustJsonPath),
    `Missing Rust artifact at ${opts.rustJsonPath}. Run experiential-unity-boundary-rust (--mode full) or pass --json <path> --allow-smoke.`,
  )
  const st = statSync(opts.rustJsonPath)
  assert(
    st.isFile(),
    `Rust artifact path is not a regular file (got ${st.isDirectory() ? 'directory' : 'non-file'}): ${opts.rustJsonPath}`,
  )
  const raw = readFileSync(opts.rustJsonPath, 'utf8')
  assert(raw.trim().length > 0, `Rust artifact is empty: ${opts.rustJsonPath}`)

  const negZeroRe = new RegExp('(^|[^0-9])' + '-' + '0\\.0+(?:[eE][+-]?\\d+)?([^0-9]|$)')
  assert(!negZeroRe.test(raw), 'Rust JSON contains forbidden negative-zero token')
  assert(!/\bNaN\b|\bInfinity\b/.test(raw), 'Rust JSON contains forbidden NaN or Infinity token')

  const parsed: unknown = JSON.parse(raw)
  assert(parsed !== null && typeof parsed === 'object', 'Rust JSON root must be an object')
  const data = parsed as RustArtifact

  assert(
    data.mode === 'full' || data.mode === 'smoke',
    `Rust artifact mode must be 'full' or 'smoke', got '${String(data.mode)}'`,
  )
  if (data.mode === 'smoke') {
    assert(opts.allowSmoke, 'Refusing smoke-mode artifact without explicit --allow-smoke flag')
  }
  if (data.threads !== undefined) {
    assert(assertFinite(data.threads, 'threads') >= 1, 'threads must be >= 1')
  }
  if (data.elapsed_sec !== undefined) {
    assert(assertFinite(data.elapsed_sec, 'elapsed_sec') >= 0, 'elapsed_sec must be >= 0')
  }
  if (data.elapsed_ms !== undefined) {
    assert(assertFinite(data.elapsed_ms, 'elapsed_ms') >= 0, 'elapsed_ms must be >= 0')
  }
  if (data.zero_prng !== undefined) {
    assert(assertBool(data.zero_prng, 'zero_prng') === true, 'zero_prng must be true')
  }
  return { data, raw }
}

// =================================================================================================
// EUB-G1: QUANTUM LAMINARITY & EXACT SSA IDENTITY (INDEPENDENT TS CROSS-CHECK + RUST AUDIT)
// =================================================================================================

function analyze4QubitLaminarityTs(
  label: string,
  rho: readonly C2[],
): {
  readonly maxSsaResidual: number
  readonly autonomousOverlaps: number
  readonly bIntOnlyOverlaps: number
  readonly autonomousMasks: readonly number[]
} {
  const nQubits = 4
  const fullMask = 0b1111
  const tr = cMatTrace(16, rho)
  assertNear(tr[0], 1.0, 1e-12, `${label}: Tr(rho) real`)
  assertNear(tr[1], 0.0, 1e-12, `${label}: Tr(rho) imag`)

  // Self-verify Hermitian Jacobi eigensolver reconstruction on a reduced 8x8 complex Hermitian block
  const rho012 = partialTraceQubits(nQubits, rho, 0b0111)
  const eigCheck = hermitianEigen(8, rho012)
  const vDagV = cMatMul(8, cMatDag(8, eigCheck.vectors), eigCheck.vectors)
  const unitErr = Math.sqrt(cMatFrobSq(8, cMatSub(8, vDagV, cMatIdentity(8))))
  assert(unitErr < 1e-11, `${label}: eigensolver V^H V != I (err=${unitErr})`)
  const recon = hermitianApplyFunc(8, rho012, (lam) => lam)
  const reconErr = Math.sqrt(cMatFrobSq(8, cMatSub(8, recon, rho012)))
  assert(reconErr < 1e-11, `${label}: eigensolver reconstruction error=${reconErr}`)

  const ent: number[] = new Array(16).fill(0)
  for (let mask = 1; mask <= fullMask; mask++) {
    const sub = mask === fullMask ? rho : partialTraceQubits(nQubits, rho, mask)
    ent[mask] = vnEntropyBits(1 << popcount(mask), sub)
  }

  const mutualInfo = (a: number, b: number): number => ent[a]! + ent[b]! - ent[a | b]!

  // Exhaustively verify exact 3-line SSA algebraic identity across ALL properly overlapping pairs (A, B)
  let maxSsaResidual = 0
  let overlapPairsChecked = 0
  for (let a = 1; a < fullMask; a++) {
    for (let b = a + 1; b < fullMask; b++) {
      const y = a & b
      const x = a & ~b
      const z = b & ~a
      if (y === 0 || x === 0 || z === 0) continue
      overlapPairsChecked++
      const w = fullMask & ~(a | b)

      const eExtA = mutualInfo(a, fullMask ^ a)
      const eExtB = mutualInfo(b, fullMask ^ b)
      const iXY = mutualInfo(x, y)
      const iYZ = mutualInfo(y, z)

      const iXZgivenY = ent[a]! + ent[b]! - ent[y]! - ent[a | b]!
      const iXYWgivenZ = ent[a | b]! + ent[z | w]! - ent[z]! - ent[fullMask]!
      const iYZWgivenX = ent[a | b]! + ent[x | w]! - ent[x]! - ent[fullMask]!

      const lhs = eExtA + eExtB - (iXY + iYZ)
      const rhs = 2 * iXZgivenY + iXYWgivenZ + iYZWgivenX
      const res = Math.abs(lhs - rhs)
      if (res > maxSsaResidual) maxSsaResidual = res

      assert(res < 1e-12, `${label}: SSA identity residual ${res} >= 1e-12 for (${a},${b})`)
      assert(iXZgivenY >= -1e-11, `${label}: SSA I(X:Z|Y) < 0: ${iXZgivenY}`)
      assert(iXYWgivenZ >= -1e-11, `${label}: SSA I(XY:W|Z) < 0: ${iXYWgivenZ}`)
      assert(iYZWgivenX >= -1e-11, `${label}: SSA I(YZ:W|X) < 0: ${iYZWgivenX}`)
      assert(lhs >= -1e-11, `${label}: E_ext(A)+E_ext(B) < I(X:Y)+I(Y:Z): ${lhs}`)
    }
  }
  assert(overlapPairsChecked === 30, `${label}: expected 30 unordered proper overlapping pairs on 4 qubits`)

  // Classify autonomous subsets (|A| >= 2 and B_int(A) > E_ext(A)) vs B_int-only negative control
  const autonomous: number[] = []
  const bIntOnly: number[] = []
  for (let mask = 1; mask <= fullMask; mask++) {
    if (popcount(mask) < 2) continue
    let bInt = Number.POSITIVE_INFINITY
    for (let sub = (mask - 1) & mask; sub > 0; sub = (sub - 1) & mask) {
      const other = mask ^ sub
      if (sub > other) continue
      const mi = mutualInfo(sub, other)
      if (mi < bInt) bInt = mi
    }
    const eExt = mutualInfo(mask, fullMask ^ mask)
    if (bInt > eExt + 1e-12) autonomous.push(mask)
    if (bInt > 1e-9) bIntOnly.push(mask)
  }

  const countProperOverlaps = (list: readonly number[]): number => {
    let cnt = 0
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i]!
        const b = list[j]!
        if ((a & b) !== 0 && (a & ~b) !== 0 && (b & ~a) !== 0) cnt++
      }
    }
    return cnt
  }

  return {
    maxSsaResidual,
    autonomousOverlaps: countProperOverlaps(autonomous),
    bIntOnlyOverlaps: countProperOverlaps(bIntOnly),
    autonomousMasks: autonomous,
  }
}

function build4QubitEntangledMixedState(): C2[] {
  // Complex entangled 4-qubit state + W-like state + isotropic mixed component (full rank)
  const psi1: C2[] = new Array(16).fill([0, 0])
  psi1[0b0000] = [Math.sqrt(0.4), 0]
  psi1[0b0011] = [Math.sqrt(0.25) * Math.cos(0.5), Math.sqrt(0.25) * Math.sin(0.5)]
  psi1[0b1100] = [Math.sqrt(0.2) * Math.cos(-0.7), Math.sqrt(0.2) * Math.sin(-0.7)]
  psi1[0b1111] = [Math.sqrt(0.15) * Math.cos(1.1), Math.sqrt(0.15) * Math.sin(1.1)]

  const psi2: C2[] = new Array(16).fill([0, 0])
  psi2[0b0001] = [0.5, 0]
  psi2[0b0010] = [0.5 * Math.cos(0.4), 0.5 * Math.sin(0.4)]
  psi2[0b0100] = [0.5 * Math.cos(-0.6), 0.5 * Math.sin(-0.6)]
  psi2[0b1000] = [0.5 * Math.cos(0.9), 0.5 * Math.sin(0.9)]

  const r1 = outerProductPure(psi1)
  const r2 = outerProductPure(psi2)
  const rho = cMatZero(16)
  for (let i = 0; i < 16; i++) {
    for (let j = 0; j < 16; j++) {
      const idx = i * 16 + j
      const mix = cAdd(cScale(r1[idx]!, 0.6), cScale(r2[idx]!, 0.25))
      rho[idx] = i === j ? [mix[0] + 0.15 / 16, mix[1]] : mix
    }
  }
  return rho
}

function build4QubitTwoPairState(): C2[] {
  // Two weakly noisy Bell pairs on {0,1} and {2,3}: autonomous cuts {0,1} and {2,3}, strictly disjoint
  const bell: C2[] = [
    [Math.SQRT1_2, 0],
    [0, 0],
    [0, 0],
    [Math.SQRT1_2 * Math.cos(0.3), Math.SQRT1_2 * Math.sin(0.3)],
  ]
  const rBell = outerProductPure(bell)
  const pair: C2[] = cMatZero(4)
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      const z = cScale(rBell[i * 4 + j]!, 0.94)
      pair[i * 4 + j] = i === j ? [z[0] + 0.06 / 4, z[1]] : z
    }
  }
  const rho = cMatZero(16)
  for (let a0 = 0; a0 < 4; a0++) {
    for (let a1 = 0; a1 < 4; a1++) {
      const pA = pair[a0 * 4 + a1]!
      for (let b0 = 0; b0 < 4; b0++) {
        for (let b1 = 0; b1 < 4; b1++) {
          const pB = pair[b0 * 4 + b1]!
          const r = (b0 << 2) | a0
          const c = (b1 << 2) | a1
          rho[r * 16 + c] = cMul(pA, pB)
        }
      }
    }
  }
  return rho
}

function gate1QuantumLaminarity(art: RustArtifact): void {
  const t0 = performance.now()
  const tsMixed = analyze4QubitLaminarityTs('ts_4q_mixed', build4QubitEntangledMixedState())
  const tsTwoPair = analyze4QubitLaminarityTs('ts_4q_two_pair', build4QubitTwoPairState())
  assert(tsMixed.autonomousOverlaps === 0, 'TS 4-qubit mixed state must have 0 autonomous overlaps')
  assert(tsMixed.bIntOnlyOverlaps > 0, 'TS 4-qubit mixed state B_int-only control must overlap')
  assert(tsTwoPair.autonomousOverlaps === 0, 'TS 4-qubit two-pair state must have 0 overlaps')
  assert(
    tsTwoPair.autonomousMasks.includes(0b0011) && tsTwoPair.autonomousMasks.includes(0b1100),
    'TS 4-qubit two-pair state must detect disjoint autonomous pairs {0,1} and {2,3}',
  )
  const tsMaxRes = Math.max(tsMixed.maxSsaResidual, tsTwoPair.maxSsaResidual)

  const b1 = art.benchmark_1_laminarity
  assert(b1 && typeof b1 === 'object', 'missing benchmark_1_laminarity')
  assert(
    Array.isArray(b1.cases) && b1.cases.length >= 4,
    `benchmark_1_laminarity.cases must have length >= 4, got ${String(b1.cases?.length)}`,
  )
  assert(
    assertFinite(b1.total_proper_overlaps, 'total_proper_overlaps') === 0,
    `expected total_proper_overlaps === 0, got ${b1.total_proper_overlaps}`,
  )
  const rustMaxRes = assertFinite(b1.global_max_ssa_residual, 'global_max_ssa_residual')
  assert(
    rustMaxRes >= 0 && rustMaxRes < 1e-11,
    `global_max_ssa_residual=${rustMaxRes} must be in [0, 1e-11)`,
  )

  let negCtrlHits = 0
  for (let i = 0; i < b1.cases.length; i++) {
    const c = b1.cases[i]!
    assert(
      assertBool(c.is_laminar, `cases[${i}].is_laminar`) === true,
      `benchmark_1_laminarity.cases[${i}] is not laminar`,
    )
    if (c.proper_overlaps !== undefined) {
      assert(
        assertFinite(c.proper_overlaps, `cases[${i}].proper_overlaps`) === 0,
        `cases[${i}].proper_overlaps must be 0`,
      )
    }
    const caseRes = c.max_ssa_identity_residual ?? c.max_ssa_residual
    if (caseRes !== undefined) {
      const r = assertFinite(caseRes, `cases[${i}].max_ssa_identity_residual`)
      assert(r >= 0 && r < 1e-11, `cases[${i}].max_ssa_identity_residual=${r} >= 1e-11`)
    }
    if (c.negative_control_b_int_only_overlaps !== undefined) {
      const ov = assertFinite(
        c.negative_control_b_int_only_overlaps,
        `cases[${i}].negative_control_b_int_only_overlaps`,
      )
      assert(ov >= 0, `cases[${i}].negative_control_b_int_only_overlaps < 0`)
      if (ov > 0) negCtrlHits++
    }
    if (c.name === 'ghz_4_qutrit_irreducible') {
      assert(
        Array.isArray(c.autonomous_subsets) &&
          c.autonomous_subsets.length === 1 &&
          c.autonomous_subsets[0]!.length === 4 &&
          c.autonomous_subsets[0]![0] === 0 &&
          c.autonomous_subsets[0]![1] === 1 &&
          c.autonomous_subsets[0]![2] === 2 &&
          c.autonomous_subsets[0]![3] === 3,
        `ghz_4_qutrit_irreducible must report full system [[0,1,2,3]] as its unique root autonomous cut, got ${JSON.stringify(c.autonomous_subsets)}`,
      )
    }
  }
  assert(
    negCtrlHits >= 1,
    'benchmark_1_laminarity must include at least one case with negative_control_b_int_only_overlaps > 0',
  )

  recordGate(
    'EUB-G1',
    'Tier A/B',
    'Quantum laminarity & exact SSA identity (independent 4-qubit TS check + Rust audit)',
    true,
    `TS 4-qubit mixed+two-pair max SSA residual=${tsMaxRes.toExponential(2)} (<1e-12), 0 autonomous overlaps, B_int-only control overlaps=${tsMixed.bIntOnlyOverlaps}; Rust ${b1.cases.length} cases all laminar, 0 proper overlaps, global_max_ssa_residual=${rustMaxRes.toExponential(2)}, negCtrlCases=${negCtrlHits}`,
    t0,
  )
}

// =================================================================================================
// EUB-G2: PETZ QUANTUM MARKOV BLANKET & FAWZI-RENNER BOUND (INDEPENDENT TS CHECK + RUST AUDIT)
// =================================================================================================

function petzRecover3QubitAtT(
  rhoIB: readonly C2[],
  eigBE: HermEigenResult,
  eigB: HermEigenResult,
  t: number,
): C2[] {
  const powInvB = hermitianApplyComplexFromEigs(2, eigB, (lam): C2 => {
    if (lam <= 1e-12) return [0, 0]
    const mag = 1 / Math.sqrt(lam)
    const theta = 0.5 * t * Math.log(lam)
    return [mag * Math.cos(theta), -mag * Math.sin(theta)]
  })
  const powBE = hermitianApplyComplexFromEigs(4, eigBE, (lam): C2 => {
    if (lam <= 1e-15) return [0, 0]
    const mag = Math.sqrt(lam)
    const theta = 0.5 * t * Math.log(lam)
    return [mag * Math.cos(theta), mag * Math.sin(theta)]
  })

  // Lift I_I x rho_B^{-(1+it)/2} on (I, B) (index (b << 1) | i)
  const liftInvB = cMatZero(4)
  for (let i = 0; i < 2; i++) {
    for (let b1 = 0; b1 < 2; b1++) {
      for (let b2 = 0; b2 < 2; b2++) {
        liftInvB[((b1 << 1) | i) * 4 + ((b2 << 1) | i)] = powInvB[b1 * 2 + b2]!
      }
    }
  }
  const midIB = cMatMul(4, cMatMul(4, liftInvB, rhoIB), cMatDag(4, liftInvB))

  // Tensor midIB with I_E -> 8x8 on (I, B, E) (index (e << 2) | (b << 1) | i)
  const midIBE = cMatZero(8)
  for (let e = 0; e < 2; e++) {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        midIBE[((e << 2) | r) * 8 + ((e << 2) | c)] = midIB[r * 4 + c]!
      }
    }
  }

  // Lift I_I x rho_BE^{(1+it)/2} on (I, B, E) (rhoBE has index (e << 1) | b)
  const liftBE = cMatZero(8)
  for (let i = 0; i < 2; i++) {
    for (let eb1 = 0; eb1 < 4; eb1++) {
      const b1 = eb1 & 1
      const e1 = (eb1 >> 1) & 1
      for (let eb2 = 0; eb2 < 4; eb2++) {
        const b2 = eb2 & 1
        const e2 = (eb2 >> 1) & 1
        liftBE[((e1 << 2) | (b1 << 1) | i) * 8 + ((e2 << 2) | (b2 << 1) | i)] =
          powBE[eb1 * 4 + eb2]!
      }
    }
  }

  return cMatSymHerm(8, cMatMul(8, cMatMul(8, liftBE, midIBE), cMatDag(8, liftBE)))
}

function evalPetzQmb3QubitTs(rhoIBE: readonly C2[]): {
  readonly qcmiBits: number
  readonly eExtBits: number
  readonly petzFidelity: number
  readonly rotatedPetzFidelity: number
  readonly fawziRennerRhs: number
  readonly mapDiffFrob: number
  readonly rotatedTraceErr: number
} {
  // Qubit indices: bit 0 = I (mask 1), bit 1 = B (mask 2), bit 2 = E (mask 4)
  const rhoI = partialTraceQubits(3, rhoIBE, 0b001)
  const rhoB = partialTraceQubits(3, rhoIBE, 0b010)
  const rhoIB = partialTraceQubits(3, rhoIBE, 0b011)
  const rhoBE = partialTraceQubits(3, rhoIBE, 0b110)

  const sI = vnEntropyBits(2, rhoI)
  const sB = vnEntropyBits(2, rhoB)
  const sIB = vnEntropyBits(4, rhoIB)
  const sBE = vnEntropyBits(4, rhoBE)
  const sIBE = vnEntropyBits(8, rhoIBE)

  const qcmiBits = Math.max(0, sIB + sBE - sB - sIBE)
  const eExtBits = Math.max(0, sI + sBE - sIBE)

  const eigB = hermitianEigen(2, rhoB)
  const eigBE = hermitianEigen(4, rhoBE)

  // Bare t = 0 Petz map
  const sigmaBare = petzRecover3QubitAtT(rhoIB, eigBE, eigB, 0)
  const trBare = cMatTrace(8, sigmaBare)
  assertNear(trBare[0], 1.0, 1e-11, 'Bare Petz recovered state Tr(sigma) real')
  assertNear(trBare[1], 0.0, 1e-11, 'Bare Petz recovered state Tr(sigma) imag')

  // Universal rotated Petz map (Junge-Renner-Sutter-Wilde-Winter 2018):
  // integral_{-12}^{12} dt beta_0(t) R^{[t]}(rho_{IB}) with N = 160 midpoint nodes (h = 3/20, tail ~ 8.5e-17).
  const halfSpan = 12.0
  const nNodes = 160
  const h = (2 * halfSpan) / nNodes
  const accRot = cMatZero(8)
  let weightSum = 0
  for (let k = 0; k < nNodes; k++) {
    const t = -halfSpan + (k + 0.5) * h
    const beta0 = (0.5 * Math.PI) / (Math.cosh(Math.PI * t) + 1)
    const w = h * beta0
    weightSum += w
    const sigT = petzRecover3QubitAtT(rhoIB, eigBE, eigB, t)
    for (let idx = 0; idx < 64; idx++) {
      accRot[idx] = cAdd(accRot[idx]!, cScale(sigT[idx]!, w))
    }
  }
  assert(Math.abs(weightSum - 1.0) < 1e-12, `TS rotated Petz weight sum error: ${Math.abs(weightSum - 1.0)}`)
  const sigmaRot = cMatSymHerm(8, accRot)
  const trRot = cMatTrace(8, sigmaRot)
  const rotatedTraceErr = Math.max(Math.abs(trRot[0] - 1.0), Math.abs(trRot[1]))
  assert(rotatedTraceErr < 1e-11, `TS rotated Petz trace preservation failed: err=${rotatedTraceErr}`)
  const eigRot = hermitianEigen(8, sigmaRot)
  for (const lam of eigRot.values) {
    assert(lam >= -1e-11, `TS rotated Petz state not PSD: min eig=${lam}`)
  }

  const petzFidelity = uhlmannFidelityRoot(8, rhoIBE, sigmaBare)
  const rotatedPetzFidelity = uhlmannFidelityRoot(8, rhoIBE, sigmaRot)
  const qcmiNats = qcmiBits * Math.LN2
  const fawziRennerRhs = Math.exp(-0.5 * qcmiNats)
  const mapDiffFrob = Math.sqrt(cMatFrobSq(8, cMatSub(8, sigmaRot, sigmaBare)))
  return {
    qcmiBits,
    eExtBits,
    petzFidelity,
    rotatedPetzFidelity,
    fawziRennerRhs,
    mapDiffFrob,
    rotatedTraceErr,
  }
}

function build3QubitPetzTestStates(): {
  readonly markov: C2[]
  readonly bellIE: C2[]
  readonly nonCommuting: C2[]
} {
  // Complex non-diagonal exact quantum Markov state:
  // rho = 0.55 |psi0>_I |0>_B |phi0>_E + 0.45 |psi1>_I |1>_B |phi1>_E
  const ket = (th: number, ph: number): readonly [C2, C2] => [
    [Math.cos(th), 0],
    [Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph)],
  ]
  const psi0 = ket(0.45, 0.7)
  const psi1 = ket(1.15, -0.5)
  const phi0 = ket(0.6, 1.2)
  const phi1 = ket(1.05, -0.8)

  const prodKet = (
    a: readonly [C2, C2],
    bBit: number,
    e: readonly [C2, C2],
  ): C2[] => {
    const out: C2[] = new Array(8).fill([0, 0])
    for (let i = 0; i < 2; i++) {
      for (let k = 0; k < 2; k++) {
        out[(k << 2) | (bBit << 1) | i] = cMul(a[i]!, e[k]!)
      }
    }
    return out
  }
  const r0 = outerProductPure(prodKet(psi0, 0, phi0))
  const r1 = outerProductPure(prodKet(psi1, 1, phi1))
  const markov: C2[] = new Array(64)
  for (let idx = 0; idx < 64; idx++) {
    markov[idx] = cAdd(cScale(r0[idx]!, 0.55), cScale(r1[idx]!, 0.45))
  }

  // Non-Markov I-E Bell pair |Phi+>_{IE} tensor |0>_B (bypasses B completely)
  const bellPsi: C2[] = new Array(8).fill([0, 0])
  bellPsi[0b000] = [Math.SQRT1_2, 0]
  bellPsi[0b101] = [Math.SQRT1_2, 0]
  const bellIE = outerProductPure(bellPsi)

  // Non-commuting 3-qubit state (identical physical state to Rust non_commuting_control):
  // idx3(i, b, e) = (e << 2) | (b << 1) | i
  const idx3 = (i: number, b: number, e: number): number => (e << 2) | (b << 1) | i
  const normKet = (psi: C2[]): C2[] => {
    let s = 0
    for (const z of psi) s += cAbs2(z)
    const inv = 1 / Math.sqrt(s)
    return psi.map((z) => cScale(z, inv))
  }
  const p1: C2[] = new Array(8).fill([0, 0])
  p1[idx3(0, 0, 0)] = [0.7, 0.0]
  p1[idx3(0, 1, 1)] = [0.35, 0.25]
  p1[idx3(1, 0, 1)] = [0.2, -0.4]
  p1[idx3(1, 1, 0)] = [0.1, 0.3]

  const p2: C2[] = new Array(8).fill([0, 0])
  p2[idx3(0, 0, 1)] = [0.5, 0.2]
  p2[idx3(0, 1, 0)] = [0.4, -0.3]
  p2[idx3(1, 0, 0)] = [0.25, 0.45]
  p2[idx3(1, 1, 1)] = [0.3, -0.15]

  const nc1 = outerProductPure(normKet(p1))
  const nc2 = outerProductPure(normKet(p2))
  const nonCommuting = cMatZero(8)
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const idx = r * 8 + c
      const mix = cAdd(cScale(nc1[idx]!, 0.68), cScale(nc2[idx]!, 0.28))
      nonCommuting[idx] = r === c ? [mix[0] + 0.04 / 8, mix[1]] : mix
    }
  }

  return { markov, bellIE, nonCommuting }
}

function gate2PetzQuantumMarkovBlanket(art: RustArtifact): void {
  const t0 = performance.now()
  const { markov, bellIE, nonCommuting } = build3QubitPetzTestStates()
  const tsMarkov = evalPetzQmb3QubitTs(markov)
  const tsBell = evalPetzQmb3QubitTs(bellIE)
  const tsNonComm = evalPetzQmb3QubitTs(nonCommuting)

  assert(tsMarkov.qcmiBits < 1e-12, `TS Markov state QCMI=${tsMarkov.qcmiBits} >= 1e-12`)
  assertNear(tsMarkov.petzFidelity, 1.0, 1e-12, 'TS Markov bare Petz root fidelity')
  assertNear(tsMarkov.rotatedPetzFidelity, 1.0, 1e-11, 'TS Markov rotated Petz root fidelity')
  assert(
    tsMarkov.qcmiBits <= tsMarkov.eExtBits + 1e-12,
    'TS Markov data processing I(I:E|B) <= E_ext(I)',
  )

  // Unified root Uhlmann fidelity: Bell pair has I_bits = 2, I_nats = 2 ln 2, F_root = 0.5 = exp(-I_nats / 2) = 2^{-2/2}
  assertNear(tsBell.qcmiBits, 2.0, 1e-12, 'TS I-E Bell pair QCMI (exact 2 bits)')
  assertNear(tsBell.petzFidelity, 0.5, 1e-12, 'TS I-E Bell pair bare Petz root fidelity (exact 0.5)')
  assertNear(
    tsBell.rotatedPetzFidelity,
    0.5,
    1e-11,
    'TS I-E Bell pair rotated Petz root fidelity (exact 0.5)',
  )
  assertNear(tsBell.fawziRennerRhs, 0.5, 1e-12, 'TS I-E Bell pair Fawzi-Renner rhs (exact 0.5)')
  assert(
    tsBell.rotatedPetzFidelity >= tsBell.fawziRennerRhs - 1e-11 && tsBell.rotatedPetzFidelity < 1.0,
    'TS I-E Bell pair must satisfy Fawzi-Renner / JRSWW bound and fail exact recovery',
  )

  // Non-commuting 3-qubit state: rotated Petz must genuinely differ from bare t = 0 Petz and obey JRSWW
  assert(
    tsNonComm.mapDiffFrob > 1e-3,
    `TS non-commuting control map_diff_frob=${tsNonComm.mapDiffFrob} <= 1e-3`,
  )
  assert(
    Math.abs(tsNonComm.rotatedPetzFidelity - tsNonComm.petzFidelity) > 1e-4,
    'TS non-commuting control rotated and bare Petz fidelities must differ',
  )
  assert(
    tsNonComm.rotatedPetzFidelity >= tsNonComm.fawziRennerRhs - 1e-11,
    `TS non-commuting rotated Petz violated JRSWW bound: ${tsNonComm.rotatedPetzFidelity} < ${tsNonComm.fawziRennerRhs}`,
  )

  const b2 = art.benchmark_2_petz_qmb
  assert(b2 && typeof b2 === 'object', 'missing benchmark_2_petz_qmb')
  assert(
    Array.isArray(b2.sweep) && b2.sweep.length >= 6,
    `benchmark_2_petz_qmb.sweep must have length >= 6, got ${String(b2.sweep?.length)}`,
  )

  let foundEps0 = false
  for (let i = 0; i < b2.sweep.length; i++) {
    const pt = b2.sweep[i]!
    const eps = assertFinite(pt.eps, `petz.sweep[${i}].eps`)
    const qcmi = assertFinite(pt.qcmi_bits, `petz.sweep[${i}].qcmi_bits`)
    const eExt = assertFinite(pt.e_ext_bits, `petz.sweep[${i}].e_ext_bits`)
    const fid = assertFinite(pt.petz_fidelity, `petz.sweep[${i}].petz_fidelity`)
    const rotFid = assertFinite(pt.rotated_petz_fidelity, `petz.sweep[${i}].rotated_petz_fidelity`)
    const rhs = assertFinite(pt.fawzi_renner_rhs, `petz.sweep[${i}].fawzi_renner_rhs`)
    const margin = assertFinite(pt.fawzi_renner_margin, `petz.sweep[${i}].fawzi_renner_margin`)
    const rotTrErr = assertFinite(pt.rotated_trace_err, `petz.sweep[${i}].rotated_trace_err`)
    const dpOk = assertBool(pt.data_processing_ok, `petz.sweep[${i}].data_processing_ok`)

    assert(dpOk === true, `petz.sweep[${i}].data_processing_ok must be true`)
    assert(qcmi >= -1e-12, `petz.sweep[${i}].qcmi_bits negative: ${qcmi}`)
    assert(eExt >= -1e-12, `petz.sweep[${i}].e_ext_bits negative: ${eExt}`)
    assert(
      qcmi <= eExt + 1e-9,
      `petz.sweep[${i}] data processing violated: qcmi=${qcmi} > e_ext=${eExt}`,
    )
    assert(fid >= 0 && fid <= 1, `petz.sweep[${i}].petz_fidelity out of [0,1]: ${fid}`)
    assert(
      rotFid >= 0 && rotFid <= 1,
      `petz.sweep[${i}].rotated_petz_fidelity out of [0,1]: ${rotFid}`,
    )
    assert(
      rotTrErr >= 0 && rotTrErr < 1e-11,
      `petz.sweep[${i}].rotated_trace_err=${rotTrErr} >= 1e-11`,
    )
    assert(
      rotFid >= rhs - 1e-9,
      `petz.sweep[${i}] Fawzi-Renner / JRSWW violated: F_rot=${rotFid} < rhs=${rhs}`,
    )
    assertNear(margin, rotFid - rhs, 1e-9, `petz.sweep[${i}].fawzi_renner_margin`)

    // Strict unified root-fidelity convention: rhs == exp(-I_nats / 2) == 2^{-I_bits / 2} (no || escape hatch)
    const rhsRoot = Math.pow(2, -0.5 * Math.max(0, qcmi))
    assertNear(rhs, rhsRoot, 1e-9, `petz.sweep[${i}].fawzi_renner_rhs (2^{-I_bits/2})`)

    if (Math.abs(eps) < 1e-12) {
      foundEps0 = true
      assert(qcmi < 1e-10, `eps=0 entry qcmi_bits=${qcmi} >= 1e-10`)
      assert(fid > 1 - 1e-10, `eps=0 entry petz_fidelity=${fid} <= 1 - 1e-10`)
      assert(rotFid > 1 - 1e-10, `eps=0 entry rotated_petz_fidelity=${rotFid} <= 1 - 1e-10`)
    }
  }
  assert(foundEps0, 'benchmark_2_petz_qmb.sweep must contain an eps === 0 entry')

  // Cross-check Rust Bell non-Markov control against independent TS Bell computation (< 1e-9)
  const nm = b2.non_markov_control
  assert(nm && typeof nm === 'object', 'missing benchmark_2_petz_qmb.non_markov_control')
  assert(
    assertBool(nm.recovery_fails_as_expected, 'non_markov_control.recovery_fails_as_expected') ===
      true,
    'non_markov_control.recovery_fails_as_expected must be true',
  )
  const nmQcmi = assertFinite(nm.qcmi_bits, 'non_markov_control.qcmi_bits')
  const nmFid = assertFinite(nm.petz_fidelity, 'non_markov_control.petz_fidelity')
  const nmRotFid = assertFinite(
    nm.rotated_petz_fidelity,
    'non_markov_control.rotated_petz_fidelity',
  )
  const nmRhs = assertFinite(nm.fawzi_renner_rhs, 'non_markov_control.fawzi_renner_rhs')
  assertNear(nmQcmi, tsBell.qcmiBits, 1e-9, 'Rust vs TS non_markov_control.qcmi_bits')
  assertNear(nmFid, tsBell.petzFidelity, 1e-9, 'Rust vs TS non_markov_control.petz_fidelity')
  assertNear(
    nmRotFid,
    tsBell.rotatedPetzFidelity,
    1e-9,
    'Rust vs TS non_markov_control.rotated_petz_fidelity',
  )
  assertNear(nmRhs, tsBell.fawziRennerRhs, 1e-9, 'Rust vs TS non_markov_control.fawzi_renner_rhs')

  // Cross-check Rust non-commuting 3-qubit control against independent TS computation (< 1e-9)
  const nc = b2.non_commuting_control
  assert(nc && typeof nc === 'object', 'missing benchmark_2_petz_qmb.non_commuting_control')
  const ncQcmi = assertFinite(nc.qcmi_bits, 'non_commuting_control.qcmi_bits')
  const ncFid = assertFinite(nc.petz_fidelity, 'non_commuting_control.petz_fidelity')
  const ncRotFid = assertFinite(
    nc.rotated_petz_fidelity,
    'non_commuting_control.rotated_petz_fidelity',
  )
  const ncRhs = assertFinite(nc.fawzi_renner_rhs, 'non_commuting_control.fawzi_renner_rhs')
  const ncDiff = assertFinite(nc.map_diff_frob, 'non_commuting_control.map_diff_frob')
  const ncTrErr = assertFinite(nc.rotated_trace_err, 'non_commuting_control.rotated_trace_err')
  assert(
    assertBool(nc.bound_holds, 'non_commuting_control.bound_holds') === true,
    'non_commuting_control.bound_holds must be true',
  )
  assert(ncTrErr >= 0 && ncTrErr < 1e-11, `non_commuting_control.rotated_trace_err=${ncTrErr} >= 1e-11`)
  assert(ncDiff > 1e-3, `non_commuting_control.map_diff_frob=${ncDiff} <= 1e-3`)
  assertNear(ncQcmi, tsNonComm.qcmiBits, 1e-9, 'Rust vs TS non_commuting_control.qcmi_bits')
  assertNear(ncFid, tsNonComm.petzFidelity, 1e-9, 'Rust vs TS non_commuting_control.petz_fidelity')
  assertNear(
    ncRotFid,
    tsNonComm.rotatedPetzFidelity,
    1e-9,
    'Rust vs TS non_commuting_control.rotated_petz_fidelity',
  )
  assertNear(
    ncRhs,
    tsNonComm.fawziRennerRhs,
    1e-9,
    'Rust vs TS non_commuting_control.fawzi_renner_rhs',
  )
  assertNear(ncDiff, tsNonComm.mapDiffFrob, 1e-9, 'Rust vs TS non_commuting_control.map_diff_frob')

  recordGate(
    'EUB-G2',
    'Tier A/B',
    'Universal rotated Petz quantum Markov blanket & Fawzi-Renner bound (TS + Rust root-fidelity audit)',
    true,
    `TS+Rust exact match (<1e-9): Bell(QCMI=2, F_bare=F_rot=rhs=0.5), non-commuting(F_bare=${ncFid.toFixed(6)}, F_rot=${ncRotFid.toFixed(6)}, rhs=${ncRhs.toFixed(6)}, ||dR||_F=${ncDiff.toFixed(4)}, trErr=${ncTrErr.toExponential(1)}), ${b2.sweep.length} sweep pts JRSWW+DP clean`,
    t0,
  )
}

// =================================================================================================
// EUB-G3: BRANCH-RESOLVED UNITY & QUANTUM DARWINISM NECESSITY
// =================================================================================================

function gate3BranchResolvedDarwinism(art: RustArtifact): void {
  const t0 = performance.now()

  // Independent 3-qubit TS branch washout verification on A = {0,1}, E = {2}:
  // |psi_0>_A = cos(th)|00> + sin(th)|11>, |psi_1>_A = cos(th)|01> + sin(th)|10> with sin^2(th) = 0.25
  const cTh = Math.sqrt(0.75)
  const sTh = Math.sqrt(0.25)
  const psi0: C2[] = [
    [cTh, 0],
    [0, 0],
    [0, 0],
    [sTh, 0],
  ]
  const psi1: C2[] = [
    [0, 0],
    [cTh, 0],
    [sTh, 0],
    [0, 0],
  ]
  const rhoA0 = outerProductPure(psi0)
  const rhoA1 = outerProductPure(psi1)
  const sA0 = vnEntropyBits(4, rhoA0)
  const sA1 = vnEntropyBits(4, rhoA1)
  const bInt0 =
    vnEntropyBits(2, partialTraceQubits(2, rhoA0, 0b01)) +
    vnEntropyBits(2, partialTraceQubits(2, rhoA0, 0b10)) -
    sA0
  const bInt1 =
    vnEntropyBits(2, partialTraceQubits(2, rhoA1, 0b01)) +
    vnEntropyBits(2, partialTraceQubits(2, rhoA1, 0b10)) -
    sA1
  assertNear(bInt0, 2 * binaryEntropyBits(0.25), 1e-12, 'TS branch 0 internal binding')
  assertNear(bInt1, 2 * binaryEntropyBits(0.25), 1e-12, 'TS branch 1 internal binding')

  let tsMaxAddErr = 0
  let tsUncondMarginHalf = 0
  const tsPs = [0.0, 0.1, 0.25, 0.5, 0.75, 0.9, 1.0] as const
  for (const p of tsPs) {
    // Dephased branch mixture rho_{AE} = p rhoA0 x |0><0| + (1-p) rhoA1 x |1><1|
    const rhoAE = cMatZero(8)
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        rhoAE[r * 8 + c] = cScale(rhoA0[r * 4 + c]!, p)
        rhoAE[(r + 4) * 8 + (c + 4)] = cScale(rhoA1[r * 4 + c]!, 1 - p)
      }
    }
    const rhoA = partialTraceQubits(3, rhoAE, 0b011)
    const rhoE = partialTraceQubits(3, rhoAE, 0b100)
    const sA = vnEntropyBits(4, rhoA)
    const sE = vnEntropyBits(2, rhoE)
    const sAE = vnEntropyBits(8, rhoAE)
    const hP = binaryEntropyBits(p)
    const addErr = Math.abs(sA - (hP + p * sA0 + (1 - p) * sA1))
    if (addErr > tsMaxAddErr) tsMaxAddErr = addErr
    assert(addErr < 1e-12, `TS branch entropy additivity err=${addErr} at p=${p}`)

    const sA_1 = vnEntropyBits(2, partialTraceQubits(2, rhoA, 0b01))
    const sA_2 = vnEntropyBits(2, partialTraceQubits(2, rhoA, 0b10))
    const bIntUncond = sA_1 + sA_2 - sA
    const eExtUncond = sA + sE - sAE
    assertNear(eExtUncond, hP, 1e-12, `TS unconditioned E_ext = H(p) at p=${p}`)
    if (Math.abs(p - 0.5) < 1e-12) {
      tsUncondMarginHalf = bIntUncond - eExtUncond
      assert(tsUncondMarginHalf < 0, `TS washout failed at p=0.5: margin=${tsUncondMarginHalf}`)
    }
  }

  // Audit Rust benchmark_3_branch_darwinism
  const b3 = art.benchmark_3_branch_darwinism
  assert(b3 && typeof b3 === 'object', 'missing benchmark_3_branch_darwinism')
  const m0 = assertFinite(b3.branch_0_margin, 'branch_0_margin')
  const m1 = assertFinite(b3.branch_1_margin, 'branch_1_margin')
  assert(m0 > 0, `branch_0_margin=${m0} must be > 0`)
  assert(m1 > 0, `branch_1_margin=${m1} must be > 0`)
  assert(
    Array.isArray(b3.sweep) && b3.sweep.length >= 5,
    `benchmark_3_branch_darwinism.sweep must have length >= 5, got ${String(b3.sweep?.length)}`,
  )

  let foundHalf = false
  let halfUncond = 0
  let halfWeighted = 0
  let rustMaxAddErr = 0
  for (let i = 0; i < b3.sweep.length; i++) {
    const pt = b3.sweep[i]!
    const p = assertFinite(pt.p, `branch.sweep[${i}].p`)
    assert(p >= -1e-12 && p <= 1 + 1e-12, `branch.sweep[${i}].p out of [0,1]: ${p}`)
    const addErr = assertFinite(pt.entropy_additivity_err, `branch.sweep[${i}].entropy_additivity_err`)
    assert(addErr >= 0 && addErr < 1e-10, `branch.sweep[${i}].entropy_additivity_err=${addErr} >= 1e-10`)
    if (addErr > rustMaxAddErr) rustMaxAddErr = addErr

    const uncond = assertFinite(pt.unconditioned_margin, `branch.sweep[${i}].unconditioned_margin`)
    const weighted = assertFinite(pt.weighted_branch_margin, `branch.sweep[${i}].weighted_branch_margin`)
    const shannonH = assertFinite(pt.shannon_h_bits, `branch.sweep[${i}].shannon_h_bits`)
    const wash = assertBool(pt.washout_occurred, `branch.sweep[${i}].washout_occurred`)

    assertNear(shannonH, binaryEntropyBits(p), 1e-11, `branch.sweep[${i}].shannon_h_bits`)
    assertNear(weighted, p * m0 + (1 - p) * m1, 1e-9, `branch.sweep[${i}].weighted_branch_margin`)
    assert(
      wash === (uncond <= 0 && weighted > 0),
      `branch.sweep[${i}].washout_occurred=${String(wash)} inconsistent with uncond=${uncond}, weighted=${weighted}`,
    )

    if (Math.abs(p - 0.5) < 1e-9) {
      foundHalf = true
      halfUncond = uncond
      halfWeighted = weighted
      assert(wash === true, 'p=0.5 must report washout_occurred === true')
      assert(uncond < 0, `p=0.5 unconditioned_margin=${uncond} must be < 0`)
      assert(weighted > 0, `p=0.5 weighted_branch_margin=${weighted} must be > 0`)
    }
  }
  assert(foundHalf, 'benchmark_3_branch_darwinism.sweep must contain a p = 0.5 entry')

  recordGate(
    'EUB-G3',
    'Tier A/B',
    'Branch-resolved unity & Quantum Darwinism necessity (independent 2-branch TS check + Rust audit)',
    true,
    `TS 2-branch addErr=${tsMaxAddErr.toExponential(1)}, p=0.5 uncond=${tsUncondMarginHalf.toFixed(4)}<0 vs branch=+${bInt0.toFixed(4)}; Rust ${b3.sweep.length} pts addErr=${rustMaxAddErr.toExponential(1)}, p=0.5 uncond=${halfUncond.toFixed(4)}<0 vs weighted=+${halfWeighted.toFixed(4)}`,
    t0,
  )
}

// =================================================================================================
// EUB-G4: GRADED UNITY, ANESTHESIA DECAY & 3-REGIME SPLIT-BRAIN BIFURCATION
// =================================================================================================

function gate4GradedUnityAndSplitBrain(art: RustArtifact): void {
  const t0 = performance.now()
  const NORM_BITS = 2.0

  // Independent TS verification of capacity-normalized graded unity (norm = 2.0 bits):
  // anesthesia monotonicity and exact 3-regime split-brain phase diagram
  let prevAnesth = Number.POSITIVE_INFINITY
  for (let k = 0; k <= 20; k++) {
    const depth = k / 20
    const bInt = 1.6 * (1 - depth) * (1 - depth)
    const eExt = 0.4 + 0.3 * depth
    const u = gradedUnity(bInt, eExt, NORM_BITS)
    assert(u >= 0 && u <= 1, `TS graded unity out of [0,1]: ${u}`)
    assert(u <= prevAnesth + 1e-12, `TS anesthesia unity increased at k=${k}`)
    prevAnesth = u
  }
  assert(prevAnesth === 0, 'TS deep anesthesia must reach U_unity === 0')

  const bH = 1.6
  const eH = 0.25
  const eW = 2 * eH
  const tsRegimes = new Set<string>()
  let uHemiUnified = -1
  let uHemiSplit = -1
  for (let k = 0; k <= 20; k++) {
    const c = 1.8 * (1 - k / 20)
    const uW = gradedUnity(Math.min(c, bH), eW, NORM_BITS)
    const uH = gradedUnity(bH, eH + c, NORM_BITS)
    const reg =
      uW > 0 && uH === 0
        ? 'unified'
        : uW > 0 && uH > 0
          ? 'nested'
          : uH > 0
            ? 'split'
            : 'decohered'
    tsRegimes.add(reg)
    if (k === 0) uHemiUnified = uH
    if (k === 20) uHemiSplit = uH
  }
  assert(
    tsRegimes.has('unified') && tsRegimes.has('nested') && tsRegimes.has('split'),
    'TS split-brain sweep must observe unified, nested, and split regimes',
  )
  const tsFissionUnityGain = uHemiSplit - uHemiUnified
  assert(
    tsFissionUnityGain > 0.5 && tsFissionUnityGain <= 1.0,
    `TS fission unity gain=${tsFissionUnityGain} unexpectedly out of (0.5, 1]`,
  )

  // Audit Rust benchmark_4_graded_split_brain
  const b4 = art.benchmark_4_graded_split_brain
  assert(b4 && typeof b4 === 'object', 'missing benchmark_4_graded_split_brain')
  assert(
    Array.isArray(b4.anesthesia_sweep) && b4.anesthesia_sweep.length >= 11,
    `anesthesia_sweep must have length >= 11, got ${String(b4.anesthesia_sweep?.length)}`,
  )
  assert(
    assertBool(b4.anesthesia_monotone_nonincreasing, 'anesthesia_monotone_nonincreasing') === true,
    'anesthesia_monotone_nonincreasing must be true',
  )

  const firstU = assertFinite(b4.anesthesia_sweep[0]!.u_unity, 'anesthesia_sweep[0].u_unity')
  const lastU = assertFinite(
    b4.anesthesia_sweep[b4.anesthesia_sweep.length - 1]!.u_unity,
    'anesthesia_sweep[last].u_unity',
  )
  assert(firstU > 0.1, `first anesthesia u_unity=${firstU} must exceed 0.1`)
  assert(lastU >= 0 && lastU < 1e-12, `last anesthesia u_unity=${lastU} must equal 0 (<1e-12)`)
  for (let i = 0; i < b4.anesthesia_sweep.length; i++) {
    const pt = b4.anesthesia_sweep[i]!
    const pNoise = assertFinite(pt.p_noise, `anesthesia_sweep[${i}].p_noise`)
    const bInt = assertFinite(pt.b_int, `anesthesia_sweep[${i}].b_int`)
    const eExt = assertFinite(pt.e_ext, `anesthesia_sweep[${i}].e_ext`)
    const u = assertFinite(pt.u_unity, `anesthesia_sweep[${i}].u_unity`)
    assert(pNoise >= -1e-12 && pNoise <= 1 + 1e-12, `anesthesia_sweep[${i}].p_noise out of [0,1]`)
    assert(u >= 0 && u <= 1 + 1e-12, `anesthesia_sweep[${i}].u_unity=${u} out of [0,1]`)
    // Independently recompute and verify Rust u_unity from (b_int, e_ext, norm = 2.0)
    const recomputedU = gradedUnity(bInt, eExt, NORM_BITS)
    assertNear(u, recomputedU, 1e-12, `anesthesia_sweep[${i}] recomputed u_unity`)
    if (i > 0) {
      const prev = b4.anesthesia_sweep[i - 1]!.u_unity
      assert(
        u <= prev + 1e-12,
        `anesthesia_sweep non-monotone at index ${i}: ${u} > ${prev}`,
      )
    }
  }

  assert(
    Array.isArray(b4.split_brain_sweep) && b4.split_brain_sweep.length >= 15,
    `split_brain_sweep must have length >= 15, got ${String(b4.split_brain_sweep?.length)}`,
  )
  assert(Array.isArray(b4.regimes_observed), 'regimes_observed must be an array')
  const obsSet = new Set(b4.regimes_observed)
  for (const reqReg of ['unified', 'nested', 'split'] as const) {
    assert(obsSet.has(reqReg), `regimes_observed missing '${reqReg}'`)
  }
  const sweepRegimes = new Set<string>()
  for (let i = 0; i < b4.split_brain_sweep.length; i++) {
    const row = b4.split_brain_sweep[i]!
    assertFinite(row.g_c, `split_brain_sweep[${i}].g_c`)
    const mMacro = assertFinite(row.m_macro, `split_brain_sweep[${i}].m_macro`)
    const mMicroL = assertFinite(row.m_micro_left, `split_brain_sweep[${i}].m_micro_left`)
    const mMicroR = assertFinite(row.m_micro_right, `split_brain_sweep[${i}].m_micro_right`)
    const uMacro = assertFinite(row.u_macro, `split_brain_sweep[${i}].u_macro`)
    const uMicroL = assertFinite(row.u_micro_left, `split_brain_sweep[${i}].u_micro_left`)

    // Independently recompute capacity-normalized u_macro and u_micro_left from margins (norm = 2.0)
    assertNear(
      uMacro,
      Math.max(0, Math.min(1, mMacro / NORM_BITS)),
      1e-12,
      `split_brain_sweep[${i}].u_macro`,
    )
    assertNear(
      uMicroL,
      Math.max(0, Math.min(1, mMicroL / NORM_BITS)),
      1e-12,
      `split_brain_sweep[${i}].u_micro_left`,
    )

    const expectedRegime =
      mMacro > 1e-9 && mMicroL <= 1e-9
        ? 'unified'
        : mMacro > 1e-9 && mMicroL > 1e-9
          ? 'nested'
          : mMicroL > 1e-9 && mMicroR > 1e-9
            ? 'split'
            : 'decohered'
    assert(
      row.regime === expectedRegime,
      `split_brain_sweep[${i}].regime='${String(row.regime)}' !== expected '${expectedRegime}'`,
    )
    if (row.regime === 'split') {
      assert(
        mMicroL > 1e-9 && mMicroR > 1e-9,
        `split_brain_sweep[${i}] split regime requires both hemispheres autonomous`,
      )
      assertNear(mMicroL, mMicroR, 1e-11, `split_brain_sweep[${i}] left-right symmetry`)
    }
    sweepRegimes.add(row.regime)
  }
  for (const reqReg of ['unified', 'nested', 'split'] as const) {
    assert(sweepRegimes.has(reqReg), `split_brain_sweep rows missing '${reqReg}'`)
  }

  // Verify fission_micro_gain in bits (+3.0 bits) and fission_unity_gain in [0, 1]
  const firstSb = b4.split_brain_sweep[0]!
  const lastSb = b4.split_brain_sweep[b4.split_brain_sweep.length - 1]!
  const gainBits = assertFinite(b4.fission_micro_gain, 'fission_micro_gain (bits)')
  const unityGain = assertFinite(b4.fission_unity_gain, 'fission_unity_gain')
  assertNear(
    gainBits,
    lastSb.m_micro_left - firstSb.m_micro_left,
    1e-9,
    'fission_micro_gain (bits) vs sweep delta',
  )
  assert(gainBits > 2.0, `fission_micro_gain=${gainBits} bits must exceed 2.0 bits`)
  assertNear(
    unityGain,
    lastSb.u_micro_left - firstSb.u_micro_left,
    1e-9,
    'fission_unity_gain vs u_micro_left delta',
  )
  assert(
    unityGain > 0.5 && unityGain <= 1.0,
    `fission_unity_gain=${unityGain} must be in (0.5, 1.0]`,
  )

  recordGate(
    'EUB-G4',
    'Tier A/B',
    'Capacity-normalized graded unity, monotonic anesthesia decay & 3-regime split-brain bifurcation',
    true,
    `TS 3/3 regimes (unity gain=+${tsFissionUnityGain.toFixed(3)}); Rust anesthesia(${b4.anesthesia_sweep.length} pts, ${firstU.toFixed(4)} -> ${lastU.toExponential(1)}, u_unity verified), split-brain(${b4.split_brain_sweep.length} pts, unified/nested/split, fission_micro_gain=+${gainBits.toFixed(4)} bits, fission_unity_gain=+${unityGain.toFixed(4)})`,
    t0,
  )
}

// =================================================================================================
// EUB-G5: HYPERBOLIC {3,4,3,4} BOUNDARY DOMINANCE VS {4,3,4} HOROSPHERE VS [[24,1,8]]_3 QEC
// =================================================================================================

/**
 * Exact {3,4,3,4} Cartier-Foata / Steinberg cusp shells N_D (synced with Vibe.CuspGrowth):
 *   a(0) = (1, 0, 0, 0), M_24 = [[1,15,44,36], [1,19,63,54], [1,21,75,68]],
 *   N_D = a0 + 18 a1 + 60 a2 + 52 a3, satisfying N_{D+4} = 21 N_{D+3} - 51 N_{D+2} + 23 N_{D+1}.
 */
function computeExact3434CuspShells(maxDepth: number): number[] {
  const hist: [number, number, number, number][] = [[1, 0, 0, 0]]
  const get = (idx: number): readonly [number, number, number, number] =>
    idx >= 0 ? hist[idx]! : [0, 0, 0, 0]
  for (let d = 1; d <= maxDepth; d++) {
    const v1 = get(d - 1)
    const v2 = get(d - 2)
    const v3 = get(d - 3)
    const a1 = v1[0] + 15 * v1[1] + 44 * v1[2] + 36 * v1[3]
    const a2 = v2[0] + 19 * v2[1] + 63 * v2[2] + 54 * v2[3]
    const a3 = v3[0] + 21 * v3[1] + 75 * v3[2] + 68 * v3[3]
    hist.push([0, a1, a2, a3])
  }
  const shells = hist.map(([a0, a1, a2, a3]) => a0 + 18 * a1 + 60 * a2 + 52 * a3)
  for (let d = 4; d <= maxDepth; d++) {
    const rec = 21 * shells[d - 1]! - 51 * shells[d - 2]! + 23 * shells[d - 3]!
    assert(shells[d] === rec, `Steinberg cubic recurrence mismatch at D=${d}`)
  }
  return shells
}

function resolveBenchmark5(art: RustArtifact): Benchmark5HyperbolicQec {
  const matches = Object.entries(art).filter(([k]) => k.startsWith('benchmark_5_'))
  assert(
    matches.length === 1,
    `expected exactly one top-level benchmark_5_* key in Rust JSON, found ${matches.length} (${matches.map(([k]) => k).join(', ')})`,
  )
  const val = matches[0]![1]
  assert(val !== null && typeof val === 'object', `${matches[0]![0]} must be an object`)
  return val as Benchmark5HyperbolicQec
}

function extractShellCount(row: CuspShellRow, idx: number): number {
  const candidates: readonly (readonly [string, unknown])[] = [
    ['n_d', row.n_d],
    ['shell_size', row.shell_size],
    ['shell_count', row.shell_count],
    ['count', row.count],
  ]
  const found = candidates.filter(([, v]) => v !== undefined)
  assert(
    found.length >= 1,
    `cusp_shells[${idx}] missing shell count field (expected one of n_d, shell_size, shell_count, count)`,
  )
  return assertFinite(found[0]![1], `cusp_shells[${idx}].${found[0]![0]}`)
}

function extractCubeSide(row: HorosphereCubeRow, idx: number): number {
  const raw = row.side ?? row.l ?? row.L ?? row.side_length
  return assertFinite(raw, `horosphere_cubes[${idx}].side`)
}

function gate5HyperbolicVsHorosphereQec(art: RustArtifact): void {
  const t0 = performance.now()
  const exactShells = computeExact3434CuspShells(6)
  const expectedShells = [1, 18, 330, 6034, 110298, 2016114, 36851978] as const
  for (let d = 0; d < expectedShells.length; d++) {
    assert(
      exactShells[d] === expectedShells[d],
      `TS exact cuspShell(${d})=${exactShells[d]} != ${expectedShells[d]}`,
    )
  }

  // Independent TS check of cumulative ball |B_D|, boundary fraction > 17/18 (D >= 1), and 24/N_D & 5^D/N_D < 1/13 (D >= 2)
  const exactBalls: number[] = []
  let cumBall = 0
  for (let d = 0; d <= 6; d++) {
    const nd = exactShells[d]!
    cumBall += nd
    exactBalls.push(cumBall)
    const bdyFrac = nd / cumBall
    if (d >= 1) {
      assert(bdyFrac > 17 / 18, `TS cusp D=${d} boundary_fraction=${bdyFrac} <= 17/18`)
    }
    if (d >= 2) {
      assert(24 / nd < 1 / 13, `TS cusp D=${d} 24/N_D=${24 / nd} >= 1/13`)
      assert(Math.pow(5, d) / nd < 1 / 13, `TS cusp D=${d} 5^D/N_D=${Math.pow(5, d) / nd} >= 1/13`)
    }
  }

  const b5 = resolveBenchmark5(art)
  assert(
    Array.isArray(b5.cusp_shells) && b5.cusp_shells.length >= 7,
    `cusp_shells must have length >= 7 (D=0..6), got ${String(b5.cusp_shells?.length)}`,
  )
  for (let d = 0; d <= 6; d++) {
    const row = b5.cusp_shells[d]!
    if (row.d !== undefined || row.depth !== undefined) {
      const rDepth = assertFinite(row.d ?? row.depth, `cusp_shells[${d}].depth`)
      assert(rDepth === d, `cusp_shells[${d}] depth=${rDepth} != ${d}`)
    }
    const rCount = extractShellCount(row, d)
    assert(
      rCount === exactShells[d],
      `cusp_shells[${d}] count=${rCount} != exact Steinberg cuspShell(${d})=${exactShells[d]}`,
    )
    if (row.ball_size !== undefined) {
      assert(
        assertFinite(row.ball_size, `cusp_shells[${d}].ball_size`) === exactBalls[d],
        `cusp_shells[${d}].ball_size=${row.ball_size} != ${exactBalls[d]}`,
      )
    }
    const bFrac = assertFinite(row.boundary_fraction, `cusp_shells[${d}].boundary_fraction`)
    assertNear(bFrac, exactShells[d]! / exactBalls[d]!, 1e-12, `cusp_shells[${d}].boundary_fraction`)
    const uBound = assertFinite(row.uniform_ratio_bound, `cusp_shells[${d}].uniform_ratio_bound`)
    assertNear(uBound, 24 / exactShells[d]!, 1e-12, `cusp_shells[${d}].uniform_ratio_bound`)
    if (d >= 1) {
      assert(bFrac > 17 / 18, `cusp_shells[${d}].boundary_fraction=${bFrac} <= 17/18`)
    }
    if (d >= 2) {
      assert(uBound > 0 && uBound < 1 / 13, `cusp_shells[${d}].uniform_ratio_bound=${uBound} not in (0, 1/13)`)
    }
  }

  assert(
    Array.isArray(b5.horosphere_cubes) && b5.horosphere_cubes.length >= 5,
    `horosphere_cubes must have length >= 5, got ${String(b5.horosphere_cubes?.length)}`,
  )
  let prevL = 0
  for (let i = 0; i < b5.horosphere_cubes.length; i++) {
    const row = b5.horosphere_cubes[i]!
    const side = extractCubeSide(row, i)
    assert(
      Number.isInteger(side) && side >= 2 && side <= 32,
      `horosphere_cubes[${i}] side=${side} must be integer in [2, 32]`,
    )
    assert(side > prevL, `horosphere_cubes side lengths must strictly increase (${side} <= ${prevL})`)
    prevL = side
    if (row.volume !== undefined) {
      assert(assertFinite(row.volume, `horosphere_cubes[${i}].volume`) === side * side * side, `cube L=${side} volume`)
    }
    if (row.surface !== undefined) {
      assert(assertFinite(row.surface, `horosphere_cubes[${i}].surface`) === 6 * side * side, `cube L=${side} surface`)
    }
    if (row.bisection_cut !== undefined) {
      assert(
        assertFinite(row.bisection_cut, `horosphere_cubes[${i}].bisection_cut`) === side * side,
        `cube L=${side} bisection_cut`,
      )
    }
    const s2c = assertFinite(row.surface_to_cut_ratio, `horosphere_cubes[${i}].surface_to_cut_ratio`)
    const s2v = assertFinite(row.surface_to_volume, `horosphere_cubes[${i}].surface_to_volume`)
    assertNear(s2c, 6.0, 1e-12, `horosphere_cubes[L=${side}].surface_to_cut_ratio`)
    assertNear(s2v, 6.0 / side, 1e-12, `horosphere_cubes[L=${side}].surface_to_volume`)
  }
  assert(
    extractCubeSide(b5.horosphere_cubes[0]!, 0) === 2 &&
      extractCubeSide(b5.horosphere_cubes[b5.horosphere_cubes.length - 1]!, b5.horosphere_cubes.length - 1) === 32,
    'horosphere_cubes must span L = 2..32',
  )

  const qec = b5.code_24_1_8_erasure_checks
  assert(qec && typeof qec === 'object', 'missing code_24_1_8_erasure_checks')
  const wt7Samples = assertFinite(qec.checked_wt7_samples, 'checked_wt7_samples')
  const wt7Zero = assertFinite(qec.wt7_zero_leakage_count, 'wt7_zero_leakage_count')
  const wt8Found = assertBool(
    qec.wt8_nonzero_leakage_witness_found,
    'wt8_nonzero_leakage_witness_found',
  )
  assert(wt7Samples >= 100, `checked_wt7_samples=${wt7Samples} must be >= 100`)
  assert(
    wt7Zero === wt7Samples,
    `wt7_zero_leakage_count=${wt7Zero} !== checked_wt7_samples=${wt7Samples}`,
  )
  assert(wt8Found === true, 'wt8_nonzero_leakage_witness_found must be true')

  recordGate(
    'EUB-G5',
    'Tier A/B',
    'Hyperbolic {3,4,3,4} boundary dominance vs {4,3,4} horosphere vs [[24,1,8]]_3 QEC shielding',
    true,
    `cusp D=0..6 exact [1,18,330,6034,110298,2016114,36851978] (bdy>17/18, ratio<1/13 for D>=2), {4,3,4} cubes(${b5.horosphere_cubes.length} sizes L=2..32, s/cut=6.0 exact, s/V=6/L), [[24,1,8]]_3 wt7=${wt7Zero}/${wt7Samples} zero-leak + wt8 witness`,
    t0,
  )
}

// =================================================================================================
// EUB-G6: BARE-U DYNAMICAL PERSISTENCE & COMMUTANT DRIFT
// =================================================================================================

function givens4Complex(
  p: number,
  q: number,
  theta: number,
  phi: number,
): C2[] {
  const u = cMatIdentity(4)
  const c = Math.cos(theta)
  const s = Math.sin(theta)
  const ep: C2 = [Math.cos(phi), Math.sin(phi)]
  const em: C2 = [Math.cos(phi), -Math.sin(phi)]
  u[p * 4 + p] = [c, 0]
  u[q * 4 + q] = [c, 0]
  u[p * 4 + q] = cScale(ep, -s)
  u[q * 4 + p] = cScale(em, s)
  return u
}

function gate6BareUDynamicalPersistence(art: RustArtifact): void {
  const t0 = performance.now()

  // Independent 4x4 complex unitary Frobenius commutator escape identity & T = 1..10 drift check
  const uMat = cMatMul(
    4,
    cMatMul(4, givens4Complex(0, 1, 0.37, 0.61), givens4Complex(1, 2, 0.53, -0.43)),
    cMatMul(4, givens4Complex(2, 3, 0.29, 0.83), givens4Complex(0, 3, 0.41, -0.71)),
  )
  const wRot = cMatMul(4, givens4Complex(0, 2, 0.47, 0.59), givens4Complex(1, 3, 0.63, -0.31))
  const pDiag = cMatZero(4)
  pDiag[0] = [1, 0]
  pDiag[5] = [1, 0]
  const pProj = cMatMul(4, cMatMul(4, wRot, pDiag), cMatDag(4, wRot))
  const qProj = cMatSub(4, cMatIdentity(4), pProj)

  // Verify unitarity of U and projector axioms P^2 = P = P^H
  assert(
    Math.sqrt(cMatFrobSq(4, cMatSub(4, cMatMul(4, cMatDag(4, uMat), uMat), cMatIdentity(4)))) <
      1e-13,
    'TS 4x4 U not unitary',
  )
  assert(
    Math.sqrt(cMatFrobSq(4, cMatSub(4, cMatMul(4, pProj, pProj), pProj))) < 1e-13,
    'TS 4x4 P not idempotent',
  )

  const evalCommEscape = (uPow: readonly C2[]): { readonly frobNorm: number; readonly escape: number; readonly idErr: number } => {
    const comm = cMatSub(4, cMatMul(4, uPow, pProj), cMatMul(4, pProj, uPow))
    const lhs = cMatFrobSq(4, comm)
    const rhsMat = cMatMul(4, cMatMul(4, pProj, uPow), cMatMul(4, qProj, cMatDag(4, uPow)))
    const rhsTr = cMatTrace(4, rhsMat)
    assertNear(rhsTr[1], 0, 1e-13, 'TS Tr(P U (I-P) U^H) imag')
    const rhs = 2 * rhsTr[0]
    const idErr = Math.abs(lhs - rhs)
    assert(idErr < 1e-13, `TS commutator escape identity error=${idErr}`)
    return { frobNorm: Math.sqrt(lhs), escape: rhsTr[0], idErr }
  }

  let uCur = cMatIdentity(4)
  let baseFrob = 0
  let baseEsc = 0
  let tsMaxIdErr = 0
  for (let step = 1; step <= 10; step++) {
    uCur = cMatMul(4, uCur, uMat)
    const res = evalCommEscape(uCur)
    if (res.idErr > tsMaxIdErr) tsMaxIdErr = res.idErr
    if (step === 1) {
      baseFrob = res.frobNorm
      baseEsc = res.escape
      assert(baseFrob > 0.1, 'TS non-commuting test unitary must have nonzero commutator')
    } else {
      assert(
        res.frobNorm <= step * baseFrob + 1e-12,
        `TS subadditive drift violated at T=${step}: ${res.frobNorm} > ${step * baseFrob}`,
      )
      assert(
        res.escape <= step * step * baseEsc + 1e-12,
        `TS quadratic escape bound violated at T=${step}: ${res.escape} > ${step * step * baseEsc}`,
      )
    }
  }

  // Exact commuting DFS control: block-diagonal in W basis => 0 escape for all T = 1..10
  const uBlockDiag = cMatMul(4, givens4Complex(0, 1, 0.77, 0.25), givens4Complex(2, 3, 0.91, -0.55))
  const uComm = cMatMul(4, cMatMul(4, wRot, uBlockDiag), cMatDag(4, wRot))
  let uCommPow = cMatIdentity(4)
  for (let step = 1; step <= 10; step++) {
    uCommPow = cMatMul(4, uCommPow, uComm)
    const res = evalCommEscape(uCommPow)
    assert(res.escape < 1e-14, `TS exact commuting DFS leaked at T=${step}: ${res.escape}`)
  }

  // Audit Rust benchmark_6_bare_u_persistence (independent numerical verification, never trusting booleans alone)
  const b6 = art.benchmark_6_bare_u_persistence
  assert(b6 && typeof b6 === 'object', 'missing benchmark_6_bare_u_persistence')
  const commErr = assertFinite(b6.commutant_identity_max_err, 'commutant_identity_max_err')
  assert(commErr >= 0 && commErr < 1e-11, `commutant_identity_max_err=${commErr} >= 1e-11`)
  assert(
    Array.isArray(b6.t_beat_drift_sweep) && b6.t_beat_drift_sweep.length >= 10,
    `t_beat_drift_sweep must have length >= 10, got ${String(b6.t_beat_drift_sweep?.length)}`,
  )
  const baseDriftNorm = assertFinite(
    b6.t_beat_drift_sweep[0]!.actual_frob_norm,
    't_beat_drift_sweep[0].actual_frob_norm',
  )
  assert(baseDriftNorm > 0, `t_beat_drift_sweep[0].actual_frob_norm=${baseDriftNorm} must be > 0`)
  for (let i = 0; i < b6.t_beat_drift_sweep.length; i++) {
    const row = b6.t_beat_drift_sweep[i]!
    const stepT = assertFinite(row.t, `t_beat_drift_sweep[${i}].t`)
    const actualNorm = assertFinite(row.actual_frob_norm, `t_beat_drift_sweep[${i}].actual_frob_norm`)
    const linBound = assertFinite(row.linear_bound, `t_beat_drift_sweep[${i}].linear_bound`)
    assert(stepT === i + 1, `t_beat_drift_sweep[${i}].t=${stepT} !== ${i + 1}`)
    assert(actualNorm >= 0, `t_beat_drift_sweep[${i}].actual_frob_norm negative: ${actualNorm}`)
    assertNear(
      linBound,
      stepT * baseDriftNorm,
      1e-11,
      `t_beat_drift_sweep[${i}].linear_bound vs t * ||[U,P]||_F`,
    )
    assert(
      actualNorm <= linBound + 1e-12,
      `t_beat_drift_sweep[${i}] violated linear bound: ${actualNorm} > ${linBound}`,
    )
    assert(
      assertBool(row.bound_holds, `t_beat_drift_sweep[${i}].bound_holds`) === true,
      `t_beat_drift_sweep[${i}].bound_holds must be true`,
    )
  }

  const mMeetEsc = assertFinite(b6.m_meet_dfs_escape_rate, 'm_meet_dfs_escape_rate')
  const mPairEsc = assertFinite(b6.m_pair_code_escape_rate, 'm_pair_code_escape_rate')
  const broken = assertFinite(b6.m_pair_syndrome_broken_of_23, 'm_pair_syndrome_broken_of_23')
  const decays = assertBool(b6.passive_dispersion_decays, 'passive_dispersion_decays')
  assert(mMeetEsc >= 0 && mMeetEsc < 1e-11, `m_meet_dfs_escape_rate=${mMeetEsc} >= 1e-11`)
  assert(mPairEsc >= 0 && mPairEsc < 1e-11, `m_pair_code_escape_rate=${mPairEsc} >= 1e-11`)
  assert(broken === 18, `m_pair_syndrome_broken_of_23=${broken} !== 18`)

  // Independently verify passive dispersion cohesion decay from JSON trace
  assert(
    Array.isArray(b6.bare_u_passive_dispersion_cohesion) &&
      b6.bare_u_passive_dispersion_cohesion.length >= 9,
    `bare_u_passive_dispersion_cohesion must have length >= 9, got ${String(b6.bare_u_passive_dispersion_cohesion?.length)}`,
  )
  for (let i = 0; i < b6.bare_u_passive_dispersion_cohesion.length; i++) {
    const pt = b6.bare_u_passive_dispersion_cohesion[i]!
    const stepT = assertFinite(pt.t, `bare_u_passive_dispersion_cohesion[${i}].t`)
    const coh = assertFinite(pt.cohesion, `bare_u_passive_dispersion_cohesion[${i}].cohesion`)
    assert(stepT === i, `bare_u_passive_dispersion_cohesion[${i}].t=${stepT} !== ${i}`)
    assert(coh >= 0 && coh <= 1 + 1e-12, `cohesion[${i}]=${coh} out of [0,1]`)
  }
  const c0 = b6.bare_u_passive_dispersion_cohesion[0]!.cohesion
  const cLast =
    b6.bare_u_passive_dispersion_cohesion[b6.bare_u_passive_dispersion_cohesion.length - 1]!
      .cohesion
  assertNear(c0, 1.0, 1e-12, 'bare_u_passive_dispersion_cohesion[0].cohesion')
  assert(
    cLast < 0.25 * c0,
    `bare_u_passive_dispersion_cohesion failed to decay: c_last=${cLast} >= 0.25 * c0=${0.25 * c0}`,
  )
  assert(decays === true, 'passive_dispersion_decays must be true')

  recordGate(
    'EUB-G6',
    'Tier A/B',
    'Bare-U dynamical persistence, Frobenius commutator escape & T-beat drift audit',
    true,
    `TS 4x4 idErr=${tsMaxIdErr.toExponential(1)}, T=1..10 drift+DFS exact; Rust idErr=${commErr.toExponential(1)}, ${b6.t_beat_drift_sweep.length} drift steps numerically verified, M_meet=${mMeetEsc.toExponential(1)}, M_pair(s=0)=${mPairEsc.toExponential(1)}, M_pair global broken=${broken}/23, dispersion ${c0.toFixed(2)}->${cLast.toFixed(4)}`,
    t0,
  )
}

// =================================================================================================
// EUB-G7: STATIC LEAN 4 + RUST + HYGIENE AUDIT & RESOURCE BOUNDS
// =================================================================================================

/**
 * String-aware Lean 4 comment stripper: strips line comments (`-- ...`) and nested block
 * comments (`/- ... -/`) while neutralizing string literals (`"..."`) so comment markers or
 * keywords inside strings neither corrupt comment nesting nor trigger false positives.
 */
function stripLeanCommentsStringAware(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  while (i < src.length) {
    const c = src[i]!
    const next = i + 1 < src.length ? src[i + 1]! : ''

    if (blockDepth === 0 && c === '"') {
      out += '""'
      i++
      while (i < src.length) {
        const sc = src[i]!
        if (sc === '\\') {
          i += 2
          continue
        }
        if (sc === '"') {
          i++
          break
        }
        i++
      }
      continue
    }

    if (blockDepth === 0 && c === '-' && next === '-') {
      while (i < src.length && src[i] !== '\n') i++
      continue
    }

    if (c === '/' && next === '-') {
      blockDepth++
      i += 2
      continue
    }

    if (blockDepth > 0 && c === '-' && next === '/') {
      blockDepth--
      i += 2
      continue
    }

    if (blockDepth === 0) {
      out += c
    }
    i++
  }
  assert(blockDepth === 0, `Unclosed Lean block comment detected (depth=${blockDepth})`)
  return out
}

function stripRustCommentsStringAware(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  while (i < src.length) {
    const c = src[i]!
    const next = i + 1 < src.length ? src[i + 1]! : ''

    if (blockDepth === 0 && c === "'") {
      if (next === '\\' && i + 3 < src.length && src[i + 3] === "'") {
        out += "' '"
        i += 4
        continue
      }
      if (next !== "'" && i + 2 < src.length && src[i + 2] === "'") {
        out += "' '"
        i += 3
        continue
      }
    }

    if (blockDepth === 0 && c === 'r' && (next === '"' || next === '#')) {
      let hashes = 0
      let j = i + 1
      while (j < src.length && src[j] === '#') {
        hashes++
        j++
      }
      if (j < src.length && src[j] === '"') {
        out += '""'
        j++
        const closer = '"' + '#'.repeat(hashes)
        const closeIdx = src.indexOf(closer, j)
        assert(closeIdx !== -1, 'Unclosed Rust raw string literal detected')
        i = closeIdx + closer.length
        continue
      }
    }

    if (blockDepth === 0 && c === '"') {
      out += '""'
      i++
      while (i < src.length) {
        const sc = src[i]!
        if (sc === '\\') {
          i += 2
          continue
        }
        if (sc === '"') {
          i++
          break
        }
        i++
      }
      continue
    }

    if (blockDepth === 0 && c === '/' && next === '/') {
      while (i < src.length && src[i] !== '\n') i++
      continue
    }

    if (c === '/' && next === '*') {
      blockDepth++
      i += 2
      continue
    }

    if (blockDepth > 0 && c === '*' && next === '/') {
      blockDepth--
      i += 2
      continue
    }

    if (blockDepth === 0) {
      out += c
    }
    i++
  }
  assert(blockDepth === 0, `Unclosed Rust block comment detected (depth=${blockDepth})`)
  return out
}

function assertZeroCargoDependencies(cargoRaw: string): void {
  const lines = cargoRaw.split(/\r?\n/)
  let inDeps = false
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i]!.replace(/#.*$/, '').trim()
    if (trimmed.length === 0) continue
    if (/^\[.+\]$/.test(trimmed)) {
      inDeps = /^\[(?:dev-|build-)?dependencies(?:\..+)?\]$/.test(trimmed)
      continue
    }
    if (inDeps) {
      assert(false, `External Rust dependency forbidden in Cargo.toml line ${i + 1}: ${trimmed}`)
    }
  }
}

function gate7StaticLeanRustHygiene(rawArtifact: string, artifactPath: string): void {
  const t0 = performance.now()

  assert(
    existsSync(LEAN_MODULE_PATH) && statSync(LEAN_MODULE_PATH).isFile(),
    `Missing Lean module file: ${LEAN_MODULE_PATH}`,
  )
  const leanRaw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const leanCode = stripLeanCommentsStringAware(leanRaw)

  const requiredTheorems = [
    'thm_eub_quantum_laminarity_from_ssa',
    'thm_eub_quantum_markov_blanket_petz_bound',
    'thm_eub_branch_resolved_unity_and_darwinism',
    'thm_eub_graded_unity_split_brain_and_nesting',
    'thm_eub_hyperbolic_boundary_dominance_and_escape',
    'thm_eub_unitary_commutant_escape_and_persistence',
    'thm_eub_bare_u_dynamical_dichotomy',
    'thm_eub_observer_independence_and_axiom_e_boundary',
  ] as const

  for (const thm of requiredTheorems) {
    const re = new RegExp(`\\btheorem\\s+${thm}\\b`)
    assert(re.test(leanCode), `Missing headline theorem in ExperientialUnityBoundary.lean: ${thm}`)
  }

  const forbiddenLean: readonly (readonly [string, RegExp])[] = [
    ['sorry', new RegExp('\\b' + 'sor' + 'ry\\b')],
    ['admit', new RegExp('\\b' + 'ad' + 'mit\\b')],
    ['axiom', new RegExp('^\\s*(?:private\\s+|protected\\s+)?' + 'axi' + 'om\\b', 'm')],
    ['native_decide', new RegExp('\\b' + 'native_' + 'decide\\b')],
    ['unsafe', new RegExp('\\b' + 'un' + 'safe\\b')],
    ['implemented_by', new RegExp('\\b' + 'implemented_' + 'by\\b')],
    ['open-classical', new RegExp('\\bopen\\s+' + 'Classical\\b')],
  ]
  for (const [label, re] of forbiddenLean) {
    assert(
      !re.test(leanCode),
      `Forbidden Lean construct '${label}' found in ExperientialUnityBoundary.lean`,
    )
  }

  assert(/set_option\s+autoImplicit\s+false/.test(leanCode), 'missing set_option autoImplicit false')
  assert(/namespace\s+Vibe\b/.test(leanCode), 'missing namespace Vibe in ExperientialUnityBoundary.lean')
  assert(/namespace\s+ExperientialUnityBoundary\b/.test(leanCode), 'missing namespace ExperientialUnityBoundary in ExperientialUnityBoundary.lean')

  assert(
    existsSync(CARGO_TOML_PATH) && statSync(CARGO_TOML_PATH).isFile(),
    `Missing Cargo.toml file: ${CARGO_TOML_PATH}`,
  )
  assert(
    existsSync(RUST_SOURCE_PATH) && statSync(RUST_SOURCE_PATH).isFile(),
    `Missing Rust source file: ${RUST_SOURCE_PATH}`,
  )
  const cargoRaw = readFileSync(CARGO_TOML_PATH, 'utf8')
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')

  assertZeroCargoDependencies(cargoRaw)
  const rustCode = stripRustCommentsStringAware(rustRaw)

  const forbiddenRustPrng: readonly (readonly [string, RegExp])[] = [
    ['rand-crate', new RegExp('\\b' + 'ra' + 'nd\\b')],
    ['system-time', new RegExp('\\bSystem' + 'Time\\b')],
    ['thread-rng', new RegExp('thread_' + 'rng')],
    ['splitmix', new RegExp('Split' + 'Mix', 'i')],
    ['xorshift', new RegExp('Xor' + 'Shift', 'i')],
    ['next-u64', new RegExp('next_' + 'u64')],
  ]
  for (const [label, re] of forbiddenRustPrng) {
    assert(!re.test(rustCode), `Forbidden PRNG/time token (${label}) found in Rust src/main.rs`)
  }

  // Open-source private-token & timeless-naming scan across Lean, Rust, Cargo, Verifier, JSON & Note
  const hygienePatterns: readonly (readonly [string, RegExp])[] = [
    ['private-host-arm', new RegExp('\\b' + 'M' + '3' + '\\b')],
    ['private-host-mb', new RegExp('Mac' + 'Book', 'i')],
    ['private-host-mini', new RegExp('mac-' + 'mini', 'i')],
    ['private-mdns', new RegExp('\\.' + 'local\\b')],
    ['private-abs-home', new RegExp('/' + 'Us' + 'ers/')],
    ['private-note-proj', new RegExp('note/' + 'proj' + 'ect')],
    ['private-cloud-node', new RegExp('\\bdrop' + 'let\\b', 'i')],
    ['private-dev-box', new RegExp('\\blap' + 'top\\b', 'i')],
    ['private-worktree', new RegExp('\\.work' + 'tree/')],
    ['private-parent-ws', new RegExp('base/' + 'crew/')],
    ['forbidden-cwd', new RegExp('process\\.' + 'cwd\\(')],
    ['forbidden-prng-ts', new RegExp('Math\\.' + 'random\\(')],
    ['timeless-frontier-num', new RegExp('fron' + 'tier\\d+', 'i')],
    ['timeless-dash-p', new RegExp('-p' + '\\d+-', 'i')],
    ['timeless-short-f', new RegExp('\\bf1' + '\\d\\b', 'i')],
    ['timeless-phase-num', new RegExp('\\bPha' + 'se\\s*1\\d\\b', 'i')],
    ['timeless-track-num', new RegExp('\\bTra' + 'ck\\s*1\\d[A-H]?\\b', 'i')],
    ['timeless-wp-tag', new RegExp('\\bW' + 'P-\\d+', 'i')],
    ['allcaps-brand', new RegExp('\\bVI' + 'BE\\b')],
  ]

  const scannedFiles: [string, string][] = [
    ['ExperientialUnityBoundary.lean', leanRaw],
    ['experiential-unity-boundary-rust/src/main.rs', rustRaw],
    ['experiential-unity-boundary-rust/Cargo.toml', cargoRaw],
    ['test/verify/experiential-unity-boundary.ts', verifierRaw],
    [artifactPath, rawArtifact],
  ]
  if (existsSync(NOTE_DOC_PATH) && statSync(NOTE_DOC_PATH).isFile()) {
    scannedFiles.push(['note/experiential-unity-boundary.md', readFileSync(NOTE_DOC_PATH, 'utf8')])
  }

  for (const [fileLabel, content] of scannedFiles) {
    for (const [tokenLabel, re] of hygienePatterns) {
      assert(
        !re.test(content),
        `Open-source / timeless hygiene violation (${tokenLabel}) detected in ${fileLabel}`,
      )
    }
  }

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  const rssMb = rssBytes / (1024 * 1024)
  assert(wallMs < MAX_WALL_MS, `verifier wall time ${wallMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `verifier RSS ${rssMb.toFixed(1)} MB exceeded 128 MB`)

  recordGate(
    'EUB-G7',
    'Tier A/C',
    'Static Lean 4 (8 theorems) + zero-dep/zero-PRNG Rust + timeless & open-source hygiene audit',
    true,
    `8/8 headline theorems verified, 0 forbidden Lean constructs, 0 external Cargo deps, 0 PRNG tokens in Rust, 0 private/timeless leaks across ${scannedFiles.length} files, wall=${wallMs.toFixed(0)} ms (<5000 ms), RSS=${rssMb.toFixed(1)} MB (<128 MB)`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson } = loadRustArtifactFailClosed(cliOpts)

gate1QuantumLaminarity(rustArtifact)
gate2PetzQuantumMarkovBlanket(rustArtifact)
gate3BranchResolvedDarwinism(rustArtifact)
gate4GradedUnityAndSplitBrain(rustArtifact)
gate5HyperbolicVsHorosphereQec(rustArtifact)
gate6BareUDynamicalPersistence(rustArtifact)
gate7StaticLeanRustHygiene(rawRustJson, cliOpts.rustJsonPath)

const totalMs = performance.now() - START_MS
const mem = process.memoryUsage()
const peakRssMb = Math.max(mem.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const heapMb = mem.heapUsed / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length

console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (experiential-unity-boundary / mode=${rustArtifact.mode}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number(heapMb.toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
  suite: 'experiential-unity-boundary',
  mode: rustArtifact.mode,
  gatesPassed: passedCount,
  gatesTotal: GATES.length,
}
console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
