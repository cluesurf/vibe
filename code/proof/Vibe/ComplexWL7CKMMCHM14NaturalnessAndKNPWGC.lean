module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Complex.Arg
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.Nat.Fib.Basic
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic

import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Comp
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Deriv
import Mathlib.LinearAlgebra.Matrix.NonsingularInverse
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Complex WL7 Mixing Custodial MCHM5 Double-Tuning Cancellation and KNP Alignment

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) exact positive diagonal `Q`-profile quartic Hermitian plaquette phase invariance, an explicit
    exact-order-12 primitive root `ζ₁₂ = √3 / 2 + (1 / 2) i` off-diagonal `E_{21}` WL7 phase-breaking
    witness (`det H_u = 4 > 0`, `arg P_0 = 0`, `arg P_1 ≠ 0`), and the exact `6 × 3` Dirac zero-mode
    kernel, polar Gram inverse `C_r C_rᴴ = G_r⁻¹`, strict positivity of `G_r`, and right-`U(n)` invariance,
(2) exact opposite-sign `MCHM_5` double-tuning suppression `|M₁² - M₄²| < (M₁ - M₄)²` versus same-sign
    amplification, LHC Run-3 ceilings (exact ceiling `ξ ≤ 49 / 625` from `κ_V`, exact root ceiling
    `ξ ≤ (319 - √71361) / 800` and sharp rational bound `ξ < 13 / 200` from `κ_t`), and exact `SO(5)`
    custodial `P_LR = diag(1, 1, 1, -1, -1)` with explicit `5 × 5` `su(2)_L ⊕ su(2)_R` generators,
    general `P_LR` selection rule, and tree-level `b_L` protection versus `t_L` non-protection,
(3) exact 2-axion KNP inverse-transpose alignment, Cassini Fibonacci unimodularity `|det Q_n| = 1`,
    explicit spectator Convex-Hull WGC (`R_CH = 1` tightness and `f = 1 / (√2 S_0)` bridge),
    equal-prefactor single-tower harmonic hilltop curvature cancellation (`Λ₂ / Λ₁ = 1 / N²`,
    `S₁ < 1` for `N ≥ 4`, `S₁ < 3 / 2` for `N ≥ 2`), and non-phantom `-1 ≤ w < 1` vs DESI `-47 / 40`.

Does not prove: Numerical 18-observable PDG `χ²`/AIC/BIC fits, CFIQL modular gradients, `MCHM_14`
representation scans, 88-point holographic Coleman-Weinberg scans, 1-loop `ΔT_ferm` or `(S, T)`
ellipses, 1-loop `Z → b_L b̄_L` shifts, UV quantum-gravity WGC proofs, coupled 2-axion SDIRK
integration, or global Kaloper-Padilla survival fractions (checked in the companion TS laboratory).

Headline theorems:
1. `Vibe.ComplexWL7CKMMCHM14NaturalnessAndKNPWGC.wl7_chiral_projection_and_plaquette_phase_theorem`
2. `Vibe.ComplexWL7CKMMCHM14NaturalnessAndKNPWGC.custodial_mchm5_double_tuning_cancellation_and_run3_floor_theorem`
3. `Vibe.ComplexWL7CKMMCHM14NaturalnessAndKNPWGC.knp_unimodular_alignment_harmonic_hilltop_and_nonphantom_wall_theorem`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace ComplexWL7CKMMCHM14NaturalnessAndKNPWGC

open scoped BigOperators Matrix ComplexConjugate

/-! ## Section 1: WL7 Chiral Zero-Mode Projection and Quartic Plaquette Phases -/

/-- Symmetric positive real diagonal rescaling `H'(i, j) = d_i * H(i, j) * d_j`
    induced by a real positive `Q`-doublet profile `d : Fin 3 → ℝ`. -/
def diagonalProfileRescale
    (profile : Fin 3 → ℝ) (hermitianMatrix : Matrix (Fin 3) (Fin 3) ℂ) :
    Matrix (Fin 3) (Fin 3) ℂ :=
  Matrix.of fun i j => (profile i : ℂ) * hermitianMatrix i j * (profile j : ℂ)

/-- Quartic Hermitian plaquette product
    `(H_u)_{0,1} (H_d)_{1,0} (H_u)_{1,2} (H_d)_{2,1}`. -/
def quarticHermitianPlaquette
    (upHermitian downHermitian : Matrix (Fin 3) (Fin 3) ℂ) : ℂ :=
  upHermitian 0 1 * downHermitian 1 0 * upHermitian 1 2 * downHermitian 2 1

/-- Discrete primitive twelfth root of unity `ζ₁₂ = √3 / 2 + (1 / 2) i`. -/
def zetaTwelve : ℂ :=
  Complex.mk (Real.sqrt 3 / 2) (1 / 2)

/-- Positive-definite real Hermitian up-type witness matrix `H_u` with diagonal `(2, 2, 2)`,
    unit `(0, 1)` and `(1, 2)` entries, and `det H_u = 4`. -/
def witnessUpHermitian : Matrix (Fin 3) (Fin 3) ℂ :=
  !![(2 : ℂ), 1, 0;
     1, 2, 1;
     0, 1, 2]

/-- Real baseline down-type Yukawa witness matrix `Y_d`. -/
def witnessDownYukawa : Matrix (Fin 3) (Fin 3) ℂ :=
  !![(1 : ℂ), 0, 0;
     1, 1, 1;
     0, 0, 1]

/-- Baseline diagonal WL7 mixing matrix `m_mix0 = diag(1, 1, 0)`. -/
def witnessDiagonalMixing : Matrix (Fin 3) (Fin 3) ℂ :=
  !![(1 : ℂ), 0, 0;
     0, 1, 0;
     0, 0, 0]

/-- Off-diagonal `E_{21}` WL7 perturbation with discrete `ℤ₁₂` phase `ζ₁₂`
    (`1`-based `(2, 1)` = `0`-based `(1, 0)`). -/
def witnessOffDiagMixing : Matrix (Fin 3) (Fin 3) ℂ :=
  !![(1 : ℂ), 0, 0;
     zetaTwelve, 1, 0;
     0, 0, 0]

/-- Exact inverse `G_0⁻¹ = (1 + m_mix0ᴴ m_mix0)⁻¹ = diag(1 / 2, 1 / 2, 1)` for the diagonal
    WL7 baseline. -/
def witnessDiagonalGramInv : Matrix (Fin 3) (Fin 3) ℂ :=
  !![(1 / 2 : ℂ), 0, 0;
     0, 1 / 2, 0;
     0, 0, 1]

/-- Exact inverse `G_1⁻¹ = (1 + m_mix1ᴴ m_mix1)⁻¹` for the `E_{21}`-perturbed WL7 mixing
    matrix with `det = 5` on the active `2 × 2` block. -/
def witnessOffDiagGramInv : Matrix (Fin 3) (Fin 3) ℂ :=
  !![(2 / 5 : ℂ), -star zetaTwelve / 5, 0;
     -zetaTwelve / 5, 3 / 5, 0;
     0, 0, 1]

/-- Normalized chiral-mixing ratio `A = M_r⁻¹ m_mix`. -/
def wl7MixingRatio {n : ℕ}
    (mixingMatrix vectorMassInv : Matrix (Fin n) (Fin n) ℂ) :
    Matrix (Fin n) (Fin n) ℂ :=
  vectorMassInv * mixingMatrix

/-- Hermitian chiral-projection Gram matrix `G_r = 1 + Aᴴ A`. -/
def wl7GramMatrix {n : ℕ}
    (mixingMatrix vectorMassInv : Matrix (Fin n) (Fin n) ℂ) :
    Matrix (Fin n) (Fin n) ℂ :=
  1 + (wl7MixingRatio mixingMatrix vectorMassInv)ᴴ * wl7MixingRatio mixingMatrix vectorMassInv

/-- Heavy-partner component `S_r = -(A C_r)` in the exact `6 × 3` Dirac zero-mode nullspace. -/
def wl7PartnerBlock {n : ℕ}
    (mixingMatrix vectorMassInv chiralBlock : Matrix (Fin n) (Fin n) ℂ) :
    Matrix (Fin n) (Fin n) ℂ :=
  -(wl7MixingRatio mixingMatrix vectorMassInv * chiralBlock)

private lemma diagonalProfileRescale_plaquette
    (upHermitian downHermitian : Matrix (Fin 3) (Fin 3) ℂ)
    (profile : Fin 3 → ℝ)
    (hPos : ∀ i : Fin 3, 0 < profile i) :
    0 < (profile 0 * profile 1 ^ 2 * profile 2) ^ 2 ∧
    quarticHermitianPlaquette
        (diagonalProfileRescale profile upHermitian)
        (diagonalProfileRescale profile downHermitian) =
      (((profile 0 * profile 1 ^ 2 * profile 2) ^ 2 : ℝ) : ℂ) *
        quarticHermitianPlaquette upHermitian downHermitian ∧
    Complex.arg
        (quarticHermitianPlaquette
          (diagonalProfileRescale profile upHermitian)
          (diagonalProfileRescale profile downHermitian)) =
      Complex.arg (quarticHermitianPlaquette upHermitian downHermitian) := by
  have h0 : 0 < profile 0 := hPos 0
  have h1 : 0 < profile 1 := hPos 1
  have h2 : 0 < profile 2 := hPos 2
  have hScalePos : 0 < (profile 0 * profile 1 ^ 2 * profile 2) ^ 2 := by
    positivity
  have hEq :
      quarticHermitianPlaquette
          (diagonalProfileRescale profile upHermitian)
          (diagonalProfileRescale profile downHermitian) =
        (((profile 0 * profile 1 ^ 2 * profile 2) ^ 2 : ℝ) : ℂ) *
          quarticHermitianPlaquette upHermitian downHermitian := by
    unfold quarticHermitianPlaquette diagonalProfileRescale
    simp only [Matrix.of_apply]
    push_cast
    ring
  refine ⟨hScalePos, hEq, ?_⟩
  rw [hEq]
  exact Complex.arg_real_mul (quarticHermitianPlaquette upHermitian downHermitian) hScalePos

private lemma zetaTwelve_sq :
    zetaTwelve ^ 2 = Complex.mk (1 / 2) (Real.sqrt 3 / 2) := by
  have hSqrt : Real.sqrt 3 * Real.sqrt 3 = 3 := Real.mul_self_sqrt (by norm_num)
  apply Complex.ext
  · simp only [pow_two, zetaTwelve, Complex.mul_re]
    nlinarith
  · simp only [pow_two, zetaTwelve, Complex.mul_im]
    ring

private lemma zetaTwelve_cube :
    zetaTwelve ^ 3 = Complex.I := by
  have hSqrt : Real.sqrt 3 * Real.sqrt 3 = 3 := Real.mul_self_sqrt (by norm_num)
  have hEq : zetaTwelve ^ 3 = zetaTwelve ^ 2 * zetaTwelve := by ring
  rw [hEq, zetaTwelve_sq]
  apply Complex.ext
  · simp only [zetaTwelve, Complex.mul_re, Complex.I_re]
    ring
  · simp only [zetaTwelve, Complex.mul_im, Complex.I_im]
    nlinarith

