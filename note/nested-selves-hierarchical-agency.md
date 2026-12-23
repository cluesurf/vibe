# Nested Autonomy Boundaries and Hierarchical Agency on the 24-Cell

This dossier documents the formal and computational framework for nested structural autonomy, phase-selective bare-beat signaling, carrier-independent higher-order control, directional versus symmetric boundaries, dissociable ego factors, and passive nesting controls on the 24-port $`D_4`$ geometry and $`\{3,4,3,4\}`$ honeycomb. The 8-slot phase hierarchy (§2) and bare-beat direction coin (§3) operate directly in $`\mathbb{Q}(\omega)`$ and $`\mathbb{Z}[\zeta_9][1/6]`$ unitary subspaces without modifying the bare beat. The synergistic feedback controller (§4) is a deterministic classical open-system dissipative control benchmark (unitary embedding requires an explicit entropy sink per `NoContraction`, the unitary no-contraction theorem), and §§5–6 are deterministic information-theoretic, Markov, and profile controls with zero pseudo-random generators.

## 1. Telescoping Margin Bound on Nested Autonomy Chains

Under the strict autonomy criterion $`\Delta(A) = B(A) - E(A) > 0`$, where $`B(A) = \min I(X : A \ X)`$ over nonempty proper cuts $`X \subset A`$ and $`E(A) = I(A : A^c)`$, any qualifying child $`C \subset P`$ supplies one admissible cut of its parent $`P`$. Because $`C`$'s correlation with its siblings cannot exceed its correlation with its full exterior,

```text
B(P) ≤ I(C : P \ C) ≤ E(C)
```

Subtracting exterior terms and summing across any strictly nested chain $`C_1 \subset C_2 \subset \dots \subset C_k`$ cancels all intermediate bounds and yields the telescoping nesting law:

```text
Σⱼ₌₁ᵏ Δ(Cⱼ) ≤ B(C₁) − E(Cₖ) ≤ B(C₁)
```

If every level clears a uniform margin $`\varepsilon > 0`$, then $`k \varepsilon \le B(C_1)`$. Tightening the coupling between two child subsystems can raise the parent's binding while simultaneously reducing each child's autonomy margin.

## 2. Phase-Tuned Seven-Region Nesting Hierarchy and Two-Beat Streaming

Inside one 24-cell, form four antipodal dipole pairs $`A = (0, 3)`$, $`B = (4, 7)`$, $`C = (8, 11)`$, and $`D = (12, 15)`$ encoding logical 0 as $`(+, -)`$ and 1 as $`(-, +)`$ on a single role while leaving the remaining sixteen slots quiescent. Using $`z = \exp(i\pi/9)`$ ($`20^{\circ}`$), prepare the sixteen-term coherent state

```text
ψₘ = (1/4) Σ_{a,b,c,d ∈ {0,1}} z^[3(ab + cd) + m bc] |a, b, c, d⟩
```

Outer pair-to-pair phases are fixed at $`60^{\circ}`$, and only the central phase $`20^{\circ} m`$ varies while every local slot occupation remains identical:

| Central Phase | Qualifying Regions (out of 247 subsets, 3,025 cuts) | Whole Margin $`\Delta(ABCD)`$ | Structural Regime |
| --- | --- | ---: | --- |
| $`m = 0`$ ($`0^{\circ}`$) | `A, B, C, D, AB, CD` (6) | 0.0000 | Two independent hierarchies |
| $`m = 1`$ ($`20^{\circ}`$) | `A, B, C, D, AB, CD, ABCD` (7) | $`+0.1288`$ | Complete 3-level hierarchy (chain $`A \subset AB \subset ABCD`$: $`\Sigma \Delta = 1.6055 \le 1.6454`$) |
| $`m = 2`$ ($`40^{\circ}`$) | `A, B, C, D, AB, CD, ABCD` (7) | $`+0.3903`$ | Complete 3-level hierarchy |
| $`m = 3`$ ($`60^{\circ}`$) | `A, B, C, D, ABCD` (5) | $`+0.7092`$ | Level skipping (`AB, CD` dissolve while `ABCD` survives) |
| $`m = 5`$ ($`100^{\circ}`$) | `A, D, ABCD` (3) | $`+0.7092`$ | Inner pairs `B, C` also dissolve while `A, D, ABCD` survive |
| Incoherent mix | `A, B, C, D` (4, zero nested parents) | 0.0000 | Equal 16-state mixture erases all multi-dipole levels |

