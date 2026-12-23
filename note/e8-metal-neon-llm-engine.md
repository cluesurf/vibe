# Apple Silicon Metal GPU and ARM64 NEON E8 Voronoi LLM Inference Engine

## Overview

This module implements, benchmarks, and formally verifies a pure-Rust $`E_8`$ lattice vector quantization and fused inference engine (`base`, `half`, `sha2`, `rayon`, `serde_json`) across 2-bit, 3-bit, and 4-bit regimes on Apple Silicon (`ARM64 NEON` and `Metal GPU`). All real-weights evaluations run on `HuggingFaceTB/SmolLM2-135M` (30 transformer layers, 210 linear weight matrices, 106,168,320 linear weights, pinned `model.safetensors` SHA-256 `80521b40281d6ce74e35c9282c22539e75aa0ac8578892b2a59955ef78d55da1`) using the committed reproducible corpus `eval-corpus.json` (183 calibration tokens strictly disjoint from 10 held-out encyclopedic passages totaling 1,330 tokens and 1,320 next-token predictions), plus live autoregressive KV-cached generation executing real bit-packed NEON matvec kernels.

Every group scale, asymmetric minimum, and AWQ per-channel scale is rounded through exact IEEE 754 binary16 (`FP16`) during quantization and inference. All storage costs are billed explicitly:

- Single-scale group-64 formats ($`int*_{\mathrm{sym}}`$, `nf4`, `e8_2bit_lut`, `e8_3bit_voronoi`, `e8_4bit_voronoi`) add $`16 / 64 = 0.25`$ bpw for FP16 scales.
- Asymmetric group-64 formats (`asym2`, `asym3`, `asym4`, explicitly distinct from `llama.cpp` 256-superblock $`Q2_K`$/$`Q3_K`$/$`Q4_{K,M}`$) add $`32 / 64 = 0.50`$ bpw for FP16 scale and minimum.
- Under GQA (9 query heads, 3 KV heads), per-channel AWQ scales on `q_proj`, `k_proj`, `v_proj`, `gate_proj`, `up_proj`, and `down_proj` fold into preceding RMSNorm or `up_proj` weights at zero extra bits, while `o_proj` stores $`30 \times 576`$ FP16 scales ($`1 / 384 \approx 0.002604`$ bpw).
- The $`56{,}881 \times 8`$-byte (455,048 bytes = 3,640,384 bits) shared $`E_8`$ K=5 lookup table used by `e8_2bit_lut_awq_wht_g64` is billed explicitly at $`+0.034289`$ bpw on `SmolLM2-135M` (2.2869 bpw total), amortizing to $`+0.00374`$ bpw on 1B weights (2.2537 bpw) and $`+0.00129`$ bpw on 3B weights (2.2513 bpw). Both `e8_3bit_voronoi` and `e8_4bit_voronoi` are zero-LUT algebraic decoders (0 shared-table bits).

## Real Open-Weights SmolLM2-135M Ablation Table

To isolate pure $`E_8`$ 8D lattice packing gain from incoherence preprocessing, every bit tier compares (1) raw unrotated baselines, (2) matched `+WHT64 + MSE clipping + L2-optimal FP16 group gain` scalar baselines, (3) deployable bit-packed $`E_8`$ kernels (`deployable = true`), and (4) unpacked $`E_8`$ spherical-cap shell references (`deployable = false`, theoretical upper bounds without Metal/NEON decode kernels).

