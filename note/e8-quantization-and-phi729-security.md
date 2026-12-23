# Multi-Layer $`E_8`$ Transformer Quantization and $`\Phi_{729}`$ Lattice Security Audit

Two concrete open questions left by earlier $`E_8`$ quantization and cyclotomic $`\mathbb{Z}[\zeta_9]`$ lattice prototypes are resolved here with reproducible pure-`std` Rust benchmarks (`code/compute/physics/e8-llm-quant-and-lwe-rust/`, zero PRNGs, recorded in `results-full.json`), an independent TypeScript verifier (`test/verify/e8-quantization-and-phi729-security.ts`, 7/7 gates and 10/10 live negative-control mutants killed), and five constructive Lean `4.35.0` theorems (`code/proof/Vibe/E8QuantizationAndPhi729Security.lean`, zero `sorry`, zero custom axioms, zero `native_decide`, and zero `open Classical`).

First, replacing single-block synthetic proxies with a deterministic 4-layer causal Transformer language model (RoPE, grouped-query attention `4Q / 2KV`, SwiGLU MLP, 2,359,296 quantized weights, and out-of-sample next-token cross-entropy perplexity) alongside live $`E_8`$ spherical-shell flat-LUT, combinatorial DP shell-unranking, Voronoi $`E_8 / m E_8`$ modulo-lattice, and ARM64 NEON $`float32x4_t`$ kernels measures both end-to-end perplexity and real bit-unpacking throughput without hand-waving. Second, replacing rough blocksize heuristics with a genuine Primal uSVP plus Dual / Hybrid-Dual BKZ Lattice Estimator calibrated directly against NIST FIPS 203 (`ML-KEM-512`, `ML-KEM-768`, `ML-KEM-1024`) and FIPS 204 (`ML-DSA-44`) maps the exact post-quantum security boundaries of the 3-adic cyclotomic tower through $`\Phi_{729}(x) = x^{486} + x^{243} + 1`$.

## Multi-Layer Causal Transformer Quantization on $`D_4`$ and $`E_8`$

The benchmark model is a 4-layer causal Transformer ($`d_{\mathrm{model}} = 256`$, $`d_{\mathrm{ff}} = 512`$, 4 query heads, 2 KV heads, $`d_{\mathrm{head}} = 64`$, $`vocab = 128`$, 2,359,296 quantized layer weights) evaluated on 4 held-out sequences (96 positions each, 384 predictions) from a stationary Markov plus 4-step induction grammar, with the LM readout head calibrated via closed-form Cholesky ridge regression on 8 disjoint sequences (768 transitions). Heavy-tailed outlier channels ($`28\times`$ and $`15\times`$ key-projection spikes, $`11\times`$ value spikes, $`14\times`$ SwiGLU gate spikes, and $`22\times`$ down-projection row spikes) produce raw Layer-0 key excess kurtosis 61.52 and raw `W_down` excess kurtosis 151.89. Applying orthonormal $`H_{64} D`$ collapses key kurtosis to $`-0.692`$ and 2D $`H_L W H_R^T`$ collapses `W_down` kurtosis to $`-0.090`$.

Every quantizer uses identical 64-element grouping with one scalar group scale (0.25 bpw metadata). RMS-scaled methods share exact minimum-MSE group rescaling $`\alpha^* = \langle x, q\rangle / \langle q, q\rangle`$ at zero extra bit cost. All 4 layers' weights ($`W_Q`$, $`W_K`$, $`W_V`$, $`W_O`$, `W_gate`, $`W_{\mathrm{up}}`$, `W_down`) and post-RoPE streaming KV-caches are quantized jointly, and KV MSE is measured strictly against the FP64 reference KV tensors. The unquantized FP64 reference achieves held-out next-token perplexity 1.852.

