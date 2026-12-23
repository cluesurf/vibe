# Lattice Quantization and Hyperbolic Cryptography on $`\{3,4,3,4\}`$

Three discrete structures associated with the right-angled $`\{3,4,3,4\}`$ hyperbolic honeycomb extend directly into neural compression, algebraic hash and lattice cryptography, and formal parallel graph reduction. First, pairing orthonormal Walsh-Hadamard incoherence with exact $`O(d)`$ Conway-Sloane nearest-point quantizers on spherical shells of $`D_4`$ and $`E_8`$ compresses heavy-tailed Transformer KV-caches and SwiGLU layers at 2, 3, and 4 bits per weight under strict theta-series rate budgets. Second, quotienting the honeycomb reflection group $`W(\Gamma_{24})`$ into $`G_{640,D_5} = Cay(\mathbb{Z}_2^6 \times D_5, S_{24})`$ and into the finite orthogonal group $`O_1(5, \mathbb{F}_5)`$ (with simple index-2 subgroup $`\Omega(5, \mathbb{F}_5) \cong PSp(4, \mathbb{F}_5)`$) exposes the exact spectral, girth, and cryptanalytic contrast between toy Cayley expanders and larger non-Abelian matrix groups, while encoding cyclotomic $`\mathbb{Z}[\zeta_9]`$ Ring-LWE messages in the unimodular coset code $`E_8 / 2 \mathbb{Z}^8`$ delivers a `+3.01 dB` error-correction margin at exact 1.00 bit per coefficient. Third, an explicit half-edge port-map interaction net proves one-step Church-Rosser confluence inside the Lean `4.35.0` kernel even when distinct active pairs share direct auxiliary wires or closed loops.

All numerical benchmarks are produced by the pure-`std` Rust engine in `code/compute/physics/e8-quant-and-expander-crypto-rust/` (recorded in `results-full.json`, zero PRNGs) and cross-checked deterministically by `test/verify/lattice-quantization-and-hyperbolic-crypto.ts` across seven fail-closed gates and eight live perturbed-computation mutants. Four substantive constructive headline theorems are formalized with zero `sorry`, zero custom axioms, zero `native_decide`, and zero `open Classical` in `code/proof/Vibe/LatticeQuantizationAndHyperbolicCrypto.lean`.

## Transformer Weight and KV-Cache Quantization on $`D_4`$ and $`E_8`$

Independent scalar quantizers round each coordinate separately on a 1D grid, losing both the high-dimensional Voronoi packing advantage of root lattices and the concentration of Gaussian vectors onto thin spherical shells. In eight dimensions, the even unimodular lattice $`E_8 = D_8 \cup (D_8 + (1/2)^8)`$ has unit covolume $`\det(E_8) = 1`$, 240 minimal vectors of squared norm 2, and exact theta series $`\Theta_{E_8}(q) = 1 + 240 \sum_{k \ge 1} \sigma_3(k) q^{2k}`$. Counting every lattice vector of squared norm at most `2 K` fixes an exact rate-bounded spherical codebook with zero excess bit budget.

| Lattice | Bit Rate | Max Shell $`K`$ | Max Squared Norm `2 K` | Exact Codepoints $`N(2 K)`$ | Bit Budget $`2^{d b}`$ | Effective Bits per Dim |
| --- | --- | --- | --- | --- | --- | --- |
| $`D_4`$ | 2-bit | 4 | 8 | 169 | 256 | 1.850 |
| $`D_4`$ | 3-bit | 20 | 40 | 3,961 | 4,096 | 2.988 |
| $`D_4`$ | 4-bit | 80 | 160 | 63,121 | 65,536 | 3.987 |
| $`E_8`$ | 2-bit | 5 | 10 | 56,881 | 65,536 | 1.975 |
| $`E_8`$ | 3-bit | 22 | 44 | 16,702,321 | 16,777,216 | 2.999 |
| $`E_8`$ | 4-bit | 89 | 178 | 4,158,269,521 | 4,294,967,296 | 3.994 |

