# Reversible Bijective Database and Associative Datalog on `{3,4,3,4}`

This technical dossier documents an embedded database and workflow runtime uniting Potter's index-free `2ⁿ − 2` multi-view associative memory, semi-naive Datalog and `egglog`-style congruence closure (`AscLog`), exact balanced-ternary `SUM₃` time-travel transactions paired with outward `{3,4,3,4}` cusp wake coordinates (`WakeDB`), and algebraically invertible workflow sagas requiring zero hand-written compensating undo handlers (`BijectiveFSM`). The standalone TypeScript library lives in [reversible-bijective-db-and-asclog.ts](../code/compute/reversible-bijective-db-and-asclog.ts), the zero-dependency Rust benchmark lives in [src/main.rs](../code/compute/physics/reversible-bijective-db-rust/src/main.rs) (saved in [results-full.json](../code/compute/physics/reversible-bijective-db-rust/results-full.json) at `115.24 ms` wall time and [results-smoke.json](../code/compute/physics/reversible-bijective-db-rust/results-smoke.json) at `16.56 ms`, `8/8` Rust unit tests passing with `0` warnings and `0` `unsafe`), the six-gate fail-closed verifier lives in [reversible-bijective-db-and-asclog.ts](../test/verify/reversible-bijective-db-and-asclog.ts) (`10/10` live negative-control mutants killed via `runMutantSuite`, `0` survivors, `101.8 ms` wall time), and the five unconditional constructive Lean `4.35.0` formal theorems live in [ReversibleBijectiveDBAndAscLog.lean](../code/proof/Vibe/ReversibleBijectiveDBAndAscLog.lean).

## Scope and Epistemic Boundaries

Every claim in this module is separated into three explicit epistemic tiers so that algebraic guarantees are never conflated with sequential CPU latency or physical silicon deployment costs.

### Tier A Machine-Checked Algebraic and Formal Invariants

All five unconditional Lean `4.35.0` headline theorems compile with zero errors, zero warnings, zero `sorry`, zero `axiom`, zero `native_decide`, zero `open Classical`, and zero `unsafe`:

1. `Vibe.ReversibleBijectiveDBAndAscLog.thm_rbda_asclog_multiview_completeness_and_index_ratio` proves from `Vibe.PotterHyperbolicAssociativeMesh` that every `n`-column schema (`n ≥ 2`) admits exactly `2ⁿ − 2` simultaneous nonempty proper key-subset views (`14` for `n = 4`, `62` for `n = 6`) with involutive key-value duality, exact `2ⁿ − 2` secondary index entry amplification (`2ⁿ − 1` total entries including primary tuples) relative to zero-index `AscLog`, and exact soundness of 1-wave masked `.cmp.` subset sweeps.
2. `Vibe.ReversibleBijectiveDBAndAscLog.thm_rbda_datalog_monotone_fixpoint_termination` proves constructively (finite Knaster-Tarski over `Finset α` without classical choice) that any monotone `AscLog` immediate-consequence operator bounded inside a finite Herbrand base `U` ascends monotonically, reaches its exact unique least fixed point within at most `|U|` rounds, and terminates cleanly when the semi-naive delta set becomes empty.
3. `Vibe.ReversibleBijectiveDBAndAscLog.thm_rbda_wakedb_sum3_tx_bijection_and_arbitrary_scrub` proves pointwise balanced-ternary `SUM₃` Abelian cancellation on 24-trit words, exact single-step coupled `(DBTable, WakeSink)` bijectivity, exact zero-drift arbitrary time-travel scrubbing `scrubToTick (stateAtTick db0 log a) log a b = stateAtTick db0 log b` for all `a, b`, and unconditional `{3,4,3,4}` outward cusp headroom `18^D ≤ cuspShell D` bridged to `Vibe.CuspGrowth`.
4. `Vibe.ReversibleBijectiveDBAndAscLog.thm_rbda_bijective_fsm_automatic_saga_rollback` proves universal automatic rollback `rollbackSaga (steps.take k) (runSaga (steps.take k) s0) = s0` from any mid-flight failure step `k` with zero hand-written compensating undo handlers across modular-register, swap, controlled-addition, and `SUM₃` micro-ops, paired with a formal proof that any non-injective overwrite collapses distinct pre-states and admits no general left-inverse undo handler.
5. `Vibe.ReversibleBijectiveDBAndAscLog.thm_rbda_congruence_closure_preserves_relational_denotation` proves that reflexive-symmetric-transitive closure (`Relation.EqvGen`), sound single merges, congruence merges across matching e-nodes, iterated union-find merges, and column-wise `AscLog` tuple canonicalization strictly preserve algebraic denotation with zero unsound merges.

### Tier B Benchmarked Systems Trade-Offs

