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

Scope: Exact Clifford(4) and Spin(4,1) Z[sqrt(2)] boosts, curved spin-connection quantum walk unitarity, C_4 holonomy curvature, Lichnerowicz Dirac vs scalar dichotomy, and flat-limit convergence rates.
Does not prove: Continuum Einstein-Dirac field equations or dynamical emergence of macroscopic low-curvature spacetime from bare single-cell curvature.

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
     Constructs exact `4 x 4` Hermitian Dirac velocity matrices `α_0..α_3` (`{α_μ, α_ν} = 2 δ_{μν} I_4`)
     and chirality-mixing Dirac mass matrix `β = γ_0` (`β^2 = I_4`, `{β, α_μ} = 0`, `{β, γ_5} = 0`),
     and formalizes the genuine 4-component split-step curved Dirac quantum walk
     `W(A, Ω, m) = T(A, Ω) * exp(-i m β) * T(A, Ω)` on `V x Fin 4` coupling local velocity projectors
     `P_±(A x) = (I_4 ± A x) / 2` directly to unitary `Spin(4)` edge connections `Ω`: proves exact
     global unitarity `Wᴴ * W = 1` and `W * Wᴴ = 1`, exact local `Spin(4)` frame-gauge covariance
     `W(A^g, Ω^g, m) = G * W(A, Ω, m) * Gᴴ` (for every local `Spin(4)` rotation commuting with `β`),
     exact `L <-> R` chirality mixing `‖P_R exp(-i m β) P_L‖_F^2 = 2 sin(m)^2` (`= 0` at `m = 0`,
     nonzero whenever `sin m ≠ 0`), plus an explicit negative control on `V = Fin 3` proving that
     the untwisted flat connection `Ω = I_4` fails local `Spin(4)` frame covariance.
  3. **`Vibe.CurvedHoneycombDiracWalk.thm_chd_curved_c4_spin_holonomy_curvature`**:
     For the `Spin(4)` curvature holonomy `W_spin(θ) = cos(θ/2) I_4 + sin(θ/2) γ_0 γ_1` around a
     curved `{3,4,3,4}` `C_4` plaquette, proves unitarity `W_spin(θ)ᴴ * W_spin(θ) = I_4`, exact
     one-parameter subgroup composition, exact curvature trace defect
     `1 - (Tr(W_spin θ)).re / 4 = 1 - cos(θ/2) > 0` for all `0 < θ < 2π` (and at `θ = π/2`),
     exact spinor double-cover sign flip `W_spin(2π) = -I_4 ≠ I_4`, and exact flat `D_4`
     zero-defect control `W_spin(0) = I_4`.
  4. **`Vibe.CurvedHoneycombDiracWalk.thm_chd_lichnerowicz_dirac_vs_scalar_h4_dichotomy`**:
     Proves the exact operator-level Bochner-Weitzenbock / Lichnerowicz identity
     `D^2 = ∑_μ ∇_μᴴ ∇_μ - (1/2) ∑_{μ,ν} Γ_μ Γ_ν [∇_μ, ∇_ν]` for any metric-compatible `Cl(4)`
     spinor frame (`[∇_μ, Γ_ν] = 0`, `∇_μᴴ = -∇_μ`), evaluates the exact `4 x 4` spinor curvature
     contraction `-(1/2) ∑_{μ,ν} γ_μ γ_ν F_{μν}(K) = 3 K I_4` (equaling `-(3/R^2) I_4` in constant
     negative curvature `K = -1/R^2` and `0` in flat space) plus an explicit `C_4` plaquette
     curvature witness, paired with the continuum `H^4` algebraic counterparts (McKean scalar
     Laplacian bottom `λ_0(H^4) = 9/(4 R^2)` vs `R_scal/4 = -3/R^2`) and exact `D_4` 2nd/4th-moment
     `SO(4)` isotropy from `Vibe.Base.D4`.
  5. **`Vibe.CurvedHoneycombDiracWalk.thm_chd_flat_limit_dirac_convergence_rate`**:
     Derives the `O(a^2)` and `O(κ^2)` relativistic Dirac dispersion convergence directly from the
     actual `4 x 4` curved `Spin(4)`-dressed `D_4` Dirac operator symbol `H_curv(a, κ, m, k)` with
     chirality-mixing mass `m β` (`{β, α_μ} = 0`), proving `H_curv(a, 0, m, k) = H_flat(a, m, k)`,
     `H_curv^2 = E_curv^2 • I_4`, `|E_flat^2 - (m^2 + |k|^2)| ≤ (2/3) a^2 |k|^4`, and
     `|E_curv^2 - (m^2 + |k|^2)| ≤ (1/2) κ^2 |k|^2 + (2/3) a^2 |k|^4`, alongside the exact
     Frobenius holonomy bound `‖W_spin(κ) - I_4‖_F^2 = 8 (1 - cos(κ/2)) ≤ κ^2` and `D_4` kinetic
     envelope.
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


/-! ## Section 2: Dirac `(α_μ, β)` Algebra, Curved Split-Step Dirac Walk Unitarity & `Spin(4)` Gauge Covariance -/

/-- Exact Gaussian-integer `4 x 4` Hermitian Dirac velocity matrices `α_0..α_3`:
    `α_0 = -i γ_0 γ_5`, `α_j = i γ_0 γ_j` (`j = 1, 2, 3`). -/
def chdAlphaInt (μ : Fin 4) (i j : Fin 4) : ℤ × ℤ :=
  match μ.val with
  | 0 => Vibe.Base.Q8.gScale (-1) (Vibe.Base.Q8.gMulI (chdMat4MulInt (chdGammaInt 0) chdGamma5Int i j))
  | 1 => Vibe.Base.Q8.gMulI (chdMat4MulInt (chdGammaInt 0) (chdGammaInt 1) i j)
  | 2 => Vibe.Base.Q8.gMulI (chdMat4MulInt (chdGammaInt 0) (chdGammaInt 2) i j)
  | _ => Vibe.Base.Q8.gMulI (chdMat4MulInt (chdGammaInt 0) (chdGammaInt 3) i j)

/-- Exact Gaussian-integer chirality-mixing Dirac mass matrix `β = γ_0`. -/
def chdBetaInt (i j : Fin 4) : ℤ × ℤ :=
  chdGammaInt 0 i j

/-- Exact `4 x 4` complex Hermitian Dirac velocity matrices `α_0..α_3`
    (`{α_μ, α_ν} = 2 δ_{μν} I_4`, `α_μᴴ = α_μ`, `{β, α_μ} = 0`). -/
noncomputable def chdAlpha (μ : Fin 4) : Matrix (Fin 4) (Fin 4) ℂ :=
  Matrix.of fun i j => Vibe.Base.Q8.gToC (chdAlphaInt μ i j)

/-- Exact `4 x 4` complex Hermitian chirality-mixing Dirac mass matrix `β = γ_0`
    (`βᴴ = β`, `β^2 = I_4`, `{β, α_μ} = 0`, `{β, γ_5} = 0`). -/
noncomputable def chdBeta : Matrix (Fin 4) (Fin 4) ℂ :=
  chdGamma 0

/-- Dirac velocity slash contraction `v · α = ∑_{μ=0}^3 v_μ α_μ`. -/
noncomputable def chdAlphaSlash (v : Fin 4 → ℝ) : Matrix (Fin 4) (Fin 4) ℂ :=
  ∑ μ : Fin 4, (v μ : ℂ) • chdAlpha μ

/-- Genuine chirality-mixing unitary Dirac mass operator
    `M_Dirac(m) = exp(-i m β) = cos(m) I_4 - i sin(m) β`. -/
noncomputable def chdDiracMassCoin (m : ℝ) : Matrix (Fin 4) (Fin 4) ℂ :=
  ((Real.cos m : ℝ) : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) -
    (Complex.I * ((Real.sin m : ℝ) : ℂ)) • chdBeta

/-- Spinor state space `V x Fin 4` for the genuine 4-component curved split-step Dirac walk. -/
abbrev ChdDiracState (V : Type) := V × Fin 4

private noncomputable def chdDiracShiftPlus {V : Type} [DecidableEq V]
    (nbrPlus : V → V) (A Ω_p : V → Matrix (Fin 4) (Fin 4) ℂ) :
    Matrix (ChdDiracState V) (ChdDiracState V) ℂ :=
  Matrix.of fun p q =>
    if p.1 = nbrPlus q.1 then (Vibe.Base.LA.invProjPlus (A p.1) * Ω_p q.1) p.2 q.2 else 0

private noncomputable def chdDiracShiftMinus {V : Type} [DecidableEq V]
    (nbrMinus : V → V) (A Ω_m : V → Matrix (Fin 4) (Fin 4) ℂ) :
    Matrix (ChdDiracState V) (ChdDiracState V) ℂ :=
  Matrix.of fun p q =>
    if p.1 = nbrMinus q.1 then (Vibe.Base.LA.invProjMinus (A p.1) * Ω_m q.1) p.2 q.2 else 0

/-- Curved parallel-transported directional Dirac shift `T_±(A, Ω)` on `V x Fin 4` coupling local
    velocity projectors `P_±(A x) = (I_4 ± A x) / 2` to unitary `Spin(4)` edge connections. -/
noncomputable def chdDiracShiftOp {V : Type} [DecidableEq V]
    (nbrPlus nbrMinus : V → V)
    (A : V → Matrix (Fin 4) (Fin 4) ℂ)
    (Ω_p Ω_m : V → Matrix (Fin 4) (Fin 4) ℂ) :
    Matrix (ChdDiracState V) (ChdDiracState V) ℂ :=
  chdDiracShiftPlus nbrPlus A Ω_p + chdDiracShiftMinus nbrMinus A Ω_m

/-- Site-local `4 x 4` Dirac mass / frame operator `⊕_x M(x)` lifted diagonally to `V x Fin 4`. -/
def chdDiracMassOp {V : Type} [DecidableEq V]
    (M : V → Matrix (Fin 4) (Fin 4) ℂ) :
    Matrix (ChdDiracState V) (ChdDiracState V) ℂ :=
  Matrix.of fun p q => if p.1 = q.1 then M p.1 p.2 q.2 else 0

/-- Symmetric Strang split-step curved Dirac walk `W(A, Ω, M) = T(A, Ω) * M * T(A, Ω)`. -/
noncomputable def chdCurvedDiracWalkOp {V : Type} [Fintype V] [DecidableEq V]
    (nbrPlus nbrMinus : V → V)
    (A : V → Matrix (Fin 4) (Fin 4) ℂ)
    (Ω_p Ω_m : V → Matrix (Fin 4) (Fin 4) ℂ)
    (M : V → Matrix (Fin 4) (Fin 4) ℂ) :
    Matrix (ChdDiracState V) (ChdDiracState V) ℂ :=
  chdDiracShiftOp nbrPlus nbrMinus A Ω_p Ω_m *
    chdDiracMassOp M *
    chdDiracShiftOp nbrPlus nbrMinus A Ω_p Ω_m

/-- Local vertex spinor gauge operator `G_dirac = ⊕_x g(x)` on `V x Fin 4`. -/
def chdDiracGaugeOp {V : Type} [DecidableEq V]
    (g : V → Matrix (Fin 4) (Fin 4) ℂ) :
    Matrix (ChdDiracState V) (ChdDiracState V) ℂ :=
  chdDiracMassOp g

/-- Local `Spin(4)` gauge transform of a directed edge connection:
    `Ω^g(x) = g(step x) * Ω(x) * g(x)ᴴ`. -/
def chdGaugeTransEdge {V : Type} (step : V → V)
    (g : V → Matrix (Fin 4) (Fin 4) ℂ)
    (Ω : V → Matrix (Fin 4) (Fin 4) ℂ) :
    V → Matrix (Fin 4) (Fin 4) ℂ :=
  fun x => g (step x) * Ω x * (g x)ᴴ

/-- Local `Spin(4)` frame rotation of a site-local `4 x 4` operator:
    `A^g(x) = g(x) * A(x) * g(x)ᴴ`. -/
def chdGaugeTransLocal {V : Type}
    (g : V → Matrix (Fin 4) (Fin 4) ℂ)
    (A : V → Matrix (Fin 4) (Fin 4) ℂ) :
    V → Matrix (Fin 4) (Fin 4) ℂ :=
  fun x => g x * A x * (g x)ᴴ

private theorem chd_alphaInt_herm :
    ∀ (μ i j : Fin 4), Vibe.Base.Q8.gConj (chdAlphaInt μ j i) = chdAlphaInt μ i j := by
  decide

private theorem chd_alphaInt_anticomm :
    ∀ (μ ν i j : Fin 4),
      Vibe.Base.Q8.gAdd (chdMat4MulInt (chdAlphaInt μ) (chdAlphaInt ν) i j)
        (chdMat4MulInt (chdAlphaInt ν) (chdAlphaInt μ) i j) =
      if μ = ν then Vibe.Base.Q8.gScale 2 (chdId4Int i j) else (0, 0) := by
  decide

private theorem chd_alphaInt_sq :
    ∀ (μ i j : Fin 4),
      chdMat4MulInt (chdAlphaInt μ) (chdAlphaInt μ) i j = chdId4Int i j := by
  decide

private theorem chd_betaInt_sq :
    ∀ (i j : Fin 4), chdMat4MulInt chdBetaInt chdBetaInt i j = chdId4Int i j := by
  decide

private theorem chd_betaInt_anticomm_alpha :
    ∀ (μ i j : Fin 4),
      Vibe.Base.Q8.gAdd (chdMat4MulInt chdBetaInt (chdAlphaInt μ) i j)
        (chdMat4MulInt (chdAlphaInt μ) chdBetaInt i j) = (0, 0) := by
  decide

private theorem chd_alpha_herm (μ : Fin 4) : (chdAlpha μ)ᴴ = chdAlpha μ := by
  ext i j
  simp only [Matrix.conjTranspose_apply, chdAlpha, Matrix.of_apply]
  rw [← Vibe.Base.Q8.gToC_conj, chd_alphaInt_herm]

