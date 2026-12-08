# Hyperbolic Tree CRDT and Zero-Table `{3,4,3,4}` Overlay DHT

Distributed collaborative trees and peer-to-peer overlay networks face two coupled structural bottlenecks on flat addressing spaces. Replicated moving trees require cycle-safe conflict resolution across concurrent reparenting operations while avoiding `O(N)` physical array compaction or interleaved sequence-tombstone breaks. Structured overlay networks such as Kademlia and Chord achieve `O(log N)` hop counts only by maintaining `O(k log N)` or `O(log N)` routing tables per peer that drift stale under live churn, whereas zero-table 3D cubic tori `{4,3,4}` pay polynomial `Θ(N^(1/3))` hop scaling.

This dossier presents two deterministic distributed-systems primitives built directly on the `{3,4,3,4}` right-angled Coxeter substrate and Potter fixed-width structure codes: `CoxeterCRDT` (a conflict-free replicated moving tree) and `CoxeterDHT` (a zero-table hyperbolic overlay router augmented with 60-cross-bank commuting-square local detours). Both primitives are implemented in strict TypeScript ([code/compute/coxeter-tree-crdt-and-overlay-dht.ts](../code/compute/coxeter-tree-crdt-and-overlay-dht.ts)), benchmarked up to `N = 10,000` CRDT nodes and `8,857`-peer `B₃` overlays in a zero-dependency Rust crate ([code/compute/physics/coxeter-crdt-dht-rust/](../code/compute/physics/coxeter-crdt-dht-rust/)), formally verified across five constructive Lean `4.35.0` headline theorems ([code/proof/Vibe/CoxeterTreeCRDTAndOverlayDHT.lean](../code/proof/Vibe/CoxeterTreeCRDTAndOverlayDHT.lean)), and gated fail-closed by [test/verify/coxeter-tree-crdt-and-overlay-dht.ts](../test/verify/coxeter-tree-crdt-and-overlay-dht.ts) (`8/8` gates and `10/10` live perturbed-computation mutants killed).

## Hyperbolic Tree CRDT (`CoxeterCRDT`)

`CoxeterCRDT` lifts the fixed-width Potter structure-code algebra and bank-disjoint `{3,4,3,4}` Coxeter word addressing of `PotterCoxeterKnowledgeTree` into a multi-replica conflict-free replicated moving tree supporting concurrent `insert`, `move`, `delete`, and atomic `graft` operations.

Every operation carries a globally unique Lamport-ordered timestamp `(lamport, replicaId, seq)`. Each replica stores a grow-only operation set whose merge operation is set union (`A ∪ B`). Because union is strictly commutative, associative, and idempotent, any replicas that receive the same operations in arbitrary arrival orders, with arbitrary duplicates or network partitions, hold identical logs and materialize byte-identical trees.

Materialization replays the timestamp-ordered operation log onto a fixed append-only resident slot table. For each `move(node, newParent)` operation, `CoxeterCRDT` applies a Kleppmann-style cycle guard: it walks parent pointers upward from `newParent` and skips the move whenever `node` is already an ancestor of `newParent` (including `node = newParent`). Under a classic concurrent swap where Replica 1 moves `A` under `B` at `ts₁` while Replica 2 moves `B` under `A` at `ts₂` (`ts₁ < ts₂`), every replica applies `A → B` first, rejects `B → A` as cycle-forming, and converges to the same acyclic tree with zero cycles.

Deletions flip the resident slot's `active` flag to `false` in place, intentionally leaving harmless holes without shifting resident slot indices (`physicalMoves = 0`). Hole-skipping associative selectors `nxtdex` and `prvdex` leap across arbitrary multi-slot hole spans in one sweep, avoiding the interleaving breaks seen in sequence-tombstone CRDTs. Concurrent subtree grafts targeting incomparable structure-code prefixes commute identically and update only the resident structure-code and Coxeter-word fields in place (`0` physical moves).

