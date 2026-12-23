# Hyperbolic Tree of Knowledge Data Structures on $`\{3,4,3,4\}`$

Hierarchical knowledge graphs, taxonomic ontologies, and multi-inheritance semantic DAGs expand exponentially with depth, whereas flat Euclidean memory forces pointer chasing, physical re-layout on splice updates, and diverging wire dilation as tree volume outgrows planar or cubic balls. On the right-angled $`\{3,4,3,4\}`$ hyperbolic honeycomb and its local 4D $`D_4`$ 24-cell dock, parabolic cusp shells grow at least as $`18^D`$ with depth $`D`$, the 24 $`D_4`$ roots partition symmetrically into three disjoint 8-slot 16-cell banks ($`24 = 8 + 8 + 8`$), and depth 1 exposes 18 downward cusp cones (`6 + 6 + 6`) whose six pairwise non-commuting generators per bank embed arbitrary 3-ary and 5-ary trees at exact Coxeter stretch 1.000.

This dossier documents four $`\{3,4,3,4\}`$-native data structures unifying Potter associative structure codes with Cartier-Foata normal-form addressing, implemented deterministically in TypeScript ([code/compute/hyperbolic-knowledge-tree.ts](../code/compute/hyperbolic-knowledge-tree.ts)), benchmarked up to $`N = 50{,}000`$ concepts in a zero-dependency Rust crate ([code/compute/physics/hyperbolic-knowledge-tree-rust/](../code/compute/physics/hyperbolic-knowledge-tree-rust/)), formally verified across five constructive Lean `4.35.0` headline theorems ([code/proof/Vibe/HyperbolicTreeOfKnowledge.lean](../code/proof/Vibe/HyperbolicTreeOfKnowledge.lean)), and gated fail-closed by [test/verify/hyperbolic-tree-of-knowledge.ts](../test/verify/hyperbolic-tree-of-knowledge.ts) (8/8 gates, 10/10 perturbed-computation mutants killed).

## Potter-Coxeter Structure-Code Knowledge Tree

`PotterCoxeterKnowledgeTree` combines Potter's fixed-width level-ordered structure codes (`fstcd`, `prvcd`, `nxtcd`, `trncd`, `trnacd`, `prefix`) with canonical non-backtracking Coxeter words inside a pairwise non-commuting 6-generator downward cusp bank subgroup (default $`\langle I_0 \ L\rangle = \langle2, 3, 20, 21, 22, 23\rangle`$, or any cone-parameterized bank $`THREE_{\mathrm{BANKS},\mathrm{DOWNWARD},6}[bank(rootFacet)]`$ prefixed by $`rootFacet \in DOWNWARD_{\mathrm{CUSP},18}`$). For base $`B`$ and fixed width $`L`$ (default $`B = 16`$, $`L = 12`$, fitting exactly inside 48 bits for `u64` and safe IEEE-754 integers), a level-ordered path $`p = [d_0, \text{–}., d_{k-1}]`$ with $`1 \le d_i < B`$ encodes as

```text
code(p) = sum_{i=0}^{k-1} d_i * B^(L - 1 - i)
subtreeUpper(p) = code(p) + B^(L - |p|)
```

Because every path digit is strictly positive and zero is reserved exclusively for right-padding, a valid path $`u`$ is a prefix of a valid path $`v`$ if and only if $`code(u) \le code(v) < subtreeUpper(u)`$. Every subtree query reduces to a single parallel associative range wave rather than sequential pointer traversal. For Potter's Table 5-1 canonical 6-digit hex code `0x122000` ($`[1, 2, 2]`$), both the TypeScript library and the Rust crate reproduce $`fstcd = 0x122100`$, $`prvcd = 0x121000`$, $`nxtcd = 0x123000`$, $`trncd = 0x120000`$, and $`trnacd = 0x100000`$ bit for bit, while `subtreeUpper` remains exact even at maximum digit $`F`$ ($`subtreeUpper(0x12F000) = 0x130000`$).

Runtime subtree grafting (`receiving || [targetPrefix] inserted`) rewrites only the structure-code, path, and Coxeter-word fields of resident cells in place without shifting physical slots ($`physicalMoves = 0`$). When two grafts target incomparable prefixes $`p_1`$ and $`p_2`$, both pure union grafting and Potter release-and-replace grafting commute identically on active code sets. Reversible cell deletions (`releaseCell`, `releaseSubtree`) clear active flags in place without compacting physical rows, intentionally leaving holes. Hole-skipping associative selectors `nxtdex` (fused greater-than plus `mindex`), `prvdex` (fused less-than plus `maxdex`), and `sibdex` leap across arbitrary multi-cell hole spans in one associative wave, where naive direct `nxtcd` sibling lookups break.