private theorem chd_alpha_anticomm (μ ν : Fin 4) :
    chdAlpha μ * chdAlpha ν + chdAlpha ν * chdAlpha μ =
      ((2 * Vibe.Base.D4.deltaR μ ν : ℝ) : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
  unfold chdAlpha
  rw [chd_mat4_of_gToC_mul, chd_mat4_of_gToC_mul]
  ext i j
  simp only [Matrix.add_apply, Matrix.of_apply, Matrix.smul_apply, smul_eq_mul]
  rw [← Vibe.Base.Q8.gToC_add, chd_alphaInt_anticomm]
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

private theorem chd_alpha_sq (μ : Fin 4) : chdAlpha μ * chdAlpha μ = 1 := by
  unfold chdAlpha
  rw [chd_mat4_of_gToC_mul, ← chd_id4Int_to_one]
  ext i j
  simp only [Matrix.of_apply, chd_alphaInt_sq]

private theorem chd_beta_herm : chdBetaᴴ = chdBeta :=
  chd_gamma_herm 0

private theorem chd_beta_sq : chdBeta * chdBeta = 1 := by
  unfold chdBeta chdGamma
  rw [chd_mat4_of_gToC_mul, ← chd_id4Int_to_one]
  ext i j
  simp only [Matrix.of_apply]
  exact congrArg Vibe.Base.Q8.gToC (chd_betaInt_sq i j)

private theorem chd_beta_anticomm_alpha (μ : Fin 4) :
    chdBeta * chdAlpha μ + chdAlpha μ * chdBeta = 0 := by
  unfold chdBeta chdGamma chdAlpha
  rw [chd_mat4_of_gToC_mul, chd_mat4_of_gToC_mul]
  ext i j
  simp only [Matrix.add_apply, Matrix.of_apply, Matrix.zero_apply]
  rw [← Vibe.Base.Q8.gToC_add]
  have h0 : Vibe.Base.Q8.gAdd (chdMat4MulInt (chdGammaInt 0) (chdAlphaInt μ) i j)
      (chdMat4MulInt (chdAlphaInt μ) (chdGammaInt 0) i j) = (0, 0) :=
    chd_betaInt_anticomm_alpha μ i j
  rw [h0]
  simp [Vibe.Base.Q8.gToC]

private theorem chd_beta_anticomm_gamma5 :
    chdBeta * chdGamma5 + chdGamma5 * chdBeta = 0 := by
  unfold chdBeta
  rw [add_comm]
  exact chd_gamma5_anticomm 0

private theorem chd_alphaSlash_herm (v : Fin 4 → ℝ) : (chdAlphaSlash v)ᴴ = chdAlphaSlash v := by
  unfold chdAlphaSlash
  rw [Matrix.conjTranspose_sum]
  refine Finset.sum_congr rfl fun μ _ => ?_
  rw [Matrix.conjTranspose_smul, chd_alpha_herm, Complex.star_def, Complex.conj_ofReal]

private theorem chd_alphaSlash_anticomm (u v : Fin 4 → ℝ) :
    chdAlphaSlash u * chdAlphaSlash v + chdAlphaSlash v * chdAlphaSlash u =
      ((2 * ∑ μ : Fin 4, u μ * v μ : ℝ) : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
  unfold chdAlphaSlash
  rw [Matrix.sum_mul, Matrix.sum_mul, ← Finset.sum_add_distrib]
  have hInner : ∀ μ : Fin 4,
      ((u μ : ℂ) • chdAlpha μ) * (∑ ν : Fin 4, (v ν : ℂ) • chdAlpha ν) +
      ((v μ : ℂ) • chdAlpha μ) * (∑ ν : Fin 4, (u ν : ℂ) • chdAlpha ν) =
      ∑ ν : Fin 4, ((u μ * v ν : ℝ) : ℂ) • (chdAlpha μ * chdAlpha ν) +
      ∑ ν : Fin 4, ((v μ * u ν : ℝ) : ℂ) • (chdAlpha μ * chdAlpha ν) := by
    intro μ
    rw [Matrix.mul_sum, Matrix.mul_sum]
    congr 1 <;> refine Finset.sum_congr rfl fun ν _ => ?_ <;>
      rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul, Complex.ofReal_mul]
  simp_rw [hInner]
  rw [Finset.sum_add_distrib]
  have hSwap2 :
      (∑ μ : Fin 4, ∑ ν : Fin 4, ((v μ * u ν : ℝ) : ℂ) • (chdAlpha μ * chdAlpha ν)) =
      ∑ μ : Fin 4, ∑ ν : Fin 4, ((u μ * v ν : ℝ) : ℂ) • (chdAlpha ν * chdAlpha μ) := by
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun μ _ => Finset.sum_congr rfl fun ν _ => ?_
    rw [mul_comm (v ν) (u μ)]
  rw [hSwap2, ← Finset.sum_add_distrib]
  have hCombine :
      (∑ μ : Fin 4,
        ((∑ ν : Fin 4, ((u μ * v ν : ℝ) : ℂ) • (chdAlpha μ * chdAlpha ν)) +
         (∑ ν : Fin 4, ((u μ * v ν : ℝ) : ℂ) • (chdAlpha ν * chdAlpha μ)))) =
      ∑ μ : Fin 4, ((2 * (u μ * v μ) : ℝ) : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
    refine Finset.sum_congr rfl fun μ _ => ?_
    rw [← Finset.sum_add_distrib]
    have hTerm : ∀ ν : Fin 4,
        ((u μ * v ν : ℝ) : ℂ) • (chdAlpha μ * chdAlpha ν) +
        ((u μ * v ν : ℝ) : ℂ) • (chdAlpha ν * chdAlpha μ) =
        if μ = ν then ((2 * (u μ * v μ) : ℝ) : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) else 0 := by
      intro ν
      rw [← smul_add, chd_alpha_anticomm, smul_smul]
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

private theorem chd_alphaSlash_sq (v : Fin 4 → ℝ) :
    chdAlphaSlash v * chdAlphaSlash v =
      ((∑ μ : Fin 4, v μ ^ 2 : ℝ) : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
  have hAnti := chd_alphaSlash_anticomm v v
  have hSqSum : (∑ μ : Fin 4, v μ * v μ) = ∑ μ : Fin 4, v μ ^ 2 := by
    refine Finset.sum_congr rfl fun μ _ => (sq (v μ)).symm
  rw [hSqSum] at hAnti
  ext i j
  have hij := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℂ => M i j) hAnti
  simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul, Complex.ofReal_mul,
    Complex.ofReal_ofNat] at hij
  have h2 : (2 : ℂ) * (chdAlphaSlash v * chdAlphaSlash v) i j =
      (2 : ℂ) * (((∑ μ : Fin 4, v μ ^ 2 : ℝ) : ℂ) * (1 : Matrix (Fin 4) (Fin 4) ℂ) i j) := by
    linear_combination hij
  simpa only [Matrix.smul_apply, smul_eq_mul] using mul_left_cancel₀ (by norm_num : (2 : ℂ) ≠ 0) h2

private theorem chd_beta_anticomm_alphaSlash (v : Fin 4 → ℝ) :
    chdBeta * chdAlphaSlash v + chdAlphaSlash v * chdBeta = 0 := by
  unfold chdAlphaSlash
  rw [Matrix.mul_sum, Matrix.sum_mul, ← Finset.sum_add_distrib]
  refine Finset.sum_eq_zero fun μ _ => ?_
  rw [Matrix.mul_smul, Matrix.smul_mul, ← smul_add, chd_beta_anticomm_alpha μ, smul_zero]

private theorem chd_diracMassCoin_adj (m : ℝ) :
    (chdDiracMassCoin m)ᴴ =
      ((Real.cos m : ℝ) : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) +
        (Complex.I * ((Real.sin m : ℝ) : ℂ)) • chdBeta := by
  ext i j
  have hB : star (chdBeta j i) = chdBeta i j := by
    simpa only [Matrix.conjTranspose_apply] using
      congrArg (fun M : Matrix (Fin 4) (Fin 4) ℂ => M i j) chd_beta_herm
  have hOne : star ((1 : Matrix (Fin 4) (Fin 4) ℂ) j i) = (1 : Matrix (Fin 4) (Fin 4) ℂ) i j := by
    by_cases h : i = j
    · subst h; simp
    · have hji : j ≠ i := Ne.symm h
      simp [h, hji]
  simp only [chdDiracMassCoin, Matrix.conjTranspose_apply, Matrix.sub_apply, Matrix.add_apply,
    Matrix.smul_apply, smul_eq_mul, star_sub, star_mul, hB, hOne]
  simp only [Complex.star_def, Complex.conj_ofReal, Complex.conj_I]
  ring

private theorem chd_diracMassCoin_unitary (m : ℝ) :
    (chdDiracMassCoin m)ᴴ * chdDiracMassCoin m = 1 ∧
    chdDiracMassCoin m * (chdDiracMassCoin m)ᴴ = 1 := by
  have hTrig : ((Real.cos m : ℝ) : ℂ) * ((Real.cos m : ℝ) : ℂ) +
      ((Real.sin m : ℝ) : ℂ) * ((Real.sin m : ℝ) : ℂ) = 1 := by
    rw [← Complex.ofReal_mul, ← Complex.ofReal_mul, ← Complex.ofReal_add, ← sq, ← sq,
      Real.cos_sq_add_sin_sq, Complex.ofReal_one]
  constructor
  · rw [chd_diracMassCoin_adj]
    unfold chdDiracMassCoin
    simp only [add_mul, mul_sub, Matrix.smul_mul, Matrix.mul_smul, smul_smul, Matrix.mul_one,
      Matrix.one_mul, chd_beta_sq]
    ext i j
    simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
    have hE := congrArg (fun z : ℂ => z * (1 : Matrix (Fin 4) (Fin 4) ℂ) i j) hTrig
    simp only [one_mul] at hE
    linear_combination hE - ((Real.sin m : ℝ) : ℂ) ^ 2 * (1 : Matrix (Fin 4) (Fin 4) ℂ) i j * Complex.I_sq
  · rw [chd_diracMassCoin_adj]
    unfold chdDiracMassCoin
    simp only [sub_mul, mul_add, Matrix.smul_mul, Matrix.mul_smul, smul_smul, Matrix.mul_one,
      Matrix.one_mul, chd_beta_sq]
    ext i j
    simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
    have hE := congrArg (fun z : ℂ => z * (1 : Matrix (Fin 4) (Fin 4) ℂ) i j) hTrig
    simp only [one_mul] at hE
    linear_combination hE - ((Real.sin m : ℝ) : ℂ) ^ 2 * (1 : Matrix (Fin 4) (Fin 4) ℂ) i j * Complex.I_sq

private theorem chd_betaInt_eval :
    ∀ i j : Fin 4, chdGammaInt 0 i j =
      if (i = 0 ∧ j = 2) ∨ (i = 1 ∧ j = 3) ∨ (i = 2 ∧ j = 0) ∨ (i = 3 ∧ j = 1)
      then (1, 0) else (0, 0) := by
  decide

private theorem chd_diracMassCoin_chirality_mixing (m : ℝ) :
    Vibe.Base.LA.frobSqC
      (Vibe.Base.LA.invProjMinus chdGamma5 * chdDiracMassCoin m * Vibe.Base.LA.invProjPlus chdGamma5) =
      2 * Real.sin m ^ 2 := by
  have hPR : ∀ i j : Fin 4,
      Vibe.Base.LA.invProjMinus chdGamma5 i j =
        if i = j ∧ 2 ≤ i.val then (1 : ℂ) else 0 := by
    intro i j
    fin_cases i <;> fin_cases j <;>
      simp [Vibe.Base.LA.invProjMinus, chdGamma5, chdGamma5Int, Vibe.Base.Q8.gToC] <;> norm_num
  have hPL : ∀ i j : Fin 4,
      Vibe.Base.LA.invProjPlus chdGamma5 i j =
        if i = j ∧ i.val < 2 then (1 : ℂ) else 0 := by
    intro i j
    fin_cases i <;> fin_cases j <;>
      simp [Vibe.Base.LA.invProjPlus, chdGamma5, chdGamma5Int, Vibe.Base.Q8.gToC] <;> norm_num
  have hBetaEval : ∀ i j : Fin 4,
      chdBeta i j =
        if (i = 0 ∧ j = 2) ∨ (i = 1 ∧ j = 3) ∨ (i = 2 ∧ j = 0) ∨ (i = 3 ∧ j = 1)
        then (1 : ℂ) else 0 := by
    intro i j
    unfold chdBeta chdGamma
    rw [Matrix.of_apply, chd_betaInt_eval i j]
    split_ifs <;> simp [Vibe.Base.Q8.gToC]
  have hEntry : ∀ i j : Fin 4,
      (Vibe.Base.LA.invProjMinus chdGamma5 * chdDiracMassCoin m *
        Vibe.Base.LA.invProjPlus chdGamma5) i j =
      if (i = 2 ∧ j = 0) ∨ (i = 3 ∧ j = 1) then
        -(Complex.I * ((Real.sin m : ℝ) : ℂ))
      else 0 := by
    intro i j
    rw [Matrix.mul_apply, Fin.sum_univ_four]
    simp_rw [Matrix.mul_apply, Fin.sum_univ_four, hPR, hPL, chdDiracMassCoin, Matrix.sub_apply,
      Matrix.smul_apply, smul_eq_mul, hBetaEval]
    fin_cases i <;> fin_cases j <;> simp
  unfold Vibe.Base.LA.frobSqC
  rw [Fin.sum_univ_four]
  simp_rw [Fin.sum_univ_four, hEntry]
  simp only [Fin.reduceEq, and_false, false_and, or_self, and_self, true_or, or_true, ↓reduceIte,
    Complex.neg_re, Complex.neg_im, Complex.mul_re, Complex.mul_im, Complex.I_re, Complex.I_im,
    Complex.ofReal_re, Complex.ofReal_im, Complex.zero_re, Complex.zero_im]
  ring

private theorem chd_invProjPlus_herm (G : Matrix (Fin 4) (Fin 4) ℂ) (hH : Gᴴ = G) :
    (Vibe.Base.LA.invProjPlus G)ᴴ = Vibe.Base.LA.invProjPlus G := by
  ext i j
  have hG : star (G j i) = G i j := by
    simpa only [Matrix.conjTranspose_apply] using
      congrArg (fun M : Matrix (Fin 4) (Fin 4) ℂ => M i j) hH
  have hOne : star ((1 : Matrix (Fin 4) (Fin 4) ℂ) j i) = (1 : Matrix (Fin 4) (Fin 4) ℂ) i j := by
    by_cases h : i = j
    · subst h; simp
    · have hji : j ≠ i := Ne.symm h
      simp [h, hji]
  have hHalf : star (1 / 2 : ℂ) = (1 / 2 : ℂ) := by
    norm_num
  simp only [Vibe.Base.LA.invProjPlus, Matrix.conjTranspose_apply, Matrix.smul_apply,
    Matrix.add_apply, smul_eq_mul, star_mul, star_add, hG, hOne, hHalf]
  ring

private theorem chd_invProjMinus_herm (G : Matrix (Fin 4) (Fin 4) ℂ) (hH : Gᴴ = G) :
    (Vibe.Base.LA.invProjMinus G)ᴴ = Vibe.Base.LA.invProjMinus G := by
  ext i j
  have hG : star (G j i) = G i j := by
    simpa only [Matrix.conjTranspose_apply] using
      congrArg (fun M : Matrix (Fin 4) (Fin 4) ℂ => M i j) hH
  have hOne : star ((1 : Matrix (Fin 4) (Fin 4) ℂ) j i) = (1 : Matrix (Fin 4) (Fin 4) ℂ) i j := by
    by_cases h : i = j
    · subst h; simp
    · have hji : j ≠ i := Ne.symm h
      simp [h, hji]
  have hHalf : star (1 / 2 : ℂ) = (1 / 2 : ℂ) := by
    norm_num
  simp only [Vibe.Base.LA.invProjMinus, Matrix.conjTranspose_apply, Matrix.smul_apply,
    Matrix.sub_apply, smul_eq_mul, star_mul, star_sub, hG, hOne, hHalf]
  ring

private theorem chd_invProjPlus_inter (U G1 G2 : Matrix (Fin 4) (Fin 4) ℂ)
    (h : U * G1 = G2 * U) :
    U * Vibe.Base.LA.invProjPlus G1 = Vibe.Base.LA.invProjPlus G2 * U := by
  unfold Vibe.Base.LA.invProjPlus
  rw [Matrix.mul_smul, Matrix.smul_mul, mul_add, add_mul, Matrix.mul_one, Matrix.one_mul, h]

private theorem chd_invProjMinus_inter (U G1 G2 : Matrix (Fin 4) (Fin 4) ℂ)
    (h : U * G1 = G2 * U) :
    U * Vibe.Base.LA.invProjMinus G1 = Vibe.Base.LA.invProjMinus G2 * U := by
  unfold Vibe.Base.LA.invProjMinus
  rw [Matrix.mul_smul, Matrix.smul_mul, mul_sub, sub_mul, Matrix.mul_one, Matrix.one_mul, h]

private theorem chd_diracMassOp_unitary {V : Type} [Fintype V] [DecidableEq V]
    (M : V → Matrix (Fin 4) (Fin 4) ℂ)
    (hML : ∀ x, (M x)ᴴ * M x = 1) (hMR : ∀ x, M x * (M x)ᴴ = 1) :
    (chdDiracMassOp M)ᴴ * chdDiracMassOp M = 1 ∧
    chdDiracMassOp M * (chdDiracMassOp M)ᴴ = 1 := by
  constructor
  · ext ⟨x, s⟩ ⟨y, t⟩
    rw [Matrix.mul_apply, Fintype.sum_prod_type, Finset.sum_eq_single x]
    · by_cases hxy : x = y
      · subst hxy
        simp only [Matrix.conjTranspose_apply, chdDiracMassOp, Matrix.of_apply, ↓reduceIte]
        have hM : (∑ r : Fin 4, star (M x r s) * M x r t) = ((M x)ᴴ * M x) s t := by
          rw [Matrix.mul_apply]; rfl
        rw [hM, hML x]
        simp only [Matrix.one_apply, Prod.mk.injEq, true_and]
      · simp only [chdDiracMassOp, Matrix.of_apply, hxy, ↓reduceIte, mul_zero, Finset.sum_const_zero]
        have hNe : (x, s) ≠ (y, t) := fun hEq => hxy (congrArg Prod.fst hEq)
        simp only [Matrix.one_apply, hNe, ↓reduceIte]
    · intro z _ hz
      refine Finset.sum_eq_zero fun r _ => ?_
      simp only [Matrix.conjTranspose_apply, chdDiracMassOp, Matrix.of_apply, hz, ↓reduceIte,
        star_zero, zero_mul]
    · intro h; exact absurd (Finset.mem_univ x) h
  · ext ⟨x, s⟩ ⟨y, t⟩
    rw [Matrix.mul_apply, Fintype.sum_prod_type, Finset.sum_eq_single x]
    · by_cases hxy : x = y
      · subst hxy
        simp only [Matrix.conjTranspose_apply, chdDiracMassOp, Matrix.of_apply, ↓reduceIte]
        have hM : (∑ r : Fin 4, M x s r * star (M x t r)) = (M x * (M x)ᴴ) s t := by
          rw [Matrix.mul_apply]; rfl
        rw [hM, hMR x]
        simp only [Matrix.one_apply, Prod.mk.injEq, true_and]
      · have hyx : y ≠ x := Ne.symm hxy
        simp only [Matrix.conjTranspose_apply, chdDiracMassOp, Matrix.of_apply, hyx, ↓reduceIte,
          star_zero, mul_zero, Finset.sum_const_zero]
        have hNe : (x, s) ≠ (y, t) := fun hEq => hxy (congrArg Prod.fst hEq)
        simp only [Matrix.one_apply, hNe, ↓reduceIte]
    · intro z _ hz
      refine Finset.sum_eq_zero fun r _ => ?_
      have hxz : x ≠ z := Ne.symm hz
      simp only [chdDiracMassOp, Matrix.of_apply, hxz, ↓reduceIte, zero_mul]
    · intro h; exact absurd (Finset.mem_univ x) h

private theorem chd_diracMassOp_gauge_cov {V : Type} [Fintype V] [DecidableEq V]
    (M g : V → Matrix (Fin 4) (Fin 4) ℂ) :
    chdDiracMassOp (chdGaugeTransLocal g M) =
      chdDiracGaugeOp g * chdDiracMassOp M * (chdDiracGaugeOp g)ᴴ := by
  ext ⟨x, s⟩ ⟨y, t⟩
  rw [Matrix.mul_apply, Fintype.sum_prod_type, Finset.sum_eq_single y]
  · have hLeft : ∀ r : Fin 4,
        (chdDiracGaugeOp g * chdDiracMassOp M) (x, s) (y, r) =
          if x = y then (g x * M x) s r else 0 := by
      intro r
      rw [Matrix.mul_apply, Fintype.sum_prod_type, Finset.sum_eq_single x]
      · simp only [chdDiracGaugeOp, chdDiracMassOp, Matrix.of_apply, ↓reduceIte]
        by_cases hxy : x = y
        · simp only [hxy, ↓reduceIte, Matrix.mul_apply]
        · simp only [hxy, ↓reduceIte, mul_zero, Finset.sum_const_zero]
      · intro z _ hz
        refine Finset.sum_eq_zero fun k _ => ?_
        have hxz : x ≠ z := Ne.symm hz
        simp only [chdDiracGaugeOp, chdDiracMassOp, Matrix.of_apply, hxz, ↓reduceIte, zero_mul]
      · intro h; exact absurd (Finset.mem_univ x) h
    simp_rw [hLeft]
    simp only [Matrix.conjTranspose_apply, chdDiracGaugeOp, chdDiracMassOp, Matrix.of_apply,
      ↓reduceIte]
    by_cases hxy : x = y
    · subst hxy
      simp only [↓reduceIte, chdGaugeTransLocal, Matrix.mul_apply, Matrix.conjTranspose_apply]
    · simp only [hxy, ↓reduceIte, zero_mul, Finset.sum_const_zero]
  · intro z _ hz
    refine Finset.sum_eq_zero fun r _ => ?_
    have hyz : y ≠ z := Ne.symm hz
    simp only [Matrix.conjTranspose_apply, chdDiracGaugeOp, chdDiracMassOp, Matrix.of_apply,
      hyz, ↓reduceIte, star_zero, mul_zero]
  · intro h; exact absurd (Finset.mem_univ y) h

private theorem chd_diracShiftOp_unitary {V : Type} [Fintype V] [DecidableEq V]
    (nbrPlus nbrMinus : V → V)
    (hPM : ∀ x, nbrMinus (nbrPlus x) = x)
    (hMP : ∀ x, nbrPlus (nbrMinus x) = x)
    (A : V → Matrix (Fin 4) (Fin 4) ℂ)
    (hAHerm : ∀ x, (A x)ᴴ = A x) (hASq : ∀ x, A x * A x = 1)
    (Ω_p Ω_m : V → Matrix (Fin 4) (Fin 4) ℂ)
    (hΩpL : ∀ x, (Ω_p x)ᴴ * Ω_p x = 1) (hΩpR : ∀ x, Ω_p x * (Ω_p x)ᴴ = 1)
    (hRev : ∀ x, Ω_m (nbrPlus x) = (Ω_p x)ᴴ)
    (hInterP : ∀ x, Ω_p x * A x = A (nbrPlus x) * Ω_p x) :
    (chdDiracShiftOp nbrPlus nbrMinus A Ω_p Ω_m)ᴴ * chdDiracShiftOp nbrPlus nbrMinus A Ω_p Ω_m = 1 ∧
    chdDiracShiftOp nbrPlus nbrMinus A Ω_p Ω_m * (chdDiracShiftOp nbrPlus nbrMinus A Ω_p Ω_m)ᴴ = 1 := by
  have hΩmEq : ∀ y, Ω_m y = (Ω_p (nbrMinus y))ᴴ := by
    intro y
    have h := hRev (nbrMinus y)
    rwa [hMP y] at h
  have hAdjAdj : ∀ M : Matrix (Fin 4) (Fin 4) ℂ, Mᴴᴴ = M := by
    intro M; ext i j; simp only [Matrix.conjTranspose_apply, star_star]
  have hΩmL : ∀ y, (Ω_m y)ᴴ * Ω_m y = 1 := fun y => by
    rw [hΩmEq y, hAdjAdj]; exact hΩpR (nbrMinus y)
  have hΩmR : ∀ y, Ω_m y * (Ω_m y)ᴴ = 1 := fun y => by
    rw [hΩmEq y, hAdjAdj]; exact hΩpL (nbrMinus y)
  have hInterM : ∀ y, Ω_m y * A y = A (nbrMinus y) * Ω_m y := by
    intro y
    have hAdj := congrArg Matrix.conjTranspose (hInterP (nbrMinus y))
    rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_mul, hAHerm, hAHerm, hMP y, ← hΩmEq y] at hAdj
    exact hAdj.symm
  have hPPlusInter : ∀ x, Ω_p x * Vibe.Base.LA.invProjPlus (A x) =
      Vibe.Base.LA.invProjPlus (A (nbrPlus x)) * Ω_p x :=
    fun x => chd_invProjPlus_inter (Ω_p x) (A x) (A (nbrPlus x)) (hInterP x)
  have hPMinusInter : ∀ y, Ω_m y * Vibe.Base.LA.invProjMinus (A y) =
      Vibe.Base.LA.invProjMinus (A (nbrMinus y)) * Ω_m y :=
    fun y => chd_invProjMinus_inter (Ω_m y) (A y) (A (nbrMinus y)) (hInterM y)
  have hPMinusAdjInter : ∀ z, (Ω_m z)ᴴ * Vibe.Base.LA.invProjMinus (A (nbrMinus z)) =
      Vibe.Base.LA.invProjMinus (A z) * (Ω_m z)ᴴ := by
    intro z
    have hAdj := congrArg Matrix.conjTranspose (hPMinusInter z)
    rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_mul,
      chd_invProjMinus_herm _ (hAHerm _), chd_invProjMinus_herm _ (hAHerm _)] at hAdj
    exact hAdj.symm
  set Tp := chdDiracShiftPlus nbrPlus A Ω_p
  set Tm := chdDiracShiftMinus nbrMinus A Ω_m
  have hInjP : ∀ x y, nbrPlus x = nbrPlus y → x = y := fun x y h => by
    have h2 := congrArg nbrMinus h; rwa [hPM x, hPM y] at h2
  have hInjM : ∀ x y, nbrMinus x = nbrMinus y → x = y := fun x y h => by
    have h2 := congrArg nbrPlus h; rwa [hMP x, hMP y] at h2
  have hEquivP : ∀ x z, x = nbrPlus z ↔ z = nbrMinus x := fun x z =>
    ⟨fun h => by rw [h, hPM], fun h => by rw [h, hMP]⟩
  have hEquivM : ∀ x z, x = nbrMinus z ↔ z = nbrPlus x := fun x z =>
    ⟨fun h => by rw [h, hMP], fun h => by rw [h, hPM]⟩
  have hL_pp : Tpᴴ * Tp = chdDiracMassOp (fun x => Vibe.Base.LA.invProjPlus (A x)) := by
    ext ⟨x, s⟩ ⟨y, t⟩
    rw [Matrix.mul_apply, Fintype.sum_prod_type, Finset.sum_eq_single (nbrPlus x)]
    · simp only [Tp, Matrix.conjTranspose_apply, chdDiracShiftPlus, chdDiracMassOp,
        Matrix.of_apply, ↓reduceIte]
      by_cases hxy : nbrPlus x = nbrPlus y
      · have hEq : x = y := hInjP x y hxy
        subst hEq
        simp only [↓reduceIte]
        have hSum :
            (∑ r : Fin 4, star ((Vibe.Base.LA.invProjPlus (A (nbrPlus x)) * Ω_p x) r s) *
              (Vibe.Base.LA.invProjPlus (A (nbrPlus x)) * Ω_p x) r t) =
            ((Vibe.Base.LA.invProjPlus (A (nbrPlus x)) * Ω_p x)ᴴ *
              (Vibe.Base.LA.invProjPlus (A (nbrPlus x)) * Ω_p x)) s t := by
          rw [Matrix.mul_apply]; rfl
        rw [hSum, Matrix.conjTranspose_mul, chd_invProjPlus_herm _ (hAHerm _)]
        have hSimp :
            (Ω_p x)ᴴ * Vibe.Base.LA.invProjPlus (A (nbrPlus x)) *
              (Vibe.Base.LA.invProjPlus (A (nbrPlus x)) * Ω_p x) =
            Vibe.Base.LA.invProjPlus (A x) := by
          calc (Ω_p x)ᴴ * Vibe.Base.LA.invProjPlus (A (nbrPlus x)) *
                (Vibe.Base.LA.invProjPlus (A (nbrPlus x)) * Ω_p x)
              = (Ω_p x)ᴴ * (Vibe.Base.LA.invProjPlus (A (nbrPlus x)) *
                  Vibe.Base.LA.invProjPlus (A (nbrPlus x))) * Ω_p x := by
                    simp only [Matrix.mul_assoc]
            _ = (Ω_p x)ᴴ * (Vibe.Base.LA.invProjPlus (A (nbrPlus x)) * Ω_p x) := by
                    rw [Vibe.Base.LA.invProjPlus_sq _ (hASq _), Matrix.mul_assoc]
            _ = (Ω_p x)ᴴ * (Ω_p x * Vibe.Base.LA.invProjPlus (A x)) := by
                    rw [← hPPlusInter x]
            _ = ((Ω_p x)ᴴ * Ω_p x) * Vibe.Base.LA.invProjPlus (A x) := by
                    simp only [Matrix.mul_assoc]
            _ = Vibe.Base.LA.invProjPlus (A x) := by rw [hΩpL x, Matrix.one_mul]
        rw [hSimp]
      · have hNe : x ≠ y := fun h => hxy (congrArg nbrPlus h)
        simp only [hxy, hNe, ↓reduceIte, mul_zero, Finset.sum_const_zero]
    · intro z _ hz
      refine Finset.sum_eq_zero fun r _ => ?_
      simp only [Tp, Matrix.conjTranspose_apply, chdDiracShiftPlus, Matrix.of_apply, hz,
        ↓reduceIte, star_zero, zero_mul]
    · intro h; exact absurd (Finset.mem_univ (nbrPlus x)) h
  have hL_mm : Tmᴴ * Tm = chdDiracMassOp (fun x => Vibe.Base.LA.invProjMinus (A x)) := by
    ext ⟨x, s⟩ ⟨y, t⟩
    rw [Matrix.mul_apply, Fintype.sum_prod_type, Finset.sum_eq_single (nbrMinus x)]
    · simp only [Tm, Matrix.conjTranspose_apply, chdDiracShiftMinus, chdDiracMassOp,
        Matrix.of_apply, ↓reduceIte]
      by_cases hxy : nbrMinus x = nbrMinus y
      · have hEq : x = y := hInjM x y hxy
        subst hEq
        simp only [↓reduceIte]
        have hSum :
            (∑ r : Fin 4, star ((Vibe.Base.LA.invProjMinus (A (nbrMinus x)) * Ω_m x) r s) *
              (Vibe.Base.LA.invProjMinus (A (nbrMinus x)) * Ω_m x) r t) =
            ((Vibe.Base.LA.invProjMinus (A (nbrMinus x)) * Ω_m x)ᴴ *
              (Vibe.Base.LA.invProjMinus (A (nbrMinus x)) * Ω_m x)) s t := by
          rw [Matrix.mul_apply]; rfl
        rw [hSum, Matrix.conjTranspose_mul, chd_invProjMinus_herm _ (hAHerm _)]
        have hSimp :
            (Ω_m x)ᴴ * Vibe.Base.LA.invProjMinus (A (nbrMinus x)) *
              (Vibe.Base.LA.invProjMinus (A (nbrMinus x)) * Ω_m x) =
            Vibe.Base.LA.invProjMinus (A x) := by
          calc (Ω_m x)ᴴ * Vibe.Base.LA.invProjMinus (A (nbrMinus x)) *
                (Vibe.Base.LA.invProjMinus (A (nbrMinus x)) * Ω_m x)
              = (Ω_m x)ᴴ * (Vibe.Base.LA.invProjMinus (A (nbrMinus x)) *
                  Vibe.Base.LA.invProjMinus (A (nbrMinus x))) * Ω_m x := by
                    simp only [Matrix.mul_assoc]
            _ = (Ω_m x)ᴴ * (Vibe.Base.LA.invProjMinus (A (nbrMinus x)) * Ω_m x) := by
                    rw [Vibe.Base.LA.invProjMinus_sq _ (hASq _), Matrix.mul_assoc]
            _ = (Ω_m x)ᴴ * (Ω_m x * Vibe.Base.LA.invProjMinus (A x)) := by
                    rw [← hPMinusInter x]
            _ = ((Ω_m x)ᴴ * Ω_m x) * Vibe.Base.LA.invProjMinus (A x) := by
                    simp only [Matrix.mul_assoc]
            _ = Vibe.Base.LA.invProjMinus (A x) := by rw [hΩmL x, Matrix.one_mul]
        rw [hSimp]
      · have hNe : x ≠ y := fun h => hxy (congrArg nbrMinus h)
        simp only [hxy, hNe, ↓reduceIte, mul_zero, Finset.sum_const_zero]
    · intro z _ hz
      refine Finset.sum_eq_zero fun r _ => ?_
      simp only [Tm, Matrix.conjTranspose_apply, chdDiracShiftMinus, Matrix.of_apply, hz,
        ↓reduceIte, star_zero, zero_mul]
    · intro h; exact absurd (Finset.mem_univ (nbrMinus x)) h
  have hL_pm : Tpᴴ * Tm = 0 := by
    ext ⟨x, s⟩ ⟨y, t⟩
    rw [Matrix.mul_apply, Fintype.sum_prod_type, Finset.sum_eq_single (nbrPlus x)]
    · simp only [Tp, Tm, Matrix.conjTranspose_apply, chdDiracShiftPlus, chdDiracShiftMinus,
        Matrix.of_apply, Matrix.zero_apply, ↓reduceIte]
      by_cases hCond : nbrPlus x = nbrMinus y
      · simp only [hCond, ↓reduceIte]
        have hSum :
            (∑ r : Fin 4, star ((Vibe.Base.LA.invProjPlus (A (nbrMinus y)) * Ω_p x) r s) *
              (Vibe.Base.LA.invProjMinus (A (nbrMinus y)) * Ω_m y) r t) =
            ((Vibe.Base.LA.invProjPlus (A (nbrMinus y)) * Ω_p x)ᴴ *
              (Vibe.Base.LA.invProjMinus (A (nbrMinus y)) * Ω_m y)) s t := by
          rw [Matrix.mul_apply]; rfl
        rw [hSum, Matrix.conjTranspose_mul, chd_invProjPlus_herm _ (hAHerm _)]
        have hZero :
            (Ω_p x)ᴴ * Vibe.Base.LA.invProjPlus (A (nbrMinus y)) *
              (Vibe.Base.LA.invProjMinus (A (nbrMinus y)) * Ω_m y) = 0 := by
          calc (Ω_p x)ᴴ * Vibe.Base.LA.invProjPlus (A (nbrMinus y)) *
                (Vibe.Base.LA.invProjMinus (A (nbrMinus y)) * Ω_m y)
              = (Ω_p x)ᴴ * (Vibe.Base.LA.invProjPlus (A (nbrMinus y)) *
                  Vibe.Base.LA.invProjMinus (A (nbrMinus y))) * Ω_m y := by
                    simp only [Matrix.mul_assoc]
            _ = 0 := by rw [Vibe.Base.LA.invProj_orth _ (hASq _), mul_zero, zero_mul]
        rw [hZero, Matrix.zero_apply]
      · simp only [hCond, ↓reduceIte, mul_zero, Finset.sum_const_zero]
    · intro z _ hz
      refine Finset.sum_eq_zero fun r _ => ?_
      simp only [Tp, Matrix.conjTranspose_apply, chdDiracShiftPlus, Matrix.of_apply, hz,
        ↓reduceIte, star_zero, zero_mul]
    · intro h; exact absurd (Finset.mem_univ (nbrPlus x)) h
  have hL_mp : Tmᴴ * Tp = 0 := by
    have hAdj := congrArg Matrix.conjTranspose hL_pm
    rw [Matrix.conjTranspose_mul] at hAdj
    have hTpAdj : Tpᴴᴴ = Tp := by ext i j; simp only [Matrix.conjTranspose_apply, star_star]
    rw [hTpAdj] at hAdj
    simpa only [Matrix.conjTranspose_zero] using hAdj
  have hR_pp : Tp * Tpᴴ = chdDiracMassOp (fun x => Vibe.Base.LA.invProjPlus (A x)) := by
    ext ⟨x, s⟩ ⟨y, t⟩
    rw [Matrix.mul_apply, Fintype.sum_prod_type, Finset.sum_eq_single (nbrMinus x)]
    · simp only [Tp, Matrix.conjTranspose_apply, chdDiracShiftPlus, chdDiracMassOp,
        Matrix.of_apply, hMP x, ↓reduceIte]
      by_cases hxy : y = x
      · subst hxy
        simp only [↓reduceIte]
        have hSum :
            (∑ r : Fin 4, (Vibe.Base.LA.invProjPlus (A y) * Ω_p (nbrMinus y)) s r *
              star ((Vibe.Base.LA.invProjPlus (A y) * Ω_p (nbrMinus y)) t r)) =
            ((Vibe.Base.LA.invProjPlus (A y) * Ω_p (nbrMinus y)) *
              (Vibe.Base.LA.invProjPlus (A y) * Ω_p (nbrMinus y))ᴴ) s t := by
          rw [Matrix.mul_apply]; rfl
        rw [hSum, Matrix.conjTranspose_mul, chd_invProjPlus_herm _ (hAHerm _)]
        have hSimp :
            Vibe.Base.LA.invProjPlus (A y) * Ω_p (nbrMinus y) *
              ((Ω_p (nbrMinus y))ᴴ * Vibe.Base.LA.invProjPlus (A y)) =
            Vibe.Base.LA.invProjPlus (A y) := by
          calc Vibe.Base.LA.invProjPlus (A y) * Ω_p (nbrMinus y) *
                ((Ω_p (nbrMinus y))ᴴ * Vibe.Base.LA.invProjPlus (A y))
              = Vibe.Base.LA.invProjPlus (A y) *
                (Ω_p (nbrMinus y) * (Ω_p (nbrMinus y))ᴴ) * Vibe.Base.LA.invProjPlus (A y) := by
                  simp only [Matrix.mul_assoc]
            _ = Vibe.Base.LA.invProjPlus (A y) * Vibe.Base.LA.invProjPlus (A y) := by
                  rw [hΩpR (nbrMinus y), Matrix.mul_one]
            _ = Vibe.Base.LA.invProjPlus (A y) := Vibe.Base.LA.invProjPlus_sq _ (hASq _)
        rw [hSimp]
      · have hNe : x ≠ y := Ne.symm hxy
        simp only [hxy, hNe, ↓reduceIte, star_zero, mul_zero, Finset.sum_const_zero]
    · intro z _ hz
      refine Finset.sum_eq_zero fun r _ => ?_
      have hNe : x ≠ nbrPlus z := fun hEq => hz ((hEquivP x z).mp hEq)
      simp only [Tp, chdDiracShiftPlus, Matrix.of_apply, hNe, ↓reduceIte, zero_mul]
    · intro h; exact absurd (Finset.mem_univ (nbrMinus x)) h
  have hR_mm : Tm * Tmᴴ = chdDiracMassOp (fun x => Vibe.Base.LA.invProjMinus (A x)) := by
    ext ⟨x, s⟩ ⟨y, t⟩
    rw [Matrix.mul_apply, Fintype.sum_prod_type, Finset.sum_eq_single (nbrPlus x)]
    · simp only [Tm, Matrix.conjTranspose_apply, chdDiracShiftMinus, chdDiracMassOp,
        Matrix.of_apply, hPM x, ↓reduceIte]
      by_cases hxy : y = x
      · subst hxy
        simp only [↓reduceIte]
        have hSum :
            (∑ r : Fin 4, (Vibe.Base.LA.invProjMinus (A y) * Ω_m (nbrPlus y)) s r *
              star ((Vibe.Base.LA.invProjMinus (A y) * Ω_m (nbrPlus y)) t r)) =
            ((Vibe.Base.LA.invProjMinus (A y) * Ω_m (nbrPlus y)) *
              (Vibe.Base.LA.invProjMinus (A y) * Ω_m (nbrPlus y))ᴴ) s t := by
          rw [Matrix.mul_apply]; rfl
        rw [hSum, Matrix.conjTranspose_mul, chd_invProjMinus_herm _ (hAHerm _)]
        have hSimp :
            Vibe.Base.LA.invProjMinus (A y) * Ω_m (nbrPlus y) *
              ((Ω_m (nbrPlus y))ᴴ * Vibe.Base.LA.invProjMinus (A y)) =
            Vibe.Base.LA.invProjMinus (A y) := by
          calc Vibe.Base.LA.invProjMinus (A y) * Ω_m (nbrPlus y) *
                ((Ω_m (nbrPlus y))ᴴ * Vibe.Base.LA.invProjMinus (A y))
              = Vibe.Base.LA.invProjMinus (A y) *
                (Ω_m (nbrPlus y) * (Ω_m (nbrPlus y))ᴴ) * Vibe.Base.LA.invProjMinus (A y) := by
                  simp only [Matrix.mul_assoc]
            _ = Vibe.Base.LA.invProjMinus (A y) * Vibe.Base.LA.invProjMinus (A y) := by
                  rw [hΩmR (nbrPlus y), Matrix.mul_one]
            _ = Vibe.Base.LA.invProjMinus (A y) := Vibe.Base.LA.invProjMinus_sq _ (hASq _)
        rw [hSimp]
      · have hNe : x ≠ y := Ne.symm hxy
        simp only [hxy, hNe, ↓reduceIte, star_zero, mul_zero, Finset.sum_const_zero]
    · intro z _ hz
      refine Finset.sum_eq_zero fun r _ => ?_
      have hNe : x ≠ nbrMinus z := fun hEq => hz ((hEquivM x z).mp hEq)
      simp only [Tm, chdDiracShiftMinus, Matrix.of_apply, hNe, ↓reduceIte, zero_mul]
    · intro h; exact absurd (Finset.mem_univ (nbrPlus x)) h
  have hR_pm : Tp * Tmᴴ = 0 := by
    ext ⟨x, s⟩ ⟨y, t⟩
    rw [Matrix.mul_apply, Fintype.sum_prod_type, Finset.sum_eq_single (nbrMinus x)]
    · simp only [Tp, Tm, Matrix.conjTranspose_apply, chdDiracShiftPlus, chdDiracShiftMinus,
        Matrix.of_apply, Matrix.zero_apply, hMP x, ↓reduceIte]
      by_cases hCond : y = nbrMinus (nbrMinus x)
      · subst hCond
        simp only [↓reduceIte]
        set z := nbrMinus x
        have hSum :
            (∑ r : Fin 4, (Vibe.Base.LA.invProjPlus (A x) * Ω_p z) s r *
              star ((Vibe.Base.LA.invProjMinus (A (nbrMinus z)) * Ω_m z) t r)) =
            ((Vibe.Base.LA.invProjPlus (A x) * Ω_p z) *
              (Vibe.Base.LA.invProjMinus (A (nbrMinus z)) * Ω_m z)ᴴ) s t := by
          rw [Matrix.mul_apply]; rfl
        rw [hSum, Matrix.conjTranspose_mul, chd_invProjMinus_herm _ (hAHerm _)]
        have hxEq : x = nbrPlus z := (hMP x).symm
        have hZero :
            Vibe.Base.LA.invProjPlus (A (nbrPlus z)) * Ω_p z *
              ((Ω_m z)ᴴ * Vibe.Base.LA.invProjMinus (A (nbrMinus z))) = 0 := by
          calc Vibe.Base.LA.invProjPlus (A (nbrPlus z)) * Ω_p z *
                ((Ω_m z)ᴴ * Vibe.Base.LA.invProjMinus (A (nbrMinus z)))
              = (Ω_p z * Vibe.Base.LA.invProjPlus (A z)) *
                (Vibe.Base.LA.invProjMinus (A z) * (Ω_m z)ᴴ) := by
                  rw [← hPPlusInter z, hPMinusAdjInter z]
            _ = Ω_p z * (Vibe.Base.LA.invProjPlus (A z) * Vibe.Base.LA.invProjMinus (A z)) *
                (Ω_m z)ᴴ := by simp only [Matrix.mul_assoc]
            _ = 0 := by rw [Vibe.Base.LA.invProj_orth _ (hASq _), mul_zero, zero_mul]
        rw [hxEq, hZero, Matrix.zero_apply]
      · simp only [hCond, ↓reduceIte, star_zero, mul_zero, Finset.sum_const_zero]
    · intro z _ hz
      refine Finset.sum_eq_zero fun r _ => ?_
      have hNe : x ≠ nbrPlus z := fun hEq => hz ((hEquivP x z).mp hEq)
      simp only [Tp, chdDiracShiftPlus, Matrix.of_apply, hNe, ↓reduceIte, zero_mul]
    · intro h; exact absurd (Finset.mem_univ (nbrMinus x)) h
  have hR_mp : Tm * Tpᴴ = 0 := by
    have hAdj := congrArg Matrix.conjTranspose hR_pm
    rw [Matrix.conjTranspose_mul] at hAdj
    have hTmAdj : Tmᴴᴴ = Tm := by ext i j; simp only [Matrix.conjTranspose_apply, star_star]
    rw [hTmAdj] at hAdj
    simpa only [Matrix.conjTranspose_zero] using hAdj
  have hMassSum :
      chdDiracMassOp (fun x => Vibe.Base.LA.invProjPlus (A x)) +
        chdDiracMassOp (fun x => Vibe.Base.LA.invProjMinus (A x)) = 1 := by
    ext ⟨x, s⟩ ⟨y, t⟩
    simp only [Matrix.add_apply, chdDiracMassOp, Matrix.of_apply, Matrix.one_apply, Prod.mk.injEq]
    by_cases hxy : x = y
    · subst hxy
      simp only [↓reduceIte, true_and]
      have hSum := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℂ => M s t) (Vibe.Base.LA.invProj_sum (A x))
      simpa only [Matrix.add_apply, Matrix.one_apply] using hSum
    · simp only [hxy, ↓reduceIte, false_and, add_zero]
  constructor
  · change (Tp + Tm)ᴴ * (Tp + Tm) = 1
    rw [Matrix.conjTranspose_add, add_mul, mul_add, mul_add, hL_pp, hL_pm, hL_mp, hL_mm]
    simpa only [add_zero, zero_add] using hMassSum
  · change (Tp + Tm) * (Tp + Tm)ᴴ = 1
    rw [Matrix.conjTranspose_add, add_mul, mul_add, mul_add, hR_pp, hR_pm, hR_mp, hR_mm]
    simpa only [add_zero, zero_add] using hMassSum

