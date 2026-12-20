module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Complex.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Block
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace

import Mathlib.Algebra.Order.Archimedean.Basic
import Mathlib.LinearAlgebra.Matrix.Block
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Branching Orthoplex Hyperbolic Radial Survival Spin(7) Cayley SMG and General 2n Kramers Positivity

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) General `2n x 2n` real quaternionic block determinant `det([[A, -B], [B, A]]) = |det(A + i B)|^2 >= 0`
    for all `n : Nat` via complex block similarity, `J^2 = -I`, `det(J) = 1`, `J M = M J`, skew-symmetry of
    `J M` for symmetric `A` and skew `B`, and non-Kramers negative controls (`det = -1 < 0`);
(2) Exact geometric scaling of the assumed effective-coupling ansatz `beta_eff(y, b) = (beta_UV / phi) * (b / phi^2)^y`
    across `phi^2 = (3 + sqrt 5) / 2 in (2, 3)` (decay to `0` for `b in {1, 2}`, growth for `b >= 3`, and
    decay by `1 / phi^2 < 1 / 2` for constant `M_const = b`);
(3) Exact single-site (`t_hop = 0, y_Yuk = 0`) `16 x 16` `W_Spin(7)` Cayley 4-form spectrum `{-2 (7x), 0 (8x), +14 (1x)}`,
    unique odd-popcount singlet ground state with gaps `16 g_4f` and `14 g_4f` (ratio `8 / 7`), Weyl perturbative
    gap stability and non-degeneracy for `||V|| < 7 g_4f`, finite-`L_5` Shamir exponential wall decay and see-saw
    residual scaling `O((1 - M_5)^(2 L_5 + 2) / g_mirror)` (strictly positive at every finite `L_5`), and `g_4f = 0` control.

Does not prove: Parlett-Reid Pfaffian tridiagonalization or complex Kramers `[[A, -B*], [B, A*]]`, isometric `{3, 3, 3, 4, 3}` derivation of `beta_eff(y, b)`, or thermodynamic-limit many-body `Spin(7)` SMG or continuum `3+1D` chiral gauge existence.
- Theorem 1: Parlett-Reid Pfaffian `Pf(A)` tridiagonalization or complex Kramers `[[A, -B*], [B, A*]]` (verified
  numerically in the companion lab, not formalized in Lean), nor cancellation of `U(1)` hypercharge Pfaffian phases.
- Theorem 2: Derivation of `beta_eff(y, b) = (beta_UV / phi) * (b / phi^2)^y` from an isometric `{3, 3, 3, 4, 3}`
  lattice gauge action (where local per-cell couplings stay `O(beta_UV)`).
- Theorem 3: Thermodynamic-limit (`V_4 -> infty`) many-body `Spin(7)` SMG, pair-factorized `D_4` lattice behavior
  beyond finite clusters, exact `m_phys = 0` at finite `L_5`, or infinite-volume `3+1D` continuum chiral gauge existence.

Headline theorems:
1. `Vibe.BranchingOrthoplexChiralSMGAndKramersPfaffian.thm_general_2n_quaternionic_kramers_block_det_nonneg`
2. `Vibe.BranchingOrthoplexChiralSMGAndKramersPfaffian.thm_hyperbolic_branching_golden_threshold_and_radial_survival`
3. `Vibe.BranchingOrthoplexChiralSMGAndKramersPfaffian.thm_spin7_cayley_smg_singlet_gap_and_chiral_boundary`
-/

@[expose] public section

noncomputable section

namespace Vibe
namespace BranchingOrthoplexChiralSMGAndKramersPfaffian

set_option autoImplicit false
set_option relaxedAutoImplicit false

open scoped BigOperators Matrix

/-! ## Section 1: General `2n x 2n` Real Quaternionic Kramers Block Determinant Positivity -/

/-- Canonical real `2n x 2n` symplectic Kramers matrix `J = [[0, -I_n], [I_n, 0]]`. -/
def kramersJ (n : ℕ) : Matrix (Fin n ⊕ Fin n) (Fin n ⊕ Fin n) ℝ :=
  Matrix.fromBlocks (0 : Matrix (Fin n) (Fin n) ℝ) (-1) 1 0

/-- General `2n x 2n` real quaternionic / Kramers-paired block matrix `M = [[A, -B], [B, A]]`. -/
def kramersBlock {n : ℕ} (A B : Matrix (Fin n) (Fin n) ℝ) :
    Matrix (Fin n ⊕ Fin n) (Fin n ⊕ Fin n) ℝ :=
  Matrix.fromBlocks A (-B) B A

/-- Explicit `2 x 2` (`n = 1`) real non-Kramers block matrix `diag(-1, 1)` with `det = -1 < 0`. -/
def kramersBrokenWitness2 : Matrix (Fin 1 ⊕ Fin 1) (Fin 1 ⊕ Fin 1) ℝ :=
  Matrix.fromBlocks (-(1 : Matrix (Fin 1) (Fin 1) ℝ)) 0 0 1

/-- Explicit `4 x 4` (`n = 2`) real non-Kramers block matrix `diag(-1, 1, 1, 1)` with `det = -1 < 0`. -/
def kramersBrokenWitness4 : Matrix (Fin 2 ⊕ Fin 2) (Fin 2 ⊕ Fin 2) ℝ :=
  Matrix.fromBlocks (Matrix.diagonal ![-1, (1 : ℝ)]) 0 0 (Matrix.diagonal ![(1 : ℝ), 1])

private def kramersComplexS (n : ℕ) : Matrix (Fin n ⊕ Fin n) (Fin n ⊕ Fin n) ℂ :=
  Matrix.fromBlocks (1 : Matrix (Fin n) (Fin n) ℂ) 1 ((-Complex.I) • 1) (Complex.I • 1)

private def kramersComplexSInv (n : ℕ) : Matrix (Fin n ⊕ Fin n) (Fin n ⊕ Fin n) ℂ :=
  Matrix.fromBlocks
    (((1 / 2 : ℂ)) • (1 : Matrix (Fin n) (Fin n) ℂ))
    ((Complex.I / 2) • 1)
    (((1 / 2 : ℂ)) • 1)
    ((-(Complex.I / 2)) • 1)

private lemma kramersJ_sq (n : ℕ) :
    kramersJ n * kramersJ n = -(1 : Matrix (Fin n ⊕ Fin n) (Fin n ⊕ Fin n) ℝ) := by
  unfold kramersJ
  rw [Matrix.fromBlocks_multiply]
  simp only [Matrix.mul_zero, Matrix.mul_one, Matrix.mul_neg, neg_zero, zero_add, add_zero]
  ext i j
  cases i <;> cases j <;> simp [Matrix.one_apply]

private lemma kramersJ_comm {n : ℕ} (A B : Matrix (Fin n) (Fin n) ℝ) :
    kramersJ n * kramersBlock A B = kramersBlock A B * kramersJ n := by
  unfold kramersJ kramersBlock
  rw [Matrix.fromBlocks_multiply, Matrix.fromBlocks_multiply]
  simp only [Matrix.zero_mul, Matrix.mul_zero, Matrix.mul_one, Matrix.one_mul,
    Matrix.neg_mul, Matrix.mul_neg, neg_zero, zero_add, add_zero]

private lemma kramersJ_mul_block_skew {n : ℕ} (A B : Matrix (Fin n) (Fin n) ℝ)
    (hA : Aᵀ = A) (hB : Bᵀ = -B) :
    (kramersJ n * kramersBlock A B)ᵀ = -(kramersJ n * kramersBlock A B) := by
  unfold kramersJ kramersBlock
  rw [Matrix.fromBlocks_multiply]
  simp only [Matrix.zero_mul, Matrix.one_mul, Matrix.neg_mul, zero_add, add_zero]
  rw [Matrix.fromBlocks_transpose]
  simp only [Matrix.transpose_neg, hA, hB, neg_neg]
  ext i j
  cases i <;> cases j <;> simp

private lemma kramersComplexSInv_mul_S (n : ℕ) :
    kramersComplexSInv n * kramersComplexS n =
      (1 : Matrix (Fin n ⊕ Fin n) (Fin n ⊕ Fin n) ℂ) := by
  have hI : Complex.I * Complex.I = -1 := Complex.I_mul_I
  have hOneA : (1 / 2 : ℂ) + (-Complex.I) * (Complex.I / 2) = 1 := by
    calc
      (1 / 2 : ℂ) + (-Complex.I) * (Complex.I / 2)
          = (1 / 2 : ℂ) - (Complex.I * Complex.I) / 2 := by ring
      _ = (1 / 2 : ℂ) - (-1) / 2 := by rw [hI]
      _ = 1 := by ring
  have hZeroA : (1 / 2 : ℂ) + Complex.I * (Complex.I / 2) = 0 := by
    calc
      (1 / 2 : ℂ) + Complex.I * (Complex.I / 2)
          = (1 / 2 : ℂ) + (Complex.I * Complex.I) / 2 := by ring
      _ = (1 / 2 : ℂ) + (-1) / 2 := by rw [hI]
      _ = 0 := by ring
  have hZeroB : (1 / 2 : ℂ) + (-Complex.I) * (-(Complex.I / 2)) = 0 := by
    calc
      (1 / 2 : ℂ) + (-Complex.I) * (-(Complex.I / 2))
          = (1 / 2 : ℂ) + (Complex.I * Complex.I) / 2 := by ring
      _ = (1 / 2 : ℂ) + (-1) / 2 := by rw [hI]
      _ = 0 := by ring
  have hOneB : (1 / 2 : ℂ) + Complex.I * (-(Complex.I / 2)) = 1 := by
    calc
      (1 / 2 : ℂ) + Complex.I * (-(Complex.I / 2))
          = (1 / 2 : ℂ) - (Complex.I * Complex.I) / 2 := by ring
      _ = (1 / 2 : ℂ) - (-1) / 2 := by rw [hI]
      _ = 1 := by ring
  unfold kramersComplexSInv kramersComplexS
  rw [Matrix.fromBlocks_multiply]
  simp only [Matrix.mul_smul, Matrix.mul_one, smul_smul, ← add_smul,
    hOneA, hZeroA, hZeroB, hOneB, one_smul, zero_smul]
  exact @Matrix.fromBlocks_one (Fin n) (Fin n) ℂ _ _ _ _

private lemma kramersBlock_complex_similarity {n : ℕ} (A B : Matrix (Fin n) (Fin n) ℝ) :
    kramersComplexSInv n * (kramersBlock A B).map Complex.ofReal * kramersComplexS n =
      Matrix.fromBlocks
        (A.map Complex.ofReal + Complex.I • B.map Complex.ofReal)
        0
        0
        (A.map Complex.ofReal - Complex.I • B.map Complex.ofReal) := by
  let AC : Matrix (Fin n) (Fin n) ℂ := A.map Complex.ofReal
  let BC : Matrix (Fin n) (Fin n) ℂ := B.map Complex.ofReal
  have hMap : (kramersBlock A B).map Complex.ofReal = Matrix.fromBlocks AC (-BC) BC AC := by
    ext i j
    cases i <;> cases j <;> simp [kramersBlock, AC, BC]
  have hI : Complex.I * Complex.I = -1 := Complex.I_mul_I
  have hRight :
      Matrix.fromBlocks AC (-BC) BC AC * kramersComplexS n =
        Matrix.fromBlocks
          (AC + Complex.I • BC)
          (AC - Complex.I • BC)
          ((-Complex.I) • (AC + Complex.I • BC))
          (Complex.I • (AC - Complex.I • BC)) := by
    unfold kramersComplexS
    rw [Matrix.fromBlocks_multiply]
    ext i j
    cases i <;> cases j <;> simp only [Matrix.fromBlocks_apply₁₁, Matrix.fromBlocks_apply₁₂,
      Matrix.fromBlocks_apply₂₁, Matrix.fromBlocks_apply₂₂, Matrix.mul_one, Matrix.mul_smul,
      Matrix.add_apply, Matrix.sub_apply, Matrix.neg_apply, Matrix.smul_apply, smul_eq_mul]
    · ring
    · ring
    · calc
        BC _ _ + -Complex.I * AC _ _
            = (-Complex.I) * AC _ _ + (-(Complex.I * Complex.I)) * BC _ _ := by
                rw [hI]; ring
        _ = -Complex.I * (AC _ _ + Complex.I * BC _ _) := by ring
    · calc
        BC _ _ + Complex.I * AC _ _
            = Complex.I * AC _ _ + (-(Complex.I * Complex.I)) * BC _ _ := by
                rw [hI]; ring
        _ = Complex.I * (AC _ _ - Complex.I * BC _ _) := by ring
  rw [hMap, Matrix.mul_assoc, hRight]
  unfold kramersComplexSInv
  rw [Matrix.fromBlocks_multiply]
  ext i j
  cases i <;> cases j <;> simp only [Matrix.fromBlocks_apply₁₁, Matrix.fromBlocks_apply₁₂,
    Matrix.fromBlocks_apply₂₁, Matrix.fromBlocks_apply₂₂, Matrix.smul_mul, Matrix.mul_smul,
    Matrix.one_mul, Matrix.add_apply, Matrix.sub_apply, Matrix.zero_apply, Matrix.smul_apply,
    smul_eq_mul]
  · calc
      (1 / 2 : ℂ) * (AC _ _ + Complex.I * BC _ _) +
          -Complex.I * (Complex.I / 2 * (AC _ _ + Complex.I * BC _ _))
          = ((1 / 2 : ℂ) - (Complex.I * Complex.I) / 2) * (AC _ _ + Complex.I * BC _ _) := by ring
      _ = ((1 / 2 : ℂ) - (-1) / 2) * (AC _ _ + Complex.I * BC _ _) := by rw [hI]
      _ = AC _ _ + Complex.I * BC _ _ := by ring
  · calc
      (1 / 2 : ℂ) * (AC _ _ - Complex.I * BC _ _) +
          Complex.I * (Complex.I / 2 * (AC _ _ - Complex.I * BC _ _))
          = ((1 / 2 : ℂ) + (Complex.I * Complex.I) / 2) * (AC _ _ - Complex.I * BC _ _) := by ring
      _ = ((1 / 2 : ℂ) + (-1) / 2) * (AC _ _ - Complex.I * BC _ _) := by rw [hI]
      _ = 0 := by ring
  · calc
      (1 / 2 : ℂ) * (AC _ _ + Complex.I * BC _ _) +
          -Complex.I * (-(Complex.I / 2) * (AC _ _ + Complex.I * BC _ _))
          = ((1 / 2 : ℂ) + (Complex.I * Complex.I) / 2) * (AC _ _ + Complex.I * BC _ _) := by ring
      _ = ((1 / 2 : ℂ) + (-1) / 2) * (AC _ _ + Complex.I * BC _ _) := by rw [hI]
      _ = 0 := by ring
  · calc
      (1 / 2 : ℂ) * (AC _ _ - Complex.I * BC _ _) +
          Complex.I * (-(Complex.I / 2) * (AC _ _ - Complex.I * BC _ _))
          = ((1 / 2 : ℂ) - (Complex.I * Complex.I) / 2) * (AC _ _ - Complex.I * BC _ _) := by ring
      _ = ((1 / 2 : ℂ) - (-1) / 2) * (AC _ _ - Complex.I * BC _ _) := by rw [hI]
      _ = AC _ _ - Complex.I * BC _ _ := by ring

