# Lattice Quantization and Hyperbolic Cryptography on `{3,4,3,4}`

Three discrete structures associated with the right-angled `{3,4,3,4}` hyperbolic honeycomb extend directly into neural compression, algebraic hash and lattice cryptography, and formal parallel graph reduction. First, pairing orthonormal Walsh-Hadamard incoherence with exact `O(d)` Conway-Sloane nearest-point quantizers on spherical shells of `D₄` and `E₈` compresses heavy-tailed Transformer KV-caches and SwiGLU layers at 2, 3, and 4 bits per weight under strict theta-series rate budgets. Second, quotienting the honeycomb reflection group `W(Γ₂₄)` into `G_{640,D₅} = Cay(ℤ₂⁶ × D₅, S₂₄)` and into the finite orthogonal group `O₁(5, 𝔽₅)` (with simple index-2 subgroup `Ω(5, 𝔽₅) ≅ PSp(4, 𝔽₅)`) exposes the exact spectral, girth, and cryptanalytic contrast between toy Cayley expanders and larger non-Abelian matrix groups, while encoding cyclotomic `ℤ[ζ₉]` Ring-LWE messages in the unimodular coset code `E₈ / 2 ℤ⁸` delivers a `+3.01 dB` error-correction margin at exact `1.00` bit per coefficient. Third, an explicit half-edge port-map interaction net proves one-step Church-Rosser confluence inside the Lean `4.35.0` kernel even when distinct active pairs share direct auxiliary wires or closed loops.

All numerical benchmarks are produced by the pure-`std` Rust engine in `code/compute/physics/e8-quant-and-expander-crypto-rust/` (recorded in `results-full.json`, zero PRNGs) and cross-checked deterministically by `test/verify/lattice-quantization-and-hyperbolic-crypto.ts` across seven fail-closed gates and eight live perturbed-computation mutants. Four substantive constructive headline theorems are formalized with zero `sorry`, zero custom axioms, zero `native_decide`, and zero `open Classical` in `code/proof/Vibe/LatticeQuantizationAndHyperbolicCrypto.lean`.

## Transformer Weight and KV-Cache Quantization on `D₄` and `E₈`

Independent scalar quantizers round each coordinate separately on a 1D grid, losing both the high-dimensional Voronoi packing advantage of root lattices and the concentration of Gaussian vectors onto thin spherical shells. In eight dimensions, the even unimodular lattice `E₈ = D₈ ∪ (D₈ + (1/2)⁸)` has unit covolume `det(E₈) = 1`, `240` minimal vectors of squared norm `2`, and exact theta series `Θ_{E₈}(q) = 1 + 240 ∑_{k ≥ 1} σ₃(k) q^{2k}`. Counting every lattice vector of squared norm at most `2 K` fixes an exact rate-bounded spherical codebook with zero excess bit budget.

| Lattice | Bit Rate | Max Shell `K` | Max Squared Norm `2 K` | Exact Codepoints `N(2 K)` | Bit Budget `2^{d b}` | Effective Bits per Dim |
| --- | --- | --- | --- | --- | --- | --- |
| `D₄` | `2`-bit | `4` | `8` | `169` | `256` | `1.850` |
| `D₄` | `3`-bit | `20` | `40` | `3,961` | `4,096` | `2.988` |
| `D₄` | `4`-bit | `80` | `160` | `63,121` | `65,536` | `3.987` |
| `E₈` | `2`-bit | `5` | `10` | `56,881` | `65,536` | `1.975` |
| `E₈` | `3`-bit | `22` | `44` | `16,702,321` | `16,777,216` | `2.999` |
| `E₈` | `4`-bit | `89` | `178` | `4,158,269,521` | `4,294,967,296` | `3.994` |

Heavy-tailed Transformer activations and key caches concentrate extreme variance into a few outlier channels. Multiplying each 64-element group by a deterministic Rademacher sign pattern `D` and the orthonormal Walsh-Hadamard transform `H₆₄` spreads outlier energy uniformly across all 64 coordinates while preserving Euclidean norm and quantization squared error identically (`‖x − x̂‖² = ‖H₆₄ D x − q‖²`). On the benchmark Transformer block (`d_model = 256`, `d_ff = 512`, `4` heads of `d_head = 64`, `seq_len = 64`, `vocab = 256`, with `35×` and `18×` key-channel spikes and `12×` value spikes), `H₆₄ D` collapses key-cache excess kurtosis from `89.59` down to `0.0633`.