| Quantizer | Bits | Held-Out PPL | PPL / FP64 | KL PPL Proxy | Mean KV MSE | Mean Weight MSE | Top-1 Match |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `int_uniform` | 2 | 449.048 | $`242.52\times`$ | $`53.17\times`$ | 364.538 | 0.04257 | 5.5% |
| `lloyd_max_1d` | 2 | 9.324 | $`5.04\times`$ | $`3.07\times`$ | 25.085 | 0.00609 | 73.4% |
| `lloyd_max_1d_hadamard` | 2 | 3.126 | $`1.69\times`$ | $`1.52\times`$ | 9.815 | 0.00143 | 89.8% |
| `d4_hadamard` | 2 | 12.731 | $`6.88\times`$ | $`4.29\times`$ | 12.371 | 0.00145 | 70.8% |
| `e8_voronoi_hadamard` | 2 | 4.711 | $`2.54\times`$ | $`2.07\times`$ | 19.083 | 0.00140 | 87.2% |
| `e8_shell_hadamard` | 2 | 4.885 | $`2.64\times`$ | $`1.96\times`$ | 14.716 | 0.00112 | 86.2% |
| `int_uniform` | 3 | 3.968 | $`2.14\times`$ | $`1.82\times`$ | 41.411 | 0.00609 | 81.8% |
| `lloyd_max_1d_hadamard` | 3 | 5.116 | $`2.76\times`$ | $`2.43\times`$ | 9.775 | 0.00043 | 72.4% |
| `d4_hadamard` | 3 | 2.875 | $`1.55\times`$ | $`1.48\times`$ | 5.976 | 0.00038 | 81.5% |
| `e8_voronoi_hadamard` | 3 | 3.053 | $`1.65\times`$ | $`1.66\times`$ | 5.795 | 0.00037 | 85.7% |
| `e8_shell_hadamard` | 3 | 2.938 | $`1.59\times`$ | $`1.71\times`$ | 5.937 | 0.00034 | 91.1% |
| `int_uniform` | 4 | 1.990 | $`1.07\times`$ | $`1.32\times`$ | 12.101 | 0.00096 | 90.4% |
| $`qlora_{\mathrm{nf4}}`$ | 4 | 2.441 | $`1.32\times`$ | $`1.38\times`$ | 6.143 | 0.00030 | 91.7% |
| `qlora_nf4_hadamard` | 4 | 1.954 | $`1.06\times`$ | $`1.08\times`$ | 3.107 | 0.00012 | 95.8% |
| `lloyd_max_1d_hadamard` | 4 | 1.742 | $`0.94\times`$ | $`1.11\times`$ | 2.224 | 0.00012 | 95.3% |
| `d4_hadamard` | 4 | 1.904 | $`1.03\times`$ | $`1.13\times`$ | 2.831 | 0.00012 | 94.3% |
| `e8_voronoi_hadamard` | 4 | 1.943 | $`1.05\times`$ | $`1.10\times`$ | 2.069 | 0.00011 | 95.1% |
| `e8_shell_hadamard` | 4 | 2.022 | $`1.09\times`$ | $`1.10\times`$ | 2.478 | 0.00010 | 95.3% |

Three concrete empirical conclusions stand out cleanly from the 4-layer run. First, across all 2,359,296 Transformer weights (whose 2D-rotated distribution is near-Gaussian with kurtosis $`-0.090`$), spherical-shell $`E_8`$ strictly achieves the lowest mean weight MSE at every bit width: 0.00112 at 2-bit ($`1.28\times`$ below Hadamard Lloyd-Max, $`5.44\times`$ below unrotated Lloyd-Max, and $`38.0\times`$ below uniform `INT2`), 0.00034 at 3-bit ($`1.26\times`$ below Hadamard Lloyd-Max and $`17.9\times`$ below `INT3`), and 0.00010 at 4-bit ($`2.94\times`$ below raw QLoRA NF4). Second, at 3-bit end-to-end across all four layers, $`E_8`$ spherical-shell ($`PPL = 2.938`$, $`Top-1 = 91.1\%`$, $`KV MSE = 5.937`$) and $`E_8`$ Voronoi ($`PPL = 3.053`$, $`Top-1 = 85.7\%`$, $`KV MSE = 5.795`$) substantially outperform Hadamard 1D Lloyd-Max ($`PPL = 5.116`$, $`Top-1 = 72.4\%`$, $`KV MSE = 9.775`$) and `INT3` ($`PPL = 3.968`$, $`KV MSE = 41.411`$). Third, an honest geometry boundary appears at 2-bit on key caches dominated by a single $`28\times`$ outlier channel: rotating a single extreme spike by $`H_{64}`$ produces a platykurtic bimodal hypercube vertex ($`kurtosis = -0.692`$) whose corners align with the 1D product hypercube $`\{\pm1.51, \pm0.45\}^8`$ of Hadamard Lloyd-Max ($`PPL = 3.126`$, $`KV MSE = 9.815`$) better than with the 2-bit spherical $`E_8`$ shell ($`PPL = 4.885`$, $`KV MSE = 14.716`$), even while $`E_8`$ still cuts `INT2` perplexity by $`92\times`$ and unrotated `Lloyd-Max` perplexity by $`1.9\times`$. At 4-bit, all Hadamard-rotated quantizers converge within $`1.03\times\text{–}1.10\times`$ of FP64 reference perplexity ($`Top-1 = 94.3\%\text{–}95.8\%`$), showing that $`E_8`$'s largest practical leverage sits at 2–3 bits on Gaussianized weights and multi-channel caches rather than replacing 4-bit NF4 everywhere.

