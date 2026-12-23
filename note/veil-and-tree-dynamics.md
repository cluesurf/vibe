# Veil and Tree Dynamics on the 24-Cell

This dossier documents seven finite formal and computational audits combining 24-cell / $`D_4`$ balanced-dipole lattice models (Audits 3A and 3B, plus balanced-dipole encodings in Audit 1) with standalone discrete counterfactual, 2D sheet, multi-objective, and `Fin 4` scope models (Audits 2, 4, 5, 6, and 7). Every calculation is strictly deterministic with zero pseudo-random generators, cross-checked across Lean `4.35.0` (`code/proof/Vibe/VeilAndTreeDynamics.lean`), curated Rust (`code/compute/physics/veil-and-tree-dynamics-rust`), TypeScript verification (`test/verify/veil-and-tree-dynamics.ts`), and the offline browser workbench (`view/veil-and-tree-dynamics-lab.html`). The full-mode Rust audit payload ($`schema_{\mathrm{version}} = veil-and-tree-dynamics-v1`$) produces canonical fingerprint $`payload_{\mathrm{sha256}} = e4114a827a3b0bcf2c1c636c8bca913a8e24244ef182c1da6a3b52a90f915290`$ with `all_checks_passed = true`.

## 1. Epistemic Scope and Open Boundaries

Every theorem and audit separates certified discrete combinatorics, reversible lattice circuits, and stylized finite specifications from translation-invariant QCA synthesis, physical open-system stability, quantum state purification, and phenomenal subjectivity.

