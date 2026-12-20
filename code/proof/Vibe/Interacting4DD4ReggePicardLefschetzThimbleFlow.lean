module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Calculus.FDeriv.Basic
public import Mathlib.Analysis.Normed.Group.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Comp
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Analysis.Calculus.Deriv.Prod
import Mathlib.Analysis.Calculus.MeanValue
import Mathlib.LinearAlgebra.Matrix.Block
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Interacting 4D `D_4` Regge Action, Holomorphic Picard-Lefschetz Flow, and Simplicial Branch Loci

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) exact `4 x 4` complex triangle Cayley-Menger determinants (equilateral positivity, collinear and
    null-isosceles triangles `(0, s, s)` degeneracy), `6 x 6` equilateral 4-simplex `det = -5 s^4`,
    closed equilateral Regge saddle uniqueness with strictly negative homogeneous conformal-scale
    curvature `-2 c_V Lambda < 0` in the `S_R = sum A_h eps_h - Lambda sum V_4` convention (matching
    the single negative uniform scale mode on closed curved `partial beta_5`), and conditional
    holomorphic variational Schlafli cancellation given the input Schlafli hypothesis `sum_h A_h eps'_h = 0`,
(2) arbitrary-dimension `n` Cauchy-Riemann Picard-Lefschetz downward/upward height monotonicity and
    stationary phase, diagonal SPD preconditioning (Kahler vs non-Kahler drift witness), and finite
    average-phase reweighting bounds reaching unit modulus `1` whenever the total reweighting phase
    (action phase plus residual Jacobian phase) is constant,
(3) finite-interval and asymptotic `Filter.Tendsto` heteroclinic Stokes-ray phase constancy, cubic-quartic
    shear saddles (plus/minus conjugate pair with `I_shear(z_-) = -star I_shear(z_+)`, coalescence, real
    oscillation), localized branch-free disks `min R_0 (||A(z_*)|| / L)` on `B(z_*, R_0)` (for polynomial
    Cayley-Menger invariants `-det CM_3 = 16 A_h^2` or `det CM_6`) with branch-zero screening, and the
    quadratic Morse-height envelope sufficient coupling threshold at fixed `lambda_min` and `Delta`.

Does not prove: Deriving the 4D discrete Schlafli identity from complex dihedral-angle arccos
derivatives, unconstrained `10^4`-edge Regge quantum gravity, numerical 768-simplex periodic `D_4` or
128-simplex two-slab Lorentzian cosmology triangulations, fourth-order Runge-Kutta generalized thimble
quadrature, tangent-space Jacobian ODE transport, global multi-sheet continuation across `A_h = 0` or
`V_4 = 0`, or non-perturbative dynamical sums over 4D triangulations.

Headline theorems:
1. `Vibe.Interacting4DD4ReggePicardLefschetzThimbleFlow.thm_cayley_menger_holomorphic_schlafli_and_conformal_ghp_signature`
2. `Vibe.Interacting4DD4ReggePicardLefschetzThimbleFlow.thm_holomorphic_morse_picard_lefschetz_monotonicity_and_phase_invariance`
3. `Vibe.Interacting4DD4ReggePicardLefschetzThimbleFlow.thm_stokes_ray_condition_and_simplicial_branch_locus_safe_radius`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace Interacting4DD4ReggePicardLefschetzThimbleFlow

open scoped BigOperators Matrix

/-! ## Section 1: Cayley-Menger Determinants, Conformal Scale Mode, and Conditional Holomorphic Schlafli Cancellation -/

/-- Exact `4 x 4` bordered complex Cayley-Menger matrix of a triangle with squared edge lengths
    `s1, s2, s3 : ℂ`. Its determinant satisfies `16 A_h^2 = -det CM_3`. -/
def triangleCayleyMengerMatrix (s1 s2 s3 : ℂ) : Matrix (Fin 4) (Fin 4) ℂ :=
  !![0, 1, 1, 1;
     1, 0, s1, s2;
     1, s1, 0, s3;
     1, s2, s3, 0]

/-- Exact `6 x 6` bordered Cayley-Menger matrix of an equilateral 4-simplex with common squared
    edge length `s : ℝ`. -/
def equilateralFourSimplexCM (s : ℝ) : Matrix (Fin 6) (Fin 6) ℝ :=
  Matrix.of fun i j =>
    if i = j then 0
    else if i = 0 ∨ j = 0 then 1
    else s

/-- Cayley-Menger squared 4-volume `V_4^2 = (-1)^5 det(CM_6) / (16 * 576)` of an equilateral
    4-simplex with squared edge length `s : ℝ`. -/
def equilateralFourSimplexVolSq (s : ℝ) : ℝ :=
  (-1 : ℝ) ^ 5 * (equilateralFourSimplexCM s).det / (16 * 576)

/-- Closed equilateral 4D Regge action `S_eq(s) = cA * s - cV * lam * s^2` in terms of the uniform
    squared edge length `s`. -/
def equilateralReggeAction (cA cV lam s : ℝ) : ℝ :=
  cA * s - cV * lam * s ^ 2

/-- Unique stationary squared edge length `s_* = cA / (2 cV lam)` of the closed equilateral Regge
    action for `cA, cV, lam > 0`. -/
def equilateralReggeSaddle (cA cV lam : ℝ) : ℝ :=
  cA / (2 * cV * lam)

/-- Holomorphic discrete Regge action `S(w) = sum_h A_h(w) eps_h(w) - lam * sum_sigma V_sigma(w)`
    on an arbitrary finite triangulation indexed by hinge set `H` and 4-simplex set `S`. -/
def holomorphicReggeAction {H S : Type*} [Fintype H] [Fintype S]
    (A ε : H → ℂ → ℂ) (V : S → ℂ → ℂ) (lam w : ℂ) : ℂ :=
  (∑ h : H, A h w * ε h w) - lam * (∑ σ : S, V σ w)

private lemma neg_triangleCayleyMengerMatrix_det (s1 s2 s3 : ℂ) :
    -(triangleCayleyMengerMatrix s1 s2 s3).det =
      2 * (s1 * s2 + s2 * s3 + s3 * s1) - (s1 ^ 2 + s2 ^ 2 + s3 ^ 2) := by
  rw [Matrix.det_succ_row_zero, Fin.sum_univ_four]
  simp only [Matrix.det_fin_three, Matrix.submatrix_apply, triangleCayleyMengerMatrix,
    Fin.succ_zero_eq_one, Fin.succ_one_eq_two, Fin.succAbove, Fin.castSucc, Fin.lt_def,
    Fin.val_zero, Fin.val_one, Fin.val_two]
  norm_num [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two,
    Matrix.cons_val_three, Matrix.head_cons, Matrix.tail_cons]
  ring

private lemma triangleCayleyMengerMatrix_equilateral (s : ℂ) :
    -(triangleCayleyMengerMatrix s s s).det = 3 * s ^ 2 := by
  rw [neg_triangleCayleyMengerMatrix_det]
  ring

private lemma triangleCayleyMengerMatrix_collinear_det_zero (a b : ℂ) :
    (triangleCayleyMengerMatrix (a ^ 2) (b ^ 2) ((a + b) ^ 2)).det = 0 := by
  have hNeg := neg_triangleCayleyMengerMatrix_det (a ^ 2) (b ^ 2) ((a + b) ^ 2)
  have hZero : -(triangleCayleyMengerMatrix (a ^ 2) (b ^ 2) ((a + b) ^ 2)).det = 0 := by
    rw [hNeg]
    ring
  exact neg_eq_zero.mp hZero

private lemma triangleCayleyMengerMatrix_null_isosceles_det_zero (s : ℂ) :
    (triangleCayleyMengerMatrix 0 s s).det = 0 := by
  have hNeg := neg_triangleCayleyMengerMatrix_det 0 s s
  have hZero : -(triangleCayleyMengerMatrix 0 s s).det = 0 := by
    rw [hNeg]
    ring
  exact neg_eq_zero.mp hZero

private def cm6LeftFactor : Matrix (Fin 6) (Fin 6) ℝ :=
  Matrix.of fun i j =>
    if i = 0 then if j = 1 then 1 else 0
    else if i = 1 then if j = 0 then 1 else 0
    else if j = 1 then -1
    else if j = i then 1
    else 0

private def cm6RightFactor : Matrix (Fin 6) (Fin 6) ℝ :=
  Matrix.of fun k j =>
    if j = 1 then if k = 0 then 0 else 1
    else if k = j then 1
    else 0

private def cm6MidForm (s : ℝ) : Matrix (Fin 6) (Fin 6) ℝ :=
  Matrix.of fun i j =>
    if i = 0 then
      if j = 0 then 1 else if j = 1 then 0 else s
    else if i = 1 then
      if j = 0 then 0 else 1
    else
      if j = 1 then s else if j = i then -s else 0

private def cm6UpperForm (s : ℝ) : Matrix (Fin 6) (Fin 6) ℝ :=
  Matrix.of fun i j =>
    if i = 0 then
      if j = 0 then 1 else if j = 1 then 4 * s else s
    else if i = 1 then
      if j = 0 then 0 else if j = 1 then 5 else 1
    else
      if j = i then -s else 0

private def swap01Fn (i : Fin 6) : Fin 6 :=
  if i = 0 then 1 else if i = 1 then 0 else i

private def swap01Perm : Equiv.Perm (Fin 6) :=
  ⟨swap01Fn, swap01Fn,
    by intro i; fin_cases i <;> rfl,
    by intro i; fin_cases i <;> rfl⟩

private lemma cm6LeftFactor_det : cm6LeftFactor.det = -1 := by
  have hSwapEq : swap01Perm = Equiv.swap (0 : Fin 6) (1 : Fin 6) := by
    ext i
    fin_cases i <;> decide
  have hLower : (cm6LeftFactor.submatrix swap01Perm id).BlockTriangular OrderDual.toDual := by
    intro i j hij
    have hlt : i < j := hij
    fin_cases i <;> fin_cases j <;>
      first
      | exact absurd hlt (by decide)
      | rfl
  have hSubDet : (cm6LeftFactor.submatrix swap01Perm id).det = 1 := by
    rw [Matrix.det_of_isLowerTriangular _ hLower, Fin.prod_univ_six]
    change (1 : ℝ) * 1 * 1 * 1 * 1 * 1 = 1
    norm_num
  have hPerm : (cm6LeftFactor.submatrix swap01Perm id).det =
      (Equiv.Perm.sign swap01Perm : ℝ) * cm6LeftFactor.det :=
    Matrix.det_permute swap01Perm cm6LeftFactor
  have hSign : Equiv.Perm.sign swap01Perm = -1 := by
    rw [hSwapEq]
    exact Equiv.Perm.sign_swap (by decide)
  rw [hSign] at hPerm
  simp only [Units.val_neg, Units.val_one, Int.cast_neg, Int.cast_one, neg_one_mul] at hPerm
  linarith

private lemma cm6RightFactor_det : cm6RightFactor.det = 1 := by
  have hLower : cm6RightFactor.BlockTriangular OrderDual.toDual := by
    intro i j hij
    have hlt : i < j := hij
    fin_cases i <;> fin_cases j <;>
      first
      | exact absurd hlt (by decide)
      | rfl
  rw [Matrix.det_of_isLowerTriangular _ hLower, Fin.prod_univ_six]
  change (1 : ℝ) * 1 * 1 * 1 * 1 * 1 = 1
  norm_num

private lemma cm6UpperForm_det (s : ℝ) : (cm6UpperForm s).det = 5 * s ^ 4 := by
  have hUpper : (cm6UpperForm s).BlockTriangular id := by
    intro i j hij
    have hgt : j < i := hij
    fin_cases i <;> fin_cases j <;>
      first
      | exact absurd hgt (by decide)
      | rfl
  rw [Matrix.det_of_isUpperTriangular hUpper, Fin.prod_univ_six]
  change (1 : ℝ) * 5 * (-s) * (-s) * (-s) * (-s) = 5 * s ^ 4
  ring

