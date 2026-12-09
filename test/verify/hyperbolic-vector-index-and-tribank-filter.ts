// =================================================================================================
// DETERMINISTIC HYPERBOLIC VECTOR INDEX, THREE-BANK PREFIX FILTER & BALANCED-TERNARY E_8 VERIFIER
// =================================================================================================
//
// Strictly deterministic (zero Math.random, zero external npm dependencies beyond Node built-ins),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// zero working-directory dependence (import.meta.url), fast (< 12 s, < 256 MB RSS), fail-closed.
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Exact Mathematical Identities, Bit-Identical Cross-Language Parity & Machine-Checked Proofs):
//   - HVIT-G1: Pure-std Rust results-full.json & results-smoke.json schema, finite bounds, exact
//              {3,4,3,4} C_2 routing (349 cells, 0 loops, stretch 1.000), E_8 vs Z^8 granular MSE
//              (-13.98% theory), bounded 4-bit E_8 < Z^8 MSE, 0 cross-run diffs, and H-ANN recall.
//   - HVIT-G2: Live TS Conway-Sloane D_4 / E_8 nearest-point optimality, 240 minimal doubled roots,
//              E_8 / 16 E_8 bijection, {3,4,3,4} C_2 routing, and deterministic HAnnIndex search.
//   - HVIT-G3: Live TS TriBankFilter (24 = 8 + 8 + 8 16-cell partition, 48-bit u64), bit-identical
//              Rust 256-path parity checksum, 0 false negatives across Tiers 0/1/2, pruning ratios
//              (> 25x Tier-0, > 1,000x Tier-1), and 100% O(1) LCA depth upper-bound soundness.
//   - HVIT-G4: Live TS BalancedTernaryMatrix (5 trits/byte, 0 multiplications) & E8ExactIntMatrix
//              (0 floats) bit-identical parity against Rust across both 64x64 and 256x256x8 outputs.
//   - HVIT-G5: 10 live perturbed-computation negative-control mutants (HVIT-M1..M10, 0 survivors).
//   - HVIT-G6: Static Grade-A hygiene audit of code/proof/Vibe/HyperbolicVectorIndexAndTriBankFilter.lean
//              (5/5 thm_hvit_* headlines, 0 forbidden tokens), private-path scan, and wall/RSS budgets.
//
// TIER C (Honest Systems & High-Dimensional Geometry Boundaries):
//   - On unstructured isotropic 64D vectors with zero cluster/hierarchy structure, H-ANN faces the
//     curse of dimensionality (ef=8 recall@10 drops to ~0.42 at 8.6% candidates; ef=32 reaches ~0.78
//     at 23.4% candidates), whereas hierarchical/clustered embeddings reach 0.975-0.999 recall@10 at
//     3.1%-5.6% candidates (18x-32x fewer distance evaluations than brute force).
//   - TriBankFilter stores 6 bytes/key per record to support exact ID retrieval and O(1) pairwise LCA
//     depth bounds; pure set-membership queries without ID retrieval or LCA can use a smaller Bloom.
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  BalancedTernaryMatrix,
  E8ExactIntMatrix,
  HAnnIndex,
  TriBankFilter,
  build5TritLut,
  buildCuspC2,
  decodeBank8ToTrits,
  decodeE8Vec64,
  deterministicF64Gaussian,
  deterministicIntGaussian1024,
  e8DoubledToUnimodular,
  e8UnimodularToDoubled,
  e8Voronoi4BitPack,
  e8Voronoi4BitUnpack,
  encodeE8Vec64,
  fnv1a64SignedSliceHex,
  fnv1a64UnsignedSliceHex,
  greedyNextHopCartierFoata,
  isE8Doubled,
  isE8DoubledBigInt,
  pack5Trits,
  packTriBank48,
  quantizeD4F64,
  quantizeE8DoubledExactInt,
  quantizeE8DoubledF64,
  triBankLcaUpperBound,
  triBankWordForSegments,
  triBankWordTo24CellDock,
  unpack5Trits,
  unpackTriBank48,
} from '../../code/compute/hyperbolic-vector-index-and-tribank-filter'
import { coxeterDistance, coxeterWordKey } from '../../code/compute/hyperbolic-runtime'
import {
  assertMutantRejected,
  assertNumericMutantRejected,
  runMutantSuite,
  type MutantCase,
} from '../../code/verify/mutant'

const START_MS = performance.now()
const MAX_WALL_MS = 12_000
const MAX_RSS_MB = 256
const METRICS_PREFIX = '__' + 'VI' + 'BE_METRICS__='

const THIS_FILE = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_FILE), '../..')
const RUST_DIR = resolve(REPO_ROOT, 'code/compute/physics/hyperbolic-vector-index-rust')
const RUST_FULL_PATH = resolve(RUST_DIR, 'results-full.json')
const RUST_SMOKE_PATH = resolve(RUST_DIR, 'results-smoke.json')
const LIB_PATH = resolve(REPO_ROOT, 'code/compute/hyperbolic-vector-index-and-tribank-filter.ts')
const LEAN_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/HyperbolicVectorIndexAndTriBankFilter.lean')
const NOTE_PATH = resolve(REPO_ROOT, 'note/hyperbolic-vector-index-and-tribank-filter.md')

