// =================================================================================================
// Frontier 7B/8B E8 Voronoi (2/3/4-Bit) + WHT64 LLM Engine Verifier
// =================================================================================================
//
// Strictly deterministic (zero random-number calls, zero external dependencies beyond Node built-ins),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// standalone (zero CWD dependence via import.meta.url), fast (< 10 s, < 300 MB RSS), fail-closed.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  E8_K5_LUT_ENTRIES,
  G_E8_EXACT,
  G_GAIN_RATIO_EXACT,
  G_Z8_EXACT,
  computeFrontierModelVramTs,
  roundToF16,
  runTsE8AlgebraAudit,
  runTsOfflineFrontierQuantization,
} from '../../code/compute/physics/e8-frontier-llm-benchmark'

const START_MS = performance.now()
const ALLOW_SMOKE = process.argv.includes('--allow-smoke')
const MAX_WALL_MS = 10_000
const MAX_RSS_MB = 300
const PARITY_TOL = 1e-6

const THIS_FILE = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_FILE), '../..')
const CRATE_DIR = resolve(REPO_ROOT, 'code/compute/physics/e8-frontier-llm-benchmark-rust')
const RUST_JSON_PATH = resolve(CRATE_DIR, ALLOW_SMOKE ? 'results-smoke.json' : 'results-full.json')
const RUST_LIB_PATH = resolve(CRATE_DIR, 'src/lib.rs')
const RUST_MAIN_PATH = resolve(CRATE_DIR, 'src/main.rs')
const METAL_SHADER_PATH = resolve(CRATE_DIR, 'shaders/e8_frontier_7b.metal')
const SWIFT_DRIVER_PATH = resolve(CRATE_DIR, 'metal-bench-7b.swift')
const TS_LIB_PATH = resolve(REPO_ROOT, 'code/compute/physics/e8-frontier-llm-benchmark.ts')
const LEAN_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/E8FrontierVoronoiRateDistortion.lean')

let passes = 0
let fails = 0

function assert(cond: boolean, label: string, detail?: string): void {
  if (cond) {
    passes++
  } else {
    fails++
    console.error(`  [FAIL] ${label}${detail ? ` :: ${detail}` : ''}`)
  }
}

function assertClose(a: number, b: number, tol: number, label: string): void {
  const diff = Math.abs(a - b)
  assert(
    Number.isFinite(a) && Number.isFinite(b) && diff <= tol,
    label,
    `a=${a}, b=${b}, diff=${diff.toExponential(3)} > tol=${tol.toExponential(2)}`,
  )
}

function section(title: string): void {
  console.log(`\n=== ${title} ===`)
}

interface QuantMethodRow {
  readonly method: string
  readonly family: string
  readonly uses_wht: boolean
  readonly zero_lut: boolean
  readonly bpw_effective: number
  readonly mse: number
  readonly snr_db: number
  readonly cosine_similarity: number
  readonly rel_l2_err: number
}

interface MetalBenchRow {
  readonly shape_id: string
  readonly model_name: string
  readonly rows: number
  readonly cols: number
  readonly kernel: string
  readonly bpw_effective: number
  readonly gpu_us_per_matvec: number
  readonly gpu_effective_gb_s: number
  readonly gpu_gflop_s: number
  readonly projected_linear_only_tok_s: number
  readonly projected_model_vram_gb: number
  readonly regime: string
  readonly max_abs_err_vs_cpu: number
  readonly rel_l2_err_vs_cpu: number
  readonly ring_buffer_slots: number
  readonly working_set_mb: number
}

interface FrontierVramRow {
  readonly model_name: string
  readonly layers: number
  readonly hidden_size: number
  readonly intermediate_size: number
  readonly num_heads: number
  readonly num_kv_heads: number
  readonly vocab_size: number
  readonly linear_weights: number
  readonly total_params: number
  readonly bf16_total_gb: number
  readonly q4k_total_gb: number
  readonly nf4_total_gb: number
  readonly e8_4bit_voronoi_total_gb: number
  readonly e8_3bit_voronoi_total_gb: number
  readonly q2k_total_gb: number
  readonly e8_2bit_voronoi_linear_gb: number
  readonly e8_2bit_voronoi_total_gb: number
  readonly iq2_xxs_total_gb: number
}