| Component | Lean `4.35.0` Scope | Rust + TS Computational Scope | Explicit Open Boundary |
| --- | --- | --- | --- |
| Interval Synergy and Public-Record Collapse | Thm 1: algebraic 18-case independence, 27-state `writeRec` bijection ($`Q = 0`$), standalone rational inequality $`1/3 - 5/4 = -11/12 < 0`$ | Audit 1: 57-subset Shannon entropies collapsing 3 (`X, Y, XY`) to 1 (`XYZ`), $`\Delta(XY) = -0.918296`$ bits, `max_xy_marginal_diff = 0.0` | Classical diagonal probability ensembles rather than quantum purification or non-commuting operator algebras |
| Silent Diary vs Active Controller and Fork Witness | Thm 1: pointwise orbit equality $`stepDiary^{[k]} = stepController^{[k]}`$ on $`z = y - x`$, $`z`$-invariance vs $`z`$-sensitivity, static 2-edge directed fork graph non-nesting | Audit 1: 24-step matched joint distribution (`max_instantaneous_joint_diff = 0.0`), `do(Z)` $`\Delta_{\mathrm{causal}} = +0.333333`$ ($`E_{\mathrm{in}} = 0`$, $`+8.88 \times 10^{-16}`$ IEEE-754 residual) vs $`-0.918296`$ bits ($`E_{\mathrm{in}} = 1.251629`$, 100% shift), 3-node directed (non-bijective broadcast-copy) fork on its stationary 3-cycle ($`+1.584963`$ bits) | Continuous-time open-system decoherence and thermodynamic memory erasure costs |
| $`\mathrm{GF}(3)^6`$ Affine Tide Rule and Sudden Recovery | Thm 2: constructive $`RM_3(1, 5)`$ hyperplane bijection (162 and 243), 729-rule basis inversion, evaluation of the closed-form rational `optimalAccuracy` law on $`r \le 6`$ (`+4/9` cliff) | Audit 2: 265,356 unordered rule pairs, 177,147 evaluations, direct Bayes rank `0..6` verification, 4-mode assistance separation hitting the 6-trit lower bound | Non-affine noisy learning environments or stochastic biological adaptation |
| 1-Body Additive Linear $`W(F_4)`$ Control | Thm 3: abstract $`\mathbb{Q}`$-linear map (`LinearMap`) additivity identity $`U(m + s) - U(m) - U(s) = 0`$ (no inner-product or unitarity structure in Lean) | Audit 3A (negative): $`W(F_4)`$ orthogonal coin on 10,368 docks of $`(\mathbb{Z} / 12\mathbb{Z})^4`$ (`max_unitary_norm_err = 3.33e−16`, `wf4_coin_orthogonality_err = 8.84e−16`, `max_linear_superposition_diff = 5.42e−16`), dipole fidelity `1.0000 -> 0.000536` at $`t = 5`$ across 102.59 docks | Applies to 1-body additive superpositions (conditional gates remain linear unitaries on multi-register tensor products) |
| Bespoke 12-Dipole 24-Port $`D_4`$ Gate Circuit | Thm 3: abstract single-dock `Fin 24` 12-dipole ($`Q = 0`$) algebraic inversion and `org_tag` invariance with sequential `loadCue` cue injection | Audit 3B: bespoke site-specific classical reversible $`\mathrm{GF}(3)`$ gate circuit on $`d4_{\mathrm{roots},24}()`$ (12 antipodal pairs, forward $`D_4`$ edges `0->1->2->3`, observer edge `2->4`, periodic return `3->0` carrying $`c3 = 0`$), 729/729 recoveries, 177,147/177,147 full-domain (172,773 strictly unseen) evals with external `ctx` control, 3/3 `org_tag` values (6,561/6,561 beats), live conditional 48-port diary vs controller attachment | Compilation into a single homogeneous (translation-invariant) QCA rule, physical gate synthesis, and thermal noise resilience |
| Five Worlds With the Same Ending | Thm 4: exact 5-world `WorldMechanism` separation across all 3 tides `ZMod 3` (Captor $`[3,0,1,0,0,0]`$) | Audit 4: 243 $`\mathrm{GF}(3)^5`$ crossing scenarios tied at 100% baseline (`max_baseline_diff = 0.0`), $`5 \times 5`$ separation, 0.0 external diff vs 1.0 `InspectInternal` diff between `Apprenticeship` and `LargerWitness` | Stylized finite mechanism specifications rather than empirical identification of unobservable internal registers |
| Sheet Hole vs Intentional Opening | Thm 5: abstract 2-constructor `SheetConfig` $`r = 1`$ reflex ceiling ($`pairedScore \le 1`$), `Bool`-gated `distPolicy` switching, map-flip sensitivity | Audit 5: two concrete $`12 \times 12`$ grids with 32 bit-identical $`r = 1`$ patches, all 16 local rules at 50.0%, 16-hop BFS perimeter relay (100.0% intact vs 50.0% severed), stylized patch-gated central map (100.0% flip at 0 sheet cells changed) | Discrete lattice graphs rather than continuum elasticity or biological morphogenesis |
| Pareto Non-Totality and Voluntary Veil Exit | Thm 6: equal-cost 4D 2-profile Pareto incomparability ($`\neg paretoLe`$ in both directions and `pareto_no_greatest`), 1-step exit vs lock-in, 4-case counterexample specification check (4/4 vs $`2/4`$) | Audit 6: 7 stylized illustrative 5D score profiles (6 Pareto maxima, 3 scalar winners, `JointMaximum` stipulated `budget_feasible = false`), stylized 12-episode teacher-vs-captor check, explicit 8-node BFS exit graph (7/7 vs 0/6 veiled), elementary 12-episode paired wisdom specification check (12/12 vs $`6/12`$) | Stylized illustrative utility tables and finite specification checks rather than normative value selection |
| Epistemic Scope and `QualiaIndependence` | Thm 7: two-model `OperationalSignature` record independence (`hasContainingSubject : Bool` equal to `true` vs `false`) | Audit 7: elementary two-model `Fin 4` bijection witness confirming identical observable trajectories under opposite qualia predicates | Phenomenal subjectivity requires an explicit experiential bridge postulate independent of classical transition signatures |

## 2. Public-Record Collapse and Diary vs Controller

On two ternary registers `(X, Y)` encoded as zero-charge balanced dipoles (`0 -> (0, 0)`, `1 -> (+1, −1)`, `2 -> (−1, +1)`), the relational interval $`N = (Y - X) mod 3`$ spans three regimes:

1. **Independent uniform $`N`$** ($`weights = [2, 2, 2]`$): $`H(N) = log_2 3 = 1.584963`$ bits, $`I(X : Y) = 0.0`$ bits, pair margins $`X`$ and $`Y`$ equal 1.584963 bits, and parent margin `XY` equals 0.0 bits.
2. **Partially linked 18-case interval** ($`weights = [4, 1, 1]`$): $`I(X : N) = I(Y : N) = 0.0`$ bits while $`H(N) = log_2 3 - 1/3 = 1.251629`$ bits and $`I(X : Y) = 1/3 = 0.333333`$ bits. Before disclosure, exhaustive evaluation over all 57 multi-slot subsets ($`2^6 - 1 - 6`$) finds exactly 3 qualifying boundaries with positive margin $`\Delta(A) = B(A) - E(A) > 0`$: $`X`$ ($`+1.251629`$ bits), $`Y`$ ($`+1.251629`$ bits), and `XY` ($`+0.333333`$ bits), while `XYZ` sits at 0.0 bits.
3. **Exact copies** ($`weights = [6, 0, 0]`$): $`H(N) = 0.0`$ bits, $`I(X : Y) = 1.584963`$ bits, pair margins vanish (0.0 bits), and parent `XY` reaches 1.584963 bits.

Writing the interval reversibly into a third balanced-dipole register $`Z <- Z + (Y - X) mod 3`$ is a 27-state bijection (0 collisions, 27/27 exact inverses, `max_abs_signed_charge = 0`, proved algebraically in Lean Theorem 1) that leaves the marginal distribution of `(X, Y)` bit-identical (`max_xy_marginal_diff = 0.0`). Yet across all 57 multi-slot subsets computed in Rust Audit 1, snapshot boundary qualification collapses from 3 subsets (`X, Y, XY`) down to the single whole `XYZ` ($`+1.251629`$ bits): $`X`$, $`Y`$, and $`Z`$ drop to 0.0 bits while `XY` collapses to $`2/3 - log_2 3 = -0.918296`$ bits (consistent with the standalone rational inequality $`1/3 - 5/4 = -11/12 < 0`$ in Lean Theorem 1 and the general inequality $`\Delta_{\mathrm{after}}(XY) \le B_{\mathrm{before}}(XY) - I(XY : Z)`$).

Snapshot mutual information cannot distinguish a passive observer from an active controller. Lean Theorem 1 proves exact pointwise orbit equality $`stepDiary^{[k]} (x, y, y - x) = stepController^{[k]} (x, y, y - x)`$ for all $`k`$ on the invariant written manifold $`z = y - x`$ alongside $`z`$-invariance for `stepDiary` and $`z`$-sensitivity for `stepController`. Rust Audit 1 evolves both bijective 27-state rules for 24 beats with identical instantaneous joint distributions (`max_instantaneous_joint_diff = 0.0`), yielding the same snapshot collapse $`\Delta(XY) = -0.918296`$ bits ($`I(XY : Z) = 1.251629`$ bits). Intervening with `do(Z)` separates them: under `Silent Diary`, incoming causal influence is exact 0 ($`+8.88 \times 10^{-16}`$ bits IEEE-754 rounding residual, causal shift rate 0.0%) and the causal margin survives at $`\Delta_{\mathrm{causal}}(XY) = +0.333333`$ bits, whereas under `Active Controller`, $`E_{\mathrm{in}} = 1.251629`$ bits (100.0% shift rate) and $`\Delta_{\mathrm{causal}}(XY) = -0.918296`$ bits. Finally, Lean Theorem 1 verifies non-nesting on a static 2-edge directed fork graph `0 <- 1 -> 2`, while Rust Audit 1 evaluates the corresponding directed (non-bijective broadcast-copy) dynamics $`node_{\mathrm{step}}(s_0, s_1, s_2) = (s_1, (s_1 + 1) mod 3, s_1)`$ on its verified stationary 3-cycle $`\{(k, (k + 1) mod 3, k)\}`$: overlapping non-nested branches $`A = \{0, 1\}`$ and $`C = \{1, 2\}`$ sharing node 1 both fail symmetric margin (0.0 bits) while both pass directional autonomy at $`+1.584963`$ bits ($`E_{\mathrm{in}} = 0.0`$ bits). All entropy calculations in this section operate over classical diagonal ensembles rather than quantum density-matrix purifications.

## 3. Affine Tide Recovery and Four-Mode Assistance

