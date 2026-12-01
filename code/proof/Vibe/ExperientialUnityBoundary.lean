import Vibe.CuspGrowth
import Vibe.HolographicCode
import Vibe.HolographicCodeExt
import Vibe.MultiBodyPersistence3434
import Vibe.QuantumMemory
import Vibe.CausalFoliation
import Vibe.QualiaIndependence
import Mathlib.Analysis.Real.Sqrt
import Mathlib.Analysis.SpecialFunctions.ExpDeriv
import Mathlib.Analysis.SpecialFunctions.Log.Basic
import Mathlib.Basic.Complex.Basic
import Mathlib.Basic.Complex.BigOperators
import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Algebra.BigOperators.Group.Finset.Basic
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Data.Finset.Basic
import Mathlib.Data.Finset.Card
import Mathlib.Data.Finset.Image
import Mathlib.Data.Finset.SDiff
import Mathlib.Data.Fintype.BigOperators
import Mathlib.Data.Matrix.Basic
import Mathlib.Data.Matrix.Mul
import Mathlib.LinearAlgebra.Matrix.ConjTranspose
import Mathlib.LinearAlgebra.Matrix.Trace
import Mathlib.Logic.Equiv.Defs
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Experiential Unity, Autonomous Cut Laminarity, Markov Blankets, and Dynamical Persistence

Lean `4.35.0` + Mathlib `v4.35.0` formal verification suite establishing eight structural theorems
governing autonomous experiential boundaries (relative to a fixed microscopic subsystem
factorization `V` selected by the local `{3,4,3,4}` gate structure of `U` and a decohered branch),
quantum Markov-blanket recovery, branch-resolved unity, graded split-brain nesting, hyperbolic
boundary dominance and flat-cusp / QEC escape, unitary commutant escape drift, bare-`U` dynamical
persistence dichotomies, and site-relabeling equivariance up to the `AxiomE` psychophysical bridge:

1. **`Vibe.ExperientialUnityBoundary.thm_eub_quantum_laminarity_from_ssa`**:
   Exact four-region Strong Subadditivity (SSA) mutual-information identity, conditional mutual
   information nonnegativity `0 ≤ I(A : B | C)` for disjoint `A, B`, unconditional quantum
   laminarity of autonomous cuts (`Disjoint A B ∨ A ⊆ B ∨ B ⊆ A`) relative to the fixed
   microscopic subsystem factorization `V`, and the non-aggregation no-go ruling out weakly coupled
   unions as autonomous units.
2. **`Vibe.ExperientialUnityBoundary.thm_eub_quantum_markov_blanket_petz_bound`**:
   Symmetric SSA data-processing monotonicity `0 ≤ I(I : E | B) ≤ I(I ∪ B : E)` and
   `I(I : E | B) ≤ I(I : B ∪ E)`, autonomous Markov-blanket tightening `I(I : E | B) < I(I : B)`,
   scalar Fawzi-Renner / universal rotated Petz recovery infidelity corollary over `ℝ` (with
   `I_cond` in nats and `F` root Uhlmann fidelity `F_root ≥ exp(-I_cond / 2)` from Junge et al.
   2018: `1 - F ≤ 1 - exp(-I_cond / 2) ≤ I_cond / 2` and exact `F = 1` at `I_cond = 0`), and
   product-vacuum neutrality `I = 0, I_cond = 0`.
3. **`Vibe.ExperientialUnityBoundary.thm_eub_branch_resolved_unity_and_darwinism`**:
   Exact branch-conditioned vs unconditioned autonomous margin drop under classical Quantum Darwinism
   record broadcasting with an explicit nonnegative Holevo deficit `δ_H ≥ 0`
   (`b_uncond - e_uncond = (∑ p_i (b_i - e_i)) - H - δ_H ≤ (∑ p_i (b_i - e_i)) - H`), strict
   unconditioned washout theorem forcing branch conditioning when `∑ p_i (b_i - e_i) ≤ H + δ_H`,
   and concrete 2-branch witness (`p = (1/2, 1/2)`, `H = 1`, `δ_H = 0`, branch margin `+3/5 > 0`,
   unconditioned margin `-2/5 < 0`).
4. **`Vibe.ExperientialUnityBoundary.thm_eub_graded_unity_split_brain_and_nesting`**:
   Capacity-normalized graded unity `gradedUnity bInt eExt norm ∈ [0, 1]` with positivity iff
   `eExt < bInt`, fixed-capacity linear-attenuation lemma (distinct from nonlinear quantum
   depolarizing noise) vanishing at `p = 1`, exact three-regime split-brain phase diagram with
   `macroMargin g_int g_c γ = min g_c g_int - 2 γ` (requiring `2 γ < g_int` in unified and nested
   regimes so `g_int = 0` cannot yield positive macro margin, and exact `+g_c` margin lift upon
   callosotomy), and a concrete three-level nested hierarchy witness.
5. **`Vibe.ExperientialUnityBoundary.thm_eub_hyperbolic_boundary_dominance_and_escape`**:
   Bridged to `Vibe.MultiBodyPersistence.thm_mbp_nonamenable_boundary_dominance`, `Vibe.CuspGrowth`,
   `Vibe.HolographicCode`, and `Vibe.HolographicCodeExt`: proves the uniform-weight `{3,4,3,4}`
   cusp-ball no-go (`c_int / 18^D < 1/13` for `D ≥ 2, c_int ≤ 24`), exact selective-insulation
   contrast threshold `w_int / w_ext > bdy / c_int`, 3D flat horosphere `{4,3,4}` cubic geometry
   (`surface / bisection = 6` and `surface / volume = 6 / L → 0`, noting strict singleton-inclusive
   autonomy at macroscopic `L` additionally requires `E_ext < 2 min log_2 d_v` via `w_ext = O(1/L^2)`
   or QEC shielding rather than constant `O(1)` nearest-neighbor coupling contrast alone), and
   direct kernel-certified `[[24, 1, 8]]_3` distance `d = 8` and all-`536,155` `|E| ≤ 7` erasure
   recovery paired with the abstract `codeShieldedLeakage` threshold map.
6. **`Vibe.ExperientialUnityBoundary.thm_eub_unitary_commutant_escape_and_persistence`**:
   Over arbitrary `Matrix (Fin n) (Fin n) ℂ` for any unitary `U` and Hermitian projector `P`, proves
   the exact Frobenius commutator-escape identity
   `Tr([U, P]ᴴ [U, P]) = 2 (Tr(P) - Tr(P U P Uᴴ)) = 2 Tr(P U (1 - P) Uᴴ)`, exact zero-escape iff
   commutation `U P = P U`, exact `T`-beat telescoping commutator identity, and exact linear
   Frobenius drift bound `‖[U^T, P]‖_F ≤ T ‖[U, P]‖_F`.
7. **`Vibe.ExperientialUnityBoundary.thm_eub_bare_u_dynamical_dichotomy`**:
   Directly bridges `Vibe.QuantumMemory.thm_q_code_space_invariant`,
   `Vibe.QuantumMemory.thm_q_pair_mixer_breaks_dfs`, `Vibe.thm_cf_activity_zero_iff_v1`,
   `Vibe.MultiBodyPersistence.thm_mbp_hyperbolic_ballistic_dilution_bound`, and
   `Vibe.MultiBodyPersistence.thm_mbp_c_odd_value_arrow_equilibrium_zero`, packaging the bare-`U`
   dynamical persistence dichotomy and nonzero-activity lock for every `C`-odd valenced state.
8. **`Vibe.ExperientialUnityBoundary.thm_eub_observer_independence_and_axiom_e_boundary`**:
   Proves exact site-relabeling equivariance `IsAutonomousCut (pushEntropy e S) V' A' ↔
   IsAutonomousCut S V A` for every bijection `e : α ≃ β` of the fixed microscopic subsystem set `V`
   (not invariance under arbitrary global Hilbert-space basis rotations), and bridges directly to
   `Vibe.QualiaIndependence.thm_qi_hard_problem_independence_theorem` and
   `Vibe.QualiaIndependence.thm_qi_bridge_axiom_uniqueness_under_calibration`.

Zero placeholders, zero custom postulates, zero kernel-bypass tactics, zero classical-open imports.
-/

set_option autoImplicit false

namespace Vibe

namespace ExperientialUnityBoundary

open scoped Matrix

/-! ## Elementary Shared Helpers -/

private theorem eub_exp_le_exp {a b : ℝ} (h : a ≤ b) : Real.exp a ≤ Real.exp b := by
  rcases lt_or_eq_of_le h with hLt | rfl
  · exact le_of_lt (Real.exp_lt_exp.mpr hLt)
  · exact le_refl _

private theorem eub_nat_cast_pow (b : ℕ) : ∀ k : ℕ, ((b ^ k : ℕ) : ℝ) = (b : ℝ) ^ k
  | 0 => by rw [Nat.pow_zero, pow_zero, Nat.cast_one]
  | k + 1 => by rw [Nat.pow_succ, pow_succ, Nat.cast_mul, eub_nat_cast_pow b k]

private theorem eub_sum_eq_zero_of_nonneg {ι : Type*} [Fintype ι] (f : ι → ℝ)
    (hf : ∀ i : ι, 0 ≤ f i) (hSum : ∑ i : ι, f i = 0) : ∀ i : ι, f i = 0 := by
  intro i
  have hLe : f i ≤ ∑ j : ι, f j :=
    Finset.single_le_sum (fun j _ => hf j) (Finset.mem_univ i)
  have hGe : 0 ≤ f i := hf i
  linarith

private theorem eub_union_assoc_comm_3 {α : Type*} [DecidableEq α] (A B C : Finset α) :
    B ∪ C ∪ A = A ∪ B ∪ C := by
  ext x
  simp only [Finset.mem_union]
  constructor
  · rintro ((hx | hx) | hx)
    · exact Or.inl (Or.inr hx)
    · exact Or.inr hx
    · exact Or.inl (Or.inl hx)
  · rintro ((hx | hx) | hx)
    · exact Or.inr hx
    · exact Or.inl (Or.inl hx)
    · exact Or.inl (Or.inr hx)

private theorem eub_union_right_comm {α : Type*} [DecidableEq α] (A B C : Finset α) :
    A ∪ C ∪ B = A ∪ B ∪ C := by
  ext x
  simp only [Finset.mem_union]
  constructor
  · rintro ((hx | hx) | hx)
    · exact Or.inl (Or.inl hx)
    · exact Or.inr hx
    · exact Or.inl (Or.inr hx)
  · rintro ((hx | hx) | hx)
    · exact Or.inl (Or.inl hx)
    · exact Or.inr hx
    · exact Or.inl (Or.inr hx)

private theorem eub_union_four_1 {α : Type*} [DecidableEq α] (X Y Z W : Finset α) :
    (X ∪ Y) ∪ (Z ∪ W) = X ∪ Y ∪ Z ∪ W := by
  rw [← Finset.union_assoc]

private theorem eub_union_four_2 {α : Type*} [DecidableEq α] (X Y Z W : Finset α) :
    (X ∪ Z) ∪ (Y ∪ W) = X ∪ Y ∪ Z ∪ W := by
  ext x
  simp only [Finset.mem_union]
  constructor
  · rintro ((hx | hx) | (hx | hx))
    · exact Or.inl (Or.inl (Or.inl hx))
    · exact Or.inl (Or.inr hx)
    · exact Or.inl (Or.inl (Or.inr hx))
    · exact Or.inr hx
  · rintro (((hx | hx) | hx) | hx)
    · exact Or.inl (Or.inl hx)
    · exact Or.inr (Or.inl hx)
    · exact Or.inl (Or.inr hx)
    · exact Or.inr (Or.inr hx)

private theorem eub_union_four_3 {α : Type*} [DecidableEq α] (X Y Z W : Finset α) :
    (X ∪ Y) ∪ W ∪ Z = X ∪ Y ∪ Z ∪ W := by
  ext x
  simp only [Finset.mem_union]
  constructor
  · rintro (((hx | hx) | hx) | hx)
    · exact Or.inl (Or.inl (Or.inl hx))
    · exact Or.inl (Or.inl (Or.inr hx))
    · exact Or.inr hx
    · exact Or.inl (Or.inr hx)
  · rintro (((hx | hx) | hx) | hx)
    · exact Or.inl (Or.inl (Or.inl hx))
    · exact Or.inl (Or.inl (Or.inr hx))
    · exact Or.inr hx
    · exact Or.inl (Or.inr hx)

private theorem eub_union_four_4 {α : Type*} [DecidableEq α] (X Y Z W : Finset α) :
    (X ∪ Z) ∪ W ∪ Y = X ∪ Y ∪ Z ∪ W := by
  ext x
  simp only [Finset.mem_union]
  constructor
  · rintro (((hx | hx) | hx) | hx)
    · exact Or.inl (Or.inl (Or.inl hx))
    · exact Or.inl (Or.inr hx)
    · exact Or.inr hx
    · exact Or.inl (Or.inl (Or.inr hx))
  · rintro (((hx | hx) | hx) | hx)
    · exact Or.inl (Or.inl (Or.inl hx))
    · exact Or.inr hx
    · exact Or.inl (Or.inl (Or.inr hx))
    · exact Or.inl (Or.inr hx)


