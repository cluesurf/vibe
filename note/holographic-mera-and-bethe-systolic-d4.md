# Holographic MERA Tensor Networks and Bethe Belief Propagation on D₄ Systolic Arrays

Three distinct computational architectures share the geometry of the 4D $`\{3,4,3,4\}`$ hyperbolic honeycomb and its local 4D $`D_4`$ root lattice. Stacking $`[[24, 1, 8]]_3`$ 24-cell isometric tensors across $`\{3,4,3,4\}`$ radial layers defines a 4D holographic MERA tensor network with logarithmic depth and structured boundary-to-bulk erasure recovery. Partitioning the 24 facets into three 8-facet triality frames isolates zero-4-cycle free Coxeter subgroups whose balls are exact trees, while matched-degree girth-6 bipartite factor graphs reduce short-loop marginal bias and spin-glass residual relative to 4-cycle Euclidean grids. Running 24-neighbor systolic arrays on local $`D_4`$ tiles replaces $`O(a^2)`$ cubic PDE dispersion with $`O(a^4)`$ rotational isotropy, halves coordinate-diagonal shortest-path hop counts under tropical `(min, +)` dynamic programming (at the cost of $`\sqrt{2}\times`$ longer physical axial hops along `(2n, 0, 0, 0)`), and triples neighbor-to-site operand reuse per activation load relative to $`\mathbb{Z}^4`$ (at $`3\times`$ weight-memory and interconnect cost).

All quantitative checks are reproduced by `test/verify/holographic-mera-and-bethe-systolic-d4.ts` (seven deterministic fail-closed gates and six negative-control mutants completing in about $`490\,\mathrm{ms}`$). Exact algebraic and combinatorial theorems are formalized in `code/proof/Vibe/HolographicMERAAndBetheSystolicD4.lean` (five public headline theorems plus one private $`D_4`$ fourth-moment wrapper), bridging directly to `Vibe.Base.D4Roots` and `Vibe.CuspGrowth`.

## Holographic MERA on Radial Honeycomb Layers

Each 24-cell in $`\{3,4,3,4\}`$ hosts the $`W(F_4)`$-covariant $`[[24, 1, 8]]_3`$ ternary stabilizer tensor $`T_+`$ (23 boundary checks plus 2 bulk-to-boundary Choi checks over $`\mathrm{GF}(3)`$), paired across bipartite radial shells with its local-Clifford conjugate $`T_- = K^{\otimes 25} T_+`$. The 24 facets form a commutation graph $`\Gamma_{24}`$ with exact clique $`f`$-vector $`(1, 24, 96, 96, 0)`$ and zero 4-cliques. Every non-origin cell at shell $`r`$ meets shell $`r - 1`$ along a clique of $`m \in \{1, 2, 3\}`$ mutually commuting facets.

Two distinct verifications are tracked separately so their scopes never conflate:

1. **Full $`[[24, 1, 8]]_3`$ $`\mathrm{GF}(3)`$ symplectic certification (in TypeScript).** Checking every one of the 216 non-empty cliques of $`\Gamma_{24}`$ verifies that the restricted Choi matrix on the `m + 1` input legs ($`m`$ inward facets plus 1 bulk qutrit) attains full symplectic rank `2(m + 1)` for both $`T_+`$ and $`T_-`$. In addition, exhaustive rank testing over all $`C(25, 5) = 53{,}130`$ five-leg subsets of the 25-leg $`T_+`$ stabilizer state certifies exact 5-uniformity (`53,130 / 53,130` full symplectic rank 10, proving minimum pure-boundary stabilizer weight $`\ge 6`$). Each shell transition $`B_r \to B_{r+1}`$ factors as a tensor product of independent single-dock isometries $`W_g : (\mathbb{C}^3)^{m+1} \to (\mathbb{C}^3)^{24-m}`$.
2. **Coarse-grained $`[[3, 1, 2]]_3`$ dense complex encoder check (in TypeScript) and abstract real isometry composition (in Lean).** Because dense $`3^{25}`$ statevectors are intractable, explicit complex matrix stacking is verified separately on the 3-frame coarse-grained $`[[3, 1, 2]]_3`$ encoder ($`V_1 : \mathbb{C}^3 \to \mathbb{C}^{27}`$, stacked across layers $`L = 1, 2, 3`$), yielding Frobenius norms $`\lVert V_L^{\dagger} V_L - I_3 \rVert_F = (3.85 \times 10^{-16}, 1.92 \times 10^{-15}, 2.31 \times 10^{-15}) < 10^{-14}`$. The Lean theorem `thm_hmbs_mera_isometry_composition_and_log_depth` formalizes abstract real-matrix isometry composition and the exact $`\{3,4,3,4\}`$ exponential growth bound, rather than constructing the complex $`3^{25}`$ tensor inside Lean.

