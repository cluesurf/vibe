# Deterministic Hyperbolic Vector Index and Three-Bank Prefix Filter

Three discrete geometric primitives from Vibe Theory map directly onto systems data structures without floating-point drift or random number generators. Exact `O(d)` Conway-Sloane lattice quantization on `E₈` and `D₄` pairs with zero-table Cartier-Foata routing on the `{3,4,3,4}` hyperbolic honeycomb to form a deterministic vector index (`H-ANN`). The `24 = 8 + 8 + 8` partition of the 24-cell into three pairwise disjoint 16-cells packs hierarchical root, prefix, and leaf signatures into a single 48-bit (`6`-byte) `u64` word supporting `O(1)` sound lowest-common-ancestor (`LCA`) depth upper bounds (`TriBankFilter`). Balanced-ternary `{−1, 0, +1}` weight packing at five trits per byte (`3⁵ = 243 < 256`, exact `1.60` bits per weight) combines with exact-integer `E₈` block quantization to execute multiplication-free and zero-float linear layers with bit-identical cross-language outputs.

All numerical benchmarks are reproduced by the zero-dependency, `#![forbid(unsafe_code)]` Rust crate `code/compute/physics/hyperbolic-vector-index-rust/` (recorded in `results-smoke.json` and `results-full.json`, `766.2 ms` total full runtime, `4/4` release unit tests passing, zero compiler warnings), mirrored in TypeScript in `code/compute/hyperbolic-vector-index-and-tribank-filter.ts`, audited end-to-end by `test/verify/hyperbolic-vector-index-and-tribank-filter.ts` (`6/6` gates and `10/10` live negative-control mutants killed), and formally verified across five unconditional constructive Lean `4.35.0` theorems in `code/proof/Vibe/HyperbolicVectorIndexAndTriBankFilter.lean` (zero `sorry`, zero custom axioms, zero `native_decide`, zero `open Classical`).

## Deterministic Hyperbolic Vector Index on `{3,4,3,4}`

Standard approximate nearest-neighbor indexes such as HNSW rely on randomized skip-list layer assignments and random entry-point perturbations, so repeated builds on identical data can produce distinct graph topologies and distinct top-`k` rankings. Replacing randomized skip lists with the deterministic `{3,4,3,4}` depth-2 parabolic cusp shell `C₂ = W_L \ W(Γ₂₄)` (exact shell counts `1 + 18 + 330 = 349` cells) and pairing it with `E₈ / 16 E₈` unimodular Voronoi quantization produces a bit-identical index across runs and platforms.

Each `64D` vector is encoded as eight `8D` `E₈ / 16 E₈` Voronoi codes (`32` bytes) plus one `f32` vector scale (`4` bytes), totaling `36` bytes per vector (`7.11×` smaller than `256`-byte `f32` storage). Scaling each vector by its maximum `8D` block `L₂` norm divided by `10.6` keeps every block inside the Euclidean inradius `8 √2 ≈ 11.314` of the Voronoi region `V(16 E₈)`, guaranteeing exact non-wrapping decoding (`10,000 / 10,000` verified roundtrips). Inside the `{3,4,3,4}` cusp shell `C₂`, zero-table Cartier-Foata greedy routing over `2,500` sampled pairs achieves `100.00%` delivery, `0` loops, exact stretch `1.000000`, and mean hop length `3.6416`.

Head-to-head evaluation runs on `N = 10,000` deterministic `64D` embeddings (`18 × 18 = 324` hierarchical clusters generated from Halton low-discrepancy sequences, zero PRNGs) with `256` out-of-sample queries. On equal-volume high-rate quantization (`h = 0.25`) across all `80,000` `8D` blocks, `D₄` reduces mean squared error by `−8.12%` (`0.004785` vs `0.005208` for `ℤ⁸`, theory `−8.08%`) and `E₈` reduces mean squared error by `−13.97%` (`0.004481` vs `0.005208`, theory `−13.98%`). At bounded `4`-bit (`36` bytes per vector), `E₈` (`MSE = 0.003005`) strictly lowers distortion below uniform `ℤ⁸` (`MSE = 0.003153`, `−4.69%`) and outperforms `8 × 8D` Product Quantization (`MSE = 0.043885`, `14.6×` lower distortion).

