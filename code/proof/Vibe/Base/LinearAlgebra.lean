module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.Order.GroupWithZero.Basic
public import Mathlib.Algebra.Order.Monoid.Unbundled.Pow
public import Mathlib.Algebra.Order.Ring.Pow
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Basic.Complex.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Shared Linear Algebra, Involution Projectors, Frobenius Norm & Real Power Bounds

Canonical reusable algebra utilities across formal verification modules:
- Exact `4 × 4` determinant expansion `det_fin4_eq_sum` over any `[CommRing R]`,
- Involution chiral projectors `invProjPlus` / `invProjMinus` (`(1 ± G) / 2`) with idempotence,
  orthogonality, completeness, and trace linearity,
- Exact `1 / √2` real and complex constants (`invSqrt2R`, `invSqrt2C`) and squaring identities,
- Complex Frobenius norm squared `frobSqC` with nonnegativity, definiteness, and left/right
  unitary invariance,
- Bernoulli inequalities and real power monotonicity wrappers built directly on Mathlib.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Base
namespace LA

open scoped Matrix

/-! ## Section 1: Exact `4 × 4` Determinant Expansion -/

/-- Exact 24-term Laplace expansion of a `4 × 4` determinant over any commutative ring `R`. -/
-- [helper]
theorem det_fin4_eq_sum {R : Type*} [CommRing R] (M : Matrix (Fin 4) (Fin 4) R) :
    M.det =
      M 0 0 * (M 1 1 * (M 2 2 * M 3 3 - M 2 3 * M 3 2) - M 1 2 * (M 2 1 * M 3 3 - M 2 3 * M 3 1) +
        M 1 3 * (M 2 1 * M 3 2 - M 2 2 * M 3 1)) -
      M 0 1 * (M 1 0 * (M 2 2 * M 3 3 - M 2 3 * M 3 2) - M 1 2 * (M 2 0 * M 3 3 - M 2 3 * M 3 0) +
        M 1 3 * (M 2 0 * M 3 2 - M 2 2 * M 3 0)) +
      M 0 2 * (M 1 0 * (M 2 1 * M 3 3 - M 2 3 * M 3 1) - M 1 1 * (M 2 0 * M 3 3 - M 2 3 * M 3 0) +
        M 1 3 * (M 2 0 * M 3 1 - M 2 1 * M 3 0)) -
      M 0 3 * (M 1 0 * (M 2 1 * M 3 2 - M 2 2 * M 3 1) - M 1 1 * (M 2 0 * M 3 2 - M 2 2 * M 3 0) +
        M 1 2 * (M 2 0 * M 3 1 - M 2 1 * M 3 0)) := by
  rw [Matrix.det_succ_row_zero, Fin.sum_univ_four]
  simp only [Matrix.submatrix_apply, Matrix.det_fin_three, Fin.succ_zero_eq_one,
    Fin.succ_one_eq_two, Fin.val_zero, Fin.val_one, Fin.val_two, pow_zero, pow_one,
    Fin.succAbove]
  norm_num
  ring

/-! ## Section 2: Involution Chiral Projectors & Trace Linearity -/

/-- Positive chiral projector `P_+ = (1 / 2) • (1 + G)` associated with an involution `G`. -/
noncomputable def invProjPlus {n : ℕ} (G : Matrix (Fin n) (Fin n) ℂ) :
    Matrix (Fin n) (Fin n) ℂ :=
  (1 / 2 : ℂ) • ((1 : Matrix (Fin n) (Fin n) ℂ) + G)

/-- Negative chiral projector `P_- = (1 / 2) • (1 - G)` associated with an involution `G`. -/
noncomputable def invProjMinus {n : ℕ} (G : Matrix (Fin n) (Fin n) ℂ) :
    Matrix (Fin n) (Fin n) ℂ :=
  (1 / 2 : ℂ) • ((1 : Matrix (Fin n) (Fin n) ℂ) - G)

