# Experiential Unity and Quantum Boundaries

Code: [`code/proof/Vibe/ExperientialUnityBoundary.lean`](../code/proof/Vibe/ExperientialUnityBoundary.lean), [`code/compute/physics/experiential-unity-boundary-rust/`](../code/compute/physics/experiential-unity-boundary-rust/), [`test/verify/experiential-unity-boundary.ts`](../test/verify/experiential-unity-boundary.ts).

This note formalizes how coherent experiential units acquire sharp, non-overlapping boundaries inside a single unitary quantum substrate on the 4D `{3,4,3,4}` honeycomb. Every structural claim below rests on exact quantum information identities and combinatorial geometry, without an ad-hoc exclusion postulate and without collapsing phenomenal polarity into third-person structure.

## 1. The Structural Boundary Problem

Any theory that identifies coherent subjects with subsystems of a larger physical whole faces three structural obstructions:

1. **Failure of classical Markov blankets on entangled states.** A classical Markov blanket partitions a graph into internal states `I`, blanket `B`, and external environment `E` such that `I` and `E` are conditionally independent given `B`. On a quantum state, long-range entanglement can bypass `B` completely. A Bell pair shared directly between `I` and `E` with a trivial blanket `B` has quantum conditional mutual information `I(I : E | B) = 2` bits, breaking blanket shielding even when no classical edge connects `I` to `E`.
2. **Washout under unconditioned mixtures.** Evaluating entanglement or integration on an unconditioned global mixture across decohered macroscopic branches folds classical branch uncertainty into external coupling. Even when every individual branch sustains a tightly bound subsystem, the global mixture can drag its autonomy margin below zero.
3. **Hyperbolic boundary dominance.** On a negatively curved discrete graph such as `{3,4,3,4}`, the boundary shell of any ball `B_D` grows exponentially at the same rate as the interior volume. Every uniformly coupled hyperbolic region has more outward boundary links than internal cut links, preventing uniform bulk regions from isolating themselves from the surrounding bath.

## 2. Exact Quantum Laminarity

Let `V` be a finite set of quantum degrees of freedom in a joint state `rho_V`, and let `S(X) = -Tr(rho_X log_2 rho_X)` denote von Neumann entropy in bits. For any subsystem `A` of `V` with `|A| >= 2` and complement `A^c = V \ A`, define:

- **Internal binding:**
  `B_int(A) = min_{A_1 U A_2 = A} I(A_1 : A_2)`
  where the minimum ranges over all nontrivial bipartitions `A_1, A_2` of `A`, and `I(U : W) = S(U) + S(W) - S(UW)`.
- **External coupling:**
  `E_ext(A) = I(A : A^c) = S(A) + S(A^c) - S(V)`.
- **Strict autonomy criterion:** `A` is autonomous when `B_int(A) > E_ext(A)`.

Suppose two subsets `A` and `B` properly overlap. Partition `V` into the four disjoint regions `X = A \ B`, `Y = A ∩ B`, `Z = B \ A`, and `W = V \ (A U B)`, where `X`, `Y`, and `Z` are all nonempty. Expanding the mutual informations term by term yields the exact three-line identity:

```text
E_ext(A) - I(Y : Z) = I(X : Z | Y) + I(XY : W | Z)
E_ext(B) - I(X : Y) = I(X : Z | Y) + I(YZ : W | X)
(E_ext(A) + E_ext(B)) - (I(X : Y) + I(Y : Z)) = 2 I(X : Z | Y) + I(XY : W | Z) + I(YZ : W | X)
```

By strong subadditivity of von Neumann entropy (SSA), every conditional mutual information on the right-hand side is nonnegative, so:

```text
I(X : Y) + I(Y : Z) <= E_ext(A) + E_ext(B)
```

Because `(X, Y)` is a valid nontrivial bipartition of `A` and `(Y, Z)` is a valid nontrivial bipartition of `B`, the minimum-cut definition gives `B_int(A) <= I(X : Y)` and `B_int(B) <= I(Y : Z)`. Combining these bounds yields `B_int(A) + B_int(B) <= E_ext(A) + E_ext(B)`, contradicting `B_int(A) > E_ext(A)` and `B_int(B) > E_ext(B)`.

