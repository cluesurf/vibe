# Exact `D₄` Lattice Quantization and Zero-Table `{3,4,3,4}` Hyperbolic Routing

Two geometric properties of the `{3,4,3,4}` hyperbolic honeycomb and its local 4D `D₄` lattice map directly onto bottlenecks in large-scale neural computation. First, replacing independent scalar rounding on hypercubic `ℤ⁴` and `ℤ⁸` grids with the exact `O(d)` Conway-Sloane nearest-point quantizers on `D₄` and `E₈` lowers high-rate equal-volume quantization error by tightening the Voronoi cell around a sphere (`−8.08%` for `D₄`, `−13.98%` for `E₈`), while genuine fixed-rate gain over optimal non-uniform 1D Lloyd-Max and NF4 scalar quantization starts at 8D `E₈`. Second, replacing planar Euclidean interconnect grids with right-angled `{3,4,3,4}` hyperbolic shells and the boundaryless degree-24 Cayley quotient `G_{640,D₅} = Cay(ℤ₂⁶ × D₅, S₂₄)` compresses network diameter from polynomial `O(N^{1/d})` to logarithmic `O(log₁₈ N)` with zero routing tables on hyperbolic shells and `O(1)` local group-difference stepping on `G_{640,D₅}`.

All quantitative benchmarks and fail-closed mutation checks are reproduced deterministically by `test/verify/d4-lattice-quantization-and-hyperbolic-routing.ts` (seven gates and six genuine perturbed-computation mutants with zero random number generators). Five substantive constructive theorems (including both `D₄` and `E₈` nearest-point optimality, plus two private rational constant helpers) are formalized in `code/proof/Vibe/D4LatticeQuantizationAndHyperbolicRouting.lean`, bridging `Vibe.Base.D4Roots` and `Vibe.CuspGrowth`.

## Exact Conway-Sloane Quantizers on `D₄` and `E₈`

The 4D checkerboard root lattice is the even-sum integer sublattice

```text
D₄ = { z ∈ ℤ⁴ : z₀ + z₁ + z₂ + z₃ ≡ 0 (mod 2) }
```

Its primitive 4-volume is `det(D₄) = 2`, its shortest nonzero vectors are the `24` roots `(±1, ±1, 0, 0)` of squared norm `2` (three times the `8` nearest neighbors of `ℤ⁴`), and its sphere-packing density `Δ(D₄) = π² / 16` is exactly twice the cubic density `Δ(ℤ⁴) = π² / 32`. In eight dimensions, the even unimodular lattice `E₈ = D₈ ∪ (D₈ + (1/2)⁸)` has primitive volume `1`, `240` minimal vectors (fifteen times the `16` neighbors of `ℤ⁸`), and packing density `Δ(E₈) = π⁴ / 384`, which is `16×` denser than `Δ(ℤ⁸) = π⁴ / 6144`.

Finding the closest lattice point to an arbitrary vector `x ∈ ℝ⁴` in `D₄` requires only `O(4)` arithmetic operations by the Conway-Sloane parity-flip algorithm. First round each coordinate to its nearest integer `f_i = round(x_i)` so that `|x_i − f_i| ≤ 1/2`. If `∑ f_i` is even, then `f` already lies in `D₄` and minimizes `‖x − z‖²` across all of `ℤ⁴`. If `∑ f_i` is odd, let `k` be a coordinate maximizing `|x_i − f_i|` and flip only `f_k` to its second-nearest integer `g_k = f_k + sgn(x_k − f_k)`. The resulting vector `g` has even coordinate sum and increases squared distance over `f` by exactly `1 − 2 |x_k − f_k|`. Because any valid `z ∈ D₄` must differ from the odd-sum point `f` in at least one coordinate `j`, and every coordinate `j` with `z_j ≠ f_j` adds at least `1 − 2 |x_j − f_j| ≥ 1 − 2 |x_k − f_k|` to the squared error, `g` is globally optimal over all of `D₄`. The `E₈` quantizer runs the identical `O(8)` routine on `x` and on `x − (1/2)⁸`, adds `(1/2)⁸` back to the second candidate, and picks whichever of the two coset projections is closer to `x`.

