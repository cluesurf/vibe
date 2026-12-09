module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Finset.SDiff
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Algebra.Order.BigOperators.Ring.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Real Human EEG Unity-Boundary Audit

Scope: Constructive formalization of five mathematical theorems accompanying
`code/physics/real-human-eeg-unity-boundary-audit.ts`,
`code/compute/physics/real-human-eeg-unity-rust/`,
`test/verify/real-human-eeg-unity-boundary-audit.ts`, and
`note/real-human-eeg-unity-boundary-audit.md`:
1. Exact Gaussian Cholesky mutual-information nonnegativity, symmetry, and diagonal rescaling
   invariance (correlation matrix MI equals covariance matrix MI identically).
2. Exact single-mode and multi-mode Gaussian Wiener/Petz recovery root-fidelity lower bound
   `exp(-I / 2) <= F_root <= 1` together with strict monotonicity in the conditional-variance
   ratio `r in (0, 1]`.
3. Exact bipartition symmetry, unconditional submodular SSA laminarity of autonomous regions
   (`Disjoint A B \/ A <= B \/ B <= A`), and constructive necessity of the external boundary
   penalty `E_ext` via a concrete 3-node crossing witness.
4. Exact null-distribution moments for Page's `L` ordered trend test (`k = 3` levels: mean
   `12 * n`, variance `2 * n`, bounds `10 * n <= L <= 14 * n`) and the Wilcoxon signed-rank
   test (`W+ + W- = n (n + 1) / 2`, null mean `n (n + 1) / 4`, null variance
   `n (n + 1) (2 * n + 1) / 24`) for all `n : ℕ`.
5. Exact 2-hemisphere scalp volume-conduction mixing inflation theorem proving that any
   nonzero non-singular linear mixing `M(alpha) = [[1, alpha], [alpha, 1]]` applied to two
   independent hemispheres induces strictly positive apparent inter-hemispheric mutual
   information `-(1/2) * log(1 - rho(alpha)^2) > 0`, increases strictly on `0 <= alpha < 1`,
   and can invert an otherwise positive autonomous margin `B_int - E_ext` below zero.
Does not prove: Empirical outcomes on prospective clinical intracranial human ECoG (`ds004370`),
affective bipolar sEEG, or clinical split-brain callosotomy TMS-EEG datasets not yet ingested,
nor non-Gaussian higher-cumulant neural mutual information beyond the Gaussian estimator class.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace RealHumanEEGUnityBoundaryAudit

open scoped BigOperators

/-! ## Section 1: Gaussian Mutual Information Nonnegativity and Diagonal Rescaling Invariance -/

/-- Exact Gaussian mutual information `I(A; B) = (1/2) * log((detA * detB) / detAB)` in nats. -/
noncomputable def gaussianMI (detA detB detAB : ℝ) : ℝ :=
  (1 / 2 : ℝ) * Real.log ((detA * detB) / detAB)

/-- Exact 2-channel Gaussian mutual information `-(1/2) * log(1 - r^2)` from Pearson correlation. -/
noncomputable def gaussianMI2x2 (r : ℝ) : ℝ :=
  -(1 / 2 : ℝ) * Real.log (1 - r ^ 2)

/-- **Headline Theorem 1 (`thm_rheg_gaussian_mi_nonneg_and_scale_invariance`):**
    Scope: Proves exact nonnegativity, zero-iff-independence characterization, symmetry,
    arbitrary positive diagonal rescaling invariance (proving correlation-matrix MI equals
    covariance-matrix MI identically), and the exact 2-channel variance-invariant formula
    `-(1/2) * log(1 - r^2)` for positive-definite Gaussian blocks satisfying Fischer's inequality.
    Does not prove: Non-Gaussian differential entropy or finite-sample empirical bias bounds. -/
theorem thm_rheg_gaussian_mi_nonneg_and_scale_invariance :
    (∀ detA detB detAB : ℝ, 0 < detA → 0 < detB → 0 < detAB → detAB ≤ detA * detB →
      0 ≤ gaussianMI detA detB detAB ∧
      (gaussianMI detA detB detAB = 0 ↔ detAB = detA * detB)) ∧
    (∀ detA detB detAB sA sB : ℝ, 0 < sA → 0 < sB →
      gaussianMI (sA * detA) (sB * detB) ((sA * sB) * detAB) = gaussianMI detA detB detAB) ∧
    (∀ detA detB detAB : ℝ, gaussianMI detA detB detAB = gaussianMI detB detA detAB) ∧
    (∀ v1 v2 r : ℝ, 0 < v1 → 0 < v2 → r ^ 2 < 1 →
      gaussianMI v1 v2 (v1 * v2 * (1 - r ^ 2)) = gaussianMI2x2 r) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro detA detB detAB hA hB hAB hFisch
    have hProdPos : 0 < detA * detB := mul_pos hA hB
    have hRatioGe1 : 1 ≤ (detA * detB) / detAB := (one_le_div hAB).mpr hFisch
    have hRatioPos : 0 < (detA * detB) / detAB := div_pos hProdPos hAB
    unfold gaussianMI
    refine ⟨mul_nonneg (by norm_num) (Real.log_nonneg hRatioGe1), ?_⟩
    constructor
    · intro hZero
      have hLogZero : Real.log ((detA * detB) / detAB) = 0 := by linarith
      have hExp := congrArg Real.exp hLogZero
      rw [Real.exp_log hRatioPos, Real.exp_zero] at hExp
      have hMul := congrArg (fun x => x * detAB) hExp
      rw [div_mul_cancel₀ _ (ne_of_gt hAB), one_mul] at hMul
      exact hMul.symm
    · intro hEq
      rw [hEq, div_self (ne_of_gt hProdPos), Real.log_one, mul_zero]
  · intro detA detB detAB sA sB hsA hsB
    unfold gaussianMI
    have hsAB : sA * sB ≠ 0 := ne_of_gt (mul_pos hsA hsB)
    have hFrac : (sA * detA * (sB * detB)) / (sA * sB * detAB) = (detA * detB) / detAB := by
      have hNum : sA * detA * (sB * detB) = (sA * sB) * (detA * detB) := by ring
      rw [hNum, mul_div_mul_left _ _ hsAB]
    rw [hFrac]
  · intro detA detB detAB
    unfold gaussianMI
    rw [mul_comm detA detB]
  · intro v1 v2 r hv1 hv2 hr2
    have h1r : 0 < 1 - r ^ 2 := by linarith
    have hv12 : v1 * v2 ≠ 0 := ne_of_gt (mul_pos hv1 hv2)
    unfold gaussianMI gaussianMI2x2
    have hFrac : (v1 * v2) / (v1 * v2 * (1 - r ^ 2)) = (1 - r ^ 2)⁻¹ := by
      field_simp [hv12, ne_of_gt h1r]
    rw [hFrac, Real.log_inv]
    ring

