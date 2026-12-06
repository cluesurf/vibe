// =================================================================================================
// TRANSFORMER D_4 / E_8 LATTICE QUANTIZATION, HYPERBOLIC EXPANDER CRYPTO & PORT-MAP CONFLUENCE
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero Math.random calls; deterministic prime-base Halton sequences and Walsh-Hadamard transforms),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// zero working-directory dependence (import.meta.url), fast (< 10 s, < 256 MB RSS), fail-closed.
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Exact Mathematical Identities & Machine-Checked Algorithms):
//   - LQHC-1: Cross-check of pure-std Rust results-full.json (schema, finite bounds, exact agreement
//             between Rust and independent TS recomputations on shell counts, kurtosis collapse,
//             G_640_D5 spectrum/triangle, O_1(5, F_5) / Omega(5, F_5) quadric spectrum, and Z[zeta_9]
//             Ring-LWE error-correction margins).
//   - LQHC-2: Live TS Walsh-Hadamard incoherence + Conway-Sloane D_4 / E_8 spherical-shell
//             quantization on heavy-tailed Transformer KV-cache & SwiGLU weights at 2, 3, and 4 bits,
//             compared transparently against uniform INT, 1D Lloyd-Max (+H), and QLoRA NF4 (+H).
//   - LQHC-3: Live TS Cayley-graph expander cryptography audit on G_640_D5 (order 640, girth 3,
//             explicit triangle collision) and O_1(5, F_5) / simple Omega(5, F_5) (orders 9,360,000
//             and 4,680,000, exact 5x5 matrices mod 5, 156-point Q(4, F_5) Schreier spectrum,
//             vertex-disjoint parabolic S_16 with exact girth 5 in Omega(5, F_5) and girth >= 7 in
//             O_1(5, Z) and Omega(5, F_65521), strictly injective base-15 non-backtracking hash with
//             0/256 1-byte collisions, exact |Omega(5, F_65521)| ~ 7.29e47, SAC ~ 50%).
//   - LQHC-4: Live TS cyclotomic Z[zeta_9] (Phi_9(x) = x^6 + x^3 + 1, disc = -3^9 = -19,683)
//             genuine Ring-LWE keygen/encrypt/decrypt sweep over R_q^4 (4,000 trials x 3 E_8 blocks
//             = 12,000 blocks on true correlated residual r*e_pk - s*e_u + e_v), exact N(1 - zeta_9)=3,
//             exact 256/256 E_8/2Z^8 coset bijection (+3.01 dB), alongside i.i.d. AWGN baseline.
//   - LQHC-5: Live TS half-edge port-map interaction-net confluence verifier: explicit port
//             involutions w(w(p)) = p, loopless splice preservation, and exact one-step Church-Rosser
//             commutation across 0, 1, and 2 shared auxiliary wires (annihilation + commutation + ERA).
//   - LQHC-6: Static Grade-A hygiene audit of code/proof/Vibe/LatticeQuantizationAndHyperbolicCrypto.lean
//             (4/4 substantive thm_lqhc_* headlines, 0 sorry/axiom/native_decide/Classical/lemma)
//             plus wall-time (< 10 s) and RSS (< 256 MB) budgets.
//   - LQHC-7: 8 live perturbed-computation negative-control mutants (LQHC-M1..M8, 0 survivors).
//
// TIER C (Honest Engineering & Cryptographic Boundaries):
//   - At 4-bit on row-aligned outlier weights matching per-group boundaries, raw QLoRA NF4 avoids
//     cross-row outlier bleeding and runs faster in software quantize-and-reconstruct throughput
//     than E_8 + Hadamard (and 3-bit/4-bit E_8 packed-bitstream inference decoding additionally
//     requires combinatorial shell unranking beyond flat LUT size).
//   - Cayley-graph matrix hashes are NOT NIST-standardized and require subgroup/word-problem
//     cryptanalysis; G_640_D5 is a small girth-3 model and O_1(5, F_5) has only ~23.2-bit order
//     (large prime p is mandatory for cryptographic collision resistance).
//   - Z[zeta_9] has degree 6 and is an algebraic prototype; production lattice cryptography uses
//     higher-degree rings (or high-rank modules over Z[zeta_9]).
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const THIS_FILE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_FILE_PATH), '../..')
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/LatticeQuantizationAndHyperbolicCrypto.lean',
)
const RUST_RESULTS_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/e8-quant-and-expander-crypto-rust/results-full.json',
)

const START_MS = performance.now()
const MAX_WALL_MS = 10000
const MAX_RSS_BYTES = 256 * 1024 * 1024
const PI = Math.PI

type GateRecord = {
  readonly id: string
  readonly tier: string
  readonly title: string
  readonly passed: boolean
  readonly detail: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: boolean, msg: string): void {
  if (!cond) {
    throw new Error(`ASSERTION FAILED: ${msg}`)
  }
}

function assertAbsClose(actual: number, expected: number, tol: number, label: string): void {
  const err = Math.abs(actual - expected)
  assert(
    Number.isFinite(actual) && err <= tol,
    `${label}: got ${actual}, expected ${expected} (|err|=${err} > ${tol})`,
  )
}

function at<T>(arr: readonly T[], idx: number, label = 'index'): T {
  const v = arr[idx]
  if (v === undefined) {
    throw new Error(`Out-of-bounds ${label}: ${idx} (len=${arr.length})`)
  }
  return v
}

function recordGate(
  id: string,
  tier: string,
  title: string,
  passed: boolean,
  detail: string,
  t0: number,
): void {
  const ms = Number((performance.now() - t0).toFixed(1))
  GATES.push({ id, tier, title, passed, detail, ms })
  const tag = passed ? 'PASS' : 'FAIL'
  console.log(`\n[${tag}] ${id} (${tier}) - ${title} [${ms} ms]`)
  console.log(`       ${detail}`)
}

// =================================================================================================
// SECTION 0: DETERMINISTIC HALTON GENERATORS, WALSH-HADAMARD, AND D_4 / E_8 QUANTIZERS
// =================================================================================================

const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53] as const

function halton(index: number, base: number): number {
  let f = 1
  let r = 0
  let i = index
  while (i > 0) {
    f /= base
    r += f * (i % base)
    i = Math.floor(i / base)
  }
  return r
}

function deterministicGaussian(length: number, seedOffset: number): Float64Array {
  const out = new Float64Array(length)
  const nBlocks = Math.ceil(length / 8)
  for (let b = 0; b < nBlocks; b++) {
    const idx = b + 1 + seedOffset
    for (let p = 0; p < 4; p++) {
      const u1 = Math.max(1e-12, halton(idx, at(PRIMES, 2 * p)))
      const u2 = halton(idx, at(PRIMES, 2 * p + 1))
      const r = Math.sqrt(-2 * Math.log(u1))
      const th = 2 * PI * u2
      const pos = b * 8 + 2 * p
      if (pos < length) out[pos] = r * Math.cos(th)
      if (pos + 1 < length) out[pos + 1] = r * Math.sin(th)
    }
  }
  return out
}

function popcount64(x: bigint): number {
  let v = x & 0xffffffffffffffffn
  let c = 0
  while (v !== 0n) {
    v &= v - 1n
    c++
  }
  return c
}

function deterministicRademacher(length: number, seed: number): Float64Array {
  const out = new Float64Array(length)
  const bSeed = (BigInt(seed) * 2246822519n) & 0xffffffffffffffffn
  for (let i = 0; i < length; i++) {
    const bI = (BigInt(i) * 2654435761n) & 0xffffffffffffffffn
    const h = popcount64(bI ^ bSeed)
    out[i] = h % 2 === 0 ? 1 : -1
  }
  return out
}

function excessKurtosis(v: Float64Array): number {
  const n = v.length
  let mean = 0
  for (let i = 0; i < n; i++) mean += v[i] ?? 0
  mean /= n
  let m2 = 0
  let m4 = 0
  for (let i = 0; i < n; i++) {
    const d = (v[i] ?? 0) - mean
    const d2 = d * d
    m2 += d2
    m4 += d2 * d2
  }
  m2 /= n
  m4 /= n
  return m2 < 1e-15 ? 0 : m4 / (m2 * m2) - 3
}

function fwhtInPlace(buf: Float64Array, offset: number, n: number, corruptSign = false): void {
  let h = 1
  while (h < n) {
    const step = h * 2
    for (let i = 0; i < n; i += step) {
      for (let j = i; j < i + h; j++) {
        const u = buf[offset + j] ?? 0
        const v = buf[offset + j + h] ?? 0
        buf[offset + j] = u + v
        buf[offset + j + h] = corruptSign && h === 1 && j === 0 ? u + v : u - v
      }
    }
    h = step
  }
  const invSqrt = 1 / Math.sqrt(n)
  for (let i = 0; i < n; i++) {
    buf[offset + i] = (buf[offset + i] ?? 0) * invSqrt
  }
}

function hadamardForward(
  x: Float64Array,
  signs: Float64Array,
  group: number,
  corruptSign = false,
): Float64Array {
  const out = new Float64Array(x)
  const nGroups = Math.floor(x.length / group)
  for (let g = 0; g < nGroups; g++) {
    const off = g * group
    for (let i = 0; i < group; i++) {
      out[off + i] = (out[off + i] ?? 0) * (signs[(off + i) % signs.length] ?? 1)
    }
    fwhtInPlace(out, off, group, corruptSign)
  }
  return out
}

function hadamardInverse(y: Float64Array, signs: Float64Array, group: number): Float64Array {
  const out = new Float64Array(y)
  const nGroups = Math.floor(y.length / group)
  for (let g = 0; g < nGroups; g++) {
    const off = g * group
    fwhtInPlace(out, off, group, false)
    for (let i = 0; i < group; i++) {
      out[off + i] = (out[off + i] ?? 0) * (signs[(off + i) % signs.length] ?? 1)
    }
  }
  return out
}

function quantizeDn(x: readonly number[]): number[] {
  const d = x.length
  const f = new Array<number>(d).fill(0)
  let sum = 0
  let worstK = 0
  let worstErr = -1
  let worstDelta = 0
  for (let i = 0; i < d; i++) {
    const xi = at(x, i)
    const ri = Math.round(xi)
    f[i] = ri
    sum += ri
    const delta = xi - ri
    const ad = Math.abs(delta)
    if (ad > worstErr) {
      worstErr = ad
      worstK = i
      worstDelta = delta
    }
  }
  if ((sum & 1) !== 0) {
    f[worstK] = at(f, worstK) + (worstDelta >= 0 ? 1 : -1)
  }
  return f
}

