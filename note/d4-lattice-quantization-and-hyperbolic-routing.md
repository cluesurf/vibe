# Exact $`D_4`$ Lattice Quantization and Zero-Table $`\{3,4,3,4\}`$ Hyperbolic Routing

Two geometric properties of the $`\{3,4,3,4\}`$ hyperbolic honeycomb and its local 4D $`D_4`$ lattice map directly onto bottlenecks in large-scale neural computation. First, replacing independent scalar rounding on hypercubic $`\mathbb{Z}^4`$ and $`\mathbb{Z}^8`$ grids with the exact $`O(d)`$ Conway-Sloane nearest-point quantizers on $`D_4`$ and $`E_8`$ lowers high-rate equal-volume quantization error by tightening the Voronoi cell around a sphere ($`-8.08\%`$ for $`D_4`$, $`-13.98\%`$ for $`E_8`$), while genuine fixed-rate gain over optimal non-uniform 1D Lloyd-Max and NF4 scalar quantization starts at 8D $`E_8`$. Second, replacing planar Euclidean interconnect grids with right-angled $`\{3,4,3,4\}`$ hyperbolic shells and the boundaryless degree-24 Cayley quotient $`G_{640,D_5} = Cay(\mathbb{Z}_2^6 \times D_5, S_{24})`$ compresses network diameter from polynomial $`O(N^{1/d})`$ to logarithmic $`O(log_{18} N)`$ with zero routing tables on hyperbolic shells and $`O(1)`$ local group-difference stepping on $`G_{640,D_5}`$.

All quantitative benchmarks and fail-closed mutation checks are reproduced deterministically by `test/verify/d4-lattice-quantization-and-hyperbolic-routing.ts` (seven gates and six genuine perturbed-computation mutants with zero random number generators). Five substantive constructive theorems (including both $`D_4`$ and $`E_8`$ nearest-point optimality, plus two private rational constant helpers) are formalized in `code/proof/Vibe/D4LatticeQuantizationAndHyperbolicRouting.lean`, bridging `Vibe.Base.D4Roots` and `Vibe.CuspGrowth`.

## Exact Conway-Sloane Quantizers on $`D_4`$ and $`E_8`$

The 4D checkerboard root lattice is the even-sum integer sublattice

```text
D₄ = { z ∈ ℤ⁴ : z₀ + z₁ + z₂ + z₃ ≡ 0 (mod 2) }
```

Its primitive 4-volume is $`\det(D_4) = 2`$, its shortest nonzero vectors are the 24 roots $`(\pm1, \pm1, 0, 0)`$ of squared norm 2 (three times the 8 nearest neighbors of $`\mathbb{Z}^4`$), and its sphere-packing density $`\Delta(D_4) = \pi^2 / 16`$ is exactly twice the cubic density $`\Delta(\mathbb{Z}^4) = \pi^2 / 32`$. In eight dimensions, the even unimodular lattice $`E_8 = D_8 \cup (D_8 + (1/2)^8)`$ has primitive volume 1, 240 minimal vectors (fifteen times the 16 neighbors of $`\mathbb{Z}^8`$), and packing density $`\Delta(E_8) = \pi^4 / 384`$, which is $`16\times`$ denser than $`\Delta(\mathbb{Z}^8) = \pi^4 / 6144`$.

Finding the closest lattice point to an arbitrary vector $`x \in \mathbb{R}^4`$ in $`D_4`$ requires only $`O(4)`$ arithmetic operations by the Conway-Sloane parity-flip algorithm. First round each coordinate to its nearest integer $`f_i = round(x_i)`$ so that $`|x_i - f_i| \le 1/2`$. If $`\sum f_i`$ is even, then $`f`$ already lies in $`D_4`$ and minimizes $`\lVert x - z \rVert^2`$ across all of $`\mathbb{Z}^4`$. If $`\sum f_i`$ is odd, let $`k`$ be a coordinate maximizing $`|x_i - f_i|`$ and flip only $`f_k`$ to its second-nearest integer $`g_k = f_k + \mathrm{sgn}(x_k - f_k)`$. The resulting vector $`g`$ has even coordinate sum and increases squared distance over $`f`$ by exactly $`1 - 2 |x_k - f_k|`$. Because any valid $`z \in D_4`$ must differ from the odd-sum point $`f`$ in at least one coordinate $`j`$, and every coordinate $`j`$ with $`z_j \neq f_j`$ adds at least $`1 - 2 |x_j - f_j| \ge 1 - 2 |x_k - f_k|`$ to the squared error, $`g`$ is globally optimal over all of $`D_4`$. The $`E_8`$ quantizer runs the identical $`O(8)`$ routine on $`x`$ and on $`x - (1/2)^8`$, adds $`(1/2)^8`$ back to the second candidate, and picks whichever of the two coset projections is closer to $`x`$.