/-! ## Section 1: Strong Subadditivity, Quantum Conditional Mutual Information & Laminarity -/

/-- Strong Subadditivity (SSA) for a finite-subsystem entropy functional `S : Finset α → ℝ`:
    `S(A ∪ B) + S(A ∩ B) ≤ S(A) + S(B)` for all finite subsystems `A, B`. -/
def HasSSA {α : Type*} [DecidableEq α] (S : Finset α → ℝ) : Prop :=
  ∀ A B : Finset α, S (A ∪ B) + S (A ∩ B) ≤ S A + S B

/-- Quantum mutual information `I(A : B) = S(A) + S(B) - S(A ∪ B)`. -/
def qmi {α : Type*} [DecidableEq α] (S : Finset α → ℝ) (A B : Finset α) : ℝ :=
  S A + S B - S (A ∪ B)

/-- Quantum conditional mutual information
    `I(A : B | C) = S(A ∪ C) + S(B ∪ C) - S(C) - S(A ∪ B ∪ C)`. -/
def qcmi {α : Type*} [DecidableEq α] (S : Finset α → ℝ) (A B C : Finset α) : ℝ :=
  S (A ∪ C) + S (B ∪ C) - S C - S (A ∪ B ∪ C)

/-- Autonomous cut predicate relative to a fixed microscopic subsystem factorization `V` (in Vibe
    Theory, the `{3,4,3,4}` dock/slot tensor-product decomposition selected by the local gate
    structure of `U`): `A ⊆ V` with `|A| ≥ 2` such that every nonempty proper bipartition `X ⊂ A`
    has internal mutual information strictly exceeding `A`'s exterior mutual information
    `I(A : V \ A) < I(X : A \ X)`. Note that `A = V` is included (`V \ V = ∅`). -/
def IsAutonomousCut {α : Type*} [DecidableEq α] (S : Finset α → ℝ) (V A : Finset α) : Prop :=
  A ⊆ V ∧ 2 ≤ A.card ∧ ∀ X : Finset α, X.Nonempty → X ⊂ A → qmi S A (V \ A) < qmi S X (A \ X)

/- Notation convention: below we label the four disjoint overlap regions as
   `X = A ∩ B`, `Y = A \ B`, `Z = B \ A`, `W = V \ (A ∪ B)` (so `A = X ∪ Y` and `B = X ∪ Z`).
   This is algebraically identical to the `(X = A \ B, Y = A ∩ B)` convention used in the
   companion note and numerical verifiers upon swapping the labels `X` and `Y`. -/
private theorem eub_ssa_identity {α : Type*} [DecidableEq α] (S : Finset α → ℝ)
    (X Y Z W : Finset α) :
    (qmi S (X ∪ Y) (Z ∪ W) + qmi S (X ∪ Z) (Y ∪ W)) - (qmi S X Y + qmi S X Z) =
      2 * qcmi S Y Z X + qcmi S (X ∪ Y) W Z + qcmi S (X ∪ Z) W Y := by
  unfold qmi qcmi
  rw [Finset.union_comm Y X, Finset.union_comm Z X, Finset.union_comm W Z, Finset.union_comm W Y,
    eub_union_assoc_comm_3 X Y Z, eub_union_right_comm X Y Z, eub_union_four_1 X Y Z W,
    eub_union_four_2 X Y Z W, eub_union_four_3 X Y Z W, eub_union_four_4 X Y Z W]
  ring

private theorem eub_qcmi_nonneg {α : Type*} [DecidableEq α] {S : Finset α → ℝ}
    (hSSA : HasSSA S) {A B C : Finset α} (hDisj : Disjoint A B) :
    0 ≤ qcmi S A B C := by
  have hUnion : (A ∪ C) ∪ (B ∪ C) = A ∪ B ∪ C := by
    ext x
    simp only [Finset.mem_union]
    constructor
    · rintro ((hx | hx) | (hx | hx))
      · exact Or.inl (Or.inl hx)
      · exact Or.inr hx
      · exact Or.inl (Or.inr hx)
      · exact Or.inr hx
    · rintro ((hx | hx) | hx)
      · exact Or.inl (Or.inl hx)
      · exact Or.inr (Or.inl hx)
      · exact Or.inl (Or.inr hx)
  have hInter : (A ∪ C) ∩ (B ∪ C) = C := by
    ext x
    simp only [Finset.mem_inter, Finset.mem_union]
    constructor
    · rintro ⟨hxA | hxC, hxB | hxC⟩
      · exact absurd hxB (Finset.disjoint_left.mp hDisj hxA)
      · exact hxC
      · exact hxC
      · exact hxC
    · intro hxC
      exact ⟨Or.inr hxC, Or.inr hxC⟩
  have hIne := hSSA (A ∪ C) (B ∪ C)
  rw [hUnion, hInter] at hIne
  unfold qcmi
  linarith

/-- Headline Theorem 1 (Unconditional Quantum Laminarity from Strong Subadditivity):
    Relative to a fixed microscopic tensor-product subsystem factorization `V`:
    1. Exact four-region SSA algebraic identity linking the cross-cut mutual-information excess to
       three conditional mutual informations (with `X = A ∩ B`, `Y = A \ B`, `Z = B \ A`,
       `W = V \ (A ∪ B)`, equivalent to the note's `(X = A \ B, Y = A ∩ B)` convention under
       `X ↔ Y`).
    2. Nonnegativity `0 ≤ I(A : B | C)` for disjoint `A, B` directly from `HasSSA S`.
    3. Unconditional Quantum Laminarity: any two autonomous cuts `A, B` inside `V` under any SSA
       entropy functional are either disjoint or nested (`Disjoint A B ∨ A ⊆ B ∨ B ⊆ A`), so the
       autonomous cuts form a unique canonical laminar forest given `(V, S)` with partial overlap
       mathematically impossible.
    4. Non-Aggregation Corollary: two disjoint nonempty subsystems `M₁, M₂` whose mutual coupling
       does not strictly exceed their joint exterior coupling cannot form a single autonomous unit
       `M₁ ∪ M₂`. -/
theorem thm_eub_quantum_laminarity_from_ssa {α : Type*} [DecidableEq α] (S : Finset α → ℝ) :
    (∀ X Y Z W : Finset α,
      (qmi S (X ∪ Y) (Z ∪ W) + qmi S (X ∪ Z) (Y ∪ W)) - (qmi S X Y + qmi S X Z) =
        2 * qcmi S Y Z X + qcmi S (X ∪ Y) W Z + qcmi S (X ∪ Z) W Y) ∧
    (HasSSA S → ∀ A B C : Finset α, Disjoint A B → 0 ≤ qcmi S A B C) ∧
    (HasSSA S → ∀ V A B : Finset α,
      IsAutonomousCut S V A → IsAutonomousCut S V B →
      Disjoint A B ∨ A ⊆ B ∨ B ⊆ A) ∧
    (∀ V M₁ M₂ : Finset α,
      M₁.Nonempty → M₂.Nonempty → Disjoint M₁ M₂ →
      qmi S M₁ M₂ ≤ qmi S (M₁ ∪ M₂) (V \ (M₁ ∪ M₂)) →
      ¬ IsAutonomousCut S V (M₁ ∪ M₂)) := by
  refine ⟨eub_ssa_identity S, fun hSSA _ _ _ hDisj => eub_qcmi_nonneg hSSA hDisj, ?_, ?_⟩
  · intro hSSA V A B hA hB
    by_contra hNot
    have hNotDisj : ¬ Disjoint A B := fun h => hNot (Or.inl h)
    have hNotSubAB : ¬ A ⊆ B := fun h => hNot (Or.inr (Or.inl h))
    have hNotSubBA : ¬ B ⊆ A := fun h => hNot (Or.inr (Or.inr h))
    let X : Finset α := A ∩ B
    let Y : Finset α := A \ B
    let Z : Finset α := B \ A
    let W : Finset α := V \ (A ∪ B)
    have hXne : X.Nonempty := by
      rw [Finset.nonempty_iff_ne_empty]
      intro hEmpty
      exact hNotDisj (Finset.disjoint_iff_inter_eq_empty.mpr hEmpty)
    have hXsubA : X ⊂ A := by
      refine Finset.ssubset_iff_subset_ne.mpr ⟨Finset.inter_subset_left, fun hEq => hNotSubAB ?_⟩
      intro a haA
      rw [← hEq] at haA
      exact (Finset.mem_inter.mp haA).2
    have hXsubB : X ⊂ B := by
      refine Finset.ssubset_iff_subset_ne.mpr ⟨Finset.inter_subset_right, fun hEq => hNotSubBA ?_⟩
      intro a haB
      rw [← hEq] at haB
      exact (Finset.mem_inter.mp haB).1
    have hAeq : A = X ∪ Y := by
      ext a
      simp only [X, Y, Finset.mem_union, Finset.mem_inter, Finset.mem_sdiff]
      constructor
      · intro haA
        by_cases haB : a ∈ B
        · exact Or.inl ⟨haA, haB⟩
        · exact Or.inr ⟨haA, haB⟩
      · rintro (⟨haA, _⟩ | ⟨haA, _⟩) <;> exact haA
    have hBeq : B = X ∪ Z := by
      ext a
      simp only [X, Z, Finset.mem_union, Finset.mem_inter, Finset.mem_sdiff]
      constructor
      · intro haB
        by_cases haA : a ∈ A
        · exact Or.inl ⟨haA, haB⟩
        · exact Or.inr ⟨haB, haA⟩
      · rintro (⟨_, haB⟩ | ⟨haB, _⟩) <;> exact haB
    have hAsX : A \ X = Y := Finset.sdiff_inter_self_left A B
    have hBsX : B \ X = Z := Finset.sdiff_inter_self_right B A
    have hVsA : V \ A = Z ∪ W := by
      ext a
      simp only [Z, W, Finset.mem_union, Finset.mem_sdiff]
      constructor
      · rintro ⟨haV, haA⟩
        by_cases haB : a ∈ B
        · exact Or.inl ⟨haB, haA⟩
        · exact Or.inr ⟨haV, fun haU => by
            rcases haU with h1 | h2
            · exact haA h1
            · exact haB h2⟩
      · rintro (⟨haB, haA⟩ | ⟨haV, haU⟩)
        · exact ⟨hB.1 haB, haA⟩
        · exact ⟨haV, fun haA => haU (Or.inl haA)⟩
    have hVsB : V \ B = Y ∪ W := by
      ext a
      simp only [Y, W, Finset.mem_union, Finset.mem_sdiff]
      constructor
      · rintro ⟨haV, haB⟩
        by_cases haA : a ∈ A
        · exact Or.inl ⟨haA, haB⟩
        · exact Or.inr ⟨haV, fun haU => by
            rcases haU with h1 | h2
            · exact haA h1
            · exact haB h2⟩
      · rintro (⟨haA, haB⟩ | ⟨haV, haU⟩)
        · exact ⟨hA.1 haA, haB⟩
        · exact ⟨haV, fun haB => haU (Or.inr haB)⟩
    have hCutA : qmi S (X ∪ Y) (Z ∪ W) < qmi S X Y := by
      have h := hA.2.2 X hXne hXsubA
      rw [hAsX, hVsA] at h
      rwa [hAeq] at h
    have hCutB : qmi S (X ∪ Z) (Y ∪ W) < qmi S X Z := by
      have h := hB.2.2 X hXne hXsubB
      rw [hBsX, hVsB] at h
      rwa [hBeq] at h
    have hDisjYZ : Disjoint Y Z :=
      Finset.disjoint_left.mpr fun a haY haZ =>
        (Finset.mem_sdiff.mp haY).2 (Finset.mem_sdiff.mp haZ).1
    have hDisjXYW : Disjoint (X ∪ Y) W := by
      rw [← hAeq]
      exact Finset.disjoint_left.mpr fun a haA haW =>
        (Finset.mem_sdiff.mp haW).2 (Finset.mem_union_left B haA)
    have hDisjXZW : Disjoint (X ∪ Z) W := by
      rw [← hBeq]
      exact Finset.disjoint_left.mpr fun a haB haW =>
        (Finset.mem_sdiff.mp haW).2 (Finset.mem_union_right A haB)
    have hC1 : 0 ≤ qcmi S Y Z X := eub_qcmi_nonneg hSSA hDisjYZ
    have hC2 : 0 ≤ qcmi S (X ∪ Y) W Z := eub_qcmi_nonneg hSSA hDisjXYW
    have hC3 : 0 ≤ qcmi S (X ∪ Z) W Y := eub_qcmi_nonneg hSSA hDisjXZW
    have hId := eub_ssa_identity S X Y Z W
    linarith
  · intro V M₁ M₂ hM1ne hM2ne hDisj hWeak hCut
    have hSub : M₁ ⊂ M₁ ∪ M₂ := by
      refine Finset.ssubset_iff_subset_ne.mpr ⟨Finset.subset_union_left, fun hEq => ?_⟩
      obtain ⟨x, hx2⟩ := hM2ne
      have hx1 : x ∈ M₁ := by
        rw [hEq]
        exact Finset.mem_union_right M₁ hx2
      exact Finset.disjoint_left.mp hDisj hx1 hx2
    have hLt := hCut.2.2 M₁ hM1ne hSub
    rw [Finset.union_sdiff_cancel_left hDisj] at hLt
    linarith