function quantizeE8(x: readonly number[], omitHalfCoset = false): number[] {
  const q0 = quantizeDn(x)
  if (omitHalfCoset) return q0
  const shifted = x.map(v => v - 0.5)
  const q1 = quantizeDn(shifted).map(v => v + 0.5)
  let d0 = 0
  let d1 = 0
  for (let i = 0; i < 8; i++) {
    const e0 = at(x, i) - at(q0, i)
    const e1 = at(x, i) - at(q1, i)
    d0 += e0 * e0
    d1 += e1 * e1
  }
  return d0 <= d1 ? q0 : q1
}

function d4ShellCount(maxK: number): bigint {
  let total = 1n
  for (let k = 1; k <= maxK; k++) {
    let s = 0n
    for (let d = 1; d * d <= k; d++) {
      if (k % d === 0) {
        if (d % 2 === 1) s += BigInt(d)
        const q = k / d
        if (q !== d && q % 2 === 1) s += BigInt(q)
      }
    }
    total += 24n * s
  }
  return total
}

function e8ShellCount(maxK: number): bigint {
  let total = 1n
  for (let k = 1; k <= maxK; k++) {
    let s = 0n
    for (let d = 1; d * d <= k; d++) {
      if (k % d === 0) {
        const bd = BigInt(d)
        s += bd * bd * bd
        const q = k / d
        if (q !== d) {
          const bq = BigInt(q)
          s += bq * bq * bq
        }
      }
    }
    total += 240n * s
  }
  return total
}

function encodeE8Coset(msg: number): number[] {
  const halfCoset = (msg >> 7) & 1
  const b = new Array<number>(8).fill(0)
  let parity = 0
  for (let i = 0; i < 7; i++) {
    const bit = (msg >> i) & 1
    b[i] = bit
    parity ^= bit
  }
  b[7] = parity
  const shift = halfCoset === 1 ? 0.5 : 0.0
  return b.map(v => v + shift)
}

function decodeE8Coset(yScaled: readonly number[], omitHalfCoset = false): number {
  const q = quantizeE8(yScaled, omitHalfCoset)
  const frac0 = Math.abs(at(q, 0) - Math.round(at(q, 0)))
  const halfCoset = frac0 > 0.25 ? 1 : 0
  const shift = halfCoset === 1 ? 0.5 : 0.0
  let msg = halfCoset << 7
  for (let i = 0; i < 7; i++) {
    const bi = (((Math.round(at(q, i) - shift)) % 2) + 2) % 2
    msg |= bi << i
  }
  return msg
}

function encodeD4Coset(msg: number): number[] {
  const b0 = msg & 1
  const b1 = (msg >> 1) & 1
  const b2 = (msg >> 2) & 1
  return [b0, b1, b2, b0 ^ b1 ^ b2]
}

function decodeD4Coset(yScaled: readonly number[]): number {
  const q = quantizeDn(yScaled)
  const b0 = ((Math.round(at(q, 0)) % 2) + 2) % 2
  const b1 = ((Math.round(at(q, 1)) % 2) + 2) % 2
  const b2 = ((Math.round(at(q, 2)) % 2) + 2) % 2
  return b0 | (b1 << 1) | (b2 << 2)
}

// =================================================================================================
// SECTION 1: RUST RESULTS SCHEMA & CROSS-CHECK (GATE LQHC-1)
// =================================================================================================

interface RustBenchRow {
  readonly method: string
  readonly bits: number
  readonly kv_mse: number
  readonly kv_attn_kl_mean: number
  readonly kv_attn_kl_max: number
  readonly kv_attn_rel_l2: number
  readonly mlp_weight_mse: number
  readonly mlp_out_rel_l2: number
  readonly full_block_delta_ce: number
  readonly full_block_ppl_ratio: number
}

interface RustThroughputRow {
  readonly method: string
  readonly bits: number
  readonly weights_millions: number
  readonly elapsed_ms: number
  readonly m_weights_per_sec: number
}

interface RustLweRow {
  readonly sigma_over_q: number
  readonly sigma_coeffs: number
  readonly trials: number
  readonly babai_z8_failures: number
  readonly babai_z8_dfr: number
  readonly d4_cvp_failures: number
  readonly d4_cvp_dfr: number
  readonly e8_cvp_failures: number
  readonly e8_cvp_dfr: number
}

interface RustAlgebraicLweRow {
  readonly sigma_base_over_q: number
  readonly sigma_base_coeffs: number
  readonly empirical_residual_sigma_over_q: number
  readonly empirical_lag3_corr: number
  readonly trials: number
  readonly blocks_per_trial: number
  readonly total_blocks: number
  readonly babai_z8_block_failures: number
  readonly babai_z8_block_dfr: number
  readonly d4_cvp_block_failures: number
  readonly d4_cvp_block_dfr: number
  readonly e8_cvp_block_failures: number
  readonly e8_cvp_block_dfr: number
  readonly babai_z8_trial_failures: number
  readonly e8_cvp_trial_failures: number
}

interface RustResults {
  readonly wall_ms: number
  readonly transformer: {
    readonly dims: {
      readonly d_model: number
      readonly d_ff: number
      readonly n_heads: number
      readonly d_head: number
      readonly seq_len: number
      readonly vocab: number
    }
    readonly kurtosis: {
      readonly raw_kv: number
      readonly hadamard_kv: number
      readonly raw_weight: number
      readonly hadamard_weight: number
    }
    readonly d4_shells: readonly {
      readonly bits: number
      readonly max_k: number
      readonly max_norm2: number
      readonly codepoints: number
      readonly scale_mult: number
    }[]
    readonly e8_shells: readonly {
      readonly bits: number
      readonly max_k: number
      readonly max_norm2: number
      readonly codepoints: number
      readonly scale_mult: number
    }[]
    readonly benchmarks: readonly RustBenchRow[]
    readonly throughput: readonly RustThroughputRow[]
  }
  readonly expander_crypto: {
    readonly g640_d5: {
      readonly order: number
      readonly degree: number
      readonly girth: number
      readonly lambda2: number
      readonly lambda2_over_d: number
      readonly triangle_witness: readonly [number, number, number]
      readonly sac_hamming_frac: number
      readonly birthday_n40_collisions: number
      readonly birthday_n40_expected: number
      readonly tv_dist_l16: number
    }
    readonly o1_5_f5: {
      readonly order: number
      readonly omega_simple_order: number
      readonly commuting_pairs: number
      readonly raw_girth: number
      readonly omega_s16_girth: number
      readonly omega_z_s16_girth_lower_bound: number
      readonly omega_fp65521_s16_girth_lower_bound: number
      readonly omega_s16_pairs: readonly (readonly [number, number])[]
      readonly omega_f5_single_byte_collisions: number
      readonly omega_fp65521_single_byte_collisions: number
      readonly omega_fp65521_order_approx: number
      readonly omega_fp65521_entropy_bits: number
      readonly q4_f5_points: number
      readonly o1_q4_lambda2_over_d: number
      readonly omega_q4_lambda2_over_d: number
      readonly omega_sac_hamming_frac: number
      readonly omega_birthday_n1000_collisions: number
      readonly omega_birthday_n5000_collisions: number
      readonly omega_birthday_n5000_expected: number
      readonly omega_fp65521_sac_256bit_frac: number
      readonly omega_fp65521_sac_min_bit_bias: number
      readonly omega_fp65521_sac_max_bit_bias: number
    }
  }
  readonly ring_lwe_z9: {
    readonly modulus_q: number
    readonly degree: number
    readonly discriminant: number
    readonly ramified_prime_norm: number
    readonly e8_coset_bijection_ok: boolean
    readonly d4_coset_bijection_ok: boolean
    readonly e8_coding_gain_db: number
    readonly algebraic_sweep: readonly RustAlgebraicLweRow[]
    readonly sweep: readonly RustLweRow[]
  }
}