At $`m = 1`$, exact subsystem margins are `A, D`: $`B = 1.6454`$, $`E = 0.7092`$, $`\Delta = +0.9363`$ bits, `B, C`: $`B = 1.6209`$, $`E = 0.7582`$, $`\Delta = +0.8627`$ bits, `AB, CD`: $`B = 0.6693`$, $`E = 0.1288`$, $`\Delta = +0.5405`$ bits, and `ABCD`: $`B = 0.1288`$, $`E = 0.0000`$, $`\Delta = +0.1288`$ bits. Along the maximal chain $`A \subset AB \subset ABCD`$, the margin sum satisfies $`0.9363 + 0.5405 + 0.1288 = 1.6055 \le B(A) = 1.6454`$.

Under the single-occupancy distinct-neighbor premise (the eight neighboring docks are initially empty and pairwise distinct, so excitations stream to eight distinct neighboring docks without colliding on beat 1, providing the independent-coin premise for beat 2 while `code/rule/bare-beat.ts` verifies the beat-1 dipole reversal separately), the full seven-region hierarchy is preserved under port relabeling while leaving the original dock empty. On the second beat (4,096 paths across $`16 \times 2^8`$ outcomes), the exact whole-state return weight back to the starting dock is $`(3/4)^8 = 6561/65536 \approx 10.0113\%`$, the zero-return weight is $`1/65536 \approx 0.0015\%`$, and the weight for at least one returning excitation is $`65535/65536 \approx 99.9985\%`$. Detecting local activity on beat 2 therefore severely overstates full organizational recovery.

## 3. Phase-Selective Bare-Beat Antenna and Physical Closure

On a single edge from source dock $`S`$ to empty receiver dock $`R`$, the bare one-excitation direction coin combines diagonal amplitude $`a = (1 + \omega)/2`$ ($`|a|^2 = 1/4`$) and off-diagonal amplitude $`b = (1 - \omega)/2`$ ($`|b|^2 = 3/4`$), where $`\omega = \exp(2\pi i/3)`$. Preparing normalized opposite-port source states $`(a^*, e^{i\theta} b^*)`$ keeps local slot occupations identically `(25%, 75%)` across every relative phase $`\theta`$ while steering receiver arrival probability smoothly across a $`4\times`$ range:

```text
p(θ) = |a a* + b (e^{iθ} b*)|² = |1/4 + (3/4) e^{iθ}|² = (5 + 3 cos θ) / 8
```

This attains $`p(0^{\circ}) = 1`$ (100%), $`p(180^{\circ}) = 1/4`$ (25%), and $`5/8`$ (62.5%) for the incoherent mixture. At the same time, **physical closure** strictly constrains any hidden-receiver or external-antenna hypothesis: if a physical projection `proj` closes dynamically ($`proj(U x) = T(proj x)`$), then $`proj x = proj y`$ implies $`proj(U^k x) = proj(U^k y)`$ for every beat $`k`$. Hidden variables can alter future physical reports only when `proj` discards dynamically relevant distinctions (such as local relative phases), and any two-way write-and-read exchange across bulk distance $`d`$ requires at least `2d` beats under Lieb-Robinson speed 1 hop per beat. In the structured 7-model closure taxonomy, 4 models are compatible with closed local dynamics (two descriptions of one process, local selective filter, distributed code decoder, and scale-separated nested perspective) and 3 models are incompatible with closed local dynamics (two-way transceiver, separate external partner, and persistent external carrier interface), requiring both an unclosed local projection and a verifiable $`\ge 2d`$-beat bulk round-trip.

## 4. Six-Requirement Higher-Order Synergistic Feedback Controller and Carrier Replacement

To move beyond static correlation trees, a minimal higher-order synergistic feedback controller over two autonomous trit child subsystems `A, B` ($`x_A, x_B \in \{0, 1, 2\}`$) satisfies six constructive operational conditions in a deterministic classical open-system dissipative benchmark (whose unitary embedding requires an explicit entropy sink per `NoContraction`):

