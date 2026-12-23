# Hyperbolic Data Structures and Model Ranking on $`\{3,4,3,4\}`$

Standard software runs on trees, heaps, maps, sorted arrays, and shortest-path queues, yet flat Euclidean hardware forces every growing tree to stretch its edges as leaf volume outpaces planar area. On the right-angled $`\{3,4,3,4\}`$ hyperbolic honeycomb and its local 4D $`D_4`$ lattice, boundary volume grows at least as $`18^D`$ with depth $`D`$. Selecting a non-commuting subset of downward cusp reflections lets complete binary and ternary trees embed with exact graph stretch 1.000 and zero routing tables, while pairing that tree fabric with Potter corner-turned bit-slice associative arrays ($`O(b)`$ search independent of table size $`N`$) and $`D_4`$ systolic lanes ($`3\times`$ neighbor operand reuse) yields a practical general-purpose execution model (`CF-SIMD`).

This guide ranks ten distinct models of computation hosted on $`\{3,4,3,4\}`$ and $`D_4`$ from most practical for everyday software to purely theoretical, documents an honest workload-by-workload winner table showing where specialized models beat `#1`, and presents runnable implementations of all six foundational data structures plus a programmable `VibeMachine` runner in `code/compute/hyperbolic-runtime.ts`. Every numerical claim, parity check, and negative-control mutation gate is verified deterministically by `test/verify/hyperbolic-data-structures-and-model-ranking.ts` (8/8 gates, 7/7 perturbed-computation mutants killed, zero random number generators), backed by four constructive Lean `4.35.0` headline theorems in `code/proof/Vibe/HyperbolicDataStructuresAndModelRanking.lean`.

## Why Computation Models Separate on $`\{3,4,3,4\}`$

Three distinct geometric mechanisms separate practical computation models from theoretical universality witnesses on $`\{3,4,3,4\}`$.

First, volume growth determines wire stretch. A complete binary tree of depth $`D`$ holds $`2^{(D + 1)} - 1`$ nodes, whereas a flat $`\mathbb{Z}^2`$ ball of Manhattan radius $`R`$ holds only $`2 R^2 + 2 R + 1`$ lattice sites and a flat $`\mathbb{Z}^3`$ ball holds $`O(R^3)`$ sites. Packing $`2^D`$ leaves into a polynomial Euclidean ball forces average parent-child edge length to diverge with $`D`$. Inside the $`\{3,4,3,4\}`$ parabolic cusp complex $`W_L \ W(\Gamma_{24})`$, cumulative shell capacity satisfies $`C_D \ge 18^D`$ for every depth $`D`$ (`1, 19, 349, 6383, ...`), exceeding $`(2 D + 1)^d`$ for all $`D \ge 1`$ in 2D, $`D \ge 2`$ in 3D, and $`D \ge 3`$ in 4D.

Second, number representation separates logarithmic machines from unary machines. Representing a $`k`$-bit integer in binary takes $`k`$ bits and supports $`O(k)`$ bit-slice lookup or $`O(\log N)`$ pointer traversal. Encoding the same integer as ray length in a 3-counter Minsky machine consumes $`2^k`$ cells and $`\Omega(2^k)`$ beats per arithmetic step. At $`k = 16`$, a single counter value already spans 65,536 steps, turning a formal universality witness into an unusable software substrate.

Third, data-access geometry separates random-access engines from stencil engines. Local 24-port cellular automata (`Sym5`) evolve nearest-neighbor physics with $`1.0\times`$ native reversibility and $`O(a^4)`$ $`D_4`$ isotropy, yet they provide no native pointer addressing. Conversely, Cartier-Foata prefix addresses give $`O(\log N)`$ worst-case random access and exact lowest common ancestor (`LCA`) routing without storing routing tables.

## Quantitative Ranking of Ten Computation Models