The normalized quantization error per dimension of a lattice `Λ` in `ℝ^d` is its dimensionless second moment

```text
G(Λ) = (1 / d) · (∫_{V(0)} ‖x‖² dx) / Vol(V(0))^{1 + 2/d}
```

For the 24-cell Voronoi region `V(0)` of `D₄`, integrating `‖x‖²` across the `384` congruent fundamental chambers yields `I(D₄) = 384 · (1/1152 + 1/720) = 13/15`, giving `G(D₄) = 13 / (120 √2)`. Exhaustive neighbor checks on `4,000` deterministic Halton points in `D₄` and `2,000` points in `E₈` confirm `0` suboptimal outputs, and `80,000`-point Halton quasi-Monte Carlo integration matches the exact Conway-Sloane moments to within `0.04%`.

| Lattice | Dimension | Kissing Number | Packing Ratio | Exact `G(Λ)` | Halton `G(Λ)` | MSE Reduction | SNR Gain |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `ℤ⁴` | `4` | `8` | `1×` | `1 / 12 = 0.0833333` | Exact | `0.00%` | `+0.000 dB` |
| `D₄` | `4` | `24` | `2×` | `13 / (120 √2) = 0.0766032` | `0.0766126` | `8.08%` | `+0.366 dB` |
| `ℤ⁸` | `8` | `16` | `1×` | `1 / 12 = 0.0833333` | Exact | `0.00%` | `+0.000 dB` |
| `E₈` | `8` | `240` | `16×` | `929 / 12960 = 0.0716821` | `0.0717097` | `13.98%` | `+0.654 dB` |

## Equal-Rate Neural Weight and KV-Cache Quantization

To test these geometric bounds on realistic neural and KV-cache statistics without PRNG noise, the verifier generates deterministic `8,192`-element vectors from independent 8-prime Halton Box-Muller blocks. The baseline weight distribution is standard isotropic Gaussian (measured excess kurtosis `−0.005`). The Transformer KV-cache distribution injects `5%` deterministic `4σ` channel outliers, raising raw excess kurtosis to `10.88`. Applying an orthonormal group-64 Walsh-Hadamard transform (`H₆₄`, requiring only deterministic additions and subtractions) spreads outlier energy isotropically across each 64-element group and reduces excess kurtosis from `10.88` to `0.44`.

Two equal-rate comparisons are evaluated alongside standard non-uniform 1D scalar quantization baselines (optimal Gaussian 1D Lloyd-Max at 4-bit and 2-bit, plus scale-optimized 4-bit NF4). In the equal-cell-volume high-rate regime (`h = 0.25`, normalizing `D₄` by `2^{−1/4}` so every lattice has identical Voronoi volume `h^d` and equal entropy rate), the measured MSE drops match the Conway-Sloane granular gain directly (`−8.98%` for `D₄`, `−14.59%` for `E₈`). In the bounded fixed-rate codebook regime (`m = 16` for exact `4.00` bits per dimension and `m = 4` for exact `2.00` bits per dimension), comparing against uniform `ℤ^d` alone overstates the 4D gain: on `N(0, 1)` at 4 bits, optimal 1D non-uniform Lloyd-Max (`MSE = 0.009531`) edges out uniform 4D `D₄` Voronoi (`0.009697`, `+1.74%` higher MSE than Lloyd-Max), while NF4 scores `0.009943`. Genuine fixed-rate gain over optimal non-uniform 1D scalar quantization starts at 8D `E₈`, which reaches `0.007715` at 4-bit (`−19.05%` vs 1D Lloyd-Max) and `0.104198` at 2-bit (`−11.77%` vs 1D Lloyd-Max).

