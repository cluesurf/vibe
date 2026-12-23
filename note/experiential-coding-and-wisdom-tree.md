# Experiential Coding and Wisdom Tree on the 24-Cell

This dossier documents the formal and computational framework for ternary seed unfolding, 24-slot three-bank balanced-dipole error correction, same-cusp parabolic word rigidity versus continuum scalar arches, causal mechanism separation, reversible ternary write-uncompute provenance, symbol-relabeling equivariance, and context-sensitive wisdom policies. Every calculation is strictly deterministic with zero pseudo-random generators, cross-checked across Lean `4.35.0`, curated Rust (`experiential-coding-wisdom-tree-rust`), TypeScript (`test/verify/experiential-coding-and-wisdom-tree.ts`), and the offline browser workbench (`view/experiential-coding-wisdom-tree-lab.html`).

## 1. Epistemic Scope and Boundaries

Every theorem and numerical audit separates exact discrete coding, Coxeter word geometry, and causal intervention logic from dynamical persistence and philosophical bridge claims.

| Component | Provenance | Certified Scope | Explicit Open Boundary |
| --- | --- | --- | --- |
| Six-Trit Seed Expansion `GF(3)^6 -> GF(3)^64` | Lean Thm 1 + Rust Audit 1 | Exact power-of-two inversion (729/729), exact $`d_{\mathrm{min}} = 32`$ (42 minimum-weight words), 3 domain readers | Empirical semantic grounding in biological organisms |
| 24-Slot Three-Bank Balanced-Dipole Code | Lean Thm 2 + Rust Audit 2 | 729/729 charge 0, 2,187/2,187 single-bank recovery, 840,537 disjoint radius-2 words (0 collisions), $`81 < 729`$ two-bank wall (9-to-1 fibers) | Physical error-correcting hardware or active biological stabilizers |
| Bare Unitary $`D_4`$ Streaming Persistence | Lean Thm 8 + Rust Audit 3 (negative) | Exact $`W(F_4)`$ unitary evolution on 19,208-dock even-sum $`D_4`$ sublattice of $`(\mathbb{Z} / 14\mathbb{Z})^4`$ (`max_norm_err = 7.89e−14`, true inscribed 16-cell dipoles), fidelity decays to 0.1539 at $`t = 6`$ ($`7.86 \times 10^{-4}`$ at $`t = 5`$) | Active stabilizer cycles required for physical codeword persistence |
| Same-Cusp Parabolic Rigidity vs Scalar Arch | Lean Thm 3 + Rust Audit 4 | Exact discrete $`W(\Gamma_{24})`$ length `2R` ($`10, 66, 394, 2306`$) across all three $`\{4,3,4\}`$ axes $`(0,1)`$, $`(4,5)`$, $`(8,9)`$ vs continuum $`H^4`$ scalar arch ($`4, 6, 8, 10`$), light-cone $`60 > 6`$ beats | Continuum metric embeddings do not create discrete cell-graph shortcuts |
| Potter Base-9 and Diamond-DAG Addressing | Lean Thm 3 + Rust Audit 4 | Base-9 width-4 `[3,2,1] -> 2358 ∈ [2349, 2430)`, 48/48 disjoint depth-2 subtrees, diamond `3d+1` vs $`2^d`$ vs $`4\cdot2^d-3`$ BFS-verified through $`d = 10`$ | Large-scale ontology curation or empirical NLP extraction |
| Three-Mechanism Causal Separation | Lean Thm 4 + Rust Audit 6 | 100% baseline tie vs $`3 \times 3`$ identity counterfactual matrix across novel target, sender absence, and record destruction | No claim of telepathy or unmediated nonlocal communication |
| Triad Secret Sharing Over $`\mathrm{GF}(3)^6`$ | Rust Audit 6 | Exhaustive 729/729 triad recovery (9.509775 bits), all three 2-share pairs bijective, independent single-share and two-share leakage 0.0 bits ($`\le 2.13 \times 10^{-14}`$ FP floor) | Cryptographic key-distribution infrastructure in hardware |
| $`S_3`$ Equivariance and Stage 1 to 6 Grounding Curriculum | Lean Thm 6 ($`S_3`$) + Rust Audit 5 (Stages 1 to 6) | Exact $`S_3`$ internal-relation equivariance broken at Stage 4 grounding (untutored Reader B $`[2,0,1]`$ solves bijection $`[1,2,0]`$ and transfers to Student $`[1,2,0]`$ at 6/6) | Empirical symbol-grounding dynamics in biological brains |
| Two-Cue Disambiguation, Wisdom, and 4-Choice Capacity | Lean Thm 7 (junction and wisdom) + Rust Audit 7 (4-choice `I(X : Y)`) | Two-cue `50% -> 100%`, condition-sensitive wisdom $`8 > 3, 2`$, monotonic 4-choice `I(X : Y)` sweep (0.0 to 2.0 bits/trial) | Normative moral philosophy beyond stated utility tables |
| Reversible Write and 3-Field Provenance | Lean Thm 5 + Rust Audit 8 | 531,441/531,441 exact reversible bijection (0 collisions), `27 -> 9` witness-erasure collapse separating autobiography from empathy | Subjective phenomenal identity (`AxiomE` / `QualiaIndependence`) |