private theorem chd_diracShiftOp_gauge_cov {V : Type} [Fintype V] [DecidableEq V]
    (nbrPlus nbrMinus : V → V)
    (A Ω_p Ω_m g : V → Matrix (Fin 4) (Fin 4) ℂ)
    (hgL : ∀ x, (g x)ᴴ * g x = 1) (hgR : ∀ x, g x * (g x)ᴴ = 1) :
    chdDiracShiftOp nbrPlus nbrMinus
      (chdGaugeTransLocal g A)
      (chdGaugeTransEdge nbrPlus g Ω_p)
      (chdGaugeTransEdge nbrMinus g Ω_m) =
    chdDiracGaugeOp g * chdDiracShiftOp nbrPlus nbrMinus A Ω_p Ω_m * (chdDiracGaugeOp g)ᴴ := by
  have hProjP : ∀ x, Vibe.Base.LA.invProjPlus (chdGaugeTransLocal g A x) =
      g x * Vibe.Base.LA.invProjPlus (A x) * (g x)ᴴ := by
    intro x
    unfold Vibe.Base.LA.invProjPlus chdGaugeTransLocal
    rw [Matrix.mul_smul, Matrix.smul_mul, mul_add, add_mul, Matrix.mul_one, hgR x]
  have hProjM : ∀ x, Vibe.Base.LA.invProjMinus (chdGaugeTransLocal g A x) =
      g x * Vibe.Base.LA.invProjMinus (A x) * (g x)ᴴ := by
    intro x
    unfold Vibe.Base.LA.invProjMinus chdGaugeTransLocal
    rw [Matrix.mul_smul, Matrix.smul_mul, mul_sub, sub_mul, Matrix.mul_one, hgR x]
  have hCovBlock : ∀ (step : V → V) (B : V → V → Matrix (Fin 4) (Fin 4) ℂ),
      (Matrix.of fun (p q : ChdDiracState V) =>
        if p.1 = step q.1 then (g p.1 * B p.1 q.1 * (g q.1)ᴴ) p.2 q.2 else 0) =
      chdDiracGaugeOp g *
        (Matrix.of fun (p q : ChdDiracState V) => if p.1 = step q.1 then B p.1 q.1 p.2 q.2 else 0) *
        (chdDiracGaugeOp g)ᴴ := by
    intro step B
    ext ⟨x, s⟩ ⟨y, t⟩
    rw [Matrix.mul_apply, Fintype.sum_prod_type, Finset.sum_eq_single y]
    · have hLeft : ∀ r : Fin 4,
          (chdDiracGaugeOp g *
            (Matrix.of fun (p q : ChdDiracState V) =>
              if p.1 = step q.1 then B p.1 q.1 p.2 q.2 else 0)) (x, s) (y, r) =
            if x = step y then (g x * B x y) s r else 0 := by
        intro r
        rw [Matrix.mul_apply, Fintype.sum_prod_type, Finset.sum_eq_single x]
        · simp only [chdDiracGaugeOp, chdDiracMassOp, Matrix.of_apply, ↓reduceIte]
          by_cases hxy : x = step y
          · simp only [hxy, ↓reduceIte, Matrix.mul_apply]
          · simp only [hxy, ↓reduceIte, mul_zero, Finset.sum_const_zero]
        · intro z _ hz
          refine Finset.sum_eq_zero fun k _ => ?_
          have hxz : x ≠ z := Ne.symm hz
          simp only [chdDiracGaugeOp, chdDiracMassOp, Matrix.of_apply, hxz, ↓reduceIte, zero_mul]
        · intro h; exact absurd (Finset.mem_univ x) h
      simp_rw [hLeft]
      simp only [Matrix.conjTranspose_apply, chdDiracGaugeOp, chdDiracMassOp, Matrix.of_apply,
        ↓reduceIte]
      by_cases hxy : x = step y
      · simp only [hxy, ↓reduceIte, Matrix.mul_apply, Matrix.conjTranspose_apply]
      · simp only [hxy, ↓reduceIte, zero_mul, Finset.sum_const_zero]
    · intro z _ hz
      refine Finset.sum_eq_zero fun r _ => ?_
      have hyz : y ≠ z := Ne.symm hz
      simp only [Matrix.conjTranspose_apply, chdDiracGaugeOp, chdDiracMassOp, Matrix.of_apply,
        hyz, ↓reduceIte, star_zero, mul_zero]
    · intro h; exact absurd (Finset.mem_univ y) h
  have hPlus :
      chdDiracShiftPlus nbrPlus (chdGaugeTransLocal g A) (chdGaugeTransEdge nbrPlus g Ω_p) =
      chdDiracGaugeOp g * chdDiracShiftPlus nbrPlus A Ω_p * (chdDiracGaugeOp g)ᴴ := by
    have hUnfP :
        chdDiracShiftPlus nbrPlus A Ω_p =
        Matrix.of fun (p q : ChdDiracState V) =>
          if p.1 = nbrPlus q.1 then (Vibe.Base.LA.invProjPlus (A p.1) * Ω_p q.1) p.2 q.2 else 0 := rfl
    rw [hUnfP, ← hCovBlock nbrPlus (fun x y => Vibe.Base.LA.invProjPlus (A x) * Ω_p y)]
    ext ⟨x, s⟩ ⟨y, t⟩
    simp only [chdDiracShiftPlus, Matrix.of_apply]
    by_cases hxy : x = nbrPlus y
    · subst hxy
      simp only [↓reduceIte, hProjP, chdGaugeTransEdge]
      have hMul :
          g (nbrPlus y) * Vibe.Base.LA.invProjPlus (A (nbrPlus y)) * (g (nbrPlus y))ᴴ *
            (g (nbrPlus y) * Ω_p y * (g y)ᴴ) =
          g (nbrPlus y) * (Vibe.Base.LA.invProjPlus (A (nbrPlus y)) * Ω_p y) * (g y)ᴴ := by
        calc g (nbrPlus y) * Vibe.Base.LA.invProjPlus (A (nbrPlus y)) * (g (nbrPlus y))ᴴ *
              (g (nbrPlus y) * Ω_p y * (g y)ᴴ)
            = g (nbrPlus y) * Vibe.Base.LA.invProjPlus (A (nbrPlus y)) *
              ((g (nbrPlus y))ᴴ * g (nbrPlus y)) * Ω_p y * (g y)ᴴ := by
                simp only [Matrix.mul_assoc]
          _ = g (nbrPlus y) * (Vibe.Base.LA.invProjPlus (A (nbrPlus y)) * Ω_p y) * (g y)ᴴ := by
                rw [hgL (nbrPlus y), Matrix.mul_one]
                simp only [Matrix.mul_assoc]
      rw [hMul]
    · simp only [hxy, ↓reduceIte]
  have hMinus :
      chdDiracShiftMinus nbrMinus (chdGaugeTransLocal g A) (chdGaugeTransEdge nbrMinus g Ω_m) =
      chdDiracGaugeOp g * chdDiracShiftMinus nbrMinus A Ω_m * (chdDiracGaugeOp g)ᴴ := by
    have hUnfM :
        chdDiracShiftMinus nbrMinus A Ω_m =
        Matrix.of fun (p q : ChdDiracState V) =>
          if p.1 = nbrMinus q.1 then (Vibe.Base.LA.invProjMinus (A p.1) * Ω_m q.1) p.2 q.2 else 0 := rfl
    rw [hUnfM, ← hCovBlock nbrMinus (fun x y => Vibe.Base.LA.invProjMinus (A x) * Ω_m y)]
    ext ⟨x, s⟩ ⟨y, t⟩
    simp only [chdDiracShiftMinus, Matrix.of_apply]
    by_cases hxy : x = nbrMinus y
    · subst hxy
      simp only [↓reduceIte, hProjM, chdGaugeTransEdge]
      have hMul :
          g (nbrMinus y) * Vibe.Base.LA.invProjMinus (A (nbrMinus y)) * (g (nbrMinus y))ᴴ *
            (g (nbrMinus y) * Ω_m y * (g y)ᴴ) =
          g (nbrMinus y) * (Vibe.Base.LA.invProjMinus (A (nbrMinus y)) * Ω_m y) * (g y)ᴴ := by
        calc g (nbrMinus y) * Vibe.Base.LA.invProjMinus (A (nbrMinus y)) * (g (nbrMinus y))ᴴ *
              (g (nbrMinus y) * Ω_m y * (g y)ᴴ)
            = g (nbrMinus y) * Vibe.Base.LA.invProjMinus (A (nbrMinus y)) *
              ((g (nbrMinus y))ᴴ * g (nbrMinus y)) * Ω_m y * (g y)ᴴ := by
                simp only [Matrix.mul_assoc]
          _ = g (nbrMinus y) * (Vibe.Base.LA.invProjMinus (A (nbrMinus y)) * Ω_m y) * (g y)ᴴ := by
                rw [hgL (nbrMinus y), Matrix.mul_one]
                simp only [Matrix.mul_assoc]
      rw [hMul]
    · simp only [hxy, ↓reduceIte]
  unfold chdDiracShiftOp
  rw [hPlus, hMinus, mul_add, add_mul]