| Index Method | Bytes / Vec | Quant MSE | Recall@10 (Quant) | Recall@10 (Rerank) | Candidate Frac | Eval Speedup | Query Time | Cross-Run Diffs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Exact Brute Force (`L₂`) | `256` | `0.000000` | `1.0000` | `1.0000` | `100.00%` | `1.0×` | `616.05 µs` | `0` |
| Uniform `ℤ⁸` 4-Bit Scan | `36` | `0.003153` | `0.8563` | `n/a` | `100.00%` | `1.0×` | `603.31 µs` | `0` |
| Deterministic `PQ 8×8D` (`K = 256`) | `8` | `0.043885` | `0.4262` | `n/a` | `100.00%` | `1.0×` | `522.38 µs` | `0` |
| `H-ANN` (`E₈` + `{3,4,3,4}`, `ef = 4`) | `36` | `0.003005` | `0.8270` | `0.9258` | `1.86%` | `53.6×` | `11.58 µs` | `0` |
| `H-ANN` (`E₈` + `{3,4,3,4}`, `ef = 8`) | `36` | `0.003005` | `0.8473` | `0.9754` | `3.12%` | `32.1×` | `16.74 µs` | `0` |
| `H-ANN` (`E₈` + `{3,4,3,4}`, `ef = 16`) | `36` | `0.003005` | `0.8574` | `0.9992` | `5.57%` | `17.9×` | `28.70 µs` | `0` |

At `ef = 16`, pure quantized `H-ANN` (`0.8574` recall@10) matches and slightly exceeds a full-corpus `ℤ⁸` 4-bit scan (`0.8563`) while inspecting only `5.57%` of candidate distances (`21.5×` faster wall-clock latency than brute force). Adding exact reranking on the top `32` candidates lifts recall@10 to `0.9754` at `ef = 8` (`3.44%` total evaluations) and `0.9992` at `ef = 16` (`5.89%` total evaluations), with `0` top-10 differences across independent index builds.

## Compact Three-Bank Prefix and `O(1)` LCA Filter

The `24` roots of `D₄` partition cleanly into three pairwise disjoint inscribed 16-cells of eight slots each (`Bank 0 = {0,1,2,3,20,21,22,23}`, `Bank 1 = {4,5,6,7,16,17,18,19}`, `Bank 2 = {8..15}`). Encoding each bank's eight signed trits `{-1, 0, +1}⁸` as a base-3 integer in `[0, 6560]` (`3⁸ = 6,561 < 2¹⁶`) and placing the three `u16` values into disjoint `16`-bit lanes packs the full hierarchical signature into `48` bits (`6` bytes per key) inside a single `u64` word.

```text
word48 = b0 | (b1 << 16) | (b2 << 32)
```

Tier-0 (root domain), Tier-1 (intermediate prefix), and Tier-2 (full leaf) matches reduce to single-word `XOR` and bitmask comparisons. Pairwise lowest-common-ancestor depth upper bounds run in `O(1)` time from `diff = w_A ^ w_B` without touching variable-length path strings.

Benchmarking on `N = 50,000` structured hierarchical keys spanning URLs, file paths, DNS names, and JSON schema pointers (`40` root domains, `1,600` intermediate services, `2,000` positive queries, `2,000` unseen negative queries, `10,000` pairwise LCA checks) compares `TriBankFilter` directly against a matched-memory three-level Bloom filter (`48` bits per key, `300,000` bytes total).

| Filter Structure | Total Memory | Bytes / Key | Tier-0/1/2 False Negatives | Tier-0 Prune | Tier-1 Prune | Lookup Latency | Negative FP Rate | Returns IDs & `O(1)` LCA |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `TriBankFilter` (linear scan) | `300,000 B` | `6 B` | `0 / 0 / 0` | `40.0×` | `1,575.1×` | `24.02 µs` | `0.0000` | Yes |
| `TriBankFilter` (sorted `u64`) | `300,000 B` | `6 B` | `0 / 0 / 0` | `40.0×` | `1,575.1×` | `55.56 ns` | `0.0000` | Yes |
| Three-Level Bloom Baseline | `300,000 B` | `6 B` | `0 / 0 / 0` | Set only | Set only | `338.92 ns` | `0.0005` | No |