interface RustResults {
  readonly schema: string
  readonly mode: string
  readonly simd_backend: string
  readonly scale_precision: string
  readonly wall_seconds: number
  readonly peak_rss_mb: number
  readonly e8_algebra_audit: {
    readonly type1_integer_roots: number
    readonly type2_half_integer_roots: number
    readonly total_roots: number
    readonly all_norm_sq_eq_2: boolean
    readonly all_inner_products_integer: boolean
    readonly d4_left_count: number
    readonly d4_right_count: number
    readonly d4_direct_sum_total: number
    readonly d4_orthogonal_pairs_verified: number
    readonly d4_embedding_defects: number
    readonly h8_orthogonality_max_err: number
    readonly h8_spike_peak_before: number
    readonly h8_spike_peak_after: number
    readonly h8_spike_sq_reduction_factor: number
    readonly conway_sloane_exact_vs_bruteforce_defects: number
    readonly e8_k5_shell_cardinality: number
    readonly voronoi_2bit_roundtrip_defects: number
    readonly voronoi_3bit_roundtrip_defects: number
    readonly voronoi_4bit_roundtrip_defects: number
    readonly g_z8_analytical: number
    readonly g_e8_analytical: number
    readonly g_ratio_analytical: number
    readonly g_gain_db_analytical: number
    readonly g_z8_empirical: number
    readonly g_e8_empirical: number
    readonly g_ratio_empirical: number
    readonly g_gain_db_empirical: number
  }
  readonly frontier_vram_models: readonly FrontierVramRow[]
  readonly offline_frontier_quantization: {
    readonly total_weights_evaluated: number
    readonly shapes: readonly string[]
    readonly parseval_rel_err: number
    readonly kurtosis_before_wht: number
    readonly kurtosis_after_wht: number
    readonly methods: readonly QuantMethodRow[]
  }
  readonly cpu_voronoi_parity_benchmarks: readonly {
    readonly shape_id: string
    readonly rows: number
    readonly cols: number
    readonly bits: number
    readonly us_per_matvec: number
    readonly max_abs_err_f32_vs_f64: number
    readonly rel_l2_err_f32_vs_f64: number
  }[]
  readonly apple_metal_gpu_benchmark: {
    readonly gpu_available: boolean
    readonly gpu_device_name?: string
    readonly gpu_has_unified_memory?: boolean
    readonly slc_flush_pool_mb?: number
    readonly median_samples?: number
    readonly wht64_gpu_vs_cpu_max_abs_err?: number
    readonly kernels: readonly MetalBenchRow[]
  }
  readonly streamed_real_model_audit: {
    readonly evaluated: boolean
    readonly model_id: string | null
    readonly architecture: string | null
    readonly config_json_sha256: string | null
    readonly index_json_sha256: string | null
    readonly num_hidden_layers: number | null
    readonly layers_sampled: readonly number[]
    readonly tensors_streamed: number
    readonly total_real_weights_audited: number
    readonly peak_rss_mb: number
    readonly avg_kurtosis_before_wht: number
    readonly avg_kurtosis_after_wht: number
    readonly methods: readonly QuantMethodRow[]
  }
  readonly honest_pareto_and_tier_c_disclosure: {
    readonly where_e8_wins: string
    readonly where_e8_is_alu_bound: string
    readonly tier_c_hardware_and_eval_boundary: string
  }
}

assert(existsSync(RUST_JSON_PATH), 'Rust results JSON exists', RUST_JSON_PATH)
assert(existsSync(METAL_SHADER_PATH), 'Metal shader e8_frontier_7b.metal exists')
assert(existsSync(SWIFT_DRIVER_PATH), 'Swift driver metal-bench-7b.swift exists')
assert(existsSync(LEAN_PATH), 'Lean proof E8FrontierVoronoiRateDistortion.lean exists')

const rust = JSON.parse(readFileSync(RUST_JSON_PATH, 'utf8')) as RustResults

// ============================================================================
// G01: LEAN 4.35.0 MODULE GUARD & VERBATIM CERTIFICATE SYNC
// ============================================================================
section('EFVD-G01: Lean 4.35.0 Module Guard & Verbatim Certificate Sync')

const leanSrc = readFileSync(LEAN_PATH, 'utf8')
const leanLines = leanSrc.split('\n')
assert(leanLines[0]?.trim() === 'module', 'Lean line 1 is `module`')
assert(leanSrc.includes('set_option autoImplicit false'), 'Lean sets autoImplicit false')
const head58 = leanLines.slice(0, 58).join('\n')
assert(
  head58.includes('Scope:') && head58.includes('Does not prove:') && head58.includes('-/'),
  'Lean header closes with Scope + Does not prove before line 58',
)
const expectedThms = [
  'thm_efvd_e8_lattice_even_norm_and_kissing_240',
  'thm_efvd_wht_orthogonal_energy_and_outlier_flattening',
  'thm_efvd_voronoi_bit_packing_and_7b_8b_vram_bounds',
  'thm_efvd_voronoi_second_moment_vs_scalar_cubic_gain',
  'thm_efvd_verified_certificates_and_tier_c_hardware_boundary',
]
const foundThms = leanSrc.match(/^theorem\s+thm_efvd_[a-z0-9_]+/gm) ?? []
assert(foundThms.length === 5, `Lean has exactly 5 public thm_efvd_* headlines (found ${foundThms.length})`)
for (const name of expectedThms) {
  assert(leanSrc.includes(`theorem ${name}`), `Lean defines headline ${name}`)
}
for (const banned of ['sorry', 'admit', 'axiom ', 'opaque ', 'native_decide', 'unsafe ', 'implemented_by', 'open Classical']) {
  assert(!leanSrc.includes(banned), `Lean has zero occurrences of banned token '${banned}'`)
}

