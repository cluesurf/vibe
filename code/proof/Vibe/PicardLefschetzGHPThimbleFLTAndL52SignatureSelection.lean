module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.Set.Finite.Basic
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.Data.Int.Interval
public import Mathlib.Data.ZMod.Basic

import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Inv
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Picard-Lefschetz GHP Thimble Damping, Discrete-Cutoff FLT Stability, and `L_{5, 2}` Signature Selection

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) quadratic Lorentzian Picard-Lefschetz steepest-descent damping of positive (`+π / 4`), GHP
    negative (`-π / 4`), and Weyl zero modes (at `(31, 31, 32)` for curved `D₄`), plus exact
    `HasDerivAt` critical points, Morse heights, and the quartic Stokes ray `t_* = (3 - √3) / 4`,
(2) exact `HasDerivAt` four-saddle minisuperspace classification (`±√(Q₁-1) ± i√(1-Q₀)` and real
    bounce saddles), sub-horizon `h_HH = 4 π² / H²` vs `h_FLT = -4 π² / H²`, fold coalescence at
    `Q₀ = 1`, Di Tucci-Lehners Robin cure, `Q₀ = 0` and sub-horizon FLT vs HH perturbation signs,
    `Q_{0, crit}(2) = 2 / 3`, UV obstruction with positive `φ₀`-margin, and super-bounce stability,
(3) genuine `6 × 6` bordered Cayley-Menger determinant `det(CM₆) = -16 det(Eᵀ diag(g) E)` and
    complex lapse `(4, 0) / (3, 1) / (2, 2)` action-phase trichotomy, `L_{5, 2}` membership, even
    Gram matrices, integral left-inverse primitivity, `(4, 0)` vs `(2, 2)` signature separation,
    `D_{2, 2}` infinite vs `D_{3, 1}` finite causal diamonds (`8, 33`), and `L = 2` (`48`-dim)
    periodic-torus `6`-port unitary transfer with exact even-`L` parity flip.

Does not prove: Numerical holomorphic Picard-Lefschetz flow integrations, fourth-order Runge-Kutta
ODE shooting, 2D curved thimble tangent-space Jacobian transport, 768-simplex curved periodic `D₄`
Regge triangulations and deficit angles, Hadamard 20-step leapfrog sweeps, dense `48 × 48` numerical
singular-value spectra, non-perturbative 4D contour homology decompositions, or sums over 4D
triangulations (all audited deterministically in the companion TypeScript laboratory).

Headline theorems:
1. `Vibe.PicardLefschetzGHPThimbleFLTAndL52SignatureSelection.thm_picard_lefschetz_conformal_ghp_thimble_damping_and_quartic_stokes_ray`
2. `Vibe.PicardLefschetzGHPThimbleFLTAndL52SignatureSelection.thm_flt_discrete_cutoff_saddle_coalescence_and_robin_hartle_hawking_cure`
3. `Vibe.PicardLefschetzGHPThimbleFLTAndL52SignatureSelection.thm_l52_complex_lapse_signature_dichotomy_and_d31_causal_diamonds`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace PicardLefschetzGHPThimbleFLTAndL52SignatureSelection

open scoped BigOperators Matrix

/-! ## Section 1: Lorentzian Picard-Lefschetz GHP Thimble Damping and Quartic Stokes Ray -/

/-- Holomorphic Lorentzian path-integral exponent `I(z) = i S_L(z)` on `ℂ`. -/
def lorentzianExponent (action : ℂ) : ℂ :=
  Complex.I * action

/-- Holomorphic Morse height `h(z) = Re(i S_L(z))` governing Gaussian convergence. -/
def morseHeight (action : ℂ) : ℝ :=
  (lorentzianExponent action).re

/-- Holomorphic oscillatory phase `φ(z) = Im(i S_L(z))` conserved along Lefschetz thimbles. -/
def morsePhase (action : ℂ) : ℝ :=
  (lorentzianExponent action).im

/-- Single-mode quadratic Lorentzian action `S_L(z) = (λ / 2) z²`. -/
def quadraticModeAction (eigenvalue : ℝ) (coordinate : ℂ) : ℂ :=
  ((eigenvalue / 2 : ℝ) : ℂ) * coordinate ^ 2

/-- Positive-mode steepest-descent thimble ray `z_+(r) = (r / √2) (1 + i)` (`+π / 4`). -/
def positiveModeSteepestRay (radius : ℝ) : ℂ :=
  ((radius / Real.sqrt 2 : ℝ) : ℂ) * (1 + Complex.I)

/-- Negative GHP-mode steepest-descent thimble ray `z_-(r) = (r / √2) (1 - i)` (`-π / 4`). -/
def negativeModeSteepestRay (radius : ℝ) : ℂ :=
  ((radius / Real.sqrt 2 : ℝ) : ℂ) * (1 - Complex.I)

/-- Multi-mode quadratic Lorentzian action decomposing positive physical modes, negative GHP
    conformal modes, and flat Weyl zero modes. -/
def multiModeQuadraticAction (positiveCount negativeCount zeroCount : ℕ)
    (positiveEigenvalues : Fin positiveCount → ℝ)
    (negativeMagnitudes : Fin negativeCount → ℝ)
    (positiveCoordinates : Fin positiveCount → ℂ)
    (negativeCoordinates : Fin negativeCount → ℂ)
    (zeroCoordinates : Fin zeroCount → ℂ) : ℂ :=
  (∑ index : Fin positiveCount,
      quadraticModeAction (positiveEigenvalues index) (positiveCoordinates index)) +
  (∑ index : Fin negativeCount,
      quadraticModeAction (-negativeMagnitudes index) (negativeCoordinates index)) +
  (∑ index : Fin zeroCount,
      quadraticModeAction 0 (zeroCoordinates index))

/-- Nonlinear 1D quartic conformal-dilaton action `S_L(u) = -(μ / 2) u² + g₃ u³ + g₄ u⁴`. -/
def quarticConformalAction (quadraticMagnitude cubicCoupling quarticCoupling : ℝ)
    (coordinate : ℂ) : ℂ :=
  -((quadraticMagnitude / 2 : ℝ) : ℂ) * coordinate ^ 2 +
    (cubicCoupling : ℂ) * coordinate ^ 3 +
    (quarticCoupling : ℂ) * coordinate ^ 4

/-- Exact holomorphic derivative `S_L'(u) = -μ u + 3 g₃ u² + 4 g₄ u³`. -/
def quarticConformalActionDerivative (quadraticMagnitude cubicCoupling quarticCoupling : ℝ)
    (coordinate : ℂ) : ℂ :=
  -(quadraticMagnitude : ℂ) * coordinate +
    ((3 * cubicCoupling : ℝ) : ℂ) * coordinate ^ 2 +
    ((4 * quarticCoupling : ℝ) : ℂ) * coordinate ^ 3

/-- Dimensionless cubic-to-quartic coupling `t = 9 g₃² / (16 μ (-g₄))` in the `g₄ < 0` regime. -/
def quarticDimensionlessCoupling (quadraticMagnitude cubicCoupling quarticCoupling : ℝ) : ℝ :=
  9 * cubicCoupling ^ 2 / (16 * quadraticMagnitude * (-quarticCoupling))

/-- Exact real-coupling quartic Stokes ray `t_* = (3 - √3) / 4`. -/
def quarticStokesCriticalCoupling : ℝ :=
  (3 - Real.sqrt 3) / 4

/-- Upper complex critical point `u_+` (`Im(u_+) > 0`) of `S_L'(u) = 0` for `g₄ < 0`, `0 < t < 1`. -/
def quarticComplexSaddleUpper (quadraticMagnitude cubicCoupling quarticCoupling : ℝ) : ℂ :=
  ((3 * cubicCoupling / (8 * (-quarticCoupling)) : ℝ) : ℂ) +
    ((Real.sqrt
        (quadraticMagnitude *
          (1 - quarticDimensionlessCoupling quadraticMagnitude cubicCoupling quarticCoupling) /
          (4 * (-quarticCoupling))) : ℝ) : ℂ) * Complex.I

/-- Lower complex critical point `u_-` (`Im(u_-) < 0`) of `S_L'(u) = 0` for `g₄ < 0`, `0 < t < 1`. -/
def quarticComplexSaddleLower (quadraticMagnitude cubicCoupling quarticCoupling : ℝ) : ℂ :=
  ((3 * cubicCoupling / (8 * (-quarticCoupling)) : ℝ) : ℂ) -
    ((Real.sqrt
        (quadraticMagnitude *
          (1 - quarticDimensionlessCoupling quadraticMagnitude cubicCoupling quarticCoupling) /
          (4 * (-quarticCoupling))) : ℝ) : ℂ) * Complex.I

private lemma positive_mode_ray_sq (radius : ℝ) :
    positiveModeSteepestRay radius ^ 2 = ((radius ^ 2 : ℝ) : ℂ) * Complex.I := by
  unfold positiveModeSteepestRay
  have hSqrt : (Real.sqrt 2 : ℝ) ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  apply Complex.ext
  · simp only [pow_two, Complex.mul_re, Complex.mul_im, Complex.add_re, Complex.add_im,
      Complex.ofReal_re, Complex.ofReal_im, Complex.one_re, Complex.one_im, Complex.I_re,
      Complex.I_im]
    ring
  · simp only [pow_two, Complex.mul_re, Complex.mul_im, Complex.add_re, Complex.add_im,
      Complex.ofReal_re, Complex.ofReal_im, Complex.one_re, Complex.one_im, Complex.I_re,
      Complex.I_im]
    field_simp [Real.sqrt_ne_zero'.mpr (by norm_num : (0 : ℝ) < 2)]
    nlinarith [hSqrt]

private lemma negative_mode_ray_sq (radius : ℝ) :
    negativeModeSteepestRay radius ^ 2 = -(((radius ^ 2 : ℝ) : ℂ) * Complex.I) := by
  unfold negativeModeSteepestRay
  have hSqrt : (Real.sqrt 2 : ℝ) ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  apply Complex.ext
  · simp only [pow_two, Complex.neg_re, Complex.mul_re, Complex.mul_im, Complex.sub_re,
      Complex.sub_im, Complex.ofReal_re, Complex.ofReal_im, Complex.one_re, Complex.one_im,
      Complex.I_re, Complex.I_im]
    ring
  · simp only [pow_two, Complex.neg_im, Complex.mul_re, Complex.mul_im, Complex.sub_re,
      Complex.sub_im, Complex.ofReal_re, Complex.ofReal_im, Complex.one_re, Complex.one_im,
      Complex.I_re, Complex.I_im]
    field_simp [Real.sqrt_ne_zero'.mpr (by norm_num : (0 : ℝ) < 2)]
    nlinarith [hSqrt]

private lemma positive_mode_steepest_damping (eigenvalue radius : ℝ) :
    morseHeight (quadraticModeAction eigenvalue (positiveModeSteepestRay radius)) =
      -(eigenvalue / 2) * radius ^ 2 ∧
    morsePhase (quadraticModeAction eigenvalue (positiveModeSteepestRay radius)) = 0 ∧
    (0 < eigenvalue →
      morseHeight (quadraticModeAction eigenvalue (positiveModeSteepestRay radius)) ≤ 0 ∧
      (radius ≠ 0 →
        morseHeight (quadraticModeAction eigenvalue (positiveModeSteepestRay radius)) < 0)) := by
  have hExp : lorentzianExponent (quadraticModeAction eigenvalue (positiveModeSteepestRay radius)) =
      ((-(eigenvalue / 2) * radius ^ 2 : ℝ) : ℂ) := by
    unfold lorentzianExponent quadraticModeAction
    rw [positive_mode_ray_sq]
    push_cast
    linear_combination ((eigenvalue : ℂ) / 2 * (radius : ℂ) ^ 2) * Complex.I_sq
  have hHeight : morseHeight (quadraticModeAction eigenvalue (positiveModeSteepestRay radius)) =
      -(eigenvalue / 2) * radius ^ 2 := by
    unfold morseHeight
    rw [hExp]
    exact Complex.ofReal_re _
  have hPhase : morsePhase (quadraticModeAction eigenvalue (positiveModeSteepestRay radius)) = 0 := by
    unfold morsePhase
    rw [hExp]
    exact Complex.ofReal_im _
  refine ⟨hHeight, hPhase, ?_⟩
  intro hPos
  rw [hHeight]
  refine ⟨by nlinarith [sq_nonneg radius], ?_⟩
  intro hNe
  have hSqPos : 0 < radius ^ 2 := sq_pos_of_ne_zero hNe
  nlinarith

private lemma negative_mode_steepest_damping (magnitude radius : ℝ) :
    morseHeight (quadraticModeAction (-magnitude) (negativeModeSteepestRay radius)) =
      -(magnitude / 2) * radius ^ 2 ∧
    morsePhase (quadraticModeAction (-magnitude) (negativeModeSteepestRay radius)) = 0 ∧
    (0 < magnitude →
      morseHeight (quadraticModeAction (-magnitude) (negativeModeSteepestRay radius)) ≤ 0 ∧
      (radius ≠ 0 →
        morseHeight (quadraticModeAction (-magnitude) (negativeModeSteepestRay radius)) < 0)) := by
  have hExp : lorentzianExponent (quadraticModeAction (-magnitude) (negativeModeSteepestRay radius)) =
      ((-(magnitude / 2) * radius ^ 2 : ℝ) : ℂ) := by
    unfold lorentzianExponent quadraticModeAction
    rw [negative_mode_ray_sq]
    push_cast
    linear_combination ((magnitude : ℂ) / 2 * (radius : ℂ) ^ 2) * Complex.I_sq
  have hHeight : morseHeight (quadraticModeAction (-magnitude) (negativeModeSteepestRay radius)) =
      -(magnitude / 2) * radius ^ 2 := by
    unfold morseHeight
    rw [hExp]
    exact Complex.ofReal_re _
  have hPhase : morsePhase (quadraticModeAction (-magnitude) (negativeModeSteepestRay radius)) = 0 := by
    unfold morsePhase
    rw [hExp]
    exact Complex.ofReal_im _
  refine ⟨hHeight, hPhase, ?_⟩
  intro hPos
  rw [hHeight]
  refine ⟨by nlinarith [sq_nonneg radius], ?_⟩
  intro hNe
  have hSqPos : 0 < radius ^ 2 := sq_pos_of_ne_zero hNe
  nlinarith

private lemma zero_mode_weyl_flat (coordinate : ℂ) :
    quadraticModeAction 0 coordinate = 0 ∧
    morseHeight (quadraticModeAction 0 coordinate) = 0 ∧
    morsePhase (quadraticModeAction 0 coordinate) = 0 := by
  have hZero : quadraticModeAction 0 coordinate = 0 := by
    unfold quadraticModeAction
    simp
  refine ⟨hZero, ?_, ?_⟩
  · unfold morseHeight lorentzianExponent
    rw [hZero]
    simp
  · unfold morsePhase lorentzianExponent
    rw [hZero]
    simp

private lemma multi_mode_quadratic_thimble_damping
    (positiveCount negativeCount zeroCount : ℕ)
    (positiveEigenvalues : Fin positiveCount → ℝ)
    (negativeMagnitudes : Fin negativeCount → ℝ)
    (hPositive : ∀ index : Fin positiveCount, 0 < positiveEigenvalues index)
    (hNegative : ∀ index : Fin negativeCount, 0 < negativeMagnitudes index)
    (positiveRadii : Fin positiveCount → ℝ)
    (negativeRadii : Fin negativeCount → ℝ)
    (zeroCoordinates : Fin zeroCount → ℂ) :
    let action := multiModeQuadraticAction positiveCount negativeCount zeroCount
      positiveEigenvalues negativeMagnitudes
      (fun index => positiveModeSteepestRay (positiveRadii index))
      (fun index => negativeModeSteepestRay (negativeRadii index))
      zeroCoordinates
    morseHeight action =
      -(∑ index : Fin positiveCount, positiveEigenvalues index / 2 * positiveRadii index ^ 2) -
      (∑ index : Fin negativeCount, negativeMagnitudes index / 2 * negativeRadii index ^ 2) ∧
    morsePhase action = 0 ∧
    morseHeight action ≤ 0 ∧
    (((∃ index : Fin positiveCount, positiveRadii index ≠ 0) ∨
      (∃ index : Fin negativeCount, negativeRadii index ≠ 0)) →
      morseHeight action < 0) := by
  intro action
  have hActionEq : lorentzianExponent action =
      ((-(∑ index : Fin positiveCount, positiveEigenvalues index / 2 * positiveRadii index ^ 2) -
        (∑ index : Fin negativeCount, negativeMagnitudes index / 2 * negativeRadii index ^ 2) : ℝ) : ℂ) := by
    dsimp only [action, lorentzianExponent, multiModeQuadraticAction]
    have hZeroSum :
        (∑ index : Fin zeroCount, quadraticModeAction 0 (zeroCoordinates index)) = 0 := by
      apply Finset.sum_eq_zero
      intro index _
      exact (zero_mode_weyl_flat (zeroCoordinates index)).1
    rw [hZeroSum, add_zero, mul_add, Finset.mul_sum, Finset.mul_sum]
    have hPosSum :
        (∑ index : Fin positiveCount,
          Complex.I * quadraticModeAction (positiveEigenvalues index)
            (positiveModeSteepestRay (positiveRadii index))) =
        ∑ index : Fin positiveCount,
          ((-(positiveEigenvalues index / 2 * positiveRadii index ^ 2) : ℝ) : ℂ) := by
      apply Finset.sum_congr rfl
      intro index _
      unfold quadraticModeAction
      rw [positive_mode_ray_sq]
      push_cast
      linear_combination
        ((positiveEigenvalues index : ℂ) / 2 * (positiveRadii index : ℂ) ^ 2) * Complex.I_sq
    have hNegSum :
        (∑ index : Fin negativeCount,
          Complex.I * quadraticModeAction (-negativeMagnitudes index)
            (negativeModeSteepestRay (negativeRadii index))) =
        ∑ index : Fin negativeCount,
          ((-(negativeMagnitudes index / 2 * negativeRadii index ^ 2) : ℝ) : ℂ) := by
      apply Finset.sum_congr rfl
      intro index _
      unfold quadraticModeAction
      rw [negative_mode_ray_sq]
      push_cast
      linear_combination
        ((negativeMagnitudes index : ℂ) / 2 * (negativeRadii index : ℂ) ^ 2) * Complex.I_sq
    rw [hPosSum, hNegSum]
    simp [Finset.sum_neg_distrib, sub_eq_add_neg]
  have hHeight : morseHeight action =
      -(∑ index : Fin positiveCount, positiveEigenvalues index / 2 * positiveRadii index ^ 2) -
      (∑ index : Fin negativeCount, negativeMagnitudes index / 2 * negativeRadii index ^ 2) := by
    unfold morseHeight
    rw [hActionEq]
    exact Complex.ofReal_re _
  have hPhase : morsePhase action = 0 := by
    unfold morsePhase
    rw [hActionEq]
    exact Complex.ofReal_im _
  have hPosNonneg :
      0 ≤ ∑ index : Fin positiveCount, positiveEigenvalues index / 2 * positiveRadii index ^ 2 := by
    apply Finset.sum_nonneg
    intro index _
    have hE := hPositive index
    nlinarith [sq_nonneg (positiveRadii index)]
  have hNegNonneg :
      0 ≤ ∑ index : Fin negativeCount, negativeMagnitudes index / 2 * negativeRadii index ^ 2 := by
    apply Finset.sum_nonneg
    intro index _
    have hE := hNegative index
    nlinarith [sq_nonneg (negativeRadii index)]
  refine ⟨hHeight, hPhase, by linarith, ?_⟩
  intro hNonzero
  rw [hHeight]
  rcases hNonzero with ⟨idx, hNe⟩ | ⟨idx, hNe⟩
  · have hTermPos : 0 < positiveEigenvalues idx / 2 * positiveRadii idx ^ 2 := by
      have hE := hPositive idx
      have hSq := sq_pos_of_ne_zero hNe
      nlinarith
    have hSumPos :
        0 < ∑ index : Fin positiveCount, positiveEigenvalues index / 2 * positiveRadii index ^ 2 := by
      calc 0 < positiveEigenvalues idx / 2 * positiveRadii idx ^ 2 := hTermPos
        _ ≤ ∑ index : Fin positiveCount,
              positiveEigenvalues index / 2 * positiveRadii index ^ 2 :=
            Finset.single_le_sum
              (f := fun index : Fin positiveCount =>
                positiveEigenvalues index / 2 * positiveRadii index ^ 2)
              (fun index _ => by
                have hE := hPositive index
                nlinarith [sq_nonneg (positiveRadii index)])
              (Finset.mem_univ idx)
    linarith
  · have hTermPos : 0 < negativeMagnitudes idx / 2 * negativeRadii idx ^ 2 := by
      have hE := hNegative idx
      have hSq := sq_pos_of_ne_zero hNe
      nlinarith
    have hSumPos :
        0 < ∑ index : Fin negativeCount, negativeMagnitudes index / 2 * negativeRadii index ^ 2 := by
      calc 0 < negativeMagnitudes idx / 2 * negativeRadii idx ^ 2 := hTermPos
        _ ≤ ∑ index : Fin negativeCount,
              negativeMagnitudes index / 2 * negativeRadii index ^ 2 :=
            Finset.single_le_sum
              (f := fun index : Fin negativeCount =>
                negativeMagnitudes index / 2 * negativeRadii index ^ 2)
              (fun index _ => by
                have hE := hNegative index
                nlinarith [sq_nonneg (negativeRadii index)])
              (Finset.mem_univ idx)
    linarith

private lemma quartic_conformal_action_has_deriv
    (quadraticMagnitude cubicCoupling quarticCoupling : ℝ) (coordinate : ℂ) :
    HasDerivAt (quarticConformalAction quadraticMagnitude cubicCoupling quarticCoupling)
      (quarticConformalActionDerivative quadraticMagnitude cubicCoupling quarticCoupling coordinate)
      coordinate := by
  unfold quarticConformalAction quarticConformalActionDerivative
  have h2 : HasDerivAt (fun z : ℂ => -((quadraticMagnitude / 2 : ℝ) : ℂ) * z ^ 2)
      (-((quadraticMagnitude / 2 : ℝ) : ℂ) * ((2 : ℕ) * coordinate ^ (2 - 1))) coordinate :=
    (hasDerivAt_pow 2 coordinate).const_mul _
  have h3 : HasDerivAt (fun z : ℂ => (cubicCoupling : ℂ) * z ^ 3)
      ((cubicCoupling : ℂ) * ((3 : ℕ) * coordinate ^ (3 - 1))) coordinate :=
    (hasDerivAt_pow 3 coordinate).const_mul _
  have h4 : HasDerivAt (fun z : ℂ => (quarticCoupling : ℂ) * z ^ 4)
      ((quarticCoupling : ℂ) * ((4 : ℕ) * coordinate ^ (4 - 1))) coordinate :=
    (hasDerivAt_pow 4 coordinate).const_mul _
  convert (h2.add h3).add h4 using 1
  push_cast
  ring

private lemma quartic_saddle_eval_identity
    (quadraticMagnitude cubicCoupling quarticCoupling signBranch : ℝ)
    (hMu : 0 < quadraticMagnitude) (hG4 : quarticCoupling < 0)
    (hSign : signBranch ^ 2 = 1)
    (hTlt : quarticDimensionlessCoupling quadraticMagnitude cubicCoupling quarticCoupling < 1) :
    let kappa := -quarticCoupling
    let t := quarticDimensionlessCoupling quadraticMagnitude cubicCoupling quarticCoupling
    let realPart := 3 * cubicCoupling / (8 * kappa)
    let imagMag := Real.sqrt (quadraticMagnitude * (1 - t) / (4 * kappa))
    let saddle : ℂ := (realPart : ℂ) + ((signBranch * imagMag : ℝ) : ℂ) * Complex.I
    quarticConformalActionDerivative quadraticMagnitude cubicCoupling quarticCoupling saddle = 0 ∧
    morsePhase (quarticConformalAction quadraticMagnitude cubicCoupling quarticCoupling saddle) =
      quadraticMagnitude ^ 2 / (48 * kappa) * (8 * t ^ 2 - 12 * t + 3) ∧
    morseHeight (quarticConformalAction quadraticMagnitude cubicCoupling quarticCoupling saddle) =
      signBranch * (quadraticMagnitude * cubicCoupling * imagMag * (1 - t)) / (4 * kappa) := by
  intro kappa t realPart imagMag saddle
  have hKappaPos : 0 < kappa := by dsimp [kappa]; linarith
  have hKappaNe : kappa ≠ 0 := ne_of_gt hKappaPos
  have hMuNe : quadraticMagnitude ≠ 0 := ne_of_gt hMu
  have hOneMinusTPos : 0 < 1 - t := by linarith
  have hRadNonneg : 0 ≤ quadraticMagnitude * (1 - t) / (4 * kappa) := by positivity
  have hImagSq : imagMag ^ 2 = quadraticMagnitude * (1 - t) / (4 * kappa) :=
    Real.sq_sqrt hRadNonneg
  have hG4Ne : quarticCoupling ≠ 0 := ne_of_lt hG4
  have hTdef : 16 * quadraticMagnitude * kappa * t = 9 * cubicCoupling ^ 2 := by
    dsimp [t, quarticDimensionlessCoupling, kappa]
    field_simp [hMuNe, hG4Ne]
  have hRealSq : realPart ^ 2 = quadraticMagnitude * t / (4 * kappa) := by
    dsimp [realPart]
    field_simp [hKappaNe]
    nlinarith [hTdef]
  have hG3Rel : 3 * cubicCoupling = 8 * kappa * realPart := by
    dsimp [realPart]
    field_simp [hKappaNe]
  have hG4Eq : quarticCoupling = -kappa := by dsimp [kappa]; ring
  have hQuadReal :
      4 * quarticCoupling * (realPart ^ 2 - (signBranch * imagMag) ^ 2) +
        3 * cubicCoupling * realPart - quadraticMagnitude = 0 := by
    have hBsq : (signBranch * imagMag) ^ 2 = quadraticMagnitude * (1 - t) / (4 * kappa) := by
      calc (signBranch * imagMag) ^ 2 = signBranch ^ 2 * imagMag ^ 2 := by ring
        _ = 1 * imagMag ^ 2 := by rw [hSign]
        _ = quadraticMagnitude * (1 - t) / (4 * kappa) := by rw [one_mul, hImagSq]
    rw [hG4Eq, hRealSq, hBsq, hG3Rel]
    field_simp [hKappaNe]
    have hR : 4 * kappa * realPart ^ 2 = quadraticMagnitude * t := by
      rw [hRealSq]; field_simp [hKappaNe]
    nlinarith [hR]
  have hQuadImag :
      (8 * quarticCoupling * realPart + 3 * cubicCoupling) * (signBranch * imagMag) = 0 := by
    rw [hG4Eq, hG3Rel]
    ring
  have hQuadComplex :
      ((4 * quarticCoupling : ℝ) : ℂ) * saddle ^ 2 + ((3 * cubicCoupling : ℝ) : ℂ) * saddle -
        (quadraticMagnitude : ℂ) = 0 := by
    apply Complex.ext
    · simp only [saddle, pow_two, Complex.add_re, Complex.add_im, Complex.sub_re,
        Complex.mul_re, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im, Complex.I_re,
        Complex.I_im, Complex.zero_re]
      nlinarith [hQuadReal]
    · simp only [saddle, pow_two, Complex.add_re, Complex.add_im, Complex.sub_im,
        Complex.mul_re, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im, Complex.I_re,
        Complex.I_im, Complex.zero_im]
      nlinarith [hQuadImag]
  have hDerivZero :
      quarticConformalActionDerivative quadraticMagnitude cubicCoupling quarticCoupling saddle = 0 := by
    unfold quarticConformalActionDerivative
    have hFac : -(quadraticMagnitude : ℂ) * saddle +
        ((3 * cubicCoupling : ℝ) : ℂ) * saddle ^ 2 +
        ((4 * quarticCoupling : ℝ) : ℂ) * saddle ^ 3 =
        saddle * (((4 * quarticCoupling : ℝ) : ℂ) * saddle ^ 2 +
          ((3 * cubicCoupling : ℝ) : ℂ) * saddle - (quadraticMagnitude : ℂ)) := by
      push_cast; ring
    rw [hFac, hQuadComplex, mul_zero]
  have hActionReduced :
      quarticConformalAction quadraticMagnitude cubicCoupling quarticCoupling saddle =
        (1 / 4 : ℂ) * saddle ^ 2 * ((cubicCoupling : ℂ) * saddle - (quadraticMagnitude : ℂ)) := by
    unfold quarticConformalAction
    have hSub : ((4 * quarticCoupling : ℝ) : ℂ) * saddle ^ 2 =
        (quadraticMagnitude : ℂ) - ((3 * cubicCoupling : ℝ) : ℂ) * saddle :=
      eq_sub_of_add_eq (sub_eq_zero.mp hQuadComplex)
    push_cast at hSub ⊢
    linear_combination ((1 / 4 : ℂ) * saddle ^ 2) * hSub
  have hCubicReal : cubicCoupling * realPart = 2 * quadraticMagnitude * t / 3 := by
    have h1 : 3 * (cubicCoupling * realPart) = 8 * kappa * realPart ^ 2 := by
      calc 3 * (cubicCoupling * realPart) = (3 * cubicCoupling) * realPart := by ring
        _ = (8 * kappa * realPart) * realPart := by rw [hG3Rel]
        _ = 8 * kappa * realPart ^ 2 := by ring
    rw [hRealSq] at h1
    have hSimp : 8 * kappa * (quadraticMagnitude * t / (4 * kappa)) = 2 * quadraticMagnitude * t := by
      field_simp [hKappaNe]
      ring
    linarith
  have hReAction :
      (quarticConformalAction quadraticMagnitude cubicCoupling quarticCoupling saddle).re =
        quadraticMagnitude ^ 2 / (48 * kappa) * (8 * t ^ 2 - 12 * t + 3) := by
    rw [hActionReduced]
    have hBsq : (signBranch * imagMag) ^ 2 = quadraticMagnitude * (1 - t) / (4 * kappa) := by
      calc (signBranch * imagMag) ^ 2 = signBranch ^ 2 * imagMag ^ 2 := by ring
        _ = 1 * imagMag ^ 2 := by rw [hSign]
        _ = quadraticMagnitude * (1 - t) / (4 * kappa) := by rw [one_mul, hImagSq]
    have hExpr :
        ((1 / 4 : ℂ) * saddle ^ 2 * ((cubicCoupling : ℂ) * saddle - (quadraticMagnitude : ℂ))).re =
          (1 / 4 : ℝ) *
            ((realPart ^ 2 - (signBranch * imagMag) ^ 2) *
                (cubicCoupling * realPart - quadraticMagnitude) -
              2 * realPart * (signBranch * imagMag) ^ 2 * cubicCoupling) := by
      simp only [saddle, pow_two, Complex.div_ofNat_re, Complex.div_ofNat_im,
        Complex.add_re, Complex.add_im, Complex.sub_re, Complex.sub_im,
        Complex.mul_re, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im,
        Complex.I_re, Complex.I_im, Complex.one_re, Complex.one_im]
      ring
    rw [hExpr]
    have hRminusB : realPart ^ 2 - (signBranch * imagMag) ^ 2 =
        quadraticMagnitude * (2 * t - 1) / (4 * kappa) := by
      rw [hRealSq, hBsq]
      field_simp [hKappaNe]
      ring
    rw [hRminusB, hBsq]
    have hProd : realPart * cubicCoupling = 2 * quadraticMagnitude * t / 3 := by
      linarith [hCubicReal]
    calc (1 / 4 : ℝ) *
          (quadraticMagnitude * (2 * t - 1) / (4 * kappa) *
              (cubicCoupling * realPart - quadraticMagnitude) -
            2 * realPart * (quadraticMagnitude * (1 - t) / (4 * kappa)) * cubicCoupling)
        = (1 / 4 : ℝ) *
          (quadraticMagnitude * (2 * t - 1) / (4 * kappa) *
              (2 * quadraticMagnitude * t / 3 - quadraticMagnitude) -
            2 * (realPart * cubicCoupling) * (quadraticMagnitude * (1 - t) / (4 * kappa))) := by
            rw [hCubicReal]; ring
      _ = (1 / 4 : ℝ) *
          (quadraticMagnitude * (2 * t - 1) / (4 * kappa) *
              (2 * quadraticMagnitude * t / 3 - quadraticMagnitude) -
            2 * (2 * quadraticMagnitude * t / 3) * (quadraticMagnitude * (1 - t) / (4 * kappa))) := by
            rw [hProd]
      _ = quadraticMagnitude ^ 2 / (48 * kappa) * (8 * t ^ 2 - 12 * t + 3) := by
            field_simp [hKappaNe]
            ring
  have hImAction :
      (quarticConformalAction quadraticMagnitude cubicCoupling quarticCoupling saddle).im =
        -(signBranch * (quadraticMagnitude * cubicCoupling * imagMag * (1 - t)) / (4 * kappa)) := by
    rw [hActionReduced]
    have hBsq : (signBranch * imagMag) ^ 2 = quadraticMagnitude * (1 - t) / (4 * kappa) := by
      calc (signBranch * imagMag) ^ 2 = signBranch ^ 2 * imagMag ^ 2 := by ring
        _ = 1 * imagMag ^ 2 := by rw [hSign]
        _ = quadraticMagnitude * (1 - t) / (4 * kappa) := by rw [one_mul, hImagSq]
    have hExpr :
        ((1 / 4 : ℂ) * saddle ^ 2 * ((cubicCoupling : ℂ) * saddle - (quadraticMagnitude : ℂ))).im =
          (1 / 4 : ℝ) * (signBranch * imagMag) *
            ((realPart ^ 2 - (signBranch * imagMag) ^ 2) * cubicCoupling +
              2 * realPart * (cubicCoupling * realPart - quadraticMagnitude)) := by
      simp only [saddle, pow_two, Complex.div_ofNat_re, Complex.div_ofNat_im,
        Complex.add_re, Complex.add_im, Complex.sub_re, Complex.sub_im,
        Complex.mul_re, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im,
        Complex.I_re, Complex.I_im, Complex.one_re, Complex.one_im]
      ring
    rw [hExpr]
    have hRminusB : realPart ^ 2 - (signBranch * imagMag) ^ 2 =
        quadraticMagnitude * (2 * t - 1) / (4 * kappa) := by
      rw [hRealSq, hBsq]
      field_simp [hKappaNe]
      ring
    have hRealFromG3 : realPart = 3 * cubicCoupling / (8 * kappa) := rfl
    rw [hRminusB, hCubicReal, hRealFromG3]
    field_simp [hKappaNe]
    ring
  refine ⟨hDerivZero, ?_, ?_⟩
  · unfold morsePhase lorentzianExponent
    simp [Complex.mul_im, Complex.I_re, Complex.I_im, hReAction]
  · unfold morseHeight lorentzianExponent
    simp [Complex.mul_re, Complex.I_re, Complex.I_im, hImAction]

private lemma quartic_stokes_polynomial_factor (t : ℝ) :
    8 * t ^ 2 - 12 * t + 3 =
      8 * (t - quarticStokesCriticalCoupling) * (t - (3 + Real.sqrt 3) / 4) := by
  unfold quarticStokesCriticalCoupling
  have hSq3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  nlinarith [hSq3]

private lemma quartic_stokes_critical_bounds :
    0 < quarticStokesCriticalCoupling ∧
    quarticStokesCriticalCoupling < 1 ∧
    8 * quarticStokesCriticalCoupling ^ 2 - 12 * quarticStokesCriticalCoupling + 3 = 0 := by
  have hSq3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have hSqrtNonneg : 0 ≤ Real.sqrt 3 := Real.sqrt_nonneg 3
  have hSqrtLt3 : Real.sqrt 3 < 3 := by nlinarith
  have hSqrtGt1 : 1 < Real.sqrt 3 := by nlinarith
  unfold quarticStokesCriticalCoupling
  refine ⟨by linarith, by linarith, by nlinarith [hSq3]⟩

/--
Headline Theorem 1 (`Vibe.PicardLefschetzGHPThimbleFLTAndL52SignatureSelection.thm_picard_lefschetz_conformal_ghp_thimble_damping_and_quartic_stokes_ray`):
1. Exact quadratic Picard-Lefschetz thimble damping: along `z_+(r) = (r / √2) (1 + i)` (`+π / 4`),
   every positive mode `λ > 0` acquires `h = -(λ / 2) r² ≤ 0` (`< 0` for `r ≠ 0`) with `φ = 0`,
   along `z_-(r) = (r / √2) (1 - i)` (`-π / 4`), every Gibbons-Hawking-Perry negative mode
   `-μ < 0` acquires `h = -(μ / 2) r² ≤ 0` (`< 0` for `r ≠ 0`) with `φ = 0`, every Weyl zero
   mode `λ = 0` remains identically flat (`I(z) = 0`), and any finite multi-mode sum (instantiated
   explicitly at `(31, 31, 32)` for the curved `D₄` conformal-dilaton plus scalar Hessian) is
   simultaneously Gaussian-damped with zero oscillatory phase.
2. Exact nonlinear quartic conformal potential `S_L(u) = -(μ / 2) u² + g₃ u³ + g₄ u⁴` (`μ > 0`,
   `g₄ < 0`, `t = 9 g₃² / (16 μ (-g₄)) ∈ (0, 1)`): exact `HasDerivAt` critical points at
   `0, u_+, u_-`, exact closed-form Morse heights with opposite signs (`h(u_-) < 0 < h(u_+)` for
   `g₃ > 0`), and the exact Stokes ray iff theorem `φ(u_-) = 0 ↔ t = (3 - √3) / 4` with strict
   opposite phase signs on `(0, t_*)` vs `(t_*, 1)`.
-/
theorem thm_picard_lefschetz_conformal_ghp_thimble_damping_and_quartic_stokes_ray :
    -- (1) Quadratic GHP steepest-descent damping, Weyl zero-mode flatness, and (31, 31, 32) multi-mode cure
    ((∀ eigenvalue radius : ℝ,
        morseHeight (quadraticModeAction eigenvalue (positiveModeSteepestRay radius)) =
          -(eigenvalue / 2) * radius ^ 2 ∧
        morsePhase (quadraticModeAction eigenvalue (positiveModeSteepestRay radius)) = 0 ∧
        (0 < eigenvalue →
          morseHeight (quadraticModeAction eigenvalue (positiveModeSteepestRay radius)) ≤ 0 ∧
          (radius ≠ 0 →
            morseHeight (quadraticModeAction eigenvalue (positiveModeSteepestRay radius)) < 0))) ∧
     (∀ magnitude radius : ℝ,
        morseHeight (quadraticModeAction (-magnitude) (negativeModeSteepestRay radius)) =
          -(magnitude / 2) * radius ^ 2 ∧
        morsePhase (quadraticModeAction (-magnitude) (negativeModeSteepestRay radius)) = 0 ∧
        (0 < magnitude →
          morseHeight (quadraticModeAction (-magnitude) (negativeModeSteepestRay radius)) ≤ 0 ∧
          (radius ≠ 0 →
            morseHeight (quadraticModeAction (-magnitude) (negativeModeSteepestRay radius)) < 0))) ∧
     (∀ coordinate : ℂ,
        quadraticModeAction 0 coordinate = 0 ∧
        morseHeight (quadraticModeAction 0 coordinate) = 0 ∧
        morsePhase (quadraticModeAction 0 coordinate) = 0) ∧
     (∀ (positiveCount negativeCount zeroCount : ℕ)
        (positiveEigenvalues : Fin positiveCount → ℝ)
        (negativeMagnitudes : Fin negativeCount → ℝ),
        (∀ index : Fin positiveCount, 0 < positiveEigenvalues index) →
        (∀ index : Fin negativeCount, 0 < negativeMagnitudes index) →
        ∀ (positiveRadii : Fin positiveCount → ℝ)
          (negativeRadii : Fin negativeCount → ℝ)
          (zeroCoordinates : Fin zeroCount → ℂ),
          let action := multiModeQuadraticAction positiveCount negativeCount zeroCount
            positiveEigenvalues negativeMagnitudes
            (fun index => positiveModeSteepestRay (positiveRadii index))
            (fun index => negativeModeSteepestRay (negativeRadii index))
            zeroCoordinates
          morseHeight action =
            -(∑ index : Fin positiveCount,
                positiveEigenvalues index / 2 * positiveRadii index ^ 2) -
            (∑ index : Fin negativeCount,
                negativeMagnitudes index / 2 * negativeRadii index ^ 2) ∧
          morsePhase action = 0 ∧
          morseHeight action ≤ 0 ∧
          (((∃ index : Fin positiveCount, positiveRadii index ≠ 0) ∨
            (∃ index : Fin negativeCount, negativeRadii index ≠ 0)) →
            morseHeight action < 0)) ∧
     (∀ (physicalEigenvalues : Fin 31 → ℝ) (conformalMagnitudes : Fin 31 → ℝ),
        (∀ index : Fin 31, 0 < physicalEigenvalues index) →
        (∀ index : Fin 31, 0 < conformalMagnitudes index) →
        ∀ (physicalRadii : Fin 31 → ℝ) (conformalRadii : Fin 31 → ℝ)
          (weylZeroCoordinates : Fin 32 → ℂ),
          let action := multiModeQuadraticAction 31 31 32
            physicalEigenvalues conformalMagnitudes
            (fun index => positiveModeSteepestRay (physicalRadii index))
            (fun index => negativeModeSteepestRay (conformalRadii index))
            weylZeroCoordinates
          morseHeight action ≤ 0 ∧
          morsePhase action = 0 ∧
          (((∃ index : Fin 31, physicalRadii index ≠ 0) ∨
            (∃ index : Fin 31, conformalRadii index ≠ 0)) →
            morseHeight action < 0))) ∧
    -- (2) Exact nonlinear quartic saddles, Morse-height separation, and Stokes ray t_* = (3 - sqrt 3) / 4
    ((∀ quadraticMagnitude cubicCoupling quarticCoupling : ℝ,
        ∀ coordinate : ℂ,
          HasDerivAt (quarticConformalAction quadraticMagnitude cubicCoupling quarticCoupling)
            (quarticConformalActionDerivative
              quadraticMagnitude cubicCoupling quarticCoupling coordinate)
            coordinate) ∧
     (0 < quarticStokesCriticalCoupling ∧
      quarticStokesCriticalCoupling < 1 ∧
      8 * quarticStokesCriticalCoupling ^ 2 - 12 * quarticStokesCriticalCoupling + 3 = 0) ∧
     (∀ quadraticMagnitude cubicCoupling quarticCoupling : ℝ,
        0 < quadraticMagnitude → quarticCoupling < 0 →
        let t := quarticDimensionlessCoupling quadraticMagnitude cubicCoupling quarticCoupling
        0 < t → t < 1 →
        let uUpper := quarticComplexSaddleUpper quadraticMagnitude cubicCoupling quarticCoupling
        let uLower := quarticComplexSaddleLower quadraticMagnitude cubicCoupling quarticCoupling
        let actionLower :=
          quarticConformalAction quadraticMagnitude cubicCoupling quarticCoupling uLower
        let actionUpper :=
          quarticConformalAction quadraticMagnitude cubicCoupling quarticCoupling uUpper
        quarticConformalActionDerivative quadraticMagnitude cubicCoupling quarticCoupling 0 = 0 ∧
        quarticConformalActionDerivative
          quadraticMagnitude cubicCoupling quarticCoupling uUpper = 0 ∧
        quarticConformalActionDerivative
          quadraticMagnitude cubicCoupling quarticCoupling uLower = 0 ∧
        morsePhase actionLower =
          quadraticMagnitude ^ 2 / (48 * (-quarticCoupling)) * (8 * t ^ 2 - 12 * t + 3) ∧
        (0 < cubicCoupling → morseHeight actionLower < 0 ∧ 0 < morseHeight actionUpper) ∧
        (cubicCoupling < 0 → morseHeight actionUpper < 0 ∧ 0 < morseHeight actionLower) ∧
        (morsePhase actionLower = 0 ↔ t = quarticStokesCriticalCoupling) ∧
        (t < quarticStokesCriticalCoupling → 0 < morsePhase actionLower) ∧
        (quarticStokesCriticalCoupling < t → morsePhase actionLower < 0))) := by
  refine ⟨⟨positive_mode_steepest_damping,
           negative_mode_steepest_damping,
           zero_mode_weyl_flat,
           multi_mode_quadratic_thimble_damping,
           ?_⟩,
          ⟨quartic_conformal_action_has_deriv,
           quartic_stokes_critical_bounds,
           ?_⟩⟩
  · intro physicalEigenvalues conformalMagnitudes hPos hNeg
      physicalRadii conformalRadii weylZeroCoordinates
    have hMulti := multi_mode_quadratic_thimble_damping 31 31 32
      physicalEigenvalues conformalMagnitudes hPos hNeg
      physicalRadii conformalRadii weylZeroCoordinates
    exact ⟨hMulti.2.2.1, hMulti.2.1, hMulti.2.2.2⟩
  · intro quadraticMagnitude cubicCoupling quarticCoupling hMu hG4 t hTpos hTlt
      uUpper uLower actionLower actionUpper
    have hKappaPos : 0 < -quarticCoupling := by linarith
    have hUpperEval := quartic_saddle_eval_identity
      quadraticMagnitude cubicCoupling quarticCoupling 1 hMu hG4 (by norm_num) hTlt
    have hLowerEval := quartic_saddle_eval_identity
      quadraticMagnitude cubicCoupling quarticCoupling (-1) hMu hG4 (by norm_num) hTlt
    have hUpperEq : uUpper =
        ((3 * cubicCoupling / (8 * (-quarticCoupling)) : ℝ) : ℂ) +
          (((1 : ℝ) * Real.sqrt
              (quadraticMagnitude * (1 - t) / (4 * (-quarticCoupling))) : ℝ) : ℂ) * Complex.I := by
      dsimp only [uUpper, quarticComplexSaddleUpper, t]
      simp only [one_mul]
    have hLowerEq : uLower =
        ((3 * cubicCoupling / (8 * (-quarticCoupling)) : ℝ) : ℂ) +
          (((-1 : ℝ) * Real.sqrt
              (quadraticMagnitude * (1 - t) / (4 * (-quarticCoupling))) : ℝ) : ℂ) * Complex.I := by
      dsimp [uLower, quarticComplexSaddleLower, t]
      push_cast
      ring
    have hDeriv0 :
        quarticConformalActionDerivative quadraticMagnitude cubicCoupling quarticCoupling 0 = 0 := by
      unfold quarticConformalActionDerivative
      simp
    have hDerivUpper :
        quarticConformalActionDerivative quadraticMagnitude cubicCoupling quarticCoupling uUpper = 0 := by
      rw [hUpperEq]; exact hUpperEval.1
    have hDerivLower :
        quarticConformalActionDerivative quadraticMagnitude cubicCoupling quarticCoupling uLower = 0 := by
      rw [hLowerEq]; exact hLowerEval.1
    have hPhaseLower :
        morsePhase actionLower =
          quadraticMagnitude ^ 2 / (48 * (-quarticCoupling)) * (8 * t ^ 2 - 12 * t + 3) := by
      dsimp [actionLower]
      rw [hLowerEq]
      exact hLowerEval.2.1
    have hHeightLower :
        morseHeight actionLower =
          -(quadraticMagnitude * cubicCoupling *
              Real.sqrt (quadraticMagnitude * (1 - t) / (4 * (-quarticCoupling))) * (1 - t)) /
            (4 * (-quarticCoupling)) := by
      dsimp only [actionLower]
      rw [hLowerEq]
      have h := hLowerEval.2.2
      dsimp only [t]
      rw [h]
      ring
    have hHeightUpper :
        morseHeight actionUpper =
          (quadraticMagnitude * cubicCoupling *
              Real.sqrt (quadraticMagnitude * (1 - t) / (4 * (-quarticCoupling))) * (1 - t)) /
            (4 * (-quarticCoupling)) := by
      dsimp only [actionUpper]
      rw [hUpperEq]
      have h := hUpperEval.2.2
      dsimp only [t]
      rw [h]
      ring
    have hRadPos : 0 < quadraticMagnitude * (1 - t) / (4 * (-quarticCoupling)) := by
      have h1 : 0 < 1 - t := by linarith
      positivity
    have hSqrtPos : 0 < Real.sqrt (quadraticMagnitude * (1 - t) / (4 * (-quarticCoupling))) :=
      Real.sqrt_pos.mpr hRadPos
    have hOneMinusTPos : 0 < 1 - t := by linarith
    have hPrefPos : 0 < quadraticMagnitude ^ 2 / (48 * (-quarticCoupling)) := by positivity
    have hSq3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
    have hSqrt3Gt1 : 1 < Real.sqrt 3 := by nlinarith [Real.sqrt_nonneg 3]
    have hSecondRootGt1 : 1 < (3 + Real.sqrt 3) / 4 := by linarith
    have hSecondFactorNeg : t - (3 + Real.sqrt 3) / 4 < 0 := by linarith
    refine ⟨hDeriv0, hDerivUpper, hDerivLower, hPhaseLower, ?_, ?_, ?_, ?_, ?_⟩
    · intro hG3Pos
      have hMagPos :
          0 < quadraticMagnitude * cubicCoupling *
            Real.sqrt (quadraticMagnitude * (1 - t) / (4 * (-quarticCoupling))) * (1 - t) /
            (4 * (-quarticCoupling)) := by positivity
      rw [hHeightLower, hHeightUpper]
      have hNegEq :
          -(quadraticMagnitude * cubicCoupling *
              Real.sqrt (quadraticMagnitude * (1 - t) / (4 * (-quarticCoupling))) * (1 - t)) /
            (4 * (-quarticCoupling)) =
          -(quadraticMagnitude * cubicCoupling *
              Real.sqrt (quadraticMagnitude * (1 - t) / (4 * (-quarticCoupling))) * (1 - t) /
            (4 * (-quarticCoupling))) := by ring
      exact ⟨by linarith, hMagPos⟩
    · intro hG3Neg
      have hNegG3Pos : 0 < -cubicCoupling := by linarith
      have hMagPos :
          0 < quadraticMagnitude * (-cubicCoupling) *
            Real.sqrt (quadraticMagnitude * (1 - t) / (4 * (-quarticCoupling))) * (1 - t) /
            (4 * (-quarticCoupling)) := by positivity
      rw [hHeightLower, hHeightUpper]
      refine ⟨?_, ?_⟩
      · have : quadraticMagnitude * cubicCoupling *
            Real.sqrt (quadraticMagnitude * (1 - t) / (4 * (-quarticCoupling))) * (1 - t) /
            (4 * (-quarticCoupling)) =
          -(quadraticMagnitude * (-cubicCoupling) *
            Real.sqrt (quadraticMagnitude * (1 - t) / (4 * (-quarticCoupling))) * (1 - t) /
            (4 * (-quarticCoupling))) := by ring
        linarith
      · have : -(quadraticMagnitude * cubicCoupling *
            Real.sqrt (quadraticMagnitude * (1 - t) / (4 * (-quarticCoupling))) * (1 - t)) /
            (4 * (-quarticCoupling)) =
          quadraticMagnitude * (-cubicCoupling) *
            Real.sqrt (quadraticMagnitude * (1 - t) / (4 * (-quarticCoupling))) * (1 - t) /
            (4 * (-quarticCoupling)) := by ring
        linarith
    · rw [hPhaseLower, quartic_stokes_polynomial_factor]
      constructor
      · intro hZero
        rcases mul_eq_zero.mp hZero with hPrefZero | hPolyZero
        · linarith
        · rcases mul_eq_zero.mp hPolyZero with hFirst | hSecond
          · rcases mul_eq_zero.mp hFirst with hEight | hDiff
            · norm_num at hEight
            · linarith
          · linarith
      · intro hEq
        rw [hEq]
        ring
    · intro hLt
      rw [hPhaseLower, quartic_stokes_polynomial_factor]
      have hFirstNeg : t - quarticStokesCriticalCoupling < 0 := by linarith
      have hPolyPos : 0 < 8 * (t - quarticStokesCriticalCoupling) * (t - (3 + Real.sqrt 3) / 4) := by
        nlinarith
      exact mul_pos hPrefPos hPolyPos
    · intro hGt
      rw [hPhaseLower, quartic_stokes_polynomial_factor]
      have hFirstPos : 0 < t - quarticStokesCriticalCoupling := by linarith
      have hPolyNeg : 8 * (t - quarticStokesCriticalCoupling) * (t - (3 + Real.sqrt 3) / 4) < 0 := by
        nlinarith
      nlinarith

/-! ## Section 2: Discrete-Cutoff Minisuperspace Saddles, FLT Obstruction, and Robin / Bounce Cures -/

/-- Closed FLRW minisuperspace Lorentzian background action `S₀(N)` with Hubble scale `H`,
    initial squared scale factor `q₀ = a_min²`, and final squared scale factor `q₁ = a₁²`. -/
def minisuperspaceBackgroundAction (hubbleScale initialSquaredScale finalSquaredScale : ℝ)
    (lapse : ℂ) : ℂ :=
  ((2 * Real.pi ^ 2 : ℝ) : ℂ) *
    (((hubbleScale ^ 4 / 4 : ℝ) : ℂ) * lapse ^ 3 +
      ((3 * (1 - hubbleScale ^ 2 * (initialSquaredScale + finalSquaredScale) / 2) : ℝ) : ℂ) *
        lapse -
      ((3 * (finalSquaredScale - initialSquaredScale) ^ 2 / 4 : ℝ) : ℂ) / lapse)

/-- Exact complex lapse derivative `dS₀ / dN` on `ℂ \ {0}`. -/
def minisuperspaceBackgroundActionDerivative
    (hubbleScale initialSquaredScale finalSquaredScale : ℝ) (lapse : ℂ) : ℂ :=
  ((2 * Real.pi ^ 2 : ℝ) : ℂ) *
    (((3 * hubbleScale ^ 4 / 4 : ℝ) : ℂ) * lapse ^ 2 +
      ((3 * (1 - hubbleScale ^ 2 * (initialSquaredScale + finalSquaredScale) / 2) : ℝ) : ℂ) +
      ((3 * (finalSquaredScale - initialSquaredScale) ^ 2 / 4 : ℝ) : ℂ) / lapse ^ 2)

/-- Sub-horizon complex minisuperspace lapse saddle `N_{s₁, s₂}` for `0 ≤ Q₀ ≤ 1 < Q₁`. -/
def minisuperspaceSubHorizonSaddle
    (hubbleScale dimensionlessInitial dimensionlessFinal signOne signTwo : ℝ) : ℂ :=
  ((signOne * Real.sqrt (dimensionlessFinal - 1) / hubbleScale ^ 2 : ℝ) : ℂ) +
    ((signTwo * Real.sqrt (1 - dimensionlessInitial) / hubbleScale ^ 2 : ℝ) : ℂ) * Complex.I

/-- Super-bounce real Lorentzian saddle `N_{s₁, s₂}` for `1 ≤ Q₀ ≤ Q₁`. -/
def minisuperspaceRealBounceSaddle
    (hubbleScale dimensionlessInitial dimensionlessFinal signOne signTwo : ℝ) : ℂ :=
  (((signOne * Real.sqrt (dimensionlessFinal - 1) +
      signTwo * Real.sqrt (dimensionlessInitial - 1)) / hubbleScale ^ 2 : ℝ) : ℂ)

/-- Di Tucci-Lehners Robin / initial-momentum no-boundary action `S_Robin(N)`. -/
def diTucciLehnersRobinBackgroundAction (hubbleScale finalSquaredScale : ℝ) (lapse : ℂ) : ℂ :=
  ((2 * Real.pi ^ 2 : ℝ) : ℂ) *
    (((hubbleScale ^ 4 : ℝ) : ℂ) * lapse ^ 3 +
      ((3 * hubbleScale ^ 2 : ℝ) : ℂ) * Complex.I * lapse ^ 2 -
      ((3 * hubbleScale ^ 2 * finalSquaredScale : ℝ) : ℂ) * lapse -
      ((3 * finalSquaredScale : ℝ) : ℂ) * Complex.I)

/-- Exact derivative `dS_Robin / dN` of the Di Tucci-Lehners Robin action. -/
def diTucciLehnersRobinBackgroundActionDerivative
    (hubbleScale finalSquaredScale : ℝ) (lapse : ℂ) : ℂ :=
  ((2 * Real.pi ^ 2 : ℝ) : ℂ) *
    (((3 * hubbleScale ^ 4 : ℝ) : ℂ) * lapse ^ 2 +
      ((6 * hubbleScale ^ 2 : ℝ) : ℂ) * Complex.I * lapse -
      ((3 * hubbleScale ^ 2 * finalSquaredScale : ℝ) : ℂ))

/-- Möbius mode coordinate `w(u) = (u - i) / (u + i)` on the de Sitter saddle trajectory. -/
def tensorModeMobiusCoordinate (uCoordinate : ℂ) : ℂ :=
  (uCoordinate - Complex.I) / (uCoordinate + Complex.I)

/-- Regularity factor `f₁(u) = u + i (l + 1)` of the Hartle-Hawking mode `y₁`. -/
def tensorModeFactorPlus (angularMomentum : ℕ) (uCoordinate : ℂ) : ℂ :=
  uCoordinate + (((angularMomentum + 1 : ℕ) : ℝ) : ℂ) * Complex.I

/-- Regularity factor `f₂(u) = u - i (l + 1)` of the Feldbrugge-Lehners-Turok mode `y₂`. -/
def tensorModeFactorMinus (angularMomentum : ℕ) (uCoordinate : ℂ) : ℂ :=
  uCoordinate - (((angularMomentum + 1 : ℕ) : ℝ) : ℂ) * Complex.I

/-- Exact zero-cutoff (`Q₀ = 0`) tensor perturbation action coefficient `A₁₁^{FLT}` on `N_{+,+}`
    derived from the regular mode `y₂(w) = w^{-(l+2)/2} ((l + 2) w - l)`. -/
def tensorPerturbationCoefficientZeroCutoffFLT
    (hubbleScale dimensionlessFinal : ℝ) (angularMomentum : ℕ) : ℂ :=
  let uEnd : ℂ := (Real.sqrt (dimensionlessFinal - 1) : ℂ)
  let wEnd := tensorModeMobiusCoordinate uEnd
  let logDerivW :=
    (((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) / 2 * (1 - wEnd) /
      (wEnd * ((((angularMomentum + 2 : ℕ) : ℝ) : ℂ) * wEnd - ((angularMomentum : ℝ) : ℂ)))
  let derivWU := (2 : ℂ) * Complex.I / (uEnd + Complex.I) ^ 2
  ((1 + uEnd ^ 2) ^ 2 / ((hubbleScale ^ 2 : ℝ) : ℂ)) * (logDerivW * derivWU)

/-- Exact zero-cutoff (`Q₀ = 0`) tensor perturbation action coefficient `A₁₁^{HH}` on `N_{+,-}`
    derived from the regular mode `y₁(w) = w^{l/2} (l + 2 - l w)`. -/
def tensorPerturbationCoefficientZeroCutoffHartleHawking
    (hubbleScale dimensionlessFinal : ℝ) (angularMomentum : ℕ) : ℂ :=
  let uEnd : ℂ := (Real.sqrt (dimensionlessFinal - 1) : ℂ)
  let wEnd := tensorModeMobiusCoordinate uEnd
  let logDerivW :=
    (((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) / 2 * (1 - wEnd) /
      (wEnd * ((((angularMomentum + 2 : ℕ) : ℝ) : ℂ) - ((angularMomentum : ℝ) : ℂ) * wEnd))
  let derivWU := (2 : ℂ) * Complex.I / (uEnd + Complex.I) ^ 2
  ((1 + uEnd ^ 2) ^ 2 / ((hubbleScale ^ 2 : ℝ) : ℂ)) * (logDerivW * derivWU)

/-- Exact boundary-matrix determinant factor `Δ_l(u₀, u₁)` for finite cutoff `Q₀ > 0` (`H = 1`). -/
def tensorPerturbationMatrixDenominator (angularMomentum : ℕ) (uStart uEnd : ℂ) : ℂ :=
  (tensorModeMobiusCoordinate uStart / tensorModeMobiusCoordinate uEnd) ^ (angularMomentum + 1) *
      tensorModeFactorPlus angularMomentum uStart * tensorModeFactorMinus angularMomentum uEnd -
    tensorModeFactorMinus angularMomentum uStart * tensorModeFactorPlus angularMomentum uEnd

/-- Initial-slice tensor perturbation boundary entry `A₀₀(u₀, u₁, l)` (`H = 1`). -/
def tensorPerturbationMatrix00 (angularMomentum : ℕ) (uStart uEnd : ℂ) : ℂ :=
  (((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) * (1 + uStart ^ 2) *
    ((tensorModeMobiusCoordinate uStart / tensorModeMobiusCoordinate uEnd) ^ (angularMomentum + 1) *
        tensorModeFactorMinus angularMomentum uEnd -
      tensorModeFactorPlus angularMomentum uEnd) /
    tensorPerturbationMatrixDenominator angularMomentum uStart uEnd

/-- Final-slice Dirichlet tensor perturbation boundary entry `A₁₁(u₀, u₁, l)` (`H = 1`). -/
def tensorPerturbationMatrix11 (angularMomentum : ℕ) (uStart uEnd : ℂ) : ℂ :=
  -(((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) * (1 + uEnd ^ 2) *
    ((tensorModeMobiusCoordinate uStart / tensorModeMobiusCoordinate uEnd) ^ (angularMomentum + 1) *
        tensorModeFactorPlus angularMomentum uStart -
      tensorModeFactorMinus angularMomentum uStart) /
    tensorPerturbationMatrixDenominator angularMomentum uStart uEnd

/-- Squared off-diagonal Wronskian boundary entry `A₀₁²(u₀, u₁, l)` (`H = 1`). -/
def tensorPerturbationMatrix01Squared (angularMomentum : ℕ) (uStart uEnd : ℂ) : ℂ :=
  -(((4 * (angularMomentum * (angularMomentum + 1) * (angularMomentum + 2)) ^ 2 : ℕ) : ℝ) : ℂ) *
    (1 + uStart ^ 2) * (1 + uEnd ^ 2) *
    (tensorModeMobiusCoordinate uStart / tensorModeMobiusCoordinate uEnd) ^ (angularMomentum + 1) /
    tensorPerturbationMatrixDenominator angularMomentum uStart uEnd ^ 2

/-- Effective final-slice exponent `I_eff = (1 / 2) [i A₁₁ - A₀₁² / (α₀ - i A₀₀)]` obtained by
    integrating out `φ₀` against `Ψ₀(φ₀) = exp(-(1 / 2) α₀ φ₀²)`. -/
def tensorGaussianInitialStateEffectiveExponent
    (initialWidth : ℝ) (angularMomentum : ℕ) (uStart uEnd : ℂ) : ℂ :=
  (1 / 2 : ℂ) *
    (Complex.I * tensorPerturbationMatrix11 angularMomentum uStart uEnd -
      tensorPerturbationMatrix01Squared angularMomentum uStart uEnd /
        ((initialWidth : ℂ) - Complex.I * tensorPerturbationMatrix00 angularMomentum uStart uEnd))

/-- Reduced conjugate-point-free algebraic form of `I_eff(α₀, l, u₀, u₁)` after exact cancellation
    of `Δ_l(u₀, u₁)`. -/
def tensorGaussianInitialStateReducedExponent
    (initialWidth : ℝ) (angularMomentum : ℕ) (uStart uEnd : ℂ) : ℂ :=
  let c0 : ℂ := (((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) * (1 + uStart ^ 2)
  let c1 : ℂ := (((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) * (1 + uEnd ^ 2)
  let ratioPower :=
    (tensorModeMobiusCoordinate uStart / tensorModeMobiusCoordinate uEnd) ^ (angularMomentum + 1)
  let branchOne := (initialWidth : ℂ) * tensorModeFactorPlus angularMomentum uStart - Complex.I * c0
  let branchTwo := (initialWidth : ℂ) * tensorModeFactorMinus angularMomentum uStart - Complex.I * c0
  (-Complex.I * c1 / 2) *
    (ratioPower * branchOne - branchTwo) /
    (ratioPower * tensorModeFactorMinus angularMomentum uEnd * branchOne -
      tensorModeFactorPlus angularMomentum uEnd * branchTwo)

/-- Discrete lattice Gaussian initial width `α₀(Q₀, l) = √(Q₀ l (l + 2))` (`H = 1`). -/
def latticeGaussianInitialWidth (dimensionlessInitial : ℝ) (angularMomentum : ℕ) : ℝ :=
  Real.sqrt (dimensionlessInitial * ((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ))

private lemma minisuperspace_background_has_deriv
    (hubbleScale initialSquaredScale finalSquaredScale : ℝ) (lapse : ℂ) (hNe : lapse ≠ 0) :
    HasDerivAt
      (minisuperspaceBackgroundAction hubbleScale initialSquaredScale finalSquaredScale)
      (minisuperspaceBackgroundActionDerivative
        hubbleScale initialSquaredScale finalSquaredScale lapse)
      lapse := by
  unfold minisuperspaceBackgroundAction minisuperspaceBackgroundActionDerivative
  have h1 : HasDerivAt (fun z : ℂ => ((hubbleScale ^ 4 / 4 : ℝ) : ℂ) * z ^ 3)
      (((hubbleScale ^ 4 / 4 : ℝ) : ℂ) * ((3 : ℕ) * lapse ^ (3 - 1))) lapse :=
    (hasDerivAt_pow 3 lapse).const_mul _
  have h2 : HasDerivAt
      (fun z : ℂ =>
        ((3 * (1 - hubbleScale ^ 2 * (initialSquaredScale + finalSquaredScale) / 2) : ℝ) : ℂ) * z)
      (((3 * (1 - hubbleScale ^ 2 * (initialSquaredScale + finalSquaredScale) / 2) : ℝ) : ℂ) * 1)
      lapse :=
    (hasDerivAt_id lapse).const_mul _
  have hInv : HasDerivAt (fun z : ℂ => z⁻¹) (-(lapse ^ 2)⁻¹) lapse := hasDerivAt_inv hNe
  have h3 : HasDerivAt
      (fun z : ℂ => ((3 * (finalSquaredScale - initialSquaredScale) ^ 2 / 4 : ℝ) : ℂ) / z)
      (((3 * (finalSquaredScale - initialSquaredScale) ^ 2 / 4 : ℝ) : ℂ) * (-(lapse ^ 2)⁻¹))
      lapse := by
    have hMul := hInv.const_mul ((3 * (finalSquaredScale - initialSquaredScale) ^ 2 / 4 : ℝ) : ℂ)
    have hFn : (fun z : ℂ => ((3 * (finalSquaredScale - initialSquaredScale) ^ 2 / 4 : ℝ) : ℂ) * z⁻¹) =
        (fun z : ℂ => ((3 * (finalSquaredScale - initialSquaredScale) ^ 2 / 4 : ℝ) : ℂ) / z) := by
      funext z; exact (div_eq_mul_inv _ z).symm
    rwa [hFn] at hMul
  have hInner := (h1.add h2).sub h3
  have hFull := hInner.const_mul ((2 * Real.pi ^ 2 : ℝ) : ℂ)
  convert hFull using 1
  push_cast
  field_simp [hNe]
  ring

private lemma di_tucci_lehners_robin_has_deriv
    (hubbleScale finalSquaredScale : ℝ) (lapse : ℂ) :
    HasDerivAt (diTucciLehnersRobinBackgroundAction hubbleScale finalSquaredScale)
      (diTucciLehnersRobinBackgroundActionDerivative hubbleScale finalSquaredScale lapse)
      lapse := by
  unfold diTucciLehnersRobinBackgroundAction diTucciLehnersRobinBackgroundActionDerivative
  have h1 : HasDerivAt (fun z : ℂ => ((hubbleScale ^ 4 : ℝ) : ℂ) * z ^ 3)
      (((hubbleScale ^ 4 : ℝ) : ℂ) * ((3 : ℕ) * lapse ^ (3 - 1))) lapse :=
    (hasDerivAt_pow 3 lapse).const_mul _
  have h2 : HasDerivAt (fun z : ℂ => ((3 * hubbleScale ^ 2 : ℝ) : ℂ) * Complex.I * z ^ 2)
      (((3 * hubbleScale ^ 2 : ℝ) : ℂ) * Complex.I * ((2 : ℕ) * lapse ^ (2 - 1))) lapse :=
    (hasDerivAt_pow 2 lapse).const_mul _
  have h3 : HasDerivAt (fun z : ℂ => ((3 * hubbleScale ^ 2 * finalSquaredScale : ℝ) : ℂ) * z)
      (((3 * hubbleScale ^ 2 * finalSquaredScale : ℝ) : ℂ) * 1) lapse :=
    (hasDerivAt_id lapse).const_mul _
  have h4 : HasDerivAt (fun _ : ℂ => ((3 * finalSquaredScale : ℝ) : ℂ) * Complex.I) 0 lapse :=
    hasDerivAt_const lapse _
  have hFull := (((h1.add h2).sub h3).sub h4).const_mul ((2 * Real.pi ^ 2 : ℝ) : ℂ)
  convert hFull using 1
  push_cast
  ring

private lemma minisuperspace_sub_horizon_saddle_eval
    (hubbleScale dimensionlessInitial dimensionlessFinal signOne signTwo : ℝ)
    (hH : 0 < hubbleScale)
    (_hQ0Nonneg : 0 ≤ dimensionlessInitial) (hQ0Le : dimensionlessInitial ≤ 1)
    (hQ1Gt : 1 < dimensionlessFinal)
    (hS1 : signOne ^ 2 = 1) (hS2 : signTwo ^ 2 = 1) :
    let q0 := dimensionlessInitial / hubbleScale ^ 2
    let q1 := dimensionlessFinal / hubbleScale ^ 2
    let lapse :=
      minisuperspaceSubHorizonSaddle hubbleScale dimensionlessInitial dimensionlessFinal
        signOne signTwo
    lapse ≠ 0 ∧
    lapse.re = signOne * Real.sqrt (dimensionlessFinal - 1) / hubbleScale ^ 2 ∧
    lapse.im = signTwo * Real.sqrt (1 - dimensionlessInitial) / hubbleScale ^ 2 ∧
    minisuperspaceBackgroundActionDerivative hubbleScale q0 q1 lapse = 0 ∧
    morseHeight (minisuperspaceBackgroundAction hubbleScale q0 q1 lapse) =
      -(4 * Real.pi ^ 2 * signTwo / hubbleScale ^ 2) * (1 - dimensionlessInitial) *
        Real.sqrt (1 - dimensionlessInitial) := by
  intro q0 q1 lapse
  have hHne : hubbleScale ≠ 0 := ne_of_gt hH
  have hH2pos : 0 < hubbleScale ^ 2 := by positivity
  have hH2ne : hubbleScale ^ 2 ≠ 0 := ne_of_gt hH2pos
  have hR1pos : 0 < Real.sqrt (dimensionlessFinal - 1) :=
    Real.sqrt_pos.mpr (by linarith)
  have hR1sq : Real.sqrt (dimensionlessFinal - 1) ^ 2 = dimensionlessFinal - 1 :=
    Real.sq_sqrt (by linarith)
  have hR0sq : Real.sqrt (1 - dimensionlessInitial) ^ 2 = 1 - dimensionlessInitial :=
    Real.sq_sqrt (by linarith)
  have hLapseRe : lapse.re = signOne * Real.sqrt (dimensionlessFinal - 1) / hubbleScale ^ 2 := by
    dsimp [lapse, minisuperspaceSubHorizonSaddle]
    simp only [Complex.mul_re, Complex.ofReal_re, Complex.ofReal_im, Complex.I_re,
      Complex.I_im]
    ring
  have hLapseIm : lapse.im = signTwo * Real.sqrt (1 - dimensionlessInitial) / hubbleScale ^ 2 := by
    dsimp [lapse, minisuperspaceSubHorizonSaddle]
    simp only [Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im, Complex.I_re,
      Complex.I_im]
    ring
  have hLapseNe : lapse ≠ 0 := by
    intro hZero
    have hReZero : lapse.re = 0 := by rw [hZero]; exact Complex.zero_re
    rw [hLapseRe] at hReZero
    have hNumZero : signOne * Real.sqrt (dimensionlessFinal - 1) = 0 :=
      (div_eq_zero_iff.mp hReZero).resolve_right hH2ne
    rcases mul_eq_zero.mp hNumZero with hS1Zero | hR1Zero
    · nlinarith [hS1]
    · linarith
  let u : ℂ := ((hubbleScale ^ 2 : ℝ) : ℂ) * lapse
  have hHCne : (hubbleScale : ℂ) ≠ 0 := by exact_mod_cast hHne
  have hUeq : u = ((signOne * Real.sqrt (dimensionlessFinal - 1) : ℝ) : ℂ) +
      ((signTwo * Real.sqrt (1 - dimensionlessInitial) : ℝ) : ℂ) * Complex.I := by
    dsimp [u, lapse, minisuperspaceSubHorizonSaddle]
    push_cast
    field_simp [hHCne]
  have hUquartic :
      u ^ 4 + ((4 - 2 * (dimensionlessInitial + dimensionlessFinal) : ℝ) : ℂ) * u ^ 2 +
        (((dimensionlessFinal - dimensionlessInitial) ^ 2 : ℝ) : ℂ) = 0 := by
    have hUsq :
        u ^ 2 - ((dimensionlessInitial + dimensionlessFinal - 2 : ℝ) : ℂ) =
          ((2 * signOne * signTwo * Real.sqrt (dimensionlessFinal - 1) *
            Real.sqrt (1 - dimensionlessInitial) : ℝ) : ℂ) * Complex.I := by
      rw [hUeq]
      apply Complex.ext
      · simp only [pow_two, Complex.add_re, Complex.add_im, Complex.sub_re,
          Complex.mul_re, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im, Complex.I_re,
          Complex.I_im]
        have h1 : (signOne * Real.sqrt (dimensionlessFinal - 1)) ^ 2 = dimensionlessFinal - 1 := by
          calc (signOne * Real.sqrt (dimensionlessFinal - 1)) ^ 2
              = signOne ^ 2 * Real.sqrt (dimensionlessFinal - 1) ^ 2 := by ring
            _ = 1 * (dimensionlessFinal - 1) := by rw [hS1, hR1sq]
            _ = dimensionlessFinal - 1 := one_mul _
        have h2 : (signTwo * Real.sqrt (1 - dimensionlessInitial)) ^ 2 =
            1 - dimensionlessInitial := by
          calc (signTwo * Real.sqrt (1 - dimensionlessInitial)) ^ 2
              = signTwo ^ 2 * Real.sqrt (1 - dimensionlessInitial) ^ 2 := by ring
            _ = 1 * (1 - dimensionlessInitial) := by rw [hS2, hR0sq]
            _ = 1 - dimensionlessInitial := one_mul _
        nlinarith [h1, h2]
      · simp only [pow_two, Complex.add_re, Complex.add_im, Complex.sub_im,
          Complex.mul_re, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im, Complex.I_re,
          Complex.I_im]
        ring
    have hSqEq : (u ^ 2 - ((dimensionlessInitial + dimensionlessFinal - 2 : ℝ) : ℂ)) ^ 2 =
        ((-4 * (dimensionlessFinal - 1) * (1 - dimensionlessInitial) : ℝ) : ℂ) := by
      rw [hUsq]
      apply Complex.ext
      · simp only [pow_two, Complex.mul_re, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im,
          Complex.I_re, Complex.I_im]
        have hProd : (signOne * signTwo * Real.sqrt (dimensionlessFinal - 1) *
            Real.sqrt (1 - dimensionlessInitial)) ^ 2 =
            (dimensionlessFinal - 1) * (1 - dimensionlessInitial) := by
          calc (signOne * signTwo * Real.sqrt (dimensionlessFinal - 1) *
                Real.sqrt (1 - dimensionlessInitial)) ^ 2
              = signOne ^ 2 * signTwo ^ 2 * Real.sqrt (dimensionlessFinal - 1) ^ 2 *
                Real.sqrt (1 - dimensionlessInitial) ^ 2 := by ring
            _ = 1 * 1 * (dimensionlessFinal - 1) * (1 - dimensionlessInitial) := by
                rw [hS1, hS2, hR1sq, hR0sq]
            _ = (dimensionlessFinal - 1) * (1 - dimensionlessInitial) := by ring
        nlinarith [hProd]
      · simp only [pow_two, Complex.mul_re, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im,
          Complex.I_re, Complex.I_im]
        ring
    have hDiff : u ^ 4 + ((4 - 2 * (dimensionlessInitial + dimensionlessFinal) : ℝ) : ℂ) * u ^ 2 +
        (((dimensionlessFinal - dimensionlessInitial) ^ 2 : ℝ) : ℂ) =
        (u ^ 2 - ((dimensionlessInitial + dimensionlessFinal - 2 : ℝ) : ℂ)) ^ 2 -
          ((-4 * (dimensionlessFinal - 1) * (1 - dimensionlessInitial) : ℝ) : ℂ) := by
      push_cast
      ring
    rw [hDiff, hSqEq, sub_self]
  have hLapseCne : lapse ≠ 0 := hLapseNe
  have hDerivZero : minisuperspaceBackgroundActionDerivative hubbleScale q0 q1 lapse = 0 := by
    unfold minisuperspaceBackgroundActionDerivative
    dsimp only [q0, q1]
    have hFactor :
        ((3 * hubbleScale ^ 4 / 4 : ℝ) : ℂ) * lapse ^ 2 +
          ((3 * (1 - hubbleScale ^ 2 *
              (dimensionlessInitial / hubbleScale ^ 2 + dimensionlessFinal / hubbleScale ^ 2) /
              2) : ℝ) : ℂ) +
          ((3 * (dimensionlessFinal / hubbleScale ^ 2 - dimensionlessInitial / hubbleScale ^ 2) ^
              2 / 4 : ℝ) : ℂ) / lapse ^ 2 =
        (3 / (4 * (hubbleScale : ℂ) ^ 4 * lapse ^ 2)) *
          (u ^ 4 + ((4 - 2 * (dimensionlessInitial + dimensionlessFinal) : ℝ) : ℂ) * u ^ 2 +
            (((dimensionlessFinal - dimensionlessInitial) ^ 2 : ℝ) : ℂ)) := by
      dsimp only [u]
      push_cast
      field_simp [hHCne, hLapseCne]
      ring
    rw [hFactor, hUquartic, mul_zero, mul_zero]
  have hUne : u ≠ 0 := mul_ne_zero (by exact_mod_cast hH2ne) hLapseCne
  have hActionEval :
      minisuperspaceBackgroundAction hubbleScale q0 q1 lapse =
        ((2 * Real.pi ^ 2 / hubbleScale ^ 2 : ℝ) : ℂ) *
          (u ^ 3 + ((3 * (2 - dimensionlessInitial - dimensionlessFinal) : ℝ) : ℂ) * u) := by
    unfold minisuperspaceBackgroundAction
    dsimp only [q0, q1]
    have hStep :
        ((hubbleScale ^ 4 / 4 : ℝ) : ℂ) * lapse ^ 3 +
          ((3 * (1 - hubbleScale ^ 2 *
              (dimensionlessInitial / hubbleScale ^ 2 + dimensionlessFinal / hubbleScale ^ 2) /
              2) : ℝ) : ℂ) * lapse -
          ((3 * (dimensionlessFinal / hubbleScale ^ 2 - dimensionlessInitial / hubbleScale ^ 2) ^
              2 / 4 : ℝ) : ℂ) / lapse =
        (1 / (hubbleScale : ℂ) ^ 2) *
          (u ^ 3 + ((3 * (2 - dimensionlessInitial - dimensionlessFinal) : ℝ) : ℂ) * u) -
        (3 / (4 * (hubbleScale : ℂ) ^ 2 * u)) *
          (u ^ 4 + ((4 - 2 * (dimensionlessInitial + dimensionlessFinal) : ℝ) : ℂ) * u ^ 2 +
            (((dimensionlessFinal - dimensionlessInitial) ^ 2 : ℝ) : ℂ)) := by
      dsimp only [u]
      push_cast
      field_simp [hHCne, hLapseCne]
      ring
    rw [hStep, hUquartic, mul_zero, sub_zero]
    push_cast
    ring
  have hCubicIm :
      (u ^ 3 + ((3 * (2 - dimensionlessInitial - dimensionlessFinal) : ℝ) : ℂ) * u).im =
        2 * signTwo * (1 - dimensionlessInitial) * Real.sqrt (1 - dimensionlessInitial) := by
    rw [hUeq]
    have hExpr :
        ((((signOne * Real.sqrt (dimensionlessFinal - 1) : ℝ) : ℂ) +
            ((signTwo * Real.sqrt (1 - dimensionlessInitial) : ℝ) : ℂ) * Complex.I) ^ 3 +
          ((3 * (2 - dimensionlessInitial - dimensionlessFinal) : ℝ) : ℂ) *
            (((signOne * Real.sqrt (dimensionlessFinal - 1) : ℝ) : ℂ) +
              ((signTwo * Real.sqrt (1 - dimensionlessInitial) : ℝ) : ℂ) * Complex.I)).im =
        (signTwo * Real.sqrt (1 - dimensionlessInitial)) *
          (3 * (signOne * Real.sqrt (dimensionlessFinal - 1)) ^ 2 -
            (signTwo * Real.sqrt (1 - dimensionlessInitial)) ^ 2 +
            3 * (2 - dimensionlessInitial - dimensionlessFinal)) := by
      simp only [pow_succ, pow_zero, one_mul, Complex.add_re, Complex.add_im,
        Complex.mul_re, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im,
        Complex.I_re, Complex.I_im]
      ring
    rw [hExpr]
    have h1 : (signOne * Real.sqrt (dimensionlessFinal - 1)) ^ 2 = dimensionlessFinal - 1 := by
      calc (signOne * Real.sqrt (dimensionlessFinal - 1)) ^ 2
          = signOne ^ 2 * Real.sqrt (dimensionlessFinal - 1) ^ 2 := by ring
        _ = 1 * (dimensionlessFinal - 1) := by rw [hS1, hR1sq]
        _ = dimensionlessFinal - 1 := one_mul _
    have h2 : (signTwo * Real.sqrt (1 - dimensionlessInitial)) ^ 2 = 1 - dimensionlessInitial := by
      calc (signTwo * Real.sqrt (1 - dimensionlessInitial)) ^ 2
          = signTwo ^ 2 * Real.sqrt (1 - dimensionlessInitial) ^ 2 := by ring
        _ = 1 * (1 - dimensionlessInitial) := by rw [hS2, hR0sq]
        _ = 1 - dimensionlessInitial := one_mul _
    rw [h1, h2]
    ring
  have hHeight :
      morseHeight (minisuperspaceBackgroundAction hubbleScale q0 q1 lapse) =
        -(4 * Real.pi ^ 2 * signTwo / hubbleScale ^ 2) * (1 - dimensionlessInitial) *
          Real.sqrt (1 - dimensionlessInitial) := by
    unfold morseHeight lorentzianExponent
    rw [hActionEval]
    simp only [Complex.mul_re, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im,
      Complex.I_re, Complex.I_im, zero_mul, sub_zero, one_mul]
    rw [hCubicIm]
    ring
  exact ⟨hLapseNe, hLapseRe, hLapseIm, hDerivZero, hHeight⟩

private lemma minisuperspace_real_bounce_saddle_eval
    (hubbleScale dimensionlessInitial dimensionlessFinal signOne signTwo : ℝ)
    (hH : 0 < hubbleScale)
    (hQ0Ge : 1 ≤ dimensionlessInitial) (hQ0Lt : dimensionlessInitial < dimensionlessFinal)
    (hS1 : signOne ^ 2 = 1) (hS2 : signTwo ^ 2 = 1) :
    let q0 := dimensionlessInitial / hubbleScale ^ 2
    let q1 := dimensionlessFinal / hubbleScale ^ 2
    let lapse :=
      minisuperspaceRealBounceSaddle hubbleScale dimensionlessInitial dimensionlessFinal
        signOne signTwo
    lapse ≠ 0 ∧
    lapse.im = 0 ∧
    minisuperspaceBackgroundActionDerivative hubbleScale q0 q1 lapse = 0 ∧
    morseHeight (minisuperspaceBackgroundAction hubbleScale q0 q1 lapse) = 0 := by
  intro q0 q1 lapse
  have hHne : hubbleScale ≠ 0 := ne_of_gt hH
  have hH2ne : hubbleScale ^ 2 ≠ 0 := pow_ne_zero 2 hHne
  have hR1sq : Real.sqrt (dimensionlessFinal - 1) ^ 2 = dimensionlessFinal - 1 :=
    Real.sq_sqrt (by linarith)
  have hR0sq : Real.sqrt (dimensionlessInitial - 1) ^ 2 = dimensionlessInitial - 1 :=
    Real.sq_sqrt (by linarith)
  have hR1gtR0 : Real.sqrt (dimensionlessInitial - 1) < Real.sqrt (dimensionlessFinal - 1) :=
    Real.sqrt_lt_sqrt (by linarith) (by linarith)
  have hR0nonneg : 0 ≤ Real.sqrt (dimensionlessInitial - 1) := Real.sqrt_nonneg _
  have hR1pos : 0 < Real.sqrt (dimensionlessFinal - 1) := by linarith
  have hNumNe :
      signOne * Real.sqrt (dimensionlessFinal - 1) +
        signTwo * Real.sqrt (dimensionlessInitial - 1) ≠ 0 := by
    intro hZero
    have hNeg : signOne * Real.sqrt (dimensionlessFinal - 1) =
        -(signTwo * Real.sqrt (dimensionlessInitial - 1)) :=
      eq_neg_of_add_eq_zero_left hZero
    have hSq : (signOne * Real.sqrt (dimensionlessFinal - 1)) ^ 2 =
        (signTwo * Real.sqrt (dimensionlessInitial - 1)) ^ 2 := by
      rw [hNeg]; ring
    have h1 : (signOne * Real.sqrt (dimensionlessFinal - 1)) ^ 2 = dimensionlessFinal - 1 := by
      calc (signOne * Real.sqrt (dimensionlessFinal - 1)) ^ 2
          = signOne ^ 2 * Real.sqrt (dimensionlessFinal - 1) ^ 2 := by ring
        _ = 1 * (dimensionlessFinal - 1) := by rw [hS1, hR1sq]
        _ = dimensionlessFinal - 1 := one_mul _
    have h2 : (signTwo * Real.sqrt (dimensionlessInitial - 1)) ^ 2 = dimensionlessInitial - 1 := by
      calc (signTwo * Real.sqrt (dimensionlessInitial - 1)) ^ 2
          = signTwo ^ 2 * Real.sqrt (dimensionlessInitial - 1) ^ 2 := by ring
        _ = 1 * (dimensionlessInitial - 1) := by rw [hS2, hR0sq]
        _ = dimensionlessInitial - 1 := one_mul _
    linarith
  have hLapseNe : lapse ≠ 0 := by
    dsimp [lapse, minisuperspaceRealBounceSaddle]
    exact_mod_cast div_ne_zero hNumNe hH2ne
  have hLapseIm : lapse.im = 0 :=
    Complex.ofReal_im _
  let uReal : ℝ := signOne * Real.sqrt (dimensionlessFinal - 1) +
    signTwo * Real.sqrt (dimensionlessInitial - 1)
  have hUquarticReal :
      uReal ^ 4 + (4 - 2 * (dimensionlessInitial + dimensionlessFinal)) * uReal ^ 2 +
        (dimensionlessFinal - dimensionlessInitial) ^ 2 = 0 := by
    have hUsq : uReal ^ 2 - (dimensionlessInitial + dimensionlessFinal - 2) =
        2 * signOne * signTwo * Real.sqrt (dimensionlessFinal - 1) *
          Real.sqrt (dimensionlessInitial - 1) := by
      dsimp [uReal]
      have h1 : (signOne * Real.sqrt (dimensionlessFinal - 1)) ^ 2 = dimensionlessFinal - 1 := by
        calc (signOne * Real.sqrt (dimensionlessFinal - 1)) ^ 2
            = signOne ^ 2 * Real.sqrt (dimensionlessFinal - 1) ^ 2 := by ring
          _ = 1 * (dimensionlessFinal - 1) := by rw [hS1, hR1sq]
          _ = dimensionlessFinal - 1 := one_mul _
      have h2 : (signTwo * Real.sqrt (dimensionlessInitial - 1)) ^ 2 =
          dimensionlessInitial - 1 := by
        calc (signTwo * Real.sqrt (dimensionlessInitial - 1)) ^ 2
            = signTwo ^ 2 * Real.sqrt (dimensionlessInitial - 1) ^ 2 := by ring
          _ = 1 * (dimensionlessInitial - 1) := by rw [hS2, hR0sq]
          _ = dimensionlessInitial - 1 := one_mul _
      nlinarith [h1, h2]
    have hSq : (uReal ^ 2 - (dimensionlessInitial + dimensionlessFinal - 2)) ^ 2 =
        4 * (dimensionlessFinal - 1) * (dimensionlessInitial - 1) := by
      rw [hUsq]
      calc (2 * signOne * signTwo * Real.sqrt (dimensionlessFinal - 1) *
              Real.sqrt (dimensionlessInitial - 1)) ^ 2
          = 4 * signOne ^ 2 * signTwo ^ 2 * Real.sqrt (dimensionlessFinal - 1) ^ 2 *
              Real.sqrt (dimensionlessInitial - 1) ^ 2 := by ring
        _ = 4 * 1 * 1 * (dimensionlessFinal - 1) * (dimensionlessInitial - 1) := by
              rw [hS1, hS2, hR1sq, hR0sq]
        _ = 4 * (dimensionlessFinal - 1) * (dimensionlessInitial - 1) := by ring
    nlinarith [hSq]
  have hHCne : (hubbleScale : ℂ) ≠ 0 := by exact_mod_cast hHne
  have hDerivZero : minisuperspaceBackgroundActionDerivative hubbleScale q0 q1 lapse = 0 := by
    unfold minisuperspaceBackgroundActionDerivative
    dsimp only [q0, q1, lapse, minisuperspaceRealBounceSaddle]
    have hFactor :
        ((3 * hubbleScale ^ 4 / 4 : ℝ) : ℂ) * ((uReal / hubbleScale ^ 2 : ℝ) : ℂ) ^ 2 +
          ((3 * (1 - hubbleScale ^ 2 *
              (dimensionlessInitial / hubbleScale ^ 2 + dimensionlessFinal / hubbleScale ^ 2) /
              2) : ℝ) : ℂ) +
          ((3 * (dimensionlessFinal / hubbleScale ^ 2 - dimensionlessInitial / hubbleScale ^ 2) ^
              2 / 4 : ℝ) : ℂ) / ((uReal / hubbleScale ^ 2 : ℝ) : ℂ) ^ 2 =
        ((3 / (4 * uReal ^ 2) *
          (uReal ^ 4 + (4 - 2 * (dimensionlessInitial + dimensionlessFinal)) * uReal ^ 2 +
            (dimensionlessFinal - dimensionlessInitial) ^ 2) : ℝ) : ℂ) := by
      have hUrealCne : (uReal : ℂ) ≠ 0 := by exact_mod_cast hNumNe
      push_cast
      field_simp [hHCne, hUrealCne]
      ring
    change ((2 * Real.pi ^ 2 : ℝ) : ℂ) * _ = 0
    have hEqLapse : ((uReal / hubbleScale ^ 2 : ℝ) : ℂ) =
        (((signOne * Real.sqrt (dimensionlessFinal - 1) +
            signTwo * Real.sqrt (dimensionlessInitial - 1)) / hubbleScale ^ 2 : ℝ) : ℂ) := rfl
    rw [← hEqLapse, hFactor, hUquarticReal]
    simp
  have hHeightZero : morseHeight (minisuperspaceBackgroundAction hubbleScale q0 q1 lapse) = 0 := by
    unfold morseHeight lorentzianExponent minisuperspaceBackgroundAction
    dsimp only [lapse, minisuperspaceRealBounceSaddle]
    have hRealAction : ∃ r : ℝ,
        ((2 * Real.pi ^ 2 : ℝ) : ℂ) *
          (((hubbleScale ^ 4 / 4 : ℝ) : ℂ) *
              (((signOne * Real.sqrt (dimensionlessFinal - 1) +
                signTwo * Real.sqrt (dimensionlessInitial - 1)) / hubbleScale ^ 2 : ℝ) : ℂ) ^ 3 +
            ((3 * (1 - hubbleScale ^ 2 * (q0 + q1) / 2) : ℝ) : ℂ) *
              (((signOne * Real.sqrt (dimensionlessFinal - 1) +
                signTwo * Real.sqrt (dimensionlessInitial - 1)) / hubbleScale ^ 2 : ℝ) : ℂ) -
            ((3 * (q1 - q0) ^ 2 / 4 : ℝ) : ℂ) /
              (((signOne * Real.sqrt (dimensionlessFinal - 1) +
                signTwo * Real.sqrt (dimensionlessInitial - 1)) / hubbleScale ^ 2 : ℝ) : ℂ)) =
          (r : ℂ) := by
      refine ⟨2 * Real.pi ^ 2 *
        (hubbleScale ^ 4 / 4 * (uReal / hubbleScale ^ 2) ^ 3 +
          3 * (1 - hubbleScale ^ 2 * (q0 + q1) / 2) * (uReal / hubbleScale ^ 2) -
          3 * (q1 - q0) ^ 2 / 4 / (uReal / hubbleScale ^ 2)), ?_⟩
      dsimp only [uReal]
      push_cast
      rfl
    rcases hRealAction with ⟨r, hr⟩
    rw [hr]
    simp
  exact ⟨hLapseNe, hLapseIm, hDerivZero, hHeightZero⟩

private lemma di_tucci_lehners_robin_saddle_and_damping
    (hubbleScale dimensionlessFinal : ℝ) (hH : 0 < hubbleScale) (hQ1 : 1 < dimensionlessFinal) :
    let q1 := dimensionlessFinal / hubbleScale ^ 2
    let saddleHH := minisuperspaceSubHorizonSaddle hubbleScale 0 dimensionlessFinal 1 (-1)
    diTucciLehnersRobinBackgroundActionDerivative hubbleScale q1 saddleHH = 0 ∧
    morseHeight (diTucciLehnersRobinBackgroundAction hubbleScale q1 saddleHH) =
      4 * Real.pi ^ 2 / hubbleScale ^ 2 ∧
    (∀ realLapse : ℝ,
      morseHeight (diTucciLehnersRobinBackgroundAction hubbleScale q1 (realLapse : ℂ)) =
        6 * Real.pi ^ 2 * (q1 - hubbleScale ^ 2 * realLapse ^ 2)) := by
  intro q1 saddleHH
  have hHne : hubbleScale ≠ 0 := ne_of_gt hH
  have hHCne : (hubbleScale : ℂ) ≠ 0 := by exact_mod_cast hHne
  have hR1sq : Real.sqrt (dimensionlessFinal - 1) ^ 2 = dimensionlessFinal - 1 :=
    Real.sq_sqrt (by linarith)
  have hR1Csq : ((Real.sqrt (dimensionlessFinal - 1) : ℝ) : ℂ) ^ 2 =
      (dimensionlessFinal : ℂ) - 1 := by
    have h : ((Real.sqrt (dimensionlessFinal - 1) : ℝ) : ℂ) ^ 2 =
        ((dimensionlessFinal - 1 : ℝ) : ℂ) := by exact_mod_cast hR1sq
    push_cast at h
    exact h
  have hSaddleSimple :
      saddleHH = (((Real.sqrt (dimensionlessFinal - 1) : ℝ) : ℂ) - Complex.I) /
        ((hubbleScale ^ 2 : ℝ) : ℂ) := by
    dsimp [saddleHH, minisuperspaceSubHorizonSaddle]
    simp only [sub_zero, Real.sqrt_one, one_mul, neg_mul]
    push_cast
    field_simp [hHCne]
    ring
  have hQuadZero :
      (((Real.sqrt (dimensionlessFinal - 1) : ℝ) : ℂ) - Complex.I) ^ 2 +
        2 * Complex.I * (((Real.sqrt (dimensionlessFinal - 1) : ℝ) : ℂ) - Complex.I) -
        (dimensionlessFinal : ℂ) = 0 := by
    linear_combination hR1Csq - Complex.I_sq
  have hDerivZero : diTucciLehnersRobinBackgroundActionDerivative hubbleScale q1 saddleHH = 0 := by
    unfold diTucciLehnersRobinBackgroundActionDerivative
    rw [hSaddleSimple]
    dsimp [q1]
    have hFac :
        ((3 * hubbleScale ^ 4 : ℝ) : ℂ) *
            ((((Real.sqrt (dimensionlessFinal - 1) : ℝ) : ℂ) - Complex.I) /
              ((hubbleScale ^ 2 : ℝ) : ℂ)) ^ 2 +
          ((6 * hubbleScale ^ 2 : ℝ) : ℂ) * Complex.I *
            ((((Real.sqrt (dimensionlessFinal - 1) : ℝ) : ℂ) - Complex.I) /
              ((hubbleScale ^ 2 : ℝ) : ℂ)) -
          ((3 * hubbleScale ^ 2 * (dimensionlessFinal / hubbleScale ^ 2) : ℝ) : ℂ) =
        3 * ((((Real.sqrt (dimensionlessFinal - 1) : ℝ) : ℂ) - Complex.I) ^ 2 +
          2 * Complex.I * (((Real.sqrt (dimensionlessFinal - 1) : ℝ) : ℂ) - Complex.I) -
          (dimensionlessFinal : ℂ)) := by
      push_cast
      field_simp [hHCne]
      ring
    rw [hFac, hQuadZero, mul_zero, mul_zero]
  have hActionHH :
      diTucciLehnersRobinBackgroundAction hubbleScale q1 saddleHH =
        ((4 * Real.pi ^ 2 / hubbleScale ^ 2 : ℝ) : ℂ) *
          (-(((dimensionlessFinal - 1) * Real.sqrt (dimensionlessFinal - 1) : ℝ) : ℂ) -
            Complex.I) := by
    unfold diTucciLehnersRobinBackgroundAction
    rw [hSaddleSimple]
    dsimp [q1]
    have hQ1Sub : (dimensionlessFinal : ℂ) =
        ((Real.sqrt (dimensionlessFinal - 1) : ℝ) : ℂ) ^ 2 + 1 := by
      linear_combination -hR1Csq
    have hPoly :
        ((hubbleScale ^ 4 : ℝ) : ℂ) *
            ((((Real.sqrt (dimensionlessFinal - 1) : ℝ) : ℂ) - Complex.I) /
              ((hubbleScale ^ 2 : ℝ) : ℂ)) ^ 3 +
          ((3 * hubbleScale ^ 2 : ℝ) : ℂ) * Complex.I *
            ((((Real.sqrt (dimensionlessFinal - 1) : ℝ) : ℂ) - Complex.I) /
              ((hubbleScale ^ 2 : ℝ) : ℂ)) ^ 2 -
          ((3 * hubbleScale ^ 2 * (dimensionlessFinal / hubbleScale ^ 2) : ℝ) : ℂ) *
            ((((Real.sqrt (dimensionlessFinal - 1) : ℝ) : ℂ) - Complex.I) /
              ((hubbleScale ^ 2 : ℝ) : ℂ)) -
          ((3 * (dimensionlessFinal / hubbleScale ^ 2) : ℝ) : ℂ) * Complex.I =
        (2 / ((hubbleScale ^ 2 : ℝ) : ℂ)) *
          (-(((dimensionlessFinal - 1) * Real.sqrt (dimensionlessFinal - 1) : ℝ) : ℂ) -
            Complex.I) := by
      let r : ℂ := ((Real.sqrt (dimensionlessFinal - 1) : ℝ) : ℂ)
      have hNum :
          (r - Complex.I) ^ 3 + 3 * Complex.I * (r - Complex.I) ^ 2 -
            3 * (r ^ 2 + 1) * (r - Complex.I) - 3 * (r ^ 2 + 1) * Complex.I =
          2 * (-(r ^ 2 * r) - Complex.I) := by
        linear_combination (-3 * r + 2 * Complex.I) * Complex.I_sq
      have hLHS :
          ((hubbleScale ^ 4 : ℝ) : ℂ) *
              ((r - Complex.I) / ((hubbleScale ^ 2 : ℝ) : ℂ)) ^ 3 +
            ((3 * hubbleScale ^ 2 : ℝ) : ℂ) * Complex.I *
              ((r - Complex.I) / ((hubbleScale ^ 2 : ℝ) : ℂ)) ^ 2 -
            ((3 * hubbleScale ^ 2 * (dimensionlessFinal / hubbleScale ^ 2) : ℝ) : ℂ) *
              ((r - Complex.I) / ((hubbleScale ^ 2 : ℝ) : ℂ)) -
            ((3 * (dimensionlessFinal / hubbleScale ^ 2) : ℝ) : ℂ) * Complex.I =
          (1 / ((hubbleScale ^ 2 : ℝ) : ℂ)) *
            ((r - Complex.I) ^ 3 + 3 * Complex.I * (r - Complex.I) ^ 2 -
              3 * (r ^ 2 + 1) * (r - Complex.I) - 3 * (r ^ 2 + 1) * Complex.I) := by
        push_cast
        rw [hQ1Sub]
        field_simp [hHCne]
        ring
      have hRHS :
          (2 / ((hubbleScale ^ 2 : ℝ) : ℂ)) *
            (-(((dimensionlessFinal - 1) * Real.sqrt (dimensionlessFinal - 1) : ℝ) : ℂ) -
              Complex.I) =
          (1 / ((hubbleScale ^ 2 : ℝ) : ℂ)) * (2 * (-(r ^ 2 * r) - Complex.I)) := by
        push_cast
        rw [hQ1Sub]
        dsimp only [r]
        ring
      change ((hubbleScale ^ 4 : ℝ) : ℂ) *
              ((r - Complex.I) / ((hubbleScale ^ 2 : ℝ) : ℂ)) ^ 3 +
            ((3 * hubbleScale ^ 2 : ℝ) : ℂ) * Complex.I *
              ((r - Complex.I) / ((hubbleScale ^ 2 : ℝ) : ℂ)) ^ 2 -
            ((3 * hubbleScale ^ 2 * (dimensionlessFinal / hubbleScale ^ 2) : ℝ) : ℂ) *
              ((r - Complex.I) / ((hubbleScale ^ 2 : ℝ) : ℂ)) -
            ((3 * (dimensionlessFinal / hubbleScale ^ 2) : ℝ) : ℂ) * Complex.I = _
      rw [hLHS, hNum, ← hRHS]
    rw [hPoly]
    push_cast
    ring
  have hHeightHH :
      morseHeight (diTucciLehnersRobinBackgroundAction hubbleScale q1 saddleHH) =
        4 * Real.pi ^ 2 / hubbleScale ^ 2 := by
    unfold morseHeight lorentzianExponent
    rw [hActionHH]
    simp only [Complex.mul_re, Complex.mul_im, Complex.sub_re, Complex.sub_im, Complex.neg_re,
      Complex.neg_im, Complex.ofReal_re, Complex.ofReal_im, Complex.I_re, Complex.I_im]
    ring
  refine ⟨hDerivZero, hHeightHH, ?_⟩
  intro realLapse
  unfold morseHeight lorentzianExponent diTucciLehnersRobinBackgroundAction
  simp only [pow_succ, pow_zero, one_mul, Complex.add_re, Complex.add_im, Complex.sub_re,
    Complex.sub_im, Complex.mul_re, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im,
    Complex.I_re, Complex.I_im]
  ring

private lemma zero_cutoff_tensor_coefficients_closed_form
    (hubbleScale dimensionlessFinal : ℝ) (angularMomentum : ℕ)
    (hH : 0 < hubbleScale) (hQ1 : 1 < dimensionlessFinal) (hL : 1 ≤ angularMomentum) :
    let uEnd : ℂ := (Real.sqrt (dimensionlessFinal - 1) : ℂ)
    let coeffFLT :=
      tensorPerturbationCoefficientZeroCutoffFLT hubbleScale dimensionlessFinal angularMomentum
    let coeffHH :=
      tensorPerturbationCoefficientZeroCutoffHartleHawking hubbleScale dimensionlessFinal angularMomentum
    let lReal : ℝ := (angularMomentum : ℝ)
    coeffFLT =
      -(((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) *
        ((dimensionlessFinal / hubbleScale ^ 2 : ℝ) : ℂ) /
        tensorModeFactorMinus angularMomentum uEnd ∧
    coeffHH =
      -(((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) *
        ((dimensionlessFinal / hubbleScale ^ 2 : ℝ) : ℂ) /
        tensorModeFactorPlus angularMomentum uEnd ∧
    (1 / 2 : ℝ) * morseHeight coeffFLT =
      lReal * (lReal + 1) * (lReal + 2) * dimensionlessFinal /
        (2 * hubbleScale ^ 2 * (dimensionlessFinal + lReal * (lReal + 2))) ∧
    (1 / 2 : ℝ) * morseHeight coeffHH =
      -(lReal * (lReal + 1) * (lReal + 2) * dimensionlessFinal /
        (2 * hubbleScale ^ 2 * (dimensionlessFinal + lReal * (lReal + 2)))) ∧
    0 < (1 / 2 : ℝ) * morseHeight coeffFLT ∧
    (1 / 2 : ℝ) * morseHeight coeffHH < 0 := by
  intro uEnd coeffFLT coeffHH lReal
  have hHne : hubbleScale ≠ 0 := ne_of_gt hH
  have hHCne : (hubbleScale : ℂ) ≠ 0 := by exact_mod_cast hHne
  have hR1sq : Real.sqrt (dimensionlessFinal - 1) ^ 2 = dimensionlessFinal - 1 :=
    Real.sq_sqrt (by linarith)
  have hOnePlusSq : 1 + uEnd ^ 2 = (dimensionlessFinal : ℂ) := by
    dsimp [uEnd]
    have hC : ((Real.sqrt (dimensionlessFinal - 1) : ℝ) : ℂ) ^ 2 =
        ((dimensionlessFinal - 1 : ℝ) : ℂ) := by exact_mod_cast hR1sq
    rw [hC]
    push_cast
    ring
  have hUplusNe : uEnd + Complex.I ≠ 0 := by
    intro hZ
    have hIm : (uEnd + Complex.I).im = 0 := by rw [hZ]; exact Complex.zero_im
    simp only [uEnd, Complex.add_im, Complex.ofReal_im, Complex.I_im, zero_add] at hIm
    norm_num at hIm
  have hUminusNe : uEnd - Complex.I ≠ 0 := by
    intro hZ
    have hIm : (uEnd - Complex.I).im = 0 := by rw [hZ]; exact Complex.zero_im
    simp only [uEnd, Complex.sub_im, Complex.ofReal_im, Complex.I_im, zero_sub] at hIm
    norm_num at hIm
  have hWne : tensorModeMobiusCoordinate uEnd ≠ 0 := div_ne_zero hUminusNe hUplusNe
  have hFminusNe : tensorModeFactorMinus angularMomentum uEnd ≠ 0 := by
    intro hZ
    have hIm : (tensorModeFactorMinus angularMomentum uEnd).im = 0 := by
      rw [hZ]; exact Complex.zero_im
    simp only [tensorModeFactorMinus, uEnd, Complex.sub_im, Complex.mul_im, Complex.ofReal_re,
      Complex.ofReal_im, Complex.I_re, Complex.I_im, mul_zero, add_zero, mul_one, zero_sub] at hIm
    have : (0 : ℝ) < ((angularMomentum + 1 : ℕ) : ℝ) := by positivity
    linarith
  have hFplusNe : tensorModeFactorPlus angularMomentum uEnd ≠ 0 := by
    intro hZ
    have hIm : (tensorModeFactorPlus angularMomentum uEnd).im = 0 := by
      rw [hZ]; exact Complex.zero_im
    simp only [tensorModeFactorPlus, uEnd, Complex.add_im, Complex.mul_im, Complex.ofReal_re,
      Complex.ofReal_im, Complex.I_re, Complex.I_im, mul_zero, add_zero, mul_one, zero_add] at hIm
    have : (0 : ℝ) < ((angularMomentum + 1 : ℕ) : ℝ) := by positivity
    linarith
  have hOneMinusW : 1 - tensorModeMobiusCoordinate uEnd = 2 * Complex.I / (uEnd + Complex.I) := by
    unfold tensorModeMobiusCoordinate
    field_simp [hUplusNe]
    ring
  have hPolyMinus :
      (((angularMomentum + 2 : ℕ) : ℝ) : ℂ) * tensorModeMobiusCoordinate uEnd -
        ((angularMomentum : ℝ) : ℂ) =
        2 * tensorModeFactorMinus angularMomentum uEnd / (uEnd + Complex.I) := by
    unfold tensorModeMobiusCoordinate tensorModeFactorMinus
    push_cast
    field_simp [hUplusNe]
    ring
  have hPolyPlus :
      (((angularMomentum + 2 : ℕ) : ℝ) : ℂ) -
        ((angularMomentum : ℝ) : ℂ) * tensorModeMobiusCoordinate uEnd =
        2 * tensorModeFactorPlus angularMomentum uEnd / (uEnd + Complex.I) := by
    unfold tensorModeMobiusCoordinate tensorModeFactorPlus
    push_cast
    field_simp [hUplusNe]
    ring
  have hPolyMinusNe :
      (((angularMomentum + 2 : ℕ) : ℝ) : ℂ) * tensorModeMobiusCoordinate uEnd -
        ((angularMomentum : ℝ) : ℂ) ≠ 0 := by
    rw [hPolyMinus]
    exact div_ne_zero (mul_ne_zero two_ne_zero hFminusNe) hUplusNe
  have hPolyPlusNe :
      (((angularMomentum + 2 : ℕ) : ℝ) : ℂ) -
        ((angularMomentum : ℝ) : ℂ) * tensorModeMobiusCoordinate uEnd ≠ 0 := by
    rw [hPolyPlus]
    exact div_ne_zero (mul_ne_zero two_ne_zero hFplusNe) hUplusNe
  have hWProd : tensorModeMobiusCoordinate uEnd * (uEnd + Complex.I) ^ 2 = 1 + uEnd ^ 2 := by
    unfold tensorModeMobiusCoordinate
    field_simp [hUplusNe]
    linear_combination -Complex.I_sq
  have hQ1Cne : (dimensionlessFinal : ℂ) ≠ 0 := by exact_mod_cast (by linarith : dimensionlessFinal ≠ 0)
  have hUProd : (uEnd - Complex.I) * (uEnd + Complex.I) = (dimensionlessFinal : ℂ) := by
    linear_combination hOnePlusSq - Complex.I_sq
  have hFLT :
      coeffFLT =
        -(((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) *
          ((dimensionlessFinal / hubbleScale ^ 2 : ℝ) : ℂ) /
          tensorModeFactorMinus angularMomentum uEnd := by
    dsimp only [coeffFLT, tensorPerturbationCoefficientZeroCutoffFLT]
    rw [hOneMinusW, hPolyMinus, hOnePlusSq]
    have hInner :
        (((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) / 2 *
            (2 * Complex.I / (uEnd + Complex.I)) /
            (tensorModeMobiusCoordinate uEnd *
              (2 * tensorModeFactorMinus angularMomentum uEnd / (uEnd + Complex.I))) *
          (2 * Complex.I / (uEnd + Complex.I) ^ 2) =
        -(((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) /
          ((dimensionlessFinal : ℂ) * tensorModeFactorMinus angularMomentum uEnd) := by
      have hWQ : tensorModeMobiusCoordinate uEnd * (uEnd + Complex.I) ^ 2 = (dimensionlessFinal : ℂ) :=
        hWProd.trans hOnePlusSq
      rw [← hWQ]
      have hStep :
          (((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) / 2 *
              (2 * Complex.I / (uEnd + Complex.I)) /
              (tensorModeMobiusCoordinate uEnd *
                (2 * tensorModeFactorMinus angularMomentum uEnd / (uEnd + Complex.I))) *
            (2 * Complex.I / (uEnd + Complex.I) ^ 2) =
          (((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) * Complex.I ^ 2 /
            (tensorModeMobiusCoordinate uEnd * (uEnd + Complex.I) ^ 2 *
              tensorModeFactorMinus angularMomentum uEnd) := by
        field_simp [hUplusNe, hWne, hFminusNe]
      rw [hStep, Complex.I_sq]
      ring
    rw [hInner]
    push_cast
    field_simp [hHCne, hFminusNe, hQ1Cne]
  have hHH :
      coeffHH =
        -(((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) *
          ((dimensionlessFinal / hubbleScale ^ 2 : ℝ) : ℂ) /
          tensorModeFactorPlus angularMomentum uEnd := by
    dsimp only [coeffHH, tensorPerturbationCoefficientZeroCutoffHartleHawking]
    rw [hOneMinusW, hPolyPlus, hOnePlusSq]
    have hInner :
        (((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) / 2 *
            (2 * Complex.I / (uEnd + Complex.I)) /
            (tensorModeMobiusCoordinate uEnd *
              (2 * tensorModeFactorPlus angularMomentum uEnd / (uEnd + Complex.I))) *
          (2 * Complex.I / (uEnd + Complex.I) ^ 2) =
        -(((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) /
          ((dimensionlessFinal : ℂ) * tensorModeFactorPlus angularMomentum uEnd) := by
      have hWQ : tensorModeMobiusCoordinate uEnd * (uEnd + Complex.I) ^ 2 = (dimensionlessFinal : ℂ) :=
        hWProd.trans hOnePlusSq
      rw [← hWQ]
      have hStep :
          (((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) / 2 *
              (2 * Complex.I / (uEnd + Complex.I)) /
              (tensorModeMobiusCoordinate uEnd *
                (2 * tensorModeFactorPlus angularMomentum uEnd / (uEnd + Complex.I))) *
            (2 * Complex.I / (uEnd + Complex.I) ^ 2) =
          (((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) * Complex.I ^ 2 /
            (tensorModeMobiusCoordinate uEnd * (uEnd + Complex.I) ^ 2 *
              tensorModeFactorPlus angularMomentum uEnd) := by
        field_simp [hUplusNe, hWne, hFplusNe]
      rw [hStep, Complex.I_sq]
      ring
    rw [hInner]
    push_cast
    field_simp [hHCne, hFplusNe, hQ1Cne]
  have hDenNorm :
      Complex.normSq (tensorModeFactorMinus angularMomentum uEnd) =
        dimensionlessFinal + lReal * (lReal + 2) := by
    unfold tensorModeFactorMinus
    simp only [Complex.normSq_apply, uEnd, Complex.sub_re, Complex.sub_im, Complex.mul_re,
      Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im, Complex.I_re, Complex.I_im,
      mul_zero, sub_zero, mul_one, zero_sub]
    dsimp [lReal]
    push_cast
    nlinarith [hR1sq]
  have hDenNormPlus :
      Complex.normSq (tensorModeFactorPlus angularMomentum uEnd) =
        dimensionlessFinal + lReal * (lReal + 2) := by
    unfold tensorModeFactorPlus
    simp only [Complex.normSq_apply, uEnd, Complex.add_re, Complex.add_im, Complex.mul_re,
      Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im, Complex.I_re, Complex.I_im,
      mul_zero, sub_zero, mul_one, zero_add]
    dsimp [lReal]
    push_cast
    nlinarith [hR1sq]
  have hNumCast :
      -(((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) *
          ((dimensionlessFinal / hubbleScale ^ 2 : ℝ) : ℂ) =
        ((-(lReal * (lReal + 2) * (dimensionlessFinal / hubbleScale ^ 2)) : ℝ) : ℂ) := by
    dsimp [lReal]; push_cast; ring
  have hMorseFLT :
      (1 / 2 : ℝ) * morseHeight coeffFLT =
        lReal * (lReal + 1) * (lReal + 2) * dimensionlessFinal /
          (2 * hubbleScale ^ 2 * (dimensionlessFinal + lReal * (lReal + 2))) := by
    unfold morseHeight lorentzianExponent
    rw [hFLT, hNumCast]
    simp only [Complex.mul_re, Complex.I_re, Complex.I_im, zero_mul, one_mul, zero_sub,
      Complex.div_im, hDenNorm, Complex.ofReal_re, Complex.ofReal_im]
    have hFminusIm : (tensorModeFactorMinus angularMomentum uEnd).im = -(lReal + 1) := by
      simp [tensorModeFactorMinus, uEnd, lReal]
    rw [hFminusIm]
    have hDenPos : 0 < dimensionlessFinal + lReal * (lReal + 2) := by
      have : 0 ≤ lReal := Nat.cast_nonneg angularMomentum
      nlinarith
    field_simp [ne_of_gt hDenPos, hHne]
    ring
  have hMorseHH :
      (1 / 2 : ℝ) * morseHeight coeffHH =
        -(lReal * (lReal + 1) * (lReal + 2) * dimensionlessFinal /
          (2 * hubbleScale ^ 2 * (dimensionlessFinal + lReal * (lReal + 2)))) := by
    unfold morseHeight lorentzianExponent
    rw [hHH, hNumCast]
    simp only [Complex.mul_re, Complex.I_re, Complex.I_im, zero_mul, one_mul, zero_sub,
      Complex.div_im, hDenNormPlus, Complex.ofReal_re, Complex.ofReal_im]
    have hFplusIm : (tensorModeFactorPlus angularMomentum uEnd).im = lReal + 1 := by
      simp [tensorModeFactorPlus, uEnd, lReal]
    rw [hFplusIm]
    have hDenPos : 0 < dimensionlessFinal + lReal * (lReal + 2) := by
      have : 0 ≤ lReal := Nat.cast_nonneg angularMomentum
      nlinarith
    field_simp [ne_of_gt hDenPos, hHne]
    ring
  have hLpos : 0 < lReal := by
    dsimp [lReal]
    exact_mod_cast (by omega : 0 < angularMomentum)
  have hValPos :
      0 < lReal * (lReal + 1) * (lReal + 2) * dimensionlessFinal /
        (2 * hubbleScale ^ 2 * (dimensionlessFinal + lReal * (lReal + 2))) := by
    positivity
  exact ⟨hFLT, hHH, hMorseFLT, hMorseHH, by linarith, by linarith⟩

private lemma mobius_norm_sq_real (realVal : ℝ) :
    Complex.normSq (tensorModeMobiusCoordinate (realVal : ℂ)) = 1 := by
  unfold tensorModeMobiusCoordinate
  rw [Complex.normSq_div]
  have hNum : Complex.normSq ((realVal : ℂ) - Complex.I) = realVal ^ 2 + 1 := by
    simp only [Complex.normSq_apply, Complex.sub_re, Complex.sub_im, Complex.ofReal_re,
      Complex.ofReal_im, Complex.I_re, Complex.I_im]
    ring
  have hDen : Complex.normSq ((realVal : ℂ) + Complex.I) = realVal ^ 2 + 1 := by
    simp only [Complex.normSq_apply, Complex.add_re, Complex.add_im, Complex.ofReal_re,
      Complex.ofReal_im, Complex.I_re, Complex.I_im]
    ring
  rw [hNum, hDen]
  exact div_self (by positivity)

private lemma mobius_pure_imag_eq (imagVal : ℝ) (hNe : imagVal ≠ -1) :
    tensorModeMobiusCoordinate ((imagVal : ℂ) * Complex.I) =
      (((imagVal - 1) / (imagVal + 1) : ℝ) : ℂ) := by
  unfold tensorModeMobiusCoordinate
  have hDen : ((imagVal : ℂ) * Complex.I + Complex.I) = ((imagVal + 1 : ℝ) : ℂ) * Complex.I := by
    push_cast; ring
  have hNum : ((imagVal : ℂ) * Complex.I - Complex.I) = ((imagVal - 1 : ℝ) : ℂ) * Complex.I := by
    push_cast; ring
  rw [hNum, hDen]
  have hCne : ((imagVal + 1 : ℝ) : ℂ) ≠ 0 := by
    exact_mod_cast (show imagVal + 1 ≠ 0 by intro h; apply hNe; linarith)
  push_cast
  field_simp [hCne, Complex.I_ne_zero]

private lemma bernoulli_real_ineq (x : ℝ) (hx : 0 ≤ x) :
    ∀ n : ℕ, 1 + (n : ℝ) * x ≤ (1 + x) ^ n := by
  intro n
  induction n with
  | zero => simp
  | succ k ih =>
    rw [pow_succ]
    have h1 : 0 ≤ (k : ℝ) * x ^ 2 := by positivity
    push_cast
    nlinarith

private lemma normSq_sub_ne_zero {left right : ℂ}
    (hNe : Complex.normSq left ≠ Complex.normSq right) :
    left - right ≠ 0 := by
  intro hZ
  exact hNe (congrArg Complex.normSq (sub_eq_zero.mp hZ))

private lemma real_end_im_cancellation
    (angularMomentum : ℕ) (realEnd : ℝ) (leftCoeff rightCoeff : ℂ) :
    let uEnd : ℂ := (realEnd : ℂ)
    let f1 := tensorModeFactorPlus angularMomentum uEnd
    let f2 := tensorModeFactorMinus angularMomentum uEnd
    let denom := leftCoeff * f2 - rightCoeff * f1
    denom ≠ 0 →
    ((-Complex.I / 2) * (leftCoeff - rightCoeff) / denom).re =
      (((angularMomentum + 1 : ℕ) : ℝ) / (2 * Complex.normSq denom)) *
        (Complex.normSq leftCoeff - Complex.normSq rightCoeff) := by
  intro uEnd f1 f2 denom hDenNe
  have hNormPos : 0 < Complex.normSq denom := Complex.normSq_pos.mpr hDenNe
  have hNormNe : Complex.normSq denom ≠ 0 := ne_of_gt hNormPos
  have hF1 : f1 = (realEnd : ℂ) + (((angularMomentum + 1 : ℕ) : ℝ) : ℂ) * Complex.I := rfl
  have hF2 : f2 = (realEnd : ℂ) - (((angularMomentum + 1 : ℕ) : ℝ) : ℂ) * Complex.I := rfl
  have hConjRe : ∀ z : ℂ, (starRingEnd ℂ z).re = z.re := fun _ => rfl
  have hConjIm : ∀ z : ℂ, (starRingEnd ℂ z).im = -z.im := fun _ => rfl
  have hReEq :
      ((-Complex.I / 2) * (leftCoeff - rightCoeff) / denom).re =
        ((leftCoeff - rightCoeff) * starRingEnd ℂ denom).im / (2 * Complex.normSq denom) := by
    rw [Complex.div_re]
    simp only [Complex.div_ofNat_re, Complex.div_ofNat_im, Complex.mul_re, Complex.mul_im,
      Complex.neg_re, Complex.neg_im, Complex.I_re, Complex.I_im, hConjRe, hConjIm,
      Complex.sub_re, Complex.sub_im]
    field_simp [hNormNe]
    ring
  rw [hReEq]
  have hImProd :
      ((leftCoeff - rightCoeff) * starRingEnd ℂ denom).im =
        ((angularMomentum + 1 : ℕ) : ℝ) *
          (Complex.normSq leftCoeff - Complex.normSq rightCoeff) := by
    dsimp only [denom]
    rw [hF1, hF2]
    simp only [map_sub, map_mul, map_add, Complex.conj_ofReal, Complex.conj_I,
      Complex.normSq_apply, Complex.sub_re, Complex.sub_im, Complex.add_re, Complex.add_im,
      Complex.mul_re, Complex.mul_im, Complex.neg_re, Complex.neg_im, Complex.ofReal_re,
      Complex.ofReal_im, Complex.I_re, Complex.I_im, hConjRe, hConjIm]
    ring
  rw [hImProd]
  ring

private lemma sub_horizon_dirichlet_ratio_gt
    (r0 : ℝ) (angularMomentum : ℕ) (hr0Pos : 0 < r0) (hr0Lt : r0 < 1) (hL : 1 ≤ angularMomentum) :
    ((angularMomentum + 1 : ℕ) : ℝ) + r0 <
      ((1 + r0) / (1 - r0)) ^ (angularMomentum + 1) * (((angularMomentum + 1 : ℕ) : ℝ) - r0) := by
  have hOneMinusPos : 0 < 1 - r0 := by linarith
  have hXpos : 0 < 2 * r0 / (1 - r0) := by positivity
  have hSplit : (1 + r0) / (1 - r0) = 1 + 2 * r0 / (1 - r0) := by
    field_simp [ne_of_gt hOneMinusPos]
    ring
  have hBern := bernoulli_real_ineq (2 * r0 / (1 - r0)) (le_of_lt hXpos) (angularMomentum + 1)
  have hFracGt : 2 * r0 < 2 * r0 / (1 - r0) := by
    rw [lt_div_iff₀ hOneMinusPos]
    nlinarith
  have hLP : (2 : ℝ) ≤ ((angularMomentum + 1 : ℕ) : ℝ) := by
    exact_mod_cast (by omega : 2 ≤ angularMomentum + 1)
  have hFactorPos : 0 < ((angularMomentum + 1 : ℕ) : ℝ) - r0 := by linarith
  have hPowGt :
      1 + ((angularMomentum + 1 : ℕ) : ℝ) * (2 * r0) <
        ((1 + r0) / (1 - r0)) ^ (angularMomentum + 1) := by
    rw [hSplit]
    have hMul : ((angularMomentum + 1 : ℕ) : ℝ) * (2 * r0) <
        ((angularMomentum + 1 : ℕ) : ℝ) * (2 * r0 / (1 - r0)) :=
      mul_lt_mul_of_pos_left hFracGt (by linarith)
    linarith
  have hStep :
      (1 + ((angularMomentum + 1 : ℕ) : ℝ) * (2 * r0)) *
          (((angularMomentum + 1 : ℕ) : ℝ) - r0) <
        ((1 + r0) / (1 - r0)) ^ (angularMomentum + 1) *
          (((angularMomentum + 1 : ℕ) : ℝ) - r0) :=
    mul_lt_mul_of_pos_right hPowGt hFactorPos
  have hQuadPos :
      0 < ((angularMomentum + 1 : ℕ) : ℝ) ^ 2 - ((angularMomentum + 1 : ℕ) : ℝ) * r0 - 1 := by
    nlinarith
  nlinarith

private lemma rational_delta_cancel (c0 c1 sSq W f10 f20 B1 B2 Δ D : ℂ)
    (hDeltaNe : Δ ≠ 0) (hDne : D ≠ 0)
    (hNumCancel : (-Complex.I * c1 * (W * f10 - f20)) * D + sSq * c0 * c1 * W =
      (-Complex.I * c1) * Δ * (W * B1 - B2)) :
    (1 / 2 : ℂ) *
        (Complex.I * (-c1 * (W * f10 - f20) / Δ) - -(sSq * c0 * c1 * W) / Δ ^ 2 / (D / Δ)) =
      (-Complex.I * c1 / 2) * (W * B1 - B2) / D := by
  field_simp [hDeltaNe, hDne]
  linear_combination hNumCancel

private lemma gaussian_effective_eq_reduced
    (initialWidth : ℝ) (angularMomentum : ℕ) (uStart uEnd : ℂ)
    (hDeltaNe : tensorPerturbationMatrixDenominator angularMomentum uStart uEnd ≠ 0)
    (hReducedDenNe :
      let c0 : ℂ := (((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) * (1 + uStart ^ 2)
      let ratioPower :=
        (tensorModeMobiusCoordinate uStart / tensorModeMobiusCoordinate uEnd) ^ (angularMomentum + 1)
      let branchOne :=
        (initialWidth : ℂ) * tensorModeFactorPlus angularMomentum uStart - Complex.I * c0
      let branchTwo :=
        (initialWidth : ℂ) * tensorModeFactorMinus angularMomentum uStart - Complex.I * c0
      ratioPower * tensorModeFactorMinus angularMomentum uEnd * branchOne -
        tensorModeFactorPlus angularMomentum uEnd * branchTwo ≠ 0) :
    (initialWidth : ℂ) - Complex.I * tensorPerturbationMatrix00 angularMomentum uStart uEnd ≠ 0 ∧
    tensorGaussianInitialStateEffectiveExponent initialWidth angularMomentum uStart uEnd =
      tensorGaussianInitialStateReducedExponent initialWidth angularMomentum uStart uEnd := by
  let c0 : ℂ := (((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) * (1 + uStart ^ 2)
  let c1 : ℂ := (((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) * (1 + uEnd ^ 2)
  let W : ℂ :=
    (tensorModeMobiusCoordinate uStart / tensorModeMobiusCoordinate uEnd) ^ (angularMomentum + 1)
  let f10 := tensorModeFactorPlus angularMomentum uStart
  let f20 := tensorModeFactorMinus angularMomentum uStart
  let f11 := tensorModeFactorPlus angularMomentum uEnd
  let f21 := tensorModeFactorMinus angularMomentum uEnd
  let B1 := (initialWidth : ℂ) * f10 - Complex.I * c0
  let B2 := (initialWidth : ℂ) * f20 - Complex.I * c0
  let Δ := tensorPerturbationMatrixDenominator angularMomentum uStart uEnd
  let D := W * f21 * B1 - f11 * B2
  have hDeltaEq : Δ = W * f10 * f21 - f20 * f11 := rfl
  have hDne : D ≠ 0 := hReducedDenNe
  have hAlphaDiff :
      (initialWidth : ℂ) - Complex.I * tensorPerturbationMatrix00 angularMomentum uStart uEnd =
        D / Δ := by
    have hA00 : tensorPerturbationMatrix00 angularMomentum uStart uEnd =
        c0 * (W * f21 - f11) / Δ := rfl
    rw [hA00]
    have hNum : (initialWidth : ℂ) * Δ - Complex.I * (c0 * (W * f21 - f11)) = D := by
      rw [hDeltaEq]; dsimp only [D, B1, B2]; ring
    rw [← hNum, sub_div, mul_div_cancel_right₀ _ hDeltaNe]
    ring
  have hAlphaNe :
      (initialWidth : ℂ) - Complex.I * tensorPerturbationMatrix00 angularMomentum uStart uEnd ≠ 0 := by
    rw [hAlphaDiff]
    exact div_ne_zero hDne hDeltaNe
  refine ⟨hAlphaNe, ?_⟩
  have hDiffF0 : f10 - f20 = 2 * (((angularMomentum + 1 : ℕ) : ℝ) : ℂ) * Complex.I := by
    dsimp [f10, f20, tensorModeFactorPlus, tensorModeFactorMinus]
    ring
  have hDiffF1 : f11 - f21 = 2 * (((angularMomentum + 1 : ℕ) : ℝ) : ℂ) * Complex.I := by
    dsimp [f11, f21, tensorModeFactorPlus, tensorModeFactorMinus]
    ring
  have hCross : f20 * B1 - f10 * B2 = Complex.I * c0 * (f10 - f20) := by
    dsimp [B1, B2]; ring
  have hFourS :
      (4 * (((angularMomentum + 1 : ℕ) : ℝ) : ℂ) ^ 2) * c0 * c1 =
        (Complex.I * c1) * (f11 - f21) * (Complex.I * c0 * (f10 - f20)) := by
    rw [hDiffF0, hDiffF1]
    have hI4 : Complex.I ^ 4 = 1 := by
      calc Complex.I ^ 4 = Complex.I ^ 2 * Complex.I ^ 2 := by ring
        _ = (-1) * (-1) := by rw [Complex.I_sq]
        _ = 1 := by ring
    linear_combination
      -(4 * (((angularMomentum + 1 : ℕ) : ℝ) : ℂ) ^ 2 * c0 * c1) * hI4
  have hNumCancel :
      (-Complex.I * c1 * (W * f10 - f20)) * D +
        (4 * (((angularMomentum + 1 : ℕ) : ℝ) : ℂ) ^ 2) * c0 * c1 * W =
      (-Complex.I * c1) * Δ * (W * B1 - B2) := by
    rw [hFourS, ← hCross, hDeltaEq]
    dsimp only [D]
    ring
  have hA11Eq : tensorPerturbationMatrix11 angularMomentum uStart uEnd =
      -c1 * (W * f10 - f20) / Δ := by
    unfold tensorPerturbationMatrix11
    congr 1
    dsimp only [c1, W, f10, f20]
    ring
  have hA01Eq :
      tensorPerturbationMatrix01Squared angularMomentum uStart uEnd =
      -(4 * (((angularMomentum + 1 : ℕ) : ℝ) : ℂ) ^ 2 * c0 * c1 * W) / Δ ^ 2 := by
    unfold tensorPerturbationMatrix01Squared
    congr 1
    dsimp only [c0, c1, W]
    push_cast
    ring
  have hRedEq :
      tensorGaussianInitialStateReducedExponent initialWidth angularMomentum uStart uEnd =
      (-Complex.I * c1 / 2) * (W * B1 - B2) / D := rfl
  unfold tensorGaussianInitialStateEffectiveExponent
  rw [hAlphaDiff, hA11Eq, hA01Eq, hRedEq]
  exact rational_delta_cancel c0 c1 (4 * (((angularMomentum + 1 : ℕ) : ℝ) : ℂ) ^ 2)
    W f10 f20 B1 B2 Δ D hDeltaNe hDne hNumCancel

private lemma reduced_exponent_real_part_formula
    (initialWidth dimensionlessFinal : ℝ) (angularMomentum : ℕ) (uStart : ℂ)
    (hQ1 : 1 < dimensionlessFinal)
    (hDenNe :
      let uEnd : ℂ := (Real.sqrt (dimensionlessFinal - 1) : ℂ)
      let c0 : ℂ := (((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) * (1 + uStart ^ 2)
      let W :=
        (tensorModeMobiusCoordinate uStart / tensorModeMobiusCoordinate uEnd) ^ (angularMomentum + 1)
      let B1 :=
        (initialWidth : ℂ) * tensorModeFactorPlus angularMomentum uStart - Complex.I * c0
      let B2 :=
        (initialWidth : ℂ) * tensorModeFactorMinus angularMomentum uStart - Complex.I * c0
      W * tensorModeFactorMinus angularMomentum uEnd * B1 -
        tensorModeFactorPlus angularMomentum uEnd * B2 ≠ 0) :
    let uEnd : ℂ := (Real.sqrt (dimensionlessFinal - 1) : ℂ)
    let c0 : ℂ := (((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) * (1 + uStart ^ 2)
    let W :=
      (tensorModeMobiusCoordinate uStart / tensorModeMobiusCoordinate uEnd) ^ (angularMomentum + 1)
    let B1 :=
      (initialWidth : ℂ) * tensorModeFactorPlus angularMomentum uStart - Complex.I * c0
    let B2 :=
      (initialWidth : ℂ) * tensorModeFactorMinus angularMomentum uStart - Complex.I * c0
    let D :=
      W * tensorModeFactorMinus angularMomentum uEnd * B1 -
        tensorModeFactorPlus angularMomentum uEnd * B2
    (tensorGaussianInitialStateReducedExponent initialWidth angularMomentum uStart uEnd).re =
      (((angularMomentum * (angularMomentum + 1) * (angularMomentum + 2) : ℕ) : ℝ) *
        dimensionlessFinal / (2 * Complex.normSq D)) *
      (Complex.normSq W * Complex.normSq B1 - Complex.normSq B2) := by
  intro uEnd c0 W B1 B2 D
  have hR1sq : Real.sqrt (dimensionlessFinal - 1) ^ 2 = dimensionlessFinal - 1 :=
    Real.sq_sqrt (by linarith)
  have hOnePlusSq : 1 + uEnd ^ 2 = (dimensionlessFinal : ℂ) := by
    dsimp [uEnd]
    have hC : ((Real.sqrt (dimensionlessFinal - 1) : ℝ) : ℂ) ^ 2 =
        ((dimensionlessFinal - 1 : ℝ) : ℂ) := by exact_mod_cast hR1sq
    rw [hC]; push_cast; ring
  have hC1Real :
      (((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) * (1 + uEnd ^ 2) =
        ((((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) * dimensionlessFinal : ℝ) : ℂ) := by
    rw [hOnePlusSq]; push_cast; ring
  have hSplit :
      tensorGaussianInitialStateReducedExponent initialWidth angularMomentum uStart uEnd =
        ((((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) * dimensionlessFinal : ℝ) : ℂ) *
          ((-Complex.I / 2) * (W * B1 - B2) / D) := by
    unfold tensorGaussianInitialStateReducedExponent
    dsimp only [D, W, B1, B2, c0]
    rw [hC1Real]
    ring
  rw [hSplit]
  simp only [Complex.mul_re, Complex.ofReal_re, Complex.ofReal_im, zero_mul, sub_zero]
  have hCore := real_end_im_cancellation angularMomentum (Real.sqrt (dimensionlessFinal - 1))
    (W * B1) B2 (by
      dsimp only [D] at hDenNe
      convert hDenNe using 1
      ring)
  have hDenEq : W * B1 * tensorModeFactorMinus angularMomentum uEnd -
      B2 * tensorModeFactorPlus angularMomentum uEnd = D := by
    dsimp only [D]; ring
  rw [hDenEq] at hCore
  rw [hCore, map_mul]
  push_cast
  ring

private lemma sub_horizon_dirichlet_dichotomy
    (dimensionlessInitial dimensionlessFinal : ℝ) (angularMomentum : ℕ)
    (hQ0Pos : 0 < dimensionlessInitial) (hQ0Lt : dimensionlessInitial < 1)
    (hQ1 : 1 < dimensionlessFinal) (hL : 1 ≤ angularMomentum) :
    let r0 := Real.sqrt (1 - dimensionlessInitial)
    let uStartFLT : ℂ := -(r0 : ℂ) * Complex.I
    let uStartHH : ℂ := (r0 : ℂ) * Complex.I
    let uEnd : ℂ := (Real.sqrt (dimensionlessFinal - 1) : ℂ)
    tensorPerturbationMatrixDenominator angularMomentum uStartFLT uEnd ≠ 0 ∧
    tensorPerturbationMatrixDenominator angularMomentum uStartHH uEnd ≠ 0 ∧
    0 < (1 / 2 : ℝ) * morseHeight (tensorPerturbationMatrix11 angularMomentum uStartFLT uEnd) ∧
    (1 / 2 : ℝ) * morseHeight (tensorPerturbationMatrix11 angularMomentum uStartHH uEnd) < 0 := by
  intro r0 uStartFLT uStartHH uEnd
  have hr0Pos : 0 < r0 := Real.sqrt_pos.mpr (by linarith)
  have hr0Sq : r0 ^ 2 = 1 - dimensionlessInitial := Real.sq_sqrt (by linarith)
  have hr0Lt : r0 < 1 := by nlinarith
  have hOneMinusPos : 0 < 1 - r0 := by linarith
  have hOnePlusPos : 0 < 1 + r0 := by linarith
  have hR1sq : Real.sqrt (dimensionlessFinal - 1) ^ 2 = dimensionlessFinal - 1 :=
    Real.sq_sqrt (by linarith)
  have hOnePlusU1 : 1 + uEnd ^ 2 = (dimensionlessFinal : ℂ) := by
    dsimp [uEnd]
    have hC : ((Real.sqrt (dimensionlessFinal - 1) : ℝ) : ℂ) ^ 2 =
        ((dimensionlessFinal - 1 : ℝ) : ℂ) := by exact_mod_cast hR1sq
    rw [hC]; push_cast; ring
  have hWEndNorm : Complex.normSq (tensorModeMobiusCoordinate uEnd) = 1 :=
    mobius_norm_sq_real (Real.sqrt (dimensionlessFinal - 1))
  have hWFLT : tensorModeMobiusCoordinate uStartFLT =
      (-((1 + r0) / (1 - r0)) : ℝ) := by
    have hEq : uStartFLT = ((-r0 : ℝ) : ℂ) * Complex.I := by
      dsimp [uStartFLT]; push_cast; ring
    rw [hEq, mobius_pure_imag_eq (-r0) (by linarith)]
    congr 1
    have hDen1 : -r0 + 1 ≠ 0 := by linarith
    field_simp [hDen1, ne_of_gt hOneMinusPos]
    ring
  have hWHH : tensorModeMobiusCoordinate uStartHH =
      (-((1 - r0) / (1 + r0)) : ℝ) := by
    rw [mobius_pure_imag_eq r0 (by linarith)]
    congr 1
    field_simp [ne_of_gt hOnePlusPos]
    ring
  let WFLT :=
    (tensorModeMobiusCoordinate uStartFLT / tensorModeMobiusCoordinate uEnd) ^ (angularMomentum + 1)
  let WHH :=
    (tensorModeMobiusCoordinate uStartHH / tensorModeMobiusCoordinate uEnd) ^ (angularMomentum + 1)
  have hNormWFLT : Complex.normSq WFLT =
      (((1 + r0) / (1 - r0)) ^ (angularMomentum + 1)) ^ 2 := by
    dsimp [WFLT]
    rw [map_pow, Complex.normSq_div, hWFLT, hWEndNorm, div_one, Complex.normSq_ofReal]
    rw [← sq, neg_sq, ← pow_mul, mul_comm 2, pow_mul]
  have hNormWHH : Complex.normSq WHH =
      (((1 - r0) / (1 + r0)) ^ (angularMomentum + 1)) ^ 2 := by
    dsimp [WHH]
    rw [map_pow, Complex.normSq_div, hWHH, hWEndNorm, div_one, Complex.normSq_ofReal]
    rw [← sq, neg_sq, ← pow_mul, mul_comm 2, pow_mul]
  have hNormF1FLT : Complex.normSq (tensorModeFactorPlus angularMomentum uStartFLT) =
      (((angularMomentum + 1 : ℕ) : ℝ) - r0) ^ 2 := by
    unfold tensorModeFactorPlus
    simp only [uStartFLT, Complex.normSq_apply, Complex.add_re, Complex.add_im, Complex.mul_re,
      Complex.mul_im, Complex.neg_re, Complex.neg_im, Complex.ofReal_re, Complex.ofReal_im,
      Complex.I_re, Complex.I_im]
    ring
  have hNormF2FLT : Complex.normSq (tensorModeFactorMinus angularMomentum uStartFLT) =
      (((angularMomentum + 1 : ℕ) : ℝ) + r0) ^ 2 := by
    unfold tensorModeFactorMinus
    simp only [uStartFLT, Complex.normSq_apply, Complex.sub_re, Complex.sub_im, Complex.mul_re,
      Complex.mul_im, Complex.neg_re, Complex.neg_im, Complex.ofReal_re, Complex.ofReal_im,
      Complex.I_re, Complex.I_im]
    ring
  have hNormF1HH : Complex.normSq (tensorModeFactorPlus angularMomentum uStartHH) =
      (((angularMomentum + 1 : ℕ) : ℝ) + r0) ^ 2 := by
    unfold tensorModeFactorPlus
    simp only [uStartHH, Complex.normSq_apply, Complex.add_re, Complex.add_im, Complex.mul_re,
      Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im, Complex.I_re, Complex.I_im]
    ring
  have hNormF2HH : Complex.normSq (tensorModeFactorMinus angularMomentum uStartHH) =
      (((angularMomentum + 1 : ℕ) : ℝ) - r0) ^ 2 := by
    unfold tensorModeFactorMinus
    simp only [uStartHH, Complex.normSq_apply, Complex.sub_re, Complex.sub_im, Complex.mul_re,
      Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im, Complex.I_re, Complex.I_im]
    ring
  have hRatioGt := sub_horizon_dirichlet_ratio_gt r0 angularMomentum hr0Pos hr0Lt hL
  have hPowPos : 0 < ((1 + r0) / (1 - r0)) ^ (angularMomentum + 1) := by positivity
  have hLpos : (0 : ℝ) < ((angularMomentum + 1 : ℕ) : ℝ) - r0 := by
    have : (1 : ℝ) ≤ ((angularMomentum + 1 : ℕ) : ℝ) := by exact_mod_cast (by omega : 1 ≤ angularMomentum + 1)
    linarith
  have hDiffFLT :
      0 < Complex.normSq (WFLT * tensorModeFactorPlus angularMomentum uStartFLT) -
        Complex.normSq (tensorModeFactorMinus angularMomentum uStartFLT) := by
    rw [map_mul, hNormWFLT, hNormF1FLT, hNormF2FLT]
    have hA : 0 < ((1 + r0) / (1 - r0)) ^ (angularMomentum + 1) *
        (((angularMomentum + 1 : ℕ) : ℝ) - r0) := mul_pos hPowPos hLpos
    have hB : 0 < ((angularMomentum + 1 : ℕ) : ℝ) + r0 := by positivity
    nlinarith
  have hDiffHH :
      Complex.normSq (WHH * tensorModeFactorPlus angularMomentum uStartHH) -
        Complex.normSq (tensorModeFactorMinus angularMomentum uStartHH) < 0 := by
    rw [map_mul, hNormWHH, hNormF1HH, hNormF2HH]
    have hInvProd :
        ((1 - r0) / (1 + r0)) ^ (angularMomentum + 1) *
          ((1 + r0) / (1 - r0)) ^ (angularMomentum + 1) = 1 := by
      rw [← mul_pow]
      have : (1 - r0) / (1 + r0) * ((1 + r0) / (1 - r0)) = 1 := by
        field_simp [ne_of_gt hOneMinusPos, ne_of_gt hOnePlusPos]
      rw [this, one_pow]
    have hLt :
        ((1 - r0) / (1 + r0)) ^ (angularMomentum + 1) * (((angularMomentum + 1 : ℕ) : ℝ) + r0) <
          (((angularMomentum + 1 : ℕ) : ℝ) - r0) := by
      have hMul := mul_lt_mul_of_pos_left hRatioGt
        (show 0 < ((1 - r0) / (1 + r0)) ^ (angularMomentum + 1) by positivity)
      have hAssoc :
          ((1 - r0) / (1 + r0)) ^ (angularMomentum + 1) *
            (((1 + r0) / (1 - r0)) ^ (angularMomentum + 1) *
              (((angularMomentum + 1 : ℕ) : ℝ) - r0)) =
          (((angularMomentum + 1 : ℕ) : ℝ) - r0) := by
        rw [← mul_assoc, hInvProd, one_mul]
      linarith
    have hA : 0 < ((1 - r0) / (1 + r0)) ^ (angularMomentum + 1) *
        (((angularMomentum + 1 : ℕ) : ℝ) + r0) := by positivity
    nlinarith
  have hNormF1End : Complex.normSq (tensorModeFactorPlus angularMomentum uEnd) =
      Complex.normSq (tensorModeFactorMinus angularMomentum uEnd) := by
    unfold tensorModeFactorPlus tensorModeFactorMinus
    simp only [uEnd, Complex.normSq_apply, Complex.add_re, Complex.add_im, Complex.sub_re,
      Complex.sub_im, Complex.mul_re, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im,
      Complex.I_re, Complex.I_im]
    ring
  have hNormF1EndPos : 0 < Complex.normSq (tensorModeFactorPlus angularMomentum uEnd) := by
    apply Complex.normSq_pos.mpr
    intro hZ
    have hIm : (tensorModeFactorPlus angularMomentum uEnd).im = 0 := by
      rw [hZ]; exact Complex.zero_im
    simp only [tensorModeFactorPlus, uEnd, Complex.add_im, Complex.mul_im, Complex.ofReal_re,
      Complex.ofReal_im, Complex.I_re, Complex.I_im, mul_zero, add_zero, mul_one, zero_add] at hIm
    have : (0 : ℝ) < ((angularMomentum + 1 : ℕ) : ℝ) := by positivity
    linarith
  have hDenFLTNe : tensorPerturbationMatrixDenominator angularMomentum uStartFLT uEnd ≠ 0 := by
    unfold tensorPerturbationMatrixDenominator
    apply normSq_sub_ne_zero
    rw [map_mul, map_mul, map_mul, ← hNormF1End]
    intro hEq
    have hDiff := hDiffFLT
    rw [map_mul] at hDiff
    have hEnd := hNormF1EndPos
    nlinarith only [hEq, hDiff, hEnd]
  have hDenHHNe : tensorPerturbationMatrixDenominator angularMomentum uStartHH uEnd ≠ 0 := by
    unfold tensorPerturbationMatrixDenominator
    apply normSq_sub_ne_zero
    rw [map_mul, map_mul, map_mul, ← hNormF1End]
    intro hEq
    have hDiff := hDiffHH
    rw [map_mul] at hDiff
    have hEnd := hNormF1EndPos
    nlinarith only [hEq, hDiff, hEnd]
  have hC1Pos : 0 < ((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) * dimensionlessFinal := by
    have : (0 : ℝ) < ((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) := by
      exact_mod_cast (by positivity : 0 < angularMomentum * (angularMomentum + 2))
    positivity
  have hDirFLT :
      0 < (1 / 2 : ℝ) * morseHeight (tensorPerturbationMatrix11 angularMomentum uStartFLT uEnd) := by
    have hRewrite :
        (1 / 2 : ℝ) * morseHeight (tensorPerturbationMatrix11 angularMomentum uStartFLT uEnd) =
          ((((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) * dimensionlessFinal) *
            ((-Complex.I / 2) *
              (WFLT * tensorModeFactorPlus angularMomentum uStartFLT -
                tensorModeFactorMinus angularMomentum uStartFLT) /
              tensorPerturbationMatrixDenominator angularMomentum uStartFLT uEnd).re) := by
      unfold morseHeight lorentzianExponent tensorPerturbationMatrix11
      have hC :
          ((1 / 2 : ℝ) : ℂ) * (Complex.I *
            (-(((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) * (1 + uEnd ^ 2) *
              (WFLT * tensorModeFactorPlus angularMomentum uStartFLT -
                tensorModeFactorMinus angularMomentum uStartFLT) /
              tensorPerturbationMatrixDenominator angularMomentum uStartFLT uEnd)) =
          ((((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) * dimensionlessFinal : ℝ) : ℂ) *
            ((-Complex.I / 2) *
              (WFLT * tensorModeFactorPlus angularMomentum uStartFLT -
                tensorModeFactorMinus angularMomentum uStartFLT) /
              tensorPerturbationMatrixDenominator angularMomentum uStartFLT uEnd) := by
        rw [hOnePlusU1]; push_cast; ring
      have hRe := congrArg Complex.re hC
      rw [Complex.re_ofReal_mul, Complex.re_ofReal_mul] at hRe
      exact hRe
    rw [hRewrite]
    have hCore := real_end_im_cancellation angularMomentum (Real.sqrt (dimensionlessFinal - 1))
      (WFLT * tensorModeFactorPlus angularMomentum uStartFLT)
      (tensorModeFactorMinus angularMomentum uStartFLT) hDenFLTNe
    have hDenId :
        WFLT * tensorModeFactorPlus angularMomentum uStartFLT *
            tensorModeFactorMinus angularMomentum uEnd -
          tensorModeFactorMinus angularMomentum uStartFLT *
            tensorModeFactorPlus angularMomentum uEnd =
        tensorPerturbationMatrixDenominator angularMomentum uStartFLT uEnd := rfl
    rw [hDenId] at hCore
    rw [hCore]
    have hNormPos :
        0 < Complex.normSq (tensorPerturbationMatrixDenominator angularMomentum uStartFLT uEnd) :=
      Complex.normSq_pos.mpr hDenFLTNe
    have hLP : (0 : ℝ) < ((angularMomentum + 1 : ℕ) : ℝ) := by positivity
    positivity
  have hDirHH :
      (1 / 2 : ℝ) * morseHeight (tensorPerturbationMatrix11 angularMomentum uStartHH uEnd) < 0 := by
    have hRewrite :
        (1 / 2 : ℝ) * morseHeight (tensorPerturbationMatrix11 angularMomentum uStartHH uEnd) =
          ((((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) * dimensionlessFinal) *
            ((-Complex.I / 2) *
              (WHH * tensorModeFactorPlus angularMomentum uStartHH -
                tensorModeFactorMinus angularMomentum uStartHH) /
              tensorPerturbationMatrixDenominator angularMomentum uStartHH uEnd).re) := by
      unfold morseHeight lorentzianExponent tensorPerturbationMatrix11
      have hC :
          ((1 / 2 : ℝ) : ℂ) * (Complex.I *
            (-(((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) * (1 + uEnd ^ 2) *
              (WHH * tensorModeFactorPlus angularMomentum uStartHH -
                tensorModeFactorMinus angularMomentum uStartHH) /
              tensorPerturbationMatrixDenominator angularMomentum uStartHH uEnd)) =
          ((((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) * dimensionlessFinal : ℝ) : ℂ) *
            ((-Complex.I / 2) *
              (WHH * tensorModeFactorPlus angularMomentum uStartHH -
                tensorModeFactorMinus angularMomentum uStartHH) /
              tensorPerturbationMatrixDenominator angularMomentum uStartHH uEnd) := by
        rw [hOnePlusU1]; push_cast; ring
      have hRe := congrArg Complex.re hC
      rw [Complex.re_ofReal_mul, Complex.re_ofReal_mul] at hRe
      exact hRe
    rw [hRewrite]
    have hCore := real_end_im_cancellation angularMomentum (Real.sqrt (dimensionlessFinal - 1))
      (WHH * tensorModeFactorPlus angularMomentum uStartHH)
      (tensorModeFactorMinus angularMomentum uStartHH) hDenHHNe
    have hDenId :
        WHH * tensorModeFactorPlus angularMomentum uStartHH *
            tensorModeFactorMinus angularMomentum uEnd -
          tensorModeFactorMinus angularMomentum uStartHH *
            tensorModeFactorPlus angularMomentum uEnd =
        tensorPerturbationMatrixDenominator angularMomentum uStartHH uEnd := rfl
    rw [hDenId] at hCore
    rw [hCore]
    have hNormPos :
        0 < Complex.normSq (tensorPerturbationMatrixDenominator angularMomentum uStartHH uEnd) :=
      Complex.normSq_pos.mpr hDenHHNe
    have hLP : (0 : ℝ) < ((angularMomentum + 1 : ℕ) : ℝ) := by positivity
    have hPosFactor :
        0 < ((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) * dimensionlessFinal *
          (((angularMomentum + 1 : ℕ) : ℝ) /
            (2 * Complex.normSq
              (tensorPerturbationMatrixDenominator angularMomentum uStartHH uEnd))) := by
      positivity
    nlinarith
  exact ⟨hDenFLTNe, hDenHHNe, hDirFLT, hDirHH⟩

private lemma lattice_gaussian_mode2_exact_threshold
    (dimensionlessFinal : ℝ) (hQ1 : 1 < dimensionlessFinal) :
    let q0 : ℝ := 2 / 3
    let uStart : ℂ := -(Real.sqrt (1 - q0) : ℂ) * Complex.I
    let uEnd : ℂ := (Real.sqrt (dimensionlessFinal - 1) : ℂ)
    let alpha0 := latticeGaussianInitialWidth q0 2
    (tensorGaussianInitialStateEffectiveExponent alpha0 2 uStart uEnd).re = 0 := by
  intro q0 uStart uEnd alpha0
  have hr1Pos : 0 < Real.sqrt (dimensionlessFinal - 1) := Real.sqrt_pos.mpr (by linarith)
  have hSq3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have hSqrt3Pos : 0 < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
  have hSqrt3Ne : Real.sqrt 3 ≠ 0 := ne_of_gt hSqrt3Pos
  have hR0 : Real.sqrt (1 - q0) = 1 / Real.sqrt 3 := by
    have h1 : (1 - q0 : ℝ) = (1 / Real.sqrt 3) ^ 2 := by
      dsimp [q0]; field_simp [hSqrt3Ne]; nlinarith [hSq3]
    rw [h1, Real.sqrt_sq (by positivity)]
  have hAlpha : alpha0 = 4 / Real.sqrt 3 := by
    dsimp [alpha0, latticeGaussianInitialWidth, q0]
    have h1 : (2 / 3 : ℝ) * 8 = (4 / Real.sqrt 3) ^ 2 := by
      field_simp [hSqrt3Ne]; nlinarith [hSq3]
    rw [h1, Real.sqrt_sq (by positivity)]
  have hOnePlusU0 : 1 + uStart ^ 2 = ((2 / 3 : ℝ) : ℂ) := by
    dsimp [uStart]
    rw [hR0, mul_pow, neg_sq, Complex.I_sq]
    have hC : ((1 / Real.sqrt 3 : ℝ) : ℂ) ^ 2 = ((1 / 3 : ℝ) : ℂ) := by
      have : (1 / Real.sqrt 3 : ℝ) ^ 2 = 1 / 3 := by field_simp [hSqrt3Ne]; nlinarith [hSq3]
      exact_mod_cast this
    rw [hC]; push_cast; ring
  have hW0 : tensorModeMobiusCoordinate uStart = (-(2 + Real.sqrt 3) : ℝ) := by
    have hEq : uStart = ((-(1 / Real.sqrt 3) : ℝ) : ℂ) * Complex.I := by
      dsimp [uStart]; rw [hR0]; push_cast; ring
    rw [hEq, mobius_pure_imag_eq (-(1 / Real.sqrt 3)) (by
      have : 1 < Real.sqrt 3 := by nlinarith [hSq3]
      have : 1 / Real.sqrt 3 < 1 := (div_lt_one hSqrt3Pos).mpr this
      linarith)]
    congr 1
    have hDenNe : -(1 / Real.sqrt 3) + 1 ≠ 0 := by
      have : 1 < Real.sqrt 3 := by nlinarith [hSq3]
      have : 1 / Real.sqrt 3 < 1 := (div_lt_one hSqrt3Pos).mpr this
      linarith
    have hSqrtSubNe : Real.sqrt 3 - 1 ≠ 0 := by
      have : 1 < Real.sqrt 3 := by nlinarith [hSq3]
      linarith
    have hNeg1PlusNe : -1 + Real.sqrt 3 ≠ 0 := by nlinarith [hSq3]
    field_simp [hDenNe, hSqrt3Ne, hNeg1PlusNe]
    nlinarith [hSq3]
  have hW0Cube : (-(2 + Real.sqrt 3)) ^ 3 = -(26 + 15 * Real.sqrt 3) := by
    nlinarith [hSq3]
  have hB1Eq :
      (alpha0 : ℂ) * tensorModeFactorPlus 2 uStart -
        Complex.I * ((((2 * (2 + 2) : ℕ) : ℝ) : ℂ) * (1 + uStart ^ 2)) =
      (((12 * Real.sqrt 3 - 20) / 3 : ℝ) : ℂ) * Complex.I := by
    rw [hOnePlusU0, hAlpha]
    unfold tensorModeFactorPlus
    dsimp [uStart]
    rw [hR0]
    have hReal : (4 / Real.sqrt 3) * (3 - 1 / Real.sqrt 3) - 8 * (2 / 3) =
        (12 * Real.sqrt 3 - 20) / 3 := by
      field_simp [hSqrt3Ne]; nlinarith [hSq3]
    have hRealC : ((4 / Real.sqrt 3 : ℝ) : ℂ) * (((3 : ℝ) : ℂ) - ((1 / Real.sqrt 3 : ℝ) : ℂ)) -
        ((8 : ℝ) : ℂ) * ((2 / 3 : ℝ) : ℂ) = (((12 * Real.sqrt 3 - 20) / 3 : ℝ) : ℂ) := by
      exact_mod_cast hReal
    push_cast at hRealC ⊢
    linear_combination Complex.I * hRealC
  have hB2Eq :
      (alpha0 : ℂ) * tensorModeFactorMinus 2 uStart -
        Complex.I * ((((2 * (2 + 2) : ℕ) : ℝ) : ℂ) * (1 + uStart ^ 2)) =
      (-((12 * Real.sqrt 3 + 20) / 3 : ℝ) : ℂ) * Complex.I := by
    rw [hOnePlusU0, hAlpha]
    unfold tensorModeFactorMinus
    dsimp [uStart]
    rw [hR0]
    have hReal : (4 / Real.sqrt 3) * (-(1 / Real.sqrt 3) - 3) - 8 * (2 / 3) =
        -((12 * Real.sqrt 3 + 20) / 3) := by
      field_simp [hSqrt3Ne]; nlinarith [hSq3]
    have hRealC : ((4 / Real.sqrt 3 : ℝ) : ℂ) * (-((1 / Real.sqrt 3 : ℝ) : ℂ) - ((3 : ℝ) : ℂ)) -
        ((8 : ℝ) : ℂ) * ((2 / 3 : ℝ) : ℂ) = (-((12 * Real.sqrt 3 + 20) / 3 : ℝ) : ℂ) := by
      exact_mod_cast hReal
    push_cast at hRealC ⊢
    linear_combination Complex.I * hRealC
  have hMagicProd :
      (26 + 15 * Real.sqrt 3) * ((12 * Real.sqrt 3 - 20) / 3) = (12 * Real.sqrt 3 + 20) / 3 := by
    nlinarith [hSq3]
  have hUplusNe : uEnd + Complex.I ≠ 0 := by
    intro hZ
    have hIm : (uEnd + Complex.I).im = 0 := by rw [hZ]; exact Complex.zero_im
    simp only [uEnd, Complex.add_im, Complex.ofReal_im, Complex.I_im, zero_add] at hIm
    norm_num at hIm
  have hUminusNe : uEnd - Complex.I ≠ 0 := by
    intro hZ
    have hIm : (uEnd - Complex.I).im = 0 := by rw [hZ]; exact Complex.zero_im
    simp only [uEnd, Complex.sub_im, Complex.ofReal_im, Complex.I_im, zero_sub] at hIm
    norm_num at hIm
  have hWEndNe : tensorModeMobiusCoordinate uEnd ≠ 0 := div_ne_zero hUminusNe hUplusNe
  have hRedDenNe :
      let c0 : ℂ := (((2 * (2 + 2) : ℕ) : ℝ) : ℂ) * (1 + uStart ^ 2)
      let W := (tensorModeMobiusCoordinate uStart / tensorModeMobiusCoordinate uEnd) ^ (2 + 1)
      let B1 := (alpha0 : ℂ) * tensorModeFactorPlus 2 uStart - Complex.I * c0
      let B2 := (alpha0 : ℂ) * tensorModeFactorMinus 2 uStart - Complex.I * c0
      W * tensorModeFactorMinus 2 uEnd * B1 - tensorModeFactorPlus 2 uEnd * B2 ≠ 0 := by
    dsimp only
    rw [hB1Eq, hB2Eq, hW0]
    intro hZero
    have hCoeff :
        (((-(2 + Real.sqrt 3) : ℝ) : ℂ) / tensorModeMobiusCoordinate uEnd) ^ 3 *
            (((12 * Real.sqrt 3 - 20) / 3 : ℝ) : ℂ) =
          (-(((12 * Real.sqrt 3 + 20) / 3 : ℝ) : ℂ)) /
            tensorModeMobiusCoordinate uEnd ^ 3 := by
      have hPow : (((-(2 + Real.sqrt 3) : ℝ) : ℂ)) ^ 3 =
          ((-(26 + 15 * Real.sqrt 3) : ℝ) : ℂ) := by exact_mod_cast hW0Cube
      rw [div_pow, hPow]
      have hProdC : ((-(26 + 15 * Real.sqrt 3) : ℝ) : ℂ) *
          (((12 * Real.sqrt 3 - 20) / 3 : ℝ) : ℂ) =
          (-((12 * Real.sqrt 3 + 20) / 3 : ℝ) : ℂ) := by
        exact_mod_cast (by linarith [hMagicProd] :
          (-(26 + 15 * Real.sqrt 3)) * ((12 * Real.sqrt 3 - 20) / 3) =
            -((12 * Real.sqrt 3 + 20) / 3))
      rw [div_mul_eq_mul_div, hProdC]
    have hB2Pos : (0 : ℝ) < (12 * Real.sqrt 3 + 20) / 3 := by positivity
    have hB2Cne : (((12 * Real.sqrt 3 + 20) / 3 : ℝ) : ℂ) ≠ 0 := by exact_mod_cast ne_of_gt hB2Pos
    have hRearr :
        tensorModeFactorMinus 2 uEnd -
          tensorModeFactorPlus 2 uEnd * tensorModeMobiusCoordinate uEnd ^ 3 = 0 := by
      have hMul := congrArg (fun z => z * tensorModeMobiusCoordinate uEnd ^ 3) hZero
      simp only [zero_mul] at hMul
      have hAlg :
          ((((-(2 + Real.sqrt 3) : ℝ) : ℂ) / tensorModeMobiusCoordinate uEnd) ^ 3 *
              tensorModeFactorMinus 2 uEnd *
              ((((12 * Real.sqrt 3 - 20) / 3 : ℝ) : ℂ) * Complex.I) -
            tensorModeFactorPlus 2 uEnd *
              ((-((12 * Real.sqrt 3 + 20) / 3 : ℝ) : ℂ) * Complex.I)) *
            tensorModeMobiusCoordinate uEnd ^ 3 =
          -((((12 * Real.sqrt 3 + 20) / 3 : ℝ) : ℂ) * Complex.I) *
            (tensorModeFactorMinus 2 uEnd -
              tensorModeFactorPlus 2 uEnd * tensorModeMobiusCoordinate uEnd ^ 3) := by
        have h1 := congrArg (fun z => z * tensorModeMobiusCoordinate uEnd ^ 3) hCoeff
        have h2 : (((-(2 + Real.sqrt 3) : ℝ) : ℂ) / tensorModeMobiusCoordinate uEnd) ^ 3 *
            (((12 * Real.sqrt 3 - 20) / 3 : ℝ) : ℂ) * tensorModeMobiusCoordinate uEnd ^ 3 =
            -(((12 * Real.sqrt 3 + 20) / 3 : ℝ) : ℂ) := by
          rw [h1]; field_simp [hWEndNe]
        linear_combination (tensorModeFactorMinus 2 uEnd * Complex.I) * h2
      rw [hAlg] at hMul
      rcases mul_eq_zero.mp hMul with hL | hR
      · exfalso
        have hNe : -((((12 * Real.sqrt 3 + 20) / 3 : ℝ) : ℂ) * Complex.I) ≠ 0 :=
          neg_ne_zero.mpr (mul_ne_zero hB2Cne Complex.I_ne_zero)
        exact hNe hL
      · exact hR
    have hClear :
        tensorModeFactorMinus 2 uEnd * (uEnd + Complex.I) ^ 3 -
          tensorModeFactorPlus 2 uEnd * (uEnd - Complex.I) ^ 3 = 0 := by
      have hM := congrArg (fun z => z * (uEnd + Complex.I) ^ 3) hRearr
      simp only [zero_mul] at hM
      unfold tensorModeMobiusCoordinate at hM
      rw [div_pow] at hM
      have hSimp :
          (tensorModeFactorMinus 2 uEnd -
            tensorModeFactorPlus 2 uEnd * ((uEnd - Complex.I) ^ 3 / (uEnd + Complex.I) ^ 3)) *
            (uEnd + Complex.I) ^ 3 =
          tensorModeFactorMinus 2 uEnd * (uEnd + Complex.I) ^ 3 -
            tensorModeFactorPlus 2 uEnd * (uEnd - Complex.I) ^ 3 := by
        field_simp [hUplusNe]
      rw [hSimp] at hM
      exact hM
    have hImCalc :
        (tensorModeFactorMinus 2 uEnd * (uEnd + Complex.I) ^ 3 -
          tensorModeFactorPlus 2 uEnd * (uEnd - Complex.I) ^ 3).im =
          16 * Real.sqrt (dimensionlessFinal - 1) := by
      unfold tensorModeFactorMinus tensorModeFactorPlus
      dsimp [uEnd]
      simp only [pow_succ, pow_zero, one_mul, Complex.sub_re, Complex.sub_im, Complex.add_re,
        Complex.add_im, Complex.mul_re, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im,
        Complex.I_re, Complex.I_im]
      norm_num
      ring
    have hZeroIm : (tensorModeFactorMinus 2 uEnd * (uEnd + Complex.I) ^ 3 -
        tensorModeFactorPlus 2 uEnd * (uEnd - Complex.I) ^ 3).im = 0 := by
      rw [hClear]; simp
    rw [hImCalc] at hZeroIm
    linarith
  have hDir := sub_horizon_dirichlet_dichotomy q0 dimensionlessFinal 2
    (by dsimp [q0]; norm_num) (by dsimp [q0]; norm_num) hQ1 (by omega)
  have hEq := gaussian_effective_eq_reduced alpha0 2 uStart uEnd hDir.1 hRedDenNe
  rw [hEq.2]
  have hForm := reduced_exponent_real_part_formula alpha0 dimensionlessFinal 2 uStart hQ1 hRedDenNe
  rw [hForm]
  have hWEndNorm : Complex.normSq (tensorModeMobiusCoordinate uEnd) = 1 :=
    mobius_norm_sq_real (Real.sqrt (dimensionlessFinal - 1))
  have hNormW :
      Complex.normSq ((tensorModeMobiusCoordinate uStart / tensorModeMobiusCoordinate uEnd) ^ 3) =
        (26 + 15 * Real.sqrt 3) ^ 2 := by
    rw [map_pow, Complex.normSq_div, hW0, hWEndNorm, div_one, Complex.normSq_ofReal]
    nlinarith [hSq3]
  have hNormB1 :
      Complex.normSq ((alpha0 : ℂ) * tensorModeFactorPlus 2 uStart -
        Complex.I * ((((2 * (2 + 2) : ℕ) : ℝ) : ℂ) * (1 + uStart ^ 2))) =
        ((12 * Real.sqrt 3 - 20) / 3) ^ 2 := by
    rw [hB1Eq, map_mul, Complex.normSq_ofReal, Complex.normSq_I, mul_one]; ring
  have hNormB2 :
      Complex.normSq ((alpha0 : ℂ) * tensorModeFactorMinus 2 uStart -
        Complex.I * ((((2 * (2 + 2) : ℕ) : ℝ) : ℂ) * (1 + uStart ^ 2))) =
        ((12 * Real.sqrt 3 + 20) / 3) ^ 2 := by
    rw [hB2Eq, map_mul, Complex.normSq_neg, Complex.normSq_ofReal, Complex.normSq_I, mul_one]; ring
  rw [hNormW, hNormB1, hNormB2]
  have hZeroDiff :
      (26 + 15 * Real.sqrt 3) ^ 2 * ((12 * Real.sqrt 3 - 20) / 3) ^ 2 -
        ((12 * Real.sqrt 3 + 20) / 3) ^ 2 = 0 := by
    nlinarith [hMagicProd]
  rw [hZeroDiff, mul_zero]

private lemma complex_re_le_of_normSq_eq_sq (z : ℂ) (bound : ℝ)
    (hBound : 0 ≤ bound) (hSq : Complex.normSq z = bound ^ 2) :
    z.re ≤ bound := by
  have hReSq : z.re ^ 2 ≤ bound ^ 2 := by
    rw [← hSq, Complex.normSq_apply]
    nlinarith [sq_nonneg z.im]
  nlinarith

private lemma sub_horizon_uv_obstruction
    (dimensionlessInitial dimensionlessFinal : ℝ)
    (hQ0Pos : 0 < dimensionlessInitial) (hQ0Lt : dimensionlessInitial < 1)
    (hQ1 : 1 < dimensionlessFinal) :
    ∃ threshold : ℕ, ∀ angularMomentum : ℕ, threshold ≤ angularMomentum →
      let uStart : ℂ := -(Real.sqrt (1 - dimensionlessInitial) : ℂ) * Complex.I
      let uEnd : ℂ := (Real.sqrt (dimensionlessFinal - 1) : ℂ)
      let alpha0 := latticeGaussianInitialWidth dimensionlessInitial angularMomentum
      0 < alpha0 - morseHeight (tensorPerturbationMatrix00 angularMomentum uStart uEnd) ∧
      0 < (tensorGaussianInitialStateEffectiveExponent alpha0 angularMomentum uStart uEnd).re := by
  let r0 := Real.sqrt (1 - dimensionlessInitial)
  let sQ0 := Real.sqrt dimensionlessInitial
  have hr0Pos : 0 < r0 := Real.sqrt_pos.mpr (by linarith)
  have hr0Sq : r0 ^ 2 = 1 - dimensionlessInitial := Real.sq_sqrt (by linarith)
  have hr0Lt : r0 < 1 := by nlinarith
  have hsQ0Pos : 0 < sQ0 := Real.sqrt_pos.mpr hQ0Pos
  have hsQ0Sq : sQ0 ^ 2 = dimensionlessInitial := Real.sq_sqrt (le_of_lt hQ0Pos)
  have hsQ0Lt : sQ0 < 1 := by nlinarith
  have hGapPos : 0 < 1 - sQ0 := by linarith
  have hOneMinusR0Pos : 0 < 1 - r0 := by linarith
  have hSlopePos : 0 < 2 * r0 / (1 - r0) := by positivity
  obtain ⟨n1, hn1⟩ := exists_nat_gt (2 / (1 - sQ0))
  obtain ⟨n2, hn2⟩ := exists_nat_gt ((6 / (1 - sQ0)) / (2 * r0 / (1 - r0)))
  refine ⟨max 2 (max n1 n2), ?_⟩
  intro angularMomentum hGe uStart uEnd alpha0
  have hLge2 : 2 ≤ angularMomentum := le_trans (le_max_left _ _) hGe
  have hLge1 : 1 ≤ angularMomentum := by omega
  have hLn1 : (n1 : ℝ) ≤ (angularMomentum : ℝ) := by
    exact_mod_cast le_trans (le_trans (le_max_left n1 n2) (le_max_right 2 _)) hGe
  have hLn2 : (n2 : ℝ) ≤ (angularMomentum : ℝ) := by
    exact_mod_cast le_trans (le_trans (le_max_right n1 n2) (le_max_right 2 _)) hGe
  let k : ℝ := Real.sqrt ((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ)
  have hkPos : 0 < k := Real.sqrt_pos.mpr (by exact_mod_cast (by positivity : 0 < angularMomentum * (angularMomentum + 2)))
  have hkSq : k ^ 2 = ((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) :=
    Real.sq_sqrt (by positivity)
  have hkLt : k < ((angularMomentum + 1 : ℕ) : ℝ) := by
    have hId : (((angularMomentum + 1 : ℕ) : ℝ)) ^ 2 - k ^ 2 = 1 := by
      rw [hkSq]; push_cast; ring
    have hLP : 0 ≤ ((angularMomentum + 1 : ℕ) : ℝ) := by positivity
    nlinarith
  have hAlphaEq : alpha0 = sQ0 * k := by
    dsimp [alpha0, latticeGaussianInitialWidth, sQ0, k]
    rw [Real.sqrt_mul (le_of_lt hQ0Pos)]
  have hOnePlusU0 : 1 + uStart ^ 2 = (dimensionlessInitial : ℂ) := by
    dsimp [uStart]
    rw [mul_pow, neg_sq, Complex.I_sq]
    have hC : ((r0 : ℝ) : ℂ) ^ 2 = ((1 - dimensionlessInitial : ℝ) : ℂ) := by exact_mod_cast hr0Sq
    rw [hC]
    push_cast
    ring
  let beta1 : ℝ := alpha0 * (((angularMomentum + 1 : ℕ) : ℝ) - r0) -
    ((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) * dimensionlessInitial
  let beta2Mag : ℝ := alpha0 * (((angularMomentum + 1 : ℕ) : ℝ) + r0) +
    ((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) * dimensionlessInitial
  have hB1Eq :
      (alpha0 : ℂ) * tensorModeFactorPlus angularMomentum uStart -
        Complex.I * ((((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) * (1 + uStart ^ 2)) =
      (beta1 : ℂ) * Complex.I := by
    rw [hOnePlusU0]
    unfold tensorModeFactorPlus
    dsimp [uStart, beta1, r0]
    push_cast
    ring
  have hB2Eq :
      (alpha0 : ℂ) * tensorModeFactorMinus angularMomentum uStart -
        Complex.I * ((((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) * (1 + uStart ^ 2)) =
      (-beta2Mag : ℂ) * Complex.I := by
    rw [hOnePlusU0]
    unfold tensorModeFactorMinus
    dsimp [uStart, beta2Mag, r0]
    push_cast
    ring
  have hBeta1Lower :
      sQ0 * k * ((1 - sQ0) / 2 * ((angularMomentum + 1 : ℕ) : ℝ)) ≤ beta1 := by
    have hFactor :
        beta1 = sQ0 * k * (((angularMomentum + 1 : ℕ) : ℝ) - r0 - sQ0 * k) := by
      dsimp [beta1]
      rw [hAlphaEq, ← hkSq, ← hsQ0Sq]
      ring
    rw [hFactor]
    have hStep1 : 2 < (1 - sQ0) * ((angularMomentum + 1 : ℕ) : ℝ) := by
      have hN1Lt : 2 / (1 - sQ0) < ((angularMomentum + 1 : ℕ) : ℝ) := by
        have : (n1 : ℝ) < ((angularMomentum + 1 : ℕ) : ℝ) := by push_cast; linarith
        linarith
      have hMul := (div_lt_iff₀ hGapPos).mp hN1Lt
      linarith
    have hInner :
        (1 - sQ0) / 2 * ((angularMomentum + 1 : ℕ) : ℝ) ≤
          ((angularMomentum + 1 : ℕ) : ℝ) - r0 - sQ0 * k := by
      nlinarith
    exact mul_le_mul_of_nonneg_left hInner (by positivity)
  have hBeta2Upper :
      beta2Mag < sQ0 * k * (3 * ((angularMomentum + 1 : ℕ) : ℝ)) := by
    have hFactor :
        beta2Mag = sQ0 * k * (((angularMomentum + 1 : ℕ) : ℝ) + r0 + sQ0 * k) := by
      dsimp [beta2Mag]
      rw [hAlphaEq, ← hkSq, ← hsQ0Sq]
      ring
    rw [hFactor]
    have hLP : (3 : ℝ) ≤ ((angularMomentum + 1 : ℕ) : ℝ) := by
      exact_mod_cast (by omega : 3 ≤ angularMomentum + 1)
    have hInner :
        ((angularMomentum + 1 : ℕ) : ℝ) + r0 + sQ0 * k < 3 * ((angularMomentum + 1 : ℕ) : ℝ) := by
      nlinarith
    exact mul_lt_mul_of_pos_left hInner (by positivity)
  have hBeta1Pos : 0 < beta1 := by
    have : 0 < sQ0 * k * ((1 - sQ0) / 2 * ((angularMomentum + 1 : ℕ) : ℝ)) := by positivity
    linarith
  have hBeta2Pos : 0 < beta2Mag := by
    have hAlphaPos : 0 < alpha0 := by rw [hAlphaEq]; positivity
    dsimp [beta2Mag]
    positivity
  have hWStart : tensorModeMobiusCoordinate uStart = (-((1 + r0) / (1 - r0)) : ℝ) := by
    have hEq : uStart = ((-r0 : ℝ) : ℂ) * Complex.I := by
      dsimp [uStart, r0]; push_cast; ring
    rw [hEq, mobius_pure_imag_eq (-r0) (by linarith)]
    congr 1
    have hDen : -r0 + 1 ≠ 0 := by linarith
    field_simp [ne_of_gt hOneMinusR0Pos, hDen]
    ring
  have hWEndNorm : Complex.normSq (tensorModeMobiusCoordinate uEnd) = 1 :=
    mobius_norm_sq_real (Real.sqrt (dimensionlessFinal - 1))
  let W :=
    (tensorModeMobiusCoordinate uStart / tensorModeMobiusCoordinate uEnd) ^ (angularMomentum + 1)
  have hNormW : Complex.normSq W = (((1 + r0) / (1 - r0)) ^ (angularMomentum + 1)) ^ 2 := by
    dsimp [W]
    rw [map_pow, Complex.normSq_div, hWStart, hWEndNorm, div_one, Complex.normSq_ofReal]
    rw [← sq, neg_sq, ← pow_mul, mul_comm 2, pow_mul]
  have hPowBig : 6 / (1 - sQ0) < ((1 + r0) / (1 - r0)) ^ (angularMomentum + 1) := by
    have hSplit : (1 + r0) / (1 - r0) = 1 + 2 * r0 / (1 - r0) := by
      field_simp [ne_of_gt hOneMinusR0Pos]; ring
    rw [hSplit]
    have hBern := bernoulli_real_ineq (2 * r0 / (1 - r0)) (le_of_lt hSlopePos) (angularMomentum + 1)
    have hN2Lt : (6 / (1 - sQ0)) / (2 * r0 / (1 - r0)) < ((angularMomentum + 1 : ℕ) : ℝ) := by
      have : (n2 : ℝ) < ((angularMomentum + 1 : ℕ) : ℝ) := by push_cast; linarith
      linarith
    have hStep := (div_lt_iff₀ hSlopePos).mp hN2Lt
    linarith
  have hWβ1Gt : beta2Mag < ((1 + r0) / (1 - r0)) ^ (angularMomentum + 1) * beta1 := by
    have h1 : 3 * ((angularMomentum + 1 : ℕ) : ℝ) <
        ((1 + r0) / (1 - r0)) ^ (angularMomentum + 1) *
          ((1 - sQ0) / 2 * ((angularMomentum + 1 : ℕ) : ℝ)) := by
      have h2 := mul_lt_mul_of_pos_right hPowBig
        (show 0 < (1 - sQ0) / 2 * ((angularMomentum + 1 : ℕ) : ℝ) by positivity)
      have hSimp : 6 / (1 - sQ0) * ((1 - sQ0) / 2 * ((angularMomentum + 1 : ℕ) : ℝ)) =
          3 * ((angularMomentum + 1 : ℕ) : ℝ) := by
        field_simp [ne_of_gt hGapPos]; ring
      linarith
    have h2 : sQ0 * k * (3 * ((angularMomentum + 1 : ℕ) : ℝ)) <
        ((1 + r0) / (1 - r0)) ^ (angularMomentum + 1) *
          (sQ0 * k * ((1 - sQ0) / 2 * ((angularMomentum + 1 : ℕ) : ℝ))) := by
      have := mul_lt_mul_of_pos_left h1 (show 0 < sQ0 * k by positivity)
      linarith
    have h3 := mul_le_mul_of_nonneg_left hBeta1Lower
      (show 0 ≤ ((1 + r0) / (1 - r0)) ^ (angularMomentum + 1) by positivity)
    linarith
  have hNormB1 :
      Complex.normSq ((alpha0 : ℂ) * tensorModeFactorPlus angularMomentum uStart -
        Complex.I * ((((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) *
          (1 + uStart ^ 2))) = beta1 ^ 2 := by
    rw [hB1Eq, map_mul, Complex.normSq_ofReal, Complex.normSq_I, mul_one]; ring
  have hNormB2 :
      Complex.normSq ((alpha0 : ℂ) * tensorModeFactorMinus angularMomentum uStart -
        Complex.I * ((((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) *
          (1 + uStart ^ 2))) = beta2Mag ^ 2 := by
    rw [hB2Eq, map_mul, Complex.normSq_neg, Complex.normSq_ofReal, Complex.normSq_I, mul_one]; ring
  have hDiffPos :
      0 < Complex.normSq W *
        Complex.normSq ((alpha0 : ℂ) * tensorModeFactorPlus angularMomentum uStart -
          Complex.I * ((((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) *
            (1 + uStart ^ 2))) -
        Complex.normSq ((alpha0 : ℂ) * tensorModeFactorMinus angularMomentum uStart -
          Complex.I * ((((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) *
            (1 + uStart ^ 2))) := by
    rw [hNormW, hNormB1, hNormB2]
    nlinarith
  have hNormF1End : Complex.normSq (tensorModeFactorPlus angularMomentum uEnd) =
      Complex.normSq (tensorModeFactorMinus angularMomentum uEnd) := by
    unfold tensorModeFactorPlus tensorModeFactorMinus
    simp only [uEnd, Complex.normSq_apply, Complex.add_re, Complex.add_im, Complex.sub_re,
      Complex.sub_im, Complex.mul_re, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im,
      Complex.I_re, Complex.I_im]
    ring
  have hNormF1EndPos : 0 < Complex.normSq (tensorModeFactorPlus angularMomentum uEnd) := by
    apply Complex.normSq_pos.mpr
    intro hZ
    have hIm : (tensorModeFactorPlus angularMomentum uEnd).im = 0 := by
      rw [hZ]; exact Complex.zero_im
    simp only [tensorModeFactorPlus, uEnd, Complex.add_im, Complex.mul_im, Complex.ofReal_re,
      Complex.ofReal_im, Complex.I_re, Complex.I_im, mul_zero, add_zero, mul_one, zero_add] at hIm
    have : (0 : ℝ) < ((angularMomentum + 1 : ℕ) : ℝ) := by positivity
    linarith
  have hRedDenNe :
      let c0 : ℂ := (((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) * (1 + uStart ^ 2)
      let B1 := (alpha0 : ℂ) * tensorModeFactorPlus angularMomentum uStart - Complex.I * c0
      let B2 := (alpha0 : ℂ) * tensorModeFactorMinus angularMomentum uStart - Complex.I * c0
      W * tensorModeFactorMinus angularMomentum uEnd * B1 -
        tensorModeFactorPlus angularMomentum uEnd * B2 ≠ 0 := by
    intro c0 B1 B2 hZ
    have hEq := sub_eq_zero.mp hZ
    have hNormEq := congrArg Complex.normSq hEq
    rw [map_mul, map_mul, map_mul, ← hNormF1End] at hNormEq
    have hDiff : 0 < Complex.normSq W * Complex.normSq B1 - Complex.normSq B2 := hDiffPos
    have hEnd := hNormF1EndPos
    generalize Complex.normSq W = nW at hNormEq hDiff
    generalize Complex.normSq B1 = nB1 at hNormEq hDiff
    generalize Complex.normSq B2 = nB2 at hNormEq hDiff
    generalize Complex.normSq (tensorModeFactorPlus angularMomentum uEnd) = nEnd at hNormEq hEnd
    nlinarith only [hNormEq, hDiff, hEnd]
  have hDir := sub_horizon_dirichlet_dichotomy dimensionlessInitial dimensionlessFinal
    angularMomentum hQ0Pos hQ0Lt hQ1 hLge1
  have hPhi0MarginPos :
      0 < alpha0 - morseHeight (tensorPerturbationMatrix00 angularMomentum uStart uEnd) := by
    let c0 : ℂ := (((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) * (1 + uStart ^ 2)
    let f10 := tensorModeFactorPlus angularMomentum uStart
    let f20 := tensorModeFactorMinus angularMomentum uStart
    let f11 := tensorModeFactorPlus angularMomentum uEnd
    let f21 := tensorModeFactorMinus angularMomentum uEnd
    let B1 := (alpha0 : ℂ) * f10 - Complex.I * c0
    let B2 := (alpha0 : ℂ) * f20 - Complex.I * c0
    let Δ := tensorPerturbationMatrixDenominator angularMomentum uStart uEnd
    let D := W * f21 * B1 - f11 * B2
    let Wmag : ℝ := ((1 + r0) / (1 - r0)) ^ (angularMomentum + 1)
    let lPlus : ℝ := ((angularMomentum + 1 : ℕ) : ℝ)
    have hAlphaDiff :
        (alpha0 : ℂ) - Complex.I * tensorPerturbationMatrix00 angularMomentum uStart uEnd = D / Δ := by
      have hA00 : tensorPerturbationMatrix00 angularMomentum uStart uEnd =
          c0 * (W * f21 - f11) / Δ := rfl
      rw [hA00]
      have hNum : (alpha0 : ℂ) * Δ - Complex.I * (c0 * (W * f21 - f11)) = D := by
        dsimp only [Δ, tensorPerturbationMatrixDenominator, D, B1, B2, f10, f20, f11, f21, W]
        ring
      rw [← hNum, sub_div, mul_div_cancel_right₀ _ hDir.1]
      ring
    have hMarginEq :
        alpha0 - morseHeight (tensorPerturbationMatrix00 angularMomentum uStart uEnd) =
          (D * starRingEnd ℂ Δ).re / Complex.normSq Δ := by
      have hReSub :
          alpha0 - morseHeight (tensorPerturbationMatrix00 angularMomentum uStart uEnd) =
            ((alpha0 : ℂ) - Complex.I * tensorPerturbationMatrix00 angularMomentum uStart uEnd).re := by
        unfold morseHeight lorentzianExponent
        simp only [Complex.sub_re, Complex.ofReal_re]
      rw [hReSub, hAlphaDiff, Complex.div_re, ← add_div]
      congr 1
      simp only [Complex.mul_re, Complex.conj_re, Complex.conj_im]
      ring
    have hF10Eq : f10 = ((lPlus - r0 : ℝ) : ℂ) * Complex.I := by
      dsimp only [f10, tensorModeFactorPlus, uStart, r0, lPlus]
      push_cast
      ring
    have hF20Eq : f20 = ((-(lPlus + r0) : ℝ) : ℂ) * Complex.I := by
      dsimp only [f20, tensorModeFactorMinus, uStart, r0, lPlus]
      push_cast
      ring
    have hNormF10 : Complex.normSq f10 = (lPlus - r0) ^ 2 := by
      rw [hF10Eq, map_mul, Complex.normSq_ofReal, Complex.normSq_I, mul_one]; ring
    have hNormF20 : Complex.normSq f20 = (lPlus + r0) ^ 2 := by
      rw [hF20Eq, map_mul, Complex.normSq_ofReal, Complex.normSq_I, mul_one]; ring
    have hB1Eq' : B1 = (beta1 : ℂ) * Complex.I := hB1Eq
    have hB2Eq' : B2 = (-beta2Mag : ℂ) * Complex.I := hB2Eq
    have hNormB1' : Complex.normSq B1 = beta1 ^ 2 := by
      rw [hB1Eq', map_mul, Complex.normSq_ofReal, Complex.normSq_I, mul_one]; ring
    have hNormB2' : Complex.normSq B2 = beta2Mag ^ 2 := by
      rw [hB2Eq', map_mul, Complex.normSq_neg, Complex.normSq_ofReal, Complex.normSq_I, mul_one]
      ring
    have hB1F10 : B1 * starRingEnd ℂ f10 = ((beta1 * (lPlus - r0) : ℝ) : ℂ) := by
      rw [hB1Eq', hF10Eq, map_mul, Complex.conj_ofReal, Complex.conj_I]
      push_cast
      linear_combination -(beta1 : ℂ) * ((lPlus : ℂ) - (r0 : ℂ)) * Complex.I_sq
    have hB2F20 : B2 * starRingEnd ℂ f20 = ((beta2Mag * (lPlus + r0) : ℝ) : ℂ) := by
      rw [hB2Eq', hF20Eq, map_mul, Complex.conj_ofReal, Complex.conj_I]
      push_cast
      linear_combination -(beta2Mag : ℂ) * ((lPlus : ℂ) + (r0 : ℂ)) * Complex.I_sq
    let Z1 : ℂ := (W * f21 * B1) * starRingEnd ℂ (f20 * f11)
    let Z2 : ℂ := (f11 * B2) * starRingEnd ℂ (W * f10 * f21)
    have hExpand :
        D * starRingEnd ℂ Δ =
          (W * starRingEnd ℂ W) * (f21 * starRingEnd ℂ f21) * (B1 * starRingEnd ℂ f10) +
          (f11 * starRingEnd ℂ f11) * (B2 * starRingEnd ℂ f20) - Z1 - Z2 := by
      dsimp only [D, Δ, tensorPerturbationMatrixDenominator, Z1, Z2, W, f10, f20, f11, f21]
      rw [map_sub, map_mul, map_mul, map_mul]
      ring
    have hTerm1Re :
        ((W * starRingEnd ℂ W) * (f21 * starRingEnd ℂ f21) * (B1 * starRingEnd ℂ f10)).re =
          Wmag ^ 2 * Complex.normSq f11 * beta1 * (lPlus - r0) := by
      rw [Complex.mul_conj, Complex.mul_conj, hB1F10, hNormW, ← hNormF1End]
      simp only [Complex.mul_re, Complex.ofReal_re, Complex.ofReal_im, mul_zero, sub_zero]
      dsimp only [Wmag]
      ring
    have hTerm2Re :
        ((f11 * starRingEnd ℂ f11) * (B2 * starRingEnd ℂ f20)).re =
          Complex.normSq f11 * beta2Mag * (lPlus + r0) := by
      rw [Complex.mul_conj, hB2F20]
      simp only [Complex.mul_re, Complex.ofReal_re, Complex.ofReal_im, mul_zero, sub_zero]
      ring
    have hWmagPos : 0 < Wmag := by positivity
    have hLplusSubPos : 0 < lPlus - r0 := by
      have : (2 : ℝ) ≤ lPlus := by
        dsimp only [lPlus]
        exact_mod_cast (by omega : 2 ≤ angularMomentum + 1)
      linarith
    have hLplusAddPos : 0 < lPlus + r0 := by positivity
    have hZ1Bound : Z1.re ≤ Wmag * Complex.normSq f11 * beta1 * (lPlus + r0) := by
      have hSq : Complex.normSq Z1 = (Wmag * Complex.normSq f11 * beta1 * (lPlus + r0)) ^ 2 := by
        dsimp only [Z1]
        rw [map_mul, map_mul, map_mul, Complex.normSq_conj, map_mul, hNormW, ← hNormF1End,
          hNormB1', hNormF20]
        dsimp only [Wmag]
        ring
      exact complex_re_le_of_normSq_eq_sq Z1 _ (by positivity) hSq
    have hZ2Bound : Z2.re ≤ Wmag * Complex.normSq f11 * beta2Mag * (lPlus - r0) := by
      have hSq : Complex.normSq Z2 = (Wmag * Complex.normSq f11 * beta2Mag * (lPlus - r0)) ^ 2 := by
        dsimp only [Z2]
        rw [map_mul, map_mul, Complex.normSq_conj, map_mul, map_mul, hNormW, ← hNormF1End,
          hNormB2', hNormF10]
        dsimp only [Wmag]
        ring
      exact complex_re_le_of_normSq_eq_sq Z2 _ (by positivity) hSq
    have hRatioGt := sub_horizon_dirichlet_ratio_gt r0 angularMomentum hr0Pos hr0Lt hLge1
    have hProdPos :
        0 < Complex.normSq f11 * (Wmag * beta1 - beta2Mag) *
          (Wmag * (lPlus - r0) - (lPlus + r0)) := by
      have hF1 : 0 < Wmag * beta1 - beta2Mag := by dsimp only [Wmag]; linarith [hWβ1Gt]
      have hF2 : 0 < Wmag * (lPlus - r0) - (lPlus + r0) := by
        dsimp only [Wmag, lPlus]; linarith [hRatioGt]
      positivity
    have hNumPos : 0 < (D * starRingEnd ℂ Δ).re := by
      rw [hExpand]
      simp only [Complex.sub_re, Complex.add_re, hTerm1Re, hTerm2Re]
      have hFac :
          Wmag ^ 2 * Complex.normSq f11 * beta1 * (lPlus - r0) +
            Complex.normSq f11 * beta2Mag * (lPlus + r0) -
            Wmag * Complex.normSq f11 * beta1 * (lPlus + r0) -
            Wmag * Complex.normSq f11 * beta2Mag * (lPlus - r0) =
          Complex.normSq f11 * (Wmag * beta1 - beta2Mag) *
            (Wmag * (lPlus - r0) - (lPlus + r0)) := by ring
      linarith only [hZ1Bound, hZ2Bound, hProdPos, hFac]
    have hDeltaNormPos : 0 < Complex.normSq Δ := Complex.normSq_pos.mpr hDir.1
    rw [hMarginEq]
    exact div_pos hNumPos hDeltaNormPos
  refine ⟨hPhi0MarginPos, ?_⟩
  have hEq := gaussian_effective_eq_reduced alpha0 angularMomentum uStart uEnd hDir.1 hRedDenNe
  rw [hEq.2]
  have hForm := reduced_exponent_real_part_formula alpha0 dimensionlessFinal angularMomentum
    uStart hQ1 hRedDenNe
  rw [hForm]
  have hDNormPos :
      0 < Complex.normSq
        (W * tensorModeFactorMinus angularMomentum uEnd *
            ((alpha0 : ℂ) * tensorModeFactorPlus angularMomentum uStart -
              Complex.I * ((((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) *
                (1 + uStart ^ 2))) -
          tensorModeFactorPlus angularMomentum uEnd *
            ((alpha0 : ℂ) * tensorModeFactorMinus angularMomentum uStart -
              Complex.I * ((((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) *
                (1 + uStart ^ 2)))) := Complex.normSq_pos.mpr hRedDenNe
  have hNumPos :
      0 < ((angularMomentum * (angularMomentum + 1) * (angularMomentum + 2) : ℕ) : ℝ) *
        dimensionlessFinal := by
    have : (0 : ℝ) < ((angularMomentum * (angularMomentum + 1) * (angularMomentum + 2) : ℕ) : ℝ) := by
      exact_mod_cast (by positivity : 0 < angularMomentum * (angularMomentum + 1) * (angularMomentum + 2))
    positivity
  positivity

private lemma super_bounce_universal_stability
    (dimensionlessInitial dimensionlessFinal signTwo : ℝ) (angularMomentum : ℕ)
    (hQ0Ge : 1 ≤ dimensionlessInitial) (hQ1 : 1 < dimensionlessFinal)
    (hS2 : signTwo ^ 2 = 1) (hL : 1 ≤ angularMomentum) :
    let uStart : ℂ := ((signTwo * Real.sqrt (dimensionlessInitial - 1) : ℝ) : ℂ)
    let uEnd : ℂ := (Real.sqrt (dimensionlessFinal - 1) : ℂ)
    let alpha0 := latticeGaussianInitialWidth dimensionlessInitial angularMomentum
    (tensorGaussianInitialStateReducedExponent alpha0 angularMomentum uStart uEnd).re < 0 ∧
    (tensorPerturbationMatrixDenominator angularMomentum uStart uEnd ≠ 0 →
      (tensorPerturbationMatrix00 angularMomentum uStart uEnd).im = 0 ∧
      (tensorPerturbationMatrix11 angularMomentum uStart uEnd).im = 0 ∧
      alpha0 - morseHeight (tensorPerturbationMatrix00 angularMomentum uStart uEnd) = alpha0 ∧
      0 < alpha0 ∧
      (tensorGaussianInitialStateEffectiveExponent alpha0 angularMomentum uStart uEnd).re < 0) := by
  intro uStart uEnd alpha0
  let u0Real : ℝ := signTwo * Real.sqrt (dimensionlessInitial - 1)
  have hR0sq : Real.sqrt (dimensionlessInitial - 1) ^ 2 = dimensionlessInitial - 1 :=
    Real.sq_sqrt (by linarith)
  have hU0sq : u0Real ^ 2 = dimensionlessInitial - 1 := by
    dsimp [u0Real]
    calc (signTwo * Real.sqrt (dimensionlessInitial - 1)) ^ 2
        = signTwo ^ 2 * Real.sqrt (dimensionlessInitial - 1) ^ 2 := by ring
      _ = 1 * (dimensionlessInitial - 1) := by rw [hS2, hR0sq]
      _ = dimensionlessInitial - 1 := one_mul _
  have hOnePlusU0 : 1 + uStart ^ 2 = (dimensionlessInitial : ℂ) := by
    have hC : (u0Real : ℂ) ^ 2 = ((dimensionlessInitial - 1 : ℝ) : ℂ) := by exact_mod_cast hU0sq
    change 1 + (u0Real : ℂ) ^ 2 = (dimensionlessInitial : ℂ)
    rw [hC]; push_cast; ring
  have hAlphaPos : 0 < alpha0 := by
    dsimp [alpha0, latticeGaussianInitialWidth]
    apply Real.sqrt_pos.mpr
    have h1 : (0 : ℝ) < ((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) := by
      exact_mod_cast (by positivity : 0 < angularMomentum * (angularMomentum + 2))
    nlinarith
  have hC0Pos : 0 < ((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) * dimensionlessInitial := by
    have h1 : (0 : ℝ) < ((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) := by
      exact_mod_cast (by positivity : 0 < angularMomentum * (angularMomentum + 2))
    nlinarith
  let W :=
    (tensorModeMobiusCoordinate uStart / tensorModeMobiusCoordinate uEnd) ^ (angularMomentum + 1)
  have hNormW : Complex.normSq W = 1 := by
    dsimp [W]
    rw [map_pow, Complex.normSq_div, mobius_norm_sq_real u0Real,
      mobius_norm_sq_real (Real.sqrt (dimensionlessFinal - 1)), div_one, one_pow]
  let c0Real : ℝ := ((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) * dimensionlessInitial
  have huEq : uStart = (u0Real : ℂ) := rfl
  have hc0Eq :
      (((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) * (dimensionlessInitial : ℂ) =
        (c0Real : ℂ) := by
    dsimp [c0Real]; push_cast; rfl
  have hB1Norm :
      Complex.normSq ((alpha0 : ℂ) * tensorModeFactorPlus angularMomentum uStart -
        Complex.I * ((((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) * (1 + uStart ^ 2))) =
      (alpha0 * u0Real) ^ 2 + (alpha0 * ((angularMomentum + 1 : ℕ) : ℝ) - c0Real) ^ 2 := by
    rw [hOnePlusU0, hc0Eq, huEq]
    unfold tensorModeFactorPlus
    simp only [Complex.normSq_apply, Complex.sub_re, Complex.sub_im, Complex.add_re, Complex.add_im,
      Complex.mul_re, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im, Complex.I_re,
      Complex.I_im]
    ring
  have hB2Norm :
      Complex.normSq ((alpha0 : ℂ) * tensorModeFactorMinus angularMomentum uStart -
        Complex.I * ((((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) * (1 + uStart ^ 2))) =
      (alpha0 * u0Real) ^ 2 + (alpha0 * ((angularMomentum + 1 : ℕ) : ℝ) + c0Real) ^ 2 := by
    rw [hOnePlusU0, hc0Eq, huEq]
    unfold tensorModeFactorMinus
    simp only [Complex.normSq_apply, Complex.sub_re, Complex.sub_im, Complex.mul_re,
      Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im, Complex.I_re, Complex.I_im]
    ring
  have hDiffNeg :
      Complex.normSq W *
        Complex.normSq ((alpha0 : ℂ) * tensorModeFactorPlus angularMomentum uStart -
          Complex.I * ((((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) *
            (1 + uStart ^ 2))) -
        Complex.normSq ((alpha0 : ℂ) * tensorModeFactorMinus angularMomentum uStart -
          Complex.I * ((((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) *
            (1 + uStart ^ 2))) =
      -(4 * alpha0 * c0Real * ((angularMomentum + 1 : ℕ) : ℝ)) := by
    rw [hNormW, one_mul, hB1Norm, hB2Norm]
    ring
  have hDiffStrictNeg :
      Complex.normSq W *
        Complex.normSq ((alpha0 : ℂ) * tensorModeFactorPlus angularMomentum uStart -
          Complex.I * ((((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) *
            (1 + uStart ^ 2))) -
        Complex.normSq ((alpha0 : ℂ) * tensorModeFactorMinus angularMomentum uStart -
          Complex.I * ((((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) *
            (1 + uStart ^ 2))) < 0 := by
    rw [hDiffNeg]
    have hLP : (0 : ℝ) < ((angularMomentum + 1 : ℕ) : ℝ) := by positivity
    have : 0 < 4 * alpha0 * c0Real * ((angularMomentum + 1 : ℕ) : ℝ) := by positivity
    linarith
  have hNormF1End : Complex.normSq (tensorModeFactorPlus angularMomentum uEnd) =
      Complex.normSq (tensorModeFactorMinus angularMomentum uEnd) := by
    unfold tensorModeFactorPlus tensorModeFactorMinus
    simp only [uEnd, Complex.normSq_apply, Complex.add_re, Complex.add_im, Complex.sub_re,
      Complex.sub_im, Complex.mul_re, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im,
      Complex.I_re, Complex.I_im]
    ring
  have hNormF1EndPos : 0 < Complex.normSq (tensorModeFactorPlus angularMomentum uEnd) := by
    apply Complex.normSq_pos.mpr
    intro hZ
    have hIm : (tensorModeFactorPlus angularMomentum uEnd).im = 0 := by
      rw [hZ]; exact Complex.zero_im
    simp only [tensorModeFactorPlus, uEnd, Complex.add_im, Complex.mul_im, Complex.ofReal_re,
      Complex.ofReal_im, Complex.I_re, Complex.I_im, mul_zero, add_zero, mul_one, zero_add] at hIm
    have : (0 : ℝ) < ((angularMomentum + 1 : ℕ) : ℝ) := by positivity
    linarith
  have hRedDenNe :
      let c0 : ℂ := (((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) * (1 + uStart ^ 2)
      let B1 := (alpha0 : ℂ) * tensorModeFactorPlus angularMomentum uStart - Complex.I * c0
      let B2 := (alpha0 : ℂ) * tensorModeFactorMinus angularMomentum uStart - Complex.I * c0
      W * tensorModeFactorMinus angularMomentum uEnd * B1 -
        tensorModeFactorPlus angularMomentum uEnd * B2 ≠ 0 := by
    intro c0 B1 B2 hZ
    have hEq := sub_eq_zero.mp hZ
    have hNormEq := congrArg Complex.normSq hEq
    rw [map_mul, map_mul, map_mul, ← hNormF1End] at hNormEq
    have hDiff : Complex.normSq W * Complex.normSq B1 - Complex.normSq B2 < 0 := hDiffStrictNeg
    have hEnd := hNormF1EndPos
    generalize Complex.normSq W = nW at hNormEq hDiff
    generalize Complex.normSq B1 = nB1 at hNormEq hDiff
    generalize Complex.normSq B2 = nB2 at hNormEq hDiff
    generalize Complex.normSq (tensorModeFactorPlus angularMomentum uEnd) = nEnd at hNormEq hEnd
    nlinarith only [hNormEq, hDiff, hEnd]
  have hRedNeg :
      (tensorGaussianInitialStateReducedExponent alpha0 angularMomentum uStart uEnd).re < 0 := by
    have hForm := reduced_exponent_real_part_formula alpha0 dimensionlessFinal angularMomentum
      uStart hQ1 hRedDenNe
    rw [hForm]
    have hDNormPos :
        0 < Complex.normSq
          (W * tensorModeFactorMinus angularMomentum uEnd *
              ((alpha0 : ℂ) * tensorModeFactorPlus angularMomentum uStart -
                Complex.I * ((((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) *
                  (1 + uStart ^ 2))) -
            tensorModeFactorPlus angularMomentum uEnd *
              ((alpha0 : ℂ) * tensorModeFactorMinus angularMomentum uStart -
                Complex.I * ((((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) *
                  (1 + uStart ^ 2)))) := Complex.normSq_pos.mpr hRedDenNe
    have hPrefPos :
        0 < ((angularMomentum * (angularMomentum + 1) * (angularMomentum + 2) : ℕ) : ℝ) *
          dimensionlessFinal /
          (2 * Complex.normSq
            (W * tensorModeFactorMinus angularMomentum uEnd *
                ((alpha0 : ℂ) * tensorModeFactorPlus angularMomentum uStart -
                  Complex.I * ((((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) *
                    (1 + uStart ^ 2))) -
              tensorModeFactorPlus angularMomentum uEnd *
                ((alpha0 : ℂ) * tensorModeFactorMinus angularMomentum uStart -
                  Complex.I * ((((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) *
                    (1 + uStart ^ 2))))) := by
      have : (0 : ℝ) <
          ((angularMomentum * (angularMomentum + 1) * (angularMomentum + 2) : ℕ) : ℝ) := by
        exact_mod_cast (by positivity :
          0 < angularMomentum * (angularMomentum + 1) * (angularMomentum + 2))
      positivity
    nlinarith
  refine ⟨hRedNeg, ?_⟩
  intro hDeltaNe
  have hConjW : starRingEnd ℂ W = W⁻¹ := by
    have hMul : W * starRingEnd ℂ W = 1 := by
      rw [Complex.mul_conj, hNormW]; simp
    have hWne : W ≠ 0 := by
      intro hZ; rw [hZ, map_zero] at hNormW; norm_num at hNormW
    exact (eq_inv_of_mul_eq_one_right hMul)
  have hConjF10 : starRingEnd ℂ (tensorModeFactorPlus angularMomentum uStart) =
      tensorModeFactorMinus angularMomentum uStart := by
    unfold tensorModeFactorPlus tensorModeFactorMinus
    rw [huEq]
    simp [sub_eq_add_neg]
  have hConjF20 : starRingEnd ℂ (tensorModeFactorMinus angularMomentum uStart) =
      tensorModeFactorPlus angularMomentum uStart := by
    unfold tensorModeFactorPlus tensorModeFactorMinus
    rw [huEq]
    simp
  have hConjF11 : starRingEnd ℂ (tensorModeFactorPlus angularMomentum uEnd) =
      tensorModeFactorMinus angularMomentum uEnd := by
    unfold tensorModeFactorPlus tensorModeFactorMinus
    dsimp [uEnd]
    simp [sub_eq_add_neg]
  have hConjF21 : starRingEnd ℂ (tensorModeFactorMinus angularMomentum uEnd) =
      tensorModeFactorPlus angularMomentum uEnd := by
    unfold tensorModeFactorPlus tensorModeFactorMinus
    dsimp [uEnd]
    simp
  have hWne : W ≠ 0 := by
    intro hZ; rw [hZ, map_zero] at hNormW; norm_num at hNormW
  have hConjDelta :
      starRingEnd ℂ (tensorPerturbationMatrixDenominator angularMomentum uStart uEnd) =
        -(W⁻¹ * tensorPerturbationMatrixDenominator angularMomentum uStart uEnd) := by
    unfold tensorPerturbationMatrixDenominator
    change starRingEnd ℂ (W * _ * _ - _ * _) = _
    rw [map_sub, map_mul, map_mul, map_mul, hConjW, hConjF10, hConjF20, hConjF11, hConjF21]
    field_simp [hWne]
    ring
  have hA00Conj :
      starRingEnd ℂ (tensorPerturbationMatrix00 angularMomentum uStart uEnd) =
        tensorPerturbationMatrix00 angularMomentum uStart uEnd := by
    have hA00Eq :
        tensorPerturbationMatrix00 angularMomentum uStart uEnd =
          (c0Real : ℂ) *
            (W * tensorModeFactorMinus angularMomentum uEnd -
              tensorModeFactorPlus angularMomentum uEnd) /
            tensorPerturbationMatrixDenominator angularMomentum uStart uEnd := by
      unfold tensorPerturbationMatrix00
      rw [hOnePlusU0, hc0Eq]
    rw [hA00Eq, map_div₀, map_mul, map_sub, map_mul, Complex.conj_ofReal, hConjW, hConjF21,
      hConjF11, hConjDelta]
    field_simp [hWne, hDeltaNe]
    ring
  have hOnePlusU1 : 1 + uEnd ^ 2 = (dimensionlessFinal : ℂ) := by
    dsimp [uEnd]
    have hR1sq : Real.sqrt (dimensionlessFinal - 1) ^ 2 = dimensionlessFinal - 1 :=
      Real.sq_sqrt (by linarith)
    have hC : ((Real.sqrt (dimensionlessFinal - 1) : ℝ) : ℂ) ^ 2 =
        ((dimensionlessFinal - 1 : ℝ) : ℂ) := by exact_mod_cast hR1sq
    rw [hC]; push_cast; ring
  have hA11Conj :
      starRingEnd ℂ (tensorPerturbationMatrix11 angularMomentum uStart uEnd) =
        tensorPerturbationMatrix11 angularMomentum uStart uEnd := by
    let c1Real : ℝ := ((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) * dimensionlessFinal
    have hc1Eq :
        (((angularMomentum * (angularMomentum + 2) : ℕ) : ℝ) : ℂ) * (dimensionlessFinal : ℂ) =
          (c1Real : ℂ) := by
      dsimp [c1Real]; push_cast; rfl
    have hA11Eq :
        tensorPerturbationMatrix11 angularMomentum uStart uEnd =
          -(c1Real : ℂ) *
            (W * tensorModeFactorPlus angularMomentum uStart -
              tensorModeFactorMinus angularMomentum uStart) /
            tensorPerturbationMatrixDenominator angularMomentum uStart uEnd := by
      unfold tensorPerturbationMatrix11
      rw [hOnePlusU1]
      congr 1
      rw [← hc1Eq]
      ring
    rw [hA11Eq, map_div₀, map_mul, map_neg, map_sub, map_mul, Complex.conj_ofReal, hConjW,
      hConjF10, hConjF20, hConjDelta]
    field_simp [hWne, hDeltaNe]
    ring
  have hA00Im : (tensorPerturbationMatrix00 angularMomentum uStart uEnd).im = 0 :=
    Complex.conj_eq_iff_im.mp hA00Conj
  have hA11Im : (tensorPerturbationMatrix11 angularMomentum uStart uEnd).im = 0 :=
    Complex.conj_eq_iff_im.mp hA11Conj
  have hMargin : alpha0 - morseHeight (tensorPerturbationMatrix00 angularMomentum uStart uEnd) =
      alpha0 := by
    unfold morseHeight lorentzianExponent
    simp [Complex.mul_re, hA00Im]
  have hEq := gaussian_effective_eq_reduced alpha0 angularMomentum uStart uEnd hDeltaNe hRedDenNe
  exact ⟨hA00Im, hA11Im, hMargin, hAlphaPos, by rw [hEq.2]; exact hRedNeg⟩

/--
Headline Theorem 2 (`Vibe.PicardLefschetzGHPThimbleFLTAndL52SignatureSelection.thm_flt_discrete_cutoff_saddle_coalescence_and_robin_hartle_hawking_cure`):
1. Exact `HasDerivAt` minisuperspace lapse derivative and closed-form four-saddle structure:
   all four sub-horizon complex saddles (`signOne² = 1`, `signTwo² = 1`, `0 ≤ Q₀ ≤ 1 < Q₁`)
   and all four super-bounce real saddles (`signOne² = 1`, `signTwo² = 1`, `1 ≤ Q₀ < Q₁`),
   plus explicit `N_{+,+}`, `N_{+,-}`, `N_short`, and `N_long` specializations with
   `Im(N_{+,+}) = √(1 - Q₀) / H² > 0`, `Im(N_{+,-}) = -√(1 - Q₀) / H² < 0`,
   `h_FLT = -4 π² / H² < 0` vs `h_HH = +4 π² / H² > 0` at `Q₀ = 0`, exact fold-catastrophe
   coalescence onto `ℝ_+` at `Q₀ = 1` (`N_{+,+} = N_{+,-} = N_short = N_long`), and Di Tucci-
   Lehners Robin saddle `N_{+,-}` with real-axis Gaussian damping.
2. Exact perturbation convergence dichotomy across all `l ≥ 2`: at `Q₀ = 0`, FLT gives
   `Re(i S₂) = +l(l + 1)(l + 2) Q₁ / (2 H² (Q₁ + l(l + 2))) > 0` (inverse-Gaussian blowup) while
   Hartle-Hawking / Robin gives the exact negated negative value (`-4, -60/7, -120/7` at `H = 1,
   Q₁ = 4, l = 2, 4, 8`), and for all `0 < Q₀ < 1`, Dirichlet FLT blows up while Hartle-Hawking damps.
3. Exact discrete lattice Gaussian initial-state stability boundary: exact `l = 2` threshold
   `Q_{0, crit}(2) = 2 / 3` (`Re(I_eff) = 0` for every `Q₁ > 1`), universal sub-horizon UV
   obstruction (`∀ Q₀ ∈ (0, 1), ∃ L, ∀ l ≥ L, 0 < α₀ - Re(i A₀₀) ∧ Re(I_eff) > 0`), and
   universal super-bounce (`Q₀ ≥ 1`) convergence (`Re(I_eff) < 0` on both `N_short` and `N_long`
   with `φ₀`-margin `α₀ > 0`).
-/
theorem thm_flt_discrete_cutoff_saddle_coalescence_and_robin_hartle_hawking_cure :
    -- (1) Minisuperspace HasDerivAt four-saddle structure, HH vs FLT Morse heights, fold coalescence, and Robin cure
    ((∀ hubbleScale initialSquaredScale finalSquaredScale : ℝ, ∀ lapse : ℂ, lapse ≠ 0 →
        HasDerivAt
          (minisuperspaceBackgroundAction hubbleScale initialSquaredScale finalSquaredScale)
          (minisuperspaceBackgroundActionDerivative
            hubbleScale initialSquaredScale finalSquaredScale lapse)
          lapse) ∧
     (∀ hubbleScale dimensionlessInitial dimensionlessFinal signOne signTwo : ℝ,
        0 < hubbleScale → 0 ≤ dimensionlessInitial → dimensionlessInitial ≤ 1 →
        1 < dimensionlessFinal → signOne ^ 2 = 1 → signTwo ^ 2 = 1 →
        let q0 := dimensionlessInitial / hubbleScale ^ 2
        let q1 := dimensionlessFinal / hubbleScale ^ 2
        let lapse :=
          minisuperspaceSubHorizonSaddle hubbleScale dimensionlessInitial dimensionlessFinal
            signOne signTwo
        lapse ≠ 0 ∧
        lapse.re = signOne * Real.sqrt (dimensionlessFinal - 1) / hubbleScale ^ 2 ∧
        lapse.im = signTwo * Real.sqrt (1 - dimensionlessInitial) / hubbleScale ^ 2 ∧
        minisuperspaceBackgroundActionDerivative hubbleScale q0 q1 lapse = 0 ∧
        morseHeight (minisuperspaceBackgroundAction hubbleScale q0 q1 lapse) =
          -(4 * Real.pi ^ 2 * signTwo / hubbleScale ^ 2) * (1 - dimensionlessInitial) *
            Real.sqrt (1 - dimensionlessInitial)) ∧
     (∀ hubbleScale dimensionlessInitial dimensionlessFinal signOne signTwo : ℝ,
        0 < hubbleScale → 1 ≤ dimensionlessInitial → dimensionlessInitial < dimensionlessFinal →
        signOne ^ 2 = 1 → signTwo ^ 2 = 1 →
        let q0 := dimensionlessInitial / hubbleScale ^ 2
        let q1 := dimensionlessFinal / hubbleScale ^ 2
        let lapse :=
          minisuperspaceRealBounceSaddle hubbleScale dimensionlessInitial dimensionlessFinal
            signOne signTwo
        lapse ≠ 0 ∧
        lapse.im = 0 ∧
        minisuperspaceBackgroundActionDerivative hubbleScale q0 q1 lapse = 0 ∧
        morseHeight (minisuperspaceBackgroundAction hubbleScale q0 q1 lapse) = 0) ∧
     (∀ hubbleScale dimensionlessInitial dimensionlessFinal : ℝ,
        0 < hubbleScale → 0 ≤ dimensionlessInitial → dimensionlessInitial < 1 →
        1 < dimensionlessFinal →
        let q0 := dimensionlessInitial / hubbleScale ^ 2
        let q1 := dimensionlessFinal / hubbleScale ^ 2
        let saddleFLT :=
          minisuperspaceSubHorizonSaddle hubbleScale dimensionlessInitial dimensionlessFinal 1 1
        let saddleHH :=
          minisuperspaceSubHorizonSaddle hubbleScale dimensionlessInitial dimensionlessFinal 1 (-1)
        0 < saddleFLT.im ∧ saddleHH.im < 0 ∧
        saddleFLT.im = Real.sqrt (1 - dimensionlessInitial) / hubbleScale ^ 2 ∧
        saddleHH.im = -(Real.sqrt (1 - dimensionlessInitial) / hubbleScale ^ 2) ∧
        minisuperspaceBackgroundActionDerivative hubbleScale q0 q1 saddleFLT = 0 ∧
        minisuperspaceBackgroundActionDerivative hubbleScale q0 q1 saddleHH = 0 ∧
        morseHeight (minisuperspaceBackgroundAction hubbleScale q0 q1 saddleFLT) < 0 ∧
        0 < morseHeight (minisuperspaceBackgroundAction hubbleScale q0 q1 saddleHH)) ∧
     (∀ hubbleScale dimensionlessFinal : ℝ, 0 < hubbleScale → 1 < dimensionlessFinal →
        let q1 := dimensionlessFinal / hubbleScale ^ 2
        let saddleFLT0 := minisuperspaceSubHorizonSaddle hubbleScale 0 dimensionlessFinal 1 1
        let saddleHH0 := minisuperspaceSubHorizonSaddle hubbleScale 0 dimensionlessFinal 1 (-1)
        morseHeight (minisuperspaceBackgroundAction hubbleScale 0 q1 saddleFLT0) =
          -(4 * Real.pi ^ 2 / hubbleScale ^ 2) ∧
        morseHeight (minisuperspaceBackgroundAction hubbleScale 0 q1 saddleHH0) =
          4 * Real.pi ^ 2 / hubbleScale ^ 2 ∧
        (∀ lapse : ℂ,
          HasDerivAt (diTucciLehnersRobinBackgroundAction hubbleScale q1)
            (diTucciLehnersRobinBackgroundActionDerivative hubbleScale q1 lapse) lapse) ∧
        diTucciLehnersRobinBackgroundActionDerivative hubbleScale q1 saddleHH0 = 0 ∧
        morseHeight (diTucciLehnersRobinBackgroundAction hubbleScale q1 saddleHH0) =
          4 * Real.pi ^ 2 / hubbleScale ^ 2 ∧
        (∀ realLapse : ℝ,
          morseHeight (diTucciLehnersRobinBackgroundAction hubbleScale q1 (realLapse : ℂ)) =
            6 * Real.pi ^ 2 * (q1 - hubbleScale ^ 2 * realLapse ^ 2))) ∧
     (∀ hubbleScale dimensionlessInitial dimensionlessFinal : ℝ,
        0 < hubbleScale → 1 ≤ dimensionlessInitial → dimensionlessInitial < dimensionlessFinal →
        let q0 := dimensionlessInitial / hubbleScale ^ 2
        let q1 := dimensionlessFinal / hubbleScale ^ 2
        let saddleShort :=
          minisuperspaceRealBounceSaddle hubbleScale dimensionlessInitial dimensionlessFinal 1 (-1)
        let saddleLong :=
          minisuperspaceRealBounceSaddle hubbleScale dimensionlessInitial dimensionlessFinal 1 1
        saddleShort.im = 0 ∧ saddleLong.im = 0 ∧
        minisuperspaceBackgroundActionDerivative hubbleScale q0 q1 saddleShort = 0 ∧
        minisuperspaceBackgroundActionDerivative hubbleScale q0 q1 saddleLong = 0 ∧
        morseHeight (minisuperspaceBackgroundAction hubbleScale q0 q1 saddleShort) = 0 ∧
        morseHeight (minisuperspaceBackgroundAction hubbleScale q0 q1 saddleLong) = 0 ∧
        (saddleShort = saddleLong ↔ dimensionlessInitial = 1)) ∧
     (∀ hubbleScale dimensionlessFinal : ℝ, 0 < hubbleScale → 1 < dimensionlessFinal →
        minisuperspaceSubHorizonSaddle hubbleScale 1 dimensionlessFinal 1 1 =
          minisuperspaceSubHorizonSaddle hubbleScale 1 dimensionlessFinal 1 (-1) ∧
        minisuperspaceSubHorizonSaddle hubbleScale 1 dimensionlessFinal 1 1 =
          minisuperspaceRealBounceSaddle hubbleScale 1 dimensionlessFinal 1 (-1))) ∧
    -- (2) Perturbation convergence dichotomy at Q_0 = 0 (with exact l = 2, 4, 8 values) and 0 < Q_0 < 1
    ((∀ hubbleScale dimensionlessFinal : ℝ, ∀ angularMomentum : ℕ,
        0 < hubbleScale → 1 < dimensionlessFinal → 2 ≤ angularMomentum →
        let lReal : ℝ := (angularMomentum : ℝ)
        (1 / 2 : ℝ) *
            morseHeight
              (tensorPerturbationCoefficientZeroCutoffFLT
                hubbleScale dimensionlessFinal angularMomentum) =
          lReal * (lReal + 1) * (lReal + 2) * dimensionlessFinal /
            (2 * hubbleScale ^ 2 * (dimensionlessFinal + lReal * (lReal + 2))) ∧
        (1 / 2 : ℝ) *
            morseHeight
              (tensorPerturbationCoefficientZeroCutoffHartleHawking
                hubbleScale dimensionlessFinal angularMomentum) =
          -(lReal * (lReal + 1) * (lReal + 2) * dimensionlessFinal /
            (2 * hubbleScale ^ 2 * (dimensionlessFinal + lReal * (lReal + 2)))) ∧
        0 < (1 / 2 : ℝ) *
            morseHeight
              (tensorPerturbationCoefficientZeroCutoffFLT
                hubbleScale dimensionlessFinal angularMomentum) ∧
        (1 / 2 : ℝ) *
            morseHeight
              (tensorPerturbationCoefficientZeroCutoffHartleHawking
                hubbleScale dimensionlessFinal angularMomentum) < 0) ∧
     ((1 / 2 : ℝ) * morseHeight (tensorPerturbationCoefficientZeroCutoffHartleHawking 1 4 2) = -4 ∧
      (1 / 2 : ℝ) * morseHeight (tensorPerturbationCoefficientZeroCutoffHartleHawking 1 4 4) = -(60 / 7) ∧
      (1 / 2 : ℝ) * morseHeight (tensorPerturbationCoefficientZeroCutoffHartleHawking 1 4 8) = -(120 / 7)) ∧
     (∀ dimensionlessInitial dimensionlessFinal : ℝ, ∀ angularMomentum : ℕ,
        0 < dimensionlessInitial → dimensionlessInitial < 1 → 1 < dimensionlessFinal →
        2 ≤ angularMomentum →
        let r0 := Real.sqrt (1 - dimensionlessInitial)
        let uEnd : ℂ := (Real.sqrt (dimensionlessFinal - 1) : ℂ)
        0 < (1 / 2 : ℝ) *
            morseHeight
              (tensorPerturbationMatrix11 angularMomentum (-(r0 : ℂ) * Complex.I) uEnd) ∧
        (1 / 2 : ℝ) *
            morseHeight
              (tensorPerturbationMatrix11 angularMomentum ((r0 : ℂ) * Complex.I) uEnd) < 0)) ∧
    -- (3) Lattice Gaussian initial-state threshold Q_{0, crit}(2) = 2 / 3, UV obstruction, and super-bounce cure
    ((∀ dimensionlessFinal : ℝ, 1 < dimensionlessFinal →
        (tensorGaussianInitialStateEffectiveExponent
          (latticeGaussianInitialWidth (2 / 3) 2) 2
          (-(Real.sqrt (1 - (2 / 3 : ℝ)) : ℂ) * Complex.I)
          (Real.sqrt (dimensionlessFinal - 1) : ℂ)).re = 0) ∧
     (∀ dimensionlessInitial dimensionlessFinal : ℝ,
        0 < dimensionlessInitial → dimensionlessInitial < 1 → 1 < dimensionlessFinal →
        ∃ threshold : ℕ, ∀ angularMomentum : ℕ, threshold ≤ angularMomentum →
          let uStart : ℂ := -(Real.sqrt (1 - dimensionlessInitial) : ℂ) * Complex.I
          let uEnd : ℂ := (Real.sqrt (dimensionlessFinal - 1) : ℂ)
          let alpha0 := latticeGaussianInitialWidth dimensionlessInitial angularMomentum
          0 < alpha0 - morseHeight (tensorPerturbationMatrix00 angularMomentum uStart uEnd) ∧
          0 < (tensorGaussianInitialStateEffectiveExponent alpha0 angularMomentum uStart uEnd).re) ∧
     (∀ dimensionlessInitial dimensionlessFinal signTwo : ℝ, ∀ angularMomentum : ℕ,
        1 ≤ dimensionlessInitial → 1 < dimensionlessFinal → signTwo ^ 2 = 1 →
        2 ≤ angularMomentum →
        let uStart : ℂ := ((signTwo * Real.sqrt (dimensionlessInitial - 1) : ℝ) : ℂ)
        let uEnd : ℂ := (Real.sqrt (dimensionlessFinal - 1) : ℂ)
        let alpha0 := latticeGaussianInitialWidth dimensionlessInitial angularMomentum
        (tensorGaussianInitialStateReducedExponent alpha0 angularMomentum uStart uEnd).re < 0 ∧
        (tensorPerturbationMatrixDenominator angularMomentum uStart uEnd ≠ 0 →
          (tensorPerturbationMatrix00 angularMomentum uStart uEnd).im = 0 ∧
          (tensorPerturbationMatrix11 angularMomentum uStart uEnd).im = 0 ∧
          alpha0 - morseHeight (tensorPerturbationMatrix00 angularMomentum uStart uEnd) = alpha0 ∧
          0 < alpha0 ∧
          (tensorGaussianInitialStateEffectiveExponent
            alpha0 angularMomentum uStart uEnd).re < 0))) := by
  refine ⟨⟨minisuperspace_background_has_deriv,
           minisuperspace_sub_horizon_saddle_eval,
           minisuperspace_real_bounce_saddle_eval,
           ?_, ?_, ?_, ?_⟩,
          ⟨?_, ?_, ?_⟩,
          ⟨lattice_gaussian_mode2_exact_threshold, sub_horizon_uv_obstruction, ?_⟩⟩
  · intro hubbleScale dimensionlessInitial dimensionlessFinal hH hQ0Nonneg hQ0Lt hQ1Gt
    have hFLT := minisuperspace_sub_horizon_saddle_eval
      hubbleScale dimensionlessInitial dimensionlessFinal 1 1 hH hQ0Nonneg (le_of_lt hQ0Lt) hQ1Gt
      (by norm_num) (by norm_num)
    have hHH := minisuperspace_sub_horizon_saddle_eval
      hubbleScale dimensionlessInitial dimensionlessFinal 1 (-1) hH hQ0Nonneg (le_of_lt hQ0Lt) hQ1Gt
      (by norm_num) (by norm_num)
    have hR0Pos : 0 < Real.sqrt (1 - dimensionlessInitial) := Real.sqrt_pos.mpr (by linarith)
    have hPiPos : 0 < Real.pi := Real.pi_pos
    have hOneMinusPos : 0 < 1 - dimensionlessInitial := by linarith
    refine ⟨?_, ?_, ?_, ?_, hFLT.2.2.2.1, hHH.2.2.2.1, ?_, ?_⟩
    · rw [hFLT.2.2.1]; positivity
    · rw [hHH.2.2.1]
      have hPos : 0 < Real.sqrt (1 - dimensionlessInitial) / hubbleScale ^ 2 := by positivity
      have hNeg : -1 * Real.sqrt (1 - dimensionlessInitial) / hubbleScale ^ 2 =
          -(Real.sqrt (1 - dimensionlessInitial) / hubbleScale ^ 2) := by ring
      linarith
    · rw [hFLT.2.2.1]; ring
    · rw [hHH.2.2.1]; ring
    · rw [hFLT.2.2.2.2]
      have : 0 < 4 * Real.pi ^ 2 * 1 / hubbleScale ^ 2 * (1 - dimensionlessInitial) *
          Real.sqrt (1 - dimensionlessInitial) := by positivity
      linarith
    · rw [hHH.2.2.2.2]
      have hPos : 0 < 4 * Real.pi ^ 2 / hubbleScale ^ 2 * (1 - dimensionlessInitial) *
          Real.sqrt (1 - dimensionlessInitial) := by positivity
      have hEq : -(4 * Real.pi ^ 2 * -1 / hubbleScale ^ 2) * (1 - dimensionlessInitial) *
          Real.sqrt (1 - dimensionlessInitial) =
          4 * Real.pi ^ 2 / hubbleScale ^ 2 * (1 - dimensionlessInitial) *
            Real.sqrt (1 - dimensionlessInitial) := by ring
      linarith
  · intro hubbleScale dimensionlessFinal hH hQ1Gt
    have hFLT := minisuperspace_sub_horizon_saddle_eval
      hubbleScale 0 dimensionlessFinal 1 1 hH (by norm_num) (by norm_num) hQ1Gt
      (by norm_num) (by norm_num)
    have hHH := minisuperspace_sub_horizon_saddle_eval
      hubbleScale 0 dimensionlessFinal 1 (-1) hH (by norm_num) (by norm_num) hQ1Gt
      (by norm_num) (by norm_num)
    have hRobin := di_tucci_lehners_robin_saddle_and_damping hubbleScale dimensionlessFinal hH hQ1Gt
    have hZeroDiv : (0 : ℝ) / hubbleScale ^ 2 = 0 := zero_div _
    refine ⟨?_, ?_, fun lapse => di_tucci_lehners_robin_has_deriv hubbleScale _ lapse,
      hRobin.1, hRobin.2.1, hRobin.2.2⟩
    · have h1 := hFLT.2.2.2.2
      rw [hZeroDiv] at h1
      rw [h1]
      simp only [sub_zero, Real.sqrt_one, mul_one]
    · have h2 := hHH.2.2.2.2
      rw [hZeroDiv] at h2
      rw [h2]
      simp only [sub_zero, Real.sqrt_one, mul_one]
      ring
  · intro hubbleScale dimensionlessInitial dimensionlessFinal hH hQ0Ge hQ0Lt
    have hShort := minisuperspace_real_bounce_saddle_eval
      hubbleScale dimensionlessInitial dimensionlessFinal 1 (-1) hH hQ0Ge hQ0Lt
      (by norm_num) (by norm_num)
    have hLong := minisuperspace_real_bounce_saddle_eval
      hubbleScale dimensionlessInitial dimensionlessFinal 1 1 hH hQ0Ge hQ0Lt
      (by norm_num) (by norm_num)
    refine ⟨hShort.2.1, hLong.2.1, hShort.2.2.1, hLong.2.2.1, hShort.2.2.2, hLong.2.2.2, ?_⟩
    constructor
    · intro hEq
      have hRe := congrArg Complex.re hEq
      simp only [minisuperspaceRealBounceSaddle, Complex.ofReal_re] at hRe
      have hH2ne : hubbleScale ^ 2 ≠ 0 := pow_ne_zero 2 (ne_of_gt hH)
      have hSqrtZero : Real.sqrt (dimensionlessInitial - 1) = 0 := by
        have hM := congrArg (fun x => x * hubbleScale ^ 2) hRe
        field_simp [hH2ne] at hM
        linarith
      have hSq := Real.sq_sqrt (show 0 ≤ dimensionlessInitial - 1 by linarith)
      rw [hSqrtZero] at hSq
      linarith
    · intro hQ0Eq
      subst hQ0Eq
      unfold minisuperspaceRealBounceSaddle
      simp only [sub_self, Real.sqrt_zero, mul_zero, add_zero]
  · intro hubbleScale dimensionlessFinal _ _
    unfold minisuperspaceSubHorizonSaddle minisuperspaceRealBounceSaddle
    constructor <;>
      simp only [sub_self, Real.sqrt_zero, mul_zero, zero_div, Complex.ofReal_zero, zero_mul,
        add_zero]
  · intro hubbleScale dimensionlessFinal angularMomentum hH hQ1 hL
    have hZ := zero_cutoff_tensor_coefficients_closed_form
      hubbleScale dimensionlessFinal angularMomentum hH hQ1 (by omega)
    exact ⟨hZ.2.2.1, hZ.2.2.2.1, hZ.2.2.2.2.1, hZ.2.2.2.2.2⟩
  · have h2 := (zero_cutoff_tensor_coefficients_closed_form 1 4 2
      (by norm_num) (by norm_num) (by omega)).2.2.2.1
    have h4 := (zero_cutoff_tensor_coefficients_closed_form 1 4 4
      (by norm_num) (by norm_num) (by omega)).2.2.2.1
    have h8 := (zero_cutoff_tensor_coefficients_closed_form 1 4 8
      (by norm_num) (by norm_num) (by omega)).2.2.2.1
    refine ⟨?_, ?_, ?_⟩
    · rw [h2]; norm_num
    · rw [h4]; norm_num
    · rw [h8]; norm_num
  · intro dimensionlessInitial dimensionlessFinal angularMomentum hQ0Pos hQ0Lt hQ1 hL
    have hD := sub_horizon_dirichlet_dichotomy
      dimensionlessInitial dimensionlessFinal angularMomentum hQ0Pos hQ0Lt hQ1 (by omega)
    exact ⟨hD.2.2.1, hD.2.2.2⟩
  · intro dimensionlessInitial dimensionlessFinal signTwo angularMomentum hQ0Ge hQ1 hS2 hL
    exact super_bounce_universal_stability
      dimensionlessInitial dimensionlessFinal signTwo angularMomentum hQ0Ge hQ1 hS2 (by omega)

/-! ## Section 3: `L_{5, 2}` Complex Lapse Signature Dichotomy, Causal Diamonds, and 6-Port Unitarity -/

/-- Genuine `6 × 6` bordered Cayley-Menger matrix of five 4D vertices in `ℂ⁴` under a complexified
    diagonal metric `metricDiagonal : Fin 4 → ℂ`: `(0, 0) ↦ 0`, border `(0, j+1), (i+1, 0) ↦ 1`,
    and interior `(i+1, j+1) ↦ ∑ k, g_k (v_i(k) - v_j(k))²`. -/
def cayleyMengerMatrix6 (vertices : Fin 5 → Fin 4 → ℂ) (metricDiagonal : Fin 4 → ℂ) :
    Matrix (Fin 6) (Fin 6) ℂ :=
  Fin.cases
    (Fin.cases (0 : ℂ) (fun _ => (1 : ℂ)))
    (fun i => Fin.cases (1 : ℂ)
      (fun j => ∑ k : Fin 4, metricDiagonal k * (vertices i k - vertices j k) ^ 2))

/-- Edge-displacement `4 × 4` matrix extracted from five vertices with columns `v_{j+1} - v₀`. -/
def simplexEdgeMatrixFromVertices (vertices : Fin 5 → Fin 4 → ℂ) : Matrix (Fin 4) (Fin 4) ℂ :=
  fun row col => vertices col.succ row - vertices 0 row

/-- Five-vertex 4-simplex with base vertex `0` and remaining vertices given by the columns of `E`. -/
def simplexVerticesFromEdgeMatrix (edgeMatrix : Matrix (Fin 4) (Fin 4) ℂ) : Fin 5 → Fin 4 → ℂ :=
  Fin.cases (fun _ => (0 : ℂ)) (fun col row => edgeMatrix row col)

/-- Unit-scale edge-displacement `4 × 4` matrix of a canonical `D₄` 16-cell 4-simplex. -/
def d4SimplexUnitEdgeMatrix : Matrix (Fin 4) (Fin 4) ℂ :=
  ![![(1 : ℂ), (1 : ℂ), (1 / 2 : ℂ), (1 / 2 : ℂ)],
    ![(1 : ℂ), (0 : ℂ), (1 / 2 : ℂ), (1 / 2 : ℂ)],
    ![(0 : ℂ), (0 : ℂ), (1 / 2 : ℂ), (1 / 2 : ℂ)],
    ![(0 : ℂ), (0 : ℂ), (1 / 2 : ℂ), (-(1 / 2 : ℂ))]]

/-- Exact edge-displacement `4 × 4` matrix of a canonical `D₄` 16-cell 4-simplex scaled by `l₀`. -/
def d4SimplexEdgeMatrix (edgeScale : ℝ) : Matrix (Fin 4) (Fin 4) ℂ :=
  (edgeScale : ℂ) • d4SimplexUnitEdgeMatrix

/-- Orthogonal 4-simplex edge-displacement matrix `l₀ I₄`. -/
def orthogonalSimplexEdgeMatrix (edgeScale : ℝ) : Matrix (Fin 4) (Fin 4) ℂ :=
  (edgeScale : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ)

/-- Five vertices of the canonical `D₄` 16-cell 4-simplex scaled by `l₀`. -/
def d4SimplexVertices (edgeScale : ℝ) : Fin 5 → Fin 4 → ℂ :=
  simplexVerticesFromEdgeMatrix (d4SimplexEdgeMatrix edgeScale)

/-- Five vertices of the orthogonal 4-simplex scaled by `l₀`. -/
def orthogonalSimplexVertices (edgeScale : ℝ) : Fin 5 → Fin 4 → ℂ :=
  simplexVerticesFromEdgeMatrix (orthogonalSimplexEdgeMatrix edgeScale)

/-- Cayley-Menger squared 4-volume `V₄² = -(1 / 9216) det(CM₆)` of the `D₄` 16-cell 4-simplex. -/
def cayleyMengerVolumeSquaredD4 (edgeScale : ℝ) (metricDiagonal : Fin 4 → ℂ) : ℂ :=
  (-(1 / 9216 : ℝ) : ℂ) *
    (cayleyMengerMatrix6 (d4SimplexVertices edgeScale) metricDiagonal).det

/-- Cayley-Menger squared 4-volume `V₄² = -(1 / 9216) det(CM₆)` of the orthogonal 4-simplex. -/
def cayleyMengerVolumeSquaredDiagonal (edgeScale : ℝ) (metricDiagonal : Fin 4 → ℂ) : ℂ :=
  (-(1 / 9216 : ℝ) : ℂ) *
    (cayleyMengerMatrix6 (orthogonalSimplexVertices edgeScale) metricDiagonal).det

/-- Single-lapse complexified diagonal metric `(λ₀² e^{i θ}, 1, 1, 1)` interpolating `(4, 0)`
    at `θ = 0` to `(3, 1)` at `θ = π`. -/
def singleLapseWickDiagonal (timelikeStretch angleTheta : ℝ) : Fin 4 → ℂ :=
  ![((timelikeStretch ^ 2 : ℝ) : ℂ) * Complex.exp (Complex.I * (angleTheta : ℂ)), 1, 1, 1]

/-- Double-Wick complexified diagonal metric `(λ₀² e^{i θ}, λ₁² e^{i θ}, 1, 1)` interpolating
    `(4, 0)` at `θ = 0` to `(2, 2)` at `θ = π`. -/
def doubleWickDiagonal (stretchOne stretchTwo angleTheta : ℝ) : Fin 4 → ℂ :=
  ![((stretchOne ^ 2 : ℝ) : ℂ) * Complex.exp (Complex.I * (angleTheta : ℂ)),
    ((stretchTwo ^ 2 : ℝ) : ℂ) * Complex.exp (Complex.I * (angleTheta : ℂ)), 1, 1]

/-- Continuous causal square-root volume branch `V₄(θ) = (l₀⁴ λ₀ / 48) e^{i θ / 2}` along
    `(4, 0) → (3, 1)` on the `D₄` 16-cell 4-simplex. -/
def singleLapseVolumeBranchD4 (edgeScale timelikeStretch angleTheta : ℝ) : ℂ :=
  ((edgeScale ^ 4 * timelikeStretch / 48 : ℝ) : ℂ) *
    Complex.exp (Complex.I * ((angleTheta / 2 : ℝ) : ℂ))

/-- Continuous analytic-continuation square-root volume branch `V₄(θ) = (l₀⁴ λ₀ λ₁ / 48) e^{i θ}`
    along `(4, 0) → (2, 2)` on the `D₄` 16-cell 4-simplex. -/
def doubleWickVolumeBranchD4 (edgeScale stretchOne stretchTwo angleTheta : ℝ) : ℂ :=
  ((edgeScale ^ 4 * stretchOne * stretchTwo / 48 : ℝ) : ℂ) *
    Complex.exp (Complex.I * (angleTheta : ℂ))

/-- Ambient integer Gram matrix of `L_{5, 2} = D₄ ⊕ U ⊕ ⟨-2⟩` on `ℤ⁷`. -/
def ambientL52GramMatrix : Matrix (Fin 7) (Fin 7) ℤ :=
  ![![1, 0, 0, 0, 0, 0, 0],
    ![0, 1, 0, 0, 0, 0, 0],
    ![0, 0, 1, 0, 0, 0, 0],
    ![0, 0, 0, 1, 0, 0, 0],
    ![0, 0, 0, 0, 0, 1, 0],
    ![0, 0, 0, 0, 1, 0, 0],
    ![0, 0, 0, 0, 0, 0, -2]]

/-- Integral `ℤ⁷` basis matrix of `L_{5, 2} = D₄ ⊕ U ⊕ ⟨-2⟩` (`D₄` simple roots plus `U ⊕ ⟨-2⟩`). -/
def ambientL52BasisMatrix : Matrix (Fin 7) (Fin 7) ℤ :=
  ![![1, 0, 0, 0, 0, 0, 0],
    ![-1, 1, 0, 0, 0, 0, 0],
    ![0, -1, 1, 1, 0, 0, 0],
    ![0, 0, -1, 1, 0, 0, 0],
    ![0, 0, 0, 0, 1, 0, 0],
    ![0, 0, 0, 0, 0, 1, 0],
    ![0, 0, 0, 0, 0, 0, 1]]

/-- Twice the inverse of `ambientL52BasisMatrix`, converting ambient `L_{5, 2}` coordinates to
    twice the integral `L_{5, 2}`-basis coordinates. -/
def twiceInverseBasisL52 : Matrix (Fin 7) (Fin 7) ℤ :=
  ![![2, 0, 0, 0, 0, 0, 0],
    ![2, 2, 0, 0, 0, 0, 0],
    ![1, 1, 1, -1, 0, 0, 0],
    ![1, 1, 1, 1, 0, 0, 0],
    ![0, 0, 0, 0, 2, 0, 0],
    ![0, 0, 0, 0, 0, 2, 0],
    ![0, 0, 0, 0, 0, 0, 2]]

/-- Four-column integer generator matrix of Euclidean `(4, 0)` `D₄` inside `L_{5, 2}`. -/
def embeddingGenerators40 : Matrix (Fin 7) (Fin 4) ℤ :=
  ![![1, 1, 0, 0],
    ![1, -1, 1, 0],
    ![0, 0, 1, 1],
    ![0, 0, 0, 1],
    ![0, 0, 0, 0],
    ![0, 0, 0, 0],
    ![0, 0, 0, 0]]

/-- Four-column integer generator matrix of Lorentzian `(3, 1)` `D_{3, 1}` inside `L_{5, 2}`. -/
def embeddingGenerators31 : Matrix (Fin 7) (Fin 4) ℤ :=
  ![![1, 1, 0, 0],
    ![1, -1, 1, 0],
    ![0, 0, 1, 1],
    ![0, 0, 0, 1],
    ![0, 0, 0, 0],
    ![0, 0, 0, 0],
    ![1, 1, 0, 0]]

/-- Four-column integer generator matrix of split `(2, 2)` `D_{1, 1} ⊕ U` inside `L_{5, 2}`. -/
def embeddingGenerators22 : Matrix (Fin 7) (Fin 4) ℤ :=
  ![![1, 1, 0, 0],
    ![1, -1, 0, 0],
    ![0, 0, 0, 0],
    ![0, 0, 0, 0],
    ![0, 0, 1, 0],
    ![0, 0, 0, 1],
    ![1, 1, 0, 0]]

/-- Coordinates of `embeddingGenerators40` in the integral `L_{5, 2}` basis. -/
def embeddingInL52Basis40 : Matrix (Fin 7) (Fin 4) ℤ :=
  ![![1, 1, 0, 0],
    ![2, 0, 1, 0],
    ![1, 0, 1, 0],
    ![1, 0, 1, 1],
    ![0, 0, 0, 0],
    ![0, 0, 0, 0],
    ![0, 0, 0, 0]]

/-- Coordinates of `embeddingGenerators31` in the integral `L_{5, 2}` basis. -/
def embeddingInL52Basis31 : Matrix (Fin 7) (Fin 4) ℤ :=
  ![![1, 1, 0, 0],
    ![2, 0, 1, 0],
    ![1, 0, 1, 0],
    ![1, 0, 1, 1],
    ![0, 0, 0, 0],
    ![0, 0, 0, 0],
    ![1, 1, 0, 0]]

/-- Coordinates of `embeddingGenerators22` in the integral `L_{5, 2}` basis. -/
def embeddingInL52Basis22 : Matrix (Fin 7) (Fin 4) ℤ :=
  ![![1, 1, 0, 0],
    ![2, 0, 0, 0],
    ![1, 0, 0, 0],
    ![1, 0, 0, 0],
    ![0, 0, 1, 0],
    ![0, 0, 0, 1],
    ![1, 1, 0, 0]]

/-- Explicit `4 × 7` integer left-inverse certifying primitivity of `(4, 0)` in `L_{5, 2}`. -/
def leftInverseL52Embedding40 : Matrix (Fin 4) (Fin 7) ℤ :=
  ![![0, 1, -1, 0, 0, 0, 0],
    ![1, -1, 1, 0, 0, 0, 0],
    ![0, -1, 2, 0, 0, 0, 0],
    ![0, 0, -1, 1, 0, 0, 0]]

/-- Explicit `4 × 7` integer left-inverse certifying primitivity of `(3, 1)` in `L_{5, 2}`. -/
def leftInverseL52Embedding31 : Matrix (Fin 4) (Fin 7) ℤ :=
  leftInverseL52Embedding40

/-- Explicit `4 × 7` integer left-inverse certifying primitivity of `(2, 2)` in `L_{5, 2}`. -/
def leftInverseL52Embedding22 : Matrix (Fin 4) (Fin 7) ℤ :=
  ![![0, 0, 1, 0, 0, 0, 0],
    ![1, 0, -1, 0, 0, 0, 0],
    ![0, 0, 0, 0, 1, 0, 0],
    ![0, 0, 0, 0, 0, 1, 0]]

/-- Induced `4 × 4` Gram matrix of Euclidean `(4, 0)` `D₄` inside `L_{5, 2}`. -/
def inducedGram40 : Matrix (Fin 4) (Fin 4) ℤ :=
  embeddingGenerators40ᵀ * ambientL52GramMatrix * embeddingGenerators40

/-- Induced `4 × 4` Gram matrix of Lorentzian `(3, 1)` `D_{3, 1}` inside `L_{5, 2}`. -/
def inducedGram31 : Matrix (Fin 4) (Fin 4) ℤ :=
  embeddingGenerators31ᵀ * ambientL52GramMatrix * embeddingGenerators31

/-- Induced `4 × 4` Gram matrix of split `(2, 2)` `D_{1, 1} ⊕ U` inside `L_{5, 2}`. -/
def inducedGram22 : Matrix (Fin 4) (Fin 4) ℤ :=
  embeddingGenerators22ᵀ * ambientL52GramMatrix * embeddingGenerators22

/-- Even `D₄` coordinate-sum parity on `ℤ⁴`. -/
def evenIntegerParityFour (vector : ℤ × ℤ × ℤ × ℤ) : Prop :=
  (2 : ℤ) ∣ (vector.1 + vector.2.1 + vector.2.2.1 + vector.2.2.2)

/-- Split-signature `(2, 2)` quadratic form `Q_{2, 2}(t₁, t₂, x₁, x₂) = t₁² + t₂² - x₁² - x₂²`. -/
def splitTwoTwoQuadraticForm (vector : ℤ × ℤ × ℤ × ℤ) : ℤ :=
  vector.1 ^ 2 + vector.2.1 ^ 2 - vector.2.2.1 ^ 2 - vector.2.2.2 ^ 2

/-- Lorentzian `(3, 1)` quadratic form `Q_{3, 1}(t, x, y, z) = t² - x² - y² - z²`. -/
def lorentzianThreeOneQuadraticForm (vector : ℤ × ℤ × ℤ × ℤ) : ℤ :=
  vector.1 ^ 2 - vector.2.1 ^ 2 - vector.2.2.1 ^ 2 - vector.2.2.2 ^ 2

/-- Componentwise difference of integer 4-vectors. -/
def subtractIntegerVectorFour (left right : ℤ × ℤ × ℤ × ℤ) : ℤ × ℤ × ℤ × ℤ :=
  (left.1 - right.1, left.2.1 - right.2.1, left.2.2.1 - right.2.2.1, left.2.2.2 - right.2.2.2)

/-- Split-signature `(2, 2)` discrete `D_{2, 2}` causal diamond between `0` and `(T, 0, 0, 0)`. -/
def splitTwoTwoCausalDiamond (timeExtent : ℤ) : Set (ℤ × ℤ × ℤ × ℤ) :=
  {vector |
    evenIntegerParityFour vector ∧
    0 ≤ splitTwoTwoQuadraticForm vector ∧
    0 ≤ splitTwoTwoQuadraticForm (subtractIntegerVectorFour (timeExtent, 0, 0, 0) vector)}

/-- Lorentzian `(3, 1)` discrete future `D_{3, 1}` causal diamond between `0` and `(T, 0, 0, 0)`. -/
def lorentzianThreeOneCausalDiamond (timeExtent : ℤ) : Set (ℤ × ℤ × ℤ × ℤ) :=
  {vector |
    evenIntegerParityFour vector ∧
    0 ≤ vector.1 ∧ vector.1 ≤ timeExtent ∧
    0 ≤ lorentzianThreeOneQuadraticForm vector ∧
    0 ≤ lorentzianThreeOneQuadraticForm (subtractIntegerVectorFour (timeExtent, 0, 0, 0) vector)}

/-- Explicit finite-set enumeration of the Lorentzian `D_{3, 1}` future causal diamond. -/
def lorentzianThreeOneCausalDiamondFinset (timeExtent : ℤ) : Finset (ℤ × ℤ × ℤ × ℤ) :=
  (Finset.Icc 0 timeExtent).biUnion fun x0 =>
    let radius := min x0 (timeExtent - x0)
    let box := Finset.Icc (-radius) radius
    ((box ×ˢ (box ×ˢ box)).filter fun s =>
      s.1 ^ 2 + s.2.1 ^ 2 + s.2.2 ^ 2 ≤ radius ^ 2 ∧
      (x0 + s.1 + s.2.1 + s.2.2) % 2 = 0).image fun s => (x0, s.1, s.2.1, s.2.2)

/-- `O_h`-isotropic 6-port Grover-phase unitary coin matrix
    `C(φ)_{j k} = δ_{j k} + (e^{i φ} - 1) / 6` on `ℂ⁶`. -/
def sixPortIsotropicCoinMatrix (phaseAngle : ℝ) : Matrix (Fin 6) (Fin 6) ℂ :=
  fun row column =>
    (if row = column then (1 : ℂ) else 0) +
      (Complex.exp (Complex.I * (phaseAngle : ℂ)) - 1) / 6

/-- Full discrete `D_{3, 1}` 6-port coin-plus-shift unitary transfer matrix `U = S (I ⊗ C(φ))`
    on any finite spatial lattice `Site` and bijective port shift `shift`. -/
def sixPortTransferMatrix {Site : Type*} [Fintype Site] [DecidableEq Site]
    (phaseAngle : ℝ) (shift : Site × Fin 6 ≃ Site × Fin 6) :
    Matrix (Site × Fin 6) (Site × Fin 6) ℂ :=
  fun target source =>
    if (shift.symm target).1 = source.1 then
      sixPortIsotropicCoinMatrix phaseAngle (shift.symm target).2 source.2
    else
      0

/-- The six `O_h`-symmetric null spatial displacement vectors `±e₁, ±e₂, ±e₃` on `D_{3, 1}`. -/
def sixPortDisplacement : Fin 6 → ℤ × ℤ × ℤ
  | ⟨0, _⟩ => (1, 0, 0)
  | ⟨1, _⟩ => (-1, 0, 0)
  | ⟨2, _⟩ => (0, 1, 0)
  | ⟨3, _⟩ => (0, -1, 0)
  | ⟨4, _⟩ => (0, 0, 1)
  | ⟨5, _⟩ => (0, 0, -1)

/-- Concrete periodic 3D cubic-torus `6`-port shift `(x, y, z, p) ↦ (x + Δx_p, y + Δy_p, z + Δz_p, p)`
    driven directly by `sixPortDisplacement` on `(ZMod L)³ × Fin 6`. -/
def periodicTorusSixPortShift (latticeSize : ℕ) [NeZero latticeSize] :
    (ZMod latticeSize × ZMod latticeSize × ZMod latticeSize) × Fin 6 ≃
      (ZMod latticeSize × ZMod latticeSize × ZMod latticeSize) × Fin 6 where
  toFun state :=
    let step := sixPortDisplacement state.2
    ((state.1.1 + (step.1 : ZMod latticeSize),
      state.1.2.1 + (step.2.1 : ZMod latticeSize),
      state.1.2.2 + (step.2.2 : ZMod latticeSize)), state.2)
  invFun state :=
    let step := sixPortDisplacement state.2
    ((state.1.1 - (step.1 : ZMod latticeSize),
      state.1.2.1 - (step.2.1 : ZMod latticeSize),
      state.1.2.2 - (step.2.2 : ZMod latticeSize)), state.2)
  left_inv state := by
    rcases state with ⟨⟨x, y, z⟩, port⟩
    simp only [add_sub_cancel_right]
  right_inv state := by
    rcases state with ⟨⟨x, y, z⟩, port⟩
    simp only [sub_add_cancel]

private lemma simplex_edge_from_vertices_from_edge (edgeMatrix : Matrix (Fin 4) (Fin 4) ℂ) :
    simplexEdgeMatrixFromVertices (simplexVerticesFromEdgeMatrix edgeMatrix) = edgeMatrix := by
  ext row col
  simp only [simplexEdgeMatrixFromVertices, simplexVerticesFromEdgeMatrix, Fin.cases_succ,
    Fin.cases_zero, sub_zero]

private lemma cayley_menger_matrix6_det
    (vertices : Fin 5 → Fin 4 → ℂ) (metricDiagonal : Fin 4 → ℂ) :
    (cayleyMengerMatrix6 vertices metricDiagonal).det =
      (-16 : ℂ) *
        ((simplexEdgeMatrixFromVertices vertices)ᵀ * Matrix.diagonal metricDiagonal *
          simplexEdgeMatrixFromVertices vertices).det := by
  let CM : Matrix (Fin 6) (Fin 6) ℂ := cayleyMengerMatrix6 vertices metricDiagonal
  let E : Matrix (Fin 4) (Fin 4) ℂ := simplexEdgeMatrixFromVertices vertices
  let G : Matrix (Fin 4) (Fin 4) ℂ := Eᵀ * Matrix.diagonal metricDiagonal * E
  let P : Matrix (Fin 6) (Fin 6) ℂ :=
    ![![1, 0, 0, 0, 0, 0],
      ![0, 1, 0, 0, 0, 0],
      ![0, -1, 1, 0, 0, 0],
      ![0, -1, 0, 1, 0, 0],
      ![0, -1, 0, 0, 1, 0],
      ![0, -1, 0, 0, 0, 1]]
  have hPdet : P.det = 1 := by
    rw [Matrix.det_succ_row_zero, Finset.sum_eq_single (0 : Fin 6)]
    · have hP00 : P 0 0 = 1 := rfl
      rw [hP00]
      simp only [Fin.val_zero, pow_zero, one_mul, Fin.succAbove_zero]
      let P5 : Matrix (Fin 5) (Fin 5) ℂ := P.submatrix Fin.succ Fin.succ
      change P5.det = 1
      rw [Matrix.det_succ_row_zero, Finset.sum_eq_single (0 : Fin 5)]
      · have hP500 : P5 0 0 = 1 := rfl
        rw [hP500]
        simp only [Fin.val_zero, pow_zero, one_mul, Fin.succAbove_zero]
        have hI4 : P5.submatrix Fin.succ Fin.succ = (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
          ext i j
          fin_cases i <;> fin_cases j <;> rfl
        rw [hI4, Matrix.det_one]
      · intro j _ hNe
        have hZero : P5 0 j = 0 := by
          fin_cases j
          · exact False.elim (hNe rfl)
          all_goals rfl
        rw [hZero, mul_zero, zero_mul]
      · intro hNotMem
        exact False.elim (hNotMem (Finset.mem_univ _))
    · intro j _ hNe
      have hZero : P 0 j = 0 := by
        fin_cases j
        · exact False.elim (hNe rfl)
        all_goals rfl
      rw [hZero, mul_zero, zero_mul]
    · intro hNotMem
      exact False.elim (hNotMem (Finset.mem_univ _))
  have hSumP0 : ∀ f : Fin 6 → ℂ, ∑ a : Fin 6, P 0 a * f a = f 0 := by
    intro f
    rw [Fin.sum_univ_six]
    simp only [P, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val, one_mul, zero_mul,
      add_zero]
  have hSumP1 : ∀ f : Fin 6 → ℂ, ∑ a : Fin 6, P 1 a * f a = f 1 := by
    intro f
    rw [Fin.sum_univ_six]
    simp only [P, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val, one_mul, zero_mul,
      add_zero, zero_add]
  have hSumPsucc : ∀ (i : Fin 4) (f : Fin 6 → ℂ),
      ∑ a : Fin 6, P i.succ.succ a * f a = f i.succ.succ - f 1 := by
    intro i f
    rw [Fin.sum_univ_six]
    fin_cases i
    · change P 2 0 * f 0 + P 2 1 * f 1 + P 2 2 * f 2 + P 2 3 * f 3 + P 2 4 * f 4 + P 2 5 * f 5 =
        f 2 - f 1
      simp only [P, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val, one_mul, neg_mul,
        zero_mul, add_zero, zero_add]
      ring
    · change P 3 0 * f 0 + P 3 1 * f 1 + P 3 2 * f 2 + P 3 3 * f 3 + P 3 4 * f 4 + P 3 5 * f 5 =
        f 3 - f 1
      simp only [P, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val, one_mul, neg_mul,
        zero_mul, add_zero, zero_add]
      ring
    · change P 4 0 * f 0 + P 4 1 * f 1 + P 4 2 * f 2 + P 4 3 * f 3 + P 4 4 * f 4 + P 4 5 * f 5 =
        f 4 - f 1
      simp only [P, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val, one_mul, neg_mul,
        zero_mul, add_zero, zero_add]
      ring
    · change P 5 0 * f 0 + P 5 1 * f 1 + P 5 2 * f 2 + P 5 3 * f 3 + P 5 4 * f 4 + P 5 5 * f 5 =
        f 5 - f 1
      simp only [P, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val, one_mul, neg_mul,
        zero_mul, add_zero, zero_add]
      ring
  let M : Matrix (Fin 6) (Fin 6) ℂ := P * CM * Pᵀ
  have hMapply : ∀ r c : Fin 6, M r c = ∑ b : Fin 6, P c b * (∑ a : Fin 6, P r a * CM a b) := by
    intro r c
    dsimp only [M]
    rw [Matrix.mul_apply]
    apply Finset.sum_congr rfl
    intro b _
    rw [Matrix.mul_apply, Matrix.transpose_apply, mul_comm]
  have hCM00 : CM 0 0 = 0 := by
    simp only [CM, cayleyMengerMatrix6, Fin.cases_zero]
  have hCM0s : ∀ j : Fin 5, CM 0 j.succ = 1 := fun j => by
    simp only [CM, cayleyMengerMatrix6, Fin.cases_zero, Fin.cases_succ]
  have hCMs0 : ∀ i : Fin 5, CM i.succ 0 = 1 := fun i => by
    simp only [CM, cayleyMengerMatrix6, Fin.cases_succ, Fin.cases_zero]
  have hCM01 : CM 0 1 = 1 := hCM0s 0
  have hCM10 : CM 1 0 = 1 := hCMs0 0
  have hM0 : ∀ j : Fin 6, M 0 j = if j = 1 then 1 else 0 := by
    intro j
    rw [hMapply]
    simp_rw [hSumP0]
    refine Fin.cases ?_ (fun j' => Fin.cases ?_ (fun i' => ?_) j') j
    · rw [hSumP0, hCM00]
      simp only [show (0 : Fin 6) ≠ 1 by decide, ite_false]
    · change ∑ x, P 1 x * CM 0 x = if (1 : Fin 6) = 1 then 1 else 0
      rw [hSumP1, hCM01]
      simp only [ite_true]
    · rw [hSumPsucc]
      have hNe : i'.succ.succ ≠ (1 : Fin 6) := by
        intro hEq
        have hVal := congrArg Fin.val hEq
        simp only [Fin.val_succ, Fin.val_one] at hVal
        omega
      rw [hCM0s i'.succ, hCM01, sub_self]
      simp only [hNe, ite_false]
  have hMcol0 : ∀ i : Fin 5, M i.succ 0 = if i = 0 then 1 else 0 := by
    intro i
    rw [hMapply, hSumP0]
    refine Fin.cases ?_ (fun i' => ?_) i
    · change ∑ a, P 1 a * CM a 0 = if (0 : Fin 5) = 0 then 1 else 0
      rw [hSumP1, hCM10]
      simp only [ite_true]
    · rw [hSumPsucc]
      have hNe : i'.succ ≠ (0 : Fin 5) := Fin.succ_ne_zero i'
      rw [hCMs0 i'.succ, hCM10, sub_self]
      simp only [hNe, ite_false]
  have hMblock : ∀ i j : Fin 4, M i.succ.succ j.succ.succ = (-2 : ℂ) * G i j := by
    intro i j
    rw [hMapply]
    simp_rw [hSumPsucc i]
    rw [hSumPsucc j]
    have hEntry : ∀ a b : Fin 5,
        CM a.succ b.succ = ∑ k : Fin 4, metricDiagonal k * (vertices a k - vertices b k) ^ 2 := by
      intro a b
      simp only [CM, cayleyMengerMatrix6, Fin.cases_succ]
    change CM i.succ.succ j.succ.succ - CM (0 : Fin 5).succ j.succ.succ -
        (CM i.succ.succ (0 : Fin 5).succ - CM (0 : Fin 5).succ (0 : Fin 5).succ) = (-2 : ℂ) * G i j
    rw [hEntry i.succ j.succ, hEntry 0 j.succ, hEntry i.succ 0, hEntry 0 0]
    have hGij :
        G i j = ∑ k : Fin 4, (vertices i.succ k - vertices 0 k) *
          (metricDiagonal k * (vertices j.succ k - vertices 0 k)) := by
      dsimp only [G]
      rw [Matrix.mul_apply]
      apply Finset.sum_congr rfl
      intro k _
      rw [Matrix.mul_apply]
      have hDiag :
          (∑ m : Fin 4, Eᵀ i m * Matrix.diagonal metricDiagonal m k) =
          (vertices i.succ k - vertices 0 k) * metricDiagonal k := by
        rw [Finset.sum_eq_single k]
        · rw [Matrix.diagonal_apply_eq, Matrix.transpose_apply]
          rfl
        · intro m _ hNe
          rw [Matrix.diagonal_apply_ne _ hNe, mul_zero]
        · intro hNotMem
          exact False.elim (hNotMem (Finset.mem_univ k))
      rw [hDiag]
      change (vertices i.succ k - vertices 0 k) * metricDiagonal k *
        (vertices j.succ k - vertices 0 k) = _
      ring
    rw [hGij, Finset.mul_sum, ← Finset.sum_sub_distrib, ← Finset.sum_sub_distrib,
      ← Finset.sum_sub_distrib]
    apply Finset.sum_congr rfl
    intro k _
    ring
  have hMdet : M.det = (-16 : ℂ) * G.det := by
    rw [Matrix.det_succ_row_zero, Finset.sum_eq_single (1 : Fin 6)]
    · rw [hM0 1]
      simp only [ite_true, Fin.val_one, pow_one, mul_one]
      let M5 : Matrix (Fin 5) (Fin 5) ℂ := M.submatrix Fin.succ (1 : Fin 6).succAbove
      change (-1 : ℂ) * M5.det = (-16 : ℂ) * G.det
      rw [← Matrix.det_transpose M5, Matrix.det_succ_row_zero, Finset.sum_eq_single (0 : Fin 5)]
      · have hCol00 : M5ᵀ 0 0 = 1 := by
          change M (0 : Fin 5).succ ((1 : Fin 6).succAbove 0) = 1
          have hSA0 : (1 : Fin 6).succAbove (0 : Fin 5) = 0 := rfl
          rw [hSA0, hMcol0 0]
          simp only [ite_true]
        rw [hCol00]
        simp only [Fin.val_zero, pow_zero, one_mul, Fin.succAbove_zero]
        have hSubEq : (M5ᵀ.submatrix Fin.succ Fin.succ)ᵀ = (-2 : ℂ) • G := by
          ext i j
          simp only [Matrix.transpose_apply, Matrix.submatrix_apply, Matrix.smul_apply,
            smul_eq_mul, M5]
          have hSA : (1 : Fin 6).succAbove j.succ = j.succ.succ := by
            fin_cases j <;> rfl
          rw [hSA]
          exact hMblock i j
        rw [← Matrix.det_transpose (M5ᵀ.submatrix Fin.succ Fin.succ), hSubEq, Matrix.det_smul,
          Fintype.card_fin]
        ring
      · intro i _ hNe
        have hZero : M5ᵀ 0 i = 0 := by
          change M i.succ ((1 : Fin 6).succAbove 0) = 0
          have hSA0 : (1 : Fin 6).succAbove (0 : Fin 5) = 0 := rfl
          rw [hSA0, hMcol0 i]
          simp only [hNe, ite_false]
        rw [hZero, mul_zero, zero_mul]
      · intro hNotMem
        exact False.elim (hNotMem (Finset.mem_univ _))
    · intro j _ hNe
      rw [hM0 j]
      simp only [hNe, ite_false, mul_zero, zero_mul]
    · intro hNotMem
      exact False.elim (hNotMem (Finset.mem_univ _))
  have hDetCong : M.det = CM.det := by
    dsimp only [M]
    rw [Matrix.det_mul, Matrix.det_mul, Matrix.det_transpose, hPdet, one_mul, mul_one]
  rw [← hDetCong, hMdet]

private lemma d4_simplex_edge_matrix_det (edgeScale : ℝ) :
    (d4SimplexEdgeMatrix edgeScale).det = (edgeScale : ℂ) ^ 4 / 2 := by
  unfold d4SimplexEdgeMatrix
  rw [Matrix.det_smul, Fintype.card_fin]
  have hBase : d4SimplexUnitEdgeMatrix.det = (1 / 2 : ℂ) := by
    let twiceInt : Matrix (Fin 4) (Fin 4) ℤ :=
      ![![2, 2, 1, 1], ![2, 0, 1, 1], ![0, 0, 1, 1], ![0, 0, 1, -1]]
    have hDetInt : twiceInt.det = 8 := by
      rw [Matrix.det_succ_row_zero]
      dsimp [twiceInt]
      decide
    have hTwiceEq :
        (2 : ℂ) • d4SimplexUnitEdgeMatrix = RingHom.mapMatrix (Int.castRingHom ℂ) twiceInt := by
      ext row column
      rw [Matrix.smul_apply, RingHom.mapMatrix_apply, Matrix.map_apply]
      fin_cases row <;> fin_cases column <;>
        simp [d4SimplexUnitEdgeMatrix, twiceInt]
    have hDetTwice : ((2 : ℂ) • d4SimplexUnitEdgeMatrix).det = (8 : ℂ) := by
      rw [hTwiceEq, ← RingHom.map_det, hDetInt]
      norm_num
    rw [Matrix.det_smul, Fintype.card_fin] at hDetTwice
    linear_combination (1 / 16 : ℂ) * hDetTwice
  rw [hBase]
  ring

private lemma cayley_menger_d4_formula (edgeScale : ℝ) (metricDiagonal : Fin 4 → ℂ) :
    cayleyMengerVolumeSquaredD4 edgeScale metricDiagonal =
      ((1 / 576 : ℝ) : ℂ) *
        ((d4SimplexEdgeMatrix edgeScale)ᵀ * Matrix.diagonal metricDiagonal *
          d4SimplexEdgeMatrix edgeScale).det ∧
    cayleyMengerVolumeSquaredD4 edgeScale metricDiagonal =
      ((edgeScale ^ 8 / 2304 : ℝ) : ℂ) *
        (metricDiagonal 0 * metricDiagonal 1 * metricDiagonal 2 * metricDiagonal 3) := by
  have hEdge :
      cayleyMengerVolumeSquaredD4 edgeScale metricDiagonal =
        ((1 / 576 : ℝ) : ℂ) *
          ((d4SimplexEdgeMatrix edgeScale)ᵀ * Matrix.diagonal metricDiagonal *
            d4SimplexEdgeMatrix edgeScale).det := by
    unfold cayleyMengerVolumeSquaredD4 d4SimplexVertices
    rw [cayley_menger_matrix6_det, simplex_edge_from_vertices_from_edge]
    push_cast
    ring
  refine ⟨hEdge, ?_⟩
  rw [hEdge, Matrix.det_mul, Matrix.det_mul, Matrix.det_transpose, Matrix.det_diagonal,
    d4_simplex_edge_matrix_det, Fin.prod_univ_four]
  push_cast
  ring

private lemma cayley_menger_diagonal_formula (edgeScale : ℝ) (metricDiagonal : Fin 4 → ℂ) :
    cayleyMengerVolumeSquaredDiagonal edgeScale metricDiagonal =
      ((1 / 576 : ℝ) : ℂ) *
        ((orthogonalSimplexEdgeMatrix edgeScale)ᵀ * Matrix.diagonal metricDiagonal *
          orthogonalSimplexEdgeMatrix edgeScale).det ∧
    cayleyMengerVolumeSquaredDiagonal edgeScale metricDiagonal =
      ((edgeScale ^ 8 / 576 : ℝ) : ℂ) *
        (metricDiagonal 0 * metricDiagonal 1 * metricDiagonal 2 * metricDiagonal 3) := by
  have hEdge :
      cayleyMengerVolumeSquaredDiagonal edgeScale metricDiagonal =
        ((1 / 576 : ℝ) : ℂ) *
          ((orthogonalSimplexEdgeMatrix edgeScale)ᵀ * Matrix.diagonal metricDiagonal *
            orthogonalSimplexEdgeMatrix edgeScale).det := by
    unfold cayleyMengerVolumeSquaredDiagonal orthogonalSimplexVertices
    rw [cayley_menger_matrix6_det, simplex_edge_from_vertices_from_edge]
    push_cast
    ring
  refine ⟨hEdge, ?_⟩
  rw [hEdge]
  unfold orthogonalSimplexEdgeMatrix
  rw [Matrix.det_mul, Matrix.det_mul, Matrix.det_transpose, Matrix.det_diagonal,
    Matrix.det_smul, Fintype.card_fin, Matrix.det_one, Fin.prod_univ_four]
  push_cast
  ring

private lemma complex_lapse_volume_trichotomy
    (edgeScale stretchOne stretchTwo : ℝ)
    (hL0 : 0 < edgeScale) (hLam0 : 0 < stretchOne) (hLam1 : 0 < stretchTwo) :
    (∀ angleTheta : ℝ,
      singleLapseVolumeBranchD4 edgeScale stretchOne angleTheta ^ 2 =
        cayleyMengerVolumeSquaredD4 edgeScale (singleLapseWickDiagonal stretchOne angleTheta) ∧
      doubleWickVolumeBranchD4 edgeScale stretchOne stretchTwo angleTheta ^ 2 =
        cayleyMengerVolumeSquaredD4 edgeScale
          (doubleWickDiagonal stretchOne stretchTwo angleTheta)) ∧
    -- (4, 0) Euclidean at theta = 0: V_4^2 > 0 real, V_4 > 0 real, and -Lambda V_4 real non-oscillatory
    ((cayleyMengerVolumeSquaredD4 edgeScale (singleLapseWickDiagonal stretchOne 0)).im = 0 ∧
     0 < (cayleyMengerVolumeSquaredD4 edgeScale (singleLapseWickDiagonal stretchOne 0)).re ∧
     (singleLapseVolumeBranchD4 edgeScale stretchOne 0).im = 0 ∧
     0 < (singleLapseVolumeBranchD4 edgeScale stretchOne 0).re ∧
     (∀ cosmologicalConstant : ℝ,
       (-(cosmologicalConstant : ℂ) * singleLapseVolumeBranchD4 edgeScale stretchOne 0).im = 0 ∧
       (0 < cosmologicalConstant →
         (-(cosmologicalConstant : ℂ) * singleLapseVolumeBranchD4 edgeScale stretchOne 0).re < 0))) ∧
    -- (3, 1) Lorentzian along (0, pi] and at theta = pi: causal Im(V_4) > 0, V_4^2 < 0, purely oscillatory -Lambda V_4 = i S_L
    ((∀ angleTheta : ℝ, 0 < angleTheta → angleTheta ≤ Real.pi →
        0 < (singleLapseVolumeBranchD4 edgeScale stretchOne angleTheta).im) ∧
     (cayleyMengerVolumeSquaredD4 edgeScale (singleLapseWickDiagonal stretchOne Real.pi)).im = 0 ∧
     (cayleyMengerVolumeSquaredD4 edgeScale (singleLapseWickDiagonal stretchOne Real.pi)).re < 0 ∧
     (singleLapseVolumeBranchD4 edgeScale stretchOne Real.pi).re = 0 ∧
     0 < (singleLapseVolumeBranchD4 edgeScale stretchOne Real.pi).im ∧
     (∀ cosmologicalConstant : ℝ,
       -(cosmologicalConstant : ℂ) * singleLapseVolumeBranchD4 edgeScale stretchOne Real.pi =
         lorentzianExponent ((-(cosmologicalConstant * edgeScale ^ 4 * stretchOne / 48) : ℝ) : ℂ) ∧
       (-(cosmologicalConstant : ℂ) * singleLapseVolumeBranchD4 edgeScale stretchOne Real.pi).re = 0 ∧
       (0 < cosmologicalConstant →
         (-(cosmologicalConstant : ℂ) * singleLapseVolumeBranchD4 edgeScale stretchOne Real.pi).im < 0)) ∧
     (∀ lorentzianAction : ℝ,
       (lorentzianExponent (lorentzianAction : ℂ)).re = 0 ∧
       (lorentzianExponent (lorentzianAction : ℂ)).im = lorentzianAction)) ∧
    -- (2, 2) Split signature at theta = pi: V_4^2 > 0 real, V_4 < 0 real, and -Lambda V_4 real non-oscillatory
    ((cayleyMengerVolumeSquaredD4 edgeScale
        (doubleWickDiagonal stretchOne stretchTwo Real.pi)).im = 0 ∧
     0 < (cayleyMengerVolumeSquaredD4 edgeScale
        (doubleWickDiagonal stretchOne stretchTwo Real.pi)).re ∧
     (doubleWickVolumeBranchD4 edgeScale stretchOne stretchTwo Real.pi).im = 0 ∧
     (doubleWickVolumeBranchD4 edgeScale stretchOne stretchTwo Real.pi).re < 0 ∧
     (∀ cosmologicalConstant : ℝ,
       (-(cosmologicalConstant : ℂ) *
           doubleWickVolumeBranchD4 edgeScale stretchOne stretchTwo Real.pi).im = 0 ∧
       (0 < cosmologicalConstant →
         0 < (-(cosmologicalConstant : ℂ) *
           doubleWickVolumeBranchD4 edgeScale stretchOne stretchTwo Real.pi).re))) := by
  have hExpPi : Complex.exp (Complex.I * (Real.pi : ℂ)) = -1 := by
    rw [mul_comm]; exact Complex.exp_pi_mul_I
  have hExpHalfPi : Complex.exp (Complex.I * ((Real.pi / 2 : ℝ) : ℂ)) = Complex.I := by
    rw [mul_comm, Complex.ofReal_div, Complex.ofReal_ofNat]
    exact Complex.exp_pi_div_two_mul_I
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro angleTheta
    constructor
    · unfold singleLapseVolumeBranchD4 singleLapseWickDiagonal
      rw [(cayley_menger_d4_formula edgeScale _).2]
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
      rw [mul_pow, ← Complex.exp_nat_mul]
      have hArg : (2 : ℕ) * (Complex.I * ((angleTheta / 2 : ℝ) : ℂ)) =
          Complex.I * (angleTheta : ℂ) := by push_cast; ring
      rw [hArg]
      push_cast
      ring
    · unfold doubleWickVolumeBranchD4 doubleWickDiagonal
      rw [(cayley_menger_d4_formula edgeScale _).2]
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
      rw [mul_pow, ← Complex.exp_nat_mul]
      have hArg : Complex.exp ((2 : ℕ) * (Complex.I * (angleTheta : ℂ))) =
          Complex.exp (Complex.I * (angleTheta : ℂ)) *
            Complex.exp (Complex.I * (angleTheta : ℂ)) := by
        rw [← Complex.exp_add]
        congr 1
        push_cast
        ring
      rw [hArg]
      push_cast
      ring
  · have hVsq0 :
        cayleyMengerVolumeSquaredD4 edgeScale (singleLapseWickDiagonal stretchOne 0) =
          ((edgeScale ^ 8 * stretchOne ^ 2 / 2304 : ℝ) : ℂ) := by
      rw [(cayley_menger_d4_formula edgeScale _).2]
      unfold singleLapseWickDiagonal
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val, Complex.ofReal_zero,
        mul_zero, Complex.exp_zero, mul_one]
      push_cast
      ring
    have hV0 :
        singleLapseVolumeBranchD4 edgeScale stretchOne 0 =
          ((edgeScale ^ 4 * stretchOne / 48 : ℝ) : ℂ) := by
      unfold singleLapseVolumeBranchD4
      simp only [zero_div, Complex.ofReal_zero, mul_zero, Complex.exp_zero, mul_one]
    rw [hVsq0, hV0]
    refine ⟨Complex.ofReal_im _, by rw [Complex.ofReal_re]; positivity,
      Complex.ofReal_im _, by rw [Complex.ofReal_re]; positivity, ?_⟩
    intro cosmologicalConstant
    have hEq :
        -(cosmologicalConstant : ℂ) * ((edgeScale ^ 4 * stretchOne / 48 : ℝ) : ℂ) =
          ((-(cosmologicalConstant * (edgeScale ^ 4 * stretchOne / 48)) : ℝ) : ℂ) := by
      push_cast; ring
    rw [hEq]
    refine ⟨Complex.ofReal_im _, ?_⟩
    intro hLamPos
    rw [Complex.ofReal_re]
    have : 0 < cosmologicalConstant * (edgeScale ^ 4 * stretchOne / 48) := by positivity
    linarith
  · have hVsqPi :
        cayleyMengerVolumeSquaredD4 edgeScale (singleLapseWickDiagonal stretchOne Real.pi) =
          ((-(edgeScale ^ 8 * stretchOne ^ 2 / 2304) : ℝ) : ℂ) := by
      rw [(cayley_menger_d4_formula edgeScale _).2]
      unfold singleLapseWickDiagonal
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val, hExpPi, mul_one]
      push_cast
      ring
    have hVPi :
        singleLapseVolumeBranchD4 edgeScale stretchOne Real.pi =
          ((edgeScale ^ 4 * stretchOne / 48 : ℝ) : ℂ) * Complex.I := by
      unfold singleLapseVolumeBranchD4
      rw [hExpHalfPi]
    refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
    · intro angleTheta hPos hLe
      unfold singleLapseVolumeBranchD4
      have hExpEuler : Complex.exp (Complex.I * ((angleTheta / 2 : ℝ) : ℂ)) =
          (Real.cos (angleTheta / 2) : ℂ) + (Real.sin (angleTheta / 2) : ℂ) * Complex.I := by
        rw [mul_comm, Complex.exp_mul_I, ← Complex.ofReal_cos, ← Complex.ofReal_sin]
      rw [hExpEuler]
      simp only [Complex.mul_im, Complex.add_re, Complex.add_im, Complex.ofReal_re,
        Complex.ofReal_im, Complex.I_re, Complex.I_im, mul_zero, zero_mul, add_zero, zero_add,
        mul_one]
      have hSinPos : 0 < Real.sin (angleTheta / 2) :=
        Real.sin_pos_of_pos_of_lt_pi (by linarith) (by linarith [Real.pi_pos])
      positivity
    · rw [hVsqPi]; exact Complex.ofReal_im _
    · rw [hVsqPi]
      simp only [Complex.ofReal_re]
      have : 0 < edgeScale ^ 8 * stretchOne ^ 2 / 2304 := by positivity
      linarith
    · rw [hVPi]
      simp only [Complex.mul_re, Complex.ofReal_re, Complex.ofReal_im, Complex.I_re, Complex.I_im]
      ring
    · rw [hVPi]
      simp only [Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im, Complex.I_re, Complex.I_im,
        mul_one, mul_zero, add_zero]
      positivity
    · intro cosmologicalConstant
      rw [hVPi]
      have hOsc :
          -(cosmologicalConstant : ℂ) * (((edgeScale ^ 4 * stretchOne / 48 : ℝ) : ℂ) * Complex.I) =
            lorentzianExponent ((-(cosmologicalConstant * edgeScale ^ 4 * stretchOne / 48) : ℝ) : ℂ) := by
        unfold lorentzianExponent
        push_cast
        ring
      refine ⟨hOsc, ?_, ?_⟩
      · rw [hOsc]
        unfold lorentzianExponent
        simp only [Complex.mul_re, Complex.I_re, Complex.I_im, Complex.ofReal_re,
          Complex.ofReal_im, zero_mul, mul_zero, sub_self]
      · intro hLamPos
        rw [hOsc]
        unfold lorentzianExponent
        simp only [Complex.mul_im, Complex.I_re, Complex.I_im, Complex.ofReal_re,
          Complex.ofReal_im, one_mul, mul_zero, zero_add]
        have : 0 < cosmologicalConstant * edgeScale ^ 4 * stretchOne / 48 := by positivity
        linarith
    · intro lorentzianAction
      unfold lorentzianExponent
      constructor
      · simp only [Complex.mul_re, Complex.I_re, Complex.I_im, Complex.ofReal_re,
          Complex.ofReal_im, zero_mul, mul_zero, sub_self]
      · simp only [Complex.mul_im, Complex.I_re, Complex.I_im, Complex.ofReal_re,
          Complex.ofReal_im, one_mul, mul_zero, zero_add]
  · have hVsq22 :
        cayleyMengerVolumeSquaredD4 edgeScale (doubleWickDiagonal stretchOne stretchTwo Real.pi) =
          ((edgeScale ^ 8 * stretchOne ^ 2 * stretchTwo ^ 2 / 2304 : ℝ) : ℂ) := by
      rw [(cayley_menger_d4_formula edgeScale _).2]
      unfold doubleWickDiagonal
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val, hExpPi, mul_one]
      push_cast
      ring
    have hV22 :
        doubleWickVolumeBranchD4 edgeScale stretchOne stretchTwo Real.pi =
          ((-(edgeScale ^ 4 * stretchOne * stretchTwo / 48) : ℝ) : ℂ) := by
      unfold doubleWickVolumeBranchD4
      rw [hExpPi]
      push_cast
      ring
    rw [hVsq22, hV22]
    refine ⟨Complex.ofReal_im _, by rw [Complex.ofReal_re]; positivity, Complex.ofReal_im _, ?_, ?_⟩
    · simp only [Complex.ofReal_re]
      have : 0 < edgeScale ^ 4 * stretchOne * stretchTwo / 48 := by positivity
      linarith
    · intro cosmologicalConstant
      have hEq :
          -(cosmologicalConstant : ℂ) *
              ((-(edgeScale ^ 4 * stretchOne * stretchTwo / 48) : ℝ) : ℂ) =
            ((cosmologicalConstant * (edgeScale ^ 4 * stretchOne * stretchTwo / 48) : ℝ) : ℂ) := by
        push_cast; ring
      rw [hEq]
      refine ⟨Complex.ofReal_im _, ?_⟩
      intro hLamPos
      rw [Complex.ofReal_re]
      positivity

private lemma l52_three_signature_embeddings_verified :
    (twiceInverseBasisL52 * ambientL52BasisMatrix = (2 : ℤ) • (1 : Matrix (Fin 7) (Fin 7) ℤ) ∧
     ambientL52BasisMatrix * twiceInverseBasisL52 = (2 : ℤ) • (1 : Matrix (Fin 7) (Fin 7) ℤ) ∧
     ∀ v : Fin 7 → ℤ,
       (2 : ℤ) ∣ (v 0 + v 1 + v 2 + v 3) ↔ ∃ c : Fin 7 → ℤ, ambientL52BasisMatrix *ᵥ c = v) ∧
    -- L_{5, 2} membership of every generator column of all three signatures
    ((∀ j : Fin 4, (2 : ℤ) ∣ (embeddingGenerators40 0 j + embeddingGenerators40 1 j +
        embeddingGenerators40 2 j + embeddingGenerators40 3 j)) ∧
     (∀ j : Fin 4, (2 : ℤ) ∣ (embeddingGenerators31 0 j + embeddingGenerators31 1 j +
        embeddingGenerators31 2 j + embeddingGenerators31 3 j)) ∧
     (∀ j : Fin 4, (2 : ℤ) ∣ (embeddingGenerators22 0 j + embeddingGenerators22 1 j +
        embeddingGenerators22 2 j + embeddingGenerators22 3 j))) ∧
    -- Exact L_{5, 2}-basis coordinate representations and integral left-inverse primitivity
    ((ambientL52BasisMatrix * embeddingInL52Basis40 = embeddingGenerators40 ∧
      twiceInverseBasisL52 * embeddingGenerators40 = (2 : ℤ) • embeddingInL52Basis40 ∧
      leftInverseL52Embedding40 * embeddingInL52Basis40 = 1) ∧
     (ambientL52BasisMatrix * embeddingInL52Basis31 = embeddingGenerators31 ∧
      twiceInverseBasisL52 * embeddingGenerators31 = (2 : ℤ) • embeddingInL52Basis31 ∧
      leftInverseL52Embedding31 * embeddingInL52Basis31 = 1) ∧
     (ambientL52BasisMatrix * embeddingInL52Basis22 = embeddingGenerators22 ∧
      twiceInverseBasisL52 * embeddingGenerators22 = (2 : ℤ) • embeddingInL52Basis22 ∧
      leftInverseL52Embedding22 * embeddingInL52Basis22 = 1)) ∧
    -- Induced Gram evenness and determinants (+4, -4, +4)
    ((∀ i : Fin 4, (2 : ℤ) ∣ inducedGram40 i i) ∧
     (∀ i : Fin 4, (2 : ℤ) ∣ inducedGram31 i i) ∧
     (∀ i : Fin 4, (2 : ℤ) ∣ inducedGram22 i i) ∧
     inducedGram40.det = 4 ∧
     inducedGram31.det = -4 ∧
     inducedGram22.det = 4) ∧
    -- Signature distinction between (4, 0) (positive-definite minors (2, 4, 4, 4)) and (2, 2) (isotropic, indefinite)
    ((inducedGram40 0 0 = 2 ∧
      (inducedGram40.submatrix (Fin.castLE (by decide : 2 ≤ 4))
        (Fin.castLE (by decide : 2 ≤ 4))).det = 4 ∧
      (inducedGram40.submatrix (Fin.castLE (by decide : 3 ≤ 4))
        (Fin.castLE (by decide : 3 ≤ 4))).det = 4 ∧
      inducedGram40.det = 4 ∧
      ∀ x : Fin 4 → ℤ, x ≠ 0 → 0 < ∑ i : Fin 4, ∑ j : Fin 4, x i * inducedGram40 i j * x j) ∧
     ((∀ i : Fin 4, inducedGram22 i i = 0) ∧
      (inducedGram22.submatrix (Fin.castLE (by decide : 2 ≤ 4))
        (Fin.castLE (by decide : 2 ≤ 4))).det = -4 ∧
      (∑ i : Fin 4, ∑ j : Fin 4,
        (![(1 : ℤ), -1, 0, 0] i) * inducedGram22 i j * (![(1 : ℤ), -1, 0, 0] j)) = 4 ∧
      (∑ i : Fin 4, ∑ j : Fin 4,
        (![(1 : ℤ), 1, 0, 0] i) * inducedGram22 i j * (![(1 : ℤ), 1, 0, 0] j)) = -4)) := by
  have hMulVecBasis :
      ∀ c : Fin 7 → ℤ,
        ambientL52BasisMatrix *ᵥ c =
          ![c 0, -c 0 + c 1, -c 1 + c 2 + c 3, -c 2 + c 3, c 4, c 5, c 6] := by
    intro c
    ext row
    fin_cases row
    · change (∑ j : Fin 7, ambientL52BasisMatrix 0 j * c j) = c 0
      rw [Fin.sum_univ_seven]
      simp only [ambientL52BasisMatrix, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val,
        Fin.isValue]
      ring
    · change (∑ j : Fin 7, ambientL52BasisMatrix 1 j * c j) = -c 0 + c 1
      rw [Fin.sum_univ_seven]
      simp only [ambientL52BasisMatrix, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val,
        Fin.isValue]
      ring
    · change (∑ j : Fin 7, ambientL52BasisMatrix 2 j * c j) = -c 1 + c 2 + c 3
      rw [Fin.sum_univ_seven]
      simp only [ambientL52BasisMatrix, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val,
        Fin.isValue]
      ring
    · change (∑ j : Fin 7, ambientL52BasisMatrix 3 j * c j) = -c 2 + c 3
      rw [Fin.sum_univ_seven]
      simp only [ambientL52BasisMatrix, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val,
        Fin.isValue]
      ring
    · change (∑ j : Fin 7, ambientL52BasisMatrix 4 j * c j) = c 4
      rw [Fin.sum_univ_seven]
      simp only [ambientL52BasisMatrix, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val,
        Fin.isValue]
      ring
    · change (∑ j : Fin 7, ambientL52BasisMatrix 5 j * c j) = c 5
      rw [Fin.sum_univ_seven]
      simp only [ambientL52BasisMatrix, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val,
        Fin.isValue]
      ring
    · change (∑ j : Fin 7, ambientL52BasisMatrix 6 j * c j) = c 6
      rw [Fin.sum_univ_seven]
      simp only [ambientL52BasisMatrix, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val,
        Fin.isValue]
      ring
  have hBasisBijection :
      ∀ v : Fin 7 → ℤ,
        (2 : ℤ) ∣ (v 0 + v 1 + v 2 + v 3) ↔ ∃ c : Fin 7 → ℤ, ambientL52BasisMatrix *ᵥ c = v := by
    intro v
    constructor
    · rintro ⟨k, hk⟩
      refine ⟨![v 0, v 0 + v 1, k - v 3, k, v 4, v 5, v 6], ?_⟩
      rw [hMulVecBasis]
      ext row
      fin_cases row
      · change v 0 = v 0; rfl
      · change -(v 0) + (v 0 + v 1) = v 1; ring
      · change -(v 0 + v 1) + (k - v 3) + k = v 2; linarith
      · change -(k - v 3) + k = v 3; ring
      · change v 4 = v 4; rfl
      · change v 5 = v 5; rfl
      · change v 6 = v 6; rfl
    · rintro ⟨c, hc⟩
      rw [hMulVecBasis] at hc
      refine ⟨c 3, ?_⟩
      have h0 : c 0 = v 0 := congrFun hc 0
      have h1 : -c 0 + c 1 = v 1 := congrFun hc 1
      have h2 : -c 1 + c 2 + c 3 = v 2 := congrFun hc 2
      have h3 : -c 2 + c 3 = v 3 := congrFun hc 3
      linarith
  have hGram40Explicit :
      inducedGram40 = ![![2, 0, 1, 0], ![0, 2, -1, 0], ![1, -1, 2, 1], ![0, 0, 1, 2]] := by
    ext i j
    fin_cases i <;> fin_cases j <;> decide
  have hPosDef40 :
      ∀ x : Fin 4 → ℤ, x ≠ 0 → 0 < ∑ i : Fin 4, ∑ j : Fin 4, x i * inducedGram40 i j * x j := by
    intro x hxNe
    have hForm :
        (∑ i : Fin 4, ∑ j : Fin 4, x i * inducedGram40 i j * x j) =
          (x 0 + x 1) ^ 2 + (x 0 - x 1 + x 2) ^ 2 + (x 2 + x 3) ^ 2 + x 3 ^ 2 := by
      rw [hGram40Explicit]
      simp only [Fin.sum_univ_four, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val,
        Fin.isValue]
      ring
    rw [hForm]
    by_contra hNotPos
    have hLe : (x 0 + x 1) ^ 2 + (x 0 - x 1 + x 2) ^ 2 + (x 2 + x 3) ^ 2 + x 3 ^ 2 ≤ 0 := by
      linarith
    have hx3 : x 3 = 0 := by
      have : x 3 ^ 2 ≤ 0 := by
        nlinarith [sq_nonneg (x 0 + x 1), sq_nonneg (x 0 - x 1 + x 2), sq_nonneg (x 2 + x 3)]
      nlinarith
    have hx2 : x 2 = 0 := by
      have : (x 2 + x 3) ^ 2 ≤ 0 := by
        nlinarith [sq_nonneg (x 0 + x 1), sq_nonneg (x 0 - x 1 + x 2), sq_nonneg (x 3)]
      nlinarith [hx3]
    have hx01 : x 0 + x 1 = 0 := by
      have : (x 0 + x 1) ^ 2 ≤ 0 := by
        nlinarith [sq_nonneg (x 0 - x 1 + x 2), sq_nonneg (x 2 + x 3), sq_nonneg (x 3)]
      nlinarith
    have hx01m : x 0 - x 1 + x 2 = 0 := by
      have : (x 0 - x 1 + x 2) ^ 2 ≤ 0 := by
        nlinarith [sq_nonneg (x 0 + x 1), sq_nonneg (x 2 + x 3), sq_nonneg (x 3)]
      nlinarith
    have hx0 : x 0 = 0 := by linarith
    have hx1 : x 1 = 0 := by linarith
    apply hxNe
    ext i
    fin_cases i <;> assumption
  refine ⟨⟨by decide, by decide, hBasisBijection⟩,
          ⟨by decide, by decide, by decide⟩,
          ⟨⟨by decide, by decide, by decide⟩,
           ⟨by decide, by decide, by decide⟩,
           ⟨by decide, by decide, by decide⟩⟩,
          ⟨by decide, by decide, by decide,
           by rw [Matrix.det_succ_row_zero]; decide,
           by rw [Matrix.det_succ_row_zero]; decide,
           by rw [Matrix.det_succ_row_zero]; decide⟩,
          ⟨⟨by decide,
            by rw [Matrix.det_succ_row_zero]; decide,
            by rw [Matrix.det_succ_row_zero]; decide,
            by rw [Matrix.det_succ_row_zero]; decide,
            hPosDef40⟩,
           ⟨by decide,
            by rw [Matrix.det_succ_row_zero]; decide,
            by decide,
            by decide⟩⟩⟩

private lemma split_two_two_diamond_infinite_even (timeExtent : ℤ)
    (hEven : (2 : ℤ) ∣ timeExtent) (hGe : 2 ≤ timeExtent) :
    (splitTwoTwoCausalDiamond timeExtent).Infinite := by
  rcases hEven with ⟨halfT, hHalf⟩
  have hHalfGe : 1 ≤ halfT := by omega
  let offset : ℤ := halfT % 2
  let family : ℤ → ℤ × ℤ × ℤ × ℤ := fun m => (halfT, m, m, offset)
  have hInj : Function.Injective family := by
    intro m1 m2 hEq
    have h := congrArg (fun v : ℤ × ℤ × ℤ × ℤ => v.2.1) hEq
    exact h
  have hSub : Set.range family ⊆ splitTwoTwoCausalDiamond timeExtent := by
    rintro _ ⟨m, rfl⟩
    refine ⟨?_, ?_, ?_⟩
    · unfold evenIntegerParityFour
      dsimp [family, offset]
      refine ⟨halfT / 2 + m + halfT % 2, ?_⟩
      omega
    · unfold splitTwoTwoQuadraticForm
      dsimp [family]
      have hOff : offset = 0 ∨ offset = 1 := by omega
      rcases hOff with h0 | h1
      · rw [h0]; nlinarith
      · rw [h1]; nlinarith
    · unfold splitTwoTwoQuadraticForm subtractIntegerVectorFour
      dsimp [family]
      have hOff : offset = 0 ∨ offset = 1 := by omega
      rcases hOff with h0 | h1
      · rw [h0, hHalf]; nlinarith
      · rw [h1, hHalf]; nlinarith
  exact Set.infinite_range_of_injective hInj |>.mono hSub

private lemma split_two_two_diamond_strict_family_four (timeExtent : ℤ)
    (hDiv4 : (4 : ℤ) ∣ timeExtent) (hGe : 4 ≤ timeExtent) :
    Function.Injective (fun m : ℤ => (timeExtent / 2, m, m, (0 : ℤ))) ∧
    ∀ m : ℤ,
      (timeExtent / 2, m, m, (0 : ℤ)) ∈ splitTwoTwoCausalDiamond timeExtent ∧
      splitTwoTwoQuadraticForm (timeExtent / 2, m, m, (0 : ℤ)) = (timeExtent / 2) ^ 2 ∧
      splitTwoTwoQuadraticForm
        (subtractIntegerVectorFour (timeExtent, 0, 0, 0) (timeExtent / 2, m, m, (0 : ℤ))) =
        (timeExtent / 2) ^ 2 ∧
      0 < (timeExtent / 2) ^ 2 := by
  rcases hDiv4 with ⟨q, hQ⟩
  have hQpos : 1 ≤ q := by omega
  have hHalf : timeExtent / 2 = 2 * q := by omega
  refine ⟨fun m1 m2 hEq => congrArg (fun v : ℤ × ℤ × ℤ × ℤ => v.2.1) hEq, ?_⟩
  intro m
  have hQ1 : splitTwoTwoQuadraticForm (timeExtent / 2, m, m, 0) = (timeExtent / 2) ^ 2 := by
    unfold splitTwoTwoQuadraticForm; ring
  have hQ2 :
      splitTwoTwoQuadraticForm
        (subtractIntegerVectorFour (timeExtent, 0, 0, 0) (timeExtent / 2, m, m, 0)) =
      (timeExtent / 2) ^ 2 := by
    unfold splitTwoTwoQuadraticForm subtractIntegerVectorFour
    dsimp only
    rw [hHalf, hQ]; ring
  have hPos : 0 < (timeExtent / 2) ^ 2 := by rw [hHalf]; nlinarith
  refine ⟨⟨?_, by linarith, by linarith⟩, hQ1, hQ2, hPos⟩
  unfold evenIntegerParityFour
  rw [hHalf]
  exact ⟨q + m, by ring⟩

private lemma lorentzian_three_one_diamond_coord_bounds (timeExtent : ℤ)
    (vector : ℤ × ℤ × ℤ × ℤ) (hMem : vector ∈ lorentzianThreeOneCausalDiamond timeExtent) :
    2 * |vector.2.1| ≤ timeExtent ∧
    2 * |vector.2.2.1| ≤ timeExtent ∧
    2 * |vector.2.2.2| ≤ timeExtent ∧
    vector.2.1 ^ 2 + vector.2.2.1 ^ 2 + vector.2.2.2 ^ 2 ≤
      (min vector.1 (timeExtent - vector.1)) ^ 2 := by
  rcases hMem with ⟨_, hT0, hT1, hPast, hFut⟩
  unfold lorentzianThreeOneQuadraticForm at hPast hFut
  unfold subtractIntegerVectorFour at hFut
  have hSumPast : vector.2.1 ^ 2 + vector.2.2.1 ^ 2 + vector.2.2.2 ^ 2 ≤ vector.1 ^ 2 := by
    linarith
  have hSumFut :
      vector.2.1 ^ 2 + vector.2.2.1 ^ 2 + vector.2.2.2 ^ 2 ≤ (timeExtent - vector.1) ^ 2 := by
    linarith
  have hMinBound :
      vector.2.1 ^ 2 + vector.2.2.1 ^ 2 + vector.2.2.2 ^ 2 ≤
        (min vector.1 (timeExtent - vector.1)) ^ 2 := by
    rcases le_total vector.1 (timeExtent - vector.1) with hLe | hGe
    · rw [min_eq_left hLe]; exact hSumPast
    · rw [min_eq_right hGe]; exact hSumFut
  have hX1 : 2 * |vector.2.1| ≤ timeExtent := by
    have h1 : |vector.2.1| ≤ vector.1 := by
      have : vector.2.1 ^ 2 ≤ vector.1 ^ 2 := by nlinarith [sq_nonneg vector.2.2.1, sq_nonneg vector.2.2.2]
      rcases abs_cases vector.2.1 with ⟨hA, _⟩ | ⟨hA, _⟩ <;> nlinarith
    have h2 : |vector.2.1| ≤ timeExtent - vector.1 := by
      have : vector.2.1 ^ 2 ≤ (timeExtent - vector.1) ^ 2 := by
        nlinarith [sq_nonneg vector.2.2.1, sq_nonneg vector.2.2.2]
      rcases abs_cases vector.2.1 with ⟨hA, _⟩ | ⟨hA, _⟩ <;> nlinarith
    linarith
  have hX2 : 2 * |vector.2.2.1| ≤ timeExtent := by
    have h1 : |vector.2.2.1| ≤ vector.1 := by
      have : vector.2.2.1 ^ 2 ≤ vector.1 ^ 2 := by
        nlinarith [sq_nonneg vector.2.1, sq_nonneg vector.2.2.2]
      rcases abs_cases vector.2.2.1 with ⟨hA, _⟩ | ⟨hA, _⟩ <;> nlinarith
    have h2 : |vector.2.2.1| ≤ timeExtent - vector.1 := by
      have : vector.2.2.1 ^ 2 ≤ (timeExtent - vector.1) ^ 2 := by
        nlinarith [sq_nonneg vector.2.1, sq_nonneg vector.2.2.2]
      rcases abs_cases vector.2.2.1 with ⟨hA, _⟩ | ⟨hA, _⟩ <;> nlinarith
    linarith
  have hX3 : 2 * |vector.2.2.2| ≤ timeExtent := by
    have h1 : |vector.2.2.2| ≤ vector.1 := by
      have : vector.2.2.2 ^ 2 ≤ vector.1 ^ 2 := by
        nlinarith [sq_nonneg vector.2.1, sq_nonneg vector.2.2.1]
      rcases abs_cases vector.2.2.2 with ⟨hA, _⟩ | ⟨hA, _⟩ <;> nlinarith
    have h2 : |vector.2.2.2| ≤ timeExtent - vector.1 := by
      have : vector.2.2.2 ^ 2 ≤ (timeExtent - vector.1) ^ 2 := by
        nlinarith [sq_nonneg vector.2.1, sq_nonneg vector.2.2.1]
      rcases abs_cases vector.2.2.2 with ⟨hA, _⟩ | ⟨hA, _⟩ <;> nlinarith
    linarith
  exact ⟨hX1, hX2, hX3, hMinBound⟩

private lemma lorentzian_three_one_diamond_finset_iff (timeExtent : ℤ)
    (vector : ℤ × ℤ × ℤ × ℤ) :
    vector ∈ lorentzianThreeOneCausalDiamondFinset timeExtent ↔
      vector ∈ lorentzianThreeOneCausalDiamond timeExtent := by
  rcases vector with ⟨x0, x1, x2, x3⟩
  constructor
  · intro hMem
    unfold lorentzianThreeOneCausalDiamondFinset at hMem
    rw [Finset.mem_biUnion] at hMem
    rcases hMem with ⟨t0, ht0, hImg⟩
    rw [Finset.mem_image] at hImg
    rcases hImg with ⟨⟨s1, s2, s3⟩, hFilt, hEq⟩
    have ht0Eq : t0 = x0 := congrArg Prod.fst hEq
    have hs1Eq : s1 = x1 := congrArg (fun v : ℤ × ℤ × ℤ × ℤ => v.2.1) hEq
    have hs2Eq : s2 = x2 := congrArg (fun v : ℤ × ℤ × ℤ × ℤ => v.2.2.1) hEq
    have hs3Eq : s3 = x3 := congrArg (fun v : ℤ × ℤ × ℤ × ℤ => v.2.2.2) hEq
    subst ht0Eq; subst hs1Eq; subst hs2Eq; subst hs3Eq
    rw [Finset.mem_Icc] at ht0
    rw [Finset.mem_filter] at hFilt
    rcases hFilt with ⟨_, hNorm, hPar⟩
    refine ⟨?_, ht0.1, ht0.2, ?_, ?_⟩
    · unfold evenIntegerParityFour
      exact Int.dvd_of_emod_eq_zero hPar
    · unfold lorentzianThreeOneQuadraticForm
      have hMinLe : min t0 (timeExtent - t0) ≤ t0 := min_le_left _ _
      have hMinNonneg : 0 ≤ min t0 (timeExtent - t0) := le_min ht0.1 (by linarith)
      have hSqLe : (min t0 (timeExtent - t0)) ^ 2 ≤ t0 ^ 2 := by nlinarith
      linarith
    · unfold lorentzianThreeOneQuadraticForm subtractIntegerVectorFour
      have hMinLe : min t0 (timeExtent - t0) ≤ timeExtent - t0 := min_le_right _ _
      have hMinNonneg : 0 ≤ min t0 (timeExtent - t0) := le_min ht0.1 (by linarith)
      have hSqLe : (min t0 (timeExtent - t0)) ^ 2 ≤ (timeExtent - t0) ^ 2 := by nlinarith
      linarith
  · intro hMem
    have hBounds := lorentzian_three_one_diamond_coord_bounds timeExtent (x0, x1, x2, x3) hMem
    rcases hMem with ⟨hPar, hT0, hT1, _, _⟩
    unfold lorentzianThreeOneCausalDiamondFinset
    rw [Finset.mem_biUnion]
    refine ⟨x0, Finset.mem_Icc.mpr ⟨hT0, hT1⟩, ?_⟩
    rw [Finset.mem_image]
    refine ⟨(x1, x2, x3), ?_, rfl⟩
    rw [Finset.mem_filter]
    let r := min x0 (timeExtent - x0)
    have hrNonneg : 0 ≤ r := le_min hT0 (by linarith)
    have hNorm : x1 ^ 2 + x2 ^ 2 + x3 ^ 2 ≤ r ^ 2 := hBounds.2.2.2
    have hx1B : -r ≤ x1 ∧ x1 ≤ r := by
      have : x1 ^ 2 ≤ r ^ 2 := by nlinarith [sq_nonneg x2, sq_nonneg x3]
      exact ⟨by nlinarith, by nlinarith⟩
    have hx2B : -r ≤ x2 ∧ x2 ≤ r := by
      have : x2 ^ 2 ≤ r ^ 2 := by nlinarith [sq_nonneg x1, sq_nonneg x3]
      exact ⟨by nlinarith, by nlinarith⟩
    have hx3B : -r ≤ x3 ∧ x3 ≤ r := by
      have : x3 ^ 2 ≤ r ^ 2 := by nlinarith [sq_nonneg x1, sq_nonneg x2]
      exact ⟨by nlinarith, by nlinarith⟩
    refine ⟨Finset.mem_product.mpr ⟨Finset.mem_Icc.mpr hx1B,
      Finset.mem_product.mpr ⟨Finset.mem_Icc.mpr hx2B, Finset.mem_Icc.mpr hx3B⟩⟩, hNorm, ?_⟩
    unfold evenIntegerParityFour at hPar
    exact Int.emod_eq_zero_of_dvd hPar

private lemma lorentzian_three_one_diamond_finite (timeExtent : ℤ) :
    (lorentzianThreeOneCausalDiamond timeExtent).Finite := by
  have hEq :
      lorentzianThreeOneCausalDiamond timeExtent =
        (lorentzianThreeOneCausalDiamondFinset timeExtent : Set (ℤ × ℤ × ℤ × ℤ)) := by
    ext vector
    exact (lorentzian_three_one_diamond_finset_iff timeExtent vector).symm
  rw [hEq]
  exact (lorentzianThreeOneCausalDiamondFinset timeExtent).finite_toSet

private lemma lorentzian_three_one_diamond_card_two_and_four :
    (lorentzianThreeOneCausalDiamondFinset 2).card = 8 ∧
    (lorentzianThreeOneCausalDiamondFinset 4).card = 33 := by
  constructor <;> decide

private lemma six_port_coin_unitary_and_isotropic (phaseAngle : ℝ) :
    (sixPortIsotropicCoinMatrix phaseAngle)ᴴ * sixPortIsotropicCoinMatrix phaseAngle = 1 ∧
    sixPortIsotropicCoinMatrix phaseAngle * (sixPortIsotropicCoinMatrix phaseAngle)ᴴ = 1 ∧
    (∀ permutation : Equiv.Perm (Fin 6), ∀ row column : Fin 6,
      sixPortIsotropicCoinMatrix phaseAngle (permutation row) (permutation column) =
        sixPortIsotropicCoinMatrix phaseAngle row column) := by
  let z : ℂ := Complex.exp (Complex.I * (phaseAngle : ℂ))
  have hConjZ : star z = Complex.exp (-(Complex.I * (phaseAngle : ℂ))) := by
    dsimp [z]
    change starRingEnd ℂ (Complex.exp (Complex.I * (phaseAngle : ℂ))) = _
    rw [← Complex.exp_conj]
    simp
  have hZUnit : star z * z = 1 := by
    rw [hConjZ]
    dsimp [z]
    rw [← Complex.exp_add, neg_add_cancel, Complex.exp_zero]
  have hZUnitRight : z * star z = 1 := by
    rw [mul_comm]; exact hZUnit
  let c : ℂ := (z - 1) / 6
  have hStarC : star c = (star z - 1) / 6 := by
    dsimp [c]
    change starRingEnd ℂ ((z - 1) / ((6 : ℝ) : ℂ)) = (starRingEnd ℂ z - 1) / ((6 : ℝ) : ℂ)
    rw [map_div₀, map_sub, map_one, Complex.conj_ofReal]
  have hCoeffLeft : star c + c + 6 * (star c * c) = 0 := by
    rw [hStarC]
    dsimp [c]
    have hU : starRingEnd ℂ z * z = 1 := hZUnit
    change (starRingEnd ℂ z - 1) / 6 + (z - 1) / 6 +
        6 * (((starRingEnd ℂ z - 1) / 6) * ((z - 1) / 6)) = 0
    linear_combination (1 / 6 : ℂ) * hU
  have hCoeffRight : c + star c + 6 * (c * star c) = 0 := by
    rw [hStarC]
    dsimp [c]
    have hU : z * starRingEnd ℂ z = 1 := hZUnitRight
    change (z - 1) / 6 + (starRingEnd ℂ z - 1) / 6 +
        6 * (((z - 1) / 6) * ((starRingEnd ℂ z - 1) / 6)) = 0
    linear_combination (1 / 6 : ℂ) * hU
  have hLeft :
      (sixPortIsotropicCoinMatrix phaseAngle)ᴴ * sixPortIsotropicCoinMatrix phaseAngle = 1 := by
    ext row column
    rw [Matrix.mul_apply, Matrix.one_apply]
    simp only [Matrix.conjTranspose_apply, sixPortIsotropicCoinMatrix]
    have hExpand :
        ∀ m : Fin 6,
          star ((if m = row then (1 : ℂ) else 0) + c) * ((if m = column then (1 : ℂ) else 0) + c) =
          (if m = row then (1 : ℂ) else 0) * (if m = column then (1 : ℂ) else 0) +
          (if m = row then (1 : ℂ) else 0) * c +
          star c * (if m = column then (1 : ℂ) else 0) +
          star c * c := by
      intro m
      split_ifs <;>
        simp only [mul_zero, zero_mul, add_zero, zero_add, one_mul, mul_one, star_one, star_add] <;>
        ring
    change (∑ m : Fin 6,
        star ((if m = row then (1 : ℂ) else 0) + c) *
          ((if m = column then (1 : ℂ) else 0) + c)) = _
    simp_rw [hExpand, Finset.sum_add_distrib]
    have h1 : (∑ m : Fin 6, (if m = row then (1 : ℂ) else 0) * (if m = column then (1 : ℂ) else 0)) =
        if row = column then 1 else 0 := by
      by_cases hrc : row = column
      · subst hrc; simp
      · simp [hrc, eq_comm]
    have h2 : (∑ m : Fin 6, (if m = row then (1 : ℂ) else 0) * c) = c := by simp
    have h3 : (∑ m : Fin 6, star c * (if m = column then (1 : ℂ) else 0)) = star c := by simp
    have h4 : (∑ _m : Fin 6, star c * c) = 6 * (star c * c) := by simp
    rw [h1, h2, h3, h4]
    linear_combination hCoeffLeft
  have hRight :
      sixPortIsotropicCoinMatrix phaseAngle * (sixPortIsotropicCoinMatrix phaseAngle)ᴴ = 1 := by
    ext row column
    rw [Matrix.mul_apply, Matrix.one_apply]
    simp only [Matrix.conjTranspose_apply, sixPortIsotropicCoinMatrix]
    have hExpand :
        ∀ m : Fin 6,
          ((if row = m then (1 : ℂ) else 0) + c) * star ((if column = m then (1 : ℂ) else 0) + c) =
          (if row = m then (1 : ℂ) else 0) * (if column = m then (1 : ℂ) else 0) +
          (if row = m then (1 : ℂ) else 0) * star c +
          c * (if column = m then (1 : ℂ) else 0) +
          c * star c := by
      intro m
      split_ifs <;>
        simp only [mul_zero, zero_mul, add_zero, zero_add, one_mul, mul_one, star_one, star_add] <;>
        ring
    change (∑ m : Fin 6,
        ((if row = m then (1 : ℂ) else 0) + c) *
          star ((if column = m then (1 : ℂ) else 0) + c)) = _
    simp_rw [hExpand, Finset.sum_add_distrib]
    have h1 : (∑ m : Fin 6, (if row = m then (1 : ℂ) else 0) * (if column = m then (1 : ℂ) else 0)) =
        if row = column then 1 else 0 := by
      by_cases hrc : row = column
      · subst hrc; simp
      · simp [hrc]
    have h2 : (∑ m : Fin 6, (if row = m then (1 : ℂ) else 0) * star c) = star c := by simp
    have h3 : (∑ m : Fin 6, c * (if column = m then (1 : ℂ) else 0)) = c := by simp
    have h4 : (∑ _m : Fin 6, c * star c) = 6 * (c * star c) := by simp
    rw [h1, h2, h3, h4]
    linear_combination hCoeffRight
  refine ⟨hLeft, hRight, ?_⟩
  intro permutation row column
  unfold sixPortIsotropicCoinMatrix
  simp [permutation.injective.eq_iff]

private lemma six_port_transfer_matrix_unitary
    {Site : Type*} [Fintype Site] [DecidableEq Site]
    (phaseAngle : ℝ) (shift : Site × Fin 6 ≃ Site × Fin 6) :
    (sixPortTransferMatrix phaseAngle shift)ᴴ * sixPortTransferMatrix phaseAngle shift = 1 ∧
    sixPortTransferMatrix phaseAngle shift * (sixPortTransferMatrix phaseAngle shift)ᴴ = 1 := by
  have hCoin := six_port_coin_unitary_and_isotropic phaseAngle
  constructor
  · ext a b
    rw [Matrix.mul_apply, Matrix.one_apply]
    simp only [Matrix.conjTranspose_apply]
    rw [← Fintype.sum_equiv shift
      (fun d => star (sixPortTransferMatrix phaseAngle shift (shift d) a) *
        sixPortTransferMatrix phaseAngle shift (shift d) b)
      (fun c => star (sixPortTransferMatrix phaseAngle shift c a) *
        sixPortTransferMatrix phaseAngle shift c b)
      (fun _ => rfl)]
    simp only [sixPortTransferMatrix, Equiv.symm_apply_apply]
    rw [Fintype.sum_prod_type]
    by_cases hSite : a.1 = b.1
    · have hSum :
          (∑ x : Site, ∑ p : Fin 6,
            star (if x = a.1 then sixPortIsotropicCoinMatrix phaseAngle p a.2 else 0) *
              (if x = b.1 then sixPortIsotropicCoinMatrix phaseAngle p b.2 else 0)) =
          ∑ p : Fin 6,
            star (sixPortIsotropicCoinMatrix phaseAngle p a.2) *
              sixPortIsotropicCoinMatrix phaseAngle p b.2 := by
        rw [Finset.sum_eq_single a.1]
        · simp [hSite]
        · intro x _ hNe
          simp [hNe]
        · intro hNotMem
          exact False.elim (hNotMem (Finset.mem_univ a.1))
      rw [hSum]
      have hEntry := congrArg (fun M => M a.2 b.2) hCoin.1
      simp only [Matrix.mul_apply, Matrix.conjTranspose_apply, Matrix.one_apply] at hEntry
      rw [hEntry]
      rcases a with ⟨ax, ap⟩
      rcases b with ⟨bx, bp⟩
      dsimp at hSite ⊢
      subst hSite
      simp
    · have hZero :
          (∑ x : Site, ∑ p : Fin 6,
            star (if x = a.1 then sixPortIsotropicCoinMatrix phaseAngle p a.2 else 0) *
              (if x = b.1 then sixPortIsotropicCoinMatrix phaseAngle p b.2 else 0)) = 0 := by
        apply Finset.sum_eq_zero
        intro x _
        apply Finset.sum_eq_zero
        intro p _
        by_cases hx : x = a.1
        · simp [hx, hSite]
        · simp [hx]
      rw [hZero]
      have hNe : a ≠ b := fun h => hSite (congrArg Prod.fst h)
      simp [hNe]
  · ext a b
    rw [Matrix.mul_apply, Matrix.one_apply]
    simp only [Matrix.conjTranspose_apply, sixPortTransferMatrix]
    rw [Fintype.sum_prod_type]
    by_cases hSite : (shift.symm a).1 = (shift.symm b).1
    · have hSum :
          (∑ x : Site, ∑ p : Fin 6,
            (if (shift.symm a).1 = x then
                sixPortIsotropicCoinMatrix phaseAngle (shift.symm a).2 p else 0) *
              star (if (shift.symm b).1 = x then
                sixPortIsotropicCoinMatrix phaseAngle (shift.symm b).2 p else 0)) =
          ∑ p : Fin 6,
            sixPortIsotropicCoinMatrix phaseAngle (shift.symm a).2 p *
              star (sixPortIsotropicCoinMatrix phaseAngle (shift.symm b).2 p) := by
        rw [Finset.sum_eq_single (shift.symm a).1]
        · simp [hSite]
        · intro x _ hNe
          simp [Ne.symm hNe]
        · intro hNotMem
          exact False.elim (hNotMem (Finset.mem_univ _))
      rw [hSum]
      have hEntry := congrArg (fun M => M (shift.symm a).2 (shift.symm b).2) hCoin.2.1
      simp only [Matrix.mul_apply, Matrix.conjTranspose_apply, Matrix.one_apply] at hEntry
      rw [hEntry]
      by_cases hPort : (shift.symm a).2 = (shift.symm b).2
      · have hPair : shift.symm a = shift.symm b := Prod.ext hSite hPort
        have hEq : a = b := shift.symm.injective hPair
        simp [hEq]
      · have hNe : a ≠ b := fun h => hPort (by rw [h])
        simp [hPort, hNe]
    · have hZero :
          (∑ x : Site, ∑ p : Fin 6,
            (if (shift.symm a).1 = x then
                sixPortIsotropicCoinMatrix phaseAngle (shift.symm a).2 p else 0) *
              star (if (shift.symm b).1 = x then
                sixPortIsotropicCoinMatrix phaseAngle (shift.symm b).2 p else 0)) = 0 := by
        apply Finset.sum_eq_zero
        intro x _
        apply Finset.sum_eq_zero
        intro p _
        by_cases hx : (shift.symm a).1 = x
        · have hNeB : (shift.symm b).1 ≠ x := fun hB => hSite (hx.trans hB.symm)
          simp [hx, hNeB]
        · simp [hx]
      rw [hZero]
      have hNe : a ≠ b := fun h => hSite (by rw [h])
      simp [hNe]

private lemma six_port_displacements_null_and_parity_flip :
    ∀ port : Fin 6,
      let step := sixPortDisplacement port
      step.1 ^ 2 + step.2.1 ^ 2 + step.2.2 ^ 2 = 1 ∧
      (1 + step.1 + step.2.1 + step.2.2) % 2 = 0 := by
  intro port
  fin_cases port <;> decide

private lemma periodic_torus_six_port_unitary_and_parity :
    Fintype.card ((ZMod 2 × ZMod 2 × ZMod 2) × Fin 6) = 48 ∧
    (∀ phaseAngle : ℝ,
      (sixPortTransferMatrix phaseAngle (periodicTorusSixPortShift 2))ᴴ *
        sixPortTransferMatrix phaseAngle (periodicTorusSixPortShift 2) = 1 ∧
      sixPortTransferMatrix phaseAngle (periodicTorusSixPortShift 2) *
        (sixPortTransferMatrix phaseAngle (periodicTorusSixPortShift 2))ᴴ = 1) ∧
    (∀ (latticeSize : ℕ) [NeZero latticeSize] (hEven : 2 ∣ latticeSize)
      (site : ZMod latticeSize × ZMod latticeSize × ZMod latticeSize) (port : Fin 6),
      let next := (periodicTorusSixPortShift latticeSize (site, port)).1
      ZMod.castHom hEven (ZMod 2) (next.1 + next.2.1 + next.2.2) =
        ZMod.castHom hEven (ZMod 2) (site.1 + site.2.1 + site.2.2) + 1 ∧
      ZMod.castHom hEven (ZMod 2) (next.1 + next.2.1 + next.2.2) ≠
        ZMod.castHom hEven (ZMod 2) (site.1 + site.2.1 + site.2.2)) := by
  refine ⟨by decide, fun phaseAngle => six_port_transfer_matrix_unitary phaseAngle
    (periodicTorusSixPortShift 2), ?_⟩
  intro latticeSize _ hEven site port next
  rcases site with ⟨x, y, z⟩
  have hSum :
      next.1 + next.2.1 + next.2.2 =
        (x + y + z) +
          (((sixPortDisplacement port).1 + (sixPortDisplacement port).2.1 +
            (sixPortDisplacement port).2.2 : ℤ) : ZMod latticeSize) := by
    simp only [next, periodicTorusSixPortShift, Equiv.coe_fn_mk]
    push_cast
    ring
  have hStepMod2 :
      (((sixPortDisplacement port).1 + (sixPortDisplacement port).2.1 +
        (sixPortDisplacement port).2.2 : ℤ) : ZMod 2) = 1 := by
    fin_cases port <;> decide
  have hFlip :
      ZMod.castHom hEven (ZMod 2) (next.1 + next.2.1 + next.2.2) =
        ZMod.castHom hEven (ZMod 2) (x + y + z) + 1 := by
    rw [hSum, map_add, map_intCast, hStepMod2]
  refine ⟨hFlip, ?_⟩
  rw [hFlip]
  intro hEq
  have hOneZero : (1 : ZMod 2) = 0 := by
    have hSub := congrArg (fun a : ZMod 2 => a - ZMod.castHom hEven (ZMod 2) (x + y + z)) hEq
    simp only [add_sub_cancel_left, sub_self] at hSub
    exact hSub
  exact (by decide : (1 : ZMod 2) ≠ 0) hOneZero

/--
Headline Theorem 3 (`Vibe.PicardLefschetzGHPThimbleFLTAndL52SignatureSelection.thm_l52_complex_lapse_signature_dichotomy_and_d31_causal_diamonds`):
1. Genuine `6 × 6` bordered Cayley-Menger determinant theorem `det(CM₆) = -16 det(Eᵀ diag(g) E)`
   for any five vertices in `ℂ⁴` and any complexified diagonal metric, instantiated to the `D₄`
   16-cell and orthogonal 4-simplices (`V₄² = -(1 / 9216) det(CM₆) = (1 / 576) det(Eᵀ diag(g) E)`),
   together with the complex lapse trichotomy (`(4, 0)` real non-oscillatory `-Λ V₄ < 0`, `(3, 1)`
   causal `Im(V₄(θ)) > 0` on `(0, π]` and purely oscillatory `-Λ V₄(π) = i S_L`, `(2, 2)` real
   non-oscillatory negative volume `V₄(π) < 0` and `-Λ V₄(π) > 0`), plus complete `L_{5, 2}`
   verification: integral `ℤ⁷` basis bijection, `L_{5, 2}` membership, even Gram matrices with
   determinants `(+4, -4, +4)`, explicit `4 × 7` integer left-inverse primitivity, and signature
   separation between `(4, 0)` (positive-definite leading minors `(2, 4, 4, 4)`) and `(2, 2)`
   (isotropic diagonal, leading `2 × 2` minor `-4`, indefinite witnesses `+4` and `-4`).
2. Exact causal-diamond finiteness dichotomy inside `L_{5, 2}`: in split `(2, 2)` `D_{2, 2}`, the
   causal diamond to `(T, 0, 0, 0)` is `Set.Infinite` for every even `T ≥ 2` (with strict
   timelike family `(T / 2, m, m, 0)` for every `4 ∣ T`, specifically `T = 4`), whereas in
   Lorentzian `(3, 1)` `D_{3, 1}`, every diamond vector satisfies `2 |x_i| ≤ T`, making the
   diamond strictly `Set.Finite` for all `T ≥ 0` with exact cardinalities `card(2) = 8` and
   `card(4) = 33`.
3. Exact unitarity (`Cᴴ C = C Cᴴ = I₆`) and full `S₆` (`O_h`) permutation isotropy of the 6-port
   `D_{3, 1}` Grover-phase coin for every real `φ` (instantiated at `φ = π / 3`), exact global
   unitarity (`Uᴴ U = U Uᴴ = I`) of the finite-lattice coin-plus-shift transfer operator `U`,
   instantiated concretely on the `L = 2` periodic cubic torus (`48 × 48` Hilbert space), with
   exact null-cone (`Δx² + Δy² + Δz² = 1`) parity flip on every even-`L` periodic torus.
-/
theorem thm_l52_complex_lapse_signature_dichotomy_and_d31_causal_diamonds :
    -- (1) Genuine 6 x 6 bordered Cayley-Menger determinant, complex lapse action-phase trichotomy, and L_{5, 2} embeddings
    ((∀ vertices : Fin 5 → Fin 4 → ℂ, ∀ metricDiagonal : Fin 4 → ℂ,
        (cayleyMengerMatrix6 vertices metricDiagonal).det =
          (-16 : ℂ) *
            ((simplexEdgeMatrixFromVertices vertices)ᵀ * Matrix.diagonal metricDiagonal *
              simplexEdgeMatrixFromVertices vertices).det) ∧
     (∀ edgeScale : ℝ, ∀ metricDiagonal : Fin 4 → ℂ,
        cayleyMengerVolumeSquaredD4 edgeScale metricDiagonal =
          ((1 / 576 : ℝ) : ℂ) *
            ((d4SimplexEdgeMatrix edgeScale)ᵀ * Matrix.diagonal metricDiagonal *
              d4SimplexEdgeMatrix edgeScale).det ∧
        cayleyMengerVolumeSquaredD4 edgeScale metricDiagonal =
          ((edgeScale ^ 8 / 2304 : ℝ) : ℂ) *
            (metricDiagonal 0 * metricDiagonal 1 * metricDiagonal 2 * metricDiagonal 3) ∧
        cayleyMengerVolumeSquaredDiagonal edgeScale metricDiagonal =
          ((1 / 576 : ℝ) : ℂ) *
            ((orthogonalSimplexEdgeMatrix edgeScale)ᵀ * Matrix.diagonal metricDiagonal *
              orthogonalSimplexEdgeMatrix edgeScale).det ∧
        cayleyMengerVolumeSquaredDiagonal edgeScale metricDiagonal =
          ((edgeScale ^ 8 / 576 : ℝ) : ℂ) *
            (metricDiagonal 0 * metricDiagonal 1 * metricDiagonal 2 * metricDiagonal 3)) ∧
     (∀ edgeScale stretchOne stretchTwo : ℝ,
        0 < edgeScale → 0 < stretchOne → 0 < stretchTwo →
        (∀ angleTheta : ℝ,
          singleLapseVolumeBranchD4 edgeScale stretchOne angleTheta ^ 2 =
            cayleyMengerVolumeSquaredD4 edgeScale (singleLapseWickDiagonal stretchOne angleTheta) ∧
          doubleWickVolumeBranchD4 edgeScale stretchOne stretchTwo angleTheta ^ 2 =
            cayleyMengerVolumeSquaredD4 edgeScale
              (doubleWickDiagonal stretchOne stretchTwo angleTheta)) ∧
        ((cayleyMengerVolumeSquaredD4 edgeScale (singleLapseWickDiagonal stretchOne 0)).im = 0 ∧
         0 < (cayleyMengerVolumeSquaredD4 edgeScale (singleLapseWickDiagonal stretchOne 0)).re ∧
         (singleLapseVolumeBranchD4 edgeScale stretchOne 0).im = 0 ∧
         0 < (singleLapseVolumeBranchD4 edgeScale stretchOne 0).re ∧
         (∀ cosmologicalConstant : ℝ,
           (-(cosmologicalConstant : ℂ) * singleLapseVolumeBranchD4 edgeScale stretchOne 0).im = 0 ∧
           (0 < cosmologicalConstant →
             (-(cosmologicalConstant : ℂ) *
               singleLapseVolumeBranchD4 edgeScale stretchOne 0).re < 0))) ∧
        ((∀ angleTheta : ℝ, 0 < angleTheta → angleTheta ≤ Real.pi →
            0 < (singleLapseVolumeBranchD4 edgeScale stretchOne angleTheta).im) ∧
         (cayleyMengerVolumeSquaredD4 edgeScale
            (singleLapseWickDiagonal stretchOne Real.pi)).im = 0 ∧
         (cayleyMengerVolumeSquaredD4 edgeScale
            (singleLapseWickDiagonal stretchOne Real.pi)).re < 0 ∧
         (singleLapseVolumeBranchD4 edgeScale stretchOne Real.pi).re = 0 ∧
         0 < (singleLapseVolumeBranchD4 edgeScale stretchOne Real.pi).im ∧
         (∀ cosmologicalConstant : ℝ,
           -(cosmologicalConstant : ℂ) *
               singleLapseVolumeBranchD4 edgeScale stretchOne Real.pi =
             lorentzianExponent
               ((-(cosmologicalConstant * edgeScale ^ 4 * stretchOne / 48) : ℝ) : ℂ) ∧
           (-(cosmologicalConstant : ℂ) *
               singleLapseVolumeBranchD4 edgeScale stretchOne Real.pi).re = 0 ∧
           (0 < cosmologicalConstant →
             (-(cosmologicalConstant : ℂ) *
               singleLapseVolumeBranchD4 edgeScale stretchOne Real.pi).im < 0)) ∧
         (∀ lorentzianAction : ℝ,
           (lorentzianExponent (lorentzianAction : ℂ)).re = 0 ∧
           (lorentzianExponent (lorentzianAction : ℂ)).im = lorentzianAction)) ∧
        ((cayleyMengerVolumeSquaredD4 edgeScale
            (doubleWickDiagonal stretchOne stretchTwo Real.pi)).im = 0 ∧
         0 < (cayleyMengerVolumeSquaredD4 edgeScale
            (doubleWickDiagonal stretchOne stretchTwo Real.pi)).re ∧
         (doubleWickVolumeBranchD4 edgeScale stretchOne stretchTwo Real.pi).im = 0 ∧
         (doubleWickVolumeBranchD4 edgeScale stretchOne stretchTwo Real.pi).re < 0 ∧
         (∀ cosmologicalConstant : ℝ,
           (-(cosmologicalConstant : ℂ) *
               doubleWickVolumeBranchD4 edgeScale stretchOne stretchTwo Real.pi).im = 0 ∧
           (0 < cosmologicalConstant →
             0 < (-(cosmologicalConstant : ℂ) *
               doubleWickVolumeBranchD4 edgeScale stretchOne stretchTwo Real.pi).re)))) ∧
     ((twiceInverseBasisL52 * ambientL52BasisMatrix = (2 : ℤ) • (1 : Matrix (Fin 7) (Fin 7) ℤ) ∧
       ambientL52BasisMatrix * twiceInverseBasisL52 = (2 : ℤ) • (1 : Matrix (Fin 7) (Fin 7) ℤ) ∧
       ∀ v : Fin 7 → ℤ,
         (2 : ℤ) ∣ (v 0 + v 1 + v 2 + v 3) ↔ ∃ c : Fin 7 → ℤ, ambientL52BasisMatrix *ᵥ c = v) ∧
      ((∀ j : Fin 4, (2 : ℤ) ∣ (embeddingGenerators40 0 j + embeddingGenerators40 1 j +
          embeddingGenerators40 2 j + embeddingGenerators40 3 j)) ∧
       (∀ j : Fin 4, (2 : ℤ) ∣ (embeddingGenerators31 0 j + embeddingGenerators31 1 j +
          embeddingGenerators31 2 j + embeddingGenerators31 3 j)) ∧
       (∀ j : Fin 4, (2 : ℤ) ∣ (embeddingGenerators22 0 j + embeddingGenerators22 1 j +
          embeddingGenerators22 2 j + embeddingGenerators22 3 j))) ∧
      ((ambientL52BasisMatrix * embeddingInL52Basis40 = embeddingGenerators40 ∧
        twiceInverseBasisL52 * embeddingGenerators40 = (2 : ℤ) • embeddingInL52Basis40 ∧
        leftInverseL52Embedding40 * embeddingInL52Basis40 = 1) ∧
       (ambientL52BasisMatrix * embeddingInL52Basis31 = embeddingGenerators31 ∧
        twiceInverseBasisL52 * embeddingGenerators31 = (2 : ℤ) • embeddingInL52Basis31 ∧
        leftInverseL52Embedding31 * embeddingInL52Basis31 = 1) ∧
       (ambientL52BasisMatrix * embeddingInL52Basis22 = embeddingGenerators22 ∧
        twiceInverseBasisL52 * embeddingGenerators22 = (2 : ℤ) • embeddingInL52Basis22 ∧
        leftInverseL52Embedding22 * embeddingInL52Basis22 = 1)) ∧
      ((∀ i : Fin 4, (2 : ℤ) ∣ inducedGram40 i i) ∧
       (∀ i : Fin 4, (2 : ℤ) ∣ inducedGram31 i i) ∧
       (∀ i : Fin 4, (2 : ℤ) ∣ inducedGram22 i i) ∧
       inducedGram40.det = 4 ∧
       inducedGram31.det = -4 ∧
       inducedGram22.det = 4) ∧
      ((inducedGram40 0 0 = 2 ∧
        (inducedGram40.submatrix (Fin.castLE (by decide : 2 ≤ 4))
          (Fin.castLE (by decide : 2 ≤ 4))).det = 4 ∧
        (inducedGram40.submatrix (Fin.castLE (by decide : 3 ≤ 4))
          (Fin.castLE (by decide : 3 ≤ 4))).det = 4 ∧
        inducedGram40.det = 4 ∧
        ∀ x : Fin 4 → ℤ, x ≠ 0 → 0 < ∑ i : Fin 4, ∑ j : Fin 4, x i * inducedGram40 i j * x j) ∧
       ((∀ i : Fin 4, inducedGram22 i i = 0) ∧
        (inducedGram22.submatrix (Fin.castLE (by decide : 2 ≤ 4))
          (Fin.castLE (by decide : 2 ≤ 4))).det = -4 ∧
        (∑ i : Fin 4, ∑ j : Fin 4,
          (![(1 : ℤ), -1, 0, 0] i) * inducedGram22 i j * (![(1 : ℤ), -1, 0, 0] j)) = 4 ∧
        (∑ i : Fin 4, ∑ j : Fin 4,
          (![(1 : ℤ), 1, 0, 0] i) * inducedGram22 i j * (![(1 : ℤ), 1, 0, 0] j)) = -4)))) ∧
    -- (2) Split (2, 2) infinite vs Lorentzian (3, 1) finite causal diamonds with exact card(2)=8, card(4)=33
    ((∀ timeExtent : ℤ, (2 : ℤ) ∣ timeExtent → 2 ≤ timeExtent →
        (splitTwoTwoCausalDiamond timeExtent).Infinite) ∧
     (∀ timeExtent : ℤ, (4 : ℤ) ∣ timeExtent → 4 ≤ timeExtent →
        Function.Injective (fun m : ℤ => (timeExtent / 2, m, m, (0 : ℤ))) ∧
        ∀ m : ℤ,
          (timeExtent / 2, m, m, (0 : ℤ)) ∈ splitTwoTwoCausalDiamond timeExtent ∧
          splitTwoTwoQuadraticForm (timeExtent / 2, m, m, (0 : ℤ)) = (timeExtent / 2) ^ 2 ∧
          splitTwoTwoQuadraticForm
            (subtractIntegerVectorFour (timeExtent, 0, 0, 0) (timeExtent / 2, m, m, (0 : ℤ))) =
            (timeExtent / 2) ^ 2 ∧
          0 < (timeExtent / 2) ^ 2) ∧
     (∀ timeExtent : ℤ, 0 ≤ timeExtent →
        (∀ vector : ℤ × ℤ × ℤ × ℤ, vector ∈ lorentzianThreeOneCausalDiamond timeExtent →
          2 * |vector.2.1| ≤ timeExtent ∧
          2 * |vector.2.2.1| ≤ timeExtent ∧
          2 * |vector.2.2.2| ≤ timeExtent) ∧
        (∀ vector : ℤ × ℤ × ℤ × ℤ,
          vector ∈ lorentzianThreeOneCausalDiamondFinset timeExtent ↔
            vector ∈ lorentzianThreeOneCausalDiamond timeExtent) ∧
        (lorentzianThreeOneCausalDiamond timeExtent).Finite) ∧
     ((lorentzianThreeOneCausalDiamondFinset 2).card = 8 ∧
      (lorentzianThreeOneCausalDiamondFinset 4).card = 33)) ∧
    -- (3) Exact O_h-isotropic 6-port unitary coin, finite-lattice & L = 2 torus unitarity, and even-L parity flip
    ((∀ phaseAngle : ℝ,
        (sixPortIsotropicCoinMatrix phaseAngle)ᴴ * sixPortIsotropicCoinMatrix phaseAngle = 1 ∧
        sixPortIsotropicCoinMatrix phaseAngle * (sixPortIsotropicCoinMatrix phaseAngle)ᴴ = 1 ∧
        (∀ permutation : Equiv.Perm (Fin 6), ∀ row column : Fin 6,
          sixPortIsotropicCoinMatrix phaseAngle (permutation row) (permutation column) =
            sixPortIsotropicCoinMatrix phaseAngle row column)) ∧
     ((sixPortIsotropicCoinMatrix (Real.pi / 3))ᴴ * sixPortIsotropicCoinMatrix (Real.pi / 3) = 1) ∧
     (∀ (Site : Type) [Fintype Site] [DecidableEq Site]
        (phaseAngle : ℝ) (shift : Site × Fin 6 ≃ Site × Fin 6),
        (sixPortTransferMatrix phaseAngle shift)ᴴ * sixPortTransferMatrix phaseAngle shift = 1 ∧
        sixPortTransferMatrix phaseAngle shift * (sixPortTransferMatrix phaseAngle shift)ᴴ = 1) ∧
     (Fintype.card ((ZMod 2 × ZMod 2 × ZMod 2) × Fin 6) = 48 ∧
      (∀ phaseAngle : ℝ,
        (sixPortTransferMatrix phaseAngle (periodicTorusSixPortShift 2))ᴴ *
          sixPortTransferMatrix phaseAngle (periodicTorusSixPortShift 2) = 1 ∧
        sixPortTransferMatrix phaseAngle (periodicTorusSixPortShift 2) *
          (sixPortTransferMatrix phaseAngle (periodicTorusSixPortShift 2))ᴴ = 1) ∧
      (∀ (latticeSize : ℕ) [NeZero latticeSize] (hEven : 2 ∣ latticeSize)
        (site : ZMod latticeSize × ZMod latticeSize × ZMod latticeSize) (port : Fin 6),
        let next := (periodicTorusSixPortShift latticeSize (site, port)).1
        ZMod.castHom hEven (ZMod 2) (next.1 + next.2.1 + next.2.2) =
          ZMod.castHom hEven (ZMod 2) (site.1 + site.2.1 + site.2.2) + 1 ∧
        ZMod.castHom hEven (ZMod 2) (next.1 + next.2.1 + next.2.2) ≠
          ZMod.castHom hEven (ZMod 2) (site.1 + site.2.1 + site.2.2))) ∧
     (∀ port : Fin 6,
        let step := sixPortDisplacement port
        step.1 ^ 2 + step.2.1 ^ 2 + step.2.2 ^ 2 = 1 ∧
        (1 + step.1 + step.2.1 + step.2.2) % 2 = 0)) := by
  refine ⟨⟨cayley_menger_matrix6_det,
           fun edgeScale metricDiagonal =>
             let hD4 := cayley_menger_d4_formula edgeScale metricDiagonal
             let hDiag := cayley_menger_diagonal_formula edgeScale metricDiagonal
             ⟨hD4.1, hD4.2, hDiag.1, hDiag.2⟩,
           complex_lapse_volume_trichotomy,
           l52_three_signature_embeddings_verified⟩,
          ⟨split_two_two_diamond_infinite_even,
           split_two_two_diamond_strict_family_four,
           ?_,
           lorentzian_three_one_diamond_card_two_and_four⟩,
          ⟨six_port_coin_unitary_and_isotropic,
           (six_port_coin_unitary_and_isotropic (Real.pi / 3)).1,
           fun _ _ _ phaseAngle shift => six_port_transfer_matrix_unitary phaseAngle shift,
           periodic_torus_six_port_unitary_and_parity,
           six_port_displacements_null_and_parity_flip⟩⟩
  intro timeExtent _
  refine ⟨fun vector hMem =>
            let h := lorentzian_three_one_diamond_coord_bounds timeExtent vector hMem
            ⟨h.1, h.2.1, h.2.2.1⟩,
          lorentzian_three_one_diamond_finset_iff timeExtent,
          lorentzian_three_one_diamond_finite timeExtent⟩

end PicardLefschetzGHPThimbleFLTAndL52SignatureSelection
end Vibe

end
end