/-! ## Section 2: Multi-Mode Gaussian Wiener/Petz Recovery Fidelity Lower Bound and Monotonicity -/

/-- Single-mode Gaussian conditional mutual information `I(I : E | B) = -(1/2) * log(r)` from
    conditional-variance ratio `r = det(Sigma_{I|BE}) / det(Sigma_{I|B}) in (0, 1]`. -/
noncomputable def gaussianCondMI (r : ℝ) : ℝ :=
  -(1 / 2 : ℝ) * Real.log r

/-- Single-mode exact Gaussian Wiener/Petz Bhattacharyya recovery root fidelity
    `F_root(r) = r^(1/4) / sqrt((1 + r) / 2)`. -/
noncomputable def gaussianWienerRootFidelity (r : ℝ) : ℝ :=
  Real.sqrt (Real.sqrt r) / Real.sqrt ((1 + r) / 2)

private theorem sqrt_sqrt_eq_exp_quarter_log {r : ℝ} (hrPos : 0 < r) :
    Real.sqrt (Real.sqrt r) = Real.exp ((1 / 4 : ℝ) * Real.log r) := by
  have hxPos : 0 < Real.exp ((1 / 4 : ℝ) * Real.log r) := Real.exp_pos _
  have hSq1 : Real.exp ((1 / 4 : ℝ) * Real.log r) * Real.exp ((1 / 4 : ℝ) * Real.log r) =
      Real.exp ((1 / 2 : ℝ) * Real.log r) := by
    rw [← Real.exp_add]; congr 1; ring
  have hSq2 : Real.exp ((1 / 2 : ℝ) * Real.log r) * Real.exp ((1 / 2 : ℝ) * Real.log r) = r := by
    rw [← Real.exp_add]
    have hSum : (1 / 2 : ℝ) * Real.log r + (1 / 2 : ℝ) * Real.log r = Real.log r := by ring
    rw [hSum, Real.exp_log hrPos]
  have hSqrtR : Real.sqrt r = Real.exp ((1 / 2 : ℝ) * Real.log r) :=
    (Real.sqrt_eq_iff_mul_self_eq (le_of_lt hrPos) (le_of_lt (Real.exp_pos _))).mpr hSq2.symm
  rw [hSqrtR]
  exact (Real.sqrt_eq_iff_mul_self_eq (le_of_lt (Real.exp_pos _)) (le_of_lt hxPos)).mpr hSq1.symm

/-- **Headline Theorem 2 (`thm_rheg_gaussian_petz_wiener_fidelity_bound`):**
    Scope: Proves the exact single-mode lower bound `exp(-I/2) <= F_root(r) <= 1`, extends it
    constructively to arbitrary `m`-mode diagonalized Schur-complement Gaussian ensembles via
    finite products over `Fin m`, and proves strict monotonicity `F_root(r1) < F_root(r2)` for
    `0 < r1 < r2 <= 1` with unit fidelity `F_root(1) = 1` at `I = 0`.
    Does not prove: Non-Gaussian quantum channel Petz recovery beyond Gaussian covariance blocks. -/