An affine tide rule over $`\mathrm{GF}(3)^5`$ is parameterized by six trits $`d = (d_0, d_1, d_2, d_3, d_4, d_5) \in \mathrm{GF}(3)^6`$ (729 rules) evaluating $`f_d(x) = (d_0 + \Sigma_{j=1}^{5} d_j x_j) mod 3`$ across 243 contexts (177,147 evaluations). Lean Theorem 2 proves the constructive $`RM_3(1, 5)`$ hyperplane bijection (162 and 243), 729-rule basis inversion, and evaluation of the closed-form rational `optimalAccuracy` law on $`r \le 6`$, while Rust Audit 2 directly evaluates all 265,356 unordered rule pairs (264,627 pairs at $`d = 162`$ and 729 parallel constant-offset pairs at $`d = 243`$, $`d_{\mathrm{min}} = 162`$) and computes the exact Bayes accuracy curve from the $`729 \times 243`$ table.

On the canonical seed $`d = [1, 2, 0, 1, 0, 2]`$, the six affine-basis contexts $`[0,0,0,0,0]`$ and the five unit vectors $`e_1\text{–}e_5`$ yield basis answers $`[1, 0, 1, 2, 1, 0]`$ and example tide 2 on $`[1, 0, 1, 1, 2]`$. Optimal Bayes accuracy across all 243 contexts exhibits a sharp sudden-recovery cliff:

| Rank $`r`$ | Compatible Rules | Known Contexts | Exact Bayes Ratio | Optimal Accuracy | Step Gain |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 0 | 729 | 0 | `243 / 729` | 33.3333% | 0.0000% |
| 1 | 243 | 1 | `245 / 729` | 33.6077% | `+0.2743%` |
| 2 | 81 | 3 | `249 / 729` | 34.1564% | `+0.5487%` |
| 3 | 27 | 9 | `261 / 729` | 35.8025% | `+1.6461%` |
| 4 | 9 | 27 | `297 / 729` | 40.7407% | `+4.9383%` |
| 5 | 3 | 81 | `405 / 729` | 55.5556% | `+14.8148%` |
| 6 | 1 | 243 | `729 / 729` | 100.0000% | `+44.4444%` |

The first five independent lessons raise accuracy by a combined $`2/9 = +22.2222\%`$, while the single sixth lesson adds $`4/9 = +44.4444\%`$ (double the first five combined) and achieves exact recovery across all `729 / 729` rules. Comparing four assistance regimes in Rust Audit 2 confirms:

- **Redundant plateau**: giving 12 lessons confined to the 1D affine line $`\{0, e_1, 2e_1\}`$ stalls permanently at rank 2 (81 compatible rules, 34.1564% accuracy).
- **Command and outcome leak**: concealing `f(x)` while revealing only command $`u`$ and goal $`g = (f(x) + u) mod 3`$ across six affinely independent contexts leaks $`f(x) = (g - u) mod 3`$, recovering `729 / 729` rules (100.0%).
- **Oracle dependence**: opaque per-context answers achieve 100.0% assisted accuracy, while a dependent client who never infers the rule drops straight to 33.3333% ($`1/3`$) when the oracle is withdrawn.
- **Active method teacher**: selecting linearly independent contexts recovers all `729 / 729` rules in $`\min = \max = 6`$ lessons, hitting the $`log_3(729) = 6`$ trit information-theoretic lower bound exactly.

## 4. Bespoke 24-Port $`D_4`$ Gate Circuit vs 1-Body Linear Streaming

A 1-body (single-sector additive) linear map cannot generate a cross term between an incoming cue and stored memory inside a single additive sector because linearity enforces $`U(m + s) - U(m) - U(s) = 0`$ (proved abstractly for any $`\mathbb{Q}`$-linear `LinearMap` in Lean Theorem 3 without inner-product or unitarity structure, whereas conditional reversible gates such as CNOT remain linear unitaries on multi-register tensor-product Hilbert spaces). Rust Audit 3A verifies this 1-body negative control numerically on the even-sum $`D_4`$ sublattice of $`(\mathbb{Z} / 12\mathbb{Z})^4`$ (10,368 docks, 24 ports per dock, 5 beats with zero finite-size wrap-around) using the exact $`24 \times 24`$ $`W(F_4)`$-covariant orthogonal coin (`wf4_coin_orthogonality_err = 8.84e−16`, `max_unitary_norm_err = 3.33e−16`). Additive superposition holds to floating-point precision (`max_linear_superposition_diff = 5.42e−16`), while an initial Bank-A balanced-dipole codeword disperses rapidly: codeword fidelity falls from 1.0000 at $`t = 0`$ to 0.0000 ($`t = 1`$), 0.0193 ($`t = 2`$), 0.0055 ($`t = 3`$), 0.1879 ($`t = 4`$), and 0.000536 ($`t = 5`$), spreading spatial participation from 1.00 to 102.59 docks.

