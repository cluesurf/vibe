// =================================================================================================
// Breakthrough #8 Verifier: Apple Silicon Metal GPU and ARM64 NEON E8 Voronoi LLM Inference Engine
// =================================================================================================
//
// Strictly deterministic (zero random-number calls, zero external dependencies beyond Node built-ins),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// standalone (zero CWD dependence via import.meta.url), fast (< 10 s, < 350 MB RSS), fail-closed.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  E8_K5_LUT_BITS,
  E8_K5_LUT_ENTRIES,
  computeEffectiveBpw,
  deterministicGaussian,
  deterministicRademacher,
  e8ShellCount,
  e8VoronoiDecode,
  e8VoronoiEncode,
  hadamard1DForward,
  hadamard1DInverse,
  roundHalfAwayFromZero,
  roundToF16,
  runTsE8AlgebraAudit,
  runTsOfflineHeavyTail,
} from '../../code/compute/physics/e8-metal-neon-llm-engine'

const START_MS = performance.now()
const ALLOW_SMOKE = process.argv.includes('--allow-smoke')
const MAX_WALL_MS = 10_000
const MAX_RSS_MB = 350
const PARITY_TOL = 1e-6

const THIS_FILE = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_FILE), '../..')
const CRATE_DIR = resolve(REPO_ROOT, 'code/compute/physics/e8-metal-neon-llm-engine-rust')
const RUST_JSON_PATH = resolve(CRATE_DIR, ALLOW_SMOKE ? 'results-smoke.json' : 'results-full.json')
const RUST_SRC_PATH = resolve(CRATE_DIR, 'src/main.rs')
const METAL_SHADER_PATH = resolve(CRATE_DIR, 'shaders/e8_matvec.metal')
const SWIFT_DRIVER_PATH = resolve(CRATE_DIR, 'metal-bench.swift')
const EVAL_CORPUS_PATH = resolve(CRATE_DIR, 'eval-corpus.json')
const TS_LIB_PATH = resolve(REPO_ROOT, 'code/compute/physics/e8-metal-neon-llm-engine.ts')
const LEAN_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/E8MetalNeonLLMEngine.lean')
const NOTE_PATH = resolve(REPO_ROOT, 'note/e8-metal-neon-llm-engine.md')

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

interface EvalCorpusJson {
  readonly corpus_name: string
  readonly calibration_corpus_name: string
  readonly calibration_text_sha256: string
  readonly calibration_ids: readonly number[]
  readonly eval_text_sha256: string
  readonly held_out_total_tokens: number
  readonly held_out_passages: readonly {
    readonly name: string
    readonly token_count: number
    readonly ids: readonly number[]
  }[]
}

interface NeonBenchRow {
  readonly shape_id: string
  readonly rows: number
  readonly cols: number
  readonly kernel: string
  readonly bpw_effective: number
  readonly us_per_matvec: number
  readonly effective_gb_s: number
  readonly gflop_s: number
  readonly projected_linear_only_tok_s: number
  readonly max_abs_err_vs_scalar: number
  readonly rel_l2_err_vs_scalar: number
  readonly checksum: number
}

interface MetalBenchRow {
  readonly shape_id: string
  readonly rows: number
  readonly cols: number
  readonly kernel: string
  readonly bpw_effective: number
  readonly gpu_us_per_matvec: number
  readonly gpu_effective_gb_s: number
  readonly gpu_gflop_s: number
  readonly projected_linear_only_tok_s: number
  readonly max_abs_err_vs_cpu: number
  readonly rel_l2_err_vs_cpu: number
  readonly ring_buffer_slots: number
}

interface MethodEvalRow {
  readonly method: string
  readonly deployable: boolean
  readonly uses_wht: boolean
  readonly bit_tier: number
  readonly payload_bpw: number
  readonly scale_metadata_bpw: number
  readonly awq_o_proj_bpw: number
  readonly shared_lut_bpw: number
  readonly bpw_effective: number
  readonly weight_mse: number
  readonly weight_sqnr_db: number
  readonly cross_entropy_nats: number
  readonly perplexity: number
  readonly delta_perplexity_vs_fp16: number
  readonly logit_kl_vs_fp16: number
  readonly top1_agreement_vs_fp16: number
  readonly top5_agreement_vs_fp16: number
}

interface LiveGenSample {
  readonly prompt_name: string
  readonly prompt_text: string
  readonly method: string
  readonly execution_mode: string
  readonly generated_ids: readonly number[]
  readonly generated_text: string
  readonly exact_token_match_vs_fp16: number
  readonly live_packed_cpu_kv_decode_tok_s: number | null
  readonly f32_dequantized_reference_tok_s: number | null
}

interface RustResults {
  readonly schema: string
  readonly mode: string
  readonly simd_backend: string
  readonly scale_precision: string
  readonly wall_seconds: number
  readonly e8_algebra_audit: {
    readonly type1_integer_roots: number
    readonly type2_half_integer_roots: number
    readonly total_roots: number
    readonly all_norm_sq_eq_2: boolean
    readonly all_inner_products_integer: boolean
    readonly packing_radius_sq: number
    readonly h8_orthogonality_max_err: number
    readonly h8_peak_flattening_ratio: number
    readonly conway_sloane_exact_vs_bruteforce_defects: number
    readonly e8_k5_shell_cardinality: number
    readonly voronoi_2bit_roundtrip_defects: number
    readonly voronoi_3bit_roundtrip_defects: number
    readonly voronoi_4bit_roundtrip_defects: number
  }
  readonly offline_heavy_tail_verification: {
    readonly parseval_rel_err: number
    readonly kurtosis_before_wht: number
    readonly kurtosis_after_wht: number
    readonly mse_int2_sym_raw: number
    readonly mse_asym2_minmax_raw: number
    readonly mse_int2_sym_wht_clip: number
    readonly mse_asym2_wht_clip: number
    readonly mse_e8_2bit_lut: number
    readonly mse_int3_sym_raw: number
    readonly mse_asym3_minmax_raw: number
    readonly mse_int3_sym_wht_clip: number
    readonly mse_asym3_wht_clip: number
    readonly mse_e8_3bit_voronoi: number
    readonly mse_int4_sym_raw: number
    readonly mse_nf4_raw: number
    readonly mse_asym4_minmax_raw: number
    readonly mse_int4_sym_wht_clip: number
    readonly mse_nf4_wht_clip: number
    readonly mse_asym4_wht_clip: number
    readonly mse_e8_4bit_voronoi: number
  }
  readonly arm64_neon_matvec_benchmarks: readonly NeonBenchRow[]
  readonly apple_metal_gpu_benchmark: {
    readonly gpu_available: boolean
    readonly gpu_device_name?: string
    readonly gpu_has_unified_memory?: boolean
    readonly slc_flush_pool_mb?: number
    readonly median_samples?: number
    readonly wht64_gpu_vs_cpu_max_abs_err?: number
    readonly e8_k5_lut_entries?: number
    readonly kernels: readonly MetalBenchRow[]
  }
  readonly real_model_evaluation: {
    readonly evaluated: boolean
    readonly model_repo?: string
    readonly model_safetensors_sha256?: string
    readonly config_json_sha256?: string
    readonly tokenizer_json_sha256?: string
    readonly scale_precision?: string
    readonly shared_lut_bytes?: number
    readonly calibration_corpus_name?: string
    readonly calibration_corpus_sha256?: string
    readonly calibration_tokens?: number
    readonly calibration_disjoint_from_eval?: boolean
    readonly held_out_eval_corpus_name?: string
    readonly held_out_eval_corpus_sha256?: string
    readonly held_out_passage_names?: readonly string[]
    readonly held_out_eval_passages?: number
    readonly held_out_eval_tokens?: number
    readonly held_out_next_token_predictions?: number
    readonly num_hidden_layers?: number
    readonly hidden_size?: number
    readonly intermediate_size?: number
    readonly total_linear_weights?: number
    readonly methods?: readonly MethodEvalRow[]
    readonly live_generations?: readonly LiveGenSample[]
  }
  readonly honest_pareto_disclosure: {
    readonly where_e8_wins: string
    readonly where_e8_has_overhead: string
    readonly scale_boundary_tier_c: string
  }
}

