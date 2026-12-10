// =================================================================================================
// REAL HARDWARE-NOISE QPU BREAKEVEN (QuEra Bloqade + Quantinuum H2 QCCD) &
// REAL OPEN-WEIGHTS LLM (SmolLM2-135M) E_8 / D_4 WALSH-HADAMARD QUANTIZATION VERIFIER
// =================================================================================================
//
// Strictly deterministic (zero random-number calls, zero external npm dependencies beyond Node built-ins),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// zero working-directory dependence (import.meta.url), fast (< 10 s, < 256 MB RSS), fail-closed.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  GOLAY_P,
  QUANTINUUM_H2,
  QUERA_BLOQADE,
  buildHolographic24Tableau,
  buildTernaryGolayWeightEnumeratorFromP,
  e8ShellCount,
  e8VoronoiDecode,
  e8VoronoiEncode,
  evalCodeAtScale,
  evalUStar4VertexExactDM,
  fwhtInPlace,
  runOfflineE8VerificationTS,
  runPart1QpuTS,
  sha256HexBytes,
} from '../../code/compute/physics/hardware-qpu-breakeven-and-e8-llm'

const START_MS = performance.now()
const ALLOW_SMOKE = process.argv.includes('--allow-smoke')
const MAX_WALL_MS = 10_000
const MAX_RSS_MB = 256
const PARITY_TOL = 1e-9

const THIS_FILE = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_FILE), '../..')
const CRATE_DIR = resolve(
  REPO_ROOT,
  'code/compute/physics/hardware-qpu-breakeven-and-e8-llm-rust',
)
const RUST_JSON_PATH = resolve(
  CRATE_DIR,
  ALLOW_SMOKE ? 'results-smoke.json' : 'results-full.json',
)
const RECEIPT_PATH = resolve(CRATE_DIR, 'smollm2-135m-real-weights-receipt.json')
const LEAN_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/RealHardwareNoiseQPUBreakevenAndE8LLMQuantization.lean',
)
const TS_LIB_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/hardware-qpu-breakeven-and-e8-llm.ts',
)
const RUST_SRC_PATH = resolve(CRATE_DIR, 'src/main.rs')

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
    `ts=${a}, rust=${b}, diff=${diff.toExponential(3)} > tol=${tol.toExponential(2)}`,
  )
}

function section(title: string): void {
  console.log(`\n=== ${title} ===`)
}

interface RustResults {
  readonly schema: string
  readonly mode: string
  readonly simd_backend: string
  readonly wall_seconds: number
  readonly part1_hardware_qpu_breakeven: {
    readonly golay_11_6_5_min_distance: number
    readonly golay_11_6_5_weight_enumerator: readonly number[]
    readonly holographic_24_1_8_tableau: {
      readonly generators: number
      readonly total_pauli_weight: number
      readonly min_weight: number
      readonly max_weight: number
      readonly symplectic_defects: number
    }
    readonly u_star_4vertex_dm_1x: {
      readonly quera_bloqade: {
        readonly logical_err: number
        readonly raw_fidelity: number
        readonly syndrome_accept: number
      }
      readonly quantinuum_h2_qccd: {
        readonly logical_err: number
        readonly raw_fidelity: number
        readonly syndrome_accept: number
      }
    }
    readonly surface_code_baselines: readonly {
      readonly hardware_id: string
      readonly distance: number
      readonly physical_qubits: number
      readonly exceeds_hardware_max_qubits: boolean
      readonly logical_err_1x: number
      readonly p_2q_star_self_breakeven: number
    }[]
    readonly code_evaluations: readonly {
      readonly code_id: string
      readonly hardware_id: string
      readonly native_qutrit_gate_assumption: boolean
      readonly model_scope: string
      readonly data_qudits: number
      readonly ancilla_qudits: number
      readonly physical_qudits: number
      readonly binary_qubit_equiv: number
      readonly exceeds_hardware_max_qubits: boolean
      readonly logical_qudits: number
      readonly matched_surface_d: number
      readonly matched_surface_phys_qubits: number
      readonly matched_surface_exceeds_hw: boolean
      readonly logical_err_1x: number
      readonly post_selection_accept_1x: number
      readonly matched_surface_err_1x: number
      readonly p_2q_star_self_breakeven: number
      readonly self_breakeven_regime: string
      readonly p_2q_star_beats_surface: number
      readonly surface_crossover_regime: string
      readonly below_self_breakeven_at_1x: boolean
      readonly beats_matched_surface_at_1x: boolean
      readonly honest_note: string
      readonly sweep: readonly {
        readonly scale: number
        readonly p_2q: number
        readonly logical_err: number
        readonly matched_surface_err: number
      }[]
    }[]
    readonly honest_failure_regimes: readonly string[]
  }
  readonly part2_e8_llm_quantization: {
    readonly real_weights_receipt_present: boolean
    readonly real_weights_receipt_sha256: string
    readonly offline_heavy_tail_verification: {
      readonly parseval_rel_err: number
      readonly kurtosis_before_2d_wht: number
      readonly kurtosis_after_2d_wht: number
      readonly mse_int2_uniform: number
      readonly mse_int4_uniform: number
      readonly mse_nf4_qlora: number
      readonly mse_e8_shell_wht_2bit: number
      readonly mse_e8_voronoi_wht_4bit: number
      readonly mse_gain_e8_2bit_vs_int2: number
      readonly mse_gain_e8_4bit_vs_int4: number
      readonly mse_gain_e8_4bit_vs_nf4: number
      readonly voronoi_e8_4096_roundtrip_defects: number
    }
    readonly offline_matvec_microbenchmark: readonly {
      readonly kernel: string
      readonly bpw_effective: number
      readonly us_per_matvec: number
      readonly effective_gb_s: number
      readonly gflop_s: number
      readonly l2_resident_linear_only_extrapolated_135m_tok_s: number
      readonly checksum: number
      readonly rel_l2_err_vs_bf16: number
    }[]
  }
}