| Method | Deployable | Uses WHT64 | Effective bpw | Weight SQNR (dB) | Held-Out PPL | ΔPPL vs FP16 | Logit KL vs FP16 | Top-1 | Top-5 |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `fp16_bf16_baseline` | yes | no | 16.0000 | 99.00 | 42.779 | +0.000 | 0.0000 | 100.0% | 100.0% |
| `int2_sym_awq_g64` | yes | no | 2.2526 | 2.30 | 14,366,643 | +14,366,600 | 12.9285 | 0.6% | 1.5% |
| `asym2_minmax_awq_g64` | yes | no | 2.5026 | 5.44 | 1,038,019 | +1,037,977 | 10.2915 | 0.8% | 2.7% |
| `int2_sym_awq_wht_clip_g64` | yes | yes | 2.2526 | 8.94 | 1,156.486 | +1,113.707 | 3.2622 | 22.5% | 45.5% |
| `asym2_awq_wht_clip_g64` | yes | yes | 2.5026 | 9.07 | 915.361 | +872.582 | 3.0477 | 23.5% | 46.4% |
| `e8_2bit_lut_awq_wht_g64` | yes | yes | 2.2869 | 9.81 | 685.611 | +642.832 | 2.6018 | 29.0% | 55.2% |
| `int3_sym_awq_g64` | yes | no | 3.2526 | 10.23 | 388.534 | +345.755 | 2.2363 | 32.1% | 56.1% |
| `asym3_minmax_awq_g64` | yes | no | 3.5026 | 12.85 | 95.023 | +52.244 | 0.8957 | 52.2% | 81.5% |
| `int3_sym_awq_wht_clip_g64` | yes | yes | 3.2526 | 14.05 | 86.452 | +43.673 | 0.6548 | 58.7% | 87.6% |
| `asym3_awq_wht_clip_g64` | yes | yes | 3.5026 | 14.19 | 89.582 | +46.803 | 0.6649 | 56.8% | 85.5% |
| `e8_3bit_voronoi_awq_wht_g64` | yes | yes | 3.2526 | 15.20 | 71.488 | +28.709 | 0.4717 | 64.0% | 90.3% |
| `e8_3bit_shell_theoretical_ref` | no (ref) | yes | 3.2526 | 15.47 | 69.530 | +26.751 | 0.4670 | 65.8% | 90.8% |
| `int4_sym_awq_g64` | yes | no | 4.2526 | 17.08 | 52.790 | +10.011 | 0.3075 | 68.1% | 94.1% |
| `nf4_awq_g64` | yes | no | 4.2526 | 19.77 | 51.697 | +8.918 | 0.1721 | 78.1% | 97.7% |
| `asym4_minmax_awq_g64` | yes | no | 4.5026 | 19.43 | 48.924 | +6.145 | 0.1630 | 77.7% | 96.9% |
| `int4_sym_awq_wht_clip_g64` | yes | yes | 4.2526 | 19.20 | 49.851 | +7.072 | 0.1607 | 75.2% | 97.3% |
| `nf4_awq_wht_clip_g64` | yes | yes | 4.2526 | 19.81 | 49.784 | +7.005 | 0.1472 | 78.9% | 97.9% |
| `asym4_awq_wht_clip_g64` | yes | yes | 4.5026 | 19.34 | 51.810 | +9.031 | 0.1817 | 77.9% | 96.7% |
| `e8_4bit_voronoi_awq_wht_g64` | yes | yes | 4.2526 | 20.73 | 50.767 | +7.988 | 0.1315 | 80.7% | 98.3% |
| `e8_4bit_shell_theoretical_ref` | no (ref) | yes | 4.2526 | 20.92 | 49.991 | +7.212 | 0.1244 | 80.6% | 98.3% |

Separating incoherence from lattice geometry makes the mechanism exact. On the offline heavy-tail $`[128\times256]`$ benchmark, `WHT64` collapses excess kurtosis from 47.88 to 0.0587, while pure $`E_8`$ lattice packing adds $`1.13\times`$ (2-bit), $`1.25\times`$ (3-bit), and $`1.38\times`$ (4-bit) lower MSE over matched `+WHT64 + MSE clipping + L2-optimal FP16 gain` scalar baselines. On real `SmolLM2-135M`, pure $`E_8`$ packing improves SQNR by $`+0.87`$ dB (2-bit), $`+1.15`$ dB (3-bit), and $`+0.92`$ to $`+1.53`$ dB (4-bit) over matched `+WHT+clip` scalar baselines, lowers held-out PPL from 1,156.49 to 685.61 at 2-bit and 86.45 to 71.49 at 3-bit, and wins on SQNR (20.73 vs 19.81 dB), logit KL (0.1315 vs 0.1472), and top-1 agreement (80.7% vs 78.9%) at 4-bit while candidly trailing `nf4_awq_wht_clip_g64` (49.78) and `int4_sym_awq_wht_clip_g64` (49.85) on raw 4-bit held-out PPL (50.77).

## Live Real-Packed Autoregressive KV-Cached Generation

Incremental 30-layer KV-cached greedy decoding (24 tokens per prompt, decoded via exact GPT-2 byte-level UTF-8 BPE inverse mapping with zero mojibake). Packed methods execute real bit-packed ARM64 NEON kernels with `u16` FP16 scales (`live_packed_cpu_kv_decode_tok_s`). Non-packed 2-bit scalar controls are reported separately as $`f32_{\mathrm{dequantized},\mathrm{reference},\mathrm{tok},s}`$.