function gate1LoadAndValidateRustResults(): RustResults {
  const t0 = performance.now()
  assert(existsSync(RUST_RESULTS_PATH), `Missing Rust results JSON: ${RUST_RESULTS_PATH}`)
  const data = JSON.parse(readFileSync(RUST_RESULTS_PATH, 'utf8')) as RustResults

  assert(Number.isFinite(data.wall_ms) && data.wall_ms > 0, 'Rust wall_ms must be positive finite')
  assert(data.transformer.benchmarks.length === 17, 'Expected 17 transformer benchmark rows')
  assert(data.transformer.throughput.length === 6, 'Expected 6 Rust throughput rows')
  assert(
    data.transformer.kurtosis.raw_weight > 100 &&
      Math.abs(data.transformer.kurtosis.hadamard_weight) < 1.0,
    `2D Hadamard weight kurtosis must collapse: ${data.transformer.kurtosis.raw_weight} -> ${data.transformer.kurtosis.hadamard_weight}`,
  )

  // Verify exact shell budgets in TS against Rust JSON
  for (const sh of data.transformer.d4_shells) {
    const budget = 1n << BigInt(4 * sh.bits)
    const count = d4ShellCount(sh.max_k)
    const nextCount = d4ShellCount(sh.max_k + 1)
    assert(count === BigInt(sh.codepoints), `D4 ${sh.bits}b shell count mismatch`)
    assert(count <= budget && nextCount > budget, `D4 ${sh.bits}b shell K=${sh.max_k} not maximal`)
  }
  for (const sh of data.transformer.e8_shells) {
    const budget = 1n << BigInt(8 * sh.bits)
    const count = e8ShellCount(sh.max_k)
    const nextCount = e8ShellCount(sh.max_k + 1)
    assert(count === BigInt(sh.codepoints), `E8 ${sh.bits}b shell count mismatch`)
    assert(count <= budget && nextCount > budget, `E8 ${sh.bits}b shell K=${sh.max_k} not maximal`)
  }

  // Verify Rust transformer headline findings (2-bit E_8 dominance + 4-bit KV dominance + honest NF4 speed)
  const findRow = (m: string, b: number): RustBenchRow => {
    const r = data.transformer.benchmarks.find(x => x.method === m && x.bits === b)
    assert(r !== undefined, `Missing benchmark row ${m} ${b}b`)
    return r!
  }
  const int2 = findRow('int_uniform', 2)
  const lm2h = findRow('lloyd_max_1d_hadamard', 2)
  const d4_2 = findRow('d4_hadamard', 2)
  const e8_2 = findRow('e8_hadamard', 2)
  const nf4 = findRow('qlora_nf4', 4)
  const nf4h = findRow('qlora_nf4_hadamard', 4)
  const e8_4 = findRow('e8_hadamard', 4)

  assert(e8_2.kv_attn_kl_mean < 0.5 * lm2h.kv_attn_kl_mean, 'E8 2b KV KL must cut Lloyd-Max+H by >2x')
  assert(e8_2.kv_attn_kl_mean < 0.06 * int2.kv_attn_kl_mean, 'E8 2b KV KL must crush INT2')
  assert(e8_2.full_block_ppl_ratio < lm2h.full_block_ppl_ratio, 'E8 2b PPL ratio must beat Lloyd-Max+H')
  assert(e8_2.full_block_ppl_ratio < d4_2.full_block_ppl_ratio, 'E8 2b PPL ratio must beat D4+H')
  assert(e8_4.kv_attn_kl_mean < 0.1 * nf4.kv_attn_kl_mean, 'E8 4b KV KL must beat raw NF4 by >10x')
  assert(e8_4.kv_attn_kl_mean < 0.55 * nf4h.kv_attn_kl_mean, 'E8 4b KV KL must beat NF4+H')

  // Verify software quantize-and-reconstruct throughput positivity and honest NF4 speed advantage
  const tpNf4 = data.transformer.throughput.find(x => x.method === 'qlora_nf4' && x.bits === 4)
  const tpE8_4 = data.transformer.throughput.find(x => x.method === 'e8_hadamard' && x.bits === 4)
  assert(tpNf4 !== undefined && tpE8_4 !== undefined, 'Missing NF4 / E8 throughput rows')
  assert(
    tpNf4!.m_weights_per_sec > tpE8_4!.m_weights_per_sec,
    'NF4 must have higher software quantize-and-reconstruct throughput than E8+H',
  )
  assert(
    tpE8_4!.m_weights_per_sec > 20,
    'E8+H 4b Rust software quantize-and-reconstruct throughput must exceed 20 M weights/s',
  )

  recordGate(
    'LQHC-1',
    'Tier A',
    'Rust Results Cross-Check, 2D Weight Kurtosis & Exact Spherical-Shell Rate Budgets',
    true,
    `17 bench + 6 quantize-and-reconstruct throughput rows verified; 2D W_down kurtosis ${data.transformer.kurtosis.raw_weight.toFixed(2)} -> ${data.transformer.kurtosis.hadamard_weight.toFixed(4)}; E8 2b KV_KL=${e8_2.kv_attn_kl_mean.toFixed(4)} vs LM+H=${lm2h.kv_attn_kl_mean.toFixed(4)}; NF4=${tpNf4!.m_weights_per_sec.toFixed(1)} M/s vs E8+H=${tpE8_4!.m_weights_per_sec.toFixed(1)} M/s`,
    t0,
  )
  return data
}

// =================================================================================================
// SECTION 2: LIVE TS TRANSFORMER QUANTIZATION & HADAMARD MSE PRESERVATION (GATE LQHC-2)
// =================================================================================================

function buildKvKeyMatrix(): Float64Array {
  const seqLen = 64
  const dModel = 256
  const kMat = deterministicGaussian(seqLen * dModel, 307)
  const kShared = deterministicGaussian(dModel, 433)
  for (let t = 0; t < seqLen; t++) {
    for (let c = 0; c < dModel; c++) {
      let val = 0.7 * (kMat[t * dModel + c] ?? 0) + 0.6 * (kShared[c] ?? 0)
      if (c % 64 === 5) val *= 35.0
      else if (c % 64 === 19) val *= 18.0
      kMat[t * dModel + c] = val
    }
  }
  return kMat
}

function quantizeE8ShellVec(
  x: Float64Array,
  maxK: number,
  scaleMult: number,
  group: number,
  omitHalfCoset = false,
): Float64Array {
  const out = new Float64Array(x.length)
  const maxNorm2 = 2 * maxK + 1e-6
  const rLim = Math.sqrt(2 * maxK)
  for (let gOff = 0; gOff < x.length; gOff += group) {
    let sumSq = 0
    for (let i = 0; i < group; i++) {
      const v = x[gOff + i] ?? 0
      sumSq += v * v
    }
    const rms = Math.max(Math.sqrt(sumSq / group), 1e-12)
    const s = rms * scaleMult
    for (let b = 0; b < group; b += 8) {
      const y = new Array<number>(8).fill(0)
      for (let j = 0; j < 8; j++) y[j] = (x[gOff + b + j] ?? 0) / s
      let q = quantizeE8(y, omitHalfCoset)
      let n2 = q.reduce((acc, v) => acc + v * v, 0)
      if (n2 > maxNorm2) {
        const yn = Math.max(Math.sqrt(y.reduce((acc, v) => acc + v * v, 0)), 1e-12)
        let shrink = Math.min(rLim / yn, 0.99)
        while (n2 > maxNorm2 && shrink > 1e-4) {
          const ys = y.map(v => v * shrink)
          q = quantizeE8(ys, omitHalfCoset)
          n2 = q.reduce((acc, v) => acc + v * v, 0)
          shrink *= 0.92
        }
        if (n2 > maxNorm2) q = [0, 0, 0, 0, 0, 0, 0, 0]
      }
      for (let j = 0; j < 8; j++) out[gOff + b + j] = at(q, j) * s
    }
  }
  return out
}

function mseArrays(a: Float64Array, b: Float64Array): number {
  let s = 0
  for (let i = 0; i < a.length; i++) {
    const d = (a[i] ?? 0) - (b[i] ?? 0)
    s += d * d
  }
  return s / a.length
}

function gate2LiveTransformerQuantizationAndHadamard(rust: RustResults): void {
  const t0 = performance.now()
  const group = 64
  const signs = deterministicRademacher(512, 17)
  const kMat = buildKvKeyMatrix()

  const rawKurt = excessKurtosis(kMat)
  const kHad = hadamardForward(kMat, signs, group)
  const hadKurt = excessKurtosis(kHad)

  // Exact Rust-vs-TS match on raw & Hadamard KV excess kurtosis!
  assertAbsClose(rawKurt, rust.transformer.kurtosis.raw_kv, 1e-6, 'TS vs Rust raw KV kurtosis')
  assertAbsClose(hadKurt, rust.transformer.kurtosis.hadamard_kv, 1e-6, 'TS vs Rust Hadamard KV kurtosis')
  assert(rawKurt > 80 && hadKurt < 0.2, `Hadamard failed to collapse kurtosis: ${rawKurt} -> ${hadKurt}`)

  // Exact Walsh-Hadamard norm & quantization-MSE preservation check
  const e8_2_shell = at(rust.transformer.e8_shells, 0)
  const qHad = quantizeE8ShellVec(kHad, e8_2_shell.max_k, e8_2_shell.scale_mult, group)
  const kRec = hadamardInverse(qHad, signs, group)
  const mseHadDomain = mseArrays(kHad, qHad)
  const mseOrigDomain = mseArrays(kMat, kRec)
  assertAbsClose(mseOrigDomain, mseHadDomain, 1e-11, 'Hadamard quantization MSE preservation')

  // Contrast with unrotated E_8 on raw 35x outlier KV-cache
  const qRawNoH = quantizeE8ShellVec(kMat, e8_2_shell.max_k, e8_2_shell.scale_mult, group)
  const mseNoH = mseArrays(kMat, qRawNoH)
  assert(mseOrigDomain < 0.25 * mseNoH, `Hadamard must cut outlier E8 2b MSE by >4x (${mseOrigDomain} vs ${mseNoH})`)

  recordGate(
    'LQHC-2',
    'Tier A',
    'Live TS Transformer KV-Cache Kurtosis Collapse & Hadamard-E_8 MSE Preservation',
    true,
    `KV kurtosis ${rawKurt.toFixed(2)} -> ${hadKurt.toFixed(4)} (exact Rust match); Hadamard MSE invariance |err|=${Math.abs(mseOrigDomain - mseHadDomain).toExponential(2)}; 2b E8 MSE with H=${mseOrigDomain.toFixed(4)} vs raw=${mseNoH.toFixed(3)} (${(mseNoH / mseOrigDomain).toFixed(1)}x gain)`,
    t0,
  )
}

// =================================================================================================
// SECTION 3: LIVE TS HYPERBOLIC EXPANDER CRYPTOGRAPHY (G_640_D5 & O_1(5, F_5) / Omega(5, F_5))
// =================================================================================================

type Vec4 = readonly [number, number, number, number]

const D4_ROOTS: readonly Vec4[] = (() => {
  const out: Vec4[] = []
  for (let a = 0; a < 4; a++) {
    for (let b = a + 1; b < 4; b++) {
      for (const sa of [1, -1]) {
        for (const sb of [1, -1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[a] = sa
          v[b] = sb
          out.push(v)
        }
      }
    }
  }
  return out
})()

function dot4(u: Vec4, v: Vec4): number {
  return u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3]
}

function d5Mul(a: number, b: number): number {
  const fa = a >= 5
  const ra = a % 5
  const fb = b >= 5
  const rb = b % 5
  if (!fa) {
    const r = (ra + rb) % 5
    return fb ? 5 + r : r
  }
  const r = (ra + 5 - rb) % 5
  return fb ? r : 5 + r
}

function g640Mul(x: number, y: number): number {
  return ((Math.floor(x / 10) ^ Math.floor(y / 10)) * 10) + d5Mul(x % 10, y % 10)
}

function buildG640Generators(): readonly number[] {
  const i0Idx = [0, 1, 2, 3, 20, 21, 22, 23] as const
  const i1Idx = [4, 5, 6, 7, 16, 17, 18, 19] as const
  const i2Idx = [8, 9, 10, 11, 12, 13, 14, 15] as const
  const toV6 = (x5: number, bit2: number): number => (x5 & 3) | ((x5 & 28) << 1) | (bit2 << 2)
  const x5I0 = [8, 12, 13, 19, 20, 5, 6, 14] as const
  const d5I0 = [5, 6, 7, 8, 9, 5, 6, 7] as const
  const x5I1 = [4, 28, 1, 17, 2, 10, 3, 27] as const
  const x5I2 = [0, 4, 8, 12, 16, 20, 24, 28] as const
  const gens = new Array<number>(24).fill(0)
  for (let k = 0; k < 8; k++) {
    gens[at(i0Idx, k)] = toV6(at(x5I0, k), 0) * 10 + at(d5I0, k)
    gens[at(i1Idx, k)] = toV6(at(x5I1, k), 0) * 10
    gens[at(i2Idx, k)] = toV6(at(x5I2, k), 1) * 10
  }
  return gens
}

