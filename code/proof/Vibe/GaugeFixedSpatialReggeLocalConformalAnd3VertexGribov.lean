module

public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Block
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.NonsingularInverse

import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Algebra.BigOperators.Ring.Finset
import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Inv
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Data.Nat.Choose.Sum
import Mathlib.LinearAlgebra.Dimension.Finrank
import Mathlib.LinearAlgebra.Matrix.Block
import Mathlib.LinearAlgebra.Matrix.ToLin
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Gauge-Fixed Full-Spatial Regge Schur Conditioning, Local Star-Averaged Conformal Stabilization, and Three-Vertex Curved Gribov Cascades

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) Abstract interior radial-vs-tangential spectral conditioning, radial kernel invariance, Schur
    determinant factorization, monotonicity, and `O(ε / μ)` / `‖B‖² / (μ - ε)` convergence toward
    `A` for tangential quadratic gauge fixing `H(μ) = H_0 + μ P_τ` on `V_r ⊕ V_τ`
    (`Fin n_r ⊕ Fin n_τ`); in the companion lab this bounds the `m = 3`, `μ_gf = 10⁻¹` match
    against unfixed spectral subspace projection (`0.05%` to `0.52%`, `< 1%`);
(2) Exact `HasDerivAt` on-shell first- and second-variation calculus and orthonormal `ℤ₂` Hadamard
    block-diagonalization on a genuinely cross-seam coupled `ℤ₂`-symmetric 2-star patch
    `H_bare = [[A, C], [C, A]]` (`C = H_12 ≠ 0` on `Fin n ⊕ Fin n`), proving that `Uᵀ H_bare U =
    diag(A + C, A - C)` splits bare `k = 0` and `k ≠ 0` modes, global rank-1 `R²` adds
    `(2 c_R / V_1) g gᵀ` only to `A + C` (`0` on `k ≠ 0`), and local star-averaged `R_star²` adds
    `(2 c_R / V_1) g gᵀ` to both `A + C` and `A - C` while leaving orthogonal TT modes invariant;
(3) Exact `3 + 9 = 12` block Schur determinant factorization, symmetric `3 × 3` Neumann
    graph-Laplacian chain `a I_3 + w L_chain` with exact eigenpairs `(a, (1, 1, 1))`,
    `(a + w, (1, 0, -1))`, `(a + 3 w, (1, -2, 1))`, sequential horizons `0 < s_{G,1} < s_{G,2} <
    s_{G,3}` with exact `1 : 2` gap ratio `(s_{G,3} - s_{G,2}) = 2 (s_{G,2} - s_{G,1})`, Sylvester
    inertia stepping `12 → 11 → 10 → 9` (`H_perp > 0`), and 3D Morse Poincare-Hopf degree `+1`.

Does not prove: A continuum (`a -> 0`) non-perturbative 4D diffeomorphism-invariant quantum gravity
path-integral measure across fluctuating topologies; elimination of the finite-`μ_gf` `16.8%` to
`18.0%` conformal drift across `μ_gf ∈ [10⁻², 10⁻¹]` or the `m = 2` Method 2 difference (`4.85%`
conformal, `68.56%` `|λ_g|` at cutoff `10⁻³`) in Part A; asymptotic (`m -> ∞`) convergence of
finite-Weyl discretization residuals or elimination of finite-curvature gauge-mode lift on extended
`N`-star manifolds; derivation of nonlinear curved-geodesic `S^4` Hessian entries or floating-point
numerics (verified independently in the companion deterministic TypeScript lab); or macroscopic
`N -> ∞` thermodynamic limits and fundamental modular domain restriction on compact gauge orbits.

Headline theorems:
1. `Vibe.GaugeFixedSpatialReggeLocalConformalAnd3VertexGribov.thm_gfsr_tangential_gauge_fixing_conditioning_and_subspace_plateau`
2. `Vibe.GaugeFixedSpatialReggeLocalConformalAnd3VertexGribov.thm_gfsr_two_star_local_r2_k_nonzero_conformal_lift`
3. `Vibe.GaugeFixedSpatialReggeLocalConformalAnd3VertexGribov.thm_gfsr_three_vertex_gribov_cascade_poincare_hopf_degree`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false
set_option linter.unusedVariables true
set_option linter.unusedTactic true

noncomputable section

namespace Vibe
namespace GaugeFixedSpatialReggeLocalConformalAnd3VertexGribov

open scoped BigOperators Matrix

/-! ## Section 1: Tangential Quadratic Gauge Fixing `H(μ) = H₀ + μ P_τ` and Schur Plateau Bounds -/

@[expose] public section

/-- Orthogonal tangential projector `P_τ = diag(0, I_{n_τ})` on the radial-tangential direct sum
    `ℝ^{n_r} ⊕ ℝ^{n_τ}`. -/
def tangentialProjector (n_r n_τ : ℕ) :
    Matrix (Fin n_r ⊕ Fin n_τ) (Fin n_r ⊕ Fin n_τ) ℝ :=
  Matrix.fromBlocks 0 0 0 1

/-- Gauge-fixed symmetric block operator `H(μ) = H₀ + μ P_τ` on `ℝ^{n_r} ⊕ ℝ^{n_τ}` with radial
    block `A`, radial-tangential coupling `B`, and tangential block `D`. -/
def gaugeFixedOperator {n_r n_τ : ℕ}
    (A : Matrix (Fin n_r) (Fin n_r) ℝ)
    (B : Matrix (Fin n_r) (Fin n_τ) ℝ)
    (D : Matrix (Fin n_τ) (Fin n_τ) ℝ)
    (μ : ℝ) : Matrix (Fin n_r ⊕ Fin n_τ) (Fin n_r ⊕ Fin n_τ) ℝ :=
  Matrix.fromBlocks A B Bᵀ D + μ • tangentialProjector n_r n_τ

/-- Exact radial Schur complement `S_r(μ) = A - B (D + μ I)⁻¹ Bᵀ` obtained by eliminating the
    tangential block `D + μ I`. -/
def schurRadialComplement {n_r n_τ : ℕ}
    (A : Matrix (Fin n_r) (Fin n_r) ℝ)
    (B : Matrix (Fin n_r) (Fin n_τ) ℝ)
    (D : Matrix (Fin n_τ) (Fin n_τ) ℝ)
    (μ : ℝ) : Matrix (Fin n_r) (Fin n_r) ℝ :=
  A - B * (D + μ • (1 : Matrix (Fin n_τ) (Fin n_τ) ℝ))⁻¹ * Bᵀ

end

private lemma dotProduct_nonneg_self {n : ℕ} (v : Fin n → ℝ) :
    0 ≤ dotProduct v v := by
  unfold dotProduct
  exact Finset.sum_nonneg fun i _ => mul_self_nonneg (v i)

private lemma dotProduct_pos_self_of_ne_zero {n : ℕ} (v : Fin n → ℝ) (hv : v ≠ 0) :
    0 < dotProduct v v := by
  have hNonneg : 0 ≤ dotProduct v v := dotProduct_nonneg_self v
  have hNe : dotProduct v v ≠ 0 := by
    intro hZero
    apply hv
    ext i
    have hSum : ∑ j : Fin n, v j * v j = 0 := hZero
    have hTerm : v i * v i = 0 :=
      (Finset.sum_eq_zero_iff_of_nonneg fun j _ => mul_self_nonneg (v j)).mp hSum i
        (Finset.mem_univ i)
    exact mul_self_eq_zero.mp hTerm
  exact lt_of_le_of_ne hNonneg hNe.symm

private lemma dotProduct_sq_le {n : ℕ} (u v : Fin n → ℝ) :
    (dotProduct u v) ^ 2 ≤ dotProduct u u * dotProduct v v := by
  have hNonneg : 0 ≤ ∑ i : Fin n, ∑ j : Fin n, (u i * v j - u j * v i) ^ 2 :=
    Finset.sum_nonneg fun _ _ => Finset.sum_nonneg fun _ _ => sq_nonneg _
  have hTerm : ∀ i j : Fin n,
      (u i * v j - u j * v i) ^ 2 =
        (u i * u i) * (v j * v j) - 2 * ((u i * v i) * (u j * v j)) +
        (v i * v i) * (u j * u j) := by
    intro i j
    ring
  have hExpand :
      ∑ i : Fin n, ∑ j : Fin n, (u i * v j - u j * v i) ^ 2 =
        2 * (dotProduct u u * dotProduct v v - (dotProduct u v) ^ 2) := by
    simp_rw [hTerm, Finset.sum_add_distrib, Finset.sum_sub_distrib, ← Finset.mul_sum,
      ← Finset.sum_mul]
    have hDot : ∀ a b : Fin n → ℝ, ∑ i : Fin n, a i * b i = dotProduct a b := fun _ _ => rfl
    simp_rw [hDot]
    ring
  linarith

private lemma dotProduct_sum_elim {m n : ℕ}
    (a₁ b₁ : Fin m → ℝ) (a₂ b₂ : Fin n → ℝ) :
    dotProduct (Sum.elim a₁ a₂) (Sum.elim b₁ b₂) = dotProduct a₁ b₁ + dotProduct a₂ b₂ := by
  simp [dotProduct, Fintype.sum_sum_type]