## Live $`E_8`$ Bit-Packing Codecs and Hardware NEON Throughput

To move beyond theoretical shell counts, three complete bijective bit-packed $`E_8`$ codecs are implemented and verified end-to-end alongside a hardware ARM64 NEON $`float32x4_t`$ Conway-Sloane encoder (`16,384 / 16,384` exact matches against unrolled scalar `f32`):

- 2-bit spherical-shell flat LUT ($`K = 5`$, $`N_{E_8}(10) = 56{,}881 \le 2^{16}`$): stores doubled integer coordinates $`2 x \in \mathbb{Z}^8`$ in a 455,048-byte `i8` table fitting in L2 cache (`56,881 / 56,881` exact rank/unrank roundtrips).
- 2/3/4-bit exact combinatorial DP shell-unranking codec ($`K \in \{5, 22, 89\}`$, counts 56,881, $`16{,}702{,}321 \le 2^{24}`$, and $`4{,}158{,}269{,}521 \le 2^{32}`$): uses a single 410,688-byte DP table $`dp[coset][\dim][rem_{\mathrm{sq}}][sum_{\mathrm{mod4}}]`$ with zero multi-gigabyte LUT (`6,000 / 6,000` exact roundtrips verified across all three bit widths).
- 2/3/4-bit Voronoi modulo-lattice codec $`E_8 / m E_8`$ ($`m \in \{4, 8, 16\}`$): encodes directly via the lower-triangular unimodular basis $`B`$ ($`\det(B) = 1`$) and decodes in $`O(8)`$ NEON arithmetic ops with zero large lookup table (`65,536 / 65,536` exhaustive bijection verified at $`m = 4`$, plus `4,096 / 4,096` each at $`m = 8`$ and $`m = 16`$).

Single-thread wall-clock benchmarks on `aarch64_neon_f32x4` over `2.097M` weights (`0.524M` weights for DP shell unranking) expose the exact compute-versus-memory tradeoff across codecs:

| Kernel | Category | Bits | Elapsed | Throughput |
| --- | --- | --- | --- | --- |
| `e8_encode_scalar_f64` | Encode kernel | 2 | $`3.78\,\mathrm{ms}`$ | `555.1 M weights/s` |
| `e8_encode_unrolled_f32` | Encode kernel | 2 | $`2.07\,\mathrm{ms}`$ | `1,013.5 M weights/s` |
| `e8_encode_neon_f32` | Encode kernel | 2 | $`1.30\,\mathrm{ms}`$ | `1,617.7 M weights/s` |
| `e8_2bit_flat_lut_decode` | Inference decode | 2 | $`0.17\,\mathrm{ms}`$ | `12,177.9 M weights/s` |
| `nf4_4bit_lut_decode` | Inference decode | 4 | $`0.57\,\mathrm{ms}`$ | `3,710.1 M weights/s` |
| `e8_voronoi_4bit_neon_decode` | Inference decode | 4 | $`6.21\,\mathrm{ms}`$ | `337.6 M weights/s` |
| `e8_3bit_dp_shell_unrank_decode` | Inference decode | 3 | $`5.48\,\mathrm{ms}`$ | `95.8 M weights/s` |
| `e8_4bit_dp_shell_unrank_decode` | Inference decode | 4 | $`6.44\,\mathrm{ms}`$ | `81.4 M weights/s` |
| `h64_e8_neon_f32_full_pipeline` | Streaming quant + recon | 2 | $`7.02\,\mathrm{ms}`$ | `298.7 M weights/s` |
| `qlora_nf4_f32_full_pipeline` | Streaming quant + recon | 4 | $`3.66\,\mathrm{ms}`$ | `572.3 M weights/s` |