theorem thm_rheg_gaussian_petz_wiener_fidelity_bound :
    (∀ r : ℝ, 0 < r → r ≤ 1 →
      Real.exp (-gaussianCondMI r / 2) ≤ gaussianWienerRootFidelity r ∧
      gaussianWienerRootFidelity r ≤ 1) ∧
    (∀ (m : ℕ) (r : Fin m → ℝ), (∀ i, 0 < r i ∧ r i ≤ 1) →
      Real.exp (-(∑ i : Fin m, gaussianCondMI (r i)) / 2) ≤
        ∏ i : Fin m, gaussianWienerRootFidelity (r i) ∧
      ∏ i : Fin m, gaussianWienerRootFidelity (r i) ≤ 1) ∧
    (∀ r1 r2 : ℝ, 0 < r1 → r1 < r2 → r2 ≤ 1 →
      gaussianWienerRootFidelity r1 < gaussianWienerRootFidelity r2) ∧
    (gaussianCondMI 1 = 0 ∧ gaussianWienerRootFidelity 1 = 1) := by
  have hSingle : ∀ r : ℝ, 0 < r → r ≤ 1 →
      Real.exp (-gaussianCondMI r / 2) ≤ gaussianWienerRootFidelity r ∧
      gaussianWienerRootFidelity r ≤ 1 := by
    intro r hrPos hrLe1
    have hMidPos : 0 < (1 + r) / 2 := by linarith
    have hMidLe1 : (1 + r) / 2 ≤ 1 := by linarith
    have hDenPos : 0 < Real.sqrt ((1 + r) / 2) := Real.sqrt_pos.mpr hMidPos
    have hDenLe1 : Real.sqrt ((1 + r) / 2) ≤ 1 := by
      calc
        Real.sqrt ((1 + r) / 2) ≤ Real.sqrt 1 := Real.sqrt_le_sqrt hMidLe1
        _ = 1 := Real.sqrt_one
    have hExpEq : Real.exp (-gaussianCondMI r / 2) = Real.sqrt (Real.sqrt r) := by
      unfold gaussianCondMI
      rw [sqrt_sqrt_eq_exp_quarter_log hrPos]
      congr 1; ring
    refine ⟨?_, ?_⟩
    · rw [hExpEq]
      unfold gaussianWienerRootFidelity
      rw [le_div_iff₀ hDenPos]
      calc
        Real.sqrt (Real.sqrt r) * Real.sqrt ((1 + r) / 2) ≤ Real.sqrt (Real.sqrt r) * 1 :=
          mul_le_mul_of_nonneg_left hDenLe1 (Real.sqrt_nonneg _)
        _ = Real.sqrt (Real.sqrt r) := mul_one _
    · unfold gaussianWienerRootFidelity
      rw [div_le_one hDenPos]
      have hAmGm : Real.sqrt r ≤ (1 + r) / 2 := by
        have hSq : 0 ≤ (1 - Real.sqrt r) ^ 2 := sq_nonneg _
        have hSqr : Real.sqrt r ^ 2 = r := Real.sq_sqrt (le_of_lt hrPos)
        nlinarith
      exact Real.sqrt_le_sqrt hAmGm
  refine ⟨hSingle, ?_, ?_, ?_⟩
  · intro m r hr
    have hExpProd :
        Real.exp (-(∑ i : Fin m, gaussianCondMI (r i)) / 2) =
          ∏ i : Fin m, Real.exp (-gaussianCondMI (r i) / 2) := by
      rw [← Real.exp_sum]
      congr 1
      rw [div_eq_mul_inv, ← Finset.sum_neg_distrib, Finset.sum_mul]
      refine Finset.sum_congr rfl fun i _ => ?_
      ring
    rw [hExpProd]
    have hInd : ∀ s : Finset (Fin m),
        (0 ≤ ∏ i ∈ s, Real.exp (-gaussianCondMI (r i) / 2)) ∧
        (∏ i ∈ s, Real.exp (-gaussianCondMI (r i) / 2)) ≤
          ∏ i ∈ s, gaussianWienerRootFidelity (r i) ∧
        (∏ i ∈ s, gaussianWienerRootFidelity (r i)) ≤ 1 := by
      intro s
      induction s using Finset.induction_on with
      | empty => simp
      | @insert a s ha ih =>
        rw [Finset.prod_insert ha, Finset.prod_insert ha]
        have hA := hSingle (r a) (hr a).1 (hr a).2
        have hEaPos : 0 ≤ Real.exp (-gaussianCondMI (r a) / 2) := le_of_lt (Real.exp_pos _)
        have hFaPos : 0 ≤ gaussianWienerRootFidelity (r a) := le_trans hEaPos hA.1
        have hFsPos : 0 ≤ ∏ i ∈ s, gaussianWienerRootFidelity (r i) := le_trans ih.1 ih.2.1
        refine ⟨mul_nonneg hEaPos ih.1, ?_, ?_⟩
        · exact mul_le_mul hA.1 ih.2.1 ih.1 hFaPos
        · calc
            gaussianWienerRootFidelity (r a) * ∏ i ∈ s, gaussianWienerRootFidelity (r i)
                ≤ 1 * 1 := mul_le_mul hA.2 ih.2.2 hFsPos (by norm_num)
            _ = 1 := one_mul 1
    exact (hInd Finset.univ).2
  · intro r1 r2 hr1Pos hr12 hr2Le1
    have hr2Pos : 0 < r2 := lt_trans hr1Pos hr12
    have hMid1Pos : 0 < (1 + r1) / 2 := by linarith
    have hMid2Pos : 0 < (1 + r2) / 2 := by linarith
    have hS1Pos : 0 < Real.sqrt r1 := Real.sqrt_pos.mpr hr1Pos
    have hS2Pos : 0 < Real.sqrt r2 := Real.sqrt_pos.mpr hr2Pos
    have hS1LtS2 : Real.sqrt r1 < Real.sqrt r2 := Real.sqrt_lt_sqrt (le_of_lt hr1Pos) hr12
    have hS1Le1 : Real.sqrt r1 < 1 := by
      have hr1Lt1 : r1 < 1 := lt_of_lt_of_le hr12 hr2Le1
      calc Real.sqrt r1 < Real.sqrt 1 := Real.sqrt_lt_sqrt (le_of_lt hr1Pos) hr1Lt1
        _ = 1 := Real.sqrt_one
    have hS2Le1 : Real.sqrt r2 ≤ 1 := by
      calc Real.sqrt r2 ≤ Real.sqrt 1 := Real.sqrt_le_sqrt hr2Le1
        _ = 1 := Real.sqrt_one
    have hProdLt1 : Real.sqrt r1 * Real.sqrt r2 < 1 := by nlinarith
    have hCross : Real.sqrt r1 * ((1 + r2) / 2) < Real.sqrt r2 * ((1 + r1) / 2) := by
      have hSq1 : Real.sqrt r1 * Real.sqrt r1 = r1 := Real.mul_self_sqrt (le_of_lt hr1Pos)
      have hSq2 : Real.sqrt r2 * Real.sqrt r2 = r2 := Real.mul_self_sqrt (le_of_lt hr2Pos)
      have hFactor :
          Real.sqrt r2 * ((1 + r1) / 2) - Real.sqrt r1 * ((1 + r2) / 2) =
            ((Real.sqrt r2 - Real.sqrt r1) * (1 - Real.sqrt r1 * Real.sqrt r2)) / 2 := by
        nlinarith [hSq1, hSq2]
      have hPosDiff : 0 < (Real.sqrt r2 - Real.sqrt r1) * (1 - Real.sqrt r1 * Real.sqrt r2) :=
        mul_pos (sub_pos.mpr hS1LtS2) (sub_pos.mpr hProdLt1)
      linarith
    have hDivLt : Real.sqrt r1 / ((1 + r1) / 2) < Real.sqrt r2 / ((1 + r2) / 2) := by
      rw [div_lt_div_iff₀ hMid1Pos hMid2Pos]
      exact hCross
    unfold gaussianWienerRootFidelity
    have hSqrtEq1 :
        Real.sqrt (Real.sqrt r1) / Real.sqrt ((1 + r1) / 2) =
          Real.sqrt (Real.sqrt r1 / ((1 + r1) / 2)) :=
      (Real.sqrt_div (le_of_lt hS1Pos) ((1 + r1) / 2)).symm
    have hSqrtEq2 :
        Real.sqrt (Real.sqrt r2) / Real.sqrt ((1 + r2) / 2) =
          Real.sqrt (Real.sqrt r2 / ((1 + r2) / 2)) :=
      (Real.sqrt_div (le_of_lt hS2Pos) ((1 + r2) / 2)).symm
    rw [hSqrtEq1, hSqrtEq2]
    exact Real.sqrt_lt_sqrt (le_of_lt (div_pos hS1Pos hMid1Pos)) hDivLt
  · unfold gaussianCondMI gaussianWienerRootFidelity
    simp

