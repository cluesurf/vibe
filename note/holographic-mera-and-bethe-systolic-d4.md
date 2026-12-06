# Holographic MERA Tensor Networks and Bethe Belief Propagation on D₄ Systolic Arrays

Three distinct computational architectures share the geometry of the 4D `{3,4,3,4}` hyperbolic honeycomb and its local 4D `D₄` root lattice. Stacking `[[24, 1, 8]]₃` 24-cell isometric tensors across `{3,4,3,4}` radial layers defines a 4D holographic MERA tensor network with logarithmic depth and structured boundary-to-bulk erasure recovery. Partitioning the 24 facets into three 8-facet triality frames isolates zero-4-cycle free Coxeter subgroups whose balls are exact trees, while matched-degree girth-6 bipartite factor graphs reduce short-loop marginal bias and spin-glass residual relative to 4-cycle Euclidean grids. Running 24-neighbor systolic arrays on local `D₄` tiles replaces `O(a²)` cubic PDE dispersion with `O(a⁴)` rotational isotropy, halves coordinate-diagonal shortest-path hop counts under tropical `(min, +)` dynamic programming (at the cost of `√2×` longer physical axial hops along `(2n, 0, 0, 0)`), and triples neighbor-to-site operand reuse per activation load relative to `ℤ⁴` (at `3×` weight-memory and interconnect cost).

All quantitative checks are reproduced by `test/verify/holographic-mera-and-bethe-systolic-d4.ts` (seven deterministic fail-closed gates and six negative-control mutants completing in about `490 ms`). Exact algebraic and combinatorial theorems are formalized in `code/proof/Vibe/HolographicMERAAndBetheSystolicD4.lean` (five public headline theorems plus one private `D₄` fourth-moment wrapper), bridging directly to `Vibe.Base.D4Roots` and `Vibe.CuspGrowth`.

## Holographic MERA on Radial Honeycomb Layers

Each 24-cell in `{3,4,3,4}` hosts the `W(F₄)`-covariant `[[24, 1, 8]]₃` ternary stabilizer tensor `T₊` (`23` boundary checks plus `2` bulk-to-boundary Choi checks over `GF(3)`), paired across bipartite radial shells with its local-Clifford conjugate `T₋ = K^{⊗ 25} T₊`. The 24 facets form a commutation graph `Γ₂₄` with exact clique `f`-vector `(1, 24, 96, 96, 0)` and zero 4-cliques. Every non-origin cell at shell `r` meets shell `r − 1` along a clique of `m ∈ {1, 2, 3}` mutually commuting facets.

Two distinct verifications are tracked separately so their scopes never conflate:

1. **Full `[[24, 1, 8]]₃` `GF(3)` symplectic certification (in TypeScript).** Checking every one of the `216` non-empty cliques of `Γ₂₄` verifies that the restricted Choi matrix on the `m + 1` input legs (`m` inward facets plus `1` bulk qutrit) attains full symplectic rank `2(m + 1)` for both `T₊` and `T₋`. In addition, exhaustive rank testing over all `C(25, 5) = 53,130` five-leg subsets of the 25-leg `T₊` stabilizer state certifies exact 5-uniformity (`53,130 / 53,130` full symplectic rank `10`, proving minimum pure-boundary stabilizer weight `≥ 6`). Each shell transition `B_r → B_{r+1}` factors as a tensor product of independent single-dock isometries `W_g : (ℂ³)^{m+1} → (ℂ³)^{24−m}`.
2. **Coarse-grained `[[3, 1, 2]]₃` dense complex encoder check (in TypeScript) and abstract real isometry composition (in Lean).** Because dense `3^{25}` statevectors are intractable, explicit complex matrix stacking is verified separately on the 3-frame coarse-grained `[[3, 1, 2]]₃` encoder (`V₁ : ℂ³ → ℂ²⁷`, stacked across layers `L = 1, 2, 3`), yielding Frobenius norms `‖V_L† V_L − I₃‖_F = (3.85 × 10⁻¹⁶, 1.92 × 10⁻¹⁵, 2.31 × 10⁻¹⁵) < 10⁻¹⁴`. The Lean theorem `thm_hmbs_mera_isometry_composition_and_log_depth` formalizes abstract real-matrix isometry composition and the exact `{3,4,3,4}` exponential growth bound, rather than constructing the complex `3^{25}` tensor inside Lean.

