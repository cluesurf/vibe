module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.Rat.Defs
public import Mathlib.LinearAlgebra.Matrix.Trace

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Fundamental Physics Walls and Nuisance-Projected Identifiability

Scope: Exact algebraic identities for nuisance-projected Fisher Jacobians P_perp = I - J_nu (J_nu^T J_nu)^{-1} J_nu^T, balanced 2x2 factorial valence-arousal orthogonality and collinearity collapse, 1-loop D_4 vs Z^4 Yang-Mills Lambda-ratio and crossover-window monotonicity, {3,4,3,4} double-horizon exponential warp scaling lambda^{-2k} and 4D unimodular trace-free constant-shift decoupling, 1-loop Standard Model vs Pati-Salam Spin(10) gauge unification slope algebra, and non-amenable exponential shell growth with exact bijective time-reversal two-sided dispersion symmetry.
Does not prove: Continuum 4D Yang-Mills existence or intermediate-coupling gap continuity, a first-principles derivation of the cosmological shell count k = 80 or the O(1) dark-energy prefactor, empirical human TMS-EEG or cosmological dataset outcomes, non-perturbative two-loop Yukawa threshold splittings, or a dynamical derivation of the low-entropy initial boundary condition from bare U.

Lean `4.35.0` + Mathlib `v4.35.0` formalization of six headline theorems paired with
`test/verify/physics-walls-and-identifiability.ts`:

1. `Vibe.PhysicsWallsAndIdentifiability.thm_pw_nuisance_projector_idempotent_and_orthogonal`:
   Exact symmetry, idempotence (`P_⊥² = P_⊥`), nuisance annihilation (`P_⊥ J_ν = 0`), nuisance-shift
   invariance (`P_⊥ (J_θ + J_ν A) = P_⊥ J_θ`), and positive semidefiniteness of the projected Fisher
   quadratic form for arbitrary finite-dimensional matrices over `ℝ`.
2. `Vibe.PhysicsWallsAndIdentifiability.thm_pw_balanced_2x2_valence_arousal_orthogonality`:
   Exact orthogonality of balanced `2 × 2` `(I, V)` factorial contrasts to `C`-even arousal,
   full-rank projected Fisher determinant `16 > 0`, and exact rank collapse (`det = 0`) when valence
   is linearly confounded with arousal and integration.
3. `Vibe.PhysicsWallsAndIdentifiability.thm_pw_d4_ym_crossover_window_and_lambda_matching`:
   Exact `D₄` vs `ℤ⁴` 1-loop asymptotic `Λ`-ratio contraction (`0 < Λ_{D₄} / Λ_{ℤ⁴} < 1`), weak-coupling
   plaquette slope ratio `11 / 16 < 1`, and finite crossover-window coupling inversion `g_UV² < g_D²`.
4. `Vibe.PhysicsWallsAndIdentifiability.thm_pw_double_horizon_warp_and_unimodular_decoupling`:
   Exact `{3,4,3,4}` warp identity `(λ⁻¹^k)² = λ⁻¹^(2k)` (`λ = 3 + 2 √2`), strict monotone decay
   in shell depth, and exact 4D unimodular trace-free decoupling `T_tf(T + c • g) = T_tf(T)` and
   `Tr(g⁻¹ T_tf(T)) = 0`.
5. `Vibe.PhysicsWallsAndIdentifiability.thm_pw_spin10_rge_unification_miss_and_threshold_shift`:
   Exact 1-loop Standard Model beta-difference ratio `218 / 115`, single-scale unification obstruction
   whenever `115 (α₁⁻¹ − α₂⁻¹) ≠ 218 (α₂⁻¹ − α₃⁻¹)`, and exact non-singular (`det = -386 / 9 ≠ 0`)
   Pati-Salam intermediate-threshold solution unifying all three couplings.
6. `Vibe.PhysicsWallsAndIdentifiability.thm_pw_nonamenable_twosided_dispersion_and_no_recurrence`:
   Exact exponential shell growth `18^D ≤ S(D)`, unbounded ternary state volume (excluding finite-box
   Poincaré recurrence), and exact two-sided dispersion symmetry `R(U⁻¹^[n] x₀) = R(U^[n] x₀)` for
   any time-reversal-symmetric minimum-support waist state under `T U = U⁻¹ T`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace PhysicsWallsAndIdentifiability