Multi-level $`IS_A`$ and property inheritance closure (modeled after Potter Figs. 5-35 and 5-36) walks `trncd` ancestor codes to assemble inherited facts along class chains, and pairs subtree range selection with Potter's 3-bit `.cmp.` comparison operator (`LT`, `EQ`, `GT`, `LE`, `NE`, `GE`, `DC`, `FALSE`) to filter subtrees by attribute-value triples with exact reconciled wave accounting.

Measured Rust scaling ([results-full.json](../code/compute/physics/hyperbolic-knowledge-tree-rust/results-full.json), full-suite runtime budget $`< 8 s`$, depth up to 12, $`base = 16`$, `pentary-free` on $`I_0 \ L`$) across $`N = 100`$ to 50,000 concepts shows exact stretch separation, hop reduction, live in-place zero-move grafting, and hole resilience.

```text
Scale N   Depth  {3,4,3,4} Stretch  Z^2 BFS Mean/Max   Z^3 BFS Mean/Max   Ptr Hops vs Waves   Graft Moves (PC vs Array)
100       9      1.000 / 1.000      4.81 / 10          3.77 / 6           13.7 vs 1           0 vs 2,352
1,000     12     1.000 / 1.000      15.56 / 34         7.53 / 15          33.0 vs 1           0 vs 20,201
10,000    12     1.000 / 1.000      51.99 / 110        16.43 / 33         16.1 vs 1           0 vs 189,229
50,000    12     1.000 / 1.000      116.03 / 244       29.30 / 55         123.1 vs 1          0 vs 1,053,046
```

The $`Z^2`$ and $`Z^3`$ columns above measure BFS-shell grid embeddings. Fractal layouts such as H-trees can reduce *mean* edge stretch on balanced trees to $`O(1)`$, yet every bounded-degree embedding of an exponential $`N`$-node depth-$`D`$ tree into $`\mathbb{Z}^d`$ still hits the unavoidable $`\Omega(N^{(1/d)} / D)`$ *worst-case maximum* stretch wall, whereas $`\{3,4,3,4\}`$ achieves exact 1.000 maximum stretch. At every scale, all 50 runtime grafts execute live in place on a mutable resident slot array (250 grafted cells verified via range scans), directly measuring 0 physical slot moves against 2,352 to 1,053,046 shifted entries on a sorted array.

All 17 subtree range queries and 100 $`IS_A`$ ancestor closures at $`N = 100`$, and all 64 subtree range queries and 128 $`IS_A`$ ancestor closures at $`N = 1{,}000`$, 10,000, and 50,000, match standard pointer-chasing traversal identically. For hole resilience at $`N = 50{,}000`$, every single one of the 300 queries across 0%, 10%, 20%, and 30% hole deletions executes a full unsorted associative scan over $`(structure_{\mathrm{code}}, active_{\mathrm{bit}})`$ with 300/300 (100.0%) recovery for `nxtdex`, `prvdex`, and `sibdex` (up to 15,047 released cells and maximum consecutive hole span 8 at 30%). Evaluated specifically on the unconfounded sibling-eligible cohort of active nodes whose un-deleted right sibling `nxtcd(c)` was their exact immediate successor in the full tree, the `naive_nxtcd` negative control has 0/300 failures (0.0%) at 0% holes, rising monotonically to 36/300 (12.0%) at 10% holes, 54/300 (18.0%) at 20% holes, and 96/300 (32.0%) at 30% holes, tracking true hole deletions directly without preorder-topology confounding.

## Dual-Mode Hyperbolic Semantic DAG

Knowledge ontologies with multiple inheritance and shared subexpressions create directed acyclic graphs where a concept is reachable along multiple root-to-node paths. `HyperbolicSemanticDag` implements both branches of Potter §5.14's DAG ambiguity dichotomy side by side over the same graph, attaching a canonical `conceptId` field to every entry.

Mode A (universal-cover tree replication) unfolds every distinct root-to-node path into its own unique Potter structure code and Coxeter word carrying the shared `conceptId`. Reachability queries execute in 1 parallel range wave, deduplicated by `conceptId`, at memory cost $`|P| = \sum_{v \in V} paths(v)`$. Mode B (lexicographically minimal structure code) stores each concept exactly once ($`|V|`$ entries) under its lexicographically smallest fixed-width structure code and resolves cross-link reachability across associative expansion waves keyed by `conceptId`. Both modes execute Potter's parallel parent-listed (`plisted`) topological dependency sort, emitting every newly unblocked stratum in parallel waves.