Every quantizer is evaluated with identical per-64-element group scaling across streaming causal attention KV-caches, SwiGLU MLP layers (`W_gate`, `W_up`, `W_down` with `10×` to `22×` channel spikes), and an end-to-end 1-layer Transformer next-token perplexity proxy `exp(D_KL(P_ref ‖ P_quant))`. Both raw and Hadamard-rotated 1D baselines (uniform `INT`, optimal Gaussian 1D Lloyd-Max, and 16-level QLoRA NF4) are included so the effect of Walsh-Hadamard rotation is separated cleanly from the lattice geometry.

| Quantizer | Bits | KV MSE | Attn Softmax KL | Attn Rel L2 | MLP Out Rel L2 | Block PPL Ratio |
| --- | --- | --- | --- | --- | --- | --- |
| `int_uniform` | `2` | `40.541` | `10.8874` | `1.3680` | `2.0120` | `5.7729` |
| `lloyd_max_1d` | `2` | `5.645` | `1.3701` | `0.7800` | `0.9427` | `3.3466` |
| `lloyd_max_1d_hadamard` | `2` | `0.790` | `1.2300` | `0.7591` | `0.7854` | `2.6573` |
| `d4_hadamard` | `2` | `0.854` | `1.1107` | `0.7368` | `0.7821` | `2.7341` |
| `e8_hadamard` | `2` | `0.590` | `0.5306` | `0.5694` | `0.7672` | `2.2675` |
| `int_uniform` | `3` | `6.302` | `4.9173` | `0.9910` | `0.3644` | `2.7580` |
| `lloyd_max_1d_hadamard` | `3` | `0.234` | `0.2295` | `0.3931` | `0.4760` | `1.7468` |
| `d4_hadamard` | `3` | `0.225` | `0.2063` | `0.3618` | `0.4747` | `1.2309` |
| `e8_hadamard` | `3` | `0.205` | `0.1634` | `0.3187` | `0.4341` | `1.4416` |
| `int_uniform` | `4` | `1.023` | `1.5878` | `0.7671` | `0.1111` | `1.9373` |
| `qlora_nf4` | `4` | `0.194` | `0.4029` | `0.4219` | `0.0950` | `1.3979` |
| `qlora_nf4_hadamard` | `4` | `0.086` | `0.0610` | `0.2071` | `0.2617` | `1.0801` |
| `lloyd_max_1d_hadamard` | `4` | `0.072` | `0.0323` | `0.1688` | `0.2630` | `1.1163` |
| `d4_hadamard` | `4` | `0.074` | `0.0351` | `0.1604` | `0.2513` | `1.0739` |
| `e8_hadamard` | `4` | `0.063` | `0.0292` | `0.1435` | `0.2358` | `1.1135` |

Single-thread Rust quantize-and-dequantize throughput measured over `2.097M` weights separates decode cost transparently across methods.

| Quantizer | Bits | Weights Processed | Elapsed Time | Throughput |
| --- | --- | --- | --- | --- |
| `int_uniform` | `4` | `2.097M` | `7.0 ms` | `300.6 M weights/s` |
| `lloyd_max_1d` | `2` | `2.097M` | `11.0 ms` | `191.1 M weights/s` |
| `qlora_nf4` | `4` | `2.097M` | `13.2 ms` | `158.8 M weights/s` |
| `e8_hadamard` | `4` | `2.097M` | `31.5 ms` | `66.5 M weights/s` |
| `d4_hadamard` | `2` | `2.097M` | `41.1 ms` | `51.0 M weights/s` |
| `e8_hadamard` | `2` | `2.097M` | `41.2 ms` | `51.0 M weights/s` |

Two concrete engineering regimes stand out from these numbers. First, at 2 bits and on outlier-heavy streaming KV-caches at every bit width, `E₈` with Walsh-Hadamard rotation wins decisively: 2-bit attention KL drops `2.32×` below Hadamard Lloyd-Max (`0.5306` vs `1.2300`) and `20.5×` below uniform `INT2` (`10.8874`), while 4-bit attention KL drops `13.8×` below raw QLoRA NF4 (`0.0292` vs `0.4029`) and `2.08×` below Hadamard NF4 (`0.0610`). Second, at 4 bits on weights whose outlier spikes align cleanly with the per-group quantization axis (`W_down` rows in the SwiGLU layer), raw per-group QLoRA NF4 isolates each outlier row inside its own scale factor without cross-row bleeding (`MLP Rel L2 = 0.0950` vs `0.2358` for 2D-Hadamard `E₈`), runs `2.39×` faster in software (`158.8` vs `66.5 M weights/s`), and keeps full-block 4-bit perplexity ratios within a few percent once paired with Hadamard rotation (`1.0801` vs `1.1135`). Lattice quantization pays its decode-overhead cost most strongly in ultra-low-bit (`2`-bit) compression and orthogonal outlier-heavy KV-caches rather than replacing 4-bit scalar NF4 everywhere.

