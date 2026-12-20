module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Complex.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Block
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.Nat.Fib.Basic
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Algebra.Star.BigOperators
import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Deriv
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Inverse
import Mathlib.LinearAlgebra.Matrix.Block
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Unquenched Spin(7) Chiral Pfaffian Radial Gauge Invariance and Mixed Bulk Positivity

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) `2 x 2` and `4 x 4` skew Pfaffian identities (`det = Pf^2`), `2 x 2` quaternionic Kramers
    determinant positivity and `2n x 2n` block covariance vs a `U(1)` phase witness, explicit
    `2 x 2` block-matrix Schur factorization (`K_+` vs `K_-`), Hermitian matched-gauge (`U_+ = U_-`,
    `B_L = B_R^H`) Schur model operator `I + g^2 B^H B` strict positivity vs `-g` zero mode, and
    `Z_2`-odd and unit-circle `U(1)`-equivariant (`q in {+-1, +-2}`) bilinear vanishing,
(2) 5D local gauge invariance of mixed plaquettes, radial hopping, and similarity-transformed
    Dirac operators, `{3, 3, 3, 4, 3}` golden-ratio Fibonacci powers, warped radial decay, and
    the bare IR coupling strong-coupling bound `warpedBeta5 (888/100) 5 < 9/200`,
(3) `SU(2)` mixed action derivatives via `HasDerivAt`, exact global non-negativity iff `beta_F >= 0`
    and `3 beta_F + 8 beta_A >= 0` with `theta = 2 pi` (`U = -I`) center-flip witness, `SU(3)`
    derivatives along `diag(e^(i theta), e^(-i theta), 1)`, curvature link to `betaEff`, global
    `SU(3)` character-disk positivity and `Z_3` center value, and 1D double-flux cosine tree-level
    Symanzik cancellation (`c_0 = 4/3, c_4 = -1/12`).

Does not prove: General `2n x 2n` (`n > 1`) Kramers determinant positivity or arbitrary-dimension
multi-flavor lattice Pfaffian positivity beyond `2 x 2` / `4 x 4` skew identities and `2n x 2n`
covariance, full 5D lattice Dirac-block inversion or non-Hermitian `U(1)`-gauged `W(phi)`
factorization, full `su(N)` Ad-invariant Hessian or general-`N` Lie-algebra derivation of `betaEff`,
5D `{3, 3, 3, 4, 3}` triangle-to-square geometric Symanzik matching on `Q_3`, or finite-volume
Monte Carlo equilibration, non-perturbative PMS phase existence, continuum chiral gauge theory
existence, or critical-exponent scaling on `Q_3`.

Headline theorems:
1. `Vibe.UnquenchedSpin7PfaffianRadial5DChiralAndMixedQ3.thm_skew_pfaffian_kramers_positivity_schur_complement_and_z2_bilinear_vanishing`
2. `Vibe.UnquenchedSpin7PfaffianRadial5DChiralAndMixedQ3.thm_five_dimensional_radial_gauge_invariance_and_warped_coupling_decay`
3. `Vibe.UnquenchedSpin7PfaffianRadial5DChiralAndMixedQ3.thm_mixed_fundamental_adjoint_classical_positivity_wall_and_symanzik_bounds`
-/

@[expose] public section

noncomputable section

namespace Vibe
namespace UnquenchedSpin7PfaffianRadial5DChiralAndMixedQ3

set_option autoImplicit false
set_option relaxedAutoImplicit false

open scoped BigOperators Matrix ComplexConjugate

/-! ## Section 1: Skew-Symmetric Pfaffian, Quaternionic Kramers Positivity, Schur Positivity, and Bilinear Vanishing -/

/-- General `2 x 2` skew-symmetric complex matrix with upper-right entry `a`. -/
def skewMatrix2 (a : ℂ) : Matrix (Fin 2) (Fin 2) ℂ :=
  !![0, a;
     -a, 0]

/-- General `4 x 4` skew-symmetric complex matrix with strict upper-triangular entries `(a, b, c, d, e, f)`. -/
def skewMatrix4 (a b c d e f : ℂ) : Matrix (Fin 4) (Fin 4) ℂ :=
  !![0, a, b, c;
     -a, 0, d, e;
     -b, -d, 0, f;
     -c, -e, -f, 0]

/-- Canonical `2 x 2` symplectic Kramers matrix `J_2 = [[0, 1], [-1, 0]]`. -/
def kramersJ2 : Matrix (Fin 2) (Fin 2) ℂ :=
  !![0, 1;
     -1, 0]

/-- Quaternionic `2 x 2` complex matrix `[[a, b], [-star b, star a]]`. -/
def quatMatrix (a b : ℂ) : Matrix (Fin 2) (Fin 2) ℂ :=
  !![a, b;
     -star b, star a]

/-- General `2n x 2n` block symplectic Kramers matrix `J = [[0, I], [-I, 0]]`. -/
def kramersBlockJ (n : ℕ) : Matrix (Fin n ⊕ Fin n) (Fin n ⊕ Fin n) ℂ :=
  Matrix.fromBlocks (0 : Matrix (Fin n) (Fin n) ℂ) 1 (-1) 0

/-- General `2n x 2n` block quaternionic matrix `M = [[A, B], [-B^*, A^*]]`. -/
def kramersBlockMatrix {n : ℕ} (A B : Matrix (Fin n) (Fin n) ℂ) :
    Matrix (Fin n ⊕ Fin n) (Fin n ⊕ Fin n) ℂ :=
  Matrix.fromBlocks A B (-B.map star) (A.map star)