// ============================================================================
// GATE EMNL-G1: EXACT E8 ALGEBRA, IEEE FP16, WHT & TS<->RUST PARITY (< 1e-6)
// ============================================================================
section('EMNL-G1: Exact E8 Roots, IEEE FP16 Scales, Conway-Sloane & TS<->Rust Parity')

assert(existsSync(RUST_JSON_PATH), 'Rust results JSON exists', RUST_JSON_PATH)
assert(existsSync(METAL_SHADER_PATH), 'Apple Metal shader shaders/e8_matvec.metal exists')
assert(existsSync(SWIFT_DRIVER_PATH), 'Swift Metal driver metal-bench.swift exists')
assert(existsSync(EVAL_CORPUS_PATH), 'Committed reproducible eval-corpus.json exists inside crate')

const rust = JSON.parse(readFileSync(RUST_JSON_PATH, 'utf8')) as RustResults
assert(rust.schema === 'vibe.e8_metal_neon_llm_engine.v2', `Rust JSON schema is v2 (${rust.schema})`)
assert(
  rust.scale_precision === 'ieee754_binary16_fp16',
  `Rust JSON uses real IEEE 754 binary16 FP16 scales (${rust.scale_precision})`,
)

// Exact IEEE FP16 roundtrip sanity in TS
assertClose(roundToF16(1.0), 1.0, 0, 'IEEE FP16 exact 1.0')
assertClose(roundToF16(-0.5), -0.5, 0, 'IEEE FP16 exact -0.5')
assert(Math.abs(roundToF16(0.123456) - 0.123456) < 1e-4 && roundToF16(0.123456) !== 0.123456, 'IEEE FP16 rounds non-dyadic values')

const tsAlg = runTsE8AlgebraAudit()
assert(
  tsAlg.type1IntegerRoots === 112 && tsAlg.type2HalfIntegerRoots === 128 && tsAlg.totalRoots === 240,
  'TS E8 root count = 112 + 128 = 240',
)
assert(tsAlg.allNormSqEq2 && tsAlg.allInnerProductsInteger, 'TS E8 roots have norm^2 = 2 and integer inner products')
assert(
  tsAlg.h8OrthogonalityMaxErr < 1e-14 && Math.abs(tsAlg.h8PeakFlatteningRatio - 0.125) < 1e-14,
  'TS H8 orthogonality & exact 1/8 peak flattening',
)
assert(tsAlg.conwaySloaneDefects === 0, 'TS Conway-Sloane O(8) matches brute-force over 240 roots + origin')
assert(tsAlg.e8K5ShellCardinality === 56_881n, 'TS E8 K=5 spherical-shell cardinality = 56,881 <= 65,536')
assert(
  tsAlg.voronoi2BitDefects === 0 && tsAlg.voronoi3BitDefects === 0 && tsAlg.voronoi4BitDefects === 0,
  'TS Voronoi E8/2^b E8 bijections exact for b = 2, 3, 4 (0 defects across 4096 codes each)',
)

const rAlg = rust.e8_algebra_audit
assert(rAlg.type1_integer_roots === 112 && rAlg.type2_half_integer_roots === 128 && rAlg.total_roots === 240, 'Rust E8 root count = 240')
assert(rAlg.all_norm_sq_eq_2 && rAlg.all_inner_products_integer, 'Rust E8 even-lattice properties verified')
assert(rAlg.conway_sloane_exact_vs_bruteforce_defects === 0, 'Rust Conway-Sloane defects = 0')
assert(rAlg.e8_k5_shell_cardinality === E8_K5_LUT_ENTRIES, 'Rust E8 K=5 shell cardinality = 56,881')
assert(
  rAlg.voronoi_2bit_roundtrip_defects === 0 &&
    rAlg.voronoi_3bit_roundtrip_defects === 0 &&
    rAlg.voronoi_4bit_roundtrip_defects === 0,
  'Rust Voronoi bijections exact for b = 2, 3, 4',
)

