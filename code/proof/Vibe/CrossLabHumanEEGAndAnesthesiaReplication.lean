module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.Notation
public import Mathlib.LinearAlgebra.Matrix.PosDef
public import Vibe.Base.MathlibBridges
public import Vibe.Base.RealAnalysis
public import Vibe.Base.Spectral
public import Vibe.EmpiricalHumanEEGValidation
public import Vibe.EmpiricalValence
public import Vibe.MultiCohortHumanEEGAndPCI
public import Vibe.QualiaIndependence

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Cross-Lab Human EEG, Clinical Anesthesia Reversibility, and Meta-Analytic Replication

Lean `4.35.0` + Mathlib `v4.35.0` formalization reusing `Vibe.MultiCohortHumanEEGAndPCI`,
`Vibe.EmpiricalHumanEEGValidation`, `Vibe.EmpiricalValence`, `Vibe.QualiaIndependence`,
`Vibe.Base.RealAnalysis`, `Vibe.Base.Spectral`, and `Vibe.Base.MathlibBridges` to prove six
machine-checked headline theorems governing cross-lab human EEG and clinical general-anesthesia
replication:

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Formal Theorems Below, with `0 sorry`, `0 native_decide`,
  `0 unsafe`, `0 implemented_by`, `0 open Classical`):**
  1. **`Vibe.CrossLabHumanEEGAndAnesthesiaReplication.thm_cle_effective_rank_entropy_and_redundancy_collapse`**:
     Exact spectral Shannon entropy `H_eig(p)` and effective dimensionality `D_eff(p) = exp(H_eig)`
     bounds (`0 ≤ H_eig(p) ≤ log n`, `1 ≤ D_eff(p) ≤ n`), exact rank-1 redundancy collapse
     (`H_eig = 0`, `D_eff = 1`, `Phi_ID = 0`) on a single coherent mode vs isotropic maximum
     (`H_eig = log n`, `D_eff = n`, `Phi_ID = B_int`), formalizing why coherent anesthesia
     hypersynchrony can raise raw correlation while collapsing effective differentiation.
  2. **`Vibe.CrossLabHumanEEGAndAnesthesiaReplication.thm_cle_ols_projection_idempotence_and_decay_annihilation`**:
     Exact algebraic geometry of condition-blind two-exponential OLS orthogonal projection
     `P_perp = I - X (X^T X)^{-1} X^T`: proves genuine Mathlib `Matrix.PosDef` for the `2 × 2`
     Gram matrix via `Vibe.Base.MathlibBridges.posDef_fin2_real_sylvester`, exact orthogonality
     `⟨e_k, P_perp y⟩ = 0`, exact annihilation `P_perp(c_1 e_1 + c_2 e_2) = 0` of any bi-exponential
     TMS decay tail, exact idempotence `P_perp^2 = P_perp` and symmetry `P_perp^T = P_perp`, exact
     Pythagorean energy contraction `‖P_perp y‖^2 ≤ ‖y‖^2`, and condition-blind linearity.
  3. **`Vibe.CrossLabHumanEEGAndAnesthesiaReplication.thm_cle_dersimonian_laird_and_cochrane_q_nonnegativity`**:
     Exact fixed-effect precision-weighted mean shift-equivariance and weight-scale invariance,
     exact Cochrane heterogeneity nonnegativity `Q ≥ 0` and weighted least-squares optimality,
     exact `I^2 ∈ [0, 1]` bounds, strict positivity of the DerSimonian-Laird scaling denominator
     `C > 0` for `K ≥ 2`, nonnegativity `τ^2 ≥ 0`, and exact random-effects variance inflation
     `Var_FE ≤ Var_RE`.
  4. **`Vibe.CrossLabHumanEEGAndAnesthesiaReplication.thm_cle_benjamini_hochberg_fdr_and_holm_dominance`**:
     Exact finite-sample multiple-testing dominance chain `0 ≤ p_i ≤ q_BH(i) ≤ p_Holm(i) ≤ p_Bonf(i) ≤ 1`,
     exact monotonicity of both step-up BH `q_BH` and step-down Holm `p_Holm`, and exact endpoint
     identities `q_BH(m - 1) = p_{m - 1}` and `p_Holm(0) = p_Bonf(0)` for every sorted p-value vector.
  5. **`Vibe.CrossLabHumanEEGAndAnesthesiaReplication.thm_cle_three_state_reversibility_and_crosslab_stouffer_independence`**:
     Exact three-state clinical anesthesia reversibility telescoping
     `(y_loc - y_base) + (y_roc - y_loc) = y_roc - y_base`, exact recovery-ratio characterization
     (`R = 0` no recovery, `R = 1` complete return, `0 < R < 1` partial recovery), and exact
     `K = 2` independent zero-overlap cross-lab Stouffer meta-`Z` unit-variance normalization,
     Cauchy-Schwarz envelope, and homogeneous-effect `√n` optimality.
  6. **`Vibe.CrossLabHumanEEGAndAnesthesiaReplication.thm_cle_tier_c_crosslab_observational_and_prospective_boundary`**:
     Honest Tier-C epistemic separation distinguishing completed multi-lab open-access observational
     cohorts (`ds005620`, `ds004541`, `ds002721`, `ds003751`) with `overlap_count = 0` from a single
     prospective preregistered `N = 84` simultaneous TMS-EEG-plus-valence laboratory acquisition
     and the independent psychophysical bridge postulate `AxiomE`.

- **Tier B (Deterministic Pure-Rust Cross-Lab EEG & Anesthesia Engine):**
  `code/compute/physics/crosslab-human-eeg-replication-rust/` evaluating all five SHA-256-provenanced
  datasets under `note/data/eeg/` with zero external crates and zero PRNG.
- **Tier C (Explicitly Open Prospective & Ontological Boundaries):**
  Prospective preregistered `N = 84` simultaneous TMS-EEG-plus-valence trial and `AxiomE`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace CrossLabHumanEEGAndAnesthesiaReplication

open scoped Matrix

/-! ## Section 1: Spectral Effective Rank (`D_eff`), Entropy (`H_eig`), and `Phi_ID` Collapse -/

/-- Single Shannon entropy summand `-p log p` with exact `0 log 0 = 0` convention. -/
noncomputable def cleEigEntropyTerm (p : ℝ) : ℝ :=
  if p = 0 then 0 else -(p * Real.log p)

/-- Spectral Shannon entropy `H_eig(p) = -∑_i p_i log p_i` of a normalized eigenvalue spectrum. -/
noncomputable def cleEigEntropy {n : ℕ} (p : Fin n → ℝ) : ℝ :=
  ∑ i : Fin n, cleEigEntropyTerm (p i)

/-- Effective covariance dimensionality / effective rank `D_eff(p) = exp(H_eig(p))`. -/
noncomputable def cleEffRank {n : ℕ} (p : Fin n → ℝ) : ℝ :=
  Real.exp (cleEigEntropy p)

/-- Complexity-weighted boundary integration `Phi_ID = B_int * (H_eig / log n)`. -/
noncomputable def clePhiId {n : ℕ} (bInt : ℝ) (p : Fin n → ℝ) : ℝ :=
  bInt * (cleEigEntropy p / Real.log (n : ℝ))

private theorem cle_log_le_sub_one {x : ℝ} (hx : 0 < x) : Real.log x ≤ x - 1 := by
  have h := Real.add_one_le_exp (Real.log x)
  rw [Real.exp_log hx] at h
  linarith

private theorem cle_entropyTerm_nonneg {p : ℝ} (hp0 : 0 ≤ p) (hp1 : p ≤ 1) :
    0 ≤ cleEigEntropyTerm p := by
  unfold cleEigEntropyTerm
  by_cases h0 : p = 0
  · simp only [h0, ↓reduceIte]; exact le_refl 0
  · simp only [h0, ↓reduceIte]
    have hpPos : 0 < p := lt_of_le_of_ne hp0 (Ne.symm h0)
    rcases lt_or_eq_of_le hp1 with hlt | heq
    · have hLogNeg : Real.log p < 0 :=
        Vibe.Base.RealAnalysis.log_neg_of_pos_lt_one hpPos hlt
      nlinarith
    · rw [heq, Real.log_one]; norm_num

private theorem cle_entropyTerm_upper_pointwise {n : ℕ} (hn : 0 < n) {p : ℝ} (hp0 : 0 ≤ p) :
    cleEigEntropyTerm p - p * Real.log (n : ℝ) ≤ (1 : ℝ) / (n : ℝ) - p := by
  have hnPos : (0 : ℝ) < (n : ℝ) := Nat.cast_pos.mpr hn
  have hnNe : (n : ℝ) ≠ 0 := ne_of_gt hnPos
  unfold cleEigEntropyTerm
  by_cases h0 : p = 0
  · simp only [h0, ↓reduceIte, zero_mul, sub_zero]
    exact div_nonneg (by norm_num) (le_of_lt hnPos)
  · simp only [h0, ↓reduceIte]
    have hpPos : 0 < p := lt_of_le_of_ne hp0 (Ne.symm h0)
    have hpNe : p ≠ 0 := ne_of_gt hpPos
    have hArgPos : 0 < 1 / ((n : ℝ) * p) := div_pos (by norm_num) (mul_pos hnPos hpPos)
    have hLogIneq : Real.log (1 / ((n : ℝ) * p)) ≤ 1 / ((n : ℝ) * p) - 1 :=
      cle_log_le_sub_one hArgPos
    have hLogEq : Real.log (1 / ((n : ℝ) * p)) = -(Real.log (n : ℝ) + Real.log p) := by
      rw [one_div, Real.log_inv, Real.log_mul hnNe hpNe]
    have hMul := mul_le_mul_of_nonneg_left hLogIneq (le_of_lt hpPos)
    rw [hLogEq] at hMul
    have hRhs : p * (1 / ((n : ℝ) * p) - 1) = (1 : ℝ) / (n : ℝ) - p := by
      field_simp [hnNe, hpNe]
    rw [hRhs] at hMul
    linarith

