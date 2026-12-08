# Associative Hyperbolic Interaction Nets and Exact Qutrit ZX Optimizer

Content-addressed associative computing and hyperbolic interaction nets address two complementary sides of parallel symbolic and quantum-circuit reduction on the `{3,4,3,4}` honeycomb. Interaction nets eliminate global scheduling locks by firing vertex-disjoint principal-port active pairs in parallel, yet pointer-only nets still re-evaluate identical subgraphs across unshared branches, stall under skewed multi-cone workloads without dynamic rebalancing, accumulate linear `O(T)` history records in a naive reversible wake tape, and require an exact algebraic rewrite layer to simplify non-Clifford qutrit ZX circuits without floating-point drift.

This dossier documents the unified TypeScript runtime engine ([code/compute/associative-hyperbolic-interaction-net.ts](../code/compute/associative-hyperbolic-interaction-net.ts)), the zero-dependency multi-threaded Rust benchmark crate and 2D-dispatched `WGSL` compute shader ([code/compute/physics/associative-hyperbolic-inet-rust/](../code/compute/physics/associative-hyperbolic-inet-rust/)), five constructive Lean `4.35.0` headline theorems ([code/proof/Vibe/AssociativeHyperbolicInteractionNet.lean](../code/proof/Vibe/AssociativeHyperbolicInteractionNet.lean)), and the fail-closed 8-gate verifier ([test/verify/associative-hyperbolic-interaction-net.ts](../test/verify/associative-hyperbolic-interaction-net.ts), `8/8` gates, `10/10` perturbed-computation mutants killed).

## Associative 3-Bank Dock Words and Congruence Closure

Every 24-cell dock in `{3,4,3,4}` exposes `24` facet slots indexed by the `D₄` root system, partitioned cleanly into three pairwise disjoint 8-slot inscribed 16-cell banks (`24 = 8 + 8 + 8`, zero intra-bank commutation edges in `Γ₂₄`). `AssociativeInteractionEGraph` encodes each live e-graph interaction node into one 24-slot signed ternary dock word (`3^8 = 6,561` states per bank):

- Bank 0 (`{0, 1, 2, 3, 20, 21, 22, 23}`): agent and operator structural class (`NUM`, `VAR`, `CON`, `DUP`, `ERA`, `OP2`, operator tag, fan label).
- Bank 1 (`{4, 5, 6, 7, 16, 17, 18, 19}`): canonical child e-class structural fingerprint or constant payload digest.
- Bank 2 (`{8, 9, 10, 11, 12, 13, 14, 15}`): semantic tag, cone facet signature, or qutrit `phase9` parameter.

On insertion and congruence-closure sweeps, a 1-wave Potter 3-bit `.cmp.` associative broadcast (`EQ` on Bank 0 and Bank 1, wildcard `DC` on Bank 2) identifies candidate structural duplicates across resident docks in parallel and merges exact matches into shared e-classes while firing ready `OP2`, `DUP`, and `ERA` redexes across distinct e-classes in the same wave. Measured Rust scaling ([results-full.json](../code/compute/physics/associative-hyperbolic-inet-rust/results-full.json)) on duplicated binary expression trees of depth `d` (unshared trees with `2^d − 1` binary redexes and `d` distinct congruence levels) shows exact canonical value parity against pointer-only reduction alongside exponential step reduction:

```text
Depth d   Pointer Steps   AHIN Steps   Hash-Cons Merges   Step Reduction   Value Parity
4         15              4            10                 3.75x            exact (2)
8         255             8            22                 31.88x           exact (2)
12        4,095           12           34                 341.25x          exact (2)
16        65,535          16           46                 4,095.94x        exact (2)
```

## Dynamic Zero-Move 18-Cone Rebalancing and Lock-Free Asynchronous Reduction

In [hyperbolic-tree-of-knowledge.md](hyperbolic-tree-of-knowledge.md), Limitation 4 identified that static `18`-cone MASC scheduling degrades whenever skewed Zipf query or redex traffic concentrates on a small subset of hot cones. `runDynamicMascConeRebalance` and the Rust multi-threaded cone scheduler close that limitation via zero-move prefix re-grafting across the `18` downward cusp cones (`DOWNWARD_CUSP_18`, split `6 + 6 + 6` across the three 16-cell banks).