/-! ## Section 3: Bipartition Symmetry, Laminar Non-Crossing, and External-Penalty Necessity -/

/-- Submodular Strong Subadditivity (`SSA`) for a finite-set entropy functional `S`. -/
def HasSubmodularSSA {α : Type*} [DecidableEq α] (S : Finset α → ℝ) : Prop :=
  ∀ A B : Finset α, S (A ∪ B) + S (A ∩ B) ≤ S A + S B

/-- Mutual information `I(A; B) = S(A) + S(B) - S(A ∪ B)`. -/
def mutualInfo {α : Type*} [DecidableEq α] (S : Finset α → ℝ) (A B : Finset α) : ℝ :=
  S A + S B - S (A ∪ B)

/-- Conditional mutual information `I(A; B | C) = S(A ∪ C) + S(B ∪ C) - S(C) - S(A ∪ B ∪ C)`. -/
def condMutualInfo {α : Type*} [DecidableEq α] (S : Finset α → ℝ) (A B C : Finset α) : ℝ :=
  S (A ∪ C) + S (B ∪ C) - S C - S (A ∪ B ∪ C)

/-- Autonomous region `A <= V`: `|A| >= 2` and every nontrivial bipartition cut of `A` strictly
    exceeds the external boundary mutual information `I(A; V \ A)`. -/
def IsAutonomousRegion {α : Type*} [DecidableEq α] (S : Finset α → ℝ) (V A : Finset α) : Prop :=
  A ⊆ V ∧ 2 ≤ A.card ∧
    ∀ P : Finset α, P.Nonempty → P ⊂ A → mutualInfo S A (V \ A) < mutualInfo S P (A \ P)

private theorem cmi_nonneg_from_ssa {α : Type*} [DecidableEq α] {S : Finset α → ℝ}
    (hSSA : HasSubmodularSSA S) {A B C : Finset α} (hDisj : Disjoint A B) :
    0 ≤ condMutualInfo S A B C := by
  have hUnion : (A ∪ C) ∪ (B ∪ C) = A ∪ B ∪ C := by
    ext x; simp only [Finset.mem_union]; tauto
  have hInter : (A ∪ C) ∩ (B ∪ C) = C := by
    ext x
    simp only [Finset.mem_inter, Finset.mem_union]
    constructor
    · rintro ⟨hxA | hxC, hxB | hxC'⟩
      · exact False.elim ((Finset.disjoint_left.mp hDisj) hxA hxB)
      · exact hxC'
      · exact hxC
      · exact hxC
    · intro hxC; exact ⟨Or.inr hxC, Or.inr hxC⟩
  have hSub := hSSA (A ∪ C) (B ∪ C)
  rw [hUnion, hInter] at hSub
  unfold condMutualInfo
  linarith

private theorem crossing_cmi_identity {α : Type*} [DecidableEq α]
    (S : Finset α → ℝ) (X Y Z W : Finset α) :
    (mutualInfo S (X ∪ Y) (Z ∪ W) - mutualInfo S X Y) +
      (mutualInfo S (X ∪ Z) (Y ∪ W) - mutualInfo S X Z) =
      2 * condMutualInfo S Y Z X + condMutualInfo S (X ∪ Y) W Z +
        condMutualInfo S (X ∪ Z) W Y := by
  unfold mutualInfo condMutualInfo
  have h1 : (X ∪ Y) ∪ (Z ∪ W) = (X ∪ Y) ∪ W ∪ Z := by
    ext u; simp only [Finset.mem_union]; tauto
  have h2 : (X ∪ Z) ∪ (Y ∪ W) = (X ∪ Z) ∪ W ∪ Y := by
    ext u; simp only [Finset.mem_union]; tauto
  have h3 : Y ∪ Z ∪ X = (X ∪ Y) ∪ Z := by
    ext u; simp only [Finset.mem_union]; tauto
  have h4 : (X ∪ Z) ∪ Y = (X ∪ Y) ∪ Z := by
    ext u; simp only [Finset.mem_union]; tauto
  have h5 : Y ∪ X = X ∪ Y := Finset.union_comm Y X
  have h6 : Z ∪ X = X ∪ Z := Finset.union_comm Z X
  have h7 : W ∪ Z = Z ∪ W := Finset.union_comm W Z
  have h8 : W ∪ Y = Y ∪ W := Finset.union_comm W Y
  rw [h1, h2, h3, h4, h5, h6, h7, h8]
  ring