Measured Rust stress and scaling results ([results-full.json](../code/compute/physics/coxeter-crdt-dht-rust/results-full.json), full-suite wall time `156.7 ms`, `base = 16`, `max_depth = 12`) verify Strong Eventual Consistency across `4` replicas (`167` unique operations including concurrent `2`-cycles, `3`-cycles, incomparable grafts, concurrent inserts, and deletions delivered in `766` total events across forward, reverse, deterministically shuffled, and duplicated-partitioned orders): `4/4` replicas converge to byte-identical state digest `43bc4903` with `0` cycles (`32` cyclic moves prevented per replica), `0` lost non-conflicting inserts, `0` physical slot moves on incomparable grafts, and `100%` `nxtdex`/`prvdex` hole-skipping parity. Disabling the cycle guard immediately injects `64` cyclic node memberships across the `4` replicas, and disabling canonical timestamp ordering breaks replica convergence immediately.

```text
Scale N   Graft Batches   Grafted Nodes   CoxeterCRDT Moves   Sorted-Array Shifts   Holes   nxtdex / prvdex   Naive nxtcd Failures
100       50              200             0                   12,120                45      120/120           11/56 (19.6%)
1,000     50              200             0                   69,600                220     120/120           26/74 (35.1%)
10,000    50              200             0                   438,360               1,928   120/120           10/47 (21.3%)
```

At `N = 10,000` nodes, `50` incomparable subtree grafts (`200` grafted nodes) execute `0` physical slot moves in `CoxeterCRDT` against `438,360` physical shifts in a sorted-array preorder baseline, with exact reverse-order graft commutativity, `0` cycles, and `120/120` (`100.0%`) recovery for `nxtdex` and `prvdex` across `1,928` released holes where direct `nxtcd` fails on `21.3%` of sibling-eligible probes.

## Zero-Table `{3,4,3,4}` Overlay Mesh (`CoxeterDHT`)

In the right-angled `{3,4,3,4}` hyperbolic honeycomb, every peer is addressed directly by its canonical Cartier-Foata normal-form word `w ∈ W(Γ₂₄)`. Because the relative word `δ = reduceCartierFoata(w_cur⁻¹ · w_dst)` determines every shortest-path first step (`leftDescents(δ)`) purely from `(w_cur, w_dst)`, `CoxeterDHT` stores `0` bytes of global routing tables per peer.

Every 24-cell dock carries `96` unordered commuting facet pairs (`r_a · r_b = 1`, `8` orthogonal commuting partners per facet), splitting into `60` cross-bank downward commuting squares (`0` intra-bank) plus `36` layer-adjacent squares. When a primary next-hop peer `g · F_a` fails under live churn, `CoxeterDHT` uses two table-free algebraic detours without rebuilding any routing tables:

1. Zero-extra-hop commuting-square substitution (`+0` hops): whenever another generator `b ∈ leftDescents(δ)` is live, `F_a F_b = F_b F_a` routes through the distinct live peer `g · F_b` to reach the identical dock `g · F_a F_b` in the exact same hop count.
2. Commuting-square local detour (`+1` to `+2` extra hops): when all geodesic steps are blocked, the peer steps sideways along a live commuting partner `c` (`adj24(a, c) = true`) whose opposite square corner `g · F_c F_a = g · F_a F_c` is live. For every orthogonal non-commuting facet pair `(a, b)` (`72` unordered pairs in `D₄`), there exist exactly `4` common commuting partners `c` satisfying `g · F_c F_a F_b F_c = g · F_a F_b`, routing completely around a failed intermediate node `g · F_a`. A bounded packet-header visited list guarantees `0` routing loops across all churn regimes.

Measured Rust head-to-head churn benchmarks ([results-full.json](../code/compute/physics/coxeter-crdt-dht-rust/results-full.json), `600` live peer pairs per churn rate, zero routing-table repair across all protocols) compare `CoxeterDHT` on open balls `B₂` (`481` peers, radius `2`) and `B₃` (`8,857` peers, radius `3`) and on the boundaryless 24-regular `{3,4,3,4}` Cayley quotient `G₆₄₀` (`640` peers, diameter `3`) against Kademlia (`k = 20` XOR buckets), Chord (`O(log N)` finger tables), and matched 3D Tori (`8 × 8 × 8 = 512` and `21 × 21 × 21 = 9,261`, `{4,3,4}`).

### Scale `B₂` (`481` Peers) and `G₆₄₀` (`640` Peers)