/-- `U(1)`-phased `2 x 2` matrix breaking Kramers reality for generic hypercharge phase `theta`. -/
def u1PhasedQuatMatrix (a b : ℂ) (theta : ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  !![Complex.exp (Complex.I * (theta : ℂ)) * a, b;
     -star b, Complex.exp (Complex.I * (theta : ℂ)) * star a]

/-- Reflection-positive `2n x 2n` model block matrix `K_+(g, B_L, B_R) = [[-I, g B_R], [g B_L, I]]`. -/
def schurBlockPlus {n : ℕ} (g : ℝ) (BL BR : Matrix (Fin n) (Fin n) ℂ) :
    Matrix (Fin n ⊕ Fin n) (Fin n ⊕ Fin n) ℂ :=
  Matrix.fromBlocks (-1) ((g : ℂ) • BR) ((g : ℂ) • BL) 1

/-- Wrong-sign `2n x 2n` model block matrix `K_-(g, B_L, B_R) = [[-I, -g B_R], [g B_L, I]]`. -/
def schurBlockMinus {n : ℕ} (g : ℝ) (BL BR : Matrix (Fin n) (Fin n) ℂ) :
    Matrix (Fin n ⊕ Fin n) (Fin n ⊕ Fin n) ℂ :=
  Matrix.fromBlocks (-1) (((-g : ℝ) : ℂ) • BR) ((g : ℂ) • BL) 1

/-- Hermitian matched-gauge (`U_+ = U_-`, `B_L = B_R^H`) reflection-positive `+g` Schur model
    operator `I + g^2 B^H B`. -/
def schurReflectionPositive {n : ℕ} (g : ℝ) (B : Matrix (Fin n) (Fin n) ℂ) :
    Matrix (Fin n) (Fin n) ℂ :=
  1 + ((g ^ 2 : ℝ) : ℂ) • (Bᴴ * B)

/-- Hermitian matched-gauge (`U_+ = U_-`, `B_L = B_R^H`) wrong-sign `-g` Schur model operator
    `I - g^2 B^H B` admitting spurious boundary zero modes. -/
def schurWrongSign {n : ℕ} (g : ℝ) (B : Matrix (Fin n) (Fin n) ℂ) :
    Matrix (Fin n) (Fin n) ℂ :=
  1 - ((g ^ 2 : ℝ) : ℂ) • (Bᴴ * B)

private lemma skewMatrix2_transpose (a : ℂ) :
    (skewMatrix2 a)ᵀ = -skewMatrix2 a := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [skewMatrix2]

private lemma skewMatrix2_det (a : ℂ) :
    (skewMatrix2 a).det = a ^ 2 := by
  rw [Matrix.det_fin_two]
  simp only [skewMatrix2, Matrix.of_apply, Matrix.cons_val', Matrix.cons_val_zero,
    Matrix.cons_val_one, Matrix.cons_val_fin_one]
  ring

private lemma skewMatrix4_transpose (a b c d e f : ℂ) :
    (skewMatrix4 a b c d e f)ᵀ = -skewMatrix4 a b c d e f := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [skewMatrix4]

private lemma skewMatrix4_det (a b c d e f : ℂ) :
    (skewMatrix4 a b c d e f).det = (a * f - b * e + c * d) ^ 2 := by
  rw [Matrix.det_succ_row_zero, Fin.sum_univ_four]
  simp only [Matrix.det_fin_three, Matrix.submatrix_apply, skewMatrix4, Matrix.of_apply,
    Fin.succ_zero_eq_one, Fin.succ_one_eq_two, Fin.succAbove, Fin.castSucc, Fin.lt_def,
    Fin.val_zero, Fin.val_one, Fin.val_two]
  norm_num [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two,
    Matrix.cons_val_three, Matrix.head_cons, Matrix.tail_cons]
  ring

private lemma kramersJ2_sq :
    kramersJ2 * kramersJ2 = -(1 : Matrix (Fin 2) (Fin 2) ℂ) := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [kramersJ2, Matrix.mul_apply, Fin.sum_univ_two]

private lemma kramersJ2_quatMatrix_comm (a b : ℂ) :
    kramersJ2 * quatMatrix a b = (quatMatrix a b).map star * kramersJ2 := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [kramersJ2, quatMatrix, Matrix.mul_apply, Fin.sum_univ_two]

private lemma quatMatrix_det (a b : ℂ) :
    (quatMatrix a b).det = ((Complex.normSq a + Complex.normSq b : ℝ) : ℂ) := by
  rw [Matrix.det_fin_two]
  simp only [quatMatrix, Matrix.of_apply, Matrix.cons_val', Matrix.cons_val_zero,
    Matrix.cons_val_one, Matrix.cons_val_fin_one, Complex.star_def]
  have ha : a * starRingEnd ℂ a = (Complex.normSq a : ℂ) := Complex.mul_conj a
  have hb : b * starRingEnd ℂ b = (Complex.normSq b : ℂ) := Complex.mul_conj b
  push_cast
  calc
    a * starRingEnd ℂ a - b * -starRingEnd ℂ b = a * starRingEnd ℂ a + b * starRingEnd ℂ b := by ring
    _ = (Complex.normSq a : ℂ) + (Complex.normSq b : ℂ) := by rw [ha, hb]

private lemma quatMatrix_det_pos_of_ne_zero (a b : ℂ) (hne : a ≠ 0 ∨ b ≠ 0) :
    0 < ((quatMatrix a b).det).re := by
  rw [quatMatrix_det, Complex.ofReal_re]
  rcases hne with ha | hb
  · have hPos : 0 < Complex.normSq a := Complex.normSq_pos.mpr ha
    have hNonneg : 0 ≤ Complex.normSq b := Complex.normSq_nonneg b
    linarith
  · have hNonneg : 0 ≤ Complex.normSq a := Complex.normSq_nonneg a
    have hPos : 0 < Complex.normSq b := Complex.normSq_pos.mpr hb
    linarith

private lemma kramersBlockJ_sq (n : ℕ) :
    kramersBlockJ n * kramersBlockJ n = -(1 : Matrix (Fin n ⊕ Fin n) (Fin n ⊕ Fin n) ℂ) := by
  unfold kramersBlockJ
  rw [Matrix.fromBlocks_multiply]
  simp only [Matrix.mul_zero, Matrix.mul_neg, Matrix.mul_one, zero_add, add_zero]
  ext i j
  cases i <;> cases j <;> simp [Matrix.one_apply]

private lemma kramersBlock_covariance {n : ℕ} (A B : Matrix (Fin n) (Fin n) ℂ) :
    kramersBlockJ n * kramersBlockMatrix A B =
      (kramersBlockMatrix A B).map star * kramersBlockJ n := by
  have hMap : (kramersBlockMatrix A B).map star =
      Matrix.fromBlocks (A.map star) (B.map star) (-B) A := by
    ext i j
    cases i <;> cases j <;> simp [kramersBlockMatrix]
  rw [hMap]
  unfold kramersBlockJ kramersBlockMatrix
  rw [Matrix.fromBlocks_multiply, Matrix.fromBlocks_multiply]
  simp only [Matrix.zero_mul, Matrix.mul_zero, Matrix.mul_one, Matrix.one_mul,
    Matrix.neg_mul, Matrix.mul_neg, neg_zero, zero_add, add_zero]

private lemma u1PhasedQuatMatrix_det (a b : ℂ) (theta : ℝ) :
    (u1PhasedQuatMatrix a b theta).det =
      Complex.exp (2 * Complex.I * (theta : ℂ)) * (Complex.normSq a : ℂ) +
        (Complex.normSq b : ℂ) := by
  rw [Matrix.det_fin_two]
  simp only [u1PhasedQuatMatrix, Matrix.of_apply, Matrix.cons_val', Matrix.cons_val_zero,
    Matrix.cons_val_one, Matrix.cons_val_fin_one, Complex.star_def]
  have ha : a * starRingEnd ℂ a = (Complex.normSq a : ℂ) := Complex.mul_conj a
  have hb : b * starRingEnd ℂ b = (Complex.normSq b : ℂ) := Complex.mul_conj b
  have hExp : Complex.exp (Complex.I * (theta : ℂ)) * Complex.exp (Complex.I * (theta : ℂ)) =
      Complex.exp (2 * Complex.I * (theta : ℂ)) := by
    rw [← Complex.exp_add]
    congr 1
    ring
  calc
    Complex.exp (Complex.I * (theta : ℂ)) * a *
        (Complex.exp (Complex.I * (theta : ℂ)) * starRingEnd ℂ a) -
        b * -starRingEnd ℂ b
        = (Complex.exp (Complex.I * (theta : ℂ)) * Complex.exp (Complex.I * (theta : ℂ))) *
            (a * starRingEnd ℂ a) + b * starRingEnd ℂ b := by ring
    _ = Complex.exp (2 * Complex.I * (theta : ℂ)) * (Complex.normSq a : ℂ) +
          (Complex.normSq b : ℂ) := by rw [hExp, ha, hb]

private lemma u1PhasedQuatMatrix_witness_im :
    ((u1PhasedQuatMatrix 1 0 (Real.pi / 4)).det).im = 1 := by
  rw [u1PhasedQuatMatrix_det]
  simp only [Complex.normSq_one, Complex.normSq_zero, Complex.ofReal_one, Complex.ofReal_zero,
    mul_one, add_zero]
  have hArg : (2 : ℂ) * Complex.I * ((Real.pi / 4 : ℝ) : ℂ) =
      ((Real.pi / 2 : ℝ) : ℂ) * Complex.I := by
    push_cast
    ring
  rw [hArg, Complex.exp_mul_I, ← Complex.ofReal_cos, ← Complex.ofReal_sin,
    Real.cos_pi_div_two, Real.sin_pi_div_two]
  simp

private lemma star_mulVec_eq_vecMul_conjTranspose {n : ℕ}
    (M : Matrix (Fin n) (Fin n) ℂ) (v : Fin n → ℂ) :
    star (M.mulVec v) = star v ᵥ* Mᴴ := by
  ext k
  simp only [Pi.star_apply, Matrix.mulVec, Matrix.vecMul, dotProduct, Matrix.conjTranspose_apply,
    star_sum, star_mul']
  refine Finset.sum_congr rfl fun i _ => ?_
  ring

private lemma star_dotProduct_self_eq_sum_normSq {n : ℕ} (v : Fin n → ℂ) :
    star v ⬝ᵥ v = ((∑ i : Fin n, Complex.normSq (v i) : ℝ) : ℂ) := by
  simp only [dotProduct, Pi.star_apply, Complex.star_def]
  push_cast
  refine Finset.sum_congr rfl fun i _ => ?_
  rw [mul_comm]
  exact Complex.mul_conj (v i)

private lemma schurReflectionPositive_quadForm {n : ℕ} (g : ℝ)
    (B : Matrix (Fin n) (Fin n) ℂ) (v : Fin n → ℂ) :
    star v ⬝ᵥ (schurReflectionPositive g B).mulVec v =
      ((∑ i : Fin n, Complex.normSq (v i) +
          g ^ 2 * ∑ i : Fin n, Complex.normSq ((B.mulVec v) i) : ℝ) : ℂ) := by
  unfold schurReflectionPositive
  rw [Matrix.add_mulVec, Matrix.one_mulVec, Matrix.smul_mulVec, dotProduct_add, dotProduct_smul]
  have hB : star v ⬝ᵥ (Bᴴ * B).mulVec v = star (B.mulVec v) ⬝ᵥ B.mulVec v := by
    rw [← Matrix.mulVec_mulVec, Matrix.dotProduct_mulVec, ← star_mulVec_eq_vecMul_conjTranspose]
  rw [hB, star_dotProduct_self_eq_sum_normSq v, star_dotProduct_self_eq_sum_normSq (B.mulVec v),
    smul_eq_mul]
  push_cast
  ring

private lemma schurReflectionPositive_re_and_pos {n : ℕ} (g : ℝ)
    (B : Matrix (Fin n) (Fin n) ℂ) (v : Fin n → ℂ) (hv : v ≠ 0) :
    (star v ⬝ᵥ (schurReflectionPositive g B).mulVec v).re =
      ∑ i : Fin n, Complex.normSq (v i) +
        g ^ 2 * ∑ i : Fin n, Complex.normSq ((B.mulVec v) i) ∧
    0 < (star v ⬝ᵥ (schurReflectionPositive g B).mulVec v).re ∧
    (schurReflectionPositive g B).mulVec v ≠ 0 := by
  have hQuad := schurReflectionPositive_quadForm g B v
  have hRe : (star v ⬝ᵥ (schurReflectionPositive g B).mulVec v).re =
      ∑ i : Fin n, Complex.normSq (v i) +
        g ^ 2 * ∑ i : Fin n, Complex.normSq ((B.mulVec v) i) := by
    rw [hQuad, Complex.ofReal_re]
  have hExists : ∃ i : Fin n, v i ≠ 0 := by
    by_contra hAll
    apply hv
    funext i
    by_contra hi
    exact hAll ⟨i, hi⟩
  obtain ⟨i0, hi0⟩ := hExists
  have hSumPos : 0 < ∑ i : Fin n, Complex.normSq (v i) := by
    have hTermPos : 0 < Complex.normSq (v i0) := Complex.normSq_pos.mpr hi0
    have hLe : Complex.normSq (v i0) ≤ ∑ i : Fin n, Complex.normSq (v i) :=
      Finset.single_le_sum (fun i _ => Complex.normSq_nonneg (v i)) (Finset.mem_univ i0)
    linarith
  have hExtraNonneg : 0 ≤ g ^ 2 * ∑ i : Fin n, Complex.normSq ((B.mulVec v) i) := by
    refine mul_nonneg (sq_nonneg g) ?_
    exact Finset.sum_nonneg fun i _ => Complex.normSq_nonneg ((B.mulVec v) i)
  have hPos : 0 < (star v ⬝ᵥ (schurReflectionPositive g B).mulVec v).re := by linarith
  have hMulNe : (schurReflectionPositive g B).mulVec v ≠ 0 := by
    intro hZero
    rw [hZero, dotProduct_zero, Complex.zero_re] at hPos
    linarith
  exact ⟨hRe, hPos, hMulNe⟩

private lemma schurWrongSign_spurious_zero_mode :
    ∃ (B : Matrix (Fin 1) (Fin 1) ℂ) (v : Fin 1 → ℂ),
      Bᴴ * B = 1 ∧ B * Bᴴ = 1 ∧ v ≠ 0 ∧ (schurWrongSign 1 B).mulVec v = 0 := by
  refine ⟨1, ![1], ?_, ?_, ?_, ?_⟩
  · simp
  · simp
  · intro hZero
    have hAt0 : (![(1 : ℂ)] : Fin 1 → ℂ) 0 = 0 := congrArg (fun f => f 0) hZero
    norm_num at hAt0
  · ext i
    fin_cases i
    simp [schurWrongSign]

private lemma schurBlockPlus_lu {n : ℕ} (g : ℝ) (BL BR : Matrix (Fin n) (Fin n) ℂ) :
    Matrix.fromBlocks (1 : Matrix (Fin n) (Fin n) ℂ) 0 ((g : ℂ) • BL) 1 *
        schurBlockPlus g BL BR =
      Matrix.fromBlocks (-1) ((g : ℂ) • BR) 0 (1 + ((g ^ 2 : ℝ) : ℂ) • (BL * BR)) := by
  unfold schurBlockPlus
  rw [Matrix.fromBlocks_multiply]
  simp only [Matrix.one_mul, Matrix.mul_one, Matrix.zero_mul,
    Matrix.mul_neg, add_zero, neg_add_cancel]
  congr 1
  rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul, add_comm]
  congr 1
  push_cast
  rw [sq]

private lemma schurBlockPlus_det {n : ℕ} (g : ℝ) (BL BR : Matrix (Fin n) (Fin n) ℂ) :
    (schurBlockPlus g BL BR).det =
      (-1 : ℂ) ^ n * (1 + ((g ^ 2 : ℝ) : ℂ) • (BL * BR)).det := by
  have hDet := congrArg Matrix.det (schurBlockPlus_lu g BL BR)
  rw [Matrix.det_mul, Matrix.det_fromBlocks_zero₁₂, Matrix.det_fromBlocks_zero₂₁,
    Matrix.det_one, one_mul, one_mul, Matrix.det_neg, Matrix.det_one,
    Fintype.card_fin, mul_one] at hDet
  exact hDet

private lemma schurBlockMinus_lu {n : ℕ} (g : ℝ) (BL BR : Matrix (Fin n) (Fin n) ℂ) :
    Matrix.fromBlocks (1 : Matrix (Fin n) (Fin n) ℂ) 0 ((g : ℂ) • BL) 1 *
        schurBlockMinus g BL BR =
      Matrix.fromBlocks (-1) (((-g : ℝ) : ℂ) • BR) 0 (1 - ((g ^ 2 : ℝ) : ℂ) • (BL * BR)) := by
  unfold schurBlockMinus
  rw [Matrix.fromBlocks_multiply]
  simp only [Matrix.one_mul, Matrix.mul_one, Matrix.zero_mul,
    Matrix.mul_neg, add_zero, neg_add_cancel]
  congr 1
  rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul, sub_eq_add_neg, add_comm]
  congr 1
  push_cast
  rw [← neg_smul]
  congr 1
  ring

