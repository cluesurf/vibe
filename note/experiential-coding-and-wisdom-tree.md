# Experiential Coding and Wisdom Tree on the 24-Cell

This dossier documents the formal and computational framework for ternary seed unfolding, 24-slot three-bank balanced-dipole error correction, same-cusp parabolic word rigidity versus continuum scalar arches, causal mechanism separation, reversible ternary write-uncompute provenance, symbol-relabeling equivariance, and context-sensitive wisdom policies. Every calculation is strictly deterministic with zero pseudo-random generators, cross-checked across Lean `4.35.0`, curated Rust (`experiential-coding-wisdom-tree-rust`), TypeScript (`test/verify/experiential-coding-and-wisdom-tree.ts`), and the offline browser workbench (`view/experiential-coding-wisdom-tree-lab.html`).

## 1. Epistemic Scope and Boundaries

Every theorem and numerical audit separates exact discrete coding, Coxeter word geometry, and causal intervention logic from dynamical persistence and philosophical bridge claims.

| Component | Status | Certified Scope | Explicit Open Boundary |
| --- | --- | --- | --- |
| Six-Trit Seed Expansion `GF(3)^6 -> GF(3)^64` | Proved and audited | Exact power-of-two inversion (`729/729`), exact `d_min = 32` (`42` minimum-weight words), `3` domain readers | Empirical semantic grounding in biological organisms |
| 24-Slot Three-Bank Balanced-Dipole Code | Proved and audited | `729/729` charge `0`, `2,187/2,187` single-bank recovery, `840,537` disjoint radius-2 words (`0` collisions), `81 < 729` two-bank wall | Physical error-correcting hardware or active biological stabilizers |
| Bare Unitary `D₄` Streaming Persistence | Audited negative | Exact `W(F₄)` unitary evolution on `2,048`-dock 4D `D₄` torus (`max_norm_err = 5.65e−14`), fidelity decays to `0.2841` at `t = 6` (`1.44e−6` at `t = 5`) | Active stabilizer cycles required for physical codeword persistence |
| Same-Cusp Parabolic Rigidity vs Scalar Arch | Proved and audited | Exact discrete `W(Γ₂₄)` length `2R` (`10, 66, 394, 2306`) vs continuum `H⁴` scalar arch (`4, 6, 8, 10`), light-cone `60 > 6` beats | Continuum metric embeddings do not create discrete cell-graph shortcuts |
| Potter Base-9 and Diamond-DAG Addressing | Proved and audited | Base-9 width-4 `[3,2,1] -> 2358 ∈ [2349, 2430)`, `48/48` disjoint depth-2 subtrees, diamond `3d+1` vs `2^d` vs `4·2^d−3` | Large-scale ontology curation or empirical NLP extraction |
| Causal Mechanisms and Triad Secret Sharing | Proved and audited | `100%` baseline tie vs `3 × 3` identity counterfactual matrix, triad `729/729` recovery with `0.0` bits leaked to `1` or `2` agents | No claim of telepathy or unmediated nonlocal communication |
| Grounding and Condition-Sensitive Wisdom | Proved and audited | Exact `S₃` internal-relation equivariance broken at Stage 4 grounding, two-cue `50% -> 100%`, wisdom `8 > 3, 2`, 4-choice `I(X : Y)` sweep | Normative moral philosophy beyond stated utility tables |
| Reversible Write and 3-Field Provenance | Proved and audited | `531,441/531,441` exact reversible bijection (`0` collisions), `27 -> 9` witness-erasure collapse separating autobiography from empathy | Subjective phenomenal identity (`AxiomE` / `QualiaIndependence`) |

## 2. Six-Trit Seed Unfolder and Multi-Medium Projections

A six-trit seed `s = (s₀, …, s₅) ∈ GF(3)⁶` (`3⁶ = 729` states) expands deterministically into a 64-event ternary sequence `evalSeed(s, i) = (Σ_{j=0}^{5} bit(i, j) · s_j) mod 3` for `i ∈ {0, …, 63}`. Reading the six power-of-two coordinates `i = 1, 2, 4, 8, 16, 32` recovers every seed coordinate exactly (`729 / 729` exact inversions). Partitioning `{0, …, 63}` into `32` pairs `(i, i ⊕ 2^k)` along any coordinate `k` where two seeds differ forces at least one mismatch per pair, proving exact minimum Hamming distance `d_min = 32` (attained by `42` nonzero words and `15,309` of the `265,356` unordered seed pairs, with exact nonzero weight histogram `32: 42`, `40: 210`, `42: 154`, `43: 42`, `44: 210`, `48: 70`).