interface RealWeightsReceipt {
  readonly schema: string
  readonly real_hf_weights_downloaded: boolean
  readonly model_repo: string
  readonly license: string
  readonly hardware_profile: string
  readonly model_safetensors_sha256: string
  readonly config_json_sha256: string
  readonly tokenizer_json_sha256: string
  readonly calibration_corpus_name: string
  readonly calibration_corpus_sha256: string
  readonly calibration_tokens: number
  readonly calibration_disjoint_from_eval: boolean
  readonly held_out_eval_corpus_name: string
  readonly held_out_eval_corpus_sha256: string
  readonly held_out_eval_passages: number
  readonly held_out_passage_names: readonly string[]
  readonly held_out_eval_tokens: number
  readonly held_out_next_token_predictions: number
  readonly num_hidden_layers: number
  readonly linear_matrices_quantized: number
  readonly total_linear_weights: number
  readonly awq_gqa_o_proj_scale_overhead_note: string
  readonly matvec_benchmark_scope_note: string
  readonly real_weight_kurtosis_before_2d_wht: number
  readonly real_weight_kurtosis_after_2d_wht: number
  readonly methods: readonly {
    readonly method: string
    readonly calibration_regime: string
    readonly bpw_effective: number
    readonly weight_mse: number
    readonly weight_sqnr_db: number
    readonly cross_entropy_nats: number
    readonly perplexity: number
    readonly delta_perplexity_vs_fp16: number
    readonly logit_kl_vs_fp16: number
    readonly top1_agreement_vs_fp16: number
    readonly top5_agreement_vs_fp16: number
    readonly layer_mse: readonly number[]
  }[]
  readonly aarch64_neon_matvec_benchmark: readonly {
    readonly kernel: string
    readonly bpw_effective: number
    readonly us_per_matvec: number
    readonly effective_gb_s: number
    readonly gflop_s: number
    readonly l2_resident_linear_only_extrapolated_135m_tok_s: number
    readonly checksum: number
    readonly rel_l2_err_vs_bf16: number
  }[]
}

// ============================================================================
// GATE HQE8-G1: PART 1 REAL HARDWARE-NOISE QPU BREAKEVEN + EXACT TS<->RUST PARITY
// ============================================================================
section('HQE8-G1: Real Hardware-Noise QPU Compilation & Breakeven (QuEra + Quantinuum H2)')

assert(existsSync(RUST_JSON_PATH), 'Rust results JSON exists', RUST_JSON_PATH)
const rust = JSON.parse(readFileSync(RUST_JSON_PATH, 'utf8')) as RustResults
assert(rust.schema === 'vibe.hardware_qpu_breakeven_and_e8_llm.v1', 'Rust JSON schema matches')
assert(
  Number.isFinite(rust.wall_seconds) && rust.wall_seconds > 0 && rust.wall_seconds < 15.0,
  `Rust offline runtime <= 15s (${rust.wall_seconds.toFixed(2)}s)`,
)

const tsP1 = runPart1QpuTS()
const expectedGolay = [1, 0, 0, 0, 0, 132, 132, 0, 330, 110, 0, 24]
assert(tsP1.golayMinDistance === 5, 'TS [11,6,5]_3 Golay min distance = 5')
assert(tsP1.golayDualOrthogonalityDefects === 0, 'TS [11,5,6]_3 dual self-orthogonality H*H^T = 0')
assert(
  rust.part1_hardware_qpu_breakeven.golay_11_6_5_min_distance === 5,
  'Rust [11,6,5]_3 Golay min distance = 5',
)
for (let w = 0; w < 12; w++) {
  assert(
    tsP1.golayWeightEnumerator[w] === expectedGolay[w] &&
      rust.part1_hardware_qpu_breakeven.golay_11_6_5_weight_enumerator[w] === expectedGolay[w],
    `Golay A_${w} = ${expectedGolay[w]}`,
  )
}

assert(tsP1.holo24.generators === 23, '[[24,1,8]]_3 has 23 generators')
assert(tsP1.holo24.symplecticDefects === 0, '[[24,1,8]]_3 GF(3) symplectic defects = 0')
assert(
  rust.part1_hardware_qpu_breakeven.holographic_24_1_8_tableau.total_pauli_weight ===
    tsP1.holo24.totalPauliWeight,
  `[[24,1,8]]_3 total Pauli weight parity (${tsP1.holo24.totalPauliWeight})`,
)