/-- Idempotence `P_+^2 = P_+` whenever `G^2 = 1`. -/
-- [helper]
theorem invProjPlus_sq {n : ℕ} (G : Matrix (Fin n) (Fin n) ℂ) (hSq : G * G = 1) :
    invProjPlus G * invProjPlus G = invProjPlus G := by
  unfold invProjPlus
  rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul]
  have hExp : ((1 : Matrix (Fin n) (Fin n) ℂ) + G) * (1 + G) = (2 : ℂ) • (1 + G) := by
    rw [mul_add, Matrix.mul_one, add_mul, Matrix.one_mul, hSq]
    ext i j
    simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul]
    ring
  rw [hExp, smul_smul]
  congr 1
  norm_num

/-- Idempotence `P_-^2 = P_-` whenever `G^2 = 1`. -/
-- [helper]
theorem invProjMinus_sq {n : ℕ} (G : Matrix (Fin n) (Fin n) ℂ) (hSq : G * G = 1) :
    invProjMinus G * invProjMinus G = invProjMinus G := by
  unfold invProjMinus
  rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul]
  have hExp : ((1 : Matrix (Fin n) (Fin n) ℂ) - G) * (1 - G) = (2 : ℂ) • (1 - G) := by
    rw [mul_sub, Matrix.mul_one, sub_mul, Matrix.one_mul, hSq]
    ext i j
    simp only [Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
    ring
  rw [hExp, smul_smul]
  congr 1
  norm_num

/-- Orthogonality `P_+ * P_- = 0` whenever `G^2 = 1`. -/
-- [helper]
theorem invProj_orth {n : ℕ} (G : Matrix (Fin n) (Fin n) ℂ) (hSq : G * G = 1) :
    invProjPlus G * invProjMinus G = 0 := by
  unfold invProjPlus invProjMinus
  rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul]
  have hExp : ((1 : Matrix (Fin n) (Fin n) ℂ) + G) * (1 - G) = 0 := by
    rw [mul_sub, Matrix.mul_one, add_mul, Matrix.one_mul, hSq]
    ext i j
    simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.zero_apply]
    ring
  rw [hExp, smul_zero]

/-- Completeness `P_+ + P_- = 1` for every square complex matrix `G`. -/
-- [helper]
theorem invProj_sum {n : ℕ} (G : Matrix (Fin n) (Fin n) ℂ) :
    invProjPlus G + invProjMinus G = 1 := by
  unfold invProjPlus invProjMinus
  ext i j
  simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
  ring

/-- Scalar linearity of the matrix trace `Tr(c • A) = c * Tr(A)`. -/
-- [helper]
theorem trace_smul {n : ℕ} (c : ℂ) (A : Matrix (Fin n) (Fin n) ℂ) :
    Matrix.trace (c • A) = c * Matrix.trace A := by
  unfold Matrix.trace Matrix.diag
  simp only [Matrix.smul_apply, smul_eq_mul, Finset.mul_sum]

/-! ## Section 3: Exact Real & Complex `1 / √2` Constants -/

/-- Exact real constant `1 / √2`. -/
noncomputable def invSqrt2R : ℝ :=
  1 / Real.sqrt 2

/-- Exact complex constant `((1 / √2 : ℝ) : ℂ)`. -/
noncomputable def invSqrt2C : ℂ :=
  ((1 / Real.sqrt 2 : ℝ) : ℂ)

/-- Exact squaring product `(1 / √2) * (1 / √2) = 1 / 2` over `ℝ`. -/
-- [helper]
theorem invSqrt2R_mul_self : invSqrt2R * invSqrt2R = 1 / 2 := by
  unfold invSqrt2R
  have hSq : Real.sqrt 2 * Real.sqrt 2 = 2 := Real.mul_self_sqrt (by norm_num)
  have hPos : (0 : ℝ) < Real.sqrt 2 := Real.sqrt_pos.mpr (by norm_num)
  have h1 : (1 / Real.sqrt 2 : ℝ) * Real.sqrt 2 = 1 := div_mul_cancel₀ 1 (ne_of_gt hPos)
  have h2 : (1 / Real.sqrt 2 : ℝ) * (1 / Real.sqrt 2 : ℝ) * 2 = 1 := by
    calc (1 / Real.sqrt 2 : ℝ) * (1 / Real.sqrt 2) * 2
        = (1 / Real.sqrt 2) * (1 / Real.sqrt 2) * (Real.sqrt 2 * Real.sqrt 2) := by
            congr 1
            exact hSq.symm
      _ = ((1 / Real.sqrt 2) * Real.sqrt 2) * ((1 / Real.sqrt 2) * Real.sqrt 2) := by ring
      _ = 1 * 1 := by rw [h1]
      _ = 1 := by ring
  linarith