/-! ## Section 2: Quantum Markov Blanket, Petz Recovery Infidelity & Product-Vacuum Neutrality -/

/-- Headline Theorem 2 (Quantum Markov Blanket Tightening, Petz Recovery Bound & Product Vacuum):
    1. Symmetric data-processing monotonicity from `HasSSA S` and vacuum normalization `S ∅ = 0`:
       for pairwise disjoint `I, B, E`, `0 ≤ I(I : E | B) ≤ I(I ∪ B : E)` and
       `I(I : E | B) ≤ I(I : B ∪ E)`.
    2. Autonomous Markov-blanket tightening: whenever `I ∪ B` is an autonomous cut inside
       `V = I ∪ B ∪ E` (pairwise disjoint, `I` and `B` nonempty), conditional leakage across the
       blanket `B` is strictly below internal blanket binding: `I(I : E | B) < I(I : B)`.
    3. Scalar Fawzi-Renner / universal rotated Petz recovery infidelity corollary over `ℝ`: with
       `I_cond` measured in **nats** and `F` the **root Uhlmann fidelity**
       `F_root(ρ, σ) = Tr √(√ρ σ √ρ)` satisfying `exp(-I_cond / 2) ≤ F` (guaranteed by the
       universal rotated Petz recovery theorem of Fawzi-Renner / Junge-Renner-Sutter-Wilde-Winter
       2018, equivalently `2^{-I_bits / 2} ≤ F_root`), the infidelity obeys
       `0 ≤ 1 - F ≤ 1 - exp(-I_cond / 2) ≤ I_cond / 2`, and exact conditional independence
       `I_cond = 0` forces `F = 1`.
    4. Product-vacuum neutrality: any additive product-state entropy functional satisfies
       `I(A : B) = 0` and `I(A : B | C) = 0` on all pairwise disjoint finite subsystems. -/
private theorem eub_dpi {α : Type*} [DecidableEq α] (S : Finset α → ℝ)
    (hSSA : HasSSA S) (hEmpty : S ∅ = 0)
    (I B E : Finset α) (hIB : Disjoint I B) (hIE : Disjoint I E) (hBE : Disjoint B E) :
    0 ≤ qcmi S I E B ∧ qcmi S I E B ≤ qmi S (I ∪ B) E ∧ qcmi S I E B ≤ qmi S I (B ∪ E) := by
  refine ⟨eub_qcmi_nonneg hSSA hIE, ?_, ?_⟩
  · have hSub := hSSA E B
    have hEBempty : E ∩ B = ∅ := Finset.disjoint_iff_inter_eq_empty.mp hBE.symm
    rw [hEBempty, hEmpty, add_zero] at hSub
    have hUnion : (I ∪ B) ∪ E = I ∪ E ∪ B := eub_union_right_comm I E B
    unfold qmi qcmi
    rw [hUnion]
    linarith
  · have hSub := hSSA I B
    have hIBempty : I ∩ B = ∅ := Finset.disjoint_iff_inter_eq_empty.mp hIB
    rw [hIBempty, hEmpty, add_zero] at hSub
    have hEB : E ∪ B = B ∪ E := Finset.union_comm E B
    have hUnion : I ∪ (B ∪ E) = I ∪ E ∪ B := by
      rw [← Finset.union_assoc, eub_union_right_comm I E B]
    unfold qmi qcmi
    rw [hEB, hUnion]
    linarith

theorem thm_eub_quantum_markov_blanket_petz_bound :
    (∀ {α : Type*} [DecidableEq α] (S : Finset α → ℝ),
      HasSSA S → S ∅ = 0 →
      ∀ I B E : Finset α, Disjoint I B → Disjoint I E → Disjoint B E →
      0 ≤ qcmi S I E B ∧ qcmi S I E B ≤ qmi S (I ∪ B) E ∧ qcmi S I E B ≤ qmi S I (B ∪ E)) ∧
    (∀ {α : Type*} [DecidableEq α] (S : Finset α → ℝ),
      HasSSA S → S ∅ = 0 →
      ∀ V I B E : Finset α,
      Disjoint I B → Disjoint I E → Disjoint B E →
      I ∪ B ∪ E = V → I.Nonempty → B.Nonempty →
      IsAutonomousCut S V (I ∪ B) →
      qcmi S I E B < qmi S I B) ∧
    (∀ I_cond F : ℝ,
      0 ≤ I_cond → 0 ≤ F → F ≤ 1 → Real.exp (-I_cond / 2) ≤ F →
      0 ≤ 1 - F ∧ 1 - F ≤ 1 ∧ 0 ≤ 1 - Real.exp (-I_cond / 2) ∧
      1 - F ≤ 1 - Real.exp (-I_cond / 2) ∧
      1 - Real.exp (-I_cond / 2) ≤ I_cond / 2 ∧
      (I_cond = 0 → F = 1)) ∧
    (∀ {α : Type*} [DecidableEq α] (S_vac : Finset α → ℝ),
      (∀ A B : Finset α, Disjoint A B → S_vac (A ∪ B) = S_vac A + S_vac B) →
      ∀ A B C : Finset α, Disjoint A B → Disjoint A C → Disjoint B C →
      qmi S_vac A B = 0 ∧ qcmi S_vac A B C = 0) := by
  refine ⟨fun S hSSA hEmpty I B E hIB hIE hBE => eub_dpi S hSSA hEmpty I B E hIB hIE hBE, ?_, ?_, ?_⟩
  · intro α _ S hSSA hEmpty V I B E hIB hIE hBE hPart hIne hBne hCut
    have hDPI := eub_dpi S hSSA hEmpty I B E hIB hIE hBE
    have hIsub : I ⊂ I ∪ B := by
      refine Finset.ssubset_iff_subset_ne.mpr ⟨Finset.subset_union_left, fun hEq => ?_⟩
      obtain ⟨b, hb⟩ := hBne
      have hbI : b ∈ I := by
        rw [hEq]
        exact Finset.mem_union_right I hb
      exact Finset.disjoint_left.mp hIB hbI hb
    have hDiffIB : (I ∪ B) \ I = B := Finset.union_sdiff_cancel_left hIB
    have hDisjIBE : Disjoint (I ∪ B) E := Finset.disjoint_union_left.mpr ⟨hIE, hBE⟩
    have hDiffV : V \ (I ∪ B) = E := by
      rw [← hPart]
      exact Finset.union_sdiff_cancel_left hDisjIBE
    have hLt := hCut.2.2 I hIne hIsub
    rw [hDiffV, hDiffIB] at hLt
    have hLe := hDPI.2.1
    linarith
  · intro I_cond F hI hF0 hF1 hPetz
    have hExpLe1 : Real.exp (-I_cond / 2) ≤ 1 := by
      rw [← Real.exp_zero]
      exact eub_exp_le_exp (by linarith)
    have hLin : -I_cond / 2 + 1 ≤ Real.exp (-I_cond / 2) := Real.add_one_le_exp (-I_cond / 2)
    refine ⟨by linarith, by linarith, by linarith, by linarith, by linarith, ?_⟩
    intro hZero
    rw [hZero] at hPetz
    have hExp0 : Real.exp (-(0 : ℝ) / 2) = 1 := by
      have hArg : (-(0 : ℝ) / 2) = 0 := by norm_num
      rw [hArg, Real.exp_zero]
    rw [hExp0] at hPetz
    linarith
  · intro α _ S_vac hAdd A B C hAB hAC hBC
    have hAB_C : Disjoint (A ∪ B) C := Finset.disjoint_union_left.mpr ⟨hAC, hBC⟩
    unfold qmi qcmi
    rw [hAdd A B hAB, hAdd A C hAC, hAdd B C hBC, hAdd (A ∪ B) C hAB_C, hAdd A B hAB]
    exact ⟨by ring, by ring⟩


/-! ## Section 3: Branch-Resolved Unity & Quantum Darwinism Record Washout -/

/-- Equal Born branch weights `(1/2, 1/2)` for the concrete two-branch Quantum Darwinism witness. -/
noncomputable def branchWeight2 (_ : Fin 2) : ℝ := 1 / 2

/-- Branch-local internal binding `(4/5, 4/5)` in the concrete two-branch witness. -/
noncomputable def branchInt2 (_ : Fin 2) : ℝ := 4 / 5

/-- Branch-local exterior leakage `(1/5, 1/5)` in the concrete two-branch witness. -/
noncomputable def branchExt2 (_ : Fin 2) : ℝ := 1 / 5

/-- Headline Theorem 3 (Branch-Resolved Unity & Quantum Darwinism Washout):
    1. Exact branch-conditioned vs unconditioned margin identity in the single-sided /
       capacity-limited sub-regime `δ_H ≥ 0` (where `δ_H = H(p) - χ(X) - χ(Y) ≥ 0`, i.e.,
       `χ(X) + χ(Y) ≤ H(p)`, with `I(X : Y)_uncond = ∑ p_i I(X : Y)_i - δ_H` and
       `E_ext,uncond = H + ∑ p_i e_i`; the broader strict-washout regime `χ(X) + χ(Y) < 2 H(p)`
       corresponds to `H(p) + δ_H > 0`):
       `b_uncond - e_uncond = (∑ i, p_i (b_i - e_i)) - H - δ_H ≤ (∑ i, p_i (b_i - e_i)) - H`.
       Setting `δ_H = 0` recovers the exact single-sided broadcast drop `-H`, while `δ_H > 0`
       captures the additional Holevo drop seen in finite-dimensional qubit witnesses.
    2. Strict washout theorem: if every branch is individually autonomous (`b_i - e_i > 0`) over
       normalized weights (`p_i ≥ 0`, `∑ p_i = 1`) and `δ_H ≥ 0`, then the convex branch-averaged
       margin is strictly positive and every `p_i > 0` branch contributes strictly positively, yet
       whenever `∑ p_i (b_i - e_i) ≤ H + δ_H` the unconditioned mixture satisfies
       `b_uncond - e_uncond ≤ 0` (and forces `0 < H + δ_H`).
    3. Concrete two-branch witness (`p = (1/2, 1/2)`, `H = 1`, `δ_H = 0`, `b = (4/5, 4/5)`,
       `e = (1/5, 1/5)`): every branch has autonomous margin `+3/5 > 0`, whereas the unconditioned
       margin is `-2/5 < 0`, proving branch conditioning is mathematically forced. -/