/-- Headline Theorem 2 (Genuine 4-Component Curved Split-Step Dirac Walk Unitarity, Local `Spin(4)`
    Frame-Gauge Covariance, Chirality-Mixing Dirac Mass `exp(-i m β)` & Untwisted Control):
    1. Exact Dirac velocity and mass algebra `(α_μ)ᴴ = α_μ`, `{α_μ, α_ν} = 2 δ_{μν} I_4`,
       `βᴴ = β`, `β^2 = I_4`, `{β, α_μ} = 0`, `{β, γ_5} = 0`, and genuine chirality mixing
       `‖P_R exp(-i m β) P_L‖_F^2 = 2 sin(m)^2` (`= 0` at `m = 0`, nonzero whenever `sin m ≠ 0`,
       explicitly `= 2` at `m = π/2`).
    2. Exact global unitarity `Wᴴ * W = 1` and `W * Wᴴ = 1` for the genuine split-step curved Dirac
       walk `W(A, Ω, m) = T(A, Ω) * exp(-i m β) * T(A, Ω)` coupling local velocity projectors
       `P_±(A x)` to unitary `Spin(4)` edge connections `Ω`, together with exact local `Spin(4)`
       frame-gauge covariance `W(A^g, Ω^g, m) = G * W(A, Ω, m) * Gᴴ` for every local unitary frame
       rotation `g : V → Spin(4)` commuting with `β`.
    3. Explicit negative control on `V = Fin 3`: the untwisted flat connection `Ω_flat = I_4` FAILS
       local `Spin(4)` frame covariance under the non-uniform `Spin(4)` rotation
       `g(0) = I_4`, `g(1) = α_1 α_2`, `g(2) = I_4` (which preserves `A = α_0` and `β`). -/
theorem thm_chd_curved_spin_connection_walk_unitarity :
    ((∀ μ : Fin 4, (chdAlpha μ)ᴴ = chdAlpha μ) ∧
      (∀ μ ν : Fin 4,
        chdAlpha μ * chdAlpha ν + chdAlpha ν * chdAlpha μ =
          ((2 * Vibe.Base.D4.deltaR μ ν : ℝ) : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ)) ∧
      chdBetaᴴ = chdBeta ∧
      chdBeta * chdBeta = 1 ∧
      (∀ μ : Fin 4, chdBeta * chdAlpha μ + chdAlpha μ * chdBeta = 0) ∧
      chdBeta * chdGamma5 + chdGamma5 * chdBeta = 0 ∧
      (∀ m : ℝ,
        (chdDiracMassCoin m)ᴴ * chdDiracMassCoin m = 1 ∧
        chdDiracMassCoin m * (chdDiracMassCoin m)ᴴ = 1 ∧
        Vibe.Base.LA.frobSqC
          (Vibe.Base.LA.invProjMinus chdGamma5 * chdDiracMassCoin m *
            Vibe.Base.LA.invProjPlus chdGamma5) = 2 * Real.sin m ^ 2) ∧
      Vibe.Base.LA.invProjMinus chdGamma5 * chdDiracMassCoin 0 *
        Vibe.Base.LA.invProjPlus chdGamma5 = 0 ∧
      (∀ m : ℝ, Real.sin m ≠ 0 →
        Vibe.Base.LA.invProjMinus chdGamma5 * chdDiracMassCoin m *
          Vibe.Base.LA.invProjPlus chdGamma5 ≠ 0)) ∧
    (∀ {V : Type} [Fintype V] [DecidableEq V]
        (nbrPlus nbrMinus : V → V)
        (A : V → Matrix (Fin 4) (Fin 4) ℂ)
        (Ω_p Ω_m : V → Matrix (Fin 4) (Fin 4) ℂ) (m : ℝ),
      (∀ x, nbrMinus (nbrPlus x) = x) →
      (∀ x, nbrPlus (nbrMinus x) = x) →
      (∀ x, (A x)ᴴ = A x) →
      (∀ x, A x * A x = 1) →
      (∀ x, (Ω_p x)ᴴ * Ω_p x = 1) →
      (∀ x, Ω_p x * (Ω_p x)ᴴ = 1) →
      (∀ x, Ω_m (nbrPlus x) = (Ω_p x)ᴴ) →
      (∀ x, Ω_p x * A x = A (nbrPlus x) * Ω_p x) →
      let M := fun _ : V => chdDiracMassCoin m
      let W := chdCurvedDiracWalkOp nbrPlus nbrMinus A Ω_p Ω_m M
      Wᴴ * W = 1 ∧ W * Wᴴ = 1 ∧
      (∀ g : V → Matrix (Fin 4) (Fin 4) ℂ,
        (∀ x, (g x)ᴴ * g x = 1) → (∀ x, g x * (g x)ᴴ = 1) →
        (∀ x, g x * chdBeta = chdBeta * g x) →
        chdCurvedDiracWalkOp nbrPlus nbrMinus
          (chdGaugeTransLocal g A)
          (chdGaugeTransEdge nbrPlus g Ω_p)
          (chdGaugeTransEdge nbrMinus g Ω_m) M =
        chdDiracGaugeOp g * W * (chdDiracGaugeOp g)ᴴ)) ∧
    (let nbrPlus3 : Fin 3 → Fin 3 := fun x => x + 1
     let nbrMinus3 : Fin 3 → Fin 3 := fun x => x - 1
     let A0 : Fin 3 → Matrix (Fin 4) (Fin 4) ℂ := fun _ => chdAlpha 0
     let Ω_flat : Fin 3 → Matrix (Fin 4) (Fin 4) ℂ := fun _ => 1
     let g_spin4 : Fin 3 → Matrix (Fin 4) (Fin 4) ℂ :=
       fun x => if x = 1 then chdAlpha 1 * chdAlpha 2 else 1
     let W_flat := chdCurvedDiracWalkOp nbrPlus3 nbrMinus3 A0 Ω_flat Ω_flat (fun _ => chdDiracMassCoin 0)
     (∀ x, (g_spin4 x)ᴴ * g_spin4 x = 1 ∧ g_spin4 x * (g_spin4 x)ᴴ = 1 ∧
       g_spin4 x * chdBeta = chdBeta * g_spin4 x ∧ chdGaugeTransLocal g_spin4 A0 x = A0 x) ∧
     W_flat ≠ chdDiracGaugeOp g_spin4 * W_flat * (chdDiracGaugeOp g_spin4)ᴴ) := by
  have hMix0 : Vibe.Base.LA.invProjMinus chdGamma5 * chdDiracMassCoin 0 *
      Vibe.Base.LA.invProjPlus chdGamma5 = 0 := by
    rw [← Vibe.Base.LA.frobSqC_eq_zero_iff, chd_diracMassCoin_chirality_mixing 0]
    simp
  have hMixNe : ∀ m : ℝ, Real.sin m ≠ 0 →
      Vibe.Base.LA.invProjMinus chdGamma5 * chdDiracMassCoin m *
        Vibe.Base.LA.invProjPlus chdGamma5 ≠ 0 := by
    intro m hSin hEq
    have hFrob := chd_diracMassCoin_chirality_mixing m
    rw [hEq, Vibe.Base.LA.frobSqC_zero] at hFrob
    exact hSin (sq_eq_zero_iff.mp (by linarith))
  refine ⟨⟨chd_alpha_herm, chd_alpha_anticomm, chd_beta_herm, chd_beta_sq,
      chd_beta_anticomm_alpha, chd_beta_anticomm_gamma5,
      fun m => ⟨(chd_diracMassCoin_unitary m).1, (chd_diracMassCoin_unitary m).2,
        chd_diracMassCoin_chirality_mixing m⟩,
      hMix0, hMixNe⟩, ?_, ?_⟩
  · intro V _ _ nbrPlus nbrMinus A Ω_p Ω_m m hPM hMP hAHerm hASq hΩpL hΩpR hRev hInterP
    dsimp only
    set T := chdDiracShiftOp nbrPlus nbrMinus A Ω_p Ω_m
    set M := fun _ : V => chdDiracMassCoin m
    set Mop := chdDiracMassOp M
    obtain ⟨hTL, hTR⟩ := chd_diracShiftOp_unitary nbrPlus nbrMinus hPM hMP A hAHerm hASq
      Ω_p Ω_m hΩpL hΩpR hRev hInterP
    obtain ⟨hML, hMR⟩ := chd_diracMassOp_unitary M
      (fun _ => (chd_diracMassCoin_unitary m).1) (fun _ => (chd_diracMassCoin_unitary m).2)
    refine ⟨?_, ?_, ?_⟩
    · change (T * Mop * T)ᴴ * (T * Mop * T) = 1
      rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_mul]
      calc Tᴴ * (Mopᴴ * Tᴴ) * (T * Mop * T)
          = Tᴴ * Mopᴴ * (Tᴴ * T) * Mop * T := by simp only [Matrix.mul_assoc]
        _ = Tᴴ * (Mopᴴ * Mop) * T := by rw [hTL, Matrix.mul_one]; simp only [Matrix.mul_assoc]
        _ = Tᴴ * T := by rw [hML, Matrix.mul_one]
        _ = 1 := hTL
    · change (T * Mop * T) * (T * Mop * T)ᴴ = 1
      rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_mul]
      calc T * Mop * T * (Tᴴ * (Mopᴴ * Tᴴ))
          = T * Mop * (T * Tᴴ) * Mopᴴ * Tᴴ := by simp only [Matrix.mul_assoc]
        _ = T * (Mop * Mopᴴ) * Tᴴ := by rw [hTR, Matrix.mul_one]; simp only [Matrix.mul_assoc]
        _ = T * Tᴴ := by rw [hMR, Matrix.mul_one]
        _ = 1 := hTR
    · intro g hgL hgR hgBeta
      obtain ⟨hGL, _⟩ := chd_diracMassOp_unitary g hgL hgR
      have hMFixed : chdGaugeTransLocal g M = M := by
        funext x
        unfold chdGaugeTransLocal M chdDiracMassCoin
        rw [mul_sub, sub_mul, Matrix.mul_smul, Matrix.smul_mul, Matrix.mul_smul, Matrix.smul_mul,
          Matrix.mul_one, hgR x, hgBeta x, Matrix.mul_assoc, hgR x, Matrix.mul_one]
      have hTCov := chd_diracShiftOp_gauge_cov nbrPlus nbrMinus A Ω_p Ω_m g hgL hgR
      have hMCov := chd_diracMassOp_gauge_cov M g
      rw [hMFixed] at hMCov
      set G := chdDiracGaugeOp g
      have hGL' : Gᴴ * G = 1 := hGL
      have hTCov' :
          chdDiracShiftOp nbrPlus nbrMinus (chdGaugeTransLocal g A)
            (chdGaugeTransEdge nbrPlus g Ω_p) (chdGaugeTransEdge nbrMinus g Ω_m) =
          G * T * Gᴴ := hTCov
      have hMCov' : Mop = G * Mop * Gᴴ := hMCov
      calc chdCurvedDiracWalkOp nbrPlus nbrMinus (chdGaugeTransLocal g A)
            (chdGaugeTransEdge nbrPlus g Ω_p) (chdGaugeTransEdge nbrMinus g Ω_m) M
          = (G * T * Gᴴ) * (G * Mop * Gᴴ) * (G * T * Gᴴ) := by
              unfold chdCurvedDiracWalkOp
              rw [hTCov', ← hMCov']
        _ = G * T * (Gᴴ * G) * Mop * (Gᴴ * G) * T * Gᴴ := by simp only [Matrix.mul_assoc]
        _ = G * (T * Mop * T) * Gᴴ := by
              rw [hGL', Matrix.mul_one, Matrix.mul_one]
              simp only [Matrix.mul_assoc]
  · dsimp only
    let nbrPlus3 : Fin 3 → Fin 3 := fun x => x + 1
    let nbrMinus3 : Fin 3 → Fin 3 := fun x => x - 1
    let A0 : Fin 3 → Matrix (Fin 4) (Fin 4) ℂ := fun _ => chdAlpha 0
    let Ω_flat : Fin 3 → Matrix (Fin 4) (Fin 4) ℂ := fun _ => 1
    let S12 : Matrix (Fin 4) (Fin 4) ℂ := chdAlpha 1 * chdAlpha 2
    let g_spin4 : Fin 3 → Matrix (Fin 4) (Fin 4) ℂ := fun x => if x = 1 then S12 else 1
    have hS12_unit : S12ᴴ * S12 = 1 ∧ S12 * S12ᴴ = 1 := by
      constructor
      · unfold S12
        rw [Matrix.conjTranspose_mul, chd_alpha_herm 1, chd_alpha_herm 2]
        calc chdAlpha 2 * chdAlpha 1 * (chdAlpha 1 * chdAlpha 2)
            = chdAlpha 2 * (chdAlpha 1 * chdAlpha 1) * chdAlpha 2 := by simp only [Matrix.mul_assoc]
          _ = chdAlpha 2 * chdAlpha 2 := by rw [chd_alpha_sq 1, Matrix.mul_one]
          _ = 1 := chd_alpha_sq 2
      · unfold S12
        rw [Matrix.conjTranspose_mul, chd_alpha_herm 1, chd_alpha_herm 2]
        calc chdAlpha 1 * chdAlpha 2 * (chdAlpha 2 * chdAlpha 1)
            = chdAlpha 1 * (chdAlpha 2 * chdAlpha 2) * chdAlpha 1 := by simp only [Matrix.mul_assoc]
          _ = chdAlpha 1 * chdAlpha 1 := by rw [chd_alpha_sq 2, Matrix.mul_one]
          _ = 1 := chd_alpha_sq 1
    have hS12_beta : S12 * chdBeta = chdBeta * S12 := by
      have h1 : chdAlpha 1 * chdBeta = -(chdBeta * chdAlpha 1) :=
        eq_neg_of_add_eq_zero_right (chd_beta_anticomm_alpha 1)
      have h2 : chdAlpha 2 * chdBeta = -(chdBeta * chdAlpha 2) :=
        eq_neg_of_add_eq_zero_right (chd_beta_anticomm_alpha 2)
      unfold S12
      calc chdAlpha 1 * chdAlpha 2 * chdBeta
          = chdAlpha 1 * (chdAlpha 2 * chdBeta) := by rw [Matrix.mul_assoc]
        _ = chdAlpha 1 * (-(chdBeta * chdAlpha 2)) := by rw [h2]
        _ = -(chdAlpha 1 * chdBeta) * chdAlpha 2 := by
              simp only [Matrix.mul_neg, Matrix.neg_mul, Matrix.mul_assoc]
        _ = chdBeta * (chdAlpha 1 * chdAlpha 2) := by
              rw [h1, neg_neg, Matrix.mul_assoc]
    have hS12_alpha0 : S12 * chdAlpha 0 = chdAlpha 0 * S12 := by
      have h10 : chdAlpha 1 * chdAlpha 0 = -(chdAlpha 0 * chdAlpha 1) := by
        have h := chd_alpha_anticomm 0 1
        have hd : Vibe.Base.D4.deltaR 0 1 = 0 := by simp [Vibe.Base.D4.deltaR]
        rw [hd, mul_zero, Complex.ofReal_zero, zero_smul] at h
        exact eq_neg_of_add_eq_zero_right h
      have h20 : chdAlpha 2 * chdAlpha 0 = -(chdAlpha 0 * chdAlpha 2) := by
        have h := chd_alpha_anticomm 0 2
        have hd : Vibe.Base.D4.deltaR 0 2 = 0 := by simp [Vibe.Base.D4.deltaR]
        rw [hd, mul_zero, Complex.ofReal_zero, zero_smul] at h
        exact eq_neg_of_add_eq_zero_right h
      unfold S12
      calc chdAlpha 1 * chdAlpha 2 * chdAlpha 0
          = chdAlpha 1 * (chdAlpha 2 * chdAlpha 0) := by rw [Matrix.mul_assoc]
        _ = chdAlpha 1 * (-(chdAlpha 0 * chdAlpha 2)) := by rw [h20]
        _ = -(chdAlpha 1 * chdAlpha 0) * chdAlpha 2 := by
              simp only [Matrix.mul_neg, Matrix.neg_mul, Matrix.mul_assoc]
        _ = chdAlpha 0 * (chdAlpha 1 * chdAlpha 2) := by
              rw [h10, neg_neg, Matrix.mul_assoc]
    have hg0 :
        (g_spin4 (0 : Fin 3))ᴴ * g_spin4 (0 : Fin 3) = 1 ∧
        g_spin4 (0 : Fin 3) * (g_spin4 (0 : Fin 3))ᴴ = 1 ∧
        g_spin4 (0 : Fin 3) * chdBeta = chdBeta * g_spin4 (0 : Fin 3) ∧
        chdGaugeTransLocal g_spin4 A0 (0 : Fin 3) = A0 (0 : Fin 3) := by
      simp [g_spin4, chdGaugeTransLocal, A0]
    have hg1 :
        (g_spin4 (1 : Fin 3))ᴴ * g_spin4 (1 : Fin 3) = 1 ∧
        g_spin4 (1 : Fin 3) * (g_spin4 (1 : Fin 3))ᴴ = 1 ∧
        g_spin4 (1 : Fin 3) * chdBeta = chdBeta * g_spin4 (1 : Fin 3) ∧
        chdGaugeTransLocal g_spin4 A0 (1 : Fin 3) = A0 (1 : Fin 3) := by
      simp only [g_spin4, ↓reduceIte, chdGaugeTransLocal, A0]
      refine ⟨hS12_unit.1, hS12_unit.2, hS12_beta, ?_⟩
      rw [hS12_alpha0, Matrix.mul_assoc, hS12_unit.2, Matrix.mul_one]
    have hg2 :
        (g_spin4 (2 : Fin 3))ᴴ * g_spin4 (2 : Fin 3) = 1 ∧
        g_spin4 (2 : Fin 3) * (g_spin4 (2 : Fin 3))ᴴ = 1 ∧
        g_spin4 (2 : Fin 3) * chdBeta = chdBeta * g_spin4 (2 : Fin 3) ∧
        chdGaugeTransLocal g_spin4 A0 (2 : Fin 3) = A0 (2 : Fin 3) := by
      simp [g_spin4, chdGaugeTransLocal, A0]
    have hgProps : ∀ x : Fin 3,
        (g_spin4 x)ᴴ * g_spin4 x = 1 ∧ g_spin4 x * (g_spin4 x)ᴴ = 1 ∧
        g_spin4 x * chdBeta = chdBeta * g_spin4 x ∧ chdGaugeTransLocal g_spin4 A0 x = A0 x := by
      intro x
      fin_cases x
      · exact hg0
      · exact hg1
      · exact hg2
    refine ⟨hgProps, ?_⟩
    intro hEq
    have hM0 : chdDiracMassCoin 0 = 1 := by
      unfold chdDiracMassCoin; simp
    have hMassOpId : chdDiracMassOp (fun _ : Fin 3 => chdDiracMassCoin 0) = 1 := by
      ext ⟨x, s⟩ ⟨y, t⟩
      simp only [chdDiracMassOp, Matrix.of_apply, Matrix.one_apply, Prod.mk.injEq, hM0]
      by_cases hxy : x = y <;> by_cases hst : s = t <;> simp [hxy, hst]
    set T0 := chdDiracShiftOp nbrPlus3 nbrMinus3 A0 Ω_flat Ω_flat
    have hW0 : chdCurvedDiracWalkOp nbrPlus3 nbrMinus3 A0 Ω_flat Ω_flat
        (fun _ => chdDiracMassCoin 0) = T0 * T0 := by
      unfold chdCurvedDiracWalkOp
      rw [hMassOpId, Matrix.mul_one]
    rw [hW0] at hEq
    have hEntry := congrArg
      (fun M : Matrix (ChdDiracState (Fin 3)) (ChdDiracState (Fin 3)) ℂ =>
        M ((0 : Fin 3), (0 : Fin 4)) ((1 : Fin 3), (0 : Fin 4)))
      hEq
    have h0p : (0 : Fin 3) ≠ nbrPlus3 0 := by decide
    have h0m : (0 : Fin 3) ≠ nbrMinus3 0 := by decide
    have h1p : (1 : Fin 3) ≠ nbrPlus3 1 := by decide
    have h1m : (1 : Fin 3) ≠ nbrMinus3 1 := by decide
    have h2p : (0 : Fin 3) = nbrPlus3 2 := by decide
    have h2pm : nbrPlus3 2 ≠ nbrMinus3 2 := by decide
    have h21p : (2 : Fin 3) = nbrPlus3 1 := by decide
    have h21pm : nbrPlus3 1 ≠ nbrMinus3 1 := by decide
    have hW01 : ∀ s t : Fin 4,
        (T0 * T0) (0, s) (1, t) = Vibe.Base.LA.invProjPlus (chdAlpha 0) s t := by
      intro s t
      rw [Matrix.mul_apply, Fintype.sum_prod_type, Fin.sum_univ_three]
      have h0 : ∀ r : Fin 4, T0 (0, s) (0, r) = 0 := fun r => by
        simp only [T0, chdDiracShiftOp, Matrix.add_apply, chdDiracShiftPlus, chdDiracShiftMinus,
          Matrix.of_apply, h0p, h0m, ↓reduceIte, add_zero]
      have h1 : ∀ r : Fin 4, T0 (1, r) (1, t) = 0 := fun r => by
        simp only [T0, chdDiracShiftOp, Matrix.add_apply, chdDiracShiftPlus, chdDiracShiftMinus,
          Matrix.of_apply, h1p, h1m, ↓reduceIte, add_zero]
      have h2L : ∀ r : Fin 4, T0 (0, s) (2, r) = Vibe.Base.LA.invProjPlus (chdAlpha 0) s r := fun r => by
        simp only [T0, chdDiracShiftOp, Matrix.add_apply, chdDiracShiftPlus, chdDiracShiftMinus,
          Matrix.of_apply, h2p, h2pm, ↓reduceIte, A0, Ω_flat, Matrix.mul_one, add_zero]
      have h2R : ∀ r : Fin 4, T0 (2, r) (1, t) = Vibe.Base.LA.invProjPlus (chdAlpha 0) r t := fun r => by
        simp only [T0, chdDiracShiftOp, Matrix.add_apply, chdDiracShiftPlus, chdDiracShiftMinus,
          Matrix.of_apply, h21p, h21pm, ↓reduceIte, A0, Ω_flat, Matrix.mul_one, add_zero]
      simp_rw [h0, h1, h2L, h2R, zero_mul, mul_zero, Finset.sum_const_zero, zero_add]
      have hSq := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℂ => M s t)
        (Vibe.Base.LA.invProjPlus_sq (chdAlpha 0) (chd_alpha_sq 0))
      simpa only [Matrix.mul_apply] using hSq
    have hP00 : Vibe.Base.LA.invProjPlus (chdAlpha 0) 0 0 = (1 / 2 : ℂ) := by
      have hA00 : chdAlphaInt 0 0 0 = (0, 0) := by decide
      simp [Vibe.Base.LA.invProjPlus, chdAlpha, hA00, Vibe.Base.Q8.gToC]
    have hLHS : (T0 * T0) (0, 0) (1, 0) = (1 / 2 : ℂ) := by
      rw [hW01 0 0, hP00]
    have hRHS : (chdDiracGaugeOp g_spin4 * (T0 * T0) * (chdDiracGaugeOp g_spin4)ᴴ) (0, 0) (1, 0) =
        -(Complex.I / 2) := by
      rw [Matrix.mul_apply, Fintype.sum_prod_type, Finset.sum_eq_single (1 : Fin 3)]
      · have hL0 : ∀ r : Fin 4,
            (chdDiracGaugeOp g_spin4 * (T0 * T0)) (0, 0) (1, r) =
              Vibe.Base.LA.invProjPlus (chdAlpha 0) 0 r := by
          intro r
          rw [Matrix.mul_apply, Fintype.sum_prod_type, Finset.sum_eq_single (0 : Fin 3)]
          · simp only [chdDiracGaugeOp, chdDiracMassOp, Matrix.of_apply, ↓reduceIte, g_spin4,
              Fin.reduceEq, Matrix.one_apply]
            rw [Finset.sum_eq_single (0 : Fin 4)]
            · simp only [↓reduceIte, one_mul, hW01 0 r]
            · intro k _ hk; simp [Ne.symm hk]
            · intro h; exact absurd (Finset.mem_univ (0 : Fin 4)) h
          · intro z _ hz
            refine Finset.sum_eq_zero fun k _ => ?_
            have hNe : (0 : Fin 3) ≠ z := Ne.symm hz
            simp only [chdDiracGaugeOp, chdDiracMassOp, Matrix.of_apply, hNe, ↓reduceIte, zero_mul]
          · intro h; exact absurd (Finset.mem_univ (0 : Fin 3)) h
        simp_rw [hL0]
        simp only [Matrix.conjTranspose_apply, chdDiracGaugeOp, chdDiracMassOp, Matrix.of_apply,
          ↓reduceIte, g_spin4]
        have hS12_col : ∀ r : Fin 4, star (S12 0 r) = if r = 0 then -Complex.I else 0 := by
          intro r
          have hMul : S12 = Matrix.of fun i j =>
              Vibe.Base.Q8.gToC (chdMat4MulInt (chdAlphaInt 1) (chdAlphaInt 2) i j) := by
            unfold S12 chdAlpha
            exact chd_mat4_of_gToC_mul (chdAlphaInt 1) (chdAlphaInt 2)
          rw [hMul, Matrix.of_apply, ← Vibe.Base.Q8.gToC_conj]
          have h0 : Vibe.Base.Q8.gConj (chdMat4MulInt (chdAlphaInt 1) (chdAlphaInt 2) 0 0) = (0, -1) := by decide
          have h1 : Vibe.Base.Q8.gConj (chdMat4MulInt (chdAlphaInt 1) (chdAlphaInt 2) 0 1) = (0, 0) := by decide
          have h2 : Vibe.Base.Q8.gConj (chdMat4MulInt (chdAlphaInt 1) (chdAlphaInt 2) 0 2) = (0, 0) := by decide
          have h3 : Vibe.Base.Q8.gConj (chdMat4MulInt (chdAlphaInt 1) (chdAlphaInt 2) 0 3) = (0, 0) := by decide
          fin_cases r <;> simp [h0, h1, h2, h3, Vibe.Base.Q8.gToC]
        simp_rw [hS12_col]
        rw [Finset.sum_eq_single (0 : Fin 4)]
        · simp only [↓reduceIte, hP00]
          ring
        · intro r _ hr; simp [hr]
        · intro h; exact absurd (Finset.mem_univ (0 : Fin 4)) h
      · intro z _ hz
        refine Finset.sum_eq_zero fun r _ => ?_
        have hNe : (1 : Fin 3) ≠ z := Ne.symm hz
        simp only [Matrix.conjTranspose_apply, chdDiracGaugeOp, chdDiracMassOp, Matrix.of_apply,
          hNe, ↓reduceIte, star_zero, mul_zero]
      · intro h; exact absurd (Finset.mem_univ (1 : Fin 3)) h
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