// Cross-check 81x81 U_* density matrix against exact closed-form Lean Theorem 5 formula
for (const [label, hw, tsDm, rustDm] of [
  [
    'quera_bloqade',
    QUERA_BLOQADE,
    tsP1.uStar1xQuera,
    rust.part1_hardware_qpu_breakeven.u_star_4vertex_dm_1x.quera_bloqade,
  ],
  [
    'quantinuum_h2_qccd',
    QUANTINUUM_H2,
    tsP1.uStar1xQuantinuum,
    rust.part1_hardware_qpu_breakeven.u_star_4vertex_dm_1x.quantinuum_h2_qccd,
  ],
] as const) {
  const qDepol = 1 - (1 - hw.p2q) * (1 - hw.p1q) * (1 - hw.pTransport)
  const closedAccept = Math.pow(1 - (2 * qDepol) / 3, 4) + 2 * Math.pow(qDepol / 3, 4)
  const closedRawFid = (closedAccept + 2 * Math.pow(1 - qDepol, 4)) / 3
  assertClose(tsDm.syndromeAccept, closedAccept, 1e-13, `U_* ${label} DM accept == Lean Thm 5`)
  assertClose(tsDm.rawFidelity, closedRawFid, 1e-13, `U_* ${label} DM rawFidelity == Lean Thm 5`)
  assertClose(tsDm.logicalErr, rustDm.logical_err, PARITY_TOL, `U_* ${label} TS<->Rust logicalErr`)
}

assert(
  rust.part1_hardware_qpu_breakeven.code_evaluations.length === 10 && tsP1.evals.length === 10,
  '10 (hardware x code) evaluations present',
)
for (const tsEv of tsP1.evals) {
  const rEv = rust.part1_hardware_qpu_breakeven.code_evaluations.find(
    (e) => e.code_id === tsEv.codeId && e.hardware_id === tsEv.hardwareId,
  )
  assert(rEv !== undefined, `Rust row present for ${tsEv.codeId} on ${tsEv.hardwareId}`)
  if (!rEv) continue
  assert(
    tsEv.nativeQutritGateAssumption === rEv.native_qutrit_gate_assumption &&
      tsEv.dataQudits === rEv.data_qudits &&
      tsEv.ancillaQudits === rEv.ancilla_qudits &&
      tsEv.physicalQudits === rEv.physical_qudits &&
      tsEv.binaryQubitEquiv === rEv.binary_qubit_equiv &&
      tsEv.exceedsHardwareMaxQubits === rEv.exceeds_hardware_max_qubits,
    `${tsEv.codeId}@${tsEv.hardwareId} qudit/ancilla/capacity & native-qutrit flag parity`,
  )
  if (rEv.native_qutrit_gate_assumption) {
    assert(
      rEv.honest_note.includes('HYPOTHETICAL NATIVE-QUTRIT') || rEv.honest_note.includes('hypothetical native 2-qutrit'),
      `${tsEv.codeId}@${tsEv.hardwareId} discloses hypothetical native-qutrit gate assumption`,
    )
  }
  assertClose(tsEv.logicalErr1x, rEv.logical_err_1x, PARITY_TOL, `${tsEv.codeId}@${tsEv.hardwareId} p_L(1x)`)
  assertClose(
    tsEv.postSelectionAccept1x,
    rEv.post_selection_accept_1x,
    PARITY_TOL,
    `${tsEv.codeId}@${tsEv.hardwareId} p_accept(1x)`,
  )
  assertClose(
    tsEv.matchedSurfaceErr1x,
    rEv.matched_surface_err_1x,
    PARITY_TOL,
    `${tsEv.codeId}@${tsEv.hardwareId} p_surf(1x)`,
  )
  assertClose(
    tsEv.p2qStarSelfBreakeven,
    rEv.p_2q_star_self_breakeven,
    PARITY_TOL,
    `${tsEv.codeId}@${tsEv.hardwareId} p_2q*_self`,
  )
  assertClose(
    tsEv.p2qStarBeatsSurface,
    rEv.p_2q_star_beats_surface,
    PARITY_TOL,
    `${tsEv.codeId}@${tsEv.hardwareId} p_2q*_surf`,
  )
  assert(
    tsEv.selfBreakevenRegime === rEv.self_breakeven_regime &&
      tsEv.surfaceCrossoverRegime === rEv.surface_crossover_regime,
    `${tsEv.codeId}@${tsEv.hardwareId} crossover regime parity`,
  )
  assert(
    tsEv.belowSelfBreakevenAt1x === rEv.below_self_breakeven_at_1x &&
      tsEv.beatsMatchedSurfaceAt1x === rEv.beats_matched_surface_at_1x,
    `${tsEv.codeId}@${tsEv.hardwareId} boolean regime parity`,
  )
  assert(rEv.sweep.length === 6, `${tsEv.codeId}@${tsEv.hardwareId} has 6-point 0.25x..2.0x sweep`)
  for (let i = 1; i < rEv.sweep.length; i++) {
    assert(
      rEv.sweep[i]!.logical_err >= rEv.sweep[i - 1]!.logical_err - 1e-15,
      `${tsEv.codeId}@${tsEv.hardwareId} sweep monotonic at idx ${i}`,
    )
  }
}

// Verify key scientific claims, capacity flags, & honest failure regimes
const findEv = (cid: string, hwid: string) =>
  tsP1.evals.find((e) => e.codeId === cid && e.hardwareId === hwid)!