Exact `O⁺(4, 1; ℤ[√2])` Coxeter expansion of `{3,4,3,4}` matches the Cartier-Foata generating identity `(1 − 21 t + 51 t² − 23 t³) W(t) = (1 + t)³`, giving exponential radial shell growth `|∂B_{r+1}| ≥ 24 · 18^r` (asymptotic ratio `λ ≈ 18.2787`).

| Radial Layer `L` | Shell Cells `|∂B_L|` | Cumulative Bulk Qutrits | Boundary Legs `N` | `log_λ(N / 24)` |
| --- | --- | --- | --- | --- |
| `0` | `1` | `1` | `24` | `0.000` |
| `1` | `24` | `25` | `552` | `1.079` |
| `2` | `456` | `481` | `10,392` | `2.089` |
| `3` | `8,376` | `8,857` | `190,632` | `3.090` |

Addressing `N` boundary qutrits requires radial depth `L = O(log_{18} N)`. Tracing the exact inward ancestor cone of any boundary cell back to the origin on `B₁` and `B₂` visits at most `2` cells at `L = 1` (mean `2.00`) and at most `4` cells at `L = 2` (mean `3.21`) out of `481` total bulk cells, confirming `O(log N)` causal-cone volume for coarse-to-fine queries and multi-scale attention.

### Live `GF(3)` Erasure Recovery: Structured vs Uniform Random Erasures

The Lean theorem `thm_hmbs_erasure_distance_threshold_sharp` proves classical Hamming-distance erasure uniqueness (`|E| ≤ d − 1`) and the sharp weight-`d` indistinguishability obstruction, while full quantum `GF(3)` stabilizer erasure decoding (including the structured `|E_c| ≤ 5 − m` per-cell budget for a 5-uniform tensor) is executed live in TypeScript. On the single 24-cell `[[24, 1, 8]]₃` tensor (`d = 8`):

1. All `2,324` subsets with `|E| ∈ {1, 2, 3}` recover the bulk qutrit with `I(bulk : E^c) = 2 ln 3` (`100%`).
2. All `208` deterministic adversarial `|E| = 7` erasure sets (including all `8` seven-subsets of the minimum-weight logical support `{0..7}`) recover identically with `I(bulk : E^c) = 2 ln 3` (`100%`).
3. Erasing the exact weight-8 logical support `W₈ = {0..7}` of `Z_L^{(8)}` drops `I(bulk : W₈^c)` from `2 ln 3` to `1 ln 3`, confirming the sharp boundary between `|E| = 7` and `|E| = 8`.

Across multi-layer balls `B₁` and `B₂`, a live bottom-up `GF(3)` symplectic greedy decoder takes an explicit binary erasure mask on the exposed boundary legs, computes the exact `GF(3)` symplectic rank on each cell's erased-plus-input leg set, and marks all `m` inward legs erased whenever a cell fails to reach full symplectic rank `2(|E_c| + m + 1)`. Two distinct erasure models are reported side by side:

1. **Structured per-cell budget (`|E_c| ≤ 5 − m` per outer cell).** Because exhaustive 5-uniformity holds for `T₊` and `T₋`, live `GF(3)` decoding recovers `25 / 25` (`100%`) bulk qutrits on `B₁` under `96 / 552` (`17.39%`) simultaneous boundary erasures and `481 / 481` (`100%`) bulk qutrits on `B₂` under `1,728 / 10,392` (`16.63%`) erasures.
2. **Uniform random (unstructured) boundary erasures at `16.6%` and `30%`.** Under a deterministic hash-scattered uniform `16.6%` boundary erasure mask (mean erased `16.64%`), binomial fluctuations cluster more than `5 − m` erasures on a fraction of cells. Live `GF(3)` greedy decoding still recovers most 6-erasure and 7-erasure cells because `d = 8` exceeds the worst-case 5-uniformity floor, giving `0.00%` cell failure on `B₁` and a non-zero `0.62%` bulk cell failure rate on `B₂` (rising to `10.2%` cell failure on `B₂` at `30%` uniform erasures). Thus `16.6%` is a guaranteed `100%` recovery threshold only for structured per-cell budgets `≤ 5 − m`, not for i.i.d. uniform erasures.