private lemma cm6_left_mul_eq (s : ℝ) :
    cm6LeftFactor * equilateralFourSimplexCM s = cm6MidForm s := by
  ext i j
  rw [Matrix.mul_apply]
  by_cases hi0 : i = 0
  · subst hi0
    rw [Finset.sum_eq_single (1 : Fin 6)]
    · simp only [cm6LeftFactor, equilateralFourSimplexCM, cm6MidForm, Matrix.of_apply,
        ↓reduceIte, one_mul]
      by_cases hj0 : j = 0
      · subst hj0
        simp only [↓reduceIte, (by decide : (1 : Fin 6) ≠ 0), or_true]
      · by_cases hj1 : j = 1
        · subst hj1
          simp only [↓reduceIte, (by decide : (1 : Fin 6) ≠ 0)]
        · simp only [hj0, hj1, ↓reduceIte, (by decide : (1 : Fin 6) ≠ 0), or_self,
            Ne.symm hj1]
    · intro k _ hk1
      simp only [cm6LeftFactor, Matrix.of_apply, ↓reduceIte, hk1, zero_mul]
    · intro hAbs
      exact absurd (Finset.mem_univ (1 : Fin 6)) hAbs
  · by_cases hi1 : i = 1
    · subst hi1
      rw [Finset.sum_eq_single (0 : Fin 6)]
      · simp only [cm6LeftFactor, equilateralFourSimplexCM, cm6MidForm, Matrix.of_apply,
          ↓reduceIte, (by decide : (1 : Fin 6) ≠ 0), one_mul]
        by_cases hj0 : j = 0
        · subst hj0
          simp only [↓reduceIte]
        · simp only [hj0, ↓reduceIte, Ne.symm hj0, true_or]
      · intro k _ hk0
        simp only [cm6LeftFactor, Matrix.of_apply, ↓reduceIte, (by decide : (1 : Fin 6) ≠ 0),
          hk0, zero_mul]
      · intro hAbs
        exact absurd (Finset.mem_univ (0 : Fin 6)) hAbs
    · have hSplit :
          (∑ k : Fin 6, cm6LeftFactor i k * equilateralFourSimplexCM s k j) =
            cm6LeftFactor i 1 * equilateralFourSimplexCM s 1 j +
            cm6LeftFactor i i * equilateralFourSimplexCM s i j := by
        have hSub : ({(1 : Fin 6), i} : Finset (Fin 6)) ⊆ Finset.univ := Finset.subset_univ _
        rw [← Finset.sum_subset hSub]
        · rw [Finset.sum_pair (Ne.symm hi1)]
        · intro k _ hkNot
          have hk1 : k ≠ 1 := fun h => hkNot (by simp only [h, Finset.mem_insert, true_or])
          have hki : k ≠ i := fun h => hkNot (by simp only [h, Finset.mem_insert, Finset.mem_singleton, or_true])
          simp only [cm6LeftFactor, Matrix.of_apply, hi0, hi1, hk1, hki, ↓reduceIte, zero_mul]
      rw [hSplit]
      simp only [cm6LeftFactor, equilateralFourSimplexCM, cm6MidForm, Matrix.of_apply,
        hi0, hi1, ↓reduceIte]
      by_cases hj0 : j = 0
      · subst hj0
        simp only [(by decide : (1 : Fin 6) ≠ 0), hi0, ↓reduceIte, or_true,
          (by decide : (0 : Fin 6) ≠ 1), Ne.symm hi0]
        ring
      · by_cases hj1 : j = 1
        · subst hj1
          simp only [↓reduceIte, (by decide : (1 : Fin 6) ≠ 0), hi1, or_self]
          ring
        · by_cases hji : j = i
          · subst hji
            simp only [hj0, hj1, ↓reduceIte, (by decide : (1 : Fin 6) ≠ 0), or_self, Ne.symm hj1]
            ring
          · simp only [hj0, hj1, hji, ↓reduceIte, (by decide : (1 : Fin 6) ≠ 0), or_self,
              Ne.symm hj1, Ne.symm hji]
            ring

private lemma cm6_mid_right_eq (s : ℝ) :
    cm6MidForm s * cm6RightFactor = cm6UpperForm s := by
  ext i j
  rw [Matrix.mul_apply]
  by_cases hj1 : j = 1
  · subst hj1
    rw [Fin.sum_univ_six]
    fin_cases i
    · change (1 : ℝ) * 0 + 0 * 1 + s * 1 + s * 1 + s * 1 + s * 1 = 4 * s
      ring
    · change (0 : ℝ) * 0 + 1 * 1 + 1 * 1 + 1 * 1 + 1 * 1 + 1 * 1 = 5
      norm_num
    · change (0 : ℝ) * 0 + s * 1 + (-s) * 1 + 0 * 1 + 0 * 1 + 0 * 1 = 0
      ring
    · change (0 : ℝ) * 0 + s * 1 + 0 * 1 + (-s) * 1 + 0 * 1 + 0 * 1 = 0
      ring
    · change (0 : ℝ) * 0 + s * 1 + 0 * 1 + 0 * 1 + (-s) * 1 + 0 * 1 = 0
      ring
    · change (0 : ℝ) * 0 + s * 1 + 0 * 1 + 0 * 1 + 0 * 1 + (-s) * 1 = 0
      ring
  · rw [Finset.sum_eq_single j]
    · simp only [cm6MidForm, cm6RightFactor, cm6UpperForm, Matrix.of_apply, hj1, ↓reduceIte,
        mul_one]
    · intro k _ hkj
      simp only [cm6RightFactor, Matrix.of_apply, hj1, hkj, ↓reduceIte, mul_zero]
    · intro hAbs
      exact absurd (Finset.mem_univ j) hAbs

private lemma cm6_elimination_eq (s : ℝ) :
    cm6LeftFactor * equilateralFourSimplexCM s * cm6RightFactor = cm6UpperForm s := by
  rw [cm6_left_mul_eq, cm6_mid_right_eq]

private lemma equilateralFourSimplexCM_det (s : ℝ) :
    (equilateralFourSimplexCM s).det = -5 * s ^ 4 := by
  have hDet := congrArg Matrix.det (cm6_elimination_eq s)
  rw [Matrix.det_mul, Matrix.det_mul, cm6LeftFactor_det, cm6RightFactor_det, cm6UpperForm_det] at hDet
  linarith

private lemma equilateralFourSimplex_volume (s : ℝ) :
    equilateralFourSimplexVolSq s = 5 * s ^ 4 / 9216 ∧
    (0 < s →
      0 < equilateralFourSimplexVolSq s ∧
      Real.sqrt (equilateralFourSimplexVolSq s) = Real.sqrt 5 * s ^ 2 / 96) := by
  have hVolSq : equilateralFourSimplexVolSq s = 5 * s ^ 4 / 9216 := by
    unfold equilateralFourSimplexVolSq
    rw [equilateralFourSimplexCM_det]
    ring
  refine ⟨hVolSq, fun hs => ?_⟩
  have hPos : 0 < equilateralFourSimplexVolSq s := by
    rw [hVolSq]
    positivity
  refine ⟨hPos, ?_⟩
  rw [hVolSq]
  have hRhsNonneg : 0 ≤ Real.sqrt 5 * s ^ 2 / 96 := by positivity
  have hSq : (Real.sqrt 5 * s ^ 2 / 96) ^ 2 = 5 * s ^ 4 / 9216 := by
    have hSqrt5Sq : (Real.sqrt 5) ^ 2 = 5 := Real.sq_sqrt (by norm_num)
    calc
      (Real.sqrt 5 * s ^ 2 / 96) ^ 2 = (Real.sqrt 5) ^ 2 * s ^ 4 / 9216 := by ring
      _ = 5 * s ^ 4 / 9216 := by rw [hSqrt5Sq]
  rw [← hSq, Real.sqrt_sq hRhsNonneg]