To compare ten models of computation on equal footing, `rankTenComputationModels(1024, 16)` in `code/compute/hyperbolic-runtime.ts` evaluates every model at matched scale $`N = 1{,}024`$ records ($`log_2 N = 10`$, $`\lceil log_{18} N\rceil = 3`$, bitonic depth 55) with $`b = 16`$-bit keys ($`2^b = 65{,}536`$). Each model receives six explicit metrics: random-access latency in steps (`L_ram`), parallel sorting depth (`D_sort`), parent-child tree edge dilation ($`\delta_{\mathrm{tree}}`$), content-addressed search steps (`S_assoc`), reversibility overhead factor (`R_rev`), and general-purpose data-structure coverage ($`g \in [0, 1]`$). The transparent composite engineering score combines these six terms on a 0 to 100 scale:

```text
Score = 22 / (1 + log₂(L_ram) / 4)
      + 20 / (1 + log₂(D_sort) / 5)
      + 18 / δ_tree
      + 18 / (1 + log₂(S_assoc) / 4)
      + 10 / (1 + log₂(R_rev) / 3)
      + 12 · g
```

Lower latency, lower parallel sort depth, unit tree dilation, lower associative search steps, and lower reversibility overhead produce a higher engineering score.

| Rank | Model | RAM Latency | Sort Depth | Tree Dilation | Assoc Search | Rev Overhead | Score |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `#1` | Cartier-Foata Tree + Associative SIMD / $`D_4`$ Systolic (`CF-SIMD`) | 10 | 16 | 1.00 | 16 | $`1.2\times`$ | 71.32 |
| `#2` | Fault-Tolerant Ternary $`\mathbb{Z}[\zeta_9]`$ Quantum / QSVT + $`\{3,4,3,4\}`$ qRAM | 10 | 55 | 1.00 | 32 | $`1.8\times`$ (cycle) | 63.73 |
| `#3` | Hyperbolic Interaction Combinators (`CON`/`DUP`/`ERA` on $`\langle S_6\rangle`$) | 14 | 110 | 1.25 | 128 | $`1.5\times`$ | 58.43 |
| `#4` | High-Girth Bethe / Message-Passing Factor Graphs (`PG(2,7)` / $`\{3,4,3,4\}`$) | 12 | 165 | 1.50 | 96 | $`2.0\times`$ | 51.39 |
| `#5` | Isometric Holographic MERA / Tree Tensor Networks ($`[[24,1,8]]_3`$) | 20 | 220 | 1.30 | 160 | $`2.4\times`$ | 49.84 |
| `#6` | Partitioned Cellular Automaton (`Sym5` / 24-Port Local QCA) | 35 | 512 | 2.20 | 512 | $`1.0\times`$ | 44.10 |
| `#7` | Reversible Billiard-Ball / Fredkin-Toffoli Conservative Logic | 64 | 1,024 | 3.50 | 1,024 | $`4.0\times`$ | 34.75 |
| `#8` | 1D Tape Reversible Turing Machine (Bennett Pebbling) | 1,024 | 10,240 | 102.00 | 16,384 | $`58.0\times`$ | 21.11 |
| `#9` | Tag Systems / Post Canonical String Rewriting | 4,096 | 1,048,576 | 1,024.00 | 1,048,576 | $`16.0\times`$ | 17.76 |
| `#10` | 3-Counter Minsky Machine (`CounterUniversality3434`) | 65,536 | 1,048,576 | 65,536.00 | 65,536 | $`65{,}536.0\times`$ | 13.82 |

`CF-SIMD` ranks `#1` for general-purpose software because it combines $`O(\log N)`$ stretch-1.000 pointer structures with $`O(b)`$ content-addressed search and $`3\times`$ $`D_4`$ systolic neighbor reuse. For model `#2`, the $`1.8\times`$ reversibility column measures single-shot logical cycle overhead, distinct from the spatial $`2 d^2`$ physical-qubit footprint required by surface or hyperbolic quantum error correction. By contrast, `#10` (3-counter Minsky machine) is strictly a formal universality witness whose unary encoding incurs a $`6{,}553\times`$ random-access slowdown at $`k = 16`$ bits.

