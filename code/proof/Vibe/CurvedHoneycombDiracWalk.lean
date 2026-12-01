import Vibe.Base.D4Roots
import Vibe.Base.LinearAlgebra
import Vibe.Base.Q8
import Vibe.CoxeterTransport
import Vibe.CurvedHoneycombBridge
import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Algebra.BigOperators.Group.Finset.Basic
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Analysis.Calculus.MeanValue
import Mathlib.Analysis.Real.Sqrt
import Mathlib.Analysis.SpecialFunctions.ExpDeriv
import Mathlib.Analysis.SpecialFunctions.Log.Basic
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Deriv
import Mathlib.Basic.Complex.Basic
import Mathlib.Data.Fintype.BigOperators
import Mathlib.Data.Matrix.Basic
import Mathlib.Data.Matrix.Mul
import Mathlib.LinearAlgebra.Matrix.ConjTranspose
import Mathlib.LinearAlgebra.Matrix.Trace
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Curved `{3,4,3,4}` Hyperbolic Honeycomb Dirac Quantum Walk, `Spin(4,1)` Boosts, and Flat-Limit Convergence

Lean `4.35.0` + Mathlib `v4.35.0` formalization reusing `Vibe.Base.D4Roots`, `Vibe.Base.Q8`,
`Vibe.Base.LinearAlgebra`, `Vibe.CoxeterTransport`, and `Vibe.CurvedHoneycombBridge` with six
machine-checked headline theorems:

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below; `0 sorry`, `0 axiom`, `0 native_decide`,
  `0 unsafe`, `0 implemented_by`, `0 open Classical`):**
  1. **`Vibe.CurvedHoneycombDiracWalk.thm_chd_clifford4_and_spin41_exact_zsqrt2_boost`**:
     Constructs exact `4 x 4` Hermitian Euclidean `Cl(4)` Dirac matrices `γ_0..γ_3`, chiral
     `γ_5 = γ_0 γ_1 γ_2 γ_3`, and timelike `Cl(4,1)` generator `Γ_t = i γ_5` from
     `Vibe.Base.Q8.matInt` / `Vibe.Base.Q8.gToC`; proves `(γ_μ)ᴴ = γ_μ`, `{γ_μ, γ_ν} = 2 δ_{μν} I_4`,
     `γ_5ᴴ = γ_5`, `γ_5^2 = I_4`, `{γ_5, γ_μ} = 0`, `Γ_t^2 = -I_4`; and proves that for every unit
     `D_4` root `u_a = r_a / √2` (`a : Fin 24`), the exact `{3,4,3,4}` single-hop `Spin(4,1)`
     boost `S_a = √2 I_4 + (u_a · γ) Γ_t` (`cosh(η_0/2) = √2`, `sinh(η_0/2) = 1`, matching
     `cosh(η_0) = 3` from `Vibe.CoxeterTransport`) satisfies `S_a * S_a_inv = I_4`,
     `S_a * Γ_t * S_a_inv = 3 Γ_t - 2√2 (u_a · γ)`,
     `S_a * (u_a · γ) * S_a_inv = 3 (u_a · γ) - 2√2 Γ_t`, and preserves all transverse directions
     `v ⊥ u_a`.
  2. **`Vibe.CurvedHoneycombDiracWalk.thm_chd_curved_spin_connection_walk_unitarity`**:
     Formalizes a general curved-graph split-step Dirac QCA operator on any finite vertex set `V`
     with unitary `Spin(4)` edge connections `Ω(y, opp a) = Ω(x, a)ᴴ`, unitary slot coin `C_loc`,
     and local unitary mass coin `M`: proves exact global unitarity `Wᴴ * W = 1` and `W * Wᴴ = 1`,
     exact local `Spin(4)` frame-gauge covariance `W(Ω^g, M^g) = G_diag * W(Ω, M) * G_diagᴴ` (and
     direct `W(Ω^g, M) = G_diag * W(Ω, M) * G_diagᴴ` for `Spin(4)` block-diagonal rotations with
     chiral mass coin `exp(i m γ_5)`), plus an explicit negative control proving that the untwisted
     flat connection `Ω = I_4` fails frame covariance under a non-uniform `Q_8 < Spin(4)` rotation.
  3. **`Vibe.CurvedHoneycombDiracWalk.thm_chd_curved_c4_spin_holonomy_curvature`**:
     For the `Spin(4)` curvature holonomy `W_spin(θ) = cos(θ/2) I_4 + sin(θ/2) γ_0 γ_1` around a
     curved `{3,4,3,4}` `C_4` plaquette, proves unitarity `W_spin(θ)ᴴ * W_spin(θ) = I_4`, exact
     one-parameter subgroup composition, exact curvature trace defect
     `1 - (Tr(W_spin θ)).re / 4 = 1 - cos(θ/2) > 0` for all `0 < θ < 2π` (and at `θ = π/2`),
     exact spinor double-cover sign flip `W_spin(2π) = -I_4 ≠ I_4`, and exact flat `D_4`
     zero-defect control `W_spin(0) = I_4`.
  4. **`Vibe.CurvedHoneycombDiracWalk.thm_chd_lichnerowicz_dirac_vs_scalar_h4_dichotomy`**:
     Proves the exact `H^4` constant-curvature (`K = -1/R^2`, `R > 0`) Lichnerowicz algebraic
     dichotomy: scalar curvature `R_scal = -12/R^2`, `R_scal/4 = -3/R^2`, positive McKean scalar
     Laplacian bottom `λ_0(H^4) = 9/(4 R^2) > 0` (`√λ_0 = 3/(2 R) > 0`), versus exact Lichnerowicz
     cancellation leaving the continuum massless Dirac spectrum gapless (`E_Dirac(m)^2 ≥ m^2`,
     closing to `0` at `m = 0`), paired with exact `D_4` 2nd/4th-moment `SO(4)` isotropy from
     `Vibe.Base.D4`.
  5. **`Vibe.CurvedHoneycombDiracWalk.thm_chd_flat_limit_dirac_convergence_rate`**:
     Proves exact `κ = a / R_H → 0` Frobenius convergence
     `‖W_spin(κ) - I_4‖_F^2 = 8 (1 - cos(κ/2)) ≤ κ^2` (via `Vibe.Base.LA.frobSqC`), exact `D_4`
     isotropic kinetic dispersion envelope `|K_flat(a, k) - |k|^2| ≤ (1/24) a^2 |k|^4`, and exact
     curved-to-flat relativistic dispersion bounds proving `O(κ^2) + O(a^2 |k|^4)` recovery of
     isotropic `c = 1` Lorentz invariance as `κ → 0` and `a |k| → 0`.
  6. **`Vibe.CurvedHoneycombDiracWalk.thm_chd_tier_c_bare_curvature_scale_boundary`**:
     Proves that the bare single-cell `{3,4,3,4}` hyperbolic hop distance
     `η_0 = log(3 + 2 √2)` satisfies `cosh η_0 = 3`, `sinh η_0 = 2 √2`, and `η_0 > 17/10 > 1`, so
     the bare single-cell curvature radius satisfies `R_H = a / η_0 < (10/17) a < a` (strictly
     sub-lattice curvature), establishing that smooth flat-space Dirac recovery strictly requires a
     macroscopic curvature hierarchy `R_H / a ≫ 1`, paired with the `> 17/18` finite-ball boundary
     dominance on `{3,4,3,4}` shells `[1, 24, 456]`.

- **Tier B (Deterministic Pure-Rust Engine):**
  `code/compute/physics/curved-honeycomb-dirac-rust/` (zero external crates, zero PRNG).
- **Tier C (Explicitly Open Boundaries):**
  Macroscopic curvature hierarchy `R_H / a ≫ 1` separating bare unit-cell `{3,4,3,4}` hyperbolic
  curvature (`η_0 ≈ 1.7627`) from continuum flat-space relativistic Dirac emergence, and
  interacting continuum QFT on infinite curved `{3,4,3,4}`.
-/

set_option autoImplicit false

namespace Vibe

namespace CurvedHoneycombDiracWalk

open scoped Matrix

/-! ## Section 1: Exact `Cl(4)`, Chiral `γ_5`, `Cl(4,1)` & `Spin(4,1)` Single-Hop Boosts -/

/-- Canonical `Q_8` index for each Euclidean Dirac block `(e_0, e_1, e_2, e_3) = (I, i σ_1, i σ_2, i σ_3)`. -/
def chdQ8Slot (μ : Fin 4) : Fin 8 :=
  match μ.val with
  | 0 => ⟨0, by decide⟩
  | 1 => ⟨6, by decide⟩
  | 2 => ⟨4, by decide⟩
  | _ => ⟨2, by decide⟩

/-- Exact Gaussian-integer `4 x 4` Euclidean Dirac matrices `γ_μ = [[0, e_μ], [e_μ†, 0]]`. -/
def chdGammaInt (μ : Fin 4) (i j : Fin 4) : ℤ × ℤ :=
  if hi : i.val < 2 then
    if hj : j.val < 2 then (0, 0)
    else Vibe.Base.Q8.matInt (chdQ8Slot μ) ⟨i.val, hi⟩ ⟨j.val - 2, by omega⟩
  else
    if hj : j.val < 2 then
      Vibe.Base.Q8.matInt (Vibe.Base.Q8.inv (chdQ8Slot μ)) ⟨i.val - 2, by omega⟩ ⟨j.val, hj⟩
    else (0, 0)

/-- Exact Gaussian-integer chiral matrix `γ_5 = diag(1, 1, -1, -1)`. -/
def chdGamma5Int (i j : Fin 4) : ℤ × ℤ :=
  if i = j then (if i.val < 2 then (1, 0) else (-1, 0)) else (0, 0)

/-- Exact Gaussian-integer `4 x 4` matrix multiplication over `ℤ × ℤ`. -/
def chdMat4MulInt (A B : Fin 4 → Fin 4 → ℤ × ℤ) (i j : Fin 4) : ℤ × ℤ :=
  Vibe.Base.Q8.gAdd
    (Vibe.Base.Q8.gAdd
      (Vibe.Base.Q8.gMul (A i 0) (B 0 j))
      (Vibe.Base.Q8.gMul (A i 1) (B 1 j)))
    (Vibe.Base.Q8.gAdd
      (Vibe.Base.Q8.gMul (A i 2) (B 2 j))
      (Vibe.Base.Q8.gMul (A i 3) (B 3 j)))

/-- Exact Gaussian-integer `4 x 4` identity matrix. -/
def chdId4Int (i j : Fin 4) : ℤ × ℤ :=
  if i = j then (1, 0) else (0, 0)

/-- Exact `4 x 4` complex Hermitian Euclidean `Cl(4)` Dirac matrices `γ_0..γ_3`. -/
noncomputable def chdGamma (μ : Fin 4) : Matrix (Fin 4) (Fin 4) ℂ :=
  Matrix.of fun i j => Vibe.Base.Q8.gToC (chdGammaInt μ i j)

/-- Exact `4 x 4` complex Hermitian chiral matrix `γ_5 = γ_0 γ_1 γ_2 γ_3 = diag(1, 1, -1, -1)`. -/
noncomputable def chdGamma5 : Matrix (Fin 4) (Fin 4) ℂ :=
  Matrix.of fun i j => Vibe.Base.Q8.gToC (chdGamma5Int i j)

/-- Exact `Cl(4,1)` timelike Clifford generator `Γ_t = i γ_5` (`Γ_t^2 = -I_4`, `{Γ_t, γ_μ} = 0`). -/
noncomputable def chdGammaT : Matrix (Fin 4) (Fin 4) ℂ :=
  Complex.I • chdGamma5

/-- Unit `D_4` root coordinates `u_a = r_a / √2` (`a : Fin 24`, `∑_μ (u_a μ)^2 = 1`). -/
noncomputable def chdUnitRoot (a : Fin 24) (μ : Fin 4) : ℝ :=
  (Vibe.Base.D4.root24 a μ : ℝ) * Vibe.Base.LA.invSqrt2R

/-- Clifford slash contraction `v · γ = ∑_{μ=0}^3 v_μ γ_μ`. -/
noncomputable def chdSlash (v : Fin 4 → ℝ) : Matrix (Fin 4) (Fin 4) ℂ :=
  ∑ μ : Fin 4, (v μ : ℂ) • chdGamma μ

/-- Unit `D_4` root slash matrix `u_a · γ`. -/
noncomputable def chdRootSlash (a : Fin 24) : Matrix (Fin 4) (Fin 4) ℂ :=
  chdSlash (chdUnitRoot a)

/-- Exact `{3,4,3,4}` single-hop `Spin(4,1)` spinor boost
    `S_a = √2 I_4 + (u_a · γ) Γ_t` (`cosh(η_0/2) = √2`, `sinh(η_0/2) = 1`). -/
noncomputable def chdSpinBoost (a : Fin 24) : Matrix (Fin 4) (Fin 4) ℂ :=
  ((Real.sqrt 2 : ℝ) : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) + chdRootSlash a * chdGammaT

/-- Exact inverse `{3,4,3,4}` single-hop `Spin(4,1)` spinor boost
    `S_a⁻¹ = √2 I_4 - (u_a · γ) Γ_t`. -/
noncomputable def chdSpinBoostInv (a : Fin 24) : Matrix (Fin 4) (Fin 4) ℂ :=
  ((Real.sqrt 2 : ℝ) : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) - chdRootSlash a * chdGammaT

private theorem chd_mat4_of_gToC_mul (A B : Fin 4 → Fin 4 → ℤ × ℤ) :
    (Matrix.of fun i j => Vibe.Base.Q8.gToC (A i j)) *
      (Matrix.of fun i j => Vibe.Base.Q8.gToC (B i j)) =
    Matrix.of fun i j => Vibe.Base.Q8.gToC (chdMat4MulInt A B i j) := by
  ext i j
  rw [Matrix.mul_apply, Fin.sum_univ_four]
  simp only [Matrix.of_apply, chdMat4MulInt, Vibe.Base.Q8.gToC_add, Vibe.Base.Q8.gToC_mul]
  ring

private theorem chd_gammaInt_herm :
    ∀ (μ i j : Fin 4), Vibe.Base.Q8.gConj (chdGammaInt μ j i) = chdGammaInt μ i j := by
  decide

private theorem chd_gammaInt_anticomm :
    ∀ (μ ν i j : Fin 4),
      Vibe.Base.Q8.gAdd (chdMat4MulInt (chdGammaInt μ) (chdGammaInt ν) i j)
        (chdMat4MulInt (chdGammaInt ν) (chdGammaInt μ) i j) =
      if μ = ν then Vibe.Base.Q8.gScale 2 (chdId4Int i j) else (0, 0) := by
  decide

private theorem chd_gamma5Int_eq_prod :
    ∀ (i j : Fin 4),
      chdMat4MulInt
        (chdMat4MulInt (chdMat4MulInt (chdGammaInt 0) (chdGammaInt 1)) (chdGammaInt 2))
        (chdGammaInt 3) i j =
      chdGamma5Int i j := by
  decide

private theorem chd_gamma5Int_herm :
    ∀ (i j : Fin 4), Vibe.Base.Q8.gConj (chdGamma5Int j i) = chdGamma5Int i j := by
  decide

private theorem chd_gamma5Int_sq :
    ∀ (i j : Fin 4), chdMat4MulInt chdGamma5Int chdGamma5Int i j = chdId4Int i j := by
  decide

private theorem chd_gamma5Int_anticomm :
    ∀ (μ i j : Fin 4),
      Vibe.Base.Q8.gAdd (chdMat4MulInt chdGamma5Int (chdGammaInt μ) i j)
        (chdMat4MulInt (chdGammaInt μ) chdGamma5Int i j) = (0, 0) := by
  decide