1. **Autonomous child subsystems:** $`A`$ and $`B`$ evolve locally with independent private states.
2. **Child privacy:** Parent access is restricted to the relational invariant $`R = (x_A + x_B) mod 3`$, leaving $`H(x_A | R) = H(x_B | R) = log_2 3 \approx 1.5850`$ bits intact.
3. **Pure synergy:** On uniform `(X, Y)` with $`Z = (X + Y) mod 3`$, all pairwise mutual informations vanish identically ($`I(X : Y) = I(Y : Z) = I(Z : X) = 0`$), whereas every cut of the triple carries $`I(X, Y : Z) = log_2 3`$ bits.
4. **Relational memory ($`M_P`$):** The parent retains a persistent relational memory register $`M_P`$ tracking target relation `R*` and joint imbalance ("tilt") across ticks.
5. **Lawful boundary feedback ($`F_P`$):** A boundary feedback register $`F_P`$ conditioned solely on relational observables ($`R`$ and tilt) stabilizes joint tilt across a 3-gain sensitivity sweep ($`2.44\times`$ conservative, $`3.96\times`$ baseline 0.2418 vs 0.9579, and $`5.48\times`$ strong) while decoupled controls drift under identical disturbances.
6. **Complete carrier turnover:** Slot swaps transfer all dynamic controller registers $`(A, B, M_P)`$ (with stateless policy $`F_P`$) onto completely disjoint physical carrier slots (0% physical overlap across each swap, toggling between two disjoint banks) while maintaining 0.0 logical trajectory error. Under symmetric $`1 \to 2`$ fission, two disjoint carrier banks inherit identical logical states (0.0 state distance) so similarity alone cannot select a unique successor. Under $`2 \to 1`$ fusion, distinct ordered histories $`(1, 2)`$ and $`(2, 1)`$ yield identical joint relation `0 mod 3`, leaving predecessor order ambiguous from the fused relation alone.

## 5. Directional Agency, Disclosure No-Go, and Five-Factor Ego

Symmetric binding $`B(A) > E(A) = I(A : A^c)`$ conflates incoming external control with outgoing causal authorship. If bubble $`A`$ retains a classical decision $`D`$ and writes a readable record into its exterior environment $`A^c`$, data processing enforces:

```text
I(A : Aᶜ) ≥ H(D)
```

Strong outgoing agency ($`\Delta_{\mathrm{out}} = H(D)`$) therefore increases symmetric $`E(A)`$ and can drive $`\Delta(A) = B(A) - E(A)`$ negative even when incoming external command authority is identically zero ($`\Delta_{\mathrm{in}} = 0`$). In addition, a deterministic contrarian policy $`a(p) = (p + 1) mod n`$ ($`n \ge 2`$) proves **self-prediction disclosure impossibility**: $`\forall p, a(p) \neq p`$, showing that logical veils arise from self-reference inside deterministic physics whenever a prediction enters the causal state.

At the self-model layer, five independent binary factors `(Ownership, Agency, Perspective, Narrative, Retention)` separate eight stylized binary profile encodings inspired by canonical dissociations: `Normal` $`(1,1,1,1,1)`$ (sum 5), `Meditative Quieting` $`(1,1,1,0,1)`$ (sum 4, narrative quieted with awareness intact), `Rubber Hand` $`(1,0,1,1,1)`$ (sum 4, ownership without agency), `Incongruent Control / Split Brain` $`(0,1,1,1,1)`$ (sum 4, agency without unified ownership), `Amnesia (H.M.)` $`(1,1,1,1,0)`$ (sum 4, durable retention lost while momentary subject holds), `Anarchic Hand` $`(0,0,1,1,1)`$ (sum 3, neither ownership nor agency), `REM Dreaming` $`(1,0,1,1,0)`$ (sum 3, dream scene without waking motor agency or external retention), and `Unresponsive Anesthesia` $`(0,0,0,0,0)`$ (sum 0). All four $`sum = 4`$ profiles are pairwise distinct, proving that no additive scalar sum or Boolean projection can separate them. Likewise, under strict laminarity (where any two qualifying regions are either disjoint or nested), two overlapping teams $`\{0, 1\}`$ and $`\{1, 2\}`$ sharing an indivisible person 1 cannot simultaneously qualify as autonomous regions in the same microscopic factorization.

## 6. Passive Dyadic Nesting Control

To guard against mistaking deep structural nesting for agency or consciousness, define a 1D diagonal Markov chain of $`2^h`$ binary dipoles ($`2^{h+1}`$ slots) where adjacent dipoles agree with correlation $`r_h = 2^{-h}`$ at dyadic scale $`h \ge 1`$ ($`C_0 = 1`$ for one dipole). Writing $`H_2`$ for binary Shannon entropy, 1D Markov conditional independence $`I(L : R | A) = 0`$ reduces the exterior mutual information of any aligned block $`A`$ to its two boundary edges ($`E(A) \le 2 C_{h+1}`$):