The normalized quantization error per dimension of a lattice $`\Lambda`$ in $`\mathbb{R}^d`$ is its dimensionless second moment

```text
G(Λ) = (1 / d) · (∫_{V(0)} ‖x‖² dx) / Vol(V(0))^{1 + 2/d}
```

For the 24-cell Voronoi region $`V(0)`$ of $`D_4`$, integrating $`\lVert x \rVert^2`$ across the 384 congruent fundamental chambers yields $`I(D_4) = 384 \cdot (1/1152 + 1/720) = 13/15`$, giving $`G(D_4) = 13 / (120 \sqrt{2})`$. Exhaustive neighbor checks on 4,000 deterministic Halton points in $`D_4`$ and 2,000 points in $`E_8`$ confirm 0 suboptimal outputs, and 80,000-point Halton quasi-Monte Carlo integration matches the exact Conway-Sloane moments to within 0.04%.

| Lattice | Dimension | Kissing Number | Packing Ratio | Exact $`G(\Lambda)`$ | Halton $`G(\Lambda)`$ | MSE Reduction | SNR Gain |
| --- | --- | --- | --- | --- | --- | --- | --- |
| $`\mathbb{Z}^4`$ | 4 | 8 | $`1\times`$ | $`1 / 12 = 0.0833333`$ | Exact | 0.00% | `+0.000 dB` |
| $`D_4`$ | 4 | 24 | $`2\times`$ | $`13 / (120 \sqrt{2}) = 0.0766032`$ | 0.0766126 | 8.08% | `+0.366 dB` |
| $`\mathbb{Z}^8`$ | 8 | 16 | $`1\times`$ | $`1 / 12 = 0.0833333`$ | Exact | 0.00% | `+0.000 dB` |
| $`E_8`$ | 8 | 240 | $`16\times`$ | $`929 / 12960 = 0.0716821`$ | 0.0717097 | 13.98% | `+0.654 dB` |

## Equal-Rate Neural Weight and KV-Cache Quantization

To test these geometric bounds on realistic neural and KV-cache statistics without PRNG noise, the verifier generates deterministic 8,192-element vectors from independent 8-prime Halton Box-Muller blocks. The baseline weight distribution is standard isotropic Gaussian (measured excess kurtosis $`-0.005`$). The Transformer KV-cache distribution injects 5% deterministic $`4\sigma`$ channel outliers, raising raw excess kurtosis to 10.88. Applying an orthonormal group-64 Walsh-Hadamard transform ($`H_{64}`$, requiring only deterministic additions and subtractions) spreads outlier energy isotropically across each 64-element group and reduces excess kurtosis from 10.88 to 0.44.

Two equal-rate comparisons are evaluated alongside standard non-uniform 1D scalar quantization baselines (optimal Gaussian 1D Lloyd-Max at 4-bit and 2-bit, plus scale-optimized 4-bit NF4). In the equal-cell-volume high-rate regime ($`h = 0.25`$, normalizing $`D_4`$ by $`2^{-1/4}`$ so every lattice has identical Voronoi volume $`h^d`$ and equal entropy rate), the measured MSE drops match the Conway-Sloane granular gain directly ($`-8.98\%`$ for $`D_4`$, $`-14.59\%`$ for $`E_8`$). In the bounded fixed-rate codebook regime ($`m = 16`$ for exact 4.00 bits per dimension and $`m = 4`$ for exact 2.00 bits per dimension), comparing against uniform $`\mathbb{Z}^d`$ alone overstates the 4D gain: on $`N(0, 1)`$ at 4 bits, optimal 1D non-uniform Lloyd-Max ($`MSE = 0.009531`$) edges out uniform 4D $`D_4`$ Voronoi (0.009697, `+1.74%` higher MSE than Lloyd-Max), while NF4 scores 0.009943. Genuine fixed-rate gain over optimal non-uniform 1D scalar quantization starts at 8D $`E_8`$, which reaches 0.007715 at 4-bit ($`-19.05\%`$ vs 1D Lloyd-Max) and 0.104198 at 2-bit ($`-11.77\%`$ vs 1D Lloyd-Max).