| Quantization Regime | `ℤ⁴` MSE | `D₄` MSE | 1D Lloyd-Max MSE | 1D NF4 MSE | `E₈` MSE | `E₈` vs 1D Lloyd-Max |
| --- | --- | --- | --- | --- | --- | --- |
| Gaussian equal-volume (`h = 0.25`) | `0.005246` | `0.004775` | `n/a` | `n/a` | `0.004481` | `−14.59%` (vs `ℤ⁸`) |
| KV plus `H₆₄` equal-volume (`h = 0.25`) | `0.005263` | `0.004789` | `n/a` | `n/a` | `0.004456` | `−15.33%` (vs `ℤ⁸`) |
| Gaussian 4-bit (`m = 16`) | `0.011686` | `0.009697` | `0.009531` | `0.009943` | `0.007715` | `−19.05%` |
| Gaussian 2-bit (`m = 4`) | `0.120188` | `0.117769` | `0.118099` | `n/a` | `0.104198` | `−11.77%` |
| KV plus `H₆₄` 4-bit (`m = 16`) | `0.023894` | `0.020464` | `0.019755` | `0.019095` | `0.018808` | `−4.79%` |
| KV plus `H₆₄` 2-bit (`m = 4`) | `0.237675` | `0.230886` | `0.232034` | `n/a` | `0.214759` | `−7.44%` |

Without group incoherence rotation, a small 4D block transform aligns isolated coordinate outliers onto the body diagonal `(1, 1, 1, 1)`, which is a deep hole of `D₄` and a corner of `ℤ⁴`. Group-64 Walsh-Hadamard rotation eliminates that diagonal alignment so `D₄` beats uniform `ℤ⁴` and `E₈` beats both uniform `ℤ⁸` and non-uniform 1D Lloyd-Max and NF4 across every equal-rate regime.

## Zero-Table Greedy Hyperbolic Routing on `{3,4,3,4}` Shells

The reflection group `W(Γ₂₄)` of the right-angled `{3,4,3,4}` honeycomb is generated by `24` involutions `s₀, ..., s₂₃` indexed by the `24` `D₄` roots, with commutation relation `s_a s_b = s_b s_a` whenever `r_a · r_b = 1` (`96` commuting pairs, `96` commuting 3-cliques, and `0` 4-cliques). Quotienting on the left by the `6`-generator octahedral cusp-layer stabilizer `W_L = ⟨0, 1, 4, 5, 8, 9⟩` yields the minimal right coset complex `W_L \ W(Γ₂₄)` whose exact shell populations match `Vibe.CuspGrowth`: `N₀ = 1`, `N₁ = 18`, `N₂ = 330`, and `N₃ = 6,034`, giving cumulative shell counts `C₁ = 19`, `C₂ = 349`, and `C₃ = 6,383`. The full spherical balls around the origin cell have shell counts `1, 24, 456, 8,376` and cumulative sizes `B₁ = 25`, `B₂ = 481`, and `B₃ = 8,857`. Because `N_D ≥ 18^D` for all `D`, the `{3,4,3,4}` node count outstrips every Euclidean cubic ball `(2 D + 1)^d` for `D ≥ 1` in 2D, `D ≥ 2` in 3D, and `D ≥ 3` in 4D.

Each node stores only its canonical Cartier-Foata normal-form word `w(u)` of length `≤ D` (requiring `O(log N)` address bits and `0` routing-table entries). To route from `u` to `v`, the local switch forms the reduced Coxeter difference `δ = u⁻¹ v` and inspects its left descents (facets whose separating hyperplanes lie between `u` and `v`). Crossing any left descent of `δ` that is also a right descent of `u` moves `u` one hop closer to the lowest common ancestor while keeping word length strictly inside `C_D` (and never introducing a left descent in `L`). Once `u` is a prefix of `v`, appending the minimal left descent of `δ` advances monotonically to `v`. Because every step reduces `ℓ(u⁻¹ v)` by exactly `1`, delivery is loop-free and shortest-path exact.

