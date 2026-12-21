module

public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Inverse
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Block
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.NonsingularInverse

import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Comp
import Mathlib.Analysis.Calculus.Deriv.Inv
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Deriv
import Mathlib.LinearAlgebra.Matrix.Block
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Multi-Vertex Curved `S^4` Gribov Cascades and Integrated Starobinsky `R^2` Regge Softening Counterterms

Does not prove: Continuum (`a -> 0`) non-perturbative 4D diffeomorphism-invariant quantum gravity
path-integral measure across fluctuating topologies, elimination of all finite-Weyl discretization
residuals at asymptotic Kuhn-Freudenthal refinement depth (`m -> ∞`) from a single integrated `R²`
coupling without multi-edge perfect-action couplings, macroscopic `N`-vertex fundamental modular
domain restriction or global Gribov-copy elimination (`N -> ∞`), microscopic automaton derivation of
continuum 4D evaporating black-hole metric backreaction, or floating-point Schur/Jacobi/quadrature
numerics (all verified separately in the companion deterministic TypeScript laboratory).

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) The exact orthogonal `4 + 1 + 3 = 8` irreducible decomposition of the 8-ray symmetric coarse
    Regge Hessian space (`ℝ⁸`) into the 4D gauge translation subspace, 1D Gibbons-Hawking-Perry
    (GHP) conformal breathing ray, and 3D transverse-traceless (TT) graviton quadrupole subspace
    (`Qᵀ * Q = 1`, `Q * Qᵀ = 1`, exact completeness and Parseval decomposition), together with
    exact `HasDerivAt` first- and second-variation calculus of the integrated Starobinsky `R²`
    counterterm `+c_R (E - κ₀ V)² / V` proving on-shell stationarity preservation (`∇S_total = ∇S_Regge`),
    exact on-shell rank-1 positive-semidefinite Hessian shift `+(2 c_R / V) u uᵀ`, strict
    invariance of every orthogonal mode (`u · v = 0`, hence zero TT graviton ghost injection when
    `u` aligns with the conformal breathing ray), strict conformal eigenvalue lift eliminating
    negative conformal softening, and an explicit non-vacuous rational witness;
(2) Direct finite-complex verification of the exact 2-vertex coupled 24-simplex 4D manifold
    (`V = 10`, `S = 24`, `E = 39`, `E_int = 15` including the shared interior link `(0, 1)`,
    `E_bdry = 24`, `0` non-manifold tetrahedra), exact `2 + 6` block Schur complement determinant
    factorization `det H₈ = det H₆ * det(H_22 - H_26 H₆⁻¹ H_62)`, exact effective linearized
    `Z₂`-symmetric shared-link `2 × 2` polar block model `!![a(s), -b; -b, a(s)]` (a linearized
    block model of the curvature-driven splitting, distinct from the full nonlinear curved-geodesic
    Hessian) splitting symmetric and antisymmetric Gribov modes across sequential horizons
    `0 < s_{G,1} < s_{G,2}` with exact 3-regime determinant/inertia transitions, a general
    structural saddle-node Poincare-Hopf invariance theorem proving that creating any `k : ℕ`
    opposite-parity saddle-node pairs from an even-index base copy preserves `W_signed = +1` while
    `W_unsigned = 1 + 2 k` (instantiated directly to the compact northern-hemisphere `3`-, `5`-,
    and `9`-copy cascades `![0, 1, 0]`, `![0, 1, 0, 1, 0]`, and `![2, 1, 0, 1, 0, 1, 0, 1, 0]`),
    and the exact compact `S¹` great-circle Neuberger `0/0` topological obstruction proved both for
    any balanced alternating `2k`-copy orbit (`W_signed = 0`, `W_unsigned = 2k > 0`) and via genuine
    `HasDerivAt` root/Jacobian classification of the smooth `2π`-periodic harmonic potential
    `F(φ) = -a cos φ + (b / 2) cos(2 φ)` (`0 < a < 2 b`, exactly `4` copies on `[0, 2π)` with
    alternating Jacobian signs `![-1, 1, -1, 1]` and `W_signed = 0`);
(3) A non-vacuous master scope-boundary theorem bundling explicit witnesses of all Part A and Part B
    algebraic/topological closures together with the rank-1 orthogonal null-space limitation and
    explicit open-frontier markers (`continuum_4d_regge_measure_open`,
    `asymptotic_m_inf_finite_weyl_perfect_action_open`,
    `global_fmd_many_vertex_gribov_measure_open`, `evaporating_bh_metric_backreaction_open`).

Headline theorems:
1. `Vibe.MultivertexCurvedGribovAndReggeSofteningCounterterm.thm_mcgr_conformal_tt_decomposition_and_starobinsky_r2_cure`
2. `Vibe.MultivertexCurvedGribovAndReggeSofteningCounterterm.thm_mcgr_zero_quartic_coupled_gribov_cascade_and_neuberger_zero`
3. `Vibe.MultivertexCurvedGribovAndReggeSofteningCounterterm.thm_mcgr_master_scope_boundary`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false
set_option linter.unusedVariables true
set_option linter.unusedTactic true

@[expose] public section

noncomputable section

namespace Vibe
namespace MultivertexCurvedGribovAndReggeSofteningCounterterm

open scoped BigOperators Matrix

/-! ## Section 1: Exact `4 + 1 + 3 = 8` Irreducible Decomposition and Starobinsky `R²` Counterterm -/

/-- Four unnormalized odd-parity antipodal-difference gauge translation basis vectors in `ℝ⁸`
    (`e_{2μ} - e_{2μ+1}`, each with squared Euclidean norm `2`). -/
def gaugeBasisVec : Fin 4 → Fin 8 → ℝ
  | ⟨0, _⟩ => ![1, -1, 0, 0, 0, 0, 0, 0]
  | ⟨1, _⟩ => ![0, 0, 1, -1, 0, 0, 0, 0]
  | ⟨2, _⟩ => ![0, 0, 0, 0, 1, -1, 0, 0]
  | ⟨3, _⟩ => ![0, 0, 0, 0, 0, 0, 1, -1]

/-- Unnormalized 1D Gibbons-Hawking-Perry (GHP) conformal breathing basis vector in `ℝ⁸`
    (`(1, 1, 1, 1, 1, 1, 1, 1)`, squared Euclidean norm `8`). -/
def conformalBasisVec : Fin 8 → ℝ :=
  ![1, 1, 1, 1, 1, 1, 1, 1]

/-- Three unnormalized even-parity traceless quadrupole (transverse-traceless, TT) graviton basis
    vectors in `ℝ⁸` (each with squared Euclidean norm `8`), matching `buildEightRayIrreducibleBases`. -/
def ttBasisVec : Fin 3 → Fin 8 → ℝ
  | ⟨0, _⟩ => ![1, 1, -1, -1, 1, 1, -1, -1]
  | ⟨1, _⟩ => ![1, 1, 1, 1, -1, -1, -1, -1]
  | ⟨2, _⟩ => ![1, 1, -1, -1, -1, -1, 1, 1]

/-- Indexed unnormalized orthogonal `4 + 1 + 3 = 8` basis vector family on `ℝ⁸`. -/
def eightRayUnnormCol : Fin 8 → Fin 8 → ℝ
  | ⟨0, _⟩ => gaugeBasisVec ⟨0, by decide⟩
  | ⟨1, _⟩ => gaugeBasisVec ⟨1, by decide⟩
  | ⟨2, _⟩ => gaugeBasisVec ⟨2, by decide⟩
  | ⟨3, _⟩ => gaugeBasisVec ⟨3, by decide⟩
  | ⟨4, _⟩ => conformalBasisVec
  | ⟨5, _⟩ => ttBasisVec ⟨0, by decide⟩
  | ⟨6, _⟩ => ttBasisVec ⟨1, by decide⟩
  | ⟨7, _⟩ => ttBasisVec ⟨2, by decide⟩

/-- Normalization scale factor `1 / √2` (gauge columns `0..3`) or `1 / √8` (conformal & TT columns `4..7`). -/
def eightRayColScale : Fin 8 → ℝ
  | ⟨0, _⟩ => 1 / Real.sqrt 2
  | ⟨1, _⟩ => 1 / Real.sqrt 2
  | ⟨2, _⟩ => 1 / Real.sqrt 2
  | ⟨3, _⟩ => 1 / Real.sqrt 2
  | ⟨4, _⟩ => 1 / Real.sqrt 8
  | ⟨5, _⟩ => 1 / Real.sqrt 8
  | ⟨6, _⟩ => 1 / Real.sqrt 8
  | ⟨7, _⟩ => 1 / Real.sqrt 8

/-- Orthonormal `8 × 8` change-of-basis matrix `Q` whose columns are the 4 normalized gauge modes
    (`0..3`), 1 normalized GHP conformal breathing mode (`4`), and 3 normalized TT graviton modes
    (`5..7`). -/
def eightRayOrthonormalBasis : Matrix (Fin 8) (Fin 8) ℝ :=
  Matrix.of fun r c => eightRayColScale c * eightRayUnnormCol c r

/-- Orthogonal projection of `v ∈ ℝ⁸` onto the 4D gauge subspace. -/
def projectGauge (v : Fin 8 → ℝ) : Fin 8 → ℝ :=
  ∑ μ : Fin 4, (dotProduct v (gaugeBasisVec μ) / 2) • gaugeBasisVec μ

/-- Orthogonal projection of `v ∈ ℝ⁸` onto the 1D GHP conformal breathing ray. -/
def projectConformal (v : Fin 8 → ℝ) : Fin 8 → ℝ :=
  (dotProduct v conformalBasisVec / 8) • conformalBasisVec

/-- Orthogonal projection of `v ∈ ℝ⁸` onto the 3D TT graviton subspace. -/
def projectTT (v : Fin 8 → ℝ) : Fin 8 → ℝ :=
  ∑ k : Fin 3, (dotProduct v (ttBasisVec k) / 8) • ttBasisVec k

/-- Integrated Starobinsky curvature-squared counterterm `+c_R (E(t) - κ₀ V(t))² / V(t)` evaluated
    along a smooth 1D deformation `t ↦ (E(t), V(t))`. -/
def starobinskyCounterterm (cR κ₀ : ℝ) (E V : ℝ → ℝ) (t : ℝ) : ℝ :=
  cR * (E t - κ₀ * V t) ^ 2 / V t