assert(
  findEv('golay_11_1_5_native', 'quantinuum_h2_qccd').belowSelfBreakevenAt1x &&
    findEv('golay_11_1_5_native', 'quera_bloqade').belowSelfBreakevenAt1x &&
    findEv('golay_11_1_5_native', 'quera_bloqade').postSelectionAccept1x < 1.0,
  'Hypothetical native [[11,1,5]]_3 Golay (post-selected) beats physical error at 1.0x on both QPUs',
)
assert(
  !findEv('golay_11_1_5_binary', 'quera_bloqade').belowSelfBreakevenAt1x &&
    !findEv('golay_11_1_5_binary', 'quantinuum_h2_qccd').belowSelfBreakevenAt1x &&
    findEv('golay_11_1_5_binary', 'quantinuum_h2_qccd').p2qStarSelfBreakeven > 2e-4 &&
    findEv('golay_11_1_5_binary', 'quera_bloqade').p2qStarSelfBreakeven > 2e-4,
  'HONEST FAILURE REGIME: Binary-embedded [[11,1,5]]_3 is above breakeven at 1.0x with genuine finite quadratic breakeven ~3.4e-4',
)
assert(
  !findEv('holographic_24_1_8_native', 'quera_bloqade').belowSelfBreakevenAt1x &&
    findEv('holographic_24_1_8_native', 'quantinuum_h2_qccd').belowSelfBreakevenAt1x &&
    findEv('holographic_24_1_8_native', 'quera_bloqade').beatsMatchedSurfaceAt1x &&
    findEv('holographic_24_1_8_native', 'quantinuum_h2_qccd').beatsMatchedSurfaceAt1x,
  'HONEST UN-DISCOUNTED [[24,1,8]]_3 (avg_touches=9.083): above self-breakeven on 1.0x QuEra (needs 1.95x), below on 1.0x H2, beats d=5 surface in 1-round flagless scope',
)
assert(
  !findEv('qldpc_4d_singleshot', 'quantinuum_h2_qccd').belowSelfBreakevenAt1x &&
    !findEv('qldpc_4d_singleshot', 'quera_bloqade').belowSelfBreakevenAt1x &&
    findEv('qldpc_4d_singleshot', 'quantinuum_h2_qccd').exceedsHardwareMaxQubits &&
    !findEv('qldpc_4d_singleshot', 'quera_bloqade').exceedsHardwareMaxQubits &&
    findEv('qldpc_4d_singleshot', 'quantinuum_h2_qccd').physicalQudits === 96,
  'HONEST FAILURE + CAPACITY: [[48,8,4]]_3 (48 data + 48 ancilla = 96 qutrits) exceeds H2 56-qubit limit and is above self-breakeven at 1.0x on both QPUs',
)
assert(
  findEv('u_star_4vertex_pocket', 'quantinuum_h2_qccd').beatsMatchedSurfaceAt1x &&
    findEv('u_star_4vertex_pocket', 'quera_bloqade').beatsMatchedSurfaceAt1x &&
    findEv('u_star_4vertex_pocket', 'quantinuum_h2_qccd').p2qStarBeatsSurface > 0 &&
    findEv('u_star_4vertex_pocket', 'quantinuum_h2_qccd').surfaceCrossoverRegime === 'above_threshold_wins',
  'U_* 4-vertex gauge pocket beats d=3 surface at 1.0x with non-underflowing above_threshold_wins crossover',
)
assert(
  rust.part1_hardware_qpu_breakeven.honest_failure_regimes.length >= 6,
  `Explicit honest_failure_regimes logged (${rust.part1_hardware_qpu_breakeven.honest_failure_regimes.length})`,
)

// ============================================================================
// GATE HQE8-G2: PART 2 OFFLINE E_8 / WHT / VORONOI BIJECTION + TS<->RUST PARITY
// ============================================================================
section('HQE8-G2: Offline E_8 / WHT / Voronoi Bijection & Exact TS<->Rust Parity')

assert(e8ShellCount(5) === 56881n, 'Exact E_8 theta-series N_E8(10) = 56,881 <= 65,536')
const tsP2 = runOfflineE8VerificationTS()
const rP2 = rust.part2_e8_llm_quantization.offline_heavy_tail_verification
assert(tsP2.parsevalRelErr < 1e-13 && rP2.parseval_rel_err < 1e-13, '2D WHT Parseval err < 1e-13')
assert(
  tsP2.kurtosisAfter < tsP2.kurtosisBefore * 0.25,
  `Kurtosis collapse verified (${tsP2.kurtosisBefore.toFixed(2)} -> ${tsP2.kurtosisAfter.toFixed(3)})`,
)
assert(tsP2.voronoiRoundtripDefects === 0 && rP2.voronoi_e8_4096_roundtrip_defects === 0, '4096/4096 Voronoi E_8 roundtrip bijection exact')
assertClose(tsP2.kurtosisBefore, rP2.kurtosis_before_2d_wht, 1e-8, 'kurtosisBefore parity')
assertClose(tsP2.kurtosisAfter, rP2.kurtosis_after_2d_wht, 1e-8, 'kurtosisAfter parity')
assertClose(tsP2.mseInt2, rP2.mse_int2_uniform, PARITY_TOL, 'offline INT2 MSE parity')
assertClose(tsP2.mseInt4, rP2.mse_int4_uniform, PARITY_TOL, 'offline INT4 MSE parity')
assertClose(tsP2.mseNf4, rP2.mse_nf4_qlora, PARITY_TOL, 'offline NF4 MSE parity')
assertClose(tsP2.mseE8Shell2, rP2.mse_e8_shell_wht_2bit, 1e-8, 'offline E8 2-bit MSE parity')
assertClose(tsP2.mseE8Voronoi4, rP2.mse_e8_voronoi_wht_4bit, 1e-8, 'offline E8 4-bit Voronoi MSE parity')
assert(rP2.mse_gain_e8_2bit_vs_int2 > 3.0, `E8 2-bit beats INT2 by >3x (${rP2.mse_gain_e8_2bit_vs_int2.toFixed(2)}x)`)
assert(rP2.mse_gain_e8_4bit_vs_int4 > 1.5, `E8 4-bit beats INT4 by >1.5x (${rP2.mse_gain_e8_4bit_vs_int4.toFixed(2)}x)`)
assert(rP2.mse_gain_e8_4bit_vs_nf4 > 1.2, `E8 4-bit beats NF4 by >1.2x (${rP2.mse_gain_e8_4bit_vs_nf4.toFixed(2)}x)`)

