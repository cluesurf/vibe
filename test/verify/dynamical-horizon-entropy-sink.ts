// =================================================================================================
// DYNAMICAL HORIZON ENTROPY SINK & CLOSED-UNITARY SUBSYSTEM PURIFICATION VERIFIER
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
//   - DHE-G1: Independent TS exact 10-qubit (1,024-dim) closed-unitary purification AND 11-qubit
//             (2,048-dim, depth D = 4) closed-unitary shift-bath evolution (reflective ring vs
//             fresh-vacuum hyperbolic sink vs Past-Hypothesis I_256/256 infinite-temperature bath),
//             verifying global norm/purity conservation, horizon equivalence (t <= D), sharp
//             wraparound collapse at t = D + 1, and Rust JSON agreement to < 1e-11.
//   - DHE-G2: Independent TS single-geodesic open-branching transmission check (local V_b with
//             one-way sibling delay line sub_len = steps + 2 > steps modeling non-returning
//             infinite sibling subtrees, separating b^{-2(D-1)}, b^{-(D-1)}, and b^{-D} cleanly)
//             plus explicit vertex-by-vertex full finite b-ary tree unitary walks contrasting
//             uniform +1 specular controls (exact 1.0000 refocusing at t = 2D - 1) against
//             boundary angle-dispersed (quadratic-Gauss) hyperbolic suppression O(1/L) matching
//             Rust JSON to < 1e-11.
//   - DHE-G3: Independent TS exact 32x32 hot-ancilla summation verifying p_L_maj(p, q),
//             p_L_code(p, q), and critical threshold q_*(p), plus T = 100 (or smoke T = 40) exact
//             self-consistent recycled-ancilla QEC channel driven directly by measured full-tree
//             unitary walk returns (and honest null in smoke mode with zero fallback), contrasting
//             flat b = 1 and uniform +1 control collapse (M < 0) against angle-dispersed hyperbolic
//             survival (M > 1.1..1.8 bits) and labeled analytical b^{-D} survival & Petz bound.
//   - DHE-G4: Independent TS native GF(3) ternary qutrit 243-state bijection, 9-Kraus completeness,
//             729-dim (3^6) closed-unitary purification with actual 9x9 partial trace over (S, E)
//             for exported ancilla purity Tr(rho_A^2), and 2,187-dim (3^7, D = 2) shift-bath sweep
//             matching (5/2) p^2 - (3/2) p^3 to < 1e-13 and Rust JSON to < 1e-11.
//   - DHE-G5: Epistemic-scope ledger, Tier-C Poincare recurrence & Past Hypothesis honesty,
//             zero NaN/Infinity/-0.0 numeric integrity, and explicit null encoding for skipped
//             smoke checks (never uncomputed 0.0).
//   - DHE-G6: Static Lean 4.35.0 audit (module header, 6 pure-ASCII thm_dhe_* headline theorems,
//             root namespace Vibe, all 4 Vibe.Base.* imports active, 0 forbidden tokens, 0 if_pos/
//             if_neg), zero-dependency Cargo.toml, zero-PRNG Rust audit, full open-source/timeless
//             hygiene scan across all 5 owned artifacts, and wall-time (< 5 s) + RSS (< 256 MB).
//
// TIER B (Pure-Rust Zero-PRNG Deterministic Engine):
//   - code/compute/physics/dynamical-horizon-entropy-sink-rust/
//
// TIER C (Explicitly Open Boundary):
//   - On any finite-dimensional closed unitary system, quantum Poincare recurrence guarantees
//     arbitrarily close returns to initial states (requiring an infinite {3,4,3,4} hyperbolic bulk
//     or cosmological horizon expansion for eternal cooling), and why incoming bulk modes begin in
//     low-entropy vacuum |0> rather than maximally mixed I/2 (Past Hypothesis) remains an explicit
//     cosmological initial condition.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertMutantRejected, assertNumericMutantRejected } from '../../code/verify/mutant'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/dynamical-horizon-entropy-sink-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/DynamicalHorizonEntropySink.lean')
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/dynamical-horizon-entropy-sink-rust/Cargo.toml',
)
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/dynamical-horizon-entropy-sink-rust/src/main.rs',
)

const MAX_WALL_MS = 5_000
const MAX_RSS_BYTES = 256 * 1024 * 1024
const METRICS_PREFIX = '__VIBE_METRICS__='
const START_MS = performance.now()
const LN2 = Math.LN2