## 2. Six-Trit Seed Unfolder and Multi-Medium Projections

A six-trit seed $`s = (s_0, \dots, s_5) \in \mathrm{GF}(3)^6`$ ($`3^6 = 729`$ states) expands deterministically into a 64-event ternary sequence $`evalSeed(s, i) = (\Sigma_{j=0}^{5} bit(i, j) \cdot s_j) mod 3`$ for $`i \in \{0, \dots, 63\}`$. Reading the six power-of-two coordinates $`i = 1, 2, 4, 8, 16, 32`$ recovers every seed coordinate exactly (`729 / 729` exact inversions). Partitioning $`\{0, \dots, 63\}`$ into 32 pairs $`(i, i \oplus 2^k)`$ along any coordinate $`k`$ where two seeds differ forces at least one mismatch per pair, proving exact minimum Hamming distance $`d_{\mathrm{min}} = 32`$ (attained by 42 nonzero words and 15,309 of the 265,356 unordered seed pairs, with exact nonzero weight histogram `32: 42`, `40: 210`, `42: 154`, `43: 42`, `44: 210`, `48: 70`).

Projecting the same 64-event ternary code onto three independent reader vocabularies (`Music`: $`\{rest, lift, drop\}`$, `Movement`: $`\{still, step, turn\}`$, `Valence`: $`\{calm, open, tight\}`$) preserves the underlying trajectory with `0 / 64` round-trip discrepancies across all three media.

## 3. Twenty-Four-Slot Three-Bank Balanced-Dipole Code

Mapping each seed $`(a_A, b_A, a_B, b_B, a_C, b_C)`$ into twelve trits across the three inscribed 16-cell banks of the 24-cell places systematic data and cross-bank linear parities $`(s_X = a_X + b_X mod 3, d_X = a_X + 2 b_X mod 3)`$ into disjoint banks:

```text
Bank A = (a_A, b_A, s_B, d_C)
Bank B = (a_B, b_B, s_C, d_A)
Bank C = (a_C, b_C, s_A, d_B)
```

Each trit maps into a balanced signed dipole `0 -> (0, 0)`, `1 -> (+1, −1)`, `2 -> (−1, +1)` across 24 signed slots. Every pair and every full 24-slot codeword carries exact zero net signed charge (`729 / 729`). Erasing any single bank leaves both $`s_X`$ and $`d_X`$ intact in the two surviving banks, recovering $`a_X = 2(s_X + d_X) mod 3`$ and $`b_X = 2(s_X - d_X) mod 3`$ across all `2,187 / 2,187` single-bank trials (100%). Erasing two banks leaves only one 4-trit bank ($`3^4 = 81 < 729 = 3^6`$), producing exact 9-to-1 collision fibers on every bank ($`[81, 81, 81]`$ unique surviving states).