```text
Topology                Table B/Peer   0% Deliv (Mean/Max)   10% Deliv (Conn%)   20% Deliv (Conn%)   30% Deliv (Conn%)   Loops
CoxeterDHT-B2-Greedy    0              100.0% (3.80 / 4)     88.3% (100.0%)      28.2% (34.3%)       18.0% (27.3%)       0
CoxeterDHT-B2-Detour    0              100.0% (3.80 / 4)     88.3% (100.0%)      78.8% (95.9%)       58.7% (88.9%)       0
CoxeterDHT-G640-24Reg   0              100.0% (2.54 / 3)     100.0% (100.0%)     100.0% (100.0%)     100.0% (100.0%)     0
Kademlia-k20-N481       1,754          100.0% (2.44 / 5)     100.0% (100.0%)     100.0% (100.0%)     100.0% (100.0%)     0
Chord-Finger-N481       147            100.0% (4.25 / 9)     96.5% (96.5%)       90.7% (90.7%)       84.7% (84.7%)       0
Torus3D-8x8x8           0              100.0% (5.94 / 11)    100.0% (100.0%)     100.0% (100.0%)     99.3% (99.3%)       0
```

### Scale `B₃` (`8,857` Peers)

```text
Topology                Table B/Peer   0% Deliv (Mean/Max)   10% Deliv (Conn%)   20% Deliv (Conn%)   30% Deliv (Conn%)   Loops
CoxeterDHT-B3-Greedy    0              100.0% (5.71 / 6)     72.8% (86.2%)       19.8% (27.2%)       11.0% (20.6%)       0
CoxeterDHT-B3-Detour    0              100.0% (5.71 / 6)     84.3% (99.8%)       70.0% (96.1%)       47.8% (89.7%)       0
Kademlia-k20-N8857      3,102          100.0% (4.40 / 9)     100.0% (100.0%)     100.0% (100.0%)     100.0% (100.0%)     0
Chord-Finger-N8857      215            100.0% (6.45 / 13)    95.2% (95.2%)       91.5% (91.5%)       86.0% (86.0%)       0
Torus3D-21x21x21        0              100.0% (15.68 / 30)   100.0% (100.0%)     99.5% (99.5%)       89.7% (90.0%)       0
```

Three operational conclusions stand out directly from the raw measurements:

1. At `0%` churn on `N ≈ 9,000` peers, `CoxeterDHT-B3` delivers `100.0%` of packets in `5.71` mean hops (`max 6`) with `0` routing-table bytes, outperforming Chord (`6.45` mean, `max 13`, `215` B/peer) and cutting hop count by `2.74×` mean (`5.00×` max) versus the zero-table `21 × 21 × 21` 3D Torus (`15.68` mean, `max 30`).
2. When high churn kills critical interior hubs (including the ball origin `[]` at `20%` and `30%` churn), pure greedy routing collapses to `27.2%` (`20%` churn) and `20.6%` (`30%` churn) of connected `B₃` pairs. Commuting-square local detours recover connected-pair delivery to `96.1%` at `20%` churn and `89.7%` at `30%` churn (`0` loops, `0` table rebuilds).
3. Bare open balls `B₂` and `B₃` suffer a structural open-boundary disconnection wall at high churn: `94.6%` of `B₃` peers lie on the outer shell `∂B₃`, where words ending in non-commuting pairs have degree `1` inside `B₃`. At `30%` churn, `280/600` (`46.7%`) of random live `B₃` pairs are graph-theoretically disconnected (`oracle_connected_pairs = 320/600`), bounding every bare open-ball algorithm below `53.3%` overall delivery. By contrast, on the boundaryless 24-regular `{3,4,3,4}` Cayley quotient `G₆₄₀` (where every peer has full degree `24` and zero boundary leaves), `CoxeterDHT-G640-24Reg` sustains `100.0%` delivery all the way through `30%` churn (`2.78` mean hops, `max 7`, `0` B/peer), surpassing Chord (`84.7%`, `147` B/peer) and matching Kademlia (`100.0%`, `1,754` B/peer) without storing XOR buckets.

## Constructive Lean `4.35.0` Formalization

Five unconditional public headline theorems are proved in [code/proof/Vibe/CoxeterTreeCRDTAndOverlayDHT.lean](../code/proof/Vibe/CoxeterTreeCRDTAndOverlayDHT.lean) (`0` `sorry`, `0` custom axioms, `0` `native_decide`, `0` `Classical` imports, `0` compiler warnings), bridging `Vibe.CoxeterTransport`, `Vibe.CuspGrowth`, `Vibe.HyperbolicTreeOfKnowledge`, and `Vibe.D4LatticeQuantizationAndHyperbolicRouting`:

1. `thm_ccrdt_join_semilattice_comm_assoc_idem` proves commutativity, associativity, idempotence, empty identity, monotonicity, duplicate absorption, and batch delivery-order invariance for the operation-set CRDT join, together with commutativity, associativity, and idempotence for the lexicographic `(lamport, replicaId, targetParent)` LWW move register.
2. `thm_ccrdt_cycle_free_concurrent_move_invariant` proves universally over arbitrary `[DecidableEq V]` that parent reassignment preserves `Acyclic` whenever `¬ IsAncestor p node newParent`, proves over finite node bounds `Fin N` that computable bounded-ancestor replay `replayMovesFin` preserves `Acyclic` across all move lists, and certifies the concurrent swap witness (`1 → 2` then `2 → 1` remains strictly acyclic while naive unguarded replay produces a `2`-cycle).
3. `thm_ccrdt_incomparable_graft_zero_move_commute` bridges directly to `Vibe.HyperbolicTreeOfKnowledge.thm_htok_zero_move_grafting_commutativity` and proves that in-place code updates on disjoint resident physical slot sets commute identically while leaving every non-grafted resident slot untouched (`0` physical moves).
4. `thm_cdht_commuting_square_detour_preserves_endpoint` proves directly in exact `5 × 5` `O^+(4,1; ℤ[√2])` matrix algebra that `Γ₂₄` has `96` commuting facet pairs (`60` cross-bank downward, `0` intra-bank, degree `8` per facet), that `g · F_a · F_b = g · F_b · F_a` with distinct intermediate peers (`faceReflection a ≠ faceReflection b`), that `g · F_c · F_a · F_b · F_c = g · F_a · F_b` whenever `c` commutes with `a` and `b`, and that all `72` orthogonal non-commuting facet pairs admit exactly `4` common commuting detours.
5. `thm_cdht_zero_table_routing_terminates_and_log_diameter` bridges to `Vibe.D4LatticeQuantizationAndHyperbolicRouting` to prove stretch-`1` loop-free termination for stateless geodesic routing, exact overlay ball capacities `B₂ = 481` and `B₃ = 8,857`, exponential `18^D` cusp growth, and strict diameter dominance `(2 D + 1)^3 < 18^D ≤ dlqrCuspCum D` over 3D tori for all `D ≥ 2`.

## Epistemic Tiers and Operational Limitations

1. Tier A (Constructive Mathematics and Exact Code Invariants): All five Lean `4.35.0` theorems, `CoxeterCRDT` Strong Eventual Consistency and cycle-freedom under arbitrary delivery orders, `0`-move incomparable subtree grafting, `0`-loop routing, and exact `O^+(4,1; ℤ[√2])` commuting-square identities are proved unconditionally without approximation.
2. Tier B (Deterministic Software Benchmarks): Multi-replica fuzz convergence (`N = 10,000` CRDT scaling) and `B₂`/`B₃`/`G₆₄₀` vs Kademlia/Chord/3D Torus live-churn comparisons are verified deterministically across both TypeScript and zero-dependency Rust (`8/8` verifier gates, `10/10` perturbed-computation mutants killed).
3. Tier C (Physical Network Deployment Boundaries): Real WAN peer-to-peer deployments face physical IP-layer latency, BGP path stretch, NAT traversal, packet loss, and dynamic join/leave churn-repair traffic beyond abstract overlay hop counts. Pure greedy routing degrades sharply at `≥ 20%` churn without detours or table repair, open truncated balls `B_R` disconnect outer degree-1 leaves under heavy churn (requiring boundaryless congruence quotients such as `G₆₄₀` or peer replication in production), and Kademlia's `O(k log N)` buckets still provide higher raw survivability under un-repaired churn when per-node routing memory (`1.7` to `3.1 KB` at `N ≤ 10,000`) is inexpensive. Furthermore, `CoxeterCRDT` assumes non-Byzantine peers (no forged timestamps or equivocation) and requires fixed-width structure-code widening or rebase if tree fanout exceeds `base − 1` or depth exceeds `maxDepth`.