Heavy-tailed Transformer activations and key caches concentrate extreme variance into a few outlier channels. Multiplying each 64-element group by a deterministic Rademacher sign pattern $`D`$ and the orthonormal Walsh-Hadamard transform $`H_{64}`$ spreads outlier energy uniformly across all 64 coordinates while preserving Euclidean norm and quantization squared error identically ($`\lVert x - \hat{x} \rVert^2 = \lVert H_{64} D x - q \rVert^2`$). On the benchmark Transformer block ($`d_{\mathrm{model}} = 256`$, $`d_{\mathrm{ff}} = 512`$, 4 heads of $`d_{\mathrm{head}} = 64`$, $`seq_{\mathrm{len}} = 64`$, $`vocab = 256`$, with $`35\times`$ and $`18\times`$ key-channel spikes and $`12\times`$ value spikes), $`H_{64} D`$ collapses key-cache excess kurtosis from 89.59 down to 0.0633, and the 2D weight transform $`H_L W H_R^T`$ collapses `W_down` excess kurtosis from 150.35 down to $`-0.1857`$.

Every quantizer is evaluated with identical per-64-element group scaling across streaming causal attention KV-caches, SwiGLU MLP layers (`W_gate`, $`W_{\mathrm{up}}`$, `W_down` with $`10\times`$ to $`22\times`$ channel spikes), and an end-to-end 1-layer Transformer next-token perplexity proxy $`\exp(D_{\mathrm{KL}}(P_{\mathrm{ref}} \lVert P_{\mathrm{quant}}))`$. Both raw and Hadamard-rotated 1D baselines (uniform `INT`, optimal Gaussian 1D Lloyd-Max, and 16-level QLoRA NF4) are included so the effect of Walsh-Hadamard rotation is separated cleanly from the lattice geometry.

| Quantizer | Bits | KV MSE | Attn Softmax KL | Attn Rel L2 | MLP Out Rel L2 | Block PPL Ratio |
| --- | --- | --- | --- | --- | --- | --- |
| `int_uniform` | 2 | 40.541 | 10.8874 | 1.3680 | 2.0120 | 5.7729 |
| `lloyd_max_1d` | 2 | 5.645 | 1.3701 | 0.7800 | 0.9427 | 3.3466 |
| `lloyd_max_1d_hadamard` | 2 | 0.790 | 1.2300 | 0.7591 | 0.7854 | 2.6573 |
| `d4_hadamard` | 2 | 0.854 | 1.1107 | 0.7368 | 0.7821 | 2.7341 |
| `e8_hadamard` | 2 | 0.590 | 0.5306 | 0.5694 | 0.7672 | 2.2675 |
| `int_uniform` | 3 | 6.302 | 4.9173 | 0.9910 | 0.3644 | 2.7580 |
| `lloyd_max_1d_hadamard` | 3 | 0.234 | 0.2295 | 0.3931 | 0.4760 | 1.7468 |
| `d4_hadamard` | 3 | 0.225 | 0.2063 | 0.3618 | 0.4747 | 1.2309 |
| `e8_hadamard` | 3 | 0.205 | 0.1634 | 0.3187 | 0.4341 | 1.4416 |
| `int_uniform` | 4 | 1.023 | 1.5878 | 0.7671 | 0.1111 | 1.9373 |
| $`qlora_{\mathrm{nf4}}`$ | 4 | 0.194 | 0.4029 | 0.4219 | 0.0950 | 1.3979 |
| `qlora_nf4_hadamard` | 4 | 0.086 | 0.0610 | 0.2071 | 0.2617 | 1.0801 |
| `lloyd_max_1d_hadamard` | 4 | 0.072 | 0.0323 | 0.1688 | 0.2630 | 1.1163 |
| `d4_hadamard` | 4 | 0.074 | 0.0351 | 0.1604 | 0.2513 | 1.0739 |
| `e8_hadamard` | 4 | 0.063 | 0.0292 | 0.1435 | 0.2358 | 1.1135 |

Single-thread Rust software quantize-and-reconstruct throughput measured over `2.097M` weights separates computational cost transparently across methods.

| Quantizer | Bits | Weights Processed | Elapsed Time | Software Quantize-and-Reconstruct Throughput |
| --- | --- | --- | --- | --- |
| `int_uniform` | 4 | `2.097M` | $`4.3\,\mathrm{ms}`$ | `484.4 M weights/s` |
| `lloyd_max_1d` | 2 | `2.097M` | $`5.9\,\mathrm{ms}`$ | `355.4 M weights/s` |
| $`qlora_{\mathrm{nf4}}`$ | 4 | `2.097M` | $`10.0\,\mathrm{ms}`$ | `209.6 M weights/s` |
| `d4_hadamard` | 2 | `2.097M` | $`22.1\,\mathrm{ms}`$ | `95.0 M weights/s` |
| `e8_hadamard` | 4 | `2.097M` | $`22.2\,\mathrm{ms}`$ | `94.6 M weights/s` |
| `e8_hadamard` | 2 | `2.097M` | $`30.1\,\mathrm{ms}`$ | `69.7 M weights/s` |