Therefore, the family of autonomous subsystems is strictly **laminar**: for any two autonomous subsets `A` and `B`, either `A ∩ B = empty`, `A ⊆ B`, or `B ⊆ A`. The autonomous subsystems of any quantum state automatically form a unique canonical rooted forest with zero partial overlap and zero arbitrary exclusion axiom. Dropping the external term `E_ext` destroys this structure. On an entangled 4-qubit state, requiring only `B_int(A) > 0` admits proper overlaps, confirming that the comparison `B_int > E_ext` is necessary.

## 3. Quantum Markov Blankets and Branch-Resolved Unity

### Petz Recovery and Fawzi-Renner Coupling

For a tripartite split `(I, B, E)` into internal degrees of freedom `I`, boundary blanket `B`, and environment `E`, conditional shielding is measured by the quantum conditional mutual information `I(I : E | B) = S(IB) + S(BE) - S(B) - S(IBE)`. By data processing (equivalently SSA), this leakage never exceeds the total external coupling of `I`:

```text
0 <= I(I : E | B) <= I(I : BE) = E_ext(I)
```

The Petz recovery map `R_{B -> BE}(X_B) = rho_{BE}^{1/2} (rho_B^{-1/2} X_B rho_B^{-1/2} ⊗ I_E) rho_{BE}^{1/2}` reconstructs `rho_{IBE}` from the internal-blanket marginal `rho_{IB}` alone. By the Fawzi-Renner theorem, recovery fidelity satisfies:

```text
F(rho_{IBE}, (id_I ⊗ R_{B -> BE})(rho_{IB})) >= 2^{-I(I : E | B)}
```

When `I(I : E | B) = 0`, the blanket screens `I` from `E` exactly and Petz recovery achieves `F = 1`. Conversely, on a non-Markov `I-E` Bell pair `|Phi+>_{IE} ⊗ |0>_B`, direct entanglement across the blanket produces `I(I : E | B) = 2` bits and collapses Petz fidelity to `F = 1/4`, saturating `2^{-2}` and exposing blanket failure immediately.

### Branch-Resolved Decomposition

Under unitary evolution coupled to a recording environment `E` (Key 8 of Vibe Theory), pointer interactions copy branch outcomes redundantly into orthogonal environment states `|k>_E` with Born weights `p_k`. Consider a two-branch decohered mixture `rho_{AE} = p (rho_A^{(0)} ⊗ |0><0|_E) + (1 - p) (rho_A^{(1)} ⊗ |1><1|_E)` where `rho_A^{(0)}` and `rho_A^{(1)}` have orthogonal supports on `A` and positive branch autonomy margins `M^{(k)} = B_int^{(k)} - E_ext^{(k)} > 0`.

Block-diagonal entropy additivity gives:

```text
S(rho_A) = H(p) + p S(rho_A^{(0)}) + (1 - p) S(rho_A^{(1)})
```

where `H(p) = -p log_2 p - (1 - p) log_2(1 - p)` is the binary Shannon entropy. In the unconditioned state `rho_{AE}`, the external mutual information `I(A : E)` increases by `H(p)` (or `2 H(p)` in the pure global superposition before tracing redundant records). At `p = 0.5`, this branch-mixing penalty drives the unconditioned autonomy margin `M_uncond < 0` even while the Born-weighted branch margin `p M^{(0)} + (1 - p) M^{(1)}` remains strictly positive. Conditioning on decohered Quantum Darwinism branches is therefore mathematically required for macroscopic subjects to register positive unity.

## 4. Graded Unity and Split-Brain Bifurcation

Strict autonomy `B_int > E_ext` defines a sharp laminar topology while admitting a continuous normalized unity index `U_unity(A)` on `[0, 1]`, expressed either relative to local cut capacity `clamp((B_int(A) - E_ext(A)) / C_cut, 0, 1)` (with `C_cut = 2` bits per single-qubit cut) or normalized by total correlation:

```text
U_unity(A) = max(0, B_int(A) - E_ext(A)) / (B_int(A) + E_ext(A))
```

with `U_unity(A) = 0` whenever `B_int(A) + E_ext(A) = 0`. Under either normalization, `U_unity(A) > 0` if and only if `A` is autonomous, and `U_unity(A) = 1` at maximal internal binding with zero external coupling.