private lemma schurBlockMinus_det {n : ℕ} (g : ℝ) (BL BR : Matrix (Fin n) (Fin n) ℂ) :
    (schurBlockMinus g BL BR).det =
      (-1 : ℂ) ^ n * (1 - ((g ^ 2 : ℝ) : ℂ) • (BL * BR)).det := by
  have hDet := congrArg Matrix.det (schurBlockMinus_lu g BL BR)
  rw [Matrix.det_mul, Matrix.det_fromBlocks_zero₁₂, Matrix.det_fromBlocks_zero₂₁,
    Matrix.det_one, one_mul, one_mul, Matrix.det_neg, Matrix.det_one,
    Fintype.card_fin, mul_one] at hDet
  exact hDet

private lemma z2_odd_bilinear_vanishing {E : Type} [Neg E] (f : E → ℂ)
    (hOdd : ∀ phi : E, f (-phi) = -f phi) (phi : E) :
    (f phi + f (-phi)) / 2 = 0 := by
  rw [hOdd phi]
  ring

private lemma u1_charged_bilinear_z4_average_vanishing (h : ℂ → ℂ) (q : ℤ)
    (hq : q = -2 ∨ q = -1 ∨ q = 1 ∨ q = 2)
    (hCharge : ∀ zeta : ℂ, Complex.normSq zeta = 1 → ∀ phi : ℂ, h (zeta * phi) = zeta ^ q * h phi)
    (phi : ℂ) :
    (h phi + h (Complex.I * phi) + h (-phi) + h (-Complex.I * phi)) / 4 = 0 := by
  have hNormI : Complex.normSq Complex.I = 1 := Complex.normSq_I
  have hNormNegOne : Complex.normSq (-1 : ℂ) = 1 := by simp
  have hNormNegI : Complex.normSq (-Complex.I) = 1 := by simp [Complex.normSq_I]
  have hNeg : h (-phi) = (-1 : ℂ) ^ q * h phi := by
    have hEq : -phi = (-1 : ℂ) * phi := by ring
    rw [hEq, hCharge (-1 : ℂ) hNormNegOne phi]
  rw [hCharge Complex.I hNormI phi, hNeg, hCharge (-Complex.I) hNormNegI phi]
  rcases hq with rfl | rfl | rfl | rfl
  · have hI2 : (Complex.I : ℂ) ^ (-2 : ℤ) = (-1 : ℂ) := by
      rw [show (-2 : ℤ) = -(2 : ℕ) from rfl, zpow_neg, zpow_natCast, Complex.I_sq, inv_neg, inv_one]
    have hNeg1 : (-1 : ℂ) ^ (-2 : ℤ) = (1 : ℂ) := by norm_num
    have hNegI2 : (-Complex.I) ^ (-2 : ℤ) = (-1 : ℂ) := by
      rw [show (-2 : ℤ) = -(2 : ℕ) from rfl, zpow_neg, zpow_natCast, neg_sq, Complex.I_sq,
        inv_neg, inv_one]
    rw [hI2, hNeg1, hNegI2]
    ring
  · have hI1 : (Complex.I : ℂ) ^ (-1 : ℤ) = -Complex.I := by
      rw [zpow_neg_one, Complex.inv_I]
    have hNeg1 : (-1 : ℂ) ^ (-1 : ℤ) = (-1 : ℂ) := by norm_num
    have hNegI1 : (-Complex.I) ^ (-1 : ℤ) = Complex.I := by
      rw [zpow_neg_one, inv_neg, Complex.inv_I, neg_neg]
    rw [hI1, hNeg1, hNegI1]
    ring
  · simp only [zpow_one]
    ring
  · have hI2 : (Complex.I : ℂ) ^ (2 : ℤ) = (-1 : ℂ) := by
      rw [show (2 : ℤ) = (2 : ℕ) from rfl, zpow_natCast, Complex.I_sq]
    have hNeg1 : (-1 : ℂ) ^ (2 : ℤ) = (1 : ℂ) := by norm_num
    have hNegI2 : (-Complex.I) ^ (2 : ℤ) = (-1 : ℂ) := by
      rw [show (2 : ℤ) = (2 : ℕ) from rfl, zpow_natCast, neg_sq, Complex.I_sq]
    rw [hI2, hNeg1, hNegI2]
    ring

/-- **Headline Theorem 1:** Exact `2 x 2` and `4 x 4` skew-symmetric Pfaffian determinant
    identities (`det = Pf^2`), `2 x 2` quaternionic Kramers determinant positivity (`J^2 = -I`,
    `J M = M* J`, real non-negative and strictly positive on nonzero entries) and `2n x 2n` block
    covariance versus an explicit `U(1)` complex-phase witness (`Im det = 1`), explicit `2 x 2`
    block-matrix Schur factorization (`K_+` producing `I + g^2 B_L B_R` vs `K_-` producing
    `I - g^2 B_L B_R`), strict positive definiteness of the Hermitian matched-gauge (`U_+ = U_-`,
    `B_L = B_R^H`) Schur model operator `I + g^2 B^H B` versus a unitary `-g` spurious zero mode,
    and exact vanishing of `Z_2`-odd and unit-circle `U(1)`-equivariant (`q in {+-1, +-2}`)
    bilinears under antipodal and `Z_4` phase averaging. -/