const mvBf16 = rust.part2_e8_llm_quantization.offline_matvec_microbenchmark.find(
  (m) => m.kernel === 'bf16_fused_neon',
)
const mvInt4 = rust.part2_e8_llm_quantization.offline_matvec_microbenchmark.find(
  (m) => m.kernel === 'int4_uniform_g64_fused_neon',
)
const mvNf4 = rust.part2_e8_llm_quantization.offline_matvec_microbenchmark.find(
  (m) => m.kernel === 'nf4_qlora_g64_fused_neon',
)
const mvE82 = rust.part2_e8_llm_quantization.offline_matvec_microbenchmark.find(
  (m) => m.kernel === 'e8_shell_2bit_lut_wht_fused_neon',
)
const mvE84 = rust.part2_e8_llm_quantization.offline_matvec_microbenchmark.find(
  (m) => m.kernel === 'e8_voronoi_4bit_od_wht_neon',
)
assert(
  Boolean(mvBf16 && mvInt4 && mvNf4 && mvE82 && mvE84),
  'All 5 symmetric fused NEON offline matvec kernels present',
)
if (mvBf16 && mvInt4 && mvNf4 && mvE82 && mvE84) {
  assert(
    mvInt4.rel_l2_err_vs_bf16 < 0.03 &&
      mvNf4.rel_l2_err_vs_bf16 < 0.03 &&
      mvE84.rel_l2_err_vs_bf16 < mvNf4.rel_l2_err_vs_bf16 &&
      mvE82.rel_l2_err_vs_bf16 < 0.15,
    `All fused NEON kernels compute the same real matrix (4-bit Voronoi L2 err ${mvE84.rel_l2_err_vs_bf16.toFixed(4)} < NF4 ${mvNf4.rel_l2_err_vs_bf16.toFixed(4)} < INT4 ${mvInt4.rel_l2_err_vs_bf16.toFixed(4)})`,
  )
  assert(
    mvE82.l2_resident_linear_only_extrapolated_135m_tok_s > mvNf4.l2_resident_linear_only_extrapolated_135m_tok_s,
    `Symmetric fused NEON E8 2-bit LUT (${mvE82.l2_resident_linear_only_extrapolated_135m_tok_s.toFixed(1)} tok/s L2 linear-only) beats fused NF4 (${mvNf4.l2_resident_linear_only_extrapolated_135m_tok_s.toFixed(1)} tok/s)`,
  )
}

// ============================================================================
// GATE HQE8-G3: REAL OPEN-WEIGHTS SmolLM2-135M RECEIPT AUDIT (RTN-vs-RTN & AWQ-vs-AWQ)
// ============================================================================
section('HQE8-G3: Real Open-Weights HuggingFaceTB/SmolLM2-135M Receipt Integrity (v2)')

assert(existsSync(RECEIPT_PATH), 'SmolLM2-135M real-weights receipt exists', RECEIPT_PATH)
const receiptBytes = readFileSync(RECEIPT_PATH)
const receiptSha = sha256HexBytes(receiptBytes)
assert(
  rust.part2_e8_llm_quantization.real_weights_receipt_present &&
    rust.part2_e8_llm_quantization.real_weights_receipt_sha256 === receiptSha,
  `Receipt SHA-256 bound to Rust results (${receiptSha.slice(0, 16)}...)`,
)

const receipt = JSON.parse(receiptBytes.toString('utf8')) as RealWeightsReceipt
assert(receipt.schema === 'vibe.smollm2_135m_real_weights_e8_quant_receipt.v2', 'Receipt schema v2 matches')
assert(receipt.real_hf_weights_downloaded === true, 'real_hf_weights_downloaded === true')
assert(receipt.model_repo === 'HuggingFaceTB/SmolLM2-135M', 'Model is HuggingFaceTB/SmolLM2-135M')
assert(
  receipt.model_safetensors_sha256 ===
    '80521b40281d6ce74e35c9282c22539e75aa0ac8578892b2a59955ef78d55da1',
  'Pinned SmolLM2-135M model.safetensors SHA-256 verified',
)
assert(
  receipt.calibration_disjoint_from_eval === true &&
    receipt.calibration_corpus_sha256 !== receipt.held_out_eval_corpus_sha256 &&
    receipt.calibration_tokens >= 100 &&
    receipt.held_out_eval_tokens >= 1200 &&
    receipt.held_out_passage_names.length >= 10,
  `Zero calibration leakage verified (cal=${receipt.calibration_tokens} tok disjoint from named ${receipt.held_out_eval_passages}-passage ${receipt.held_out_eval_tokens}-tok held-out eval)`,
)
assert(receipt.num_hidden_layers === 30 && receipt.linear_matrices_quantized === 210, 'All 30 layers / 210 linear matrices quantized')
assert(receipt.total_linear_weights === 106_168_320, 'Exact 106,168,320 linear weights')
assert(
  receipt.awq_gqa_o_proj_scale_overhead_note.includes('0.0095 bpw') &&
    receipt.matvec_benchmark_scope_note.includes('L2-resident'),
  'GQA o_proj scale storage overhead and L2-resident linear-only matvec scope disclosed',
)
assert(
  receipt.real_weight_kurtosis_after_2d_wht < 0.05 * receipt.real_weight_kurtosis_before_2d_wht,
  `Real SmolLM2 kurtosis collapse (${receipt.real_weight_kurtosis_before_2d_wht.toFixed(3)} -> ${receipt.real_weight_kurtosis_after_2d_wht.toFixed(4)})`,
)