/-- **Headline Theorem 3 (`thm_rheg_laminar_noncrossing_and_bipartition_symmetry`):**
    Scope: Proves exact bipartition symmetry `I(P; R \ P) = I(R \ P; P)`, unconditional laminar
    non-crossing of every pair of autonomous regions under submodular SSA (`Disjoint A B \/
    A <= B \/ B <= A`), and constructive necessity of the external boundary penalty `E_ext` via
    an explicit 3-node crossing counterexample (`A = {0, 1}`, `B = {1, 2}`).
    Does not prove: Empirical cortical autonomy margins on unmeasured EEG or ECoG montages. -/
theorem thm_rheg_laminar_noncrossing_and_bipartition_symmetry :
    (∀ {α : Type*} [DecidableEq α] (S : Finset α → ℝ) (R P : Finset α),
      mutualInfo S P (R \ P) = mutualInfo S (R \ P) P) ∧
    (∀ {α : Type*} [DecidableEq α] (S : Finset α → ℝ) (V : Finset α),
      HasSubmodularSSA S →
      ∀ A B : Finset α, IsAutonomousRegion S V A → IsAutonomousRegion S V B →
        Disjoint A B ∨ A ⊆ B ∨ B ⊆ A) ∧
    (∃ (S : Finset (Fin 3) → ℝ) (A B : Finset (Fin 3)),
      HasSubmodularSSA S ∧
      (∀ P : Finset (Fin 3), P.Nonempty → P ⊂ A → 0 < mutualInfo S P (A \ P)) ∧
      (∀ P : Finset (Fin 3), P.Nonempty → P ⊂ B → 0 < mutualInfo S P (B \ P)) ∧
      ¬ Disjoint A B ∧ ¬ A ⊆ B ∧ ¬ B ⊆ A) := by
  refine ⟨?_, ?_, ?_⟩
  · intro α _ S R P
    unfold mutualInfo
    rw [Finset.union_comm P (R \ P), add_comm (S P) (S (R \ P))]
  · intro α _ S V hSSA A B hA hB
    by_cases hDisj : Disjoint A B
    · exact Or.inl hDisj
    · by_cases hSubAB : A ⊆ B
      · exact Or.inr (Or.inl hSubAB)
      · by_cases hSubBA : B ⊆ A
        · exact Or.inr (Or.inr hSubBA)
        · exfalso
          set X := A ∩ B
          set Y := A \ B
          set Z := B \ A
          set W := V \ (A ∪ B)
          have hXne : X.Nonempty := Finset.not_disjoint_iff_nonempty_inter.mp hDisj
          have hXssA : X ⊂ A := by
            rw [Finset.ssubset_iff_subset_ne]
            refine ⟨Finset.inter_subset_left, fun hEq => hSubAB (by rw [← hEq]; exact Finset.inter_subset_right)⟩
          have hXssB : X ⊂ B := by
            rw [Finset.ssubset_iff_subset_ne]
            refine ⟨Finset.inter_subset_right, fun hEq => hSubBA (by rw [← hEq]; exact Finset.inter_subset_left)⟩
          have hAeq : X ∪ Y = A := by
            ext u; simp only [X, Y, Finset.mem_union, Finset.mem_inter, Finset.mem_sdiff]; tauto
          have hBeq : X ∪ Z = B := by
            ext u; simp only [X, Z, Finset.mem_union, Finset.mem_inter, Finset.mem_sdiff]; tauto
          have hAsdiffX : A \ X = Y := by
            ext u; simp only [X, Y, Finset.mem_sdiff, Finset.mem_inter]; tauto
          have hBsdiffX : B \ X = Z := by
            ext u; simp only [X, Z, Finset.mem_sdiff, Finset.mem_inter]; tauto
          have hVsdiffA : V \ A = Z ∪ W := by
            ext u
            simp only [Z, W, Finset.mem_sdiff, Finset.mem_union]
            constructor
            · intro ⟨huV, huNA⟩
              by_cases huB : u ∈ B
              · exact Or.inl ⟨huB, huNA⟩
              · exact Or.inr ⟨huV, by tauto⟩
            · rintro (⟨huB, huNA⟩ | ⟨huV, huNAB⟩)
              · exact ⟨hB.1 huB, huNA⟩
              · exact ⟨huV, fun huA => huNAB (Or.inl huA)⟩
          have hVsdiffB : V \ B = Y ∪ W := by
            ext u
            simp only [Y, W, Finset.mem_sdiff, Finset.mem_union]
            constructor
            · intro ⟨huV, huNB⟩
              by_cases huA : u ∈ A
              · exact Or.inl ⟨huA, huNB⟩
              · exact Or.inr ⟨huV, by tauto⟩
            · rintro (⟨huA, huNB⟩ | ⟨huV, huNAB⟩)
              · exact ⟨hA.1 huA, huNB⟩
              · exact ⟨huV, fun huB => huNAB (Or.inr huB)⟩
          have hLtA : mutualInfo S (X ∪ Y) (Z ∪ W) < mutualInfo S X Y := by
            rw [hAeq, ← hVsdiffA, ← hAsdiffX]
            exact hA.2.2 X hXne hXssA
          have hLtB : mutualInfo S (X ∪ Z) (Y ∪ W) < mutualInfo S X Z := by
            rw [hBeq, ← hVsdiffB, ← hBsdiffX]
            exact hB.2.2 X hXne hXssB
          have hDisjYZ : Disjoint Y Z := by
            rw [Finset.disjoint_left]
            intro u huY huZ
            exact (Finset.mem_sdiff.mp huY).2 (Finset.mem_sdiff.mp huZ).1
          have hDisjAW : Disjoint (X ∪ Y) W := by
            rw [hAeq, Finset.disjoint_left]
            intro u huA huW
            exact (Finset.mem_sdiff.mp huW).2 (Finset.mem_union.mpr (Or.inl huA))
          have hDisjBW : Disjoint (X ∪ Z) W := by
            rw [hBeq, Finset.disjoint_left]
            intro u huB huW
            exact (Finset.mem_sdiff.mp huW).2 (Finset.mem_union.mpr (Or.inr huB))
          have hC1 := cmi_nonneg_from_ssa hSSA (C := X) hDisjYZ
          have hC2 := cmi_nonneg_from_ssa hSSA (C := Z) hDisjAW
          have hC3 := cmi_nonneg_from_ssa hSSA (C := Y) hDisjBW
          have hId := crossing_cmi_identity S X Y Z W
          linarith
  · refine ⟨fun X => if X.Nonempty then (1 : ℝ) else 0, {(0 : Fin 3), 1}, {(1 : Fin 3), 2},
      ?_, ?_, ?_, ?_, ?_, ?_⟩
    · intro X Y
      by_cases hX : X.Nonempty <;> by_cases hY : Y.Nonempty
      · have hU : (X ∪ Y).Nonempty := hX.mono Finset.subset_union_left
        by_cases hI : (X ∩ Y).Nonempty
        · simp [hX, hY, hU, hI]
        · simp [hX, hY, hU, hI]
      · have hU : (X ∪ Y).Nonempty := hX.mono Finset.subset_union_left
        have hI : ¬ (X ∩ Y).Nonempty := fun ⟨u, hu⟩ => hY ⟨u, (Finset.mem_inter.mp hu).2⟩
        simp [hX, hY, hU, hI]
      · have hU : (X ∪ Y).Nonempty := hY.mono Finset.subset_union_right
        have hI : ¬ (X ∩ Y).Nonempty := fun ⟨u, hu⟩ => hX ⟨u, (Finset.mem_inter.mp hu).1⟩
        simp [hX, hY, hU, hI]
      · have hU : ¬ (X ∪ Y).Nonempty := by
          rintro ⟨u, hu⟩
          rcases Finset.mem_union.mp hu with h1 | h2
          · exact hX ⟨u, h1⟩
          · exact hY ⟨u, h2⟩
        have hI : ¬ (X ∩ Y).Nonempty := fun ⟨u, hu⟩ => hX ⟨u, (Finset.mem_inter.mp hu).1⟩
        simp [hX, hY, hU, hI]
    · intro P hPne hPss
      have hRestNe : (({(0 : Fin 3), 1} : Finset (Fin 3)) \ P).Nonempty :=
        Finset.sdiff_nonempty.mpr (not_subset_of_ssubset hPss)
      unfold mutualInfo
      simp [hPne, hRestNe]
    · intro P hPne hPss
      have hRestNe : (({(1 : Fin 3), 2} : Finset (Fin 3)) \ P).Nonempty :=
        Finset.sdiff_nonempty.mpr (not_subset_of_ssubset hPss)
      unfold mutualInfo
      simp [hPne, hRestNe]
    · intro hDisj
      have h1A : (1 : Fin 3) ∈ ({(0 : Fin 3), 1} : Finset (Fin 3)) := by decide
      have h1B : (1 : Fin 3) ∈ ({(1 : Fin 3), 2} : Finset (Fin 3)) := by decide
      exact (Finset.disjoint_left.mp hDisj) h1A h1B
    · intro hSub
      have h0A : (0 : Fin 3) ∈ ({(0 : Fin 3), 1} : Finset (Fin 3)) := by decide
      have h0B := hSub h0A
      revert h0B; decide
    · intro hSub
      have h2B : (2 : Fin 3) ∈ ({(1 : Fin 3), 2} : Finset (Fin 3)) := by decide
      have h2A := hSub h2B
      revert h2A; decide