if (!ALLOW_SMOKE) {
  const leanDefs = new Map<string, number>()
  const re = /^def\s+(cert[A-Za-z0-9_]*)\s*:\s*ℚ\s*:=\s*(\d+)\s*\/\s*(\d+)/gm
  let m: RegExpExecArray | null
  while ((m = re.exec(leanSrc)) !== null) {
    leanDefs.set(m[1]!, Number(m[2]) / Number(m[3]))
  }
  const byOff = (id: string) => rust.offline_frontier_quantization.methods.find((r) => r.method === id)!
  const byStr = (id: string) => rust.streamed_real_model_audit.methods.find((r) => r.method === id)!
  const byMet = (shape: string, kernel: string) =>
    rust.apple_metal_gpu_benchmark.kernels.find((k) => k.shape_id === shape && k.kernel === kernel)!

  const expectedCerts: Record<string, [number, number]> = {
    certOfflineSnrIq2Xxs: [byOff('iq2_xxs_proxy').snr_db, 0.002],
    certOfflineSnrQ2k: [byOff('q2_k_proxy').snr_db, 0.002],
    certOfflineSnrE8Vor2: [byOff('e8_2bit_voronoi_wht').snr_db, 0.002],
    certOfflineSnrE8Lut2: [byOff('e8_2bit_lut_wht').snr_db, 0.002],
    certOfflineSnrE8Vor3: [byOff('e8_3bit_voronoi_wht').snr_db, 0.002],
    certOfflineSnrNf4: [byOff('nf4_g64').snr_db, 0.002],
    certOfflineSnrQ4k: [byOff('q4_k_proxy').snr_db, 0.002],
    certOfflineSnrE8Vor4: [byOff('e8_4bit_voronoi_wht').snr_db, 0.002],
    certStreamedSnrIq2Xxs: [byStr('iq2_xxs_proxy').snr_db, 0.002],
    certStreamedSnrQ2k: [byStr('q2_k_proxy').snr_db, 0.002],
    certStreamedSnrE8Vor2: [byStr('e8_2bit_voronoi_wht').snr_db, 0.002],
    certStreamedSnrE8Lut2: [byStr('e8_2bit_lut_wht').snr_db, 0.002],
    certStreamedSnrE8Vor3: [byStr('e8_3bit_voronoi_wht').snr_db, 0.002],
    certStreamedSnrNf4: [byStr('nf4_g64').snr_db, 0.002],
    certStreamedSnrQ4k: [byStr('q4_k_proxy').snr_db, 0.002],
    certStreamedSnrE8Vor4: [byStr('e8_4bit_voronoi_wht').snr_db, 0.002],
    certMetalLlama8bGateBf16Us: [byMet('llama3_8b_gate_proj', 'bf16_matvec').gpu_us_per_matvec, 0.02],
    certMetalLlama8bGateQ4kmUs: [byMet('llama3_8b_gate_proj', 'int4_q4km_matvec').gpu_us_per_matvec, 0.02],
    certMetalLlama8bGateQ2kUs: [byMet('llama3_8b_gate_proj', 'int2_q2k_matvec').gpu_us_per_matvec, 0.02],
    certMetalLlama8bGateE8Vor2Us: [byMet('llama3_8b_gate_proj', 'e8_2bit_voronoi_wht_matvec').gpu_us_per_matvec, 0.02],
    certMetalQwen7bGateBf16Us: [byMet('qwen25_7b_gate_proj', 'bf16_matvec').gpu_us_per_matvec, 0.02],
    certMetalQwen7bGateE8Vor4Us: [byMet('qwen25_7b_gate_proj', 'e8_4bit_voronoi_wht_matvec').gpu_us_per_matvec, 0.02],
  }
  assert(
    leanDefs.size === Object.keys(expectedCerts).length,
    `All Lean cert* definitions accounted for (${leanDefs.size}/${Object.keys(expectedCerts).length})`,
  )
  for (const [name, [expectedVal, tol]] of Object.entries(expectedCerts)) {
    assertClose(leanDefs.get(name) ?? NaN, expectedVal, tol, `Lean def ${name} synced to results-full.json`)
  }
}

// ============================================================================
// PILLAR 1: E8 ALGEBRA, D4 + D4, H8, VORONOI BIJECTIONS, SHAPING GAIN & VRAM
// ============================================================================
section('EFVD-P1: E8 Algebra, D4+D4, H8, Voronoi Bijections, 1080/929 Gain & 7B/8B VRAM')