/-! ## Section 4: Operator-Level Bochner-Weitzenbock / Lichnerowicz Identity, `H^4` Dichotomy & `D_4` Isotropy -/

/-- General operator-level curved Dirac operator `D = ∑_μ G_μ (-i cov_μ)` for any finite-dimensional
    spinor representation `Fin n` with Clifford frame `G_μ` and covariant derivatives `cov_μ`. -/
noncomputable def chdOpDirac {n : ℕ} (G cov : Fin 4 → Matrix (Fin n) (Fin n) ℂ) :
    Matrix (Fin n) (Fin n) ℂ :=
  ∑ μ : Fin 4, G μ * ((-Complex.I) • cov μ)

/-- General operator-level Bochner (connection) Laplacian `Δ_spinor = ∑_μ cov_μᴴ cov_μ`. -/
noncomputable def chdOpBochner {n : ℕ} (cov : Fin 4 → Matrix (Fin n) (Fin n) ℂ) :
    Matrix (Fin n) (Fin n) ℂ :=
  ∑ μ : Fin 4, (cov μ)ᴴ * cov μ

/-- General operator-level Clifford curvature contraction
    `R_curv(G, cov) = -(1 / 2) ∑_{μ,ν} G_μ G_ν [cov_μ, cov_ν]`. -/
noncomputable def chdOpCurvContraction {n : ℕ} (G cov : Fin 4 → Matrix (Fin n) (Fin n) ℂ) :
    Matrix (Fin n) (Fin n) ℂ :=
  (-(1 / 2 : ℂ)) • ∑ μ : Fin 4, ∑ ν : Fin 4, G μ * G ν * (cov μ * cov ν - cov ν * cov μ)

/-- Exact `Spin(4)` constant-sectional-curvature 2-form `F_{μν}(K) = (K / 4) [γ_μ, γ_ν]`
    for 4D space of constant sectional curvature `K` (`K = -1/R^2` on `H^4`, `K = 0` on flat `R^4`). -/
noncomputable def chdConstCurvForm (K : ℝ) (μ ν : Fin 4) : Matrix (Fin 4) (Fin 4) ℂ :=
  ((K / 4 : ℝ) : ℂ) • (chdGamma μ * chdGamma ν - chdGamma ν * chdGamma μ)

private theorem chd_gamma_sq (μ : Fin 4) : chdGamma μ * chdGamma μ = 1 := by
  have hA := chd_gamma_anticomm μ μ
  unfold Vibe.Base.D4.deltaR at hA
  simp only [↓reduceIte, mul_one, Complex.ofReal_ofNat] at hA
  ext i j
  have hij := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℂ => M i j) hA
  simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul] at hij
  have h2 : (2 : ℂ) * (chdGamma μ * chdGamma μ) i j =
      (2 : ℂ) * (1 : Matrix (Fin 4) (Fin 4) ℂ) i j := by linear_combination hij
  exact mul_left_cancel₀ (by norm_num : (2 : ℂ) ≠ 0) h2