private theorem chd_id4Int_to_one :
    (Matrix.of fun i j : Fin 4 => Vibe.Base.Q8.gToC (chdId4Int i j)) =
      (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [chdId4Int, Vibe.Base.Q8.gToC]

private theorem chd_gamma_herm (μ : Fin 4) : (chdGamma μ)ᴴ = chdGamma μ := by
  ext i j
  simp only [Matrix.conjTranspose_apply, chdGamma, Matrix.of_apply]
  rw [← Vibe.Base.Q8.gToC_conj, chd_gammaInt_herm]

private theorem chd_gamma_anticomm (μ ν : Fin 4) :
    chdGamma μ * chdGamma ν + chdGamma ν * chdGamma μ =
      ((2 * Vibe.Base.D4.deltaR μ ν : ℝ) : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
  unfold chdGamma
  rw [chd_mat4_of_gToC_mul, chd_mat4_of_gToC_mul]
  ext i j
  simp only [Matrix.add_apply, Matrix.of_apply, Matrix.smul_apply, smul_eq_mul]
  rw [← Vibe.Base.Q8.gToC_add, chd_gammaInt_anticomm]
  unfold Vibe.Base.D4.deltaR
  by_cases h : μ = ν
  · subst h
    simp only [↓reduceIte, mul_one, Vibe.Base.Q8.gToC_scale, Int.cast_ofNat]
    have hId : Vibe.Base.Q8.gToC (chdId4Int i j) = (1 : Matrix (Fin 4) (Fin 4) ℂ) i j := by
      rw [← chd_id4Int_to_one]
      rfl
    rw [hId]
    norm_num
  · simp only [h, ↓reduceIte, mul_zero, Complex.ofReal_zero, zero_mul, Vibe.Base.Q8.gToC,
      Int.cast_zero, zero_add]

private theorem chd_gamma5_eq_prod :
    chdGamma5 = chdGamma 0 * chdGamma 1 * chdGamma 2 * chdGamma 3 := by
  unfold chdGamma chdGamma5
  rw [chd_mat4_of_gToC_mul, chd_mat4_of_gToC_mul, chd_mat4_of_gToC_mul]
  ext i j
  simp only [Matrix.of_apply, chd_gamma5Int_eq_prod]

private theorem chd_gamma5_herm : chdGamma5ᴴ = chdGamma5 := by
  ext i j
  simp only [Matrix.conjTranspose_apply, chdGamma5, Matrix.of_apply]
  rw [← Vibe.Base.Q8.gToC_conj, chd_gamma5Int_herm]

private theorem chd_gamma5_sq : chdGamma5 * chdGamma5 = 1 := by
  unfold chdGamma5
  rw [chd_mat4_of_gToC_mul]
  rw [← chd_id4Int_to_one]
  ext i j
  simp only [Matrix.of_apply, chd_gamma5Int_sq]

private theorem chd_gamma5_anticomm (μ : Fin 4) :
    chdGamma5 * chdGamma μ + chdGamma μ * chdGamma5 = 0 := by
  unfold chdGamma5 chdGamma
  rw [chd_mat4_of_gToC_mul, chd_mat4_of_gToC_mul]
  ext i j
  simp only [Matrix.add_apply, Matrix.of_apply, Matrix.zero_apply]
  rw [← Vibe.Base.Q8.gToC_add, chd_gamma5Int_anticomm]
  simp [Vibe.Base.Q8.gToC]

private theorem chd_gammaT_sq : chdGammaT * chdGammaT = -(1 : Matrix (Fin 4) (Fin 4) ℂ) := by
  unfold chdGammaT
  rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul, Complex.I_mul_I, chd_gamma5_sq, neg_one_smul]

private theorem chd_gammaT_herm : chdGammaTᴴ = -chdGammaT := by
  unfold chdGammaT
  rw [Matrix.conjTranspose_smul, chd_gamma5_herm, Complex.star_def, Complex.conj_I, neg_smul]

private theorem chd_gammaT_mul_gamma (μ : Fin 4) :
    chdGammaT * chdGamma μ = -(chdGamma μ * chdGammaT) := by
  unfold chdGammaT
  rw [Matrix.smul_mul, Matrix.mul_smul]
  have hAnti := chd_gamma5_anticomm μ
  have hSwap : chdGamma5 * chdGamma μ = -(chdGamma μ * chdGamma5) := eq_neg_of_add_eq_zero_left hAnti
  rw [hSwap, smul_neg]

private theorem chd_gammaT_mul_slash (v : Fin 4 → ℝ) :
    chdGammaT * chdSlash v = -(chdSlash v * chdGammaT) := by
  unfold chdSlash
  rw [Matrix.mul_sum, Matrix.sum_mul, ← Finset.sum_neg_distrib]
  refine Finset.sum_congr rfl fun μ _ => ?_
  rw [Matrix.mul_smul, Matrix.smul_mul, chd_gammaT_mul_gamma, smul_neg]

private theorem chd_slash_herm (v : Fin 4 → ℝ) : (chdSlash v)ᴴ = chdSlash v := by
  unfold chdSlash
  rw [Matrix.conjTranspose_sum]
  refine Finset.sum_congr rfl fun μ _ => ?_
  rw [Matrix.conjTranspose_smul, chd_gamma_herm, Complex.star_def, Complex.conj_ofReal]

private theorem chd_slash_anticomm (u v : Fin 4 → ℝ) :
    chdSlash u * chdSlash v + chdSlash v * chdSlash u =
      ((2 * ∑ μ : Fin 4, u μ * v μ : ℝ) : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
  unfold chdSlash
  rw [Matrix.sum_mul, Matrix.sum_mul, ← Finset.sum_add_distrib]
  have hInner : ∀ μ : Fin 4,
      ((u μ : ℂ) • chdGamma μ) * (∑ ν : Fin 4, (v ν : ℂ) • chdGamma ν) +
      ((v μ : ℂ) • chdGamma μ) * (∑ ν : Fin 4, (u ν : ℂ) • chdGamma ν) =
      ∑ ν : Fin 4, ((u μ * v ν : ℝ) : ℂ) • (chdGamma μ * chdGamma ν) +
      ∑ ν : Fin 4, ((v μ * u ν : ℝ) : ℂ) • (chdGamma μ * chdGamma ν) := by
    intro μ
    rw [Matrix.mul_sum, Matrix.mul_sum]
    congr 1 <;> refine Finset.sum_congr rfl fun ν _ => ?_ <;>
      rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul, Complex.ofReal_mul]
  simp_rw [hInner]
  rw [Finset.sum_add_distrib]
  have hSwap2 :
      (∑ μ : Fin 4, ∑ ν : Fin 4, ((v μ * u ν : ℝ) : ℂ) • (chdGamma μ * chdGamma ν)) =
      ∑ μ : Fin 4, ∑ ν : Fin 4, ((u μ * v ν : ℝ) : ℂ) • (chdGamma ν * chdGamma μ) := by
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun μ _ => Finset.sum_congr rfl fun ν _ => ?_
    rw [mul_comm (v ν) (u μ)]
  rw [hSwap2, ← Finset.sum_add_distrib]
  have hCombine :
      (∑ μ : Fin 4,
        ((∑ ν : Fin 4, ((u μ * v ν : ℝ) : ℂ) • (chdGamma μ * chdGamma ν)) +
         (∑ ν : Fin 4, ((u μ * v ν : ℝ) : ℂ) • (chdGamma ν * chdGamma μ)))) =
      ∑ μ : Fin 4, ((2 * (u μ * v μ) : ℝ) : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
    refine Finset.sum_congr rfl fun μ _ => ?_
    rw [← Finset.sum_add_distrib]
    have hTerm : ∀ ν : Fin 4,
        ((u μ * v ν : ℝ) : ℂ) • (chdGamma μ * chdGamma ν) +
        ((u μ * v ν : ℝ) : ℂ) • (chdGamma ν * chdGamma μ) =
        if μ = ν then ((2 * (u μ * v μ) : ℝ) : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) else 0 := by
      intro ν
      rw [← smul_add, chd_gamma_anticomm, smul_smul]
      unfold Vibe.Base.D4.deltaR
      by_cases h : μ = ν
      · subst h
        simp only [↓reduceIte, mul_one, ← Complex.ofReal_mul]
        congr 2
        ring
      · simp only [h, ↓reduceIte, mul_zero, Complex.ofReal_zero, mul_zero, zero_smul]
    simp_rw [hTerm]
    simp only [Finset.sum_ite_eq, Finset.mem_univ, ↓reduceIte]
  rw [hCombine, ← Finset.sum_smul]
  congr 1
  rw [Finset.mul_sum, Complex.ofReal_sum]

private theorem chd_unitRoot_normSq (a : Fin 24) :
    (∑ μ : Fin 4, chdUnitRoot a μ ^ 2) = 1 := by
  unfold chdUnitRoot
  have hFactor :
      (∑ μ : Fin 4, ((Vibe.Base.D4.root24 a μ : ℝ) * Vibe.Base.LA.invSqrt2R) ^ 2) =
      (∑ μ : Fin 4, (Vibe.Base.D4.root24 a μ : ℝ) ^ 2) * Vibe.Base.LA.invSqrt2R ^ 2 := by
    rw [Finset.sum_mul]
    refine Finset.sum_congr rfl fun μ _ => by ring
  rw [hFactor, Vibe.Base.LA.invSqrt2R_sq]
  have hZ := congrArg (Int.cast : ℤ → ℝ) (Vibe.Base.D4.root24_normSq a)
  simp only [Int.cast_sum, Int.cast_pow, Int.cast_ofNat] at hZ
  rw [hZ]
  norm_num

private theorem chd_rootSlash_sq (a : Fin 24) :
    chdRootSlash a * chdRootSlash a = (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
  have hAnti := chd_slash_anticomm (chdUnitRoot a) (chdUnitRoot a)
  have hNorm : (∑ μ : Fin 4, chdUnitRoot a μ * chdUnitRoot a μ) = 1 := by
    simpa only [sq] using chd_unitRoot_normSq a
  rw [hNorm] at hAnti
  have h2 : (2 : ℂ) • (chdRootSlash a * chdRootSlash a) =
      (2 : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
    have hL : chdRootSlash a * chdRootSlash a + chdRootSlash a * chdRootSlash a =
        (2 : ℂ) • (chdRootSlash a * chdRootSlash a) := by
      ext i j
      simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul]
      ring
    rw [← hL]
    simpa only [chdRootSlash, mul_one, Complex.ofReal_ofNat] using hAnti
  ext i j
  have hij := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℂ => M i j) h2
  simp only [Matrix.smul_apply, smul_eq_mul] at hij
  exact mul_left_cancel₀ (by norm_num : (2 : ℂ) ≠ 0) hij

private theorem chd_boost_gen_sq (a : Fin 24) :
    (chdRootSlash a * chdGammaT) * (chdRootSlash a * chdGammaT) =
      (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
  calc (chdRootSlash a * chdGammaT) * (chdRootSlash a * chdGammaT)
      = chdRootSlash a * (chdGammaT * chdRootSlash a) * chdGammaT := by
          simp only [Matrix.mul_assoc]
    _ = chdRootSlash a * (-(chdRootSlash a * chdGammaT)) * chdGammaT := by
          rw [chdRootSlash, chd_gammaT_mul_slash]
    _ = -((chdRootSlash a * chdRootSlash a) * (chdGammaT * chdGammaT)) := by
          simp only [Matrix.mul_neg, Matrix.neg_mul, Matrix.mul_assoc]
    _ = -((1 : Matrix (Fin 4) (Fin 4) ℂ) * (-1)) := by
          rw [chd_rootSlash_sq a, chd_gammaT_sq]
    _ = 1 := by simp

private theorem chd_sqrt2C_mul_self :
    ((Real.sqrt 2 : ℝ) : ℂ) * ((Real.sqrt 2 : ℝ) : ℂ) = (2 : ℂ) := by
  rw [← Complex.ofReal_mul, Real.mul_self_sqrt (by norm_num)]
  norm_num

/-- Headline Theorem 1 (`Cl(4)` + `Cl(4,1)` Exact Algebra & `{3,4,3,4}` `Spin(4,1)` Single-Hop
    Boost Double Cover):
    1. Exact Hermitian `Cl(4)` Dirac algebra `(γ_μ)ᴴ = γ_μ`, `{γ_μ, γ_ν} = 2 δ_{μν} I_4`,
       chiral `γ_5 = γ_0 γ_1 γ_2 γ_3` (`γ_5ᴴ = γ_5`, `γ_5^2 = I_4`, `{γ_5, γ_μ} = 0`), and
       timelike `Cl(4,1)` generator `Γ_t = i γ_5` (`Γ_t^2 = -I_4`, `Γ_tᴴ = -Γ_t`).
    2. For every unit `D_4` root `u_a = r_a / √2` (`a : Fin 24`), the exact `{3,4,3,4}` single-hop
       `Spin(4,1)` boost `S_a = √2 I_4 + (u_a · γ) Γ_t` (`cosh(η_0/2) = √2`, `sinh(η_0/2) = 1`) is
       Hermitian, invertible with `S_a * S_a_inv = I_4` and `S_a_inv * S_a = I_4`, and implements
       the exact `cosh η_0 = 3`, `sinh η_0 = 2 √2` Lorentz boost:
       - `S_a * Γ_t * S_a_inv = 3 Γ_t - 2 √2 (u_a · γ)`
       - `S_a * (u_a · γ) * S_a_inv = 3 (u_a · γ) - 2 √2 Γ_t`
       - `S_a * (v · γ) * S_a_inv = v · γ` for every orthogonal tangent vector `v ⊥ u_a`.
    3. Exact bridge to `Vibe.CoxeterTransport`: `2 B(k_a c_0, c_0) = -6 = -2 cosh η_0` for all
       `24` slots `a : Fin 24`. -/
theorem thm_chd_clifford4_and_spin41_exact_zsqrt2_boost :
    ((∀ μ : Fin 4, (chdGamma μ)ᴴ = chdGamma μ) ∧
      (∀ μ ν : Fin 4,
        chdGamma μ * chdGamma ν + chdGamma ν * chdGamma μ =
          ((2 * Vibe.Base.D4.deltaR μ ν : ℝ) : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ)) ∧
      chdGamma5 = chdGamma 0 * chdGamma 1 * chdGamma 2 * chdGamma 3 ∧
      chdGamma5ᴴ = chdGamma5 ∧
      chdGamma5 * chdGamma5 = 1 ∧
      (∀ μ : Fin 4, chdGamma5 * chdGamma μ + chdGamma μ * chdGamma5 = 0) ∧
      chdGammaT * chdGammaT = -1 ∧
      chdGammaTᴴ = -chdGammaT) ∧
    (∀ a : Fin 24,
      (chdSpinBoost a)ᴴ = chdSpinBoost a ∧
      chdSpinBoost a * chdSpinBoostInv a = 1 ∧
      chdSpinBoostInv a * chdSpinBoost a = 1 ∧
      chdSpinBoost a * chdGammaT * chdSpinBoostInv a =
        (3 : ℂ) • chdGammaT - ((2 * Real.sqrt 2 : ℝ) : ℂ) • chdRootSlash a ∧
      chdSpinBoost a * chdRootSlash a * chdSpinBoostInv a =
        (3 : ℂ) • chdRootSlash a - ((2 * Real.sqrt 2 : ℝ) : ℂ) • chdGammaT ∧
      (∀ v : Fin 4 → ℝ, (∑ μ : Fin 4, v μ * chdUnitRoot a μ) = 0 →
        chdSpinBoost a * chdSlash v * chdSpinBoostInv a = chdSlash v)) ∧
    (∀ a : Fin 24,
      Vibe.twiceForm (Vibe.mat5Vec (Vibe.transport a) Vibe.baseCenter) Vibe.baseCenter =
        Vibe.ZSqrt2.ofInt (-6)) := by
  refine ⟨⟨chd_gamma_herm, chd_gamma_anticomm, chd_gamma5_eq_prod, chd_gamma5_herm,
      chd_gamma5_sq, chd_gamma5_anticomm, chd_gammaT_sq, chd_gammaT_herm⟩,
    ?_, Vibe.thm_coxeter_transport_preserves_lorentz.2⟩
  intro a
  set U := chdRootSlash a
  set T := chdGammaT
  set s2 : ℂ := ((Real.sqrt 2 : ℝ) : ℂ)
  have hU2 : U * U = 1 := chd_rootSlash_sq a
  have hT2 : T * T = -1 := chd_gammaT_sq
  have hTU : T * U = -(U * T) := chd_gammaT_mul_slash (chdUnitRoot a)
  have hK2 : (U * T) * (U * T) = 1 := chd_boost_gen_sq a
  have hs2 : s2 * s2 = (2 : ℂ) := chd_sqrt2C_mul_self
  have hUTT : (U * T) * T = -U := by
    rw [Matrix.mul_assoc, hT2, Matrix.mul_neg, Matrix.mul_one]
  have hTUT : T * (U * T) = U := by
    rw [← Matrix.mul_assoc, hTU, Matrix.neg_mul, hUTT, neg_neg]
  have hUTU : (U * T) * U = -T := by
    rw [Matrix.mul_assoc, hTU, Matrix.mul_neg, ← Matrix.mul_assoc, hU2, Matrix.one_mul]
  have hUUT : U * (U * T) = T := by
    rw [← Matrix.mul_assoc, hU2, Matrix.one_mul]
  have hUHerm : Uᴴ = U := chd_slash_herm (chdUnitRoot a)
  have hHerm : (chdSpinBoost a)ᴴ = chdSpinBoost a := by
    change (s2 • (1 : Matrix (Fin 4) (Fin 4) ℂ) + U * T)ᴴ = s2 • 1 + U * T
    rw [Matrix.conjTranspose_add, Matrix.conjTranspose_smul, Matrix.conjTranspose_one,
      Matrix.conjTranspose_mul, chd_gammaT_herm, hUHerm]
    have hsStar : star s2 = s2 := by
      simp only [s2, Complex.star_def, Complex.conj_ofReal]
    rw [hsStar, Matrix.neg_mul, hTU, neg_neg]
  have hLR : chdSpinBoost a * chdSpinBoostInv a = 1 := by
    change (s2 • (1 : Matrix (Fin 4) (Fin 4) ℂ) + U * T) * (s2 • 1 - U * T) = 1
    rw [add_mul, mul_sub, mul_sub, Matrix.smul_mul, Matrix.mul_smul, smul_smul, hs2,
      Matrix.mul_one, Matrix.smul_mul, Matrix.one_mul, Matrix.mul_smul, Matrix.mul_one, hK2]
    ext i j
    simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
    ring
  have hRL : chdSpinBoostInv a * chdSpinBoost a = 1 := by
    change (s2 • (1 : Matrix (Fin 4) (Fin 4) ℂ) - U * T) * (s2 • 1 + U * T) = 1
    rw [sub_mul, mul_add, mul_add, Matrix.smul_mul, Matrix.mul_smul, smul_smul, hs2,
      Matrix.mul_one, Matrix.smul_mul, Matrix.one_mul, Matrix.mul_smul, Matrix.mul_one, hK2]
    ext i j
    simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
    ring
  have hBoostT : chdSpinBoost a * T * chdSpinBoostInv a =
      (3 : ℂ) • T - ((2 * Real.sqrt 2 : ℝ) : ℂ) • U := by
    change (s2 • (1 : Matrix (Fin 4) (Fin 4) ℂ) + U * T) * T * (s2 • 1 - U * T) =
      (3 : ℂ) • T - ((2 * Real.sqrt 2 : ℝ) : ℂ) • U
    have hL : (s2 • (1 : Matrix (Fin 4) (Fin 4) ℂ) + U * T) * T = s2 • T - U := by
      rw [add_mul, Matrix.smul_mul, Matrix.one_mul, hUTT, sub_eq_add_neg]
    rw [hL, sub_mul, mul_sub, mul_sub, Matrix.smul_mul, Matrix.mul_smul, smul_smul, hs2,
      Matrix.mul_one, Matrix.smul_mul, hTUT, Matrix.mul_smul, Matrix.mul_one, hUUT]
    ext i j
    simp only [Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul, Complex.ofReal_mul,
      Complex.ofReal_ofNat, s2]
    ring
  have hBoostU : chdSpinBoost a * U * chdSpinBoostInv a =
      (3 : ℂ) • U - ((2 * Real.sqrt 2 : ℝ) : ℂ) • T := by
    change (s2 • (1 : Matrix (Fin 4) (Fin 4) ℂ) + U * T) * U * (s2 • 1 - U * T) =
      (3 : ℂ) • U - ((2 * Real.sqrt 2 : ℝ) : ℂ) • T
    have hL : (s2 • (1 : Matrix (Fin 4) (Fin 4) ℂ) + U * T) * U = s2 • U - T := by
      rw [add_mul, Matrix.smul_mul, Matrix.one_mul, hUTU, sub_eq_add_neg]
    rw [hL, sub_mul, mul_sub, mul_sub, Matrix.smul_mul, Matrix.mul_smul, smul_smul, hs2,
      Matrix.mul_one, Matrix.smul_mul, hUUT, Matrix.mul_smul, Matrix.mul_one, hTUT]
    ext i j
    simp only [Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul, Complex.ofReal_mul,
      Complex.ofReal_ofNat, s2]
    ring
  refine ⟨hHerm, hLR, hRL, hBoostT, hBoostU, fun v hv => ?_⟩
  have hVU : chdSlash v * U = -(U * chdSlash v) := by
    have hAnti := chd_slash_anticomm v (chdUnitRoot a)
    rw [hv, mul_zero, Complex.ofReal_zero, zero_smul] at hAnti
    exact eq_neg_of_add_eq_zero_left hAnti
  have hVT : chdSlash v * T = -(T * chdSlash v) := by
    have h := chd_gammaT_mul_slash v
    exact (neg_eq_iff_eq_neg.mpr h).symm
  have hComm : (U * T) * chdSlash v = chdSlash v * (U * T) := by
    calc (U * T) * chdSlash v = U * (T * chdSlash v) := by rw [Matrix.mul_assoc]
      _ = U * (-(chdSlash v * T)) := by rw [chd_gammaT_mul_slash v]
      _ = -(U * chdSlash v) * T := by rw [Matrix.mul_neg, Matrix.neg_mul, Matrix.mul_assoc]
      _ = (chdSlash v * U) * T := by rw [hVU]
      _ = chdSlash v * (U * T) := by rw [Matrix.mul_assoc]
  have hSComm : chdSpinBoost a * chdSlash v = chdSlash v * chdSpinBoost a := by
    change (s2 • (1 : Matrix (Fin 4) (Fin 4) ℂ) + U * T) * chdSlash v =
      chdSlash v * (s2 • 1 + U * T)
    rw [add_mul, mul_add, Matrix.smul_mul, Matrix.one_mul, Matrix.mul_smul, Matrix.mul_one, hComm]
  rw [hSComm, Matrix.mul_assoc, hLR, Matrix.mul_one]


/-! ## Section 2: Curved Spin-Connection Dirac QCA Unitarity & Local `Spin(4)` Gauge Covariance -/

/-- Index space `V x Fin 24 x Fin 4` for a curved-graph coined Dirac walk. -/
abbrev ChdState (V : Type*) := V × Fin 24 × Fin 4

/-- Curved spin-connection directional flip-flop shift `S_Ω` on `V x Fin 24 x Fin 4`:
    maps `|y, b, ψ⟩ ↦ |nbr y b, opp b, Ω(y, b) ψ⟩` (matrix entry at `(x, a, s), (y, b, t)`). -/
def chdShiftOp {V : Type*} [DecidableEq V]
    (nbr : V → Fin 24 → V) (opp : Fin 24 → Fin 24)
    (Ω : V → Fin 24 → Matrix (Fin 4) (Fin 4) ℂ) :
    Matrix (ChdState V) (ChdState V) ℂ :=
  Matrix.of fun p q =>
    if q.1 = nbr p.1 p.2.1 ∧ q.2.1 = opp p.2.1 then
      Ω q.1 q.2.1 p.2.2 q.2.2
    else 0

/-- Site-local coin and spinor mass operator `C_loc ⊗ M(x)` lifted diagonally to `V x Fin 24 x Fin 4`. -/
def chdCoinOp {V : Type*} [DecidableEq V]
    (C_loc : Matrix (Fin 24) (Fin 24) ℂ)
    (M : V → Matrix (Fin 4) (Fin 4) ℂ) :
    Matrix (ChdState V) (ChdState V) ℂ :=
  Matrix.of fun p q =>
    if p.1 = q.1 then C_loc p.2.1 q.2.1 * M p.1 p.2.2 q.2.2 else 0

/-- Full curved-graph split-step Dirac QCA operator `W(Ω, M) = S_Ω * (C_loc ⊗ M)`. -/
def chdCurvedWalkOp {V : Type*} [Fintype V] [DecidableEq V]
    (nbr : V → Fin 24 → V) (opp : Fin 24 → Fin 24)
    (Ω : V → Fin 24 → Matrix (Fin 4) (Fin 4) ℂ)
    (C_loc : Matrix (Fin 24) (Fin 24) ℂ)
    (M : V → Matrix (Fin 4) (Fin 4) ℂ) :
    Matrix (ChdState V) (ChdState V) ℂ :=
  chdShiftOp nbr opp Ω * chdCoinOp C_loc M

/-- Local vertex spinor gauge operator `G_diag = ⊕_x (I_24 ⊗ g(x))`. -/
def chdGaugeDiagOp {V : Type*} [DecidableEq V]
    (g : V → Matrix (Fin 4) (Fin 4) ℂ) :
    Matrix (ChdState V) (ChdState V) ℂ :=
  Matrix.of fun p q =>
    if p.1 = q.1 ∧ p.2.1 = q.2.1 then g p.1 p.2.2 q.2.2 else 0

/-- Local `Spin(4)` gauge transformation of the edge connection:
    `Ω^g(x, a) = g(nbr x a) * Ω(x, a) * g(x)ᴴ`. -/
def chdGaugeTransConn {V : Type*}
    (nbr : V → Fin 24 → V)
    (g : V → Matrix (Fin 4) (Fin 4) ℂ)
    (Ω : V → Fin 24 → Matrix (Fin 4) (Fin 4) ℂ) :
    V → Fin 24 → Matrix (Fin 4) (Fin 4) ℂ :=
  fun x a => g (nbr x a) * Ω x a * (g x)ᴴ

/-- Local `Spin(4)` gauge transformation of a site mass coin: `M^g(x) = g(x) * M(x) * g(x)ᴴ`. -/
def chdGaugeTransMass {V : Type*}
    (g : V → Matrix (Fin 4) (Fin 4) ℂ)
    (M : V → Matrix (Fin 4) (Fin 4) ℂ) :
    V → Matrix (Fin 4) (Fin 4) ℂ :=
  fun x => g x * M x * (g x)ᴴ

/-- Unitary chiral mass coin `C_mass(m) = cos(m) I_4 + i sin(m) γ_5` commuting with all of
    `Spin(4) ≃ SU(2)_L x SU(2)_R`. -/
noncomputable def chdChiralMassCoin (m : ℝ) : Matrix (Fin 4) (Fin 4) ℂ :=
  ((Real.cos m : ℝ) : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) +
    ((Real.sin m : ℝ) : ℂ) • chdGammaT

/-- Block-diagonal `Spin(4) ≃ SU(2)_L x SU(2)_R` embedding `diag(U_L, U_R)`. -/
def chdSpin4Block (UL UR : Matrix (Fin 2) (Fin 2) ℂ) : Matrix (Fin 4) (Fin 4) ℂ :=
  Matrix.of fun i j =>
    if hi : i.val < 2 then
      if hj : j.val < 2 then UL ⟨i.val, hi⟩ ⟨j.val, hj⟩ else 0
    else
      if hj : j.val < 2 then 0 else UR ⟨i.val - 2, by omega⟩ ⟨j.val - 2, by omega⟩

private theorem chd_shiftOp_herm {V : Type*} [DecidableEq V]
    (nbr : V → Fin 24 → V) (opp : Fin 24 → Fin 24)
    (hOpp : ∀ a, opp (opp a) = a)
    (hNbr : ∀ x a, nbr (nbr x a) (opp a) = x)
    (Ω : V → Fin 24 → Matrix (Fin 4) (Fin 4) ℂ)
    (hRev : ∀ x a, Ω (nbr x a) (opp a) = (Ω x a)ᴴ) :
    (chdShiftOp nbr opp Ω)ᴴ = chdShiftOp nbr opp Ω := by
  ext ⟨x, a, s⟩ ⟨y, b, t⟩
  simp only [Matrix.conjTranspose_apply, chdShiftOp, Matrix.of_apply]
  have hEquiv : (x = nbr y b ∧ a = opp b) ↔ (y = nbr x a ∧ b = opp a) := by
    constructor
    · rintro ⟨rfl, rfl⟩
      exact ⟨(hNbr y b).symm, (hOpp b).symm⟩
    · rintro ⟨rfl, rfl⟩
      exact ⟨(hNbr x a).symm, (hOpp a).symm⟩
  by_cases h : x = nbr y b ∧ a = opp b
  · have h' : y = nbr x a ∧ b = opp a := hEquiv.mp h
    split_ifs
    rcases h' with ⟨rfl, rfl⟩
    have hAdj := hRev x a
    have hEntry := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℂ => M s t) hAdj
    simpa only [Matrix.conjTranspose_apply] using hEntry.symm
  · have h' : ¬ (y = nbr x a ∧ b = opp a) := fun hc => h (hEquiv.mpr hc)
    split_ifs
    exact star_zero ℂ

private theorem chd_shiftOp_sq {V : Type*} [Fintype V] [DecidableEq V]
    (nbr : V → Fin 24 → V) (opp : Fin 24 → Fin 24)
    (hOpp : ∀ a, opp (opp a) = a)
    (hNbr : ∀ x a, nbr (nbr x a) (opp a) = x)
    (Ω : V → Fin 24 → Matrix (Fin 4) (Fin 4) ℂ)
    (hUnitL : ∀ x a, (Ω x a)ᴴ * Ω x a = 1)
    (hRev : ∀ x a, Ω (nbr x a) (opp a) = (Ω x a)ᴴ) :
    chdShiftOp nbr opp Ω * chdShiftOp nbr opp Ω = 1 := by
  ext ⟨x, a, s⟩ ⟨y, b, t⟩
  rw [Matrix.mul_apply, Fintype.sum_prod_type]
  have hMid :
      (∑ z : V, ∑ p : Fin 24 × Fin 4,
        chdShiftOp nbr opp Ω (x, a, s) (z, p) * chdShiftOp nbr opp Ω (z, p) (y, b, t)) =
      ∑ r : Fin 4,
        chdShiftOp nbr opp Ω (x, a, s) (nbr x a, opp a, r) *
        chdShiftOp nbr opp Ω (nbr x a, opp a, r) (y, b, t) := by
    rw [Finset.sum_eq_single (nbr x a)]
    · rw [Fintype.sum_prod_type, Finset.sum_eq_single (opp a)]
      · intro c _ hc
        refine Finset.sum_eq_zero fun r _ => ?_
        simp only [chdShiftOp, Matrix.of_apply, hc, and_false, ↓reduceIte, zero_mul]
      · intro h; exact absurd (Finset.mem_univ (opp a)) h
    · intro z _ hz
      refine Finset.sum_eq_zero fun p _ => ?_
      simp only [chdShiftOp, Matrix.of_apply, hz, false_and, ↓reduceIte, zero_mul]
    · intro h; exact absurd (Finset.mem_univ (nbr x a)) h
  rw [hMid]
  simp only [chdShiftOp, Matrix.of_apply, true_and, ↓reduceIte, hNbr x a, hOpp a]
  by_cases hxy : y = x ∧ b = a
  · rcases hxy with ⟨rfl, rfl⟩
    simp only [and_self, ↓reduceIte]
    have hProd : (∑ r : Fin 4, Ω (nbr y b) (opp b) s r * Ω y b r t) =
        ((Ω y b)ᴴ * Ω y b) s t := by
      rw [hRev y b, Matrix.mul_apply]
    rw [hProd, hUnitL y b]
    simp only [Matrix.one_apply, Prod.mk.injEq, true_and]
  · simp only [hxy, ↓reduceIte, mul_zero, Finset.sum_const_zero]
    have hNe : (x, a, s) ≠ (y, b, t) := by
      intro hEq
      have h1 : x = y := congrArg Prod.fst hEq
      have h2 : a = b := congrArg (fun q => q.2.1) hEq
      exact hxy ⟨h1.symm, h2.symm⟩
    simp only [Matrix.one_apply, hNe, ↓reduceIte]

private theorem chd_coinOp_unitary {V : Type*} [Fintype V] [DecidableEq V]
    (C_loc : Matrix (Fin 24) (Fin 24) ℂ)
    (hCL : C_locᴴ * C_loc = 1) (hCR : C_loc * C_locᴴ = 1)
    (M : V → Matrix (Fin 4) (Fin 4) ℂ)
    (hML : ∀ x, (M x)ᴴ * M x = 1) (hMR : ∀ x, M x * (M x)ᴴ = 1) :
    (chdCoinOp C_loc M)ᴴ * chdCoinOp C_loc M = 1 ∧
    chdCoinOp C_loc M * (chdCoinOp C_loc M)ᴴ = 1 := by
  constructor
  · ext ⟨x, a, s⟩ ⟨y, b, t⟩
    rw [Matrix.mul_apply, Fintype.sum_prod_type, Finset.sum_eq_single x]
    · rw [Fintype.sum_prod_type]
      by_cases hxy : x = y
      · subst hxy
        simp only [Matrix.conjTranspose_apply, chdCoinOp, Matrix.of_apply, ↓reduceIte, star_mul]
        have hSep :
            (∑ c : Fin 24, ∑ r : Fin 4,
              (star (M x r s) * star (C_loc c a)) * (C_loc c b * M x r t)) =
            (∑ c : Fin 24, star (C_loc c a) * C_loc c b) *
            (∑ r : Fin 4, star (M x r s) * M x r t) := by
          rw [Finset.sum_mul]
          refine Finset.sum_congr rfl fun c _ => ?_
          rw [Finset.mul_sum]
          refine Finset.sum_congr rfl fun r _ => by ring
        have hGoal : (∑ c : Fin 24, ∑ r : Fin 4,
              (star (M x r s) * star (C_loc c a)) * (C_loc c b * M x r t)) =
            (1 : Matrix (ChdState V) (ChdState V) ℂ) (x, a, s) (x, b, t) := by
          rw [hSep]
          have hC : (∑ c : Fin 24, star (C_loc c a) * C_loc c b) = (C_locᴴ * C_loc) a b := by
            rw [Matrix.mul_apply]; rfl
          have hM : (∑ r : Fin 4, star (M x r s) * M x r t) = ((M x)ᴴ * M x) s t := by
            rw [Matrix.mul_apply]; rfl
          rw [hC, hM, hCL, hML x]
          simp only [Matrix.one_apply, Prod.mk.injEq, true_and]
          by_cases hab : a = b <;> by_cases hst : s = t <;> simp [hab, hst]
        exact hGoal
      · have hZero : ∀ c : Fin 24 × Fin 4,
            (chdCoinOp C_loc M)ᴴ (x, a, s) (x, c) * chdCoinOp C_loc M (x, c) (y, b, t) = 0 := by
          intro c
          simp only [chdCoinOp, Matrix.of_apply, hxy, ↓reduceIte, mul_zero]
        simp_rw [hZero, Finset.sum_const_zero]
        have hNe : (x, a, s) ≠ (y, b, t) := fun hEq => hxy (congrArg Prod.fst hEq)
        simp only [Matrix.one_apply, hNe, ↓reduceIte]
    · intro z _ hz
      refine Finset.sum_eq_zero fun p _ => ?_
      simp only [Matrix.conjTranspose_apply, chdCoinOp, Matrix.of_apply, hz, ↓reduceIte,
        star_zero, zero_mul]
    · intro h; exact absurd (Finset.mem_univ x) h
  · ext ⟨x, a, s⟩ ⟨y, b, t⟩
    rw [Matrix.mul_apply, Fintype.sum_prod_type, Finset.sum_eq_single x]
    · rw [Fintype.sum_prod_type]
      by_cases hxy : x = y
      · subst hxy
        simp only [Matrix.conjTranspose_apply, chdCoinOp, Matrix.of_apply, ↓reduceIte, star_mul]
        have hSep :
            (∑ c : Fin 24, ∑ r : Fin 4,
              (C_loc a c * M x s r) * (star (M x t r) * star (C_loc b c))) =
            (∑ c : Fin 24, C_loc a c * star (C_loc b c)) *
            (∑ r : Fin 4, M x s r * star (M x t r)) := by
          rw [Finset.sum_mul]
          refine Finset.sum_congr rfl fun c _ => ?_
          rw [Finset.mul_sum]
          refine Finset.sum_congr rfl fun r _ => by ring
        have hGoal : (∑ c : Fin 24, ∑ r : Fin 4,
              (C_loc a c * M x s r) * (star (M x t r) * star (C_loc b c))) =
            (1 : Matrix (ChdState V) (ChdState V) ℂ) (x, a, s) (x, b, t) := by
          rw [hSep]
          have hC : (∑ c : Fin 24, C_loc a c * star (C_loc b c)) = (C_loc * C_locᴴ) a b := by
            rw [Matrix.mul_apply]; rfl
          have hM : (∑ r : Fin 4, M x s r * star (M x t r)) = (M x * (M x)ᴴ) s t := by
            rw [Matrix.mul_apply]; rfl
          rw [hC, hM, hCR, hMR x]
          simp only [Matrix.one_apply, Prod.mk.injEq, true_and]
          by_cases hab : a = b <;> by_cases hst : s = t <;> simp [hab, hst]
        exact hGoal
      · have hZero : ∀ c : Fin 24 × Fin 4,
            chdCoinOp C_loc M (x, a, s) (x, c) * (chdCoinOp C_loc M)ᴴ (x, c) (y, b, t) = 0 := by
          intro c
          have hyx : y ≠ x := Ne.symm hxy
          simp only [Matrix.conjTranspose_apply, chdCoinOp, Matrix.of_apply, hyx, ↓reduceIte,
            star_zero, mul_zero]
        simp_rw [hZero, Finset.sum_const_zero]
        have hNe : (x, a, s) ≠ (y, b, t) := fun hEq => hxy (congrArg Prod.fst hEq)
        simp only [Matrix.one_apply, hNe, ↓reduceIte]
    · intro z _ hz
      refine Finset.sum_eq_zero fun p _ => ?_
      have hxz : x ≠ z := Ne.symm hz
      simp only [chdCoinOp, Matrix.of_apply, hxz, ↓reduceIte, zero_mul]
    · intro h; exact absurd (Finset.mem_univ x) h

private theorem chd_gaugeDiagOp_unitary {V : Type*} [Fintype V] [DecidableEq V]
    (g : V → Matrix (Fin 4) (Fin 4) ℂ)
    (hgL : ∀ x, (g x)ᴴ * g x = 1) (hgR : ∀ x, g x * (g x)ᴴ = 1) :
    (chdGaugeDiagOp g)ᴴ * chdGaugeDiagOp g = 1 ∧
    chdGaugeDiagOp g * (chdGaugeDiagOp g)ᴴ = 1 := by
  have hEq : chdGaugeDiagOp g = chdCoinOp (1 : Matrix (Fin 24) (Fin 24) ℂ) g := by
    ext ⟨x, a, s⟩ ⟨y, b, t⟩
    simp only [chdGaugeDiagOp, chdCoinOp, Matrix.of_apply, Matrix.one_apply]
    by_cases hxy : x = y <;> by_cases hab : a = b <;> simp [hxy, hab]
  rw [hEq]
  exact chd_coinOp_unitary 1 (by simp) (by simp) g hgL hgR

private theorem chd_shiftOp_gauge_cov {V : Type*} [Fintype V] [DecidableEq V]
    (nbr : V → Fin 24 → V) (opp : Fin 24 → Fin 24)
    (hNbr : ∀ x a, nbr (nbr x a) (opp a) = x)
    (Ω : V → Fin 24 → Matrix (Fin 4) (Fin 4) ℂ)
    (g : V → Matrix (Fin 4) (Fin 4) ℂ) :
    chdShiftOp nbr opp (chdGaugeTransConn nbr g Ω) =
      chdGaugeDiagOp g * chdShiftOp nbr opp Ω * (chdGaugeDiagOp g)ᴴ := by
  ext ⟨x, a, s⟩ ⟨y, b, t⟩
  rw [Matrix.mul_apply, Fintype.sum_prod_type, Finset.sum_eq_single y]
  · rw [Fintype.sum_prod_type, Finset.sum_eq_single b]
    · have hLeft : ∀ r : Fin 4,
          (chdGaugeDiagOp g * chdShiftOp nbr opp Ω) (x, a, s) (y, b, r) =
            if y = nbr x a ∧ b = opp a then (g x * Ω y b) s r else 0 := by
        intro r
        rw [Matrix.mul_apply, Fintype.sum_prod_type, Finset.sum_eq_single x]
        · rw [Fintype.sum_prod_type, Finset.sum_eq_single a]
          · simp only [chdGaugeDiagOp, chdShiftOp, Matrix.of_apply, and_self, ↓reduceIte]
            by_cases hCond : y = nbr x a ∧ b = opp a
            · rcases hCond with ⟨h1, h2⟩
              simp only [h1, h2, and_self, ↓reduceIte, Matrix.mul_apply]
            · simp only [hCond, ↓reduceIte, mul_zero, Finset.sum_const_zero]
          · intro c _ hc
            refine Finset.sum_eq_zero fun k _ => ?_
            have hac : a ≠ c := Ne.symm hc
            simp only [chdGaugeDiagOp, Matrix.of_apply, hac, and_false, ↓reduceIte, zero_mul]
          · intro h; exact absurd (Finset.mem_univ a) h
        · intro z _ hz
          refine Finset.sum_eq_zero fun p _ => ?_
          have hxz : x ≠ z := Ne.symm hz
          simp only [chdGaugeDiagOp, Matrix.of_apply, hxz, false_and, ↓reduceIte, zero_mul]
        · intro h; exact absurd (Finset.mem_univ x) h
      simp_rw [hLeft]
      simp only [Matrix.conjTranspose_apply, chdGaugeDiagOp, chdShiftOp, Matrix.of_apply,
        and_self, ↓reduceIte]
      by_cases hCond : y = nbr x a ∧ b = opp a
      · rcases hCond with ⟨rfl, rfl⟩
        simp only [and_self, ↓reduceIte]
        unfold chdGaugeTransConn
        rw [hNbr x a, Matrix.mul_apply]
        rfl
      · simp only [hCond, ↓reduceIte, zero_mul, Finset.sum_const_zero]
    · intro c _ hc
      refine Finset.sum_eq_zero fun r _ => ?_
      have hbc : b ≠ c := Ne.symm hc
      simp only [Matrix.conjTranspose_apply, chdGaugeDiagOp, Matrix.of_apply, hbc, and_false,
        ↓reduceIte, star_zero, mul_zero]
    · intro h; exact absurd (Finset.mem_univ b) h
  · intro z _ hz
    refine Finset.sum_eq_zero fun p _ => ?_
    have hyz : y ≠ z := Ne.symm hz
    simp only [Matrix.conjTranspose_apply, chdGaugeDiagOp, Matrix.of_apply, hyz, false_and,
      ↓reduceIte, star_zero, mul_zero]
  · intro h; exact absurd (Finset.mem_univ y) h

private theorem chd_coinOp_gauge_cov {V : Type*} [Fintype V] [DecidableEq V]
    (C_loc : Matrix (Fin 24) (Fin 24) ℂ)
    (M g : V → Matrix (Fin 4) (Fin 4) ℂ) :
    chdCoinOp C_loc (chdGaugeTransMass g M) =
      chdGaugeDiagOp g * chdCoinOp C_loc M * (chdGaugeDiagOp g)ᴴ := by
  ext ⟨x, a, s⟩ ⟨y, b, t⟩
  rw [Matrix.mul_apply, Fintype.sum_prod_type, Finset.sum_eq_single y]
  · rw [Fintype.sum_prod_type, Finset.sum_eq_single b]
    · have hLeft : ∀ r : Fin 4,
          (chdGaugeDiagOp g * chdCoinOp C_loc M) (x, a, s) (y, b, r) =
            if x = y then C_loc a b * (g x * M x) s r else 0 := by
        intro r
        rw [Matrix.mul_apply, Fintype.sum_prod_type, Finset.sum_eq_single x]
        · rw [Fintype.sum_prod_type, Finset.sum_eq_single a]
          · simp only [chdGaugeDiagOp, chdCoinOp, Matrix.of_apply, and_self, ↓reduceIte]
            by_cases hxy : x = y
            · simp only [hxy, ↓reduceIte, Matrix.mul_apply, Finset.mul_sum]
              refine Finset.sum_congr rfl fun k _ => by ring
            · simp only [hxy, ↓reduceIte, mul_zero, Finset.sum_const_zero]
          · intro c _ hc
            refine Finset.sum_eq_zero fun k _ => ?_
            have hac : a ≠ c := Ne.symm hc
            simp only [chdGaugeDiagOp, Matrix.of_apply, hac, and_false, ↓reduceIte, zero_mul]
          · intro h; exact absurd (Finset.mem_univ a) h
        · intro z _ hz
          refine Finset.sum_eq_zero fun p _ => ?_
          have hxz : x ≠ z := Ne.symm hz
          simp only [chdGaugeDiagOp, Matrix.of_apply, hxz, false_and, ↓reduceIte, zero_mul]
        · intro h; exact absurd (Finset.mem_univ x) h
      simp_rw [hLeft]
      simp only [Matrix.conjTranspose_apply, chdGaugeDiagOp, chdCoinOp, Matrix.of_apply,
        and_self, ↓reduceIte]
      by_cases hxy : x = y
      · subst hxy
        simp only [↓reduceIte, chdGaugeTransMass, Matrix.mul_apply, Matrix.conjTranspose_apply,
          Finset.mul_sum]
        refine Finset.sum_congr rfl fun r _ => ?_
        rw [← mul_assoc, Finset.mul_sum]
      · simp only [hxy, ↓reduceIte, zero_mul, Finset.sum_const_zero]
    · intro c _ hc
      refine Finset.sum_eq_zero fun r _ => ?_
      have hbc : b ≠ c := Ne.symm hc
      simp only [Matrix.conjTranspose_apply, chdGaugeDiagOp, Matrix.of_apply, hbc, and_false,
        ↓reduceIte, star_zero, mul_zero]
    · intro h; exact absurd (Finset.mem_univ b) h
  · intro z _ hz
    refine Finset.sum_eq_zero fun p _ => ?_
    have hyz : y ≠ z := Ne.symm hz
    simp only [Matrix.conjTranspose_apply, chdGaugeDiagOp, Matrix.of_apply, hyz, false_and,
      ↓reduceIte, star_zero, mul_zero]
  · intro h; exact absurd (Finset.mem_univ y) h

private theorem chd_chiralMassCoin_unitary (m : ℝ) :
    (chdChiralMassCoin m)ᴴ * chdChiralMassCoin m = 1 ∧
    chdChiralMassCoin m * (chdChiralMassCoin m)ᴴ = 1 := by
  have hAdj : (chdChiralMassCoin m)ᴴ =
      ((Real.cos m : ℝ) : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) -
        ((Real.sin m : ℝ) : ℂ) • chdGammaT := by
    unfold chdChiralMassCoin
    rw [Matrix.conjTranspose_add, Matrix.conjTranspose_smul, Matrix.conjTranspose_smul,
      Matrix.conjTranspose_one, chd_gammaT_herm]
    simp only [Complex.star_def, Complex.conj_ofReal, smul_neg, sub_eq_add_neg]
  have hTrig : ((Real.cos m : ℝ) : ℂ) * ((Real.cos m : ℝ) : ℂ) +
      ((Real.sin m : ℝ) : ℂ) * ((Real.sin m : ℝ) : ℂ) = 1 := by
    rw [← Complex.ofReal_mul, ← Complex.ofReal_mul, ← Complex.ofReal_add, ← sq, ← sq,
      Real.cos_sq_add_sin_sq, Complex.ofReal_one]
  constructor
  · rw [hAdj]
    unfold chdChiralMassCoin
    simp only [sub_mul, mul_add, Matrix.smul_mul, Matrix.mul_smul, smul_smul, Matrix.mul_one,
      Matrix.one_mul, chd_gammaT_sq]
    ext i j
    simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, Matrix.neg_apply, smul_eq_mul]
    have hE := congrArg (fun z : ℂ => z * (1 : Matrix (Fin 4) (Fin 4) ℂ) i j) hTrig
    simp only [one_mul] at hE
    linear_combination hE
  · rw [hAdj]
    unfold chdChiralMassCoin
    simp only [add_mul, mul_sub, Matrix.smul_mul, Matrix.mul_smul, smul_smul, Matrix.mul_one,
      Matrix.one_mul, chd_gammaT_sq]
    ext i j
    simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, Matrix.neg_apply, smul_eq_mul]
    have hE := congrArg (fun z : ℂ => z * (1 : Matrix (Fin 4) (Fin 4) ℂ) i j) hTrig
    simp only [one_mul] at hE
    linear_combination hE