Across `10,000` tested pairs spanning all four ancestor depths, the `O(1)` `TriBankFilter` LCA upper bound records `0` soundness violations (`100.00%` sound) and is exact-tight on `7,500 / 10,000` pairs (`66.95 ns` per pair including reference string comparison). Cross-language verification confirms identical `64`-bit FNV-1a word checksums (`af10bc1351a940c0`) across all `256` canonical test paths in Rust and TypeScript.

## Balanced-Ternary and `E₈` Zero-Float Linear Layer Runtime

Packing five balanced trits `{-1, 0, +1}⁵` into one byte via base-3 encoding uses `3⁵ = 243` states out of `256`, reaching `1.60` bits per weight on column counts divisible by `5` (`1.625` bits per weight at `256` columns due to `ceil(256 / 5) = 52` bytes per row) while reserving bytes `243..255` as `13` fail-closed corruption sentinels (`243 / 243` exact roundtrips and `13 / 13` sentinels rejected). Inner products execute with zero integer multiplications in the inner loop (`+1` adds, `−1` subtracts, `0` skips).

Alongside balanced ternary, the exact-integer Conway-Sloane `E₈` quantizer operates entirely on integers (`i64` in Rust, `BigInt` in TypeScript) using floor division and integer squared-norm comparisons (`4 · d_{D₈} ≤ d_{H₈,×4}`), avoiding IEEE-754 floating-point drift entirely. Evaluating both runtimes on a `256 × 256` deterministic integer quasi-Gaussian weight matrix (`σ ≈ 1024`) multiplied by `8` activation vectors (`2,048` output scalars) yields exact bit-identical outputs across Rust and TypeScript.

| Quantized Matmul Runtime | Bits / Weight | Normalized MSE | Weight SNR | Matmul Time (`8` vecs) | Exact Diffs | Cross-Language Checksum (`256 × 256 × 8`) |
| --- | --- | --- | --- | --- | --- | --- |
| Balanced-Ternary (`5` trits/byte, mul-free) | `1.625` (`1.60` asymp.) | `0.258142` | `5.88 dB` | `972.79 µs` | `0` | `5ff29b921d2e23f1` (TS = Rust) |
| Uniform `ℤ⁸` Exact-Integer (`S = 512`) | `4.000` | `0.020792` | `16.82 dB` | Reference | `0` | Reference |
| `E₈` Exact-Integer Zero-Float (`S = 512`) | `4.000` | `0.016267` | `17.89 dB` | `100.75 µs` | `0` | `180ab9fb18af68f5` (TS = Rust) |

Every single one of the `8,192` `8D` blocks quantized by the exact-integer `E₈` runtime satisfies doubled `E₈` lattice membership, achieves `−21.76%` lower normalized weight MSE and `+1.07 dB` higher SNR than uniform `ℤ⁸` at the same step size (`S = 512`), and reproduces identical `64`-bit integer output checksums across independent runs and across Rust and TypeScript.

## Formal Lean `4.35.0` Theorems

The companion Lean `4.35.0` module `code/proof/Vibe/HyperbolicVectorIndexAndTriBankFilter.lean` proves five unconditional constructive headline theorems bridging `Vibe.CuspGrowth` and `Vibe.HyperbolicTreeOfKnowledge`:

1. `thm_hvit_e8_membership_and_voronoi_bound` proves the exact equivalence `IsE8Doubled u ↔ IsE8Rat (u / 2)`, constructs the disjoint `112`-element integer-coset and `128`-element half-integer-coset norm-`8` root sets (`240` minimal vectors), and gives a fully constructive convex-combination proof over `ℚ⁸` that every `x ∈ ℚ⁸` lies within squared distance `≤ 1` of `E₈`, strictly beating the `ℤ⁸` deep-hole lower bound `≥ 2` at `(1/2)⁸` where `E₈` achieves exact distance `0`.
2. `thm_hvit_tribank_48bit_packing_injective_and_zero_fn` proves exact base-3 roundtrip bijection of `encodeBank8` / `decodeBank8` on `Fin 8 → Fin 3 ↔ [0, 6560]`, exact `48`-bit (`< 2⁴⁸`) and `Fin (3²⁴)` injectivity with zero cross-bank slot interference, strictly `0` false negatives at Tier-0, Tier-1, and Tier-2 for arbitrary prefix hashers, and bridges to the `24 = 8 + 8 + 8` disjoint 16-cell partition in `Vibe.HyperbolicTreeOfKnowledge`.
3. `thm_hvit_tribank_o1_lca_upper_bound_sound` proves unconditionally for all paths `p, q` of length `≤ maxD` and depths `1 ≤ d₀ < d₁ ≤ maxD` that `lcpLen p q ≤ triBankLcaUpperBound d₀ d₁ maxD w_p w_q`, along with exact tier agreement whenever `lcpLen p q ≥ d₀`, `≥ d₁`, or `p = q`.
4. `thm_hvit_ternary_5trit_byte_packing_and_mulfree_dot` proves the exact `3⁵ = 243 < 256` bijection between five balanced trits and bytes `0..242`, and proves for every dimension `n` and every byte-packed `5`-trit stream that the multiplication-free `add/sub/skip` accumulator equals `∑ i, (t i).toInt * x i`.
5. `thm_hvit_deterministic_hyperbolic_routing_loop_free` proves exact unit distance contraction, stretch-1 arrival `zeroTableRoute cfTreeNext u v k = v ↔ cfTreeDist u v ≤ k`, strict pre-arrival loop-freedom, diameter bound `≤ 2 D`, general strict-descent termination, and bridges directly to `downwardCones.card = 18` and `∀ D, cuspShell D ≥ 18^D` in `Vibe.CuspGrowth`.

## Epistemic Scope and Honest Boundaries

This work separates verified guarantees (Tier A), benchmarked empirical behavior (Tier B), and explicit structural limits (Tier C):

- **Tier A (Machine-Checked and Exact Parity):** All five Lean `4.35.0` theorems, `240`-root `E₈` membership and `R(E₈)² ≤ 1 < 2 = R(ℤ⁸)²` covering bound, `48`-bit `TriBankFilter` injectivity and `O(1)` LCA soundness, `5`-trit byte bijection and multiplication-free dot-product identity, stretch-1 zero-table routing on `C₂`, `10/10` killed negative-control mutants, and bit-identical Rust/TypeScript integer checksums across `TriBankFilter` (`af10bc1351a940c0`), balanced-ternary matmul (`5ff29b921d2e23f1`), and `E₈` exact-integer matmul (`180ab9fb18af68f5`).
- **Tier B (Deterministic Systems Benchmarks):** `H-ANN` recall, candidate-evaluation speedups, `TriBankFilter` pruning ratios and latencies on `50,000` structured keys, and `256 × 256` quantized linear-layer SNR/throughput measurements on deterministic Halton-generated workloads.
- **Tier C (Explicit Engineering Boundaries):** First, on unstructured isotropic `64D` vectors with zero cluster or hierarchical structure (`N = 2,000`, `64` queries), `H-ANN` experiences the standard high-dimensional curse of dimensionality (`ef = 8` recall@10 drops to `0.4234` at `8.64%` candidates, and `ef = 32` reaches `0.7750` at `23.38%` candidates). When high recall is required on purely isotropic unclustered spaces or billion-scale corpora, tuned multi-layer HNSW or disk-backed IVF-PQ remains competitive and trades away strict zero-RNG build determinism for higher random graph expansion. Second, `TriBankFilter` stores `6` bytes per record to return matching record IDs and support pairwise `O(1)` LCA bounds, whereas pure set-membership queries that never need ID retrieval or LCA comparison can use smaller Bloom or XOR filters when fewer bits per key are required. Third, the balanced-ternary `5`-trit byte LUT kernel in pure portable Rust runs scalar unpack loops (`972.79 µs`) rather than dedicated SIMD/TL1 lookup instructions, so beating hardware `INT8`/`FP16` matrix units in wall-clock throughput requires architecture-specific vector LUT kernels (`pshufb` / `vtbl`).