theorem thm_eub_branch_resolved_unity_and_darwinism :
    (∀ {k : ℕ} (p b e : Fin k → ℝ) (H δ_H : ℝ),
      0 ≤ δ_H →
      ((∑ i : Fin k, p i * b i) - δ_H) - (H + ∑ i : Fin k, p i * e i) =
        (∑ i : Fin k, p i * (b i - e i)) - H - δ_H ∧
      ((∑ i : Fin k, p i * b i) - δ_H) - (H + ∑ i : Fin k, p i * e i) ≤
        (∑ i : Fin k, p i * (b i - e i)) - H) ∧
    (∀ {k : ℕ} (p b e : Fin k → ℝ) (H δ_H : ℝ),
      (∀ i : Fin k, 0 ≤ p i) →
      (∑ i : Fin k, p i = 1) →
      (∀ i : Fin k, 0 < b i - e i) →
      0 ≤ δ_H →
      (∑ i : Fin k, p i * (b i - e i) ≤ H + δ_H) →
      ((∑ i : Fin k, p i * b i) - δ_H) - (H + ∑ i : Fin k, p i * e i) ≤ 0 ∧
      ((∑ i : Fin k, p i * b i) - δ_H) - (H + ∑ i : Fin k, p i * e i) ≤
        (∑ i : Fin k, p i * (b i - e i)) - H ∧
      0 < ∑ i : Fin k, p i * (b i - e i) ∧
      0 < H + δ_H ∧
      (∀ i : Fin k, 0 < p i → 0 < p i * (b i - e i))) ∧
    ((∀ i : Fin 2, 0 ≤ branchWeight2 i) ∧
     (∑ i : Fin 2, branchWeight2 i = 1) ∧
     (∀ i : Fin 2, branchInt2 i - branchExt2 i = 3 / 5 ∧ 0 < branchInt2 i - branchExt2 i) ∧
     (∑ i : Fin 2, branchWeight2 i * branchInt2 i) -
       ((1 : ℝ) + ∑ i : Fin 2, branchWeight2 i * branchExt2 i) = -(2 / 5) ∧
     (∑ i : Fin 2, branchWeight2 i * branchInt2 i) -
       ((1 : ℝ) + ∑ i : Fin 2, branchWeight2 i * branchExt2 i) < 0) := by
  have hDrop :
      ∀ {k : ℕ} (p b e : Fin k → ℝ) (H δ_H : ℝ),
        ((∑ i : Fin k, p i * b i) - δ_H) - (H + ∑ i : Fin k, p i * e i) =
          (∑ i : Fin k, p i * (b i - e i)) - H - δ_H := by
    intro k p b e H δ_H
    have hSub : (∑ i : Fin k, p i * b i) - (∑ i : Fin k, p i * e i) =
        ∑ i : Fin k, p i * (b i - e i) := by
      rw [← Finset.sum_sub_distrib]
      refine Finset.sum_congr rfl fun i _ => ?_
      ring
    linarith
  refine ⟨fun p b e H δ_H hDelta => ⟨hDrop p b e H δ_H, by linarith [hDrop p b e H δ_H, hDelta]⟩, ?_, ?_⟩
  · intro k p b e H δ_H hp0 hpSum hBranch hDelta hWash
    have hTermNonneg : ∀ i : Fin k, 0 ≤ p i * (b i - e i) := fun i =>
      mul_nonneg (hp0 i) (le_of_lt (hBranch i))
    have hExistsPos : ∃ i₀ : Fin k, 0 < p i₀ := by
      by_contra hAll
      have hZero : ∀ i : Fin k, p i = 0 := by
        intro i
        have hLe : p i ≤ 0 := not_lt.mp (fun hPos => hAll ⟨i, hPos⟩)
        have hGe : 0 ≤ p i := hp0 i
        linarith
      have hSum0 : ∑ i : Fin k, p i = 0 := by
        calc ∑ i : Fin k, p i = ∑ _i : Fin k, (0 : ℝ) :=
              Finset.sum_congr rfl fun i _ => hZero i
          _ = 0 := Finset.sum_const_zero
      linarith
    obtain ⟨i₀, hi₀⟩ := hExistsPos
    have hAvgPos : 0 < ∑ i : Fin k, p i * (b i - e i) :=
      lt_of_lt_of_le (mul_pos hi₀ (hBranch i₀))
        (Finset.single_le_sum (fun i _ => hTermNonneg i) (Finset.mem_univ i₀))
    have hDropEq := hDrop p b e H δ_H
    refine ⟨by linarith [hDropEq, hWash], by linarith [hDropEq, hDelta], hAvgPos,
            by linarith [hAvgPos, hWash], fun i hi => mul_pos hi (hBranch i)⟩
  · refine ⟨fun _ => by unfold branchWeight2; norm_num, ?_, ?_, ?_, ?_⟩
    · rw [Fin.sum_univ_two]
      unfold branchWeight2
      norm_num
    · intro _i
      unfold branchInt2 branchExt2
      exact ⟨by norm_num, by norm_num⟩
    · rw [Fin.sum_univ_two, Fin.sum_univ_two]
      unfold branchWeight2 branchInt2 branchExt2
      norm_num
    · rw [Fin.sum_univ_two, Fin.sum_univ_two]
      unfold branchWeight2 branchInt2 branchExt2
      norm_num


/-! ## Section 4: Graded Unity, Anesthesia Attenuation, Split-Brain Fission & Nesting -/

/-- Normalized graded experiential unity index `U(A) = max(0, min(1, (bInt - eExt) / norm))`. -/
noncomputable def gradedUnity (bInt eExt norm : ℝ) : ℝ :=
  max 0 (min 1 ((bInt - eExt) / norm))

/-- Whole-brain macro autonomous margin across severed baseline intra-hemisphere binding `g_int`
    (bits), callosal mutual information `g_c` (bits), and per-hemisphere exterior leakage `γ`
    (bits): `M_macro = min g_c g_int - 2 γ`. (In Benchmark 4's 6-qubit sweep, the unitary gate
    angle in radians maps to mutual information in bits via `c = 2 h_2(sin^2 theta)`.) -/
def macroMargin (g_int g_c γ : ℝ) : ℝ :=
  min g_c g_int - 2 * γ

/-- Single-hemisphere micro autonomous margin in the fixed-`g_int` additive case (`α = 0`), with
    all arguments in bits: `M_micro = g_int - (g_c + γ)`. -/
def microMargin (g_int g_c γ : ℝ) : ℝ :=
  g_int - (g_c + γ)

/-- Monogamy-coupled single-hemisphere micro margin with monogamy coefficient `α ≥ 0` (all
    couplings in bits): `B_int(H) = g_int - α g_c` and `E_ext(H) = g_c + γ`, so
    `M_micro(α) = g_int - ((1 + α) g_c + γ)`. `α = 0` recovers `microMargin`; `α = 1/2` matches
    the 6-qubit pure-state entanglement-monogamy lift `+(3/2) c` in Benchmark 4. -/
def microMarginMonogamy (g_int g_c γ α : ℝ) : ℝ :=
  g_int - ((1 + α) * g_c + γ)