private lemma kramersBlock_det_eq_normSq {n : ℕ} (A B : Matrix (Fin n) (Fin n) ℝ) :
    (kramersBlock A B).det =
      Complex.normSq ((A.map Complex.ofReal + Complex.I • B.map Complex.ofReal).det) := by
  let Z : Matrix (Fin n) (Fin n) ℂ := A.map Complex.ofReal + Complex.I • B.map Complex.ofReal
  have hConjMat : A.map Complex.ofReal - Complex.I • B.map Complex.ofReal =
      Z.map (starRingEnd ℂ) := by
    ext i j
    simp [Z, sub_eq_add_neg]
  have hSDet : (kramersComplexSInv n).det * (kramersComplexS n).det = 1 := by
    rw [← Matrix.det_mul, kramersComplexSInv_mul_S, Matrix.det_one]
  have hSimDet := congrArg Matrix.det (kramersBlock_complex_similarity A B)
  rw [Matrix.det_mul, Matrix.det_mul, Matrix.det_fromBlocks_zero₁₂] at hSimDet
  have hLHS :
      (kramersComplexSInv n).det * ((kramersBlock A B).map Complex.ofReal).det *
          (kramersComplexS n).det =
        ((kramersBlock A B).map Complex.ofReal).det := by
    calc
      (kramersComplexSInv n).det * ((kramersBlock A B).map Complex.ofReal).det *
          (kramersComplexS n).det
          = ((kramersComplexSInv n).det * (kramersComplexS n).det) *
              ((kramersBlock A B).map Complex.ofReal).det := by ring
      _ = 1 * ((kramersBlock A B).map Complex.ofReal).det := by rw [hSDet]
      _ = ((kramersBlock A B).map Complex.ofReal).det := by ring
  rw [hLHS, hConjMat] at hSimDet
  have hMapReal :
      ((kramersBlock A B).map Complex.ofReal).det = Complex.ofReal ((kramersBlock A B).det) := by
    have hHom := RingHom.map_det Complex.ofRealHom (kramersBlock A B)
    exact hHom.symm
  have hMapConj : (Z.map (starRingEnd ℂ)).det = starRingEnd ℂ (Z.det) := by
    have hHom := RingHom.map_det (starRingEnd ℂ) Z
    exact hHom.symm
  have hComplexEq :
      Complex.ofReal ((kramersBlock A B).det) = Complex.ofReal (Complex.normSq (Z.det)) := by
    calc
      Complex.ofReal ((kramersBlock A B).det)
          = ((kramersBlock A B).map Complex.ofReal).det := hMapReal.symm
      _ = Z.det * (Z.map (starRingEnd ℂ)).det := hSimDet
      _ = Z.det * starRingEnd ℂ (Z.det) := by rw [hMapConj]
      _ = Complex.ofReal (Complex.normSq (Z.det)) := Complex.mul_conj (Z.det)
  exact Complex.ofReal_injective hComplexEq

private lemma kramersJ_det (n : ℕ) : (kramersJ n).det = 1 := by
  have hEq : kramersJ n = kramersBlock (0 : Matrix (Fin n) (Fin n) ℝ) 1 := rfl
  rw [hEq, kramersBlock_det_eq_normSq]
  have hZeroMap : (0 : Matrix (Fin n) (Fin n) ℝ).map Complex.ofReal = 0 := by
    ext i j
    simp
  have hOneMap : (1 : Matrix (Fin n) (Fin n) ℝ).map Complex.ofReal = 1 := by
    ext i j
    by_cases hij : i = j <;> simp [Matrix.one_apply, hij]
  rw [hZeroMap, hOneMap, zero_add, Matrix.det_smul, Matrix.det_one, mul_one,
    Fintype.card_fin, map_pow, Complex.normSq_I, one_pow]

private lemma kramersBrokenWitness2_props :
    kramersBrokenWitness2.det = -1 ∧
    kramersBrokenWitness2.det < 0 ∧
    kramersJ 1 * kramersBrokenWitness2 ≠ kramersBrokenWitness2 * kramersJ 1 := by
  have hDet : kramersBrokenWitness2.det = -1 := by
    unfold kramersBrokenWitness2
    rw [Matrix.det_fromBlocks_zero₁₂, Matrix.det_neg, Matrix.det_one, Fintype.card_fin]
    norm_num
  have hNe : kramersJ 1 * kramersBrokenWitness2 ≠ kramersBrokenWitness2 * kramersJ 1 := by
    intro hEq
    have hEntry := congrArg (fun M => M (Sum.inl 0) (Sum.inr 0)) hEq
    simp [kramersJ, kramersBrokenWitness2, Matrix.fromBlocks_multiply] at hEntry
    norm_num at hEntry
  exact ⟨hDet, by linarith, hNe⟩

private lemma kramersBrokenWitness4_props :
    kramersBrokenWitness4.det = -1 ∧
    kramersBrokenWitness4.det < 0 ∧
    kramersJ 2 * kramersBrokenWitness4 ≠ kramersBrokenWitness4 * kramersJ 2 := by
  have hDet : kramersBrokenWitness4.det = -1 := by
    unfold kramersBrokenWitness4
    rw [Matrix.det_fromBlocks_zero₁₂, Matrix.det_diagonal, Matrix.det_diagonal,
      Fin.prod_univ_two, Fin.prod_univ_two]
    norm_num
  have hNe : kramersJ 2 * kramersBrokenWitness4 ≠ kramersBrokenWitness4 * kramersJ 2 := by
    intro hEq
    have hEntry := congrArg (fun M => M (Sum.inl 0) (Sum.inr 0)) hEq
    simp [kramersJ, kramersBrokenWitness4] at hEntry
    norm_num at hEntry
  exact ⟨hDet, by linarith, hNe⟩

/-- **Headline Theorem 1:** General `2n x 2n` real quaternionic Kramers-paired block determinant
    positivity for ALL `n : ℕ`. For every `n : ℕ` and arbitrary real `n x n` matrices `A, B`, the
    symplectic matrix `J = [[0, -I_n], [I_n, 0]]` satisfies `J^2 = -I_{2n}`, `det(J) = 1`, and
    commutes with `M = [[A, -B], [B, A]]`; whenever `A = A^T` and `B = -B^T`, `J M` is strictly
    skew-symmetric; and in full generality `det(M) = det(J M) = |det(A + i B)|^2 >= 0` (strictly
    positive iff `det(A + i B) != 0`), contrasted against explicit `2 x 2` and `4 x 4` real
    Kramers-breaking witnesses with `det = -1 < 0` and `J M != M J`. -/
theorem thm_general_2n_quaternionic_kramers_block_det_nonneg :
    (∀ n : ℕ,
      kramersJ n * kramersJ n = -(1 : Matrix (Fin n ⊕ Fin n) (Fin n ⊕ Fin n) ℝ) ∧
      (kramersJ n).det = 1) ∧
    (∀ (n : ℕ) (A B : Matrix (Fin n) (Fin n) ℝ),
      kramersJ n * kramersBlock A B = kramersBlock A B * kramersJ n ∧
      (kramersBlock A B).det =
        Complex.normSq ((A.map Complex.ofReal + Complex.I • B.map Complex.ofReal).det) ∧
      (kramersJ n * kramersBlock A B).det = (kramersBlock A B).det ∧
      0 ≤ (kramersBlock A B).det ∧
      (0 < (kramersBlock A B).det ↔
        (A.map Complex.ofReal + Complex.I • B.map Complex.ofReal).det ≠ 0) ∧
      ((Aᵀ = A ∧ Bᵀ = -B) →
        (kramersJ n * kramersBlock A B)ᵀ = -(kramersJ n * kramersBlock A B))) ∧
    (kramersBrokenWitness2.det = -1 ∧
      kramersBrokenWitness2.det < 0 ∧
      kramersJ 1 * kramersBrokenWitness2 ≠ kramersBrokenWitness2 * kramersJ 1) ∧
    (kramersBrokenWitness4.det = -1 ∧
      kramersBrokenWitness4.det < 0 ∧
      kramersJ 2 * kramersBrokenWitness4 ≠ kramersBrokenWitness4 * kramersJ 2) := by
  refine ⟨?_, ?_, kramersBrokenWitness2_props, kramersBrokenWitness4_props⟩
  · intro n
    exact ⟨kramersJ_sq n, kramersJ_det n⟩
  · intro n A B
    have hDet := kramersBlock_det_eq_normSq A B
    have hJDet : (kramersJ n * kramersBlock A B).det = (kramersBlock A B).det := by
      rw [Matrix.det_mul, kramersJ_det n, one_mul]
    have hNonneg : 0 ≤ (kramersBlock A B).det := by
      rw [hDet]
      exact Complex.normSq_nonneg _
    have hPosIff :
        0 < (kramersBlock A B).det ↔
          (A.map Complex.ofReal + Complex.I • B.map Complex.ofReal).det ≠ 0 := by
      rw [hDet]
      exact Complex.normSq_pos
    exact ⟨kramersJ_comm A B, hDet, hJDet, hNonneg, hPosIff,
      fun hAB => kramersJ_mul_block_skew A B hAB.1 hAB.2⟩

/-! ## Section 2: Hyperbolic Branching Golden Threshold and Radial Coupling Survival -/

/-- Golden ratio `phi = (1 + sqrt 5) / 2` governing `{3, 3, 3, 4, 3}` bare radial warping. -/
def goldenRatio : ℝ :=
  (1 + Real.sqrt 5) / 2

/-- Cumulative hyperbolic branching effective radial coupling
    `beta_eff(beta_UV, b, y) = (beta_UV / phi) * (b / phi^2)^y`. -/
def radialEffectiveCoupling (betaUV : ℝ) (b y : ℕ) : ℝ :=
  (betaUV / goldenRatio) * ((b : ℝ) / goldenRatio ^ 2) ^ y

/-- Non-cumulative constant-multiplicity negative-control radial coupling
    `beta_const(beta_UV, b, y) = beta_UV * b / phi^(2 y + 1)`. -/
def nonCumulativeCoupling (betaUV : ℝ) (b y : ℕ) : ℝ :=
  betaUV * (b : ℝ) / goldenRatio ^ (2 * y + 1)

private lemma goldenRatio_threshold_bounds :
    goldenRatio ^ 2 = goldenRatio + 1 ∧
    goldenRatio ^ 2 = (3 + Real.sqrt 5) / 2 ∧
    0 < goldenRatio ∧
    (2 : ℝ) < goldenRatio ^ 2 ∧
    goldenRatio ^ 2 < 3 ∧
    1 / goldenRatio ^ 2 < 1 / 2 := by
  have hSqrtNonneg : (0 : ℝ) ≤ Real.sqrt 5 := Real.sqrt_nonneg 5
  have hSqrtSq : (Real.sqrt 5) ^ 2 = 5 := Real.sq_sqrt (by norm_num)
  have hSqPlusOne : goldenRatio ^ 2 = goldenRatio + 1 := by
    unfold goldenRatio
    nlinarith [hSqrtSq]
  have hSqClosed : goldenRatio ^ 2 = (3 + Real.sqrt 5) / 2 := by
    unfold goldenRatio
    nlinarith [hSqrtSq]
  have hSqrtGt2 : (2 : ℝ) < Real.sqrt 5 := by nlinarith
  have hSqrtLt3 : Real.sqrt 5 < 3 := by nlinarith
  have hPhiPos : 0 < goldenRatio := by
    unfold goldenRatio
    linarith
  have hGt2 : (2 : ℝ) < goldenRatio ^ 2 := by linarith
  have hLt3 : goldenRatio ^ 2 < 3 := by linarith
  have hInvLtHalf : 1 / goldenRatio ^ 2 < 1 / 2 := by
    have hPhiSqPos : 0 < goldenRatio ^ 2 := by linarith
    rw [div_lt_div_iff₀ hPhiSqPos (by norm_num : (0 : ℝ) < 2)]
    linarith
  exact ⟨hSqPlusOne, hSqClosed, hPhiPos, hGt2, hLt3, hInvLtHalf⟩

private lemma radialEffectiveCoupling_eq_warp_form (betaUV : ℝ) (b y : ℕ) :
    radialEffectiveCoupling betaUV b y = betaUV * (b : ℝ) ^ y / goldenRatio ^ (2 * y + 1) := by
  have hPhiNe : goldenRatio ≠ 0 := ne_of_gt goldenRatio_threshold_bounds.2.2.1
  unfold radialEffectiveCoupling
  rw [div_pow, ← pow_mul, pow_succ]
  field_simp [hPhiNe]

private lemma bernoulli_pow_ge (d : ℝ) (hd : 0 ≤ d) (y : ℕ) :
    1 + (y : ℝ) * d ≤ (1 + d) ^ y := by
  induction y with
  | zero =>
    simp
  | succ k ih =>
    have hStep : (1 + d) ^ (k + 1) = (1 + d) ^ k * (1 + d) := pow_succ (1 + d) k
    rw [hStep]
    have hOneAddNonneg : 0 ≤ 1 + d := by linarith
    have hMul := mul_le_mul_of_nonneg_right ih hOneAddNonneg
    have hExtra : 0 ≤ (k : ℝ) * d * d := by positivity
    push_cast
    linarith