private lemma zetaTwelve_pow_twelve_primitive :
    zetaTwelve ^ 12 = 1 ∧
    0 < zetaTwelve.im ∧
    ∀ k : ℕ, 0 < k → k < 12 → zetaTwelve ^ k ≠ 1 := by
  have hPow6 : zetaTwelve ^ 6 = -1 := by
    calc
      zetaTwelve ^ 6 = (zetaTwelve ^ 3) ^ 2 := by ring
      _ = Complex.I ^ 2 := by rw [zetaTwelve_cube]
      _ = -1 := Complex.I_sq
  have hPow12 : zetaTwelve ^ 12 = 1 := by
    calc
      zetaTwelve ^ 12 = (zetaTwelve ^ 6) ^ 2 := by ring
      _ = (-1 : ℂ) ^ 2 := by rw [hPow6]
      _ = 1 := by norm_num
  have hImPos : 0 < zetaTwelve.im := by
    simp only [zetaTwelve]
    norm_num
  refine ⟨hPow12, hImPos, ?_⟩
  intro k hPos hLt hEq
  have hPow4 : zetaTwelve ^ 4 = Complex.I * zetaTwelve := by
    calc
      zetaTwelve ^ 4 = zetaTwelve ^ 3 * zetaTwelve := by ring
      _ = Complex.I * zetaTwelve := by rw [zetaTwelve_cube]
  have hPow5 : zetaTwelve ^ 5 = Complex.I * zetaTwelve ^ 2 := by
    calc
      zetaTwelve ^ 5 = zetaTwelve ^ 3 * zetaTwelve ^ 2 := by ring
      _ = Complex.I * zetaTwelve ^ 2 := by rw [zetaTwelve_cube]
  match k with
  | 0 => omega
  | 1 =>
    have hIm := congrArg Complex.im hEq
    simp only [pow_one, zetaTwelve, Complex.one_im] at hIm
    norm_num at hIm
  | 2 =>
    have hRe := congrArg Complex.re hEq
    rw [zetaTwelve_sq] at hRe
    simp only [Complex.one_re] at hRe
    norm_num at hRe
  | 3 =>
    have hRe := congrArg Complex.re hEq
    rw [zetaTwelve_cube] at hRe
    simp only [Complex.I_re, Complex.one_re] at hRe
    norm_num at hRe
  | 4 =>
    have hRe := congrArg Complex.re hEq
    rw [hPow4] at hRe
    simp only [zetaTwelve, Complex.mul_re, Complex.I_re, Complex.I_im, Complex.one_re] at hRe
    norm_num at hRe
  | 5 =>
    have hIm := congrArg Complex.im hEq
    rw [hPow5, zetaTwelve_sq] at hIm
    simp only [Complex.mul_im, Complex.I_re, Complex.I_im, Complex.one_im] at hIm
    norm_num at hIm
  | 6 =>
    have hRe := congrArg Complex.re hEq
    rw [hPow6] at hRe
    simp only [Complex.neg_re, Complex.one_re] at hRe
    norm_num at hRe
  | 7 =>
    have hEq7 : zetaTwelve ^ 7 = -zetaTwelve := by
      calc
        zetaTwelve ^ 7 = zetaTwelve ^ 6 * zetaTwelve := by ring
        _ = -1 * zetaTwelve := by rw [hPow6]
        _ = -zetaTwelve := by ring
    have hIm := congrArg Complex.im hEq
    rw [hEq7] at hIm
    simp only [Complex.neg_im, zetaTwelve, Complex.one_im] at hIm
    norm_num at hIm
  | 8 =>
    have hEq8 : zetaTwelve ^ 8 = -(zetaTwelve ^ 2) := by
      calc
        zetaTwelve ^ 8 = zetaTwelve ^ 6 * zetaTwelve ^ 2 := by ring
        _ = -1 * zetaTwelve ^ 2 := by rw [hPow6]
        _ = -(zetaTwelve ^ 2) := by ring
    have hRe := congrArg Complex.re hEq
    rw [hEq8, zetaTwelve_sq] at hRe
    simp only [Complex.neg_re, Complex.one_re] at hRe
    norm_num at hRe
  | 9 =>
    have hEq9 : zetaTwelve ^ 9 = -Complex.I := by
      calc
        zetaTwelve ^ 9 = zetaTwelve ^ 6 * zetaTwelve ^ 3 := by ring
        _ = -1 * Complex.I := by rw [hPow6, zetaTwelve_cube]
        _ = -Complex.I := by ring
    have hRe := congrArg Complex.re hEq
    rw [hEq9] at hRe
    simp only [Complex.neg_re, Complex.I_re, Complex.one_re] at hRe
    norm_num at hRe
  | 10 =>
    have hEq10 : zetaTwelve ^ 10 = -(Complex.I * zetaTwelve) := by
      calc
        zetaTwelve ^ 10 = zetaTwelve ^ 6 * zetaTwelve ^ 4 := by ring
        _ = -1 * (Complex.I * zetaTwelve) := by rw [hPow6, hPow4]
        _ = -(Complex.I * zetaTwelve) := by ring
    have hRe := congrArg Complex.re hEq
    rw [hEq10] at hRe
    simp only [Complex.neg_re, Complex.mul_re, Complex.I_re, Complex.I_im, zetaTwelve,
      Complex.one_re] at hRe
    norm_num at hRe
  | 11 =>
    have hEq11 : zetaTwelve ^ 11 = -(Complex.I * zetaTwelve ^ 2) := by
      calc
        zetaTwelve ^ 11 = zetaTwelve ^ 6 * zetaTwelve ^ 5 := by ring
        _ = -1 * (Complex.I * zetaTwelve ^ 2) := by rw [hPow6, hPow5]
        _ = -(Complex.I * zetaTwelve ^ 2) := by ring
    have hIm := congrArg Complex.im hEq
    rw [hEq11, zetaTwelve_sq] at hIm
    simp only [Complex.neg_im, Complex.mul_im, Complex.I_re, Complex.I_im, Complex.one_im] at hIm
    norm_num at hIm
  | _ + 12 => omega

private lemma zetaTwelve_mul_conj :
    zetaTwelve * starRingEnd ℂ zetaTwelve = 1 := by
  have hSqrt : Real.sqrt 3 * Real.sqrt 3 = 3 := Real.mul_self_sqrt (by norm_num)
  apply Complex.ext
  · simp only [zetaTwelve, Complex.mul_re, Complex.conj_re, Complex.conj_im, Complex.one_re]
    nlinarith
  · simp only [zetaTwelve, Complex.mul_im, Complex.conj_re, Complex.conj_im, Complex.one_im]
    ring

private lemma conj_mul_zetaTwelve :
    starRingEnd ℂ zetaTwelve * zetaTwelve = 1 := by
  rw [mul_comm, zetaTwelve_mul_conj]

private lemma witness_e21_breaks_plaquette_invariance :
    witnessUpHermitianᴴ = witnessUpHermitian ∧
    witnessUpHermitian.det = 4 ∧
    (∀ v : Fin 3 → ℂ, v ≠ 0 → 0 < (star v ⬝ᵥ witnessUpHermitian.mulVec v).re) ∧
    wl7GramMatrix witnessDiagonalMixing (1 : Matrix (Fin 3) (Fin 3) ℂ) * witnessDiagonalGramInv = 1 ∧
    wl7GramMatrix witnessOffDiagMixing (1 : Matrix (Fin 3) (Fin 3) ℂ) * witnessOffDiagGramInv = 1 ∧
    (quarticHermitianPlaquette witnessUpHermitian
      (witnessDownYukawa * witnessDiagonalGramInv * witnessDownYukawaᴴ)).im = 0 ∧
    (quarticHermitianPlaquette witnessUpHermitian
      (witnessDownYukawa * witnessOffDiagGramInv * witnessDownYukawaᴴ)).im = -(1 / 10 : ℝ) ∧
    (quarticHermitianPlaquette witnessUpHermitian
      (witnessDownYukawa * witnessOffDiagGramInv * witnessDownYukawaᴴ)).im ≠ 0 ∧
    Complex.arg (quarticHermitianPlaquette witnessUpHermitian
      (witnessDownYukawa * witnessDiagonalGramInv * witnessDownYukawaᴴ)) = 0 ∧
    Complex.arg (quarticHermitianPlaquette witnessUpHermitian
      (witnessDownYukawa * witnessOffDiagGramInv * witnessDownYukawaᴴ)) ≠ 0 := by
  have hUpHerm : witnessUpHermitianᴴ = witnessUpHermitian := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [witnessUpHermitian, Matrix.conjTranspose_apply]
  have hUpDet : witnessUpHermitian.det = 4 := by
    rw [witnessUpHermitian, Matrix.det_fin_three]
    norm_num
  have hUpPosDef :
      ∀ v : Fin 3 → ℂ, v ≠ 0 → 0 < (star v ⬝ᵥ witnessUpHermitian.mulVec v).re := by
    intro v hvNe
    have hExpand :
        (star v ⬝ᵥ witnessUpHermitian.mulVec v).re =
          2 * ((v 0).re + (v 1).re / 2) ^ 2 + 2 * ((v 0).im + (v 1).im / 2) ^ 2 +
            (3 / 2 : ℝ) * ((v 1).re + 2 * (v 2).re / 3) ^ 2 +
            (3 / 2 : ℝ) * ((v 1).im + 2 * (v 2).im / 3) ^ 2 +
            (4 / 3 : ℝ) * (v 2).re ^ 2 + (4 / 3 : ℝ) * (v 2).im ^ 2 := by
      simp only [witnessUpHermitian, dotProduct, Matrix.mulVec, Fin.sum_univ_three,
        Pi.star_apply, Complex.star_def, Matrix.of_apply, Matrix.cons_val_zero,
        Matrix.cons_val_one, Matrix.cons_val_two, Matrix.head_cons, Matrix.tail_cons,
        Complex.add_re, Complex.mul_re, Complex.conj_re, Complex.conj_im, Complex.zero_re,
        Complex.zero_im, Complex.one_re, Complex.one_im, Complex.re_ofNat, Complex.im_ofNat]
      ring
    rw [hExpand]
    by_contra hLe
    push Not at hLe
    have h2re : (v 2).re = 0 := by nlinarith
    have h2im : (v 2).im = 0 := by nlinarith
    have h1re : (v 1).re = 0 := by nlinarith
    have h1im : (v 1).im = 0 := by nlinarith
    have h0re : (v 0).re = 0 := by nlinarith
    have h0im : (v 0).im = 0 := by nlinarith
    apply hvNe
    ext i
    fin_cases i <;> apply Complex.ext <;> simp [h0re, h0im, h1re, h1im, h2re, h2im]
  have hGram0 :
      wl7GramMatrix witnessDiagonalMixing (1 : Matrix (Fin 3) (Fin 3) ℂ) * witnessDiagonalGramInv = 1 := by
    rw [wl7GramMatrix, wl7MixingRatio, Matrix.one_mul]
    ext i j
    match i, j with
    | 0, 0 | 0, 1 | 0, 2 | 1, 0 | 1, 1 | 1, 2 | 2, 0 | 2, 1 | 2, 2 =>
      simp only [witnessDiagonalMixing, witnessDiagonalGramInv, Matrix.mul_apply,
        Matrix.add_apply, Matrix.one_apply, Matrix.conjTranspose_apply, Matrix.of_apply,
        Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two, Matrix.head_cons,
        Matrix.tail_cons, Fin.sum_univ_three, Fin.isValue, Fin.reduceEq, ↓reduceIte,
        star_zero, star_one]
      norm_num
  have hGram1Eq :
      wl7GramMatrix witnessOffDiagMixing (1 : Matrix (Fin 3) (Fin 3) ℂ) =
        !![(3 : ℂ), starRingEnd ℂ zetaTwelve, 0;
           zetaTwelve, 2, 0;
           0, 0, 1] := by
    rw [wl7GramMatrix, wl7MixingRatio, Matrix.one_mul]
    have hZc : starRingEnd ℂ zetaTwelve * zetaTwelve = 1 := conj_mul_zetaTwelve
    have hS0 : starRingEnd ℂ 0 = 0 := map_zero (starRingEnd ℂ)
    have hS1 : starRingEnd ℂ 1 = 1 := map_one (starRingEnd ℂ)
    ext i j
    match i, j with
    | 0, 0 =>
      simp only [witnessOffDiagMixing, Matrix.mul_apply, Matrix.add_apply, Matrix.one_apply,
        Matrix.conjTranspose_apply, Matrix.of_apply, Matrix.cons_val_zero, Matrix.cons_val_one,
        Matrix.cons_val_two, Matrix.head_cons, Matrix.tail_cons, Fin.sum_univ_three, Fin.isValue,
        ↓reduceIte, Complex.star_def, hS0, hS1]
      linear_combination hZc
    | 0, 1 | 0, 2 | 1, 0 | 1, 1 | 1, 2 | 2, 0 | 2, 1 | 2, 2 =>
      simp only [witnessOffDiagMixing, Matrix.mul_apply, Matrix.add_apply, Matrix.one_apply,
        Matrix.conjTranspose_apply, Matrix.of_apply, Matrix.cons_val_zero, Matrix.cons_val_one,
        Matrix.cons_val_two, Matrix.head_cons, Matrix.tail_cons, Fin.sum_univ_three, Fin.isValue,
        Fin.reduceEq, ↓reduceIte, Complex.star_def, hS0, hS1]
      ring
  have hGram1 :
      wl7GramMatrix witnessOffDiagMixing (1 : Matrix (Fin 3) (Fin 3) ℂ) * witnessOffDiagGramInv = 1 := by
    rw [hGram1Eq]
    have hZ : zetaTwelve * starRingEnd ℂ zetaTwelve = 1 := zetaTwelve_mul_conj
    have hZc : starRingEnd ℂ zetaTwelve * zetaTwelve = 1 := conj_mul_zetaTwelve
    ext i j
    match i, j with
    | 0, 0 =>
      simp only [witnessOffDiagGramInv, Matrix.mul_apply, Matrix.one_apply, Matrix.of_apply,
        Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two, Matrix.head_cons,
        Matrix.tail_cons, Fin.sum_univ_three, Fin.isValue, ↓reduceIte, Complex.star_def]
      linear_combination -(1 / 5 : ℂ) * hZc
    | 1, 1 =>
      simp only [witnessOffDiagGramInv, Matrix.mul_apply, Matrix.one_apply, Matrix.of_apply,
        Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two, Matrix.head_cons,
        Matrix.tail_cons, Fin.sum_univ_three, Fin.isValue, ↓reduceIte, Complex.star_def]
      linear_combination -(1 / 5 : ℂ) * hZ
    | 0, 1 | 0, 2 | 1, 0 | 1, 2 | 2, 0 | 2, 1 | 2, 2 =>
      simp only [witnessOffDiagGramInv, Matrix.mul_apply, Matrix.one_apply, Matrix.of_apply,
        Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two, Matrix.head_cons,
        Matrix.tail_cons, Fin.sum_univ_three, Fin.isValue, Fin.reduceEq, ↓reduceIte,
        Complex.star_def]
      ring
  have hPlaq0 :
      quarticHermitianPlaquette witnessUpHermitian
        (witnessDownYukawa * witnessDiagonalGramInv * witnessDownYukawaᴴ) = (1 / 2 : ℂ) := by
    unfold quarticHermitianPlaquette
    simp only [witnessUpHermitian, witnessDownYukawa, witnessDiagonalGramInv,
      Matrix.mul_apply, Matrix.conjTranspose_apply, Matrix.of_apply,
      Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two,
      Matrix.head_cons, Matrix.tail_cons, Fin.sum_univ_three, Fin.isValue,
      Complex.star_def, map_zero, map_one]
    norm_num
  have hPlaq1 :
      quarticHermitianPlaquette witnessUpHermitian
        (witnessDownYukawa * witnessOffDiagGramInv * witnessDownYukawaᴴ) =
        (2 / 5 : ℂ) - zetaTwelve / 5 := by
    unfold quarticHermitianPlaquette
    simp only [witnessUpHermitian, witnessDownYukawa, witnessOffDiagGramInv,
      Matrix.mul_apply, Matrix.conjTranspose_apply, Matrix.of_apply,
      Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two,
      Matrix.head_cons, Matrix.tail_cons, Fin.sum_univ_three, Fin.isValue,
      Complex.star_def, map_zero, map_one]
    ring
  have hIm0 :
      (quarticHermitianPlaquette witnessUpHermitian
        (witnessDownYukawa * witnessDiagonalGramInv * witnessDownYukawaᴴ)).im = 0 := by
    rw [hPlaq0]
    norm_num
  have hIm1 :
      (quarticHermitianPlaquette witnessUpHermitian
        (witnessDownYukawa * witnessOffDiagGramInv * witnessDownYukawaᴴ)).im = -(1 / 10 : ℝ) := by
    rw [hPlaq1]
    simp only [Complex.sub_im, Complex.div_ofNat_im, zetaTwelve]
    norm_num
  have hIm1Ne :
      (quarticHermitianPlaquette witnessUpHermitian
        (witnessDownYukawa * witnessOffDiagGramInv * witnessDownYukawaᴴ)).im ≠ 0 := by
    rw [hIm1]
    norm_num
  have hArg0 :
      Complex.arg (quarticHermitianPlaquette witnessUpHermitian
        (witnessDownYukawa * witnessDiagonalGramInv * witnessDownYukawaᴴ)) = 0 := by
    rw [hPlaq0]
    have hCast : (1 / 2 : ℂ) = (((1 / 2 : ℝ) : ℂ)) := by norm_num
    rw [hCast]
    exact Complex.arg_ofReal_of_nonneg (by norm_num)
  have hArg1Ne :
      Complex.arg (quarticHermitianPlaquette witnessUpHermitian
        (witnessDownYukawa * witnessOffDiagGramInv * witnessDownYukawaᴴ)) ≠ 0 := by
    intro hArgZero
    have hImZero :
        (quarticHermitianPlaquette witnessUpHermitian
          (witnessDownYukawa * witnessOffDiagGramInv * witnessDownYukawaᴴ)).im = 0 :=
      (Complex.arg_eq_zero_iff.mp hArgZero).2
    exact hIm1Ne hImZero
  exact ⟨hUpHerm, hUpDet, hUpPosDef, hGram0, hGram1, hIm0, hIm1, hIm1Ne, hArg0, hArg1Ne⟩