## Bethe Belief Propagation on High-Girth Factor Graphs

In synchronous sum-product belief propagation on a pairwise graphical model, a message emitted along an edge at sweep `t` propagates along non-backtracking walks. When a graph has girth `g > 2 R` (no closed non-backtracking walk of length `1 ≤ k ≤ 2 R`), every non-backtracking walk of length up to `2 R` visits pairwise distinct vertices (`List.Nodup`). No node receives a looped echo of its own message within `2 R` sweeps, eliminating short-cycle double counting.

A precise geometric distinction applies to `{3,4,3,4}`. In the full 24-facet dual graph, the `96` orthogonal commuting pairs (`r_a · r_b = 1`, `F_a F_b = F_b F_a`) generate local 4-cycles around every cell. Partitioning the 24 facets into the three canonical 8-facet triality frames `F₀, F₁, F₂` (`8 + 8 + 8 = 24`) removes all `96` commuting pairs: every pair of distinct facets inside one frame satisfies `r_a · r_b ∈ {0, −2}` (`adj24 a b = false`). Each frame generates a zero-4-cycle free Coxeter subgroup `W(F_c) = (*₈ ℤ₂)` embedded inside `{3,4,3,4}`, whose finite balls are exact trees (`g = ∞`).

Running synchronous cavity-field belief propagation on deterministic 50/50 balanced frustrated Ising models (`J ∈ {0.2, 0.4, 0.6, 0.8}`, using a 32-bit bit-mixed balanced `±J` sign hash with zero ferromagnetic bias plus local fields) against exact `2^N` brute-force partition-function marginals yields the following comparison on `N ≤ 16` graphs, including both the true full-valence ball `B₁(W(F₀))` (`N = 9`, degree `8`), a depth-2 subtree of `W(F₀)` (`N = 16`, degree `≤ 5`), and a matched `(N = 16, deg = 3)` girth-4 `8-Prism` (`C₈ × K₂`) control:

| Factor Graph (`N ≤ 16`) | Girth | Edges in 4-Cycles | `J = 0.2` (Sweeps, MAE) | `J = 0.4` (Sweeps, MAE) | `J = 0.6` (Sweeps, MAE) | `J = 0.8` (Sweeps, MAE) |
| --- | --- | --- | --- | --- | --- | --- |
| `B₁(W(F₀))` Full-Valence (`N = 9`, deg `8`) | `∞` | `0%` | `3`, `7.9 × 10⁻¹⁷` | `3`, `1.3 × 10⁻¹⁶` | `3`, `8.5 × 10⁻¹⁷` | `3`, `1.8 × 10⁻¹⁶` |
| `W(F₀)` Depth-2 Subtree (`N = 16`, deg `≤ 5`) | `∞` | `0%` | `5`, `1.1 × 10⁻¹⁵` | `5`, `1.3 × 10⁻¹⁵` | `5`, `1.3 × 10⁻¹⁵` | `5`, `1.2 × 10⁻¹⁵` |
| `PG(2,2)` Levi (`N = 14`, deg `3`) | `6` | `0%` | `19`, `3.6 × 10⁻⁵` | `37`, `2.4 × 10⁻³` | `76`, `2.2 × 10⁻²` | Osc, `3.6 × 10⁻²` |
| Mobius-Kantor (`N = 16`, deg `3`) | `6` | `0%` | `19`, `3.3 × 10⁻⁵` | `38`, `1.9 × 10⁻³` | `80`, `1.5 × 10⁻²` | Osc, `7.0 × 10⁻²` |
| `8-Prism` `C₈ × K₂` (`N = 16`, deg `3`) | `4` | `100%` | `19`, `9.9 × 10⁻⁵` | `38`, `2.7 × 10⁻³` | `84`, `1.8 × 10⁻²` | Osc, `4.8 × 10⁻²` |
| `ℤ²` `4 × 4` Torus (`N = 16`, deg `4`) | `4` | `100%` | `22`, `8.3 × 10⁻⁴` | `56`, `1.1 × 10⁻²` | Osc, `1.7 × 10⁻¹` | `107`, `5.8 × 10⁻¹` |
| `ℤ⁴` `2⁴` Hypercube (`N = 16`, deg `4`) | `4` | `100%` | `22`, `4.5 × 10⁻⁴` | `54`, `5.3 × 10⁻³` | Osc, `4.4 × 10⁻²` | Osc, `8.4 × 10⁻¹` |