private theorem chd_spin4Block_comm_chiralMass (UL UR : Matrix (Fin 2) (Fin 2) ℂ) (m : ℝ) :
    chdSpin4Block UL UR * chdChiralMassCoin m = chdChiralMassCoin m * chdSpin4Block UL UR := by
  have hG5 : chdSpin4Block UL UR * chdGamma5 = chdGamma5 * chdSpin4Block UL UR := by
    ext i j
    rw [Matrix.mul_apply, Matrix.mul_apply, Fin.sum_univ_four, Fin.sum_univ_four]
    fin_cases i <;> fin_cases j <;>
      simp [chdSpin4Block, chdGamma5, chdGamma5Int, Vibe.Base.Q8.gToC]
  unfold chdChiralMassCoin chdGammaT
  rw [mul_add, add_mul, Matrix.mul_smul, Matrix.smul_mul, Matrix.mul_one, Matrix.one_mul,
    Matrix.mul_smul, Matrix.mul_smul, Matrix.smul_mul, Matrix.smul_mul, hG5]

/-- Headline Theorem 2 (Curved-Graph Spin-Connection Dirac QCA Unitarity, Local `Spin(4)` Gauge
    Covariance & Untwisted Flat-Connection Negative Control):
    1. Exact global unitarity `Wᴴ * W = 1` and `W * Wᴴ = 1` on any finite vertex set `V` with
       unitary link-reversible `Spin(4)` edge connections `Ω(nbr x a, opp a) = Ω(x, a)ᴴ`, unitary
       slot coin `C_loc`, and unitary local mass coin `M`.
    2. Exact local gauge covariance `W(Ω^g, M^g) = G_diag * W(Ω, M) * G_diagᴴ` for every local
       unitary spinor frame rotation `g : V → U(4)`, and direct connection-only covariance
       `W(Ω^g, C_mass(m)) = G_diag * W(Ω, C_mass(m)) * G_diagᴴ` for every local `Spin(4)`
       block-diagonal frame rotation `g(x) = diag(U_L(x), U_R(x))` with chiral mass coin
       `C_mass(m) = cos(m) I_4 + i sin(m) γ_5`.
    3. Explicit negative control on a 2-vertex graph (`V = Fin 2`): the untwisted flat connection
       `Ω_flat = I_4` FAILS local frame covariance under a non-uniform `Q_8 < Spin(4)` rotation
       (`g(0) = I_4`, `g(1) = diag(Q_8(i), Q_8(i))`). -/