private theorem chd_op_bochner_lichnerowicz {n : ℕ}
    (G cov : Fin 4 → Matrix (Fin n) (Fin n) ℂ)
    (hCl : ∀ μ ν : Fin 4,
      G μ * G ν + G ν * G μ =
        ((2 * Vibe.Base.D4.deltaR μ ν : ℝ) : ℂ) • (1 : Matrix (Fin n) (Fin n) ℂ))
    (hComm : ∀ μ ν : Fin 4, cov μ * G ν = G ν * cov μ)
    (hSkew : ∀ μ : Fin 4, (cov μ)ᴴ = -(cov μ)) :
    chdOpDirac G cov * chdOpDirac G cov =
      chdOpBochner cov + chdOpCurvContraction G cov := by
  set S : Matrix (Fin n) (Fin n) ℂ := ∑ μ : Fin 4, ∑ ν : Fin 4, G μ * G ν * (cov μ * cov ν)
  set K : Matrix (Fin n) (Fin n) ℂ :=
    ∑ μ : Fin 4, ∑ ν : Fin 4, G μ * G ν * (cov μ * cov ν - cov ν * cov μ)
  have hDD : chdOpDirac G cov * chdOpDirac G cov = -S := by
    unfold chdOpDirac
    rw [Matrix.sum_mul]
    have hInner : ∀ μ : Fin 4,
        (G μ * ((-Complex.I) • cov μ)) * (∑ ν : Fin 4, G ν * ((-Complex.I) • cov ν)) =
        ∑ ν : Fin 4, -(G μ * G ν * (cov μ * cov ν)) := by
      intro μ
      rw [Matrix.mul_sum]
      refine Finset.sum_congr rfl fun ν _ => ?_
      simp only [Matrix.mul_smul, Matrix.smul_mul, smul_smul]
      have hI : (-Complex.I) * (-Complex.I) = (-1 : ℂ) := by
        linear_combination Complex.I_sq
      rw [hI, neg_one_smul]
      congr 1
      calc G μ * cov μ * (G ν * cov ν)
          = G μ * (cov μ * G ν) * cov ν := by simp only [Matrix.mul_assoc]
        _ = G μ * (G ν * cov μ) * cov ν := by rw [hComm μ ν]
        _ = G μ * G ν * (cov μ * cov ν) := by simp only [Matrix.mul_assoc]
    simp_rw [hInner, Finset.sum_neg_distrib]
    rfl
  have hFirst :
      (∑ μ : Fin 4, ∑ ν : Fin 4, (G μ * G ν + G ν * G μ) * (cov μ * cov ν)) =
      ∑ μ : Fin 4, (2 : ℂ) • (cov μ * cov μ) := by
    refine Finset.sum_congr rfl fun μ _ => ?_
    have hInner : ∀ ν : Fin 4,
        (G μ * G ν + G ν * G μ) * (cov μ * cov ν) =
        if μ = ν then (2 : ℂ) • (cov μ * cov μ) else 0 := by
      intro ν
      rw [hCl μ ν, Matrix.smul_mul, Matrix.one_mul]
      unfold Vibe.Base.D4.deltaR
      by_cases h : μ = ν
      · subst h
        simp only [↓reduceIte, mul_one, Complex.ofReal_ofNat]
      · simp only [h, ↓reduceIte, mul_zero, Complex.ofReal_zero, zero_smul]
    simp_rw [hInner]
    simp only [Finset.sum_ite_eq, Finset.mem_univ, ↓reduceIte]
  have hSComm : S = ∑ μ : Fin 4, ∑ ν : Fin 4, G ν * G μ * (cov ν * cov μ) :=
    Finset.sum_comm
  have h2S : S + S = (∑ μ : Fin 4, (2 : ℂ) • (cov μ * cov μ)) + K := by
    have hPair : ∀ μ : Fin 4,
        (∑ ν : Fin 4, G μ * G ν * (cov μ * cov ν)) + (∑ ν : Fin 4, G ν * G μ * (cov ν * cov μ)) =
        (∑ ν : Fin 4, (G μ * G ν + G ν * G μ) * (cov μ * cov ν)) +
        (∑ ν : Fin 4, G ν * G μ * (cov ν * cov μ - cov μ * cov ν)) := by
      intro μ
      rw [← Finset.sum_add_distrib, ← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun ν _ => ?_
      rw [add_mul, mul_sub]
      ext i j
      simp only [Matrix.add_apply, Matrix.sub_apply]
      ring
    calc S + S
        = (∑ μ : Fin 4, ∑ ν : Fin 4, G μ * G ν * (cov μ * cov ν)) +
          (∑ μ : Fin 4, ∑ ν : Fin 4, G ν * G μ * (cov ν * cov μ)) :=
            congrArg (S + ·) hSComm
      _ = ∑ μ : Fin 4,
            ((∑ ν : Fin 4, G μ * G ν * (cov μ * cov ν)) +
             (∑ ν : Fin 4, G ν * G μ * (cov ν * cov μ))) :=
            (Finset.sum_add_distrib).symm
      _ = (∑ μ : Fin 4, ∑ ν : Fin 4, (G μ * G ν + G ν * G μ) * (cov μ * cov ν)) +
          (∑ μ : Fin 4, ∑ ν : Fin 4, G ν * G μ * (cov ν * cov μ - cov μ * cov ν)) := by
            simp_rw [hPair]
            exact Finset.sum_add_distrib
      _ = (∑ μ : Fin 4, (2 : ℂ) • (cov μ * cov μ)) + K := by
            rw [hFirst]
            congr 1
            exact Finset.sum_comm
  have hBoch :
      -(∑ μ : Fin 4, (2 : ℂ) • (cov μ * cov μ)) = (2 : ℂ) • chdOpBochner cov := by
    unfold chdOpBochner
    ext i j
    simp only [Fin.sum_univ_four, hSkew, Matrix.neg_mul, Matrix.neg_apply, Matrix.add_apply,
      Matrix.smul_apply, smul_eq_mul]
    ring
  ext i j
  have hDDIJ := congrArg (fun M : Matrix (Fin n) (Fin n) ℂ => M i j) hDD
  have h2SIJ := congrArg (fun M : Matrix (Fin n) (Fin n) ℂ => M i j) h2S
  have hBochIJ := congrArg (fun M : Matrix (Fin n) (Fin n) ℂ => M i j) hBoch
  simp only [Matrix.neg_apply, Matrix.add_apply, Matrix.smul_apply, smul_eq_mul] at hDDIJ h2SIJ hBochIJ
  have hCurvIJ : (chdOpCurvContraction G cov) i j = (-(1 / 2 : ℂ)) * K i j := by
    change ((-(1 / 2 : ℂ)) • K) i j = (-(1 / 2 : ℂ)) * K i j
    rw [Matrix.smul_apply, smul_eq_mul]
  simp only [Matrix.add_apply, hCurvIJ]
  have h2 : (2 : ℂ) * (chdOpDirac G cov * chdOpDirac G cov) i j =
      (2 : ℂ) * (chdOpBochner cov i j + (-(1 / 2 : ℂ)) * K i j) := by
    linear_combination 2 * hDDIJ - h2SIJ + hBochIJ
  exact mul_left_cancel₀ (by norm_num : (2 : ℂ) ≠ 0) h2

private theorem chd_constCurvForm_contraction (K : ℝ) :
    (-(1 / 2 : ℂ)) • (∑ μ : Fin 4, ∑ ν : Fin 4, chdGamma μ * chdGamma ν * chdConstCurvForm K μ ν) =
      ((3 * K : ℝ) : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
  have hTerm : ∀ μ ν : Fin 4,
      chdGamma μ * chdGamma ν * chdConstCurvForm K μ ν =
      if μ = ν then (0 : Matrix (Fin 4) (Fin 4) ℂ) else ((-(K / 2 : ℝ) : ℂ)) • 1 := by
    intro μ ν
    unfold chdConstCurvForm
    by_cases h : μ = ν
    · subst h
      simp only [↓reduceIte, sub_self, smul_zero, mul_zero]
    · simp only [h, ↓reduceIte]
      have hAnti := chd_gamma_anticomm μ ν
      unfold Vibe.Base.D4.deltaR at hAnti
      simp only [h, ↓reduceIte, mul_zero, Complex.ofReal_zero, zero_smul] at hAnti
      have hSwap : chdGamma ν * chdGamma μ = -(chdGamma μ * chdGamma ν) :=
        eq_neg_of_add_eq_zero_left (by rw [add_comm]; exact hAnti)
      have hSq : chdGamma μ * chdGamma ν * (chdGamma μ * chdGamma ν) =
          -(1 : Matrix (Fin 4) (Fin 4) ℂ) := by
        calc chdGamma μ * chdGamma ν * (chdGamma μ * chdGamma ν)
            = chdGamma μ * (chdGamma ν * chdGamma μ) * chdGamma ν := by simp only [Matrix.mul_assoc]
          _ = chdGamma μ * (-(chdGamma μ * chdGamma ν)) * chdGamma ν := by rw [hSwap]
          _ = -((chdGamma μ * chdGamma μ) * (chdGamma ν * chdGamma ν)) := by
                simp only [Matrix.mul_neg, Matrix.neg_mul, Matrix.mul_assoc]
          _ = -1 := by rw [chd_gamma_sq μ, chd_gamma_sq ν, Matrix.one_mul]
      rw [hSwap, sub_neg_eq_add, Matrix.mul_smul, mul_add, hSq]
      ext i j
      simp only [Matrix.smul_apply, Matrix.add_apply, Matrix.neg_apply, smul_eq_mul,
        Complex.ofReal_div, Complex.ofReal_ofNat]
      ring
  simp_rw [hTerm]
  ext i j
  simp only [Fin.sum_univ_four, Fin.reduceEq, ↓reduceIte, Matrix.smul_apply, Matrix.add_apply,
    Matrix.zero_apply, smul_eq_mul, Complex.ofReal_div, Complex.ofReal_mul, Complex.ofReal_ofNat]
  ring

private theorem chd_c4_plaquette_curv_contraction (θ : ℝ) :
    -(chdSigma01 * ((-(Real.sin (θ / 2) : ℝ) : ℂ) • chdSigma01)) =
      ((-(Real.sin (θ / 2) : ℝ) : ℂ)) • (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
  rw [Matrix.mul_smul, chd_sigma01_sq, smul_neg, neg_neg]

/-- Continuum `H^4` algebraic counterpart: exact scalar curvature
    `R_scal(H^4, R) = -d(d-1)/R^2 = -12/R^2` of 4D hyperbolic space `H^4` (`K = -1/R^2`). -/
noncomputable def chdH4ScalarCurv (R : ℝ) : ℝ :=
  -(4 * (4 - 1) : ℝ) / R ^ 2

/-- Continuum `H^4` algebraic counterpart: exact McKean (1970) scalar Laplacian spectral bottom
    `λ_0(H^4, R) = (d-1)^2 / (4 R^2) = 9/(4 R^2)`. -/
noncomputable def chdH4McKeanBottom (R : ℝ) : ℝ :=
  ((4 - 1 : ℝ) ^ 2) / (4 * R ^ 2)

/-- Continuum `H^4` algebraic counterpart: massive Dirac squared dispersion on `H^4`
    (`E_Dirac(p, m)^2 = p^2 + m^2`, gapless at `m = 0` because the Lichnerowicz term
    `R_scal/4 = -3/R^2` cancels the spinor Bochner bottom `3/R^2`). -/
def chdH4DiracEnergySq (p m : ℝ) : ℝ :=
  p ^ 2 + m ^ 2

/-- Continuum `H^4` algebraic counterpart: massive scalar squared dispersion on `H^4`
    (`E_scalar(p, m, R)^2 = p^2 + λ_0(H^4) + m^2`, retaining the geometric McKean gap `3/(2 R)`). -/
noncomputable def chdH4ScalarEnergySq (p m R : ℝ) : ℝ :=
  p ^ 2 + chdH4McKeanBottom R + m ^ 2

/-- Headline Theorem 4 (Operator-Level Bochner-Weitzenbock / Lichnerowicz Identity, Exact `4 x 4`
    Curvature Contraction, Continuum `H^4` Spectral Dichotomy Counterparts & `D_4` Isotropy):
    1. Exact operator-level discrete Bochner-Weitzenbock / Lichnerowicz identity for ANY dimension
       `n : ℕ`, Clifford frame `Γ_μ`, and metric-compatible skew-Hermitian covariant derivatives
       `∇_μ` (`[∇_μ, Γ_ν] = 0`, `∇_μᴴ = -∇_μ`):
       `D^2 = ∑_μ ∇_μᴴ ∇_μ - (1/2) ∑_{μ,ν} Γ_μ Γ_ν [∇_μ, ∇_ν]`.
    2. Exact `4 x 4` spinor curvature contraction for constant sectional curvature `K`:
       `-(1/2) ∑_{μ,ν} γ_μ γ_ν F_{μν}(K) = 3 K I_4`, specializing to `-(3/R^2) I_4 = (R_scal/4) I_4`
       in negative curvature `K = -1/R^2` (`H^4`) and `0` in flat space `K = 0`, together with the
       explicit `C_4` plaquette curvature witness `-(σ_01 * (-sin(θ/2) σ_01)) = -sin(θ/2) I_4`
       (strictly negative `-(√3/2) I_4` at the `{3,4,3,4}` square angle `θ = 2π/3`, `0` at `θ = 0`).
    3. Continuum `H^4` algebraic counterparts: `R_scal = -12/R^2`, `R_scal/4 = -3/R^2`,
       McKean scalar bottom `λ_0(H^4) = 9/(4 R^2) > 0` (`√λ_0 = 3/(2 R)`), Lichnerowicz
       cancellation `3/R^2 + R_scal/4 = 0`, and `E_scalar(0,0,R)^2 - E_Dirac(0,0)^2 = 9/(4 R^2) > 0`.
    4. Exact `D_4` 2nd-moment and 4th-moment `SO(4)` isotropy via `Vibe.Base.D4.root24_sum_dot_sq`
       and `Vibe.Base.D4.root24_sum_dot_pow4`. -/
theorem thm_chd_lichnerowicz_dirac_vs_scalar_h4_dichotomy :
    (∀ (n : ℕ) (G cov : Fin 4 → Matrix (Fin n) (Fin n) ℂ),
      (∀ μ ν : Fin 4,
        G μ * G ν + G ν * G μ =
          ((2 * Vibe.Base.D4.deltaR μ ν : ℝ) : ℂ) • (1 : Matrix (Fin n) (Fin n) ℂ)) →
      (∀ μ ν : Fin 4, cov μ * G ν = G ν * cov μ) →
      (∀ μ : Fin 4, (cov μ)ᴴ = -(cov μ)) →
      chdOpDirac G cov * chdOpDirac G cov =
        chdOpBochner cov + chdOpCurvContraction G cov) ∧
    ((∀ K : ℝ,
      (-(1 / 2 : ℂ)) •
          (∑ μ : Fin 4, ∑ ν : Fin 4, chdGamma μ * chdGamma ν * chdConstCurvForm K μ ν) =
        ((3 * K : ℝ) : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ)) ∧
      (∀ R : ℝ, 0 < R →
        (-(1 / 2 : ℂ)) •
            (∑ μ : Fin 4, ∑ ν : Fin 4,
              chdGamma μ * chdGamma ν * chdConstCurvForm (-(1 / R ^ 2)) μ ν) =
          ((chdH4ScalarCurv R / 4 : ℝ) : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ)) ∧
      ((-(1 / 2 : ℂ)) •
          (∑ μ : Fin 4, ∑ ν : Fin 4, chdGamma μ * chdGamma ν * chdConstCurvForm 0 μ ν) = 0) ∧
      (∀ θ : ℝ,
        -(chdSigma01 * ((-(Real.sin (θ / 2) : ℝ) : ℂ) • chdSigma01)) =
          ((-(Real.sin (θ / 2) : ℝ) : ℂ)) • (1 : Matrix (Fin 4) (Fin 4) ℂ)) ∧
      (-(chdSigma01 * ((-(Real.sin ((2 * Real.pi / 3) / 2) : ℝ) : ℂ) • chdSigma01)) =
        ((-(Real.sqrt 3 / 2 : ℝ) : ℂ)) • (1 : Matrix (Fin 4) (Fin 4) ℂ) ∧
        -(Real.sqrt 3 / 2 : ℝ) < 0)) ∧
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
  refine ⟨fun _ G cov hCl hComm hSkew => chd_op_bochner_lichnerowicz G cov hCl hComm hSkew,
    ⟨chd_constCurvForm_contraction, ?_, ?_, chd_c4_plaquette_curv_contraction, ?_⟩,
    fun R hR => ?_,
    fun k => ⟨Vibe.Base.D4.root24_sum_dot_sq k, Vibe.Base.D4.root24_sum_dot_pow4 k⟩⟩
  · intro R _
    rw [chd_constCurvForm_contraction]
    congr 2
    unfold chdH4ScalarCurv
    ring
  · rw [chd_constCurvForm_contraction]
    simp
  · constructor
    · rw [chd_c4_plaquette_curv_contraction]
      have hArg : 2 * Real.pi / 3 / 2 = Real.pi / 3 := by ring
      rw [hArg, Real.sin_pi_div_three]
    · have hS3 : 0 < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
      linarith
  · have hScal : chdH4ScalarCurv R = -12 / R ^ 2 := by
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
        rw [hMcK,
          show (0 : ℝ) ^ 2 + 9 / (4 * R ^ 2) + 0 ^ 2 - (0 ^ 2 + 0 ^ 2) = 9 / (4 * R ^ 2) by ring]
        positivity⟩


/-! ## Section 5: Flat-Limit `κ = a / R_H → 0` Frobenius & `4 x 4` Dirac Symbol Dispersion Convergence -/

/-- Flat 4D `D_4` unit-hop kinetic dispersion symbol
    `K_flat(a, k) = (1 / (3 a^2)) ∑_{r : Fin 24} (1 - cos(a (u_r · k)))`
    (`u_r = r / √2`, exact `c = 1` IR limit `|k|^2`). -/
noncomputable def chdFlatD4Kinetic (a : ℝ) (k : Fin 4 → ℝ) : ℝ :=
  (1 / (3 * a ^ 2)) * ∑ r : Fin 24, (1 - Real.cos (a * ∑ μ : Fin 4, chdUnitRoot r μ * k μ))

/-- Unit positive `D_4` root axis `u_d = posRoot d / √2` (`d : Fin 12`, `‖u_d‖ = 1`). -/
noncomputable def chdPosUnitRoot (d : Fin 12) (μ : Fin 4) : ℝ :=
  (Vibe.Base.D4.posRoot d μ : ℝ) * Vibe.Base.LA.invSqrt2R

/-- Effective lattice momentum vector `p_flat(a, k)` extracted from the 12-axis `D_4` Dirac
    operator symbol: `p_flat(a, k)_μ = (1 / (3 a)) ∑_{d : Fin 12} sin(a (u_d · k)) u_{d, μ}`. -/
noncomputable def chdLatticeDiracMom (a : ℝ) (k : Fin 4 → ℝ) (μ : Fin 4) : ℝ :=
  (1 / (3 * a)) * ∑ d : Fin 12,
    Real.sin (a * ∑ ν : Fin 4, chdPosUnitRoot d ν * k ν) * chdPosUnitRoot d μ

/-- Actual `4 x 4` flat `D_4` massive Dirac operator symbol built from the 12 antipodal `D_4`
    directional velocity operators `u_d · α` and chirality-mixing mass `m β`:
    `H_flat(a, m, k) = m β + (1 / (3 a)) ∑_{d : Fin 12} sin(a (u_d · k)) (u_d · α)`. -/
noncomputable def chdFlatDiracSymbol (a m : ℝ) (k : Fin 4 → ℝ) : Matrix (Fin 4) (Fin 4) ℂ :=
  (m : ℂ) • chdBeta +
    ((1 / (3 * a) : ℝ) : ℂ) •
      ∑ d : Fin 12,
        ((Real.sin (a * ∑ ν : Fin 4, chdPosUnitRoot d ν * k ν) : ℝ) : ℂ) •
          chdAlphaSlash (chdPosUnitRoot d)

/-- `Spin(4)` curvature holonomy in the Dirac velocity basis `(α_0, α_1)`:
    `U_α(κ) = cos(κ / 2) I_4 + sin(κ / 2) α_0 α_1`. -/
noncomputable def chdSpinHolonomyAlpha (κ : ℝ) : Matrix (Fin 4) (Fin 4) ℂ :=
  ((Real.cos (κ / 2) : ℝ) : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) +
    ((Real.sin (κ / 2) : ℝ) : ℂ) • (chdAlpha 0 * chdAlpha 1)

/-- Effective curved lattice momentum `p_curv(a, κ, k)` arising from symmetrized `Spin(4)`
    curvature dressing of `p_flat(a, k) · α`. -/
noncomputable def chdCurvedDiracMom (a κ : ℝ) (k : Fin 4 → ℝ) (μ : Fin 4) : ℝ :=
  if μ = 0 then
    Real.cos (κ / 2) * chdLatticeDiracMom a k 0 + Real.sin (κ / 2) * chdLatticeDiracMom a k 1
  else if μ = 1 then
    -Real.sin (κ / 2) * chdLatticeDiracMom a k 0 + Real.cos (κ / 2) * chdLatticeDiracMom a k 1
  else if μ = 2 then
    Real.cos (κ / 2) * chdLatticeDiracMom a k 2
  else
    Real.cos (κ / 2) * chdLatticeDiracMom a k 3

/-- Actual `4 x 4` curved `Spin(4)`-dressed `D_4` Dirac operator symbol with chirality-mixing mass
    `m β`:
    `H_curv(a, κ, m, k) = m β + (1 / 2) (U_α(κ) (p_flat · α) + (p_flat · α) U_α(κ)ᴴ)`. -/
noncomputable def chdCurvedDiracSymbol (a κ m : ℝ) (k : Fin 4 → ℝ) : Matrix (Fin 4) (Fin 4) ℂ :=
  (m : ℂ) • chdBeta +
    ((1 / 2 : ℝ) : ℂ) •
      (chdSpinHolonomyAlpha κ * chdAlphaSlash (chdLatticeDiracMom a k) +
       chdAlphaSlash (chdLatticeDiracMom a k) * (chdSpinHolonomyAlpha κ)ᴴ)

/-- Squared energy dispersion `E_curv(a, κ, m, k)^2 = Re(Tr(H_curv^2)) / 4` extracted directly from
    the `4 x 4` curved Dirac operator symbol `chdCurvedDiracSymbol`. -/
noncomputable def chdDiracSymbolDispSq (a κ m : ℝ) (k : Fin 4 → ℝ) : ℝ :=
  (Matrix.trace (chdCurvedDiracSymbol a κ m k * chdCurvedDiracSymbol a κ m k)).re / 4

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

private theorem chd_sin_bounds (x : ℝ) :
    Real.sin x ^ 2 ≤ x ^ 2 ∧
    (Real.sin x - x) ^ 2 ≤ x ^ 4 / 3 ∧
    -(x ^ 4 / 6) ≤ (Real.sin x - x) * x ∧
    (Real.sin x - x) * x ≤ 0 := by
  have hCosLe1 : ∀ t : ℝ, Real.cos t ≤ 1 := fun t => by
    have h := Real.sin_sq_add_cos_sq t
    nlinarith [sq_nonneg (Real.sin t)]
  have hCosGeNeg1 : ∀ t : ℝ, -1 ≤ Real.cos t := fun t => by
    have h := Real.sin_sq_add_cos_sq t
    nlinarith [sq_nonneg (Real.sin t)]
  have hg1 : ∀ t : ℝ, 0 ≤ t → 0 ≤ t - Real.sin t :=
    chd_nonneg_of_hasDerivAt_nonneg
      (fun t => t - Real.sin t) (fun t => 1 - Real.cos t) (by simp)
      (fun t => (hasDerivAt_id t).sub (Real.hasDerivAt_sin t))
      (fun t _ => by linarith [hCosLe1 t])
  have hg1p : ∀ t : ℝ, 0 ≤ t → 0 ≤ t + Real.sin t :=
    chd_nonneg_of_hasDerivAt_nonneg
      (fun t => t + Real.sin t) (fun t => 1 + Real.cos t) (by simp)
      (fun t => (hasDerivAt_id t).add (Real.hasDerivAt_sin t))
      (fun t _ => by linarith [hCosGeNeg1 t])
  have hg3 : ∀ t : ℝ, 0 ≤ t → 0 ≤ Real.sin t - t + t ^ 3 / 6 :=
    chd_nonneg_of_hasDerivAt_nonneg
      (fun t => Real.sin t - t + t ^ 3 / 6) (fun t => t ^ 2 / 2 - (1 - Real.cos t)) (by simp)
      (fun t => by
        have h := ((Real.hasDerivAt_sin t).sub (hasDerivAt_id t)).add
          ((hasDerivAt_pow 3 t).div_const 6)
        refine h.congr_deriv ?_
        simp only [Nat.cast_ofNat, Nat.reduceSub]; ring)
      (fun t _ => (chd_one_sub_cos_bounds t).1)
  by_cases hx : 0 ≤ x
  · have hSub := hg1 x hx
    have hAdd := hg1p x hx
    have hCub := hg3 x hx
    have hSq : Real.sin x ^ 2 ≤ x ^ 2 := by nlinarith
    have hX3 : 0 ≤ x ^ 3 / 6 := by positivity
    have hMul : (x - Real.sin x) * (x - Real.sin x) ≤ (x ^ 3 / 6) * (2 * x) :=
      mul_le_mul (by linarith) (by linarith) hSub hX3
    have hSqDiff : (Real.sin x - x) ^ 2 ≤ x ^ 4 / 3 := by
      linarith [show (Real.sin x - x) ^ 2 = (x - Real.sin x) * (x - Real.sin x) by ring,
        show (x ^ 3 / 6) * (2 * x) = x ^ 4 / 3 by ring]
    have hProd : (x - Real.sin x) * x ≤ (x ^ 3 / 6) * x :=
      mul_le_mul_of_nonneg_right (by linarith) hx
    have hProdLo : -(x ^ 4 / 6) ≤ (Real.sin x - x) * x := by
      linarith [show (x ^ 3 / 6) * x = x ^ 4 / 6 by ring,
        show (x - Real.sin x) * x = -((Real.sin x - x) * x) by ring]
    have hProdHi : (Real.sin x - x) * x ≤ 0 := by
      have h0 : 0 ≤ (x - Real.sin x) * x := mul_nonneg hSub hx
      linarith
    exact ⟨hSq, hSqDiff, hProdLo, hProdHi⟩
  · have hy : 0 ≤ -x := by linarith
    have hSub := hg1 (-x) hy
    have hAdd := hg1p (-x) hy
    have hCub := hg3 (-x) hy
    rw [Real.sin_neg] at hSub hAdd hCub
    have hSq : Real.sin x ^ 2 ≤ x ^ 2 := by nlinarith
    have hY3 : 0 ≤ (-x) ^ 3 / 6 := by positivity
    have hMul : (Real.sin x - x) * (Real.sin x - x) ≤ ((-x) ^ 3 / 6) * (-2 * x) :=
      mul_le_mul (by linarith) (by linarith) (by linarith) hY3
    have hSqDiff : (Real.sin x - x) ^ 2 ≤ x ^ 4 / 3 := by
      linarith [show (Real.sin x - x) ^ 2 = (Real.sin x - x) * (Real.sin x - x) by ring,
        show ((-x) ^ 3 / 6) * (-2 * x) = x ^ 4 / 3 by ring]
    have hProd : (Real.sin x - x) * (-x) ≤ ((-x) ^ 3 / 6) * (-x) :=
      mul_le_mul_of_nonneg_right (by linarith) hy
    have hProdLo : -(x ^ 4 / 6) ≤ (Real.sin x - x) * x := by
      linarith [show ((-x) ^ 3 / 6) * (-x) = x ^ 4 / 6 by ring,
        show (Real.sin x - x) * (-x) = -((Real.sin x - x) * x) by ring]
    have hProdHi : (Real.sin x - x) * x ≤ 0 := by
      have h0 : 0 ≤ (Real.sin x - x) * (-x) := mul_nonneg (by linarith) hy
      linarith
    exact ⟨hSq, hSqDiff, hProdLo, hProdHi⟩

private theorem chd_cauchy_schwarz {ι : Type} [Fintype ι] (x y : ι → ℝ) :
    (∑ i : ι, x i * y i) ^ 2 ≤ (∑ i : ι, x i ^ 2) * (∑ i : ι, y i ^ 2) := by
  have hLag :
      (2 : ℝ) * ((∑ i : ι, x i ^ 2) * (∑ j : ι, y j ^ 2) - (∑ i : ι, x i * y i) ^ 2) =
        ∑ i : ι, ∑ j : ι, (x i * y j - x j * y i) ^ 2 := by
    have hExp : ∀ i j : ι,
        (x i * y j - x j * y i) ^ 2 =
          x i ^ 2 * y j ^ 2 + x j ^ 2 * y i ^ 2 - 2 * (x i * y i) * (x j * y j) := by
      intro i j; ring
    simp_rw [hExp, Finset.sum_sub_distrib, Finset.sum_add_distrib]
    have h1 : (∑ i : ι, ∑ j : ι, x i ^ 2 * y j ^ 2) =
        (∑ i : ι, x i ^ 2) * (∑ j : ι, y j ^ 2) := by
      rw [Finset.sum_mul]
      refine Finset.sum_congr rfl fun i _ => (Finset.mul_sum _ _ _).symm
    have h2 : (∑ i : ι, ∑ j : ι, x j ^ 2 * y i ^ 2) =
        (∑ i : ι, x i ^ 2) * (∑ j : ι, y j ^ 2) := by
      rw [Finset.sum_comm]
      exact h1
    have h3 : (∑ i : ι, ∑ j : ι, 2 * (x i * y i) * (x j * y j)) =
        2 * (∑ i : ι, x i * y i) ^ 2 := by
      have hIn : ∀ i : ι,
          (∑ j : ι, 2 * (x i * y i) * (x j * y j)) =
            (2 * (x i * y i)) * (∑ j : ι, x j * y j) := fun i =>
        (Finset.mul_sum _ _ _).symm
      simp_rw [hIn, ← Finset.sum_mul, ← Finset.mul_sum, sq]
      ring
    rw [h1, h2, h3]
    ring
  have hNN : 0 ≤ ∑ i : ι, ∑ j : ι, (x i * y j - x j * y i) ^ 2 :=
    Finset.sum_nonneg fun i _ => Finset.sum_nonneg fun j _ => sq_nonneg _
  linarith

private theorem chd_smul_sum_mat4 {ι : Type} [DecidableEq ι] (s : Finset ι) (c : ℂ)
    (f : ι → Matrix (Fin 4) (Fin 4) ℂ) :
    c • (∑ x ∈ s, f x) = ∑ x ∈ s, c • f x := by
  induction s using Finset.induction_on with
  | empty => simp
  | insert a s ha ih => simp [Finset.sum_insert ha, smul_add, ih]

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

private theorem chd_posUnitRoot_moment2 (μ ν : Fin 4) :
    (∑ d : Fin 12, chdPosUnitRoot d μ * chdPosUnitRoot d ν) = 3 * Vibe.Base.D4.deltaR μ ν := by
  have hFac : (∑ d : Fin 12, chdPosUnitRoot d μ * chdPosUnitRoot d ν) =
      Vibe.Base.LA.invSqrt2R ^ 2 *
        ∑ d : Fin 12, (Vibe.Base.D4.posRoot d μ : ℝ) * (Vibe.Base.D4.posRoot d ν : ℝ) := by
    unfold chdPosUnitRoot
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun d _ => by ring
  have hCast :
      (∑ d : Fin 12, (Vibe.Base.D4.posRoot d μ : ℝ) * (Vibe.Base.D4.posRoot d ν : ℝ)) =
        6 * Vibe.Base.D4.deltaR μ ν := by
    have hz := congrArg (Int.cast : ℤ → ℝ) (Vibe.Base.D4.posRoot_moment2 μ ν)
    simpa only [Int.cast_sum, Int.cast_mul, Int.cast_ofNat, Vibe.Base.D4.deltaZ_cast] using hz
  rw [hFac, hCast, Vibe.Base.LA.invSqrt2R_sq]
  ring

private theorem chd_posUnitRoot_sum_sq (μ : Fin 4) :
    (∑ d : Fin 12, chdPosUnitRoot d μ ^ 2) = 3 := by
  have h := chd_posUnitRoot_moment2 μ μ
  unfold Vibe.Base.D4.deltaR at h
  simp only [↓reduceIte, mul_one] at h
  have hSq : (∑ d : Fin 12, chdPosUnitRoot d μ ^ 2) =
      ∑ d : Fin 12, chdPosUnitRoot d μ * chdPosUnitRoot d μ :=
    Finset.sum_congr rfl fun d _ => sq (chdPosUnitRoot d μ)
  rw [hSq, h]

private theorem chd_posUnitRoot_sum_dot_sq (k : Fin 4 → ℝ) :
    (∑ d : Fin 12, (∑ μ : Fin 4, chdPosUnitRoot d μ * k μ) ^ 2) =
      3 * ∑ μ : Fin 4, k μ ^ 2 := by
  have hFactor : ∀ d : Fin 12,
      (∑ μ : Fin 4, chdPosUnitRoot d μ * k μ) ^ 2 =
        Vibe.Base.LA.invSqrt2R ^ 2 * (∑ μ : Fin 4, (Vibe.Base.D4.posRoot d μ : ℝ) * k μ) ^ 2 := by
    intro d
    have hIn : (∑ μ : Fin 4, chdPosUnitRoot d μ * k μ) =
        Vibe.Base.LA.invSqrt2R * ∑ μ : Fin 4, (Vibe.Base.D4.posRoot d μ : ℝ) * k μ := by
      unfold chdPosUnitRoot
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun μ _ => by ring
    rw [hIn, mul_pow]
  simp_rw [hFactor, ← Finset.mul_sum, Vibe.Base.LA.invSqrt2R_sq, Vibe.Base.D4.posRoot_sum_dot_sq k]
  ring

private theorem chd_posUnitRoot_sum_dot_pow4 (k : Fin 4 → ℝ) :
    (∑ d : Fin 12, (∑ μ : Fin 4, chdPosUnitRoot d μ * k μ) ^ 4) =
      (3 / 2 : ℝ) * (∑ μ : Fin 4, k μ ^ 2) ^ 2 := by
  have hFactor : ∀ d : Fin 12,
      (∑ μ : Fin 4, chdPosUnitRoot d μ * k μ) ^ 4 =
        Vibe.Base.LA.invSqrt2R ^ 4 * (∑ μ : Fin 4, (Vibe.Base.D4.posRoot d μ : ℝ) * k μ) ^ 4 := by
    intro d
    have hIn : (∑ μ : Fin 4, chdPosUnitRoot d μ * k μ) =
        Vibe.Base.LA.invSqrt2R * ∑ μ : Fin 4, (Vibe.Base.D4.posRoot d μ : ℝ) * k μ := by
      unfold chdPosUnitRoot
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun μ _ => by ring
    rw [hIn, mul_pow]
  simp_rw [hFactor, ← Finset.mul_sum, Vibe.Base.LA.invSqrt2R_pow4,
    Vibe.Base.D4.posRoot_sum_dot_pow4 k]
  ring

private theorem chd_posUnitRoot_reconstruct (k : Fin 4 → ℝ) (μ : Fin 4) :
    (1 / 3 : ℝ) * (∑ d : Fin 12, (∑ ν : Fin 4, chdPosUnitRoot d ν * k ν) * chdPosUnitRoot d μ) =
      k μ := by
  have hExp : ∀ d : Fin 12,
      (∑ ν : Fin 4, chdPosUnitRoot d ν * k ν) * chdPosUnitRoot d μ =
        ∑ ν : Fin 4, (chdPosUnitRoot d μ * chdPosUnitRoot d ν) * k ν := by
    intro d
    rw [Finset.sum_mul]
    refine Finset.sum_congr rfl fun ν _ => by ring
  simp_rw [hExp]
  rw [Finset.sum_comm]
  have hInner : ∀ ν : Fin 4,
      (∑ d : Fin 12, (chdPosUnitRoot d μ * chdPosUnitRoot d ν) * k ν) =
        if μ = ν then 3 * k μ else 0 := by
    intro ν
    rw [← Finset.sum_mul, chd_posUnitRoot_moment2 μ ν]
    unfold Vibe.Base.D4.deltaR
    by_cases h : μ = ν
    · subst h; simp only [↓reduceIte, mul_one]
    · simp only [h, ↓reduceIte, mul_zero, zero_mul]
  simp_rw [hInner]
  simp only [Finset.sum_ite_eq, Finset.mem_univ, ↓reduceIte]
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

private theorem chd_alpha_swap (μ ν : Fin 4) (h : μ ≠ ν) :
    chdAlpha ν * chdAlpha μ = -(chdAlpha μ * chdAlpha ν) := by
  have hAnti := chd_alpha_anticomm μ ν
  unfold Vibe.Base.D4.deltaR at hAnti
  simp only [h, ↓reduceIte, mul_zero, Complex.ofReal_zero, zero_smul] at hAnti
  exact eq_neg_of_add_eq_zero_left (by rw [add_comm]; exact hAnti)

private theorem chd_spinHolonomyAlpha_adj (κ : ℝ) :
    (chdSpinHolonomyAlpha κ)ᴴ =
      ((Real.cos (κ / 2) : ℝ) : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) -
        ((Real.sin (κ / 2) : ℝ) : ℂ) • (chdAlpha 0 * chdAlpha 1) := by
  have h01Adj : (chdAlpha 0 * chdAlpha 1)ᴴ = -(chdAlpha 0 * chdAlpha 1) := by
    rw [Matrix.conjTranspose_mul, chd_alpha_herm 1, chd_alpha_herm 0,
      chd_alpha_swap 0 1 (by decide)]
  unfold chdSpinHolonomyAlpha
  rw [Matrix.conjTranspose_add, Matrix.conjTranspose_smul, Matrix.conjTranspose_smul,
    Matrix.conjTranspose_one, h01Adj]
  simp only [Complex.star_def, Complex.conj_ofReal, smul_neg, sub_eq_add_neg]

private theorem chd_spinHolonomyAlpha_dress_alpha (κ : ℝ) (μ : Fin 4) :
    ((1 / 2 : ℝ) : ℂ) •
      (chdSpinHolonomyAlpha κ * chdAlpha μ + chdAlpha μ * (chdSpinHolonomyAlpha κ)ᴴ) =
    if μ = 0 then
      ((Real.cos (κ / 2) : ℝ) : ℂ) • chdAlpha 0 - ((Real.sin (κ / 2) : ℝ) : ℂ) • chdAlpha 1
    else if μ = 1 then
      ((Real.sin (κ / 2) : ℝ) : ℂ) • chdAlpha 0 + ((Real.cos (κ / 2) : ℝ) : ℂ) • chdAlpha 1
    else if μ = 2 then
      ((Real.cos (κ / 2) : ℝ) : ℂ) • chdAlpha 2
    else
      ((Real.cos (κ / 2) : ℝ) : ℂ) • chdAlpha 3 := by
  have hExpand : ∀ ν : Fin 4,
      chdSpinHolonomyAlpha κ * chdAlpha ν + chdAlpha ν * (chdSpinHolonomyAlpha κ)ᴴ =
      ((2 * Real.cos (κ / 2) : ℝ) : ℂ) • chdAlpha ν +
        ((Real.sin (κ / 2) : ℝ) : ℂ) •
          (chdAlpha 0 * chdAlpha 1 * chdAlpha ν - chdAlpha ν * (chdAlpha 0 * chdAlpha 1)) := by
    intro ν
    rw [chd_spinHolonomyAlpha_adj]
    unfold chdSpinHolonomyAlpha
    rw [add_mul, mul_sub, Matrix.smul_mul, Matrix.smul_mul, Matrix.mul_smul, Matrix.mul_smul,
      Matrix.one_mul, Matrix.mul_one]
    ext i j
    simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul,
      Complex.ofReal_mul, Complex.ofReal_ofNat]
    ring
  have h0 :
      ((1 / 2 : ℝ) : ℂ) •
        (chdSpinHolonomyAlpha κ * chdAlpha 0 + chdAlpha 0 * (chdSpinHolonomyAlpha κ)ᴴ) =
      if (0 : Fin 4) = 0 then
        ((Real.cos (κ / 2) : ℝ) : ℂ) • chdAlpha 0 - ((Real.sin (κ / 2) : ℝ) : ℂ) • chdAlpha 1
      else if (0 : Fin 4) = 1 then
        ((Real.sin (κ / 2) : ℝ) : ℂ) • chdAlpha 0 + ((Real.cos (κ / 2) : ℝ) : ℂ) • chdAlpha 1
      else if (0 : Fin 4) = 2 then
        ((Real.cos (κ / 2) : ℝ) : ℂ) • chdAlpha 2
      else
        ((Real.cos (κ / 2) : ℝ) : ℂ) • chdAlpha 3 := by
    rw [hExpand 0]
    have hComm0 : chdAlpha 0 * chdAlpha 1 * chdAlpha 0 - chdAlpha 0 * (chdAlpha 0 * chdAlpha 1) =
        (-2 : ℂ) • chdAlpha 1 := by
      have hL : chdAlpha 0 * chdAlpha 1 * chdAlpha 0 = -chdAlpha 1 := by
        calc chdAlpha 0 * chdAlpha 1 * chdAlpha 0
            = chdAlpha 0 * (chdAlpha 1 * chdAlpha 0) := by simp only [Matrix.mul_assoc]
          _ = chdAlpha 0 * (-(chdAlpha 0 * chdAlpha 1)) := by
                rw [chd_alpha_swap 0 1 (by decide)]
          _ = -((chdAlpha 0 * chdAlpha 0) * chdAlpha 1) := by
                simp only [Matrix.mul_neg, Matrix.mul_assoc]
          _ = -chdAlpha 1 := by rw [chd_alpha_sq 0, Matrix.one_mul]
      have hR : chdAlpha 0 * (chdAlpha 0 * chdAlpha 1) = chdAlpha 1 := by
        rw [← Matrix.mul_assoc, chd_alpha_sq 0, Matrix.one_mul]
      rw [hL, hR]
      ext i j
      simp only [Matrix.sub_apply, Matrix.neg_apply, Matrix.smul_apply, smul_eq_mul]
      ring
    rw [hComm0]
    simp only [↓reduceIte]
    ext i j
    simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul,
      Complex.ofReal_div, Complex.ofReal_one, Complex.ofReal_mul, Complex.ofReal_ofNat]
    ring
  have h1 :
      ((1 / 2 : ℝ) : ℂ) •
        (chdSpinHolonomyAlpha κ * chdAlpha 1 + chdAlpha 1 * (chdSpinHolonomyAlpha κ)ᴴ) =
      if (1 : Fin 4) = 0 then
        ((Real.cos (κ / 2) : ℝ) : ℂ) • chdAlpha 0 - ((Real.sin (κ / 2) : ℝ) : ℂ) • chdAlpha 1
      else if (1 : Fin 4) = 1 then
        ((Real.sin (κ / 2) : ℝ) : ℂ) • chdAlpha 0 + ((Real.cos (κ / 2) : ℝ) : ℂ) • chdAlpha 1
      else if (1 : Fin 4) = 2 then
        ((Real.cos (κ / 2) : ℝ) : ℂ) • chdAlpha 2
      else
        ((Real.cos (κ / 2) : ℝ) : ℂ) • chdAlpha 3 := by
    rw [hExpand 1]
    have hComm1 : chdAlpha 0 * chdAlpha 1 * chdAlpha 1 - chdAlpha 1 * (chdAlpha 0 * chdAlpha 1) =
        (2 : ℂ) • chdAlpha 0 := by
      have hL : chdAlpha 0 * chdAlpha 1 * chdAlpha 1 = chdAlpha 0 := by
        rw [Matrix.mul_assoc, chd_alpha_sq 1, Matrix.mul_one]
      have hR : chdAlpha 1 * (chdAlpha 0 * chdAlpha 1) = -chdAlpha 0 := by
        calc chdAlpha 1 * (chdAlpha 0 * chdAlpha 1)
            = (chdAlpha 1 * chdAlpha 0) * chdAlpha 1 := by simp only [Matrix.mul_assoc]
          _ = (-(chdAlpha 0 * chdAlpha 1)) * chdAlpha 1 := by
                rw [chd_alpha_swap 0 1 (by decide)]
          _ = -(chdAlpha 0 * (chdAlpha 1 * chdAlpha 1)) := by
                simp only [Matrix.neg_mul, Matrix.mul_assoc]
          _ = -chdAlpha 0 := by rw [chd_alpha_sq 1, Matrix.mul_one]
      rw [hL, hR]
      ext i j
      simp only [Matrix.sub_apply, Matrix.neg_apply, Matrix.smul_apply, smul_eq_mul]
      ring
    rw [hComm1]
    simp only [Fin.reduceEq, ↓reduceIte]
    ext i j
    simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul,
      Complex.ofReal_div, Complex.ofReal_one, Complex.ofReal_mul, Complex.ofReal_ofNat]
    ring
  have h2 :
      ((1 / 2 : ℝ) : ℂ) •
        (chdSpinHolonomyAlpha κ * chdAlpha 2 + chdAlpha 2 * (chdSpinHolonomyAlpha κ)ᴴ) =
      if (2 : Fin 4) = 0 then
        ((Real.cos (κ / 2) : ℝ) : ℂ) • chdAlpha 0 - ((Real.sin (κ / 2) : ℝ) : ℂ) • chdAlpha 1
      else if (2 : Fin 4) = 1 then
        ((Real.sin (κ / 2) : ℝ) : ℂ) • chdAlpha 0 + ((Real.cos (κ / 2) : ℝ) : ℂ) • chdAlpha 1
      else if (2 : Fin 4) = 2 then
        ((Real.cos (κ / 2) : ℝ) : ℂ) • chdAlpha 2
      else
        ((Real.cos (κ / 2) : ℝ) : ℂ) • chdAlpha 3 := by
    rw [hExpand 2]
    have hComm2 : chdAlpha 0 * chdAlpha 1 * chdAlpha 2 - chdAlpha 2 * (chdAlpha 0 * chdAlpha 1) =
        0 := by
      have hL : chdAlpha 0 * chdAlpha 1 * chdAlpha 2 = chdAlpha 2 * (chdAlpha 0 * chdAlpha 1) := by
        calc chdAlpha 0 * chdAlpha 1 * chdAlpha 2
            = chdAlpha 0 * (chdAlpha 1 * chdAlpha 2) := by simp only [Matrix.mul_assoc]
          _ = chdAlpha 0 * (-(chdAlpha 2 * chdAlpha 1)) := by
                rw [chd_alpha_swap 2 1 (by decide)]
          _ = -((chdAlpha 0 * chdAlpha 2) * chdAlpha 1) := by
                simp only [Matrix.mul_neg, Matrix.mul_assoc]
          _ = -((-(chdAlpha 2 * chdAlpha 0)) * chdAlpha 1) := by
                rw [chd_alpha_swap 2 0 (by decide)]
          _ = chdAlpha 2 * (chdAlpha 0 * chdAlpha 1) := by
                simp only [Matrix.neg_mul, neg_neg, Matrix.mul_assoc]
      rw [hL, sub_self]
    rw [hComm2, smul_zero, add_zero]
    simp only [Fin.reduceEq, ↓reduceIte]
    ext i j
    simp only [Matrix.smul_apply, smul_eq_mul,
      Complex.ofReal_div, Complex.ofReal_one, Complex.ofReal_mul, Complex.ofReal_ofNat]
    ring
  have h3 :
      ((1 / 2 : ℝ) : ℂ) •
        (chdSpinHolonomyAlpha κ * chdAlpha 3 + chdAlpha 3 * (chdSpinHolonomyAlpha κ)ᴴ) =
      if (3 : Fin 4) = 0 then
        ((Real.cos (κ / 2) : ℝ) : ℂ) • chdAlpha 0 - ((Real.sin (κ / 2) : ℝ) : ℂ) • chdAlpha 1
      else if (3 : Fin 4) = 1 then
        ((Real.sin (κ / 2) : ℝ) : ℂ) • chdAlpha 0 + ((Real.cos (κ / 2) : ℝ) : ℂ) • chdAlpha 1
      else if (3 : Fin 4) = 2 then
        ((Real.cos (κ / 2) : ℝ) : ℂ) • chdAlpha 2
      else
        ((Real.cos (κ / 2) : ℝ) : ℂ) • chdAlpha 3 := by
    rw [hExpand 3]
    have hComm3 : chdAlpha 0 * chdAlpha 1 * chdAlpha 3 - chdAlpha 3 * (chdAlpha 0 * chdAlpha 1) =
        0 := by
      have hL : chdAlpha 0 * chdAlpha 1 * chdAlpha 3 = chdAlpha 3 * (chdAlpha 0 * chdAlpha 1) := by
        calc chdAlpha 0 * chdAlpha 1 * chdAlpha 3
            = chdAlpha 0 * (chdAlpha 1 * chdAlpha 3) := by simp only [Matrix.mul_assoc]
          _ = chdAlpha 0 * (-(chdAlpha 3 * chdAlpha 1)) := by
                rw [chd_alpha_swap 3 1 (by decide)]
          _ = -((chdAlpha 0 * chdAlpha 3) * chdAlpha 1) := by
                simp only [Matrix.mul_neg, Matrix.mul_assoc]
          _ = -((-(chdAlpha 3 * chdAlpha 0)) * chdAlpha 1) := by
                rw [chd_alpha_swap 3 0 (by decide)]
          _ = chdAlpha 3 * (chdAlpha 0 * chdAlpha 1) := by
                simp only [Matrix.neg_mul, neg_neg, Matrix.mul_assoc]
      rw [hL, sub_self]
    rw [hComm3, smul_zero, add_zero]
    simp only [Fin.reduceEq, ↓reduceIte]
    ext i j
    simp only [Matrix.smul_apply, smul_eq_mul,
      Complex.ofReal_div, Complex.ofReal_one, Complex.ofReal_mul, Complex.ofReal_ofNat]
    ring
  fin_cases μ
  · exact h0
  · exact h1
  · exact h2
  · exact h3