assert(rust.schema === 'vibe.e8_frontier_llm_benchmark.v1', `Schema v1 (${rust.schema})`)
assert(rust.scale_precision === 'ieee754_binary16_fp16', 'Real IEEE 754 binary16 FP16 scales')
assert(rust.peak_rss_mb > 0 && rust.peak_rss_mb < MAX_RSS_MB, `Rust peak RSS ${rust.peak_rss_mb.toFixed(1)} MB < ${MAX_RSS_MB} MB`)
assertClose(roundToF16(1.0), 1.0, 0, 'IEEE FP16 exact 1.0')
assert(Math.abs(roundToF16(0.123456) - 0.123456) < 1e-4 && roundToF16(0.123456) !== 0.123456, 'IEEE FP16 rounds non-dyadic floats')

const tsAlg = runTsE8AlgebraAudit()
const rAlg = rust.e8_algebra_audit

assert(
  tsAlg.type1IntegerRoots === 112 && tsAlg.type2HalfIntegerRoots === 128 && tsAlg.totalRoots === 240,
  'TS E8 roots: 112 + 128 = 240',
)
assert(
  rAlg.type1_integer_roots === 112 && rAlg.type2_half_integer_roots === 128 && rAlg.total_roots === 240,
  'Rust E8 roots: 112 + 128 = 240',
)
assert(tsAlg.allNormSqEq2 && tsAlg.allInnerProductsInteger && rAlg.all_norm_sq_eq_2 && rAlg.all_inner_products_integer, 'E8 even-norm and integer inner product parity')
assert(
  tsAlg.d4DirectSumTotal === 48 &&
    tsAlg.d4OrthogonalPairsVerified === 576 &&
    tsAlg.d4EmbeddingDefects === 0 &&
    rAlg.d4_direct_sum_total === 48 &&
    rAlg.d4_orthogonal_pairs_verified === 576 &&
    rAlg.d4_embedding_defects === 0,
  'D4 + D4 orthogonal 48-root embedding inside E8 verified (576 pairs, 0 defects)',
)
assert(
  tsAlg.h8OrthogonalityMaxErr < 1e-14 &&
    rAlg.h8_orthogonality_max_err < 1e-14 &&
    Math.abs(tsAlg.h8SpikeSqReductionFactor - 8.0) < 1e-12,
  'H8 orthogonality and exact 8x squared spike flattening verified',
)
assert(
  tsAlg.conwaySloaneDefects === 0 &&
    rAlg.conway_sloane_exact_vs_bruteforce_defects === 0 &&
    tsAlg.e8K5ShellCardinality === BigInt(E8_K5_LUT_ENTRIES) &&
    rAlg.e8_k5_shell_cardinality === E8_K5_LUT_ENTRIES,
  'Conway-Sloane exactness (0 defects) and K=5 shell count = 56,881 verified',
)
assert(
  tsAlg.voronoi2BitDefects === 0 &&
    tsAlg.voronoi3BitDefects === 0 &&
    tsAlg.voronoi4BitDefects === 0 &&
    rAlg.voronoi_2bit_roundtrip_defects === 0 &&
    rAlg.voronoi_3bit_roundtrip_defects === 0 &&
    rAlg.voronoi_4bit_roundtrip_defects === 0,
  'Voronoi E8 / 2^b E8 bijections exact for b = 2, 3, 4 (0 defects)',
)
assertClose(tsAlg.gZ8Analytical, G_Z8_EXACT, 1e-15, 'Analytical G(Z^8) = 1/12')
assertClose(tsAlg.gE8Analytical, G_E8_EXACT, 1e-15, 'Analytical G(E_8) = 929/12960')
assertClose(tsAlg.gRatioAnalytical, G_GAIN_RATIO_EXACT, 1e-15, 'Analytical ratio = 1080/929')
assert(tsAlg.gRatioAnalytical > 1.1625 && tsAlg.gGainDbAnalytical > 0.65, 'Analytical Voronoi shaping gain > 0.65 dB')
assertClose(tsAlg.gZ8Empirical, rAlg.g_z8_empirical, PARITY_TOL, 'Empirical G(Z^8) TS<->Rust parity')
assertClose(tsAlg.gE8Empirical, rAlg.g_e8_empirical, PARITY_TOL, 'Empirical G(E_8) TS<->Rust parity')
assertClose(tsAlg.gRatioEmpirical, rAlg.g_ratio_empirical, PARITY_TOL, 'Empirical shaping ratio TS<->Rust parity')
assert(rAlg.g_gain_db_empirical > 0.60, `Empirical 8D Voronoi shaping gain = ${rAlg.g_gain_db_empirical.toFixed(4)} dB (> 0.60 dB)`)