| Method | Execution Mode | `cpu_cache` tok/s | `speed_of_light` output (24 tokens) |
| --- | --- | ---: | --- |
| `fp16_bf16_baseline` | real packed NEON KV | 105.7 | `300,000,000 meters per second. The speed of light in a` |
| `e8_2bit_lut_awq_wht_g64` | real packed NEON KV | 114.8 | `0.5, and the The light beam is The light beam is The light beam` |
| `int4_sym_awq_wht_clip_g64` | real packed NEON KV | 95.7 | 100,000,000,000,000,000 |
| `nf4_awq_wht_clip_g64` | real packed NEON KV | 58.8 | 100,000,000,000,000,000 |
| `e8_3bit_voronoi_awq_wht_g64` | real packed NEON KV | 6.05 | `100 billion times the speed of light in a vacuum. The speed of light in a vacuum is` |
| `e8_4bit_voronoi_awq_wht_g64` | real packed NEON KV | 6.31 | `186,000 miles per second. The speed of light in a vacuum is approximately` |
| `int2_sym_awq_wht_clip_g64` | f32 dequantized ref | 98.8 | `10000000000000000000000` |
| `asym2_minmax_awq_g64` | f32 dequantized ref | 99.0 | $`?mala?.<\vert endoftext\vert > noqa's parcels all her that circumple hashlib amen.`$ |

On the `cpu_cache` prompt (`In computer architecture, a CPU cache stores`), `e8_2bit_lut_awq_wht_g64` runs live real-packed KV decode at `114.8 tok/s` (faster than BF16 at `105.7 tok/s`, packed INT4 at `95.7 tok/s`, and packed NF4 at `58.8 tok/s`), outputting coherent English (`the data in the program, and the program is the code of the code.`), while `e8_4bit_voronoi_awq_wht_g64` outputs `the instruction and data for the CPU to access. The CPU cache is a small area of memory that is used to store` and gives the physically accurate `186,000 miles per second.` on `speed_of_light`.

## Apple Silicon Metal GPU and ARM64 NEON Multi-Shape Benchmarks

All Metal compute shaders ($`shaders/e8_{\mathrm{matvec}}.metal`$, compiled online via `Metal.framework`) rotate weight buffers across a `72 MB` ring pool to prevent Apple Silicon SLC cache-residency artifacts and report the median of 7 timed command-buffer batches. Stride-distributed rows including tail row `rows - 1` are checked against portable CPU scalar references (`wht64` GPU-vs-CPU error 0.0, all 18 Metal matvec rows $`rel_{\mathrm{l2}} \le 1.13 \times 10^{-6}`$, all 18 NEON matvec rows $`rel_{\mathrm{l2}} \le 4.29 \times 10^{-7}`$).

### Apple M5 Pro Metal GPU (All 18 Shape × Kernel Entries, 72 MB SLC-Flush Ring, Median of 7)