private lemma geometric_pow_lt_of_lt_one {r : ℝ} (hrPos : 0 < r) (hrLt : r < 1)
    {c : ℝ} (hcPos : 0 < c) :
    ∃ Y : ℕ, ∀ y : ℕ, Y ≤ y → r ^ y < c := by
  let d : ℝ := r⁻¹ - 1
  have hdPos : 0 < d := by
    dsimp [d]
    have hInvGt : 1 < r⁻¹ := (one_lt_inv₀ hrPos).mpr hrLt
    linarith
  obtain ⟨Y, hY⟩ := exists_nat_gt (1 / (c * d))
  refine ⟨Y, fun y hy => ?_⟩
  have hyReal : (Y : ℝ) ≤ (y : ℝ) := Nat.cast_le.mpr hy
  have hInvEq : 1 + d = r⁻¹ := by
    dsimp [d]
    ring
  have hBern : 1 + (y : ℝ) * d ≤ (r⁻¹) ^ y := by
    rw [← hInvEq]
    exact bernoulli_pow_ge d (le_of_lt hdPos) y
  have hInvProd : 1 / c < (y : ℝ) * d := by
    have hcdPos : 0 < c * d := mul_pos hcPos hdPos
    have h1 : 1 / (c * d) < (y : ℝ) := lt_of_lt_of_le hY hyReal
    have h2 := (div_lt_iff₀ hcdPos).mp h1
    rw [div_lt_iff₀ hcPos]
    linarith
  have hInvGt : 1 / c < (r⁻¹) ^ y := by linarith
  have hPowPos : 0 < r ^ y := pow_pos hrPos y
  rw [inv_pow] at hInvGt
  have hCross : 1 / c < 1 / r ^ y := by simpa only [one_div] using hInvGt
  rw [div_lt_div_iff₀ hcPos hPowPos] at hCross
  linarith

private lemma geometric_pow_gt_of_one_lt {r : ℝ} (hrGt : 1 < r) (M : ℝ) :
    ∃ Y : ℕ, ∀ y : ℕ, Y ≤ y → M < r ^ y := by
  let d : ℝ := r - 1
  have hdPos : 0 < d := by dsimp [d]; linarith
  obtain ⟨Y, hY⟩ := exists_nat_gt (M / d)
  refine ⟨Y, fun y hy => ?_⟩
  have hyReal : (Y : ℝ) ≤ (y : ℝ) := Nat.cast_le.mpr hy
  have hEq : 1 + d = r := by dsimp [d]; ring
  have hBern : 1 + (y : ℝ) * d ≤ r ^ y := by
    rw [← hEq]
    exact bernoulli_pow_ge d (le_of_lt hdPos) y
  have hMlt : M < (y : ℝ) * d := by
    have h1 : M / d < (y : ℝ) := lt_of_lt_of_le hY hyReal
    exact (div_lt_iff₀ hdPos).mp h1
  linarith

private lemma radialEffectiveCoupling_subcritical (betaUV : ℝ) (hBeta : 0 < betaUV)
    (b : ℕ) (hb : b = 1 ∨ b = 2) :
    0 < (b : ℝ) / goldenRatio ^ 2 ∧
    (b : ℝ) / goldenRatio ^ 2 < 1 ∧
    (∀ y : ℕ,
      radialEffectiveCoupling betaUV b (y + 1) =
        ((b : ℝ) / goldenRatio ^ 2) * radialEffectiveCoupling betaUV b y ∧
      0 < radialEffectiveCoupling betaUV b (y + 1) ∧
      radialEffectiveCoupling betaUV b (y + 1) < radialEffectiveCoupling betaUV b y) ∧
    (∀ ε : ℝ, 0 < ε → ∃ Y : ℕ, ∀ y : ℕ, Y ≤ y → radialEffectiveCoupling betaUV b y < ε) := by
  have hPhiPos : 0 < goldenRatio := goldenRatio_threshold_bounds.2.2.1
  have hGt2 : (2 : ℝ) < goldenRatio ^ 2 := goldenRatio_threshold_bounds.2.2.2.1
  have hPhiSqPos : 0 < goldenRatio ^ 2 := by linarith
  have hbPos : (0 : ℝ) < (b : ℝ) := by
    rcases hb with rfl | rfl <;> norm_num
  have hbLe2 : (b : ℝ) ≤ 2 := by
    rcases hb with rfl | rfl <;> norm_num
  have hrPos : 0 < (b : ℝ) / goldenRatio ^ 2 := div_pos hbPos hPhiSqPos
  have hrLt : (b : ℝ) / goldenRatio ^ 2 < 1 := by
    rw [div_lt_one hPhiSqPos]
    linarith
  have hBasePos : 0 < betaUV / goldenRatio := div_pos hBeta hPhiPos
  refine ⟨hrPos, hrLt, ?_, ?_⟩
  · intro y
    have hStep :
        radialEffectiveCoupling betaUV b (y + 1) =
          ((b : ℝ) / goldenRatio ^ 2) * radialEffectiveCoupling betaUV b y := by
      unfold radialEffectiveCoupling
      rw [pow_succ]
      ring
    have hValPos : 0 < radialEffectiveCoupling betaUV b y := by
      unfold radialEffectiveCoupling
      exact mul_pos hBasePos (pow_pos hrPos y)
    have hNextPos : 0 < radialEffectiveCoupling betaUV b (y + 1) := by
      rw [hStep]
      exact mul_pos hrPos hValPos
    have hLt : radialEffectiveCoupling betaUV b (y + 1) < radialEffectiveCoupling betaUV b y := by
      rw [hStep]
      nlinarith
    exact ⟨hStep, hNextPos, hLt⟩
  · intro ε hEps
    obtain ⟨Y, hY⟩ := geometric_pow_lt_of_lt_one hrPos hrLt (div_pos hEps hBasePos)
    refine ⟨Y, fun y hy => ?_⟩
    unfold radialEffectiveCoupling
    have hPowLt := hY y hy
    have hMul := mul_lt_mul_of_pos_left hPowLt hBasePos
    rwa [mul_div_cancel₀ _ (ne_of_gt hBasePos)] at hMul

private lemma radialEffectiveCoupling_supercritical (betaUV : ℝ) (hBeta : 0 < betaUV)
    (b : ℕ) (hb : 3 ≤ b) :
    1 < (b : ℝ) / goldenRatio ^ 2 ∧
    (∀ y : ℕ,
      radialEffectiveCoupling betaUV b (y + 1) =
        ((b : ℝ) / goldenRatio ^ 2) * radialEffectiveCoupling betaUV b y ∧
      betaUV / goldenRatio ≤ radialEffectiveCoupling betaUV b y ∧
      radialEffectiveCoupling betaUV b y < radialEffectiveCoupling betaUV b (y + 1)) ∧
    (∀ M : ℝ, ∃ Y : ℕ, ∀ y : ℕ, Y ≤ y → M < radialEffectiveCoupling betaUV b y) := by
  have hPhiPos : 0 < goldenRatio := goldenRatio_threshold_bounds.2.2.1
  have hGt2 : (2 : ℝ) < goldenRatio ^ 2 := goldenRatio_threshold_bounds.2.2.2.1
  have hLt3 : goldenRatio ^ 2 < 3 := goldenRatio_threshold_bounds.2.2.2.2.1
  have hPhiSqPos : 0 < goldenRatio ^ 2 := by linarith
  have hbGe3 : (3 : ℝ) ≤ (b : ℝ) := by exact_mod_cast hb
  have hrGt : 1 < (b : ℝ) / goldenRatio ^ 2 := by
    rw [one_lt_div hPhiSqPos]
    linarith
  have hrPos : 0 < (b : ℝ) / goldenRatio ^ 2 := by linarith
  have hBasePos : 0 < betaUV / goldenRatio := div_pos hBeta hPhiPos
  refine ⟨hrGt, ?_, ?_⟩
  · intro y
    have hStep :
        radialEffectiveCoupling betaUV b (y + 1) =
          ((b : ℝ) / goldenRatio ^ 2) * radialEffectiveCoupling betaUV b y := by
      unfold radialEffectiveCoupling
      rw [pow_succ]
      ring
    have hPowGe1 : (1 : ℝ) ≤ ((b : ℝ) / goldenRatio ^ 2) ^ y :=
      one_le_pow₀ (le_of_lt hrGt)
    have hLower : betaUV / goldenRatio ≤ radialEffectiveCoupling betaUV b y := by
      unfold radialEffectiveCoupling
      nlinarith
    have hValPos : 0 < radialEffectiveCoupling betaUV b y := lt_of_lt_of_le hBasePos hLower
    have hGrow : radialEffectiveCoupling betaUV b y < radialEffectiveCoupling betaUV b (y + 1) := by
      rw [hStep]
      nlinarith
    exact ⟨hStep, hLower, hGrow⟩
  · intro M
    obtain ⟨Y, hY⟩ := geometric_pow_gt_of_one_lt hrGt (M / (betaUV / goldenRatio))
    refine ⟨Y, fun y hy => ?_⟩
    unfold radialEffectiveCoupling
    have hPowGt := hY y hy
    have hMul := mul_lt_mul_of_pos_left hPowGt hBasePos
    rwa [mul_div_cancel₀ _ (ne_of_gt hBasePos)] at hMul

private lemma nonCumulativeCoupling_decay (betaUV : ℝ) (hBeta : 0 < betaUV)
    (b : ℕ) (hb : 1 ≤ b) :
    (∀ y : ℕ,
      nonCumulativeCoupling betaUV b (y + 1) =
        (1 / goldenRatio ^ 2) * nonCumulativeCoupling betaUV b y ∧
      0 < nonCumulativeCoupling betaUV b (y + 1) ∧
      nonCumulativeCoupling betaUV b (y + 1) < (1 / 2) * nonCumulativeCoupling betaUV b y ∧
      nonCumulativeCoupling betaUV b (y + 1) < nonCumulativeCoupling betaUV b y) ∧
    (∀ ε : ℝ, 0 < ε → ∃ Y : ℕ, ∀ y : ℕ, Y ≤ y → nonCumulativeCoupling betaUV b y < ε) := by
  have hPhiPos : 0 < goldenRatio := goldenRatio_threshold_bounds.2.2.1
  have hGt2 : (2 : ℝ) < goldenRatio ^ 2 := goldenRatio_threshold_bounds.2.2.2.1
  have hInvLtHalf : 1 / goldenRatio ^ 2 < 1 / 2 := goldenRatio_threshold_bounds.2.2.2.2.2
  have hPhiSqPos : 0 < goldenRatio ^ 2 := by linarith
  have hbPos : (0 : ℝ) < (b : ℝ) := by exact_mod_cast hb
  have hBasePos : 0 < betaUV * (b : ℝ) / goldenRatio := div_pos (mul_pos hBeta hbPos) hPhiPos
  have hFactorForm : ∀ y : ℕ,
      nonCumulativeCoupling betaUV b y =
        (betaUV * (b : ℝ) / goldenRatio) * (1 / goldenRatio ^ 2) ^ y := by
    intro y
    unfold nonCumulativeCoupling
    have hPhiNe : goldenRatio ≠ 0 := ne_of_gt hPhiPos
    rw [div_pow, one_pow, ← pow_mul, pow_succ]
    field_simp [hPhiNe]
  refine ⟨?_, ?_⟩
  · intro y
    have hStep :
        nonCumulativeCoupling betaUV b (y + 1) =
          (1 / goldenRatio ^ 2) * nonCumulativeCoupling betaUV b y := by
      rw [hFactorForm (y + 1), hFactorForm y, pow_succ]
      ring
    have hPowPos : 0 < goldenRatio ^ (2 * y + 1) := pow_pos hPhiPos (2 * y + 1)
    have hValPos : 0 < nonCumulativeCoupling betaUV b y :=
      div_pos (mul_pos hBeta hbPos) hPowPos
    have hInvPos : 0 < 1 / goldenRatio ^ 2 := div_pos one_pos hPhiSqPos
    have hNextPos : 0 < nonCumulativeCoupling betaUV b (y + 1) := by
      rw [hStep]
      exact mul_pos hInvPos hValPos
    have hLtHalf :
        nonCumulativeCoupling betaUV b (y + 1) < (1 / 2) * nonCumulativeCoupling betaUV b y := by
      rw [hStep]
      nlinarith
    have hLtPrev :
        nonCumulativeCoupling betaUV b (y + 1) < nonCumulativeCoupling betaUV b y := by
      linarith
    exact ⟨hStep, hNextPos, hLtHalf, hLtPrev⟩
  · intro ε hEps
    have hInvPos : 0 < 1 / goldenRatio ^ 2 := div_pos one_pos hPhiSqPos
    have hInvLtOne : 1 / goldenRatio ^ 2 < 1 := by linarith
    obtain ⟨Y, hY⟩ := geometric_pow_lt_of_lt_one hInvPos hInvLtOne (div_pos hEps hBasePos)
    refine ⟨Y, fun y hy => ?_⟩
    rw [hFactorForm y]
    have hPowLt := hY y hy
    have hMul := mul_lt_mul_of_pos_left hPowLt hBasePos
    rwa [mul_div_cancel₀ _ (ne_of_gt hBasePos)] at hMul

/-- **Headline Theorem 2:** Exact `{3, 3, 3, 4, 3}` hyperbolic branching golden threshold and
    radial coupling survival. With `phi = (1 + sqrt 5) / 2`, `phi^2 = phi + 1 = (3 + sqrt 5) / 2`
    satisfies `2 < phi^2 < 3` and `1 / phi^2 < 1 / 2`. Under cumulative shell multiplicity `b^y`,
    `radialEffectiveCoupling betaUV b y = (betaUV / phi) * (b / phi^2)^y = betaUV * b^y / phi^(2 y + 1)`
    strictly decays geometrically to `0` for sub-critical `b in {1, 2}`, strictly grows unboundedly
    above `betaUV / phi` at every radial depth `y` for super-critical Coxeter branching `b >= 3`,
    and is sharply separated from the paired non-cumulative negative control `M_const(y) = b`,
    which strictly decays by `1 / phi^2 < 1 / 2` at every step `y` for every fixed `b >= 1`. -/
