# Hyperbolic Interaction Combinators and Reversible Pebbling

Massively parallel graph reduction and reversible computation both run into the same geometric wall in flat Euclidean space. A flat grid of dimension `d` holds only `O(R^d)` vertices inside a ball of radius `R` and exposes only `O(R^{d-1})` boundary ports around that ball. Exponentially branching computation trees run out of nearby sites and force wire lengths to stretch exponentially, while irreversible erasure or reversible garbage disposal must push `O(R^d)` volume heat through a vanishing boundary fraction `O(1/R)`.

On the `{3,4,3,4}` hyperbolic honeycomb, the exact Coxeter geometry reverses both bottlenecks for tree-structured computations. Each horospherical cusp shell grows as `N_D ≥ 18^D` (`1, 18, 330, 6034, 110298, ...`, asymptotic growth rate `λ_{3434} ≈ 18.278745`), and six of the 18 downward cusp facets form an independent set `S₆` in the 24-cell commutation graph `Γ₂₄`. Those six facets generate an isometric 6-regular tree `⟨S₆⟩` inside the downward cusp. Static balanced binary trees and `ERA` tree exports embed into `⟨S₆⟩` with constant wire dilation `1` hop, every erasure bit transfers one hop outward into a dedicated unoccupied cusp channel with exact Stinespring von Neumann entropy conservation, and every interior cell sits at `O(1)` Cheeger distance from a boundary whose outer shell always exceeds `17/18` of total cumulative volume.

Five unconditional algebraic and geometric headline theorems (plus a private closed-form Bennett step-ratio helper) are formalized in `code/proof/Vibe/HyperbolicInteractionNetsAndPebbling.lean` (bridged directly to `Vibe.CuspGrowth`) and cross-checked deterministically by `test/verify/hyperbolic-interaction-nets-and-pebbling.ts` across seven fail-closed gates and seven genuine perturbed-computation mutants. This module does not resolve open problems `B-19`, `B-22`, or `B-38`.

## Lafont Interaction Combinators and Strong Confluence

Lafont's Interaction Combinators provide a universal, lock-free graph-rewriting model with three cell types. A constructor `CON` and a duplicator `DUP` each carry one principal port and two auxiliary ports. An eraser `ERA` carries one principal port and zero auxiliary ports. An active pair (redex) forms whenever two cells meet principal port to principal port.

| Active Pair | Rule Class | New Cells | Net Cell Delta | Boundary Ports | Internal Wires | Cusp Erasure Bits |
| --- | --- | --- | --- | --- | --- | --- |
| `CON` with `CON` | Annihilation | `0` | `−2` | `4` | `2` | `0` |
| `DUP` with `DUP` | Annihilation | `0` | `−2` | `4` | `2` | `0` |
| `CON` with `DUP` | Commutation | `4` | `+2` | `4` | `4` | `0` |
| `ERA` with `CON` | Erasure split | `2` | `0` | `2` | `0` | `1` |
| `ERA` with `DUP` | Erasure split | `2` | `0` | `2` | `0` | `1` |
| `ERA` with `ERA` | Vacuum pair | `0` | `−2` | `0` | `0` | `1` |

Every rule is strictly symmetric in its two cells, preserves total boundary auxiliary ports (`arity(a) + arity(b)`), and exports one erasure bit into the cusp sink if and only if at least one partner is `ERA`. Only `CON` meeting `DUP` increases total cell count, replacing two cells with four in a `2 × 2` cross-wired grid that duplicates any `CON` tree fed into a `DUP` cascade.

Strong confluence follows directly from principal-port uniqueness. Because each cell has exactly one principal port, the active-pair relation is a symmetric, irreflexive partial matching. Any two distinct active pairs `{u₁, v₁}` and `{u₂, v₂}` have disjoint vertex supports. Since each local rewrite reads and modifies only its own active pair, any two distinct redexes commute in a single step (`step₁(step₂(s)) = step₂(step₁(s))`). Exhaustive verification in `HINP-1` confirms that all `4! = 24` reduction orderings of a four-redex net (`CON-DUP`, `CON-CON`, `ERA-CON`, and `DUP-DUP`) produce byte-identical canonical normal forms, all six pairwise one-step diamonds commute, two directly connected multi-redex nets whose active pairs share direct auxiliary-port wires (`CON-DUP` wired to `CON-CON` across two shared auxiliary ports, and `CON-DUP` wired to `ERA-CON`) exhibit exact one-step half-edge commutation in both firing orders, a depth-5 `DUP-CON` cascade fires exactly `2⁵ − 1 = 31` commutations identically across leftmost, rightmost, and midpoint schedules, and an `ERA`-capped depth-6 binary tree reduces cleanly to the empty vacuum after `63` split erasures and `64` vacuum annihilations (`127` total erasure bits).

