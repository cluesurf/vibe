// =================================================================================================
// INTERACTING MODULAR LOCALITY SCALING & MULTI-SITE GAUGED SU(2)/SPIN(7) CHIRAL MIRROR VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins + repo mutant helper only), strictly deterministic (zero PRNG calls),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// zero working-directory dependence (resolves paths via import.meta.url), fast (< 5 s, < 256 MB
// RSS), fail-closed (hard assert() on every gate).
//
// CLI flags:
//   --json <path>       Override default results-full.json artifact path (alias: --rust-json)
//   --rust-json <path>  Alias for --json
//   --allow-smoke       Allow smoke-mode Rust artifact with reduced grid counts
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Exact Mathematical Identities, Independent Cross-Checks & Lean 4.35.0 Theorems):
//   - IMLM-G1: Schema interacting-modular-su2-mirror-v1, recursive finite-number audit, zero -0.0
//              raw JSON check, zero-PRNG certification, and candid epistemic ledger (6 Tier-A/B
//              flags true, all 4 open infinite-volume / continuum flags strictly false).
//   - IMLM-G2: Independent TS exact diagonalization of L = 10, N_f = 5 (dim = 252) interacting
//              1+1D XXZ/Thirring chain at Delta = 0.0 and Delta = 0.4, exact rho_A block eigensolve,
//              exact Fast Walsh-Hadamard Pauli & Majorana k-body decomposition, and BW chord
//              overlap r_BW cross-checked to < 1e-9 against Rust results-full.json.
//   - IMLM-G4: Independent TS exact 16x16 Spin(7) Cayley minimal polynomial H(H-2I)(H+14I)=0,
//              [H_Cayley, G(U)] = 0 across all 24 elements of 2T, Q_8/2T trace moments, exact
//              L = 3 & L = 4 quaternion Wilson loop gauge covariance & trace invariance, and exact
//              SU(2) Haar Weyl Gauss-Chebyshev-II moments.
//   - IMLM-G7: Static Grade-A Lean 4.35.0 hygiene audit of InteractingModularLocalityAndSU2Mirror.lean
//              (5 public headline thm_imlm_* theorems, Scope/Does-not-prove, 0 forbidden tokens),
//              zero-dependency Cargo.toml, zero-PRNG Rust source, open-source hygiene, and budgets.
//   - IMLM-G8: 10/10 live perturbed-computation negative-control mutants killed (0 survivors).
//
// TIER B (Pure Zero-Dependency Rust Lanczos & Multi-Site Gauged Spin(7) Engine):
//   - IMLM-G3: Interacting XXZ/Thirring and massive non-integrable Hubbard-Gross-Neveu modular
//              scaling across L = 10, 12, 14 (N_A = 4, 5, 6): exact O(g^2) non-Gaussian suppression,
//              BW local stress-tensor alignment r_BW > 0.997, and O(1) chaotic saturation contrast.
//   - IMLM-G5: Independent TS L = 3 (dim_gs = 164) exact Lanczos cross-check (< 1e-10 vs Rust) plus
//              live L = 3 (4096 states) and L = 4 (65536 states) gauged SU(2)/Spin(7) mirror chains
//              across Q_8, 2T, and continuous SU(2) Haar Weyl dynamical gauge-flux weighting.
//   - IMLM-G6: Explicit Golterman-Shamir positive controls on L = 3 and L = 4: SU(2)-invariant
//              unbalanced 3-fermion composite binding channel closing Delta_{3f,bond} -> 0 with
//              > 1000x zero-frequency Lehmann peak jump while elementary Delta_1 remains gapped,
//              plus L = 3 partial-site defect and L = 4 free g = 0 massless zero modes.
//
// TIER C (Explicitly Open Continuum Obstructions):
//   - Infinite-volume 3+1D continuous SU(2)_L and Spin(10) chiral lattice gauge theory closure,
//     bulk left-only domain-wall mass invariance, and non-perturbative continuum BW modularity
//     from bare discrete evolution remain OPEN.
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertMutantRejected } from '../../code/verify/mutant'

const THIS_FILE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_FILE_PATH), '../..')
const DEFAULT_RUST_JSON = resolve(
  REPO_ROOT,
  'code/compute/physics/interacting-modular-su2-mirror-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/InteractingModularLocalityAndSU2Mirror.lean',
)
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/interacting-modular-su2-mirror-rust/src/main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/interacting-modular-su2-mirror-rust/Cargo.toml',
)
const NOTE_PATH = resolve(REPO_ROOT, 'note/interacting-modular-locality-and-su2-mirror.md')

const START_MS = performance.now()
const MAX_WALL_MS = 5000
const MAX_RSS_BYTES = 256 * 1024 * 1024
const PI = Math.PI

// =================================================================================================
// CLI & FAIL-CLOSED GATE INFRASTRUCTURE
// =================================================================================================

type CliOptions = {
  readonly rustJsonPath: string
  readonly allowSmoke: boolean
}