theorem thm_chd_curved_spin_connection_walk_unitarity :
    (∀ {V : Type*} [Fintype V] [DecidableEq V]
        (nbr : V → Fin 24 → V) (opp : Fin 24 → Fin 24)
        (Ω : V → Fin 24 → Matrix (Fin 4) (Fin 4) ℂ)
        (C_loc : Matrix (Fin 24) (Fin 24) ℂ)
        (M : V → Matrix (Fin 4) (Fin 4) ℂ),
      (∀ a, opp (opp a) = a) →
      (∀ x a, nbr (nbr x a) (opp a) = x) →
      (∀ x a, (Ω x a)ᴴ * Ω x a = 1) →
      (∀ x a, Ω (nbr x a) (opp a) = (Ω x a)ᴴ) →
      C_locᴴ * C_loc = 1 → C_loc * C_locᴴ = 1 →
      (∀ x, (M x)ᴴ * M x = 1) → (∀ x, M x * (M x)ᴴ = 1) →
      let W := chdCurvedWalkOp nbr opp Ω C_loc M
      Wᴴ * W = 1 ∧ W * Wᴴ = 1 ∧
      (∀ g : V → Matrix (Fin 4) (Fin 4) ℂ,
        (∀ x, (g x)ᴴ * g x = 1) → (∀ x, g x * (g x)ᴴ = 1) →
        chdCurvedWalkOp nbr opp (chdGaugeTransConn nbr g Ω) C_loc (chdGaugeTransMass g M) =
          chdGaugeDiagOp g * W * (chdGaugeDiagOp g)ᴴ)) ∧
    (∀ {V : Type*} [Fintype V] [DecidableEq V]
        (nbr : V → Fin 24 → V) (opp : Fin 24 → Fin 24)
        (Ω : V → Fin 24 → Matrix (Fin 4) (Fin 4) ℂ)
        (C_loc : Matrix (Fin 24) (Fin 24) ℂ)
        (UL UR : V → Matrix (Fin 2) (Fin 2) ℂ) (m : ℝ),
      (∀ x a, nbr (nbr x a) (opp a) = x) →
      (∀ x, (UL x)ᴴ * UL x = 1 ∧ UL x * (UL x)ᴴ = 1) →
      (∀ x, (UR x)ᴴ * UR x = 1 ∧ UR x * (UR x)ᴴ = 1) →
      let g := fun x => chdSpin4Block (UL x) (UR x)
      let M := fun _ : V => chdChiralMassCoin m
      chdCurvedWalkOp nbr opp (chdGaugeTransConn nbr g Ω) C_loc M =
        chdGaugeDiagOp g * chdCurvedWalkOp nbr opp Ω C_loc M * (chdGaugeDiagOp g)ᴴ) ∧
    (let nbr2 : Fin 2 → Fin 24 → Fin 2 := fun x _ => if x = 0 then 1 else 0
     let Ω_flat : Fin 2 → Fin 24 → Matrix (Fin 4) (Fin 4) ℂ := fun _ _ => 1
     let g_q8 : Fin 2 → Matrix (Fin 4) (Fin 4) ℂ :=
       fun x => if x = 0 then 1 else chdSpin4Block (Vibe.Base.Q8.mat 2) (Vibe.Base.Q8.mat 2)
     let W_flat := chdCurvedWalkOp nbr2 Vibe.oppSlot Ω_flat 1 (fun _ => 1)
     (∀ x, (g_q8 x)ᴴ * g_q8 x = 1 ∧ g_q8 x * (g_q8 x)ᴴ = 1) ∧
     W_flat ≠ chdGaugeDiagOp g_q8 * W_flat * (chdGaugeDiagOp g_q8)ᴴ) := by
  have hSpin4Unit : ∀ (U V : Matrix (Fin 2) (Fin 2) ℂ),
      Uᴴ * U = 1 → U * Uᴴ = 1 → Vᴴ * V = 1 → V * Vᴴ = 1 →
      (chdSpin4Block U V)ᴴ * chdSpin4Block U V = 1 ∧
      chdSpin4Block U V * (chdSpin4Block U V)ᴴ = 1 := by
    intro U V hUL hUR hVL hVR
    constructor
    · ext i j
      rw [Matrix.mul_apply, Fin.sum_univ_four]
      have hUij := fun a b : Fin 2 => congrArg (fun M : Matrix (Fin 2) (Fin 2) ℂ => M a b) hUL
      have hVij := fun a b : Fin 2 => congrArg (fun M : Matrix (Fin 2) (Fin 2) ℂ => M a b) hVL
      simp only [Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_two] at hUij hVij
      fin_cases i <;> fin_cases j <;>
        simp only [chdSpin4Block, Matrix.conjTranspose_apply, Matrix.of_apply, Matrix.one_apply,
          Fin.isValue, Fin.val_zero, Fin.val_one, Fin.val_two, show (3 : Fin 4).val = 3 from rfl,
          Nat.reduceLT, ↓reduceDIte, star_zero, mul_zero, zero_mul, add_zero, zero_add] <;>
        first
        | exact hUij 0 0 | exact hUij 0 1 | exact hUij 1 0 | exact hUij 1 1
        | exact hVij 0 0 | exact hVij 0 1 | exact hVij 1 0 | exact hVij 1 1
        | rfl
    · ext i j
      rw [Matrix.mul_apply, Fin.sum_univ_four]
      have hUij := fun a b : Fin 2 => congrArg (fun M : Matrix (Fin 2) (Fin 2) ℂ => M a b) hUR
      have hVij := fun a b : Fin 2 => congrArg (fun M : Matrix (Fin 2) (Fin 2) ℂ => M a b) hVR
      simp only [Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_two] at hUij hVij
      fin_cases i <;> fin_cases j <;>
        simp only [chdSpin4Block, Matrix.conjTranspose_apply, Matrix.of_apply, Matrix.one_apply,
          Fin.isValue, Fin.val_zero, Fin.val_one, Fin.val_two, show (3 : Fin 4).val = 3 from rfl,
          Nat.reduceLT, ↓reduceDIte, star_zero, mul_zero, zero_mul, add_zero, zero_add] <;>
        first
        | exact hUij 0 0 | exact hUij 0 1 | exact hUij 1 0 | exact hUij 1 1
        | exact hVij 0 0 | exact hVij 0 1 | exact hVij 1 0 | exact hVij 1 1
        | rfl
  refine ⟨?_, ?_, ?_⟩
  · intro V _ _ nbr opp Ω C_loc M hOpp hNbr hΩU hΩRev hCL hCR hML hMR
    dsimp only
    have hSHerm := chd_shiftOp_herm nbr opp hOpp hNbr Ω hΩRev
    have hSSq := chd_shiftOp_sq nbr opp hOpp hNbr Ω hΩU hΩRev
    have hSU_L : (chdShiftOp nbr opp Ω)ᴴ * chdShiftOp nbr opp Ω = 1 := by rw [hSHerm, hSSq]
    have hSU_R : chdShiftOp nbr opp Ω * (chdShiftOp nbr opp Ω)ᴴ = 1 := by rw [hSHerm, hSSq]
    obtain ⟨hCU_L, hCU_R⟩ := chd_coinOp_unitary C_loc hCL hCR M hML hMR
    refine ⟨?_, ?_, ?_⟩
    · unfold chdCurvedWalkOp
      rw [Matrix.conjTranspose_mul]
      calc (chdCoinOp C_loc M)ᴴ * (chdShiftOp nbr opp Ω)ᴴ *
            (chdShiftOp nbr opp Ω * chdCoinOp C_loc M)
          = (chdCoinOp C_loc M)ᴴ *
            (((chdShiftOp nbr opp Ω)ᴴ * chdShiftOp nbr opp Ω) * chdCoinOp C_loc M) := by
              simp only [Matrix.mul_assoc]
        _ = (chdCoinOp C_loc M)ᴴ * chdCoinOp C_loc M := by rw [hSU_L, Matrix.one_mul]
        _ = 1 := hCU_L
    · unfold chdCurvedWalkOp
      rw [Matrix.conjTranspose_mul]
      calc chdShiftOp nbr opp Ω * chdCoinOp C_loc M *
            ((chdCoinOp C_loc M)ᴴ * (chdShiftOp nbr opp Ω)ᴴ)
          = chdShiftOp nbr opp Ω *
            ((chdCoinOp C_loc M * (chdCoinOp C_loc M)ᴴ) * (chdShiftOp nbr opp Ω)ᴴ) := by
              simp only [Matrix.mul_assoc]
        _ = chdShiftOp nbr opp Ω * (chdShiftOp nbr opp Ω)ᴴ := by rw [hCU_R, Matrix.one_mul]
        _ = 1 := hSU_R
    · intro g hgL hgR
      obtain ⟨hGL, _⟩ := chd_gaugeDiagOp_unitary g hgL hgR
      unfold chdCurvedWalkOp
      rw [chd_shiftOp_gauge_cov nbr opp hNbr Ω g, chd_coinOp_gauge_cov C_loc M g]
      calc chdGaugeDiagOp g * chdShiftOp nbr opp Ω * (chdGaugeDiagOp g)ᴴ *
            (chdGaugeDiagOp g * chdCoinOp C_loc M * (chdGaugeDiagOp g)ᴴ)
          = chdGaugeDiagOp g * chdShiftOp nbr opp Ω *
            ((chdGaugeDiagOp g)ᴴ * chdGaugeDiagOp g) *
            chdCoinOp C_loc M * (chdGaugeDiagOp g)ᴴ := by
              simp only [Matrix.mul_assoc]
        _ = chdGaugeDiagOp g * (chdShiftOp nbr opp Ω * chdCoinOp C_loc M) *
            (chdGaugeDiagOp g)ᴴ := by
              rw [hGL, Matrix.mul_one]
              simp only [Matrix.mul_assoc]
  · intro V _ _ nbr opp Ω C_loc UL UR m hNbr hUL hUR
    dsimp only
    let g := fun x => chdSpin4Block (UL x) (UR x)
    have hgU : ∀ x, (g x)ᴴ * g x = 1 ∧ g x * (g x)ᴴ = 1 := fun x =>
      hSpin4Unit (UL x) (UR x) (hUL x).1 (hUL x).2 (hUR x).1 (hUR x).2
    have hMFixed : chdGaugeTransMass g (fun _ : V => chdChiralMassCoin m) =
        fun _ : V => chdChiralMassCoin m := by
      funext x
      unfold chdGaugeTransMass
      dsimp only [g]
      rw [chd_spin4Block_comm_chiralMass (UL x) (UR x) m, Matrix.mul_assoc, (hgU x).2,
        Matrix.mul_one]
    obtain ⟨hGL, _⟩ := chd_gaugeDiagOp_unitary g (fun x => (hgU x).1) (fun x => (hgU x).2)
    unfold chdCurvedWalkOp
    conv_lhs => rw [← hMFixed]
    rw [chd_shiftOp_gauge_cov nbr opp hNbr Ω g,
      chd_coinOp_gauge_cov C_loc (fun _ : V => chdChiralMassCoin m) g]
    calc chdGaugeDiagOp g * chdShiftOp nbr opp Ω * (chdGaugeDiagOp g)ᴴ *
          (chdGaugeDiagOp g * chdCoinOp C_loc (fun _ : V => chdChiralMassCoin m) *
            (chdGaugeDiagOp g)ᴴ)
        = chdGaugeDiagOp g * chdShiftOp nbr opp Ω *
          ((chdGaugeDiagOp g)ᴴ * chdGaugeDiagOp g) *
          chdCoinOp C_loc (fun _ : V => chdChiralMassCoin m) * (chdGaugeDiagOp g)ᴴ := by
            simp only [Matrix.mul_assoc]
      _ = chdGaugeDiagOp g *
          (chdShiftOp nbr opp Ω * chdCoinOp C_loc (fun _ : V => chdChiralMassCoin m)) *
          (chdGaugeDiagOp g)ᴴ := by
            rw [hGL, Matrix.mul_one]
            simp only [Matrix.mul_assoc]
  · dsimp only
    let nbr2 : Fin 2 → Fin 24 → Fin 2 := fun x _ => if x = 0 then 1 else 0
    let Ω_flat : Fin 2 → Fin 24 → Matrix (Fin 4) (Fin 4) ℂ := fun _ _ => 1
    let g_q8 : Fin 2 → Matrix (Fin 4) (Fin 4) ℂ :=
      fun x => if x = 0 then 1 else chdSpin4Block (Vibe.Base.Q8.mat 2) (Vibe.Base.Q8.mat 2)
    have hgQ8U : ∀ x : Fin 2, (g_q8 x)ᴴ * g_q8 x = 1 ∧ g_q8 x * (g_q8 x)ᴴ = 1 := by
      intro x
      fin_cases x
      · simp [g_q8]
      · have hG1 : g_q8 1 = chdSpin4Block (Vibe.Base.Q8.mat 2) (Vibe.Base.Q8.mat 2) := by
          simp [g_q8]
        change (g_q8 1)ᴴ * g_q8 1 = 1 ∧ g_q8 1 * (g_q8 1)ᴴ = 1
        rw [hG1]
        exact hSpin4Unit _ _ (Vibe.Base.Q8.mat_unit_left 2) (Vibe.Base.Q8.mat_unit_right 2)
          (Vibe.Base.Q8.mat_unit_left 2) (Vibe.Base.Q8.mat_unit_right 2)
    refine ⟨hgQ8U, ?_⟩
    intro hEq
    have hNbr2 : ∀ (x : Fin 2) (a : Fin 24), nbr2 (nbr2 x a) (Vibe.oppSlot a) = x := by
      intro x _
      fin_cases x <;> simp [nbr2]
    have hCoinId : chdCoinOp (1 : Matrix (Fin 24) (Fin 24) ℂ) (fun _ : Fin 2 => (1 : Matrix (Fin 4) (Fin 4) ℂ)) = 1 := by
      ext ⟨x, a, s⟩ ⟨y, b, t⟩
      simp only [chdCoinOp, Matrix.of_apply, Matrix.one_apply, Prod.mk.injEq]
      by_cases hxy : x = y <;> by_cases hab : a = b <;> by_cases hst : s = t <;> simp [hxy, hab, hst]
    have hWFlat : chdCurvedWalkOp nbr2 Vibe.oppSlot Ω_flat 1 (fun _ => 1) =
        chdShiftOp nbr2 Vibe.oppSlot Ω_flat := by
      unfold chdCurvedWalkOp
      rw [hCoinId, Matrix.mul_one]
    rw [hWFlat, ← chd_shiftOp_gauge_cov nbr2 Vibe.oppSlot hNbr2 Ω_flat g_q8] at hEq
    have hEntry := congrArg
      (fun M : Matrix (ChdState (Fin 2)) (ChdState (Fin 2)) ℂ =>
        M ((0 : Fin 2), (0 : Fin 24), (0 : Fin 4)) ((1 : Fin 2), Vibe.oppSlot 0, (0 : Fin 4)))
      hEq
    have hLHS :
        chdShiftOp nbr2 Vibe.oppSlot Ω_flat (0, 0, 0) (1, Vibe.oppSlot 0, 0) = (1 : ℂ) := by
      simp [chdShiftOp, nbr2, Ω_flat]
    have hRHS :
        chdShiftOp nbr2 Vibe.oppSlot (chdGaugeTransConn nbr2 g_q8 Ω_flat)
          (0, 0, 0) (1, Vibe.oppSlot 0, 0) = -Complex.I := by
      simp only [chdShiftOp, Matrix.of_apply, nbr2, ↓reduceIte, and_self, chdGaugeTransConn, Ω_flat,
        Matrix.mul_one]
      have hG0 : g_q8 (if (1 : Fin 2) = 0 then 1 else 0) = 1 := by
        simp [g_q8]
      rw [hG0, Matrix.one_mul]
      have hG1 : (g_q8 1)ᴴ 0 0 = -Complex.I := by
        simp only [g_q8, Fin.isValue, Fin.one_eq_zero_iff, Nat.succ_ne_self, ↓reduceIte,
          Matrix.conjTranspose_apply, chdSpin4Block, Matrix.of_apply, Fin.val_zero, Nat.reduceLT,
          ↓reduceDIte]
        have hM2 : Vibe.Base.Q8.matInt 2 0 0 = (0, 1) := rfl
        simp [Vibe.Base.Q8.mat, hM2, Vibe.Base.Q8.gToC]
      exact hG1
    rw [hLHS, hRHS] at hEntry
    have hIm := congrArg Complex.im hEntry
    simp at hIm