Measured Rust scaling (`results-full.json`) across $`N = 100`$ to 50,000 concepts with 10%, 18%, and 25% cross-links confirms exact reachability parity between Mode A, Mode B, and adjacency-list DFS on every tested scale, with 0 topological edge violations. The $`N = 100`$ to 50,000 ontology generator intentionally attaches cross-links to near-leaf nodes ($`depth \ge 2`$, $`children \le 1`$) with bounded in-degree ($`< 3`$), modeling shallow multiple-inheritance ontologies where Mode A replication remains modest ($`1.10\times`$ to $`1.30\times`$) in contrast to the unbounded-depth diamond-chain stress test below.

```text
Scale N   Cross %   Mode B |V|   Mode A |P|   Ratio    Mode B Waves   plisted Waves vs Kahn   No-Dedup Dupes
100       25%       100          130          1.300x   1.83           10 vs 224               56
1,000     25%       1,000        1,273        1.273x   1.79           13 vs 2,249             403
10,000    25%       10,000       12,953       1.295x   2.54           13 vs 22,499            2,957
50,000    10%       50,000       55,307       1.106x   2.46           13 vs 104,999           5,335
50,000    18%       50,000       59,916       1.198x   2.88           13 vs 108,999           9,942
50,000    25%       50,000       64,179       1.284x   3.02           13 vs 112,499           14,219
```

When `conceptId` deduplication is disabled as a negative control on Mode A, $`N = 50{,}000`$ at 25% cross-links emits 14,219 phantom duplicate concept hits across the query batch. On deep stacked diamond chains ($`d`$ consecutive stages, `3 d + 1` vertices), Mode A universal-cover storage grows exponentially as $`4 \cdot 2^d - 3`$ total entries ($`2^d`$ sink paths), reaching 16,381 entries for 37 vertices ($`442.73\times`$) at $`d = 12`$. Mode A is therefore suited to shallow or bounded-diamond ontologies requiring single-wave range queries, whereas Mode B is strictly required whenever deep cascading diamonds exist.

## 24-Cell Three-Bank Hyperbolic Prefix Sketch

Every 24-cell dock in $`\{3,4,3,4\}`$ carries 24 facet slots indexed by the $`D_4`$ root system. Those 24 roots partition canonically into three pairwise disjoint inscribed 16-cells (orthoplexes of 8 roots each):

```text
Bank 0 (Root-Domain,         8 slots): {0, 1, 2, 3, 20, 21, 22, 23}
Bank 1 (Intermediate-Taxon,  8 slots): {4, 5, 6, 7, 16, 17, 18, 19}
Bank 2 (Leaf-Signature,      8 slots): {8, 9, 10, 11, 12, 13, 14, 15}
```

Every distinct pair of roots within the same bank satisfies $`r_a \cdot r_b \in \{0, -2\}`$ (never 1), giving 0 intra-bank commutation edges in $`\Gamma_{24}`$, exactly 4 antipodal pairs per bank, and an exact symmetric `6 + 6 + 6` split of the 18 downward cusp cones (`2 + 2 + 2` split of the 6 cusp-layer facets $`L`$). `ThreeBankPrefixSketch` writes three independent 8-trit ($`3^8 = 6{,}561`$-state) ternary fingerprints into the three disjoint banks of a single 24-slot dock word: Tier 0 (root domain, prefix depth 2) in Bank 0, Tier 1 (intermediate taxon, prefix depth 5) in Bank 1, and Tier 2 (full leaf path plus semantic tags) in Bank 2.

Because Bank 0 and Bank 1 are deterministic functions of their respective path prefixes and occupy strictly disjoint slots, masked single-wave broadcast queries over Bank 0 or Bank 0 plus Bank 1 incur 0 false negatives while avoiding the three separate auxiliary inverted hash tables required by single-sort B-trees. Comparing two 24-slot dock words across the three banks also yields an $`O(1)`$ sound upper bound on lowest common ancestor (`LCA`) depth before exact structure-code resolution.

```text
Scale N   Tier-0 FN   Tier-0 Pruning   Tier-1 FN   Tier-1 Pruning   Tier-1 FP Rate   Sound LCA   Overlap-Bank FN
100       0           39.7x            0           15.8x            0.000000         1000/1000   816
1,000     0           24.9x            0           144.8x           0.000000         1000/1000   7,106
10,000    0           30.4x            0           1,590.3x         0.000000         1000/1000   48,101
50,000    0           28.8x            0           1,505.5x         0.000034         1000/1000   206,379
```