private lemma star_dot_self_re {n : ℕ} (v : Fin n → ℂ) :
    (star v ⬝ᵥ v).re = ∑ i : Fin n, Complex.normSq (v i) := by
  unfold dotProduct
  rw [Complex.re_sum]
  refine Finset.sum_congr rfl ?_
  intro i _
  have hProd : star (v i) * v i = (Complex.normSq (v i) : ℂ) := by
    rw [mul_comm, Complex.star_def, Complex.mul_conj]
  rw [Pi.star_apply, hProd, Complex.ofReal_re]

private lemma star_mulVec_eq_vecMul_conjTranspose {n : ℕ}
    (A : Matrix (Fin n) (Fin n) ℂ) (v : Fin n → ℂ) :
    star (A.mulVec v) = star v ᵥ* Aᴴ := by
  ext i
  simp only [Pi.star_apply, Matrix.mulVec, Matrix.vecMul, dotProduct,
    Matrix.conjTranspose_apply, star_sum, star_mul']
  refine Finset.sum_congr rfl ?_
  intro j _
  ring

private lemma wl7_dirac_kernel_gram_unitary_and_positivity {n : ℕ}
    (mixingMatrix vectorMass vectorMassInv chiralBlock : Matrix (Fin n) (Fin n) ℂ)
    (hInv : vectorMass * vectorMassInv = 1) :
    let gram := wl7GramMatrix mixingMatrix vectorMassInv
    let partner := wl7PartnerBlock mixingMatrix vectorMassInv chiralBlock
    (mixingMatrix * chiralBlock + vectorMass * partner = 0) ∧
    (chiralBlockᴴ * gram * chiralBlock = 1 →
      chiralBlockᴴ * chiralBlock + partnerᴴ * partner = 1 ∧
      (chiralBlock * chiralBlockᴴ) * gram = 1 ∧
      gram * (chiralBlock * chiralBlockᴴ) = 1 ∧
      (∀ (unitaryRight yukawaMatrix : Matrix (Fin n) (Fin n) ℂ),
        unitaryRightᴴ * unitaryRight = 1 →
        mixingMatrix * (chiralBlock * unitaryRight) +
            vectorMass * (partner * unitaryRight) = 0 ∧
        (chiralBlock * unitaryRight)ᴴ * (chiralBlock * unitaryRight) +
            (partner * unitaryRight)ᴴ * (partner * unitaryRight) = 1 ∧
        (yukawaMatrix * (chiralBlock * unitaryRight)) *
            (yukawaMatrix * (chiralBlock * unitaryRight))ᴴ =
          (yukawaMatrix * chiralBlock) * (yukawaMatrix * chiralBlock)ᴴ)) ∧
    (∀ v : Fin n → ℂ,
      (∑ i : Fin n, Complex.normSq (v i)) ≤ (star v ⬝ᵥ gram.mulVec v).re ∧
      (v ≠ 0 → 0 < (star v ⬝ᵥ gram.mulVec v).re)) := by
  intro gram partner
  have hKernel : mixingMatrix * chiralBlock + vectorMass * partner = 0 := by
    change mixingMatrix * chiralBlock +
      vectorMass * -(vectorMassInv * mixingMatrix * chiralBlock) = 0
    rw [Matrix.mul_neg, ← Matrix.mul_assoc, ← Matrix.mul_assoc, hInv, Matrix.one_mul,
      add_neg_cancel]
  refine ⟨hKernel, ?_, ?_⟩
  · intro hGram
    have hPartnerProd :
        partnerᴴ * partner =
          chiralBlockᴴ * ((wl7MixingRatio mixingMatrix vectorMassInv)ᴴ *
            wl7MixingRatio mixingMatrix vectorMassInv) * chiralBlock := by
      change (-(wl7MixingRatio mixingMatrix vectorMassInv * chiralBlock))ᴴ *
          (-(wl7MixingRatio mixingMatrix vectorMassInv * chiralBlock)) = _
      rw [Matrix.conjTranspose_neg, Matrix.neg_mul, Matrix.mul_neg, neg_neg,
        Matrix.conjTranspose_mul]
      simp only [Matrix.mul_assoc]
    have hOrthonorm : chiralBlockᴴ * chiralBlock + partnerᴴ * partner = 1 := by
      rw [hPartnerProd]
      have hExpand :
          chiralBlockᴴ * gram * chiralBlock =
            chiralBlockᴴ * chiralBlock +
              chiralBlockᴴ * ((wl7MixingRatio mixingMatrix vectorMassInv)ᴴ *
                wl7MixingRatio mixingMatrix vectorMassInv) * chiralBlock := by
        change chiralBlockᴴ * (1 + (wl7MixingRatio mixingMatrix vectorMassInv)ᴴ *
            wl7MixingRatio mixingMatrix vectorMassInv) * chiralBlock = _
        rw [Matrix.mul_add, Matrix.mul_one, Matrix.add_mul]
      rw [← hExpand]
      exact hGram
    have hRightInv : (chiralBlock * chiralBlockᴴ) * gram = 1 := by
      have hComm : chiralBlock * (chiralBlockᴴ * gram) = 1 :=
        mul_eq_one_comm.mp hGram
      simpa only [Matrix.mul_assoc] using hComm
    have hLeftInv : gram * (chiralBlock * chiralBlockᴴ) = 1 :=
      mul_eq_one_comm.mp hRightInv
    refine ⟨hOrthonorm, hRightInv, hLeftInv, ?_⟩
    intro unitaryRight yukawaMatrix hUnitary
    have hUnitaryRight : unitaryRight * unitaryRightᴴ = 1 :=
      mul_eq_one_comm.mp hUnitary
    refine ⟨?_, ?_, ?_⟩
    · calc
        mixingMatrix * (chiralBlock * unitaryRight) +
            vectorMass * (partner * unitaryRight)
            = (mixingMatrix * chiralBlock + vectorMass * partner) * unitaryRight := by
                rw [Matrix.add_mul, Matrix.mul_assoc, Matrix.mul_assoc]
        _ = 0 * unitaryRight := by rw [hKernel]
        _ = 0 := Matrix.zero_mul unitaryRight
    · calc
        (chiralBlock * unitaryRight)ᴴ * (chiralBlock * unitaryRight) +
            (partner * unitaryRight)ᴴ * (partner * unitaryRight)
            = unitaryRightᴴ * (chiralBlockᴴ * chiralBlock + partnerᴴ * partner) *
                unitaryRight := by
                  rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_mul, Matrix.mul_add,
                    Matrix.add_mul]
                  simp only [Matrix.mul_assoc]
        _ = unitaryRightᴴ * 1 * unitaryRight := by rw [hOrthonorm]
        _ = unitaryRightᴴ * unitaryRight := by rw [Matrix.mul_one]
        _ = 1 := hUnitary
    · calc
        (yukawaMatrix * (chiralBlock * unitaryRight)) *
            (yukawaMatrix * (chiralBlock * unitaryRight))ᴴ
            = yukawaMatrix * chiralBlock * (unitaryRight * unitaryRightᴴ) *
                chiralBlockᴴ * yukawaMatrixᴴ := by
                  rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_mul]
                  simp only [Matrix.mul_assoc]
        _ = yukawaMatrix * chiralBlock * 1 * chiralBlockᴴ * yukawaMatrixᴴ := by
              rw [hUnitaryRight]
        _ = (yukawaMatrix * chiralBlock) * (yukawaMatrix * chiralBlock)ᴴ := by
              rw [Matrix.mul_one, Matrix.conjTranspose_mul]
              simp only [Matrix.mul_assoc]
  · intro v
    let A := wl7MixingRatio mixingMatrix vectorMassInv
    have hMul : gram.mulVec v = v + Aᴴ.mulVec (A.mulVec v) := by
      change (1 + Aᴴ * A).mulVec v = _
      rw [Matrix.add_mulVec, Matrix.one_mulVec, Matrix.mulVec_mulVec]
    have hQuad :
        star v ⬝ᵥ gram.mulVec v =
          (star v ⬝ᵥ v) + (star (A.mulVec v) ⬝ᵥ A.mulVec v) := by
      rw [hMul, dotProduct_add, Matrix.dotProduct_mulVec, ← star_mulVec_eq_vecMul_conjTranspose]
    have hRe :
        (star v ⬝ᵥ gram.mulVec v).re =
          (∑ i : Fin n, Complex.normSq (v i)) +
            (∑ i : Fin n, Complex.normSq (A.mulVec v i)) := by
      rw [hQuad, Complex.add_re, star_dot_self_re, star_dot_self_re]
    have hExtraNonneg : 0 ≤ ∑ i : Fin n, Complex.normSq (A.mulVec v i) := by
      refine Finset.sum_nonneg ?_
      intro i _
      exact Complex.normSq_nonneg (A.mulVec v i)
    have hLower : (∑ i : Fin n, Complex.normSq (v i)) ≤ (star v ⬝ᵥ gram.mulVec v).re := by
      linarith
    refine ⟨hLower, ?_⟩
    intro hvNe
    have hExists : ∃ i0 : Fin n, v i0 ≠ 0 := by
      by_contra hAll
      apply hvNe
      ext i
      by_contra hi
      exact hAll ⟨i, hi⟩
    rcases hExists with ⟨i0, hi0⟩
    have hTermPos : 0 < Complex.normSq (v i0) := Complex.normSq_pos.mpr hi0
    have hSumGe : Complex.normSq (v i0) ≤ ∑ i : Fin n, Complex.normSq (v i) :=
      Finset.single_le_sum (fun i _ => Complex.normSq_nonneg (v i)) (Finset.mem_univ i0)
    linarith