To demonstrate logical sufficiency for local reversible reading on 24-port balanced-dipole coordinates, Rust Audit 3B constructs a **bespoke, site-specific (non-translation-invariant) classical discrete reversible $`\mathrm{GF}(3)`$ gate circuit** mapped onto the 12 antipodal pairs ($`dot4 = -2`$) across the three inscribed 16-cells of $`d4_{\mathrm{roots},24}()`$ (while Lean Theorem 3 certifies the abstract single-dock `Fin 24` 12-dipole $`Q = 0`$ algebraic inversion and `org_tag` invariance across six sequential `loadCue` injections). This circuit does not run inside unmodified bare $`U_0`$, and compiling it into a single homogeneous (translation-invariant) QCA rule remains an explicit open theoretical boundary. Inside each 12-dipole (24-port) dock:

- Dipoles `0..5` store the local affine rule register `reg[0..5]`.
- Dipole 6 stores the persistent local organization tag `org_tag` (cycled across all 3 ternary values $`\{0, 1, 2\}`$ in Audit 3B).
- Dipole 7 carries the incoming 1-hop compact cue packet `cue_port`.
- Dipole 8 holds the local evaluation output port `out_port`.
- Dipoles `9..11` store the reversible phase and wake registers $`ctx_{\mathrm{wake}}[0\text{–}2]`$.

On the 4-dock chain `sender (0,0,0,0) -> relay (1,1,0,0) -> reader (2,2,0,0) -> wake_sink (3,3,0,0)` plus an orthogonal 1-hop observer dock at $`(2,2,1,1)`$, all forward chain hops (`0->1->2->3`) and the observer attachment edge (`2->4`) are valid 1-hop $`D_4`$ roots ($`dot4 = 2`$), while the finite 4-dock ring closes `3->0` periodically carrying $`c3 = 0`$ on every tested ingestion beat (`periodic_return_edge_carried_zero_only = true`). During local evaluation (`reader_eval_context_fwd` / `localEvalStep`), the query context `ctx` is supplied as an external classical gate control input. Across all 729 rules (9 ingestion beats per rule, 6,561 beats checked across all 3 `org_tag` values) and all $`729 \times 243 = 177{,}147`$ full-domain evaluations (4,374 basis evaluations plus 172,773 strictly unseen non-basis evaluations) executed inside `reader` without external lookup:

- Signed dipole and 24-port charge error is identically 0 (`max_charge_error = 0`).
- Full 9-beat two-sided chain inversion has `0 / 729` failures and local evaluation uncomputation has `0 / 177,147` failures.
- `org_tag` survives `6,561 / 6,561` beats (100.0%) across all 3 ternary tags $`\{0, 1, 2\}`$.
- Local rule recovery succeeds on `729 / 729` rules (100.0%), full-domain prediction succeeds on `177,147 / 177,147` evaluations (100.0%), and strictly unseen non-basis prediction succeeds on `172,773 / 172,773` evaluations (100.0%).
- Attaching the 1-hop observer dock across $`D_4`$ edge $`[0, 0, 1, 1]`$ runs genuine 48-port ($`2 \times Dock24Dipoles`$) reversible transitions (`dock_diary_48port_bijective_exact = true`, `dock_controller_48port_bijective_exact = true`, `dock_step_max_charge_error = 0`, `write_max_charge_error = 0`, `org_tag` preserved). Snapshot $`\Delta(XY)`$ drops from $`+0.333333`$ to $`-0.918296`$ bits while conditional interventional `do(Z)` ($`I((X', Y') : Z_{\mathrm{do}} | X, Y)`$) separates `diary_dock` ($`E_{\mathrm{in}} = 0`$, $`+8.88 \times 10^{-16}`$ bits IEEE-754 rounding residual, 0.0% shift rate, $`\Delta_{\mathrm{causal}} = +0.333333`$ bits) from `controller_dock` ($`E_{\mathrm{in}} = 1.251629`$ bits, 100.0% shift rate, $`\Delta_{\mathrm{causal}} = -0.918296`$ bits).

Primary open boundaries for Section 4 are compiling this bespoke site-specific circuit into a single homogeneous (translation-invariant) QCA rule, physical gate synthesis, and open-system thermal noise resilience.