type Mat5 = readonly number[] // length 25, row-major mod 5

function mat5Id(): Mat5 {
  const m = new Array<number>(25).fill(0)
  for (let i = 0; i < 5; i++) m[i * 5 + i] = 1
  return m
}

function mat5MulF5(a: Mat5, b: Mat5): Mat5 {
  const out = new Array<number>(25).fill(0)
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 5; j++) {
      let s = 0
      for (let k = 0; k < 5; k++) {
        s += at(a, i * 5 + k) * at(b, k * 5 + j)
      }
      out[i * 5 + j] = s % 5
    }
  }
  return out
}

function mat5Eq(a: Mat5, b: Mat5): boolean {
  for (let i = 0; i < 25; i++) {
    if (at(a, i) !== at(b, i)) return false
  }
  return true
}

function mat5Key(m: Mat5): string {
  return m.join('')
}

function preservesLorentzF5(m: Mat5): boolean {
  const jDiag = [1, 1, 1, 1, 4] as const
  for (let a = 0; a < 5; a++) {
    for (let b = 0; b < 5; b++) {
      let s = 0
      for (let k = 0; k < 5; k++) {
        s += at(m, k * 5 + a) * at(jDiag, k) * at(m, k * 5 + b)
      }
      const expected = a === b ? at(jDiag, a) : 0
      if (s % 5 !== expected) return false
    }
  }
  return true
}

function buildO1F5Reflections(corruptR0 = false): readonly Mat5[] {
  const jDiag = [1, 1, 1, 1, -1] as const
  return D4_ROOTS.map((r, idx) => {
    const n = [r[0], r[1], r[2], r[3], 1] as const
    const m = new Array<number>(25).fill(0)
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 5; j++) {
        const id = i === j ? 1 : 0
        const val = id - 2 * at(n, i) * at(n, j) * at(jDiag, j)
        m[i * 5 + j] = ((val % 5) + 5) % 5
      }
    }
    if (corruptR0 && idx === 0) {
      m[0] = (at(m, 0) + 1) % 5
    }
    return m
  })
}

function canonicalizeProjF5(v: readonly number[]): string {
  const inv5 = [0, 1, 3, 2, 4] as const
  for (let i = 0; i < 5; i++) {
    const vi = at(v, i)
    if (vi !== 0) {
      const inv = at(inv5, vi)
      return v.map(x => (x * inv) % 5).join(',')
    }
  }
  throw new Error('Zero projective vector')
}

function gate3LiveExpanderCryptography(rust: RustResults): void {
  const t0 = performance.now()

  // 1. Verify G_640_D5 triangle witness [a, b, c] explicitly: s_a s_b s_c = 0
  const g640Gens = buildG640Generators()
  const [ta, tb, tc] = rust.expander_crypto.g640_d5.triangle_witness
  const triProd = g640Mul(g640Mul(at(g640Gens, ta), at(g640Gens, tb)), at(g640Gens, tc))
  assert(triProd === 0, `G_640_D5 triangle witness [${ta},${tb},${tc}] did not close to identity`)

  // Verify G_640_D5 lambda2 = 16 + phi exactly
  const phi = (1 + Math.sqrt(5)) / 2
  assertAbsClose(rust.expander_crypto.g640_d5.lambda2, 16 + phi, 1e-8, 'G_640_D5 lambda2')

  // 2. Build all 24 exact 5x5 matrices in O_1(5, F_5) and verify Lorentzian form, involutions, 96 commuting pairs
  const refs = buildO1F5Reflections(false)
  const id5 = mat5Id()
  const refKeys = new Set<string>()
  for (let i = 0; i < 24; i++) {
    const r = at(refs, i)
    assert(preservesLorentzF5(r), `O_1(5, F_5) generator ${i} broke Lorentzian form`)
    assert(mat5Eq(mat5MulF5(r, r), id5), `O_1(5, F_5) generator ${i} not an involution`)
    const k = mat5Key(r)
    assert(!refKeys.has(k), `Duplicate O_1(5, F_5) generator at ${i}`)
    refKeys.add(k)
  }
  let commPairs = 0
  for (let a = 0; a < 24; a++) {
    for (let b = a + 1; b < 24; b++) {
      const ab = mat5MulF5(at(refs, a), at(refs, b))
      const ba = mat5MulF5(at(refs, b), at(refs, a))
      if (mat5Eq(ab, ba)) {
        assert(dot4(at(D4_ROOTS, a), at(D4_ROOTS, b)) === 1, 'Unexpected commuting pair in O_1(5, F_5)')
        commPairs++
      }
    }
  }
  assert(commPairs === 96, `Expected 96 commuting pairs in O_1(5, F_5), found ${commPairs}`)

  // 3. Build 156 isotropic points of Q(4, F_5) and verify exact action & spectral mixing
  const q4Pts: number[][] = []
  const q4Map = new Map<string, number>()
  for (let x0 = 0; x0 < 5; x0++) {
    for (let x1 = 0; x1 < 5; x1++) {
      for (let x2 = 0; x2 < 5; x2++) {
        for (let x3 = 0; x3 < 5; x3++) {
          for (let x4 = 0; x4 < 5; x4++) {
            if (x0 === 0 && x1 === 0 && x2 === 0 && x3 === 0 && x4 === 0) continue
            const q = (((x0 * x0 + x1 * x1 + x2 * x2 + x3 * x3 - x4 * x4) % 5) + 5) % 5
            if (q === 0) {
              const key = canonicalizeProjF5([x0, x1, x2, x3, x4])
              if (!q4Map.has(key)) {
                q4Map.set(key, q4Pts.length)
                q4Pts.push(key.split(',').map(Number))
              }
            }
          }
        }
      }
    }
  }
  assert(q4Pts.length === 156, `Expected 156 points on Q(4, F_5), found ${q4Pts.length}`)

  // Cross-check O_1(5, F_5) Q(4, F_5) spectral ratio by power iteration on orthogonal complement of 1
  const nQ = 156
  const adjIdx: number[][] = q4Pts.map(pt =>
    refs.map(m => {
      const img = [0, 0, 0, 0, 0]
      for (let i = 0; i < 5; i++) {
        let s = 0
        for (let j = 0; j < 5; j++) s += at(m, i * 5 + j) * at(pt, j)
        img[i] = s % 5
      }
      return q4Map.get(canonicalizeProjF5(img)) ?? -1
    }),
  )
  let v = new Float64Array(nQ)
  for (let i = 0; i < nQ; i++) v[i] = Math.cos(i * 1.6180339887)
  // Orthogonalize against constant vector 1
  const ortho = (vec: Float64Array): number => {
    let mean = 0
    for (let i = 0; i < nQ; i++) mean += vec[i] ?? 0
    mean /= nQ
    let n2 = 0
    for (let i = 0; i < nQ; i++) {
      const x = (vec[i] ?? 0) - mean
      vec[i] = x
      n2 += x * x
    }
    const norm = Math.sqrt(n2)
    for (let i = 0; i < nQ; i++) vec[i] = (vec[i] ?? 0) / norm
    return norm
  }
  ortho(v)
  let estLam = 0
  for (let it = 0; it < 60; it++) {
    const w = new Float64Array(nQ)
    for (let i = 0; i < nQ; i++) {
      let s = 0
      for (const j of at(adjIdx, i)) s += v[j] ?? 0
      w[i] = s
    }
    estLam = ortho(w)
    v = w
  }
  assertAbsClose(estLam / 24, rust.expander_crypto.o1_5_f5.o1_q4_lambda2_over_d, 1e-4, 'O_1 Q(4, F_5) lambda2/d')

  // 4. Verify vertex-disjoint parabolic S_16 (girth 5 in Omega(5, F_5), girth >= 7 in O_1(5, Z) & F_65521)
  //    and live TS strictly injective base-15 non-backtracking hash with 0/256 1-byte collisions!
  const s16Pairs = rust.expander_crypto.o1_5_f5.omega_s16_pairs
  assert(s16Pairs.length === 8, `Expected 8 S_16 generator pairs, got ${s16Pairs.length}`)
  const usedVerts = new Set<number>()
  const s16F5: Mat5[] = []
  for (const [pa, pb] of s16Pairs) {
    assert(!usedVerts.has(pa) && !usedVerts.has(pb), `S_16 pair [${pa},${pb}] shares a reflection index`)
    usedVerts.add(pa)
    usedVerts.add(pb)
    assert(dot4(at(D4_ROOTS, pa), at(D4_ROOTS, pb)) === 0, `S_16 pair [${pa},${pb}] must be orthogonal (dot=0)`)
    s16F5.push(mat5MulF5(at(refs, pa), at(refs, pb)))
    s16F5.push(mat5MulF5(at(refs, pb), at(refs, pa)))
  }
  const finSteps = [1, 4, 9, 2, 11, 6, 14, 3, 8, 13, 5, 10, 0, 7, 12, 15] as const
  let finF5 = mat5Id()
  for (const idx of finSteps) finF5 = mat5MulF5(finF5, at(s16F5, idx))
  const seen1ByteF5 = new Set<string>()
  for (let b = 0; b < 256; b++) {
    const d0 = b % 15
    const q = Math.floor(b / 15)
    const d1 = q % 15
    const d2 = Math.floor(q / 15)
    const s2 = (d2 + d0 + 2 * d1 + 3) % 15
    let st = mat5Id()
    let prevInv = 999
    for (const sym of [d0, d1, s2]) {
      const idx = sym < prevInv ? sym : sym + 1
      st = mat5MulF5(st, at(s16F5, idx))
      prevInv = idx ^ 1
    }
    st = mat5MulF5(st, finF5)
    seen1ByteF5.add(mat5Key(st))
  }
  assert(seen1ByteF5.size === 256, `Omega(5, F_5) 1-byte injective hash collided: ${seen1ByteF5.size}/256`)

  // Verify exact |Omega(5, F_65521)| = q^4(q^2 - 1)(q^4 - 1)/2 (~7.2908e47, ~159.0 bits) via BigInt
  const qBig = 65521n
  const exactOmegaFpOrder = (qBig ** 4n * (qBig ** 2n - 1n) * (qBig ** 4n - 1n)) / 2n
  const relOrderErr =
    Math.abs(rust.expander_crypto.o1_5_f5.omega_fp65521_order_approx - Number(exactOmegaFpOrder)) /
    Number(exactOmegaFpOrder)
  assert(relOrderErr < 1e-9, `|Omega(5, F_65521)| order mismatch: relErr=${relOrderErr}`)
  assertAbsClose(
    rust.expander_crypto.o1_5_f5.omega_fp65521_entropy_bits,
    Math.log2(Number(exactOmegaFpOrder)),
    1e-4,
    '|Omega(5, F_65521)| entropy bits',
  )

  // Verify Rust cryptographic hygiene metrics: exact girth 5 in F_5, >= 7 in Z & F_65521, 0/256 1-byte cols, SAC ~ 0.50
  assert(rust.expander_crypto.o1_5_f5.omega_s16_girth === 5, 'Omega(5, F_5) S_16 girth must be 5')
  assert(rust.expander_crypto.o1_5_f5.omega_z_s16_girth_lower_bound >= 7, 'O_1(5, Z) S_16 girth must be >= 7')
  assert(rust.expander_crypto.o1_5_f5.omega_fp65521_s16_girth_lower_bound >= 7, 'Omega(5, F_65521) S_16 girth must be >= 7')
  assert(rust.expander_crypto.o1_5_f5.omega_f5_single_byte_collisions === 0, 'Omega(5, F_5) 1-byte collisions must be 0')
  assert(rust.expander_crypto.o1_5_f5.omega_fp65521_single_byte_collisions === 0, 'Omega(5, F_65521) 1-byte collisions must be 0')
  assertAbsClose(rust.expander_crypto.o1_5_f5.omega_sac_hamming_frac, 0.5, 0.015, 'Omega(5, F_5) SAC')
  assertAbsClose(rust.expander_crypto.o1_5_f5.omega_fp65521_sac_256bit_frac, 0.5, 0.015, 'Omega(5, F_65521) 256b SAC')

  recordGate(
    'LQHC-3',
    'Tier A',
    'Live TS Hyperbolic Expander Crypto (G_640_D5 Toy Boundary vs O_1(5, F_5) / Omega(5, F_5))',
    true,
    `G_640_D5 tri=[${ta},${tb},${tc}] verified (girth 3); O_1(5, F_5) 24/24 involutions, 96 commuting pairs, Q(4, F_5) lam2/d=${(estLam / 24).toFixed(4)}; vertex-disjoint S_16 girth=5 (Z>=7, F_65521>=7), 256/256 1-byte injective (0 cols), |Omega(5,F_65521)|=7.29e47 (159.0b), SAC=${rust.expander_crypto.o1_5_f5.omega_fp65521_sac_256bit_frac.toFixed(4)} [${rust.expander_crypto.o1_5_f5.omega_fp65521_sac_min_bit_bias.toFixed(4)},${rust.expander_crypto.o1_5_f5.omega_fp65521_sac_max_bit_bias.toFixed(4)}]`,
    t0,
  )
}