/-! ## Section 3: Curved `C_4` Plaquette `Spin(4)` Holonomy & Double-Cover Sign Flip -/

/-- `Spin(4)` curvature generator `Σ_{01} = γ_0 γ_1` (`Σ_{01}ᴴ = -Σ_{01}`, `Σ_{01}^2 = -I_4`). -/
noncomputable def chdSigma01 : Matrix (Fin 4) (Fin 4) ℂ :=
  chdGamma 0 * chdGamma 1

/-- Curved `C_4` plaquette `Spin(4)` curvature holonomy
    `W_spin(θ) = exp(θ γ_0 γ_1 / 2) = cos(θ/2) I_4 + sin(θ/2) γ_0 γ_1`. -/
noncomputable def chdSpinHolonomy (θ : ℝ) : Matrix (Fin 4) (Fin 4) ℂ :=
  ((Real.cos (θ / 2) : ℝ) : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) +
    ((Real.sin (θ / 2) : ℝ) : ℂ) • chdSigma01

private theorem chd_sigma01_herm : chdSigma01ᴴ = -chdSigma01 := by
  unfold chdSigma01
  rw [Matrix.conjTranspose_mul, chd_gamma_herm 0, chd_gamma_herm 1]
  have hAnti := chd_gamma_anticomm 0 1
  have hDelta : Vibe.Base.D4.deltaR 0 1 = 0 := by simp [Vibe.Base.D4.deltaR]
  rw [hDelta, mul_zero, Complex.ofReal_zero, zero_smul] at hAnti
  exact eq_neg_of_add_eq_zero_right hAnti

private theorem chd_sigma01_sq : chdSigma01 * chdSigma01 = -(1 : Matrix (Fin 4) (Fin 4) ℂ) := by
  unfold chdSigma01
  have h01 : chdGamma 1 * chdGamma 0 = -(chdGamma 0 * chdGamma 1) := by
    have hAnti := chd_gamma_anticomm 0 1
    have hDelta : Vibe.Base.D4.deltaR 0 1 = 0 := by simp [Vibe.Base.D4.deltaR]
    rw [hDelta, mul_zero, Complex.ofReal_zero, zero_smul] at hAnti
    exact eq_neg_of_add_eq_zero_right hAnti
  have hSq0 : chdGamma 0 * chdGamma 0 = 1 := by
    have h := chd_gamma_anticomm 0 0
    have hd : Vibe.Base.D4.deltaR 0 0 = 1 := by simp [Vibe.Base.D4.deltaR]
    rw [hd, mul_one, Complex.ofReal_ofNat] at h
    ext i j
    have hij := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℂ => M i j) h
    simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul] at hij
    have h2 : (2 : ℂ) * (chdGamma 0 * chdGamma 0) i j =
        (2 : ℂ) * (1 : Matrix (Fin 4) (Fin 4) ℂ) i j := by linear_combination hij
    exact mul_left_cancel₀ (by norm_num : (2 : ℂ) ≠ 0) h2
  have hSq1 : chdGamma 1 * chdGamma 1 = 1 := by
    have h := chd_gamma_anticomm 1 1
    have hd : Vibe.Base.D4.deltaR 1 1 = 1 := by simp [Vibe.Base.D4.deltaR]
    rw [hd, mul_one, Complex.ofReal_ofNat] at h
    ext i j
    have hij := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℂ => M i j) h
    simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul] at hij
    have h2 : (2 : ℂ) * (chdGamma 1 * chdGamma 1) i j =
        (2 : ℂ) * (1 : Matrix (Fin 4) (Fin 4) ℂ) i j := by linear_combination hij
    exact mul_left_cancel₀ (by norm_num : (2 : ℂ) ≠ 0) h2
  calc chdGamma 0 * chdGamma 1 * (chdGamma 0 * chdGamma 1)
      = chdGamma 0 * (chdGamma 1 * chdGamma 0) * chdGamma 1 := by simp only [Matrix.mul_assoc]
    _ = chdGamma 0 * (-(chdGamma 0 * chdGamma 1)) * chdGamma 1 := by rw [h01]
    _ = -((chdGamma 0 * chdGamma 0) * (chdGamma 1 * chdGamma 1)) := by
          simp only [Matrix.mul_neg, Matrix.neg_mul, Matrix.mul_assoc]
    _ = -1 := by rw [hSq0, hSq1, Matrix.one_mul]