/-- Headline Theorem 4 (Graded Unity, Linear Attenuation, Split-Brain Phase Diagram & Nesting):
    1. For `norm > 0`, capacity-normalized `gradedUnity bInt eExt norm ∈ [0, 1]` and is strictly
       positive iff `eExt < bInt`.
    2. Fixed-capacity linear-attenuation lemma (distinct from nonlinear quantum depolarizing noise,
       whose von Neumann entropy decay is verified numerically in Benchmark 4): when
       `0 < bInt - eExt ≤ norm` and `0 ≤ p₁ < p₂ ≤ 1`, linear scaling by `(1 - p)` strictly
       decreases `gradedUnity` and collapses it to `0` at `p = 1`.
    3. Exact three-regime split-brain phase diagram with `macroMargin g_int g_c γ = min g_c g_int - 2 γ`
       (all couplings in bits): unified (`2 γ < g_c`, `2 γ < g_int`, `g_int - γ ≤ g_c`), nested
       dual-level (`2 γ < g_c`, `2 γ < g_int`, `g_c < g_int - γ`), and split-brain fission
       (`0 ≤ g_c ≤ 2 γ`, `g_c + γ < g_int`) where severing the callosum (`g_c ↦ 0`) lifts each
       hemisphere's autonomous margin by `+g_c` in the additive (`α = 0`) case, and more generally
       by `+(1 + α) g_c` under entanglement monogamy `microMarginMonogamy g_int g_c γ α` (`α ≥ 0`,
       recovering `+(3/2) c` at `α = 1/2` in Benchmark 4's 6-qubit pure quantum sweep).
    4. Concrete three-level nested hierarchy witness (`(10, 3)`, `(3, 1/10)`, `(1/10, 0)`) with
       strictly positive, strictly descending autonomous margins and graded unity values. -/
theorem thm_eub_graded_unity_split_brain_and_nesting :
    (∀ bInt eExt norm : ℝ, 0 < norm →
      0 ≤ gradedUnity bInt eExt norm ∧
      gradedUnity bInt eExt norm ≤ 1 ∧
      (0 < gradedUnity bInt eExt norm ↔ eExt < bInt)) ∧
    (∀ bInt eExt norm p₁ p₂ : ℝ,
      0 < norm → eExt < bInt → bInt - eExt ≤ norm →
      0 ≤ p₁ → p₁ < p₂ → p₂ ≤ 1 →
      gradedUnity ((1 - p₂) * bInt) ((1 - p₂) * eExt) norm <
        gradedUnity ((1 - p₁) * bInt) ((1 - p₁) * eExt) norm ∧
      gradedUnity ((1 - 1) * bInt) ((1 - 1) * eExt) norm = 0) ∧
    (∀ g_int g_c γ : ℝ,
      (2 * γ < g_c → 2 * γ < g_int → g_int - γ ≤ g_c →
        0 < macroMargin g_int g_c γ ∧ microMargin g_int g_c γ ≤ 0) ∧
      (2 * γ < g_c → 2 * γ < g_int → g_c < g_int - γ →
        0 < macroMargin g_int g_c γ ∧ 0 < microMargin g_int g_c γ) ∧
      (0 ≤ g_c → g_c ≤ 2 * γ → g_c + γ < g_int →
        macroMargin g_int g_c γ ≤ 0 ∧
        0 < microMargin g_int g_c γ ∧
        microMargin g_int g_c γ ≤ microMargin g_int 0 γ ∧
        microMargin g_int 0 γ - microMargin g_int g_c γ = g_c ∧
        (0 < g_c → microMargin g_int g_c γ < microMargin g_int 0 γ)) ∧
      (∀ α : ℝ, 0 ≤ α →
        microMarginMonogamy g_int g_c γ 0 = microMargin g_int g_c γ ∧
        microMarginMonogamy g_int 0 γ α - microMarginMonogamy g_int g_c γ α = (1 + α) * g_c ∧
        (2 * γ < g_c → 2 * γ < g_int → g_int - γ ≤ (1 + α) * g_c →
          0 < macroMargin g_int g_c γ ∧ microMarginMonogamy g_int g_c γ α ≤ 0) ∧
        (2 * γ < g_c → 2 * γ < g_int → (1 + α) * g_c < g_int - γ →
          0 < macroMargin g_int g_c γ ∧ 0 < microMarginMonogamy g_int g_c γ α))) ∧
    ((0 : ℝ) < 10 - 3 ∧ (0 : ℝ) < 3 - 1 / 10 ∧ (0 : ℝ) < 1 / 10 - 0 ∧
     (1 / 10 : ℝ) - 0 < 3 - 1 / 10 ∧ (3 : ℝ) - 1 / 10 < 10 - 3 ∧
     0 < gradedUnity (1 / 10) 0 10 ∧
     gradedUnity (1 / 10) 0 10 < gradedUnity 3 (1 / 10) 10 ∧
     gradedUnity 3 (1 / 10) 10 < gradedUnity 10 3 10) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro bInt eExt norm hNorm
    unfold gradedUnity
    refine ⟨le_max_left 0 _, max_le (by norm_num) (min_le_left 1 _), ?_⟩
    constructor
    · intro hPos
      have hMinPos : 0 < min 1 ((bInt - eExt) / norm) := by
        by_contra hLe
        have hLe0 : min 1 ((bInt - eExt) / norm) ≤ 0 := not_lt.mp hLe
        have hMax0 : max 0 (min 1 ((bInt - eExt) / norm)) ≤ 0 := max_le (le_refl 0) hLe0
        linarith
      have hDivPos : 0 < (bInt - eExt) / norm := lt_of_lt_of_le hMinPos (min_le_right _ _)
      have hSubPos : 0 < bInt - eExt := by
        have hMul : 0 < ((bInt - eExt) / norm) * norm := mul_pos hDivPos hNorm
        rw [div_mul_cancel₀ _ (ne_of_gt hNorm)] at hMul
        exact hMul
      linarith
    · intro hLt
      have hDivPos : 0 < (bInt - eExt) / norm := div_pos (by linarith) hNorm
      have hMinPos : 0 < min 1 ((bInt - eExt) / norm) := lt_min (by norm_num) hDivPos
      exact lt_of_lt_of_le hMinPos (le_max_right _ _)
  · intro bInt eExt norm p₁ p₂ hNorm hLt hCap hp1 hp12 hp2
    have hRatioPos : 0 < (bInt - eExt) / norm := div_pos (by linarith) hNorm
    have hRatioLe1 : (bInt - eExt) / norm ≤ 1 := (div_le_one hNorm).mpr hCap
    have hEval : ∀ p : ℝ, 0 ≤ p → p ≤ 1 →
        gradedUnity ((1 - p) * bInt) ((1 - p) * eExt) norm = (1 - p) * ((bInt - eExt) / norm) := by
      intro p hp0 hp1'
      have hArgEq : ((1 - p) * bInt - (1 - p) * eExt) / norm = (1 - p) * ((bInt - eExt) / norm) := by
        ring
      have hGe0 : 0 ≤ (1 - p) * ((bInt - eExt) / norm) :=
        mul_nonneg (by linarith) (le_of_lt hRatioPos)
      have hLe1 : (1 - p) * ((bInt - eExt) / norm) ≤ 1 := by
        have h1 : (1 - p) * ((bInt - eExt) / norm) ≤ 1 * 1 :=
          mul_le_mul (by linarith) hRatioLe1 (le_of_lt hRatioPos) (by norm_num)
        linarith
      unfold gradedUnity
      rw [hArgEq, min_eq_right hLe1, max_eq_right hGe0]
    have h1 := hEval p₁ hp1 (le_of_lt (lt_of_lt_of_le hp12 hp2))
    have h2 := hEval p₂ (le_trans hp1 (le_of_lt hp12)) hp2
    have hAt1 := hEval 1 (by norm_num) (le_refl 1)
    refine ⟨?_, ?_⟩
    · rw [h1, h2]
      exact mul_lt_mul_of_pos_right (by linarith) hRatioPos
    · rw [hAt1]
      ring
  · intro g_int g_c γ
    unfold macroMargin microMargin microMarginMonogamy
    refine ⟨fun h1 h2 h3 => ⟨by have := lt_min h1 h2; linarith, by linarith⟩,
            fun h1 h2 h3 => ⟨by have := lt_min h1 h2; linarith, by linarith⟩,
            fun h0 h1 h2 => ⟨by have := min_le_left g_c g_int; linarith,
                             by linarith, by linarith, by ring, fun hPos => by linarith⟩,
            fun α _ => ⟨by ring, by ring,
                        fun h1 h2 h3 => ⟨by have := lt_min h1 h2; linarith, by linarith⟩,
                        fun h1 h2 h3 => ⟨by have := lt_min h1 h2; linarith, by linarith⟩⟩⟩
  · have hG3 : gradedUnity (1 / 10) 0 10 = 1 / 100 := by
      unfold gradedUnity
      rw [min_eq_right (by norm_num : ((1 / 10 : ℝ) - 0) / 10 ≤ 1),
          max_eq_right (by norm_num : (0 : ℝ) ≤ ((1 / 10 : ℝ) - 0) / 10)]
      norm_num
    have hG2 : gradedUnity 3 (1 / 10) 10 = 29 / 100 := by
      unfold gradedUnity
      rw [min_eq_right (by norm_num : ((3 : ℝ) - 1 / 10) / 10 ≤ 1),
          max_eq_right (by norm_num : (0 : ℝ) ≤ ((3 : ℝ) - 1 / 10) / 10)]
      norm_num
    have hG1 : gradedUnity 10 3 10 = 7 / 10 := by
      unfold gradedUnity
      rw [min_eq_right (by norm_num : ((10 : ℝ) - 3) / 10 ≤ 1),
          max_eq_right (by norm_num : (0 : ℝ) ≤ ((10 : ℝ) - 3) / 10)]
      norm_num
    rw [hG3, hG2, hG1]
    refine ⟨by norm_num, by norm_num, by norm_num, by norm_num, by norm_num,
            by norm_num, by norm_num, by norm_num⟩


/-! ## Section 5: Hyperbolic Boundary Dominance, Flat Horosphere Escape & QEC Shielding -/

/-- Surface area `6 L^2` of an `L × L × L` cubic block in the flat 3D `{4,3,4}` horosphere. -/
def horoCubeSurface (L : ℕ) : ℕ :=
  6 * L ^ 2

/-- Planar bisection cut area `L^2` of an `L × L × L` cubic block in the flat 3D `{4,3,4}` horosphere. -/
def horoCubeBisection (L : ℕ) : ℕ :=
  L ^ 2

/-- Volume `L^3` of an `L × L × L` cubic block in the flat 3D `{4,3,4}` horosphere. -/
def horoCubeVolume (L : ℕ) : ℕ :=
  L ^ 3

/-- Abstract erasure-threshold leakage map given a certified code distance `d`:
    zero logical leakage whenever the erasure cardinality satisfies `eSize < d`, and unshielded
    exterior leakage `leak` once `d ≤ eSize`. -/
def codeShieldedLeakage (d eSize : ℕ) (leak : ℝ) : ℝ :=
  if eSize < d then 0 else leak

/-- Headline Theorem 5 (Hyperbolic Boundary Dominance, Selective-Insulation Contrast, Flat
    Horosphere Geometry & Certified `[[24, 1, 8]]_3` QEC Shielding):
    1. Non-amenable `{3,4,3,4}` boundary dominance (`17 * cuspBallCapacity D < 18 * cuspShell D`,
       `18^D ≤ cuspShell D`) bridged directly from `Vibe.MultiBodyPersistence` and `Vibe.CuspGrowth`,
       forcing the uniform-weight cusp-ball no-go: for every `D ≥ 2`, `w > 0`, and `c_int ≤ 24`,
       `w * c_int < w * 18^D ≤ w * cuspShell D` and `c_int / 18^D ≤ 24 / 18^D < 1 / 13`.
    2. Exact selective-insulation contrast threshold: `w_ext * bdy < w_int * c_int ↔
       bdy / c_int < w_int / w_ext`.
    3. 3D flat horosphere `{4,3,4}` cubic geometry: for all `L ≥ 1`, `surface / bisection = 6`
       (reducing the surface-to-planar-bisection ratio from exponential `18^D` to constant `6`) and
       `surface / volume = 6 / L` (vanishing below every `ε > 0`). Scope note: under the strict
       singleton-inclusive `IsAutonomousCut` predicate, a single corner site caps
       `B_int(A) ≤ 2 log_2 d = O(1)` while uniform surface leakage scales as `6 L^2 w_ext`, so
       constant `O(1)` nearest-neighbor coupling contrast alone does not yield singleton-inclusive
       autonomy at arbitrarily large `L`; macroscopic singleton-inclusive autonomy additionally
       requires total exterior leakage `E_ext(A) < 2 min_{v ∈ A} log_2 d_v` (via QEC/blanket
       shielding driving `w_ext = O(1/L^2)` or `0` on a logical code sector, or coarse-grained
       macro-subsystems).
    4. Direct bridge to `Vibe.HolographicCodeExt.thm_hce_bulk23_exact_distance_8` and
       `Vibe.HolographicCodeExt.thm_hce_bulk23_all_7erasure_recovery` certifying `[[24, 1, 8]]_3`
       exact minimum distance `d = 8` (all `536,155` erasure sets `|E| ≤ 7` cleanable), paired with
       the abstract `codeShieldedLeakage` erasure-threshold map instantiated at `d = 8`. -/
theorem thm_eub_hyperbolic_boundary_dominance_and_escape :
    ((∀ D : ℕ, 17 * Vibe.Compute.Associative3434.cuspBallCapacity D < 18 * cuspShell D) ∧
     (∀ D : ℕ, 18 ^ D ≤ cuspShell D) ∧
     (∀ (D c_int : ℕ) (w : ℝ), 2 ≤ D → c_int ≤ 24 → 0 < w →
       324 ≤ 18 ^ D ∧
       w * (c_int : ℝ) < w * (18 : ℝ) ^ D ∧
       w * (c_int : ℝ) < w * (cuspShell D : ℝ) ∧
       (c_int : ℝ) / (18 : ℝ) ^ D ≤ 24 / (18 : ℝ) ^ D ∧
       (24 : ℝ) / (18 : ℝ) ^ D < 1 / 13 ∧
       (c_int : ℝ) / (cuspShell D : ℝ) < 1 / 13)) ∧
    (∀ w_int w_ext c_int bdy : ℝ,
      0 < w_int → 0 < w_ext → 0 < c_int → 0 < bdy →
      0 < w_int / w_ext ∧ 0 < bdy / c_int ∧
      (w_ext * bdy < w_int * c_int ↔ bdy / c_int < w_int / w_ext)) ∧
    ((∀ L : ℕ, 1 ≤ L →
      (horoCubeSurface L : ℝ) / (horoCubeBisection L : ℝ) = 6 ∧
      (horoCubeSurface L : ℝ) / (horoCubeVolume L : ℝ) = 6 / (L : ℝ)) ∧
     (∀ ε : ℝ, 0 < ε →
      ∃ L₀ : ℕ, 1 ≤ L₀ ∧ ∀ L : ℕ, L₀ ≤ L →
        (horoCubeSurface L : ℝ) / (horoCubeVolume L : ℝ) < ε)) ∧
    ((∀ L : Vibe.HcVec48,
        (∀ i : Fin 23, Vibe.hcSymp48 (Vibe.hcBulk23 i) L = 0) →
        ¬ Vibe.hcInSpan Vibe.hcBulk23 L →
        Vibe.hcPauliWeight L ≥ 8) ∧
     (Vibe.hcPauliWeight Vibe.hcXLWt8 = 8 ∧
      Vibe.hcPauliWeight Vibe.hcZLWt8 = 8 ∧
      Vibe.hcSymp48 Vibe.hcXLWt8 Vibe.hcZLWt8 = 1) ∧
     (∀ E : List (Fin 24), E.length ≤ 7 →
       ∃ X_rec Z_rec : Vibe.HcVec48,
         Vibe.hcInSpan Vibe.hcBulk23 (fun p r => (X_rec p r + 2 * Vibe.hcXLFrame p r) % 3) ∧
         Vibe.hcInSpan Vibe.hcBulk23 (fun p r => (Z_rec p r + 2 * Vibe.hcZLFrame p r) % 3) ∧
         (∀ p : Fin 2, ∀ r ∈ E, X_rec p r % 3 = 0 ∧ Z_rec p r % 3 = 0) ∧
         Vibe.hcSymp48 X_rec Z_rec = 1) ∧
     (∀ (d eSize : ℕ) (b_logical norm leak : ℝ),
      eSize < d → 0 < b_logical → 0 < norm →
      codeShieldedLeakage d eSize leak = 0 ∧
      b_logical - codeShieldedLeakage d eSize leak = b_logical ∧
      0 < gradedUnity b_logical (codeShieldedLeakage d eSize leak) norm) ∧
     (∀ (eSize : ℕ) (b_logical norm leak : ℝ),
      eSize ≤ 7 → 0 < b_logical → 0 < norm →
      codeShieldedLeakage 8 eSize leak = 0 ∧
      0 < gradedUnity b_logical (codeShieldedLeakage 8 eSize leak) norm)) := by
  have hHoro : ∀ L : ℕ, 1 ≤ L →
      (horoCubeSurface L : ℝ) / (horoCubeBisection L : ℝ) = 6 ∧
      (horoCubeSurface L : ℝ) / (horoCubeVolume L : ℝ) = 6 / (L : ℝ) := by
    intro L hL
    have hLPos : (0 : ℝ) < (L : ℝ) := by exact_mod_cast (by omega : 0 < L)
    have hLNe : (L : ℝ) ≠ 0 := ne_of_gt hLPos
    have hL2Ne : (L : ℝ) ^ 2 ≠ 0 := pow_ne_zero 2 hLNe
    have hL3Ne : (L : ℝ) ^ 3 ≠ 0 := pow_ne_zero 3 hLNe
    unfold horoCubeSurface horoCubeBisection horoCubeVolume
    push_cast
    refine ⟨?_, ?_⟩
    · exact (div_eq_iff hL2Ne).mpr (by ring)
    · exact (div_eq_div_iff hL3Ne hLNe).mpr (by ring)
  have hShield : ∀ (d eSize : ℕ) (b_logical norm leak : ℝ),
      eSize < d → 0 < b_logical → 0 < norm →
      codeShieldedLeakage d eSize leak = 0 ∧
      b_logical - codeShieldedLeakage d eSize leak = b_logical ∧
      0 < gradedUnity b_logical (codeShieldedLeakage d eSize leak) norm := by
    intro d eSize b_logical norm leak hLt hb hNorm
    have hZero : codeShieldedLeakage d eSize leak = 0 := by
      unfold codeShieldedLeakage
      simp only [hLt, ↓reduceIte]
    have hPos : 0 < gradedUnity b_logical 0 norm := by
      unfold gradedUnity
      have hDiv : 0 < (b_logical - 0) / norm := div_pos (by linarith) hNorm
      have hMin : 0 < min 1 ((b_logical - 0) / norm) := lt_min (by norm_num) hDiv
      exact lt_of_lt_of_le hMin (le_max_right _ _)
    refine ⟨hZero, by rw [hZero, sub_zero], by rw [hZero]; exact hPos⟩
  obtain ⟨hDist8, ⟨_, hWtX8, hWtZ8, _, _, hPair8⟩⟩ := Vibe.thm_hce_bulk23_exact_distance_8
  obtain ⟨_, hRec7⟩ := Vibe.thm_hce_bulk23_all_7erasure_recovery
  refine ⟨⟨Vibe.MultiBodyPersistence.thm_mbp_nonamenable_boundary_dominance.1,
           thm_unconditional_cusp_shell_exp, ?_⟩, ?_, ⟨hHoro, ?_⟩,
          ⟨hDist8, ⟨hWtX8, hWtZ8, hPair8⟩, hRec7, hShield, ?_⟩⟩
  · intro D c_int w hD hc hw
    obtain ⟨m, rfl⟩ := Nat.exists_eq_add_of_le hD
    have hPow1 : 1 ≤ 18 ^ m := Nat.one_le_pow m 18 (by decide)
    have h324 : 324 ≤ 18 ^ (2 + m) := by
      rw [Nat.pow_add]
      have h2 : 18 ^ 2 = 324 := by decide
      rw [h2]
      have hMul := Nat.mul_le_mul_left 324 hPow1
      omega
    have hCast18 : ((18 ^ (2 + m) : ℕ) : ℝ) = (18 : ℝ) ^ (2 + m) := by
      rw [eub_nat_cast_pow]
      norm_num
    have h324R : (324 : ℝ) ≤ (18 : ℝ) ^ (2 + m) := by
      rw [← hCast18]
      exact_mod_cast h324
    have hShellGe : (18 : ℝ) ^ (2 + m) ≤ (cuspShell (2 + m) : ℝ) := by
      rw [← hCast18]
      exact_mod_cast thm_unconditional_cusp_shell_exp (2 + m)
    have hCintLe : (c_int : ℝ) ≤ 24 := by exact_mod_cast hc
    have h18Pos : (0 : ℝ) < (18 : ℝ) ^ (2 + m) := by linarith
    have hShellPos : (0 : ℝ) < (cuspShell (2 + m) : ℝ) := by linarith
    refine ⟨h324, by nlinarith, by nlinarith,
      div_le_div_of_nonneg_right hCintLe (le_of_lt h18Pos), ?_, ?_⟩
    · rw [div_lt_div_iff₀ h18Pos (by norm_num)]
      linarith
    · rw [div_lt_div_iff₀ hShellPos (by norm_num)]
      linarith
  · intro w_int w_ext c_int bdy hw_int hw_ext hc_int hbdy
    refine ⟨div_pos hw_int hw_ext, div_pos hbdy hc_int, ?_⟩
    rw [div_lt_div_iff₀ hc_int hw_ext, mul_comm bdy w_ext]
  · intro ε hε
    obtain ⟨N, hN⟩ := exists_nat_gt (6 / ε)
    refine ⟨max 1 N, le_max_left 1 N, fun L hLL => ?_⟩
    have hL1 : 1 ≤ L := le_trans (le_max_left 1 N) hLL
    have hLN : N ≤ L := le_trans (le_max_right 1 N) hLL
    have hLPos : (0 : ℝ) < (L : ℝ) := by exact_mod_cast (by omega : 0 < L)
    rw [(hHoro L hL1).2, div_lt_iff₀ hLPos]
    have hNLeL : (N : ℝ) ≤ (L : ℝ) := by exact_mod_cast hLN
    have h6Lt : 6 < (N : ℝ) * ε := (div_lt_iff₀ hε).mp hN
    nlinarith
  · intro eSize b_logical norm leak he hb hNorm
    have h := hShield 8 eSize b_logical norm leak (by omega) hb hNorm
    exact ⟨h.1, h.2.2⟩


/-! ## Section 6: Unitary Commutant Escape Identity & Linear `T`-Beat Frobenius Drift Bound -/

/-- Squared Frobenius norm `‖A‖_F² = ∑_{i, j} |A_{ij}|²` of a complex `n × n` matrix. -/
def frobSq {n : ℕ} (A : Matrix (Fin n) (Fin n) ℂ) : ℝ :=
  ∑ i : Fin n, ∑ j : Fin n, Complex.normSq (A i j)

/-- Frobenius norm `‖A‖_F = √(‖A‖_F²)` of a complex `n × n` matrix. -/
noncomputable def frobNorm {n : ℕ} (A : Matrix (Fin n) (Fin n) ℂ) : ℝ :=
  Real.sqrt (frobSq A)

private theorem eub_frobSq_zero {n : ℕ} : frobSq (0 : Matrix (Fin n) (Fin n) ℂ) = 0 := by
  unfold frobSq
  simp only [Matrix.zero_apply, Complex.normSq_zero, Finset.sum_const_zero]

private theorem eub_frobSq_nonneg {n : ℕ} (A : Matrix (Fin n) (Fin n) ℂ) : 0 ≤ frobSq A :=
  Finset.sum_nonneg fun i _ => Finset.sum_nonneg fun j _ => Complex.normSq_nonneg (A i j)

private theorem eub_frobSq_eq_zero_iff {n : ℕ} (A : Matrix (Fin n) (Fin n) ℂ) :
    frobSq A = 0 ↔ A = 0 := by
  constructor
  · intro h0
    have hRow : ∀ i : Fin n, ∑ j : Fin n, Complex.normSq (A i j) = 0 :=
      eub_sum_eq_zero_of_nonneg (fun i => ∑ j : Fin n, Complex.normSq (A i j))
        (fun i => Finset.sum_nonneg fun j _ => Complex.normSq_nonneg (A i j)) h0
    ext i j
    have hEntry : Complex.normSq (A i j) = 0 :=
      eub_sum_eq_zero_of_nonneg (fun k => Complex.normSq (A i k))
        (fun k => Complex.normSq_nonneg (A i k)) (hRow i) j
    exact Complex.normSq_eq_zero.mp hEntry
  · intro h0
    rw [h0]
    exact eub_frobSq_zero

private theorem eub_trace_conjTranspose_mul_self {n : ℕ} (A : Matrix (Fin n) (Fin n) ℂ) :
    (Aᴴ * A).trace = (frobSq A : ℂ) := by
  unfold Matrix.trace Matrix.diag frobSq
  rw [Complex.ofReal_sum]
  calc ∑ j : Fin n, (Aᴴ * A) j j
      = ∑ j : Fin n, ∑ i : Fin n, star (A i j) * A i j := by
          refine Finset.sum_congr rfl fun j _ => ?_
          rw [Matrix.mul_apply]
          refine Finset.sum_congr rfl fun i _ => ?_
          rw [Matrix.conjTranspose_apply]
    _ = ∑ i : Fin n, ∑ j : Fin n, star (A i j) * A i j := Finset.sum_comm
    _ = ∑ i : Fin n, ((∑ j : Fin n, Complex.normSq (A i j) : ℝ) : ℂ) := by
          refine Finset.sum_congr rfl fun i _ => ?_
          rw [Complex.ofReal_sum]
          refine Finset.sum_congr rfl fun j _ => ?_
          rw [Complex.star_def, ← Complex.normSq_eq_conj_mul_self]

private theorem eub_frobSq_mul_left_unitary {n : ℕ} (U A : Matrix (Fin n) (Fin n) ℂ)
    (hU : Uᴴ * U = 1) : frobSq (U * A) = frobSq A := by
  have hC : ((frobSq (U * A) : ℝ) : ℂ) = ((frobSq A : ℝ) : ℂ) := by
    rw [← eub_trace_conjTranspose_mul_self, ← eub_trace_conjTranspose_mul_self,
      Matrix.conjTranspose_mul]
    have hProd : Aᴴ * Uᴴ * (U * A) = Aᴴ * A := by
      calc Aᴴ * Uᴴ * (U * A)
          = Aᴴ * ((Uᴴ * U) * A) := by simp only [Matrix.mul_assoc]
        _ = Aᴴ * (1 * A) := by rw [hU]
        _ = Aᴴ * A := by rw [Matrix.one_mul]
    rw [hProd]
  have hRe := congrArg Complex.re hC
  simpa only [Complex.ofReal_re] using hRe

private theorem eub_frobSq_mul_right_unitary {n : ℕ} (A U : Matrix (Fin n) (Fin n) ℂ)
    (hU : U * Uᴴ = 1) : frobSq (A * U) = frobSq A := by
  have hC : ((frobSq (A * U) : ℝ) : ℂ) = ((frobSq A : ℝ) : ℂ) := by
    rw [← eub_trace_conjTranspose_mul_self, ← eub_trace_conjTranspose_mul_self,
      Matrix.conjTranspose_mul]
    calc (Uᴴ * Aᴴ * (A * U)).trace
        = (Uᴴ * (Aᴴ * A * U)).trace := by simp only [Matrix.mul_assoc]
      _ = ((Aᴴ * A * U) * Uᴴ).trace := Matrix.trace_mul_comm _ _
      _ = (Aᴴ * A * (U * Uᴴ)).trace := by simp only [Matrix.mul_assoc]
      _ = (Aᴴ * A * 1).trace := by rw [hU]
      _ = (Aᴴ * A).trace := by rw [Matrix.mul_one]
  have hRe := congrArg Complex.re hC
  simpa only [Complex.ofReal_re] using hRe

private theorem eub_unitary_pow_right {n : ℕ} (U : Matrix (Fin n) (Fin n) ℂ)
    (hU : U * Uᴴ = 1) : ∀ T : ℕ, U ^ T * (U ^ T)ᴴ = 1
  | 0 => by rw [pow_zero, Matrix.conjTranspose_one, Matrix.mul_one]
  | T + 1 => by
      have ih := eub_unitary_pow_right U hU T
      rw [pow_succ, Matrix.conjTranspose_mul]
      calc U ^ T * U * (Uᴴ * (U ^ T)ᴴ)
          = U ^ T * ((U * Uᴴ) * (U ^ T)ᴴ) := by simp only [Matrix.mul_assoc]
        _ = U ^ T * (1 * (U ^ T)ᴴ) := by rw [hU]
        _ = U ^ T * (U ^ T)ᴴ := by rw [Matrix.one_mul]
        _ = 1 := ih

private theorem eub_frobNorm_add_le {n : ℕ} (A B : Matrix (Fin n) (Fin n) ℂ) :
    frobNorm (A + B) ≤ frobNorm A + frobNorm B := by
  unfold frobNorm
  let a : ℝ := Real.sqrt (frobSq A)
  let b : ℝ := Real.sqrt (frobSq B)
  have ha0 : 0 ≤ a := Real.sqrt_nonneg _
  have hb0 : 0 ≤ b := Real.sqrt_nonneg _
  have haSq : a ^ 2 = frobSq A := Real.sq_sqrt (eub_frobSq_nonneg A)
  have hbSq : b ^ 2 = frobSq B := Real.sq_sqrt (eub_frobSq_nonneg B)
  let inner : ℝ := ∑ i : Fin n, ∑ j : Fin n, ((A i j).re * (B i j).re + (A i j).im * (B i j).im)
  have hExpand : frobSq (A + B) = frobSq A + frobSq B + 2 * inner := by
    unfold frobSq
    have hTerm : ∀ i j : Fin n,
        Complex.normSq ((A + B) i j) =
          Complex.normSq (A i j) + Complex.normSq (B i j) +
            2 * ((A i j).re * (B i j).re + (A i j).im * (B i j).im) := by
      intro i j
      rw [Matrix.add_apply, Complex.normSq_apply, Complex.normSq_apply, Complex.normSq_apply,
        Complex.add_re, Complex.add_im]
      ring
    calc ∑ i : Fin n, ∑ j : Fin n, Complex.normSq ((A + B) i j)
        = ∑ i : Fin n, ∑ j : Fin n,
            (Complex.normSq (A i j) + Complex.normSq (B i j) +
              2 * ((A i j).re * (B i j).re + (A i j).im * (B i j).im)) :=
          Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => hTerm i j
      _ = (∑ i : Fin n, ∑ j : Fin n, Complex.normSq (A i j)) +
          (∑ i : Fin n, ∑ j : Fin n, Complex.normSq (B i j)) +
          2 * inner := by
          simp only [Finset.sum_add_distrib, ← Finset.mul_sum, inner]
  have hCS : inner ≤ a * b := by
    rcases eq_or_lt_of_le ha0 with haEq | haPos
    · have hA0 : frobSq A = 0 := by rw [← haSq, ← haEq]; ring
      have hAZero : A = 0 := (eub_frobSq_eq_zero_iff A).mp hA0
      have hIn0 : inner = 0 := by
        dsimp only [inner]
        rw [hAZero]
        simp only [Matrix.zero_apply, Complex.zero_re, Complex.zero_im, zero_mul, add_zero,
          Finset.sum_const_zero]
      rw [hIn0, ← haEq, zero_mul]
    · rcases eq_or_lt_of_le hb0 with hbEq | hbPos
      · have hB0 : frobSq B = 0 := by rw [← hbSq, ← hbEq]; ring
        have hBZero : B = 0 := (eub_frobSq_eq_zero_iff B).mp hB0
        have hIn0 : inner = 0 := by
          dsimp only [inner]
          rw [hBZero]
          simp only [Matrix.zero_apply, Complex.zero_re, Complex.zero_im, mul_zero, add_zero,
            Finset.sum_const_zero]
        rw [hIn0, ← hbEq, mul_zero]
      · have hQuadNonneg :
            0 ≤ ∑ i : Fin n, ∑ j : Fin n,
              ((b * (A i j).re - a * (B i j).re) ^ 2 + (b * (A i j).im - a * (B i j).im) ^ 2) :=
          Finset.sum_nonneg fun i _ => Finset.sum_nonneg fun j _ =>
            add_nonneg (sq_nonneg _) (sq_nonneg _)
        have hQuadEq :
            (∑ i : Fin n, ∑ j : Fin n,
              ((b * (A i j).re - a * (B i j).re) ^ 2 + (b * (A i j).im - a * (B i j).im) ^ 2)) =
            b ^ 2 * frobSq A + a ^ 2 * frobSq B - 2 * a * b * inner := by
          have hPt : ∀ i j : Fin n,
              (b * (A i j).re - a * (B i j).re) ^ 2 + (b * (A i j).im - a * (B i j).im) ^ 2 =
                b ^ 2 * Complex.normSq (A i j) + a ^ 2 * Complex.normSq (B i j) -
                  (2 * a * b) * ((A i j).re * (B i j).re + (A i j).im * (B i j).im) := by
            intro i j
            rw [Complex.normSq_apply, Complex.normSq_apply]
            ring
          calc ∑ i : Fin n, ∑ j : Fin n,
                ((b * (A i j).re - a * (B i j).re) ^ 2 + (b * (A i j).im - a * (B i j).im) ^ 2)
              = ∑ i : Fin n, ∑ j : Fin n,
                  (b ^ 2 * Complex.normSq (A i j) + a ^ 2 * Complex.normSq (B i j) -
                    (2 * a * b) * ((A i j).re * (B i j).re + (A i j).im * (B i j).im)) :=
                Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => hPt i j
            _ = b ^ 2 * frobSq A + a ^ 2 * frobSq B - 2 * a * b * inner := by
                unfold frobSq
                simp only [Finset.sum_sub_distrib, Finset.sum_add_distrib, ← Finset.mul_sum, inner]
        rw [hQuadEq, ← haSq, ← hbSq] at hQuadNonneg
        have hFactor : 0 ≤ (2 * a * b) * (a * b - inner) := by nlinarith
        have hPos2ab : 0 < 2 * a * b := by positivity
        nlinarith
  refine Real.sqrt_le_iff.mpr ⟨add_nonneg ha0 hb0, ?_⟩
  rw [hExpand]
  nlinarith [haSq, hbSq, hCS]

/-- Headline Theorem 6 (Unitary Commutant Escape Identity & `T`-Beat Persistence Drift Bound):
    For any finite-dimensional complex unitary `U` (`U Uᴴ = 1`, `Uᴴ U = 1`) and any Hermitian
    projector `P` (`P² = P`, `Pᴴ = P`) over `Matrix (Fin n) (Fin n) ℂ`:
    1. Exact Frobenius commutator-escape identity:
       `((U * P - P * U)ᴴ * (U * P - P * U)).trace = 2 * (P.trace - (P * U * P * Uᴴ).trace)` and
       `P.trace - (P * U * P * Uᴴ).trace = (P * U * (1 - P) * Uᴴ).trace` (with trace equal to
       `(frobSq (U * P - P * U) : ℂ)`).
    2. Exact zero-escape iff commutation:
       `((U * P - P * U)ᴴ * (U * P - P * U)).trace = 0 ↔ U * P = P * U` (equivalently
       `frobSq (U * P - P * U) = 0 ↔ U * P = P * U`).
    3. Exact `T`-beat telescoping commutator identity
       `U ^ (T + 1) * P - P * U ^ (T + 1) = U * (U ^ T * P - P * U ^ T) + (U * P - P * U) * U ^ T`
       and linear `T`-beat Frobenius drift bound
       `frobNorm (U ^ T * P - P * U ^ T) ≤ (T : ℝ) * frobNorm (U * P - P * U)`. -/
theorem thm_eub_unitary_commutant_escape_and_persistence {n : ℕ}
    (U P : Matrix (Fin n) (Fin n) ℂ)
    (hU1 : U * Uᴴ = 1) (hU2 : Uᴴ * U = 1)
    (hP_idem : P * P = P) (hP_herm : Pᴴ = P) :
    (((U * P - P * U)ᴴ * (U * P - P * U)).trace = 2 * (P.trace - (P * U * P * Uᴴ).trace) ∧
     P.trace - (P * U * P * Uᴴ).trace = (P * U * (1 - P) * Uᴴ).trace ∧
     ((U * P - P * U)ᴴ * (U * P - P * U)).trace = (frobSq (U * P - P * U) : ℂ)) ∧
    ((((U * P - P * U)ᴴ * (U * P - P * U)).trace = 0 ↔ U * P = P * U) ∧
     (frobSq (U * P - P * U) = 0 ↔ U * P = P * U)) ∧
    ((∀ T : ℕ,
       U ^ (T + 1) * P - P * U ^ (T + 1) =
         U * (U ^ T * P - P * U ^ T) + (U * P - P * U) * U ^ T) ∧
     (∀ T : ℕ,
       frobNorm (U ^ T * P - P * U ^ T) ≤ (T : ℝ) * frobNorm (U * P - P * U))) := by
  have hCommConj : (U * P - P * U)ᴴ = P * Uᴴ - Uᴴ * P := by
    rw [Matrix.conjTranspose_sub, Matrix.conjTranspose_mul, Matrix.conjTranspose_mul, hP_herm]
  have hTrComm :
      ((U * P - P * U)ᴴ * (U * P - P * U)).trace = 2 * (P.trace - (P * U * P * Uᴴ).trace) := by
    have h1 : P * Uᴴ * (U * P) = P := by
      calc P * Uᴴ * (U * P)
          = P * ((Uᴴ * U) * P) := by simp only [Matrix.mul_assoc]
        _ = P * (1 * P) := by rw [hU2]
        _ = P * P := by rw [Matrix.one_mul]
        _ = P := hP_idem
    have h2 : P * Uᴴ * (P * U) = P * Uᴴ * P * U := by simp only [Matrix.mul_assoc]
    have h3 : Uᴴ * P * (U * P) = Uᴴ * P * U * P := by simp only [Matrix.mul_assoc]
    have h4 : Uᴴ * P * (P * U) = Uᴴ * P * U := by
      calc Uᴴ * P * (P * U)
          = Uᴴ * ((P * P) * U) := by simp only [Matrix.mul_assoc]
        _ = Uᴴ * (P * U) := by rw [hP_idem]
        _ = Uᴴ * P * U := by rw [Matrix.mul_assoc]
    have hTr2 : (P * Uᴴ * P * U).trace = (P * U * P * Uᴴ).trace := by
      calc (P * Uᴴ * P * U).trace
          = (U * (P * Uᴴ * P)).trace := Matrix.trace_mul_comm _ _
        _ = ((U * P * Uᴴ) * P).trace := by simp only [Matrix.mul_assoc]
        _ = (P * (U * P * Uᴴ)).trace := Matrix.trace_mul_comm _ _
        _ = (P * U * P * Uᴴ).trace := by simp only [Matrix.mul_assoc]
    have hTr3 : (Uᴴ * P * U * P).trace = (P * U * P * Uᴴ).trace := by
      calc (Uᴴ * P * U * P).trace
          = (Uᴴ * (P * U * P)).trace := by simp only [Matrix.mul_assoc]
        _ = ((P * U * P) * Uᴴ).trace := Matrix.trace_mul_comm _ _
    have hTr4 : (Uᴴ * P * U).trace = P.trace := by
      calc (Uᴴ * P * U).trace
          = (Uᴴ * (P * U)).trace := by simp only [Matrix.mul_assoc]
        _ = ((P * U) * Uᴴ).trace := Matrix.trace_mul_comm _ _
        _ = (P * (U * Uᴴ)).trace := by simp only [Matrix.mul_assoc]
        _ = (P * 1).trace := by rw [hU1]
        _ = P.trace := by rw [Matrix.mul_one]
    rw [hCommConj, sub_mul, mul_sub, mul_sub, Matrix.trace_sub, Matrix.trace_sub, Matrix.trace_sub,
      h1, h2, h3, h4, hTr2, hTr3, hTr4]
    ring
  have hCompTr : P.trace - (P * U * P * Uᴴ).trace = (P * U * (1 - P) * Uᴴ).trace := by
    have hComp : P * U * (1 - P) * Uᴴ = P - P * U * P * Uᴴ := by
      rw [mul_sub, mul_one, sub_mul, Matrix.mul_assoc P U Uᴴ, hU1, Matrix.mul_one]
    rw [hComp, Matrix.trace_sub]
  have hTrFrob := eub_trace_conjTranspose_mul_self (U * P - P * U)
  have hFrobZero : frobSq (U * P - P * U) = 0 ↔ U * P = P * U :=
    (eub_frobSq_eq_zero_iff (U * P - P * U)).trans sub_eq_zero
  have hTrZero : ((U * P - P * U)ᴴ * (U * P - P * U)).trace = 0 ↔ U * P = P * U := by
    rw [hTrFrob, Complex.ofReal_eq_zero]
    exact hFrobZero
  have hTel : ∀ T : ℕ,
      U ^ (T + 1) * P - P * U ^ (T + 1) =
        U * (U ^ T * P - P * U ^ T) + (U * P - P * U) * U ^ T := by
    intro T
    rw [pow_succ', mul_sub, sub_mul]
    simp only [Matrix.mul_assoc]
    rw [sub_add_sub_cancel]
  have hDrift : ∀ T : ℕ, frobNorm (U ^ T * P - P * U ^ T) ≤ (T : ℝ) * frobNorm (U * P - P * U) := by
    intro T
    induction T with
    | zero =>
      rw [pow_zero, Matrix.one_mul, Matrix.mul_one, sub_self, Nat.cast_zero, zero_mul]
      unfold frobNorm
      rw [eub_frobSq_zero, Real.sqrt_zero]
    | succ k ih =>
      rw [hTel k, Nat.cast_succ]
      have hTri := eub_frobNorm_add_le (U * (U ^ k * P - P * U ^ k)) ((U * P - P * U) * U ^ k)
      have hLeft : frobNorm (U * (U ^ k * P - P * U ^ k)) = frobNorm (U ^ k * P - P * U ^ k) := by
        unfold frobNorm
        rw [eub_frobSq_mul_left_unitary U _ hU2]
      have hRight : frobNorm ((U * P - P * U) * U ^ k) = frobNorm (U * P - P * U) := by
        unfold frobNorm
        rw [eub_frobSq_mul_right_unitary _ (U ^ k) (eub_unitary_pow_right U hU1 k)]
      rw [hLeft, hRight] at hTri
      linarith
  exact ⟨⟨hTrComm, hCompTr, hTrFrob⟩, ⟨hTrZero, hFrobZero⟩, ⟨hTel, hDrift⟩⟩


/-! ## Section 7: Bare-`U` Dynamical Persistence Dichotomy & Nonzero-Activity Lock -/

/-- Headline Theorem 7 (Bare-`U` Dynamical Persistence Dichotomy & Nonzero-Activity Lock):
    Directly synthesizes Vibe's certified microscopic bare-`U` layer theorems:
    1. Code-space invariance under `M_pair` (nonzero `[[24, 1, 8]]_3` charge syndrome on every pair
       configuration) and role-spin DFS invariance under `M_meet` (`Vibe.QuantumMemory`).
    2. Explicit role-spin DFS breaking by the equal-role projector of `M_pair`
       (`Vibe.QuantumMemory.thm_q_pair_mixer_breaks_dfs`).
    3. Hyperbolic ballistic shell-dilution ceiling `1 / cuspShell D ≤ 18⁻ᴰ` and `1/18` per-shell
       attenuation (`Vibe.MultiBodyPersistence.thm_mbp_hyperbolic_ballistic_dilution_bound`).
    4. Equilibrium `C`-odd value-arrow vanishing on any `C`-symmetric finite ensemble paired with
       a non-equilibrium `C`-breaking open-pump steady witness (`⟨J_C⟩ = 3/4 > 0`)
       (`Vibe.MultiBodyPersistence.thm_mbp_c_odd_value_arrow_equilibrium_zero`).
    5. Exact vacuum activity lock (`Vibe.thm_cf_activity_zero_iff_v1`): any configuration with
       nonzero total charge `totalCharge c ≠ 0`, or nonzero value on any vacuum-vanishing `C`-odd
       observable `J` (`J v1Config = 0`, `J c ≠ 0`), strictly forces `c ≠ v1Config` and
       `0 < totalActivity c`. -/
theorem thm_eub_bare_u_dynamical_dichotomy :
    ((∀ l : Fin 12,
        Vibe.QuantumMemory.chargeSyndrome (Vibe.QuantumMemory.pairConfig l 1) ≠ 0 ∧
        Vibe.QuantumMemory.chargeSyndrome (Vibe.QuantumMemory.pairConfig l 2) ≠ 0) ∧
     (∀ i j : Fin 4,
        Vibe.QuantumMemory.prodLoc (Vibe.QuantumGates.meetRaw 2) Vibe.QuantumMemory.raiseRaw i j =
          Vibe.QuantumMemory.prodLoc Vibe.QuantumMemory.raiseRaw (Vibe.QuantumGates.meetRaw 2) i j) ∧
     (∀ i j : Fin 4,
        Vibe.QuantumMemory.prodLoc (Vibe.QuantumGates.meetRaw 2) Vibe.QuantumMemory.lowerRaw i j =
          Vibe.QuantumMemory.prodLoc Vibe.QuantumMemory.lowerRaw (Vibe.QuantumGates.meetRaw 2) i j) ∧
     (∀ i j : Fin 4,
        Vibe.QuantumMemory.prodLoc (Vibe.QuantumGates.meetRaw 2) Vibe.QuantumMemory.countRaw i j =
          Vibe.QuantumMemory.prodLoc Vibe.QuantumMemory.countRaw (Vibe.QuantumGates.meetRaw 2) i j)) ∧
    (Vibe.QuantumMemory.prodNat Vibe.QuantumMemory.equalRoleNat Vibe.QuantumMemory.raiseNat 3 1 = 1 ∧
     Vibe.QuantumMemory.prodNat Vibe.QuantumMemory.raiseNat Vibe.QuantumMemory.equalRoleNat 3 1 = 0 ∧
     ¬ (∀ i j : Fin 4,
        Vibe.QuantumMemory.prodNat Vibe.QuantumMemory.equalRoleNat Vibe.QuantumMemory.raiseNat i j =
          Vibe.QuantumMemory.prodNat Vibe.QuantumMemory.raiseNat Vibe.QuantumMemory.equalRoleNat i j)) ∧
    ((∀ D : ℕ, (1 : ℚ) / (cuspShell D : ℚ) ≤ ((18 : ℚ)⁻¹) ^ D) ∧
     (∀ D : ℕ, (1 : ℚ) / (cuspShell (D + 1) : ℚ) ≤ (1 : ℚ) / 18 * ((1 : ℚ) / (cuspShell D : ℚ)))) ∧
    ((∀ {N : ℕ} (C : Fin N → Fin N) (p J : Fin N → ℚ),
        (∀ x, C (C x) = x) → (∀ x, p (C x) = p x) → (∀ x, J (C x) = -J x) →
        ∑ x : Fin N, p x * J x = 0) ∧
     (0 < ∑ x : Fin 4, Vibe.MultiBodyPersistence.pChiral4 x * Vibe.MultiBodyPersistence.jOdd4 x)) ∧
    ((∀ c : HoneycombConfig, totalActivity c = 0 ↔ c = v1Config) ∧
     (∀ c : HoneycombConfig, totalCharge c ≠ 0 → c ≠ v1Config ∧ 0 < totalActivity c) ∧
     (∀ (J : HoneycombConfig → ℝ) (c : HoneycombConfig),
        J v1Config = 0 → J c ≠ 0 → c ≠ v1Config ∧ 0 < totalActivity c)) := by
  have hCode := Vibe.QuantumMemory.thm_q_code_space_invariant
  have hDfs := Vibe.QuantumMemory.thm_q_pair_mixer_breaks_dfs
  have hDil := Vibe.MultiBodyPersistence.thm_mbp_hyperbolic_ballistic_dilution_bound
  have hVal := Vibe.MultiBodyPersistence.thm_mbp_c_odd_value_arrow_equilibrium_zero
  have hVac := Vibe.thm_cf_activity_zero_iff_v1
  refine ⟨⟨hCode.1, hCode.2.2.1, hCode.2.2.2.1, hCode.2.2.2.2⟩,
          hDfs,
          ⟨hDil.2.2.1, hDil.2.2.2.2.1⟩,
          ⟨hVal.1, hVal.2.2.2.2.2.2.2.2.2.2.1⟩,
          ⟨hVac.1, ?_, ?_⟩⟩
  · intro c hQne
    have hActNe : totalActivity c ≠ 0 := fun h0 => hQne (hVac.2.1 c h0)
    have hNeV1 : c ≠ v1Config := fun hEq => hActNe ((hVac.1 c).mpr hEq)
    exact ⟨hNeV1, Nat.pos_of_ne_zero hActNe⟩
  · intro J c hJv1 hJc
    have hNeV1 : c ≠ v1Config := fun hEq => hJc (by rw [hEq]; exact hJv1)
    have hActNe : totalActivity c ≠ 0 := fun h0 => hNeV1 ((hVac.1 c).mp h0)
    exact ⟨hNeV1, Nat.pos_of_ne_zero hActNe⟩


/-! ## Section 8: Observer-Independent Relabeling Equivariance & `AxiomE` Boundary -/

/-- Pushforward of a subsystem entropy functional `S : Finset α → ℝ` along any site relabeling
    bijection `e : α ≃ β`. -/
def pushEntropy {α β : Type*} (e : α ≃ β) (S : Finset α → ℝ) (B : Finset β) : ℝ :=
  S (B.map e.symm.toEmbedding)

private theorem eub_map_symm_map {α β : Type*} (e : α ≃ β) (s : Finset α) :
    (s.map e.toEmbedding).map e.symm.toEmbedding = s := by
  ext x
  rw [Finset.mem_map_equiv, Finset.mem_map_equiv]
  simp only [Equiv.symm_symm, Equiv.symm_apply_apply]

private theorem eub_map_map_symm {α β : Type*} (e : α ≃ β) (t : Finset β) :
    (t.map e.symm.toEmbedding).map e.toEmbedding = t := by
  ext y
  rw [Finset.mem_map_equiv, Finset.mem_map_equiv]
  simp only [Equiv.symm_symm, Equiv.apply_symm_apply]

private theorem eub_qmi_pushEntropy {α β : Type*} [DecidableEq α] [DecidableEq β]
    (e : α ≃ β) (S : Finset α → ℝ) (X Y : Finset α) :
    qmi (pushEntropy e S) (X.map e.toEmbedding) (Y.map e.toEmbedding) = qmi S X Y := by
  unfold qmi pushEntropy
  rw [← Finset.map_union, eub_map_symm_map, eub_map_symm_map, eub_map_symm_map]

/-- Headline Theorem 8 (Site-Relabeling Equivariance & `AxiomE` Boundary):
    1. Exact site-relabeling / graph-isomorphism equivariance: for EVERY bijection `e : α ≃ β` of
       the fixed microscopic subsystem set `V` (the `{3,4,3,4}` dock/slot tensor-product
       factorization selected by the local gate structure of `U`; this theorem does NOT assert
       invariance under arbitrary global Hilbert-space unitary changes of basis), pushing forward
       `S`, `V`, and `A` preserves SSA (`HasSSA`), preserves mutual information identically, and
       preserves autonomous boundaries identically:
       `IsAutonomousCut (pushEntropy e S) (V.map e.toEmbedding) (A.map e.toEmbedding) ↔
        IsAutonomousCut S V A`.
    2. Direct bridge to `Vibe.QualiaIndependence.thm_qi_hard_problem_independence_theorem` and
       `Vibe.QualiaIndependence.thm_qi_bridge_axiom_uniqueness_under_calibration`: relative to the
       fixed microscopic tensor-product factorization `V` and decohered branch, structural autonomy
       and laminar boundaries are uniquely fixed by third-person structure alone, whereas felt
       valence polarity (`±1` vs zombie) remains independent of all third-person predicates and is
       uniquely fixed only upon adjoining the calibrated `C`-odd bridge `AxiomE`. -/
theorem thm_eub_observer_independence_and_axiom_e_boundary :
    (∀ {α β : Type*} [DecidableEq α] [DecidableEq β] (e : α ≃ β)
      (S : Finset α → ℝ) (V A : Finset α),
      (HasSSA (pushEntropy e S) ↔ HasSSA S) ∧
      (∀ X Y : Finset α,
        qmi (pushEntropy e S) (X.map e.toEmbedding) (Y.map e.toEmbedding) = qmi S X Y) ∧
      (IsAutonomousCut (pushEntropy e S) (V.map e.toEmbedding) (A.map e.toEmbedding) ↔
        IsAutonomousCut S V A)) ∧
    ((∀ P : Vibe.QualiaIndependence.PhysicalSystem → Prop,
        (P Vibe.QualiaIndependence.M_pos.phys ↔ P Vibe.QualiaIndependence.M_inv.phys) ∧
        (P Vibe.QualiaIndependence.M_pos.phys ↔ P Vibe.QualiaIndependence.M_null.phys)) ∧
     (∀ Φ : Vibe.QualiaIndependence.ExperientialModel → Prop,
        Vibe.QualiaIndependence.IsThirdPersonPhysical Φ →
        (Φ Vibe.QualiaIndependence.M_pos ↔ Φ Vibe.QualiaIndependence.M_inv) ∧
        (Φ Vibe.QualiaIndependence.M_pos ↔ Φ Vibe.QualiaIndependence.M_null) ∧
        (Φ Vibe.QualiaIndependence.M_pos →
          ¬ (∀ Q : Vibe.QualiaIndependence.canonPhys.State → ℝ,
              Φ ⟨Vibe.QualiaIndependence.canonPhys, Q⟩ → Q = Vibe.QualiaIndependence.canonQPos) ∧
          ¬ (∀ Q : Vibe.QualiaIndependence.canonPhys.State → ℝ,
              Φ ⟨Vibe.QualiaIndependence.canonPhys, Q⟩ →
                ∃ s : Vibe.QualiaIndependence.canonPhys.State, Q s ≠ 0))) ∧
     (∀ (phys : Vibe.QualiaIndependence.PhysicalSystem) (c_odd_obs Q₁ Q₂ : phys.State → ℝ),
        Vibe.QualiaIndependence.AxiomE phys c_odd_obs Q₁ →
        Vibe.QualiaIndependence.AxiomE phys c_odd_obs Q₂ → Q₁ = Q₂) ∧
     (∀ (phys : Vibe.QualiaIndependence.PhysicalSystem) (C : phys.State → phys.State)
        (c_odd_obs Q : phys.State → ℝ),
        (∀ s, c_odd_obs (C s) = -c_odd_obs s) →
        Vibe.QualiaIndependence.AxiomE phys c_odd_obs Q →
        (∀ s, Q (C s) = -Q s) ∧ (∀ s, C s = s → Q s = 0)) ∧
     (Vibe.QualiaIndependence.AxiomE Vibe.QualiaIndependence.canonPhys
        Vibe.QualiaIndependence.canonQPos Vibe.QualiaIndependence.M_pos.Q ∧
      ¬ Vibe.QualiaIndependence.AxiomE Vibe.QualiaIndependence.canonPhys
        Vibe.QualiaIndependence.canonQPos Vibe.QualiaIndependence.M_inv.Q ∧
      ¬ Vibe.QualiaIndependence.AxiomE Vibe.QualiaIndependence.canonPhys
        Vibe.QualiaIndependence.canonQPos Vibe.QualiaIndependence.M_null.Q)) := by
  have hInd := Vibe.QualiaIndependence.thm_qi_hard_problem_independence_theorem
  have hAx := Vibe.QualiaIndependence.thm_qi_bridge_axiom_uniqueness_under_calibration
  refine ⟨?_, ⟨fun P => ⟨(hInd.1 P).1, (hInd.1 P).2.1⟩, ?_, hAx.1, hAx.2.1,
    ⟨hAx.2.2.2.1, hAx.2.2.2.2.1, hAx.2.2.2.2.2.1⟩⟩⟩
  · intro α β _ _ e S V A
    have hSSAiff : HasSSA (pushEntropy e S) ↔ HasSSA S := by
      constructor
      · intro hSSA' A₁ A₂
        have h := hSSA' (A₁.map e.toEmbedding) (A₂.map e.toEmbedding)
        unfold pushEntropy at h
        rw [← Finset.map_union, ← Finset.map_inter, eub_map_symm_map, eub_map_symm_map,
          eub_map_symm_map, eub_map_symm_map] at h
        exact h
      · intro hSSA B₁ B₂
        have h := hSSA (B₁.map e.symm.toEmbedding) (B₂.map e.symm.toEmbedding)
        unfold pushEntropy
        rwa [Finset.map_union, Finset.map_inter]
    have hCutIff :
        IsAutonomousCut (pushEntropy e S) (V.map e.toEmbedding) (A.map e.toEmbedding) ↔
          IsAutonomousCut S V A := by
      constructor
      · intro hCut'
        refine ⟨Finset.map_subset_map.mp hCut'.1, ?_, ?_⟩
        · have hCard := hCut'.2.1
          rwa [Finset.card_map] at hCard
        · intro X hXne hXsub
          have hX'ne : (X.map e.toEmbedding).Nonempty := Finset.map_nonempty.mpr hXne
          have hX'sub : X.map e.toEmbedding ⊂ A.map e.toEmbedding :=
            Finset.map_ssubset_map.mpr hXsub
          have hLt := hCut'.2.2 (X.map e.toEmbedding) hX'ne hX'sub
          rw [← Finset.map_sdiff, ← Finset.map_sdiff,
            eub_qmi_pushEntropy, eub_qmi_pushEntropy] at hLt
          exact hLt
      · intro hCut
        refine ⟨Finset.map_subset_map.mpr hCut.1, ?_, ?_⟩
        · rw [Finset.card_map]
          exact hCut.2.1
        · intro Y hYne hYsub
          let X : Finset α := Y.map e.symm.toEmbedding
          have hYX : X.map e.toEmbedding = Y := eub_map_map_symm e Y
          have hXne : X.Nonempty := Finset.map_nonempty.mpr hYne
          have hXsub : X ⊂ A := by
            apply Finset.map_ssubset_map.mp
            rwa [hYX]
          have hLt := hCut.2.2 X hXne hXsub
          rw [← eub_qmi_pushEntropy e S A (V \ A), ← eub_qmi_pushEntropy e S X (A \ X),
            Finset.map_sdiff, Finset.map_sdiff, hYX] at hLt
          exact hLt
    exact ⟨hSSAiff, eub_qmi_pushEntropy e S, hCutIff⟩
  · intro Φ hPhys
    obtain ⟨h1, h2, h3⟩ := hInd.2 Φ hPhys
    refine ⟨h1, h2, fun hPos => ?_⟩
    obtain ⟨hA, _, _, hD⟩ := h3 hPos
    exact ⟨hA, hD⟩

end ExperientialUnityBoundary

end Vibe