private theorem chd_flatDiracSymbol_eq_slash (a m : ℝ) (k : Fin 4 → ℝ) :
    chdFlatDiracSymbol a m k = (m : ℂ) • chdBeta + chdAlphaSlash (chdLatticeDiracMom a k) := by
  unfold chdFlatDiracSymbol chdAlphaSlash chdLatticeDiracMom
  congr 1
  have hInner : ∀ d : Fin 12,
      ((Real.sin (a * ∑ ν : Fin 4, chdPosUnitRoot d ν * k ν) : ℝ) : ℂ) •
        (∑ μ : Fin 4, (chdPosUnitRoot d μ : ℂ) • chdAlpha μ) =
      ∑ μ : Fin 4,
        ((Real.sin (a * ∑ ν : Fin 4, chdPosUnitRoot d ν * k ν) * chdPosUnitRoot d μ : ℝ) : ℂ) •
          chdAlpha μ := by
    intro d
    rw [chd_smul_sum_mat4]
    refine Finset.sum_congr rfl fun μ _ => ?_
    rw [smul_smul, Complex.ofReal_mul]
  simp_rw [hInner]
  rw [chd_smul_sum_mat4]
  have hOuter : ∀ d : Fin 12,
      ((1 / (3 * a) : ℝ) : ℂ) •
        (∑ μ : Fin 4,
          ((Real.sin (a * ∑ ν : Fin 4, chdPosUnitRoot d ν * k ν) * chdPosUnitRoot d μ : ℝ) : ℂ) •
            chdAlpha μ) =
      ∑ μ : Fin 4,
        (((1 / (3 * a)) *
          (Real.sin (a * ∑ ν : Fin 4, chdPosUnitRoot d ν * k ν) * chdPosUnitRoot d μ) : ℝ) : ℂ) •
          chdAlpha μ := by
    intro d
    rw [chd_smul_sum_mat4]
    refine Finset.sum_congr rfl fun μ _ => ?_
    rw [smul_smul, ← Complex.ofReal_mul]
  simp_rw [hOuter]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun μ _ => ?_
  rw [← Finset.sum_smul]
  congr 1
  rw [Finset.mul_sum, Complex.ofReal_sum]

private theorem chd_curvedDiracSymbol_eq_slash (a κ m : ℝ) (k : Fin 4 → ℝ) :
    chdCurvedDiracSymbol a κ m k =
      (m : ℂ) • chdBeta + chdAlphaSlash (chdCurvedDiracMom a κ k) := by
  unfold chdCurvedDiracSymbol
  congr 1
  set p := chdLatticeDiracMom a k
  have hSumDress :
      ((1 / 2 : ℝ) : ℂ) •
        (chdSpinHolonomyAlpha κ * chdAlphaSlash p +
         chdAlphaSlash p * (chdSpinHolonomyAlpha κ)ᴴ) =
      ∑ μ : Fin 4, (p μ : ℂ) •
        (((1 / 2 : ℝ) : ℂ) •
          (chdSpinHolonomyAlpha κ * chdAlpha μ + chdAlpha μ * (chdSpinHolonomyAlpha κ)ᴴ)) := by
    unfold chdAlphaSlash
    rw [Matrix.mul_sum, Matrix.sum_mul, ← Finset.sum_add_distrib, chd_smul_sum_mat4]
    refine Finset.sum_congr rfl fun μ _ => ?_
    rw [Matrix.mul_smul, Matrix.smul_mul, ← smul_add, smul_smul,
      mul_comm ((1 / 2 : ℝ) : ℂ) (p μ : ℂ), ← smul_smul]
  rw [hSumDress]
  simp_rw [chd_spinHolonomyAlpha_dress_alpha]
  unfold chdAlphaSlash
  rw [Fin.sum_univ_four, Fin.sum_univ_four]
  simp only [chdCurvedDiracMom, Fin.reduceEq, ↓reduceIte]
  ext i j
  simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul,
    Complex.ofReal_add, Complex.ofReal_mul, Complex.ofReal_neg]
  ring

private theorem chd_curvedDiracSymbol_at_zero (a m : ℝ) (k : Fin 4 → ℝ) :
    chdCurvedDiracSymbol a 0 m k = chdFlatDiracSymbol a m k := by
  rw [chd_curvedDiracSymbol_eq_slash, chd_flatDiracSymbol_eq_slash]
  congr 1
  unfold chdAlphaSlash
  refine Finset.sum_congr rfl fun μ _ => ?_
  have hMom0 : chdCurvedDiracMom a 0 k μ = chdLatticeDiracMom a k μ := by
    unfold chdCurvedDiracMom
    fin_cases μ <;> simp
  rw [hMom0]

private theorem chd_curvedDiracSymbol_herm (a κ m : ℝ) (k : Fin 4 → ℝ) :
    (chdCurvedDiracSymbol a κ m k)ᴴ = chdCurvedDiracSymbol a κ m k := by
  rw [chd_curvedDiracSymbol_eq_slash, Matrix.conjTranspose_add, Matrix.conjTranspose_smul,
    chd_beta_herm, chd_alphaSlash_herm, Complex.star_def, Complex.conj_ofReal]