/-- Exact analytical first directional derivative of `starobinskyCounterterm cR κ₀ E V`. -/
def starobinskyFirstDeriv (cR κ₀ : ℝ) (E V E' V' : ℝ → ℝ) (t : ℝ) : ℝ :=
  cR * (E t - κ₀ * V t) * (2 * V t * (E' t - κ₀ * V' t) - (E t - κ₀ * V t) * V' t) / (V t) ^ 2

/-- On-shell rank-1 positive-semidefinite Starobinsky `R²` Hessian update `+(2 c_R / V) u uᵀ` on `ℝ⁸`. -/
def starobinskyRankOneUpdate (cR V : ℝ) (u : Fin 8 → ℝ) : Matrix (Fin 8) (Fin 8) ℝ :=
  Matrix.of fun i j => (2 * cR / V) * u i * u j

/-- Concrete symmetric `8 × 8` Hessian built from eigenvalues `(λ_g, λ_conf, λ_TT)` in the exact
    `4 + 1 + 3` irreducible basis (`Q * diag(...) * Qᵀ`). -/
def irreducibleDiagonalHessian (lamG lamConf lamTT : ℝ) : Matrix (Fin 8) (Fin 8) ℝ :=
  eightRayOrthonormalBasis *
    Matrix.diagonal ![lamG, lamG, lamG, lamG, lamConf, lamTT, lamTT, lamTT] *
    eightRayOrthonormalBasisᵀ

private lemma dotProduct_fin8 (u v : Fin 8 → ℝ) :
    dotProduct u v =
      u 0 * v 0 + u 1 * v 1 + u 2 * v 2 + u 3 * v 3 +
      u 4 * v 4 + u 5 * v 5 + u 6 * v 6 + u 7 * v 7 := by
  simp only [dotProduct, Fin.sum_univ_eight]

private lemma eightRay_basis_norms_and_orthogonality :
    (∀ μ : Fin 4, dotProduct (gaugeBasisVec μ) (gaugeBasisVec μ) = 2) ∧
    (∀ μ ν : Fin 4, μ ≠ ν → dotProduct (gaugeBasisVec μ) (gaugeBasisVec ν) = 0) ∧
    dotProduct conformalBasisVec conformalBasisVec = 8 ∧
    (∀ k : Fin 3, dotProduct (ttBasisVec k) (ttBasisVec k) = 8) ∧
    (∀ k l : Fin 3, k ≠ l → dotProduct (ttBasisVec k) (ttBasisVec l) = 0) ∧
    (∀ μ : Fin 4, dotProduct (gaugeBasisVec μ) conformalBasisVec = 0) ∧
    (∀ μ : Fin 4, ∀ k : Fin 3, dotProduct (gaugeBasisVec μ) (ttBasisVec k) = 0) ∧
    (∀ k : Fin 3, dotProduct conformalBasisVec (ttBasisVec k) = 0) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro μ
    fin_cases μ <;> norm_num [dotProduct_fin8, gaugeBasisVec]
  · intro μ ν hne
    fin_cases μ <;> fin_cases ν <;>
      first
      | exact absurd rfl hne
      | norm_num [dotProduct_fin8, gaugeBasisVec]
  · norm_num [dotProduct_fin8, conformalBasisVec]
  · intro k
    fin_cases k <;> norm_num [dotProduct_fin8, ttBasisVec]
  · intro k l hne
    fin_cases k <;> fin_cases l <;>
      first
      | exact absurd rfl hne
      | norm_num [dotProduct_fin8, ttBasisVec]
  · intro μ
    fin_cases μ <;> norm_num [dotProduct_fin8, gaugeBasisVec, conformalBasisVec]
  · intro μ k
    fin_cases μ <;> fin_cases k <;> norm_num [dotProduct_fin8, gaugeBasisVec, ttBasisVec]
  · intro k
    fin_cases k <;> norm_num [dotProduct_fin8, conformalBasisVec, ttBasisVec]

private lemma eightRayUnnormCol_eq_gauge (i : Fin 8) (hi : i.val < 4) :
    eightRayUnnormCol i = gaugeBasisVec ⟨i.val, hi⟩ := by
  rcases i with ⟨val, hlt⟩
  dsimp only at hi
  match val with
  | 0 | 1 | 2 | 3 => rfl
  | _ + 4 => omega

private lemma eightRayUnnormCol_eq_conf (i : Fin 8) (hi : i.val = 4) :
    eightRayUnnormCol i = conformalBasisVec := by
  rcases i with ⟨val, hlt⟩
  have hVal : val = 4 := hi
  subst hVal
  rfl

private lemma eightRayUnnormCol_eq_tt (i : Fin 8) (hi : 5 ≤ i.val) :
    eightRayUnnormCol i = ttBasisVec ⟨i.val - 5, by omega⟩ := by
  rcases i with ⟨val, hlt⟩
  dsimp only at hi
  match val with
  | 5 | 6 | 7 => rfl
  | 0 | 1 | 2 | 3 | 4 => omega
  | _ + 8 => omega

private lemma eightRayUnnormCol_dot (i j : Fin 8) :
    dotProduct (eightRayUnnormCol i) (eightRayUnnormCol j) =
      if i = j then (if i.val < 4 then 2 else 8) else 0 := by
  have hB := eightRay_basis_norms_and_orthogonality
  by_cases hi : i.val < 4
  · rw [eightRayUnnormCol_eq_gauge i hi]
    by_cases hj : j.val < 4
    · rw [eightRayUnnormCol_eq_gauge j hj]
      by_cases hEq : i = j
      · subst hEq
        simp only [↓reduceIte, hi]
        exact hB.1 ⟨i.val, hi⟩
      · simp only [hEq, ↓reduceIte]
        exact hB.2.1 ⟨i.val, hi⟩ ⟨j.val, hj⟩ (fun h => hEq (Fin.ext (by simpa using congrArg Fin.val h)))
    · have hNe : i ≠ j := fun h => hj (h ▸ hi)
      simp only [hNe, ↓reduceIte]
      by_cases hj4 : j.val = 4
      · rw [eightRayUnnormCol_eq_conf j hj4]
        exact hB.2.2.2.2.2.1 ⟨i.val, hi⟩
      · have hj5 : 5 ≤ j.val := by omega
        rw [eightRayUnnormCol_eq_tt j hj5]
        exact hB.2.2.2.2.2.2.1 ⟨i.val, hi⟩ ⟨j.val - 5, by omega⟩
  · by_cases hi4 : i.val = 4
    · rw [eightRayUnnormCol_eq_conf i hi4]
      by_cases hj : j.val < 4
      · have hNe : i ≠ j := fun h => hi (h ▸ hj)
        simp only [hNe, ↓reduceIte]
        rw [eightRayUnnormCol_eq_gauge j hj, dotProduct_comm]
        exact hB.2.2.2.2.2.1 ⟨j.val, hj⟩
      · by_cases hj4 : j.val = 4
        · have hEq : i = j := Fin.ext (hi4.trans hj4.symm)
          rw [eightRayUnnormCol_eq_conf j hj4]
          subst hEq
          simp only [↓reduceIte, hi]
          exact hB.2.2.1
        · have hNe : i ≠ j := fun h => hj4 (h ▸ hi4)
          have hj5 : 5 ≤ j.val := by omega
          simp only [hNe, ↓reduceIte]
          rw [eightRayUnnormCol_eq_tt j hj5]
          exact hB.2.2.2.2.2.2.2 ⟨j.val - 5, by omega⟩
    · have hi5 : 5 ≤ i.val := by omega
      rw [eightRayUnnormCol_eq_tt i hi5]
      by_cases hj : j.val < 4
      · have hNe : i ≠ j := fun h => hi (h ▸ hj)
        simp only [hNe, ↓reduceIte]
        rw [eightRayUnnormCol_eq_gauge j hj, dotProduct_comm]
        exact hB.2.2.2.2.2.2.1 ⟨j.val, hj⟩ ⟨i.val - 5, by omega⟩
      · by_cases hj4 : j.val = 4
        · have hNe : i ≠ j := fun h => hi4 (h ▸ hj4)
          simp only [hNe, ↓reduceIte]
          rw [eightRayUnnormCol_eq_conf j hj4, dotProduct_comm]
          exact hB.2.2.2.2.2.2.2 ⟨i.val - 5, by omega⟩
        · have hj5 : 5 ≤ j.val := by omega
          rw [eightRayUnnormCol_eq_tt j hj5]
          by_cases hEq : i = j
          · subst hEq
            simp only [↓reduceIte, hi]
            exact hB.2.2.2.1 ⟨i.val - 5, by omega⟩
          · simp only [hEq, ↓reduceIte]
            exact hB.2.2.2.2.1 ⟨i.val - 5, by omega⟩ ⟨j.val - 5, by omega⟩
              (fun h => hEq (Fin.ext (by
                have hVal : i.val - 5 = j.val - 5 := congrArg Fin.val h
                omega)))

private lemma eightRay_transpose_mulVec (v : Fin 8 → ℝ) (i : Fin 8) :
    (eightRayOrthonormalBasisᵀ *ᵥ v) i =
      eightRayColScale i * dotProduct (eightRayUnnormCol i) v := by
  simp only [Matrix.mulVec, Matrix.transpose_apply, eightRayOrthonormalBasis,
    Matrix.of_apply, dotProduct_fin8]
  ring

private lemma eightRay_orthonormal_matrix_identities :
    eightRayOrthonormalBasisᵀ * eightRayOrthonormalBasis = 1 ∧
    eightRayOrthonormalBasis * eightRayOrthonormalBasisᵀ = 1 := by
  have hSq2 : (Real.sqrt 2) ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hSq8 : (Real.sqrt 8) ^ 2 = 8 := Real.sq_sqrt (by norm_num)
  have h2Ne : Real.sqrt 2 ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr (by norm_num))
  have h8Ne : Real.sqrt 8 ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr (by norm_num))
  have hLeft : eightRayOrthonormalBasisᵀ * eightRayOrthonormalBasis = 1 := by
    ext i j
    have hMulEntry :
        (eightRayOrthonormalBasisᵀ * eightRayOrthonormalBasis) i j =
          eightRayColScale i * eightRayColScale j *
            dotProduct (eightRayUnnormCol i) (eightRayUnnormCol j) := by
      simp only [Matrix.mul_apply, Matrix.transpose_apply, eightRayOrthonormalBasis,
        Matrix.of_apply, dotProduct_fin8, Fin.sum_univ_eight]
      ring
    rw [hMulEntry, eightRayUnnormCol_dot i j, Matrix.one_apply]
    by_cases hEq : i = j
    · subst hEq
      simp only [↓reduceIte]
      fin_cases i <;>
        (simp only [eightRayColScale, Nat.reduceLT, ↓reduceIte];
         field_simp [h2Ne, h8Ne];
         linarith [hSq2, hSq8])
    · simp only [hEq, ↓reduceIte, mul_zero]
  have hDetSq : eightRayOrthonormalBasis.det * eightRayOrthonormalBasis.det = 1 := by
    have h := congrArg Matrix.det hLeft
    simpa [Matrix.det_mul, Matrix.det_transpose, Matrix.det_one] using h
  have hUnit : IsUnit eightRayOrthonormalBasis.det :=
    isUnit_iff_exists_inv.mpr ⟨eightRayOrthonormalBasis.det, hDetSq⟩
  have hInv : eightRayOrthonormalBasis⁻¹ = eightRayOrthonormalBasisᵀ := by
    calc
      eightRayOrthonormalBasis⁻¹ =
          (1 : Matrix (Fin 8) (Fin 8) ℝ) * eightRayOrthonormalBasis⁻¹ := (Matrix.one_mul _).symm
      _ = (eightRayOrthonormalBasisᵀ * eightRayOrthonormalBasis) * eightRayOrthonormalBasis⁻¹ := by
        rw [hLeft]
      _ = eightRayOrthonormalBasisᵀ * (eightRayOrthonormalBasis * eightRayOrthonormalBasis⁻¹) :=
        Matrix.mul_assoc _ _ _
      _ = eightRayOrthonormalBasisᵀ * (1 : Matrix (Fin 8) (Fin 8) ℝ) := by
        rw [Matrix.mul_nonsing_inv eightRayOrthonormalBasis hUnit]
      _ = eightRayOrthonormalBasisᵀ := Matrix.mul_one _
  have hRight : eightRayOrthonormalBasis * eightRayOrthonormalBasisᵀ = 1 := by
    rw [← hInv, Matrix.mul_nonsing_inv eightRayOrthonormalBasis hUnit]
  exact ⟨hLeft, hRight⟩

private lemma eightRay_completeness_and_parseval (v : Fin 8 → ℝ) :
    projectGauge v + projectConformal v + projectTT v = v ∧
    dotProduct v v =
      (∑ μ : Fin 4, (dotProduct v (gaugeBasisVec μ)) ^ 2) / 2 +
      (dotProduct v conformalBasisVec) ^ 2 / 8 +
      (∑ k : Fin 3, (dotProduct v (ttBasisVec k)) ^ 2) / 8 := by
  have hG0 : dotProduct v (gaugeBasisVec ⟨0, by decide⟩) = v 0 - v 1 := by
    simp only [dotProduct_fin8, gaugeBasisVec, Matrix.cons_val_zero, Matrix.cons_val_one,
      Matrix.cons_val]
    ring
  have hG1 : dotProduct v (gaugeBasisVec ⟨1, by decide⟩) = v 2 - v 3 := by
    simp only [dotProduct_fin8, gaugeBasisVec, Matrix.cons_val_zero, Matrix.cons_val_one,
      Matrix.cons_val]
    ring
  have hG2 : dotProduct v (gaugeBasisVec ⟨2, by decide⟩) = v 4 - v 5 := by
    simp only [dotProduct_fin8, gaugeBasisVec, Matrix.cons_val_zero, Matrix.cons_val_one,
      Matrix.cons_val]
    ring
  have hG3 : dotProduct v (gaugeBasisVec ⟨3, by decide⟩) = v 6 - v 7 := by
    simp only [dotProduct_fin8, gaugeBasisVec, Matrix.cons_val_zero, Matrix.cons_val_one,
      Matrix.cons_val]
    ring
  have hC : dotProduct v conformalBasisVec =
      v 0 + v 1 + v 2 + v 3 + v 4 + v 5 + v 6 + v 7 := by
    simp only [dotProduct_fin8, conformalBasisVec, Matrix.cons_val_zero, Matrix.cons_val_one,
      Matrix.cons_val]
    ring
  have hT0 : dotProduct v (ttBasisVec ⟨0, by decide⟩) =
      v 0 + v 1 - v 2 - v 3 + v 4 + v 5 - v 6 - v 7 := by
    simp only [dotProduct_fin8, ttBasisVec, Matrix.cons_val_zero, Matrix.cons_val_one,
      Matrix.cons_val]
    ring
  have hT1 : dotProduct v (ttBasisVec ⟨1, by decide⟩) =
      v 0 + v 1 + v 2 + v 3 - v 4 - v 5 - v 6 - v 7 := by
    simp only [dotProduct_fin8, ttBasisVec, Matrix.cons_val_zero, Matrix.cons_val_one,
      Matrix.cons_val]
    ring
  have hT2 : dotProduct v (ttBasisVec ⟨2, by decide⟩) =
      v 0 + v 1 - v 2 - v 3 - v 4 - v 5 + v 6 + v 7 := by
    simp only [dotProduct_fin8, ttBasisVec, Matrix.cons_val_zero, Matrix.cons_val_one,
      Matrix.cons_val]
    ring
  constructor
  · ext r
    simp only [Pi.add_apply, projectGauge, projectConformal, projectTT,
      Fin.sum_univ_four, Fin.sum_univ_three, Pi.smul_apply, smul_eq_mul]
    change (dotProduct v (gaugeBasisVec ⟨0, by decide⟩) / 2) * gaugeBasisVec ⟨0, by decide⟩ r +
        (dotProduct v (gaugeBasisVec ⟨1, by decide⟩) / 2) * gaugeBasisVec ⟨1, by decide⟩ r +
        (dotProduct v (gaugeBasisVec ⟨2, by decide⟩) / 2) * gaugeBasisVec ⟨2, by decide⟩ r +
        (dotProduct v (gaugeBasisVec ⟨3, by decide⟩) / 2) * gaugeBasisVec ⟨3, by decide⟩ r +
        (dotProduct v conformalBasisVec / 8) * conformalBasisVec r +
        ((dotProduct v (ttBasisVec ⟨0, by decide⟩) / 8) * ttBasisVec ⟨0, by decide⟩ r +
          (dotProduct v (ttBasisVec ⟨1, by decide⟩) / 8) * ttBasisVec ⟨1, by decide⟩ r +
          (dotProduct v (ttBasisVec ⟨2, by decide⟩) / 8) * ttBasisVec ⟨2, by decide⟩ r) = v r
    rw [hG0, hG1, hG2, hG3, hC, hT0, hT1, hT2]
    fin_cases r
    · rw [show (⟨0, by decide⟩ : Fin 8) = 0 from rfl]; norm_num [gaugeBasisVec, conformalBasisVec, ttBasisVec]; ring
    · rw [show (⟨1, by decide⟩ : Fin 8) = 1 from rfl]; norm_num [gaugeBasisVec, conformalBasisVec, ttBasisVec]; ring
    · rw [show (⟨2, by decide⟩ : Fin 8) = 2 from rfl]; norm_num [gaugeBasisVec, conformalBasisVec, ttBasisVec]; ring
    · rw [show (⟨3, by decide⟩ : Fin 8) = 3 from rfl]; norm_num [gaugeBasisVec, conformalBasisVec, ttBasisVec]; ring
    · rw [show (⟨4, by decide⟩ : Fin 8) = 4 from rfl]; norm_num [gaugeBasisVec, conformalBasisVec, ttBasisVec]; ring
    · rw [show (⟨5, by decide⟩ : Fin 8) = 5 from rfl]; norm_num [gaugeBasisVec, conformalBasisVec, ttBasisVec]; ring
    · rw [show (⟨6, by decide⟩ : Fin 8) = 6 from rfl]; norm_num [gaugeBasisVec, conformalBasisVec, ttBasisVec]; ring
    · rw [show (⟨7, by decide⟩ : Fin 8) = 7 from rfl]; norm_num [gaugeBasisVec, conformalBasisVec, ttBasisVec]; ring
  · rw [dotProduct_fin8, Fin.sum_univ_four, Fin.sum_univ_three]
    change v 0 * v 0 + v 1 * v 1 + v 2 * v 2 + v 3 * v 3 +
        v 4 * v 4 + v 5 * v 5 + v 6 * v 6 + v 7 * v 7 =
      (dotProduct v (gaugeBasisVec ⟨0, by decide⟩) ^ 2 +
        dotProduct v (gaugeBasisVec ⟨1, by decide⟩) ^ 2 +
        dotProduct v (gaugeBasisVec ⟨2, by decide⟩) ^ 2 +
        dotProduct v (gaugeBasisVec ⟨3, by decide⟩) ^ 2) / 2 +
      dotProduct v conformalBasisVec ^ 2 / 8 +
      (dotProduct v (ttBasisVec ⟨0, by decide⟩) ^ 2 +
        dotProduct v (ttBasisVec ⟨1, by decide⟩) ^ 2 +
        dotProduct v (ttBasisVec ⟨2, by decide⟩) ^ 2) / 8
    rw [hG0, hG1, hG2, hG3, hC, hT0, hT1, hT2]
    ring