## Static Binary Tree Embedding on `{3,4,3,4}` vs Flat Grids

When a balanced binary tree has depth `t`, it contains `2^t` leaves and `2^{t+1} − 1` total nodes. Any injective embedding `φ` of that tree into a graph with maximum wire dilation `Δ` (meaning every tree edge spans at most `Δ` graph hops) must pack all `2^{t+1} − 1` nodes inside the ball of radius `R = Δ t` around `φ(root)`.

In flat Euclidean grids, L1 ball volumes grow only polynomially:

```text
|B_R(ℤ²)| = 2 R² + 2 R + 1
|B_R(ℤ³)| = (4 R³ + 6 R² + 8 R + 3) / 3
```

Because `2^t` outgrows `(2 Δ t + 1)³` for every fixed `Δ ≥ 1` once `t ≥ 8 (Δ + 1)³ + 17`, no constant-dilation embedding of arbitrary balanced binary trees exists in `ℤ²` or `ℤ³`. The minimum Euclidean packing radius grows exponentially as `R_min(t) = Ω(2^{t/d})`, forcing minimum worst-case wire dilation `Δ_min(t) ≥ ⌈R_min(t) / t⌉ = Ω(2^{t/d} / t)` to diverge with tree depth.

On `{3,4,3,4}`, the situation flips for tree topologies. In the exact Lorentzian model `O⁺(4,1; ℤ)` with base 24-cell center `c₀ = (0, 0, 0, 0, 1)`, ideal cusp vertex `v = (1, 0, 0, 0, 1)`, bilinear pairing `2 B(x, y) = 2 (x₀ y₀ + x₁ y₁ + x₂ y₂ + x₃ y₃ − x₄ y₄)`, and facet normals `n_a = (r_a, 1)` for `r_a ∈ D₄`, two facets commute iff `r_a · r_b = 1` (`2 B(n_a, n_b) = 0`). The eight roots `{(±1, ±1, 0, 0), (0, 0, ±1, ±1)}` have pairwise dot products in `{0, −2}`, so no two commute (`2 B(n_a, n_b) ≤ −2`). Six of those eight facets (`r_{a,0} ≤ 0`) also belong to the 18 downward cusp facets that move strictly deeper into the cusp (`2 B(n_a, v) < 0`). Because `S₆` is an independent set in the right-angled Coxeter graph `Γ₂₄`, the subgroup `⟨S₆⟩` is the exact free product of six copies of `ℤ₂`, forming an isometric 6-regular tree inside the `{3,4,3,4}` downward cusp.

At every node of a static balanced binary tree, one generator of `S₆` leads back to the parent, leaving five non-backtracking downward generators at exact 1-hop distance (`2 B(c_child, c_parent) = −6`). Two generators host the left and right compute children, while three remain free at every single node for dedicated `ERA` tree export. This dilation-1 result applies specifically to static balanced binary trees and `ERA` tree export: dynamic `CON-DUP` commutations generate `K_{2,2}` 4-cycles, which cannot embed at dilation `1` inside any tree subgroup `⟨S₆⟩` (girth `∞`) and instead require `> 1`-hop routing in `⟨S₆⟩` or commuting-facet 4-cycle squares `(F_a, F_b)` (`r_a · r_b = 1`) in full `{3,4,3,4}`.

| Embedding Metric | `{3,4,3,4}` (`⟨S₆⟩` Static Tree) | Flat `ℤ²` Grid | Flat `ℤ³` Grid |
| --- | --- | --- | --- |
| Tree nodes at `t = 10` (`2¹¹ − 1`) | `2,047` distinct `ℍ⁴` cells | `2,047` nodes | `2,047` nodes |
| Minimum packing radius `R_min(t = 10)` | `10` hops (tree depth) | `32` hops | `11` hops |
| Worst-case wire dilation at `t = 10` | `1` hop (static tree) | `≥ 4` hops | `≥ 2` hops |
| Minimum packing radius `R_min(t = 20)` | `20` hops (tree depth) | `1,024` hops | `116` hops |
| Worst-case wire dilation at `t = 20` | `1` hop (static tree) | `≥ 52` hops | `≥ 6` hops |
| Asymptotic dilation `Δ(t)` | `O(1)` (static trees) | `Ω(2^{t/2} / t)` | `Ω(2^{t/3} / t)` |

Direct `BigInt` execution in `HINP-2` constructs all `2,047` exact `ℍ⁴` cell centers through depth `t = 10`, certifying zero collisions, exact hyperboloid norm `2 B(c, c) = −2`, exact 1-hop facet adjacency `2 B(c_child, c_parent) = −6` on every tree edge, and exact 4-cycle closure of a commuting-facet `K_{2,2}` square outside `⟨S₆⟩`.

