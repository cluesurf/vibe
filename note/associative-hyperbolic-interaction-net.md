# Associative Hyperbolic Interaction Nets and Exact Qutrit ZX Optimizer

Content-addressed associative computing and hyperbolic interaction nets address two complementary sides of parallel symbolic and quantum-circuit reduction on the $`\{3,4,3,4\}`$ honeycomb. Interaction nets eliminate global scheduling locks by firing vertex-disjoint principal-port active pairs in parallel, yet pointer-only nets still re-evaluate identical subgraphs across unshared branches, stall under skewed multi-cone workloads without dynamic rebalancing, accumulate linear $`O(T)`$ history records in a naive reversible wake tape, and require an exact algebraic rewrite layer to simplify non-Clifford qutrit ZX circuits without floating-point drift.

This dossier documents the unified TypeScript runtime engine ([code/compute/associative-hyperbolic-interaction-net.ts](../code/compute/associative-hyperbolic-interaction-net.ts)), the zero-dependency multi-threaded Rust benchmark crate and 2D-dispatched `WGSL` compute shader ([code/compute/physics/associative-hyperbolic-inet-rust/](../code/compute/physics/associative-hyperbolic-inet-rust/)), five constructive Lean `4.35.0` headline theorems ([code/proof/Vibe/AssociativeHyperbolicInteractionNet.lean](../code/proof/Vibe/AssociativeHyperbolicInteractionNet.lean)), and the fail-closed 8-gate verifier ([test/verify/associative-hyperbolic-interaction-net.ts](../test/verify/associative-hyperbolic-interaction-net.ts), 8/8 gates, 10/10 live perturbed-computation mutants killed).

## Associative 3-Bank Dock Words and Congruence Closure

Every 24-cell dock in $`\{3,4,3,4\}`$ exposes 24 facet slots indexed by the $`D_4`$ root system, partitioned cleanly into three pairwise disjoint 8-slot inscribed 16-cell banks ($`24 = 8 + 8 + 8`$, zero intra-bank commutation edges in $`\Gamma_{24}`$). `AssociativeInteractionEGraph` encodes each live e-graph interaction node into one 24-slot signed ternary dock word ($`3^8 = 6{,}561`$ states per bank):

- Bank 0 ($`\{0, 1, 2, 3, 20, 21, 22, 23\}`$): agent and operator structural class (`NUM`, `VAR`, `CON`, `DUP`, `ERA`, `OP2`, operator tag, fan label).
- Bank 1 ($`\{4, 5, 6, 7, 16, 17, 18, 19\}`$): canonical child e-class structural fingerprint or constant payload digest.
- Bank 2 ($`\{8, 9, 10, 11, 12, 13, 14, 15\}`$): semantic tag, cone facet signature, or qutrit `phase9` parameter.

On insertion and congruence-closure sweeps, a 1-wave Potter 3-bit `.cmp.` associative broadcast (`EQ` on Bank 0 and Bank 1, wildcard `DC` on Bank 2) identifies candidate structural duplicates across resident docks in parallel and merges exact matches into shared e-classes while firing ready `OP2`, `DUP`, and `ERA` redexes across distinct e-classes in the same wave. On the CPU, both TypeScript and Rust index `(bank0, bank1)` keys in an $`O(1)`$ amortized hash bucket map alongside a standard `HashMap` hash-consing baseline, feeding the exact same explicit unshared expression AST into all three evaluators (pointer-only tree reduction, standard `HashMap` hash-consing, and AHIN 3-bank associative hash-consing).

Measured Rust scaling ([results-full.json](../code/compute/physics/associative-hyperbolic-inet-rust/results-full.json)) on maximally self-similar unshared `op(t, t)` binary trees of depth $`d`$ ($`2^{d+1} - 1`$ nodes, $`2^d - 1`$ binary redexes, $`d`$ distinct congruence levels) shows exact value parity and identical structural collapse between standard `HashMap` hash-consing and AHIN:

```text
Depth d   Nodes Visited   Pointer Steps   StdHashMap Steps   AHIN Steps   Merges    Step Reduction   Pointer (ms)   StdHashMap (ms)   AHIN (ms)
4         31              15              4                  4            26        3.75x            0.0002         0.0038            0.0020
8         511             255             8                  8            502       31.88x           0.0006         0.0092            0.0095
12        8,191           4,095           12                 12           8,178     341.25x          0.0088         0.1291            0.1205
16        131,071         65,535          16                 16           131,054   4,095.94x        0.1520         1.9530            1.6918
```

Two practical caveats belong explicitly beside that table. First, the $`4{,}095.94\times`$ step-reduction ceiling arises strictly on maximally self-similar `op(t, t)` trees where ordinary `HashMap` hash-consing achieves the identical `65,535 -> 16` redex collapse (131,054 merges). On a serial CPU evaluating trivial integer additions, unshared AST traversal visits every node in $`0.152\,\mathrm{ms}`$, faster than interning 131,071 nodes into either `HashMap` ($`1.953\,\mathrm{ms}`$) or AHIN ($`1.692\,\mathrm{ms}`$), so hash-consing pays off in wall time only when operator bodies are expensive or when hardware CAM performs structural matching in a single parallel broadcast wave. Second, heterogeneous trees exhibit correspondingly smaller sharing ratios, measured directly at depth $`d = 12`$ (8,191 unshared AST nodes, 4,095 pointer redexes):

```text
Depth-12 Workload            Nodes Visited   Pointer Steps   StdHashMap Steps   AHIN Steps   Merges   Step Reduction   Value Parity
unique_binary_tree_d12       8,191           4,095           4,095              4,095        0        1.00x            exact (1)
partial_sharing_cse_d12      8,191           4,095           347                347          7,721    11.80x           exact (1)
maximally_shared_op_tt_d12   8,191           4,095           12                 12           8,178    341.25x          exact (2)
```

## Dynamic Zero-Move 18-Cone Rebalancing and Lock-Free Asynchronous Reduction

In [hyperbolic-tree-of-knowledge.md](hyperbolic-tree-of-knowledge.md), Limitation 4 identified that static 18-cone MASC scheduling degrades whenever skewed Zipf query or redex traffic concentrates on a small subset of hot cones. `runDynamicMascConeRebalance` and the Rust multi-threaded cone scheduler close that limitation via zero-move prefix re-grafting across the 18 downward cusp cones ($`DOWNWARD_{\mathrm{CUSP},18}`$, split `6 + 6 + 6` across the three 16-cell banks).

Each of the 3,600 sub-tasks executes 32 real 24-port interaction-combinator reduction rounds (`collide_lane6` coupled with involutive portal swaps across a 4-dock ring, firing 717,954 active combinator rewrites on the skewed workload and 718,794 on the balanced control). On the Zipf-skewed workload (84% of sub-tasks concentrated onto 6 hot cones weighted by `1 / (rank + 1)`, with 16% across the remaining 12 cold cones), deterministic longest-processing-time (LPT) assignment re-roots 82 overloaded subtrees onto underutilized downward cusp cones inside an explicit flat resident-dock arena (504 cells in Rust, 288 in TypeScript). Measured arena counters verify 0 physical slot moves alongside 498 in-place metadata updates (`rootFacet`, structure code, and bank-restricted Coxeter word) in Rust (282 in TypeScript). Because every cone prefixes its unique `rootFacet` and walks strictly inside $`THREE_{\mathrm{BANKS},\mathrm{DOWNWARD},6}[bank(rootFacet)]`$ with no adjacent repeated generators, distinct banks have disjoint generator supports (blocking cross-bank commutation squares $`s_a s_b = s_b s_a`$) and cones in the same bank share 0 intra-bank commutation edges, certifying 0 cross-cone Coxeter word collisions across all 504 resident cells.

Logical 18-stream MASC throughput on the Zipf-skewed workload lifts from $`2.92\times`$ (1,234 parallel waves, 16.2% utilization) under static cone assignment to $`17.14\times`$ (210 parallel waves, 95.2% utilization) after zero-move rebalancing ($`5.88\times`$ fewer parallel waves, 0 collisions, 100% exact query result parity).