open Matrix

/-! ## Section 1: Exact Nuisance-Projected Jacobian Orthogonal Projector `P_⊥` -/

/-- Orthogonal complement projector `P_⊥ = I - J_ν G_inv J_νᵀ` onto the subspace orthogonal to the
    column space of the nuisance Jacobian `J_ν` (`G_inv = (J_νᵀ J_ν)⁻¹`). -/
def pwProj {m q : ℕ} (Jnu : Matrix (Fin m) (Fin q) ℝ)
    (Ginv : Matrix (Fin q) (Fin q) ℝ) : Matrix (Fin m) (Fin m) ℝ :=
  1 - Jnu * Ginv * Jnuᵀ

/-- Headline Theorem 1: For any `m × q` nuisance Jacobian `J_ν` and symmetric inverse Gram matrix
    `G_inv` satisfying `G_inv (J_νᵀ J_ν) = I_q`, the nuisance projector `P_⊥ = I - J_ν G_inv J_νᵀ`
    is symmetric (`P_⊥ᵀ = P_⊥`), idempotent (`P_⊥² = P_⊥`), annihilates every nuisance direction
    (`P_⊥ J_ν = 0`), leaves `P_⊥ J_θ` invariant under arbitrary nuisance mixing `J_θ ↦ J_θ + J_ν A`,
    and induces a positive-semidefinite projected Fisher quadratic form `vᵀ (P_⊥ J_θ)ᵀ (P_⊥ J_θ) v ≥ 0`. -/
theorem thm_pw_nuisance_projector_idempotent_and_orthogonal :
    ∀ (m q p : ℕ) (Jnu : Matrix (Fin m) (Fin q) ℝ) (Ginv : Matrix (Fin q) (Fin q) ℝ)
      (Jth : Matrix (Fin m) (Fin p) ℝ) (A : Matrix (Fin q) (Fin p) ℝ),
      Ginvᵀ = Ginv →
      Ginv * (Jnuᵀ * Jnu) = 1 →
      (pwProj Jnu Ginv)ᵀ = pwProj Jnu Ginv ∧
      pwProj Jnu Ginv * pwProj Jnu Ginv = pwProj Jnu Ginv ∧
      pwProj Jnu Ginv * Jnu = 0 ∧
      pwProj Jnu Ginv * (Jth + Jnu * A) = pwProj Jnu Ginv * Jth ∧
      (∀ v : Fin p → ℝ,
        0 ≤ dotProduct v (((pwProj Jnu Ginv * Jth)ᵀ * (pwProj Jnu Ginv * Jth)) *ᵥ v)) := by
  intro m q p Jnu Ginv Jth A hSymG hLeft
  have hSymP : (pwProj Jnu Ginv)ᵀ = pwProj Jnu Ginv := by
    unfold pwProj
    rw [Matrix.transpose_sub, Matrix.transpose_one, Matrix.transpose_mul, Matrix.transpose_mul,
      Matrix.transpose_transpose, hSymG, ← Matrix.mul_assoc]
  have hAnn : pwProj Jnu Ginv * Jnu = 0 := by
    unfold pwProj
    rw [Matrix.sub_mul, Matrix.one_mul, Matrix.mul_assoc, Matrix.mul_assoc, hLeft, Matrix.mul_one,
      sub_self]
  have hIdem : pwProj Jnu Ginv * pwProj Jnu Ginv = pwProj Jnu Ginv := by
    calc
      pwProj Jnu Ginv * pwProj Jnu Ginv
          = pwProj Jnu Ginv * (1 - Jnu * Ginv * Jnuᵀ) := rfl
      _ = pwProj Jnu Ginv * 1 - pwProj Jnu Ginv * (Jnu * (Ginv * Jnuᵀ)) := by
        rw [Matrix.mul_sub, Matrix.mul_assoc Jnu Ginv Jnuᵀ]
      _ = pwProj Jnu Ginv - (pwProj Jnu Ginv * Jnu) * (Ginv * Jnuᵀ) := by
        rw [Matrix.mul_one, ← Matrix.mul_assoc]
      _ = pwProj Jnu Ginv - 0 * (Ginv * Jnuᵀ) := by rw [hAnn]
      _ = pwProj Jnu Ginv := by rw [Matrix.zero_mul, sub_zero]
  have hInv : pwProj Jnu Ginv * (Jth + Jnu * A) = pwProj Jnu Ginv * Jth := by
    rw [Matrix.mul_add, ← Matrix.mul_assoc, hAnn, Matrix.zero_mul, add_zero]
  refine ⟨hSymP, hIdem, hAnn, hInv, ?_⟩
  intro v
  let M : Matrix (Fin m) (Fin p) ℝ := pwProj Jnu Ginv * Jth
  have hAdj : ∀ w : Fin m → ℝ, dotProduct v (Mᵀ *ᵥ w) = dotProduct (M *ᵥ v) w := by
    intro w
    simp only [dotProduct, Matrix.mulVec, Matrix.transpose_apply]
    simp_rw [Finset.mul_sum]
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl (fun i _ => ?_)
    rw [Finset.sum_mul]
    refine Finset.sum_congr rfl (fun j _ => ?_)
    ring
  have hQuad : dotProduct v ((Mᵀ * M) *ᵥ v) = ∑ i : Fin m, (M *ᵥ v) i ^ 2 := by
    rw [← Matrix.mulVec_mulVec, hAdj (M *ᵥ v)]
    simp only [dotProduct]
    refine Finset.sum_congr rfl (fun i _ => ?_)
    ring
  change 0 ≤ dotProduct v ((Mᵀ * M) *ᵥ v)
  rw [hQuad]
  exact Finset.sum_nonneg (fun i _ => sq_nonneg ((M *ᵥ v) i))