- **Monotonic anesthesia decay.** As anesthetic depth suppresses long-range internal integration `B_int` relative to external bath coupling `E_ext`, `U_unity` decreases monotonically from a positive waking baseline (`U_unity > 0.1`) and hits exact zero once `B_int <= E_ext`.
- **Three-regime split-brain phase diagram.** Model two hemispheres `L` and `R` with internal binding `b_H`, per-hemisphere environmental coupling `e_H`, whole-brain environmental coupling `e_W = 2 e_H` (with `b_H > 2 e_H`), and callosal coupling `c`. Whole-brain internal binding across the callosal cut is `min(c, b_H)`, while each hemisphere sees external coupling `E_ext(H) = e_H + c`. Sweeping `c` from strong intact connectivity down to complete callosotomy produces three exact regimes:
  1. **Unified (`c > b_H - e_H`):** Whole brain `W = L U R` satisfies `U_unity(W) > 0`, while each individual hemisphere satisfies `E_ext(H) > b_H` and `U_unity(H) = 0`. The canonical laminar tree contains one macro-unit `{W}`.
  2. **Nested (`e_W < c < b_H - e_H`):** Both `W` and the individual hemispheres satisfy strict autonomy (`U_unity(W) > 0`, `U_unity(L) > 0`, `U_unity(R) > 0`). Laminarity holds cleanly as the nested hierarchy `L, R ⊂ W`.
  3. **Split (`c <= e_W`):** Whole-brain autonomy vanishes (`U_unity(W) = 0`), leaving two disjoint autonomous hemispheres `{L}` and `{R}`. Because severing `c` removes cross-hemispheric coupling from `E_ext(H)`, hemispheric unity strictly increases upon fission (`fission_micro_gain > 0`).

## 5. Hyperbolic Boundary Dominance and Escape Mechanisms

On the 4D `{3,4,3,4}` hyperbolic honeycomb, the exact parabolic cusp shell counts `N_D` generated by the Cartier-Foata transfer matrix `M_24` (proved in `Vibe.CuspGrowth`) follow the Steinberg cubic recurrence `N_{D+4} = 21 N_{D+3} - 51 N_{D+2} + 23 N_{D+1}` for `D >= 0`:

| Depth `D` | Shell count `N_D` | Cumulative ball `|B_D|` | Boundary fraction `N_D / |B_D|` | Core ratio `24 / N_D` | Wall cut `5^D / N_D` |
| --- | --- | --- | --- | --- | --- |
| 0 | 1 | 1 | 1.000000 | 24.000000 | 1.000000 |
| 1 | 18 | 19 | 0.947368 | 1.333333 | 0.277778 |
| 2 | 330 | 349 | 0.945559 | 0.072727 | 0.075758 |
| 3 | 6,034 | 6,383 | 0.945324 | 0.003977 | 0.020716 |
| 4 | 110,298 | 116,681 | 0.945295 | 0.000218 | 0.005666 |
| 5 | 2,016,114 | 2,132,795 | 0.945292 | 0.000012 | 0.001550 |
| 6 | 36,851,978 | 38,984,773 | 0.945292 | 0.000001 | 0.000424 |

For every depth `D >= 1`, the outer boundary shell accounts for more than `17 / 18` (`0.944444`) of all docks in the cusp ball, converging toward `(lambda - 1) / lambda ≈ 0.945292` where `lambda ≈ 18.2787` is the real root of `x^3 - 21 x^2 + 51 x - 23 = 0`. Both the single-dock degree ratio `24 / N_D` and the 3D wall hyperplane cut ratio `5^D / N_D` drop strictly below `1 / 13` (`0.076923`) for all `D >= 2` and decay exponentially as `D` grows. Under uniform isotropic coupling, no hyperbolic ball of depth `D >= 1` can satisfy `B_int > E_ext`.

Three mechanisms escape this hyperbolic no-go bound:

1. **Coupling contrast.** An internal-to-external coupling ratio exceeding the boundary-to-cut factor restores `B_int > E_ext` even in negatively curved geometry.
2. **Flat 3D `{4,3,4}` horosphere geometry.** The ideal cusp layer of `{3,4,3,4}` is the flat 3D cubic honeycomb `{4,3,4}`. For any cube of side length `L >= 2`, the volume is `L^3`, the surface area is `6 L^2`, and a balanced bisecting cut has area `L^2`. The surface-to-cut ratio is identically `6.0` at every scale `L`, and the surface-to-volume ratio decays as `6 / L -> 0`. A constant `O(1)` coupling contrast therefore sustains macroscopic autonomy on the 3D husk at arbitrarily large `L`.
3. **Holographic `[[24, 1, 8]]_3` qutrit stabilizer shielding.** On the full-`W(F_4)`-covariant `[[24, 1, 8]]_3` code (`Vibe.HolographicCode`), distance `d = 8` guarantees zero logical leakage `I(L : E) = 0` to every boundary erasure subset `E` of weight `|E| <= 7`, driving `E_ext = 0` on the encoded bulk logical sector until weight `|E| = 8` intersects a logical operator support.

## 6. Bare-`U` Dynamical Persistence Dichotomy

A static autonomous boundary only persists across beats if the microscopic unitary step `U` preserves its subspace projector `P` (`P^2 = P = P^H`). For any unitary `U` and orthogonal projector `P`, the Frobenius norm squared of the commutator `[U, P] = U P - P U` equals twice the total single-beat subspace escape trace:

```text
Tr([U, P]^H [U, P]) = 2 Tr(P U (I - P) U^H)
```

Iterating the telescoping identity `[U^T, P] = sum_{k=0}^{T-1} U^k [U, P] U^{T-1-k}` and using unitary invariance of the Frobenius norm yields the subadditive `T`-beat drift bound:

```text
||[U^T, P]||_F <= T ||[U, P]||_F
Tr(P U^T (I - P) (U^T)^H) <= T^2 Tr(P U (I - P) U^H)
```

This identity separates bare-`U` dynamics into a sharp dichotomy:

- **Exact commutant persistence (`[U, P] = 0`).** Whenever a subspace commutes with the active unitary gate, single-beat and all-time `T`-beat escape vanish identically. Both `M_meet` decoherence-free subspaces and `M_pair` interaction-only code subspaces exhibit zero escape rate.
- **Generic bare-`U` syndrome breaking and ballistic dispersion.** Under the full homogeneous bare `U` step without active stabilization, `18` of the `23` stabilizer generators of the `[[24, 1, 8]]_3` code fail to commute with `U`, and generic unshielded excitations disperse ballistically into the expanding hyperbolic bulk. Persistent long-lived boundaries on the bare substrate therefore require exact commutant sectors, localized conserved defects, or active error-correcting feedback on the 3D horosphere.

## 7. Epistemic Ledger

| Tier | Scope | Verified Artifacts |
| --- | --- | --- |
| **Tier A** | Exact mathematical theorems checked in Lean 4 (`0 sorry`, `0 axiom`, `0 native_decide`, `0 unsafe`, `0 implemented_by`, `0 open Classical`) | `code/proof/Vibe/ExperientialUnityBoundary.lean` (8 headline theorems: `thm_eub_quantum_laminarity_from_ssa`, `thm_eub_quantum_markov_blanket_petz_bound`, `thm_eub_branch_resolved_unity_and_darwinism`, `thm_eub_graded_unity_split_brain_and_nesting`, `thm_eub_hyperbolic_boundary_dominance_and_escape`, `thm_eub_unitary_commutant_escape_and_persistence`, `thm_eub_bare_u_dynamical_dichotomy`, `thm_eub_observer_independence_and_axiom_e_boundary`) |
| **Tier B** | Deterministic zero-PRNG numerical sweeps and independent cross-checks across all 7 fail-closed gates (`EUB-G1` through `EUB-G7`) | `code/compute/physics/experiential-unity-boundary-rust/` and `test/verify/experiential-unity-boundary.ts` |
| **Tier C** | Irreducible scientific and ontological boundaries (zero overclaims) | (1) Phenomenal polarity (`Axiom E` / Hard Problem independence, proved non-derivable from third-person physical structure alone in `Vibe.QualiaIndependence`). (2) Autonomous dynamical self-stabilizing quantum error correction under bare homogeneous `U` without engineered active correction or persistent defects. (3) Prospective empirical testing of graded unity and split-brain regimes in biological neural systems. |