| Shape | Kernel | bpw | Ring Slots | GPU μs / matvec | Effective GB/s | GFLOP/s | Linear-Only tok/s | GPU-vs-CPU rel L2 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| SmolLM2-135M $`[1536\times576]`$ | `bf16_metal` | 16.000 | 43 | 27.43 | 64.5 | 64.5 | 303.8 | $`3.04 \times 10^{-7}`$ |
| SmolLM2-135M $`[1536\times576]`$ | `int4_sym_metal` | 4.250 | 48 | 16.71 | 28.1 | 105.9 | 498.8 | $`2.14 \times 10^{-7}`$ |
| SmolLM2-135M $`[1536\times576]`$ | `nf4_metal` | 4.250 | 48 | 20.74 | 22.7 | 85.3 | 401.8 | $`1.77 \times 10^{-7}`$ |
| SmolLM2-135M $`[1536\times576]`$ | `e8_2bit_lut_wht_metal` | 2.284 | 48 | 38.57 | 6.5 | 45.9 | 216.0 | $`1.92 \times 10^{-7}`$ |
| SmolLM2-135M $`[1536\times576]`$ | `e8_3bit_voronoi_wht_metal` | 3.250 | 48 | 71.29 | 5.0 | 24.8 | 116.9 | $`2.28 \times 10^{-7}`$ |
| SmolLM2-135M $`[1536\times576]`$ | `e8_4bit_voronoi_wht_metal` | 4.250 | 48 | 26.96 | 17.4 | 65.6 | 309.0 | $`1.48 \times 10^{-7}`$ |
| Llama-3.2-1B $`[8192\times2048]`$ | `bf16_metal` | 16.000 | 3 | 164.06 | 204.5 | 204.5 | 105.1 | $`1.13 \times 10^{-6}`$ |
| Llama-3.2-1B $`[8192\times2048]`$ | `int4_sym_metal` | 4.250 | 9 | 33.42 | 266.7 | 1,004.0 | 515.9 | $`2.66 \times 10^{-7}`$ |
| Llama-3.2-1B $`[8192\times2048]`$ | `nf4_metal` | 4.250 | 9 | 46.63 | 191.1 | 719.5 | 369.7 | $`1.44 \times 10^{-7}`$ |
| Llama-3.2-1B $`[8192\times2048]`$ | `e8_2bit_lut_wht_metal` | 2.254 | 18 | 82.98 | 57.0 | 404.3 | 207.8 | $`2.24 \times 10^{-7}`$ |
| Llama-3.2-1B $`[8192\times2048]`$ | `e8_3bit_voronoi_wht_metal` | 3.250 | 12 | 175.74 | 38.8 | 190.9 | 98.1 | $`2.77 \times 10^{-7}`$ |
| Llama-3.2-1B $`[8192\times2048]`$ | `e8_4bit_voronoi_wht_metal` | 4.250 | 9 | 173.24 | 51.4 | 193.7 | 99.5 | $`1.97 \times 10^{-7}`$ |
| Llama-3.2-3B $`[8192\times3072]`$ | `bf16_metal` | 16.000 | 2 | 187.55 | 268.4 | 268.4 | 47.6 | $`9.88 \times 10^{-7}`$ |
| Llama-3.2-3B $`[8192\times3072]`$ | `int4_sym_metal` | 4.250 | 6 | 49.95 | 267.6 | 1,007.5 | 178.7 | $`3.89 \times 10^{-7}`$ |
| Llama-3.2-3B $`[8192\times3072]`$ | `nf4_metal` | 4.250 | 6 | 67.07 | 199.3 | 750.4 | 133.1 | $`2.39 \times 10^{-7}`$ |
| Llama-3.2-3B $`[8192\times3072]`$ | `e8_2bit_lut_wht_metal` | 2.251 | 12 | 125.08 | 56.6 | 402.4 | 71.4 | $`1.89 \times 10^{-7}`$ |
| Llama-3.2-3B $`[8192\times3072]`$ | `e8_3bit_voronoi_wht_metal` | 3.250 | 8 | 260.23 | 39.3 | 193.4 | 34.3 | $`2.38 \times 10^{-7}`$ |
| Llama-3.2-3B $`[8192\times3072]`$ | `e8_4bit_voronoi_wht_metal` | 4.250 | 6 | 256.49 | 52.1 | 196.2 | 34.8 | $`2.89 \times 10^{-7}`$ |

### Single-Core ARM64 NEON SIMD ($`Llama-3.2-3B [8192\times3072]`$, Real `u16` FP16 Scales, Median of 7)

| Kernel | Effective bpw | μs / matvec | Effective GB/s | GFLOP/s | Linear-Only tok/s | rel L2 vs Scalar |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `bf16_fused_neon` | 16.000 | 2,276 | 22.11 | 22.11 | 3.92 | $`2.35 \times 10^{-7}`$ |
| `int4_sym_fused_neon` | 4.250 | 1,958 | 6.83 | 25.71 | 4.56 | $`2.41 \times 10^{-7}`$ |
| `nf4_fused_neon` | 4.250 | 3,557 | 3.76 | 14.15 | 2.51 | $`3.08 \times 10^{-7}`$ |
| `e8_2bit_lut_wht_fused_neon` | 2.251 | 1,930 | 3.67 | 26.08 | 4.63 | $`2.12 \times 10^{-7}`$ |
| `e8_3bit_voronoi_wht_fused_neon` | 3.250 | 16,827 | 0.61 | 2.99 | 0.53 | $`3.23 \times 10^{-7}`$ |
| `e8_4bit_voronoi_wht_fused_neon` | 4.250 | 16,534 | 0.81 | 3.04 | 0.54 | $`3.04 \times 10^{-7}`$ |