## Erasure Streaming to the Cusp and Stinespring von Neumann Entropy

Every `ERA` reduction removes information from the active computation graph. On `{3,4,3,4}`, the unconditional cusp-shell lower bound `N_t ≥ 18^t = 2^t × 9^t` provides `2^t (9^t − 1)` spare cusp cells at shell `t` after reserving `2^t` cells for the active computation leaves.

In the coupled `(Net, CuspSink)` simulation of `HINP-3`, each `ERA` event at tree node `u` transfers one erased bit one hop outward along the third free downward generator of `S₆` at `u` via the exact `4 × 4` unitary Stinespring SWAP channel `U_swap (ρ_sys ⊗ |0⟩⟨0|_env) U_swap†`. Rather than multiplying by `ln 2` tautologically, `HINP-3` computes the reduced `2 × 2` density matrices `ρ_sys' = Tr_env(ρ_joint')` and `ρ_env' = Tr_sys(ρ_joint')`, extracts their explicit eigenvalues, and evaluates the von Neumann entropy `S(ρ) = −Tr(ρ ln ρ)` directly (including full `2^{N_erased}` product-state spectra at `t = 1` with `8` states and `t = 2` with `128` states, plus a biased-bit check at `p₀ = 0.25` yielding `S(ρ_env') = h₂(1/4) = 0.5623 < ln 2`).

```text
S(ρ_env') = −Tr(ρ_env' ln ρ_env') = S(ρ_sys,in) = N_erased ln 2,    S(ρ_sys') = 0
```

At `t = 10`, all `2,047` exported bits land in distinct `ℍ⁴` cells disjoint from both the `2,047` compute cells and one another at exact 1-hop distance `2 B(c_sink, c_node) = −6`, yielding `S(ρ_env') = 1418.872` nats while shell occupancy is `2¹⁰ / N₁₀ = 2.489 × 10⁻¹⁰` (`≤ 9⁻¹⁰`). Reversing the coupled `(Net, CuspSink)` evolution restores the exact initial `2,047`-node tree with zero information loss in the closed joint system.

## Classic Bennett Pebbling vs Open-Sink Streaming and `⟨S₆⟩` Depth

To compute a deterministic chain of `T = 2^k` steps reversibly inside a closed box without discarding intermediate states, binary recursive Bennett pebbling (`B(k)`, Bennett 1973) runs the first half, runs the second half, and uncomputes the first half, with space `S_B(k) = k + 1` and time `T_B(k) = 3^k = T^{log₂ 3} ≈ T^{1.58496}` (more general `k`-ary recursive Bennett 1989 pebbling achieves `T^{1 + ε}` time in `O(ε⁻¹ T^ε)` space).

In `HINP-4`, the verifier executes every reversible pebble move (`PLACE` and `REMOVE`, enforcing the predecessor rule at every tick) for `k = 2` through `k = 10`. At `k = 10` (`T = 1,024`), binary Bennett pebbling executes all `59,049` legal reversible moves at peak space `11`, halts cleanly with `{1024}`, and reverses back to the empty board in `59,049` moves.

| Depth `k` | Linear Steps `T = 2^k` | Binary Bennett Space `k + 1` | Binary Bennett Steps `3^k` | Open-Sink Steps `2^k` | Exported States `2^k − 1` | Single-Cell `⟨S₆⟩` Shell Depth |
| --- | --- | --- | --- | --- | --- | --- |
| `2` | `4` | `3` | `9` | `4` | `3` | `1` hop |
| `4` | `16` | `5` | `81` | `16` | `15` | `2` hops |
| `6` | `64` | `7` | `729` | `64` | `63` | `3` hops |
| `8` | `256` | `9` | `6,561` | `256` | `255` | `4` hops |
| `10` | `1,024` | `11` | `59,049` | `1,024` | `1,023` | `5` hops |

An important baseline qualification applies here. A standard 1D Euclidean history tape also executes a sequential `2^k`-step chain in `2^k` steps using `2^k − 1` garbage cells. Moreover, exporting `2^k − 1` sequential states from a single compute site into `⟨S₆⟩` cannot place all `2^k − 1` states at distance `1`: packing `2^k − 1` distinct cells around one vertex in the 6-regular tree `⟨S₆⟩` requires `Ω(k)` radial transport depth (`5` hops at `k = 10` for `1,023` states, verified explicitly by BFS allocation in `HINP-4`). Closing the boundary (`sinkCapacity = 0`) causes streaming discard to fail on step `2`, leaving Bennett's closed-box trade-off intact. The genuine `{3,4,3,4}` geometric advantage is therefore not sequential single-cell history storage, but the `O(1)` Cheeger boundary-to-volume cooling flux available to exponentially wide parallel `2^t` computation trees.

