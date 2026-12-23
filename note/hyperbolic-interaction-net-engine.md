# Reversible Hyperbolic Interaction Nets on $`\{3,4,3,4\}`$

Interaction combinators and optimal lambda-calculus reducers eliminate global synchronization bottlenecks by firing pairwise vertex-disjoint principal-port active pairs in parallel, yet standard flat memory layouts suffer three structural bottlenecks as dynamic redex graphs grow: flat $`\mathbb{Z}^2`$ and $`\mathbb{Z}^3`$ grids force $`\Omega(N^{1/2})`$ and $`\Omega(N^{1/3})`$ worst-case wire dilation across bypassed annihilations, irreversible erasure rules (`ERA`, $`CON \bowtie CON`$, `OP2`, `SWI`) destroy local history without a boundary entropy sink, and tree-only hyperbolic subgroups ($`\langle S_6\rangle`$) cannot embed the $`K_{2,2}`$ 4-cycles spawned by $`CON \bowtie DUP`$ and $`DUP(L_1) \bowtie SUP(L_2)`$ commutations at unit dilation.

This dossier documents the complete reusable TypeScript engine ([code/compute/hyperbolic-interaction-net.ts](../code/compute/hyperbolic-interaction-net.ts)), zero-dependency multi-threaded Rust parallel reducer ([code/compute/physics/hyperbolic-interaction-net-rust/](../code/compute/physics/hyperbolic-interaction-net-rust/)), five constructive Lean `4.35.0` headline theorems ([code/proof/Vibe/ReversibleInteractionNets3434.lean](../code/proof/Vibe/ReversibleInteractionNets3434.lean)), and fail-closed 8-gate verifier ([test/verify/hyperbolic-interaction-net-engine.ts](../test/verify/hyperbolic-interaction-net-engine.ts), 8/8 gates, 10/10 perturbed-computation mutants killed).

## Typed Half-Edge Engine and Optimal Lambda Reduction

`HyperbolicInteractionNet` implements a typed half-edge port-map interaction net over twelve agent classes: `FREE` interface ports, `CON` (`LAM`/`APP`), labeled `DUP(L)` and `SUP(L)` fans, `ERA` erasers, `REF(fnId)` lazy supercombinator references, exact integer `NUM(bigint)`, curried binary operators `OP2(add | sub | mul | mod3)`, numeric branch switches `SWI`, algebraic constructors `CTOR(tag, arity)`, and qutrit ZX spiders $`ZX_Z(phase9)`$ and $`ZX_X(phase9)`$.

Every agent carries exactly one principal port (`port 0`). Consequently, every active pair `(u, v)` joined at $`u.0 \leftrightarrow v.0`$ is automatically vertex-disjoint from every other active pair in the net. Compiling lambda abstractions assigns fresh distinct `DUP(L)` labels across variable fan-out trees and eta-lifts recursive `REF` branch steps onto auxiliary ports (`SWI` branch pair port 2 or `APP` argument port 1), so unused branches annihilate in one $`ERA \bowtie REF`$ step without unfolding. This guarantees both strong normalization and exact step-count invariance across `FIFO`, `LIFO`, `MinId`, `MaxId`, deterministic `SplitMix64` shuffles, and maximal conflict-free parallel waves.

Measured cross-language confluence parity between the TypeScript engine (9 strategies per program) and the Rust release binary (24 schedules per program including 16 deterministic shuffles and $`1, 2, 4, 8`$ parallel worker threads in [results-full.json](../code/compute/physics/hyperbolic-interaction-net-rust/results-full.json)) confirms identical canonical normal forms and identical exact step counts across every benchmark:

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

## Dynamic $`\{3,4,3,4\}`$ Coordinates and 60 Commuting-Facet Squares

Every 24-cell dock in $`\{3,4,3,4\}`$ carries 24 $`D_4`$ facet reflections $`F_a \in O^+(4,1; \mathbb{Z})`$ preserving the Lorentz form $`2 B(x, y) = 2 (x_0 y_0 + x_1 y_1 + x_2 y_2 + x_3 y_3 - x_4 y_4)`$, with cell centers satisfying $`2 B(c, c) = -2`$ and 1-hop facet neighbors satisfying $`2 B(u, v) = -6`$. Removing the 6 cusp-layer facets $`L = \{0, 1, 4, 5, 8, 9\}`$ leaves 18 downward cusp generators ($`DOWNWARD_{\mathrm{CUSP},18}`$) partitioned symmetrically as `6 + 6 + 6` across the three pairwise disjoint inscribed 16-cell banks.