## Honest Pareto Frontier and Engineering Boundaries

1. **Where $`E_8`$ wins cleanly:** At 2-bit (2.2869 bpw including the full 455 KB LUT) and 3-bit (3.2526 bpw zero-LUT), pure $`E_8`$ 8D lattice packing beats matched `+WHT64 + MSE clipping + L2-optimal FP16 gain` symmetric and asymmetric scalar baselines on every metric (`SQNR`, `PPL`, `KL`, `top-1`, and `top-5`). On Apple Silicon CPU, `e8_2bit_lut_wht_fused_neon` is the fastest real-packed kernel in both single-matrix benchmarks ($`1{,}930 \mu s`$ on Llama-3.2-3B vs $`1{,}958 \mu s`$ `int4_sym` and $`2{,}276 \mu s`$ `bf16`) and live 30-layer KV-cached generation (`114.8 tok/s` vs `105.7 tok/s` BF16 and `95.7 tok/s` packed INT4). On Apple M5 Pro Metal GPU, `e8_2bit_lut_wht_metal` runs $`1.98\times`$ faster than BF16 on Llama-3.2-1B (82.98 vs $`164.06 \mu s`$) and $`1.50\times`$ faster than BF16 on Llama-3.2-3B (125.08 vs $`187.55 \mu s`$) at $`7.1\times`$ lower weight memory.
2. **Where $`E_8`$ incurs overhead:** At 4-bit (4.2526 bpw), while `e8_4bit_voronoi` wins on SQNR (20.73 vs 19.81 dB `nf4_awq_wht_clip_g64`), logit KL (0.1315 vs 0.1472), and top-1 agreement (80.7% vs 78.9%), matched `nf4_awq_wht_clip_g64` (49.78) and `int4_sym_awq_wht_clip_g64` (49.85) achieve 0.92 to 0.98 lower raw held-out PPL than `e8_4bit_voronoi` (50.77) while running $`9\times`$ to $`15\times`$ faster in real-packed CPU decode (58.8 and 95.7 tok/s vs 6.31 tok/s). On `Llama-3.2-3B`, zero-LUT `e8_4bit_voronoi` is ALU-bound ($`8.45\times`$ slower than `int4_sym` on single-core NEON, $`5.13\times`$ slower than `int4_sym` on Metal GPU) due to dual-coset $`D_8`$ Conway-Sloane rounding (~45 ALU ops per 8 weights vs ~6 bit-ops). Unpacked 3-bit and 4-bit spherical-shell entries are marked `deployable = false` as theoretical upper bounds only.
3. **Tier C scale boundary:** Verified 135M-parameter quality wins and single-matrix GPU/NEON microbenchmarks do not automatically imply end-to-end 70B+ decode speedup without full layer fusion (fusing `WHT64` into RMSNorm, KV-cache attention bandwidth profiling, and multi-batch sweeps).

## Lean 4.35.0 Formalization

Five constructive headline theorems in `code/proof/Vibe/E8MetalNeonLLMEngine.lean` compile with zero `sorry`, zero axioms, zero `native_decide`, zero `Classical`, and zero warnings:

1. `thm_emnl_e8_packing_norm_and_240_root_count` (unimodularity $`\det = 1`$, exact integer coordinate inverse $`e8DoubledToCoords (e8DoubledMap z) = z`$, even-lattice integrality, `||x||^2 >= 2`, and $`112 + 128 = 240`$ roots)
2. `thm_emnl_walsh_hadamard_orthogonality_and_energy_conservation` ($`H_8^T H_8 = 8 I_8`$, exact $`L^2`$ conservation, and $`1/8`$ spike flattening)
3. `thm_emnl_exact_bits_per_weight_accounting` (constructive $`e8ShellCount 5 = 56881 \le 2^16`$, exact group-64 FP16 and AWQ 1/384 bpw, and explicit 455 KB shared-LUT amortization)
4. `thm_emnl_verified_real_model_pareto_bounds` (all 30 SmolLM2-135M rational bounds synced verbatim to `results-full.json`)
5. `thm_emnl_tier_c_hardware_and_scale_boundary` (constructive 70B+ Tier C countermodel instantiated with live measured Metal GPU latencies synced verbatim to `results-full.json`)