## Workload-by-Workload Winner Table

No single model wins every specialized task. The table below states directly where models `#2`, `#3`, `#4`, `#5`, and `#6` outperform `#1` on their target workloads.

| Workload | Winner | Complexity or Property | Why It Beats Other Models |
| --- | --- | --- | --- |
| Trees, heaps, tries, maps, and deques | `#1` `CF-SIMD` | $`O(\log N)`$ depth, stretch 1.000, 0 collisions | Isometric Cartier-Foata addressing removes wire stretch with zero routing tables |
| Relational equi-join, exact CAM lookup, parallel radix sort | `#1` `CF-SIMD` | $`O(b)`$ bit-slice passes independent of $`N`$ | Corner-turned bit-slice planes filter all $`N`$ rows in parallel per key bit |
| Quantum simulation, QSVT linear algebra, search, 3-coloring QAOA | `#2` Ternary $`\mathbb{Z}[\zeta_9]`$ QSVT | $`O(\sqrt{N})`$ search, `poly(log N)` sparse linear systems | Coherent qutrit interference achieves provable `BQP` speedups unavailable classically |
| Lock-free parallel functional and lambda graph reduction | `#3` Interaction Combinators | Strong confluence and $`O(1)`$ Cheeger `ERA` export | Disjoint active pairs reduce in parallel while exporting waste to the cusp boundary |
| Probabilistic inference, LDPC/qLDPC decoding, CSP | `#4` Bethe Factor Graphs | Zero self-feedback within girth $`> 2 R`$ | Local tree neighborhoods keep belief propagation exact up to half the girth |
| Multiscale hierarchical compression and erasure-resilient memory | `#5` Holographic MERA / TTN | $`O(\log N)`$ causal depth, $`[[24,1,8]]_3`$ $`d = 8`$ | Isometric bulk-to-boundary tensors recover up to 7 erasures at logarithmic depth |
| Local relativistic PDEs, wavefields, and lattice gauge evolution | `#6` Partitioned QCA (`Sym5`) | $`1.0\times`$ native reversibility, $`O(a^4)`$ $`D_4`$ isotropy | Direct 24-port cell streaming avoids all pointer overhead on local stencils |
| Minimal formal halting-reduction witness | `#10` 3-Counter Minsky | 3 counter rays, $`\Omega(2^k)`$ unary cost | Smallest instruction set for formal universality proofs despite exponential runtime |

## Isometric Cartier-Foata Tree Embedding vs Flat $`\mathbb{Z}^2`$ and $`\mathbb{Z}^3`$

In the right-angled Coxeter group $`W(\Gamma_{24})`$ generated by the 24 $`D_4`$ facets of $`\{3,4,3,4\}`$, two reflections $`s_a`$ and $`s_b`$ commute iff $`r_a \cdot r_b = 1`$ (96 commuting pairs), and every reflection is an involution ($`s_a^2 = 1`$). Removing the 6 octahedral cusp-layer facets $`L = \{0, 1, 4, 5, 8, 9\}`$ leaves 18 downward facets. Intersecting those downward facets with the first inscribed 16-cell independent set $`I_0 = \{0, 1, 2, 3, 20, 21, 22, 23\}`$ isolates 6 pairwise non-commuting downward facets:

```text
I₀ \ L = {2, 3, 20, 21, 22, 23}
Even depth d: {2, 3, 20}
Odd depth  d: {21, 22, 23}
```

Alternating even-depth generators $`\{2, 3, 20\}`$ with odd-depth generators $`\{21, 22, 23\}`$ prevents two consecutive letters from ever matching, so $`s_a^2 = 1`$ never cancels. Because no two generators in $`I_0 \ L`$ commute, $`s_a s_b = s_b s_a`$ never reorders letters, and because none lies in $`L`$, left coset reduction never strips a prefix. Every binary or ternary tree address $`u`$ maps to a reduced canonical Cartier-Foata word `w(u)` whose Coxeter distance $`\ell(w(u)^{-1} w(v))`$ equals the exact tree LCA distance $`|u| + |v| - 2 |lcp(u, v)|`$.