/-! ## Section 2: Balanced `2 × 2` Valence-Arousal Factorial Orthogonality & Collapse -/

/-- `C`-even arousal/salience nuisance vector across the four `2 × 2` cells `(±I, ±V)`. -/
def pwArousal4 : Fin 4 → ℝ := ![1, 1, 1, 1]

/-- Balanced integration contrast `c_I = (+1, +1, -1, -1)` across the four `2 × 2` cells. -/
def pwContrastI4 : Fin 4 → ℝ := ![1, 1, -1, -1]

/-- Balanced `C`-odd valence contrast `c_V = (+1, -1, +1, -1)` across the four `2 × 2` cells. -/
def pwContrastV4 : Fin 4 → ℝ := ![1, -1, 1, -1]

/-- Exact `4 × 4` orthogonal projector annihilating the constant arousal subspace `span(1,1,1,1)`. -/
def pwProjArousal4 : Matrix (Fin 4) (Fin 4) ℝ :=
  1 - (1 / 4 : ℝ) • Matrix.of (fun (_ _ : Fin 4) => (1 : ℝ))

/-- Exact `2 × 2` Fisher Gram determinant `‖u‖² ‖w‖² - (u · w)²` of two projected contrast columns. -/
def pwGramDet2 (u w : Fin 4 → ℝ) : ℝ :=
  dotProduct u u * dotProduct w w - dotProduct u w ^ 2

/-- Headline Theorem 2: In the balanced `2 × 2` arousal-canceling protocol, `(c_I, c_V)` are
    strictly orthogonal to the `C`-even arousal subspace and to each other, are fixed by `P_⊥`,
    and attain full-rank projected Fisher Gram determinant `16 > 0`. Conversely, any confounded
    design in which the valence column lies in `span(arousal, c_I)` suffers exact rank collapse
    (`det = 0`) after nuisance projection. -/