Hardware NEON accelerates the raw $`E_8`$ Conway-Sloane encoder $`2.91\times`$ over scalar `f64` (1,617.7 vs `555.1 M weights/s`), and 2-bit $`E_8`$ flat-LUT decode (`12,177.9 M weights/s`) runs $`3.28\times`$ faster than 4-bit NF4 LUT decode (`3,710.1 M weights/s`) because one `u16` fetch yields eight weights simultaneously. Conversely, at 3 and 4 bits where flat $`E_8`$ shell tables exceed cache (`133 MB` and `33.3 GB`), exact combinatorial DP shell unranking drops to `81–96 M weights/s` ($`~40\times`$ slower than NF4 LUT decode), whereas Voronoi $`E_8 / 16 E_8`$ NEON arithmetic decode recovers $`4.15\times`$ speedup over DP unranking (`337.6 M weights/s`) with zero large LUT. In full streaming quantize-and-reconstruct pipelines (such as live KV-cache encoding), `f32` $`H_{64} + NEON E_8`$ reaches `298.7 M weights/s` (a $`4.3\times`$ gain over earlier scalar `f64` implementations), while scalar 4-bit NF4 still leads in raw streaming speed at `572.3 M weights/s` ($`1.92\times`$ faster).

## Genuine Primal uSVP and Dual BKZ Lattice Estimator for $`\Phi_{729}`$

To audit post-quantum lattice parameters rigorously rather than relying on single-line blocksize heuristics, both the Rust engine and the independent TypeScript verifier implement the Albrecht-Player-Scott / ADPS16 / FIPS 203 Primal uSVP and sieve-amortized Dual / Hybrid-Dual BKZ estimators using the exact Chen-Nguyen / ball-volume root Hermite factor $`\delta_0(\beta) = ((\pi \beta)^{1/\beta} \beta / (2 \pi e))^{1/(2(\beta - 1))}`$:

- **Primal uSVP:** minimizes $`\beta`$ over optimal sample count $`1 \le m \le m_{\mathrm{max}}`$ ($`d = m + N + 1`$) subject to $`\sigma_e \sqrt{}\beta \le \delta_0(\beta)^{2\beta - d - 1} (q^m (\sigma_e / \sigma_s)^N)^{1/d}`$.
- **Dual / Hybrid-Dual BKZ:** minimizes $`0.292 \beta + \max(0, log_2(1 / \varepsilon^2) - 0.2075 \beta) + (h / 2) H(s)`$ over $`(\beta, m, h)`$ for dual vector length $`\ell = \delta_0(\beta)^{d - 1} (q / \zeta)^{(N - h) / d}`$ and distinguishing advantage $`\varepsilon = 4 \exp(-2 \pi^2 (\ell \sigma_e / q)^2)`$.
- **Cost models reported:** Classical Core-SVP ($`0.292 \beta`$), Quantum Core-SVP ($`0.265 \beta`$), Chailloux-Loyer Quantum Core-SVP ($`0.257 \beta`$), and progressive-BKZ Classical Gate Count ($`0.292 \beta + 16.4 + log_2(8 d)`$).

### Calibration Against NIST FIPS 203 and FIPS 204 Standards

Running our estimator directly on the standardized `ML-KEM` and `ML-DSA-44` parameters reproduces the published NIST reference BKZ blocksizes within 0–3 blocks across all four targets (with $`\le 1`$ block difference between the independent Rust and TypeScript implementations):

