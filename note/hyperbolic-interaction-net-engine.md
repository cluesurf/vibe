# Reversible Hyperbolic Interaction Nets on `{3,4,3,4}`

Interaction combinators and optimal lambda-calculus reducers eliminate global synchronization bottlenecks by firing pairwise vertex-disjoint principal-port active pairs in parallel, yet standard flat memory layouts suffer three structural bottlenecks as dynamic redex graphs grow: flat `ℤ²` and `ℤ³` grids force `Ω(N^{1/2})` and `Ω(N^{1/3})` worst-case wire dilation across bypassed annihilations, irreversible erasure rules (`ERA`, `CON ⋈ CON`, `OP2`, `SWI`) destroy local history without a boundary entropy sink, and tree-only hyperbolic subgroups (`⟨S₆⟩`) cannot embed the `K_{2,2}` 4-cycles spawned by `CON ⋈ DUP` and `DUP(L₁) ⋈ SUP(L₂)` commutations at unit dilation.

This dossier documents the complete reusable TypeScript engine ([code/compute/hyperbolic-interaction-net.ts](../code/compute/hyperbolic-interaction-net.ts)), zero-dependency multi-threaded Rust parallel reducer ([code/compute/physics/hyperbolic-interaction-net-rust/](../code/compute/physics/hyperbolic-interaction-net-rust/)), five constructive Lean `4.35.0` headline theorems ([code/proof/Vibe/ReversibleInteractionNets3434.lean](../code/proof/Vibe/ReversibleInteractionNets3434.lean)), and fail-closed 8-gate verifier ([test/verify/hyperbolic-interaction-net-engine.ts](../test/verify/hyperbolic-interaction-net-engine.ts), `8/8` gates, `10/10` perturbed-computation mutants killed).

## Typed Half-Edge Engine and Optimal Lambda Reduction

`HyperbolicInteractionNet` implements a typed half-edge port-map interaction net over twelve agent classes: `FREE` interface ports, `CON` (`LAM`/`APP`), labeled `DUP(L)` and `SUP(L)` fans, `ERA` erasers, `REF(fnId)` lazy supercombinator references, exact integer `NUM(bigint)`, curried binary operators `OP2(add | sub | mul | mod3)`, numeric branch switches `SWI`, algebraic constructors `CTOR(tag, arity)`, and qutrit ZX spiders `ZX_Z(phase9)` and `ZX_X(phase9)`.

Every agent carries exactly one principal port (`port 0`). Consequently, every active pair `(u, v)` joined at `u.0 ↔ v.0` is automatically vertex-disjoint from every other active pair in the net. Compiling lambda abstractions assigns fresh distinct `DUP(L)` labels across variable fan-out trees and eta-lifts recursive `REF` branch steps onto auxiliary ports (`SWI` branch pair port `2` or `APP` argument port `1`), so unused branches annihilate in one `ERA ⋈ REF` step without unfolding. This guarantees both strong normalization and exact step-count invariance across `FIFO`, `LIFO`, `MinId`, `MaxId`, deterministic `SplitMix64` shuffles, and maximal conflict-free parallel waves.

Measured cross-language confluence parity between the TypeScript engine (`9` strategies per program) and the Rust release binary (`24` schedules per program including `16` deterministic shuffles and `1, 2, 4, 8` parallel worker threads in [results-full.json](../code/compute/physics/hyperbolic-interaction-net-rust/results-full.json)) confirms identical canonical normal forms and identical exact step counts across every benchmark:

```text
Program                Decoded Output   Exact Steps   Schedules Checked   Canonical & Step Parity
Church 2^2             4                14            24 (Rust) / 9 (TS)  100% exact
Church 2^3             8                26            24 (Rust) / 9 (TS)  100% exact
Church 3^2             9                19            24 (Rust) / 9 (TS)  100% exact
Scott fact(5)          120              3,185         24 (Rust) / 9 (TS)  100% exact
factNum(7)             5,040            89            9 (TS)              100% exact
listMap + listFoldAdd  35               218           9 (TS)              100% exact
treeSum(6, 0)          2,016            1,581         9 (TS)              100% exact
treeSum(14, 0)         134,209,536      409,581       1/2/4/8T + FIFO     100% exact
```

## Dynamic `{3,4,3,4}` Coordinates and `60` Commuting-Facet Squares