Exact $`O^+(4, 1; \mathbb{Z}[\sqrt{2}])`$ Coxeter expansion of $`\{3,4,3,4\}`$ matches the Cartier-Foata generating identity $`(1 - 21 t + 51 t^2 - 23 t^3) W(t) = (1 + t)^3`$, giving exponential radial shell growth $`|\partial B_{r+1}| \ge 24 \cdot 18^r`$ (asymptotic ratio $`\lambda \approx 18.2787`$).

| Radial Layer $`L`$ | Shell Cells $`\vert \partial B_L\vert`$ | Cumulative Bulk Qutrits | Boundary Legs $`N`$ | $`log_\lambda(N / 24)`$ |
| --- | --- | --- | --- | --- |
| 0 | 1 | 1 | 24 | 0.000 |
| 1 | 24 | 25 | 552 | 1.079 |
| 2 | 456 | 481 | 10,392 | 2.089 |
| 3 | 8,376 | 8,857 | 190,632 | 3.090 |

Addressing $`N`$ boundary qutrits requires radial depth $`L = O(log_{18} N)`$. Tracing the exact inward ancestor cone of any boundary cell back to the origin on $`B_1`$ and $`B_2`$ visits at most 2 cells at $`L = 1`$ (mean 2.00) and at most 4 cells at $`L = 2`$ (mean 3.21) out of 481 total bulk cells, confirming $`O(\log N)`$ causal-cone volume for coarse-to-fine queries and multi-scale attention.

### Live $`\mathrm{GF}(3)`$ Erasure Recovery: Structured vs Uniform Random Erasures

The Lean theorem `thm_hmbs_erasure_distance_threshold_sharp` proves classical Hamming-distance erasure uniqueness ($`|E| \le d - 1`$) and the sharp weight-$`d`$ indistinguishability obstruction, while full quantum $`\mathrm{GF}(3)`$ stabilizer erasure decoding (including the structured $`|E_c| \le 5 - m`$ per-cell budget for a 5-uniform tensor) is executed live in TypeScript. On the single 24-cell $`[[24, 1, 8]]_3`$ tensor ($`d = 8`$):

1. All 2,324 subsets with $`|E| \in \{1, 2, 3\}`$ recover the bulk qutrit with $`I(bulk : E^c) = 2 \ln 3`$ (100%).
2. All 208 deterministic adversarial $`|E| = 7`$ erasure sets (including all 8 seven-subsets of the minimum-weight logical support $`\{0\text{–}7\}`$) recover identically with $`I(bulk : E^c) = 2 \ln 3`$ (100%).
3. Erasing the exact weight-8 logical support $`W_8 = \{0\text{–}7\}`$ of $`Z_L^{(8)}`$ drops $`I(bulk : W_8^c)`$ from `2 ln 3` to `1 ln 3`, confirming the sharp boundary between $`|E| = 7`$ and $`|E| = 8`$.

Across multi-layer balls $`B_1`$ and $`B_2`$, a live bottom-up $`\mathrm{GF}(3)`$ symplectic greedy decoder takes an explicit binary erasure mask on the exposed boundary legs, computes the exact $`\mathrm{GF}(3)`$ symplectic rank on each cell's erased-plus-input leg set, and marks all $`m`$ inward legs erased whenever a cell fails to reach full symplectic rank $`2(|E_c| + m + 1)`$. Two distinct erasure models are reported side by side:

1. **Structured per-cell budget ($`|E_c| \le 5 - m`$ per outer cell).** Because exhaustive 5-uniformity holds for $`T_+`$ and $`T_-`$, live $`\mathrm{GF}(3)`$ decoding recovers `25 / 25` (100%) bulk qutrits on $`B_1`$ under `96 / 552` (17.39%) simultaneous boundary erasures and `481 / 481` (100%) bulk qutrits on $`B_2`$ under `1,728 / 10,392` (16.63%) erasures.
2. **Uniform random (unstructured) boundary erasures at 16.6% and 30%.** Under a deterministic hash-scattered uniform 16.6% boundary erasure mask (mean erased 16.64%), binomial fluctuations cluster more than $`5 - m`$ erasures on a fraction of cells. Live $`\mathrm{GF}(3)`$ greedy decoding still recovers most 6-erasure and 7-erasure cells because $`d = 8`$ exceeds the worst-case 5-uniformity floor, giving 0.00% cell failure on $`B_1`$ and a non-zero 0.62% bulk cell failure rate on $`B_2`$ (rising to 10.2% cell failure on $`B_2`$ at 30% uniform erasures). Thus 16.6% is a guaranteed 100% recovery threshold only for structured per-cell budgets $`\le 5 - m`$, not for i.i.d. uniform erasures.

## Bethe Belief Propagation on High-Girth Factor Graphs

In synchronous sum-product belief propagation on a pairwise graphical model, a message emitted along an edge at sweep $`t`$ propagates along non-backtracking walks. When a graph has girth $`g > 2 R`$ (no closed non-backtracking walk of length $`1 \le k \le 2 R`$), every non-backtracking walk of length up to `2 R` visits pairwise distinct vertices (`List.Nodup`). No node receives a looped echo of its own message within `2 R` sweeps, eliminating short-cycle double counting.

A precise geometric distinction applies to $`\{3,4,3,4\}`$. In the full 24-facet dual graph, the 96 orthogonal commuting pairs ($`r_a \cdot r_b = 1`$, $`F_a F_b = F_b F_a`$) generate local 4-cycles around every cell. Partitioning the 24 facets into the three canonical 8-facet triality frames $`F_0, F_1, F_2`$ ($`8 + 8 + 8 = 24`$) removes all 96 commuting pairs: every pair of distinct facets inside one frame satisfies $`r_a \cdot r_b \in \{0, -2\}`$ (`adj24 a b = false`). Each frame generates a zero-4-cycle free Coxeter subgroup $`W(F_c) = (*_8 \mathbb{Z}_2)`$ embedded inside $`\{3,4,3,4\}`$, whose finite balls are exact trees ($`g = \infty`$).

Running synchronous cavity-field belief propagation on deterministic 50/50 balanced frustrated Ising models ($`J \in \{0.2, 0.4, 0.6, 0.8\}`$, using a 32-bit bit-mixed balanced $`\pm J`$ sign hash with zero ferromagnetic bias plus local fields) against exact $`2^N`$ brute-force partition-function marginals yields the following comparison on $`N \le 16`$ graphs, including both the true full-valence ball $`B_1(W(F_0))`$ ($`N = 9`$, degree 8), a depth-2 subtree of $`W(F_0)`$ ($`N = 16`$, degree $`\le 5`$), and a matched $`(N = 16, deg = 3)`$ girth-4 `8-Prism` ($`C_8 \times K_2`$) control:

| Factor Graph ($`N \le 16`$) | Girth | Edges in 4-Cycles | $`J = 0.2`$ (Sweeps, MAE) | $`J = 0.4`$ (Sweeps, MAE) | $`J = 0.6`$ (Sweeps, MAE) | $`J = 0.8`$ (Sweeps, MAE) |
| --- | --- | --- | --- | --- | --- | --- |
| $`B_1(W(F_0))`$ Full-Valence ($`N = 9`$, deg 8) | $`\infty`$ | 0% | 3, $`7.9 \times 10^{-17}`$ | 3, $`1.3 \times 10^{-16}`$ | 3, $`8.5 \times 10^{-17}`$ | 3, $`1.8 \times 10^{-16}`$ |
| $`W(F_0)`$ Depth-2 Subtree ($`N = 16`$, deg $`\le 5`$) | $`\infty`$ | 0% | 5, $`1.1 \times 10^{-15}`$ | 5, $`1.3 \times 10^{-15}`$ | 5, $`1.3 \times 10^{-15}`$ | 5, $`1.2 \times 10^{-15}`$ |
| `PG(2,2)` Levi ($`N = 14`$, deg 3) | 6 | 0% | 19, $`3.6 \times 10^{-5}`$ | 37, $`2.4 \times 10^{-3}`$ | 76, $`2.2 \times 10^{-2}`$ | Osc, $`3.6 \times 10^{-2}`$ |
| Mobius-Kantor ($`N = 16`$, deg 3) | 6 | 0% | 19, $`3.3 \times 10^{-5}`$ | 38, $`1.9 \times 10^{-3}`$ | 80, $`1.5 \times 10^{-2}`$ | Osc, $`7.0 \times 10^{-2}`$ |
| `8-Prism` $`C_8 \times K_2`$ ($`N = 16`$, deg 3) | 4 | 100% | 19, $`9.9 \times 10^{-5}`$ | 38, $`2.7 \times 10^{-3}`$ | 84, $`1.8 \times 10^{-2}`$ | Osc, $`4.8 \times 10^{-2}`$ |
| $`\mathbb{Z}^2`$ $`4 \times 4`$ Torus ($`N = 16`$, deg 4) | 4 | 100% | 22, $`8.3 \times 10^{-4}`$ | 56, $`1.1 \times 10^{-2}`$ | Osc, $`1.7 \times 10^{-1}`$ | 107, $`5.8 \times 10^{-1}`$ |
| $`\mathbb{Z}^4`$ $`2^4`$ Hypercube ($`N = 16`$, deg 4) | 4 | 100% | 22, $`4.5 \times 10^{-4}`$ | 54, $`5.3 \times 10^{-3}`$ | Osc, $`4.4 \times 10^{-2}`$ | Osc, $`8.4 \times 10^{-1}`$ |

Two controlled comparisons isolate girth from degree cleanly:

1. **Exact $`(N = 16, deg = 3)`$ matched pair.** Removing 4-cycles alone lowers exact marginal error on the girth-6 Mobius-Kantor graph relative to the girth-4 `8-Prism` by $`2.98\times`$ at $`J = 0.2`$ ($`3.33 \times 10^{-5}`$ vs $`9.92 \times 10^{-5}`$) and $`1.44\times`$ at $`J = 0.4`$ ($`1.86 \times 10^{-3}`$ vs $`2.68 \times 10^{-3}`$).
2. **Matched branching factor $`(d - 1) tanh(J) = 0.874`$.** Comparing degree-3 Mobius-Kantor at $`J = 0.468`$ against degree-4 $`\mathbb{Z}^2`$ $`4 \times 4`$ at $`J = 0.30`$ gives comparable marginal accuracy ($`MAE = 4.22 \times 10^{-3}`$ in 48 sweeps vs $`3.94 \times 10^{-3}`$ in 35 sweeps), showing that much of the raw $`13\times`$ to $`25\times`$ gap at fixed $`J = 0.2`$ between $`deg = 3`$ and $`deg = 4`$ comes from the smaller branching factor $`d - 1`$ rather than girth alone.

On larger matched-degree generic bipartite girth-6 Levi incidence graphs (explicitly benchmarked as generic girth-6 controls for 4-cycle removal, not as $`\{3,4,3,4\}`$ quotients) under true 50/50 balanced frustrated signs:

| Matched-Degree Benchmark | Girth | $`J = 0.20`$ | $`J = 0.35`$ | $`J = 0.40`$ |
| --- | --- | --- | --- | --- |
| Generic `PG(2,3)` Levi ($`N = 26`$, deg 4) | 6 | 20 sweeps | 39 sweeps | 50 sweeps |
| $`\mathbb{Z}^2`$ $`6 \times 6`$ Torus ($`N = 36`$, deg 4) | 4 | 20 sweeps | 39 sweeps | 49 sweeps |
| Generic `PG(2,7)` Levi ($`N = 114`$, deg 8) | 6 | 32 sweeps | 122 sweeps | Osc ($`d = 2.7 \times 10^{-7}`$) |
| $`\mathbb{Z}^4`$ $`4^4`$ Torus ($`N = 256`$, deg 8) | 4 | 32 sweeps | 155 sweeps | Osc ($`d = 2.2 \times 10^{-3}`$) |