theorem thm_pw_balanced_2x2_valence_arousal_orthogonality :
    (dotProduct pwContrastI4 pwArousal4 = 0 ∧
      dotProduct pwContrastV4 pwArousal4 = 0 ∧
      dotProduct pwContrastI4 pwContrastV4 = 0) ∧
    (pwProjArousal4 *ᵥ pwArousal4 = 0 ∧
      pwProjArousal4 *ᵥ pwContrastI4 = pwContrastI4 ∧
      pwProjArousal4 *ᵥ pwContrastV4 = pwContrastV4) ∧
    (pwGramDet2 (pwProjArousal4 *ᵥ pwContrastI4) (pwProjArousal4 *ᵥ pwContrastV4) = 16) ∧
    (∀ α β : ℝ,
      let vConf : Fin 4 → ℝ := fun i => α * pwArousal4 i + β * pwContrastI4 i
      pwProjArousal4 *ᵥ vConf = (fun i => β * pwContrastI4 i) ∧
      pwGramDet2 (pwProjArousal4 *ᵥ pwContrastI4) (pwProjArousal4 *ᵥ vConf) = 0) := by
  have hIA : dotProduct pwContrastI4 pwArousal4 = 0 := by
    simp [dotProduct, Fin.sum_univ_four, pwContrastI4, pwArousal4]
    norm_num
  have hVA : dotProduct pwContrastV4 pwArousal4 = 0 := by
    simp [dotProduct, Fin.sum_univ_four, pwContrastV4, pwArousal4]
    norm_num
  have hIV : dotProduct pwContrastI4 pwContrastV4 = 0 := by
    simp [dotProduct, Fin.sum_univ_four, pwContrastI4, pwContrastV4]
    norm_num
  have hPA : pwProjArousal4 *ᵥ pwArousal4 = 0 := by
    funext i
    fin_cases i <;>
      simp [pwProjArousal4, pwArousal4, Matrix.mulVec, dotProduct, Fin.sum_univ_four,
        Matrix.sub_apply, Matrix.one_apply, Matrix.smul_apply, Matrix.of_apply, smul_eq_mul] <;>
      norm_num
  have hPI : pwProjArousal4 *ᵥ pwContrastI4 = pwContrastI4 := by
    funext i
    fin_cases i <;>
      simp [pwProjArousal4, pwContrastI4, Matrix.mulVec, dotProduct, Fin.sum_univ_four,
        Matrix.sub_apply, Matrix.one_apply, Matrix.smul_apply, Matrix.of_apply, smul_eq_mul] <;>
      norm_num
  have hPV : pwProjArousal4 *ᵥ pwContrastV4 = pwContrastV4 := by
    funext i
    fin_cases i <;>
      simp [pwProjArousal4, pwContrastV4, Matrix.mulVec, dotProduct, Fin.sum_univ_four,
        Matrix.sub_apply, Matrix.one_apply, Matrix.smul_apply, Matrix.of_apply, smul_eq_mul] <;>
      norm_num
  have hDet : pwGramDet2 (pwProjArousal4 *ᵥ pwContrastI4) (pwProjArousal4 *ᵥ pwContrastV4) = 16 := by
    rw [hPI, hPV]
    simp [pwGramDet2, dotProduct, Fin.sum_univ_four, pwContrastI4, pwContrastV4]
    norm_num
  refine ⟨⟨hIA, hVA, hIV⟩, ⟨hPA, hPI, hPV⟩, hDet, ?_⟩
  intro α β vConf
  have hProjConf : pwProjArousal4 *ᵥ vConf = (fun i => β * pwContrastI4 i) := by
    funext i
    fin_cases i <;>
      simp [vConf, pwProjArousal4, pwArousal4, pwContrastI4, Matrix.mulVec, dotProduct,
        Fin.sum_univ_four, Matrix.sub_apply, Matrix.one_apply, Matrix.smul_apply, Matrix.of_apply,
        smul_eq_mul] <;>
      ring
  refine ⟨hProjConf, ?_⟩
  rw [hPI, hProjConf]
  simp [pwGramDet2, dotProduct, Fin.sum_univ_four, pwContrastI4]
  ring

/-! ## Section 3: 4D `D₄` vs `ℤ⁴` Yang-Mills 1-Loop `Λ`-Ratio & Crossover-Window Ordering -/

