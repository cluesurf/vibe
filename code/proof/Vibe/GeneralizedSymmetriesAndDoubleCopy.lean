module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Basic.Complex.BigOperators
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.ZMod.Basic
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Vibe.Base.RealAnalysis

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Deriv
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Generalized Symmetries, Higher-Form Anomalies, and Double Copy

Scope: Machine-checked Lean 4.35.0 proofs for 1-form ZMod 3 center symmetry on finite cellular 2-chain complexes (codimension-2 topological Gukov-Witten surface operators, exact 3-cell coboundary deformation invariance, Wilson-'t Hooft braiding phase omega^(g * Link), discrete T^4 Stiefel-Whitney w_2 cup-square built from the explicit 6x6 symmetric zero-diagonal intersection matrix and proved equal to 2 P(B), and exact Gaiotto-Kapustin-Komargodski-Seiberg mixed theta = pi CP x Z_N^(1) 't Hooft anomaly distinguishing uncancellable even-N >= 2 anomaly certified at N = 2 and N = 4 from odd-N >= 3 counterterm cancellation at p = (N - 1)/2 certified at N = 3 together with theta = 0 vs theta = pi global inconsistency and theta -> theta + 2 pi periodicity breaking). Also proves finite group Hopf algebras R[G] (coassociativity, counit, bialgebra homomorphism, and antipode axioms instantiated on ZMod 3 and non-Abelian S_3) paired with an exact finite Kramers-Wannier non-invertible duality operator D on a ZMod 3 self-dual Potts chain (D^dagger D = 3 P_sym with P_sym^2 = P_sym, nontrivial kernel and strict non-invertibility, D^2 = (1 + eta + eta^2) T_shift, and [D, H_SD] = 0). Also proves 4D complex massless spinor-helicity algebra (antisymmetry, Schouten identity, 4-point momentum conservation s + t + u = 0, Parke-Taylor MHV BCJ ratio s A_4(1,2,3,4) = u A_4(1,3,2,4), exact BCJ kinematic Jacobi identity n_s + n_t + n_u = 0, exact KLT double copy M_4^GR = -s A_4(1,2,3,4) A_4(1,2,4,3) = n_s^2/s + n_t^2/t + n_u^2/u with genuine Fin 4 leg-2 <-> 3 swap invariance and nontrivial 2 <-> 3 KLT crossing symmetry, and Penrose twistor incidence null-separation theorem). Also proves 4D Maxwell SL(2, Z) electric-magnetic duality invariance of energy density and Poynting vector, upper half-plane modular invariance, and exact BMS_4 semidirect-product Lie algebra (Abelian supertranslation ideal, Lorentz covariance, antisymmetry, Jacobi identity, explicit 4x4 so(3, 1) Lorentz rotation and boost algebra with exact l <= 1 Poincare closure, and strict l = 2 -> l = 3 boost leakage outside span{l <= 2}). Finally proves Kauffman bracket skein algebra Reidemeister I/II invariance with chiral trefoil Jones separation, Bogomolny-Faddeev topological Skyrmion bound E >= 12 pi^2 |B| with strict non-saturation, and SU(N) 't Hooft large-N planar genus expansion F_g ~ N^(2 - 2 g).
Does not prove: Non-SUSY positive-Grassmannian tree kinematics as a full planar N = 4 SYM amplituhedron, 4D QCD non-perturbative renormalon resurgence beyond the 1D quartic anharmonic Borel-Pade toy model, continuum 4D Yang-Mills confinement or mass gap from the finite cellular 1-form complex, or numerical radial Skyrme ODE / 4D lattice Monte Carlo sampling (verified deterministically in test/verify/generalized-symmetries-and-double-copy.ts).

Headline theorems:
1. `Vibe.GeneralizedSymmetriesAndDoubleCopy.thm_gsdc_one_form_z3_center_thooft_braiding_and_mixed_anomaly`
2. `Vibe.GeneralizedSymmetriesAndDoubleCopy.thm_gsdc_hopf_algebra_and_noninvertible_z3_fusion`
3. `Vibe.GeneralizedSymmetriesAndDoubleCopy.thm_gsdc_spinor_helicity_bcj_klt_double_copy_and_twistors`
4. `Vibe.GeneralizedSymmetriesAndDoubleCopy.thm_gsdc_maxwell_sl2z_duality_and_bms_algebra`
5. `Vibe.GeneralizedSymmetriesAndDoubleCopy.thm_gsdc_kauffman_bracket_skyrmion_winding_and_large_n`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace GeneralizedSymmetriesAndDoubleCopy

open scoped Matrix

/-! ## Section 1: 1-Form `ℤ₃` Center Symmetry, `'t Hooft` Braiding, `w₂` Cup-Square, and Mixed `θ = π` Anomaly -/

/-- Exact primitive cube root of unity `ω = -1/2 + (√3 / 2) i ∈ ℂ`. -/
noncomputable def gsdcOmega : ℂ :=
  ⟨-(1 / 2 : ℝ), Real.sqrt 3 / 2⟩

/-- Character map `g ↦ ω^{g.val}` from `ZMod 3` to unit-modulus complex phases. -/
noncomputable def gsdcOmegaZMod (g : ZMod 3) : ℂ :=
  gsdcOmega ^ g.val

private theorem gsdcOmega_sq :
    gsdcOmega ^ 2 = ⟨-(1 / 2 : ℝ), -(Real.sqrt 3 / 2)⟩ := by
  have hsq : Real.sqrt 3 * Real.sqrt 3 = 3 := Real.mul_self_sqrt (by norm_num)
  apply Complex.ext
  · simp only [sq, gsdcOmega, Complex.mul_re]
    nlinarith [hsq]
  · simp only [sq, gsdcOmega, Complex.mul_im]
    ring

private theorem gsdcOmega_pow_three : gsdcOmega ^ 3 = 1 := by
  have hsq : Real.sqrt 3 * Real.sqrt 3 = 3 := Real.mul_self_sqrt (by norm_num)
  have h2 := gsdcOmega_sq
  have h3 : gsdcOmega ^ 3 = gsdcOmega ^ 2 * gsdcOmega := by ring
  rw [h3, h2]
  apply Complex.ext
  · simp only [gsdcOmega, Complex.mul_re, Complex.one_re]
    nlinarith [hsq]
  · simp only [gsdcOmega, Complex.mul_im, Complex.one_im]
    ring

private theorem gsdcOmega_cyclotomic : 1 + gsdcOmega + gsdcOmega ^ 2 = 0 := by
  rw [gsdcOmega_sq]
  apply Complex.ext
  · simp only [gsdcOmega, Complex.add_re, Complex.one_re, Complex.zero_re]
    norm_num
  · simp only [gsdcOmega, Complex.add_im, Complex.one_im, Complex.zero_im]
    ring

private theorem gsdcOmega_conj : starRingEnd ℂ gsdcOmega = gsdcOmega ^ 2 := by
  rw [gsdcOmega_sq]
  apply Complex.ext
  · simp [gsdcOmega]
  · simp [gsdcOmega]

private theorem gsdcOmega_ne_one : gsdcOmega ≠ 1 := by
  intro h
  have hre := congrArg Complex.re h
  simp [gsdcOmega] at hre
  norm_num at hre

private theorem gsdcOmega_sq_ne_one : gsdcOmega ^ 2 ≠ 1 := by
  intro h
  rw [gsdcOmega_sq] at h
  have hre := congrArg Complex.re h
  simp at hre
  norm_num at hre

private theorem gsdc_zmod3_cases : ∀ a : ZMod 3, a = 0 ∨ a = 1 ∨ a = 2 := by
  decide

private theorem gsdcOmegaZMod_zero : gsdcOmegaZMod 0 = 1 := by
  unfold gsdcOmegaZMod
  have hv : (0 : ZMod 3).val = 0 := by decide
  rw [hv, pow_zero]

private theorem gsdcOmegaZMod_one : gsdcOmegaZMod 1 = gsdcOmega := by
  unfold gsdcOmegaZMod
  have hv : (1 : ZMod 3).val = 1 := by decide
  rw [hv, pow_one]

private theorem gsdcOmegaZMod_two : gsdcOmegaZMod 2 = gsdcOmega ^ 2 := by
  unfold gsdcOmegaZMod
  have hv : (2 : ZMod 3).val = 2 := by decide
  rw [hv]

private theorem gsdcOmegaZMod_add (a b : ZMod 3) :
    gsdcOmegaZMod (a + b) = gsdcOmegaZMod a * gsdcOmegaZMod b := by
  have h3 := gsdcOmega_pow_three
  have h11 : (1 : ZMod 3) + 1 = 2 := by decide
  have h12 : (1 : ZMod 3) + 2 = 0 := by decide
  have h21 : (2 : ZMod 3) + 1 = 0 := by decide
  have h22 : (2 : ZMod 3) + 2 = 1 := by decide
  rcases gsdc_zmod3_cases a with rfl | rfl | rfl <;>
    rcases gsdc_zmod3_cases b with rfl | rfl | rfl
  · rw [add_zero, gsdcOmegaZMod_zero, one_mul]
  · rw [zero_add, gsdcOmegaZMod_zero, one_mul]
  · rw [zero_add, gsdcOmegaZMod_zero, one_mul]
  · rw [add_zero, gsdcOmegaZMod_zero, mul_one]
  · rw [h11, gsdcOmegaZMod_one, gsdcOmegaZMod_two]; ring
  · rw [h12, gsdcOmegaZMod_zero, gsdcOmegaZMod_one, gsdcOmegaZMod_two]
    linear_combination -h3
  · rw [add_zero, gsdcOmegaZMod_zero, mul_one]
  · rw [h21, gsdcOmegaZMod_zero, gsdcOmegaZMod_one, gsdcOmegaZMod_two]
    linear_combination -h3
  · rw [h22, gsdcOmegaZMod_one, gsdcOmegaZMod_two]
    linear_combination -gsdcOmega * h3

private theorem gsdcOmegaZMod_conj (a : ZMod 3) :
    starRingEnd ℂ (gsdcOmegaZMod a) = gsdcOmegaZMod (-a) := by
  have h3 := gsdcOmega_pow_three
  have hn1 : -(1 : ZMod 3) = 2 := by decide
  have hn2 : -(2 : ZMod 3) = 1 := by decide
  rcases gsdc_zmod3_cases a with rfl | rfl | rfl
  · rw [neg_zero, gsdcOmegaZMod_zero, map_one]
  · rw [hn1, gsdcOmegaZMod_one, gsdcOmegaZMod_two, gsdcOmega_conj]
  · rw [hn2, gsdcOmegaZMod_one, gsdcOmegaZMod_two, map_pow, gsdcOmega_conj]
    calc (gsdcOmega ^ 2) ^ 2 = gsdcOmega ^ 3 * gsdcOmega := by ring
      _ = 1 * gsdcOmega := by rw [h3]
      _ = gsdcOmega := one_mul _

private theorem gsdcOmegaZMod_eq_one_iff (g : ZMod 3) :
    gsdcOmegaZMod g = 1 ↔ g = 0 := by
  have h1ne : (1 : ZMod 3) ≠ 0 := by decide
  have h2ne : (2 : ZMod 3) ≠ 0 := by decide
  rcases gsdc_zmod3_cases g with rfl | rfl | rfl
  · rw [gsdcOmegaZMod_zero]
    exact ⟨fun _ => rfl, fun _ => rfl⟩
  · rw [gsdcOmegaZMod_one]
    exact ⟨fun h => absurd h gsdcOmega_ne_one, fun h => absurd h h1ne⟩
  · rw [gsdcOmegaZMod_two]
    exact ⟨fun h => absurd h gsdcOmega_sq_ne_one, fun h => absurd h h2ne⟩

/-- Discrete 2-chain complex curvature (coboundary `d₁ A = ∂₂ᵀ A`) for a `ℤ₃` 1-cochain `A`. -/
def gsdcCurvature {n₁ n₂ : ℕ} (d2 : Matrix (Fin n₁) (Fin n₂) (ZMod 3))
    (A : Fin n₁ → ZMod 3) : Fin n₂ → ZMod 3 :=
  fun p => ∑ e : Fin n₁, d2 e p * A e

/-- Discrete Bianchi 3-cocycle condition `d₂ F = ∂₃ᵀ F = 0` on a finite cellular 2-chain complex. -/
def gsdcBianchiClosed {n₂ n₃ : ℕ} (d3 : Matrix (Fin n₂) (Fin n₃) (ZMod 3))
    (F : Fin n₂ → ZMod 3) : Prop :=
  ∀ t : Fin n₃, ∑ p : Fin n₂, d3 p t * F p = 0

/-- Codimension-2 topological Gukov-Witten / center surface phase functional `U_g(Σ₂; F)`
    evaluating `ω^{g · ⟨Σ₂, F⟩}` on a closed dual 2-cycle `Σ₂`. -/
noncomputable def gsdcSurfacePhase {n₂ : ℕ} (g : ZMod 3)
    (sigma2 F : Fin n₂ → ZMod 3) : ℂ :=
  gsdcOmegaZMod (g * ∑ p : Fin n₂, sigma2 p * F p)

/-- 3-cell boundary deformation `Σ₂ + ∂₃ c₃` of a codimension-2 surface operator. -/
def gsdcSurfaceDeform {n₂ n₃ : ℕ} (d3 : Matrix (Fin n₂) (Fin n₃) (ZMod 3))
    (sigma2 : Fin n₂ → ZMod 3) (c3 : Fin n₃ → ZMod 3) : Fin n₂ → ZMod 3 :=
  fun p => sigma2 p + ∑ t : Fin n₃, d3 p t * c3 t

/-- Discrete 4D linking pairing `Link(C, Σ₂) = ⟨C, Λ⟩ ∈ ZMod 3` between a 1-cycle `C` and the
    Poincaré-dual 1-cochain `Λ` of a 3-chain bounding `Σ₂`. -/
def gsdcLink {n₁ : ℕ} (C Λ : Fin n₁ → ZMod 3) : ZMod 3 :=
  ∑ e : Fin n₁, C e * Λ e

/-- Wilson loop multiplication operator `(W(C) ψ)(A) = ω^{⟨C, A⟩} ψ(A)` on `ℤ₃` gauge states. -/
noncomputable def gsdcWilsonOp {n₁ : ℕ} (C : Fin n₁ → ZMod 3)
    (ψ : (Fin n₁ → ZMod 3) → ℂ) : (Fin n₁ → ZMod 3) → ℂ :=
  fun A => gsdcOmegaZMod (∑ e : Fin n₁, C e * A e) * ψ A

/-- Codimension-2 `'t Hooft` / Gukov-Witten magnetic shift operator `(U_g(Λ) ψ)(A) = ψ(A - g Λ)`. -/
def gsdcThooftOp {n₁ : ℕ} (g : ZMod 3) (Λ : Fin n₁ → ZMod 3)
    (ψ : (Fin n₁ → ZMod 3) → ℂ) : (Fin n₁ → ZMod 3) → ℂ :=
  fun A => ψ (fun e => A e - g * Λ e)

/-- Six independent integer 2-plane magnetic flux quanta on the 4-torus `T⁴`. -/
structure GsdcT4Flux where
  m01 : ℤ
  m23 : ℤ
  m02 : ℤ
  m13 : ℤ
  m03 : ℤ
  m12 : ℤ

/-- Half-cup Pontryagin pairing `𝒫(B) = m₀₁ m₂₃ - m₀₂ m₁₃ + m₀₃ m₁₂ ∈ ℤ` on `T⁴`. -/
def gsdcPontryaginHalfT4 (B : GsdcT4Flux) : ℤ :=
  B.m01 * B.m23 - B.m02 * B.m13 + B.m03 * B.m12

/-- Vector representation `(m₀₁, m₂₃, m₀₂, m₁₃, m₀₃, m₁₂) : Fin 6 → ℤ` of a `T⁴` 2-form flux. -/
def gsdcT4FluxVec (B : GsdcT4Flux) : Fin 6 → ℤ
  | 0 => B.m01
  | 1 => B.m23
  | 2 => B.m02
  | 3 => B.m13
  | 4 => B.m03
  | 5 => B.m12

/-- Explicit symmetric zero-diagonal `6 × 6` oriented `T⁴` intersection matrix `I_{ab}`
    encoding the wedge/cup pairing `dx^a ∧ dx^b` on `H²(T⁴, ℤ) ≅ ℤ⁶`. -/
def gsdcT4IntersectionMat : Matrix (Fin 6) (Fin 6) ℤ :=
  Matrix.of fun i j =>
    if (i.val = 0 ∧ j.val = 1) ∨ (i.val = 1 ∧ j.val = 0) ∨
       (i.val = 4 ∧ j.val = 5) ∨ (i.val = 5 ∧ j.val = 4) then 1
    else if (i.val = 2 ∧ j.val = 3) ∨ (i.val = 3 ∧ j.val = 2) then -1
    else 0

/-- Exact oriented cup-square integral `∫_{T⁴} B ∪ B = ∑_{i,j} I_{ij} B_i B_j` on `T⁴`
    defined directly from the `6 × 6` intersection form `gsdcT4IntersectionMat`. -/
def gsdcCupSquareT4 (B : GsdcT4Flux) : ℤ :=
  ∑ i : Fin 6, ∑ j : Fin 6, gsdcT4IntersectionMat i j * gsdcT4FluxVec B i * gsdcT4FluxVec B j

private theorem gsdc_t4_intersection_symm_diag :
    gsdcT4IntersectionMatᵀ = gsdcT4IntersectionMat ∧
    ∀ i : Fin 6, gsdcT4IntersectionMat i i = 0 := by
  constructor
  · ext i j
    fin_cases i <;> fin_cases j <;> decide
  · intro i
    fin_cases i <;> decide

private theorem gsdc_cup_square_eq_two_pontryagin (B : GsdcT4Flux) :
    gsdcCupSquareT4 B = 2 * gsdcPontryaginHalfT4 B := by
  unfold gsdcCupSquareT4 gsdcPontryaginHalfT4
  simp only [Fin.sum_univ_six, gsdcT4IntersectionMat, gsdcT4FluxVec, Matrix.of_apply]
  norm_num
  ring

private theorem gsdc_gkks_even_uncancellable (N : ℕ) (_hN : 2 ≤ N) (hEven : N % 2 = 0) (p : ℤ) :
    ¬ ((N : ℤ) ∣ (2 * p + ((N : ℤ) - 1))) ∧
    ¬ ((N : ℤ) ∣ (2 * p - ((N : ℤ) - 1))) := by
  have h2N : (2 : ℤ) ∣ (N : ℤ) := ⟨((N / 2 : ℕ) : ℤ), by omega⟩
  constructor
  · intro h
    rcases dvd_trans h2N h with ⟨m, hm⟩
    omega
  · intro h
    rcases dvd_trans h2N h with ⟨m, hm⟩
    omega

private theorem gsdc_gkks_global_inconsistency (N : ℕ) (hN : 2 ≤ N) :
    (¬ ∃ p : ℤ, ((N : ℤ) ∣ (2 * p)) ∧ ((N : ℤ) ∣ (2 * p + ((N : ℤ) - 1)))) ∧
    (¬ ∃ p : ℤ, ((N : ℤ) ∣ (2 * p)) ∧ ((N : ℤ) ∣ (2 * p - ((N : ℤ) - 1)))) := by
  have hndvd : ¬ ((N : ℤ) ∣ ((N : ℤ) - 1)) := by
    rintro ⟨m, hm⟩
    rcases le_or_gt m 0 with hm0 | hm1
    · nlinarith
    · have hm1' : (1 : ℤ) ≤ m := by omega
      nlinarith
  constructor
  · rintro ⟨p, ⟨q1, hq1⟩, ⟨q2, hq2⟩⟩
    apply hndvd
    exact ⟨q2 - q1, by linear_combination hq2 - hq1⟩
  · rintro ⟨p, ⟨q1, hq1⟩, ⟨q2, hq2⟩⟩
    apply hndvd
    exact ⟨q1 - q2, by linear_combination hq1 - hq2⟩

/-- Fractional instanton anomaly phase `exp(2π i k / N)` under `θ → θ + 2π` with `Q = k / N`. -/
noncomputable def gsdcAnomalyPhase (N : ℕ) (k : ℤ) : ℂ :=
  Vibe.Base.RealAnalysis.phaseC (2 * Real.pi * (k : ℝ) / (N : ℝ))

private theorem gsdc_phaseC_two_pi_int (q : ℤ) :
    Vibe.Base.RealAnalysis.phaseC (2 * Real.pi * (q : ℝ)) = 1 := by
  have hc2pi : Real.cos (2 * Real.pi) = 1 := by
    have h := Vibe.Base.RealAnalysis.cos_add_two_pi 0
    rw [zero_add, Real.cos_zero] at h
    exact h
  have hs2pi : Real.sin (2 * Real.pi) = 0 := by
    have h := Real.sin_sq_add_cos_sq (2 * Real.pi)
    rw [hc2pi] at h
    nlinarith
  have h1 : Vibe.Base.RealAnalysis.phaseC (2 * Real.pi) = 1 := by
    rw [Vibe.Base.RealAnalysis.phaseC_eq, hc2pi, hs2pi]
    simp
  have hnat : ∀ n : ℕ, Vibe.Base.RealAnalysis.phaseC (2 * Real.pi * (n : ℝ)) = 1 := by
    intro n
    induction n with
    | zero =>
      simp only [Nat.cast_zero, mul_zero]
      exact Vibe.Base.RealAnalysis.phaseC_zero
    | succ m ih =>
      have harg : 2 * Real.pi * ((m + 1 : ℕ) : ℝ) = 2 * Real.pi * (m : ℝ) + 2 * Real.pi := by
        push_cast; ring
      rw [harg, ← Vibe.Base.RealAnalysis.phaseC_mul, ih, h1, one_mul]
  cases q with
  | ofNat n => exact hnat n
  | negSucc n =>
    have hpos := hnat (n + 1)
    have harg : 2 * Real.pi * (Int.negSucc n : ℝ) = -(2 * Real.pi * ((n + 1 : ℕ) : ℝ)) := by
      simp only [Int.cast_negSucc, Nat.cast_add, Nat.cast_one]
      ring
    rw [harg]
    have hmul := Vibe.Base.RealAnalysis.phaseC_mul_neg (2 * Real.pi * ((n + 1 : ℕ) : ℝ))
    rw [hpos, one_mul] at hmul
    exact hmul