private theorem chd_curvedDiracSymbol_sq_explicit (a κ m : ℝ) (k : Fin 4 → ℝ) :
    chdCurvedDiracSymbol a κ m k * chdCurvedDiracSymbol a κ m k =
      ((m ^ 2 + ∑ μ : Fin 4, chdCurvedDiracMom a κ k μ ^ 2 : ℝ) : ℂ) •
        (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
  rw [chd_curvedDiracSymbol_eq_slash]
  set q := chdCurvedDiracMom a κ k
  have hCross :
      ((m : ℂ) • chdBeta) * chdAlphaSlash q + chdAlphaSlash q * ((m : ℂ) • chdBeta) = 0 := by
    rw [Matrix.smul_mul, Matrix.mul_smul, ← smul_add, chd_beta_anticomm_alphaSlash q, smul_zero]
  calc ((m : ℂ) • chdBeta + chdAlphaSlash q) * ((m : ℂ) • chdBeta + chdAlphaSlash q)
      = ((m : ℂ) • chdBeta) * ((m : ℂ) • chdBeta) +
        (((m : ℂ) • chdBeta) * chdAlphaSlash q + chdAlphaSlash q * ((m : ℂ) • chdBeta)) +
        chdAlphaSlash q * chdAlphaSlash q := by
          rw [add_mul, mul_add, mul_add]
          ext i j
          simp only [Matrix.add_apply]
          ring
    _ = ((m : ℂ) * (m : ℂ)) • (1 : Matrix (Fin 4) (Fin 4) ℂ) +
        ((∑ μ : Fin 4, q μ ^ 2 : ℝ) : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
          rw [hCross, add_zero, Matrix.smul_mul, Matrix.mul_smul, smul_smul, chd_beta_sq,
            chd_alphaSlash_sq q]
    _ = ((m ^ 2 + ∑ μ : Fin 4, q μ ^ 2 : ℝ) : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
          rw [← add_smul]
          congr 1
          rw [Complex.ofReal_add, Complex.ofReal_pow, sq]

private theorem chd_curvedDiracMom_normSq (a κ : ℝ) (k : Fin 4 → ℝ) :
    (∑ μ : Fin 4, chdCurvedDiracMom a κ k μ ^ 2) =
      chdLatticeDiracMom a k 0 ^ 2 + chdLatticeDiracMom a k 1 ^ 2 +
        Real.cos (κ / 2) ^ 2 * (chdLatticeDiracMom a k 2 ^ 2 + chdLatticeDiracMom a k 3 ^ 2) := by
  rw [Fin.sum_univ_four]
  simp only [chdCurvedDiracMom, Fin.reduceEq, ↓reduceIte]
  have hTrig := Real.sin_sq_add_cos_sq (κ / 2)
  linear_combination (chdLatticeDiracMom a k 0 ^ 2 + chdLatticeDiracMom a k 1 ^ 2) * hTrig

private theorem chd_diracSymbolDispSq_eq (a κ m : ℝ) (k : Fin 4 → ℝ) :
    chdDiracSymbolDispSq a κ m k =
      m ^ 2 + chdLatticeDiracMom a k 0 ^ 2 + chdLatticeDiracMom a k 1 ^ 2 +
        Real.cos (κ / 2) ^ 2 * (chdLatticeDiracMom a k 2 ^ 2 + chdLatticeDiracMom a k 3 ^ 2) := by
  unfold chdDiracSymbolDispSq
  rw [chd_curvedDiracSymbol_sq_explicit, Vibe.Base.LA.trace_smul]
  have hTr1 : Matrix.trace (1 : Matrix (Fin 4) (Fin 4) ℂ) = 4 := by
    unfold Matrix.trace Matrix.diag
    rw [Fin.sum_univ_four]
    norm_num
  rw [hTr1, ← Complex.ofReal_ofNat, ← Complex.ofReal_mul, Complex.ofReal_re,
    chd_curvedDiracMom_normSq]
  ring

private theorem chd_curvedDiracSymbol_sq_disp (a κ m : ℝ) (k : Fin 4 → ℝ) :
    chdCurvedDiracSymbol a κ m k * chdCurvedDiracSymbol a κ m k =
      ((chdDiracSymbolDispSq a κ m k : ℝ) : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
  rw [chd_curvedDiracSymbol_sq_explicit, chd_diracSymbolDispSq_eq, chd_curvedDiracMom_normSq]
  congr 2
  ring

private theorem chd_latticeDiracMom_bounds (a : ℝ) (ha : 0 < a) (k : Fin 4 → ℝ) :
    (∀ μ : Fin 4, chdLatticeDiracMom a k μ ^ 2 ≤ ∑ ν : Fin 4, k ν ^ 2) ∧
    |(∑ μ : Fin 4, chdLatticeDiracMom a k μ ^ 2) - ∑ μ : Fin 4, k μ ^ 2| ≤
      (2 / 3 : ℝ) * a ^ 2 * (∑ μ : Fin 4, k μ ^ 2) ^ 2 := by
  set k2 : ℝ := ∑ μ : Fin 4, k μ ^ 2
  set q : Fin 12 → ℝ := fun d => ∑ ν : Fin 4, chdPosUnitRoot d ν * k ν
  set w : Fin 12 → ℝ := fun d => Real.sin (a * q d) / a
  have haNe : a ≠ 0 := ne_of_gt ha
  have ha2Pos : 0 < a ^ 2 := sq_pos_of_pos ha
  have hpEq : ∀ μ : Fin 4,
      chdLatticeDiracMom a k μ = (1 / 3 : ℝ) * ∑ d : Fin 12, w d * chdPosUnitRoot d μ := by
    intro μ
    unfold chdLatticeDiracMom
    rw [Finset.mul_sum, Finset.mul_sum]
    refine Finset.sum_congr rfl fun d _ => ?_
    simp only [w, q]
    field_simp [haNe]
  have hwSqLe : ∀ d : Fin 12, w d ^ 2 ≤ q d ^ 2 := by
    intro d
    have hS := (chd_sin_bounds (a * q d)).1
    have hDiv := div_le_div_of_nonneg_right hS (le_of_lt ha2Pos)
    have hL : Real.sin (a * q d) ^ 2 / a ^ 2 = w d ^ 2 := by
      simp only [w, div_pow]
    have hR : (a * q d) ^ 2 / a ^ 2 = q d ^ 2 := by
      field_simp [haNe]
    linarith
  have hCompLe : ∀ μ : Fin 4, chdLatticeDiracMom a k μ ^ 2 ≤ k2 := by
    intro μ
    rw [hpEq μ, mul_pow]
    have hCS := chd_cauchy_schwarz w (fun d => chdPosUnitRoot d μ)
    rw [chd_posUnitRoot_sum_sq μ] at hCS
    have hSumW : (∑ d : Fin 12, w d ^ 2) ≤ ∑ d : Fin 12, q d ^ 2 :=
      Finset.sum_le_sum fun d _ => hwSqLe d
    have hSumQ : (∑ d : Fin 12, q d ^ 2) = 3 * k2 := chd_posUnitRoot_sum_dot_sq k
    nlinarith
  set δ : Fin 4 → ℝ := fun μ => chdLatticeDiracMom a k μ - k μ
  have hDeltaEq : ∀ μ : Fin 4,
      δ μ = (1 / 3 : ℝ) * ∑ d : Fin 12, (w d - q d) * chdPosUnitRoot d μ := by
    intro μ
    have hK : k μ = (1 / 3 : ℝ) * ∑ d : Fin 12, q d * chdPosUnitRoot d μ :=
      (chd_posUnitRoot_reconstruct k μ).symm
    calc δ μ
        = chdLatticeDiracMom a k μ - k μ := rfl
      _ = (1 / 3 : ℝ) * (∑ d : Fin 12, w d * chdPosUnitRoot d μ) -
          (1 / 3 : ℝ) * (∑ d : Fin 12, q d * chdPosUnitRoot d μ) := by rw [hpEq μ, ← hK]
      _ = (1 / 3 : ℝ) * ∑ d : Fin 12, (w d * chdPosUnitRoot d μ - q d * chdPosUnitRoot d μ) := by
            rw [← mul_sub, ← Finset.sum_sub_distrib]
      _ = (1 / 3 : ℝ) * ∑ d : Fin 12, (w d - q d) * chdPosUnitRoot d μ := by
            congr 1
            refine Finset.sum_congr rfl fun d _ => by ring
  have hDiffSq : ∀ d : Fin 12, (w d - q d) ^ 2 ≤ (1 / 3 : ℝ) * a ^ 2 * q d ^ 4 := by
    intro d
    have hS := (chd_sin_bounds (a * q d)).2.1
    have hDiv := div_le_div_of_nonneg_right hS (le_of_lt ha2Pos)
    have hL : (Real.sin (a * q d) - a * q d) ^ 2 / a ^ 2 = (w d - q d) ^ 2 := by
      simp only [w]
      field_simp [haNe]
    have hR : (a * q d) ^ 4 / 3 / a ^ 2 = (1 / 3 : ℝ) * a ^ 2 * q d ^ 4 := by
      field_simp [haNe]
    linarith
  have hDiffDot : ∀ d : Fin 12,
      (-(1 / 6 : ℝ) * a ^ 2) * q d ^ 4 ≤ (w d - q d) * q d ∧ (w d - q d) * q d ≤ 0 := by
    intro d
    obtain ⟨hLo, hHi⟩ := (chd_sin_bounds (a * q d)).2.2
    have hDivLo := div_le_div_of_nonneg_right hLo (le_of_lt ha2Pos)
    have hDivHi := div_le_div_of_nonneg_right hHi (le_of_lt ha2Pos)
    have hM : (Real.sin (a * q d) - a * q d) * (a * q d) / a ^ 2 = (w d - q d) * q d := by
      simp only [w]
      field_simp [haNe]
    have hL : -((a * q d) ^ 4 / 6) / a ^ 2 = (-(1 / 6 : ℝ) * a ^ 2) * q d ^ 4 := by
      field_simp [haNe]
    have hZ : (0 : ℝ) / a ^ 2 = 0 := zero_div _
    exact ⟨by linarith, by linarith⟩
  have hSumQ4 : (∑ d : Fin 12, q d ^ 4) = (3 / 2 : ℝ) * k2 ^ 2 :=
    chd_posUnitRoot_sum_dot_pow4 k
  have hDeltaCompSq : ∀ μ : Fin 4, δ μ ^ 2 ≤ (1 / 6 : ℝ) * a ^ 2 * k2 ^ 2 := by
    intro μ
    rw [hDeltaEq μ, mul_pow]
    have hCS := chd_cauchy_schwarz (fun d => w d - q d) (fun d => chdPosUnitRoot d μ)
    rw [chd_posUnitRoot_sum_sq μ] at hCS
    have hSumD : (∑ d : Fin 12, (w d - q d) ^ 2) ≤
        ∑ d : Fin 12, ((1 / 3 : ℝ) * a ^ 2) * q d ^ 4 :=
      Finset.sum_le_sum fun d _ => hDiffSq d
    have hSumR : (∑ d : Fin 12, ((1 / 3 : ℝ) * a ^ 2) * q d ^ 4) =
        (1 / 2 : ℝ) * a ^ 2 * k2 ^ 2 := by
      rw [← Finset.mul_sum, hSumQ4]
      ring
    nlinarith
  have hDeltaNormLo : 0 ≤ ∑ μ : Fin 4, δ μ ^ 2 :=
    Finset.sum_nonneg fun μ _ => sq_nonneg (δ μ)
  have hDeltaNormHi : (∑ μ : Fin 4, δ μ ^ 2) ≤ (2 / 3 : ℝ) * a ^ 2 * k2 ^ 2 := by
    rw [Fin.sum_univ_four]
    linarith [hDeltaCompSq 0, hDeltaCompSq 1, hDeltaCompSq 2, hDeltaCompSq 3]
  have hKDotEq : (∑ μ : Fin 4, k μ * δ μ) = (1 / 3 : ℝ) * ∑ d : Fin 12, (w d - q d) * q d := by
    have hStep : ∀ μ : Fin 4,
        k μ * δ μ = (1 / 3 : ℝ) * ∑ d : Fin 12, (w d - q d) * (chdPosUnitRoot d μ * k μ) := by
      intro μ
      rw [hDeltaEq μ, ← mul_assoc, mul_comm (k μ) (1 / 3 : ℝ), mul_assoc, Finset.mul_sum]
      congr 1
      refine Finset.sum_congr rfl fun d _ => by ring
    simp_rw [hStep]
    rw [← Finset.mul_sum, Finset.sum_comm]
    congr 1
    refine Finset.sum_congr rfl fun d _ => ?_
    rw [← Finset.mul_sum]
  have hKDotLo : -(1 / 12 : ℝ) * a ^ 2 * k2 ^ 2 ≤ ∑ μ : Fin 4, k μ * δ μ := by
    rw [hKDotEq]
    have hSumLo : (∑ d : Fin 12, (-(1 / 6 : ℝ) * a ^ 2) * q d ^ 4) ≤
        ∑ d : Fin 12, (w d - q d) * q d :=
      Finset.sum_le_sum fun d _ => (hDiffDot d).1
    have hSumL : (∑ d : Fin 12, (-(1 / 6 : ℝ) * a ^ 2) * q d ^ 4) =
        -(1 / 4 : ℝ) * a ^ 2 * k2 ^ 2 := by
      rw [← Finset.mul_sum, hSumQ4]
      ring
    linarith
  have hKDotHi : (∑ μ : Fin 4, k μ * δ μ) ≤ 0 := by
    rw [hKDotEq]
    have hSumHi : (∑ d : Fin 12, (w d - q d) * q d) ≤ ∑ d : Fin 12, (0 : ℝ) :=
      Finset.sum_le_sum fun d _ => (hDiffDot d).2
    simp only [Finset.sum_const_zero] at hSumHi
    linarith
  have hSplit :
      (∑ μ : Fin 4, chdLatticeDiracMom a k μ ^ 2) - k2 =
        2 * (∑ μ : Fin 4, k μ * δ μ) + ∑ μ : Fin 4, δ μ ^ 2 := by
    simp only [k2]
    rw [← Finset.sum_sub_distrib, Finset.mul_sum, ← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun μ _ => ?_
    simp only [δ]
    ring
  have hA2K4 : 0 ≤ a ^ 2 * k2 ^ 2 := by positivity
  refine ⟨hCompLe, ?_⟩
  rw [hSplit, abs_le]
  exact ⟨by linarith, by linarith⟩

/-- Headline Theorem 5 (Exact Flat-Limit `κ = a / R_H → 0` Frobenius Convergence & `4 x 4` Curved
    Dirac Symbol Relativistic Dispersion Bound):
    1. Exact Frobenius-norm-squared identity and quadratic bound for EVERY `κ : ℝ`:
       `‖W_spin(κ) - I_4‖_F^2 = 8 (1 - cos(κ/2)) ≤ κ^2` (and `0 ≤ 1 - cos(κ/2) ≤ κ^2 / 8`).
    2. Exact flat `D_4` isotropic kinetic dispersion envelope for EVERY `a > 0` and `k : Fin 4 → ℝ`:
       `|K_flat(a, k) - |k|^2| ≤ (1/24) a^2 |k|^4` (exact `c = 1` Lorentz recovery at `O(a^2 k^4)`).
    3. Exact `4 x 4` curved `Spin(4)`-dressed `D_4` Dirac operator symbol `H_curv(a, κ, m, k)`
       with chirality-mixing mass `m β` (`{β, α_μ} = 0`):
       - Exact flat matrix reduction at `κ = 0`: `H_curv(a, 0, m, k) = H_flat(a, m, k)`.
       - Exact Hermiticity `H_curv(a, κ, m, k)ᴴ = H_curv(a, κ, m, k)` and scalar-matrix square
         `H_curv(a, κ, m, k)^2 = E_curv(a, κ, m, k)^2 • I_4`.
       - Unconditional `O(a^2 |k|^4)` flat Dirac symbol relativistic dispersion bound:
         `|E_curv(a, 0, m, k)^2 - (m^2 + |k|^2)| ≤ (2/3) a^2 |k|^4`.
       - Unconditional `O(κ^2 |k|^2) + O(a^2 |k|^4)` curved Dirac symbol dispersion bound:
         `|E_curv(a, κ, m, k)^2 - (m^2 + |k|^2)| ≤ (1/2) κ^2 |k|^2 + (2/3) a^2 |k|^4`. -/
theorem thm_chd_flat_limit_dirac_convergence_rate :
    (∀ κ : ℝ,
      Vibe.Base.LA.frobSqC (chdSpinHolonomy κ - 1) = 8 * (1 - Real.cos (κ / 2)) ∧
      Vibe.Base.LA.frobSqC (chdSpinHolonomy κ - 1) ≤ κ ^ 2 ∧
      0 ≤ 1 - Real.cos (κ / 2) ∧
      1 - Real.cos (κ / 2) ≤ κ ^ 2 / 8) ∧
    (∀ (a : ℝ) (k : Fin 4 → ℝ), 0 < a →
      |chdFlatD4Kinetic a k - ∑ μ : Fin 4, k μ ^ 2| ≤
        (1 / 24 : ℝ) * a ^ 2 * (∑ μ : Fin 4, k μ ^ 2) ^ 2) ∧
    (∀ (a κ m : ℝ) (k : Fin 4 → ℝ), 0 < a →
      chdCurvedDiracSymbol a 0 m k = chdFlatDiracSymbol a m k ∧
      (chdCurvedDiracSymbol a κ m k)ᴴ = chdCurvedDiracSymbol a κ m k ∧
      chdCurvedDiracSymbol a κ m k * chdCurvedDiracSymbol a κ m k =
        ((chdDiracSymbolDispSq a κ m k : ℝ) : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) ∧
      |chdDiracSymbolDispSq a 0 m k - (m ^ 2 + ∑ μ : Fin 4, k μ ^ 2)| ≤
        (2 / 3 : ℝ) * a ^ 2 * (∑ μ : Fin 4, k μ ^ 2) ^ 2 ∧
      |chdDiracSymbolDispSq a κ m k - (m ^ 2 + ∑ μ : Fin 4, k μ ^ 2)| ≤
        (1 / 2 : ℝ) * κ ^ 2 * (∑ μ : Fin 4, k μ ^ 2) +
          (2 / 3 : ℝ) * a ^ 2 * (∑ μ : Fin 4, k μ ^ 2) ^ 2) := by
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
  refine ⟨fun κ => ?_, hFlatAbs, fun a κ m k ha => ?_⟩
  · have hEq := chd_frobSq_spinHolonomy_sub_one κ
    obtain ⟨hLo, hHi⟩ := h1mCos κ
    exact ⟨hEq, by rw [hEq]; linarith, hLo, hHi⟩
  · set k2 : ℝ := ∑ μ : Fin 4, k μ ^ 2
    obtain ⟨hCompLe, hFlatMom⟩ := chd_latticeDiracMom_bounds a ha k
    have hFlat0Eq :
        chdDiracSymbolDispSq a 0 m k - (m ^ 2 + k2) =
          (∑ μ : Fin 4, chdLatticeDiracMom a k μ ^ 2) - k2 := by
      rw [chd_diracSymbolDispSq_eq, Fin.sum_univ_four]
      simp only [zero_div, Real.cos_zero, one_pow, one_mul]
      ring
    have hFlatDisp :
        |chdDiracSymbolDispSq a 0 m k - (m ^ 2 + k2)| ≤ (2 / 3 : ℝ) * a ^ 2 * k2 ^ 2 := by
      rw [hFlat0Eq]
      exact hFlatMom
    have hCurvGapEq :
        chdDiracSymbolDispSq a κ m k - chdDiracSymbolDispSq a 0 m k =
          -(Real.sin (κ / 2) ^ 2 *
            (chdLatticeDiracMom a k 2 ^ 2 + chdLatticeDiracMom a k 3 ^ 2)) := by
      rw [chd_diracSymbolDispSq_eq, chd_diracSymbolDispSq_eq]
      simp only [zero_div, Real.cos_zero, one_pow, one_mul]
      have hTrig := Real.sin_sq_add_cos_sq (κ / 2)
      linear_combination
        (chdLatticeDiracMom a k 2 ^ 2 + chdLatticeDiracMom a k 3 ^ 2) * hTrig
    have hCurvGap :
        |chdDiracSymbolDispSq a κ m k - chdDiracSymbolDispSq a 0 m k| ≤
          (1 / 2 : ℝ) * κ ^ 2 * k2 := by
      rw [hCurvGapEq, abs_neg, abs_of_nonneg (by positivity)]
      have hSin : Real.sin (κ / 2) ^ 2 ≤ (κ / 2) ^ 2 := (chd_sin_bounds (κ / 2)).1
      have hP23 : chdLatticeDiracMom a k 2 ^ 2 + chdLatticeDiracMom a k 3 ^ 2 ≤ 2 * k2 := by
        linarith [hCompLe 2, hCompLe 3]
      have hMul :
          Real.sin (κ / 2) ^ 2 *
            (chdLatticeDiracMom a k 2 ^ 2 + chdLatticeDiracMom a k 3 ^ 2) ≤
          (κ / 2) ^ 2 * (2 * k2) :=
        mul_le_mul hSin hP23 (by positivity) (by positivity)
      linarith [show (κ / 2) ^ 2 * (2 * k2) = (1 / 2 : ℝ) * κ ^ 2 * k2 by ring]
    have hCurvBound :
        |chdDiracSymbolDispSq a κ m k - (m ^ 2 + k2)| ≤
          (1 / 2 : ℝ) * κ ^ 2 * k2 + (2 / 3 : ℝ) * a ^ 2 * k2 ^ 2 := by
      have hDecomp :
          chdDiracSymbolDispSq a κ m k - (m ^ 2 + k2) =
            (chdDiracSymbolDispSq a κ m k - chdDiracSymbolDispSq a 0 m k) +
            (chdDiracSymbolDispSq a 0 m k - (m ^ 2 + k2)) := by ring
      rw [hDecomp]
      calc |(chdDiracSymbolDispSq a κ m k - chdDiracSymbolDispSq a 0 m k) +
              (chdDiracSymbolDispSq a 0 m k - (m ^ 2 + k2))|
          ≤ |chdDiracSymbolDispSq a κ m k - chdDiracSymbolDispSq a 0 m k| +
            |chdDiracSymbolDispSq a 0 m k - (m ^ 2 + k2)| := abs_add_le _ _
        _ ≤ (1 / 2 : ℝ) * κ ^ 2 * k2 + (2 / 3 : ℝ) * a ^ 2 * k2 ^ 2 :=
            add_le_add hCurvGap hFlatDisp
    exact ⟨chd_curvedDiracSymbol_at_zero a m k,
      chd_curvedDiracSymbol_herm a κ m k,
      chd_curvedDiracSymbol_sq_disp a κ m k,
      hFlatDisp,
      hCurvBound⟩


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