Given a skewed Zipf workload (`84%` of `3,600` sub-tasks totaling `3,686,400` interactions concentrated onto `6` hot cones weighted by `1 / (rank + 1)`, with `16%` across the remaining `12` cold cones), deterministic longest-processing-time (LPT) assignment re-roots overloaded subtrees onto underutilized downward cusp cones by updating only their logical `rootFacet`, structure code, and bank-restricted Coxeter word in place (`0` physical slot moves). Because every cone prefixes its unique `rootFacet` and walks strictly inside `THREE_BANKS_DOWNWARD_6[bank(rootFacet)]`, distinct banks have disjoint generator supports (blocking cross-bank commutation squares `s_a s_b = s_b s_a`) and cones in the same bank share `0` intra-bank commutation edges, certifying `0` cross-cone Coxeter word collisions across all `504` resident cells in Rust (`288` in TypeScript).

Logical 18-stream MASC throughput on the Zipf-skewed workload lifts from `2.92×` (`1,234` parallel waves, `16.2%` utilization) under static cone assignment to `17.14×` (`210` parallel waves, `95.2%` utilization) after zero-move rebalancing (`5.88×` fewer parallel waves, `0` collisions, `100%` exact query result parity).

Real multi-threaded execution in Rust (`results-full.json`, `3,686,400` interactions per run, comparing a persistent `std::sync::Barrier` global wave-barrier worker pool against lock-free cone-local asynchronous reduction before and after zero-move rebalancing) confirms exact canonical checksum parity across `1, 2, 4, 8` threads:

```text
Workload   Threads   Barrier (ms)   Async Static (ms)   Async Rebalanced (ms)   Rebal vs Static   Async vs Barrier   Parity
Balanced   1         16.93          11.47               11.47                   1.00x             1.48x              100%
Balanced   2         9.55           6.01                6.01                    1.00x             1.59x              100%
Balanced   4         6.44           3.35                3.35                    1.00x             1.92x              100%
Balanced   8         7.85           2.07                2.07                    1.00x             3.79x              100%
Skewed     1         16.03          11.92               11.92                   1.00x             1.35x              100%
Skewed     2         13.47          6.88                5.76                    1.19x             2.34x              100%
Skewed     4         15.37          5.27                3.46                    1.52x             4.43x              100%
Skewed     8         29.96          4.45                2.07                    2.15x             14.47x             100%
```

At `8` threads on the skewed Zipf workload, dynamic zero-move rebalancing eliminates the hot-cone straggler wall completely, cutting wall time from `4.45 ms` to `2.07 ms` (`2.15×` speedup over static cones and `14.47×` faster than global wave-barrier synchronization, matching the balanced `8`-thread runtime of `2.07 ms`).

## Exact `ℤ[ζ₉][1/6]` Qutrit ZX-Calculus Associative Optimizer

Both TypeScript (`BigInt`) and Rust (`i128`) encode multi-qutrit ZX gates into 24-trit 3-bank dock words and run iterative 1-wave `.cmp.` associative matching sweeps to rewrite Z-spider and X-spider fusions (`Z(k₁) ∘ Z(k₂) = Z(k₁ + k₂ mod 9)`), Hadamard color-changes (`H Z(k) H† = X(k)` and inverse), `CNOT₃³ = I₉` cancellations, target-wire phase-gadget extractions (`CNOT₃ (I₃ ⊗ Z(k)) CNOT₃² = G(k)`), diagonal phase-gadget fusions (`G(k₁) G(k₂) = G(k₁ + k₂ mod 9)`), and 3-wire qutrit Hopf disconnections (`μ_X^{(3)} ∘ Δ_Z^{(3)} = |0⟩⟨+₃|`). As an explicit negative control, 2-wire qutrit Hopf (`μ_X^{(2)} ∘ Δ_Z^{(2)} = C`) is preserved as the rank-3 charge-conjugation antipode (`|a⟩ ↦ |−a mod 3⟩`) and immediately fails exact matrix equality if erroneously disconnected.

Every benchmark circuit is verified by exact `3^n × 3^n` matrix multiplication over `ℤ[ζ₉][1/6]` (`Φ₉(ζ) = ζ⁶ + ζ³ + 1`, zero floating-point operations) before and after optimization, with non-Clifford `T₃` savings translated directly into `[[11, 1, 5]]₃` Golay magic-state distillation savings (`11` raw input states per logical `T₃` at Level 1 and `121` at Level 2):