At $`deg = 4`$ with balanced 50/50 signs ($`J_{\mathrm{SG}}(4) \approx 0.658`$), `PG(2,3)` and $`\mathbb{Z}^2`$ converge in nearly identical sweeps (50 vs 49 at $`J = 0.40`$). At $`deg = 8`$ (where the random-regular spin-glass threshold is $`J_{\mathrm{SG}}(8) = atanh(1 / \sqrt{7}) \approx 0.398`$), generic `PG(2,7)` converges faster just below threshold (122 vs 155 sweeps at $`J = 0.35`$) and holds an $`8{,}100\times`$ smaller final residual right above threshold at $`J = 0.40`$ ($`2.7 \times 10^{-7}`$ vs $`2.2 \times 10^{-3}`$).

## Four-Dimensional D₄ Systolic Arrays

Replacing the 8-neighbor hypercubic $`\mathbb{Z}^4`$ stencil with the 24-neighbor $`D_4`$ root stencil yields three distinct numerical and algorithmic properties, each paired with its exact hardware trade-off.

### Wave and Helmholtz PDE Rotational Isotropy

The normalized $`D_4`$ Laplacian $`\Delta_{D_4}(k) = (1/6) \sum_{r \in D_4} (1 - \cos(r \cdot k))`$ satisfies the exact rank-4 $`\mathrm{SO}(4)`$ isotropic moment identity $`\sum_{r \in D_4} (r \cdot k)^4 = 12 |k|^4`$ (proved in `Vibe.Base.D4Roots` and bridged privately in `HolographicMERAAndBetheSystolicD4.lean`). Its $`O(|k|^4)`$ dispersion shift $`-(1/12) |k|^4`$ has zero directional dependence, pushing the leading anisotropy to $`O(|k|^6)`$ and reducing directional phase-velocity error $`\Delta c / c`$ to $`O(|k|^4 a^4)`$. On $`\mathbb{Z}^4`$, $`\sum_{i=0}^7 (e_i \cdot k)^4 = 2 \sum_\mu k_\mu^4`$ breaks $`\mathrm{SO}(4)`$ symmetry at quartic order (32 on axial $`(2,0,0,0)`$ versus 8 on equal-norm diagonal $`(1,1,1,1)`$), leaving $`O(|k|^2 a^2)`$ directional phase error.

| Wavevector Magnitude $`\vert k\vert`$ | $`D_4`$ Phase Spread $`\Delta c / c`$ | $`\mathbb{Z}^4`$ Phase Spread $`\Delta c / c`$ | Improvement $`\mathbb{Z}^4 / D_4`$ (coord) |
| --- | --- | --- | --- |
| 0.05 | $`4.340 \times 10^{-9}`$ | $`7.812 \times 10^{-5}`$ | $`18{,}000.1\times`$ |
| 0.10 | $`6.943 \times 10^{-8}`$ | $`3.125 \times 10^{-4}`$ | $`4{,}500.2\times`$ |
| 0.20 | $`1.110 \times 10^{-6}`$ | $`1.249 \times 10^{-3}`$ | $`1{,}125.2\times`$ |
| 0.40 | $`1.772 \times 10^{-5}`$ | $`4.988 \times 10^{-3}`$ | $`281.5\times`$ |

Measured log-log error slopes between $`|k| = 0.05`$ and $`|k| = 0.20`$ are 3.999 on $`D_4`$ versus 2.000 on $`\mathbb{Z}^4`$. At $`|k| = 0.20`$, $`D_4`$ reduces directional phase error by $`1{,}125.2\times`$ in coordinate spacing `a_coord`, $`562.8\times`$ in equal-4-volume spacing `a_vol1`, and $`281.5\times`$ in equal nearest-neighbor spacing $`a_{\mathrm{NN}}`$.

Two live leapfrog FDTD propagation checks distinguish exact $`W(F_4)`$ orbit symmetry from generic off-orbit dispersion:

1. **Same $`W(F_4)`$ Hadamard orbit ($`8^4 = 4{,}096`$-site torus, $`|k| = \pi / 2`$).** Comparing $`k_{\mathrm{ax}} = (\pi/2, 0, 0, 0)`$ and $`k_{\mathrm{body}} = (\pi/4, \pi/4, \pi/4, \pi/4)`$ gives $`|c_{\mathrm{ax}} - c_{\mathrm{body}}| = 0.00`$ on $`D_4`$ (exact because the $`D_4`$ Hadamard reflection maps $`(2, 0, 0, 0)`$ to $`(1, 1, 1, 1)`$) versus 0.07423 on $`\mathbb{Z}^4`$.
2. **Off-orbit equal-norm wavevectors ($`12^4 = 20{,}736`$-site torus, $`|k| = \pi / 2`$).** Comparing $`k_1 = (3, 0, 0, 0) \cdot \pi/6`$ against $`k_2 = (2, 2, 1, 0) \cdot \pi/6`$ (which share $`|k| = \pi / 2`$ since $`3^2 = 2^2 + 2^2 + 1^2 = 9`$ and are NOT in the same $`W(F_4)`$ orbit) measures the genuine $`O(a^4)`$ anisotropy directly: $`|c_1 - c_2| = 0.00269`$ on $`D_4`$ versus 0.05845 on $`\mathbb{Z}^4`$, a $`21.7\times`$ reduction in live dispersion anisotropy at $`|k| = \pi / 2`$.

### Tropical Dynamic Programming and Diagonal vs Axial Wavefronts

Over the extended tropical semiring $`(\mathbb{Z} \cup \{+\infty\}, \oplus = \min, \otimes = +)`$, addition is commutative, associative, and idempotent, multiplication distributes exactly over addition ($`a \otimes (b \oplus c) = (a \otimes b) \oplus (a \otimes c)`$), and each systolic Bellman-Ford relaxation beat $`d' = \min(d, cand)`$ is monotone non-increasing.

Because every $`\mathbb{Z}^4`$ step changes the $`L_1`$ norm by at most 1 while every $`D_4`$ root $`(\pm1, \pm1, 0, 0)`$ has $`L_1 = 2`$, reaching any $`D_4`$ root requires 1 systolic hop on $`D_4`$ versus at least 2 hops on $`\mathbb{Z}^4`$. Across the entire $`[-3, 3]^4`$ box (1,201 even-parity $`D_4`$ sites), synchronous systolic Bellman-Ford matches the exact closed-form $`D_4`$ word metric $`d_{D_4}(x) = \max(\lVert x \rVert_\infty, \lVert x \rVert_1 / 2)`$ with zero error, reaching `(n, n, 0, 0)` in $`n`$ hops (versus `2 n` on $`\mathbb{Z}^4`$) and `(n, n, n, n)` in `2 n` hops (versus `4 n` on $`\mathbb{Z}^4`$). That corresponds to a $`2.00\times`$ hop reduction in coordinate units and a $`\sqrt{2} \approx 1.4142\times`$ hop reduction per unit physical nearest-neighbor edge length $`a_{\mathrm{NN}} = \sqrt{2} a_{\mathrm{coord}}`$ along all 24 diagonal directions.

Conversely, along axial displacements `(2 n, 0, 0, 0)` of length $`2 n a_{\mathrm{coord}}`$, BOTH $`D_4`$ and $`\mathbb{Z}^4`$ take `2 n` hops in coordinate units, so when normalized to equal physical nearest-neighbor link length $`a_{\mathrm{NN}}`$, $`\mathbb{Z}^4`$ is $`\sqrt{2} \approx 1.4142\times`$ shorter along the 8 coordinate axes. On a weighted 4D Viterbi trellis ($`5^4 = 625`$ sites), synchronous $`D_4`$ systolic relaxation matches Dijkstra ground truth to 0.00 error across all reachable sites.

### Tensor Contraction Operand Reuse and Hardware Cost

In a systolic gather-broadcast contraction $`Y[x] = \sum_{r \in R} W_r \cdot X[x + r]`$, each processing element loads its local site activation vector `X[x]` once per systolic beat and streams it to all $`|R|`$ nearest neighbors. Benchmarking a $`4^4 = 256`$-site, 4-channel 4D tensor contraction confirms 24 neighbor contractions per activation load on $`D_4`$, 8 on $`\mathbb{Z}^4`$, and 4 on $`\mathbb{Z}^2`$ (numerical agreement $`4.44 \times 10^{-16}`$ against output-stationary reference contraction). This $`3.000\times`$ higher activation reuse on $`D_4`$ relative to $`\mathbb{Z}^4`$ is not free: a general direction-dependent kernel requires $`3.000\times`$ more weight parameters (384 vs 128 weights for $`4 \times 4`$ channel matrices) and $`3.000\times`$ more physical neighbor links per processing element (24 vs 8).