/-! ## Section 4: Exact Null Moments for Page's `L` (`k = 3`) and Wilcoxon Signed-Rank Tests -/

/-- The six equally likely per-subject Page `L` values for `k = 3` ordered conditions:
    `1*r0 + 2*r1 + 3*r2` over all 6 permutations of `{1, 2, 3}`. -/
def pageK3PermValues : List ℚ := [10, 11, 11, 13, 13, 14]

/-- Exact sum of positive integers `1 + 2 + ... + n` over `ℚ`. -/
def rankSumQ (n : ℕ) : ℚ := ∑ r ∈ Finset.range n, ((r + 1 : ℕ) : ℚ)

/-- Exact sum of squared positive integers `1^2 + 2^2 + ... + n^2` over `ℚ`. -/
def rankSqSumQ (n : ℕ) : ℚ := ∑ r ∈ Finset.range n, (((r + 1 : ℕ) : ℚ) ^ 2)

/-- Exact `n`-subject null expectation of Page's `L` test for `k = 3` conditions. -/
def pageNullMeanK3 (n : ℕ) : ℚ := (n : ℚ) * 3 * (3 + 1) ^ 2 / 4

/-- Exact `n`-subject null variance of Page's `L` test for `k = 3` conditions. -/
def pageNullVarK3 (n : ℕ) : ℚ := (n : ℚ) * 3 ^ 2 * (3 + 1) ^ 2 * (3 - 1) / 144

/-- Exact null expectation `E[W+] = (1/2) * sum_{r=1}^n r` of the Wilcoxon signed-rank statistic. -/
def wilcoxonNullMean (n : ℕ) : ℚ := rankSumQ n / 2