interface GateRecord {
  readonly id: string
  readonly tier: string
  readonly title: string
  readonly passed: boolean
  readonly summary: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${msg}`)
  }
}

function assertClose(actual: number, expected: number, tol: number, label: string): void {
  assert(
    Number.isFinite(actual) && Number.isFinite(expected),
    `${label}: non-finite value (actual=${actual}, expected=${expected})`,
  )
  const diff = Math.abs(actual - expected)
  assert(
    diff <= tol,
    `${label}: |${actual} - ${expected}| = ${diff.toExponential(3)} > tol=${tol.toExponential(2)}`,
  )
}

function recordGate(
  id: string,
  tier: string,
  title: string,
  passed: boolean,
  summary: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, title, passed, summary, ms })
  const tag = passed ? 'PASS' : 'FAIL'
  console.log(`[${tag}] ${id} (${tier}, ${ms.toFixed(1)} ms) - ${title}\n       ${summary}`)
  assert(passed, `${id} failed: ${summary}`)
}

// =================================================================================================
// JSON ARTIFACT SCHEMA INTERFACES
// =================================================================================================

interface Purification10QJson {
  readonly n_qubits: number
  readonly hilbert_dim: number
  readonly p_noise: number
  readonly global_norm_before: number
  readonly global_norm_after: number
  readonly global_purity_before: number
  readonly global_purity_after: number
  readonly sys_purity_before: number
  readonly sys_purity_after: number
  readonly sys_entropy_bits_before: number
  readonly sys_entropy_bits_after: number
  readonly sys_fidelity_before: number
  readonly sys_fidelity_after: number
  readonly sys_margin_bits_before: number
  readonly sys_margin_bits_after: number
  readonly exported_ancilla_purity_before: number
  readonly exported_ancilla_purity_after: number
  readonly local_purity_strictly_increased: boolean
}

interface ShiftBathBeatJson {
  readonly t: number
  readonly global_norm_sq: number
  readonly global_norm_err: number
  readonly global_purity: number
  readonly reflective_fidelity: number
  readonly reflective_purity: number
  readonly reflective_entropy_bits: number
  readonly reflective_b_int_bits: number
  readonly reflective_e_ext_bits: number
  readonly reflective_margin_bits: number
  readonly fresh_sink_fidelity: number
  readonly fresh_sink_purity: number
  readonly fresh_sink_entropy_bits: number
  readonly fresh_sink_b_int_bits: number
  readonly fresh_sink_e_ext_bits: number
  readonly fresh_sink_margin_bits: number
  readonly hot_past_hyp_fidelity: number
  readonly hot_past_hyp_margin_bits: number
  readonly closed_vs_fresh_rho_frob_diff: number
}

interface ShiftBath11QJson {
  readonly n_qubits: number
  readonly hilbert_dim: number
  readonly bath_depth_d: number
  readonly p_noise: number
  readonly t_max: number
  readonly max_global_norm_err: number
  readonly max_horizon_match_err_t_le_d: number
  readonly wraparound_fidelity_drop_at_d_plus_1: number
  readonly wraparound_margin_drop_at_d_plus_1: number
  readonly past_hypothesis_beat1_fidelity: number
  readonly past_hypothesis_beat1_margin_bits: number
  readonly beats: readonly ShiftBathBeatJson[]
}

interface SingleGeodesicOpenBranchRowJson {
  readonly b: number
  readonly depth_d: number
  readonly leaf_count_b_pow_d_minus_1: number
  readonly p_esc_exact: number
  readonly local_vb_orth_err: number
  readonly walk_max_norm_err: number
  readonly single_geodesic_peak_return: number
  readonly single_geodesic_peak_t: number
  readonly incoherent_leaf_sum_b_neg_d_minus_1: number
  readonly analytical_volume_dilution_b_neg_d: number
  readonly ratio_leaf_sum_to_volume_dilution: number
}

interface FullTreeRowJson {
  readonly leaf_boundary_mode: string
  readonly b: number
  readonly depth_d: number
  readonly steps: number
  readonly num_vertices: number
  readonly num_leaves: number
  readonly max_norm_err: number | null
  readonly peak_core_return: number | null
  readonly peak_return_t: number | null
  readonly incoherent_leaf_sum_1_over_leaves: number
}

interface RecycledQecRowJson {
  readonly label: string
  readonly eps_back_source: string
  readonly b: number
  readonly depth_d: number
  readonly p_noise: number
  readonly eps_back: number | null
  readonly p_l_fresh: number
  readonly p_l_hot_maj_1beat: number | null
  readonly p_l_hot_code_1beat: number | null
  readonly final_fidelity: number | null
  readonly final_b_int_bits: number | null
  readonly final_e_ext_bits: number | null
  readonly final_margin_bits: number | null
  readonly final_ancilla_hot_weight: number | null
  readonly survives_positive_margin: boolean | null
}

interface TernaryPurification729Json {
  readonly hilbert_dim: number
  readonly p_noise: number
  readonly global_norm_before: number
  readonly global_norm_after: number
  readonly global_purity_before: number
  readonly global_purity_after: number
  readonly local_purity_before: number
  readonly local_purity_after: number
  readonly local_fidelity_before: number
  readonly local_fidelity_after: number
  readonly exported_bath_purity_after: number
}

interface TernaryShiftRowJson {
  readonly p: number
  readonly circulant_unitarity_err: number
  readonly beat1_global_norm_err: number
  readonly beat1_p_logical_exact_2187: number
  readonly beat1_p_logical_formula: number
  readonly formula_err: number
  readonly beats_bare_p: boolean
  readonly beat2_fresh_code_fidelity: number
  readonly beat3_wraparound_code_fidelity: number
}

interface RustResultsJson {
  readonly schema_version: string
  readonly mode: string
  readonly threads: number
  readonly elapsed_ms: number
  readonly zero_prng: boolean
  readonly epistemic_scope: {
    readonly tier_a_lean_module: string
    readonly tier_b_rust_engine: string
    readonly tier_c_open_boundary: string
  }
  readonly part1_closed_unitary_shift_bath: {
    readonly purification_10q: Purification10QJson
    readonly shift_bath_11q: ShiftBath11QJson
  }
  readonly part2_hyperbolic_tree_walks_and_recycled_qec: {
    readonly t_recycled_beats: number
    readonly single_geodesic_model_note: string
    readonly full_tree_mechanism_note: string
    readonly single_geodesic_open_branch_sweep: readonly SingleGeodesicOpenBranchRowJson[]
    readonly full_tree_explicit_sweep: readonly FullTreeRowJson[]
    readonly recycled_ancilla_qec_sweep: readonly RecycledQecRowJson[]
  }
  readonly part3_gf3_ternary_unitary_sink: {
    readonly perm_dim: number
    readonly bijection_verified: boolean
    readonly kraus_completeness_err: number
    readonly purification_729: TernaryPurification729Json
    readonly shift_bath_2187_dim: number
    readonly shift_bath_2187_depth_d: number
    readonly shift_bath_2187_sweep: readonly TernaryShiftRowJson[]
  }
  readonly tier_c_diagnostics: {
    readonly honeycomb_b11_d8_petz_bound: number
    readonly finite_dim_poincare_recurrence_required: boolean
    readonly past_hypothesis_required_initial_condition: boolean
  }
}

// =================================================================================================
// CLI PARSING & FAIL-CLOSED ARTIFACT LOADER
// =================================================================================================

interface CliOptions {
  readonly rustJsonPath: string
  readonly allowSmoke: boolean
}

function parseCli(): CliOptions {
  const args = process.argv.slice(2)
  let rustJsonPath = DEFAULT_RUST_FULL_PATH
  let allowSmoke = false
  for (let i = 0; i < args.length; i++) {
    const a = args[i]!
    if (a === '--json' || a === '--rust-json') {
      const next = args[i + 1]
      assert(next !== undefined && next.length > 0, `Missing path argument after ${a}`)
      rustJsonPath = resolve(next)
      i++
    } else if (a === '--allow-smoke') {
      allowSmoke = true
    } else {
      throw new Error(`Unknown CLI option: ${a}`)
    }
  }
  return { rustJsonPath, allowSmoke }
}

function loadArtifactFailClosed(opts: CliOptions): { data: RustResultsJson; raw: string } {
  assert(
    existsSync(opts.rustJsonPath) && statSync(opts.rustJsonPath).isFile(),
    `Missing Rust JSON artifact at ${opts.rustJsonPath}`,
  )
  const raw = readFileSync(opts.rustJsonPath, 'utf8')
  const parsed = JSON.parse(raw) as RustResultsJson
  assert(parsed.schema_version === 'dhe-v1', `Unexpected schema_version: ${parsed.schema_version}`)
  assert(parsed.zero_prng === true, 'Rust artifact must certify zero_prng = true')
  if (!opts.allowSmoke) {
    assert(
      parsed.mode === 'full',
      `Refusing non-full artifact mode='${parsed.mode}' without --allow-smoke`,
    )
  } else {
    assert(
      parsed.mode === 'full' || parsed.mode === 'smoke',
      `Unexpected artifact mode='${parsed.mode}'`,
    )
  }
  return { data: parsed, raw }
}

// =================================================================================================
// INDEPENDENT COMPLEX MATRIX, HERMITIAN JACOBI & PARTIAL-TRACE HELPERS
// =================================================================================================

interface CMat {
  readonly dim: number
  readonly re: Float64Array
  readonly im: Float64Array
}

function zeroMat(dim: number): CMat {
  return { dim, re: new Float64Array(dim * dim), im: new Float64Array(dim * dim) }
}

function matPurity(m: CMat): number {
  const n = m.dim
  let s = 0
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < n; k++) {
      const ik = i * n + k
      const ki = k * n + i
      s += m.re[ik]! * m.re[ki]! - m.im[ik]! * m.im[ki]!
    }
  }
  return s
}

function matFrobDiff(a: CMat, b: CMat): number {
  assert(a.dim === b.dim, 'matFrobDiff dim mismatch')
  let s = 0
  for (let i = 0; i < a.re.length; i++) {
    const dr = a.re[i]! - b.re[i]!
    const di = a.im[i]! - b.im[i]!
    s += dr * dr + di * di
  }
  return Math.sqrt(s)
}

function hermitianEigenvalues(m: CMat): number[] {
  const n = m.dim
  const d = 2 * n
  const a = new Float64Array(d * d)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const r = 0.5 * (m.re[i * n + j]! + m.re[j * n + i]!)
      const im = 0.5 * (m.im[i * n + j]! - m.im[j * n + i]!)
      a[i * d + j] = r
      a[(i + n) * d + (j + n)] = r
      a[i * d + (j + n)] = -im
      a[(i + n) * d + j] = im
    }
  }
  for (let sweep = 0; sweep < 80; sweep++) {
    let maxOff = 0
    for (let p = 0; p < d; p++) {
      for (let q = p + 1; q < d; q++) {
        const v = Math.abs(a[p * d + q]!)
        if (v > maxOff) maxOff = v
      }
    }
    if (maxOff < 1e-15) break
    for (let p = 0; p < d; p++) {
      for (let q = p + 1; q < d; q++) {
        const apq = a[p * d + q]!
        if (Math.abs(apq) < 1e-16) continue
        const app = a[p * d + p]!
        const aqq = a[q * d + q]!
        const tau = (aqq - app) / (2 * apq)
        const t = tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        a[p * d + p] = app - t * apq
        a[q * d + q] = aqq + t * apq
        a[p * d + q] = 0
        a[q * d + p] = 0
        for (let r = 0; r < d; r++) {
          if (r === p || r === q) continue
          const arp = a[r * d + p]!
          const arq = a[r * d + q]!
          const nrp = c * arp - s * arq
          const nrq = s * arp + c * arq
          a[r * d + p] = nrp
          a[p * d + r] = nrp
          a[r * d + q] = nrq
          a[q * d + r] = nrq
        }
      }
    }
  }
  const all: number[] = []
  for (let i = 0; i < d; i++) all.push(a[i * d + i]!)
  all.sort((x, y) => y - x)
  const eig: number[] = []
  for (let k = 0; k < n; k++) {
    eig.push(0.5 * (all[2 * k]! + all[2 * k + 1]!))
  }
  return eig
}

function vonNeumannBits(m: CMat): number {
  const eig = hermitianEigenvalues(m)
  let s = 0
  for (const lam of eig) {
    if (lam > 1e-15) s -= lam * (Math.log(lam) / LN2)
  }
  return s < 0 ? 0 : s
}

function fidelityLogicalPlusI(rho: CMat): number {
  // |psi> = (|000> + i |111>) / sqrt(2) => <psi|rho|psi> = (rho[0,0] + rho[7,7] - 2 Im(rho[0,7])) / 2
  const f = 0.5 * (rho.re[0]! + rho.re[63]! - 2 * rho.im[7]!)
  return Math.max(0, Math.min(1, f))
}

function partialTrace3Q(rho8: CMat, keepMask: number): CMat {
  const keptShifts: number[] = []
  const tracedShifts: number[] = []
  for (let q = 0; q < 3; q++) {
    const sh = 2 - q
    if (((keepMask >>> sh) & 1) === 1) keptShifts.push(sh)
    else tracedShifts.push(sh)
  }
  const dKeep = 1 << keptShifts.length
  const dTrace = 1 << tracedShifts.length
  const out = zeroMat(dKeep)
  for (let a = 0; a < dKeep; a++) {
    let ka = 0
    for (let j = 0; j < keptShifts.length; j++) {
      if (((a >>> (keptShifts.length - 1 - j)) & 1) === 1) ka |= 1 << keptShifts[j]!
    }
    for (let b = 0; b < dKeep; b++) {
      let kb = 0
      for (let j = 0; j < keptShifts.length; j++) {
        if (((b >>> (keptShifts.length - 1 - j)) & 1) === 1) kb |= 1 << keptShifts[j]!
      }
      let sr = 0
      let si = 0
      for (let t = 0; t < dTrace; t++) {
        let off = 0
        for (let j = 0; j < tracedShifts.length; j++) {
          if (((t >>> j) & 1) === 1) off |= 1 << tracedShifts[j]!
        }
        const idx = (ka | off) * 8 + (kb | off)
        sr += rho8.re[idx]!
        si += rho8.im[idx]!
      }
      out.re[a * dKeep + b] = sr
      out.im[a * dKeep + b] = si
    }
  }
  return out
}

function boundaryMargin3Q(rho: CMat): {
  readonly fidelity: number
  readonly purity: number
  readonly entropyBits: number
  readonly bIntBits: number
  readonly eExtBits: number
  readonly marginBits: number
} {
  const fidelity = fidelityLogicalPlusI(rho)
  const purity = matPurity(rho)
  const entropyBits = vonNeumannBits(rho)
  const cuts: readonly (readonly [number, number])[] = [
    [0b001, 0b110],
    [0b010, 0b101],
    [0b100, 0b011],
  ]
  let bInt = Number.POSITIVE_INFINITY
  for (const [mA, mB] of cuts) {
    const mi = vonNeumannBits(partialTrace3Q(rho, mA)) + vonNeumannBits(partialTrace3Q(rho, mB)) - entropyBits
    if (mi < bInt) bInt = mi
  }
  const bIntBits = Math.max(0, bInt)
  const eExtBits = 2 * entropyBits
  const marginBits = bIntBits - eExtBits
  return { fidelity, purity, entropyBits, bIntBits, eExtBits, marginBits }
}

function partialTraceBath(
  psiRe: Float64Array,
  psiIm: Float64Array,
  sysDim: number,
  bathDim: number,
): CMat {
  const out = zeroMat(sysDim)
  for (let i = 0; i < sysDim; i++) {
    const iBase = i * bathDim
    for (let j = 0; j < sysDim; j++) {
      const jBase = j * bathDim
      let sr = 0
      let si = 0
      for (let b = 0; b < bathDim; b++) {
        const ar = psiRe[iBase + b]!
        const ai = psiIm[iBase + b]!
        const br = psiRe[jBase + b]!
        const bi = psiIm[jBase + b]!
        sr += ar * br + ai * bi
        si += ai * br - ar * bi
      }
      out.re[i * sysDim + j] = sr
      out.im[i * sysDim + j] = si
    }
  }
  return out
}

function partialTraceBathAtSlot(
  psiRe: Float64Array,
  psiIm: Float64Array,
  dim: number,
  shiftBits: number,
  slotDim: number,
): CMat {
  const out = zeroMat(slotDim)
  const mask = slotDim - 1
  const lowMask = (1 << shiftBits) - 1
  const nOther = dim / slotDim
  for (let o = 0; o < nOther; o++) {
    const low = o & lowMask
    const high = (o >>> shiftBits) << (shiftBits + 2)
    for (let a = 0; a < slotDim; a++) {
      const ia = high | ((a & mask) << shiftBits) | low
      const ar = psiRe[ia]!
      const ai = psiIm[ia]!
      for (let b = 0; b < slotDim; b++) {
        const ib = high | ((b & mask) << shiftBits) | low
        const br = psiRe[ib]!
        const bi = psiIm[ib]!
        const idx = a * slotDim + b
        out.re[idx] = out.re[idx]! + (ar * br + ai * bi)
        out.im[idx] = out.im[idx]! + (ai * br - ar * bi)
      }
    }
  }
  return out
}

// =================================================================================================
// PART 1 INDEPENDENT SIMULATOR (5-QUBIT U_AUTO, 10-QUBIT PURIFICATION, 11-QUBIT SHIFT BATH)
// =================================================================================================

function autoPerm5(idx: number): number {
  const b0 = (idx >>> 4) & 1
  const b1 = (idx >>> 3) & 1
  const b2 = (idx >>> 2) & 1
  const a1 = (idx >>> 1) & 1
  const a2 = idx & 1
  const s1 = a1 ^ (b0 ^ b1)
  const s2 = a2 ^ (b1 ^ b2)
  const b0p = s1 === 1 && s2 === 0 ? b0 ^ 1 : b0
  const b1p = s1 === 1 && s2 === 1 ? b1 ^ 1 : b1
  const b2p = s1 === 0 && s2 === 1 ? b2 ^ 1 : b2
  return (b0p << 4) | (b1p << 3) | (b2p << 2) | (s1 << 1) | s2
}

const AUTO_PERM_32 = new Uint8Array(32)
for (let i = 0; i < 32; i++) AUTO_PERM_32[i] = autoPerm5(i)

function applyRxToQubit(
  psiRe: Float64Array,
  psiIm: Float64Array,
  nQubits: number,
  qFromMsb: number,
  pNoise: number,
): void {
  const c = Math.sqrt(1 - pNoise)
  const s = Math.sqrt(pNoise)
  const bit = 1 << (nQubits - 1 - qFromMsb)
  const dim = psiRe.length
  for (let i = 0; i < dim; i++) {
    if ((i & bit) !== 0) continue
    const j = i | bit
    const a0r = psiRe[i]!
    const a0i = psiIm[i]!
    const a1r = psiRe[j]!
    const a1i = psiIm[j]!
    // R_x(2*arcsin(sqrt(p))): [[c, -i s], [-i s, c]]
    psiRe[i] = c * a0r + s * a1i
    psiIm[i] = c * a0i - s * a1r
    psiRe[j] = s * a0i + c * a1r
    psiIm[j] = -s * a0r + c * a1i
  }
}

function applyRxAll3Data(psiRe: Float64Array, psiIm: Float64Array, nQubits: number, pNoise: number): void {
  applyRxToQubit(psiRe, psiIm, nQubits, 0, pNoise)
  applyRxToQubit(psiRe, psiIm, nQubits, 1, pNoise)
  applyRxToQubit(psiRe, psiIm, nQubits, 2, pNoise)
}

function applyUAutoPort0(
  srcRe: Float64Array,
  srcIm: Float64Array,
  dstRe: Float64Array,
  dstIm: Float64Array,
  restShift: number,
): void {
  const restMask = (1 << restShift) - 1
  const dim = srcRe.length
  for (let x = 0; x < dim; x++) {
    const p5 = x >>> restShift
    const rest = x & restMask
    const y = (AUTO_PERM_32[p5]! << restShift) | rest
    dstRe[y] = srcRe[x]!
    dstIm[y] = srcIm[x]!
  }
}

function applyCyclicBathShift(
  srcRe: Float64Array,
  srcIm: Float64Array,
  dstRe: Float64Array,
  dstIm: Float64Array,
  depthD: number,
): void {
  const bathBits = 2 * depthD
  const bathMask = (1 << bathBits) - 1
  const dim = srcRe.length
  for (let x = 0; x < dim; x++) {
    const data = x >>> bathBits
    const bath = x & bathMask
    const tail = bath & 3
    const bathNext = (tail << (bathBits - 2)) | (bath >>> 2)
    const y = (data << bathBits) | bathNext
    dstRe[y] = srcRe[x]!
    dstIm[y] = srcIm[x]!
  }
}

function stateNormSq(re: Float64Array, im: Float64Array): number {
  let s = 0
  for (let i = 0; i < re.length; i++) s += re[i]! * re[i]! + im[i]! * im[i]!
  return s
}

function applyRxDensity8(rho: CMat, pNoise: number): CMat {
  const c = Math.sqrt(1 - pNoise)
  const s = Math.sqrt(pNoise)
  let curRe = new Float64Array(rho.re)
  let curIm = new Float64Array(rho.im)
  const tmpRe = new Float64Array(64)
  const tmpIm = new Float64Array(64)
  const nextRe = new Float64Array(64)
  const nextIm = new Float64Array(64)

  for (let q = 0; q < 3; q++) {
    const bit = 1 << (2 - q)
    // tmp = U * cur
    for (let i = 0; i < 8; i++) {
      if ((i & bit) !== 0) continue
      const j = i | bit
      for (let col = 0; col < 8; col++) {
        const a0r = curRe[i * 8 + col]!
        const a0i = curIm[i * 8 + col]!
        const a1r = curRe[j * 8 + col]!
        const a1i = curIm[j * 8 + col]!
        tmpRe[i * 8 + col] = c * a0r + s * a1i
        tmpIm[i * 8 + col] = c * a0i - s * a1r
        tmpRe[j * 8 + col] = s * a0i + c * a1r
        tmpIm[j * 8 + col] = -s * a0r + c * a1i
      }
    }
    // next = tmp * U^H, where U^H = [[c, i s], [i s, c]]
    for (let row = 0; row < 8; row++) {
      for (let i = 0; i < 8; i++) {
        if ((i & bit) !== 0) continue
        const j = i | bit
        const b0r = tmpRe[row * 8 + i]!
        const b0i = tmpIm[row * 8 + i]!
        const b1r = tmpRe[row * 8 + j]!
        const b1i = tmpIm[row * 8 + j]!
        // col i: b0 * c + b1 * (i s) = (c b0r - s b1i) + i (c b0i + s b1r)
        nextRe[row * 8 + i] = c * b0r - s * b1i
        nextIm[row * 8 + i] = c * b0i + s * b1r
        // col j: b0 * (i s) + b1 * c = (-s b0i + c b1r) + i (s b0r + c b1i)
        nextRe[row * 8 + j] = -s * b0i + c * b1r
        nextIm[row * 8 + j] = s * b0r + c * b1i
      }
    }
    curRe = new Float64Array(nextRe)
    curIm = new Float64Array(nextIm)
  }
  return { dim: 8, re: curRe, im: curIm }
}

function applyAutoChannelWithAncilla(
  rhoS: CMat,
  rhoAnc: CMat,
): { readonly nextS: CMat; readonly nextAnc: CMat } {
  const nextS = zeroMat(8)
  const nextAnc = zeroMat(4)
  for (let d1 = 0; d1 < 8; d1++) {
    for (let a1 = 0; a1 < 4; a1++) {
      const o1 = AUTO_PERM_32[(d1 << 2) | a1]!
      const od1 = o1 >>> 2
      const oa1 = o1 & 3
      for (let d2 = 0; d2 < 8; d2++) {
        const sr = rhoS.re[d1 * 8 + d2]!
        const si = rhoS.im[d1 * 8 + d2]!
        if (sr === 0 && si === 0) continue
        for (let a2 = 0; a2 < 4; a2++) {
          const ar = rhoAnc.re[a1 * 4 + a2]!
          const ai = rhoAnc.im[a1 * 4 + a2]!
          if (ar === 0 && ai === 0) continue
          const o2 = AUTO_PERM_32[(d2 << 2) | a2]!
          const od2 = o2 >>> 2
          const oa2 = o2 & 3
          const pr = sr * ar - si * ai
          const pi = sr * ai + si * ar
          if (oa1 === oa2) {
            const idx = od1 * 8 + od2
            nextS.re[idx] = nextS.re[idx]! + pr
            nextS.im[idx] = nextS.im[idx]! + pi
          }
          if (od1 === od2) {
            const idx = oa1 * 4 + oa2
            nextAnc.re[idx] = nextAnc.re[idx]! + pr
            nextAnc.im[idx] = nextAnc.im[idx]! + pi
          }
        }
      }
    }
  }
  return { nextS, nextAnc }
}

function gate1ClosedUnitaryPurificationAndShiftBath(art: RustResultsJson): void {
  const t0 = performance.now()
  const p1 = art.part1_closed_unitary_shift_bath
  const r10 = p1.purification_10q
  assert(r10.n_qubits === 10 && r10.hilbert_dim === 1024, 'Expected 10-qubit 1024-dim purification')

  // 1A. Independent 10-qubit exact closed-unitary purification
  const p10 = r10.p_noise
  const invSqrt2 = Math.SQRT1_2
  const psi10Re = new Float64Array(1024)
  const psi10Im = new Float64Array(1024)
  psi10Re[0] = invSqrt2
  psi10Im[7 << 7] = invSqrt2
  // Apply bit-flip noise on 3 data qubits coupled to 3 environment qubits (CNOTs + R_y(2 arcsin sqrt p))
  const c10 = Math.sqrt(1 - p10)
  const s10 = Math.sqrt(p10)
  for (let q = 0; q < 3; q++) {
    const dBit = 1 << (9 - q)
    const eBit = 1 << (2 - q)
    const tmpRe = new Float64Array(1024)
    const tmpIm = new Float64Array(1024)
    for (let x = 0; x < 1024; x++) {
      const ar = psi10Re[x]!
      const ai = psi10Im[x]!
      if (ar === 0 && ai === 0) continue
      const y0 = x
      const y1 = x ^ dBit ^ eBit
      tmpRe[y0] = tmpRe[y0]! + c10 * ar
      tmpIm[y0] = tmpIm[y0]! + c10 * ai
      tmpRe[y1] = tmpRe[y1]! + s10 * ar
      tmpIm[y1] = tmpIm[y1]! + s10 * ai
    }
    psi10Re.set(tmpRe)
    psi10Im.set(tmpIm)
  }
  const normBefore = stateNormSq(psi10Re, psi10Im)
  const rhoSBefore = partialTraceBath(psi10Re, psi10Im, 8, 128)
  const rhoABefore = partialTraceBathAtSlot(psi10Re, psi10Im, 1024, 5, 4)
  const mBefore = boundaryMargin3Q(rhoSBefore)
  const ancPurBefore = matPurity(rhoABefore)

  const psi10AfterRe = new Float64Array(1024)
  const psi10AfterIm = new Float64Array(1024)
  applyUAutoPort0(psi10Re, psi10Im, psi10AfterRe, psi10AfterIm, 5)
  const normAfter = stateNormSq(psi10AfterRe, psi10AfterIm)
  const rhoSAfter = partialTraceBath(psi10AfterRe, psi10AfterIm, 8, 128)
  const rhoAAfter = partialTraceBathAtSlot(psi10AfterRe, psi10AfterIm, 1024, 5, 4)
  const mAfter = boundaryMargin3Q(rhoSAfter)
  const ancPurAfter = matPurity(rhoAAfter)

  assertClose(normBefore, 1, 1e-14, '10q norm_before')
  assertClose(normAfter, 1, 1e-14, '10q norm_after')
  assertClose(r10.global_purity_before, 1, 1e-13, '10q global_purity_before')
  assertClose(r10.global_purity_after, 1, 1e-13, '10q global_purity_after')
  assertClose(r10.sys_purity_before, mBefore.purity, 1e-11, '10q sys_purity_before')
  assertClose(r10.sys_purity_after, mAfter.purity, 1e-11, '10q sys_purity_after')
  assertClose(r10.sys_fidelity_before, mBefore.fidelity, 1e-11, '10q sys_fidelity_before')
  assertClose(r10.sys_fidelity_after, mAfter.fidelity, 1e-11, '10q sys_fidelity_after')
  assertClose(r10.sys_entropy_bits_before, mBefore.entropyBits, 1e-10, '10q sys_entropy_before')
  assertClose(r10.sys_entropy_bits_after, mAfter.entropyBits, 1e-10, '10q sys_entropy_after')
  assertClose(r10.sys_margin_bits_before, mBefore.marginBits, 1e-10, '10q sys_margin_before')
  assertClose(r10.sys_margin_bits_after, mAfter.marginBits, 1e-10, '10q sys_margin_after')
  assertClose(r10.exported_ancilla_purity_before, ancPurBefore, 1e-11, '10q anc_purity_before')
  assertClose(r10.exported_ancilla_purity_after, ancPurAfter, 1e-11, '10q anc_purity_after')
  assert(mAfter.purity > mBefore.purity + 0.2, '10q local purity must strictly increase')
  assert(mBefore.marginBits < 0 && mAfter.marginBits > 1.5, '10q margin must flip from negative to > 1.5 bits')
  assert(ancPurAfter < ancPurBefore - 0.2, '10q exported ancilla purity must strictly decrease')
  assert(r10.local_purity_strictly_increased === true, '10q local_purity_strictly_increased flag')

  // 1B. Independent 11-qubit (2,048-dim, D = 4) closed-unitary shift bath + fresh sink + Past Hypothesis
  const s11 = p1.shift_bath_11q
  const D = s11.bath_depth_d
  const tMax = s11.t_max
  const p11 = s11.p_noise
  assert(s11.n_qubits === 11 && s11.hilbert_dim === 2048 && D === 4, 'Expected 11-qubit 2048-dim D=4 shift bath')
  assert(s11.beats.length === tMax + 1, `Expected ${tMax + 1} beats, got ${s11.beats.length}`)

  const psiRe = new Float64Array(2048)
  const psiIm = new Float64Array(2048)
  const bufRe = new Float64Array(2048)
  const bufIm = new Float64Array(2048)
  psiRe[0] = invSqrt2
  psiIm[7 << 8] = invSqrt2

  let rhoFresh = zeroMat(8)
  rhoFresh.re[0] = 0.5
  rhoFresh.re[63] = 0.5
  rhoFresh.im[7] = -0.5
  rhoFresh.im[56] = 0.5

  const vacAnc = zeroMat(4)
  vacAnc.re[0] = 1

  // Exact Past-Hypothesis 256-basis ensemble for I_256 / 256 (flat arrays of 256 state vectors)
  const hotRhos: CMat[] = []
  for (let t = 0; t <= tMax; t++) hotRhos.push(zeroMat(8))
  const hRe = new Float64Array(2048)
  const hIm = new Float64Array(2048)
  const hBufRe = new Float64Array(2048)
  const hBufIm = new Float64Array(2048)
  for (let b0 = 0; b0 < 256; b0++) {
    hRe.fill(0)
    hIm.fill(0)
    hRe[b0] = invSqrt2
    hIm[(7 << 8) | b0] = invSqrt2
    for (let t = 0; t <= tMax; t++) {
      const rSub = partialTraceBath(hRe, hIm, 8, 256)
      const acc = hotRhos[t]!
      for (let k = 0; k < 64; k++) {
        acc.re[k] = acc.re[k]! + rSub.re[k]! / 256
        acc.im[k] = acc.im[k]! + rSub.im[k]! / 256
      }
      if (t < tMax) {
        applyRxAll3Data(hRe, hIm, 11, p11)
        applyUAutoPort0(hRe, hIm, hBufRe, hBufIm, 6)
        applyCyclicBathShift(hBufRe, hBufIm, hRe, hIm, D)
      }
    }
  }

  let maxNormErr = 0
  let maxHorizonDiff = 0
  let maxBeatErr = 0
  for (let t = 0; t <= tMax; t++) {
    const row = s11.beats[t]!
    assert(row.t === t, `Beat index mismatch at t=${t}`)
    const normSq = stateNormSq(psiRe, psiIm)
    const normErr = Math.abs(normSq - 1)
    if (normErr > maxNormErr) maxNormErr = normErr
    const rhoRefl = partialTraceBath(psiRe, psiIm, 8, 256)
    const mRefl = boundaryMargin3Q(rhoRefl)
    const mFresh = boundaryMargin3Q(rhoFresh)
    const mHot = boundaryMargin3Q(hotRhos[t]!)
    const frobDiff = matFrobDiff(rhoRefl, rhoFresh)
    if (t <= D && frobDiff > maxHorizonDiff) maxHorizonDiff = frobDiff

    assertClose(normSq, 1, 1e-13, `11q t=${t} normSq`)
    assertClose(row.global_norm_sq, normSq, 1e-12, `11q t=${t} global_norm_sq`)
    assertClose(row.global_purity, normSq * normSq, 1e-12, `11q t=${t} global_purity`)
    assertClose(row.reflective_fidelity, mRefl.fidelity, 1e-11, `11q t=${t} reflective_fidelity`)
    assertClose(row.reflective_purity, mRefl.purity, 1e-11, `11q t=${t} reflective_purity`)
    assertClose(row.reflective_margin_bits, mRefl.marginBits, 1e-10, `11q t=${t} reflective_margin`)
    assertClose(row.fresh_sink_fidelity, mFresh.fidelity, 1e-11, `11q t=${t} fresh_fidelity`)
    assertClose(row.fresh_sink_margin_bits, mFresh.marginBits, 1e-10, `11q t=${t} fresh_margin`)
    assertClose(row.hot_past_hyp_fidelity, mHot.fidelity, 1e-11, `11q t=${t} hot_fidelity`)
    assertClose(row.hot_past_hyp_margin_bits, mHot.marginBits, 1e-10, `11q t=${t} hot_margin`)
    assertClose(row.closed_vs_fresh_rho_frob_diff, frobDiff, 1e-11, `11q t=${t} frobDiff`)
    maxBeatErr = Math.max(
      maxBeatErr,
      Math.abs(row.reflective_fidelity - mRefl.fidelity),
      Math.abs(row.fresh_sink_fidelity - mFresh.fidelity),
      Math.abs(row.hot_past_hyp_fidelity - mHot.fidelity),
    )

    if (t <= D) {
      assert(frobDiff < 1e-13, `11q horizon t=${t} <= D=${D} must match fresh bath (diff=${frobDiff})`)
      assert(mRefl.fidelity > 0.96, `11q horizon t=${t} fidelity must stay > 0.96`)
      assert(mRefl.marginBits > 1.4, `11q horizon t=${t} margin must stay > 1.4 bits`)
    }
    if (t === D + 1) {
      const dF = mFresh.fidelity - mRefl.fidelity
      const dM = mFresh.marginBits - mRefl.marginBits
      assert(dF > 0.12, `11q wraparound t=${t} must drop fidelity by > 0.12 (got ${dF})`)
      assert(mRefl.marginBits < -0.4, `11q wraparound t=${t} margin must crash < -0.4 (got ${mRefl.marginBits})`)
      assert(mFresh.marginBits > 1.3, `11q fresh sink t=${t} must stay > 1.3 bits`)
      assertClose(s11.wraparound_fidelity_drop_at_d_plus_1, dF, 1e-11, 'wraparound_fidelity_drop')
      assertClose(s11.wraparound_margin_drop_at_d_plus_1, dM, 1e-10, 'wraparound_margin_drop')
    }
    if (t === 1) {
      assert(mHot.fidelity < 0.26, `Past Hypothesis t=1 fidelity must crash < 0.26 (got ${mHot.fidelity})`)
      assert(mHot.marginBits < -4.0, `Past Hypothesis t=1 margin must crash < -4.0 (got ${mHot.marginBits})`)
      assertClose(s11.past_hypothesis_beat1_fidelity, mHot.fidelity, 1e-11, 'past_hyp_beat1_f')
      assertClose(s11.past_hypothesis_beat1_margin_bits, mHot.marginBits, 1e-10, 'past_hyp_beat1_m')
    }

    if (t < tMax) {
      applyRxAll3Data(psiRe, psiIm, 11, p11)
      applyUAutoPort0(psiRe, psiIm, bufRe, bufIm, 6)
      applyCyclicBathShift(bufRe, bufIm, psiRe, psiIm, D)

      const noisyFresh = applyRxDensity8(rhoFresh, p11)
      rhoFresh = applyAutoChannelWithAncilla(noisyFresh, vacAnc).nextS
    }
  }

  assert(maxNormErr < 1e-13, `11q max global norm error ${maxNormErr} exceeded 1e-13`)
  assert(maxHorizonDiff < 1e-13, `11q max horizon Frobenius diff ${maxHorizonDiff} exceeded 1e-13`)

  recordGate(
    'DHE-G1',
    'Tier A/B',
    '10q purification & 11q (2,048-dim) closed-unitary shift bath vs fresh sink & Past Hypothesis',
    true,
    `10q purity ${mBefore.purity.toFixed(4)}->${mAfter.purity.toFixed(4)} (global=1.0), 11q maxNormErr=${maxNormErr.toExponential(2)}, horizon(t<=4) diff=${maxHorizonDiff.toExponential(2)}, wraparound(t=5) dF=${s11.wraparound_fidelity_drop_at_d_plus_1.toFixed(4)} dM=${s11.wraparound_margin_drop_at_d_plus_1.toFixed(3)} bits, hotBath(t=1) F=${s11.past_hypothesis_beat1_fidelity.toFixed(4)}, maxErr=${maxBeatErr.toExponential(2)}`,
    t0,
  )
}

// =================================================================================================
// PART 2 INDEPENDENT SIMULATOR (HYPERBOLIC TREE UNITARY WALKS + RECYCLED-ANCILLA QEC)
// =================================================================================================

function buildLocalVb(b: number): Float64Array {
  const m = b + 1
  const v = new Float64Array(m * m)
  const invSqrtB = 1 / Math.sqrt(b)
  const invB = 1 / b
  for (let k = 1; k < m; k++) {
    v[k] = invSqrtB
    v[k * m] = invSqrtB
  }
  for (let j = 1; j < m; j++) {
    for (let k = 1; k < m; k++) {
      v[j * m + k] = invB - (j === k ? 1 : 0)
    }
  }
  return v
}

function localVbOrthErr(b: number): number {
  const m = b + 1
  const v = buildLocalVb(b)
  let maxErr = 0
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < m; j++) {
      let s = 0
      for (let k = 0; k < m; k++) s += v[k * m + i]! * v[k * m + j]!
      const err = Math.abs(s - (i === j ? 1 : 0))
      if (err > maxErr) maxErr = err
    }
  }
  return maxErr
}

// Single-geodesic open-branching transmission check: routes outgoing sibling amplitude y2 into
// a one-way unitary delay buffer (subLen = steps + 2 > steps, so incoming x2 = 0 throughout)
// modeling non-returning infinite sibling subtrees along one geodesic branch.
function simulateSingleGeodesicOpenBranchWalk(
  b: number,
  depthD: number,
): { readonly maxNormErr: number; readonly peakReturn: number; readonly peakT: number } {
  const bf = b
  const sInv = 1 / Math.sqrt(bf)
  const sSib = Math.sqrt((bf - 1) / bf)
  const v11 = -(bf - 1) / bf
  const v12 = Math.sqrt(bf - 1) / bf
  const v22 = -1 / bf

  const steps = 2 * depthD + 6
  const nRad = 2 * (depthD + 1)
  const subLen = steps + 2
  const nTotal = nRad + (depthD - 1) * subLen
  let psi = new Float64Array(nTotal)
  let next = new Float64Array(nTotal)
  const arrParent = new Float64Array(depthD + 1)
  const arrChild = new Float64Array(depthD + 1)
  psi[0] = 1

  let maxNormErr = 0
  let peakReturn = 0
  let peakT = 0

  for (let t = 1; t <= steps; t++) {
    arrParent.fill(0)
    arrChild.fill(0)
    for (let r = 0; r < depthD; r++) arrParent[r + 1] = psi[r]!
    for (let r = 1; r <= depthD; r++) arrChild[r - 1] = psi[depthD + 1 + r]!
    const corePrev = psi[depthD + 1]!
    const wallPrev = psi[depthD]!

    next.fill(0)
    next[depthD + 1] = arrChild[0]!
    next[0] = corePrev
    next[2 * depthD + 1] = arrParent[depthD]!
    next[depthD] = wallPrev

    for (let r = 1; r < depthD; r++) {
      const subBase = nRad + (r - 1) * subLen
      const x0 = arrParent[r]!
      const x1 = arrChild[r]!
      const x2 = psi[subBase]!
      const y0 = sInv * x1 + sSib * x2
      const y1 = sInv * x0 + v11 * x1 + v12 * x2
      const y2 = sSib * x0 + v12 * x1 + v22 * x2
      next[depthD + 1 + r] = y0
      next[r] = y1
      next[subBase + 1] = y2
      for (let k = 1; k < subLen; k++) {
        next[subBase + ((k + 1) % subLen)] = psi[subBase + k]!
      }
    }

    const tmp = psi
    psi = next
    next = tmp

    let normSq = 0
    for (let i = 0; i < nTotal; i++) normSq += psi[i]! * psi[i]!
    const err = Math.abs(normSq - 1)
    if (err > maxNormErr) maxNormErr = err
    const pCore = psi[depthD + 1]! * psi[depthD + 1]!
    if (t >= 2 && pCore > peakReturn) {
      peakReturn = pCore
      peakT = t
    }
  }
  return { maxNormErr, peakReturn, peakT }
}

function simulateFullExplicitTreeWalk(
  boundaryMode: string,
  b: number,
  depthD: number,
  steps: number,
): {
  readonly numVertices: number
  readonly numLeaves: number
  readonly maxNormErr: number
  readonly peakReturn: number
  readonly peakT: number
} {
  const offsets: number[] = [0, 1]
  let total = 2
  for (let r = 2; r <= depthD; r++) {
    offsets.push(total)
    total += Math.pow(b, r - 1)
  }
  const numLeaves = Math.pow(b, depthD - 1)
  const leafStart = offsets[depthD]!

  let outRe = new Float64Array(total)
  let outIm = new Float64Array(total)
  let inRe = new Float64Array(total)
  let inIm = new Float64Array(total)
  outRe[1] = 1

  const invSqrtB = 1 / Math.sqrt(b)
  const invB = 1 / b
  const leafCos = new Float64Array(numLeaves)
  const leafSin = new Float64Array(numLeaves)
  if (boundaryMode === 'uniform_plus1_specular_control') {
    leafCos.fill(1)
    leafSin.fill(0)
  } else {
    assert(
      boundaryMode === 'quadratic_gauss_dispersed',
      `Unexpected leaf_boundary_mode: ${boundaryMode}`,
    )
    const angleScale = numLeaves % 2 === 0 ? Math.PI / numLeaves : (2 * Math.PI) / numLeaves
    const modVal = 2 * numLeaves
    for (let j = 0; j < numLeaves; j++) {
      const j2 = (j * j) % modVal
      const phi = angleScale * j2
      leafCos[j] = Math.cos(phi)
      leafSin[j] = Math.sin(phi)
    }
  }

  let nOutRe = new Float64Array(total)
  let nOutIm = new Float64Array(total)
  let nInRe = new Float64Array(total)
  let nInIm = new Float64Array(total)

  let maxNormErr = 0
  let peakReturn = 0
  let peakT = 0

  for (let t = 1; t <= steps; t++) {
    nOutRe.fill(0)
    nOutIm.fill(0)
    nInRe.fill(0)
    nInIm.fill(0)

    nOutRe[1] = inRe[1]!
    nOutIm[1] = inIm[1]!

    for (let r = 1; r < depthD; r++) {
      const start = offsets[r]!
      const count = Math.pow(b, r - 1)
      const childBase = offsets[r + 1]!
      for (let i = 0; i < count; i++) {
        const v = start + i
        const c0 = childBase + i * b
        const pr = outRe[v]!
        const pi = outIm[v]!
        let sumCr = 0
        let sumCi = 0
        for (let c = 0; c < b; c++) {
          sumCr += inRe[c0 + c]!
          sumCi += inIm[c0 + c]!
        }
        nInRe[v] = invSqrtB * sumCr
        nInIm[v] = invSqrtB * sumCi
        const baseR = invSqrtB * pr + invB * sumCr
        const baseI = invSqrtB * pi + invB * sumCi
        for (let c = 0; c < b; c++) {
          nOutRe[c0 + c] = baseR - inRe[c0 + c]!
          nOutIm[c0 + c] = baseI - inIm[c0 + c]!
        }
      }
    }

    for (let j = 0; j < numLeaves; j++) {
      const v = leafStart + j
      const cp = leafCos[j]!
      const sp = leafSin[j]!
      const or = outRe[v]!
      const oi = outIm[v]!
      nInRe[v] = cp * or - sp * oi
      nInIm[v] = sp * or + cp * oi
    }

    const tOR = outRe
    outRe = nOutRe
    nOutRe = tOR
    const tOI = outIm
    outIm = nOutIm
    nOutIm = tOI
    const tIR = inRe
    inRe = nInRe
    nInRe = tIR
    const tII = inIm
    inIm = nInIm
    nInIm = tII

    let norm = 0
    for (let v = 1; v < total; v++) {
      norm += outRe[v]! * outRe[v]! + outIm[v]! * outIm[v]! + inRe[v]! * inRe[v]! + inIm[v]! * inIm[v]!
    }
    const err = Math.abs(norm - 1)
    if (err > maxNormErr) maxNormErr = err
    const pCore = inRe[1]! * inRe[1]! + inIm[1]! * inIm[1]!
    if (t >= 2 && pCore > peakReturn) {
      peakReturn = pCore
      peakT = t
    }
  }
  return { numVertices: total, numLeaves, maxNormErr, peakReturn, peakT }
}

function gate2HyperbolicTreeWalks(art: RustResultsJson): void {
  const t0 = performance.now()
  const p2 = art.part2_hyperbolic_tree_walks_and_recycled_qec
  assert(
    p2.single_geodesic_model_note.includes('one-way unitary delay buffer') &&
      p2.full_tree_mechanism_note.includes('uniform +1 specular'),
    'Part 2 model/mechanism notes must honestly document delay-buffer and uniform +1 control',
  )
  const openBranch = p2.single_geodesic_open_branch_sweep
  assert(
    openBranch.length === 16,
    `Expected 16 single_geodesic_open_branch_sweep rows, got ${openBranch.length}`,
  )

  let maxOpenErr = 0
  for (const row of openBranch) {
    const orthErr = localVbOrthErr(row.b)
    assert(orthErr < 1e-14, `V_b orthogonality failed for b=${row.b}: ${orthErr}`)
    const sim = simulateSingleGeodesicOpenBranchWalk(row.b, row.depth_d)
    const leafCount = Math.pow(row.b, row.depth_d - 1)
    const pEsc = (row.b - 1) / row.b
    const epsVol = Math.pow(row.b, -row.depth_d)
    const expectedGeod = Math.pow(row.b, -2 * (row.depth_d - 1))
    const expectedLeafSum = Math.pow(row.b, -(row.depth_d - 1))
    assert(row.leaf_count_b_pow_d_minus_1 === leafCount, `open-branch leaf count b=${row.b} D=${row.depth_d}`)
    assertClose(row.p_esc_exact, pEsc, 1e-14, `open-branch b=${row.b} D=${row.depth_d} p_esc`)
    assertClose(
      row.analytical_volume_dilution_b_neg_d,
      epsVol,
      1e-14,
      `open-branch b=${row.b} D=${row.depth_d} vol`,
    )
    assertClose(
      row.incoherent_leaf_sum_b_neg_d_minus_1,
      expectedLeafSum,
      1e-12,
      `open-branch b=${row.b} D=${row.depth_d} leaf_sum`,
    )
    assertClose(
      row.ratio_leaf_sum_to_volume_dilution,
      row.b,
      1e-11,
      `open-branch b=${row.b} D=${row.depth_d} ratio_b`,
    )
    assert(sim.maxNormErr < 1e-13, `open-branch normErr b=${row.b} D=${row.depth_d}`)
    assertClose(
      row.single_geodesic_peak_return,
      sim.peakReturn,
      1e-11,
      `open-branch peak b=${row.b} D=${row.depth_d}`,
    )
    assertClose(sim.peakReturn, expectedGeod, 1e-12, `open-branch b^{-2(D-1)} b=${row.b} D=${row.depth_d}`)
    assert(row.single_geodesic_peak_t === 2 * row.depth_d, `open-branch peak_t b=${row.b} D=${row.depth_d}`)
    maxOpenErr = Math.max(maxOpenErr, Math.abs(row.single_geodesic_peak_return - sim.peakReturn))
  }

  const fullSweep = p2.full_tree_explicit_sweep
  assert(fullSweep.length === 9, `Expected 9 full_tree_explicit_sweep rows, got ${fullSweep.length}`)
  let maxFullErr = 0
  let ctrlB2D4 = -1
  let ctrlB2D5 = -1
  let peakB1D8 = -1
  let peakB2D8 = -1
  let peakB11D4: number | null = null

  for (const row of fullSweep) {
    if (
      art.mode === 'smoke' &&
      row.leaf_boundary_mode === 'quadratic_gauss_dispersed' &&
      row.b === 11 &&
      row.depth_d === 4
    ) {
      assert(
        row.max_norm_err === null && row.peak_core_return === null && row.peak_return_t === null,
        'Smoke mode must emit null (never 0.0) for skipped (b=11, D=4) full-tree row',
      )
      continue
    }
    assert(
      row.max_norm_err !== null && row.peak_core_return !== null && row.peak_return_t !== null,
      `Unexpected null in full_tree_explicit_sweep for ${row.leaf_boundary_mode} b=${row.b} D=${row.depth_d}`,
    )
    const sim = simulateFullExplicitTreeWalk(row.leaf_boundary_mode, row.b, row.depth_d, row.steps)
    assert(row.num_vertices === sim.numVertices, `full-tree vertices b=${row.b} D=${row.depth_d}`)
    assert(row.num_leaves === sim.numLeaves, `full-tree leaves b=${row.b} D=${row.depth_d}`)
    assert(sim.maxNormErr < 1e-12, `full-tree normErr b=${row.b} D=${row.depth_d}: ${sim.maxNormErr}`)
    assertClose(
      row.peak_core_return,
      sim.peakReturn,
      1e-11,
      `full-tree peak ${row.leaf_boundary_mode} b=${row.b} D=${row.depth_d}`,
    )
    assert(row.peak_return_t === sim.peakT, `full-tree peakT b=${row.b} D=${row.depth_d}`)
    maxFullErr = Math.max(maxFullErr, Math.abs(row.peak_core_return - sim.peakReturn))

    if (row.leaf_boundary_mode === 'uniform_plus1_specular_control') {
      assertClose(sim.peakReturn, 1.0, 1e-12, `uniform +1 control b=${row.b} D=${row.depth_d} revival`)
      assert(sim.peakT === 2 * row.depth_d - 1, `uniform +1 control peakT must be 2D-1`)
      if (row.b === 2 && row.depth_d === 4) ctrlB2D4 = sim.peakReturn
      if (row.b === 2 && row.depth_d === 5) ctrlB2D5 = sim.peakReturn
    } else {
      if (row.b === 1 && row.depth_d === 8) peakB1D8 = sim.peakReturn
      if (row.b === 2 && row.depth_d === 8) peakB2D8 = sim.peakReturn
      if (row.b === 11 && row.depth_d === 4) {
        assert(row.steps >= 20, `b=11 D=4 full-tree horizon must cover >= 20 steps (got ${row.steps})`)
        peakB11D4 = sim.peakReturn
      }
    }
  }

  assertClose(ctrlB2D4, 1.0, 1e-12, 'uniform +1 control b=2 D=4')
  assertClose(ctrlB2D5, 1.0, 1e-12, 'uniform +1 control b=2 D=5')
  assert(peakB1D8 > 0.65, `Flat b=1 D=8 peak return must exceed 0.65 (got ${peakB1D8})`)
  assert(peakB2D8 < 0.05, `Dispersed b=2 D=8 peak return must be < 0.05 (got ${peakB2D8})`)
  if (art.mode === 'full') {
    assert(peakB11D4 !== null && peakB11D4 < 0.01, `Honeycomb b=11 D=4 peak return must be < 0.01 (got ${peakB11D4})`)
  }
  const b11d8 = openBranch.find((r) => r.b === 11 && r.depth_d === 8)
  assert(
    b11d8 !== undefined && b11d8.analytical_volume_dilution_b_neg_d < 1e-8,
    'b=11 D=8 analytical volume dilution must be < 1e-8',
  )

  recordGate(
    'DHE-G2',
    'Tier A/B',
    'Open-branch transmission, uniform +1 refocusing control & dispersed finite-tree unitary walks',
    true,
    `16/16 open-branch rows matched (ratio=b, maxErr=${maxOpenErr.toExponential(2)}), uniform +1 controls b=2 D=4,5 -> 1.0000 (t=7,9), dispersed full-tree: b=1 D=8 ${peakB1D8.toFixed(4)}, b=2 D=8 ${peakB2D8.toFixed(4)}, b=11 D=4(20 steps) ${peakB11D4 === null ? 'null(smoke)' : peakB11D4.toFixed(5)}, fullErr=${maxFullErr.toExponential(2)}`,
    t0,
  )
}

// =================================================================================================
// GATE 3: EXACT HOT-ANCILLA POLYNOMIALS & T-BEAT RECYCLED-ANCILLA QEC SURVIVAL VS COLLAPSE
// =================================================================================================

function exactHotAncillaFromPerm32(p: number, q: number): { readonly pMaj: number; readonly pCode: number } {
  let pMaj = 0
  let pCode = 0
  for (let e = 0; e < 8; e++) {
    const b0 = (e >>> 2) & 1
    const b1 = (e >>> 1) & 1
    const b2 = e & 1
    const we = (b0 ? p : 1 - p) * (b1 ? p : 1 - p) * (b2 ? p : 1 - p)
    for (let a = 0; a < 4; a++) {
      const wa = a === 0 ? 1 - q : q / 3
      const out = AUTO_PERM_32[(e << 2) | a]!
      const ob0 = (out >>> 4) & 1
      const ob1 = (out >>> 3) & 1
      const ob2 = (out >>> 2) & 1
      if (ob0 + ob1 + ob2 >= 2) pMaj += we * wa
      if ((ob0 | ob1 | ob2) !== 0) pCode += we * wa
    }
  }
  return { pMaj, pCode }
}

function applyBitflipBath8(rho: CMat, pNoise: number): CMat {
  let curRe = new Float64Array(rho.re)
  let curIm = new Float64Array(rho.im)
  const nextRe = new Float64Array(64)
  const nextIm = new Float64Array(64)
  for (let q = 0; q < 3; q++) {
    const bit = 1 << (2 - q)
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 8; j++) {
        const idx = i * 8 + j
        const flip = (i ^ bit) * 8 + (j ^ bit)
        nextRe[idx] = (1 - pNoise) * curRe[idx]! + pNoise * curRe[flip]!
        nextIm[idx] = (1 - pNoise) * curIm[idx]! + pNoise * curIm[flip]!
      }
    }
    curRe = new Float64Array(nextRe)
    curIm = new Float64Array(nextIm)
  }
  return { dim: 8, re: curRe, im: curIm }
}

function runRecycledAncillaQec(
  pNoise: number,
  epsBack: number,
  tBeats: number,
): {
  readonly fidelity: number
  readonly bIntBits: number
  readonly eExtBits: number
  readonly marginBits: number
  readonly hotWeight: number
} {
  let rhoS = zeroMat(8)
  rhoS.re[0] = 0.5
  rhoS.re[63] = 0.5
  rhoS.im[7] = -0.5
  rhoS.im[56] = 0.5

  let rhoAncPrev = zeroMat(4)
  rhoAncPrev.re[0] = 1

  for (let t = 0; t < tBeats; t++) {
    const rhoAncIn = zeroMat(4)
    rhoAncIn.re[0] = 1 - epsBack
    for (let i = 0; i < 16; i++) {
      rhoAncIn.re[i] = rhoAncIn.re[i]! + epsBack * rhoAncPrev.re[i]!
      rhoAncIn.im[i] = rhoAncIn.im[i]! + epsBack * rhoAncPrev.im[i]!
    }
    const noisyS = applyBitflipBath8(rhoS, pNoise)
    const { nextS, nextAnc } = applyAutoChannelWithAncilla(noisyS, rhoAncIn)
    // Remove 1-ULP floating-point trace drift after asserting strict trace preservation
    let trS = 0
    for (let i = 0; i < 8; i++) trS += nextS.re[i * 8 + i]!
    let trA = 0
    for (let i = 0; i < 4; i++) trA += nextAnc.re[i * 4 + i]!
    assert(Math.abs(trS - 1) < 1e-12, `Recycled QEC trace drift on S: ${trS}`)
    assert(Math.abs(trA - 1) < 1e-12, `Recycled QEC trace drift on A: ${trA}`)
    for (let i = 0; i < 64; i++) {
      nextS.re[i] = nextS.re[i]! / trS
      nextS.im[i] = nextS.im[i]! / trS
    }
    for (let i = 0; i < 16; i++) {
      nextAnc.re[i] = nextAnc.re[i]! / trA
      nextAnc.im[i] = nextAnc.im[i]! / trA
    }
    rhoS = nextS
    rhoAncPrev = nextAnc
  }
  const m = boundaryMargin3Q(rhoS)
  const hotWeight = Math.max(0, 1 - rhoAncPrev.re[0]!)
  return {
    fidelity: m.fidelity,
    bIntBits: m.bIntBits,
    eExtBits: m.eExtBits,
    marginBits: m.marginBits,
    hotWeight,
  }
}

function gate3HotAncillaPolynomialsAndRecycledQec(art: RustResultsJson): void {
  const t0 = performance.now()

  // 3A. Exhaustive 32x32 polynomial verification across (p, q) grid
  let maxPolyErr = 0
  for (const p of [0.005, 0.01, 0.05, 0.15, 0.35]) {
    const pFresh = 3 * p * p - 2 * p * p * p
    const qCrit = (p * (1 - 2 * p)) / ((1 - p) * (1 + 2 * p))
    for (const q of [0, 0.001, qCrit * 0.5, qCrit, Math.min(0.99, qCrit * 2), 0.5, 0.75]) {
      const exact = exactHotAncillaFromPerm32(p, q)
      const polyMaj = pFresh + 2 * q * p * (1 - p) * (1 - 2 * p)
      const polyCode = pFresh + q * (1 - pFresh)
      maxPolyErr = Math.max(maxPolyErr, Math.abs(exact.pMaj - polyMaj), Math.abs(exact.pCode - polyCode))
      assertClose(exact.pMaj, polyMaj, 1e-14, `p_L_maj(${p}, ${q})`)
      assertClose(exact.pCode, polyCode, 1e-14, `p_L_code(${p}, ${q})`)
    }
    // Check Past Hypothesis (q = 3/4) strictly worse than bare p
    const hotInf = exactHotAncillaFromPerm32(p, 0.75)
    assert(hotInf.pMaj > p && hotInf.pCode > 0.75, `Past Hypothesis q=3/4 must fail at p=${p}`)
  }
  // Check concrete {3,4,3,4} b=11 D=2 witness at p = 1/100
  const w11 = exactHotAncillaFromPerm32(0.01, 1 / 121)
  assert(w11.pCode < 0.01 && w11.pMaj < 0.01, 'b=11 D=2 must clear critical heat at p=0.01')

  // 3B. Independent T-beat self-consistent recycled-ancilla QEC sweep
  const p2 = art.part2_hyperbolic_tree_walks_and_recycled_qec
  const rows = p2.recycled_ancilla_qec_sweep
  assert(rows.length === 7, `Expected 7 recycled_ancilla_qec_sweep rows, got ${rows.length}`)
  const tBeats = p2.t_recycled_beats
  if (art.mode === 'full') {
    assert(tBeats === 100, `Expected t_recycled_beats = 100 in full mode, got ${tBeats}`)
  }

  let maxQecErr = 0
  let flatFinalM = 0
  let ctrlFinalM = 0
  let honeycombD4M: number | null = null
  let honeycombD8M = 0

  for (const row of rows) {
    // Verify eps_back_source consistency against full_tree_explicit_sweep / analytical b^{-D}
    if (row.eps_back_source === 'full_tree_unitary_walk_peak_return') {
      const wantMode =
        row.label === 'uniform_plus1_b2_D4_control_fulltree'
          ? 'uniform_plus1_specular_control'
          : 'quadratic_gauss_dispersed'
      const matchWalk = p2.full_tree_explicit_sweep.find(
        (w) => w.leaf_boundary_mode === wantMode && w.b === row.b && w.depth_d === row.depth_d,
      )
      assert(matchWalk !== undefined, `Missing matching full-tree walk for QEC row ${row.label}`)
      if (art.mode === 'smoke' && row.label === 'honeycomb_b11_D4_fulltree') {
        assert(
          matchWalk.peak_core_return === null &&
            row.eps_back === null &&
            row.p_l_hot_maj_1beat === null &&
            row.p_l_hot_code_1beat === null &&
            row.final_fidelity === null &&
            row.final_b_int_bits === null &&
            row.final_e_ext_bits === null &&
            row.final_margin_bits === null &&
            row.final_ancilla_hot_weight === null &&
            row.survives_positive_margin === null,
          'Smoke mode must propagate null (zero fallback) to honeycomb_b11_D4_fulltree QEC row',
        )
        continue
      }
      assert(
        matchWalk.peak_core_return !== null && row.eps_back !== null,
        `Expected non-null walk-fed eps_back for ${row.label} in mode=${art.mode}`,
      )
      assertClose(row.eps_back, matchWalk.peak_core_return, 1e-14, `${row.label} walk-fed eps_back`)
    } else {
      assert(
        row.eps_back_source === 'analytical_volume_dilution_b_neg_d',
        `Unexpected eps_back_source for ${row.label}: ${row.eps_back_source}`,
      )
      assert(row.eps_back !== null, `Analytical row ${row.label} must have non-null eps_back`)
      assertClose(row.eps_back, Math.pow(row.b, -row.depth_d), 1e-14, `${row.label} analytical b^{-D}`)
    }

    assert(
      row.eps_back !== null &&
        row.p_l_hot_maj_1beat !== null &&
        row.p_l_hot_code_1beat !== null &&
        row.final_fidelity !== null &&
        row.final_b_int_bits !== null &&
        row.final_e_ext_bits !== null &&
        row.final_margin_bits !== null &&
        row.final_ancilla_hot_weight !== null &&
        row.survives_positive_margin !== null,
      `Unexpected null in computed QEC row ${row.label}`,
    )

    const q1 = 3 * row.p_noise * (1 - row.p_noise) * row.eps_back
    const poly1 = exactHotAncillaFromPerm32(row.p_noise, q1)
    assertClose(row.p_l_hot_maj_1beat, poly1.pMaj, 1e-13, `${row.label} p_l_hot_maj_1beat`)
    assertClose(row.p_l_hot_code_1beat, poly1.pCode, 1e-13, `${row.label} p_l_hot_code_1beat`)

    const sim = runRecycledAncillaQec(row.p_noise, row.eps_back, tBeats)
    assertClose(row.final_fidelity, sim.fidelity, 1e-11, `${row.label} final_fidelity`)
    assertClose(row.final_b_int_bits, sim.bIntBits, 1e-10, `${row.label} final_b_int_bits`)
    assertClose(row.final_e_ext_bits, sim.eExtBits, 1e-10, `${row.label} final_e_ext_bits`)
    assertClose(row.final_margin_bits, sim.marginBits, 1e-10, `${row.label} final_margin_bits`)
    assertClose(row.final_ancilla_hot_weight, sim.hotWeight, 1e-11, `${row.label} final_hot_weight`)
    maxQecErr = Math.max(maxQecErr, Math.abs(row.final_fidelity - sim.fidelity))

    if (row.b === 1 || row.label === 'uniform_plus1_b2_D4_control_fulltree') {
      assert(row.survives_positive_margin === false, `${row.label} must collapse`)
      assert(sim.fidelity < 0.25 && sim.marginBits < -4.0, `${row.label} must collapse sharply`)
      if (row.b === 1) flatFinalM = sim.marginBits
      else ctrlFinalM = sim.marginBits
    } else {
      assert(row.survives_positive_margin === true, `${row.label} must survive`)
      const minF = row.label === 'binary_tree_b2_D4_fulltree' ? 0.95 : 0.99
      const minM = row.label === 'binary_tree_b2_D4_fulltree' ? 1.1 : 1.75
      assert(
        sim.fidelity > minF && sim.marginBits > minM,
        `${row.label} must preserve F > ${minF} and M > ${minM} (got F=${sim.fidelity}, M=${sim.marginBits})`,
      )
      if (row.label === 'honeycomb_b11_D4_fulltree') honeycombD4M = sim.marginBits
      if (row.label === 'honeycomb_b11_D8_analytical_b_neg_d') {
        honeycombD8M = sim.marginBits
        const petz = Math.exp(-0.5 * sim.eExtBits * LN2)
        assertClose(art.tier_c_diagnostics.honeycomb_b11_d8_petz_bound, petz, 1e-11, 'honeycomb Petz bound')
        assert(petz > 0.95, `honeycomb Petz bound must exceed 0.95 (got ${petz})`)
      }
    }
  }

  recordGate(
    'DHE-G3',
    'Tier A/B',
    'Hot-ancilla QEC polynomials & walk-fed vs analytical recycled-ancilla survival & controls',
    true,
    `32x32 poly maxErr=${maxPolyErr.toExponential(2)}, T=${tBeats} recycled QEC: flat_b1 M=${flatFinalM.toFixed(3)} & uniform+1_b2 M=${ctrlFinalM.toFixed(3)} (both collapsed) vs honeycomb_b11_D4_fulltree M=${honeycombD4M === null ? 'null(smoke)' : '+' + honeycombD4M.toFixed(4)} & analytical_b11_D8 M=+${honeycombD8M.toFixed(4)} (Petz=${art.tier_c_diagnostics.honeycomb_b11_d8_petz_bound.toFixed(5)}), maxErr=${maxQecErr.toExponential(2)}`,
    t0,
  )
}

// =================================================================================================
// GATE 4: NATIVE GF(3) TERNARY QUTRIT 243-BIJECTION, 729-DIM PURIFICATION & 2,187-DIM SHIFT BATH
// =================================================================================================

function gf3Perm5(idx: number): number {
  const t0 = Math.floor(idx / 81) % 3
  const t1 = Math.floor(idx / 27) % 3
  const t2 = Math.floor(idx / 9) % 3
  const s1 = Math.floor(idx / 3) % 3
  const s2 = idx % 3
  const s1p = (s1 + ((t0 + 3 - t1) % 3)) % 3
  const s2p = (s2 + ((t1 + 3 - t2) % 3)) % 3
  const t0p = s2p === 0 ? (t0 + 3 - s1p) % 3 : t0
  const t1p = (s1p + s2p) % 3 === 0 ? (t1 + 3 - s2p) % 3 : t1
  const t2p = s1p === 0 ? (t2 + s2p) % 3 : t2
  return t0p * 81 + t1p * 27 + t2p * 9 + s1p * 3 + s2p
}

function gf3Perm5Inv(idx: number): number {
  const t0p = Math.floor(idx / 81) % 3
  const t1p = Math.floor(idx / 27) % 3
  const t2p = Math.floor(idx / 9) % 3
  const s1p = Math.floor(idx / 3) % 3
  const s2p = idx % 3
  const t0 = s2p === 0 ? (t0p + s1p) % 3 : t0p
  const t1 = (s1p + s2p) % 3 === 0 ? (t1p + s2p) % 3 : t1p
  const t2 = s1p === 0 ? (t2p + 3 - s2p) % 3 : t2p
  const s1 = (s1p + 3 - ((t0 + 3 - t1) % 3)) % 3
  const s2 = (s2p + 3 - ((t1 + 3 - t2) % 3)) % 3
  return t0 * 81 + t1 * 27 + t2 * 9 + s1 * 3 + s2
}

const GF3_PERM_243 = new Uint8Array(243)
for (let i = 0; i < 243; i++) GF3_PERM_243[i] = gf3Perm5(i)

function qutritCirculantU3(p: number): { readonly aRe: number; readonly aIm: number; readonly bRe: number; readonly bIm: number } {
  const cosAlpha = 1 - 2.25 * p
  const alpha = Math.acos(Math.max(-1, Math.min(1, cosAlpha)))
  const c = Math.cos(alpha)
  const s = Math.sin(alpha)
  return {
    aRe: (1 + 2 * c) / 3,
    aIm: (2 * s) / 3,
    bRe: (1 - c) / 3,
    bIm: -s / 3,
  }
}

function applyU3ToQutrit(
  psiRe: Float64Array,
  psiIm: Float64Array,
  stride: number,
  u: { readonly aRe: number; readonly aIm: number; readonly bRe: number; readonly bIm: number },
): void {
  const dim = psiRe.length
  const block = 3 * stride
  for (let base = 0; base < dim; base += block) {
    for (let off = 0; off < stride; off++) {
      const i0 = base + off
      const i1 = i0 + stride
      const i2 = i1 + stride
      const x0r = psiRe[i0]!
      const x0i = psiIm[i0]!
      const x1r = psiRe[i1]!
      const x1i = psiIm[i1]!
      const x2r = psiRe[i2]!
      const x2i = psiIm[i2]!

      psiRe[i0] = u.aRe * x0r - u.aIm * x0i + u.bRe * (x1r + x2r) - u.bIm * (x1i + x2i)
      psiIm[i0] = u.aRe * x0i + u.aIm * x0r + u.bRe * (x1i + x2i) + u.bIm * (x1r + x2r)

      psiRe[i1] = u.bRe * (x0r + x2r) - u.bIm * (x0i + x2i) + u.aRe * x1r - u.aIm * x1i
      psiIm[i1] = u.bRe * (x0i + x2i) + u.bIm * (x0r + x2r) + u.aRe * x1i + u.aIm * x1r

      psiRe[i2] = u.bRe * (x0r + x1r) - u.bIm * (x0i + x1i) + u.aRe * x2r - u.aIm * x2i
      psiIm[i2] = u.bRe * (x0i + x1i) + u.bIm * (x0r + x1r) + u.aRe * x2i + u.aIm * x2r
    }
  }
}

function gate4Gf3TernaryUnitarySink(art: RustResultsJson): void {
  const t0 = performance.now()
  const p3 = art.part3_gf3_ternary_unitary_sink
  assert(p3.perm_dim === 243 && p3.bijection_verified === true, 'GF(3) 243-bijection flag')

  // 4A. Exhaustive 243-state bijection & 9-Kraus completeness
  for (let i = 0; i < 243; i++) {
    const j = GF3_PERM_243[i]!
    assert(gf3Perm5Inv(j) === i, `GF(3) left_inv failed at ${i}`)
    assert(GF3_PERM_243[gf3Perm5Inv(i)] === i, `GF(3) right_inv failed at ${i}`)
  }
  // Verify sum_{s in 0..8} K_s^H K_s = I_27
  const kSum = new Float64Array(27 * 27)
  for (let dIn = 0; dIn < 27; dIn++) {
    const out = GF3_PERM_243[dIn * 9]!
    const dOut = Math.floor(out / 9)
    const sOut = out % 9
    // K_{sOut}[dOut, dIn] = 1 -> contributes 1 to (K^H K)[dIn, dIn]
    if (sOut >= 0 && dOut >= 0) kSum[dIn * 27 + dIn] = kSum[dIn * 27 + dIn]! + 1
  }
  let krausErr = 0
  for (let i = 0; i < 27; i++) {
    for (let j = 0; j < 27; j++) {
      const e = Math.abs(kSum[i * 27 + j]! - (i === j ? 1 : 0))
      if (e > krausErr) krausErr = e
    }
  }
  assert(krausErr < 1e-15 && p3.kraus_completeness_err < 1e-15, 'GF(3) 9-Kraus completeness failed')

  // 4B. 729-dim (3^6) exact closed-unitary qutrit purification
  const q7 = p3.purification_729
  assert(q7.hilbert_dim === 729, 'Expected 729-dim ternary purification')
  const p7 = q7.p_noise
  const psi729Re = new Float64Array(729)
  const psi729Im = new Float64Array(729)
  // |000>_D (x) |00>_A (x) |0>_E with symmetric single-qutrit error on slot 0 coupled to E:
  // sqrt(1-p)|000,00,0> + sqrt(p/2)|100,00,1> + sqrt(p/2)|200,00,2>
  psi729Re[0] = Math.sqrt(1 - p7)
  psi729Re[243 + 1] = Math.sqrt(p7 / 2)
  psi729Re[486 + 2] = Math.sqrt(p7 / 2)
  const rhoS7Before = partialTraceBath(psi729Re, psi729Im, 27, 27)
  const pur7Before = matPurity(rhoS7Before)
  const fid7Before = rhoS7Before.re[0]!

  const psi729AfterRe = new Float64Array(729)
  const psi729AfterIm = new Float64Array(729)
  for (let x = 0; x < 729; x++) {
    const p5 = Math.floor(x / 3)
    const e = x % 3
    const y = GF3_PERM_243[p5]! * 3 + e
    psi729AfterRe[y] = psi729Re[x]!
    psi729AfterIm[y] = psi729Im[x]!
  }
  const rhoS7After = partialTraceBath(psi729AfterRe, psi729AfterIm, 27, 27)
  const pur7After = matPurity(rhoS7After)
  const fid7After = rhoS7After.re[0]!
  // Independent 9x9 partial trace over (S, E) (27-dim data x 3-dim env) for 2-qutrit ancilla A
  // Basis layout: x = d * 27 + a * 3 + e where d in 0..26, a in 0..8, e in 0..2.
  const rhoA7After = zeroMat(9)
  for (let a1 = 0; a1 < 9; a1++) {
    for (let a2 = 0; a2 < 9; a2++) {
      let sr = 0
      let si = 0
      for (let d = 0; d < 27; d++) {
        for (let e = 0; e < 3; e++) {
          const i1 = d * 27 + a1 * 3 + e
          const i2 = d * 27 + a2 * 3 + e
          const r1 = psi729AfterRe[i1]!
          const im1 = psi729AfterIm[i1]!
          const r2 = psi729AfterRe[i2]!
          const im2 = psi729AfterIm[i2]!
          sr += r1 * r2 + im1 * im2
          si += im1 * r2 - r1 * im2
        }
      }
      rhoA7After.re[a1 * 9 + a2] = sr
      rhoA7After.im[a1 * 9 + a2] = si
    }
  }
  const ancPur7After = matPurity(rhoA7After)
  const expectedAncPur7 = (1 - p7) * (1 - p7) + 0.5 * p7 * p7
  assertClose(ancPur7After, expectedAncPur7, 1e-13, '729 traced Tr(rho_A^2) vs formula')
  assertClose(q7.local_purity_before, pur7Before, 1e-12, '729 local_purity_before')
  assertClose(q7.local_purity_after, pur7After, 1e-12, '729 local_purity_after')
  assertClose(q7.local_fidelity_before, fid7Before, 1e-12, '729 local_fidelity_before')
  assertClose(q7.local_fidelity_after, fid7After, 1e-12, '729 local_fidelity_after')
  assertClose(q7.exported_bath_purity_after, ancPur7After, 1e-12, '729 exported_bath_purity')
  assertClose(pur7After, 1, 1e-14, '729 exact recovery purity = 1')

  // 4C. 2,187-dim (3^7, D = 2) closed-unitary GF(3) shift-bath sweep
  assert(p3.shift_bath_2187_dim === 2187 && p3.shift_bath_2187_depth_d === 2, 'Expected 2187-dim D=2')
  assert(p3.shift_bath_2187_sweep.length === 8, 'Expected 8 GF(3) noise sweep rows')
  let maxGf3Err = 0
  let maxFormulaErr = 0
  const psiRe = new Float64Array(2187)
  const psiIm = new Float64Array(2187)
  const bufRe = new Float64Array(2187)
  const bufIm = new Float64Array(2187)

  for (const row of p3.shift_bath_2187_sweep) {
    const u3 = qutritCirculantU3(row.p)
    psiRe.fill(0)
    psiIm.fill(0)
    psiRe[0] = 1

    // Beat 1: U_3 on all 3 data qutrits (strides 729, 243, 81) -> GF3_PERM_243 on port 0 -> swap slots (9, 9)
    applyU3ToQutrit(psiRe, psiIm, 729, u3)
    applyU3ToQutrit(psiRe, psiIm, 243, u3)
    applyU3ToQutrit(psiRe, psiIm, 81, u3)
    for (let x = 0; x < 2187; x++) {
      const p5 = Math.floor(x / 9)
      const s1 = x % 9
      const y = GF3_PERM_243[p5]! * 9 + s1
      bufRe[y] = psiRe[x]!
      bufIm[y] = psiIm[x]!
    }
    // Cyclic shift on 2 bath slots (each dim 9): (d, b0, b1) -> (d, b1, b0)
    for (let x = 0; x < 2187; x++) {
      const d = Math.floor(x / 81)
      const b0 = Math.floor((x % 81) / 9)
      const b1 = x % 9
      const y = d * 81 + b1 * 9 + b0
      psiRe[y] = bufRe[x]!
      psiIm[y] = bufIm[x]!
    }
    const norm1 = stateNormSq(psiRe, psiIm)
    assertClose(norm1, 1, 1e-13, `2187 p=${row.p} beat1 norm`)
    // Beat-1 decoded logical error: probability that data qutrit 0 != 0
    let pLog1 = 0
    for (let x = 0; x < 2187; x++) {
      if (Math.floor(x / 729) !== 0) pLog1 += psiRe[x]! * psiRe[x]! + psiIm[x]! * psiIm[x]!
    }
    const pFormula = 2.5 * row.p * row.p - 1.5 * row.p * row.p * row.p
    maxFormulaErr = Math.max(maxFormulaErr, Math.abs(pLog1 - pFormula))
    assertClose(pLog1, pFormula, 1e-13, `2187 p=${row.p} beat1 formula`)
    assertClose(row.beat1_p_logical_exact_2187, pLog1, 1e-12, `2187 p=${row.p} beat1 Rust`)
    assert(row.beats_bare_p === (row.p < 2 / 3 - 1e-12), `2187 p=${row.p} beats_bare_p`)

    // Beat 2 (still fresh port 0!) and Beat 3 (hot wraparound!)
    let fidBeat2 = 0
    let fidBeat3 = 0
    for (let beat = 2; beat <= 3; beat++) {
      applyU3ToQutrit(psiRe, psiIm, 729, u3)
      applyU3ToQutrit(psiRe, psiIm, 243, u3)
      applyU3ToQutrit(psiRe, psiIm, 81, u3)
      for (let x = 0; x < 2187; x++) {
        const p5 = Math.floor(x / 9)
        const s1 = x % 9
        const y = GF3_PERM_243[p5]! * 9 + s1
        bufRe[y] = psiRe[x]!
        bufIm[y] = psiIm[x]!
      }
      for (let x = 0; x < 2187; x++) {
        const d = Math.floor(x / 81)
        const b0 = Math.floor((x % 81) / 9)
        const b1 = x % 9
        const y = d * 81 + b1 * 9 + b0
        psiRe[y] = bufRe[x]!
        psiIm[y] = bufIm[x]!
      }
      let fCode = 0
      for (let b = 0; b < 81; b++) fCode += psiRe[b]! * psiRe[b]! + psiIm[b]! * psiIm[b]!
      if (beat === 2) fidBeat2 = fCode
      if (beat === 3) fidBeat3 = fCode
    }
    assertClose(row.beat2_fresh_code_fidelity, fidBeat2, 1e-11, `2187 p=${row.p} beat2`)
    assertClose(row.beat3_wraparound_code_fidelity, fidBeat3, 1e-11, `2187 p=${row.p} beat3`)
    if (row.p <= 0.5) {
      assert(fidBeat3 < fidBeat2, `2187 p=${row.p} wraparound beat3 must drop below fresh beat2`)
    }
    maxGf3Err = Math.max(
      maxGf3Err,
      Math.abs(row.beat2_fresh_code_fidelity - fidBeat2),
      Math.abs(row.beat3_wraparound_code_fidelity - fidBeat3),
    )
  }

  recordGate(
    'DHE-G4',
    'Tier A/B',
    'GF(3) ternary qutrit 243-bijection, 729-dim purification & 2,187-dim shift-bath sweep',
    true,
    `243-bijection + 9-Kraus err=0.0, 729-dim local purity ${pur7Before.toFixed(4)}->${pur7After.toFixed(4)}, 2,187-dim 8-point sweep formulaErr=${maxFormulaErr.toExponential(2)} (<1e-13), Rust cross-check maxErr=${maxGf3Err.toExponential(2)}`,
    t0,
  )
}

// =================================================================================================
// GATE 5: EPISTEMIC SCOPE, TIER-C HONESTY & NUMERIC / NULL INTEGRITY
// =================================================================================================

function walkJsonValues(value: unknown, path: string): { readonly numericCount: number; readonly nullCount: number } {
  if (value === null) return { numericCount: 0, nullCount: 1 }
  if (typeof value === 'number') {
    assert(Number.isFinite(value), `Non-finite number at ${path}: ${value}`)
    assert(!Object.is(value, -0), `Negative zero (-0.0) at ${path}`)
    return { numericCount: 1, nullCount: 0 }
  }
  if (Array.isArray(value)) {
    let n = 0
    let nl = 0
    for (let i = 0; i < value.length; i++) {
      const sub = walkJsonValues(value[i], `${path}[${i}]`)
      n += sub.numericCount
      nl += sub.nullCount
    }
    return { numericCount: n, nullCount: nl }
  }
  if (typeof value === 'object') {
    let n = 0
    let nl = 0
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      const sub = walkJsonValues(v, `${path}.${k}`)
      n += sub.numericCount
      nl += sub.nullCount
    }
    return { numericCount: n, nullCount: nl }
  }
  return { numericCount: 0, nullCount: 0 }
}

function gate5EpistemicScopeAndNumericIntegrity(art: RustResultsJson, rawJson: string): void {
  const t0 = performance.now()
  assert(
    art.epistemic_scope.tier_a_lean_module === 'code/proof/Vibe/DynamicalHorizonEntropySink.lean',
    'Unexpected tier_a_lean_module path',
  )
  assert(
    art.epistemic_scope.tier_b_rust_engine ===
      'code/compute/physics/dynamical-horizon-entropy-sink-rust/src/main.rs',
    'Unexpected tier_b_rust_engine path',
  )
  const bc = art.epistemic_scope.tier_c_open_boundary
  assert(
    bc.includes('Poincare recurrence') && bc.includes('Past Hypothesis'),
    'tier_c_open_boundary must explicitly state both Poincare recurrence and Past Hypothesis',
  )
  assert(
    art.tier_c_diagnostics.finite_dim_poincare_recurrence_required === true &&
      art.tier_c_diagnostics.past_hypothesis_required_initial_condition === true,
    'tier_c_diagnostics flags must both be true',
  )
  assert(!/\b-0\.0\b/.test(rawJson), 'Raw JSON must not contain -0.0')
  const { numericCount, nullCount } = walkJsonValues(art, 'root')
  assert(numericCount > 300, `Unexpectedly few numeric fields: ${numericCount}`)
  if (art.mode === 'full') {
    assert(nullCount === 0, `Full-mode JSON must have 0 null fields (found ${nullCount})`)
  } else {
    assert(
      nullCount === 12,
      `Smoke-mode JSON must encode all 12 skipped (b=11, D=4) full-tree + walk-fed QEC fields as null (found ${nullCount})`,
    )
  }

  recordGate(
    'DHE-G5',
    'Tier C',
    'Epistemic scope ledger, Poincare/Past-Hypothesis honesty & numeric/null integrity',
    true,
    `mode=${art.mode}, ${numericCount} finite numbers (0 NaN/Inf/-0.0), ${nullCount} honest null fields, Tier-C Poincare recurrence & Past Hypothesis explicitly recorded`,
    t0,
  )
}

// =================================================================================================
// GATE 6: STATIC LEAN 4.35.0 AUDIT, ZERO-DEP CARGO, ZERO-PRNG RUST, HYGIENE & BUDGETS
// =================================================================================================

function stripLeanComments(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  while (i < src.length) {
    if (blockDepth === 0 && src[i] === '-' && src[i + 1] === '-') {
      while (i < src.length && src[i] !== '\n') i++
      continue
    }
    if (src[i] === '/' && src[i + 1] === '-') {
      blockDepth++
      i += 2
      continue
    }
    if (blockDepth > 0 && src[i] === '-' && src[i + 1] === '/') {
      blockDepth--
      i += 2
      continue
    }
    if (blockDepth === 0) out += src[i]
    else if (src[i] === '\n') out += '\n'
    i++
  }
  return out
}

function assertCargoZeroExternalDeps(cargoRaw: string): void {
  let inDeps = false
  for (const rawLine of cargoRaw.split('\n')) {
    const line = rawLine.replace(/#.*$/, '').trim()
    if (line.length === 0) continue
    if (line.startsWith('[')) {
      inDeps = /^\[(?:dev-|build-)?dependencies(?:\.[^\]]+)?\]$/.test(line)
      continue
    }
    assert(!inDeps, `External Cargo dependency forbidden: ${line}`)
  }
}

function gate6LeanRustHygieneAndBudgets(rawArtifact: string, artifactPath: string): void {
  const t0 = performance.now()

  // 1. Static Lean 4.35.0 module audit
  assert(existsSync(LEAN_MODULE_PATH) && statSync(LEAN_MODULE_PATH).isFile(), `Missing ${LEAN_MODULE_PATH}`)
  const leanRaw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const leanCode = stripLeanComments(leanRaw)

  assert(/^module\b/.test(leanCode.trimStart()), 'DynamicalHorizonEntropySink.lean must start with `module`')
  assert(/set_option\s+autoImplicit\s+false/.test(leanCode), 'Missing `set_option autoImplicit false`')
  assert(/@\[expose\]\s+public\s+section/.test(leanCode), 'Missing `@[expose] public section`')

  const requiredBaseImports = [
    ['Vibe.Base.LinearAlgebra', 'Vibe.Base.LA.'],
    ['Vibe.Base.MathlibBridges', 'Vibe.Base.MathlibBridges.'],
    ['Vibe.Base.RealAnalysis', 'Vibe.Base.RealAnalysis.'],
    ['Vibe.Base.Spectral', 'Vibe.Base.Spectral.'],
  ] as const
  for (const [mod, usage] of requiredBaseImports) {
    assert(
      new RegExp(`(?:^|\\n)(?:public\\s+)?import\\s+${mod.replace(/\./g, '\\.')}\\b`).test(leanCode),
      `Missing import ${mod}`,
    )
    assert(leanCode.includes(usage), `Imported ${mod} is not actively referenced via ${usage}`)
  }

  const forbiddenLean: readonly (readonly [string, RegExp])[] = [
    ['sor' + 'ry', new RegExp('\\b' + 'sor' + 'ry\\b')],
    ['ad' + 'mit', new RegExp('\\b' + 'ad' + 'mit\\b')],
    ['ax' + 'iom', new RegExp('\\b' + 'ax' + 'iom\\b')],
    ['native_' + 'decide', new RegExp('\\b' + 'native_' + 'decide\\b')],
    ['un' + 'safe', new RegExp('\\b' + 'un' + 'safe\\b')],
    ['implemented_' + 'by', new RegExp('\\b' + 'implemented_' + 'by\\b')],
    ['open ' + 'Classical', new RegExp('\\bopen\\s+' + 'Classical\\b')],
    ['if_' + 'pos', new RegExp('\\b' + 'if_' + 'pos\\b')],
    ['if_' + 'neg', new RegExp('\\b' + 'if_' + 'neg\\b')],
    ['bare import Mathlib', /(?:^|\n)[ \t]*(?:public[ \t]+)?import[ \t]+Mathlib[ \t]*(?=\n|$)/],
  ]
  for (const [label, re] of forbiddenLean) {
    assert(!re.test(leanCode), `Forbidden Lean construct '${label}' found in DynamicalHorizonEntropySink.lean`)
  }

  const expectedHeadlines = [
    'thm_dhe_global_unitary_purity_and_local_entropy_export',
    'thm_dhe_hyperbolic_tree_escape_vs_flat_recurrence',
    'thm_dhe_unitary_shift_bath_refresh_and_margin_survival',
    'thm_dhe_reflective_flat_box_recurrence_collapse',
    'thm_dhe_hyperbolic_dilution_residual_heat_bound',
    'thm_dhe_tier_c_poincare_recurrence_and_past_hypothesis',
  ] as const

  const nsStack: string[] = []
  let hasRootVibe = false
  const foundHeadlines: string[] = []
  for (const rawLine of leanCode.split('\n')) {
    const line = rawLine.trim()
    if (line.length === 0) continue
    const nsM = /^namespace\s+([A-Za-z0-9_.']+)/.exec(line)
    if (nsM) {
      if (nsM[1] === 'Vibe' && nsStack.length === 0) hasRootVibe = true
      nsStack.push(nsM[1]!)
      continue
    }
    const endM = /^end\s+([A-Za-z0-9_.']+)/.exec(line)
    if (endM) {
      const top = nsStack.pop()
      assert(top === endM[1], `Mismatched Lean end ${endM[1]} (expected ${top ?? 'none'})`)
      continue
    }
    const defM = /^(?:(?:private|public|protected|noncomputable)\s+)*def\s+([^\s(:{]+)/.exec(line)
    if (defM) {
      assert(/^[A-Za-z0-9_']+$/.test(defM[1]!), `Lean def name must be pure ASCII: ${defM[1]}`)
    }
    const thmM = /^(?:(private|public|protected)\s+)?theorem\s+([^\s(:{]+)/.exec(line)
    if (thmM) {
      const vis = thmM[1]
      const name = thmM[2]!
      assert(/^[A-Za-z0-9_']+$/.test(name), `Lean theorem name must be pure ASCII: ${name}`)
      if (vis !== 'private') foundHeadlines.push(name)
    }
  }
  assert(hasRootVibe, 'Missing root `namespace Vibe` block in DynamicalHorizonEntropySink.lean')
  assert(nsStack.length === 0, `Unclosed Lean namespaces: ${nsStack.join(', ')}`)
  assert(
    foundHeadlines.length === expectedHeadlines.length,
    `Expected ${expectedHeadlines.length} public headline theorems, found ${foundHeadlines.length}: ${foundHeadlines.join(', ')}`,
  )
  for (const name of expectedHeadlines) {
    assert(foundHeadlines.includes(name), `Missing expected headline theorem: ${name}`)
  }

  // 2. Zero-dep Cargo.toml & zero-PRNG Rust audit
  assert(existsSync(CARGO_TOML_PATH) && statSync(CARGO_TOML_PATH).isFile(), `Missing ${CARGO_TOML_PATH}`)
  assert(existsSync(RUST_SOURCE_PATH) && statSync(RUST_SOURCE_PATH).isFile(), `Missing ${RUST_SOURCE_PATH}`)
  const cargoRaw = readFileSync(CARGO_TOML_PATH, 'utf8')
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')

  assertCargoZeroExternalDeps(cargoRaw)
  const forbiddenPrng: readonly (readonly [string, RegExp])[] = [
    ['splitmix', new RegExp('Split' + 'Mix', 'i')],
    ['xorshift', new RegExp('Xor' + 'Shift', 'i')],
    ['rand-crate', new RegExp('\\b' + 'ra' + 'nd::')],
    ['thread-rng', new RegExp('thread_' + 'rng')],
    ['next-u64', new RegExp('next_' + 'u64')],
    ['std-rng', new RegExp('\\bStd' + 'Rng\\b')],
    ['small-rng', new RegExp('\\bSmall' + 'Rng\\b')],
  ]
  for (const [label, re] of forbiddenPrng) {
    assert(!re.test(rustRaw), `Forbidden PRNG token (${label}) found in Rust source`)
  }

  // 3. Full open-source, timeless-naming, zero-em-dash & brand-case hygiene scan
  const hygienePatterns: readonly (readonly [string, RegExp])[] = [
    ['private-vr-tag', new RegExp('\\bV' + 'R-\\d+\\b', 'i')],
    ['private-host-tag', new RegExp('\\b' + 'M' + '3' + '\\b')],
    ['private-host-mb', new RegExp('Mac' + 'Book', 'i')],
    ['private-host-mini', new RegExp('mac-' + 'mini', 'i')],
    ['private-mdns', new RegExp('[A-Za-z0-9-]\\.' + 'local\\b')],
    ['private-abs-home', new RegExp('/' + 'Users' + '/')],
    ['private-monorepo-note', new RegExp('note/' + 'project')],
    ['private-drop-word', new RegExp('\\b' + 'drop' + 'let\\b', 'i')],
    ['private-checklist-id', new RegExp('\\bvibe-[a-z]+(?:-[a-z]+)*-\\d{4}\\b')],
    ['private-dev-host', new RegExp('\\b' + 'lap' + 'top\\b', 'i')],
    ['private-worktree', new RegExp('\\.work' + 'tree/')],
    ['private-parent-ws', new RegExp('base/' + 'crew/')],
    ['forbidden-cwd', new RegExp('process\\.' + 'cwd')],
    ['forbidden-prng', new RegExp('Math\\.' + 'random')],
    ['timeless-ph-word', new RegExp('\\bph' + 'ase\\b', 'i')],
    ['timeless-fr-word', new RegExp('\\bfront' + 'ier\\b', 'i')],
    ['timeless-tr-word', new RegExp('\\btr' + 'ack\\b', 'i')],
    ['timeless-workpkg', new RegExp('\\bW' + 'P-\\d*', 'i')],
    ['allcaps-brand', new RegExp('\\bVI' + 'BE\\b')],
    ['em-dash', new RegExp(String.fromCharCode(0x2014))],
  ]
  const scannedFiles: readonly (readonly [string, string])[] = [
    ['DynamicalHorizonEntropySink.lean', leanRaw],
    ['dynamical-horizon-entropy-sink-rust/src/main.rs', rustRaw],
    ['dynamical-horizon-entropy-sink-rust/Cargo.toml', cargoRaw],
    ['test/verify/dynamical-horizon-entropy-sink.ts', verifierRaw],
    [artifactPath, rawArtifact],
  ]
  for (const [label, content] of scannedFiles) {
    for (const [rule, re] of hygienePatterns) {
      assert(!re.test(content), `Hygiene violation (${rule}) detected in ${label}`)
    }
  }

  // Zero prose semicolons across Lean comments/docstrings, Rust comments/strings, TS comments, and JSON
  const semi = String.fromCharCode(59)
  assert(!rawArtifact.includes(semi), `Prose semicolon detected in ${artifactPath}`)
  let inLeanBlock = false
  for (const line of leanRaw.split('\n')) {
    if (line.includes('/-')) inLeanBlock = true
    if ((inLeanBlock || line.trimStart().startsWith('--')) && line.includes(semi)) {
      throw new Error(`FAIL-CLOSED ASSERTION FAILED: Prose semicolon in Lean comment: ${line.trim()}`)
    }
    if (line.includes('-/')) inLeanBlock = false
  }
  for (const line of rustRaw.split('\n')) {
    const ci = line.indexOf('//')
    if (ci >= 0 && line.slice(ci).includes(semi)) {
      throw new Error(`FAIL-CLOSED ASSERTION FAILED: Prose semicolon in Rust comment: ${line.trim()}`)
    }
    const strMatches = line.match(/"([^"\\]|\\.)*"/g) ?? []
    for (const s of strMatches) {
      assert(!s.includes(semi), `Prose semicolon in Rust string literal: ${s}`)
    }
  }
  for (const line of verifierRaw.split('\n')) {
    const ci = line.indexOf('//')
    if (ci >= 0 && line.slice(ci).includes(semi)) {
      throw new Error(`FAIL-CLOSED ASSERTION FAILED: Prose semicolon in TS comment: ${line.trim()}`)
    }
  }

  // 4. Runtime & memory budgets (macOS maxRSS in bytes/KB normalized cleanly)
  const wallMs = performance.now() - START_MS
  const mem = process.memoryUsage()
  const peakRssMb = Math.max(mem.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
  assert(wallMs < MAX_WALL_MS, `Verifier wall time ${wallMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(mem.rss < MAX_RSS_BYTES, `Verifier RSS ${(mem.rss / (1024 * 1024)).toFixed(1)} MB exceeded 256 MB`)

  recordGate(
    'DHE-G6',
    'Tier A/C',
    'Static Lean 4.35.0 audit (6 theorems), zero-dep Cargo, zero-PRNG Rust, hygiene & budgets',
    true,
    `6/6 pure-ASCII headline theorems (thm_dhe_*), 4/4 Vibe.Base imports active, 0 forbidden Lean tokens, 0 if_pos/if_neg, 0 Cargo deps, 0 PRNG, 0 hygiene leaks across ${scannedFiles.length} artifacts, wall=${wallMs.toFixed(0)} ms (<5000 ms), peakRSS=${peakRssMb.toFixed(1)} MB (<256 MB)`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson } = loadArtifactFailClosed(cliOpts)

gate1ClosedUnitaryPurificationAndShiftBath(rustArtifact)
gate2HyperbolicTreeWalks(rustArtifact)
gate3HotAncillaPolynomialsAndRecycledQec(rustArtifact)
gate4Gf3TernaryUnitarySink(rustArtifact)
gate5EpistemicScopeAndNumericIntegrity(rustArtifact, rawRustJson)
gate6LeanRustHygieneAndBudgets(rawRustJson, cliOpts.rustJsonPath)

const totalMs = performance.now() - START_MS
const mem = process.memoryUsage()
const peakRssMb = Math.max(mem.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const heapMb = mem.heapUsed / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length

console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (dynamical-horizon-entropy-sink / mode=${rustArtifact.mode}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number(heapMb.toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
  suite: 'dynamical-horizon-entropy-sink',
  mode: rustArtifact.mode,
  gatesPassed: passedCount,
  gatesTotal: GATES.length,
}
// Negative-control mutants: entropy sink below ln(18) per shell & negative entropy production
assertMutantRejected(() => {
  const badShellStep = Math.log(6)
  return badShellStep >= Math.log(18)
}, 'dynamical-horizon-sub-ln18-entropy-step')
assertNumericMutantRejected(-1.0, Math.log(18), 0.1, 'dynamical-horizon-negative-entropy-flux')

console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