## Proved Results and Open Boundaries

| Component | Formal / Verified Status | Exact Quantitative Result or Boundary |
| --- | --- | --- |
| MERA isometry and $`\{3,4,3,4\}`$ depth | Abstract real isometry + growth in Lean (`thm_hmbs_mera_*`), $`[[24,1,8]]_3`$ $`\mathrm{GF}(3)`$ and $`[[3,1,2]]_3`$ complex in TS (`HMBS-1`) | 216/216 cliques exact, 53,130/53,130 $`C(25,5)`$ 5-uniformity certified, $`[[3,1,2]]_3`$ $`\lVert V_L^{\dagger} V_L - I_3 \rVert_F \le 2.31 \times 10^{-15}`$, $`\vert \partial B_{r+1}\vert \ge 24 \cdot 18^r`$ |
| Erasure threshold and causal cones | Classical Hamming erasure + peeling bound in Lean (`thm_hmbs_erasure_*`), live $`\mathrm{GF}(3)`$ decoder in TS (`HMBS-2`) | Single cell $`\vert E\vert \le 7`$ 100% vs $`\vert E\vert = 8`$ sharp drop, live $`\mathrm{GF}(3)`$ structured $`B_2`$ 481/481 (16.63%) vs uniform random 16.6% fail 0.62% (10.2% at 30%) |
| Bethe BP girth exactness and triality frames | Proved in Lean (`thm_hmbs_bethe_*`) and verified on 50/50 signs in TS (`HMBS-3`) | Zero self-feedback for girth $`> 2 R`$, $`B_1(W(F_0))`$ ($`N=9, deg=8`$) exact to $`1.8 \times 10^{-16}`$, matched $`(N=16, deg=3)`$ MK16 beats 8-Prism $`2.98\times`$ and $`1.44\times`$, matched $`(d-1)tanh(J)`$ MAE comparable ($`4.22 \times 10^{-3}`$ vs $`3.94 \times 10^{-3}`$), deg-8 `PG(2,7)` 122 vs 155 sweeps at $`J = 0.35`$ and $`8{,}100\times`$ lower residual at $`J = 0.40`$ |
| $`D_4`$ PDE isotropy | Bridged privately to `D4Roots` in Lean, off-orbit FDTD verified in TS (`HMBS-4`) | $`O(a^4)`$ slope 3.999 vs $`\mathbb{Z}^4`$ 2.000, $`1{,}125.2\times`$ (`a_coord`), $`562.8\times`$ (`a_vol1`), $`281.5\times`$ ($`a_{\mathrm{NN}}`$) at $`\vert k\vert = 0.2`$, live $`12^4`$ off-orbit FDTD 0.00269 vs 0.05845 ($`21.7\times`$ lower) |
| Tropical DP and $`3\times`$ tensor reuse | Proved in Lean (`thm_hmbs_tropical_*`, `thm_hmbs_d4_vs_z4_*`) and verified in TS (`HMBS-5`) | Exact `(min, +)` distributivity, $`D_4`$ $`\sqrt{2}\times`$ NN shorter on diagonals, $`\mathbb{Z}^4`$ $`\sqrt{2}\times`$ NN shorter on axes, $`3.000\times`$ activation reuse at $`3\times`$ weight-memory and link cost |
| Finite-size frustrated spin-glass phase | Open boundary | Above the degree-dependent spin-glass threshold ($`J_{\mathrm{SG}}(8) \approx 0.398`$, $`J_{\mathrm{SG}}(4) \approx 0.658`$), finite girth-6 graphs also lose BP convergence while infinite trees remain exact for all $`J`$ |
| Physical silicon interconnect routing | Open boundary | Wire length, router area, and clock-period overhead of implementing 24-neighbor $`D_4`$ links on planar 2D or stacked 3D silicon packages are outside this algebraic benchmark |