/-- Headline Theorem 1: Positive diagonal `Q`-profile plaquette phase invariance, explicit
    exact-order-12 primitive twelfth root `E_{21}` WL7 phase-breaking witness (with positive-definite
    `det H_u = 4` and nonzero plaquette argument shift), and exact `6 × 3` Dirac zero-mode
    kernel, polar Gram inverse, right-`U(n)` basis invariance, and strict Gram positivity. -/
theorem wl7_chiral_projection_and_plaquette_phase_theorem :
    (∀ (upHermitian downHermitian : Matrix (Fin 3) (Fin 3) ℂ) (profile : Fin 3 → ℝ),
      (∀ i : Fin 3, 0 < profile i) →
      0 < (profile 0 * profile 1 ^ 2 * profile 2) ^ 2 ∧
      quarticHermitianPlaquette
          (diagonalProfileRescale profile upHermitian)
          (diagonalProfileRescale profile downHermitian) =
        (((profile 0 * profile 1 ^ 2 * profile 2) ^ 2 : ℝ) : ℂ) *
          quarticHermitianPlaquette upHermitian downHermitian ∧
      Complex.arg
          (quarticHermitianPlaquette
            (diagonalProfileRescale profile upHermitian)
            (diagonalProfileRescale profile downHermitian)) =
        Complex.arg (quarticHermitianPlaquette upHermitian downHermitian)) ∧
    (zetaTwelve ^ 12 = 1 ∧ 0 < zetaTwelve.im ∧
      (∀ k : ℕ, 0 < k → k < 12 → zetaTwelve ^ k ≠ 1) ∧
      witnessUpHermitianᴴ = witnessUpHermitian ∧
      witnessUpHermitian.det = 4 ∧
      (∀ v : Fin 3 → ℂ, v ≠ 0 → 0 < (star v ⬝ᵥ witnessUpHermitian.mulVec v).re) ∧
      wl7GramMatrix witnessDiagonalMixing (1 : Matrix (Fin 3) (Fin 3) ℂ) *
          witnessDiagonalGramInv = 1 ∧
      wl7GramMatrix witnessOffDiagMixing (1 : Matrix (Fin 3) (Fin 3) ℂ) *
          witnessOffDiagGramInv = 1 ∧
      (quarticHermitianPlaquette witnessUpHermitian
        (witnessDownYukawa * witnessDiagonalGramInv * witnessDownYukawaᴴ)).im = 0 ∧
      (quarticHermitianPlaquette witnessUpHermitian
        (witnessDownYukawa * witnessOffDiagGramInv * witnessDownYukawaᴴ)).im = -(1 / 10 : ℝ) ∧
      (quarticHermitianPlaquette witnessUpHermitian
        (witnessDownYukawa * witnessOffDiagGramInv * witnessDownYukawaᴴ)).im ≠ 0 ∧
      Complex.arg (quarticHermitianPlaquette witnessUpHermitian
        (witnessDownYukawa * witnessDiagonalGramInv * witnessDownYukawaᴴ)) = 0 ∧
      Complex.arg (quarticHermitianPlaquette witnessUpHermitian
        (witnessDownYukawa * witnessOffDiagGramInv * witnessDownYukawaᴴ)) ≠ 0) ∧
    (∀ (n : ℕ) (mixingMatrix vectorMass vectorMassInv chiralBlock : Matrix (Fin n) (Fin n) ℂ),
      vectorMass * vectorMassInv = 1 →
      let gram := wl7GramMatrix mixingMatrix vectorMassInv
      let partner := wl7PartnerBlock mixingMatrix vectorMassInv chiralBlock
      (mixingMatrix * chiralBlock + vectorMass * partner = 0) ∧
      (chiralBlockᴴ * gram * chiralBlock = 1 →
        chiralBlockᴴ * chiralBlock + partnerᴴ * partner = 1 ∧
        (chiralBlock * chiralBlockᴴ) * gram = 1 ∧
        gram * (chiralBlock * chiralBlockᴴ) = 1 ∧
        (∀ (unitaryRight yukawaMatrix : Matrix (Fin n) (Fin n) ℂ),
          unitaryRightᴴ * unitaryRight = 1 →
          mixingMatrix * (chiralBlock * unitaryRight) +
              vectorMass * (partner * unitaryRight) = 0 ∧
          (chiralBlock * unitaryRight)ᴴ * (chiralBlock * unitaryRight) +
              (partner * unitaryRight)ᴴ * (partner * unitaryRight) = 1 ∧
          (yukawaMatrix * (chiralBlock * unitaryRight)) *
              (yukawaMatrix * (chiralBlock * unitaryRight))ᴴ =
            (yukawaMatrix * chiralBlock) * (yukawaMatrix * chiralBlock)ᴴ)) ∧
      (∀ v : Fin n → ℂ,
        (∑ i : Fin n, Complex.normSq (v i)) ≤ (star v ⬝ᵥ gram.mulVec v).re ∧
        (v ≠ 0 → 0 < (star v ⬝ᵥ gram.mulVec v).re))) := by
  refine ⟨?_, ?_, ?_⟩
  · intro upHermitian downHermitian profile hPos
    exact diagonalProfileRescale_plaquette upHermitian downHermitian profile hPos
  · obtain ⟨hZ12, hImPos, hPrim⟩ := zetaTwelve_pow_twelve_primitive
    obtain ⟨hHerm, hDet, hPosDef, hG0, hG1, hIm0, hIm1, hImNe, hArg0, hArg1Ne⟩ :=
      witness_e21_breaks_plaquette_invariance
    exact ⟨hZ12, hImPos, hPrim, hHerm, hDet, hPosDef, hG0, hG1, hIm0, hIm1, hImNe, hArg0, hArg1Ne⟩
  · intro n mixingMatrix vectorMass vectorMassInv chiralBlock hInv
    exact wl7_dirac_kernel_gram_unitary_and_positivity
      mixingMatrix vectorMass vectorMassInv chiralBlock hInv

/-! ## Section 2: Custodial `MCHM_5` Double-Tuning Cancellation and LHC Run-3 Naturalness Floors -/

/-- Custodial `P_LR` diagonal involution `diag(-1, -1, 1, 1, 1)` in `SO(5)`. -/
def custodialPLRMatrix : Matrix (Fin 5) (Fin 5) ℝ :=
  Matrix.diagonal ![(-1 : ℝ), -1, 1, 1, 1]

/-- Tree-level weak coupling shift proportional to custodial `P_LR`-odd isospin asymmetry
    `δg_L = α (T_{L3} - T_{R3})`. -/
def custodialWeakCouplingShift (couplingScale leftIsospinThird rightIsospinThird : ℝ) : ℝ :=
  couplingScale * (leftIsospinThird - rightIsospinThird)

private lemma mchm5_double_tuning_opposite_vs_same_sign (massOne massFour : ℝ) :
    (massOne ^ 2 - massFour ^ 2 = (massOne - massFour) * (massOne + massFour)) ∧
    (massOne < 0 → 0 < massFour →
      |massOne + massFour| < |massOne - massFour| ∧
      |massOne ^ 2 - massFour ^ 2| < (massOne - massFour) ^ 2) ∧
    (0 < massOne → 0 < massFour → massOne ≠ massFour →
      |massOne - massFour| < |massOne + massFour| ∧
      (massOne - massFour) ^ 2 < |massOne ^ 2 - massFour ^ 2|) := by
  have hFactor : massOne ^ 2 - massFour ^ 2 = (massOne - massFour) * (massOne + massFour) := by
    ring
  refine ⟨hFactor, ?_, ?_⟩
  · intro hNeg hPos
    have hDiffNeg : massOne - massFour < 0 := by linarith
    have hAbsDiff : |massOne - massFour| = massFour - massOne := by
      rw [abs_of_neg hDiffNeg]
      ring
    have hAbsLt : |massOne + massFour| < |massOne - massFour| := by
      rw [hAbsDiff, abs_lt]
      constructor <;> linarith
    have hDiffAbsPos : 0 < |massOne - massFour| := by
      rw [hAbsDiff]
      linarith
    have hProdLt : |massOne ^ 2 - massFour ^ 2| < (massOne - massFour) ^ 2 := by
      rw [hFactor, abs_mul]
      calc
        |massOne - massFour| * |massOne + massFour|
            < |massOne - massFour| * |massOne - massFour| :=
              mul_lt_mul_of_pos_left hAbsLt hDiffAbsPos
        _ = (massOne - massFour) ^ 2 := by
              rw [← sq, sq_abs]
    exact ⟨hAbsLt, hProdLt⟩
  · intro hPos1 hPos4 hNe
    have hSumPos : 0 < massOne + massFour := by linarith
    have hAbsSum : |massOne + massFour| = massOne + massFour := abs_of_pos hSumPos
    have hAbsLt : |massOne - massFour| < |massOne + massFour| := by
      rw [hAbsSum, abs_lt]
      constructor <;> linarith
    have hDiffAbsPos : 0 < |massOne - massFour| := abs_pos.mpr (sub_ne_zero.mpr hNe)
    have hProdLt : (massOne - massFour) ^ 2 < |massOne ^ 2 - massFour ^ 2| := by
      rw [hFactor, abs_mul]
      calc
        (massOne - massFour) ^ 2
            = |massOne - massFour| * |massOne - massFour| := by
                rw [← sq, sq_abs]
        _ < |massOne - massFour| * |massOne + massFour| :=
              mul_lt_mul_of_pos_left hAbsLt hDiffAbsPos
    exact ⟨hAbsLt, hProdLt⟩

private lemma lhc_run3_kappa_v_misalignment_floor (xi : ℝ)
    (hPos : 0 < xi) (hLtOne : xi < 1) (hKappaV : (96 : ℝ) / 100 ≤ Real.sqrt (1 - xi)) :
    xi ≤ (49 : ℝ) / 625 ∧ (625 : ℝ) / 49 ≤ 1 / xi := by
  have hNonneg : 0 ≤ 1 - xi := by linarith
  have hSq : ((96 : ℝ) / 100) ^ 2 ≤ (Real.sqrt (1 - xi)) ^ 2 := by
    nlinarith [Real.sqrt_nonneg (1 - xi)]
  rw [Real.sq_sqrt hNonneg] at hSq
  have hXiLe : xi ≤ (49 : ℝ) / 625 := by linarith
  have hInvGe : (625 : ℝ) / 49 ≤ 1 / xi := by
    rw [div_le_div_iff₀ (by norm_num : (0 : ℝ) < 49) hPos]
    linarith
  exact ⟨hXiLe, hInvGe⟩