Two concrete engineering regimes stand out from these numbers. First, at 2 bits and on outlier-heavy streaming KV-caches at every bit width, $`E_8`$ with Walsh-Hadamard rotation wins decisively: 2-bit attention KL drops $`2.32\times`$ below Hadamard Lloyd-Max (0.5306 vs 1.2300) and $`20.5\times`$ below uniform `INT2` (10.8874), while 4-bit attention KL drops $`13.8\times`$ below raw QLoRA NF4 (0.0292 vs 0.4029) and $`2.08\times`$ below Hadamard NF4 (0.0610). Second, at 4 bits on weights whose outlier spikes align cleanly with the per-group quantization axis (`W_down` rows in the SwiGLU layer), raw per-group QLoRA NF4 isolates each outlier row inside its own scale factor without cross-row bleeding ($`MLP Rel L2 = 0.0950`$ vs 0.2358 for 2D-Hadamard $`E_8`$), runs $`2.22\times`$ faster in software quantize-and-reconstruct throughput (209.6 vs `94.6 M weights/s`), and keeps full-block 4-bit perplexity ratios within a few percent once paired with Hadamard rotation (1.0801 vs 1.1135). Furthermore, while 2-bit $`E_8`$ (56,881 codepoints) fits inside a flat lookup table, 3-bit (`16.70M` codepoints) and 4-bit (`4.16B` codepoints) $`E_8`$ inference decoding from packed bitstreams additionally requires combinatorial shell unranking beyond flat LUT size. Lattice quantization pays its decode-overhead cost most strongly in ultra-low-bit (2-bit) compression and orthogonal outlier-heavy KV-caches rather than replacing 4-bit scalar NF4 everywhere.

## Hyperbolic Expander Cryptography on $`G_{640,D_5}`$ and $`O_1(5, \mathbb{F}_5)`$

Right-angled $`\{3,4,3,4\}`$ reflection quotients yield explicit Cayley-graph walk hashes of Tillich-Zémor and Charles-Goren-Lauter form $`H(m_1 \lVert m_2) = H(m_1) \cdot H(m_2)`$. Comparing two quotients of $`W(\Gamma_{24})`$ exposes why algebraic structure, girth, and group order govern cryptographic viability.

In the small non-bipartite degree-24 quotient $`G_{640,D_5} = Cay(\mathbb{Z}_2^6 \times D_5, S_{24})`$, the group order is 640, exact spectral ratio is $`\lambda_2 / d = (16 + \varphi) / 24 \approx 0.7341`$, and a length-16 walk reaches total variation distance $`4.65 \times 10^{-3}`$ from uniform. Even with a strictly injective base-23 non-backtracking byte encoding, $`G_{640,D_5}`$ fails immediately as a hash target on two structural grounds: its order hits the birthday collision bound around $`\sqrt{640} \approx 25`$ messages (1 observed collision on 40 messages vs 1.22 expected), and it contains explicit girth-3 triangle collisions such as $`s_1 s_{17} s_{22} = 1`$ alongside 96 commuting 4-cycles.