/-- Exact square `(1 / √2)^2 = 1 / 2` over `ℝ`. -/
-- [helper]
theorem invSqrt2R_sq : invSqrt2R ^ 2 = 1 / 2 := by
  rw [sq, invSqrt2R_mul_self]

/-- Exact fourth power `(1 / √2)^4 = 1 / 4` over `ℝ`. -/
-- [helper]
theorem invSqrt2R_pow4 : invSqrt2R ^ 4 = 1 / 4 := by
  calc invSqrt2R ^ 4 = (invSqrt2R ^ 2) ^ 2 := by ring
    _ = (1 / 2 : ℝ) ^ 2 := by rw [invSqrt2R_sq]
    _ = 1 / 4 := by norm_num

/-- Reality of `invSqrt2C` under complex conjugation. -/
-- [helper]
theorem star_invSqrt2C : star invSqrt2C = invSqrt2C := by
  unfold invSqrt2C
  rw [Complex.star_def, Complex.conj_ofReal]

/-- Exact squaring product `invSqrt2C * invSqrt2C = 1 / 2` over `ℂ`. -/
-- [helper]
theorem invSqrt2C_mul_self : invSqrt2C * invSqrt2C = (1 / 2 : ℂ) := by
  unfold invSqrt2C
  rw [← Complex.ofReal_mul]
  change ((invSqrt2R * invSqrt2R : ℝ) : ℂ) = (1 / 2 : ℂ)
  rw [invSqrt2R_mul_self]
  simp only [Complex.ofReal_div, Complex.ofReal_one, Complex.ofReal_ofNat]

/-! ## Section 4: Complex Frobenius Norm Squared & Unitary Invariance -/

/-- Squared Frobenius norm `‖A‖_F^2 = ∑_{i, j} ((A i j).re^2 + (A i j).im^2)` of an `n × n`
    complex matrix. -/
noncomputable def frobSqC {n : ℕ} (A : Matrix (Fin n) (Fin n) ℂ) : ℝ :=
  ∑ i : Fin n, ∑ j : Fin n, ((A i j).re ^ 2 + (A i j).im ^ 2)

private theorem re_sq_add_im_sq_eq_normSq (z : ℂ) :
    z.re ^ 2 + z.im ^ 2 = Complex.normSq z := by
  rw [Complex.normSq_apply]
  ring

private theorem sum_eq_zero_of_nonneg {ι : Type*} [Fintype ι] (f : ι → ℝ)
    (hf : ∀ i : ι, 0 ≤ f i) (hSum : ∑ i : ι, f i = 0) : ∀ i : ι, f i = 0 := by
  intro i
  have hLe : f i ≤ ∑ j : ι, f j :=
    Finset.single_le_sum (fun j _ => hf j) (Finset.mem_univ i)
  have hGe : 0 ≤ f i := hf i
  linarith

private theorem trace_conjTranspose_mul_self_eq_frobSqC {n : ℕ} (A : Matrix (Fin n) (Fin n) ℂ) :
    (Aᴴ * A).trace = (frobSqC A : ℂ) := by
  unfold Matrix.trace Matrix.diag frobSqC
  rw [Complex.ofReal_sum]
  calc ∑ j : Fin n, (Aᴴ * A) j j
      = ∑ j : Fin n, ∑ i : Fin n, star (A i j) * A i j := by
          refine Finset.sum_congr rfl fun j _ => ?_
          rw [Matrix.mul_apply]
          refine Finset.sum_congr rfl fun i _ => ?_
          rw [Matrix.conjTranspose_apply]
    _ = ∑ i : Fin n, ∑ j : Fin n, star (A i j) * A i j := Finset.sum_comm
    _ = ∑ i : Fin n, ((∑ j : Fin n, ((A i j).re ^ 2 + (A i j).im ^ 2) : ℝ) : ℂ) := by
          refine Finset.sum_congr rfl fun i _ => ?_
          rw [Complex.ofReal_sum]
          refine Finset.sum_congr rfl fun j _ => ?_
          rw [re_sq_add_im_sq_eq_normSq, Complex.star_def, ← Complex.normSq_eq_conj_mul_self]