Projecting the same 64-event ternary code onto three independent reader vocabularies (`Music`: `{rest, lift, drop}`, `Movement`: `{still, step, turn}`, `Valence`: `{calm, open, tight}`) preserves the underlying trajectory with `0 / 64` round-trip discrepancies across all three media.

## 3. Twenty-Four-Slot Three-Bank Balanced-Dipole Code

Mapping each seed `(a_A, b_A, a_B, b_B, a_C, b_C)` into twelve trits across the three inscribed 16-cell banks of the 24-cell places systematic data and cross-bank linear parities `(s_X = a_X + b_X mod 3, d_X = a_X + 2 b_X mod 3)` into disjoint banks:

```text
Bank A = (a_A, b_A, s_B, d_C)
Bank B = (a_B, b_B, s_C, d_A)
Bank C = (a_C, b_C, s_A, d_B)
```

Each trit maps into a balanced signed dipole `0 -> (0, 0)`, `1 -> (+1, −1)`, `2 -> (−1, +1)` across `24` signed slots. Every pair and every full 24-slot codeword carries exact zero net signed charge (`729 / 729`). Erasing any single bank leaves both `s_X` and `d_X` intact in the two surviving banks, recovering `a_X = 2(s_X + d_X) mod 3` and `b_X = 2(s_X − d_X) mod 3` across all `2,187 / 2,187` single-bank trials (`100%`). Erasing two banks leaves only one `4`-trit bank (`3⁴ = 81 < 729 = 3⁶`), producing exact `9`-to-`1` collision fibers on every bank (`[81, 81, 81]` unique surviving states).

Every nonzero 2-trit difference produces weight `3` in its four-trit block and flips both slots of each differing dipole, giving exact minimum trit distance `3` and minimum signed-slot Hamming distance `d_min = 6` (slot weight histogram `6: 24`, `12: 192`, `18: 512`). Exhaustive enumeration of all `729 × (1 + 48 + 1,104) = 840,537` received words within Hamming radius `2` verifies `840,537` distinct words and `0` decoding collisions.

## 4. Bare Unitary Streaming Dispersion Versus Active Stabilization

Classical error-correcting distance inside one 24-cell does not imply dynamical persistence under bare unitary evolution. Evolving the normalized 24-slot dipole codeword for seed `[1, 0, 2, 1, 0, 2]` on a `2,048`-dock 4D `D₄` periodic lattice `(ℤ / 8ℤ)⁴` under the exact `24 × 24` `W(F₄)`-covariant orthogonal coin (`orthogonality_err = 8.84e−16`) and exact `D₄` neighbor streaming (`max_unitary_norm_err = 5.65e−14`) drops codeword fidelity from `1.0000` at `t = 0` to `0.0000` at `t = 1`, `0.1372` at `t = 2`, `0.0006` at `t = 3`, `0.3377` at `t = 4`, `1.44e−6` at `t = 5`, and `0.2841` at `t = 6` while spatial participation spreads across `10.44` docks at `t = 6` (peaking at `72.23` docks at `t = 3`). Persistent physical storage therefore requires an explicit active stabilizer or conserved dynamical pocket rather than bare streaming alone.

## 5. Same-Cusp Parabolic Word Rigidity and Wisdom-Tree Addressing

Reconciling `Vibe.BulkHuskNavigation.dtsArchHops` against `Vibe.SpectralAndContours.thm_sc_parabolic_word_convexity` separates two distinct quantities cleanly:

| Depth `D` | Separation `R` | Continuum `H⁴` Scalar Arch | Exact Discrete `W(Γ₂₄)` Same-Cusp Length `2R` | Ratio `2R / Arch` |
| ---: | ---: | ---: | ---: | ---: |
| `1` | `5` | `4` | `10` | `2.50×` |
| `2` | `33` | `6` | `66` | `11.00×` |
| `3` | `197` | `8` | `394` | `49.25×` |
| `4` | `1,153` | `10` | `2,306` | `230.60×` |

The homomorphism `W(Γ₂₄) -> D_∞` mapping `F₀(n) = −n`, `F₁(n) = 1 − n`, and all other 22 generators to the identity proves unconditionally that EVERY ambient `W(Γ₂₄)` word equivalent to `(F₁ F₀)^R` has length at least `2R` across all three `{4,3,4}` cusp axes (`{0,1}`, `{4,5}`, `{8,9}`). By the triangle inequality, two localized patches of radii `r_A = r_B = 3` separated by `66` discrete hops require at least `66 − 3 − 3 = 60` causal beats strictly exceeding the `6`-hop continuum scalar arch.