Reducing the exact integer Lorentzian reflections $`R_a = I - 2 n_a n_a^T J`$ ($`n_a = (r_a, 1)`$ for $`r_a \in D_4`$, $`J = \mathrm{diag}(1, 1, 1, 1, -1)`$) modulo 5 embeds $`W(\Gamma_{24})`$ into $`O_1(5, \mathbb{F}_5)`$ of order 9,360,000. All 24 generators preserve $`J`$ modulo 5, are distinct involutions with $`\det(R_a) = -1 \equiv 4 (mod 5)`$, and preserve all 96 commuting facet pairs of $`\Gamma_{24}`$. Because $`\det = -1`$, raw $`O_1(5, \mathbb{F}_5)`$ has zero odd cycles ($`girth = 4`$), yet it leaks message-length parity via $`\det(H(m)) = (-1)^{|m|}`$ and admits trivial 4-cycle collisions $`R_a R_b = R_b R_a`$ on every commuting pair. Restricting to 8 vertex-disjoint orthogonal reflection pairs ($`r_a \cdot r_b = 0`$, specifically `[0,1], [2,3], [4,6], [5,7], [8,12], [9,13], [10,14], [11,15]`, using 16 distinct facet indices with zero pair-index cycles) places the symmetric 16-element generator set $`S_{16}`$ strictly inside the finite simple group $`\Omega(5, \mathbb{F}_5) \cong PSp(4, \mathbb{F}_5)`$ of order 4,680,000. Every parabolic product $`R_a R_b`$ has order 5 modulo 5 and infinite order in $`O_1(5, \mathbb{Z})`$, removing both the determinant parity leak and all 3-cycles and 4-cycles: exact girth rises to 5 in $`\Omega(5, \mathbb{F}_5)`$ and $`\ge 7`$ in both $`O_1(5, \mathbb{Z})`$ and $`\Omega(5, \mathbb{F}_{65521})`$. Encoding each byte through a bijective 3-symbol base-15 non-backtracking map followed by a fixed invertible 16-step finalization matrix guarantees `0 / 256` single-byte collisions across all 256 distinct 1-byte inputs `[0x00]..[0xFF]` in both $`\Omega(5, \mathbb{F}_5)`$ and $`\Omega(5, \mathbb{F}_{65521})`$.

| Expander Group | Group Order | Gen Degree | Exact Girth | Spectral Ratio $`\lambda_2/d`$ | Strict Avalanche (SAC) | Birthday / 1-Byte Collision Check |
| --- | --- | --- | --- | --- | --- | --- |
| $`G_{640,D_5}`$ ($`S_{24}`$) | 640 | 24 | 3 ($`[1,17,22]`$) | 0.7341 (exact) | 0.4630 (10-bit) | 1 on $`N = 40`$ (1.22 exp) |
| $`O_1(5, \mathbb{F}_5)`$ ($`S_{24}`$) | 9,360,000 | 24 | 4 (bipartite) | 0.5833 on $`Q(4, \mathbb{F}_5)`$ | `det` parity leak | 96 commuting 4-cycles |
| $`\Omega(5, \mathbb{F}_5)`$ ($`S_{16}`$) | 4,680,000 | 16 | 5 (simple) | 0.6548 on $`Q(4, \mathbb{F}_5)`$ | 0.4943 (54-bit) | 0 on 1-byte, 4 on $`N = 5000`$ (2.67 exp) |
| $`\Omega(5, \mathbb{F}_{65521})`$ ($`S_{16}`$) | $`~7.29 \times 10^{47}`$ | 16 | $`\ge 7`$ (simple) | Large-prime lift ($`Z \ge 7`$) | 0.4982 (256-bit raw) | `0 / 256` on 1-byte inputs |

Spectral mixing for $`O_1(5, \mathbb{F}_5)`$ and $`\Omega(5, \mathbb{F}_5)`$ is computed exactly via full cyclic Jacobi diagonalization of the $`156 \times 156`$ Schreier adjacency matrix on the isotropic points of the parabolic quadric $`Q(4, \mathbb{F}_5)`$. On $`\Omega(5, \mathbb{F}_5)`$, single-bit input flips across 2,000 32-byte messages flip 49.43% of output bits (0.494259). Lifting the same vertex-disjoint $`S_{16}`$ generators to $`\mathbb{F}_{65521}`$ gives exact group order $`|\Omega(5, \mathbb{F}_{65521})| = q^4 (q^2 - 1)(q^4 - 1) / 2 \approx 7.29 \times 10^{47}`$ ($`\dim O(5) = 10`$, providing 159.0 bits of algebraic state entropy). Packing the top-left $`4 \times 4`$ submatrix directly into 256 raw output bits without post-whitening yields 49.82% mean Hamming distance (0.498215), with individual bit flip fractions ranging from 0.4095 to 0.6025 due to both the 6 quadratic Lorentzian relations among 16 entries of a 10-dimensional orthogonal group and unwhitened base-2 packing of $`\mathbb{F}_{65521}`$ residues.