Tree spawning (`REF` unfolding, `ERA` splits, `CTOR` fields) allocates child agents at exact 1-hop dilation along free non-backtracking downward generators inside the parent's bank subgroup $`\langle S_6\rangle`$. However, $`\langle S_6\rangle`$ has 0 intra-bank commuting pairs and girth $`\infty`$ (a 6-regular tree). Any injective embedding of a $`K_{2,2}`$ 4-cycle into a tree has cycle perimeter at least 6 and maximum edge dilation at least 2. To avoid this tree obstruction cleanly, every dynamic $`CON \bowtie DUP`$ or $`DUP(L_1) \bowtie SUP(L_2)`$ commutation rewrite allocates its four spawned agents directly onto one of the 60 native cross-frame commuting-facet squares $`(g, g F_a, g F_b, g F_a F_b = g F_b F_a)`$ strictly inside $`DOWNWARD_{\mathrm{CUSP},18}`$ ($`r_a \cdot r_b = 1`$, $`bank(a) \neq bank(b)`$), achieving exact 1-hop dilation ($`2 B = -6`$) on all four internal $`K_{2,2}`$ edges. General bypassed wires created by $`CON \bowtie CON`$ or $`DUP \bowtie DUP`$ annihilations route directly by zero-table Cartier-Foata geodesic shortening $`dist(w_1, w_2) = |reduceCartierFoata(w_1^{-1} w_2)|`$.

Measured Rust dynamic allocation and rewrite scaling in exact `i128` $`O^+(4,1; \mathbb{Z})`$ arithmetic ([results-full.json](../code/compute/physics/hyperbolic-interaction-net-rust/results-full.json)) up to $`N = 50{,}000`$ allocated agents on a synthetic dynamic tree + $`K_{2,2}`$ + fixed-ratio (`~10.6%`, $`N/8`$ edges at every scale) bypass topology demonstrates exact unit $`K_{2,2}`$ internal dilation and strong logarithmic-versus-polynomial wire separation against both an anchor-local nearest-free-site `DynamicFlatGrid2` / `DynamicFlatGrid3` allocator and an origin-centered BFS-spiral baseline:

```text
Scale N   K_{2,2} Sq   Bypass %   {3,4,3,4} Mean/Max   Z^2 Local Mean/Max   Z^3 Local Mean/Max   Z^2 BFS Mean/Max     Z^3 BFS Mean/Max
200       11           10.64%     1.57 / 9             3.70 / 19 (2.36x)    1.97 / 10 (1.25x)    7.03 / 18 (4.48x)    4.86 / 9 (3.09x)
1,000     55           10.60%     1.90 / 14            7.44 / 39 (3.92x)    3.01 / 19 (1.59x)    15.48 / 44 (8.17x)   7.87 / 18 (4.15x)
10,000    555          10.59%     2.36 / 20            23.55 / 142 (9.97x)  6.15 / 42 (2.60x)    48.95 / 140 (20.72x) 16.29 / 38 (6.90x)
50,000    2,777        10.59%     2.67 / 25            52.07 / 315 (19.49x) 10.31 / 68 (3.86x)   108.96 / 316 (40.78x) 27.53 / 66 (10.31x)
```

At $`N = 50{,}000`$, 100% of all 50,000 allocated cells satisfy $`2 B(c, c) = -2`$ and 100% of all 2,777 dynamic $`K_{2,2}`$ commuting squares satisfy exact 1-hop internal dilation ($`2 B(u, v) = -6`$, $`F_a F_b c = F_b F_a c`$, zero sampling). Against the anchor-local nearest-free-site flat allocator, $`\{3,4,3,4\}`$ achieves $`19.49\times`$ lower mean wire dilation than $`\mathbb{Z}^2`$ ($`12.60\times`$ lower max) and $`3.86\times`$ lower mean wire dilation than $`\mathbb{Z}^3`$ ($`2.72\times`$ lower max). Against the BFS-spiral baseline, $`\{3,4,3,4\}`$ achieves $`40.78\times`$ lower mean wire dilation than $`\mathbb{Z}^2`$ ($`12.64\times`$ lower max) and $`10.31\times`$ lower mean wire dilation than $`\mathbb{Z}^3`$ ($`2.64\times`$ lower max).

## Multi-Threaded Mutex-Free Parallel Wave Execution