private theorem chd_sigma01_trace : Matrix.trace chdSigma01 = 0 := by
  unfold chdSigma01 chdGamma
  rw [chd_mat4_of_gToC_mul]
  unfold Matrix.trace Matrix.diag
  rw [Fin.sum_univ_four]
  have hDiag : ∀ i : Fin 4, chdMat4MulInt (chdGammaInt 0) (chdGammaInt 1) i i = (0, 0) := by
    decide
  simp only [Matrix.of_apply, hDiag, Vibe.Base.Q8.gToC, Int.cast_zero, zero_mul, add_zero]

private theorem chd_spinHolonomy_trace (θ : ℝ) :
    Matrix.trace (chdSpinHolonomy θ) = ((4 * Real.cos (θ / 2) : ℝ) : ℂ) := by
  unfold chdSpinHolonomy
  rw [Matrix.trace_add, Vibe.Base.LA.trace_smul, Vibe.Base.LA.trace_smul,
    chd_sigma01_trace, mul_zero, add_zero]
  have hTr1 : Matrix.trace (1 : Matrix (Fin 4) (Fin 4) ℂ) = 4 := by
    unfold Matrix.trace Matrix.diag
    rw [Fin.sum_univ_four]
    norm_num
  rw [hTr1, Complex.ofReal_mul, Complex.ofReal_ofNat]
  ring

private theorem chd_spinHolonomy_unitary (θ : ℝ) :
    (chdSpinHolonomy θ)ᴴ * chdSpinHolonomy θ = 1 ∧
    chdSpinHolonomy θ * (chdSpinHolonomy θ)ᴴ = 1 := by
  have hAdj : (chdSpinHolonomy θ)ᴴ =
      ((Real.cos (θ / 2) : ℝ) : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) -
        ((Real.sin (θ / 2) : ℝ) : ℂ) • chdSigma01 := by
    unfold chdSpinHolonomy
    rw [Matrix.conjTranspose_add, Matrix.conjTranspose_smul, Matrix.conjTranspose_smul,
      Matrix.conjTranspose_one, chd_sigma01_herm]
    simp only [Complex.star_def, Complex.conj_ofReal, smul_neg, sub_eq_add_neg]
  have hTrig : ((Real.cos (θ / 2) : ℝ) : ℂ) * ((Real.cos (θ / 2) : ℝ) : ℂ) +
      ((Real.sin (θ / 2) : ℝ) : ℂ) * ((Real.sin (θ / 2) : ℝ) : ℂ) = 1 := by
    rw [← Complex.ofReal_mul, ← Complex.ofReal_mul, ← Complex.ofReal_add, ← sq, ← sq,
      Real.cos_sq_add_sin_sq, Complex.ofReal_one]
  constructor
  · rw [hAdj]
    unfold chdSpinHolonomy
    simp only [sub_mul, mul_add, Matrix.smul_mul, Matrix.mul_smul, smul_smul, Matrix.mul_one,
      Matrix.one_mul, chd_sigma01_sq]
    ext i j
    simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, Matrix.neg_apply, smul_eq_mul]
    have hE := congrArg (fun z : ℂ => z * (1 : Matrix (Fin 4) (Fin 4) ℂ) i j) hTrig
    simp only [one_mul] at hE
    linear_combination hE
  · rw [hAdj]
    unfold chdSpinHolonomy
    simp only [add_mul, mul_sub, Matrix.smul_mul, Matrix.mul_smul, smul_smul, Matrix.mul_one,
      Matrix.one_mul, chd_sigma01_sq]
    ext i j
    simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, Matrix.neg_apply, smul_eq_mul]
    have hE := congrArg (fun z : ℂ => z * (1 : Matrix (Fin 4) (Fin 4) ℂ) i j) hTrig
    simp only [one_mul] at hE
    linear_combination hE

private theorem chd_spinHolonomy_add (θ₁ θ₂ : ℝ) :
    chdSpinHolonomy (θ₁ + θ₂) = chdSpinHolonomy θ₁ * chdSpinHolonomy θ₂ := by
  unfold chdSpinHolonomy
  have hDiv : (θ₁ + θ₂) / 2 = θ₁ / 2 + θ₂ / 2 := by ring
  rw [hDiv, Real.cos_add, Real.sin_add, add_mul, mul_add, mul_add,
    Matrix.smul_mul, Matrix.mul_smul, smul_smul, Matrix.mul_one,
    Matrix.smul_mul, Matrix.one_mul, Matrix.mul_smul, Matrix.mul_one,
    Matrix.smul_mul, Matrix.mul_smul, smul_smul, chd_sigma01_sq]
  ext i j
  simp only [Matrix.add_apply, Matrix.smul_apply, Matrix.neg_apply, smul_eq_mul,
    Complex.ofReal_sub, Complex.ofReal_add, Complex.ofReal_mul]
  ring

/-- Headline Theorem 3 (Curved `{3,4,3,4}` `C_4` `Spin(4)` Holonomy Curvature Defect, Double-Cover
    Sign Flip & Flat `D_4` Zero-Defect Control):
    1. Exact `Spin(4)` unitarity `W_spin(θ)ᴴ * W_spin(θ) = I_4` and `W_spin(θ) * W_spin(θ)ᴴ = I_4`,
       and exact one-parameter subgroup composition `W_spin(θ_1 + θ_2) = W_spin(θ_1) W_spin(θ_2)`.
    2. Exact curvature trace defect `1 - (Tr(W_spin θ)).re / 4 = 1 - cos(θ/2)`, strictly positive
       for every `0 < θ < 2π` (and explicitly at the right-angled deficit angle `θ = π/2` and the
       `{3,4,3,4}` hyperbolic square angle `θ = 2π/3`, where `1 - cos(π/3) = 1/2`).
    3. Exact `Spin(4) → SO(4)` double-cover sign flip `W_spin(2π) = -I_4 ≠ I_4`.
    4. Exact flat `D_4` zero-defect control `W_spin(0) = I_4` (`1 - (Tr(W_spin 0)).re / 4 = 0`). -/