Every 24-cell dock in `{3,4,3,4}` carries `24` `D₄` facet reflections `F_a ∈ O⁺(4,1; ℤ)` preserving the Lorentz form `2 B(x, y) = 2 (x₀ y₀ + x₁ y₁ + x₂ y₂ + x₃ y₃ − x₄ y₄)`, with cell centers satisfying `2 B(c, c) = −2` and 1-hop facet neighbors satisfying `2 B(u, v) = −6`. Removing the `6` cusp-layer facets `L = {0, 1, 4, 5, 8, 9}` leaves `18` downward cusp generators (`DOWNWARD_CUSP_18`) partitioned symmetrically as `6 + 6 + 6` across the three pairwise disjoint inscribed 16-cell banks.

Tree spawning (`REF` unfolding, `ERA` splits, `CTOR` fields) allocates child agents at exact 1-hop dilation along free non-backtracking downward generators inside the parent's bank subgroup `⟨S₆⟩`. However, `⟨S₆⟩` has `0` intra-bank commuting pairs and girth `∞` (a 6-regular tree). Any injective embedding of a `K_{2,2}` 4-cycle into a tree has cycle perimeter at least `6` and maximum edge dilation at least `2`. To avoid this tree obstruction cleanly, every dynamic `CON ⋈ DUP` or `DUP(L₁) ⋈ SUP(L₂)` commutation rewrite allocates its four spawned agents directly onto one of the `60` native cross-frame commuting-facet squares `(g, g F_a, g F_b, g F_a F_b = g F_b F_a)` strictly inside `DOWNWARD_CUSP_18` (`r_a · r_b = 1`, `bank(a) ≠ bank(b)`), achieving exact 1-hop dilation (`2 B = −6`) on all four internal `K_{2,2}` edges. General bypassed wires created by `CON ⋈ CON` or `DUP ⋈ DUP` annihilations route directly by zero-table Cartier-Foata geodesic shortening `dist(w₁, w₂) = |reduceCartierFoata(w₁⁻¹ w₂)|`.

Measured Rust dynamic allocation and rewrite scaling in exact `i128` `O⁺(4,1; ℤ)` arithmetic ([results-full.json](../code/compute/physics/hyperbolic-interaction-net-rust/results-full.json)) up to `N = 50,000` allocated agents on a synthetic dynamic tree + `K_{2,2}` + fixed-ratio (`~10.6%`, `N/8` edges at every scale) bypass topology demonstrates exact unit `K_{2,2}` internal dilation and strong logarithmic-versus-polynomial wire separation against both an anchor-local nearest-free-site `DynamicFlatGrid2` / `DynamicFlatGrid3` allocator and an origin-centered BFS-spiral baseline:

```text
Scale N   K_{2,2} Sq   Bypass %   {3,4,3,4} Mean/Max   Z^2 Local Mean/Max   Z^3 Local Mean/Max   Z^2 BFS Mean/Max     Z^3 BFS Mean/Max
200       11           10.64%     1.57 / 9             3.70 / 19 (2.36x)    1.97 / 10 (1.25x)    7.03 / 18 (4.48x)    4.86 / 9 (3.09x)
1,000     55           10.60%     1.90 / 14            7.44 / 39 (3.92x)    3.01 / 19 (1.59x)    15.48 / 44 (8.17x)   7.87 / 18 (4.15x)
10,000    555          10.59%     2.36 / 20            23.55 / 142 (9.97x)  6.15 / 42 (2.60x)    48.95 / 140 (20.72x) 16.29 / 38 (6.90x)
50,000    2,777        10.59%     2.67 / 25            52.07 / 315 (19.49x) 10.31 / 68 (3.86x)   108.96 / 316 (40.78x) 27.53 / 66 (10.31x)
```

At `N = 50,000`, 100% of all `50,000` allocated cells satisfy `2 B(c, c) = −2` and 100% of all `2,777` dynamic `K_{2,2}` commuting squares satisfy exact 1-hop internal dilation (`2 B(u, v) = −6`, `F_a F_b c = F_b F_a c`, zero sampling). Against the anchor-local nearest-free-site flat allocator, `{3,4,3,4}` achieves `19.49×` lower mean wire dilation than `ℤ²` (`12.60×` lower max) and `3.86×` lower mean wire dilation than `ℤ³` (`2.72×` lower max). Against the BFS-spiral baseline, `{3,4,3,4}` achieves `40.78×` lower mean wire dilation than `ℤ²` (`12.64×` lower max) and `10.31×` lower mean wire dilation than `ℤ³` (`2.64×` lower max).