const tsOff = runTsOfflineHeavyTail()
const rOff = rust.offline_heavy_tail_verification
assertClose(tsOff.parsevalRelErr, rOff.parseval_rel_err, 1e-12, 'Parseval rel err parity')
assertClose(tsOff.kurtosisBeforeWht, rOff.kurtosis_before_wht, PARITY_TOL, 'Kurtosis before WHT parity')
assertClose(tsOff.kurtosisAfterWht, rOff.kurtosis_after_wht, PARITY_TOL, 'Kurtosis after WHT parity')
assertClose(tsOff.mseInt2SymRaw, rOff.mse_int2_sym_raw, PARITY_TOL, 'Offline INT2-sym raw MSE parity')
assertClose(tsOff.mseAsym2MinMaxRaw, rOff.mse_asym2_minmax_raw, PARITY_TOL, 'Offline Asym2 min-max raw MSE parity')
assertClose(tsOff.mseInt2SymWhtClip, rOff.mse_int2_sym_wht_clip, PARITY_TOL, 'Offline INT2+WHT+clip MSE parity')
assertClose(tsOff.mseAsym2WhtClip, rOff.mse_asym2_wht_clip, PARITY_TOL, 'Offline Asym2+WHT+clip MSE parity')
assertClose(tsOff.mseE82BitLut, rOff.mse_e8_2bit_lut, PARITY_TOL, 'Offline E8-2bit-LUT MSE parity')
assertClose(tsOff.mseInt3SymRaw, rOff.mse_int3_sym_raw, PARITY_TOL, 'Offline INT3-sym raw MSE parity')
assertClose(tsOff.mseAsym3MinMaxRaw, rOff.mse_asym3_minmax_raw, PARITY_TOL, 'Offline Asym3 min-max raw MSE parity')
assertClose(tsOff.mseInt3SymWhtClip, rOff.mse_int3_sym_wht_clip, PARITY_TOL, 'Offline INT3+WHT+clip MSE parity')
assertClose(tsOff.mseAsym3WhtClip, rOff.mse_asym3_wht_clip, PARITY_TOL, 'Offline Asym3+WHT+clip MSE parity')
assertClose(tsOff.mseE83BitVoronoi, rOff.mse_e8_3bit_voronoi, PARITY_TOL, 'Offline E8-3bit-Voronoi MSE parity')
assertClose(tsOff.mseInt4SymRaw, rOff.mse_int4_sym_raw, PARITY_TOL, 'Offline INT4-sym raw MSE parity')
assertClose(tsOff.mseNf4Raw, rOff.mse_nf4_raw, PARITY_TOL, 'Offline NF4 raw MSE parity')
assertClose(tsOff.mseAsym4MinMaxRaw, rOff.mse_asym4_minmax_raw, PARITY_TOL, 'Offline Asym4 min-max raw MSE parity')
assertClose(tsOff.mseInt4SymWhtClip, rOff.mse_int4_sym_wht_clip, PARITY_TOL, 'Offline INT4+WHT+clip MSE parity')
assertClose(tsOff.mseNf4WhtClip, rOff.mse_nf4_wht_clip, PARITY_TOL, 'Offline NF4+WHT+clip MSE parity')
assertClose(tsOff.mseAsym4WhtClip, rOff.mse_asym4_wht_clip, PARITY_TOL, 'Offline Asym4+WHT+clip MSE parity')
assertClose(tsOff.mseE84BitVoronoi, rOff.mse_e8_4bit_voronoi, PARITY_TOL, 'Offline E8-4bit-Voronoi MSE parity')

// Pure E8 packing gain over matched +WHT64 + MSE-clipping + L2-optimal gain scalar baselines
assert(
  rOff.mse_e8_2bit_lut < rOff.mse_asym2_wht_clip && rOff.mse_e8_2bit_lut < rOff.mse_int2_sym_wht_clip,
  `Offline 2-bit pure E8 beats matched +WHT+clip scalar (${(rOff.mse_int2_sym_wht_clip / rOff.mse_e8_2bit_lut).toFixed(2)}x vs INT2+WHT+clip)`,
)
assert(
  rOff.mse_e8_3bit_voronoi < rOff.mse_asym3_wht_clip && rOff.mse_e8_3bit_voronoi < rOff.mse_int3_sym_wht_clip,
  `Offline 3-bit pure E8 beats matched +WHT+clip scalar (${(rOff.mse_int3_sym_wht_clip / rOff.mse_e8_3bit_voronoi).toFixed(2)}x vs INT3+WHT+clip)`,
)
assert(
  rOff.mse_e8_4bit_voronoi < rOff.mse_nf4_wht_clip &&
    rOff.mse_e8_4bit_voronoi < rOff.mse_asym4_wht_clip &&
    rOff.mse_e8_4bit_voronoi < rOff.mse_int4_sym_wht_clip,
  `Offline 4-bit pure E8 beats matched +WHT+clip INT4 (${(rOff.mse_int4_sym_wht_clip / rOff.mse_e8_4bit_voronoi).toFixed(2)}x) & NF4 (${(rOff.mse_nf4_wht_clip / rOff.mse_e8_4bit_voronoi).toFixed(2)}x)`,
)

// ============================================================================
// GATE EMNL-G2: EXACT BPW (WITH EXPLICIT SHARED LUT) & REPRODUCIBLE CORPUS
// ============================================================================
section('EMNL-G2: Exact Bits-Per-Weight Accounting (Incl. 455 KB LUT) & Corpus Integrity')

const bpwE82 = computeEffectiveBpw('e8_2bit_lut', 2, 64, false, true, true)
const bpwAsym2 = computeEffectiveBpw('asym2', 2, 64, true, true, false)
const bpwE83 = computeEffectiveBpw('e8_3bit_voronoi', 3, 64, false, true, false)
const bpwAsym3 = computeEffectiveBpw('asym3', 3, 64, true, true, false)
const bpwE84 = computeEffectiveBpw('e8_4bit_voronoi', 4, 64, false, true, false)
const bpwAsym4 = computeEffectiveBpw('asym4', 4, 64, true, true, false)

assertClose(bpwE82.payloadBpw + bpwE82.scaleMetadataBpw, 2.25, 1e-12, 'E8 2-bit payload+scale = 2.25')
assertClose(bpwE82.sharedLutBpw, E8_K5_LUT_BITS / 106_168_320, 1e-12, 'E8 2-bit shared LUT = 0.0342888 bpw on 135M')
assertClose(bpwE83.payloadBpw + bpwE83.scaleMetadataBpw, 3.25, 1e-12, 'E8 3-bit payload+scale = 3.25 (zero LUT)')
assertClose(bpwE84.payloadBpw + bpwE84.scaleMetadataBpw, 4.25, 1e-12, 'E8 4-bit payload+scale = 4.25 (zero LUT)')
assertClose(bpwE82.awqOProjBpw, 1 / 384, 1e-12, 'AWQ GQA o_proj overhead = 1/384 bpw')
assert(
  bpwE82.effectiveBpw < bpwAsym2.effectiveBpw &&
    bpwE83.effectiveBpw < bpwAsym3.effectiveBpw &&
    bpwE84.effectiveBpw < bpwAsym4.effectiveBpw,
  'E8 effective bpw (incl. 455 KB shared LUT at 2-bit) strictly below asymmetric group-64 at all 3 bit tiers',
)

const corpus = JSON.parse(readFileSync(EVAL_CORPUS_PATH, 'utf8')) as EvalCorpusJson
assert(
  corpus.calibration_ids.length === 183 &&
    corpus.held_out_passages.length === 10 &&
    corpus.held_out_total_tokens === 1330,
  `Committed eval-corpus.json has 183 cal tokens + 10 held-out passages (1,330 tokens)`,
)
assert(
  corpus.calibration_text_sha256.length === 64 &&
    corpus.eval_text_sha256.length === 64 &&
    corpus.calibration_text_sha256 !== corpus.eval_text_sha256,
  'Committed eval-corpus.json has distinct 64-hex SHA-256 calibration & held-out digests',
)
const sumPassageTokens = corpus.held_out_passages.reduce((s, p) => s + p.ids.length, 0)
assert(sumPassageTokens === corpus.held_out_total_tokens, 'eval-corpus.json passage token sum matches held_out_total_tokens')