private lemma lhc_run3_kappa_t_misalignment_floor (xi : ℝ)
    (hPos : 0 < xi) (hLtHalf : xi < 1 / 2)
    (hKappaT : (9 : ℝ) / 10 ≤ (1 - 2 * xi) / Real.sqrt (1 - xi)) :
    0 ≤ 400 * xi ^ 2 - 319 * xi + 19 ∧
    xi < (13 : ℝ) / 200 ∧
    (200 : ℝ) / 13 < 1 / xi := by
  have hOneSubPos : 0 < 1 - xi := by linarith
  have hSqrtPos : 0 < Real.sqrt (1 - xi) := Real.sqrt_pos.mpr hOneSubPos
  have hClear : (9 : ℝ) / 10 * Real.sqrt (1 - xi) ≤ 1 - 2 * xi :=
    (le_div_iff₀ hSqrtPos).mp hKappaT
  have hSq : ((9 : ℝ) / 10 * Real.sqrt (1 - xi)) ^ 2 ≤ (1 - 2 * xi) ^ 2 := by
    have hLhsNonneg : 0 ≤ (9 : ℝ) / 10 * Real.sqrt (1 - xi) := by positivity
    nlinarith
  have hSqSimp : ((9 : ℝ) / 10 * Real.sqrt (1 - xi)) ^ 2 = (81 : ℝ) / 100 * (1 - xi) := by
    rw [mul_pow, Real.sq_sqrt hOneSubPos.le]
    norm_num
  rw [hSqSimp] at hSq
  have hQuad : 0 ≤ 400 * xi ^ 2 - 319 * xi + 19 := by linarith
  have hXiLt : xi < (13 : ℝ) / 200 := by
    by_contra hGe
    push Not at hGe
    have hNegPoly :
        400 * xi ^ 2 - 319 * xi + 19 =
          -400 * (xi - 13 / 200) * (1 / 2 - xi) - 93 * (xi - 13 / 200) - 9 / 200 := by
      ring
    have hTermNonneg : 0 ≤ (xi - 13 / 200) * (1 / 2 - xi) := by nlinarith
    linarith
  have hInvGt : (200 : ℝ) / 13 < 1 / xi := by
    rw [div_lt_div_iff₀ (by norm_num : (0 : ℝ) < 13) hPos]
    linarith
  exact ⟨hQuad, hXiLt, hInvGt⟩

private lemma custodialPLR_so5_and_zbb_protection :
    custodialPLRMatrix * custodialPLRMatrix = 1 ∧
    custodialPLRMatrixᵀ * custodialPLRMatrix = 1 ∧
    custodialPLRMatrix.det = 1 ∧
    custodialPLRMatrix ≠ 1 ∧
    (∀ couplingScale leftIsospinThird rightIsospinThird : ℝ,
      leftIsospinThird = rightIsospinThird →
      custodialWeakCouplingShift couplingScale leftIsospinThird rightIsospinThird = 0) ∧
    (∀ couplingScale : ℝ,
      custodialWeakCouplingShift couplingScale (-(1 / 2 : ℝ)) (-(1 / 2 : ℝ)) = 0) := by
  have hSq : custodialPLRMatrix * custodialPLRMatrix = 1 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [custodialPLRMatrix, Matrix.mul_apply, Matrix.diagonal_apply]
  have hTrans : custodialPLRMatrixᵀ = custodialPLRMatrix := by
    simp [custodialPLRMatrix]
  have hOrth : custodialPLRMatrixᵀ * custodialPLRMatrix = 1 := by
    rw [hTrans, hSq]
  have hDet : custodialPLRMatrix.det = 1 := by
    rw [custodialPLRMatrix, Matrix.det_diagonal, Fin.prod_univ_five]
    norm_num
  have hNeOne : custodialPLRMatrix ≠ 1 := by
    intro hEq
    have h00 := congrArg (fun M : Matrix (Fin 5) (Fin 5) ℝ => M 0 0) hEq
    simp only [custodialPLRMatrix, Matrix.diagonal_apply_eq, Matrix.one_apply_eq,
      Matrix.cons_val_zero] at h00
    linarith
  refine ⟨hSq, hOrth, hDet, hNeOne, ?_, ?_⟩
  · intro couplingScale leftIsospinThird rightIsospinThird hEq
    simp [custodialWeakCouplingShift, hEq]
  · intro couplingScale
    simp [custodialWeakCouplingShift]

/-- Headline Theorem 2: Opposite-sign `MCHM_5` double-tuning suppression versus same-sign
    amplification, exact LHC Run-3 `κ_V` and `κ_t` misalignment ceilings and naturalness floors,
    and exact `SO(5)` custodial `P_LR` involution with tree-level `Z → b_L b̄_L` protection. -/
theorem custodial_mchm5_double_tuning_cancellation_and_run3_floor_theorem :
    (∀ massOne massFour : ℝ,
      (massOne ^ 2 - massFour ^ 2 = (massOne - massFour) * (massOne + massFour)) ∧
      (massOne < 0 → 0 < massFour →
        |massOne + massFour| < |massOne - massFour| ∧
        |massOne ^ 2 - massFour ^ 2| < (massOne - massFour) ^ 2) ∧
      (0 < massOne → 0 < massFour → massOne ≠ massFour →
        |massOne - massFour| < |massOne + massFour| ∧
        (massOne - massFour) ^ 2 < |massOne ^ 2 - massFour ^ 2|)) ∧
    (∀ xi : ℝ, 0 < xi → xi < 1 → (96 : ℝ) / 100 ≤ Real.sqrt (1 - xi) →
      xi ≤ (49 : ℝ) / 625 ∧ (625 : ℝ) / 49 ≤ 1 / xi) ∧
    (∀ xi : ℝ, 0 < xi → xi < 1 / 2 →
      (9 : ℝ) / 10 ≤ (1 - 2 * xi) / Real.sqrt (1 - xi) →
      0 ≤ 400 * xi ^ 2 - 319 * xi + 19 ∧
      xi < (13 : ℝ) / 200 ∧
      (200 : ℝ) / 13 < 1 / xi ∧
      (13 : ℝ) / 200 < (49 : ℝ) / 625) ∧
    (custodialPLRMatrix * custodialPLRMatrix = 1 ∧
      custodialPLRMatrixᵀ * custodialPLRMatrix = 1 ∧
      custodialPLRMatrix.det = 1 ∧
      custodialPLRMatrix ≠ 1 ∧
      (∀ couplingScale leftIsospinThird rightIsospinThird : ℝ,
        leftIsospinThird = rightIsospinThird →
        custodialWeakCouplingShift couplingScale leftIsospinThird rightIsospinThird = 0) ∧
      (∀ couplingScale : ℝ,
        custodialWeakCouplingShift couplingScale (-(1 / 2 : ℝ)) (-(1 / 2 : ℝ)) = 0)) := by
  refine ⟨?_, ?_, ?_, custodialPLR_so5_and_zbb_protection⟩
  · intro massOne massFour
    exact mchm5_double_tuning_opposite_vs_same_sign massOne massFour
  · intro xi hPos hLtOne hKappaV
    exact lhc_run3_kappa_v_misalignment_floor xi hPos hLtOne hKappaV
  · intro xi hPos hLtHalf hKappaT
    obtain ⟨hQuad, hLt, hInvGt⟩ := lhc_run3_kappa_t_misalignment_floor xi hPos hLtHalf hKappaT
    exact ⟨hQuad, hLt, hInvGt, by norm_num⟩

/-! ## Section 3: KNP Unimodular Alignment Harmonic Hilltop Breakdown and Non-Phantom Wall -/