## Hyperbolic Expander Cryptography on `G_{640,D₅}` and `O₁(5, 𝔽₅)`

Right-angled `{3,4,3,4}` reflection quotients yield explicit Cayley-graph walk hashes of Tillich-Zémor and Charles-Goren-Lauter form `H(m₁ ‖ m₂) = H(m₁) · H(m₂)`. Comparing two quotients of `W(Γ₂₄)` exposes why algebraic structure, girth, and group order govern cryptographic viability.

In the small non-bipartite degree-24 quotient `G_{640,D₅} = Cay(ℤ₂⁶ × D₅, S₂₄)`, the group order is `640`, exact spectral ratio is `λ₂ / d = (16 + φ) / 24 ≈ 0.7341`, and a length-16 walk reaches total variation distance `4.65 × 10⁻³` from uniform. As a hash target, however, `G_{640,D₅}` fails immediately on two structural grounds: its order hits the birthday collision bound around `√640 ≈ 25` messages (`1` observed collision on `40` messages vs `1.22` expected), and it contains explicit girth-3 triangle collisions such as `s₁ s₁₇ s₂₂ = 1` alongside `96` commuting 4-cycles.

Reducing the exact integer Lorentzian reflections `R_a = I − 2 n_a n_a^T J` (`n_a = (r_a, 1)` for `r_a ∈ D₄`, `J = diag(1, 1, 1, 1, −1)`) modulo `5` embeds `W(Γ₂₄)` into `O₁(5, 𝔽₅)` of order `9,360,000`. All `24` generators preserve `J` modulo `5`, are distinct involutions with `det(R_a) = −1 ≡ 4 (mod 5)`, and preserve all `96` commuting facet pairs of `Γ₂₄`. Because `det = −1`, raw `O₁(5, 𝔽₅)` has zero odd cycles (`girth = 4`), yet it leaks message-length parity via `det(H(m)) = (−1)^{|m|}` and admits trivial 4-cycle collisions `R_a R_b = R_b R_a` on every commuting pair. Restricting to a symmetric 16-element set `S₁₆` of non-commuting length-2 products `R_a R_b` selected greedily to forbid order-3 cycles places the walk strictly inside the finite simple group `Ω(5, 𝔽₅) ≅ PSp(4, 𝔽₅)` of order `4,680,000`, removing both the determinant parity leak and all commuting 4-cycles while preserving exact girth `4`.

| Expander Group | Group Order | Gen Degree | Exact Girth | Spectral Ratio `λ₂/d` | Strict Avalanche (SAC) | Birthday Collision Check |
| --- | --- | --- | --- | --- | --- | --- |
| `G_{640,D₅}` (`S₂₄`) | `640` | `24` | `3` (`[1,17,22]`) | `0.7341` (exact) | `0.4551` (`10`-bit) | `1` on `N = 40` (`1.22` exp) |
| `O₁(5, 𝔽₅)` (`S₂₄`) | `9,360,000` | `24` | `4` (bipartite) | `0.5833` on `Q(4, 𝔽₅)` | `det` parity leak | `96` commuting 4-cycles |
| `Ω(5, 𝔽₅)` (`S₁₆`) | `4,680,000` | `16` | `4` (simple) | `0.8063` on `Q(4, 𝔽₅)` | `0.5000` (`54`-bit) | `4` on `N = 5000` (`2.67` exp) |
| `Ω(5, 𝔽_{65521})` (`S₁₆`) | `~1.44 × 10^{48}` | `16` | `≥ 4` (simple) | Large-prime lift | `0.4947` (`256`-bit) | `0` collisions observed |