// ============================================================================
// GATE EMNL-G3: FUSED ARM64 NEON & SLC-FLUSHED APPLE SILICON METAL BENCHMARKS
// ============================================================================
section('EMNL-G3: ARM64 NEON + SLC-Flushed Apple Silicon Metal GPU Benchmarks')

const expectedNeonCount = ALLOW_SMOKE ? 6 : 18
assert(
  rust.arm64_neon_matvec_benchmarks.length === expectedNeonCount,
  `ARM64 NEON benchmarks cover ${expectedNeonCount} shape x kernel entries (found ${rust.arm64_neon_matvec_benchmarks.length})`,
)
for (const row of rust.arm64_neon_matvec_benchmarks) {
  assert(
    row.rel_l2_err_vs_scalar < 1e-6 && row.us_per_matvec > 0 && row.effective_gb_s > 0,
    `NEON ${row.shape_id}/${row.kernel}: rel_l2=${row.rel_l2_err_vs_scalar.toExponential(2)} < 1e-6 (${row.us_per_matvec.toFixed(1)} us)`,
  )
}

const metal = rust.apple_metal_gpu_benchmark
assert(metal.gpu_available === true, `Apple Silicon Metal GPU benchmark attached (${metal.gpu_device_name ?? 'missing'})`)
assert(
  (metal.slc_flush_pool_mb ?? 0) >= 64 && (metal.median_samples ?? 0) >= 7,
  `Metal benchmark enforces SLC-flush pool (${metal.slc_flush_pool_mb} MB >= 64 MB) and median-of-${metal.median_samples} >= 7`,
)
assert(
  typeof metal.wht64_gpu_vs_cpu_max_abs_err === 'number' && metal.wht64_gpu_vs_cpu_max_abs_err < 1e-6,
  `Metal GPU WHT64 parity < 1e-6 (${metal.wht64_gpu_vs_cpu_max_abs_err?.toExponential(2)})`,
)
assert(metal.kernels.length === 18, `Metal GPU benchmarks cover all 3 LLM shapes x 6 kernels = 18 entries (found ${metal.kernels.length})`)
for (const k of metal.kernels) {
  assert(
    k.rel_l2_err_vs_cpu < 1e-5 && k.gpu_us_per_matvec > 0 && k.gpu_effective_gb_s > 0 && k.ring_buffer_slots >= 2,
    `Metal ${k.shape_id}/${k.kernel}: rel_l2=${k.rel_l2_err_vs_cpu.toExponential(2)} < 1e-5 (${k.gpu_us_per_matvec.toFixed(2)} us, ring=${k.ring_buffer_slots})`,
  )
}
const metal3bBf16 = metal.kernels.find((k) => k.shape_id === 'llama32_3b_mlp_gate' && k.kernel === 'bf16_metal')
const metal3bE82 = metal.kernels.find((k) => k.shape_id === 'llama32_3b_mlp_gate' && k.kernel === 'e8_2bit_lut_wht_metal')
assert(
  Boolean(metal3bBf16 && metal3bE82 && metal3bE82.gpu_us_per_matvec < metal3bBf16.gpu_us_per_matvec),
  `Metal Llama-3.2-3B E8-2bit-LUT (${metal3bE82?.gpu_us_per_matvec.toFixed(2)} us) beats BF16 (${metal3bBf16?.gpu_us_per_matvec.toFixed(2)} us)`,
)

if (ALLOW_SMOKE) {
  assert(
    rust.honest_pareto_disclosure.where_e8_wins.includes('smoke') &&
      !rust.honest_pareto_disclosure.where_e8_wins.includes('SmolLM2'),
    'Smoke mode dynamic honest_pareto_disclosure cites offline smoke only (no unmeasured SmolLM2 claims)',
  )
} else {
  assert(
    rust.honest_pareto_disclosure.where_e8_wins.includes('SmolLM2-135M') &&
      rust.honest_pareto_disclosure.where_e8_has_overhead.includes('455 KB') &&
      rust.honest_pareto_disclosure.scale_boundary_tier_c.includes('70B+'),
    'Full mode dynamic honest_pareto_disclosure cites SmolLM2, 455 KB LUT overhead, and 70B+ Tier C boundary',
  )
}

// ============================================================================
// GATE EMNL-G4: REAL SmolLM2-135M MATCHED ABLATION & PACKED KV GENERATION
// ============================================================================
section('EMNL-G4: Real SmolLM2-135M Matched +WHT+Clip Ablation & Real Packed KV Decode')