| Quantization Regime | $`\mathbb{Z}^4`$ MSE | $`D_4`$ MSE | 1D Lloyd-Max MSE | 1D NF4 MSE | $`E_8`$ MSE | $`E_8`$ vs 1D Lloyd-Max |
| --- | --- | --- | --- | --- | --- | --- |
| Gaussian equal-volume ($`h = 0.25`$) | 0.005246 | 0.004775 | $`n/a`$ | $`n/a`$ | 0.004481 | $`-14.59\%`$ (vs $`\mathbb{Z}^8`$) |
| KV plus $`H_{64}`$ equal-volume ($`h = 0.25`$) | 0.005263 | 0.004789 | $`n/a`$ | $`n/a`$ | 0.004456 | $`-15.33\%`$ (vs $`\mathbb{Z}^8`$) |
| Gaussian 4-bit ($`m = 16`$) | 0.011686 | 0.009697 | 0.009531 | 0.009943 | 0.007715 | $`-19.05\%`$ |
| Gaussian 2-bit ($`m = 4`$) | 0.120188 | 0.117769 | 0.118099 | $`n/a`$ | 0.104198 | $`-11.77\%`$ |
| KV plus $`H_{64}`$ 4-bit ($`m = 16`$) | 0.023894 | 0.020464 | 0.019755 | 0.019095 | 0.018808 | $`-4.79\%`$ |
| KV plus $`H_{64}`$ 2-bit ($`m = 4`$) | 0.237675 | 0.230886 | 0.232034 | $`n/a`$ | 0.214759 | $`-7.44\%`$ |

Without group incoherence rotation, a small 4D block transform aligns isolated coordinate outliers onto the body diagonal $`(1, 1, 1, 1)`$, which is a deep hole of $`D_4`$ and a corner of $`\mathbb{Z}^4`$. Group-64 Walsh-Hadamard rotation eliminates that diagonal alignment so $`D_4`$ beats uniform $`\mathbb{Z}^4`$ and $`E_8`$ beats both uniform $`\mathbb{Z}^8`$ and non-uniform 1D Lloyd-Max and NF4 across every equal-rate regime.

## Zero-Table Greedy Hyperbolic Routing on $`\{3,4,3,4\}`$ Shells

The reflection group $`W(\Gamma_{24})`$ of the right-angled $`\{3,4,3,4\}`$ honeycomb is generated by 24 involutions $`s_0, \text{–}., s_{23}`$ indexed by the 24 $`D_4`$ roots, with commutation relation $`s_a s_b = s_b s_a`$ whenever $`r_a \cdot r_b = 1`$ (96 commuting pairs, 96 commuting 3-cliques, and 0 4-cliques). Quotienting on the left by the 6-generator octahedral cusp-layer stabilizer $`W_L = \langle0, 1, 4, 5, 8, 9\rangle`$ yields the minimal right coset complex $`W_L \ W(\Gamma_{24})`$ whose exact shell populations match `Vibe.CuspGrowth`: $`N_0 = 1`$, $`N_1 = 18`$, $`N_2 = 330`$, and $`N_3 = 6{,}034`$, giving cumulative shell counts $`C_1 = 19`$, $`C_2 = 349`$, and $`C_3 = 6{,}383`$. The full spherical balls around the origin cell have shell counts $`1, 24, 456, 8{,}376`$ and cumulative sizes $`B_1 = 25`$, $`B_2 = 481`$, and $`B_3 = 8{,}857`$. Because $`N_D \ge 18^D`$ for all $`D`$, the $`\{3,4,3,4\}`$ node count outstrips every Euclidean cubic ball $`(2 D + 1)^d`$ for $`D \ge 1`$ in 2D, $`D \ge 2`$ in 3D, and $`D \ge 3`$ in 4D.

Each node stores only its canonical Cartier-Foata normal-form word `w(u)` of length $`\le D`$ (requiring $`O(\log N)`$ address bits and 0 routing-table entries). To route from $`u`$ to $`v`$, the local switch forms the reduced Coxeter difference $`\delta = u^{-1} v`$ and inspects its left descents (facets whose separating hyperplanes lie between $`u`$ and $`v`$). Crossing any left descent of $`\delta`$ that is also a right descent of $`u`$ moves $`u`$ one hop closer to the lowest common ancestor while keeping word length strictly inside $`C_D`$ (and never introducing a left descent in $`L`$). Once $`u`$ is a prefix of $`v`$, appending the minimal left descent of $`\delta`$ advances monotonically to $`v`$. Because every step reduces $`\ell(u^{-1} v)`$ by exactly 1, delivery is loop-free and shortest-path exact.

