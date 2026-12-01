module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Calculus.MeanValue
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Arctan
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Bounds
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fintype.BigOperators

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Analysis.SpecialFunctions.Trigonometric.ArctanDeriv
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Deriv
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Shared Real Analysis, Calculus, Trigonometric & Phase Base Module

Canonical reusable analytic utilities across formal verification modules:
- Mean-value nonnegativity from derivative bounds on `[0, x]` and `[0, ∞)`,
- Exact 4th-order cosine Taylor envelope `0 ≤ (1 - cos x) - (x^2 / 2 - x^4 / 24) ≤ x^6 / 720`,
- Half-angle, Jordan coercivity, `sin(π / 18)`, arctan cubic, and scalar Cayley unitarity bounds,
- Complex unit-circle phase algebra `phaseC θ = exp(i θ)` and conjugation / norm identities,
- Square-root, fourth-power, exponential, logarithmic, Archimedean, geometric-sum, and
  logarithmic-radius helpers.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Base
namespace RealAnalysis

/-! ## Section 1: Mean-Value Monotonicity, Cosine Taylor, Trig & Arctan Bounds -/

/-- If `0 ≤ x`, `0 ≤ f 0`, `f` has derivative `f' t` for every `t`, and `0 ≤ f' t` on `[0, x]`,
    then `0 ≤ f x`. -/