/-- Exact null variance `Var(W+) = (1/4) * sum_{r=1}^n r^2` of the Wilcoxon signed-rank statistic. -/
def wilcoxonNullVar (n : ℕ) : ℚ := rankSqSumQ n / 4

private theorem rankSumQ_formula (n : ℕ) :
    rankSumQ n = (n : ℚ) * ((n : ℚ) + 1) / 2 := by
  induction n with
  | zero =>
    unfold rankSumQ
    simp
  | succ k ih =>
    unfold rankSumQ at ih ⊢
    rw [Finset.sum_range_succ, ih]
    push_cast
    ring

private theorem rankSqSumQ_formula (n : ℕ) :
    rankSqSumQ n = (n : ℚ) * ((n : ℚ) + 1) * (2 * (n : ℚ) + 1) / 6 := by
  induction n with
  | zero =>
    unfold rankSqSumQ
    simp
  | succ k ih =>
    unfold rankSqSumQ at ih ⊢
    rw [Finset.sum_range_succ, ih]
    push_cast
    ring

/-- **Headline Theorem 4 (`thm_rheg_page_trend_and_wilcoxon_null_moments`):**
    Scope: Proves exact closed-form `k = 3` Page's `L` null moments (`mean = 12 * n`,
    `variance = 2 * n`) directly from the 6 permutation realizations `[10, 11, 11, 13, 13, 14]`,
    exact support bounds `10 * n <= L <= 14 * n`, and exact inductive closed forms for the
    Wilcoxon signed-rank total (`rankSumQ n = n (n + 1) / 2`), null expectation
    (`n (n + 1) / 4`), and null variance (`n (n + 1) (2 n + 1) / 24`) for every `n : ℕ`.
    Does not prove: Tie-corrected rank adjustments when empirical paired differences are tied. -/
theorem thm_rheg_page_trend_and_wilcoxon_null_moments :
    ((pageK3PermValues.sum / 6 = 12) ∧
      (((pageK3PermValues.map (fun x => (x - 12) ^ 2)).sum / 6) = 2)) ∧
    (∀ n : ℕ, pageNullMeanK3 n = 12 * (n : ℚ) ∧ pageNullVarK3 n = 2 * (n : ℚ)) ∧
    (∀ (n : ℕ) (vals : Fin n → ℚ), (∀ i, 10 ≤ vals i ∧ vals i ≤ 14) →
      10 * (n : ℚ) ≤ ∑ i : Fin n, vals i ∧ ∑ i : Fin n, vals i ≤ 14 * (n : ℚ)) ∧
    (∀ n : ℕ,
      rankSumQ n = (n : ℚ) * ((n : ℚ) + 1) / 2 ∧
      wilcoxonNullMean n = (n : ℚ) * ((n : ℚ) + 1) / 4 ∧
      wilcoxonNullVar n = (n : ℚ) * ((n : ℚ) + 1) * (2 * (n : ℚ) + 1) / 24) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · unfold pageK3PermValues
    norm_num
  · intro n
    unfold pageNullMeanK3 pageNullVarK3
    constructor <;> ring
  · intro n vals hBounds
    constructor
    · have hLo : ∑ _i : Fin n, (10 : ℚ) ≤ ∑ i : Fin n, vals i :=
        Finset.sum_le_sum (fun i _ => (hBounds i).1)
      simp only [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul] at hLo
      linarith
    · have hHi : ∑ i : Fin n, vals i ≤ ∑ _i : Fin n, (14 : ℚ) :=
        Finset.sum_le_sum (fun i _ => (hBounds i).2)
      simp only [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul] at hHi
      linarith
  · intro n
    refine ⟨rankSumQ_formula n, ?_, ?_⟩
    · unfold wilcoxonNullMean
      rw [rankSumQ_formula n]
      ring
    · unfold wilcoxonNullVar
      rw [rankSqSumQ_formula n]
      ring

/-! ## Section 5: Scalp Volume-Conduction Linear Mixing Inflation Theorem -/

/-- Induced apparent inter-hemispheric Pearson correlation `rho(alpha) = 2 * alpha / (1 + alpha^2)`
    when two independent unit-variance hemispheres are mixed through `M(alpha) = [[1, alpha], [alpha, 1]]`. -/
noncomputable def volumeConductedCorr (alpha : ℝ) : ℝ :=
  (2 * alpha) / (1 + alpha ^ 2)

/-- Apparent inter-hemispheric Gaussian mutual information induced purely by linear scalp volume
    conduction `M(alpha)` on two independent hemispheres (`I_true = 0`). -/
noncomputable def volumeConductedMI (alpha : ℝ) : ℝ :=
  gaussianMI2x2 (volumeConductedCorr alpha)

/-- **Headline Theorem 5 (`thm_rheg_volume_conduction_mixing_inflation`):**
    Scope: Proves that linear scalp mixing `M(alpha) = [[1, alpha], [alpha, 1]]` of two
    independent unit-variance hemispheres (`I_true = 0`) satisfies the exact determinant identity
    `1 - rho(alpha)^2 = ((1 - alpha^2) / (1 + alpha^2))^2`, forces strictly positive apparent
    inter-hemispheric mutual information `volumeConductedMI alpha > 0` for every nonzero
    non-singular mixing `alpha ≠ 0, |alpha| ≠ 1`, increases strictly with mixing strength on
    `0 <= alpha1 < alpha2 < 1`, vanishes identically at `alpha = 0`, and forces a negative
    apparent raw autonomous margin `bInt - E_ext_obs < 0` whenever facial/ocular mixing leakage
    exceeds internal cohesion `bInt`.
    Does not prove: Specific biophysical head-model lead-field tensors beyond linear mixing. -/