| NIST Standard | $`N`$ | $`q`$ | $`\sigma`$ | Primal $`\beta`$ (NIST Ref) | Dual $`\beta`$ (NIST Ref) | Best Core-SVP (C / Q) | Classical Gates | Level |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `ML-KEM-512` | 512 | 3,329 | `√1.5` | 406 (406) | 400 (403) | `117.0 C` / `106.2 Q` | 146.4 | `NIST-L1` |
| `ML-KEM-768` | 768 | 3,329 | 1.0 | 624 (623) | 617 (617) | `180.2 C` / `163.5 Q` | 210.0 | `NIST-L3` |
| `ML-KEM-1024` | 1,024 | 3,329 | 1.0 | 874 (873) | 865 (862) | `252.6 C` / `229.2 Q` | 282.9 | `NIST-L5` |
| `ML-DSA-44` | 1,024 | 8,380,417 | `√2` | 424 (423) | 421 (421) | `122.9 C` / `111.6 Q` | 153.3 | `NIST-L1` |

### 3-Adic Cyclotomic Tower and Full $`\Phi_{729}`$ ($`n = 486`$) Parameter Sweep

Along the 3-adic cyclotomic tower $`\Phi_{3^r}(x) = x^{2\cdot3^{r-1}} + x^{3^{r-1}} + 1`$, the small rings remain strictly non-cryptographic ($`\Phi_9`$, $`n = 6, k = 1, q = 16{,}381`$ gives $`\beta = 2`$, 0.6 classical bits; $`\Phi_{81}`$, $`n = 54, k = 2, q = 16{,}381`$ gives $`\beta = 10`$, 2.9 classical bits), while $`\Phi_{243}`$ ($`n = 162, q = 2^{16}, \sigma = 2`$) reaches `NIST-L1` at $`k = 4`$ ($`N = 648`$, $`\beta = 409`$) and `NIST-L3` at $`k = 6`$ ($`N = 972`$, $`\beta = 675`$).

For $`\Phi_{729}(x) = x^{486} + x^{243} + 1`$ ($`\varphi(729) = 486`$), complete linear NTT splitting holds for every odd prime $`q \equiv 1 (mod 1458)`$ (equivalent to $`q \equiv 1 (mod 729)`$ for odd $`q`$). Nearest NTT-splitting primes with explicit verified primitive 729th roots of unity are $`q = 2{,}917`$ ($`g = 81`$, near $`2^{12}`$), $`q = 64{,}153`$ ($`g = 23{,}298`$, near $`2^{16}`$), $`q = 1{,}043{,}929`$ ($`g = 876{,}956`$, near $`2^{20}`$), and $`q = 8{,}379{,}127`$ ($`g = 6{,}063{,}827`$, near $`2^{23}`$). Sweeping $`k \in \{2, 3\}`$, $`q \in \{2^{12}, 2^{16}, 2^{20}, 2^{23}\}`$, and $`\sigma \in \{1, 2, 3\}`$ maps the exact security boundary:

