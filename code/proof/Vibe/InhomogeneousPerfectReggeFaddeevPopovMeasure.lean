module

public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Calculus.FDeriv.Basic
public import Mathlib.Analysis.Complex.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.Block
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.NonsingularInverse
public import Mathlib.MeasureTheory.Integral.IntervalIntegral.Basic

import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Comp
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Analysis.Calculus.MeanValue
import Mathlib.MeasureTheory.Integral.IntervalIntegral.FundThmCalculus
import Mathlib.MeasureTheory.Integral.IntervalIntegral.IntegrationByParts
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Inhomogeneous Perfect Regge Action, Discrete Faddeev-Popov Measure, and Massless Spin-2 Helicity Spectrum

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing abstract orbit Bianchi / symmetric-Hessian / Bahr-Dittrich Schur-complement identities, 1D continuous `C¹` Faddeev-Popov gauge invariance vs nonlinear missing-FP breaking, and 4D mostly-plus linearized Einstein gauge kernel, Ward identity, de Donder propagator inversion (`2 * gravitonResidue (1/2)`), and massless two-helicity zero-trace-ghost decomposition.

Does not prove: Flat diffeomorphism invariance or fine-block SPD for the 4D simplicial Regge action itself, 4D gauge-orbit Faddeev-Popov quotients or holomorphic multi-dimensional Picard-Lefschetz contours, the nonlinear or massive 6th-DOF Boulware-Deser pole at `m_BD²`, or the non-perturbative continuum `a → 0` 4D quantum gravity measure.

Detailed scope:
(1) exact nonlinear discrete Bianchi identity along any differentiable one-parameter symmetry orbit,
    exact linearized gauge zero-mode kernel `H * J = 0` and linearized discrete Bianchi identity
    `Jᵀ * H = 0` for any symmetric Hessian `H` invariant under gauge shifts `x ↦ x + J *ᵥ ξ`, and
    the exact Bahr-Dittrich block Schur-complement effective Hessian `M_eff = A - B * D⁻¹ * Bᵀ`
    (symmetry, exact variational fine-edge elimination `Bᵀ *ᵥ v + D *ᵥ w_* = 0` with block
    quadratic-form reduction, exact zero-mode kernel preservation, strict algebraic quadratic-form
    decrease `vᵀ M_eff v < vᵀ A v` whenever `D` is strictly positive definite and `Bᵀ *ᵥ v ≠ 0`,
    and strict magnitude suppression `0 ≤ vᵀ M_eff v < vᵀ A v` whenever the full block matrix
    `Matrix.fromBlocks A B Bᵀ D` is positive semidefinite),
(2) exact one-dimensional continuous real-interval `C¹` gauge-slice change of variables for
    complex-weighted integrals along any strictly increasing slice map `g` with exact 1D
    Faddeev-Popov Jacobian `Δ_FP(u) = |g'(u)| = g'(u)`, proving gauge independence of normalized
    expectations whenever the partition function is nonzero, paired with the concrete nonlinear
    gauge-slice negative control `g_nl(α, u) = u + α u^2` on `[0, 1]` proving closed-form
    expectations `(1 + α) / 2` with `Δ_FP` versus `1 / 2 + α / 3` without `Δ_FP` and exact positive
    discrepancy `α / 6 > 0` for every `α > 0`,
(3) exact four-dimensional mostly-plus (`η = diag(-1, 1, 1, 1)`) momentum-space linearized
    Einstein/Lichnerowicz operator `G_lin(k, h)` symmetry, exact linearized diffeomorphism kernel
    `G_lin(k, k_μ ξ_ν + k_ν ξ_μ) = 0`, exact linearized Ward/Bianchi identity
    `k^μ G_lin(k, h)_{μν} = 0`, and the exact algebraic de Donder propagator-inversion bridge
    `(-G_lin + G_gf)(2 • P(T)) = k² • T` (with trace-reversed numerator
    `P(T) = T - (1 / 2) (η^{ρσ} T_{ρσ}) η`, exact de Donder gauge satisfaction and ungauged
    linearized Einstein equation `-G_lin(2 • P(T)) = k² • T` on conserved sources, exact
    contraction `⟨T, 2 • P(T)⟩_η = 2 * gravitonResidue (1 / 2) T`, and exact factor-of-2
    basis-normalization equivalence yielding `R_{+2} = R_{-2} = 2` on unit-Frobenius-norm basis modes
    `c • e_+`, `c • e_×` with `c² = 1 / 2`), together with the exact on-shell null-momentum
    (`k = (ω, 0, 0, ω)`) graviton-exchange residue decomposition at the massless Fierz-Pauli
    parameter `a = 1 / 2` into two degenerate positive-norm transverse-traceless helicities with
    zero massless scalar/trace ghost, and the `a ≠ 1 / 2` negative control `2 - 4 a` on the
    conserved pure-trace mode (vanishing if and only if `a = 1 / 2`, positive `2 / 3` at the
    massive Fierz-Pauli `m → 0` vDVZ trace weight `a = 1 / 3`, and strictly negative massless
    scalar/trace ghost for every `a > 1 / 2`).

Detailed exclusions:
- Theorem 1 formalizes abstract orbit-invariance, symmetric-Hessian, and block-Schur matrix
  identities rather than proving flat diffeomorphism invariance or fine-block positive definiteness
  for the 4D simplicial Regge action itself.
- Theorem 2 formalizes a one-dimensional continuous real-interval `C¹` change-of-variables model
  rather than the 4D gauge-orbit Faddeev-Popov quotient `det(∂χ / ∂ξ) / det(∂χ / ∂v)` or
  holomorphic multi-dimensional Picard-Lefschetz contour deformation.
- Theorem 3 proves the single-pole massless linearized graviton propagator inversion and trace
  residue decomposition (`a = 1 / 2` versus `a = 1 / 3` vDVZ and `a > 1 / 2` massless scalar/trace
  ghost) rather than the nonlinear or massive 6th-DOF Boulware-Deser pole at `m_BD²`, which lies
  outside the single-pole massless residue functional.
- Outside this module remain the 10-vertex, 37-edge, and 400-simplex numerical Bahr-Dittrich
  geodesic refinement ladder, Pachner `1-5` and `2-4` simplicial Cayley-Menger evaluations,
  non-Abelian `SO^+(3,1)` holonomy products, two-modulus Lorentzian causal-diamond
  Picard-Lefschetz fourth-order Runge-Kutta contour quadrature, 768-simplex periodic `D_4` torus
  numerical Ward checks, infinite-refinement Bahr-Dittrich perfect fixed-point action existence,
  global Gribov-horizon obstructions, and the non-perturbative continuum `a → 0`
  diffeomorphism-invariant 4D quantum gravity measure.

Headline theorems:
1. `Vibe.InhomogeneousPerfectReggeFaddeevPopovMeasure.thm_flat_regge_diffeomorphism_kernel_bianchi_and_schur_complement_restoration`
2. `Vibe.InhomogeneousPerfectReggeFaddeevPopovMeasure.thm_exact_discrete_faddeev_popov_gauge_invariance_and_missing_fp_breaking`
3. `Vibe.InhomogeneousPerfectReggeFaddeevPopovMeasure.thm_lorentzian_lichnerowicz_spin2_two_helicities_and_zero_trace_ghost`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace InhomogeneousPerfectReggeFaddeevPopovMeasure

open scoped BigOperators Matrix

/-! ## Section 1: Discrete Bianchi Identities, Gauge Kernel, and Bahr-Dittrich Schur Complement -/

/-- Exact Bahr-Dittrich block Schur-complement effective coarse Hessian
    `M_eff = A - B * D⁻¹ * Bᵀ` obtained by integrating out fine-edge degrees of freedom. -/
def schurComplement {c f : ℕ}
    (A : Matrix (Fin c) (Fin c) ℝ)
    (B : Matrix (Fin c) (Fin f) ℝ)
    (D : Matrix (Fin f) (Fin f) ℝ) : Matrix (Fin c) (Fin c) ℝ :=
  A - B * D⁻¹ * Bᵀ

/-- Exact variational fine-edge solution `w_*(v) = -(D⁻¹ *ᵥ (Bᵀ *ᵥ v))` minimizing or extremizing
    the coupled coarse-fine quadratic action at fixed coarse perturbation `v`. -/
def schurFineSolution {c f : ℕ}
    (B : Matrix (Fin c) (Fin f) ℝ)
    (D : Matrix (Fin f) (Fin f) ℝ)
    (v : Fin c → ℝ) : Fin f → ℝ :=
  -(D⁻¹ *ᵥ (Bᵀ *ᵥ v))