theorem thm_hyperbolic_branching_golden_threshold_and_radial_survival :
    (goldenRatio ^ 2 = goldenRatio + 1 ∧
      goldenRatio ^ 2 = (3 + Real.sqrt 5) / 2 ∧
      (2 : ℝ) < goldenRatio ^ 2 ∧
      goldenRatio ^ 2 < 3 ∧
      1 / goldenRatio ^ 2 < 1 / 2) ∧
    (∀ (betaUV : ℝ) (b y : ℕ),
      radialEffectiveCoupling betaUV b y = betaUV * (b : ℝ) ^ y / goldenRatio ^ (2 * y + 1)) ∧
    (∀ (betaUV : ℝ), 0 < betaUV → ∀ b : ℕ, (b = 1 ∨ b = 2) →
      0 < (b : ℝ) / goldenRatio ^ 2 ∧
      (b : ℝ) / goldenRatio ^ 2 < 1 ∧
      (∀ y : ℕ,
        radialEffectiveCoupling betaUV b (y + 1) =
          ((b : ℝ) / goldenRatio ^ 2) * radialEffectiveCoupling betaUV b y ∧
        0 < radialEffectiveCoupling betaUV b (y + 1) ∧
        radialEffectiveCoupling betaUV b (y + 1) < radialEffectiveCoupling betaUV b y) ∧
      (∀ ε : ℝ, 0 < ε → ∃ Y : ℕ, ∀ y : ℕ, Y ≤ y → radialEffectiveCoupling betaUV b y < ε)) ∧
    (∀ (betaUV : ℝ), 0 < betaUV → ∀ b : ℕ, 3 ≤ b →
      1 < (b : ℝ) / goldenRatio ^ 2 ∧
      (∀ y : ℕ,
        radialEffectiveCoupling betaUV b (y + 1) =
          ((b : ℝ) / goldenRatio ^ 2) * radialEffectiveCoupling betaUV b y ∧
        betaUV / goldenRatio ≤ radialEffectiveCoupling betaUV b y ∧
        radialEffectiveCoupling betaUV b y < radialEffectiveCoupling betaUV b (y + 1)) ∧
      (∀ M : ℝ, ∃ Y : ℕ, ∀ y : ℕ, Y ≤ y → M < radialEffectiveCoupling betaUV b y)) ∧
    (∀ (betaUV : ℝ), 0 < betaUV → ∀ b : ℕ, 1 ≤ b →
      (∀ y : ℕ,
        nonCumulativeCoupling betaUV b (y + 1) =
          (1 / goldenRatio ^ 2) * nonCumulativeCoupling betaUV b y ∧
        0 < nonCumulativeCoupling betaUV b (y + 1) ∧
        nonCumulativeCoupling betaUV b (y + 1) < (1 / 2) * nonCumulativeCoupling betaUV b y ∧
        nonCumulativeCoupling betaUV b (y + 1) < nonCumulativeCoupling betaUV b y) ∧
      (∀ ε : ℝ, 0 < ε → ∃ Y : ℕ, ∀ y : ℕ, Y ≤ y → nonCumulativeCoupling betaUV b y < ε)) := by
  obtain ⟨hSq1, hSq2, _, hGt2, hLt3, hInvHalf⟩ := goldenRatio_threshold_bounds
  exact ⟨⟨hSq1, hSq2, hGt2, hLt3, hInvHalf⟩,
    radialEffectiveCoupling_eq_warp_form,
    fun betaUV hBeta b hb => radialEffectiveCoupling_subcritical betaUV hBeta b hb,
    fun betaUV hBeta b hb => radialEffectiveCoupling_supercritical betaUV hBeta b hb,
    fun betaUV hBeta b hb => nonCumulativeCoupling_decay betaUV hBeta b hb⟩

/-! ## Section 3: Exact `Spin(7)` Cayley 4-Form SMG Singlet Gap and Chiral Boundary -/

/-- The seven octonionic `Cl(0, 7)` generator skew-symmetric index pairs on `R^8`, matching
    `OCTONION_CLIFFORD_PAIRS` in the numerical laboratory verbatim. -/
def octonionCliffordPairs : List (List (ℕ × ℕ)) :=
  [ [(1, 0), (3, 2), (5, 4), (6, 7)],
    [(2, 0), (1, 3), (6, 4), (7, 5)],
    [(3, 0), (2, 1), (7, 4), (5, 6)],
    [(4, 0), (1, 5), (2, 6), (3, 7)],
    [(5, 0), (4, 1), (2, 7), (6, 3)],
    [(6, 0), (7, 1), (4, 2), (3, 5)],
    [(7, 0), (1, 6), (5, 2), (4, 3)] ]

/-- Matrix entry `(G_k)_{a, b} in {-1, 0, +1}` of the `k`-th octonionic `Cl(0, 7)` generator. -/
def cliffordGammaEntry (pairs : List (ℕ × ℕ)) (a b : ℕ) : ℤ :=
  if pairs.contains (a, b) then 1
  else if pairs.contains (b, a) then -1
  else 0

/-- Unnormalized self-dual `Spin(7)` Cayley 4-form contraction
    `3 Omega_{abcd} = sum_{k=0..6} [G_k(a,b) G_k(c,d) + G_k(a,c) G_k(d,b) + G_k(a,d) G_k(b,c)]`. -/
def cayleyFourFormTripleSum (a b c d : ℕ) : ℤ :=
  octonionCliffordPairs.foldl
    (fun acc ps =>
      acc +
        cliffordGammaEntry ps a b * cliffordGammaEntry ps c d +
        cliffordGammaEntry ps a c * cliffordGammaEntry ps d b +
        cliffordGammaEntry ps a d * cliffordGammaEntry ps b c)
    0

/-- Ordered 4-index Cayley quartet `(a < b < c < d)` together with orientation sign `s in {+-1}`
    placing the unique `Spin(7)` singlet at eigenvalue `+14` of `W_Spin(7)`. -/
structure CayleyQuartet where
  idx0 : ℕ
  idx1 : ℕ
  idx2 : ℕ
  idx3 : ℕ
  sign : ℤ
  deriving DecidableEq

/-- The 14 signed `Spin(7)` Cayley 4-form quartets derived directly from `octonionCliffordPairs`. -/
def cayleyQuartets14 : List CayleyQuartet :=
  ((List.range 8).flatMap fun a =>
    (List.range 8).flatMap fun b =>
      (List.range 8).flatMap fun c =>
        (List.range 8).filterMap fun d =>
          if a < b ∧ b < c ∧ c < d then
            let s := cayleyFourFormTripleSum a b c d
            if s = 3 then some ⟨a, b, c, d, -1⟩
            else if s = -3 then some ⟨a, b, c, d, 1⟩
            else none
          else none)

/-- 4-bit population count (fermion number modulo 2 gives single-site parity). -/
def popcount4 (n : ℕ) : ℕ :=
  (n % 2) + ((n / 2) % 2) + ((n / 4) % 2) + ((n / 8) % 2)

/-- Jordan-Wigner action of Majorana operator `gamma_p` (`p in 0..7`) on 4-qubit basis state `st`
    (`0..15`), returning `(nextState, realCoeff, imagCoeff)`. -/
def applyMajorana4 (p st : ℕ) : ℕ × ℤ × ℤ :=
  let mode := p / 2
  let isY := p % 2 = 1
  let lowerMask := 2 ^ mode - 1
  let jwSign : ℤ := if popcount4 (st &&& lowerMask) % 2 = 0 then 1 else -1
  let bit := (st / 2 ^ mode) % 2
  let nextSt := st ^^^ (2 ^ mode)
  if !isY then (nextSt, jwSign, 0)
  else (nextSt, 0, if bit = 0 then jwSign else -jwSign)

/-- Right-to-left Jordan-Wigner action of `gamma_a gamma_b gamma_c gamma_d |st>`. -/
def applyMajoranaProd4 (a b c d st : ℕ) : ℕ × ℤ × ℤ :=
  [a, b, c, d].foldr
    (fun idx (acc : ℕ × ℤ × ℤ) =>
      let (curSt, curR, curI) := acc
      let (nxtSt, stepR, stepI) := applyMajorana4 idx curSt
      (nxtSt, curR * stepR - curI * stepI, curR * stepI + curI * stepR))
    (st, 1, 0)

/-- Real matrix entry `(r, c)` of the single-site `Spin(7)` Cayley 4-form operator `W_Spin(7)`. -/
def cayleyOperatorEntryZ (r c : Fin 16) : ℤ :=
  cayleyQuartets14.foldl
    (fun acc q =>
      let (nxtSt, valR, _) := applyMajoranaProd4 q.idx0 q.idx1 q.idx2 q.idx3 c.val
      if nxtSt = r.val then acc + q.sign * valR else acc)
    0

/-- Imaginary matrix entry `(r, c)` of `W_Spin(7)` (verified identically `0`). -/
def cayleyOperatorImagZ (r c : Fin 16) : ℤ :=
  cayleyQuartets14.foldl
    (fun acc q =>
      let (nxtSt, _, valI) := applyMajoranaProd4 q.idx0 q.idx1 q.idx2 q.idx3 c.val
      if nxtSt = r.val then acc + q.sign * valI else acc)
    0

/-- Exact `16 x 16` integer matrix of the single-site `Spin(7)` Cayley 4-form operator `W_Spin(7)`. -/
def cayleyOperatorZ : Matrix (Fin 16) (Fin 16) ℤ :=
  Matrix.of cayleyOperatorEntryZ

/-- Closed-form `16 x 16` matrix of `W_Spin(7)`: `0` on the 8 even-popcount (`8_s`) states,
    `-2` diagonal on `{1, 2, 4, 11, 13, 14}`, and `[[6, -8], [-8, 6]]` on `{7, 8}`. -/
def cayleyOperatorClosedEntryZ (r c : Fin 16) : ℤ :=
  if popcount4 r.val % 2 = 0 ∨ popcount4 c.val % 2 = 0 then 0
  else if r.val = 7 ∧ c.val = 7 then 6
  else if r.val = 8 ∧ c.val = 8 then 6
  else if (r.val = 7 ∧ c.val = 8) ∨ (r.val = 8 ∧ c.val = 7) then -8
  else if r = c then -2
  else 0

/-- Exact single-site mirror-wall four-fermion Hamiltonian `H_4f(g_4f) = -g_4f W_Spin(7)`. -/
def mirrorCayleyHam (g4f : ℝ) : Matrix (Fin 16) (Fin 16) ℝ :=
  (-g4f) • cayleyOperatorZ.map (Int.cast : ℤ → ℝ)

/-- Unique `Spin(7)` singlet ground-state eigenvector `|0111> - |1000>` (`7 -> 1, 8 -> -1`),
    supported strictly in the single-site odd-popcount sector (`popcount4 i % 2 = 1`). -/
def cayleySinglet : Fin 16 → ℝ :=
  fun i => if i.val = 7 then 1 else if i.val = 8 then -1 else 0

/-- Exact single-site same-parity odd-popcount (`popcount4 i % 2 = 1`, `7_v` vs `cayleySinglet`)
    SMG pairing gap `Delta_SMG = (+2 g_4f) - (-14 g_4f) = 16 g_4f`. -/
def smgSingletGap (g4f : ℝ) : ℝ :=
  16 * g4f

/-- Exact single-site fermion-number-changing even-popcount (`popcount4 i % 2 = 0`, `8_s` vs
    odd-popcount `cayleySinglet`) single-particle gap `m_mirror = 0 - (-14 g_4f) = 14 g_4f`. -/
def mirrorSingleParticleGap (g4f : ℝ) : ℝ :=
  14 * g4f

/-- Finite-`L_5` (`(L_5 + 1) x (L_5 + 1)`) zero-momentum radial Shamir domain-wall operator
    `A_{i, i} = 1 - M_5`, `A_{i, i + 1} = -1`, `0` otherwise, coupling physical wall `y = 0`
    to mirror wall `y = L_5`. -/
def shamirRadialMatrix (L5 : ℕ) (M5 : ℝ) : Matrix (Fin (L5 + 1)) (Fin (L5 + 1)) ℝ :=
  Matrix.of fun i j =>
    if i = j then 1 - M5
    else if i.val + 1 = j.val then -1
    else 0

/-- Exponentially localized physical-wall left-handed mode `psi_L(y) = (1 - M_5)^y` across
    radial layers `y in {0, ..., L_5}`. -/
def shamirWallMode (L5 : ℕ) (M5 : ℝ) : Fin (L5 + 1) → ℝ :=
  fun i => (1 - M5) ^ i.val

/-- Finite-`L_5` mirror-wall Majorana pairing block `g_mirror * E_{L_5, L_5}` supported strictly
    on the mirror boundary layer `y = L_5`. -/
def shamirMirrorWallMass (L5 : ℕ) (gMirror : ℝ) : Matrix (Fin (L5 + 1)) (Fin (L5 + 1)) ℝ :=
  Matrix.of fun i j => if i.val = L5 ∧ j.val = L5 then gMirror else 0

/-- Finite-`L_5` paired `2(L_5 + 1) x 2(L_5 + 1)` Shamir-mirror operator
    `K = [[-A^T, 0], [g_mirror E_{L_5, L_5}, A]]` matching the zero-momentum block of the
    laboratory's locally gauge-invariant paired domain-wall operator. -/
def shamirMirrorPairedMatrix (L5 : ℕ) (M5 gMirror : ℝ) :
    Matrix (Fin (L5 + 1) ⊕ Fin (L5 + 1)) (Fin (L5 + 1) ⊕ Fin (L5 + 1)) ℝ :=
  Matrix.fromBlocks
    (-(shamirRadialMatrix L5 M5)ᵀ)
    0
    (shamirMirrorWallMass L5 gMirror)
    (shamirRadialMatrix L5 M5)

/-- Explicit finite-`L_5` see-saw trial mode pairing the `y = 0` physical mode `shamirWallMode`
    with its `O((1 - M_5)^(L_5 + 1) / g_mirror)` mirror-wall counter-amplitude. -/
def shamirSeeSawMode (L5 : ℕ) (M5 gMirror : ℝ) : Fin (L5 + 1) ⊕ Fin (L5 + 1) → ℝ :=
  Sum.elim
    (fun i => -(((1 - M5) ^ (L5 + 1) / gMirror) * (1 - M5) ^ (L5 - i.val)))
    (shamirWallMode L5 M5)

private lemma cayleyQuartets14_length : cayleyQuartets14.length = 14 := by
  decide

private lemma cayleyOperatorImagZ_zero : ∀ r c : Fin 16, cayleyOperatorImagZ r c = 0 := by
  decide

private lemma cayleyOperatorEntryZ_eq_closed :
    ∀ r c : Fin 16, cayleyOperatorEntryZ r c = cayleyOperatorClosedEntryZ r c := by
  decide

private lemma cayleyOperatorZ_eq_closed :
    cayleyOperatorZ = Matrix.of cayleyOperatorClosedEntryZ := by
  ext r c
  exact cayleyOperatorEntryZ_eq_closed r c