/-- Exact 1-loop asymptotic scale ratio `Λ_{D₄} / Λ_{ℤ⁴} = exp(-(c_{D₄} - c_{ℤ⁴}) / (2 b₀))`. -/
noncomputable def pwLambdaRatio (b0 cD4 cZ4 : ℝ) : ℝ :=
  Real.exp (-(cD4 - cZ4) / (2 * b0))

/-- Headline Theorem 3: Exact 1-loop `D₄` vs `ℤ⁴` Yang-Mills scale matching (`0 < Λ_{D₄}/Λ_{ℤ⁴} < 1`
    whenever `c_{D₄} > c_{ℤ⁴}` and `b₀ > 0`, strictly decreasing in `c_{D₄} - c_{ℤ⁴}`), exact
    weak-coupling plaquette slope contraction `(11/64) / (1/4) = 11/16 < 1`, and strict bare-coupling
    inversion `0 < g_UV² < g_D²` across any finite intermediate crossover interval `(β_D, β_UV)`. -/
theorem thm_pw_d4_ym_crossover_window_and_lambda_matching :
    (∀ b0 cD4 cZ4 : ℝ, 0 < b0 → cZ4 < cD4 →
      0 < pwLambdaRatio b0 cD4 cZ4 ∧ pwLambdaRatio b0 cD4 cZ4 < 1) ∧
    (∀ b0 d1 d2 : ℝ, 0 < b0 → d1 < d2 →
      Real.exp (-d2 / (2 * b0)) < Real.exp (-d1 / (2 * b0))) ∧
    (((11 / 64 : ℚ) / (1 / 4) = 11 / 16) ∧ ((11 / 16 : ℚ) < 1)) ∧
    (∀ Nc βD βUV : ℝ, 0 < Nc → 0 < βD → βD < βUV →
      0 < βUV - βD ∧ 0 < Nc / βUV ∧ Nc / βUV < Nc / βD) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro b0 cD4 cZ4 hb0 hlt
    unfold pwLambdaRatio
    refine ⟨Real.exp_pos _, ?_⟩
    rw [Real.exp_lt_one_iff]
    exact div_neg_of_neg_of_pos (by linarith) (by linarith)
  · intro b0 d1 d2 hb0 hlt
    rw [Real.exp_lt_exp]
    exact div_lt_div_of_pos_right (by linarith) (by linarith)
  · constructor <;> norm_num
  · intro Nc βD βUV hNc hβD hlt
    have hβUV : 0 < βUV := lt_trans hβD hlt
    refine ⟨by linarith, div_pos hNc hβUV, ?_⟩
    rw [div_lt_div_iff₀ hβUV hβD]
    nlinarith

/-! ## Section 4: `{3,4,3,4}` Double-Horizon Warp Scaling `λ^{-2k}` & Unimodular Decoupling -/

/-- Exact `{3,4,3,4}` cell-hop warp factor `λ = 3 + 2 √2 = exp(arccosh 3)`. -/
noncomputable def pwLam : ℝ := 3 + 2 * Real.sqrt 2

/-- Inverse `{3,4,3,4}` cell-hop warp factor `λ⁻¹ = 3 - 2 √2`. -/
noncomputable def pwLamInv : ℝ := 3 - 2 * Real.sqrt 2