Gate `HDSM-1` compares this isometric $`\{3,4,3,4\}`$ embedding directly against breadth-first radial embeddings on flat $`\mathbb{Z}^2`$ and $`\mathbb{Z}^3`$ lattices across complete binary trees ($`N = 15`$ to 1,023) and ternary trees ($`N = 13`$ to 1,093).

| Arity | Depth | Nodes | $`\{3,4,3,4\}`$ Mean / Max Stretch | Flat $`\mathbb{Z}^2`$ Mean / Max Stretch | Flat $`\mathbb{Z}^3`$ Mean / Max Stretch |
| --- | --- | --- | --- | --- | --- |
| 2 | 3 | 15 | `1.000 / 1.000` | `2.14 / 4` | `2.14 / 3` |
| 2 | 5 | 63 | `1.000 / 1.000` | `4.81 / 9` | `3.74 / 6` |
| 2 | 7 | 255 | `1.000 / 1.000` | `8.48 / 19` | `4.87 / 10` |
| 2 | 9 | 1,023 | `1.000 / 1.000` | `17.86 / 38` | `9.02 / 16` |
| 3 | 4 | 121 | `1.000 / 1.000` | `6.17 / 12` | `4.11 / 7` |
| 3 | 6 | 1,093 | `1.000 / 1.000` | `18.49 / 36` | `8.81 / 15` |

At $`N = 1{,}023`$ nodes, flat $`\mathbb{Z}^2`$ incurs $`17.86\times`$ mean edge stretch ($`38\times`$ peak) and flat $`\mathbb{Z}^3`$ incurs $`9.02\times`$ mean edge stretch ($`16\times`$ peak), while $`\{3,4,3,4\}`$ stays fixed at `1.000 / 1.000`.

## Six Foundational Data Structures in `CF-SIMD`

All six standard data structures are implemented as reusable deterministic TypeScript primitives in `code/compute/hyperbolic-runtime.ts` and verified for 100% functional equivalence against native JavaScript reference structures.