/-- The zero matrix has zero squared Frobenius norm. -/
-- [helper]
theorem frobSqC_zero {n : ℕ} : frobSqC (0 : Matrix (Fin n) (Fin n) ℂ) = 0 := by
  unfold frobSqC
  simp_rw [re_sq_add_im_sq_eq_normSq]
  simp only [Matrix.zero_apply, Complex.normSq_zero, Finset.sum_const_zero]

/-- Squared Frobenius norm is always nonnegative. -/
-- [helper]
theorem frobSqC_nonneg {n : ℕ} (A : Matrix (Fin n) (Fin n) ℂ) : 0 ≤ frobSqC A :=
  Finset.sum_nonneg fun i _ => Finset.sum_nonneg fun j _ =>
    add_nonneg (sq_nonneg (A i j).re) (sq_nonneg (A i j).im)

/-- Definiteness of the squared Frobenius norm: `frobSqC A = 0 ↔ A = 0`. -/
-- [helper]
theorem frobSqC_eq_zero_iff {n : ℕ} (A : Matrix (Fin n) (Fin n) ℂ) :
    frobSqC A = 0 ↔ A = 0 := by
  constructor
  · intro h0
    have hRow : ∀ i : Fin n, ∑ j : Fin n, ((A i j).re ^ 2 + (A i j).im ^ 2) = 0 :=
      sum_eq_zero_of_nonneg (fun i => ∑ j : Fin n, ((A i j).re ^ 2 + (A i j).im ^ 2))
        (fun i => Finset.sum_nonneg fun j _ =>
          add_nonneg (sq_nonneg (A i j).re) (sq_nonneg (A i j).im)) h0
    ext i j
    have hEntry : (A i j).re ^ 2 + (A i j).im ^ 2 = 0 :=
      sum_eq_zero_of_nonneg (fun k => (A i k).re ^ 2 + (A i k).im ^ 2)
        (fun k => add_nonneg (sq_nonneg (A i k).re) (sq_nonneg (A i k).im)) (hRow i) j
    rw [re_sq_add_im_sq_eq_normSq] at hEntry
    exact Complex.normSq_eq_zero.mp hEntry
  · intro h0
    rw [h0]
    exact frobSqC_zero

/-- Left unitary invariance of the squared Frobenius norm. -/
-- [helper]
theorem frobSqC_mul_left_unitary {n : ℕ} (U A : Matrix (Fin n) (Fin n) ℂ)
    (hU : Uᴴ * U = 1) : frobSqC (U * A) = frobSqC A := by
  have hC : ((frobSqC (U * A) : ℝ) : ℂ) = ((frobSqC A : ℝ) : ℂ) := by
    rw [← trace_conjTranspose_mul_self_eq_frobSqC, ← trace_conjTranspose_mul_self_eq_frobSqC,
      Matrix.conjTranspose_mul]
    have hProd : Aᴴ * Uᴴ * (U * A) = Aᴴ * A := by
      calc Aᴴ * Uᴴ * (U * A)
          = Aᴴ * ((Uᴴ * U) * A) := by simp only [Matrix.mul_assoc]
        _ = Aᴴ * (1 * A) := by rw [hU]
        _ = Aᴴ * A := by rw [Matrix.one_mul]
    rw [hProd]
  have hRe := congrArg Complex.re hC
  simpa only [Complex.ofReal_re] using hRe