private theorem gsdc_phaseC_ne_one_of_open_two_pi (θ : ℝ) (h0 : 0 < θ) (h2pi : θ < 2 * Real.pi) :
    Vibe.Base.RealAnalysis.phaseC θ ≠ 1 := by
  intro hEq
  have hRe : Real.cos θ = 1 := by
    have h := congrArg Complex.re hEq
    rw [Vibe.Base.RealAnalysis.phaseC_re, Complex.one_re] at h
    exact h
  have hPiPos : 0 < Real.pi := Real.pi_pos
  rcases le_or_gt θ Real.pi with hle | hgt
  · have habs : |θ| ≤ Real.pi := by
      rw [abs_of_pos h0]; exact hle
    have hJ := Vibe.Base.RealAnalysis.one_sub_cos_ge_jordan θ habs
    have hpos : 0 < (2 / Real.pi ^ 2) * θ ^ 2 := by positivity
    linarith
  · let φ : ℝ := θ - 2 * Real.pi
    have hφneg : φ < 0 := by linarith
    have hφgt : -Real.pi < φ := by linarith
    have habs : |φ| ≤ Real.pi := by
      rw [abs_of_neg hφneg]; linarith
    have hJ := Vibe.Base.RealAnalysis.one_sub_cos_ge_jordan φ habs
    have hcosEq : Real.cos φ = Real.cos θ := by
      have h := Vibe.Base.RealAnalysis.cos_add_two_pi φ
      have harg : φ + 2 * Real.pi = θ := by simp [φ]
      rw [harg] at h
      exact h.symm
    have hφsq : 0 < φ ^ 2 := by nlinarith
    have hpos : 0 < (2 / Real.pi ^ 2) * φ ^ 2 := by positivity
    linarith

private theorem gsdc_anomaly_phase_ne_one (N : ℕ) (hN : 2 ≤ N) (k : ℤ)
    (hndvd : ¬ ((N : ℤ) ∣ k)) :
    gsdcAnomalyPhase N k ≠ 1 := by
  have hNposN : 0 < N := by omega
  have hNposZ : (0 : ℤ) < (N : ℤ) := by omega
  have hNposR : (0 : ℝ) < (N : ℝ) := by exact_mod_cast hNposZ
  have hqr : ∃ (q r : ℤ), 0 ≤ r ∧ r < (N : ℤ) ∧ k = (N : ℤ) * q + r := by
    cases k with
    | ofNat m =>
      have hdm := Nat.div_add_mod m N
      have hlt : m % N < N := Nat.mod_lt m hNposN
      refine ⟨((m / N : ℕ) : ℤ), ((m % N : ℕ) : ℤ), by omega, by omega, ?_⟩
      change (m : ℤ) = (N : ℤ) * ((m / N : ℕ) : ℤ) + ((m % N : ℕ) : ℤ)
      exact_mod_cast hdm.symm
    | negSucc m =>
      have hdm := Nat.div_add_mod (m + 1) N
      have hlt : (m + 1) % N < N := Nat.mod_lt (m + 1) hNposN
      have hns : Int.negSucc m = -((m + 1 : ℕ) : ℤ) := by
        rw [Int.negSucc_eq]
        push_cast
        ring
      by_cases hrem : (m + 1) % N = 0
      · refine ⟨-(((m + 1) / N : ℕ) : ℤ), 0, le_rfl, by omega, ?_⟩
        have hm : N * ((m + 1) / N) = m + 1 := by omega
        have hmZ : (N : ℤ) * (((m + 1) / N : ℕ) : ℤ) = ((m + 1 : ℕ) : ℤ) := by
          exact_mod_cast hm
        linarith
      · refine ⟨-((((m + 1) / N : ℕ) : ℤ) + 1), (N : ℤ) - (((m + 1) % N : ℕ) : ℤ),
          by omega, by omega, ?_⟩
        have hmZ : (N : ℤ) * (((m + 1) / N : ℕ) : ℤ) + (((m + 1) % N : ℕ) : ℤ) =
            ((m + 1 : ℕ) : ℤ) := by
          exact_mod_cast hdm
        linarith
  rcases hqr with ⟨q, r, hr_nonneg, hr_lt, hk_eq⟩
  have hr_ne : r ≠ 0 := by
    intro h0
    apply hndvd
    exact ⟨q, by linarith⟩
  have hr_pos : 0 < r := lt_of_le_of_ne hr_nonneg (Ne.symm hr_ne)
  have harg : 2 * Real.pi * (k : ℝ) / (N : ℝ) =
      2 * Real.pi * (q : ℝ) + 2 * Real.pi * (r : ℝ) / (N : ℝ) := by
    have hkR : (k : ℝ) = (N : ℝ) * (q : ℝ) + (r : ℝ) := by exact_mod_cast hk_eq
    rw [hkR]
    field_simp [ne_of_gt hNposR]
  unfold gsdcAnomalyPhase
  rw [harg, ← Vibe.Base.RealAnalysis.phaseC_mul, gsdc_phaseC_two_pi_int q, one_mul]
  have hr_posR : (0 : ℝ) < (r : ℝ) := by exact_mod_cast hr_pos
  have hr_ltR : (r : ℝ) < (N : ℝ) := by exact_mod_cast hr_lt
  have hPiPos : 0 < Real.pi := Real.pi_pos
  have htheta_pos : 0 < 2 * Real.pi * (r : ℝ) / (N : ℝ) := by positivity
  have htheta_lt : 2 * Real.pi * (r : ℝ) / (N : ℝ) < 2 * Real.pi := by
    rw [div_lt_iff₀ hNposR]
    nlinarith
  exact gsdc_phaseC_ne_one_of_open_two_pi _ htheta_pos htheta_lt

private theorem gsdc_gkks_odd_cancellable (N : ℕ) (hN : 3 ≤ N) (hOdd : N % 2 = 1) :
    let p : ℤ := ((N - 1) / 2 : ℕ)
    (N : ℤ) ∣ (2 * p - ((N : ℤ) - 1)) ∧ gsdcAnomalyPhase N (2 * p - ((N : ℤ) - 1)) = 1 := by
  dsimp only
  have h0 : 2 * (((N - 1) / 2 : ℕ) : ℤ) - ((N : ℤ) - 1) = 0 := by omega
  rw [h0]
  refine ⟨dvd_zero _, ?_⟩
  unfold gsdcAnomalyPhase
  simp only [Int.cast_zero, mul_zero, zero_div]
  exact Vibe.Base.RealAnalysis.phaseC_zero

/-- **Headline Theorem 1 (`1`-Form `ℤ₃` Center Symmetry, `'t Hooft` Braiding, `w₂` Cup-Square, and GKKS Mixed `θ = π` Anomaly):**
    1. Exact topological invariance of the codimension-2 Gukov-Witten surface operator
       `U_g(Σ₂; F)` under arbitrary 3-cell boundary deformations `Σ₂ ↦ Σ₂ + ∂₃ c₃` on any finite
       cellular complex whenever `F` satisfies the discrete Bianchi identity `∂₃ᵀ F = 0` (which
       holds identically for any curvature `F = ∂₂ᵀ A` when `∂₂ * ∂₃ = 0`).
    2. Exact 4D Wilson-`'t Hooft` braiding commutation relation
       `W(C) U_g(Λ) = ω^{g · Link(C, Λ)} U_g(Λ) W(C)` with nontrivial braiding phase `ω^{g} ≠ 1`
       for `g ≠ 0` and unit linking `Link(C, Λ) = 1`.
    3. Exact `T⁴` cup-square integrality and evenness proved from the explicit `6 × 6` symmetric
       zero-diagonal intersection matrix `gsdcT4IntersectionMat`:
       `∫_{T⁴} B ∪ B = ∑_{i,j} I_{ij} B_i B_j = 2 𝒫(B) ≡ 0 mod 2` on spin `T⁴`, with unit-flux
       witness `B₁ = (1, 1, 0, 0, 0, 0)` giving `𝒫(B₁) = 1` and `∫_{T⁴} B₁ ∪ B₁ = 2`.
    4. Exact Gaiotto-Kapustin-Komargodski-Seiberg (2017) mixed `θ = π` `CP × ℤ_N^{(1)}` `'t Hooft`
       anomaly with local topological counterterm `p ∈ ℤ`:
       - For every even `N ≥ 2` (certified at `N = 2` and `N = 4`), no counterterm `p ∈ ℤ` cancels
         the `θ = π` `CP` phase (`N ∤ (2 p + N - 1)` and `phase ≠ 1`), obstructing any trivial
         gapped `CP`-symmetric vacuum at `θ = π` (`Z = phase * Z → Z = 0`).
       - For every odd `N ≥ 3` (certified at `N = 3`), the local counterterm `p = (N - 1) / 2`
         cancels the `θ = π` `CP` phase (`N ∣ (2 p - (N - 1))` and `phase = 1`), while exact GKKS
         global inconsistency holds across all `N ≥ 2` (`¬ ∃ p, N ∣ 2 p ∧ N ∣ (2 p ± (N - 1))`,
         obstructing a single trivial gapped phase connecting `θ = 0` and `θ = π`), alongside
         `θ → θ + 2π` periodicity breaking `exp(2π i k / N) ≠ 1` whenever `N ∤ k`. -/