| $`\{3,4,3,4\}`$ Shell | Nodes | Routing Table | Pairs Tested | Delivery Rate | Loops | Max Stretch | Mean Hops |
| --- | --- | --- | --- | --- | --- | --- | --- |
| $`C_1`$ (cusp shell) | 19 | 0 entries | 361 | 100.00% | 0 | 1.0000 | 1.795 |
| $`C_2`$ (cusp shell) | 349 | 0 entries | 4,000 | 100.00% | 0 | 1.0000 | 3.752 |
| $`C_3`$ (cusp shell) | 6,383 | 0 entries | 6,000 | 100.00% | 0 | 1.0000 | 5.714 |
| $`B_2`$ (full ball) | 481 | 0 entries | 4,000 | 100.00% | 0 | 1.0000 | 3.768 |

## Finite Degree-24 Cayley Quotient $`G_{640,D_5}`$

Open hyperbolic balls such as $`B_2`$ and $`C_3`$ suffer from a central bottleneck under all-to-all traffic because paths between distant branches pass near the origin. Closing the honeycomb into a finite vertex-transitive quotient eliminates that bottleneck while preserving local $`\{3,4,3,4\}`$ commutation relations. To avoid any naming collision with the bipartite girth-4 hyperbolic 4-manifold congruence quotient $`M_{640} = Syl_3 \ O_1(5, \mathbb{F}_3)`$ used in the quantum-walk and QEC modules, we denote this algebraic interconnect quotient explicitly by $`G_{640,D_5} = Cay(\mathbb{Z}_2^6 \times D_5, S_{24})`$ and note explicitly that $`G_{640,D_5}`$ is a girth-3 non-bipartite 24-regular Cayley quotient (not a manifold cover).

The commutation graph $`\Gamma_{24}`$ partitions into three independent sets of size 8 corresponding to the three inscribed 16-cells of the 24-cell ($`I_0 = \{0\text{–}3, 20\text{–}23\}`$, $`I_1 = \{4\text{–}7, 16\text{–}19\}`$, $`I_2 = \{8\text{–}11, 12\text{–}15\}`$). Mapping $`W(\Gamma_{24})`$ into the non-abelian order-640 group $`G = \mathbb{Z}_2^6 \times D_5`$ assigns each generator $`a \in I_0`$ a $`D_5`$ reflection $`r^k f`$ together with a nonzero $`\mathbb{Z}_2^6`$ vector having bit 2 cleared, each $`a \in I_1`$ the $`D_5`$ identity with a disjoint nonzero $`\mathbb{Z}_2^6`$ vector having bit 2 cleared, and each $`a \in I_2`$ the $`D_5`$ identity with a $`\mathbb{Z}_2^6`$ vector having bit 2 set. Because $`I_0`$ is an independent set of $`\Gamma_{24}`$, every commuting pair `(a, b)` has at least one factor central in $`D_5`$, so $`s_a s_b = s_b s_a`$ holds on all 96 adjacent facet pairs. Because every 3-clique of $`\Gamma_{24}`$ hits all three color classes once, bit 2 sums to $`0 \oplus 0 \oplus 1 = 1 \neq 0`$, guaranteeing all 96 commuting 3-cliques form torsion-free 8-vertex cubes.

Exhaustive verification on $`G_{640,D_5}`$ confirms 640 vertices, degree 24, girth 3 (non-bipartite), 0 self-loops, 0 parallel edges, exact BFS shell counts $`(d_0, d_1, d_2, d_3) = (1, 24, 213, 402)`$ (exact diameter 3, mean distance 2.5915 hops), and 100% loop-free $`O(1)`$ local group-difference routing ($`\delta = u^{-1} v`$ across 10,000 tested pairs). Exact block decomposition over the irreducible representations of $`\mathbb{Z}_2^6 \times D_5`$ yields all 640 adjacency eigenvalues: $`\lambda_1 = 24`$ and second eigenvalue $`\lambda_2 = 16 + (1 + \sqrt{5}) / 2 \approx 17.6180`$, giving normalized spectral gap $`(15 - \sqrt{5}) / 48 \approx 26.59\%`$ and Cheeger edge-expansion lower bound $`h(G_{640,D_5}) \ge (15 - \sqrt{5}) / 4 \approx 3.191`$. Scanning all 63 nonzero $`\mathbb{Z}_2^6`$ character hyperplanes plus the $`D_5`$ reflection parity cut yields a minimum balanced group bisection upper bound of 2,240 edges (7.00 edges per host along `v₆ & 1`, strictly tighter than the naive index-half cut of 9.00 edges per host).