private lemma hasDerivAt_starobinskyCounterterm
    (cR κ₀ t : ℝ) (E V : ℝ → ℝ) (e' v' : ℝ)
    (hE : HasDerivAt E e' t) (hV : HasDerivAt V v' t) (hVNe : V t ≠ 0) :
    HasDerivAt (starobinskyCounterterm cR κ₀ E V)
      (cR * (E t - κ₀ * V t) * (2 * V t * (e' - κ₀ * v') - (E t - κ₀ * V t) * v') / (V t) ^ 2) t := by
  unfold starobinskyCounterterm
  have hDiff : HasDerivAt (fun s => E s - κ₀ * V s) (e' - κ₀ * v') t :=
    hE.sub (hV.const_mul κ₀)
  have hSq : HasDerivAt (fun s => (E s - κ₀ * V s) ^ 2)
      (2 * (E t - κ₀ * V t) ^ (2 - 1) * (e' - κ₀ * v')) t :=
    hDiff.pow 2
  have hNum : HasDerivAt (fun s => cR * (E s - κ₀ * V s) ^ 2)
      (cR * (2 * (E t - κ₀ * V t) ^ (2 - 1) * (e' - κ₀ * v'))) t :=
    hSq.const_mul cR
  have hQuot := hNum.div hV hVNe
  convert hQuot using 1
  field_simp [hVNe]
  ring

private lemma hasDerivAt_starobinsky_onshell_first_and_second
    (cR κ₀ : ℝ) (E V E' V' : ℝ → ℝ) (e'' v'' : ℝ)
    (hE : HasDerivAt E (E' 0) 0) (hV : HasDerivAt V (V' 0) 0)
    (hE' : HasDerivAt E' e'' 0) (hV' : HasDerivAt V' v'' 0)
    (hV0 : V 0 ≠ 0) (hOnShell : E 0 = κ₀ * V 0) :
    starobinskyCounterterm cR κ₀ E V 0 = 0 ∧
    HasDerivAt (starobinskyCounterterm cR κ₀ E V) 0 0 ∧
    (∀ (SRegge : ℝ → ℝ) (s' : ℝ),
      HasDerivAt SRegge s' 0 →
      HasDerivAt (fun t => SRegge t + starobinskyCounterterm cR κ₀ E V t) s' 0) ∧
    HasDerivAt (starobinskyFirstDeriv cR κ₀ E V E' V')
      ((2 * cR / V 0) * (E' 0 - κ₀ * V' 0) ^ 2) 0 := by
  have hZeroVal : starobinskyCounterterm cR κ₀ E V 0 = 0 := by
    unfold starobinskyCounterterm
    rw [hOnShell, sub_self]
    simp
  have hFirst0 : HasDerivAt (starobinskyCounterterm cR κ₀ E V) 0 0 := by
    have hRaw := hasDerivAt_starobinskyCounterterm cR κ₀ 0 E V (E' 0) (V' 0) hE hV hV0
    convert hRaw using 1
    rw [hOnShell, sub_self]
    simp
  have hStationary : ∀ (SRegge : ℝ → ℝ) (s' : ℝ),
      HasDerivAt SRegge s' 0 →
      HasDerivAt (fun t => SRegge t + starobinskyCounterterm cR κ₀ E V t) s' 0 := by
    intro SRegge s' hS
    have hAdd : HasDerivAt (fun t => SRegge t + starobinskyCounterterm cR κ₀ E V t) (s' + 0) 0 :=
      hS.add hFirst0
    rwa [add_zero] at hAdd
  have hSecond0 : HasDerivAt (starobinskyFirstDeriv cR κ₀ E V E' V')
      ((2 * cR / V 0) * (E' 0 - κ₀ * V' 0) ^ 2) 0 := by
    unfold starobinskyFirstDeriv
    have hD : HasDerivAt (fun t => E t - κ₀ * V t) (E' 0 - κ₀ * V' 0) 0 :=
      hE.sub (hV.const_mul κ₀)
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
        HasDerivAt (fun t => cR * (E t - κ₀ * V t) * (2 * V t * (E' t - κ₀ * V' t) - (E t - κ₀ * V t) * V' t))
          ((cR * (E' 0 - κ₀ * V' 0)) * (2 * V 0 * (E' 0 - κ₀ * V' 0) - (E 0 - κ₀ * V 0) * V' 0) +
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
  exact ⟨hZeroVal, hFirst0, hStationary, hSecond0⟩

private lemma starobinskyRankOneUpdate_properties
    (H : Matrix (Fin 8) (Fin 8) ℝ) (hHSymm : Hᵀ = H)
    (cR V : ℝ) (hcR : 0 < cR) (hV : 0 < V) (u : Fin 8 → ℝ) :
    (H + starobinskyRankOneUpdate cR V u)ᵀ = H + starobinskyRankOneUpdate cR V u ∧
    (∀ v : Fin 8 → ℝ,
      starobinskyRankOneUpdate cR V u *ᵥ v = ((2 * cR / V) * dotProduct u v) • u ∧
      dotProduct v (starobinskyRankOneUpdate cR V u *ᵥ v) = (2 * cR / V) * (dotProduct u v) ^ 2 ∧
      0 ≤ dotProduct v (starobinskyRankOneUpdate cR V u *ᵥ v)) ∧
    (∀ v : Fin 8 → ℝ, dotProduct u v = 0 →
      starobinskyRankOneUpdate cR V u *ᵥ v = 0 ∧
      (H + starobinskyRankOneUpdate cR V u) *ᵥ v = H *ᵥ v ∧
      dotProduct v ((H + starobinskyRankOneUpdate cR V u) *ᵥ v) = dotProduct v (H *ᵥ v)) ∧
    (∀ v : Fin 8 → ℝ, dotProduct u v ≠ 0 →
      dotProduct v (H *ᵥ v) < dotProduct v ((H + starobinskyRankOneUpdate cR V u) *ᵥ v)) := by
  have hDeltaSymm : (starobinskyRankOneUpdate cR V u)ᵀ = starobinskyRankOneUpdate cR V u := by
    ext i j
    simp only [Matrix.transpose_apply, starobinskyRankOneUpdate, Matrix.of_apply]
    ring
  have hSumSymm : (H + starobinskyRankOneUpdate cR V u)ᵀ = H + starobinskyRankOneUpdate cR V u := by
    rw [Matrix.transpose_add, hHSymm, hDeltaSymm]
  have hMulVec : ∀ v : Fin 8 → ℝ,
      starobinskyRankOneUpdate cR V u *ᵥ v = ((2 * cR / V) * dotProduct u v) • u := by
    intro v
    ext i
    simp only [Matrix.mulVec, starobinskyRankOneUpdate, Matrix.of_apply, Pi.smul_apply,
      smul_eq_mul, dotProduct_fin8]
    ring
  have hQuad : ∀ v : Fin 8 → ℝ,
      dotProduct v (starobinskyRankOneUpdate cR V u *ᵥ v) = (2 * cR / V) * (dotProduct u v) ^ 2 := by
    intro v
    rw [hMulVec v, dotProduct_smul, smul_eq_mul]
    have hComm : dotProduct v u = dotProduct u v := dotProduct_comm v u
    rw [hComm]
    ring
  have hCoeffPos : 0 < 2 * cR / V := div_pos (by linarith) hV
  have hNonneg : ∀ v : Fin 8 → ℝ, 0 ≤ dotProduct v (starobinskyRankOneUpdate cR V u *ᵥ v) := by
    intro v
    rw [hQuad v]
    exact mul_nonneg hCoeffPos.le (sq_nonneg _)
  have hOrth : ∀ v : Fin 8 → ℝ, dotProduct u v = 0 →
      starobinskyRankOneUpdate cR V u *ᵥ v = 0 ∧
      (H + starobinskyRankOneUpdate cR V u) *ᵥ v = H *ᵥ v ∧
      dotProduct v ((H + starobinskyRankOneUpdate cR V u) *ᵥ v) = dotProduct v (H *ᵥ v) := by
    intro v hUV
    have hZero : starobinskyRankOneUpdate cR V u *ᵥ v = 0 := by
      rw [hMulVec v, hUV, mul_zero, zero_smul]
    have hAdd : (H + starobinskyRankOneUpdate cR V u) *ᵥ v = H *ᵥ v := by
      rw [Matrix.add_mulVec, hZero, add_zero]
    exact ⟨hZero, hAdd, by rw [hAdd]⟩
  have hLift : ∀ v : Fin 8 → ℝ, dotProduct u v ≠ 0 →
      dotProduct v (H *ᵥ v) < dotProduct v ((H + starobinskyRankOneUpdate cR V u) *ᵥ v) := by
    intro v hUV
    rw [Matrix.add_mulVec, dotProduct_add, hQuad v]
    have hPos : 0 < (2 * cR / V) * (dotProduct u v) ^ 2 :=
      mul_pos hCoeffPos (sq_pos_of_ne_zero hUV)
    linarith
  exact ⟨hSumSymm, fun v => ⟨hMulVec v, hQuad v, hNonneg v⟩, hOrth, hLift⟩

private lemma starobinsky_conformal_cure_witness :
    let H₀ := irreducibleDiagonalHessian (1 / 1000) (-(1 / 2)) 2
    let Htot := H₀ + starobinskyRankOneUpdate (1 / 4) 1 conformalBasisVec
    H₀ᵀ = H₀ ∧
    Htotᵀ = Htot ∧
    dotProduct conformalBasisVec (H₀ *ᵥ conformalBasisVec) / 8 = -(1 / 2) ∧
    dotProduct conformalBasisVec (Htot *ᵥ conformalBasisVec) / 8 = 7 / 2 ∧
    dotProduct conformalBasisVec (H₀ *ᵥ conformalBasisVec) / 8 < 0 ∧
    0 < dotProduct conformalBasisVec (Htot *ᵥ conformalBasisVec) / 8 ∧
    (∀ k : Fin 3,
      dotProduct (ttBasisVec k) (H₀ *ᵥ ttBasisVec k) / 8 = 2 ∧
      dotProduct (ttBasisVec k) (Htot *ᵥ ttBasisVec k) / 8 = 2) ∧
    (∀ μ : Fin 4,
      dotProduct (gaugeBasisVec μ) (H₀ *ᵥ gaugeBasisVec μ) / 2 = 1 / 1000 ∧
      dotProduct (gaugeBasisVec μ) (Htot *ᵥ gaugeBasisVec μ) / 2 = 1 / 1000) := by
  dsimp only
  set D : Matrix (Fin 8) (Fin 8) ℝ :=
    Matrix.diagonal ![1 / 1000, 1 / 1000, 1 / 1000, 1 / 1000, -(1 / 2), 2, 2, 2]
  set Q := eightRayOrthonormalBasis
  set H₀ := irreducibleDiagonalHessian (1 / 1000) (-(1 / 2)) 2
  set Htot := H₀ + starobinskyRankOneUpdate (1 / 4) 1 conformalBasisVec
  have hHSymm : H₀ᵀ = H₀ := by
    change (Q * D * Qᵀ)ᵀ = Q * D * Qᵀ
    rw [Matrix.transpose_mul, Matrix.transpose_mul, Matrix.transpose_transpose,
      Matrix.diagonal_transpose, Matrix.mul_assoc]
  have hProps := starobinskyRankOneUpdate_properties H₀ hHSymm (1 / 4) 1 (by norm_num) (by norm_num)
    conformalBasisVec
  have hSq2 : (Real.sqrt 2) ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hSq8 : (Real.sqrt 8) ^ 2 = 8 := Real.sq_sqrt (by norm_num)
  have h2Ne : Real.sqrt 2 ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr (by norm_num))
  have h8Ne : Real.sqrt 8 ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr (by norm_num))
  have hQuadH0 : ∀ v : Fin 8 → ℝ,
      dotProduct v (H₀ *ᵥ v) =
        (1 / 1000 : ℝ) * ((Qᵀ *ᵥ v) 0 ^ 2 + (Qᵀ *ᵥ v) 1 ^ 2 + (Qᵀ *ᵥ v) 2 ^ 2 + (Qᵀ *ᵥ v) 3 ^ 2) +
        (-(1 / 2) : ℝ) * (Qᵀ *ᵥ v) 4 ^ 2 +
        (2 : ℝ) * ((Qᵀ *ᵥ v) 5 ^ 2 + (Qᵀ *ᵥ v) 6 ^ 2 + (Qᵀ *ᵥ v) 7 ^ 2) := by
    intro v
    change dotProduct v ((Q * D * Qᵀ) *ᵥ v) = _
    rw [← Matrix.mulVec_mulVec, ← Matrix.mulVec_mulVec, Matrix.dotProduct_mulVec,
      ← Matrix.mulVec_transpose]
    simp only [D, Matrix.mulVec_diagonal, dotProduct_fin8, Matrix.cons_val_zero,
      Matrix.cons_val_one, Matrix.cons_val]
    ring
  have hQT_col : ∀ (c j : Fin 8),
      (Qᵀ *ᵥ eightRayUnnormCol c) j =
        if j = c then (if j.val < 4 then Real.sqrt 2 else Real.sqrt 8) else 0 := by
    intro c j
    rw [eightRay_transpose_mulVec, eightRayUnnormCol_dot j c]
    by_cases hEq : j = c
    · subst hEq
      simp only [↓reduceIte]
      fin_cases j <;>
        (simp only [eightRayColScale, Nat.reduceLT, ↓reduceIte];
         field_simp [h2Ne, h8Ne];
         linarith [hSq2, hSq8])
    · simp only [hEq, ↓reduceIte, mul_zero]
  have hQuadCol : ∀ c : Fin 8,
      dotProduct (eightRayUnnormCol c) (H₀ *ᵥ eightRayUnnormCol c) =
        match c.val with
        | 0 => 2 / 1000
        | 1 => 2 / 1000
        | 2 => 2 / 1000
        | 3 => 2 / 1000
        | 4 => -(4 : ℝ)
        | 5 => 16
        | 6 => 16
        | _ => 16 := by
    intro c
    rw [hQuadH0 (eightRayUnnormCol c)]
    fin_cases c <;>
      (simp only [hQT_col]; norm_num [hSq2, hSq8])
  have hConfBare : dotProduct conformalBasisVec (H₀ *ᵥ conformalBasisVec) / 8 = -(1 / 2) := by
    have h4 := hQuadCol ⟨4, by decide⟩
    change dotProduct conformalBasisVec (H₀ *ᵥ conformalBasisVec) = -(4 : ℝ) at h4
    linarith
  have hConfTot : dotProduct conformalBasisVec (Htot *ᵥ conformalBasisVec) / 8 = 7 / 2 := by
    have hDelta := (hProps.2.1 conformalBasisVec).2.1
    have hNorm := eightRay_basis_norms_and_orthogonality.2.2.1
    change dotProduct conformalBasisVec
      ((H₀ + starobinskyRankOneUpdate (1 / 4) 1 conformalBasisVec) *ᵥ conformalBasisVec) / 8 = 7 / 2
    rw [Matrix.add_mulVec, dotProduct_add, hDelta, hNorm]
    linarith [hConfBare]
  have hTT : ∀ k : Fin 3,
      dotProduct (ttBasisVec k) (H₀ *ᵥ ttBasisVec k) / 8 = 2 ∧
      dotProduct (ttBasisVec k) (Htot *ᵥ ttBasisVec k) / 8 = 2 := by
    intro k
    have hOrthK : dotProduct conformalBasisVec (ttBasisVec k) = 0 :=
      eightRay_basis_norms_and_orthogonality.2.2.2.2.2.2.2 k
    have hSame := (hProps.2.2.1 (ttBasisVec k) hOrthK).2.2
    have hBareK : dotProduct (ttBasisVec k) (H₀ *ᵥ ttBasisVec k) / 8 = 2 := by
      fin_cases k
      · have h5 := hQuadCol ⟨5, by decide⟩
        change dotProduct (ttBasisVec ⟨0, by decide⟩) (H₀ *ᵥ ttBasisVec ⟨0, by decide⟩) = 16 at h5
        linarith
      · have h6 := hQuadCol ⟨6, by decide⟩
        change dotProduct (ttBasisVec ⟨1, by decide⟩) (H₀ *ᵥ ttBasisVec ⟨1, by decide⟩) = 16 at h6
        linarith
      · have h7 := hQuadCol ⟨7, by decide⟩
        change dotProduct (ttBasisVec ⟨2, by decide⟩) (H₀ *ᵥ ttBasisVec ⟨2, by decide⟩) = 16 at h7
        linarith
    exact ⟨hBareK, by
      change dotProduct (ttBasisVec k)
        ((H₀ + starobinskyRankOneUpdate (1 / 4) 1 conformalBasisVec) *ᵥ ttBasisVec k) / 8 = 2
      rw [hSame, hBareK]⟩
  have hGauge : ∀ μ : Fin 4,
      dotProduct (gaugeBasisVec μ) (H₀ *ᵥ gaugeBasisVec μ) / 2 = 1 / 1000 ∧
      dotProduct (gaugeBasisVec μ) (Htot *ᵥ gaugeBasisVec μ) / 2 = 1 / 1000 := by
    intro μ
    have hOrthMu : dotProduct conformalBasisVec (gaugeBasisVec μ) = 0 := by
      rw [dotProduct_comm]
      exact eightRay_basis_norms_and_orthogonality.2.2.2.2.2.1 μ
    have hSame := (hProps.2.2.1 (gaugeBasisVec μ) hOrthMu).2.2
    have hBareMu : dotProduct (gaugeBasisVec μ) (H₀ *ᵥ gaugeBasisVec μ) / 2 = 1 / 1000 := by
      fin_cases μ
      · have h0 := hQuadCol ⟨0, by decide⟩
        change dotProduct (gaugeBasisVec ⟨0, by decide⟩) (H₀ *ᵥ gaugeBasisVec ⟨0, by decide⟩) = 2 / 1000 at h0
        linarith
      · have h1 := hQuadCol ⟨1, by decide⟩
        change dotProduct (gaugeBasisVec ⟨1, by decide⟩) (H₀ *ᵥ gaugeBasisVec ⟨1, by decide⟩) = 2 / 1000 at h1
        linarith
      · have h2 := hQuadCol ⟨2, by decide⟩
        change dotProduct (gaugeBasisVec ⟨2, by decide⟩) (H₀ *ᵥ gaugeBasisVec ⟨2, by decide⟩) = 2 / 1000 at h2
        linarith
      · have h3 := hQuadCol ⟨3, by decide⟩
        change dotProduct (gaugeBasisVec ⟨3, by decide⟩) (H₀ *ᵥ gaugeBasisVec ⟨3, by decide⟩) = 2 / 1000 at h3
        linarith
    exact ⟨hBareMu, by
      change dotProduct (gaugeBasisVec μ)
        ((H₀ + starobinskyRankOneUpdate (1 / 4) 1 conformalBasisVec) *ᵥ gaugeBasisVec μ) / 2 = 1 / 1000
      rw [hSame, hBareMu]⟩
  exact ⟨hHSymm, hProps.1, hConfBare, hConfTot, by linarith, by linarith, hTT, hGauge⟩

/-- **Headline Theorem 1 (Part A: Exact `4 + 1 + 3 = 8` Decomposition and Ghost-Free Starobinsky `R²` Cure):**
    Formalizes the exact orthogonal decomposition of the 8-ray symmetric coarse Regge Hessian space
    `ℝ⁸` into 4 gauge, 1 GHP conformal breathing, and 3 transverse-traceless (TT) graviton modes
    (`Qᵀ * Q = 1`, `Q * Qᵀ = 1`, exact completeness and Parseval decomposition), proves via genuine
    `HasDerivAt` calculus that the integrated Starobinsky `R²` counterterm `+c_R (E - κ₀ V)² / V`
    preserves on-shell stationarity (`∇S_total = ∇S_Regge`) and contributes the exact positive-semidefinite
    rank-1 second variation `+(2 c_R / V) u uᵀ`, proves strict invariance of all modes orthogonal to `u`
    (zero TT ghost injection when `u` aligns with the conformal breathing mode) and strict positive
    lift of any mode with `u · v ≠ 0`, and provides an explicit non-vacuous rational witness lifting a
    negative conformal mode (`-1/2 -> +7/2`) while leaving all 3 TT eigenvalues fixed at `2` and all 4
    gauge eigenvalues fixed at `1/1000`. -/
theorem thm_mcgr_conformal_tt_decomposition_and_starobinsky_r2_cure :
    (4 + 1 + 3 = 8) ∧
    ((∀ μ : Fin 4, dotProduct (gaugeBasisVec μ) (gaugeBasisVec μ) = 2) ∧
      (∀ μ ν : Fin 4, μ ≠ ν → dotProduct (gaugeBasisVec μ) (gaugeBasisVec ν) = 0) ∧
      dotProduct conformalBasisVec conformalBasisVec = 8 ∧
      (∀ k : Fin 3, dotProduct (ttBasisVec k) (ttBasisVec k) = 8) ∧
      (∀ k l : Fin 3, k ≠ l → dotProduct (ttBasisVec k) (ttBasisVec l) = 0) ∧
      (∀ μ : Fin 4, dotProduct (gaugeBasisVec μ) conformalBasisVec = 0) ∧
      (∀ μ : Fin 4, ∀ k : Fin 3, dotProduct (gaugeBasisVec μ) (ttBasisVec k) = 0) ∧
      (∀ k : Fin 3, dotProduct conformalBasisVec (ttBasisVec k) = 0)) ∧
    (eightRayOrthonormalBasisᵀ * eightRayOrthonormalBasis = 1 ∧
      eightRayOrthonormalBasis * eightRayOrthonormalBasisᵀ = 1) ∧
    (∀ v : Fin 8 → ℝ,
      projectGauge v + projectConformal v + projectTT v = v ∧
      dotProduct v v =
        (∑ μ : Fin 4, (dotProduct v (gaugeBasisVec μ)) ^ 2) / 2 +
        (dotProduct v conformalBasisVec) ^ 2 / 8 +
        (∑ k : Fin 3, (dotProduct v (ttBasisVec k)) ^ 2) / 8) ∧
    (∀ (cR κ₀ : ℝ) (E V E' V' : ℝ → ℝ) (e'' v'' : ℝ),
      HasDerivAt E (E' 0) 0 → HasDerivAt V (V' 0) 0 →
      HasDerivAt E' e'' 0 → HasDerivAt V' v'' 0 →
      V 0 ≠ 0 → E 0 = κ₀ * V 0 →
      starobinskyCounterterm cR κ₀ E V 0 = 0 ∧
      HasDerivAt (starobinskyCounterterm cR κ₀ E V) 0 0 ∧
      (∀ (SRegge : ℝ → ℝ) (s' : ℝ),
        HasDerivAt SRegge s' 0 →
        HasDerivAt (fun t => SRegge t + starobinskyCounterterm cR κ₀ E V t) s' 0) ∧
      HasDerivAt (starobinskyFirstDeriv cR κ₀ E V E' V')
        ((2 * cR / V 0) * (E' 0 - κ₀ * V' 0) ^ 2) 0) ∧
    (∀ (H : Matrix (Fin 8) (Fin 8) ℝ), Hᵀ = H →
      ∀ (cR V : ℝ), 0 < cR → 0 < V → ∀ (u : Fin 8 → ℝ),
        (H + starobinskyRankOneUpdate cR V u)ᵀ = H + starobinskyRankOneUpdate cR V u ∧
        (∀ v : Fin 8 → ℝ,
          starobinskyRankOneUpdate cR V u *ᵥ v = ((2 * cR / V) * dotProduct u v) • u ∧
          dotProduct v (starobinskyRankOneUpdate cR V u *ᵥ v) = (2 * cR / V) * (dotProduct u v) ^ 2 ∧
          0 ≤ dotProduct v (starobinskyRankOneUpdate cR V u *ᵥ v)) ∧
        (∀ v : Fin 8 → ℝ, dotProduct u v = 0 →
          starobinskyRankOneUpdate cR V u *ᵥ v = 0 ∧
          (H + starobinskyRankOneUpdate cR V u) *ᵥ v = H *ᵥ v ∧
          dotProduct v ((H + starobinskyRankOneUpdate cR V u) *ᵥ v) = dotProduct v (H *ᵥ v)) ∧
        (∀ v : Fin 8 → ℝ, dotProduct u v ≠ 0 →
          dotProduct v (H *ᵥ v) < dotProduct v ((H + starobinskyRankOneUpdate cR V u) *ᵥ v))) ∧
    (let H₀ := irreducibleDiagonalHessian (1 / 1000) (-(1 / 2)) 2
     let Htot := H₀ + starobinskyRankOneUpdate (1 / 4) 1 conformalBasisVec
     H₀ᵀ = H₀ ∧
     Htotᵀ = Htot ∧
     dotProduct conformalBasisVec (H₀ *ᵥ conformalBasisVec) / 8 = -(1 / 2) ∧
     dotProduct conformalBasisVec (Htot *ᵥ conformalBasisVec) / 8 = 7 / 2 ∧
     dotProduct conformalBasisVec (H₀ *ᵥ conformalBasisVec) / 8 < 0 ∧
     0 < dotProduct conformalBasisVec (Htot *ᵥ conformalBasisVec) / 8 ∧
     (∀ k : Fin 3,
       dotProduct (ttBasisVec k) (H₀ *ᵥ ttBasisVec k) / 8 = 2 ∧
       dotProduct (ttBasisVec k) (Htot *ᵥ ttBasisVec k) / 8 = 2) ∧
     (∀ μ : Fin 4,
       dotProduct (gaugeBasisVec μ) (H₀ *ᵥ gaugeBasisVec μ) / 2 = 1 / 1000 ∧
       dotProduct (gaugeBasisVec μ) (Htot *ᵥ gaugeBasisVec μ) / 2 = 1 / 1000)) := by
  refine ⟨by norm_num, eightRay_basis_norms_and_orthogonality,
    eightRay_orthonormal_matrix_identities, eightRay_completeness_and_parseval, ?_, ?_,
    starobinsky_conformal_cure_witness⟩
  · intro cR κ₀ E V E' V' e'' v'' hE hV hE' hV' hV0 hOnShell
    exact hasDerivAt_starobinsky_onshell_first_and_second cR κ₀ E V E' V' e'' v'' hE hV hE' hV' hV0 hOnShell
  · intro H hHSymm cR V hcR hV u
    exact starobinskyRankOneUpdate_properties H hHSymm cR V hcR hV u

/-! ## Section 2: Exact 2-Vertex 24-Simplex Complex, Coupled Gribov Cascades, and Compact `S¹` Neuberger `0/0` -/

/-- Exact sorted 5-vertex 4-simplices of the coupled 2-vertex 24-simplex 4D manifold
    (`V = 10`, interior `{0, 1}`, equatorial octahedron `{2..7}`, polar caps `8 (-e₀)` and `9 (+e₀)`),
    matching `buildTwoVertexCoupledComplex4D` verbatim:
    `8` left-cap simplices `[0, u, v, w, 8]` + `8` coupled-bridge simplices `[0, 1, u, v, w]` +
    `8` right-cap simplices `[1, u, v, w, 9]`. -/
def twoVertexSimplices : List (List ℕ) :=
  [0, 1].flatMap fun s₁ =>
    [0, 1].flatMap fun s₂ =>
      [0, 1].flatMap fun s₃ =>
        let u := 2 + s₁
        let v := 4 + s₂
        let w := 6 + s₃
        [[0, u, v, w, 8], [0, 1, u, v, w], [1, u, v, w, 9]]

/-- All canonical unordered edges `(a, b)` with `a < b` extracted from a sorted simplex vertex list. -/
def simplexEdges : List ℕ → List (ℕ × ℕ)
  | [] => []
  | a :: rest => (rest.map fun b => (a, b)) ++ simplexEdges rest

/-- All canonical 4-vertex tetrahedra (3-faces) of a sorted 5-vertex 4-simplex. -/
def simplexTets : List ℕ → List (List ℕ)
  | [a, b, c, d, e] => [[b, c, d, e], [a, c, d, e], [a, b, d, e], [a, b, c, e], [a, b, c, d]]
  | _ => []

/-- Deduplicated edge list of the coupled 2-vertex 24-simplex 4D complex. -/
def twoVertexEdges : List (ℕ × ℕ) :=
  (twoVertexSimplices.flatMap simplexEdges).eraseDups

/-- Interior edges of the coupled 2-vertex complex (incident to interior vertex `0` or `1`). -/
def twoVertexInteriorEdges : List (ℕ × ℕ) :=
  twoVertexEdges.filter fun e => e.1 < 2

/-- Boundary edges of the coupled 2-vertex complex (both endpoints in boundary `{2..9}`). -/
def twoVertexBoundaryEdges : List (ℕ × ℕ) :=
  twoVertexEdges.filter fun e => 2 ≤ e.1

/-- All tetrahedron incidences across the 24 simplices (with multiplicity). -/
def twoVertexTetIncidences : List (List ℕ) :=
  twoVertexSimplices.flatMap simplexTets

/-- Deduplicated list of distinct tetrahedra in the 24-simplex complex. -/
def twoVertexDistinctTets : List (List ℕ) :=
  twoVertexTetIncidences.eraseDups

/-- Non-manifold tetrahedra (any 3-face incident to strictly more than 2 four-simplices). -/
def twoVertexNonManifoldTets : List (List ℕ) :=
  twoVertexDistinctTets.filter fun tet => 2 < twoVertexTetIncidences.count tet

/-- Effective linearized `Z₂`-symmetric `2 × 2` shared-link polar block `!![a, -b; -b, a]`. -/
def coupledPolarBlock (a b : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  !![a, -b; -b, a]

/-- Effective linearized `Z₂`-symmetric `2 × 2` shared-link polar block model
    `!![α₀ - κ s, -b; -b, α₀ - κ s]` capturing linear curvature-driven splitting of the symmetric
    and antisymmetric modes (a reduced linearized block model, distinct from the full nonlinear
    curved-geodesic `S⁴` Hessian evaluated numerically in the companion laboratory). -/
def coupledPolarPencil (α₀ b κ s : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  coupledPolarBlock (α₀ - κ * s) b

/-- First coupled horizon `s_{G,1} = (α₀ - b) / κ` of the effective linearized `Z₂`-symmetric
    polar block model (symmetric mode zero-crossing). -/
def coupledFirstHorizon (α₀ b κ : ℝ) : ℝ :=
  (α₀ - b) / κ

/-- Second coupled horizon `s_{G,2} = (α₀ + b) / κ` of the effective linearized `Z₂`-symmetric
    polar block model (antisymmetric mode zero-crossing). -/
def coupledSecondHorizon (α₀ b κ : ℝ) : ℝ :=
  (α₀ + b) / κ

/-- Discrete Morse sign `(-1)^m ∈ {+1, -1}` of a non-degenerate Gribov copy with Morse index `m`. -/
def morseSign (morseIndex : ℕ) : ℤ :=
  (-1 : ℤ) ^ morseIndex

/-- Exact signed Poincare-Hopf degree `W_signed = ∑_i (-1)^{m_i}` over `n` non-degenerate copies. -/
def signedMorseDegree {n : ℕ} (indices : Fin n → ℕ) : ℤ :=
  ∑ i : Fin n, morseSign (indices i)

/-- Naive unsigned copy count `W_unsigned = ∑_i |(-1)^{m_i}|` over `n` non-degenerate copies. -/
def unsignedCopyCount {n : ℕ} (indices : Fin n → ℕ) : ℤ :=
  ∑ i : Fin n, |morseSign (indices i)|

/-- Post-first-horizon 3-copy northern-hemisphere Morse index configuration (`k = 1` saddle-node
    pair appended to an index-0 minimum: `2` index-0 minima + `1` index-1 saddle). -/
def threeCopyMorseIndices : Fin 3 → ℕ :=
  ![0, 1, 0]

/-- Compact 5-copy coupled saddle-node Morse index configuration (`k = 2` opposite-parity pairs
    appended to an index-0 minimum: `3` index-0 minima + `2` index-1 saddles). -/
def fiveCopyMorseIndices : Fin 5 → ℕ :=
  ![0, 1, 0, 1, 0]

/-- Post-second-horizon unfiltered northern-hemisphere 9-copy Morse index configuration (`k = 4`
    opposite-parity `(1, 0)` saddle-node pairs appended to the central index-2 maximum:
    `1` index-2 maximum + `4` index-1 saddles + `4` index-0 minima, all with `H_perp > 0`). -/
def nineCopyMorseIndices : Fin 9 → ℕ :=
  ![2, 1, 0, 1, 0, 1, 0, 1, 0]

/-- Smooth `2π`-periodic harmonic potential `F(φ) = -a cos φ + (b / 2) cos(2 φ)` on the compact
    great-circle orbit `S¹ ⊂ S⁴` (`0 < a < 2 b`). -/
def s1NeubergerPotential (a b φ : ℝ) : ℝ :=
  -a * Real.cos φ + (b / 2) * Real.cos (2 * φ)

/-- Smooth periodic `S¹` harmonic gauge condition `χ(φ) = F'(φ) = a sin φ - b sin(2 φ)`. -/
def s1NeubergerGauge (a b φ : ℝ) : ℝ :=
  a * Real.sin φ - b * Real.sin (2 * φ)

/-- Analytical Faddeev-Popov Jacobian `χ'(φ) = a cos φ - 2 b cos(2 φ)` along the compact `S¹` orbit. -/
def s1NeubergerJacobian (a b φ : ℝ) : ℝ :=
  a * Real.cos φ - 2 * b * Real.cos (2 * φ)

/-- Exact 4 Gribov copy angles on `[0, 2π)` for `s1NeubergerGauge a b` (`0 < a < 2 b`):
    `0`, `arccos(a / (2 b))`, `π`, and `2π - arccos(a / (2 b))`. -/
def s1NeubergerCopyAngles (a b : ℝ) : Fin 4 → ℝ :=
  ![0, Real.arccos (a / (2 * b)), Real.pi, 2 * Real.pi - Real.arccos (a / (2 * b))]

/-- Actual Faddeev-Popov Jacobian values evaluated at the 4 compact `S¹` Gribov copies. -/
def s1NeubergerCopyJacobians (a b : ℝ) : Fin 4 → ℝ :=
  fun i => s1NeubergerJacobian a b (s1NeubergerCopyAngles a b i)

private lemma twoVertexComplex_topology_exact :
    twoVertexSimplices.length = 24 ∧
    twoVertexSimplices.Nodup ∧
    (∀ s ∈ twoVertexSimplices, s.length = 5 ∧ s.Nodup ∧ ∀ v ∈ s, v < 10) ∧
    twoVertexEdges.length = 39 ∧
    twoVertexInteriorEdges.length = 15 ∧
    twoVertexBoundaryEdges.length = 24 ∧
    (0, 1) ∈ twoVertexInteriorEdges ∧
    twoVertexInteriorEdges.length + twoVertexBoundaryEdges.length = twoVertexEdges.length ∧
    twoVertexDistinctTets.length = 68 ∧
    twoVertexNonManifoldTets.length = 0 := by
  decide

private lemma schur_complement_det_two_plus_six
    (H₂₂ : Matrix (Fin 2) (Fin 2) ℝ)
    (H₂₆ : Matrix (Fin 2) (Fin 6) ℝ)
    (H₆₂ : Matrix (Fin 6) (Fin 2) ℝ)
    (H₆₆ : Matrix (Fin 6) (Fin 6) ℝ)
    (hUnit : IsUnit H₆₆.det) :
    (Matrix.fromBlocks H₂₂ H₂₆ H₆₂ H₆₆).det =
      H₆₆.det * (H₂₂ - H₂₆ * H₆₆⁻¹ * H₆₂).det := by
  set S : Matrix (Fin 2) (Fin 2) ℝ := H₂₂ - H₂₆ * H₆₆⁻¹ * H₆₂
  have hInvRight : H₆₆⁻¹ * H₆₆ = 1 := Matrix.nonsing_inv_mul H₆₆ hUnit
  have hInvLeft : H₆₆ * H₆₆⁻¹ = 1 := Matrix.mul_nonsing_inv H₆₆ hUnit
  have hFactor :
      Matrix.fromBlocks H₂₂ H₂₆ H₆₂ H₆₆ =
        Matrix.fromBlocks (1 : Matrix (Fin 2) (Fin 2) ℝ) (H₂₆ * H₆₆⁻¹) 0 1 *
        Matrix.fromBlocks S 0 0 H₆₆ *
        Matrix.fromBlocks 1 0 (H₆₆⁻¹ * H₆₂) 1 := by
    rw [Matrix.fromBlocks_multiply, Matrix.fromBlocks_multiply]
    simp only [Matrix.one_mul, Matrix.mul_one, Matrix.zero_mul, Matrix.mul_zero,
      add_zero, zero_add]
    congr 1
    · calc
        H₂₂ = (H₂₂ - H₂₆ * H₆₆⁻¹ * H₆₂) + H₂₆ * H₆₆⁻¹ * H₆₂ := by abel
        _ = S + H₂₆ * H₆₆⁻¹ * H₆₂ := rfl
        _ = S + H₂₆ * (H₆₆⁻¹ * H₆₆) * H₆₆⁻¹ * H₆₂ := by
          rw [hInvRight, Matrix.mul_one]
        _ = S + H₂₆ * H₆₆⁻¹ * H₆₆ * (H₆₆⁻¹ * H₆₂) := by
          simp only [Matrix.mul_assoc]
    · rw [Matrix.mul_assoc, hInvRight, Matrix.mul_one]
    · rw [← Matrix.mul_assoc, hInvLeft, Matrix.one_mul]
  rw [hFactor, Matrix.det_mul, Matrix.det_mul,
    Matrix.det_fromBlocks_zero₂₁, Matrix.det_fromBlocks_zero₂₁, Matrix.det_fromBlocks_zero₁₂]
  simp only [Matrix.det_one, one_mul, mul_one]
  ring

private lemma coupledPolarBlock_eigenpairs_and_det (a b : ℝ) :
    (coupledPolarBlock a b)ᵀ = coupledPolarBlock a b ∧
    coupledPolarBlock a b *ᵥ ![1, 1] = (a - b) • ![1, 1] ∧
    coupledPolarBlock a b *ᵥ ![1, -1] = (a + b) • ![1, -1] ∧
    dotProduct (![1, 1] : Fin 2 → ℝ) ![1, -1] = 0 ∧
    (coupledPolarBlock a b).det = (a - b) * (a + b) ∧
    (∀ v : Fin 2 → ℝ,
      dotProduct v (coupledPolarBlock a b *ᵥ v) =
        (a - b) * ((v 0 + v 1) ^ 2 / 2) + (a + b) * ((v 0 - v 1) ^ 2 / 2)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · ext i j
    fin_cases i <;> fin_cases j <;> simp [coupledPolarBlock]
  · ext i
    fin_cases i
    · rw [show (⟨0, by decide⟩ : Fin 2) = 0 from rfl]
      simp only [coupledPolarBlock, Matrix.mulVec, dotProduct, Fin.sum_univ_two,
        Matrix.of_apply, Matrix.cons_val_zero, Matrix.cons_val_one, Pi.smul_apply, smul_eq_mul]
      ring
    · rw [show (⟨1, by decide⟩ : Fin 2) = 1 from rfl]
      simp only [coupledPolarBlock, Matrix.mulVec, dotProduct, Fin.sum_univ_two,
        Matrix.of_apply, Matrix.cons_val_zero, Matrix.cons_val_one, Pi.smul_apply, smul_eq_mul]
      ring
  · ext i
    fin_cases i
    · rw [show (⟨0, by decide⟩ : Fin 2) = 0 from rfl]
      simp only [coupledPolarBlock, Matrix.mulVec, dotProduct, Fin.sum_univ_two,
        Matrix.of_apply, Matrix.cons_val_zero, Matrix.cons_val_one, Pi.smul_apply, smul_eq_mul]
      ring
    · rw [show (⟨1, by decide⟩ : Fin 2) = 1 from rfl]
      simp only [coupledPolarBlock, Matrix.mulVec, dotProduct, Fin.sum_univ_two,
        Matrix.of_apply, Matrix.cons_val_zero, Matrix.cons_val_one, Pi.smul_apply, smul_eq_mul]
      ring
  · norm_num [dotProduct]
  · simp [coupledPolarBlock, Matrix.det_fin_two]
    ring
  · intro v
    simp only [coupledPolarBlock, Matrix.mulVec, dotProduct, Fin.sum_univ_two,
      Matrix.of_apply, Matrix.cons_val_zero, Matrix.cons_val_one]
    ring

private lemma coupledPolarPencil_sequential_horizons
    (α₀ b κ : ℝ) (hb : 0 < b) (hα : b < α₀) (hκ : 0 < κ) :
    0 < coupledFirstHorizon α₀ b κ ∧
    coupledFirstHorizon α₀ b κ < coupledSecondHorizon α₀ b κ ∧
    coupledSecondHorizon α₀ b κ - coupledFirstHorizon α₀ b κ = 2 * b / κ ∧
    (coupledPolarPencil α₀ b κ (coupledFirstHorizon α₀ b κ)).det = 0 ∧
    (coupledPolarPencil α₀ b κ (coupledSecondHorizon α₀ b κ)).det = 0 ∧
    (∀ s : ℝ, s < coupledFirstHorizon α₀ b κ →
      0 < (coupledPolarPencil α₀ b κ s).det ∧
      ∀ v : Fin 2 → ℝ, v ≠ 0 → 0 < dotProduct v (coupledPolarPencil α₀ b κ s *ᵥ v)) ∧
    (∀ s : ℝ, coupledFirstHorizon α₀ b κ < s → s < coupledSecondHorizon α₀ b κ →
      (coupledPolarPencil α₀ b κ s).det < 0 ∧
      dotProduct ![1, 1] (coupledPolarPencil α₀ b κ s *ᵥ ![1, 1]) < 0 ∧
      0 < dotProduct ![1, -1] (coupledPolarPencil α₀ b κ s *ᵥ ![1, -1])) ∧
    (∀ s : ℝ, coupledSecondHorizon α₀ b κ < s →
      0 < (coupledPolarPencil α₀ b κ s).det ∧
      ∀ v : Fin 2 → ℝ, v ≠ 0 → dotProduct v (coupledPolarPencil α₀ b κ s *ᵥ v) < 0) := by
  have hS1Pos : 0 < coupledFirstHorizon α₀ b κ := div_pos (by linarith) hκ
  have hGap : coupledSecondHorizon α₀ b κ - coupledFirstHorizon α₀ b κ = 2 * b / κ := by
    unfold coupledFirstHorizon coupledSecondHorizon
    field_simp [hκ.ne']
    ring
  have hS1LtS2 : coupledFirstHorizon α₀ b κ < coupledSecondHorizon α₀ b κ := by
    have hGapPos : 0 < 2 * b / κ := div_pos (by linarith) hκ
    linarith
  have hSymFactor : ∀ s : ℝ, (α₀ - κ * s) - b = κ * (coupledFirstHorizon α₀ b κ - s) := by
    intro s
    unfold coupledFirstHorizon
    field_simp [hκ.ne']
    ring
  have hAntiFactor : ∀ s : ℝ, (α₀ - κ * s) + b = κ * (coupledSecondHorizon α₀ b κ - s) := by
    intro s
    unfold coupledSecondHorizon
    field_simp [hκ.ne']
    ring
  have hDet1 : (coupledPolarPencil α₀ b κ (coupledFirstHorizon α₀ b κ)).det = 0 := by
    unfold coupledPolarPencil
    rw [(coupledPolarBlock_eigenpairs_and_det _ b).2.2.2.2.1, hSymFactor]
    ring
  have hDet2 : (coupledPolarPencil α₀ b κ (coupledSecondHorizon α₀ b κ)).det = 0 := by
    unfold coupledPolarPencil
    rw [(coupledPolarBlock_eigenpairs_and_det _ b).2.2.2.2.1, hAntiFactor]
    ring
  have hNotBothZero : ∀ v : Fin 2 → ℝ, v ≠ 0 → v 0 + v 1 ≠ 0 ∨ v 0 - v 1 ≠ 0 := by
    intro v hv
    by_cases hA : v 0 + v 1 = 0
    · right
      intro hB
      apply hv
      ext i
      fin_cases i
      · change v 0 = 0
        linarith
      · change v 1 = 0
        linarith
    · exact Or.inl hA
  have hRegime1 : ∀ s : ℝ, s < coupledFirstHorizon α₀ b κ →
      0 < (coupledPolarPencil α₀ b κ s).det ∧
      ∀ v : Fin 2 → ℝ, v ≠ 0 → 0 < dotProduct v (coupledPolarPencil α₀ b κ s *ᵥ v) := by
    intro s hs
    have hL1 : 0 < (α₀ - κ * s) - b := by
      rw [hSymFactor]
      exact mul_pos hκ (by linarith)
    have hL2 : 0 < (α₀ - κ * s) + b := by
      rw [hAntiFactor]
      exact mul_pos hκ (by linarith)
    unfold coupledPolarPencil
    refine ⟨?_, ?_⟩
    · rw [(coupledPolarBlock_eigenpairs_and_det _ b).2.2.2.2.1]
      exact mul_pos hL1 hL2
    · intro v hv
      rw [(coupledPolarBlock_eigenpairs_and_det _ b).2.2.2.2.2 v]
      rcases hNotBothZero v hv with hA | hB
      · have hSqA : 0 < (v 0 + v 1) ^ 2 / 2 := by positivity
        have hSqB : 0 ≤ (v 0 - v 1) ^ 2 / 2 := by positivity
        nlinarith
      · have hSqA : 0 ≤ (v 0 + v 1) ^ 2 / 2 := by positivity
        have hSqB : 0 < (v 0 - v 1) ^ 2 / 2 := by positivity
        nlinarith
  have hRegime2 : ∀ s : ℝ, coupledFirstHorizon α₀ b κ < s → s < coupledSecondHorizon α₀ b κ →
      (coupledPolarPencil α₀ b κ s).det < 0 ∧
      dotProduct ![1, 1] (coupledPolarPencil α₀ b κ s *ᵥ ![1, 1]) < 0 ∧
      0 < dotProduct ![1, -1] (coupledPolarPencil α₀ b κ s *ᵥ ![1, -1]) := by
    intro s hs1 hs2
    have hL1 : (α₀ - κ * s) - b < 0 := by
      rw [hSymFactor]
      nlinarith
    have hL2 : 0 < (α₀ - κ * s) + b := by
      rw [hAntiFactor]
      exact mul_pos hκ (by linarith)
    unfold coupledPolarPencil
    have hInfo := coupledPolarBlock_eigenpairs_and_det (α₀ - κ * s) b
    refine ⟨?_, ?_, ?_⟩
    · rw [hInfo.2.2.2.2.1]
      nlinarith
    · rw [hInfo.2.1, dotProduct_smul, smul_eq_mul]
      have hN : dotProduct (![1, 1] : Fin 2 → ℝ) ![1, 1] = 2 := by norm_num [dotProduct]
      rw [hN]
      linarith
    · rw [hInfo.2.2.1, dotProduct_smul, smul_eq_mul]
      have hN : dotProduct (![1, -1] : Fin 2 → ℝ) ![1, -1] = 2 := by norm_num [dotProduct]
      rw [hN]
      linarith
  have hRegime3 : ∀ s : ℝ, coupledSecondHorizon α₀ b κ < s →
      0 < (coupledPolarPencil α₀ b κ s).det ∧
      ∀ v : Fin 2 → ℝ, v ≠ 0 → dotProduct v (coupledPolarPencil α₀ b κ s *ᵥ v) < 0 := by
    intro s hs2
    have hL1 : (α₀ - κ * s) - b < 0 := by
      rw [hSymFactor]
      nlinarith
    have hL2 : (α₀ - κ * s) + b < 0 := by
      rw [hAntiFactor]
      nlinarith
    unfold coupledPolarPencil
    refine ⟨?_, ?_⟩
    · rw [(coupledPolarBlock_eigenpairs_and_det _ b).2.2.2.2.1]
      nlinarith
    · intro v hv
      rw [(coupledPolarBlock_eigenpairs_and_det _ b).2.2.2.2.2 v]
      rcases hNotBothZero v hv with hA | hB
      · have hSqA : 0 < (v 0 + v 1) ^ 2 / 2 := by positivity
        have hSqB : 0 ≤ (v 0 - v 1) ^ 2 / 2 := by positivity
        nlinarith
      · have hSqA : 0 ≤ (v 0 + v 1) ^ 2 / 2 := by positivity
        have hSqB : 0 < (v 0 - v 1) ^ 2 / 2 := by positivity
        nlinarith
  exact ⟨hS1Pos, hS1LtS2, hGap, hDet1, hDet2, hRegime1, hRegime2, hRegime3⟩

private lemma unsignedCopyCount_eq_card {n : ℕ} (indices : Fin n → ℕ) :
    unsignedCopyCount indices = (n : ℤ) := by
  unfold unsignedCopyCount morseSign
  have hEach : ∀ i : Fin n, |(-1 : ℤ) ^ indices i| = 1 := by
    intro i
    rw [abs_pow, abs_neg, abs_one, one_pow]
  simp only [hEach, Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul, mul_one]

private lemma morseSign_pair_cancel (m n : ℕ) (hne : m % 2 ≠ n % 2) :
    morseSign m + morseSign n = 0 := by
  unfold morseSign
  have hm : m % 2 = 0 ∨ m % 2 = 1 := Nat.mod_two_eq_zero_or_one m
  have hn : n % 2 = 0 ∨ n % 2 = 1 := Nat.mod_two_eq_zero_or_one n
  rcases hm with hm0 | hm1 <;> rcases hn with hn0 | hn1
  · exact absurd (hm0.trans hn0.symm) hne
  · rw [neg_one_pow_eq_pow_mod_two (n := m), neg_one_pow_eq_pow_mod_two (n := n), hm0, hn1]
    norm_num
  · rw [neg_one_pow_eq_pow_mod_two (n := m), neg_one_pow_eq_pow_mod_two (n := n), hm1, hn0]
    norm_num
  · exact absurd (hm1.trans hn1.symm) hne

private lemma saddleNode_cascade_invariance (k : ℕ) (indices : Fin (1 + 2 * k) → ℕ)
    (hBaseEven : indices ⟨0, by omega⟩ % 2 = 0)
    (hPairs : ∀ j : Fin k,
      indices ⟨1 + 2 * j.val, by omega⟩ % 2 ≠ indices ⟨2 + 2 * j.val, by omega⟩ % 2) :
    signedMorseDegree indices = 1 ∧
    unsignedCopyCount indices = 1 + 2 * (k : ℤ) := by
  have hBaseSign : morseSign (indices ⟨0, by omega⟩) = 1 := by
    unfold morseSign
    rw [neg_one_pow_eq_pow_mod_two (n := indices ⟨0, by omega⟩), hBaseEven]
    norm_num
  have hSigned : signedMorseDegree indices = 1 := by
    unfold signedMorseDegree
    have hToRange :
        ∑ i : Fin (1 + 2 * k), morseSign (indices i) =
          ∑ r ∈ Finset.range (1 + 2 * k),
            if h : r < 1 + 2 * k then morseSign (indices ⟨r, h⟩) else 0 := by
      rw [← Fin.sum_univ_eq_sum_range (fun r => if h : r < 1 + 2 * k then morseSign (indices ⟨r, h⟩) else 0)]
      refine Finset.sum_congr rfl fun i _ => ?_
      simp [i.isLt]
    rw [hToRange]
    have hInd : ∀ m : ℕ, m ≤ k →
        ∑ r ∈ Finset.range (1 + 2 * m),
          (if h : r < 1 + 2 * k then morseSign (indices ⟨r, h⟩) else 0) = 1 := by
      intro m
      induction m with
      | zero =>
        intro _
        simp
        exact hBaseSign
      | succ m ih =>
        intro hm
        have hSplit : 1 + 2 * (m + 1) = (1 + 2 * m + 1) + 1 := by omega
        rw [hSplit, Finset.sum_range_succ, Finset.sum_range_succ, ih (by omega)]
        have h1 : 1 + 2 * m < 1 + 2 * k := by omega
        have h2 : 1 + 2 * m + 1 < 1 + 2 * k := by omega
        simp only [h1, h2, ↓reduceDIte]
        have hCancel := morseSign_pair_cancel
          (indices ⟨1 + 2 * m, h1⟩)
          (indices ⟨2 + 2 * m, by omega⟩)
          (hPairs ⟨m, by omega⟩)
        have hIdxEq : (⟨1 + 2 * m + 1, h2⟩ : Fin (1 + 2 * k)) = ⟨2 + 2 * m, by omega⟩ := by
          apply Fin.ext
          dsimp
          omega
        rw [hIdxEq]
        linarith
    exact hInd k le_rfl
  have hUnsigned : unsignedCopyCount indices = 1 + 2 * (k : ℤ) := by
    rw [unsignedCopyCount_eq_card]
    push_cast
    ring
  exact ⟨hSigned, hUnsigned⟩

private lemma poincare_hopf_three_five_nine_cascades :
    signedMorseDegree threeCopyMorseIndices = 1 ∧
    unsignedCopyCount threeCopyMorseIndices = 3 ∧
    signedMorseDegree fiveCopyMorseIndices = 1 ∧
    unsignedCopyCount fiveCopyMorseIndices = 5 ∧
    signedMorseDegree nineCopyMorseIndices = 1 ∧
    unsignedCopyCount nineCopyMorseIndices = 9 := by
  have h3 := saddleNode_cascade_invariance 1 threeCopyMorseIndices (by decide) (by
    intro j; fin_cases j; decide)
  have h5 := saddleNode_cascade_invariance 2 fiveCopyMorseIndices (by decide) (by
    intro j; fin_cases j <;> decide)
  have h9 := saddleNode_cascade_invariance 4 nineCopyMorseIndices (by decide) (by
    intro j; fin_cases j <;> decide)
  exact ⟨h3.1, by simpa using h3.2, h5.1, by simpa using h5.2, h9.1, by simpa using h9.2⟩

private lemma alternating_even_neuberger_zero (k : ℕ) (hk : 0 < k)
    (indices : Fin (2 * k) → ℕ)
    (hAlt : ∀ j : Fin k,
      indices ⟨2 * j.val, by omega⟩ % 2 ≠ indices ⟨2 * j.val + 1, by omega⟩ % 2) :
    signedMorseDegree indices = 0 ∧
    unsignedCopyCount indices = 2 * (k : ℤ) ∧
    0 < unsignedCopyCount indices := by
  have hSigned : signedMorseDegree indices = 0 := by
    unfold signedMorseDegree
    have hToRange :
        ∑ i : Fin (2 * k), morseSign (indices i) =
          ∑ r ∈ Finset.range (2 * k),
            if h : r < 2 * k then morseSign (indices ⟨r, h⟩) else 0 := by
      rw [← Fin.sum_univ_eq_sum_range (fun r => if h : r < 2 * k then morseSign (indices ⟨r, h⟩) else 0)]
      refine Finset.sum_congr rfl fun i _ => ?_
      simp [i.isLt]
    rw [hToRange]
    have hPairRange : ∀ m : ℕ, m ≤ k →
        ∑ r ∈ Finset.range (2 * m),
          (if h : r < 2 * k then morseSign (indices ⟨r, h⟩) else 0) = 0 := by
      intro m
      induction m with
      | zero =>
        intro _
        simp
      | succ m ih =>
        intro hm
        have hSplit : 2 * (m + 1) = (2 * m + 1) + 1 := by omega
        rw [hSplit, Finset.sum_range_succ, Finset.sum_range_succ, ih (by omega), zero_add]
        have h1 : 2 * m < 2 * k := by omega
        have h2 : 2 * m + 1 < 2 * k := by omega
        simp only [h1, h2, ↓reduceDIte]
        exact morseSign_pair_cancel _ _ (hAlt ⟨m, by omega⟩)
    exact hPairRange k le_rfl
  have hUnsigned : unsignedCopyCount indices = 2 * (k : ℤ) := by
    rw [unsignedCopyCount_eq_card]
    push_cast
    ring
  exact ⟨hSigned, hUnsigned, by omega⟩

private lemma s1_neuberger_periodic_four_copy_obstruction
    (a b : ℝ) (ha : 0 < a) (hab : a < 2 * b) :
    (∀ φ : ℝ, s1NeubergerPotential a b (φ + 2 * Real.pi) = s1NeubergerPotential a b φ) ∧
    (∀ φ : ℝ, HasDerivAt (s1NeubergerPotential a b) (s1NeubergerGauge a b φ) φ) ∧
    (∀ φ : ℝ, HasDerivAt (s1NeubergerGauge a b) (s1NeubergerJacobian a b φ) φ) ∧
    (0 < s1NeubergerCopyAngles a b 1 ∧
      s1NeubergerCopyAngles a b 1 < Real.pi ∧
      Real.pi < s1NeubergerCopyAngles a b 3 ∧
      s1NeubergerCopyAngles a b 3 < 2 * Real.pi) ∧
    (∀ φ : ℝ, 0 ≤ φ → φ < 2 * Real.pi →
      (s1NeubergerGauge a b φ = 0 ↔
        φ = s1NeubergerCopyAngles a b 0 ∨
        φ = s1NeubergerCopyAngles a b 1 ∨
        φ = s1NeubergerCopyAngles a b 2 ∨
        φ = s1NeubergerCopyAngles a b 3)) ∧
    (s1NeubergerCopyJacobians a b 0 < 0 ∧
      0 < s1NeubergerCopyJacobians a b 1 ∧
      s1NeubergerCopyJacobians a b 2 < 0 ∧
      0 < s1NeubergerCopyJacobians a b 3) ∧
    (∀ sgn : Fin 4 → ℤ,
      (∀ i : Fin 4,
        (sgn i = 1 ∧ 0 < s1NeubergerCopyJacobians a b i) ∨
        (sgn i = -1 ∧ s1NeubergerCopyJacobians a b i < 0)) →
      sgn = ![-1, 1, -1, 1] ∧
      (∑ i : Fin 4, sgn i) = 0 ∧
      (∑ i : Fin 4, |sgn i|) = 4) := by
  have hb : 0 < b := by linarith
  have hRatPos : 0 < a / (2 * b) := div_pos ha (by linarith)
  have hRatLtOne : a / (2 * b) < 1 := (div_lt_one (by linarith)).mpr hab
  set φStar := Real.arccos (a / (2 * b))
  have hCosStar : Real.cos φStar = a / (2 * b) :=
    Real.cos_arccos (by linarith) (by linarith)
  have hPhiStarPos : 0 < φStar := by
    have hLe : 0 ≤ φStar := Real.arccos_nonneg _
    have hNe : φStar ≠ 0 := by
      intro h0
      have hc : Real.cos φStar = 1 := by rw [h0, Real.cos_zero]
      linarith
    exact lt_of_le_of_ne hLe hNe.symm
  have hPhiStarLtPi : φStar < Real.pi := by
    have hLe : φStar ≤ Real.pi := Real.arccos_le_pi _
    have hNe : φStar ≠ Real.pi := by
      intro hpi
      have hc : Real.cos φStar = -1 := by rw [hpi, Real.cos_pi]
      linarith
    exact lt_of_le_of_ne hLe hNe
  have hPeriodic : ∀ φ : ℝ, s1NeubergerPotential a b (φ + 2 * Real.pi) = s1NeubergerPotential a b φ := by
    intro φ
    unfold s1NeubergerPotential
    have h2 : 2 * (φ + 2 * Real.pi) = (2 * φ + 2 * Real.pi) + 2 * Real.pi := by ring
    rw [Real.cos_add_two_pi, h2, Real.cos_add_two_pi, Real.cos_add_two_pi]
  have hDeriv1 : ∀ φ : ℝ, HasDerivAt (s1NeubergerPotential a b) (s1NeubergerGauge a b φ) φ := by
    intro φ
    unfold s1NeubergerPotential s1NeubergerGauge
    have h1 : HasDerivAt (fun t => (-a) * Real.cos t) ((-a) * (-Real.sin φ)) φ :=
      (Real.hasDerivAt_cos φ).const_mul (-a)
    have h2Inner : HasDerivAt (fun t => (2 : ℝ) * t) 2 φ := by
      simpa using (hasDerivAt_id φ).const_mul (2 : ℝ)
    have h2Cos : HasDerivAt (fun t => Real.cos (2 * t)) ((-Real.sin (2 * φ)) * 2) φ :=
      (Real.hasDerivAt_cos (2 * φ)).comp φ h2Inner
    have h2 : HasDerivAt (fun t => (b / 2) * Real.cos (2 * t)) ((b / 2) * ((-Real.sin (2 * φ)) * 2)) φ :=
      h2Cos.const_mul (b / 2)
    convert h1.add h2 using 1
    ring
  have hDeriv2 : ∀ φ : ℝ, HasDerivAt (s1NeubergerGauge a b) (s1NeubergerJacobian a b φ) φ := by
    intro φ
    unfold s1NeubergerGauge s1NeubergerJacobian
    have h1 : HasDerivAt (fun t => a * Real.sin t) (a * Real.cos φ) φ :=
      (Real.hasDerivAt_sin φ).const_mul a
    have h2Inner : HasDerivAt (fun t => (2 : ℝ) * t) 2 φ := by
      simpa using (hasDerivAt_id φ).const_mul (2 : ℝ)
    have h2Sin : HasDerivAt (fun t => Real.sin (2 * t)) (Real.cos (2 * φ) * 2) φ :=
      (Real.hasDerivAt_sin (2 * φ)).comp φ h2Inner
    have h2 : HasDerivAt (fun t => b * Real.sin (2 * t)) (b * (Real.cos (2 * φ) * 2)) φ :=
      h2Sin.const_mul b
    convert h1.sub h2 using 1
    ring
  have hFactorGauge : ∀ φ : ℝ, s1NeubergerGauge a b φ = Real.sin φ * (a - 2 * b * Real.cos φ) := by
    intro φ
    unfold s1NeubergerGauge
    rw [Real.sin_two_mul]
    ring
  have hOrder :
      0 < s1NeubergerCopyAngles a b 1 ∧
      s1NeubergerCopyAngles a b 1 < Real.pi ∧
      Real.pi < s1NeubergerCopyAngles a b 3 ∧
      s1NeubergerCopyAngles a b 3 < 2 * Real.pi := by
    simp only [s1NeubergerCopyAngles, Matrix.cons_val_one, Matrix.cons_val]
    exact ⟨hPhiStarPos, hPhiStarLtPi, by linarith, by linarith⟩
  have hRoots : ∀ φ : ℝ, 0 ≤ φ → φ < 2 * Real.pi →
      (s1NeubergerGauge a b φ = 0 ↔
        φ = s1NeubergerCopyAngles a b 0 ∨
        φ = s1NeubergerCopyAngles a b 1 ∨
        φ = s1NeubergerCopyAngles a b 2 ∨
        φ = s1NeubergerCopyAngles a b 3) := by
    intro φ h0 h2pi
    rw [hFactorGauge φ]
    simp only [s1NeubergerCopyAngles, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    constructor
    · intro hEq
      rcases mul_eq_zero.mp hEq with hSin | hCosZero
      · by_cases hZ : φ = 0
        · exact Or.inl hZ
        · by_cases hPi : φ = Real.pi
          · exact Or.inr (Or.inr (Or.inl hPi))
          · exfalso
            by_cases hLt : φ < Real.pi
            · have hPos : 0 < Real.sin φ := Real.sin_pos_of_pos_of_lt_pi (lt_of_le_of_ne h0 (Ne.symm hZ)) hLt
              linarith
            · have hGt : Real.pi < φ := lt_of_le_of_ne (le_of_not_gt hLt) (Ne.symm hPi)
              have hShiftPos : 0 < φ - Real.pi := by linarith
              have hShiftLt : φ - Real.pi < Real.pi := by linarith
              have hSinShiftPos : 0 < Real.sin (φ - Real.pi) :=
                Real.sin_pos_of_pos_of_lt_pi hShiftPos hShiftLt
              rw [Real.sin_sub_pi] at hSinShiftPos
              linarith
      · have hCosEq : Real.cos φ = a / (2 * b) := by
          have h1 : 2 * b * Real.cos φ = a := by linarith
          field_simp [hb.ne']
          linarith
        by_cases hLePi : φ ≤ Real.pi
        · right; left
          calc
            φ = Real.arccos (Real.cos φ) := (Real.arccos_cos h0 hLePi).symm
            _ = φStar := by rw [hCosEq]
        · right; right; right
          have hGtPi : Real.pi < φ := lt_of_not_ge hLePi
          have hMirror0 : 0 ≤ 2 * Real.pi - φ := by linarith
          have hMirrorPi : 2 * Real.pi - φ ≤ Real.pi := by linarith
          have hCosMirror : Real.cos (2 * Real.pi - φ) = a / (2 * b) := by
            rw [Real.cos_two_pi_sub, hCosEq]
          have hMirrorEq : 2 * Real.pi - φ = φStar := by
            calc
              2 * Real.pi - φ = Real.arccos (Real.cos (2 * Real.pi - φ)) :=
                (Real.arccos_cos hMirror0 hMirrorPi).symm
              _ = φStar := by rw [hCosMirror]
          linarith
    · intro hCase
      rcases hCase with rfl | rfl | rfl | rfl
      · simp
      · rw [hCosStar]
        have hCancel : a - 2 * b * (a / (2 * b)) = 0 := by
          field_simp [hb.ne']
          ring
        rw [hCancel, mul_zero]
      · simp
      · rw [Real.cos_two_pi_sub, hCosStar]
        have hCancel : a - 2 * b * (a / (2 * b)) = 0 := by
          field_simp [hb.ne']
          ring
        rw [hCancel, mul_zero]
  have hJ0 : s1NeubergerCopyJacobians a b 0 < 0 := by
    unfold s1NeubergerCopyJacobians s1NeubergerJacobian s1NeubergerCopyAngles
    simp only [Matrix.cons_val_zero, mul_zero, Real.cos_zero, mul_one]
    linarith
  have hJ1Val : s1NeubergerCopyJacobians a b 1 = (4 * b ^ 2 - a ^ 2) / (2 * b) := by
    unfold s1NeubergerCopyJacobians s1NeubergerJacobian s1NeubergerCopyAngles
    simp only [Matrix.cons_val_one, Matrix.cons_val_zero]
    rw [Real.cos_two_mul, hCosStar]
    field_simp [hb.ne']
    ring
  have hJ1 : 0 < s1NeubergerCopyJacobians a b 1 := by
    rw [hJ1Val]
    apply div_pos _ (by linarith)
    nlinarith
  have hJ2 : s1NeubergerCopyJacobians a b 2 < 0 := by
    unfold s1NeubergerCopyJacobians s1NeubergerJacobian s1NeubergerCopyAngles
    simp only [Matrix.cons_val]
    rw [Real.cos_pi, Real.cos_two_pi]
    linarith
  have hJ3Val : s1NeubergerCopyJacobians a b 3 = (4 * b ^ 2 - a ^ 2) / (2 * b) := by
    unfold s1NeubergerCopyJacobians s1NeubergerJacobian s1NeubergerCopyAngles
    simp only [Matrix.cons_val]
    have hAngle : 2 * (2 * Real.pi - φStar) = (2 * Real.pi - 2 * φStar) + 2 * Real.pi := by ring
    rw [Real.cos_two_pi_sub, hAngle, Real.cos_add_two_pi, Real.cos_two_pi_sub,
      Real.cos_two_mul, hCosStar]
    field_simp [hb.ne']
    ring
  have hJ3 : 0 < s1NeubergerCopyJacobians a b 3 := by
    rw [hJ3Val]
    apply div_pos _ (by linarith)
    nlinarith
  have hSigns : ∀ sgn : Fin 4 → ℤ,
      (∀ i : Fin 4,
        (sgn i = 1 ∧ 0 < s1NeubergerCopyJacobians a b i) ∨
        (sgn i = -1 ∧ s1NeubergerCopyJacobians a b i < 0)) →
      sgn = ![-1, 1, -1, 1] ∧
      (∑ i : Fin 4, sgn i) = 0 ∧
      (∑ i : Fin 4, |sgn i|) = 4 := by
    intro sgn hMatch
    have hS0 : sgn 0 = -1 := by
      rcases hMatch 0 with ⟨_, hPos⟩ | ⟨hEq, _⟩
      · linarith
      · exact hEq
    have hS1 : sgn 1 = 1 := by
      rcases hMatch 1 with ⟨hEq, _⟩ | ⟨_, hNeg⟩
      · exact hEq
      · linarith
    have hS2 : sgn 2 = -1 := by
      rcases hMatch 2 with ⟨_, hPos⟩ | ⟨hEq, _⟩
      · linarith
      · exact hEq
    have hS3 : sgn 3 = 1 := by
      rcases hMatch 3 with ⟨hEq, _⟩ | ⟨_, hNeg⟩
      · exact hEq
      · linarith
    have hVec : sgn = ![-1, 1, -1, 1] := by
      ext i
      fin_cases i
      · exact hS0
      · exact hS1
      · exact hS2
      · exact hS3
    refine ⟨hVec, ?_, ?_⟩
    · rw [hVec]
      simp [Fin.sum_univ_four]
    · rw [hVec]
      simp [Fin.sum_univ_four]
  exact ⟨hPeriodic, hDeriv1, hDeriv2, hOrder, hRoots, ⟨hJ0, hJ1, hJ2, hJ3⟩, hSigns⟩

/-- **Headline Theorem 2 (Part B: 2-Vertex Coupled 24-Simplex Complex, Linearized Coupled Block Splitting, Structural Saddle-Node Invariance, and `S¹` Neuberger `0/0`):**
    Formalizes the exact 2-vertex 24-simplex 4D manifold topology (`V = 10`, `S = 24`, `E = 39`,
    `E_int = 15` with shared interior link `(0, 1)`, `E_bdry = 24`, `0` non-manifold tetrahedra),
    proves the exact `2 + 6` block Schur complement determinant factorization
    `det H₈ = det H₆ * det(H_22 - H_26 H₆⁻¹ H_62)` and the exact effective linearized `Z₂`-symmetric
    `2 × 2` shared-link polar block model (`det = (a - b)(a + b)`) splitting symmetric and
    antisymmetric Gribov modes across sequential horizons `0 < s_{G,1} < s_{G,2}` with exact
    3-regime determinant/inertia transitions, proves the general structural saddle-node Poincare-Hopf
    invariance theorem (`1 + 2k` copies from an even-index base plus `k` opposite-parity pairs always
    preserve `W_signed = +1` while `W_unsigned = 1 + 2k`) and instantiates it to the northern-hemisphere
    `3`, `5`, and `9`-copy cascades (`![0, 1, 0]`, `![0, 1, 0, 1, 0]`, `![2, 1, 0, 1, 0, 1, 0, 1, 0]`),
    and proves the exact compact `S¹` Neuberger `0/0` topological obstruction (`W_signed = 0`,
    `W_unsigned > 0`) both universally for any balanced alternating `2k`-copy orbit and concretely
    via `HasDerivAt` root/Jacobian classification of the smooth `2π`-periodic harmonic functional
    `F(φ) = -a cos φ + (b / 2) cos(2 φ)`. -/
theorem thm_mcgr_zero_quartic_coupled_gribov_cascade_and_neuberger_zero :
    (twoVertexSimplices.length = 24 ∧
      twoVertexSimplices.Nodup ∧
      (∀ s ∈ twoVertexSimplices, s.length = 5 ∧ s.Nodup ∧ ∀ v ∈ s, v < 10) ∧
      twoVertexEdges.length = 39 ∧
      twoVertexInteriorEdges.length = 15 ∧
      twoVertexBoundaryEdges.length = 24 ∧
      (0, 1) ∈ twoVertexInteriorEdges ∧
      twoVertexInteriorEdges.length + twoVertexBoundaryEdges.length = twoVertexEdges.length ∧
      twoVertexDistinctTets.length = 68 ∧
      twoVertexNonManifoldTets.length = 0) ∧
    (∀ (H₂₂ : Matrix (Fin 2) (Fin 2) ℝ)
       (H₂₆ : Matrix (Fin 2) (Fin 6) ℝ)
       (H₆₂ : Matrix (Fin 6) (Fin 2) ℝ)
       (H₆₆ : Matrix (Fin 6) (Fin 6) ℝ),
      IsUnit H₆₆.det →
      (Matrix.fromBlocks H₂₂ H₂₆ H₆₂ H₆₆).det =
        H₆₆.det * (H₂₂ - H₂₆ * H₆₆⁻¹ * H₆₂).det) ∧
    (∀ (α₀ b κ : ℝ), 0 < b → b < α₀ → 0 < κ →
      0 < coupledFirstHorizon α₀ b κ ∧
      coupledFirstHorizon α₀ b κ < coupledSecondHorizon α₀ b κ ∧
      coupledSecondHorizon α₀ b κ - coupledFirstHorizon α₀ b κ = 2 * b / κ ∧
      (coupledPolarPencil α₀ b κ (coupledFirstHorizon α₀ b κ)).det = 0 ∧
      (coupledPolarPencil α₀ b κ (coupledSecondHorizon α₀ b κ)).det = 0 ∧
      (∀ s : ℝ, s < coupledFirstHorizon α₀ b κ →
        0 < (coupledPolarPencil α₀ b κ s).det ∧
        ∀ v : Fin 2 → ℝ, v ≠ 0 → 0 < dotProduct v (coupledPolarPencil α₀ b κ s *ᵥ v)) ∧
      (∀ s : ℝ, coupledFirstHorizon α₀ b κ < s → s < coupledSecondHorizon α₀ b κ →
        (coupledPolarPencil α₀ b κ s).det < 0 ∧
        dotProduct ![1, 1] (coupledPolarPencil α₀ b κ s *ᵥ ![1, 1]) < 0 ∧
        0 < dotProduct ![1, -1] (coupledPolarPencil α₀ b κ s *ᵥ ![1, -1])) ∧
      (∀ s : ℝ, coupledSecondHorizon α₀ b κ < s →
        0 < (coupledPolarPencil α₀ b κ s).det ∧
        ∀ v : Fin 2 → ℝ, v ≠ 0 → dotProduct v (coupledPolarPencil α₀ b κ s *ᵥ v) < 0)) ∧
    (∀ (k : ℕ) (indices : Fin (1 + 2 * k) → ℕ),
      indices ⟨0, by omega⟩ % 2 = 0 →
      (∀ j : Fin k,
        indices ⟨1 + 2 * j.val, by omega⟩ % 2 ≠ indices ⟨2 + 2 * j.val, by omega⟩ % 2) →
      signedMorseDegree indices = 1 ∧
      unsignedCopyCount indices = 1 + 2 * (k : ℤ)) ∧
    (signedMorseDegree threeCopyMorseIndices = 1 ∧
      unsignedCopyCount threeCopyMorseIndices = 3 ∧
      signedMorseDegree fiveCopyMorseIndices = 1 ∧
      unsignedCopyCount fiveCopyMorseIndices = 5 ∧
      signedMorseDegree nineCopyMorseIndices = 1 ∧
      unsignedCopyCount nineCopyMorseIndices = 9) ∧
    (∀ (k : ℕ), 0 < k → ∀ (indices : Fin (2 * k) → ℕ),
      (∀ j : Fin k,
        indices ⟨2 * j.val, by omega⟩ % 2 ≠ indices ⟨2 * j.val + 1, by omega⟩ % 2) →
      signedMorseDegree indices = 0 ∧
      unsignedCopyCount indices = 2 * (k : ℤ) ∧
      0 < unsignedCopyCount indices) ∧
    (∀ (a b : ℝ), 0 < a → a < 2 * b →
      (∀ φ : ℝ, s1NeubergerPotential a b (φ + 2 * Real.pi) = s1NeubergerPotential a b φ) ∧
      (∀ φ : ℝ, HasDerivAt (s1NeubergerPotential a b) (s1NeubergerGauge a b φ) φ) ∧
      (∀ φ : ℝ, HasDerivAt (s1NeubergerGauge a b) (s1NeubergerJacobian a b φ) φ) ∧
      (0 < s1NeubergerCopyAngles a b 1 ∧
        s1NeubergerCopyAngles a b 1 < Real.pi ∧
        Real.pi < s1NeubergerCopyAngles a b 3 ∧
        s1NeubergerCopyAngles a b 3 < 2 * Real.pi) ∧
      (∀ φ : ℝ, 0 ≤ φ → φ < 2 * Real.pi →
        (s1NeubergerGauge a b φ = 0 ↔
          φ = s1NeubergerCopyAngles a b 0 ∨
          φ = s1NeubergerCopyAngles a b 1 ∨
          φ = s1NeubergerCopyAngles a b 2 ∨
          φ = s1NeubergerCopyAngles a b 3)) ∧
      (s1NeubergerCopyJacobians a b 0 < 0 ∧
        0 < s1NeubergerCopyJacobians a b 1 ∧
        s1NeubergerCopyJacobians a b 2 < 0 ∧
        0 < s1NeubergerCopyJacobians a b 3) ∧
      (∀ sgn : Fin 4 → ℤ,
        (∀ i : Fin 4,
          (sgn i = 1 ∧ 0 < s1NeubergerCopyJacobians a b i) ∨
          (sgn i = -1 ∧ s1NeubergerCopyJacobians a b i < 0)) →
        sgn = ![-1, 1, -1, 1] ∧
        (∑ i : Fin 4, sgn i) = 0 ∧
        (∑ i : Fin 4, |sgn i|) = 4)) := by
  refine ⟨twoVertexComplex_topology_exact, ?_, ?_, ?_, poincare_hopf_three_five_nine_cascades, ?_, ?_⟩
  · intro H₂₂ H₂₆ H₆₂ H₆₆ hUnit
    exact schur_complement_det_two_plus_six H₂₂ H₂₆ H₆₂ H₆₆ hUnit
  · intro α₀ b κ hb hα hκ
    exact coupledPolarPencil_sequential_horizons α₀ b κ hb hα hκ
  · intro k indices hBaseEven hPairs
    exact saddleNode_cascade_invariance k indices hBaseEven hPairs
  · intro k hk indices hAlt
    exact alternating_even_neuberger_zero k hk indices hAlt
  · intro a b ha hab
    exact s1_neuberger_periodic_four_copy_obstruction a b ha hab

/-! ## Section 3: Master Scope-Boundary Ledger and Non-Vacuity Closure -/

/-- Epistemic status marker separating formally closed results from explicit open research frontiers. -/
inductive ScopeFrontierStatus where
  | proved : ScopeFrontierStatus
  | openFrontier : ScopeFrontierStatus
  deriving DecidableEq

/-- Structured scope-boundary ledger pairing the four proved Part A / Part B formal closures with
    the four explicitly open continuum and macroscopic frontiers. -/
structure McgrScopeBoundaryLedger where
  conformal_tt_decomposition_closed : ScopeFrontierStatus
  starobinsky_r2_ghost_free_lift_closed : ScopeFrontierStatus
  coupled_two_vertex_gribov_splitting_closed : ScopeFrontierStatus
  poincare_hopf_and_neuberger_zero_closed : ScopeFrontierStatus
  continuum_4d_regge_measure_open : ScopeFrontierStatus
  asymptotic_m_inf_finite_weyl_perfect_action_open : ScopeFrontierStatus
  global_fmd_many_vertex_gribov_measure_open : ScopeFrontierStatus
  evaporating_bh_metric_backreaction_open : ScopeFrontierStatus

/-- Canonical scope-boundary ledger for this module: four closed algebraic/topological closures and
    four explicitly open continuum/macroscopic frontiers. -/
def mcgrCanonicalScopeBoundary : McgrScopeBoundaryLedger where
  conformal_tt_decomposition_closed := .proved
  starobinsky_r2_ghost_free_lift_closed := .proved
  coupled_two_vertex_gribov_splitting_closed := .proved
  poincare_hopf_and_neuberger_zero_closed := .proved
  continuum_4d_regge_measure_open := .openFrontier
  asymptotic_m_inf_finite_weyl_perfect_action_open := .openFrontier
  global_fmd_many_vertex_gribov_measure_open := .openFrontier
  evaporating_bh_metric_backreaction_open := .openFrontier

/-- Concrete non-vacuous coupled `2 + 6` witness parameters (`α₀ = 4`, `b = 1`, `κ = 10`,
    `H₆₆ = 2 • I₆`, giving horizons `s_{G,1} = 3 / 10` and `s_{G,2} = 1 / 2`). -/
private lemma coupled_horizon_witness_and_neuberger_witness :
    (coupledFirstHorizon 4 1 10 = 3 / 10 ∧
      coupledSecondHorizon 4 1 10 = 1 / 2 ∧
      0 < coupledFirstHorizon 4 1 10 ∧
      coupledFirstHorizon 4 1 10 < coupledSecondHorizon 4 1 10 ∧
      0 < (Matrix.fromBlocks (coupledPolarPencil 4 1 10 (1 / 5)) 0 0 ((2 : ℝ) • (1 : Matrix (Fin 6) (Fin 6) ℝ))).det ∧
      (Matrix.fromBlocks (coupledPolarPencil 4 1 10 (2 / 5)) 0 0 ((2 : ℝ) • (1 : Matrix (Fin 6) (Fin 6) ℝ))).det < 0 ∧
      0 < (Matrix.fromBlocks (coupledPolarPencil 4 1 10 (3 / 5)) 0 0 ((2 : ℝ) • (1 : Matrix (Fin 6) (Fin 6) ℝ))).det) ∧
    (s1NeubergerCopyJacobians 1 1 0 < 0 ∧
      0 < s1NeubergerCopyJacobians 1 1 1 ∧
      s1NeubergerCopyJacobians 1 1 2 < 0 ∧
      0 < s1NeubergerCopyJacobians 1 1 3 ∧
      (∑ i : Fin 4, (![-1, 1, -1, 1] : Fin 4 → ℤ) i) = 0 ∧
      (∑ i : Fin 4, |((![-1, 1, -1, 1] : Fin 4 → ℤ) i)|) = 4) := by
  have hS1 : coupledFirstHorizon 4 1 10 = 3 / 10 := by
    unfold coupledFirstHorizon
    norm_num
  have hS2 : coupledSecondHorizon 4 1 10 = 1 / 2 := by
    unfold coupledSecondHorizon
    norm_num
  have hD6Det : ((2 : ℝ) • (1 : Matrix (Fin 6) (Fin 6) ℝ)).det = 64 := by
    rw [Matrix.det_smul, Matrix.det_one]
    norm_num
  have hD6Unit : IsUnit ((2 : ℝ) • (1 : Matrix (Fin 6) (Fin 6) ℝ)).det := by
    rw [hD6Det]
    exact isUnit_iff_ne_zero.mpr (by norm_num)
  have hBlockDet : ∀ s : ℝ,
      (Matrix.fromBlocks (coupledPolarPencil 4 1 10 s) 0 0 ((2 : ℝ) • (1 : Matrix (Fin 6) (Fin 6) ℝ))).det =
        64 * (coupledPolarPencil 4 1 10 s).det := by
    intro s
    rw [schur_complement_det_two_plus_six _ _ _ _ hD6Unit, hD6Det]
    simp only [Matrix.zero_mul, Matrix.mul_zero, sub_zero]
  have hPencil := coupledPolarPencil_sequential_horizons 4 1 10 (by norm_num) (by norm_num) (by norm_num)
  have hDet1 : 0 < (Matrix.fromBlocks (coupledPolarPencil 4 1 10 (1 / 5)) 0 0 ((2 : ℝ) • (1 : Matrix (Fin 6) (Fin 6) ℝ))).det := by
    rw [hBlockDet]
    have hP := (hPencil.2.2.2.2.2.1 (1 / 5) (by rw [hS1]; norm_num)).1
    linarith
  have hDet2 : (Matrix.fromBlocks (coupledPolarPencil 4 1 10 (2 / 5)) 0 0 ((2 : ℝ) • (1 : Matrix (Fin 6) (Fin 6) ℝ))).det < 0 := by
    rw [hBlockDet]
    have hP := (hPencil.2.2.2.2.2.2.1 (2 / 5) (by rw [hS1]; norm_num) (by rw [hS2]; norm_num)).1
    linarith
  have hDet3 : 0 < (Matrix.fromBlocks (coupledPolarPencil 4 1 10 (3 / 5)) 0 0 ((2 : ℝ) • (1 : Matrix (Fin 6) (Fin 6) ℝ))).det := by
    rw [hBlockDet]
    have hP := (hPencil.2.2.2.2.2.2.2 (3 / 5) (by rw [hS2]; norm_num)).1
    linarith
  have hNeub := s1_neuberger_periodic_four_copy_obstruction 1 1 (by norm_num) (by norm_num)
  have hSumZero : (∑ i : Fin 4, (![-1, 1, -1, 1] : Fin 4 → ℤ) i) = 0 := by
    simp [Fin.sum_univ_four]
  have hSumFour : (∑ i : Fin 4, |((![-1, 1, -1, 1] : Fin 4 → ℤ) i)|) = 4 := by
    simp [Fin.sum_univ_four]
  exact ⟨⟨hS1, hS2, by linarith, by linarith, hDet1, hDet2, hDet3⟩,
    ⟨hNeub.2.2.2.2.2.1.1, hNeub.2.2.2.2.2.1.2.1, hNeub.2.2.2.2.2.1.2.2.1,
      hNeub.2.2.2.2.2.1.2.2.2, hSumZero, hSumFour⟩⟩

/-- **Headline Theorem 3 (Explicit Scope-Boundary and Non-Vacuity Master Theorem):**
    Bundles non-vacuous concrete witnesses for every mathematical closure in Theorems 1 and 2
    (exact `4 + 1 + 3 = 8` orthonormal basis, conformal `-1/2 -> +7/2` Starobinsky lift with fixed
    TT graviton eigenvalues `2`, exact 2-vertex 24-simplex manifold counts, concrete `2 + 6` Schur
    block determinant sign flips across `s_{G,1} = 3/10 < s_{G,2} = 1/2`, `3`/`5`/`9`-copy
    Poincare-Hopf `W_signed = +1` cascades, and the concrete `a = b = 1` smooth `S¹` Neuberger
    `W_signed = 0` vs `W_unsigned = 4` obstruction) alongside the structural rank-1 null-space
    boundary (`dotProduct u v = 0 → ΔH *ᵥ v = 0`) and the explicit open-frontier scope ledger
    (`continuum_4d_regge_measure_open`, `asymptotic_m_inf_finite_weyl_perfect_action_open`,
    `global_fmd_many_vertex_gribov_measure_open`, `evaporating_bh_metric_backreaction_open`). -/
theorem thm_mcgr_master_scope_boundary :
    (eightRayOrthonormalBasisᵀ * eightRayOrthonormalBasis = 1 ∧
      let H₀ := irreducibleDiagonalHessian (1 / 1000) (-(1 / 2)) 2
      let Htot := H₀ + starobinskyRankOneUpdate (1 / 4) 1 conformalBasisVec
      dotProduct conformalBasisVec (H₀ *ᵥ conformalBasisVec) / 8 < 0 ∧
      0 < dotProduct conformalBasisVec (Htot *ᵥ conformalBasisVec) / 8 ∧
      (∀ k : Fin 3, dotProduct (ttBasisVec k) (Htot *ᵥ ttBasisVec k) / 8 = 2)) ∧
    (∀ (cR V : ℝ) (u v : Fin 8 → ℝ),
      dotProduct u v = 0 → starobinskyRankOneUpdate cR V u *ᵥ v = 0) ∧
    (twoVertexSimplices.length = 24 ∧
      twoVertexEdges.length = 39 ∧
      twoVertexInteriorEdges.length = 15 ∧
      twoVertexBoundaryEdges.length = 24 ∧
      twoVertexNonManifoldTets.length = 0 ∧
      coupledFirstHorizon 4 1 10 = 3 / 10 ∧
      coupledSecondHorizon 4 1 10 = 1 / 2 ∧
      0 < (Matrix.fromBlocks (coupledPolarPencil 4 1 10 (1 / 5)) 0 0 ((2 : ℝ) • (1 : Matrix (Fin 6) (Fin 6) ℝ))).det ∧
      (Matrix.fromBlocks (coupledPolarPencil 4 1 10 (2 / 5)) 0 0 ((2 : ℝ) • (1 : Matrix (Fin 6) (Fin 6) ℝ))).det < 0 ∧
      0 < (Matrix.fromBlocks (coupledPolarPencil 4 1 10 (3 / 5)) 0 0 ((2 : ℝ) • (1 : Matrix (Fin 6) (Fin 6) ℝ))).det) ∧
    (signedMorseDegree threeCopyMorseIndices = 1 ∧
      signedMorseDegree fiveCopyMorseIndices = 1 ∧
      signedMorseDegree nineCopyMorseIndices = 1 ∧
      s1NeubergerCopyJacobians 1 1 0 < 0 ∧
      0 < s1NeubergerCopyJacobians 1 1 1 ∧
      s1NeubergerCopyJacobians 1 1 2 < 0 ∧
      0 < s1NeubergerCopyJacobians 1 1 3 ∧
      (∑ i : Fin 4, (![-1, 1, -1, 1] : Fin 4 → ℤ) i) = 0 ∧
      (∑ i : Fin 4, |((![-1, 1, -1, 1] : Fin 4 → ℤ) i)|) = 4) ∧
    (mcgrCanonicalScopeBoundary.conformal_tt_decomposition_closed = .proved ∧
      mcgrCanonicalScopeBoundary.starobinsky_r2_ghost_free_lift_closed = .proved ∧
      mcgrCanonicalScopeBoundary.coupled_two_vertex_gribov_splitting_closed = .proved ∧
      mcgrCanonicalScopeBoundary.poincare_hopf_and_neuberger_zero_closed = .proved ∧
      mcgrCanonicalScopeBoundary.continuum_4d_regge_measure_open = .openFrontier ∧
      mcgrCanonicalScopeBoundary.asymptotic_m_inf_finite_weyl_perfect_action_open = .openFrontier ∧
      mcgrCanonicalScopeBoundary.global_fmd_many_vertex_gribov_measure_open = .openFrontier ∧
      mcgrCanonicalScopeBoundary.evaporating_bh_metric_backreaction_open = .openFrontier ∧
      mcgrCanonicalScopeBoundary.continuum_4d_regge_measure_open ≠ .proved ∧
      mcgrCanonicalScopeBoundary.asymptotic_m_inf_finite_weyl_perfect_action_open ≠ .proved ∧
      mcgrCanonicalScopeBoundary.global_fmd_many_vertex_gribov_measure_open ≠ .proved ∧
      mcgrCanonicalScopeBoundary.evaporating_bh_metric_backreaction_open ≠ .proved) := by
  have hCure := starobinsky_conformal_cure_witness
  have hTopo := twoVertexComplex_topology_exact
  obtain ⟨⟨hS1, hS2, _, _, hDet1, hDet2, hDet3⟩, ⟨hN0, hN1, hN2, hN3, hNSum0, hNSum4⟩⟩ :=
    coupled_horizon_witness_and_neuberger_witness
  have hPH := poincare_hopf_three_five_nine_cascades
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · exact ⟨eightRay_orthonormal_matrix_identities.1, hCure.2.2.2.2.1, hCure.2.2.2.2.2.1,
      fun k => (hCure.2.2.2.2.2.2.1 k).2⟩
  · intro cR V u v hUV
    ext i
    simp only [Matrix.mulVec, starobinskyRankOneUpdate, Matrix.of_apply, Pi.zero_apply, dotProduct_fin8]
    have hFactor :
        (2 * cR / V) * u i * u 0 * v 0 + (2 * cR / V) * u i * u 1 * v 1 +
        (2 * cR / V) * u i * u 2 * v 2 + (2 * cR / V) * u i * u 3 * v 3 +
        (2 * cR / V) * u i * u 4 * v 4 + (2 * cR / V) * u i * u 5 * v 5 +
        (2 * cR / V) * u i * u 6 * v 6 + (2 * cR / V) * u i * u 7 * v 7 =
          (2 * cR / V) * u i *
            (u 0 * v 0 + u 1 * v 1 + u 2 * v 2 + u 3 * v 3 +
             u 4 * v 4 + u 5 * v 5 + u 6 * v 6 + u 7 * v 7) := by ring
    rw [hFactor, ← dotProduct_fin8, hUV, mul_zero]
  · exact ⟨hTopo.1, hTopo.2.2.2.1, hTopo.2.2.2.2.1, hTopo.2.2.2.2.2.1, hTopo.2.2.2.2.2.2.2.2.2,
      hS1, hS2, hDet1, hDet2, hDet3⟩
  · exact ⟨hPH.1, hPH.2.2.1, hPH.2.2.2.2.1, hN0, hN1, hN2, hN3, hNSum0, hNSum4⟩
  · exact ⟨rfl, rfl, rfl, rfl, rfl, rfl, rfl, rfl,
      by decide, by decide, by decide, by decide⟩

end MultivertexCurvedGribovAndReggeSofteningCounterterm
end Vibe

end

end