Spectral mixing for `O₁(5, 𝔽₅)` and `Ω(5, 𝔽₅)` is computed exactly via full cyclic Jacobi diagonalization of the `156 × 156` Schreier adjacency matrix on the isotropic points of the parabolic quadric `Q(4, 𝔽₅)`. On `Ω(5, 𝔽₅)`, single-bit input flips across `2,000` 32-byte messages flip `50.00%` of output bits (`0.500009`), and lifting the same 16 generators to `𝔽_{65521}` (`16`-bit matrix entries packed directly into `256` output bits without extra whitening) achieves `49.47%` mean Hamming distance across `256` bits.

These Cayley-graph hashes are exploratory algebraic primitives and are not NIST-standardized cryptographic hash functions. Multiplicative matrix hashes remain exposed to specialized subgroup, lifting, and word-problem cryptanalysis (analogous to Grassl and Petit-Quisquater attacks on `SL₂(𝔽_{2^n})` Tillich-Zémor hashes), and `O₁(5, 𝔽₅)` has only `23.2` bits of state (`22.2` bits in `Ω(5, 𝔽₅)`), making large prime moduli `p` and domain-separated non-commuting generator schedules mandatory even for research evaluation.

## Cyclotomic `ℤ[ζ₉]` Ring-LWE and `E₈` CVP Error Correction

The ninth cyclotomic ring `ℤ[ζ₉] = ℤ[x] / (Φ₉(x))` with minimal polynomial `Φ₉(x) = x⁶ + x³ + 1` has degree `6`, discriminant `−3⁹ = −19,683`, and exact algebraic norm `N_{ℚ(ζ₉)/ℚ}(1 − ζ₉) = 3`. Choosing the prime modulus `q = 12,241 ≡ 1 (mod 18)` splits `Φ₉(x)` completely into linear factors over `𝔽_q`.

Because `2 ℤ⁸` sits inside `E₈` with index `det(2 ℤ⁸) / det(E₈) = 256 = 2⁸`, the quotient `E₈ / 2 ℤ⁸` carries exactly `8` message bits per `8` Ring-LWE coefficients (`1.00` bit per coefficient, matching scalar Babai rounding `ℤ⁸ / 2 ℤ⁸` bit for bit). Embedding a message `m ∈ {0, ..., 255}` as `(q / 2) u_m (mod q)` separates every distinct codeword pair by squared Euclidean distance at least `2 (q / 2)²` instead of `(q / 2)²`, doubling the tolerable noise variance (`+3.0103 dB`) with an `O(8)` Conway-Sloane CVP decoder. The 4D sublattice quotient `D₄ / 2 ℤ⁴` has index `8` (`0.75` bits per coefficient, matching NewHope-style reconciliation at lower rate).

| Noise `σ / q` | Noise `σ` (mod `12241`) | Trials | Babai `ℤ⁸` (`1.00` b/dim) | `D₄` CVP (`0.75` b/dim) | `E₈` CVP (`1.00` b/dim) |
| --- | --- | --- | --- | --- | --- |
| `0.055` | `673.3` | `4,000` | `0 / 4000` (`0.00%`) | `0 / 4000` (`0.00%`) | `0 / 4000` (`0.00%`) |
| `0.068` | `832.4` | `4,000` | `10 / 4000` (`0.25%`) | `0 / 4000` (`0.00%`) | `0 / 4000` (`0.00%`) |
| `0.080` | `979.3` | `4,000` | `55 / 4000` (`1.38%`) | `2 / 4000` (`0.05%`) | `4 / 4000` (`0.10%`) |
| `0.095` | `1162.9` | `4,000` | `260 / 4000` (`6.50%`) | `17 / 4000` (`0.43%`) | `66 / 4000` (`1.65%`) |
| `0.115` | `1407.7` | `4,000` | `854 / 4000` (`21.35%`) | `159 / 4000` (`3.98%`) | `451 / 4000` (`11.28%`) |
| `0.140` | `1713.7` | `4,000` | `1828 / 4000` (`45.70%`) | `724 / 4000` (`18.10%`) | `1418 / 4000` (`35.45%`) |

At `σ / q = 0.068`, `E₈` CVP achieves `0 / 4000` decryption failures while equal-rate Babai rounding suffers `10 / 4000` failures. At `σ / q = 0.080`, `E₈` CVP cuts decryption failures by `13.75×` (`4` vs `55`) at identical `1.00` bit per coefficient throughput. Because degree `6` alone is far below post-quantum lattice-attack thresholds, `ℤ[ζ₉]` serves as an exact low-degree algebraic prototype rather than a standalone security parameter set (production security requires higher cyclotomic conductors or high-rank module-LWE over `ℤ[ζ₉]^k`).