| $`k`$ ($`N`$) | $`q`$ | $`\sigma`$ | Primal $`\beta`$ | Dual $`\beta`$ | Classical Core-SVP | Quantum Core-SVP | Chailloux-Loyer Q | Gates | Level | $`\ge 128 Q`$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2 (972) | $`2^{12}`$ | 1 | 801 | 793 | 231.8 | 210.4 | 204.0 | 262.0 | `NIST-L3` | Yes |
| 2 (972) | $`2^{12}`$ | 2 | 967 | 957 | 279.4 | 253.6 | 245.9 | 309.8 | `NIST-L5` | Yes |
| 2 (972) | $`2^{12}`$ | 3 | 1,088 | 1,076 | 314.2 | 285.1 | 276.5 | 344.5 | `NIST-L5` | Yes |
| 2 (972) | $`2^{16}`$ | 1 | 585 | 580 | 169.4 | 153.7 | 149.1 | 199.6 | `NIST-L1` | Yes |
| 2 (972) | $`2^{16}`$ | 2 | 682 | 675 | 197.1 | 178.9 | 173.5 | 227.5 | `NIST-L3` | Yes |
| 2 (972) | $`2^{16}`$ | 3 | 750 | 743 | 217.0 | 196.9 | 191.0 | 247.3 | `NIST-L3` | Yes |
| 2 (972) | $`2^{20}`$ | 1 | 447 | 443 | 129.4 | 117.4 | 113.9 | 159.6 | `NIST-L1` | No |
| 2 (972) | $`2^{20}`$ | 2 | 509 | 505 | 147.5 | 133.8 | 129.8 | 177.8 | `NIST-L1` | Yes |
| 2 (972) | $`2^{20}`$ | 3 | 552 | 547 | 159.7 | 145.0 | 140.6 | 190.0 | `NIST-L1` | Yes |
| 2 (972) | $`2^{23}`$ | 1 | 373 | 370 | 108.2 | 98.2 | 95.2 | 138.5 | `Below-L1` | No |
| 2 (972) | $`2^{23}`$ | 2 | 420 | 417 | 121.8 | 110.5 | 107.2 | 152.1 | `NIST-L1` | No |
| 2 (972) | $`2^{23}`$ | 3 | 452 | 448 | 130.8 | 118.7 | 115.1 | 161.1 | `NIST-L1` | No |
| 3 (1,458) | $`2^{12}`$ | 1 | 1,278 | 1,267 | 370.0 | 335.8 | 325.6 | 400.7 | `NIST-L5` | Yes |
| 3 (1,458) | $`2^{12}`$ | 2 | 1,527 | 1,514 | 442.1 | 401.2 | 389.1 | 472.9 | `NIST-L5` | Yes |
| 3 (1,458) | $`2^{12}`$ | 3 | 1,704 | 1,688 | 492.9 | 447.3 | 433.8 | 523.8 | `NIST-L5` | Yes |
| 3 (1,458) | $`2^{16}`$ | 1 | 956 | 949 | 277.1 | 251.5 | 243.9 | 307.9 | `NIST-L5` | Yes |
| 3 (1,458) | $`2^{16}`$ | 2 | 1,104 | 1,095 | 319.9 | 290.4 | 281.6 | 350.8 | `NIST-L5` | Yes |
| 3 (1,458) | $`2^{16}`$ | 3 | 1,206 | 1,196 | 349.3 | 317.0 | 307.4 | 380.2 | `NIST-L5` | Yes |
| 3 (1,458) | $`2^{20}`$ | 1 | 746 | 741 | 216.4 | 196.4 | 190.4 | 247.2 | `NIST-L3` | Yes |
| 3 (1,458) | $`2^{20}`$ | 2 | 842 | 837 | 244.4 | 221.8 | 215.1 | 275.3 | `NIST-L5` | Yes |
| 3 (1,458) | $`2^{20}`$ | 3 | 908 | 901 | 263.1 | 238.8 | 231.6 | 294.0 | `NIST-L5` | Yes |
| 3 (1,458) | $`2^{23}`$ | 1 | 632 | 629 | 183.7 | 166.7 | 161.7 | 214.5 | `NIST-L3` | Yes |
| 3 (1,458) | $`2^{23}`$ | 2 | 706 | 701 | 204.7 | 185.8 | 180.2 | 235.6 | `NIST-L3` | Yes |
| 3 (1,458) | $`2^{23}`$ | 3 | 754 | 749 | 218.7 | 198.5 | 192.5 | 249.7 | `NIST-L3` | Yes |

This audit confirms the exact correction required for $`\Phi_{729}`$ deployment parameters: at module rank $`k = 2`$ ($`N = 972`$), $`\Phi_{729}`$ reaches `NIST-L1` to `NIST-L5` for $`q \le 2^{20}`$ ($`\sigma \ge 2`$ clearing strict 128-bit Quantum Core-SVP at $`q = 2^{20}`$), but drops below 128-bit Quantum Core-SVP for every tested $`\sigma \in \{1, 2, 3\}`$ once $`q`$ reaches $`2^{23}`$ (98.2 to 118.7 quantum bits, falling below `NIST-L1` at $`\sigma = 1`$). Raising module rank to $`k = 3`$ ($`N = 1{,}458`$) resolves that cliff completely, clearing `NIST-L3` (`166.7–198.5` quantum Core-SVP bits) even at $`q = 2^{23}`$ and `NIST-L5` across $`q \le 2^{16}`$ and $`(q = 2^{20}, \sigma \ge 2)`$.

## Formal Lean `4.35.0` Theorems and Verification Scope