Under the overlapping-bank negative control (writing Tier-1 trits onto Bank 0 slots), Tier-0 recall breaks immediately with 206,379 false negatives at $`N = 50{,}000`$.

## Multi-Associator MASC 18-Cone Scheduler

At depth 1 of the $`\{3,4,3,4\}`$ parabolic cusp complex, removing the 6 octahedral cusp-layer facets $`L = \{0, 1, 4, 5, 8, 9\}`$ leaves exactly 18 downward cusp cones ($`DOWNWARD_{\mathrm{CUSP},18}`$), partitioned cleanly as `6 + 6 + 6` across the three 16-cell banks. Among unordered pairs in $`DOWNWARD_{\mathrm{CUSP},18}`$, exactly 60 cross-bank pairs commute ($`r_a \cdot r_b = 1`$ with $`bank(a) \neq bank(b)`$), whereas 0 intra-bank pairs commute. If cones were allowed to step across banks freely, a cross-bank commutation square $`s_a s_b = s_b s_a`$ would merge distinct cone words in $`W(\Gamma_{24})`$. Parameterizing each cone by its $`rootFacet \in DOWNWARD_{\mathrm{CUSP},18}`$ and restricting its transitions strictly to its own bank's 6 non-commuting downward facets ($`THREE_{\mathrm{BANKS},\mathrm{DOWNWARD},6}[bank(rootFacet)]`$) eliminates cross-bank commutation squares completely: cones in distinct banks occupy disjoint generator supports, and cones inside the same bank differ at their unique first letter `rootFacet` with zero intra-bank commutation moves, certifying globally unique reduced $`\{3,4,3,4\}`$ Coxeter words across all 18 cones (954/954 unique reduced words across the 18 Rust cone tables and 180/180 across the 18 TypeScript cone tables).