theorem thm_rheg_volume_conduction_mixing_inflation :
    (∀ alpha : ℝ,
      1 - (volumeConductedCorr alpha) ^ 2 = ((1 - alpha ^ 2) / (1 + alpha ^ 2)) ^ 2) ∧
    (volumeConductedCorr 0 = 0 ∧ volumeConductedMI 0 = 0) ∧
    (∀ alpha : ℝ, alpha ≠ 0 → alpha ^ 2 ≠ 1 →
      0 < 1 - (volumeConductedCorr alpha) ^ 2 ∧
      1 - (volumeConductedCorr alpha) ^ 2 < 1 ∧
      0 < volumeConductedMI alpha) ∧
    (∀ a1 a2 : ℝ, 0 ≤ a1 → a1 < a2 → a2 < 1 →
      volumeConductedCorr a1 < volumeConductedCorr a2 ∧
      volumeConductedMI a1 < volumeConductedMI a2) ∧
    (∀ bInt beta : ℝ, 0 < bInt → bInt < volumeConductedMI beta →
      bInt - volumeConductedMI beta < 0 ∧
      max (0 : ℝ) ((bInt - volumeConductedMI beta) / bInt) = 0) := by
  have hDetId : ∀ alpha : ℝ,
      1 - (volumeConductedCorr alpha) ^ 2 = ((1 - alpha ^ 2) / (1 + alpha ^ 2)) ^ 2 := by
    intro alpha
    have hDen : 1 + alpha ^ 2 ≠ 0 := by positivity
    unfold volumeConductedCorr
    field_simp [hDen]
    ring
  refine ⟨hDetId, ?_, ?_, ?_, ?_⟩
  · unfold volumeConductedMI volumeConductedCorr gaussianMI2x2
    simp
  · intro alpha hNe0 hNe1
    have hDenPos : 0 < 1 + alpha ^ 2 := by positivity
    have hNumNe0 : 1 - alpha ^ 2 ≠ 0 := sub_ne_zero.mpr (Ne.symm hNe1)
    have hOneMinusPos : 0 < 1 - (volumeConductedCorr alpha) ^ 2 := by
      rw [hDetId alpha]
      exact sq_pos_of_ne_zero (div_ne_zero hNumNe0 (ne_of_gt hDenPos))
    have hRhoSqPos : 0 < (volumeConductedCorr alpha) ^ 2 := by
      unfold volumeConductedCorr
      have hRhoNe0 : (2 * alpha) / (1 + alpha ^ 2) ≠ 0 :=
        div_ne_zero (mul_ne_zero (by norm_num) hNe0) (ne_of_gt hDenPos)
      exact sq_pos_of_ne_zero hRhoNe0
    have hOneMinusLt1 : 1 - (volumeConductedCorr alpha) ^ 2 < 1 := by linarith
    have hLogNeg : Real.log (1 - (volumeConductedCorr alpha) ^ 2) < 0 :=
      Real.log_neg hOneMinusPos hOneMinusLt1
    unfold volumeConductedMI gaussianMI2x2
    exact ⟨hOneMinusPos, hOneMinusLt1, by linarith⟩
  · intro a1 a2 ha1 h12 ha2
    have hD1Pos : 0 < 1 + a1 ^ 2 := by positivity
    have hD2Pos : 0 < 1 + a2 ^ 2 := by positivity
    have hProdLt1 : a1 * a2 < 1 := by nlinarith
    have hCorrLt : volumeConductedCorr a1 < volumeConductedCorr a2 := by
      unfold volumeConductedCorr
      rw [div_lt_div_iff₀ hD1Pos hD2Pos]
      have hFactor :
          (2 * a2) * (1 + a1 ^ 2) - (2 * a1) * (1 + a2 ^ 2) =
            2 * (a2 - a1) * (1 - a1 * a2) := by ring
      have hPos : 0 < 2 * (a2 - a1) * (1 - a1 * a2) :=
        mul_pos (mul_pos (by norm_num) (sub_pos.mpr h12)) (sub_pos.mpr hProdLt1)
      linarith
    have hCorr1Nonneg : 0 ≤ volumeConductedCorr a1 := by
      unfold volumeConductedCorr
      exact div_nonneg (by linarith) (le_of_lt hD1Pos)
    have hSqLt : (volumeConductedCorr a1) ^ 2 < (volumeConductedCorr a2) ^ 2 := by
      nlinarith
    have hOneMinus2Pos : 0 < 1 - (volumeConductedCorr a2) ^ 2 := by
      rw [hDetId a2]
      have hNumPos : 0 < 1 - a2 ^ 2 := by nlinarith
      exact sq_pos_of_pos (div_pos hNumPos hD2Pos)
    have hOneMinusLt : 1 - (volumeConductedCorr a2) ^ 2 < 1 - (volumeConductedCorr a1) ^ 2 := by
      linarith
    have hLogLt : Real.log (1 - (volumeConductedCorr a2) ^ 2) <
        Real.log (1 - (volumeConductedCorr a1) ^ 2) :=
      Real.log_lt_log hOneMinus2Pos hOneMinusLt
    unfold volumeConductedMI gaussianMI2x2
    exact ⟨hCorrLt, by linarith⟩
  · intro bInt beta hbInt hExceeds
    have hNeg : bInt - volumeConductedMI beta < 0 := by linarith
    have hDivNeg : (bInt - volumeConductedMI beta) / bInt ≤ 0 :=
      div_nonpos_of_nonpos_of_nonneg (le_of_lt hNeg) (le_of_lt hbInt)
    exact ⟨hNeg, max_eq_left hDivNeg⟩

end RealHumanEEGUnityBoundaryAudit
end Vibe