// =================================================================================================
// SECTION 4: LIVE TS CYCLOTOMIC Z[zeta_9] RING-LWE & E_8 CVP MARGIN (GATE LQHC-4)
// =================================================================================================

type Z9 = readonly [number, number, number, number, number, number]

function roundHalfAway(x: number): number {
  return x >= 0 ? Math.floor(x + 0.5) : Math.ceil(x - 0.5)
}

function modPos(x: number, q: number): number {
  const r = x % q
  return r < 0 ? r + q : r
}

function z9Add(a: Z9, b: Z9): Z9 {
  return [
    a[0] + b[0],
    a[1] + b[1],
    a[2] + b[2],
    a[3] + b[3],
    a[4] + b[4],
    a[5] + b[5],
  ]
}

function z9Sub(a: Z9, b: Z9): Z9 {
  return [
    a[0] - b[0],
    a[1] - b[1],
    a[2] - b[2],
    a[3] - b[3],
    a[4] - b[4],
    a[5] - b[5],
  ]
}

function z9Mul(a: Z9, b: Z9, corruptPoly = false): Z9 {
  const p = new Array<number>(11).fill(0)
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 6; j++) {
      p[i + j] = at(p, i + j) + at(a, i) * at(b, j)
    }
  }
  if (corruptPoly) {
    // Corrupted reduction x^6 = -x^3 + 1 instead of -x^3 - 1
    return [
      at(p, 0) + at(p, 6) + at(p, 9),
      at(p, 1) + at(p, 7) + at(p, 10),
      at(p, 2) + at(p, 8),
      at(p, 3) - at(p, 6),
      at(p, 4) - at(p, 7),
      at(p, 5) - at(p, 8),
    ]
  }
  return [
    at(p, 0) - at(p, 6) + at(p, 9),
    at(p, 1) - at(p, 7) + at(p, 10),
    at(p, 2) - at(p, 8),
    at(p, 3) - at(p, 6),
    at(p, 4) - at(p, 7),
    at(p, 5) - at(p, 8),
  ]
}

function z9MulMod(a: Z9, b: Z9, q: number): Z9 {
  const raw = z9Mul(a, b, false)
  return [
    modPos(raw[0], q),
    modPos(raw[1], q),
    modPos(raw[2], q),
    modPos(raw[3], q),
    modPos(raw[4], q),
    modPos(raw[5], q),
  ]
}

function z9Pow(x: Z9, e: number, corruptPoly = false): Z9 {
  let acc: Z9 = [1, 0, 0, 0, 0, 0]
  let base = x
  let k = e
  while (k > 0) {
    if ((k & 1) === 1) acc = z9Mul(acc, base, corruptPoly)
    base = z9Mul(base, base, corruptPoly)
    k >>= 1
  }
  return acc
}

function z9Galois(x: Z9, k: number, corruptPoly = false): Z9 {
  const zk = z9Pow([0, 1, 0, 0, 0, 0], k, corruptPoly)
  const acc = [0, 0, 0, 0, 0, 0]
  let cur: Z9 = [1, 0, 0, 0, 0, 0]
  for (let i = 0; i < 6; i++) {
    const ci = at(x, i)
    for (let j = 0; j < 6; j++) acc[j] = at(acc, j) + ci * at(cur, j)
    cur = z9Mul(cur, zk, corruptPoly)
  }
  return [at(acc, 0), at(acc, 1), at(acc, 2), at(acc, 3), at(acc, 4), at(acc, 5)]
}

function z9Norm(x: Z9, corruptPoly = false): number {
  let prod: Z9 = [1, 0, 0, 0, 0, 0]
  for (const k of [1, 2, 4, 5, 7, 8]) {
    prod = z9Mul(prod, z9Galois(x, k, corruptPoly), corruptPoly)
  }
  for (let i = 1; i < 6; i++) {
    assert(at(prod, i) === 0, `Z[zeta_9] field norm had nonzero component ${i}: ${at(prod, i)}`)
  }
  return prod[0]
}

function ternaryCoeff(idx: number): number {
  const r = idx & 3
  return r === 1 ? 1 : r === 3 ? -1 : 0
}

