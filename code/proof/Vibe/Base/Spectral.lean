module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Notation

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Shared Spectral, Dobrushin Contraction & Finite-Sum Bounds Base Module

Canonical reusable spectral and matrix-contraction utilities across formal verification modules:
- Zero-diagonal block interaction `blockOffDiag` and `n`-step power `blockMatPow` with weighted
  and unweighted Dobrushin contraction bounds,
- Exact `2 × 2` symmetric Fritzsch / Gatto-Sartori-Tonin (GST) orthogonal `SO(2)` diagonalization
  `gst_sym2_diag`,
- Finite-sum Rayleigh-quotient enclosure `rayleigh_bounds`,
- Finite-dimensional `ℓ¹`-to-`ℓ²` Cauchy-Schwarz inequality `cauchy_schwarz_fin_sq`,
- Single-exception and two-exception Kronecker-sum evaluations `sum_ite_eq_real` and
  `sum_ite_two_real`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Base
namespace Spectral

open scoped Matrix

/-! ## Section 1: Dobrushin Block-Matrix Power Contraction -/

/-- Zero-diagonal inter-block Dobrushin interaction matrix `C_off(B, B') = C(B, B')` for `B ≠ B'`
    and `0` on the diagonal `B = B'`. -/
def blockOffDiag {M : ℕ} (C : Fin M → Fin M → ℝ) (B B' : Fin M) : ℝ :=
  if B = B' then 0 else C B B'

/-- Entrywise nonnegativity of `blockOffDiag C` whenever `C` is entrywise nonnegative. -/
-- [helper]
theorem blockOffDiag_nonneg {M : ℕ} (C : Fin M → Fin M → ℝ)
    (hC : ∀ i j : Fin M, 0 ≤ C i j) : ∀ i j : Fin M, 0 ≤ blockOffDiag C i j := by
  intro i j
  unfold blockOffDiag
  by_cases h : i = j
  · simp only [h, ↓reduceIte]; norm_num
  · simp only [h, ↓reduceIte]; exact hC i j

/-- Exact `n`-step matrix power `A^n` on `Fin M` over `ℝ`. -/
def blockMatPow {M : ℕ} (A : Fin M → Fin M → ℝ) : ℕ → Fin M → Fin M → ℝ
  | 0, i, j => if j = i then 1 else 0
  | n + 1, i, j => ∑ k : Fin M, A i k * blockMatPow A n k j

/-- Weighted `n`-step Dobrushin power contraction: for any entrywise nonnegative `M × M` matrix `A`
    and weights `w` obeying `∑_j A i j * w j ≤ α * w i` with `0 ≤ α`, every power `blockMatPow A n`
    is entrywise nonnegative and satisfies `∑_j (blockMatPow A n i j) * w j ≤ α^n * w i`. -/
-- [helper]
theorem blockMatPow_weighted {M : ℕ} (A : Fin M → Fin M → ℝ)
    (hNN : ∀ i j : Fin M, 0 ≤ A i j) (w : Fin M → ℝ) (_hwNN : ∀ i : Fin M, 0 ≤ w i)
    (α : ℝ) (hαNN : 0 ≤ α)
    (hRow : ∀ i : Fin M, (∑ j : Fin M, A i j * w j) ≤ α * w i) :
    ∀ (n : ℕ) (i : Fin M),
      (∀ j : Fin M, 0 ≤ blockMatPow A n i j) ∧
      (∑ j : Fin M, blockMatPow A n i j * w j) ≤ α ^ n * w i := by
  intro n
  induction n with
  | zero =>
    intro i
    refine ⟨fun j => ?_, ?_⟩
    · unfold blockMatPow
      by_cases h : j = i
      · simp only [h, ↓reduceIte]; norm_num
      · simp only [h, ↓reduceIte]; norm_num
    · unfold blockMatPow
      have hPt : ∀ j : Fin M,
          (if j = i then (1 : ℝ) else 0) * w j = if j = i then w i else 0 := by
        intro j
        by_cases h : j = i
        · subst h; simp
        · simp [h]
      simp only [hPt, Finset.sum_ite_eq', Finset.mem_univ, ↓reduceIte, pow_zero, one_mul]
      exact le_refl (w i)
  | succ k ih =>
    intro i
    refine ⟨fun j => ?_, ?_⟩
    · unfold blockMatPow
      exact Finset.sum_nonneg fun r _ => mul_nonneg (hNN i r) ((ih r).1 j)
    · unfold blockMatPow
      calc (∑ j : Fin M, (∑ r : Fin M, A i r * blockMatPow A k r j) * w j)
          = ∑ j : Fin M, ∑ r : Fin M, A i r * blockMatPow A k r j * w j :=
            Finset.sum_congr rfl fun j _ => Finset.sum_mul ..
        _ = ∑ r : Fin M, ∑ j : Fin M, A i r * (blockMatPow A k r j * w j) := by
            rw [Finset.sum_comm]
            exact Finset.sum_congr rfl fun r _ => Finset.sum_congr rfl fun j _ => by ring
        _ = ∑ r : Fin M, A i r * (∑ j : Fin M, blockMatPow A k r j * w j) :=
            Finset.sum_congr rfl fun r _ => (Finset.mul_sum ..).symm
        _ ≤ ∑ r : Fin M, A i r * (α ^ k * w r) :=
            Finset.sum_le_sum fun r _ => mul_le_mul_of_nonneg_left ((ih r).2) (hNN i r)
        _ = α ^ k * (∑ r : Fin M, A i r * w r) := by
            rw [Finset.mul_sum]
            exact Finset.sum_congr rfl fun r _ => by ring
        _ ≤ α ^ k * (α * w i) := mul_le_mul_of_nonneg_left (hRow i) (pow_nonneg hαNN k)
        _ = α ^ (k + 1) * w i := by ring

/-- Unweighted `n`-step Dobrushin power contraction: for any entrywise nonnegative `M × M` matrix `A`
    with row sums `∑_j A i j ≤ α` (`0 ≤ α`), every power `blockMatPow A n` is entrywise nonnegative
    with row-sum bound `∑_j blockMatPow A n i j ≤ α^n` and entrywise bound
    `blockMatPow A n i j ≤ α^n`. -/
-- [helper]
theorem blockMatPow_unweighted {M : ℕ} (A : Fin M → Fin M → ℝ)
    (hNN : ∀ i j : Fin M, 0 ≤ A i j) (α : ℝ) (hαNN : 0 ≤ α)
    (hRow : ∀ i : Fin M, (∑ j : Fin M, A i j) ≤ α) :
    ∀ (n : ℕ) (i : Fin M),
      (∀ j : Fin M, 0 ≤ blockMatPow A n i j) ∧
      (∑ j : Fin M, blockMatPow A n i j) ≤ α ^ n ∧
      (∀ j : Fin M, blockMatPow A n i j ≤ α ^ n) := by
  have hRowW : ∀ i : Fin M, (∑ j : Fin M, A i j * (1 : ℝ)) ≤ α * 1 := by
    intro i
    simp only [mul_one]
    exact hRow i
  have hW := blockMatPow_weighted A hNN (fun _ => (1 : ℝ)) (fun _ => by norm_num) α hαNN hRowW
  intro n i
  have hNi := hW n i
  have hSumLe : (∑ j : Fin M, blockMatPow A n i j) ≤ α ^ n := by
    simpa only [mul_one] using hNi.2
  have hEntryLe : ∀ j : Fin M, blockMatPow A n i j ≤ α ^ n := by
    intro j
    have hSingle : blockMatPow A n i j ≤ ∑ k : Fin M, blockMatPow A n i k :=
      Finset.single_le_sum (f := fun k => blockMatPow A n i k)
        (fun k _ => hNi.1 k) (Finset.mem_univ j)
    linarith
  exact ⟨hNi.1, hSumLe, hEntryLe⟩

/-! ## Section 2: Exact `2 × 2` Symmetric Fritzsch / GST Orthogonal Diagonalization -/

private theorem mat2_00 (a b c d : ℝ) : (!![a, b; c, d] : Matrix (Fin 2) (Fin 2) ℝ) 0 0 = a := by simp
private theorem mat2_01 (a b c d : ℝ) : (!![a, b; c, d] : Matrix (Fin 2) (Fin 2) ℝ) 0 1 = b := by simp
private theorem mat2_10 (a b c d : ℝ) : (!![a, b; c, d] : Matrix (Fin 2) (Fin 2) ℝ) 1 0 = c := by simp
private theorem mat2_11 (a b c d : ℝ) : (!![a, b; c, d] : Matrix (Fin 2) (Fin 2) ℝ) 1 1 = d := by simp

/-- Exact `2 × 2` symmetric Fritzsch / Gatto-Sartori-Tonin (GST) orthogonal diagonalization:
    for all `m_d > 0` and `m_s > 0`, with `b = √(m_d m_s)`, `c = m_s - m_d`,
    `cosT = √(m_s / (m_d + m_s))`, `sinT = √(m_d / (m_d + m_s))`, and
    `R = !![cosT, sinT; -sinT, cosT]`, we have `Rᵀ * R = 1`, `R * Rᵀ = 1`, `R.det = 1`,
    `Rᵀ * !![0, b; b, c] * R = !![-m_d, 0; 0, m_s]`, `sinT^2 = m_d / (m_d + m_s)`,
    `(sinT / cosT)^2 = m_d / m_s`, and the double-angle tangent identity for `m_d ≠ m_s`. -/
-- [helper]
theorem gst_sym2_diag (m_d m_s : ℝ) (hmd : 0 < m_d) (hms : 0 < m_s) :
    let b : ℝ := Real.sqrt (m_d * m_s)
    let c : ℝ := m_s - m_d
    let cosT : ℝ := Real.sqrt (m_s / (m_d + m_s))
    let sinT : ℝ := Real.sqrt (m_d / (m_d + m_s))
    let R : Matrix (Fin 2) (Fin 2) ℝ := !![cosT, sinT; -sinT, cosT]
    Rᵀ * R = 1 ∧
    R * Rᵀ = 1 ∧
    R.det = 1 ∧
    Rᵀ * !![0, b; b, c] * R = !![-m_d, 0; 0, m_s] ∧
    sinT ^ 2 = m_d / (m_d + m_s) ∧
    (sinT / cosT) ^ 2 = m_d / m_s ∧
    (m_d ≠ m_s → 2 * sinT * cosT / (cosT ^ 2 - sinT ^ 2) = 2 * b / c) := by
  intro b c cosT sinT R
  have hSumPos : 0 < m_d + m_s := by linarith
  have hSumNe : m_d + m_s ≠ 0 := ne_of_gt hSumPos
  have hmsNe : m_s ≠ 0 := ne_of_gt hms
  have hbSq : b ^ 2 = m_d * m_s := Real.sq_sqrt (by positivity)
  have hctSq : cosT ^ 2 = m_s / (m_d + m_s) := Real.sq_sqrt (by positivity)
  have hstSq : sinT ^ 2 = m_d / (m_d + m_s) := Real.sq_sqrt (by positivity)
  have hctPos : 0 < cosT := Real.sqrt_pos.mpr (div_pos hms hSumPos)
  have hstPos : 0 < sinT := Real.sqrt_pos.mpr (div_pos hmd hSumPos)
  have hbPos : 0 < b := Real.sqrt_pos.mpr (mul_pos hmd hms)
  have hLhsPos : 0 < cosT * sinT := mul_pos hctPos hstPos
  have hRhsPos : 0 < b / (m_d + m_s) := div_pos hbPos hSumPos
  have hcsSq : (cosT * sinT) ^ 2 = (b / (m_d + m_s)) ^ 2 := by
    rw [mul_pow, hctSq, hstSq, div_mul_div_comm, ← sq, mul_comm m_s m_d, ← hbSq, div_pow]
  have hcs : cosT * sinT = b / (m_d + m_s) := le_antisymm (by nlinarith) (by nlinarith)
  have hOrthSq : cosT ^ 2 + sinT ^ 2 = 1 := by
    rw [hctSq, hstSq, ← add_div, add_comm m_s m_d, div_self hSumNe]
  have hFin2 : ∀ k : Fin 2, k = 0 ∨ k = 1 := fun k => by fin_cases k <;> simp
  have hOne2R : (1 : Matrix (Fin 2) (Fin 2) ℝ) = !![1, 0; 0, 1] := by
    ext i j
    rcases hFin2 i with rfl | rfl <;> rcases hFin2 j with rfl | rfl <;> simp
  have hOrthL : Rᵀ * R = 1 := by
    rw [hOne2R]
    ext i j
    rcases hFin2 i with rfl | rfl <;> rcases hFin2 j with rfl | rfl
    · dsimp only [R]
      simp only [Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_two, mat2_00, mat2_10]
      linear_combination hOrthSq
    · dsimp only [R]
      simp only [Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_two,
        mat2_00, mat2_01, mat2_10, mat2_11]
      ring
    · dsimp only [R]
      simp only [Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_two,
        mat2_00, mat2_01, mat2_10, mat2_11]
      ring
    · dsimp only [R]
      simp only [Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_two, mat2_01, mat2_11]
      linear_combination hOrthSq
  have hOrthR : R * Rᵀ = 1 := by
    rw [hOne2R]
    ext i j
    rcases hFin2 i with rfl | rfl <;> rcases hFin2 j with rfl | rfl
    · dsimp only [R]
      simp only [Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_two, mat2_00, mat2_01]
      linear_combination hOrthSq
    · dsimp only [R]
      simp only [Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_two,
        mat2_00, mat2_01, mat2_10, mat2_11]
      ring
    · dsimp only [R]
      simp only [Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_two,
        mat2_00, mat2_01, mat2_10, mat2_11]
      ring
    · dsimp only [R]
      simp only [Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_two, mat2_10, mat2_11]
      linear_combination hOrthSq
  have hDet : R.det = 1 := by
    dsimp only [R]
    rw [Matrix.det_fin_two, mat2_00, mat2_01, mat2_10, mat2_11]
    linear_combination hOrthSq
  have hDiag : Rᵀ * !![0, b; b, c] * R = !![-m_d, 0; 0, m_s] := by
    ext i j
    rcases hFin2 i with rfl | rfl <;> rcases hFin2 j with rfl | rfl
    · dsimp only [R]
      simp only [Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_two,
        mat2_00, mat2_01, mat2_10, mat2_11]
      have h1 : (cosT * 0 + -sinT * b) * cosT + (cosT * b + -sinT * c) * -sinT =
          -2 * b * (cosT * sinT) + c * sinT ^ 2 := by ring
      rw [h1, hcs, hstSq]
      have h2 : -2 * b * (b / (m_d + m_s)) + c * (m_d / (m_d + m_s)) =
          (-2 * b ^ 2 + (m_s - m_d) * m_d) / (m_d + m_s) := by dsimp only [c]; ring
      rw [h2, hbSq]
      have h3 : (-2 * (m_d * m_s) + (m_s - m_d) * m_d) / (m_d + m_s) =
          -m_d * ((m_d + m_s) / (m_d + m_s)) := by ring
      rw [h3, div_self hSumNe, mul_one]
    · dsimp only [R]
      simp only [Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_two,
        mat2_00, mat2_01, mat2_10, mat2_11]
      have h1 : (cosT * 0 + -sinT * b) * sinT + (cosT * b + -sinT * c) * cosT =
          b * (cosT ^ 2 - sinT ^ 2) - c * (cosT * sinT) := by ring
      rw [h1, hctSq, hstSq, hcs]
      dsimp only [c]
      ring
    · dsimp only [R]
      simp only [Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_two,
        mat2_00, mat2_01, mat2_10, mat2_11]
      have h1 : (sinT * 0 + cosT * b) * cosT + (sinT * b + cosT * c) * -sinT =
          b * (cosT ^ 2 - sinT ^ 2) - c * (cosT * sinT) := by ring
      rw [h1, hctSq, hstSq, hcs]
      dsimp only [c]
      ring
    · dsimp only [R]
      simp only [Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_two,
        mat2_00, mat2_01, mat2_10, mat2_11]
      have h1 : (sinT * 0 + cosT * b) * sinT + (sinT * b + cosT * c) * cosT =
          2 * b * (cosT * sinT) + c * cosT ^ 2 := by ring
      rw [h1, hcs, hctSq]
      have h2 : 2 * b * (b / (m_d + m_s)) + c * (m_s / (m_d + m_s)) =
          (2 * b ^ 2 + (m_s - m_d) * m_s) / (m_d + m_s) := by dsimp only [c]; ring
      rw [h2, hbSq]
      have h3 : (2 * (m_d * m_s) + (m_s - m_d) * m_s) / (m_d + m_s) =
          m_s * ((m_d + m_s) / (m_d + m_s)) := by ring
      rw [h3, div_self hSumNe, mul_one]
  have hTanSq : (sinT / cosT) ^ 2 = m_d / m_s := by
    have hctSqNe : m_s / (m_d + m_s) ≠ 0 := ne_of_gt (div_pos hms hSumPos)
    rw [div_pow, hstSq, hctSq, div_eq_iff hctSqNe]
    have hR : m_d / m_s * (m_s / (m_d + m_s)) = (m_d / m_s * m_s) / (m_d + m_s) := by ring
    rw [hR, div_mul_cancel₀ _ hmsNe]
  have hTan2 : m_d ≠ m_s → 2 * sinT * cosT / (cosT ^ 2 - sinT ^ 2) = 2 * b / c := by
    intro hNe
    have hcNe : m_s - m_d ≠ 0 := sub_ne_zero.mpr (Ne.symm hNe)
    have hDiff : cosT ^ 2 - sinT ^ 2 = (m_s - m_d) / (m_d + m_s) := by rw [hctSq, hstSq]; ring
    have hDiffNe : (m_s - m_d) / (m_d + m_s) ≠ 0 := div_ne_zero hcNe hSumNe
    have hNum : 2 * sinT * cosT = 2 * b / (m_d + m_s) := by
      have hComm : 2 * sinT * cosT = 2 * (cosT * sinT) := by ring
      rw [hComm, hcs]
      ring
    rw [hNum, hDiff, div_eq_iff hDiffNe]
    have hR : 2 * b / c * ((m_s - m_d) / (m_d + m_s)) =
        (2 * b / (m_s - m_d) * (m_s - m_d)) / (m_d + m_s) := by dsimp only [c]; ring
    rw [hR, div_mul_cancel₀ _ hcNe]
  exact ⟨hOrthL, hOrthR, hDet, hDiag, hstSq, hTanSq, hTan2⟩

/-! ## Section 3: Finite-Sum Rayleigh, Cauchy-Schwarz & Kronecker-Sum Helpers -/

/-- Exact finite-sum Rayleigh-quotient enclosure: for nonnegative weights `w : Fin n → ℝ` with
    strictly positive sum `0 < ∑ i, w i` and eigenvalues `lMin ≤ lam i ≤ lMax`, the weighted
    Rayleigh quotient satisfies `lMin ≤ (∑ i, lam i * w i) / (∑ i, w i) ≤ lMax`. -/
-- [helper]
theorem rayleigh_bounds {n : ℕ} (w lam : Fin n → ℝ) (lMin lMax : ℝ)
    (hw : ∀ i : Fin n, 0 ≤ w i) (hSumPos : 0 < ∑ i : Fin n, w i)
    (hRange : ∀ i : Fin n, lMin ≤ lam i ∧ lam i ≤ lMax) :
    lMin ≤ (∑ i : Fin n, lam i * w i) / (∑ i : Fin n, w i) ∧
    (∑ i : Fin n, lam i * w i) / (∑ i : Fin n, w i) ≤ lMax := by
  have hLoSum : lMin * (∑ i : Fin n, w i) ≤ ∑ i : Fin n, lam i * w i := by
    rw [Finset.mul_sum]
    exact Finset.sum_le_sum fun i _ => mul_le_mul_of_nonneg_right (hRange i).1 (hw i)
  have hHiSum : ∑ i : Fin n, lam i * w i ≤ lMax * (∑ i : Fin n, w i) := by
    rw [Finset.mul_sum]
    exact Finset.sum_le_sum fun i _ => mul_le_mul_of_nonneg_right (hRange i).2 (hw i)
  exact ⟨(le_div_iff₀ hSumPos).mpr hLoSum, (div_le_iff₀ hSumPos).mpr hHiSum⟩

/-- Finite-dimensional `ℓ¹`-to-`ℓ²` Cauchy-Schwarz inequality:
    `(∑ i : Fin n, |a i|)^2 ≤ n * ∑ i : Fin n, a i ^ 2`. -/
-- [helper]
theorem cauchy_schwarz_fin_sq {n : ℕ} (a : Fin n → ℝ) :
    (∑ i : Fin n, |a i|) ^ 2 ≤ (n : ℝ) * ∑ i : Fin n, a i ^ 2 := by
  have hNonneg :
      0 ≤ ∑ i : Fin n, ∑ j : Fin n, (|a i| - |a j|) ^ 2 := by
    refine Finset.sum_nonneg fun i _ => Finset.sum_nonneg fun j _ => ?_
    exact sq_nonneg _
  have hPt : ∀ i j : Fin n,
      (|a i| - |a j|) ^ 2 = a i ^ 2 - 2 * |a i| * |a j| + a j ^ 2 := by
    intro i j
    have hi : |a i| ^ 2 = a i ^ 2 := sq_abs (a i)
    have hj : |a j| ^ 2 = a j ^ 2 := sq_abs (a j)
    linear_combination hi + hj
  have hExpand :
      (∑ i : Fin n, ∑ j : Fin n, (|a i| - |a j|) ^ 2) =
        (∑ i : Fin n, ∑ _j : Fin n, a i ^ 2) -
        (∑ i : Fin n, ∑ j : Fin n, 2 * |a i| * |a j|) +
        (∑ _i : Fin n, ∑ j : Fin n, a j ^ 2) := by
    calc
      (∑ i : Fin n, ∑ j : Fin n, (|a i| - |a j|) ^ 2)
          = ∑ i : Fin n, ∑ j : Fin n, (a i ^ 2 - 2 * |a i| * |a j| + a j ^ 2) := by
            refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => hPt i j
      _ = ∑ i : Fin n,
            ((∑ _j : Fin n, a i ^ 2) - (∑ j : Fin n, 2 * |a i| * |a j|) +
              (∑ j : Fin n, a j ^ 2)) := by
            refine Finset.sum_congr rfl fun i _ => ?_
            rw [Finset.sum_add_distrib, Finset.sum_sub_distrib]
      _ = (∑ i : Fin n, ∑ _j : Fin n, a i ^ 2) -
          (∑ i : Fin n, ∑ j : Fin n, 2 * |a i| * |a j|) +
          (∑ _i : Fin n, ∑ j : Fin n, a j ^ 2) := by
            rw [Finset.sum_add_distrib, Finset.sum_sub_distrib]
  have hTerm1 :
      (∑ i : Fin n, ∑ _j : Fin n, a i ^ 2) = (n : ℝ) * ∑ i : Fin n, a i ^ 2 := by
    calc
      (∑ i : Fin n, ∑ _j : Fin n, a i ^ 2)
          = ∑ i : Fin n, (n : ℝ) * a i ^ 2 := by
            refine Finset.sum_congr rfl fun i _ => ?_
            rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
      _ = (n : ℝ) * ∑ i : Fin n, a i ^ 2 := by
            rw [Finset.mul_sum]
  have hTerm3 :
      (∑ _i : Fin n, ∑ j : Fin n, a j ^ 2) = (n : ℝ) * ∑ i : Fin n, a i ^ 2 := by
    rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
  have hTerm2 :
      (∑ i : Fin n, ∑ j : Fin n, 2 * |a i| * |a j|) =
        2 * (∑ i : Fin n, |a i|) ^ 2 := by
    calc
      (∑ i : Fin n, ∑ j : Fin n, 2 * |a i| * |a j|)
          = ∑ i : Fin n, (2 * |a i|) * (∑ j : Fin n, |a j|) := by
            refine Finset.sum_congr rfl fun i _ => ?_
            rw [Finset.mul_sum]
      _ = (∑ i : Fin n, 2 * |a i|) * (∑ j : Fin n, |a j|) := by
            rw [← Finset.sum_mul]
      _ = (2 * ∑ i : Fin n, |a i|) * (∑ j : Fin n, |a j|) := by
            rw [← Finset.mul_sum]
      _ = 2 * (∑ i : Fin n, |a i|) ^ 2 := by
            ring
  linarith [hNonneg, hExpand, hTerm1, hTerm2, hTerm3]

/-- Exact evaluation of a single-exception sum on `Fin n`:
    `∑ i : Fin n, (if i = j then a else b) = a + (n - 1) * b`. -/
-- [helper]
theorem sum_ite_eq_real {n : ℕ} (j : Fin n) (a b : ℝ) :
    (∑ i : Fin n, if i = j then a else b) = a + ((n : ℝ) - 1) * b := by
  have hSplit : ∀ i : Fin n, (if i = j then a else b) = b + (if i = j then a - b else 0) := by
    intro i
    by_cases h : i = j
    · simp only [h, ↓reduceIte]; ring
    · simp only [h, ↓reduceIte]; ring
  have hCongr : (∑ i : Fin n, if i = j then a else b) =
      ∑ i : Fin n, (b + (if i = j then a - b else 0)) :=
    Finset.sum_congr rfl fun i _ => hSplit i
  rw [hCongr, Finset.sum_add_distrib, Finset.sum_const, Finset.card_univ, Fintype.card_fin,
    nsmul_eq_mul, Finset.sum_eq_single j]
  · simp only [↓reduceIte]; ring
  · intro i _ hij; simp only [hij, ↓reduceIte]
  · intro hj; exact absurd (Finset.mem_univ j) hj

/-- Exact evaluation of a two-exception sum on `Fin n` (`j ≠ k`):
    `∑ i : Fin n, (if i = j then a else if i = k then b else c) = a + b + (n - 2) * c`. -/
-- [helper]
theorem sum_ite_two_real {n : ℕ} {j k : Fin n} (hjk : j ≠ k) (a b c : ℝ) :
    (∑ i : Fin n, if i = j then a else if i = k then b else c) =
      a + b + ((n : ℝ) - 2) * c := by
  have hSplit : ∀ i : Fin n,
      (if i = j then a else if i = k then b else c) =
        c + ((if i = j then a - c else 0) + (if i = k then b - c else 0)) := by
    intro i
    by_cases hij : i = j
    · simp only [hij, hjk, ↓reduceIte]; ring
    · by_cases hik : i = k
      · simp only [hik, Ne.symm hjk, ↓reduceIte]; ring
      · simp only [hij, hik, ↓reduceIte]; ring
  have hCongr :
      (∑ i : Fin n, if i = j then a else if i = k then b else c) =
        ∑ i : Fin n, (c + ((if i = j then a - c else 0) + (if i = k then b - c else 0))) :=
    Finset.sum_congr rfl fun i _ => hSplit i
  rw [hCongr, Finset.sum_add_distrib, Finset.sum_add_distrib, Finset.sum_const, Finset.card_univ,
    Fintype.card_fin, nsmul_eq_mul]
  have hJ : (∑ i : Fin n, if i = j then a - c else 0) = a - c := by
    rw [Finset.sum_eq_single j]
    · simp only [↓reduceIte]
    · intro i _ hij; simp only [hij, ↓reduceIte]
    · intro hj; exact absurd (Finset.mem_univ j) hj
  have hK : (∑ i : Fin n, if i = k then b - c else 0) = b - c := by
    rw [Finset.sum_eq_single k]
    · simp only [↓reduceIte]
    · intro i _ hik; simp only [hik, ↓reduceIte]
    · intro hk; exact absurd (Finset.mem_univ k) hk
  rw [hJ, hK]
  ring

end Spectral
end Base
end Vibe