## Multi-Threaded Mutex-Free Parallel Wave Execution

The Rust crate executes maximal conflict-free redex waves across `1, 2, 4, 8` worker threads using `std::thread::scope`, chunked `AtomicUsize` work stealing, reusable O(1) generation-stamped conflict masks, incremental O(|wave|) frontier tracking, and per-thread slab arenas with wave-barrier commit that recycle destroyed node IDs without mutexes, garbage collection, or `unsafe` blocks. Self-wired identity abstractions (`λx. x`) are handled directly inside the parallel wave alongside standard `CON`, `DUP`, `ERA`, `REF`, `NUM`, `OP2`, and `SWI` rules.

Measured parallel `treeSum(14, 0)` fold performance (`16,384` leaves, `409,581` exact interactions, sum `= 134,209,536`, `0` leaked nodes with `final_live_nodes = 2`, total `--mode full` runtime `802.5 ms`):

```text
Threads   Steps     Waves   Peak Live Nodes   Final Live   Wall Time (ms)   Throughput (int/s)
1         409,581   185     245,760           2            99.74            4,106,610
2         409,581   180     214,758           2            85.87            4,769,583
4         409,581   179     204,569           2            79.49            5,152,613
8         409,581   180     204,600           2            81.65            5,016,102
```

All four thread counts and the sequential `FIFO` baseline produce byte-identical canonical normal forms and identical exact step count `409,581`.

## Coupled Reversible `(Net, WakeSink)` Engine

To embed irreversible interaction-net rewrites inside a bijective dynamical evolution without erasing state, the coupled engine pairs the live graph with an outward cusp wake sink occupying disjoint Bank-2 non-backtracking Coxeter words (`≥ 18^D` available cusp cells per radial shell, with Cartier-Foata Cheeger boundary ratio `N_R / ∑_{j ≤ R} N_j > 17/18` certified across `R = 1..12`). On every rewrite step, the engine records a minimal `WakeRecord` carrying the two destroyed agents, created node IDs, modified external neighbor pointers, allocator counters, and a uniquely allocated outward cusp coordinate `sinkWord` with exact hyperboloid vector `2 B(c, c) = −2`.

Calling `rewindStep()` or `rewindAll()` pops records in reverse order and restores 100% bit-for-bit graph topology, port pointers, `DUP` labels, integer payloads, allocator state, and `O⁺(4,1; ℤ)` coordinates. Across all `5` TypeScript workloads (`1,475` total steps plus every one of the `14` intermediate checkpoints of Church `2² = 4`) and all `4` Rust workloads (`9,606` total steps including `Scott fact(5)` and `treeSum(8, 0)`), forward execution followed by `rewindAll()` produces `0` bit, port, or coordinate mismatches.

## Exact `ℤ[ζ₉][1/6]` Qutrit ZX-Interaction-Net and `D₄` Dock Embedding

Both TypeScript (`BigInt`) and Rust (`i128`) implement exact 6-tuple integer arithmetic in `ℤ[ζ₉][1/6]` modulo `Φ₉(ζ) = ζ⁶ + ζ³ + 1` with zero floating-point operations. Representing the unitary qutrit Hadamard `H̃₃` via `−i / √3 = −(2 ζ³ + 1) / 3 ∈ ℤ[ζ₉][1/6]` and the non-Clifford gate `T₃ = Z₃(1) = diag(1, ζ, ζ⁻¹)`, both engines verify exact matrix equality for:

1. Qutrit Hadamard unitarity `H̃₃ H̃₃† = H̃₃† H̃₃ = I₃`,
2. Exact additive Z-spider and X-spider fusion `Z(k₁) ∘ Z(k₂) = Z(k₁ + k₂ mod 9)` across single and parallel connecting wires,
3. Exact Hadamard color-change `H̃₃^{⊗n} Z(k) (H̃₃†)^{⊗m} = X(k)`,
4. Exact qutrit `CON ⋈ DUP` bialgebra `Δ_Z ∘ μ_X = (μ_X ⊗ μ_X) ∘ SWAP_{23} ∘ (Δ_Z ⊗ Δ_Z)`,
5. Exact 3-wire qutrit Hopf disconnection `μ_X^{(3)} ∘ Δ_Z^{(3)} = |0⟩(⟨0| + ⟨1| + ⟨2|)` contrasted sharply against the 2-wire qutrit control `μ_X^{(2)} ∘ Δ_Z^{(2)} = C` (rank-3 charge conjugation `|a⟩ ↦ |−a mod 3⟩`, proving qubit 2-wire Hopf fails on qutrits),
6. Exact non-Clifford identities `T₃³ = Z₃`, `T₃⁹ = I₃`, explicit target-wire non-commutativity `[I₃ ⊗ T₃, CNOT₃] ≠ 0`, and the genuinely entangling target-wire 2-qutrit phase gadget `G(k) = CNOT₃ (I₃ ⊗ T₃^k) CNOT₃²` acting diagonally as `G(k) |a, b⟩ = (T₃^k)_{(b − a) mod 3} |a, b⟩` (verified non-factorizable as `A ⊗ B` via the non-vanishing 2×2 minor `G(1)|0,0⟩ · G(1)|1,2⟩ = ζ ≠ ζ⁻² = G(1)|0,2⟩ · G(1)|1,0⟩`), with exact entangling fusion `G(1) G(2) = G(3)` and exact 9-fold cancellation `G(1) G(2) G(6) = I₉`,
7. Collision-free 24-port `D₄` dock embedding routing `8` three-port agents across the exact `24 = 8 + 8 + 8` inscribed 16-cell bank partition (`0` slot collisions, `0` intra-bank commuting root pairs).

## Formal Lean `4.35.0` Theorems and Scope Tiers

[code/proof/Vibe/ReversibleInteractionNets3434.lean](../code/proof/Vibe/ReversibleInteractionNets3434.lean) formalizes five unconditional Grade-A headline theorems with zero `sorry`, zero custom axioms, zero `native_decide`, and zero `Classical` imports:

1. `thm_rin_typed_half_edge_full_diamond_and_church_rosser`,
2. `thm_rin_commuting_square_k22_and_three_bank_embedding`,
3. `thm_rin_reversible_wake_bijection_and_multistep_rewind`,
4. `thm_rin_qutrit_zx_spider_algebra_over_ninth`,
5. `thm_rin_optimal_beta_duplication_and_lockfree_wave_equivalence`.

The claims separate cleanly into three explicit tiers:

- Tier A (Machine-checked Lean 4 theorems and exact integer/cyclotomic identities): half-edge strong confluence and step invariance, `60` downward `W(Γ₂₄)` cross-frame commuting squares versus `0` inside `⟨S₆⟩`, `> 17/18` cusp-shell Cheeger floor, bijective `(Net, WakeSink)` forward/rewind maps, and exact `ℤ[ζ₉][1/6]` qutrit ZX spider, bialgebra, 3-wire Hopf, and `T₃` laws.
- Tier B (Deterministic TypeScript and multi-threaded Rust software benchmarks): `409,581`-step depth-14 parallel tree fold parity across `1/2/4/8` threads (`5.15M` interactions/s), synthetic dynamic tree + `K_{2,2}` + `10.6%` bypass `N = 50,000` `{3,4,3,4}` wire dilation (`2.67`) versus anchor-local `ℤ²` (`52.07`, `19.49×`) and `ℤ³` (`10.31`, `3.86×`) and BFS-spiral `ℤ²` (`108.96`, `40.78×`) and `ℤ³` (`27.53`, `10.31×`), full `rewindAll()` restoration across `9,606` Rust and `1,475` TS steps, and `10/10` killed perturbed-computation mutants.
- Tier C (Explicit boundaries outside scope): physical 3D silicon layout of a hyperbolic graph still obeys the unavoidable Euclidean `Ω(N^{1/3})` wire-length lower bound and requires optical or high-radix switching fabrics rather than planar traces, linear sequential history export does not yield an `O(T)` time advantage over a 1D Euclidean tape (the hyperbolic advantage is isolated strictly to `> 17/18` parallel boundary cooling flux, `O(log N)` dynamic wire dilation, and `60` native commuting squares per 24-cell), and direct compilation of arbitrary untyped interaction nets into the bare microscopic 8-layer beat `U` remains separate.