-- [helper]
theorem nonneg_of_hasDerivAt_nonneg (f f' : ℝ → ℝ) (x : ℝ) (hx : 0 ≤ x) (hf0 : 0 ≤ f 0)
    (hD : ∀ t : ℝ, HasDerivAt f (f' t) t) (hPos : ∀ t : ℝ, 0 ≤ t → t ≤ x → 0 ≤ f' t) :
    0 ≤ f x :=
  image_le_of_deriv_right_le_deriv_boundary
    (f := fun _ : ℝ => (0 : ℝ)) (f' := fun _ : ℝ => (0 : ℝ))
    (B := f) (B' := f') (a := 0) (b := x)
    (fun t _ => (hasDerivAt_const t (0 : ℝ)).continuousAt.continuousWithinAt)
    (fun t _ => (hasDerivAt_const t (0 : ℝ)).hasDerivWithinAt)
    hf0
    (fun t _ => (hD t).continuousAt.continuousWithinAt)
    (fun t _ => (hD t).hasDerivWithinAt)
    (fun t ht => hPos t ht.1 (le_of_lt ht.2))
    ⟨hx, le_rfl⟩

/-- Global-ray specialization of `nonneg_of_hasDerivAt_nonneg`: if `f 0 = 0`, `f` has derivative
    `f' t` everywhere, and `0 ≤ f' t` for all `0 ≤ t`, then `0 ≤ f x` for all `0 ≤ x`. -/
-- [helper]
theorem nonneg_of_hasDerivAt_nonneg_global (f f' : ℝ → ℝ) (hf0 : f 0 = 0)
    (hD : ∀ t : ℝ, HasDerivAt f (f' t) t) (hPos : ∀ t : ℝ, 0 ≤ t → 0 ≤ f' t) :
    ∀ x : ℝ, 0 ≤ x → 0 ≤ f x :=
  fun x hx => nonneg_of_hasDerivAt_nonneg f f' x hx (by rw [hf0]) hD (fun t ht _ => hPos t ht)

/-- Global 4th-order Taylor remainder envelope for `1 - cos x`:
    `0 ≤ (1 - cos x) - (x^2 / 2 - x^4 / 24) ≤ x^6 / 720` for all `x : ℝ`. -/
-- [helper]
theorem one_sub_cos_taylor4_bounds (x : ℝ) :
    0 ≤ (1 - Real.cos x) - (x ^ 2 / 2 - x ^ 4 / 24) ∧
    (1 - Real.cos x) - (x ^ 2 / 2 - x ^ 4 / 24) ≤ x ^ 6 / 720 := by
  have hCosLe1 : ∀ t : ℝ, Real.cos t ≤ 1 := fun t => by
    have h := Real.sin_sq_add_cos_sq t
    nlinarith [sq_nonneg (Real.sin t)]
  have hg1 : ∀ t : ℝ, 0 ≤ t → 0 ≤ t - Real.sin t :=
    nonneg_of_hasDerivAt_nonneg_global
      (fun t => t - Real.sin t) (fun t => 1 - Real.cos t) (by simp)
      (fun t => (hasDerivAt_id t).sub (Real.hasDerivAt_sin t))
      (fun t _ => by linarith [hCosLe1 t])
  have hg2 : ∀ t : ℝ, 0 ≤ t → 0 ≤ t ^ 2 / 2 - (1 - Real.cos t) :=
    nonneg_of_hasDerivAt_nonneg_global
      (fun t => t ^ 2 / 2 - (1 - Real.cos t)) (fun t => t - Real.sin t) (by simp)
      (fun t => by
        have h := ((hasDerivAt_pow 2 t).div_const 2).sub
          ((hasDerivAt_const t (1 : ℝ)).sub (Real.hasDerivAt_cos t))
        refine h.congr_deriv ?_
        simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one]; ring)
      hg1
  have hg3 : ∀ t : ℝ, 0 ≤ t → 0 ≤ Real.sin t - t + t ^ 3 / 6 :=
    nonneg_of_hasDerivAt_nonneg_global
      (fun t => Real.sin t - t + t ^ 3 / 6) (fun t => t ^ 2 / 2 - (1 - Real.cos t)) (by simp)
      (fun t => by
        have h := ((Real.hasDerivAt_sin t).sub (hasDerivAt_id t)).add
          ((hasDerivAt_pow 3 t).div_const 6)
        refine h.congr_deriv ?_
        simp only [Nat.cast_ofNat, Nat.reduceSub]; ring)
      hg2
  have hg4 : ∀ t : ℝ, 0 ≤ t → 0 ≤ (1 - Real.cos t) - (t ^ 2 / 2 - t ^ 4 / 24) :=
    nonneg_of_hasDerivAt_nonneg_global
      (fun t => (1 - Real.cos t) - (t ^ 2 / 2 - t ^ 4 / 24))
      (fun t => Real.sin t - t + t ^ 3 / 6) (by simp)
      (fun t => by
        have h := ((hasDerivAt_const t (1 : ℝ)).sub (Real.hasDerivAt_cos t)).sub
          (((hasDerivAt_pow 2 t).div_const 2).sub ((hasDerivAt_pow 4 t).div_const 24))
        refine h.congr_deriv ?_
        simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one]; ring)
      hg3
  have hg5 : ∀ t : ℝ, 0 ≤ t → 0 ≤ t - t ^ 3 / 6 + t ^ 5 / 120 - Real.sin t :=
    nonneg_of_hasDerivAt_nonneg_global
      (fun t => t - t ^ 3 / 6 + t ^ 5 / 120 - Real.sin t)
      (fun t => (1 - Real.cos t) - (t ^ 2 / 2 - t ^ 4 / 24)) (by simp)
      (fun t => by
        have h := (((hasDerivAt_id t).sub ((hasDerivAt_pow 3 t).div_const 6)).add
          ((hasDerivAt_pow 5 t).div_const 120)).sub (Real.hasDerivAt_sin t)
        refine h.congr_deriv ?_
        simp only [Nat.cast_ofNat, Nat.reduceSub]; ring)
      hg4
  have hg6 : ∀ t : ℝ, 0 ≤ t → 0 ≤ (t ^ 2 / 2 - t ^ 4 / 24 + t ^ 6 / 720) - (1 - Real.cos t) :=
    nonneg_of_hasDerivAt_nonneg_global
      (fun t => (t ^ 2 / 2 - t ^ 4 / 24 + t ^ 6 / 720) - (1 - Real.cos t))
      (fun t => t - t ^ 3 / 6 + t ^ 5 / 120 - Real.sin t) (by simp)
      (fun t => by
        have h := ((((hasDerivAt_pow 2 t).div_const 2).sub ((hasDerivAt_pow 4 t).div_const 24)).add
          ((hasDerivAt_pow 6 t).div_const 720)).sub
          ((hasDerivAt_const t (1 : ℝ)).sub (Real.hasDerivAt_cos t))
        refine h.congr_deriv ?_
        simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one]; ring)
      hg5
  rcases le_total 0 x with hx | hx
  · exact ⟨hg4 x hx, by linarith [hg6 x hx]⟩
  · have hnx : 0 ≤ -x := by linarith
    have h4 := hg4 (-x) hnx
    have h6 := hg6 (-x) hnx
    have h2 : (-x) ^ 2 = x ^ 2 := by ring
    have h4p : (-x) ^ 4 = x ^ 4 := by ring
    have h6p : (-x) ^ 6 = x ^ 6 := by ring
    rw [Real.cos_neg, h2, h4p] at h4
    rw [Real.cos_neg, h2, h4p, h6p] at h6
    exact ⟨by linarith, by linarith⟩

/-- Half-angle sine-squared identity `1 - cos x = 2 * sin(x / 2)^2`. -/
-- [helper]
theorem two_sin_sq_half (x : ℝ) : 1 - Real.cos x = 2 * (Real.sin (x / 2)) ^ 2 := by
  have h := Real.cos_two_mul' (x / 2)
  rw [show 2 * (x / 2) = x by ring] at h
  have hsc := Real.sin_sq_add_cos_sq (x / 2)
  linarith

/-- Sum-to-product half-angle identity
    `sin((a + b) / 2)^2 + sin((a - b) / 2)^2 = 1 - cos a * cos b`. -/
-- [helper]
theorem sin_sq_half_add_sub (a b : ℝ) :
    (Real.sin ((a + b) / 2)) ^ 2 + (Real.sin ((a - b) / 2)) ^ 2 = 1 - Real.cos a * Real.cos b := by
  have h1 := two_sin_sq_half (a + b)
  have h2 := two_sin_sq_half (a - b)
  have hc1 := Real.cos_add a b
  have hc2 := Real.cos_sub a b
  linarith

/-- Jordan quadratic lower bound `(2 / π^2) * x^2 ≤ 1 - cos x` for all `|x| ≤ π`. -/
-- [helper]
theorem one_sub_cos_ge_jordan (x : ℝ) (hx : |x| ≤ Real.pi) :
    (2 / Real.pi ^ 2) * x ^ 2 ≤ 1 - Real.cos x := by
  have hAbsHalf : |x / 2| ≤ Real.pi / 2 := by
    rw [abs_le] at hx ⊢
    constructor <;> linarith
  have hJ := Real.mul_abs_le_abs_sin hAbsHalf
  have hLhsNonneg : 0 ≤ 2 / Real.pi * |x / 2| :=
    mul_nonneg (div_nonneg (by norm_num) (le_of_lt Real.pi_pos)) (abs_nonneg _)
  have hSq : (2 / Real.pi * |x / 2|) ^ 2 ≤ |Real.sin (x / 2)| ^ 2 := by
    nlinarith
  rw [mul_pow, sq_abs, sq_abs] at hSq
  have hHalf := two_sin_sq_half x
  have hAlg : (2 / Real.pi ^ 2) * x ^ 2 = 2 * ((2 / Real.pi) ^ 2 * (x / 2) ^ 2) := by
    rw [div_pow, div_pow]
    ring
  linarith

/-- Periodicity `cos(x + 2 π) = cos x`. -/
-- [helper]
theorem cos_add_two_pi (x : ℝ) : Real.cos (x + 2 * Real.pi) = Real.cos x := by
  have h : x + 2 * Real.pi = (x + Real.pi) + Real.pi := by ring
  rw [h, Real.cos_add_pi, Real.cos_add_pi]
  ring

/-- Certified rational bracket `17 / 100 < sin(π / 18) < 18 / 100`. -/
-- [helper]
theorem sin_pi_div_18_bounds :
    (17 : ℝ) / 100 < Real.sin (Real.pi / 18) ∧ Real.sin (Real.pi / 18) < (18 : ℝ) / 100 := by
  have hpiGt : 3.14 < Real.pi := Real.pi_gt_d2
  have hpiLt : Real.pi < 3.15 := Real.pi_lt_d2
  have hPos : 0 < Real.pi / 18 := by linarith
  have hUp : Real.sin (Real.pi / 18) < Real.pi / 18 := Real.sin_lt hPos
  have hLo : Real.pi / 18 - (Real.pi / 18) ^ 3 / 6 < Real.sin (Real.pi / 18) :=
    Real.sin_gt_sub_cube hPos
  have hXlt : Real.pi / 18 < 7 / 40 := by linarith
  have hSq : (Real.pi / 18) ^ 2 < (7 / 40 : ℝ) ^ 2 := by nlinarith
  have hCube : (Real.pi / 18) ^ 3 < (7 / 40 : ℝ) ^ 3 := by
    have h1 : (Real.pi / 18) ^ 2 * (Real.pi / 18) < (7 / 40 : ℝ) ^ 2 * (Real.pi / 18) :=
      mul_lt_mul_of_pos_right hSq hPos
    have h2 : (7 / 40 : ℝ) ^ 2 * (Real.pi / 18) < (7 / 40 : ℝ) ^ 2 * (7 / 40) :=
      mul_lt_mul_of_pos_left hXlt (by norm_num)
    linarith [show (Real.pi / 18) ^ 3 = (Real.pi / 18) ^ 2 * (Real.pi / 18) by ring,
      show (7 / 40 : ℝ) ^ 3 = (7 / 40 : ℝ) ^ 2 * (7 / 40) by ring]
  exact ⟨by linarith, by linarith⟩

/-- Cubic upper and nonnegativity envelope `0 ≤ x - arctan x ≤ x^3 / 3` for all `0 ≤ x`. -/
-- [helper]
theorem arctan_cubic_bounds (x : ℝ) (hx : 0 ≤ x) :
    0 ≤ x - Real.arctan x ∧ x - Real.arctan x ≤ x ^ 3 / 3 := by
  have hLo : 0 ≤ x - Real.arctan x :=
    nonneg_of_hasDerivAt_nonneg_global
      (fun t => t - Real.arctan t) (fun t => 1 - 1 / (1 + t ^ 2))
      (by simp)
      (fun t => (hasDerivAt_id t).sub (Real.hasDerivAt_arctan t))
      (fun t _ => by
        have hpos : (0 : ℝ) < 1 + t ^ 2 := by positivity
        rw [sub_nonneg, div_le_one hpos]
        linarith [sq_nonneg t])
      x hx
  have hHi : 0 ≤ x ^ 3 / 3 - (x - Real.arctan x) :=
    nonneg_of_hasDerivAt_nonneg_global
      (fun t => t ^ 3 / 3 - (t - Real.arctan t))
      (fun t => t ^ 2 - (1 - 1 / (1 + t ^ 2)))
      (by simp)
      (fun t => by
        have h := ((hasDerivAt_pow 3 t).div_const 3).sub
          ((hasDerivAt_id t).sub (Real.hasDerivAt_arctan t))
        refine h.congr_deriv ?_
        simp only [Nat.cast_ofNat, Nat.reduceSub]; ring)
      (fun t _ => by
        have hpos : (0 : ℝ) < 1 + t ^ 2 := by positivity
        have hEq : t ^ 2 - (1 - 1 / (1 + t ^ 2)) = t ^ 4 / (1 + t ^ 2) := by
          field_simp [ne_of_gt hpos]; ring
        rw [hEq]
        positivity)
      x hx
  exact ⟨hLo, by linarith⟩

/-- Sharp unit-interval cubic lower bound `x^3 / 6 ≤ x - arctan x` for `0 ≤ x ≤ 1`. -/
-- [helper]
theorem arctan_cubic_lower_unit (x : ℝ) (hx0 : 0 ≤ x) (hx1 : x ≤ 1) :
    x ^ 3 / 6 ≤ x - Real.arctan x := by
  have hDiff : ∀ t : ℝ, HasDerivAt (fun s => (s - Real.arctan s) - s ^ 3 / 6)
      (1 - 1 / (1 + t ^ 2) - t ^ 2 / 2) t := by
    intro t
    have h := ((hasDerivAt_id t).sub (Real.hasDerivAt_arctan t)).sub
      ((hasDerivAt_pow 3 t).div_const 6)
    refine h.congr_deriv ?_
    simp only [Nat.cast_ofNat, Nat.reduceSub]; ring
  have hRes : 0 ≤ (x - Real.arctan x) - x ^ 3 / 6 :=
    nonneg_of_hasDerivAt_nonneg
      (fun s => (s - Real.arctan s) - s ^ 3 / 6)
      (fun s => 1 - 1 / (1 + s ^ 2) - s ^ 2 / 2)
      x hx0 (by simp) hDiff
      (fun t ht0 htx => by
        have ht1 : t ≤ 1 := le_trans htx hx1
        have hpos : (0 : ℝ) < 1 + t ^ 2 := by positivity
        have hEq : 1 - 1 / (1 + t ^ 2) - t ^ 2 / 2 =
            t ^ 2 * (1 - t ^ 2) / (2 * (1 + t ^ 2)) := by
          field_simp [ne_of_gt hpos]; ring
        rw [hEq]
        have h1mt : 0 ≤ 1 - t ^ 2 := by nlinarith
        positivity)
  linarith

/-- Denominator nonvanishing and exact unitarity of the scalar Cayley transform
    `(1 - i x) / (1 + i x)` for every real `x`. -/
-- [helper]
theorem cayley_unitary_scalar (x : ℝ) :
    ((1 : ℂ) + (x : ℂ) * Complex.I) ≠ 0 ∧
    (((1 : ℂ) - (x : ℂ) * Complex.I) / ((1 : ℂ) + (x : ℂ) * Complex.I)) *
      starRingEnd ℂ (((1 : ℂ) - (x : ℂ) * Complex.I) / ((1 : ℂ) + (x : ℂ) * Complex.I)) = 1 := by
  have hDen : (1 : ℂ) + (x : ℂ) * Complex.I ≠ 0 := by
    intro h
    have hre := congrArg Complex.re h
    simp at hre
  have hNum : (1 : ℂ) - (x : ℂ) * Complex.I ≠ 0 := by
    intro h
    have hre := congrArg Complex.re h
    simp at hre
  refine ⟨hDen, ?_⟩
  have hConj : starRingEnd ℂ (((1 : ℂ) - (x : ℂ) * Complex.I) / ((1 : ℂ) + (x : ℂ) * Complex.I)) =
      ((1 : ℂ) + (x : ℂ) * Complex.I) / ((1 : ℂ) - (x : ℂ) * Complex.I) := by
    simp only [map_div₀, map_sub, map_add, map_mul, map_one, Complex.conj_ofReal, Complex.conj_I]
    ring
  rw [hConj]
  field_simp [hDen, hNum]

/-! ## Section 2: Complex Unit-Circle Phase Algebra -/

/-- Unit-modulus complex phase `e^{i θ} = Complex.exp (θ * I)`. -/
noncomputable def phaseC (θ : ℝ) : ℂ :=
  Complex.exp ((θ : ℂ) * Complex.I)

/-- Euler decomposition `phaseC θ = cos θ + sin θ * I`. -/
-- [helper]
theorem phaseC_eq (θ : ℝ) :
    phaseC θ = (Real.cos θ : ℂ) + (Real.sin θ : ℂ) * Complex.I := by
  unfold phaseC
  rw [Complex.exp_mul_I, ← Complex.ofReal_cos, ← Complex.ofReal_sin]

/-- Real part `(phaseC θ).re = cos θ`. -/
-- [helper]
theorem phaseC_re (θ : ℝ) : (phaseC θ).re = Real.cos θ := by
  rw [phaseC_eq]
  simp only [Complex.add_re, Complex.mul_re, Complex.ofReal_re, Complex.ofReal_im,
    Complex.I_re, Complex.I_im]
  ring

/-- Imaginary part `(phaseC θ).im = sin θ`. -/
-- [helper]
theorem phaseC_im (θ : ℝ) : (phaseC θ).im = Real.sin θ := by
  rw [phaseC_eq]
  simp only [Complex.add_im, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im,
    Complex.I_re, Complex.I_im]
  ring

/-- Complex conjugation `conj(phaseC θ) = phaseC (-θ)`. -/
-- [helper]
theorem phaseC_conj (θ : ℝ) : starRingEnd ℂ (phaseC θ) = phaseC (-θ) := by
  rw [phaseC_eq, phaseC_eq]
  simp only [map_add, map_mul, Complex.conj_ofReal, Complex.conj_I, Real.cos_neg, Real.sin_neg,
    Complex.ofReal_neg]
  ring

/-- Multiplicative homomorphism `phaseC a * phaseC b = phaseC (a + b)`. -/
-- [helper]
theorem phaseC_mul (a b : ℝ) : phaseC a * phaseC b = phaseC (a + b) := by
  unfold phaseC
  rw [← Complex.exp_add]
  congr 1
  push_cast
  ring

/-- Identity angle `phaseC 0 = 1`. -/
-- [helper]
theorem phaseC_zero : phaseC 0 = 1 := by
  unfold phaseC
  simp

/-- De Moivre power identity `(phaseC θ)^n = phaseC (n * θ)`. -/
-- [helper]
theorem phaseC_pow (θ : ℝ) (n : ℕ) : (phaseC θ) ^ n = phaseC ((n : ℝ) * θ) := by
  unfold phaseC
  rw [← Complex.exp_nat_mul]
  congr 1
  push_cast
  ring

/-- Right inverse `phaseC θ * phaseC (-θ) = 1`. -/
-- [helper]
theorem phaseC_mul_neg (θ : ℝ) : phaseC θ * phaseC (-θ) = 1 := by
  rw [phaseC_mul]
  have h0 : θ + -θ = 0 := by ring
  rw [h0, phaseC_zero]

/-- Left inverse `phaseC (-θ) * phaseC θ = 1`. -/
-- [helper]
theorem phaseC_neg_mul (θ : ℝ) : phaseC (-θ) * phaseC θ = 1 := by
  rw [mul_comm, phaseC_mul_neg]

/-- Right conjugate inverse `phaseC θ * conj(phaseC θ) = 1`. -/
-- [helper]
theorem phaseC_mul_conj (θ : ℝ) : phaseC θ * starRingEnd ℂ (phaseC θ) = 1 := by
  rw [phaseC_conj, phaseC_mul_neg]

/-- Left conjugate inverse `conj(phaseC θ) * phaseC θ = 1`. -/
-- [helper]
theorem phaseC_conj_mul (θ : ℝ) : starRingEnd ℂ (phaseC θ) * phaseC θ = 1 := by
  rw [mul_comm, phaseC_mul_conj]

/-- Unit modulus `Complex.normSq (phaseC θ) = 1`. -/
-- [helper]
theorem phaseC_normSq (θ : ℝ) : Complex.normSq (phaseC θ) = 1 := by
  rw [Complex.normSq_apply, phaseC_re, phaseC_im]
  have h := Real.cos_sq_add_sin_sq θ
  nlinarith

/-! ## Section 3: Sqrt, Power, Exp, Log, Archimedean & Geometric-Sum Helpers -/

/-- Strict lower square-root bound: `0 ≤ b → a^2 < b → a < √b`. -/
-- [helper]
theorem lt_sqrt_of_sq_lt {a b : ℝ} (hb : 0 ≤ b) (h : a ^ 2 < b) :
    a < Real.sqrt b := by
  by_contra hNot
  have hLe : Real.sqrt b ≤ a := not_lt.mp hNot
  have h0 : 0 ≤ Real.sqrt b := Real.sqrt_nonneg b
  have hSq : (Real.sqrt b) ^ 2 = b := Real.sq_sqrt hb
  nlinarith

/-- Weak lower square-root bound: `0 ≤ b → a^2 ≤ b → a ≤ √b`. -/
-- [helper]
theorem le_sqrt_of_sq_le {a b : ℝ} (hb : 0 ≤ b) (h : a ^ 2 ≤ b) :
    a ≤ Real.sqrt b := by
  by_contra hNot
  have hLt : Real.sqrt b < a := not_le.mp hNot
  have h0 : 0 ≤ Real.sqrt b := Real.sqrt_nonneg b
  have hSq : (Real.sqrt b) ^ 2 = b := Real.sq_sqrt hb
  nlinarith

/-- Strict upper square-root bound: `0 ≤ a → 0 ≤ b → b < a^2 → √b < a`. -/
-- [helper]
theorem sqrt_lt_of_lt_sq {a b : ℝ} (ha : 0 ≤ a) (hb : 0 ≤ b) (h : b < a ^ 2) :
    Real.sqrt b < a := by
  by_contra hNot
  have hLe : a ≤ Real.sqrt b := not_lt.mp hNot
  have hSq : (Real.sqrt b) ^ 2 = b := Real.sq_sqrt hb
  nlinarith

/-- Strict positivity of `√x` for `0 < x`. -/
-- [helper]
theorem sqrt_pos_of_pos {x : ℝ} (hx : 0 < x) : 0 < Real.sqrt x := by
  by_contra h
  have hLe : Real.sqrt x ≤ 0 := not_lt.mp h
  have h0 : 0 ≤ Real.sqrt x := Real.sqrt_nonneg x
  have hSq : (Real.sqrt x) ^ 2 = x := Real.sq_sqrt (le_of_lt hx)
  nlinarith

/-- Weak fourth-power monotonicity `0 ≤ a → a ≤ b → a^4 ≤ b^4`. -/
-- [helper]
theorem pow4_le_pow4 {a b : ℝ} (ha : 0 ≤ a) (hab : a ≤ b) : a ^ 4 ≤ b ^ 4 := by
  have h2 : a ^ 2 ≤ b ^ 2 := by nlinarith
  calc a ^ 4 = a ^ 2 * a ^ 2 := by ring
    _ ≤ b ^ 2 * b ^ 2 := mul_le_mul h2 h2 (sq_nonneg a) (sq_nonneg b)
    _ = b ^ 4 := by ring

/-- Strict fourth-power monotonicity `0 ≤ a → a < b → a^4 < b^4`. -/
-- [helper]
theorem pow4_lt_pow4 {a b : ℝ} (ha : 0 ≤ a) (hab : a < b) : a ^ 4 < b ^ 4 := by
  have h2 : a ^ 2 < b ^ 2 := by nlinarith
  have h4a : a ^ 4 = a ^ 2 * a ^ 2 := by ring
  have h4b : b ^ 4 = b ^ 2 * b ^ 2 := by ring
  have ha2 : 0 ≤ a ^ 2 := sq_nonneg a
  have hb2 : 0 < b ^ 2 := by nlinarith
  rw [h4a, h4b]
  nlinarith

/-- Weak monotonicity of `Real.exp`. -/
-- [helper]
theorem exp_le_exp {a b : ℝ} (h : a ≤ b) : Real.exp a ≤ Real.exp b := by
  rcases lt_or_eq_of_le h with hlt | rfl
  · exact le_of_lt (Real.exp_lt_exp.mpr hlt)
  · exact le_refl _

/-- Natural power of an exponential `(exp a)^n = exp (n * a)`. -/
-- [helper]
theorem exp_pow (a : ℝ) (n : ℕ) : Real.exp a ^ n = Real.exp ((n : ℝ) * a) := by
  induction n with
  | zero =>
    rw [pow_zero, Nat.cast_zero, zero_mul, Real.exp_zero]
  | succ m ih =>
    rw [pow_succ, ih, ← Real.exp_add, Nat.cast_succ]
    congr 1
    ring

/-- Natural power inside logarithm `log(x^n) = n * log x` for `0 < x`. -/
-- [helper]
theorem log_pow (x : ℝ) (hx : 0 < x) (n : ℕ) :
    Real.log (x ^ n) = (n : ℝ) * Real.log x := by
  induction n with
  | zero =>
    rw [pow_zero, Real.log_one, Nat.cast_zero, zero_mul]
  | succ m ih =>
    rw [pow_succ, Real.log_mul (ne_of_gt (pow_pos hx m)) (ne_of_gt hx), ih, Nat.cast_succ]
    ring

/-- Strict monotonicity of `Real.log` on `(0, ∞)`. -/
-- [helper]
theorem log_lt_log_of_pos {x y : ℝ} (hx : 0 < x) (hxy : x < y) :
    Real.log x < Real.log y := by
  have hy : 0 < y := by linarith
  have hExp : Real.exp (Real.log x) < Real.exp (Real.log y) := by
    rw [Real.exp_log hx, Real.exp_log hy]
    exact hxy
  exact Real.exp_lt_exp.mp hExp

/-- Weak monotonicity of `Real.log` on `(0, ∞)`. -/
-- [helper]
theorem log_le_log_of_pos {x y : ℝ} (hx : 0 < x) (hxy : x ≤ y) :
    Real.log x ≤ Real.log y := by
  rcases lt_or_eq_of_le hxy with hlt | rfl
  · exact le_of_lt (log_lt_log_of_pos hx hlt)
  · exact le_refl _

/-- Negativity of `Real.log x` for `0 < x < 1`. -/
-- [helper]
theorem log_neg_of_pos_lt_one {x : ℝ} (hx : 0 < x) (hx1 : x < 1) :
    Real.log x < 0 := by
  have hExp : Real.exp (Real.log x) < Real.exp 0 := by
    rw [Real.exp_log hx, Real.exp_zero]
    exact hx1
  exact Real.exp_lt_exp.mp hExp

/-- Exact exponential mass-gap rewrite `α^n = exp(-((-log α / R) * (n * R)))` for `α > 0, R > 0`. -/
-- [helper]
theorem pow_eq_exp_neg_mass {α R : ℝ} (hα : 0 < α) (hR : 0 < R) :
    ∀ n : ℕ, α ^ n = Real.exp (-((-Real.log α / R) * ((n : ℝ) * R))) := by
  have hRNe : R ≠ 0 := ne_of_gt hR
  intro n
  induction n with
  | zero =>
    simp only [pow_zero, Nat.cast_zero, zero_mul, mul_zero, neg_zero, Real.exp_zero]
  | succ k ih =>
    have hArg :
        -((-Real.log α / R) * (((k + 1 : ℕ) : ℝ) * R)) =
        -((-Real.log α / R) * ((k : ℝ) * R)) + Real.log α := by
      push_cast
      field_simp [hRNe]
    rw [pow_succ, ih, hArg, Real.exp_add, Real.exp_log hα]

/-- Archimedean inverse bound: for every `ε > 0`, there exists `N > 0` with `1 / N < ε`. -/
-- [helper]
theorem archimedean_inv_lt (ε : ℝ) (hε : 0 < ε) :
    ∃ N : ℕ, 0 < N ∧ (1 : ℝ) / (N : ℝ) < ε := by
  obtain ⟨k, hk⟩ := exists_nat_gt (1 / ε)
  refine ⟨k + 1, Nat.succ_pos k, ?_⟩
  have hPos : (0 : ℝ) < ((k + 1 : ℕ) : ℝ) := Nat.cast_pos.mpr (Nat.succ_pos k)
  have hk1 : 1 / ε < ((k + 1 : ℕ) : ℝ) := by
    rw [Nat.cast_succ]
    linarith
  have h1 : 1 < ((k + 1 : ℕ) : ℝ) * ε := (div_lt_iff₀ hε).mp hk1
  rw [div_lt_iff₀ hPos, mul_comm]
  exact h1

/-- Finite-horizon geometric partial sum `∑_{k=0}^{N-1} r^k`. -/
def geomPartialSumReal (r : ℝ) : ℕ → ℝ
  | 0 => 0
  | n + 1 => geomPartialSumReal r n + r ^ n

/-- Exact telescoping identity `geomPartialSumReal r N * (1 - r) = 1 - r^N`. -/
-- [helper]
theorem geomPartialSum_mul (r : ℝ) (N : ℕ) :
    geomPartialSumReal r N * (1 - r) = 1 - r ^ N := by
  induction N with
  | zero =>
    unfold geomPartialSumReal
    ring
  | succ k ih =>
    unfold geomPartialSumReal
    rw [add_mul, ih]
    ring

/-- Nonnegativity of `geomPartialSumReal r N` for `0 ≤ r`. -/
-- [helper]
theorem geomPartialSum_nonneg {r : ℝ} (hr : 0 ≤ r) (N : ℕ) :
    0 ≤ geomPartialSumReal r N := by
  induction N with
  | zero =>
    unfold geomPartialSumReal
    exact le_refl 0
  | succ k ih =>
    unfold geomPartialSumReal
    have hPow : 0 ≤ r ^ k := pow_nonneg hr k
    linarith

/-- Telescoping finite-range sum `∑_{k < K} (f (k + 1) - f k) = f K - f 0`. -/
-- [helper]
theorem sum_range_telescope (f : ℕ → ℝ) (K : ℕ) :
    (∑ k ∈ Finset.range K, (f (k + 1) - f k)) = f K - f 0 := by
  induction K with
  | zero =>
    rw [Finset.sum_range_zero]
    ring
  | succ m ih =>
    rw [Finset.sum_range_succ, ih]
    ring

/-- Constant finite-range sum `∑_{t < T} c = T * c`. -/
-- [helper]
theorem sum_range_const (c : ℝ) (T : ℕ) :
    (∑ _t ∈ Finset.range T, c) = (T : ℝ) * c := by
  induction T with
  | zero =>
    rw [Finset.sum_range_zero, Nat.cast_zero, zero_mul]
  | succ m ih =>
    rw [Finset.sum_range_succ, ih, Nat.cast_succ]
    ring

/-- Unit-interval power bound `a^t ≤ 1` for `0 ≤ a ≤ 1`. -/
-- [helper]
theorem pow_le_one_real {a : ℝ} (ha0 : 0 ≤ a) (ha1 : a ≤ 1) : ∀ t : ℕ, a ^ t ≤ 1
  | 0 => le_of_eq (pow_zero a)
  | m + 1 => by
    rw [pow_succ]
    have ih := pow_le_one_real ha0 ha1 m
    have hStep : a ^ m * a ≤ a ^ m * 1 := mul_le_mul_of_nonneg_left ha1 (pow_nonneg ha0 m)
    rw [mul_one] at hStep
    exact le_trans hStep ih

/-- Linear upper bound `∑_{t < T} a^t ≤ T` for `0 ≤ a ≤ 1`. -/
-- [helper]
theorem sum_range_pow_le_nat {a : ℝ} (ha0 : 0 ≤ a) (ha1 : a ≤ 1) (T : ℕ) :
    (∑ t ∈ Finset.range T, a ^ t) ≤ (T : ℝ) := by
  calc (∑ t ∈ Finset.range T, a ^ t)
      ≤ ∑ _t ∈ Finset.range T, (1 : ℝ) := Finset.sum_le_sum fun t _ => pow_le_one_real ha0 ha1 t
    _ = (T : ℝ) * 1 := sum_range_const 1 T
    _ = (T : ℝ) := mul_one (T : ℝ)

/-- Shift identity `1 + s * ∑_{t < m} s^t = ∑_{t < m + 1} s^t`. -/
-- [helper]
theorem geom_sum_step (s : ℝ) (m : ℕ) :
    1 + s * (∑ t ∈ Finset.range m, s ^ t) = ∑ t ∈ Finset.range (m + 1), s ^ t := by
  induction m with
  | zero =>
    rw [Finset.sum_range_zero, Finset.sum_range_succ, Finset.sum_range_zero, pow_zero]
    ring
  | succ k ih =>
    calc 1 + s * (∑ t ∈ Finset.range (k + 1), s ^ t)
        = 1 + s * ((∑ t ∈ Finset.range k, s ^ t) + s ^ k) := by rw [Finset.sum_range_succ]
      _ = (1 + s * (∑ t ∈ Finset.range k, s ^ t)) + s * s ^ k := by ring
      _ = (∑ t ∈ Finset.range (k + 1), s ^ t) + s ^ (k + 1) := by rw [ih, pow_succ]; ring
      _ = ∑ t ∈ Finset.range (k + 2), s ^ t :=
          (Finset.sum_range_succ (fun t => s ^ t) (k + 1)).symm

private theorem nat_cast_pow (b : ℕ) : ∀ k : ℕ, ((b ^ k : ℕ) : ℝ) = (b : ℝ) ^ k
  | 0 => by rw [Nat.pow_zero, pow_zero, Nat.cast_one]
  | k + 1 => by rw [Nat.pow_succ, pow_succ, Nat.cast_mul, nat_cast_pow b k]

private theorem le_pow_nat (b : ℕ) (hb : 2 ≤ b) : ∀ n : ℕ, n < b ^ n := by
  intro n
  induction n with
  | zero =>
    rw [Nat.pow_zero]
    omega
  | succ k ih =>
    rw [Nat.pow_succ]
    have hPos : 1 ≤ b ^ k := Nat.one_le_pow k b (by omega)
    have h2 : 2 * b ^ k ≤ b ^ k * b := by
      rw [Nat.mul_comm (b ^ k) b]
      exact Nat.mul_le_mul_right (b ^ k) hb
    omega

private theorem exists_log_radius_aux (b : ℕ) (hb : 2 ≤ b) (N : ℝ) (hN : 1 ≤ N) :
    ∀ k : ℕ, N ≤ (b : ℝ) ^ k →
      ∃ R : ℕ, R ≤ k ∧ N ≤ (b : ℝ) ^ R ∧ (R : ℝ) ≤ Real.log N / Real.log (b : ℝ) + 1 := by
  have hbGt1 : (1 : ℝ) < (b : ℝ) := by exact_mod_cast (by omega : 1 < b)
  have hbPos : (0 : ℝ) < (b : ℝ) := by linarith
  have hLogBPos : 0 < Real.log (b : ℝ) := Real.log_pos hbGt1
  intro k
  induction k with
  | zero =>
    intro hLe
    refine ⟨0, le_refl 0, hLe, ?_⟩
    have h01 : (0 : ℝ) < 1 := by norm_num
    have hLogN : 0 ≤ Real.log N := by
      rw [← Real.log_one]
      exact log_le_log_of_pos h01 hN
    have hDivNn : 0 ≤ Real.log N / Real.log (b : ℝ) := div_nonneg hLogN (le_of_lt hLogBPos)
    rw [Nat.cast_zero]
    linarith
  | succ m ih =>
    intro hLe
    rcases le_or_gt N ((b : ℝ) ^ m) with hSmall | hBig
    · obtain ⟨R, hRm, hNR, hLogR⟩ := ih hSmall
      exact ⟨R, Nat.le_succ_of_le hRm, hNR, hLogR⟩
    · refine ⟨m + 1, le_refl (m + 1), hLe, ?_⟩
      have hPowPos : 0 < (b : ℝ) ^ m := pow_pos hbPos m
      have hLogLe : Real.log ((b : ℝ) ^ m) ≤ Real.log N :=
        log_le_log_of_pos hPowPos (le_of_lt hBig)
      rw [log_pow (b : ℝ) hbPos m] at hLogLe
      have hmLe : (m : ℝ) ≤ Real.log N / Real.log (b : ℝ) :=
        (le_div_iff₀ hLogBPos).mpr hLogLe
      rw [Nat.cast_succ]
      linarith

/-- Logarithmic-radius existence: for any base `b ≥ 2` and target `N ≥ 1`, there exists `R : ℕ`
    with `N ≤ b^R` and `R ≤ log N / log b + 1`. -/
-- [helper]
theorem exists_log_radius (b : ℕ) (hb : 2 ≤ b) (N : ℝ) (hN : 1 ≤ N) :
    ∃ R : ℕ, N ≤ (b : ℝ) ^ R ∧ (R : ℝ) ≤ Real.log N / Real.log (b : ℝ) + 1 := by
  obtain ⟨k, hk⟩ := exists_nat_gt N
  have hKlt : k < b ^ k := le_pow_nat b hb k
  have hKltR : (k : ℝ) < ((b ^ k : ℕ) : ℝ) := by exact_mod_cast hKlt
  rw [nat_cast_pow] at hKltR
  have hNLe : N ≤ (b : ℝ) ^ k := le_of_lt (lt_trans hk hKltR)
  obtain ⟨R, _, hNR, hLogR⟩ := exists_log_radius_aux b hb N hN k hNLe
  exact ⟨R, hNR, hLogR⟩

end RealAnalysis
end Base
end Vibe