// Exact 7B/8B VRAM bounds parity
const llamaTs = computeFrontierModelVramTs('Llama-3-8B', 32n, 4096n, 14336n, 32n, 8n, 128256n, false)
const qwenTs = computeFrontierModelVramTs('Qwen-2.5-7B', 28n, 3584n, 18944n, 28n, 4n, 152064n, false)
const llamaR = rust.frontier_vram_models.find((v) => v.model_name === 'Llama-3-8B')
const qwenR = rust.frontier_vram_models.find((v) => v.model_name === 'Qwen-2.5-7B')
assert(Boolean(llamaR && qwenR), 'Llama-3-8B and Qwen-2.5-7B VRAM rows present')
if (llamaR && qwenR) {
  assert(
    BigInt(llamaR.linear_weights) === llamaTs.linearWeights &&
      BigInt(llamaR.total_params) === llamaTs.totalParams &&
      llamaR.bf16_total_gb > 14.0 &&
      llamaR.e8_2bit_voronoi_total_gb < 2.5,
    `Llama-3-8B exact params (${llamaR.total_params}) & VRAM: BF16 ${llamaR.bf16_total_gb.toFixed(2)} GB -> E8-2bit ${llamaR.e8_2bit_voronoi_total_gb.toFixed(2)} GB < 2.5 GB`,
  )
  assert(
    BigInt(qwenR.linear_weights) === qwenTs.linearWeights &&
      BigInt(qwenR.total_params) === qwenTs.totalParams &&
      qwenR.bf16_total_gb > 14.0 &&
      qwenR.e8_2bit_voronoi_total_gb < 2.5,
    `Qwen-2.5-7B exact params (${qwenR.total_params}) & VRAM: BF16 ${qwenR.bf16_total_gb.toFixed(2)} GB -> E8-2bit ${qwenR.e8_2bit_voronoi_total_gb.toFixed(2)} GB < 2.5 GB`,
  )
  assertClose(llamaR.e8_2bit_voronoi_total_gb, llamaTs.e82BitVoronoiTotalGb, 1e-9, 'Llama-3-8B E8-2bit VRAM TS<->Rust parity')
  assertClose(qwenR.e8_2bit_voronoi_total_gb, qwenTs.e82BitVoronoiTotalGb, 1e-9, 'Qwen-2.5-7B E8-2bit VRAM TS<->Rust parity')
}

// ============================================================================
// PILLAR 2: OFFLINE 7B/8B QUANTIZATION PARITY & STREAMED REAL SAFETENSORS AUDIT
// ============================================================================
section('EFVD-P2: Calibrated 7B/8B Offline Quantization Parity & Streamed Safetensors Audit')

const tsOff = runTsOfflineFrontierQuantization(ALLOW_SMOKE)
const rOff = rust.offline_frontier_quantization
assert(tsOff.totalWeightsEvaluated === rOff.total_weights_evaluated, `Offline evaluated weights match (${rOff.total_weights_evaluated})`)
assertClose(tsOff.parsevalRelErr, rOff.parseval_rel_err, 1e-12, 'Offline Parseval rel err parity')
assertClose(tsOff.kurtosisBeforeWht, rOff.kurtosis_before_wht, PARITY_TOL, 'Offline kurtosis before WHT parity')
assertClose(tsOff.kurtosisAfterWht, rOff.kurtosis_after_wht, PARITY_TOL, 'Offline kurtosis after WHT parity')
assert(rOff.kurtosis_before_wht > 12.0 && rOff.kurtosis_after_wht < rOff.kurtosis_before_wht * 0.25, 'WHT64 flattens heavy-tail kurtosis > 4x')

for (const tm of tsOff.methods) {
  const rm = rOff.methods.find((m) => m.method === tm.method)
  assert(Boolean(rm), `Rust offline method ${tm.method} present`)
  if (rm) {
    assertClose(tm.mse, rm.mse, PARITY_TOL, `Offline ${tm.method} MSE TS<->Rust parity`)
    assertClose(tm.snrDb, rm.snr_db, PARITY_TOL, `Offline ${tm.method} SNR TS<->Rust parity`)
    assertClose(tm.cosineSimilarity, rm.cosine_similarity, PARITY_TOL, `Offline ${tm.method} cosine TS<->Rust parity`)
  }
}

const offBy = (name: string) => rOff.methods.find((m) => m.method === name)!
assert(
  offBy('e8_2bit_voronoi_wht').snr_db > offBy('iq2_xxs_proxy').snr_db &&
    offBy('e8_2bit_voronoi_wht').snr_db > offBy('q2_k_proxy').snr_db &&
    offBy('e8_2bit_voronoi_wht').snr_db > offBy('q2_k_wht_proxy').snr_db,
  `Offline E8 2-bit Voronoi (${offBy('e8_2bit_voronoi_wht').snr_db.toFixed(2)} dB @ 2.25 bpw) beats IQ2_XXS, Q2_K, and Q2_K+WHT`,
)
assert(
  offBy('e8_4bit_voronoi_wht').snr_db > offBy('nf4_g64').snr_db &&
    offBy('e8_4bit_voronoi_wht').snr_db > offBy('nf4_wht_clip_g64').snr_db &&
    offBy('e8_4bit_voronoi_wht').snr_db > offBy('q4_k_proxy').snr_db &&
    offBy('e8_4bit_voronoi_wht').snr_db > offBy('q4_k_wht_clip_proxy').snr_db,
  `Offline E8 4-bit Voronoi (${offBy('e8_4bit_voronoi_wht').snr_db.toFixed(2)} dB @ 4.25 bpw) beats NF4, NF4+WHT, Q4_K, and Q4_K+WHT`,
)