1. **Lists, Stacks, and Deques (`HyperbolicSequence`):** Mapped onto a geodesic $`\{3,4,3,4\}`$ chain alternating generators 2 and 21. Supports $`O(1)`$ `pushBack`, `popBack`, `pushFront`, and `popFront` with verified 1-hop Coxeter adjacency across every consecutive pair (240 mixed operations verified against `Array`).
2. **Balanced Binary and Ternary Trees with Exact LCA (`HyperbolicBalancedTree`):** Maps sorted keys onto isometric $`I_0 \ L`$ Cartier-Foata addresses, using balanced-thirds partitioning for ternary trees. Supports $`O(\log N)`$ `find`, $`O(\log N + k)`$ `rangeQuery`, and $`O(\log N)`$ `lca` alongside a deterministic static-rebalanced reference `insert` that maintains optimal balanced addresses after each update, achieving $`stretch = 1.000`$ on every parent-child edge and 100% agreement between tree LCA distance and full $`W(\Gamma_{24})`$ Coxeter distance (124 keys, binary depth 6 and ternary depth 5, 50 binary and 50 ternary LCA pairs verified).
3. **Maps and Dictionaries (`CartierFoataTrieMap` and `PotterAssociativeCamMap`):** Provides two native dictionary engines. The Cartier-Foata prefix trie maps $`b`$-bit integer keys directly to isometric Coxeter words with worst-case $`O(b)`$ lookup, 0 hash collisions, and $`stretch = 1.000`$ (256 writes and 40 deletes verified against `Map`). The Potter bit-slice associative CAM transposes $`N`$ keys into $`b`$ bit-planes and evaluates `lookup`, `maxdex`, `mindex`, `sibdex`, and `rangeQuery` in exactly $`b`$ (16) parallel bit-slice steps independent of $`N`$ (512 records verified).
4. **Priority Queues and Heaps (`HyperbolicHeap`):** Binary ($`arity = 2`$) and ternary ($`arity = 3`$) min-heaps mapped onto isometric cusp shells. Every parent-child swap during `push`, `extractMin`, and `decreaseKey` traverses an exact 1-hop Coxeter edge ($`maxEdgeDilation = 1.000`$, $`meanEdgeDilation = 1.000`$), while `extractMin` explicitly charges the `depth(lastLeaf)` Coxeter hops for moving the last leaf to the root (200 insertions, 50 `decreaseKey` updates, and full extraction verified).
5. **Parallel Sorting (`bitonicSortHyperbolic` and `associativeRadixRankSort`):** Batcher's bitonic sorting network achieves exact parallel stage depth $`1/2 log_2 N (log_2 N + 1)`$ ($`10, 21, 36, 55`$ for $`N = 16, 64, 256, 1{,}024`$), with measured Coxeter comparator distance across binary Cartier-Foata leaves peaking at $`2 log_2 N`$ ($`8, 12, 16, 20`$) on the top butterfly stage and averaging $`2 (log_2 N + 2) / 3`$ (`4.00, 5.33, 6.67, 8.00`). Potter's LSB-to-MSB associative bit-slice radix sort completes in a constant $`b = 16`$ parallel passes across unit-stretch (1.000) tree-broadcast edges. Both algorithms pass 16/16 runs across pseudo-random, reverse-sorted, all-duplicates, and already-sorted inputs with 0 adjacent inversions (`countAdjacentInversions`, which is 0 iff globally sorted) and exact checksum conservation.
6. **Expander Wavefront BFS and Zero-Table Routing (`buildHyperbolicBallB2`, `buildG640D5Quotient`, `wavefrontBfs`):** Runs breadth-first wavefront expansion and zero-table routing on both the open $`\{3,4,3,4\}`$ ball $`B_2`$ (481 nodes, exact shells $`1, 24, 456`$, diameter 4, 120/120 stretch-1.000 greedy routes) and the closed degree-24 Cayley quotient $`G_{640},D_5`$ (640 nodes, exact shells $`1, 24, 213, 402`$, diameter 3, 300/300 exact shortest-path routes).

## Programmable `VibeMachine` Runner

To test these primitives inside realistic multi-stage workloads, `VibeMachine` in `code/compute/hyperbolic-runtime.ts` executes four composable programs while logging exact measured Coxeter hops, peak and mean wire dilation (computed directly from `coxeterDistance` with zero hardcoded values), parallel step depth, and reference parity checks.

| Program | Workload Verified | Total Hops | Max / Mean Wire Dilation | Parallel Depth | Result |
| --- | --- | --- | --- | --- | --- |
| `associativeJoin` | $`48 \times 160`$ relational equi-join (45 matched rows) via 12-bit CAM (159 broadcast tree edges) | 91,584 | `1.000 / 1.000` (per-hop broadcast) | 12 | Exact match vs nested loop |
| `parallelSort` | $`N = 256`$ keys via Bitonic (36 stages) and SIMD Radix (16 passes) | 30,720 | `16.000 / 6.667` (Bitonic) vs 1.000 (Radix broadcast) | 16 | Exact match, 0 adjacent inversions |
| `priorityQueueDijkstra` | 64-vertex weighted graph (87 relaxations) on ternary `HyperbolicHeap` | 399 | `1.000 / 1.000` (swaps, hops incl. leaf-to-root) | 256 | Exact match vs Bellman-Ford |
| `balancedTreeRangeQuery` | 126-key balanced tree (41 range hits, 16 LCA queries) | 797 | `1.000 / 1.000` (edges and LCA) | 6 | Exact match, $`stretch = 1.000`$ |

## Formal Lean `4.35.0` Theorems and Negative-Control Mutants

Four constructive public headline theorems are proved in `code/proof/Vibe/HyperbolicDataStructuresAndModelRanking.lean` with 0 `sorry`, 0 custom axioms, 0 `native_decide`, and 0 `Classical` imports:

1. `thm_hdsm_cartier_foata_tree_stretch_and_lca` proves prefix-length bounds, metric symmetry, identity of indiscernibles, stretch-1 parent-child distance $`treeDist u (u ++ [a]) = 1`$, exact LCA decomposition $`treeDist u v = (|u| - |lcp|) + (|v| - |lcp|)`$, triangle inequality via the prefix-length ultrametric, and diameter bound $`\le 2 D`$ for any decidable alphabet.
2. `thm_hdsm_heap_min_invariant_and_merge` proves constructively over any `LinearOrder` that the root of a valid `HeapTree` is $`\le`$ every member, and that `heapMerge`, `heapInsert`, and `heapExtractMin` preserve `IsMinHeap`, exact `heapSize`, and exact multiset counts `heapCount`.
3. `thm_hdsm_bitonic_comparator_and_half_cleaner` proves comparator monotonicity and sum conservation ($`\min a b \le \max a b`$, $`\min a b + \max a b = a + b`$) together with Batcher's 0-1 bitonic half-cleaner theorem for every length $`2 m`$: at least one output half is constant, every element in the lower half is $`\le`$ every element in the upper half, both halves remain bitonic, and every comparator pair conserves exact 1-bit count.
4. `thm_hdsm_asymptotic_model_hierarchy_separation` bridges directly to `Vibe.CuspGrowth.thm_unconditional_cusp_shell_exp` to prove $`(2 D + 1)^d < 18^D \le hdsmCuspCum D`$ for $`d \in \{2, 3, 4\}`$, $`k < 2^k`$ for all $`k`$, $`k^2 < 2^k`$ for all $`k \ge 5`$, and $`L (L + 1) / 2 < 2^L`$ for all $`L \ge 5`$.

Gate `HDSM-8` executes 7 live perturbed-computation negative-control mutants (7/7 killed, 0 survivors): flipping the final bitonic comparator stage (`M1`), dropping heap sift-down (`M2`), omitting even/odd Coxeter alternation so $`s_a^2 = 1`$ collapses tree stretch (`M3`), omitting bit-slice 3 in Potter CAM (`M4`), embedding a binary tree on flat $`\mathbb{Z}^2`$ (`M5`), mis-ranking unary Minsky above `CF-SIMD` (`M6`), and dropping `decreaseKey` sift-up inside `VibeMachine` Dijkstra (`M7`).

## Honest Engineering Boundaries

Four physical and theoretical limits remain outside the scope of these benchmarks and proofs.

1. **Physical 3D datacenter wiring:** Embedding a degree-24 hyperbolic expander into flat 3D physical space incurs unavoidable $`\Omega(N^{1/3})`$ long-cable overhead relative to a nearest-neighbor 3D torus, so physical hardware realizations of `CF-SIMD` require optical transceivers, silicon photonics, or high-radix switch backplanes rather than short-reach copper grids.
2. **Dynamic $`K_{2,2}`$ routing in interaction combinators:** Model `#3` embeds static binary trees at stretch 1.000 inside $`\langle S_6\rangle`$, whereas dynamic `CON-DUP` rewrites create $`K_{2,2}`$ 4-cycles that cannot embed at unit dilation inside any pure tree subgroup.
3. **Strict `BQP` limits on Model `#2`:** Ternary $`\mathbb{Z}[\zeta_9]`$ quantum circuits accelerate quantum simulation, linear algebra, and unstructured search ($`O(\sqrt{N})`$), yet strictly obey the Bennett-Bernstein-Brassard-Vazirani lower bound and do not solve `NP`-complete problems in polynomial time.
4. **Software runtime abstraction:** `code/compute/hyperbolic-runtime.ts` simulates the architectural `CF-SIMD` execution model directly at the Coxeter-address and bit-plane level rather than compiling arbitrary high-level programs down to the microscopic 24-port bare-beat QCA rule $`U`$.