theorem thm_skew_pfaffian_kramers_positivity_schur_complement_and_z2_bilinear_vanishing :
    (∀ a : ℂ, (skewMatrix2 a)ᵀ = -skewMatrix2 a ∧ (skewMatrix2 a).det = a ^ 2) ∧
    (∀ a b c d e f : ℂ,
      (skewMatrix4 a b c d e f)ᵀ = -skewMatrix4 a b c d e f ∧
      (skewMatrix4 a b c d e f).det = (a * f - b * e + c * d) ^ 2) ∧
    (kramersJ2 * kramersJ2 = -(1 : Matrix (Fin 2) (Fin 2) ℂ) ∧
      (∀ a b : ℂ,
        kramersJ2 * quatMatrix a b = (quatMatrix a b).map star * kramersJ2 ∧
        (quatMatrix a b).det = ((Complex.normSq a + Complex.normSq b : ℝ) : ℂ) ∧
        0 ≤ ((quatMatrix a b).det).re ∧
        ((quatMatrix a b).det).im = 0 ∧
        ((a ≠ 0 ∨ b ≠ 0) → 0 < ((quatMatrix a b).det).re))) ∧
    (∀ (n : ℕ) (A B : Matrix (Fin n) (Fin n) ℂ),
      kramersBlockJ n * kramersBlockJ n = -(1 : Matrix (Fin n ⊕ Fin n) (Fin n ⊕ Fin n) ℂ) ∧
      kramersBlockJ n * kramersBlockMatrix A B =
        (kramersBlockMatrix A B).map star * kramersBlockJ n) ∧
    ((∀ a b : ℂ, ∀ theta : ℝ,
        (u1PhasedQuatMatrix a b theta).det =
          Complex.exp (2 * Complex.I * (theta : ℂ)) * (Complex.normSq a : ℂ) +
            (Complex.normSq b : ℂ)) ∧
      ((u1PhasedQuatMatrix 1 0 (Real.pi / 4)).det).im = 1 ∧
      ((u1PhasedQuatMatrix 1 0 (Real.pi / 4)).det).im ≠ 0) ∧
    ((∀ (n : ℕ) (g : ℝ) (BL BR : Matrix (Fin n) (Fin n) ℂ),
        Matrix.fromBlocks (1 : Matrix (Fin n) (Fin n) ℂ) 0 ((g : ℂ) • BL) 1 *
            schurBlockPlus g BL BR =
          Matrix.fromBlocks (-1) ((g : ℂ) • BR) 0 (1 + ((g ^ 2 : ℝ) : ℂ) • (BL * BR)) ∧
        (schurBlockPlus g BL BR).det =
          (-1 : ℂ) ^ n * (1 + ((g ^ 2 : ℝ) : ℂ) • (BL * BR)).det ∧
        Matrix.fromBlocks (1 : Matrix (Fin n) (Fin n) ℂ) 0 ((g : ℂ) • BL) 1 *
            schurBlockMinus g BL BR =
          Matrix.fromBlocks (-1) (((-g : ℝ) : ℂ) • BR) 0 (1 - ((g ^ 2 : ℝ) : ℂ) • (BL * BR)) ∧
        (schurBlockMinus g BL BR).det =
          (-1 : ℂ) ^ n * (1 - ((g ^ 2 : ℝ) : ℂ) • (BL * BR)).det) ∧
      (∀ (n : ℕ) (g : ℝ) (B : Matrix (Fin n) (Fin n) ℂ),
        (schurBlockPlus g Bᴴ B).det = (-1 : ℂ) ^ n * (schurReflectionPositive g B).det ∧
        (schurBlockMinus g Bᴴ B).det = (-1 : ℂ) ^ n * (schurWrongSign g B).det) ∧
      (∀ (n : ℕ) (B : Matrix (Fin n) (Fin n) ℂ) (g : ℝ) (v : Fin n → ℂ), v ≠ 0 →
        (star v ⬝ᵥ (schurReflectionPositive g B).mulVec v).re =
          ∑ i : Fin n, Complex.normSq (v i) +
            g ^ 2 * ∑ i : Fin n, Complex.normSq ((B.mulVec v) i) ∧
        0 < (star v ⬝ᵥ (schurReflectionPositive g B).mulVec v).re ∧
        (schurReflectionPositive g B).mulVec v ≠ 0) ∧
      (∃ (B : Matrix (Fin 1) (Fin 1) ℂ) (v : Fin 1 → ℂ),
        Bᴴ * B = 1 ∧ B * Bᴴ = 1 ∧ v ≠ 0 ∧ (schurWrongSign 1 B).mulVec v = 0)) ∧
    ((∀ {E : Type} [Neg E] (f : E → ℂ),
        (∀ phi : E, f (-phi) = -f phi) → ∀ phi : E, (f phi + f (-phi)) / 2 = 0) ∧
      (∀ (h : ℂ → ℂ) (q : ℤ), (q = -2 ∨ q = -1 ∨ q = 1 ∨ q = 2) →
        (∀ zeta : ℂ, Complex.normSq zeta = 1 → ∀ phi : ℂ, h (zeta * phi) = zeta ^ q * h phi) →
        ∀ phi : ℂ, (h phi + h (Complex.I * phi) + h (-phi) + h (-Complex.I * phi)) / 4 = 0)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro a
    exact ⟨skewMatrix2_transpose a, skewMatrix2_det a⟩
  · intro a b c d e f
    exact ⟨skewMatrix4_transpose a b c d e f, skewMatrix4_det a b c d e f⟩
  · refine ⟨kramersJ2_sq, ?_⟩
    intro a b
    have hDet := quatMatrix_det a b
    have hReNonneg : 0 ≤ ((quatMatrix a b).det).re := by
      rw [hDet, Complex.ofReal_re]
      exact add_nonneg (Complex.normSq_nonneg a) (Complex.normSq_nonneg b)
    have hImZero : ((quatMatrix a b).det).im = 0 := by
      rw [hDet, Complex.ofReal_im]
    exact ⟨kramersJ2_quatMatrix_comm a b, hDet, hReNonneg, hImZero,
      quatMatrix_det_pos_of_ne_zero a b⟩
  · intro n A B
    exact ⟨kramersBlockJ_sq n, kramersBlock_covariance A B⟩
  · refine ⟨u1PhasedQuatMatrix_det, u1PhasedQuatMatrix_witness_im, ?_⟩
    rw [u1PhasedQuatMatrix_witness_im]
    norm_num
  · exact ⟨fun n g BL BR =>
        ⟨schurBlockPlus_lu g BL BR, schurBlockPlus_det g BL BR,
          schurBlockMinus_lu g BL BR, schurBlockMinus_det g BL BR⟩,
      fun n g B => ⟨schurBlockPlus_det g Bᴴ B, schurBlockMinus_det g Bᴴ B⟩,
      fun n B g v hv => schurReflectionPositive_re_and_pos g B v hv,
      schurWrongSign_spurious_zero_mode⟩
  · exact ⟨fun f hOdd phi => z2_odd_bilinear_vanishing f hOdd phi,
      fun h q hq hCharge phi => u1_charged_bilinear_z4_average_vanishing h q hq hCharge phi⟩

/-! ## Section 2: Five-Dimensional Local Gauge Invariance and Warped Radial Coupling Decay -/

/-- Unitarity predicate `g^H g = 1` and `g g^H = 1` for an `n x n` complex matrix. -/
def IsUnitaryMatrix {n : ℕ} (g : Matrix (Fin n) (Fin n) ℂ) : Prop :=
  gᴴ * g = 1 ∧ g * gᴴ = 1

/-- Local gauge transformation of a lattice link `U -> g_src U g_dst^H`. -/
def gaugeTransformLink {n : ℕ} (gSrc gDst U : Matrix (Fin n) (Fin n) ℂ) :
    Matrix (Fin n) (Fin n) ℂ :=
  gSrc * U * gDstᴴ

/-- Golden ratio `phi = (1 + sqrt 5) / 2` governing `{3, 3, 3, 4, 3}` radial warping. -/
def goldenRatio : ℝ :=
  (1 + Real.sqrt 5) / 2

/-- Warped five-dimensional radial plaquette coupling `beta_5(y) = beta_UV / phi^(2 y + 1)`. -/
def warpedBeta5 (betaUV : ℝ) (y : ℕ) : ℝ :=
  betaUV / goldenRatio ^ (2 * y + 1)

private lemma mixed_plaquette_trace_gauge_invariant {n : ℕ}
    (g00 g10 g01 g11 Umu0 Umu1 Uy0 Uy1 : Matrix (Fin n) (Fin n) ℂ)
    (h00 : IsUnitaryMatrix g00) (h10 : IsUnitaryMatrix g10)
    (h01 : IsUnitaryMatrix g01) (h11 : IsUnitaryMatrix g11) :
    Matrix.trace
        (gaugeTransformLink g00 g10 Umu0 * gaugeTransformLink g10 g11 Uy1 *
          (gaugeTransformLink g01 g11 Umu1)ᴴ * (gaugeTransformLink g00 g01 Uy0)ᴴ) =
      Matrix.trace (Umu0 * Uy1 * Umu1ᴴ * Uy0ᴴ) := by
  unfold gaugeTransformLink
  have hConj1 : (g01 * Umu1 * g11ᴴ)ᴴ = g11 * Umu1ᴴ * g01ᴴ := by
    simp only [Matrix.conjTranspose_mul, Matrix.conjTranspose_conjTranspose, Matrix.mul_assoc]
  have hConj0 : (g00 * Uy0 * g01ᴴ)ᴴ = g01 * Uy0ᴴ * g00ᴴ := by
    simp only [Matrix.conjTranspose_mul, Matrix.conjTranspose_conjTranspose, Matrix.mul_assoc]
  rw [hConj1, hConj0]
  have hProd :
      g00 * Umu0 * g10ᴴ * (g10 * Uy1 * g11ᴴ) * (g11 * Umu1ᴴ * g01ᴴ) * (g01 * Uy0ᴴ * g00ᴴ) =
        g00 * (Umu0 * Uy1 * Umu1ᴴ * Uy0ᴴ) * g00ᴴ := by
    calc
      g00 * Umu0 * g10ᴴ * (g10 * Uy1 * g11ᴴ) * (g11 * Umu1ᴴ * g01ᴴ) * (g01 * Uy0ᴴ * g00ᴴ)
          = g00 * Umu0 * (g10ᴴ * g10) * Uy1 * (g11ᴴ * g11) * Umu1ᴴ * (g01ᴴ * g01) * Uy0ᴴ * g00ᴴ := by
            simp only [Matrix.mul_assoc]
      _ = g00 * Umu0 * 1 * Uy1 * 1 * Umu1ᴴ * 1 * Uy0ᴴ * g00ᴴ := by
            rw [h10.1, h11.1, h01.1]
      _ = g00 * (Umu0 * Uy1 * Umu1ᴴ * Uy0ᴴ) * g00ᴴ := by
            simp only [Matrix.mul_one, Matrix.mul_assoc]
  rw [hProd, Matrix.trace_mul_comm, ← Matrix.mul_assoc, h00.1, Matrix.one_mul]

private lemma radial_hopping_gauge_invariant {n : ℕ}
    (g00 g01 Uy0 : Matrix (Fin n) (Fin n) ℂ)
    (h00 : IsUnitaryMatrix g00) (h01 : IsUnitaryMatrix g01)
    (psi0 psi1 : Fin n → ℂ) :
    star (g00.mulVec psi0) ⬝ᵥ (gaugeTransformLink g00 g01 Uy0).mulVec (g01.mulVec psi1) =
      star psi0 ⬝ᵥ Uy0.mulVec psi1 := by
  unfold gaugeTransformLink
  rw [star_mulVec_eq_vecMul_conjTranspose, Matrix.mulVec_mulVec, ← Matrix.dotProduct_mulVec,
    Matrix.mulVec_mulVec]
  have hSimp : g00ᴴ * (g00 * Uy0 * g01ᴴ * g01) = Uy0 := by
    calc
      g00ᴴ * (g00 * Uy0 * g01ᴴ * g01)
          = (g00ᴴ * g00) * Uy0 * (g01ᴴ * g01) := by simp only [Matrix.mul_assoc]
      _ = 1 * Uy0 * 1 := by rw [h00.1, h01.1]
      _ = Uy0 := by simp only [Matrix.one_mul, Matrix.mul_one]
  rw [hSimp]

private lemma dirac_similarity_and_det_invariant {n : ℕ}
    (G D : Matrix (Fin n) (Fin n) ℂ) (hG : IsUnitaryMatrix G) :
    (G * D * Gᴴ)ᴴ * (G * D * Gᴴ) = G * (Dᴴ * D) * Gᴴ ∧
    (G * D * Gᴴ).det = D.det := by
  have hConj : (G * D * Gᴴ)ᴴ = G * Dᴴ * Gᴴ := by
    simp only [Matrix.conjTranspose_mul, Matrix.conjTranspose_conjTranspose, Matrix.mul_assoc]
  have hHerm : (G * D * Gᴴ)ᴴ * (G * D * Gᴴ) = G * (Dᴴ * D) * Gᴴ := by
    rw [hConj]
    calc
      G * Dᴴ * Gᴴ * (G * D * Gᴴ)
          = G * Dᴴ * (Gᴴ * G) * D * Gᴴ := by simp only [Matrix.mul_assoc]
      _ = G * Dᴴ * 1 * D * Gᴴ := by rw [hG.1]
      _ = G * (Dᴴ * D) * Gᴴ := by simp only [Matrix.mul_one, Matrix.mul_assoc]
  have hDet : (G * D * Gᴴ).det = D.det := by
    calc
      (G * D * Gᴴ).det = G.det * D.det * (Gᴴ).det := by simp only [Matrix.det_mul]
      _ = (G.det * (Gᴴ).det) * D.det := by ring
      _ = (G * Gᴴ).det * D.det := by rw [Matrix.det_mul]
      _ = (1 : Matrix (Fin n) (Fin n) ℂ).det * D.det := by rw [hG.2]
      _ = D.det := by simp only [Matrix.det_one, one_mul]
  exact ⟨hHerm, hDet⟩

private lemma goldenRatio_sq_and_bounds :
    goldenRatio ^ 2 = goldenRatio + 1 ∧
    (3 / 2 : ℝ) < goldenRatio ∧
    (5 / 2 : ℝ) < goldenRatio ^ 2 := by
  have hSqrtNonneg : (0 : ℝ) ≤ Real.sqrt 5 := Real.sqrt_nonneg 5
  have hSqrtSq : (Real.sqrt 5) ^ 2 = 5 := Real.sq_sqrt (by norm_num)
  have hSq : goldenRatio ^ 2 = goldenRatio + 1 := by
    unfold goldenRatio
    nlinarith [hSqrtSq]
  have hSqrtGt2 : (2 : ℝ) < Real.sqrt 5 := by nlinarith
  have hPhiGt : (3 / 2 : ℝ) < goldenRatio := by
    unfold goldenRatio
    linarith
  have hPhiSqGt : (5 / 2 : ℝ) < goldenRatio ^ 2 := by linarith
  exact ⟨hSq, hPhiGt, hPhiSqGt⟩

private lemma goldenRatio_pos : 0 < goldenRatio := by
  have hGt := goldenRatio_sq_and_bounds.2.1
  linarith

private lemma goldenRatio_pow_fib (n : ℕ) :
    goldenRatio ^ (n + 1) = (Nat.fib (n + 1) : ℝ) * goldenRatio + (Nat.fib n : ℝ) := by
  induction n with
  | zero =>
    simp [Nat.fib_zero, Nat.fib_one]
  | succ k ih =>
    have hSq : goldenRatio ^ 2 = goldenRatio + 1 := goldenRatio_sq_and_bounds.1
    calc
      goldenRatio ^ (k + 2)
          = goldenRatio ^ (k + 1) * goldenRatio := by rw [pow_succ]
      _ = ((Nat.fib (k + 1) : ℝ) * goldenRatio + (Nat.fib k : ℝ)) * goldenRatio := by rw [ih]
      _ = (Nat.fib (k + 1) : ℝ) * goldenRatio ^ 2 + (Nat.fib k : ℝ) * goldenRatio := by ring
      _ = (Nat.fib (k + 1) : ℝ) * (goldenRatio + 1) + (Nat.fib k : ℝ) * goldenRatio := by rw [hSq]
      _ = ((Nat.fib k + Nat.fib (k + 1) : ℕ) : ℝ) * goldenRatio + (Nat.fib (k + 1) : ℝ) := by
            push_cast
            ring
      _ = (Nat.fib (k + 2) : ℝ) * goldenRatio + (Nat.fib (k + 1) : ℝ) := by
            rw [Nat.fib_add_two]

private lemma warpedBeta5_step_decay (betaUV : ℝ) (hBeta : 0 < betaUV) (y : ℕ) :
    warpedBeta5 betaUV (y + 1) = warpedBeta5 betaUV y / goldenRatio ^ 2 ∧
    warpedBeta5 betaUV (y + 1) < (2 / 5) * warpedBeta5 betaUV y := by
  have hPhiPos : 0 < goldenRatio := goldenRatio_pos
  have hPhiSqGt : (5 / 2 : ℝ) < goldenRatio ^ 2 := goldenRatio_sq_and_bounds.2.2
  have hPhiSqPos : 0 < goldenRatio ^ 2 := by positivity
  have hPowPos : 0 < goldenRatio ^ (2 * y + 1) := pow_pos hPhiPos (2 * y + 1)
  have hStep : warpedBeta5 betaUV (y + 1) = warpedBeta5 betaUV y / goldenRatio ^ 2 := by
    unfold warpedBeta5
    have hExp : 2 * (y + 1) + 1 = (2 * y + 1) + 2 := by omega
    rw [hExp, pow_add, div_div]
  have hValPos : 0 < warpedBeta5 betaUV y := div_pos hBeta hPowPos
  have hLt : warpedBeta5 betaUV (y + 1) < (2 / 5) * warpedBeta5 betaUV y := by
    rw [hStep, div_lt_iff₀ hPhiSqPos]
    nlinarith
  exact ⟨hStep, hLt⟩

private lemma warpedBeta5_threshold_iff (betaUV betaMin : ℝ) (L5 : ℕ) (hL5 : 1 ≤ L5) :
    betaMin ≤ warpedBeta5 betaUV (L5 - 1) ↔
      betaMin * goldenRatio ^ (2 * L5 - 1) ≤ betaUV := by
  unfold warpedBeta5
  have hExp : 2 * (L5 - 1) + 1 = 2 * L5 - 1 := by omega
  rw [hExp]
  exact le_div_iff₀ (pow_pos goldenRatio_pos (2 * L5 - 1))

private lemma goldenRatio_pow11_and_ir_coupling_bound :
    goldenRatio ^ 11 = 89 * goldenRatio + 55 ∧
    (198 : ℝ) < goldenRatio ^ 11 ∧
    warpedBeta5 (888 / 100) 5 < 9 / 200 := by
  have hPow11 : goldenRatio ^ 11 = 89 * goldenRatio + 55 := by
    have hFib := goldenRatio_pow_fib 10
    have hF10 : Nat.fib 10 = 55 := by decide
    have hF11 : Nat.fib 11 = 89 := by decide
    rw [hF10, hF11] at hFib
    norm_num at hFib
    exact hFib
  have hSqrtNonneg : (0 : ℝ) ≤ Real.sqrt 5 := Real.sqrt_nonneg 5
  have hSqrtSq : (Real.sqrt 5) ^ 2 = 5 := Real.sq_sqrt (by norm_num)
  have hSqrtGt : (20 / 9 : ℝ) < Real.sqrt 5 := by nlinarith
  have hPhiGt : (29 / 18 : ℝ) < goldenRatio := by
    unfold goldenRatio
    linarith
  have hGt198 : (198 : ℝ) < goldenRatio ^ 11 := by
    rw [hPow11]
    linarith
  have hPow11Pos : (0 : ℝ) < goldenRatio ^ 11 := by linarith
  have hCouplingBound : warpedBeta5 (888 / 100) 5 < 9 / 200 := by
    unfold warpedBeta5
    have hExp : 2 * 5 + 1 = 11 := by norm_num
    rw [hExp, div_lt_iff₀ hPow11Pos]
    linarith
  exact ⟨hPow11, hGt198, hCouplingBound⟩

/-- **Headline Theorem 2:** Exact five-dimensional local gauge invariance of mixed 4D-5D Wilson
    plaquettes, radial hopping bilinears, and unitarily conjugated 5D Dirac operators `D' = G D G^H`
    (preserving both `D^H D` spectrum and `det D`), together with exact `{3, 3, 3, 4, 3}` golden-ratio
    Fibonacci powers `phi^(n + 1) = F_{n + 1} phi + F_n`, strict step decay `beta_5(y + 1) < (2/5) beta_5(y)`,
    the exact weak-coupling threshold equivalence for `L_5 >= 1`, and the explicit `L_5 = 6` bare
    IR coupling strong-coupling bound `warpedBeta5 (888 / 100) 5 < 9 / 200`. -/
theorem thm_five_dimensional_radial_gauge_invariance_and_warped_coupling_decay :
    (∀ (n : ℕ) (g00 g10 g01 g11 Umu0 Umu1 Uy0 Uy1 : Matrix (Fin n) (Fin n) ℂ),
      IsUnitaryMatrix g00 → IsUnitaryMatrix g10 →
      IsUnitaryMatrix g01 → IsUnitaryMatrix g11 →
      Matrix.trace
          (gaugeTransformLink g00 g10 Umu0 * gaugeTransformLink g10 g11 Uy1 *
            (gaugeTransformLink g01 g11 Umu1)ᴴ * (gaugeTransformLink g00 g01 Uy0)ᴴ) =
        Matrix.trace (Umu0 * Uy1 * Umu1ᴴ * Uy0ᴴ)) ∧
    (∀ (n : ℕ) (g00 g01 Uy0 : Matrix (Fin n) (Fin n) ℂ) (psi0 psi1 : Fin n → ℂ),
      IsUnitaryMatrix g00 → IsUnitaryMatrix g01 →
      star (g00.mulVec psi0) ⬝ᵥ (gaugeTransformLink g00 g01 Uy0).mulVec (g01.mulVec psi1) =
        star psi0 ⬝ᵥ Uy0.mulVec psi1) ∧
    (∀ (n : ℕ) (G D : Matrix (Fin n) (Fin n) ℂ),
      IsUnitaryMatrix G →
      (G * D * Gᴴ)ᴴ * (G * D * Gᴴ) = G * (Dᴴ * D) * Gᴴ ∧
      (G * D * Gᴴ).det = D.det) ∧
    (goldenRatio ^ 2 = goldenRatio + 1 ∧
      (3 / 2 : ℝ) < goldenRatio ∧
      (5 / 2 : ℝ) < goldenRatio ^ 2 ∧
      (∀ n : ℕ, goldenRatio ^ (n + 1) = (Nat.fib (n + 1) : ℝ) * goldenRatio + (Nat.fib n : ℝ))) ∧
    (∀ (betaUV : ℝ), 0 < betaUV → ∀ y : ℕ,
      warpedBeta5 betaUV (y + 1) = warpedBeta5 betaUV y / goldenRatio ^ 2 ∧
      warpedBeta5 betaUV (y + 1) < (2 / 5) * warpedBeta5 betaUV y) ∧
    (∀ (betaUV betaMin : ℝ) (L5 : ℕ), 1 ≤ L5 →
      (betaMin ≤ warpedBeta5 betaUV (L5 - 1) ↔
        betaMin * goldenRatio ^ (2 * L5 - 1) ≤ betaUV)) ∧
    (goldenRatio ^ 11 = 89 * goldenRatio + 55 ∧
      (198 : ℝ) < goldenRatio ^ 11 ∧
      warpedBeta5 (888 / 100) 5 < 9 / 200) := by
  obtain ⟨hSq, hPhiGt, hPhiSqGt⟩ := goldenRatio_sq_and_bounds
  exact ⟨fun n g00 g10 g01 g11 Umu0 Umu1 Uy0 Uy1 h00 h10 h01 h11 =>
      mixed_plaquette_trace_gauge_invariant g00 g10 g01 g11 Umu0 Umu1 Uy0 Uy1 h00 h10 h01 h11,
    fun n g00 g01 Uy0 psi0 psi1 h00 h01 =>
      radial_hopping_gauge_invariant g00 g01 Uy0 h00 h01 psi0 psi1,
    fun n G D hG => dirac_similarity_and_det_invariant G D hG,
    ⟨hSq, hPhiGt, hPhiSqGt, goldenRatio_pow_fib⟩,
    fun betaUV hBeta y => warpedBeta5_step_decay betaUV hBeta y,
    fun betaUV betaMin L5 hL5 => warpedBeta5_threshold_iff betaUV betaMin L5 hL5,
    goldenRatio_pow11_and_ir_coupling_bound⟩

/-! ## Section 3: Mixed Fundamental-Adjoint Classical Positivity Walls and Symanzik Weights -/

/-- Exact `SU(2)` mixed fundamental-adjoint single-plaquette action along rotation angle `theta`
    (`Tr_Fund = 2 cos(theta / 2)`, `Tr_Adj = 4 cos^2(theta / 2) - 1`). -/
def su2MixedAction (betaF betaA theta : ℝ) : ℝ :=
  betaF * (1 - Real.cos (theta / 2)) +
    betaA * (1 - (4 * Real.cos (theta / 2) ^ 2 - 1) / 3)

/-- Exact `SU(3)` mixed fundamental-adjoint single-plaquette action along `diag(e^(i theta), e^(-i theta), 1)`
    (`Tr_Fund = 1 + 2 cos theta`, `Tr_Adj = (1 + 2 cos theta)^2 - 1`). -/
def su3MixedAction (betaF betaA theta : ℝ) : ℝ :=
  betaF * (1 - (1 + 2 * Real.cos theta) / 3) +
    betaA * (1 - ((1 + 2 * Real.cos theta) ^ 2 - 1) / 8)

/-- Global `SU(3)` character-domain mixed action in normalized fundamental trace coordinates
    `u + i v = Tr_Fund(U) / 3` (`u^2 + v^2 <= 1`), where `1 - Tr_Adj(U) / 8 = (9 / 8) (1 - u^2 - v^2)`. -/
def su3CharacterAction (betaF betaA u v : ℝ) : ℝ :=
  betaF * (1 - u) + (9 / 8 : ℝ) * betaA * (1 - (u ^ 2 + v ^ 2))

/-- Weak-coupling effective `SU(N)` coupling `beta_eff = beta_F + (2 N^2 / (N^2 - 1)) beta_A`. -/
def betaEff (N betaF betaA : ℝ) : ℝ :=
  betaF + (2 * N ^ 2 / (N ^ 2 - 1)) * betaA

/-- 1D double-flux tree-level Symanzik cosine action `c_0 (1 - cos x) + c_4 (1 - cos(2 x))`. -/
def symanzikAction (c0 c4 x : ℝ) : ℝ :=
  c0 * (1 - Real.cos x) + c4 * (1 - Real.cos (2 * x))

private lemma hasDerivAt_su2MixedAction (betaF betaA theta : ℝ) :
    HasDerivAt (su2MixedAction betaF betaA)
      (betaF * ((1 / 2) * Real.sin (theta / 2)) +
        betaA * ((4 / 3) * Real.cos (theta / 2) * Real.sin (theta / 2))) theta := by
  have hHalf : HasDerivAt (fun t : ℝ => t / 2) (1 / 2) theta := by
    simpa only [one_div] using (hasDerivAt_id' theta).div_const (2 : ℝ)
  have hCos : HasDerivAt (fun t : ℝ => Real.cos (t / 2))
      ((-Real.sin (theta / 2)) * (1 / 2)) theta :=
    hHalf.cos
  have hFund : HasDerivAt (fun t : ℝ => 1 - Real.cos (t / 2))
      (0 - (-Real.sin (theta / 2)) * (1 / 2)) theta :=
    (hasDerivAt_const theta (1 : ℝ)).fun_sub hCos
  have hCosSq : HasDerivAt (fun t : ℝ => Real.cos (t / 2) ^ 2)
      (2 * Real.cos (theta / 2) ^ (2 - 1) * ((-Real.sin (theta / 2)) * (1 / 2))) theta :=
    hCos.pow 2
  have hNum : HasDerivAt (fun t : ℝ => 4 * Real.cos (t / 2) ^ 2 - 1)
      (4 * (2 * Real.cos (theta / 2) ^ (2 - 1) * ((-Real.sin (theta / 2)) * (1 / 2))) - 0) theta :=
    (hCosSq.const_mul 4).fun_sub (hasDerivAt_const theta (1 : ℝ))
  have hAdj : HasDerivAt (fun t : ℝ => 1 - (4 * Real.cos (t / 2) ^ 2 - 1) / 3)
      (0 - (4 * (2 * Real.cos (theta / 2) ^ (2 - 1) *
        ((-Real.sin (theta / 2)) * (1 / 2))) - 0) / 3) theta :=
    (hasDerivAt_const theta (1 : ℝ)).fun_sub (hNum.div_const 3)
  have hFull := (hFund.const_mul betaF).fun_add (hAdj.const_mul betaA)
  have hEq :
      betaF * (0 - (-Real.sin (theta / 2)) * (1 / 2)) +
          betaA * (0 - (4 * (2 * Real.cos (theta / 2) ^ (2 - 1) *
            ((-Real.sin (theta / 2)) * (1 / 2))) - 0) / 3) =
        betaF * ((1 / 2) * Real.sin (theta / 2)) +
          betaA * ((4 / 3) * Real.cos (theta / 2) * Real.sin (theta / 2)) := by
    ring
  rw [hEq] at hFull
  exact hFull

private lemma hasDerivAt_su2MixedAction_second (betaF betaA theta : ℝ) :
    HasDerivAt (deriv (su2MixedAction betaF betaA))
      (betaF * ((1 / 4) * Real.cos (theta / 2)) +
        betaA * ((2 / 3) * (Real.cos (theta / 2) ^ 2 - Real.sin (theta / 2) ^ 2))) theta := by
  have hDerivEq : deriv (su2MixedAction betaF betaA) =
      fun t : ℝ => betaF * ((1 / 2) * Real.sin (t / 2)) +
        betaA * ((4 / 3) * Real.cos (t / 2) * Real.sin (t / 2)) := by
    funext t
    exact (hasDerivAt_su2MixedAction betaF betaA t).deriv
  rw [hDerivEq]
  have hHalf : HasDerivAt (fun t : ℝ => t / 2) (1 / 2) theta := by
    simpa only [one_div] using (hasDerivAt_id' theta).div_const (2 : ℝ)
  have hCos : HasDerivAt (fun t : ℝ => Real.cos (t / 2))
      ((-Real.sin (theta / 2)) * (1 / 2)) theta :=
    hHalf.cos
  have hSin : HasDerivAt (fun t : ℝ => Real.sin (t / 2))
      (Real.cos (theta / 2) * (1 / 2)) theta :=
    hHalf.sin
  have hTerm1 : HasDerivAt (fun t : ℝ => betaF * ((1 / 2) * Real.sin (t / 2)))
      (betaF * ((1 / 2) * (Real.cos (theta / 2) * (1 / 2)))) theta :=
    (hSin.const_mul (1 / 2)).const_mul betaF
  have hProd : HasDerivAt (fun t : ℝ => (4 / 3) * Real.cos (t / 2) * Real.sin (t / 2))
      ((4 / 3) * ((-Real.sin (theta / 2)) * (1 / 2)) * Real.sin (theta / 2) +
        (4 / 3) * Real.cos (theta / 2) * (Real.cos (theta / 2) * (1 / 2))) theta :=
    (hCos.const_mul (4 / 3)).mul hSin
  have hFull := hTerm1.fun_add (hProd.const_mul betaA)
  have hEq :
      betaF * ((1 / 2) * (Real.cos (theta / 2) * (1 / 2))) +
          betaA * ((4 / 3) * ((-Real.sin (theta / 2)) * (1 / 2)) * Real.sin (theta / 2) +
            (4 / 3) * Real.cos (theta / 2) * (Real.cos (theta / 2) * (1 / 2))) =
        betaF * ((1 / 4) * Real.cos (theta / 2)) +
          betaA * ((2 / 3) * (Real.cos (theta / 2) ^ 2 - Real.sin (theta / 2) ^ 2)) := by
    ring
  rw [hEq] at hFull
  exact hFull

private lemma su2MixedAction_global_nonneg (betaF betaA : ℝ)
    (hF : 0 ≤ betaF) (hWall : 0 ≤ 3 * betaF + 8 * betaA) (theta : ℝ) :
    0 ≤ su2MixedAction betaF betaA theta := by
  set c : ℝ := Real.cos (theta / 2)
  have hcLo : -1 ≤ c := Real.neg_one_le_cos (theta / 2)
  have hcHi : c ≤ 1 := Real.cos_le_one (theta / 2)
  have hFactor : su2MixedAction betaF betaA theta =
      ((1 - c) / 3) * (((1 - c) / 2) * (3 * betaF) +
        ((1 + c) / 2) * (3 * betaF + 8 * betaA)) := by
    unfold su2MixedAction
    ring
  rw [hFactor]
  have h1mc : 0 ≤ (1 - c) / 3 := by linarith
  have hW1 : 0 ≤ (1 - c) / 2 := by linarith
  have hW2 : 0 ≤ (1 + c) / 2 := by linarith
  have hInner : 0 ≤ ((1 - c) / 2) * (3 * betaF) + ((1 + c) / 2) * (3 * betaF + 8 * betaA) := by
    nlinarith
  exact mul_nonneg h1mc hInner

private lemma su2MixedAction_at_two_pi (betaF betaA : ℝ) :
    su2MixedAction betaF betaA (2 * Real.pi) = 2 * betaF := by
  unfold su2MixedAction
  have hHalf : (2 * Real.pi) / 2 = Real.pi := by ring
  rw [hHalf, Real.cos_pi]
  ring

private lemma su2MixedAction_global_nonneg_iff (betaF betaA : ℝ) :
    (∀ theta : ℝ, 0 ≤ su2MixedAction betaF betaA theta) ↔
      (0 ≤ betaF ∧ 0 ≤ 3 * betaF + 8 * betaA) := by
  constructor
  · intro hAll
    have hF : 0 ≤ betaF := by
      have hPi := hAll (2 * Real.pi)
      rw [su2MixedAction_at_two_pi] at hPi
      linarith
    refine ⟨hF, ?_⟩
    by_contra hNotWall
    have hNegWall : 3 * betaF + 8 * betaA < 0 := lt_of_not_ge hNotWall
    have hANeg : betaA < 0 := by linarith
    have hPosNum : 0 < -(3 * betaF + 8 * betaA) := by linarith
    have hPosDen : 0 < 8 * (-betaA) := by linarith
    set eps : ℝ := min (1 / 2) (-(3 * betaF + 8 * betaA) / (8 * (-betaA)))
    have hEpsPos : 0 < eps := lt_min (by norm_num) (div_pos hPosNum hPosDen)
    have hEpsLeHalf : eps ≤ 1 / 2 := min_le_left _ _
    have hEpsLeRatio : eps ≤ -(3 * betaF + 8 * betaA) / (8 * (-betaA)) := min_le_right _ _
    set c : ℝ := 1 - eps
    have hcLo : -1 ≤ c := by linarith
    have hcHi : c ≤ 1 := by linarith
    set theta : ℝ := 2 * Real.arccos c
    have hCos : Real.cos (theta / 2) = c := by
      have hHalf : theta / 2 = Real.arccos c := by
        dsimp [theta]
        ring
      rw [hHalf, Real.cos_arccos hcLo hcHi]
    have hActionEq : su2MixedAction betaF betaA theta =
        ((1 - c) / 3) * (3 * betaF + 4 * betaA * (1 + c)) := by
      unfold su2MixedAction
      rw [hCos]
      ring
    have hBound : (-4 * betaA) * eps ≤ -(3 * betaF + 8 * betaA) / 2 := by
      have hMul := (le_div_iff₀ hPosDen).mp hEpsLeRatio
      linarith
    have hSecondNeg : 3 * betaF + 4 * betaA * (1 + c) < 0 := by
      have hExpand : 3 * betaF + 4 * betaA * (1 + c) =
          (3 * betaF + 8 * betaA) + (-4 * betaA) * eps := by
        dsimp [c]
        ring
      linarith
    have hFirstPos : 0 < (1 - c) / 3 := by
      dsimp [c]
      linarith
    have hNegVal : su2MixedAction betaF betaA theta < 0 := by
      rw [hActionEq]
      exact mul_neg_of_pos_of_neg hFirstPos hSecondNeg
    linarith [hAll theta]
  · rintro ⟨hF, hWall⟩ theta
    exact su2MixedAction_global_nonneg betaF betaA hF hWall theta

private lemma su3CharacterAction_identity (betaF betaA u v : ℝ) :
    su3CharacterAction betaF betaA u v =
      (1 / 8) * (2 * (4 * betaF + 9 * betaA) * (1 - u) +
        (-(9 * betaA)) * ((1 - u) ^ 2 + v ^ 2)) := by
  unfold su3CharacterAction
  ring

private lemma su3CharacterAction_extends_su3MixedAction (betaF betaA theta : ℝ) :
    su3CharacterAction betaF betaA ((1 + 2 * Real.cos theta) / 3) 0 =
      su3MixedAction betaF betaA theta := by
  unfold su3CharacterAction su3MixedAction
  ring

private lemma su3CharacterAction_global_nonneg (betaF betaA u v : ℝ)
    (hDisk : u ^ 2 + v ^ 2 ≤ 1)
    (hRegime : (betaA ≤ 0 ∧ 0 ≤ 4 * betaF + 9 * betaA) ∨ (0 ≤ betaF ∧ 0 ≤ betaA)) :
    0 ≤ su3CharacterAction betaF betaA u v := by
  have huLeOne : u ≤ 1 := by nlinarith [sq_nonneg v, sq_nonneg (1 - u)]
  have hOneSubU : 0 ≤ 1 - u := by linarith
  rcases hRegime with ⟨hANonpos, hWall⟩ | ⟨hFNonneg, hANonneg⟩
  · rw [su3CharacterAction_identity]
    have hTerm1 : 0 ≤ 2 * (4 * betaF + 9 * betaA) * (1 - u) := by nlinarith
    have hSqSum : 0 ≤ (1 - u) ^ 2 + v ^ 2 := add_nonneg (sq_nonneg _) (sq_nonneg _)
    have hTerm2 : 0 ≤ (-(9 * betaA)) * ((1 - u) ^ 2 + v ^ 2) := by nlinarith
    linarith
  · unfold su3CharacterAction
    have hOneSubDisk : 0 ≤ 1 - (u ^ 2 + v ^ 2) := by linarith
    have hTerm1 : 0 ≤ betaF * (1 - u) := mul_nonneg hFNonneg hOneSubU
    have hTerm2 : 0 ≤ (9 / 8 : ℝ) * betaA * (1 - (u ^ 2 + v ^ 2)) := by nlinarith
    linarith

private lemma su3CharacterAction_z3_center (betaF betaA : ℝ) :
    (-1 / 2 : ℝ) ^ 2 + (Real.sqrt 3 / 2) ^ 2 = 1 ∧
    su3CharacterAction betaF betaA (-1 / 2) (Real.sqrt 3 / 2) = (3 / 2) * betaF := by
  have hSqrt3Sq : (Real.sqrt 3) ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have hOnCircle : (-1 / 2 : ℝ) ^ 2 + (Real.sqrt 3 / 2) ^ 2 = 1 := by
    nlinarith [hSqrt3Sq]
  have hVal : su3CharacterAction betaF betaA (-1 / 2) (Real.sqrt 3 / 2) = (3 / 2) * betaF := by
    unfold su3CharacterAction
    rw [hOnCircle]
    ring
  exact ⟨hOnCircle, hVal⟩

private lemma hasDerivAt_su3MixedAction (betaF betaA theta : ℝ) :
    HasDerivAt (su3MixedAction betaF betaA)
      (betaF * ((2 / 3) * Real.sin theta) +
        betaA * ((1 / 2) * (1 + 2 * Real.cos theta) * Real.sin theta)) theta := by
  have hCos : HasDerivAt Real.cos (-Real.sin theta) theta := Real.hasDerivAt_cos theta
  have hLin : HasDerivAt (fun t : ℝ => 1 + 2 * Real.cos t)
      (0 + 2 * (-Real.sin theta)) theta :=
    (hasDerivAt_const theta (1 : ℝ)).fun_add (hCos.const_mul 2)
  have hFund : HasDerivAt (fun t : ℝ => 1 - (1 + 2 * Real.cos t) / 3)
      (0 - (0 + 2 * (-Real.sin theta)) / 3) theta :=
    (hasDerivAt_const theta (1 : ℝ)).fun_sub (hLin.div_const 3)
  have hSq : HasDerivAt (fun t : ℝ => (1 + 2 * Real.cos t) ^ 2)
      (2 * (1 + 2 * Real.cos theta) ^ (2 - 1) * (0 + 2 * (-Real.sin theta))) theta :=
    hLin.pow 2
  have hAdj : HasDerivAt (fun t : ℝ => 1 - ((1 + 2 * Real.cos t) ^ 2 - 1) / 8)
      (0 - (2 * (1 + 2 * Real.cos theta) ^ (2 - 1) * (0 + 2 * (-Real.sin theta)) - 0) / 8) theta :=
    (hasDerivAt_const theta (1 : ℝ)).fun_sub
      ((hSq.fun_sub (hasDerivAt_const theta (1 : ℝ))).div_const 8)
  have hFull := (hFund.const_mul betaF).fun_add (hAdj.const_mul betaA)
  have hEq :
      betaF * (0 - (0 + 2 * (-Real.sin theta)) / 3) +
          betaA * (0 - (2 * (1 + 2 * Real.cos theta) ^ (2 - 1) *
            (0 + 2 * (-Real.sin theta)) - 0) / 8) =
        betaF * ((2 / 3) * Real.sin theta) +
          betaA * ((1 / 2) * (1 + 2 * Real.cos theta) * Real.sin theta) := by
    ring
  rw [hEq] at hFull
  exact hFull

private lemma hasDerivAt_su3MixedAction_second (betaF betaA theta : ℝ) :
    HasDerivAt (deriv (su3MixedAction betaF betaA))
      (betaF * ((2 / 3) * Real.cos theta) +
        betaA * ((1 / 2) * ((1 + 2 * Real.cos theta) * Real.cos theta -
          2 * Real.sin theta ^ 2))) theta := by
  have hDerivEq : deriv (su3MixedAction betaF betaA) =
      fun t : ℝ => betaF * ((2 / 3) * Real.sin t) +
        betaA * ((1 / 2) * (1 + 2 * Real.cos t) * Real.sin t) := by
    funext t
    exact (hasDerivAt_su3MixedAction betaF betaA t).deriv
  rw [hDerivEq]
  have hCos : HasDerivAt Real.cos (-Real.sin theta) theta := Real.hasDerivAt_cos theta
  have hSin : HasDerivAt Real.sin (Real.cos theta) theta := Real.hasDerivAt_sin theta
  have hTerm1 : HasDerivAt (fun t : ℝ => betaF * ((2 / 3) * Real.sin t))
      (betaF * ((2 / 3) * Real.cos theta)) theta :=
    (hSin.const_mul (2 / 3)).const_mul betaF
  have hFactor : HasDerivAt (fun t : ℝ => (1 / 2) * (1 + 2 * Real.cos t))
      ((1 / 2) * (0 + 2 * (-Real.sin theta))) theta :=
    ((hasDerivAt_const theta (1 : ℝ)).fun_add (hCos.const_mul 2)).const_mul (1 / 2)
  have hProd : HasDerivAt (fun t : ℝ => (1 / 2) * (1 + 2 * Real.cos t) * Real.sin t)
      (((1 / 2) * (0 + 2 * (-Real.sin theta))) * Real.sin theta +
        (1 / 2) * (1 + 2 * Real.cos theta) * Real.cos theta) theta :=
    hFactor.mul hSin
  have hFull := hTerm1.fun_add (hProd.const_mul betaA)
  have hEq :
      betaF * ((2 / 3) * Real.cos theta) +
          betaA * (((1 / 2) * (0 + 2 * (-Real.sin theta))) * Real.sin theta +
            (1 / 2) * (1 + 2 * Real.cos theta) * Real.cos theta) =
        betaF * ((2 / 3) * Real.cos theta) +
          betaA * ((1 / 2) * ((1 + 2 * Real.cos theta) * Real.cos theta -
            2 * Real.sin theta ^ 2)) := by
    ring
  rw [hEq] at hFull
  exact hFull

private lemma hasDerivAt_symanzik_d1 (c0 c4 x : ℝ) :
    HasDerivAt (symanzikAction c0 c4) (c0 * Real.sin x + 2 * c4 * Real.sin (2 * x)) x := by
  have hCos1 : HasDerivAt Real.cos (-Real.sin x) x := Real.hasDerivAt_cos x
  have hTwo : HasDerivAt (fun t : ℝ => 2 * t) (2 * 1) x := (hasDerivAt_id' x).const_mul 2
  have hCos2 : HasDerivAt (fun t : ℝ => Real.cos (2 * t)) (-Real.sin (2 * x) * (2 * 1)) x :=
    hTwo.cos
  have h1 : HasDerivAt (fun t : ℝ => c0 * (1 - Real.cos t)) (c0 * (0 - -Real.sin x)) x :=
    ((hasDerivAt_const x (1 : ℝ)).fun_sub hCos1).const_mul c0
  have h2 : HasDerivAt (fun t : ℝ => c4 * (1 - Real.cos (2 * t)))
      (c4 * (0 - -Real.sin (2 * x) * (2 * 1))) x :=
    ((hasDerivAt_const x (1 : ℝ)).fun_sub hCos2).const_mul c4
  have hFull := h1.fun_add h2
  have hEq : c0 * (0 - -Real.sin x) + c4 * (0 - -Real.sin (2 * x) * (2 * 1)) =
      c0 * Real.sin x + 2 * c4 * Real.sin (2 * x) := by
    ring
  rw [hEq] at hFull
  exact hFull

private lemma hasDerivAt_symanzik_d2 (c0 c4 x : ℝ) :
    HasDerivAt (deriv (symanzikAction c0 c4))
      (c0 * Real.cos x + 4 * c4 * Real.cos (2 * x)) x := by
  have hEq : deriv (symanzikAction c0 c4) =
      fun t : ℝ => c0 * Real.sin t + 2 * c4 * Real.sin (2 * t) := by
    funext t
    exact (hasDerivAt_symanzik_d1 c0 c4 t).deriv
  rw [hEq]
  have hSin1 : HasDerivAt Real.sin (Real.cos x) x := Real.hasDerivAt_sin x
  have hTwo : HasDerivAt (fun t : ℝ => 2 * t) (2 * 1) x := (hasDerivAt_id' x).const_mul 2
  have hSin2 : HasDerivAt (fun t : ℝ => Real.sin (2 * t)) (Real.cos (2 * x) * (2 * 1)) x :=
    hTwo.sin
  have hFull := (hSin1.const_mul c0).fun_add (hSin2.const_mul (2 * c4))
  convert hFull using 1
  ring

private lemma hasDerivAt_symanzik_d3 (c0 c4 x : ℝ) :
    HasDerivAt (deriv (deriv (symanzikAction c0 c4)))
      (-(c0 * Real.sin x + 8 * c4 * Real.sin (2 * x))) x := by
  have hEq : deriv (deriv (symanzikAction c0 c4)) =
      fun t : ℝ => c0 * Real.cos t + 4 * c4 * Real.cos (2 * t) := by
    funext t
    exact (hasDerivAt_symanzik_d2 c0 c4 t).deriv
  rw [hEq]
  have hCos1 : HasDerivAt Real.cos (-Real.sin x) x := Real.hasDerivAt_cos x
  have hTwo : HasDerivAt (fun t : ℝ => 2 * t) (2 * 1) x := (hasDerivAt_id' x).const_mul 2
  have hCos2 : HasDerivAt (fun t : ℝ => Real.cos (2 * t)) (-Real.sin (2 * x) * (2 * 1)) x :=
    hTwo.cos
  have hFull := (hCos1.const_mul c0).fun_add (hCos2.const_mul (4 * c4))
  convert hFull using 1
  ring

private lemma hasDerivAt_symanzik_d4 (c0 c4 x : ℝ) :
    HasDerivAt (deriv (deriv (deriv (symanzikAction c0 c4))))
      (-(c0 * Real.cos x + 16 * c4 * Real.cos (2 * x))) x := by
  have hEq : deriv (deriv (deriv (symanzikAction c0 c4))) =
      fun t : ℝ => -(c0 * Real.sin t + 8 * c4 * Real.sin (2 * t)) := by
    funext t
    exact (hasDerivAt_symanzik_d3 c0 c4 t).deriv
  rw [hEq]
  have hSin1 : HasDerivAt Real.sin (Real.cos x) x := Real.hasDerivAt_sin x
  have hTwo : HasDerivAt (fun t : ℝ => 2 * t) (2 * 1) x := (hasDerivAt_id' x).const_mul 2
  have hSin2 : HasDerivAt (fun t : ℝ => Real.sin (2 * t)) (Real.cos (2 * x) * (2 * 1)) x :=
    hTwo.sin
  have hFull := ((hSin1.const_mul c0).fun_add (hSin2.const_mul (8 * c4))).neg
  convert hFull using 1
  ring

private lemma betaEff_pos_iff (N betaF betaA : ℝ) (hN : 1 < N) :
    0 < betaEff N betaF betaA ↔ 0 < (N ^ 2 - 1) * betaF + 2 * N ^ 2 * betaA := by
  have hDen : 0 < N ^ 2 - 1 := by nlinarith
  have hEq : betaEff N betaF betaA = ((N ^ 2 - 1) * betaF + 2 * N ^ 2 * betaA) / (N ^ 2 - 1) := by
    unfold betaEff
    field_simp [hDen.ne']
  rw [hEq, div_pos_iff_of_pos_right hDen]

/-- **Headline Theorem 3:** Exact `SU(2)` mixed fundamental-adjoint single-plaquette action
    derivatives via `HasDerivAt`, establishing the local `U = +I` curvature wall
    `S''(0) = (3 beta_F + 8 beta_A) / 12 = (1 / 4) betaEff 2 beta_F beta_A`, exact center-flip
    boundary `S(2 pi) = 2 beta_F` at `U = -I`, the sharp global non-negativity equivalence
    `S(theta) >= 0` for all `theta` iff `beta_F >= 0` and `3 beta_F + 8 beta_A >= 0`, and the
    explicit center-flip witness `(beta_F = -1, beta_A = 1)` (`S''(0) = 5 / 12 > 0` yet
    `S(2 pi) = -2 < 0`), together with exact `SU(3)` derivatives along `diag(e^(i theta), e^(-i theta), 1)`
    (`S''(0) = (4 beta_F + 9 beta_A) / 6 = (2 / 3) betaEff 3 beta_F beta_A`), global `SU(3)`
    character-disk non-negativity on `u^2 + v^2 <= 1` and exact `Z_3` center value `(3 / 2) beta_F`,
    the general `SU(N)` effective coupling formula `betaEff`, and 1D double-flux cosine tree-level
    Symanzik weight uniqueness `c_0 = 4 / 3, c_4 = -1 / 12`. -/
theorem thm_mixed_fundamental_adjoint_classical_positivity_wall_and_symanzik_bounds :
    ((∀ betaF betaA : ℝ,
        su2MixedAction betaF betaA 0 = 0 ∧
        su2MixedAction betaF betaA (2 * Real.pi) = 2 * betaF ∧
        HasDerivAt (su2MixedAction betaF betaA) 0 0 ∧
        HasDerivAt (deriv (su2MixedAction betaF betaA)) ((3 * betaF + 8 * betaA) / 12) 0 ∧
        deriv (deriv (su2MixedAction betaF betaA)) 0 = (1 / 4) * betaEff 2 betaF betaA ∧
        (0 < deriv (deriv (su2MixedAction betaF betaA)) 0 ↔ 0 < 3 * betaF + 8 * betaA) ∧
        ((∀ theta : ℝ, 0 ≤ su2MixedAction betaF betaA theta) ↔
          (0 ≤ betaF ∧ 0 ≤ 3 * betaF + 8 * betaA))) ∧
      (deriv (deriv (su2MixedAction (-1) 1)) 0 = 5 / 12 ∧
        0 < deriv (deriv (su2MixedAction (-1) 1)) 0 ∧
        su2MixedAction (-1) 1 (2 * Real.pi) = -2 ∧
        su2MixedAction (-1) 1 (2 * Real.pi) < 0)) ∧
    ((∀ betaF betaA : ℝ,
        su3MixedAction betaF betaA 0 = 0 ∧
        HasDerivAt (su3MixedAction betaF betaA) 0 0 ∧
        HasDerivAt (deriv (su3MixedAction betaF betaA)) ((4 * betaF + 9 * betaA) / 6) 0 ∧
        deriv (deriv (su3MixedAction betaF betaA)) 0 = (2 / 3) * betaEff 3 betaF betaA ∧
        (0 < deriv (deriv (su3MixedAction betaF betaA)) 0 ↔ 0 < 4 * betaF + 9 * betaA)) ∧
      (∀ betaF betaA theta : ℝ,
        su3CharacterAction betaF betaA ((1 + 2 * Real.cos theta) / 3) 0 =
          su3MixedAction betaF betaA theta) ∧
      (∀ betaF betaA u v : ℝ,
        su3CharacterAction betaF betaA u v =
          (1 / 8) * (2 * (4 * betaF + 9 * betaA) * (1 - u) +
            (-(9 * betaA)) * ((1 - u) ^ 2 + v ^ 2))) ∧
      (∀ betaF betaA u v : ℝ,
        u ^ 2 + v ^ 2 ≤ 1 →
        ((betaA ≤ 0 ∧ 0 ≤ 4 * betaF + 9 * betaA) ∨ (0 ≤ betaF ∧ 0 ≤ betaA)) →
        0 ≤ su3CharacterAction betaF betaA u v) ∧
      (∀ betaF betaA : ℝ,
        (-1 / 2 : ℝ) ^ 2 + (Real.sqrt 3 / 2) ^ 2 = 1 ∧
        su3CharacterAction betaF betaA (-1 / 2) (Real.sqrt 3 / 2) = (3 / 2) * betaF)) ∧
    ((∀ betaF betaA : ℝ,
        betaEff 2 betaF betaA = betaF + (8 / 3) * betaA ∧
        betaEff 3 betaF betaA = betaF + (9 / 4) * betaA) ∧
      (∀ N betaF betaA : ℝ, 1 < N →
        (0 < betaEff N betaF betaA ↔ 0 < (N ^ 2 - 1) * betaF + 2 * N ^ 2 * betaA))) ∧
    (∀ c0 c4 : ℝ,
      (c0 + 4 * c4 = 1 ∧ c0 + 16 * c4 = 0) ↔ (c0 = 4 / 3 ∧ c4 = -(1 / 12))) ∧
    (symanzikAction (4 / 3) (-(1 / 12)) 0 = 0 ∧
      HasDerivAt (symanzikAction (4 / 3) (-(1 / 12))) 0 0 ∧
      HasDerivAt (deriv (symanzikAction (4 / 3) (-(1 / 12)))) 1 0 ∧
      HasDerivAt (deriv (deriv (symanzikAction (4 / 3) (-(1 / 12))))) 0 0 ∧
      HasDerivAt (deriv (deriv (deriv (symanzikAction (4 / 3) (-(1 / 12)))))) 0 0) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · refine ⟨?_, ?_⟩
    · intro betaF betaA
      have h0 : su2MixedAction betaF betaA 0 = 0 := by
        unfold su2MixedAction
        norm_num
      have hTwoPi : su2MixedAction betaF betaA (2 * Real.pi) = 2 * betaF :=
        su2MixedAction_at_two_pi betaF betaA
      have h1 : HasDerivAt (su2MixedAction betaF betaA) 0 0 := by
        have hRaw := hasDerivAt_su2MixedAction betaF betaA 0
        simpa using hRaw
      have h2 : HasDerivAt (deriv (su2MixedAction betaF betaA)) ((3 * betaF + 8 * betaA) / 12) 0 := by
        have hRaw := hasDerivAt_su2MixedAction_second betaF betaA 0
        convert hRaw using 1
        norm_num
        ring
      have hEff : deriv (deriv (su2MixedAction betaF betaA)) 0 = (1 / 4) * betaEff 2 betaF betaA := by
        rw [h2.deriv]
        unfold betaEff
        ring
      have hWallIff : 0 < deriv (deriv (su2MixedAction betaF betaA)) 0 ↔ 0 < 3 * betaF + 8 * betaA := by
        rw [h2.deriv]
        constructor <;> intro h <;> linarith
      exact ⟨h0, hTwoPi, h1, h2, hEff, hWallIff, su2MixedAction_global_nonneg_iff betaF betaA⟩
    · have h2W : HasDerivAt (deriv (su2MixedAction (-1) 1)) (5 / 12) 0 := by
        have hRaw := hasDerivAt_su2MixedAction_second (-1) 1 0
        convert hRaw using 1
        norm_num
      have hD2 : deriv (deriv (su2MixedAction (-1) 1)) 0 = 5 / 12 := h2W.deriv
      have hPiW : su2MixedAction (-1) 1 (2 * Real.pi) = -2 := by
        rw [su2MixedAction_at_two_pi]
        norm_num
      exact ⟨hD2, by linarith, hPiW, by linarith⟩
  · refine ⟨?_, su3CharacterAction_extends_su3MixedAction, su3CharacterAction_identity,
      su3CharacterAction_global_nonneg, su3CharacterAction_z3_center⟩
    intro betaF betaA
    have h0 : su3MixedAction betaF betaA 0 = 0 := by
      unfold su3MixedAction
      norm_num
    have h1 : HasDerivAt (su3MixedAction betaF betaA) 0 0 := by
      have hRaw := hasDerivAt_su3MixedAction betaF betaA 0
      simpa using hRaw
    have h2 : HasDerivAt (deriv (su3MixedAction betaF betaA)) ((4 * betaF + 9 * betaA) / 6) 0 := by
      have hRaw := hasDerivAt_su3MixedAction_second betaF betaA 0
      convert hRaw using 1
      norm_num
      ring
    have hEff : deriv (deriv (su3MixedAction betaF betaA)) 0 = (2 / 3) * betaEff 3 betaF betaA := by
      rw [h2.deriv]
      unfold betaEff
      ring
    have hWallIff : 0 < deriv (deriv (su3MixedAction betaF betaA)) 0 ↔ 0 < 4 * betaF + 9 * betaA := by
      rw [h2.deriv]
      constructor <;> intro h <;> linarith
    exact ⟨h0, h1, h2, hEff, hWallIff⟩
  · refine ⟨fun betaF betaA => ?_, fun N betaF betaA hN => betaEff_pos_iff N betaF betaA hN⟩
    constructor <;> unfold betaEff <;> ring
  · intro c0 c4
    constructor <;> rintro ⟨hA, hB⟩ <;> exact ⟨by linarith, by linarith⟩
  · refine ⟨?_, ?_, ?_, ?_, ?_⟩
    · unfold symanzikAction
      norm_num
    · have hRaw := hasDerivAt_symanzik_d1 (4 / 3) (-(1 / 12)) 0
      simpa using hRaw
    · have hRaw := hasDerivAt_symanzik_d2 (4 / 3) (-(1 / 12)) 0
      convert hRaw using 1
      norm_num
    · have hRaw := hasDerivAt_symanzik_d3 (4 / 3) (-(1 / 12)) 0
      simpa using hRaw
    · have hRaw := hasDerivAt_symanzik_d4 (4 / 3) (-(1 / 12)) 0
      convert hRaw using 1
      norm_num

end UnquenchedSpin7PfaffianRadial5DChiralAndMixedQ3
end Vibe

end

end