if (!ALLOW_SMOKE) {
  const str = rust.streamed_real_model_audit
  assert(str.evaluated === true, 'Full mode includes real streamed sharded-safetensors audit')
  assert(str.model_id === 'HuggingFaceTB/SmolLM3-3B', `Streamed model sanitized ID = ${str.model_id}`)
  assert(
    (str.config_json_sha256?.length ?? 0) === 64 && (str.index_json_sha256?.length ?? 0) === 64,
    'Streamed model config.json and model.safetensors.index.json SHA-256 digests pinned',
  )
  assert(
    str.layers_sampled.length === 4 && str.tensors_streamed === 28 && str.total_real_weights_audited > 20_000_000,
    `Streamed 4 layers x 7 projections = ${str.tensors_streamed} tensors (${str.total_real_weights_audited} real BF16 weights)`,
  )
  assert(str.peak_rss_mb > 0 && str.peak_rss_mb < MAX_RSS_MB, `Streaming peak RSS ${str.peak_rss_mb.toFixed(1)} MB < ${MAX_RSS_MB} MB`)
  assert(str.avg_kurtosis_after_wht < str.avg_kurtosis_before_wht, 'WHT64 lowers excess kurtosis on real SmolLM3-3B weights')
  const strBy = (name: string) => str.methods.find((m) => m.method === name)!
  assert(
    strBy('e8_2bit_voronoi_wht').snr_db > strBy('iq2_xxs_proxy').snr_db &&
      strBy('e8_2bit_voronoi_wht').snr_db > strBy('q2_k_proxy').snr_db &&
      strBy('e8_2bit_voronoi_wht').snr_db > strBy('q2_k_wht_proxy').snr_db,
    `Real SmolLM3-3B E8 2-bit Voronoi (${strBy('e8_2bit_voronoi_wht').snr_db.toFixed(2)} dB) beats IQ2_XXS, Q2_K, and Q2_K+WHT`,
  )
  assert(
    strBy('e8_4bit_voronoi_wht').snr_db > strBy('nf4_g64').snr_db &&
      strBy('e8_4bit_voronoi_wht').snr_db > strBy('q4_k_proxy').snr_db,
    `Real SmolLM3-3B E8 4-bit Voronoi (${strBy('e8_4bit_voronoi_wht').snr_db.toFixed(2)} dB) beats NF4 and Q4_K`,
  )
}

// ============================================================================
// PILLAR 3: LIVE APPLE SILICON METAL GPU 7B/8B BENCHMARK & TIER-C BOUNDARY
// ============================================================================
section('EFVD-P3: Live Apple Silicon Metal GPU 7B/8B Kernels, CPU Parity & Tier-C Boundary')

assert(rust.cpu_voronoi_parity_benchmarks.length === 3, 'Rust CPU f32-vs-f64 Voronoi parity covers 2/3/4-bit')
for (const row of rust.cpu_voronoi_parity_benchmarks) {
  assert(
    row.rel_l2_err_f32_vs_f64 < 1e-5 && row.us_per_matvec > 0,
    `CPU ${row.bits}-bit Voronoi parity: rel_l2=${row.rel_l2_err_f32_vs_f64.toExponential(2)} < 1e-5`,
  )
}

const metal = rust.apple_metal_gpu_benchmark
assert(metal.gpu_available === true, `Live Apple Silicon Metal GPU benchmark attached (${metal.gpu_device_name ?? 'missing'})`)
assert(
  typeof metal.wht64_gpu_vs_cpu_max_abs_err === 'number' && metal.wht64_gpu_vs_cpu_max_abs_err < 1e-6,
  `Metal GPU WHT64 parity < 1e-6 (${metal.wht64_gpu_vs_cpu_max_abs_err?.toExponential(2)})`,
)
const expectedMetalCount = ALLOW_SMOKE ? 12 : 30
assert(
  metal.kernels.length === expectedMetalCount,
  `Metal GPU benchmark covers ${expectedMetalCount} shape x kernel entries (found ${metal.kernels.length})`,
)
if (!ALLOW_SMOKE) {
  assert(
    (metal.slc_flush_pool_mb ?? 0) >= 64 && (metal.median_samples ?? 0) >= 7,
    `Metal full run enforces SLC-flush pool (${metal.slc_flush_pool_mb} MB >= 64 MB) and median-of-${metal.median_samples} >= 7`,
  )
}
const requiredKernels = [
  'bf16_matvec',
  'int4_q4km_matvec',
  'int2_q2k_matvec',
  'e8_2bit_voronoi_wht_matvec',
  'e8_3bit_voronoi_wht_matvec',
  'e8_4bit_voronoi_wht_matvec',
]
for (const kn of requiredKernels) {
  assert(metal.kernels.some((k) => k.kernel === kn), `Metal GPU benchmark includes kernel ${kn}`)
}
for (const k of metal.kernels) {
  assert(
    k.max_abs_err_vs_cpu < 1e-4 &&
      k.rel_l2_err_vs_cpu < 1e-4 &&
      k.gpu_us_per_matvec > 0 &&
      k.gpu_effective_gb_s > 0 &&
      k.projected_model_vram_gb > 0 &&
      ['bandwidth_bound_reference', 'bandwidth_bound', 'alu_bound'].includes(k.regime),
    `Metal ${k.shape_id}/${k.kernel}: rel_l2=${k.rel_l2_err_vs_cpu.toExponential(2)} < 1e-4 (${k.gpu_us_per_matvec.toFixed(2)} us, ${k.regime})`,
  )
}