Real multi-threaded execution in Rust (`results-full.json`) compares three baselines against rebalanced cone-local execution with exact canonical checksum parity across $`1, 2, 4, 8`$ threads: (1) a wave-synchronized `std::sync::Barrier` pool that spawns barrier waves only when a wave has at least `threads` tasks (avoiding artificial idle-thread futex thrashing on tail waves), (2) a flat lock-free atomic work-stealing pool without cone partitioning, (3) static cone-local asynchronous reduction, and (4) rebalanced cone-local asynchronous reduction:

```text
Workload   Threads   Barrier (ms)   WorkSteal (ms)   Async Static (ms)   Async Rebalanced (ms)   Rebal vs Static   Async vs Barrier   Async vs WorkSteal
Balanced   1         9.64           9.72             9.71                9.71                    1.00x             0.99x              1.00x
Balanced   2         6.17           5.12             5.13                5.13                    1.00x             1.20x              1.00x
Balanced   4         4.34           2.58             2.85                2.85                    1.00x             1.53x              0.91x
Balanced   8         6.46           1.34             1.71                1.71                    1.00x             3.78x              0.79x
Skewed     1         9.62           9.67             9.67                9.65                    1.00x             1.00x              1.00x
Skewed     2         8.79           5.07             6.34                5.34                    1.19x             1.65x              0.95x
Skewed     4         8.08           2.59             4.60                2.87                    1.60x             2.81x              0.90x
Skewed     8         9.70           1.46             3.80                1.74                    2.18x             5.56x              0.84x
```

At 8 threads on the skewed Zipf workload, dynamic zero-move rebalancing eliminates the hot-cone straggler wall, cutting wall time from $`3.80\,\mathrm{ms}`$ to $`1.74\,\mathrm{ms}`$ ($`2.18\times`$ over static cones and $`5.56\times`$ over global wave barriers, matching the $`1.71\,\mathrm{ms}`$ balanced runtime). Against a flat lock-free work-stealing pool ($`1.46\,\mathrm{ms}`$), cone-pinned execution runs at $`0.84\times`$ throughput because 18 cones mapped round-robin onto 8 threads give 2 threads 3 cones and 6 threads 2 cones ($`18 mod 8 = 2`$). Cone-local scheduling trades that modest `~16%` granularity overhead on 8 cores for strict disjoint Coxeter addressing without cross-cone shared queues or migration traffic.

## Exact $`\mathbb{Z}[\zeta_9][1/6]`$ Qutrit ZX-Calculus Associative Optimizer

Both TypeScript (`BigInt`) and Rust (`i128`) encode multi-qutrit ZX gates into 24-trit 3-bank dock words and run iterative 1-wave `.cmp.` associative matching sweeps to rewrite Z-spider and X-spider fusions ($`Z(k_1) \circ Z(k_2) = Z(k_1 + k_2 mod 9)`$), Hadamard color-changes ($`H Z(k) H^{\dagger} = X(k)`$ and inverse), $`CNOT_3^3 = I_9`$ cancellations, target-wire phase-gadget extractions ($`CNOT_3 (I_3 \otimes Z(k)) CNOT_3^2 = G(k)`$), diagonal phase-gadget fusions ($`G(k_1) G(k_2) = G(k_1 + k_2 mod 9)`$), and 3-wire qutrit Hopf disconnections ($`\mu_X^{(3)} \circ \Delta_Z^{(3)} = |0\rangle\langle+_3|`$). As an explicit negative control, 2-wire qutrit Hopf ($`\mu_X^{(2)} \circ \Delta_Z^{(2)} = C`$) is preserved as the rank-3 charge-conjugation antipode ($`|a\rangle \mapsto |-a mod 3\rangle`$) and immediately fails exact matrix equality if erroneously disconnected.

The benchmark suite includes both four full-cancellation test circuits and two realistic partial-cancellation 3-qutrit Clifford+$`T_3`$ circuits (`qutrit_qft3_partial_t3` and `qutrit_toffoli_partial_t3`) that retain non-zero irreducible $`T_3`$ counts after optimization. Every circuit is verified by exact $`3^n \times 3^n`$ matrix multiplication over $`\mathbb{Z}[\zeta_9][1/6]`$ ($`\Phi_9(\zeta) = \zeta^6 + \zeta^3 + 1`$, zero floating-point operations) before and after optimization, with non-Clifford $`T_3`$ savings translated directly into $`[[11, 1, 5]]_3`$ Golay magic-state distillation savings (11 raw input states per logical $`T_3`$ at Level 1 and 121 at Level 2):