/-- Headline Theorem 1 (Spectral Effective Rank `D_eff`, Entropy `H_eig`, and Redundancy Collapse):
    1. **Universal Entropy & Effective-Rank Enclosure (`n ≥ 1`):** Every normalized eigenvalue
       distribution `p : Fin n → ℝ` (`p_i ≥ 0`, `∑ p_i = 1`) obeys `0 ≤ H_eig(p) ≤ log n` and
       `1 ≤ D_eff(p) ≤ n`.
    2. **Exact Rank-1 Redundancy Collapse:** On a single coherent dominant mode `p_k = δ_{k, i0}`,
       `H_eig = 0`, `D_eff = 1`, and `Phi_ID(B_int, p) = 0` for every `B_int : ℝ` regardless of
       how large raw linear integration `B_int` grows under hypersynchrony.
    3. **Exact Isotropic Maximum:** On the uniform spectrum `p_k = 1 / n` (`n ≥ 1`),
       `H_eig = log n`, `D_eff = n`, and for `n ≥ 2`, `Phi_ID(B_int, p) = B_int`.
    4. **Complexity-Weighted `Phi_ID` Envelope (`n ≥ 2`, `B_int ≥ 0`):** `0 ≤ Phi_ID ≤ B_int`. -/
theorem thm_cle_effective_rank_entropy_and_redundancy_collapse :
    (∀ (n : ℕ) (p : Fin n → ℝ),
      0 < n → (∀ i : Fin n, 0 ≤ p i) → (∑ i : Fin n, p i) = 1 →
      0 ≤ cleEigEntropy p ∧
      cleEigEntropy p ≤ Real.log (n : ℝ) ∧
      1 ≤ cleEffRank p ∧
      cleEffRank p ≤ (n : ℝ)) ∧
    (∀ (n : ℕ) (i0 : Fin n) (bInt : ℝ),
      let pRank1 : Fin n → ℝ := fun i => if i = i0 then 1 else 0
      cleEigEntropy pRank1 = 0 ∧
      cleEffRank pRank1 = 1 ∧
      clePhiId bInt pRank1 = 0) ∧
    (∀ (n : ℕ) (bInt : ℝ),
      0 < n →
      let pUnif : Fin n → ℝ := fun _ => (1 : ℝ) / (n : ℝ)
      cleEigEntropy pUnif = Real.log (n : ℝ) ∧
      cleEffRank pUnif = (n : ℝ) ∧
      (2 ≤ n → clePhiId bInt pUnif = bInt)) ∧
    (∀ (n : ℕ) (p : Fin n → ℝ) (bInt : ℝ),
      2 ≤ n → 0 ≤ bInt → (∀ i : Fin n, 0 ≤ p i) → (∑ i : Fin n, p i) = 1 →
      0 ≤ clePhiId bInt p ∧ clePhiId bInt p ≤ bInt) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro n p hn hpNN hpSum
    have hnPos : (0 : ℝ) < (n : ℝ) := Nat.cast_pos.mpr hn
    have hnNe : (n : ℝ) ≠ 0 := ne_of_gt hnPos
    have hLe1 : ∀ i : Fin n, p i ≤ 1 := by
      intro i
      have hSingle : p i ≤ ∑ j : Fin n, p j :=
        Finset.single_le_sum (f := p) (fun j _ => hpNN j) (Finset.mem_univ i)
      linarith
    have hHnn : 0 ≤ cleEigEntropy p := by
      unfold cleEigEntropy
      exact Finset.sum_nonneg fun i _ => cle_entropyTerm_nonneg (hpNN i) (hLe1 i)
    have hHle : cleEigEntropy p ≤ Real.log (n : ℝ) := by
      have hSub :
          cleEigEntropy p - Real.log (n : ℝ) =
            ∑ i : Fin n, (cleEigEntropyTerm (p i) - p i * Real.log (n : ℝ)) := by
        unfold cleEigEntropy
        rw [Finset.sum_sub_distrib, ← Finset.sum_mul, hpSum, one_mul]
      have hSumLe :
          (∑ i : Fin n, (cleEigEntropyTerm (p i) - p i * Real.log (n : ℝ))) ≤
            ∑ i : Fin n, ((1 : ℝ) / (n : ℝ) - p i) :=
        Finset.sum_le_sum fun i _ => cle_entropyTerm_upper_pointwise hn (hpNN i)
      have hRhsZero : (∑ i : Fin n, ((1 : ℝ) / (n : ℝ) - p i)) = 0 := by
        rw [Finset.sum_sub_distrib, Finset.sum_const, Finset.card_univ, Fintype.card_fin,
          nsmul_eq_mul, hpSum]
        field_simp [hnNe]
        ring
      linarith
    have hDlo : 1 ≤ cleEffRank p := by
      unfold cleEffRank
      rw [← Real.exp_zero]
      exact Vibe.Base.RealAnalysis.exp_le_exp hHnn
    have hDhi : cleEffRank p ≤ (n : ℝ) := by
      unfold cleEffRank
      rw [← Real.exp_log hnPos]
      exact Vibe.Base.RealAnalysis.exp_le_exp hHle
    exact ⟨hHnn, hHle, hDlo, hDhi⟩
  · intro n i0 bInt pRank1
    have hH : cleEigEntropy pRank1 = 0 := by
      unfold cleEigEntropy
      refine Finset.sum_eq_zero fun i _ => ?_
      dsimp only [pRank1]
      unfold cleEigEntropyTerm
      by_cases h : i = i0
      · simp only [h, ↓reduceIte, one_ne_zero, Real.log_one, mul_zero, neg_zero]
      · simp only [h, ↓reduceIte]
    have hD : cleEffRank pRank1 = 1 := by
      unfold cleEffRank
      rw [hH, Real.exp_zero]
    have hP : clePhiId bInt pRank1 = 0 := by
      unfold clePhiId
      rw [hH, zero_div, mul_zero]
    exact ⟨hH, hD, hP⟩
  · intro n bInt hn pUnif
    have hnPos : (0 : ℝ) < (n : ℝ) := Nat.cast_pos.mpr hn
    have hnNe : (n : ℝ) ≠ 0 := ne_of_gt hnPos
    have hInvNe' : (n : ℝ)⁻¹ ≠ 0 := inv_ne_zero hnNe
    have hH : cleEigEntropy pUnif = Real.log (n : ℝ) := by
      unfold cleEigEntropy cleEigEntropyTerm
      dsimp only [pUnif]
      have hPt : ∀ _i : Fin n,
          (if (1 : ℝ) / (n : ℝ) = 0 then (0 : ℝ)
            else -((1 : ℝ) / (n : ℝ) * Real.log ((1 : ℝ) / (n : ℝ)))) =
          Real.log (n : ℝ) / (n : ℝ) := by
        intro _
        simp only [one_div, hInvNe', ↓reduceIte, Real.log_inv]
        rw [div_eq_mul_inv]
        ring
      rw [Finset.sum_congr rfl fun i _ => hPt i, Finset.sum_const, Finset.card_univ,
        Fintype.card_fin, nsmul_eq_mul]
      field_simp [hnNe]
    have hD : cleEffRank pUnif = (n : ℝ) := by
      unfold cleEffRank
      rw [hH, Real.exp_log hnPos]
    refine ⟨hH, hD, fun hn2 => ?_⟩
    have hGt1 : (1 : ℝ) < (n : ℝ) := by exact_mod_cast (by omega : 1 < n)
    have hLogPos : 0 < Real.log (n : ℝ) := Real.log_pos hGt1
    unfold clePhiId
    rw [hH, div_self (ne_of_gt hLogPos), mul_one]
  · intro n p bInt hn2 hbNN hpNN hpSum
    have hnPos : 0 < n := by omega
    have hGt1 : (1 : ℝ) < (n : ℝ) := by exact_mod_cast (by omega : 1 < n)
    have hLogPos : 0 < Real.log (n : ℝ) := Real.log_pos hGt1
    have hLe1 : ∀ i : Fin n, p i ≤ 1 := by
      intro i
      have hSingle : p i ≤ ∑ j : Fin n, p j :=
        Finset.single_le_sum (f := p) (fun j _ => hpNN j) (Finset.mem_univ i)
      linarith
    have hHnn : 0 ≤ cleEigEntropy p := by
      unfold cleEigEntropy
      exact Finset.sum_nonneg fun i _ => cle_entropyTerm_nonneg (hpNN i) (hLe1 i)
    have hnPosR : (0 : ℝ) < (n : ℝ) := Nat.cast_pos.mpr hnPos
    have hnNe : (n : ℝ) ≠ 0 := ne_of_gt hnPosR
    have hHle : cleEigEntropy p ≤ Real.log (n : ℝ) := by
      have hSub :
          cleEigEntropy p - Real.log (n : ℝ) =
            ∑ i : Fin n, (cleEigEntropyTerm (p i) - p i * Real.log (n : ℝ)) := by
        unfold cleEigEntropy
        rw [Finset.sum_sub_distrib, ← Finset.sum_mul, hpSum, one_mul]
      have hSumLe := Finset.sum_le_sum fun i (_ : i ∈ Finset.univ) =>
        cle_entropyTerm_upper_pointwise hnPos (hpNN i)
      have hRhsZero : (∑ i : Fin n, ((1 : ℝ) / (n : ℝ) - p i)) = 0 := by
        rw [Finset.sum_sub_distrib, Finset.sum_const, Finset.card_univ, Fintype.card_fin,
          nsmul_eq_mul, hpSum]
        field_simp [hnNe]
        ring
      linarith
    unfold clePhiId
    have hFracNN : 0 ≤ cleEigEntropy p / Real.log (n : ℝ) :=
      div_nonneg hHnn (le_of_lt hLogPos)
    have hFracLe1 : cleEigEntropy p / Real.log (n : ℝ) ≤ 1 :=
      (div_le_iff₀ hLogPos).mpr (by linarith)
    refine ⟨mul_nonneg hbNN hFracNN, ?_⟩
    have hMul := mul_le_mul_of_nonneg_left hFracLe1 hbNN
    linarith


/-! ## Section 2: Deterministic Condition-Blind Bi-Exponential OLS Orthogonal Projection (`P_perp`) -/

/-- Euclidean inner product on `Fin T → ℝ`. -/
def cleDot {T : ℕ} (u v : Fin T → ℝ) : ℝ :=
  ∑ t : Fin T, u t * v t

/-- Exact `2 × 2` temporal decay basis Gram matrix `G = X^T X`. -/
def cleGramMat {T : ℕ} (e1 e2 : Fin T → ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  !![cleDot e1 e1, cleDot e1 e2; cleDot e1 e2, cleDot e2 e2]

/-- Determinant `det(X^T X) = g11 * g22 - g12^2`. -/
def cleGramDet {T : ℕ} (e1 e2 : Fin T → ℝ) : ℝ :=
  cleDot e1 e1 * cleDot e2 e2 - cleDot e1 e2 ^ 2

/-- First OLS decay amplitude `a_1(y)` from `(X^T X)^{-1} X^T y`. -/
noncomputable def cleOlsA1 {T : ℕ} (e1 e2 y : Fin T → ℝ) : ℝ :=
  (cleDot e2 e2 * cleDot e1 y - cleDot e1 e2 * cleDot e2 y) / cleGramDet e1 e2

/-- Second OLS decay amplitude `a_2(y)` from `(X^T X)^{-1} X^T y`. -/
noncomputable def cleOlsA2 {T : ℕ} (e1 e2 y : Fin T → ℝ) : ℝ :=
  (-cleDot e1 e2 * cleDot e1 y + cleDot e1 e1 * cleDot e2 y) / cleGramDet e1 e2

/-- Orthogonal least-squares decay-removed residual `P_perp(y) = y - a_1(y) e_1 - a_2(y) e_2`. -/
noncomputable def cleProjPerp {T : ℕ} (e1 e2 y : Fin T → ℝ) : Fin T → ℝ :=
  fun t => y t - cleOlsA1 e1 e2 y * e1 t - cleOlsA2 e1 e2 y * e2 t

/-- Explicit `T × T` orthogonal projection matrix `P_perp = I - X (X^T X)^{-1} X^T`. -/
noncomputable def cleProjMat {T : ℕ} (e1 e2 : Fin T → ℝ) : Matrix (Fin T) (Fin T) ℝ :=
  fun i j =>
    (if i = j then 1 else 0) -
      (cleDot e2 e2 * e1 i * e1 j - cleDot e1 e2 * e1 i * e2 j -
        cleDot e1 e2 * e2 i * e1 j + cleDot e1 e1 * e2 i * e2 j) / cleGramDet e1 e2

private theorem cle_dot_comm {T : ℕ} (u v : Fin T → ℝ) : cleDot u v = cleDot v u := by
  unfold cleDot
  exact Finset.sum_congr rfl fun t _ => mul_comm _ _

private theorem cle_dot_add_right {T : ℕ} (u v w : Fin T → ℝ) :
    cleDot u (fun t => v t + w t) = cleDot u v + cleDot u w := by
  unfold cleDot
  rw [← Finset.sum_add_distrib]
  exact Finset.sum_congr rfl fun t _ => by ring

private theorem cle_dot_sub_right {T : ℕ} (u v w : Fin T → ℝ) :
    cleDot u (fun t => v t - w t) = cleDot u v - cleDot u w := by
  unfold cleDot
  rw [← Finset.sum_sub_distrib]
  exact Finset.sum_congr rfl fun t _ => by ring

private theorem cle_dot_smul_right {T : ℕ} (u v : Fin T → ℝ) (c : ℝ) :
    cleDot u (fun t => c * v t) = c * cleDot u v := by
  unfold cleDot
  rw [Finset.mul_sum]
  exact Finset.sum_congr rfl fun t _ => by ring

private theorem cle_dot_self_nonneg {T : ℕ} (u : Fin T → ℝ) : 0 ≤ cleDot u u := by
  unfold cleDot
  exact Finset.sum_nonneg fun t _ => mul_self_nonneg (u t)

private theorem cle_projPerp_orth {T : ℕ} (e1 e2 y : Fin T → ℝ)
    (hDet : cleGramDet e1 e2 ≠ 0) :
    cleDot e1 (cleProjPerp e1 e2 y) = 0 ∧ cleDot e2 (cleProjPerp e1 e2 y) = 0 := by
  have h1 :
      cleDot e1 (cleProjPerp e1 e2 y) =
        cleDot e1 y - cleOlsA1 e1 e2 y * cleDot e1 e1 - cleOlsA2 e1 e2 y * cleDot e1 e2 := by
    unfold cleProjPerp
    rw [cle_dot_sub_right, cle_dot_sub_right, cle_dot_smul_right, cle_dot_smul_right]
  have h2 :
      cleDot e2 (cleProjPerp e1 e2 y) =
        cleDot e2 y - cleOlsA1 e1 e2 y * cleDot e1 e2 - cleOlsA2 e1 e2 y * cleDot e2 e2 := by
    unfold cleProjPerp
    rw [cle_dot_sub_right, cle_dot_sub_right, cle_dot_smul_right, cle_dot_smul_right,
      cle_dot_comm e2 e1]
  refine ⟨?_, ?_⟩
  · rw [h1]
    unfold cleOlsA1 cleOlsA2
    have hDetDef : cleGramDet e1 e2 = cleDot e1 e1 * cleDot e2 e2 - cleDot e1 e2 ^ 2 := rfl
    field_simp [hDet]
    rw [hDetDef]
    ring
  · rw [h2]
    unfold cleOlsA1 cleOlsA2
    have hDetDef : cleGramDet e1 e2 = cleDot e1 e1 * cleDot e2 e2 - cleDot e1 e2 ^ 2 := rfl
    field_simp [hDet]
    rw [hDetDef]
    ring

private theorem cle_projMat_mulVec_eq {T : ℕ} (e1 e2 y : Fin T → ℝ) :
    (cleProjMat e1 e2).mulVec y = cleProjPerp e1 e2 y := by
  funext i
  change (∑ j : Fin T, cleProjMat e1 e2 i j * y j) = cleProjPerp e1 e2 y i
  have h1 : ∀ j : Fin T,
      cleProjMat e1 e2 i j * y j =
        (if i = j then y j else 0) -
          ((cleDot e2 e2 * e1 i - cleDot e1 e2 * e2 i) * (e1 j * y j) +
           (-cleDot e1 e2 * e1 i + cleDot e1 e1 * e2 i) * (e2 j * y j)) / cleGramDet e1 e2 := by
    intro j
    unfold cleProjMat
    by_cases h : i = j
    · simp only [h, ↓reduceIte]; ring
    · simp only [h, ↓reduceIte]; ring
  rw [Finset.sum_congr rfl fun j _ => h1 j, Finset.sum_sub_distrib]
  have hSumDiv :
      (∑ j : Fin T,
        ((cleDot e2 e2 * e1 i - cleDot e1 e2 * e2 i) * (e1 j * y j) +
         (-cleDot e1 e2 * e1 i + cleDot e1 e1 * e2 i) * (e2 j * y j)) / cleGramDet e1 e2) =
      ((cleDot e2 e2 * e1 i - cleDot e1 e2 * e2 i) * cleDot e1 y +
       (-cleDot e1 e2 * e1 i + cleDot e1 e1 * e2 i) * cleDot e2 y) / cleGramDet e1 e2 := by
    simp_rw [div_eq_mul_inv]
    rw [← Finset.sum_mul, Finset.sum_add_distrib, ← Finset.mul_sum, ← Finset.mul_sum]
    rfl
  rw [hSumDiv]
  have hId : (∑ j : Fin T, if i = j then y j else 0) = y i := by
    rw [Finset.sum_eq_single i]
    · simp only [↓reduceIte]
    · intro j _ hji; simp only [Ne.symm hji, ↓reduceIte]
    · intro hi; exact absurd (Finset.mem_univ i) hi
  rw [hId]
  unfold cleProjPerp cleOlsA1 cleOlsA2
  ring

/-- Headline Theorem 2 (Deterministic Condition-Blind Bi-Exponential OLS Projection):
    For any linearly independent decay basis `e_1, e_2 : Fin T → ℝ` (`0 < g_11`, `0 < det G`):
    1. **Genuine Mathlib `Matrix.PosDef`:** The `2 × 2` Gram matrix `X^T X` is positive definite
       via `Vibe.Base.MathlibBridges.posDef_fin2_real_sylvester`.
    2. **Exact Orthogonality & Decay Annihilation:** `⟨e_1, P_perp y⟩ = 0`, `⟨e_2, P_perp y⟩ = 0`,
       and `P_perp (c_1 e_1 + c_2 e_2) = 0` identically for every decay amplitude pair `(c_1, c_2)`.
    3. **Exact Symmetry, Matrix Action, & Idempotence:** `P_perp^T = P_perp`,
       `P_perp.mulVec y = cleProjPerp y`, `P_perp (P_perp y) = P_perp y`, and
       `P_perp * P_perp = P_perp`.
    4. **Exact Pythagorean Energy Contraction & Condition-Blind Linearity:**
       `‖y‖^2 = ‖P_perp y‖^2 + ‖y - P_perp y‖^2`, `‖P_perp y‖^2 ≤ ‖y‖^2`, and
       `P_perp (α y + β z) = α P_perp y + β P_perp z`. -/
theorem thm_cle_ols_projection_idempotence_and_decay_annihilation :
    ∀ (T : ℕ) (e1 e2 : Fin T → ℝ),
      0 < cleDot e1 e1 → 0 < cleGramDet e1 e2 →
      (cleGramMat e1 e2).PosDef ∧
      (cleProjMat e1 e2)ᵀ = cleProjMat e1 e2 ∧
      cleProjMat e1 e2 * cleProjMat e1 e2 = cleProjMat e1 e2 ∧
      (∀ (y : Fin T → ℝ),
        cleDot e1 (cleProjPerp e1 e2 y) = 0 ∧
        cleDot e2 (cleProjPerp e1 e2 y) = 0 ∧
        cleProjPerp e1 e2 (cleProjPerp e1 e2 y) = cleProjPerp e1 e2 y ∧
        cleDot y y =
          cleDot (cleProjPerp e1 e2 y) (cleProjPerp e1 e2 y) +
          cleDot (fun t => y t - cleProjPerp e1 e2 y t)
            (fun t => y t - cleProjPerp e1 e2 y t) ∧
        cleDot (cleProjPerp e1 e2 y) (cleProjPerp e1 e2 y) ≤ cleDot y y) ∧
      (∀ (c1 c2 : ℝ),
        cleProjPerp e1 e2 (fun t => c1 * e1 t + c2 * e2 t) = fun _ => 0) ∧
      (∀ (α β : ℝ) (y z : Fin T → ℝ),
        cleProjPerp e1 e2 (fun t => α * y t + β * z t) =
          fun t => α * cleProjPerp e1 e2 y t + β * cleProjPerp e1 e2 z t) := by
  intro T e1 e2 hg11 hDetPos
  have hDetNe : cleGramDet e1 e2 ≠ 0 := ne_of_gt hDetPos
  have hPosDef : (cleGramMat e1 e2).PosDef := by
    refine Vibe.Base.MathlibBridges.posDef_fin2_real_sylvester (cleGramMat e1 e2) ?_ ?_ ?_
    · simp [cleGramMat]
    · simpa [cleGramMat] using hg11
    · unfold cleGramDet at hDetPos
      simp [cleGramMat]
      nlinarith
  have hSym : (cleProjMat e1 e2)ᵀ = cleProjMat e1 e2 := by
    ext i j
    simp only [Matrix.transpose_apply, cleProjMat]
    by_cases h : i = j
    · subst h; simp
    · have hji : j ≠ i := Ne.symm h
      simp only [h, hji, ↓reduceIte]
      ring
  have hIdemVec : ∀ y : Fin T → ℝ, cleProjPerp e1 e2 (cleProjPerp e1 e2 y) = cleProjPerp e1 e2 y := by
    intro y
    have hO := cle_projPerp_orth e1 e2 y hDetNe
    funext t
    change cleProjPerp e1 e2 y t -
        cleOlsA1 e1 e2 (cleProjPerp e1 e2 y) * e1 t -
        cleOlsA2 e1 e2 (cleProjPerp e1 e2 y) * e2 t =
      cleProjPerp e1 e2 y t
    unfold cleOlsA1 cleOlsA2
    rw [hO.1, hO.2]
    ring
  have hIdemMat : cleProjMat e1 e2 * cleProjMat e1 e2 = cleProjMat e1 e2 := by
    ext i j
    have hUnit : ∀ k : Fin T,
        ((cleProjMat e1 e2 * cleProjMat e1 e2).mulVec (fun r => if r = j then 1 else 0)) k =
          ((cleProjMat e1 e2).mulVec (fun r => if r = j then 1 else 0)) k := by
      intro k
      rw [← Matrix.mulVec_mulVec, cle_projMat_mulVec_eq, cle_projMat_mulVec_eq, hIdemVec]
    have hEval : ∀ (M : Matrix (Fin T) (Fin T) ℝ),
        M.mulVec (fun r => if r = j then 1 else 0) i = M i j := by
      intro M
      change (∑ r : Fin T, M i r * (if r = j then (1 : ℝ) else 0)) = M i j
      rw [Finset.sum_eq_single j]
      · simp only [↓reduceIte, mul_one]
      · intro r _ hrj; simp only [hrj, ↓reduceIte, mul_zero]
      · intro hj; exact absurd (Finset.mem_univ j) hj
    have hEq := hUnit i
    rw [hEval (cleProjMat e1 e2 * cleProjMat e1 e2), hEval (cleProjMat e1 e2)] at hEq
    exact hEq
  refine ⟨hPosDef, hSym, hIdemMat, ?_, ?_, ?_⟩
  · intro y
    have hO := cle_projPerp_orth e1 e2 y hDetNe
    have hPyth :
        cleDot y y =
          cleDot (cleProjPerp e1 e2 y) (cleProjPerp e1 e2 y) +
          cleDot (fun t => y t - cleProjPerp e1 e2 y t)
            (fun t => y t - cleProjPerp e1 e2 y t) := by
      have hCross :
          cleDot (cleProjPerp e1 e2 y) (fun t => y t - cleProjPerp e1 e2 y t) = 0 := by
        have hDiff : ∀ t : Fin T,
            y t - cleProjPerp e1 e2 y t =
              cleOlsA1 e1 e2 y * e1 t + cleOlsA2 e1 e2 y * e2 t := by
          intro t; unfold cleProjPerp; ring
        have hEq :
            cleDot (cleProjPerp e1 e2 y) (fun t => y t - cleProjPerp e1 e2 y t) =
              cleDot (cleProjPerp e1 e2 y)
                (fun t => cleOlsA1 e1 e2 y * e1 t + cleOlsA2 e1 e2 y * e2 t) := by
          unfold cleDot
          exact Finset.sum_congr rfl fun t _ => by dsimp only; rw [hDiff t]
        rw [hEq, cle_dot_add_right, cle_dot_smul_right, cle_dot_smul_right,
          cle_dot_comm _ e1, cle_dot_comm _ e2, hO.1, hO.2]
        ring
      have hExp :
          cleDot y y =
            cleDot (cleProjPerp e1 e2 y) (cleProjPerp e1 e2 y) +
            2 * cleDot (cleProjPerp e1 e2 y) (fun t => y t - cleProjPerp e1 e2 y t) +
            cleDot (fun t => y t - cleProjPerp e1 e2 y t)
              (fun t => y t - cleProjPerp e1 e2 y t) := by
        unfold cleDot
        rw [Finset.mul_sum, ← Finset.sum_add_distrib, ← Finset.sum_add_distrib]
        exact Finset.sum_congr rfl fun t _ => by ring
      linarith
    have hFitNN : 0 ≤ cleDot (fun t => y t - cleProjPerp e1 e2 y t)
        (fun t => y t - cleProjPerp e1 e2 y t) := cle_dot_self_nonneg _
    exact ⟨hO.1, hO.2, hIdemVec y, hPyth, by linarith⟩
  · intro c1 c2
    funext t
    unfold cleProjPerp cleOlsA1 cleOlsA2
    rw [cle_dot_add_right, cle_dot_add_right, cle_dot_smul_right, cle_dot_smul_right,
      cle_dot_smul_right, cle_dot_smul_right, cle_dot_comm e2 e1]
    have hDetDef : cleGramDet e1 e2 = cleDot e1 e1 * cleDot e2 e2 - cleDot e1 e2 ^ 2 := rfl
    field_simp [hDetNe]
    rw [hDetDef]
    ring
  · intro α β y z
    funext t
    unfold cleProjPerp cleOlsA1 cleOlsA2
    rw [cle_dot_add_right, cle_dot_add_right, cle_dot_smul_right, cle_dot_smul_right,
      cle_dot_smul_right, cle_dot_smul_right]
    ring


/-! ## Section 3: Fixed-Effect & DerSimonian-Laird Random-Effects Meta-Analysis (`Q`, `I^2`, `τ^2`) -/

/-- Precision-weighted fixed-effect pooled mean `y_FE = (∑ w_i y_i) / (∑ w_i)`. -/
noncomputable def cleFeMean {K : ℕ} (w y : Fin K → ℝ) : ℝ :=
  (∑ i : Fin K, w i * y i) / (∑ i : Fin K, w i)

/-- Cochrane's heterogeneity statistic `Q = ∑ w_i (y_i - y_FE)^2`. -/
noncomputable def cleCochraneQ {K : ℕ} (w y : Fin K → ℝ) : ℝ :=
  ∑ i : Fin K, w i * (y i - cleFeMean w y) ^ 2

/-- Heterogeneity fraction `I^2 = max(0, (Q - (K - 1)) / Q)` (zero when `Q ≤ 0`). -/
noncomputable def cleISq (K : ℕ) (w y : Fin K → ℝ) : ℝ :=
  if cleCochraneQ w y ≤ 0 then 0
  else max 0 ((cleCochraneQ w y - ((K : ℝ) - 1)) / cleCochraneQ w y)

/-- DerSimonian-Laird scaling denominator `C = (∑ w_i) - (∑ w_i^2) / (∑ w_i)`. -/
noncomputable def cleDlDenom {K : ℕ} (w : Fin K → ℝ) : ℝ :=
  (∑ i : Fin K, w i) - (∑ i : Fin K, w i ^ 2) / (∑ i : Fin K, w i)

/-- DerSimonian-Laird between-study variance estimator `τ^2 = max(0, (Q - (K - 1)) / C)`. -/
noncomputable def cleDlTauSq (K : ℕ) (w y : Fin K → ℝ) : ℝ :=
  max 0 ((cleCochraneQ w y - ((K : ℝ) - 1)) / cleDlDenom w)

/-- Random-effects inverse-variance weight `w_i^* = 1 / (1 / w_i + τ^2)`. -/
noncomputable def cleReWeight (K : ℕ) (w y : Fin K → ℝ) (i : Fin K) : ℝ :=
  1 / (1 / w i + cleDlTauSq K w y)

private theorem cle_sum_w_sq_lt_sq_sum {K : ℕ} (hK : 2 ≤ K) (w : Fin K → ℝ)
    (hw : ∀ i : Fin K, 0 < w i) :
    (∑ i : Fin K, w i ^ 2) < (∑ i : Fin K, w i) ^ 2 := by
  have hExpand :
      (∑ i : Fin K, w i) ^ 2 - ∑ i : Fin K, w i ^ 2 =
        ∑ i : Fin K, ∑ j : Fin K, if i = j then (0 : ℝ) else w i * w j := by
    have hProd :
        (∑ i : Fin K, w i) ^ 2 = ∑ i : Fin K, ∑ j : Fin K, w i * w j := by
      rw [sq, Finset.sum_mul]
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [Finset.mul_sum]
    have hDiag :
        (∑ i : Fin K, w i ^ 2) = ∑ i : Fin K, ∑ j : Fin K, if i = j then w i * w j else 0 := by
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [Finset.sum_eq_single i]
      · simp only [↓reduceIte, sq]
      · intro j _ hji; simp only [Ne.symm hji, ↓reduceIte]
      · intro hi; exact absurd (Finset.mem_univ i) hi
    rw [hProd, hDiag, ← Finset.sum_sub_distrib]
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [← Finset.sum_sub_distrib]
    refine Finset.sum_congr rfl fun j _ => ?_
    by_cases h : i = j
    · simp only [h, ↓reduceIte, sub_self]
    · simp only [h, ↓reduceIte, sub_zero]
  let i0 : Fin K := ⟨0, by omega⟩
  let i1 : Fin K := ⟨1, by omega⟩
  have hNe : i0 ≠ i1 := by
    intro h
    have hVal : i0.val = i1.val := congrArg Fin.val h
    change (0 : ℕ) = 1 at hVal
    omega
  have hAllNN : ∀ i j : Fin K, 0 ≤ (if i = j then (0 : ℝ) else w i * w j) := by
    intro i j
    by_cases h : i = j
    · simp only [h, ↓reduceIte]; exact le_refl 0
    · simp only [h, ↓reduceIte]; exact le_of_lt (mul_pos (hw i) (hw j))
  have hInnerGe :
      w i0 * w i1 ≤ ∑ j : Fin K, (if i0 = j then (0 : ℝ) else w i0 * w j) := by
    have hS := Finset.single_le_sum (f := fun j => if i0 = j then (0 : ℝ) else w i0 * w j)
      (fun j _ => hAllNN i0 j) (Finset.mem_univ i1)
    simpa only [hNe, ↓reduceIte] using hS
  have hOuterGe :
      (∑ j : Fin K, if i0 = j then (0 : ℝ) else w i0 * w j) ≤
        ∑ i : Fin K, ∑ j : Fin K, if i = j then (0 : ℝ) else w i * w j :=
    Finset.single_le_sum (fun i _ => Finset.sum_nonneg fun j _ => hAllNN i j) (Finset.mem_univ i0)
  have hPosTerm : 0 < w i0 * w i1 := mul_pos (hw i0) (hw i1)
  linarith

/-- Headline Theorem 3 (DerSimonian-Laird Random-Effects & Cochrane `Q` / `I^2` Calibration):
    For every `K ≥ 2` and strictly positive precision weights `w_i > 0`:
    1. **Fixed-Effect Invariances:** `y_FE(y + c) = y_FE(y) + c` and `y_FE(α w, y) = y_FE(w, y)`
       for every `α > 0`.
    2. **Cochrane `Q` Nonnegativity & Optimality:** `0 ≤ Q`, `Q = 0` on constant effects `y_i = μ`,
       and `∑ w_i (y_i - μ)^2 = Q + (∑ w_i) (y_FE - μ)^2` for every `μ : ℝ`.
    3. **Heterogeneity `I^2` Bounds:** `0 ≤ I^2 ≤ 1`.
    4. **DerSimonian-Laird Positivity & Random-Effects Variance Inflation:** `0 < C`, `0 ≤ τ^2`,
       `0 < w_i^* ≤ w_i`, and `1 / (∑ w_i) ≤ 1 / (∑ w_i^*)` (`Var_FE ≤ Var_RE`). -/
theorem thm_cle_dersimonian_laird_and_cochrane_q_nonnegativity :
    ∀ (K : ℕ) (w y : Fin K → ℝ),
      2 ≤ K → (∀ i : Fin K, 0 < w i) →
      (∀ c : ℝ, cleFeMean w (fun i => y i + c) = cleFeMean w y + c) ∧
      (∀ α : ℝ, 0 < α → cleFeMean (fun i => α * w i) y = cleFeMean w y) ∧
      0 ≤ cleCochraneQ w y ∧
      (∀ μ : ℝ, cleCochraneQ w (fun _ => μ) = 0 ∧
        (∑ i : Fin K, w i * (y i - μ) ^ 2) =
          cleCochraneQ w y + (∑ i : Fin K, w i) * (cleFeMean w y - μ) ^ 2) ∧
      (0 ≤ cleISq K w y ∧ cleISq K w y ≤ 1) ∧
      0 < cleDlDenom w ∧
      0 ≤ cleDlTauSq K w y ∧
      (∀ i : Fin K, 0 < cleReWeight K w y i ∧ cleReWeight K w y i ≤ w i) ∧
      1 / (∑ i : Fin K, w i) ≤ 1 / (∑ i : Fin K, cleReWeight K w y i) := by
  intro K w y hK hw
  have i0 : Fin K := ⟨0, by omega⟩
  have hSumWPos : 0 < ∑ i : Fin K, w i :=
    lt_of_lt_of_le (hw i0)
      (Finset.single_le_sum (fun i _ => le_of_lt (hw i)) (Finset.mem_univ i0))
  have hSumWNe : (∑ i : Fin K, w i) ≠ 0 := ne_of_gt hSumWPos
  have hShift : ∀ c : ℝ, cleFeMean w (fun i => y i + c) = cleFeMean w y + c := by
    intro c
    unfold cleFeMean
    have hNum :
        (∑ i : Fin K, w i * (y i + c)) = (∑ i : Fin K, w i * y i) + c * (∑ i : Fin K, w i) := by
      have hPt : ∀ i : Fin K, w i * (y i + c) = w i * y i + c * w i := fun i => by ring
      rw [Finset.sum_congr rfl fun i _ => hPt i, Finset.sum_add_distrib, ← Finset.mul_sum]
    rw [hNum]
    field_simp [hSumWNe]
  have hScale : ∀ α : ℝ, 0 < α → cleFeMean (fun i => α * w i) y = cleFeMean w y := by
    intro α hα
    unfold cleFeMean
    have hNum : (∑ i : Fin K, α * w i * y i) = α * ∑ i : Fin K, w i * y i := by
      rw [Finset.mul_sum]
      exact Finset.sum_congr rfl fun i _ => by ring
    have hDen : (∑ i : Fin K, α * w i) = α * ∑ i : Fin K, w i := (Finset.mul_sum ..).symm
    rw [hNum, hDen]
    have hαNe : α ≠ 0 := ne_of_gt hα
    field_simp [hαNe, hSumWNe]
  have hQnn : 0 ≤ cleCochraneQ w y := by
    unfold cleCochraneQ
    exact Finset.sum_nonneg fun i _ => mul_nonneg (le_of_lt (hw i)) (sq_nonneg _)
  have hOpt : ∀ μ : ℝ, cleCochraneQ w (fun _ => μ) = 0 ∧
      (∑ i : Fin K, w i * (y i - μ) ^ 2) =
        cleCochraneQ w y + (∑ i : Fin K, w i) * (cleFeMean w y - μ) ^ 2 := by
    intro μ
    have hFeConst : cleFeMean w (fun _ => μ) = μ := by
      unfold cleFeMean
      rw [← Finset.sum_mul]
      field_simp [hSumWNe]
    have hQ0 : cleCochraneQ w (fun _ => μ) = 0 := by
      unfold cleCochraneQ
      rw [hFeConst]
      exact Finset.sum_eq_zero fun i _ => by ring
    have hCross : (∑ i : Fin K, w i * (y i - cleFeMean w y)) = 0 := by
      have hPt : ∀ i : Fin K, w i * (y i - cleFeMean w y) = w i * y i - cleFeMean w y * w i :=
        fun i => by ring
      rw [Finset.sum_congr rfl fun i _ => hPt i, Finset.sum_sub_distrib, ← Finset.mul_sum]
      unfold cleFeMean
      field_simp [hSumWNe]
      ring
    have hDecomp :
        (∑ i : Fin K, w i * (y i - μ) ^ 2) =
          cleCochraneQ w y + 2 * (cleFeMean w y - μ) * (∑ i : Fin K, w i * (y i - cleFeMean w y)) +
            (∑ i : Fin K, w i) * (cleFeMean w y - μ) ^ 2 := by
      unfold cleCochraneQ
      rw [Finset.mul_sum, Finset.sum_mul, ← Finset.sum_add_distrib, ← Finset.sum_add_distrib]
      exact Finset.sum_congr rfl fun i _ => by ring
    exact ⟨hQ0, by rw [hCross] at hDecomp; linarith⟩
  have hISq : 0 ≤ cleISq K w y ∧ cleISq K w y ≤ 1 := by
    unfold cleISq
    by_cases hQle : cleCochraneQ w y ≤ 0
    · simp only [hQle, ↓reduceIte]; exact ⟨le_refl 0, by norm_num⟩
    · simp only [hQle, ↓reduceIte]
      have hQpos : 0 < cleCochraneQ w y := lt_of_not_ge hQle
      have hK1 : (0 : ℝ) ≤ (K : ℝ) - 1 := by
        have hK2 : (2 : ℝ) ≤ (K : ℝ) := by exact_mod_cast hK
        linarith
      refine ⟨le_max_left _ _, max_le (by norm_num) ?_⟩
      rw [div_le_iff₀ hQpos]
      linarith
  have hCPos : 0 < cleDlDenom w := by
    unfold cleDlDenom
    have hSqLt := cle_sum_w_sq_lt_sq_sum hK w hw
    have hDivLt : (∑ i : Fin K, w i ^ 2) / (∑ i : Fin K, w i) < ∑ i : Fin K, w i := by
      rw [div_lt_iff₀ hSumWPos, ← sq]
      exact hSqLt
    linarith
  have hTauNN : 0 ≤ cleDlTauSq K w y := le_max_left _ _
  have hReBounds : ∀ i : Fin K, 0 < cleReWeight K w y i ∧ cleReWeight K w y i ≤ w i := by
    intro i
    have hwi : 0 < w i := hw i
    have hwiNe : w i ≠ 0 := ne_of_gt hwi
    have hInvPos : 0 < 1 / w i := div_pos (by norm_num) hwi
    have hDenPos : 0 < 1 / w i + cleDlTauSq K w y := by linarith
    unfold cleReWeight
    refine ⟨div_pos (by norm_num) hDenPos, ?_⟩
    rw [div_le_iff₀ hDenPos]
    have hEq : w i * (1 / w i + cleDlTauSq K w y) = 1 + w i * cleDlTauSq K w y := by
      field_simp [hwiNe]
    rw [hEq]
    nlinarith
  have hSumRePos : 0 < ∑ i : Fin K, cleReWeight K w y i :=
    lt_of_lt_of_le (hReBounds i0).1
      (Finset.single_le_sum (fun i _ => le_of_lt (hReBounds i).1) (Finset.mem_univ i0))
  have hSumReLe : (∑ i : Fin K, cleReWeight K w y i) ≤ ∑ i : Fin K, w i :=
    Finset.sum_le_sum fun i _ => (hReBounds i).2
  have hVarInf : 1 / (∑ i : Fin K, w i) ≤ 1 / (∑ i : Fin K, cleReWeight K w y i) := by
    have hStep :
        (1 / (∑ i : Fin K, w i)) * (∑ i : Fin K, cleReWeight K w y i) ≤
          (1 / (∑ i : Fin K, w i)) * (∑ i : Fin K, w i) :=
      mul_le_mul_of_nonneg_left hSumReLe (div_nonneg (by norm_num) (le_of_lt hSumWPos))
    have hCancel : (1 / (∑ i : Fin K, w i)) * (∑ i : Fin K, w i) = 1 := by
      field_simp [hSumWNe]
    rw [hCancel] at hStep
    exact (le_div_iff₀ hSumRePos).mpr hStep
  exact ⟨hShift, hScale, hQnn, hOpt, hISq, hCPos, hTauNN, hReBounds, hVarInf⟩


/-! ## Section 4: Exact Step-Up Benjamini-Hochberg FDR & Step-Down Holm-Bonferroni Dominance -/

/-- Recursive suffix minimum clamped at `1`: `min(1, min_{0 ≤ r ≤ k} f (a + r))`. -/
noncomputable def cleBhAux (f : ℕ → ℝ) (a : ℕ) : ℕ → ℝ
  | 0 => min 1 (f a)
  | k + 1 => min (f a) (cleBhAux f (a + 1) k)

/-- Recursive prefix maximum clamped at `1`: `max_{0 ≤ r ≤ k} min(1, f r)`. -/
noncomputable def cleHolmAux (f : ℕ → ℝ) : ℕ → ℝ
  | 0 => min 1 (f 0)
  | k + 1 => max (cleHolmAux f k) (min 1 (f (k + 1)))

/-- Exact Benjamini-Hochberg step-up adjusted q-value `q_BH(i)` for a sorted p-value sequence. -/
noncomputable def cleBhQ {m : ℕ} (p : Fin m → ℝ) (i : Fin m) : ℝ :=
  cleBhAux
    (fun j => if h : j < m then ((m : ℝ) / ((j + 1 : ℕ) : ℝ)) * p ⟨j, h⟩ else 1)
    i.val (m - 1 - i.val)

/-- Exact Holm-Bonferroni step-down adjusted p-value `p_Holm(i)` for a sorted p-value sequence. -/
noncomputable def cleHolmP {m : ℕ} (p : Fin m → ℝ) (i : Fin m) : ℝ :=
  cleHolmAux
    (fun j => if h : j < m then (((m - j : ℕ) : ℝ)) * p ⟨j, h⟩ else 0)
    i.val

/-- Exact Bonferroni adjusted p-value `p_Bonf(i) = min(1, m * p_i)`. -/
noncomputable def cleBonfP {m : ℕ} (p : Fin m → ℝ) (i : Fin m) : ℝ :=
  min 1 ((m : ℝ) * p i)

private theorem cle_bhAux_le_one (f : ℕ → ℝ) : ∀ (k a : ℕ), cleBhAux f a k ≤ 1
  | 0, _a => min_le_left _ _
  | k + 1, a => le_trans (min_le_right _ _) (cle_bhAux_le_one f k (a + 1))

private theorem cle_bhAux_le_at (f : ℕ → ℝ) :
    ∀ (k a r : ℕ), r ≤ k → cleBhAux f a k ≤ min 1 (f (a + r))
  | 0, a, r, hr => by
      have hr0 : r = 0 := by omega
      subst hr0
      simp only [Nat.add_zero, cleBhAux, le_refl]
  | k + 1, a, 0, _ => by
      simp only [Nat.add_zero, cleBhAux]
      exact le_min (le_trans (min_le_right _ _) (cle_bhAux_le_one f k (a + 1))) (min_le_left _ _)
  | k + 1, a, r + 1, hr => by
      unfold cleBhAux
      have hShift : a + (r + 1) = a + 1 + r := by omega
      rw [hShift]
      exact le_trans (min_le_right _ _) (cle_bhAux_le_at f k (a + 1) r (by omega))

private theorem cle_le_bhAux (f : ℕ → ℝ) (B : ℝ) (hB1 : B ≤ 1) :
    ∀ (k a : ℕ), (∀ r : ℕ, r ≤ k → B ≤ f (a + r)) → B ≤ cleBhAux f a k
  | 0, a, hf => by
      unfold cleBhAux
      exact le_min hB1 (by simpa using hf 0 (le_refl 0))
  | k + 1, a, hf => by
      unfold cleBhAux
      refine le_min (by simpa using hf 0 (Nat.zero_le _)) ?_
      refine cle_le_bhAux f B hB1 k (a + 1) fun r hr => ?_
      have hShift : a + 1 + r = a + (r + 1) := by omega
      rw [hShift]
      exact hf (r + 1) (by omega)

private theorem cle_holmAux_ge_at (f : ℕ → ℝ) :
    ∀ (k r : ℕ), r ≤ k → min 1 (f r) ≤ cleHolmAux f k
  | 0, r, hr => by
      have hr0 : r = 0 := by omega
      subst hr0
      exact le_refl _
  | k + 1, r, hr => by
      unfold cleHolmAux
      rcases Nat.lt_or_eq_of_le hr with hlt | heq
      · exact le_trans (cle_holmAux_ge_at f k r (by omega)) (le_max_left _ _)
      · subst heq; exact le_max_right _ _

private theorem cle_holmAux_le (f : ℕ → ℝ) (B : ℝ) :
    ∀ (k : ℕ), (∀ r : ℕ, r ≤ k → min 1 (f r) ≤ B) → cleHolmAux f k ≤ B
  | 0, hf => hf 0 (le_refl 0)
  | k + 1, hf =>
      max_le (cle_holmAux_le f B k fun r hr => hf r (by omega)) (hf (k + 1) (le_refl _))

private theorem cle_holmAux_mono (f : ℕ → ℝ) {a b : ℕ} (hab : a ≤ b) :
    cleHolmAux f a ≤ cleHolmAux f b :=
  cle_holmAux_le f (cleHolmAux f b) a fun r hr => cle_holmAux_ge_at f b r (le_trans hr hab)

private theorem cle_bhAux_succ (f : ℕ → ℝ) (a k : ℕ) :
    cleBhAux f a (k + 1) = min (f a) (cleBhAux f (a + 1) k) := rfl

private theorem cle_bhAux_suffix_mono (f : ℕ → ℝ) :
    ∀ (d a k : ℕ), cleBhAux f a (d + k) ≤ cleBhAux f (a + d) k
  | 0, a, k => by simp
  | d + 1, a, k => by
      have h1 : d + 1 + k = (d + k) + 1 := by omega
      have h2 : a + (d + 1) = (a + 1) + d := by omega
      rw [h1, h2, cle_bhAux_succ]
      exact le_trans (min_le_right _ _) (cle_bhAux_suffix_mono f d (a + 1) k)

/-- Headline Theorem 4 (Exact Benjamini-Hochberg FDR & Holm-Bonferroni Dominance Chain):
    For every family size `m ≥ 1` and every sorted p-value sequence
    `0 ≤ p_0 ≤ p_1 ≤ ... ≤ p_{m-1} ≤ 1`:
    1. **Exact Dominance Chain:** `0 ≤ p_i ≤ q_BH(i) ≤ p_Holm(i) ≤ p_Bonf(i) ≤ 1` for every `i`.
    2. **Exact Step-Up / Step-Down Monotonicity:** `i ≤ j → q_BH(i) ≤ q_BH(j)` and
       `p_Holm(i) ≤ p_Holm(j)`.
    3. **Exact Endpoint Identities:** `q_BH(m - 1) = p_{m - 1}` and `p_Holm(0) = p_Bonf(0)`. -/
theorem thm_cle_benjamini_hochberg_fdr_and_holm_dominance :
    ∀ (m : ℕ) (hm : 0 < m) (p : Fin m → ℝ),
      (∀ i : Fin m, 0 ≤ p i ∧ p i ≤ 1) →
      (∀ i j : Fin m, i.val ≤ j.val → p i ≤ p j) →
      (∀ i : Fin m,
        0 ≤ p i ∧
        p i ≤ cleBhQ p i ∧
        cleBhQ p i ≤ cleHolmP p i ∧
        cleHolmP p i ≤ cleBonfP p i ∧
        cleBonfP p i ≤ 1) ∧
      (∀ i j : Fin m, i.val ≤ j.val →
        cleBhQ p i ≤ cleBhQ p j ∧ cleHolmP p i ≤ cleHolmP p j) ∧
      cleBhQ p ⟨m - 1, by omega⟩ = p ⟨m - 1, by omega⟩ ∧
      cleHolmP p ⟨0, hm⟩ = cleBonfP p ⟨0, hm⟩ := by
  intro m hm p hRange hMono
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro i
    have hiLt : i.val < m := i.isLt
    have hpNN : 0 ≤ p i := (hRange i).1
    have hp1 : p i ≤ 1 := (hRange i).2
    have hPiLeBh : p i ≤ cleBhQ p i := by
      unfold cleBhQ
      refine cle_le_bhAux _ (p i) hp1 (m - 1 - i.val) i.val fun r hr => ?_
      have hIdxLt : i.val + r < m := by omega
      simp only [hIdxLt, ↓reduceDIte]
      have hPmono : p i ≤ p ⟨i.val + r, hIdxLt⟩ :=
        hMono i ⟨i.val + r, hIdxLt⟩ (by change i.val ≤ i.val + r; omega)
      have hDenPos : (0 : ℝ) < ((i.val + r + 1 : ℕ) : ℝ) := Nat.cast_pos.mpr (Nat.succ_pos _)
      have hLeM : ((i.val + r + 1 : ℕ) : ℝ) ≤ (m : ℝ) := by exact_mod_cast (by omega : i.val + r + 1 ≤ m)
      have hScaleGe1 : (1 : ℝ) ≤ (m : ℝ) / ((i.val + r + 1 : ℕ) : ℝ) :=
        (le_div_iff₀ hDenPos).mpr (by linarith)
      have hP2NN : 0 ≤ p ⟨i.val + r, hIdxLt⟩ := (hRange ⟨i.val + r, hIdxLt⟩).1
      nlinarith
    have hBhLeHolm : cleBhQ p i ≤ cleHolmP p i := by
      have hBhAt :
          cleBhQ p i ≤ min 1 (((m : ℝ) / ((i.val + 1 : ℕ) : ℝ)) * p i) := by
        unfold cleBhQ
        have hAt := cle_bhAux_le_at
          (fun j => if h : j < m then ((m : ℝ) / ((j + 1 : ℕ) : ℝ)) * p ⟨j, h⟩ else 1)
          (m - 1 - i.val) i.val 0 (Nat.zero_le _)
        simpa only [Nat.add_zero, hiLt, ↓reduceDIte, Fin.eta] using hAt
      have hHolmAt :
          min 1 ((((m - i.val : ℕ) : ℝ)) * p i) ≤ cleHolmP p i := by
        unfold cleHolmP
        have hAt := cle_holmAux_ge_at
          (fun j => if h : j < m then (((m - j : ℕ) : ℝ)) * p ⟨j, h⟩ else 0)
          i.val i.val (le_refl _)
        simpa only [hiLt, ↓reduceDIte, Fin.eta] using hAt
      -- Key algebraic inequality: (m - i) * (i + 1) = (m - i) + (m - i) * i >= (m - i) + i = m
      have hDenPos : (0 : ℝ) < ((i.val + 1 : ℕ) : ℝ) := Nat.cast_pos.mpr (Nat.succ_pos _)
      have hSubGe1 : 1 ≤ m - i.val := by omega
      have hAddM : (m - i.val) + i.val = m := by omega
      have hNatIneq : m ≤ (m - i.val) * (i.val + 1) := by nlinarith
      have hRealIneq : (m : ℝ) ≤ ((m - i.val : ℕ) : ℝ) * ((i.val + 1 : ℕ) : ℝ) := by
        exact_mod_cast hNatIneq
      have hCoeffLe : (m : ℝ) / ((i.val + 1 : ℕ) : ℝ) ≤ ((m - i.val : ℕ) : ℝ) :=
        (div_le_iff₀ hDenPos).mpr hRealIneq
      have hProdLe :
          ((m : ℝ) / ((i.val + 1 : ℕ) : ℝ)) * p i ≤ (((m - i.val : ℕ) : ℝ)) * p i :=
        mul_le_mul_of_nonneg_right hCoeffLe hpNN
      have hMinLe :
          min 1 (((m : ℝ) / ((i.val + 1 : ℕ) : ℝ)) * p i) ≤
            min 1 ((((m - i.val : ℕ) : ℝ)) * p i) :=
        le_min (min_le_left _ _) (le_trans (min_le_right _ _) hProdLe)
      exact le_trans hBhAt (le_trans hMinLe hHolmAt)
    have hHolmLeBonf : cleHolmP p i ≤ cleBonfP p i := by
      unfold cleHolmP cleBonfP
      refine cle_holmAux_le _ (min 1 ((m : ℝ) * p i)) i.val fun r hr => ?_
      have hrLt : r < m := lt_of_le_of_lt hr hiLt
      simp only [hrLt, ↓reduceDIte]
      have hPmono : p ⟨r, hrLt⟩ ≤ p i := hMono ⟨r, hrLt⟩ i hr
      have hCoeffLe : ((m - r : ℕ) : ℝ) ≤ (m : ℝ) := by exact_mod_cast Nat.sub_le m r
      have hP0 : 0 ≤ p ⟨r, hrLt⟩ := (hRange ⟨r, hrLt⟩).1
      have hMnn : (0 : ℝ) ≤ (m : ℝ) := Nat.cast_nonneg m
      have hStep : ((m - r : ℕ) : ℝ) * p ⟨r, hrLt⟩ ≤ (m : ℝ) * p i := by nlinarith
      exact le_min (min_le_left _ _) (le_trans (min_le_right _ _) hStep)
    have hBonfLe1 : cleBonfP p i ≤ 1 := min_le_left _ _
    exact ⟨hpNN, hPiLeBh, hBhLeHolm, hHolmLeBonf, hBonfLe1⟩
  · intro i j hij
    refine ⟨?_, ?_⟩
    · unfold cleBhQ
      have hLen : m - 1 - i.val = (j.val - i.val) + (m - 1 - j.val) := by
        have hi := i.isLt
        have hj := j.isLt
        omega
      have hEnd : i.val + (j.val - i.val) = j.val := by omega
      rw [hLen]
      have hStep := cle_bhAux_suffix_mono
        (fun k => if h : k < m then ((m : ℝ) / ((k + 1 : ℕ) : ℝ)) * p ⟨k, h⟩ else 1)
        (j.val - i.val) i.val (m - 1 - j.val)
      rwa [hEnd] at hStep
    · unfold cleHolmP
      exact cle_holmAux_mono _ hij
  · unfold cleBhQ
    dsimp only
    have hSub : m - 1 - (m - 1) = 0 := Nat.sub_self _
    have hLastLt : m - 1 < m := by omega
    have hM1 : m - 1 + 1 = m := by omega
    have hmPos : (0 : ℝ) < (m : ℝ) := Nat.cast_pos.mpr hm
    rw [hSub]
    unfold cleBhAux
    simp only [hLastLt, ↓reduceDIte, hM1, div_self (ne_of_gt hmPos), one_mul]
    exact min_eq_right (hRange ⟨m - 1, hLastLt⟩).2
  · unfold cleHolmP cleBonfP
    dsimp only
    unfold cleHolmAux
    simp only [hm, ↓reduceDIte, Nat.sub_zero]


/-! ## Section 5: Three-State Clinical Anesthesia Reversibility & Zero-Overlap Cross-Lab Stouffer -/

/-- Three-state clinical anesthesia recovery index `R = (y_roc - y_loc) / (y_base - y_loc)`. -/
noncomputable def cleRecoveryRatio (yBase yLoc yRoc : ℝ) : ℝ :=
  (yRoc - yLoc) / (yBase - yLoc)

/-- Cohort mean of a real observable on `Fin N`. -/
noncomputable def cleMean {N : ℕ} (x : Fin N → ℝ) : ℝ :=
  (∑ i : Fin N, x i) / (N : ℝ)

/-- Two-lab zero-overlap Stouffer meta-`Z` reusing `Vibe.MultiCohortHumanEEGAndPCI.mheStoufferZ`. -/
noncomputable def cleTwoLabStoufferZ (w1 w2 z1 z2 : ℝ) : ℝ :=
  Vibe.MultiCohortHumanEEGAndPCI.mheStoufferZ ![w1, w2] ![z1, z2]

/-- Headline Theorem 5 (Three-State Clinical Anesthesia Reversibility & Cross-Lab Stouffer Meta-`Z`):
    1. **Exact Pointwise & Cohort Telescoping:** `(y_loc - y_base) + (y_roc - y_loc) = y_roc - y_base`
       and `mean(y_loc - y_base) + mean(y_roc - y_loc) = mean(y_roc - y_base)`.
    2. **Exact Recovery-Ratio Calibration (`y_base ≠ y_loc`):** `R = 0` on `y_roc = y_loc`,
       `R = 1` on exact baseline return `y_roc = y_base`, and `0 < R < 1` whenever `y_roc` lies
       strictly between `y_loc` and `y_base` in either direction.
    3. **Zero-Overlap `K = 2` Cross-Lab Stouffer Meta-`Z` Calibration:** Direct bridge to
       `Vibe.MultiCohortHumanEEGAndPCI.thm_mhe_stouffer_and_fisher_meta_z_calibration` and
       `Vibe.Base.Spectral.cauchy_schwarz_fin_sq`: exact unit-variance weight normalization
       `u_1^2 + u_2^2 = 1`, exact Cauchy-Schwarz envelope `Z_meta^2 ≤ Z_1^2 + Z_2^2`, unweighted
       `ℓ¹` envelope `(|Z_1| + |Z_2|)^2 / 2 ≤ Z_1^2 + Z_2^2`, and exact homogeneous-effect `√n`
       optimality `Z_meta(√n_1, √n_2, θ √n_1, θ √n_2)^2 = θ^2 (n_1 + n_2)`. -/
theorem thm_cle_three_state_reversibility_and_crosslab_stouffer_independence :
    (∀ yBase yLoc yRoc : ℝ,
      (yLoc - yBase) + (yRoc - yLoc) = yRoc - yBase ∧
      (yBase ≠ yLoc →
        cleRecoveryRatio yBase yLoc yLoc = 0 ∧
        cleRecoveryRatio yBase yLoc yBase = 1 ∧
        ((yLoc < yRoc ∧ yRoc < yBase) ∨ (yBase < yRoc ∧ yRoc < yLoc) →
          0 < cleRecoveryRatio yBase yLoc yRoc ∧ cleRecoveryRatio yBase yLoc yRoc < 1))) ∧
    (∀ (N : ℕ) (yBase yLoc yRoc : Fin N → ℝ),
      cleMean (fun i => yLoc i - yBase i) + cleMean (fun i => yRoc i - yLoc i) =
        cleMean (fun i => yRoc i - yBase i)) ∧
    (∀ w1 w2 z1 z2 : ℝ, 0 < w1 ^ 2 + w2 ^ 2 →
      let normW := Vibe.MultiCohortHumanEEGAndPCI.mheStoufferNormW ![w1, w2]
      normW 0 ^ 2 + normW 1 ^ 2 = 1 ∧
      cleTwoLabStoufferZ w1 w2 z1 z2 ^ 2 ≤ z1 ^ 2 + z2 ^ 2 ∧
      (|z1| + |z2|) ^ 2 / 2 ≤ z1 ^ 2 + z2 ^ 2) ∧
    (∀ (n1 n2 : ℕ) (θ w1 w2 : ℝ),
      0 < n1 → 0 < n2 → 0 < w1 ^ 2 + w2 ^ 2 →
      cleTwoLabStoufferZ w1 w2 (θ * Real.sqrt (n1 : ℝ)) (θ * Real.sqrt (n2 : ℝ)) ^ 2 ≤
        cleTwoLabStoufferZ (Real.sqrt (n1 : ℝ)) (Real.sqrt (n2 : ℝ))
          (θ * Real.sqrt (n1 : ℝ)) (θ * Real.sqrt (n2 : ℝ)) ^ 2 ∧
      cleTwoLabStoufferZ (Real.sqrt (n1 : ℝ)) (Real.sqrt (n2 : ℝ))
          (θ * Real.sqrt (n1 : ℝ)) (θ * Real.sqrt (n2 : ℝ)) ^ 2 =
        θ ^ 2 * ((n1 : ℝ) + (n2 : ℝ))) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro yBase yLoc yRoc
    refine ⟨by ring, fun hNe => ?_⟩
    have hDiffNe : yBase - yLoc ≠ 0 := sub_ne_zero.mpr hNe
    refine ⟨?_, ?_, ?_⟩
    · unfold cleRecoveryRatio; simp
    · unfold cleRecoveryRatio; exact div_self hDiffNe
    · intro hBetween
      unfold cleRecoveryRatio
      rcases hBetween with ⟨h1, h2⟩ | ⟨h1, h2⟩
      · have hDenPos : 0 < yBase - yLoc := by linarith
        exact ⟨div_pos (by linarith) hDenPos, (div_lt_one hDenPos).mpr (by linarith)⟩
      · have hDenPos : 0 < yLoc - yBase := by linarith
        have hEq : (yRoc - yLoc) / (yBase - yLoc) = (yLoc - yRoc) / (yLoc - yBase) := by
          have hPosNe : yLoc - yBase ≠ 0 := ne_of_gt hDenPos
          field_simp [hDiffNe, hPosNe]
          ring
        rw [hEq]
        exact ⟨div_pos (by linarith) hDenPos, (div_lt_one hDenPos).mpr (by linarith)⟩
  · intro N yBase yLoc yRoc
    unfold cleMean
    rw [← add_div, ← Finset.sum_add_distrib]
    congr 1
    exact Finset.sum_congr rfl fun i _ => by ring
  · intro w1 w2 z1 z2 hW2
    have hSt := Vibe.MultiCohortHumanEEGAndPCI.thm_mhe_stouffer_and_fisher_meta_z_calibration
    have hSumW2 : 0 < ∑ j : Fin 2, (![w1, w2] : Fin 2 → ℝ) j ^ 2 := by
      simpa [Fin.sum_univ_two] using hW2
    have hBase := hSt.1 2 ![w1, w2] ![z1, z2] hSumW2
    have hL1 := Vibe.Base.Spectral.cauchy_schwarz_fin_sq (![z1, z2] : Fin 2 → ℝ)
    simp only [Fin.sum_univ_two, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_fin_one]
      at hBase hL1
    unfold cleTwoLabStoufferZ
    refine ⟨hBase.1, hBase.2.1, ?_⟩
    push_cast at hL1
    linarith
  · intro n1 n2 θ w1 w2 hn1 hn2 hW2
    have hSt := Vibe.MultiCohortHumanEEGAndPCI.thm_mhe_stouffer_and_fisher_meta_z_calibration
    have hSumW2 : 0 < ∑ j : Fin 2, (![w1, w2] : Fin 2 → ℝ) j ^ 2 := by
      simpa [Fin.sum_univ_two] using hW2
    have hn1Pos : (0 : ℝ) < (n1 : ℝ) := Nat.cast_pos.mpr hn1
    have hn2Pos : (0 : ℝ) < (n2 : ℝ) := Nat.cast_pos.mpr hn2
    let s : Fin 2 → ℝ := ![Real.sqrt (n1 : ℝ), Real.sqrt (n2 : ℝ)]
    have hSumS2Eq : (∑ j : Fin 2, s j ^ 2) = (n1 : ℝ) + (n2 : ℝ) := by
      simp only [s, Fin.sum_univ_two, Matrix.cons_val_zero, Matrix.cons_val_one,
        Matrix.cons_val_fin_one, Real.sq_sqrt (le_of_lt hn1Pos), Real.sq_sqrt (le_of_lt hn2Pos)]
    have hSumS2Pos : 0 < ∑ j : Fin 2, s j ^ 2 := by linarith
    have hOpt := hSt.2.2.1 2 ![w1, w2] s θ hSumW2 hSumS2Pos
    have hFunEq : (fun j : Fin 2 => θ * s j) = ![θ * Real.sqrt (n1 : ℝ), θ * Real.sqrt (n2 : ℝ)] := by
      funext j
      fin_cases j <;> simp [s]
    rw [hFunEq, hSumS2Eq] at hOpt
    unfold cleTwoLabStoufferZ
    exact ⟨hOpt.1, hOpt.2⟩


/-! ## Section 6: Honest Tier-C Cross-Lab Observational vs Prospective `N = 84` & `AxiomE` Boundary -/

/-- Explicit cross-lab observational and prospective domain taxonomy. -/
inductive CleEvidenceDomain
  | observationalTmsDecayCleanedDs005620
  | observationalPropofolRestDs005620
  | observationalClinicalAnesthesiaDs004541
  | observationalAffectiveMusicDs002721
  | observationalAffectiveVideoDensDs003751
  | prospectiveSimultaneousTmsValenceN84
  | psychophysicalPostulateAxiomE
  deriving DecidableEq, Repr

/-- Completed open-access observational human cohort indicator. -/
def cleObservationalDataAnalyzed : CleEvidenceDomain → Bool
  | .observationalTmsDecayCleanedDs005620 => true
  | .observationalPropofolRestDs005620 => true
  | .observationalClinicalAnesthesiaDs004541 => true
  | .observationalAffectiveMusicDs002721 => true
  | .observationalAffectiveVideoDensDs003751 => true
  | .prospectiveSimultaneousTmsValenceN84 => false
  | .psychophysicalPostulateAxiomE => false

/-- Prospective single-cohort `N = 84` simultaneous TMS-EEG-plus-valence completion indicator. -/
def cleProspectiveN84Completed : CleEvidenceDomain → Bool
  | _ => false

/-- Formal-kernel derivation indicator (false for all empirical and psychophysical claims). -/
def cleDerivedInKernel : CleEvidenceDomain → Bool
  | _ => false

/-- Subject overlap count between the two independent affective labs (`ds002721` vs `ds003751`). -/
def cleCrossLabAffectiveOverlap : ℕ := 0

/-- Exact verified sample size per cross-lab cohort vs prospective `N = 84` laboratory target. -/
def cleCohortSampleSize : CleEvidenceDomain → ℕ
  | .observationalTmsDecayCleanedDs005620 => 12
  | .observationalPropofolRestDs005620 => 19
  | .observationalClinicalAnesthesiaDs004541 => 7
  | .observationalAffectiveMusicDs002721 => 31
  | .observationalAffectiveVideoDensDs003751 => 18
  | .prospectiveSimultaneousTmsValenceN84 => 84
  | .psychophysicalPostulateAxiomE => 0

/-- Headline Theorem 6 (Honest Tier-C Cross-Lab Observational & Prospective `N = 84` Boundary):
    1. **Tier-C Epistemic Bookkeeping Registry:** `cleObservationalDataAnalyzed`,
       `cleProspectiveN84Completed`, `cleDerivedInKernel`, `cleCrossLabAffectiveOverlap`, and
       `cleCohortSampleSize` are explicit Tier-C epistemic bookkeeping constants distinguishing
       completed open-access observational cohorts (`ds005620` TMS `N = 12`, `ds005620` rest
       `N = 19`, `ds004541` surgical anesthesia `N = 7`, `ds002721` music `N = 31`, `ds003751`
       video `N = 18`, comprising `N = 9` complete-file plus `N = 9` truncated-file subjects with
       4 subjects at `n = 4` / `df = 1`, pooled `N = 49` all-valid and `N = 40` complete-file,
       `overlap_count = 0` across independent labs with differing stimulus protocols of 12 s music
       vs 20 s Cz-referenced video) from an uncollected prospective preregistered `N = 84`
       simultaneous TMS-EEG-plus-valence acquisition (`false`, strictly larger than every
       observational cohort and pooled pair `31 + 18 = 49 < 84`).
    2. **Imported Non-Trivial Formal Proofs (`hMhe.2.2.1`, `hEhe.2.2`):** Pairs that bookkeeping
       registry directly with the imported machine-checked proofs of third-person qualia
       independence, calibrated `AxiomE` uniqueness, and three-axis `(E, V, I)` non-reduction via
       `Vibe.MultiCohortHumanEEGAndPCI`, `Vibe.EmpiricalHumanEEGValidation`, `Vibe.EmpiricalValence`,
       and `Vibe.QualiaIndependence`. -/
theorem thm_cle_tier_c_crosslab_observational_and_prospective_boundary :
    (cleObservationalDataAnalyzed .observationalTmsDecayCleanedDs005620 = true ∧
     cleObservationalDataAnalyzed .observationalPropofolRestDs005620 = true ∧
     cleObservationalDataAnalyzed .observationalClinicalAnesthesiaDs004541 = true ∧
     cleObservationalDataAnalyzed .observationalAffectiveMusicDs002721 = true ∧
     cleObservationalDataAnalyzed .observationalAffectiveVideoDensDs003751 = true ∧
     cleObservationalDataAnalyzed .prospectiveSimultaneousTmsValenceN84 = false ∧
     cleObservationalDataAnalyzed .psychophysicalPostulateAxiomE = false ∧
     cleCrossLabAffectiveOverlap = 0 ∧
     (∀ d : CleEvidenceDomain, cleProspectiveN84Completed d = false) ∧
     (∀ d : CleEvidenceDomain, cleDerivedInKernel d = false)) ∧
    (cleCohortSampleSize .observationalTmsDecayCleanedDs005620 <
       cleCohortSampleSize .prospectiveSimultaneousTmsValenceN84 ∧
     cleCohortSampleSize .observationalPropofolRestDs005620 <
       cleCohortSampleSize .prospectiveSimultaneousTmsValenceN84 ∧
     cleCohortSampleSize .observationalClinicalAnesthesiaDs004541 <
       cleCohortSampleSize .prospectiveSimultaneousTmsValenceN84 ∧
     cleCohortSampleSize .observationalAffectiveMusicDs002721 +
       cleCohortSampleSize .observationalAffectiveVideoDensDs003751 <
       cleCohortSampleSize .prospectiveSimultaneousTmsValenceN84) ∧
    (∀ Φ : Vibe.QualiaIndependence.ExperientialModel → Prop,
      Vibe.QualiaIndependence.IsThirdPersonPhysical Φ →
      Φ Vibe.QualiaIndependence.M_pos →
      ¬ (∀ Q : Vibe.QualiaIndependence.canonPhys.State → ℝ,
          Φ ⟨Vibe.QualiaIndependence.canonPhys, Q⟩ → Q = Vibe.QualiaIndependence.canonQPos) ∧
      ¬ (∀ Q : Vibe.QualiaIndependence.canonPhys.State → ℝ,
          Φ ⟨Vibe.QualiaIndependence.canonPhys, Q⟩ → Q ≠ Vibe.QualiaIndependence.canonQInv) ∧
      ¬ (∀ Q : Vibe.QualiaIndependence.canonPhys.State → ℝ,
          Φ ⟨Vibe.QualiaIndependence.canonPhys, Q⟩ → Q ≠ Vibe.QualiaIndependence.canonQNull)) ∧
    (Vibe.QualiaIndependence.AxiomE Vibe.QualiaIndependence.canonPhys
        Vibe.QualiaIndependence.canonQPos Vibe.QualiaIndependence.M_pos.Q ∧
     ¬ Vibe.QualiaIndependence.AxiomE Vibe.QualiaIndependence.canonPhys
        Vibe.QualiaIndependence.canonQPos Vibe.QualiaIndependence.M_inv.Q ∧
     ¬ Vibe.QualiaIndependence.AxiomE Vibe.QualiaIndependence.canonPhys
        Vibe.QualiaIndependence.canonQPos Vibe.QualiaIndependence.M_null.Q) ∧
    ((∀ f : ℝ → ℝ, ¬ (∀ s : Vibe.EmpiricalValence.ThreeAxisState,
        Vibe.EmpiricalValence.ValidThreeAxis s → s.exp = true → s.val = f s.intel)) ∧
     (∀ g : ℝ → Bool, ¬ (∀ s : Vibe.EmpiricalValence.ThreeAxisState,
        Vibe.EmpiricalValence.ValidThreeAxis s → s.exp = g s.intel))) := by
  have hMhe := Vibe.MultiCohortHumanEEGAndPCI.thm_mhe_tier_c_observational_tms_and_prospective_n84_boundary
  have hEhe := Vibe.EmpiricalHumanEEGValidation.thm_ehe_tier_c_observational_eeg_vs_tms_pci_and_axiome
  refine ⟨?_, ?_, hMhe.2.2.1, hEhe.2.2.1, hEhe.2.2.2⟩
  · refine ⟨rfl, rfl, rfl, rfl, rfl, rfl, rfl, rfl, ?_, ?_⟩
    · intro d; cases d <;> rfl
    · intro d; cases d <;> rfl
  · refine ⟨by decide, by decide, by decide, by decide⟩

end CrossLabHumanEEGAndAnesthesiaReplication
end Vibe

end