assert(
  rust.honest_pareto_and_tier_c_disclosure.where_e8_is_alu_bound.includes('ALU-bound') &&
    rust.honest_pareto_and_tier_c_disclosure.tier_c_hardware_and_eval_boundary.includes('WikiText-2') &&
    rust.honest_pareto_and_tier_c_disclosure.tier_c_hardware_and_eval_boundary.includes('Tier-C'),
  'Candid ALU-bound & Tier-C WikiText-2 7B/8B boundary disclosure present',
)

// ============================================================================
// MUTANTS M1..M8: 8/8 GENUINE LIVE PERTURBED-COMPUTATION MUTANTS KILLED
// ============================================================================
section('EFVD-MUT: 8 Genuine Live Perturbed-Computation Mutants (M1..M8)')

let mutantsKilled = 0
function recordMutant(killed: boolean, label: string, detail: string): void {
  if (killed) mutantsKilled++
  assert(killed, label, detail)
}

// M1: Disabling D8 parity flip inside quantizeD8 breaks brute-force Conway-Sloane E8 optimality
{
  const mut = runTsE8AlgebraAudit({ skipParityFlip: true })
  recordMutant(
    mut.conwaySloaneDefects > 0,
    'M1: Disabling D8 parity flip breaks Conway-Sloane E8 optimality',
    `defects=${mut.conwaySloaneDefects}`,
  )
}
// M2: Corrupting H8 normalization 1/sqrt(8) -> 0.25 breaks H8 orthogonality
{
  const mut = runTsE8AlgebraAudit({ h8ScaleOverride: 0.25 })
  recordMutant(
    mut.h8OrthogonalityMaxErr > 0.1,
    'M2: Corrupting H8 normalization breaks orthogonality & energy conservation',
    `orthErr=${mut.h8OrthogonalityMaxErr.toExponential(2)}`,
  )
}
// M3: Disabling WHT64 rotation leaves heavy-tailed kurtosis > 12 and degrades E8 2-bit Voronoi MSE
{
  const baseSmoke = ALLOW_SMOKE ? tsOff : runTsOfflineFrontierQuantization(true)
  const mut = runTsOfflineFrontierQuantization(true, { disableWht: true })
  const baseMse = baseSmoke.methods.find((m) => m.method === 'e8_2bit_voronoi_wht')!.mse
  const mutMse = mut.methods.find((m) => m.method === 'e8_2bit_voronoi_wht')!.mse
  const ratio = mutMse / baseMse
  recordMutant(
    mut.kurtosisAfterWht > 12.0 && ratio > 1.15,
    'M3: Disabling WHT64 leaves heavy-tail kurtosis > 12 and degrades E8-2bit MSE > 1.15x',
    `kurt=${mut.kurtosisAfterWht.toFixed(2)}, ratio=${ratio.toFixed(2)}x`,
  )
}
// M4: Perturbing B_{E8}(0,0) from 2 to 3 breaks 2-bit, 3-bit, and 4-bit Voronoi bijections
{
  const mut = runTsE8AlgebraAudit({ voronoiBasisDelta: 1 })
  recordMutant(
    mut.voronoi2BitDefects > 0 && mut.voronoi3BitDefects > 0 && mut.voronoi4BitDefects > 0,
    'M4: Perturbing E8 basis matrix breaks 2/3/4-bit Voronoi roundtrip bijections',
    `def2=${mut.voronoi2BitDefects}, def3=${mut.voronoi3BitDefects}, def4=${mut.voronoi4BitDefects}`,
  )
}
// M5: Shifting Voronoi dither by +1.75 destroys origin-centeredness and inflates codebook energy > 2.5x
{
  const mut = runTsE8AlgebraAudit({ voronoiDitherOffset: 1.75 })
  const energyRatio = mut.voronoi2BitMeanNormSq / tsAlg.voronoi2BitMeanNormSq
  recordMutant(
    energyRatio > 2.5,
    'M5: Shifting Voronoi dither by +1.75 destroys origin-centeredness (mean norm^2 > 2.5x)',
    `baseMeanNormSq=${tsAlg.voronoi2BitMeanNormSq.toFixed(2)}, mutMeanNormSq=${mut.voronoi2BitMeanNormSq.toFixed(2)}, ratio=${energyRatio.toFixed(2)}x`,
  )
}
// M6: Truncating 6 FP16 scale mantissa bits degrades E8 4-bit Voronoi MSE
{
  const baseSmoke = ALLOW_SMOKE ? tsOff : runTsOfflineFrontierQuantization(true)
  const mut = runTsOfflineFrontierQuantization(true, { truncateF16MantissaBits: 6 })
  const baseMse = baseSmoke.methods.find((m) => m.method === 'e8_4bit_voronoi_wht')!.mse
  const mutMse = mut.methods.find((m) => m.method === 'e8_4bit_voronoi_wht')!.mse
  const ratio = mutMse / baseMse
  recordMutant(
    ratio > 1.05,
    'M6: Truncating 6 FP16 scale mantissa bits degrades E8 4-bit Voronoi MSE > 1.05x',
    `ratio=${ratio.toFixed(4)}x`,
  )
}
// M7: Misaligning D4 right block shift from 4 to 2 breaks D4 + D4 orthogonality
{
  const mut = runTsE8AlgebraAudit({ d4RightShiftSlot: 2 })
  recordMutant(
    mut.d4EmbeddingDefects > 0 && mut.d4OrthogonalPairsVerified < 576,
    'M7: Shifting D4 right block breaks D4 + D4 orthogonality inside E8',
    `defects=${mut.d4EmbeddingDefects}, orthPairs=${mut.d4OrthogonalPairsVerified}`,
  )
}
// M8: Replacing E8 lattice rounding with Z^8 cubic rounding destroys > 0.65 dB Voronoi shaping gain
{
  const mut = runTsE8AlgebraAudit({ replaceE8WithCubicInShaping: true })
  recordMutant(
    mut.gGainDbEmpirical < 0.05 && tsAlg.gGainDbEmpirical - mut.gGainDbEmpirical > 0.55,
    'M8: Replacing E8 with Z^8 cubic rounding collapses empirical Voronoi shaping gain to ~0 dB',
    `mutGainDb=${mut.gGainDbEmpirical.toFixed(4)}, baseGainDb=${tsAlg.gGainDbEmpirical.toFixed(4)}`,
  )
}
assert(mutantsKilled === 8, `All 8/8 live perturbed-computation mutants killed (${mutantsKilled}/8)`)