```text
Circuit                          Qutrits   Gates (Before -> After)   T_3 (Before -> After)   Golay L1 Saved   Golay L2 Saved   Exact Matrix
entangling_phase_gadget_cancel   2         8 -> 0                    4 -> 0                  44               484              exact
color_change_spider_cascade      2         9 -> 1                    4 -> 0                  44               484              exact
hopf3_vs_hopf2_mixed_zx          2         4 -> 3                    2 -> 0                  22               242              exact
three_qutrit_clifford_t3_block   3         11 -> 2                   8 -> 0                  88               968              exact
qutrit_qft3_partial_t3           3         13 -> 8                   8 -> 3                  55               605              exact
qutrit_toffoli_partial_t3        3         13 -> 7                   8 -> 3                  55               605              exact
```

Across all six circuits, TypeScript and Rust agree on every gate count, $`T_3`$ count, and exact cyclotomic matrix entry, reducing total $`T_3`$ count from 34 to 6 (28 non-Clifford $`T_3`$ gates saved, corresponding to 308 Level-1 and 3,388 Level-2 Golay magic states).

## Hierarchical Bennett Pebbling and `WakeSink` Reclamation

Naive reversible recording on a chain of $`T`$ interaction-net stages retains $`O(T)`$ wake records until termination. Applying Bennett compute-copy-uncompute recursively across $`k`$ binary levels ($`T = 2^k`$ stages) caps live peak wake checkpoints at $`k + 1 = log_2(T) + 1`$ while uncomputing every intermediate wake record back to 0 residual wake cells once the output state is copied.

Both the Rust engine and TypeScript engine run genuine stateful reversible pebble games with zero precomputed lookup tables: every forward step computes $`state[i+1] = forwardStep(activePebbles[i])`$ strictly from the live pebble currently resident at $`i`$ (failing closed if the predecessor pebble is absent) and emits its reversible wake tape (4 micro-wake records per 24-port dock stage in Rust, full live `HyperbolicInteractionNet` wake tapes in TypeScript), and every reverse step invokes the exact inverse operator strictly from live pebbles and wake records. Alongside linear chains ($`T = 2^k`$), both engines run reversible Bennett pebbling on general 2-predecessor complete binary-tree DAGs of height $`h`$ ($`2^h - 1`$ nodes).

Measured Rust pebbling runs (`results-full.json`, mirrored on live `HyperbolicInteractionNet` reductions in TypeScript) confirm sublinear peak space, 0 residual wake cells, and 0 rewind mismatches alongside the explicit $`O(T^{log_2 3})`$ recomputation trade-off ($`3^k`$ forward and $`3^k`$ reverse stage evaluations):

```text
Chain Levels k   Stages T   Naive Peak   Bennett Peak   Wake Records (Naive -> Bennett)   Space Red.   Fwd / Rev   Recomp Ratio   Residual   Mismatches
3                8          8            4              32 -> 16                          2.00x        27 / 27     3.38x          0          0
4                16         16           5              64 -> 20                          3.20x        81 / 81     5.06x          0          0
5                32         32           6              128 -> 24                         5.33x        243 / 243   7.59x          0          0
6                64         64           7              256 -> 28                         9.14x        729 / 729   11.39x         0          0
```

```text
Binary-Tree DAG Height h   Total Nodes   Naive Peak   Bennett Peak   Space Reduction   Fwd / Rev Ops   Residual Wake   Rewind Mismatches
3                          7             7            5              1.40x             21 / 21         0               0
4                          15            15           7              2.14x             85 / 85         0               0
5                          31            31           9              3.44x             341 / 341       0               0
```

## Bounded Local 24-Port Cellular-Automaton Fragment and WGSL Compute Kernel