| `{3,4,3,4}` Shell | Nodes | Routing Table | Pairs Tested | Delivery Rate | Loops | Max Stretch | Mean Hops |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `C₁` (cusp shell) | `19` | `0` entries | `361` | `100.00%` | `0` | `1.0000` | `1.795` |
| `C₂` (cusp shell) | `349` | `0` entries | `4,000` | `100.00%` | `0` | `1.0000` | `3.752` |
| `C₃` (cusp shell) | `6,383` | `0` entries | `6,000` | `100.00%` | `0` | `1.0000` | `5.714` |
| `B₂` (full ball) | `481` | `0` entries | `4,000` | `100.00%` | `0` | `1.0000` | `3.768` |

## Finite Degree-24 Cayley Quotient `G_{640,D₅}`

Open hyperbolic balls such as `B₂` and `C₃` suffer from a central bottleneck under all-to-all traffic because paths between distant branches pass near the origin. Closing the honeycomb into a finite vertex-transitive quotient eliminates that bottleneck while preserving local `{3,4,3,4}` commutation relations. To avoid any naming collision with the bipartite girth-4 hyperbolic 4-manifold congruence quotient `M₆₄₀ = Syl₃ \ O₁(5, 𝔽₃)` used in the quantum-walk and QEC modules, we denote this algebraic interconnect quotient explicitly by `G_{640,D₅} = Cay(ℤ₂⁶ × D₅, S₂₄)` and note explicitly that `G_{640,D₅}` is a girth-3 non-bipartite 24-regular Cayley quotient (not a manifold cover).

The commutation graph `Γ₂₄` partitions into three independent sets of size `8` corresponding to the three inscribed 16-cells of the 24-cell (`I₀ = {0..3, 20..23}`, `I₁ = {4..7, 16..19}`, `I₂ = {8..11, 12..15}`). Mapping `W(Γ₂₄)` into the non-abelian order-`640` group `G = ℤ₂⁶ × D₅` assigns each generator `a ∈ I₀` a `D₅` reflection `r^k f` together with a nonzero `ℤ₂⁶` vector having bit `2` cleared, each `a ∈ I₁` the `D₅` identity with a disjoint nonzero `ℤ₂⁶` vector having bit `2` cleared, and each `a ∈ I₂` the `D₅` identity with a `ℤ₂⁶` vector having bit `2` set. Because `I₀` is an independent set of `Γ₂₄`, every commuting pair `(a, b)` has at least one factor central in `D₅`, so `s_a s_b = s_b s_a` holds on all `96` adjacent facet pairs. Because every 3-clique of `Γ₂₄` hits all three color classes once, bit `2` sums to `0 ⊕ 0 ⊕ 1 = 1 ≠ 0`, guaranteeing all `96` commuting 3-cliques form torsion-free 8-vertex cubes.

Exhaustive verification on `G_{640,D₅}` confirms `640` vertices, degree `24`, girth `3` (non-bipartite), `0` self-loops, `0` parallel edges, exact BFS shell counts `(d₀, d₁, d₂, d₃) = (1, 24, 213, 402)` (exact diameter `3`, mean distance `2.5915` hops), and `100%` loop-free `O(1)` local group-difference routing (`δ = u⁻¹ v` across `10,000` tested pairs). Exact block decomposition over the irreducible representations of `ℤ₂⁶ × D₅` yields all `640` adjacency eigenvalues: `λ₁ = 24` and second eigenvalue `λ₂ = 16 + (1 + √5) / 2 ≈ 17.6180`, giving normalized spectral gap `(15 − √5) / 48 ≈ 26.59%` and Cheeger edge-expansion lower bound `h(G_{640,D₅}) ≥ (15 − √5) / 4 ≈ 3.191`. Scanning all `63` nonzero `ℤ₂⁶` character hyperplanes plus the `D₅` reflection parity cut yields a minimum balanced group bisection upper bound of `2,240` edges (`7.00` edges per host along `v₆ & 1`, strictly tighter than the naive index-half cut of `9.00` edges per host).