private lemma cayleyOperatorZ_symm : cayleyOperatorZᵀ = cayleyOperatorZ := by
  rw [cayleyOperatorZ_eq_closed]
  ext r c
  simp only [Matrix.transpose_apply, Matrix.of_apply]
  revert r c
  decide

private lemma cayleyOperatorZ_trace_and_minpoly :
    Matrix.trace cayleyOperatorZ = 0 ∧
    Matrix.trace (cayleyOperatorZ * cayleyOperatorZ) = 224 ∧
    cayleyOperatorZ * (cayleyOperatorZ - (14 : ℤ) • 1) * (cayleyOperatorZ + (2 : ℤ) • 1) = 0 := by
  rw [cayleyOperatorZ_eq_closed]
  have hTr : Matrix.trace (Matrix.of cayleyOperatorClosedEntryZ) = 0 := by
    decide
  have hTrSq :
      Matrix.trace (Matrix.of cayleyOperatorClosedEntryZ * Matrix.of cayleyOperatorClosedEntryZ) =
        224 := by
    decide
  have hMinPoly :
      Matrix.of cayleyOperatorClosedEntryZ *
          (Matrix.of cayleyOperatorClosedEntryZ - (14 : ℤ) • 1) *
          (Matrix.of cayleyOperatorClosedEntryZ + (2 : ℤ) • 1) = 0 := by
    ext r c
    simp only [Matrix.mul_apply, Matrix.sub_apply, Matrix.add_apply, Matrix.smul_apply,
      Matrix.one_apply, Matrix.of_apply, Matrix.zero_apply, smul_eq_mul]
    revert r c
    decide
  exact ⟨hTr, hTrSq, hMinPoly⟩

private lemma sum_fin16 {α : Type} [AddCommMonoid α] (f : Fin 16 → α) :
    ∑ i : Fin 16, f i =
      f 0 + f 1 + f 2 + f 3 + f 4 + f 5 + f 6 + f 7 +
      f 8 + f 9 + f 10 + f 11 + f 12 + f 13 + f 14 + f 15 := by
  rw [Fin.sum_univ_succ, Fin.sum_univ_succ, Fin.sum_univ_succ, Fin.sum_univ_succ,
    Fin.sum_univ_succ, Fin.sum_univ_succ, Fin.sum_univ_succ, Fin.sum_univ_succ,
    Fin.sum_univ_succ, Fin.sum_univ_succ, Fin.sum_univ_succ, Fin.sum_univ_succ,
    Fin.sum_univ_succ, Fin.sum_univ_succ, Fin.sum_univ_succ, Fin.sum_univ_one]
  simp only [add_assoc]
  rfl

private lemma cayleySinglet_normSq : cayleySinglet ⬝ᵥ cayleySinglet = 2 := by
  rw [dotProduct, sum_fin16]
  norm_num [cayleySinglet]

private lemma mirrorCayleyHam_apply_closed (g4f : ℝ) (r c : Fin 16) :
    mirrorCayleyHam g4f r c = (-g4f) * (cayleyOperatorClosedEntryZ r c : ℝ) := by
  unfold mirrorCayleyHam
  rw [cayleyOperatorZ_eq_closed]
  simp [Matrix.smul_apply, Matrix.map_apply, Matrix.of_apply]

private lemma mirrorCayleyHam_mulVec_singlet (g4f : ℝ) :
    (mirrorCayleyHam g4f).mulVec cayleySinglet = (-14 * g4f) • cayleySinglet := by
  ext r
  simp only [Matrix.mulVec, dotProduct, Pi.smul_apply, smul_eq_mul,
    mirrorCayleyHam_apply_closed]
  rw [sum_fin16]
  fin_cases r <;>
    norm_num [cayleyOperatorClosedEntryZ, cayleySinglet, popcount4] <;>
    ring

private lemma mirrorCayleyHam_shifted_quadForm (g4f : ℝ) (v : Fin 16 → ℝ) :
    v ⬝ᵥ (mirrorCayleyHam g4f + (14 * g4f) • 1).mulVec v =
      g4f * (
        16 * (v 1 ^ 2 + v 2 ^ 2 + v 4 ^ 2 + v 11 ^ 2 + v 13 ^ 2 + v 14 ^ 2) +
        14 * (v 0 ^ 2 + v 3 ^ 2 + v 5 ^ 2 + v 6 ^ 2 + v 9 ^ 2 + v 10 ^ 2 + v 12 ^ 2 + v 15 ^ 2) +
        8 * (v 7 + v 8) ^ 2) := by
  have hRow : ∀ r : Fin 16,
      ((mirrorCayleyHam g4f + (14 * g4f) • 1).mulVec v) r =
        if r.val = 7 then g4f * (8 * (v 7 + v 8))
        else if r.val = 8 then g4f * (8 * (v 7 + v 8))
        else if popcount4 r.val % 2 = 0 then g4f * (14 * v r)
        else g4f * (16 * v r) := by
    intro r
    simp only [Matrix.mulVec, dotProduct, Matrix.add_apply, Matrix.smul_apply, smul_eq_mul,
      mirrorCayleyHam_apply_closed]
    rw [sum_fin16]
    fin_cases r <;>
      norm_num [cayleyOperatorClosedEntryZ, popcount4, Matrix.one_apply] <;>
      ring
  rw [dotProduct, sum_fin16]
  simp only [hRow]
  norm_num [popcount4]
  ring

private lemma dot_cayleySinglet_eq (v : Fin 16 → ℝ) :
    v ⬝ᵥ cayleySinglet = v 7 - v 8 := by
  rw [dotProduct, sum_fin16]
  norm_num [cayleySinglet]
  ring

private lemma dot_self_fin16 (v : Fin 16 → ℝ) :
    v ⬝ᵥ v =
      v 0 ^ 2 + v 1 ^ 2 + v 2 ^ 2 + v 3 ^ 2 + v 4 ^ 2 + v 5 ^ 2 + v 6 ^ 2 + v 7 ^ 2 +
      v 8 ^ 2 + v 9 ^ 2 + v 10 ^ 2 + v 11 ^ 2 + v 12 ^ 2 + v 13 ^ 2 + v 14 ^ 2 + v 15 ^ 2 := by
  rw [dotProduct, sum_fin16]
  ring

private lemma mirrorCayleyHam_pos_and_unique_ground (g4f : ℝ) (hg : 0 < g4f) (v : Fin 16 → ℝ) :
    0 ≤ v ⬝ᵥ (mirrorCayleyHam g4f + (14 * g4f) • 1).mulVec v ∧
    (v ⬝ᵥ (mirrorCayleyHam g4f + (14 * g4f) • 1).mulVec v = 0 ↔
      ∃ c : ℝ, v = c • cayleySinglet) := by
  rw [mirrorCayleyHam_shifted_quadForm g4f v]
  have hNonneg :
      0 ≤ g4f * (
        16 * (v 1 ^ 2 + v 2 ^ 2 + v 4 ^ 2 + v 11 ^ 2 + v 13 ^ 2 + v 14 ^ 2) +
        14 * (v 0 ^ 2 + v 3 ^ 2 + v 5 ^ 2 + v 6 ^ 2 + v 9 ^ 2 + v 10 ^ 2 + v 12 ^ 2 + v 15 ^ 2) +
        8 * (v 7 + v 8) ^ 2) := by
    positivity
  refine ⟨hNonneg, ?_⟩
  constructor
  · intro hZero
    have hSumZero :
        16 * (v 1 ^ 2 + v 2 ^ 2 + v 4 ^ 2 + v 11 ^ 2 + v 13 ^ 2 + v 14 ^ 2) +
        14 * (v 0 ^ 2 + v 3 ^ 2 + v 5 ^ 2 + v 6 ^ 2 + v 9 ^ 2 + v 10 ^ 2 + v 12 ^ 2 + v 15 ^ 2) +
        8 * (v 7 + v 8) ^ 2 = 0 := by
      rcases mul_eq_zero.mp hZero with hG | hS
      · linarith
      · exact hS
    have hs0 : 0 ≤ v 0 ^ 2 := sq_nonneg _
    have hs1 : 0 ≤ v 1 ^ 2 := sq_nonneg _
    have hs2 : 0 ≤ v 2 ^ 2 := sq_nonneg _
    have hs3 : 0 ≤ v 3 ^ 2 := sq_nonneg _
    have hs4 : 0 ≤ v 4 ^ 2 := sq_nonneg _
    have hs5 : 0 ≤ v 5 ^ 2 := sq_nonneg _
    have hs6 : 0 ≤ v 6 ^ 2 := sq_nonneg _
    have hs78 : 0 ≤ (v 7 + v 8) ^ 2 := sq_nonneg _
    have hs9 : 0 ≤ v 9 ^ 2 := sq_nonneg _
    have hs10 : 0 ≤ v 10 ^ 2 := sq_nonneg _
    have hs11 : 0 ≤ v 11 ^ 2 := sq_nonneg _
    have hs12 : 0 ≤ v 12 ^ 2 := sq_nonneg _
    have hs13 : 0 ≤ v 13 ^ 2 := sq_nonneg _
    have hs14 : 0 ≤ v 14 ^ 2 := sq_nonneg _
    have hs15 : 0 ≤ v 15 ^ 2 := sq_nonneg _
    have h0 : v 0 = 0 := sq_eq_zero_iff.mp (by linarith)
    have h1 : v 1 = 0 := sq_eq_zero_iff.mp (by linarith)
    have h2 : v 2 = 0 := sq_eq_zero_iff.mp (by linarith)
    have h3 : v 3 = 0 := sq_eq_zero_iff.mp (by linarith)
    have h4 : v 4 = 0 := sq_eq_zero_iff.mp (by linarith)
    have h5 : v 5 = 0 := sq_eq_zero_iff.mp (by linarith)
    have h6 : v 6 = 0 := sq_eq_zero_iff.mp (by linarith)
    have h78 : v 7 + v 8 = 0 := sq_eq_zero_iff.mp (by linarith)
    have h9 : v 9 = 0 := sq_eq_zero_iff.mp (by linarith)
    have h10 : v 10 = 0 := sq_eq_zero_iff.mp (by linarith)
    have h11 : v 11 = 0 := sq_eq_zero_iff.mp (by linarith)
    have h12 : v 12 = 0 := sq_eq_zero_iff.mp (by linarith)
    have h13 : v 13 = 0 := sq_eq_zero_iff.mp (by linarith)
    have h14 : v 14 = 0 := sq_eq_zero_iff.mp (by linarith)
    have h15 : v 15 = 0 := sq_eq_zero_iff.mp (by linarith)
    refine ⟨v 7, ?_⟩
    ext i
    fin_cases i <;> simp [cayleySinglet, h0, h1, h2, h3, h4, h5, h6, h9, h10, h11, h12, h13, h14, h15]
    linarith
  · rintro ⟨c, rfl⟩
    simp [cayleySinglet]

private lemma mirrorCayleyHam_orth_gap_lower (g4f : ℝ) (hg : 0 < g4f) (v : Fin 16 → ℝ)
    (hOrth : v ⬝ᵥ cayleySinglet = 0) :
    14 * g4f * (v ⬝ᵥ v) ≤ v ⬝ᵥ (mirrorCayleyHam g4f + (14 * g4f) • 1).mulVec v := by
  rw [dot_cayleySinglet_eq] at hOrth
  have hEq78 : v 7 = v 8 := by linarith
  rw [mirrorCayleyHam_shifted_quadForm g4f v, dot_self_fin16 v, hEq78]
  have hDiff :
      g4f * (
        16 * (v 1 ^ 2 + v 2 ^ 2 + v 4 ^ 2 + v 11 ^ 2 + v 13 ^ 2 + v 14 ^ 2) +
        14 * (v 0 ^ 2 + v 3 ^ 2 + v 5 ^ 2 + v 6 ^ 2 + v 9 ^ 2 + v 10 ^ 2 + v 12 ^ 2 + v 15 ^ 2) +
        8 * (v 8 + v 8) ^ 2) -
      14 * g4f * (
        v 0 ^ 2 + v 1 ^ 2 + v 2 ^ 2 + v 3 ^ 2 + v 4 ^ 2 + v 5 ^ 2 + v 6 ^ 2 + v 8 ^ 2 +
        v 8 ^ 2 + v 9 ^ 2 + v 10 ^ 2 + v 11 ^ 2 + v 12 ^ 2 + v 13 ^ 2 + v 14 ^ 2 + v 15 ^ 2) =
      2 * g4f * (v 1 ^ 2 + v 2 ^ 2 + v 4 ^ 2 + 2 * v 8 ^ 2 + v 11 ^ 2 + v 13 ^ 2 + v 14 ^ 2) := by
    ring
  have hNonneg :
      0 ≤ 2 * g4f * (v 1 ^ 2 + v 2 ^ 2 + v 4 ^ 2 + 2 * v 8 ^ 2 + v 11 ^ 2 + v 13 ^ 2 + v 14 ^ 2) := by
    positivity
  linarith

private lemma mirrorCayleyHam_same_parity_excited_gap (g4f : ℝ) (v : Fin 16 → ℝ)
    (hOrth : v ⬝ᵥ cayleySinglet = 0)
    (hOddOnly : ∀ i : Fin 16, popcount4 i.val % 2 = 0 → v i = 0) :
    v ⬝ᵥ (mirrorCayleyHam g4f + (14 * g4f) • 1).mulVec v = smgSingletGap g4f * (v ⬝ᵥ v) := by
  rw [dot_cayleySinglet_eq] at hOrth
  have hEq78 : v 7 = v 8 := by linarith
  have h0 : v 0 = 0 := hOddOnly 0 (by decide)
  have h3 : v 3 = 0 := hOddOnly 3 (by decide)
  have h5 : v 5 = 0 := hOddOnly 5 (by decide)
  have h6 : v 6 = 0 := hOddOnly 6 (by decide)
  have h9 : v 9 = 0 := hOddOnly 9 (by decide)
  have h10 : v 10 = 0 := hOddOnly 10 (by decide)
  have h12 : v 12 = 0 := hOddOnly 12 (by decide)
  have h15 : v 15 = 0 := hOddOnly 15 (by decide)
  rw [mirrorCayleyHam_shifted_quadForm g4f v, dot_self_fin16 v, smgSingletGap,
    h0, h3, h5, h6, h9, h10, h12, h15, hEq78]
  ring