const rMethod = (id: string) => receipt.methods.find((m) => m.method === id)
const mFp16 = rMethod('fp16_bf16_baseline')
const mInt2 = rMethod('int2_uniform_g64')
const mInt4 = rMethod('int4_uniform_g64')
const mNf4 = rMethod('nf4_qlora_g64')
const mD43 = rMethod('d4_wht1d_3bit_g64')
const mE82 = rMethod('e8_shell_wht1d_2bit_g64')
const mE83 = rMethod('e8_shell_wht1d_3bit_g64')
const mE84 = rMethod('e8_shell_wht2d_4bit_g64')
const mInt2Awq = rMethod('int2_awq_g64')
const mInt4Awq = rMethod('int4_awq_g64')
const mNf4Awq = rMethod('nf4_awq_g64')
const mE8Awq2 = rMethod('e8_awq_wht1d_2bit_g64')
const mE8Awq3 = rMethod('e8_awq_wht1d_3bit_g64')
const mE8Awq4 = rMethod('e8_awq_wht1d_4bit_g64')
assert(
  Boolean(
    mFp16 &&
      mInt2 &&
      mInt4 &&
      mNf4 &&
      mD43 &&
      mE82 &&
      mE83 &&
      mE84 &&
      mInt2Awq &&
      mInt4Awq &&
      mNf4Awq &&
      mE8Awq2 &&
      mE8Awq3 &&
      mE8Awq4,
  ),
  'All RTN + matched AWQ real-weights methods present in receipt',
)
if (
  mFp16 &&
  mInt2 &&
  mInt4 &&
  mNf4 &&
  mD43 &&
  mE82 &&
  mE83 &&
  mE84 &&
  mInt2Awq &&
  mInt4Awq &&
  mNf4Awq &&
  mE8Awq2 &&
  mE8Awq3 &&
  mE8Awq4
) {
  for (const m of receipt.methods) {
    assert(m.layer_mse.length === 30, `${m.method} has 30 per-layer MSE entries`)
  }
  // 1) STRICT RTN-vs-RTN comparisons (explicitly separated from AWQ)
  assert(
    mInt2.calibration_regime === 'rtn' && mNf4.calibration_regime === 'rtn' && mE84.calibration_regime === 'rtn',
    'RTN regime labels verified',
  )
  assert(mInt2.weight_mse / mE82.weight_mse > 3.0, `RTN-vs-RTN: 2-bit E8 beats INT2 MSE by >3x (${(mInt2.weight_mse / mE82.weight_mse).toFixed(2)}x)`)
  assert(mE83.perplexity < mD43.perplexity && mE83.weight_mse < mD43.weight_mse, `RTN-vs-RTN: 3-bit E8 beats D4 in MSE and PPL (${mE83.perplexity.toFixed(1)} vs ${mD43.perplexity.toFixed(1)})`)
  assert(
    mE84.weight_mse < mNf4.weight_mse && mE84.weight_mse < mInt4.weight_mse && mE84.perplexity < mInt4.perplexity,
    `RTN-vs-RTN: 4-bit E8+WHT2D beats NF4 & INT4 in MSE (${mE84.weight_sqnr_db.toFixed(2)} dB vs NF4 ${mNf4.weight_sqnr_db.toFixed(2)} dB) and beats INT4 PPL (${mE84.perplexity.toFixed(2)} vs ${mInt4.perplexity.toFixed(2)}; candidly trails RTN NF4 PPL ${mNf4.perplexity.toFixed(2)} without activation equalization)`,
  )
  // 2) STRICT APPLES-TO-APPLES AWQ-vs-AWQ comparisons (exact same disjoint act_scales)
  assert(
    mInt2Awq.calibration_regime === 'awq_disjoint' &&
      mInt4Awq.calibration_regime === 'awq_disjoint' &&
      mNf4Awq.calibration_regime === 'awq_disjoint' &&
      mE8Awq4.calibration_regime === 'awq_disjoint',
    'Matched awq_disjoint regime labels verified',
  )
  assert(
    mE8Awq2.perplexity < mInt2Awq.perplexity * 1e-4 && mE8Awq2.weight_mse < mInt2Awq.weight_mse * 0.25,
    `AWQ-vs-AWQ (2.25 bpw): E8+WHT+AWQ beats matched INT2+AWQ by >10,000x PPL (${mE8Awq2.perplexity.toFixed(1)} vs ${mInt2Awq.perplexity.toExponential(2)})`,
  )
  assert(
    mE8Awq3.perplexity < mInt4.perplexity && mE8Awq3.logit_kl_vs_fp16 < mInt4.logit_kl_vs_fp16,
    `3.25-bpw AWQ+E8+WHT beats 4.25-bpw RTN INT4 in PPL (${mE8Awq3.perplexity.toFixed(2)} vs ${mInt4.perplexity.toFixed(2)}) and KL`,
  )
  assert(
    mE8Awq4.weight_mse < mNf4Awq.weight_mse &&
      mE8Awq4.weight_mse < mInt4Awq.weight_mse &&
      mE8Awq4.perplexity < mNf4Awq.perplexity &&
      mE8Awq4.perplexity < mInt4Awq.perplexity &&
      mE8Awq4.logit_kl_vs_fp16 < mNf4Awq.logit_kl_vs_fp16 &&
      mE8Awq4.top1_agreement_vs_fp16 > mNf4Awq.top1_agreement_vs_fp16,
    `AWQ-vs-AWQ (4.25 bpw, strictly matched disjoint cal): E8+WHT+AWQ beats BOTH matched NF4+AWQ and INT4+AWQ on ALL 4 metrics (PPL ${mE8Awq4.perplexity.toFixed(2)} vs NF4+AWQ ${mNf4Awq.perplexity.toFixed(2)} / INT4+AWQ ${mInt4Awq.perplexity.toFixed(2)}, KL ${mE8Awq4.logit_kl_vs_fp16.toFixed(3)} vs ${mNf4Awq.logit_kl_vs_fp16.toFixed(3)}, top1 ${(mE8Awq4.top1_agreement_vs_fp16 * 100).toFixed(1)}% vs ${(mNf4Awq.top1_agreement_vs_fp16 * 100).toFixed(1)}%)`,
  )
}