## Collective AI Interconnect Benchmark and Physical 3D Wiring Cost

Gate `DLQR-5` evaluates `G_{640,D₅}` and the open ball `B₂` head-to-head against matched-size standard datacenter interconnects (`N = 481` to `686` hosts) including an equal-degree `deg = 24` deterministic 24-regular expander baseline (`Jellyfish`, built from 24 conflict-free hash-shuffled perfect matchings with zero PRNG). Every topology uses deterministic per-switch ECMP shortest-path routing across three collective AI workloads: tree AllReduce latency (`2 × diameter`), 4-round coprime permutation AllToAll congestion, and Zipf-skewed (`α = 0.8`) Mixture-of-Experts top-2 sparse routing over `64` experts. Every topology is also embedded onto a unit-spaced 3D datacenter rack grid (`8 × 8 × 10` for `N = 640`, `9 × 9 × 8` for `N = 648`) to report both mean 3D Euclidean cable length per link and total 3D cable length per host.

| Topology | Hosts | Deg | Diam | Mean Hops | Bisec/H | AllReduce | A2A Mean | A2A Max | MoE Max | MoE Hops | Wire/Edge | Total Wire/H |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `G_{640,D₅}` (Cayley) | `640` | `24` | `3` | `2.592` | `7.00` | `6` | `0.89` | `8` | `104` | `2.588` | `5.20` | `62.35` |
| `Jellyfish` (`deg = 24`) | `640` | `24` | `3` | `2.355` | `12.01` | `6` | `0.78` | `8` | `56` | `2.359` | `5.74` | `68.91` |
| `{3,4,3,4}` Ball `B₂` | `481` | `24` | `4` | `3.777` | `1.14` | `8` | `12.57` | `140` | `433` | `3.386` | `5.81` | `6.95` |
| 4D `D₄` Torus (`D₄ / 6 ℤ⁴`) | `648` | `24` | `6` | `3.054` | `4.00` | `12` | `1.03` | `11` | `84` | `3.050` | `4.63` | `55.51` |
| 3D Torus (`8 × 8 × 10`) | `640` | `6` | `13` | `6.510` | `0.40` | `26` | `8.96` | `22` | `245` | `6.517` | `1.77` | `5.30` |
| 2D Torus (`32 × 20`) | `640` | `4` | `26` | `13.020` | `0.13` | `52` | `25.99` | `37` | `510` | `13.062` | `3.06` | `6.12` |
| 3-Tier Fat-Tree (`k = 14`) | `686` | `14` | `6` | `5.842` | `1.00` | `12` | `7.80` | `136` | `776` | `5.841` | `4.94` | `14.82` |
| Dragonfly (`16 × 8 × 5`) | `640` | `14` | `5` | `4.627` | `0.20` | `10` | `9.78` | `33` | `680` | `4.617` | `3.45` | `6.50` |

The benchmark exposes four concrete architectural conclusions.

1. Closing the hyperbolic geometry removes the tree-root choke. Moving from the open hyperbolic ball `B₂` to the boundaryless quotient `G_{640,D₅}` cuts peak AllToAll congestion by `17.5×` (`140` down to `8`), cuts peak MoE top-2 congestion by `4.16×` (`433` down to `104`), and raises balanced bisection upper bound by `6.14×` (`1.14` up to `7.00`).
2. `G_{640,D₅}` outperforms planar tori, Fat-Tree, Dragonfly, and the equal-degree 4D `D₄` torus on diameter and hop latency. Mean host-to-host hops drop `5.02×` relative to the 2D torus, `2.51×` relative to the 3D torus, `2.25×` relative to the 3-tier Fat-Tree, `1.79×` relative to the Dragonfly, and `15.1%` relative to the equal-degree 4D `D₄` torus, while AllReduce tree hops drop to `6`.
3. Against an unstructured equal-degree `deg = 24` Jellyfish expander, Jellyfish achieves lower mean hops (`2.355` vs `2.592`), higher bisection (`12.01` vs `7.00`), and lower MoE peak load (`56` vs `104`), because unconstrained random regular graphs maximize expansion without preserving local 4-cycles or 8-cubes. The trade-off is routing state and wiring structure: Jellyfish requires arbitrary `O(N)` per-switch routing tables and slightly longer mean 3D cable (`5.74` vs `5.20` per edge, `68.91` vs `62.35` total wire per host), whereas `G_{640,D₅}` provides deterministic algebraic `O(1)` group-difference stepping.
4. High degree-24 expansion carries an unavoidable physical 3D wiring penalty. Because an expander with `Ω(N)` bisection violates the `O(N^{2/3})` Euclidean surface-area separator bound of 3D space, `G_{640,D₅}` requires `5.20` rack units per link (`2.94×` the `1.77`-unit links of a 3D torus) and `62.35` total rack units of cable per host versus `5.30` on the degree-6 3D torus (`11.77×` total cable per host). Degree-24 expanders are therefore suited to optical transceivers, silicon-photonics patch fabrics, or co-packaged optics rather than short-reach copper nearest-neighbor backplanes.