Every nonzero 2-trit difference produces weight 3 in its four-trit block and flips both slots of each differing dipole, giving exact minimum trit distance 3 and minimum signed-slot Hamming distance $`d_{\mathrm{min}} = 6`$ (slot weight histogram `6: 24`, `12: 192`, `18: 512`). Exhaustive enumeration of all $`729 \times (1 + 48 + 1{,}104) = 840{,}537`$ received words within Hamming radius 2 verifies 840,537 distinct words and 0 decoding collisions.

## 4. Bare Unitary Streaming Dispersion Versus Active Stabilization

Classical error-correcting distance inside one 24-cell does not imply dynamical persistence under bare unitary evolution. Embedding the 12 dipole pairs directly onto the three inscribed 16-cells of $`d4_{\mathrm{roots},24}()`$ (Bank A $`\{(0,3),(1,2),(20,23),(21,22)\}`$, Bank B $`\{(4,7),(5,6),(16,19),(17,18)\}`$, Bank C $`\{(8,11),(9,10),(12,15),(13,14)\}`$, every pair antipodal with $`dot4 = -2`$ and zero intra-bank $`\pm1`$ edges) and evolving the normalized codeword for seed $`[1, 0, 2, 1, 0, 2]`$ on the even-sum $`D_4`$ sublattice of $`(\mathbb{Z} / 14\mathbb{Z})^4`$ (19,208 docks, guaranteeing zero finite-size wrap-around across all $`t = 0\text{–}6`$ even at the outer light-cone wavefront) under the exact $`24 \times 24`$ $`W(F_4)`$-covariant orthogonal coin ($`orthogonality_{\mathrm{err}} = 8.84 \times 10^{-16}`$, `max_unitary_norm_err = 7.89e−14`) drops codeword fidelity from 1.0000 at $`t = 0`$ to 0.0000 at $`t = 1`$, 0.0402 at $`t = 2`$, 0.0049 at $`t = 3`$, 0.2270 at $`t = 4`$, $`7.86 \times 10^{-4}`$ at $`t = 5`$, and 0.1539 at $`t = 6`$ while spatial participation spreads across 17.45 docks at $`t = 6`$ (peaking at 76.88 docks at $`t = 3`$). Persistent physical storage therefore requires an explicit active stabilizer or conserved dynamical pocket rather than bare streaming alone.

## 5. Same-Cusp Parabolic Word Rigidity and Wisdom-Tree Addressing

Reconciling `Vibe.BulkHuskNavigation.dtsArchHops` against `Vibe.SpectralAndContours.thm_sc_parabolic_word_convexity` separates two distinct quantities cleanly:

| Depth $`D`$ | Separation $`R`$ | Continuum $`H^4`$ Scalar Arch | Exact Discrete $`W(\Gamma_{24})`$ Same-Cusp Length `2R` | Ratio `2R / Arch` |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 5 | 4 | 10 | $`2.50\times`$ |
| 2 | 33 | 6 | 66 | $`11.00\times`$ |
| 3 | 197 | 8 | 394 | $`49.25\times`$ |
| 4 | 1,153 | 10 | 2,306 | $`230.60\times`$ |

The parameterized homomorphism `W(Γ₂₄) -> D_∞` mapping $`F_a(n) = -n`$, $`F_b(n) = 1 - n`$, and all other 22 generators to the identity proves unconditionally in Lean Theorem 3 that EVERY ambient $`W(\Gamma_{24})`$ word equivalent to $`(F_b F_a)^R`$ has length at least `2R` across all three $`\{4,3,4\}`$ cusp axes $`(0, 1)`$, $`(4, 5)`$, and $`(8, 9)`$ (with cross-axis orthogonality $`dot4 = 1`$ verified across all 12 cross-axis pairs in Rust). By the triangle inequality, two localized patches of radii $`r_A = r_B = 3`$ separated by 66 discrete hops require at least $`66 - 3 - 3 = 60`$ causal beats strictly exceeding the 6-hop continuum scalar arch.