On a sequential von Neumann CPU, a masked `.cmp.` scan over `N` packed 24-trit tuples executes `O(N)` instructions per view while a prebuilt secondary `BTreeMap` lookup executes `O(log N + k)` instructions. `AscLog` therefore trades sequential CPU scan time against `14×` (`4`-col) and `62×` (`6`-col) secondary index entry elimination (`10.33×` and `42.33×` logical storage bytes) and zero index-build latency (`10.81 ms` and `53.31 ms` saved at `N = 10,000`). On a parallel associative CAM substrate mapped onto `{3,4,3,4}`, every view sweep collapses to `1` parallel `.cmp.` wave (`O(log N)` hyperbolic broadcast-reduce hops, `8` round-trip hops at `B₄` for `N = 10,000`). Similarly, `WakeDB` still requires `O(T)` wake-record storage for `T` committed transactions as an unavoidable consequence of Landauer-Bennett reversibility, isolating that growth to constant `36`-byte reversible 24-trit deltas with symmetric `O(1)` single-step rewind and replay rather than `O(T · N)` full table snapshots.

### Tier C Open Hardware and Distributed Deployment Boundaries

This module does not prove physical CMOS or cryogenic routing below the `Ω(N^{1/3})` 3D Euclidean wire-length lower bound when embedding `{3,4,3,4}` into flat 3D silicon, does not claim thermodynamic heat dissipation below Landauer's `k_B T ln 2` bound for erased external state, and does not implement distributed network consensus, crash-recovery fsync durability, or multi-node locking protocols outside the deterministic algebraic state machine.

## 1. Index-Free Multi-View Associative Datalog

`AscLog` stores `4`-column (`6` trits per column, capacity `3⁶ = 729` per column) and `6`-column (`4` trits per column, capacity `3⁴ = 81` per column) tuples directly inside 24-slot signed ternary dock words (`[i8; 24]` in Rust, `Int8Array(24)` in TypeScript, `3²⁴ = 282,429,536,481` states per word). Every nonempty proper column subset mask `M ∈ {1 .. 2ⁿ − 2}` compiles to a 1-wave Potter `.cmp.` mask (`eq` on key columns, `dc` on value columns) with zero secondary indexes, zero `CREATE INDEX` declarations, and zero re-sorting.

| Schema | Tuples `N` | Views Exact | AscLog Secondary Indexes | B-Tree Secondary Indexes | AscLog Tuple Bytes | B-Tree Logical Bytes | Storage Byte Amplification | B-Tree Build (ms) | AscLog CPU Scan (µs) | B-Tree Lookup (µs) | Hyperbolic Round-Trip Hops |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 4-col (`6` trits) | `10,000` | `14 / 14` | `0` | `14` | `240,000` | `2,480,000` | `10.33×` | `10.808` | `633.96` | `6.71` | `8` |
| 6-col (`4` trits) | `10,000` | `62 / 62` | `0` | `62` | `240,000` | `10,160,000` | `42.33×` | `53.313` | `3,291.58` | `48.62` | `8` |

Both schemas match the multi-index `BTreeMap` baseline on `100%` of views (`3,807` total matches on 4-col and `15,622` total matches on 6-col) and pass an explicit mixed-operator `.cmp.` range audit exercising all `8` opcodes (`GE`, `LE`, `NE`, `LT`, `GT`, `EQ`, `DC`, `NIL`). Live TypeScript execution at `N = 1,000` matches Rust [results-smoke.json](../code/compute/physics/reversible-bijective-db-rust/results-smoke.json) identically (`380` and `1,537` total matches, `248,000` and `1,016,000` baseline logical bytes).

## 2. Semi-Naive Datalog and Congruence Closure

Packing directed graph edges, derived reachability pairs, triangle triples, and e-graph nodes `(op, arg0, arg1, eclass)` directly into 4-column 24-trit `AscLog` tuples enables recursive semi-naive Datalog fixed-point evaluation and `egglog`-style equality saturation with congruence closure:

- In Rust full mode (`120` nodes, `360` edges), semi-naive transitive closure converges in `12` rounds to `12,551` reachability facts (FNV-1a hash `27b3083994191033`) and `63` directed triangles (FNV-1a hash `9fd292061bbcdee9`), matching an independent naive full-relation reference evaluator bit for bit with verified fixed-point idempotence.
- On the smoke graph (`60` nodes, `150` edges), live TypeScript and Rust independently produce identical `3,137` reachability facts (`a3e0de393b06bd15`) and `30` triangles (`39f81fec4d21ebdf`) across `14` rounds.
- Under `egglog`-style algebraic rewriting (additive and multiplicative identity, zero absorption, commutativity) coupled with iterative congruence rebuilding, the benchmark e-graph collapses `19` initial classes into `8` canonical classes across `2` rounds (`11` merges), proving `7/7` nested equivalence targets with `0` congruence violations, `0` algebraic denotation violations, and verified post-convergence rebuild idempotence (`0` additional merges).

## 3. Bijective Time-Travel Database and Outward Cusp Wake Sink