```text
C_h = 1 − H₂((1 − 2⁻ʰ) / 2),       C(r/2) ≤ C(r) / 4,       Δ_h = C_h − 2 C_{h+1} > 0
```

Every aligned block of $`2, 4, 8, \dots, 512`$ slots (and arbitrarily deeper) achieves strictly positive autonomy margin $`\Delta_h > 0`$ ($`+0.622556`$ at 2 slots down to $`+0.000006`$ at 512 slots) inside a completely passive, zero-agency diagonal state. Structural nesting alone therefore never suffices to establish perception, self-maintenance, or felt subjectivity.

## 7. Formal Proofs and Computational Verification

The Lean `4.35.0` module `code/proof/Vibe/NestedSelvesAndHierarchicalAgency.lean` certifies seven constructive headline theorems with zero `sorry` and zero custom axioms:

| Theorem | Certified Mathematical Law |
| --- | --- |
| `thm_nsha_telescoping_nesting_margin_bound` | Assumes $`B(P) \le E(C)`$ and proves inductive telescoping $`\Sigma \Delta \le B(0) - E(n)`$, finite-margin depth cap $`(n + 1)\varepsilon \le B(0)`$, and parent-child coupling conservation |
| `thm_nsha_phase_tuned_seven_self_and_two_beat_return` | Proves exact combinatorics (247 subsets, 3,025 bipartitions, 4,096 paths), constant $`1/16`$ basis weight, one $`\mathbb{Q}(\omega)`$ phase-interference witness, and rational 2-beat powers $`(3/4)^8 = 6561/65536`$, $`1/65536`$, and `65535/65536` (`6/7/5/3` von Neumann entropy transitions and incoherent collapse are Rust-verified) |
| `thm_nsha_phase_selective_antenna_and_physical_closure` | Proves exact $`\mathbb{Q}(\omega)`$ bare-coin unitarity, discrete endpoints $`\theta \in \{0^{\circ}, 180^{\circ}\}`$ (1, $`1/4`$, incoherent $`5/8`$) on `(1/4, 3/4)` occupations, and polymorphic physical-closure propagation $`proj (U^{[k]} x) = proj (U^{[k]} y)`$ (36-angle $`p(\theta)`$ sweep and `2d` delay table are Rust-verified) |
| `thm_nsha_synergistic_higher_self_and_carrier_replacement` | Proves finite `Fin 9` mod-3 uniform pairwise counts and determinacy, child readout privacy (3 compatible values), polymorphic carrier-swap conjugacy, and fission non-uniqueness ($`log_2 3`$ entropies and $`3.96\times`$ tilt feedback stabilization are Rust-verified) |
| `thm_nsha_directional_autonomy_vs_symmetric_binding_and_disclosure_nogo` | Proves rational margin-flip inequality $`B - (E + h_D) < 0`$ when $`h_D > B - E`$ (motivated by $`I(A : A^c) \ge H(D)`$, verified on a finite joint distribution in Rust) and MacKay-Popper contrarian diagonalization ($`n \ge 2`$) |
| `thm_nsha_dissociable_ego_factors_and_nonoverlapping_team_obstruction` | Proves all 4 `(Ownership, Agency)` corners, 4 pairwise-distinct profiles sharing $`egoFactorSum = 4`$ (plus $`anarchic_{\mathrm{hand}} = 3`$), Boolean-projection non-separability, and overlapping-team laminarity obstruction (where laminarity means any two qualifying regions are disjoint or nested) |
| `thm_nsha_passive_dyadic_nesting_control_and_subject_boundary` | Proves term-by-term Maclaurin bound $`c_n(r/2) \le c_n(r)/4`$ and $`2 c_n(r/2) < c_n(r)`$ on $`0 < r < 1`$ plus the two-model `QualiaIndependence` boundary (full $`C_h = 1 - H_2((1 - 2^{-h})/2)`$ is Rust-verified) |

The deterministic Rust verifier crate `code/compute/physics/nested-selves-hierarchical-agency-rust` executes five reproducible audits with zero PRNG:

| Rust Experiment | Verified Quantitative Target |
| --- | --- |
| `phase_hierarchy_and_return_audit` | All 247 subsets (3,025 cuts) across $`m = 0\text{–}9`$ (`6/7/5/3` von Neumann entropy transitions), incoherent control (4 dipoles, zero nested parents), and 2-beat $`(3/4)^8`$ (`6561/65536`) / $`1/65536`$ / `65535/65536` return weights |
| `passive_dyadic_control_audit` | Exact $`C_h`$, $`2 C_{h+1}`$, and strictly positive $`\Delta_h > 0`$ from 2 to 512 slots ($`h = 0\text{–}8`$) in a zero-agency diagonal Markov chain |
| `phase_selective_antenna_audit` | Exact $`p(\theta) = (5 + 3 \cos \theta)/8`$ across 36 angles ($`4\times`$ contrast), incoherent $`5/8`$, 7-model closure audit (4 compatible, 3 incompatible), and `2d` Lieb-Robinson delay table |
| `synergistic_higher_self_audit` | Trit synergy $`I(X:Y)=0`$ vs $`I(X,Y:Z)=log_2 3`$, child privacy $`H(X\vert R)=log_2 3`$, 3-gain tilt RMS reduction sweep ($`2.44\times`$ conservative, $`3.96\times`$ baseline 0.2418 vs 0.9579, $`5.48\times`$ strong) across 64 beats with 7 full disjoint $`(A, B, M_P)`$ carrier swaps (0% overlap, 0.0 error), and fission/fusion lineage checks |
| `directional_autonomy_and_ego_audit` | Explicit finite joint $`(A, D, A^c)`$ distribution verifying $`I(A : A^c) = H(A) + H(A^c) - H(A, A^c) \ge H(D)`$ and symmetric $`\Delta(A)`$ sign flip ($`+0.6226`$ to $`-0.3774`$ at 1 bit and $`-0.9624`$ at 1 trit) at $`\Delta_{\mathrm{in}} = 0`$, $`n \in \{2,3,4,6\}`$ disclosure no-go, 8 stylized 5-factor ego profiles (4 distinct at sum 4) covering all 4 `(Ownership, Agency)` corners, and overlapping-team laminar obstruction |

The offline interactive playground [`view/nested-selves-lab.html`](../view/nested-selves-lab.html) implements all five modules directly in deterministic browser JavaScript with zero network requests and zero pseudo-random generators.

## 8. Scope Boundaries

Four strict boundaries govern this framework:

1. **Qualia independence (`QualiaIndependence`):** Structural autonomy margins, synergistic feedback loops, and directional causal asymmetry establish operational organization only. Two models sharing identical nesting trees, antenna curves, and agency vectors can still disagree on whether any subsystem possesses a unified first-person perspective without an independent experiential bridge postulate.
2. **Passive dyadic nesting control:** Because an arbitrarily deep positive nesting hierarchy arises inside a passive diagonal chain with zero perception or self-maintenance, positive structural $`\Delta > 0`$ is never a sufficient marker of mind or agency.
3. **Preservation versus continued personal experience:** In globally reversible unitary dynamics ($`U^{\dagger}U = I`$), complete microscopic history remains mathematically recoverable in the global state after a biological organization disperses. Static recoverability in $`U`$ does not establish a surviving active carrier, ongoing binding, or continued personal experience.
4. **Overlapping social teams:** Under one fixed microscopic factorization, strict laminarity forbids two overlapping teams sharing an indivisible person from both qualifying simultaneously as autonomous regions. Explaining overlapping memberships requires distinct communication channels, separated timescales, a larger common parent, or non-autonomous coordination among separate subjects.

## 9. How to Reproduce

Run the Rust audit suite, regenerate the smoke and full JSON artifacts, run the TypeScript cross-verifier, and typecheck the Lean 4 formalization from the repository root:

```bash
cargo test -p nested-selves-hierarchical-agency-rust
cargo run --release -p nested-selves-hierarchical-agency-rust -- --mode smoke --out code/compute/physics/nested-selves-hierarchical-agency-rust/results-smoke.json
cargo run --release -p nested-selves-hierarchical-agency-rust -- --mode full --out code/compute/physics/nested-selves-hierarchical-agency-rust/results-full.json
npx tsx test/verify/nested-selves-hierarchical-agency.ts
bash task/reproduce.sh --mode=rust --crate=nested-selves-hierarchical-agency-rust
lake --dir code/proof build Vibe.NestedSelvesAndHierarchicalAgency
```

To inspect the interactive panels locally, open [`view/nested-selves-lab.html`](../view/nested-selves-lab.html) directly in a browser.