// ============================================================================
// HYGIENE, PRIVACY & RESOURCE GATE
// ============================================================================
section('EFVD-HYG: Hygiene, Zero Local Paths, Zero Banned Words & RSS Budget')

const privatePatterns = [
  '/' + 'Users/',
  '/' + 'Volumes/',
  'note/' + 'project/',
  'mac-' + 'mini-1',
  'MacBook-' + 'Pro-2',
  'base/' + 'crew/',
  '.work' + 'tree/',
]
const bannedWordRe = new RegExp('\\b' + 'co' + 're' + '\\b', 'i')
const scanTargets: [string, string][] = [
  ['Rust lib.rs', RUST_LIB_PATH],
  ['Rust main.rs', RUST_MAIN_PATH],
  ['Metal shader', METAL_SHADER_PATH],
  ['Swift driver', SWIFT_DRIVER_PATH],
  ['TS mirror', TS_LIB_PATH],
  ['Verifier TS', THIS_FILE],
  ['Lean proof', LEAN_PATH],
  ['Rust results JSON', RUST_JSON_PATH],
]
for (const [label, fpath] of scanTargets) {
  const txt = readFileSync(fpath, 'utf8')
  assert(!txt.includes('\u2014'), `${label} has zero em-dashes`)
  assert(!bannedWordRe.test(txt), `${label} has zero banned terminology`)
  for (const pat of privatePatterns) {
    assert(!txt.includes(pat), `${label} has zero private/local strings (${pat})`)
  }
}

const wallMs = performance.now() - START_MS
const rssMb = process.memoryUsage().rss / (1024 * 1024)
assert(wallMs < MAX_WALL_MS, `Verifier wall time ${wallMs.toFixed(0)} ms < ${MAX_WALL_MS} ms`)
assert(rssMb < MAX_RSS_MB, `Verifier RSS ${rssMb.toFixed(1)} MB < ${MAX_RSS_MB} MB`)

console.log(
  `\nSUMMARY [${ALLOW_SMOKE ? 'SMOKE' : 'FULL'}]: ${passes} passed, ${fails} failed, mutants=${mutantsKilled}/8, wall=${wallMs.toFixed(0)} ms, rss=${rssMb.toFixed(1)} MB`,
)
if (fails > 0) {
  process.exit(1)
}