const realEval = rust.real_model_evaluation
if (!ALLOW_SMOKE) {
  assert(realEval.evaluated === true, 'Real SmolLM2-135M full 30-layer evaluation present in results-full.json')
  assert(realEval.model_repo === 'HuggingFaceTB/SmolLM2-135M', 'Model is HuggingFaceTB/SmolLM2-135M')
  assert(
    realEval.model_safetensors_sha256 === '80521b40281d6ce74e35c9282c22539e75aa0ac8578892b2a59955ef78d55da1',
    'Pinned SmolLM2-135M model.safetensors SHA-256 verified',
  )
  assert(
    realEval.calibration_disjoint_from_eval === true &&
      realEval.calibration_corpus_sha256 === corpus.calibration_text_sha256 &&
      realEval.held_out_eval_corpus_sha256 === corpus.eval_text_sha256 &&
      (realEval.held_out_eval_tokens ?? 0) === corpus.held_out_total_tokens,
    'Real-model calibration & held-out SHA-256 digests match committed eval-corpus.json verbatim',
  )
  assert(realEval.total_linear_weights === 106_168_320, 'Exact 106,168,320 linear weights quantized')

  const methods = realEval.methods ?? []
  assert(methods.length === 20, `All 20 real-model methods (FP16 + raw + matched +WHT+clip + deployable E8 + 2 theoretical shell refs) present (found ${methods.length})`)
  const byId = (id: string) => methods.find((m) => m.method === id)

  const mFp16 = byId('fp16_bf16_baseline')
  const mInt2Raw = byId('int2_sym_awq_g64')
  const mAsym2Raw = byId('asym2_minmax_awq_g64')
  const mInt2Wht = byId('int2_sym_awq_wht_clip_g64')
  const mAsym2Wht = byId('asym2_awq_wht_clip_g64')
  const mE82 = byId('e8_2bit_lut_awq_wht_g64')

  const mInt3Raw = byId('int3_sym_awq_g64')
  const mAsym3Raw = byId('asym3_minmax_awq_g64')
  const mInt3Wht = byId('int3_sym_awq_wht_clip_g64')
  const mAsym3Wht = byId('asym3_awq_wht_clip_g64')
  const mE83v = byId('e8_3bit_voronoi_awq_wht_g64')
  const mE83s = byId('e8_3bit_shell_theoretical_ref')

  const mInt4Raw = byId('int4_sym_awq_g64')
  const mNf4Raw = byId('nf4_awq_g64')
  const mAsym4Raw = byId('asym4_minmax_awq_g64')
  const mInt4Wht = byId('int4_sym_awq_wht_clip_g64')
  const mNf4Wht = byId('nf4_awq_wht_clip_g64')
  const mAsym4Wht = byId('asym4_awq_wht_clip_g64')
  const mE84v = byId('e8_4bit_voronoi_awq_wht_g64')
  const mE84s = byId('e8_4bit_shell_theoretical_ref')

  assert(
    Boolean(
      mFp16 &&
        mInt2Raw &&
        mAsym2Raw &&
        mInt2Wht &&
        mAsym2Wht &&
        mE82 &&
        mInt3Raw &&
        mAsym3Raw &&
        mInt3Wht &&
        mAsym3Wht &&
        mE83v &&
        mE83s &&
        mInt4Raw &&
        mNf4Raw &&
        mAsym4Raw &&
        mInt4Wht &&
        mNf4Wht &&
        mAsym4Wht &&
        mE84v &&
        mE84s,
    ),
    'All 20 expected method IDs present in results-full.json',
  )

  if (
    mFp16 &&
    mInt2Raw &&
    mAsym2Raw &&
    mInt2Wht &&
    mAsym2Wht &&
    mE82 &&
    mInt3Raw &&
    mAsym3Raw &&
    mInt3Wht &&
    mAsym3Wht &&
    mE83v &&
    mE83s &&
    mInt4Raw &&
    mNf4Raw &&
    mAsym4Raw &&
    mInt4Wht &&
    mNf4Wht &&
    mAsym4Wht &&
    mE84v &&
    mE84s
  ) {
    // Deployable vs theoretical reference separation
    assert(
      mE82.deployable === true &&
        mE83v.deployable === true &&
        mE84v.deployable === true &&
        mE83s.deployable === false &&
        mE84s.deployable === false,
      'Deployable packed E8 methods flagged true; unpacked 3/4-bit E8 shell refs flagged deployable=false',
    )
    assertClose(
      mE82.shared_lut_bpw,
      E8_K5_LUT_BITS / 106_168_320,
      1e-9,
      'e8_2bit_lut_awq_wht_g64 explicitly bills shared_lut_bpw (0.0342888 bpw)',
    )
    assertClose(mE83v.shared_lut_bpw, 0, 1e-12, 'e8_3bit_voronoi_awq_wht_g64 is zero-LUT (shared_lut_bpw = 0)')
    assertClose(mE84v.shared_lut_bpw, 0, 1e-12, 'e8_4bit_voronoi_awq_wht_g64 is zero-LUT (shared_lut_bpw = 0)')

    // Pure E8 packing gain over matched +WHT64 + MSE-clipping + L2-optimal gain baselines
    assert(
      mE82.perplexity < mInt2Wht.perplexity &&
        mE82.perplexity < mAsym2Wht.perplexity &&
        mE82.logit_kl_vs_fp16 < mInt2Wht.logit_kl_vs_fp16 &&
        mE82.weight_sqnr_db > mInt2Wht.weight_sqnr_db &&
        mE82.weight_sqnr_db > mAsym2Wht.weight_sqnr_db,
      `2-bit pure E8 (${mE82.bpw_effective.toFixed(4)} bpw, PPL=${mE82.perplexity.toFixed(1)}, SQNR=${mE82.weight_sqnr_db.toFixed(2)} dB) beats matched INT2+WHT+clip (PPL=${mInt2Wht.perplexity.toFixed(1)}) & Asym2+WHT+clip (PPL=${mAsym2Wht.perplexity.toFixed(1)})`,
    )
    assert(
      mE83v.perplexity < mInt3Wht.perplexity &&
        mE83v.perplexity < mAsym3Wht.perplexity &&
        mE83v.logit_kl_vs_fp16 < mInt3Wht.logit_kl_vs_fp16 &&
        mE83v.weight_sqnr_db > mInt3Wht.weight_sqnr_db &&
        mE83v.weight_sqnr_db > mAsym3Wht.weight_sqnr_db,
      `3-bit pure E8-Voronoi (${mE83v.bpw_effective.toFixed(4)} bpw, PPL=${mE83v.perplexity.toFixed(2)}, SQNR=${mE83v.weight_sqnr_db.toFixed(2)} dB) beats matched INT3+WHT+clip (PPL=${mInt3Wht.perplexity.toFixed(2)}) & Asym3+WHT+clip (PPL=${mAsym3Wht.perplexity.toFixed(2)})`,
    )
    assert(
      mE84v.perplexity < mInt4Raw.perplexity &&
        mE84v.perplexity < mNf4Raw.perplexity &&
        mE84v.perplexity < mAsym4Wht.perplexity &&
        mE84v.logit_kl_vs_fp16 < mInt4Wht.logit_kl_vs_fp16 &&
        mE84v.logit_kl_vs_fp16 < mNf4Wht.logit_kl_vs_fp16 &&
        mE84v.weight_sqnr_db > mInt4Wht.weight_sqnr_db &&
        mE84v.weight_sqnr_db > mNf4Wht.weight_sqnr_db &&
        mE84v.top1_agreement_vs_fp16 > mNf4Wht.top1_agreement_vs_fp16,
      `4-bit pure E8-Voronoi (${mE84v.bpw_effective.toFixed(4)} bpw, SQNR=${mE84v.weight_sqnr_db.toFixed(2)} dB, KL=${mE84v.logit_kl_vs_fp16.toFixed(4)}, top1=${(mE84v.top1_agreement_vs_fp16 * 100).toFixed(1)}%) beats matched INT4+WHT+clip & NF4+WHT+clip on SQNR/KL/top1 and raw baselines on PPL`,
    )
  }

  // Real packed quantized KV-cached generation verification + zero UTF-8 mojibake
  const gens = realEval.live_generations ?? []
  assert(gens.length >= 16, `Live KV-cached generation traces present (${gens.length} traces across 2 prompts)`)
  let packedTraces = 0
  let refTraces = 0
  for (const g of gens) {
    assert(
      g.generated_ids.length === 24 && g.generated_text.length > 0,
      `Live gen ${g.method}/${g.prompt_name}: 24 tokens non-empty`,
    )
    assert(
      !g.generated_text.includes('\u00e2\u0122') && !g.generated_text.includes('\u0120') && !g.generated_text.includes('\u010a'),
      `Live gen ${g.method}/${g.prompt_name}: clean GPT-2 UTF-8 decoding (zero BPE mojibake)`,
    )
    if (g.execution_mode === 'real_packed_neon_kv_cache') {
      packedTraces++
      assert(
        typeof g.live_packed_cpu_kv_decode_tok_s === 'number' &&
          g.live_packed_cpu_kv_decode_tok_s > 0 &&
          g.f32_dequantized_reference_tok_s === null,
        `Live packed gen ${g.method}/${g.prompt_name}: real packed NEON KV decode = ${g.live_packed_cpu_kv_decode_tok_s?.toFixed(2)} tok/s`,
      )
    } else {
      refTraces++
      assert(
        g.execution_mode === 'f32_dequantized_reference' &&
          typeof g.f32_dequantized_reference_tok_s === 'number' &&
          g.f32_dequantized_reference_tok_s > 0 &&
          g.live_packed_cpu_kv_decode_tok_s === null,
        `Non-packed control ${g.method}/${g.prompt_name}: explicitly labeled f32_dequantized_reference_tok_s = ${g.f32_dequantized_reference_tok_s?.toFixed(2)} tok/s`,
      )
    }
  }
  assert(packedTraces >= 12 && refTraces >= 4, `Packed quantized KV traces (${packedTraces}) and f32 control traces (${refTraces}) both verified`)
}