For hierarchical indexing, base-9 width-4 Potter structural codes map the 8 branches by 6 categories into 48 pairwise disjoint width-81 intervals inside `[729, 6561)`, placing $`[3, 2, 1]`$ at `2358` inside `[2349, 2430)`. On a $`d`$-stage diamond DAG ($`d = 1\text{–}10`$, direct BFS path enumeration verified across all ten stages through $`d = 10`$), minimal vertex storage grows linearly as `3d + 1` (31 at $`d = 10`$) while universal-cover tree replication grows exponentially as $`2^d`$ sink paths (1,024) and $`4 \cdot 2^d - 3`$ total prefixes (4,093).

## 6. Causal Separation and Context-Sensitive Wisdom

Three mechanisms that produce identical 100% baseline accuracy on shared-origin cues separate into the exact $`3 \times 3`$ identity matrix under counterfactual interventions: only **Live Causal Channel** succeeds on a novel unrecorded post-separation target, only **Persistent Shared Record** succeeds when the sender is absent on a recorded update, and only **Shared History** succeeds on an origin cue when the record is destroyed and the sender is absent. In parallel, Rust Audit 6 verifies 3-agent additive secret sharing ($`Places + Order + Key = Secret mod 3`$ over $`\mathrm{GF}(3)^6`$) across all three 2-share pairs (`(Places, Order)`, `(Places, Key)`, `(Order, Key)`) and exact 729-key bijectivity, confirming independent single-share and two-share leakage 0.0 bits ($`\le 2.13 \times 10^{-14}`$ floating-point floor) while restoring `729 / 729` secrets (9.509775 bits) when the full triad combines.

On 64-event trajectories, pointwise $`S_3`$ symbol relabelings preserve all internal equality relations and Hamming distances (Lean Theorem 6), so in Rust Audit 5 Reader A (canonical $`[0, 1, 2]`$), untutored Reader B (initialized at cyclic $`[2, 0, 1]`$), and ungrounded Reader C (initialized at swapped $`[0, 2, 1]`$) all score 1.0 across syntax Stages 1 to 3 via recursive halving segmentation across all six dyadic scales ($`half \in \{32, 16, 8, 4, 2, 1\}`$), dyadic shift invariance, and 7-probe reconstruction. External causal outcome grounding at Stage 4 breaks $`S_3`$: Reader B solves the exact grounding bijection $`[1, 2, 0]`$, achieves 1.0 on grounding, 1.0 on condition-sensitive discernment (versus 0.5 for a live unadapted uniform always-help ablation), and transfers its calibration and probe protocol to an independent Student initialized at $`[1, 2, 0]`$ for `6 / 6` (1.0) accuracy on unseen seeds, while ungrounded Reader C drops to $`282 / 768 = 0.3671875`$ at Stage 4 and 0.0 at Stages 5 to 6.

Under a symmetric 4-choice unfamiliar-ending protocol, exact mutual information $`I(X : Y) = 2 + p log_2 p + (1 - p) log_2((1 - p) / 3)`$ sweeps monotonically from 0.000000 bits/trial at $`p = 0.25`$, through 0.009235 at $`p = 0.30`$, 0.078072 at $`p = 0.40`$, 0.207519 at $`p = 0.50`$, and 0.792481 at $`p = 0.75`$, to 2.000000 bits/trial at $`p = 1.00`$. At a symmetric two-branch junction, all four single-cue policies achieve exact $`1/2`$ (50%) accuracy while two-cue history achieves 1 (100%). Across paired crisis and autonomy contexts, the condition-sensitive wisdom policy achieves unique maximum paired score 8, strictly beating uniform Always Help (3), Always Withhold (2), and Inverted ($`-3`$). Finally, exhaustive evaluation over all $`729 \times 729 = 531{,}441`$ register pairs confirms exact reversible ternary write/uncompute bijectivity (0 collisions), while erasing the witness tag from the 27 three-field `(Witness, Narrator, Reader)` provenance records produces a `3:1` collapse onto 9 images that collides first-person autobiography $`(0, 0, 0)`$ with second-person empathy $`(1, 0, 0)`$.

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