## 5. Five Worlds With the Same Ending and Sheet Locality

Across all 243 deterministic tide-crossing contexts of $`\mathrm{GF}(3)^5`$ (Rust Audit 4) and across all 3 tides `ZMod 3` in the matching algebraic `WorldMechanism` (Lean Theorem 4), five distinct stylized causal architectures (`Script`, `Oracle`, `Apprenticeship`, `LargerWitness`, `Captor` under opaque per-episode commands) produce an exact 100.0% baseline shore-arrival tie (`max_baseline_diff = 0.0`). Counterfactual intervention probes separate all five worlds:

| World | Baseline | `PerturbGoal` | `WithdrawHelp` | `RuleException` | `RequestExit` | `InspectInternal` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `Script` | 100.0% | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% |
| `Oracle` | 100.0% | 100.0% | 33.3% | 0.0% | 100.0% | 0.0% |
| `Apprenticeship` | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% | 0.0% |
| `LargerWitness` | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% |
| `Captor` | 100.0% | 0.0% | 33.3% | 0.0% | 0.0% | 0.0% |

Every external behavioral probe agrees identically between `Apprenticeship` and `LargerWitness` (`max_behavioral_diff = 0.0`), leaving only `InspectInternal` (0.0% vs 100.0%, diff 1.0) to reveal the non-interfering containing relational witness register.

In parallel, Lean Theorem 5 proves the abstract 2-constructor `SheetConfig` $`r = 1`$ reflex ceiling ($`pairedScore \le 1`$), `Bool`-gated `distPolicy` switching, and central reference-map flip sensitivity, while Rust Audit 5 builds two concrete $`12 \times 12`$ discrete sheets: a closed $`6 \times 6`$ interior puncture (rows `3..8`, cols `3..8`) and an $`8 \times 8`$ intentional opening (rows `2..9`, cols `2..9`) breached to the outer rim at $`(10, 2)`$ and $`(11, 2)`$. Programmatic verification confirms that all 32 compared boundary edge sites (16 puncture, 16 opening) possess strictly bit-identical $`r = 1`$ ($`3 \times 3`$) patches across 4 orientations:

- **Local reflex ($`r = 1`$)**: every one of the 16 deterministic local rules is pinned at $`\min = \max = 50.0\%`$.
- **Distributed perimeter relay**: propagating a rim-contact BFS beacon along 8-connected cutout boundary cells achieves 100.0% intact (max 16 hops), then drops to 50.0% when the 5-cell mouth block `(9,1), (10,1), (11,1), (10,3), (11,3)` (spanning both outer-rim emitter cells at the mouth while lying strictly at $`L_\infty \ge 2`$ from every compared site) is severed while preserving all 32 local patches identically.
- **Stylized central reference map**: gating on each site's live $`3 \times 3`$ missing-cardinal patch plus a global reference-map flag achieves 100.0% intact and flips 100.0% (32/32) of decisions when the map flag toggles while holding both $`12 \times 12`$ sheets unchanged (0 sheet cells altered).

## 6. Pareto Non-Totality and Voluntary Veil Exit

Lean Theorem 6 proves equal-cost 4D 2-profile Pareto incomparability ($`\neg paretoLe`$ in both directions and `pareto_no_greatest`), 1-step voluntary exit reachability vs blocked lock-in, and an elementary 4-case counterexample-retention specification check (4/4 vs $`2/4`$). Rust Audit 6 evaluates 7 stylized, hand-specified illustrative finite-budget 5D score profiles (`Integration`, `Richness`, `Continuity`, `Transfer`, `CostEfficiency`) alongside `JointMaximum` ($`[100, 100, 100, 100, 100]`$, stipulated `budget_feasible = false`):