/-- Exact 4D trace-free unimodular projection `T_tf(T) = T - (1/4) Tr(g⁻¹ T) g`. -/
def pwTraceFree4 (gInv g T : Matrix (Fin 4) (Fin 4) ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  T - ((1 / 4 : ℝ) * (gInv * T).trace) • g

/-- Headline Theorem 4: Exact `{3,4,3,4}` double-horizon exponential scaling identity
    `(λ⁻¹^k)² = λ⁻¹^(2k)` with strict monotone decay in shell depth `k`, paired with exact 4D
    unimodular trace-free constant-shift decoupling `T_tf(T + c • g) = T_tf(T)` and exact
    tracelessness `Tr(g⁻¹ T_tf(T)) = 0` whenever `Tr(g⁻¹ g) = 4`. -/
theorem thm_pw_double_horizon_warp_and_unimodular_decoupling :
    (pwLam * pwLamInv = 1 ∧ 0 < pwLamInv ∧ pwLamInv < 1) ∧
    (∀ k : ℕ, (pwLamInv ^ k) ^ 2 = pwLamInv ^ (2 * k)) ∧
    (∀ k1 k2 : ℕ, k1 < k2 → pwLamInv ^ (2 * k2) < pwLamInv ^ (2 * k1)) ∧
    (∀ (gInv g T : Matrix (Fin 4) (Fin 4) ℝ) (c : ℝ),
      (gInv * g).trace = 4 →
      pwTraceFree4 gInv g (T + c • g) = pwTraceFree4 gInv g T ∧
      (gInv * pwTraceFree4 gInv g T).trace = 0) := by
  have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 2)
  have hPos2 : 0 < Real.sqrt 2 := Real.sqrt_pos.mpr (by norm_num)
  have hProd : pwLam * pwLamInv = 1 := by
    unfold pwLam pwLamInv
    calc
      (3 + 2 * Real.sqrt 2) * (3 - 2 * Real.sqrt 2) = 9 - 4 * Real.sqrt 2 ^ 2 := by ring
      _ = 9 - 4 * 2 := by rw [hSq2]
      _ = 1 := by norm_num
  have hLamPos : 0 < pwLam := by unfold pwLam; linarith
  have hInvPos : 0 < pwLamInv := by nlinarith [hProd, hLamPos]
  have hInvLt1 : pwLamInv < 1 := by
    unfold pwLamInv
    have hGt1 : 1 < Real.sqrt 2 := by nlinarith [hPos2, hSq2]
    linarith
  have hPowStep : ∀ n : ℕ, pwLamInv ^ (n + 1) < pwLamInv ^ n := by
    intro n
    have hp : 0 < pwLamInv ^ n := pow_pos hInvPos n
    rw [pow_succ]
    nlinarith
  have hPowAnti : ∀ a b : ℕ, a < b → pwLamInv ^ b < pwLamInv ^ a := by
    intro a b hab
    induction b with
    | zero => omega
    | succ n ih =>
      by_cases hEq : a = n
      · subst hEq
        exact hPowStep a
      · exact lt_trans (hPowStep n) (ih (by omega))
  refine ⟨⟨hProd, hInvPos, hInvLt1⟩, ?_, ?_, ?_⟩
  · intro k
    rw [← pow_mul, mul_comm k 2]
  · intro k1 k2 hlt
    exact hPowAnti (2 * k1) (2 * k2) (by omega)
  · intro gInv g T c hTrG
    constructor
    · unfold pwTraceFree4
      have hTrShift : (gInv * (T + c • g)).trace = (gInv * T).trace + 4 * c := by
        rw [Matrix.mul_add, Matrix.mul_smul, Matrix.trace_add, Matrix.trace_smul, smul_eq_mul, hTrG]
        ring
      rw [hTrShift]
      ext i j
      simp only [Matrix.sub_apply, Matrix.add_apply, Matrix.smul_apply, smul_eq_mul]
      ring
    · unfold pwTraceFree4
      rw [Matrix.mul_sub, Matrix.mul_smul, Matrix.trace_sub, Matrix.trace_smul, smul_eq_mul, hTrG]
      ring

/-! ## Section 5: 1-Loop Standard Model Unification Miss & Pati-Salam `Spin(10)` Threshold System -/

/-- Standard Model 1-loop gauge beta coefficients `(b₁, b₂, b₃) = (41/10, -19/6, -7)`. -/
def pwB1Sm : ℚ := 41 / 10
def pwB2Sm : ℚ := -19 / 6
def pwB3Sm : ℚ := -7

/-- Minimal Pati-Salam `SU(4)_C × SU(2)_L × SU(2)_R` 1-loop beta coefficients `(-23/3, -3, 11/3)`. -/
def pwB4Ps : ℚ := -23 / 3
def pwB2LPs : ℚ := -3
def pwB2RPs : ℚ := 11 / 3