## Hyperbolic Cheeger Boundary Floor vs Euclidean Cooling Collapse

The physical reason open-sink streaming remains congestion-free at arbitrary scale on `{3,4,3,4}` is its non-amenable Cheeger boundary-to-volume floor. For the geometric lower bound `18^R`, summing shells `0` through `R − 1` satisfies the exact identity `17 ∑_{j < R} 18^j + 1 = 18^R`, giving

```text
18^R > 17 ∑_{j < R} 18^j,    18^R / ∑_{j ≤ R} 18^j > 17 / 18 ≈ 0.944444
```

The same strict inequality holds unconditionally for the exact Cartier-Foata `{3,4,3,4}` cusp shell `N_R` from `Vibe.CuspGrowth`: `17 ∑_{j < R} N_j < N_R` and `N_R / ∑_{j ≤ R} N_j > 17/18` at every depth `R ≥ 0`. At `R = 12`, the outer shell carries `94.5292%` of total cumulative cusp volume (`V_cusp(12) / N_12 = 1.0579 < 18/17`), keeping boundary heat-flux density bounded by a constant near `1` regardless of scale.

Flat grids suffer the opposite scaling. In `ℤ²`, `|∂B_R| / |B_R| = 4 R / (2 R² + 2 R + 1) < 2 / R`. In `ℤ³`, `|∂B_R| / |B_R| = (4 R² + 2) / ((4 R³ + 6 R² + 8 R + 3) / 3) < 3 / R`. At `R = 1,000`, the boundary fraction drops to `0.001998` in `ℤ²` and `0.002996` in `ℤ³`, forcing boundary heat-flux density `|B_R| / |∂B_R|` to climb linearly to `500.5` (`ℤ²`) and `333.8` (`ℤ³`).

## Formal Theorems and Scope Boundaries

The Lean `4.35.0` module `code/proof/Vibe/HyperbolicInteractionNetsAndPebbling.lean` proves five unconditional public headline theorems (plus a private closed-form Bennett `3^k` vs `2^k` step-ratio helper) with zero `sorry`, zero `axiom`, zero `native_decide`, and zero classical-logic escapes:

1. `thm_hinp_lafont_combinator_table_and_symmetry` proves exact symmetry, boundary-port conservation, net cell balance, `ERA` sink-bit characterization, and `CON-DUP` cell-growth characterization across all nine ordered combinator pairs.
2. `thm_hinp_strong_confluence_diamond` proves principal-port matching vertex disjointness and exact one-step Church-Rosser commutation `step₁(step₂(s)) = step₂(step₁(s))` for any two local rewrites supported on distinct active pairs.
3. `thm_hinp_cusp_exponential_headroom_and_era_sink` bridges to `Vibe.CuspGrowth.thm_unconditional_cusp_shell_exp` to prove `2^t × 9^t ≤ cuspShell t`, spare `ERA` channel capacity `≥ 2^t (9^t − 1) ≥ 2^t` for all `t ≥ 1`, and cumulative static binary tree packing `2^{t+1} − 1 ≤ sumNat (t + 1) cuspShell`.
4. `thm_hinp_euclidean_dilation_lower_bound` proves the exact `ℤ²` and `ℤ³` L1 ball formulas, the unconditional no-constant-dilation theorem (`∀ Δ, ∃ t ≥ 1, gridBall2D (Δ t) < 2^t ∧ gridBall3D (Δ t) < 2^t`), and the exact `t = 10` (`2,047`-node) packing thresholds `R_min = 32` (`ℤ²`) and `R_min = 11` (`ℤ³`).
5. `thm_hinp_cheeger_boundary_floor` proves `17 ∑_{j < R} 18^j + 1 = 18^R`, the unconditional `{3,4,3,4}` cusp Cheeger floor `17 ∑_{j < R} cuspShell j < cuspShell R`, and the flat `ℤ²` (`< 2/R`) and `ℤ³` (`< 3/R`) surface-to-volume collapse below `1/M` for every `M ≥ 1`.

These results establish exact combinatorial, geometric, and information-theoretic separations between `{3,4,3,4}` and flat Euclidean grids for static binary trees and parallel tree cooling. They do not claim dilation-1 embedding of dynamic `CON-DUP` `K_{2,2}` 4-cycles inside `<S₆>`, `O(1)`-hop single-cell history storage, physical chip cooling engineering, full dynamical compilation of arbitrary untyped lambda-calculus terms into the microscopic bare-beat rule `U`, violation of Bennett's closed-box reversible pebbling bound when boundary export is forbidden, thermodynamic work below Landauer's `ln 2` per exported bit, or resolution of open problems `B-19`, `B-22`, or `B-38`.