private lemma isUnit_det_of_mulVec_eq_zero_imp {n : ℕ}
    (M : Matrix (Fin n) (Fin n) ℝ)
    (hInj : ∀ v : Fin n → ℝ, M *ᵥ v = 0 → v = 0) :
    IsUnit M.det := by
  let f : (Fin n → ℝ) →ₗ[ℝ] (Fin n → ℝ) := Matrix.toLin' M
  have hfInj : Function.Injective f := by
    rw [← LinearMap.ker_eq_bot, Submodule.eq_bot_iff]
    intro v hv
    exact hInj v (by simpa [f, Matrix.toLin'_apply] using hv)
  have hfBij : Function.Bijective f :=
    ⟨hfInj, LinearMap.injective_iff_surjective.mp hfInj⟩
  let e : (Fin n → ℝ) ≃ₗ[ℝ] (Fin n → ℝ) := LinearEquiv.ofBijective f hfBij
  let N : Matrix (Fin n) (Fin n) ℝ := LinearMap.toMatrix' e.symm.toLinearMap
  have hMN : M * N = 1 := by
    have hComp : f.comp e.symm.toLinearMap = LinearMap.id :=
      LinearMap.ext fun v => e.apply_symm_apply v
    have hMat := congrArg LinearMap.toMatrix' hComp
    simpa [f, N, LinearMap.toMatrix'_comp, LinearMap.toMatrix'_toLin',
      LinearMap.toMatrix'_id] using hMat
  have hDet : M.det * N.det = 1 := by
    have h := congrArg Matrix.det hMN
    simpa [Matrix.det_mul, Matrix.det_one] using h
  exact isUnit_iff_exists_inv.mpr ⟨N.det, hDet⟩

private lemma symm_inv_of_symm {n : ℕ}
    (M : Matrix (Fin n) (Fin n) ℝ) (hSymm : Mᵀ = M) (hUnit : IsUnit M.det) :
    (M⁻¹)ᵀ = M⁻¹ := by
  have hLeft : M⁻¹ * M = 1 := Matrix.nonsing_inv_mul M hUnit
  have hRight : M * M⁻¹ = 1 := Matrix.mul_nonsing_inv M hUnit
  have hT : M * (M⁻¹)ᵀ = 1 := by
    have h := congrArg Matrix.transpose hLeft
    simpa [Matrix.transpose_mul, Matrix.transpose_one, hSymm] using h
  calc
    (M⁻¹)ᵀ = 1 * (M⁻¹)ᵀ := (Matrix.one_mul _).symm
    _ = (M⁻¹ * M) * (M⁻¹)ᵀ := by rw [hLeft]
    _ = M⁻¹ * (M * (M⁻¹)ᵀ) := Matrix.mul_assoc _ _ _
    _ = M⁻¹ * 1 := by rw [hT]
    _ = M⁻¹ := Matrix.mul_one _

private lemma dotProduct_mulVec_symm {n : ℕ}
    (M : Matrix (Fin n) (Fin n) ℝ) (hSymm : Mᵀ = M) (u v : Fin n → ℝ) :
    dotProduct u (M *ᵥ v) = dotProduct (M *ᵥ u) v := by
  rw [Matrix.dotProduct_mulVec, ← Matrix.mulVec_transpose, hSymm]

private lemma coercive_symmetric_inv_bounds {n : ℕ}
    (M : Matrix (Fin n) (Fin n) ℝ) (hSymm : Mᵀ = M)
    (c : ℝ) (hc : 0 < c)
    (hCoerc : ∀ u : Fin n → ℝ, c * dotProduct u u ≤ dotProduct u (M *ᵥ u)) :
    IsUnit M.det ∧
    (M⁻¹)ᵀ = M⁻¹ ∧
    (∀ w : Fin n → ℝ,
      0 ≤ dotProduct w (M⁻¹ *ᵥ w) ∧
      dotProduct (M⁻¹ *ᵥ w) (M⁻¹ *ᵥ w) ≤ (1 / c ^ 2) * dotProduct w w ∧
      dotProduct w (M⁻¹ *ᵥ w) ≤ (1 / c) * dotProduct w w) := by
  have hInj : ∀ u : Fin n → ℝ, M *ᵥ u = 0 → u = 0 := by
    intro u hu
    by_contra hNe
    have hPos : 0 < dotProduct u u := dotProduct_pos_self_of_ne_zero u hNe
    have hQuadZero : dotProduct u (M *ᵥ u) = 0 := by rw [hu, dotProduct_zero]
    have hGe : c * dotProduct u u ≤ 0 := by linarith [hCoerc u]
    have hMulPos : 0 < c * dotProduct u u := mul_pos hc hPos
    linarith
  have hUnit : IsUnit M.det := isUnit_det_of_mulVec_eq_zero_imp M hInj
  have hInvSymm : (M⁻¹)ᵀ = M⁻¹ := symm_inv_of_symm M hSymm hUnit
  have hMulInv : M * M⁻¹ = 1 := Matrix.mul_nonsing_inv M hUnit
  refine ⟨hUnit, hInvSymm, ?_⟩
  intro w
  set u : Fin n → ℝ := M⁻¹ *ᵥ w
  have hMu : M *ᵥ u = w := by
    simp only [u, Matrix.mulVec_mulVec, hMulInv, Matrix.one_mulVec]
  have hQuadEq : dotProduct w u = dotProduct u (M *ᵥ u) := by
    rw [← hMu, dotProduct_comm]
  have hNonneg : 0 ≤ dotProduct w u := by
    rw [hQuadEq]
    have hSelf : 0 ≤ dotProduct u u := dotProduct_nonneg_self u
    nlinarith [hCoerc u]
  have hCS : (dotProduct u w) ^ 2 ≤ dotProduct u u * dotProduct w w := dotProduct_sq_le u w
  have hQuadCS : (dotProduct w u) ^ 2 ≤ dotProduct u u * dotProduct w w := by
    simpa [dotProduct_comm] using hCS
  have hNormBound : dotProduct u u ≤ (1 / c ^ 2) * dotProduct w w := by
    by_cases hu0 : u = 0
    · rw [hu0, dotProduct_zero]
      exact mul_nonneg (by positivity) (dotProduct_nonneg_self w)
    · have hUPos : 0 < dotProduct u u := dotProduct_pos_self_of_ne_zero u hu0
      have hQuadGe : c * dotProduct u u ≤ dotProduct w u := by
        rw [hQuadEq]
        exact hCoerc u
      have hSqLe : (c * dotProduct u u) ^ 2 ≤ dotProduct u u * dotProduct w w := by
        have hLeftPos : 0 ≤ c * dotProduct u u := mul_nonneg hc.le hUPos.le
        nlinarith
      have hDiv : c ^ 2 * dotProduct u u ≤ dotProduct w w := by
        nlinarith
      have hc2Pos : 0 < c ^ 2 := sq_pos_of_pos hc
      rw [one_div, inv_mul_eq_div, le_div_iff₀ hc2Pos]
      linarith
  have hQuadUpper : dotProduct w u ≤ (1 / c) * dotProduct w w := by
    by_cases hu0 : u = 0
    · rw [hu0, dotProduct_zero]
      exact mul_nonneg (by positivity) (dotProduct_nonneg_self w)
    · have hUPos : 0 < dotProduct u u := dotProduct_pos_self_of_ne_zero u hu0
      have hQuadPos : 0 < dotProduct w u := by
        rw [hQuadEq]
        have hMulPos : 0 < c * dotProduct u u := mul_pos hc hUPos
        linarith [hCoerc u]
      have hGe : c * dotProduct u u ≤ dotProduct w u := by
        rw [hQuadEq]
        exact hCoerc u
      have hMul : c * (dotProduct w u) ^ 2 ≤ dotProduct w u * dotProduct w w := by
        have hWNonneg : 0 ≤ dotProduct w w := dotProduct_nonneg_self w
        nlinarith
      have hLin : c * dotProduct w u ≤ dotProduct w w := by
        nlinarith
      rw [one_div, inv_mul_eq_div, le_div_iff₀ hc]
      linarith
  exact ⟨hNonneg, hNormBound, hQuadUpper⟩

private lemma schur_complement_det_general {n_r n_τ : ℕ}
    (A : Matrix (Fin n_r) (Fin n_r) ℝ)
    (B : Matrix (Fin n_r) (Fin n_τ) ℝ)
    (C : Matrix (Fin n_τ) (Fin n_r) ℝ)
    (D : Matrix (Fin n_τ) (Fin n_τ) ℝ)
    (hUnit : IsUnit D.det) :
    (Matrix.fromBlocks A B C D).det = D.det * (A - B * D⁻¹ * C).det := by
  set S : Matrix (Fin n_r) (Fin n_r) ℝ := A - B * D⁻¹ * C
  have hInvRight : D⁻¹ * D = 1 := Matrix.nonsing_inv_mul D hUnit
  have hInvLeft : D * D⁻¹ = 1 := Matrix.mul_nonsing_inv D hUnit
  have hFactor :
      Matrix.fromBlocks A B C D =
        Matrix.fromBlocks (1 : Matrix (Fin n_r) (Fin n_r) ℝ) (B * D⁻¹) 0 1 *
        Matrix.fromBlocks S 0 0 D *
        Matrix.fromBlocks 1 0 (D⁻¹ * C) 1 := by
    rw [Matrix.fromBlocks_multiply, Matrix.fromBlocks_multiply]
    simp only [Matrix.one_mul, Matrix.mul_one, Matrix.zero_mul, Matrix.mul_zero,
      add_zero, zero_add]
    congr 1
    · calc
        A = (A - B * D⁻¹ * C) + B * D⁻¹ * C := by abel
        _ = S + B * D⁻¹ * C := rfl
        _ = S + B * (D⁻¹ * D) * D⁻¹ * C := by rw [hInvRight, Matrix.mul_one]
        _ = S + B * D⁻¹ * D * (D⁻¹ * C) := by simp only [Matrix.mul_assoc]
    · rw [Matrix.mul_assoc, hInvRight, Matrix.mul_one]
    · rw [← Matrix.mul_assoc, hInvLeft, Matrix.one_mul]
  rw [hFactor, Matrix.det_mul, Matrix.det_mul,
    Matrix.det_fromBlocks_zero₂₁, Matrix.det_fromBlocks_zero₂₁, Matrix.det_fromBlocks_zero₁₂]
  simp only [Matrix.det_one, one_mul, mul_one]
  ring

private lemma gaugeFixedOperator_fromBlocks {n_r n_τ : ℕ}
    (A : Matrix (Fin n_r) (Fin n_r) ℝ)
    (B : Matrix (Fin n_r) (Fin n_τ) ℝ)
    (D : Matrix (Fin n_τ) (Fin n_τ) ℝ)
    (μ : ℝ) :
    gaugeFixedOperator A B D μ = Matrix.fromBlocks A B Bᵀ (D + μ • 1) := by
  unfold gaugeFixedOperator tangentialProjector
  rw [Matrix.fromBlocks_smul, Matrix.fromBlocks_add]
  simp

private lemma tangentialProjector_props (n_r n_τ : ℕ) :
    (tangentialProjector n_r n_τ)ᵀ = tangentialProjector n_r n_τ ∧
    tangentialProjector n_r n_τ * tangentialProjector n_r n_τ = tangentialProjector n_r n_τ := by
  unfold tangentialProjector
  constructor
  · rw [Matrix.fromBlocks_transpose]
    simp
  · rw [Matrix.fromBlocks_multiply]
    simp

private lemma resolvent_monotone_drift_bound {n_τ : ℕ}
    (D : Matrix (Fin n_τ) (Fin n_τ) ℝ) (hDSymm : Dᵀ = D)
    (ε μ₁ μ₂ : ℝ) (hμ₁ : ε < μ₁) (hμ₁₂ : μ₁ ≤ μ₂)
    (hDBound : ∀ v : Fin n_τ → ℝ, |dotProduct v (D *ᵥ v)| ≤ ε * dotProduct v v) :
    ∀ w : Fin n_τ → ℝ,
      0 ≤ dotProduct w ((D + μ₁ • (1 : Matrix (Fin n_τ) (Fin n_τ) ℝ))⁻¹ *ᵥ w) -
          dotProduct w ((D + μ₂ • (1 : Matrix (Fin n_τ) (Fin n_τ) ℝ))⁻¹ *ᵥ w) ∧
      dotProduct w ((D + μ₁ • (1 : Matrix (Fin n_τ) (Fin n_τ) ℝ))⁻¹ *ᵥ w) -
          dotProduct w ((D + μ₂ • (1 : Matrix (Fin n_τ) (Fin n_τ) ℝ))⁻¹ *ᵥ w) ≤
        ((μ₂ - μ₁) / ((μ₁ - ε) * (μ₂ - ε))) * dotProduct w w := by
  set M₁ : Matrix (Fin n_τ) (Fin n_τ) ℝ := D + μ₁ • 1
  set M₂ : Matrix (Fin n_τ) (Fin n_τ) ℝ := D + μ₂ • 1
  have hM₁Symm : M₁ᵀ = M₁ := by
    simp [M₁, Matrix.transpose_add, Matrix.transpose_smul, Matrix.transpose_one, hDSymm]
  have hM₂Symm : M₂ᵀ = M₂ := by
    simp [M₂, Matrix.transpose_add, Matrix.transpose_smul, Matrix.transpose_one, hDSymm]
  have hCoerc1 : ∀ u : Fin n_τ → ℝ, (μ₁ - ε) * dotProduct u u ≤ dotProduct u (M₁ *ᵥ u) := by
    intro u
    have hAbs := (abs_le.mp (hDBound u)).1
    have hQuad : dotProduct u (M₁ *ᵥ u) = dotProduct u (D *ᵥ u) + μ₁ * dotProduct u u := by
      simp [M₁, Matrix.add_mulVec, Matrix.smul_mulVec, Matrix.one_mulVec, dotProduct_add,
        dotProduct_smul, smul_eq_mul]
    linarith
  have hCoerc2 : ∀ u : Fin n_τ → ℝ, (μ₂ - ε) * dotProduct u u ≤ dotProduct u (M₂ *ᵥ u) := by
    intro u
    have hAbs := (abs_le.mp (hDBound u)).1
    have hQuad : dotProduct u (M₂ *ᵥ u) = dotProduct u (D *ᵥ u) + μ₂ * dotProduct u u := by
      simp [M₂, Matrix.add_mulVec, Matrix.smul_mulVec, Matrix.one_mulVec, dotProduct_add,
        dotProduct_smul, smul_eq_mul]
    linarith
  have hInv1 := coercive_symmetric_inv_bounds M₁ hM₁Symm (μ₁ - ε) (by linarith) hCoerc1
  have hInv2 := coercive_symmetric_inv_bounds M₂ hM₂Symm (μ₂ - ε) (by linarith) hCoerc2
  have hM₁MulInv : M₁ * M₁⁻¹ = 1 := Matrix.mul_nonsing_inv M₁ hInv1.1
  have hM₁InvMul : M₁⁻¹ * M₁ = 1 := Matrix.nonsing_inv_mul M₁ hInv1.1
  have hM₂MulInv : M₂ * M₂⁻¹ = 1 := Matrix.mul_nonsing_inv M₂ hInv2.1
  intro w
  set u₁ : Fin n_τ → ℝ := M₁⁻¹ *ᵥ w
  set u₂ : Fin n_τ → ℝ := M₂⁻¹ *ᵥ w
  have hRel : u₁ = u₂ + (μ₂ - μ₁) • (M₁⁻¹ *ᵥ u₂) := by
    have hM₂Eq : M₂ = M₁ + (μ₂ - μ₁) • (1 : Matrix (Fin n_τ) (Fin n_τ) ℝ) := by
      ext i j
      simp [M₁, M₂]
      ring
    have hM1u2 : M₁ *ᵥ (M₁⁻¹ *ᵥ u₂) = u₂ := by
      rw [Matrix.mulVec_mulVec, hM₁MulInv, Matrix.one_mulVec]
    have hLeft : M₁ *ᵥ (u₂ + (μ₂ - μ₁) • (M₁⁻¹ *ᵥ u₂)) = w := by
      rw [Matrix.mulVec_add, Matrix.mulVec_smul, hM1u2]
      calc
        M₁ *ᵥ u₂ + (μ₂ - μ₁) • u₂
            = (M₁ + (μ₂ - μ₁) • (1 : Matrix (Fin n_τ) (Fin n_τ) ℝ)) *ᵥ u₂ := by
              simp [Matrix.add_mulVec, Matrix.smul_mulVec, Matrix.one_mulVec]
        _ = M₂ *ᵥ u₂ := by rw [← hM₂Eq]
        _ = w := by simp [u₂, Matrix.mulVec_mulVec, hM₂MulInv, Matrix.one_mulVec]
    calc
      u₁ = M₁⁻¹ *ᵥ w := rfl
      _ = M₁⁻¹ *ᵥ (M₁ *ᵥ (u₂ + (μ₂ - μ₁) • (M₁⁻¹ *ᵥ u₂))) := by rw [hLeft]
      _ = u₂ + (μ₂ - μ₁) • (M₁⁻¹ *ᵥ u₂) := by
        simp [Matrix.mulVec_mulVec, hM₁InvMul, Matrix.one_mulVec]
  have hDiffEq :
      dotProduct w u₁ - dotProduct w u₂ = (μ₂ - μ₁) * dotProduct u₁ u₂ := by
    have hSub : dotProduct w u₁ - dotProduct w u₂ = dotProduct w (u₁ - u₂) := by
      rw [dotProduct_sub]
    have hUsub : u₁ - u₂ = (μ₂ - μ₁) • (M₁⁻¹ *ᵥ u₂) := by
      rw [hRel]
      simp
    rw [hSub, hUsub, dotProduct_smul, smul_eq_mul, dotProduct_mulVec_symm M₁⁻¹ hInv1.2.1 w u₂]
  have hU12Nonneg : 0 ≤ dotProduct u₁ u₂ := by
    rw [hRel, add_dotProduct, smul_dotProduct, smul_eq_mul]
    have hSelf : 0 ≤ dotProduct u₂ u₂ := dotProduct_nonneg_self u₂
    have hInvQuad : 0 ≤ dotProduct (M₁⁻¹ *ᵥ u₂) u₂ := by
      rw [dotProduct_comm]
      exact (hInv1.2.2 u₂).1
    have hGap : 0 ≤ μ₂ - μ₁ := by linarith
    nlinarith
  have hDiffNonneg : 0 ≤ dotProduct w u₁ - dotProduct w u₂ := by
    rw [hDiffEq]
    exact mul_nonneg (by linarith) hU12Nonneg
  have hU12Upper : dotProduct u₁ u₂ ≤ (1 / ((μ₁ - ε) * (μ₂ - ε))) * dotProduct w w := by
    have hCS : (dotProduct u₁ u₂) ^ 2 ≤ dotProduct u₁ u₁ * dotProduct u₂ u₂ := dotProduct_sq_le u₁ u₂
    have hN1 : dotProduct u₁ u₁ ≤ (1 / (μ₁ - ε) ^ 2) * dotProduct w w := (hInv1.2.2 w).2.1
    have hN2 : dotProduct u₂ u₂ ≤ (1 / (μ₂ - ε) ^ 2) * dotProduct w w := (hInv2.2.2 w).2.1
    have hD1Pos : 0 < μ₁ - ε := by linarith
    have hD2Pos : 0 < μ₂ - ε := by linarith
    have hWNonneg : 0 ≤ dotProduct w w := dotProduct_nonneg_self w
    have hProd :
        dotProduct u₁ u₁ * dotProduct u₂ u₂ ≤
          ((1 / ((μ₁ - ε) * (μ₂ - ε))) * dotProduct w w) ^ 2 := by
      have hN1Nonneg : 0 ≤ dotProduct u₁ u₁ := dotProduct_nonneg_self u₁
      have hN2Nonneg : 0 ≤ dotProduct u₂ u₂ := dotProduct_nonneg_self u₂
      have hStep :
          dotProduct u₁ u₁ * dotProduct u₂ u₂ ≤
            ((1 / (μ₁ - ε) ^ 2) * dotProduct w w) * ((1 / (μ₂ - ε) ^ 2) * dotProduct w w) :=
        mul_le_mul hN1 hN2 hN2Nonneg (mul_nonneg (by positivity) hWNonneg)
      have hEq :
          ((1 / (μ₁ - ε) ^ 2) * dotProduct w w) * ((1 / (μ₂ - ε) ^ 2) * dotProduct w w) =
            ((1 / ((μ₁ - ε) * (μ₂ - ε))) * dotProduct w w) ^ 2 := by
        field_simp [hD1Pos.ne', hD2Pos.ne']
      linarith
    have hSqBound :
        (dotProduct u₁ u₂) ^ 2 ≤ ((1 / ((μ₁ - ε) * (μ₂ - ε))) * dotProduct w w) ^ 2 :=
      le_trans hCS hProd
    have hRhsNonneg : 0 ≤ (1 / ((μ₁ - ε) * (μ₂ - ε))) * dotProduct w w := by positivity
    nlinarith
  have hDiffUpper :
      dotProduct w u₁ - dotProduct w u₂ ≤
        ((μ₂ - μ₁) / ((μ₁ - ε) * (μ₂ - ε))) * dotProduct w w := by
    rw [hDiffEq]
    have hGap : 0 ≤ μ₂ - μ₁ := by linarith
    have hMul := mul_le_mul_of_nonneg_left hU12Upper hGap
    have hEq :
        (μ₂ - μ₁) * ((1 / ((μ₁ - ε) * (μ₂ - ε))) * dotProduct w w) =
          ((μ₂ - μ₁) / ((μ₁ - ε) * (μ₂ - ε))) * dotProduct w w := by
      ring
    linarith
  exact ⟨hDiffNonneg, hDiffUpper⟩

private lemma scalar_resolvent_relative_error
    (ε μ lam : ℝ) (hε : 0 ≤ ε) (hμ : ε < μ) (hLam : |lam| ≤ ε) :
    0 < μ + lam ∧
    |1 / (μ + lam) - 1 / μ| ≤ ε / (μ * (μ - ε)) ∧
    |(1 / (μ + lam) - 1 / μ) / (1 / μ)| ≤ ε / (μ - ε) := by
  have hμPos : 0 < μ := by linarith
  have hLamBounds : -ε ≤ lam ∧ lam ≤ ε := abs_le.mp hLam
  have hDenPos : 0 < μ + lam := by linarith
  have hDenGe : μ - ε ≤ μ + lam := by linarith
  have hDiffEq : 1 / (μ + lam) - 1 / μ = -lam / (μ * (μ + lam)) := by
    field_simp [hDenPos.ne', hμPos.ne']
    ring
  have hAbsDiff : |1 / (μ + lam) - 1 / μ| ≤ ε / (μ * (μ - ε)) := by
    rw [hDiffEq, abs_div, abs_neg, abs_of_pos (mul_pos hμPos hDenPos)]
    have hDenProdGe : μ * (μ - ε) ≤ μ * (μ + lam) :=
      mul_le_mul_of_nonneg_left hDenGe hμPos.le
    have hDenProdPos : 0 < μ * (μ - ε) := mul_pos hμPos (by linarith)
    calc
      |lam| / (μ * (μ + lam)) ≤ ε / (μ * (μ + lam)) :=
        div_le_div_of_nonneg_right hLam (mul_pos hμPos hDenPos).le
      _ ≤ ε / (μ * (μ - ε)) :=
        div_le_div_of_nonneg_left hε hDenProdPos hDenProdGe
  have hRelEq : (1 / (μ + lam) - 1 / μ) / (1 / μ) = -lam / (μ + lam) := by
    field_simp [hDenPos.ne', hμPos.ne']
    ring
  have hAbsRel : |(1 / (μ + lam) - 1 / μ) / (1 / μ)| ≤ ε / (μ - ε) := by
    rw [hRelEq, abs_div, abs_neg, abs_of_pos hDenPos]
    calc
      |lam| / (μ + lam) ≤ ε / (μ + lam) := div_le_div_of_nonneg_right hLam hDenPos.le
      _ ≤ ε / (μ - ε) := div_le_div_of_nonneg_left hε (by linarith) hDenGe
  exact ⟨hDenPos, hAbsDiff, hAbsRel⟩

private lemma gaugeFixed_plateau_witness :
    let ε : ℝ := 1 / 1000
    let μ₁ : ℝ := 1 / 100
    let μ₂ : ℝ := 1 / 10
    let c_r : ℝ := 268 / 100
    let β : ℝ := 1 / 50
    let A : Matrix (Fin 1) (Fin 1) ℝ := !![c_r]
    let B : Matrix (Fin 1) (Fin 1) ℝ := !![β]
    let D : Matrix (Fin 1) (Fin 1) ℝ := !![ε]
    0 < μ₁ - ε ∧
    0 < μ₂ - ε ∧
    (β ^ 2 / (μ₂ - ε)) / c_r < 1 / 200 ∧
    (0 : ℝ) < (schurRadialComplement A B D μ₂) 0 0 ∧
    |((A 0 0 - (schurRadialComplement A B D μ₂) 0 0) / A 0 0)| < 1 / 200 := by
  dsimp only
  have hDInv :
      ((!![(1 / 1000 : ℝ)] : Matrix (Fin 1) (Fin 1) ℝ) +
        (1 / 10 : ℝ) • (1 : Matrix (Fin 1) (Fin 1) ℝ))⁻¹ =
        !![(1000 / 101 : ℝ)] := by
    have hMat :
        ((!![(1 / 1000 : ℝ)] : Matrix (Fin 1) (Fin 1) ℝ) +
          (1 / 10 : ℝ) • (1 : Matrix (Fin 1) (Fin 1) ℝ)) = !![(101 / 1000 : ℝ)] := by
      ext i j; fin_cases i; fin_cases j; norm_num
    rw [hMat]
    have hUnit : IsUnit (!![(101 / 1000 : ℝ)] : Matrix (Fin 1) (Fin 1) ℝ).det := by
      rw [Matrix.det_fin_one]
      exact isUnit_iff_ne_zero.mpr (by norm_num)
    have hProd :
        (!![(101 / 1000 : ℝ)] : Matrix (Fin 1) (Fin 1) ℝ) * !![(1000 / 101 : ℝ)] = 1 := by
      ext i j; fin_cases i; fin_cases j; norm_num [Matrix.mul_apply]
    calc
      (!![(101 / 1000 : ℝ)] : Matrix (Fin 1) (Fin 1) ℝ)⁻¹
          = (!![(101 / 1000 : ℝ)] : Matrix (Fin 1) (Fin 1) ℝ)⁻¹ * 1 := (Matrix.mul_one _).symm
      _ = (!![(101 / 1000 : ℝ)] : Matrix (Fin 1) (Fin 1) ℝ)⁻¹ *
            ((!![(101 / 1000 : ℝ)] : Matrix (Fin 1) (Fin 1) ℝ) * !![(1000 / 101 : ℝ)]) := by
          rw [hProd]
      _ = ((!![(101 / 1000 : ℝ)] : Matrix (Fin 1) (Fin 1) ℝ)⁻¹ *
            !![(101 / 1000 : ℝ)]) * !![(1000 / 101 : ℝ)] := (Matrix.mul_assoc _ _ _).symm
      _ = 1 * !![(1000 / 101 : ℝ)] := by rw [Matrix.nonsing_inv_mul _ hUnit]
      _ = !![(1000 / 101 : ℝ)] := Matrix.one_mul _
  have hSchur00 :
      (schurRadialComplement (!![(268 / 100 : ℝ)]) (!![(1 / 50 : ℝ)]) (!![(1 / 1000 : ℝ)])
        (1 / 10)) 0 0 = 268 / 100 - (1 / 50) ^ 2 * (1000 / 101) := by
    unfold schurRadialComplement
    rw [hDInv]
    simp only [Matrix.sub_apply, Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_one,
      Matrix.of_apply, Matrix.cons_val_zero]
    norm_num
  refine ⟨by norm_num, by norm_num, by norm_num, ?_, ?_⟩
  · rw [hSchur00]
    norm_num
  · rw [hSchur00]
    norm_num

/-- **Headline Theorem 1 (Tangential Quadratic Gauge Fixing Conditioning and Schur Plateau Bound):**
    For any symmetric block operator `H(μ) = H_0 + μ P_τ` on `ℝ^{n_r} ⊕ ℝ^{n_τ}` with coercive
    radial block `A ≥ c_r I` (`c_r > 0`) and near-zero tangential block `|v_τᵀ D v_τ| ≤ ε ‖v_τ‖²`,
    proves: (i) `P_τ` is a symmetric orthogonal projector and `H(μ)` is symmetric; (ii) exact
    invariance of radial vectors and radial quadratic forms on `ker(P_τ)`; (iii) strict tangential
    conditioning lift `μ - ε ≤ v_τᵀ (D + μ I) v_τ / ‖v_τ‖² ≤ μ + ε` and exact tangential eigenvalue
    shift `λ_τ ↦ λ_τ + μ ≥ μ - ε > 0` for `μ > ε`; (iv) invertibility of `D + μ I`, exact block
    Schur determinant factorization `det H(μ) = det(D + μ I) * det S_r(μ)`, and exact resolvent
    upper bound `wᵀ (D + μ I)⁻¹ w ≤ ‖w‖² / (μ - ε)`; (v) exact uncoupled radial Schur invariance
    (`B = 0 ⇒ S_r(μ) = A`), general coupled Schur deviation bound `0 ≤ v_rᵀ (A - S_r(μ)) v_r ≤
    (‖B‖² / (μ - ε)) ‖v_r‖²` preserving strict radial positivity whenever `‖B‖² < c_r (μ - ε)`,
    exact monotone plateau drift bound across `ε < μ_1 ≤ μ_2`, exact `O(ε / μ)` relative spectral
    resolvent perturbation `|(μ + λ_τ)⁻¹ - μ⁻¹| / μ⁻¹ ≤ ε / (μ - ε)`, and a concrete rational
    scalar witness (`c_r = 2.68`, `ε = 10⁻³`, `μ = 10⁻¹`, `β = 1/50`) with `< 0.5%` relative Schur
    deviation toward `A`. Note: this theorem proves the abstract interior block-Schur conditioning
    and `O(‖B‖² / (μ - ε))` convergence toward `A`; in the companion curved-patch lab at `m = 3`,
    `μ_gf = 10⁻¹` matches Method 2 unfixed subspace projection within `0.05%` to `0.52%` (`< 1%`),
    while `conf` exhibits `16.80%` to `18.05%` drift across `μ_gf ∈ [10⁻², 10⁻¹]` and `m = 2`
    Method 2 (`cut = 10⁻³`) differs by `4.85%` (`conf`) and `68.56%` (`|λ_g|`). -/
public theorem thm_gfsr_tangential_gauge_fixing_conditioning_and_subspace_plateau :
    (∀ (n_r n_τ : ℕ),
      (tangentialProjector n_r n_τ)ᵀ = tangentialProjector n_r n_τ ∧
      tangentialProjector n_r n_τ * tangentialProjector n_r n_τ = tangentialProjector n_r n_τ) ∧
    (∀ {n_r n_τ : ℕ}
      (A : Matrix (Fin n_r) (Fin n_r) ℝ) (B : Matrix (Fin n_r) (Fin n_τ) ℝ)
      (D : Matrix (Fin n_τ) (Fin n_τ) ℝ)
      (c_r ε μ : ℝ),
      Aᵀ = A → Dᵀ = D →
      0 < c_r → 0 ≤ ε → ε < μ →
      (∀ v_r : Fin n_r → ℝ, c_r * dotProduct v_r v_r ≤ dotProduct v_r (A *ᵥ v_r)) →
      (∀ v_τ : Fin n_τ → ℝ, |dotProduct v_τ (D *ᵥ v_τ)| ≤ ε * dotProduct v_τ v_τ) →
      (gaugeFixedOperator A B D μ = Matrix.fromBlocks A B Bᵀ (D + μ • 1) ∧
        (gaugeFixedOperator A B D μ)ᵀ = gaugeFixedOperator A B D μ) ∧
      (∀ v_r : Fin n_r → ℝ,
        tangentialProjector n_r n_τ *ᵥ Sum.elim v_r 0 = 0 ∧
        gaugeFixedOperator A B D μ *ᵥ Sum.elim v_r 0 =
          gaugeFixedOperator A B D 0 *ᵥ Sum.elim v_r 0 ∧
        dotProduct (Sum.elim v_r 0) (gaugeFixedOperator A B D μ *ᵥ Sum.elim v_r 0) =
          dotProduct v_r (A *ᵥ v_r) ∧
        c_r * dotProduct v_r v_r ≤
          dotProduct (Sum.elim v_r 0) (gaugeFixedOperator A B D μ *ᵥ Sum.elim v_r 0)) ∧
      (∀ v_τ : Fin n_τ → ℝ,
        (μ - ε) * dotProduct v_τ v_τ ≤
          dotProduct (Sum.elim 0 v_τ) (gaugeFixedOperator A B D μ *ᵥ Sum.elim 0 v_τ) ∧
        dotProduct (Sum.elim 0 v_τ) (gaugeFixedOperator A B D μ *ᵥ Sum.elim 0 v_τ) ≤
          (μ + ε) * dotProduct v_τ v_τ) ∧
      (∀ (v_τ : Fin n_τ → ℝ) (lam : ℝ),
        v_τ ≠ 0 → D *ᵥ v_τ = lam • v_τ →
        (D + μ • (1 : Matrix (Fin n_τ) (Fin n_τ) ℝ)) *ᵥ v_τ = (lam + μ) • v_τ ∧
        0 < μ - ε ∧ μ - ε ≤ lam + μ ∧ lam + μ ≤ μ + ε) ∧
      (IsUnit (D + μ • (1 : Matrix (Fin n_τ) (Fin n_τ) ℝ)).det ∧
        (gaugeFixedOperator A B D μ).det =
          (D + μ • (1 : Matrix (Fin n_τ) (Fin n_τ) ℝ)).det *
            (schurRadialComplement A B D μ).det ∧
        ∀ w : Fin n_τ → ℝ,
          0 ≤ dotProduct w ((D + μ • (1 : Matrix (Fin n_τ) (Fin n_τ) ℝ))⁻¹ *ᵥ w) ∧
          dotProduct w ((D + μ • (1 : Matrix (Fin n_τ) (Fin n_τ) ℝ))⁻¹ *ᵥ w) ≤
            (1 / (μ - ε)) * dotProduct w w) ∧
      schurRadialComplement A 0 D μ = A ∧
      (∀ β : ℝ, 0 ≤ β →
        (∀ v_r : Fin n_r → ℝ, dotProduct (Bᵀ *ᵥ v_r) (Bᵀ *ᵥ v_r) ≤ β ^ 2 * dotProduct v_r v_r) →
        ∀ v_r : Fin n_r → ℝ,
          0 ≤ dotProduct v_r (A *ᵥ v_r) - dotProduct v_r (schurRadialComplement A B D μ *ᵥ v_r) ∧
          dotProduct v_r (A *ᵥ v_r) - dotProduct v_r (schurRadialComplement A B D μ *ᵥ v_r) ≤
            (β ^ 2 / (μ - ε)) * dotProduct v_r v_r ∧
          (β ^ 2 < c_r * (μ - ε) → v_r ≠ 0 →
            0 < dotProduct v_r (schurRadialComplement A B D μ *ᵥ v_r)))) ∧
    (∀ {n_r n_τ : ℕ}
      (A : Matrix (Fin n_r) (Fin n_r) ℝ) (B : Matrix (Fin n_r) (Fin n_τ) ℝ)
      (D : Matrix (Fin n_τ) (Fin n_τ) ℝ)
      (ε μ₁ μ₂ β : ℝ),
      Dᵀ = D → 0 ≤ ε → ε < μ₁ → μ₁ ≤ μ₂ → 0 ≤ β →
      (∀ v_τ : Fin n_τ → ℝ, |dotProduct v_τ (D *ᵥ v_τ)| ≤ ε * dotProduct v_τ v_τ) →
      (∀ v_r : Fin n_r → ℝ, dotProduct (Bᵀ *ᵥ v_r) (Bᵀ *ᵥ v_r) ≤ β ^ 2 * dotProduct v_r v_r) →
      ∀ v_r : Fin n_r → ℝ,
        0 ≤ dotProduct v_r (schurRadialComplement A B D μ₂ *ᵥ v_r) -
            dotProduct v_r (schurRadialComplement A B D μ₁ *ᵥ v_r) ∧
        dotProduct v_r (schurRadialComplement A B D μ₂ *ᵥ v_r) -
            dotProduct v_r (schurRadialComplement A B D μ₁ *ᵥ v_r) ≤
          ((μ₂ - μ₁) * β ^ 2 / ((μ₁ - ε) * (μ₂ - ε))) * dotProduct v_r v_r) ∧
    (∀ (ε μ lam : ℝ), 0 ≤ ε → ε < μ → |lam| ≤ ε →
      0 < μ + lam ∧
      |1 / (μ + lam) - 1 / μ| ≤ ε / (μ * (μ - ε)) ∧
      |(1 / (μ + lam) - 1 / μ) / (1 / μ)| ≤ ε / (μ - ε)) ∧
    (let ε : ℝ := 1 / 1000
     let μ₁ : ℝ := 1 / 100
     let μ₂ : ℝ := 1 / 10
     let c_r : ℝ := 268 / 100
     let β : ℝ := 1 / 50
     let A : Matrix (Fin 1) (Fin 1) ℝ := !![c_r]
     let B : Matrix (Fin 1) (Fin 1) ℝ := !![β]
     let D : Matrix (Fin 1) (Fin 1) ℝ := !![ε]
     0 < μ₁ - ε ∧
     0 < μ₂ - ε ∧
     (β ^ 2 / (μ₂ - ε)) / c_r < 1 / 200 ∧
     (0 : ℝ) < (schurRadialComplement A B D μ₂) 0 0 ∧
     |((A 0 0 - (schurRadialComplement A B D μ₂) 0 0) / A 0 0)| < 1 / 200) := by
  refine ⟨tangentialProjector_props, ?_, ?_, scalar_resolvent_relative_error,
    gaugeFixed_plateau_witness⟩
  · intro n_r n_τ A B D c_r ε μ hASymm hDSymm hcR hε hμ hACoerc hDBound
    have hBlocks : gaugeFixedOperator A B D μ = Matrix.fromBlocks A B Bᵀ (D + μ • 1) :=
      gaugeFixedOperator_fromBlocks A B D μ
    have hMSymm : (D + μ • (1 : Matrix (Fin n_τ) (Fin n_τ) ℝ))ᵀ = D + μ • 1 := by
      simp [Matrix.transpose_add, Matrix.transpose_smul, Matrix.transpose_one, hDSymm]
    have hHSymm : (gaugeFixedOperator A B D μ)ᵀ = gaugeFixedOperator A B D μ := by
      rw [hBlocks, Matrix.fromBlocks_transpose, hASymm, Matrix.transpose_transpose, hMSymm]
    have hMCoerc :
        ∀ u : Fin n_τ → ℝ,
          (μ - ε) * dotProduct u u ≤
            dotProduct u ((D + μ • (1 : Matrix (Fin n_τ) (Fin n_τ) ℝ)) *ᵥ u) := by
      intro u
      have hLow := (abs_le.mp (hDBound u)).1
      have hQuad :
          dotProduct u ((D + μ • (1 : Matrix (Fin n_τ) (Fin n_τ) ℝ)) *ᵥ u) =
            dotProduct u (D *ᵥ u) + μ * dotProduct u u := by
        simp [Matrix.add_mulVec, Matrix.smul_mulVec, Matrix.one_mulVec, dotProduct_add,
          dotProduct_smul, smul_eq_mul]
      linarith
    have hInv :=
      coercive_symmetric_inv_bounds (D + μ • (1 : Matrix (Fin n_τ) (Fin n_τ) ℝ)) hMSymm
        (μ - ε) (by linarith) hMCoerc
    refine ⟨⟨hBlocks, hHSymm⟩, ?_, ?_, ?_, ?_, ?_, ?_⟩
    · intro v_r
      have hKer : tangentialProjector n_r n_τ *ᵥ Sum.elim v_r 0 = 0 := by
        unfold tangentialProjector
        rw [Matrix.fromBlocks_mulVec]
        ext x
        cases x <;> simp
      have hSameVec :
          gaugeFixedOperator A B D μ *ᵥ Sum.elim v_r 0 =
            gaugeFixedOperator A B D 0 *ᵥ Sum.elim v_r 0 := by
        unfold gaugeFixedOperator
        simp [Matrix.add_mulVec, Matrix.smul_mulVec, hKer]
      have hQuad :
          dotProduct (Sum.elim v_r 0) (gaugeFixedOperator A B D μ *ᵥ Sum.elim v_r 0) =
            dotProduct v_r (A *ᵥ v_r) := by
        rw [hBlocks, Matrix.fromBlocks_mulVec]
        simp
      exact ⟨hKer, hSameVec, hQuad, by rw [hQuad]; exact hACoerc v_r⟩
    · intro v_τ
      have hQuad :
          dotProduct (Sum.elim 0 v_τ) (gaugeFixedOperator A B D μ *ᵥ Sum.elim 0 v_τ) =
            dotProduct v_τ (D *ᵥ v_τ) + μ * dotProduct v_τ v_τ := by
        rw [hBlocks, Matrix.fromBlocks_mulVec]
        simp [Matrix.add_mulVec, Matrix.smul_mulVec, Matrix.one_mulVec,
          dotProduct_add, dotProduct_smul, smul_eq_mul]
      have hAbs := abs_le.mp (hDBound v_τ)
      rw [hQuad]
      exact ⟨by linarith, by linarith⟩
    · intro v_τ lam hv hEig
      have hShift :
          (D + μ • (1 : Matrix (Fin n_τ) (Fin n_τ) ℝ)) *ᵥ v_τ = (lam + μ) • v_τ := by
        rw [Matrix.add_mulVec, Matrix.smul_mulVec, Matrix.one_mulVec, hEig, add_smul]
      have hNormPos : 0 < dotProduct v_τ v_τ := dotProduct_pos_self_of_ne_zero v_τ hv
      have hAbsEig : |lam| * dotProduct v_τ v_τ ≤ ε * dotProduct v_τ v_τ := by
        have hB := hDBound v_τ
        rw [hEig, dotProduct_smul, smul_eq_mul, abs_mul, abs_of_pos hNormPos] at hB
        exact hB
      have hAbsLam : |lam| ≤ ε := le_of_mul_le_mul_right hAbsEig hNormPos
      have hLamBounds := abs_le.mp hAbsLam
      exact ⟨hShift, by linarith, by linarith, by linarith⟩
    · refine ⟨hInv.1, ?_, fun w => ⟨(hInv.2.2 w).1, (hInv.2.2 w).2.2⟩⟩
      rw [hBlocks]
      exact schur_complement_det_general A B Bᵀ (D + μ • 1) hInv.1
    · unfold schurRadialComplement
      simp
    · intro β hβ hBBound v_r
      have hDiffEq :
          dotProduct v_r (A *ᵥ v_r) - dotProduct v_r (schurRadialComplement A B D μ *ᵥ v_r) =
            dotProduct (Bᵀ *ᵥ v_r)
              ((D + μ • (1 : Matrix (Fin n_τ) (Fin n_τ) ℝ))⁻¹ *ᵥ (Bᵀ *ᵥ v_r)) := by
        unfold schurRadialComplement
        rw [Matrix.sub_mulVec, dotProduct_sub, sub_sub_cancel,
          Matrix.mul_assoc, ← Matrix.mulVec_mulVec, ← Matrix.mulVec_mulVec,
          Matrix.dotProduct_mulVec, ← Matrix.mulVec_transpose]
      have hRes := hInv.2.2 (Bᵀ *ᵥ v_r)
      have hNonneg : 0 ≤ dotProduct v_r (A *ᵥ v_r) -
          dotProduct v_r (schurRadialComplement A B D μ *ᵥ v_r) := by
        rw [hDiffEq]
        exact hRes.1
      have hUpper :
          dotProduct v_r (A *ᵥ v_r) - dotProduct v_r (schurRadialComplement A B D μ *ᵥ v_r) ≤
            (β ^ 2 / (μ - ε)) * dotProduct v_r v_r := by
        rw [hDiffEq]
        have hInvPos : 0 ≤ 1 / (μ - ε) := by
          have : 0 < μ - ε := by linarith
          positivity
        have hStep := mul_le_mul_of_nonneg_left (hBBound v_r) hInvPos
        have hEq : (1 / (μ - ε)) * (β ^ 2 * dotProduct v_r v_r) =
            (β ^ 2 / (μ - ε)) * dotProduct v_r v_r := by ring
        linarith [hRes.2.2]
      refine ⟨hNonneg, hUpper, ?_⟩
      intro hCond hv
      have hNormPos : 0 < dotProduct v_r v_r := dotProduct_pos_self_of_ne_zero v_r hv
      have hMargPos : 0 < c_r - β ^ 2 / (μ - ε) := by
        have hDenPos : 0 < μ - ε := by linarith
        have hDiv : β ^ 2 / (μ - ε) < c_r := (div_lt_iff₀ hDenPos).mpr (by linarith)
        linarith
      have hA : c_r * dotProduct v_r v_r ≤ dotProduct v_r (A *ᵥ v_r) := hACoerc v_r
      have hProdPos : 0 < (c_r - β ^ 2 / (μ - ε)) * dotProduct v_r v_r :=
        mul_pos hMargPos hNormPos
      linarith
  · intro n_r n_τ A B D ε μ₁ μ₂ β hDSymm hε hμ₁ hμ₁₂ hβ hDBound hBBound v_r
    have hDiffEq :
        dotProduct v_r (schurRadialComplement A B D μ₂ *ᵥ v_r) -
          dotProduct v_r (schurRadialComplement A B D μ₁ *ᵥ v_r) =
          dotProduct (Bᵀ *ᵥ v_r)
            ((D + μ₁ • (1 : Matrix (Fin n_τ) (Fin n_τ) ℝ))⁻¹ *ᵥ (Bᵀ *ᵥ v_r)) -
          dotProduct (Bᵀ *ᵥ v_r)
            ((D + μ₂ • (1 : Matrix (Fin n_τ) (Fin n_τ) ℝ))⁻¹ *ᵥ (Bᵀ *ᵥ v_r)) := by
      unfold schurRadialComplement
      simp only [Matrix.sub_mulVec, dotProduct_sub]
      have h1 :
          dotProduct v_r
            ((B * (D + μ₁ • (1 : Matrix (Fin n_τ) (Fin n_τ) ℝ))⁻¹ * Bᵀ) *ᵥ v_r) =
          dotProduct (Bᵀ *ᵥ v_r)
            ((D + μ₁ • (1 : Matrix (Fin n_τ) (Fin n_τ) ℝ))⁻¹ *ᵥ (Bᵀ *ᵥ v_r)) := by
        rw [Matrix.mul_assoc, ← Matrix.mulVec_mulVec, ← Matrix.mulVec_mulVec,
          Matrix.dotProduct_mulVec, ← Matrix.mulVec_transpose]
      have h2 :
          dotProduct v_r
            ((B * (D + μ₂ • (1 : Matrix (Fin n_τ) (Fin n_τ) ℝ))⁻¹ * Bᵀ) *ᵥ v_r) =
          dotProduct (Bᵀ *ᵥ v_r)
            ((D + μ₂ • (1 : Matrix (Fin n_τ) (Fin n_τ) ℝ))⁻¹ *ᵥ (Bᵀ *ᵥ v_r)) := by
        rw [Matrix.mul_assoc, ← Matrix.mulVec_mulVec, ← Matrix.mulVec_mulVec,
          Matrix.dotProduct_mulVec, ← Matrix.mulVec_transpose]
      rw [h1, h2]
      ring
    have hDrift := resolvent_monotone_drift_bound D hDSymm ε μ₁ μ₂ hμ₁ hμ₁₂ hDBound (Bᵀ *ᵥ v_r)
    rw [hDiffEq]
    refine ⟨hDrift.1, ?_⟩
    have hCoeffNonneg : 0 ≤ (μ₂ - μ₁) / ((μ₁ - ε) * (μ₂ - ε)) := by
      have h1 : 0 ≤ μ₂ - μ₁ := by linarith
      have h2 : 0 < μ₁ - ε := by linarith
      have h3 : 0 < μ₂ - ε := by linarith
      positivity
    have hStep := mul_le_mul_of_nonneg_left (hBBound v_r) hCoeffNonneg
    have hEq :
        ((μ₂ - μ₁) / ((μ₁ - ε) * (μ₂ - ε))) * (β ^ 2 * dotProduct v_r v_r) =
          ((μ₂ - μ₁) * β ^ 2 / ((μ₁ - ε) * (μ₂ - ε))) * dotProduct v_r v_r := by
      ring
    linarith [hDrift.2]

/-! ## Section 2: Exact `ℤ₂`-Symmetric Two-Star Local `R_star²` vs Global Rank-1 `R²` Conformal Lift -/

@[expose] public section

/-- Symmetric rank-1 outer product `g gᵀ` on `ℝ^n`. -/
def outerProduct {n : ℕ} (g : Fin n → ℝ) : Matrix (Fin n) (Fin n) ℝ :=
  Matrix.of fun i j => g i * g j

/-- Single-star integrated curvature-squared action `c_R (E(t) - κ₀ V(t))² / V(t)`. -/
def singleStarR2Action (cR κ₀ : ℝ) (E V : ℝ → ℝ) (t : ℝ) : ℝ :=
  cR * (E t - κ₀ * V t) ^ 2 / V t

/-- Exact analytical first directional derivative of `singleStarR2Action`. -/
def singleStarR2FirstDeriv (cR κ₀ : ℝ) (E V E' V' : ℝ → ℝ) (t : ℝ) : ℝ :=
  cR * (E t - κ₀ * V t) * (2 * V t * (E' t - κ₀ * V' t) - (E t - κ₀ * V t) * V' t) / (V t) ^ 2

/-- Non-local global rank-1 two-star counterterm
    `S_glob(t) = c_R (E₁(t) + E₂(t) - κ₀ (V₁(t) + V₂(t)))² / (V₁(t) + V₂(t))`. -/
def twoStarGlobalR2Action (cR κ₀ : ℝ) (E₁ V₁ E₂ V₂ : ℝ → ℝ) (t : ℝ) : ℝ :=
  singleStarR2Action cR κ₀ (fun s => E₁ s + E₂ s) (fun s => V₁ s + V₂ s) t

/-- Exact analytical first directional derivative of `twoStarGlobalR2Action`. -/
def twoStarGlobalR2FirstDeriv (cR κ₀ : ℝ)
    (E₁ V₁ E₂ V₂ E₁' V₁' E₂' V₂' : ℝ → ℝ) (t : ℝ) : ℝ :=
  singleStarR2FirstDeriv cR κ₀
    (fun s => E₁ s + E₂ s) (fun s => V₁ s + V₂ s)
    (fun s => E₁' s + E₂' s) (fun s => V₁' s + V₂' s) t

/-- Local star-averaged Hartle-Sorkin two-star counterterm
    `S_star(t) = c_R (E₁(t) - κ₀ V₁(t))² / V₁(t) + c_R (E₂(t) - κ₀ V₂(t))² / V₂(t)`. -/
def twoStarLocalR2Action (cR κ₀ : ℝ) (E₁ V₁ E₂ V₂ : ℝ → ℝ) (t : ℝ) : ℝ :=
  singleStarR2Action cR κ₀ E₁ V₁ t + singleStarR2Action cR κ₀ E₂ V₂ t

/-- Exact analytical first directional derivative of `twoStarLocalR2Action`. -/
def twoStarLocalR2FirstDeriv (cR κ₀ : ℝ)
    (E₁ V₁ E₂ V₂ E₁' V₁' E₂' V₂' : ℝ → ℝ) (t : ℝ) : ℝ :=
  singleStarR2FirstDeriv cR κ₀ E₁ V₁ E₁' V₁' t +
  singleStarR2FirstDeriv cR κ₀ E₂ V₂ E₂' V₂' t

/-- `ℤ₂` star-exchange involution `J = [[0, I], [I, 0]]` on `ℝ^n ⊕ ℝ^n`. -/
def twoStarSwapInvolution (n : ℕ) :
    Matrix (Fin n ⊕ Fin n) (Fin n ⊕ Fin n) ℝ :=
  Matrix.fromBlocks 0 1 1 0

/-- Orthonormal `ℤ₂` Hadamard change-of-basis matrix `U = (1 / √2) [[I, I], [I, -I]]` mapping
    even (`k = 0`) modes into the first block and odd (`k ≠ 0`) modes into the second block. -/
def twoStarHadamardBasis (n : ℕ) :
    Matrix (Fin n ⊕ Fin n) (Fin n ⊕ Fin n) ℝ :=
  (1 / Real.sqrt 2) • Matrix.fromBlocks (1 : Matrix (Fin n) (Fin n) ℝ) 1 1 (-1)

/-- `ℤ₂`-symmetric coupled bare two-star Hessian `H_bare = [[A, C], [C, A]]` on `ℝ^n ⊕ ℝ^n`
    with explicit cross-seam dynamical coupling block `C = H_12`. -/
def twoStarCoupledBareHessian {n : ℕ}
    (A C : Matrix (Fin n) (Fin n) ℝ) :
    Matrix (Fin n ⊕ Fin n) (Fin n ⊕ Fin n) ℝ :=
  Matrix.fromBlocks A C C A

/-- On-shell `ℤ₂`-symmetric Hessian of the global rank-1 counterterm
    `H_glob = (2 c_R / (2 V₁)) (g, g)ᵀ (g, g)`. -/
def twoStarGlobalHessian {n : ℕ} (cR V₁ : ℝ) (g : Fin n → ℝ) :
    Matrix (Fin n ⊕ Fin n) (Fin n ⊕ Fin n) ℝ :=
  let coeff := 2 * cR / (2 * V₁)
  Matrix.fromBlocks
    (coeff • outerProduct g) (coeff • outerProduct g)
    (coeff • outerProduct g) (coeff • outerProduct g)

/-- On-shell `ℤ₂`-symmetric block-diagonal Hessian of the local star-averaged counterterm
    `H_star = (2 c_R / V₁) diag(g gᵀ, g gᵀ)`. -/
def twoStarLocalHessian {n : ℕ} (cR V₁ : ℝ) (g : Fin n → ℝ) :
    Matrix (Fin n ⊕ Fin n) (Fin n ⊕ Fin n) ℝ :=
  let coeff := 2 * cR / V₁
  Matrix.fromBlocks (coeff • outerProduct g) 0 0 (coeff • outerProduct g)

/-- Eight-ray conformal breathing vector per star in the 16-mode two-star coarse patch. -/
def starConformalVec : Fin 8 → ℝ :=
  ![1, 1, 1, 1, 1, 1, 1, 1]

/-- Sample quadrupole transverse-traceless (TT) vector orthogonal to `starConformalVec`. -/
def starTTVec : Fin 8 → ℝ :=
  ![1, 1, -1, -1, 1, 1, -1, -1]

end

private lemma outerProduct_mulVec {n : ℕ} (g v : Fin n → ℝ) :
    outerProduct g *ᵥ v = (dotProduct g v) • g := by
  ext i
  simp only [outerProduct, Matrix.mulVec, dotProduct, Matrix.of_apply, Pi.smul_apply, smul_eq_mul]
  rw [Finset.sum_mul]
  refine Finset.sum_congr rfl fun j _ => ?_
  ring

private lemma outerProduct_transpose {n : ℕ} (g : Fin n → ℝ) :
    (outerProduct g)ᵀ = outerProduct g := by
  ext i j
  simp only [outerProduct, Matrix.transpose_apply, Matrix.of_apply]
  ring

private lemma hasDerivAt_singleStarR2_onshell
    (cR κ₀ : ℝ) (E V E' V' : ℝ → ℝ) (e'' v'' : ℝ)
    (hE : HasDerivAt E (E' 0) 0) (hV : HasDerivAt V (V' 0) 0)
    (hE' : HasDerivAt E' e'' 0) (hV' : HasDerivAt V' v'' 0)
    (hV0 : V 0 ≠ 0) (hOnShell : E 0 = κ₀ * V 0) :
    singleStarR2Action cR κ₀ E V 0 = 0 ∧
    HasDerivAt (singleStarR2Action cR κ₀ E V) 0 0 ∧
    HasDerivAt (singleStarR2FirstDeriv cR κ₀ E V E' V')
      ((2 * cR / V 0) * (E' 0 - κ₀ * V' 0) ^ 2) 0 := by
  have hZeroVal : singleStarR2Action cR κ₀ E V 0 = 0 := by
    unfold singleStarR2Action
    rw [hOnShell, sub_self]
    simp
  have hD : HasDerivAt (fun t => E t - κ₀ * V t) (E' 0 - κ₀ * V' 0) 0 :=
    hE.sub (hV.const_mul κ₀)
  have hFirst : HasDerivAt (singleStarR2Action cR κ₀ E V) 0 0 := by
    unfold singleStarR2Action
    have hSq : HasDerivAt (fun t => (E t - κ₀ * V t) ^ 2)
        (2 * (E 0 - κ₀ * V 0) ^ (2 - 1) * (E' 0 - κ₀ * V' 0)) 0 :=
      hD.pow 2
    have hNum : HasDerivAt (fun t => cR * (E t - κ₀ * V t) ^ 2)
        (cR * (2 * (E 0 - κ₀ * V 0) ^ (2 - 1) * (E' 0 - κ₀ * V' 0))) 0 :=
      hSq.const_mul cR
    have hQuot := hNum.div hV hV0
    convert hQuot using 1
    rw [hOnShell, sub_self]
    simp
  have hSecond :
      HasDerivAt (singleStarR2FirstDeriv cR κ₀ E V E' V')
        ((2 * cR / V 0) * (E' 0 - κ₀ * V' 0) ^ 2) 0 := by
    unfold singleStarR2FirstDeriv
    have hD' : HasDerivAt (fun t => E' t - κ₀ * V' t) (e'' - κ₀ * v'') 0 :=
      hE'.sub (hV'.const_mul κ₀)
    have hTerm1 : HasDerivAt (fun t => 2 * V t * (E' t - κ₀ * V' t))
        ((2 * V' 0) * (E' 0 - κ₀ * V' 0) + (2 * V 0) * (e'' - κ₀ * v'')) 0 :=
      (hV.const_mul 2).mul hD'
    have hTerm2 : HasDerivAt (fun t => (E t - κ₀ * V t) * V' t)
        ((E' 0 - κ₀ * V' 0) * V' 0 + (E 0 - κ₀ * V 0) * v'') 0 :=
      hD.mul hV'
    have hBracket :
        HasDerivAt (fun t => 2 * V t * (E' t - κ₀ * V' t) - (E t - κ₀ * V t) * V' t)
          (((2 * V' 0) * (E' 0 - κ₀ * V' 0) + (2 * V 0) * (e'' - κ₀ * v'')) -
            ((E' 0 - κ₀ * V' 0) * V' 0 + (E 0 - κ₀ * V 0) * v'')) 0 :=
      hTerm1.sub hTerm2
    have hNum :
        HasDerivAt
          (fun t => cR * (E t - κ₀ * V t) *
            (2 * V t * (E' t - κ₀ * V' t) - (E t - κ₀ * V t) * V' t))
          ((cR * (E' 0 - κ₀ * V' 0)) *
              (2 * V 0 * (E' 0 - κ₀ * V' 0) - (E 0 - κ₀ * V 0) * V' 0) +
            (cR * (E 0 - κ₀ * V 0)) *
              (((2 * V' 0) * (E' 0 - κ₀ * V' 0) + (2 * V 0) * (e'' - κ₀ * v'')) -
                ((E' 0 - κ₀ * V' 0) * V' 0 + (E 0 - κ₀ * V 0) * v''))) 0 :=
      (hD.const_mul cR).mul hBracket
    have hDen : HasDerivAt (fun t => (V t) ^ 2) (2 * (V 0) ^ (2 - 1) * V' 0) 0 :=
      hV.pow 2
    have hDenNe : (V 0) ^ 2 ≠ 0 := pow_ne_zero 2 hV0
    have hQuot := hNum.div hDen hDenNe
    convert hQuot using 1
    rw [hOnShell, sub_self]
    field_simp [hV0]
    ring
  exact ⟨hZeroVal, hFirst, hSecond⟩

private lemma twoStar_hadamard_and_swap_identities (n : ℕ) :
    (twoStarSwapInvolution n)ᵀ = twoStarSwapInvolution n ∧
    twoStarSwapInvolution n * twoStarSwapInvolution n = 1 ∧
    (twoStarHadamardBasis n)ᵀ = twoStarHadamardBasis n ∧
    (twoStarHadamardBasis n)ᵀ * twoStarHadamardBasis n = 1 ∧
    twoStarHadamardBasis n * (twoStarHadamardBasis n)ᵀ = 1 := by
  have hSq2 : (Real.sqrt 2) ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have h2Ne : Real.sqrt 2 ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr (by norm_num))
  have hSwapT : (twoStarSwapInvolution n)ᵀ = twoStarSwapInvolution n := by
    unfold twoStarSwapInvolution
    rw [Matrix.fromBlocks_transpose]
    simp
  have hSwapSq : twoStarSwapInvolution n * twoStarSwapInvolution n = 1 := by
    unfold twoStarSwapInvolution
    rw [Matrix.fromBlocks_multiply]
    simp [Matrix.fromBlocks_one]
  have hHadT : (twoStarHadamardBasis n)ᵀ = twoStarHadamardBasis n := by
    unfold twoStarHadamardBasis
    rw [Matrix.transpose_smul, Matrix.fromBlocks_transpose]
    simp
  have hHadSq : twoStarHadamardBasis n * twoStarHadamardBasis n = 1 := by
    unfold twoStarHadamardBasis
    rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul, Matrix.fromBlocks_multiply]
    have hScale : (1 / Real.sqrt 2) * (1 / Real.sqrt 2) = (1 / 2 : ℝ) := by
      field_simp [h2Ne]
      linarith [hSq2]
    rw [hScale]
    ext i j
    cases i <;> cases j <;> simp [Matrix.one_apply] <;> split_ifs <;> norm_num
  exact ⟨hSwapT, hSwapSq, hHadT, by rw [hHadT]; exact hHadSq, by rw [hHadT]; exact hHadSq⟩

private lemma twoStar_coupled_bare_block_diag {n : ℕ}
    (A C : Matrix (Fin n) (Fin n) ℝ) :
    twoStarSwapInvolution n * twoStarCoupledBareHessian A C =
      twoStarCoupledBareHessian A C * twoStarSwapInvolution n ∧
    (twoStarHadamardBasis n)ᵀ * twoStarCoupledBareHessian A C * twoStarHadamardBasis n =
      Matrix.fromBlocks (A + C) 0 0 (A - C) := by
  have hSq2 : (Real.sqrt 2) ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have h2Ne : Real.sqrt 2 ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr (by norm_num))
  have hHadT := (twoStar_hadamard_and_swap_identities n).2.2.1
  have hScale : (1 / Real.sqrt 2) * (1 / Real.sqrt 2) = (1 / 2 : ℝ) := by
    field_simp [h2Ne]
    linarith [hSq2]
  constructor
  · unfold twoStarSwapInvolution twoStarCoupledBareHessian
    rw [Matrix.fromBlocks_multiply, Matrix.fromBlocks_multiply]
    simp
  · rw [hHadT]
    unfold twoStarHadamardBasis twoStarCoupledBareHessian
    rw [Matrix.smul_mul, Matrix.mul_smul, Matrix.smul_mul, smul_smul, hScale,
      Matrix.fromBlocks_multiply, Matrix.fromBlocks_multiply]
    ext i j
    cases i <;> cases j <;>
      (simp only [Matrix.smul_apply, Matrix.fromBlocks_apply₁₁, Matrix.fromBlocks_apply₁₂,
        Matrix.fromBlocks_apply₂₁, Matrix.fromBlocks_apply₂₂, Matrix.add_apply, Matrix.sub_apply,
        Matrix.zero_apply, Matrix.one_mul, Matrix.mul_one, Matrix.neg_mul, Matrix.mul_neg,
        Matrix.neg_apply, smul_eq_mul];
       ring)

private lemma twoStar_block_diagonalization {n : ℕ}
    (cR V₁ : ℝ) (hV₁ : V₁ ≠ 0) (g : Fin n → ℝ) :
    twoStarSwapInvolution n * twoStarGlobalHessian cR V₁ g =
      twoStarGlobalHessian cR V₁ g * twoStarSwapInvolution n ∧
    twoStarSwapInvolution n * twoStarLocalHessian cR V₁ g =
      twoStarLocalHessian cR V₁ g * twoStarSwapInvolution n ∧
    (twoStarHadamardBasis n)ᵀ * twoStarGlobalHessian cR V₁ g * twoStarHadamardBasis n =
      Matrix.fromBlocks ((2 * cR / V₁) • outerProduct g) 0 0 0 ∧
    (twoStarHadamardBasis n)ᵀ * twoStarLocalHessian cR V₁ g * twoStarHadamardBasis n =
      Matrix.fromBlocks ((2 * cR / V₁) • outerProduct g) 0 0 ((2 * cR / V₁) • outerProduct g) := by
  have hSq2 : (Real.sqrt 2) ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have h2Ne : Real.sqrt 2 ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr (by norm_num))
  have hHadT := (twoStar_hadamard_and_swap_identities n).2.2.1
  have hScale : (1 / Real.sqrt 2) * (1 / Real.sqrt 2) = (1 / 2 : ℝ) := by
    field_simp [h2Ne]
    linarith [hSq2]
  have hSwapG :
      twoStarSwapInvolution n * twoStarGlobalHessian cR V₁ g =
        twoStarGlobalHessian cR V₁ g * twoStarSwapInvolution n := by
    unfold twoStarSwapInvolution twoStarGlobalHessian
    rw [Matrix.fromBlocks_multiply, Matrix.fromBlocks_multiply]
    simp
  have hSwapL :
      twoStarSwapInvolution n * twoStarLocalHessian cR V₁ g =
        twoStarLocalHessian cR V₁ g * twoStarSwapInvolution n := by
    unfold twoStarSwapInvolution twoStarLocalHessian
    rw [Matrix.fromBlocks_multiply, Matrix.fromBlocks_multiply]
    simp
  have hDiagG :
      (twoStarHadamardBasis n)ᵀ * twoStarGlobalHessian cR V₁ g * twoStarHadamardBasis n =
        Matrix.fromBlocks ((2 * cR / V₁) • outerProduct g) 0 0 0 := by
    rw [hHadT]
    unfold twoStarHadamardBasis twoStarGlobalHessian
    dsimp only
    rw [Matrix.smul_mul, Matrix.mul_smul, Matrix.smul_mul, smul_smul, hScale,
      Matrix.fromBlocks_multiply, Matrix.fromBlocks_multiply]
    ext i j
    cases i <;> cases j <;>
      (simp only [Matrix.smul_apply, Matrix.fromBlocks_apply₁₁, Matrix.fromBlocks_apply₁₂,
        Matrix.fromBlocks_apply₂₁, Matrix.fromBlocks_apply₂₂, Matrix.add_apply, Matrix.zero_apply,
        Matrix.one_mul, Matrix.mul_one, Matrix.neg_mul, Matrix.mul_neg, Matrix.neg_apply,
        smul_eq_mul, outerProduct, Matrix.of_apply];
       field_simp [hV₁];
       ring)
  have hDiagL :
      (twoStarHadamardBasis n)ᵀ * twoStarLocalHessian cR V₁ g * twoStarHadamardBasis n =
        Matrix.fromBlocks ((2 * cR / V₁) • outerProduct g) 0 0 ((2 * cR / V₁) • outerProduct g) := by
    rw [hHadT]
    unfold twoStarHadamardBasis twoStarLocalHessian
    dsimp only
    rw [Matrix.smul_mul, Matrix.mul_smul, Matrix.smul_mul, smul_smul, hScale,
      Matrix.fromBlocks_multiply, Matrix.fromBlocks_multiply]
    ext i j
    cases i <;> cases j <;>
      (simp only [Matrix.smul_apply, Matrix.fromBlocks_apply₁₁, Matrix.fromBlocks_apply₁₂,
        Matrix.fromBlocks_apply₂₁, Matrix.fromBlocks_apply₂₂, Matrix.add_apply, Matrix.zero_apply,
        Matrix.one_mul, Matrix.mul_one, Matrix.neg_mul, Matrix.mul_neg, Matrix.neg_apply,
        Matrix.mul_zero, smul_eq_mul, outerProduct, Matrix.of_apply];
       field_simp [hV₁];
       ring)
  exact ⟨hSwapG, hSwapL, hDiagG, hDiagL⟩

private lemma twoStar_concrete_16mode_witness :
    let Abare : Matrix (Fin 8) (Fin 8) ℝ := (2 : ℝ) • 1
    let Cseam : Matrix (Fin 8) (Fin 8) ℝ := (1 / 4 : ℝ) • outerProduct starConformalVec
    let Hbare := twoStarCoupledBareHessian Abare Cseam
    let Hglob := twoStarGlobalHessian (1 / 4) 1 starConformalVec
    let Hstar := twoStarLocalHessian (1 / 4) 1 starConformalVec
    let uEven := Sum.elim starConformalVec starConformalVec
    let uOdd := Sum.elim starConformalVec (-starConformalVec)
    let ttEven := Sum.elim starTTVec starTTVec
    let ttOdd := Sum.elim starTTVec (-starTTVec)
    Cseam ≠ 0 ∧
    dotProduct starConformalVec starConformalVec = 8 ∧
    dotProduct starConformalVec starTTVec = 0 ∧
    dotProduct uEven (Hbare *ᵥ uEven) / 16 = 4 ∧
    dotProduct uOdd (Hbare *ᵥ uOdd) / 16 = 0 ∧
    dotProduct uEven (Hglob *ᵥ uEven) / 16 = 4 ∧
    dotProduct uOdd (Hglob *ᵥ uOdd) / 16 = 0 ∧
    dotProduct uEven (Hstar *ᵥ uEven) / 16 = 4 ∧
    dotProduct uOdd (Hstar *ᵥ uOdd) / 16 = 4 ∧
    dotProduct ttEven (Hglob *ᵥ ttEven) = 0 ∧
    dotProduct ttOdd (Hglob *ᵥ ttOdd) = 0 ∧
    dotProduct ttEven (Hstar *ᵥ ttEven) = 0 ∧
    dotProduct ttOdd (Hstar *ᵥ ttOdd) = 0 := by
  dsimp only
  have hCNe : ((1 / 4 : ℝ) • outerProduct starConformalVec) ≠ 0 := by
    intro hZ
    have h00 := congrArg (fun M : Matrix (Fin 8) (Fin 8) ℝ => M 0 0) hZ
    norm_num [outerProduct, starConformalVec] at h00
  have hNorm : dotProduct starConformalVec starConformalVec = 8 := by
    norm_num [dotProduct, Fin.sum_univ_eight, starConformalVec]
  have hOrth : dotProduct starConformalVec starTTVec = 0 := by
    norm_num [dotProduct, Fin.sum_univ_eight, starConformalVec, starTTVec]
  have hBareEval : ∀ v₁ v₂ : Fin 8 → ℝ,
      dotProduct (Sum.elim v₁ v₂)
        (twoStarCoupledBareHessian ((2 : ℝ) • 1) ((1 / 4 : ℝ) • outerProduct starConformalVec) *ᵥ
          Sum.elim v₁ v₂) =
        2 * (dotProduct v₁ v₁ + dotProduct v₂ v₂) +
        (1 / 2) * (dotProduct starConformalVec v₁) * (dotProduct starConformalVec v₂) := by
    intro v₁ v₂
    unfold twoStarCoupledBareHessian
    rw [Matrix.fromBlocks_mulVec]
    simp only [Matrix.smul_mulVec, Matrix.one_mulVec, outerProduct_mulVec, Sum.elim_comp_inl,
      Sum.elim_comp_inr, dotProduct_sum_elim, dotProduct_add, dotProduct_smul, smul_eq_mul]
    rw [dotProduct_comm v₁ starConformalVec, dotProduct_comm v₂ starConformalVec]
    ring
  have hGlobEval : ∀ v₁ v₂ : Fin 8 → ℝ,
      dotProduct (Sum.elim v₁ v₂)
        (twoStarGlobalHessian (1 / 4) 1 starConformalVec *ᵥ Sum.elim v₁ v₂) =
        (1 / 4) * (dotProduct starConformalVec v₁ + dotProduct starConformalVec v₂) ^ 2 := by
    intro v₁ v₂
    unfold twoStarGlobalHessian
    dsimp only
    rw [Matrix.fromBlocks_mulVec]
    simp only [Matrix.smul_mulVec, outerProduct_mulVec, Sum.elim_comp_inl, Sum.elim_comp_inr,
      dotProduct_sum_elim, dotProduct_add, dotProduct_smul, smul_eq_mul]
    rw [dotProduct_comm v₁ starConformalVec, dotProduct_comm v₂ starConformalVec]
    ring
  have hStarEval : ∀ v₁ v₂ : Fin 8 → ℝ,
      dotProduct (Sum.elim v₁ v₂)
        (twoStarLocalHessian (1 / 4) 1 starConformalVec *ᵥ Sum.elim v₁ v₂) =
        (1 / 2) * ((dotProduct starConformalVec v₁) ^ 2 + (dotProduct starConformalVec v₂) ^ 2) := by
    intro v₁ v₂
    unfold twoStarLocalHessian
    dsimp only
    rw [Matrix.fromBlocks_mulVec]
    simp only [Matrix.smul_mulVec, Matrix.zero_mulVec, add_zero, zero_add, outerProduct_mulVec,
      Sum.elim_comp_inl, Sum.elim_comp_inr, dotProduct_sum_elim, dotProduct_smul, smul_eq_mul]
    rw [dotProduct_comm v₁ starConformalVec, dotProduct_comm v₂ starConformalVec]
    ring
  refine ⟨hCNe, hNorm, hOrth, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · rw [hBareEval, hNorm]; norm_num
  · rw [hBareEval, dotProduct_neg, neg_dotProduct, hNorm]; norm_num
  · rw [hGlobEval, hNorm]; norm_num
  · rw [hGlobEval, dotProduct_neg, hNorm]; norm_num
  · rw [hStarEval, hNorm]; norm_num
  · rw [hStarEval, dotProduct_neg, hNorm]; norm_num
  · rw [hGlobEval, hOrth]; norm_num
  · rw [hGlobEval, dotProduct_neg, hOrth]; norm_num
  · rw [hStarEval, hOrth]; norm_num
  · rw [hStarEval, dotProduct_neg, hOrth]; norm_num

/-- **Headline Theorem 2 (`ℤ₂`-Symmetric Coupled Two-Star Block-Diagonalization and Local `R_star²` vs Global `R²` Conformal Lift):**
    Proves via exact `HasDerivAt` first- and second-variation calculus on a `ℤ₂`-symmetric on-shell
    two-star background (`V₁(0) = V₂(0) = V₀ > 0`, `E₁(0) = E₂(0) = κ₀ V₀`) and via exact
    orthonormal `ℤ₂` Hadamard block-diagonalization on `ℝ^n ⊕ ℝ^n` with a genuinely nonzero
    cross-seam bare coupling block `H_bare = [[A, C], [C, A]]` (`C = H_12`) that:
    (i) both `S_glob` and `S_star` preserve on-shell stationarity (`∇S_ct = 0`) with exact second
    variations `(c_R / V₀)(d₁ + d₂)²` and `(2 c_R / V₀)(d₁² + d₂²)`; (ii) under the `ℤ₂` Hadamard
    basis `U`, `Uᵀ H_bare U = diag(A + C, A - C)` splits bare `k = 0` and `k ≠ 0` sectors whenever
    `C ≠ 0`, `Uᵀ (H_bare + H_glob) U = diag(A + C + (2 c_R / V₁) g gᵀ, A - C)` leaves the odd
    `k ≠ 0` block `A - C` strictly unlifted, whereas `Uᵀ (H_bare + H_star) U =
    diag(A + C + (2 c_R / V₁) g gᵀ, A - C + (2 c_R / V₁) g gᵀ)` lifts both `k = 0` and `k ≠ 0`
    equally by `(2 c_R / V₁) g gᵀ`; (iii) `H_glob` annihilates every odd `k ≠ 0` mode `u_- = (v, -v)`
    identically while `H_star` lifts both `u_+` and `u_-` by `(4 c_R / V₁) (g · v)² > 0` whenever
    `g · v ≠ 0`; (iv) every orthogonal TT mode `(v₁, v₂)` with `g · v₁ = g · v₂ = 0` is identically
    annihilated by both `H_glob` and `H_star`; and (v) an explicit 16-mode (`Fin 8 ⊕ Fin 8`)
    coupled witness with `C ≠ 0` exhibits bare `k = 0` vs `k ≠ 0` splitting (`4` vs `0`), `+4` vs
    `0` global lift, `+4` vs `+4` local lift, and `0` TT distortion. -/
public theorem thm_gfsr_two_star_local_r2_k_nonzero_conformal_lift :
    (∀ (cR κ₀ V₀ : ℝ) (E₁ V₁ E₂ V₂ E₁' V₁' E₂' V₂' : ℝ → ℝ) (e₁'' v₁'' e₂'' v₂'' : ℝ),
      0 < V₀ →
      HasDerivAt E₁ (E₁' 0) 0 → HasDerivAt V₁ (V₁' 0) 0 →
      HasDerivAt E₂ (E₂' 0) 0 → HasDerivAt V₂ (V₂' 0) 0 →
      HasDerivAt E₁' e₁'' 0 → HasDerivAt V₁' v₁'' 0 →
      HasDerivAt E₂' e₂'' 0 → HasDerivAt V₂' v₂'' 0 →
      V₁ 0 = V₀ → V₂ 0 = V₀ → E₁ 0 = κ₀ * V₀ → E₂ 0 = κ₀ * V₀ →
      let d₁ := E₁' 0 - κ₀ * V₁' 0
      let d₂ := E₂' 0 - κ₀ * V₂' 0
      twoStarGlobalR2Action cR κ₀ E₁ V₁ E₂ V₂ 0 = 0 ∧
      HasDerivAt (twoStarGlobalR2Action cR κ₀ E₁ V₁ E₂ V₂) 0 0 ∧
      HasDerivAt (twoStarGlobalR2FirstDeriv cR κ₀ E₁ V₁ E₂ V₂ E₁' V₁' E₂' V₂')
        ((cR / V₀) * (d₁ + d₂) ^ 2) 0 ∧
      twoStarLocalR2Action cR κ₀ E₁ V₁ E₂ V₂ 0 = 0 ∧
      HasDerivAt (twoStarLocalR2Action cR κ₀ E₁ V₁ E₂ V₂) 0 0 ∧
      HasDerivAt (twoStarLocalR2FirstDeriv cR κ₀ E₁ V₁ E₂ V₂ E₁' V₁' E₂' V₂')
        ((2 * cR / V₀) * (d₁ ^ 2 + d₂ ^ 2)) 0) ∧
    (∀ (n : ℕ),
      (twoStarSwapInvolution n)ᵀ = twoStarSwapInvolution n ∧
      twoStarSwapInvolution n * twoStarSwapInvolution n = 1 ∧
      (twoStarHadamardBasis n)ᵀ * twoStarHadamardBasis n = 1 ∧
      twoStarHadamardBasis n * (twoStarHadamardBasis n)ᵀ = 1) ∧
    (∀ {n : ℕ} (A C : Matrix (Fin n) (Fin n) ℝ) (cR V₁ : ℝ) (g : Fin n → ℝ), 0 < cR → 0 < V₁ →
      (twoStarGlobalHessian cR V₁ g)ᵀ = twoStarGlobalHessian cR V₁ g ∧
      (twoStarLocalHessian cR V₁ g)ᵀ = twoStarLocalHessian cR V₁ g ∧
      twoStarSwapInvolution n * twoStarCoupledBareHessian A C =
        twoStarCoupledBareHessian A C * twoStarSwapInvolution n ∧
      (twoStarHadamardBasis n)ᵀ * twoStarCoupledBareHessian A C * twoStarHadamardBasis n =
        Matrix.fromBlocks (A + C) 0 0 (A - C) ∧
      (twoStarHadamardBasis n)ᵀ * twoStarGlobalHessian cR V₁ g * twoStarHadamardBasis n =
        Matrix.fromBlocks ((2 * cR / V₁) • outerProduct g) 0 0 0 ∧
      (twoStarHadamardBasis n)ᵀ * twoStarLocalHessian cR V₁ g * twoStarHadamardBasis n =
        Matrix.fromBlocks ((2 * cR / V₁) • outerProduct g) 0 0
          ((2 * cR / V₁) • outerProduct g) ∧
      (twoStarHadamardBasis n)ᵀ *
          (twoStarCoupledBareHessian A C + twoStarGlobalHessian cR V₁ g) *
          twoStarHadamardBasis n =
        Matrix.fromBlocks (A + C + (2 * cR / V₁) • outerProduct g) 0 0 (A - C) ∧
      (twoStarHadamardBasis n)ᵀ *
          (twoStarCoupledBareHessian A C + twoStarLocalHessian cR V₁ g) *
          twoStarHadamardBasis n =
        Matrix.fromBlocks (A + C + (2 * cR / V₁) • outerProduct g) 0 0
          (A - C + (2 * cR / V₁) • outerProduct g) ∧
      (∀ v : Fin n → ℝ,
        let uEven := Sum.elim v v
        let uOdd := Sum.elim v (-v)
        twoStarSwapInvolution n *ᵥ uEven = uEven ∧
        twoStarSwapInvolution n *ᵥ uOdd = -uOdd ∧
        dotProduct uEven uOdd = 0 ∧
        twoStarGlobalHessian cR V₁ g *ᵥ uOdd = 0 ∧
        dotProduct uOdd (twoStarGlobalHessian cR V₁ g *ᵥ uOdd) = 0 ∧
        dotProduct uEven (twoStarGlobalHessian cR V₁ g *ᵥ uEven) =
          (4 * cR / V₁) * (dotProduct g v) ^ 2 ∧
        dotProduct uEven (twoStarLocalHessian cR V₁ g *ᵥ uEven) =
          (4 * cR / V₁) * (dotProduct g v) ^ 2 ∧
        dotProduct uOdd (twoStarLocalHessian cR V₁ g *ᵥ uOdd) =
          (4 * cR / V₁) * (dotProduct g v) ^ 2 ∧
        (dotProduct g v ≠ 0 →
          0 < dotProduct uEven (twoStarLocalHessian cR V₁ g *ᵥ uEven) ∧
          0 < dotProduct uOdd (twoStarLocalHessian cR V₁ g *ᵥ uOdd))) ∧
      (∀ v₁ v₂ : Fin n → ℝ, dotProduct g v₁ = 0 → dotProduct g v₂ = 0 →
        twoStarGlobalHessian cR V₁ g *ᵥ Sum.elim v₁ v₂ = 0 ∧
        twoStarLocalHessian cR V₁ g *ᵥ Sum.elim v₁ v₂ = 0 ∧
        dotProduct (Sum.elim v₁ v₂) (twoStarGlobalHessian cR V₁ g *ᵥ Sum.elim v₁ v₂) = 0 ∧
        dotProduct (Sum.elim v₁ v₂) (twoStarLocalHessian cR V₁ g *ᵥ Sum.elim v₁ v₂) = 0)) ∧
    (let Abare : Matrix (Fin 8) (Fin 8) ℝ := (2 : ℝ) • 1
     let Cseam : Matrix (Fin 8) (Fin 8) ℝ := (1 / 4 : ℝ) • outerProduct starConformalVec
     let Hbare := twoStarCoupledBareHessian Abare Cseam
     let Hglob := twoStarGlobalHessian (1 / 4) 1 starConformalVec
     let Hstar := twoStarLocalHessian (1 / 4) 1 starConformalVec
     let uEven := Sum.elim starConformalVec starConformalVec
     let uOdd := Sum.elim starConformalVec (-starConformalVec)
     let ttEven := Sum.elim starTTVec starTTVec
     let ttOdd := Sum.elim starTTVec (-starTTVec)
     Cseam ≠ 0 ∧
     dotProduct starConformalVec starConformalVec = 8 ∧
     dotProduct starConformalVec starTTVec = 0 ∧
     dotProduct uEven (Hbare *ᵥ uEven) / 16 = 4 ∧
     dotProduct uOdd (Hbare *ᵥ uOdd) / 16 = 0 ∧
     dotProduct uEven (Hglob *ᵥ uEven) / 16 = 4 ∧
     dotProduct uOdd (Hglob *ᵥ uOdd) / 16 = 0 ∧
     dotProduct uEven (Hstar *ᵥ uEven) / 16 = 4 ∧
     dotProduct uOdd (Hstar *ᵥ uOdd) / 16 = 4 ∧
     dotProduct ttEven (Hglob *ᵥ ttEven) = 0 ∧
     dotProduct ttOdd (Hglob *ᵥ ttOdd) = 0 ∧
     dotProduct ttEven (Hstar *ᵥ ttEven) = 0 ∧
     dotProduct ttOdd (Hstar *ᵥ ttOdd) = 0) := by
  refine ⟨?_, ?_, ?_, twoStar_concrete_16mode_witness⟩
  · intro cR κ₀ V₀ E₁ V₁ E₂ V₂ E₁' V₁' E₂' V₂' e₁'' v₁'' e₂'' v₂'' hV₀
      hE₁ hV₁ hE₂ hV₂ hE₁' hV₁' hE₂' hV₂' hV₁0 hV₂0 hE₁0 hE₂0
    dsimp only
    have hV₀Ne : V₀ ≠ 0 := hV₀.ne'
    have hSumVNe : (V₁ 0 + V₂ 0) ≠ 0 := by rw [hV₁0, hV₂0]; linarith
    have hSumOnShell : E₁ 0 + E₂ 0 = κ₀ * (V₁ 0 + V₂ 0) := by
      rw [hE₁0, hE₂0, hV₁0, hV₂0]; ring
    have hGlob :=
      hasDerivAt_singleStarR2_onshell cR κ₀
        (fun s => E₁ s + E₂ s) (fun s => V₁ s + V₂ s)
        (fun s => E₁' s + E₂' s) (fun s => V₁' s + V₂' s)
        (e₁'' + e₂'') (v₁'' + v₂'')
        (hE₁.add hE₂) (hV₁.add hV₂) (hE₁'.add hE₂') (hV₁'.add hV₂')
        hSumVNe hSumOnShell
    have hStar1 :=
      hasDerivAt_singleStarR2_onshell cR κ₀ E₁ V₁ E₁' V₁' e₁'' v₁''
        hE₁ hV₁ hE₁' hV₁' (by rw [hV₁0]; exact hV₀Ne) (by rw [hE₁0, hV₁0])
    have hStar2 :=
      hasDerivAt_singleStarR2_onshell cR κ₀ E₂ V₂ E₂' V₂' e₂'' v₂''
        hE₂ hV₂ hE₂' hV₂' (by rw [hV₂0]; exact hV₀Ne) (by rw [hE₂0, hV₂0])
    refine ⟨hGlob.1, hGlob.2.1, ?_, ?_, ?_, ?_⟩
    · unfold twoStarGlobalR2FirstDeriv
      convert hGlob.2.2 using 1
      rw [hV₁0, hV₂0]
      field_simp [hV₀Ne]
      ring
    · unfold twoStarLocalR2Action
      rw [hStar1.1, hStar2.1, add_zero]
    · unfold twoStarLocalR2Action
      have hAdd := hStar1.2.1.add hStar2.2.1
      rwa [add_zero] at hAdd
    · unfold twoStarLocalR2FirstDeriv
      have hAdd := hStar1.2.2.add hStar2.2.2
      convert hAdd using 1
      rw [hV₁0, hV₂0]
      ring
  · intro n
    have h := twoStar_hadamard_and_swap_identities n
    exact ⟨h.1, h.2.1, h.2.2.2.1, h.2.2.2.2⟩
  · intro n A C cR V₁ g hcR hV₁
    have hV₁Ne : V₁ ≠ 0 := hV₁.ne'
    have hGlobSymm : (twoStarGlobalHessian cR V₁ g)ᵀ = twoStarGlobalHessian cR V₁ g := by
      unfold twoStarGlobalHessian
      dsimp only
      rw [Matrix.fromBlocks_transpose]
      simp [Matrix.transpose_smul, outerProduct_transpose]
    have hLocalSymm : (twoStarLocalHessian cR V₁ g)ᵀ = twoStarLocalHessian cR V₁ g := by
      unfold twoStarLocalHessian
      dsimp only
      rw [Matrix.fromBlocks_transpose]
      simp [Matrix.transpose_smul, outerProduct_transpose]
    have hBare := twoStar_coupled_bare_block_diag A C
    have hBD := twoStar_block_diagonalization cR V₁ hV₁Ne g
    have hSumGlob :
        (twoStarHadamardBasis n)ᵀ *
            (twoStarCoupledBareHessian A C + twoStarGlobalHessian cR V₁ g) *
            twoStarHadamardBasis n =
          Matrix.fromBlocks (A + C + (2 * cR / V₁) • outerProduct g) 0 0 (A - C) := by
      rw [Matrix.mul_add, Matrix.add_mul, hBare.2, hBD.2.2.1, Matrix.fromBlocks_add]
      simp
    have hSumLocal :
        (twoStarHadamardBasis n)ᵀ *
            (twoStarCoupledBareHessian A C + twoStarLocalHessian cR V₁ g) *
            twoStarHadamardBasis n =
          Matrix.fromBlocks (A + C + (2 * cR / V₁) • outerProduct g) 0 0
            (A - C + (2 * cR / V₁) • outerProduct g) := by
      rw [Matrix.mul_add, Matrix.add_mul, hBare.2, hBD.2.2.2, Matrix.fromBlocks_add]
      simp
    refine ⟨hGlobSymm, hLocalSymm, hBare.1, hBare.2, hBD.2.2.1, hBD.2.2.2, hSumGlob, hSumLocal, ?_, ?_⟩
    · intro v
      dsimp only
      have hSwapEven : twoStarSwapInvolution n *ᵥ Sum.elim v v = Sum.elim v v := by
        unfold twoStarSwapInvolution
        rw [Matrix.fromBlocks_mulVec]
        ext x
        cases x <;> simp
      have hSwapOdd : twoStarSwapInvolution n *ᵥ Sum.elim v (-v) = -Sum.elim v (-v) := by
        unfold twoStarSwapInvolution
        rw [Matrix.fromBlocks_mulVec]
        ext x
        cases x <;> simp
      have hOrthEO : dotProduct (Sum.elim v v) (Sum.elim v (-v)) = 0 := by
        simp [dotProduct_neg]
      have hGlobOddVec : twoStarGlobalHessian cR V₁ g *ᵥ Sum.elim v (-v) = 0 := by
        unfold twoStarGlobalHessian
        dsimp only
        rw [Matrix.fromBlocks_mulVec]
        ext x
        cases x <;>
          simp [Matrix.smul_mulVec, outerProduct_mulVec, dotProduct_neg]
      have hGlobOddQuad :
          dotProduct (Sum.elim v (-v)) (twoStarGlobalHessian cR V₁ g *ᵥ Sum.elim v (-v)) = 0 := by
        rw [hGlobOddVec, dotProduct_zero]
      have hGlobEvenQuad :
          dotProduct (Sum.elim v v) (twoStarGlobalHessian cR V₁ g *ᵥ Sum.elim v v) =
            (4 * cR / V₁) * (dotProduct g v) ^ 2 := by
        unfold twoStarGlobalHessian
        dsimp only
        rw [Matrix.fromBlocks_mulVec]
        simp only [Matrix.smul_mulVec, outerProduct_mulVec, Sum.elim_comp_inl, Sum.elim_comp_inr,
          dotProduct_sum_elim, dotProduct_add, dotProduct_smul, smul_eq_mul]
        rw [dotProduct_comm v g]
        field_simp [hV₁Ne]
        ring
      have hStarEvenQuad :
          dotProduct (Sum.elim v v) (twoStarLocalHessian cR V₁ g *ᵥ Sum.elim v v) =
            (4 * cR / V₁) * (dotProduct g v) ^ 2 := by
        unfold twoStarLocalHessian
        dsimp only
        rw [Matrix.fromBlocks_mulVec]
        simp only [Matrix.smul_mulVec, Matrix.zero_mulVec, add_zero, zero_add, outerProduct_mulVec,
          Sum.elim_comp_inl, Sum.elim_comp_inr, dotProduct_sum_elim, dotProduct_smul, smul_eq_mul]
        rw [dotProduct_comm v g]
        field_simp [hV₁Ne]
        ring
      have hStarOddQuad :
          dotProduct (Sum.elim v (-v)) (twoStarLocalHessian cR V₁ g *ᵥ Sum.elim v (-v)) =
            (4 * cR / V₁) * (dotProduct g v) ^ 2 := by
        unfold twoStarLocalHessian
        dsimp only
        rw [Matrix.fromBlocks_mulVec]
        simp only [Matrix.smul_mulVec, Matrix.zero_mulVec, add_zero, zero_add, outerProduct_mulVec,
          Sum.elim_comp_inl, Sum.elim_comp_inr, dotProduct_sum_elim, dotProduct_smul, smul_eq_mul,
          dotProduct_neg, neg_dotProduct]
        rw [dotProduct_comm v g]
        field_simp [hV₁Ne]
        ring
      refine ⟨hSwapEven, hSwapOdd, hOrthEO, hGlobOddVec, hGlobOddQuad, hGlobEvenQuad,
        hStarEvenQuad, hStarOddQuad, ?_⟩
      intro hGV
      have hPos : 0 < (4 * cR / V₁) * (dotProduct g v) ^ 2 :=
        mul_pos (div_pos (by linarith) hV₁) (sq_pos_of_ne_zero hGV)
      exact ⟨by linarith, by linarith⟩
    · intro v₁ v₂ h1 h2
      have hG : twoStarGlobalHessian cR V₁ g *ᵥ Sum.elim v₁ v₂ = 0 := by
        unfold twoStarGlobalHessian
        dsimp only
        rw [Matrix.fromBlocks_mulVec]
        ext x
        cases x <;> simp [Matrix.smul_mulVec, outerProduct_mulVec, h1, h2]
      have hL : twoStarLocalHessian cR V₁ g *ᵥ Sum.elim v₁ v₂ = 0 := by
        unfold twoStarLocalHessian
        dsimp only
        rw [Matrix.fromBlocks_mulVec]
        ext x
        cases x <;> simp [Matrix.smul_mulVec, outerProduct_mulVec, h1, h2]
      exact ⟨hG, hL, by rw [hG, dotProduct_zero], by rw [hL, dotProduct_zero]⟩

/-! ## Section 3: Three-Vertex Coupled `12 × 12` Gribov Cascade, Sylvester Inertia `12 → 11 → 10 → 9`, and Poincare-Hopf Degree -/

@[expose] public section

/-- Symmetric `3 × 3` Neumann graph-Laplacian chain polar block `a I_3 + w L_chain`
    (`!![a + w, -w, 0; -w, a + 2 * w, -w; 0, -w, a + w]`) modeling the coupled 3-vertex active
    polar slice (`κ_4 = 0`, chain link weight `w > 0`). -/
def neumannChainBlock (a w : ℝ) : Matrix (Fin 3) (Fin 3) ℝ :=
  !![a + w, -w, 0; -w, a + 2 * w, -w; 0, -w, a + w]

/-- Linear curvature pencil `neumannChainBlock (α₀ - κ s) w` of the coupled 3-vertex active polar
    block with Neumann chain Laplacian `L_chain`. -/
def chainPolarPencil (α₀ w κ s : ℝ) : Matrix (Fin 3) (Fin 3) ℝ :=
  neumannChainBlock (α₀ - κ * s) w

/-- Lowest-eigenvalue uniform chain eigenvector `e₀ = (1, 1, 1)` (`λ₀ = a`). -/
def chainMode0 : Fin 3 → ℝ :=
  ![1, 1, 1]

/-- Middle-eigenvalue antisymmetric chain eigenvector `e₁ = (1, 0, -1)` (`λ₁ = a + w`). -/
def chainMode1 : Fin 3 → ℝ :=
  ![1, 0, -1]

/-- Highest-eigenvalue optical chain eigenvector `e₂ = (1, -2, 1)` (`λ₂ = a + 3 w`). -/
def chainMode2 : Fin 3 → ℝ :=
  ![1, -2, 1]

/-- First sequential Gribov horizon `s_{G,1} = α₀ / κ` (`12 → 11`). -/
def chainHorizon1 (α₀ κ : ℝ) : ℝ :=
  α₀ / κ

/-- Second sequential Gribov horizon `s_{G,2} = (α₀ + w) / κ` (`11 → 10`). -/
def chainHorizon2 (α₀ w κ : ℝ) : ℝ :=
  (α₀ + w) / κ

/-- Third sequential Gribov horizon `s_{G,3} = (α₀ + 3 w) / κ` (`10 → 9`). -/
def chainHorizon3 (α₀ w κ : ℝ) : ℝ :=
  (α₀ + 3 * w) / κ

/-- Exact 12-eigenvalue spectrum (`3` Neumann chain polar modes + `9` positive transverse modes)
    indexed by `Fin 3 ⊕ Fin 9`. -/
def coupledTwelveSpectrum (α₀ w κ s : ℝ) (μPerp : Fin 9 → ℝ) : Fin 3 ⊕ Fin 9 → ℝ :=
  Sum.elim ![α₀ - κ * s, (α₀ - κ * s) + w, (α₀ - κ * s) + 3 * w] μPerp

/-- Constructive Sylvester positive-inertia count predicate on a non-degenerate `12`-eigenvalue
    spectrum (zero `open Classical` decidability): exactly `p` strictly positive eigenvalues and
    `12 - p` strictly negative eigenvalues. -/
def HasPositiveInertia12 (p : ℕ) (eigs : Fin 3 ⊕ Fin 9 → ℝ) : Prop :=
  ∃ S : Finset (Fin 3 ⊕ Fin 9), S.card = p ∧ (∀ i ∈ S, 0 < eigs i) ∧ (∀ i ∉ S, eigs i < 0)

/-- Alternating 3D Morse-index Poincare-Hopf topological degree `∑_{k=0}^3 (-1)^k c_k`. -/
def morseHistDegree (c : Fin 4 → ℕ) : ℤ :=
  ∑ k : Fin 4, (-1 : ℤ) ^ k.val * (c k : ℤ)

/-- Total unsigned Gribov copy count `∑_{k=0}^3 c_k` of a 3D Morse histogram. -/
def morseHistTotal (c : Fin 4 → ℕ) : ℕ :=
  ∑ k : Fin 4, c k

/-- Observed 1-copy inside-Gribov Morse histogram `[1, 0, 0, 0]`. -/
def hist1Copy : Fin 4 → ℕ := ![1, 0, 0, 0]

/-- Observed 3-copy post-first-horizon Morse histogram `[2, 1, 0, 0]`. -/
def hist3Copy : Fin 4 → ℕ := ![2, 1, 0, 0]

/-- Observed 5-copy post-second-horizon intermediate Morse histogram `[2, 2, 1, 0]`. -/
def hist5Copy : Fin 4 → ℕ := ![2, 2, 1, 0]

/-- Observed 27-copy post-third-horizon product-pitchfork Morse histogram `[8, 12, 6, 1]`. -/
def hist27Copy : Fin 4 → ℕ := ![8, 12, 6, 1]

/-- Exact Morse-index multiplicity `c_k(n) = C(n, k) 2^{n - k}` of an `n`-vertex pitchfork
    product where each vertex contributes `2` index-0 minima and `1` index-1 saddle. -/
def pitchforkProductHist (n k : ℕ) : ℕ :=
  Nat.choose n k * 2 ^ (n - k)

/-- Add one adjacent opposite-parity saddle-node pair at indices `(k, k + 1)` to a 3D Morse
    histogram `c : Fin 4 → ℕ`. -/
def addSaddleNodePair (c : Fin 4 → ℕ) (k : Fin 3) : Fin 4 → ℕ :=
  fun j => c j + (if j.val = k.val then 1 else 0) + (if j.val = k.val + 1 then 1 else 0)

end

private lemma hasPositiveInertia12_unique {p q : ℕ} {eigs : Fin 3 ⊕ Fin 9 → ℝ}
    (hp : HasPositiveInertia12 p eigs) (hq : HasPositiveInertia12 q eigs) : p = q := by
  rcases hp with ⟨S, hSc, hSpos, hSneg⟩
  rcases hq with ⟨T, hTc, hTpos, hTneg⟩
  have hEq : S = T := by
    ext i
    constructor
    · intro hiS
      by_contra hiT
      linarith [hSpos i hiS, hTneg i hiT]
    · intro hiT
      by_contra hiS
      linarith [hTpos i hiT, hSneg i hiS]
  rw [← hSc, ← hTc, hEq]

private lemma neumannChainBlock_spectral_decomp (a w : ℝ) :
    (neumannChainBlock a w)ᵀ = neumannChainBlock a w ∧
    neumannChainBlock a w *ᵥ chainMode0 = a • chainMode0 ∧
    neumannChainBlock a w *ᵥ chainMode1 = (a + w) • chainMode1 ∧
    neumannChainBlock a w *ᵥ chainMode2 = (a + 3 * w) • chainMode2 ∧
    dotProduct chainMode0 chainMode1 = 0 ∧
    dotProduct chainMode0 chainMode2 = 0 ∧
    dotProduct chainMode1 chainMode2 = 0 ∧
    (neumannChainBlock a w).det = a * (a + w) * (a + 3 * w) ∧
    (∀ v : Fin 3 → ℝ,
      dotProduct v (neumannChainBlock a w *ᵥ v) =
        a * ((v 0 + v 1 + v 2) ^ 2 / 3) +
        (a + w) * ((v 0 - v 2) ^ 2 / 2) +
        (a + 3 * w) * ((v 0 - 2 * v 1 + v 2) ^ 2 / 6)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · ext i j
    fin_cases i <;> fin_cases j <;> simp [neumannChainBlock]
  · ext i
    fin_cases i <;>
      (simp only [neumannChainBlock, chainMode0, Matrix.mulVec, dotProduct, Fin.sum_univ_three,
        Matrix.of_apply, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val,
        Pi.smul_apply, smul_eq_mul];
       ring)
  · ext i
    fin_cases i <;>
      (simp only [neumannChainBlock, chainMode1, Matrix.mulVec, dotProduct, Fin.sum_univ_three,
        Matrix.of_apply, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val,
        Pi.smul_apply, smul_eq_mul];
       ring)
  · ext i
    fin_cases i <;>
      (simp only [neumannChainBlock, chainMode2, Matrix.mulVec, dotProduct, Fin.sum_univ_three,
        Matrix.of_apply, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val,
        Pi.smul_apply, smul_eq_mul];
       ring)
  · simp only [dotProduct, Fin.sum_univ_three, chainMode0, chainMode1,
      Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    ring
  · simp only [dotProduct, Fin.sum_univ_three, chainMode0, chainMode2,
      Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    ring
  · simp only [dotProduct, Fin.sum_univ_three, chainMode1, chainMode2,
      Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    ring
  · rw [Matrix.det_fin_three]
    simp only [neumannChainBlock, Matrix.of_apply, Matrix.cons_val_zero, Matrix.cons_val_one,
      Matrix.cons_val]
    ring
  · intro v
    simp only [neumannChainBlock, Matrix.mulVec, dotProduct, Fin.sum_univ_three,
      Matrix.of_apply, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    ring

private lemma chainPolar_nonzero_coord (v : Fin 3 → ℝ) (hv : v ≠ 0) :
    v 0 + v 1 + v 2 ≠ 0 ∨ v 0 - v 2 ≠ 0 ∨ v 0 - 2 * v 1 + v 2 ≠ 0 := by
  by_contra hAll
  push Not at hAll
  rcases hAll with ⟨h1, h2, h3⟩
  have hv0 : v 0 = 0 := by linarith
  have hv1 : v 1 = 0 := by linarith
  have hv2 : v 2 = 0 := by linarith
  apply hv
  ext i
  fin_cases i
  · exact hv0
  · exact hv1
  · exact hv2

private lemma chain_three_horizon_inertia_stepping
    (α₀ w κ : ℝ) (hw : 0 < w) (hα : 0 < α₀) (hκ : 0 < κ)
    (μPerp : Fin 9 → ℝ) (hPerp : ∀ j : Fin 9, 0 < μPerp j) :
    0 < chainHorizon1 α₀ κ ∧
    chainHorizon1 α₀ κ < chainHorizon2 α₀ w κ ∧
    chainHorizon2 α₀ w κ < chainHorizon3 α₀ w κ ∧
    chainHorizon2 α₀ w κ - chainHorizon1 α₀ κ = w / κ ∧
    chainHorizon3 α₀ w κ - chainHorizon2 α₀ w κ = 2 * w / κ ∧
    chainHorizon3 α₀ w κ - chainHorizon2 α₀ w κ =
      2 * (chainHorizon2 α₀ w κ - chainHorizon1 α₀ κ) ∧
    (chainPolarPencil α₀ w κ (chainHorizon1 α₀ κ)).det = 0 ∧
    (chainPolarPencil α₀ w κ (chainHorizon2 α₀ w κ)).det = 0 ∧
    (chainPolarPencil α₀ w κ (chainHorizon3 α₀ w κ)).det = 0 ∧
    (∀ s : ℝ, s < chainHorizon1 α₀ κ →
      0 < (chainPolarPencil α₀ w κ s).det ∧
      HasPositiveInertia12 12 (coupledTwelveSpectrum α₀ w κ s μPerp) ∧
      ∀ v : Fin 3 → ℝ, v ≠ 0 → 0 < dotProduct v (chainPolarPencil α₀ w κ s *ᵥ v)) ∧
    (∀ s : ℝ, chainHorizon1 α₀ κ < s → s < chainHorizon2 α₀ w κ →
      (chainPolarPencil α₀ w κ s).det < 0 ∧
      HasPositiveInertia12 11 (coupledTwelveSpectrum α₀ w κ s μPerp) ∧
      dotProduct chainMode0 (chainPolarPencil α₀ w κ s *ᵥ chainMode0) < 0 ∧
      0 < dotProduct chainMode1 (chainPolarPencil α₀ w κ s *ᵥ chainMode1) ∧
      0 < dotProduct chainMode2 (chainPolarPencil α₀ w κ s *ᵥ chainMode2)) ∧
    (∀ s : ℝ, chainHorizon2 α₀ w κ < s → s < chainHorizon3 α₀ w κ →
      0 < (chainPolarPencil α₀ w κ s).det ∧
      HasPositiveInertia12 10 (coupledTwelveSpectrum α₀ w κ s μPerp) ∧
      dotProduct chainMode0 (chainPolarPencil α₀ w κ s *ᵥ chainMode0) < 0 ∧
      dotProduct chainMode1 (chainPolarPencil α₀ w κ s *ᵥ chainMode1) < 0 ∧
      0 < dotProduct chainMode2 (chainPolarPencil α₀ w κ s *ᵥ chainMode2)) ∧
    (∀ s : ℝ, chainHorizon3 α₀ w κ < s →
      (chainPolarPencil α₀ w κ s).det < 0 ∧
      HasPositiveInertia12 9 (coupledTwelveSpectrum α₀ w κ s μPerp) ∧
      ∀ v : Fin 3 → ℝ, v ≠ 0 → dotProduct v (chainPolarPencil α₀ w κ s *ᵥ v) < 0) := by
  have hStepPos : 0 < w / κ := div_pos hw hκ
  have hS1Pos : 0 < chainHorizon1 α₀ κ := div_pos hα hκ
  have hGap12 : chainHorizon2 α₀ w κ - chainHorizon1 α₀ κ = w / κ := by
    unfold chainHorizon1 chainHorizon2
    field_simp [hκ.ne']
    ring
  have hGap23 : chainHorizon3 α₀ w κ - chainHorizon2 α₀ w κ = 2 * w / κ := by
    unfold chainHorizon2 chainHorizon3
    field_simp [hκ.ne']
    ring
  have hRatio12 :
      chainHorizon3 α₀ w κ - chainHorizon2 α₀ w κ =
        2 * (chainHorizon2 α₀ w κ - chainHorizon1 α₀ κ) := by
    rw [hGap12, hGap23]
    ring
  have hF0 : ∀ s : ℝ, α₀ - κ * s = κ * (chainHorizon1 α₀ κ - s) := by
    intro s; unfold chainHorizon1; field_simp [hκ.ne']
  have hF1 : ∀ s : ℝ, (α₀ - κ * s) + w = κ * (chainHorizon2 α₀ w κ - s) := by
    intro s; unfold chainHorizon2; field_simp [hκ.ne']; ring
  have hF2 : ∀ s : ℝ, (α₀ - κ * s) + 3 * w = κ * (chainHorizon3 α₀ w κ - s) := by
    intro s; unfold chainHorizon3; field_simp [hκ.ne']; ring
  have hDet1 : (chainPolarPencil α₀ w κ (chainHorizon1 α₀ κ)).det = 0 := by
    unfold chainPolarPencil
    rw [(neumannChainBlock_spectral_decomp _ w).2.2.2.2.2.2.2.1, hF0]
    ring
  have hDet2 : (chainPolarPencil α₀ w κ (chainHorizon2 α₀ w κ)).det = 0 := by
    unfold chainPolarPencil
    rw [(neumannChainBlock_spectral_decomp _ w).2.2.2.2.2.2.2.1, hF1]
    ring
  have hDet3 : (chainPolarPencil α₀ w κ (chainHorizon3 α₀ w κ)).det = 0 := by
    unfold chainPolarPencil
    rw [(neumannChainBlock_spectral_decomp _ w).2.2.2.2.2.2.2.1, hF2]
    ring
  have hN0 : dotProduct chainMode0 chainMode0 = 3 := by
    norm_num [dotProduct, Fin.sum_univ_three, chainMode0]
  have hN1 : dotProduct chainMode1 chainMode1 = 2 := by
    norm_num [dotProduct, Fin.sum_univ_three, chainMode1]
  have hN2 : dotProduct chainMode2 chainMode2 = 6 := by
    norm_num [dotProduct, Fin.sum_univ_three, chainMode2]
  have hCardUniv : (Finset.univ : Finset (Fin 3 ⊕ Fin 9)).card = 12 := by decide
  refine ⟨hS1Pos, by linarith, by linarith, hGap12, hGap23, hRatio12, hDet1, hDet2, hDet3,
    ?_, ?_, ?_, ?_⟩
  · intro s hs
    have hL0 : 0 < α₀ - κ * s := by rw [hF0]; exact mul_pos hκ (by linarith)
    have hL1 : 0 < (α₀ - κ * s) + w := by rw [hF1]; exact mul_pos hκ (by linarith)
    have hL2 : 0 < (α₀ - κ * s) + 3 * w := by rw [hF2]; exact mul_pos hκ (by linarith)
    refine ⟨?_, ?_, ?_⟩
    · unfold chainPolarPencil
      rw [(neumannChainBlock_spectral_decomp _ w).2.2.2.2.2.2.2.1]
      exact mul_pos (mul_pos hL0 hL1) hL2
    · refine ⟨Finset.univ, hCardUniv, ?_, fun i hi => absurd (Finset.mem_univ i) hi⟩
      intro i _
      cases i with
      | inl k =>
        fin_cases k
        · simpa [coupledTwelveSpectrum] using hL0
        · simpa [coupledTwelveSpectrum] using hL1
        · simpa [coupledTwelveSpectrum] using hL2
      | inr j => exact hPerp j
    · intro v hv
      unfold chainPolarPencil
      rw [(neumannChainBlock_spectral_decomp _ w).2.2.2.2.2.2.2.2 v]
      rcases chainPolar_nonzero_coord v hv with hA | hB | hC
      · have h1 : 0 < (v 0 + v 1 + v 2) ^ 2 / 3 := by positivity
        have h2 : 0 ≤ (v 0 - v 2) ^ 2 / 2 := by positivity
        have h3 : 0 ≤ (v 0 - 2 * v 1 + v 2) ^ 2 / 6 := by positivity
        have t1 := mul_pos hL0 h1
        have t2 := mul_nonneg hL1.le h2
        have t3 := mul_nonneg hL2.le h3
        linarith
      · have h1 : 0 ≤ (v 0 + v 1 + v 2) ^ 2 / 3 := by positivity
        have h2 : 0 < (v 0 - v 2) ^ 2 / 2 := by positivity
        have h3 : 0 ≤ (v 0 - 2 * v 1 + v 2) ^ 2 / 6 := by positivity
        have t1 := mul_nonneg hL0.le h1
        have t2 := mul_pos hL1 h2
        have t3 := mul_nonneg hL2.le h3
        linarith
      · have h1 : 0 ≤ (v 0 + v 1 + v 2) ^ 2 / 3 := by positivity
        have h2 : 0 ≤ (v 0 - v 2) ^ 2 / 2 := by positivity
        have h3 : 0 < (v 0 - 2 * v 1 + v 2) ^ 2 / 6 := by positivity
        have t1 := mul_nonneg hL0.le h1
        have t2 := mul_nonneg hL1.le h2
        have t3 := mul_pos hL2 h3
        linarith
  · intro s hs1 hs2
    have hL0 : α₀ - κ * s < 0 := by rw [hF0]; nlinarith
    have hL1 : 0 < (α₀ - κ * s) + w := by rw [hF1]; exact mul_pos hκ (by linarith)
    have hL2 : 0 < (α₀ - κ * s) + 3 * w := by rw [hF2]; exact mul_pos hκ (by linarith)
    have hSpec := neumannChainBlock_spectral_decomp (α₀ - κ * s) w
    refine ⟨?_, ?_, ?_, ?_, ?_⟩
    · unfold chainPolarPencil
      rw [hSpec.2.2.2.2.2.2.2.1]
      exact mul_neg_of_neg_of_pos (mul_neg_of_neg_of_pos hL0 hL1) hL2
    · refine ⟨Finset.univ.erase (Sum.inl 0), by decide, ?_, ?_⟩
      · intro i hi
        have hNe : i ≠ Sum.inl 0 := (Finset.mem_erase.mp hi).1
        cases i with
        | inl k =>
          fin_cases k
          · exact absurd rfl hNe
          · simpa [coupledTwelveSpectrum] using hL1
          · simpa [coupledTwelveSpectrum] using hL2
        | inr j => exact hPerp j
      · intro i hi
        have hEq : i = Sum.inl 0 := by
          by_contra hNe
          exact hi (Finset.mem_erase.mpr ⟨hNe, Finset.mem_univ i⟩)
        subst hEq
        simpa [coupledTwelveSpectrum] using hL0
    · unfold chainPolarPencil; rw [hSpec.2.1, dotProduct_smul, smul_eq_mul, hN0]; linarith
    · unfold chainPolarPencil; rw [hSpec.2.2.1, dotProduct_smul, smul_eq_mul, hN1]; linarith
    · unfold chainPolarPencil; rw [hSpec.2.2.2.1, dotProduct_smul, smul_eq_mul, hN2]; linarith
  · intro s hs2 hs3
    have hL0 : α₀ - κ * s < 0 := by rw [hF0]; nlinarith
    have hL1 : (α₀ - κ * s) + w < 0 := by rw [hF1]; nlinarith
    have hL2 : 0 < (α₀ - κ * s) + 3 * w := by rw [hF2]; exact mul_pos hκ (by linarith)
    have hSpec := neumannChainBlock_spectral_decomp (α₀ - κ * s) w
    refine ⟨?_, ?_, ?_, ?_, ?_⟩
    · unfold chainPolarPencil
      rw [hSpec.2.2.2.2.2.2.2.1]
      exact mul_pos (mul_pos_of_neg_of_neg hL0 hL1) hL2
    · refine ⟨(Finset.univ.erase (Sum.inl 0)).erase (Sum.inl 1), by decide, ?_, ?_⟩
      · intro i hi
        have hNe1 : i ≠ Sum.inl 1 := (Finset.mem_erase.mp hi).1
        have hNe0 : i ≠ Sum.inl 0 := (Finset.mem_erase.mp (Finset.mem_erase.mp hi).2).1
        cases i with
        | inl k =>
          fin_cases k
          · exact absurd rfl hNe0
          · exact absurd rfl hNe1
          · simpa [coupledTwelveSpectrum] using hL2
        | inr j => exact hPerp j
      · intro i hi
        by_cases h0 : i = Sum.inl 0
        · subst h0; simpa [coupledTwelveSpectrum] using hL0
        · by_cases h1 : i = Sum.inl 1
          · subst h1; simpa [coupledTwelveSpectrum] using hL1
          · exact absurd (Finset.mem_erase.mpr ⟨h1, Finset.mem_erase.mpr ⟨h0, Finset.mem_univ i⟩⟩) hi
    · unfold chainPolarPencil; rw [hSpec.2.1, dotProduct_smul, smul_eq_mul, hN0]; linarith
    · unfold chainPolarPencil; rw [hSpec.2.2.1, dotProduct_smul, smul_eq_mul, hN1]; linarith
    · unfold chainPolarPencil; rw [hSpec.2.2.2.1, dotProduct_smul, smul_eq_mul, hN2]; linarith
  · intro s hs3
    have hL0 : α₀ - κ * s < 0 := by rw [hF0]; nlinarith
    have hL1 : (α₀ - κ * s) + w < 0 := by rw [hF1]; nlinarith
    have hL2 : (α₀ - κ * s) + 3 * w < 0 := by rw [hF2]; nlinarith
    refine ⟨?_, ?_, ?_⟩
    · unfold chainPolarPencil
      rw [(neumannChainBlock_spectral_decomp _ w).2.2.2.2.2.2.2.1]
      exact mul_neg_of_pos_of_neg (mul_pos_of_neg_of_neg hL0 hL1) hL2
    · refine ⟨((Finset.univ.erase (Sum.inl 0)).erase (Sum.inl 1)).erase (Sum.inl 2),
        by decide, ?_, ?_⟩
      · intro i hi
        have hNe2 : i ≠ Sum.inl 2 := (Finset.mem_erase.mp hi).1
        have hMem1 := (Finset.mem_erase.mp hi).2
        have hNe1 : i ≠ Sum.inl 1 := (Finset.mem_erase.mp hMem1).1
        have hNe0 : i ≠ Sum.inl 0 := (Finset.mem_erase.mp (Finset.mem_erase.mp hMem1).2).1
        cases i with
        | inl k =>
          fin_cases k
          · exact absurd rfl hNe0
          · exact absurd rfl hNe1
          · exact absurd rfl hNe2
        | inr j => exact hPerp j
      · intro i hi
        by_cases h0 : i = Sum.inl 0
        · subst h0; simpa [coupledTwelveSpectrum] using hL0
        · by_cases h1 : i = Sum.inl 1
          · subst h1; simpa [coupledTwelveSpectrum] using hL1
          · by_cases h2 : i = Sum.inl 2
            · subst h2; simpa [coupledTwelveSpectrum] using hL2
            · exact absurd
                (Finset.mem_erase.mpr ⟨h2, Finset.mem_erase.mpr
                  ⟨h1, Finset.mem_erase.mpr ⟨h0, Finset.mem_univ i⟩⟩⟩) hi
    · intro v hv
      unfold chainPolarPencil
      rw [(neumannChainBlock_spectral_decomp _ w).2.2.2.2.2.2.2.2 v]
      rcases chainPolar_nonzero_coord v hv with hA | hB | hC
      · have h1 : 0 < (v 0 + v 1 + v 2) ^ 2 / 3 := by positivity
        have h2 : 0 ≤ (v 0 - v 2) ^ 2 / 2 := by positivity
        have h3 : 0 ≤ (v 0 - 2 * v 1 + v 2) ^ 2 / 6 := by positivity
        have t1 := mul_neg_of_neg_of_pos hL0 h1
        have t2 := mul_nonpos_of_nonpos_of_nonneg hL1.le h2
        have t3 := mul_nonpos_of_nonpos_of_nonneg hL2.le h3
        linarith
      · have h1 : 0 ≤ (v 0 + v 1 + v 2) ^ 2 / 3 := by positivity
        have h2 : 0 < (v 0 - v 2) ^ 2 / 2 := by positivity
        have h3 : 0 ≤ (v 0 - 2 * v 1 + v 2) ^ 2 / 6 := by positivity
        have t1 := mul_nonpos_of_nonpos_of_nonneg hL0.le h1
        have t2 := mul_neg_of_neg_of_pos hL1 h2
        have t3 := mul_nonpos_of_nonpos_of_nonneg hL2.le h3
        linarith
      · have h1 : 0 ≤ (v 0 + v 1 + v 2) ^ 2 / 3 := by positivity
        have h2 : 0 ≤ (v 0 - v 2) ^ 2 / 2 := by positivity
        have h3 : 0 < (v 0 - 2 * v 1 + v 2) ^ 2 / 6 := by positivity
        have t1 := mul_nonpos_of_nonpos_of_nonneg hL0.le h1
        have t2 := mul_nonpos_of_nonpos_of_nonneg hL1.le h2
        have t3 := mul_neg_of_neg_of_pos hL2 h3
        linarith

private lemma pitchfork_product_binomial_identities (n : ℕ) :
    (∑ k ∈ Finset.range (n + 1), (-1 : ℤ) ^ k * (pitchforkProductHist n k : ℤ)) = 1 ∧
    (∑ k ∈ Finset.range (n + 1), pitchforkProductHist n k) = 3 ^ n := by
  constructor
  · calc
      ∑ k ∈ Finset.range (n + 1), (-1 : ℤ) ^ k * (pitchforkProductHist n k : ℤ)
          = ∑ k ∈ Finset.range (n + 1), (-1 : ℤ) ^ k * (2 : ℤ) ^ (n - k) * (n.choose k : ℤ) := by
            refine Finset.sum_congr rfl fun k _ => ?_
            unfold pitchforkProductHist
            push_cast
            ring
      _ = ((-1 : ℤ) + 2) ^ n := (add_pow (-1 : ℤ) (2 : ℤ) n).symm
      _ = 1 := by norm_num
  · calc
      ∑ k ∈ Finset.range (n + 1), pitchforkProductHist n k
          = ∑ k ∈ Finset.range (n + 1), (1 : ℕ) ^ k * (2 : ℕ) ^ (n - k) * n.choose k := by
            refine Finset.sum_congr rfl fun k _ => ?_
            unfold pitchforkProductHist
            ring
      _ = (1 + 2 : ℕ) ^ n := by simpa [Nat.cast_id] using (add_pow (1 : ℕ) (2 : ℕ) n).symm
      _ = 3 ^ n := by norm_num

private lemma addSaddleNodePair_invariance (c : Fin 4 → ℕ) (k : Fin 3) :
    morseHistDegree (addSaddleNodePair c k) = morseHistDegree c ∧
    morseHistTotal (addSaddleNodePair c k) = morseHistTotal c + 2 := by
  constructor
  · unfold morseHistDegree addSaddleNodePair
    fin_cases k <;> simp [Fin.sum_univ_four] <;> ring
  · unfold morseHistTotal addSaddleNodePair
    fin_cases k <;> simp [Fin.sum_univ_four] <;> omega

private lemma threeVertex_cascades_and_witness :
    (morseHistDegree hist1Copy = 1 ∧ morseHistTotal hist1Copy = 1 ∧
      morseHistDegree hist3Copy = 1 ∧ morseHistTotal hist3Copy = 3 ∧
      morseHistDegree hist5Copy = 1 ∧ morseHistTotal hist5Copy = 5 ∧
      morseHistDegree hist27Copy = 1 ∧ morseHistTotal hist27Copy = 27 ∧
      (∀ k : Fin 4, pitchforkProductHist 3 k.val = hist27Copy k)) ∧
    (let μPerp : Fin 9 → ℝ := fun _ => 2
     let Hperp : Matrix (Fin 9) (Fin 9) ℝ := (2 : ℝ) • 1
     0 < (Matrix.fromBlocks (chainPolarPencil 3 1 10 (1 / 5)) 0 0 Hperp).det ∧
     HasPositiveInertia12 12 (coupledTwelveSpectrum 3 1 10 (1 / 5) μPerp) ∧
     (Matrix.fromBlocks (chainPolarPencil 3 1 10 (7 / 20)) 0 0 Hperp).det < 0 ∧
     HasPositiveInertia12 11 (coupledTwelveSpectrum 3 1 10 (7 / 20) μPerp) ∧
     0 < (Matrix.fromBlocks (chainPolarPencil 3 1 10 (1 / 2)) 0 0 Hperp).det ∧
     HasPositiveInertia12 10 (coupledTwelveSpectrum 3 1 10 (1 / 2) μPerp) ∧
     (Matrix.fromBlocks (chainPolarPencil 3 1 10 (7 / 10)) 0 0 Hperp).det < 0 ∧
     HasPositiveInertia12 9 (coupledTwelveSpectrum 3 1 10 (7 / 10) μPerp)) := by
  have hCascades :
      morseHistDegree hist1Copy = 1 ∧ morseHistTotal hist1Copy = 1 ∧
      morseHistDegree hist3Copy = 1 ∧ morseHistTotal hist3Copy = 3 ∧
      morseHistDegree hist5Copy = 1 ∧ morseHistTotal hist5Copy = 5 ∧
      morseHistDegree hist27Copy = 1 ∧ morseHistTotal hist27Copy = 27 ∧
      (∀ k : Fin 4, pitchforkProductHist 3 k.val = hist27Copy k) := by
    refine ⟨by decide, by decide, by decide, by decide, by decide, by decide,
      by decide, by decide, ?_⟩
    intro k
    fin_cases k <;> decide
  have hPerpDet : ((2 : ℝ) • (1 : Matrix (Fin 9) (Fin 9) ℝ)).det = 512 := by
    rw [Matrix.det_smul, Matrix.det_one]
    norm_num
  have hPerpUnit : IsUnit ((2 : ℝ) • (1 : Matrix (Fin 9) (Fin 9) ℝ)).det := by
    rw [hPerpDet]
    exact isUnit_iff_ne_zero.mpr (by norm_num)
  have hBlockDet : ∀ s : ℝ,
      (Matrix.fromBlocks (chainPolarPencil 3 1 10 s) 0 0
        ((2 : ℝ) • (1 : Matrix (Fin 9) (Fin 9) ℝ))).det =
        512 * (chainPolarPencil 3 1 10 s).det := by
    intro s
    rw [schur_complement_det_general _ _ _ _ hPerpUnit, hPerpDet]
    simp
  have hStep :=
    chain_three_horizon_inertia_stepping 3 1 10 (by norm_num) (by norm_num) (by norm_num)
      (fun _ => 2) (fun _ => by norm_num)
  have hS1_gt : (1 / 5 : ℝ) < chainHorizon1 3 10 := by
    unfold chainHorizon1; norm_num
  have hS1_lt : chainHorizon1 3 10 < (7 / 20 : ℝ) := by
    unfold chainHorizon1; norm_num
  have hS2_gt : (7 / 20 : ℝ) < chainHorizon2 3 1 10 := by
    unfold chainHorizon2; norm_num
  have hS2_lt : chainHorizon2 3 1 10 < (1 / 2 : ℝ) := by
    unfold chainHorizon2; norm_num
  have hS3_gt : (1 / 2 : ℝ) < chainHorizon3 3 1 10 := by
    unfold chainHorizon3; norm_num
  have hS3_lt : chainHorizon3 3 1 10 < (7 / 10 : ℝ) := by
    unfold chainHorizon3; norm_num
  have hR0 := hStep.2.2.2.2.2.2.2.2.2.1 (1 / 5) hS1_gt
  have hR1 := hStep.2.2.2.2.2.2.2.2.2.2.1 (7 / 20) hS1_lt hS2_gt
  have hR2 := hStep.2.2.2.2.2.2.2.2.2.2.2.1 (1 / 2) hS2_lt hS3_gt
  have hR3 := hStep.2.2.2.2.2.2.2.2.2.2.2.2 (7 / 10) hS3_lt
  refine ⟨hCascades, ?_, hR0.2.1, ?_, hR1.2.1, ?_, hR2.2.1, ?_, hR3.2.1⟩
  · rw [hBlockDet]; linarith [hR0.1]
  · rw [hBlockDet]; linarith [hR1.1]
  · rw [hBlockDet]; linarith [hR2.1]
  · rw [hBlockDet]; linarith [hR3.1]

/-- **Headline Theorem 3 (Three-Vertex `12 × 12` Gribov Cascade, Neumann Chain `1 : 2` Horizon Gaps, Sylvester Inertia `12 → 11 → 10 → 9`, and Poincare-Hopf Degree):**
    Formalizes the exact coupled 3-vertex (`3 + 9 = 12`) harmonic Faddeev-Popov bifurcation
    structure (`κ_4 = 0`): (i) exact `3 + 9` block Schur determinant factorization
    `det H₁₂ = det H₉ * det(H₃₃ - H₃₉ H₉⁻¹ H₉₃)`; (ii) exact symmetric `3 × 3` Neumann
    graph-Laplacian chain `a I_3 + w L_chain` eigenpairs `(a, (1, 1, 1))`, `(a + w, (1, 0, -1))`,
    `(a + 3 w, (1, -2, 1))`, mutual orthogonality, determinant `a (a + w) (a + 3 w)`, and Parseval
    quadratic form; (iii) sequential three-horizon ordering `0 < s_{G,1} < s_{G,2} < s_{G,3}` with
    exact `1 : 2` gap ratio `(s_{G,3} - s_{G,2}) = 2 (s_{G,2} - s_{G,1})` and unique Sylvester
    positive-inertia stepping `12 → 11 → 10 → 9` with alternating determinant signs `(+, -, +, -)`
    whenever `H_perp > 0`; (iv) exact alternating Poincare-Hopf degree `∑_{k=0}^3 (-1)^k c_k = +1`
    across the `1`-copy (`[1,0,0,0]`), `3`-copy (`[2,1,0,0]`), `5`-copy (`[2,2,1,0]`), and
    `27`-copy (`[8,12,6,1]`) unfiltered cascades, exact adjacent-index saddle-node degree
    invariance, and the general `n`-vertex product-pitchfork binomial theorem `(2 - 1)^n = 1` vs
    unsigned `3^n` instantiated at `n = 3`; and (v) an explicit non-vacuous `12 × 12` rational
    witness stepping `12 → 11 → 10 → 9` across `s ∈ {1/5, 7/20, 1/2, 7/10}`. -/
public theorem thm_gfsr_three_vertex_gribov_cascade_poincare_hopf_degree :
    (∀ (H₃₃ : Matrix (Fin 3) (Fin 3) ℝ) (H₃₉ : Matrix (Fin 3) (Fin 9) ℝ)
       (H₉₃ : Matrix (Fin 9) (Fin 3) ℝ) (H₉₉ : Matrix (Fin 9) (Fin 9) ℝ),
      IsUnit H₉₉.det →
      (Matrix.fromBlocks H₃₃ H₃₉ H₉₃ H₉₉).det =
        H₉₉.det * (H₃₃ - H₃₉ * H₉₉⁻¹ * H₉₃).det) ∧
    (∀ (a w : ℝ),
      (neumannChainBlock a w)ᵀ = neumannChainBlock a w ∧
      neumannChainBlock a w *ᵥ chainMode0 = a • chainMode0 ∧
      neumannChainBlock a w *ᵥ chainMode1 = (a + w) • chainMode1 ∧
      neumannChainBlock a w *ᵥ chainMode2 = (a + 3 * w) • chainMode2 ∧
      dotProduct chainMode0 chainMode1 = 0 ∧
      dotProduct chainMode0 chainMode2 = 0 ∧
      dotProduct chainMode1 chainMode2 = 0 ∧
      (neumannChainBlock a w).det = a * (a + w) * (a + 3 * w) ∧
      (∀ v : Fin 3 → ℝ,
        dotProduct v (neumannChainBlock a w *ᵥ v) =
          a * ((v 0 + v 1 + v 2) ^ 2 / 3) +
          (a + w) * ((v 0 - v 2) ^ 2 / 2) +
          (a + 3 * w) * ((v 0 - 2 * v 1 + v 2) ^ 2 / 6))) ∧
    (∀ (p q : ℕ) (eigs : Fin 3 ⊕ Fin 9 → ℝ),
      HasPositiveInertia12 p eigs → HasPositiveInertia12 q eigs → p = q) ∧
    (∀ (α₀ w κ : ℝ) (μPerp : Fin 9 → ℝ),
      0 < w → 0 < α₀ → 0 < κ → (∀ j : Fin 9, 0 < μPerp j) →
      0 < chainHorizon1 α₀ κ ∧
      chainHorizon1 α₀ κ < chainHorizon2 α₀ w κ ∧
      chainHorizon2 α₀ w κ < chainHorizon3 α₀ w κ ∧
      chainHorizon2 α₀ w κ - chainHorizon1 α₀ κ = w / κ ∧
      chainHorizon3 α₀ w κ - chainHorizon2 α₀ w κ = 2 * w / κ ∧
      chainHorizon3 α₀ w κ - chainHorizon2 α₀ w κ =
        2 * (chainHorizon2 α₀ w κ - chainHorizon1 α₀ κ) ∧
      (chainPolarPencil α₀ w κ (chainHorizon1 α₀ κ)).det = 0 ∧
      (chainPolarPencil α₀ w κ (chainHorizon2 α₀ w κ)).det = 0 ∧
      (chainPolarPencil α₀ w κ (chainHorizon3 α₀ w κ)).det = 0 ∧
      (∀ s : ℝ, s < chainHorizon1 α₀ κ →
        0 < (chainPolarPencil α₀ w κ s).det ∧
        HasPositiveInertia12 12 (coupledTwelveSpectrum α₀ w κ s μPerp) ∧
        ∀ v : Fin 3 → ℝ, v ≠ 0 → 0 < dotProduct v (chainPolarPencil α₀ w κ s *ᵥ v)) ∧
      (∀ s : ℝ, chainHorizon1 α₀ κ < s → s < chainHorizon2 α₀ w κ →
        (chainPolarPencil α₀ w κ s).det < 0 ∧
        HasPositiveInertia12 11 (coupledTwelveSpectrum α₀ w κ s μPerp) ∧
        dotProduct chainMode0 (chainPolarPencil α₀ w κ s *ᵥ chainMode0) < 0 ∧
        0 < dotProduct chainMode1 (chainPolarPencil α₀ w κ s *ᵥ chainMode1) ∧
        0 < dotProduct chainMode2 (chainPolarPencil α₀ w κ s *ᵥ chainMode2)) ∧
      (∀ s : ℝ, chainHorizon2 α₀ w κ < s → s < chainHorizon3 α₀ w κ →
        0 < (chainPolarPencil α₀ w κ s).det ∧
        HasPositiveInertia12 10 (coupledTwelveSpectrum α₀ w κ s μPerp) ∧
        dotProduct chainMode0 (chainPolarPencil α₀ w κ s *ᵥ chainMode0) < 0 ∧
        dotProduct chainMode1 (chainPolarPencil α₀ w κ s *ᵥ chainMode1) < 0 ∧
        0 < dotProduct chainMode2 (chainPolarPencil α₀ w κ s *ᵥ chainMode2)) ∧
      (∀ s : ℝ, chainHorizon3 α₀ w κ < s →
        (chainPolarPencil α₀ w κ s).det < 0 ∧
        HasPositiveInertia12 9 (coupledTwelveSpectrum α₀ w κ s μPerp) ∧
        ∀ v : Fin 3 → ℝ, v ≠ 0 → dotProduct v (chainPolarPencil α₀ w κ s *ᵥ v) < 0)) ∧
    (∀ n : ℕ,
      (∑ k ∈ Finset.range (n + 1), (-1 : ℤ) ^ k * (pitchforkProductHist n k : ℤ)) = 1 ∧
      (∑ k ∈ Finset.range (n + 1), pitchforkProductHist n k) = 3 ^ n) ∧
    (∀ (c : Fin 4 → ℕ) (k : Fin 3),
      morseHistDegree (addSaddleNodePair c k) = morseHistDegree c ∧
      morseHistTotal (addSaddleNodePair c k) = morseHistTotal c + 2) ∧
    (morseHistDegree hist1Copy = 1 ∧ morseHistTotal hist1Copy = 1 ∧
      morseHistDegree hist3Copy = 1 ∧ morseHistTotal hist3Copy = 3 ∧
      morseHistDegree hist5Copy = 1 ∧ morseHistTotal hist5Copy = 5 ∧
      morseHistDegree hist27Copy = 1 ∧ morseHistTotal hist27Copy = 27 ∧
      (∀ k : Fin 4, pitchforkProductHist 3 k.val = hist27Copy k)) ∧
    (let μPerp : Fin 9 → ℝ := fun _ => 2
     let Hperp : Matrix (Fin 9) (Fin 9) ℝ := (2 : ℝ) • 1
     0 < (Matrix.fromBlocks (chainPolarPencil 3 1 10 (1 / 5)) 0 0 Hperp).det ∧
     HasPositiveInertia12 12 (coupledTwelveSpectrum 3 1 10 (1 / 5) μPerp) ∧
     (Matrix.fromBlocks (chainPolarPencil 3 1 10 (7 / 20)) 0 0 Hperp).det < 0 ∧
     HasPositiveInertia12 11 (coupledTwelveSpectrum 3 1 10 (7 / 20) μPerp) ∧
     0 < (Matrix.fromBlocks (chainPolarPencil 3 1 10 (1 / 2)) 0 0 Hperp).det ∧
     HasPositiveInertia12 10 (coupledTwelveSpectrum 3 1 10 (1 / 2) μPerp) ∧
     (Matrix.fromBlocks (chainPolarPencil 3 1 10 (7 / 10)) 0 0 Hperp).det < 0 ∧
     HasPositiveInertia12 9 (coupledTwelveSpectrum 3 1 10 (7 / 10) μPerp)) := by
  refine ⟨?_, neumannChainBlock_spectral_decomp, ?_, ?_, pitchfork_product_binomial_identities,
    addSaddleNodePair_invariance, threeVertex_cascades_and_witness.1,
    threeVertex_cascades_and_witness.2⟩
  · intro H₃₃ H₃₉ H₉₃ H₉₉ hUnit
    exact schur_complement_det_general H₃₃ H₃₉ H₉₃ H₉₉ hUnit
  · intro p q eigs hp hq
    exact hasPositiveInertia12_unique hp hq
  · intro α₀ w κ μPerp hw hα hκ hPerp
    exact chain_three_horizon_inertia_stepping α₀ w κ hw hα hκ μPerp hPerp

end GaugeFixedSpatialReggeLocalConformalAnd3VertexGribov
end Vibe

end