theorem thm_gsdc_one_form_z3_center_thooft_braiding_and_mixed_anomaly :
    (∀ {n₁ n₂ n₃ : ℕ} (d2 : Matrix (Fin n₁) (Fin n₂) (ZMod 3))
        (d3 : Matrix (Fin n₂) (Fin n₃) (ZMod 3)),
        d2 * d3 = 0 →
        ∀ (A : Fin n₁ → ZMod 3), gsdcBianchiClosed d3 (gsdcCurvature d2 A)) ∧
    (∀ {n₂ n₃ : ℕ} (d3 : Matrix (Fin n₂) (Fin n₃) (ZMod 3))
        (g : ZMod 3) (sigma2 F : Fin n₂ → ZMod 3) (c3 : Fin n₃ → ZMod 3),
        gsdcBianchiClosed d3 F →
        gsdcSurfacePhase g (gsdcSurfaceDeform d3 sigma2 c3) F = gsdcSurfacePhase g sigma2 F) ∧
    (∀ {n₁ : ℕ} (g : ZMod 3) (C Λ : Fin n₁ → ZMod 3) (ψ : (Fin n₁ → ZMod 3) → ℂ)
        (A : Fin n₁ → ZMod 3),
        gsdcWilsonOp C (gsdcThooftOp g Λ ψ) A =
          gsdcOmegaZMod (g * gsdcLink C Λ) * gsdcThooftOp g Λ (gsdcWilsonOp C ψ) A) ∧
    (∀ g : ZMod 3, gsdcOmegaZMod g = 1 ↔ g = 0) ∧
    ((gsdcT4IntersectionMatᵀ = gsdcT4IntersectionMat ∧
        ∀ i : Fin 6, gsdcT4IntersectionMat i i = 0) ∧
      ∀ B : GsdcT4Flux,
        gsdcCupSquareT4 B = 2 * gsdcPontryaginHalfT4 B ∧ gsdcCupSquareT4 B % 2 = 0) ∧
    (let B1 : GsdcT4Flux := ⟨1, 1, 0, 0, 0, 0⟩;
     gsdcPontryaginHalfT4 B1 = 1 ∧ gsdcCupSquareT4 B1 = 2 ∧
     gsdcAnomalyPhase 2 (gsdcPontryaginHalfT4 B1) = -1 ∧
     gsdcAnomalyPhase 2 (gsdcPontryaginHalfT4 B1) ≠ 1 ∧
     gsdcAnomalyPhase 3 (gsdcPontryaginHalfT4 B1) ≠ 1 ∧
     gsdcAnomalyPhase 3 (-(2 : ℤ) * gsdcPontryaginHalfT4 B1) ≠ 1 ∧
     (∀ p : ℤ, ¬ ((2 : ℤ) ∣ (2 * p + 1)) ∧ gsdcAnomalyPhase 2 (2 * p + 1) ≠ 1) ∧
     (∀ p : ℤ, ¬ ((4 : ℤ) ∣ (2 * p + 3)) ∧ gsdcAnomalyPhase 4 (2 * p + 3) ≠ 1) ∧
     ((3 : ℤ) ∣ (2 * (1 : ℤ) - 2) ∧ gsdcAnomalyPhase 3 (2 * (1 : ℤ) - 2) = 1 ∧
       ¬ ∃ p : ℤ, ((3 : ℤ) ∣ (2 * p)) ∧ ((3 : ℤ) ∣ (2 * p + 2)))) ∧
    ((∀ (N : ℕ), 2 ≤ N → N % 2 = 0 → ∀ (p : ℤ),
        ¬ ((N : ℤ) ∣ (2 * p + ((N : ℤ) - 1))) ∧
        gsdcAnomalyPhase N (2 * p + ((N : ℤ) - 1)) ≠ 1 ∧
        ∀ Z : ℂ, Z = gsdcAnomalyPhase N (2 * p + ((N : ℤ) - 1)) * Z → Z = 0) ∧
     (∀ (N : ℕ), 3 ≤ N → N % 2 = 1 →
        let p : ℤ := ((N - 1) / 2 : ℕ)
        (N : ℤ) ∣ (2 * p - ((N : ℤ) - 1)) ∧ gsdcAnomalyPhase N (2 * p - ((N : ℤ) - 1)) = 1) ∧
     (∀ (N : ℕ), 2 ≤ N →
        (¬ ∃ p : ℤ, ((N : ℤ) ∣ (2 * p)) ∧ ((N : ℤ) ∣ (2 * p + ((N : ℤ) - 1)))) ∧
        (¬ ∃ p : ℤ, ((N : ℤ) ∣ (2 * p)) ∧ ((N : ℤ) ∣ (2 * p - ((N : ℤ) - 1)))) ∧
        ∀ (k : ℤ), ¬ ((N : ℤ) ∣ k) → gsdcAnomalyPhase N k ≠ 1)) := by
  refine ⟨?_, ?_, ?_, gsdcOmegaZMod_eq_one_iff, ?_, ?_, ?_⟩
  · intro n₁ n₂ n₃ d2 d3 hchain A t
    unfold gsdcCurvature
    calc ∑ p : Fin n₂, d3 p t * ∑ e : Fin n₁, d2 e p * A e
        = ∑ p : Fin n₂, ∑ e : Fin n₁, d3 p t * (d2 e p * A e) := by
          refine Finset.sum_congr rfl ?_
          intro p _
          rw [Finset.mul_sum]
      _ = ∑ e : Fin n₁, ∑ p : Fin n₂, (d2 e p * d3 p t) * A e := by
          rw [Finset.sum_comm]
          refine Finset.sum_congr rfl ?_
          intro e _
          refine Finset.sum_congr rfl ?_
          intro p _
          ring
      _ = ∑ e : Fin n₁, ((d2 * d3) e t) * A e := by
          refine Finset.sum_congr rfl ?_
          intro e _
          rw [← Finset.sum_mul, Matrix.mul_apply]
      _ = 0 := by
          simp [hchain]
  · intro n₂ n₃ d3 g sigma2 F c3 hBianchi
    unfold gsdcSurfacePhase gsdcSurfaceDeform
    congr 2
    have hsum :
        (∑ p : Fin n₂, (sigma2 p + ∑ t : Fin n₃, d3 p t * c3 t) * F p) =
          (∑ p : Fin n₂, sigma2 p * F p) +
          (∑ t : Fin n₃, c3 t * ∑ p : Fin n₂, d3 p t * F p) := by
      calc ∑ p : Fin n₂, (sigma2 p + ∑ t : Fin n₃, d3 p t * c3 t) * F p
          = (∑ p : Fin n₂, sigma2 p * F p) +
            ∑ p : Fin n₂, (∑ t : Fin n₃, d3 p t * c3 t) * F p := by
            rw [← Finset.sum_add_distrib]
            refine Finset.sum_congr rfl ?_
            intro p _
            ring
        _ = (∑ p : Fin n₂, sigma2 p * F p) +
            ∑ p : Fin n₂, ∑ t : Fin n₃, c3 t * (d3 p t * F p) := by
            congr 1
            refine Finset.sum_congr rfl ?_
            intro p _
            rw [Finset.sum_mul]
            refine Finset.sum_congr rfl ?_
            intro t _
            ring
        _ = (∑ p : Fin n₂, sigma2 p * F p) +
            ∑ t : Fin n₃, c3 t * ∑ p : Fin n₂, d3 p t * F p := by
            congr 1
            rw [Finset.sum_comm]
            refine Finset.sum_congr rfl ?_
            intro t _
            rw [Finset.mul_sum]
    rw [hsum]
    have hzero : (∑ t : Fin n₃, c3 t * ∑ p : Fin n₂, d3 p t * F p) = 0 := by
      refine Finset.sum_eq_zero ?_
      intro t _
      rw [hBianchi t, mul_zero]
    rw [hzero, add_zero]
  · intro n₁ g C Λ ψ A
    unfold gsdcWilsonOp gsdcThooftOp gsdcLink
    have hlin :
        (∑ e : Fin n₁, C e * A e) =
          g * (∑ e : Fin n₁, C e * Λ e) + ∑ e : Fin n₁, C e * (A e - g * Λ e) := by
      rw [Finset.mul_sum, ← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl ?_
      intro e _
      ring
    rw [hlin, gsdcOmegaZMod_add, mul_assoc]
  · refine ⟨gsdc_t4_intersection_symm_diag, fun B => ?_⟩
    have hEq := gsdc_cup_square_eq_two_pontryagin B
    exact ⟨hEq, by rw [hEq]; omega⟩
  · dsimp only
    have hP : gsdcPontryaginHalfT4 ⟨1, 1, 0, 0, 0, 0⟩ = 1 := by
      simp [gsdcPontryaginHalfT4]
    have hC : gsdcCupSquareT4 ⟨1, 1, 0, 0, 0, 0⟩ = 2 := by
      rw [gsdc_cup_square_eq_two_pontryagin, hP]
      norm_num
    have hN2 : gsdcAnomalyPhase 2 1 = -1 := by
      unfold gsdcAnomalyPhase
      have harg : 2 * Real.pi * ((1 : ℤ) : ℝ) / ((2 : ℕ) : ℝ) = Real.pi := by
        push_cast; ring
      rw [harg, Vibe.Base.RealAnalysis.phaseC_eq, Real.cos_pi, Real.sin_pi]
      simp
    have hN2ne : (-1 : ℂ) ≠ 1 := by
      intro h
      have hre := congrArg Complex.re h
      simp only [Complex.neg_re, Complex.one_re] at hre
      norm_num at hre
    have hN3_1 : gsdcAnomalyPhase 3 1 ≠ 1 :=
      gsdc_anomaly_phase_ne_one 3 (by omega) 1 (by omega)
    have hN3_m2 : gsdcAnomalyPhase 3 (-2) ≠ 1 :=
      gsdc_anomaly_phase_ne_one 3 (by omega) (-2) (by omega)
    have hEven2 : ∀ p : ℤ, ¬ ((2 : ℤ) ∣ (2 * p + 1)) ∧ gsdcAnomalyPhase 2 (2 * p + 1) ≠ 1 := by
      intro p
      have hd : ¬ ((2 : ℤ) ∣ (2 * p + 1)) := by rintro ⟨m, hm⟩; omega
      exact ⟨hd, gsdc_anomaly_phase_ne_one 2 (by omega) (2 * p + 1) (by simp [hd])⟩
    have hEven4 : ∀ p : ℤ, ¬ ((4 : ℤ) ∣ (2 * p + 3)) ∧ gsdcAnomalyPhase 4 (2 * p + 3) ≠ 1 := by
      intro p
      have hd : ¬ ((4 : ℤ) ∣ (2 * p + 3)) := by rintro ⟨m, hm⟩; omega
      exact ⟨hd, gsdc_anomaly_phase_ne_one 4 (by omega) (2 * p + 3) (by simp [hd])⟩
    have hOdd3 :
        (3 : ℤ) ∣ (2 * (1 : ℤ) - 2) ∧ gsdcAnomalyPhase 3 (2 * (1 : ℤ) - 2) = 1 ∧
        ¬ ∃ p : ℤ, ((3 : ℤ) ∣ (2 * p)) ∧ ((3 : ℤ) ∣ (2 * p + 2)) := by
      refine ⟨by norm_num, ?_, ?_⟩
      · have h0 : (2 * (1 : ℤ) - 2) = 0 := by omega
        rw [h0]
        unfold gsdcAnomalyPhase
        simp only [Int.cast_zero, mul_zero, zero_div]
        exact Vibe.Base.RealAnalysis.phaseC_zero
      · rintro ⟨p, ⟨q1, hq1⟩, ⟨q2, hq2⟩⟩
        omega
    rw [hP, hC]
    refine ⟨rfl, rfl, hN2, by rw [hN2]; exact hN2ne, hN3_1, ?_, hEven2, hEven4, hOdd3⟩
    simpa using hN3_m2
  · refine ⟨?_, gsdc_gkks_odd_cancellable, ?_⟩
    · intro N hN hEven p
      have hndvd := (gsdc_gkks_even_uncancellable N hN hEven p).1
      have hne := gsdc_anomaly_phase_ne_one N hN (2 * p + ((N : ℤ) - 1)) hndvd
      refine ⟨hndvd, hne, ?_⟩
      intro Z hZ
      have hfac : (1 - gsdcAnomalyPhase N (2 * p + ((N : ℤ) - 1))) * Z = 0 := by
        linear_combination hZ
      rcases mul_eq_zero.mp hfac with h1 | h2
      · exact absurd (sub_eq_zero.mp h1).symm hne
      · exact h2
    · intro N hN
      have hg := gsdc_gkks_global_inconsistency N hN
      exact ⟨hg.1, hg.2, fun k hndvd => gsdc_anomaly_phase_ne_one N hN k hndvd⟩

/-! ## Section 2: Finite Group Hopf Algebras `ℝ[G]` and Non-Invertible `ℤ₃` Kramers-Wannier Fusion -/

/-- Self-contained finite group law used to construct concrete finite group Hopf algebras `ℝ[G]`. -/
structure GsdcGroupLaw (G : Type*) where
  mul : G → G → G
  one : G
  inv : G → G
  mul_assoc : ∀ a b c : G, mul (mul a b) c = mul a (mul b c)
  one_mul : ∀ a : G, mul one a = a
  mul_one : ∀ a : G, mul a one = a
  inv_mul_cancel : ∀ a : G, mul (inv a) a = one
  mul_inv_cancel : ∀ a : G, mul a (inv a) = one

private theorem gsdc_group_inv_inv {G : Type*} (L : GsdcGroupLaw G) (a : G) :
    L.inv (L.inv a) = a := by
  calc L.inv (L.inv a)
      = L.mul (L.inv (L.inv a)) L.one := (L.mul_one _).symm
    _ = L.mul (L.inv (L.inv a)) (L.mul (L.inv a) a) := by rw [L.inv_mul_cancel]
    _ = L.mul (L.mul (L.inv (L.inv a)) (L.inv a)) a := (L.mul_assoc _ _ _).symm
    _ = L.mul L.one a := by rw [L.inv_mul_cancel]
    _ = a := L.one_mul a

private theorem gsdc_group_mul_left_cancel {G : Type*} (L : GsdcGroupLaw G) (a b c : G) :
    L.mul a b = L.mul a c ↔ b = c := by
  constructor
  · intro h
    calc b = L.mul L.one b := (L.one_mul b).symm
      _ = L.mul (L.mul (L.inv a) a) b := by rw [L.inv_mul_cancel]
      _ = L.mul (L.inv a) (L.mul a b) := L.mul_assoc _ _ _
      _ = L.mul (L.inv a) (L.mul a c) := by rw [h]
      _ = L.mul (L.mul (L.inv a) a) c := (L.mul_assoc _ _ _).symm
      _ = L.mul L.one c := by rw [L.inv_mul_cancel]
      _ = c := L.one_mul c
  · intro h; rw [h]

private theorem gsdc_group_mul_right_cancel {G : Type*} (L : GsdcGroupLaw G) (a b c : G) :
    L.mul a c = L.mul b c ↔ a = b := by
  constructor
  · intro h
    calc a = L.mul a L.one := (L.mul_one a).symm
      _ = L.mul a (L.mul c (L.inv c)) := by rw [L.mul_inv_cancel]
      _ = L.mul (L.mul a c) (L.inv c) := (L.mul_assoc _ _ _).symm
      _ = L.mul (L.mul b c) (L.inv c) := by rw [h]
      _ = L.mul b (L.mul c (L.inv c)) := L.mul_assoc _ _ _
      _ = L.mul b L.one := by rw [L.mul_inv_cancel]
      _ = b := L.mul_one b
  · intro h; rw [h]

private theorem gsdc_group_inv_mul {G : Type*} (L : GsdcGroupLaw G) (a b : G) :
    L.inv (L.mul a b) = L.mul (L.inv b) (L.inv a) := by
  rw [← gsdc_group_mul_right_cancel L _ _ (L.mul a b), L.inv_mul_cancel]
  symm
  calc L.mul (L.mul (L.inv b) (L.inv a)) (L.mul a b)
      = L.mul (L.inv b) (L.mul (L.inv a) (L.mul a b)) := L.mul_assoc _ _ _
    _ = L.mul (L.inv b) (L.mul (L.mul (L.inv a) a) b) := by rw [← L.mul_assoc (L.inv a)]
    _ = L.mul (L.inv b) (L.mul L.one b) := by rw [L.inv_mul_cancel]
    _ = L.mul (L.inv b) b := by rw [L.one_mul]
    _ = L.one := L.inv_mul_cancel b

/-- Group algebra multiplication `m : (H ⊗ H) → H` via convolution `m(T)(k) = ∑_g T(g, g⁻¹ k)`. -/
def gsdcHopfMul {G : Type*} [Fintype G] (L : GsdcGroupLaw G)
    (T : G × G → ℝ) : G → ℝ :=
  fun k => ∑ g : G, T (g, L.mul (L.inv g) k)

/-- Convolution product `(f * h)(k) = ∑_g f(g) h(g⁻¹ k)` in `ℝ[G]`. -/
def gsdcHopfConv {G : Type*} [Fintype G] (L : GsdcGroupLaw G)
    (f h : G → ℝ) : G → ℝ :=
  fun k => ∑ g : G, f g * h (L.mul (L.inv g) k)

/-- Tensor-square convolution product on `ℝ[G] ⊗ ℝ[G]`. -/
def gsdcHopfTensorConv {G : Type*} [Fintype G] (L : GsdcGroupLaw G)
    (T₁ T₂ : G × G → ℝ) : G × G → ℝ :=
  fun xy => ∑ g₁ : G, ∑ g₂ : G,
    T₁ (g₁, g₂) * T₂ (L.mul (L.inv g₁) xy.1, L.mul (L.inv g₂) xy.2)

/-- Group algebra unit `η(c) = c · e₁`. -/
def gsdcHopfUnit {G : Type*} [DecidableEq G] (L : GsdcGroupLaw G)
    (c : ℝ) : G → ℝ :=
  fun g => if g = L.one then c else 0

/-- Diagonal coproduct `Δ(e_g) = e_g ⊗ e_g`. -/
def gsdcHopfDelta {G : Type*} [DecidableEq G] (f : G → ℝ) : G × G → ℝ :=
  fun gh => if gh.1 = gh.2 then f gh.1 else 0

/-- Counit `ε(f) = ∑_g f(g)`. -/
def gsdcHopfCounit {G : Type*} [Fintype G] (f : G → ℝ) : ℝ :=
  ∑ g : G, f g

/-- Group algebra antipode `S(e_g) = e_{g⁻¹}`, i.e. `(S f)(g) = f(g⁻¹)`. -/
def gsdcHopfAntipode {G : Type*} (L : GsdcGroupLaw G) (f : G → ℝ) : G → ℝ :=
  fun g => f (L.inv g)

/-- `(Δ ⊗ id) ∘ Δ` on `ℝ[G]`. -/
def gsdcHopfDeltaLeft {G : Type*} [DecidableEq G] (f : G → ℝ) : G × G × G → ℝ :=
  fun abc => if abc.1 = abc.2.1 then gsdcHopfDelta f (abc.1, abc.2.2) else 0

/-- `(id ⊗ Δ) ∘ Δ` on `ℝ[G]`. -/
def gsdcHopfDeltaRight {G : Type*} [DecidableEq G] (f : G → ℝ) : G × G × G → ℝ :=
  fun abc => if abc.2.1 = abc.2.2 then gsdcHopfDelta f (abc.1, abc.2.1) else 0

/-- Concrete cyclic group law `ℤ₃` on `ZMod 3`. -/
def gsdcZ3Group : GsdcGroupLaw (ZMod 3) where
  mul := fun a b => a + b
  one := 0
  inv := fun a => -a
  mul_assoc := fun a b c => add_assoc a b c
  one_mul := fun a => zero_add a
  mul_one := fun a => add_zero a
  inv_mul_cancel := fun a => neg_add_cancel a
  mul_inv_cancel := fun a => add_neg_cancel a

/-- Explicit multiplication table of the non-Abelian symmetric group `S₃` on `Fin 6`:
    `0 = e`, `1 = (123)`, `2 = (132)`, `3 = (12)`, `4 = (23)`, `5 = (13)`. -/
def gsdcS3Mul (a b : Fin 6) : Fin 6 :=
  match a.val, b.val with
  | 0, _ => b
  | _, 0 => a
  | 1, 1 => 2 | 1, 2 => 0 | 1, 3 => 5 | 1, 4 => 3 | 1, 5 => 4
  | 2, 1 => 0 | 2, 2 => 1 | 2, 3 => 4 | 2, 4 => 5 | 2, 5 => 3
  | 3, 1 => 4 | 3, 2 => 5 | 3, 3 => 0 | 3, 4 => 1 | 3, 5 => 2
  | 4, 1 => 5 | 4, 2 => 3 | 4, 3 => 2 | 4, 4 => 0 | 4, 5 => 1
  | 5, 1 => 3 | 5, 2 => 4 | 5, 3 => 1 | 5, 4 => 2 | 5, 5 => 0
  | _, _ => 0

/-- Explicit inverse table for `S₃` on `Fin 6`. -/
def gsdcS3Inv (a : Fin 6) : Fin 6 :=
  match a.val with
  | 0 => 0
  | 1 => 2
  | 2 => 1
  | 3 => 3
  | 4 => 4
  | _ => 5

/-- Concrete non-Abelian symmetric group `S₃` (`|S₃| = 6`) group law. -/
def gsdcS3Group : GsdcGroupLaw (Fin 6) where
  mul := gsdcS3Mul
  one := 0
  inv := gsdcS3Inv
  mul_assoc := by decide
  one_mul := by decide
  mul_one := by decide
  inv_mul_cancel := by decide
  mul_inv_cancel := by decide

private theorem gsdc_hopf_coassoc {G : Type*} [DecidableEq G] (f : G → ℝ) :
    gsdcHopfDeltaLeft f = gsdcHopfDeltaRight f := by
  funext ⟨a, b, c⟩
  unfold gsdcHopfDeltaLeft gsdcHopfDeltaRight gsdcHopfDelta
  dsimp only
  by_cases hab : a = b
  · subst hab; simp
  · simp [hab]

private theorem gsdc_hopf_counit {G : Type*} [Fintype G] [DecidableEq G] (f : G → ℝ) :
    (∀ b : G, ∑ a : G, gsdcHopfDelta f (a, b) = f b) ∧
    (∀ a : G, ∑ b : G, gsdcHopfDelta f (a, b) = f a) := by
  constructor
  · intro b
    simp [gsdcHopfDelta]
  · intro a
    simp [gsdcHopfDelta]

private theorem gsdc_hopf_bialgebra {G : Type*} [Fintype G] [DecidableEq G]
    (L : GsdcGroupLaw G) (f h : G → ℝ) :
    gsdcHopfDelta (gsdcHopfConv L f h) =
      gsdcHopfTensorConv L (gsdcHopfDelta f) (gsdcHopfDelta h) := by
  funext ⟨x, y⟩
  unfold gsdcHopfDelta gsdcHopfConv gsdcHopfTensorConv
  dsimp only
  have hinner : ∀ g₁ : G,
      (∑ g₂ : G, (if g₁ = g₂ then f g₁ else 0) *
        (if L.mul (L.inv g₁) x = L.mul (L.inv g₂) y then h (L.mul (L.inv g₁) x) else 0)) =
      if x = y then f g₁ * h (L.mul (L.inv g₁) x) else 0 := by
    intro g₁
    have hcollapse :
        (∑ g₂ : G, (if g₁ = g₂ then f g₁ else 0) *
          (if L.mul (L.inv g₁) x = L.mul (L.inv g₂) y then h (L.mul (L.inv g₁) x) else 0)) =
        f g₁ * (if L.mul (L.inv g₁) x = L.mul (L.inv g₁) y then h (L.mul (L.inv g₁) x) else 0) := by
      have hterm : ∀ g₂ : G,
          (if g₁ = g₂ then f g₁ else 0) *
            (if L.mul (L.inv g₁) x = L.mul (L.inv g₂) y then h (L.mul (L.inv g₁) x) else 0) =
          if g₁ = g₂ then
            f g₁ * (if L.mul (L.inv g₁) x = L.mul (L.inv g₂) y then h (L.mul (L.inv g₁) x) else 0)
          else 0 := by
        intro g₂; split_ifs <;> ring
      simp only [hterm, Finset.sum_ite_eq, Finset.mem_univ, ite_true]
    rw [hcollapse]
    by_cases hxy : x = y
    · subst hxy
      rw [ite_eq_left rfl, ite_eq_left rfl]
    · have hmulne : L.mul (L.inv g₁) x ≠ L.mul (L.inv g₁) y :=
        mt (gsdc_group_mul_left_cancel L (L.inv g₁) x y).mp hxy
      rw [ite_eq_right hmulne, ite_eq_right hxy, mul_zero]
  simp_rw [hinner]
  by_cases hxy : x = y
  · simp [hxy]
  · simp [hxy]

private theorem gsdc_hopf_antipode {G : Type*} [Fintype G] [DecidableEq G]
    (L : GsdcGroupLaw G) (f : G → ℝ) :
    gsdcHopfMul L (fun ab => gsdcHopfDelta f (L.inv ab.1, ab.2)) =
      gsdcHopfUnit L (gsdcHopfCounit f) ∧
    gsdcHopfMul L (fun ab => gsdcHopfDelta f (ab.1, L.inv ab.2)) =
      gsdcHopfUnit L (gsdcHopfCounit f) := by
  let invEquiv : G ≃ G :=
    ⟨L.inv, L.inv, gsdc_group_inv_inv L, gsdc_group_inv_inv L⟩
  constructor
  · funext k
    unfold gsdcHopfMul gsdcHopfDelta gsdcHopfUnit gsdcHopfCounit
    dsimp only
    have hcond : ∀ g : G, L.inv g = L.mul (L.inv g) k ↔ k = L.one := by
      intro g
      constructor
      · intro h
        have h' : L.mul (L.inv g) L.one = L.mul (L.inv g) k := by rw [L.mul_one]; exact h
        exact ((gsdc_group_mul_left_cancel L (L.inv g) L.one k).mp h').symm
      · intro h
        rw [h, L.mul_one]
    simp_rw [hcond]
    by_cases hk : k = L.one
    · simp only [ite_eq_left hk]
      exact Fintype.sum_equiv invEquiv (fun g => f (L.inv g)) f (fun _ => rfl)
    · simp [hk]
  · funext k
    unfold gsdcHopfMul gsdcHopfDelta gsdcHopfUnit gsdcHopfCounit
    dsimp only
    have hcond : ∀ g : G, g = L.inv (L.mul (L.inv g) k) ↔ k = L.one := by
      intro g
      rw [gsdc_group_inv_mul L (L.inv g) k, gsdc_group_inv_inv L g]
      have h1inv : L.inv L.one = L.one := by
        have := L.mul_one (L.inv L.one)
        rw [L.inv_mul_cancel] at this
        exact this.symm
      constructor
      · intro h
        have h' : L.mul L.one g = L.mul (L.inv k) g := by rw [L.one_mul]; exact h
        have h2 := (gsdc_group_mul_right_cancel L L.one (L.inv k) g).mp h'
        have h3 := congrArg L.inv h2
        rw [gsdc_group_inv_inv L k, h1inv] at h3
        exact h3.symm
      · intro h
        rw [h, h1inv, L.one_mul]
    simp_rw [hcond]
    by_cases hk : k = L.one
    · simp [hk]
    · simp [hk]

/-- `9 × 9` (`L = 2` periodic chain) global `ℤ₃` shift operator `η |s₀, s₁⟩ = |s₀ + 1, s₁ + 1⟩`. -/
def gsdcPottsEta : Matrix (ZMod 3 × ZMod 3) (ZMod 3 × ZMod 3) ℂ :=
  Matrix.of fun t s => if t = (s.1 + 1, s.2 + 1) then 1 else 0

/-- `9 × 9` lattice translation operator `T_shift |s₀, s₁⟩ = |s₁, s₀⟩`. -/
def gsdcPottsShift : Matrix (ZMod 3 × ZMod 3) (ZMod 3 × ZMod 3) ℂ :=
  Matrix.of fun t s => if t = (s.2, s.1) then 1 else 0

/-- `9 × 9` `ℤ₃`-symmetric projector `P_sym = (1/3) (I + η + η²)`. -/
noncomputable def gsdcPottsPSym : Matrix (ZMod 3 × ZMod 3) (ZMod 3 × ZMod 3) ℂ :=
  (((1 / 3 : ℝ) : ℂ)) • (1 + gsdcPottsEta + gsdcPottsEta ^ 2)

/-- `9 × 9` non-invertible Kramers-Wannier duality operator `D` on the `L = 2` `ℤ₃` Potts chain:
    `D_{t, s} = (1/3) ω^{t₀ (s₁ - s₀) + t₁ (s₀ - s₁)}`. -/
noncomputable def gsdcPottsKW : Matrix (ZMod 3 × ZMod 3) (ZMod 3 × ZMod 3) ℂ :=
  Matrix.of fun t s =>
    (((1 / 3 : ℝ) : ℂ)) * gsdcOmegaZMod (t.1 * (s.2 - s.1) + t.2 * (s.1 - s.2))

/-- Bond interaction term `H_bond = 2 (Z₀† Z₁ + Z₀ Z₁†)` on the `L = 2` periodic `ℤ₃` Potts chain. -/
noncomputable def gsdcPottsHBond : Matrix (ZMod 3 × ZMod 3) (ZMod 3 × ZMod 3) ℂ :=
  Matrix.of fun t s =>
    if t = s then (2 : ℂ) * (gsdcOmegaZMod (s.2 - s.1) + gsdcOmegaZMod (s.1 - s.2)) else 0

/-- Transverse shift term `H_trans = X₀ + X₀† + X₁ + X₁†` on the `L = 2` `ℤ₃` Potts chain. -/
def gsdcPottsHTrans : Matrix (ZMod 3 × ZMod 3) (ZMod 3 × ZMod 3) ℂ :=
  Matrix.of fun t s =>
    (if t = (s.1 + 1, s.2) then 1 else 0) +
    (if t = (s.1 + 2, s.2) then 1 else 0) +
    (if t = (s.1, s.2 + 1) then 1 else 0) +
    (if t = (s.1, s.2 + 2) then 1 else 0)

/-- Self-dual `ℤ₃` Potts Hamiltonian `H_SD = -(H_bond + H_trans)` on `L = 2` sites (`dim = 9`). -/
noncomputable def gsdcPottsHSD : Matrix (ZMod 3 × ZMod 3) (ZMod 3 × ZMod 3) ℂ :=
  -(gsdcPottsHBond + gsdcPottsHTrans)

/-- Explicit nonzero kernel vector `|0, 0⟩ - |1, 1⟩` witnessing non-invertibility of `D`. -/
def gsdcPottsKerVec : ZMod 3 × ZMod 3 → ℂ :=
  fun s => if s = (0, 0) then 1 else if s = (1, 1) then -1 else 0

private theorem gsdc_sum_omega_zmod (a : ZMod 3) :
    (∑ x : ZMod 3, gsdcOmegaZMod (x * a)) = if a = 0 then (3 : ℂ) else 0 := by
  have hcyc := gsdcOmega_cyclotomic
  have hsum : ∀ f : ZMod 3 → ℂ, (∑ x : ZMod 3, f x) = f 0 + f 1 + f 2 := by
    intro f
    let e : Fin 3 ≃ ZMod 3 :=
      { toFun := fun i => match i.val with | 0 => 0 | 1 => 1 | _ => 2
        invFun := fun z => if z = 0 then 0 else if z = 1 then 1 else 2
        left_inv := by decide
        right_inv := by decide }
    have h0 : e 0 = 0 := rfl
    have h1 : e 1 = 1 := rfl
    have h2 : e 2 = 2 := rfl
    rw [← Fintype.sum_equiv e (fun i => f (e i)) f (fun _ => rfl), Fin.sum_univ_three,
      h0, h1, h2]
  rw [hsum]
  have h1ne : (1 : ZMod 3) ≠ 0 := by decide
  have h2ne : (2 : ZMod 3) ≠ 0 := by decide
  have h22 : (2 : ZMod 3) * 2 = 1 := by decide
  rcases gsdc_zmod3_cases a with rfl | rfl | rfl
  · rw [mul_zero, mul_zero, mul_zero, gsdcOmegaZMod_zero, ite_eq_left (rfl : (0 : ZMod 3) = 0)]
    norm_num
  · rw [zero_mul, one_mul, mul_one, gsdcOmegaZMod_zero, gsdcOmegaZMod_one, gsdcOmegaZMod_two,
      ite_eq_right h1ne]
    exact hcyc
  · rw [zero_mul, one_mul, h22, gsdcOmegaZMod_zero, gsdcOmegaZMod_two, gsdcOmegaZMod_one,
      ite_eq_right h2ne]
    linear_combination hcyc

private theorem gsdc_potts_eta_sq_apply (t s : ZMod 3 × ZMod 3) :
    (gsdcPottsEta ^ 2) t s = if t = (s.1 + 2, s.2 + 2) then 1 else 0 := by
  rw [sq, Matrix.mul_apply]
  have hterm : ∀ v : ZMod 3 × ZMod 3,
      gsdcPottsEta t v * gsdcPottsEta v s =
      if v = (s.1 + 1, s.2 + 1) then gsdcPottsEta t v else 0 := by
    intro v
    simp only [gsdcPottsEta, Matrix.of_apply]
    split_ifs <;> ring
  simp only [hterm, Finset.sum_ite_eq', Finset.mem_univ, ite_true]
  simp only [gsdcPottsEta, Matrix.of_apply]
  have hpair : (s.1 + 1 + 1, s.2 + 1 + 1) = (s.1 + 2, s.2 + 2) := by
    ext <;> ring
  rw [hpair]

private theorem gsdc_potts_eta_cube : gsdcPottsEta ^ 3 = 1 := by
  ext t s
  rw [pow_succ, Matrix.mul_apply]
  have hterm : ∀ v : ZMod 3 × ZMod 3,
      (gsdcPottsEta ^ 2) t v * gsdcPottsEta v s =
      if v = (s.1 + 1, s.2 + 1) then (gsdcPottsEta ^ 2) t v else 0 := by
    intro v
    simp only [gsdcPottsEta, Matrix.of_apply]
    split_ifs <;> ring
  simp only [hterm, Finset.sum_ite_eq', Finset.mem_univ, ite_true]
  rw [gsdc_potts_eta_sq_apply]
  have h3 : (s.1 + 1 + 2, s.2 + 1 + 2) = s := by
    have hadd : ∀ z : ZMod 3, z + 1 + 2 = z := by decide
    exact Prod.ext (hadd s.1) (hadd s.2)
  rw [h3, Matrix.one_apply]

private theorem gsdc_potts_sum_eta_apply (t s : ZMod 3 × ZMod 3) :
    ((1 : Matrix (ZMod 3 × ZMod 3) (ZMod 3 × ZMod 3) ℂ) + gsdcPottsEta + gsdcPottsEta ^ 2) t s =
      if t.2 - t.1 = s.2 - s.1 then (1 : ℂ) else 0 := by
  rw [Matrix.add_apply, Matrix.add_apply, Matrix.one_apply, gsdc_potts_eta_sq_apply]
  simp only [gsdcPottsEta, Matrix.of_apply]
  rcases t with ⟨t0, t1⟩
  rcases s with ⟨s0, s1⟩
  dsimp only
  have h1ne : (1 : ZMod 3) ≠ 0 := by decide
  have h2ne : (2 : ZMod 3) ≠ 0 := by decide
  have h12ne : (1 : ZMod 3) ≠ 2 := by decide
  generalize ha : t0 - s0 = a
  have ht0 : t0 = s0 + a := by linear_combination ha
  subst ht0
  rcases gsdc_zmod3_cases a with rfl | rfl | rfl
  · have hn1 : s0 ≠ s0 + 1 := fun h => h1ne (by linear_combination -h)
    have hn2 : s0 ≠ s0 + 2 := fun h => h2ne (by linear_combination -h)
    have hne1 : (s0, t1) ≠ (s0 + 1, s1 + 1) := fun h => hn1 (congrArg Prod.fst h)
    have hne2 : (s0, t1) ≠ (s0 + 2, s1 + 2) := fun h => hn2 (congrArg Prod.fst h)
    have heq0 : ((s0, t1) = (s0, s1)) ↔ (t1 - s0 = s1 - s0) := by
      constructor
      · intro h
        have ht1 : t1 = s1 := congrArg Prod.snd h
        rw [ht1]
      · intro h
        exact Prod.ext rfl (by linear_combination h)
    rw [add_zero, ite_eq_right hne1, ite_eq_right hne2, add_zero, add_zero]
    simp only [heq0]
  · have hn0 : s0 + 1 ≠ s0 := fun h => h1ne (by linear_combination h)
    have hn2 : s0 + 1 ≠ s0 + 2 := fun h => h12ne (by linear_combination h)
    have hne0 : (s0 + 1, t1) ≠ (s0, s1) := fun h => hn0 (congrArg Prod.fst h)
    have hne2 : (s0 + 1, t1) ≠ (s0 + 2, s1 + 2) := fun h => hn2 (congrArg Prod.fst h)
    have heq1 : ((s0 + 1, t1) = (s0 + 1, s1 + 1)) ↔ (t1 - (s0 + 1) = s1 - s0) := by
      constructor
      · intro h
        have ht1 := congrArg Prod.snd h
        linear_combination ht1
      · intro h
        exact Prod.ext rfl (by linear_combination h)
    rw [ite_eq_right hne0, ite_eq_right hne2, zero_add, add_zero]
    simp only [heq1]
  · have hn0 : s0 + 2 ≠ s0 := fun h => h2ne (by linear_combination h)
    have hn1 : s0 + 2 ≠ s0 + 1 := fun h => h12ne (by linear_combination -h)
    have hne0 : (s0 + 2, t1) ≠ (s0, s1) := fun h => hn0 (congrArg Prod.fst h)
    have hne1 : (s0 + 2, t1) ≠ (s0 + 1, s1 + 1) := fun h => hn1 (congrArg Prod.fst h)
    have heq2 : ((s0 + 2, t1) = (s0 + 2, s1 + 2)) ↔ (t1 - (s0 + 2) = s1 - s0) := by
      constructor
      · intro h
        have ht1 := congrArg Prod.snd h
        linear_combination ht1
      · intro h
        exact Prod.ext rfl (by linear_combination h)
    rw [ite_eq_right hne0, ite_eq_right hne1, zero_add, zero_add]
    simp only [heq2]

private theorem gsdc_potts_kw_dag_kw :
    gsdcPottsKWᴴ * gsdcPottsKW = (3 : ℂ) • gsdcPottsPSym := by
  have h3psym : (3 : ℂ) • gsdcPottsPSym = 1 + gsdcPottsEta + gsdcPottsEta ^ 2 := by
    ext t s
    simp only [gsdcPottsPSym, Matrix.smul_apply, smul_eq_mul]
    push_cast
    ring
  rw [h3psym]
  ext s' s
  rw [Matrix.mul_apply, gsdc_potts_sum_eta_apply, Fintype.sum_prod_type]
  have hterm : ∀ t0 t1 : ZMod 3,
      (gsdcPottsKWᴴ) s' (t0, t1) * gsdcPottsKW (t0, t1) s =
      ((1 / 9 : ℝ) : ℂ) *
        (gsdcOmegaZMod (t0 * ((s.2 - s.1) - (s'.2 - s'.1))) *
         gsdcOmegaZMod (t1 * (-((s.2 - s.1) - (s'.2 - s'.1))))) := by
    intro t0 t1
    rw [Matrix.conjTranspose_apply, gsdcPottsKW, Matrix.of_apply, Matrix.of_apply,
      Complex.star_def, map_mul, Complex.conj_ofReal, gsdcOmegaZMod_conj]
    have hcoeff : (((1 / 3 : ℝ) : ℂ)) * (((1 / 3 : ℝ) : ℂ)) = ((1 / 9 : ℝ) : ℂ) := by
      push_cast; ring
    have hexp :
        -(t0 * (s'.2 - s'.1) + t1 * (s'.1 - s'.2)) + (t0 * (s.2 - s.1) + t1 * (s.1 - s.2)) =
        t0 * ((s.2 - s.1) - (s'.2 - s'.1)) + t1 * (-((s.2 - s.1) - (s'.2 - s'.1))) := by
      ring
    calc (((1 / 3 : ℝ) : ℂ)) * gsdcOmegaZMod (-(t0 * (s'.2 - s'.1) + t1 * (s'.1 - s'.2))) *
          ((((1 / 3 : ℝ) : ℂ)) * gsdcOmegaZMod (t0 * (s.2 - s.1) + t1 * (s.1 - s.2)))
        = (((1 / 3 : ℝ) : ℂ) * ((1 / 3 : ℝ) : ℂ)) *
          (gsdcOmegaZMod (-(t0 * (s'.2 - s'.1) + t1 * (s'.1 - s'.2))) *
           gsdcOmegaZMod (t0 * (s.2 - s.1) + t1 * (s.1 - s.2))) := by ring
      _ = ((1 / 9 : ℝ) : ℂ) *
          gsdcOmegaZMod (-(t0 * (s'.2 - s'.1) + t1 * (s'.1 - s'.2)) +
            (t0 * (s.2 - s.1) + t1 * (s.1 - s.2))) := by rw [hcoeff, ← gsdcOmegaZMod_add]
      _ = ((1 / 9 : ℝ) : ℂ) *
          (gsdcOmegaZMod (t0 * ((s.2 - s.1) - (s'.2 - s'.1))) *
           gsdcOmegaZMod (t1 * (-((s.2 - s.1) - (s'.2 - s'.1))))) := by
          rw [hexp, gsdcOmegaZMod_add]
  simp_rw [hterm, ← Finset.mul_sum, ← Finset.sum_mul]
  rw [gsdc_sum_omega_zmod, gsdc_sum_omega_zmod]
  by_cases h : s'.2 - s'.1 = s.2 - s.1
  · have hd : (s.2 - s.1) - (s'.2 - s'.1) = 0 := sub_eq_zero.mpr h.symm
    have hnd : -((s.2 - s.1) - (s'.2 - s'.1)) = 0 := by rw [hd, neg_zero]
    rw [ite_eq_left hd, ite_eq_left hnd, ite_eq_left h]
    push_cast
    ring
  · have hd : (s.2 - s.1) - (s'.2 - s'.1) ≠ 0 := fun h0 => h (sub_eq_zero.mp h0).symm
    have hnd : -((s.2 - s.1) - (s'.2 - s'.1)) ≠ 0 := neg_ne_zero.mpr hd
    rw [ite_eq_right hd, ite_eq_right hnd, ite_eq_right h, mul_zero, mul_zero]

private theorem gsdc_potts_kw_sq :
    gsdcPottsKW * gsdcPottsKW = (1 + gsdcPottsEta + gsdcPottsEta ^ 2) * gsdcPottsShift := by
  ext u s
  rw [Matrix.mul_apply, Matrix.mul_apply, Fintype.sum_prod_type]
  have hrhs :
      (∑ v : ZMod 3 × ZMod 3,
        ((1 : Matrix (ZMod 3 × ZMod 3) (ZMod 3 × ZMod 3) ℂ) + gsdcPottsEta + gsdcPottsEta ^ 2) u v *
          gsdcPottsShift v s) =
      if u.2 - u.1 = s.1 - s.2 then (1 : ℂ) else 0 := by
    have hterm : ∀ v : ZMod 3 × ZMod 3,
        ((1 : Matrix (ZMod 3 × ZMod 3) (ZMod 3 × ZMod 3) ℂ) + gsdcPottsEta + gsdcPottsEta ^ 2) u v *
          gsdcPottsShift v s =
        if v = (s.2, s.1) then
          ((1 : Matrix (ZMod 3 × ZMod 3) (ZMod 3 × ZMod 3) ℂ) + gsdcPottsEta + gsdcPottsEta ^ 2) u v
        else 0 := by
      intro v
      simp only [gsdcPottsShift, Matrix.of_apply]
      split_ifs <;> ring
    simp only [hterm, Finset.sum_ite_eq', Finset.mem_univ, ite_true]
    rw [gsdc_potts_sum_eta_apply]
  rw [hrhs]
  have hlhs : ∀ t0 t1 : ZMod 3,
      gsdcPottsKW u (t0, t1) * gsdcPottsKW (t0, t1) s =
      ((1 / 9 : ℝ) : ℂ) *
        (gsdcOmegaZMod (t0 * ((u.2 - u.1) + (s.2 - s.1))) *
         gsdcOmegaZMod (t1 * (-((u.2 - u.1) + (s.2 - s.1))))) := by
    intro t0 t1
    simp only [gsdcPottsKW, Matrix.of_apply]
    have hcoeff : (((1 / 3 : ℝ) : ℂ)) * (((1 / 3 : ℝ) : ℂ)) = ((1 / 9 : ℝ) : ℂ) := by
      push_cast; ring
    have hexp :
        (u.1 * (t1 - t0) + u.2 * (t0 - t1)) + (t0 * (s.2 - s.1) + t1 * (s.1 - s.2)) =
        t0 * ((u.2 - u.1) + (s.2 - s.1)) + t1 * (-((u.2 - u.1) + (s.2 - s.1))) := by
      ring
    calc (((1 / 3 : ℝ) : ℂ)) * gsdcOmegaZMod (u.1 * (t1 - t0) + u.2 * (t0 - t1)) *
          ((((1 / 3 : ℝ) : ℂ)) * gsdcOmegaZMod (t0 * (s.2 - s.1) + t1 * (s.1 - s.2)))
        = (((1 / 3 : ℝ) : ℂ) * ((1 / 3 : ℝ) : ℂ)) *
          (gsdcOmegaZMod (u.1 * (t1 - t0) + u.2 * (t0 - t1)) *
           gsdcOmegaZMod (t0 * (s.2 - s.1) + t1 * (s.1 - s.2))) := by ring
      _ = ((1 / 9 : ℝ) : ℂ) *
          gsdcOmegaZMod ((u.1 * (t1 - t0) + u.2 * (t0 - t1)) +
            (t0 * (s.2 - s.1) + t1 * (s.1 - s.2))) := by rw [hcoeff, ← gsdcOmegaZMod_add]
      _ = ((1 / 9 : ℝ) : ℂ) *
          (gsdcOmegaZMod (t0 * ((u.2 - u.1) + (s.2 - s.1))) *
           gsdcOmegaZMod (t1 * (-((u.2 - u.1) + (s.2 - s.1))))) := by
          rw [hexp, gsdcOmegaZMod_add]
  simp_rw [hlhs, ← Finset.mul_sum, ← Finset.sum_mul]
  rw [gsdc_sum_omega_zmod, gsdc_sum_omega_zmod]
  by_cases h : u.2 - u.1 = s.1 - s.2
  · have he : (u.2 - u.1) + (s.2 - s.1) = 0 := by rw [h]; ring
    have hne : -((u.2 - u.1) + (s.2 - s.1)) = 0 := by rw [he, neg_zero]
    rw [ite_eq_left he, ite_eq_left hne, ite_eq_left h]
    push_cast
    ring
  · have he : (u.2 - u.1) + (s.2 - s.1) ≠ 0 := by
      intro h0
      apply h
      linear_combination h0
    have hne : -((u.2 - u.1) + (s.2 - s.1)) ≠ 0 := neg_ne_zero.mpr he
    rw [ite_eq_right he, ite_eq_right hne, ite_eq_right h, mul_zero, mul_zero]

private theorem gsdc_potts_kw_comm_hsd :
    gsdcPottsKW * gsdcPottsHSD = gsdcPottsHSD * gsdcPottsKW := by
  have h1 : gsdcPottsKW * gsdcPottsHBond = gsdcPottsHTrans * gsdcPottsKW := by
    ext t s
    rw [Matrix.mul_apply, Matrix.mul_apply]
    have hlhs :
        (∑ v : ZMod 3 × ZMod 3, gsdcPottsKW t v * gsdcPottsHBond v s) =
        gsdcPottsKW t s * ((2 : ℂ) * (gsdcOmegaZMod (s.2 - s.1) + gsdcOmegaZMod (s.1 - s.2))) := by
      have hterm : ∀ v : ZMod 3 × ZMod 3,
          gsdcPottsKW t v * gsdcPottsHBond v s =
          if v = s then gsdcPottsKW t v *
            ((2 : ℂ) * (gsdcOmegaZMod (s.2 - s.1) + gsdcOmegaZMod (s.1 - s.2))) else 0 := by
        intro v
        simp only [gsdcPottsHBond, Matrix.of_apply]
        split_ifs <;> ring
      simp only [hterm, Finset.sum_ite_eq', Finset.mem_univ, ite_true]
    have hrhs :
        (∑ v : ZMod 3 × ZMod 3, gsdcPottsHTrans t v * gsdcPottsKW v s) =
        gsdcPottsKW (t.1 - 1, t.2) s + gsdcPottsKW (t.1 - 2, t.2) s +
        gsdcPottsKW (t.1, t.2 - 1) s + gsdcPottsKW (t.1, t.2 - 2) s := by
      have hsplit : ∀ v : ZMod 3 × ZMod 3,
          gsdcPottsHTrans t v * gsdcPottsKW v s =
          (if v = (t.1 - 1, t.2) then gsdcPottsKW v s else 0) +
          (if v = (t.1 - 2, t.2) then gsdcPottsKW v s else 0) +
          (if v = (t.1, t.2 - 1) then gsdcPottsKW v s else 0) +
          (if v = (t.1, t.2 - 2) then gsdcPottsKW v s else 0) := by
        intro v
        simp only [gsdcPottsHTrans, Matrix.of_apply]
        have e1 : (t = (v.1 + 1, v.2)) ↔ (v = (t.1 - 1, t.2)) := by
          rcases t with ⟨t0, t1⟩; rcases v with ⟨v0, v1⟩
          simp only [Prod.mk.injEq]; constructor
          · rintro ⟨rfl, rfl⟩; exact ⟨by ring, rfl⟩
          · rintro ⟨rfl, rfl⟩; exact ⟨by ring, rfl⟩
        have e2 : (t = (v.1 + 2, v.2)) ↔ (v = (t.1 - 2, t.2)) := by
          rcases t with ⟨t0, t1⟩; rcases v with ⟨v0, v1⟩
          simp only [Prod.mk.injEq]; constructor
          · rintro ⟨rfl, rfl⟩; exact ⟨by ring, rfl⟩
          · rintro ⟨rfl, rfl⟩; exact ⟨by ring, rfl⟩
        have e3 : (t = (v.1, v.2 + 1)) ↔ (v = (t.1, t.2 - 1)) := by
          rcases t with ⟨t0, t1⟩; rcases v with ⟨v0, v1⟩
          simp only [Prod.mk.injEq]; constructor
          · rintro ⟨rfl, rfl⟩; exact ⟨rfl, by ring⟩
          · rintro ⟨rfl, rfl⟩; exact ⟨rfl, by ring⟩
        have e4 : (t = (v.1, v.2 + 2)) ↔ (v = (t.1, t.2 - 2)) := by
          rcases t with ⟨t0, t1⟩; rcases v with ⟨v0, v1⟩
          simp only [Prod.mk.injEq]; constructor
          · rintro ⟨rfl, rfl⟩; exact ⟨rfl, by ring⟩
          · rintro ⟨rfl, rfl⟩; exact ⟨rfl, by ring⟩
        simp only [e1, e2, e3, e4, add_mul, ite_mul, one_mul, zero_mul]
      simp only [hsplit, Finset.sum_add_distrib, Finset.sum_ite_eq', Finset.mem_univ, ite_true]
    rw [hlhs, hrhs]
    simp only [gsdcPottsKW, Matrix.of_apply]
    have h2eq : ∀ z : ZMod 3, -(2 : ZMod 3) * z = z := by decide
    have a1 : (t.1 - 1) * (s.2 - s.1) + t.2 * (s.1 - s.2) =
        (t.1 * (s.2 - s.1) + t.2 * (s.1 - s.2)) + (s.1 - s.2) := by ring
    have a2 : (t.1 - 2) * (s.2 - s.1) + t.2 * (s.1 - s.2) =
        (t.1 * (s.2 - s.1) + t.2 * (s.1 - s.2)) + (s.2 - s.1) := by
      have hz := h2eq (s.2 - s.1); linear_combination hz
    have a3 : t.1 * (s.2 - s.1) + (t.2 - 1) * (s.1 - s.2) =
        (t.1 * (s.2 - s.1) + t.2 * (s.1 - s.2)) + (s.2 - s.1) := by ring
    have a4 : t.1 * (s.2 - s.1) + (t.2 - 2) * (s.1 - s.2) =
        (t.1 * (s.2 - s.1) + t.2 * (s.1 - s.2)) + (s.1 - s.2) := by
      have hz := h2eq (s.1 - s.2); linear_combination hz
    rw [a1, a2, a3, a4]
    simp_rw [gsdcOmegaZMod_add]
    ring
  have h2 : gsdcPottsKW * gsdcPottsHTrans = gsdcPottsHBond * gsdcPottsKW := by
    ext t s
    rw [Matrix.mul_apply, Matrix.mul_apply]
    have hrhs :
        (∑ v : ZMod 3 × ZMod 3, gsdcPottsHBond t v * gsdcPottsKW v s) =
        ((2 : ℂ) * (gsdcOmegaZMod (t.2 - t.1) + gsdcOmegaZMod (t.1 - t.2))) * gsdcPottsKW t s := by
      have hterm : ∀ v : ZMod 3 × ZMod 3,
          gsdcPottsHBond t v * gsdcPottsKW v s =
          if t = v then
            ((2 : ℂ) * (gsdcOmegaZMod (t.2 - t.1) + gsdcOmegaZMod (t.1 - t.2))) * gsdcPottsKW v s
          else 0 := by
        intro v
        simp only [gsdcPottsHBond, Matrix.of_apply]
        by_cases h : t = v
        · subst h; simp
        · simp [h]
      simp only [hterm, Finset.sum_ite_eq, Finset.mem_univ, ite_true]
    have hlhs :
        (∑ v : ZMod 3 × ZMod 3, gsdcPottsKW t v * gsdcPottsHTrans v s) =
        gsdcPottsKW t (s.1 + 1, s.2) + gsdcPottsKW t (s.1 + 2, s.2) +
        gsdcPottsKW t (s.1, s.2 + 1) + gsdcPottsKW t (s.1, s.2 + 2) := by
      have hsplit : ∀ v : ZMod 3 × ZMod 3,
          gsdcPottsKW t v * gsdcPottsHTrans v s =
          (if v = (s.1 + 1, s.2) then gsdcPottsKW t v else 0) +
          (if v = (s.1 + 2, s.2) then gsdcPottsKW t v else 0) +
          (if v = (s.1, s.2 + 1) then gsdcPottsKW t v else 0) +
          (if v = (s.1, s.2 + 2) then gsdcPottsKW t v else 0) := by
        intro v
        simp only [gsdcPottsHTrans, Matrix.of_apply, mul_add, mul_ite, mul_one, mul_zero]
      simp only [hsplit, Finset.sum_add_distrib, Finset.sum_ite_eq', Finset.mem_univ, ite_true]
    rw [hlhs, hrhs]
    simp only [gsdcPottsKW, Matrix.of_apply]
    have h2eq : ∀ z : ZMod 3, (2 : ZMod 3) * z = -z := by decide
    have b1 : t.1 * (s.2 - (s.1 + 1)) + t.2 * ((s.1 + 1) - s.2) =
        (t.1 * (s.2 - s.1) + t.2 * (s.1 - s.2)) + (t.2 - t.1) := by ring
    have b2 : t.1 * (s.2 - (s.1 + 2)) + t.2 * ((s.1 + 2) - s.2) =
        (t.1 * (s.2 - s.1) + t.2 * (s.1 - s.2)) + (t.1 - t.2) := by
      have hz := h2eq (t.2 - t.1); linear_combination hz
    have b3 : t.1 * ((s.2 + 1) - s.1) + t.2 * (s.1 - (s.2 + 1)) =
        (t.1 * (s.2 - s.1) + t.2 * (s.1 - s.2)) + (t.1 - t.2) := by ring
    have b4 : t.1 * ((s.2 + 2) - s.1) + t.2 * (s.1 - (s.2 + 2)) =
        (t.1 * (s.2 - s.1) + t.2 * (s.1 - s.2)) + (t.2 - t.1) := by
      have hz := h2eq (t.1 - t.2); linear_combination hz
    rw [b1, b2, b3, b4]
    simp_rw [gsdcOmegaZMod_add]
    ring
  unfold gsdcPottsHSD
  rw [Matrix.mul_neg, Matrix.neg_mul, Matrix.mul_add, Matrix.add_mul, h1, h2, add_comm]

private theorem gsdc_potts_psym_idem :
    gsdcPottsPSym * gsdcPottsPSym = gsdcPottsPSym := by
  have hsum :
      ((1 : Matrix (ZMod 3 × ZMod 3) (ZMod 3 × ZMod 3) ℂ) + gsdcPottsEta + gsdcPottsEta ^ 2) *
      (1 + gsdcPottsEta + gsdcPottsEta ^ 2) =
      (3 : ℂ) • (1 + gsdcPottsEta + gsdcPottsEta ^ 2) := by
    ext t s
    rw [Matrix.mul_apply, Matrix.smul_apply, smul_eq_mul, gsdc_potts_sum_eta_apply,
      Fintype.sum_prod_type]
    simp_rw [gsdc_potts_sum_eta_apply]
    have hinner : ∀ v0 : ZMod 3,
        (∑ v1 : ZMod 3,
          (if t.2 - t.1 = v1 - v0 then (1 : ℂ) else 0) *
          (if v1 - v0 = s.2 - s.1 then (1 : ℂ) else 0)) =
        if t.2 - t.1 = s.2 - s.1 then (1 : ℂ) else 0 := by
      intro v0
      have hterm : ∀ v1 : ZMod 3,
          (if t.2 - t.1 = v1 - v0 then (1 : ℂ) else 0) *
          (if v1 - v0 = s.2 - s.1 then (1 : ℂ) else 0) =
          if v1 = v0 + (s.2 - s.1) then
            (if t.2 - t.1 = s.2 - s.1 then (1 : ℂ) else 0)
          else 0 := by
        intro v1
        have heq : (v1 - v0 = s.2 - s.1) ↔ (v1 = v0 + (s.2 - s.1)) := by
          constructor <;> intro h <;> linear_combination h
        by_cases h1 : v1 = v0 + (s.2 - s.1)
        · have h2 : v1 - v0 = s.2 - s.1 := heq.mpr h1
          rw [ite_eq_left h1, ite_eq_left h2, h2, mul_one]
        · have h2 : v1 - v0 ≠ s.2 - s.1 := mt heq.mp h1
          rw [ite_eq_right h1, ite_eq_right h2, mul_zero]
      simp only [hterm, Finset.sum_ite_eq', Finset.mem_univ, ite_true]
    simp_rw [hinner]
    have hcard : Fintype.card (ZMod 3) = 3 := by decide
    rw [Finset.sum_const, Finset.card_univ, hcard, nsmul_eq_mul]
    push_cast
    ring
  ext t s
  unfold gsdcPottsPSym
  rw [Matrix.mul_apply]
  set M : Matrix (ZMod 3 × ZMod 3) (ZMod 3 × ZMod 3) ℂ :=
    (1 : Matrix (ZMod 3 × ZMod 3) (ZMod 3 × ZMod 3) ℂ) + gsdcPottsEta + gsdcPottsEta ^ 2
  have hmul :
      (∑ v : ZMod 3 × ZMod 3,
        (((1 / 3 : ℝ) : ℂ) • M) t v * (((1 / 3 : ℝ) : ℂ) • M) v s) =
      (((1 / 3 : ℝ) : ℂ) * ((1 / 3 : ℝ) : ℂ)) * ((M * M) t s) := by
    rw [Matrix.mul_apply, Finset.mul_sum]
    refine Finset.sum_congr rfl ?_
    intro v _
    simp only [Matrix.smul_apply, smul_eq_mul]
    ring
  rw [hmul, hsum, Matrix.smul_apply, Matrix.smul_apply, smul_eq_mul, smul_eq_mul]
  push_cast
  ring

/-- **Headline Theorem 2 (Finite Group Hopf Algebras `ℝ[ℤ₃]`, `ℝ[S₃]` and Non-Invertible `ℤ₃` Kramers-Wannier Fusion):**
    1. For every finite group law `L` on `G` (instantiated concretely on both Abelian `ℤ₃` and
       non-Abelian `S₃` where `gsdcS3Mul 1 3 ≠ gsdcS3Mul 3 1`), `ℝ[G]` satisfies exact
       coassociativity `(Δ ⊗ id) ∘ Δ = (id ⊗ Δ) ∘ Δ`, left and right counit axioms, bialgebra
       homomorphism `Δ(f * h) = Δ(f) *_{H⊗H} Δ(h)`, and left/right antipode axioms
       `m ∘ (S ⊗ id) ∘ Δ = η ∘ ε` and `m ∘ (id ⊗ S) ∘ Δ = η ∘ ε`.
    2. On the `L = 2` (`dim = 9`) self-dual `ℤ₃` Potts chain, the invertible shift `η` obeys
       `η³ = 1`, the symmetric projector obeys `P_sym² = P_sym`, the Kramers-Wannier operator `D`
       obeys `D† D = 3 P_sym`, `D` annihilates the nonzero vector `|0, 0⟩ - |1, 1⟩` (proving `D`
       has nontrivial kernel and admits no left inverse `M * D = 1`, hence is strictly
       non-invertible), obeys the exact fusion algebra `D² = (1 + η + η²) T_shift`, and commutes
       identically with the self-dual `ℤ₃` Potts Hamiltonian `[D, H_SD] = 0`. -/
theorem thm_gsdc_hopf_algebra_and_noninvertible_z3_fusion :
    (∀ {G : Type*} [Fintype G] [DecidableEq G] (L : GsdcGroupLaw G) (f h : G → ℝ),
      gsdcHopfDeltaLeft f = gsdcHopfDeltaRight f ∧
      (∀ b : G, ∑ a : G, gsdcHopfDelta f (a, b) = f b) ∧
      (∀ a : G, ∑ b : G, gsdcHopfDelta f (a, b) = f a) ∧
      gsdcHopfDelta (gsdcHopfConv L f h) =
        gsdcHopfTensorConv L (gsdcHopfDelta f) (gsdcHopfDelta h) ∧
      gsdcHopfMul L (fun ab => gsdcHopfDelta f (L.inv ab.1, ab.2)) =
        gsdcHopfUnit L (gsdcHopfCounit f) ∧
      gsdcHopfMul L (fun ab => gsdcHopfDelta f (ab.1, L.inv ab.2)) =
        gsdcHopfUnit L (gsdcHopfCounit f)) ∧
    (gsdcZ3Group.mul 1 2 = 0 ∧ gsdcS3Group.mul 1 3 ≠ gsdcS3Group.mul 3 1) ∧
    (gsdcPottsEta ^ 3 = 1 ∧
      gsdcPottsPSym * gsdcPottsPSym = gsdcPottsPSym ∧
      gsdcPottsKWᴴ * gsdcPottsKW = (3 : ℂ) • gsdcPottsPSym ∧
      gsdcPottsKW * gsdcPottsKW = (1 + gsdcPottsEta + gsdcPottsEta ^ 2) * gsdcPottsShift ∧
      gsdcPottsKW * gsdcPottsHSD = gsdcPottsHSD * gsdcPottsKW ∧
      gsdcPottsKerVec ≠ 0 ∧
      gsdcPottsKW.mulVec gsdcPottsKerVec = 0 ∧
      ∀ M : Matrix (ZMod 3 × ZMod 3) (ZMod 3 × ZMod 3) ℂ, M * gsdcPottsKW ≠ 1) := by
  have hKerNe : gsdcPottsKerVec ≠ 0 := by
    intro h
    have h0 := congrFun h (0, 0)
    simp [gsdcPottsKerVec] at h0
  have hKerZero : gsdcPottsKW.mulVec gsdcPottsKerVec = 0 := by
    ext t
    rw [Matrix.mulVec, dotProduct]
    have hsplit : ∀ s : ZMod 3 × ZMod 3,
        gsdcPottsKW t s * gsdcPottsKerVec s =
        (if s = (0, 0) then gsdcPottsKW t s else 0) +
        (if s = (1, 1) then -gsdcPottsKW t s else 0) := by
      intro s
      unfold gsdcPottsKerVec
      have hne : ((0 : ZMod 3), (0 : ZMod 3)) ≠ (1, 1) := by decide
      by_cases h0 : s = (0, 0)
      · subst h0
        simp only [ite_true, ite_eq_right hne, mul_one, add_zero]
      · by_cases h1 : s = (1, 1)
        · subst h1
          simp only [ite_eq_right h0, ite_true, mul_neg_one, zero_add]
        · simp only [ite_eq_right h0, ite_eq_right h1, mul_zero, add_zero]
    simp only [hsplit, Finset.sum_add_distrib, Finset.sum_ite_eq', Finset.mem_univ, ite_true]
    simp [gsdcPottsKW]
  have hNonInv :
      ∀ M : Matrix (ZMod 3 × ZMod 3) (ZMod 3 × ZMod 3) ℂ, M * gsdcPottsKW ≠ 1 := by
    intro M hM
    have hv : (M * gsdcPottsKW).mulVec gsdcPottsKerVec = gsdcPottsKerVec := by
      rw [hM, Matrix.one_mulVec]
    rw [← Matrix.mulVec_mulVec, hKerZero, Matrix.mulVec_zero] at hv
    exact hKerNe hv.symm
  refine ⟨?_, ?_, ?_⟩
  · intro G _ _ L f h
    have hc := gsdc_hopf_counit f
    have ha := gsdc_hopf_antipode L f
    exact ⟨gsdc_hopf_coassoc f, hc.1, hc.2, gsdc_hopf_bialgebra L f h, ha.1, ha.2⟩
  · exact ⟨by decide, by decide⟩
  · exact ⟨gsdc_potts_eta_cube, gsdc_potts_psym_idem, gsdc_potts_kw_dag_kw, gsdc_potts_kw_sq,
      gsdc_potts_kw_comm_hsd, hKerNe, hKerZero, hNonInv⟩

/-! ## Section 3: 4D Spinor-Helicity, `BCJ` Color-Kinematics, `KLT` Double Copy, and Penrose Twistors -/

/-- Holomorphic 4D spinor-helicity angle bracket `⟨a b⟩ = a₁ b₂ - a₂ b₁ ∈ ℂ`. -/
def gsdcAngle (a b : ℂ × ℂ) : ℂ :=
  a.1 * b.2 - a.2 * b.1

/-- Antiholomorphic 4D spinor-helicity square bracket `[a b] = a₁ b₂ - a₂ b₁ ∈ ℂ`. -/
def gsdcSquare (a b : ℂ × ℂ) : ℂ :=
  a.1 * b.2 - a.2 * b.1

/-- 4-point massless momentum conservation `∑_{j=1}^4 λ_j^α λ̃_j^{α̇} = 0`. -/
def gsdcMomCons4 (lam lamT : Fin 4 → ℂ × ℂ) : Prop :=
  (∑ j : Fin 4, (lam j).1 * (lamT j).1 = 0) ∧
  (∑ j : Fin 4, (lam j).1 * (lamT j).2 = 0) ∧
  (∑ j : Fin 4, (lam j).2 * (lamT j).1 = 0) ∧
  (∑ j : Fin 4, (lam j).2 * (lamT j).2 = 0)

/-- 4-point color-ordered Parke-Taylor MHV gluon tree amplitude
    `A_4^{MHV}(a, b, c, d) = ⟨12⟩⁴ / (⟨ab⟩ ⟨bc⟩ ⟨cd⟩ ⟨da⟩)` for negative helicities `(1, 2)`. -/
noncomputable def gsdcParkeTaylor4 (lam : Fin 4 → ℂ × ℂ) (a b c d : Fin 4) : ℂ :=
  (gsdcAngle (lam 0) (lam 1)) ^ 4 /
    (gsdcAngle (lam a) (lam b) * gsdcAngle (lam b) (lam c) *
     gsdcAngle (lam c) (lam d) * gsdcAngle (lam d) (lam a))

/-- Explicit `Fin 4` leg-`2 ↔ 3` permutation (1-based legs `3 ↔ 4`, swapping the two positive-helicity
    graviton legs in 4-point MHV kinematics). -/
def gsdcSwap23 (i : Fin 4) : Fin 4 :=
  if i.val = 2 then 3 else if i.val = 3 then 2 else i

/-- 4-point Kawai-Lewellen-Tye (`KLT`) tree-level graviton double copy
    `M_4^{GR} = -s A_4^{YM}(1,2,3,4) A_4^{YM}(1,2,4,3)`. -/
noncomputable def gsdcKltM4 (lam lamT : Fin 4 → ℂ × ℂ) : ℂ :=
  -(gsdcAngle (lam 0) (lam 1) * gsdcSquare (lamT 1) (lamT 0)) *
    gsdcParkeTaylor4 lam 0 1 2 3 * gsdcParkeTaylor4 lam 0 1 3 2

/-- Symmetric `BCJ` kinematic numerator tuple `(n_s, n_t, n_u)` built from `s, t, u` and the
    permutation-invariant scalar `C = A_4(1,2,3,4) / u`. -/
noncomputable def gsdcBcjNs (s t u C : ℂ) : ℂ := ((1 / 3 : ℝ) : ℂ) * s * (u - t) * C
noncomputable def gsdcBcjNt (s t u C : ℂ) : ℂ := ((1 / 3 : ℝ) : ℂ) * t * (s - u) * C
noncomputable def gsdcBcjNu (s t u C : ℂ) : ℂ := ((1 / 3 : ℝ) : ℂ) * u * (t - s) * C

/-- Complexified 4D Minkowski point represented as a `2 × 2` spinor matrix `x^{α α̇}`. -/
structure GsdcSpacetime2x2 where
  x00 : ℂ
  x01 : ℂ
  x10 : ℂ
  x11 : ℂ

/-- Penrose twistor incidence relation `μ^{α̇} = -i x^{α α̇} λ_α`. -/
def gsdcTwistorIncidence (x : GsdcSpacetime2x2) (lam mu : ℂ × ℂ) : Prop :=
  mu.1 = -Complex.I * (x.x00 * lam.1 + x.x01 * lam.2) ∧
  mu.2 = -Complex.I * (x.x10 * lam.1 + x.x11 * lam.2)

/-- Complexified Minkowski squared interval `det(x - y) = (x - y)²`. -/
def gsdcMinkowskiSqDiff (x y : GsdcSpacetime2x2) : ℂ :=
  (x.x00 - y.x00) * (x.x11 - y.x11) - (x.x01 - y.x01) * (x.x10 - y.x10)

private theorem gsdc_momcons_contract (lam lamT : Fin 4 → ℂ × ℂ)
    (hmc : gsdcMomCons4 lam lamT) (a b : ℂ × ℂ) :
    ∑ j : Fin 4, gsdcAngle a (lam j) * gsdcSquare (lamT j) b = 0 := by
  rcases hmc with ⟨h00, h01, h10, h11⟩
  simp only [Fin.sum_univ_four, gsdcAngle, gsdcSquare] at h00 h01 h10 h11 ⊢
  linear_combination
    a.1 * b.2 * h10 - a.1 * b.1 * h11 - a.2 * b.2 * h00 + a.2 * b.1 * h01

private theorem gsdc_mandelstam_stu_zero (lam lamT : Fin 4 → ℂ × ℂ)
    (hmc : gsdcMomCons4 lam lamT) :
    let s := gsdcAngle (lam 0) (lam 1) * gsdcSquare (lamT 1) (lamT 0)
    let t := gsdcAngle (lam 1) (lam 2) * gsdcSquare (lamT 2) (lamT 1)
    let u := gsdcAngle (lam 0) (lam 2) * gsdcSquare (lamT 2) (lamT 0)
    s + t + u = 0 := by
  dsimp only
  have h1 := gsdc_momcons_contract lam lamT hmc (lam 0) (lamT 0)
  simp only [Fin.sum_univ_four] at h1
  have h00 : gsdcAngle (lam 0) (lam 0) = 0 := by unfold gsdcAngle; ring
  rw [h00, zero_mul, zero_add] at h1
  rcases hmc with ⟨hc00, hc01, hc10, hc11⟩
  simp only [Fin.sum_univ_four] at hc00 hc01 hc10 hc11
  have hp00 : (lam 0).1 * (lamT 0).1 + (lam 3).1 * (lamT 3).1 =
      -((lam 1).1 * (lamT 1).1 + (lam 2).1 * (lamT 2).1) := by linear_combination hc00
  have hp01 : (lam 0).1 * (lamT 0).2 + (lam 3).1 * (lamT 3).2 =
      -((lam 1).1 * (lamT 1).2 + (lam 2).1 * (lamT 2).2) := by linear_combination hc01
  have hp10 : (lam 0).2 * (lamT 0).1 + (lam 3).2 * (lamT 3).1 =
      -((lam 1).2 * (lamT 1).1 + (lam 2).2 * (lamT 2).1) := by linear_combination hc10
  have hp11 : (lam 0).2 * (lamT 0).2 + (lam 3).2 * (lamT 3).2 =
      -((lam 1).2 * (lamT 1).2 + (lam 2).2 * (lamT 2).2) := by linear_combination hc11
  have hdetEq :
      ((lam 0).1 * (lamT 0).1 + (lam 3).1 * (lamT 3).1) *
        ((lam 0).2 * (lamT 0).2 + (lam 3).2 * (lamT 3).2) -
      ((lam 0).1 * (lamT 0).2 + (lam 3).1 * (lamT 3).2) *
        ((lam 0).2 * (lamT 0).1 + (lam 3).2 * (lamT 3).1) =
      ((lam 1).1 * (lamT 1).1 + (lam 2).1 * (lamT 2).1) *
        ((lam 1).2 * (lamT 1).2 + (lam 2).2 * (lamT 2).2) -
      ((lam 1).1 * (lamT 1).2 + (lam 2).1 * (lamT 2).2) *
        ((lam 1).2 * (lamT 1).1 + (lam 2).2 * (lamT 2).1) := by
    rw [hp00, hp01, hp10, hp11]
    ring
  have h14_eq_23 :
      gsdcAngle (lam 0) (lam 3) * gsdcSquare (lamT 3) (lamT 0) =
      gsdcAngle (lam 1) (lam 2) * gsdcSquare (lamT 2) (lamT 1) := by
    simp only [gsdcAngle, gsdcSquare]
    linear_combination -hdetEq
  linear_combination h1 - h14_eq_23

/-- **Headline Theorem 3 (4D Spinor-Helicity, `BCJ` Duality, `KLT` Double Copy, and Penrose Twistors):**
    1. Exact spinor-helicity antisymmetry `⟨ij⟩ = -⟨ji⟩`, `[ij] = -[ji]` and the exact Schouten
       identity `⟨ij⟩⟨kl⟩ + ⟨ik⟩⟨lj⟩ + ⟨il⟩⟨jk⟩ = 0`.
    2. Exact 4-point massless momentum conservation implies `s + t + u = 0`, the exact `BCJ`
       amplitude relations `s A_4(1,2,3,4) = u A_4(1,3,2,4)` and `u A_4(1,2,4,3) = t A_4(1,2,3,4)`,
       exact `BCJ` kinematic Jacobi identity `n_s + n_t + n_u = 0`, exact color-ordered numerator
       reconstructions `A_4(1,2,3,4) = n_s / s - n_t / t` and `A_4(1,2,4,3) = -n_s / s + n_u / u`,
       and exact `KLT` gravitational double copy
       `M_4^{GR} = -s A_4(1,2,3,4) A_4(1,2,4,3) = n_s² / s + n_t² / t + n_u² / u` with genuine
       `Fin 4` leg-`2 ↔ 3` swap invariance `gsdcKltM4 (lam ∘ gsdcSwap23) (lamT ∘ gsdcSwap23) = gsdcKltM4 lam lamT`
       and nontrivial `2 ↔ 3` (indices `1 ↔ 2`) crossing symmetry
       `-(u * A_4(1,3,2,4) * A_4(1,3,4,2)) = gsdcKltM4 lam lamT` proved via momentum conservation
       and `BCJ` relations.
    3. Exact Penrose twistor incidence theorem: any two complexified 4D spacetime points `x, y`
       incident with the same nonzero twistor `(λ, μ)` (`μ^{α̇} = -i x^{α α̇} λ_α`, `λ ≠ 0`) are
       strictly null-separated (`det(x - y) = (x - y)² = 0`). -/
theorem thm_gsdc_spinor_helicity_bcj_klt_double_copy_and_twistors :
    (∀ a b : ℂ × ℂ, gsdcAngle a b = -gsdcAngle b a ∧ gsdcSquare a b = -gsdcSquare b a) ∧
    (∀ i j k l : ℂ × ℂ,
      gsdcAngle i j * gsdcAngle k l + gsdcAngle i k * gsdcAngle l j +
        gsdcAngle i l * gsdcAngle j k = 0) ∧
    (∀ (lam lamT : Fin 4 → ℂ × ℂ),
      gsdcMomCons4 lam lamT →
      let s := gsdcAngle (lam 0) (lam 1) * gsdcSquare (lamT 1) (lamT 0)
      let t := gsdcAngle (lam 1) (lam 2) * gsdcSquare (lamT 2) (lamT 1)
      let u := gsdcAngle (lam 0) (lam 2) * gsdcSquare (lamT 2) (lamT 0)
      s + t + u = 0 ∧
      (gsdcAngle (lam 0) (lam 1) ≠ 0 → gsdcAngle (lam 1) (lam 2) ≠ 0 →
       gsdcAngle (lam 2) (lam 3) ≠ 0 → gsdcAngle (lam 3) (lam 0) ≠ 0 →
       gsdcAngle (lam 0) (lam 2) ≠ 0 → gsdcAngle (lam 1) (lam 3) ≠ 0 →
       s ≠ 0 → t ≠ 0 → u ≠ 0 →
       let A1234 := gsdcParkeTaylor4 lam 0 1 2 3
       let A1324 := gsdcParkeTaylor4 lam 0 2 1 3
       let A1243 := gsdcParkeTaylor4 lam 0 1 3 2
       let C := A1234 / u
       let ns := gsdcBcjNs s t u C
       let nt := gsdcBcjNt s t u C
       let nu := gsdcBcjNu s t u C
       s * A1234 = u * A1324 ∧
       u * A1243 = t * A1234 ∧
       ns + nt + nu = 0 ∧
       ns / s - nt / t = A1234 ∧
       -ns / s + nu / u = A1243 ∧
       gsdcKltM4 lam lamT = ns ^ 2 / s + nt ^ 2 / t + nu ^ 2 / u ∧
       gsdcKltM4 (lam ∘ gsdcSwap23) (lamT ∘ gsdcSwap23) = gsdcKltM4 lam lamT ∧
       -(u * gsdcParkeTaylor4 lam 0 2 1 3 * gsdcParkeTaylor4 lam 0 2 3 1) =
         gsdcKltM4 lam lamT)) ∧
    (∀ (x y : GsdcSpacetime2x2) (lam mu : ℂ × ℂ),
      lam ≠ (0, 0) →
      gsdcTwistorIncidence x lam mu →
      gsdcTwistorIncidence y lam mu →
      gsdcMinkowskiSqDiff x y = 0) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro a b
    exact ⟨by unfold gsdcAngle; ring, by unfold gsdcSquare; ring⟩
  · intro i j k l
    unfold gsdcAngle
    ring
  · intro lam lamT hmc
    dsimp only
    have hstu := gsdc_mandelstam_stu_zero lam lamT hmc
    refine ⟨hstu, ?_⟩
    intro h01 h12 h23 h30 h02 h13 hs ht hu
    have h21 : gsdcAngle (lam 2) (lam 1) ≠ 0 := by
      intro h; apply h12; unfold gsdcAngle at h ⊢; linear_combination -h
    have h32 : gsdcAngle (lam 3) (lam 2) ≠ 0 := by
      intro h; apply h23; unfold gsdcAngle at h ⊢; linear_combination -h
    have h20 : gsdcAngle (lam 2) (lam 0) ≠ 0 := by
      intro h; apply h02; unfold gsdcAngle at h ⊢; linear_combination -h
    have hbcj1 :
        gsdcAngle (lam 0) (lam 1) * gsdcSquare (lamT 1) (lamT 0) * gsdcParkeTaylor4 lam 0 1 2 3 =
        gsdcAngle (lam 0) (lam 2) * gsdcSquare (lamT 2) (lamT 0) * gsdcParkeTaylor4 lam 0 2 1 3 := by
      have hmc40 := gsdc_momcons_contract lam lamT hmc (lam 3) (lamT 0)
      simp only [Fin.sum_univ_four] at hmc40
      have h33 : gsdcAngle (lam 3) (lam 3) = 0 := by unfold gsdcAngle; ring
      have h00 : gsdcSquare (lamT 0) (lamT 0) = 0 := by unfold gsdcSquare; ring
      rw [h33, h00, mul_zero, zero_mul, zero_add, add_zero] at hmc40
      have hrel :
          gsdcAngle (lam 1) (lam 3) * gsdcSquare (lamT 1) (lamT 0) =
          -(gsdcAngle (lam 2) (lam 3) * gsdcSquare (lamT 2) (lamT 0)) := by
        have ha : gsdcAngle (lam 3) (lam 1) = -gsdcAngle (lam 1) (lam 3) := by
          unfold gsdcAngle; ring
        have hb : gsdcAngle (lam 3) (lam 2) = -gsdcAngle (lam 2) (lam 3) := by
          unfold gsdcAngle; ring
        linear_combination -hmc40 + gsdcSquare (lamT 1) (lamT 0) * ha +
          gsdcSquare (lamT 2) (lamT 0) * hb
      have h21eq : gsdcAngle (lam 2) (lam 1) = -gsdcAngle (lam 1) (lam 2) := by
        unfold gsdcAngle; ring
      have hD1 : gsdcAngle (lam 0) (lam 1) * gsdcAngle (lam 1) (lam 2) *
          gsdcAngle (lam 2) (lam 3) * gsdcAngle (lam 3) (lam 0) ≠ 0 :=
        mul_ne_zero (mul_ne_zero (mul_ne_zero h01 h12) h23) h30
      have hD2 : gsdcAngle (lam 0) (lam 2) * gsdcAngle (lam 2) (lam 1) *
          gsdcAngle (lam 1) (lam 3) * gsdcAngle (lam 3) (lam 0) ≠ 0 :=
        mul_ne_zero (mul_ne_zero (mul_ne_zero h02 h21) h13) h30
      unfold gsdcParkeTaylor4
      rw [mul_div_assoc', mul_div_assoc', div_eq_div_iff hD1 hD2, h21eq]
      linear_combination -(gsdcAngle (lam 0) (lam 1) ^ 5 * gsdcAngle (lam 0) (lam 2) *
        gsdcAngle (lam 1) (lam 2) * gsdcAngle (lam 3) (lam 0)) * hrel
    have hbcj2 :
        gsdcAngle (lam 0) (lam 2) * gsdcSquare (lamT 2) (lamT 0) * gsdcParkeTaylor4 lam 0 1 3 2 =
        gsdcAngle (lam 1) (lam 2) * gsdcSquare (lamT 2) (lamT 1) * gsdcParkeTaylor4 lam 0 1 2 3 := by
      have hmc42 := gsdc_momcons_contract lam lamT hmc (lam 3) (lamT 2)
      simp only [Fin.sum_univ_four] at hmc42
      have h33 : gsdcAngle (lam 3) (lam 3) = 0 := by unfold gsdcAngle; ring
      have h22 : gsdcSquare (lamT 2) (lamT 2) = 0 := by unfold gsdcSquare; ring
      rw [h33, h22, mul_zero, zero_mul, add_zero, add_zero] at hmc42
      have hrel :
          gsdcAngle (lam 3) (lam 0) * gsdcSquare (lamT 2) (lamT 0) =
          gsdcAngle (lam 1) (lam 3) * gsdcSquare (lamT 2) (lamT 1) := by
        have ha : gsdcSquare (lamT 0) (lamT 2) = -gsdcSquare (lamT 2) (lamT 0) := by
          unfold gsdcSquare; ring
        have hb : gsdcSquare (lamT 1) (lamT 2) = -gsdcSquare (lamT 2) (lamT 1) := by
          unfold gsdcSquare; ring
        have hc : gsdcAngle (lam 3) (lam 1) = -gsdcAngle (lam 1) (lam 3) := by
          unfold gsdcAngle; ring
        linear_combination -hmc42 + gsdcAngle (lam 3) (lam 0) * ha +
          gsdcAngle (lam 3) (lam 1) * hb - gsdcSquare (lamT 2) (lamT 1) * hc
      have h32eq : gsdcAngle (lam 3) (lam 2) = -gsdcAngle (lam 2) (lam 3) := by
        unfold gsdcAngle; ring
      have h20eq : gsdcAngle (lam 2) (lam 0) = -gsdcAngle (lam 0) (lam 2) := by
        unfold gsdcAngle; ring
      have hD3 : gsdcAngle (lam 0) (lam 1) * gsdcAngle (lam 1) (lam 3) *
          gsdcAngle (lam 3) (lam 2) * gsdcAngle (lam 2) (lam 0) ≠ 0 :=
        mul_ne_zero (mul_ne_zero (mul_ne_zero h01 h13) h32) h20
      have hD1 : gsdcAngle (lam 0) (lam 1) * gsdcAngle (lam 1) (lam 2) *
          gsdcAngle (lam 2) (lam 3) * gsdcAngle (lam 3) (lam 0) ≠ 0 :=
        mul_ne_zero (mul_ne_zero (mul_ne_zero h01 h12) h23) h30
      unfold gsdcParkeTaylor4
      rw [mul_div_assoc', mul_div_assoc', div_eq_div_iff hD3 hD1, h32eq, h20eq]
      linear_combination (gsdcAngle (lam 0) (lam 1) ^ 5 * gsdcAngle (lam 0) (lam 2) *
        gsdcAngle (lam 1) (lam 2) * gsdcAngle (lam 2) (lam 3)) * hrel
    set s := gsdcAngle (lam 0) (lam 1) * gsdcSquare (lamT 1) (lamT 0)
    set t := gsdcAngle (lam 1) (lam 2) * gsdcSquare (lamT 2) (lamT 1)
    set u := gsdcAngle (lam 0) (lam 2) * gsdcSquare (lamT 2) (lamT 0)
    set A1234 := gsdcParkeTaylor4 lam 0 1 2 3
    set A1243 := gsdcParkeTaylor4 lam 0 1 3 2
    set C := A1234 / u
    have hA1234_C : A1234 = u * C := by
      simp only [C]
      exact (mul_div_cancel₀ A1234 hu).symm
    have hA1243_C : A1243 = t * C := by
      have h1 : u * A1243 = u * (t * C) := by
        calc u * A1243 = t * A1234 := hbcj2
          _ = t * (u * C) := by rw [hA1234_C]
          _ = u * (t * C) := by ring
      exact mul_left_cancel₀ hu h1
    have hns_s : gsdcBcjNs s t u C / s = (1 / 3 : ℂ) * (u - t) * C := by
      unfold gsdcBcjNs; rw [div_eq_iff hs]; push_cast; ring
    have hnt_t : gsdcBcjNt s t u C / t = (1 / 3 : ℂ) * (s - u) * C := by
      unfold gsdcBcjNt; rw [div_eq_iff ht]; push_cast; ring
    have hnu_u : gsdcBcjNu s t u C / u = (1 / 3 : ℂ) * (t - s) * C := by
      unfold gsdcBcjNu; rw [div_eq_iff hu]; push_cast; ring
    have hns2_s : gsdcBcjNs s t u C ^ 2 / s = (1 / 9 : ℂ) * s * (u - t) ^ 2 * C ^ 2 := by
      unfold gsdcBcjNs; rw [div_eq_iff hs]; push_cast; ring
    have hnt2_t : gsdcBcjNt s t u C ^ 2 / t = (1 / 9 : ℂ) * t * (s - u) ^ 2 * C ^ 2 := by
      unfold gsdcBcjNt; rw [div_eq_iff ht]; push_cast; ring
    have hnu2_u : gsdcBcjNu s t u C ^ 2 / u = (1 / 9 : ℂ) * u * (t - s) ^ 2 * C ^ 2 := by
      unfold gsdcBcjNu; rw [div_eq_iff hu]; push_cast; ring
    refine ⟨hbcj1, hbcj2, ?_, ?_, ?_, ?_, ?_, ?_⟩
    · unfold gsdcBcjNs gsdcBcjNt gsdcBcjNu
      ring
    · rw [hns_s, hnt_t, hA1234_C]
      linear_combination -((1 / 3 : ℂ) * C * hstu)
    · rw [neg_div, hns_s, hnu_u, hA1243_C]
      linear_combination -((1 / 3 : ℂ) * C * hstu)
    · unfold gsdcKltM4
      change -s * A1234 * A1243 = _
      rw [hns2_s, hnt2_t, hnu2_u, hA1234_C, hA1243_C]
      linear_combination -((1 / 9 : ℂ) * C ^ 2 * (s * t + t * u + u * s) * hstu)
    · have hs0 : gsdcSwap23 0 = 0 := by decide
      have hs1 : gsdcSwap23 1 = 1 := by decide
      have hs2 : gsdcSwap23 2 = 3 := by decide
      have hs3 : gsdcSwap23 3 = 2 := by decide
      unfold gsdcKltM4 gsdcParkeTaylor4
      simp only [Function.comp_apply, hs0, hs1, hs2, hs3]
      ring
    · have hA1342 : gsdcParkeTaylor4 lam 0 2 3 1 = A1243 := by
        dsimp only [A1243]
        unfold gsdcParkeTaylor4
        congr 1
        unfold gsdcAngle
        ring
      have hbcj1' : s * A1234 = u * gsdcParkeTaylor4 lam 0 2 1 3 := hbcj1
      rw [hA1342]
      unfold gsdcKltM4
      change -(u * gsdcParkeTaylor4 lam 0 2 1 3 * A1243) = -s * A1234 * A1243
      linear_combination A1243 * hbcj1'
  · intro x y lam mu hlam hx hy
    rcases hx with ⟨hx1, hx2⟩
    rcases hy with ⟨hy1, hy2⟩
    have hI : (-Complex.I : ℂ) ≠ 0 := by
      intro h
      have him := congrArg Complex.im h
      simp at him
    have h1 : (x.x00 - y.x00) * lam.1 + (x.x01 - y.x01) * lam.2 = 0 := by
      have hdiff : -Complex.I * ((x.x00 - y.x00) * lam.1 + (x.x01 - y.x01) * lam.2) = 0 := by
        linear_combination -hx1 + hy1
      exact (mul_eq_zero.mp hdiff).resolve_left hI
    have h2 : (x.x10 - y.x10) * lam.1 + (x.x11 - y.x11) * lam.2 = 0 := by
      have hdiff : -Complex.I * ((x.x10 - y.x10) * lam.1 + (x.x11 - y.x11) * lam.2) = 0 := by
        linear_combination -hx2 + hy2
      exact (mul_eq_zero.mp hdiff).resolve_left hI
    have hd1 : gsdcMinkowskiSqDiff x y * lam.1 = 0 := by
      unfold gsdcMinkowskiSqDiff
      linear_combination (x.x11 - y.x11) * h1 - (x.x01 - y.x01) * h2
    have hd2 : gsdcMinkowskiSqDiff x y * lam.2 = 0 := by
      unfold gsdcMinkowskiSqDiff
      linear_combination (x.x00 - y.x00) * h2 - (x.x10 - y.x10) * h1
    by_cases hlam1 : lam.1 = 0
    · have hlam2 : lam.2 ≠ 0 := by
        intro hlam2
        apply hlam
        exact Prod.ext hlam1 hlam2
      exact (mul_eq_zero.mp hd2).resolve_right hlam2
    · exact (mul_eq_zero.mp hd1).resolve_right hlam1

/-! ## Section 4: 4D Maxwell `SL(2, ℤ)` Electric-Magnetic Duality and `BMS₄` Semidirect-Product Algebra -/

/-- 4D Maxwell electromagnetic energy density `u(E, B) = (|E|² + |B|²) / 2`. -/
noncomputable def gsdcMaxwellEnergy (E B : Fin 3 → ℝ) : ℝ :=
  ((∑ i : Fin 3, E i ^ 2) + (∑ i : Fin 3, B i ^ 2)) / 2

/-- 4D Maxwell Poynting vector `S(E, B) = E × B`. -/
def gsdcMaxwellPoynting (E B : Fin 3 → ℝ) : Fin 3 → ℝ :=
  ![E 1 * B 2 - E 2 * B 1, E 2 * B 0 - E 0 * B 2, E 0 * B 1 - E 1 * B 0]

/-- Electric-magnetic `S`-duality map `S(E, B) = (B, -E)`. -/
def gsdcEmDualS (EB : (Fin 3 → ℝ) × (Fin 3 → ℝ)) : (Fin 3 → ℝ) × (Fin 3 → ℝ) :=
  (EB.2, fun i => -EB.1 i)

/-- Continuous `SO(2)` electromagnetic duality rotation by angle `θ`. -/
noncomputable def gsdcEmDualRot (θ : ℝ) (E B : Fin 3 → ℝ) :
    (Fin 3 → ℝ) × (Fin 3 → ℝ) :=
  (fun i => Real.cos θ * E i + Real.sin θ * B i,
   fun i => -Real.sin θ * E i + Real.cos θ * B i)

/-- `SL(2, ℤ)` modular `S` generator `[[0, -1], [1, 0]]`. -/
def gsdcSL2S : Matrix (Fin 2) (Fin 2) ℤ :=
  !![0, -1; 1, 0]

/-- `SL(2, ℤ)` modular `T` generator `[[1, 1], [0, 1]]`. -/
def gsdcSL2T : Matrix (Fin 2) (Fin 2) ℤ :=
  !![1, 1; 0, 1]

/-- General `BMS₄` semidirect-product Lie bracket `[(L₁, f₁), (L₂, f₂)] = ([L₁, L₂], ρ(L₁) f₂ - ρ(L₂) f₁)`
    on `M_n(ℝ) × V` for any linear action `ρ`. -/
def gsdcBmsBracket {n : ℕ} {V : Type*} [AddCommGroup V]
    (ρ : Matrix (Fin n) (Fin n) ℝ → V → V)
    (X Y : Matrix (Fin n) (Fin n) ℝ × V) : Matrix (Fin n) (Fin n) ℝ × V :=
  (X.1 * Y.1 - Y.1 * X.1, ρ X.1 Y.2 - ρ Y.1 X.2)

/-- Pure supertranslation generator `T(f) = (0, f)` in `BMS₄`. -/
def gsdcBmsTrans {n : ℕ} {V : Type*} (f : V) : Matrix (Fin n) (Fin n) ℝ × V :=
  (0, f)

/-- Pure Lorentz generator `(L, 0)` in `BMS₄`. -/
def gsdcBmsLor {n : ℕ} {V : Type*} [Zero V] (L : Matrix (Fin n) (Fin n) ℝ) :
    Matrix (Fin n) (Fin n) ℝ × V :=
  (L, 0)

/-- Dimension of the truncated `BMS₄` spherical-harmonic supertranslation space `ℓ ≤ L`:
    `∑_{ℓ=0}^L (2ℓ + 1) = (L + 1)²`. -/
def gsdcBmsHarmonicDim (L : ℕ) : ℕ :=
  ∑ ℓ ∈ Finset.range (L + 1), (2 * ℓ + 1)

/-- Quadrupole `ℓ = 2` supertranslation harmonic `f₂(n) = 2 z² - x² - y²` on the celestial sphere
    `S² ⊂ ℝ³`, contrasted against the 4D Poincaré `ℓ = 0, 1` span `a₀ + a₁ x + a₂ y + a₃ z`. -/
def gsdcQuadrupoleHarmonic (x y z : ℝ) : ℝ :=
  2 * z ^ 2 - x ^ 2 - y ^ 2

/-- Minkowski metric `η = diag(1, -1, -1, -1)` on the 4D `ℓ ≤ 1` translation basis `{1, x, y, z}`. -/
def gsdcMinkEta : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j =>
    if i.val = 0 ∧ j.val = 0 then 1
    else if i.val = j.val then -1
    else 0

/-- `so(3, 1)` spatial rotation generator `J_x` on `{1, x, y, z}`. -/
def gsdcLorJx : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j =>
    if i.val = 3 ∧ j.val = 2 then 1 else if i.val = 2 ∧ j.val = 3 then -1 else 0

/-- `so(3, 1)` spatial rotation generator `J_y` on `{1, x, y, z}`. -/
def gsdcLorJy : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j =>
    if i.val = 1 ∧ j.val = 3 then 1 else if i.val = 3 ∧ j.val = 1 then -1 else 0

/-- `so(3, 1)` spatial rotation generator `J_z` on `{1, x, y, z}`. -/
def gsdcLorJz : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j =>
    if i.val = 2 ∧ j.val = 1 then 1 else if i.val = 1 ∧ j.val = 2 then -1 else 0

/-- `so(3, 1)` Lorentz boost generator `K_x` on `{1, x, y, z}`. -/
def gsdcLorKx : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j =>
    if (i.val = 0 ∧ j.val = 1) ∨ (i.val = 1 ∧ j.val = 0) then 1 else 0

/-- `so(3, 1)` Lorentz boost generator `K_y` on `{1, x, y, z}`. -/
def gsdcLorKy : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j =>
    if (i.val = 0 ∧ j.val = 2) ∨ (i.val = 2 ∧ j.val = 0) then 1 else 0

/-- `so(3, 1)` Lorentz boost generator `K_z` on `{1, x, y, z}`. -/
def gsdcLorKz : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j =>
    if (i.val = 0 ∧ j.val = 3) ∨ (i.val = 3 ∧ j.val = 0) then 1 else 0

/-- Conformal weight-`1` `BMS₄` Lorentz boost operator `K_z` acting on a smooth function `f(x, y, z)`
    on the celestial sphere `S²` (`x² + y² + z² = 1`) given its partial derivatives `(fx, fy, fz)`:
    `(K_z f)(x, y, z) = z f + (1 - z²) ∂_z f - z (x ∂_x f + y ∂_y f)`. -/
def gsdcBmsBoostKzOp (f fx fy fz : ℝ → ℝ → ℝ → ℝ) (x y z : ℝ) : ℝ :=
  z * f x y z + (1 - z ^ 2) * fz x y z - z * (x * fx x y z + y * fy x y z)

/-- Action of the conformal weight-`1` Lorentz boost `K_z` on the `ℓ = 2` quadrupole supertranslation
    `Y_{2,0}(x, y, z) = 2 z² - x² - y²` on `S²`. -/
def gsdcBmsKzQuadrupole (x y z : ℝ) : ℝ :=
  gsdcBmsBoostKzOp gsdcQuadrupoleHarmonic
    (fun x _ _ => -2 * x) (fun _ y _ => -2 * y) (fun _ _ z => 4 * z) x y z

private theorem gsdc_so31_comm_jj :
    gsdcLorJx * gsdcLorJy - gsdcLorJy * gsdcLorJx = gsdcLorJz ∧
    gsdcLorJy * gsdcLorJz - gsdcLorJz * gsdcLorJy = gsdcLorJx ∧
    gsdcLorJz * gsdcLorJx - gsdcLorJx * gsdcLorJz = gsdcLorJy := by
  refine ⟨?_, ?_, ?_⟩ <;>
    (ext i j; fin_cases i <;> fin_cases j <;>
      (simp only [Matrix.sub_apply, Matrix.mul_apply, gsdcLorJx, gsdcLorJy, gsdcLorJz,
        Matrix.of_apply, Fin.sum_univ_four]; norm_num))

private theorem gsdc_so31_comm_kk :
    gsdcLorKx * gsdcLorKy - gsdcLorKy * gsdcLorKx = -gsdcLorJz ∧
    gsdcLorKy * gsdcLorKz - gsdcLorKz * gsdcLorKy = -gsdcLorJx ∧
    gsdcLorKz * gsdcLorKx - gsdcLorKx * gsdcLorKz = -gsdcLorJy := by
  refine ⟨?_, ?_, ?_⟩ <;>
    (ext i j; fin_cases i <;> fin_cases j <;>
      (simp only [Matrix.sub_apply, Matrix.neg_apply, Matrix.mul_apply, gsdcLorJx, gsdcLorJy,
        gsdcLorJz, gsdcLorKx, gsdcLorKy, gsdcLorKz, Matrix.of_apply, Fin.sum_univ_four];
        norm_num))

private theorem gsdc_so31_comm_jk_a :
    gsdcLorJx * gsdcLorKy - gsdcLorKy * gsdcLorJx = gsdcLorKz ∧
    gsdcLorJy * gsdcLorKz - gsdcLorKz * gsdcLorJy = gsdcLorKx ∧
    gsdcLorJz * gsdcLorKx - gsdcLorKx * gsdcLorJz = gsdcLorKy := by
  refine ⟨?_, ?_, ?_⟩ <;>
    (ext i j; fin_cases i <;> fin_cases j <;>
      (simp only [Matrix.sub_apply, Matrix.mul_apply, gsdcLorJx, gsdcLorJy, gsdcLorJz,
        gsdcLorKx, gsdcLorKy, gsdcLorKz, Matrix.of_apply, Fin.sum_univ_four]; norm_num))

private theorem gsdc_so31_comm_jk_b :
    gsdcLorJx * gsdcLorKz - gsdcLorKz * gsdcLorJx = -gsdcLorKy ∧
    gsdcLorJy * gsdcLorKx - gsdcLorKx * gsdcLorJy = -gsdcLorKz ∧
    gsdcLorJz * gsdcLorKy - gsdcLorKy * gsdcLorJz = -gsdcLorKx := by
  refine ⟨?_, ?_, ?_⟩ <;>
    (ext i j; fin_cases i <;> fin_cases j <;>
      (simp only [Matrix.sub_apply, Matrix.neg_apply, Matrix.mul_apply, gsdcLorJx, gsdcLorJy,
        gsdcLorJz, gsdcLorKx, gsdcLorKy, gsdcLorKz, Matrix.of_apply, Fin.sum_univ_four];
        norm_num))

private theorem gsdc_so31_comm_jk_diag :
    gsdcLorJx * gsdcLorKx - gsdcLorKx * gsdcLorJx = 0 ∧
    gsdcLorJy * gsdcLorKy - gsdcLorKy * gsdcLorJy = 0 ∧
    gsdcLorJz * gsdcLorKz - gsdcLorKz * gsdcLorJz = 0 := by
  refine ⟨?_, ?_, ?_⟩ <;>
    (ext i j; fin_cases i <;> fin_cases j <;>
      (simp only [Matrix.sub_apply, Matrix.mul_apply, Matrix.zero_apply, gsdcLorJx, gsdcLorJy,
        gsdcLorJz, gsdcLorKx, gsdcLorKy, gsdcLorKz, Matrix.of_apply, Fin.sum_univ_four];
        norm_num))

private theorem gsdc_so31_metric_j :
    gsdcLorJxᵀ * gsdcMinkEta + gsdcMinkEta * gsdcLorJx = 0 ∧
    gsdcLorJyᵀ * gsdcMinkEta + gsdcMinkEta * gsdcLorJy = 0 ∧
    gsdcLorJzᵀ * gsdcMinkEta + gsdcMinkEta * gsdcLorJz = 0 := by
  refine ⟨?_, ?_, ?_⟩ <;>
    (ext i j; fin_cases i <;> fin_cases j <;>
      (simp only [Matrix.add_apply, Matrix.mul_apply, Matrix.transpose_apply, Matrix.zero_apply,
        gsdcLorJx, gsdcLorJy, gsdcLorJz, gsdcMinkEta, Matrix.of_apply, Fin.sum_univ_four];
        norm_num))

private theorem gsdc_so31_metric_k :
    gsdcLorKxᵀ * gsdcMinkEta + gsdcMinkEta * gsdcLorKx = 0 ∧
    gsdcLorKyᵀ * gsdcMinkEta + gsdcMinkEta * gsdcLorKy = 0 ∧
    gsdcLorKzᵀ * gsdcMinkEta + gsdcMinkEta * gsdcLorKz = 0 := by
  refine ⟨?_, ?_, ?_⟩ <;>
    (ext i j; fin_cases i <;> fin_cases j <;>
      (simp only [Matrix.add_apply, Matrix.mul_apply, Matrix.transpose_apply, Matrix.zero_apply,
        gsdcLorKx, gsdcLorKy, gsdcLorKz, gsdcMinkEta, Matrix.of_apply, Fin.sum_univ_four];
        norm_num))

private theorem gsdc_so31_comm_algebra :
    (gsdcLorJx * gsdcLorJy - gsdcLorJy * gsdcLorJx = gsdcLorJz ∧
      gsdcLorJy * gsdcLorJz - gsdcLorJz * gsdcLorJy = gsdcLorJx ∧
      gsdcLorJz * gsdcLorJx - gsdcLorJx * gsdcLorJz = gsdcLorJy) ∧
    (gsdcLorKx * gsdcLorKy - gsdcLorKy * gsdcLorKx = -gsdcLorJz ∧
      gsdcLorKy * gsdcLorKz - gsdcLorKz * gsdcLorKy = -gsdcLorJx ∧
      gsdcLorKz * gsdcLorKx - gsdcLorKx * gsdcLorKz = -gsdcLorJy) ∧
    (gsdcLorJx * gsdcLorKy - gsdcLorKy * gsdcLorJx = gsdcLorKz ∧
      gsdcLorJy * gsdcLorKz - gsdcLorKz * gsdcLorJy = gsdcLorKx ∧
      gsdcLorJz * gsdcLorKx - gsdcLorKx * gsdcLorJz = gsdcLorKy ∧
      gsdcLorJx * gsdcLorKz - gsdcLorKz * gsdcLorJx = -gsdcLorKy ∧
      gsdcLorJy * gsdcLorKx - gsdcLorKx * gsdcLorJy = -gsdcLorKz ∧
      gsdcLorJz * gsdcLorKy - gsdcLorKy * gsdcLorJz = -gsdcLorKx ∧
      gsdcLorJx * gsdcLorKx - gsdcLorKx * gsdcLorJx = 0 ∧
      gsdcLorJy * gsdcLorKy - gsdcLorKy * gsdcLorJy = 0 ∧
      gsdcLorJz * gsdcLorKz - gsdcLorKz * gsdcLorJz = 0) ∧
    (gsdcLorJxᵀ * gsdcMinkEta + gsdcMinkEta * gsdcLorJx = 0 ∧
      gsdcLorJyᵀ * gsdcMinkEta + gsdcMinkEta * gsdcLorJy = 0 ∧
      gsdcLorJzᵀ * gsdcMinkEta + gsdcMinkEta * gsdcLorJz = 0 ∧
      gsdcLorKxᵀ * gsdcMinkEta + gsdcMinkEta * gsdcLorKx = 0 ∧
      gsdcLorKyᵀ * gsdcMinkEta + gsdcMinkEta * gsdcLorKy = 0 ∧
      gsdcLorKzᵀ * gsdcMinkEta + gsdcMinkEta * gsdcLorKz = 0) :=
  ⟨gsdc_so31_comm_jj, gsdc_so31_comm_kk,
    ⟨gsdc_so31_comm_jk_a.1, gsdc_so31_comm_jk_a.2.1, gsdc_so31_comm_jk_a.2.2,
      gsdc_so31_comm_jk_b.1, gsdc_so31_comm_jk_b.2.1, gsdc_so31_comm_jk_b.2.2,
      gsdc_so31_comm_jk_diag.1, gsdc_so31_comm_jk_diag.2.1, gsdc_so31_comm_jk_diag.2.2⟩,
    ⟨gsdc_so31_metric_j.1, gsdc_so31_metric_j.2.1, gsdc_so31_metric_j.2.2,
      gsdc_so31_metric_k.1, gsdc_so31_metric_k.2.1, gsdc_so31_metric_k.2.2⟩⟩

private theorem gsdc_complex_div_im (a b : ℂ) (hb : b ≠ 0) :
    (a / b).im = (b.re * a.im - b.im * a.re) / Complex.normSq b := by
  have hnorm_pos : 0 < Complex.normSq b := Complex.normSq_pos.mpr hb
  have hmul : (a / b) * b = a := div_mul_cancel₀ a hb
  have hre : (a / b).re * b.re - (a / b).im * b.im = a.re := by
    have h := congrArg Complex.re hmul
    simpa [Complex.mul_re] using h
  have him : (a / b).re * b.im + (a / b).im * b.re = a.im := by
    have h := congrArg Complex.im hmul
    simpa [Complex.mul_im] using h
  have hns : Complex.normSq b = b.re * b.re + b.im * b.im := Complex.normSq_apply b
  rw [eq_div_iff (ne_of_gt hnorm_pos), hns]
  linear_combination b.re * him - b.im * hre

private theorem gsdc_bms_harmonic_dim_eq (L : ℕ) :
    gsdcBmsHarmonicDim L = (L + 1) ^ 2 := by
  induction L with
  | zero => simp [gsdcBmsHarmonicDim]
  | succ k ih =>
    unfold gsdcBmsHarmonicDim at ih ⊢
    rw [Finset.sum_range_succ, ih]
    ring

private theorem gsdc_six_cancel {M : Type*} [AddCommGroup M] (x₁ x₂ x₃ x₄ x₅ x₆ : M) :
    ((x₁ - x₂) - (x₃ - x₄)) + ((x₃ - x₅) - (x₆ - x₂)) + ((x₆ - x₄) - (x₁ - x₅)) = 0 := by
  have hswap : ∀ a b c d : M, (a - b) + (c - d) = (a - d) + (c - b) := by
    intro a b c d
    simp only [sub_eq_add_neg, add_assoc]
    rw [add_left_comm (-b) c (-d), add_comm (-b) (-d), ← add_left_comm (-d) c (-b)]
  have hcancelR : ∀ a b c : M, (a - c) - (b - c) = a - b := by
    intro a b c
    rw [sub_eq_add_neg (a - c), sub_eq_add_neg b c, neg_add_rev, neg_neg,
      sub_eq_add_neg a c, add_assoc, ← add_assoc (-c) c (-b), neg_add_cancel, zero_add,
      ← sub_eq_add_neg]
  have hcancelL : ∀ a b c : M, (a - b) - (a - c) = c - b := by
    intro a b c
    rw [sub_eq_add_neg (a - b), sub_eq_add_neg a c, neg_add_rev, neg_neg,
      sub_eq_add_neg a b, add_comm a (-b), add_assoc, add_left_comm a c (-a),
      add_neg_cancel, add_zero, add_comm (-b) c, ← sub_eq_add_neg]
  calc ((x₁ - x₂) - (x₃ - x₄)) + ((x₃ - x₅) - (x₆ - x₂)) + ((x₆ - x₄) - (x₁ - x₅))
      = (((x₁ - x₂) - (x₆ - x₂)) + ((x₃ - x₅) - (x₃ - x₄))) + ((x₆ - x₄) - (x₁ - x₅)) := by
        rw [hswap (x₁ - x₂) (x₃ - x₄) (x₃ - x₅) (x₆ - x₂)]
    _ = ((x₁ - x₆) + (x₄ - x₅)) + ((x₆ - x₄) - (x₁ - x₅)) := by
        rw [hcancelR x₁ x₆ x₂, hcancelL x₃ x₅ x₄]
    _ = (((x₁ - x₆) + (x₆ - x₄)) + (x₄ - x₅)) - (x₁ - x₅) := by
        rw [← add_sub_assoc, add_assoc (x₁ - x₆), add_comm (x₄ - x₅), ← add_assoc]
    _ = (x₁ - x₅) - (x₁ - x₅) := by
        rw [sub_add_sub_cancel x₁ x₆ x₄, sub_add_sub_cancel x₁ x₄ x₅]
    _ = 0 := sub_self _

/-- **Headline Theorem 4 (4D Maxwell `SL(2, ℤ)` Duality and `BMS₄` Semidirect-Product Algebra):**
    1. Exact 4D Maxwell energy density and Poynting vector invariance under both the discrete
       duality generator `S: (E, B) ↦ (B, -E)` (`S⁴ = I`) and continuous `SO(2)` duality rotations.
    2. Exact `SL(2, ℤ)` modular relations `det S = 1`, `det T = 1`, `S² = -I`, `(S T)³ = -I`, and
       upper half-plane preservation: for any `τ : ℂ` with `Im(τ) > 0`, `Im(-1/τ) = Im(τ)/|τ|² > 0`,
       `Im(τ + 1) = Im(τ) > 0`, and for every `[[a, b], [c, d]] ∈ SL(2, ℤ)`,
       `Im((a τ + b)/(c τ + d)) = Im(τ) / |c τ + d|² > 0`.
    3. Exact `BMS₄` semidirect-product Lie algebra: for any Lie-algebra representation `ρ` of
       `so(3, 1)` on supertranslations `V`, supertranslations form an Abelian ideal
       `[T(f₁), T(f₂)] = 0`, Lorentz generators act covariantly `[L, T(f)] = T(ρ(L) f)`, and the
       bracket satisfies exact antisymmetry `[X, Y] + [Y, X] = 0` and the Jacobi identity.
    4. Explicit `4 × 4` `so(3, 1)` Lorentz rotation and boost generators `(J_x, J_y, J_z, K_x, K_y, K_z)`
       on the `ℓ ≤ 1` translation basis `{1, x, y, z}` proving exact `[J_i, J_j] = ε_{ijk} J_k`,
       `[K_i, K_j] = -ε_{ijk} J_k`, `[J_i, K_j] = ε_{ijk} K_k`, Minkowski invariance `Lᵀ η + η L = 0`,
       exact `ℓ ≤ 1` Poincaré closure under the conformal weight-`1` boost operator `K_z` on `S²`,
       harmonic dimension `dim(ℓ ≤ L) = (L + 1)²`, strict independence of the `ℓ = 2` quadrupole
       `2 z² - x² - y²` from `span{ℓ ≤ 1}`, and exact `ℓ = 2 → ℓ = 3` boost leakage
       `K_z(2 z² - x² - y²) = 5 z - 3 z³ = -(3/5)(5 z³ - 3 z) + (16/5) z` lying strictly outside
       `span{ℓ ≤ 2}` on `S²`. -/
theorem thm_gsdc_maxwell_sl2z_duality_and_bms_algebra :
    (∀ E B : Fin 3 → ℝ,
      gsdcMaxwellEnergy (gsdcEmDualS (E, B)).1 (gsdcEmDualS (E, B)).2 = gsdcMaxwellEnergy E B ∧
      gsdcMaxwellPoynting (gsdcEmDualS (E, B)).1 (gsdcEmDualS (E, B)).2 = gsdcMaxwellPoynting E B ∧
      gsdcEmDualS (gsdcEmDualS (gsdcEmDualS (gsdcEmDualS (E, B)))) = (E, B)) ∧
    (∀ (θ : ℝ) (E B : Fin 3 → ℝ),
      gsdcMaxwellEnergy (gsdcEmDualRot θ E B).1 (gsdcEmDualRot θ E B).2 = gsdcMaxwellEnergy E B ∧
      gsdcMaxwellPoynting (gsdcEmDualRot θ E B).1 (gsdcEmDualRot θ E B).2 = gsdcMaxwellPoynting E B) ∧
    (gsdcSL2S.det = 1 ∧ gsdcSL2T.det = 1 ∧
      gsdcSL2S ^ 2 = -1 ∧ (gsdcSL2S * gsdcSL2T) ^ 3 = -1) ∧
    (∀ τ : ℂ, 0 < τ.im →
      (-1 / τ).im = τ.im / Complex.normSq τ ∧ 0 < (-1 / τ).im ∧ (τ + 1).im = τ.im ∧
      ∀ a b c d : ℤ, a * d - b * c = 1 →
        (c : ℂ) * τ + (d : ℂ) ≠ 0 ∧
        (((a : ℂ) * τ + (b : ℂ)) / ((c : ℂ) * τ + (d : ℂ))).im =
          τ.im / Complex.normSq ((c : ℂ) * τ + (d : ℂ)) ∧
        0 < (((a : ℂ) * τ + (b : ℂ)) / ((c : ℂ) * τ + (d : ℂ))).im) ∧
    (∀ {n : ℕ} {V : Type*} [AddCommGroup V]
      (ρ : Matrix (Fin n) (Fin n) ℝ → V → V),
      (∀ v : V, ρ 0 v = 0) →
      (∀ A B : Matrix (Fin n) (Fin n) ℝ, ∀ v : V,
        ρ (A * B - B * A) v = ρ A (ρ B v) - ρ B (ρ A v)) →
      (∀ A : Matrix (Fin n) (Fin n) ℝ, ∀ u v : V, ρ A (u - v) = ρ A u - ρ A v) →
      (∀ f₁ f₂ : V, gsdcBmsBracket ρ (gsdcBmsTrans f₁) (gsdcBmsTrans f₂) = 0) ∧
      (∀ L : Matrix (Fin n) (Fin n) ℝ, ∀ f : V,
        gsdcBmsBracket ρ (gsdcBmsLor L) (gsdcBmsTrans f) = gsdcBmsTrans (ρ L f)) ∧
      (∀ X Y : Matrix (Fin n) (Fin n) ℝ × V,
        gsdcBmsBracket ρ X Y + gsdcBmsBracket ρ Y X = 0) ∧
      (∀ X Y Z : Matrix (Fin n) (Fin n) ℝ × V,
        gsdcBmsBracket ρ X (gsdcBmsBracket ρ Y Z) +
        gsdcBmsBracket ρ Y (gsdcBmsBracket ρ Z X) +
        gsdcBmsBracket ρ Z (gsdcBmsBracket ρ X Y) = 0)) ∧
    ((gsdcLorJx * gsdcLorJy - gsdcLorJy * gsdcLorJx = gsdcLorJz ∧
        gsdcLorJy * gsdcLorJz - gsdcLorJz * gsdcLorJy = gsdcLorJx ∧
        gsdcLorJz * gsdcLorJx - gsdcLorJx * gsdcLorJz = gsdcLorJy) ∧
      (gsdcLorKx * gsdcLorKy - gsdcLorKy * gsdcLorKx = -gsdcLorJz ∧
        gsdcLorKy * gsdcLorKz - gsdcLorKz * gsdcLorKy = -gsdcLorJx ∧
        gsdcLorKz * gsdcLorKx - gsdcLorKx * gsdcLorKz = -gsdcLorJy) ∧
      (gsdcLorJx * gsdcLorKy - gsdcLorKy * gsdcLorJx = gsdcLorKz ∧
        gsdcLorJy * gsdcLorKz - gsdcLorKz * gsdcLorJy = gsdcLorKx ∧
        gsdcLorJz * gsdcLorKx - gsdcLorKx * gsdcLorJz = gsdcLorKy ∧
        gsdcLorJx * gsdcLorKz - gsdcLorKz * gsdcLorJx = -gsdcLorKy ∧
        gsdcLorJy * gsdcLorKx - gsdcLorKx * gsdcLorJy = -gsdcLorKz ∧
        gsdcLorJz * gsdcLorKy - gsdcLorKy * gsdcLorJz = -gsdcLorKx ∧
        gsdcLorJx * gsdcLorKx - gsdcLorKx * gsdcLorJx = 0 ∧
        gsdcLorJy * gsdcLorKy - gsdcLorKy * gsdcLorJy = 0 ∧
        gsdcLorJz * gsdcLorKz - gsdcLorKz * gsdcLorJz = 0) ∧
      (gsdcLorJxᵀ * gsdcMinkEta + gsdcMinkEta * gsdcLorJx = 0 ∧
        gsdcLorJyᵀ * gsdcMinkEta + gsdcMinkEta * gsdcLorJy = 0 ∧
        gsdcLorJzᵀ * gsdcMinkEta + gsdcMinkEta * gsdcLorJz = 0 ∧
        gsdcLorKxᵀ * gsdcMinkEta + gsdcMinkEta * gsdcLorKx = 0 ∧
        gsdcLorKyᵀ * gsdcMinkEta + gsdcMinkEta * gsdcLorKy = 0 ∧
        gsdcLorKzᵀ * gsdcMinkEta + gsdcMinkEta * gsdcLorKz = 0) ∧
      (∀ (v : Fin 4 → ℝ) (x y z : ℝ),
        gsdcBmsBoostKzOp (fun x y z => v 0 + v 1 * x + v 2 * y + v 3 * z)
          (fun _ _ _ => v 1) (fun _ _ _ => v 2) (fun _ _ _ => v 3) x y z =
        gsdcLorKz.mulVec v 0 + gsdcLorKz.mulVec v 1 * x +
          gsdcLorKz.mulVec v 2 * y + gsdcLorKz.mulVec v 3 * z)) ∧
    (gsdcBmsHarmonicDim 1 = 4 ∧ gsdcBmsHarmonicDim 2 = 9 ∧ gsdcBmsHarmonicDim 3 = 16 ∧
      ∀ L : ℕ, gsdcBmsHarmonicDim L = (L + 1) ^ 2) ∧
    ((¬ ∃ a₀ a₁ a₂ a₃ : ℝ, ∀ x y z : ℝ, x ^ 2 + y ^ 2 + z ^ 2 = 1 →
        gsdcQuadrupoleHarmonic x y z = a₀ + a₁ * x + a₂ * y + a₃ * z) ∧
      (∀ x y z : ℝ, x ^ 2 + y ^ 2 + z ^ 2 = 1 →
        gsdcBmsKzQuadrupole x y z = 5 * z - 3 * z ^ 3 ∧
        gsdcBmsKzQuadrupole x y z = -(3 / 5 : ℝ) * (5 * z ^ 3 - 3 * z) + (16 / 5 : ℝ) * z) ∧
      (¬ ∃ c₀ c₁ c₂ c₃ c₄ c₅ c₆ c₇ c₈ c₉ : ℝ, ∀ x y z : ℝ, x ^ 2 + y ^ 2 + z ^ 2 = 1 →
        gsdcBmsKzQuadrupole x y z =
          c₀ + c₁ * x + c₂ * y + c₃ * z +
          c₄ * x ^ 2 + c₅ * y ^ 2 + c₆ * z ^ 2 +
          c₇ * x * y + c₈ * x * z + c₉ * y * z)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro E B
    refine ⟨?_, ?_, ?_⟩
    · simp only [gsdcMaxwellEnergy, gsdcEmDualS, Fin.sum_univ_three]
      ring
    · ext i
      fin_cases i <;> simp [gsdcMaxwellPoynting, gsdcEmDualS] <;> ring
    · apply Prod.ext <;> funext i <;> simp [gsdcEmDualS]
  · intro θ E B
    have hsc : Real.cos θ ^ 2 + Real.sin θ ^ 2 = 1 := Real.cos_sq_add_sin_sq θ
    refine ⟨?_, ?_⟩
    · simp only [gsdcMaxwellEnergy, gsdcEmDualRot, Fin.sum_univ_three]
      linear_combination
        ((E 0 ^ 2 + E 1 ^ 2 + E 2 ^ 2 + B 0 ^ 2 + B 1 ^ 2 + B 2 ^ 2) / 2) * hsc
    · ext i
      fin_cases i
      · simp [gsdcMaxwellPoynting, gsdcEmDualRot]
        linear_combination (E 1 * B 2 - E 2 * B 1) * hsc
      · simp [gsdcMaxwellPoynting, gsdcEmDualRot]
        linear_combination (E 2 * B 0 - E 0 * B 2) * hsc
      · simp [gsdcMaxwellPoynting, gsdcEmDualRot]
        linear_combination (E 0 * B 1 - E 1 * B 0) * hsc
  · refine ⟨by simp [gsdcSL2S, Matrix.det_fin_two], by simp [gsdcSL2T, Matrix.det_fin_two], ?_, ?_⟩
    · ext i j
      rw [sq, Matrix.mul_apply]
      fin_cases i <;> fin_cases j <;> simp [gsdcSL2S, Fin.sum_univ_two]
    · ext i j
      rw [pow_succ, sq, Matrix.mul_apply]
      fin_cases i <;> fin_cases j <;>
        simp [gsdcSL2S, gsdcSL2T, Matrix.mul_apply, Fin.sum_univ_two]
  · intro τ hτ
    have hτne : τ ≠ 0 := by
      intro h; rw [h] at hτ; simp at hτ
    have hns_pos : 0 < Complex.normSq τ := Complex.normSq_pos.mpr hτne
    have hinv_im : (-1 / τ).im = τ.im / Complex.normSq τ := by
      rw [gsdc_complex_div_im (-1) τ hτne]
      simp
    refine ⟨hinv_im, by rw [hinv_im]; positivity, by simp, ?_⟩
    intro a b c d hdet
    have hden_ne : (c : ℂ) * τ + (d : ℂ) ≠ 0 := by
      intro h0
      by_cases hc : c = 0
      · subst hc
        simp only [Int.cast_zero, zero_mul, zero_add] at h0
        have hd0 : d = 0 := by exact_mod_cast h0
        rw [hd0, mul_zero, mul_zero, sub_zero] at hdet
        norm_num at hdet
      · have him0 := congrArg Complex.im h0
        simp only [Complex.add_im, Complex.mul_im, Complex.intCast_re, Complex.intCast_im,
          Complex.zero_im, zero_mul, add_zero] at him0
        have hcR : (c : ℝ) ≠ 0 := by exact_mod_cast hc
        exact (mul_ne_zero hcR (ne_of_gt hτ)) him0
    have hden_ns : 0 < Complex.normSq ((c : ℂ) * τ + (d : ℂ)) :=
      Complex.normSq_pos.mpr hden_ne
    have hmob_im :
        (((a : ℂ) * τ + (b : ℂ)) / ((c : ℂ) * τ + (d : ℂ))).im =
        τ.im / Complex.normSq ((c : ℂ) * τ + (d : ℂ)) := by
      rw [gsdc_complex_div_im _ _ hden_ne]
      have hdetR : (a : ℝ) * (d : ℝ) - (b : ℝ) * (c : ℝ) = 1 := by exact_mod_cast hdet
      simp only [Complex.add_re, Complex.add_im, Complex.mul_re, Complex.mul_im,
        Complex.intCast_re, Complex.intCast_im, zero_mul, sub_zero, add_zero]
      congr 1
      linear_combination τ.im * hdetR
    exact ⟨hden_ne, hmob_im, by rw [hmob_im]; positivity⟩
  · intro n V _ ρ hρ0 hρlie hρsub
    refine ⟨?_, ?_, ?_, ?_⟩
    · intro f₁ f₂
      simp [gsdcBmsBracket, gsdcBmsTrans, hρ0]
    · intro L f
      simp [gsdcBmsBracket, gsdcBmsLor, gsdcBmsTrans, hρ0]
    · intro ⟨A, u⟩ ⟨B, v⟩
      apply Prod.ext
      · simp only [gsdcBmsBracket, Prod.fst_add, Prod.fst_zero, sub_add_sub_cancel, sub_self]
      · simp only [gsdcBmsBracket, Prod.snd_add, Prod.snd_zero, sub_add_sub_cancel, sub_self]
    · intro ⟨A, u⟩ ⟨B, v⟩ ⟨C, w⟩
      apply Prod.ext
      · simp only [gsdcBmsBracket, Prod.fst_add, mul_sub, sub_mul, mul_assoc]
        exact gsdc_six_cancel (A * (B * C)) (A * (C * B)) (B * (C * A))
          (C * (B * A)) (B * (A * C)) (C * (A * B))
      · simp only [gsdcBmsBracket, Prod.snd_add, hρsub, hρlie]
        exact gsdc_six_cancel (ρ A (ρ B w)) (ρ A (ρ C v)) (ρ B (ρ C u))
          (ρ C (ρ B u)) (ρ B (ρ A w)) (ρ C (ρ A v))
  · refine ⟨gsdc_so31_comm_algebra.1, gsdc_so31_comm_algebra.2.1, gsdc_so31_comm_algebra.2.2.1,
      gsdc_so31_comm_algebra.2.2.2, ?_⟩
    intro v x y z
    unfold gsdcBmsBoostKzOp
    simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_four, gsdcLorKz, Matrix.of_apply]
    norm_num
    ring
  · refine ⟨by rw [gsdc_bms_harmonic_dim_eq]; norm_num,
      by rw [gsdc_bms_harmonic_dim_eq]; norm_num,
      by rw [gsdc_bms_harmonic_dim_eq]; norm_num,
      gsdc_bms_harmonic_dim_eq⟩
  · refine ⟨?_, ?_, ?_⟩
    · rintro ⟨a₀, a₁, a₂, a₃, h⟩
      have hzp := h 0 0 1 (by norm_num)
      have hzm := h 0 0 (-1) (by norm_num)
      have hxp := h 1 0 0 (by norm_num)
      have hxm := h (-1) 0 0 (by norm_num)
      simp only [gsdcQuadrupoleHarmonic] at hzp hzm hxp hxm
      linarith
    · intro x y z hS2
      have hEq : gsdcBmsKzQuadrupole x y z = 5 * z - 3 * z ^ 3 := by
        unfold gsdcBmsKzQuadrupole gsdcBmsBoostKzOp gsdcQuadrupoleHarmonic
        linear_combination z * hS2
      refine ⟨hEq, ?_⟩
      rw [hEq]
      ring
    · rintro ⟨c₀, c₁, c₂, c₃, c₄, c₅, c₆, c₇, c₈, c₉, h⟩
      have h1 := h 0 0 1 (by norm_num)
      have h2 := h 0 0 (-1) (by norm_num)
      have h3 := h (4 / 5) 0 (3 / 5) (by norm_num)
      have h4 := h (-(4 / 5)) 0 (3 / 5) (by norm_num)
      have h5 := h (4 / 5) 0 (-(3 / 5)) (by norm_num)
      have h6 := h (-(4 / 5)) 0 (-(3 / 5)) (by norm_num)
      simp only [gsdcBmsKzQuadrupole, gsdcBmsBoostKzOp, gsdcQuadrupoleHarmonic] at h1 h2 h3 h4 h5 h6
      norm_num at h1 h2 h3 h4 h5 h6
      linarith

/-! ## Section 5: Kauffman Bracket / Jones Polynomial, Skyrmion Bogomolny Bound, and Large-`N` Scaling -/

/-- Kauffman bracket unknot loop value `d(A) = -(A² + A⁻²)` over any commutative ring with
    invertible parameter `A * Ainv = 1`. -/
def gsdcKauffmanLoop {R : Type*} [CommRing R] (A Ainv : R) : R :=
  -(A ^ 2 + Ainv ^ 2)

/-- Expanded Kauffman bracket of a Reidemeister II double-crossing diagram in terms of parallel
    (`H`) and cup-cap (`V`) smoothings. -/
def gsdcKauffmanR2 {R : Type*} [CommRing R] (A Ainv V H : R) : R :=
  (A * Ainv) * H + (A ^ 2 + (A * Ainv) * gsdcKauffmanLoop A Ainv + Ainv ^ 2) * V

/-- Expanded Kauffman bracket of a positive Reidemeister I curl on a diagram with bracket `K`. -/
def gsdcKauffmanR1Pos {R : Type*} [CommRing R] (A Ainv K : R) : R :=
  A * (gsdcKauffmanLoop A Ainv * K) + Ainv * K

/-- Expanded Kauffman bracket of a negative Reidemeister I curl on a diagram with bracket `K`. -/
def gsdcKauffmanR1Neg {R : Type*} [CommRing R] (A Ainv K : R) : R :=
  A * K + Ainv * (gsdcKauffmanLoop A Ainv * K)

/-- Writhe-normalized Jones polynomial `V_L(A) = (-A⁻³)^w ⟨L⟩` for nonnegative writhe `w`. -/
def gsdcJonesNorm {R : Type*} [CommRing R] (Ainv : R) (w : ℕ) (K : R) : R :=
  (-Ainv ^ 3) ^ w * K

/-- Right-handed trefoil Jones polynomial `V_{3_1^R}(t) = t + t³ - t⁴`. -/
def gsdcJonesTrefoilRight {R : Type*} [CommRing R] (t : R) : R :=
  t + t ^ 3 - t ^ 4

/-- Mirror left-handed trefoil Jones polynomial `V_{3_1^L}(t) = t⁻¹ + t⁻³ - t⁻⁴`. -/
def gsdcJonesTrefoilLeft {R : Type*} [CommRing R] (tinv : R) : R :=
  tinv + tinv ^ 3 - tinv ^ 4

/-- Radial `B = 1` hedgehog Skyrme energy integrand `r² f'² + 2 sin² f (1 + f'²) + sin⁴ f / r²`. -/
noncomputable def gsdcSkyrmeIntegrand (r f fp : ℝ) : ℝ :=
  r ^ 2 * fp ^ 2 + 2 * Real.sin f ^ 2 * (1 + fp ^ 2) + Real.sin f ^ 4 / r ^ 2

/-- Topological baryon-number antiderivative `Φ(f) = 3 f - (3/2) sin(2 f)` whose derivative is
    `Φ'(f) = 6 sin² f`, giving `4 π (Φ(π) - Φ(0)) = 12 π²`. -/
noncomputable def gsdcSkyrmePhi (f : ℝ) : ℝ :=
  3 * f - (3 / 2 : ℝ) * Real.sin (2 * f)

/-- **Headline Theorem 5 (Kauffman Bracket / Jones Chirality, Skyrmion Bogomolny Bound, and Large-`N` Scaling):**
    1. Exact Kauffman bracket Reidemeister II invariance (`gsdcKauffmanR2 A Ainv V H = H`), exact
       Reidemeister I twist factors (`(-A³) K` and `(-A⁻³) K`), exact R-I invariance of the
       writhe-normalized Jones polynomial `V_L(A) = (-A⁻³)^w ⟨L⟩`, and chiral separation of
       right- vs left-handed trefoil knots (`V_{3_1^R}(2) = -6 ≠ 9/16 = V_{3_1^L}(1/2)` in `ℚ`).
    2. Exact pointwise Bogomolny-Faddeev completing-the-square identity for the radial Skyrme
       energy density `gsdcSkyrmeIntegrand r f f' ≥ ∓ 6 f' sin² f` for all `r > 0`, exact
       `HasDerivAt` topological baryon-density antiderivative `Φ'(f) = 6 sin² f` with boundary
       charge `4 π (Φ(π) - Φ(0)) = 12 π²`, and strict non-saturation of the Bogomolny equations
       (`r f' = ± sin² f / r` and `f' = ± 1` cannot hold simultaneously for any `r > 1`).
    3. Exact `SU(N)` 't Hooft large-`N` planar genus scaling: for any ribbon diagram with
       `V + F + 2 g = E + 2` and `E ≥ V`, `(λ / N)^{E - V} N^F = λ^{E - V} N^{2 - 2 g}`, proving
       planar dominance `F_0 ~ N²` and strict `1 / N²` suppression of every non-planar genus
       `g ≥ 1` (`N^{-2g} ≤ 1 / N² < 1` for all `N ≥ 2`). -/
theorem thm_gsdc_kauffman_bracket_skyrmion_winding_and_large_n :
    (∀ {R : Type*} [CommRing R] (A Ainv V H K : R) (w : ℕ),
      A * Ainv = 1 →
      gsdcKauffmanR2 A Ainv V H = H ∧
      gsdcKauffmanR1Pos A Ainv K = -(A ^ 3) * K ∧
      gsdcKauffmanR1Neg A Ainv K = -(Ainv ^ 3) * K ∧
      gsdcJonesNorm Ainv (w + 1) (gsdcKauffmanR1Pos A Ainv K) = gsdcJonesNorm Ainv w K) ∧
    (gsdcJonesTrefoilRight (2 : ℚ) = -6 ∧
      gsdcJonesTrefoilLeft ((1 / 2 : ℚ)) = 9 / 16 ∧
      gsdcJonesTrefoilRight (2 : ℚ) ≠ gsdcJonesTrefoilLeft ((1 / 2 : ℚ))) ∧
    (∀ r f fp : ℝ, 0 < r →
      gsdcSkyrmeIntegrand r f fp =
        (r * fp + Real.sin f ^ 2 / r) ^ 2 + 2 * Real.sin f ^ 2 * (fp + 1) ^ 2 -
          6 * fp * Real.sin f ^ 2 ∧
      gsdcSkyrmeIntegrand r f fp =
        (r * fp - Real.sin f ^ 2 / r) ^ 2 + 2 * Real.sin f ^ 2 * (fp - 1) ^ 2 +
          6 * fp * Real.sin f ^ 2 ∧
      |6 * fp * Real.sin f ^ 2| ≤ gsdcSkyrmeIntegrand r f fp) ∧
    (∀ f : ℝ, HasDerivAt gsdcSkyrmePhi (6 * Real.sin f ^ 2) f) ∧
    (4 * Real.pi * (gsdcSkyrmePhi Real.pi - gsdcSkyrmePhi 0) = 12 * Real.pi ^ 2) ∧
    (∀ r f fp : ℝ, 1 < r →
      ¬ (r * fp + Real.sin f ^ 2 / r = 0 ∧ fp + 1 = 0)) ∧
    (∀ (lam N : ℝ) (V E F g : ℕ), 0 < N → V ≤ E → V + F + 2 * g = E + 2 →
      (lam / N) ^ (E - V) * N ^ F * N ^ (2 * g) = lam ^ (E - V) * N ^ 2) ∧
    (∀ (N : ℝ) (g : ℕ), 2 ≤ N → 1 ≤ g →
      (1 / N ^ (2 * g) ≤ 1 / N ^ 2) ∧ (1 / N ^ 2 < 1)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro R _ A Ainv V H K w hA
    have hR2 : gsdcKauffmanR2 A Ainv V H = H := by
      unfold gsdcKauffmanR2 gsdcKauffmanLoop
      rw [hA]
      ring
    have hR1p : gsdcKauffmanR1Pos A Ainv K = -(A ^ 3) * K := by
      unfold gsdcKauffmanR1Pos gsdcKauffmanLoop
      calc A * (-(A ^ 2 + Ainv ^ 2) * K) + Ainv * K
          = -(A ^ 3) * K + (1 - A * Ainv) * (Ainv * K) := by ring
        _ = -(A ^ 3) * K := by rw [hA]; ring
    have hR1n : gsdcKauffmanR1Neg A Ainv K = -(Ainv ^ 3) * K := by
      unfold gsdcKauffmanR1Neg gsdcKauffmanLoop
      calc A * K + Ainv * (-(A ^ 2 + Ainv ^ 2) * K)
          = -(Ainv ^ 3) * K + (1 - A * Ainv) * (A * K) := by ring
        _ = -(Ainv ^ 3) * K := by rw [hA]; ring
    have hJones :
        gsdcJonesNorm Ainv (w + 1) (gsdcKauffmanR1Pos A Ainv K) = gsdcJonesNorm Ainv w K := by
      rw [hR1p]
      unfold gsdcJonesNorm
      rw [pow_succ]
      have hcube : (-Ainv ^ 3) * (-(A ^ 3)) = 1 := by
        calc (-Ainv ^ 3) * (-(A ^ 3)) = (A * Ainv) ^ 3 := by ring
          _ = 1 := by rw [hA]; ring
      calc (-Ainv ^ 3) ^ w * (-Ainv ^ 3) * (-(A ^ 3) * K)
          = (-Ainv ^ 3) ^ w * ((-Ainv ^ 3) * (-(A ^ 3))) * K := by ring
        _ = (-Ainv ^ 3) ^ w * K := by rw [hcube, mul_one]
    exact ⟨hR2, hR1p, hR1n, hJones⟩
  · refine ⟨by norm_num [gsdcJonesTrefoilRight], by norm_num [gsdcJonesTrefoilLeft],
      by norm_num [gsdcJonesTrefoilRight, gsdcJonesTrefoilLeft]⟩
  · intro r f fp hr
    have hrne : r ≠ 0 := ne_of_gt hr
    have hpos :
        gsdcSkyrmeIntegrand r f fp =
        (r * fp + Real.sin f ^ 2 / r) ^ 2 + 2 * Real.sin f ^ 2 * (fp + 1) ^ 2 -
          6 * fp * Real.sin f ^ 2 := by
      unfold gsdcSkyrmeIntegrand
      field_simp [hrne]
      ring
    have hneg :
        gsdcSkyrmeIntegrand r f fp =
        (r * fp - Real.sin f ^ 2 / r) ^ 2 + 2 * Real.sin f ^ 2 * (fp - 1) ^ 2 +
          6 * fp * Real.sin f ^ 2 := by
      unfold gsdcSkyrmeIntegrand
      field_simp [hrne]
      ring
    have habs : |6 * fp * Real.sin f ^ 2| ≤ gsdcSkyrmeIntegrand r f fp := by
      rw [abs_le]
      have hs1 : 0 ≤ (r * fp + Real.sin f ^ 2 / r) ^ 2 := sq_nonneg _
      have hs2 : 0 ≤ 2 * Real.sin f ^ 2 * (fp + 1) ^ 2 := by positivity
      have hs3 : 0 ≤ (r * fp - Real.sin f ^ 2 / r) ^ 2 := sq_nonneg _
      have hs4 : 0 ≤ 2 * Real.sin f ^ 2 * (fp - 1) ^ 2 := by positivity
      constructor <;> linarith
    exact ⟨hpos, hneg, habs⟩
  · intro f
    unfold gsdcSkyrmePhi
    have h1 : HasDerivAt (fun x : ℝ => 3 * x) (3 * 1) f :=
      (hasDerivAt_id f).const_mul (3 : ℝ)
    have h2 : HasDerivAt (fun x : ℝ => Real.sin (2 * x)) (Real.cos (2 * f) * (2 * 1)) f :=
      (Real.hasDerivAt_sin (2 * f)).comp f ((hasDerivAt_id f).const_mul (2 : ℝ))
    have h3 : HasDerivAt (fun x : ℝ => (3 / 2 : ℝ) * Real.sin (2 * x))
        ((3 / 2 : ℝ) * (Real.cos (2 * f) * (2 * 1))) f :=
      h2.const_mul (3 / 2 : ℝ)
    refine (h1.sub h3).congr_deriv ?_
    have hc := Real.cos_two_mul' f
    have hsc := Real.sin_sq_add_cos_sq f
    linarith
  · unfold gsdcSkyrmePhi
    have hc2pi : Real.cos (2 * Real.pi) = 1 := by
      have h := Vibe.Base.RealAnalysis.cos_add_two_pi 0
      rw [zero_add, Real.cos_zero] at h
      exact h
    have hs2pi : Real.sin (2 * Real.pi) = 0 := by
      have h := Real.sin_sq_add_cos_sq (2 * Real.pi)
      rw [hc2pi] at h
      nlinarith
    rw [hs2pi, show (2 : ℝ) * 0 = 0 by ring, Real.sin_zero]
    ring
  · intro r f fp hr ⟨heq, hfp⟩
    have hfp_val : fp = -1 := by linarith
    rw [hfp_val] at heq
    have hrne : r ≠ 0 := by linarith
    have hsq : Real.sin f ^ 2 = r ^ 2 := by
      field_simp [hrne] at heq
      linarith
    have hsin_le : Real.sin f ^ 2 ≤ 1 := by
      have hsc := Real.sin_sq_add_cos_sq f
      nlinarith [sq_nonneg (Real.cos f)]
    nlinarith
  · intro lam N V E F g hN hVE hEuler
    have hNne : N ≠ 0 := ne_of_gt hN
    have hexp : F + 2 * g = (E - V) + 2 := by omega
    rw [div_pow]
    calc lam ^ (E - V) / N ^ (E - V) * N ^ F * N ^ (2 * g)
        = lam ^ (E - V) * (N ^ (F + 2 * g) / N ^ (E - V)) := by
          rw [pow_add]; ring
      _ = lam ^ (E - V) * (N ^ ((E - V) + 2) / N ^ (E - V)) := by rw [hexp]
      _ = lam ^ (E - V) * N ^ 2 := by
          rw [pow_add]
          have hpowne : N ^ (E - V) ≠ 0 := pow_ne_zero (E - V) hNne
          field_simp [hpowne]
  · intro N g hN hg
    have hN1 : (1 : ℝ) ≤ N := by linarith
    have hNpos : (0 : ℝ) < N := by linarith
    have h2le : 2 ≤ 2 * g := by omega
    have hpow_le : N ^ 2 ≤ N ^ (2 * g) := pow_le_pow_right₀ hN1 h2le
    have hN2pos : (0 : ℝ) < N ^ 2 := by positivity
    have hN2gpos : (0 : ℝ) < N ^ (2 * g) := by positivity
    refine ⟨?_, ?_⟩
    · rw [div_le_div_iff₀ hN2gpos hN2pos]
      linarith
    · rw [div_lt_one hN2pos]
      nlinarith

end GeneralizedSymmetriesAndDoubleCopy
end Vibe