## Collective AI Interconnect Benchmark and Physical 3D Wiring Cost

Gate `DLQR-5` evaluates $`G_{640,D_5}`$ and the open ball $`B_2`$ head-to-head against matched-size standard datacenter interconnects ($`N = 481`$ to 686 hosts) including an equal-degree $`deg = 24`$ deterministic 24-regular expander baseline (`Jellyfish`, built from 24 conflict-free hash-shuffled perfect matchings with zero PRNG). Every topology uses deterministic per-switch ECMP shortest-path routing across three collective AI workloads: tree AllReduce latency ($`2 \times diameter`$), 4-round coprime permutation AllToAll congestion, and Zipf-skewed ($`\alpha = 0.8`$) Mixture-of-Experts top-2 sparse routing over 64 experts. Every topology is also embedded onto a unit-spaced 3D datacenter rack grid ($`8 \times 8 \times 10`$ for $`N = 640`$, $`9 \times 9 \times 8`$ for $`N = 648`$) to report both mean 3D Euclidean cable length per link and total 3D cable length per host.

| Topology | Hosts | Deg | Diam | Mean Hops | Bisec/H | AllReduce | A2A Mean | A2A Max | MoE Max | MoE Hops | Wire/Edge | Total Wire/H |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $`G_{640,D_5}`$ (Cayley) | 640 | 24 | 3 | 2.592 | 7.00 | 6 | 0.89 | 8 | 104 | 2.588 | 5.20 | 62.35 |
| `Jellyfish` ($`deg = 24`$) | 640 | 24 | 3 | 2.355 | 12.01 | 6 | 0.78 | 8 | 56 | 2.359 | 5.74 | 68.91 |
| $`\{3,4,3,4\}`$ Ball $`B_2`$ | 481 | 24 | 4 | 3.777 | 1.14 | 8 | 12.57 | 140 | 433 | 3.386 | 5.81 | 6.95 |
| 4D $`D_4`$ Torus ($`D_4 / 6 \mathbb{Z}^4`$) | 648 | 24 | 6 | 3.054 | 4.00 | 12 | 1.03 | 11 | 84 | 3.050 | 4.63 | 55.51 |
| 3D Torus ($`8 \times 8 \times 10`$) | 640 | 6 | 13 | 6.510 | 0.40 | 26 | 8.96 | 22 | 245 | 6.517 | 1.77 | 5.30 |
| 2D Torus ($`32 \times 20`$) | 640 | 4 | 26 | 13.020 | 0.13 | 52 | 25.99 | 37 | 510 | 13.062 | 3.06 | 6.12 |
| 3-Tier Fat-Tree ($`k = 14`$) | 686 | 14 | 6 | 5.842 | 1.00 | 12 | 7.80 | 136 | 776 | 5.841 | 4.94 | 14.82 |
| Dragonfly ($`16 \times 8 \times 5`$) | 640 | 14 | 5 | 4.627 | 0.20 | 10 | 9.78 | 33 | 680 | 4.617 | 3.45 | 6.50 |

The benchmark exposes four concrete architectural conclusions.