Within a single $`\{3,4,3,4\}`$ 24-cell dock, the three disjoint 8-slot 16-cell banks each carry 4 antipodal root pairs, partitioning the 24 ports cleanly into 4 disjoint 6-port collision lanes (`Lane 0: [0,3,4,7,8,11]`, `Lane 1: [1,2,5,6,9,10]`, `Lane 2: [20,23,16,19,12,15]`, `Lane 3: [21,22,17,18,13,14]`). Each port carries a discrete 6-state local packet (`Empty, CON, DUP, ERA, WakeCON, WakeDUP`). On every 6-port lane, the local collision operator `collideLane` acts as an exact involution across $`CON \bowtie CON`$, $`DUP \bowtie DUP`$, $`CON \bowtie DUP`$, $`ERA \bowtie CON`$, $`ERA \bowtie DUP`$, and complementary `SWAP` propagation orbits.

Exhaustive enumeration across all $`6^6 = 46{,}656`$ local lane states in both TypeScript and Rust verifies 0 involution failures and 0 conservation failures (`NonEmpty`, `CON + WakeCON`, `DUP + WakeDUP`, and `ERA` counts strictly preserved). Coupled with portal-swap transport across the exact 481-dock Coxeter ball $`B_2`$ (11,544 total ports), 20 forward beats ($`transport \circ collide`$) followed by 20 reverse beats ($`collide \circ transport`$) restore the initial configuration with 0 bit mismatches and exact packet conservation on every tick.

The companion `WGSL` compute shader ([src/ahin_wave.wgsl](../code/compute/physics/associative-hyperbolic-inet-rust/src/ahin_wave.wgsl)) implements both Pass 1 (`ahin_cmp_hashcons_match`, 3-bank `.cmp.` matching with `flags & 1u` active gating, optional `bank2` comparison, `responder_count` increment, and `atomicMin` canonical e-class representative selection) and Pass 2 (`ahin_local_24port_collide`, explicitly unrolled 4-lane 24-port bijective collision with zero dynamic `const`-array indexing for strict WGSL 1.0 compliance) using 2D workgroup dispatch ($`@workgroup_{\mathrm{size}}(64, 1, 1)`$, linear index $`gid.y * params.stride_x + gid.x`$). Because no standalone GPU shader compiler (`naga` or `tint`) is installed in this environment, WGSL verification runs in `static_structural_and_cpu_mirror_no_gpu_compiler` mode: static structural linting plus bit-for-bit full-branch CPU mirror execution on 4,096 docks ($`2 \times 32`$ workgroups, 820 inactive docks masked by `flags & 1u`, 34 matched responders, $`min_{\mathrm{responder}} = 69`$) across Rust and TypeScript.

## Formal Lean `4.35.0` Theorems and Scope Tiers

[code/proof/Vibe/AssociativeHyperbolicInteractionNet.lean](../code/proof/Vibe/AssociativeHyperbolicInteractionNet.lean) formalizes five unconditional Grade-A public headline theorems bridging `Vibe.ReversibleInteractionNets3434`, `Vibe.HyperbolicTreeOfKnowledge`, `Vibe.CuspGrowth`, and `Vibe.CyclotomicQutritUniversalGatesAndSurgery`, with zero `sorry`, zero custom axioms, zero `native_decide`, and zero `Classical` imports:

1. `thm_ahin_associative_hashcons_congruence_soundness`: 1-wave 3-bank `.cmp.` matching equivalence, congruence-merge denotational soundness, universal semantic preservation and step dominance of an explicit recursive memoized e-graph evaluator `evalMemoExpr` ($`hashConsEvalExpr e = evalAExpr e`$, $`hashConsRedexSteps e \le pointerRedexSteps e`$), and inductive derivation $`hashConsRedexSteps (dupDagExpr seed d) = d < 2^d - 1`$ ($`d \ge 2`$).
2. `thm_ahin_dynamic_cone_rebalance_zero_collision`: zero cross-cone Coxeter word collisions and singleton commutation equivalence classes across all 18 bank-restricted reduced downward cusp cones (enforcing `NoAdjRepeat` so $`[2, 2]`$ and $`[3, 3]`$ are excluded), exact zero-move subtree cardinality preservation, universal 18-cone makespan lower bound $`totalLoad \le 18 \cdot maxLoad`$, Graham's greedy LPT cone-balancer bound $`18 \cdot coneMaxLoad (greedyConeAssign tasks) \le tasks.sum + 17 \cdot maxTaskWeight tasks`$, and constructive 6-hot-cone skewed-to-balanced $`3\times`$ makespan drop.
3. `thm_ahin_qutrit_zx_phase_gadget_optimizer_exact`: exact $`\mathbb{Z}[\zeta_9]`$ and $`\mathbb{Z}[\zeta_9][1/6]`$ spider fusion, 3-wire Hopf versus 2-wire charge-conjugation antipode separation, entangling non-factorizable target-wire phase-gadget algebra $`G(\alpha) G(\beta) = G(\alpha + \beta mod 9)`$ with $`G(1) G(2) G(6) = I_9`$, and exact optimizer semantic soundness plus monotone $`T_3`$-cost reduction.
4. `thm_ahin_bennett_pebbling_wake_reclamation_bijective`: exact zero-residual wake reclamation and two-sided bijectivity of `bennettExecute` and `bennettInverse` on valid `ReversibleMachine` schedules, inductive proof over an executable `Finset Nat` precondition-checked `PebbleState` trace simulator that `bennettPebbleOps k 0 ++ bennettUnpebbleOps k 0` stays valid with 0 residual pebbles, exact peak $`k + 1 < 2^k`$ ($`k \ge 3`$), and exact $`3^k`$ forward / $`3^k`$ reverse operations, plus $`18^D \le cuspShell D`$ cusp headroom.
5. `thm_ahin_local_24port_combinator_packet_reversibility`: exact local involution $`collideLane^2 = id`$, global coupled transport-collision bijectivity on arbitrary finite networks `Fin N`, exact local packet-family conservation, and active interaction non-triviality across $`CON \bowtie CON`$, $`DUP \bowtie DUP`$, $`CON \bowtie DUP`$, and $`ERA \bowtie CON`$.

The claims separate cleanly into three explicit tiers:

- Tier A (Machine-checked Lean `4.35.0` theorems and exact algebraic/combinatorial identities): `.cmp.` congruence soundness and recursive `evalMemoExpr` step collapse $`d < 2^d - 1`$, reduced bank-restricted 18-cone zero-collision and greedy LPT makespan bounds, exact $`\mathbb{Z}[\zeta_9][1/6]`$ ZX spider/Hopf/phase-gadget identities and optimizer soundness, executable precondition-checked Bennett pebbling trace bounds inside $`18^D`$ cusp headroom, and exact local 24-port packet involution and conservation.
- Tier B (Deterministic TypeScript, multi-threaded Rust, and CPU-mirrored WGSL software verification): depth-16 unshared `op(t, t)` DAG collapse $`4{,}095.94\times`$ matching standard `HashMap` hash-consing alongside $`1.00\times`$ unique and $`11.80\times`$ partial-CSE heterogeneous baselines, real 24-port interaction-combinator skewed Zipf rebalancing lifting 18-stream speed `2.92× -> 17.14×` and 8-thread runtime `3.80 ms -> 1.74 ms` ($`2.18\times`$ over static, $`5.56\times`$ over fair barrier, $`0.84\times`$ vs flat work-stealing) with 0 measured physical moves and 0 Coxeter collisions, 6/6 exact $`\mathbb{Z}[\zeta_9][1/6]`$ ZX circuits (4 full + 2 partial-cancel) saving 28 $`T_3`$ gates (308 L1 / 3,388 L2 Golay magic states), genuine stateful Bennett pebbling ($`9.14\times`$ chain space reduction at $`T = 64`$ with $`11.39\times`$ recomputation ratio, plus $`3.44\times`$ on height-5 binary-tree DAGs, 0 residual wake), 46,656/46,656 local lane audit plus 481-dock $`B_2`$ 20-tick exact rewind, 4,096-dock full-branch 2D WGSL CPU-mirror parity, and 10/10 killed live perturbed-computation mutants.
- Tier C (Explicit boundaries outside scope): Theorem 5 and the 24-port cellular automaton formalize strictly a bounded finite local $`4 \times 6`$-port interaction-combinator packet fragment rather than embedding arbitrary unbounded dynamic pointer graphs inside one fixed 24-port dock, WGSL verification uses static structural linting and full-branch CPU mirroring rather than compilation or timing on a physical GPU driver (`naga`/`tint` not installed), and physical silicon interconnect or fault-tolerance noise models beyond exact algebraic ZX equivalence remain outside scope.
