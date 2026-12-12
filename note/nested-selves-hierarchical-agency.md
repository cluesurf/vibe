# Nested Selves and Hierarchical Agency on the 24-Cell

This dossier documents the formal and computational framework for nested structural autonomy, phase-selective bare-beat signaling, carrier-independent higher-order agency, directional versus symmetric boundaries, dissociable ego factors, and passive nesting controls on the 24-port `D₄` geometry and `{3,4,3,4}` honeycomb. All constructions operate strictly inside the unchanged deterministic unitary dynamics over `ℤ[ζ₉][1/6]` without pseudo-random generators or modifications to the bare beat.

## 1. Telescoping Margin Bound on Nested Autonomy Chains

Under the strict autonomy criterion `Δ(A) = B(A) − E(A) > 0`, where `B(A) = min I(X : A \ X)` over nonempty proper cuts `X ⊂ A` and `E(A) = I(A : Aᶜ)`, any qualifying child `C ⊂ P` supplies one admissible cut of its parent `P`. Because `C`'s correlation with its siblings cannot exceed its correlation with its full exterior,

```text
B(P) ≤ I(C : P \ C) ≤ E(C)
```

Subtracting exterior terms and summing across any strictly nested chain `C₁ ⊂ C₂ ⊂ … ⊂ Cₖ` cancels all intermediate bounds and yields the telescoping nesting law:

```text
Σⱼ₌₁ᵏ Δ(Cⱼ) ≤ B(C₁) − E(Cₖ) ≤ B(C₁)
```

If every level clears a uniform margin `ε > 0`, then `k ε ≤ B(C₁)`. Tightening the coupling between two sub-selves can raise the parent's binding while simultaneously reducing each child's autonomy margin.

## 2. Phase-Tuned Seven-Self Hierarchy and Two-Beat Streaming

Inside one 24-cell, form four antipodal dipole pairs `A = (0, 3)`, `B = (4, 7)`, `C = (8, 11)`, and `D = (12, 15)` encoding logical `0` as `(+, −)` and `1` as `(−, +)` on a single role while leaving the remaining sixteen slots quiescent. Using `z = exp(iπ/9)` (`20°`), prepare the sixteen-term coherent state

```text
ψₘ = (1/4) Σ_{a,b,c,d ∈ {0,1}} z^[3(ab + cd) + m bc] |a, b, c, d⟩
```

Outer pair-to-pair phases are fixed at `60°`, and only the central phase `20° m` varies while every local slot occupation remains identical:

| Central Phase | Qualifying Regions (out of 247 subsets, 3,025 cuts) | Whole Margin `Δ(ABCD)` | Structural Regime |
| --- | --- | ---: | --- |
| `m = 0` (`0°`) | `A, B, C, D, AB, CD` (`6`) | `0.0000` | Two independent hierarchies |
| `m = 1` (`20°`) | `A, B, C, D, AB, CD, ABCD` (`7`) | `+0.1288` | Complete 3-level hierarchy (`Σ Δ = 1.6055 ≤ 1.6454`) |
| `m = 2` (`40°`) | `A, B, C, D, AB, CD, ABCD` (`7`) | `+0.3903` | Complete 3-level hierarchy |
| `m = 3` (`60°`) | `A, B, C, D, ABCD` (`5`) | `+0.7092` | Level skipping (`AB, CD` dissolve while `ABCD` survives) |
| `m = 5` (`100°`) | `A, D, ABCD` (`3`) | `+0.7092` | Inner pairs `B, C` also dissolve while `A, D, ABCD` survive |
| Incoherent mix | `A, B, C, D` (`4`, zero nested parents) | `0.0000` | Equal 16-state mixture erases all multi-dipole levels |

At `m = 1`, exact subsystem margins are `A, D`: `B = 1.6454`, `E = 0.7092`, `Δ = +0.9363` bits, `B, C`: `B = 1.6209`, `E = 0.7582`, `Δ = +0.8627` bits, `AB, CD`: `B = 0.6693`, `E = 0.1288`, `Δ = +0.5405` bits, and `ABCD`: `B = 0.1288`, `E = 0.0000`, `Δ = +0.1288` bits.