Two controlled comparisons isolate girth from degree cleanly:

1. **Exact `(N = 16, deg = 3)` matched pair.** Removing 4-cycles alone lowers exact marginal error on the girth-6 Mobius-Kantor graph relative to the girth-4 `8-Prism` by `2.98×` at `J = 0.2` (`3.33 × 10⁻⁵` vs `9.92 × 10⁻⁵`) and `1.44×` at `J = 0.4` (`1.86 × 10⁻³` vs `2.68 × 10⁻³`).
2. **Matched branching factor `(d − 1) tanh(J) = 0.874`.** Comparing degree-3 Mobius-Kantor at `J = 0.468` against degree-4 `ℤ²` `4 × 4` at `J = 0.30` gives comparable marginal accuracy (`MAE = 4.22 × 10⁻³` in `48` sweeps vs `3.94 × 10⁻³` in `35` sweeps), showing that much of the raw `13×` to `25×` gap at fixed `J = 0.2` between `deg = 3` and `deg = 4` comes from the smaller branching factor `d − 1` rather than girth alone.

On larger matched-degree generic bipartite girth-6 Levi incidence graphs (explicitly benchmarked as generic girth-6 controls for 4-cycle removal, not as `{3,4,3,4}` quotients) under true 50/50 balanced frustrated signs:

| Matched-Degree Benchmark | Girth | `J = 0.20` | `J = 0.35` | `J = 0.40` |
| --- | --- | --- | --- | --- |
| Generic `PG(2,3)` Levi (`N = 26`, deg `4`) | `6` | `20` sweeps | `39` sweeps | `50` sweeps |
| `ℤ²` `6 × 6` Torus (`N = 36`, deg `4`) | `4` | `20` sweeps | `39` sweeps | `49` sweeps |
| Generic `PG(2,7)` Levi (`N = 114`, deg `8`) | `6` | `32` sweeps | `122` sweeps | Osc (`d = 2.7 × 10⁻⁷`) |
| `ℤ⁴` `4⁴` Torus (`N = 256`, deg `8`) | `4` | `32` sweeps | `155` sweeps | Osc (`d = 2.2 × 10⁻³`) |

At `deg = 4` with balanced 50/50 signs (`J_SG(4) ≈ 0.658`), `PG(2,3)` and `ℤ²` converge in nearly identical sweeps (`50` vs `49` at `J = 0.40`). At `deg = 8` (where the random-regular spin-glass threshold is `J_SG(8) = atanh(1 / √7) ≈ 0.398`), generic `PG(2,7)` converges faster just below threshold (`122` vs `155` sweeps at `J = 0.35`) and holds an `8,100×` smaller final residual right above threshold at `J = 0.40` (`2.7 × 10⁻⁷` vs `2.2 × 10⁻³`).

## Four-Dimensional D₄ Systolic Arrays

Replacing the `8`-neighbor hypercubic `ℤ⁴` stencil with the `24`-neighbor `D₄` root stencil yields three distinct numerical and algorithmic properties, each paired with its exact hardware trade-off.

### Wave and Helmholtz PDE Rotational Isotropy

The normalized `D₄` Laplacian `Δ_{D₄}(k) = (1/6) ∑_{r ∈ D₄} (1 − cos(r · k))` satisfies the exact rank-4 `SO(4)` isotropic moment identity `∑_{r ∈ D₄} (r · k)⁴ = 12 |k|⁴` (proved in `Vibe.Base.D4Roots` and bridged privately in `HolographicMERAAndBetheSystolicD4.lean`). Its `O(|k|⁴)` dispersion shift `−(1/12) |k|⁴` has zero directional dependence, pushing the leading anisotropy to `O(|k|⁶)` and reducing directional phase-velocity error `Δc / c` to `O(|k|⁴ a⁴)`. On `ℤ⁴`, `∑_{i=0}^7 (e_i · k)⁴ = 2 ∑_μ k_μ⁴` breaks `SO(4)` symmetry at quartic order (`32` on axial `(2,0,0,0)` versus `8` on equal-norm diagonal `(1,1,1,1)`), leaving `O(|k|² a²)` directional phase error.