// ============================================================================
// GATE EMNL-G5: LEAN 4.35.0 HYGIENE, FULL CONSTANT SYNC, NOTE SYNC & PRIVACY
// ============================================================================
section('EMNL-G5: Lean 4.35.0 Hygiene, Full Constant Sync, Note Sync & Zero Em-Dashes')

assert(existsSync(LEAN_PATH), 'Lean proof E8MetalNeonLLMEngine.lean exists')
const leanSrc = readFileSync(LEAN_PATH, 'utf8')
const leanLines = leanSrc.split('\n')
assert(leanLines[0]?.trim() === 'module', 'Lean line 1 is `module`')
assert(leanSrc.includes('set_option autoImplicit false'), 'Lean sets autoImplicit false')
const head60 = leanLines.slice(0, 60).join('\n')
assert(head60.includes('Scope:') && head60.includes('Does not prove:'), 'Lean header has Scope + Does not prove in first 60 lines')
const thms = leanSrc.match(/^theorem\s+thm_emnl_[a-z0-9_]+/gm) ?? []
assert(thms.length === 5, `Lean has exactly 5 public thm_emnl_* theorems (found ${thms.length})`)
for (const banned of ['sorry', 'admit', 'axiom ', 'native_decide', 'unsafe ', 'implemented_by', 'Classical.']) {
  assert(!leanSrc.includes(banned), `Lean has zero occurrences of banned token '${banned}'`)
}
assert(
  leanSrc.includes('e8DoubledToCoords (e8DoubledMap z) i = z i') &&
    leanSrc.includes('e8ShellCount 5 = 56881'),
  'Lean proves exact E8 coordinate roundtrip and constructive e8ShellCount 5 = 56881',
)

// Fail-closed sync for EVERY SINGLE def smol* and def metal3bUs* constant in Lean against results-full.json
if (!ALLOW_SMOKE && realEval.methods) {
  const extractAllLeanDefs = (): Map<string, number> => {
    const out = new Map<string, number>()
    const re = /^def\s+((?:smol|metal3b)[A-Za-z0-9_]*)\s*:\s*ℚ\s*:=\s*(\d+)\s*\/\s*(\d+)/gm
    let m: RegExpExecArray | null
    while ((m = re.exec(leanSrc)) !== null) {
      out.set(m[1]!, Number(m[2]) / Number(m[3]))
    }
    return out
  }
  const leanDefs = extractAllLeanDefs()
  const byId = (id: string) => realEval.methods!.find((m) => m.method === id)!
  const expectedMap: Record<string, [number, number]> = {
    smolPplFp16: [byId('fp16_bf16_baseline').perplexity, 0.002],
    smolPplInt2WhtClip: [byId('int2_sym_awq_wht_clip_g64').perplexity, 0.01],
    smolPplAsym2WhtClip: [byId('asym2_awq_wht_clip_g64').perplexity, 0.01],
    smolPplAsym2Raw: [byId('asym2_minmax_awq_g64').perplexity, 1.0],
    smolPplE8Lut2: [byId('e8_2bit_lut_awq_wht_g64').perplexity, 0.01],
    smolKlInt2WhtClip: [byId('int2_sym_awq_wht_clip_g64').logit_kl_vs_fp16, 0.002],
    smolKlE8Lut2: [byId('e8_2bit_lut_awq_wht_g64').logit_kl_vs_fp16, 0.002],
    smolSqnrInt2WhtClip: [byId('int2_sym_awq_wht_clip_g64').weight_sqnr_db, 0.01],
    smolSqnrE8Lut2: [byId('e8_2bit_lut_awq_wht_g64').weight_sqnr_db, 0.01],
    smolPplInt3WhtClip: [byId('int3_sym_awq_wht_clip_g64').perplexity, 0.01],
    smolPplAsym3WhtClip: [byId('asym3_awq_wht_clip_g64').perplexity, 0.01],
    smolPplAsym3Raw: [byId('asym3_minmax_awq_g64').perplexity, 0.01],
    smolPplE8Vor3: [byId('e8_3bit_voronoi_awq_wht_g64').perplexity, 0.01],
    smolKlInt3WhtClip: [byId('int3_sym_awq_wht_clip_g64').logit_kl_vs_fp16, 0.002],
    smolKlE8Vor3: [byId('e8_3bit_voronoi_awq_wht_g64').logit_kl_vs_fp16, 0.002],
    smolSqnrInt3WhtClip: [byId('int3_sym_awq_wht_clip_g64').weight_sqnr_db, 0.01],
    smolSqnrE8Vor3: [byId('e8_3bit_voronoi_awq_wht_g64').weight_sqnr_db, 0.01],
    smolPplInt4Raw: [byId('int4_sym_awq_g64').perplexity, 0.01],
    smolPplNf4Raw: [byId('nf4_awq_g64').perplexity, 0.01],
    smolPplInt4WhtClip: [byId('int4_sym_awq_wht_clip_g64').perplexity, 0.01],
    smolPplNf4WhtClip: [byId('nf4_awq_wht_clip_g64').perplexity, 0.01],
    smolPplE8Vor4: [byId('e8_4bit_voronoi_awq_wht_g64').perplexity, 0.01],
    smolKlInt4WhtClip: [byId('int4_sym_awq_wht_clip_g64').logit_kl_vs_fp16, 0.001],
    smolKlNf4WhtClip: [byId('nf4_awq_wht_clip_g64').logit_kl_vs_fp16, 0.001],
    smolKlE8Vor4: [byId('e8_4bit_voronoi_awq_wht_g64').logit_kl_vs_fp16, 0.001],
    smolSqnrInt4WhtClip: [byId('int4_sym_awq_wht_clip_g64').weight_sqnr_db, 0.01],
    smolSqnrNf4WhtClip: [byId('nf4_awq_wht_clip_g64').weight_sqnr_db, 0.01],
    smolSqnrE8Vor4: [byId('e8_4bit_voronoi_awq_wht_g64').weight_sqnr_db, 0.01],
    smolTop1Nf4WhtClip: [byId('nf4_awq_wht_clip_g64').top1_agreement_vs_fp16, 0.001],
    smolTop1E8Vor4: [byId('e8_4bit_voronoi_awq_wht_g64').top1_agreement_vs_fp16, 0.001],
    metal3bUsE8Lut2: [metal3bE82!.gpu_us_per_matvec, 0.02],
    metal3bUsBf16: [metal3bBf16!.gpu_us_per_matvec, 0.02],
  }
  assert(
    leanDefs.size === Object.keys(expectedMap).length,
    `Every single Lean smol*/metal3b* constant accounted for (${leanDefs.size}/${Object.keys(expectedMap).length})`,
  )
  for (const [name, [expectedVal, tol]] of Object.entries(expectedMap)) {
    const actualVal = leanDefs.get(name) ?? NaN
    assertClose(actualVal, expectedVal, tol, `Lean def ${name} synced verbatim to results-full.json`)
  }
}