private lemma mirrorCayleyHam_zero_mode_sector (g4f : ℝ) (v : Fin 16 → ℝ)
    (hEvenOnly : ∀ i : Fin 16, popcount4 i.val % 2 = 1 → v i = 0) :
    (mirrorCayleyHam g4f).mulVec v = 0 ∧
    v ⬝ᵥ (mirrorCayleyHam g4f + (14 * g4f) • 1).mulVec v =
      mirrorSingleParticleGap g4f * (v ⬝ᵥ v) := by
  have h1 : v 1 = 0 := hEvenOnly 1 (by decide)
  have h2 : v 2 = 0 := hEvenOnly 2 (by decide)
  have h4 : v 4 = 0 := hEvenOnly 4 (by decide)
  have h7 : v 7 = 0 := hEvenOnly 7 (by decide)
  have h8 : v 8 = 0 := hEvenOnly 8 (by decide)
  have h11 : v 11 = 0 := hEvenOnly 11 (by decide)
  have h13 : v 13 = 0 := hEvenOnly 13 (by decide)
  have h14 : v 14 = 0 := hEvenOnly 14 (by decide)
  constructor
  · ext r
    simp only [Matrix.mulVec, dotProduct, Pi.zero_apply, mirrorCayleyHam_apply_closed]
    rw [sum_fin16]
    fin_cases r <;>
      simp [cayleyOperatorClosedEntryZ, popcount4, h1, h2, h4, h7, h8, h11, h13, h14]
  · rw [mirrorCayleyHam_shifted_quadForm g4f v, dot_self_fin16 v, mirrorSingleParticleGap,
      h1, h2, h4, h7, h8, h11, h13, h14]
    ring

private lemma cayleySinglet_odd_popcount :
    ∀ i : Fin 16, popcount4 i.val % 2 = 0 → cayleySinglet i = 0 := by
  intro i hEven
  fin_cases i <;> simp [cayleySinglet, popcount4] at hEven ⊢

private lemma dot_self_pos_of_ne_zero {v : Fin 16 → ℝ} (hv : v ≠ 0) :
    0 < v ⬝ᵥ v := by
  have hEx : ∃ i : Fin 16, v i ≠ 0 := by
    by_contra hAll
    apply hv
    ext i
    by_contra hNe
    exact hAll ⟨i, hNe⟩
  obtain ⟨i, hi⟩ := hEx
  have hPosI : 0 < v i * v i := mul_self_pos.mpr hi
  have hLe : v i * v i ≤ ∑ j : Fin 16, v j * v j :=
    Finset.single_le_sum (fun j _ => mul_self_nonneg (v j)) (Finset.mem_univ i)
  exact lt_of_lt_of_le hPosI hLe

private lemma mirrorCayleyHam_orth_nonneg (g4f : ℝ) (hg : 0 < g4f) (v : Fin 16 → ℝ)
    (hOrth : v ⬝ᵥ cayleySinglet = 0) :
    0 ≤ v ⬝ᵥ (mirrorCayleyHam g4f).mulVec v := by
  have hShift := mirrorCayleyHam_orth_gap_lower g4f hg v hOrth
  have hExpand :
      v ⬝ᵥ (mirrorCayleyHam g4f + (14 * g4f) • (1 : Matrix (Fin 16) (Fin 16) ℝ)).mulVec v =
        v ⬝ᵥ (mirrorCayleyHam g4f).mulVec v + 14 * g4f * (v ⬝ᵥ v) := by
    rw [Matrix.add_mulVec, Matrix.smul_mulVec, Matrix.one_mulVec, dotProduct_add,
      dotProduct_smul, smul_eq_mul]
  linarith

private lemma mirrorCayleyHam_weyl_gap_stability (g4f η : ℝ) (hg : 0 < g4f)
    (hEtaLt : η < 7 * g4f) (V : Matrix (Fin 16) (Fin 16) ℝ)
    (hBound : ∀ u : Fin 16 → ℝ, |u ⬝ᵥ V.mulVec u| ≤ η * (u ⬝ᵥ u)) :
    0 < 14 * g4f - 2 * η ∧
    cayleySinglet ⬝ᵥ (mirrorCayleyHam g4f + V).mulVec cayleySinglet ≤
      (-14 * g4f + η) * (cayleySinglet ⬝ᵥ cayleySinglet) ∧
    (∀ v : Fin 16 → ℝ, v ⬝ᵥ cayleySinglet = 0 →
      (-η) * (v ⬝ᵥ v) ≤ v ⬝ᵥ (mirrorCayleyHam g4f + V).mulVec v) ∧
    (∀ v : Fin 16 → ℝ, v ⬝ᵥ cayleySinglet = 0 → v ≠ 0 →
      (cayleySinglet ⬝ᵥ (mirrorCayleyHam g4f + V).mulVec cayleySinglet) /
          (cayleySinglet ⬝ᵥ cayleySinglet) + (14 * g4f - 2 * η) ≤
        (v ⬝ᵥ (mirrorCayleyHam g4f + V).mulVec v) / (v ⬝ᵥ v)) ∧
    (∀ (w₁ w₂ : Fin 16 → ℝ) (lam1 lam2 : ℝ),
      w₁ ≠ 0 → w₂ ≠ 0 → w₁ ⬝ᵥ w₂ = 0 →
      (mirrorCayleyHam g4f + V).mulVec w₁ = lam1 • w₁ →
      (mirrorCayleyHam g4f + V).mulVec w₂ = lam2 • w₂ →
      ¬(lam1 < -η ∧ lam2 < -η)) := by
  have hMargin : 0 < 14 * g4f - 2 * η := by linarith
  have hSingUpper :
      cayleySinglet ⬝ᵥ (mirrorCayleyHam g4f + V).mulVec cayleySinglet ≤
        (-14 * g4f + η) * (cayleySinglet ⬝ᵥ cayleySinglet) := by
    rw [Matrix.add_mulVec, dotProduct_add, mirrorCayleyHam_mulVec_singlet, dotProduct_smul,
      smul_eq_mul]
    have hV := (abs_le.mp (hBound cayleySinglet)).2
    linarith
  have hOrthLower :
      ∀ v : Fin 16 → ℝ, v ⬝ᵥ cayleySinglet = 0 →
        (-η) * (v ⬝ᵥ v) ≤ v ⬝ᵥ (mirrorCayleyHam g4f + V).mulVec v := by
    intro v hOrth
    rw [Matrix.add_mulVec, dotProduct_add]
    have hH := mirrorCayleyHam_orth_nonneg g4f hg v hOrth
    have hV := (abs_le.mp (hBound v)).1
    linarith
  have hRayleighSep :
      ∀ v : Fin 16 → ℝ, v ⬝ᵥ cayleySinglet = 0 → v ≠ 0 →
        (cayleySinglet ⬝ᵥ (mirrorCayleyHam g4f + V).mulVec cayleySinglet) /
            (cayleySinglet ⬝ᵥ cayleySinglet) + (14 * g4f - 2 * η) ≤
          (v ⬝ᵥ (mirrorCayleyHam g4f + V).mulVec v) / (v ⬝ᵥ v) := by
    intro v hOrth hvNe
    have hSingPos : 0 < cayleySinglet ⬝ᵥ cayleySinglet := by
      rw [cayleySinglet_normSq]
      norm_num
    have hvPos : 0 < v ⬝ᵥ v := dot_self_pos_of_ne_zero hvNe
    have hR0 :
        (cayleySinglet ⬝ᵥ (mirrorCayleyHam g4f + V).mulVec cayleySinglet) /
            (cayleySinglet ⬝ᵥ cayleySinglet) ≤ -14 * g4f + η := by
      rw [div_le_iff₀ hSingPos]
      exact hSingUpper
    have hR1 :
        -η ≤ (v ⬝ᵥ (mirrorCayleyHam g4f + V).mulVec v) / (v ⬝ᵥ v) := by
      rw [le_div_iff₀ hvPos]
      exact hOrthLower v hOrth
    linarith
  have hWeylNonDeg :
      ∀ (w₁ w₂ : Fin 16 → ℝ) (lam1 lam2 : ℝ),
        w₁ ≠ 0 → w₂ ≠ 0 → w₁ ⬝ᵥ w₂ = 0 →
        (mirrorCayleyHam g4f + V).mulVec w₁ = lam1 • w₁ →
        (mirrorCayleyHam g4f + V).mulVec w₂ = lam2 • w₂ →
        ¬(lam1 < -η ∧ lam2 < -η) := by
    intro w₁ w₂ lam1 lam2 hw1 hw2 hW12 hEig1 hEig2 ⟨hL1, hL2⟩
    have hPos1 : 0 < w₁ ⬝ᵥ w₁ := dot_self_pos_of_ne_zero hw1
    have hPos2 : 0 < w₂ ⬝ᵥ w₂ := dot_self_pos_of_ne_zero hw2
    have hW21 : w₂ ⬝ᵥ w₁ = 0 := by rw [dotProduct_comm, hW12]
    let a : ℝ := w₂ ⬝ᵥ cayleySinglet
    let b : ℝ := -(w₁ ⬝ᵥ cayleySinglet)
    by_cases hBothZero : a = 0 ∧ b = 0
    · have hW1Orth : w₁ ⬝ᵥ cayleySinglet = 0 := by
        dsimp [b] at hBothZero
        linarith
      have hLow := hOrthLower w₁ hW1Orth
      rw [hEig1, dotProduct_smul, smul_eq_mul] at hLow
      nlinarith
    · let u : Fin 16 → ℝ := a • w₁ + b • w₂
      have huOrth : u ⬝ᵥ cayleySinglet = 0 := by
        dsimp [u, a, b]
        rw [add_dotProduct, smul_dotProduct, smul_dotProduct, smul_eq_mul, smul_eq_mul]
        ring
      have huNorm : u ⬝ᵥ u = a ^ 2 * (w₁ ⬝ᵥ w₁) + b ^ 2 * (w₂ ⬝ᵥ w₂) := by
        dsimp [u]
        rw [add_dotProduct, dotProduct_add, dotProduct_add,
          smul_dotProduct, smul_dotProduct, smul_dotProduct, smul_dotProduct,
          dotProduct_smul, dotProduct_smul, dotProduct_smul, dotProduct_smul,
          hW12, hW21]
        simp only [smul_eq_mul]
        ring
      have huQuad :
          u ⬝ᵥ (mirrorCayleyHam g4f + V).mulVec u =
            a ^ 2 * lam1 * (w₁ ⬝ᵥ w₁) + b ^ 2 * lam2 * (w₂ ⬝ᵥ w₂) := by
        have hMulU :
            (mirrorCayleyHam g4f + V).mulVec u = (a * lam1) • w₁ + (b * lam2) • w₂ := by
          dsimp [u]
          rw [Matrix.mulVec_add, Matrix.mulVec_smul, Matrix.mulVec_smul, hEig1, hEig2,
            smul_smul, smul_smul]
        rw [hMulU]
        dsimp [u]
        rw [add_dotProduct, dotProduct_add, dotProduct_add,
          smul_dotProduct, smul_dotProduct, smul_dotProduct, smul_dotProduct,
          dotProduct_smul, dotProduct_smul, dotProduct_smul, dotProduct_smul,
          hW12, hW21]
        simp only [smul_eq_mul]
        ring
      have hLow := hOrthLower u huOrth
      rw [huQuad, huNorm] at hLow
      have hTerm1 : a ^ 2 * lam1 * (w₁ ⬝ᵥ w₁) ≤ a ^ 2 * (-η) * (w₁ ⬝ᵥ w₁) := by
        have h1 : 0 ≤ a ^ 2 * (w₁ ⬝ᵥ w₁) := by positivity
        nlinarith
      have hTerm2 : b ^ 2 * lam2 * (w₂ ⬝ᵥ w₂) ≤ b ^ 2 * (-η) * (w₂ ⬝ᵥ w₂) := by
        have h2 : 0 ≤ b ^ 2 * (w₂ ⬝ᵥ w₂) := by positivity
        nlinarith
      have hStrict :
          a ^ 2 * lam1 * (w₁ ⬝ᵥ w₁) + b ^ 2 * lam2 * (w₂ ⬝ᵥ w₂) <
            (-η) * (a ^ 2 * (w₁ ⬝ᵥ w₁) + b ^ 2 * (w₂ ⬝ᵥ w₂)) := by
        by_cases ha : a = 0
        · have hb : b ≠ 0 := fun hb0 => hBothZero ⟨ha, hb0⟩
          have hbPos : 0 < b ^ 2 * (w₂ ⬝ᵥ w₂) := mul_pos (sq_pos_of_ne_zero hb) hPos2
          rw [ha]
          nlinarith
        · have haPos : 0 < a ^ 2 * (w₁ ⬝ᵥ w₁) := mul_pos (sq_pos_of_ne_zero ha) hPos1
          nlinarith
      linarith
  exact ⟨hMargin, hSingUpper, hOrthLower, hRayleighSep, hWeylNonDeg⟩

private lemma shamirRadialMatrix_mulVec_wallMode (L5 : ℕ) (M5 : ℝ) (i : Fin (L5 + 1)) :
    ((shamirRadialMatrix L5 M5).mulVec (shamirWallMode L5 M5)) i =
      if i.val = L5 then (1 - M5) ^ (L5 + 1) else 0 := by
  simp only [Matrix.mulVec, dotProduct, shamirRadialMatrix, shamirWallMode, Matrix.of_apply]
  by_cases hLast : i.val = L5
  · simp only [hLast, ↓reduceIte]
    rw [Finset.sum_eq_single i]
    · simp only [↓reduceIte, hLast, pow_succ]
      ring
    · intro j _ hji
      have hNe1 : i ≠ j := hji.symm
      have hNe2 : L5 + 1 ≠ j.val := by omega
      simp [hNe1, hNe2]
    · intro hNotMem
      exact absurd (Finset.mem_univ i) hNotMem
  · simp only [hLast, ↓reduceIte]
    have hLt : i.val < L5 := by omega
    let iNext : Fin (L5 + 1) := ⟨i.val + 1, Nat.succ_lt_succ hLt⟩
    have hNe : i ≠ iNext := by
      intro hEq
      have hVal := congrArg Fin.val hEq
      dsimp [iNext] at hVal
      omega
    have hSplit1 := Finset.add_sum_erase Finset.univ
      (fun j : Fin (L5 + 1) =>
        (if i = j then 1 - M5 else if i.val + 1 = j.val then -1 else 0) * (1 - M5) ^ j.val)
      (Finset.mem_univ i)
    have hMemNext : iNext ∈ Finset.univ.erase i := Finset.mem_erase.mpr ⟨hNe.symm, Finset.mem_univ _⟩
    have hSplit2 := Finset.add_sum_erase (Finset.univ.erase i)
      (fun j : Fin (L5 + 1) =>
        (if i = j then 1 - M5 else if i.val + 1 = j.val then -1 else 0) * (1 - M5) ^ j.val)
      hMemNext
    have hRestZero :
        ∑ j ∈ (Finset.univ.erase i).erase iNext,
          (if i = j then 1 - M5 else if i.val + 1 = j.val then -1 else 0) * (1 - M5) ^ j.val = 0 := by
      refine Finset.sum_eq_zero fun j hj => ?_
      have hj1 : j ≠ iNext := (Finset.mem_erase.mp hj).1
      have hj2 : j ≠ i := (Finset.mem_erase.mp (Finset.mem_erase.mp hj).2).1
      have hValNe : i.val + 1 ≠ j.val := by
        intro hEq
        apply hj1
        ext
        exact hEq.symm
      simp [hj2.symm, hValNe]
    rw [← hSplit1, ← hSplit2, hRestZero, add_zero]
    simp only [↓reduceIte, hNe, iNext, pow_succ]
    ring