| Wavevector Magnitude `|k|` | `D₄` Phase Spread `Δc / c` | `ℤ⁴` Phase Spread `Δc / c` | Improvement `ℤ⁴ / D₄` (coord) |
| --- | --- | --- | --- |
| `0.05` | `4.340 × 10⁻⁹` | `7.812 × 10⁻⁵` | `18,000.1×` |
| `0.10` | `6.943 × 10⁻⁸` | `3.125 × 10⁻⁴` | `4,500.2×` |
| `0.20` | `1.110 × 10⁻⁶` | `1.249 × 10⁻³` | `1,125.2×` |
| `0.40` | `1.772 × 10⁻⁵` | `4.988 × 10⁻³` | `281.5×` |

Measured log-log error slopes between `|k| = 0.05` and `|k| = 0.20` are `3.999` on `D₄` versus `2.000` on `ℤ⁴`. At `|k| = 0.20`, `D₄` reduces directional phase error by `1,125.2×` in coordinate spacing `a_coord`, `562.8×` in equal-4-volume spacing `a_vol1`, and `281.5×` in equal nearest-neighbor spacing `a_NN`.

Two live leapfrog FDTD propagation checks distinguish exact `W(F₄)` orbit symmetry from generic off-orbit dispersion:

1. **Same `W(F₄)` Hadamard orbit (`8⁴ = 4,096`-site torus, `|k| = π / 2`).** Comparing `k_ax = (π/2, 0, 0, 0)` and `k_body = (π/4, π/4, π/4, π/4)` gives `|c_ax − c_body| = 0.00` on `D₄` (exact because the `D₄` Hadamard reflection maps `(2, 0, 0, 0)` to `(1, 1, 1, 1)`) versus `0.07423` on `ℤ⁴`.
2. **Off-orbit equal-norm wavevectors (`12⁴ = 20,736`-site torus, `|k| = π / 2`).** Comparing `k_1 = (3, 0, 0, 0) · π/6` against `k_2 = (2, 2, 1, 0) · π/6` (which share `|k| = π / 2` since `3² = 2² + 2² + 1² = 9` and are NOT in the same `W(F₄)` orbit) measures the genuine `O(a⁴)` anisotropy directly: `|c_1 − c_2| = 0.00269` on `D₄` versus `0.05845` on `ℤ⁴`, a `21.7×` reduction in live dispersion anisotropy at `|k| = π / 2`.

### Tropical Dynamic Programming and Diagonal vs Axial Wavefronts

Over the extended tropical semiring `(ℤ ∪ {+∞}, ⊕ = min, ⊗ = +)`, addition is commutative, associative, and idempotent, multiplication distributes exactly over addition (`a ⊗ (b ⊕ c) = (a ⊗ b) ⊕ (a ⊗ c)`), and each systolic Bellman-Ford relaxation beat `d' = min(d, cand)` is monotone non-increasing.

Because every `ℤ⁴` step changes the `L₁` norm by at most `1` while every `D₄` root `(±1, ±1, 0, 0)` has `L₁ = 2`, reaching any `D₄` root requires `1` systolic hop on `D₄` versus at least `2` hops on `ℤ⁴`. Across the entire `[-3, 3]⁴` box (`1,201` even-parity `D₄` sites), synchronous systolic Bellman-Ford matches the exact closed-form `D₄` word metric `d_{D₄}(x) = max(‖x‖_∞, ‖x‖₁ / 2)` with zero error, reaching `(n, n, 0, 0)` in `n` hops (versus `2 n` on `ℤ⁴`) and `(n, n, n, n)` in `2 n` hops (versus `4 n` on `ℤ⁴`). That corresponds to a `2.00×` hop reduction in coordinate units and a `√2 ≈ 1.4142×` hop reduction per unit physical nearest-neighbor edge length `a_NN = √2 a_coord` along all 24 diagonal directions.

Conversely, along axial displacements `(2 n, 0, 0, 0)` of length `2 n a_coord`, BOTH `D₄` and `ℤ⁴` take `2 n` hops in coordinate units, so when normalized to equal physical nearest-neighbor link length `a_NN`, `ℤ⁴` is `√2 ≈ 1.4142×` shorter along the 8 coordinate axes. On a weighted 4D Viterbi trellis (`5⁴ = 625` sites), synchronous `D₄` systolic relaxation matches Dijkstra ground truth to `0.00` error across all reachable sites.