/-- Two-axion KNP charge matrix `Q = [[a, b], [c, d]]`. -/
def knpChargeMatrix (a b c d : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  !![a, b; c, d]

/-- Explicit inverse `Q⁻¹ = (1 / det Q) [[d, -b], [-c, a]]`. -/
def knpInverseMatrix (a b c d : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  let detQ := a * d - b * c
  !![d / detQ, -b / detQ; -c / detQ, a / detQ]

/-- Explicit inverse transpose `Q⁻ᵀ = (1 / det Q) [[d, -c], [-b, a]]`. -/
def knpInverseTransposeMatrix (a b c d : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  let detQ := a * d - b * c
  !![d / detQ, -c / detQ; -b / detQ, a / detQ]

/-- Consecutive Fibonacci KNP integer charge matrix
    `Q_n = [[F_{n+1}, F_n], [F_{n+2}, F_{n+1}]]`. -/
def fibonacciKNPMatrix (n : ℕ) : Matrix (Fin 2) (Fin 2) ℤ :=
  !![(Nat.fib (n + 1) : ℤ), (Nat.fib n : ℤ);
     (Nat.fib (n + 2) : ℤ), (Nat.fib (n + 1) : ℤ)]

/-- Two-harmonic multi-instanton cosine potential
    `V_harm(θ) = Λ₁ (1 - cos θ) + Λ₂ (1 - cos (N θ - N π))`. -/
def harmonicHilltopPotential (scaleOne scaleTwo : ℝ) (harmonic : ℕ) (theta : ℝ) : ℝ :=
  scaleOne * (1 - Real.cos theta) +
    scaleTwo * (1 - Real.cos ((harmonic : ℝ) * theta - (harmonic : ℝ) * Real.pi))

/-- Exact first derivative `V_harm'(θ) = Λ₁ sin θ + N Λ₂ sin (N θ - N π)`. -/
def harmonicHilltopPotentialDeriv (scaleOne scaleTwo : ℝ) (harmonic : ℕ) (theta : ℝ) : ℝ :=
  scaleOne * Real.sin theta +
    (harmonic : ℝ) * scaleTwo * Real.sin ((harmonic : ℝ) * theta - (harmonic : ℝ) * Real.pi)

/-- Exact second derivative `V_harm''(θ) = Λ₁ cos θ + N² Λ₂ cos (N θ - N π)`. -/
def harmonicHilltopPotentialSecondDeriv (scaleOne scaleTwo : ℝ) (harmonic : ℕ) (theta : ℝ) : ℝ :=
  scaleOne * Real.cos theta +
    (harmonic : ℝ) ^ 2 * scaleTwo *
      Real.cos ((harmonic : ℝ) * theta - (harmonic : ℝ) * Real.pi)

/-- Canonical scalar-field equation of state `w = (K - V) / (K + V)`. -/
def canonicalEquationOfState (kineticEnergy potentialEnergy : ℝ) : ℝ :=
  (kineticEnergy - potentialEnergy) / (kineticEnergy + potentialEnergy)

/-- Chevallier-Polarski-Linder dark-energy equation of state `w(a) = w₀ + w_a (1 - a)`. -/
def cplEquationOfState (wZero wSlope scaleFactor : ℝ) : ℝ :=
  wZero + wSlope * (1 - scaleFactor)

private lemma knp_inverse_transpose_and_light_direction (a b c d : ℝ)
    (hDet : a * d - b * c ≠ 0) :
    (knpChargeMatrix a b c d)ᵀ * knpInverseTransposeMatrix a b c d = 1 ∧
    knpChargeMatrix a b c d * knpInverseMatrix a b c d = 1 ∧
    (knpInverseMatrix a b c d)ᵀ = knpInverseTransposeMatrix a b c d ∧
    (knpChargeMatrix a b c d).mulVec (fun i => knpInverseMatrix a b c d i 1) = ![0, 1] ∧
    (knpInverseMatrix a b c d 0 1) ^ 2 + (knpInverseMatrix a b c d 1 1) ^ 2 =
      (a ^ 2 + b ^ 2) / (a * d - b * c) ^ 2 ∧
    (knpInverseTransposeMatrix a b c d 1 0) ^ 2 +
        (knpInverseTransposeMatrix a b c d 1 1) ^ 2 =
      (a ^ 2 + b ^ 2) / (a * d - b * c) ^ 2 := by
  have hQtr : (knpChargeMatrix a b c d)ᵀ * knpInverseTransposeMatrix a b c d = 1 := by
    ext i j
    revert i j
    rw [Fin.forall_fin_two]
    refine ⟨?_, ?_⟩ <;> rw [Fin.forall_fin_two] <;> refine ⟨?_, ?_⟩
    · simp only [knpChargeMatrix, knpInverseTransposeMatrix, Matrix.mul_apply,
        Matrix.transpose_apply, Matrix.of_apply, Matrix.cons_val_zero, Matrix.cons_val_one,
        Matrix.one_apply, Fin.sum_univ_two, Fin.isValue, ↓reduceIte]
      have h : a * (d / (a * d - b * c)) + c * (-b / (a * d - b * c)) =
          (a * d - b * c) / (a * d - b * c) := by ring
      rw [h, div_self hDet]
    · simp only [knpChargeMatrix, knpInverseTransposeMatrix, Matrix.mul_apply,
        Matrix.transpose_apply, Matrix.of_apply, Matrix.cons_val_zero, Matrix.cons_val_one,
        Matrix.one_apply, Fin.sum_univ_two, Fin.isValue, Fin.reduceEq, ↓reduceIte]
      ring
    · simp only [knpChargeMatrix, knpInverseTransposeMatrix, Matrix.mul_apply,
        Matrix.transpose_apply, Matrix.of_apply, Matrix.cons_val_zero, Matrix.cons_val_one,
        Matrix.one_apply, Fin.sum_univ_two, Fin.isValue, Fin.reduceEq, ↓reduceIte]
      ring
    · simp only [knpChargeMatrix, knpInverseTransposeMatrix, Matrix.mul_apply,
        Matrix.transpose_apply, Matrix.of_apply, Matrix.cons_val_zero, Matrix.cons_val_one,
        Matrix.one_apply, Fin.sum_univ_two, Fin.isValue, ↓reduceIte]
      have h : b * (-c / (a * d - b * c)) + d * (a / (a * d - b * c)) =
          (a * d - b * c) / (a * d - b * c) := by ring
      rw [h, div_self hDet]
  have hQinv : knpChargeMatrix a b c d * knpInverseMatrix a b c d = 1 := by
    ext i j
    revert i j
    rw [Fin.forall_fin_two]
    refine ⟨?_, ?_⟩ <;> rw [Fin.forall_fin_two] <;> refine ⟨?_, ?_⟩
    · simp only [knpChargeMatrix, knpInverseMatrix, Matrix.mul_apply, Matrix.of_apply,
        Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.one_apply, Fin.sum_univ_two,
        Fin.isValue, ↓reduceIte]
      have h : a * (d / (a * d - b * c)) + b * (-c / (a * d - b * c)) =
          (a * d - b * c) / (a * d - b * c) := by ring
      rw [h, div_self hDet]
    · simp only [knpChargeMatrix, knpInverseMatrix, Matrix.mul_apply, Matrix.of_apply,
        Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.one_apply, Fin.sum_univ_two,
        Fin.isValue, Fin.reduceEq, ↓reduceIte]
      ring
    · simp only [knpChargeMatrix, knpInverseMatrix, Matrix.mul_apply, Matrix.of_apply,
        Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.one_apply, Fin.sum_univ_two,
        Fin.isValue, Fin.reduceEq, ↓reduceIte]
      ring
    · simp only [knpChargeMatrix, knpInverseMatrix, Matrix.mul_apply, Matrix.of_apply,
        Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.one_apply, Fin.sum_univ_two,
        Fin.isValue, ↓reduceIte]
      have h : c * (-b / (a * d - b * c)) + d * (a / (a * d - b * c)) =
          (a * d - b * c) / (a * d - b * c) := by ring
      rw [h, div_self hDet]
  have hTrans : (knpInverseMatrix a b c d)ᵀ = knpInverseTransposeMatrix a b c d := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [knpInverseMatrix, knpInverseTransposeMatrix]
  have hValley :
      (knpChargeMatrix a b c d).mulVec (fun i => knpInverseMatrix a b c d i 1) = ![0, 1] := by
    ext i
    revert i
    rw [Fin.forall_fin_two]
    refine ⟨?_, ?_⟩
    · simp only [knpChargeMatrix, knpInverseMatrix, Matrix.mulVec, dotProduct, Fin.sum_univ_two,
        Matrix.of_apply, Matrix.cons_val_zero, Matrix.cons_val_one, Fin.isValue]
      ring
    · simp only [knpChargeMatrix, knpInverseMatrix, Matrix.mulVec, dotProduct, Fin.sum_univ_two,
        Matrix.of_apply, Matrix.cons_val_zero, Matrix.cons_val_one, Fin.isValue]
      have h : c * (-b / (a * d - b * c)) + d * (a / (a * d - b * c)) =
          (a * d - b * c) / (a * d - b * c) := by ring
      rw [h, div_self hDet]
  have hNormCol :
      (knpInverseMatrix a b c d 0 1) ^ 2 + (knpInverseMatrix a b c d 1 1) ^ 2 =
        (a ^ 2 + b ^ 2) / (a * d - b * c) ^ 2 := by
    simp only [knpInverseMatrix, Matrix.of_apply, Matrix.cons_val_zero, Matrix.cons_val_one]
    field_simp [hDet]
    ring
  have hNormRow :
      (knpInverseTransposeMatrix a b c d 1 0) ^ 2 +
          (knpInverseTransposeMatrix a b c d 1 1) ^ 2 =
        (a ^ 2 + b ^ 2) / (a * d - b * c) ^ 2 := by
    simp only [knpInverseTransposeMatrix, Matrix.of_apply, Matrix.cons_val_zero,
      Matrix.cons_val_one]
    field_simp [hDet]
    ring
  exact ⟨hQtr, hQinv, hTrans, hValley, hNormCol, hNormRow⟩

private lemma cassini_fibonacci_identity (n : ℕ) :
    (Nat.fib (n + 2) : ℤ) * (Nat.fib n : ℤ) - (Nat.fib (n + 1) : ℤ) ^ 2 =
      (-1 : ℤ) ^ (n + 1) := by
  induction n with
  | zero =>
    norm_num [Nat.fib]
  | succ k ih =>
    have hFib3 : Nat.fib (k + 3) = Nat.fib (k + 1) + Nat.fib (k + 2) := Nat.fib_add_two
    have hFib2 : Nat.fib (k + 2) = Nat.fib k + Nat.fib (k + 1) := Nat.fib_add_two
    have hStep :
        (Nat.fib (k + 3) : ℤ) * (Nat.fib (k + 1) : ℤ) - (Nat.fib (k + 2) : ℤ) ^ 2 =
          -((Nat.fib (k + 2) : ℤ) * (Nat.fib k : ℤ) - (Nat.fib (k + 1) : ℤ) ^ 2) := by
      have h3 : (Nat.fib (k + 3) : ℤ) = (Nat.fib (k + 1) : ℤ) + (Nat.fib (k + 2) : ℤ) := by
        exact_mod_cast hFib3
      have h2 : (Nat.fib (k + 2) : ℤ) = (Nat.fib k : ℤ) + (Nat.fib (k + 1) : ℤ) := by
        exact_mod_cast hFib2
      calc
        (Nat.fib (k + 3) : ℤ) * (Nat.fib (k + 1) : ℤ) - (Nat.fib (k + 2) : ℤ) ^ 2
            = ((Nat.fib (k + 1) : ℤ) + (Nat.fib (k + 2) : ℤ)) * (Nat.fib (k + 1) : ℤ) -
                (Nat.fib (k + 2) : ℤ) * ((Nat.fib k : ℤ) + (Nat.fib (k + 1) : ℤ)) := by
                  rw [h3, sq, h2]
        _ = -((Nat.fib (k + 2) : ℤ) * (Nat.fib k : ℤ) - (Nat.fib (k + 1) : ℤ) ^ 2) := by
              ring
    rw [hStep, ih]
    ring

private lemma fibonacci_knp_det_unimodular (n : ℕ) :
    (fibonacciKNPMatrix n).det = (-1 : ℤ) ^ n ∧ |(fibonacciKNPMatrix n).det| = 1 := by
  have hDet :
      (fibonacciKNPMatrix n).det =
        (Nat.fib (n + 1) : ℤ) ^ 2 - (Nat.fib (n + 2) : ℤ) * (Nat.fib n : ℤ) := by
    rw [fibonacciKNPMatrix, Matrix.det_fin_two_of]
    ring
  have hEq : (fibonacciKNPMatrix n).det = (-1 : ℤ) ^ n := by
    rw [hDet]
    have hCas := cassini_fibonacci_identity n
    have hPow : (-1 : ℤ) ^ (n + 1) = -((-1 : ℤ) ^ n) := by ring
    linarith
  refine ⟨hEq, ?_⟩
  rw [hEq, abs_pow, abs_neg, abs_one, one_pow]

private lemma max_add_max_neg (t : ℝ) :
    max t 0 + max (-t) 0 = |t| := by
  rcases le_total 0 t with ht | ht
  · rw [max_eq_left ht, max_eq_right (by linarith), abs_of_nonneg ht, add_zero]
  · rw [max_eq_right ht, max_eq_left (by linarith), abs_of_nonpos ht, zero_add]

private lemma max_sub_max_neg (t : ℝ) :
    max t 0 - max (-t) 0 = t := by
  rcases le_total 0 t with ht | ht
  · rw [max_eq_left ht, max_eq_right (by linarith), sub_zero]
  · rw [max_eq_right ht, max_eq_left (by linarith)]
    ring

private lemma spectator_convex_hull_wgc (x y : ℝ) (hDisk : x ^ 2 + y ^ 2 ≤ 1) :
    |x| + |y| ≤ Real.sqrt 2 ∧
    ∃ w1 w2 w3 w4 : ℝ,
      0 ≤ w1 ∧ 0 ≤ w2 ∧ 0 ≤ w3 ∧ 0 ≤ w4 ∧
      w1 + w2 + w3 + w4 = 1 ∧
      w1 * Real.sqrt 2 + w2 * (-Real.sqrt 2) = x ∧
      w3 * Real.sqrt 2 + w4 * (-Real.sqrt 2) = y := by
  have hSqrt2Pos : 0 < Real.sqrt 2 := Real.sqrt_pos.mpr (by norm_num)
  have hSqrt2Ne : Real.sqrt 2 ≠ 0 := hSqrt2Pos.ne'
  have hL1Sq : (|x| + |y|) ^ 2 ≤ 2 := by
    have hCross : 0 ≤ (|x| - |y|) ^ 2 := sq_nonneg _
    have hXSq : |x| ^ 2 = x ^ 2 := sq_abs x
    have hYSq : |y| ^ 2 = y ^ 2 := sq_abs y
    nlinarith
  have hL1Bound : |x| + |y| ≤ Real.sqrt 2 := by
    have hNonneg : 0 ≤ |x| + |y| := by positivity
    rw [← Real.sqrt_sq hNonneg]
    exact Real.sqrt_le_sqrt hL1Sq
  let slack : ℝ := (1 - (|x| + |y|) / Real.sqrt 2) / 2
  have hSlackNonneg : 0 ≤ slack := by
    have hRatio : (|x| + |y|) / Real.sqrt 2 ≤ 1 := (div_le_one hSqrt2Pos).mpr hL1Bound
    dsimp only [slack]
    linarith
  let w1 : ℝ := max x 0 / Real.sqrt 2 + slack
  let w2 : ℝ := max (-x) 0 / Real.sqrt 2 + slack
  let w3 : ℝ := max y 0 / Real.sqrt 2
  let w4 : ℝ := max (-y) 0 / Real.sqrt 2
  refine ⟨hL1Bound, w1, w2, w3, w4, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · have h1 : 0 ≤ max x 0 / Real.sqrt 2 := div_nonneg (le_max_right x 0) hSqrt2Pos.le
    dsimp only [w1]
    linarith
  · have h2 : 0 ≤ max (-x) 0 / Real.sqrt 2 := div_nonneg (le_max_right (-x) 0) hSqrt2Pos.le
    dsimp only [w2]
    linarith
  · exact div_nonneg (le_max_right y 0) hSqrt2Pos.le
  · exact div_nonneg (le_max_right (-y) 0) hSqrt2Pos.le
  · dsimp only [w1, w2, w3, w4, slack]
    have hMx := max_add_max_neg x
    have hMy := max_add_max_neg y
    field_simp [hSqrt2Ne]
    linarith
  · dsimp only [w1, w2]
    have hSx := max_sub_max_neg x
    field_simp [hSqrt2Ne]
    linarith
  · dsimp only [w3, w4]
    have hSy := max_sub_max_neg y
    field_simp [hSqrt2Ne]
    linarith

private lemma harmonicHilltopPotential_hasDerivAt
    (scaleOne scaleTwo : ℝ) (harmonic : ℕ) (theta : ℝ) :
    HasDerivAt (harmonicHilltopPotential scaleOne scaleTwo harmonic)
      (harmonicHilltopPotentialDeriv scaleOne scaleTwo harmonic theta) theta := by
  have hInner :
      HasDerivAt (fun t : ℝ => (harmonic : ℝ) * t - (harmonic : ℝ) * Real.pi)
        (harmonic : ℝ) theta := by
    have hMul : HasDerivAt (fun t : ℝ => (harmonic : ℝ) * t) (harmonic : ℝ) theta := by
      simpa only [mul_one] using (hasDerivAt_id' theta).const_mul (harmonic : ℝ)
    simpa only [sub_zero] using hMul.fun_sub (hasDerivAt_const theta ((harmonic : ℝ) * Real.pi))
  have hCos1 : HasDerivAt (fun t : ℝ => 1 - Real.cos t) (Real.sin theta) theta := by
    have h := (hasDerivAt_const theta (1 : ℝ)).fun_sub (Real.hasDerivAt_cos theta)
    simpa only [zero_sub, neg_neg] using h
  have hTerm1 :
      HasDerivAt (fun t : ℝ => scaleOne * (1 - Real.cos t))
        (scaleOne * Real.sin theta) theta :=
    hCos1.const_mul scaleOne
  have hCos2Comp :
      HasDerivAt (fun t : ℝ => Real.cos ((harmonic : ℝ) * t - (harmonic : ℝ) * Real.pi))
        (-Real.sin ((harmonic : ℝ) * theta - (harmonic : ℝ) * Real.pi) * (harmonic : ℝ)) theta :=
    hInner.cos
  have hCos2 :
      HasDerivAt (fun t : ℝ => 1 - Real.cos ((harmonic : ℝ) * t - (harmonic : ℝ) * Real.pi))
        ((harmonic : ℝ) * Real.sin ((harmonic : ℝ) * theta - (harmonic : ℝ) * Real.pi)) theta := by
    have h := (hasDerivAt_const theta (1 : ℝ)).fun_sub hCos2Comp
    have hEq :
        0 - -Real.sin ((harmonic : ℝ) * theta - (harmonic : ℝ) * Real.pi) * (harmonic : ℝ) =
          (harmonic : ℝ) * Real.sin ((harmonic : ℝ) * theta - (harmonic : ℝ) * Real.pi) := by
      ring
    rw [hEq] at h
    exact h
  have hTerm2 :
      HasDerivAt
        (fun t : ℝ => scaleTwo * (1 - Real.cos ((harmonic : ℝ) * t - (harmonic : ℝ) * Real.pi)))
        ((harmonic : ℝ) * scaleTwo *
          Real.sin ((harmonic : ℝ) * theta - (harmonic : ℝ) * Real.pi)) theta := by
    have h := hCos2.const_mul scaleTwo
    have hEq :
        scaleTwo *
            ((harmonic : ℝ) * Real.sin ((harmonic : ℝ) * theta - (harmonic : ℝ) * Real.pi)) =
          (harmonic : ℝ) * scaleTwo *
            Real.sin ((harmonic : ℝ) * theta - (harmonic : ℝ) * Real.pi) := by
      ring
    rw [hEq] at h
    exact h
  exact hTerm1.fun_add hTerm2

private lemma harmonicHilltopPotentialDeriv_hasDerivAt
    (scaleOne scaleTwo : ℝ) (harmonic : ℕ) (theta : ℝ) :
    HasDerivAt (harmonicHilltopPotentialDeriv scaleOne scaleTwo harmonic)
      (harmonicHilltopPotentialSecondDeriv scaleOne scaleTwo harmonic theta) theta := by
  have hInner :
      HasDerivAt (fun t : ℝ => (harmonic : ℝ) * t - (harmonic : ℝ) * Real.pi)
        (harmonic : ℝ) theta := by
    have hMul : HasDerivAt (fun t : ℝ => (harmonic : ℝ) * t) (harmonic : ℝ) theta := by
      simpa only [mul_one] using (hasDerivAt_id' theta).const_mul (harmonic : ℝ)
    simpa only [sub_zero] using hMul.fun_sub (hasDerivAt_const theta ((harmonic : ℝ) * Real.pi))
  have hTerm1 :
      HasDerivAt (fun t : ℝ => scaleOne * Real.sin t) (scaleOne * Real.cos theta) theta :=
    (Real.hasDerivAt_sin theta).const_mul scaleOne
  have hSin2Comp :
      HasDerivAt (fun t : ℝ => Real.sin ((harmonic : ℝ) * t - (harmonic : ℝ) * Real.pi))
        (Real.cos ((harmonic : ℝ) * theta - (harmonic : ℝ) * Real.pi) * (harmonic : ℝ)) theta :=
    hInner.sin
  have hTerm2 :
      HasDerivAt
        (fun t : ℝ => (harmonic : ℝ) * scaleTwo *
          Real.sin ((harmonic : ℝ) * t - (harmonic : ℝ) * Real.pi))
        ((harmonic : ℝ) ^ 2 * scaleTwo *
          Real.cos ((harmonic : ℝ) * theta - (harmonic : ℝ) * Real.pi)) theta := by
    have h := hSin2Comp.const_mul ((harmonic : ℝ) * scaleTwo)
    have hEq :
        (harmonic : ℝ) * scaleTwo *
            (Real.cos ((harmonic : ℝ) * theta - (harmonic : ℝ) * Real.pi) * (harmonic : ℝ)) =
          (harmonic : ℝ) ^ 2 * scaleTwo *
            Real.cos ((harmonic : ℝ) * theta - (harmonic : ℝ) * Real.pi) := by
      ring
    rw [hEq] at h
    exact h
  exact hTerm1.fun_add hTerm2

private lemma harmonicHilltop_at_pi (scaleOne scaleTwo : ℝ) (harmonic : ℕ) :
    HasDerivAt (harmonicHilltopPotential scaleOne scaleTwo harmonic) 0 Real.pi ∧
    HasDerivAt (harmonicHilltopPotentialDeriv scaleOne scaleTwo harmonic)
      (-scaleOne + (harmonic : ℝ) ^ 2 * scaleTwo) Real.pi ∧
    harmonicHilltopPotentialDeriv scaleOne scaleTwo harmonic Real.pi = 0 ∧
    harmonicHilltopPotentialSecondDeriv scaleOne scaleTwo harmonic Real.pi =
      -scaleOne + (harmonic : ℝ) ^ 2 * scaleTwo := by
  have hD1Val : harmonicHilltopPotentialDeriv scaleOne scaleTwo harmonic Real.pi = 0 := by
    simp only [harmonicHilltopPotentialDeriv, Real.sin_pi, sub_self, Real.sin_zero, mul_zero,
      add_zero]
  have hD2Val :
      harmonicHilltopPotentialSecondDeriv scaleOne scaleTwo harmonic Real.pi =
        -scaleOne + (harmonic : ℝ) ^ 2 * scaleTwo := by
    simp only [harmonicHilltopPotentialSecondDeriv, Real.cos_pi, sub_self, Real.cos_zero]
    ring
  have hHas1 := harmonicHilltopPotential_hasDerivAt scaleOne scaleTwo harmonic Real.pi
  have hHas2 := harmonicHilltopPotentialDeriv_hasDerivAt scaleOne scaleTwo harmonic Real.pi
  rw [hD1Val] at hHas1
  rw [hD2Val] at hHas2
  exact ⟨hHas1, hHas2, hD1Val, hD2Val⟩

private lemma exp_ge_poly4 {x : ℝ} (hx : 0 ≤ x) :
    1 + x + x ^ 2 / 2 + x ^ 3 / 6 + x ^ 4 / 24 ≤ Real.exp x := by
  have hSum := Real.sum_le_exp_of_nonneg hx 5
  have hEval :
      (∑ i ∈ Finset.range 5, x ^ i / (Nat.factorial i : ℝ)) =
        1 + x + x ^ 2 / 2 + x ^ 3 / 6 + x ^ 4 / 24 := by
    simp only [Finset.sum_range_succ, Finset.range_zero, Finset.sum_empty, Nat.factorial]
    norm_num
  rw [hEval] at hSum
  exact hSum

private lemma two_log_lt_sub_one_of_ge_four (harmonic : ℕ) (hGe : 4 ≤ harmonic) :
    2 * Real.log (harmonic : ℝ) < (harmonic : ℝ) - 1 := by
  have hNGe4 : (4 : ℝ) ≤ (harmonic : ℝ) := by exact_mod_cast hGe
  have hNPos : (0 : ℝ) < (harmonic : ℝ) := by linarith
  let x : ℝ := (harmonic : ℝ) - 1
  have hxGe3 : 3 ≤ x := by
    dsimp only [x]
    linarith
  have hxNonneg : 0 ≤ x := by linarith
  have hPoly : (harmonic : ℝ) ^ 2 < 1 + x + x ^ 2 / 2 + x ^ 3 / 6 + x ^ 4 / 24 := by
    let t : ℝ := x - 3
    have ht : 0 ≤ t := by
      dsimp only [t]
      linarith
    have hDiff :
        (1 + x + x ^ 2 / 2 + x ^ 3 / 6 + x ^ 4 / 24) - (harmonic : ℝ) ^ 2 =
          ((3 + t) / 24) * (t ^ 3 + 13 * t ^ 2 + 39 * t + 3) := by
      dsimp only [t, x]
      ring
    have hPos : 0 < ((3 + t) / 24) * (t ^ 3 + 13 * t ^ 2 + 39 * t + 3) := by positivity
    linarith
  have hExp : (harmonic : ℝ) ^ 2 < Real.exp ((harmonic : ℝ) - 1) :=
    lt_of_lt_of_le hPoly (exp_ge_poly4 hxNonneg)
  have hLog : Real.log ((harmonic : ℝ) ^ 2) < (harmonic : ℝ) - 1 :=
    (Real.log_lt_iff_lt_exp (sq_pos_of_pos hNPos)).mpr hExp
  rw [Real.log_pow] at hLog
  simpa only [Nat.cast_ofNat] using hLog

private lemma two_log_lt_three_halves_sub_one_of_ge_two (harmonic : ℕ) (hGe : 2 ≤ harmonic) :
    2 * Real.log (harmonic : ℝ) < (3 / 2 : ℝ) * ((harmonic : ℝ) - 1) := by
  by_cases h4 : 4 ≤ harmonic
  · have hStrict := two_log_lt_sub_one_of_ge_four harmonic h4
    have hNGe4 : (4 : ℝ) ≤ (harmonic : ℝ) := by exact_mod_cast h4
    linarith
  · have hCases : harmonic = 2 ∨ harmonic = 3 := by omega
    rcases hCases with rfl | rfl
    · have hExp3 : (2 : ℝ) ^ 4 < Real.exp 3 := by
        have hPoly := exp_ge_poly4 (by norm_num : (0 : ℝ) ≤ 3)
        linarith
      have hLog : Real.log ((2 : ℝ) ^ 4) < 3 :=
        (Real.log_lt_iff_lt_exp (by norm_num : (0 : ℝ) < (2 : ℝ) ^ 4)).mpr hExp3
      rw [Real.log_pow] at hLog
      norm_num at hLog ⊢
      linarith
    · have hExp6 : (3 : ℝ) ^ 4 < Real.exp 6 := by
        have hPoly := exp_ge_poly4 (by norm_num : (0 : ℝ) ≤ 6)
        linarith
      have hLog : Real.log ((3 : ℝ) ^ 4) < 6 :=
        (Real.log_lt_iff_lt_exp (by norm_num : (0 : ℝ) < (3 : ℝ) ^ 4)).mpr hExp6
      rw [Real.log_pow] at hLog
      norm_num at hLog ⊢
      linarith

private lemma harmonic_hilltop_single_tower_breakdown
    (scaleZero scaleOne scaleTwo instantonAction : ℝ) (harmonic : ℕ)
    (hN : 2 ≤ harmonic) (hScaleZeroPos : 0 < scaleZero)
    (hScaleOne : scaleOne = scaleZero * Real.exp (-instantonAction))
    (hScaleTwo : scaleTwo = scaleZero * Real.exp (-((harmonic : ℝ) * instantonAction)))
    (hFlat : harmonicHilltopPotentialSecondDeriv scaleOne scaleTwo harmonic Real.pi = 0) :
    ((harmonic : ℝ) - 1) * instantonAction = 2 * Real.log (harmonic : ℝ) ∧
    instantonAction < (3 / 2 : ℝ) ∧
    (4 ≤ harmonic → instantonAction < 1) := by
  have hNGe2 : (2 : ℝ) ≤ (harmonic : ℝ) := by exact_mod_cast hN
  have hNPos : (0 : ℝ) < (harmonic : ℝ) := by linarith
  have hSubPos : (0 : ℝ) < (harmonic : ℝ) - 1 := by linarith
  have hD2 : -scaleOne + (harmonic : ℝ) ^ 2 * scaleTwo = 0 := by
    rw [← (harmonicHilltop_at_pi scaleOne scaleTwo harmonic).2.2.2]
    exact hFlat
  have hBalance : scaleOne = (harmonic : ℝ) ^ 2 * scaleTwo := by linarith
  rw [hScaleOne, hScaleTwo] at hBalance
  have hExpEq :
      Real.exp (-instantonAction) =
        (harmonic : ℝ) ^ 2 * Real.exp (-((harmonic : ℝ) * instantonAction)) := by
    have hCancel :
        scaleZero * Real.exp (-instantonAction) =
          scaleZero * ((harmonic : ℝ) ^ 2 * Real.exp (-((harmonic : ℝ) * instantonAction))) := by
      linarith
    exact mul_left_cancel₀ hScaleZeroPos.ne' hCancel
  have hExpRatio : Real.exp (((harmonic : ℝ) - 1) * instantonAction) = (harmonic : ℝ) ^ 2 := by
    calc
      Real.exp (((harmonic : ℝ) - 1) * instantonAction)
          = Real.exp (-instantonAction + (harmonic : ℝ) * instantonAction) := by
              congr 1
              ring
      _ = Real.exp (-instantonAction) * Real.exp ((harmonic : ℝ) * instantonAction) :=
            Real.exp_add _ _
      _ = (harmonic : ℝ) ^ 2 *
            (Real.exp (-((harmonic : ℝ) * instantonAction)) *
              Real.exp ((harmonic : ℝ) * instantonAction)) := by
                rw [hExpEq]
                ring
      _ = (harmonic : ℝ) ^ 2 * Real.exp 0 := by
            rw [← Real.exp_add]
            congr 2
            ring
      _ = (harmonic : ℝ) ^ 2 := by simp only [Real.exp_zero, mul_one]
  have hActionEq : ((harmonic : ℝ) - 1) * instantonAction = 2 * Real.log (harmonic : ℝ) := by
    have hLog := congrArg Real.log hExpRatio
    rw [Real.log_exp, Real.log_pow] at hLog
    simpa only [Nat.cast_ofNat] using hLog
  have hBoundAll := two_log_lt_three_halves_sub_one_of_ge_two harmonic hN
  have hLtThreeHalves : instantonAction < (3 / 2 : ℝ) := by nlinarith
  refine ⟨hActionEq, hLtThreeHalves, ?_⟩
  intro hGe4
  have hBound4 := two_log_lt_sub_one_of_ge_four harmonic hGe4
  nlinarith

private lemma canonical_nonphantom_wall_and_desi_center :
    (∀ kineticEnergy potentialEnergy : ℝ,
      0 ≤ kineticEnergy → 0 < potentialEnergy →
      -(1 : ℝ) ≤ canonicalEquationOfState kineticEnergy potentialEnergy ∧
      canonicalEquationOfState kineticEnergy potentialEnergy < 1 ∧
      (canonicalEquationOfState kineticEnergy potentialEnergy = -(1 : ℝ) ↔
        kineticEnergy = 0)) ∧
    cplEquationOfState (-(3 : ℝ) / 4) (-(17 : ℝ) / 20) (1 / 2) = -(47 : ℝ) / 40 ∧
    cplEquationOfState (-(3 : ℝ) / 4) (-(17 : ℝ) / 20) (1 / 2) < -(1 : ℝ) ∧
    (∀ kineticEnergy potentialEnergy : ℝ,
      0 ≤ kineticEnergy → 0 < potentialEnergy →
      cplEquationOfState (-(3 : ℝ) / 4) (-(17 : ℝ) / 20) (1 / 2) <
        canonicalEquationOfState kineticEnergy potentialEnergy) := by
  have hBounds :
      ∀ kineticEnergy potentialEnergy : ℝ,
        0 ≤ kineticEnergy → 0 < potentialEnergy →
        -(1 : ℝ) ≤ canonicalEquationOfState kineticEnergy potentialEnergy ∧
        canonicalEquationOfState kineticEnergy potentialEnergy < 1 ∧
        (canonicalEquationOfState kineticEnergy potentialEnergy = -(1 : ℝ) ↔
          kineticEnergy = 0) := by
    intro kineticEnergy potentialEnergy hK hV
    have hDenPos : 0 < kineticEnergy + potentialEnergy := by linarith
    refine ⟨?_, ?_, ?_⟩
    · unfold canonicalEquationOfState
      rw [le_div_iff₀ hDenPos]
      linarith
    · unfold canonicalEquationOfState
      rw [div_lt_iff₀ hDenPos]
      linarith
    · unfold canonicalEquationOfState
      rw [div_eq_iff hDenPos.ne']
      constructor <;> intro h <;> linarith
  have hDesiVal :
      cplEquationOfState (-(3 : ℝ) / 4) (-(17 : ℝ) / 20) (1 / 2) = -(47 : ℝ) / 40 := by
    unfold cplEquationOfState
    norm_num
  have hDesiLt :
      cplEquationOfState (-(3 : ℝ) / 4) (-(17 : ℝ) / 20) (1 / 2) < -(1 : ℝ) := by
    rw [hDesiVal]
    norm_num
  refine ⟨hBounds, hDesiVal, hDesiLt, ?_⟩
  intro kineticEnergy potentialEnergy hK hV
  have hGe := (hBounds kineticEnergy potentialEnergy hK hV).1
  linarith

/-- Headline Theorem 3: Exact 2-axion KNP inverse-transpose alignment, Cassini Fibonacci
    unimodularity `|det Q_n| = 1`, spectator Convex-Hull WGC (`R_CH = 1`), multi-instanton
    harmonic hilltop curvature cancellation and single-tower dilute instanton breakdown
    (`S₁ < 1` for all `N ≥ 4`, `S₁ < 3 / 2` for all `N ≥ 2`), and the canonical non-phantom
    wall `-1 ≤ w < 1` versus the DESI DR2 central CPL evaluation `w(z = 1) = -47 / 40 < -1`. -/
theorem knp_unimodular_alignment_harmonic_hilltop_and_nonphantom_wall_theorem :
    (∀ a b c d : ℝ, a * d - b * c ≠ 0 →
      (knpChargeMatrix a b c d)ᵀ * knpInverseTransposeMatrix a b c d = 1 ∧
      knpChargeMatrix a b c d * knpInverseMatrix a b c d = 1 ∧
      (knpInverseMatrix a b c d)ᵀ = knpInverseTransposeMatrix a b c d ∧
      (knpChargeMatrix a b c d).mulVec (fun i => knpInverseMatrix a b c d i 1) = ![0, 1] ∧
      (knpInverseMatrix a b c d 0 1) ^ 2 + (knpInverseMatrix a b c d 1 1) ^ 2 =
        (a ^ 2 + b ^ 2) / (a * d - b * c) ^ 2 ∧
      (knpInverseTransposeMatrix a b c d 1 0) ^ 2 +
          (knpInverseTransposeMatrix a b c d 1 1) ^ 2 =
        (a ^ 2 + b ^ 2) / (a * d - b * c) ^ 2) ∧
    (∀ n : ℕ,
      (Nat.fib (n + 2) : ℤ) * (Nat.fib n : ℤ) - (Nat.fib (n + 1) : ℤ) ^ 2 =
        (-1 : ℤ) ^ (n + 1) ∧
      (fibonacciKNPMatrix n).det = (-1 : ℤ) ^ n ∧
      |(fibonacciKNPMatrix n).det| = 1) ∧
    (∀ x y : ℝ, x ^ 2 + y ^ 2 ≤ 1 →
      |x| + |y| ≤ Real.sqrt 2 ∧
      ∃ w1 w2 w3 w4 : ℝ,
        0 ≤ w1 ∧ 0 ≤ w2 ∧ 0 ≤ w3 ∧ 0 ≤ w4 ∧
        w1 + w2 + w3 + w4 = 1 ∧
        w1 * Real.sqrt 2 + w2 * (-Real.sqrt 2) = x ∧
        w3 * Real.sqrt 2 + w4 * (-Real.sqrt 2) = y) ∧
    ((∀ scaleOne scaleTwo : ℝ, ∀ harmonic : ℕ,
        HasDerivAt (harmonicHilltopPotential scaleOne scaleTwo harmonic) 0 Real.pi ∧
        HasDerivAt (harmonicHilltopPotentialDeriv scaleOne scaleTwo harmonic)
          (-scaleOne + (harmonic : ℝ) ^ 2 * scaleTwo) Real.pi ∧
        harmonicHilltopPotentialDeriv scaleOne scaleTwo harmonic Real.pi = 0 ∧
        harmonicHilltopPotentialSecondDeriv scaleOne scaleTwo harmonic Real.pi =
          -scaleOne + (harmonic : ℝ) ^ 2 * scaleTwo) ∧
      (∀ scaleOne scaleTwo : ℝ, ∀ harmonic : ℕ,
        0 < scaleOne → 2 ≤ harmonic →
        (harmonicHilltopPotentialSecondDeriv scaleOne scaleTwo harmonic Real.pi = 0 ↔
          scaleTwo / scaleOne = 1 / (harmonic : ℝ) ^ 2)) ∧
      (∀ harmonic : ℕ, 4 ≤ harmonic →
        2 * Real.log (harmonic : ℝ) < (harmonic : ℝ) - 1) ∧
      (∀ harmonic : ℕ, 2 ≤ harmonic →
        2 * Real.log (harmonic : ℝ) < (3 / 2 : ℝ) * ((harmonic : ℝ) - 1)) ∧
      (∀ scaleZero scaleOne scaleTwo instantonAction : ℝ, ∀ harmonic : ℕ,
        2 ≤ harmonic → 0 < scaleZero →
        scaleOne = scaleZero * Real.exp (-instantonAction) →
        scaleTwo = scaleZero * Real.exp (-((harmonic : ℝ) * instantonAction)) →
        harmonicHilltopPotentialSecondDeriv scaleOne scaleTwo harmonic Real.pi = 0 →
        ((harmonic : ℝ) - 1) * instantonAction = 2 * Real.log (harmonic : ℝ) ∧
        instantonAction < (3 / 2 : ℝ) ∧
        (4 ≤ harmonic → instantonAction < 1))) ∧
    ((∀ kineticEnergy potentialEnergy : ℝ,
        0 ≤ kineticEnergy → 0 < potentialEnergy →
        -(1 : ℝ) ≤ canonicalEquationOfState kineticEnergy potentialEnergy ∧
        canonicalEquationOfState kineticEnergy potentialEnergy < 1 ∧
        (canonicalEquationOfState kineticEnergy potentialEnergy = -(1 : ℝ) ↔
          kineticEnergy = 0)) ∧
      cplEquationOfState (-(3 : ℝ) / 4) (-(17 : ℝ) / 20) (1 / 2) = -(47 : ℝ) / 40 ∧
      cplEquationOfState (-(3 : ℝ) / 4) (-(17 : ℝ) / 20) (1 / 2) < -(1 : ℝ) ∧
      (∀ kineticEnergy potentialEnergy : ℝ,
        0 ≤ kineticEnergy → 0 < potentialEnergy →
        cplEquationOfState (-(3 : ℝ) / 4) (-(17 : ℝ) / 20) (1 / 2) <
          canonicalEquationOfState kineticEnergy potentialEnergy)) := by
  refine ⟨?_, ?_, ?_, ?_, canonical_nonphantom_wall_and_desi_center⟩
  · intro a b c d hDet
    exact knp_inverse_transpose_and_light_direction a b c d hDet
  · intro n
    obtain ⟨hDet, hAbs⟩ := fibonacci_knp_det_unimodular n
    exact ⟨cassini_fibonacci_identity n, hDet, hAbs⟩
  · intro x y hDisk
    exact spectator_convex_hull_wgc x y hDisk
  · refine ⟨?_, ?_, two_log_lt_sub_one_of_ge_four, two_log_lt_three_halves_sub_one_of_ge_two, ?_⟩
    · intro scaleOne scaleTwo harmonic
      exact harmonicHilltop_at_pi scaleOne scaleTwo harmonic
    · intro scaleOne scaleTwo harmonic hPos hN
      have hNPos : (0 : ℝ) < (harmonic : ℝ) := by
        have hGe : (2 : ℝ) ≤ (harmonic : ℝ) := by exact_mod_cast hN
        linarith
      have hNSqNe : ((harmonic : ℝ) ^ 2) ≠ 0 := by positivity
      rw [(harmonicHilltop_at_pi scaleOne scaleTwo harmonic).2.2.2]
      rw [div_eq_div_iff hPos.ne' hNSqNe, one_mul]
      constructor <;> intro h <;> linarith
    · intro scaleZero scaleOne scaleTwo instantonAction harmonic hN hZero hS1 hS2 hFlat
      exact harmonic_hilltop_single_tower_breakdown
        scaleZero scaleOne scaleTwo instantonAction harmonic hN hZero hS1 hS2 hFlat

end ComplexWL7CKMMCHM14NaturalnessAndKNPWGC
end Vibe

end

end