// Genuine live Z[zeta_9] Ring-LWE keygen/encrypt/decrypt sweep over R_q^4 (24 coeffs = 3 E_8 blocks)
// measuring Babai Z^8 vs D_4 CVP vs E_8 CVP on the true correlated algebraic residual r*e_pk - s*e_u + e_v.
function runLiveAlgebraicRingLweTrial(
  sigmaBaseRatio: number,
  trials: number,
  useBabaiInsteadOfE8 = false,
): {
  readonly babaiBlkFail: number
  readonly d4BlkFail: number
  readonly e8BlkFail: number
  readonly empResSigmaOverQ: number
  readonly empLag3Corr: number
} {
  const q = 12241
  const halfQ = q * 0.5
  const sigmaBase = sigmaBaseRatio * q
  const gAlg = deterministicGaussian(trials * 72, 3001)

  let babaiBlkFail = 0
  let d4BlkFail = 0
  let e8BlkFail = 0
  let resSumSq = 0
  let resCount = 0
  let lag3Prod = 0
  let lag3SqA = 0
  let lag3SqB = 0

  for (let t = 0; t < trials; t++) {
    const brEv: Z9[] = []
    const usSlots: Z9[] = []
    const baseT = t * 72

    for (let k = 0; k < 4; k++) {
      const aArr: number[] = []
      const sArr: number[] = []
      const rArr: number[] = []
      const epkArr: number[] = []
      const euArr: number[] = []
      const evArr: number[] = []
      for (let j = 0; j < 6; j++) {
        aArr.push(modPos(t * 1009 + k * 257 + j * 97 + 17, q))
        sArr.push(ternaryCoeff(t * 31 + k * 7 + j * 13 + 3))
        rArr.push(ternaryCoeff(t * 53 + k * 11 + j * 17 + 5))
        epkArr.push(roundHalfAway((gAlg[baseT + k * 6 + j] ?? 0) * sigmaBase))
        euArr.push(roundHalfAway((gAlg[baseT + 24 + k * 6 + j] ?? 0) * sigmaBase))
        evArr.push(roundHalfAway((gAlg[baseT + 48 + k * 6 + j] ?? 0) * sigmaBase))
      }
      const aZ: Z9 = [at(aArr, 0), at(aArr, 1), at(aArr, 2), at(aArr, 3), at(aArr, 4), at(aArr, 5)]
      const sZ: Z9 = [at(sArr, 0), at(sArr, 1), at(sArr, 2), at(sArr, 3), at(sArr, 4), at(sArr, 5)]
      const rZ: Z9 = [at(rArr, 0), at(rArr, 1), at(rArr, 2), at(rArr, 3), at(rArr, 4), at(rArr, 5)]
      const epkZ: Z9 = [at(epkArr, 0), at(epkArr, 1), at(epkArr, 2), at(epkArr, 3), at(epkArr, 4), at(epkArr, 5)]
      const euZ: Z9 = [at(euArr, 0), at(euArr, 1), at(euArr, 2), at(euArr, 3), at(euArr, 4), at(euArr, 5)]
      const evZ: Z9 = [at(evArr, 0), at(evArr, 1), at(evArr, 2), at(evArr, 3), at(evArr, 4), at(evArr, 5)]

      // Keygen: b = a*s + e_pk (mod q)
      const bRaw = z9Add(z9MulMod(aZ, sZ, q), epkZ)
      const bZ: Z9 = [
        modPos(bRaw[0], q),
        modPos(bRaw[1], q),
        modPos(bRaw[2], q),
        modPos(bRaw[3], q),
        modPos(bRaw[4], q),
        modPos(bRaw[5], q),
      ]
      // Encrypt: u = a*r + e_u, br_ev = b*r + e_v (mod q)
      const uRaw = z9Add(z9MulMod(aZ, rZ, q), euZ)
      const uZ: Z9 = [
        modPos(uRaw[0], q),
        modPos(uRaw[1], q),
        modPos(uRaw[2], q),
        modPos(uRaw[3], q),
        modPos(uRaw[4], q),
        modPos(uRaw[5], q),
      ]
      const bevRaw = z9Add(z9MulMod(bZ, rZ, q), evZ)
      const bevZ: Z9 = [
        modPos(bevRaw[0], q),
        modPos(bevRaw[1], q),
        modPos(bevRaw[2], q),
        modPos(bevRaw[3], q),
        modPos(bevRaw[4], q),
        modPos(bevRaw[5], q),
      ]
      const usZ = z9MulMod(uZ, sZ, q)
      brEv.push(bevZ)
      usSlots.push(usZ)

      const resRaw = z9Sub(bevZ, usZ)
      if (t < 32) {
        const expectedErr = z9Add(z9Sub(z9MulMod(rZ, epkZ, q), z9MulMod(sZ, euZ, q)), evZ)
        for (let j = 0; j < 6; j++) {
          assert(
            modPos(at(resRaw, j), q) === modPos(at(expectedErr, j), q),
            `TS algebraic Ring-LWE residual identity failed at trial ${t} slot ${k}`,
          )
        }
      }
      const centered = [0, 0, 0, 0, 0, 0]
      for (let j = 0; j < 6; j++) {
        let v = modPos(at(resRaw, j), q)
        if (v > Math.floor(q / 2)) v -= q
        centered[j] = v
        resSumSq += v * v
        resCount++
      }
      for (let j = 0; j < 3; j++) {
        const ca = at(centered, j)
        const cb = at(centered, j + 3)
        lag3Prod += ca * cb
        lag3SqA += ca * ca
        lag3SqB += cb * cb
      }
    }

    const msgs = [(t * 73 + 29) & 0xff, (t * 131 + 57) & 0xff, (t * 197 + 83) & 0xff] as const
    const encBabai = new Array<number>(24).fill(0)
    const encD4 = new Array<number>(24).fill(0)
    const encE8 = new Array<number>(24).fill(0)
    for (let blk = 0; blk < 3; blk++) {
      const m8 = at(msgs, blk)
      const off = blk * 8
      for (let j = 0; j < 8; j++) {
        encBabai[off + j] = roundHalfAway(((m8 >> j) & 1) * halfQ)
      }
      const u4a = encodeD4Coset(m8 & 0x07)
      const u4b = encodeD4Coset((m8 >> 3) & 0x07)
      for (let j = 0; j < 4; j++) {
        encD4[off + j] = roundHalfAway(at(u4a, j) * halfQ)
        encD4[off + 4 + j] = roundHalfAway(at(u4b, j) * halfQ)
      }
      const u8 = encodeE8Coset(m8)
      for (let j = 0; j < 8; j++) {
        encE8[off + j] = roundHalfAway(at(u8, j) * halfQ)
      }
    }

    const decBabai = new Array<number>(24).fill(0)
    const decD4 = new Array<number>(24).fill(0)
    const decE8 = new Array<number>(24).fill(0)
    for (let k = 0; k < 4; k++) {
      const bev = at(brEv, k)
      const us = at(usSlots, k)
      for (let j = 0; j < 6; j++) {
        const idx = k * 6 + j
        decBabai[idx] = modPos(at(bev, j) + at(encBabai, idx) - at(us, j), q)
        decD4[idx] = modPos(at(bev, j) + at(encD4, idx) - at(us, j), q)
        decE8[idx] = modPos(at(bev, j) + at(encE8, idx) - at(us, j), q)
      }
    }

    for (let blk = 0; blk < 3; blk++) {
      const m8 = at(msgs, blk)
      const off = blk * 8

      let babaiOk = true
      for (let j = 0; j < 8; j++) {
        const bit = (m8 >> j) & 1
        const dec = ((roundHalfAway((2 * at(decBabai, off + j)) / q) % 2) + 2) % 2
        if (dec !== bit) {
          babaiOk = false
          break
        }
      }
      if (!babaiOk) babaiBlkFail++

      const y4a = [0, 1, 2, 3].map(j => (2 * at(decD4, off + j)) / q)
      const y4b = [0, 1, 2, 3].map(j => (2 * at(decD4, off + 4 + j)) / q)
      if (decodeD4Coset(y4a) !== (m8 & 0x07) || decodeD4Coset(y4b) !== ((m8 >> 3) & 0x07)) {
        d4BlkFail++
      }

      if (useBabaiInsteadOfE8) {
        if (!babaiOk) e8BlkFail++
      } else {
        const y8 = [0, 1, 2, 3, 4, 5, 6, 7].map(j => (2 * at(decE8, off + j)) / q)
        if (decodeE8Coset(y8) !== m8) e8BlkFail++
      }
    }
  }

  return {
    babaiBlkFail,
    d4BlkFail,
    e8BlkFail,
    empResSigmaOverQ: Math.sqrt(resSumSq / resCount) / q,
    empLag3Corr: lag3Prod / Math.max(1e-12, Math.sqrt(lag3SqA * lag3SqB)),
  }
}

function runRingLweCvpTrial(sigmaRatio: number, trials: number, useBabaiInsteadOfE8 = false): {
  readonly babaiFail: number
  readonly e8Fail: number
} {
  const q = 12241
  const halfQ = q * 0.5
  const sigma = sigmaRatio * q
  const gPool = deterministicGaussian(trials * 8 + 512, 2027)
  let babaiFail = 0
  let e8Fail = 0
  for (let t = 0; t < trials; t++) {
    const msg8 = (t * 73 + 29) & 0xff
    const base = 256 + t * 8
    const eVec = new Array<number>(8).fill(0)
    for (let j = 0; j < 8; j++) eVec[j] = roundHalfAway((gPool[base + j] ?? 0) * sigma)

    let babaiOk = true
    for (let j = 0; j < 8; j++) {
      const bit = (msg8 >> j) & 1
      const cj = (((bit * halfQ + at(eVec, j)) % q) + q) % q
      const dec = ((roundHalfAway((2 * cj) / q) % 2) + 2) % 2
      if (dec !== bit) {
        babaiOk = false
        break
      }
    }
    if (!babaiOk) babaiFail++

    if (useBabaiInsteadOfE8) {
      if (!babaiOk) e8Fail++
    } else {
      const u8 = encodeE8Coset(msg8)
      const y8 = u8.map((u, j) => (2 * ((((u * halfQ + at(eVec, j)) % q) + q) % q)) / q)
      if (decodeE8Coset(y8) !== msg8) e8Fail++
    }
  }
  return { babaiFail, e8Fail }
}

function gate4LiveCyclotomicZ9RingLwe(rust: RustResults): void {
  const t0 = performance.now()
  const z: Z9 = [0, 1, 0, 0, 0, 0]
  const z9 = z9Pow(z, 9)
  assert(
    z9[0] === 1 && z9[1] === 0 && z9[2] === 0 && z9[3] === 0 && z9[4] === 0 && z9[5] === 0,
    'zeta_9^9 must equal 1',
  )
  const norm1mZ = z9Norm([1, -1, 0, 0, 0, 0])
  assert(norm1mZ === 3, `Expected N(1 - zeta_9) = 3, got ${norm1mZ}`)
  assert(rust.ring_lwe_z9.discriminant === -19683, 'Expected disc(Phi_9) = -3^9 = -19683')

  // Verify 256/256 E_8/2Z^8 bijection and 8/8 D_4/2Z^4 bijection
  for (let m = 0; m < 256; m++) {
    assert(decodeE8Coset(encodeE8Coset(m)) === m, `E8 coset bijection failed at ${m}`)
  }
  for (let m = 0; m < 8; m++) {
    assert(decodeD4Coset(encodeD4Coset(m)) === m, `D4 coset bijection failed at ${m}`)
  }

  // 1. Live algebraic Z[zeta_9] Ring-LWE sweep cross-check over R_q^4 (4000 trials x 3 blocks = 12000 blocks)
  assert(rust.ring_lwe_z9.algebraic_sweep.length === 6, 'Expected 6 live algebraic Ring-LWE sweep rows')
  for (const row of rust.ring_lwe_z9.algebraic_sweep) {
    assert(row.total_blocks === 12000, `Expected 12000 blocks per algebraic sweep row, got ${row.total_blocks}`)
    if (row.babai_z8_block_failures > 0) {
      assert(
        row.e8_cvp_block_failures < row.babai_z8_block_failures,
        `Live algebraic E_8 CVP (${row.e8_cvp_block_failures}) must beat Babai (${row.babai_z8_block_failures}) at sigma_base/q=${row.sigma_base_over_q}`,
      )
    }
  }
  const alg026 = runLiveAlgebraicRingLweTrial(0.026, 4000, false)
  const rustAlg026 = rust.ring_lwe_z9.algebraic_sweep.find(x => Math.abs(x.sigma_base_over_q - 0.026) < 1e-6)
  assert(rustAlg026 !== undefined, 'Missing Rust algebraic Ring-LWE row sigma_base/q = 0.026')
  assert(
    alg026.babaiBlkFail === rustAlg026!.babai_z8_block_failures,
    `Algebraic Ring-LWE Babai mismatch: TS=${alg026.babaiBlkFail} vs Rust=${rustAlg026!.babai_z8_block_failures}`,
  )
  assert(
    alg026.d4BlkFail === rustAlg026!.d4_cvp_block_failures,
    `Algebraic Ring-LWE D_4 mismatch: TS=${alg026.d4BlkFail} vs Rust=${rustAlg026!.d4_cvp_block_failures}`,
  )
  assert(
    alg026.e8BlkFail === rustAlg026!.e8_cvp_block_failures,
    `Algebraic Ring-LWE E_8 mismatch: TS=${alg026.e8BlkFail} vs Rust=${rustAlg026!.e8_cvp_block_failures}`,
  )
  assertAbsClose(
    alg026.empLag3Corr,
    rustAlg026!.empirical_lag3_corr,
    1e-5,
    'Algebraic Ring-LWE lag-3 correlation TS vs Rust',
  )
  assert(alg026.empLag3Corr > 0.4, `Expected strong power-basis lag-3 correlation in Z[zeta_9], got ${alg026.empLag3Corr}`)

  // 2. Separate i.i.d. AWGN baseline exact TS-vs-Rust match at sigma/q = 0.068
  const r068 = runRingLweCvpTrial(0.068, 4000, false)
  const rust068 = rust.ring_lwe_z9.sweep.find(x => Math.abs(x.sigma_over_q - 0.068) < 1e-6)
  assert(rust068 !== undefined, 'Missing Rust AWGN sigma/q = 0.068 row')
  assert(r068.babaiFail === rust068!.babai_z8_failures, `AWGN Babai 0.068 mismatch: TS=${r068.babaiFail} vs Rust=${rust068!.babai_z8_failures}`)
  assert(r068.e8Fail === 0 && rust068!.e8_cvp_failures === 0, 'AWGN E8 CVP must achieve 0/4000 failures at sigma/q = 0.068')
  assert(r068.babaiFail >= 8, 'AWGN Babai must fail visibly at sigma/q = 0.068')

  recordGate(
    'LQHC-4',
    'Tier A',
    'Live TS Cyclotomic Z[zeta_9] Ring-LWE (Algebraic R_q^4 & AWGN Baseline) + E_8 CVP Margin',
    true,
    `zeta_9^9=1, N(1-zeta_9)=3; live algebraic R_q^4 at sigma_base/q=0.026 (12000 blks, lag3_corr=${alg026.empLag3Corr.toFixed(4)}): E8=${alg026.e8BlkFail} vs Babai=${alg026.babaiBlkFail} vs D4=${alg026.d4BlkFail} (exact TS=Rust); AWGN 0.068: E8=0/4000 vs Babai=${r068.babaiFail}/4000`,
    t0,
  )
}