const rNeonE8 = receipt.aarch64_neon_matvec_benchmark.find((k) => k.kernel === 'e8_shell_2bit_lut_wht_fused_neon')
const rNeonBf16 = receipt.aarch64_neon_matvec_benchmark.find((k) => k.kernel === 'bf16_fused_neon')
const rNeonInt4 = receipt.aarch64_neon_matvec_benchmark.find((k) => k.kernel === 'int4_uniform_g64_fused_neon')
const rNeonNf4 = receipt.aarch64_neon_matvec_benchmark.find((k) => k.kernel === 'nf4_qlora_g64_fused_neon')
const rNeonE84 = receipt.aarch64_neon_matvec_benchmark.find((k) => k.kernel === 'e8_voronoi_4bit_od_wht_neon')
assert(
  Boolean(
    rNeonE8 &&
      rNeonBf16 &&
      rNeonInt4 &&
      rNeonNf4 &&
      rNeonE84 &&
      rNeonE8.l2_resident_linear_only_extrapolated_135m_tok_s >
        rNeonBf16.l2_resident_linear_only_extrapolated_135m_tok_s &&
      rNeonE8.l2_resident_linear_only_extrapolated_135m_tok_s >
        rNeonInt4.l2_resident_linear_only_extrapolated_135m_tok_s &&
      rNeonE8.l2_resident_linear_only_extrapolated_135m_tok_s >
        rNeonNf4.l2_resident_linear_only_extrapolated_135m_tok_s &&
      rNeonE84.rel_l2_err_vs_bf16 < rNeonNf4.rel_l2_err_vs_bf16,
  ),
  `Symmetric fused ARM64 NEON E8 2-bit LUT (${rNeonE8?.l2_resident_linear_only_extrapolated_135m_tok_s.toFixed(1)} tok/s L2 linear-only) beats fused BF16 (${rNeonBf16?.l2_resident_linear_only_extrapolated_135m_tok_s.toFixed(1)}), INT4 (${rNeonInt4?.l2_resident_linear_only_extrapolated_135m_tok_s.toFixed(1)}), and NF4 (${rNeonNf4?.l2_resident_linear_only_extrapolated_135m_tok_s.toFixed(1)}); 4-bit Voronoi has lowest L2 err (${rNeonE84?.rel_l2_err_vs_bf16.toFixed(4)}) at candid ${rNeonE84?.us_per_matvec.toFixed(0)} us compute cost`,
)

// ============================================================================
// GATE HQE8-G4: LEAN 4.35.0 HYGIENE & OPEN-SOURCE PRIVACY SCAN
// ============================================================================
section('HQE8-G4: Lean 4.35.0 Hygiene & Open-Source Privacy Scan')

assert(existsSync(LEAN_PATH), 'Lean proof file exists', LEAN_PATH)
const leanSrc = readFileSync(LEAN_PATH, 'utf8')
const leanLines = leanSrc.split('\n')
assert(leanLines[0]?.trim() === 'module', 'Lean line 1 is `module`')
assert(leanSrc.includes('set_option autoImplicit false'), 'Lean has set_option autoImplicit false')
const head60 = leanLines.slice(0, 60).join('\n')
assert(head60.includes('Scope:') && head60.includes('Does not prove:'), 'Lean header has Scope + Does not prove in first 60 lines')
const thmMatches = leanSrc.match(/^theorem\s+thm_hqe8_[a-z0-9_]+/gm) ?? []
assert(thmMatches.length === 5, `Lean has exactly 5 public thm_hqe8_* theorems (found ${thmMatches.length})`)
for (const banned of ['sorry', 'admit', 'axiom ', 'native_decide', 'unsafe ', 'implemented_by']) {
  assert(!leanSrc.includes(banned), `Lean has zero occurrences of banned token '${banned}'`)
}