`MascConeScheduler` assigns disjoint subsets of these 18 cones across $`K \in \{1, 2, 3, 6, 9, 18\}`$ independent associative instruction streams (Potter's Multiple Associative Computing model). Because each stream executes real subtree range queries strictly inside its own cone tables, concurrent streams incur 0 inter-cone routing collisions at every stream count $`K`$.

Measured Rust scaling (1,800 real subtree range queries per batch over 18 per-cone tables in `results-full.json`, matching 11,250 records balanced and 11,304 records skewed with $`\min \ge 4`$ matches per query and 100% result parity against $`K = 1`$) confirms linear collision-free throughput scaling on balanced cone traffic and strong sublinear speedup on skewed ontology traffic (50% of queries concentrated on 6 hot cones).

```text
Streams K   Balanced Waves   Balanced Speedup   Skewed Waves   Skewed Speedup   Collisions   Overlap Ctrl Collisions
1           1,800            1.00x              1,800          1.00x            0            0 / 0
2           900              2.00x              932            1.93x            0            3 / 6
3           600              3.00x              694            2.59x            0            4 / 11
6           300              6.00x              459            3.92x            0            7 / 8
9           200              9.00x              236            7.63x            0            10 / 21
18          100              18.00x             157            11.46x           0            17 / 27
```

Intentionally assigning a single shared downward cone (`facet 2`) to two streams as a negative control immediately triggers inter-cone collisions at every $`K \ge 2`$ (3 to 17 collisions on balanced traffic and 6 to 27 on skewed traffic).

## Formal Lean `4.35.0` Theorems and Mutant Verification

Five constructive public headline theorems are formalized in [code/proof/Vibe/HyperbolicTreeOfKnowledge.lean](../code/proof/Vibe/HyperbolicTreeOfKnowledge.lean) bridging directly to `Vibe.CuspGrowth` with zero `sorry`, zero custom axioms, zero `native_decide`, and zero `Classical` imports.

1. `thm_htok_potter_structure_code_range_containment` proves universally for every radix $`B \ge 2`$ and width $`L`$ that `prefixOf u v` holds if and only if $`structureCode B L u \le structureCode B L v`$ and $`structureCode B L v < subtreeUpper B L u`$, proves exact code injectivity on valid paths, and certifies strict containment for both `fstcd` (`p ++ [1]`) and `trncd` (`parentPath p`).
2. `thm_htok_hole_skipping_nxtdex_prvdex_correctness` proves universally over arbitrary finite active code sets $`A`$ and released hole sets $`H`$ the exact minimum/maximum characterizations of `nxtdex` and `prvdex`, strict total-order adjunction $`nxtdex A x = some y \leftrightarrow prvdex A y = some x`$, boundary completeness, and strict leap past holes ($`y \in H \to y < y'`$).
3. `thm_htok_zero_move_grafting_commutativity` proves universally for incomparable valid target prefixes $`p_1, p_2`$ that their subtree ranges are strictly disjoint, grafted code images preserve exact cardinality $`(graftImages B L p_1 I_1).card = I_1.card`$, and both pure union grafting and Potter release-and-replace grafting commute identically regardless of insertion order.
4. `thm_htok_three_bank_24cell_partition_and_18_cones` proves directly over `Vibe.CuspGrowth`'s `d4RootOf`, `dot4`, `adj24`, `isLayerFacet`, and `cuspShell` that the 24 $`D_4`$ roots partition into three pairwise disjoint 8-element 16-cell banks (0 intra-bank commutation edges, 1 antipodal partner and 6 orthogonal partners per root), that $`downwardCones.card = 18 = Vibe.cuspShell 1`$ splits `6 + 6 + 6` across the three banks (`2 + 2 + 2` for $`L`$), that `downwardCones` has exactly 60 cross-bank versus 0 intra-bank commuting pairs with pairwise disjoint bank downward generator supports so bank-restricted cones cannot collide via cross-bank commutation squares, and that any $`K`$-stream cone assignment induces pairwise disjoint fibers summing to 18.
5. `thm_htok_dag_universal_cover_vs_minimal_cardinality` proves universally for any finite concept set $`V`$ and covering path set $`P`$ that $`|P| = \sum_{v \in V} paths(v)`$, $`|V| \le |P|`$, strict excess $`|V| < |P|`$ holds if and only if at least one diamond node has $`\ge 2`$ incoming paths, $`|P| - |V| = \sum_{v \in V} (paths(v) - 1)`$, and constructs the concrete $`d`$-stage diamond-chain `Finset` realization `(diamondVertices d, diamondAllPaths d, diamondEndpoint)` proving $`|V_d| = 3 d + 1`$, $`sinkPaths(d) = 2^d`$, $`|P_d| = 4 \cdot 2^d - 3`$, $`|V_d| < |P_d|`$ ($`d \ge 1`$), and $`|V_d| < sinkPaths(d)`$ ($`d \ge 4`$).

[test/verify/hyperbolic-tree-of-knowledge.ts](../test/verify/hyperbolic-tree-of-knowledge.ts) executes all eight verification gates within strict runtime budgets ($`< 12 s`$ wall time, $`< 256 MB`$ RSS) and kills 10/10 live perturbed-computation in-memory mutants (`M1` off-by-one `subtreeUpperBound`, `M2` naive `nxtcd` across a hole, `M3` comparable-prefix non-commutative grafting, `M4` non-alternating Coxeter $`s_a^2 = 1`$ involution collapse, `M5` Mode A missing `conceptId` deduplication, `M6` reversed `plisted` topological order, `M7` overlapping 3-bank tier slots, `M8` non-orthogonal 16-cell root swap, `M9` overlapping MASC cone assignment, and `M10` flat $`\mathbb{Z}^2`$/$`\mathbb{Z}^3`$ unit-stretch violation).

## Scope and Limitations

This work proves and benchmarks exact combinatorial, algebraic, and algorithmic invariants of the four $`\{3,4,3,4\}`$ tree-of-knowledge structures in deterministic software models and constructive Lean `4.35.0` proofs. Several engineering boundaries remain explicitly outside scope.

1. Physical 3D datacenter layout of a degree-24 hyperbolic honeycomb incurs unavoidable $`\Omega(N^{(1/3)})`$ Euclidean wire-length growth relative to a 3D torus and requires optical switching or high-radix fabrics rather than planar copper traces.
2. Associative bit-slice waves count logical parallel sweeps (1 wave per range query or `nxtdex` scan) rather than silicon transistor energy, SRAM bit-line capacitance, or clock-distribution delay on physical associative hardware.
3. Mode A universal-cover DAG replication expands exponentially ($`4 \cdot 2^d - 3`$) along deep stacked diamond chains, so practical knowledge graphs with dense deep cross-links must select Mode B (lexicographically minimal structure code) and pay multi-wave cross-link expansion.
4. Fixed 18-cone MASC scheduling achieves linear $`18\times`$ speedup only when query load balances across cones, dropping to $`11.46\times`$ under our skewed Zipf-like ontology trace and degrading toward $`1\times`$ if all concurrent queries hammer a single hot cone without dynamic subtree re-rooting.
5. These structures model hierarchical addressing, inheritance closure, topological dependencies, and prefix indexing only. They make no claim regarding ontology truthfulness, natural-language concept extraction, or statistical inference quality.