```text
Circuit                          Qutrits   Gates (Before -> After)   T_3 (Before -> After)   Golay L1 Saved   Golay L2 Saved   Exact Matrix
entangling_phase_gadget_cancel   2         8 -> 0                    4 -> 0                  44               484              exact
color_change_spider_cascade      2         9 -> 1                    4 -> 0                  44               484              exact
hopf3_vs_hopf2_mixed_zx          2         4 -> 3                    2 -> 0                  22               242              exact
three_qutrit_clifford_t3_block   3         11 -> 2                   8 -> 0                  88               968              exact
```

Across all four circuits, TypeScript and Rust agree on every gate count, `T₃` count, and exact cyclotomic matrix entry, saving `18` non-Clifford `T₃` gates (`198` Level-1 and `2,178` Level-2 Golay magic states).

## Hierarchical Bennett Pebbling and `WakeSink` Reclamation

Naive reversible recording on a chain of `T` interaction-net stages retains `O(T)` wake records until termination. Applying Bennett compute-copy-uncompute recursively across `k` binary levels (`T = 2^k` stages) caps live peak wake checkpoints at `k + 1 = log₂(T) + 1` while uncomputing every intermediate `WakeRecord` back to `0` residual wake cells once the output scalar is copied.

Measured Rust pebbling runs (`results-full.json`, mirrored on live `HyperbolicInteractionNet` reductions in TypeScript for `k = 3, 4, 5`) confirm sublinear peak space, `0` residual wake cells, and `0` rewind mismatches:

```text
Levels k   Stages T = 2^k   Naive Peak   Bennett Peak (k + 1)   Space Reduction   Fwd / Rev Stages   Residual Wake   Rewind Mismatches
3          8                8            4                      2.00x             27 / 27            0               0
4          16               16           5                      3.20x             81 / 81            0               0
5          32               32           6                      5.33x             243 / 243          0               0
6          64               64           7                      9.14x             729 / 729          0               0
```

## Bounded Local 24-Port Cellular-Automaton Fragment and WGSL Compute Kernel

Within a single `{3,4,3,4}` 24-cell dock, the three disjoint 8-slot 16-cell banks each carry `4` antipodal root pairs, partitioning the `24` ports cleanly into `4` disjoint 6-port collision lanes (`Lane 0: [0,3,4,7,8,11]`, `Lane 1: [1,2,5,6,9,10]`, `Lane 2: [20,23,16,19,12,15]`, `Lane 3: [21,22,17,18,13,14]`). Each port carries a discrete 6-state local packet (`Empty, CON, DUP, ERA, WakeCON, WakeDUP`). On every 6-port lane, the local collision operator `collideLane` acts as an exact involution across `CON ⋈ CON`, `DUP ⋈ DUP`, `CON ⋈ DUP`, `ERA ⋈ CON`, `ERA ⋈ DUP`, and complementary `SWAP` propagation orbits.

Exhaustive enumeration across all `6^6 = 46,656` local lane states in both TypeScript and Rust verifies `0` involution failures and `0` conservation failures (`NonEmpty`, `CON + WakeCON`, `DUP + WakeDUP`, and `ERA` counts strictly preserved). Coupled with portal-swap transport across the exact `481`-dock Coxeter ball `B₂` (`11,544` total ports), `20` forward beats (`transport ∘ collide`) followed by `20` reverse beats (`collide ∘ transport`) restore the initial configuration with `0` bit mismatches and exact packet conservation on every tick.

The companion `WGSL` compute shader ([src/ahin_wave.wgsl](../code/compute/physics/associative-hyperbolic-inet-rust/src/ahin_wave.wgsl)) implements both Pass 1 (`ahin_cmp_hashcons_match`, 3-bank `.cmp.` matching with `atomicMin` canonical e-class representative selection) and Pass 2 (`ahin_local_24port_collide`, 4-lane 24-port bijective collision) using 2D workgroup dispatch (`@workgroup_size(64, 1, 1)`, linear index `gid.y * params.stride_x + gid.x`). Structural shader validation and simulated 2D dispatch on `4,096` docks (`2 × 32` workgroups) match the Rust and TypeScript CPU references bit for bit.

## Formal Lean `4.35.0` Theorems and Scope Tiers