## Formal Lean `4.35.0` Half-Edge Port-Map Confluence and Algebraic Theorems

Proving interaction-net confluence purely by vertex-disjointness leaves open the case in which two active pairs share direct auxiliary-port wires, where firing one redex rewires a port that the second redex immediately reads. Modeling an interaction net explicitly as a loopless involution `w : Port α → Port α` (`w (w p) = p`, `w p ≠ p`, with `slot = 0` principal and `slot ∈ {1, 2}` auxiliary) resolves this completely via the half-edge contraction `splice w a b`, which wires `w a ↔ w b` and retires `a ↔ b` (leaving `w` unchanged when `w a = b`).

Because every Lafont rewrite (annihilation, commutation with fresh cross-wired cells, and erasure splitting) decomposes into a finite list `spliceList` of contractions on ports belonging solely to its active pair and fresh cells, proving unconditional commutation of `splice` across zero, one, and two shared wires establishes exact one-step Church-Rosser confluence across arbitrary shared auxiliary wires and closed loops.

The companion Lean `4.35.0` module `code/proof/Vibe/LatticeQuantizationAndHyperbolicCrypto.lean` proves four substantive headline theorems with zero `sorry`, zero custom axioms, zero `native_decide`, and zero `open Classical`:

1. `thm_lqhc_port_map_interaction_net_confluence` proves that `splice` preserves `IsPortWiring`, proves unconditional one-step commutation `splice (splice w a₁ b₁) a₂ b₂ = splice (splice w a₂ b₂) a₁ b₁` for all four pairwise distinct ports regardless of shared wires or closed loops, lifts commutation to arbitrary disjoint `spliceList` rewrites, and proves one-step commutation of `annihilateStep` on any two distinct active pairs in any half-edge port net.
2. `thm_lqhc_walsh_hadamard_norm_and_mse_preservation` proves constructively for every dimension `2^k` (`k : ℕ`) over `ℚ` that the recursive Walsh-Hadamard transform satisfies `‖H_k x‖² = 2^k ‖x‖²` and `H_k (H_k x) = 2^k x`, that Rademacher sign flips preserve norm and are involutive, and that original-domain reconstruction error equals Hadamard-domain quantization error identically.
3. `thm_lqhc_cyclotomic_z9_ring_and_e8_margin` bridges to `Vibe.Ninth` to prove `ζ₉⁶ + ζ₉³ + 1 = 0`, `ζ₉⁹ = 1`, exact ring-homomorphism multiplicativity of the six-fold Galois field norm `ninthFieldNorm (x * y) = ninthFieldNorm x * ninthFieldNorm y`, exact ramified-prime norm `N(1 − ζ₉) = 3`, and constructive proof that every distinct pair `u, v ∈ E₈ = D₈ ∪ (D₈ + (1/2)⁸)` satisfies `∑ (u_i − v_i)² ≥ 2`.
4. `thm_lqhc_cayley_hash_homomorphism_and_invariance` proves over any monoid `G` left-translation equivariance `cayleyWalk gen (g * h) m = g * cayleyWalk gen h m`, exact concatenation homomorphism `H(m₁ ++ m₂) = H(m₁) * H(m₂)`, collision extension `H(p ++ m₁ ++ s) = H(p ++ m₂ ++ s)`, explicit involution backtracking and commuting-pair collisions, and exact determinant-parity leakage for reflection generators.

## Verification Scope and Honest Boundaries

Four boundaries sit explicitly outside these theorems and benchmarks. First, the Transformer quantization study measures deterministic synthetic heavy-tailed attention, KV-cache, and SwiGLU layers rather than multi-billion-parameter pretrained language-model perplexity across standard text corpora. Second, at 4 bits on row-aligned outlier weights, raw QLoRA NF4 avoids cross-row outlier spreading and decodes `2.39×` faster than software `E₈ + H₆₄`. Third, Cayley-graph matrix hashes over `G_{640,D₅}` and `O₁(5, 𝔽_p)` are not NIST-standardized and require dedicated subgroup and word-problem cryptanalysis before any production security claim. Fourth, cyclotomic `ℤ[ζ₉]` has degree `6` and demonstrates the exact `E₈ / 2 ℤ⁸` CVP error-correction margin rather than providing full post-quantum key-size parameters without module rank scaling.