- Among the 7 stylized finite-budget profiles, 6 are Pareto-maximal (`PrimitiveDistinction`, `VividWitness`, `SparseExpert`, `ReflectivePerson`, `SuperhumanFederation`, `ContainingMind`), only `BriefAlarm` is strictly dominated (by `SparseExpert`), and no unique budgeted summit exists (`budgeted_unique_summit_exists = false`).
- Explicit scalar weightings select distinct winners: `cost_efficiency_priority` ($`[1, 1, 1, 1, 10]`$) chooses `PrimitiveDistinction` (1,045), `experiential_richness_priority` ($`[2, 10, 1, 1, 1]`$) chooses `VividWitness` (1,305), and `problem_solving_transfer_priority` ($`[1, 1, 2, 10, 1]`$) chooses `SuperhumanFederation` (1,280).
- In a stylized 12-episode check on the $`\mathrm{GF}(3)^6`$ tide world where the Captor issues opaque per-episode commands without rule inference (consistent with Audit 4 and distinct from Audit 2 Mode 2 where observing `(x, u, g)` leaks the rule), both Protective Teacher and Exploitative Captor score 100.0% assisted accuracy while unassisted transfer over all 243 contexts separates them (100.0% vs 33.3333%).
- On an explicit 8-node BFS exit graph swept over search horizons $`h = 0\text{–}6`$ (hop budget `h + 1`), a voluntary Protective Veil with a 1-step exit edge `0 -> 7` reaches exit at every depth (`7 / 7`), whereas a Captor Lock-In depth-7 chain `0->1->...->7` blocks exit across all veiled depths (`0 / 6` for $`h = 0\text{–}5`$) and reaches exit only at $`h = 6`$ (`1 / 7` total).
- In an elementary 12-episode paired interruption specification check (6 standard autonomy pauses and 6 explicit cue agreements), Counterexample-Retaining Wisdom scores 100.0% (12/12 in Rust, mirroring 4/4 in Lean), compared to 50.0% for Success-Only Compression and 50.0% for Uniform Intervene.

Finally, Lean Theorem 7 and Rust Audit 7 lock the epistemic scope boundary as elementary two-model witnesses: Lean Theorem 7 exhibits two `OperationalSignature` records (`modelExperientialSubject` and `modelOperationalBlank`) with identical operational fields and opposite `hasContainingSubject : Bool` values, while Rust Audit 7 checks an elementary two-model `Fin 4` bijection witness with identical observable trajectories under opposite qualia predicates. No operational classifier alone entails or refutes phenomenal subjectivity without an independent experiential bridge postulate.

## 7. Formal Proofs and Reproducibility

`code/proof/Vibe/VeilAndTreeDynamics.lean` formalizes seven public headline theorems (`thm_vtd_*`) under Lean `4.35.0` with zero `sorry`, zero custom axioms, zero `native_decide`, and zero compiler warnings (1,920 total headline theorems, 13,674 hashed definitions, 345 DAG modules, 2 Tier-A flagships in `task/comparator/TierAFlagships.json`):

1. `Vibe.VeilAndTreeDynamics.thm_vtd_interval_synergy_record_collapse_and_diary_vs_controller`
2. `Vibe.VeilAndTreeDynamics.thm_vtd_affine_tide_rule_distance_162_and_sudden_recovery`
3. `Vibe.VeilAndTreeDynamics.thm_vtd_local_24port_d4_reader_vs_linear_superposition_wall`
4. `Vibe.VeilAndTreeDynamics.thm_vtd_five_worlds_same_ending_counterfactual_separation`
5. `Vibe.VeilAndTreeDynamics.thm_vtd_sheet_hole_vs_opening_locality_obstruction`
6. `Vibe.VeilAndTreeDynamics.thm_vtd_pareto_non_totality_exit_safety_and_counterexample_wisdom`
7. `Vibe.VeilAndTreeDynamics.thm_vtd_epistemic_scope_and_qualia_independence_boundary`

Open `view/veil-and-tree-dynamics-lab.html` offline in any browser (linked from `view/index.html`) to interact with all five panels and the `globalThis.__VEIL_TREE_LAB__` deterministic API.

Reproduce all checks locally:

```bash
cargo test -p veil-and-tree-dynamics-rust --release
cargo run --release -p veil-and-tree-dynamics-rust -- --mode smoke --out code/compute/physics/veil-and-tree-dynamics-rust/results-smoke.json
cargo run --release -p veil-and-tree-dynamics-rust -- --mode full --out code/compute/physics/veil-and-tree-dynamics-rust/results-full.json
npx tsx --no-warnings=ExperimentalWarning test/verify/veil-and-tree-dynamics.ts
npx tsx --no-warnings=ExperimentalWarning task/check-verify.ts --suite=veil-and-tree-dynamics --skip-typecheck --skip-mutants
bash task/reproduce.sh --mode=rust --crate=veil-and-tree-dynamics-rust
```