[code/proof/Vibe/AssociativeHyperbolicInteractionNet.lean](../code/proof/Vibe/AssociativeHyperbolicInteractionNet.lean) formalizes five unconditional Grade-A public headline theorems bridging `Vibe.ReversibleInteractionNets3434`, `Vibe.HyperbolicTreeOfKnowledge`, `Vibe.CuspGrowth`, and `Vibe.CyclotomicQutritUniversalGatesAndSurgery`, with zero `sorry`, zero custom axioms, zero `native_decide`, and zero `Classical` imports:

1. `thm_ahin_associative_hashcons_congruence_soundness`: 1-wave 3-bank `.cmp.` matching equivalence, congruence-merge denotational soundness, and exact exponential duplicate-redex reduction `d < 2^d − 1` (`d ≥ 2`).
2. `thm_ahin_dynamic_cone_rebalance_zero_collision`: zero cross-cone Coxeter word collisions across all `18` bank-restricted downward cusp cones, exact zero-move subtree cardinality preservation, universal 18-cone makespan lower bound `totalLoad ≤ 18 · maxLoad`, and constructive 6-hot-cone skewed-to-balanced `3×` makespan drop.
3. `thm_ahin_qutrit_zx_phase_gadget_optimizer_exact`: exact `ℤ[ζ₉]` and `ℤ[ζ₉][1/6]` spider fusion, 3-wire Hopf versus 2-wire charge-conjugation antipode separation, entangling non-factorizable target-wire phase-gadget algebra `G(α) G(β) = G(α + β mod 9)` with `G(1) G(2) G(6) = I₉`, and exact optimizer semantic soundness plus monotone `T₃`-cost reduction.
4. `thm_ahin_bennett_pebbling_wake_reclamation_bijective`: exact zero-residual wake reclamation and two-sided bijectivity of `bennettExecute` and `bennettInverse` on valid `ReversibleMachine` schedules, sublinear `k + 1 < 2^k` peak checkpoint scaling (`k ≥ 3`), and `18^D ≤ cuspShell D` cusp headroom.
5. `thm_ahin_local_24port_combinator_packet_reversibility`: exact local involution `collideLane² = id`, global coupled transport-collision bijectivity on arbitrary finite networks `Fin N`, exact local packet-family conservation, and active interaction non-triviality across `CON ⋈ CON`, `DUP ⋈ DUP`, `CON ⋈ DUP`, and `ERA ⋈ CON`.

The claims separate cleanly into three explicit tiers:

- Tier A (Machine-checked Lean `4.35.0` theorems and exact algebraic/combinatorial identities): `.cmp.` congruence soundness and `d < 2^d − 1` step separation, zero-collision bank-restricted 18-cone re-rooting and makespan bounds, exact `ℤ[ζ₉][1/6]` ZX spider/Hopf/phase-gadget identities and optimizer soundness, bijective Bennett wake reclamation inside `18^D` cusp headroom, and exact local 24-port packet involution and conservation.
- Tier B (Deterministic TypeScript, multi-threaded Rust, and validated WGSL software verification): `4,095.94×` depth-16 DAG step reduction, `2.92× → 17.14×` 18-stream skewed Zipf lift and `2.15×` 8-thread wall-clock gain over static cones (`14.47×` over global `Barrier`) with `0` physical moves and `0` Coxeter collisions, `4/4` exact `ℤ[ζ₉][1/6]` ZX circuits saving `18` `T₃` gates (`198` L1 / `2,178` L2 Golay magic states), `9.14×` Bennett checkpoint space reduction at `T = 64` with `0` residual wake cells, `46,656/46,656` local lane audit plus `481`-dock `B₂` `20`-tick exact rewind, `4,096`-dock 2D WGSL kernel parity, and `10/10` killed perturbed-computation mutants.
- Tier C (Explicit boundaries outside scope): Theorem 5 and the 24-port cellular automaton formalize strictly a bounded finite local 4 × 6-port interaction-combinator packet fragment rather than embedding arbitrary unbounded dynamic pointer graphs inside one fixed 24-port dock, WGSL execution parity is verified against the CPU reference and structural shader checks rather than physical GPU driver hardware timing, and physical silicon interconnect or fault-tolerance noise models beyond exact algebraic ZX equivalence remain outside scope.