These Cayley-graph hashes are exploratory algebraic primitives and are not NIST-standardized cryptographic hash functions. Multiplicative matrix hashes remain exposed to specialized subgroup, lifting, and word-problem cryptanalysis (analogous to Grassl and Petit-Quisquater attacks on $`SL_2(\mathbb{F}_{2^n})`$ Tillich-Zémor hashes), and $`O_1(5, \mathbb{F}_5)`$ has only 23.2 bits of state (22.2 bits in $`\Omega(5, \mathbb{F}_5)`$), making large prime moduli $`p`$, domain-separated non-backtracking generator schedules, and a final entropy extractor mandatory even for research evaluation.

## Cyclotomic $`\mathbb{Z}[\zeta_9]`$ Ring-LWE and $`E_8`$ CVP Error Correction

The ninth cyclotomic ring $`\mathbb{Z}[\zeta_9] = \mathbb{Z}[x] / (\Phi_9(x))`$ with minimal polynomial $`\Phi_9(x) = x^6 + x^3 + 1`$ has degree 6, discriminant $`-3^9 = -19{,}683`$, and exact algebraic norm $`N_{\mathbb{Q}(\zeta_9)/\mathbb{Q}}(1 - \zeta_9) = 3`$. Choosing the prime modulus $`q = 12{,}241 \equiv 1 (mod 18)`$ splits $`\Phi_9(x)`$ completely into linear factors over $`\mathbb{F}_q`$.

Because $`2 \mathbb{Z}^8`$ sits inside $`E_8`$ with index $`\det(2 \mathbb{Z}^8) / \det(E_8) = 256 = 2^8`$, the quotient $`E_8 / 2 \mathbb{Z}^8`$ carries exactly 8 message bits per 8 Ring-LWE coefficients (1.00 bit per coefficient, matching scalar Babai rounding $`\mathbb{Z}^8 / 2 \mathbb{Z}^8`$ bit for bit). Embedding a message $`m \in \{0, \text{–}., 255\}`$ as $`(q / 2) u_m (mod q)`$ separates every distinct codeword pair by squared Euclidean distance at least $`2 (q / 2)^2`$ instead of $`(q / 2)^2`$, doubling the tolerable spherical noise variance (`+3.0103 dB`) with an $`O(8)`$ Conway-Sloane CVP decoder. The 4D sublattice quotient $`D_4 / 2 \mathbb{Z}^4`$ has index 8 (0.75 bits per coefficient, matching NewHope-style reconciliation at lower rate).

To test $`E_8`$ CVP under genuine ring arithmetic rather than synthetic i.i.d. noise alone, we run 4,000 live Ring-LWE trials over $`R_q^4`$ (4 ring slots = 24 coefficients = 3 $`E_8`$ blocks = 12,000 blocks per noise point), executing exact `Z9::mul_mod` key generation ($`b = a \cdot s + e_{\mathrm{pk}}`$), encryption ($`u = a \cdot r + e_u`$, $`v = b \cdot r + e_v + encode(m)`$), and decryption ($`v - s \cdot u`$) with centered ternary $`s, r \in \{-1, 0, 1\}`$.

| Base $`\sigma_{\mathrm{base}} / q`$ | Empirical Residual $`\sigma_{\mathrm{eff}} / q`$ | Power-Basis Lag-3 $`\rho`$ | Blocks ($`R_q^4`$) | Babai $`\mathbb{Z}^8`$ (1.00 b/dim) | $`D_4`$ CVP (0.75 b/dim) | $`E_8`$ CVP (1.00 b/dim) |
| --- | --- | --- | --- | --- | --- | --- |
| 0.018 | 0.0543 | $`+0.4652`$ | 12,000 | 0 (0.00%) | 0 (0.00%) | 0 (0.00%) |
| 0.022 | 0.0664 | $`+0.4652`$ | 12,000 | 8 (0.07%) | 0 (0.00%) | 6 (0.05%) |
| 0.026 | 0.0785 | $`+0.4652`$ | 12,000 | 79 (0.66%) | 4 (0.03%) | 61 (0.51%) |
| 0.032 | 0.0966 | $`+0.4652`$ | 12,000 | 627 (5.23%) | 140 (1.17%) | 595 (4.96%) |
| 0.038 | 0.1147 | $`+0.4652`$ | 12,000 | 2,012 (16.77%) | 659 (5.49%) | 1,840 (15.33%) |
| 0.046 | 0.1389 | $`+0.4627`$ | 12,000 | 4,540 (37.83%) | 2,161 (18.01%) | 4,132 (34.43%) |