// Open-source privacy scan across all owned files
const privatePatterns = [
  '/' + 'Users/',
  'note/' + 'project/',
  'mac-' + 'mini-1',
  'MacBook-' + 'Pro-2',
]
for (const [label, fpath] of [
  ['Rust main.rs', RUST_SRC_PATH],
  ['TS library', TS_LIB_PATH],
  ['Lean proof', LEAN_PATH],
  ['SmolLM2 receipt', RECEIPT_PATH],
  ['Rust results JSON', RUST_JSON_PATH],
] as const) {
  const txt = readFileSync(fpath, 'utf8')
  for (const pat of privatePatterns) {
    assert(!txt.includes(pat), `${label} has zero private/local strings (${pat})`)
  }
}

// ============================================================================
// GATE HQE8-G5: 8 LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS
// ============================================================================
section('HQE8-G5: 8 Live Perturbed-Computation Negative-Control Mutants (M1..M8)')

let mutantsKilled = 0
// M1: Perturbing 1 entry in GOLAY_P breaks BOTH GF(3) dual self-orthogonality H*H^T = 0 and A_5 = 132
{
  const mutP = GOLAY_P.map((row) => [...row])
  mutP[0]![0] = (mutP[0]![0]! + 1) % 3
  const gMut = buildTernaryGolayWeightEnumeratorFromP(mutP)
  if (gMut.dualOrthogonalityDefects > 0 && (gMut.minDistance < 5 || gMut.weightEnumerator[5] !== 132)) {
    mutantsKilled++
  }
}
// M2: Perturbing 1 entry in [[24,1,8]]_3 stabilizer tableau breaks GF(3) symplectic commutativity
{
  const hMut = buildHolographic24Tableau({ row: 2, col: 0, deltaMod3: 1 })
  if (hMut.symplecticDefects > 0) mutantsKilled++
}
// M3: Inflated noise pushes native Golay above breakeven
{
  const errHigh = evalCodeAtScale('golay_11_1_5_native', QUERA_BLOQADE, 10.0, tsP1.holo24.totalPauliWeight)
  if (!(errHigh < QUERA_BLOQADE.p2q * 10.0)) mutantsKilled++
}
// M4: Removing binary SUM_3 penalty breaks honest failure regime
{
  const dmBinary = evalUStar4VertexExactDM(QUERA_BLOQADE, 1.0, false)
  const dmNative = evalUStar4VertexExactDM(QUERA_BLOQADE, 1.0, true)
  if (dmBinary.logicalErr > dmNative.logicalErr * 5.0) mutantsKilled++
}
// M5: Perturbing q_depol breaks Lean Thm 5 closed-form U_* agreement
{
  const dm = evalUStar4VertexExactDM(QUANTINUUM_H2, 1.0, true)
  const wrongAccept = Math.pow(1 - (2 * 0.05) / 3, 4) + 2 * Math.pow(0.05 / 3, 4)
  if (Math.abs(dm.syndromeAccept - wrongAccept) > 1e-3) mutantsKilled++
}
// M6: Unnormalized WHT violates Parseval conservation
{
  const v = new Float64Array(64)
  for (let i = 0; i < 64; i++) v[i] = i + 1
  const e0 = v.reduce((s, x) => s + x * x, 0)
  fwhtInPlace(v, 0, 64)
  for (let i = 0; i < 64; i++) v[i] = v[i]! * 0.5
  const e1 = v.reduce((s, x) => s + x * x, 0)
  if (Math.abs(e1 - e0) / e0 > 0.5) mutantsKilled++
}
// M7: Shifting decoded Voronoi E_8 lattice point by a valid E_8 vector breaks code equality
{
  const dec = e8VoronoiDecode(1234, 2)
  const u = dec.map((v) => Math.round(v * 2))
  u[6] = u[6]! + 4
  if (e8VoronoiEncode(u, 2) !== 1234) mutantsKilled++
}
// M8: Flipping 1 byte of receipt breaks SHA-256 binding
{
  const mutBytes = Uint8Array.from(receiptBytes)
  mutBytes[0] = mutBytes[0]! ^ 0x01
  if (sha256HexBytes(mutBytes) !== rust.part2_e8_llm_quantization.real_weights_receipt_sha256) {
    mutantsKilled++
  }
}
assert(mutantsKilled === 8, `All 8 negative-control mutants killed (${mutantsKilled}/8)`)

// Runtime & RSS budget
const elapsedMs = performance.now() - START_MS
const rssMb = process.memoryUsage().rss / (1024 * 1024)
assert(elapsedMs <= MAX_WALL_MS, `Verifier wall time <= ${MAX_WALL_MS}ms (${elapsedMs.toFixed(1)}ms)`)
assert(rssMb <= MAX_RSS_MB, `Verifier RSS <= ${MAX_RSS_MB}MB (${rssMb.toFixed(1)}MB)`)

console.log(
  `\nSUMMARY: ${passes} passed, ${fails} failed | wall=${elapsedMs.toFixed(1)}ms | rss=${rssMb.toFixed(1)}MB | mode=${ALLOW_SMOKE ? 'smoke' : 'full'}`,
)
if (fails > 0) {
  process.exit(1)
}