/-- Exact `2 × 2` determinant of the 1-loop Pati-Salam split-threshold unification system. -/
def pwPsThresholdDet : ℚ :=
  (pwB2Sm - pwB3Sm) * (pwB2RPs - pwB4Ps) -
    (pwB2LPs - pwB4Ps) * ((5 / 3 : ℚ) * (pwB1Sm - pwB3Sm))

/-- Headline Theorem 5: Exact 1-loop Standard Model unification slope ratio `218 / 115`, exact
    single-scale unification obstruction whenever `115 (α₁⁻¹ - α₂⁻¹) ≠ 218 (α₂⁻¹ - α₃⁻¹)`, and
    exact non-singular (`det = -386 / 9 ≠ 0`) Pati-Salam intermediate-threshold solution unifying
    all three gauge couplings at `t_GUT = t_PS + Δ`. -/
theorem thm_pw_spin10_rge_unification_miss_and_threshold_shift :
    ((pwB1Sm - pwB2Sm) / (pwB2Sm - pwB3Sm) = 218 / 115) ∧
    (pwPsThresholdDet = -386 / 9 ∧ pwPsThresholdDet ≠ 0) ∧
    (∀ a1 a2 a3 aU t : ℝ,
      a1 - (41 / 10 : ℝ) * t = aU →
      a2 - (-19 / 6 : ℝ) * t = aU →
      a3 - (-7 : ℝ) * t = aU →
      115 * (a1 - a2) = 218 * (a2 - a3)) ∧
    (∀ a1 a2 a3 : ℝ,
      let r1 : ℝ := a2 - a3
      let r2 : ℝ := (5 / 3 : ℝ) * (a1 - a3)
      let tPs : ℝ := (-9 / 386 : ℝ) * ((34 / 3 : ℝ) * r1 - (14 / 3 : ℝ) * r2)
      let dT : ℝ := (-9 / 386 : ℝ) * (-(37 / 2 : ℝ) * r1 + (23 / 6 : ℝ) * r2)
      let y4G : ℝ := (a3 - (-7 : ℝ) * tPs) - (-23 / 3 : ℝ) * dT
      let y2LG : ℝ := (a2 - (-19 / 6 : ℝ) * tPs) - (-3 : ℝ) * dT
      let y2RG : ℝ := ((5 / 3 : ℝ) * (a1 - (41 / 10 : ℝ) * tPs) -
        (2 / 3 : ℝ) * (a3 - (-7 : ℝ) * tPs)) - (11 / 3 : ℝ) * dT
      y2LG = y4G ∧ y2RG = y4G) := by
  refine ⟨by norm_num [pwB1Sm, pwB2Sm, pwB3Sm], ?_, ?_, ?_⟩
  · constructor <;> norm_num [pwPsThresholdDet, pwB1Sm, pwB2Sm, pwB3Sm, pwB4Ps, pwB2LPs, pwB2RPs]
  · intro a1 a2 a3 aU t h1 h2 h3
    linarith
  · intro a1 a2 a3 r1 r2 tPs dT y4G y2LG y2RG
    constructor <;> dsimp only [y4G, y2LG, y2RG, tPs, dT, r1, r2] <;> ring

/-! ## Section 6: Non-Amenable Exponential Shell Growth & Two-Sided Dispersion Symmetry -/

/-- Exact `n`-fold iterate `f^[n](x)` defined directly by structural recursion on `ℕ`. -/
def pwIter {α : Type} (f : α → α) : ℕ → α → α
  | 0, x => x
  | n + 1, x => f (pwIter f n x)