For hierarchical indexing, base-9 width-4 Potter structural codes map the `8` branches by `6` categories into `48` pairwise disjoint width-81 intervals inside `[729, 6561)`, placing `[3, 2, 1]` at `2358` inside `[2349, 2430)`. On a `d`-stage diamond DAG (`d = 1..10`), minimal vertex storage grows linearly as `3d + 1` (`31` at `d = 10`) while universal-cover tree replication grows exponentially as `2^d` sink paths (`1,024`) and `4 · 2^d − 3` total prefixes (`4,093`).

## 6. Grounding and Causal Separation and Wisdom Policies

Three mechanisms that produce identical `100%` baseline accuracy on shared-origin cues separate into the exact `3 × 3` identity matrix under counterfactual interventions: only **Live Causal Channel** succeeds on a novel unrecorded post-separation target, only **Persistent Shared Record** succeeds when the sender is absent on a recorded update, and only **Shared History** succeeds on an origin cue when the record is destroyed and the sender is absent. In parallel, 3-agent additive secret sharing (`Places + Order + Key = Secret mod 3` over `GF(3)⁶`) yields exact `0.0000` bits mutual information to any single agent or pair while restoring `729 / 729` secrets (`9.509775` bits) when the full triad combines.

On 64-event trajectories, pointwise `S₃` symbol relabelings preserve all internal equality relations and Hamming distances, so Reader A (full dictionary), Reader B (untutored shift-rule learner), and Reader C (ungrounded `swap(1, 2)` dictionary) all score `1.0` across syntax Stages 1 to 3. External causal outcome grounding at Stage 4 breaks `S₃`: Reader B achieves `1.0` on grounding, condition discernment, and unseen-seed teaching transfer (`6 / 6`), while ungrounded Reader C drops to `0.3671875` at Stage 4 and `0.0` at Stages 5 to 6.

Under a symmetric 4-choice unfamiliar-ending protocol, exact mutual information `I(X : Y) = 2 + p log₂ p + (1 − p) log₂((1 − p) / 3)` sweeps monotonically from `0.000000` bits/trial at `p = 0.25`, through `0.009235` at `p = 0.30`, `0.078072` at `p = 0.40`, `0.207519` at `p = 0.50`, and `0.792481` at `p = 0.75`, to `2.000000` bits/trial at `p = 1.00`. At a symmetric two-branch junction, all four single-cue policies achieve exact `1/2` (`50%`) accuracy while two-cue history achieves `1` (`100%`). Across paired crisis and autonomy contexts, the condition-sensitive wisdom policy achieves unique maximum paired score `8`, strictly beating uniform Always Help (`3`), Always Withhold (`2`), and Inverted (`−3`). Finally, exhaustive evaluation over all `729 × 729 = 531,441` register pairs confirms exact reversible ternary write/uncompute bijectivity (`0` collisions), while erasing the witness tag from the `27` three-field `(Witness, Narrator, Reader)` provenance records produces a `3:1` collapse onto `9` images that collides first-person autobiography `(0, 0, 0)` with second-person empathy `(1, 0, 0)`.

## 7. Formal Proofs and Reproducibility

`code/proof/Vibe/ExperientialCodingAndWisdomTree.lean` formalizes eight public headline theorems (`thm_ecwt_*`) under Lean `4.35.0` with zero `sorry`, zero custom axioms, and zero `native_decide`:

1. `thm_ecwt_six_trit_seed_expansion_invertible_and_distance_32`
2. `thm_ecwt_twenty_four_slot_dipole_code_charge_zero_bank_recovery_and_distance_6`
3. `thm_ecwt_parabolic_cusp_no_shortcut_vs_scalar_arch`
4. `thm_ecwt_three_mechanism_causal_intervention_separation`
5. `thm_ecwt_reversible_ternary_write_uncompute_and_provenance_separation`
6. `thm_ecwt_label_permutation_equivariance_and_grounding_necessity`
7. `thm_ecwt_two_cue_context_disambiguation_and_condition_sensitive_wisdom`
8. `thm_ecwt_classical_code_vs_physical_persistence_scope_boundary`

Reproduce all checks locally:

```bash
cargo test -p experiential-coding-wisdom-tree-rust --release
cargo run --release -p experiential-coding-wisdom-tree-rust -- --mode smoke --out code/compute/physics/experiential-coding-wisdom-tree-rust/results-smoke.json
cargo run --release -p experiential-coding-wisdom-tree-rust -- --mode full --out code/compute/physics/experiential-coding-wisdom-tree-rust/results-full.json
npx tsx --no-warnings=ExperimentalWarning test/verify/experiential-coding-and-wisdom-tree.ts
bash task/reproduce.sh --mode=rust --crate=experiential-coding-wisdom-tree-rust
```