private lemma nonlinear_discrete_bianchi_orbit {n : ℕ}
    (S : (Fin n → ℝ) → ℝ)
    (γ γ' : ℝ → (Fin n → ℝ))
    (fderivS : (Fin n → ℝ) → ((Fin n → ℝ) →L[ℝ] ℝ))
    (hS : ∀ t : ℝ, HasFDerivAt S (fderivS (γ t)) (γ t))
    (hγ : ∀ t : ℝ, HasDerivAt γ (γ' t) t)
    (hInv : ∀ t : ℝ, S (γ t) = S (γ 0)) :
    ∀ t : ℝ, fderivS (γ t) (γ' t) = 0 := by
  intro t
  have hComp : HasDerivAt (S ∘ γ) (fderivS (γ t) (γ' t)) t :=
    (hS t).comp_hasDerivAt t (hγ t)
  have hConstEq : S ∘ γ = fun _ : ℝ => S (γ 0) := funext hInv
  have hConst : HasDerivAt (S ∘ γ) 0 t := by
    rw [hConstEq]
    exact hasDerivAt_const t (S (γ 0))
  exact hComp.unique hConst

private lemma symmetric_dotProduct_mulVec {n : ℕ}
    (H : Matrix (Fin n) (Fin n) ℝ) (hH : Hᵀ = H)
    (u v : Fin n → ℝ) :
    dotProduct u (H *ᵥ v) = dotProduct v (H *ᵥ u) := by
  rw [Matrix.dotProduct_mulVec, ← Matrix.mulVec_transpose, hH, dotProduct_comm]

private lemma linearized_gauge_kernel_and_bianchi {n m : ℕ}
    (H : Matrix (Fin n) (Fin n) ℝ)
    (J : Matrix (Fin n) (Fin m) ℝ)
    (hH : Hᵀ = H)
    (hInv : ∀ (x : Fin n → ℝ) (ξ : Fin m → ℝ),
      dotProduct (x + J *ᵥ ξ) (H *ᵥ (x + J *ᵥ ξ)) = dotProduct x (H *ᵥ x)) :
    (H * J = 0 ∧ ∀ ξ : Fin m → ℝ, H *ᵥ (J *ᵥ ξ) = 0) ∧
    (Jᵀ * H = 0 ∧ ∀ δ : Fin n → ℝ, Jᵀ *ᵥ (H *ᵥ δ) = 0) := by
  have hKerVec : ∀ ξ : Fin m → ℝ, H *ᵥ (J *ᵥ ξ) = 0 := by
    intro ξ
    set u : Fin n → ℝ := J *ᵥ ξ
    have hu0 : dotProduct u (H *ᵥ u) = 0 := by
      have h0 := hInv 0 ξ
      simp only [zero_add, Matrix.mulVec_zero, dotProduct_zero] at h0
      exact h0
    have hOrth : ∀ x : Fin n → ℝ, dotProduct x (H *ᵥ u) = 0 := by
      intro x
      have hx := hInv x ξ
      have hExpand :
          dotProduct (x + u) (H *ᵥ (x + u)) =
            dotProduct x (H *ᵥ x) + 2 * dotProduct x (H *ᵥ u) + dotProduct u (H *ᵥ u) := by
        rw [Matrix.mulVec_add, add_dotProduct, dotProduct_add, dotProduct_add,
          symmetric_dotProduct_mulVec H hH u x]
        ring
      linarith
    funext i
    have hi := hOrth (Pi.single i (1 : ℝ))
    simpa [dotProduct, Pi.single_apply] using hi
  have hHJ : H * J = 0 := by
    ext i j
    have hCol : (H * J) *ᵥ Pi.single j (1 : ℝ) = 0 := by
      rw [← Matrix.mulVec_mulVec]
      exact hKerVec (Pi.single j (1 : ℝ))
    have hEntry := congrFun hCol i
    simpa [Matrix.mulVec, dotProduct, Pi.single_apply] using hEntry
  have hJH : Jᵀ * H = 0 := by
    calc
      Jᵀ * H = (Jᵀ * H)ᵀᵀ := (Matrix.transpose_transpose _).symm
      _ = (Hᵀ * Jᵀᵀ)ᵀ := by rw [Matrix.transpose_mul]
      _ = (H * J)ᵀ := by rw [hH, Matrix.transpose_transpose]
      _ = (0 : Matrix (Fin n) (Fin m) ℝ)ᵀ := by rw [hHJ]
      _ = 0 := Matrix.transpose_zero
  have hBianchiVec : ∀ δ : Fin n → ℝ, Jᵀ *ᵥ (H *ᵥ δ) = 0 := by
    intro δ
    rw [Matrix.mulVec_mulVec, hJH, Matrix.zero_mulVec]
  exact ⟨⟨hHJ, hKerVec⟩, ⟨hJH, hBianchiVec⟩⟩

private lemma schur_complement_symmetry {c f : ℕ}
    (A : Matrix (Fin c) (Fin c) ℝ)
    (B : Matrix (Fin c) (Fin f) ℝ)
    (D : Matrix (Fin f) (Fin f) ℝ)
    (hA : Aᵀ = A) (hD : Dᵀ = D) :
    (schurComplement A B D)ᵀ = schurComplement A B D := by
  unfold schurComplement
  rw [Matrix.transpose_sub, hA, Matrix.transpose_mul, Matrix.transpose_mul,
    Matrix.transpose_transpose, Matrix.transpose_nonsing_inv, hD, Matrix.mul_assoc]

private lemma schur_complement_fine_elimination {c f : ℕ}
    (A : Matrix (Fin c) (Fin c) ℝ)
    (B : Matrix (Fin c) (Fin f) ℝ)
    (D : Matrix (Fin f) (Fin f) ℝ)
    (hD_unit : IsUnit D.det)
    (v : Fin c → ℝ) :
    (Bᵀ *ᵥ v + D *ᵥ (schurFineSolution B D v) = 0) ∧
    (A *ᵥ v + B *ᵥ (schurFineSolution B D v) = (schurComplement A B D) *ᵥ v) ∧
    (dotProduct (Sum.elim v (schurFineSolution B D v))
        ((Matrix.fromBlocks A B Bᵀ D) *ᵥ Sum.elim v (schurFineSolution B D v)) =
      dotProduct v ((schurComplement A B D) *ᵥ v)) := by
  have hBot : Bᵀ *ᵥ v + D *ᵥ (schurFineSolution B D v) = 0 := by
    unfold schurFineSolution
    rw [Matrix.mulVec_neg, Matrix.mulVec_mulVec, Matrix.mul_nonsing_inv D hD_unit,
      Matrix.one_mulVec, add_neg_cancel]
  have hTop : A *ᵥ v + B *ᵥ (schurFineSolution B D v) = (schurComplement A B D) *ᵥ v := by
    unfold schurFineSolution schurComplement
    rw [Matrix.mulVec_neg, Matrix.sub_mulVec, Matrix.mulVec_mulVec, Matrix.mulVec_mulVec,
      sub_eq_add_neg]
  have hQuad :
      dotProduct (Sum.elim v (schurFineSolution B D v))
          ((Matrix.fromBlocks A B Bᵀ D) *ᵥ Sum.elim v (schurFineSolution B D v)) =
        dotProduct v ((schurComplement A B D) *ᵥ v) := by
    rw [Matrix.fromBlocks_mulVec]
    simp only [Sum.elim_comp_inl, Sum.elim_comp_inr]
    rw [hTop, hBot]
    simp [dotProduct, Fintype.sum_sum_type]
  exact ⟨hBot, hTop, hQuad⟩

private lemma schur_complement_zero_mode_preservation {c f : ℕ}
    (A : Matrix (Fin c) (Fin c) ℝ)
    (B : Matrix (Fin c) (Fin f) ℝ)
    (D : Matrix (Fin f) (Fin f) ℝ)
    (hD_unit : IsUnit D.det)
    (v : Fin c → ℝ) (w : Fin f → ℝ)
    (hTop : A *ᵥ v + B *ᵥ w = 0)
    (hBot : Bᵀ *ᵥ v + D *ᵥ w = 0) :
    (schurComplement A B D) *ᵥ v = 0 := by
  have hDw : D *ᵥ w = -(Bᵀ *ᵥ v) := eq_neg_of_add_eq_zero_right hBot
  have hw : w = schurFineSolution B D v := by
    unfold schurFineSolution
    calc
      w = (1 : Matrix (Fin f) (Fin f) ℝ) *ᵥ w := (Matrix.one_mulVec w).symm
      _ = (D⁻¹ * D) *ᵥ w := by rw [Matrix.nonsing_inv_mul D hD_unit]
      _ = D⁻¹ *ᵥ (D *ᵥ w) := (Matrix.mulVec_mulVec w D⁻¹ D).symm
      _ = D⁻¹ *ᵥ (-(Bᵀ *ᵥ v)) := by rw [hDw]
      _ = -(D⁻¹ *ᵥ (Bᵀ *ᵥ v)) := by rw [Matrix.mulVec_neg]
  have hElim := (schur_complement_fine_elimination A B D hD_unit v).2.1
  rw [← hElim, ← hw, hTop]

private lemma schur_complement_suppression {c f : ℕ}
    (A : Matrix (Fin c) (Fin c) ℝ)
    (B : Matrix (Fin c) (Fin f) ℝ)
    (D : Matrix (Fin f) (Fin f) ℝ)
    (hD_unit : IsUnit D.det)
    (hD_pos : ∀ u : Fin f → ℝ, u ≠ 0 → 0 < dotProduct u (D *ᵥ u)) :
    (∀ v : Fin c → ℝ,
      dotProduct v ((schurComplement A B D) *ᵥ v) ≤ dotProduct v (A *ᵥ v)) ∧
    (∀ v : Fin c → ℝ, Bᵀ *ᵥ v ≠ 0 →
      dotProduct v ((schurComplement A B D) *ᵥ v) < dotProduct v (A *ᵥ v)) := by
  have hGap : ∀ v : Fin c → ℝ,
      dotProduct v (A *ᵥ v) - dotProduct v ((schurComplement A B D) *ᵥ v) =
        dotProduct (D⁻¹ *ᵥ (Bᵀ *ᵥ v)) (D *ᵥ (D⁻¹ *ᵥ (Bᵀ *ᵥ v))) := by
    intro v
    set u : Fin f → ℝ := D⁻¹ *ᵥ (Bᵀ *ᵥ v)
    have hDu : D *ᵥ u = Bᵀ *ᵥ v := by
      dsimp [u]
      rw [Matrix.mulVec_mulVec, Matrix.mul_nonsing_inv D hD_unit, Matrix.one_mulVec]
    have hDiff :
        dotProduct v (A *ᵥ v) - dotProduct v ((schurComplement A B D) *ᵥ v) =
          dotProduct v ((B * D⁻¹ * Bᵀ) *ᵥ v) := by
      unfold schurComplement
      rw [Matrix.sub_mulVec, dotProduct_sub]
      ring
    rw [hDiff]
    have hB : (B * D⁻¹ * Bᵀ) *ᵥ v = B *ᵥ u := by
      dsimp [u]
      rw [Matrix.mulVec_mulVec, Matrix.mulVec_mulVec]
    rw [hB, Matrix.dotProduct_mulVec, ← Matrix.mulVec_transpose, ← hDu, dotProduct_comm]
  refine ⟨?_, ?_⟩
  · intro v
    have hv := hGap v
    by_cases hu : D⁻¹ *ᵥ (Bᵀ *ᵥ v) = 0
    · rw [hu, Matrix.mulVec_zero, dotProduct_zero] at hv
      linarith
    · have hPos := hD_pos _ hu
      linarith
  · intro v hBv
    have hv := hGap v
    have hu : D⁻¹ *ᵥ (Bᵀ *ᵥ v) ≠ 0 := by
      intro hu0
      apply hBv
      have hDu : D *ᵥ (D⁻¹ *ᵥ (Bᵀ *ᵥ v)) = Bᵀ *ᵥ v := by
        rw [Matrix.mulVec_mulVec, Matrix.mul_nonsing_inv D hD_unit, Matrix.one_mulVec]
      rw [← hDu, hu0, Matrix.mulVec_zero]
    have hPos := hD_pos _ hu
    linarith

private lemma schur_complement_psd_magnitude_suppression {c f : ℕ}
    (A : Matrix (Fin c) (Fin c) ℝ)
    (B : Matrix (Fin c) (Fin f) ℝ)
    (D : Matrix (Fin f) (Fin f) ℝ)
    (hD_unit : IsUnit D.det)
    (hBlock_psd : ∀ z : Fin c ⊕ Fin f → ℝ,
      0 ≤ dotProduct z ((Matrix.fromBlocks A B Bᵀ D) *ᵥ z)) :
    (∀ v : Fin c → ℝ, 0 ≤ dotProduct v ((schurComplement A B D) *ᵥ v)) ∧
    ((∀ u : Fin f → ℝ, u ≠ 0 → 0 < dotProduct u (D *ᵥ u)) →
      ∀ v : Fin c → ℝ, Bᵀ *ᵥ v ≠ 0 →
        0 ≤ dotProduct v ((schurComplement A B D) *ᵥ v) ∧
        dotProduct v ((schurComplement A B D) *ᵥ v) < dotProduct v (A *ᵥ v)) := by
  have hNonneg : ∀ v : Fin c → ℝ, 0 ≤ dotProduct v ((schurComplement A B D) *ᵥ v) := by
    intro v
    have hQuad := (schur_complement_fine_elimination A B D hD_unit v).2.2
    rw [← hQuad]
    exact hBlock_psd (Sum.elim v (schurFineSolution B D v))
  refine ⟨hNonneg, ?_⟩
  intro hD_pos v hBv
  exact ⟨hNonneg v, (schur_complement_suppression A B D hD_unit hD_pos).2 v hBv⟩

/-- Headline Theorem 1: Exact nonlinear and linearized discrete Bianchi identities, flat gauge
    zero-mode kernel `H * J = 0` and `Jᵀ * H = 0`, and exact Bahr-Dittrich block Schur-complement
    effective Hessian symmetry, variational fine-edge elimination, zero-mode preservation, strict
    algebraic quadratic-form decrease (`vᵀ M_eff v < vᵀ A v`) under strictly positive-definite fine
    blocks, and strict magnitude suppression (`0 ≤ vᵀ M_eff v < vᵀ A v`) whenever the full block
    matrix `Matrix.fromBlocks A B Bᵀ D` is positive semidefinite (yielding strict magnitude
    suppression whenever `0 ≤ vᵀ M_eff v`). -/
theorem thm_flat_regge_diffeomorphism_kernel_bianchi_and_schur_complement_restoration :
    (∀ {n : ℕ} (S : (Fin n → ℝ) → ℝ) (γ γ' : ℝ → (Fin n → ℝ))
        (fderivS : (Fin n → ℝ) → ((Fin n → ℝ) →L[ℝ] ℝ)),
      (∀ t : ℝ, HasFDerivAt S (fderivS (γ t)) (γ t)) →
      (∀ t : ℝ, HasDerivAt γ (γ' t) t) →
      (∀ t : ℝ, S (γ t) = S (γ 0)) →
      ∀ t : ℝ, fderivS (γ t) (γ' t) = 0) ∧
    (∀ {n m : ℕ} (H : Matrix (Fin n) (Fin n) ℝ) (J : Matrix (Fin n) (Fin m) ℝ),
      Hᵀ = H →
      (∀ (x : Fin n → ℝ) (ξ : Fin m → ℝ),
        dotProduct (x + J *ᵥ ξ) (H *ᵥ (x + J *ᵥ ξ)) = dotProduct x (H *ᵥ x)) →
      (H * J = 0 ∧ ∀ ξ : Fin m → ℝ, H *ᵥ (J *ᵥ ξ) = 0) ∧
      (Jᵀ * H = 0 ∧ ∀ δ : Fin n → ℝ, Jᵀ *ᵥ (H *ᵥ δ) = 0)) ∧
    (∀ {c f : ℕ} (A : Matrix (Fin c) (Fin c) ℝ) (B : Matrix (Fin c) (Fin f) ℝ)
        (D : Matrix (Fin f) (Fin f) ℝ),
      Aᵀ = A → Dᵀ = D → IsUnit D.det →
      (schurComplement A B D)ᵀ = schurComplement A B D ∧
      (∀ v : Fin c → ℝ,
        Bᵀ *ᵥ v + D *ᵥ (schurFineSolution B D v) = 0 ∧
        dotProduct (Sum.elim v (schurFineSolution B D v))
            ((Matrix.fromBlocks A B Bᵀ D) *ᵥ Sum.elim v (schurFineSolution B D v)) =
          dotProduct v ((schurComplement A B D) *ᵥ v)) ∧
      (∀ (v : Fin c → ℝ) (w : Fin f → ℝ),
        A *ᵥ v + B *ᵥ w = 0 → Bᵀ *ᵥ v + D *ᵥ w = 0 →
        (schurComplement A B D) *ᵥ v = 0) ∧
      ((∀ u : Fin f → ℝ, u ≠ 0 → 0 < dotProduct u (D *ᵥ u)) →
        (∀ v : Fin c → ℝ,
          dotProduct v ((schurComplement A B D) *ᵥ v) ≤ dotProduct v (A *ᵥ v)) ∧
        (∀ v : Fin c → ℝ, Bᵀ *ᵥ v ≠ 0 →
          dotProduct v ((schurComplement A B D) *ᵥ v) < dotProduct v (A *ᵥ v))) ∧
      ((∀ z : Fin c ⊕ Fin f → ℝ,
          0 ≤ dotProduct z ((Matrix.fromBlocks A B Bᵀ D) *ᵥ z)) →
        (∀ v : Fin c → ℝ, 0 ≤ dotProduct v ((schurComplement A B D) *ᵥ v)) ∧
        ((∀ u : Fin f → ℝ, u ≠ 0 → 0 < dotProduct u (D *ᵥ u)) →
          ∀ v : Fin c → ℝ, Bᵀ *ᵥ v ≠ 0 →
            0 ≤ dotProduct v ((schurComplement A B D) *ᵥ v) ∧
            dotProduct v ((schurComplement A B D) *ᵥ v) < dotProduct v (A *ᵥ v)))) := by
  refine ⟨?_, ?_, ?_⟩
  · intro n S γ γ' fderivS hS hγ hInv
    exact nonlinear_discrete_bianchi_orbit S γ γ' fderivS hS hγ hInv
  · intro n m H J hH hInv
    exact linearized_gauge_kernel_and_bianchi H J hH hInv
  · intro c f A B D hA hD hD_unit
    refine ⟨schur_complement_symmetry A B D hA hD, ?_, ?_, ?_, ?_⟩
    · intro v
      have hElim := schur_complement_fine_elimination A B D hD_unit v
      exact ⟨hElim.1, hElim.2.2⟩
    · intro v w hTop hBot
      exact schur_complement_zero_mode_preservation A B D hD_unit v w hTop hBot
    · intro hD_pos
      exact schur_complement_suppression A B D hD_unit hD_pos
    · intro hBlock_psd
      exact schur_complement_psd_magnitude_suppression A B D hD_unit hBlock_psd

/-! ## Section 2: Exact 1D Faddeev-Popov Gauge-Slice Invariance and Missing-Jacobian Control -/

/-- Nonlinear strictly increasing gauge-slice map `g_nl(α, u) = u + α u^2` on `[0, 1]`. -/
def nonlinearGaugeSlice (α u : ℝ) : ℝ :=
  u + α * u ^ 2

/-- Derivative `g_nl'(α, u) = 1 + 2 α u` giving the exact 1D Faddeev-Popov Jacobian on `[0, 1]`. -/
def nonlinearGaugeSliceDeriv (α u : ℝ) : ℝ :=
  1 + 2 * α * u

/-- Real gauge-slice expectation including the exact 1D Faddeev-Popov Jacobian `|g'(u)|`. -/
def realExpectationWithFP (g g' O W : ℝ → ℝ) (a b : ℝ) : ℝ :=
  (∫ u in a..b, O (g u) * W (g u) * |g' u|) / (∫ u in a..b, W (g u) * |g' u|)

/-- Real gauge-slice expectation omitting the Faddeev-Popov Jacobian `|g'(u)|`. -/
def realExpectationWithoutFP (g O W : ℝ → ℝ) (a b : ℝ) : ℝ :=
  (∫ u in a..b, O (g u) * W (g u)) / (∫ u in a..b, W (g u))

/-- Target-coordinate real expectation on `[x0, x1]`. -/
def realTargetExpectation (O W : ℝ → ℝ) (x0 x1 : ℝ) : ℝ :=
  (∫ x in x0..x1, O x * W x) / (∫ x in x0..x1, W x)

private lemma monotone_uIcc_image_subset {a b : ℝ} (hab : a < b)
    {g g' : ℝ → ℝ}
    (hg : ∀ u ∈ Set.uIcc a b, HasDerivAt g (g' u) u ∧ 0 < g' u) :
    g '' Set.uIcc a b ⊆ Set.uIcc (g a) (g b) := by
  have huIcc : Set.uIcc a b = Set.Icc a b := Set.uIcc_of_le hab.le
  have hCont : ContinuousOn g (Set.Icc a b) := by
    intro u hu
    exact (hg u (huIcc.symm ▸ hu)).1.continuousAt.continuousWithinAt
  have hMono : MonotoneOn g (Set.Icc a b) := by
    apply monotoneOn_of_deriv_nonneg (convex_Icc a b) hCont
    · intro u hu
      rw [interior_Icc] at hu
      exact (hg u (huIcc.symm ▸ Set.Ioo_subset_Icc_self hu)).1.differentiableAt.differentiableWithinAt
    · intro u hu
      rw [interior_Icc] at hu
      have hdu := hg u (huIcc.symm ▸ Set.Ioo_subset_Icc_self hu)
      rw [hdu.1.deriv]
      exact hdu.2.le
  have hgab : g a ≤ g b :=
    hMono (Set.left_mem_Icc.mpr hab.le) (Set.right_mem_Icc.mpr hab.le) hab.le
  intro y hy
  rcases hy with ⟨u, hu, rfl⟩
  rw [huIcc] at hu
  rw [Set.uIcc_of_le hgab]
  exact ⟨hMono (Set.left_mem_Icc.mpr hab.le) hu hu.1,
    hMono hu (Set.right_mem_Icc.mpr hab.le) hu.2⟩

private lemma complex_gauge_slice_change_of_variables {a b : ℝ} (hab : a < b)
    {g g' : ℝ → ℝ} {F : ℝ → ℂ}
    (hg : ∀ u ∈ Set.uIcc a b, HasDerivAt g (g' u) u ∧ 0 < g' u)
    (hg'_cont : ContinuousOn g' (Set.uIcc a b))
    (hF_cont : ContinuousOn F (Set.uIcc (g a) (g b))) :
    (∫ x in g a..g b, F x = ∫ u in a..b, F (g u) * (g' u : ℂ)) ∧
    (∫ u in a..b, F (g u) * ((|g' u| : ℝ) : ℂ) = ∫ x in g a..g b, F x) := by
  have hSub : g '' Set.uIcc a b ⊆ Set.uIcc (g a) (g b) :=
    monotone_uIcc_image_subset hab hg
  have hChVar :
      (∫ u in a..b, g' u • (F ∘ g) u) = ∫ x in g a..g b, F x :=
    intervalIntegral.integral_deriv_smul_comp' (fun u hu => (hg u hu).1) hg'_cont
      (hF_cont.mono hSub)
  have hFunEq : (fun u : ℝ => g' u • (F ∘ g) u) = fun u : ℝ => F (g u) * (g' u : ℂ) := by
    funext u
    change g' u • F (g u) = F (g u) * (g' u : ℂ)
    rw [Complex.real_smul, mul_comm]
  rw [hFunEq] at hChVar
  have hAbsEq :
      (∫ u in a..b, F (g u) * ((|g' u| : ℝ) : ℂ)) = ∫ u in a..b, F (g u) * (g' u : ℂ) := by
    refine intervalIntegral.integral_congr ?_
    intro u hu
    dsimp only
    rw [abs_of_pos (hg u hu).2]
  exact ⟨hChVar.symm, hAbsEq.trans hChVar⟩

private lemma hasDerivAt_nonlinearGaugeSlice (α u : ℝ) :
    HasDerivAt (nonlinearGaugeSlice α) (nonlinearGaugeSliceDeriv α u) u := by
  unfold nonlinearGaugeSlice nonlinearGaugeSliceDeriv
  have h1 : HasDerivAt (fun x : ℝ => x) 1 u := hasDerivAt_id u
  have h2 : HasDerivAt (fun x : ℝ => α * x ^ 2) (α * (2 * u ^ (2 - 1))) u :=
    (hasDerivAt_pow 2 u).const_mul α
  convert h1.add h2 using 1
  ring

private lemma nonlinearGaugeSliceDeriv_pos {α u : ℝ} (hα : 0 < α) (hu : u ∈ Set.uIcc (0 : ℝ) 1) :
    0 < nonlinearGaugeSliceDeriv α u := by
  rw [Set.uIcc_of_le (by norm_num : (0 : ℝ) ≤ 1)] at hu
  unfold nonlinearGaugeSliceDeriv
  have hNonneg : 0 ≤ 2 * α * u := by
    have hu0 : 0 ≤ u := hu.1
    positivity
  linarith

private lemma integral_nonlinear_with_fp_num (α : ℝ) (hα : 0 < α) :
    (∫ u in (0 : ℝ)..1,
        nonlinearGaugeSlice α u * (1 : ℝ) * |nonlinearGaugeSliceDeriv α u|) =
      (1 + α) ^ 2 / 2 := by
  have hCongr :
      (∫ u in (0 : ℝ)..1,
          nonlinearGaugeSlice α u * (1 : ℝ) * |nonlinearGaugeSliceDeriv α u|) =
        ∫ u in (0 : ℝ)..1, nonlinearGaugeSlice α u * nonlinearGaugeSliceDeriv α u := by
    refine intervalIntegral.integral_congr ?_
    intro u hu
    dsimp only
    rw [mul_one, abs_of_pos (nonlinearGaugeSliceDeriv_pos hα hu)]
  rw [hCongr]
  have hFTC :
      (∫ u in (0 : ℝ)..1, nonlinearGaugeSlice α u * nonlinearGaugeSliceDeriv α u) =
        (nonlinearGaugeSlice α 1) ^ 2 / 2 - (nonlinearGaugeSlice α 0) ^ 2 / 2 := by
    apply intervalIntegral.integral_eq_sub_of_hasDerivAt
      (f := fun x : ℝ => (nonlinearGaugeSlice α x) ^ 2 / 2)
    · intro u _
      have hg := hasDerivAt_nonlinearGaugeSlice α u
      have hSq :
          HasDerivAt (fun x : ℝ => (nonlinearGaugeSlice α x) ^ 2 / 2)
            ((2 * (nonlinearGaugeSlice α u) ^ (2 - 1) * nonlinearGaugeSliceDeriv α u) / 2) u :=
        ((hasDerivAt_pow 2 (nonlinearGaugeSlice α u)).comp u hg).div_const 2
      convert hSq using 1
      ring
    · refine Continuous.intervalIntegrable ?_ 0 1
      unfold nonlinearGaugeSlice nonlinearGaugeSliceDeriv
      fun_prop
  rw [hFTC]
  unfold nonlinearGaugeSlice
  ring

private lemma integral_nonlinear_with_fp_den (α : ℝ) (hα : 0 < α) :
    (∫ u in (0 : ℝ)..1, (1 : ℝ) * |nonlinearGaugeSliceDeriv α u|) = 1 + α := by
  have hCongr :
      (∫ u in (0 : ℝ)..1, (1 : ℝ) * |nonlinearGaugeSliceDeriv α u|) =
        ∫ u in (0 : ℝ)..1, nonlinearGaugeSliceDeriv α u := by
    refine intervalIntegral.integral_congr ?_
    intro u hu
    dsimp only
    rw [one_mul, abs_of_pos (nonlinearGaugeSliceDeriv_pos hα hu)]
  rw [hCongr]
  have hFTC :
      (∫ u in (0 : ℝ)..1, nonlinearGaugeSliceDeriv α u) =
        nonlinearGaugeSlice α 1 - nonlinearGaugeSlice α 0 := by
    apply intervalIntegral.integral_eq_sub_of_hasDerivAt (f := nonlinearGaugeSlice α)
    · intro u _
      exact hasDerivAt_nonlinearGaugeSlice α u
    · refine Continuous.intervalIntegrable ?_ 0 1
      unfold nonlinearGaugeSliceDeriv
      fun_prop
  rw [hFTC]
  unfold nonlinearGaugeSlice
  ring

private lemma integral_nonlinear_target_num (α : ℝ) :
    (∫ x in nonlinearGaugeSlice α 0..nonlinearGaugeSlice α 1, x * (1 : ℝ)) = (1 + α) ^ 2 / 2 := by
  have hFTC :
      (∫ x in nonlinearGaugeSlice α 0..nonlinearGaugeSlice α 1, x * (1 : ℝ)) =
        (nonlinearGaugeSlice α 1) ^ 2 / 2 - (nonlinearGaugeSlice α 0) ^ 2 / 2 := by
    apply intervalIntegral.integral_eq_sub_of_hasDerivAt (f := fun y : ℝ => y ^ 2 / 2)
    · intro x _
      have hSq : HasDerivAt (fun y : ℝ => y ^ 2 / 2) ((2 * x ^ (2 - 1)) / 2) x :=
        (hasDerivAt_pow 2 x).div_const 2
      convert hSq using 1
      ring
    · refine Continuous.intervalIntegrable ?_ _ _
      fun_prop
  rw [hFTC]
  unfold nonlinearGaugeSlice
  ring

private lemma integral_nonlinear_target_den (α : ℝ) :
    (∫ _x in nonlinearGaugeSlice α 0..nonlinearGaugeSlice α 1, (1 : ℝ)) = 1 + α := by
  rw [intervalIntegral.integral_const, smul_eq_mul]
  unfold nonlinearGaugeSlice
  ring

private lemma integral_nonlinear_without_fp_num (α : ℝ) :
    (∫ u in (0 : ℝ)..1, nonlinearGaugeSlice α u * (1 : ℝ)) = 1 / 2 + α / 3 := by
  have hFTC :
      (∫ u in (0 : ℝ)..1, nonlinearGaugeSlice α u * (1 : ℝ)) =
        ((1 : ℝ) ^ 2 / 2 + α * (1 : ℝ) ^ 3 / 3) - ((0 : ℝ) ^ 2 / 2 + α * (0 : ℝ) ^ 3 / 3) := by
    apply intervalIntegral.integral_eq_sub_of_hasDerivAt
      (f := fun y : ℝ => y ^ 2 / 2 + α * y ^ 3 / 3)
    · intro u _
      have h1 : HasDerivAt (fun y : ℝ => y ^ 2 / 2) ((2 * u ^ (2 - 1)) / 2) u :=
        (hasDerivAt_pow 2 u).div_const 2
      have h2 : HasDerivAt (fun y : ℝ => α * y ^ 3 / 3) ((α * (3 * u ^ (3 - 1))) / 3) u :=
        ((hasDerivAt_pow 3 u).const_mul α).div_const 3
      convert h1.add h2 using 1
      unfold nonlinearGaugeSlice
      ring
    · refine Continuous.intervalIntegrable ?_ 0 1
      unfold nonlinearGaugeSlice
      fun_prop
  rw [hFTC]
  ring

private lemma nonlinear_missing_fp_negative_control (α : ℝ) (hα : 0 < α) :
    (∀ u ∈ Set.uIcc (0 : ℝ) 1,
      HasDerivAt (nonlinearGaugeSlice α) (nonlinearGaugeSliceDeriv α u) u ∧
      0 < nonlinearGaugeSliceDeriv α u) ∧
    realExpectationWithFP (nonlinearGaugeSlice α) (nonlinearGaugeSliceDeriv α)
        (fun x => x) (fun _ => 1) 0 1 = (1 + α) / 2 ∧
    realTargetExpectation (fun x => x) (fun _ => 1)
        (nonlinearGaugeSlice α 0) (nonlinearGaugeSlice α 1) = (1 + α) / 2 ∧
    realExpectationWithoutFP (nonlinearGaugeSlice α) (fun x => x) (fun _ => 1) 0 1 =
        1 / 2 + α / 3 ∧
    realExpectationWithFP (nonlinearGaugeSlice α) (nonlinearGaugeSliceDeriv α)
        (fun x => x) (fun _ => 1) 0 1 -
      realExpectationWithoutFP (nonlinearGaugeSlice α) (fun x => x) (fun _ => 1) 0 1 = α / 6 ∧
    0 < realExpectationWithFP (nonlinearGaugeSlice α) (nonlinearGaugeSliceDeriv α)
        (fun x => x) (fun _ => 1) 0 1 -
      realExpectationWithoutFP (nonlinearGaugeSlice α) (fun x => x) (fun _ => 1) 0 1 ∧
    realExpectationWithoutFP (nonlinearGaugeSlice α) (fun x => x) (fun _ => 1) 0 1 ≠
      realExpectationWithFP (nonlinearGaugeSlice α) (nonlinearGaugeSliceDeriv α)
        (fun x => x) (fun _ => 1) 0 1 := by
  have h1α : 1 + α ≠ 0 := by linarith
  have hWith :
      realExpectationWithFP (nonlinearGaugeSlice α) (nonlinearGaugeSliceDeriv α)
          (fun x => x) (fun _ => 1) 0 1 = (1 + α) / 2 := by
    unfold realExpectationWithFP
    rw [integral_nonlinear_with_fp_num α hα, integral_nonlinear_with_fp_den α hα]
    field_simp [h1α]
  have hTarget :
      realTargetExpectation (fun x => x) (fun _ => 1)
          (nonlinearGaugeSlice α 0) (nonlinearGaugeSlice α 1) = (1 + α) / 2 := by
    unfold realTargetExpectation
    rw [integral_nonlinear_target_num α, integral_nonlinear_target_den α]
    field_simp [h1α]
  have hWithout :
      realExpectationWithoutFP (nonlinearGaugeSlice α) (fun x => x) (fun _ => 1) 0 1 =
        1 / 2 + α / 3 := by
    unfold realExpectationWithoutFP
    rw [integral_nonlinear_without_fp_num α, intervalIntegral.integral_const, smul_eq_mul]
    ring
  have hDiff :
      realExpectationWithFP (nonlinearGaugeSlice α) (nonlinearGaugeSliceDeriv α)
          (fun x => x) (fun _ => 1) 0 1 -
        realExpectationWithoutFP (nonlinearGaugeSlice α) (fun x => x) (fun _ => 1) 0 1 = α / 6 := by
    rw [hWith, hWithout]
    ring
  refine ⟨?_, hWith, hTarget, hWithout, hDiff, ?_, ?_⟩
  · intro u hu
    exact ⟨hasDerivAt_nonlinearGaugeSlice α u, nonlinearGaugeSliceDeriv_pos hα hu⟩
  · rw [hDiff]
    linarith
  · intro hEq
    have hZero :
        realExpectationWithFP (nonlinearGaugeSlice α) (nonlinearGaugeSliceDeriv α)
            (fun x => x) (fun _ => 1) 0 1 -
          realExpectationWithoutFP (nonlinearGaugeSlice α) (fun x => x) (fun _ => 1) 0 1 = 0 := by
      linarith
    rw [hDiff] at hZero
    linarith

/-- Headline Theorem 2: Exact one-dimensional continuous gauge-slice change of variables and
    Faddeev-Popov expectation invariance for complex-weighted integrals, together with the concrete
    nonlinear slice `g_nl(α, u) = u + α u^2` negative control proving that omitting `Δ_FP` breaks
    gauge invariance by the exact nonzero discrepancy `α / 6 > 0` for every `α > 0`. -/
theorem thm_exact_discrete_faddeev_popov_gauge_invariance_and_missing_fp_breaking :
    (∀ (a b : ℝ) (g g' : ℝ → ℝ) (O W : ℝ → ℂ),
      a < b →
      (∀ u ∈ Set.uIcc a b, HasDerivAt g (g' u) u ∧ 0 < g' u) →
      ContinuousOn g' (Set.uIcc a b) →
      ContinuousOn O (Set.uIcc (g a) (g b)) →
      ContinuousOn W (Set.uIcc (g a) (g b)) →
      (∫ x in g a..g b, O x * W x) = (∫ u in a..b, O (g u) * W (g u) * (g' u : ℂ)) ∧
      (∫ x in g a..g b, W x) = (∫ u in a..b, W (g u) * (g' u : ℂ)) ∧
      ((∫ x in g a..g b, W x) ≠ 0 →
        (∫ u in a..b, W (g u) * ((|g' u| : ℝ) : ℂ)) ≠ 0 ∧
        (∫ u in a..b, O (g u) * W (g u) * ((|g' u| : ℝ) : ℂ)) /
            (∫ u in a..b, W (g u) * ((|g' u| : ℝ) : ℂ)) =
          (∫ x in g a..g b, O x * W x) / (∫ x in g a..g b, W x))) ∧
    (∀ α : ℝ, 0 < α →
      (∀ u ∈ Set.uIcc (0 : ℝ) 1,
        HasDerivAt (nonlinearGaugeSlice α) (nonlinearGaugeSliceDeriv α u) u ∧
        0 < nonlinearGaugeSliceDeriv α u) ∧
      realExpectationWithFP (nonlinearGaugeSlice α) (nonlinearGaugeSliceDeriv α)
          (fun x => x) (fun _ => 1) 0 1 = (1 + α) / 2 ∧
      realTargetExpectation (fun x => x) (fun _ => 1)
          (nonlinearGaugeSlice α 0) (nonlinearGaugeSlice α 1) = (1 + α) / 2 ∧
      realExpectationWithoutFP (nonlinearGaugeSlice α) (fun x => x) (fun _ => 1) 0 1 =
          1 / 2 + α / 3 ∧
      realExpectationWithFP (nonlinearGaugeSlice α) (nonlinearGaugeSliceDeriv α)
          (fun x => x) (fun _ => 1) 0 1 -
        realExpectationWithoutFP (nonlinearGaugeSlice α) (fun x => x) (fun _ => 1) 0 1 = α / 6 ∧
      0 < realExpectationWithFP (nonlinearGaugeSlice α) (nonlinearGaugeSliceDeriv α)
          (fun x => x) (fun _ => 1) 0 1 -
        realExpectationWithoutFP (nonlinearGaugeSlice α) (fun x => x) (fun _ => 1) 0 1 ∧
      realExpectationWithoutFP (nonlinearGaugeSlice α) (fun x => x) (fun _ => 1) 0 1 ≠
        realExpectationWithFP (nonlinearGaugeSlice α) (nonlinearGaugeSliceDeriv α)
          (fun x => x) (fun _ => 1) 0 1) ∧
    (realExpectationWithFP (nonlinearGaugeSlice 1) (nonlinearGaugeSliceDeriv 1)
        (fun x => x) (fun _ => 1) 0 1 = 1 ∧
     realExpectationWithoutFP (nonlinearGaugeSlice 1) (fun x => x) (fun _ => 1) 0 1 = 5 / 6) := by
  refine ⟨?_, ?_, ?_⟩
  · intro a b g g' O W hab hg hg'_cont hO_cont hW_cont
    have hOW : ContinuousOn (fun x : ℝ => O x * W x) (Set.uIcc (g a) (g b)) :=
      hO_cont.mul hW_cont
    have hNum := complex_gauge_slice_change_of_variables hab hg hg'_cont hOW
    have hDen := complex_gauge_slice_change_of_variables hab hg hg'_cont hW_cont
    refine ⟨hNum.1, hDen.1, ?_⟩
    intro hZ
    refine ⟨?_, ?_⟩
    · rw [hDen.2]
      exact hZ
    · rw [hNum.2, hDen.2]
  · intro α hα
    exact nonlinear_missing_fp_negative_control α hα
  · have h1 := nonlinear_missing_fp_negative_control 1 (by norm_num)
    refine ⟨?_, ?_⟩
    · rw [h1.2.1]
      norm_num
    · rw [h1.2.2.2.1]
      norm_num

/-! ## Section 3: 4D Lorentzian Lichnerowicz Operator, Two Spin-2 Helicities, and Zero Ghost -/

/-- Diagonal entry of the 4D mostly-plus Minkowski metric `η = diag(-1, 1, 1, 1)`. -/
def minkowskiSign (μ : Fin 4) : ℝ :=
  if μ = 0 then -1 else 1

/-- 4D mostly-plus Minkowski metric tensor `η = diag(-1, 1, 1, 1)`. -/
def eta4R : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.diagonal minkowskiSign

/-- Minkowski norm squared `k² = k^ρ k_ρ = ∑ ρ, (η *ᵥ k)_ρ k_ρ` for covariant `k : Fin 4 → ℝ`. -/
def minkowskiNormSq4D (k : Fin 4 → ℝ) : ℝ :=
  ∑ ρ : Fin 4, (eta4R *ᵥ k) ρ * k ρ

/-- Minkowski trace `h_tr = η^{ρσ} h_{ρσ} = ∑ ρ, η_{ρρ} h_{ρρ}` of a `4 × 4` real tensor. -/
def minkowskiTrace4D (h : Matrix (Fin 4) (Fin 4) ℝ) : ℝ :=
  ∑ ρ : Fin 4, eta4R ρ ρ * h ρ ρ

/-- Momentum-space linearized Einstein/Lichnerowicz tensor `G_lin(k, h)` in mostly-plus 4D
    Minkowski signature for covariant 4-momentum `k_μ = k μ` (with raised index
    `k^μ = (η *ᵥ k) μ`) and real metric perturbation `h_{μν}`. -/
def linearizedEinstein4D (k : Fin 4 → ℝ) (h : Matrix (Fin 4) (Fin 4) ℝ) :
    Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun μ ν =>
    (1 / 2 : ℝ) *
      (k μ * (∑ ρ : Fin 4, (eta4R *ᵥ k) ρ * h ρ ν) +
       k ν * (∑ ρ : Fin 4, (eta4R *ᵥ k) ρ * h ρ μ) -
       minkowskiNormSq4D k * h μ ν -
       k μ * k ν * minkowskiTrace4D h -
       eta4R μ ν *
         ((∑ ρ : Fin 4, ∑ σ : Fin 4, (eta4R *ᵥ k) ρ * (eta4R *ᵥ k) σ * h ρ σ) -
          minkowskiNormSq4D k * minkowskiTrace4D h))

/-- Pure linearized diffeomorphism perturbation `h_gauge(k, ξ)_{μν} = k_μ ξ_ν + k_ν ξ_μ`. -/
def linearizedGaugePerturbation4D (k ξ : Fin 4 → ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun μ ν => k μ * ξ ν + k ν * ξ μ

/-- Harmonic / de Donder gauge vector `b_ν(k, h) = k^ρ h_{ρν} - (1 / 2) k_ν h_tr`. -/
def deDonderVector4D (k : Fin 4 → ℝ) (h : Matrix (Fin 4) (Fin 4) ℝ) (ν : Fin 4) : ℝ :=
  (∑ ρ : Fin 4, (eta4R *ᵥ k) ρ * h ρ ν) - (1 / 2 : ℝ) * k ν * minkowskiTrace4D h

/-- Harmonic / de Donder gauge-fixing tensor
    `G_gf(k, h)_{μν} = (1 / 2) (k_μ b_ν + k_ν b_μ - η_{μν} k^ρ b_ρ)`. -/
def deDonderGaugeFix4D (k : Fin 4 → ℝ) (h : Matrix (Fin 4) (Fin 4) ℝ) :
    Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun μ ν =>
    (1 / 2 : ℝ) *
      (k μ * deDonderVector4D k h ν +
       k ν * deDonderVector4D k h μ -
       eta4R μ ν * (∑ ρ : Fin 4, (eta4R *ᵥ k) ρ * deDonderVector4D k h ρ))

/-- Gauge-fixed Lichnerowicz kinetic operator `-G_lin(k, h) + G_gf(k, h)`. -/
def gaugeFixedLichnerowicz4D (k : Fin 4 → ℝ) (h : Matrix (Fin 4) (Fin 4) ℝ) :
    Matrix (Fin 4) (Fin 4) ℝ :=
  -linearizedEinstein4D k h + deDonderGaugeFix4D k h

/-- Trace-reversed de Donder propagator numerator
    `P(T)_{μν} = T_{μν} - (1 / 2) (η^{ρσ} T_{ρσ}) η_{μν}`. -/
def deDonderPropagatorNum (T : Matrix (Fin 4) (Fin 4) ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  T - ((1 / 2 : ℝ) * minkowskiTrace4D T) • eta4R

/-- Minkowski inner product `⟨A, B⟩_η = ∑ μ ν, η_{μμ} η_{νν} A_{μν} B_{μν}` on `4 × 4` tensors. -/
def minkowskiTensorInner4D (A B : Matrix (Fin 4) (Fin 4) ℝ) : ℝ :=
  ∑ μ : Fin 4, ∑ ν : Fin 4, (eta4R μ μ * eta4R ν ν) * A μ ν * B μ ν

/-- Null 4-momentum `k = (ω, 0, 0, ω)` along the `z`-axis in covariant components. -/
def nullMomentum4D (ω : ℝ) : Fin 4 → ℝ :=
  ![ω, 0, 0, ω]

/-- Generalized 4D graviton-exchange residue functional parameterized by trace weight `a : ℝ`
    (`a = 1 / 2` for massless GR, `a = 1 / 3` for the massive Fierz-Pauli `m → 0` vDVZ trace
    weight, `a > 1 / 2` for a negative-norm massless scalar/trace ghost). -/
def gravitonResidue (a : ℝ) (T : Matrix (Fin 4) (Fin 4) ℝ) : ℝ :=
  (∑ μ : Fin 4, ∑ ν : Fin 4, (eta4R μ μ * eta4R ν ν) * (T μ ν) ^ 2) -
    a * (∑ μ : Fin 4, eta4R μ μ * T μ μ) ^ 2

/-- Transverse-traceless plus-polarization basis mode `e_+ = diag(0, 1, -1, 0)`. -/
def helicityPlusBasis : Matrix (Fin 4) (Fin 4) ℝ :=
  !![0, 0, 0, 0;
     0, 1, 0, 0;
     0, 0, -1, 0;
     0, 0, 0, 0]

/-- Transverse-traceless cross-polarization basis mode `e_× = e_{12} + e_{21}`. -/
def helicityCrossBasis : Matrix (Fin 4) (Fin 4) ℝ :=
  !![0, 0, 0, 0;
     0, 0, 1, 0;
     0, 1, 0, 0;
     0, 0, 0, 0]

/-- Conserved transverse pure-trace basis mode `e_tr = diag(0, 1, 1, 0)`. -/
def pureTraceBasis : Matrix (Fin 4) (Fin 4) ℝ :=
  !![0, 0, 0, 0;
     0, 1, 0, 0;
     0, 0, 1, 0;
     0, 0, 0, 0]

private lemma eta4R_mulVec_apply (k : Fin 4 → ℝ) (μ : Fin 4) :
    (eta4R *ᵥ k) μ = minkowskiSign μ * k μ := by
  unfold eta4R
  rw [Matrix.mulVec_diagonal]

private lemma eta4R_diag_apply (μ : Fin 4) :
    eta4R μ μ = minkowskiSign μ := by
  unfold eta4R
  simp

private lemma linearizedEinstein4D_transpose (k : Fin 4 → ℝ) (h : Matrix (Fin 4) (Fin 4) ℝ)
    (hSym : hᵀ = h) :
    (linearizedEinstein4D k h)ᵀ = linearizedEinstein4D k h := by
  ext μ ν
  have hEntry : h ν μ = h μ ν := by
    have := congrFun (congrFun hSym μ) ν
    simpa [Matrix.transpose_apply] using this
  have hEta : eta4R ν μ = eta4R μ ν := by
    unfold eta4R
    by_cases hEq : ν = μ
    · subst hEq
      rfl
    · simp [hEq, Ne.symm hEq]
  simp only [Matrix.transpose_apply, linearizedEinstein4D, Matrix.of_apply, hEntry, hEta]
  ring

private lemma linearizedEinstein4D_gauge_zero (k ξ : Fin 4 → ℝ) :
    linearizedEinstein4D k (linearizedGaugePerturbation4D k ξ) = 0 := by
  ext μ ν
  unfold linearizedEinstein4D linearizedGaugePerturbation4D minkowskiNormSq4D minkowskiTrace4D
  simp only [Matrix.of_apply, Matrix.zero_apply, eta4R_mulVec_apply, eta4R_diag_apply]
  fin_cases μ <;> fin_cases ν <;>
    simp only [Fin.sum_univ_four, eta4R, Matrix.diagonal_apply, minkowskiSign,
      Fin.isValue, Fin.reduceEq, ↓reduceIte] <;>
    ring

private lemma linearizedEinstein4D_ward_identities (k : Fin 4 → ℝ) (h : Matrix (Fin 4) (Fin 4) ℝ)
    (hSym : hᵀ = h) :
    (∀ ν : Fin 4, ∑ μ : Fin 4, (eta4R *ᵥ k) μ * linearizedEinstein4D k h μ ν = 0) ∧
    (∀ μ : Fin 4, ∑ ν : Fin 4, linearizedEinstein4D k h μ ν * (eta4R *ᵥ k) ν = 0) := by
  have hLeft : ∀ ν : Fin 4, ∑ μ : Fin 4, (eta4R *ᵥ k) μ * linearizedEinstein4D k h μ ν = 0 := by
    intro ν
    unfold linearizedEinstein4D minkowskiNormSq4D minkowskiTrace4D
    simp only [Matrix.of_apply, eta4R_mulVec_apply, eta4R_diag_apply]
    fin_cases ν <;>
      simp [Fin.sum_univ_four, eta4R, minkowskiSign] <;>
      ring
  have hRight : ∀ μ : Fin 4, ∑ ν : Fin 4, linearizedEinstein4D k h μ ν * (eta4R *ᵥ k) ν = 0 := by
    intro μ
    have hTrans := linearizedEinstein4D_transpose k h hSym
    calc
      ∑ ν : Fin 4, linearizedEinstein4D k h μ ν * (eta4R *ᵥ k) ν
          = ∑ ν : Fin 4, (eta4R *ᵥ k) ν * linearizedEinstein4D k h ν μ := by
            refine Finset.sum_congr rfl ?_
            intro ν _
            have hEntry : linearizedEinstein4D k h μ ν = linearizedEinstein4D k h ν μ := by
              have := congrFun (congrFun hTrans ν) μ
              simpa [Matrix.transpose_apply] using this
            rw [hEntry, mul_comm]
      _ = 0 := hLeft μ
  exact ⟨hLeft, hRight⟩

private lemma nullMomentum4D_conservation_iff (ω : ℝ) (hω : ω ≠ 0)
    (T : Matrix (Fin 4) (Fin 4) ℝ) :
    (∀ ν : Fin 4, ∑ μ : Fin 4, (eta4R *ᵥ nullMomentum4D ω) μ * T μ ν = 0) ↔
      (∀ ν : Fin 4, -(T 0 ν) + T 3 ν = 0) := by
  have hRow : ∀ ν : Fin 4,
      (∑ μ : Fin 4, (eta4R *ᵥ nullMomentum4D ω) μ * T μ ν) = ω * (-(T 0 ν) + T 3 ν) := by
    intro ν
    simp [Fin.sum_univ_four, eta4R_mulVec_apply, minkowskiSign, nullMomentum4D]
    ring
  constructor
  · intro h ν
    have hν := h ν
    rw [hRow ν] at hν
    exact (mul_eq_zero.mp hν).resolve_left hω
  · intro h ν
    rw [hRow ν, h ν, mul_zero]

private lemma gravitonResidue_conserved_formula (a : ℝ)
    (T : Matrix (Fin 4) (Fin 4) ℝ)
    (hSym : Tᵀ = T)
    (hCons : ∀ ν : Fin 4, -(T 0 ν) + T 3 ν = 0) :
    gravitonResidue a T =
      (T 1 1) ^ 2 + (T 2 2) ^ 2 + 2 * (T 1 2) ^ 2 - a * (T 1 1 + T 2 2) ^ 2 := by
  have hSymEntry : ∀ i j : Fin 4, T j i = T i j := by
    intro i j
    have := congrFun (congrFun hSym i) j
    simpa [Matrix.transpose_apply] using this
  have h03 : ∀ ν : Fin 4, T 3 ν = T 0 ν := by
    intro ν
    linarith [hCons ν]
  have h30 : T 3 0 = T 0 0 := h03 0
  have h03' : T 0 3 = T 0 0 := by rw [← hSymEntry 0 3, h30]
  have h33 : T 3 3 = T 0 0 := by rw [h03 3, h03']
  have h10 : T 1 0 = T 0 1 := hSymEntry 0 1
  have h31 : T 3 1 = T 0 1 := h03 1
  have h13 : T 1 3 = T 0 1 := by rw [← hSymEntry 1 3, h31]
  have h20 : T 2 0 = T 0 2 := hSymEntry 0 2
  have h32 : T 3 2 = T 0 2 := h03 2
  have h23 : T 2 3 = T 0 2 := by rw [← hSymEntry 2 3, h32]
  have h21 : T 2 1 = T 1 2 := hSymEntry 1 2
  unfold gravitonResidue
  simp only [Fin.sum_univ_four, eta4R_diag_apply, minkowskiSign,
    Fin.isValue, Fin.reduceEq, ↓reduceIte]
  rw [h30, h03', h33, h10, h31, h13, h20, h32, h23, h21]
  ring

private lemma gravitonResidue_massless_decomposition
    (T : Matrix (Fin 4) (Fin 4) ℝ)
    (hSym : Tᵀ = T)
    (hCons : ∀ ν : Fin 4, -(T 0 ν) + T 3 ν = 0) :
    gravitonResidue (1 / 2) T = (1 / 2 : ℝ) * (T 1 1 - T 2 2) ^ 2 + 2 * (T 1 2) ^ 2 ∧
    0 ≤ gravitonResidue (1 / 2) T ∧
    (gravitonResidue (1 / 2) T = 0 ↔ T 1 1 = T 2 2 ∧ T 1 2 = 0) := by
  have hForm :
      gravitonResidue (1 / 2) T = (1 / 2 : ℝ) * (T 1 1 - T 2 2) ^ 2 + 2 * (T 1 2) ^ 2 := by
    rw [gravitonResidue_conserved_formula (1 / 2) T hSym hCons]
    ring
  refine ⟨hForm, ?_, ?_⟩
  · rw [hForm]
    positivity
  · rw [hForm]
    constructor
    · intro hZero
      have h1 : 0 ≤ (1 / 2 : ℝ) * (T 1 1 - T 2 2) ^ 2 := by positivity
      have h2 : 0 ≤ 2 * (T 1 2) ^ 2 := by positivity
      have hSq1 : (T 1 1 - T 2 2) ^ 2 = 0 := by nlinarith
      have hSq2 : (T 1 2) ^ 2 = 0 := by nlinarith
      exact ⟨sub_eq_zero.mp (sq_eq_zero_iff.mp hSq1), sq_eq_zero_iff.mp hSq2⟩
    · rintro ⟨hDiag, hOff⟩
      rw [hDiag, hOff]
      ring

private lemma basis_modes_symmetry_conservation_and_residues :
    (helicityPlusBasisᵀ = helicityPlusBasis ∧
     (∀ ν : Fin 4, -(helicityPlusBasis 0 ν) + helicityPlusBasis 3 ν = 0) ∧
     gravitonResidue (1 / 2) helicityPlusBasis = 2) ∧
    (helicityCrossBasisᵀ = helicityCrossBasis ∧
     (∀ ν : Fin 4, -(helicityCrossBasis 0 ν) + helicityCrossBasis 3 ν = 0) ∧
     gravitonResidue (1 / 2) helicityCrossBasis = 2) ∧
    (pureTraceBasisᵀ = pureTraceBasis ∧
     (∀ ν : Fin 4, -(pureTraceBasis 0 ν) + pureTraceBasis 3 ν = 0) ∧
     (∀ a : ℝ, gravitonResidue a pureTraceBasis = 2 - 4 * a) ∧
     gravitonResidue (1 / 2) pureTraceBasis = 0 ∧
     (∀ a : ℝ, gravitonResidue a pureTraceBasis = 0 ↔ a = 1 / 2) ∧
     gravitonResidue (1 / 3) pureTraceBasis = 2 / 3 ∧
     (∀ a : ℝ, 1 / 2 < a → gravitonResidue a pureTraceBasis < 0)) := by
  have hPlusSym : helicityPlusBasisᵀ = helicityPlusBasis := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [Matrix.transpose_apply, helicityPlusBasis]
  have hPlusCons : ∀ ν : Fin 4, -(helicityPlusBasis 0 ν) + helicityPlusBasis 3 ν = 0 := by
    intro ν
    fin_cases ν <;> simp [helicityPlusBasis]
  have hPlusRes : gravitonResidue (1 / 2) helicityPlusBasis = 2 := by
    rw [(gravitonResidue_massless_decomposition helicityPlusBasis hPlusSym hPlusCons).1]
    simp [helicityPlusBasis]
    norm_num
  have hCrossSym : helicityCrossBasisᵀ = helicityCrossBasis := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [Matrix.transpose_apply, helicityCrossBasis]
  have hCrossCons : ∀ ν : Fin 4, -(helicityCrossBasis 0 ν) + helicityCrossBasis 3 ν = 0 := by
    intro ν
    fin_cases ν <;> simp [helicityCrossBasis]
  have hCrossRes : gravitonResidue (1 / 2) helicityCrossBasis = 2 := by
    rw [(gravitonResidue_massless_decomposition helicityCrossBasis hCrossSym hCrossCons).1]
    simp [helicityCrossBasis]
  have hTrSym : pureTraceBasisᵀ = pureTraceBasis := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [Matrix.transpose_apply, pureTraceBasis]
  have hTrCons : ∀ ν : Fin 4, -(pureTraceBasis 0 ν) + pureTraceBasis 3 ν = 0 := by
    intro ν
    fin_cases ν <;> simp [pureTraceBasis]
  have hTrFormula : ∀ a : ℝ, gravitonResidue a pureTraceBasis = 2 - 4 * a := by
    intro a
    rw [gravitonResidue_conserved_formula a pureTraceBasis hTrSym hTrCons]
    simp [pureTraceBasis]
    ring
  refine ⟨⟨hPlusSym, hPlusCons, hPlusRes⟩, ⟨hCrossSym, hCrossCons, hCrossRes⟩,
    ⟨hTrSym, hTrCons, hTrFormula, ?_, ?_, ?_, ?_⟩⟩
  · rw [hTrFormula (1 / 2)]
    norm_num
  · intro a
    rw [hTrFormula a]
    constructor <;> intro h <;> linarith
  · rw [hTrFormula (1 / 3)]
    norm_num
  · intro a ha
    rw [hTrFormula a]
    linarith

private lemma gaugeFixedLichnerowicz4D_eq_traceReversed
    (k : Fin 4 → ℝ) (h : Matrix (Fin 4) (Fin 4) ℝ) :
    gaugeFixedLichnerowicz4D k h =
      ((1 / 2 : ℝ) * minkowskiNormSq4D k) • deDonderPropagatorNum h := by
  ext μ ν
  unfold gaugeFixedLichnerowicz4D linearizedEinstein4D deDonderGaugeFix4D
    deDonderVector4D deDonderPropagatorNum minkowskiNormSq4D minkowskiTrace4D
  simp only [Matrix.add_apply, Matrix.neg_apply, Matrix.sub_apply, Matrix.smul_apply,
    Matrix.of_apply, smul_eq_mul, eta4R_mulVec_apply, eta4R_diag_apply]
  fin_cases μ <;> fin_cases ν <;>
    simp only [Fin.sum_univ_four, eta4R, Matrix.diagonal_apply, minkowskiSign,
      Fin.isValue, Fin.reduceEq, ↓reduceIte] <;>
    ring

private lemma deDonderPropagatorNum_involutive (T : Matrix (Fin 4) (Fin 4) ℝ) :
    deDonderPropagatorNum (deDonderPropagatorNum T) = T := by
  ext μ ν
  unfold deDonderPropagatorNum minkowskiTrace4D
  simp only [Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul, eta4R_diag_apply]
  fin_cases μ <;> fin_cases ν <;>
    simp only [Fin.sum_univ_four, eta4R, Matrix.diagonal_apply, minkowskiSign,
      Fin.isValue, Fin.reduceEq, ↓reduceIte] <;>
    ring

private lemma gaugeFixedLichnerowicz4D_inverse_bridge
    (k : Fin 4 → ℝ) (T : Matrix (Fin 4) (Fin 4) ℝ) :
    gaugeFixedLichnerowicz4D k ((2 : ℝ) • deDonderPropagatorNum T) =
      minkowskiNormSq4D k • T ∧
    (minkowskiNormSq4D k ≠ 0 →
      gaugeFixedLichnerowicz4D k
          (((2 : ℝ) / minkowskiNormSq4D k) • deDonderPropagatorNum T) = T) ∧
    minkowskiTensorInner4D T ((2 : ℝ) • deDonderPropagatorNum T) =
      2 * gravitonResidue (1 / 2) T := by
  have hScale :
      ∀ (α : ℝ) (M : Matrix (Fin 4) (Fin 4) ℝ),
        deDonderPropagatorNum (α • M) = α • deDonderPropagatorNum M := by
    intro α M
    ext μ ν
    unfold deDonderPropagatorNum minkowskiTrace4D
    simp only [Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul, eta4R_diag_apply]
    fin_cases μ <;> fin_cases ν <;>
      simp only [Fin.sum_univ_four, eta4R, Matrix.diagonal_apply, minkowskiSign,
        Fin.isValue, Fin.reduceEq, ↓reduceIte] <;>
      ring
  have hInvTwo :
      gaugeFixedLichnerowicz4D k ((2 : ℝ) • deDonderPropagatorNum T) =
        minkowskiNormSq4D k • T := by
    rw [gaugeFixedLichnerowicz4D_eq_traceReversed, hScale, deDonderPropagatorNum_involutive,
      smul_smul]
    have hCoeff : (1 / 2 : ℝ) * minkowskiNormSq4D k * 2 = minkowskiNormSq4D k := by ring
    rw [hCoeff]
  have hInvNonzero :
      minkowskiNormSq4D k ≠ 0 →
        gaugeFixedLichnerowicz4D k
            (((2 : ℝ) / minkowskiNormSq4D k) • deDonderPropagatorNum T) = T := by
    intro hk
    rw [gaugeFixedLichnerowicz4D_eq_traceReversed, hScale, deDonderPropagatorNum_involutive,
      smul_smul]
    have hCoeff : (1 / 2 : ℝ) * minkowskiNormSq4D k * (2 / minkowskiNormSq4D k) = 1 := by
      field_simp [hk]
    rw [hCoeff, one_smul]
  have hInner :
      minkowskiTensorInner4D T ((2 : ℝ) • deDonderPropagatorNum T) =
        2 * gravitonResidue (1 / 2) T := by
    unfold minkowskiTensorInner4D deDonderPropagatorNum gravitonResidue minkowskiTrace4D
    simp only [Matrix.smul_apply, Matrix.sub_apply, smul_eq_mul, Fin.sum_univ_four,
      eta4R, Matrix.diagonal_apply, minkowskiSign,
      Fin.isValue, Fin.reduceEq, ↓reduceIte]
    ring
  exact ⟨hInvTwo, hInvNonzero, hInner⟩

private lemma deDonder_conserved_source_gauge_and_einstein
    (k : Fin 4 → ℝ) (T : Matrix (Fin 4) (Fin 4) ℝ)
    (hCons : ∀ ν : Fin 4, ∑ ρ : Fin 4, (eta4R *ᵥ k) ρ * T ρ ν = 0) :
    (∀ ν : Fin 4, deDonderVector4D k ((2 : ℝ) • deDonderPropagatorNum T) ν = 0) ∧
    deDonderGaugeFix4D k ((2 : ℝ) • deDonderPropagatorNum T) = 0 ∧
    -linearizedEinstein4D k ((2 : ℝ) • deDonderPropagatorNum T) = minkowskiNormSq4D k • T := by
  have hVec : ∀ ν : Fin 4, deDonderVector4D k ((2 : ℝ) • deDonderPropagatorNum T) ν = 0 := by
    intro ν
    have hRaw :
        deDonderVector4D k ((2 : ℝ) • deDonderPropagatorNum T) ν =
          2 * (∑ ρ : Fin 4, (eta4R *ᵥ k) ρ * T ρ ν) := by
      unfold deDonderVector4D deDonderPropagatorNum minkowskiTrace4D
      simp only [Matrix.smul_apply, Matrix.sub_apply, smul_eq_mul, eta4R_mulVec_apply,
        eta4R_diag_apply]
      fin_cases ν <;>
        simp [Fin.sum_univ_four, eta4R, minkowskiSign] <;>
        ring
    rw [hRaw, hCons ν, mul_zero]
  have hGF : deDonderGaugeFix4D k ((2 : ℝ) • deDonderPropagatorNum T) = 0 := by
    ext μ ν
    unfold deDonderGaugeFix4D
    simp only [Matrix.of_apply, Matrix.zero_apply, hVec, mul_zero, add_zero, sub_self,
      Finset.sum_const_zero]
  have hEin :
      -linearizedEinstein4D k ((2 : ℝ) • deDonderPropagatorNum T) = minkowskiNormSq4D k • T := by
    have hTot := (gaugeFixedLichnerowicz4D_inverse_bridge k T).1
    unfold gaugeFixedLichnerowicz4D at hTot
    rw [hGF, add_zero] at hTot
    exact hTot
  exact ⟨hVec, hGF, hEin⟩

private lemma unit_frobenius_basis_normalization_bridge (c : ℝ) (hc : c ^ 2 = 1 / 2) :
    minkowskiTensorInner4D (c • helicityPlusBasis) (c • helicityPlusBasis) = 1 ∧
    minkowskiTensorInner4D (c • helicityPlusBasis)
        ((2 : ℝ) • deDonderPropagatorNum (c • helicityPlusBasis)) = 2 ∧
    minkowskiTensorInner4D (c • helicityCrossBasis) (c • helicityCrossBasis) = 1 ∧
    minkowskiTensorInner4D (c • helicityCrossBasis)
        ((2 : ℝ) • deDonderPropagatorNum (c • helicityCrossBasis)) = 2 ∧
    minkowskiTensorInner4D (c • pureTraceBasis) (c • pureTraceBasis) = 1 ∧
    minkowskiTensorInner4D (c • pureTraceBasis)
        ((2 : ℝ) • deDonderPropagatorNum (c • pureTraceBasis)) = 0 := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · simp [minkowskiTensorInner4D, Fin.sum_univ_four, eta4R, minkowskiSign, helicityPlusBasis]
    nlinarith [hc]
  · simp [minkowskiTensorInner4D, deDonderPropagatorNum, minkowskiTrace4D,
      Fin.sum_univ_four, eta4R, minkowskiSign, helicityPlusBasis]
    nlinarith [hc]
  · simp [minkowskiTensorInner4D, Fin.sum_univ_four, eta4R, minkowskiSign, helicityCrossBasis]
    nlinarith [hc]
  · simp [minkowskiTensorInner4D, deDonderPropagatorNum, minkowskiTrace4D,
      Fin.sum_univ_four, eta4R, minkowskiSign, helicityCrossBasis]
    nlinarith [hc]
  · simp [minkowskiTensorInner4D, Fin.sum_univ_four, eta4R, minkowskiSign, pureTraceBasis]
    nlinarith [hc]
  · simp [minkowskiTensorInner4D, deDonderPropagatorNum, minkowskiTrace4D,
      Fin.sum_univ_four, eta4R, minkowskiSign, pureTraceBasis]
    exact Or.inr (by ring)

/-- Headline Theorem 3: Exact 4D mostly-plus momentum-space linearized Einstein/Lichnerowicz
    operator symmetry, linearized diffeomorphism kernel, linearized Ward/Bianchi identity, and
    exact algebraic de Donder propagator-inversion bridge
    `(-G_lin + G_gf)(2 • P(T)) = k² • T` (with exact de Donder gauge satisfaction and ungauged
    linearized Einstein equation `-G_lin(2 • P(T)) = k² • T` on conserved sources, exact
    contraction `⟨T, 2 • P(T)⟩_η = 2 * gravitonResidue (1 / 2) T`, and exact factor-of-2
    basis-normalization equivalence yielding `R_{+2} = R_{-2} = 2` on unit-Frobenius-norm basis
    modes `c • e_+`, `c • e_×` with `c² = 1 / 2`), together with the exact on-shell null-momentum
    massless spin-2 residue decomposition into two degenerate positive-norm helicities, zero
    massless scalar/trace ghost at `a = 1 / 2`, and the `a ≠ 1 / 2` negative control (`2 - 4 a`)
    separating massless GR (`a = 1 / 2`), the massive Fierz-Pauli `m → 0` vDVZ trace weight
    (`a = 1 / 3`, residue `2 / 3 > 0`), and negative-norm massless scalar/trace ghost regimes
    (`a > 1 / 2`, residue `< 0`). -/
theorem thm_lorentzian_lichnerowicz_spin2_two_helicities_and_zero_trace_ghost :
    (∀ (k ξ : Fin 4 → ℝ),
      linearizedEinstein4D k (linearizedGaugePerturbation4D k ξ) = 0) ∧
    (∀ (k : Fin 4 → ℝ) (h : Matrix (Fin 4) (Fin 4) ℝ),
      hᵀ = h →
      (linearizedEinstein4D k h)ᵀ = linearizedEinstein4D k h ∧
      (∀ ν : Fin 4, ∑ μ : Fin 4, (eta4R *ᵥ k) μ * linearizedEinstein4D k h μ ν = 0) ∧
      (∀ μ : Fin 4, ∑ ν : Fin 4, linearizedEinstein4D k h μ ν * (eta4R *ᵥ k) ν = 0)) ∧
    (∀ (k : Fin 4 → ℝ) (h : Matrix (Fin 4) (Fin 4) ℝ),
      gaugeFixedLichnerowicz4D k h =
        ((1 / 2 : ℝ) * minkowskiNormSq4D k) • deDonderPropagatorNum h) ∧
    (∀ (k : Fin 4 → ℝ) (T : Matrix (Fin 4) (Fin 4) ℝ),
      gaugeFixedLichnerowicz4D k ((2 : ℝ) • deDonderPropagatorNum T) =
        minkowskiNormSq4D k • T ∧
      (minkowskiNormSq4D k ≠ 0 →
        gaugeFixedLichnerowicz4D k
            (((2 : ℝ) / minkowskiNormSq4D k) • deDonderPropagatorNum T) = T) ∧
      minkowskiTensorInner4D T ((2 : ℝ) • deDonderPropagatorNum T) =
        2 * gravitonResidue (1 / 2) T ∧
      ((∀ ν : Fin 4, ∑ ρ : Fin 4, (eta4R *ᵥ k) ρ * T ρ ν = 0) →
        (∀ ν : Fin 4, deDonderVector4D k ((2 : ℝ) • deDonderPropagatorNum T) ν = 0) ∧
        deDonderGaugeFix4D k ((2 : ℝ) • deDonderPropagatorNum T) = 0 ∧
        -linearizedEinstein4D k ((2 : ℝ) • deDonderPropagatorNum T) =
          minkowskiNormSq4D k • T)) ∧
    (∀ (ω : ℝ) (T : Matrix (Fin 4) (Fin 4) ℝ),
      ω ≠ 0 →
      ((∀ ν : Fin 4, ∑ μ : Fin 4, (eta4R *ᵥ nullMomentum4D ω) μ * T μ ν = 0) ↔
        (∀ ν : Fin 4, -(T 0 ν) + T 3 ν = 0))) ∧
    (∀ (T : Matrix (Fin 4) (Fin 4) ℝ),
      Tᵀ = T →
      (∀ ν : Fin 4, -(T 0 ν) + T 3 ν = 0) →
      gravitonResidue (1 / 2) T = (1 / 2 : ℝ) * (T 1 1 - T 2 2) ^ 2 + 2 * (T 1 2) ^ 2 ∧
      0 ≤ gravitonResidue (1 / 2) T ∧
      (gravitonResidue (1 / 2) T = 0 ↔ T 1 1 = T 2 2 ∧ T 1 2 = 0)) ∧
    (∀ c : ℝ, c ^ 2 = 1 / 2 →
      minkowskiTensorInner4D (c • helicityPlusBasis) (c • helicityPlusBasis) = 1 ∧
      minkowskiTensorInner4D (c • helicityPlusBasis)
          ((2 : ℝ) • deDonderPropagatorNum (c • helicityPlusBasis)) = 2 ∧
      minkowskiTensorInner4D (c • helicityCrossBasis) (c • helicityCrossBasis) = 1 ∧
      minkowskiTensorInner4D (c • helicityCrossBasis)
          ((2 : ℝ) • deDonderPropagatorNum (c • helicityCrossBasis)) = 2 ∧
      minkowskiTensorInner4D (c • pureTraceBasis) (c • pureTraceBasis) = 1 ∧
      minkowskiTensorInner4D (c • pureTraceBasis)
          ((2 : ℝ) • deDonderPropagatorNum (c • pureTraceBasis)) = 0) ∧
    ((helicityPlusBasisᵀ = helicityPlusBasis ∧
      (∀ ν : Fin 4, -(helicityPlusBasis 0 ν) + helicityPlusBasis 3 ν = 0) ∧
      gravitonResidue (1 / 2) helicityPlusBasis = 2) ∧
     (helicityCrossBasisᵀ = helicityCrossBasis ∧
      (∀ ν : Fin 4, -(helicityCrossBasis 0 ν) + helicityCrossBasis 3 ν = 0) ∧
      gravitonResidue (1 / 2) helicityCrossBasis = 2) ∧
     (pureTraceBasisᵀ = pureTraceBasis ∧
      (∀ ν : Fin 4, -(pureTraceBasis 0 ν) + pureTraceBasis 3 ν = 0) ∧
      (∀ a : ℝ, gravitonResidue a pureTraceBasis = 2 - 4 * a) ∧
      gravitonResidue (1 / 2) pureTraceBasis = 0 ∧
      (∀ a : ℝ, gravitonResidue a pureTraceBasis = 0 ↔ a = 1 / 2) ∧
      gravitonResidue (1 / 3) pureTraceBasis = 2 / 3 ∧
      (∀ a : ℝ, 1 / 2 < a → gravitonResidue a pureTraceBasis < 0))) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, basis_modes_symmetry_conservation_and_residues⟩
  · intro k ξ
    exact linearizedEinstein4D_gauge_zero k ξ
  · intro k h hSym
    have hWard := linearizedEinstein4D_ward_identities k h hSym
    exact ⟨linearizedEinstein4D_transpose k h hSym, hWard.1, hWard.2⟩
  · intro k h
    exact gaugeFixedLichnerowicz4D_eq_traceReversed k h
  · intro k T
    have hBridge := gaugeFixedLichnerowicz4D_inverse_bridge k T
    exact ⟨hBridge.1, hBridge.2.1, hBridge.2.2,
      fun hCons => deDonder_conserved_source_gauge_and_einstein k T hCons⟩
  · intro ω T hω
    exact nullMomentum4D_conservation_iff ω hω T
  · intro T hSym hCons
    exact gravitonResidue_massless_decomposition T hSym hCons
  · intro c hc
    exact unit_frobenius_basis_normalization_bridge c hc

end InhomogeneousPerfectReggeFaddeevPopovMeasure
end Vibe
end