The Rust crate executes maximal conflict-free redex waves across $`1, 2, 4, 8`$ worker threads using `std::thread::scope`, chunked `AtomicUsize` work stealing, reusable O(1) generation-stamped conflict masks, incremental O(|wave|) frontier tracking, and per-thread slab arenas with wave-barrier commit that recycle destroyed node IDs without mutexes, garbage collection, or `unsafe` blocks. Self-wired identity abstractions ($`\lambda x. x`$) are handled directly inside the parallel wave alongside standard `CON`, `DUP`, `ERA`, `REF`, `NUM`, `OP2`, and `SWI` rules.

Measured parallel `treeSum(14, 0)` fold performance (16,384 leaves, 409,581 exact interactions, sum $`= 134{,}209{,}536`$, 0 leaked nodes with `final_live_nodes = 2`, total `--mode full` runtime $`802.5\,\mathrm{ms}`$):

```text
Threads   Steps     Waves   Peak Live Nodes   Final Live   Wall Time (ms)   Throughput (int/s)
1         409,581   185     245,760           2            99.74            4,106,610
2         409,581   180     214,758           2            85.87            4,769,583
4         409,581   179     204,569           2            79.49            5,152,613
8         409,581   180     204,600           2            81.65            5,016,102
```

All four thread counts and the sequential `FIFO` baseline produce byte-identical canonical normal forms and identical exact step count 409,581.

## Coupled Reversible `(Net, WakeSink)` Engine

To embed irreversible interaction-net rewrites inside a bijective dynamical evolution without erasing state, the coupled engine pairs the live graph with an outward cusp wake sink occupying disjoint Bank-2 non-backtracking Coxeter words ($`\ge 18^D`$ available cusp cells per radial shell, with Cartier-Foata Cheeger boundary ratio $`N_R / \sum_{j \le R} N_j > 17/18`$ certified across $`R = 1\text{–}12`$). On every rewrite step, the engine records a minimal `WakeRecord` carrying the two destroyed agents, created node IDs, modified external neighbor pointers, allocator counters, and a uniquely allocated outward cusp coordinate `sinkWord` with exact hyperboloid vector $`2 B(c, c) = -2`$.

Calling `rewindStep()` or `rewindAll()` pops records in reverse order and restores 100% bit-for-bit graph topology, port pointers, `DUP` labels, integer payloads, allocator state, and $`O^+(4,1; \mathbb{Z})`$ coordinates. Across all 5 TypeScript workloads (1,475 total steps plus every one of the 14 intermediate checkpoints of Church $`2^2 = 4`$) and all 4 Rust workloads (9,606 total steps including `Scott fact(5)` and `treeSum(8, 0)`), forward execution followed by `rewindAll()` produces 0 bit, port, or coordinate mismatches.

## Exact $`\mathbb{Z}[\zeta_9][1/6]`$ Qutrit ZX-Interaction-Net and $`D_4`$ Dock Embedding

Both TypeScript (`BigInt`) and Rust (`i128`) implement exact 6-tuple integer arithmetic in $`\mathbb{Z}[\zeta_9][1/6]`$ modulo $`\Phi_9(\zeta) = \zeta^6 + \zeta^3 + 1`$ with zero floating-point operations. Representing the unitary qutrit Hadamard $`\tilde{H}_3`$ via $`-i / \sqrt{3} = -(2 \zeta^3 + 1) / 3 \in \mathbb{Z}[\zeta_9][1/6]`$ and the non-Clifford gate $`T_3 = Z_3(1) = \mathrm{diag}(1, \zeta, \zeta^{-1})`$, both engines verify exact matrix equality for:

1. Qutrit Hadamard unitarity $`\tilde{H}_3 \tilde{H}_3^{\dagger} = \tilde{H}_3^{\dagger} \tilde{H}_3 = I_3`$,
2. Exact additive Z-spider and X-spider fusion $`Z(k_1) \circ Z(k_2) = Z(k_1 + k_2 mod 9)`$ across single and parallel connecting wires,
3. Exact Hadamard color-change $`\tilde{H}_3^{\otimes n} Z(k) (\tilde{H}_3^{\dagger})^{\otimes m} = X(k)`$,
4. Exact qutrit $`CON \bowtie DUP`$ bialgebra $`\Delta_Z \circ \mu_X = (\mu_X \otimes \mu_X) \circ SWAP_{23} \circ (\Delta_Z \otimes \Delta_Z)`$,
5. Exact 3-wire qutrit Hopf disconnection $`\mu_X^{(3)} \circ \Delta_Z^{(3)} = |0\rangle(\langle0| + \langle1| + \langle2|)`$ contrasted sharply against the 2-wire qutrit control $`\mu_X^{(2)} \circ \Delta_Z^{(2)} = C`$ (rank-3 charge conjugation $`|a\rangle \mapsto |-a mod 3\rangle`$, proving qubit 2-wire Hopf fails on qutrits),
6. Exact non-Clifford identities $`T_3^3 = Z_3`$, $`T_3^9 = I_3`$, explicit target-wire non-commutativity $`[I_3 \otimes T_3, CNOT_3] \neq 0`$, and the genuinely entangling target-wire 2-qutrit phase gadget $`G(k) = CNOT_3 (I_3 \otimes T_3^k) CNOT_3^2`$ acting diagonally as $`G(k) |a, b\rangle = (T_3^k)_{(b - a) mod 3} |a, b\rangle`$ (verified non-factorizable as $`A \otimes B`$ via the non-vanishing 2×2 minor $`G(1)|0,0\rangle \cdot G(1)|1,2\rangle = \zeta \neq \zeta^{-2} = G(1)|0,2\rangle \cdot G(1)|1,0\rangle`$), with exact entangling fusion $`G(1) G(2) = G(3)`$ and exact 9-fold cancellation $`G(1) G(2) G(6) = I_9`$,
7. Collision-free 24-port $`D_4`$ dock embedding routing 8 three-port agents across the exact $`24 = 8 + 8 + 8`$ inscribed 16-cell bank partition (0 slot collisions, 0 intra-bank commuting root pairs).

## Formal Lean `4.35.0` Theorems and Scope Tiers

[code/proof/Vibe/ReversibleInteractionNets3434.lean](../code/proof/Vibe/ReversibleInteractionNets3434.lean) formalizes five unconditional Grade-A headline theorems with zero `sorry`, zero custom axioms, zero `native_decide`, and zero `Classical` imports:

1. `thm_rin_typed_half_edge_full_diamond_and_church_rosser`,
2. `thm_rin_commuting_square_k22_and_three_bank_embedding`,
3. `thm_rin_reversible_wake_bijection_and_multistep_rewind`,
4. `thm_rin_qutrit_zx_spider_algebra_over_ninth`,
5. `thm_rin_optimal_beta_duplication_and_lockfree_wave_equivalence`.

The claims separate cleanly into three explicit tiers:

- Tier A (Machine-checked Lean 4 theorems and exact integer/cyclotomic identities): half-edge strong confluence and step invariance, 60 downward $`W(\Gamma_{24})`$ cross-frame commuting squares versus 0 inside $`\langle S_6\rangle`$, $`> 17/18`$ cusp-shell Cheeger floor, bijective `(Net, WakeSink)` forward/rewind maps, and exact $`\mathbb{Z}[\zeta_9][1/6]`$ qutrit ZX spider, bialgebra, 3-wire Hopf, and $`T_3`$ laws.
- Tier B (Deterministic TypeScript and multi-threaded Rust software benchmarks): 409,581-step depth-14 parallel tree fold parity across `1/2/4/8` threads (`5.15M` interactions/s), synthetic dynamic tree + $`K_{2,2}`$ + 10.6% bypass $`N = 50{,}000`$ $`\{3,4,3,4\}`$ wire dilation (2.67) versus anchor-local $`\mathbb{Z}^2`$ (52.07, $`19.49\times`$) and $`\mathbb{Z}^3`$ (10.31, $`3.86\times`$) and BFS-spiral $`\mathbb{Z}^2`$ (108.96, $`40.78\times`$) and $`\mathbb{Z}^3`$ (27.53, $`10.31\times`$), full `rewindAll()` restoration across 9,606 Rust and 1,475 TS steps, and 10/10 killed perturbed-computation mutants.
- Tier C (Explicit boundaries outside scope): physical 3D silicon layout of a hyperbolic graph still obeys the unavoidable Euclidean $`\Omega(N^{1/3})`$ wire-length lower bound and requires optical or high-radix switching fabrics rather than planar traces, linear sequential history export does not yield an $`O(T)`$ time advantage over a 1D Euclidean tape (the hyperbolic advantage is isolated strictly to $`> 17/18`$ parallel boundary cooling flux, $`O(\log N)`$ dynamic wire dilation, and 60 native commuting squares per 24-cell), and direct compilation of arbitrary untyped interaction nets into the bare microscopic 8-layer beat $`U`$ remains separate.