Running genuine $`\mathbb{Z}[\zeta_9]`$ multiplication exposes a decisive algebraic effect of non-power-of-two cyclotomics: because $`x^6 = -x^3 - 1`$, the power basis $`\{1, \zeta_9, \text{–}., \zeta_9^5\}`$ is non-orthogonal and induces a strong lag-3 residual correlation $`\rho(e_j, e_{j+3}) = +0.4652`$ in $`r \cdot e_{\mathrm{pk}} - s \cdot e_u + e_v`$. Even under raw correlated power-basis residuals, $`E_8`$ CVP strictly beats equal-rate Babai $`\mathbb{Z}^8`$ at every nonzero failure point (6 vs 8, 61 vs 79, 595 vs 627, 1,840 vs 2,012, 4,132 vs 4,540 out of 12,000 blocks), while $`D_4`$ CVP cuts failures by $`19.75\times`$ at $`\sigma_{\mathrm{base}} / q = 0.026`$ (4 vs 79) at 0.75 bits per coefficient.

For direct comparison, the separate i.i.d. spherical AWGN baseline (representing canonical Minkowski-embedding noise with zero lag-3 correlation across 4,000 trials) isolates the full unattenuated `+3.01 dB` $`E_8`$ Voronoi gain.

| AWGN $`\sigma / q`$ | Noise $`\sigma`$ (mod `12241`) | Trials | Babai $`\mathbb{Z}^8`$ (1.00 b/dim) | $`D_4`$ CVP (0.75 b/dim) | $`E_8`$ CVP (1.00 b/dim) |
| --- | --- | --- | --- | --- | --- |
| 0.055 | 673.3 | 4,000 | `0 / 4000` (0.00%) | `0 / 4000` (0.00%) | `0 / 4000` (0.00%) |
| 0.068 | 832.4 | 4,000 | `10 / 4000` (0.25%) | `0 / 4000` (0.00%) | `0 / 4000` (0.00%) |
| 0.080 | 979.3 | 4,000 | `55 / 4000` (1.38%) | `2 / 4000` (0.05%) | `4 / 4000` (0.10%) |
| 0.095 | `1162.9` | 4,000 | `260 / 4000` (6.50%) | `17 / 4000` (0.43%) | `66 / 4000` (1.65%) |
| 0.115 | `1407.7` | 4,000 | `854 / 4000` (21.35%) | `159 / 4000` (3.98%) | `451 / 4000` (11.28%) |
| 0.140 | `1713.7` | 4,000 | `1828 / 4000` (45.70%) | `724 / 4000` (18.10%) | `1418 / 4000` (35.45%) |

Under spherical AWGN, $`E_8`$ CVP achieves `0 / 4000` failures vs `10 / 4000` for Babai at $`\sigma / q = 0.068`$ and cuts failures by $`13.75\times`$ (4 vs 55) at $`\sigma / q = 0.080`$, whereas raw power-basis $`\mathbb{Z}[\zeta_9]`$ correlation ($`\rho = +0.4652`$) trims that equal-rate margin to $`1.30\times`$ (61 vs 79) unless errors are sampled and decoded in the canonical Minkowski embedding (Lyubashevsky-Peikert-Regev). Because degree 6 alone is far below post-quantum lattice-attack thresholds, $`\mathbb{Z}[\zeta_9]`$ serves as an exact low-degree algebraic prototype rather than a standalone security parameter set (production security requires higher cyclotomic conductors or high-rank module-LWE over $`\mathbb{Z}[\zeta_9]^k`$).

## Formal Lean `4.35.0` Half-Edge Port-Map Confluence and Algebraic Theorems

Proving interaction-net confluence purely by vertex-disjointness leaves open the case in which two active pairs share direct auxiliary-port wires, where firing one redex rewires a port that the second redex immediately reads. Modeling an interaction net explicitly as a loopless involution $`w : Port \alpha \to Port \alpha`$ ($`w (w p) = p`$, $`w p \neq p`$, with $`slot = 0`$ principal and $`slot \in \{1, 2\}`$ auxiliary) resolves this completely via the half-edge contraction `splice w a b`, which wires $`w a \leftrightarrow w b`$ and retires $`a \leftrightarrow b`$ (leaving $`w`$ unchanged when $`w a = b`$).