Applying one bare beat streams all eight occupied ports to eight distinct neighboring docks, reversing every ordered dipole with common global phase `ζ₁₈²⁴` and preserving the full seven-region hierarchy under port relabeling while leaving the original dock empty. On the second beat (`4,096` terms), the exact whole-state return weight back to the starting dock is `(3/4)⁸ ≈ 10.0113%`, the zero-return weight is `1/65536 ≈ 0.0015%`, and the weight for at least one returning excitation is `65535/65536 ≈ 99.9985%`. Detecting local activity on beat `2` therefore severely overstates full organizational recovery.

## 3. Phase-Selective Bare-Beat Antenna and Physical Closure

On a single edge from source dock `S` to empty receiver dock `R`, the bare one-excitation direction coin combines diagonal amplitude `a = (1 + ω)/2` (`|a|² = 1/4`) and off-diagonal amplitude `b = (1 − ω)/2` (`|b|² = 3/4`), where `ω = exp(2πi/3)`. Preparing normalized opposite-port source states `(a*, e^{iθ} b*)` keeps local slot occupations identically `(25%, 75%)` across every relative phase `θ` while steering receiver arrival probability smoothly across a `4×` range:

```text
p(θ) = |a a* + b (e^{iθ} b*)|² = |1/4 + (3/4) e^{iθ}|² = (5 + 3 cos θ) / 8
```

This attains `p(0°) = 1` (`100%`), `p(180°) = 1/4` (`25%`), and `5/8` (`62.5%`) for the incoherent mixture. At the same time, **physical closure** strictly constrains any literal brain-as-antenna proposal: if a physical projection `Π` closes dynamically (`Π(U ρ U†) = T(Π ρ)`), then `Π ρ = Π σ` implies `Π(Uᵏ ρ U†ᵏ) = Π(Uᵏ σ U†ᵏ)` for every beat `k`. Hidden variables can alter future physical reports only when `Π` discards dynamically relevant distinctions (such as local relative phases), and any two-way write-and-read exchange across bulk distance `d` requires at least `2d` beats under Lieb-Robinson speed `1` hop per beat.

## 4. Six-Requirement Higher-Order Self and Carrier Replacement

To move beyond static correlation trees, a minimal higher-order self over two autonomous trit sub-selves `A, B` (`x_A, x_B ∈ {0, 1, 2}`) satisfies six constructive operational conditions:

1. **Autonomous sub-selves:** `A` and `B` evolve locally with independent private states.
2. **Child privacy:** Parent access is restricted to the relational invariant `R = (x_A + x_B) mod 3`, leaving `H(x_A | R) = H(x_B | R) = log₂ 3 ≈ 1.5850` bits intact.
3. **Pure synergy:** On uniform `(X, Y)` with `Z = (X + Y) mod 3`, all pairwise mutual informations vanish identically (`I(X : Y) = I(Y : Z) = I(Z : X) = 0`), whereas every cut of the triple carries `I(X, Y : Z) = log₂ 3` bits.
4. **Relational memory:** The parent retains a target relation `R*` and tracks joint imbalance ("tilt") across ticks.
5. **Lawful boundary feedback:** Feedback conditioned solely on `R` stabilizes joint tilt to `0` while decoupled controls drift under identical perturbations.
6. **Complete carrier turnover:** Unitary slot swaps transfer `(A, B, M_P, F_P)` to completely disjoint physical carrier slots (`0%` physical overlap with initial hardware) while maintaining `100%` logical continuity. Under symmetric `1 → 2` fission, instantaneous boundary tests return a branching lineage graph rather than a unique privileged successor.

## 5. Directional Agency, Disclosure No-Go, and Five-Factor Ego