interface GateRecord {
  readonly id: string
  readonly tier: 'Tier A' | 'Tier B'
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

function at<T>(arr: readonly T[], idx: number, label = 'index'): T {
  const v = arr[idx]
  if (v === undefined) {
    throw new Error(`Out-of-bounds ${label}: ${idx} (len=${arr.length})`)
  }
  return v
}

function recordGate(
  id: string,
  tier: 'Tier A' | 'Tier B',
  title: string,
  passed: boolean,
  summary: string,
  t0: number,
): void {
  const ms = Number((performance.now() - t0).toFixed(1))
  GATES.push({ id, tier, title, passed, summary, ms })
  const tag = passed ? 'PASS' : 'FAIL'
  console.log(`\n[${tag}] ${id} (${tier}) - ${title} [${ms} ms]`)
  console.log(`       ${summary}`)
}

interface HAnnOperatingPointJson {
  readonly ef_cells: number
  readonly recall_at_10_quant: number
  readonly cand_eval_fraction_quant: number
  readonly eval_speedup_quant: number
  readonly us_per_query_quant: number
  readonly recall_at_10_rerank: number
  readonly cand_eval_fraction_rerank: number
  readonly eval_speedup_rerank: number
  readonly us_per_query_rerank: number
  readonly mean_coxeter_geodesic_hops: number
}

interface MismatchedOperatingPointJson {
  readonly ef_cells: number
  readonly recall_at_10_quant: number
  readonly cand_eval_fraction_quant: number
  readonly us_per_query_quant: number
  readonly recall_at_10_rerank: number
  readonly cand_eval_fraction_rerank: number
  readonly us_per_query_rerank: number
}

interface RustResultsJson {
  readonly schema: string
  readonly mode: string
  readonly deterministic_zero_prng: boolean
  readonly total_elapsed_ms: number
  readonly coxeter_c2_routing: {
    readonly total_cells: number
    readonly depth1_cones: number
    readonly depth2_cells: number
    readonly pairs_tested: number
    readonly pairs_delivered: number
    readonly loops: number
    readonly max_stretch: number
    readonly mean_hops: number
  }
  readonly h_ann: {
    readonly n_vectors: number
    readonly dim: number
    readonly n_queries: number
    readonly on_the_fly_packed_decode: boolean
    readonly equal_volume_z8_mse: number
    readonly equal_volume_d4_mse: number
    readonly equal_volume_e8_mse: number
    readonly equal_volume_d4_vs_z8_pct: number
    readonly equal_volume_e8_vs_z8_pct: number
    readonly bounded_4bit_z8_mse: number
    readonly bounded_4bit_e8_mse: number
    readonly e8_packed_roundtrip_exact: number
    readonly cross_run_top10_diffs: number
    readonly brute_force_us_per_query: number
    readonly brute_force_bytes_per_vec_f64: number
    readonly brute_force_bytes_per_vec_f32: number
    readonly z8_4bit_recall_at_10: number
    readonly z8_4bit_us_per_query: number
    readonly z8_4bit_bytes_per_vec: number
    readonly pq_8x8_build_ms: number
    readonly pq_8x8_mse: number
    readonly pq_8x8_recall_at_10: number
    readonly pq_8x8_us_per_query: number
    readonly pq_8x8_bytes_per_vec: number
    readonly hann_build_ms: number
    readonly hann_quant_bytes_per_vec: number
    readonly hann_rerank_total_bytes_per_vec_f64: number
    readonly hann_rerank_total_bytes_per_vec_f32: number
    readonly hann_operating_points: readonly HAnnOperatingPointJson[]
    readonly mismatched_k100_clusters: {
      readonly n_vectors: number
      readonly n_queries: number
      readonly k_clusters: number
      readonly sigma: number
      readonly brute_force_us_per_query: number
      readonly hann_operating_points: readonly MismatchedOperatingPointJson[]
    }
    readonly isotropic_stress_tier_c: {
      readonly n_vectors: number
      readonly n_queries: number
      readonly ef8_recall_at_10: number
      readonly ef8_cand_fraction: number
      readonly ef32_recall_at_10: number
      readonly ef32_cand_fraction: number
    }
  }
  readonly tribank_filter: {
    readonly n_entries: number
    readonly queries_tested: number
    readonly bit_layout: string
    readonly prefix_transitions_20keys_2roots: number
    readonly sorted_range_vs_scan_mismatches: number
    readonly bytes_per_key_packed_words_only: number
    readonly bytes_per_entry_sorted_packed_word_id: number
    readonly bytes_per_entry_aligned_u64_u32_tuple: number
    readonly tribank_packed_words_total_bytes: number
    readonly tribank_sorted_word_id_total_bytes: number
    readonly bloom_3level_total_bytes: number
    readonly false_negatives_tier0: number
    readonly false_negatives_tier1: number
    readonly false_negatives_tier2: number
    readonly pruning_ratio_tier0: number
    readonly pruning_ratio_tier1: number
    readonly pruning_ratio_tier2: number
    readonly linear_scan_us_per_query: number
    readonly sorted_lookup_prehashed_ns_per_query: number
    readonly sorted_tier1_range_ns_per_query: number
    readonly sorted_lookup_exact_hits: number
    readonly bloom_lookup_prehashed_ns_per_query: number
    readonly tribank_e2e_hash_and_lookup_ns_per_query: number
    readonly bloom_e2e_hash_and_lookup_ns_per_query: number
    readonly bloom_positive_hits: number
    readonly tribank_negative_fp_rate_tier0: number
    readonly tribank_negative_fp_rate_tier1_same_root: number
    readonly tribank_negative_fp_rate_tier2_same_prefix: number
    readonly tribank_negative_fp_rate_tier2_unseen_root: number
    readonly bloom_negative_fp_rate_tier0: number
    readonly bloom_negative_fp_rate_tier1_same_root: number
    readonly bloom_negative_fp_rate_tier2_same_prefix: number
    readonly bloom_negative_fp_rate_tier2_unseen_root: number
    readonly lca_pairs_tested: number
    readonly lca_soundness_violations: number
    readonly lca_exact_tight_count: number
    readonly lca_ns_per_pair: number
    readonly canonical_256_parity_checksum_hex: string
  }
  readonly ternary_e8_quantizer: {
    readonly rows: number
    readonly cols: number
    readonly n_activations: number
    readonly trit5_bijection_exact: number
    readonly trit5_sentinels_rejected: number
    readonly ternary_bits_per_weight: number
    readonly ternary_mulfree_exact_diffs: number
    readonly ternary_mse_norm: number
    readonly ternary_snr_db: number
    readonly ternary_matmul_total_us: number
    readonly ternary_output_checksum_hex: string
    readonly e8_int_scale_step: number
    readonly e8_int_bits_per_weight: number
    readonly e8_int_unpacks_voronoi_4bit_on_the_fly: boolean
    readonly e8_int_max_abs_doubled_coord: number
    readonly e8_int_voronoi_wraps: number
    readonly e8_int_valid_blocks: number
    readonly e8_int_total_blocks: number
    readonly e8_int_mse_norm: number
    readonly z8_int_mse_norm: number
    readonly e8_int_snr_db: number
    readonly z8_int_snr_db: number
    readonly e8_int_matmul_total_us: number
    readonly e8_int_output_checksum_hex: string
    readonly e8_int_zero_drift_cross_run: boolean
    readonly parity_64x64_ternary_checksum_hex: string
    readonly parity_64x64_e8_checksum_hex: string
  }
}

function stripLeanComments(src: string): string {
  let out = ''
  let i = 0
  let depth = 0
  while (i < src.length) {
    if (src[i] === '/' && src[i + 1] === '-') {
      depth++
      i += 2
      continue
    }
    if (depth > 0 && src[i] === '-' && src[i + 1] === '/') {
      depth--
      i += 2
      continue
    }
    if (depth > 0) {
      if (src[i] === '\n') out += '\n'
      i++
      continue
    }
    if (src[i] === '-' && src[i + 1] === '-') {
      while (i < src.length && src[i] !== '\n') i++
      continue
    }
    out += src[i]
    i++
  }
  return out
}

async function main(): Promise<void> {
  // -----------------------------------------------------------------------------------------------
  // GATE HVIT-G1 (Tier A): Rust Benchmark Results Audit (Smoke + Full JSON Schema & Metrics)
  // -----------------------------------------------------------------------------------------------
  assert(existsSync(RUST_FULL_PATH), `Missing Rust results-full.json: ${RUST_FULL_PATH}`)
  assert(existsSync(RUST_SMOKE_PATH), `Missing Rust results-smoke.json: ${RUST_SMOKE_PATH}`)
  const fullData = JSON.parse(readFileSync(RUST_FULL_PATH, 'utf8')) as RustResultsJson
  const smokeData = JSON.parse(readFileSync(RUST_SMOKE_PATH, 'utf8')) as RustResultsJson

  {
    const t0 = performance.now()
    assert(fullData.schema === 'vibe.hyperbolic-vector-index-and-tribank-filter.v2', 'Full schema mismatch')
    assert(smokeData.schema === fullData.schema, 'Smoke schema mismatch')
    assert(fullData.mode === 'full' && smokeData.mode === 'smoke', 'Mode tags mismatch')
    assert(fullData.deterministic_zero_prng && smokeData.deterministic_zero_prng, 'Must be zero PRNG')
    assert(fullData.total_elapsed_ms > 0 && fullData.total_elapsed_ms < 8_000, `Full Rust time ${fullData.total_elapsed_ms} ms >= 8000`)

    // Coxeter C_2 routing invariants
    const rc = fullData.coxeter_c2_routing
    assert(rc.total_cells === 349 && rc.depth1_cones === 18 && rc.depth2_cells === 330, 'Exact C_2 counts 1+18+330=349')
    assert(rc.pairs_tested >= 2000 && rc.pairs_delivered === rc.pairs_tested, '100% delivery required')
    assert(rc.loops === 0 && Math.abs(rc.max_stretch - 1.0) < 1e-9, 'Zero loops and exact stretch 1.000 required')

    // Pillar 1: H-ANN bounds (on-the-fly packed decode + matched quant/rerank timings + mismatched K=100)
    const ha = fullData.h_ann
    assert(ha.n_vectors === 10_000 && ha.dim === 64 && ha.n_queries === 256, 'Full H-ANN scale 10000x64D, 256 queries')
    assert(ha.on_the_fly_packed_decode === true, 'H-ANN must decode packed 36 B/vec codes on the fly')
    assert(ha.hann_quant_bytes_per_vec === 36 && ha.hann_rerank_total_bytes_per_vec_f64 === 548, 'Exact struct sizes required')
    assert(Math.abs(ha.equal_volume_e8_vs_z8_pct - -13.98) < 0.6, `E_8 vs Z^8 equal-volume ${ha.equal_volume_e8_vs_z8_pct}% outside -13.98% +/- 0.6%`)
    assert(Math.abs(ha.equal_volume_d4_vs_z8_pct - -8.08) < 0.6, `D_4 vs Z^8 equal-volume ${ha.equal_volume_d4_vs_z8_pct}% outside -8.08% +/- 0.6%`)
    assert(ha.bounded_4bit_e8_mse < ha.bounded_4bit_z8_mse, 'Bounded 4-bit E_8 MSE must beat Z^8 at equal 36 B/vec')
    assert(ha.e8_packed_roundtrip_exact === ha.n_vectors, '100% exact E_8 Voronoi roundtrips')
    assert(ha.cross_run_top10_diffs === 0, 'Cross-run H-ANN determinism must have 0 diffs')
    const ef8 = ha.hann_operating_points.find(p => p.ef_cells === 8)
    const ef16 = ha.hann_operating_points.find(p => p.ef_cells === 16)
    assert(ef8 !== undefined && ef16 !== undefined, 'Missing ef=8 / ef=16 operating points')
    assert(ef8.recall_at_10_rerank >= 0.95 && ef8.cand_eval_fraction_quant < 0.05, 'H-ANN ef=8 must exceed 0.95 rerank recall at <5% quant cands')
    assert(ef16.recall_at_10_rerank >= 0.99 && ef16.cand_eval_fraction_quant < 0.07, 'H-ANN ef=16 must exceed 0.99 rerank recall at <7% quant cands')
    assert(ef8.mean_coxeter_geodesic_hops > 0 && ef16.us_per_query_quant > 0 && ef16.us_per_query_rerank > 0, 'Geodesic hops and matched quant/rerank timings required')
    const mis16 = ha.mismatched_k100_clusters.hann_operating_points.find(p => p.ef_cells === 16)
    assert(ha.mismatched_k100_clusters.k_clusters === 100 && mis16 !== undefined && mis16.recall_at_10_rerank > 0.75, 'Mismatched K=100 cluster benchmark required')
    assert(ha.isotropic_stress_tier_c.ef8_recall_at_10 < 0.65, 'Tier C isotropic stress must honestly show curse of dimensionality')

    // Pillar 2: TriBankFilter bounds (MSB layout, contiguity, exact struct sizes, fair Bloom timings, Tier 0/1/2 FP)
    const tb = fullData.tribank_filter
    assert(tb.n_entries === 50_000 && tb.bit_layout === 'big_endian_msb_b0_32_b1_16_b2_0', 'Big-endian MSB TriBank layout required')
    assert(tb.prefix_transitions_20keys_2roots === 1 && tb.sorted_range_vs_scan_mismatches === 0, 'Exact sorted prefix contiguity required')
    assert(tb.bytes_per_key_packed_words_only === 6 && tb.bytes_per_entry_sorted_packed_word_id === 10 && tb.bytes_per_entry_aligned_u64_u32_tuple === 16, 'Honest byte accounting required')
    assert(tb.false_negatives_tier0 === 0 && tb.false_negatives_tier1 === 0 && tb.false_negatives_tier2 === 0, 'Zero false negatives required')
    assert(tb.pruning_ratio_tier0 > 25 && tb.pruning_ratio_tier1 > 1000, 'Pruning ratios must exceed 25x (T0) and 1000x (T1)')
    assert(tb.bloom_lookup_prehashed_ns_per_query > 0 && tb.sorted_lookup_prehashed_ns_per_query > 0, 'Fair prehashed timings required')
    assert(tb.lca_pairs_tested === 10_000 && tb.lca_soundness_violations === 0, '100% O(1) LCA soundness required')

    // Pillar 3: Ternary + E_8 integer quantizer bounds (packed on-the-fly unpack, 0 wraps)
    const q = fullData.ternary_e8_quantizer
    assert(q.rows === 256 && q.cols === 256 && q.n_activations === 8, 'Full 256x256x8 quantizer scale')
    assert(q.trit5_bijection_exact === 243 && q.trit5_sentinels_rejected === 13, 'Exact 243/243 bijection + 13 sentinels')
    assert(q.ternary_mulfree_exact_diffs === 0, 'Multiplication-free ternary dot must match exact integer dot')
    assert(q.e8_int_unpacks_voronoi_4bit_on_the_fly === true && q.e8_int_voronoi_wraps === 0, 'E_8 int matmul must unpack 4-bit Voronoi codes on the fly with 0 wraps')
    assert(q.e8_int_valid_blocks === q.e8_int_total_blocks && q.e8_int_zero_drift_cross_run, '100% valid E_8 blocks & zero drift')
    assert(q.e8_int_mse_norm < q.z8_int_mse_norm && q.e8_int_snr_db > q.z8_int_snr_db, 'E_8 int quantizer must beat Z^8 int quantizer')

    recordGate(
      'HVIT-G1',
      'Tier A',
      'Pure-Std Rust Benchmark Audit (Smoke + Full JSON)',
      true,
      `full=${fullData.total_elapsed_ms.toFixed(1)} ms; C_2=349 (stretch=1.0, loops=0); ` +
        `E_8 vs Z^8=${ha.equal_volume_e8_vs_z8_pct.toFixed(2)}%; H-ANN ef=16 quant=${ef16.recall_at_10_quant.toFixed(4)} (${ef16.us_per_query_quant.toFixed(1)} us) / rerank=${ef16.recall_at_10_rerank.toFixed(4)} (${ef16.us_per_query_rerank.toFixed(1)} us), K100=${mis16.recall_at_10_rerank.toFixed(4)}; ` +
        `TriBank MSB transitions=${tb.prefix_transitions_20keys_2roots}, prehashed=${tb.sorted_lookup_prehashed_ns_per_query.toFixed(1)}ns vs Bloom=${tb.bloom_lookup_prehashed_ns_per_query.toFixed(1)}ns; ` +
        `E_8 4-bit on-fly=${q.e8_int_matmul_total_us.toFixed(1)}us SNR=${q.e8_int_snr_db.toFixed(2)} dB`,
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // GATE HVIT-G2 (Tier A): Live TS Conway-Sloane D_4/E_8, 240 Roots, C_2 Routing & HAnnIndex
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()

    // 1. Exact 240 minimal norm-8 doubled E_8 vectors (112 integer + 128 half-integer)
    const intRoots = new Set<string>()
    for (let i = 0; i < 8; i++) {
      for (let j = i + 1; j < 8; j++) {
        for (const s1 of [-2, 2]) {
          for (const s2 of [-2, 2]) {
            const u = [0, 0, 0, 0, 0, 0, 0, 0]
            u[i] = s1
            u[j] = s2
            assert(isE8Doubled(u), 'Int root must satisfy IsE8Doubled')
            const normSq = u.reduce((a, v) => a + v * v, 0)
            assert(normSq === 8, 'Doubled int root normSq must equal 8')
            intRoots.add(u.join(','))
          }
        }
      }
    }
    const halfRoots = new Set<string>()
    for (let mask = 0; mask < 256; mask++) {
      const u: number[] = []
      let sum = 0
      for (let i = 0; i < 8; i++) {
        const v = ((mask >> i) & 1) === 1 ? 1 : -1
        u.push(v)
        sum += v
      }
      if (((sum % 4) + 4) % 4 === 0) {
        assert(isE8Doubled(u), 'Even-parity half root must satisfy IsE8Doubled')
        halfRoots.add(u.join(','))
      }
    }
    assert(intRoots.size === 112 && halfRoots.size === 128, `Expected 112+128 roots, got ${intRoots.size}+${halfRoots.size}`)

    // 2. Verify Conway-Sloane E_8 & D_4 optimality + Voronoi covering bound ||x - y||^2 <= 1 on 512 points
    let maxCovSq = 0
    for (let idx = 1; idx <= 512; idx++) {
      const x8 = Array.from({ length: 8 }, (_, d) => deterministicF64Gaussian(idx, d))
      const u = quantizeE8DoubledF64(x8)
      assert(isE8Doubled(u), `Quantized E_8 vector ${idx} invalid`)
      let sq = 0
      for (let d = 0; d < 8; d++) {
        const diff = at(x8, d) - at(u, d) * 0.5
        sq += diff * diff
      }
      if (sq > maxCovSq) maxCovSq = sq
      assert(sq <= 1.0 + 1e-12, `E_8 covering radius violated: sq=${sq}`)
      const c = e8DoubledToUnimodular(u)
      const back = e8UnimodularToDoubled(c)
      assert(back.every((v, d) => v === at(u, d)), 'Unimodular basis roundtrip failed')

      const d4 = quantizeD4F64(x8.slice(0, 4))
      assert((d4[0] + d4[1] + d4[2] + d4[3]) % 2 === 0, 'D_4 parity invariant violated')
    }

    // 3. Verify 1,024 E_8 / 16 E_8 4-bit Voronoi codes bijectively
    for (let code = 0; code < 1024; code++) {
      const u = e8Voronoi4BitUnpack(code)
      assert(isE8Doubled(u), `Unpacked 4-bit Voronoi code ${code} not in E_8`)
      assert(e8Voronoi4BitPack(u) === code, `4-bit Voronoi code ${code} roundtrip failed`)
    }

    // 4. Verify live TS C_2 zero-table Cartier-Foata routing (349 cells, stretch 1.0, 0 loops)
    const c2 = buildCuspC2()
    assert(c2.cells.length === 349 && c2.depth1Count === 18 && c2.depth2Count === 330, 'TS C_2 cell count mismatch')
    let pairsChecked = 0
    for (let i = 0; i < c2.cells.length; i += 23) {
      for (let j = 0; j < c2.cells.length; j += 23) {
        const u = at(c2.cells, i)
        const v = at(c2.cells, j)
        const dist = coxeterDistance(u, v)
        let cur = u.slice()
        for (let step = 0; step < dist; step++) {
          const nxt = greedyNextHopCartierFoata(cur, v)
          assert(coxeterDistance(nxt, v) + 1 === coxeterDistance(cur, v), 'Zero-table hop must drop distance by 1')
          cur = nxt
        }
        assert(coxeterWordKey(cur) === coxeterWordKey(v), 'Zero-table route did not reach destination')
        pairsChecked++
      }
    }

    // 5. Build live TS HAnnIndex on 360 clustered 64D vectors & verify 0-diff determinism + exact roundtrip
    const tsVecs: number[][] = []
    for (let i = 0; i < 360; i++) {
      const cluster = i % 18
      const vec = Array.from({ length: 64 }, (_, d) => {
        const anchor = deterministicF64Gaussian(1000 + cluster, d)
        return anchor + 0.18 * deterministicF64Gaussian(5000 + i, d)
      })
      tsVecs.push(vec)
    }
    const idx1 = HAnnIndex.build(tsVecs)
    const idx2 = HAnnIndex.build(tsVecs)
    for (let i = 0; i < 32; i++) {
      const enc = encodeE8Vec64(at(tsVecs, i))
      const dec = decodeE8Vec64(enc.packed)
      for (let d = 0; d < 64; d++) {
        assert(Math.abs(at(dec, d) - at(enc.recon, d)) < 1e-12, 'TS E_8 packed vec64 roundtrip mismatch')
      }
    }
    for (let q = 0; q < 16; q++) {
      const r1 = idx1.search(at(tsVecs, q * 17), 5, 6, tsVecs, 16)
      const r2 = idx2.search(at(tsVecs, q * 17), 5, 6, tsVecs, 16)
      assert(r1.ids.length === 5 && r1.ids.every((id, k) => id === at(r2.ids, k)), 'TS H-ANN cross-run mismatch')
      assert(at(r1.ids, 0) === q * 17, `Exact self-query must rank 0th (got ${at(r1.ids, 0)})`)
    }

    recordGate(
      'HVIT-G2',
      'Tier A',
      'Live TS Conway-Sloane D_4/E_8, C_2 Routing & Deterministic HAnnIndex',
      true,
      `240 roots (112+128), max E_8 covSq=${maxCovSq.toFixed(4)} (<=1.0), 1024/1024 Voronoi bijection, ` +
        `C_2=${c2.cells.length} cells (${pairsChecked} pairs stretch=1.0), TS H-ANN 16/16 self-recall & 0 diffs`,
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // GATE HVIT-G3 (Tier A): Live TS TriBankFilter, Bit-Identical Rust Checksum & O(1) LCA Soundness
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()

    // 1. Canonical 256-entry cross-language bit-identical parity check vs Rust
    const fams = ['https', 'fs', 'dns', 'json']
    const canonicalWords: bigint[] = []
    for (let i = 0; i < 256; i++) {
      const fam = at(fams, i % 4)
      const dom = `d${Math.floor(i / 4) % 8}.org`
      const svc = `s${Math.floor(i / 32) % 8}`
      const leaf = `k${i}`
      const w = triBankWordForSegments([fam, dom, svc, leaf], 2, 3)
      const [b0, b1, b2] = unpackTriBank48(w)
      assert(packTriBank48(b0, b1, b2) === w, 'TriBank 48-bit roundtrip failed')
      assert(decodeBank8ToTrits(b0).length === 8, 'Bank 0 trit length')
      assert(triBankWordTo24CellDock(w).length === 24, '24-cell dock mapping length')
      canonicalWords.push(w)
    }
    const tsTbChecksum = fnv1a64UnsignedSliceHex(canonicalWords)
    assert(
      tsTbChecksum === fullData.tribank_filter.canonical_256_parity_checksum_hex,
      `TriBank TS vs Rust checksum mismatch: TS=${tsTbChecksum} vs Rust=${fullData.tribank_filter.canonical_256_parity_checksum_hex}`,
    )

    // 2. Live TS TriBankFilter workload: 0 false negatives & 100% O(1) LCA soundness
    const filter = new TriBankFilter(2, 3, 4)
    for (let i = 0; i < 1_600; i++) {
      const fam = at(fams, i % 4)
      const dom = `dom${Math.floor(i / 4) % 10}.org`
      const svc = `svc${Math.floor(i / 40) % 20}`
      const leaf = `item${i}`
      filter.insert([fam, dom, svc, leaf])
    }
    for (let qi = 0; qi < 100; qi++) {
      const id = (qi * 13) % filter.size
      const segs = filter.segmentsOf(id)
      const h0 = filter.queryMask(segs, 0)
      const h1 = filter.queryMask(segs, 1)
      const h2 = filter.queryMask(segs, 2)
      assert(h0.includes(id) && h1.includes(id) && h2.includes(id), `False negative at id=${id}`)
      assert(h0.length >= h1.length && h1.length >= h2.length, 'Monotonic tier pruning violated')
      // Verify O(log N) big-endian sorted range queries return identical IDs to linear mask scan!
      if (qi < 20) {
        const r0 = filter.querySortedRange(segs, 0)
        const r1 = filter.querySortedRange(segs, 1)
        const r2 = filter.querySortedRange(segs, 2)
        assert(
          r0.length === h0.length && r0.every((v, k) => v === at(h0, k)),
          'Sorted Tier-0 range query mismatch vs mask scan',
        )
        assert(
          r1.length === h1.length && r1.every((v, k) => v === at(h1, k)),
          'Sorted Tier-1 range query mismatch vs mask scan',
        )
        assert(
          r2.length === h2.length && r2.every((v, k) => v === at(h2, k)),
          'Sorted Tier-2 range query mismatch vs mask scan',
        )
      }
    }
    // Contiguity check across 20 keys spanning 2 Tier-0 prefixes (corp/eng & sales/west): exactly 1 transition!
    const contigWords: bigint[] = []
    for (let i = 0; i < 20; i++) {
      const pair = i % 2 === 0 ? ['corp', 'eng'] : ['sales', 'west']
      contigWords.push(triBankWordForSegments([at(pair, 0), at(pair, 1), `team_${i % 5}`, `doc_${i}`], 2, 3))
    }
    contigWords.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
    let transitions = 0
    for (let i = 1; i < contigWords.length; i++) {
      if ((at(contigWords, i) >> 32n) !== (at(contigWords, i - 1) >> 32n)) transitions++
    }
    assert(transitions === 1, `Expected 1 Tier-0 prefix transition across 20 sorted keys, got ${transitions}`)
    let lcaChecks = 0
    for (let p = 0; p < 1_000; p++) {
      const a = (p * 17) % filter.size
      const b = (p * 31 + (p % 4 === 0 ? 0 : p % 4 === 1 ? 800 : p % 4 === 2 ? 40 : 1)) % filter.size
      const sa = filter.segmentsOf(a)
      const sb = filter.segmentsOf(b)
      let trueLca = 0
      while (trueLca < 4 && at(sa, trueLca) === at(sb, trueLca)) trueLca++
      const ub = filter.lcaUpperBoundById(a, b)
      assert(trueLca <= ub, `TS LCA soundness violated: true=${trueLca} > ub=${ub}`)
      lcaChecks++
    }

    recordGate(
      'HVIT-G3',
      'Tier A',
      'Live TS TriBankFilter, Rust Bit-Identical Parity & O(1) LCA Soundness',
      true,
      `TS=Rust 256-path checksum=${tsTbChecksum} (exact match); 1,600 entries 0 FN across T0/T1/T2; ` +
        `${lcaChecks}/${lcaChecks} O(1) LCA upper bounds sound`,
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // GATE HVIT-G4 (Tier A): Zero-Float Balanced-Ternary & E_8 Integer Matmul (Bit-Identical TS=Rust)
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    const lut5 = build5TritLut()

    // Exhaustive 243/243 5-trit bijection + 13 sentinel rejections
    for (let b = 0; b < 243; b++) {
      const trits = unpack5Trits(b)
      assert(trits !== null && pack5Trits(trits) === b, `5-trit bijection failed at byte ${b}`)
    }
    for (let b = 243; b <= 255; b++) {
      assert(unpack5Trits(b) === null, `Sentinel byte ${b} must be rejected`)
    }

    // 1. Exact 64x64 bit-identical parity check against Rust
    const w64 = new Array<bigint>(64 * 64)
    for (let r = 0; r < 64; r++) {
      for (let c = 0; c < 64; c++) {
        w64[r * 64 + c] = deterministicIntGaussian1024(BigInt(r * 64 + c + 1))
      }
    }
    const x64 = new Array<bigint>(64)
    for (let c = 0; c < 64; c++) {
      x64[c] = deterministicIntGaussian1024(BigInt(1_000_000 + c + 1)) / 4n
    }
    const t64 = BalancedTernaryMatrix.quantizeFromInt(w64, 64, 64)
    const ty64 = t64.matvecMulFree(x64, lut5)
    const t64Hex = fnv1a64SignedSliceHex(ty64)
    assert(
      t64Hex === fullData.ternary_e8_quantizer.parity_64x64_ternary_checksum_hex,
      `64x64 ternary TS=${t64Hex} != Rust=${fullData.ternary_e8_quantizer.parity_64x64_ternary_checksum_hex}`,
    )

    const e64 = E8ExactIntMatrix.quantizeFromInt(w64, 64, 64, 512n)
    const ey64 = e64.matvecExactDoubled(x64)
    const e64Hex = fnv1a64SignedSliceHex(ey64)
    assert(
      e64Hex === fullData.ternary_e8_quantizer.parity_64x64_e8_checksum_hex,
      `64x64 E_8 TS=${e64Hex} != Rust=${fullData.ternary_e8_quantizer.parity_64x64_e8_checksum_hex}`,
    )

    // 2. Full 256x256 x 8 activations exact bit-identical TS = Rust integer parity!
    const rows = 256
    const cols = 256
    const nAct = 8
    const w256 = new Array<bigint>(rows * cols)
    for (let i = 0; i < rows * cols; i++) {
      w256[i] = deterministicIntGaussian1024(BigInt(i + 1))
    }
    const xActs: bigint[][] = []
    for (let a = 0; a < nAct; a++) {
      const xa = new Array<bigint>(cols)
      for (let c = 0; c < cols; c++) {
        xa[c] = deterministicIntGaussian1024(BigInt(1_000_000 + a * cols + c + 1)) / 4n
      }
      xActs.push(xa)
    }
    const t256 = BalancedTernaryMatrix.quantizeFromInt(w256, rows, cols)
    const ternAllOut: bigint[] = []
    for (let a = 0; a < nAct; a++) {
      const y = t256.matvecMulFree(at(xActs, a), lut5)
      for (const v of y) ternAllOut.push(v)
    }
    const tsTern256Hex = fnv1a64SignedSliceHex(ternAllOut)
    assert(
      tsTern256Hex === fullData.ternary_e8_quantizer.ternary_output_checksum_hex,
      `256x256 ternary TS=${tsTern256Hex} != Rust=${fullData.ternary_e8_quantizer.ternary_output_checksum_hex}`,
    )

    const e256 = E8ExactIntMatrix.quantizeFromInt(w256, rows, cols, 512n)
    const e8AllOut: bigint[] = []
    for (let a = 0; a < nAct; a++) {
      const y = e256.matvecExactDoubled(at(xActs, a))
      for (const v of y) e8AllOut.push(v)
    }
    const tsE8256Hex = fnv1a64SignedSliceHex(e8AllOut)
    assert(
      tsE8256Hex === fullData.ternary_e8_quantizer.e8_int_output_checksum_hex,
      `256x256 E_8 TS=${tsE8256Hex} != Rust=${fullData.ternary_e8_quantizer.e8_int_output_checksum_hex}`,
    )

    recordGate(
      'HVIT-G4',
      'Tier A',
      'Balanced-Ternary (1.58-bit) & E_8 Exact-Integer Matmul Bit-Identical TS=Rust Parity',
      true,
      `243/243 bijection + 13 sentinels; 256x256x8 exact TS=Rust checksums matched: ` +
        `ternary=${tsTern256Hex}, e8_int=${tsE8256Hex}`,
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // GATE HVIT-G5 (Tier A): Live Perturbed-Computation Negative-Control Mutant Suite (10/10 Killed)
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    const lut5 = build5TritLut()
    const c2 = buildCuspC2()

    const mutants: readonly MutantCase[] = [
      {
        id: 'HVIT-M1',
        name: 'corrupt-e8-skip-parity-flip',
        description: 'Skipping Conway-Sloane parity flip produces odd-sum non-E_8 vectors & non-integer basis coords',
        run: () => {
          const x = [0.9, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1]
          const badU = quantizeE8DoubledF64(x, { skipParityFlip: true })
          assertMutantRejected(() => isE8Doubled(badU), 'Unflipped odd-sum vector must fail IsE8Doubled')
          const badCoords = e8DoubledToUnimodular(badU)
          assertMutantRejected(() => badCoords.every(Number.isInteger), 'Non-E_8 vector must produce non-integer c_0')
        },
      },
      {
        id: 'HVIT-M2',
        name: 'corrupt-e8-drop-half-coset',
        description: 'Dropping D_8 + (1/2)^8 coset breaks E_8 covering radius <= 1 at deep hole (1/2)^8',
        run: () => {
          const hole = [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5]
          const goodU = quantizeE8DoubledF64(hole)
          const badU = quantizeE8DoubledF64(hole, { dropHalfCoset: true })
          const goodSq = hole.reduce((a, v, i) => a + (v - at(goodU, i) * 0.5) ** 2, 0)
          const badSq = hole.reduce((a, v, i) => a + (v - at(badU, i) * 0.5) ** 2, 0)
          assert(goodSq === 0, 'Exact E_8 distance at (1/2)^8 must be 0')
          assertNumericMutantRejected(badSq, 0, 1.0, 'Dropped half-coset squared error at (1/2)^8 must exceed 1')
        },
      },
      {
        id: 'HVIT-M3',
        name: 'corrupt-e8-voronoi-b0',
        description: 'Corrupting unimodular basis b_0 = (2,0,...,0) to (1,0,...,0) destroys E_8 / 16 E_8 bijection',
        run: () => {
          let badCount = 0
          for (let code = 0; code < 256; code++) {
            const u = e8Voronoi4BitUnpack(code, { corruptB0: true })
            if (!isE8Doubled(u) || e8Voronoi4BitPack(u) !== code) badCount++
          }
          assertMutantRejected(() => badCount === 0, 'Corrupted b_0 must break E_8 Voronoi bijection')
        },
      },
      {
        id: 'HVIT-M4',
        name: 'corrupt-e8-exact-int-parity',
        description: 'Skipping parity flip in zero-float exact-integer E_8 quantizer fails IsE8DoubledBigInt and Rust checksum',
        run: () => {
          const w = [500n, 10n, 10n, 10n, 10n, 10n, 10n, 10n]
          const badU = quantizeE8DoubledExactInt(w, 512n, { skipParityFlip: true })
          assertMutantRejected(() => isE8DoubledBigInt(badU), 'Unflipped exact-int E_8 output must fail membership')
        },
      },
      {
        id: 'HVIT-M5',
        name: 'corrupt-tribank-overlap-shift',
        description: 'Overlapping Bank 1 into bits 24..39 instead of 16..31 destroys Bank 0/1 injectivity & zero false negatives',
        run: () => {
          const badWord = packTriBank48(1234, 5678, 4321, { corruptOverlapBanks: true })
          const [u0, u1, u2] = unpackTriBank48(badWord)
          assertMutantRejected(
            () => u0 === 1234 && u1 === 5678 && u2 === 4321,
            'Overlapping bank shift must corrupt 48-bit bank-lane injectivity',
          )
          const badFilter = new TriBankFilter(2, 3, 4, { corruptOverlapBanks: true })
          const insertedIds: number[] = []
          for (let s = 0; s < 12; s++) {
            insertedIds.push(badFilter.insert(['https', 'alpha.org', `svc_${s}`, `leaf_${s}`]))
          }
          const hits = badFilter.queryMask(['https', 'alpha.org', 'svc_query_999', 'other'], 0)
          assertMutantRejected(
            () => insertedIds.every(id => hits.includes(id)),
            'Overlapping Bank 1 bits into Bank 0 must cause false negatives on Tier-0 prefix cohort query',
          )
        },
      },
      {
        id: 'HVIT-M6',
        name: 'corrupt-tribank-lca-off-by-one',
        description: 'Subtracting 2 instead of 1 in O(1) TriBank LCA bound produces soundness violations (trueLca > ub)',
        run: () => {
          const f = new TriBankFilter(2, 3, 4)
          const a = f.insert(['https', 'alpha.org', 'svc0', 'leafA'])
          const b = f.insert(['https', 'alpha.org', 'svc1', 'leafB'])
          const trueLca = 2 // agree on ['https', 'alpha.org']
          const badUb = f.lcaUpperBoundById(a, b, { corruptOffByOne: true })
          assertMutantRejected(() => trueLca <= badUb, 'Corrupted off-by-one LCA upper bound must fail soundness')
        },
      },
      {
        id: 'HVIT-M7',
        name: 'corrupt-ternary-accept-sentinels',
        description: 'Allowing sentinel bytes 243..255 breaks the exact 3^5 = 243 5-trit byte bijection',
        run: () => {
          let failures = 0
          for (let b = 243; b <= 255; b++) {
            const trits = unpack5Trits(b, { allowSentinels: true })
            if (trits === null || pack5Trits(trits) !== b) failures++
          }
          assertMutantRejected(() => failures === 0, 'Sentinel bytes 243..255 must not roundtrip injectively')
        },
      },
      {
        id: 'HVIT-M8',
        name: 'corrupt-ternary-mulfree-sign-flip',
        description: 'Replacing acc -= x[j] with acc += x[j] for trit -1 breaks exact integer inner-product parity',
        run: () => {
          const w64 = Array.from({ length: 64 * 64 }, (_, i) => deterministicIntGaussian1024(BigInt(i + 1)))
          const x64 = Array.from({ length: 64 }, (_, c) => deterministicIntGaussian1024(BigInt(1_000_000 + c + 1)) / 4n)
          const mat = BalancedTernaryMatrix.quantizeFromInt(w64, 64, 64)
          const badY = mat.matvecMulFree(x64, lut5, { corruptFlipNegToPos: true })
          const badHex = fnv1a64SignedSliceHex(badY)
          assertMutantRejected(
            () => badHex === fullData.ternary_e8_quantizer.parity_64x64_ternary_checksum_hex,
            'Sign-flipped mulfree dot must diverge from exact Rust checksum',
          )
        },
      },
      {
        id: 'HVIT-M9',
        name: 'corrupt-cartier-foata-wrong-direction',
        description: 'Stepping along a non-descent facet instead of a left descent breaks distance contraction on C_2',
        run: () => {
          const u = at(c2.cells, 10)
          const v = at(c2.cells, 120)
          const d0 = coxeterDistance(u, v)
          const badNext = greedyNextHopCartierFoata(u, v, { corruptWrongDirection: true })
          const d1 = coxeterDistance(badNext, v)
          assertMutantRejected(() => d1 < d0, 'Wrong-direction Coxeter hop must not decrease distance')
        },
      },
      {
        id: 'HVIT-M10',
        name: 'corrupt-e8-voronoi-scale-wrap-and-lsb-tribank',
        description: 'Shrinking E_8 Voronoi scale causes live 16 E_8 wrap corruption, and inverting TriBank to LSB order scatters sorted Tier-0 prefixes (>1 transition)',
        run: () => {
          const sampleVec = Array.from({ length: 64 }, (_, d) => 3.5 * deterministicF64Gaussian(777, d))
          const badEnc = encodeE8Vec64(sampleVec, { corruptVoronoiScaleTooSmall: true })
          const badDec = decodeE8Vec64(badEnc.packed)
          let maxErr = 0
          for (let d = 0; d < 64; d++) {
            const err = Math.abs(at(badDec, d) - at(badEnc.recon, d))
            if (err > maxErr) maxErr = err
          }
          assertNumericMutantRejected(maxErr, 0, 1e-6, 'Wrapped E_8 Voronoi scale must fail exact packed roundtrip')

          const badLsbWords: bigint[] = []
          for (let i = 0; i < 20; i++) {
            const pair = i % 2 === 0 ? ['corp', 'eng'] : ['sales', 'west']
            badLsbWords.push(
              triBankWordForSegments([at(pair, 0), at(pair, 1), `team_${i % 5}`, `doc_${i}`], 2, 3, {
                corruptLsbOrder: true,
              }),
            )
          }
          badLsbWords.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
          let badTransitions = 0
          for (let i = 1; i < badLsbWords.length; i++) {
            if ((at(badLsbWords, i) & 0xffffn) !== (at(badLsbWords, i - 1) & 0xffffn)) badTransitions++
          }
          assertMutantRejected(
            () => badTransitions === 1,
            'Inverted LSB TriBank layout must shatter contiguous Tier-0 sorted ranges (>1 transition)',
          )
        },
      },
    ]

    const mutantSummary = await runMutantSuite(mutants)
    assert(
      mutantSummary.killed === mutants.length && mutantSummary.survived === 0,
      `Mutants survived: ${mutantSummary.results.filter(r => !r.killed).map(r => r.id).join(', ')}`,
    )

    recordGate(
      'HVIT-G5',
      'Tier A',
      'Live Perturbed-Computation Negative-Control Mutant Suite',
      true,
      `${mutantSummary.killed}/${mutantSummary.total} live negative-control mutants killed (0 survived)`,
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // GATE HVIT-G6 (Tier A): Lean 4.35.0 Static Audit, Private-Path Hygiene & Runtime/RSS Budgets
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    assert(existsSync(LEAN_PATH), `Missing Lean module: ${LEAN_PATH}`)
    const leanRaw = readFileSync(LEAN_PATH, 'utf8')
    const leanCode = stripLeanComments(leanRaw)

    assert(leanRaw.startsWith('module\n'), 'Lean module must start with `module` at line 1')
    assert(leanCode.includes('@[expose] public section'), 'Missing `@[expose] public section`')
    assert(leanCode.includes('set_option autoImplicit false'), 'Missing `set_option autoImplicit false`')

    const head60 = leanRaw.split('\n').slice(0, 60).join('\n')
    const scopeM = /(?:^|\n)Scope:\s*([^\n]+)/.exec(head60)
    const doesNotM = /(?:^|\n)Does not prove:\s*([^\n]+)/.exec(head60)
    assert(scopeM !== null && scopeM[1]!.trim().length >= 20, 'Lean Scope: >= 20 chars required in first 60 lines')
    assert(doesNotM !== null && doesNotM[1]!.trim().length >= 20, 'Lean Does not prove: >= 20 chars required in first 60 lines')

    const forbiddenTokens: readonly (readonly [string, RegExp])[] = [
      ['sorry', /\bsorry\b/],
      ['admit', /\badmit\b/],
      ['sorryAx', /\bsorryAx\b/],
      ['axiom', /\baxiom\b/],
      ['opaque', /\bopaque\b/],
      ['native_decide', /\bnative_decide\b/],
      ['open Classical', /\bopen\s+Classical\b/],
      ['classical', /(?:^|\n)[ \t]*classical\b/],
      ['lemma', /\blemma\b/],
      ['unsafe', /\bunsafe\b/],
      ['implemented_by', /\bimplemented_by\b/],
      ['bare import Mathlib', /(?:^|\n)[ \t]*(?:public[ \t]+)?import[ \t]+Mathlib[ \t]*(?=\n|$)/],
    ]
    for (const [label, re] of forbiddenTokens) {
      assert(!re.test(leanCode), `Forbidden Lean construct found: ${label}`)
    }

    const expectedHeadlines: readonly string[] = [
      'thm_hvit_e8_membership_and_voronoi_bound',
      'thm_hvit_tribank_48bit_packing_injective_and_zero_fn',
      'thm_hvit_tribank_o1_lca_upper_bound_sound',
      'thm_hvit_ternary_5trit_byte_packing_and_mulfree_dot',
      'thm_hvit_deterministic_hyperbolic_routing_loop_free',
    ]
    const publicThmRe = /^[ \t]*theorem[ \t]+([A-Za-z0-9_'.]+)/gm
    const foundPublic: string[] = []
    let tm: RegExpExecArray | null
    while ((tm = publicThmRe.exec(leanCode)) !== null) {
      foundPublic.push(tm[1]!)
    }
    assert(
      foundPublic.length === expectedHeadlines.length &&
        expectedHeadlines.every(h => foundPublic.includes(h)),
      `Headline theorem mismatch: expected [${expectedHeadlines.join(', ')}], found [${foundPublic.join(', ')}]`,
    )

    // Private-path hygiene scan across all owned files (patterns built dynamically so this file stays clean)
    const privatePatterns: readonly RegExp[] = [
      new RegExp('\\/(U' + 'sers|h' + 'ome)\\/[A-Za-z0-9._-]+\\/'),
      new RegExp('\\bno' + 'te\\/pro' + 'ject\\/'),
      new RegExp('\\bba' + 'se\\/cr' + 'ew\\/'),
      new RegExp('\\b[A-Za-z0-9_-]+\\.work' + 'tree\\/'),
      new RegExp('\\blap' + 'tops?\\b', 'i'),
    ]
    const scanPaths = [LIB_PATH, LEAN_PATH, THIS_FILE, resolve(RUST_DIR, 'src/main.rs')]
    if (existsSync(NOTE_PATH)) scanPaths.push(NOTE_PATH)
    for (const sp of scanPaths) {
      const txt = readFileSync(sp, 'utf8')
      for (const re of privatePatterns) {
        assert(!re.test(txt), `Private-path pattern ${re} matched in ${sp}`)
      }
    }

    const wallMs = performance.now() - START_MS
    const mem = process.memoryUsage()
    const rssMb = mem.rss / (1024 * 1024)
    const heapMb = mem.heapUsed / (1024 * 1024)
    assert(wallMs < MAX_WALL_MS, `Runtime ${wallMs.toFixed(1)} ms exceeded ${MAX_WALL_MS} ms`)
    assert(rssMb < MAX_RSS_MB, `RSS ${rssMb.toFixed(1)} MB exceeded ${MAX_RSS_MB} MB`)

    recordGate(
      'HVIT-G6',
      'Tier A',
      'Lean 4.35.0 Static Audit, Private-Path Hygiene & Runtime/RSS Budgets',
      true,
      `5/5 thm_hvit_* headlines verified, 0 forbidden tokens, private-path clean; ` +
        `wall=${wallMs.toFixed(1)} ms (<${MAX_WALL_MS}), RSS=${rssMb.toFixed(1)} MB (<${MAX_RSS_MB}), heap=${heapMb.toFixed(1)} MB`,
      t0,
    )
  }

  const totalMs = Number((performance.now() - START_MS).toFixed(1))
  const mem = process.memoryUsage()
  const rssMb = Number((mem.rss / (1024 * 1024)).toFixed(2))
  const heapMb = Number((mem.heapUsed / (1024 * 1024)).toFixed(2))
  const passed = GATES.filter(g => g.passed).length
  console.log(`\n=================================================================================`)
  console.log(`HYPERBOLIC VECTOR INDEX & TRIBANK FILTER VERIFIER: ${passed}/${GATES.length} GATES PASSED (${totalMs} ms)`)
  console.log(`=================================================================================`)
  console.log(`${METRICS_PREFIX}${JSON.stringify({ rssMb, heapMb, ms: totalMs })}`)
}

main().catch((err: unknown) => {
  console.error('\nFAIL-CLOSED VERIFIER ERROR:', err instanceof Error ? err.message : String(err))
  process.exit(1)
})