theorem thm_chd_curved_c4_spin_holonomy_curvature :
    (∀ θ : ℝ,
      (chdSpinHolonomy θ)ᴴ * chdSpinHolonomy θ = 1 ∧
      chdSpinHolonomy θ * (chdSpinHolonomy θ)ᴴ = 1 ∧
      1 - (Matrix.trace (chdSpinHolonomy θ)).re / 4 = 1 - Real.cos (θ / 2)) ∧
    (∀ θ₁ θ₂ : ℝ, chdSpinHolonomy (θ₁ + θ₂) = chdSpinHolonomy θ₁ * chdSpinHolonomy θ₂) ∧
    (∀ θ : ℝ, 0 < θ → θ < 2 * Real.pi →
      0 < 1 - (Matrix.trace (chdSpinHolonomy θ)).re / 4) ∧
    (0 < 1 - (Matrix.trace (chdSpinHolonomy (Real.pi / 2))).re / 4 ∧
      1 - (Matrix.trace (chdSpinHolonomy (2 * Real.pi / 3))).re / 4 = 1 / 2) ∧
    (chdSpinHolonomy (2 * Real.pi) = -(1 : Matrix (Fin 4) (Fin 4) ℂ) ∧
      chdSpinHolonomy (2 * Real.pi) ≠ (1 : Matrix (Fin 4) (Fin 4) ℂ)) ∧
    (chdSpinHolonomy 0 = (1 : Matrix (Fin 4) (Fin 4) ℂ) ∧
      1 - (Matrix.trace (chdSpinHolonomy 0)).re / 4 = 0) := by
  have hTraceDef : ∀ θ : ℝ,
      1 - (Matrix.trace (chdSpinHolonomy θ)).re / 4 = 1 - Real.cos (θ / 2) := by
    intro θ
    rw [chd_spinHolonomy_trace θ, Complex.ofReal_re]
    ring
  have hPos : ∀ θ : ℝ, 0 < θ → θ < 2 * Real.pi →
      0 < 1 - (Matrix.trace (chdSpinHolonomy θ)).re / 4 := by
    intro θ h0 h2pi
    rw [hTraceDef θ]
    have hHalf0 : 0 < θ / 2 := by linarith
    have hHalfPi : θ / 2 < Real.pi := by linarith
    have hCosLt : Real.cos (θ / 2) < Real.cos 0 :=
      Real.strictAntiOn_cos (Set.left_mem_Icc.mpr (le_of_lt Real.pi_pos))
        ⟨le_of_lt hHalf0, le_of_lt hHalfPi⟩ hHalf0
    rw [Real.cos_zero] at hCosLt
    linarith
  have hPiHalf : 0 < 1 - (Matrix.trace (chdSpinHolonomy (Real.pi / 2))).re / 4 :=
    hPos (Real.pi / 2) (by linarith [Real.pi_pos]) (by linarith [Real.pi_pos])
  have hTwoPiThird : 1 - (Matrix.trace (chdSpinHolonomy (2 * Real.pi / 3))).re / 4 = 1 / 2 := by
    rw [hTraceDef]
    have hArg : 2 * Real.pi / 3 / 2 = Real.pi / 3 := by ring
    rw [hArg, Real.cos_pi_div_three]
    norm_num
  have hTwoPi : chdSpinHolonomy (2 * Real.pi) = -(1 : Matrix (Fin 4) (Fin 4) ℂ) := by
    unfold chdSpinHolonomy
    have hArg : 2 * Real.pi / 2 = Real.pi := by ring
    rw [hArg, Real.cos_pi, Real.sin_pi]
    simp
  have hTwoPiNe : chdSpinHolonomy (2 * Real.pi) ≠ (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
    rw [hTwoPi]
    intro hEq
    have h00 := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℂ => M 0 0) hEq
    simp only [Matrix.neg_apply, Matrix.one_apply_eq] at h00
    have hRe := congrArg Complex.re h00
    norm_num at hRe
  have hZero : chdSpinHolonomy 0 = (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
    unfold chdSpinHolonomy
    simp
  have hZeroDef : 1 - (Matrix.trace (chdSpinHolonomy 0)).re / 4 = 0 := by
    rw [hTraceDef]
    simp
  refine ⟨fun θ => ⟨(chd_spinHolonomy_unitary θ).1, (chd_spinHolonomy_unitary θ).2, hTraceDef θ⟩,
    chd_spinHolonomy_add, hPos, ⟨hPiHalf, hTwoPiThird⟩, ⟨hTwoPi, hTwoPiNe⟩, ⟨hZero, hZeroDef⟩⟩


/-! ## Section 4: `H^4` Lichnerowicz Dirac vs Scalar Spectral Gap Dichotomy & `D_4` Isotropy -/

/-- Exact scalar curvature `R_scal(H^4, R) = -d(d-1)/R^2 = -12/R^2` of 4D hyperbolic space `H^4`
    with constant sectional curvature `K = -1/R^2`. -/
noncomputable def chdH4ScalarCurv (R : ℝ) : ℝ :=
  -(4 * (4 - 1) : ℝ) / R ^ 2

/-- Exact McKean (1970) scalar Laplacian spectral bottom `λ_0(H^4, R) = (d-1)^2 / (4 R^2) = 9/(4 R^2)`. -/
noncomputable def chdH4McKeanBottom (R : ℝ) : ℝ :=
  ((4 - 1 : ℝ) ^ 2) / (4 * R ^ 2)

/-- Continuum massive Dirac squared dispersion on `H^4` (`E_Dirac(p, m)^2 = p^2 + m^2`, gapless at
    `m = 0` because the Lichnerowicz term `R_scal/4 = -3/R^2` cancels the Bochner bottom `3/R^2`). -/
def chdH4DiracEnergySq (p m : ℝ) : ℝ :=
  p ^ 2 + m ^ 2

/-- Continuum massive scalar squared dispersion on `H^4` (`E_scalar(p, m, R)^2 = p^2 + λ_0(H^4) + m^2`,
    retaining the strict geometric McKean mass gap `3/(2 R)` even at `m = 0`). -/
noncomputable def chdH4ScalarEnergySq (p m R : ℝ) : ℝ :=
  p ^ 2 + chdH4McKeanBottom R + m ^ 2

/-- Headline Theorem 4 (Exact `H^4` Lichnerowicz Dirac vs Scalar Spectral Dichotomy & `D_4`
    2nd/4th-Moment `SO(4)` Isotropy):
    1. For every curvature radius `R > 0` on `H^4` (`K = -1/R^2`):
       - `R_scal = -12 / R^2` and Lichnerowicz curvature shift `R_scal / 4 = -3 / R^2 < 0`.
       - McKean scalar Laplacian bottom `λ_0(H^4) = 9 / (4 R^2) > 0` with exact massless scalar gap
         `√(λ_0(H^4)) = 3 / (2 R) > 0`.
       - Lichnerowicz cancellation on `D^2 = ∇^* ∇ + R_scal / 4`: whenever the spinor Bochner
         eigenvalue satisfies `b ≥ 3 / R^2`, `b + R_scal / 4 ≥ 0` with exact zero at `b = 3 / R^2`.
       - Continuum massless Dirac closes to `0` (`E_Dirac(0, 0)^2 = 0`, `E_Dirac(p, m)^2 ≥ m^2`),
         whereas the massless scalar remains strictly gapped
         (`E_scalar(p, m, R)^2 ≥ m^2 + 9 / (4 R^2) > m^2`,
         `E_scalar(0, 0, R)^2 - E_Dirac(0, 0)^2 = 9 / (4 R^2) > 0`).
    2. Exact `D_4` 2nd-moment and 4th-moment `SO(4)` isotropy via `Vibe.Base.D4.root24_sum_dot_sq`
       and `Vibe.Base.D4.root24_sum_dot_pow4`. -/
theorem thm_chd_lichnerowicz_dirac_vs_scalar_h4_dichotomy :
    (∀ R : ℝ, 0 < R →
      chdH4ScalarCurv R = -12 / R ^ 2 ∧
      chdH4ScalarCurv R / 4 = -3 / R ^ 2 ∧
      chdH4McKeanBottom R = 9 / (4 * R ^ 2) ∧
      0 < chdH4McKeanBottom R ∧
      Real.sqrt (chdH4McKeanBottom R) = 3 / (2 * R) ∧
      0 < 3 / (2 * R) ∧
      (∀ b : ℝ, 3 / R ^ 2 ≤ b → 0 ≤ b + chdH4ScalarCurv R / 4) ∧
      (3 / R ^ 2 + chdH4ScalarCurv R / 4 = 0) ∧
      (∀ p m : ℝ,
        m ^ 2 ≤ chdH4DiracEnergySq p m ∧
        m ^ 2 + 9 / (4 * R ^ 2) ≤ chdH4ScalarEnergySq p m R ∧
        chdH4DiracEnergySq 0 0 = 0 ∧
        chdH4ScalarEnergySq 0 0 R = 9 / (4 * R ^ 2) ∧
        0 < chdH4ScalarEnergySq 0 0 R - chdH4DiracEnergySq 0 0)) ∧
    (∀ k : Fin 4 → ℝ,
      (∑ r : Fin 24, (∑ μ : Fin 4, (Vibe.Base.D4.root24 r μ : ℝ) * k μ) ^ 2) =
        12 * ∑ μ : Fin 4, k μ ^ 2 ∧
      (∑ r : Fin 24, (∑ μ : Fin 4, (Vibe.Base.D4.root24 r μ : ℝ) * k μ) ^ 4) =
        12 * (∑ μ : Fin 4, k μ ^ 2) ^ 2) := by
  refine ⟨fun R hR => ?_, fun k => ⟨Vibe.Base.D4.root24_sum_dot_sq k, Vibe.Base.D4.root24_sum_dot_pow4 k⟩⟩
  have hR2 : 0 < R ^ 2 := sq_pos_of_pos hR
  have hScal : chdH4ScalarCurv R = -12 / R ^ 2 := by
    unfold chdH4ScalarCurv
    ring
  have hLich : chdH4ScalarCurv R / 4 = -3 / R ^ 2 := by
    rw [hScal]
    ring
  have hMcK : chdH4McKeanBottom R = 9 / (4 * R ^ 2) := by
    unfold chdH4McKeanBottom
    ring
  have hMcKPos : 0 < chdH4McKeanBottom R := by
    rw [hMcK]
    positivity
  have hSqrt : Real.sqrt (chdH4McKeanBottom R) = 3 / (2 * R) := by
    rw [hMcK]
    have hEq : 9 / (4 * R ^ 2) = (3 / (2 * R)) ^ 2 := by ring
    rw [hEq, Real.sqrt_sq (by positivity)]
  refine ⟨hScal, hLich, hMcK, hMcKPos, hSqrt, by positivity,
    fun b hb => by rw [hLich, neg_div]; linarith,
    by rw [hLich]; ring,
    fun p m => ?_⟩
  refine ⟨by unfold chdH4DiracEnergySq; nlinarith [sq_nonneg p],
    by unfold chdH4ScalarEnergySq; rw [hMcK]; nlinarith [sq_nonneg p],
    by unfold chdH4DiracEnergySq; norm_num,
    by unfold chdH4ScalarEnergySq; rw [hMcK]; ring,
    by
      unfold chdH4ScalarEnergySq chdH4DiracEnergySq
      rw [hMcK, show (0 : ℝ) ^ 2 + 9 / (4 * R ^ 2) + 0 ^ 2 - (0 ^ 2 + 0 ^ 2) = 9 / (4 * R ^ 2) by ring]
      positivity⟩


/-! ## Section 5: Flat-Limit `κ = a / R_H → 0` Frobenius & Relativistic Dispersion Convergence -/

/-- Flat 4D `D_4` unit-hop kinetic dispersion symbol
    `K_flat(a, k) = (1 / (3 a^2)) ∑_{r : Fin 24} (1 - cos(a (u_r · k)))`
    (`u_r = r / √2`, exact `c = 1` IR limit `|k|^2`). -/
noncomputable def chdFlatD4Kinetic (a : ℝ) (k : Fin 4 → ℝ) : ℝ :=
  (1 / (3 * a ^ 2)) * ∑ r : Fin 24, (1 - Real.cos (a * ∑ μ : Fin 4, chdUnitRoot r μ * k μ))

/-- Curved 4D `D_4` spin-connection squared dispersion symbol with holonomy coupling `c_hol` and
    curvature-renormalized speed `c_eff^2(κ) = cos(κ / 2)`:
    `ω_curv^2(a, κ, m, c_hol, k) = m^2 + cos(κ/2) K_flat(a, k) + c_hol (1 - cos(κ/2))`. -/
noncomputable def chdCurvedDispSq (a κ m c_hol : ℝ) (k : Fin 4 → ℝ) : ℝ :=
  m ^ 2 + Real.cos (κ / 2) * chdFlatD4Kinetic a k + c_hol * (1 - Real.cos (κ / 2))

/-- Additive-curvature squared dispersion symbol with holonomy shift `c_hol (1 - cos(κ/2))`:
    `ω_add^2(a, κ, m, c_hol, k) = m^2 + K_flat(a, k) + c_hol (1 - cos(κ/2))`. -/
noncomputable def chdCurvedAddDispSq (a κ m c_hol : ℝ) (k : Fin 4 → ℝ) : ℝ :=
  m ^ 2 + chdFlatD4Kinetic a k + c_hol * (1 - Real.cos (κ / 2))

private theorem chd_nonneg_of_hasDerivAt_nonneg (g g' : ℝ → ℝ) (hg0 : g 0 = 0)
    (hD : ∀ t : ℝ, HasDerivAt g (g' t) t) (hPos : ∀ t : ℝ, 0 ≤ t → 0 ≤ g' t) :
    ∀ x : ℝ, 0 ≤ x → 0 ≤ g x := by
  intro x hx
  exact image_le_of_deriv_right_le_deriv_boundary
    (f := fun _ : ℝ => (0 : ℝ)) (f' := fun _ : ℝ => (0 : ℝ))
    (B := g) (B' := g') (a := 0) (b := x)
    (fun t _ => (hasDerivAt_const t (0 : ℝ)).continuousAt.continuousWithinAt)
    (fun t _ => (hasDerivAt_const t (0 : ℝ)).hasDerivWithinAt)
    (by rw [hg0])
    (fun t _ => (hD t).continuousAt.continuousWithinAt)
    (fun t _ => (hD t).hasDerivWithinAt)
    (fun t ht => hPos t ht.1)
    ⟨hx, le_rfl⟩

private theorem chd_one_sub_cos_bounds (x : ℝ) :
    0 ≤ x ^ 2 / 2 - (1 - Real.cos x) ∧
    x ^ 2 / 2 - (1 - Real.cos x) ≤ x ^ 4 / 24 := by
  have hCosLe1 : ∀ t : ℝ, Real.cos t ≤ 1 := fun t => by
    have h := Real.sin_sq_add_cos_sq t
    nlinarith [sq_nonneg (Real.sin t)]
  have hg1 : ∀ t : ℝ, 0 ≤ t → 0 ≤ t - Real.sin t :=
    chd_nonneg_of_hasDerivAt_nonneg
      (fun t => t - Real.sin t) (fun t => 1 - Real.cos t) (by simp)
      (fun t => (hasDerivAt_id t).sub (Real.hasDerivAt_sin t))
      (fun t _ => by linarith [hCosLe1 t])
  have hg2 : ∀ t : ℝ, 0 ≤ t → 0 ≤ t ^ 2 / 2 - (1 - Real.cos t) :=
    chd_nonneg_of_hasDerivAt_nonneg
      (fun t => t ^ 2 / 2 - (1 - Real.cos t)) (fun t => t - Real.sin t) (by simp)
      (fun t => by
        have h := ((hasDerivAt_pow 2 t).div_const 2).sub
          ((hasDerivAt_const t (1 : ℝ)).sub (Real.hasDerivAt_cos t))
        refine h.congr_deriv ?_
        simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one]; ring)
      hg1
  have hg3 : ∀ t : ℝ, 0 ≤ t → 0 ≤ Real.sin t - t + t ^ 3 / 6 :=
    chd_nonneg_of_hasDerivAt_nonneg
      (fun t => Real.sin t - t + t ^ 3 / 6) (fun t => t ^ 2 / 2 - (1 - Real.cos t)) (by simp)
      (fun t => by
        have h := ((Real.hasDerivAt_sin t).sub (hasDerivAt_id t)).add
          ((hasDerivAt_pow 3 t).div_const 6)
        refine h.congr_deriv ?_
        simp only [Nat.cast_ofNat, Nat.reduceSub]; ring)
      hg2
  have hg4 : ∀ t : ℝ, 0 ≤ t → 0 ≤ (1 - Real.cos t) - (t ^ 2 / 2 - t ^ 4 / 24) :=
    chd_nonneg_of_hasDerivAt_nonneg
      (fun t => (1 - Real.cos t) - (t ^ 2 / 2 - t ^ 4 / 24))
      (fun t => Real.sin t - t + t ^ 3 / 6) (by simp)
      (fun t => by
        have h := ((hasDerivAt_const t (1 : ℝ)).sub (Real.hasDerivAt_cos t)).sub
          (((hasDerivAt_pow 2 t).div_const 2).sub ((hasDerivAt_pow 4 t).div_const 24))
        refine h.congr_deriv ?_
        simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one]; ring)
      hg3
  by_cases hx : 0 ≤ x
  · exact ⟨hg2 x hx, by linarith [hg4 x hx]⟩
  · have hnx : 0 ≤ -x := by linarith
    have h2 := hg2 (-x) hnx
    have h4 := hg4 (-x) hnx
    rw [Real.cos_neg] at h2 h4
    exact ⟨by linarith, by linarith⟩

private theorem chd_frobSq_spinHolonomy_sub_one (κ : ℝ) :
    Vibe.Base.LA.frobSqC (chdSpinHolonomy κ - 1) = 8 * (1 - Real.cos (κ / 2)) := by
  have hSigInt : chdSigma01 =
      Matrix.of fun i j => Vibe.Base.Q8.gToC (chdMat4MulInt (chdGammaInt 0) (chdGammaInt 1) i j) := by
    unfold chdSigma01 chdGamma
    exact chd_mat4_of_gToC_mul (chdGammaInt 0) (chdGammaInt 1)
  have hMat : ∀ i j : Fin 4,
      (chdSpinHolonomy κ - 1) i j =
        (if i = j then ((Real.cos (κ / 2) - 1 : ℝ) : ℂ) else 0) +
        ((Real.sin (κ / 2) : ℝ) : ℂ) *
          Vibe.Base.Q8.gToC (chdMat4MulInt (chdGammaInt 0) (chdGammaInt 1) i j) := by
    intro i j
    unfold chdSpinHolonomy
    rw [hSigInt]
    simp only [Matrix.sub_apply, Matrix.add_apply, Matrix.smul_apply, Matrix.one_apply,
      Matrix.of_apply, smul_eq_mul]
    by_cases h : i = j
    · subst h
      simp only [↓reduceIte, mul_one, Complex.ofReal_sub, Complex.ofReal_one]
      ring
    · simp only [h, ↓reduceIte, mul_zero, sub_zero, zero_add]
  unfold Vibe.Base.LA.frobSqC
  rw [Fin.sum_univ_four]
  simp_rw [Fin.sum_univ_four, hMat]
  have h00 : chdMat4MulInt (chdGammaInt 0) (chdGammaInt 1) 0 0 = (0, 0) := by decide
  have h01 : chdMat4MulInt (chdGammaInt 0) (chdGammaInt 1) 0 1 = (0, -1) := by decide
  have h02 : chdMat4MulInt (chdGammaInt 0) (chdGammaInt 1) 0 2 = (0, 0) := by decide
  have h03 : chdMat4MulInt (chdGammaInt 0) (chdGammaInt 1) 0 3 = (0, 0) := by decide
  have h10 : chdMat4MulInt (chdGammaInt 0) (chdGammaInt 1) 1 0 = (0, -1) := by decide
  have h11 : chdMat4MulInt (chdGammaInt 0) (chdGammaInt 1) 1 1 = (0, 0) := by decide
  have h12 : chdMat4MulInt (chdGammaInt 0) (chdGammaInt 1) 1 2 = (0, 0) := by decide
  have h13 : chdMat4MulInt (chdGammaInt 0) (chdGammaInt 1) 1 3 = (0, 0) := by decide
  have h20 : chdMat4MulInt (chdGammaInt 0) (chdGammaInt 1) 2 0 = (0, 0) := by decide
  have h21 : chdMat4MulInt (chdGammaInt 0) (chdGammaInt 1) 2 1 = (0, 0) := by decide
  have h22 : chdMat4MulInt (chdGammaInt 0) (chdGammaInt 1) 2 2 = (0, 0) := by decide
  have h23 : chdMat4MulInt (chdGammaInt 0) (chdGammaInt 1) 2 3 = (0, 1) := by decide
  have h30 : chdMat4MulInt (chdGammaInt 0) (chdGammaInt 1) 3 0 = (0, 0) := by decide
  have h31 : chdMat4MulInt (chdGammaInt 0) (chdGammaInt 1) 3 1 = (0, 0) := by decide
  have h32 : chdMat4MulInt (chdGammaInt 0) (chdGammaInt 1) 3 2 = (0, 1) := by decide
  have h33 : chdMat4MulInt (chdGammaInt 0) (chdGammaInt 1) 3 3 = (0, 0) := by decide
  simp only [h00, h01, h02, h03, h10, h11, h12, h13, h20, h21, h22, h23, h30, h31, h32, h33,
    Vibe.Base.Q8.gToC, ↓reduceIte, Fin.isValue]
  simp only [Fin.reduceEq, ↓reduceIte, Int.cast_zero, Int.cast_one, Int.cast_neg, zero_mul,
    one_mul, neg_one_mul, add_zero, zero_add, mul_zero,
    Complex.mul_re, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im, Complex.I_re,
    Complex.I_im, Complex.neg_re, Complex.neg_im, Complex.zero_re, Complex.zero_im]
  have hPyth := Real.sin_sq_add_cos_sq (κ / 2)
  nlinarith

private theorem chd_unitRoot_sum_dot_sq (k : Fin 4 → ℝ) :
    (∑ r : Fin 24, (∑ μ : Fin 4, chdUnitRoot r μ * k μ) ^ 2) =
      6 * ∑ μ : Fin 4, k μ ^ 2 := by
  have hFactor : ∀ r : Fin 24,
      (∑ μ : Fin 4, chdUnitRoot r μ * k μ) ^ 2 =
        Vibe.Base.LA.invSqrt2R ^ 2 * (∑ μ : Fin 4, (Vibe.Base.D4.root24 r μ : ℝ) * k μ) ^ 2 := by
    intro r
    have hIn : (∑ μ : Fin 4, chdUnitRoot r μ * k μ) =
        Vibe.Base.LA.invSqrt2R * ∑ μ : Fin 4, (Vibe.Base.D4.root24 r μ : ℝ) * k μ := by
      unfold chdUnitRoot
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun μ _ => by ring
    rw [hIn, mul_pow]
  simp_rw [hFactor, ← Finset.mul_sum, Vibe.Base.LA.invSqrt2R_sq, Vibe.Base.D4.root24_sum_dot_sq k]
  ring

private theorem chd_unitRoot_sum_dot_pow4 (k : Fin 4 → ℝ) :
    (∑ r : Fin 24, (∑ μ : Fin 4, chdUnitRoot r μ * k μ) ^ 4) =
      3 * (∑ μ : Fin 4, k μ ^ 2) ^ 2 := by
  have hFactor : ∀ r : Fin 24,
      (∑ μ : Fin 4, chdUnitRoot r μ * k μ) ^ 4 =
        Vibe.Base.LA.invSqrt2R ^ 4 * (∑ μ : Fin 4, (Vibe.Base.D4.root24 r μ : ℝ) * k μ) ^ 4 := by
    intro r
    have hIn : (∑ μ : Fin 4, chdUnitRoot r μ * k μ) =
        Vibe.Base.LA.invSqrt2R * ∑ μ : Fin 4, (Vibe.Base.D4.root24 r μ : ℝ) * k μ := by
      unfold chdUnitRoot
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun μ _ => by ring
    rw [hIn, mul_pow]
  simp_rw [hFactor, ← Finset.mul_sum, Vibe.Base.LA.invSqrt2R_pow4,
    Vibe.Base.D4.root24_sum_dot_pow4 k]
  ring

private theorem chd_flatD4Kinetic_bound (a : ℝ) (ha : 0 < a) (k : Fin 4 → ℝ) :
    0 ≤ (∑ μ : Fin 4, k μ ^ 2) - chdFlatD4Kinetic a k ∧
    (∑ μ : Fin 4, k μ ^ 2) - chdFlatD4Kinetic a k ≤
      (1 / 24 : ℝ) * a ^ 2 * (∑ μ : Fin 4, k μ ^ 2) ^ 2 := by
  have ha2Pos : 0 < 3 * a ^ 2 := by positivity
  have hQuad :
      (1 / (3 * a ^ 2)) * ∑ r : Fin 24, (a * ∑ μ : Fin 4, chdUnitRoot r μ * k μ) ^ 2 / 2 =
        ∑ μ : Fin 4, k μ ^ 2 := by
    have hPow : (∑ r : Fin 24, (a * ∑ μ : Fin 4, chdUnitRoot r μ * k μ) ^ 2 / 2) =
        (a ^ 2 / 2) * ∑ r : Fin 24, (∑ μ : Fin 4, chdUnitRoot r μ * k μ) ^ 2 := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun r _ => by ring
    rw [hPow, chd_unitRoot_sum_dot_sq k]
    field_simp [ne_of_gt ha]
    ring
  have hDiff :
      (∑ μ : Fin 4, k μ ^ 2) - chdFlatD4Kinetic a k =
        (1 / (3 * a ^ 2)) * ∑ r : Fin 24,
          ((a * ∑ μ : Fin 4, chdUnitRoot r μ * k μ) ^ 2 / 2 -
            (1 - Real.cos (a * ∑ μ : Fin 4, chdUnitRoot r μ * k μ))) := by
    rw [← hQuad, chdFlatD4Kinetic, ← mul_sub, ← Finset.sum_sub_distrib]
  rw [hDiff]
  constructor
  · exact mul_nonneg (by positivity)
      (Finset.sum_nonneg fun r _ => (chd_one_sub_cos_bounds _).1)
  · have hSumLe :
        (∑ r : Fin 24,
          ((a * ∑ μ : Fin 4, chdUnitRoot r μ * k μ) ^ 2 / 2 -
            (1 - Real.cos (a * ∑ μ : Fin 4, chdUnitRoot r μ * k μ)))) ≤
        ∑ r : Fin 24, (a * ∑ μ : Fin 4, chdUnitRoot r μ * k μ) ^ 4 / 24 :=
      Finset.sum_le_sum fun r _ => (chd_one_sub_cos_bounds _).2
    have hQuart :
        (1 / (3 * a ^ 2)) * (∑ r : Fin 24, (a * ∑ μ : Fin 4, chdUnitRoot r μ * k μ) ^ 4 / 24) =
          (1 / 24 : ℝ) * a ^ 2 * (∑ μ : Fin 4, k μ ^ 2) ^ 2 := by
      have hPow4 : (∑ r : Fin 24, (a * ∑ μ : Fin 4, chdUnitRoot r μ * k μ) ^ 4 / 24) =
          (a ^ 4 / 24) * ∑ r : Fin 24, (∑ μ : Fin 4, chdUnitRoot r μ * k μ) ^ 4 := by
        rw [Finset.mul_sum]
        refine Finset.sum_congr rfl fun r _ => by ring
      rw [hPow4, chd_unitRoot_sum_dot_pow4 k]
      field_simp [ne_of_gt ha]
    calc (1 / (3 * a ^ 2)) *
          (∑ r : Fin 24,
            ((a * ∑ μ : Fin 4, chdUnitRoot r μ * k μ) ^ 2 / 2 -
              (1 - Real.cos (a * ∑ μ : Fin 4, chdUnitRoot r μ * k μ))))
        ≤ (1 / (3 * a ^ 2)) *
          (∑ r : Fin 24, (a * ∑ μ : Fin 4, chdUnitRoot r μ * k μ) ^ 4 / 24) :=
            mul_le_mul_of_nonneg_left hSumLe (by positivity)
      _ = (1 / 24 : ℝ) * a ^ 2 * (∑ μ : Fin 4, k μ ^ 2) ^ 2 := hQuart

/-- Headline Theorem 5 (Exact Flat-Limit `κ = a / R_H → 0` Frobenius Convergence & Relativistic
    Dirac Dispersion Bound):
    1. Exact Frobenius-norm-squared identity and quadratic bound for EVERY `κ : ℝ`:
       `‖W_spin(κ) - I_4‖_F^2 = 8 (1 - cos(κ/2)) ≤ κ^2` (and `0 ≤ 1 - cos(κ/2) ≤ κ^2 / 8`).
    2. Exact flat `D_4` isotropic dispersion envelope for EVERY `a > 0` and `k : Fin 4 → ℝ`:
       `|K_flat(a, k) - |k|^2| ≤ (1/24) a^2 |k|^4` (exact `c = 1` Lorentz recovery at `O(a^2 k^4)`).
    3. Exact curved-to-flat relativistic dispersion bounds proving `O(κ^2) + O(a^2 |k|^4)` recovery:
       - At `κ = 0`: `ω_curv^2(a, 0, m, c_hol, k) = m^2 + K_flat(a, k)` identically.
       - Multiplicative curvature-dressed walk:
         `|ω_curv^2(a, κ, m, c_hol, k) - (m^2 + |k|^2)| ≤ ((|c_hol| + |k|^2)/8) κ^2 + (1/24) a^2 |k|^4`.
       - Additive holonomy-shifted walk (momentum-independent `C_1 = |c_hol|/8`, `C_2 = 1/24`):
         `|ω_add^2(a, κ, m, c_hol, k) - (m^2 + |k|^2)| ≤ (|c_hol|/8) κ^2 + (1/24) a^2 |k|^4`. -/
theorem thm_chd_flat_limit_dirac_convergence_rate :
    (∀ κ : ℝ,
      Vibe.Base.LA.frobSqC (chdSpinHolonomy κ - 1) = 8 * (1 - Real.cos (κ / 2)) ∧
      Vibe.Base.LA.frobSqC (chdSpinHolonomy κ - 1) ≤ κ ^ 2 ∧
      0 ≤ 1 - Real.cos (κ / 2) ∧
      1 - Real.cos (κ / 2) ≤ κ ^ 2 / 8) ∧
    (∀ (a : ℝ) (k : Fin 4 → ℝ), 0 < a →
      |chdFlatD4Kinetic a k - ∑ μ : Fin 4, k μ ^ 2| ≤
        (1 / 24 : ℝ) * a ^ 2 * (∑ μ : Fin 4, k μ ^ 2) ^ 2) ∧
    (∀ (a κ m c_hol : ℝ) (k : Fin 4 → ℝ), 0 < a →
      chdCurvedDispSq a 0 m c_hol k = m ^ 2 + chdFlatD4Kinetic a k ∧
      |chdCurvedDispSq a κ m c_hol k - (m ^ 2 + ∑ μ : Fin 4, k μ ^ 2)| ≤
        ((|c_hol| + ∑ μ : Fin 4, k μ ^ 2) / 8) * κ ^ 2 +
          (1 / 24 : ℝ) * a ^ 2 * (∑ μ : Fin 4, k μ ^ 2) ^ 2 ∧
      |chdCurvedAddDispSq a κ m c_hol k - (m ^ 2 + ∑ μ : Fin 4, k μ ^ 2)| ≤
        (|c_hol| / 8) * κ ^ 2 +
          (1 / 24 : ℝ) * a ^ 2 * (∑ μ : Fin 4, k μ ^ 2) ^ 2) := by
  have h1mCos : ∀ κ : ℝ, 0 ≤ 1 - Real.cos (κ / 2) ∧ 1 - Real.cos (κ / 2) ≤ κ ^ 2 / 8 := by
    intro κ
    have hCosLe1 : Real.cos (κ / 2) ≤ 1 := by
      have h := Real.sin_sq_add_cos_sq (κ / 2)
      nlinarith [sq_nonneg (Real.sin (κ / 2))]
    have hB := (chd_one_sub_cos_bounds (κ / 2)).1
    exact ⟨by linarith, by linarith⟩
  have hFlatAbs : ∀ (a : ℝ) (k : Fin 4 → ℝ), 0 < a →
      |chdFlatD4Kinetic a k - ∑ μ : Fin 4, k μ ^ 2| ≤
        (1 / 24 : ℝ) * a ^ 2 * (∑ μ : Fin 4, k μ ^ 2) ^ 2 := by
    intro a k ha
    obtain ⟨hLo, hHi⟩ := chd_flatD4Kinetic_bound a ha k
    rw [abs_le]
    exact ⟨by linarith, by linarith⟩
  refine ⟨fun κ => ?_, hFlatAbs, fun a κ m c_hol k ha => ?_⟩
  · have hEq := chd_frobSq_spinHolonomy_sub_one κ
    obtain ⟨hLo, hHi⟩ := h1mCos κ
    exact ⟨hEq, by rw [hEq]; linarith, hLo, hHi⟩
  · set k2 : ℝ := ∑ μ : Fin 4, k μ ^ 2
    have hk2 : 0 ≤ k2 := Finset.sum_nonneg fun μ _ => sq_nonneg (k μ)
    obtain ⟨h1Lo, h1Hi⟩ := h1mCos κ
    have hFlat := hFlatAbs a k ha
    have hCosAbs : |Real.cos (κ / 2)| ≤ 1 := Real.abs_cos_le_one (κ / 2)
    refine ⟨by unfold chdCurvedDispSq; simp, ?_, ?_⟩
    · have hSplit :
          chdCurvedDispSq a κ m c_hol k - (m ^ 2 + k2) =
            Real.cos (κ / 2) * (chdFlatD4Kinetic a k - k2) +
              (c_hol - k2) * (1 - Real.cos (κ / 2)) := by
        unfold chdCurvedDispSq
        ring
      rw [hSplit]
      have hT1 : |Real.cos (κ / 2) * (chdFlatD4Kinetic a k - k2)| ≤
          (1 / 24 : ℝ) * a ^ 2 * k2 ^ 2 := by
        rw [abs_mul]
        calc |Real.cos (κ / 2)| * |chdFlatD4Kinetic a k - k2|
            ≤ 1 * |chdFlatD4Kinetic a k - k2| :=
              mul_le_mul_of_nonneg_right hCosAbs (abs_nonneg _)
          _ = |chdFlatD4Kinetic a k - k2| := one_mul _
          _ ≤ (1 / 24 : ℝ) * a ^ 2 * k2 ^ 2 := hFlat
      have hT2 : |(c_hol - k2) * (1 - Real.cos (κ / 2))| ≤
          ((|c_hol| + k2) / 8) * κ ^ 2 := by
        rw [abs_mul, abs_of_nonneg h1Lo]
        have hSub : |c_hol - k2| ≤ |c_hol| + k2 := by
          calc |c_hol - k2| ≤ |c_hol| + |k2| := abs_sub c_hol k2
            _ = |c_hol| + k2 := by rw [abs_of_nonneg hk2]
        have hMul1 : |c_hol - k2| * (1 - Real.cos (κ / 2)) ≤
            (|c_hol| + k2) * (1 - Real.cos (κ / 2)) :=
          mul_le_mul_of_nonneg_right hSub h1Lo
        have hMul2 : (|c_hol| + k2) * (1 - Real.cos (κ / 2)) ≤
            (|c_hol| + k2) * (κ ^ 2 / 8) :=
          mul_le_mul_of_nonneg_left h1Hi (add_nonneg (abs_nonneg c_hol) hk2)
        linarith
      calc |Real.cos (κ / 2) * (chdFlatD4Kinetic a k - k2) +
              (c_hol - k2) * (1 - Real.cos (κ / 2))|
          ≤ |Real.cos (κ / 2) * (chdFlatD4Kinetic a k - k2)| +
            |(c_hol - k2) * (1 - Real.cos (κ / 2))| := abs_add_le _ _
        _ ≤ (1 / 24 : ℝ) * a ^ 2 * k2 ^ 2 + ((|c_hol| + k2) / 8) * κ ^ 2 := add_le_add hT1 hT2
        _ = ((|c_hol| + k2) / 8) * κ ^ 2 + (1 / 24 : ℝ) * a ^ 2 * k2 ^ 2 := by ring
    · have hSplit :
          chdCurvedAddDispSq a κ m c_hol k - (m ^ 2 + k2) =
            (chdFlatD4Kinetic a k - k2) + c_hol * (1 - Real.cos (κ / 2)) := by
        unfold chdCurvedAddDispSq
        ring
      rw [hSplit]
      have hT2 : |c_hol * (1 - Real.cos (κ / 2))| ≤ (|c_hol| / 8) * κ ^ 2 := by
        rw [abs_mul, abs_of_nonneg h1Lo]
        have hMul := mul_le_mul_of_nonneg_left h1Hi (abs_nonneg c_hol)
        linarith
      calc |(chdFlatD4Kinetic a k - k2) + c_hol * (1 - Real.cos (κ / 2))|
          ≤ |chdFlatD4Kinetic a k - k2| + |c_hol * (1 - Real.cos (κ / 2))| := abs_add_le _ _
        _ ≤ (1 / 24 : ℝ) * a ^ 2 * k2 ^ 2 + (|c_hol| / 8) * κ ^ 2 := add_le_add hFlat hT2
        _ = (|c_hol| / 8) * κ ^ 2 + (1 / 24 : ℝ) * a ^ 2 * k2 ^ 2 := by ring


/-! ## Section 6: Tier-C Bare `{3,4,3,4}` Curvature-Scale & Boundary-Dominance Boundary -/

/-- Exact bare single-cell `{3,4,3,4}` hyperbolic hop distance
    `η_0 = arccosh(3) = log(3 + 2 √2) ≈ 1.762747`. -/
noncomputable def chdBareEta0 : ℝ :=
  Real.log (3 + 2 * Real.sqrt 2)

private theorem chd_three_add_two_sqrt2_pos : 0 < 3 + 2 * Real.sqrt 2 := by
  have hS : 0 < Real.sqrt 2 := Real.sqrt_pos.mpr (by norm_num)
  linarith

private theorem chd_three_add_two_sqrt2_gt_582 : (582 / 100 : ℝ) < 3 + 2 * Real.sqrt 2 := by
  have hSq : (282 / 100 : ℝ) ^ 2 < (2 * Real.sqrt 2) ^ 2 := by
    have hS : (2 * Real.sqrt 2) ^ 2 = 8 := by
      rw [mul_pow, Real.sq_sqrt (by norm_num)]
      norm_num
    rw [hS]
    norm_num
  have hLt : (282 / 100 : ℝ) < 2 * Real.sqrt 2 := by
    nlinarith [Real.sqrt_nonneg 2]
  linarith

private theorem chd_exp_17_div_10_lt : Real.exp (17 / 10 : ℝ) < 3 + 2 * Real.sqrt 2 := by
  have hStep : Real.exp (17 / 320 : ℝ) ≤ 320 / 303 := by
    have h1 : (1 - 17 / 320 : ℝ) ≤ Real.exp (-(17 / 320 : ℝ)) := by
      have hAdd := Real.add_one_le_exp (-(17 / 320 : ℝ))
      linarith
    have hPos : (0 : ℝ) < 1 - 17 / 320 := by norm_num
    have hExpPos : 0 < Real.exp (17 / 320 : ℝ) := Real.exp_pos _
    rw [Real.exp_neg] at h1
    have hMul : (1 - 17 / 320 : ℝ) * Real.exp (17 / 320 : ℝ) ≤ 1 := by
      have h := mul_le_mul_of_nonneg_right h1 (le_of_lt hExpPos)
      rwa [inv_mul_cancel₀ (ne_of_gt hExpPos)] at h
    linarith
  have hPow : Real.exp (17 / 10 : ℝ) ≤ (320 / 303 : ℝ) ^ 32 := by
    have hEq : (17 / 10 : ℝ) = ((32 : ℕ) : ℝ) * (17 / 320 : ℝ) := by norm_num
    rw [hEq, Real.exp_nat_mul]
    exact pow_le_pow_left₀ (le_of_lt (Real.exp_pos _)) hStep 32
  have hNum : (320 / 303 : ℝ) ^ 32 < 582 / 100 := by norm_num
  linarith [chd_three_add_two_sqrt2_gt_582]

/-- Headline Theorem 6 (Tier-C Bare Curvature-Scale Hierarchy & Finite-Ball Boundary Dominance):
    1. Exact `{3,4,3,4}` single-hop hyperbolic distance `η_0 = log(3 + 2 √2)` satisfies
       `cosh η_0 = 3`, `sinh η_0 = 2 √2`, and the strict lower bound `η_0 > 17 / 10 > 1`.
    2. For every positive lattice spacing `a > 0`, the bare single-cell curvature radius
       `R_H = a / η_0` satisfies `R_H < (10 / 17) a < a` (strictly sub-lattice curvature radius),
       proving that flat-space relativistic Dirac recovery (`κ = a / R_H ≪ 1`) strictly requires a
       macroscopic curvature hierarchy `R_H / a ≫ 1` beyond the bare single-cell `{3,4,3,4}` scale.
    3. Exact finite-ball boundary dominance on `{3,4,3,4}` shells `[1, 24, 456]` (`|B_2| = 481`,
       `|B_3| = 8857`, `456 / 481 > 17 / 18`, `8376 / 8857 > 17 / 18`, and
       `|∂B_r| / |B_r| > 17 / 18` for all `r ≥ 1`, bridged to `Vibe.CurvedHoneycombBridge`). -/
theorem thm_chd_tier_c_bare_curvature_scale_boundary :
    (Real.cosh chdBareEta0 = 3 ∧
      Real.sinh chdBareEta0 = 2 * Real.sqrt 2 ∧
      (17 / 10 : ℝ) < chdBareEta0 ∧
      (1 : ℝ) < chdBareEta0) ∧
    (∀ a : ℝ, 0 < a →
      a / chdBareEta0 < (10 / 17 : ℝ) * a ∧
      a / chdBareEta0 < a) ∧
    (Vibe.ballShell 0 = 1 ∧
      Vibe.ballShell 1 = 24 ∧
      Vibe.ballShell 2 = 456 ∧
      Vibe.CurvedHoneycombBridge.chBallCap 2 = 481 ∧
      Vibe.CurvedHoneycombBridge.chBallCap 3 = 8857 ∧
      ((Vibe.ballShell 2 : ℚ) / (Vibe.CurvedHoneycombBridge.chBallCap 2 : ℚ) > 17 / 18) ∧
      ((Vibe.ballShell 3 : ℚ) / (Vibe.CurvedHoneycombBridge.chBallCap 3 : ℚ) > 17 / 18) ∧
      (∀ r : Nat, r ≥ 1 →
        (Vibe.ballShell r : ℚ) / (Vibe.CurvedHoneycombBridge.chBallCap r : ℚ) > 17 / 18)) := by
  have hPos := chd_three_add_two_sqrt2_pos
  have hExp : Real.exp chdBareEta0 = 3 + 2 * Real.sqrt 2 := Real.exp_log hPos
  have hInv : (3 + 2 * Real.sqrt 2)⁻¹ = 3 - 2 * Real.sqrt 2 := by
    have hProd : (3 + 2 * Real.sqrt 2) * (3 - 2 * Real.sqrt 2) = 1 := by
      have hSq : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
      nlinarith
    exact inv_eq_of_mul_eq_one_right hProd
  have hExpNeg : Real.exp (-chdBareEta0) = 3 - 2 * Real.sqrt 2 := by
    rw [Real.exp_neg, hExp, hInv]
  have hCosh : Real.cosh chdBareEta0 = 3 := by
    rw [Real.cosh_eq, hExp, hExpNeg]
    ring
  have hSinh : Real.sinh chdBareEta0 = 2 * Real.sqrt 2 := by
    rw [Real.sinh_eq, hExp, hExpNeg]
    ring
  have hGt17 : (17 / 10 : ℝ) < chdBareEta0 := by
    unfold chdBareEta0
    rw [Real.lt_log_iff_exp_lt hPos]
    exact chd_exp_17_div_10_lt
  have hGt1 : (1 : ℝ) < chdBareEta0 := by linarith
  have hBridge1 := Vibe.CurvedHoneycombBridge.thm_ch_curved_honeycomb_shells_and_o41_norm
  have hBridge3 := Vibe.CurvedHoneycombBridge.thm_ch_hyperbolic_boundary_dominance_and_escape
  refine ⟨⟨hCosh, hSinh, hGt17, hGt1⟩, fun a ha => ?_,
    ⟨hBridge1.1.1, hBridge1.1.2.1, hBridge1.1.2.2.1,
      hBridge1.2.1.2.2.1, hBridge1.2.1.2.2.2,
      hBridge3.1, hBridge3.2.1, hBridge3.2.2.1⟩⟩
  have hEtaPos : 0 < chdBareEta0 := by linarith
  constructor
  · rw [div_lt_iff₀ hEtaPos]
    nlinarith
  · rw [div_lt_iff₀ hEtaPos]
    nlinarith

end CurvedHoneycombDiracWalk

end Vibe