`WakeDB` represents every `put`, `update`, `delete`, `edge_add`, and `edge_remove` mutation on a 24-trit slot as a balanced-ternary `SUM₃` delta `Δ = newWord ⊖₃ oldWord`, applying `oldWord ⊕₃ Δ` forward and `curWord ⊖₃ Δ` backward. Each committed transaction records its compact `36`-byte `WakeRecord` at a strictly unique outward `{3,4,3,4}` minimal coset representative in `W_L \ W(Γ₂₄)` (`≥ 18^D` capacity per depth).

| Benchmark Mode | Slots `N` | Transactions `T` | Cusp Max Depth | Observed Cusp Shell Counts | `2 B(c, c) = −2` and Unique | Scrub Stops Exact | Bit / Row Drift | Wake Bytes (`O(T)`) | Full Snapshot Bytes (`O(T · N)`) | Compression vs Snapshots | Overwrite Control Collisions |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Rust Full | `512` | `10,000` | `4` | `[1, 18, 330, 6034, 3618]` | `10,000 / 10,000` | `8 / 8` | `0 / 0` | `360,000` | `122,880,000` | `341.33×` | `7,084` |
| Rust Smoke and Live TS | `128` | `1,000` | `3` | `[1, 18, 330, 652]` | `1,000 / 1,000` | `7 / 7` | `0 / 0` | `36,000` | `3,072,000` | `85.33×` | `675` |

In Rust full mode (`1,783` puts, `3,489` updates, `1,521` deletes, `2,180` edge adds, `1,027` edge removes, `1.359 ms` commit time), the arbitrary non-monotone scrubbing tour `10,000 -> 4,132 -> 0 -> 7,890 -> 10,000 -> 137 -> 5,000 -> 0 -> 10,000` completes in `1.657 ms` with `0` bit drift, `0` row drift, and bit-identical FNV-1a hashes at all `8` stops (including `35552a73085c36ed` at tick `4,132`, `8b45964aba53869f` at tick `0`, `ec81717a8912b0dc` at tick `7,890`, and `99234284674bb766` at tick `10,000`). Live TypeScript matches Rust smoke FNV-1a hashes identically across all `7` scrub stops. On the identical `10,000`-transaction workload, an irreversible mutable-overwrite negative control suffers `7,084` destructive overwrite/delete collisions and cannot reconstruct prior states without external deltas or snapshots.

## 4. Reversible Workflow Sagas Without Hand-Written Undo Handlers

`BijectiveFSM` expresses a `6`-step distributed commerce and ledger workflow (`inventory_reserve -> warehouse_lock -> payment_auth -> escrow_hold -> ledger_transfer -> shipment_schedule`) over `8` balanced-ternary `6`-trit registers (`mod 729`) using strictly bijective primitive micro-ops (`add_mod`, `sum3_xor`, `swap_reg`, `ctrl_add_mod`, `bennett_tag`). Whenever a failure is injected after step `k ∈ {1..6}`, the runtime derives the exact inverse automatically by reversing the executed micro-op list and applying `invertMicroOp`, using `0` hand-written business compensating handlers:

- Rust full mode tests `500` deterministic orders across all `6` failure cutpoints (`3,000` live mid-flight rollbacks), achieving `3,000 / 3,000` bit-identical state restorations with `0` leaked locks, `0` residual Bennett ancilla trits, and `0` hand-written undo handlers.
- Live TypeScript and Rust smoke independently test `64` orders across all `6` cutpoints (`384 / 384` exact rollbacks, `0` leaked locks, `0` residual ancilla).
- The non-injective overwrite negative control (unconditionally zeroing escrow across `16` distinct initial escrow balances) exhibits `15` state collisions, confirming empirically the obstruction proved in `thm_rbda_bijective_fsm_automatic_saga_rollback`.

## 5. Verification Gates and Negative-Control Mutants

Running [reversible-bijective-db-and-asclog.ts](../test/verify/reversible-bijective-db-and-asclog.ts) passes all `6/6` fail-closed gates (`RBDA-1` through `RBDA-6`) in `101.8 ms` (`125.6 MB` RSS, well inside the `< 12 s` and `< 256 MB` budgets). Gate `RBDA-5` verifies exact `5/5` set equality of non-private Lean theorems against the five headlines above with zero forbidden tokens or private leaks. Gate `RBDA-6` kills `10/10` live perturbed-computation in-memory mutants via `runMutantSuite` with `0` survivors (`RBDA-M1` skipped 4-col view mask, `RBDA-M2` dropped 6-col `.cmp.` key column, `RBDA-M3` premature Datalog termination before fixed point, `RBDA-M4` skipped e-graph congruence merging, `RBDA-M5` unsound `union(0, 1)` constant merge, `RBDA-M6` corrupted `SUM₃` delta trit at tick `10`, `RBDA-M7` omitted `rewindTo` subtraction, `RBDA-M8` off-hyperboloid `{3,4,3,4}` cusp center perturbation, `RBDA-M9` omitted inverse micro-op in `BijectiveFSM`, and `RBDA-M10` destructive escrow overwrite in place of algebraic inversion).