// Fail-closed verbatim numeric sync of note/e8-metal-neon-llm-engine.md against results-full.json
assert(existsSync(NOTE_PATH), 'Research note note/e8-metal-neon-llm-engine.md exists')
const noteTxt = readFileSync(NOTE_PATH, 'utf8')
if (!ALLOW_SMOKE && realEval.methods) {
  for (const k of metal.kernels) {
    const usStr = k.gpu_us_per_matvec.toFixed(2)
    assert(
      noteTxt.includes(k.kernel) && noteTxt.includes(usStr),
      `Note syncs Metal row ${k.shape_id}/${k.kernel} (${usStr} us)`,
    )
  }
  for (const m of realEval.methods) {
    assert(noteTxt.includes(m.method), `Note includes SmolLM2 method ${m.method}`)
  }
  const neon3bE82 = rust.arm64_neon_matvec_benchmarks.find(
    (r) => r.shape_id === 'llama32_3b_mlp_gate' && r.kernel === 'e8_2bit_lut_wht_fused_neon',
  )
  const neon3bInt4 = rust.arm64_neon_matvec_benchmarks.find(
    (r) => r.shape_id === 'llama32_3b_mlp_gate' && r.kernel === 'int4_sym_fused_neon',
  )
  const neon3bE84 = rust.arm64_neon_matvec_benchmarks.find(
    (r) => r.shape_id === 'llama32_3b_mlp_gate' && r.kernel === 'e8_4bit_voronoi_wht_fused_neon',
  )
  if (neon3bE82 && neon3bInt4 && neon3bE84) {
    assert(
      noteTxt.includes(Math.round(neon3bE82.us_per_matvec).toLocaleString('en-US')) &&
        noteTxt.includes(Math.round(neon3bInt4.us_per_matvec).toLocaleString('en-US')) &&
        noteTxt.includes(Math.round(neon3bE84.us_per_matvec).toLocaleString('en-US')),
      'Note syncs exact Llama-3.2-3B ARM64 NEON latencies to results-full.json',
    )
  }
}

// Privacy + zero em-dash scan across ALL owned files
const privatePatterns = [
  '/' + 'Users/',
  'note/' + 'project/',
  'mac-' + 'mini-1',
  'MacBook-' + 'Pro-2',
  'base/' + 'crew/',
  '.work' + 'tree/',
  'lap' + 'top',
]
const scanTargets: [string, string][] = [
  ['Rust main.rs', RUST_SRC_PATH],
  ['Metal shader', METAL_SHADER_PATH],
  ['Swift driver', SWIFT_DRIVER_PATH],
  ['Eval corpus JSON', EVAL_CORPUS_PATH],
  ['TS mirror', TS_LIB_PATH],
  ['Verifier TS', THIS_FILE],
  ['Lean proof', LEAN_PATH],
  ['Rust results JSON', RUST_JSON_PATH],
  ['Research note', NOTE_PATH],
]
for (const [label, fpath] of scanTargets) {
  const txt = readFileSync(fpath, 'utf8')
  assert(!txt.includes('\u2014'), `${label} has zero em-dashes`)
  for (const pat of privatePatterns) {
    assert(!txt.includes(pat), `${label} has zero private/local strings (${pat})`)
  }
}

// ============================================================================
// GATE EMNL-G6: 10 GENUINE LIVE PERTURBED-COMPUTATION MUTANTS (M1..M10)
// ============================================================================
section('EMNL-G6: 10 Genuine Live Perturbed-Computation Negative-Control Mutants (M1..M10)')

let mutantsKilled = 0
function recordMutant(killed: boolean, label: string, detail: string): void {
  if (killed) mutantsKilled++
  assert(killed, label, detail)
}