1. Closing the hyperbolic geometry removes the tree-root choke. Moving from the open hyperbolic ball $`B_2`$ to the boundaryless quotient $`G_{640,D_5}`$ cuts peak AllToAll congestion by $`17.5\times`$ (140 down to 8), cuts peak MoE top-2 congestion by $`4.16\times`$ (433 down to 104), and raises balanced bisection upper bound by $`6.14\times`$ (1.14 up to 7.00).
2. $`G_{640,D_5}`$ outperforms planar tori, Fat-Tree, Dragonfly, and the equal-degree 4D $`D_4`$ torus on diameter and hop latency. Mean host-to-host hops drop $`5.02\times`$ relative to the 2D torus, $`2.51\times`$ relative to the 3D torus, $`2.25\times`$ relative to the 3-tier Fat-Tree, $`1.79\times`$ relative to the Dragonfly, and 15.1% relative to the equal-degree 4D $`D_4`$ torus, while AllReduce tree hops drop to 6.
3. Against an unstructured equal-degree $`deg = 24`$ Jellyfish expander, Jellyfish achieves lower mean hops (2.355 vs 2.592), higher bisection (12.01 vs 7.00), and lower MoE peak load (56 vs 104), because unconstrained random regular graphs maximize expansion without preserving local 4-cycles or 8-cubes. The trade-off is routing state and wiring structure: Jellyfish requires arbitrary $`O(N)`$ per-switch routing tables and slightly longer mean 3D cable (5.74 vs 5.20 per edge, 68.91 vs 62.35 total wire per host), whereas $`G_{640,D_5}`$ provides deterministic algebraic $`O(1)`$ group-difference stepping.
4. High degree-24 expansion carries an unavoidable physical 3D wiring penalty. Because an expander with $`\Omega(N)`$ bisection violates the $`O(N^{2/3})`$ Euclidean surface-area separator bound of 3D space, $`G_{640,D_5}`$ requires 5.20 rack units per link ($`2.94\times`$ the 1.77-unit links of a 3D torus) and 62.35 total rack units of cable per host versus 5.30 on the degree-6 3D torus ($`11.77\times`$ total cable per host). Degree-24 expanders are therefore suited to optical transceivers, silicon-photonics patch fabrics, or co-packaged optics rather than short-reach copper nearest-neighbor backplanes.

## Formal Lean Verification and Scope Boundaries

The companion Lean `4.35.0` module `code/proof/Vibe/D4LatticeQuantizationAndHyperbolicRouting.lean` proves five substantive constructive headline theorems (with the two pure-`norm_num` Conway-Sloane constant tables kept `private`, 0 `sorry`, 0 custom axioms, 0 `Classical` imports):

1. `thm_dlqr_d4_sublattice_closure_and_kissing_count` proves $`D_4`$ additive and negation closure, norm-squared 2 and pairwise distinctness of all 24 roots in `Vibe.Base.D4.root24`, exclusion of all 8 vectors in `Vibe.Base.D4.z4Neighbor`, and $`24 = 3 \times 8`$.
2. `thm_dlqr_conway_sloane_d4_nearest_point_optimality` proves for every $`x : Fin 4 \to \mathbb{Q}`$ and nearest-integer rounding $`f`$ that even-sum $`f`$ minimizes $`\lVert x - z \rVert^2`$ over $`\mathbb{Z}^4`$, while odd-sum $`f`$ flipped at a coordinate $`k`$ maximizing $`|x_i - f_i|`$ lies in $`D_4`$, incurs exact squared-error penalty $`1 - 2 |x_k - f_k|`$, and globally minimizes $`\lVert x - z \rVert^2`$ over all $`z \in D_4`$.
3. `thm_dlqr_conway_sloane_e8_nearest_point_optimality` proves constructively over $`\mathbb{Q}^8`$ that running the $`D_8`$ parity-flip quantizer on both $`x`$ and $`x - (1/2)^8`$ and picking the closer coset projection yields a point $`y^* \in E_8 = D_8 \cup (D_8 + (1/2)^8)`$ globally minimizing $`\lVert x - y \rVert^2`$ over all $`y \in E_8`$.
4. `thm_dlqr_hyperbolic_vs_euclidean_diameter_separation` bridges to `Vibe.CuspGrowth` to prove exact cumulative counts $`(1, 19, 349, 6383)`$ and $`(1, 25, 481, 8857)`$, unconditional capacity $`dlqrCuspCum D \ge 18^D`$, and strict domination $`(2 D + 1)^d < 18^D \le dlqrCuspCum D`$ for $`d = 2`$ ($`D \ge 1`$), $`d = 3`$ ($`D \ge 2`$), and $`d = 4`$ ($`D \ge 3`$).
5. `thm_dlqr_greedy_descent_termination_and_loop_freedom` proves constructively for any distance-decreasing local next-hop rule that delivery completes in at most `dist(u, v)` hops with zero loops and exact stretch-1 arrival when each non-terminal step lowers distance by 1.

Two boundaries remain explicitly outside the scope of these proofs and benchmarks. First, the quantization benchmark evaluates synthetic Gaussian and heavy-tailed outlier distributions rather than end-to-end perplexity on trained multi-billion-parameter model weights. Second, the interconnect benchmark measures hop counts, spectral expansion, deterministic ECMP flow loads, and 3D Euclidean wire lengths rather than packet-level switch buffer queuing, optical transceiver power budgets, or thermal rack limits.