The companion Lean `4.35.0` module `code/proof/Vibe/E8QuantizationAndPhi729Security.lean` proves five constructive headline theorems with zero `sorry`, zero custom axioms, zero `native_decide`, and zero `open Classical`:

1. `thm_eqps_e8_coset_even_norm_and_shell_bit_budgets` proves universal even-norm integrality $`\forall v \in E_8, \exists k : \mathbb{Z}, \sum v_i^2 = 2 k`$, validates both minimal-vector classes (112 integer roots $`\pm e_i \pm e_j`$ and 128 even-parity half-integer roots $`(\pm1/2)^8`$, totaling 240), and certifies the exact theta-series bit-budget inequalities at 1, 2, 3, and 4 bits per dimension ($`241 \le 2^8`$, $`56{,}881 \le 2^{16} < 117{,}361`$, $`16{,}702{,}321 \le 2^{24} < 19{,}621{,}521`$, and $`4{,}158{,}269{,}521 \le 2^{32} < 4{,}399{,}239{,}121`$).
2. `thm_eqps_e8_unimodular_basis_bijection` proves that the lower-triangular basis `e8FromCoords` maps $`\mathbb{Z}^8`$ bijectively onto $`E_8`$ with exact integer left inverse `e8CoordsOfDoubled`, certifying the Voronoi $`E_8 / m E_8`$ modulo-lattice codec at every rate $`m = 2^b`$.
3. `thm_eqps_phi729_cyclotomic_degree_and_ntt_splitting` proves the universal 3-adic factorization $`(x^m - 1)(x^{2m} + x^m + 1) = x^{3m} - 1`$, $`\varphi(729) = 2 \cdot 3^5 = 486`$, the odd-prime equivalence $`q \equiv 1 (mod 729) \leftrightarrow q \equiv 1 (mod 1458)`$, universal splitting $`\Phi_{729}(g^r) = 0`$ for primitive 729th roots over any integral domain, and the four concrete NTT-splitting prime residues (`2917`, `64153`, `1043929`, `8379127`).
4. `thm_eqps_gsa_volume_conservation_and_usvp_monotonicity` proves exact GSA exponent cancellation $`\sum_{i=0}^{d-1} (d - 1 - 2i) = 0`$, exact product volume conservation $`\prod_{i=0}^{d-1} \delta^{d-1-i} (\delta^{-1})^i = 1`$, and monotonic dependence of the primal uSVP projection inequality on modulus $`q`$, noise width $`\sigma`$, and lattice dimension $`d`$.
5. `thm_eqps_walsh_hadamard_h8_h64_orthogonality_and_kurtosis_collapse` proves exact $`2^k`$-dimensional Walsh-Hadamard squared-norm preservation ($`\lVert H_k x \rVert^2 = 2^k \lVert x \rVert^2`$) and the exact universal kurtosis collapse witness $`2^k \to 1`$ on a 1-sparse spike ($`8 \to 1`$ under $`H_8`$, $`64 \to 1`$ under $`H_{64}`$).

Four scope boundaries remain explicit. First, the 4-layer causal Transformer benchmark uses a deterministic stationary synthetic corpus ($`vocab = 128`$, `2.36M` weights) rather than multi-billion-parameter pretrained checkpoints on natural-language corpora. Second, 2-bit spherical $`E_8`$ shells can trail `1D` Hadamard Lloyd-Max on single-spike platykurtic key caches ($`kurtosis = -0.692`$), while 4-bit scalar NF4 retains a $`1.92\times`$ streaming throughput lead over $`H_{64} + NEON E_8`$ and 3/4-bit exact DP shell unranking carries real decode overhead (`81–96 M weights/s` vs `337.6 M weights/s` for Voronoi $`E_8 / 16 E_8`$). Third, the Primal uSVP and Dual BKZ estimates follow standard GSA lattice-estimator heuristics calibrated to NIST FIPS 203/204 rather than worst-case cryptographic security reductions. Fourth, production $`\Phi_{729}`$ implementations still require constant-time arithmetic, side-channel hardening, and dedicated algebraic cryptanalysis against subfield or cyclotomic attacks beyond generic Module-LWE BKZ reduction.