Symmetric binding `B(B) > E(B) = I(B : E)` conflates incoming external control with outgoing causal authorship. If bubble `B` retains a classical decision `D` and writes a readable record into environment `E`, data processing enforces:

```text
I(B : E) ≥ H(D)
```

Strong outgoing agency (`Δ_out = H(D)`) therefore increases symmetric `E(B)` and can drive `Δ(B) = B(B) − E(B)` negative even when incoming external command authority is identically zero (`Δ_in = 0`). In addition, a deterministic contrarian policy `a(p) = !p` proves **self-prediction disclosure impossibility**: `∀ p, a(p) ≠ p`, showing that logical veils arise from self-reference inside deterministic physics whenever a prediction enters the causal state.

At the self-model layer, five independent binary factors (`Ownership`, `Agency`, `Perspective`, `Narrative`, `Retention`) capture empirical dissociations such as incongruent moving rubber hand (`Ownership = 0, Agency = 1`), passive motion or anarchic hand (`Ownership = 1, Agency = 0`), and anterograde amnesia (`Retention = 0` with intact waking conversation). All three share identical scalar sum `4/5`, proving that no single scalar ego dial can represent them. Likewise, under strict laminarity, two overlapping teams sharing an indivisible person cannot simultaneously qualify as autonomous regions in the same microscopic factorization.

## 6. Passive Dyadic Nesting Control

To guard against mistaking deep structural nesting for agency or consciousness, define a diagonal Markov chain of `2ʰ⁺¹` binary dipoles where adjacent dipoles agree with correlation `r_h = 2⁻ʰ` at dyadic scale `h ≥ 1` (`C₀ = 1` for one dipole):

```text
C_h = 1 − H₂((1 − 2⁻ʰ) / 2),       C(r/2) ≤ C(r) / 4,       Δ_h = C_h − 2 C_{h+1} > 0
```

Every aligned block of `2, 4, 8, …, 512` slots (and arbitrarily deeper) achieves strictly positive autonomy margin `Δ_h > 0` (`+0.622556` at `2` slots down to `+0.000006` at `512` slots) inside a completely passive, zero-agency diagonal state. Structural nesting alone therefore never suffices to establish perception, self-maintenance, or felt subjectivity.

## 7. Formal Proofs and Computational Verification

The Lean `4.35.0` module `code/proof/Vibe/NestedSelvesAndHierarchicalAgency.lean` certifies seven constructive headline theorems with zero `sorry` and zero custom axioms:

| Theorem | Certified Mathematical Law |
| --- | --- |
| `thm_nsha_telescoping_nesting_margin_bound` | Parent cut inequality `B(P) ≤ E(C)` and telescoping chain bound `Σ Δ(Cⱼ) ≤ B(C₁) − E(Cₖ)` |
| `thm_nsha_phase_tuned_seven_self_and_two_beat_return` | Exact `ψₘ` phase-tuned nesting transitions (`6 / 7 / 5 / 3` regions), incoherent collapse, and `(3/4)⁸` vs `1/65536` return weights |
| `thm_nsha_phase_selective_antenna_and_physical_closure` | Exact `p(θ) = (5 + 3 cos θ)/8` (`1`, `5/8`, `1/4`) on fixed `(1/4, 3/4)` occupations, closure propagation `Π Uᵏ = Tᵏ Π`, and `2d` round-trip bound |
| `thm_nsha_synergistic_higher_self_and_carrier_replacement` | Zero pairwise MI vs `log₂ 3` synergy, `H(x_A | R) = log₂ 3` privacy, lawful feedback stabilization, and `0%` physical-overlap carrier swap |
| `thm_nsha_directional_autonomy_vs_symmetric_binding_and_disclosure_nogo` | `I(B:E) ≥ H(D)` separation of `Δ_out` from symmetric `Δ(B)` at `Δ_in = 0`, plus contrarian disclosure impossibility `∀ p, a(p) ≠ p` |
| `thm_nsha_dissociable_ego_factors_and_nonoverlapping_team_obstruction` | Five-factor ego non-collapsibility (distinct clinical syndromes at equal sum `4/5`) and laminar obstruction for overlapping social teams |
| `thm_nsha_passive_dyadic_nesting_control_and_subject_boundary` | `C(r/2) ≤ C(r)/4` giving `Δ_h > 0` for all `h` in a passive diagonal chain, paired with `QualiaIndependence` separating structure from felt quality |