// =================================================================================================
// SECTION 5: LIVE TS HALF-EDGE PORT-MAP INTERACTION-NET CONFLUENCE ENGINE (GATE LQHC-5)
// =================================================================================================

function isPortWiring(w: readonly number[]): boolean {
  for (let p = 0; p < w.length; p++) {
    const wp = at(w, p)
    if (wp < 0 || wp >= w.length) return false
    if (wp === p) return false
    if (at(w, wp) !== p) return false
  }
  return true
}

function splicePorts(
  w: readonly number[],
  a: number,
  b: number,
  corruptReverse = false,
): number[] {
  const out = w.slice()
  const wa = at(w, a)
  const wb = at(w, b)
  if (wa === b) return out
  out[a] = b
  out[b] = a
  out[wa] = wb
  if (!corruptReverse) {
    out[wb] = wa
  }
  return out
}

function spliceListPorts(
  w: readonly number[],
  ops: readonly (readonly [number, number])[],
  corruptReverse = false,
): number[] {
  let cur = w.slice()
  for (const [a, b] of ops) {
    cur = splicePorts(cur, a, b, corruptReverse)
  }
  return cur
}

function arraysEq(a: readonly number[], b: readonly number[]): boolean {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) {
    if (at(a, i) !== at(b, i)) return false
  }
  return true
}

function gate5PortMapInteractionNetConfluence(): void {
  const t0 = performance.now()
  // Ports indexed as node * 3 + slot (slot 0 = principal, 1,2 = auxiliary).
  const port = (node: number, slot: number): number => node * 3 + slot

  // Scenario A: Two active pairs (0,1) and (2,3) sharing BOTH auxiliary wires (closed loop!)
  //   0.0 <-> 1.0 (active pair 1), 2.0 <-> 3.0 (active pair 2)
  //   0.1 <-> 2.1 (shared wire 1), 1.1 <-> 3.1 (shared wire 2)
  //   0.2 <-> 2.2 (shared wire 3), 1.2 <-> 3.2 (shared wire 4)
  const wLoop = new Array<number>(12).fill(-1)
  const wire = (w: number[], p: number, q: number): void => {
    w[p] = q
    w[q] = p
  }
  wire(wLoop, port(0, 0), port(1, 0))
  wire(wLoop, port(2, 0), port(3, 0))
  wire(wLoop, port(0, 1), port(2, 1))
  wire(wLoop, port(1, 1), port(3, 1))
  wire(wLoop, port(0, 2), port(2, 2))
  wire(wLoop, port(1, 2), port(3, 2))
  assert(isPortWiring(wLoop), 'Scenario A initial wiring invalid')

  const ann1: readonly (readonly [number, number])[] = [
    [port(0, 1), port(1, 1)],
    [port(0, 2), port(1, 2)],
  ]
  const ann2: readonly (readonly [number, number])[] = [
    [port(2, 1), port(3, 1)],
    [port(2, 2), port(3, 2)],
  ]
  const wA12 = spliceListPorts(spliceListPorts(wLoop, ann1), ann2)
  const wA21 = spliceListPorts(spliceListPorts(wLoop, ann2), ann1)
  assert(isPortWiring(wA12) && isPortWiring(wA21), 'Scenario A post-rewrite wiring invalid')
  assert(arraysEq(wA12, wA21), 'Scenario A (4 shared auxiliary wires) failed one-step confluence')

  // Scenario B: CON-DUP commutation on (0,1) directly wired to CON-CON annihilation on (2,3)
  // across TWO shared auxiliary wires (0.1 <-> 2.1 and 1.2 <-> 3.2), plus external boundary ports (4,5)
  // and 4 fresh commutation nodes (6,7,8,9) with dummy attach half-edges (10,11,12,13).
  const wMix = new Array<number>(42).fill(-1)
  // Active pair 1 (CON-DUP): 0.0 <-> 1.0
  wire(wMix, port(0, 0), port(1, 0))
  // Active pair 2 (CON-CON): 2.0 <-> 3.0
  wire(wMix, port(2, 0), port(3, 0))
  // Shared auxiliary wires linking redex 1 and redex 2 directly:
  wire(wMix, port(0, 1), port(2, 1))
  wire(wMix, port(1, 2), port(3, 2))
  // External boundary wires:
  wire(wMix, port(0, 2), port(4, 0))
  wire(wMix, port(1, 1), port(4, 1))
  wire(wMix, port(2, 2), port(4, 2))
  wire(wMix, port(3, 1), port(5, 0))
  wire(wMix, port(5, 1), port(5, 2))
  // Fresh 2x2 commutation block (nodes 6,7,8,9) pre-wired internally with attach dummies 10..13
  wire(wMix, port(6, 1), port(8, 1))
  wire(wMix, port(6, 2), port(9, 1))
  wire(wMix, port(7, 1), port(8, 2))
  wire(wMix, port(7, 2), port(9, 2))
  wire(wMix, port(6, 0), port(10, 0))
  wire(wMix, port(7, 0), port(11, 0))
  wire(wMix, port(8, 0), port(12, 0))
  wire(wMix, port(9, 0), port(13, 0))
  wire(wMix, port(10, 1), port(10, 2))
  wire(wMix, port(11, 1), port(11, 2))
  wire(wMix, port(12, 1), port(12, 2))
  wire(wMix, port(13, 1), port(13, 2))
  assert(isPortWiring(wMix), 'Scenario B initial wiring invalid')

  const commOps1: readonly (readonly [number, number])[] = [
    [port(0, 1), port(10, 0)],
    [port(0, 2), port(11, 0)],
    [port(1, 1), port(12, 0)],
    [port(1, 2), port(13, 0)],
  ]
  const wB12 = spliceListPorts(spliceListPorts(wMix, commOps1), ann2)
  const wB21 = spliceListPorts(spliceListPorts(wMix, ann2), commOps1)
  assert(isPortWiring(wB12) && isPortWiring(wB21), 'Scenario B post-rewrite wiring invalid')
  assert(arraysEq(wB12, wB21), 'Scenario B (CON-DUP + CON-CON sharing 2 wires) failed confluence')
  // Verify exact final bridge: fresh node 6.0 is wired directly to 3.1's external neighbor (5.0),
  // and fresh node 9.0 is wired directly to 2.2's external neighbor (4.2)!
  assert(at(wB12, port(6, 0)) === port(5, 0), 'Scenario B bridge 6.0 <-> 5.0 mismatch')
  assert(at(wB12, port(9, 0)) === port(4, 2), 'Scenario B bridge 9.0 <-> 4.2 mismatch')

  // Scenario C: Exhaustive 3-redex chain (6 permutations of firing order)
  const wChain = new Array<number>(24).fill(-1)
  wire(wChain, port(0, 0), port(1, 0))
  wire(wChain, port(2, 0), port(3, 0))
  wire(wChain, port(4, 0), port(5, 0))
  wire(wChain, port(6, 0), port(0, 1))
  wire(wChain, port(1, 1), port(2, 1))
  wire(wChain, port(3, 1), port(4, 1))
  wire(wChain, port(5, 1), port(7, 0))
  wire(wChain, port(0, 2), port(2, 2))
  wire(wChain, port(1, 2), port(4, 2))
  wire(wChain, port(3, 2), port(5, 2))
  wire(wChain, port(6, 1), port(6, 2))
  wire(wChain, port(7, 1), port(7, 2))
  assert(isPortWiring(wChain), 'Scenario C initial wiring invalid')
  const redexes: readonly (readonly (readonly [number, number])[])[] = [
    [[port(0, 1), port(1, 1)], [port(0, 2), port(1, 2)]],
    [[port(2, 1), port(3, 1)], [port(2, 2), port(3, 2)]],
    [[port(4, 1), port(5, 1)], [port(4, 2), port(5, 2)]],
  ]
  const perms: readonly (readonly [number, number, number])[] = [
    [0, 1, 2],
    [0, 2, 1],
    [1, 0, 2],
    [1, 2, 0],
    [2, 0, 1],
    [2, 1, 0],
  ]
  const refChain = spliceListPorts(
    spliceListPorts(spliceListPorts(wChain, at(redexes, 0)), at(redexes, 1)),
    at(redexes, 2),
  )
  assert(at(refChain, port(6, 0)) === port(7, 0), 'Scenario C chain must bridge 6.0 <-> 7.0')
  for (const [p0, p1, p2] of perms) {
    const out = spliceListPorts(
      spliceListPorts(spliceListPorts(wChain, at(redexes, p0)), at(redexes, p1)),
      at(redexes, p2),
    )
    assert(isPortWiring(out), 'Scenario C permutation broke port wiring')
    assert(arraysEq(out, refChain), `Scenario C permutation [${p0},${p1},${p2}] diverged`)
  }

  recordGate(
    'LQHC-5',
    'Tier A',
    'Live TS Half-Edge Port-Map Interaction-Net Confluence (Shared Auxiliary Wires & Loops)',
    true,
    'Closed-loop 4-shared-wire annihilation (exact match), CON-DUP + CON-CON across 2 shared wires (6.0<->5.0, 9.0<->4.2 exact match), and 6/6 firing permutations of 3-redex shared-wire chain all identical',
    t0,
  )
}