### Tensor Contraction Operand Reuse and Hardware Cost

In a systolic gather-broadcast contraction `Y[x] = ∑_{r ∈ R} W_r · X[x + r]`, each processing element loads its local site activation vector `X[x]` once per systolic beat and streams it to all `|R|` nearest neighbors. Benchmarking a `4⁴ = 256`-site, `4`-channel 4D tensor contraction confirms `24` neighbor contractions per activation load on `D₄`, `8` on `ℤ⁴`, and `4` on `ℤ²` (numerical agreement `4.44 × 10⁻¹⁶` against output-stationary reference contraction). This `3.000×` higher activation reuse on `D₄` relative to `ℤ⁴` is not free: a general direction-dependent kernel requires `3.000×` more weight parameters (`384` vs `128` weights for `4 × 4` channel matrices) and `3.000×` more physical neighbor links per processing element (`24` vs `8`).

## Proved Results and Open Boundaries

| Component | Formal / Verified Status | Exact Quantitative Result or Boundary |
| --- | --- | --- |
| MERA isometry and `{3,4,3,4}` depth | Abstract real isometry + growth in Lean (`thm_hmbs_mera_*`), `[[24,1,8]]₃` `GF(3)` and `[[3,1,2]]₃` complex in TS (`HMBS-1`) | `216/216` cliques exact, `53,130/53,130` `C(25,5)` 5-uniformity certified, `[[3,1,2]]₃` `‖V_L† V_L − I₃‖_F ≤ 2.31 × 10⁻¹⁵`, `|∂B_{r+1}| ≥ 24 · 18^r` |
| Erasure threshold and causal cones | Classical Hamming erasure + peeling bound in Lean (`thm_hmbs_erasure_*`), live `GF(3)` decoder in TS (`HMBS-2`) | Single cell `|E| ≤ 7` `100%` vs `|E| = 8` sharp drop, live `GF(3)` structured `B₂` `481/481` (`16.63%`) vs uniform random `16.6%` fail `0.62%` (`10.2%` at `30%`) |
| Bethe BP girth exactness and triality frames | Proved in Lean (`thm_hmbs_bethe_*`) and verified on 50/50 signs in TS (`HMBS-3`) | Zero self-feedback for girth `> 2 R`, `B₁(W(F₀))` (`N=9, deg=8`) exact to `1.8 × 10⁻¹⁶`, matched `(N=16, deg=3)` MK16 beats 8-Prism `2.98×` and `1.44×`, matched `(d−1)tanh(J)` MAE comparable (`4.22 × 10⁻³` vs `3.94 × 10⁻³`), deg-8 `PG(2,7)` `122` vs `155` sweeps at `J = 0.35` and `8,100×` lower residual at `J = 0.40` |
| `D₄` PDE isotropy | Bridged privately to `D4Roots` in Lean, off-orbit FDTD verified in TS (`HMBS-4`) | `O(a⁴)` slope `3.999` vs `ℤ⁴` `2.000`, `1,125.2×` (`a_coord`), `562.8×` (`a_vol1`), `281.5×` (`a_NN`) at `|k| = 0.2`, live `12⁴` off-orbit FDTD `0.00269` vs `0.05845` (`21.7×` lower) |
| Tropical DP and `3×` tensor reuse | Proved in Lean (`thm_hmbs_tropical_*`, `thm_hmbs_d4_vs_z4_*`) and verified in TS (`HMBS-5`) | Exact `(min, +)` distributivity, `D₄` `√2×` NN shorter on diagonals, `ℤ⁴` `√2×` NN shorter on axes, `3.000×` activation reuse at `3×` weight-memory and link cost |
| Finite-size frustrated spin-glass phase | Open boundary | Above the degree-dependent spin-glass threshold (`J_SG(8) ≈ 0.398`, `J_SG(4) ≈ 0.658`), finite girth-6 graphs also lose BP convergence while infinite trees remain exact for all `J` |
| Physical silicon interconnect routing | Open boundary | Wire length, router area, and clock-period overhead of implementing 24-neighbor `D₄` links on planar 2D or stacked 3D silicon packages are outside this algebraic benchmark |