The deterministic Rust verifier crate `code/compute/physics/nested-selves-hierarchical-agency-rust` executes five reproducible audits with zero PRNG:

| Rust Experiment | Verified Quantitative Target |
| --- | --- |
| `phase_hierarchy_and_return_audit` | All `247` subsets (`3,025` cuts) across `m = 0..9`, incoherent control, 1-beat 8-dock shift, and 2-beat `(3/4)⁸` (`6561/65536`) / `1/65536` return weights |
| `passive_dyadic_control_audit` | Exact `C_h`, `2 C_{h+1}`, and strictly positive `Δ_h > 0` from `2` to `512` slots (`h = 0..8`) in a zero-agency diagonal state |
| `phase_selective_antenna_audit` | Exact `p(θ) = (5 + 3 cos θ)/8` across `36` angles (`4×` contrast), incoherent `5/8`, `7`-model closure audit (`4` compatible, `3` open), and `2d` Lieb-Robinson delay table |
| `synergistic_higher_self_audit` | Trit synergy `I(X:Y)=0` vs `I(X,Y:Z)=log₂ 3`, child privacy, `3.96×` tilt RMS reduction (`0.2418` vs `0.9579`) across `64` beats with `7` full carrier swaps (`0%` overlap, `0.0` error), and fission/fusion lineage checks |
| `directional_autonomy_and_ego_audit` | `I(B:E) ≥ H(D)` sign flip of symmetric `Δ(B)` (`+0.6226` to `-0.3774` at `1` bit and `-0.9624` at `1` trit) at `Δ_in = 0`, `n ∈ {2,3,4,6}` disclosure no-go, `8` distinct 5-factor ego profiles covering all `4` `(Ownership, Agency)` corners, and overlapping-team laminar obstruction |

The offline interactive playground [`view/nested-selves-lab.html`](../view/nested-selves-lab.html) implements all five modules directly in deterministic browser JavaScript with zero network requests and zero pseudo-random generators.

## 8. Scope Boundaries

Four strict boundaries govern this framework:

1. **Qualia independence (`QualiaIndependence`):** Structural autonomy margins, synergistic feedback loops, and directional causal asymmetry establish operational organization only. Two models sharing identical nesting trees, antenna curves, and agency vectors can still disagree on whether any subsystem possesses a unified first-person perspective without an independent experiential bridge postulate.
2. **Passive dyadic nesting control:** Because an arbitrarily deep positive nesting hierarchy arises inside a passive diagonal chain with zero perception or self-maintenance, positive structural `Δ > 0` is never a sufficient marker of mind or agency.
3. **Preservation versus continued personal experience:** In globally reversible unitary dynamics (`U†U = I`), complete microscopic history remains mathematically recoverable in the global state after a biological organization disperses. Static recoverability in `U` does not establish a surviving active carrier, ongoing binding, or continued personal experience.
4. **Overlapping social teams:** Under one fixed microscopic factorization, strict laminarity forbids two overlapping teams sharing an indivisible person from both qualifying simultaneously as autonomous regions. Explaining overlapping memberships requires distinct communication channels, separated timescales, a larger common parent, or non-autonomous coordination among separate subjects.

## 9. How to Reproduce

Run the Rust audit suite, the TypeScript cross-verifier, or open the offline browser workbench locally:

```bash
cargo test -p nested-selves-hierarchical-agency-rust
npx tsx test/verify/nested-selves-hierarchical-agency.ts
open view/nested-selves-lab.html
```