private lemma shamirWallMode_normSq_ge_one (L5 : ℕ) (M5 : ℝ) :
    1 ≤ shamirWallMode L5 M5 ⬝ᵥ shamirWallMode L5 M5 := by
  let z0 : Fin (L5 + 1) := ⟨0, Nat.succ_pos L5⟩
  have hLe :
      shamirWallMode L5 M5 z0 * shamirWallMode L5 M5 z0 ≤
        ∑ j : Fin (L5 + 1), shamirWallMode L5 M5 j * shamirWallMode L5 M5 j :=
    Finset.single_le_sum (fun j _ => mul_self_nonneg _) (Finset.mem_univ z0)
  have hZeroVal : shamirWallMode L5 M5 z0 * shamirWallMode L5 M5 z0 = 1 := by
    simp [shamirWallMode, z0]
  simpa only [dotProduct, hZeroVal] using hLe

private lemma shamirWallMode_residual_normSq (L5 : ℕ) (M5 : ℝ) :
    (shamirRadialMatrix L5 M5).mulVec (shamirWallMode L5 M5) ⬝ᵥ
      (shamirRadialMatrix L5 M5).mulVec (shamirWallMode L5 M5) =
      (1 - M5) ^ (2 * L5 + 2) := by
  let zLast : Fin (L5 + 1) := ⟨L5, Nat.lt_succ_self L5⟩
  rw [dotProduct]
  have hSingle :
      ∑ i : Fin (L5 + 1),
          ((shamirRadialMatrix L5 M5).mulVec (shamirWallMode L5 M5)) i *
          ((shamirRadialMatrix L5 M5).mulVec (shamirWallMode L5 M5)) i =
        ((shamirRadialMatrix L5 M5).mulVec (shamirWallMode L5 M5)) zLast *
          ((shamirRadialMatrix L5 M5).mulVec (shamirWallMode L5 M5)) zLast := by
    refine Finset.sum_eq_single zLast ?_ ?_
    · intro i _ hiNe
      have hValNe : i.val ≠ L5 := by
        intro hEq
        apply hiNe
        ext
        exact hEq
      rw [shamirRadialMatrix_mulVec_wallMode]
      simp only [hValNe, ↓reduceIte, mul_zero]
    · intro hNotMem
      exact absurd (Finset.mem_univ zLast) hNotMem
  rw [hSingle, shamirRadialMatrix_mulVec_wallMode]
  simp only [zLast, ↓reduceIte]
  rw [← pow_add]
  congr 1
  omega