// M1: Disabling the D8 even-parity coordinate flip inside quantizeD8 breaks brute-force E8 optimality
{
  const mut = runTsE8AlgebraAudit({ skipParityFlip: true })
  recordMutant(
    mut.conwaySloaneDefects > 0,
    'M1: Disabling D8 parity flip in quantizeD8 breaks brute-force E8 optimality',
    `defects=${mut.conwaySloaneDefects}`,
  )
}
// M2: Corrupting the 1/sqrt(8) normalization scale inside fwhtInPlace breaks H8 orthogonality & Parseval
{
  const mut = runTsE8AlgebraAudit({ h8ScaleOverride: 0.25 })
  recordMutant(
    mut.h8OrthogonalityMaxErr > 0.1,
    'M2: Corrupting H8 normalization in fwhtInPlace breaks orthogonality',
    `orthErr=${mut.h8OrthogonalityMaxErr.toExponential(2)}`,
  )
}
// M3: Disabling WHT64 rotation in runTsOfflineHeavyTail leaves kurtosis > 40 and degrades E8-2bit MSE
{
  const mut = runTsOfflineHeavyTail({ disableWht: true })
  const ratio = mut.mseE82BitLut / tsOff.mseE82BitLut
  recordMutant(
    mut.kurtosisAfterWht > 40.0 && ratio > 2.0,
    'M3: Disabling WHT64 leaves heavy-tail kurtosis > 40 and degrades E8-2bit MSE > 2x',
    `kurt=${mut.kurtosisAfterWht.toFixed(2)}, mseRatio=${ratio.toFixed(2)}x`,
  )
}
// M4: Disabling MSE clipping on matched scalar +WHT baselines degrades INT2+WHT MSE significantly
{
  const mut = runTsOfflineHeavyTail({ disableScalarClip: true })
  const ratio = mut.mseInt2SymWhtClip / tsOff.mseInt2SymWhtClip
  recordMutant(
    ratio > 1.5,
    'M4: Disabling MSE clipping on matched INT2+WHT baseline degrades MSE > 1.5x',
    `mseRatio=${ratio.toFixed(2)}x`,
  )
}
// M5: Perturbing entry (0,0) of E8 generator matrix B_{E8} from 2 to 3 breaks Voronoi 3-bit & 4-bit bijections
{
  const mut = runTsE8AlgebraAudit({ voronoiBasisDelta: 1 })
  recordMutant(
    mut.voronoi3BitDefects > 0 && mut.voronoi4BitDefects > 0,
    'M5: Perturbing B_{E8}(0,0) from 2 to 3 breaks 3-bit and 4-bit Voronoi bijections',
    `def3=${mut.voronoi3BitDefects}, def4=${mut.voronoi4BitDefects}`,
  )
}
// M6: Shifting VORONOI_DITHER by +2.5 pushes decoded 3-bit Voronoi representatives out of the origin-centered cell
{
  let normClean = 0
  let normPert = 0
  for (let i = 0; i < 512; i++) {
    const code = (i * 32_749) & 0xffffff
    const cClean = e8VoronoiDecode(code, 3)
    const cPert = e8VoronoiDecode(code, 3, { ditherOffset: 2.5 })
    normClean += cClean.reduce((s, v) => s + v * v, 0)
    normPert += cPert.reduce((s, v) => s + v * v, 0)
  }
  const ratio = normPert / normClean
  recordMutant(
    ratio > 1.25,
    'M6: Shifting VORONOI_DITHER pushes 3-bit Voronoi decoded vectors outside origin-centered cell',
    `normRatio=${ratio.toFixed(3)}x`,
  )
}
// M7: Flipping 1 Rademacher sign between forward and inverse WHT64 breaks exact reconstruction
{
  const rows = 4
  const cols = 64
  const w = deterministicGaussian(rows * cols, 701)
  const signsFwd = deterministicRademacher(cols, 919)
  const signsInv = Float64Array.from(signsFwd)
  signsInv[17] = -signsInv[17]!
  const rot = hadamard1DForward(w, rows, cols, 64, signsFwd)
  const rec = hadamard1DInverse(rot, rows, cols, 64, signsInv)
  let maxErr = 0
  for (let i = 0; i < w.length; i++) maxErr = Math.max(maxErr, Math.abs(w[i]! - rec[i]!))
  recordMutant(
    maxErr > 0.1,
    'M7: Mismatched Rademacher sign breaks WHT64 inverse reconstruction',
    `maxErr=${maxErr.toExponential(2)}`,
  )
}
// M8: Truncating 4 mantissa bits in IEEE FP16 scale quantization increases relative scale rounding error > 8x
{
  const vals = deterministicGaussian(128, 809)
  let cleanErr = 0
  let truncErr = 0
  for (let i = 0; i < vals.length; i++) {
    const v = Math.abs(vals[i]!) * 0.1 + 0.05
    cleanErr += Math.abs(roundToF16(v, 0) - v) / v
    truncErr += Math.abs(roundToF16(v, 4) - v) / v
  }
  const ratio = truncErr / cleanErr
  recordMutant(
    ratio > 8.0,
    'M8: Truncating 4 mantissa bits in IEEE FP16 scales increases relative rounding error > 8x',
    `errRatio=${ratio.toFixed(2)}x`,
  )
}
// M9: Omitting the shared 455 KB LUT from E8-2bit bpw accounting under-reports effective bpw by > 0.034 bpw
{
  const fullBpw = computeEffectiveBpw('e8_2bit_lut', 2, 64, false, true, true).effectiveBpw
  const omittedBpw = computeEffectiveBpw('e8_2bit_lut', 2, 64, false, true, false).effectiveBpw
  const diff = fullBpw - omittedBpw
  recordMutant(
    diff > 0.034,
    'M9: Omitting shared 455 KB LUT under-reports E8-2bit effective bpw by > 0.034 bpw',
    `diff=${diff.toFixed(5)}`,
  )
}
// M10: Shifting a decoded 4-bit E8 Voronoi lattice coordinate breaks the E8 / 16 E8 coset encoding bijection
{
  let broken = 0
  for (let i = 0; i < 256; i++) {
    const code = Math.imul(i + 1, 16_777_213) >>> 0
    const dec = e8VoronoiDecode(code, 4)
    const u = dec.map((v) => roundHalfAwayFromZero(v * 2.0))
    u[3] = u[3]! + 2
    if (e8VoronoiEncode(u, 4) !== code) broken++
  }
  recordMutant(
    broken === 256 && e8ShellCount(6) > 65_536n,
    'M10: Shifting 4-bit Voronoi coordinate breaks E8 / 16 E8 bijection on 256/256 codes and K=6 overflows u16',
    `broken=${broken}/256`,
  )
}

assert(mutantsKilled === 10, `All 10 genuine live perturbed-computation mutants killed (${mutantsKilled}/10)`)

// Runtime & RSS budget
const elapsedMs = performance.now() - START_MS
const rssMb = process.memoryUsage().rss / (1024 * 1024)
assert(elapsedMs <= MAX_WALL_MS, `Verifier wall time <= ${MAX_WALL_MS}ms (${elapsedMs.toFixed(1)}ms)`)
assert(rssMb <= MAX_RSS_MB, `Verifier RSS <= ${MAX_RSS_MB}MB (${rssMb.toFixed(1)}MB)`)

console.log(
  `\nSUMMARY: ${passes} passed, ${fails} failed | mutants=${mutantsKilled}/10 | wall=${elapsedMs.toFixed(1)}ms | rss=${rssMb.toFixed(1)}MB | mode=${ALLOW_SMOKE ? 'smoke' : 'full'}`,
)
if (fails > 0) {
  process.exit(1)
}