Because every Lafont rewrite (annihilation, commutation with fresh cross-wired cells, and erasure splitting) decomposes into a finite list `spliceList` of contractions on ports belonging solely to its active pair and fresh cells, proving unconditional commutation of `splice` across zero, one, and two shared wires establishes exact one-step Church-Rosser confluence across arbitrary shared auxiliary wires and closed loops.

The companion Lean `4.35.0` module `code/proof/Vibe/LatticeQuantizationAndHyperbolicCrypto.lean` proves four substantive headline theorems with zero `sorry`, zero custom axioms, zero `native_decide`, and zero `open Classical`:

1. `thm_lqhc_port_map_interaction_net_confluence` proves that `splice` preserves `IsPortWiring`, proves unconditional one-step commutation $`splice (splice w a_1 b_1) a_2 b_2 = splice (splice w a_2 b_2) a_1 b_1`$ for all four pairwise distinct ports regardless of shared wires or closed loops, lifts commutation to arbitrary disjoint `spliceList` rewrites, and proves one-step commutation of `annihilateStep` on any two distinct active pairs in any half-edge port net.
2. `thm_lqhc_walsh_hadamard_norm_and_mse_preservation` proves constructively for every dimension $`2^k`$ ($`k : \mathbb{N}`$) over $`\mathbb{Q}`$ that the recursive Walsh-Hadamard transform satisfies $`\lVert H_k x \rVert^2 = 2^k \lVert x \rVert^2`$ and $`H_k (H_k x) = 2^k x`$, that Rademacher sign flips preserve norm and are involutive, and that original-domain reconstruction error equals Hadamard-domain quantization error identically.
3. `thm_lqhc_cyclotomic_z9_ring_and_e8_margin` bridges to `Vibe.Ninth` to prove $`\zeta_9^6 + \zeta_9^3 + 1 = 0`$, $`\zeta_9^9 = 1`$, exact ring-homomorphism multiplicativity of the six-fold Galois field norm $`ninthFieldNorm (x * y) = ninthFieldNorm x * ninthFieldNorm y`$, exact ramified-prime norm $`N(1 - \zeta_9) = 3`$, and constructive proof that every distinct pair $`u, v \in E_8 = D_8 \cup (D_8 + (1/2)^8)`$ satisfies $`\sum (u_i - v_i)^2 \ge 2`$.
4. `thm_lqhc_cayley_hash_homomorphism_and_invariance` proves over any monoid $`G`$ left-translation equivariance $`cayleyWalk gen (g * h) m = g * cayleyWalk gen h m`$, exact concatenation homomorphism $`H(m_1 ++ m_2) = H(m_1) * H(m_2)`$, collision extension $`H(p ++ m_1 ++ s) = H(p ++ m_2 ++ s)`$, explicit involution backtracking and commuting-pair collisions, and exact determinant-parity leakage for reflection generators.

## Verification Scope and Honest Boundaries

Four boundaries sit explicitly outside these theorems and benchmarks. First, the Transformer quantization study measures deterministic synthetic heavy-tailed attention, KV-cache, and SwiGLU layers rather than multi-billion-parameter pretrained language-model perplexity across standard text corpora. Second, at 4 bits on row-aligned outlier weights, raw QLoRA NF4 avoids cross-row outlier spreading and achieves $`2.22\times`$ higher software quantize-and-reconstruct throughput than $`E_8 + H_{64}`$, while 3-bit and 4-bit $`E_8`$ inference decoding from packed bitstreams additionally requires combinatorial shell unranking beyond flat LUT size. Third, Cayley-graph matrix hashes over $`G_{640,D_5}`$ and $`O_1(5, \mathbb{F}_p)`$ are not NIST-standardized, carry 159.0 bits of state entropy in $`\Omega(5, \mathbb{F}_{65521})`$ ($`\dim O(5) = 10`$) with unwhitened per-bit SAC range $`[0.4095, 0.6025]`$, and require dedicated subgroup and word-problem cryptanalysis before any production security claim. Fourth, cyclotomic $`\mathbb{Z}[\zeta_9]`$ has degree 6 and exhibits $`+0.4652`$ lag-3 power-basis correlation, showing why canonical Minkowski-embedding sampling and higher module rank are necessary to realize the full `+3.01 dB` $`E_8`$ CVP margin at post-quantum security levels.