private lemma shamirMirrorPairedMatrix_mulVec_seeSaw (L5 : ℕ) (M5 gMirror : ℝ)
    (hg : gMirror ≠ 0) :
    (∀ i : Fin (L5 + 1),
      ((shamirMirrorPairedMatrix L5 M5 gMirror).mulVec (shamirSeeSawMode L5 M5 gMirror)) (Sum.inl i) =
        if i.val = 0 then (1 - M5) ^ (2 * L5 + 2) / gMirror else 0) ∧
    (∀ i : Fin (L5 + 1),
      ((shamirMirrorPairedMatrix L5 M5 gMirror).mulVec (shamirSeeSawMode L5 M5 gMirror)) (Sum.inr i) =
        0) := by
  constructor
  · intro i
    unfold shamirMirrorPairedMatrix shamirSeeSawMode
    rw [Matrix.fromBlocks_mulVec]
    simp only [Sum.elim_inl, Matrix.zero_mulVec, add_zero, Matrix.mulVec, dotProduct,
      Function.comp_apply, Matrix.neg_apply, Matrix.transpose_apply, shamirRadialMatrix,
      Matrix.of_apply]
    by_cases hZero : i.val = 0
    · simp only [hZero, ↓reduceIte]
      rw [Finset.sum_eq_single i]
      · simp only [↓reduceIte, hZero, Nat.sub_zero]
        have hExp : (1 - M5) ^ (2 * L5 + 2) = (1 - M5) * (1 - M5) ^ (L5 + 1) * (1 - M5) ^ L5 := by
          rw [← pow_succ', ← pow_add]
          congr 1
          omega
        rw [hExp]
        ring
      · intro j _ hji
        simp [hji]
      · intro hNotMem
        exact absurd (Finset.mem_univ i) hNotMem
    · simp only [hZero, ↓reduceIte]
      have hPos : 0 < i.val := by omega
      let iPrev : Fin (L5 + 1) := ⟨i.val - 1, by omega⟩
      have hNe : i ≠ iPrev := by
        intro hEq
        have hVal := congrArg Fin.val hEq
        dsimp [iPrev] at hVal
        omega
      have hSplit1 := Finset.add_sum_erase Finset.univ
        (fun j : Fin (L5 + 1) =>
          -(if j = i then 1 - M5 else if j.val + 1 = i.val then -1 else 0) *
            -(((1 - M5) ^ (L5 + 1) / gMirror) * (1 - M5) ^ (L5 - j.val)))
        (Finset.mem_univ i)
      have hMemPrev : iPrev ∈ Finset.univ.erase i :=
        Finset.mem_erase.mpr ⟨hNe.symm, Finset.mem_univ _⟩
      have hSplit2 := Finset.add_sum_erase (Finset.univ.erase i)
        (fun j : Fin (L5 + 1) =>
          -(if j = i then 1 - M5 else if j.val + 1 = i.val then -1 else 0) *
            -(((1 - M5) ^ (L5 + 1) / gMirror) * (1 - M5) ^ (L5 - j.val)))
        hMemPrev
      have hRestZero :
          ∑ j ∈ (Finset.univ.erase i).erase iPrev,
            -(if j = i then 1 - M5 else if j.val + 1 = i.val then -1 else 0) *
              -(((1 - M5) ^ (L5 + 1) / gMirror) * (1 - M5) ^ (L5 - j.val)) = 0 := by
        refine Finset.sum_eq_zero fun j hj => ?_
        have hj1 : j ≠ iPrev := (Finset.mem_erase.mp hj).1
        have hj2 : j ≠ i := (Finset.mem_erase.mp (Finset.mem_erase.mp hj).2).1
        have hValNe : j.val + 1 ≠ i.val := by
          intro hEq
          apply hj1
          ext
          dsimp [iPrev]
          omega
        simp [hj2, hValNe]
      have hPrevSucc : iPrev.val + 1 = i.val := by
        dsimp [iPrev]
        omega
      have hSubEq : L5 - iPrev.val = (L5 - i.val) + 1 := by
        dsimp [iPrev]
        omega
      rw [← hSplit1, ← hSplit2, hRestZero, add_zero]
      simp only [↓reduceIte, hNe.symm, hPrevSucc, hSubEq, pow_succ]
      ring
  · intro i
    unfold shamirMirrorPairedMatrix shamirSeeSawMode
    rw [Matrix.fromBlocks_mulVec]
    simp only [Sum.elim_inr, Pi.add_apply]
    have hRight :
        ((shamirRadialMatrix L5 M5).mulVec (shamirWallMode L5 M5)) i =
          if i.val = L5 then (1 - M5) ^ (L5 + 1) else 0 :=
      shamirRadialMatrix_mulVec_wallMode L5 M5 i
    have hLeft :
        ((shamirMirrorWallMass L5 gMirror).mulVec
          (fun j : Fin (L5 + 1) => -(((1 - M5) ^ (L5 + 1) / gMirror) * (1 - M5) ^ (L5 - j.val)))) i =
          if i.val = L5 then -((1 - M5) ^ (L5 + 1)) else 0 := by
      simp only [Matrix.mulVec, dotProduct, shamirMirrorWallMass, Matrix.of_apply]
      by_cases hLast : i.val = L5
      · simp only [hLast, ↓reduceIte]
        let zLast : Fin (L5 + 1) := ⟨L5, Nat.lt_succ_self L5⟩
        rw [Finset.sum_eq_single zLast]
        · simp only [zLast, and_self, ↓reduceIte, Nat.sub_self, pow_zero, mul_one]
          field_simp [hg]
        · intro j _ hne
          have hjNe : j.val ≠ L5 := by
            intro hEq
            apply hne
            ext
            exact hEq
          simp [hjNe]
        · intro hNotMem
          exact absurd (Finset.mem_univ zLast) hNotMem
      · simp only [hLast, ↓reduceIte]
        refine Finset.sum_eq_zero fun j _ => ?_
        simp
    change
      ((shamirMirrorWallMass L5 gMirror).mulVec
        (fun j : Fin (L5 + 1) => -(((1 - M5) ^ (L5 + 1) / gMirror) * (1 - M5) ^ (L5 - j.val)))) i +
        ((shamirRadialMatrix L5 M5).mulVec (shamirWallMode L5 M5)) i = 0
    rw [hLeft, hRight]
    by_cases hLast : i.val = L5
    · simp only [hLast, ↓reduceIte]
      ring
    · simp only [hLast, ↓reduceIte, add_zero]

private lemma shamirSeeSawMode_normSq_ge_one (L5 : ℕ) (M5 gMirror : ℝ) :
    1 ≤ shamirSeeSawMode L5 M5 gMirror ⬝ᵥ shamirSeeSawMode L5 M5 gMirror := by
  let z0 : Fin (L5 + 1) ⊕ Fin (L5 + 1) := Sum.inr ⟨0, Nat.succ_pos L5⟩
  have hLe :
      shamirSeeSawMode L5 M5 gMirror z0 * shamirSeeSawMode L5 M5 gMirror z0 ≤
        ∑ j : Fin (L5 + 1) ⊕ Fin (L5 + 1),
          shamirSeeSawMode L5 M5 gMirror j * shamirSeeSawMode L5 M5 gMirror j :=
    Finset.single_le_sum (fun j _ => mul_self_nonneg _) (Finset.mem_univ z0)
  have hZeroVal : shamirSeeSawMode L5 M5 gMirror z0 * shamirSeeSawMode L5 M5 gMirror z0 = 1 := by
    simp [shamirSeeSawMode, shamirWallMode, z0]
  simpa only [dotProduct, hZeroVal] using hLe

private lemma shamirSeeSawMode_residual_normSq (L5 : ℕ) (M5 gMirror : ℝ) (hg : gMirror ≠ 0) :
    (shamirMirrorPairedMatrix L5 M5 gMirror).mulVec (shamirSeeSawMode L5 M5 gMirror) ⬝ᵥ
      (shamirMirrorPairedMatrix L5 M5 gMirror).mulVec (shamirSeeSawMode L5 M5 gMirror) =
      ((1 - M5) ^ (2 * L5 + 2) / gMirror) ^ 2 := by
  obtain ⟨hTop, hBot⟩ := shamirMirrorPairedMatrix_mulVec_seeSaw L5 M5 gMirror hg
  let z0 : Fin (L5 + 1) ⊕ Fin (L5 + 1) := Sum.inl ⟨0, Nat.succ_pos L5⟩
  rw [dotProduct]
  have hSingle :
      ∑ idx : Fin (L5 + 1) ⊕ Fin (L5 + 1),
          ((shamirMirrorPairedMatrix L5 M5 gMirror).mulVec (shamirSeeSawMode L5 M5 gMirror)) idx *
          ((shamirMirrorPairedMatrix L5 M5 gMirror).mulVec (shamirSeeSawMode L5 M5 gMirror)) idx =
        ((shamirMirrorPairedMatrix L5 M5 gMirror).mulVec (shamirSeeSawMode L5 M5 gMirror)) z0 *
          ((shamirMirrorPairedMatrix L5 M5 gMirror).mulVec (shamirSeeSawMode L5 M5 gMirror)) z0 := by
    refine Finset.sum_eq_single z0 ?_ ?_
    · intro idx _ hne
      cases idx with
      | inl i =>
        have hiNe : i.val ≠ 0 := by
          intro hEq
          apply hne
          congr 1
          ext
          exact hEq
        rw [hTop i]
        simp only [hiNe, ↓reduceIte, mul_zero]
      | inr i =>
        rw [hBot i]
        ring
    · intro hNotMem
      exact absurd (Finset.mem_univ z0) hNotMem
  rw [hSingle, hTop ⟨0, Nat.succ_pos L5⟩]
  simp only [↓reduceIte, sq]

/-- **Headline Theorem 3:** Exact single-site `Spin(7)` Cayley 4-form spectrum, Weyl perturbative
    gap stability, and finite-`L_5` Shamir domain-wall exponential decay and see-saw scaling.
    Directly from the 7 octonionic `Cl(0, 7)` generators (`14` signed quartets), the real symmetric
    `16 x 16` operator `W_Spin(7)` satisfies `Tr(W) = 0`, `Tr(W^2) = 224`, and minimal polynomial
    `W (W - 14 I)(W + 2 I) = 0`, uniquely forcing spectrum `{-2 (7x), 0 (8x), +14 (1x)}`. Under
    `H_4f = -g_4f W_Spin(7)` with `g_4f > 0`, `|0111> - |1000>` is the unique odd-popcount singlet
    ground state at energy `-14 g_4f`, separated from the 7 odd-popcount `7_v` states by
    `Delta_SMG = 16 g_4f`, from the 8 even-popcount `8_s` states by `m_mirror = 14 g_4f` (exact
    ratio `16 / 14 = 8 / 7`), and from all 15 orthogonal states by at least `14 g_4f`. For any
    real perturbation `V` bounded by `|u^T V u| <= eta ||u||^2` with `0 <= eta < 7 g_4f`, the
    Rayleigh quotient separation stays `>= 14 g_4f - 2 eta > 0` and no two orthogonal eigenvectors
    of `H_4f + V` can lie below `-eta` (Weyl ground-state non-degeneracy). Independently, on any
    finite-`L_5` Shamir slab with `0 < M_5 < 1` (e.g. `M_5 = 3 / 4`, `1 - M_5 = 1 / 4`), the
    left-handed wall mode decays as `(1 - M_5)^L_5` with strictly positive finite-`L_5` residual
    Rayleigh quotient `<= (1 - M_5)^(2 L_5 + 2)` (and `<= ((1 - M_5)^(2 L_5 + 2) / g_mirror)^2`
    under mirror-wall Majorana pairing `g_mirror > 0`), vanishing geometrically as `L_5 -> infty`;
    at the `g_4f = 0` negative control, `mirrorCayleyHam 0 = 0` and all 16 states are degenerate. -/
theorem thm_spin7_cayley_smg_singlet_gap_and_chiral_boundary :
    (cayleyQuartets14.length = 14 ∧
      (∀ r c : Fin 16, cayleyOperatorImagZ r c = 0) ∧
      cayleyOperatorZᵀ = cayleyOperatorZ ∧
      Matrix.trace cayleyOperatorZ = 0 ∧
      Matrix.trace (cayleyOperatorZ * cayleyOperatorZ) = 224 ∧
      cayleyOperatorZ * (cayleyOperatorZ - (14 : ℤ) • 1) * (cayleyOperatorZ + (2 : ℤ) • 1) = 0 ∧
      ((7 : ℤ) * (-2) + 8 * 0 + 1 * 14 = 0 ∧
        (7 : ℤ) * (-2) ^ 2 + 8 * 0 ^ 2 + 1 * 14 ^ 2 = 224 ∧
        ∀ mNeg2 m0 m14 : ℤ,
          mNeg2 + m0 + m14 = 16 →
          -2 * mNeg2 + 14 * m14 = 0 →
          4 * mNeg2 + 196 * m14 = 224 →
          mNeg2 = 7 ∧ m0 = 8 ∧ m14 = 1)) ∧
    (cayleySinglet ⬝ᵥ cayleySinglet = 2 ∧
      (∀ i : Fin 16, popcount4 i.val % 2 = 0 → cayleySinglet i = 0) ∧
      (∀ g4f : ℝ, (mirrorCayleyHam g4f).mulVec cayleySinglet = (-14 * g4f) • cayleySinglet) ∧
      (∀ g4f : ℝ, 0 < g4f →
        0 < mirrorSingleParticleGap g4f ∧
        mirrorSingleParticleGap g4f = 14 * g4f ∧
        0 < smgSingletGap g4f ∧
        smgSingletGap g4f = 16 * g4f ∧
        smgSingletGap g4f / mirrorSingleParticleGap g4f = 8 / 7 ∧
        (∀ v : Fin 16 → ℝ,
          0 ≤ v ⬝ᵥ (mirrorCayleyHam g4f + (14 * g4f) • 1).mulVec v ∧
          (v ⬝ᵥ (mirrorCayleyHam g4f + (14 * g4f) • 1).mulVec v = 0 ↔
            ∃ c : ℝ, v = c • cayleySinglet)) ∧
        (∀ v : Fin 16 → ℝ, v ⬝ᵥ cayleySinglet = 0 →
          14 * g4f * (v ⬝ᵥ v) ≤ v ⬝ᵥ (mirrorCayleyHam g4f + (14 * g4f) • 1).mulVec v) ∧
        (∀ v : Fin 16 → ℝ, v ⬝ᵥ cayleySinglet = 0 →
          (∀ i : Fin 16, popcount4 i.val % 2 = 0 → v i = 0) →
          v ⬝ᵥ (mirrorCayleyHam g4f + (14 * g4f) • 1).mulVec v =
            smgSingletGap g4f * (v ⬝ᵥ v)) ∧
        (∀ v : Fin 16 → ℝ,
          (∀ i : Fin 16, popcount4 i.val % 2 = 1 → v i = 0) →
          (mirrorCayleyHam g4f).mulVec v = 0 ∧
          v ⬝ᵥ (mirrorCayleyHam g4f + (14 * g4f) • 1).mulVec v =
            mirrorSingleParticleGap g4f * (v ⬝ᵥ v)))) ∧
    (∀ (g4f η : ℝ), 0 < g4f → 0 ≤ η → η < 7 * g4f →
      ∀ (V : Matrix (Fin 16) (Fin 16) ℝ),
        (∀ u : Fin 16 → ℝ, |u ⬝ᵥ V.mulVec u| ≤ η * (u ⬝ᵥ u)) →
        0 < 14 * g4f - 2 * η ∧
        cayleySinglet ⬝ᵥ (mirrorCayleyHam g4f + V).mulVec cayleySinglet ≤
          (-14 * g4f + η) * (cayleySinglet ⬝ᵥ cayleySinglet) ∧
        (∀ v : Fin 16 → ℝ, v ⬝ᵥ cayleySinglet = 0 →
          (-η) * (v ⬝ᵥ v) ≤ v ⬝ᵥ (mirrorCayleyHam g4f + V).mulVec v) ∧
        (∀ v : Fin 16 → ℝ, v ⬝ᵥ cayleySinglet = 0 → v ≠ 0 →
          (cayleySinglet ⬝ᵥ (mirrorCayleyHam g4f + V).mulVec cayleySinglet) /
              (cayleySinglet ⬝ᵥ cayleySinglet) + (14 * g4f - 2 * η) ≤
            (v ⬝ᵥ (mirrorCayleyHam g4f + V).mulVec v) / (v ⬝ᵥ v)) ∧
        (∀ (w₁ w₂ : Fin 16 → ℝ) (lam1 lam2 : ℝ),
          w₁ ≠ 0 → w₂ ≠ 0 → w₁ ⬝ᵥ w₂ = 0 →
          (mirrorCayleyHam g4f + V).mulVec w₁ = lam1 • w₁ →
          (mirrorCayleyHam g4f + V).mulVec w₂ = lam2 • w₂ →
          ¬(lam1 < -η ∧ lam2 < -η))) ∧
    ((∀ (M5 : ℝ), 0 < M5 → M5 < 1 →
      (∀ L5 : ℕ,
        shamirWallMode L5 M5 ⟨0, Nat.succ_pos L5⟩ = 1 ∧
        shamirWallMode L5 M5 ⟨L5, Nat.lt_succ_self L5⟩ = (1 - M5) ^ L5 ∧
        (∀ i : Fin (L5 + 1), i.val < L5 →
          ((shamirRadialMatrix L5 M5).mulVec (shamirWallMode L5 M5)) i = 0) ∧
        ((shamirRadialMatrix L5 M5).mulVec (shamirWallMode L5 M5)) ⟨L5, Nat.lt_succ_self L5⟩ =
          (1 - M5) ^ (L5 + 1) ∧
        0 < ((shamirRadialMatrix L5 M5).mulVec (shamirWallMode L5 M5) ⬝ᵥ
              (shamirRadialMatrix L5 M5).mulVec (shamirWallMode L5 M5)) /
            (shamirWallMode L5 M5 ⬝ᵥ shamirWallMode L5 M5) ∧
        ((shamirRadialMatrix L5 M5).mulVec (shamirWallMode L5 M5) ⬝ᵥ
          (shamirRadialMatrix L5 M5).mulVec (shamirWallMode L5 M5)) /
            (shamirWallMode L5 M5 ⬝ᵥ shamirWallMode L5 M5) ≤
          (1 - M5) ^ (2 * L5 + 2)) ∧
      (∀ (gMirror : ℝ), 0 < gMirror → ∀ L5 : ℕ,
        0 < ((shamirMirrorPairedMatrix L5 M5 gMirror).mulVec (shamirSeeSawMode L5 M5 gMirror) ⬝ᵥ
              (shamirMirrorPairedMatrix L5 M5 gMirror).mulVec (shamirSeeSawMode L5 M5 gMirror)) /
            (shamirSeeSawMode L5 M5 gMirror ⬝ᵥ shamirSeeSawMode L5 M5 gMirror) ∧
        ((shamirMirrorPairedMatrix L5 M5 gMirror).mulVec (shamirSeeSawMode L5 M5 gMirror) ⬝ᵥ
          (shamirMirrorPairedMatrix L5 M5 gMirror).mulVec (shamirSeeSawMode L5 M5 gMirror)) /
            (shamirSeeSawMode L5 M5 gMirror ⬝ᵥ shamirSeeSawMode L5 M5 gMirror) ≤
          ((1 - M5) ^ (2 * L5 + 2) / gMirror) ^ 2) ∧
      (∀ ε : ℝ, 0 < ε → ∃ L : ℕ, ∀ L5 : ℕ, L ≤ L5 → (1 - M5) ^ (2 * L5 + 2) < ε)) ∧
      (∀ L5 : ℕ,
        shamirWallMode L5 (3 / 4) ⟨L5, Nat.lt_succ_self L5⟩ = (1 / 4 : ℝ) ^ L5)) ∧
    (mirrorCayleyHam 0 = 0 ∧
      smgSingletGap 0 = 0 ∧
      mirrorSingleParticleGap 0 = 0 ∧
      (∀ v : Fin 16 → ℝ, (mirrorCayleyHam 0).mulVec v = 0)) := by
  obtain ⟨hTr, hTrSq, hMinPoly⟩ := cayleyOperatorZ_trace_and_minpoly
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · refine ⟨cayleyQuartets14_length, cayleyOperatorImagZ_zero, cayleyOperatorZ_symm,
      hTr, hTrSq, hMinPoly, by norm_num, by norm_num, ?_⟩
    intro mNeg2 m0 m14 hSum hTrEq hSqEq
    omega
  · refine ⟨cayleySinglet_normSq, cayleySinglet_odd_popcount, mirrorCayleyHam_mulVec_singlet, ?_⟩
    intro g4f hg
    have hgNe : g4f ≠ 0 := ne_of_gt hg
    refine ⟨?_, rfl, ?_, rfl, ?_,
      fun v => mirrorCayleyHam_pos_and_unique_ground g4f hg v,
      fun v hOrth => mirrorCayleyHam_orth_gap_lower g4f hg v hOrth,
      fun v hOrth hOddOnly => mirrorCayleyHam_same_parity_excited_gap g4f v hOrth hOddOnly,
      fun v hEvenOnly => mirrorCayleyHam_zero_mode_sector g4f v hEvenOnly⟩
    · unfold mirrorSingleParticleGap
      linarith
    · unfold smgSingletGap
      linarith
    · unfold smgSingletGap mirrorSingleParticleGap
      field_simp [hgNe]
      norm_num
  · intro g4f η hg _hEtaPos hEtaLt V hBound
    exact mirrorCayleyHam_weyl_gap_stability g4f η hg hEtaLt V hBound
  · refine ⟨?_, ?_⟩
    · intro M5 hM5Pos hM5Lt
      have hqPos : 0 < 1 - M5 := by linarith
      have hqLt : 1 - M5 < 1 := by linarith
      refine ⟨?_, ?_, ?_⟩
      · intro L5
        have hNormGe1 := shamirWallMode_normSq_ge_one L5 M5
        have hNormPos : 0 < shamirWallMode L5 M5 ⬝ᵥ shamirWallMode L5 M5 := by linarith
        have hResSq := shamirWallMode_residual_normSq L5 M5
        have hPowPos : 0 < (1 - M5) ^ (2 * L5 + 2) := pow_pos hqPos (2 * L5 + 2)
        refine ⟨by simp [shamirWallMode], by simp [shamirWallMode], ?_, ?_, ?_, ?_⟩
        · intro i hi
          rw [shamirRadialMatrix_mulVec_wallMode]
          simp only [ne_of_lt hi, ↓reduceIte]
        · rw [shamirRadialMatrix_mulVec_wallMode]
          simp only [↓reduceIte]
        · rw [hResSq]
          exact div_pos hPowPos hNormPos
        · rw [hResSq, div_le_iff₀ hNormPos]
          nlinarith
      · intro gMirror hgPos L5
        have hgNe : gMirror ≠ 0 := ne_of_gt hgPos
        have hNormGe1 := shamirSeeSawMode_normSq_ge_one L5 M5 gMirror
        have hNormPos : 0 < shamirSeeSawMode L5 M5 gMirror ⬝ᵥ shamirSeeSawMode L5 M5 gMirror := by
          linarith
        have hResSq := shamirSeeSawMode_residual_normSq L5 M5 gMirror hgNe
        have hValPos : 0 < ((1 - M5) ^ (2 * L5 + 2) / gMirror) ^ 2 :=
          sq_pos_of_pos (div_pos (pow_pos hqPos (2 * L5 + 2)) hgPos)
        refine ⟨?_, ?_⟩
        · rw [hResSq]
          exact div_pos hValPos hNormPos
        · rw [hResSq, div_le_iff₀ hNormPos]
          nlinarith
      · intro ε hEps
        have hqSqPos : 0 < (1 - M5) ^ 2 := sq_pos_of_pos hqPos
        have hqSqLt : (1 - M5) ^ 2 < 1 := by nlinarith
        obtain ⟨L, hL⟩ := geometric_pow_lt_of_lt_one hqSqPos hqSqLt hEps
        refine ⟨L, fun L5 hGe => ?_⟩
        have hPowEq : (1 - M5) ^ (2 * L5 + 2) = ((1 - M5) ^ 2) ^ L5 * (1 - M5) ^ 2 := by
          rw [← pow_mul, ← pow_add]
        rw [hPowEq]
        have hBoundL := hL L5 hGe
        have hPowNonneg : 0 ≤ ((1 - M5) ^ 2) ^ L5 := pow_nonneg (le_of_lt hqSqPos) L5
        nlinarith
    · intro L5
      simp only [shamirWallMode]
      norm_num
  · refine ⟨?_, ?_, ?_, ?_⟩
    · unfold mirrorCayleyHam
      simp
    · unfold smgSingletGap
      norm_num
    · unfold mirrorSingleParticleGap
      norm_num
    · intro v
      unfold mirrorCayleyHam
      simp

end BranchingOrthoplexChiralSMGAndKramersPfaffian
end Vibe

end

end