/-- Headline Theorem 6 (Non-Amenable Two-Sided Dispersion and No Finite-Box Recurrence):
    1. Any shell-count sequence obeying `S(0) ≥ 1` and `S(D + 1) ≥ 18 S(D)` (as on `{3,4,3,4}`)
       satisfies `18^D ≤ S(D)` for every `D : ℕ`.
    2. Both the shell count `S(D)` and the ternary state volume `3^{S(D)}` strictly exceed every
       fixed finite bound `M : ℕ`, ruling out finite-box Poincaré recurrence on the infinite graph.
    3. For any dynamics `U` with inverse `U_inv` and time-reversal map `T` obeying `T ∘ U = U_inv ∘ T`,
       every `n`-step forward trajectory conjugates exactly to an `n`-step backward trajectory:
       `T (U^[n] x) = U_inv^[n] (T x)`.
    4. For every `T`-invariant radial dispersion observable `R` (`R(T x) = R(x)`) and every
       `T`-symmetric waist state `x₀` (`T x₀ = x₀`), dispersion is strictly symmetric in both time
       directions: `R (U_inv^[n] x₀) = R (U^[n] x₀)` for all `n : ℕ`. -/
theorem thm_pw_nonamenable_twosided_dispersion_and_no_recurrence :
    (∀ S : ℕ → ℕ, 1 ≤ S 0 → (∀ D : ℕ, 18 * S D ≤ S (D + 1)) →
      (∀ D : ℕ, 18 ^ D ≤ S D) ∧
      (∀ M : ℕ, ∃ D : ℕ, M < S D ∧ M < 3 ^ (S D))) ∧
    (∀ {X : Type} (U Uinv T : X → X),
      (∀ x : X, T (U x) = Uinv (T x)) →
      (∀ (n : ℕ) (x : X), T (pwIter U n x) = pwIter Uinv n (T x)) ∧
      (∀ (R : X → ℝ), (∀ x : X, R (T x) = R x) →
        (∀ (n : ℕ) (x : X), R (pwIter Uinv n (T x)) = R (pwIter U n x)) ∧
        (∀ (x0 : X), T x0 = x0 → ∀ n : ℕ, R (pwIter Uinv n x0) = R (pwIter U n x0)))) := by
  have hLinPow18 : ∀ n : ℕ, n < 18 ^ n := by
    intro n
    induction n with
    | zero => norm_num
    | succ k ih =>
      have h2 : 18 * (k + 1) ≤ 18 * 18 ^ k := Nat.mul_le_mul_left 18 (Nat.succ_le_of_lt ih)
      have h3 : k + 1 < 18 * (k + 1) := by omega
      rw [pow_succ']
      exact lt_of_lt_of_le h3 h2
  have hLinPow3 : ∀ n : ℕ, n < 3 ^ n := by
    intro n
    induction n with
    | zero => norm_num
    | succ k ih =>
      have h2 : 3 * (k + 1) ≤ 3 * 3 ^ k := Nat.mul_le_mul_left 3 (Nat.succ_le_of_lt ih)
      have h3 : k + 1 < 3 * (k + 1) := by omega
      rw [pow_succ']
      exact lt_of_lt_of_le h3 h2
  refine ⟨?_, ?_⟩
  · intro S h0 hStep
    have hExp : ∀ D : ℕ, 18 ^ D ≤ S D := by
      intro D
      induction D with
      | zero => simpa using h0
      | succ k ih =>
        rw [pow_succ']
        exact le_trans (Nat.mul_le_mul_left 18 ih) (hStep k)
    refine ⟨hExp, ?_⟩
    intro M
    refine ⟨M, ?_, ?_⟩
    · exact lt_of_lt_of_le (hLinPow18 M) (hExp M)
    · exact lt_trans (lt_of_lt_of_le (hLinPow18 M) (hExp M)) (hLinPow3 (S M))
  · intro X U Uinv T hConj
    have hIter : ∀ (n : ℕ) (x : X), T (pwIter U n x) = pwIter Uinv n (T x) := by
      intro n x
      induction n with
      | zero => rfl
      | succ k ih =>
        simp only [pwIter]
        rw [hConj, ih]
    refine ⟨hIter, ?_⟩
    intro R hR
    have hSym : ∀ (n : ℕ) (x : X), R (pwIter Uinv n (T x)) = R (pwIter U n x) := by
      intro n x
      rw [← hIter n x, hR]
    refine ⟨hSym, ?_⟩
    intro x0 hx0 n
    have h := hSym n x0
    rwa [hx0] at h

end PhysicsWallsAndIdentifiability
end Vibe

end