private lemma equilateralReggeAction_derivs_and_ghp_saddle (cA cV lam : ℝ)
    (hcA : 0 < cA) (hcV : 0 < cV) (hlam : 0 < lam) :
    (∀ s : ℝ, HasDerivAt (equilateralReggeAction cA cV lam) (cA - 2 * cV * lam * s) s) ∧
    (∀ s : ℝ, HasDerivAt (fun u => cA - 2 * cV * lam * u) (-2 * cV * lam) s) ∧
    0 < equilateralReggeSaddle cA cV lam ∧
    (∀ s : ℝ, cA - 2 * cV * lam * s = 0 ↔ s = equilateralReggeSaddle cA cV lam) ∧
    HasDerivAt (equilateralReggeAction cA cV lam) 0 (equilateralReggeSaddle cA cV lam) ∧
    -2 * cV * lam < 0 := by
  have hFirst : ∀ s : ℝ,
      HasDerivAt (equilateralReggeAction cA cV lam) (cA - 2 * cV * lam * s) s := by
    intro s
    have hLin : HasDerivAt (fun u : ℝ => cA * u) cA s := by
      simpa only [mul_one] using (hasDerivAt_id' s).const_mul cA
    have hSq : HasDerivAt (fun u : ℝ => u ^ 2) (2 * s) s := by
      simpa only [Nat.cast_ofNat, Nat.add_one_sub_one, pow_one, mul_one] using
        (hasDerivAt_pow 2 s)
    have hQuad : HasDerivAt (fun u : ℝ => cV * lam * u ^ 2) (cV * lam * (2 * s)) s :=
      hSq.const_mul (cV * lam)
    have hSub : HasDerivAt (fun u : ℝ => cA * u - cV * lam * u ^ 2)
        (cA - cV * lam * (2 * s)) s :=
      hLin.fun_sub hQuad
    have hEq : cA - cV * lam * (2 * s) = cA - 2 * cV * lam * s := by ring
    rw [hEq] at hSub
    exact hSub
  have hSecond : ∀ s : ℝ, HasDerivAt (fun u => cA - 2 * cV * lam * u) (-2 * cV * lam) s := by
    intro s
    have hConst : HasDerivAt (fun _ : ℝ => cA) 0 s := hasDerivAt_const s cA
    have hLin : HasDerivAt (fun u : ℝ => 2 * cV * lam * u) (2 * cV * lam) s := by
      simpa only [mul_one] using (hasDerivAt_id' s).const_mul (2 * cV * lam)
    have hSub : HasDerivAt (fun u : ℝ => cA - 2 * cV * lam * u) (0 - 2 * cV * lam) s :=
      hConst.fun_sub hLin
    have hEq : (0 : ℝ) - 2 * cV * lam = -2 * cV * lam := by ring
    rw [hEq] at hSub
    exact hSub
  have hDenPos : 0 < 2 * cV * lam := by positivity
  have hSaddlePos : 0 < equilateralReggeSaddle cA cV lam := by
    unfold equilateralReggeSaddle
    exact div_pos hcA hDenPos
  have hUnique : ∀ s : ℝ, cA - 2 * cV * lam * s = 0 ↔ s = equilateralReggeSaddle cA cV lam := by
    intro s
    unfold equilateralReggeSaddle
    constructor
    · intro hZero
      have hMul : 2 * cV * lam * s = cA := by linarith
      field_simp [hDenPos.ne']
      linarith
    · intro hEq
      rw [hEq]
      field_simp [hDenPos.ne']
      ring
  have hStat : HasDerivAt (equilateralReggeAction cA cV lam) 0 (equilateralReggeSaddle cA cV lam) := by
    have h0 : cA - 2 * cV * lam * equilateralReggeSaddle cA cV lam = 0 :=
      (hUnique (equilateralReggeSaddle cA cV lam)).mpr rfl
    rw [← h0]
    exact hFirst (equilateralReggeSaddle cA cV lam)
  have hNegCurv : -2 * cV * lam < 0 := by nlinarith
  exact ⟨hFirst, hSecond, hSaddlePos, hUnique, hStat, hNegCurv⟩

private lemma holomorphic_regge_schlafli_deriv {H S : Type*} [Fintype H] [Fintype S]
    (A ε : H → ℂ → ℂ) (V : S → ℂ → ℂ)
    (A' ε' : H → ℂ) (V' : S → ℂ) (lam z : ℂ)
    (hA : ∀ h : H, HasDerivAt (A h) (A' h) z)
    (hε : ∀ h : H, HasDerivAt (ε h) (ε' h) z)
    (hV : ∀ σ : S, HasDerivAt (V σ) (V' σ) z)
    (hSchlafli : ∑ h : H, A h z * ε' h = 0) :
    HasDerivAt (holomorphicReggeAction A ε V lam)
      ((∑ h : H, A' h * ε h z) - lam * (∑ σ : S, V' σ)) z := by
  have hHingeEach : ∀ h ∈ (Finset.univ : Finset H),
      HasDerivAt (fun w => A h w * ε h w) (A' h * ε h z + A h z * ε' h) z := by
    intro h _
    exact (hA h).mul (hε h)
  have hHingeSum : HasDerivAt (fun w => ∑ h : H, A h w * ε h w)
      (∑ h : H, (A' h * ε h z + A h z * ε' h)) z :=
    HasDerivAt.fun_sum hHingeEach
  have hHingeCancel :
      (∑ h : H, (A' h * ε h z + A h z * ε' h)) = ∑ h : H, A' h * ε h z := by
    rw [Finset.sum_add_distrib, hSchlafli, add_zero]
  rw [hHingeCancel] at hHingeSum
  have hVolEach : ∀ σ ∈ (Finset.univ : Finset S), HasDerivAt (V σ) (V' σ) z := by
    intro σ _
    exact hV σ
  have hVolSum : HasDerivAt (fun w => ∑ σ : S, V σ w) (∑ σ : S, V' σ) z :=
    HasDerivAt.fun_sum hVolEach
  have hVolScaled : HasDerivAt (fun w => lam * ∑ σ : S, V σ w) (lam * ∑ σ : S, V' σ) z :=
    hVolSum.const_mul lam
  exact hHingeSum.fun_sub hVolScaled

/-- **Headline Theorem 1:** Exact bordered `4 x 4` complex triangle Cayley-Menger determinant
    (`16 A_h^2 = -det CM_3`, equilateral positivity `3 s^2 > 0`, and exact vanishing on collinear
    and null-isosceles triangles `(0, s, s)`), exact `6 x 6` equilateral 4-simplex Cayley-Menger
    determinant `-5 s^4` (`V_4 = sqrt 5 * s^2 / 96`), closed equilateral Regge unique stationary
    saddle with strictly negative homogeneous conformal-scale curvature `-2 c_V Lambda < 0` in the
    `S_R = sum A_h eps_h - Lambda sum V_4` convention (matching the single negative uniform scale
    mode on closed curved `partial beta_5`), and conditional holomorphic variational Schlafli
    cancellation given the input Schlafli hypothesis `sum_h A_h eps'_h = 0` on arbitrary finite
    simplicial complexes. -/
theorem thm_cayley_menger_holomorphic_schlafli_and_conformal_ghp_signature :
    (∀ s1 s2 s3 : ℂ,
      -(triangleCayleyMengerMatrix s1 s2 s3).det =
        2 * (s1 * s2 + s2 * s3 + s3 * s1) - (s1 ^ 2 + s2 ^ 2 + s3 ^ 2)) ∧
    (∀ s : ℂ, -(triangleCayleyMengerMatrix s s s).det = 3 * s ^ 2) ∧
    (∀ s : ℝ, 0 < s →
      -(triangleCayleyMengerMatrix (s : ℂ) (s : ℂ) (s : ℂ)).det = ((3 * s ^ 2 : ℝ) : ℂ) ∧
      0 < 3 * s ^ 2) ∧
    (∀ a b : ℂ, (triangleCayleyMengerMatrix (a ^ 2) (b ^ 2) ((a + b) ^ 2)).det = 0) ∧
    (∀ s : ℂ, (triangleCayleyMengerMatrix 0 s s).det = 0) ∧
    (∀ s : ℝ,
      (equilateralFourSimplexCM s).det = -5 * s ^ 4 ∧
      equilateralFourSimplexVolSq s = 5 * s ^ 4 / 9216 ∧
      (0 < s →
        0 < equilateralFourSimplexVolSq s ∧
        Real.sqrt (equilateralFourSimplexVolSq s) = Real.sqrt 5 * s ^ 2 / 96)) ∧
    (∀ cA cV lam : ℝ, 0 < cA → 0 < cV → 0 < lam →
      (∀ s : ℝ, HasDerivAt (equilateralReggeAction cA cV lam) (cA - 2 * cV * lam * s) s) ∧
      (∀ s : ℝ, HasDerivAt (fun u => cA - 2 * cV * lam * u) (-2 * cV * lam) s) ∧
      0 < equilateralReggeSaddle cA cV lam ∧
      (∀ s : ℝ, cA - 2 * cV * lam * s = 0 ↔ s = equilateralReggeSaddle cA cV lam) ∧
      HasDerivAt (equilateralReggeAction cA cV lam) 0 (equilateralReggeSaddle cA cV lam) ∧
      -2 * cV * lam < 0) ∧
    (∀ (H S : Type) [Fintype H] [Fintype S]
      (A ε : H → ℂ → ℂ) (V : S → ℂ → ℂ) (A' ε' : H → ℂ) (V' : S → ℂ) (lam z : ℂ),
      (∀ h : H, HasDerivAt (A h) (A' h) z) →
      (∀ h : H, HasDerivAt (ε h) (ε' h) z) →
      (∀ σ : S, HasDerivAt (V σ) (V' σ) z) →
      (∑ h : H, A h z * ε' h = 0) →
      HasDerivAt (holomorphicReggeAction A ε V lam)
        ((∑ h : H, A' h * ε h z) - lam * (∑ σ : S, V' σ)) z) := by
  refine ⟨neg_triangleCayleyMengerMatrix_det,
    triangleCayleyMengerMatrix_equilateral,
    fun s hs => ⟨by rw [triangleCayleyMengerMatrix_equilateral]; push_cast; rfl, by positivity⟩,
    triangleCayleyMengerMatrix_collinear_det_zero,
    triangleCayleyMengerMatrix_null_isosceles_det_zero,
    fun s => ⟨equilateralFourSimplexCM_det s, (equilateralFourSimplex_volume s).1,
      (equilateralFourSimplex_volume s).2⟩,
    fun cA cV lam hcA hcV hlam =>
      equilateralReggeAction_derivs_and_ghp_saddle cA cV lam hcA hcV hlam,
    fun H S _ _ A ε V A' ε' V' lam z hA hε hV hSchlafli =>
      holomorphic_regge_schlafli_deriv A ε V A' ε' V' lam z hA hε hV hSchlafli⟩

/-! ## Section 2: Holomorphic Morse Flow, Kahler Compatibility, and Average-Phase Reweighting -/

/-- Continuous linear functional on `(Fin n → ℝ) × (Fin n → ℝ)` pairing partial gradients
    `(gx, gy)` with tangent displacements `(vx, vy)`. -/
def gradientCLM {n : ℕ} (gx gy : Fin n → ℝ) :
    ((Fin n → ℝ) × (Fin n → ℝ)) →L[ℝ] ℝ :=
  (∑ k : Fin n,
      gx k • ((ContinuousLinearMap.proj (R := ℝ) k).comp
        (ContinuousLinearMap.fst ℝ (Fin n → ℝ) (Fin n → ℝ)))) +
  (∑ k : Fin n,
      gy k • ((ContinuousLinearMap.proj (R := ℝ) k).comp
        (ContinuousLinearMap.snd ℝ (Fin n → ℝ) (Fin n → ℝ))))

/-- Concrete 1D holomorphic quadratic height `h(x, y) = (x_0^2 - y_0^2) / 2 = Re(z^2 / 2)`. -/
def quadraticWitnessHeight (p : (Fin 1 → ℝ) × (Fin 1 → ℝ)) : ℝ :=
  (p.1 0 ^ 2 - p.2 0 ^ 2) / 2

/-- Concrete 1D holomorphic quadratic phase `phi(x, y) = x_0 * y_0 = Im(z^2 / 2)`. -/
def quadraticWitnessPhase (p : (Fin 1 → ℝ) × (Fin 1 → ℝ)) : ℝ :=
  p.1 0 * p.2 0

private lemma gradientCLM_apply {n : ℕ} (gx gy vx vy : Fin n → ℝ) :
    gradientCLM gx gy (vx, vy) =
      (∑ k : Fin n, gx k * vx k) + (∑ k : Fin n, gy k * vy k) := by
  unfold gradientCLM
  simp only [add_apply, FunLike.coe_sum, Finset.sum_apply, smul_apply,
    ContinuousLinearMap.comp_apply, ContinuousLinearMap.proj_apply, smul_eq_mul]
  rfl

private lemma chain_rule_real_imag {n : ℕ}
    (x y : ℝ → Fin n → ℝ) (vx vy : Fin n → ℝ)
    (f : ((Fin n → ℝ) × (Fin n → ℝ)) → ℝ) (gx gy : Fin n → ℝ) (t : ℝ)
    (hf : HasFDerivAt f (gradientCLM gx gy) (x t, y t))
    (hx : ∀ k : Fin n, HasDerivAt (fun s => x s k) (vx k) t)
    (hy : ∀ k : Fin n, HasDerivAt (fun s => y s k) (vy k) t) :
    HasDerivAt (fun s => f (x s, y s))
      ((∑ k : Fin n, gx k * vx k) + (∑ k : Fin n, gy k * vy k)) t := by
  have hxVec : HasDerivAt x vx t := hasDerivAt_pi.mpr hx
  have hyVec : HasDerivAt y vy t := hasDerivAt_pi.mpr hy
  have hPair : HasDerivAt (fun s => (x s, y s)) (vx, vy) t := hxVec.prodMk hyVec
  have hComp : HasDerivAt (fun s => f (x s, y s)) (gradientCLM gx gy (vx, vy)) t :=
    hf.comp_hasDerivAt t hPair
  rw [gradientCLM_apply] at hComp
  exact hComp

private lemma sum_weighted_grad_sq_nonneg {n : ℕ}
    (mx my hx hy : Fin n → ℝ) (hmx : ∀ k, 0 < mx k) (hmy : ∀ k, 0 < my k) :
    0 ≤ ∑ k : Fin n, (mx k * hx k ^ 2 + my k * hy k ^ 2) := by
  refine Finset.sum_nonneg fun k _ => ?_
  have h1 : 0 ≤ mx k * hx k ^ 2 := mul_nonneg (hmx k).le (sq_nonneg (hx k))
  have h2 : 0 ≤ my k * hy k ^ 2 := mul_nonneg (hmy k).le (sq_nonneg (hy k))
  linarith

private lemma sum_weighted_grad_sq_pos {n : ℕ}
    (mx my hx hy : Fin n → ℝ) (hmx : ∀ k, 0 < mx k) (hmy : ∀ k, 0 < my k)
    (hNe : ∃ k : Fin n, hx k ≠ 0 ∨ hy k ≠ 0) :
    0 < ∑ k : Fin n, (mx k * hx k ^ 2 + my k * hy k ^ 2) := by
  obtain ⟨k0, hk0⟩ := hNe
  refine Finset.sum_pos' (fun k _ => ?_) ⟨k0, Finset.mem_univ k0, ?_⟩
  · exact add_nonneg (mul_nonneg (hmx k).le (sq_nonneg _)) (mul_nonneg (hmy k).le (sq_nonneg _))
  · rcases hk0 with hxNe | hyNe
    · have h1 : 0 < mx k0 * hx k0 ^ 2 := mul_pos (hmx k0) (sq_pos_of_ne_zero hxNe)
      have h2 : 0 ≤ my k0 * hy k0 ^ 2 := mul_nonneg (hmy k0).le (sq_nonneg _)
      linarith
    · have h1 : 0 ≤ mx k0 * hx k0 ^ 2 := mul_nonneg (hmx k0).le (sq_nonneg _)
      have h2 : 0 < my k0 * hy k0 ^ 2 := mul_pos (hmy k0) (sq_pos_of_ne_zero hyNe)
      linarith

private lemma preconditioned_picard_lefschetz_flow {n : ℕ}
    (x y : ℝ → Fin n → ℝ) (h φ : ((Fin n → ℝ) × (Fin n → ℝ)) → ℝ)
    (hx hy φx φy mx my : Fin n → ℝ) (t : ℝ)
    (hh : HasFDerivAt h (gradientCLM hx hy) (x t, y t))
    (hφ : HasFDerivAt φ (gradientCLM φx φy) (x t, y t))
    (hCR1 : ∀ k : Fin n, hx k = φy k)
    (hCR2 : ∀ k : Fin n, hy k = -(φx k))
    (hmx : ∀ k : Fin n, 0 < mx k)
    (hmy : ∀ k : Fin n, 0 < my k)
    (hxFlow : ∀ k : Fin n, HasDerivAt (fun s => x s k) (-(mx k * hx k)) t)
    (hyFlow : ∀ k : Fin n, HasDerivAt (fun s => y s k) (-(my k * hy k)) t) :
    HasDerivAt (fun s => h (x s, y s))
      (-∑ k : Fin n, (mx k * hx k ^ 2 + my k * hy k ^ 2)) t ∧
    (-∑ k : Fin n, (mx k * hx k ^ 2 + my k * hy k ^ 2)) ≤ 0 ∧
    ((∃ k : Fin n, hx k ≠ 0 ∨ hy k ≠ 0) →
      (-∑ k : Fin n, (mx k * hx k ^ 2 + my k * hy k ^ 2)) < 0) ∧
    HasDerivAt (fun s => φ (x s, y s))
      (∑ k : Fin n, (mx k - my k) * (hx k * hy k)) t ∧
    ((∀ k : Fin n, mx k = my k) → HasDerivAt (fun s => φ (x s, y s)) 0 t) := by
  have hhRaw := chain_rule_real_imag x y (fun k => -(mx k * hx k)) (fun k => -(my k * hy k))
    h hx hy t hh hxFlow hyFlow
  have hhEq :
      (∑ k : Fin n, hx k * -(mx k * hx k)) + (∑ k : Fin n, hy k * -(my k * hy k)) =
      -∑ k : Fin n, (mx k * hx k ^ 2 + my k * hy k ^ 2) := by
    rw [← Finset.sum_add_distrib, ← Finset.sum_neg_distrib]
    refine Finset.sum_congr rfl fun k _ => ?_
    ring
  rw [hhEq] at hhRaw
  have hφRaw := chain_rule_real_imag x y (fun k => -(mx k * hx k)) (fun k => -(my k * hy k))
    φ φx φy t hφ hxFlow hyFlow
  have hφEq :
      (∑ k : Fin n, φx k * -(mx k * hx k)) + (∑ k : Fin n, φy k * -(my k * hy k)) =
      ∑ k : Fin n, (mx k - my k) * (hx k * hy k) := by
    rw [← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun k _ => ?_
    have h1 : φy k = hx k := (hCR1 k).symm
    have h2 : φx k = -hy k := by linarith [hCR2 k]
    rw [h1, h2]
    ring
  rw [hφEq] at hφRaw
  have hNonpos : (-∑ k : Fin n, (mx k * hx k ^ 2 + my k * hy k ^ 2)) ≤ 0 := by
    linarith [sum_weighted_grad_sq_nonneg mx my hx hy hmx hmy]
  have hStrict : (∃ k : Fin n, hx k ≠ 0 ∨ hy k ≠ 0) →
      (-∑ k : Fin n, (mx k * hx k ^ 2 + my k * hy k ^ 2)) < 0 := by
    intro hNe
    linarith [sum_weighted_grad_sq_pos mx my hx hy hmx hmy hNe]
  have hKahler : (∀ k : Fin n, mx k = my k) → HasDerivAt (fun s => φ (x s, y s)) 0 t := by
    intro hEqM
    have hSumZero : (∑ k : Fin n, (mx k - my k) * (hx k * hy k)) = 0 := by
      refine Finset.sum_eq_zero fun k _ => ?_
      rw [hEqM k]
      ring
    rw [hSumZero] at hφRaw
    exact hφRaw
  exact ⟨hhRaw, hNonpos, hStrict, hφRaw, hKahler⟩

private lemma upward_picard_lefschetz_flow {n : ℕ}
    (x y : ℝ → Fin n → ℝ) (h φ : ((Fin n → ℝ) × (Fin n → ℝ)) → ℝ)
    (hx hy φx φy : Fin n → ℝ) (t : ℝ)
    (hh : HasFDerivAt h (gradientCLM hx hy) (x t, y t))
    (hφ : HasFDerivAt φ (gradientCLM φx φy) (x t, y t))
    (hCR1 : ∀ k : Fin n, hx k = φy k)
    (hCR2 : ∀ k : Fin n, hy k = -(φx k))
    (hxFlow : ∀ k : Fin n, HasDerivAt (fun s => x s k) (hx k) t)
    (hyFlow : ∀ k : Fin n, HasDerivAt (fun s => y s k) (hy k) t) :
    HasDerivAt (fun s => h (x s, y s)) (∑ k : Fin n, (hx k ^ 2 + hy k ^ 2)) t ∧
    0 ≤ (∑ k : Fin n, (hx k ^ 2 + hy k ^ 2)) ∧
    ((∃ k : Fin n, hx k ≠ 0 ∨ hy k ≠ 0) → 0 < (∑ k : Fin n, (hx k ^ 2 + hy k ^ 2))) ∧
    HasDerivAt (fun s => φ (x s, y s)) 0 t := by
  have hhRaw := chain_rule_real_imag x y hx hy h hx hy t hh hxFlow hyFlow
  have hhEq :
      (∑ k : Fin n, hx k * hx k) + (∑ k : Fin n, hy k * hy k) =
      ∑ k : Fin n, (hx k ^ 2 + hy k ^ 2) := by
    rw [← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun k _ => ?_
    ring
  rw [hhEq] at hhRaw
  have hφRaw := chain_rule_real_imag x y hx hy φ φx φy t hφ hxFlow hyFlow
  have hφEq :
      (∑ k : Fin n, φx k * hx k) + (∑ k : Fin n, φy k * hy k) = 0 := by
    rw [← Finset.sum_add_distrib]
    refine Finset.sum_eq_zero fun k _ => ?_
    have h1 : φy k = hx k := (hCR1 k).symm
    have h2 : φx k = -hy k := by linarith [hCR2 k]
    rw [h1, h2]
    ring
  rw [hφEq] at hφRaw
  have hOnePos : ∀ k : Fin n, (0 : ℝ) < 1 := fun _ => by norm_num
  have hRewrite :
      (∑ k : Fin n, (hx k ^ 2 + hy k ^ 2)) =
      ∑ k : Fin n, ((1 : ℝ) * hx k ^ 2 + (1 : ℝ) * hy k ^ 2) := by
    refine Finset.sum_congr rfl fun k _ => by ring
  have hNonneg : 0 ≤ ∑ k : Fin n, (hx k ^ 2 + hy k ^ 2) := by
    rw [hRewrite]
    exact sum_weighted_grad_sq_nonneg (fun _ => 1) (fun _ => 1) hx hy hOnePos hOnePos
  have hPos : (∃ k : Fin n, hx k ≠ 0 ∨ hy k ≠ 0) → 0 < ∑ k : Fin n, (hx k ^ 2 + hy k ^ 2) := by
    intro hNe
    rw [hRewrite]
    exact sum_weighted_grad_sq_pos (fun _ => 1) (fun _ => 1) hx hy hOnePos hOnePos hNe
  exact ⟨hhRaw, hNonneg, hPos, hφRaw⟩

private lemma non_kahler_phase_drift_witness :
    let x : ℝ → Fin 1 → ℝ := fun s _ => 1 - s
    let y : ℝ → Fin 1 → ℝ := fun s _ => 1 + 2 * s
    let hx : Fin 1 → ℝ := fun _ => 1
    let hy : Fin 1 → ℝ := fun _ => -1
    let φx : Fin 1 → ℝ := fun _ => 1
    let φy : Fin 1 → ℝ := fun _ => 1
    let mx : Fin 1 → ℝ := fun _ => 1
    let my : Fin 1 → ℝ := fun _ => 2
    HasFDerivAt quadraticWitnessHeight (gradientCLM hx hy) (x 0, y 0) ∧
    HasFDerivAt quadraticWitnessPhase (gradientCLM φx φy) (x 0, y 0) ∧
    (∀ k : Fin 1, 0 < mx k ∧ 0 < my k) ∧
    (∀ k : Fin 1, hx k = φy k ∧ hy k = -(φx k)) ∧
    (∀ k : Fin 1, HasDerivAt (fun s => x s k) (-(mx k * hx k)) 0) ∧
    (∀ k : Fin 1, HasDerivAt (fun s => y s k) (-(my k * hy k)) 0) ∧
    HasDerivAt (fun s => quadraticWitnessHeight (x s, y s)) (-3) 0 ∧
    HasDerivAt (fun s => quadraticWitnessPhase (x s, y s)) 1 0 ∧
    (1 : ℝ) ≠ 0 := by
  dsimp only
  let p0 : (Fin 1 → ℝ) × (Fin 1 → ℝ) := (fun _ => 1 - (0 : ℝ), fun _ => 1 + 2 * (0 : ℝ))
  let Lx : ((Fin 1 → ℝ) × (Fin 1 → ℝ)) →L[ℝ] ℝ :=
    (ContinuousLinearMap.proj (R := ℝ) (0 : Fin 1)).comp
      (ContinuousLinearMap.fst ℝ (Fin 1 → ℝ) (Fin 1 → ℝ))
  let Ly : ((Fin 1 → ℝ) × (Fin 1 → ℝ)) →L[ℝ] ℝ :=
    (ContinuousLinearMap.proj (R := ℝ) (0 : Fin 1)).comp
      (ContinuousLinearMap.snd ℝ (Fin 1 → ℝ) (Fin 1 → ℝ))
  have hLx : HasFDerivAt (fun p : (Fin 1 → ℝ) × (Fin 1 → ℝ) => p.1 0) Lx p0 :=
    Lx.hasFDerivAt
  have hLy : HasFDerivAt (fun p : (Fin 1 → ℝ) × (Fin 1 → ℝ) => p.2 0) Ly p0 :=
    Ly.hasFDerivAt
  have hLxVal : p0.1 0 = 1 := by simp only [p0, sub_zero]
  have hLyVal : p0.2 0 = 1 := by simp only [p0, mul_zero, add_zero]
  have hhFDeriv : HasFDerivAt quadraticWitnessHeight (gradientCLM (fun _ => 1) (fun _ => -1)) p0 := by
    have hX2 := hLx.mul hLx
    have hY2 := hLy.mul hLy
    have hSub := hX2.sub hY2
    have hDiv := hSub.const_smul (1 / 2 : ℝ)
    have hFun :
        ((1 / 2 : ℝ) •
          (((fun p : (Fin 1 → ℝ) × (Fin 1 → ℝ) => p.1 0) * fun p => p.1 0) -
            (fun p => p.2 0) * fun p => p.2 0)) =
        quadraticWitnessHeight := by
      funext p
      unfold quadraticWitnessHeight
      simp only [Pi.smul_apply, Pi.sub_apply, Pi.mul_apply, smul_eq_mul]
      ring
    rw [hFun] at hDiv
    have hMapEq :
        (1 / 2 : ℝ) • ((p0.1 0 • Lx + p0.1 0 • Lx) - (p0.2 0 • Ly + p0.2 0 • Ly)) =
        gradientCLM (fun _ => 1) (fun _ => -1) := by
      apply ContinuousLinearMap.ext
      rintro ⟨vx, vy⟩
      rw [gradientCLM_apply]
      simp only [smul_apply, sub_apply, add_apply, Fin.sum_univ_one, Lx, Ly,
        ContinuousLinearMap.comp_apply, ContinuousLinearMap.proj_apply, smul_eq_mul,
        hLxVal, hLyVal]
      change (1 / 2 : ℝ) * ((1 * vx 0 + 1 * vx 0) - (1 * vy 0 + 1 * vy 0)) =
        1 * vx 0 + (-1) * vy 0
      ring
    rw [hMapEq] at hDiv
    exact hDiv
  have hφFDeriv : HasFDerivAt quadraticWitnessPhase (gradientCLM (fun _ => 1) (fun _ => 1)) p0 := by
    have hProd := hLx.mul hLy
    have hProdFun :
        ((fun p : (Fin 1 → ℝ) × (Fin 1 → ℝ) => p.1 0) * fun p => p.2 0) =
        quadraticWitnessPhase := by
      funext p
      rfl
    rw [hProdFun] at hProd
    have hMapEq : p0.1 0 • Ly + p0.2 0 • Lx = gradientCLM (fun _ => 1) (fun _ => 1) := by
      apply ContinuousLinearMap.ext
      rintro ⟨vx, vy⟩
      rw [gradientCLM_apply]
      simp only [add_apply, smul_apply, Fin.sum_univ_one, Lx, Ly,
        ContinuousLinearMap.comp_apply, ContinuousLinearMap.proj_apply, smul_eq_mul,
        hLxVal, hLyVal]
      change 1 * vy 0 + 1 * vx 0 = 1 * vx 0 + 1 * vy 0
      ring
    rw [hMapEq] at hProd
    exact hProd
  have hMxMy : ∀ k : Fin 1, (0 : ℝ) < 1 ∧ (0 : ℝ) < 2 := fun _ => ⟨by norm_num, by norm_num⟩
  have hCR : ∀ k : Fin 1, (1 : ℝ) = 1 ∧ (-1 : ℝ) = -(1 : ℝ) := fun _ => ⟨rfl, rfl⟩
  have hxFlow : ∀ k : Fin 1, HasDerivAt (fun s : ℝ => 1 - s) (-(1 * 1)) 0 := by
    intro _
    simpa only [zero_sub, mul_one] using
      (hasDerivAt_const (0 : ℝ) (1 : ℝ)).fun_sub (hasDerivAt_id' (0 : ℝ))
  have hyFlow : ∀ k : Fin 1, HasDerivAt (fun s : ℝ => 1 + 2 * s) (-(2 * (-1 : ℝ))) 0 := by
    intro _
    have h2 : HasDerivAt (fun s : ℝ => 2 * s) 2 0 := by
      simpa only [mul_one] using (hasDerivAt_id' (0 : ℝ)).const_mul (2 : ℝ)
    have hAdd : HasDerivAt (fun s : ℝ => 1 + 2 * s) (0 + 2) 0 :=
      (hasDerivAt_const (0 : ℝ) (1 : ℝ)).fun_add h2
    have hEq : (0 : ℝ) + 2 = -(2 * (-1 : ℝ)) := by norm_num
    rw [hEq] at hAdd
    exact hAdd
  obtain ⟨hhRaw, _, _, hφRaw, _⟩ :=
    preconditioned_picard_lefschetz_flow
      (fun s _ => 1 - s) (fun s _ => 1 + 2 * s)
      quadraticWitnessHeight quadraticWitnessPhase
      (fun _ => 1) (fun _ => -1) (fun _ => 1) (fun _ => 1) (fun _ => 1) (fun _ => 2) 0
      hhFDeriv hφFDeriv (fun _ => rfl) (fun _ => rfl)
      (fun _ => by norm_num) (fun _ => by norm_num) hxFlow hyFlow
  have hhVal : (-∑ k : Fin 1, ((1 : ℝ) * (1 : ℝ) ^ 2 + (2 : ℝ) * (-1 : ℝ) ^ 2)) = -3 := by
    simp only [Fin.sum_univ_one]
    norm_num
  have hφVal : (∑ k : Fin 1, ((1 : ℝ) - 2) * ((1 : ℝ) * (-1 : ℝ))) = 1 := by
    simp only [Fin.sum_univ_one]
    norm_num
  rw [hhVal] at hhRaw
  rw [hφVal] at hφRaw
  exact ⟨hhFDeriv, hφFDeriv, hMxMy, hCR, hxFlow, hyFlow, hhRaw, hφRaw, by norm_num⟩

private lemma average_phase_reweighting_bound {m : ℕ}
    (w θ : Fin m → ℝ) (hw : ∀ j : Fin m, 0 ≤ w j) (hSumPos : 0 < ∑ j : Fin m, w j) :
    ‖∑ j : Fin m, (w j : ℂ) * Complex.exp (Complex.I * (θ j : ℂ))‖ ≤ ∑ j : Fin m, w j ∧
    ‖∑ j : Fin m, (w j : ℂ) * Complex.exp (Complex.I * (θ j : ℂ))‖ / (∑ j : Fin m, w j) ≤ 1 ∧
    (∀ θ0 : ℝ, (∀ j : Fin m, θ j = θ0) →
      ‖∑ j : Fin m, (w j : ℂ) * Complex.exp (Complex.I * (θ j : ℂ))‖ = ∑ j : Fin m, w j ∧
      ‖∑ j : Fin m, (w j : ℂ) * Complex.exp (Complex.I * (θ j : ℂ))‖ / (∑ j : Fin m, w j) = 1) := by
  have hTermNorm : ∀ j : Fin m,
      ‖(w j : ℂ) * Complex.exp (Complex.I * (θ j : ℂ))‖ = w j := by
    intro j
    rw [norm_mul, Complex.norm_real, Real.norm_eq_abs, abs_of_nonneg (hw j)]
    have hComm : Complex.I * (θ j : ℂ) = (θ j : ℂ) * Complex.I := mul_comm _ _
    rw [hComm, Complex.norm_exp_ofReal_mul_I, mul_one]
  have hLe : ‖∑ j : Fin m, (w j : ℂ) * Complex.exp (Complex.I * (θ j : ℂ))‖ ≤ ∑ j : Fin m, w j := by
    calc
      ‖∑ j : Fin m, (w j : ℂ) * Complex.exp (Complex.I * (θ j : ℂ))‖
          ≤ ∑ j : Fin m, ‖(w j : ℂ) * Complex.exp (Complex.I * (θ j : ℂ))‖ :=
            norm_sum_le _ _
      _ = ∑ j : Fin m, w j := Finset.sum_congr rfl fun j _ => hTermNorm j
  have hDivLe : ‖∑ j : Fin m, (w j : ℂ) * Complex.exp (Complex.I * (θ j : ℂ))‖ /
      (∑ j : Fin m, w j) ≤ 1 :=
    (div_le_one hSumPos).mpr hLe
  refine ⟨hLe, hDivLe, fun θ0 hConst => ?_⟩
  have hFactor :
      (∑ j : Fin m, (w j : ℂ) * Complex.exp (Complex.I * (θ j : ℂ))) =
        ((∑ j : Fin m, w j : ℝ) : ℂ) * Complex.exp ((θ0 : ℂ) * Complex.I) := by
    have hRw : (∑ j : Fin m, (w j : ℂ) * Complex.exp (Complex.I * (θ j : ℂ))) =
        ∑ j : Fin m, (w j : ℂ) * Complex.exp ((θ0 : ℂ) * Complex.I) := by
      refine Finset.sum_congr rfl fun j _ => ?_
      rw [hConst j, mul_comm Complex.I (θ0 : ℂ)]
    rw [hRw, ← Finset.sum_mul, Complex.ofReal_sum]
  have hEq : ‖∑ j : Fin m, (w j : ℂ) * Complex.exp (Complex.I * (θ j : ℂ))‖ = ∑ j : Fin m, w j := by
    rw [hFactor, norm_mul, Complex.norm_real, Real.norm_eq_abs, abs_of_pos hSumPos,
      Complex.norm_exp_ofReal_mul_I, mul_one]
  refine ⟨hEq, ?_⟩
  rw [hEq, div_self hSumPos.ne']

/-- **Headline Theorem 2:** Exact arbitrary-dimension multivariable Cauchy-Riemann Picard-Lefschetz
    steepest-descent and steepest-ascent height monotonicity and stationary phase via `HasFDerivAt`,
    diagonal SPD preconditioning separating Kahler/Hermitian phase conservation (`m_x = m_y`) from
    non-Kahler phase drift (`phi' = sum_k (m_x - m_y) h_x h_y`) with an explicit holomorphic
    witness, and exact finite average-phase reweighting bounds reaching unit modulus `1` whenever
    the total reweighting phase (action phase plus residual Jacobian phase) is constant. -/
theorem thm_holomorphic_morse_picard_lefschetz_monotonicity_and_phase_invariance :
    (∀ (n : ℕ) (x y : ℝ → Fin n → ℝ) (h φ : ((Fin n → ℝ) × (Fin n → ℝ)) → ℝ)
      (hx hy φx φy : Fin n → ℝ) (t : ℝ),
      HasFDerivAt h (gradientCLM hx hy) (x t, y t) →
      HasFDerivAt φ (gradientCLM φx φy) (x t, y t) →
      (∀ k : Fin n, hx k = φy k) →
      (∀ k : Fin n, hy k = -(φx k)) →
      (∀ k : Fin n, HasDerivAt (fun s => x s k) (-hx k) t) →
      (∀ k : Fin n, HasDerivAt (fun s => y s k) (-hy k) t) →
      HasDerivAt (fun s => h (x s, y s)) (-∑ k : Fin n, (hx k ^ 2 + hy k ^ 2)) t ∧
      (-∑ k : Fin n, (hx k ^ 2 + hy k ^ 2)) ≤ 0 ∧
      ((∃ k : Fin n, hx k ≠ 0 ∨ hy k ≠ 0) → (-∑ k : Fin n, (hx k ^ 2 + hy k ^ 2)) < 0) ∧
      HasDerivAt (fun s => φ (x s, y s)) 0 t) ∧
    (∀ (n : ℕ) (x y : ℝ → Fin n → ℝ) (h φ : ((Fin n → ℝ) × (Fin n → ℝ)) → ℝ)
      (hx hy φx φy : Fin n → ℝ) (t : ℝ),
      HasFDerivAt h (gradientCLM hx hy) (x t, y t) →
      HasFDerivAt φ (gradientCLM φx φy) (x t, y t) →
      (∀ k : Fin n, hx k = φy k) →
      (∀ k : Fin n, hy k = -(φx k)) →
      (∀ k : Fin n, HasDerivAt (fun s => x s k) (hx k) t) →
      (∀ k : Fin n, HasDerivAt (fun s => y s k) (hy k) t) →
      HasDerivAt (fun s => h (x s, y s)) (∑ k : Fin n, (hx k ^ 2 + hy k ^ 2)) t ∧
      0 ≤ (∑ k : Fin n, (hx k ^ 2 + hy k ^ 2)) ∧
      ((∃ k : Fin n, hx k ≠ 0 ∨ hy k ≠ 0) → 0 < (∑ k : Fin n, (hx k ^ 2 + hy k ^ 2))) ∧
      HasDerivAt (fun s => φ (x s, y s)) 0 t) ∧
    (∀ (n : ℕ) (x y : ℝ → Fin n → ℝ) (h φ : ((Fin n → ℝ) × (Fin n → ℝ)) → ℝ)
      (hx hy φx φy mx my : Fin n → ℝ) (t : ℝ),
      HasFDerivAt h (gradientCLM hx hy) (x t, y t) →
      HasFDerivAt φ (gradientCLM φx φy) (x t, y t) →
      (∀ k : Fin n, hx k = φy k) →
      (∀ k : Fin n, hy k = -(φx k)) →
      (∀ k : Fin n, 0 < mx k) →
      (∀ k : Fin n, 0 < my k) →
      (∀ k : Fin n, HasDerivAt (fun s => x s k) (-(mx k * hx k)) t) →
      (∀ k : Fin n, HasDerivAt (fun s => y s k) (-(my k * hy k)) t) →
      HasDerivAt (fun s => h (x s, y s))
        (-∑ k : Fin n, (mx k * hx k ^ 2 + my k * hy k ^ 2)) t ∧
      (-∑ k : Fin n, (mx k * hx k ^ 2 + my k * hy k ^ 2)) ≤ 0 ∧
      ((∃ k : Fin n, hx k ≠ 0 ∨ hy k ≠ 0) →
        (-∑ k : Fin n, (mx k * hx k ^ 2 + my k * hy k ^ 2)) < 0) ∧
      HasDerivAt (fun s => φ (x s, y s))
        (∑ k : Fin n, (mx k - my k) * (hx k * hy k)) t ∧
      ((∀ k : Fin n, mx k = my k) → HasDerivAt (fun s => φ (x s, y s)) 0 t)) ∧
    (let x : ℝ → Fin 1 → ℝ := fun s _ => 1 - s
     let y : ℝ → Fin 1 → ℝ := fun s _ => 1 + 2 * s
     let hx : Fin 1 → ℝ := fun _ => 1
     let hy : Fin 1 → ℝ := fun _ => -1
     let φx : Fin 1 → ℝ := fun _ => 1
     let φy : Fin 1 → ℝ := fun _ => 1
     let mx : Fin 1 → ℝ := fun _ => 1
     let my : Fin 1 → ℝ := fun _ => 2
     HasFDerivAt quadraticWitnessHeight (gradientCLM hx hy) (x 0, y 0) ∧
     HasFDerivAt quadraticWitnessPhase (gradientCLM φx φy) (x 0, y 0) ∧
     (∀ k : Fin 1, 0 < mx k ∧ 0 < my k) ∧
     (∀ k : Fin 1, hx k = φy k ∧ hy k = -(φx k)) ∧
     (∀ k : Fin 1, HasDerivAt (fun s => x s k) (-(mx k * hx k)) 0) ∧
     (∀ k : Fin 1, HasDerivAt (fun s => y s k) (-(my k * hy k)) 0) ∧
     HasDerivAt (fun s => quadraticWitnessHeight (x s, y s)) (-3) 0 ∧
     HasDerivAt (fun s => quadraticWitnessPhase (x s, y s)) 1 0 ∧
     (1 : ℝ) ≠ 0) ∧
    (∀ (m : ℕ) (w θ : Fin m → ℝ),
      (∀ j : Fin m, 0 ≤ w j) →
      0 < ∑ j : Fin m, w j →
      ‖∑ j : Fin m, (w j : ℂ) * Complex.exp (Complex.I * (θ j : ℂ))‖ ≤ ∑ j : Fin m, w j ∧
      ‖∑ j : Fin m, (w j : ℂ) * Complex.exp (Complex.I * (θ j : ℂ))‖ / (∑ j : Fin m, w j) ≤ 1 ∧
      (∀ θ0 : ℝ, (∀ j : Fin m, θ j = θ0) →
        ‖∑ j : Fin m, (w j : ℂ) * Complex.exp (Complex.I * (θ j : ℂ))‖ = ∑ j : Fin m, w j ∧
        ‖∑ j : Fin m, (w j : ℂ) * Complex.exp (Complex.I * (θ j : ℂ))‖ /
          (∑ j : Fin m, w j) = 1)) := by
  refine ⟨?_, ?_, ?_, non_kahler_phase_drift_witness,
    fun m w θ hw hPos => average_phase_reweighting_bound w θ hw hPos⟩
  · intro n x y h φ hx hy φx φy t hh hφ hCR1 hCR2 hxFlow hyFlow
    have hxOne : ∀ k : Fin n, HasDerivAt (fun s => x s k) (-((1 : ℝ) * hx k)) t := by
      intro k
      simpa only [one_mul] using hxFlow k
    have hyOne : ∀ k : Fin n, HasDerivAt (fun s => y s k) (-((1 : ℝ) * hy k)) t := by
      intro k
      simpa only [one_mul] using hyFlow k
    obtain ⟨hhD, hNonpos, hStrict, _, hKahler⟩ :=
      preconditioned_picard_lefschetz_flow x y h φ hx hy φx φy (fun _ => 1) (fun _ => 1) t
        hh hφ hCR1 hCR2 (fun _ => by norm_num) (fun _ => by norm_num) hxOne hyOne
    have hSumEq : (∑ k : Fin n, ((1 : ℝ) * hx k ^ 2 + (1 : ℝ) * hy k ^ 2)) =
        ∑ k : Fin n, (hx k ^ 2 + hy k ^ 2) := by
      refine Finset.sum_congr rfl fun k _ => by ring
    rw [hSumEq] at hhD hNonpos hStrict
    exact ⟨hhD, hNonpos, hStrict, hKahler (fun _ => rfl)⟩
  · intro n x y h φ hx hy φx φy t hh hφ hCR1 hCR2 hxFlow hyFlow
    exact upward_picard_lefschetz_flow x y h φ hx hy φx φy t hh hφ hCR1 hCR2 hxFlow hyFlow
  · intro n x y h φ hx hy φx φy mx my t hh hφ hCR1 hCR2 hmx hmy hxFlow hyFlow
    exact preconditioned_picard_lefschetz_flow x y h φ hx hy φx φy mx my t
      hh hφ hCR1 hCR2 hmx hmy hxFlow hyFlow

/-! ## Section 3: Stokes-Ray Condition, Cubic-Quartic Shear Saddles, and Branch-Free Disks -/

/-- Holomorphic cubic-quartic shear backreaction exponent
    `I_shear(z) = i (a z^2 / 2 + g3 z^3 / 6 + g4 z^4 / 24)`. -/
def shearPolynomialExponent (a g3 g4 : ℝ) (z : ℂ) : ℂ :=
  Complex.I * ((a : ℂ) * z ^ 2 / 2 + (g3 : ℂ) * z ^ 3 / 6 + (g4 : ℂ) * z ^ 4 / 24)

/-- Quadratic discriminant `Delta = 9 g3^2 - 24 a g4` governing the nonzero critical points of
    `shearPolynomialExponent`. -/
def shearDiscriminant (a g3 g4 : ℝ) : ℝ :=
  9 * g3 ^ 2 - 24 * a * g4

/-- Plus-branch complex secondary saddle of `shearPolynomialExponent` when `g4 != 0` and
    `Delta < 0` (with `sgn(Im z_+) = +sgn(g4)`). -/
def shearComplexSaddlePlus (a g3 g4 : ℝ) : ℂ :=
  ((-3 * g3 / (2 * g4) : ℝ) : ℂ) +
    ((Real.sqrt (-shearDiscriminant a g3 g4) / (2 * g4) : ℝ) : ℂ) * Complex.I

/-- Minus-branch complex secondary saddle of `shearPolynomialExponent` when `g4 != 0` and
    `Delta < 0` (with `sgn(Im z_-) = -sgn(g4)`). -/
def shearComplexSaddleMinus (a g3 g4 : ℝ) : ℂ :=
  ((-3 * g3 / (2 * g4) : ℝ) : ℂ) -
    ((Real.sqrt (-shearDiscriminant a g3 g4) / (2 * g4) : ℝ) : ℂ) * Complex.I

/-- Degenerate coalesced double saddle `z_deg = -3 g3 / (2 g4)` when `g4 != 0` and `Delta = 0`. -/
def shearDoubleSaddle (g3 g4 : ℝ) : ℂ :=
  ((-3 * g3 / (2 * g4) : ℝ) : ℂ)

/-- Quadratic Morse-height envelope sufficient coupling threshold
    `kappa_safe = 2 Delta / (lamMin * rSafe^2)` at fixed `lamMin` and `Delta`, confining any
    configuration satisfying `h(z) <= h_* - (kappa / 2) lamMin rSafe^2` to `h(z) <= h_* - Delta`
    at radius `rSafe`. -/
def safeSemiclassicalCoupling (delta lamMin rSafe : ℝ) : ℝ :=
  2 * delta / (lamMin * rSafe ^ 2)

private lemma stokes_ray_constant_phase (φ : ℝ → ℝ) (t0 t1 : ℝ) (hle : t0 ≤ t1)
    (hZero : ∀ t ∈ Set.Icc t0 t1, HasDerivAt φ 0 t) :
    φ t1 = φ t0 := by
  have hBound : ‖φ t1 - φ t0‖ ≤ 0 * ‖t1 - t0‖ :=
    Convex.norm_image_sub_le_of_norm_hasDerivWithin_le (f' := fun _ => (0 : ℝ))
      (fun t ht => (hZero t ht).hasDerivWithinAt)
      (fun _ _ => by simp only [norm_zero, le_refl])
      (convex_Icc t0 t1) ⟨le_rfl, hle⟩ ⟨hle, le_rfl⟩
  rw [zero_mul] at hBound
  exact sub_eq_zero.mp (norm_le_zero_iff.mp hBound)

private lemma stokes_ray_asymptotic_heteroclinic_phase
    (φ : ℝ → ℝ) (φMinus φPlus : ℝ)
    (hBot : Filter.Tendsto φ Filter.atBot (nhds φMinus))
    (hTop : Filter.Tendsto φ Filter.atTop (nhds φPlus))
    (hZero : ∀ t : ℝ, HasDerivAt φ 0 t) :
    φPlus = φMinus := by
  have hConst : φ = fun _ => φ 0 := by
    funext t
    rcases le_total 0 t with h0t | ht0
    · exact stokes_ray_constant_phase φ 0 t h0t fun s _ => hZero s
    · exact (stokes_ray_constant_phase φ t 0 ht0 fun s _ => hZero s).symm
  rw [hConst] at hBot hTop
  exact (tendsto_nhds_unique hTop tendsto_const_nhds).trans
    (tendsto_nhds_unique hBot tendsto_const_nhds).symm

private lemma stokes_ray_flow_degeneracy {n : ℕ}
    (x y : ℝ → Fin n → ℝ) (h φ : ((Fin n → ℝ) × (Fin n → ℝ)) → ℝ)
    (hx hy φx φy : ℝ → Fin n → ℝ) (t0 t1 : ℝ) (hle : t0 ≤ t1)
    (hh : ∀ t ∈ Set.Icc t0 t1, HasFDerivAt h (gradientCLM (hx t) (hy t)) (x t, y t))
    (hφ : ∀ t ∈ Set.Icc t0 t1, HasFDerivAt φ (gradientCLM (φx t) (φy t)) (x t, y t))
    (hCR1 : ∀ t ∈ Set.Icc t0 t1, ∀ k : Fin n, hx t k = φy t k)
    (hCR2 : ∀ t ∈ Set.Icc t0 t1, ∀ k : Fin n, hy t k = -(φx t k))
    (hxFlow : ∀ t ∈ Set.Icc t0 t1, ∀ k : Fin n, HasDerivAt (fun s => x s k) (-hx t k) t)
    (hyFlow : ∀ t ∈ Set.Icc t0 t1, ∀ k : Fin n, HasDerivAt (fun s => y s k) (-hy t k) t) :
    φ (x t1, y t1) = φ (x t0, y t0) := by
  refine stokes_ray_constant_phase (fun s => φ (x s, y s)) t0 t1 hle fun t ht => ?_
  have hxOne : ∀ k : Fin n, HasDerivAt (fun s => x s k) (-((1 : ℝ) * hx t k)) t := by
    intro k
    simpa only [one_mul] using hxFlow t ht k
  have hyOne : ∀ k : Fin n, HasDerivAt (fun s => y s k) (-((1 : ℝ) * hy t k)) t := by
    intro k
    simpa only [one_mul] using hyFlow t ht k
  exact (preconditioned_picard_lefschetz_flow x y h φ (hx t) (hy t) (φx t) (φy t)
    (fun _ => 1) (fun _ => 1) t (hh t ht) (hφ t ht) (hCR1 t ht) (hCR2 t ht)
    (fun _ => by norm_num) (fun _ => by norm_num) hxOne hyOne).2.2.2.2 (fun _ => rfl)

private lemma hasDerivAt_shearPolynomialExponent (a g3 g4 : ℝ) (z : ℂ) :
    HasDerivAt (shearPolynomialExponent a g3 g4)
      (Complex.I * z * ((a : ℂ) + (g3 : ℂ) * z / 2 + (g4 : ℂ) * z ^ 2 / 6)) z := by
  have h2 : HasDerivAt (fun w : ℂ => (a : ℂ) * w ^ 2 / 2) (((a : ℂ) * (2 * z)) / 2) z := by
    have hPow : HasDerivAt (fun w : ℂ => w ^ 2) (2 * z) z := by
      simpa only [Nat.cast_ofNat, Nat.add_one_sub_one, pow_one, mul_one] using
        (hasDerivAt_pow 2 z)
    exact (hPow.const_mul (a : ℂ)).div_const 2
  have h3 : HasDerivAt (fun w : ℂ => (g3 : ℂ) * w ^ 3 / 6) (((g3 : ℂ) * (3 * z ^ 2)) / 6) z := by
    have hPow : HasDerivAt (fun w : ℂ => w ^ 3) (3 * z ^ 2) z := by
      simpa only [Nat.cast_ofNat, Nat.add_one_sub_one, mul_one] using
        (hasDerivAt_pow 3 z)
    exact (hPow.const_mul (g3 : ℂ)).div_const 6
  have h4 : HasDerivAt (fun w : ℂ => (g4 : ℂ) * w ^ 4 / 24) (((g4 : ℂ) * (4 * z ^ 3)) / 24) z := by
    have hPow : HasDerivAt (fun w : ℂ => w ^ 4) (4 * z ^ 3) z := by
      simpa only [Nat.cast_ofNat, Nat.add_one_sub_one, mul_one] using
        (hasDerivAt_pow 4 z)
    exact (hPow.const_mul (g4 : ℂ)).div_const 24
  have hPoly := (h2.fun_add h3).fun_add h4
  have hFull := hPoly.const_mul Complex.I
  have hEq :
      Complex.I * (((a : ℂ) * (2 * z)) / 2 + ((g3 : ℂ) * (3 * z ^ 2)) / 6 +
        ((g4 : ℂ) * (4 * z ^ 3)) / 24) =
      Complex.I * z * ((a : ℂ) + (g3 : ℂ) * z / 2 + (g4 : ℂ) * z ^ 2 / 6) := by
    ring
  rw [hEq] at hFull
  exact hFull

private lemma shear_quadratic_factor_complex_conjugate (a g3 g4 : ℝ)
    (hg4 : g4 ≠ 0) (hDiscNeg : shearDiscriminant a g3 g4 < 0) (z : ℂ) :
    (a : ℂ) + (g3 : ℂ) * z / 2 + (g4 : ℂ) * z ^ 2 / 6 =
      ((g4 : ℂ) / 6) * (z - shearComplexSaddlePlus a g3 g4) *
        (z - shearComplexSaddleMinus a g3 g4) := by
  have hg4C : (g4 : ℂ) ≠ 0 := Complex.ofReal_ne_zero.mpr hg4
  have hNegPos : 0 ≤ -shearDiscriminant a g3 g4 := by linarith
  have hSqrtSq : ((Real.sqrt (-shearDiscriminant a g3 g4) : ℝ) : ℂ) ^ 2 =
      ((-shearDiscriminant a g3 g4 : ℝ) : ℂ) := by
    exact_mod_cast Real.sq_sqrt hNegPos
  unfold shearComplexSaddlePlus shearComplexSaddleMinus
  have hExpand :
      ((g4 : ℂ) / 6) *
        (z - (((-3 * g3 / (2 * g4) : ℝ) : ℂ) +
          ((Real.sqrt (-shearDiscriminant a g3 g4) / (2 * g4) : ℝ) : ℂ) * Complex.I)) *
        (z - (((-3 * g3 / (2 * g4) : ℝ) : ℂ) -
          ((Real.sqrt (-shearDiscriminant a g3 g4) / (2 * g4) : ℝ) : ℂ) * Complex.I)) =
      ((g4 : ℂ) / 6) *
        ((z - ((-3 * g3 / (2 * g4) : ℝ) : ℂ)) ^ 2 +
          ((Real.sqrt (-shearDiscriminant a g3 g4) / (2 * g4) : ℝ) : ℂ) ^ 2) := by
    have hI2 : Complex.I ^ 2 = -1 := Complex.I_sq
    calc
      ((g4 : ℂ) / 6) *
          (z - (((-3 * g3 / (2 * g4) : ℝ) : ℂ) +
            ((Real.sqrt (-shearDiscriminant a g3 g4) / (2 * g4) : ℝ) : ℂ) * Complex.I)) *
          (z - (((-3 * g3 / (2 * g4) : ℝ) : ℂ) -
            ((Real.sqrt (-shearDiscriminant a g3 g4) / (2 * g4) : ℝ) : ℂ) * Complex.I))
          = ((g4 : ℂ) / 6) *
              ((z - ((-3 * g3 / (2 * g4) : ℝ) : ℂ)) ^ 2 -
                ((Real.sqrt (-shearDiscriminant a g3 g4) / (2 * g4) : ℝ) : ℂ) ^ 2 *
                  Complex.I ^ 2) := by ring
      _ = ((g4 : ℂ) / 6) *
            ((z - ((-3 * g3 / (2 * g4) : ℝ) : ℂ)) ^ 2 +
              ((Real.sqrt (-shearDiscriminant a g3 g4) / (2 * g4) : ℝ) : ℂ) ^ 2) := by
            rw [hI2]
            ring
  rw [hExpand]
  push_cast
  have hSqrtSplit :
      ((Real.sqrt (-shearDiscriminant a g3 g4) : ℂ) / (2 * (g4 : ℂ))) ^ 2 =
      ((-shearDiscriminant a g3 g4 : ℝ) : ℂ) / (4 * (g4 : ℂ) ^ 2) := by
    rw [div_pow, hSqrtSq]
    ring
  rw [hSqrtSplit]
  unfold shearDiscriminant
  push_cast
  field_simp [hg4C]
  ring

private lemma shear_saddle_complex_conjugate_case (a g3 g4 : ℝ)
    (hg4 : g4 ≠ 0) (hDiscNeg : shearDiscriminant a g3 g4 < 0) :
    HasDerivAt (shearPolynomialExponent a g3 g4) 0 (shearComplexSaddlePlus a g3 g4) ∧
    HasDerivAt (shearPolynomialExponent a g3 g4) 0 (shearComplexSaddleMinus a g3 g4) ∧
    shearComplexSaddleMinus a g3 g4 = star (shearComplexSaddlePlus a g3 g4) ∧
    shearPolynomialExponent a g3 g4 (shearComplexSaddleMinus a g3 g4) =
      -star (shearPolynomialExponent a g3 g4 (shearComplexSaddlePlus a g3 g4)) ∧
    (shearPolynomialExponent a g3 g4 (shearComplexSaddleMinus a g3 g4)).re =
      -(shearPolynomialExponent a g3 g4 (shearComplexSaddlePlus a g3 g4)).re ∧
    (shearPolynomialExponent a g3 g4 (shearComplexSaddleMinus a g3 g4)).im =
      (shearPolynomialExponent a g3 g4 (shearComplexSaddlePlus a g3 g4)).im ∧
    (shearComplexSaddlePlus a g3 g4).im ≠ 0 ∧
    (shearComplexSaddleMinus a g3 g4).im ≠ 0 ∧
    (∀ z : ℂ,
      Complex.I * z * ((a : ℂ) + (g3 : ℂ) * z / 2 + (g4 : ℂ) * z ^ 2 / 6) = 0 ↔
        z = 0 ∨ z = shearComplexSaddlePlus a g3 g4 ∨ z = shearComplexSaddleMinus a g3 g4) := by
  have hg4C : (g4 : ℂ) ≠ 0 := Complex.ofReal_ne_zero.mpr hg4
  have hDPlus : HasDerivAt (shearPolynomialExponent a g3 g4) 0 (shearComplexSaddlePlus a g3 g4) := by
    have hD := hasDerivAt_shearPolynomialExponent a g3 g4 (shearComplexSaddlePlus a g3 g4)
    rw [shear_quadratic_factor_complex_conjugate a g3 g4 hg4 hDiscNeg] at hD
    simpa only [sub_self, mul_zero, zero_mul] using hD
  have hDMinus : HasDerivAt (shearPolynomialExponent a g3 g4) 0 (shearComplexSaddleMinus a g3 g4) := by
    have hD := hasDerivAt_shearPolynomialExponent a g3 g4 (shearComplexSaddleMinus a g3 g4)
    rw [shear_quadratic_factor_complex_conjugate a g3 g4 hg4 hDiscNeg] at hD
    simpa only [sub_self, mul_zero] using hD
  have hConj : shearComplexSaddleMinus a g3 g4 = star (shearComplexSaddlePlus a g3 g4) := by
    unfold shearComplexSaddleMinus shearComplexSaddlePlus
    simp only [star_add, star_mul, Complex.star_def, Complex.conj_ofReal, Complex.conj_I]
    ring
  have hActionConj :
      shearPolynomialExponent a g3 g4 (shearComplexSaddleMinus a g3 g4) =
        -star (shearPolynomialExponent a g3 g4 (shearComplexSaddlePlus a g3 g4)) := by
    rw [hConj]
    unfold shearPolynomialExponent
    simp only [Complex.star_def, map_mul, map_add, map_div₀, map_pow, Complex.conj_I,
      Complex.conj_ofReal, map_ofNat]
    ring
  have hActionRe :
      (shearPolynomialExponent a g3 g4 (shearComplexSaddleMinus a g3 g4)).re =
        -(shearPolynomialExponent a g3 g4 (shearComplexSaddlePlus a g3 g4)).re := by
    rw [hActionConj]
    simp only [Complex.neg_re, Complex.star_def, Complex.conj_re]
  have hActionIm :
      (shearPolynomialExponent a g3 g4 (shearComplexSaddleMinus a g3 g4)).im =
        (shearPolynomialExponent a g3 g4 (shearComplexSaddlePlus a g3 g4)).im := by
    rw [hActionConj]
    simp only [Complex.neg_im, Complex.star_def, Complex.conj_im, neg_neg]
  have hSqrtPos : 0 < Real.sqrt (-shearDiscriminant a g3 g4) :=
    Real.sqrt_pos.mpr (by linarith)
  have hImPlusNe : (shearComplexSaddlePlus a g3 g4).im ≠ 0 := by
    unfold shearComplexSaddlePlus
    simp only [Complex.add_im, Complex.ofReal_im, Complex.mul_im, Complex.I_re, Complex.I_im,
      mul_zero, add_zero, mul_one, zero_add]
    exact div_ne_zero hSqrtPos.ne' (mul_ne_zero (by norm_num) hg4)
  have hImMinusNe : (shearComplexSaddleMinus a g3 g4).im ≠ 0 := by
    rw [hConj]
    simp only [Complex.star_def, Complex.conj_im, neg_ne_zero]
    exact hImPlusNe
  have hClassify : ∀ z : ℂ,
      Complex.I * z * ((a : ℂ) + (g3 : ℂ) * z / 2 + (g4 : ℂ) * z ^ 2 / 6) = 0 ↔
        z = 0 ∨ z = shearComplexSaddlePlus a g3 g4 ∨ z = shearComplexSaddleMinus a g3 g4 := by
    intro z
    rw [shear_quadratic_factor_complex_conjugate a g3 g4 hg4 hDiscNeg]
    have hINe : (Complex.I : ℂ) ≠ 0 := Complex.I_ne_zero
    have hCoeffNe : (g4 : ℂ) / 6 ≠ 0 := div_ne_zero hg4C (by norm_num)
    simp only [mul_eq_zero, hINe, false_or, hCoeffNe, sub_eq_zero]
  exact ⟨hDPlus, hDMinus, hConj, hActionConj, hActionRe, hActionIm, hImPlusNe, hImMinusNe, hClassify⟩

private lemma shear_saddle_double_coalescence_case (a g3 g4 : ℝ)
    (hg4 : g4 ≠ 0) (hDiscZero : shearDiscriminant a g3 g4 = 0) :
    shearComplexSaddlePlus a g3 g4 = shearDoubleSaddle g3 g4 ∧
    shearComplexSaddleMinus a g3 g4 = shearDoubleSaddle g3 g4 ∧
    (∀ z : ℂ,
      (a : ℂ) + (g3 : ℂ) * z / 2 + (g4 : ℂ) * z ^ 2 / 6 =
        ((g4 : ℂ) / 6) * (z - shearDoubleSaddle g3 g4) ^ 2) ∧
    HasDerivAt (shearPolynomialExponent a g3 g4) 0 (shearDoubleSaddle g3 g4) ∧
    HasDerivAt
      (fun w : ℂ => Complex.I * w * ((a : ℂ) + (g3 : ℂ) * w / 2 + (g4 : ℂ) * w ^ 2 / 6))
      0 (shearDoubleSaddle g3 g4) := by
  have hg4C : (g4 : ℂ) ≠ 0 := Complex.ofReal_ne_zero.mpr hg4
  have hPlusEq : shearComplexSaddlePlus a g3 g4 = shearDoubleSaddle g3 g4 := by
    unfold shearComplexSaddlePlus shearDoubleSaddle
    rw [hDiscZero, neg_zero, Real.sqrt_zero, zero_div]
    simp only [Complex.ofReal_zero, zero_mul, add_zero]
  have hMinusEq : shearComplexSaddleMinus a g3 g4 = shearDoubleSaddle g3 g4 := by
    unfold shearComplexSaddleMinus shearDoubleSaddle
    rw [hDiscZero, neg_zero, Real.sqrt_zero, zero_div]
    simp only [Complex.ofReal_zero, zero_mul, sub_zero]
  have hFactor : ∀ z : ℂ,
      (a : ℂ) + (g3 : ℂ) * z / 2 + (g4 : ℂ) * z ^ 2 / 6 =
        ((g4 : ℂ) / 6) * (z - shearDoubleSaddle g3 g4) ^ 2 := by
    intro z
    have hA : (a : ℂ) = 3 * (g3 : ℂ) ^ 2 / (8 * (g4 : ℂ)) := by
      have hRel : (9 * g3 ^ 2 - 24 * a * g4 : ℝ) = 0 := hDiscZero
      have hRelC : (9 : ℂ) * (g3 : ℂ) ^ 2 - 24 * (a : ℂ) * (g4 : ℂ) = 0 := by
        exact_mod_cast hRel
      field_simp [hg4C]
      linear_combination -(1 / 3 : ℂ) * hRelC
    unfold shearDoubleSaddle
    push_cast
    rw [hA]
    field_simp [hg4C]
    ring
  have hFirstZero : HasDerivAt (shearPolynomialExponent a g3 g4) 0 (shearDoubleSaddle g3 g4) := by
    have hD := hasDerivAt_shearPolynomialExponent a g3 g4 (shearDoubleSaddle g3 g4)
    rw [hFactor (shearDoubleSaddle g3 g4)] at hD
    simpa only [sub_self, sq, mul_zero] using hD
  have hSecondZero :
      HasDerivAt
        (fun w : ℂ => Complex.I * w * ((a : ℂ) + (g3 : ℂ) * w / 2 + (g4 : ℂ) * w ^ 2 / 6))
        0 (shearDoubleSaddle g3 g4) := by
    have hFun :
        (fun w : ℂ => Complex.I * w * ((a : ℂ) + (g3 : ℂ) * w / 2 + (g4 : ℂ) * w ^ 2 / 6)) =
        (fun w : ℂ => (Complex.I * ((g4 : ℂ) / 6)) * (w * (w - shearDoubleSaddle g3 g4) ^ 2)) := by
      funext w
      rw [hFactor w]
      ring
    rw [hFun]
    have hSub : HasDerivAt (fun w : ℂ => w - shearDoubleSaddle g3 g4) 1 (shearDoubleSaddle g3 g4) := by
      simpa only [sub_zero] using
        (hasDerivAt_id' (shearDoubleSaddle g3 g4)).fun_sub
          (hasDerivAt_const (shearDoubleSaddle g3 g4) (shearDoubleSaddle g3 g4))
    have hSq : HasDerivAt (fun w : ℂ => (w - shearDoubleSaddle g3 g4) ^ 2) 0
        (shearDoubleSaddle g3 g4) := by
      have hPow := hSub.fun_pow 2
      simpa only [sub_self, Nat.cast_ofNat, Nat.add_one_sub_one, pow_one, mul_zero, zero_mul] using
        hPow
    have hProd : HasDerivAt (fun w : ℂ => w * (w - shearDoubleSaddle g3 g4) ^ 2)
        (1 * (shearDoubleSaddle g3 g4 - shearDoubleSaddle g3 g4) ^ 2 +
          shearDoubleSaddle g3 g4 * 0) (shearDoubleSaddle g3 g4) :=
      (hasDerivAt_id' (shearDoubleSaddle g3 g4)).mul hSq
    have hScaled := hProd.const_mul (Complex.I * ((g4 : ℂ) / 6))
    simpa only [sub_self, sq, mul_zero, add_zero] using hScaled
  exact ⟨hPlusEq, hMinusEq, hFactor, hFirstZero, hSecondZero⟩

private lemma shear_real_axis_oscillatory (a g3 g4 r : ℝ) :
    (shearPolynomialExponent a g3 g4 (r : ℂ)).re = 0 := by
  unfold shearPolynomialExponent
  have hReal :
      (a : ℂ) * (r : ℂ) ^ 2 / 2 + (g3 : ℂ) * (r : ℂ) ^ 3 / 6 + (g4 : ℂ) * (r : ℂ) ^ 4 / 24 =
      ((a * r ^ 2 / 2 + g3 * r ^ 3 / 6 + g4 * r ^ 4 / 24 : ℝ) : ℂ) := by
    push_cast
    rfl
  rw [hReal]
  simp only [Complex.mul_re, Complex.I_re, Complex.I_im, Complex.ofReal_re, Complex.ofReal_im,
    zero_mul, mul_zero, sub_self]

private lemma branch_free_disk_and_screening {E : Type*} [SeminormedAddCommGroup E]
    (A : E → ℂ) (zStar : E) (R0 L : ℝ) (hR0 : 0 < R0) (hL : 0 < L) (hAz : A zStar ≠ 0)
    (hLip : ∀ z : E, ‖z - zStar‖ < R0 → ‖A z - A zStar‖ ≤ L * ‖z - zStar‖) :
    0 < min R0 (‖A zStar‖ / L) ∧
    (∀ z : E, ‖z - zStar‖ < min R0 (‖A zStar‖ / L) →
      A z ≠ 0 ∧ 0 < ‖A zStar‖ - L * ‖z - zStar‖ ∧ ‖A zStar‖ - L * ‖z - zStar‖ ≤ ‖A z‖) ∧
    (∀ zBranch : E, A zBranch = 0 → min R0 (‖A zStar‖ / L) ≤ ‖zBranch - zStar‖) ∧
    (∀ (zBranch zSec : E) (R : ℝ),
      A zBranch = 0 →
      (∀ z : E, ‖z - zStar‖ < R → A z ≠ 0) →
      ‖zBranch - zStar‖ < ‖zSec - zStar‖ →
      zSec ∉ {z : E | ‖z - zStar‖ < R}) := by
  have hRadPos : 0 < min R0 (‖A zStar‖ / L) :=
    lt_min hR0 (div_pos (norm_pos_iff.mpr hAz) hL)
  have hInside : ∀ z : E, ‖z - zStar‖ < min R0 (‖A zStar‖ / L) →
      A z ≠ 0 ∧ 0 < ‖A zStar‖ - L * ‖z - zStar‖ ∧ ‖A zStar‖ - L * ‖z - zStar‖ ≤ ‖A z‖ := by
    intro z hz
    have hzR0 : ‖z - zStar‖ < R0 := lt_of_lt_of_le hz (min_le_left _ _)
    have hzDiv : ‖z - zStar‖ < ‖A zStar‖ / L := lt_of_lt_of_le hz (min_le_right _ _)
    have hScaled : L * ‖z - zStar‖ < ‖A zStar‖ := by
      have hMul := mul_lt_mul_of_pos_left hzDiv hL
      rwa [mul_div_cancel₀ _ hL.ne'] at hMul
    have hMarginPos : 0 < ‖A zStar‖ - L * ‖z - zStar‖ := sub_pos.mpr hScaled
    have hRevTri : ‖A zStar‖ - ‖A z - A zStar‖ ≤ ‖A z‖ := by
      have hTri : ‖A zStar‖ ≤ ‖A zStar - A z‖ + ‖A z‖ := by
        simpa only [sub_add_cancel] using norm_add_le (A zStar - A z) (A z)
      rw [norm_sub_rev] at hTri
      linarith
    have hLower : ‖A zStar‖ - L * ‖z - zStar‖ ≤ ‖A z‖ := by
      linarith [hLip z hzR0, hRevTri]
    have hNe : A z ≠ 0 := by
      intro hZero
      rw [hZero, norm_zero] at hLower
      linarith
    exact ⟨hNe, hMarginPos, hLower⟩
  have hBranchLower : ∀ zBranch : E, A zBranch = 0 →
      min R0 (‖A zStar‖ / L) ≤ ‖zBranch - zStar‖ := by
    intro zBranch hZero
    by_contra hLt
    exact (hInside zBranch (lt_of_not_ge hLt)).1 hZero
  have hScreen : ∀ (zBranch zSec : E) (R : ℝ),
      A zBranch = 0 →
      (∀ z : E, ‖z - zStar‖ < R → A z ≠ 0) →
      ‖zBranch - zStar‖ < ‖zSec - zStar‖ →
      zSec ∉ {z : E | ‖z - zStar‖ < R} := by
    intro zBranch zSec R hZero hFree hCloser hMem
    exact hFree zBranch (lt_trans hCloser hMem) hZero
  exact ⟨hRadPos, hInside, hBranchLower, hScreen⟩

private lemma semiclassical_coupling_threshold_and_pinch_monotonicity :
    (∀ (κ lamMin rSafe delta : ℝ), 0 < lamMin → 0 < rSafe →
      ((κ / 2) * lamMin * rSafe ^ 2 ≥ delta ↔ κ ≥ safeSemiclassicalCoupling delta lamMin rSafe) ∧
      (∀ hVal hStar : ℝ,
        hVal ≤ hStar - (κ / 2) * lamMin * rSafe ^ 2 →
        κ ≥ safeSemiclassicalCoupling delta lamMin rSafe →
        hVal ≤ hStar - delta)) ∧
    (∀ (lamMin delta r1 r2 : ℝ), 0 < lamMin → 0 < delta → 0 < r2 → r2 < r1 →
      safeSemiclassicalCoupling delta lamMin r1 < safeSemiclassicalCoupling delta lamMin r2 ∧
      safeSemiclassicalCoupling delta lamMin r2 / safeSemiclassicalCoupling delta lamMin r1 =
        (r1 / r2) ^ 2) := by
  refine ⟨?_, ?_⟩
  · intro κ lamMin rSafe delta hLam hR
    have hDenPos : 0 < lamMin * rSafe ^ 2 := by positivity
    have hIff : (κ / 2) * lamMin * rSafe ^ 2 ≥ delta ↔
        κ ≥ safeSemiclassicalCoupling delta lamMin rSafe := by
      unfold safeSemiclassicalCoupling
      constructor
      · intro hGe
        rw [ge_iff_le, div_le_iff₀ hDenPos]
        linarith
      · intro hGe
        rw [ge_iff_le, div_le_iff₀ hDenPos] at hGe
        linarith
    refine ⟨hIff, fun hVal hStar hBound hKappa => ?_⟩
    have hDrop : (κ / 2) * lamMin * rSafe ^ 2 ≥ delta := hIff.mpr hKappa
    linarith
  · intro lamMin delta r1 r2 hLam hDelta hR2 hLt
    have hR1 : 0 < r1 := lt_trans hR2 hLt
    have hDen1 : 0 < lamMin * r1 ^ 2 := by positivity
    have hDen2 : 0 < lamMin * r2 ^ 2 := by positivity
    have hSqLt : r2 ^ 2 < r1 ^ 2 := by nlinarith
    have hDenLt : lamMin * r2 ^ 2 < lamMin * r1 ^ 2 := mul_lt_mul_of_pos_left hSqLt hLam
    have hMono : safeSemiclassicalCoupling delta lamMin r1 <
        safeSemiclassicalCoupling delta lamMin r2 := by
      unfold safeSemiclassicalCoupling
      exact div_lt_div_of_pos_left (by linarith) hDen2 hDenLt
    have hRatio :
        safeSemiclassicalCoupling delta lamMin r2 / safeSemiclassicalCoupling delta lamMin r1 =
        (r1 / r2) ^ 2 := by
      unfold safeSemiclassicalCoupling
      field_simp [hLam.ne', hDelta.ne', hR1.ne', hR2.ne']
    exact ⟨hMono, hRatio⟩

/-- **Headline Theorem 3:** Finite-interval Stokes-ray phase constancy (`phi'(t) = 0` on
    `[t0, t1]` forces `phi(t1) = phi(t0)`) and asymptotic `Filter.Tendsto` heteroclinic saddle
    corollary (`phi(t) -> phiMinus` as `t -> -inf`, `phi(t) -> phiPlus` as `t -> +inf`, and
    `phi'(t) = 0` for all `t` force `phiPlus = phiMinus`), holomorphic cubic-quartic shear saddle
    derivative, plus/minus conjugate complex saddle pair for `Delta < 0` with conjugate-action
    symmetry `I_shear(z_-) = -star (I_shear(z_+))` (`Re I_shear(z_-) = -Re I_shear(z_+)` and
    `Im I_shear(z_-) = Im I_shear(z_+)`), coalesced double saddle (`I_shear'(z_deg) = 0` and
    `I_shear''(z_deg) = 0`) for `Delta = 0`, purely oscillatory real-axis exponent
    (`Re I_shear(r) = 0`), localized single-sheet branch-free disk `min R_0 (||A(z_*)|| / L)` on
    a bounded ball `B(z_*, R_0)` (applying directly to smooth polynomial Cayley-Menger invariants
    `-det CM_3 = 16 A_h^2` or `det CM_6`, which share the exact branch zero locus `A_h = 0` or
    `V_4 = 0` while remaining locally Lipschitz on every bounded ball `B(z_*, R_0)`) with genuine
    branch-zero screening excluding secondary saddles farther than a branch zero from any
    branch-free open ball around `z_*`, and the quadratic Morse-height envelope sufficient coupling
    threshold `kappa_safe = 2 Delta / (lambda_min R_safe^2)` at fixed `lambda_min` and `Delta` with
    exact inverse-square pinch scaling. -/
theorem thm_stokes_ray_condition_and_simplicial_branch_locus_safe_radius :
    (∀ (φ : ℝ → ℝ) (t0 t1 : ℝ), t0 ≤ t1 →
      (∀ t ∈ Set.Icc t0 t1, HasDerivAt φ 0 t) → φ t1 = φ t0) ∧
    (∀ (n : ℕ) (x y : ℝ → Fin n → ℝ) (h φ : ((Fin n → ℝ) × (Fin n → ℝ)) → ℝ)
      (hx hy φx φy : ℝ → Fin n → ℝ) (t0 t1 : ℝ), t0 ≤ t1 →
      (∀ t ∈ Set.Icc t0 t1, HasFDerivAt h (gradientCLM (hx t) (hy t)) (x t, y t)) →
      (∀ t ∈ Set.Icc t0 t1, HasFDerivAt φ (gradientCLM (φx t) (φy t)) (x t, y t)) →
      (∀ t ∈ Set.Icc t0 t1, ∀ k : Fin n, hx t k = φy t k) →
      (∀ t ∈ Set.Icc t0 t1, ∀ k : Fin n, hy t k = -(φx t k)) →
      (∀ t ∈ Set.Icc t0 t1, ∀ k : Fin n, HasDerivAt (fun s => x s k) (-hx t k) t) →
      (∀ t ∈ Set.Icc t0 t1, ∀ k : Fin n, HasDerivAt (fun s => y s k) (-hy t k) t) →
      φ (x t1, y t1) = φ (x t0, y t0)) ∧
    (∀ (φ : ℝ → ℝ) (φMinus φPlus : ℝ),
      Filter.Tendsto φ Filter.atBot (nhds φMinus) →
      Filter.Tendsto φ Filter.atTop (nhds φPlus) →
      (∀ t : ℝ, HasDerivAt φ 0 t) →
      φPlus = φMinus) ∧
    (∀ (a g3 g4 : ℝ) (z : ℂ),
      HasDerivAt (shearPolynomialExponent a g3 g4)
        (Complex.I * z * ((a : ℂ) + (g3 : ℂ) * z / 2 + (g4 : ℂ) * z ^ 2 / 6)) z) ∧
    (∀ (a g3 g4 : ℝ), g4 ≠ 0 → shearDiscriminant a g3 g4 < 0 →
      HasDerivAt (shearPolynomialExponent a g3 g4) 0 (shearComplexSaddlePlus a g3 g4) ∧
      HasDerivAt (shearPolynomialExponent a g3 g4) 0 (shearComplexSaddleMinus a g3 g4) ∧
      shearComplexSaddleMinus a g3 g4 = star (shearComplexSaddlePlus a g3 g4) ∧
      shearPolynomialExponent a g3 g4 (shearComplexSaddleMinus a g3 g4) =
        -star (shearPolynomialExponent a g3 g4 (shearComplexSaddlePlus a g3 g4)) ∧
      (shearPolynomialExponent a g3 g4 (shearComplexSaddleMinus a g3 g4)).re =
        -(shearPolynomialExponent a g3 g4 (shearComplexSaddlePlus a g3 g4)).re ∧
      (shearPolynomialExponent a g3 g4 (shearComplexSaddleMinus a g3 g4)).im =
        (shearPolynomialExponent a g3 g4 (shearComplexSaddlePlus a g3 g4)).im ∧
      (shearComplexSaddlePlus a g3 g4).im ≠ 0 ∧
      (shearComplexSaddleMinus a g3 g4).im ≠ 0 ∧
      (∀ z : ℂ,
        Complex.I * z * ((a : ℂ) + (g3 : ℂ) * z / 2 + (g4 : ℂ) * z ^ 2 / 6) = 0 ↔
          z = 0 ∨ z = shearComplexSaddlePlus a g3 g4 ∨
            z = shearComplexSaddleMinus a g3 g4)) ∧
    (∀ (a g3 g4 : ℝ), g4 ≠ 0 → shearDiscriminant a g3 g4 = 0 →
      shearComplexSaddlePlus a g3 g4 = shearDoubleSaddle g3 g4 ∧
      shearComplexSaddleMinus a g3 g4 = shearDoubleSaddle g3 g4 ∧
      (∀ z : ℂ,
        (a : ℂ) + (g3 : ℂ) * z / 2 + (g4 : ℂ) * z ^ 2 / 6 =
          ((g4 : ℂ) / 6) * (z - shearDoubleSaddle g3 g4) ^ 2) ∧
      HasDerivAt (shearPolynomialExponent a g3 g4) 0 (shearDoubleSaddle g3 g4) ∧
      HasDerivAt
        (fun w : ℂ => Complex.I * w * ((a : ℂ) + (g3 : ℂ) * w / 2 + (g4 : ℂ) * w ^ 2 / 6))
        0 (shearDoubleSaddle g3 g4)) ∧
    (∀ (a g3 g4 r : ℝ), (shearPolynomialExponent a g3 g4 (r : ℂ)).re = 0) ∧
    (∀ (E : Type) [SeminormedAddCommGroup E] (A : E → ℂ) (zStar : E) (R0 L : ℝ),
      0 < R0 → 0 < L → A zStar ≠ 0 →
      (∀ z : E, ‖z - zStar‖ < R0 → ‖A z - A zStar‖ ≤ L * ‖z - zStar‖) →
      0 < min R0 (‖A zStar‖ / L) ∧
      (∀ z : E, ‖z - zStar‖ < min R0 (‖A zStar‖ / L) →
        A z ≠ 0 ∧ 0 < ‖A zStar‖ - L * ‖z - zStar‖ ∧ ‖A zStar‖ - L * ‖z - zStar‖ ≤ ‖A z‖) ∧
      (∀ zBranch : E, A zBranch = 0 → min R0 (‖A zStar‖ / L) ≤ ‖zBranch - zStar‖) ∧
      (∀ (zBranch zSec : E) (R : ℝ),
        A zBranch = 0 →
        (∀ z : E, ‖z - zStar‖ < R → A z ≠ 0) →
        ‖zBranch - zStar‖ < ‖zSec - zStar‖ →
        zSec ∉ {z : E | ‖z - zStar‖ < R})) ∧
    (∀ (κ lamMin rSafe delta : ℝ), 0 < lamMin → 0 < rSafe →
      ((κ / 2) * lamMin * rSafe ^ 2 ≥ delta ↔ κ ≥ safeSemiclassicalCoupling delta lamMin rSafe) ∧
      (∀ hVal hStar : ℝ,
        hVal ≤ hStar - (κ / 2) * lamMin * rSafe ^ 2 →
        κ ≥ safeSemiclassicalCoupling delta lamMin rSafe →
        hVal ≤ hStar - delta)) ∧
    (∀ (lamMin delta r1 r2 : ℝ), 0 < lamMin → 0 < delta → 0 < r2 → r2 < r1 →
      safeSemiclassicalCoupling delta lamMin r1 < safeSemiclassicalCoupling delta lamMin r2 ∧
      safeSemiclassicalCoupling delta lamMin r2 / safeSemiclassicalCoupling delta lamMin r1 =
        (r1 / r2) ^ 2) := by
  refine ⟨stokes_ray_constant_phase,
    fun n x y h φ hx hy φx φy t0 t1 hle hh hφ hCR1 hCR2 hxFlow hyFlow =>
      stokes_ray_flow_degeneracy x y h φ hx hy φx φy t0 t1 hle hh hφ hCR1 hCR2 hxFlow hyFlow,
    stokes_ray_asymptotic_heteroclinic_phase,
    hasDerivAt_shearPolynomialExponent,
    shear_saddle_complex_conjugate_case,
    shear_saddle_double_coalescence_case,
    shear_real_axis_oscillatory,
    fun E _ A zStar R0 L hR0 hL hAz hLip =>
      branch_free_disk_and_screening A zStar R0 L hR0 hL hAz hLip,
    semiclassical_coupling_threshold_and_pinch_monotonicity.1,
    semiclassical_coupling_threshold_and_pinch_monotonicity.2⟩

end Interacting4DD4ReggePicardLefschetzThimbleFlow
end Vibe

end

end