/-- Right unitary invariance of the squared Frobenius norm. -/
-- [helper]
theorem frobSqC_mul_right_unitary {n : ℕ} (A U : Matrix (Fin n) (Fin n) ℂ)
    (hU : U * Uᴴ = 1) : frobSqC (A * U) = frobSqC A := by
  have hC : ((frobSqC (A * U) : ℝ) : ℂ) = ((frobSqC A : ℝ) : ℂ) := by
    rw [← trace_conjTranspose_mul_self_eq_frobSqC, ← trace_conjTranspose_mul_self_eq_frobSqC,
      Matrix.conjTranspose_mul]
    calc (Uᴴ * Aᴴ * (A * U)).trace
        = (Uᴴ * (Aᴴ * A * U)).trace := by simp only [Matrix.mul_assoc]
      _ = ((Aᴴ * A * U) * Uᴴ).trace := Matrix.trace_mul_comm _ _
      _ = (Aᴴ * A * (U * Uᴴ)).trace := by simp only [Matrix.mul_assoc]
      _ = (Aᴴ * A * 1).trace := by rw [hU]
      _ = (Aᴴ * A).trace := by rw [Matrix.mul_one]
  have hRe := congrArg Complex.re hC
  simpa only [Complex.ofReal_re] using hRe

/-! ## Section 5: Bernoulli Inequalities & Real Power Monotonicity Wrappers -/

/-- Additive Bernoulli inequality `1 + n * t ≤ (1 + t)^n` for `-2 ≤ t`. -/
-- [helper]
theorem bernoulli_add_real (t : ℝ) (ht : -2 ≤ t) (n : ℕ) :
    1 + (n : ℝ) * t ≤ (1 + t) ^ n :=
  one_add_mul_le_pow ht n

/-- Subtractive Bernoulli inequality `1 - n * p ≤ (1 - p)^n` for `p ≤ 1`. -/
-- [helper]
theorem bernoulli_sub_real (p : ℝ) (hp : p ≤ 1) (n : ℕ) :
    1 - (n : ℝ) * p ≤ (1 - p) ^ n := by
  have h := one_add_mul_le_pow (by linarith : (-2 : ℝ) ≤ -p) n
  have h1 : 1 + (n : ℝ) * (-p) = 1 - (n : ℝ) * p := by ring
  have h2 : 1 + (-p) = 1 - p := by ring
  rwa [h1, h2] at h

/-- Strict power contraction `x^n < 1` for `0 ≤ x < 1` and `n ≠ 0`. -/
-- [helper]
theorem pow_lt_one_real {x : ℝ} (hx0 : 0 ≤ x) (hx1 : x < 1) {n : ℕ} (hn : n ≠ 0) :
    x ^ n < 1 :=
  pow_lt_one₀ hx0 hx1 hn

/-- Strict exponent antitonicity `x^n < x^m` for `0 < x < 1` and `m < n`. -/
-- [helper]
theorem pow_lt_pow_of_lt_one_real {x : ℝ} (hx0 : 0 < x) (hx1 : x < 1) {m n : ℕ}
    (hmn : m < n) : x ^ n < x ^ m :=
  pow_lt_pow_right_of_lt_one₀ hx0 hx1 hmn

/-- Weak exponent antitonicity `q^n ≤ q^m` for `0 ≤ q ≤ 1` and `m ≤ n`. -/
-- [helper]
theorem pow_antitone_exp_real {q : ℝ} (hq0 : 0 ≤ q) (hq1 : q ≤ 1) {m n : ℕ}
    (hmn : m ≤ n) : q ^ n ≤ q ^ m :=
  pow_le_pow_of_le_one hq0 hq1 hmn

/-- Weak base monotonicity `x^n ≤ y^n` for `0 ≤ x ≤ y`. -/
-- [helper]
theorem pow_mono_base_real {x y : ℝ} (hx : 0 ≤ x) (hxy : x ≤ y) (n : ℕ) :
    x ^ n ≤ y ^ n :=
  pow_le_pow_left₀ hx hxy n

/-- Strict base monotonicity `x^n < y^n` for `0 ≤ x < y` and `n ≠ 0`. -/
-- [helper]
theorem pow_lt_pow_of_lt_real {x y : ℝ} (hx : 0 ≤ x) (hxy : x < y) {n : ℕ} (hn : n ≠ 0) :
    x ^ n < y ^ n :=
  pow_lt_pow_left₀ hxy hx hn

/-- Exact inverse-power product identity `(1 / q)^n * q^n = 1` for `q ≠ 0`. -/
-- [helper]
theorem inv_mul_pow_real (q : ℝ) (hq : q ≠ 0) (n : ℕ) :
    (1 / q) ^ n * q ^ n = 1 := by
  rw [← mul_pow, one_div_mul_cancel hq, one_pow]

end LA
end Base
end Vibe