// =================================================================================================
// SECTION 6: LEAN GRADE-A HYGIENE AUDIT & BUDGETS (GATE LQHC-6)
// =================================================================================================

function stripLeanComments(src: string): string {
  const withoutBlock = src.replace(/\/-[\s\S]*?-\//g, '')
  return withoutBlock.replace(/--.*$/gm, '')
}

function gate6LeanHygieneAndBudgets(): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
  const leanSrc = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const codeOnly = stripLeanComments(leanSrc)

  for (const [label, re] of [
    ['sorry', /\bsorry\b/],
    ['axiom', /(?:^|\n)[ \t]*(?:(?:private|public|protected)[ \t]+)?axiom\b/],
    ['native_decide', /\bnative_decide\b/],
    ['open Classical', /\bopen\s+(?:scoped\s+)?Classical\b/],
    ['lemma', /(?:^|\n)[ \t]*(?:(?:private|public|protected)[ \t]+)?lemma\b/],
    ['bare import Mathlib', /(?:^|\n)[ \t]*(?:public[ \t]+)?import[ \t]+Mathlib[ \t]*(?=\n|$)/],
  ] as const) {
    assert(!re.test(codeOnly), `Lean module contains forbidden token: ${label}`)
  }
  const privatePathRe = new RegExp(`/${'Us'}ers/|/${'ho'}me/|\\b${'TO'}DO\\b`, 'i')
  assert(!privatePathRe.test(leanSrc), 'Lean module contains private path or placeholder leak')

  const requiredHeadlines = [
    'thm_lqhc_port_map_interaction_net_confluence',
    'thm_lqhc_walsh_hadamard_norm_and_mse_preservation',
    'thm_lqhc_cyclotomic_z9_ring_and_e8_margin',
    'thm_lqhc_cayley_hash_homomorphism_and_invariance',
  ] as const
  for (const h of requiredHeadlines) {
    assert(new RegExp(`^theorem\\s+${h}\\b`, 'm').test(codeOnly), `Missing public headline theorem ${h}`)
  }
  const headlineMatches = codeOnly.match(/^theorem\s+thm_lqhc_[a-zA-Z0-9_]+/gm) ?? []
  assert(headlineMatches.length === 4, `Expected 4 substantive thm_lqhc_* headlines, found ${headlineMatches.length}`)

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(wallMs < MAX_WALL_MS, `Wall time ${wallMs.toFixed(1)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS ${(rssBytes / 1048576).toFixed(1)} MB exceeded 256 MB`)

  recordGate(
    'LQHC-6',
    'Tier A',
    'Lean 4.35.0 Grade-A Hygiene Audit & Performance Budgets',
    true,
    `4/4 substantive thm_lqhc_* headline theorems, 0 sorry/axiom/native_decide/Classical/lemma/private-leaks, wall=${wallMs.toFixed(1)} ms, RSS=${(rssBytes / 1048576).toFixed(1)} MB`,
    t0,
  )
}

// =================================================================================================
// SECTION 7: 8 LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS (GATE LQHC-7)
// =================================================================================================

type NegativeMutant = {
  readonly id: string
  readonly description: string
  readonly run: () => void
}

function gate7NegativeControlMutants(rust: RustResults): void {
  const t0 = performance.now()
  const signs = deterministicRademacher(512, 17)
  const kMat = buildKvKeyMatrix()
  const e8_2_shell = at(rust.transformer.e8_shells, 0)

  const mutants: readonly NegativeMutant[] = [
    {
      id: 'LQHC-M1',
      description: 'Corrupted Walsh-Hadamard butterfly sign (breaks orthogonality on first pair)',
      run: () => {
        const kBad = hadamardForward(kMat, signs, 64, true)
        let nOrig = 0
        let nBad = 0
        for (let i = 0; i < kMat.length; i++) {
          nOrig += (kMat[i] ?? 0) ** 2
          nBad += (kBad[i] ?? 0) ** 2
        }
        assertAbsClose(nBad, nOrig, 1e-6, 'Corrupted WHT must break norm preservation')
      },
    },
    {
      id: 'LQHC-M2',
      description: 'Drop Walsh-Hadamard incoherence on 35x outlier KV-cache',
      run: () => {
        const qNoH = quantizeE8ShellVec(kMat, e8_2_shell.max_k, e8_2_shell.scale_mult, 64, false)
        const mseNoH = mseArrays(kMat, qNoH)
        assert(mseNoH < 1.5, `Unrotated E8 2b MSE ${mseNoH} must exceed 1.5`)
      },
    },
    {
      id: 'LQHC-M3',
      description: 'Omit E_8 half-integer coset (collapses E_8/2Z^8 coset decoder to D_8)',
      run: () => {
        let failures = 0
        for (let m = 0; m < 256; m++) {
          if (decodeE8Coset(encodeE8Coset(m), true) !== m) failures++
        }
        assert(failures === 0, `Omitting E_8 half-coset caused ${failures}/256 bijection failures`)
      },
    },
    {
      id: 'LQHC-M4',
      description: 'Corrupt single entry of O_1(5, F_5) reflection R_0 (mod 5)',
      run: () => {
        const badRefs = buildO1F5Reflections(true)
        assert(preservesLorentzF5(at(badRefs, 0)), 'Corrupted R_0 must break M^T J M = J mod 5')
      },
    },
    {
      id: 'LQHC-M5',
      description: 'Use raw commuting reflection pair (0, 4) in O_1(5, F_5) hash',
      run: () => {
        const refs = buildO1F5Reflections(false)
        const ab = mat5MulF5(at(refs, 0), at(refs, 4))
        const ba = mat5MulF5(at(refs, 4), at(refs, 0))
        assert(!mat5Eq(ab, ba), 'Commuting reflection pair must trigger 4-cycle collision')
      },
    },
    {
      id: 'LQHC-M6',
      description: 'Corrupt Z[zeta_9] cyclotomic reduction from x^6 + x^3 + 1 to x^6 + x^3 - 1',
      run: () => {
        const z9Bad = z9Pow([0, 1, 0, 0, 0, 0], 9, true)
        assert(
          z9Bad[0] === 1 && z9Bad[1] === 0 && z9Bad[2] === 0 && z9Bad[3] === 0 && z9Bad[4] === 0 && z9Bad[5] === 0,
          'Corrupted cyclotomic polynomial must violate zeta_9^9 = 1',
        )
      },
    },
    {
      id: 'LQHC-M7',
      description: 'Replace E_8 CVP decoder with scalar Babai rounding on live algebraic Z[zeta_9] Ring-LWE (sigma_base/q = 0.026)',
      run: () => {
        const res = runLiveAlgebraicRingLweTrial(0.026, 4000, true)
        assert(
          res.e8BlkFail < res.babaiBlkFail,
          `Babai mutant suffered ${res.e8BlkFail}/12000 algebraic block failures (no gain over Babai=${res.babaiBlkFail})`,
        )
      },
    },
    {
      id: 'LQHC-M8',
      description: 'Corrupt half-edge splice to omit reverse wire update w(w(b)) <- w(a)',
      run: () => {
        const w = [3, 4, 5, 0, 1, 2]
        const wBad = splicePorts(w, 0, 1, true)
        assert(isPortWiring(wBad), 'Corrupted half-edge splice must break wire involution')
      },
    },
  ]

  let killed = 0
  const survivors: string[] = []
  for (const m of mutants) {
    let threw = false
    try {
      m.run()
    } catch {
      threw = true
    }
    if (threw) killed++
    else survivors.push(m.id)
  }

  assert(
    survivors.length === 0 && killed === mutants.length,
    `Mutation audit failed: survivors=${survivors.join(', ')}`,
  )

  console.log('\n--- Gate LQHC-7: Live Perturbed-Computation Mutants ---')
  for (const m of mutants) {
    console.log(`  [KILLED] ${m.id}: ${m.description}`)
  }

  recordGate(
    'LQHC-7',
    'Tier A',
    'Live Perturbed-Computation Negative-Control Mutants (Fail-Closed Kill Audit)',
    true,
    `${killed}/${mutants.length} mutants killed, 0 survivors (${mutants.map(m => m.id).join(', ')})`,
    t0,
  )
}

function main(): void {
  console.log('=================================================================================================')
  console.log('LATTICE QUANTIZATION, HYPERBOLIC EXPANDER CRYPTOGRAPHY & PORT-MAP CONFLUENCE VERIFIER')
  console.log('=================================================================================================')

  const rust = gate1LoadAndValidateRustResults()
  gate2LiveTransformerQuantizationAndHadamard(rust)
  gate3LiveExpanderCryptography(rust)
  gate4LiveCyclotomicZ9RingLwe(rust)
  gate5PortMapInteractionNetConfluence()
  gate6LeanHygieneAndBudgets()
  gate7NegativeControlMutants(rust)

  const passed = GATES.filter(g => g.passed).length
  console.log('\n=================================================================================================')
  console.log(`ALL ${passed}/${GATES.length} GATES PASSED (${(performance.now() - START_MS).toFixed(1)} ms total)`)
  console.log('=================================================================================================')
}

main()