## Formal Lean Verification and Scope Boundaries

The companion Lean `4.35.0` module `code/proof/Vibe/D4LatticeQuantizationAndHyperbolicRouting.lean` proves five substantive constructive headline theorems (with the two pure-`norm_num` Conway-Sloane constant tables kept `private`, `0` `sorry`, `0` custom axioms, `0` `Classical` imports):

1. `thm_dlqr_d4_sublattice_closure_and_kissing_count` proves `D₄` additive and negation closure, norm-squared `2` and pairwise distinctness of all `24` roots in `Vibe.Base.D4.root24`, exclusion of all `8` vectors in `Vibe.Base.D4.z4Neighbor`, and `24 = 3 × 8`.
2. `thm_dlqr_conway_sloane_d4_nearest_point_optimality` proves for every `x : Fin 4 → ℚ` and nearest-integer rounding `f` that even-sum `f` minimizes `‖x − z‖²` over `ℤ⁴`, while odd-sum `f` flipped at a coordinate `k` maximizing `|x_i − f_i|` lies in `D₄`, incurs exact squared-error penalty `1 − 2 |x_k − f_k|`, and globally minimizes `‖x − z‖²` over all `z ∈ D₄`.
3. `thm_dlqr_conway_sloane_e8_nearest_point_optimality` proves constructively over `ℚ⁸` that running the `D₈` parity-flip quantizer on both `x` and `x − (1/2)⁸` and picking the closer coset projection yields a point `y* ∈ E₈ = D₈ ∪ (D₈ + (1/2)⁸)` globally minimizing `‖x − y‖²` over all `y ∈ E₈`.
4. `thm_dlqr_hyperbolic_vs_euclidean_diameter_separation` bridges to `Vibe.CuspGrowth` to prove exact cumulative counts `(1, 19, 349, 6383)` and `(1, 25, 481, 8857)`, unconditional capacity `dlqrCuspCum D ≥ 18^D`, and strict domination `(2 D + 1)^d < 18^D ≤ dlqrCuspCum D` for `d = 2` (`D ≥ 1`), `d = 3` (`D ≥ 2`), and `d = 4` (`D ≥ 3`).
5. `thm_dlqr_greedy_descent_termination_and_loop_freedom` proves constructively for any distance-decreasing local next-hop rule that delivery completes in at most `dist(u, v)` hops with zero loops and exact stretch-1 arrival when each non-terminal step lowers distance by `1`.

Two boundaries remain explicitly outside the scope of these proofs and benchmarks. First, the quantization benchmark evaluates synthetic Gaussian and heavy-tailed outlier distributions rather than end-to-end perplexity on trained multi-billion-parameter model weights. Second, the interconnect benchmark measures hop counts, spectral expansion, deterministic ECMP flow loads, and 3D Euclidean wire lengths rather than packet-level switch buffer queuing, optical transceiver power budgets, or thermal rack limits.