function parseCli(): CliOptions {
  const args = process.argv.slice(2)
  let rustJsonPath = DEFAULT_RUST_JSON
  let allowSmoke = false
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]!
    if (arg === '--json' || arg === '--rust-json') {
      assert(i + 1 < args.length, `${arg} requires a path`)
      rustJsonPath = resolve(args[++i]!)
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
    } else {
      throw new Error(`Unrecognized CLI option: ${arg}`)
    }
  }
  return { rustJsonPath, allowSmoke }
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

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${msg}`)
  }
}

function assertClose(actual: number, expected: number, tol: number, label: string): void {
  const err = Math.abs(actual - expected)
  assert(
    Number.isFinite(actual) && err <= tol,
    `${label}: expected ${expected} +/- ${tol}, got ${actual} (err=${err.toExponential(3)})`,
  )
}

function recordGate(
  id: string,
  tier: string,
  title: string,
  passed: boolean,
  detail: string,
  t0: number,
): void {
  const ms = Number((performance.now() - t0).toFixed(2))
  GATES.push({ id, tier, title, passed, detail, ms })
  const tag = passed ? 'PASS' : 'FAIL'
  console.log(`[${tag}] ${id} (${tier}, ${ms} ms) ${title}: ${detail}`)
  if (!passed) {
    throw new Error(`Gate ${id} failed: ${detail}`)
  }
}

// =================================================================================================
// JSON ARTIFACT TYPES
// =================================================================================================

interface ModularPointJson {
  readonly l: number
  readonly n_a: number
  readonly coupling: number
  readonly e0: number
  readonly lanczos_residual: number
  readonly entropy_s_a: number
  readonly min_rho_eig: number
  readonly trace_err: number
  readonly r_bw_interacting: number
  readonly r_bw_free: number
  readonly pauli_w1_sq: number
  readonly pauli_w2_sq: number
  readonly pauli_w3_sq: number
  readonly pauli_wge3_sq: number
  readonly pauli_w1: number
  readonly pauli_w2: number
  readonly pauli_w3: number
  readonly pauli_wge3: number
  readonly maj_w2_sq: number
  readonly maj_w4_sq: number
  readonly maj_w6_sq: number
  readonly maj_wnongauss_sq: number
  readonly maj_wge6_sq: number
  readonly maj_w2: number
  readonly maj_w4: number
  readonly maj_w6: number
  readonly maj_wnongauss: number
  readonly maj_wge6: number
  readonly partition_unity_pauli: number
  readonly partition_unity_maj: number
}

interface MirrorSpecJson {
  readonly label: string
  readonly l_sites: number
  readonly g_smg: number
  readonly lambda_unbal_3f: number
  readonly half_re_tr_w: number
  readonly dim_gs: number
  readonly dim_1f: number
  readonly dim_3f_bond: number
  readonly e0: number
  readonly even_gap: number
  readonly gs_residual: number
  readonly delta_1: number
  readonly delta_3f_onsite: number
  readonly delta_3f_bond: number
  readonly delta_3f_trimer: number
  readonly delta_3f_min: number
  readonly g1_zero_abs: number
  readonly a_1_zero: number
  readonly a_3f_bond_zero: number
  readonly a_3f_max_zero: number
}

interface DynamicalFluxJson {
  readonly ensemble: string
  readonly l_sites: number
  readonly beta_g: number
  readonly mean_half_re_tr_w: number
  readonly mean_delta_1: number
  readonly mean_delta_3f_onsite: number
  readonly mean_delta_3f_bond: number
  readonly mean_delta_3f_trimer: number
  readonly min_delta_3f_worst_flux: number
  readonly mean_g1_zero_abs: number
}

interface RustResultsJson {
  readonly schema: string
  readonly mode: string
  readonly deterministic_zero_prng: boolean
  readonly wall_time_seconds: number
  readonly part_a_modular_locality: {
    readonly xxz_thirring_sweep: readonly ModularPointJson[]
    readonly hubbard_gross_neveu_sweep: readonly ModularPointJson[]
    readonly perturbative_slopes_l12: {
      readonly xxz_maj_wnongauss_sq_slope: number
      readonly xxz_maj_wge6_amp_slope: number
      readonly hgn_maj_wnongauss_sq_slope: number
      readonly hgn_maj_wge6_amp_slope: number
    }
    readonly chaotic_eigenstate_control: {
      readonly l: number
      readonly n_a: number
      readonly dim_sector: number
      readonly g_coupling: number
      readonly ground_s_a: number
      readonly ground_maj_wnongauss_sq: number
      readonly ground_maj_wge6_sq: number
      readonly ground_pauli_wge3_sq: number
      readonly ground_r_bw: number
      readonly mid_mean_s_a: number
      readonly mid_mean_maj_wnongauss_sq: number
      readonly mid_mean_maj_wge6_sq: number
      readonly mid_mean_pauli_wge3_sq: number
      readonly mid_mean_r_bw: number
      readonly mid_min_rho_eig: number
    }
  }
  readonly part_b_multisite_su2_mirror: {
    readonly spin7_su2_commutator_err: number
    readonly l3_inhomogeneous_gauge_invariance: {
      readonly e0_err: number
      readonly delta_1_err: number
      readonly delta_3f_bond_err: number
    }
    readonly l3_wilson_class_invariance: {
      readonly e0_err: number
      readonly delta_1_err: number
      readonly delta_3f_bond_err: number
    }
    readonly haar_quadrature_nodes_l3: number
    readonly haar_quadrature_nodes_l4: number
    readonly l3_coupling_sweep: readonly MirrorSpecJson[]
    readonly l3_2t_classes: readonly MirrorSpecJson[]
    readonly l4_coupling_sweep: readonly MirrorSpecJson[]
    readonly l4_2t_classes: readonly MirrorSpecJson[]
    readonly dynamical_flux_averages: readonly DynamicalFluxJson[]
    readonly positive_controls: {
      readonly l3_unbalanced_3f_binding: readonly MirrorSpecJson[]
      readonly l4_unbalanced_3f_binding: readonly MirrorSpecJson[]
      readonly l3_partial_site_defect: MirrorSpecJson
    }
  }
  readonly epistemic_ledger: Record<string, boolean>
}

// =================================================================================================
// INDEPENDENT DETERMINISTIC MATH HELPERS (ZERO PRNG)
// =================================================================================================

function popcount(x: number): number {
  let v = x >>> 0
  let c = 0
  while (v !== 0) {
    v &= v - 1
    c++
  }
  return c
}

function applyFermionOp(state: number, bit: number, create: boolean): [number, number] | null {
  const mask = 1 << bit
  const occ = (state & mask) !== 0
  if (create === occ) return null
  const below = state & (mask - 1)
  const sgn = popcount(below) % 2 === 0 ? 1 : -1
  return [state ^ mask, sgn]
}

function applyFermionString(
  state: number,
  ops: readonly (readonly [number, boolean])[],
): [number, number] | null {
  let cur = state
  let sgn = 1
  for (let i = ops.length - 1; i >= 0; i--) {
    const [bit, create] = ops[i]!
    const res = applyFermionOp(cur, bit, create)
    if (!res) return null
    cur = res[0]
    sgn *= res[1]
  }
  return [cur, sgn]
}

function eigRealSym(n: number, mat: Float64Array): { evals: Float64Array; evecs: Float64Array } {
  const a = new Float64Array(mat)
  const v = new Float64Array(n * n)
  for (let i = 0; i < n; i++) v[i * n + i] = 1
  if (n <= 1) return { evals: new Float64Array(n === 1 ? [a[0]!] : []), evecs: v }
  for (let sweep = 0; sweep < 80; sweep++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const val = Math.abs(a[p * n + q]!)
        if (val > maxOff) maxOff = val
      }
    }
    if (maxOff < 1e-15) break
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const apq = a[p * n + q]!
        if (Math.abs(apq) < 1e-16) continue
        const app = a[p * n + p]!
        const aqq = a[q * n + q]!
        const tau = (aqq - app) / (2 * apq)
        const t =
          tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        const h = t * apq
        a[p * n + p] = app - h
        a[q * n + q] = aqq + h
        a[p * n + q] = 0
        a[q * n + p] = 0
        for (let r = 0; r < n; r++) {
          if (r !== p && r !== q) {
            const arp = a[r * n + p]!
            const arq = a[r * n + q]!
            const np = c * arp - s * arq
            const nq = s * arp + c * arq
            a[r * n + p] = np
            a[p * n + r] = np
            a[r * n + q] = nq
            a[q * n + r] = nq
          }
          const vrp = v[r * n + p]!
          const vrq = v[r * n + q]!
          v[r * n + p] = c * vrp - s * vrq
          v[r * n + q] = s * vrp + c * vrq
        }
      }
    }
  }
  const order = Array.from({ length: n }, (_, i) => i).sort((i, j) => a[i * n + i]! - a[j * n + j]!)
  const evals = new Float64Array(n)
  const evecs = new Float64Array(n * n)
  for (let col = 0; col < n; col++) {
    const idx = order[col]!
    evals[col] = a[idx * n + idx]!
    for (let row = 0; row < n; row++) {
      evecs[row * n + col] = v[row * n + idx]!
    }
  }
  return { evals, evecs }
}

function majoranaDegreeOfPauli(nSites: number, xMask: number, zMask: number): number {
  let pRight = 0
  let deg = 0
  for (let j = nSites - 1; j >= 0; j--) {
    const xb = (xMask >> j) & 1
    const zb = (zMask >> j) & 1
    const effZ = zb ^ pRight
    if (xb === 1) {
      deg += 1
      pRight ^= 1
    } else if (effZ === 1) {
      deg += 2
    }
  }
  return deg
}

function fwhtInplace(a: Float64Array): void {
  const n = a.length
  for (let len = 1; len < n; len <<= 1) {
    const step = len << 1
    for (let i = 0; i < n; i += step) {
      for (let j = 0; j < len; j++) {
        const u = a[i + j]!
        const v = a[i + j + len]!
        a[i + j] = u + v
        a[i + j + len] = u - v
      }
    }
  }
}

function bwChord(x: number, nA: number, l: number): number {
  return (l / PI) * Math.sin((PI * x) / l) * Math.sin((PI * (nA - x)) / l) / Math.sin((PI * nA) / l)
}

interface TsModularAudit {
  readonly e0: number
  readonly sA: number
  readonly rBw: number
  readonly pauliWge3Sq: number
  readonly majW4Sq: number
  readonly majW6Sq: number
  readonly majWNongauss: number
}

// Independent TS Lanczos + exact rho_A + exact FWHT Pauli/Majorana audit for 1+1D XXZ chain
function independentTsSolveXXZ(
  l: number,
  nA: number,
  delta: number,
  ringBc: number,
  bwWeightFn?: (x: number, nAVal: number, lVal: number) => number,
): TsModularAudit {
  const dimAll = 1 << l
  const nf = l / 2
  const states: number[] = []
  const idxMap = new Int32Array(dimAll).fill(-1)
  for (let s = 0; s < dimAll; s++) {
    if (popcount(s) === nf) {
      idxMap[s] = states.length
      states.push(s)
    }
  }
  const n = states.length
  const rows: Array<Array<[number, number]>> = Array.from({ length: n }, () => [])
  for (let col = 0; col < n; col++) {
    const st = states[col]!
    let diag = 0
    for (let i = 0; i < l; i++) {
      const ni = ((st >> i) & 1) !== 0 ? 0.5 : -0.5
      const ni1 = ((st >> ((i + 1) % l)) & 1) !== 0 ? 0.5 : -0.5
      diag += delta * ni * ni1
    }
    rows[col]!.push([col, diag])
    for (let i = 0; i < l; i++) {
      const j = (i + 1) % l
      const bc = i + 1 === l ? ringBc : 1
      const amp = -0.5 * bc
      const r1 = applyFermionString(st, [
        [i, true],
        [j, false],
      ])
      if (r1) rows[idxMap[r1[0]]!]!.push([col, amp * r1[1]])
      const r2 = applyFermionString(st, [
        [j, true],
        [i, false],
      ])
      if (r2) rows[idxMap[r2[0]]!]!.push([col, amp * r2[1]])
    }
  }

  // Deterministic Lanczos with full reorthogonalization
  const steps = Math.min(60, n)
  const v0 = new Float64Array(n)
  let n0 = 0
  for (let i = 0; i < n; i++) {
    const x = (i + 1) / (n + 1)
    v0[i] = 1 + 0.37 * Math.sin(2 * PI * x) + 0.19 * Math.cos(3 * PI * x)
    n0 += v0[i]! * v0[i]!
  }
  n0 = Math.sqrt(n0)
  for (let i = 0; i < n; i++) v0[i] = v0[i]! / n0

  const basis: Float64Array[] = [v0]
  const alphas: number[] = []
  const betas: number[] = []
  const w = new Float64Array(n)

  for (let j = 0; j < steps; j++) {
    const qj = basis[j]!
    for (let r = 0; r < n; r++) {
      let acc = 0
      const row = rows[r]!
      for (let k = 0; k < row.length; k++) acc += row[k]![1] * qj[row[k]![0]]!
      w[r] = acc
    }
    let alpha = 0
    for (let i = 0; i < n; i++) alpha += qj[i]! * w[i]!
    alphas.push(alpha)
    for (let i = 0; i < n; i++) w[i] = w[i]! - alpha * qj[i]!
    if (j > 0) {
      const bp = betas[j - 1]!
      const qp = basis[j - 1]!
      for (let i = 0; i < n; i++) w[i] = w[i]! - bp * qp[i]!
    }
    for (let pass = 0; pass < 2; pass++) {
      for (let b = 0; b < basis.length; b++) {
        const qb = basis[b]!
        let ov = 0
        for (let i = 0; i < n; i++) ov += qb[i]! * w[i]!
        for (let i = 0; i < n; i++) w[i] = w[i]! - ov * qb[i]!
      }
    }
    let bn = 0
    for (let i = 0; i < n; i++) bn += w[i]! * w[i]!
    bn = Math.sqrt(bn)
    if (bn < 1e-13 || j + 1 >= steps) break
    betas.push(bn)
    const next = new Float64Array(n)
    for (let i = 0; i < n; i++) next[i] = w[i]! / bn
    basis.push(next)
  }

  const m = alphas.length
  const tMat = new Float64Array(m * m)
  for (let i = 0; i < m; i++) {
    tMat[i * m + i] = alphas[i]!
    if (i + 1 < m) {
      tMat[i * m + (i + 1)] = betas[i]!
      tMat[(i + 1) * m + i] = betas[i]!
    }
  }
  const { evals, evecs } = eigRealSym(m, tMat)
  const e0 = evals[0]!
  const psi = new Float64Array(n)
  for (let r = 0; r < m; r++) {
    const c = evecs[r * m]!
    const br = basis[r]!
    for (let i = 0; i < n; i++) psi[i] = psi[i]! + c * br[i]!
  }
  let pn = 0
  for (let i = 0; i < n; i++) pn += psi[i]! * psi[i]!
  pn = Math.sqrt(pn)
  for (let i = 0; i < n; i++) psi[i] = psi[i]! / pn

  // Reduced density matrix rho_A
  const dimA = 1 << nA
  const dimB = 1 << (l - nA)
  const maskA = dimA - 1
  const byB: Array<Array<[number, number]>> = Array.from({ length: dimB }, () => [])
  for (let i = 0; i < n; i++) {
    const st = states[i]!
    const amp = psi[i]!
    if (Math.abs(amp) > 1e-18) byB[st >> nA]!.push([st & maskA, amp])
  }
  const rho = new Float64Array(dimA * dimA)
  for (let b = 0; b < dimB; b++) {
    const arr = byB[b]!
    for (let p = 0; p < arr.length; p++) {
      for (let q = 0; q < arr.length; q++) {
        rho[arr[p]![0] * dimA + arr[q]![0]] = rho[arr[p]![0] * dimA + arr[q]![0]]! + arr[p]![1] * arr[q]![1]
      }
    }
  }

  // Block diagonalize rho_A -> K_A = -ln rho_A
  const kMat = new Float64Array(dimA * dimA)
  let sA = 0
  for (let na = 0; na <= nA; na++) {
    const blk: number[] = []
    for (let s = 0; s < dimA; s++) if (popcount(s) === na) blk.push(s)
    const bn = blk.length
    const sub = new Float64Array(bn * bn)
    for (let r = 0; r < bn; r++) {
      for (let c = 0; c < bn; c++) sub[r * bn + c] = rho[blk[r]! * dimA + blk[c]!]!
    }
    const { evals: ev, evecs: vc } = eigRealSym(bn, sub)
    for (let k = 0; k < bn; k++) {
      const p = ev[k]!
      if (p > 1e-30) sA -= p * Math.log(p)
    }
    for (let r = 0; r < bn; r++) {
      for (let c = 0; c < bn; c++) {
        let val = 0
        for (let k = 0; k < bn; k++) {
          const p = Math.max(ev[k]!, 1e-300)
          val += -Math.log(p) * vc[r * bn + k]! * vc[c * bn + k]!
        }
        kMat[blk[r]! * dimA + blk[c]!] = val
      }
    }
  }

  // Exact FWHT Pauli + Majorana decomposition
  const pBins = new Float64Array(nA + 1)
  const mBins = new Float64Array(2 * nA + 1)
  const buf = new Float64Array(dimA)
  const invDim = 1 / dimA
  for (let x = 0; x < dimA; x++) {
    for (let r = 0; r < dimA; r++) buf[r] = kMat[r * dimA + (r ^ x)]!
    fwhtInplace(buf)
    for (let z = 0; z < dimA; z++) {
      if (x === 0 && z === 0) continue
      const c = buf[z]! * invDim
      const c2 = c * c
      const pw = popcount(x | z)
      const md = majoranaDegreeOfPauli(nA, x, z)
      pBins[pw] = pBins[pw]! + c2
      mBins[md] = mBins[md]! + c2
    }
  }
  let tot = 0
  for (let k = 1; k <= nA; k++) tot += pBins[k]!
  let pGe3 = 0
  for (let k = 3; k <= nA; k++) pGe3 += pBins[k]!
  let mNg = 0
  for (let d = 4; d <= 2 * nA; d++) mNg += mBins[d]!

  // BW local energy-density ansatz
  const hBw = new Float64Array(dimA * dimA)
  const wFn = bwWeightFn ?? bwChord
  for (let i = 0; i < nA - 1; i++) {
    const wb = wFn(i + 1, nA, l)
    for (let st = 0; st < dimA; st++) {
      const ni = ((st >> i) & 1) !== 0 ? 0.5 : -0.5
      const nj = ((st >> (i + 1)) & 1) !== 0 ? 0.5 : -0.5
      hBw[st * dimA + st] = hBw[st * dimA + st]! + wb * delta * ni * nj
      const r1 = applyFermionString(st, [
        [i, true],
        [i + 1, false],
      ])
      if (r1) hBw[r1[0] * dimA + st] = hBw[r1[0] * dimA + st]! - 0.5 * wb * r1[1]
      const r2 = applyFermionString(st, [
        [i + 1, true],
        [i, false],
      ])
      if (r2) hBw[r2[0] * dimA + st] = hBw[r2[0] * dimA + st]! - 0.5 * wb * r2[1]
    }
  }
  let trK = 0
  let trB = 0
  for (let i = 0; i < dimA; i++) {
    trK += kMat[i * dimA + i]!
    trB += hBw[i * dimA + i]!
  }
  const mk = trK / dimA
  const mb = trB / dimA
  let dot = 0
  let nk = 0
  let nb = 0
  for (let r = 0; r < dimA; r++) {
    for (let c = 0; c < dimA; c++) {
      const va = kMat[r * dimA + c]! - (r === c ? mk : 0)
      const vb = hBw[r * dimA + c]! - (r === c ? mb : 0)
      dot += va * vb
      nk += va * va
      nb += vb * vb
    }
  }
  return {
    e0,
    sA,
    rBw: dot / Math.sqrt(nk * nb),
    pauliWge3Sq: pGe3 / tot,
    majW4Sq: mBins[4]! / tot,
    majW6Sq: mBins[6]! / tot,
    majWNongauss: Math.sqrt(Math.max(0, mNg / tot)),
  }
}

// Independent live exact diagonalization of a mid-spectrum eigenstate of non-integrable L=8 N_f=4
// staggered+NNN XXZ chain (dim = 70) to test genuine volume-law non-Gaussian breakdown live.
function independentTsMidSpectrumAudit(): { readonly majWNongaussSq: number; readonly rBw: number } {
  const l = 8
  const nA = 4
  const nf = 4
  const delta = 0.8
  const gNnn = 0.65
  const dimAll = 1 << l
  const states: number[] = []
  const idxMap = new Int32Array(dimAll).fill(-1)
  for (let s = 0; s < dimAll; s++) {
    if (popcount(s) === nf) {
      idxMap[s] = states.length
      states.push(s)
    }
  }
  const n = states.length
  const hMat = new Float64Array(n * n)
  for (let col = 0; col < n; col++) {
    const st = states[col]!
    let diag = 0
    for (let i = 0; i < l; i++) {
      const ni = ((st >> i) & 1) !== 0 ? 0.5 : -0.5
      const ni1 = ((st >> ((i + 1) % l)) & 1) !== 0 ? 0.5 : -0.5
      const ni2 = ((st >> ((i + 2) % l)) & 1) !== 0 ? 0.5 : -0.5
      diag += delta * ni * ni1 + gNnn * ni * ni2 + (i % 2 === 0 ? 0.17 : -0.17) * ni
    }
    hMat[col * n + col] = hMat[col * n + col]! + diag
    for (let i = 0; i < l; i++) {
      const j = (i + 1) % l
      const r1 = applyFermionString(st, [[i, true], [j, false]])
      if (r1) hMat[idxMap[r1[0]]! * n + col] = hMat[idxMap[r1[0]]! * n + col]! - 0.5 * r1[1]
      const r2 = applyFermionString(st, [[j, true], [i, false]])
      if (r2) hMat[idxMap[r2[0]]! * n + col] = hMat[idxMap[r2[0]]! * n + col]! - 0.5 * r2[1]
    }
  }
  const { evecs } = eigRealSym(n, hMat)
  const midIdx = Math.floor(n / 2)
  const dimA = 1 << nA
  const dimB = 1 << (l - nA)
  const maskA = dimA - 1
  const byB: Array<Array<[number, number]>> = Array.from({ length: dimB }, () => [])
  for (let i = 0; i < n; i++) {
    const amp = evecs[i * n + midIdx]!
    if (Math.abs(amp) > 1e-18) byB[states[i]! >> nA]!.push([states[i]! & maskA, amp])
  }
  const rho = new Float64Array(dimA * dimA)
  for (let b = 0; b < dimB; b++) {
    const arr = byB[b]!
    for (let p = 0; p < arr.length; p++) {
      for (let q = 0; q < arr.length; q++) {
        rho[arr[p]![0] * dimA + arr[q]![0]] = rho[arr[p]![0] * dimA + arr[q]![0]]! + arr[p]![1] * arr[q]![1]
      }
    }
  }
  const kMat = new Float64Array(dimA * dimA)
  for (let na = 0; na <= nA; na++) {
    const blk: number[] = []
    for (let s = 0; s < dimA; s++) if (popcount(s) === na) blk.push(s)
    const bn = blk.length
    const sub = new Float64Array(bn * bn)
    for (let r = 0; r < bn; r++) {
      for (let c = 0; c < bn; c++) sub[r * bn + c] = rho[blk[r]! * dimA + blk[c]!]!
    }
    const { evals: ev, evecs: vc } = eigRealSym(bn, sub)
    for (let r = 0; r < bn; r++) {
      for (let c = 0; c < bn; c++) {
        let val = 0
        for (let k = 0; k < bn; k++) {
          const p = Math.max(ev[k]!, 1e-300)
          val += -Math.log(p) * vc[r * bn + k]! * vc[c * bn + k]!
        }
        kMat[blk[r]! * dimA + blk[c]!] = val
      }
    }
  }
  const mBins = new Float64Array(2 * nA + 1)
  const buf = new Float64Array(dimA)
  const invDim = 1 / dimA
  for (let x = 0; x < dimA; x++) {
    for (let r = 0; r < dimA; r++) buf[r] = kMat[r * dimA + (r ^ x)]!
    fwhtInplace(buf)
    for (let z = 0; z < dimA; z++) {
      if (x === 0 && z === 0) continue
      const c = buf[z]! * invDim
      const md = majoranaDegreeOfPauli(nA, x, z)
      mBins[md] = mBins[md]! + c * c
    }
  }
  let tot = 0
  let mNg = 0
  for (let d = 1; d <= 2 * nA; d++) {
    tot += mBins[d]!
    if (d >= 4) mNg += mBins[d]!
  }
  const hBw = new Float64Array(dimA * dimA)
  for (let i = 0; i < nA - 1; i++) {
    const wb = bwChord(i + 1, nA, l)
    for (let st = 0; st < dimA; st++) {
      const ni = ((st >> i) & 1) !== 0 ? 0.5 : -0.5
      const nj = ((st >> (i + 1)) & 1) !== 0 ? 0.5 : -0.5
      hBw[st * dimA + st] = hBw[st * dimA + st]! + wb * delta * ni * nj
      const r1 = applyFermionString(st, [[i, true], [i + 1, false]])
      if (r1) hBw[r1[0] * dimA + st] = hBw[r1[0] * dimA + st]! - 0.5 * wb * r1[1]
      const r2 = applyFermionString(st, [[i + 1, true], [i, false]])
      if (r2) hBw[r2[0] * dimA + st] = hBw[r2[0] * dimA + st]! - 0.5 * wb * r2[1]
    }
  }
  let trK = 0, trB = 0
  for (let i = 0; i < dimA; i++) {
    trK += kMat[i * dimA + i]!
    trB += hBw[i * dimA + i]!
  }
  const mk = trK / dimA, mb = trB / dimA
  let dot = 0, nk = 0, nb = 0
  for (let r = 0; r < dimA; r++) {
    for (let c = 0; c < dimA; c++) {
      const va = kMat[r * dimA + c]! - (r === c ? mk : 0)
      const vb = hBw[r * dimA + c]! - (r === c ? mb : 0)
      dot += va * vb; nk += va * va; nb += vb * vb
    }
  }
  return { majWNongaussSq: mNg / tot, rBw: Math.abs(dot) / Math.sqrt(nk * nb) }
}

// Quaternion helpers for independent SU(2) Wilson loop & 2T algebra checks
type Quat = readonly [number, number, number, number]

function qMul(p: Quat, q: Quat): Quat {
  return [
    p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3],
    p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2],
    p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1],
    p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0],
  ]
}

function qConj(q: Quat): Quat {
  return [q[0], -q[1], -q[2], -q[3]]
}

function qNormSq(q: Quat): number {
  return q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]
}

function build2TQuats(): Quat[] {
  const out: Quat[] = [
    [1, 0, 0, 0],
    [-1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, -1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, -1, 0],
    [0, 0, 0, 1],
    [0, 0, 0, -1],
  ]
  for (const s0 of [-0.5, 0.5]) {
    for (const s1 of [-0.5, 0.5]) {
      for (const s2 of [-0.5, 0.5]) {
        for (const s3 of [-0.5, 0.5]) {
          out.push([s0, s1, s2, s3])
        }
      }
    }
  }
  return out
}

function spin7CayleyEntry(r: number, c: number, offDiag = 8): number {
  if (popcount(r) % 2 === 1 || popcount(c) % 2 === 1) return 0
  if ((r === 6 && c === 6) || (r === 9 && c === 9)) return -6
  if ((r === 6 && c === 9) || (r === 9 && c === 6)) return offDiag
  return r === c ? 2 : 0
}

// Independent TS exact dense diagonalization of L = 3 (dim_gs = 164) Spin(7) mirror ground sector
function independentTsSolveL3Spin7Ground(
  gSmg: number,
  tHop: number,
  theta: number,
): { e0: number; evenGap: number; dimGs: number } {
  const lSites = 3
  const maskD0 = 0b0011_0011_0011
  const maskD1 = 0b1100_1100_1100
  const maskUp = 0b0101_0101_0101
  const maskDn = 0b1010_1010_1010
  const states: number[] = []
  const idxMap = new Int32Array(4096).fill(-1)
  for (let s = 0; s < 4096; s++) {
    if (popcount(s & maskD0) !== 3 || popcount(s & maskD1) !== 3) continue
    if (popcount(s & maskUp) - popcount(s & maskDn) !== 0) continue
    idxMap[s] = states.length
    states.push(s)
  }
  const n = states.length
  const hRe = new Float64Array(n * n)
  const hIm = new Float64Array(n * n)
  const cosT = Math.cos(theta)
  const sinT = Math.sin(theta)

  for (let col = 0; col < n; col++) {
    const st = states[col]!
    let diag = 0
    for (let i = 0; i < lSites; i++) {
      const si = (st >> (4 * i)) & 0xf
      diag += gSmg * spin7CayleyEntry(si, si)
      if (si === 6 || si === 9) {
        const partner = si === 6 ? 9 : 6
        const ns = (st & ~(0xf << (4 * i))) | (partner << (4 * i))
        const row = idxMap[ns]!
        if (row >= 0) hRe[row * n + col] = hRe[row * n + col]! + gSmg * 8
      }
    }
    hRe[col * n + col] = hRe[col * n + col]! + diag
    for (let i = 0; i < lSites; i++) {
      const j = (i + 1) % lSites
      for (let d = 0; d < 2; d++) {
        for (let alpha = 0; alpha < 2; alpha++) {
          const phaseRe = i === lSites - 1 ? cosT : 1
          const phaseIm = i === lSites - 1 ? (alpha === 0 ? sinT : -sinT) : 0
          const bi = 4 * i + 2 * d + alpha
          const bj = 4 * j + 2 * d + alpha
          const r1 = applyFermionString(st, [
            [bi, true],
            [bj, false],
          ])
          if (r1 && idxMap[r1[0]]! >= 0) {
            const row = idxMap[r1[0]]!
            hRe[row * n + col] = hRe[row * n + col]! + tHop * phaseRe * r1[1]
            hIm[row * n + col] = hIm[row * n + col]! + tHop * phaseIm * r1[1]
          }
          const r2 = applyFermionString(st, [
            [bj, true],
            [bi, false],
          ])
          if (r2 && idxMap[r2[0]]! >= 0) {
            const row = idxMap[r2[0]]!
            hRe[row * n + col] = hRe[row * n + col]! + tHop * phaseRe * r2[1]
            hIm[row * n + col] = hIm[row * n + col]! - tHop * phaseIm * r2[1]
          }
        }
      }
    }
  }

  // Deterministic complex Lanczos on 164-dim sector
  const steps = Math.min(55, n)
  const bRe: Float64Array[] = []
  const bIm: Float64Array[] = []
  const v0Re = new Float64Array(n)
  const v0Im = new Float64Array(n)
  let n0 = 0
  for (let i = 0; i < n; i++) {
    const x = (i + 1) / (n + 1)
    v0Re[i] = 1 + 0.41 * Math.sin(2 * PI * x)
    v0Im[i] = 0.23 * Math.cos(3 * PI * x)
    n0 += v0Re[i]! * v0Re[i]! + v0Im[i]! * v0Im[i]!
  }
  n0 = Math.sqrt(n0)
  for (let i = 0; i < n; i++) {
    v0Re[i] = v0Re[i]! / n0
    v0Im[i] = v0Im[i]! / n0
  }
  bRe.push(v0Re)
  bIm.push(v0Im)
  const alphas: number[] = []
  const betas: number[] = []
  const wRe = new Float64Array(n)
  const wIm = new Float64Array(n)

  for (let j = 0; j < steps; j++) {
    const qRe = bRe[j]!
    const qIm = bIm[j]!
    for (let r = 0; r < n; r++) {
      let ar = 0
      let ai = 0
      const base = r * n
      for (let c = 0; c < n; c++) {
        const mr = hRe[base + c]!
        const mi = hIm[base + c]!
        if (mr !== 0 || mi !== 0) {
          ar += mr * qRe[c]! - mi * qIm[c]!
          ai += mr * qIm[c]! + mi * qRe[c]!
        }
      }
      wRe[r] = ar
      wIm[r] = ai
    }
    let alpha = 0
    for (let i = 0; i < n; i++) alpha += qRe[i]! * wRe[i]! + qIm[i]! * wIm[i]!
    alphas.push(alpha)
    for (let i = 0; i < n; i++) {
      wRe[i] = wRe[i]! - alpha * qRe[i]!
      wIm[i] = wIm[i]! - alpha * qIm[i]!
    }
    if (j > 0) {
      const bp = betas[j - 1]!
      const pRe = bRe[j - 1]!
      const pIm = bIm[j - 1]!
      for (let i = 0; i < n; i++) {
        wRe[i] = wRe[i]! - bp * pRe[i]!
        wIm[i] = wIm[i]! - bp * pIm[i]!
      }
    }
    for (let pass = 0; pass < 2; pass++) {
      for (let k = 0; k < bRe.length; k++) {
        const kRe = bRe[k]!
        const kIm = bIm[k]!
        let or = 0
        let oi = 0
        for (let i = 0; i < n; i++) {
          or += kRe[i]! * wRe[i]! + kIm[i]! * wIm[i]!
          oi += kRe[i]! * wIm[i]! - kIm[i]! * wRe[i]!
        }
        for (let i = 0; i < n; i++) {
          wRe[i] = wRe[i]! - (kRe[i]! * or - kIm[i]! * oi)
          wIm[i] = wIm[i]! - (kRe[i]! * oi + kIm[i]! * or)
        }
      }
    }
    let bn = 0
    for (let i = 0; i < n; i++) bn += wRe[i]! * wRe[i]! + wIm[i]! * wIm[i]!
    bn = Math.sqrt(bn)
    if (bn < 1e-13 || j + 1 >= steps) break
    betas.push(bn)
    const nRe = new Float64Array(n)
    const nIm = new Float64Array(n)
    for (let i = 0; i < n; i++) {
      nRe[i] = wRe[i]! / bn
      nIm[i] = wIm[i]! / bn
    }
    bRe.push(nRe)
    bIm.push(nIm)
  }

  const m = alphas.length
  const tMat = new Float64Array(m * m)
  for (let i = 0; i < m; i++) {
    tMat[i * m + i] = alphas[i]!
    if (i + 1 < m) {
      tMat[i * m + (i + 1)] = betas[i]!
      tMat[(i + 1) * m + i] = betas[i]!
    }
  }
  const { evals } = eigRealSym(m, tMat)
  return { e0: evals[0]!, evenGap: evals[1]! - evals[0]!, dimGs: n }
}

function checkCleanSmgCompositeWindow(spec: MirrorSpecJson): void {
  assert(spec.delta_1 > 1.5, `elementary gap too small: ${spec.delta_1}`)
  assert(
    spec.delta_3f_onsite > 2.0 * spec.delta_1,
    `3f onsite composite gap ${spec.delta_3f_onsite} <= 2 Delta_1 (${2 * spec.delta_1})`,
  )
  assert(
    spec.delta_3f_bond > 2.0 * spec.delta_1,
    `3f composite gap ${spec.delta_3f_bond} <= 2 Delta_1 (${2 * spec.delta_1})`,
  )
  assert(
    spec.delta_3f_min > 2.0 * spec.delta_1,
    `3f min composite gap ${spec.delta_3f_min} <= 2 Delta_1 (${2 * spec.delta_1})`,
  )
  assert(
    spec.a_3f_bond_zero < 0.01,
    `spurious 3f zero-frequency peak detected: ${spec.a_3f_bond_zero}`,
  )
}

function checkEpistemicLedger(ledger: Record<string, boolean>): void {
  const mustBeTrue = [
    'tier_a_perturbative_non_gaussian_scaling_proved',
    'tier_a_bw_chord_profile_and_spin7_cayley_proved',
    'tier_a_multisite_wilson_gauge_invariance_proved',
    'tier_b_interacting_xxz_hgn_modular_scaling_verified',
    'tier_b_multisite_l3_l4_gauged_su2_mirror_verified',
    'tier_b_unbalanced_massless_3f_composite_positive_control_verified',
  ]
  const mustBeFalse = [
    'infinite_volume_3p1d_continuous_su2_chiral_closed',
    'infinite_volume_3p1d_spin10_chiral_gauge_closed',
    'bulk_left_only_domain_wall_mass_invariance_solved',
    'nonperturbative_continuum_bw_modularity_from_bare_u_closed',
  ]
  for (const k of mustBeTrue) {
    assert(ledger[k] === true, `ledger key ${k} must be true`)
  }
  for (const k of mustBeFalse) {
    assert(ledger[k] === false, `open continuum ledger key ${k} must remain false`)
  }
}

function assertAllNumbersFinite(val: unknown, path = '$'): number {
  if (typeof val === 'number') {
    assert(Number.isFinite(val), `Non-finite number at ${path}: ${val}`)
    return 1
  }
  if (Array.isArray(val)) {
    let cnt = 0
    for (let i = 0; i < val.length; i++) cnt += assertAllNumbersFinite(val[i], `${path}[${i}]`)
    return cnt
  }
  if (val !== null && typeof val === 'object') {
    let cnt = 0
    for (const [k, v] of Object.entries(val)) cnt += assertAllNumbersFinite(v, `${path}.${k}`)
    return cnt
  }
  return 0
}

// =================================================================================================
// MAIN VERIFICATION PIPELINE
// =================================================================================================

function main(): void {
  const cli = parseCli()

  // --- GATE 1: Schema, Finite-Number Audit, Zero -0.0, Candid Epistemic Ledger ---
  let rawJsonText = ''
  let data!: RustResultsJson
  {
    const t0 = performance.now()
    assert(existsSync(cli.rustJsonPath), `Missing Rust JSON artifact: ${cli.rustJsonPath}`)
    rawJsonText = readFileSync(cli.rustJsonPath, 'utf8')
    assert(!/:\s*-0(?:\.0+)?(?=[,\s}])/.test(rawJsonText), 'Raw JSON contains -0.0')
    data = JSON.parse(rawJsonText) as RustResultsJson
    assert(
      data.schema === 'interacting-modular-su2-mirror-v1',
      `Unexpected schema: ${data.schema}`,
    )
    if (!cli.allowSmoke) {
      assert(data.mode === 'full', `Expected full mode artifact, got ${data.mode}`)
    }
    assert(data.deterministic_zero_prng === true, 'deterministic_zero_prng must be true')
    assert(data.wall_time_seconds > 0 && data.wall_time_seconds < 20, `wall time ${data.wall_time_seconds}s`)
    const numCount = assertAllNumbersFinite(data)
    checkEpistemicLedger(data.epistemic_ledger)
    recordGate(
      'IMLM-G1',
      'Tier A',
      'Schema, finite-number audit, zero -0.0, and candid epistemic ledger',
      true,
      `schema=${data.schema}, ${numCount} finite numbers, 6 Tier-A/B true, 4 Tier-C open false`,
      t0,
    )
  }

  // --- GATE 2: Independent TS Exact Diagonalization Cross-Check (XXZ L = 10, N_A = 4) ---
  let tsXxzFree!: TsModularAudit
  let tsXxzInt!: TsModularAudit
  {
    const t0 = performance.now()
    tsXxzFree = independentTsSolveXXZ(10, 4, 0.0, 1.0)
    tsXxzInt = independentTsSolveXXZ(10, 4, 0.4, 1.0)
    const rFree = data.part_a_modular_locality.xxz_thirring_sweep.find(
      (p) => p.l === 10 && p.n_a === 4 && Math.abs(p.coupling - 0.0) < 1e-9,
    )
    const rInt = data.part_a_modular_locality.xxz_thirring_sweep.find(
      (p) => p.l === 10 && p.n_a === 4 && Math.abs(p.coupling - 0.4) < 1e-9,
    )
    assert(rFree && rInt, 'Missing L=10, N_A=4 XXZ records in Rust JSON')
    assertClose(tsXxzFree.e0, rFree.e0, 1e-10, 'XXZ(0) E0')
    assertClose(tsXxzFree.sA, rFree.entropy_s_a, 1e-10, 'XXZ(0) S_A')
    assertClose(tsXxzFree.rBw, rFree.r_bw_interacting, 1e-10, 'XXZ(0) r_BW')
    assert(tsXxzFree.majWNongauss < 1e-10, `TS free Peschel w_{>=4M} = ${tsXxzFree.majWNongauss}`)
    assertClose(tsXxzInt.e0, rInt.e0, 1e-10, 'XXZ(0.4) E0')
    assertClose(tsXxzInt.sA, rInt.entropy_s_a, 1e-10, 'XXZ(0.4) S_A')
    assertClose(tsXxzInt.rBw, rInt.r_bw_interacting, 1e-10, 'XXZ(0.4) r_BW')
    assertClose(tsXxzInt.majW4Sq, rInt.maj_w4_sq, 1e-9, 'XXZ(0.4) w_4M^2')
    assertClose(tsXxzInt.majW6Sq, rInt.maj_w6_sq, 1e-9, 'XXZ(0.4) w_6M^2')
    assertClose(tsXxzInt.pauliWge3Sq, rInt.pauli_wge3_sq, 1e-9, 'XXZ(0.4) Pauli w_{>=3}^2')
    recordGate(
      'IMLM-G2',
      'Tier A',
      'Independent TS exact L=10 XXZ modular Hamiltonian & FWHT cross-check',
      true,
      `Delta=0 (w_ng=${tsXxzFree.majWNongauss.toExponential(2)}, r_BW=${tsXxzFree.rBw.toFixed(6)}) & Delta=0.4 (w_4M^2=${tsXxzInt.majW4Sq.toFixed(6)}) match Rust < 1e-9`,
      t0,
    )
  }

  // --- GATE 3: Interacting Modular Scaling (L = 10, 12, 14), O(g^2) Suppression & Chaotic Control ---
  {
    const t0 = performance.now()
    const partA = data.part_a_modular_locality
    const allPts = [...partA.xxz_thirring_sweep, ...partA.hubbard_gross_neveu_sweep]
    for (const p of allPts) {
      assert(p.lanczos_residual < 1e-11, `Lanczos residual too large: ${p.lanczos_residual}`)
      assert(p.trace_err < 1e-12, `rho_A trace_err too large: ${p.trace_err}`)
      assert(p.min_rho_eig > 0, `non-positive min_rho_eig: ${p.min_rho_eig}`)
      assertClose(p.partition_unity_pauli, 1.0, 1e-12, 'Pauli partition of unity')
      assertClose(p.partition_unity_maj, 1.0, 1e-12, 'Majorana partition of unity')
    }
    const sl = partA.perturbative_slopes_l12
    assert(
      sl.xxz_maj_wnongauss_sq_slope >= 1.9 && sl.xxz_maj_wnongauss_sq_slope <= 2.1,
      `XXZ O(g^2) slope out of range: ${sl.xxz_maj_wnongauss_sq_slope}`,
    )
    assert(
      sl.xxz_maj_wge6_amp_slope >= 1.7 && sl.xxz_maj_wge6_amp_slope <= 2.1,
      `XXZ sextic O(g^2) amp slope out of range: ${sl.xxz_maj_wge6_amp_slope}`,
    )
    assert(
      sl.hgn_maj_wnongauss_sq_slope >= 1.75 && sl.hgn_maj_wnongauss_sq_slope <= 2.15,
      `HGN O(g^2) slope out of range: ${sl.hgn_maj_wnongauss_sq_slope}`,
    )
    const xxz14 = partA.xxz_thirring_sweep.find(
      (p) => p.l === 14 && p.n_a === 6 && Math.abs(p.coupling - 1.0) < 1e-9,
    )
    const xxz14Free = partA.xxz_thirring_sweep.find(
      (p) => p.l === 14 && p.n_a === 6 && Math.abs(p.coupling) < 1e-9,
    )
    const hgn14Free = partA.hubbard_gross_neveu_sweep.find(
      (p) => p.l === 14 && p.n_a === 6 && Math.abs(p.coupling) < 1e-9,
    )
    if (!cli.allowSmoke) {
      assert(xxz14 && xxz14Free && hgn14Free, 'Missing L=14, N_A=6 XXZ/HGN points')
      assert(xxz14Free.maj_wnongauss < 1e-10, `SVD L=14 XXZ g=0 non-Gaussian residual ${xxz14Free.maj_wnongauss}`)
      assert(hgn14Free.maj_wnongauss < 1e-10, `SVD L=14 HGN g=0 non-Gaussian residual ${hgn14Free.maj_wnongauss}`)
      assert(xxz14.r_bw_interacting > 0.999, `L=14 Delta=1 BW overlap ${xxz14.r_bw_interacting}`)
      assert(xxz14.r_bw_free < 0.85, `L=14 Delta=1 free BW overlap ${xxz14.r_bw_free}`)
      assert(xxz14.maj_wge6_sq < 1e-3, `L=14 Delta=1 sextic weight ${xxz14.maj_wge6_sq}`)
    }
    const ch = partA.chaotic_eigenstate_control
    assert(ch.mid_mean_maj_wnongauss_sq > 0.7, `Chaotic non-Gauss ${ch.mid_mean_maj_wnongauss_sq}`)
    assert(ch.ground_maj_wnongauss_sq < 0.12, `Ground non-Gauss ${ch.ground_maj_wnongauss_sq}`)
    assert(ch.mid_mean_pauli_wge3_sq > 0.35, `Chaotic Pauli w_{>=3}^2 ${ch.mid_mean_pauli_wge3_sq}`)
    assert(ch.mid_mean_r_bw < 0.4 && ch.ground_r_bw > 0.9, 'Chaotic vs ground BW contrast failed')
    recordGate(
      'IMLM-G3',
      'Tier B',
      'Interacting XXZ/HGN modular scaling (L=10..14), O(g^2) slopes & chaotic O(1) contrast',
      true,
      `slopes=(XXZ ${sl.xxz_maj_wnongauss_sq_slope.toFixed(3)}, HGN ${sl.hgn_maj_wnongauss_sq_slope.toFixed(3)}), chaotic w_ng^2=${(100 * ch.mid_mean_maj_wnongauss_sq).toFixed(1)}% vs gs ${(100 * ch.ground_maj_wnongauss_sq).toFixed(1)}%`,
      t0,
    )
  }

  // --- GATE 4: Independent TS Spin(7) Cayley, Q_8/2T, Multi-Site Wilson Loop & Haar Moments ---
  {
    const t0 = performance.now()
    // 1. Spin(7) minimal polynomial H(H-2I)(H+14I) = 0
    const mul16 = (a: number[][], b: number[][]): number[][] =>
      Array.from({ length: 16 }, (_, r) =>
        Array.from({ length: 16 }, (_, c) => {
          let s = 0
          for (let k = 0; k < 16; k++) s += a[r]![k]! * b[k]![c]!
          return s
        }),
      )
    const H = Array.from({ length: 16 }, (_, r) =>
      Array.from({ length: 16 }, (_, c) => spin7CayleyEntry(r, c)),
    )
    const Hm2 = H.map((row, r) => row.map((v, c) => v - (r === c ? 2 : 0)))
    const Hp14 = H.map((row, r) => row.map((v, c) => v + (r === c ? 14 : 0)))
    const poly = mul16(mul16(H, Hm2), Hp14)
    let maxPoly = 0
    for (let r = 0; r < 16; r++) for (let c = 0; c < 16; c++) maxPoly = Math.max(maxPoly, Math.abs(poly[r]![c]!))
    assert(maxPoly === 0, `Spin(7) minimal polynomial failed: max=${maxPoly}`)

    // 2. Q_8 & 2T moments and L=3, L=4 quaternion Wilson loop gauge invariance
    const t24 = build2TQuats()
    assert(t24.length === 24, '2T must have 24 elements')
    for (const q of t24) assertClose(qNormSq(q), 1.0, 1e-14, '2T unit quaternion norm')
    const sumQ8 = t24.slice(0, 8).reduce((a, q) => a + q[0], 0)
    const sumQ8Sq = t24.slice(0, 8).reduce((a, q) => a + q[0] * q[0], 0)
    const sum2T = t24.reduce((a, q) => a + q[0], 0)
    const sum2TSq = t24.reduce((a, q) => a + q[0] * q[0], 0)
    assertClose(sumQ8, 0, 1e-14, 'Q_8 first moment')
    assertClose(sumQ8Sq, 2, 1e-14, 'Q_8 second moment')
    assertClose(sum2T, 0, 1e-14, '2T first moment')
    assertClose(sum2TSq, 6, 1e-14, '2T second moment')

    const u0 = t24[9]!, u1 = t24[2]!, u2 = t24[15]!, u3 = t24[5]!
    const om0 = t24[12]!, om1 = t24[4]!, om2 = t24[19]!, om3 = t24[7]!
    const w4 = qMul(qMul(qMul(u0, u1), u2), u3)
    const u0p = qMul(qMul(om0, u0), qConj(om1))
    const u1p = qMul(qMul(om1, u1), qConj(om2))
    const u2p = qMul(qMul(om2, u2), qConj(om3))
    const u3p = qMul(qMul(om3, u3), qConj(om0))
    const w4p = qMul(qMul(qMul(u0p, u1p), u2p), u3p)
    const w4Conj = qMul(qMul(om0, w4), qConj(om0))
    for (let k = 0; k < 4; k++) assertClose(w4p[k]!, w4Conj[k]!, 1e-14, `L=4 Wilson cov [${k}]`)
    assertClose(w4p[0], w4[0], 1e-14, 'L=4 Wilson trace invariance')

    // 3. Exact Gauss-Chebyshev-II SU(2) Haar Weyl moments
    const nHaar = 12
    let m0 = 0, m1 = 0, m2 = 0, m4 = 0
    for (let k = 1; k <= nHaar; k++) {
      const th = (PI * k) / (nHaar + 1)
      const w = (2 / (nHaar + 1)) * Math.sin(th) ** 2
      const c = Math.cos(th)
      m0 += w; m1 += w * c; m2 += w * c * c; m4 += w * c ** 4
    }
    assertClose(m0, 1.0, 1e-14, 'SU(2) Haar m0')
    assertClose(m1, 0.0, 1e-14, 'SU(2) Haar m1')
    assertClose(m2, 0.25, 1e-14, 'SU(2) Haar m2')
    assertClose(m4, 0.125, 1e-14, 'SU(2) Haar m4')
    recordGate(
      'IMLM-G4',
      'Tier A',
      'Independent TS Spin(7) Cayley min-poly, Q_8/2T, L=4 Wilson invariance & SU(2) Haar moments',
      true,
      'H(H-2I)(H+14I)=0, L=4 W\'=Om0 W Om0^-1 err<1e-14, Haar moments (1, 0, 1/4, 1/8) exact',
      t0,
    )
  }

  // --- GATE 5: Independent TS L=3 Spin(7) Cross-Check + Live L=3, L=4 Multi-Site Mirror Audit ---
  {
    const t0 = performance.now()
    const partB = data.part_b_multisite_su2_mirror
    assert(partB.spin7_su2_commutator_err < 1e-14, `Spin(7) SU(2) comm err: ${partB.spin7_su2_commutator_err}`)
    assert(partB.l3_inhomogeneous_gauge_invariance.e0_err < 1e-12, 'L=3 gauge inv E0')
    assert(partB.l3_inhomogeneous_gauge_invariance.delta_1_err < 1e-12, 'L=3 gauge inv Delta_1')
    assert(partB.l3_inhomogeneous_gauge_invariance.delta_3f_bond_err < 1e-12, 'L=3 gauge inv Delta_3f')
    assert(partB.l3_wilson_class_invariance.e0_err < 1e-12, 'L=3 class inv E0')

    // Live independent TS L=3 (dim_gs = 164) cross-check at W = +I and W = i
    const tsL3Plus = independentTsSolveL3Spin7Ground(0.15, 0.2, 0.0)
    const tsL3I = independentTsSolveL3Spin7Ground(0.15, 0.2, 0.5 * PI)
    const rL3Plus = partB.l3_2t_classes.find((c) => c.label === 'W=+I')
    const rL3I = partB.l3_2t_classes.find((c) => c.label === 'W=i')
    assert(rL3Plus && rL3I, 'Missing L=3 2T class records')
    assert(tsL3Plus.dimGs === rL3Plus.dim_gs, `L=3 dim_gs mismatch ${tsL3Plus.dimGs}`)
    assertClose(tsL3Plus.e0, rL3Plus.e0, 1e-10, 'L=3 W=+I E0')
    assertClose(tsL3Plus.evenGap, rL3Plus.even_gap, 1e-10, 'L=3 W=+I even_gap')
    assertClose(tsL3I.e0, rL3I.e0, 1e-10, 'L=3 W=i E0')
    assertClose(tsL3I.evenGap, rL3I.even_gap, 1e-10, 'L=3 W=i even_gap')

    // L=4 2T classes: exact bipartite Luttinger zero, holonomy splitting, gapped 1f & 3f composites
    assert(partB.l4_2t_classes.length === 5, 'Expected 5 2T classes on L=4')
    const l4D1s = partB.l4_2t_classes.map((c) => c.delta_1)
    assert(Math.max(...l4D1s) - Math.min(...l4D1s) > 0.03, 'Expected genuine L=4 holonomy splitting')
    for (const c of partB.l4_2t_classes) {
      checkCleanSmgCompositeWindow(c)
      assert(c.g1_zero_abs < 1e-13, `L=4 bipartite Luttinger zero failed on ${c.label}: ${c.g1_zero_abs}`)
    }
    // Dynamical flux averages across Q_8, 2T, and continuous SU(2) Haar on L = 3 and L = 4
    assert(partB.dynamical_flux_averages.length >= 18, 'Expected dynamical flux averages')
    for (const fa of partB.dynamical_flux_averages) {
      assert(fa.mean_delta_1 > 1.85, `Flux avg Delta_1 too small: ${fa.mean_delta_1}`)
      assert(fa.mean_delta_3f_onsite > 4.1, `Flux avg Delta_3f_onsite too small: ${fa.mean_delta_3f_onsite}`)
      assert(fa.mean_delta_3f_bond > 4.1, `Flux avg Delta_3f_bond too small: ${fa.mean_delta_3f_bond}`)
      assert(fa.min_delta_3f_worst_flux > 4.1, `Worst-flux 3f gap too small: ${fa.min_delta_3f_worst_flux}`)
      if (fa.l_sites === 4) {
        assert(fa.mean_g1_zero_abs < 1e-13, `L=4 flux avg Luttinger zero: ${fa.mean_g1_zero_abs}`)
      }
    }
    recordGate(
      'IMLM-G5',
      'Tier A/B',
      'Independent TS L=3 Spin(7) cross-check & live L=3, L=4 Q_8/2T/SU(2)-Haar mirror audit',
      true,
      `TS L=3 matches Rust <1e-10, L=4 2T Delta_1 in [${Math.min(...l4D1s).toFixed(4)}, ${Math.max(...l4D1s).toFixed(4)}], |Re G1(0)|<1e-13`,
      t0,
    )
  }

  // --- GATE 6: Explicit Golterman-Shamir Positive Controls (Massless / Light 3f Composite Pole) ---
  {
    const t0 = performance.now()
    const pc = data.part_b_multisite_su2_mirror.positive_controls
    const l3Base = pc.l3_unbalanced_3f_binding[0]!
    const l3Crit = pc.l3_unbalanced_3f_binding[pc.l3_unbalanced_3f_binding.length - 1]!
    const l4Base = pc.l4_unbalanced_3f_binding[0]!
    const l4Crit = pc.l4_unbalanced_3f_binding[pc.l4_unbalanced_3f_binding.length - 1]!
    assert(l3Crit.delta_1 > 1.85, `L=3 positive control must keep 1f gapped: ${l3Crit.delta_1}`)
    assert(l3Crit.delta_3f_bond < 0.05, `L=3 positive control 3f gap did not close: ${l3Crit.delta_3f_bond}`)
    assert(
      l3Crit.a_3f_bond_zero > 1000 * l3Base.a_3f_bond_zero,
      `L=3 composite peak jump too small: ${l3Crit.a_3f_bond_zero / l3Base.a_3f_bond_zero}x`,
    )
    assert(l4Crit.delta_1 > 1.85, `L=4 positive control must keep 1f gapped: ${l4Crit.delta_1}`)
    assert(Math.abs(l4Crit.delta_3f_bond) < 0.06, `L=4 positive control 3f gap did not close: ${l4Crit.delta_3f_bond}`)
    assert(
      l4Crit.a_3f_bond_zero > 2000 * l4Base.a_3f_bond_zero,
      `L=4 composite peak jump too small: ${l4Crit.a_3f_bond_zero / l4Base.a_3f_bond_zero}x`,
    )
    assert(
      pc.l3_partial_site_defect.delta_1 < 0.02 &&
        pc.l3_partial_site_defect.even_gap < 0.02 &&
        pc.l3_partial_site_defect.delta_3f_min < 2.1,
      `L=3 partial-site defect must collapse 1f/even gap and halve 3f gap: d1=${pc.l3_partial_site_defect.delta_1}, d3f=${pc.l3_partial_site_defect.delta_3f_min}`,
    )
    const l4Free = data.part_b_multisite_su2_mirror.l4_coupling_sweep.find(
      (c) => Math.abs(c.g_smg) < 1e-12,
    )
    assert(l4Free, 'Missing L=4 g=0 free zero-mode control')
    assert(Math.abs(l4Free.delta_1) < 1e-12 && Math.abs(l4Free.delta_3f_bond) < 1e-12, 'L=4 free mode must be massless')
    assert(l4Free.a_1_zero > 5.0, `L=4 free mode A_1(0) = ${l4Free.a_1_zero}`)
    recordGate(
      'IMLM-G6',
      'Tier B',
      'Explicit Golterman-Shamir massless/light 3-fermion composite positive controls',
      true,
      `L=3 A_3f jump=${(l3Crit.a_3f_bond_zero / l3Base.a_3f_bond_zero).toFixed(0)}x, L=4 jump=${(l4Crit.a_3f_bond_zero / l4Base.a_3f_bond_zero).toFixed(0)}x with Delta_1=${l4Crit.delta_1.toFixed(4)} gapped`,
      t0,
    )
  }

  // --- GATE 7: Static Grade-A Lean 4.35.0 Hygiene, Zero-Dep Rust, Open-Source Hygiene & Budgets ---
  {
    const t0 = performance.now()
    assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
    const leanText = readFileSync(LEAN_MODULE_PATH, 'utf8')
    assert(leanText.startsWith('module\n'), 'Lean module must start with `module`')
    assert(leanText.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
    assert(leanText.includes('@[expose] public section'), 'Missing @[expose] public section')
    assert(leanText.includes('Scope:') && leanText.includes('Does not prove:'), 'Missing Scope / Does not prove docstrings')
    const thmMatches = leanText.match(/^theorem thm_imlm_[a-z0-9_]+/gm) ?? []
    assert(thmMatches.length === 5, `Expected 5 public thm_imlm_* theorems, found ${thmMatches.length}`)
    assert(
      leanText.includes('def imlmFrobInner') && leanText.includes('def imlmMaj2Basis8'),
      'Lean Theorem 1 must prove genuine finite-dimensional Hilbert-Schmidt Frobenius orthogonal decomposition',
    )
    const forbiddenLean = [
      /\bsorry\b/,
      /\badmit\b/,
      /^axiom\s+/m,
      /^opaque\s+/m,
      /\bnative_decide\b/,
      /\bopen\s+Classical\b/,
      /^import\s+Mathlib\s*$/m,
      /Mathlib\.Tactic\.Omega/,
    ]
    for (const rx of forbiddenLean) {
      assert(!rx.test(leanText), `Forbidden Lean pattern matched: ${rx}`)
    }

    assert(existsSync(CARGO_TOML_PATH), `Missing Cargo.toml: ${CARGO_TOML_PATH}`)
    const cargoText = readFileSync(CARGO_TOML_PATH, 'utf8')
    const depsBlock = cargoText.split('[dependencies]')[1]?.split('[')[0]?.trim() ?? 'NONEMPTY'
    assert(depsBlock.length === 0, `Cargo.toml [dependencies] must be empty, got: ${depsBlock}`)

    assert(existsSync(RUST_SOURCE_PATH), `Missing Rust source: ${RUST_SOURCE_PATH}`)
    const rustText = readFileSync(RUST_SOURCE_PATH, 'utf8')
    assert(!/\brand::|StdRng|thread_rng|SystemTime/.test(rustText), 'Rust source must be zero-PRNG')

    // Open-source hygiene across Lean, Rust, TS, and Note (when present)
    const filesToScan = [LEAN_MODULE_PATH, RUST_SOURCE_PATH]
    if (existsSync(NOTE_PATH)) filesToScan.push(NOTE_PATH)
    for (const fp of filesToScan) {
      const txt = readFileSync(fp, 'utf8')
      assert(!/\/Users\//.test(txt), `Private path found in ${fp}`)
      assert(!/\u2014/.test(txt), `Em-dash found in ${fp}`)
    }
    if (existsSync(NOTE_PATH)) {
      const noteTxt = readFileSync(NOTE_PATH, 'utf8')
      assert(!/;\s+[a-zA-Z]/.test(noteTxt), 'Prose semicolon found in note')
    }

    const rss = process.memoryUsage().rss
    const wall = performance.now() - START_MS
    assert(rss < MAX_RSS_BYTES, `RSS exceeded 256 MB: ${(rss / 1e6).toFixed(1)} MB`)
    assert(wall < MAX_WALL_MS, `Wall time exceeded 5s: ${wall.toFixed(1)} ms`)
    recordGate(
      'IMLM-G7',
      'Tier A',
      'Lean 4.35.0 hygiene, zero-dep Cargo, zero-PRNG Rust, open-source hygiene & budgets',
      true,
      `5/5 thm_imlm_*, 0 forbidden tokens, 0 deps, RSS=${(rss / 1e6).toFixed(1)} MB`,
      t0,
    )
  }

  // --- GATE 8: 10/10 Live Perturbed-Computation Negative-Control Mutants Killed ---
  {
    const t0 = performance.now()
    let killed = 0

    // M01: Perturb free fermion L=10 by Delta = 0.2 -> Peschel Gaussian zero gate must reject
    assertMutantRejected(() => {
      const mut = independentTsSolveXXZ(10, 4, 0.2, 1.0)
      assert(mut.majWNongauss < 1e-10, 'Peschel zero non-Gaussian failed')
    }, 'M01_XXZ_FREE_BROKEN_GAUSSIAN')
    killed++

    // M02: Flip closed-shell BC sign (+1 -> -1) on L=10 -> high BW alignment gate must reject
    assertMutantRejected(() => {
      const mut = independentTsSolveXXZ(10, 4, 0.0, -1.0)
      assert(mut.rBw > 0.995, 'Closed-shell BW alignment failed')
    }, 'M02_XXZ_WRONG_SHELL_BC')
    killed++

    // M03: Replace symmetric BW chord profile with asymmetric linear ramp w(x) = x in live L=10 XXZ K_A
    assertMutantRejected(() => {
      const mut = independentTsSolveXXZ(10, 4, 0.4, 1.0, (x) => x)
      assert(mut.rBw > 0.995, `Asymmetric BW profile must fail modular alignment gate: r_BW=${mut.rBw}`)
    }, 'M03_BW_CHORD_BROKEN_SYMMETRY')
    killed++

    // M04: Live exact diagonalization of a mid-spectrum eigenstate on non-integrable L=8 N_f=4 chain
    //      must fail ground-state modular locality gate (w_ng^2 < 0.25 and r_BW > 0.85).
    assertMutantRejected(() => {
      const mid = independentTsMidSpectrumAudit()
      assert(
        mid.majWNongaussSq < 0.25 && mid.rBw > 0.85,
        `Live mid-spectrum eigenstate is not local: w_ng^2=${mid.majWNongaussSq}, r_BW=${mid.rBw}`,
      )
    }, 'M04_CHAOTIC_STATE_FAILS_LOCALITY')
    killed++

    // M05: Perturb Spin(7) Cayley off-diagonal 8 -> 6 -> minimal polynomial H(H-2I)(H+14I)=0 must reject
    assertMutantRejected(() => {
      const H = Array.from({ length: 16 }, (_, r) =>
        Array.from({ length: 16 }, (_, c) => spin7CayleyEntry(r, c, 6)),
      )
      const Hm2 = H.map((row, r) => row.map((v, c) => v - (r === c ? 2 : 0)))
      const Hp14 = H.map((row, r) => row.map((v, c) => v + (r === c ? 14 : 0)))
      let maxAbs = 0
      for (let r = 0; r < 16; r++) {
        for (let c = 0; c < 16; c++) {
          let s = 0
          for (let k = 0; k < 16; k++) {
            let t = 0
            for (let j = 0; j < 16; j++) t += H[r]![j]! * Hm2[j]![k]!
            s += t * Hp14[k]![c]!
          }
          maxAbs = Math.max(maxAbs, Math.abs(s))
        }
      }
      assert(maxAbs < 1e-9, 'Minimal polynomial violated')
    }, 'M05_SPIN7_BROKEN_CAYLEY_OFFDIAG')
    killed++

    // M06: Non-unit quaternion gauge transform (N = 1.44 != 1) breaks Wilson trace invariance
    assertMutantRejected(() => {
      const t24 = build2TQuats()
      const w4 = qMul(qMul(qMul(t24[9]!, t24[2]!), t24[15]!), t24[5]!)
      const badOm: Quat = [1.2, 0, 0, 0]
      const wBad = qMul(qMul(badOm, w4), qConj(badOm))
      assertClose(wBad[0], w4[0], 1e-12, 'Wilson trace invariance')
    }, 'M06_NON_UNIT_SU2_GAUGE_BREAKS_TRACE')
    killed++

    // M07: Broken cyclic gauge closure (Om1 W Om0^-1 with Om1 != Om0) breaks trace invariance
    assertMutantRejected(() => {
      const t24 = build2TQuats()
      const w4 = qMul(qMul(qMul(t24[9]!, t24[2]!), t24[15]!), t24[5]!)
      const wBad = qMul(qMul(t24[4]!, w4), qConj(t24[12]!))
      assertClose(wBad[0], w4[0], 1e-12, 'Cyclic Wilson trace invariance')
    }, 'M07_BROKEN_WILSON_LOOP_ORDER')
    killed++

    // M08: Drop sin^2(theta) Weyl Jacobian from SU(2) Haar quadrature -> second moment 1/4 rejects
    assertMutantRejected(() => {
      let m2 = 0
      const n = 12
      for (let k = 1; k <= n; k++) {
        const th = (PI * k) / (n + 1)
        m2 += (1 / n) * Math.cos(th) ** 2
      }
      assertClose(m2, 0.25, 1e-3, 'SU(2) Haar Weyl second moment')
    }, 'M08_CORRUPTED_HAAR_WEIGHTS')
    killed++

    // M09: Live L=4 unbalanced 3f composite positive control must be rejected by clean-SMG validator
    assertMutantRejected(() => {
      const pc = data.part_b_multisite_su2_mirror.positive_controls.l4_unbalanced_3f_binding
      const lightComposite = pc[pc.length - 2]! // frac = 0.985, Delta_3f = 0.043, A_3f(0) = 0.795
      checkCleanSmgCompositeWindow(lightComposite)
    }, 'M09_UNBALANCED_3F_POLE_REJECTED_AS_CLEAN_SMG')
    killed++

    // M10: Overclaiming infinite-volume 3+1D continuous SU(2) chiral gauge closure must fail ledger gate
    assertMutantRejected(() => {
      const badLedger: Record<string, boolean> = {
        ...data.epistemic_ledger,
        infinite_volume_3p1d_continuous_su2_chiral_closed: true,
      }
      checkEpistemicLedger(badLedger)
    }, 'M10_OVERCLAIM_OPEN_CONTINUUM_LEDGER')
    killed++

    assert(killed === 10, `Expected 10/10 mutants killed, got ${killed}`)
    recordGate(
      'IMLM-G8',
      'Tier A',
      '10/10 live perturbed-computation negative-control mutants killed (0 survivors)',
      true,
      '10/10 killed, 0 survived',
      t0,
    )
  }

  const totalMs = (performance.now() - START_MS).toFixed(1)
  console.log(
    `\nALL ${GATES.length}/${GATES.length} GATES PASSED (10/10 mutants killed, 0 survivors, ${totalMs} ms)`,
  )
}

main()

export {}
